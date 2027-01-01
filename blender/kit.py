"""Small modelling toolkit used by cast.py and town.py.

A Model collects bevelled primitives (each with a material and, for characters,
a bone) and finish() turns them into one clean Blender object.
Z is up, things face -Y, units are studs (a character is about 5 tall).
"""
import math, random
from pathlib import Path
import bpy, bmesh
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
GLB = ROOT / "web/models"
_mats, _font = {}, None

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    globals()["_font"] = None

def linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

SPECIAL = {"Glass": ("#3f86c9", .08, 0), "Gold": ("#f2b21c", .25, .8), "Steel": ("#aab4c2", .35, .6),
           "Asphalt": ("#555c70", .85, 0), "Grass": ("#62c62e", .9, 0), "Walk": ("#e9e4de", .8, 0),
           "Tint": ("#ffffff", .4, 0), "Lamp": ("#fff1b8", .4, 0), "Water": ("#27b7ee", .06, 0)}

def material(key):
    """key is a name from SPECIAL or a hex colour."""
    if key.startswith("Glow") and key not in _mats:          # "Glow#ff7a1a" shines by itself
        m = _mats[key] = bpy.data.materials.new("Glow_" + key[5:])
        if not m.node_tree: m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Base Color"].default_value = b.inputs["Emission Color"].default_value = m.diffuse_color = linear(key[4:])
        b.inputs["Emission Strength"].default_value = 2.2
    if key not in _mats:
        hexcode, rough, metal = SPECIAL.get(key, (key, .5, 0))
        m = _mats[key] = bpy.data.materials.new(key.replace("#", "c_"))
        if not m.node_tree: m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Base Color"].default_value = m.diffuse_color = linear(hexcode)
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = rough, metal
    return _mats[key]

class Model:
    def __init__(self):
        self.v, self.f, self.m, self.b, self.mats = [], [], [], [], []
        self.bone = None
        self.xf = Matrix()                      # set to place a group of parts

    def _take(self, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
        M = self.xf @ Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
        if M.determinant() < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        if mat not in self.mats: self.mats.append(mat)
        k, n = self.mats.index(mat), len(self.v)
        bm.verts.index_update()
        self.v += [M @ v.co for v in bm.verts]
        self.b += [self.bone] * len(bm.verts)
        for f in bm.faces:
            self.f.append([n + v.index for v in f.verts]); self.m.append(k)
        bm.free()

    @staticmethod
    def _bevel(bm, w, seg, angle=40):
        if w:
            e = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angle)]
            bmesh.ops.bevel(bm, geom=e, offset=w, segments=seg, affect="EDGES", profile=.5, clamp_overlap=True)

    def box(self, mat, c, s, bevel=.08, seg=2, rot=(0, 0, 0), taper=1):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            k = taper if v.co.z > 0 else 1
            v.co = Vector((v.co.x * s[0] * k, v.co.y * s[1] * k, v.co.z * s[2]))
        self._bevel(bm, bevel, seg); self._take(bm, mat, c, rot)

    def cyl(self, mat, c, r, h, axis="z", r2=None, n=20, bevel=0, seg=2, rot=(0, 0, 0), sx=1, sy=1):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
        bmesh.ops.scale(bm, vec=(sx, sy, 1), verts=bm.verts)
        self._bevel(bm, bevel, seg, 50)
        R = {"z": Matrix(), "x": Matrix.Rotation(math.pi / 2, 4, "Y"), "y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
        bm.transform(R); self._take(bm, mat, c, rot)

    def ball(self, mat, c, r, s=(1, 1, 1), sub=2, noise=0, seed=0, rot=(0, 0, 0)):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        rnd = random.Random(seed)
        for v in bm.verts:
            v.co *= 1 + rnd.uniform(-noise, noise)
            v.co = Vector(a * b for a, b in zip(v.co, s))
        self._take(bm, mat, c, rot)

    def prism(self, mat, pts, depth, c=(0, 0, 0), rot=(0, 0, 0), bevel=.06, seg=2):
        """Extrude a polygon given as (x, z) points, centred on y."""
        bm = bmesh.new()
        f = bm.faces.new([bm.verts.new((x, -depth / 2, z)) for x, z in pts])
        e = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in e["geom"] if isinstance(v, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        self._bevel(bm, bevel, seg, 20); self._take(bm, mat, c, rot)

    def torus(self, mat, c, R, r, n=24, k=10, rot=(0, 0, 0), arc=1, squash=1):
        bm = bmesh.new(); rings = []
        for i in range(n + (arc < 1)):
            a = i / n * math.tau * arc
            rings.append([bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), squash * r * math.sin(b)))
                          for b in (j / k * math.tau for j in range(k))])
        for i in range(n if arc == 1 else len(rings) - 1):
            p, q = rings[i], rings[(i + 1) % len(rings)]
            for j in range(k): bm.faces.new((p[j], q[j], q[(j + 1) % k], p[(j + 1) % k]))
        if arc < 1: bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        self._take(bm, mat, c, rot)

    def text(self, mat, s, c, size, depth=.1, rot=(0, 0, 0)):
        global _font
        if _font is None: _font = bpy.data.fonts.load(str(ROOT / "blender/Poppins-ExtraBold.ttf"))
        cu = bpy.data.curves.new("t", "FONT")
        cu.body, cu.font, cu.size, cu.extrude, cu.resolution_u = s, _font, size, depth, 3
        cu.align_x, cu.align_y = "CENTER", "CENTER"
        ob = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        bm = bmesh.new(); bm.from_mesh(me)
        bm.transform(Matrix.Rotation(math.pi / 2, 4, "X")); self._take(bm, mat, c, rot)
        bpy.data.objects.remove(ob)

    def finish(self, name, sharp=48):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        for k in self.mats: me.materials.append(material(k))
        me.polygons.foreach_set("material_index", self.m)
        me.polygons.foreach_set("use_smooth", [True] * len(self.f))
        me.set_sharp_from_angle(angle=math.radians(sharp))
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        for b in dict.fromkeys(self.b):
            if b: ob.vertex_groups.new(name=b).add([i for i, x in enumerate(self.b) if x == b], 1, "REPLACE")
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        w = ob.modifiers.new("N", "WEIGHTED_NORMAL"); w.keep_sharp = True
        bpy.ops.object.modifier_apply(modifier="N")
        return ob

def export(path, **k):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_yup=True, export_animations=False, **k)
