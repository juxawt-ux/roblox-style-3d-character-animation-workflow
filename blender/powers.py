"""The hammer, once per power (each one looks like its power and nothing else),
the monsters of the dungeon floors and the giant skull gate. web/models/powers.glb"""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
from mathutils import Vector
from kit import Model, reset, export, GLB
reset()
out = {}
def done(m, name, **k): out[name] = m.finish(name, **k)
PI, TAU, cos, sin = math.pi, math.tau, math.cos, math.sin

def turn(d): return tuple(Vector((0, 0, 1)).rotation_difference(Vector(d).normalized()).to_euler())
def spike(m, c, p, d, r, h, n=7, r2=.01):                # a cone at p pointing along d
    d = Vector(d).normalized(); m.cyl(c, tuple(Vector(p) + d * h / 2), r, h, r2=r2, n=n, rot=turn(d))
def tube(m, c, pts, r0, r1, n=10):                       # a bent, tapering tube: horns, tails, claws
    k = len(pts) - 1
    for i in range(k):
        a, b = Vector(pts[i]), Vector(pts[i + 1]); q = lambda t: r0 + (r1 - r0) * t / k
        m.cyl(c, tuple((a + b) / 2), q(i), (b - a).length * 1.08, r2=max(.005, q(i + 1)), n=n, rot=turn(b - a)); m.ball(c, tuple(a), q(i) * .99, sub=2)
def grip(m, c, top, r=.18, band="Gold", wrap="#3a2a3a"):
    m.cyl(c, (0, 0, (top - .75) / 2), r, top + .75, n=14, bevel=.03); m.ball(band, (0, 0, -.86), r * 1.55, sub=2)
    for z in (-.45, -.15, .15): m.torus(wrap, (0, 0, z), r, .055, 16, 6)
    m.cyl(band, (0, 0, top - .12), r * 1.5, .22, n=14, bevel=.04)

# ---- lightning: one huge glowing bolt is the head ----
m = Model(); grip(m, "#2b3358", 1.9, band="Glow#ffe14a")
Z = [(-1.75, -.05), (-.55, .78), (-.42, .3), (.62, .86), (.5, .28), (1.85, .1), (.5, -.72), (.42, -.24), (-.62, -.82), (-.5, -.22)]
m.prism("#20284a", [(x * 1.14, y * 1.24) for x, y in Z], .62, (0, 0, 2.55), bevel=.05); m.prism("Glow#ffd92e", Z, .86, (0, 0, 2.55), bevel=.05)
for s in (-1, 1): m.prism("Glow#fff6c0", [(x * .5, y * .5) for x, y in Z], .1, (0, s * .46, 2.55), bevel=.01)
for a, l in ((.5, .8), (1.2, .55), (1.95, .6), (2.65, .8)): spike(m, "Glow#ffe14a", (.7 * cos(a), 0, 2.75 + .5 * sin(a)), (cos(a), 0, sin(a)), .13, l, 5)
done(m, "HamLightning")

# ---- mud: a dripping lump of swamp ----
m = Model(); rnd = random.Random(3); grip(m, "#6b5a2e", 1.9, band="#7fae3a", wrap="#4e7a2a")
m.ball("#6b4522", (0, 0, 2.55), .95, (1.5, 1, .9), sub=4, noise=.12, seed=2)
for i in range(18): a = i * 2.4; h = -.8 + 1.6 * i / 17; q = math.sqrt(1 - h * h * .9); m.ball(("#7d5329", "#5a3919", "#8d6233")[i % 3], (1.4 * q * cos(a), .9 * q * sin(a), 2.55 + .8 * h), .28 + .16 * rnd.random(), (1, 1, .85), sub=2)
for i in range(11): x = -1.25 + .25 * i; l = .35 + .55 * rnd.random(); y = .3 * (-1) ** i; m.cyl("#6b4522", (x, y, 2.15 - l / 2), .17, l + .3, r2=.12, n=8); m.ball("#6b4522", (x, y, 2.0 - l), .15, (1, 1, 1.3), sub=2)
for x, y, r in ((-.7, -.85, .2), (.45, -.95, .26), (1.0, -.6, .15), (.1, .95, .22)): m.ball("#a87a45", (x, y, 2.75), r, sub=3)
for x in (-.5, .1, .6): tube(m, "#5fae3a", [(x, 0, 3.2), (x + .1, 0, 3.7), (x + .35, 0, 4.0)], .07, .02, 6)
done(m, "HamMud", sharp=70)

# ---- moon: the whole moon on a stick, held by a silver claw ----
m = Model(); grip(m, "#26305e", 1.75, band="#dfe6ff", wrap="#5f6fb8"); C = (0, 0, 2.95); rnd = random.Random(5)
m.ball("Glow#d8c682", C, 1.22, sub=5)
for i in range(22):
    v = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))).normalized(); m.ball("Glow#a08c50", tuple(Vector(C) + v * 1.17), rnd.uniform(.09, .24), sub=2)
for i in range(4): a = PI / 4 + i * PI / 2; tube(m, "#dfe6ff", [(.25 * cos(a), .25 * sin(a), 1.7), (.95 * cos(a), .95 * sin(a), 1.9), (1.3 * cos(a), 1.3 * sin(a), 2.5), (1.22 * cos(a), 1.22 * sin(a), 3.15)], .13, .02, 8)
for z in (.5, .95, 1.4): m.ball("Glow#fff2b0", (0, -.2, z), .07, sub=1)
done(m, "HamMoon", sharp=80)

# ---- shadow: black shards around one purple eye ----
m = Model(); rnd = random.Random(7); grip(m, "#171024", 1.9, band="Glow#b45cff", wrap="#3a1f6a"); m.ball("#1a1230", (0, 0, 2.6), .8, (1.25, 1, .95), sub=3)
for i in range(34):
    v = Vector((rnd.uniform(-1.6, 1.6), rnd.uniform(-.55, .55), rnd.uniform(-.8, 1.0)))
    if v.length < .4: continue
    spike(m, ("#171024", "#271a44", "#33205c")[i % 3], tuple(Vector((v.x * .35, v.y * .5, 2.6 + v.z * .35))), v, .26, 1.0 + .55 * abs(v.x), 5)
for s in (-1, 1): m.ball("Glow#b45cff", (0, s * .72, 2.62), .46, (1.25, .5, .8), sub=3); m.ball("#0c0716", (0, s * .9, 2.62), .2, (.45, .5, 1.6), sub=2)
done(m, "HamShadow", sharp=20)

