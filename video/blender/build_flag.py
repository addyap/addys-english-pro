"""
A waving flag in cloth, for the promo intro: a finely subdivided plane with
two travelling waves (pinned at the hoist), a fabric material with sheen and
a fine weave, lit like the roundel. Renders transparent PNGs.

    blender -b -P build_flag.py -- union --still 30 out.png
    blender -b -P build_flag.py -- union --frames flag-union/
    blender -b -P build_flag.py -- england --frames flag-england/

Textures: flags/<kind>.png (exported by flags/make-flag-art.cjs from the same
SVG artwork the Remotion intro uses).
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index("--") + 1:]
KIND = ARGS[0]
RATIO = 0.5 if KIND == "union" else 0.6
FRAMES = 150  # 5 s at 30 fps; the motion loops seamlessly over it


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # Cloth: 4 units wide, subdivided finely enough for smooth folds.
    W, H = 4.0, 4.0 * RATIO
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=240, y_subdivisions=int(240 * RATIO), size=1)
    flag = bpy.context.active_object
    flag.scale = (W, H, 1)
    bpy.ops.object.transform_apply(scale=True)

    # Cloth motion, computed per frame from the rest shape (see wave()).
    # Frequencies of 0.6, 0.2 and 0.8 Hz all complete whole cycles in 5 s, so
    # the 150 frames loop seamlessly.
    # a main wave and a slower swell travelling from the hoist, a slight
    # diagonal ripple, and a droop towards the fly. Pinned at the hoist.
    rest = [(v.co.x, v.co.y) for v in flag.data.vertices]

    def wave(scene_, *_):
        t = scene_.frame_current / 30.0
        co = []
        for x, y in rest:
            u = (x + W / 2) / W  # 0 at the hoist, 1 at the fly
            pin = min(1.0, u * 1.35) ** 1.2
            z = (
                0.30 * math.sin(2 * math.pi * (1.35 * u - 0.6 * t))
                + 0.16 * math.sin(2 * math.pi * (0.7 * u - 0.2 * t) + 1.3)
                + 0.06 * math.sin(2 * math.pi * (2.6 * u + 0.9 * y / H - 0.8 * t))
            ) * pin
            droop = -0.06 * pin * pin * (1 - (y / H + 0.5)) * 2
            co += (x - 0.05 * pin * pin, y + droop, z)
        flag.data.vertices.foreach_set("co", co)
        flag.data.update()

    bpy.app.handlers.frame_change_pre.append(wave)
    bpy.ops.object.shade_smooth()

    # Fabric.
    mat = bpy.data.materials.new("Fabric")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(HERE, "flags", f"{KIND}.png"))
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.78
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.35
    # Fine weave as a bump.
    weave = nt.nodes.new("ShaderNodeTexWave")
    weave.inputs["Scale"].default_value = 260
    weave.inputs["Distortion"].default_value = 0.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    nt.links.new(weave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    flag.data.materials.append(mat)

    # Camera, straight on, framing the flag with room for the folds.
    # Perspective, slightly off-axis, so the folds show in the silhouette too.
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 70
    cam = bpy.data.objects.new("Camera", cam_data)
    cam.location = (0.9, -0.5, 9.4)
    cam.rotation_euler = (math.radians(3), math.radians(5.5), 0)
    scene.collection.objects.link(cam)
    scene.camera = cam

    def light(name, loc, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy, ld.size, ld.color = energy, size, color
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.visible_camera = False
        scene.collection.objects.link(lo)
        c = lo.constraints.new("TRACK_TO")
        c.target = flag
        return lo

    # Raking key from the left so the folds model, soft fill from the front.
    light("Key", (-6.5, 2.5, 1.6), 950, 3.0)
    light("Fill", (2.0, -2.0, 8.0), 170, 8.0, (0.9, 0.93, 1.0))
    light("Rim", (5.0, 2.0, 1.5), 300, 3.0, (1.0, 0.9, 0.85))

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
    scene.world = world

    r = scene.render
    r.engine = "CYCLES"
    r.resolution_x = 1400
    r.resolution_y = int(1400 * RATIO * 1.18)
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 20
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 2
    scene.frame_start, scene.frame_end = 0, FRAMES - 1
    scene.render.fps = 30
    return scene


scene = build()
if "--still" in ARGS:
    i = ARGS.index("--still")
    scene.frame_set(int(ARGS[i + 1]))
    scene.render.filepath = os.path.abspath(ARGS[i + 2])
    bpy.ops.render.render(write_still=True)
elif "--frames" in ARGS:
    scene.render.filepath = os.path.join(os.path.abspath(ARGS[ARGS.index("--frames") + 1]), "####")
    bpy.ops.render.render(animation=True)
