"""Models the town kit: shops, houses, towers, cars, street furniture, scenery.
Each becomes a named object in web/models/town.glb; web/short/town.js lays them out.
Everything stands at the origin facing -Y. Material "Tint" can be recoloured per copy."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy, bmesh
from mathutils import Matrix, Vector, noise
from kit import Model, reset, export, GLB, ROOT
reset()
W = "#fffaf0"; DK = "#2b2f3a"
out = {}
def done(m, name, **k):
    out[name] = m.finish(name, **k)

def window(m, x, z, w, h, y, trim=W, sill=True, shutters=None):
    m.box("Glass", (x, y, z), (w, .12, h), 0)
    t = .16
    for dx in (-1, 1): m.box(trim, (x + dx * w / 2, y - .06, z), (t, .3, h + t), .04, 1)
    for dz in (-1, 1): m.box(trim, (x, y - .06, z + dz * h / 2), (w + t, .3, t), .04, 1)
    m.box(trim, (x, y - .04, z), (.1, .2, h), 0); m.box(trim, (x, y - .04, z + h * .08), (w, .2, .1), 0)
    if sill: m.box(trim, (x, y - .18, z - h / 2 - .12), (w + .6, .6, .2), .05, 1)
    if shutters:
        for dx in (-1, 1): m.box(shutters, (x + dx * (w / 2 + .48), y - .05, z), (.7, .18, h + .1), .05, 1)

def awning(m, z, w, y, a, b, d=3.0):
    n = max(4, round(w / 1.3)); s = w / n
    for i in range(n):
        x = -w / 2 + s * (i + .5); c = a if i % 2 else b
        m.box(c, (x, y - d / 2, z), (s, d + .3, .2), .03, 1, rot=(.38, 0, 0))
        m.cyl(c, (x, y - d + .03, z - .78), s / 2, .16, "y", n=12)

# ---------- main-street shops ----------
def shop(name, sign, w, floors, wall, trim, accent, top="flat", rooftop=None, d=20, signbg=None):
    m = Model(); F = -d / 2; g = 7.2; fh = 5.6; H = g + floors * fh
    m.box(wall, (0, 0, H / 2), (w, d, H), .22, 2)
    m.box(accent, (0, 0, .7), (w + .3, d + .3, 1.4), .1, 1)
    # shopfront
    dw = 3.2; ww = (w - dw - 3.4) / 2
    for s in (-1, 1):
        x = s * (dw / 2 + .7 + ww / 2)
        window(m, x, 3.5, ww, 3.6, F - .05, W)
        m.box(accent, (s * (w / 2 - .35), F - .15, g / 2), (.9, .7, g), .1, 2)
        m.box(trim, (x, F - .9, .75), (ww - .4, .9, .8), .08, 2)
        for i in range(int(ww / .8)):
            m.ball(["#ff5b8c", "#ffd02e", "#ff7a3a", "#ffffff"][i % 4], (x - ww / 2 + .7 + .8 * i, F - .9, 1.35), .34, sub=1)
            m.ball("#3fae3b", (x - ww / 2 + .4 + .8 * i, F - .9, 1.2), .36, sub=1)
    m.box(accent, (0, F - .1, 2.7), (dw, .3, 5.4), .08, 2)
    m.box("Glass", (0, F - .28, 3.3), (dw - 1.1, .1, 3.2), 0)
    m.ball("Gold", (1.1, F - .4, 2.5), .16, sub=1)
    m.box("#d8d2c8", (0, F - .9, .15), (dw + 1, 1.8, .3), .06, 1)
    awning(m, 5.75, w - 1.4, F - .1, accent, W)
    # sign
    m.box(signbg or accent, (0, F - .35, g + .55), (w - 1.6, .6, 2.1), .16, 3)
    m.box(W, (0, F - .25, g + .55), (w - 1.3, .5, 2.4), .16, 3)
    size = min(2.0, (w - 3) / (.72 * len(sign)))
    m.text(W, sign, (0, F - .7, g + .5), size, .1)
    # upper floors
    n = max(2, round(w / 5))
    for f in range(floors):
        z = g + 1.6 + fh * (f + .5)
        for i in range(n): window(m, (i - (n - 1) / 2) * w / n, z, 2.0, 2.9, F - .05, trim, shutters=accent if f % 2 == 0 and w / n > 4.6 else None)
        for s in (-1, 1):
            m.xf = Matrix.Rotation(s * math.pi / 2, 4, "Z")
            for i in range(3): window(m, (i - 1) * 6, z, 2.0, 2.9, -w / 2 - .05, trim)
            m.xf = Matrix()
        m.box(trim, (0, 0, z - fh / 2 + .1), (w + .4, d + .4, .4), .08, 1)
    if top == "flat":
        m.box(trim, (0, 0, H + .2), (w + 1.3, d + 1.3, .8), .16, 2)
        for s in (-1, 1):
            m.box(wall, (0, s * (d / 2 - .1), H + 1), (w + .6, .8, 1.4), .12, 2); m.box(wall, (s * (w / 2 - .1), 0, H + 1), (.8, d + .6, 1.4), .12, 2)
        m.box(accent, (0, 0, H + .68), (w - 1, d - 1, .1), 0)
        k = round(w / 1.6)
        for i in range(k): m.box(trim, ((i - (k - 1) / 2) * w / k, F - .55, H - .45), (.5, .6, .7), .08, 1)
        m.box("#d5dbe3", (w * .25, d * .22, H + 1.9), (3, 3, 2.4), .15, 2); m.cyl("#8a94a3", (w * .25, d * .22, H + 3.15), 1, .2, n=16)
    else:                                        # stepped gable
        for i in range(4): m.box(wall, (0, F + .6, H + .9 + 1.5 * i), (w - i * w / 4.2, 1.3, 1.6), .1, 1); m.box(trim, (0, F + .6, H + 1.78 + 1.5 * i), (w - i * w / 4.2 + .4, 1.7, .25), .06, 1)
        m.prism(accent, [(-w / 2 - .4, 0), (w / 2 + .4, 0), (0, 6)], d - 1, (0, .6, H), bevel=.1)
        m.cyl("Glass", (0, F - .1, H + 2.4), .9, .2, "y", n=20); m.torus(W, (0, F - .15, H + 2.4), .95, .16, 20, 6, rot=(math.pi / 2, 0, 0))
    if rooftop: rooftop(m, H + 1.2, F + 4.5)
    done(m, name)

def donut(m, z, y):
    R = (math.pi / 2, 0, 0)
    m.cyl("Steel", (0, y, z + .8), .5, 2)
    m.torus("#e0a05a", (0, y, z + 6.4), 3.5, 1.9, 36, 14, rot=R); m.torus("#ff6fb0", (0, y - .35, z + 6.4), 3.5, 1.75, 36, 14, rot=R)
    r = random.Random(3)
    for i in range(44):
        a, b = r.uniform(0, math.tau), r.uniform(-.9, .9); q = 3.5 + 1.7 * math.sin(b)
        m.box(["#ffffff", "#ffe14a", "#4fd1ff", "#7be04a"][i % 4] if i % 4 else "#ffffff", (q * math.cos(a), y - .38 - 1.72 * math.cos(b), z + 6.4 + q * math.sin(a)), (.18, .18, .6), .07, 1, rot=(0, r.uniform(0, 3), 0))
def pizza(m, z, y):
    m.cyl("Steel", (0, y, z + .6), .45, 2)
    m.prism("#ffcf4a", [(-3.6, 8), (3.6, 8), (0, .8)], .9, (0, y, z), bevel=.2); m.cyl("#d98a3a", (0, y, z + 8.2), .95, 8.2, "x", bevel=.3)
    for x, zz in ((-1.5, 6.3), (1.3, 6.6), (.1, 4.4), (-.1, 7)): m.cyl("#e2392f", (x, y - .5, z + zz), .75, .25, "y", bevel=.06)
    for x, zz in ((-.4, 5.6), (.9, 5.2), (2.2, 7.1)): m.box("#54b53a", (x, y - .5, z + zz), (.5, .25, .35), .06, 1, rot=(0, .6, 0))
def cone(m, z, y):
    m.cyl("#e0a05a", (0, y, z + 3), .3, 6, r2=2.1, n=20, bevel=.1); 
    for i, (c, r) in enumerate((("#ff8fc0", 2.3), ("#fff3d6", 1.9), ("#8fe0d2", 1.4))): m.ball(c, (0, y, z + 6.6 + 1.7 * i), r, (1, 1, .85), sub=3)
    m.ball("#e2392f", (0, y, z + 11.4), .6, sub=2)
def bear(m, z, y):
    c = "#c98545"
    m.ball(c, (0, y, z + 2.2), 2.4, (1, .85, 1), sub=3); m.ball("#f3d3a4", (0, y - 1, z + 2), 1.6, (1, .8, 1), sub=3); m.ball(c, (0, y, z + 5.8), 1.9, sub=3)
    for s in (-1, 1):
        m.ball(c, (1.4 * s, y, z + 7.2), .75, sub=2); m.ball(c, (2.5 * s, y - .4, z + 3), .9, (1, 1, 1.4), sub=2); m.ball(c, (1.6 * s, y - 1.5, z + .7), 1, sub=2)
        m.ball(DK, (.65 * s, y - 1.7, z + 6.2), .25, sub=2)
    m.ball("#f3d3a4", (0, y - 1.5, z + 5.4), .8, sub=2); m.ball(DK, (0, y - 2.2, z + 5.6), .28, sub=1)
def book(m, z, y):
    m.box("#ffffff", (0, y, z + 3.2), (4.6, 1.3, 6), .1, 1); 
    for s in (-1, 1): m.box("#3a6bea", (0, y + s * .75, z + 3.2), (5, .3, 6.5), .1, 2)
    m.box("#3a6bea", (-2.5, y, z + 3.2), (.3, 1.8, 6.5), .1, 2); m.box("#ffd02e", (0, y - .95, z + 4.2), (3, .1, .8), .03, 1)

shop("Shop1", "DONUTS", 17, 1, "#ffd9e6", W, "#f0478c", rooftop=donut)
shop("Shop2", "PIZZA", 18, 2, "#ffb84d", W, "#e2392f", rooftop=pizza)
shop("Shop3", "TOYS", 16, 2, "#59c7f2", W, "#2f6bff", rooftop=bear)
shop("Shop4", "BOOKS", 15, 2, "#f26d5b", W, "#3a4d8f", top="gable")
shop("Shop5", "ICE CREAM", 17, 1, "#a8ecdc", W, "#17a99a", rooftop=cone)
shop("Shop6", "CAFE", 15, 3, "#fff0cf", "#ffffff", "#b5603a", top="gable")
shop("Shop7", "ARCADE", 18, 2, "#9a74f0", W, "#5a35c8", signbg="#ff4f9a")
shop("Shop8", "FLOWERS", 15, 1, "#f8f4ea", "#ffffff", "#3aa655", top="gable")

# ---------- houses behind main street ----------
def house(name, roof, w=15, d=13):
    m = Model(); H = 9
    m.box("Tint", (0, 0, H / 2), (w, d, H), .15, 2); m.box("#c9c3ba", (0, 0, .4), (w + .6, d + .6, .8), .1, 1)
    m.prism("Tint", [(-w / 2, 0), (w / 2, 0), (0, 6.4)], d - .2, (0, 0, H - .1), bevel=0)
    L = math.hypot(w / 2 + 1, 6.9); a = math.atan2(6.9, w / 2 + 1)
    for s in (-1, 1): m.box(roof, (s * (w / 4 + .5), 0, H + 3.3), (L, d + 2, .5), .12, 2, rot=(0, s * a, 0))
    for x in (-4.6, 4.6): window(m, x, 3.4, 2.6, 3, -d / 2 - .05); window(m, x * .75, 7.3, 2, 2, -d / 2 - .05)
    window(m, 0, 11.2, 1.6, 1.6, -d / 2 - .1)
    for s in (-1, 1):
        m.xf = Matrix.Rotation(s * math.pi / 2, 4, "Z")
        for x in (-3, 3): window(m, x, 4, 2.2, 2.6, -w / 2 - .05)
        m.xf = Matrix()
    m.box(roof, (0, -d / 2 - .1, 2.5), (2.4, .3, 4.6), .08, 2); m.box(W, (0, -d / 2 - 1.3, 5.2), (4.4, 3, .35), .08, 1)
    for s in (-1, 1): m.cyl(W, (1.9 * s, -d / 2 - 2.5, 2.6), .18, 5.2, n=8)
    m.box("#b55a42", (w * .28, d * .2, H + 5.6), (1.6, 1.6, 4.5), .08, 1)
    done(m, name)
house("House1", "#e0453a"); house("House2", "#2f62c8"); house("House3", "#1f9c94")

# ---------- skyline ----------
def tower(name, wall, glass, w, H, step):
    m = Model(); z = 0; k = 1.0
    for p in step:
        h, ww = H * p, w * k
        m.box(wall, (0, 0, z + h / 2), (ww, ww, h), .3, 1)
        for side in range(4):
            m.xf = Matrix.Rotation(side * math.pi / 2, 4, "Z")
            nx, nz = max(3, round(ww / 4.2)), max(2, round(h / 5.4))
            for i in range(nx):
                for j in range(nz):
                    m.box(glass, ((i - (nx - 1) / 2) * (ww - 1.5) / nx, -ww / 2 - .05, z + (j + .5) * h / nz), ((ww - 1.5) / nx * .72, .12, h / nz * .66), 0)
            m.xf = Matrix()
        z += h; m.box("#ffffff", (0, 0, z), (ww + .8, ww + .8, .9), .15, 1); k *= .74
    m.cyl("#ffffff", (0, 0, z + H * .07), .5, H * .14, r2=.1, n=6)
    done(m, name)
tower("Tower1", "#eef5ff", "#3c86dd", 26, 110, (.62, .25, .13))
tower("Tower2", "#4f95ee", "#d8efff", 22, 140, (.8, .2))
tower("Tower3", "#fff1e0", "#f0785a", 28, 86, (.5, .3, .2))
tower("Tower4", "#7fd3e8", "#ffffff", 20, 122, (.45, .3, .25))

# ---------- clock tower ----------
m = Model()
for i, (r, h) in enumerate(((17, 1), (15.4, 1), (13.8, 1))): m.cyl("#efe7da", (0, 0, h * i + .5), r, h, n=48, bevel=.12)
m.box("#fff3dc", (0, 0, 24), (16, 16, 42), .3, 2)
m.box("#e7d3ae", (0, 0, 6), (17.4, 17.4, 6), .3, 2)
for sx in (-1, 1):
    for sy in (-1, 1): m.box("#e7d3ae", (8 * sx, 8 * sy, 25), (2.4, 2.4, 44), .2, 2); m.ball("Gold", (9 * sx, 9 * sy, 66.5), 1, sub=2); m.cyl("#2f6bff", (9 * sx, 9 * sy, 64.2), 1.2, 3.6, r2=.2, n=8)
for z in (16, 30, 44.5): m.box(W, (0, 0, z), (19.2, 19.2, 1), .2, 2)
m.box("#fff3dc", (0, 0, 53), (19, 19, 17), .35, 3); m.box(W, (0, 0, 62), (21.5, 21.5, 1.4), .25, 2)
m.cyl("#2f6bff", (0, 0, 71.5), 14.2, 18, r2=.8, n=4, rot=(0, 0, math.pi / 4), bevel=.25)
m.cyl("Gold", (0, 0, 82), .4, 4); m.ball("Gold", (0, 0, 84.5), 1.3, sub=3)
for side in range(4):
    m.xf = Matrix.Rotation(side * math.pi / 2, 4, "Z"); R = (math.pi / 2, 0, 0)
    m.cyl("#ffffff", (0, -9.6, 53), 7, .5, "y", n=48); m.torus("Gold", (0, -9.9, 53), 7.1, .55, 48, 8, rot=R)
    for i in range(12):
        a = i * math.tau / 12; big = i % 3 == 0
        m.box(DK, (5.7 * math.sin(a), -9.95, 53 + 5.7 * math.cos(a)), (.7 if big else .38, .25, 1.7 if big else 1.0), .05, 1, rot=(0, a, 0))
    for z in (22.5, 37): 
        for x in (-3.3, 3.3): window(m, x, z, 2.6, 6, -8.05, "#e7d3ae")
    m.prism("#8a4a2a", [(-2.4, 0), (2.4, 0), (2.4, 4.6), (1.6, 6), (0, 6.7), (-1.6, 6), (-2.4, 4.6)], .6, (0, -8.8, 2.9)); m.ball("Gold", (.6, -9.2, 5.6), .25, sub=1)
    m.box("#e2392f", (0, -9.0, 20 + 4), (.1, .1, .1), 0)
    for s in (-1, 1): m.box("#e2392f", (s * 5.9, -8.9, 34), (2.6, .2, 9), .05, 1); m.ball("Gold", (s * 5.9, -9.0, 35.5), .8, (1, .3, 1), sub=2)
m.xf = Matrix()
done(m, "ClockTower")
for n, L, w in (("HandMinute", 5.6, .55), ("HandHour", 3.8, .85)):
    m = Model(); m.box("#e2392f", (0, 0, L / 2 - .5), (w, .25, L + 1), .1, 2, taper=.45); m.cyl("#e2392f", (0, 0, 0), .75, .3, "y", bevel=.06); done(m, n)

# ---------- cars ----------
def wheels(m, x, ys, r=.95):
    for y in ys:
        for s in (-1, 1):
            m.cyl("#23262e", (s * x, y, r), r, .8, "x", n=20, bevel=.14); m.cyl("#dfe5ec", (s * (x + .36), y, r), r * .55, .14, "x", n=14, bevel=.03)
def lights(m, y0, y1, x, z):
    for s in (-1, 1):
        m.cyl("Lamp", (s * x, y0, z), .42, .2, "y", n=16, bevel=.04); m.box("#e2392f", (s * x, y1, z), (.8, .2, .45), .06, 1)
def sedan(name, taxi=False, gold=False):
    m = Model()
    m.box("Tint", (0, 0, 1.85), (5.2, 11.4, 1.7), .38, 3); m.box("Tint", (0, .5, 3.4), (4.5, 5.8, 1.9), .42, 3, taper=.84)
    m.box("Glass", (0, .5, 3.35), (4.62, 4.7, 1.15), .1, 1, taper=.9); m.box("Glass", (0, .5, 3.35), (3.7, 5.95, 1.15), .1, 1, taper=.88)
    m.box("Tint", (0, .5, 3.4), (4.72, .4, 1.5), .05, 1, taper=.88)
    for y in (-5.7, 5.7): m.box("#dfe5ec", (0, y, 1.3), (5.3, .5, .6), .14, 2)
    m.box(DK, (0, -5.72, 1.95), (2, .15, .5), .05, 1); lights(m, -5.72, 5.72, 1.9, 2.05); wheels(m, 2.3, (-3.5, 3.5))
    for s in (-1, 1): m.box("Tint", (s * 2.75, -1.9, 3), (.5, .4, .4), .1, 1); m.box("#dfe5ec", (s * 2.6, .9, 2.35), (.1, .7, .14), .03, 1)
    if taxi:
        m.box(W, (0, .5, 4.6), (2, .8, .6), .1, 2); m.text(DK, "TAXI", (0, .08, 4.6), .6, .03)
        for i in range(14):
            for s in (-1, 1): m.box(DK, (s * 2.6, -5 + .76 * i, 1.75 + .3 * (i % 2)), (.06, .38, .3), 0)
    if gold: m.mats = ["Gold" if k == "Tint" else k for k in m.mats]
    done(m, name)
sedan("Sedan"); sedan("Taxi", True); sedan("GoldTaxi", True, True)
m = Model()
m.box("Tint", (0, 0, 3.1), (5.6, 13, 4.2), .5, 3); m.box(W, (0, .2, 5.35), (5.3, 12.2, .5), .2, 2); m.box("Glass", (0, -6.45, 3.9), (4.6, .2, 1.6), .1, 1)
m.box(W, (0, 0, 2.3), (5.68, 12.6, .6), .05, 1)
for y in (-4, -1.2, 1.6, 4.4): m.box("Glass", (0, y, 4), (5.7, 2.1, 1.4), .05, 1)
lights(m, -6.5, 6.5, 2, 2); wheels(m, 2.5, (-4, 4), 1.05); m.box("#dfe5ec", (0, -6.5, 1.2), (5.5, .5, .6), .14, 2)
done(m, "Van")

# ---------- street furniture and things that can float ----------
m = Model(); m.cyl("#7a4a2b", (0, 0, 3), .75, 6.4, r2=.5, n=10)
for i, (x, y, z, r) in enumerate(((0, 0, 9, 3.6), (2.1, .8, 7.8, 2.5), (-2.1, .5, 7.9, 2.6), (.3, -2, 8, 2.5), (-.2, 2, 8.6, 2.5), (.5, .2, 11.2, 2.4))): m.ball("Tint", (x, y, z), r, (1, 1, .92), sub=3, noise=.012, seed=i)
done(m, "Tree", sharp=80)
m = Model(); m.box("Tint", (0, 0, 1), (3, 1.6, 2), .4, 3); done(m, "Hedge")
m = Model(); m.cyl("#2c3a55", (0, 0, .4), .5, .8, r2=.35, n=10, bevel=.06); m.cyl("#2c3a55", (0, 0, 5), .16, 9.4, n=8); m.ball("Lamp", (0, 0, 10.2), .85, sub=3); m.cyl("#2c3a55", (0, 0, 9.5), .6, .25, n=12); m.cyl("#2c3a55", (0, 0, 11.05), .5, .3, r2=.1, n=10)
for s in (-1, 1): m.ball("Tint", (s * .1, 0, 6.9), .01, sub=1); m.ball("#ff6fb0", (.95 * s, 0, 7.1), .6, sub=2); m.ball("#4fb53a", (.95 * s, 0, 6.8), .62, sub=2); m.box("#2c3a55", (.5 * s, 0, 7.75), (1, .12, .12), 0)
done(m, "Lamp")
m = Model()
for y, z, r in ((-.45, 1.6, 0), (0, 1.6, 0), (.45, 1.6, 0), (.85, 2.3, .2), (.95, 2.8, .2)): m.box("#c9803f", (0, y, z), (5, .38, .18) if not r else (5, .18, .38), .05, 1, rot=(-r, 0, 0))
for s in (-1, 1): m.box("#2c3a55", (2 * s, 0, .8), (.25, 1.4, 1.6), .05, 1); m.box("#2c3a55", (2 * s, .98, 2.2), (.25, .2, 1.8), .05, 1, rot=(-.2, 0, 0))
done(m, "Bench")
m = Model(); R = "#e8342a"; m.cyl(R, (0, 0, .15), .75, .3, bevel=.06); m.cyl(R, (0, 0, 1.2), .5, 2, bevel=.06); m.ball(R, (0, 0, 2.2), .55, sub=3); m.cyl("#ffd02e", (0, 0, 2.8), .16, .3); m.cyl("#ffd02e", (0, 0, 1.55), .3, 1.7, "x", bevel=.05); m.cyl("#ffd02e", (0, -.5, 1.4), .34, .3, "y", bevel=.05); done(m, "Hydrant")
m = Model(); m.box("#2f6bff", (0, 0, 2.2), (1.9, 1.7, 2.4), .1, 2); m.cyl("#2f6bff", (0, 0, 3.4), .85, 1.9, "x", n=24, bevel=.05); m.box(W, (0, -.88, 2.6), (1.2, .06, .7), .03, 1); m.box(DK, (0, -.8, 3.6), (1.2, .2, .14), .03, 1)
for a in (-1, 1):
    for b in (-1, 1): m.box(DK, (.75 * a, .65 * b, .5), (.25, .25, 1), .04, 1)
done(m, "Mailbox")
m = Model(); m.box("#f0600f", (0, 0, .1), (1.9, 1.9, .2), .06, 1); m.cyl("#ff7a1a", (0, 0, 1.35), .72, 2.4, r2=.16, n=20, bevel=.04); m.cyl(W, (0, 0, 1.35), .565, .5, r2=.445, n=20); done(m, "Cone")
m = Model(); m.ball("#ffffff", (0, 0, 1), 1, sub=3); m.ball("#ff4f5e", (0, 0, 1), 1.02, (1, .42, 1.0), sub=3); m.ball("#2f9bff", (0, 0, 1), 1.02, (.42, 1, 1), sub=3); done(m, "Ball")
m = Model(); m.box("#c78548", (0, 0, .2), (2.6, 2.6, .35), .05, 1); m.cyl("#e0a05a", (0, 0, .45), 1.2, .22, n=24, bevel=.08); m.cyl("#ffcf4a", (0, 0, .55), 1.05, .1, n=24)
for i in range(6): m.cyl("#e2392f", (.66 * math.cos(i * 1.05), .66 * math.sin(i * 1.05), .62), .24, .08, n=12)
done(m, "Pizza")
m = Model(); m.box("#8a5a34", (0, 0, .7), (1.5, .8, 1.3), .12, 2); m.torus("#8a5a34", (0, 0, 1.4), .3, .07, 14, 6, rot=(math.pi / 2, 0, 0)); m.box("Gold", (0, -.42, .9), (.3, .06, .24), .03, 1); done(m, "Briefcase")
m = Model(); m.cyl("#2c3a55", (0, 0, 2.8), .12, 5.6, n=8); m.cyl(W, (0, 0, 2.3), 1.7, .2, n=24, bevel=.05); m.cyl("#2c3a55", (0, 0, .1), .8, .2, n=16)
for i in range(8):
    a = i * math.tau / 8; m.xf = Matrix.Rotation(a, 4, "Z"); m.prism("#e2392f" if i % 2 else W, [(0, 1.1), (2.9, 0), (2.9, -.25), (0, .85)], .1, (0, 0, 5), bevel=0)
    m.ball("#e2392f" if i % 2 else W, (0, 0, 0), .01, sub=1)
m.xf = Matrix(); m.cyl("#e2392f", (0, 0, 5.45), 3.1, 1.3, r2=.15, n=8); m.cyl(W, (0, 0, 4.72), 3.14, .3, n=8)
for a in (.6, 2.7, 4.8): m.cyl("#ffd02e", (2.6 * math.cos(a), 2.6 * math.sin(a), .75), .6, 1.5, r2=.7, n=14, bevel=.08)
done(m, "Cafe")
# bunting across the street, 34 wide
m = Model(); n = 20
for i in range(n + 1):
    x = -17 + 34 * i / n; z = 2.2 * (x / 17) ** 2
    x2 = x + 34 / n; z2 = 2.2 * (x2 / 17) ** 2
    if i < n: m.box(W, ((x + x2) / 2, 0, (z + z2) / 2), (math.hypot(x2 - x, z2 - z), .09, .09), 0, rot=(0, -math.atan2(z2 - z, x2 - x), 0)); m.prism(["#ff4f5e", "#ffd02e", "#2f9bff", "#46c04a", "#ff8a2a", "#b35cf0"][i % 6], [(-.62, 0), (.62, 0), (0, -1.5)], .05, ((x + x2) / 2, 0, (z + z2) / 2), bevel=0)
done(m, "Bunting")
m = Model()
for i, (x, y, z, r) in enumerate(((0, 0, 0, 5), (5, .5, -.8, 4), (-5.2, 0, -.9, 3.8), (2.4, -1, 2, 3.8), (-2.2, .5, 1.7, 3.6), (9, 0, -1.8, 2.5), (-9, 0, -1.8, 2.4))): m.ball("#ffffff", (x, y, z), r, (1.15, .9, .8), sub=3)
done(m, "Cloud", sharp=180)
m = Model()
for i in range(12): 
    a0, a1 = i * math.tau / 12, (i + 1) * math.tau / 12; prof = [(0, 13), (2.4, 12.6), (4.6, 11.2), (5.9, 8.8), (5.9, 6.4), (4.6, 3.6), (2.4, 1.2), (1.3, .4)]
    bm = bmesh.new(); rows = [[bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in (a0, a1)] for r, z in prof]
    for p, q in zip(rows, rows[1:]): bm.faces.new((p[0], q[0], q[1], p[1])) if p is not rows[0] else bm.faces.new((p[0], q[0], q[1]))
    m._take(bm, "Tint" if i % 2 else "#ffffff")
m.box("#a8672f", (0, 0, -2.4), (2, 2, 1.6), .15, 2)
for a in (-1, 1):
    for b in (-1, 1): m.cyl("#6b4a2c", (.9 * a, .9 * b, -.6), .06, 2.4, n=5)
done(m, "Balloon", sharp=80)

# ---------- mountains: faceted peaks with snow caps, green foothills in front ----------
m = Model(); rnd = random.Random(12)
def peak(x, y, H, R, rock, snow):
    n = 9; bm = bmesh.new(); tip = Vector((rnd.uniform(-.06, .06) * R, 0, H)); rings = []
    for k, z in ((1, 0), (.62, .36), (.36, .62)):           # foot, shoulder, snow line
        rings.append([Vector((R * k * rnd.uniform(.88, 1.12) * math.cos(a), R * k * rnd.uniform(.88, 1.12) * math.sin(a), H * (z + (rnd.uniform(-.05, .05) if z else 0))))
                      for a in (math.tau * i / n for i in range(n))])
    spin = rnd.uniform(0, 1)
    def shell(rows, top, mat):
        bm = bmesh.new(); vs = [[bm.verts.new(v) for v in r] for r in rows]
        for p, q in zip(vs, vs[1:]):
            for i in range(n): bm.faces.new((p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]))
        t = bm.verts.new(top)
        for i in range(n): bm.faces.new((vs[-1][i], vs[-1][(i + 1) % n], t))
        m._take(bm, mat, (x, y, -3), (0, 0, spin))
    shell(rings, tip, rock)
    if snow:
        jag = [v * 1.0 + Vector((v.x * .07, v.y * .07, (-.10 if i % 2 else .05) * H)) for i, v in enumerate(rings[2])]
        for i, v in enumerate(jag):                         # follow the slope where the cap hangs lower
            if i % 2: v.x *= 1.3; v.y *= 1.3
        shell([jag], tip + Vector((0, 0, H * .025)), "#ffffff")
for i in range(15):                                          # far range
    a = math.pi * (-.06 + 1.12 * i / 14); d = 760 + rnd.uniform(-30, 60)
    peak(d * math.cos(a), d * math.sin(a), rnd.uniform(235, 340), rnd.uniform(150, 195), rnd.choice(("#7f8fd6", "#8a9fe0", "#7584cc")), True)
for i in range(17):                                          # nearer range
    a = math.pi * (-.1 + 1.2 * i / 16); d = 590 + rnd.uniform(-30, 30)
    peak(d * math.cos(a), d * math.sin(a), rnd.uniform(105, 165), rnd.uniform(110, 150), rnd.choice(("#4fb56a", "#5cc46a", "#45a866")), False)
for i in range(26):
    a = math.pi * (-.1 + 1.2 * i / 25); m.ball(rnd.choice(("#7bd24e", "#69c648")), (500 * math.cos(a), 500 * math.sin(a), -22), rnd.uniform(55, 80), (1.3, 1, .9), sub=3)
done(m, "Mountains", sharp=12)

# ---------- money and the Huss story ----------
NOTE, NOTE2, INK = "#4fbf5f", "#c9f2c0", "#1f7a38"
def curl(w, a, t, n=8):
    top = [(-w / 2 + w * i / n, a * math.cos(math.pi * (i / n - .5) * 1.6)) for i in range(n + 1)]
    return top + [(x, z - t) for x, z in reversed(top)]
m = Model()                                             # a banknote lying flat, gently curled
m.prism(NOTE, curl(2.4, .22, .05), 1.15, bevel=0); m.prism(NOTE2, curl(2.1, .22, .075), .85, (0, 0, .0125), bevel=0)
for z, r in ((.235, 0), (.155, math.pi)):
    m.cyl(NOTE, (0, 0, z), .33, .03, n=20); m.text(INK, "$", (0, 0, z + (.02 if not r else -.02)), .62, .008, rot=(-math.pi / 2 + r, 0, 0))
done(m, "Bill")
m = Model(); m.cyl("Gold", (0, 0, 0), .6, .16, "y", n=28, bevel=.04); m.torus("Gold", (0, 0, 0), .5, .07, 28, 8, rot=(math.pi / 2, 0, 0)); m.text("#a86c08", "$", (0, -.1, 0), .8, .02); done(m, "Coin")
def bundle(m, c, yaw, tilt=0):
    m.xf = Matrix.Translation(c) @ Matrix.Rotation(yaw, 4, "Z") @ Matrix.Rotation(tilt, 4, "X")
    m.box(NOTE, (0, 0, .25), (1.9, .95, .5), .04, 1); m.box("#fffaf0", (0, 0, .25), (.5, .99, .54), .02, 1); m.cyl(NOTE2, (0, 0, .51), .2, .05, n=12)
    for z in (.12, .25, .38): m.box(INK, (0, 0, z), (1.92, .97, .025), 0)
    m.xf = Matrix()
def pile(name, R, H, seed):
    m, rnd = Model(), random.Random(seed); layers = round(H / .5)
    for k in range(layers):
        r = R * (1 - k / layers) ** .8
        for i in range(max(1, round(r * r * .9))):
            a = i * 2.39996 + k; d = r * math.sqrt((i + .5) / max(1, round(r * r * .9)))
            if k and d < r - 2.4: continue                # the middle is never seen
            bundle(m, (d * math.cos(a), d * math.sin(a), k * .5), rnd.uniform(0, 3), rnd.uniform(-.12, .12))
    for i in range(round(R * 9)):
        a, d = rnd.uniform(0, math.tau), R * rnd.uniform(.75, 1.35)
        m.cyl("Gold", (d * math.cos(a), d * math.sin(a), .07), .34, .12, n=16, bevel=.02, rot=(rnd.uniform(-.2, .2), rnd.uniform(-.2, .2), 0))
    done(m, name)
pile("CashPile", 4.2, 3.0, 3); pile("CashHeap", 2.2, 1.5, 5)
m = Model()                                             # leather-look podium with a microphone
m.box("#8a4f2a", (0, 0, 1.45), (2.9, 1.6, 2.9), .1, 2); m.box("#a8653a", (0, -.1, 3.0), (3.4, 2.1, .3), .08, 2, rot=(.16, 0, 0)); m.box("#a8653a", (0, 0, .15), (3.3, 2.0, .3), .06, 2)
m.cyl("Gold", (0, -.84, 1.65), .85, .12, "y", n=32, bevel=.04); m.text("#8a4f2a", "$", (0, -.92, 1.65), 1.15, .03)
m.cyl("Steel", (.5, -.2, 3.5), .05, .9, rot=(.3, 0, 0)); m.ball("#23263a", (.5, -.34, 3.98), .2, sub=3)
done(m, "Podium")
m = Model(); rnd = random.Random(4)                     # a pizza as big as a house, standing up and facing -Y
m.cyl("#d48a3e", (0, 0, 9), 9, 1.1, "y", n=64, bevel=.3, seg=3); m.torus("#e3a255", (0, -.35, 9), 8.5, .78, 72, 12, rot=(math.pi / 2, 0, 0))
m.cyl("#d23a24", (0, -.5, 9), 8.0, .5, "y", n=64); m.cyl("#ffd055", (0, -.62, 9), 7.6, .5, "y", n=48)
spots = []
while len(spots) < 15:
    a, d = rnd.uniform(0, math.tau), 6.3 * math.sqrt(rnd.random()); q = (d * math.cos(a), d * math.sin(a))
    if all(math.dist(q, s) > 2.55 for s in spots): spots.append(q)
for x, z in spots: m.cyl("#c93426", (x, -.95, 9 + z), 1.08, .28, "y", n=28, bevel=.08); m.cyl("#dd4a36", (x, -1.06, 9 + z), .82, .14, "y", n=24)
for i in range(26):
    a, d = rnd.uniform(0, math.tau), 7.1 * math.sqrt(rnd.random()); m.box("#3f9e3c", (d * math.cos(a), -.95, 9 + d * math.sin(a)), (.75, .16, .3), .06, 1, rot=(0, rnd.uniform(0, 3), 0))
for i in range(22):
    a, d = rnd.uniform(0, math.tau), 7.2 * math.sqrt(rnd.random()); m.ball("#ffe28a", (d * math.cos(a), -.85, 9 + d * math.sin(a)), .5, (1.3, .25, .8), sub=2)
done(m, "GiantPizza")
m = Model(); tri = [(-.62, 0), (.62, 0), (0, -1.75)]     # one slice, point down
m.prism("#e0a05a", tri, .2, bevel=.04); m.prism("#ffcf4a", [(x * .9, z * .92 - .04) for x, z in tri], .12, (0, -.07, 0), bevel=.03); m.cyl("#d48a3e", (0, 0, .04), .17, 1.4, "x", bevel=.06)
for x, z in ((-.2, -.35), (.24, -.55), (-.03, -.95)): m.cyl("#c93426", (x, -.14, z), .17, .07, "y", n=16)
done(m, "Slice")
m = Model(); ST, CO = "#f3ead8", "#fffaf0"               # the bank
m.box(ST, (0, 4, 6.5), (24, 10, 11), .15, 2); m.box("#d8ccb4", (0, 2, .45), (27, 16, .9), .1, 1); m.box("#e4d9c4", (0, 2.5, 1.1), (25.5, 14, .7), .1, 1)
for x in (-10, -6, 6, 10):
    m.cyl(CO, (x, -2.6, 6.2), .95, 9.6, r2=.8, n=24); m.box(CO, (x, -2.6, 1.75), (2.4, 2.4, .6), .1, 1); m.box(CO, (x, -2.6, 11.1), (2.4, 2.4, .6), .1, 1)
m.box(CO, (0, 1.5, 12.2), (26, 11, 1.7), .12, 2); m.prism(ST, [(-13.5, 13), (13.5, 13), (0, 18.5)], 10.5, (0, 1.5, 0), bevel=.15)
m.box("#23406e", (0, -4.0, 12.25), (11, .3, 1.5), .08, 1)
m.text("Gold", "BANK", (0, -4.2, 12.25), 1.7, .12); m.cyl("Gold", (0, -3.9, 15.2), 1.4, .3, "y", n=32, bevel=.06); m.text("#8a5a10", "$", (0, -4.1, 15.2), 2.0, .05)
m.box("#23406e", (0, -1.1, 4.9), (5.6, .5, 7), .1, 1); m.cyl("Gold", (0, -1.4, 5.2), 2.2, .5, "y", n=40, bevel=.1); m.cyl("Steel", (0, -1.6, 5.2), 1.7, .5, "y", n=40, bevel=.1); m.torus("Gold", (0, -2.0, 5.2), .8, .12, 28, 8, rot=(math.pi / 2, 0, 0))
for a in range(3): m.cyl("Gold", (0, -2.0, 5.2), .09, 2.1, "x", rot=(0, a * math.pi / 3, 0))
for x in (-8, 8): window(m, x, 6.3, 2.4, 4.6, -1.05)
done(m, "Bank")

# ---------- the hammer story ----------
m = Model(); IR, IR2 = "#3d4661", "#586386"              # an anvil as big as a car
m.box("#8d8a94", (0, 0, .25), (13, 9, .5), .14, 2); m.box("#a7a4ae", (0, 0, .62), (11.6, 7.6, .3), .1, 2)
m.prism(IR, [(-3.6, .7), (3.6, .7), (3.3, 1.35), (1.9, 1.8), (1.9, 2.3), (3.9, 2.75), (3.9, 3.9), (-3.9, 3.9), (-3.9, 2.75), (-1.9, 2.3), (-1.9, 1.8), (-3.3, 1.35)], 4.4, bevel=.16)
m.box(IR2, (0, 0, 3.95), (7.9, 4.5, .28), .1, 2); m.cyl(IR, (5.35, 0, 3.35), 1.0, 3.2, "x", r2=.12, n=24, bevel=.05, rot=(0, -.06, 0)); m.box(IR2, (-4.5, 0, 3.55), (1.5, 2.6, .9), .1, 2)
for x in (-2.9, 2.9):
    for y in (-2.24, 2.24): m.cyl("Gold", (x, y, 3.35), .3, .14, "y", n=16, bevel=.04)
m.prism("Gold", [(-.95, 3.35), (0, 3.75), (.95, 3.35), (0, 2.75)], .2, (0, -2.24, 0), bevel=.05); m.torus("Gold", (0, 0, 4.1), .62, .13, 28, 8)
done(m, "Anvil")
m = Model()
for i, (w, h) in enumerate(((7, .9), (5.4, 1.8))): m.box(("#a7a4ae", "#b9b6c0")[i], (0, -.9 * i, h / 2), (w, 4.4 - 1.5 * i, h), .1, 2)
done(m, "Step")
WD, WD2 = "#8a5a34", "#6b4226"                           # hammers: origin at the grip, head up
def grip(m, c=WD, top=1.9, r=.17, band="Gold"):
    m.cyl(c, (0, 0, (top - .75) / 2), r, top + .75, n=14, bevel=.03); m.ball(band, (0, 0, -.82), r * 1.5, sub=2)
    for z in (-.4, -.1, .2): m.torus(WD2, (0, 0, z), r, .05, 14, 6)
def head(m, c, w, h, z, cap=None, rim="Gold", n=8):
    m.cyl(c, (0, 0, z), h, w, "x", n=n, bevel=.08, rot=(math.pi / n, 0, 0))
    for s in (-1, 1): m.cyl(cap or c, (s * w / 2, 0, z), h * 1.16, .34, "x", n=n, bevel=.07, rot=(math.pi / n, 0, 0))
    m.cyl(rim, (0, 0, z), h * 1.1, .3, "x", n=n, bevel=.05, rot=(math.pi / n, 0, 0))
m = Model(); grip(m, band="#8b91a0"); done(m, "Handle")
m = Model(); grip(m, "#2b6fd6", band="#dff6ff"); m.ball("#1f8df0", (0, 0, 2.4), .78, (1.5, 1, 1), sub=3); m.ball("Glow#39c0ff", (0, 0, 2.4), .6, (1.9, 1.1, 1.1), sub=3)
for s in (-1, 1):
    m.torus("#dff6ff", (s * 1.12, 0, 2.4), .5, .13, 24, 8, rot=(0, math.pi / 2, 0)); m.ball("#2aa4ff", (s * 1.25, 0, 2.4), .46, sub=3)
    for i in range(4): m.ball("#f4fdff", (s * (.9 + .16 * i), .1, 3.05 + .13 * (i % 2)), .24 - .03 * i, sub=2)
done(m, "HamWater", sharp=70)
m = Model(); grip(m, "#7a2c1c"); head(m, "#4a4250", 2.0, .58, 2.35, "Glow#ff7a1a")
for i in range(9):
    x = -1.0 + .25 * i; h = (.8, 1.3, 1.0, 1.7, 2.0, 1.6, 1.1, 1.3, .7)[i]; m.cyl(("Glow#ff6a10", "Glow#ffc02e")[i % 2], (x, (.18, -.18)[i % 2], 2.8 + h / 2), .3, h, r2=.01, n=7, rot=(0, .12 * (i - 4) / 2, 0))
done(m, "HamFire")
m = Model(); rnd = random.Random(2); grip(m, "#2f232c", band="Glow#ff7418"); m.box("Glow#ff7418", (0, 0, 2.4), (2.3, 1.15, 1.15), .1, 1)
for i in range(4):
    for j in range(2):
        for k in range(2): m.box(rnd.choice(("#3b2c36", "#4b3640", "#2f232c")), (-.93 + .62 * i, -.33 + .66 * j, 2.07 + .66 * k), (.55, .6, .6), .08, 1, rot=[rnd.uniform(-.1, .1) for _ in range(3)])
for i in range(5): m.cyl("Glow#ff7a1a", (-.9 + .45 * i, -.6, 1.85 - .1 * (i % 3)), .1, .5 + .2 * (i % 2), r2=.03, n=8)
done(m, "HamLava")
m = Model(); m.cyl("#ffd02e", (0, 0, .6), .2, 2.6, n=16, bevel=.06); m.ball("#ff4f8b", (0, 0, -.75), .32, sub=3)     # squeaky toy
for i in range(7): m.cyl(("#ff4b3e", "#ffd02e")[i % 2], (-.72 + .24 * i, 0, 2.3), (.72, .6)[i % 2], .24, "x", n=24, bevel=.08)
for s in (-1, 1): m.cyl("#ff4b3e", (s * 1.05, 0, 2.3), .85, .4, "x", n=28, bevel=.14, seg=3)
for x in (-.25, .25): m.ball("#1d1a22", (x, -.72, 2.42), .1, sub=2)
done(m, "HamToy", sharp=60)
m = Model(); m.cyl("#b98250", (0, 0, .15), .1, 1.1, n=10, bevel=.02); m.cyl("#cf9a62", (0, 0, .78), .24, .74, "x", n=12, bevel=.04)
for s in (-1, 1): m.cyl("#a8703f", (s * .37, 0, .78), .255, .08, "x", n=12, bevel=.02)
m.box("#8a5a34", (.12, -.235, .8), (.2, .02, .03), 0, rot=(0, .6, 0)); done(m, "HamWood")
m = Model(); grip(m, "#fff6dc", 2.2, .2); m.ball("Glow#7be8ff", (0, 0, -1.0), .26, sub=1)
for z in (-.55, .5, 1.5): m.torus("Gold", (0, 0, z), .24, .08, 18, 8)
head(m, "Gold", 2.7, .82, 2.95, "#ffe07a", "#fff6dc")
for s in (-1, 1):
    m.cyl("Glow#ffd23a", (s * 1.56, 0, 2.95), .55, .1, "x", n=8, rot=(math.pi / 8, 0, 0))
    for k in range(3): m.prism("#fff6dc", [(0, 0), (.95 - .2 * k, .75 - .1 * k), (.25, .2)], .14, (s * .2, .1, 3.6 - .28 * k), rot=(0, 0, 0 if s > 0 else math.pi), bevel=.03)
for y in (-.86, .86): m.ball("Glow#7be8ff", (0, y, 2.95), .36, (1, .5, 1), sub=1)
for i in range(5): m.cyl("Gold", (-.5 + .25 * i, 0, 3.95 + (.0, .18, .4, .18, 0)[i]), .13, .6, r2=.02, n=6)
done(m, "HamGold")
def bighand(name, curl):                                 # a blacksmith's glove the size of a house
    m = Model(); G, G2, GL = "#4a3566", "#5f4682", "Glow#b45cff"
    m.cyl(G2, (0, 0, 2.2), 1.9, 5, n=20, bevel=.2); m.torus("Gold", (0, 0, 4.4), 2.05, .3, 32, 10); m.torus(GL, (0, 0, 3.7), 1.95, .12, 32, 8)
    m.box(G, (0, 0, 6.6), (4.4, 1.9, 3.9), .5, 4); m.cyl("Gold", (0, .96, 6.7), 1.1, .3, "y", n=28, bevel=.08); m.cyl(GL, (0, 1.06, 6.7), .7, .3, "y", n=6)
    for i in range(4):
        x, L = -1.65 + 1.1 * i, (1.35, 1.6, 1.5, 1.2)[i]; p, a = Vector((x, 0, 8.4)), curl * .25 + .06 * i
        for k in range(3):
            d = Vector((0, -math.sin(a), math.cos(a))); c = p + d * L * .5
            m.box((G2, G, G2)[k], c, (.98, 1.05 - .1 * k, L + .25), .26, 3, rot=(a, 0, 0)); p += d * L; a += curl
            if k < 2: m.box("Gold", p - d * .05, (1.06, 1.1 - .1 * k, .2), .06, 1, rot=(a - curl / 2, 0, 0))
    for k, (x, z, a) in enumerate(((2.5, 6.2, .85), (3.35, 7.35, .35))): m.box((G2, G)[k], (x - .5 * curl * k, -.9 * curl * (k + .4) * .7, z), (1.1, 1.1, 1.9), .28, 3, rot=(.5 * curl, a, 0))
    done(m, name)
bighand("HandOpen", .22); bighand("HandGrab", .95)
m = Model(); rnd = random.Random(6); rings = 9; seg = 26     # the volcano behind the town
def vp(i, j):
    a = math.tau * j / seg; k = i / rings; r = 120 * (1 - k) ** 1.35 + 21
    rr = random.Random(i * 97 + j % seg); return Vector((math.cos(a) * r * (1 + rr.uniform(-.09, .09)), math.sin(a) * r * (1 + rr.uniform(-.09, .09)), 150 * k + rr.uniform(-4, 4) * (0 < i < rings)))
for band in range(3):
    bm = bmesh.new()
    for i in range(rings):
        if min(2, i // 3) != band: continue
        for j in range(seg):
            q = [bm.verts.new(vp(*v)) for v in ((i, j), (i, (j + 1) % seg), (i + 1, (j + 1) % seg), (i + 1, j))]
            bm.faces.new(q[:3]); bm.faces.new((q[0], q[2], q[3]))
    m._take(bm, ("#57486a", "#4b3c58", "#3d2f45")[band])
m.cyl("Glow#ff7419", (0, 0, 144), 20, 3, n=26)
for a0, L in ((-1.75, 7), (-1.2, 5), (-2.25, 4), (-.5, 5), (-2.8, 6)):          # streams running down
    pts = []
    for i in range(rings, rings - L, -1):
        for f in (0, .5):
            k = (i - f) / rings; r = 120 * (1 - k) ** 1.35 + 22.5; a = a0 + .07 * math.sin(i * 2.1 + f * 3 + a0); pts.append(Vector((math.cos(a) * r, math.sin(a) * r, 150 * k)))
    for p, q in zip(pts, pts[1:]):
        d = q - p; e = d.to_track_quat("Z", "Y").to_euler(); m.cyl("Glow#ff7419", (p + q) / 2, 4.6, d.length * 1.15, n=8, rot=e)
done(m, "Volcano", sharp=15)

(ROOT / "out").mkdir(exist_ok=True)
tot = 0
for i, (n, o) in enumerate(out.items()):
    t = sum(len(p.vertices) - 2 for p in o.data.polygons); tot += t; print("KIT", n, t)
export(GLB / "town.glb")
for i, o in enumerate(o for n, o in out.items() if n != "Mountains"): o.location = ((i % 8) * 45, (i // 8) * 50, 0)   # lay out for browsing
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "out/town-kit.blend"))
