"""The old town of the flood short: gabled houses, brick clock tower, castle,
windmill, lanterns. Named objects in web/models/oldtown.glb, all facing -Y."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
from mathutils import Matrix
from kit import Model, reset, export, GLB
reset()
out = {}
def done(m, name, **k): out[name] = m.finish(name, **k)
PI = math.pi; CREAM = "#fff3dc"; BEAM = "#5a3524"; STONE = "#b9ab9a"
LIT = "Glow#ffb648"                                     # windows with the lights on

def window(m, x, z, w, h, y, trim, shutter=None, box=True, lit=False, arch=False):
    m.box(LIT if lit else "Glass", (x, y, z), (w, .12, h), 0)
    if arch: m.cyl(LIT if lit else "Glass", (x, y, z + h / 2), w / 2, .12, "y", n=16); m.torus(trim, (x, y - .05, z + h / 2), w / 2, .11, 16, 6, rot=(PI / 2, 0, 0))
    for s in (-1, 1): m.box(trim, (x + s * w / 2, y - .06, z), (.2, .3, h), .04, 1)
    m.box(trim, (x, y - .04, z), (.11, .2, h), 0)
    for k in (-.18, .18): m.box(trim, (x, y - .04, z + k * h), (w, .2, .1), 0)
    if not arch: m.box(trim, (x, y - .06, z + h / 2), (w + .3, .3, .22), .04, 1)
    m.box(trim, (x, y - .2, z - h / 2 - .08), (w + .5, .5, .2), .04, 1)
    if shutter:
        for s in (-1, 1): m.box(shutter, (x + s * (w / 2 + .5), y - .05, z), (.72, .16, h), .04, 1)
    if box:
        m.box("#8a5230", (x, y - .5, z - h / 2 - .05), (w + .2, .5, .45), .05, 1)
        for i in range(5): m.ball(("#ff4f6e", "#ffb02e", "#ff7ab8", "#ffffff")[(i + int(x + z)) % 4], (x - w / 2 + .2 + i * (w - .2) / 4, y - .55, z - h / 2 + .32), .27, sub=1)

def house(name, w, floors, wall, trim, roof, shutter, gable, sign=None, base=STONE, timber=False, d=17):
    m = Model(); F = -d / 2; g, fh = 6.6, 5.0; H = g + floors * fh; rnd = random.Random(name)
    m.box(wall, (0, 0, H / 2), (w, d, H), .15, 2); m.box(base, (0, 0, .8), (w + .4, d + .4, 1.6), .15, 2)
    # door, big arched shop window, cloth awning
    dx = -w / 2 + 2.6
    m.box(shutter, (dx, F - .1, 2.6), (2.5, .3, 4.8), .08, 2); m.cyl(shutter, (dx, F - .1, 5.0), 1.25, .3, "y", n=24); m.cyl(LIT, (dx, F - .28, 4.6), .55, .1, "y", n=16); m.ball("Gold", (dx + .8, F - .4, 2.5), .15, sub=1)
    m.torus(base, (dx, F - .1, 5.0), 1.45, .25, 24, 6, rot=(PI / 2, 0, 0)); m.box(base, (dx, F - .9, .2), (3.2, 1.8, .4), .08, 1)
    ww = w - 6.6; cx = dx + 1.6 + ww / 2 + 1.0
    window(m, cx, 3.5, ww, 3.0, F - .05, trim, lit=True)
    n = max(4, round(ww / 1.1))
    for i in range(n): m.box(roof if i % 2 else CREAM, (cx - ww / 2 - .2 + (i + .5) * (ww + .4) / n, F - 1.1, 5.75), ((ww + .4) / n, 2.5, .16), .02, 1, rot=(.5, 0, 0))
    m.box(trim, (0, F - .1, g - .1), (w + .2, .6, .45), .08, 1)
    if sign:                                             # sign hanging from an iron arm, readable along the street
        m.cyl("#2b2530", (w / 2 - .7, F - 1.7, g + 2.1), .09, 3.4, "y", n=8)
        m.cyl("#2b2530", (w / 2 - .7, F - 2.1, g + .9), 1.15, .25, "x", n=24, bevel=.05); m.text("#ffd23a", sign, (w / 2 - .86, F - 2.1, g + .9), 1.3, .04, rot=(0, 0, -PI / 2)); m.text("#ffd23a", sign, (w / 2 - .54, F - 2.1, g + .9), 1.3, .04, rot=(0, 0, PI / 2))
    k = max(2, round(w / 4.2))
    for f in range(floors):
        z = g + fh * (f + .5) + .1
        for i in range(k): window(m, (i - (k - 1) / 2) * (w - 1.2) / k, z, 1.7, 2.7, F - .05, trim, shutter if w / k > 3.9 else None, lit=rnd.random() < .45)
        for s in (-1, 1):
            m.xf = Matrix.Rotation(s * PI / 2, 4, "Z")
            for i in range(2): window(m, (i - .5) * 7, z, 1.7, 2.7, -w / 2 - .05, trim, box=False, lit=rnd.random() < .3)
            m.xf = Matrix()
        if timber:
            m.box(BEAM, (0, F - .06, z - fh / 2), (w + .1, .3, .45), .04, 1)
            for i in range(k + 1): m.box(BEAM, ((i - k / 2) * (w - .5) / k, F - .06, z), (.36, .26, fh), .03, 1)
            for s in (-1, 1): m.box(BEAM, (s * (w / 2 - .9), F - .05, z - .3), (.28, .22, 4.6), .03, 1, rot=(0, s * .42, 0))
        else: m.box(trim, (0, F - .05, z - fh / 2), (w + .15, .4, .28), .05, 1)
    # gable over the street and a steep tiled roof behind it
    T = w * .78
    m.prism(roof, [(-w / 2 - .7, -.5), (w / 2 + .7, -.5), (0, T + .3)], d + .4, (0, .5, H), bevel=.12)
    for i in range(1, 7):                                # tile rows
        z = T * i / 7; hw = (w / 2 + .75) * (1 - z / (T + .3)) + .05
        for s in (-1, 1): m.box(roof, (s * hw, .5, H + z - .3), (.3, d + .5, .3), .05, 1, rot=(0, s * .9, 0))
    if gable == "step":
        for i in range(5): hw = w * (1 - i / 5.2); m.box(wall, (0, F + .3, H + T * (i + .5) / 5), (hw, 1.1, T / 5 + .1), .06, 1); m.box(trim, (0, F + .3, H + T * (i + 1) / 5 + .08), (hw + .35, 1.5, .28), .05, 1)
    elif gable == "bell":
        pts = [(w / 2, 0), (w / 2 - .3, T * .22), (w * .3, T * .36), (w * .24, T * .62), (w * .2, T * .8), (w * .1, T * .97), (0, T * 1.04)]
        poly = pts + [(-x, z) for x, z in pts[-2::-1]]; m.prism(trim, [(x * 1.06, z * 1.04) for x, z in poly], .8, (0, F + .5, H), bevel=.06); m.prism(wall, poly, 1.2, (0, F + .3, H), bevel=.06); m.ball("Gold", (0, F + .3, H + T * 1.1), .5, sub=2)
    else:
        m.prism(wall, [(-w / 2, 0), (w / 2, 0), (0, T)], 1.0, (0, F + .4, H), bevel=.05)
        for s in (-1, 1): m.box(BEAM if timber else trim, (s * w / 4, F - .2, H + T / 2 + .1), (math.hypot(w / 2, T) + .9, .7, .5), .08, 1, rot=(0, s * math.atan2(T, w / 2), 0))
        if timber: m.box(BEAM, (0, F - .12, H + T * .4), (.36, .26, T * .8), .03, 1); m.box(BEAM, (0, F - .12, H + .1), (w, .3, .45), .04, 1)
    window(m, 0, H + T * .3, 1.5, 1.8, F - (.3 if gable != "none" else .1), trim, lit=True, box=False, arch=True)
    m.box("#b5533c", (w * .24, 2.5, H + T * .75), (1.7, 1.7, 5), .1, 1); m.box(STONE, (w * .24, 2.5, H + T * .75 + 2.6), (2.1, 2.1, .4), .08, 1)
    done(m, name)
house("Old1", 13, 2, "#c8503a", CREAM, "#7a3b46", "#2f7d6b", "step", "B")
house("Old2", 12, 3, "#f0b43c", CREAM, "#c95a35", "#3a5fa8", "bell")
house("Old3", 14, 2, "#fbeed2", BEAM, "#a8442f", "#b8392f", "none", "$", timber=True)
house("Old4", 11.5, 3, "#3f9aa0", CREAM, "#8a3f52", "#f3c04a", "step")
house("Old5", 13, 2, "#e8846a", CREAM, "#5b4a72", "#4a7a3c", "bell", "%")
house("Old6", 12.5, 3, "#f4d9b0", BEAM, "#8f4a33", "#2f6f8a", "none", timber=True)
house("Old7", 12, 2, "#8f6bb0", CREAM, "#b85a3a", "#ffe08a", "step")

# light versions for the lanes seen only from far away
for k, (wall, roof, w, fl) in enumerate((("#c8503a", "#7a3b46", 13, 2), ("#f0b43c", "#c95a35", 12, 3), ("#fbeed2", "#a8442f", 14, 2), ("#3f9aa0", "#8a3f52", 11.5, 3), ("#e8846a", "#5b4a72", 13, 2), ("#8f6bb0", "#b85a3a", 12, 2))):
    m = Model(); H = 6.6 + 5 * fl; T = w * .78; rnd = random.Random(k)
    m.box(wall, (0, 0, H / 2), (w, 17, H), 0); m.prism(roof, [(-w / 2 - .7, -.5), (w / 2 + .7, -.5), (0, T + .3)], 17.6, (0, .3, H), bevel=0); m.prism(wall, [(-w / 2, 0), (w / 2, 0), (0, T)], 1, (0, -8.3, H), bevel=0)
    for s in (-1, 1): m.box(CREAM, (s * w / 4, -8.8, H + T / 2 + .1), (math.hypot(w / 2, T) + .9, .6, .5), 0, rot=(0, s * math.atan2(T, w / 2), 0))
    m.box("#b5533c", (w * .24, 2.5, H + T * .75), (1.7, 1.7, 5), 0)
    for f in range(fl + 1):
        z = 3.6 + 5.3 * f
        for i in range(3):
            x = (i - 1) * w / 3.4; m.box(CREAM, (x, -8.5, z), (2.1, .2, 3.1), 0); m.box(LIT if rnd.random() < .5 else "Glass", (x, -8.62, z), (1.6, .1, 2.6), 0)
        for s in (-1, 1):
            for y in (-4, 4): m.box(LIT if rnd.random() < .3 else "Glass", (s * (w / 2 + .03), y, z), (.1, 1.6, 2.6), 0)
    done(m, f"Far{k + 1}")

# ---- the donut bakery ----
m = Model(); F = -9; w = 17
m.box("#ffd9e4", (0, 0, 7), (w, 18, 14), .2, 2); m.box(STONE, (0, 0, .8), (w + .4, 18.4, 1.6), .15, 2)
for x in (-w / 2, -2.2, 2.2, w / 2): m.box(BEAM, (x * .98, F - .05, 7), (.5, .4, 14), .05, 1)
for z in (7.2, 13.8): m.box(BEAM, (0, F - .05, z), (w, .4, .55), .05, 1)
m.box("#b8396a", (0, F - .12, 2.9), (3.2, .3, 5.6), .08, 2); m.box(LIT, (0, F - .3, 3.6), (2.1, .1, 2.8), 0)
for s in (-1, 1):
    window(m, s * 5.3, 3.6, 4.6, 3.2, F - .05, CREAM, lit=True); window(m, s * 5.3, 10.6, 2.4, 3, F - .05, CREAM, "#b8396a", lit=s > 0)
    m.box(BEAM, (s * 2.9, F - .05, 10.5), (.3, .3, 6.6), .04, 1, rot=(0, s * .3, 0))
    for i in range(5): m.box("#ff6fb0" if i % 2 else CREAM, (s * 5.3 - 2.1 + 1.05 * i, F - 1.1, 5.95), (1.05, 2.6, .16), .02, 1, rot=(.5, 0, 0))
m.box(BEAM, (0, F - .6, 8.3), (12.6, .5, 2.5), .15, 2); m.box(CREAM, (0, F - .8, 8.3), (12.1, .4, 2.0), .12, 2); m.text("#b8396a", "DONUTS", (0, F - 1.05, 8.25), 1.95, .08)
m.prism("#8a3f52", [(-w / 2 - 1, -.5), (w / 2 + 1, -.5), (0, 12)], 19, (0, .4, 14), bevel=.15); m.prism("#ffd9e4", [(-w / 2 + .3, 0), (w / 2 - .3, 0), (0, 10.9)], 1, (0, F + .2, 14), bevel=.05)
R = (PI / 2, 0, 0); m.torus("#e0a05a", (0, F - 1.0, 18.3), 2.7, 1.35, 36, 14, rot=R); m.torus("#ff6fb0", (0, F - 1.3, 18.3), 2.7, 1.24, 36, 14, rot=R)
r = random.Random(3)
for i in range(40):
    a, b = r.uniform(0, math.tau), r.uniform(-.9, .9); q = 2.7 + 1.2 * math.sin(b); m.box(["#ffffff", "#ffe14a", "#4fd1ff", "#7be04a"][i % 4], (q * math.cos(a), F - 1.32 - 1.22 * math.cos(b), 18.3 + q * math.sin(a)), (.15, .15, .5), .06, 1, rot=(0, r.uniform(0, 3), 0))
done(m, "OldDonuts")

# ---- brick clock tower; the balcony of flood.py hangs at 45.5, the clock is at 53 ----
m = Model(); BR, BR2 = "#a8452f", "#8f3a2a"
m.cyl(STONE, (0, 0, .5), 16.5, 1, n=8, bevel=.15); m.cyl("#cbbfae", (0, 0, 1.4), 14.4, 1, n=8, bevel=.15)
m.box(BR, (0, 0, 24), (16, 16, 44), .2, 2); m.box(STONE, (0, 0, 5), (17.6, 17.6, 7), .3, 2)
for z in range(10, 45, 2): m.box(BR2, (0, 0, z), (16.12, 16.12, .22), 0)
for sx in (-1, 1):
    for sy in (-1, 1):
        for k in range(18): m.box(CREAM, (7.7 * sx, 7.7 * sy, 9.6 + 2 * k), (2.1 if k % 2 else 1.5, 1.5 if k % 2 else 2.1, 1.0), .08, 1)
for z in (9, 21.5, 44.5): m.box(CREAM, (0, 0, z), (18.4, 18.4, 1), .2, 2)
m.box(BR, (0, 0, 53), (19, 19, 17), .25, 2); m.box(CREAM, (0, 0, 62), (21.6, 21.6, 1.5), .25, 2)
GR, GR2 = "#3f9f86", "#56b89c"                          # green copper roof with an open lantern
m.cyl(GR, (0, 0, 67), 14.4, 9, r2=7, n=4, rot=(0, 0, PI / 4), bevel=.2); m.cyl(CREAM, (0, 0, 72), 7.2, 1, n=8, bevel=.1)
for i in range(8): a = (i + .5) * PI / 4; m.cyl(CREAM, (5.6 * math.cos(a), 5.6 * math.sin(a), 75), .55, 6, n=10)
m.ball("Gold", (0, 0, 75.4), 2.1, (1, 1, 1.1), sub=3); m.cyl(GR, (0, 0, 78.4), 7.2, 1, n=8, bevel=.1)
m.cyl(GR2, (0, 0, 81), 6.4, 4.6, r2=2.6, n=8); m.cyl(GR, (0, 0, 91), 2.7, 16, r2=.15, n=8); m.ball("Gold", (0, 0, 99), .9, sub=2)
for sx in (-1, 1):
    for sy in (-1, 1): m.cyl(BR, (9.2 * sx, 9.2 * sy, 62), 1.9, 7, n=8, bevel=.08); m.cyl(GR, (9.2 * sx, 9.2 * sy, 69), 2.4, 7, r2=.1, n=8); m.ball("Gold", (9.2 * sx, 9.2 * sy, 72.8), .45, sub=2)
for side in range(4):
    m.xf = Matrix.Rotation(side * PI / 2, 4, "Z")
    m.cyl("#1f3f5c", (0, -9.6, 53), 7, .5, "y", n=48); m.torus("Gold", (0, -9.9, 53), 7.1, .6, 48, 8, rot=R); m.torus("Gold", (0, -9.9, 53), 3.4, .12, 40, 6, rot=R)
    for i in range(12):
        a = i * math.tau / 12; big = i % 3 == 0; m.box("Gold", (5.5 * math.sin(a), -9.95, 53 + 5.5 * math.cos(a)), (.6 if big else .32, .25, 1.9 if big else 1.2), .05, 1, rot=(0, a, 0))
    for L, wd, a in ((5.2, .4, .95), (3.4, .6, -.8)): m.box("#ffe9b0", (L / 2 * math.sin(a), -10.1, 53 + L / 2 * math.cos(a)), (wd, .2, L), .05, 1, rot=(0, a, 0))
    for z in (15, 28): 
        for x in (-3.6, 3.6): window(m, x, z, 2.0, 5, -8.05, CREAM, box=False, lit=z < 20, arch=True)
    m.prism(BEAM, [(-2.3, 0), (2.3, 0), (2.3, 3.6), (1.6, 5.2), (0, 6.2), (-1.6, 5.2), (-2.3, 3.6)], .5, (0, -8.95, 1.9)); m.ball("Gold", (1.4, -9.3, 4.2), .25, sub=1)
m.xf = Matrix(); done(m, "OldTower")

# ---- street furniture ----
m = Model(); IR = "#2b2f3f"
m.cyl(IR, (0, 0, .4), .6, .8, r2=.4, n=8, bevel=.05); m.cyl(IR, (0, 0, 4), .17, 7.6, n=8); m.ball(IR, (0, 0, 2.4), .32, sub=2); m.cyl(IR, (0, 0, 7.8), .55, .25, r2=.75, n=6)
m.cyl("Glow#ffc45a", (0, 0, 8.75), .5, 1.6, r2=.72, n=6); m.cyl(IR, (0, 0, 9.9), 1.0, .8, r2=.15, n=6); m.ball(IR, (0, 0, 10.5), .2, sub=1)
for i in range(6): a = i * PI / 3; m.cyl(IR, (.64 * math.cos(a), .64 * math.sin(a), 8.75), .06, 1.7, n=5)
done(m, "OldLamp")
m = Model(); cols = ("Glow#ffb648", "Glow#ff6f4a", "Glow#ffd870", "Glow#ff8fb0")   # paper lanterns on a cord across the street
n = 15
for i in range(n):
    x0, x1 = -20 + 40 * i / n, -20 + 40 * (i + 1) / n; z0, z1 = 3.6 * (x0 / 20) ** 2, 3.6 * (x1 / 20) ** 2
    m.box(IR, ((x0 + x1) / 2, 0, (z0 + z1) / 2), (math.hypot(x1 - x0, z1 - z0) + .05, .08, .08), 0, rot=(0, -math.atan2(z1 - z0, x1 - x0), 0))
    if 0 < i: m.ball(cols[i % 4], (x0, 0, z0 - .95), .62, (1, 1, 1.15), sub=2); m.cyl(IR, (x0, 0, z0 - .2), .25, .2, n=8); m.cyl(IR, (x0, 0, z0 - 1.68), .22, .14, n=8)
done(m, "Lanterns")
m = Model(); rnd = random.Random(5); m.cyl("#6b4630", (0, 0, 2.2), .5, 4.6, r2=.34, n=9)      # a tree in autumn colours
for x, y, z, r in ((0, 0, 7.2, 2.9), (1.7, .4, 6, 2.1), (-1.7, -.3, 6.1, 2.2), (.2, -1.5, 6, 2), (0, 1.5, 6.3, 2.1), (.3, 0, 9.4, 2)): m.ball("Tint", (x, y, z), r, sub=2, noise=.07, seed=int(x * 9 + z))
done(m, "OldTree", sharp=30)
m = Model(); m.cyl("#6b4630", (0, 0, .8), .35, 1.6, n=8)                                      # tall cypress
for k in range(3): m.cyl("Tint", (0, 0, 4.5 + 3.2 * k), 1.75 - .35 * k, 6.2 - .8 * k, r2=.3 if k < 2 else .02, n=12)
done(m, "Cypress", sharp=70)
m = Model(); m.box("#9a6238", (0, 0, 2.2), (6.4, 3.0, .5), .08, 1)                             # market stall with fruit
for x in (-3, 3):
    for y in (-1.4, 1.4): m.cyl("#7a4a2a", (x, y, 3.4), .14, 6.8, n=8)
for i in range(7): m.box("#d8443a" if i % 2 else CREAM, (-3.3 + 1.1 * i, -.95, 7.1), (1.1, 2.5, .15), .02, 1, rot=(.42, 0, 0)); m.box("#d8443a" if i % 2 else CREAM, (-3.3 + 1.1 * i, .95, 7.1), (1.1, 2.5, .15), .02, 1, rot=(-.42, 0, 0))
for k, c in enumerate(("#ff8a2a", "#e23a3a", "#7ec43a", "#ffd23a")):
    m.box("#c9945a", (-2.35 + 1.57 * k, -.6, 2.7), (1.4, 1.8, .6), .05, 1)
    for i in range(9): m.ball(c, (-2.75 + 1.57 * k + .4 * (i % 3), -1.1 + .5 * (i // 3), 3.08), .27, sub=2)
done(m, "Stall")
m = Model()
for z, r in ((.1, .78), (1.1, .98), (2.1, .78)): pass
m.cyl("#9a6238", (0, 0, .62), .8, 1.24, r2=1.0, n=18); m.cyl("#9a6238", (0, 0, 1.86), 1.0, 1.24, r2=.8, n=18); m.cyl("#7a4a2a", (0, 0, 2.47), .7, .06, n=18)
for z, r in ((.35, .9), (1.24, 1.03), (2.15, .9)): m.cyl(IR, (0, 0, z), r, .16, n=18)
done(m, "Barrel")
m = Model(); m.cyl(STONE, (0, 0, .7), 5.2, 1.4, n=8, bevel=.15); m.cyl("Water", (0, 0, 1.36), 4.5, .2, n=8); m.cyl("#cbbfae", (0, 0, 2.6), .8, 4, r2=.55, n=12, bevel=.05); m.cyl("#cbbfae", (0, 0, 4.7), .6, .7, r2=2.2, n=16); m.cyl("Water", (0, 0, 5.05), 1.95, .1, n=16); m.ball("Gold", (0, 0, 5.9), .8, sub=3)
done(m, "Fountain")

# ---- scenery: windmill, castle, rolling hills ----
m = Model(); m.cyl("#fbeed2", (0, 0, 9), 5.6, 18, r2=3.9, n=12, bevel=.15); m.cyl(STONE, (0, 0, 1), 6.2, 2, n=12, bevel=.1); m.cyl("#a8442f", (0, 0, 20.6), 4.7, 5.4, r2=.4, n=12); m.cyl(BEAM, (0, -4.9, 18), .5, 3, "y", n=10)
for k in range(4):
    m.xf = Matrix.Translation((0, -6.2, 18)) @ Matrix.Rotation(k * PI / 2 + .4, 4, "Y"); m.box(BEAM, (0, 0, 6.5), (.4, .3, 13), .04, 1); m.box(CREAM, (1.15, .05, 7.6), (1.9, .12, 9.6), .03, 1)
    for i in range(6): m.box(BEAM, (1.1, -.05, 3.2 + 1.8 * i), (2.2, .16, .16), 0)
m.xf = Matrix(); window(m, 0, 9, 1.8, 2.6, -4.85, BEAM, box=False, lit=True); done(m, "Windmill")
m = Model(); CS, RF = "#cdbfc4", "#3f5fa8"
def keep(x, y, r, h, roof, n=14):
    m.cyl(CS, (x, y, h / 2), r, h, n=n, bevel=.2); m.cyl("#dccfd2", (x, y, h), r * 1.18, 3, n=n, bevel=.2)
    for i in range(n // 2): a = i * 4 * PI / n; m.box("#dccfd2", (x + r * 1.08 * math.cos(a), y + r * 1.08 * math.sin(a), h + 2.3), (1.8, 1.8, 2), .1, 1, rot=(0, 0, a))
    m.cyl(RF, (x, y, h + 2 + roof / 2), r * 1.05, roof, r2=.1, n=n); m.cyl("Gold", (x, y, h + 3 + roof), .25, 4, n=6); m.prism("#e2392f", [(0, 0), (5, -1.1), (0, -2.2)], .2, (x, y, h + roof + 5))
    for z in (h * .45, h * .75): m.box(LIT, (x, y - r, z), (1.3, .5, 3), .05, 1)
for a in ((-34, 0, 7, 44, 20), (34, 0, 7, 44, 20), (-15, 8, 8, 66, 26), (16, 6, 7, 58, 24), (0, 14, 10, 84, 34)): keep(*a)
for x0, x1, h in ((-34, -15, 32), (-15, 16, 38), (16, 34, 32)):
    m.box(CS, ((x0 + x1) / 2, 2, h / 2), (x1 - x0, 8, h), .2, 1)
    for i in range(int((x1 - x0) / 3.4)): m.box("#dccfd2", (x0 + 2 + 3.4 * i, -1.6, h + 1), (1.9, 1.2, 2.4), .1, 1)
m.prism(BEAM, [(-5, 0), (5, 0), (5, 9), (3, 13), (0, 15), (-3, 13), (-5, 9)], 1, (0, -2.3, 0)); done(m, "Castle")
m = Model(); rnd = random.Random(9); G = ("#9fb84a", "#b8c455", "#86a843", "#c9b64e", "#d8a24a")
for i in range(30):
    a = PI * (-.12 + 1.24 * i / 29); d = 430 + 40 * (i % 3); m.ball(G[i % 5], (d * math.cos(a), d * math.sin(a), -40), rnd.uniform(70, 100), (1.5, 1, .95), sub=4)
for i in range(22):
    a = PI * (-.12 + 1.24 * i / 21); m.ball(rnd.choice(("#8f86b8", "#a08fc0", "#8a90c0")), (720 * math.cos(a), 720 * math.sin(a), -40), rnd.uniform(130, 190), (1.3, 1, .9), sub=4)
done(m, "Hills", sharp=180)
for n, o in out.items(): print("KIT", n, sum(len(p.vertices) - 2 for p in o.data.polygons))
export(GLB / "oldtown.glb")
