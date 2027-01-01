"""Step 1 - Blender. Models and rigs a blocky character, then writes:
  web/models/character.glb   what Three.js animates
  out/character.blend        open this in desktop Blender to edit by hand
  out/model-preview.png      (with --preview) a quick Cycles render

Units are studs. Z is up and the character faces -Y, so in Three.js it is
Y up and faces +Z. Every bone points straight up with roll 0, which means all
joints have an identity rest rotation: in animation code, x = swing
forward/back, y = twist, z = lean sideways, for every joint.
"""
import sys
from math import radians, pi
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- colours (change these to restyle the character) ----------
COLORS = {
    "Skin": "#f2c14e", "Shirt": "#e5383b", "Sleeve": "#f8f4ec", "Pants": "#2b4c9b",
    "Shoes": "#f8f4ec", "Sole": "#23252b", "Hair": "#4a2a1a", "Face": "#1b1b20", "Badge": "#ffd23f",
}

def linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def material(name, hexcode):
    m = bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = linear(hexcode)
    b.inputs["Roughness"].default_value = .45
    m.diffuse_color = linear(hexcode)
    return m

MATS = {k: material(k, v) for k, v in COLORS.items()}

# ---------- skeleton: name -> (parent, pivot) ----------
BONES = {
    "Root": (None, (0, 0, 0)),
    "Hips": ("Root", (0, 0, 2.0)),
    "Spine": ("Hips", (0, 0, 2.4)),
    "Head": ("Spine", (0, 0, 4.0)),
    "Mouth": ("Head", (0, -.62, 4.38)),
}
for s, x in (("L", 1), ("R", -1)):      # L is the character's own left
    BONES |= {
        f"Eye{s}": ("Head", (.25 * x, -.62, 4.74)),
        f"UpperArm{s}": ("Spine", (1.5 * x, 0, 3.52)),
        f"LowerArm{s}": (f"UpperArm{s}", (1.5 * x, 0, 2.92)),
        f"Hand{s}": (f"LowerArm{s}", (1.5 * x, 0, 2.32)),
        f"UpperLeg{s}": ("Hips", (.5 * x, 0, 2.0)),
        f"LowerLeg{s}": (f"UpperLeg{s}", (.5 * x, 0, 1.1)),
        f"Foot{s}": (f"LowerLeg{s}", (.5 * x, 0, .34)),
    }

# ---------- parts: each is rigidly attached to one bone ----------
parts = []

def finish(ob, bone, mat, bevel, segments):
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel:
        m = ob.modifiers.new("Bevel", "BEVEL")
        m.width, m.segments, m.limit_method = bevel, segments, "ANGLE"
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.shade_auto_smooth(angle=radians(40)) if bevel < .1 else bpy.ops.object.shade_smooth()
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    ob.data.materials.clear()
    ob.data.materials.append(MATS[mat])
    ob.vertex_groups.new(name=bone).add(range(len(ob.data.vertices)), 1, "REPLACE")
    parts.append(ob)
    return ob

def box(bone, mat, center, size, bevel=.05, segments=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center, rotation=rot)
    ob = bpy.context.object
    ob.scale = size
    return finish(ob, bone, mat, bevel, segments)