# ---- wind: two little tornados lying on their side ----
m = Model(); grip(m, "#9fb9cc", 1.95, .16, band="#ffffff", wrap="#6f93ad"); m.ball("Glow#bfe6f6", (0, 0, 2.6), .5, sub=3)
for s in (-1, 1):
    for i in range(8): r = .3 + .125 * i; m.torus(("#ffffff", "#cfe6f2", "#a9cfe4")[i % 3], (s * (.25 + .2 * i), .08 * sin(i * 1.7), 2.6 + .07 * cos(i * 1.7)), r, .115, 28, 8, rot=(0, PI / 2 + .12 * sin(i * 2), 0))
done(m, "HamWind", sharp=80)

# ---- metal: a giant magnet ----
m = Model(); grip(m, "#6e7788", 1.7, .2, band="#e9edf4", wrap="#3c4250")
for i in range(15): a = PI + PI * i / 14; m.box("#e0302a", (1.15 * cos(a), 0, 2.95 + 1.15 * sin(a)), (.72, .8, .36), .05, 1, rot=(0, PI / 2 - a, 0))
for x in (-1.15, 1.15):
    m.box("#e0302a", (x, 0, 3.15), (.72, .8, .5), .05, 1); m.box("#e9edf4", (x, 0, 3.68), (.76, .84, .62), .07, 2)
    for i in range(7): a = i * .9; m.box("#9aa4b6", (x + .25 * cos(a), .28 * sin(a), 4.1), (.09, .09, .42), .01, 1, rot=(.4 * sin(a), .4 * cos(a), 0))
for s in (-1, 1): m.box("#e9edf4", (0, s * .42, 1.82), (.7, .1, .34), .04, 1)
done(m, "HamMetal")

# ---- spikes: a cactus that became a club ----
m = Model(); G, G2 = "#37a346", "#2a8238"; grip(m, "#7a5230", 1.85, band="#ff5fa8", wrap="#2a8238")
m.cyl(G, (0, 0, 2.6), .82, 2.7, "x", n=18, bevel=.38, seg=4)
for k in range(10): a = k * TAU / 10; m.cyl(G2, (0, .8 * cos(a), 2.6 + .8 * sin(a)), .09, 2.1, "x", n=6)
for i in range(7):
    for k in range(10): a = (k + .5) * TAU / 10; d = (.25 * (i - 3) / 3, cos(a), sin(a)); spike(m, "#fff3c4", (-1.05 + .35 * i, .74 * cos(a), 2.6 + .74 * sin(a)), d, .085, .62, 5)
for s in (-1, 1):
    spike(m, "#fff3c4", (s * 1.25, 0, 2.6), (s, 0, 0), .2, .95, 7)
    for k in range(6): a = k * TAU / 6; spike(m, "#fff3c4", (s * 1.2, .42 * cos(a), 2.6 + .42 * sin(a)), (s, .6 * cos(a), .6 * sin(a)), .1, .65, 5)
m.ball("#ff5fa8", (.3, 0, 3.5), .34, (1, 1, .6), sub=2); done(m, "HamSpike")

# ---- time: a gold clock ----
m = Model(); grip(m, "#8a5a24", 1.55, band="Gold", wrap="#5a3a18"); m.cyl("Gold", (0, 0, 2.95), 1.36, .9, "y", n=40, bevel=.1)
for s in (-1, 1):
    m.cyl("#fff8e6", (0, s * .46, 2.95), 1.12, .06, "y", n=40)
    for k in range(12): a = k * TAU / 12; m.box("#2b2f3a", (.92 * sin(a), s * .5, 2.95 + .92 * cos(a)), (.08, .05, .24 if k % 3 == 0 else .14), .01, 1, rot=(0, a, 0))
    m.box("Glow#39c8ff", (.18, s * .53, 3.28), (.12, .06, .82), .02, 1, rot=(0, .5, 0)); m.box("Glow#39c8ff", (-.24, s * .53, 3.06), (.14, .06, .6), .02, 1, rot=(0, -1.15, 0)); m.ball("Gold", (0, s * .54, 2.95), .13, sub=2)
for k in range(12): a = k * TAU / 12; m.box("Gold", (1.45 * sin(a), 0, 2.95 + 1.45 * cos(a)), (.3, .6, .28), .05, 1, rot=(0, a, 0))
for s in (-1, 1): m.ball("Gold", (s * .75, 0, 4.4), .4, (1, 1, .8), sub=3)
done(m, "HamTime")

# ---- sonic: two loudspeakers ----
m = Model(); grip(m, "#5a2a6a", 1.9, band="Glow#ff8fd0", wrap="#2e1838"); m.cyl("#3a2048", (0, 0, 2.6), .5, 1.0, "x", n=20, bevel=.08)
for s in (-1, 1):
    m.cyl("#ff5fb4", (s * .98, 0, 2.6), .45 if s > 0 else 1.15, 1.1, "x", r2=1.15 if s > 0 else .45, n=28, bevel=.02)
    for r, c, d in ((1.16, "#ffffff", 1.55), (.92, "#2e1838", 1.6), (.62, "Glow#ff8fd0", 1.64), (.32, "#2e1838", 1.68)): m.cyl(c, (s * d, 0, 2.6), r, .12, "x", n=28, bevel=.03)
done(m, "HamSonic", sharp=40)

# ---- water: a breaking wave ----
m = Model(); grip(m, "#1d5fb8", 1.85, band="#dff6ff", wrap="#0f3d80"); m.ball("Glow#1f9df0", (0, 0, 2.5), .85, (1.5, 1, .85), sub=4)
for y in (-.45, 0, .45):
    W = [(-1.7, 2.3), (-1.3, 3.0), (-.5, 3.6), (.5, 3.85), (1.3, 3.6), (1.75, 3.05), (1.6, 2.6), (1.3, 2.75)]; tube(m, ("#2aa4ff", "Glow#39b8ff", "#1f86e0")[round(y * 2) + 1], [(x, y, z - abs(y) * .3) for x, z in W], .5, .1, 10)
for i, (x, z) in enumerate(((.3, 4.2), (.9, 4.1), (1.45, 3.75), (1.9, 3.25), (1.85, 2.75), (1.5, 2.45), (-.3, 4.0))):
    for y in (-.4, .1, .5): m.ball("#f4fdff", (x + .1 * y, y, z + .1 * ((i + int(y * 9)) % 2)), .2 + .05 * (i % 3), sub=2)
done(m, "HamSea", sharp=80)

