"""
Builds the antony addy wordmark in 3D (lacquered navy letters, copper arrow)
and renders a logo sting: the letters flip up into place one by one, then the
arrow shoots in from the left and a glint sweeps across.

    blender -b -P build_logo.py -- --still 120 out.png
    blender -b -P build_logo.py -- --frames logo-frames/

Input: ../../public/brand/antony-addy-logo.svg. Renders transparent PNGs;
make-logo-video.sh turns them into a VP9 WebM with alpha for Remotion
(src/promo/LogoSting.tsx).
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
SVG = os.path.join(HERE, "..", "..", "public", "brand", "antony-addy-logo.svg")
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
FRAMES = 150  # 5 s at 30 fps
WIDTH = 4.0  # the wordmark is normalised to this many units wide
DEPTH = 0.16
BEVEL = 0.014

# Timing (frames). Letters land one after another, then the arrow.
LETTER_START, LETTER_GAP, LETTER_RISE = 6, 7, 16
ARROW_START, ARROW_LAND = 64, 78


def srgb(h):
    """Hex sRGB -> linear RGBA for Principled BSDF."""
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def material(name, color, metallic=0.0, roughness=0.3, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.04
    return m


def key(obj, frame, **values):
    for attr, v in values.items():
        setattr(obj, attr, v)
        obj.keyframe_insert(attr, frame=frame)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    navy = material("Lacquer", srgb("#16263E"), roughness=0.4, coat=0.5)
    copper = material("Copper", srgb("#C27426"), metallic=0.5, roughness=0.3)

    bpy.ops.import_curve.svg(filepath=SVG)
    curves = [o for o in bpy.data.objects if o.type == "CURVE"]

    # The importer keeps each path's fill as the material's viewport colour:
    # the arrow is the orange one.
    def orange(o):
        c = o.data.materials[0].diffuse_color if o.data.materials else (0, 0, 0, 1)
        return c[0] > c[2] * 2

    arrow_names = {o.name for o in curves if orange(o)}

    def is_arrow(o):
        return o.name in arrow_names

    # Normalise every curve with one transform, from the whole logo's bounds.
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ p.co for o in curves for s in o.data.splines for p in s.bezier_points]
    xs, ys = [p.x for p in pts], [p.y for p in pts]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    k = WIDTH / (max(xs) - min(xs))
    for o in curves:
        mw = o.matrix_world.copy()
        for s in o.data.splines:
            for p in s.bezier_points:
                for attr in ("co", "handle_left", "handle_right"):
                    w = mw @ getattr(p, attr)
                    setattr(p, attr, ((w.x - cx) * k, (w.y - cy) * k, 0.0))
        o.matrix_world = o.matrix_world.Identity(4)
        d = o.data
        d.dimensions = "2D"
        d.fill_mode = "BOTH"
        d.extrude = DEPTH / 2 - BEVEL
        d.bevel_depth = BEVEL
        d.bevel_resolution = 3
        d.resolution_u = 12
        d.materials.clear()
        d.materials.append(copper if is_arrow(o) else navy)

    # Solid meshes, one object per letter (counters stay inside their letter).
    pieces = []
    for o in curves:
        arrow = is_arrow(o)
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.convert(target="MESH")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.remove_doubles(threshold=0.0005)
        bpy.ops.mesh.separate(type="LOOSE")
        bpy.ops.object.mode_set(mode="OBJECT")
        for p in bpy.context.selected_objects:
            pieces.append((p, arrow))

    pivot = bpy.data.objects.new("Pivot", None)
    scene.collection.objects.link(pivot)

    letters, arrows = [], []
    for p, arrow in pieces:
        bpy.ops.object.select_all(action="DESELECT")
        p.select_set(True)
        bpy.context.view_layer.objects.active = p
        bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
        p.parent = pivot
        (arrows if arrow else letters).append(p)

    # Pieces are what the traced SVG gives (touching letters stay together:
    # a, n, t, "on", "add", and the "y" with its swash). Reading order: top
    # line, then bottom line, left to right; the "y" spans both lines and its
    # swash leads into the arrow, so it comes last.
    def top(o):
        return max((o.matrix_world @ v.co).y for v in o.data.vertices)

    def bounds(o):
        vs = [(o.matrix_world @ v.co) for v in o.data.vertices]
        return min(v.x for v in vs), min(v.y for v in vs)

    mid = sum(top(o) for o in letters) / len(letters)
    def row(o):
        if top(o) > mid:
            return 2 if bounds(o)[1] < -0.5 else 0
        return 1

    letters.sort(key=lambda o: (row(o), bounds(o)[0]))

    for i, o in enumerate(letters):
        s = LETTER_START + i * LETTER_GAP
        home = o.location.copy()
        # Flips up from lying face-down below its spot, overshoots, settles.
        key(o, s, location=(home.x, home.y - 0.45, home.z - 0.3), rotation_euler=(math.radians(-100), 0, 0), scale=(0.001,) * 3)
        key(o, s + 4, scale=(1, 1, 1))
        key(o, s + LETTER_RISE * 0.7, location=(home.x, home.y + 0.04, home.z), rotation_euler=(math.radians(9), 0, 0))
        key(o, s + LETTER_RISE, location=home, rotation_euler=(0, 0, 0))

    for o in arrows:
        home = o.location.copy()
        # Shoots in from the left, stretched, and lands with a small bounce.
        key(o, ARROW_START, location=(home.x - 2.2, home.y - 0.35, home.z), scale=(0.001, 0.001, 0.001))
        key(o, ARROW_START + 3, scale=(1.6, 0.7, 1))
        key(o, ARROW_LAND, location=(home.x + 0.09, home.y + 0.015, home.z), scale=(0.92, 1.08, 1))
        key(o, ARROW_LAND + 5, location=(home.x - 0.02, home.y, home.z), scale=(1.03, 0.98, 1))
        key(o, ARROW_LAND + 10, location=home, scale=(1, 1, 1))

    # The whole wordmark turns gently so the depth reads, then comes to rest.
    for frame, ry, rx in ((0, -22, 8), (70, -6, 3), (110, 0, 0), (FRAMES - 1, 2.5, -1)):
        key(pivot, frame, rotation_euler=(math.radians(rx), math.radians(ry), 0))

    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 85
    cam = bpy.data.objects.new("Camera", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    # A slow push-in.
    key(cam, 0, location=(0, 0, 16.5))
    key(cam, FRAMES - 1, location=(0, 0, 14.8))

    def light(name, loc, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy, ld.size, ld.color = energy, size, color
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.visible_camera = False
        scene.collection.objects.link(lo)
        c = lo.constraints.new("TRACK_TO")
        c.target = pivot
        return lo

    light("Key", (-5, 6, 9), 520, 6)
    light("Rim", (7, 2, 4), 420, 3, (1.0, 0.93, 0.85))
    light("Fill", (0.5, -6, 7), 150, 6, (0.88, 0.92, 1.0))
    sweep = light("Sweep", (-8, 0.5, 5), 650, 0.4)
    sweep.data.shape = "RECTANGLE"
    sweep.data.size, sweep.data.size_y = 0.2, 10
    key(sweep, 86, location=(-8, 0.5, 5))
    key(sweep, 132, location=(8, 0.5, 5))

    world = bpy.data.worlds.new("World")
    if hasattr(world, "use_nodes") and not world.use_nodes:
        world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = srgb("#f1ece3")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.18
    scene.world = world

    r = scene.render
    for engine in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            r.engine = engine
            break
        except TypeError:
            continue
    scene.eevee.taa_render_samples = 48
    r.resolution_x, r.resolution_y = 1920, 1080
    r.film_transparent = True
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"  # keep brand colours true
    scene.frame_start, scene.frame_end = 0, FRAMES - 1
    r.fps = 30
    print(f"logo: {len(letters)} letters, {len(arrows)} arrow piece(s), engine {r.engine}")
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
elif "--save" in ARGS:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(ARGS[ARGS.index("--save") + 1]))
