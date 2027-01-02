"""Models the cast. Every character shares one skeleton, so any animation works
on all of them. Writes web/models/cast/<name>.glb and out/cast.blend (last one).
Bones all point up with no roll: x = swing, y = twist, z = lean in Three.js."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
from mathutils import Vector
from kit import Model, reset, export, GLB, ROOT

BONES = {
    "Root": (None, (0, 0, 0)), "Hips": ("Root", (0, 0, 2.0)), "Spine": ("Hips", (0, 0, 2.4)),
    "Head": ("Spine", (0, 0, 4.0)), "Mouth": ("Head", (0, -.62, 4.36)), "MouthO": ("Head", (0, -.62, 4.33)),
    "Brows": ("Head", (0, -.62, 4.98)),
}
for s, x in (("L", 1), ("R", -1)):
    BONES |= {f"Eye{s}": ("Head", (.27 * x, -.62, 4.68)), f"UpperArm{s}": ("Spine", (1.5 * x, 0, 3.52)),
              f"LowerArm{s}": (f"UpperArm{s}", (1.5 * x, 0, 2.92)), f"Hand{s}": (f"LowerArm{s}", (1.5 * x, 0, 2.32)),
              f"UpperLeg{s}": ("Hips", (.5 * x, 0, 2.0)), f"LowerLeg{s}": (f"UpperLeg{s}", (.5 * x, 0, 1.1)),
              f"Foot{s}": (f"LowerLeg{s}", (.5 * x, 0, .34))}

def face(m, skin, girl, brow, blush="#f58f84"):
    Y = -.625
    if girl == "pal":                                   # the shadow once he stops pretending: big soft eyes, tiny sad mouth
        for s, x in (("L", 1), ("R", -1)): m.bone = f"Eye{s}"; m.ball("Glow#d58bff", (.28 * x, Y, 4.66), .23, (.8, .2, 1), sub=3); m.ball("#ffffff", (.28 * x + .05, Y - .045, 4.75), .06, (1, .4, 1), sub=1); m.bone = "Brows"; m.box("#3a2a5a", (.3 * x, Y - .01, 4.98), (.28, .05, .07), .02, rot=(0, .4 * x, 0))
        m.bone = "Mouth"; m.prism("Glow#b45cff", [(.17 * math.cos(a), .15 * math.sin(a)) for a in (-math.pi * i / 10 for i in range(11))], .05, (0, Y, 4.38), bevel=0)
        m.bone = "MouthO"; m.ball("Glow#b45cff", (0, Y, 4.33), .1, (1, .2, 1), sub=2); return
    if girl == "shade":                                 # only two burning eyes and a jagged grin
        for s, x in (("L", 1), ("R", -1)): m.bone = f"Eye{s}"; m.box("Glow#d58bff", (.28 * x, Y, 4.7), (.32, .06, .17), .03, 1, rot=(0, -.38 * x, 0))
        m.bone = "Head"; m.prism("Glow#b45cff", [(-.36, .07), (-.24, -.02), (-.18, .05), (-.08, -.05), (0, .03), (.08, -.05), (.18, .05), (.24, -.02), (.36, .07), (.22, -.14), (0, -.19), (-.22, -.14)], .05, (0, Y, 4.34), bevel=0); return
    for s, x in (("L", 1), ("R", -1)):
        m.bone = f"Eye{s}"
        m.ball("#1d1a22", (.27 * x, Y, 4.68), .2, (.58, .17, 1), sub=3)
        m.ball("#ffffff", (.27 * x + .035, Y - .035, 4.755), .05, (1, .4, 1.15), sub=1)
        m.ball("#ffffff", (.27 * x - .035, Y - .035, 4.60), .024, (1, .4, 1), sub=1)
        if girl:
            for i in range(3):
                m.box("#1d1a22", ((.37 + .035 * i) * x, Y - .01, 4.80 - .055 * i), (.10, .03, .028), 0, rot=(0, -x * (.9 - .3 * i), 0))
        m.bone = "Brows"
        m.box(brow, (.28 * x, Y - .01, 4.95), (.25, .05, .06), .02, rot=(0, .16 * x, 0))
        m.bone = "Head"
        m.ball(blush, (.44 * x, Y + .012, 4.46), .08, (1.2, .25, .7), sub=2)
    m.bone = "Mouth"                                    # open, happy
    pts = [(.22 * math.cos(a), .2 * math.sin(a)) for a in (-math.pi * i / 12 for i in range(13))]
    m.prism("#5a1620", pts, .05, (0, Y, 4.42), bevel=0)
    m.box("#ffffff", (0, Y - .02, 4.395), (.36, .03, .05), .01)
    m.ball("#f4707a", (0, Y - .012, 4.285), .1, (1, .2, .55), sub=2)
    m.bone = "MouthO"                                   # shocked
    m.ball("#5a1620", (0, Y, 4.33), .155, (.85, .16, 1.15), sub=3)
    m.ball("#f4707a", (0, Y - .016, 4.24), .09, (1, .2, .55), sub=2)
    m.bone = "Head"

def hair(m, style, c):
    rnd = random.Random(style + c)
    m.bone = "Head"
    if style in ("messy", "spiky"):
        m.box(c, (0, .08, 5.10), (1.34, 1.28, .46), .18, 3)
        m.box(c, (0, .47, 4.82), (1.32, .46, .86), .15, 3)
        for x in (-1, 1): m.box(c, (.64 * x, .06, 4.84), (.14, .72, .6), .06, 2, rot=(0, 0, 0))
        up = .9 if style == "spiky" else .5
        for i in range(5):                              # fringe of chunky locks
            x = -.52 + .26 * i
            m.box(c, (x, -.60, 5.06 + .05 * (i % 2)), (.33, .26, .46), .09, 2, rot=(.12, rnd.uniform(-.45, .45), 0), taper=.8)
        for i in range(4):
            for j in range(4):                          # tufts over the crown
                x, y = -.48 + .32 * i, -.38 + .30 * j
                m.box(c, (x, y, 5.33), (.38, .36, .34 + .2 * up * rnd.random()), .1, 2,
                      rot=(rnd.uniform(-.1, .5), x * .9 + rnd.uniform(-.25, .25), rnd.uniform(-.5, .5)), taper=.62)
    elif style in ("bunches", "bun", "long", "bob"):
        m.box(c, (0, .07, 5.12), (1.36, 1.32, .46), .2, 4)
        m.box(c, (0, .46, 4.74 if style != "long" else 4.2), (1.34, .5, 1.0 if style != "long" else 2.0), .17, 3)
        for x in (-1, 1):
            m.box(c, (.36 * x, -.60, 5.10), (.64, .22, .30), .09, 3, rot=(0, .28 * x, 0))
            drop = .6 if style in ("bunches", "bun") else 1.1
            m.box(c, (.65 * x, .02, 5.1 - drop / 2), (.16, .9, drop), .07, 2)
            if style == "bunches":
                m.torus("#ff4f8b", (.74 * x, .1, 5.02), .11, .06, 12, 6, rot=(0, math.pi / 2, 0))
                m.ball(c, (.98 * x, .1, 4.86), .32, (.8, .95, 1.25), sub=3)
        if style == "bun": m.ball(c, (0, .2, 5.55), .36, (1, 1, .9), sub=3)
    elif style == "curly":                              # thick curls in three layers, a few hanging over the brow
        m.ball(c, (0, .12, 5.05), .74, (1.0, 1.0, .74), sub=3); m.box(c, (0, .46, 4.8), (1.3, .46, .8), .2, 3)
        dark = "#1c1210"
        for ring, (n, r, z, q) in enumerate(((16, .68, 5.0, .25), (13, .58, 5.32, .27), (8, .32, 5.56, .28))):
            for i in range(n):
                a = i / n * math.tau + ring * .3; x, y = r * math.cos(a), r * math.sin(a) + .08
                if ring == 0 and y < -.35 and abs(x) < .5: continue
                m.ball(c if (i + ring) % 3 else dark, (x, y, z + rnd.uniform(-.06, .06)), q * rnd.uniform(.85, 1.15), (1, 1, .95), sub=2, noise=.03, seed=i)
        for i, x in enumerate((-.5, -.28, -.05, .2, .45)): m.torus(c, (x, -.62, 5.1 + .05 * (i % 2)), .14, .085, 14, 8, rot=(math.pi / 2 + .2, 0, i)); m.ball(c, (x + .05, -.6, 5.24), .19, sub=2)
        for x in (-1, 1): [m.ball(c, (.64 * x, -.1 + .2 * k, 4.9 - .1 * k), .2, sub=2) for k in range(3)]
    elif style == "cap":
        m.box("#3d2517", (0, .2, 4.86), (1.32, 1.0, .44), .1, 3)
        m.box(c, (0, .02, 5.18), (1.38, 1.36, .5), .2, 4)
        m.box(c, (0, -.88, 5.03), (1.16, .62, .1), .045, 2, rot=(-.06, 0, 0))
        m.cyl("#ffffff", (0, -.66, 5.24), .2, .06, "y", bevel=.02)
    elif style == "helmet":
        m.box("#3d2517", (0, .2, 4.84), (1.32, 1.0, .4), .1, 3)
        m.box(c, (0, .0, 5.2), (1.42, 1.42, .56), .24, 5)
        m.box(c, (0, -.08, 5.0), (1.62, 1.72, .1), .045, 2)
        for x in (-.28, 0, .28): m.box(c, (x, 0, 5.48), (.13, 1.1, .12), .05, 2)
    elif style == "tophat":
        m.box("#e9e9ee", (0, .2, 4.84), (1.34, 1.0, .44), .12, 3)
        m.cyl(c, (0, 0, 5.16), 1.0, .12, n=32, bevel=.04)
        m.cyl("#e2392f", (0, 0, 5.34), .7, .26, n=32); m.cyl(c, (0, 0, 5.85), .66, 1.25, r2=.76, n=32, bevel=.06)
    elif style == "elder":
        m.box(c, (0, .47, 4.86), (1.36, .42, .74), .17, 3)
        for x in (-1, 1): m.box(c, (.65 * x, .1, 4.78), (.18, .74, .56), .08, 3)
        for i in range(7):
            m.ball(c, (-.45 + .15 * i, .1 + .2 * (i % 2), 5.24), .24, (1, 1.2, .8), sub=2)

def rigged(m, name, sharp=50):
    body = m.finish("Body", sharp=sharp)
    arm = bpy.data.armatures.new("Rig"); rig = bpy.data.objects.new("Rig", arm)
    bpy.context.scene.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for n, (parent, p) in BONES.items():
        b = arm.edit_bones.new(n); b.head, b.tail, b.roll = p, Vector(p) + Vector((0, 0, .3)), 0
        if parent: b.parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    body.parent = rig; body.modifiers.new("Armature", "ARMATURE").object = rig
    export(GLB / f"cast/{name}.glb", export_skins=True)
    print("CAST", name, sum(len(p.vertices) - 2 for p in body.data.polygons), "tris")

def extras_on(m, extras, hair):
    """Small add-ons that give a character a personality."""
    for e in extras:
        m.bone = "Head"
        if e in ("glasses", "shades"):
            frame = "#1d1a22" if e == "shades" else "#8a5a34"
            for x in (-.28, .28):
                if e == "shades": m.box("#15131c", (x, -.74, 4.69), (.5, .08, .36), .05, 2); m.box("#5b6b9a", (x - .08, -.785, 4.76), (.18, .01, .05), 0, rot=(0, .5, 0))
                else: m.torus(frame, (x, -.72, 4.68), .245, .035, 24, 8, rot=(math.pi / 2, 0, 0))
                m.box(frame, (x * 2.32, -.36, 4.74), (.05, .74, .06), .01, 1)
            m.box(frame, (0, -.74, 4.74), (.16, .05, .06), .01, 1)
        elif e == "moustache":
            for x in (-1, 1): m.ball(hair, (.17 * x, -.68, 4.475), .17, (1.35, .5, .5), sub=3, rot=(0, .32 * x, 0))
        elif e == "freckles":
            for x in (-1, 1):
                for dx, dz in ((0, 0), (.1, .03), (.05, -.06)): m.ball("#c97b4a", ((.36 + dx) * x, -.625, 4.50 + dz), .022, (1, .4, 1), sub=1)
        elif e == "chain":
            m.bone = "Spine"
            m.torus("Gold", (0, -.18, 3.72), .56, .085, 28, 8, rot=(1.0, 0, 0))
            m.cyl("Gold", (0, -.62, 3.1), .34, .12, "y", n=28, bevel=.03); m.text("#8a5a10", "$", (0, -.70, 3.1), .5, .02)
        elif e == "sash":
            m.bone = "Spine"
            m.box("#e2392f", (0, -.52, 3.18), (.42, .07, 2.0), .02, 1, rot=(0, .78, 0)); m.box("Gold", (0, -.545, 3.18), (.1, .07, 2.0), .01, 1, rot=(0, .78, 0))
            m.cyl("Gold", (.55, -.58, 2.72), .24, .1, "y", n=8, bevel=.03)
        elif e == "bow":
            m.bone = "Spine"
            for x in (-1, 1): m.box("#e2392f", (.2 * x, -.56, 3.84), (.32, .14, .28), .05, 2, rot=(0, .25 * x, 0))
            m.ball("#b8271f", (0, -.6, 3.84), .09, sub=2)
        elif e == "headband":
            m.box("#e2392f", (0, -.02, 4.98), (1.36, 1.36, .2), .05, 2); m.box("Gold", (0, -.72, 4.98), (.34, .06, .22), .04, 2)
            for k in (-1, 1): m.box("#e2392f", (.16 * k, .95, 4.72), (.2, .1, .85), .04, 2, rot=(.5, .22 * k, 0))
        elif e == "cape":
            m.bone = "Spine"; m.box("#e2392f", (0, .66, 2.75), (2.1, .12, 2.7), .06, 2, rot=(.1, 0, 0)); m.box("#e2392f", (0, .42, 4.0), (2.2, .5, .3), .1, 2)
            for x in (-1, 1): m.cyl("Gold", (.82 * x, -.52, 3.86), .17, .1, "y", n=12, bevel=.03)
        elif e == "checks":
            m.bone = "Spine"
            for i in range(10):
                m.box("#1f2330", (-.9 + .2 * i, -.515, 3.08 + .2 * (i % 2)), (.2, .04, .2), 0)

def golem(name, core, rocks, eyes, king=False, kind=None):
    """A rock giant on the same skeleton: a core that shows through the cracks."""
    reset(); m = Model(); rnd = random.Random(8)
    def shell(c, s, n, gap=.07, skip=None):
        m.box(core, c, [v - .12 for v in s], .04, 1)
        cell = [s[i] / n[i] for i in range(3)]
        for i in range(n[0]):
            for j in range(n[1]):
                for k in range(n[2]):
                    if all(0 < q < n[a] - 1 for a, q in enumerate((i, j, k))): continue
                    if skip and j == 0 and (i, k) in skip: continue
                    o = [c[a] + (q + .5) * cell[a] - s[a] / 2 for a, q in enumerate((i, j, k))]
                    m.box(rnd.choice(rocks), o, [cell[a] - gap + rnd.uniform(0, .05) for a in range(3)], .07, 1,
                          rot=[rnd.uniform(-.07, .07) for _ in range(3)])
    m.bone = "Hips"; shell((0, 0, 2.2), (1.9, 1.0, .55), (3, 2, 1))
    m.bone = "Spine"; shell((0, 0, 3.25), (2.3, 1.25, 1.6), (4, 2, 3))
    for x in (-1, 1): m.box(rocks[0], (1.15 * x, .05, 4.15), (1.25, 1.3, .6), .12, 2, rot=(0, .3 * x, 0))
    m.bone = "Head"; shell((0, 0, 4.62), (1.35, 1.25, 1.15), (3, 2, 3), skip={(0, 1), (1, 1), (2, 1), (1, 0), (0, 0), (2, 0)})
    m.box(rocks[2], (0, -.6, 4.5), (1.12, .12, .82), .05, 1)
    m.box(rocks[1], (0, -.62, 4.9), (1.3, .25, .26), .08, 2, rot=(.15, 0, 0))
    for i, x in enumerate((-.5, -.17, .17, .5)): m.box(rocks[i % 2], (x, .05, 5.35), (.3, .5, .55), .05, 1, rot=(0, x * .8, 0), taper=.15)
    if king:                                            # gold crown, icicle beard and shoulder spikes
        m.box("Gold", (0, 0, 5.3), (1.5, 1.4, .3), .06, 2)
        for i in range(8): a = i * math.tau / 8; m.cyl("Gold", (.66 * math.cos(a), .62 * math.sin(a), 5.65), .17, .62, r2=.02, n=6); m.ball("Glow#39c0ff", (.76 * math.cos(a), .72 * math.sin(a), 5.3), .1, sub=1)
        for i in range(6): m.cyl("#f4fbff", (-.45 + .18 * i, -.66, 3.95 - .1 * (2.5 - abs(i - 2.5))), .12, .6 + .12 * (2.5 - abs(i - 2.5)), r2=.01, n=6, rot=(math.pi, 0, 0))
        m.bone = "Spine"
        for x in (-1, 1):
            for k in range(3): m.cyl("#dff4ff", ((1.0 + .3 * k) * x, .05, 4.6 - .12 * k), .2, 1.0, r2=.01, n=6, rot=(0, (.25 + .3 * k) * x, 0))
    if kind:                                            # tide: coral and tentacles, earth: moss, trunks and crystals
        horn = lambda c, p, t, h, r=.2: m.cyl(c, p, r, h, r2=.01, n=6, rot=(0, t, 0))
        C1, C2 = ("#ff6a4a", "#ffb08a") if kind == "tide" else ("Glow#ffb020", "#5fae3a")
        for k, x in enumerate((-.62, -.31, 0, .31, .62)): horn(C1, (x, .05, 5.75 + .2 * (2 - abs(k - 2))), x * .7, 1.0 + .25 * (2 - abs(k - 2)), .19)
        for i in range(7 if kind == "tide" else 0): z = 3.95 - .12 * (3 - abs(i - 3)); x = -.48 + .16 * i; m.cyl("#1f86a8" if kind == "tide" else "#4f8a30", (x, -.68, z), .11, .7 + .14 * (3 - abs(i - 3)), r2=.03, n=7, rot=(math.pi, 0, 0))
        m.bone = "Spine"
        for x in (-1, 1):
            if kind == "earth": m.ball("#5fbe3a", (1.2 * x, .05, 4.5), .62, (1.15, 1.1, .4), sub=2, noise=.1)
            for k in range(3): horn((C1, C2)[k % 2], ((1.0 + .32 * k) * x, .05, 4.75 - .1 * k), (.25 + .32 * k) * x, 1.25, .2)
    for s, x in (("L", 1), ("R", -1)):
        m.bone = f"Eye{s}"; m.box(eyes, (.29 * x, -.68, 4.66), (.34, .1, .19) if not kind else (.42, .1, .2), .04, 1, rot=(0, (-.5 if kind else .38) * x, 0))
    m.bone = "Mouth"; m.box(core if king else eyes, (0, -.66, 4.33), (.74, .06, .22), .03, 1)
    for i in range(5): m.box(rocks[1], (-.32 + .16 * i, -.70, 4.36 + .07 * (-1) ** i), (.11, .08, .17), .01, 1, taper=.4 if i % 2 else 1)
    m.bone = "MouthO"; m.ball("#123a66" if king else eyes, (0, -.66, 4.3), .22, (1, .3, 1), sub=2)
    for s, x in (("L", 1.62), ("R", -1.62)):
        m.bone = f"UpperArm{s}"; shell((x, 0, 3.42), (1.0, 1.0, 1.05), (2, 2, 2))
        m.bone = f"LowerArm{s}"; shell((x, 0, 2.62), (1.15, 1.1, .75), (2, 2, 2))
        m.bone = f"Hand{s}"; shell((x, 0, 2.1), (1.2, 1.15, .6), (2, 2, 1))
    for s, x in (("L", .52), ("R", -.52)):
        m.bone = f"UpperLeg{s}"; shell((x, 0, 1.55), (.98, 1, .95), (2, 2, 2))
        m.bone = f"LowerLeg{s}"; shell((x, 0, .74), (1.0, 1.02, .8), (2, 2, 2))
        m.bone = f"Foot{s}"; m.box(rocks[0], (x, -.1, .2), (1.08, 1.3, .4), .1, 2)
    rigged(m, name, 30)

def skeleton(name, bone="#efe4c8", dark="#1a1024", eye="Glow#8dffb0"):
    """A bony soldier on the same rig."""
    reset(); m = Model(); B2 = "#d2c39c"
    knob = lambda b, c, r: (setattr(m, "bone", b), m.ball(bone, c, r, sub=3))
    m.bone = "Hips"; m.box(bone, (0, 0, 2.18), (1.3, .6, .36), .14, 3); [m.ball(bone, (.5 * x, 0, 2.22), .36, (1, .8, .9), sub=3) for x in (-1, 1)]
    m.bone = "Spine"
    for i in range(6): m.cyl(B2, (0, .12, 2.5 + .25 * i), .2, .17, n=12, bevel=.04)
    for i in range(4): m.torus(bone, (0, 0, 2.85 + .29 * i), .72 + .06 * i, .095, 28, 8, squash=1.1)
    m.box(bone, (0, -.72, 3.3), (.22, .14, 1.0), .05, 2); [m.cyl(bone, (.85 * x, 0, 3.86), .13, 1.4, "x", n=12, bevel=.04) for x in (-1, 1)]
    m.bone = "Head"; m.ball(bone, (0, .02, 4.82), .74, (1, 1, .9), sub=4); m.box(bone, (0, -.3, 4.42), (.88, .72, .4), .12, 3)
    for x in (-1, 1): m.ball(dark, (.29 * x, -.58, 4.78), .24, (1, .5, 1.1), sub=3); m.box(bone, (.29 * x, -.68, 5.05), (.42, .2, .14), .04, 2, rot=(0, .35 * x, 0))
    m.prism(dark, [(-.08, -.08), (.08, -.08), (0, .1)], .1, (0, -.72, 4.56), bevel=0); [m.box("#fffaf0", (-.3 + .15 * i, -.68, 4.32), (.12, .08, .24), .03, 1) for i in range(5)]
    m.cyl("#5d636e", (0, .05, 5.3), .8, .4, n=22, r2=.62, bevel=.06); m.ball("#5d636e", (0, .05, 5.45), .62, (1, 1, .6), sub=3); m.cyl("#8a92a0", (0, .05, 5.98), .12, .5, n=8, r2=.01)
    for s, x in (("L", 1), ("R", -1)): m.bone = f"Eye{s}"; m.ball(eye, (.29 * x, -.68, 4.78), .11, (1, .6, 1), sub=2)
    for s, x in (("L", 1.5), ("R", -1.5)):
        knob(f"UpperArm{s}", (x, 0, 3.7), .3); m.cyl(bone, (x, 0, 3.3), .15, .8, n=12)
        knob(f"LowerArm{s}", (x, 0, 2.92), .24); [m.cyl(bone, (x + k * .1, 0, 2.6), .085, .6, n=10) for k in (-1, 1)]
        knob(f"Hand{s}", (x, 0, 2.28), .26); [m.cyl(bone, (x + .15 * k, -.05, 2.0), .07, .34, n=8, bevel=.02) for k in (-1, 0, 1)]
    for s, x in (("L", .5), ("R", -.5)):
        m.bone = f"UpperLeg{s}"; m.cyl(bone, (x, 0, 1.6), .17, .9, n=12)
        knob(f"LowerLeg{s}", (x, 0, 1.12), .27); m.cyl(bone, (x, 0, .72), .14, .7, n=12)
        m.bone = f"Foot{s}"; m.box(bone, (x, -.14, .17), (.5, .95, .32), .12, 3)
    rigged(m, name, 50)

def build(name, skin, hairstyle, haircol, top, sleeve, pants, shoes, style="tee", accent="#ffffff", girl=False, brow=None, extras=()):
    reset()
    m = Model()
    span = lambda mat, x, z0, z1, w, d, bevel=.1, seg=3: m.box(mat, (x, 0, (z0 + z1) / 2), (w, d, z1 - z0), bevel, seg)
    m.bone = "Hips"; span(pants, 0, 1.95, 2.5, 1.96, .96, .06, 2)
    m.bone = "Spine"; span(top, 0, 2.34, 4.0, 2.0, 1.0, .12, 4)
    F = -.5
    if style == "hoodie":
        m.box(top, (0, .36, 4.02), (1.5, .62, .42), .18, 3, rot=(.25, 0, 0))
        m.box(top, (0, F - .02, 2.72), (1.25, .1, .5), .05, 2, taper=1)
        for x in (-.2, .2):
            m.cyl("#ffffff", (x, F - .03, 3.55), .035, .55, n=8); m.ball(accent, (x, F - .03, 3.26), .06, sub=1)
        m.torus("#ffffff", (0, F + .46, 3.98), .44, .07, 20, 8)
        m.box(accent, (0, F - .015, 3.12), (1.96, .05, .2), .02, 1)
    elif style == "jacket":
        m.box(accent, (0, F - .01, 3.18), (.62, .05, 1.6), .02, 1)
        for x in (-1, 1):
            m.box(top, (.42 * x, F - .03, 3.55), (.3, .1, .9), .04, 2, rot=(0, -.25 * x, 0))
            m.box(top, (.68 * x, F - .03, 2.75), (.5, .06, .36), .03, 2)
        m.box("#d4493e", (0, F - .05, 3.35), (.16, .05, 1.0), .03, 1)
    elif style == "vest":
        for z in (2.72, 3.12): m.box("#f5f7fa", (0, 0, z), (2.03, 1.03, .17), .03, 1)
        for x in (-.55, .55): m.box("#f5f7fa", (x, 0, 3.55), (.2, 1.035, .86), .03, 1)
        m.box("#4b5160", (0, F - .015, 3.1), (.06, .04, 1.5), 0)
    elif style == "raincoat":                           # hood, flap, toggles, pockets, folds and seams
        m.box(top, (0, .44, 4.0), (1.66, .8, .55), .24, 4, rot=(.3, 0, 0)); m.box(accent, (0, .2, 4.1), (1.2, .5, .3), .12, 3, rot=(.3, 0, 0))
        m.box(top, (.08, F - .04, 3.1), (.66, .1, 1.62), .04, 2); m.box("#d99a10", (.42, F - .05, 3.1), (.035, .09, 1.6), 0)
        for z in (2.66, 3.06, 3.46): m.cyl("#a8653a", (.12, F - .14, z), .07, .34, "x", n=10, bevel=.02); m.box("#fff3d6", (.12, F - .1, z), (.62, .03, .05), 0)
        for x in (-1, 1): m.box(top, (.68 * x, F - .05, 2.72), (.52, .1, .46), .04, 2); m.box("#e0a012", (.68 * x, F - .09, 2.92), (.58, .09, .14), .03, 1); m.box("#e0a012", (.72 * x, F - .005, 3.5), (.4, .03, .04), 0, rot=(0, .5 * x, 0)); m.box("#e0a012", (.8 * x, F - .005, 3.3), (.26, .03, .035), 0, rot=(0, .7 * x, 0))
        m.box("#e0a012", (0, 0, 2.38), (2.04, 1.04, .1), .03, 1); m.box("#dff2ff", (0, 0, 2.52), (2.03, 1.03, .07), .01, 1)
    elif style == "stripes":
        for z in (2.66, 3.04, 3.42): m.box(accent, (0, 0, z), (2.02, 1.02, .17), .03, 1)
    elif style == "dungarees":
        m.box(pants, (0, F - .01, 2.95), (1.3, .08, 1.1), .05, 2)
        for x in (-.52, .52):
            m.box(pants, (x, 0, 3.72), (.24, 1.06, .62), .04, 2); m.ball("Gold", (x, F - .06, 3.4), .08, sub=1)
        m.box(accent, (0, F - .06, 2.95), (.6, .04, .4), .02, 1)
    elif style == "tee":
        m.cyl(accent, (0, F - .02, 3.2), .42, .06, "y", n=5, bevel=.02, rot=(0, math.pi, 0))
        m.torus(accent, (0, 0, 3.98), .46, .06, 20, 8)
    m.bone = "Head"
    m.box(skin, (0, 0, 4.60), (1.24, 1.24, 1.2), .2, 5)
    face(m, skin, girl, brow or haircol)
    hair(m, hairstyle, haircol)
    extras_on(m, extras, brow or haircol)
    for s, x in (("L", 1.5), ("R", -1.5)):
        m.bone = f"UpperArm{s}"; span(top, x, 2.86, 3.99, .97, .96, .12, 3)
        m.bone = f"LowerArm{s}"
        m.cyl(sleeve, (x, 0, 2.92), .45, .84, "x", n=24, bevel=.03); span(sleeve, x, 2.36, 2.96, .94, .93, .06, 2)
        if sleeve != skin: span(accent, x, 2.34, 2.48, .98, .97, .04, 2)
        m.bone = f"Hand{s}"; span(skin, x, 1.98, 2.42, .88, .86, .13, 3)
    for s, x in (("L", .5), ("R", -.5)):
        m.bone = f"UpperLeg{s}"; m.cyl(pants, (x, 0, 2.0), .45, .88, "x", n=24, bevel=.03); span(pants, x, 1.08, 2.0, .95, .95, .05, 2)
        m.bone = f"LowerLeg{s}"; m.cyl(pants, (x, 0, 1.1), .45, .88, "x", n=24, bevel=.03); span(pants, x, .34, 1.14, .94, .93, .06, 2)
        m.bone = f"Foot{s}"
        m.box(shoes, (x, -.08, .27), (.97, 1.14, .36), .12, 3)
        m.box("#ffffff", (x, -.08, .075), (.99, 1.2, .15), .05, 2)
        for i in range(2): m.box("#ffffff", (x, -.50 + .17 * i, .44 + .03 * i), (.42, .06, .05), .02, 1)
    rigged(m, name)

PEACH, TAN, BROWN, DARK = "#ffcf9f", "#eab07a", "#a8683e", "#6f4328"
CAST = {
    "max":   dict(skin=PEACH, hairstyle="messy", haircol="#6b3a1e", top="#2f6bff", sleeve="#2f6bff", pants="#2c3350", shoes="#ff4b3e", style="hoodie", accent="#ffd02e"),
    "ruby":  dict(skin=TAN, hairstyle="bunches", haircol="#2a1a16", top="#ffc81f", sleeve=TAN, pants="#3f8be8", shoes="#ff5b9c", style="dungarees", accent="#ff5b9c", girl=True),
    "bob":   dict(skin=PEACH, hairstyle="helmet", haircol="#ffb800", top="#ff7a1a", sleeve="#ff7a1a", pants="#4a3a34", shoes="#8a5a34", style="vest", accent="#ffe14a", brow="#6b3a1e"),
    "dana":  dict(skin=DARK, hairstyle="bun", haircol="#1e1414", top="#f0478c", sleeve="#f0478c", pants="#ffffff", shoes="#8a4be0", style="stripes", accent="#ffffff", girl=True),
    "grant": dict(skin=TAN, hairstyle="elder", haircol="#f1f1f4", top="#3a4d8f", sleeve="#3a4d8f", pants="#3a4d8f", shoes="#4a2f22", style="jacket", accent="#ffffff"),
    "leo":   dict(skin=BROWN, hairstyle="cap", haircol="#ef3b3b", top="#22b8a6", sleeve=BROWN, pants="#e8d3a8", shoes="#ffffff", style="tee", accent="#ffffff", brow="#2a1a16"),
    "ivy":   dict(skin=PEACH, hairstyle="long", haircol="#f0a62a", top="#8f5bea", sleeve="#8f5bea", pants="#4f79d8", shoes="#ffffff", style="stripes", accent="#ffd6f2", girl=True),
    # the Huss story
    "milo":  dict(skin=PEACH, hairstyle="spiky", haircol="#f2711c", top="#7b3ff2", sleeve="#7b3ff2", pants="#2c3350", shoes="#8be04a", style="hoodie", accent="#8be04a", brow="#b8480f", extras=("freckles",)),
    "gus":   dict(skin=PEACH, hairstyle="elder", haircol="#f1f1f4", top="#2e9e6b", sleeve="#2e9e6b", pants="#a8794a", shoes="#5a3a26", style="jacket", accent="#fff3d6", extras=("glasses", "moustache")),
    "mayor": dict(skin=TAN, hairstyle="tophat", haircol="#23263a", top="#23263a", sleeve="#23263a", pants="#23263a", shoes="#1a1a22", style="plain", brow="#e9e9ee", extras=("moustache", "sash", "bow")),
    "cab":   dict(skin=BROWN, hairstyle="cap", haircol="#1f2330", top="#ffc81f", sleeve=BROWN, pants="#3b4560", shoes="#ffffff", style="plain", accent="#1f2330", brow="#2a1a16", extras=("moustache", "checks")),
}
# the octopus town
CAST["finn"] = dict(skin="#c98a5a", hairstyle="curly", haircol="#3a2318", top="#ffc21a", sleeve="#ffc21a", pants="#2a5f9e", shoes="#e2392f", style="raincoat", accent="#fff3d6", brow="#2a1812", extras=("freckles",))
CAST["hero"] = CAST["milo"] | dict(extras=("freckles", "headband", "cape"))
CAST["shade"] = dict(skin="#1a1428", hairstyle="spiky", haircol="#120d1e", top="#1d1630", sleeve="#1d1630", pants="#141022", shoes="#120d1e", style="plain", brow="#0c0914", girl="shade")
CAST["pal"] = CAST["shade"] | dict(girl="pal")
CAST["shadegus"] = CAST["shade"] | dict(hairstyle="elder", haircol="#33264e", top="#241a3c", style="jacket", accent="#3a2c58", extras=("moustache",))
CAST["rich"] = CAST["milo"] | dict(extras=("freckles", "shades", "chain"))
if __name__ == "__main__":
    only = sys.argv[1:]                                 # npm run cast -- milo giant
    for n, k in CAST.items():
        if not only or n in only: build(n, **k)
    LAVA = dict(core="Glow#ff7418", rocks=("#3b2c36", "#4b3640", "#2f232c"), eyes="Glow#ffd23a")
    FROST = dict(core="Glow#4fd0ff", rocks=("#bfe6fb", "#98cff0", "#e2f5ff"), eyes="Glow#ff3347", king=True)
    STONE = dict(core="#5d626c", rocks=("#9aa0ab", "#868c98", "#a9aeb8"), eyes="#4a4e58")
    TIDE = dict(core="Glow#39e0ff", rocks=("#175a94", "#0f4478", "#1f74ac"), eyes="Glow#ff4a2a", kind="tide")
    EARTH = dict(core="Glow#ffb020", rocks=("#857a6a", "#6f6557", "#9a8f7c"), eyes="Glow#ff3b1f", kind="earth")
    for n, k in (("giant", LAVA), ("statue", STONE), ("frost", FROST), ("tide", TIDE), ("earth", EARTH)):
        if not only or n in only: golem(n, **k)
    if not only or "bones" in only: skeleton("bones")
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "out/cast.blend"))
