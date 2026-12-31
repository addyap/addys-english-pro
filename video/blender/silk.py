"""
The silk shots of the 2027 reel (src/promo/SilkReel.tsx), rendered in Blender.

    blender -b -P silk.py -- SHOT --out frames/SHOT [--range 0 110] [--step 1]
                                  [--scale 100] [--samples 24]

SHOT: hook | drape | phrases | portrait | pearls | wipe | ivory
Frames already on disk are skipped, so an interrupted render can be resumed.
make-silk.sh renders every shot and encodes the clips Remotion imports.

One red silk runs through the film: it is the site's red line, made of cloth.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
FONT = os.path.join(HERE, "fonts", "bricolage.ttf")  # Bricolage Grotesque (OFL), the site's heading font
PHOTO = os.path.join(ROOT, "public", "lovable-uploads", "4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png")
ARGS = sys.argv[sys.argv.index("--") + 1:]
SHOT = ARGS[0]


def opt(name, default, n=1):
    if name not in ARGS:
        return default
    i = ARGS.index(name)
    v = ARGS[i + 1:i + 1 + n]
    return v[0] if n == 1 else v


SCALE = int(opt("--scale", 100))
SAMPLES = int(opt("--samples", 24))
STEP = int(opt("--step", 1))
OUT = os.path.abspath(opt("--out", f"silk-frames/{SHOT}"))

RED, INK, IVORY, PAPER, COPPER = "#b3241c", "#141b40", "#efe6d6", "#f4eee3", "#C27426"


# ------------------------------------------------------------------ helpers

def srgb(h):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * t * (t * (6 * t - 15) + 10)


def principled(name, color, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    for k, v in kw.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m


def silk(name, color, sheen=0.35, rough=0.34, metal=0.45):
    """Satin: a coloured, stretched highlight along the weave, soft at the edges."""
    m = principled(name, color, Roughness=rough, Metallic=metal, Anisotropic=0.75)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Sheen Roughness"].default_value = 0.4
    b.inputs["Sheen Tint"].default_value = srgb(color)
    t = m.node_tree.nodes.new("ShaderNodeTangent")
    t.direction_type = "UV_MAP"
    m.node_tree.links.new(t.outputs[0], b.inputs["Tangent"])
    return m


class Grid:
    """A UV-mapped sheet whose vertices are rewritten every frame."""

    def __init__(self, name, nu, nv, mat):
        self.nu, self.nv = nu, nv
        i = np.arange((nu - 1) * (nv - 1))
        a = i // (nu - 1) * nu + i % (nu - 1)
        faces = np.stack([a, a + 1, a + nu + 1, a + nu], 1)
        u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv))
        self.u, self.v = u, v
        me = bpy.data.meshes.new(name)
        me.from_pydata(np.zeros((nu * nv, 3)).tolist(), [], faces.tolist())
        uv = me.uv_layers.new(name="UVMap")
        co = np.stack([u.ravel(), v.ravel()], 1)[faces.ravel()]
        uv.data.foreach_set("uv", co.astype(np.float32).ravel())
        me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
        me.materials.append(mat)
        self.me = me
        self.ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(self.ob)

    def set(self, x, y, z):
        self.me.vertices.foreach_set("co", np.stack([x, y, z], -1).astype(np.float32).ravel())
        self.me.update()


def text(body, size, mat, loc=(0, 0, 0), depth=0.09, bevel=0.018, spacing=0.94, align="CENTER"):
    c = bpy.data.curves.new(body, "FONT")
    c.body, c.size = body, size
    c.font = bpy.data.fonts.load(FONT, check_existing=True)
    c.align_x, c.align_y = align, "CENTER"
    c.space_character = spacing
    c.space_line = 0.86
    c.extrude, c.bevel_depth, c.bevel_resolution = depth, bevel, 4
    c.resolution_u = 16
    c.materials.append(mat)
    o = bpy.data.objects.new(body, c)
    o.location = loc
    bpy.context.scene.collection.objects.link(o)
    return o


def area(name, loc, target, energy, size, color=(1, 1, 1), size_y=None, spec=1.0):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    d.specular_factor = spec
    if size_y:
        d.shape, d.size_y = "RECTANGLE", size_y
    o = bpy.data.objects.new(name, d)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)
    o.visible_camera = False
    return o


def camera(lens=60):
    d = bpy.data.cameras.new("Cam")
    d.lens = lens
    d.sensor_fit = "VERTICAL"
    d.sensor_height = 36
    o = bpy.data.objects.new("Cam", d)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def look(cam, loc, at, roll=0.0):
    cam.location = loc
    q = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y")
    cam.rotation_euler = q.to_euler()
    cam.rotation_euler.rotate_axis("Z", roll)


def world(color, strength):
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = srgb(color), strength
    bpy.context.scene.world = w


def folds(x, y, t, seed=0.0):
    """Long soft folds: warped sines, crests narrower than troughs. ~[-1, 1]."""
    wx = x + 0.55 * np.sin(0.9 * y + 0.55 * t + seed) + 0.22 * np.sin(2.1 * y - 0.4 * t + 1.7 * seed)
    wy = y + 0.45 * np.sin(0.8 * x - 0.35 * t + 2.0 + seed)
    a = np.sin(1.5 * wx + 0.75 * wy + 0.8 * t)
    b = np.sin(2.7 * wx - 0.55 * wy - 0.6 * t + 1.3 + seed)
    c = np.sin(4.6 * wx + 1.5 * wy + 0.9 * t + 0.6)
    ridge = lambda s: 2 * (0.5 + 0.5 * s) ** 1.7 - 1
    return 0.56 * ridge(a) + 0.28 * ridge(b) + 0.11 * c


# -------------------------------------------------------------------- shots
# Each returns (frames, update(f), transparent)

def macro(color, w_strength, energy, height, seed, frames, speed=0.03, rough=0.34, metal=0.45):
    g = Grid("Silk", 420, 640, silk("Silk", color, rough=rough, metal=metal))
    x, y = (g.u - 0.5) * 9, (g.v - 0.5) * 14
    cam = camera(70)
    world("#ffffff" if w_strength > 0.3 else "#20264a", w_strength)
    area("Key", (-5, 4, 4.2), (0, 0, 0), energy, 2.2, (1, 0.95, 0.88), 8)
    area("Rim", (6, -2, 2.6), (0, 0, 0), energy * 0.55, 1.2, (1, 0.9, 0.84), 9)

    def update(f):
        t = f * speed
        g.set(x, y, height * folds(x * 0.8, y * 0.55, t, seed))
        look(cam, (0.25 * math.sin(t * 0.5), -0.9 + 0.12 * t, 13.2 - 0.35 * t), (0, 0, 0), 0.05 * math.sin(t * 0.4))
    return frames, update, False


def shot_hook():
    return macro(RED, 0.12, 640, 0.85, 0.0, 125)


def shot_ivory():
    return macro("#f6eddf", 0.62, 330, 0.75, 2.4, 260, speed=0.016, rough=0.4, metal=0.1)


def shot_drape():
    """Silk lies over "2027", clings to it, then is drawn off (cloth simulation)."""
    PRE = 60  # frames of settling before the shot starts
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, PRE + 170
    porcelain = principled("Porcelain", "#f6efe2", Roughness=0.22, Coat_Weight=0.8)
    num = text("20\n27", 3.25, porcelain, depth=0.3, bevel=0.07)
    bpy.context.view_layer.update()
    num.location.z = 0.37
    # Centre on the visible bounds, not the font's line box.
    bb = [num.matrix_world @ Vector(c) for c in num.bound_box]
    num.location.x -= (min(p.x for p in bb) + max(p.x for p in bb)) / 2
    num.location.y -= (min(p.y for p in bb) + max(p.y for p in bb)) / 2
    bpy.ops.mesh.primitive_plane_add(size=60)
    floor = bpy.context.object
    floor.data.materials.append(principled("Floor", INK, Roughness=0.6))
    # Simple hidden collider: the numerals, evenly remeshed.
    bpy.context.view_layer.update()
    dep = bpy.context.evaluated_depsgraph_get()
    col = bpy.data.objects.new("Collider", bpy.data.meshes.new_from_object(num.evaluated_get(dep)))
    col.matrix_world = num.matrix_world.copy()
    sc.collection.objects.link(col)
    rm = col.modifiers.new("Remesh", "REMESH")
    rm.mode, rm.voxel_size = "VOXEL", 0.07
    col.hide_render = True
    for o in (floor, col):
        o.modifiers.new("Collision", "COLLISION")
        o.collision.thickness_outer = 0.03
        o.collision.cloth_friction = 0.5

    g = Grid("Silk", 120, 170, silk("Silk", RED))
    x, y = (g.u - 0.5) * 9.4, (g.v - 0.5) * 13.6
    g.set(x, y, 1.05 + 0.22 * folds(x * 0.8, y * 0.5, 0.0))
    ob = g.ob
    pin = ob.vertex_groups.new(name="Pin")
    top = [int(i) for i in np.nonzero((g.v.ravel() > 0.985))[0]]
    pin.add(top, 1.0, "REPLACE")
    hook = bpy.data.objects.new("Hook", None)
    hook.location = (0, 6.8, 1.05)
    sc.collection.objects.link(hook)
    bpy.context.view_layer.update()
    h = ob.modifiers.new("Hook", "HOOK")
    h.object, h.vertex_group = hook, "Pin"
    h.matrix_inverse = hook.matrix_world.inverted()
    P = PRE + 34  # the pull starts here
    for f, loc, rot in ((1, (0, 6.8, 1.05), 0), (P, (0, 6.8, 0.9), 0), (P + 26, (0.4, 8.6, 2.6), 0.04),
                        (P + 74, (2.2, 22, 6.0), 0.18), (P + 104, (3.2, 32, 8), 0.2)):
        hook.location, hook.rotation_euler = loc, (0, 0, rot)
        hook.keyframe_insert("location", frame=f)
        hook.keyframe_insert("rotation_euler", frame=f)
    cl = ob.modifiers.new("Cloth", "CLOTH")
    s = cl.settings
    s.quality, s.mass, s.air_damping = 7, 0.3, 1.0
    s.tension_stiffness = s.compression_stiffness = 14
    s.shear_stiffness, s.bending_stiffness = 4, 0.9
    s.tension_damping = s.compression_damping = 6
    s.bending_damping = 0.8
    s.vertex_group_mass = "Pin"
    cl.collision_settings.distance_min = 0.03
    cl.collision_settings.collision_quality = 3
    cl.collision_settings.use_self_collision = False
    cl.point_cache.frame_start, cl.point_cache.frame_end = 1, PRE + 170
    sub = ob.modifiers.new("Sub", "SUBSURF")
    sub.levels = sub.render_levels = 2

    cam = camera(62)
    world("#2a3260", 0.35)
    area("Key", (-6, 5, 7), (0, 0, 0), 900, 2.5, (1, 0.95, 0.88), 8)
    area("Rim", (7, -3, 4), (0, 0, 0), 420, 1.4, (1, 0.9, 0.82), 9)
    area("Top", (0, 9, 6), (0, 1, 0), 260, 5, (0.85, 0.9, 1), spec=0.0)

    def update(f):
        if f == 0:
            for k in range(1, PRE):
                sc.frame_set(k)
        sc.frame_set(PRE + f)
        t = smooth(0, 170, f)
        look(cam, (0, -4.2 + 1.2 * t, 14.6 - 1.2 * t), (0, -0.55, 0.2))
    update.sequential = True
    return 160, update, False


def ribbon(g, center, width, normal_hint, ripple=0.05, t=0.0, head=1.0, tail=0.0):
    """Write a ribbon along center(s): twisted, rippled, tapering at its ends."""
    s = tail + (head - tail) * g.v[:, 0]
    c = center(s)
    d = np.gradient(c, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    side = np.cross(d, normal_hint(s))
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9
    n = np.cross(side, d)
    a = (g.u[0] - 0.5)
    taper = smooth(0, 0.05, g.v[:, 0]) * smooth(0, 0.05, 1 - g.v[:, 0])
    w = width * (0.25 + 0.75 * taper)
    rip = ripple * (np.sin(9 * a[None] + 46 * s[:, None] - 2.2 * t) + 0.6 * np.sin(17 * a[None] - 31 * s[:, None] + 1.4 * t))
    curl = 0.55 * width * (a[None] ** 2) * np.sin(21 * s[:, None] - t)
    p = c[:, None] + side[:, None] * (a[None, :, None] * w[:, None, None]) + n[:, None] * (rip + curl)[..., None]
    g.set(p[..., 0], p[..., 1], p[..., 2])


GAP = 7.4  # distance between two phrases


def shot_phrases():
    """The ribbon threads behind three facts about the courses; the camera follows it down."""
    navy = principled("Lacquer", "#0c1230", Roughness=0.38, Specular_IOR_Level=0.35)
    for i, p in enumerate(("Tous\nniveaux", "Anglais\npro", "Examens")):
        o = text(p, 1.15, navy, (0, 0, -GAP * i + 0.55), depth=0.1, bevel=0.022)
        bpy.context.view_layer.update()
        o.data.size *= min(1, 3.4 / o.dimensions.x)  # the frame is ~4 units wide here
        o.rotation_euler.x = math.pi / 2
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 2.2, -8), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(principled("Wall", PAPER, Roughness=0.9))
    g = Grid("Ribbon", 40, 1400, silk("Silk", RED, metal=0.3))
    cam = camera(60)
    world("#fff6ea", 0.55)
    lights = [area("Key", (-4, -6, 5), (0, 0, 0), 520, 2.5, (1, 0.96, 0.9)), area("Rim", (5, -3, -2), (0, 0, 0), 160, 1.5, (1, 0.92, 0.86), 6)]
    base = [Vector(l.location) for l in lights]
    L = 3 * GAP + 6

    def cz(f):
        return -GAP * (float(smooth(52, 88, f)) + float(smooth(127, 163, f)))

    def update(f):
        t = f * 0.045

        def center(s):
            z = 5.2 - L * s
            ph = math.pi * (z - 0.55) / GAP
            # Behind each sentence, in front between two; it turns off-frame.
            return np.stack([2.75 * np.sin(ph + 0.12) + 0.10 * np.sin(1.3 * z + t),
                             0.95 * np.cos(2 * ph) - 0.05 + 0.08 * np.sin(1.7 * z - t),
                             z], 1)

        def hint(s):
            ph = 2 * math.pi * (5.2 - L * s) / GAP
            return np.stack([0.45 * np.sin(ph + 0.4 * t), -np.ones_like(s), 0.45 * np.cos(1.5 * ph - 0.3 * t)], 1)
        # The head of the ribbon leads the camera down.
        head = np.clip(0.02 + (7.0 * float(smooth(-14, 40, f)) + 2.4 - cz(f)) / L * 1.02, 0.03, 1.0)
        ribbon(g, center, 1.0, hint, 0.035, t, head)
        z = cz(f)
        look(cam, (0.5 * math.sin(f * 0.02), -12.0, z + 0.15), (0, 0, z))
        for l, b in zip(lights, base):
            l.location = b + Vector((0, 0, z))
    return 225, update, False


def shot_portrait():
    """Antony's photo as a card in space; the ribbon passes behind it, then in front."""
    w, h, r, n = 3.0, 3.75, 0.2, 12
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            pts.append((cx + r * math.cos(a), 0, cy + r * math.sin(a)))
    me = bpy.data.meshes.new("Card")
    me.from_pydata(pts, [], [list(range(len(pts)))])
    uv = me.uv_layers.new()
    for l in me.loops:
        p = pts[l.vertex_index]
        uv.data[l.index].uv = (0.53 + p[0] / w * 0.8, 0.5 + p[2] / h)
    m = principled("Photo", "#ffffff", Roughness=0.6)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Specular IOR Level"].default_value = 0.1
    im = m.node_tree.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(os.path.abspath(PHOTO))
    m.node_tree.links.new(im.outputs[0], b.inputs["Base Color"])
    m.node_tree.links.new(im.outputs[0], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.5
    me.materials.append(m)
    card = bpy.data.objects.new("Card", me)
    bpy.context.scene.collection.objects.link(card)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 3, 0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(principled("Wall", INK, Roughness=0.7))
    g = Grid("Ribbon", 40, 1000, silk("Silk", RED))
    cam = camera(60)
    world("#5a648f", 0.3)
    area("Key", (-4, -7, 5), (0, 0, 0.5), 430, 3, (1, 0.96, 0.9))
    area("Rim", (5, 0.5, 3), (0, 0.5, 0), 260, 1.5, (1, 0.88, 0.8), 6)

    def update(f):
        t = f * 0.05

        def center(s):
            a = 0.35 + 2 * math.pi * 0.97 * s  # one turn and a quarter around the card
            far = 1 + 1.6 * smooth(0.8, 1.0, s) + 1.2 * smooth(0.14, 0.0, s)
            return np.stack([2.25 * np.cos(a) * (1 + 0.08 * np.sin(3 * a + t)) * far,
                             0.95 * np.sin(a),
                             3.6 - 5.3 * s + 0.3 * np.sin(2 * a + 0.8 * t)], 1)

        def hint(s):
            return np.stack([0.25 * np.sin(7 * s + 0.5 * t), -np.ones_like(s), 0.55 + 0.3 * np.cos(6 * s)], 1)
        ribbon(g, center, 0.85, hint, 0.03, t, 0.03 + 0.97 * float(smooth(-10, 62, f)))
        k = float(smooth(-40, 60, f))
        card.location = (0, 0, 1.0)
        card.rotation_euler = (0, 0, math.radians(-14 * (1 - k) + 2.0 * math.sin(f * 0.03)))
        look(cam, (0.25 * math.sin(f * 0.02), -12.6 + 0.004 * f, 0), (0, 0, 0))
    return 150, update, False


def shot_pearls():
    """You are the red pearl: alone, in a group of four, then with a whole team."""
    rad = 0.46
    white = principled("Pearl", "#f4ecdf", Roughness=0.16, Coat_Weight=1.0, Sheen_Weight=0.3)
    red = principled("PearlRed", "#c2281e", Roughness=0.14, Coat_Weight=1.0)
    N = 12
    pearls = []
    for i in range(N):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=rad)
        o = bpy.context.object
        bpy.ops.object.shade_smooth()
        o.data.materials.append(red if i == 0 else white)
        pearls.append(o)
    out = [(6.5 * math.cos(a), 8.5 * math.sin(a)) for a in np.linspace(0.4, 2 * math.pi + 0.4, N, endpoint=False)]
    one = [(0, 0)] + out[1:]
    d = 0.62
    four = [(-d, -d), (d, -d), (-d, d), (d, d)] + out[4:]
    grid = [((c - 1) * 1.12, (1.5 - r) * 1.12) for r in range(4) for c in range(3)]
    order = [7] + [i for i in range(12) if i != 7]
    team = [grid[i] for i in order]
    states = [np.array(s, float) for s in (one, four, team)]
    g = Grid("Silk", 420, 560, silk("Silk", "#1c2450", rough=0.36, metal=0.4))
    x, y = (g.u - 0.5) * 13, (g.v - 0.5) * 18
    cam = camera(60)
    world("#6a76b0", 0.25)
    area("Key", (-5, 5, 6), (0, 0, 0), 620, 2.5, (1, 0.96, 0.9), 6)
    area("Rim", (6, -1, 3), (0, 0, 0), 300, 1.2, (1, 0.9, 0.84), 8)
    area("Soft", (0, -6, 7), (0, 0, 0), 420, 5, spec=0.0)

    def height(px, py, t):
        return 0.34 * folds(px * 0.75, py * 0.55, t, 1.1)

    def update(f):
        t = f * 0.022
        pos = np.zeros((N, 2))
        for i in range(N):
            lag = 0 if i == 0 else (i % 4) * 2.2
            a = float(smooth(46 + lag, 84 + lag, f))
            b = float(smooth(121 + lag, 162 + lag, f))
            pos[i] = states[0][i] * (1 - a) + states[1][i] * a if b == 0 else states[1][i] * (1 - b) + states[2][i] * b
        base = height(pos[:, 0], pos[:, 1], t)
        z = height(x, y, t)
        for (px, py) in pos:  # each pearl presses into the silk
            z = z - 0.30 * np.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * 0.42 ** 2))
        g.set(x, y, z)
        for o, p, b0 in zip(pearls, pos, base):
            i = np.exp(-((pos[:, 0] - p[0]) ** 2 + (pos[:, 1] - p[1]) ** 2) / (2 * 0.42 ** 2)).sum()
            o.location = (p[0], p[1], b0 - 0.30 * i + rad - 0.03)
        z0 = float(smooth(110, 165, f))
        look(cam, (0.3 * math.sin(f * 0.015), -6.6 - 0.8 * z0, 9.2 + 1.2 * z0), (0, 0.75, 0))
    return 225, update, False


