"""
Builds the Formations roundel as a 3D enamel badge and renders a seamless
sway loop (or a single still).

    blender -b -P build_roundel.py -- --still 0 out.png
    blender -b -P build_roundel.py -- --frames frames/
    blender -b -P build_roundel.py -- --intro --frames intro-frames/   (promo intro)

Input: traced/*.svg (colour layers traced from public/brand/antony-addy-
formations-roundel.png by trace.py). Renders transparent PNGs; make-video.sh
composites them onto the site's ink and encodes the web loop.
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
LOOP = 120  # frames: 4 s at 30 fps
INTRO = "--intro" in ARGS  # promo intro: entrance animation, larger frames
INTRO_FRAMES = 180  # 6 s: a slow, unhurried turn-in

# Layer: (svg, front-face height, thickness, material). Heights in scene units;
# the roundel is normalised to 2.0 units tall.
LAYERS = [
    ("silhouette", 0.100, 0.100, "Backplate"),
    ("red", 0.116, 0.020, "EnamelRed"),
    ("navybar", 0.116, 0.020, "EnamelNavyBar"),
    ("navytower", 0.118, 0.020, "EnamelNavyTower"),
    ("white", 0.124, 0.020, "EnamelWhite"),
    ("black", 0.132, 0.030, "MetalLines"),
]


def srgb(h):
    """Hex sRGB -> linear RGBA for Principled BSDF."""
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def material(name, color, metallic=0.0, roughness=0.2, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.05
    return m


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    mats = {
        "Backplate": material("Backplate", srgb("#5a6078"), metallic=1.0, roughness=0.28),
        "MetalLines": material("MetalLines", srgb("#20232f"), metallic=1.0, roughness=0.22),
        "EnamelRed": material("EnamelRed", srgb("#b50100"), roughness=0.18, coat=1.0),
        "EnamelNavyBar": material("EnamelNavyBar", srgb("#010463"), roughness=0.18, coat=1.0),
        "EnamelNavyTower": material("EnamelNavyTower", srgb("#252378"), roughness=0.18, coat=1.0),
        "EnamelWhite": material("EnamelWhite", srgb("#f4f2ee"), roughness=0.22, coat=1.0),
    }

    pivot = bpy.data.objects.new("Pivot", None)
    scene.collection.objects.link(pivot)

    parts = []
    for name, front, thick, mat in LAYERS:
        before = set(bpy.data.objects)
        bpy.ops.import_curve.svg(filepath=os.path.join(HERE, "traced", f"{name}.svg"))
        new = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]
        bpy.ops.object.select_all(action="DESELECT")
        for o in new:
            o.select_set(True)
        bpy.context.view_layer.objects.active = new[0]
        if len(new) > 1:
            bpy.ops.object.join()
        obj = bpy.context.view_layer.objects.active
        obj.name = name
        parts.append((obj, front, thick, mats[mat]))

    # Normalise: same transform for every layer, from the silhouette's bounds.
    sil = parts[0][0]
    bpy.context.view_layer.update()
    xs = [(sil.matrix_world @ v.co).x for s in sil.data.splines for v in s.bezier_points]
    ys = [(sil.matrix_world @ v.co).y for s in sil.data.splines for v in s.bezier_points]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    k = 2.0 / (max(ys) - min(ys))

    for obj, front, thick, mat in parts:
        mw = obj.matrix_world.copy()
        for s in obj.data.splines:
            for p in s.bezier_points:
                for attr in ("co", "handle_left", "handle_right"):
                    w = mw @ getattr(p, attr)
                    setattr(p, attr, ((w.x - cx) * k, (w.y - cy) * k, 0.0))
        obj.matrix_world = obj.matrix_world.Identity(4)
        d = obj.data
        d.dimensions = "2D"
        d.fill_mode = "BOTH"
        d.extrude = thick / 2
        d.bevel_depth = 0.0035
        d.bevel_resolution = 2
        d.resolution_u = 24
        obj.location.z = front - thick / 2 - 0.0035
        d.materials.clear()
        d.materials.append(mat)
        obj.parent = pivot

    if INTRO:
        # Promo intro: turns in from edge-on, overshoots a little, lands
        # face-on, then drifts very gently.
        for frame, deg in ((0, -100), (66, 7), (87, -2.5), (105, 0), (INTRO_FRAMES - 1, 5)):
            pivot.rotation_euler = (0, math.radians(deg), 0)
            pivot.keyframe_insert("rotation_euler", index=1, frame=frame)
    else:
        # Sway, seamless over LOOP frames. Simple expressions need no Python auto-exec.
        for axis, expr in ((1, f"radians(15)*sin(2*pi*frame/{LOOP})"), (0, f"radians(4)*cos(2*pi*frame/{LOOP})")):
            fc = pivot.driver_add("rotation_euler", axis)
            fc.driver.type = "SCRIPTED"
            fc.driver.expression = expr

    # Camera looking down -Z at the badge.
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 85
    cam = bpy.data.objects.new("Camera", cam_data)
    cam.location = (0, 0, 6.1)
    scene.collection.objects.link(cam)
    scene.camera = cam

    def light(name, kind, loc, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, kind)
        ld.energy = energy
        ld.color = color
        if kind == "AREA":
            ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.visible_camera = False  # an area light seen edge-on renders as a hairline
        scene.collection.objects.link(lo)
        c = lo.constraints.new("TRACK_TO")
        c.target = pivot
        return lo

    light("Key", "AREA", (-3.5, 4.0, 6.0), 380, 5.0)
    if INTRO:
        # A narrow strip light sweeps across as the badge lands: a glint
        # travels over the enamel.
        sweep = light("Sweep", "AREA", (-6.0, 0.5, 4.0), 520, 0.4)
        sweep.data.shape = "RECTANGLE"
        sweep.data.size, sweep.data.size_y = 0.3, 8.0
        for frame, x in ((39, -6.0), (123, 6.0)):
            sweep.location.x = x
            sweep.keyframe_insert("location", index=0, frame=frame)
    light("Rim", "AREA", (4.5, 1.5, 3.0), 380, 2.5, (1.0, 0.92, 0.88))
    light("Fill", "AREA", (0.5, -4.5, 5.0), 140, 4.0, (0.85, 0.9, 1.0))

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = srgb("#2a3052")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35
    scene.world = world

    r = scene.render
    r.engine = "CYCLES"
    r.resolution_x, r.resolution_y = (900, 1028) if INTRO else (560, 640)
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"  # keep brand colours true
    scene.cycles.device = "CPU"
    # Ubuntu's Blender has no OpenImageDenoise: more samples instead, and
    # clamp indirect light to keep the enamel's reflections free of fireflies.
    scene.cycles.samples = 128
    scene.cycles.use_denoising = False
    scene.cycles.sample_clamp_indirect = 1.5
    scene.cycles.sample_clamp_direct = 6.0
    scene.cycles.max_bounces = 6
    scene.frame_start, scene.frame_end = 0, (INTRO_FRAMES if INTRO else LOOP) - 1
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