# ---- fire: burning obsidian with horns ----
m = Model(); rnd = random.Random(4); grip(m, "#3a1a18", 1.85, band="Glow#ff8a1f", wrap="#6a2418"); m.box("Glow#ff6a10", (0, 0, 2.45), (2.5, 1.2, 1.15), .1, 1)
for i in range(5):
    for j in (-1, 1):
        for k in (-1, 1): m.box(("#2a1a1e", "#3a2226", "#1f1216")[(i + j + k) % 3], (-1.02 + .51 * i, .36 * j, 2.45 + .33 * k), (.44, .62, .58), .08, 1, rot=[rnd.uniform(-.12, .12) for _ in range(3)])
for i in range(13): x = -1.2 + .2 * i; h = .9 + 1.3 * sin(PI * (i + 1) / 14) + .5 * (i % 2); m.cyl(("Glow#ff5a10", "Glow#ffb020", "Glow#ffe060")[i % 3], (x, .22 * (-1) ** i, 2.9 + h / 2), .28, h, r2=.01, n=7, rot=(0, .12 * (i - 6) / 2, 0))
for s in (-1, 1): tube(m, "#1f1216", [(s * 1.25, 0, 2.5), (s * 1.8, 0, 2.55), (s * 2.15, 0, 2.95), (s * 2.2, 0, 3.5)], .34, .02)
done(m, "HamInferno")

# ---- earth: a boulder with grass and green crystals ----
m = Model(); rnd = random.Random(6); grip(m, "#6b4a2a", 1.8, .2, band="Glow#ffc83a", wrap="#3f6a2a"); m.ball("#857a6a", (0, 0, 2.6), 1.15, (1.35, .95, .9), sub=2, noise=.2, seed=3)
for i in range(13): a = i * 2.4; h = -.7 + 1.2 * i / 12; q = math.sqrt(max(.1, 1 - h * h)); m.ball(("#9a8f7c", "#6f6557", "#857a6a")[i % 3], (1.3 * q * cos(a), .85 * q * sin(a), 2.55 + .85 * h), .36, sub=1, noise=.2, seed=i)
m.ball("#5fbe3a", (0, 0, 3.3), 1.0, (1.25, .85, .32), sub=3, noise=.08, seed=1)
for i in range(12): a = i * TAU / 12; m.cyl("#4fa82f", (1.15 * cos(a), .76 * sin(a), 3.1), .16, .5, r2=.02, n=6, rot=(PI, 0, 0))
for x, t, h in ((-1.3, -.9, 1.2), (1.3, .9, 1.2), (-.95, -.45, 1.0), (.95, .45, 1.0), (0, 0, 1.25)): spike(m, "Glow#ffc83a", (x * .8, 0, 3.0), (sin(t), 0, cos(t)), .24, h + .5, 6, .04)
done(m, "HamEarth", sharp=25)

# ---- poison: a green flask with spider fangs ----
m = Model(); grip(m, "#2c1a3c", 1.8, band="Glow#a6ff3a", wrap="#5a2f7a"); m.ball("Glow#3c860a", (0, 0, 2.6), .95, (1.25, 1, .95), sub=4)
for s in (-1, 1):
    m.torus("#2c1a3c", (s * .55, 0, 2.6), .9, .13, 26, 8, rot=(0, PI / 2, 0)); m.ball("#2c1a3c", (s * 1.2, 0, 2.6), .5, (.7, 1, 1), sub=3)
    for y in (-.35, .35): tube(m, "#e9ffd0", [(s * 1.35, y, 2.75), (s * 1.95, y, 2.75), (s * 2.25, y, 2.3), (s * 2.1, y, 1.8)], .2, .01)
for i in range(7): x = -.75 + .25 * i; l = .3 + .2 * ((i * 3) % 4); m.cyl("Glow#a6ff3a", (x, 0, 1.75 - l / 2 + .1 * abs(x)), .1, l, r2=.07, n=8); m.ball("Glow#a6ff3a", (x, 0, 1.75 - l + .1 * abs(x)), .11, (1, 1, 1.4), sub=2)
for x, z, r in ((-.3, 3.7, .2), (.25, 3.95, .28), (.05, 3.55, .13), (-.1, 4.35, .14)): m.ball("Glow#c8ff6a", (x, 0, z), r, sub=3)
done(m, "HamPoison", sharp=70)

# ---- ice: a burst of crystals ----
m = Model(); rnd = random.Random(2); grip(m, "#5f9fd0", 1.9, band="Glow#9fefff", wrap="#dff4ff"); m.ball("Glow#6fd0f5", (0, 0, 2.6), .6, (1.3, 1, 1), sub=1)
for s in (-1, 1):
    for k in range(8): a = k * TAU / 8 + .2 * s; d = (s * 1.5, .75 * cos(a), .75 * sin(a)); spike(m, ("#dff4ff", "#a8dcf8", "Glow#8fdcff")[k % 3], (0, .2 * cos(a), 2.6 + .2 * sin(a)), d, .34, 1.7 + .4 * (k % 2), 6, .03)
    spike(m, "#f4fbff", (0, 0, 2.6), (s, 0, 0), .5, 2.3, 6, .05)
for x in (-.5, -.2, .15, .5): spike(m, ("#dff4ff", "#a8dcf8")[x > 0], (x, 0, 2.8), (x * .8, 0, 1), .24, 1.25 - abs(x) * .6, 6)
done(m, "HamFrost", sharp=15)

# ---- legendary: clean white and gold, wings, one star of light ----
m = Model(); grip(m, "#fff6dc", 2.15, .22, band="Gold", wrap="Gold"); m.cyl("Gold", (0, 0, 3.0), .9, 2.7, "x", n=8, bevel=.1, rot=(PI / 8, 0, 0))
for s in (-1, 1):
    m.cyl("#fff6dc", (s * 1.35, 0, 3.0), 1.08, .5, "x", n=8, bevel=.1, rot=(PI / 8, 0, 0)); m.cyl("Glow#ffe28a", (s * 1.63, 0, 3.0), .68, .1, "x", n=8, rot=(PI / 8, 0, 0))
    for k in range(5): m.prism("#fffaf0" if k % 2 == 0 else "#ffe7a8", [(0, 0), (.9 - .1 * k, .55), (1.95 - .22 * k, 1.75 - .34 * k), (1.0 - .1 * k, 1.0 - .16 * k), (.25, .5)], .13, (s * .45, .16 - .06 * k, 3.65 - .2 * k), rot=(0, 0, 0 if s > 0 else PI), bevel=.03)
    star = [((.62 if i % 2 == 0 else .24) * sin(i * PI / 4), (.62 if i % 2 == 0 else .24) * cos(i * PI / 4)) for i in range(8)]; m.prism("Glow#ffffff", star, .16, (0, s * .92, 3.0), bevel=.02)
for i in range(5): spike(m, "Gold", (-.5 + .25 * i, 0, 3.8), ((i - 2) * .15, 0, 1), .15, (.6, .8, 1.1, .8, .6)[i], 6)
done(m, "HamLegend")