def hinge(bone, mat, center, radius, width):
    """Cylinder across a joint, so a bent knee or elbow has no gap."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=radius, depth=width,
                                        location=center, rotation=(0, pi / 2, 0))
    return finish(bpy.context.object, bone, mat, .02, 2)

def disc(bone, mat, center, w, h, depth=.05):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.5, depth=1, location=center,
                                        rotation=(pi / 2, 0, 0))
    ob = bpy.context.object
    ob.scale = (w, h, depth)
    return finish(ob, bone, mat, .01, 2)

def span(bone, mat, x, z0, z1, w=.96, d=.96, **k):
    return box(bone, mat, (x, 0, (z0 + z1) / 2), (w, d, z1 - z0), **k)

# torso
span("Hips", "Pants", 0, 1.98, 2.46, w=1.98, d=.98)
span("Spine", "Shirt", 0, 2.40, 4.0, w=2.0, d=1.0, bevel=.07)
disc("Spine", "Badge", (0, -.51, 3.25), .72, .72)
disc("Spine", "Shirt", (0, -.535, 3.25), .44, .44)

# head, face, hair
box("Head", "Skin", (0, 0, 4.62), (1.24, 1.24, 1.24), bevel=.26, segments=8)
for s, x in (("L", 1), ("R", -1)):
    disc(f"Eye{s}", "Face", (.25 * x, -.625, 4.74), .15, .27)
def smile():
    cu = bpy.data.curves.new("smile", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = "3D", .032, 4, True
    sp = cu.splines.new("POLY")
    n = 15
    sp.points.add(n - 1)
    for i, p in enumerate(sp.points):
        t = i / (n - 1) * 2 - 1
        p.co = (.24 * t, -.628, 4.33 + .13 * t * t, 1)
    ob = bpy.data.objects.new("smile", cu)
    scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target="MESH")
    finish(bpy.context.object, "Mouth", "Face", 0, 1)
smile()
H = dict(bevel=.1, segments=4)
box("Head", "Hair", (0, .04, 5.2), (1.4, 1.38, .34), bevel=.13, segments=5)
box("Head", "Hair", (0, .48, 4.86), (1.38, .5, .8), **H)
for x in (-1, 1):
    box("Head", "Hair", (.63 * x, .1, 4.92), (.16, .9, .56), bevel=.06)
for x, w, h, tilt in ((-.45, .5, .34, .12), (-.02, .5, .26, -.1), (.43, .48, .38, -.22)):
    box("Head", "Hair", (x, -.58, 5.13), (w, .24, h), bevel=.08, rot=(0, tilt, 0))
box("Head", "Hair", (.12, -.08, 5.42), (.72, .8, .26), rot=(-.12, .14, 0), **H)

# arms and legs
for s, x in (("L", 1.5), ("R", -1.5)):
    span(f"UpperArm{s}", "Shirt", x, 2.92, 4.0)
    hinge(f"UpperArm{s}", "Sleeve", (x, 0, 2.92), .465, .89)
    span(f"LowerArm{s}", "Sleeve", x, 2.34, 2.92, w=.95, d=.95)
    span(f"Hand{s}", "Skin", x, 2.0, 2.40, w=.90, d=.90, bevel=.09)
for s, x in (("L", .5), ("R", -.5)):
    hinge(f"UpperLeg{s}", "Pants", (x, 0, 2.0), .465, .89)
    span(f"UpperLeg{s}", "Pants", x, 1.1, 2.0)
    hinge(f"LowerLeg{s}", "Pants", (x, 0, 1.1), .465, .89)
    span(f"LowerLeg{s}", "Pants", x, .34, 1.1, w=.95, d=.95)
    box(f"Foot{s}", "Shoes", (x, -.06, .25), (.97, 1.1, .3), bevel=.08)
    box(f"Foot{s}", "Sole", (x, -.06, .06), (.98, 1.14, .12), bevel=.03)

# ---------- join, rig, bind ----------
bpy.ops.object.select_all(action="DESELECT")
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.object
body.name = body.data.name = "Body"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

arm = bpy.data.armatures.new("Rig")
rig = bpy.data.objects.new("Rig", arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for name, (parent, pivot) in BONES.items():
    b = arm.edit_bones.new(name)
    b.head, b.tail, b.roll = pivot, Vector(pivot) + Vector((0, 0, .3)), 0
    if parent: b.parent = arm.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")
body.parent = rig
body.modifiers.new("Armature", "ARMATURE").object = rig

missing = set(BONES) - {g.name for g in body.vertex_groups} - {"Root"}
assert not missing, f"bones with no geometry: {missing}"

# ---------- save ----------
(ROOT / "out").mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "out/character.blend"))
bpy.ops.export_scene.gltf(filepath=str(ROOT / "web/models/character.glb"), export_format="GLB",
                          export_yup=True, export_animations=False, export_skins=True)
print(f"MODEL OK  {len(body.data.polygons)} faces, {len(arm.bones)} bones")

if "--preview" in sys.argv:
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.location = (5.5, -11, 5)
    cam.rotation_euler = (Vector((0, 0, 2.7)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 60
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy, sun.data.angle, sun.rotation_euler = 3, .2, (.8, .2, .5)
    for o in (cam, sun): scene.collection.objects.link(o)
    bpy.ops.mesh.primitive_plane_add(size=60)
    w = bpy.data.worlds.new("World"); scene.world = w
    if not w.node_tree: w.use_nodes = True
    bg = next((n for n in w.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg: bg.inputs[0].default_value = (.55, .75, 1, 1)
    scene.camera = cam
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising = 48, False
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y = 700, 800
    scene.render.filepath = str(ROOT / "out/model-preview.png")
    bpy.ops.render.render(write_still=True)
