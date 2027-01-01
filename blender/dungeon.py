"""Everything for the dungeon short: three dungeon rooms, monsters, the things the
hero bonks, and the hammer as it grows. Named objects in web/models/dungeon.glb."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
from mathutils import Vector
from kit import Model, reset, export, GLB
reset()
out = {}
def done(m, name, **k): out[name] = m.finish(name, **k)
PI = math.pi

# ---- rooms: wall 12 wide and 26 high, pillar, arch over the hall; one set per floor ----
THEMES = {"Water": (("#2f7f8f", "#3a93a0", "#276d80"), "#1f5a6b", "#8fe8ff", "Glow#39e0ff"),
          "Fire": (("#4a3440", "#5a3e48", "#3d2b36"), "#2b1e28", "#8a5a4a", "Glow#ff8a1f"),
          "Ice": (("#9fd0f0", "#b8e0f8", "#86bfe6"), "#5f9fd0", "#f2fbff", "Glow#9fefff"),
          "Cave": (("#6a6480", "#77708e", "#5c5672"), "#3d3850", "#9a94b0", "Glow#b45cff")}
for name, (bricks, mortar, trim, glow) in THEMES.items():
    rnd = random.Random(name)
    m = Model(); m.box(mortar, (0, .55, 13), (12, .9, 26), .02, 1)
    for j in range(9):
        x = -6 - (j % 2) * 1.5
        while x < 6:
            w = rnd.choice((2.4, 3, 3.6)); a, b = max(-6, x), min(6, x + w); x += w
            if b - a > .3: m.box(rnd.choice(bricks), ((a + b) / 2, 0, 1.45 + 2.9 * j), (b - a - .14, 1.1 + rnd.uniform(0, .5), 2.74), .22, 2)
    m.box(trim, (0, -.25, .6), (12, 1.6, 1.2), .2, 2); done(m, "Wall" + name)
    m = Model(); m.box(trim, (0, 0, .9), (4.4, 4.4, 1.8), .3, 2); m.box(trim, (0, 0, 22.5), (4.4, 4.4, 1.6), .3, 2)
    for j in range(7): m.cyl(bricks[j % 3], (0, 0, 3.2 + 2.85 * j), 1.6 + .08 * (j % 2), 2.75, n=10, bevel=.2)
    for y in (-1,):
        m.cyl("#4a4250", (0, -2.0, 8.6), .14, 1.6, "y", n=8); m.cyl("Gold", (0, -2.9, 8.9), .75, .9, n=10, r2=1.05, bevel=.08)
        for i in range(5): m.cyl(glow, (.3 * math.cos(i * 1.26), -2.9 + .3 * math.sin(i * 1.26), 10 + .3 * (i % 2)), .42, 1.7, r2=.02, n=7)
    done(m, "Pillar" + name)
    m = Model(); n = 11
    for i in range(n):
        a = PI * (i + .5) / n; m.box(bricks[i % 3], (math.cos(a) * 15.2, 0, math.sin(a) * 9 + 21), (4.75, 2.4, 3.0), .25, 2, rot=(0, PI / 2 - a, 0))
    done(m, "Arch" + name)
m = Model(); rnd = random.Random(4)
for i in range(7): m.cyl(("#dff4ff", "#a8dcf8", "#c4eaff")[i % 3], (-2.4 + .8 * i, rnd.uniform(-.5, .5), -1.0 - rnd.random()), .42, 2.4 + 2.6 * rnd.random(), r2=.02, n=7, rot=(PI, 0, 0))
done(m, "Icicles", sharp=30)
m = Model(); rnd = random.Random(9)
for i, (x, h, t) in enumerate(((0, 5.4, 0), (1.1, 3.8, .35), (-1.1, 4.2, -.3), (.5, 2.6, .6), (-.6, 2.3, -.65))):
    m.cyl(("Glow#8fe6ff", "#a8dcf8", "#dff4ff")[i % 3], (x, .3 * (i % 2), h / 2 - .3), .75, h, r2=.5, n=6, rot=(0, t, 0)); m.cyl(("Glow#8fe6ff", "#a8dcf8", "#dff4ff")[i % 3], (x + math.sin(t) * (h / 2 + .45), .3 * (i % 2), h / 2 - .3 + math.cos(t) * (h / 2 + .45)), .5, .9, r2=.02, n=6, rot=(0, t, 0))
done(m, "Crystal", sharp=20)
m = Model(); rnd = random.Random(3)                          # jagged ice around something frozen; drawn see-through
for i in range(9): m.cyl("#bfeaff", (rnd.uniform(-.7, .7), rnd.uniform(-.5, .5), rnd.uniform(.2, 1.1)), rnd.uniform(.5, .8), rnd.uniform(1.4, 2.6), r2=.15, n=6, rot=(rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), i))
done(m, "IceBlock", sharp=20)

# ---- dungeon gate in town ----
m = Model(); rnd = random.Random(5)
for i in range(46):
    a = PI * i / 45; r = rnd.uniform(10.5, 13.5); m.ball(rnd.choice(("#4d4662", "#5b5372", "#423b56")), (math.cos(a) * r, rnd.uniform(1.0, 4), max(.5, math.sin(a) * r * 1.35)), rnd.uniform(2.6, 3.8), (1, .8, 1), sub=1, noise=.14, seed=i)
m.box("#07060e", (0, 2.6, 8), (13, .4, 17), 0)
for s in (-1, 1):
    for j in range(5): m.box(("#77708e", "#6a6480")[j % 2], (s * 7, 0, 1.5 + 2.7 * j), (2.8, 3.2, 2.6), .25, 2)
    m.cyl("#4a4250", (s * 7, -1.9, 8.2), .16, 1.2, "y", n=8); m.cyl("Gold", (s * 7, -2.6, 8.4), .7, .8, r2=1, n=10, bevel=.08)
    for i in range(4): m.cyl("Glow#b45cff", (s * 7 + .3 * math.cos(i * 1.6), -2.6 + .3 * math.sin(i * 1.6), 9.5), .42, 1.8, r2=.02, n=7)
for i in range(7):
    a = PI * (i + .5) / 7; m.box(("#77708e", "#6a6480")[i % 2], (math.cos(a) * 7, 0, 13.6 + math.sin(a) * 5), (2.8, 3.2, 3.4), .25, 2, rot=(0, PI / 2 - a, 0))
m.box("#2a2338", (0, -2.0, 19.3), (13.6, .6, 3.0), .2, 2); m.text("Glow#c77bff", "DUNGEON", (0, -2.35, 19.25), 2.3, .12)
for s in (-1, 1): m.cyl("#efe6d2", (s * 6.6, -1.6, 22.2), .8, 4.6, r2=.05, n=10, rot=(0, s * .5, 0))
done(m, "Gate", sharp=30)
m = Model()
for i in range(7): m.box("#4a4a5c", (-4.8 + 1.6 * i, 0, 8.2), (.5, .5, 16.4), .08, 1); m.cyl("#9aa0b4", (-4.8 + 1.6 * i, 0, -.4), .4, 1.2, r2=.02, n=6, rot=(PI, 0, 0))
for z in (2.2, 6.2, 10.2, 14.2): m.box("#5c5c72", (0, 0, z), (11, .62, .55), .08, 1)
done(m, "Bars")

# ---- monsters (props, moved and squashed from the shot) ----
def eyes(m, y, z, s, gap, brow, glow=None):
    for x in (-1, 1):
        m.ball("#ffffff", (x * gap, y, z), s, (1, .5, 1.15), sub=3); m.ball(glow or "#15131c", (x * gap * .86, y - s * .42, z - s * .05), s * .5, (1, .5, 1.2), sub=2)
        m.box(brow, (x * gap, y - s * .35, z + s * 1.05), (s * 2.1, s * .5, s * .5), s * .12, 2, rot=(0, x * -.45, 0))
for name, c, c2 in (("Slime", "#2aa8f2", "#1a7fd0"), ("SlimeTeal", "#1fd0b8", "#129a90")):
    m = Model(); m.ball(c, (0, 0, 1.15), 1.5, (1, .95, .82), sub=4); m.cyl(c2, (0, 0, .16), 1.75, .34, n=28, bevel=.14, seg=3)
    for i, a in enumerate((.3, 1.6, 2.8, 4.1, 5.2)): m.ball(c2, (1.55 * math.cos(a), 1.5 * math.sin(a), .22), .42 + .1 * (i % 2), (1, 1, .6), sub=2)
    m.ball("#dff6ff", (-.62, -.7, 1.95), .24, (1.3, .6, .9), sub=2); m.ball("#dff6ff", (-.95, -.75, 1.6), .11, sub=2)
    eyes(m, -1.22, 1.42, .34, .5, c2); m.box("#123a5c", (0, -1.42, .8), (.9, .12, .34), .1, 2)
    for x in (-.24, .24): m.cyl("#ffffff", (x, -1.5, .86), .11, .28, r2=.01, n=6, rot=(PI, 0, 0))
    done(m, name, sharp=70)
m = Model(); m.cyl("Gold", (0, 0, .3), .8, .6, n=18, bevel=.05)
for i in range(6): a = i * PI / 3; m.cyl("Gold", (.68 * math.cos(a), .68 * math.sin(a), .85), .26, .7, r2=.02, n=6); m.ball(("#ff3b5c", "#39c0ff")[i % 2], (.8 * math.cos(a), .8 * math.sin(a), .32), .13, sub=2)
done(m, "Crown")
m = Model(); R, R2 = "#e8392b", "#b3231f"                    # fire imp
m.ball(R, (0, 0, 0), 1.25, (1, .92, 1), sub=4); m.ball("#ffb05a", (0, -.55, -.35), .85, (1, .8, .8), sub=3)
for x in (-1, 1):
    m.cyl("#ffe9c0", (x * .7, 0, 1.2), .26, 1.0, r2=.02, n=8, rot=(0, x * .5, 0)); m.cyl(R, (x * 1.25, 0, .45), .4, .9, r2=.02, n=6, rot=(0, x * 1.1, 0), sy=.5)
    m.ball(R2, (x * 1.15, -.5, -.5), .32, sub=2); m.ball(R2, (x * .5, -.1, -1.25), .34, (1, 1.3, .8), sub=2)
eyes(m, -1.0, .25, .34, .44, R2, "#ff8a1f"); m.box("#4a0f12", (0, -1.2, -.35), (1.0, .14, .36), .1, 2)
for i in range(4): m.cyl("#ffffff", (-.36 + .24 * i, -1.3, -.25), .1, .24, r2=.01, n=5, rot=(PI, 0, 0))
for i in range(5): m.cyl(("Glow#ff8a1f", "Glow#ffd23a")[i % 2], (-.4 + .2 * i, .1, 1.35 + .1 * (i % 2)), .24, .9, r2=.01, n=6, rot=(0, .15 * (i - 2), 0))
done(m, "Imp", sharp=60)
m = Model(); m.prism("#b3231f", [(0, 0), (1.0, 1.25), (2.5, 1.35), (2.1, .55), (1.75, -.1), (1.3, .15), (.95, -.5), (.55, -.15)], .14, bevel=.04)
m.cyl("#7a1518", (1.2, -.06, .95), .09, 2.6, r2=.03, n=6, rot=(0, 1.05, 0)); done(m, "ImpWing")

# ---- things to bonk ----
m = Model(); m.cyl("#4a3a24", (0, 0, .1), 17, .5, n=48, bevel=.15); m.cyl("#5f4a2c", (0, 0, .3), 15.6, .3, n=48); rnd = random.Random(8)
for i in range(16): a = rnd.random() * 6.28; r = rnd.uniform(5, 14); m.cyl(("#6f5836", "#54401f")[i % 2], (r * math.cos(a), r * math.sin(a), .46), rnd.uniform(.5, 1.5), .1, n=18)
for i in range(20):
    a = i * .314 + .1; r = 15 + rnd.uniform(-1, 1.6)
    if -2.3 < a - 2 * PI * (a > PI) < -.85: continue
    for k in range(3): h = rnd.uniform(2.5, 5); m.cyl("#5f9a34", (r * math.cos(a) + .5 * k, r * math.sin(a), h / 2), .1, h, n=6, rot=(0, rnd.uniform(-.15, .15), 0)); m.cyl("#7a4a24", (r * math.cos(a) + .5 * k, r * math.sin(a), h), .26, 1.1, n=8, bevel=.1)
for i in range(7): a = 2.2 + i * .9; r = 9 + 3 * rnd.random(); m.cyl("#5fc24a", (r * math.cos(a), r * math.sin(a), .55), 1.3, .14, n=18, bevel=.04); m.ball("#ff8fc8", (r * math.cos(a) + .4, r * math.sin(a), .85), .32 * (i % 2), (1, 1, .7), sub=2)
done(m, "Swamp")
m = Model(); rnd = random.Random(6)                          # the very top of a mountain
for j in range(6):
    r = 2.6 + 3.1 * j; z = -1.5 - 5.2 * j; m.cyl(("#f6fbff", "#eaf3ff", "#8d8fb0", "#7c7ea0", "#70729a", "#666890")[j], (0, 0, z), r + 3.4, 5.6, r2=r, n=9, rot=(0, 0, j * .5), bevel=.25)
    for i in range(8): a = i * .785 + j; m.ball(("#ffffff", "#8d8fb0")[j > 1], ((r + 1.4) * math.cos(a), (r + 1.4) * math.sin(a), z - 1), 1.3 + rnd.random(), (1, 1, .8), sub=1, noise=.1, seed=i + j)
m.cyl("#ffffff", (0, 0, 1.1), 2.9, .7, n=14, bevel=.25); done(m, "Peak", sharp=25)
m = Model(); rnd = random.Random(12); m.ball("Glow#a8935a", (0, 0, 0), 7, sub=5)  # sleepy moon
for i in range(20):
    v = Vector((rnd.uniform(-1, 1), rnd.uniform(-.9, .6), rnd.uniform(-1, 1))).normalized()
    if v.y < -.72 and abs(v.x) < .6: continue
    m.ball("Glow#857240", v * 6.75, rnd.uniform(.5, 1.3), sub=3)
for x in (-1, 1): m.torus("#5a4a2c", (x * 2.1, -6.35, 1.0), .85, .2, 24, 8, rot=(PI / 2, 0, 0), arc=.5) if False else m.box("#5a4a2c", (x * 2.1, -6.55, 1.0), (1.7, .5, .32), .12, 2, rot=(0, x * .12, 0)); m.ball("#ffab8a", (x * 3.4, -5.95, -.5), .8, (1, .4, .6), sub=2)
m.ball("#5a4a2c", (0, -6.75, -1.2), .62, (1, .5, 1.15), sub=3); done(m, "Moon", sharp=80)
m = Model()                                                  # horseshoe magnet
for i in range(13): a = PI * i / 12; m.box("#e8342b", (1.5 * math.cos(a), 0, 2.4 + 1.5 * math.sin(a)), (.9, 1.0, .52), .1, 2, rot=(0, PI / 2 - a, 0))
for x in (-1.5, 1.5): m.box("#e8342b", (x, 0, 1.75), (.9, 1, 1.4), .1, 2); m.box("#e9edf4", (x, 0, .6), (.94, 1.04, 1.0), .1, 2)
done(m, "Magnet")
m = Model(); G = "#3fae4a"; m.cyl(G, (0, 0, 2.6), 1.15, 5.2, n=14, bevel=.5, seg=4)
for s, z in ((-1, 2.4), (1, 3.1)): m.cyl(G, (s * 1.6, 0, z), .55, 1.5, "x", n=12, bevel=.2); m.cyl(G, (s * 2.25, 0, z + .8), .58, 2.2, n=12, bevel=.3, seg=3)
for i in range(40): a = i * 2.4; z = .5 + (i % 12) * .38; m.cyl("#fff6d0", (1.18 * math.cos(a), 1.18 * math.sin(a), z), .06, .5, r2=.005, n=5, rot=(0, PI / 2, a))
m.ball("#ff5fa8", (0, 0, 5.35), .6, (1, 1, .55), sub=2); eyes(m, -1.05, 3.3, .3, .42, "#2a7f38"); m.cyl("#c9733f", (0, 0, -.2), 1.7, 1.1, n=18, bevel=.1); done(m, "Cactus")
m = Model(); m.cyl("#8a5a34", (0, 0, 1.2), .25, 2.6, n=10); m.ball("#e8c98a", (0, 0, 3.0), 1.05, (1, .9, 1.25), sub=3); m.ball("#e8c98a", (0, 0, 4.7), .72, sub=3); m.cyl("#8a5a34", (0, 0, 3.4), .2, 4, "x", n=10, bevel=.04)
for r, c in ((.75, "#ffffff"), (.5, "#e8342b"), (.25, "#ffffff")): m.cyl(c, (0, -.9 - .08 * (1 - r), 3.0), r, .12, "y", n=20)
for x in (-.25, .25): m.box("#3a2a1c", (x, -.7, 4.8), (.24, .06, .07), 0, rot=(0, .78, 0)); m.box("#3a2a1c", (x, -.7, 4.8), (.24, .06, .07), 0, rot=(0, -.78, 0))
done(m, "Dummy")
m = Model(); m.box("#8a5a34", (0, 0, 1.0), (5.2, 9, 1.4), .2, 2); m.box("#8a5a34", (0, 4.5, 2.6), (5.4, .6, 4.6), .25, 2); m.box("#ffffff", (0, 0, 1.95), (4.8, 8.4, .8), .3, 3); m.box("#ffffff", (0, 3.2, 2.65), (3.4, 1.7, .8), .35, 3); m.box("#3f8be8", (0, -1.6, 2.35), (5.0, 5.6, .7), .3, 3); done(m, "Bed")

# ---- the hammer grows: stage by stage, then every power at once ----
def grip(m, c, top, r, band):
    m.cyl(c, (0, 0, (top - .75) / 2), r, top + .75, n=14, bevel=.03); m.ball(band, (0, 0, -.82), r * 1.5, sub=2)
    for z in (-.4, -.1, .2): m.torus("#5a3722", (0, 0, z), r, .05, 14, 6)
def head(m, c, c2, w, h, z):
    m.cyl(c, (0, 0, z), h, w, "x", n=12, bevel=.07)
    for s in (-1, 1): m.cyl(c2, (s * w / 2, 0, z), h * 1.12, .28, "x", n=12, bevel=.06)
def bolt(m, c, x, y, z, s, flip=1): m.prism(c, [(a * s * flip, b * s) for a, b in ((-.05, .5), (.28, .5), (.1, .12), (.32, .12), (-.14, -.55), (-.02, -.06), (-.26, -.06))], .1, (x, y, z), bevel=.01)
def crescent(m, c, x, y, z, s):
    a = [(math.cos(t) * s, math.sin(t) * s) for t in [.9 + i * 4.5 / 14 for i in range(15)]]; b = [(.38 * s + math.cos(t) * s * .78, math.sin(t) * s * .78) for t in [5.1 - i * 3.95 / 12 for i in range(13)]]; m.prism(c, a + b, .2, (x, y, z), bevel=.02)
m = Model(); grip(m, "#a8703f", 1.5, .14, "Glow#ffe14a"); head(m, "#cf9a62", "#a8703f", 1.5, .48, 1.85)
for y, f in ((-.5, 1), (.5, -1)): bolt(m, "Glow#ffe14a", 0, y, 1.85, .8, f)
for s in (-1, 1): m.cyl("Glow#ffe14a", (s * .5, 0, 1.85), .5, .08, "x", n=12)
done(m, "HamP1")
m = Model(); grip(m, "#a8703f", 1.8, .16, "Glow#ffe14a"); head(m, "#cf9a62", "#8a5a34", 1.8, .56, 2.2)
for y, f in ((-.57, 1), (.57, -1)): bolt(m, "Glow#ffe14a", .42, y, 2.2, .8, f)
for i in range(7): x = -.95 + .2 * i; m.ball("#6b4a26", (x, 0, 2.62), .34, (1, 1.5, .6), sub=2); m.cyl("#6b4a26", (x, -.52, 2.3 - .09 * (i % 3)), .13, .7 + .2 * (i % 3), r2=.06, n=8)
crescent(m, "Glow#fff2b0", 0, 0, 3.3, .62); done(m, "HamP2")
m = Model(); grip(m, "#4a3a5c", 2.0, .18, "Glow#b45cff"); head(m, "#8a93a8", "#3a2f52", 2.1, .66, 2.55)
for y, f in ((-.67, 1), (.67, -1)): bolt(m, "Glow#ffe14a", 0, y, 2.55, 1.0, f)
for s in (-1, 1):
    m.cyl("Glow#b45cff", (s * .62, 0, 2.55), .7, .1, "x", n=12)
    for k in range(5): a = k * 1.257; m.cyl("#7be05a", (s * 1.35, .42 * math.cos(a), 2.55 + .42 * math.sin(a)), .12, .55, "x", r2=.01, n=6) if s > 0 else m.cyl("#7be05a", (s * 1.35, .42 * math.cos(a), 2.55 + .42 * math.sin(a)), .01, .55, "x", r2=.12, n=6)
crescent(m, "Glow#fff2b0", 0, 0, 3.75, .75); m.torus("Glow#7be8ff", (0, 0, 1.55), .5, .07, 24, 8, rot=(.3, .2, 0)); done(m, "HamP3")
m = Model(); grip(m, "#fff6dc", 2.3, .21, "Glow#ffd23a"); head(m, "Gold", "#2a2142", 2.9, .92, 3.1)
RAIN = ("Glow#39c0ff", "Glow#ff6a1f", "Glow#9fefff", "Glow#ffe14a", "Glow#b45cff", "Glow#7be05a")
for s in (-1, 1):
    m.cyl("Glow#ffd23a", (s * 1.58, 0, 3.1), .62, .12, "x", n=12)
    for k in range(6): a = k * PI / 3 + .26; m.ball(RAIN[k], (s * .78, .98 * math.cos(a), 3.1 + .98 * math.sin(a)), .24, sub=1)
    for k in range(3): m.prism("#fff6dc", [(0, 0), (1.25 - .25 * k, 1.0 - .12 * k), (.32, .22)], .14, (s * .3, .1, 3.85 - .3 * k), rot=(0, 0, 0 if s > 0 else PI), bevel=.03)
for y, f in ((-.97, 1), (.97, -1)): bolt(m, "Glow#ffffff", 0, y, 3.1, 1.3, f)
for z, c in ((-.5, RAIN[0]), (.5, RAIN[1]), (1.3, RAIN[4]), (1.8, RAIN[5])): m.torus(c, (0, 0, z), .26, .08, 18, 8)
crescent(m, "Glow#fff2b0", 0, 0, 4.75, .9); done(m, "HamAll")
for n, o in out.items(): print("KIT", n, sum(len(p.vertices) - 2 for p in o.data.polygons))
export(GLB / "dungeon.glb")