# ======== monsters ========
def glare(m, y, z, gap, s, c, brow, tilt=.5):             # burning eyes under heavy brows
    for x in (-1, 1): m.ball("#0d0a14", (x * gap, y + .03, z), s * 1.3, (1.2, .45, .95), sub=3); m.ball(c, (x * gap, y - .1 * s, z), s, (1.2, .5, .62), sub=3, rot=(0, x * tilt * .7, 0)); m.ball("#1a0505", (x * gap * .94, y - .52 * s, z), s * .34, (.5, .4, 1.3), sub=2); m.box(brow, (x * gap, y - .25 * s, z + s * .95), (s * 3.0, s * 1.1, s * .75), s * .2, 2, rot=(0, x * -tilt, 0))
def jaws(m, y, z, w, h, n, dark="#1a0a18", tooth="#fff6e0"):
    m.ball(dark, (0, y + .12, z), 1, (w, .3, h), sub=3)
    for i in range(n): t = -1 + 2 * (i + .5) / n; e = h * math.sqrt(1 - t * t); l = h * (.95 if i % 2 == 0 else .65); spike(m, tooth, (t * w, y - .14, z + e * .95), (0, -.12, -1), w / n * .95, l, 6); spike(m, tooth, (t * w * .92, y - .14, z - e * .95), (0, -.12, 1), w / n * .85, l * .8, 6)
for name, c, c2, sp in (("Slime", "#14549c", "#0d3568", "Glow#39d0ff"), ("SlimeTeal", "#0f7f86", "#0a4f5c", "Glow#4fffd0")):
    m = Model(); m.ball(c, (0, 0, 1.35), 1.6, (1.05, .95, .95), sub=4); m.cyl(c2, (0, 0, .18), 1.95, .36, n=24, bevel=.15, seg=3); rnd = random.Random(1)
    for i in range(7): a = i * .9 + .3; m.ball(c2, (1.75 * cos(a), 1.65 * sin(a), .22), .42 + .14 * (i % 2), (1, 1, .55), sub=2)
    glare(m, -1.35, 1.95, .58, .3, "Glow#ff4a2a", c2); jaws(m, -1.5, .98, 1.0, .46, 7, "#051428")
    for x, y, z, h in ((0, .2, 2.7, 1.4), (-.75, .3, 2.45, 1.05), (.75, .3, 2.45, 1.05), (0, .95, 2.3, 1.1), (-1.25, .3, 1.9, .8), (1.25, .3, 1.9, .8)): spike(m, c2, (x, y, z - .35), (x * .8, y * .6, 1), .36, h, 6); spike(m, sp, (x + x * .28, y + .1, z + h * .25), (x * .8, y * .6, 1), .15, h * .55, 6)
    for s in (-1, 1):                                     # dripping arms with claws
        tube(m, c, [(s * 1.3, -.2, 1.5), (s * 2.05, -.6, 1.75), (s * 2.25, -1.3, 1.3)], .42, .34)
        for k in (-1, 0, 1): spike(m, "#e8fbff", (s * 2.25 + .22 * k, -1.5, 1.2), (.35 * k, -1, -.35), .13, .6, 6)
    done(m, name, sharp=60)
m = Model(); K, K2, HOT = "#3a1216", "#5c1a1a", "Glow#ff6a10"   # fire demon: charcoal skin, burning cracks
m.ball(K2, (0, 0, 0), 1.3, (1, .9, 1.02), sub=4); m.ball(K, (0, .18, .25), 1.3, (1.02, .9, 1), sub=3, noise=.06, seed=3)
glare(m, -1.02, .38, .5, .3, "Glow#ffd23a", K); jaws(m, -1.1, -.42, .84, .42, 7, "#ff5a0a"); m.ball("Glow#ff5a0a", (0, -.98, -.42), .5, (1.3, .4, .5), sub=2)
for s in (-1, 1):
    tube(m, "#1c0d10", [(s * .7, 0, .9), (s * 1.2, -.05, 1.35), (s * 1.35, -.2, 1.95), (s * 1.05, -.45, 2.45)], .32, .02); tube(m, K2, [(s * 1.0, -.3, -.4), (s * 1.6, -.8, -.75), (s * 1.45, -1.45, -.6)], .26, .2)
    for k in (-1, 0, 1): spike(m, "#ffe9c0", (s * 1.45 + .16 * k, -1.6, -.6), (.4 * k, -1, .1), .1, .55, 5)
    for k in range(3): spike(m, HOT, (s * (.95 + .1 * k), -.55 + .5 * k, .1 - .15 * k), (s, -.2, .2), .14, .55, 5)
for i in range(7): x = -.6 + .2 * i; spike(m, ("Glow#ff5a10", "Glow#ffc02e")[i % 2], (x, .15, 1.05), (x * .5, .2, 1), .26, .9 + .6 * (i % 2), 6)
tube(m, K2, [(0, .9, -.6), (0, 1.5, -1.1), (.2, 1.9, -1.7), (.5, 1.8, -2.2)], .24, .08); spike(m, HOT, (.5, 1.8, -2.15), (.5, -.1, -1), .3, .7, 5)
done(m, "Imp", sharp=50)
m = Model(); m.prism("#8a1f14", [(0, 0), (.9, 1.7), (1.5, 1.5), (2.9, 2.1), (2.75, 1.0), (3.1, .1), (2.3, .35), (1.95, -.75), (1.35, -.1), (.8, -.8), (.45, -.2)], .1, bevel=.03)
for p in ((.9, 1.7), (2.9, 2.1), (3.1, .1), (1.95, -.75)): tube(m, "#2a0d10", [(0, 0, 0), (p[0] * .55, -.05, p[1] * .6), (p[0], 0, p[1])], .12, .03, 6)
spike(m, "#ffe9c0", (.9, 0, 1.65), (.1, 0, 1), .1, .5, 6); done(m, "ImpWing")

