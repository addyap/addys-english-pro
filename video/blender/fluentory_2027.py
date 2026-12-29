"""
The ivory "2027" of the silk reel on one line, on a transparent ground, for
the Fluentory visuals (the Fluentory logo itself never changes).

    blender -b -P fluentory_2027.py -- /absolute/path/2027.png
"""
import os
import sys

import bpy
from mathutils import Vector

out = sys.argv[sys.argv.index("--") + 1]
HERE = os.path.dirname(os.path.abspath(__file__))


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1.0)


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# Same porcelain, font, depth and bevel as shot_drape in silk.py.
m = bpy.data.materials.new("Porcelain")
m.use_nodes = True
b = m.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = srgb("#f6efe2")
b.inputs["Roughness"].default_value = 0.22
b.inputs["Coat Weight"].default_value = 0.8
c = bpy.data.curves.new("2027", "FONT")
c.body, c.size, c.align_x, c.align_y = "2027", 3.25, "CENTER", "CENTER"
c.font = bpy.data.fonts.load(os.path.join(HERE, "fonts", "bricolage.ttf"))
c.space_character, c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = 0.96, 0.3, 0.07, 6, 24
c.materials.append(m)
num = bpy.data.objects.new("2027", c)
sc.collection.objects.link(num)


def light(loc, energy, size, size_y, color):
    d = bpy.data.lights.new("L", "AREA")
    d.energy, d.shape, d.size, d.size_y, d.color = energy, "RECTANGLE", size, size_y, color
    o = bpy.data.objects.new("L", d)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)


light((-5, 6, 7), 800, 5, 2, (1, 0.96, 0.9))
light((6, 1, 6), 200, 2, 6, (0.75, 0.82, 1))
light((0, -7, 3), 60, 8, 1, (1, 0.55, 0.5))
w = bpy.data.worlds.new("W")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = srgb("#b9b6c4")
w.node_tree.nodes["Background"].inputs[1].default_value = 0.5
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.lens = 70
cam.location = (0, -3.2, 18)
cam.rotation_euler = (0.176, 0, 0)  # straight up, seen slightly from below
sc.collection.objects.link(cam)
sc.camera = cam
r = sc.render
r.engine, r.film_transparent = "BLENDER_EEVEE", True
r.resolution_x, r.resolution_y = 1600, 700
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
sc.eevee.taa_render_samples = 64
sc.view_settings.view_transform = "Standard"
r.filepath = out
bpy.ops.render.render(write_still=True)
