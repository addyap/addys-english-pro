"""
The two shots of the departure reel (src/promo/DepartReel.tsx).

    blender -b -P tube.py -- SHOT --out frames/SHOT [--range 0 300] [--step 1]
                                  [--scale 100] [--samples 32]

SHOT: station  the board asks the question, the train comes in, the doors open
      ride     from the train window: the signs, Antony's poster, the terminus
Frames already on disk are skipped, so a render can be resumed.
make-tube.sh renders both and encodes them into tube/.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
FONT = os.path.join(HERE, "fonts", "bricolage.ttf")  # Bricolage Grotesque (OFL)
PHOTO = os.path.join(ROOT, "public", "lovable-uploads", "4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png")
ARGS = sys.argv[sys.argv.index("--") + 1:]
SHOT = ARGS[0]


def opt(name, default, n=1):
    if name not in ARGS:
        return default
    v = ARGS[ARGS.index(name) + 1:ARGS.index(name) + 1 + n]
    return v[0] if n == 1 else v


OUT = os.path.abspath(opt("--out", f"tube-frames/{SHOT}"))
RED, NAVY, WHITE, CREAM, AMBER = "#c3281e", "#131a45", "#f7f4ee", "#ece5d6", "#ff8f0a"


# ------------------------------------------------------------------ helpers

def srgb(h):
    c = [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1.0)


def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * t * (t * (6 * t - 15) + 10)


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mat(name, color, rough=0.4, metal=0.0, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = srgb(color)
        b.inputs["Emission Strength"].default_value = emit
    return m


def tiles(name, color, grout, w, h):
    """Glazed station tiles, laid on UVs given in metres."""
    m = mat(name, color, rough=0.16, coat=0.6)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexBrick")
    t.inputs["Color1"].default_value = srgb(color)
    c = srgb(color)
    t.inputs["Color2"].default_value = (c[0] * 0.9, c[1] * 0.9, c[2] * 0.88, 1)
    t.inputs["Mortar"].default_value = srgb(grout)
    t.inputs["Scale"].default_value = 1
    t.inputs["Brick Width"].default_value, t.inputs["Row Height"].default_value = w, h
    t.inputs["Mortar Size"].default_value, t.inputs["Mortar Smooth"].default_value = 0.0045, 0.3
    uv = nt.nodes.new("ShaderNodeUVMap")
    nt.links.new(uv.outputs[0], t.inputs["Vector"])
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.5, 0.006
    bump.invert = True
    nt.links.new(t.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs[0], b.inputs["Normal"])
    return m


def mesh(name, verts, faces, m, uvs=None, flat=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], faces)
    me.materials.append(m)
    if uvs is not None:
        lay = me.uv_layers.new(name="UVMap")
        for l in me.loops:
            lay.data[l.index].uv = uvs[l.vertex_index]
    if not flat:
        me.polygons.foreach_set("use_smooth", [True] * len(faces))
    me.update()
    return link(bpy.data.objects.new(name, me))


def box(name, lo, hi, m, bevel=0.0, parent=None):
    x0, y0, z0 = lo
    x1, y1, z1 = hi
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh(name, v, f, m)
    if bevel:
        md = o.modifiers.new("Bevel", "BEVEL")
        md.width, md.segments = bevel, 4
        o.data.polygons.foreach_set("use_smooth", [True] * 6)
        o.modifiers.new("WN", "WEIGHTED_NORMAL")
    if parent:
        o.parent = parent
    return o


def text(body, size, m, loc, rot, width=None, depth=0.006, align="CENTER", parent=None):
    """Raised lettering, shrunk if needed to fit `width`."""
    c = bpy.data.curves.new(body[:20], "FONT")
    c.body, c.size, c.font = body, size, bpy.data.fonts.load(FONT, check_existing=True)
    c.align_x, c.align_y = align, "CENTER"
    c.space_character, c.space_line = 0.97, 0.88
    c.extrude, c.resolution_u = depth, 10
    c.materials.append(m)
    o = link(bpy.data.objects.new(body[:20], c))
    bpy.context.view_layer.update()
    if width and o.dimensions.x > width:
        c.size *= width / o.dimensions.x
    o.location, o.rotation_euler = loc, rot
    if parent:
        o.parent = parent
    return o


def area(loc, target, energy, size, color=(1, 1, 1), size_y=None, spec=1.0, shadow=True):
    d = bpy.data.lights.new("Area", "AREA")
    d.energy, d.color, d.size, d.specular_factor, d.use_shadow = energy, color, size, spec, shadow
    if size_y:
        d.shape, d.size_y = "RECTANGLE", size_y
    o = link(bpy.data.objects.new("Area", d))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    return o


def camera(lens):
    d = bpy.data.cameras.new("Cam")
    d.lens, d.sensor_fit, d.sensor_height, d.clip_start = lens, "VERTICAL", 36, 0.02
    o = link(bpy.data.objects.new("Cam", d))
    bpy.context.scene.camera = o
    return o


def aim(cam, loc, at):
    cam.location = loc
    cam.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def world(color, strength):
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value, b.inputs[1].default_value = srgb(color), strength
    bpy.context.scene.world = w


# ------------------------------------------------------------ the LED board

GLYPHS = {k: v.split() for k, v in {
    "A": "01110 10001 10001 11111 10001 10001 10001", "B": "11110 10001 10001 11110 10001 10001 11110",
    "C": "01110 10001 10000 10000 10000 10001 01110", "D": "11110 10001 10001 10001 10001 10001 11110",
    "E": "11111 10000 10000 11110 10000 10000 11111", "F": "11111 10000 10000 11110 10000 10000 10000",
    "G": "01110 10001 10000 10111 10001 10001 01110", "I": "111 010 010 010 010 010 111",
    "J": "00111 00010 00010 00010 00010 10010 01100", "L": "10000 10000 10000 10000 10000 10000 11111",
    "M": "10001 11011 10101 10101 10001 10001 10001", "N": "10001 11001 10101 10101 10011 10001 10001",
    "O": "01110 10001 10001 10001 10001 10001 01110", "P": "11110 10001 10001 11110 10000 10000 10000",
    "R": "11110 10001 10001 11110 10100 10010 10001", "S": "01111 10000 10000 01110 00001 00001 11110",
    "T": "11111 00100 00100 00100 00100 00100 00100", "U": "10001 10001 10001 10001 10001 10001 01110",
    "V": "10001 10001 10001 10001 10001 01010 00100", "Z": "11111 00001 00010 00100 01000 10000 11111",
    "0": "01110 10001 10011 10101 11001 10001 01110", "2": "01110 10001 00001 00110 01000 10000 11111",
    "7": "11111 00001 00010 00100 01000 01000 01000", "?": "01110 10001 00001 00110 00100 00000 00100",
    "'": "1 1 1 0 0 0 0", "-": "000 000 000 111 000 000 000", " ": "00 00 00 00 00 00 00", ":": "0 1 1 0 1 1 0",
}.items()}


def dots(line):
    """(column, row) of every lit lamp in a line, and its width in lamps."""
    out, x = [], 0
    for ch in line:
        g = GLYPHS["E" if ch == "É" else ch]
        out += [(x + i, r) for r, row in enumerate(g) for i, b in enumerate(row) if b == "1"]
        if ch == "É":
            out += [(x + 2, -2), (x + 3, -3)]
        x += len(g[0]) + 1
    return out, x - 1


def led_page(name, lines, cols, pitch, m, leading=11):
    """One page of lamps, centred on the origin, facing -Y."""
    v, f = [], []
    rows = leading * (len(lines) - 1) + 7
    r = pitch * 0.43
    for li, line in enumerate(lines):
        ds, w = dots(line)
        assert w <= cols, (line, w)
        for (cx, cy) in ds:
            x = (cx - (w - 1) / 2) * pitch
            z = ((rows - 1) / 2 - cy - li * leading) * pitch
            n = len(v)
            v += [(x + r * math.cos(a), 0, z + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 8, endpoint=False)]
            f.append(tuple(range(n, n + 8)))
    return mesh(name, v, f, m)


def led_board(pages, cols, rows, pitch, loc):
    """A departure board; returns its page objects (show one at a time)."""
    root = link(bpy.data.objects.new("Board", None))
    w, h = cols * pitch / 2 + 0.07, rows * pitch / 2 + 0.07
    case = mat("Case", "#040507", rough=0.9)
    case.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.08
    box("Case", (-w, 0.004, -h), (w, 0.2, h), case, 0.03, root)
    lamp = mat("Lamp", AMBER, emit=1.6)
    out = []
    for i, lines in enumerate(pages):
        p = led_page(f"Page{i}", lines, cols, pitch, lamp)
        p.parent = root
        out.append(p)
    root.location = loc
    return root, out


def show(o, on):
    o.hide_render = not on


# ---------------------------------------------------------------- the station

def shot_station():
    CX, CZ, R = -0.35, 1.05, 3.95  # the vault
    white = tiles("Tiles", "#efe9dc", "#8f8a80", 0.30, 0.15)
    navy = mat("Navy", NAVY, 0.25, coat=0.6)
    red = mat("Red", RED, 0.25, coat=0.7)
    ang = np.radians(np.linspace(-32, 212, 73))
    ys = np.linspace(-9, 26, 8)

    def shell(name, r, a, m):
        v = [(CX + r * math.cos(t), y, CZ + r * math.sin(t)) for y in ys for t in a]
        uv = [(y, r * t) for y in ys for t in a]
        n = len(a)
        f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)]
        return mesh(name, v, f, m, uv, flat=False)
    shell("Vault", R, ang, white)
    for lo, hi, m in ((26, 29, red), (151, 154, red), (24.6, 26, navy), (154, 155.4, navy)):
        shell("Band", R - 0.012, np.radians(np.linspace(lo, hi, 5)), m)
    for y in (4, 11, 18, 25):  # ribs
        a = ang
        v = [(CX + r * math.cos(t), y + dy, CZ + r * math.sin(t)) for dy in (0, 0.45) for r in (R - 0.05,) for t in a]
        n = len(a)
        mesh("Rib", v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], navy, flat=False)

    # Platform, edge, track.
    box("Platform", (-5, -9, -1.2), (0, 26, 0), mat("Floor", "#8d8883", 0.22, coat=0.4))
    box("Edge", (-0.32, -9, 0), (0, 26, 0.006), mat("EdgeWhite", "#c4beb2", 0.4))
    box("Line", (-0.66, -9, 0), (-0.5, 26, 0.006), mat("LineYellow", "#d08f14", 0.4))
    box("Bed", (0, -9, -1.5), (5, 60, -1.2), mat("Bed", "#191919", 0.9))
    for x in (0.75, 2.15):
        box("Rail", (x, -9, -1.2), (x + 0.07, 60, -1.05), mat("Rail", "#9a9690", 0.25, metal=1))

    # End wall with the tunnel mouth, and the tunnel behind it.
    TX, TZ, TR, n = 1.45, 1.05, 2.02, 72
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    v = [(TX + TR * math.cos(t), 26, TZ + TR * math.sin(t)) for t in a] + [(TX + 9 * math.cos(t), 26, TZ + 9 * math.sin(t)) for t in a]
    mesh("EndWall", v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], white, [(p[0], p[2]) for p in v])
    v = [(TX + TR * math.cos(t), y, TZ + TR * math.sin(t)) for y in (25.9, 90) for t in a]
    mesh("Tunnel", v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat("Dark", "#1b1a1a", 0.7), flat=False)
    v = [(TX + (TR + d) * math.cos(t), 25.97, TZ + (TR + d) * math.sin(t)) for d in (0, 0.22) for t in a]
    mesh("Ring", v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], red)

    # Lights: two rows of tubes.
    tube = mat("TubeLight", "#fff3df", emit=12)
    for y in range(-7, 26, 3):
        box("Tube", (-2.4, y, 4.05), (-2.28, y + 2.1, 4.1), tube)
        area((-2.3, y + 1, 3.95), (-1.6, y + 1, 0), 190, 0.3, (1, 0.93, 0.83), 2.2)
        if y % 2:
            area((1.0, y + 1, 4.6), (1, y + 1, 0), 110, 0.4, (0.9, 0.95, 1), 2.2, shadow=False)

    # Benches and a station sign on the platform wall, for scale.
    for y in (7.5, 14.5, 21):
        box("Bench", (-3.72, y, 0.42), (-3.25, y + 1.8, 0.48), red, 0.02)
        box("Leg", (-3.6, y + 0.3, 0), (-3.4, y + 0.4, 0.42), navy)
        box("Leg", (-3.6, y + 1.4, 0), (-3.4, y + 1.5, 0.42), navy)

    # ---- the train: local y = 0 at the nose, body towards +y
    train = link(bpy.data.objects.new("Train", None))
    body = mat("Body", "#f1efea", 0.22, coat=0.8)
    glass = mat("Glass", "#0c1018", 0.05, coat=1)
    warm = mat("Warm", "#ffd9a0", emit=2.6)
    X0, X1, L = 0.12, 2.78, 34.0
    MOD, DW, DH, WZ = 5.0, 0.78, 2.06, (0.98, 1.86)
    door0 = 3.6  # first door centre, from the nose
    doors = [door0 + MOD * i for i in range(6)]
    P = dict(parent=train)

    def side(y0, y1, z0, z1, m, t=0.05, bev=0.0):
        return box("Side", (X0, y0, z0), (X0 + t, y1, z1), m, bev, train)
    prev = 0.35
    for d in doors + [L + DW]:
        y0, y1 = prev, d - DW
        side(y0, y1, -0.12, 0.16, navy)
        side(y0, y1, 0.16, 0.32, red)
        side(y0, y1, 0.32, WZ[0], body)
        side(y0, y1, WZ[1], 2.5, body)
        k = max(1, round((y1 - y0) / 1.7))
        w = (y1 - y0) / k
        for j in range(k):
            side(y0 + j * w, y0 + j * w + 0.11, WZ[0], WZ[1], body)
            side(y0 + (j + 1) * w - 0.11, y0 + (j + 1) * w, WZ[0], WZ[1], body)
        prev = d + DW
    for d in doors:
        side(d - DW, d + DW, DH, 2.5, body)
        side(d - DW, d + DW, -0.12, 0.0, navy)
        box("Sill", (X0 - 0.02, d - DW, -0.02), (X0 + 0.14, d + DW, 0.004), mat("Sill", "#c9a227", 0.35, metal=0.6), 0, train)
    box("Floor", (X0, 0.4, -0.06), (X1, L, -0.02), mat("TrainFloor", "#4a4f68", 0.35, coat=0.3), 0, train)
    box("Back", (X1 - 0.05, 0.4, -0.1), (X1, L, 2.5), mat("BackWall", "#ffc978", 0.5, emit=0.75), 0, train)
    box("Seat", (X1 - 0.62, 0.9, 0.0), (X1 - 0.08, L, 0.46), red, 0.05, train)
    box("SeatBack", (X1 - 0.2, 0.9, 0.46), (X1 - 0.07, L, 1.0), red, 0.04, train)
    box("BackWin", (X1 - 0.08, 0.9, 1.08), (X1 - 0.055, L, 1.95), glass, 0, train)
    box("InLight", (1.2, 0.6, 2.36), (1.7, L, 2.4), warm, 0, train)
    pole = mat("Pole", "#f0b323", 0.25, coat=0.6)
    for d in doors:
        for dy in (-0.95, 0.95):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=2.4, location=(0.75, d + dy, 1.18))
            o = bpy.context.object
            o.data.materials.append(pole)
            o.parent = train
    # Roof
    a = np.radians(np.linspace(0, 180, 25))
    mx, hw = (X0 + X1) / 2, (X1 - X0) / 2
    v = [(mx + hw * math.cos(t), y, 2.48 + 0.42 * math.sin(t)) for y in (0.35, L) for t in a]
    mesh("Roof", v, [(i, i + 1, 25 + i + 1, 25 + i) for i in range(24)], mat("RoofM", "#c9c6c0", 0.35), flat=False).parent = train
    # Nose
    box("Nose", (X0, 0, -0.35), (X1, 0.5, 2.62), red, 0.2, train)
    box("Screen", (X0 + 0.28, -0.03, 1.12), (X1 - 0.28, 0.3, 2.0), glass, 0.1, train)
    box("Skirt", (X0 + 0.05, -0.02, -0.5), (X1 - 0.05, 0.4, 0.05), navy, 0.06, train)
    dest = led_page("Dest", ["ANGLAIS 2027"], 80, 0.021, mat("DestLamp", AMBER, emit=5))
    dest.location, dest.parent = (mx, -0.035, 2.27), train
    box("DestBox", (mx - 0.85, -0.03, 2.14), (mx + 0.85, 0.2, 2.4), mat("DestCase", "#0b0c10", 0.3), 0.03, train)
    beam = mat("Beam", "#fff6e2", emit=26)
    for x in (X0 + 0.42, X1 - 0.42):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=0.05, location=(x, -0.02, 0.5), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.object
        o.data.materials.append(beam)
        o.parent = train
        s = bpy.data.lights.new("Spot", "SPOT")
        s.energy, s.spot_size, s.spot_blend, s.color, s.shadow_soft_size = 2600, 1.0, 0.7, (1, 0.94, 0.82), 0.12
        so = link(bpy.data.objects.new("Spot", s))
        so.parent, so.location, so.rotation_euler = train, (x, -0.1, 0.5), (math.radians(-88), 0, math.pi)
    # Door leaves: every door opens; ours is number 2.
    leaves = []
    for d in doors:
        for sgn in (-1, 1):
            leaf = link(bpy.data.objects.new("Leaf", None))
            leaf.parent = train
            y0, y1 = (d - DW, d) if sgn < 0 else (d, d + DW)
            x = X0 - 0.025
            for lo, hi, m in (((y0, 0.0), (y1, 0.95), red), ((y0, 1.85), (y1, DH), red), ((y0, 0.95), (y0 + 0.13, 1.85), red), ((y1 - 0.13, 0.95), (y1, 1.85), red)):
                box("L", (x, lo[0] + 0.004, lo[1]), (x + 0.04, hi[0] - 0.004, hi[1]), m, 0, leaf)
            leaves.append((leaf, sgn))
    D = doors[1]
    glow = area((1.5, 0, 2.2), (-2, 0, 0.6), 1, 1.5, (1, 0.8, 0.52), 1.6)
    glow.parent = train
    glow.data.name = "Glow"
    glow.location = (1.3, D, 2.15)
    for d in doors[:3]:  # inside lamps, along the seats
        a_ = area((0, 0, 0), (0, 0, -1), 150, 0.5, (1, 0.80, 0.52), 3.6, shadow=False)
        a_.parent, a_.location, a_.rotation_euler = train, (1.35, d, 2.3), (0, math.radians(28), 0)
    world("#cdd6ea", 0.30)

    board, pages = led_board([["VOUS VOULEZ", "APPRENDRE", "L'ANGLAIS", "EN 2027 ?"], ["DÉPART", "JANVIER", "2027"]], 66, 43, 0.0345, (-0.98, 1.75, 2.92))
    for x in (-1.8, -0.1):
        box("Rod", (x - 0.02, 1.83, 3.6), (x + 0.02, 1.87, 5), navy)

    cam = camera(25)
    STOP = -2.2 - D  # nose position that puts our door at y = -2.2

    def update(f):
        show(pages[0], f < 118)
        show(pages[1], f >= 122)
        # 72..176: the train comes in from the tunnel and brakes.
        k = min(1, max(0, (f - 52) / 124))
        train.location.y = STOP + (78 - STOP) * (1 - k) ** 2.35
        o = smooth(196, 226, f)
        for leaf, sgn in leaves:
            leaf.location.y = sgn * 0.74 * o
        glow.data.energy = 14 + 420 * o
        # The camera watches the board, then turns to the doors and boards.
        t = smooth(126, 192, f)
        b = smooth(224, 300, f)
        pos = Vector((-1.05 - 0.02 * f / 30, -2.35 + 0.4 * smooth(0, 120, f), 1.5)).lerp(Vector((-2.95, -2.2, 1.42)), t)
        pos.x += 3.5 * b
        d0, d1 = Vector((-0.78, 3.0, 1.92)) - Vector((-1.05, -2.55, 1.5)), Vector((1, 0, -0.03))
        d0.normalize()
        # Turn through an arc, not through the head.
        a0, a1 = math.atan2(d0.y, d0.x), 0.0
        aa = a0 + (a1 - a0) * t
        z = d0.z * (1 - t) + d1.z * t
        aim(cam, pos, pos + Vector((math.cos(aa), math.sin(aa), z)))
        cam.data.lens = 25 + 3 * t
    return 300, update


# ------------------------------------------------------------------- the ride

GAP = 7.0  # metres between two stops
STOPS = 6
HOLD, MOVE = 42, 18  # frames; 60 per stop = one bar of music


def shot_ride():
    """The view from the train window. One red line runs along the wall."""
    white = mat("White", WHITE, 0.2, coat=0.8)
    navy = mat("Navy", NAVY, 0.22, coat=0.8)
    red = mat("Red", RED, 0.22, coat=0.8)
    ink = mat("Ink", "#10163a", 0.3, coat=0.4)
    up = (math.pi / 2, 0, 0)

    def wall(x0, x1, m):
        v = [(x0, 0, -3), (x1, 0, -3), (x1, 0, 5), (x0, 0, 5)]
        mesh("Wall", v, [(0, 1, 2, 3)], m, [(p[0], p[2]) for p in v])
    cream_t = tiles("CreamT", "#f1ebdd", "#a39c8d", 0.30, 0.15)
    navy_t = tiles("NavyT", "#1b2560", "#0a0f2c", 0.30, 0.15)
    red_t = tiles("RedT", "#c4322a", "#6d130e", 0.30, 0.15)
    zones = [cream_t, navy_t, red_t, cream_t, navy_t, cream_t]
    for i, m in enumerate(zones):
        wall(-20 if i == 0 else GAP * (i - 0.5), GAP * (i + 0.5) if i < STOPS - 1 else 60, m)
        if i:  # a bright pier between two stations: the flicker of a moving train
            box("Pier", (GAP * (i - 0.5) - 0.22, -0.16, -3), (GAP * (i - 0.5) + 0.22, 0, 5), white, 0.03)

    LZ = 0.62  # the line
    for i in range(STOPS):
        on_red = i == 2
        x0 = -20 if i == 0 else GAP * (i - 0.5)
        x1 = GAP * (i + 0.5) if i < STOPS - 1 else GAP * i - 1.2
        box("Line", (x0, -0.05, LZ - 0.07), (x1, -0.004, LZ + 0.07), white if on_red else red)

    def station(i, title, info, dark):
        x = GAP * i
        for rad, y, m in ((0.27, -0.09, red if i != 2 else white), (0.165, -0.12, white if i != 2 else red)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=rad, depth=0.08, location=(x, y, LZ), rotation=up)
            bpy.context.object.data.materials.append(m)
            bpy.ops.object.shade_auto_smooth()
        text(title, 0.62, white if dark else ink, (x, -0.02, 1.72), up, 2.42, 0.03)
        text(info, 0.25, white if dark else ink, (x, -0.015, -0.12), up, 2.36, 0.012)

    station(0, "En\nindividuel", "Particuliers, cadres,\nétudiants", False)
    station(1, "En petit\ngroupe", "4 participants\nmaximum", True)
    station(2, "En\nentreprise", "Dans vos locaux\nou en visio", True)
    station(3, "Où ?", "Fréjus, Saint-Raphaël\nToulon à Nice : centres, écoles\nPartout en France : en visio", False)

    # Antony's poster, in its frame.
    x = GAP * 4
    w, h = 2.36, 3.6
    box("Frame", (x - w / 2 - 0.09, -0.12, 1.0 - h / 2 - 0.09), (x + w / 2 + 0.09, 0, 1.0 + h / 2 + 0.09), mat("Alu", "#cfccc6", 0.25, metal=0.9), 0.03)
    box("Paper", (x - w / 2, -0.13, 1.0 - h / 2), (x + w / 2, -0.1, 1.0 + h / 2), mat("Paper", "#f7f1e4", 0.45, coat=0.4))
    ph = mat("Photo", "#ffffff", 0.35, coat=0.5)
    im = ph.node_tree.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(os.path.abspath(PHOTO))
    b = ph.node_tree.nodes["Principled BSDF"]
    ph.node_tree.links.new(im.outputs[0], b.inputs["Base Color"])
    z0, z1 = 0.28, 1.0 + h / 2
    v = [(x - w / 2, -0.135, z0), (x + w / 2, -0.135, z0), (x + w / 2, -0.135, z1), (x - w / 2, -0.135, z1)]
    mesh("Photo", v, [(0, 1, 2, 3)], ph, [(0.02, 0.10), (0.98, 0.10), (0.98, 0.955), (0.02, 0.955)])
    text("Antony Addy", 0.42, red, (x, -0.135, -0.02), up, 2.2, 0.004)
    text("Formateur d’anglais, britannique\n26 ans en France", 0.17, ink, (x, -0.135, -0.42), up, 2.2, 0.003)

    # Terminus: the board, the roundel, the address.
    x = GAP * 5
    m = mat("Logo", "#ffffff", 0.25, coat=0.8)
    im = m.node_tree.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(os.path.abspath(os.path.join(ROOT, "public", "brand", "antony-addy-formations-roundel.png")))
    iw, ih = im.image.size
    b = m.node_tree.nodes["Principled BSDF"]
    m.node_tree.links.new(im.outputs["Color"], b.inputs["Base Color"])
    m.node_tree.links.new(im.outputs["Alpha"], b.inputs["Alpha"])
    # All of it sits clear of Instagram's header and caption bar.
    lh = 1.05
    lw = lh * iw / ih
    v = [(x - lw / 2, -0.06, 1.84), (x + lw / 2, -0.06, 1.84), (x + lw / 2, -0.06, 1.84 + lh), (x - lw / 2, -0.06, 1.84 + lh)]
    mesh("Logo", v, [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)])
    board, pages = led_board([["TERMINUS"], ["INSCRIPTIONS", "OUVERTES"]], 68, 24, 0.0345, (x, -0.24, 1.26))
    box("Plate", (x - 1.25, -0.09, -0.70), (x + 1.25, 0, 0.66), red, 0.05)
    text("Contactez-moi", 0.5, white, (x, -0.1, 0.38), up, 2.2, 0.012)
    text("06 49 82 98 26", 0.4, white, (x, -0.1, -0.06), up, 2.1, 0.008)
    text("antonyaddy.com", 0.3, white, (x, -0.1, -0.45), up, 2.1, 0.008)

    # The window we look through, fixed to the camera.
    cam = camera(50)
    D = 6.9
    hh, hw = D * 0.36, D * 0.36 * 9 / 16  # half the view at the wall

    def rounded(w, h0, h1, r, n=14):
        pts = []
        for cx, cz, a0 in ((w - r, h1 - r, 0), (-w + r, h1 - r, 90), (-w + r, h0 + r, 180), (w - r, h0 + r, 270)):
            pts += [(cx + r * math.cos(math.radians(a0 + 90 * k / n)), cz + r * math.sin(math.radians(a0 + 90 * k / n))) for k in range(n + 1)]
        return pts
    d = 1.0  # one metre in front of the lens
    W, H = 0.36 * 9 / 16, 0.36
    inner, mid, outer = rounded(W * 0.955, -H * 0.93, H * 0.95, 0.03), rounded(W * 0.985, -H * 0.95, H * 0.967, 0.035), rounded(W * 2, -H * 2, H * 2, 0.04)
    n = len(inner)
    rubber = mat("Rubber", "#0a0b0f", 0.5)
    for a, b, m, dz in ((inner, mid, rubber, 0.0), (mid, outer, mat("Cabin", "#a3241b", 0.35, coat=0.5), 0.004)):
        v = [(p[0], p[1], -d - dz) for p in a] + [(p[0], p[1], -d) for p in b]
        o = mesh("Window", v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
        o.parent = cam

    world("#e8ecf6", 0.55)
    for i in range(-1, STOPS + 1):
        area((GAP * i - 1.6, -3.4, 4.4), (GAP * i, 0, 0.8), 330, 1.0, (1, 0.95, 0.88), 1.0)
        area((GAP * i + 1.8, -3.0, 2.8), (GAP * i, 0, 0.6), 90, 1.6, (0.9, 0.95, 1), 1.0, spec=0.3)

    def update(f):
        # Braking into each stop: a quick start, a long glide.
        p = 0.0
        for i in range(STOPS):
            t = min(1, max(0, (f - (60 * i - MOVE)) / (MOVE + 14)))
            p += (smooth(0, 1, t) * 0.75 + (1 - (1 - t) ** 3) * 0.25)
        moving = abs(math.sin(math.pi * min(1, max(0, ((f + MOVE) % 60) / (MOVE + 14)))))
        moving = moving if f < 60 * STOPS - 30 and (f + MOVE) % 60 < MOVE + 14 else 0
        x = GAP * (p - 1)
        push = 0.12 * smooth(318, 440, f)
        z = 0.95 + 0.006 * math.sin(f * 1.7) * moving
        aim(cam, (x, -D + push, z), (x, 0, z))
        cam.rotation_euler.y += 0.004 * math.sin(f * 1.1) * moving
        show(pages[0], f < 332)
        show(pages[1], f >= 336)
    return 450, update


SHOTS = {k[5:]: v for k, v in list(globals().items()) if k.startswith("shot_")}


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    frames, update = SHOTS[SHOT]()
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, int(opt("--scale", 100))
    r.fps, r.use_persistent_data = 30, True
    r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGB"
    r.engine = "BLENDER_EEVEE"
    sc.eevee.taa_render_samples = int(opt("--samples", 32))
    sc.eevee.use_raytracing = True
    sc.eevee.shadow_pool_size = "1024"
    sc.view_settings.view_transform = "Standard"  # keep brand colours true
    sc.view_settings.exposure = {"station": -0.55, "ride": -0.6}[SHOT]
    a, b = (int(x) for x in opt("--range", (0, frames), 2))
    os.makedirs(OUT, exist_ok=True)
    # Everything is keyed on every frame, so motion blur sees the movement.
    moving = [o for o in bpy.data.objects if o.name.startswith(("Cam", "Train", "Leaf", "Page"))]
    for f in range(-1, frames + 1):
        update(f)
        for o in moving:
            for ch in ("location", "rotation_euler", "hide_render"):
                o.keyframe_insert(ch, frame=f)
        for d in [c for c in (bpy.data.lights.get("Glow"),) if c]:
            d.keyframe_insert("energy", frame=f)
    r.use_motion_blur, r.motion_blur_shutter = True, 0.45
    for f in range(a, b, int(opt("--step", 1))):
        path = os.path.join(OUT, f"{f:04d}.png")
        if os.path.exists(path):
            continue
        sc.frame_set(f)
        r.filepath = path
        bpy.ops.render.render(write_still=True)


main()