# the spider: body, and one leg that the shot places eight times (hip at the origin, leg along +x)
P1, P2, GR = "#40265a", "#673a92", "Glow#9dff2e"; rnd = random.Random(4)
m = Model(); m.ball(P1, (0, 2.9, .9), 2.6, (1, 1.2, .95), sub=4); m.ball(P2, (0, -.3, 0), 1.6, (1.05, 1.1, .8), sub=4); m.ball(P1, (0, -1.9, .05), 1.15, (1.1, .9, .9), sub=4)
for i in range(60): a = i * 2.4; h = -.2 + 1.15 * i / 60; q = math.sqrt(max(0, 1 - h * h)); d = (q * cos(a), q * sin(a), h); spike(m, P2, (2.5 * d[0], 2.9 + 3.0 * d[1], .9 + 2.4 * d[2]), d, .13, .75, 5)
m.ball(GR, (0, 2.9, 2.75), .75, (1, 1.2, .9), sub=3)                 # a glowing skull on its back
for x in (-1, 1): m.ball(P1, (x * .3, 2.55, 3.38), .2, (1, 1.2, .5), sub=2); m.ball(GR, (x * 1.5, 3.3, 2.4), .36, sub=2); m.ball(GR, (x * 1.0, 4.6, 2.3), .3, sub=2)
for i in range(3): m.box(GR, ((i - 1) * .26, 1.95, 2.85), (.18, .5, .5), .04, 1)
for x, z, r in ((.34, .32, .3), (.86, .34, .22), (.3, .82, .18), (.72, .76, .15)):
    for s in (-1, 1): m.ball("Glow#ff2e3a", (s * x, -2.75 + .35 * x + .3 * max(0, z - .4), z), r, sub=3); m.ball("#1a0505", (s * x, -2.75 + .35 * x + .3 * max(0, z - .4) - r * .85, z), r * .3, (.6, .5, 1.4), sub=2)
m.ball("#120818", (0, -2.55, -.45), .62, (1.2, .6, .7), sub=3)
for s in (-1, 1): tube(m, P2, [(s * .5, -2.5, -.2), (s * .75, -3.1, -.45), (s * .62, -3.3, -1.0)], .36, .25); tube(m, "#eaffd0", [(s * .62, -3.3, -1.0), (s * .5, -3.3, -1.6), (s * .25, -3.1, -2.1)], .25, .01); m.ball(GR, (s * .25, -3.1, -2.2), .1, (1, 1, 1.6), sub=2)
done(m, "SpiderBody", sharp=60)
m = Model(); K1, K2_, K3 = (2.4, 0, 2.2), (4.6, 0, .7), (5.4, 0, -2.6); tube(m, P2, [(0, 0, 0), K1], .48, .4); m.ball(P2, K1, .5, sub=2); spike(m, GR, K1, (.2, 0, 1), .2, 1.0, 6); tube(m, P1, [K1, K2_], .4, .32); m.ball(P2, K2_, .38, sub=2); tube(m, P1, [K2_, K3], .32, .02)
for i in range(9): t = i / 9; spike(m, P2, (K1[0] * t, 0, K1[2] * t + .25), (-.4, 0, 1), .08, .5, 5); spike(m, P2, (K1[0] + (K2_[0] - K1[0]) * t, 0, K1[2] + (K2_[2] - K1[2]) * t + .2), (.3, 0, 1), .08, .5, 5)
done(m, "SpiderLeg", sharp=50)
m = Model(); W = "#dfe8dc"                                           # web for the corners
for k in range(7):
    a = k * PI / 2 / 6; tube(m, W, [(0, 0, 0), (9 * cos(a), 0, 9 * sin(a))], .07, .04, 5)
    if k < 6:
        b = (k + 1) * PI / 2 / 6
        for r in (2, 3.6, 5.2, 6.8, 8.3): M = (r * .9 * cos((a + b) / 2), .1, r * .9 * sin((a + b) / 2)); tube(m, W, [(r * cos(a), 0, r * sin(a)), M, (r * cos(b), 0, r * sin(b))], .05, .05, 5)
done(m, "Web"); m = Model(); rnd = random.Random(8)                   # rock teeth for the earth floor
for i in range(7): a = i * .9; spike(m, ("#7a6a52", "#64563f", "#8d7c60")[i % 3], (1.5 * cos(a) * (i > 0), 1.3 * sin(a) * (i > 0), -.2), (.25 * cos(a), .25 * sin(a), 1), 1.1 - .08 * i, 5.5 - .5 * i, 7, .1)
for x, h in ((-1.6, 2.2), (1.7, 1.8)): spike(m, "Glow#ffc83a", (x, -1.1, 0), (x * .2, -.3, 1), .4, h, 6, .05)
done(m, "RockTeeth", sharp=25)

# ======== the entrance: a skull the size of a house, you walk in through its mouth ========
m = Model(); rnd = random.Random(5); B1, B2, B3 = "#b9ab94", "#9c8e78", "#d2c5ad"; DK = "#07050c"
def both(f):
    for s in (-1, 1): f(s)
m.ball(B1, (0, 5.5, 33), 17, (1.12, .8, 1.0), sub=5, noise=.03, seed=2); m.ball(B1, (0, 2.5, 24), 13, (1.35, .75, .85), sub=4, noise=.03, seed=3)   # cranium, face
m.box(DK, (0, 3.5, 8.6), (13.2, 18, 17.4), .2, 1); m.box(DK, (0, -6.6, 15.2), (13.4, 2.4, 5), .6, 2)                                       # the throat
def face(s):
    m.ball(DK, (s * 7.2, -7.4, 30.2), 4.7, (1.12, .7, .95), sub=4, rot=(0, s * .25, 0)); m.ball("Glow#b030ff", (s * 6.9, -10.1, 29.8), 2.1, (1.2, .6, .8), sub=4); m.ball("#12041c", (s * 6.6, -11.2, 29.8), .62, (.5, .5, 2.1), sub=2)
    m.box(B3, (s * 7.4, -9.2, 35.0), (11.5, 4.4, 3.0), 1.0, 3, rot=(.1, s * -.42, 0)); m.ball(B2, (s * 12.2, -4.2, 22.4), 3.8, (1.3, .75, .62), sub=4, noise=.05, seed=7, rot=(0, s * .45, 0))
    m.ball(DK, (s * 1.5, -8.9, 23.2), 1.5, (.7, .8, 1.5), sub=3, rot=(0, s * -.3, 0))
    tube(m, B2, [(s * 11.5, 0, 20.5), (s * 12, -3.5, 13), (s * 10.6, -5.5, 6), (s * 9.2, -6.5, -3)], 3.2, 2.8, 14)                         # jaw down to the ground
    tube(m, "#4a3f38", [(s * 12, 2, 42), (s * 20, 1, 46), (s * 25, -2, 54), (s * 23, -6, 62), (s * 18, -9, 66)], 4.0, .3, 14)              # horns
    for k in range(6): t = k / 6; m.torus("#332a28", (s * (12 + 12 * t), 2 - 3 * t, 42 + 11 * t * (.4 + .9 * t)), 3.9 - 2.0 * t, .35, 18, 6, rot=(0, s * (1.1 - .6 * t), 0))
    for k in range(3): spike(m, B3, (s * (16 - .5 * k), 1, 30 + 5 * k), (s, -.2, .5), 1.5, 6 - k, 8)
    for i in range(5): m.ball(("#3a3248", "#4a4058", "#2f2838")[i % 3], (s * (13 + 3.4 * i), 1 + 2 * (i % 2), .6), 3.6 - .35 * i, (1, .9, .9), sub=1, noise=.16, seed=i)
    for z, x, r in ((2.0, 15.5, 1.6), (1.5, 18.6, 1.4), (4.4, 16.6, 1.3)):                                                             # piled skulls
        m.ball(B3, (s * x, -4.4, z), r, (1, .95, .95), sub=3); m.box(B3, (s * x, -5.0, z - r * .85), (r * 1.1, r, r * .6), .15, 2)
        for e in (-1, 1): m.ball(DK, (s * x + e * r * .38, -4.4 - r * .8, z - .05), r * .27, (1, .6, 1.1), sub=2)
    m.cyl("#2a2430", (s * 11.6, -11, 4.5), .45, 9, n=8); m.cyl("#4a4250", (s * 11.6, -11, 9.3), 1.5, 1.3, r2=2.0, n=12, bevel=.1)               # braziers
    for i in range(7): m.cyl(("Glow#a030ff", "Glow#d880ff")[i % 2], (s * 11.6 + .8 * cos(i * .9), -11 + .8 * sin(i * .9), 11.4), .8, 3.2 + (i % 3), r2=.02, n=7)
