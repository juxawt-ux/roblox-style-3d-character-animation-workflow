"""Props for the flood short: breakfast table, donut swim ring, clock tower
balcony. Named objects in web/models/flood.glb."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
from kit import Model, reset, export, GLB
reset()
out = {}
def done(m, name, **k): out[name] = m.finish(name, **k)
PI = math.pi

m = Model()                                             # breakfast table, top at 2.6
m.cyl("#c9803f", (0, 0, 2.45), 3.3, .35, n=48, bevel=.1, seg=3); m.cyl("#ffffff", (0, 0, 2.63), 2.9, .05, n=48)
m.cyl("#a8653a", (0, 0, 1.2), .4, 2.4, n=16); m.cyl("#a8653a", (0, 0, .15), 1.5, .3, n=24, bevel=.08)
m.cyl("#3f8be8", (.2, -1.3, 2.9), .55, .5, r2=.95, n=32, bevel=.04); m.cyl("#ffffff", (.2, -1.3, 3.13), .86, .06, n=32)
rnd = random.Random(2)
for i in range(16):
    a, d = rnd.uniform(0, math.tau), .7 * math.sqrt(rnd.random()); m.torus(["#ffb02e", "#ff6fb0", "#7be04a"][i % 3], (.2 + d * math.cos(a), -1.3 + d * math.sin(a), 3.2), .13, .055, 12, 6)
m.box("#e2392f", (-1.9, .2, 3.85), (1.5, .6, 2.4), .06, 2); m.box("#ffd23a", (-1.9, -.12, 3.9), (1.25, .06, 1.5), .03, 1); m.text("#1f7a38", "$", (-1.9, -.18, 3.9), 1.2, .05)
m.box("#ffffff", (2.0, .3, 3.5), (.95, .95, 1.75), .05, 2); m.box("#3f8be8", (2.0, .3, 3.3), (.98, .98, .6), .04, 1); m.prism("#ffffff", [(-.47, 0), (.47, 0), (0, .5)], .95, (2.0, .3, 4.37), bevel=.03)
m.cyl("#fff6e8", (1.5, -1.5, 2.72), .75, .1, n=32, bevel=.03)
for k in (0, 1): m.box("#d99a4e", (1.45 + .12 * k, -1.5 + .1 * k, 2.88 + .2 * k), (.85, .85, .18), .07, 2, rot=(0, 0, .3 * k))
done(m, "Breakfast")

m = Model()                                             # a donut big enough to swim in
m.torus("#e0a05a", (0, 0, 0), 2.35, 1.05, 48, 16); m.torus("#ff6fb0", (0, 0, .2), 2.35, .98, 48, 16)
rnd = random.Random(3)
for i in range(54):
    a, b = rnd.uniform(0, math.tau), rnd.uniform(-.9, .9); q = 2.35 + .97 * math.sin(b)
    m.box(["#ffffff", "#ffe14a", "#4fd1ff", "#7be04a"][i % 4], (q * math.cos(a), q * math.sin(a), .22 + .97 * math.cos(b)), (.14, .42, .14), .05, 1, rot=(0, 0, rnd.uniform(0, 3)))
done(m, "DonutRing")

m = Model()                                             # balcony in front of the clock; floor at 0, tower behind (+Y)
m.box("#efe7da", (0, 0, -.35), (13, 6.4, .7), .12, 2); m.box("#e7d3ae", (0, .3, -1.0), (11.5, 5.2, .7), .15, 2)
for x in (-4.4, 4.4): m.prism("#e7d3ae", [(-2.4, 0), (2.4, 0), (2.4, -3.6)], 1.1, (x, .6, -1.2), rot=(0, 0, PI / 2), bevel=.06)
for x in (-6.1, 6.1):
    m.box("#efe7da", (x, -2.7, 1.0), (.8, .8, 2.1), .1, 2); m.ball("Gold", (x, -2.7, 2.4), .48, sub=2); m.box("#efe7da", (x, .1, 1.75), (.35, 5.2, .3), .06, 1)
    for k in range(4): m.cyl("#ffffff", (x, -1.5 + 1.2 * k, .85), .16, 1.7, n=10)
done(m, "Balcony")
for n, o in out.items(): print("KIT", n, sum(len(p.vertices) - 2 for p in o.data.polygons))
export(GLB / "flood.glb")