def shot_wipe():
    """A sheet of silk sweeps up across the frame (transparent): the scene change."""
    g = Grid("Silk", 260, 420, silk("Silk", RED))
    cam = camera(60)
    world("#ffffff", 0.14)
    area("Key", (-5, 3, 8), (0, 0, 0), 900, 2.2, (1, 0.95, 0.88), 8)
    area("Rim", (6, -2, 5), (0, 0, 0), 420, 1.2, (1, 0.9, 0.84), 9)
    look(cam, (0, 0, 12), (0, 0, 0))
    x, v = (g.u - 0.5) * 8, (g.v - 0.5) * 11.5

    def update(f):
        k = f / 39
        c = -10.6 + 21.2 * k
        edge = 0.75 * np.sin(1.1 * x + 3.2 * k + 0.4) + 0.3 * np.sin(2.3 * x - 4 * k)
        y = c + v + edge + 0.45 * x
        z = 0.75 * folds(x * 0.9 + 0.3 * v, v * 0.5, 2.6 * k, 0.7)
        g.set(x + 0.25 * np.sin(0.8 * v + 4 * k), y, z)
    return 40, update, True


SHOTS = {k[5:]: v for k, v in list(globals().items()) if k.startswith("shot_")}


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    frames, update, alpha = SHOTS[SHOT]()
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, SCALE
    r.fps = 30
    r.film_transparent = alpha
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA" if alpha else "RGB"
    r.use_persistent_data = True
    sc.view_settings.view_transform = "Standard"
    if opt("--engine", "eevee") == "eevee":
        r.engine = "BLENDER_EEVEE"
        sc.eevee.taa_render_samples = SAMPLES
        sc.eevee.use_raytracing = True
    else:
        r.engine = "CYCLES"
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type == "METAL"
        c = sc.cycles
        c.device = "GPU"
        c.samples, c.use_adaptive_sampling, c.adaptive_threshold = SAMPLES, True, 0.03
        c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
        c.denoising_use_gpu = True
        c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 5, 2, 3
        c.sample_clamp_indirect = 4
        c.seed = 0
    a, b = opt("--range", (0, frames), 2)
    os.makedirs(OUT, exist_ok=True)
    seq = getattr(update, "sequential", False)
    for f in range(0 if seq else int(a), int(b)):
        path = os.path.join(OUT, f"{f:04d}.png")
        want = f >= int(a) and (f - int(a)) % STEP == 0 and not os.path.exists(path)
        if want or seq:
            update(f)
        if want:
            r.filepath = path
            bpy.ops.render.render(write_still=True)


main()