both(face)
for i in range(8): x = -5.7 + 1.63 * i; L = (6.4, 4.2, 3.4, 2.6, 2.6, 3.4, 4.2, 6.4)[i]; spike(m, "#fff6e0", (x, -8.0, 18.2), (0, -.05, -1), 1.05, L, 9, .04)          # upper teeth
for i in (0, 1, 6, 7): x = -5.9 + 1.68 * i; spike(m, "#fff6e0", (x, -8.2, -.2), (0, 0, 1), .9, (4.4, 2.6, 0, 0, 0, 0, 2.6, 4.4)[i], 9, .04)
m.box(B3, (0, -8.3, 19.2), (15.5, 3, 2.4), .8, 3)
def crack(pts):                                          # dark zigzag lying on the cranium
    q = []
    for x, z in pts: k = 1 - (x / 19) ** 2 - ((z - 33) / 17) ** 2; q.append((x, 5.5 - 13.55 * math.sqrt(max(0, k)), z))
    tube(m, "#2a2230", q, .34, .08, 6)
crack([(0, 48), (1.3, 46), (.2, 44), (1.6, 42), (.6, 40), (1.5, 38.5)]); crack([(-6, 46), (-7.4, 44.5), (-6.4, 43), (-8, 41.5)]); crack([(1.6, 42), (3.2, 41.4), (4, 40)])
done(m, "Maw", sharp=45)
m = Model()                                              # the gate itself: a second row of fangs that drops
for i in range(6): x = -5 + 2 * i; m.cyl("#e9dcc0", (x, 0, 9), .8, 15, n=10); m.cyl("#fff6e0", (x, 0, .9), .05, 1.9, r2=.8, n=10)
for z in (5, 10, 15): m.box("#3a3040", (0, -.1, z), (12.4, 1.9, .8), .15, 2)
done(m, "Fangs"); m = Model()                            # bat
m.ball("#1a1226", (0, 0, 0), .4, (1, .8, 1.1), sub=2)
for s in (-1, 1): m.prism("#1a1226", [(s * x, z) for x, z in ((.2, .2), (1.2, .75), (2.3, .3), (1.7, .0), (1.5, -.5), (1.0, -.1), (.6, -.5), (.2, -.2))][::s], .06, (0, 0, 0), bevel=0); spike(m, "#1a1226", (s * .2, 0, .3), (s * .3, 0, 1), .12, .35, 5); m.ball("Glow#ff2e3a", (s * .15, -.32, .1), .08, sub=1)
done(m, "Bat"); m = Model(); D = "#2a2230"               # dead tree
tube(m, D, [(0, 0, -.5), (.3, 0, 4), (-.4, 0, 8), (.6, 0, 12)], 1.0, .3)
for p in ([(.1, 0, 5), (2.6, .5, 7.4), (3.2, .3, 10)], [(-.2, 0, 7), (-2.8, -.4, 9), (-4.4, 0, 9.2)], [(.3, 0, 10), (2.2, 0, 12), (2.0, 0, 14)], [(-.3, 0, 9), (-1.4, 0, 12.5), (-.8, 0, 14.5)], [(-2.8, -.4, 9), (-3.2, 0, 11.4)]): tube(m, D, p, .4, .04, 7)
done(m, "DeadTree")
for n, o in out.items(): print("KIT", n, sum(len(p.vertices) - 2 for p in o.data.polygons))
# ======== part two: the shadow world ========
def skull(m, c, s, bone="#f3ead2", dark="#140d1c", eye="Glow#8dffb0", mat2="#d9cba6"):
    x0, y0, z0 = c
    m.ball(bone, (x0, y0, z0 + .12 * s), .95 * s, (1, 1.02, .92), sub=4); m.box(bone, (x0, y0 - .42 * s, z0 - .62 * s), (1.05 * s, .85 * s, .55 * s), .14 * s, 3)
    for x in (-1, 1): m.ball(dark, (x0 + x * .38 * s, y0 - .78 * s, z0 + .05 * s), .31 * s, (1, .55, 1.05), sub=3); m.ball(eye, (x0 + x * .38 * s, y0 - .92 * s, z0 + .03 * s), .13 * s, (1, .6, 1), sub=2); m.ball(mat2, (x0 + x * .72 * s, y0 - .5 * s, z0 - .28 * s), .24 * s, sub=2); m.box(bone, (x0 + x * .38 * s, y0 - .86 * s, z0 + .4 * s), (.52 * s, .22 * s, .16 * s), .05 * s, 2, rot=(0, x * -.35, 0))
    m.prism(dark, [(-.12 * s, -.12 * s), (.12 * s, -.12 * s), (0, .14 * s)], .12 * s, (x0, y0 - .93 * s, z0 - .25 * s), bevel=0)
    for i in range(6): m.box("#fffaf0", (x0 + (-.4 + .16 * i) * s, y0 - .87 * s, z0 - .68 * s), (.13 * s, .1 * s, .3 * s), .03 * s, 1)
# ---- ghost: a grinning ghost that wraps around the handle ----
m = Model(); grip(m, "#5f7f9a", 1.7, .15, band="Glow#bff4ff", wrap="#d9f6ff"); m.ball("Glow#4f8298", (0, 0, 2.95), 1.05, (1.3, 1, 1.05), sub=4)
for s in (-1, 1): tube(m, "Glow#4f8298", [(s * .9, 0, 2.8), (s * 1.6, -.1, 2.75), (s * 2.0, -.2, 3.15), (s * 2.25, -.2, 3.05)], .5, .1, 12)
for i in range(9): a = i * TAU / 9; tube(m, "Glow#4f8298", [(1.05 * cos(a), .8 * sin(a), 2.6), (1.0 * cos(a), .75 * sin(a), 2.0), (1.15 * cos(a + .2), .85 * sin(a + .2), 1.55 - .25 * (i % 2))], .36, .03, 8)
for y in (-1, 1):
    for x in (-1, 1): m.ball("#10202c", (x * .42, y * .9, 3.15), .25, (.8, .5, 1.35), sub=3); m.ball("#ffffff", (x * .42 + .07, y * 1.02, 3.28), .07, sub=1)
    m.ball("#10202c", (0, y * .96, 2.68), .32, (1, .45, .8), sub=3)
done(m, "HamGhost", sharp=80)
# ---- bones: a skull on crossed bones ----
m = Model(); grip(m, "#efe4c8", 1.9, .19, band="#cdbb90", wrap="#4a2f5a"); skull(m, (0, -.1, 2.95), 1.05)
for s in (-1, 1):
    for z0, z1 in ((2.1, 3.75), (3.75, 2.1)): tube(m, "#efe4c8", [(s * .3, .35, 2.9), (s * 1.75, .35, z1)], .2, .17, 10); [m.ball("#f8f0da", (s * (1.8 + .1 * k), .35, z1 + .17 * k), .25, sub=3) for k in (-1, 1)]
    for k in range(3): spike(m, "#f8f0da", (s * .95, .2, 2.7 + .35 * k), (s, .1, .25 * (k - 1)), .15, .8, 7)
for i in range(3): spike(m, "#f8f0da", ((i - 1) * .4, .1, 3.7), ((i - 1) * .4, 0, 1), .17, .9, 7)
done(m, "HamBone", sharp=60)
# ---- dragon: its head is the hammer, teeth first ----
def dragon_head(m, D="#b3201c", D2="#7a1216", L="#ffb02e"):
    m.ball(D, (0, 0, 0), 1.0, (1, 1.1, .85), sub=4); m.box(D, (0, -1.25, .0), (1.15, 1.7, .62), .24, 3, taper=.8); m.box(D2, (0, -1.1, -.55), (.98, 1.5, .3), .12, 3); m.ball("Glow#ff7a10", (0, -1.0, -.33), .5, (.9, 1.4, .3), sub=2)
    for s in (-1, 1):
        m.ball(D2, (s * .36, -2.02, .22), .2, sub=3); m.ball("#1a0505", (s * .36, -2.18, .24), .09, sub=2)
        m.ball("#160808", (s * .68, -.62, .38), .3, (.6, 1, .8), sub=3); m.ball("Glow#ffe14a", (s * .76, -.68, .38), .22, (.5, 1, .8), sub=3); m.box("#160808", (s * .87, -.72, .38), (.05, .07, .32), .02, 1); m.box(D2, (s * .66, -.68, .66), (.42, .9, .2), .07, 2, rot=(.25, s * .5, 0))
        tube(m, L, [(s * .5, .3, .55), (s * .85, .9, 1.0), (s * .9, 1.5, 1.05), (s * .65, 2.05, 1.5)], .3, .02); tube(m, L, [(s * .85, .3, .1), (s * 1.35, .8, .2), (s * 1.5, 1.3, .55)], .2, .02)
        for k in range(5): spike(m, "#fff6e0", (s * .5, -1.95 + .32 * k, -.22), (s * .1, 0, -1), .11, .42 if k % 2 == 0 else .28, 6); spike(m, "#fff6e0", (s * .42, -1.75 + .32 * k, -.5), (s * .1, 0, 1), .09, .28, 6)
        tube(m, D2, [(s * .85, .2, -.25), (s * 1.3, .55, -.3), (s * 1.45, 1.0, -.05)], .2, .01)
    for k in range(5): spike(m, L, (0, -1.3 + .5 * k, .38 + .12 * k), (0, .5, 1), .16, .5 + .1 * k, 5)
from mathutils import Matrix
m = Model(); grip(m, "#3a1a18", 1.9, .2, band="Gold", wrap="#7a1216"); m.xf = Matrix.Translation((-.35, 0, 2.85)) @ Matrix.Rotation(-PI / 2, 4, "Z") @ Matrix.Scale(.92, 4); dragon_head(m); m.xf = Matrix(); done(m, "HamDragon", sharp=55)
# ---- gravity: a tiny black hole with a burning disc ----
m = Model(); grip(m, "#2a1f4a", 1.55, .17, band="#8f7bff", wrap="#120c26"); m.ball("#020106", (0, 0, 2.95), .82, sub=5)
for r, c, w in ((1.18, "Glow#fff0c0", .1), (1.4, "Glow#ffb040", .13), (1.66, "Glow#ff6a30", .12), (1.9, "Glow#a040ff", .1)): m.torus(c, (0, 0, 2.95), r, w, 56, 8, rot=(.42, .16, 0), squash=.4)
m.torus("Glow#ffd890", (0, 0, 2.95), .93, .06, 48, 8, rot=(PI / 2, 0, 0))
for s in (-1, 1): tube(m, "#8f7bff", [(s * .15, 0, 1.5), (s * .8, .1, 1.7), (s * 1.0, .15, 2.15)], .12, .02, 8)
done(m, "HamGravity", sharp=80)
# ---- sun: blinding, with two rows of rays ----
m = Model(); grip(m, "#fff6dc", 1.7, .2, band="Gold", wrap="Gold"); m.ball("Glow#ffb81f", (0, 0, 3.0), 1.1, sub=5)
for k in range(12): a = k * TAU / 12; d = (cos(a), 0, sin(a)); spike(m, "Glow#ffd94a" if k % 2 else "Gold", (1.05 * cos(a), 0, 3.0 + 1.05 * sin(a)), d, .27, 1.0 if k % 2 == 0 else .62, 4)
for s in (-1, 1): m.torus("Gold", (0, s * .5, 3.0), 1.02, .09, 40, 8, rot=(PI / 2, 0, 0)); m.ball("Glow#fff6c8", (0, s * .62, 3.0), .62, (1, .6, 1), sub=4)
done(m, "HamSun", sharp=60)
# ---- the inhabitants ----
m = Model(); W = "Glow#557f9a"; m.ball(W, (0, 0, 3.0), 1.5, (1, .9, 1.05), sub=4); m.cyl(W, (0, 0, 1.9), 1.55, 2.0, r2=1.42, n=28, sy=.9)
for i in range(11): a = i * TAU / 11; tube(m, W, [(1.35 * cos(a), 1.2 * sin(a), 1.3), (1.5 * cos(a), 1.35 * sin(a), .7), (1.45 * cos(a + .15), 1.3 * sin(a + .15), .15 - .3 * (i % 2))], .46, .04, 9)
for s in (-1, 1): tube(m, W, [(s * 1.3, -.3, 2.4), (s * 2.1, -.9, 2.7), (s * 2.3, -1.6, 2.5)], .42, .3, 10); [spike(m, W, (s * 2.3 + .2 * k, -1.75, 2.4), (.3 * k, -1, -.5), .14, .7, 7) for k in (-1, 0, 1)]; m.ball("#0c1420", (s * .52, -1.15, 3.35), .36, (.85, .5, 1.3), sub=3, rot=(0, s * .25, 0)); m.ball("Glow#ff4a6a", (s * .5, -1.35, 3.25), .12, sub=2)
jaws(m, -1.22, 2.45, .72, .42, 7, "#0c1420", "#ffffff"); done(m, "Ghost", sharp=80)
# a dragon curled up asleep: body, neck on the ground, folded wings, tail around it
m = Model(); D, D2, L = "#b3201c", "#7a1216", "#ffb02e"; rnd = random.Random(3)
m.ball(D, (1.2, 1.5, 2.1), 2.9, (1.35, 1.0, .85), sub=4); m.ball("#e0902e", (1.2, .6, 1.3), 2.5, (1.2, .9, .6), sub=3)
tube(m, D, [(-1.6, .9, 2.3), (-3.6, .2, 2.5), (-5.0, -1.2, 1.9), (-5.0, -2.5, 1.25)], 1.35, .85, 14)
tube(m, D, [(4.0, 1.6, 1.6), (6.4, 0, 1.0), (6.0, -2.6, .75), (3.0, -4.0, .6), (.2, -4.2, .5), (-1.4, -3.8, .6)], 1.3, .18, 12); m.prism(L, [(0, .9), (.55, 0), (0, -.5), (-.55, 0)], .25, (-1.9, -3.7, .75), rot=(0, PI / 2, .3))
for i in range(9): t = i / 8; spike(m, L, (-1.8 + 5.6 * t, 1.4, 3.0 + 1.5 * sin(PI * (.1 + .85 * t))), (.25, .2, 1), .34, 1.1, 5)
for i, p in enumerate(((-2.8, .5, 3.5), (-4.0, -.3, 3.5), (-4.9, -1.2, 2.9))): spike(m, L, p, (-.3, .3, 1), .28, .9, 5)
for s, x in ((1, 2.9), (-1, -.6)): tube(m, D, [(x, -.4, 1.5), (x + .3, -1.6, 1.0), (x - .2, -2.5, .5)], .85, .55, 12); [spike(m, "#fff6e0", (x - .2 + .36 * k, -2.9, .35), (.2 * k, -1, -.15), .16, .6, 6) for k in (-1, 0, 1)]
for y, k in ((.3, 1), (2.9, .9)):                       # wings folded over its back
    m.prism(D2, [(-1.2 * k, 3.0), (.4, 5.9 * k), (2.0, 5.1 * k), (3.4, 5.5 * k), (4.4, 4.2 * k), (5.7, 3.9 * k), (5.0, 2.6), (3.0, 2.0)], .16, (0, y, 0), bevel=.04)
    for p in ((.4, 5.9 * k), (3.4, 5.5 * k), (5.7, 3.9 * k)): tube(m, L, [(-.6, y, 3.1), (p[0], y, p[1])], .2, .07, 8)
m.xf = Matrix.Translation((-5.0, -3.0, 1.35)) @ Matrix.Scale(1.35, 4); dragon_head(m); m.xf = Matrix()
for s in (-1, 1): m.box(D, (-5.0 + s * 1.07, -3.95, 1.92), (.4, .95, .66), .15, 3)      # closed eyelids
done(m, "Dragon", sharp=55)
# the giant eye under the town, and one of its lids (rotate around x to open)
m = Model(); m.ball("#f4e6c8", (0, 0, 0), 3.0, sub=5); m.ball("Glow#ff5a10", (0, -1.1, 0), 2.12, (1, 1, 1), sub=5); m.ball("Glow#ffc02e", (0, -1.72, 0), 1.56, sub=4); m.ball("#080208", (0, -2.55, 0), .9, (.36, 1, 1.35), sub=4)
for i in range(16): a = i * TAU / 16; tube(m, "#c0281c", [(2.9 * cos(a), -.5, 2.9 * sin(a)), (2.55 * cos(a + .1), -1.55, 2.55 * sin(a + .1)), (2.1 * cos(a - .05), -2.1, 2.1 * sin(a - .05))], .07, .02, 5)
done(m, "Eye", sharp=80)
import bmesh
m = Model(); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=3.25); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.01], context="VERTS"); bmesh.ops.solidify(bm, geom=bm.faces, thickness=.2); m._take(bm, "#3a2a4a")
for i in range(50): a = i * 2.4; h = .12 + .86 * i / 50; q = math.sqrt(1 - h * h); m.ball(("#4a365e", "#2e2040", "#5a4472")[i % 3], (3.25 * q * cos(a), 3.25 * q * sin(a), 3.25 * h), .42, (1, 1, .7), sub=1, noise=.12, seed=i)
for i in range(22): a = -PI * (i + .5) / 22; spike(m, "#241833", (3.3 * cos(a), 3.3 * sin(a), .05), (cos(a), sin(a), .15), .17, .8, 6)
done(m, "Lid", sharp=40)
# a floating rock, flat on top
m = Model(); rnd = random.Random(12); m.cyl("#4b3a72", (0, 0, -.5), 4, 1.0, n=14, bevel=.25)
for i in range(26): a = i * 2.4; r = 3.4 * math.sqrt(1 - i / 26); m.ball(("#3a2c5c", "#4b3a72", "#2c2048")[i % 3], (r * cos(a), r * sin(a), -1.2 - 4.6 * i / 26), 1.5 - .9 * i / 26, sub=1, noise=.2, seed=i)
for i in range(7): a = i * .9; spike(m, "Glow#b45cff" if i % 2 else "#2a1d46", (3.3 * cos(a), 3.3 * sin(a), 0), (cos(a) * .5, sin(a) * .5, 1), .35, 1.2 + .7 * (i % 3), 6)
done(m, "Islet", sharp=30)
export(GLB / "powers.glb")
