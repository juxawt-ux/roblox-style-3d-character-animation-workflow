"""The octopus town: a giant octopus in parts (head, arm, eye, lid, mouth), white island
houses with blue domes, and the props of the story. web/models/octo.glb.
Octopus: face at -Y (front), sea level at z = 0, head 168 wide and 50 high; the town stands on top."""
import math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy, bmesh
from mathutils import Matrix, Vector
from kit import Model, SPECIAL, reset, export, GLB
reset()
SPECIAL |= {"Hide": ("#ff6a4d", .35, 0), "Belly": ("#ffc3ae", .5, 0), "Blush": ("#ff7f92", .6, 0), "Sucker": ("#ffe3d2", .45, 0), "Iris2": ("#5ac0ff", .15, 0), "Bubble": ("#cfefff", .05, 0), "Iris": ("#1f6fd0", .15, 0)}
out = {}
def done(m, name, **k): out[name] = m.finish(name, **k)
PI, sin, cos = math.pi, math.sin, math.cos
RX, RY, TOP, BOT = 84, 92, 50, 36
def skin(a, r, top=True):
    """Point on the head. a: angle (face at -pi/2), r: 0 on the axis, 1 at the rim."""
    if top: z = TOP * max(0, 1 - r ** 6) ** .5; q = r
    else: z = -BOT * max(0, 1 - r ** 3.2) ** .5; q = r * (1 + .05 * cos(8 * a + PI) * sin(PI * r))
    q *= 1 + .012 * sin(5 * a + 1) * r
    return (RX * q * cos(a), RY * q * sin(a), z)
def sheet(m, mat, rows, flip=False):
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in r] for r in rows]
    for a, b in zip(R, R[1:]):
        for j in range(len(a) - 1):
            q = (a[j], b[j], b[j + 1], a[j + 1]); bm.faces.new(q[::-1] if flip else q)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001); m._take(bm, mat)
AN = [i / 144 * math.tau for i in range(145)]
RR = [i / 20 * .8 for i in range(21)] + [.8 + .2 * sin(i / 22 * PI / 2) for i in range(1, 23)]
m = Model()
sheet(m, "Hide", [[skin(a, r) for a in AN] for r in RR], flip=False); sheet(m, "Belly", [[skin(a, r, False) for a in AN] for r in RR], flip=True)
def at(a, z, out=0):                                    # skin point at height z
    r = (1 - (z / TOP) ** 2) ** (1 / 6); p = skin(a, r); return (p[0] * (1 + out / 88), p[1] * (1 + out / 88), z)
rnd = random.Random(5)
def warts(a, z, n, spread):                             # clusters of barnacles
    for k in range(n):
        p = at(a + rnd.uniform(-spread, spread), max(2, z + rnd.uniform(-60, 60) * spread)); r = rnd.uniform(1.0, 2.3); R = Vector((p[0] / RX ** 2, p[1] / RY ** 2, 0)).normalized().to_track_quat("Z", "Y").to_euler()
        m.cyl("#f3e6cd", p, r * 1.15, r * 1.7, r2=r * .6, n=10, bevel=.14, rot=R); d = Vector((p[0], p[1], 0)).normalized() * r * .8; m.ball("#7a4a58", (p[0] + d.x, p[1] + d.y, p[2]), r * .45, sub=2)
for a, z, n in ((-2.55, 12, 7), (-.55, 20, 6), (.4, 10, 8), (1.5, 16, 8), (2.5, 22, 7), (-2.9, 30, 5), (0, 32, 5)): warts(a, z, n, .09)
for i in range(64):                                     # soft bumps in the skin
    a = rnd.uniform(0, math.tau); z = rnd.uniform(4, 40)
    if abs((a + PI / 2 + PI) % math.tau - PI) < .62: continue
    m.ball("Hide", at(a, z, -1.2), rnd.uniform(2.0, 3.8), sub=3)
for a0, c in ((-2.45, "#2f9d5a"), (-.35, "#3fb86a"), (.9, "#2f9d5a"), (2.2, "#3fb86a"), (3.3, "#2f9d5a")):      # seaweed hanging from the town wall
    for k in range(7):
        a = a0 + .035 * k; n = rnd.randint(5, 10)
        for q in range(n): z = 43 - q * 3.1; p = at(a + .012 * sin(q * 1.3 + k), max(1, z), .9); m.ball(c, p, 1.35 * (1 - q / n * .5), (.75, .75, 1.7), sub=2)
for a0 in (-2.2, .15, 1.9):                             # a starfish and shells
    p = at(a0, 15, .8); R = Vector((p[0] / RX ** 2, p[1] / RY ** 2, 0)).normalized().to_track_quat("Z", "Y").to_matrix().to_4x4(); m.xf = Matrix.Translation(p) @ R
    for k in range(5): m.cyl("#ffc23a", (1.9 * cos(k * 1.2566), 1.9 * sin(k * 1.2566), .2), 1.15, 3.6, "x", r2=.25, n=10, bevel=.1, rot=(0, 0, k * 1.2566)); m.ball("#fff0b8", (1.6 * cos(k * 1.2566), 1.6 * sin(k * 1.2566), 1.3), .28, sub=1)
    m.ball("#ffc23a", (0, 0, .2), 1.5, (1, 1, .8), sub=3); m.xf = Matrix()
for x in (-1, 1): p = at(-PI / 2 + .53 * x, 11, -.9); m.ball("Blush", p, 6.5, (1, .3, .62), sub=4, rot=(0, 0, .5 * x))      # rosy cheeks
done(m, "OctoHead", sharp=70)
# arm: straight along +X, 150 long, suckers below; Three.js bends it
AL = 150; rad = lambda k: 15.5 * (1 - k) ** .86 + 1.5
m = Model(); rows_t, rows_b = [], []
for i in range(76):
    k = i / 75; r = rad(k) * (1 if k < .985 else max(.05, ((1 - k) / .015)) ** .5); up_, lo = [], []
    for j in range(15): a = -.35 + (PI + .7) * j / 14; up_.append((AL * k, r * cos(a), r * .94 * sin(a) * (1 + .035 * sin(k * 150))))
    for j in range(13): a = PI + .35 + (PI - .7) * j / 12; lo.append((AL * k, r * cos(a), r * .94 * max(-.62, sin(a))))
    rows_t.append(up_); rows_b.append(lo)
sheet(m, "Hide", rows_t, flip=True); sheet(m, "Belly", rows_b, flip=True)
k = .03
while k < .965:
    r = rad(k); s = r * .36
    for q in (-1, 1): y = q * r * .42; z = -r * .60; m.torus("Sucker", (AL * k + q * s * .35, y, z), s * .74, s * .36, 18, 8, squash=.95); m.cyl("#a83a58", (AL * k + q * s * .35, y, z - s * .06), s * .62, s * .3, n=16)
    k += max(.011, s * 2.35 / AL)
for i in range(30): k = rnd.uniform(.03, .7); a = rnd.uniform(.3, PI - .3); m.ball("Hide", (AL * k, rad(k) * .93 * cos(a), rad(k) * .9 * sin(a)), rad(k) * rnd.uniform(.1, .2), sub=2)
done(m, "OctoArm", sharp=70)
m = Model(); m.ball("#ffffff", (0, 0, 0), 7, sub=5); m.ball("Iris", (0, -2.0, 0), 5.35, sub=5); m.ball("Iris2", (0, -2.9, 0), 4.65, sub=5); m.ball("#14101f", (0, -3.75, 0), 4.0, (1, 1, 1), sub=5)      # eye, looks along -Y
m.ball("Glow#ffffff", (1.6, -6.7, 2.1), 1.5, (1, .5, 1.1), sub=3); m.ball("Glow#ffffff", (-1.5, -7.1, -1.7), .8, (1, .5, 1), sub=2); done(m, "OctoEye", sharp=80)
m = Model(); sheet(m, "Hide", [[(7.9 * cos(t) * sin(p), -7.9 * sin(t) * sin(p), 7.9 * cos(p)) for t in (j / 32 * math.tau for j in range(33))] for p in (i / 18 * (PI / 2 + .1) for i in range(19))], flip=True); m.torus("Hide", (0, 0, -.5), 7.75, .55, 40, 8); done(m, "OctoLid", sharp=80)
m = Model(); m.ball("Hide", (0, 1.6, 0), 8.6, (1, .95, 1), sub=5); m.torus("Hide", (0, -2.6, 0), 7.1, 1.25, 48, 12, rot=(PI / 2, 0, 0)); done(m, "OctoSocket", sharp=80)
# mouth, opened by scaling: lips, dark throat, tongue and little round teeth; radius 10
m = Model(); m.torus("Hide", (0, 0, 0), 10, 1.9, 56, 14, rot=(PI / 2, 0, 0)); [m.cyl(c, (0, y, 0), r, .9, "y", n=48) for c, y, r in (("#c2405f", .6, 10), ("#8e2547", .25, 8.6), ("#5a1230", -.05, 6.8), ("#2a0716", -.3, 4.8))]
m.ball("#ff8fa3", (0, -.9, -5.4), 5.4, (1.05, .42, .62), sub=4); m.cyl("#e0708a", (0, -3.1, -5), .2, 3.6, n=8)
for i in range(7): a = PI * (.16 + .68 * i / 6); m.box("#fffdf4", (8.7 * cos(a), -.9, 8.7 * sin(a)), (2.3, 1.5, 2.6), .5, 3, rot=(0, PI / 2 - a, 0))
done(m, "OctoMouth", sharp=70)
m = Model(); pts = [(-13 + 26 * i / 24, 0, 7 * ((i - 12) / 12) ** 2) for i in range(25)]                 # closed smile
for p, q in zip(pts, pts[1:]): d = Vector(q) - Vector(p); m.cyl("#8e2a3c", ((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2), .8, d.length + .5, "x", n=10, rot=(0, -math.atan2(d.z, d.x), 0))
for x in (-1, 1): m.ball("#8e2a3c", (13 * x, 0, 7), 1.25, sub=3)
done(m, "OctoSmile", sharp=80)
# glowing eye in the deep: 20 wide, looks up (+Z)
m = Model(); m.ball("Glow#ffb21a", (0, 0, 0), 10, (1, .78, .28), sub=5)
for i in range(44): a = i / 44 * math.tau; m.box("Glow#ffe66a" if i % 2 else "Glow#ff7a12", (5.6 * cos(a), 4.5 * sin(a), 1.9), (4.6, .42, 1.3), .1, 1, rot=(0, .14, math.atan2(4.5 * sin(a), 5.6 * cos(a))))
m.ball("#05070f", (0, 0, 2.05), 3.9, (1, 1, .35), sub=4); m.ball("Glow#ffffff", (-1.9, 1.7, 3.2), .85, (1, 1, .4), sub=2); done(m, "DeepEye")
m = Model(); m.ball("#0a1630", (0, 0, 0), 11.5, (1, .9, .42), sub=5); done(m, "DeepLid")

# ---------- island houses: front at -Y, 14 studs of white base below the floor ----------
WH, BL, SKY = "#fbf8f2", "#1f63d8", "#4fa6f2"
rnd = random.Random(11)
def win(m, x, z, y, w=1.7, h=2.3, c=BL, flowers=False):
    m.box("#e9e0cf", (x, y - .02, z), (w + .45, .24, h + .45), .05, 1); m.box("Glass", (x, y - .1, z), (w, .2, h), .03, 1); m.box(WH, (x, y - .2, z), (.12, .1, h), 0); m.box(WH, (x, y - .2, z), (w, .1, .12), 0)
    for k in (-1, 1): m.box(c, (x + k * (w * .5 + .62), y - .14, z), (.8, .16, h + .2), .04, 1); [m.box("#174fae" if c == BL else c, (x + k * (w * .5 + .62), y - .23, z - h * .36 + .36 * q * h / 2.3), (.6, .05, .12), 0) for q in range(6)]
    if flowers:
        m.box("#c9683f", (x, y - .5, z - h / 2 - .35), (w + .6, .7, .5), .08, 1); [m.ball(rnd.choice(("#ff3f93", "#ff6fb0", "#e8267c", "#3fa83f")), (x - w / 2 + w * i / 6, y - .55 - .2 * (i % 2), z - h / 2 + .05), .34, sub=1, noise=.12, seed=i) for i in range(7)]
def door(m, x, y, c=BL, z=0, w=2.4, h=3.7):
    arch = [(-w / 2, 0), (w / 2, 0), (w / 2, h - w / 2)] + [(w / 2 * cos(a), h - w / 2 + w / 2 * sin(a)) for a in (PI * i / 12 for i in range(1, 12))] + [(-w / 2, h - w / 2)]
    m.prism("#e9e0cf", [(p * 1.22, q * 1.07) for p, q in arch], .3, (x, y, z), bevel=.04, seg=1); m.prism(c, arch, .3, (x, y - .12, z), bevel=.03, seg=1); m.box("#174fae" if c == BL else "#a8552f", (x, y - .28, z + h * .45), (.1, .06, h * .8), 0); m.ball("Gold", (x + .6, y - .36, z + 1.7), .15, sub=2)
    for k in range(2): m.box("#e6dccb", (x, y - .7 - .6 * k, z - .2 - .28 * k), (w + 1.2 + .5 * k, 1.2, .4), .07, 1)
def block(m, c, s, mat=WH, par=True):                   # soft-edged cube with a low roof wall
    m.box(mat, c, s, .45, 4)
    if par:
        z = c[2] + s[2] / 2
        for k in (-1, 1): m.box(mat, (c[0] + k * (s[0] / 2 - .35), c[1], z + .3), (.7, s[1] - .1, 1.0), .25, 3); m.box(mat, (c[0], c[1] + k * (s[1] / 2 - .35), z + .3), (s[0] - .1, .7, 1.0), .25, 3)
        m.box("#e4d5bd", (c[0], c[1], z + .06), (s[0] - 1.2, s[1] - 1.2, .1), 0)
def dome(m, x, y, z, r, c=BL):
    m.cyl(WH, (x, y, z + .5), r * 1.12, 1.4, n=40, bevel=.2, seg=3); m.ball(c, (x, y, z + 1.1), r, (1, 1, .92), sub=4); m.cyl(WH, (x, y, z + 1.1 + r * .92), .3, .9, n=10, bevel=.05); m.ball("Gold", (x, y, z + 1.9 + r * .92), .32, sub=2)
def bloom(m, pts, r=.7, seed=0):
    q = random.Random(seed)
    for i, p in enumerate(pts): m.ball(q.choice(("#ff3f93", "#ff6fb0", "#f02a86", "#ff8fc4", "#3f9f45")), [a + q.uniform(-.35, .35) for a in p], r * q.uniform(.6, 1.1), sub=1, noise=.16, seed=i)
base = lambda m, w, d, c="#efe5d3": m.box(c, (0, 0, -7), (w + .9, d + .9, 14), .3, 2)
def urn(m, x, y, z=0): m.cyl("#c9683f", (x, y, z + .6), .42, 1.2, r2=.68, n=14, bevel=.08); m.ball("#3fa83f", (x, y, z + 1.6), .75, sub=2, noise=.14); bloom(m, [(x + .4 * cos(a), y - .3 + .4 * sin(a), z + 1.9) for a in (0, 1.5, 3, 4.5)], .3)

m = Model(); base(m, 12, 11); block(m, (0, 0, 4), (12, 11, 8)); dome(m, 0, .6, 8, 4.1); door(m, -2.9, -5.5); win(m, 2.9, 4.2, -5.5, flowers=True); [win(m, 0, 0, 0) for _ in ()]; urn(m, -5, -6.4); bloom(m, [(-5.2 + .25 * (i % 3), -5.8, 3 + .5 * i) for i in range(12)], .8, 1); done(m, "Isle1")
m = Model(); base(m, 13, 11); block(m, (0, .3, 3.9), (13, 10.4, 7.8)); block(m, (2.3, 1.6, 10.6), (8.2, 7.6, 6), SKY); door(m, 3.6, -4.9); win(m, -2.8, 4, -4.9); win(m, 2.3, 10.8, -2.2, c=WH); win(m, -2.8, 4, -4.9, flowers=True)
for x in (-5.6, -2.2): m.cyl("#a06a3c", (x, -3.9, 9.6), .16, 3.6, n=8)
for k in range(5): m.box("#a06a3c", (-3.9, -4.4 + 1.5 * k, 11.5), (4.8, .25, .25), .04, 1)
bloom(m, [(-5.6 + .55 * i, -4.3 + .8 * (i % 3), 11.8) for i in range(8)] + [(-5.9, -4.6, 11 - .6 * i) for i in range(6)], .75, 2); done(m, "Isle2")
m = Model(); base(m, 10.5, 11); block(m, (0, 0, 6.2), (10.5, 11, 12.4), WH, False); m.cyl(WH, (0, 0, 12.2), 5.2, 10.9, "y", n=48, bevel=.35, seg=3, sy=1); door(m, -2, -5.5, "#ef6a3a"); win(m, 2.6, 4, -5.5, c="#ef6a3a"); [win(m, x, 9.2, -5.5, 1.5, 2.2, "#ef6a3a", True) for x in (-2.4, 2.4)]; m.cyl(BL, (0, -5.55, 14.6), 1.05, .3, "y", n=28, bevel=.05); m.cyl("Glass", (0, -5.7, 14.6), .8, .2, "y", n=28); urn(m, 4.6, -6.3); done(m, "Isle3")
m = Model(); base(m, 12.5, 11); block(m, (0, .4, 4.2), (12.5, 10.2, 8.4), "#ffd9b8"); block(m, (-3, 1, 11), (6.4, 7, 5.4)); dome(m, -3, 1, 13.6, 2.5, "#ef6a3a"); door(m, 0, -4.7, "#1aa79c"); [win(m, x, 4.4, -4.7, c="#1aa79c", flowers=x > 0) for x in (-4, 4)]
for k in range(8): m.box(WH, (6.6, -4.6 + 1.1 * k, .5 + k * 1.0), (2.4, 1.3, 1.1 + .1 * k), .1, 2)
win(m, -3, 11, -2.5, c="#1aa79c"); done(m, "Isle4")
m = Model(); base(m, 11.5, 10.5); block(m, (-.8, .3, 4.1), (10, 10, 8.2), "#fff0c2"); m.cyl(WH, (4, -1.5, 7), 3.1, 14, n=40, bevel=.35, seg=3); m.cyl(BL, (4, -1.5, 15.9), 3.5, 4.2, r2=.1, n=40, bevel=.1); m.ball("Gold", (4, -1.5, 18.2), .4, sub=2); door(m, -2.9, -4.7); win(m, 4, 10.5, -4.55, 1.3, 2); win(m, 4, 4, -4.55, 1.3, 2); win(m, .3, 4.3, -4.7, 1.3); bloom(m, [(-5.6 + .2 * (i % 4), -4.9, 2 + .55 * i) for i in range(11)], .8, 5); done(m, "Isle5")
m = Model(); base(m, 13, 11); block(m, (0, .4, 5), (13, 10.2, 10), "#bfe3ff"); m.box("Glass", (1.4, -4.75, 3.1), (7.4, .3, 4), .05, 1); m.box(WH, (1.4, -4.7, 3.1), (8, .25, 4.6), .08, 1); door(m, -4.5, -4.7, "#e2392f")
for i in range(9): m.box("#ffffff" if i % 2 else "#e2392f", (-3.0 + 1.1 * i, -6.1, 6.1), (1.1, 3.1, .22), .05, 1, rot=(.42, 0, 0))
m.box("#e2392f", (0, -4.9, 8.5), (9.5, .5, 2.1), .15, 2); m.text("#ffffff", "BAKERY", (0, -5.2, 8.5), 1.7, .1); m.torus("#c98a45", (4.3, -1, 12.2), 1.5, .62, 32, 12, rot=(PI / 2, 0, 0)); [m.box("#d99a4e", (-.8 + 1.5 * i, -4.95, 2.1), (1.2, .5, .7), .2, 2) for i in range(4)]; done(m, "Isle6")
m = Model(); base(m, 15, 14); block(m, (0, 0, 5.5), (15, 14, 11)); dome(m, 0, 1, 11, 6.2); door(m, 0, -7, w=3.4, h=5.2); [win(m, x, 5, -7) for x in (-5, 5)]                    # chapel with a bell wall
m.box(WH, (0, -6.6, 13.6), (8.4, 1.5, 5), .3, 3); m.box(WH, (0, -6.6, 17), (4.2, 1.5, 3.4), .3, 3)
for x, z in ((-2.1, 13.9), (2.1, 13.9), (0, 17)): m.ball("#9fb8d6", (x, -6.6, z), 1.05, (1, .78, 1.2), sub=3); m.cyl("Gold", (x, -7.3, z - .2), .75, 1.0, r2=.3, n=20, bevel=.05); m.ball("Gold", (x, -7.3, z - .8), .2, sub=1)
done(m, "Chapel")
m = Model(); base(m, 30, 14); block(m, (0, 0, 6.5), (30, 13, 13)); block(m, (0, -.6, 15.5), (11, 12, 7), "#ffd34a"); dome(m, 0, 0, 19, 4.3, "#e2392f")           # the school
m.box("#e2392f", (0, -6.9, 12.5), (18, .6, 3.3), .2, 2); m.text("#ffffff", "SCHOOL", (0, -7.25, 12.5), 2.9, .16); m.cyl(WH, (0, -6.75, 16.9), 1.9, .4, "y", n=36, bevel=.08); m.box("#1d1a22", (0, -7.05, 17.4), (.22, .1, 1.3), 0); m.box("#1d1a22", (.45, -7.05, 16.9), (1.0, .1, .2), 0); door(m, 0, -6.5, "#e2392f", w=4.6, h=6.4)
for x in (-11.6, -6.8, 6.8, 11.6): win(m, x, 8.9 if abs(x) > 99 else 8.6, -6.5, 2, 2.4, "#ffb02e"); win(m, x, 3.4, -6.5, 2, 2.4, "#ffb02e", True)
m.cyl("#dfe4ea", (-16.5, -5, 9), .16, 18, n=8); m.box("#ffb02e", (-14.3, -5, 16.4), (4.2, .12, 2.4), .03, 1); done(m, "School")

# ---------- street things ----------
m = Model(); m.cyl("#174fae", (0, 0, 3), .17, 6, n=10, bevel=.03); m.cyl("#174fae", (0, 0, .3), .45, .6, n=12, bevel=.08); m.ball("Lamp", (0, 0, 6.5), .68, sub=3); m.cyl("#174fae", (0, 0, 7.2), .5, .3, r2=.08, n=12); done(m, "IsleLamp")
m = Model()                                             # palm
for i in range(9): m.cyl("#a8774a" if i % 2 else "#94643a", (.12 * i * i * .12, 0, .55 + 1.0 * i), .5 - .025 * i, 1.1, r2=.56 - .025 * i, n=10)
for i in range(9):
    a = i / 9 * math.tau
    for k in range(6): q = .55 + .95 * k; m.box(("#37b04a", "#4cc95a")[i % 2], (1.1 + cos(a) * q, sin(a) * q, 9.9 + .75 * sin(k * .62) - .16 * k * k * .55), (1.15, 1.25 * (1 - abs(k - 2) * .2), .14), .05, 1, rot=(0, -.35 + .28 * k, a))
[m.ball("#7a4a26", (1.1 + .5 * cos(a), .5 * sin(a), 9.1), .42, sub=2) for a in (0, 2, 4)]; done(m, "Palm")
m = Model(); [m.ball("Tint", (rnd.uniform(-1.1, 1.1), rnd.uniform(-1, 1), rnd.uniform(.5, 1.9)), rnd.uniform(.5, .95), sub=2, noise=.13, seed=i) for i in range(13)]; [m.ball("#3fa83f", (rnd.uniform(-1.3, 1.3), rnd.uniform(-1.1, 1.1), .5), .8, sub=2, noise=.13, seed=i) for i in range(6)]; done(m, "Bloom")
m = Model()                                             # low white wall with a blue rail, 8 long
m.box(WH, (0, 0, -1.2), (8.1, 1, 4.4), .2, 2); [m.cyl(BL, (-3 + 2 * k, 0, 1.7), .11, 1.6, n=8) for k in range(4)]; m.cyl(BL, (0, 0, 2.5), .16, 8.1, "x", n=10); done(m, "Quay")
m = Model(); Y = "#ffb81a"                              # school bus, faces -Y
m.box(Y, (0, .8, 3.3), (5, 12.4, 4.6), .55, 4); m.box(Y, (0, -6.3, 2.2), (4.7, 3, 2.5), .45, 3); m.box("#1d1f2b", (0, .2, 1.75), (5.1, 12.6, .28), .05, 1); m.box("#1d1f2b", (0, .2, 2.5), (5.1, 12.6, .16), .03, 1); m.box("Glass", (0, -5.5, 4.4), (4.1, .3, 1.7), .1, 2); m.box(WH, (0, .8, 5.75), (3.9, 11, .3), .12, 2)
for k in (-1, 1):
    for i in range(5): m.box("Glass", (2.5 * k, -3.5 + 2.1 * i, 4.35), (.16, 1.65, 1.5), .1, 2)
    m.ball("Lamp", (1.6 * k, -7.8, 2.5), .48, (1, .5, 1), sub=3); m.ball("Glow#ff4a2a", (1.7 * k, -5.3, 5.75), .3, sub=2); m.ball("#1d1a22", (.95 * k, -7.86, 3.0), .001)
    for y in (-5, 4.2): m.cyl("#20222c", (2.35 * k, y, 1.05), 1.05, .8, "x", n=28, bevel=.14); m.cyl("#dfe4ea", (2.75 * k, y, 1.05), .5, .12, "x", n=20, bevel=.03)
m.box("#1d1f2b", (0, -7.8, 1.5), (4.4, .3, .5), .1, 2); m.text("#1d1f2b", "SCHOOL BUS", (0, -5.75, 5.55), .62, .05)
for k in (-1, 1): m.text("#1d1f2b", "SCHOOL BUS", (2.56 * k, 1, 3.0), .95, .04, rot=(0, 0, k * PI / 2))
done(m, "Bus")
m = Model(); m.cyl("#2c3040", (0, -1.2, 2.5), .95, 5, "y", n=28, bevel=.15, rot=(-.25, 0, 0)); m.torus("#3c4258", (0, -3.5, 3.1), .95, .22, 28, 8, rot=(PI / 2 - .25, 0, 0)); m.ball("#2c3040", (0, 1.2, 1.9), 1, sub=3)
for k in (-1, 1): m.cyl("#a8653a", (1.25 * k, 0, 1.3), 1.3, .4, "x", n=24, bevel=.06); m.cyl("Gold", (1.5 * k, 0, 1.3), .35, .15, "x", n=14); m.box("#8a4f2b", (.85 * k, .5, 1.7), (.3, 4, .9), .08, 1)
done(m, "Cannon")
# ---------- the bathtub submarine ----------
m = Model()
bm = []
for k in range(12):                                     # tub: stacked ovals, open on top
    pass
def oval(r, z, n=48): return [((2.55 * r) * cos(t), (4.6 * r) * sin(t) * (1.02 if sin(t) > 0 else .98), z) for t in (-j / n * math.tau for j in range(n + 1))]
sheet(m, "#ffffff", [oval(r, z) for r, z in ((.02, 0), (.45, .02), (.66, .25), (.8, .8), (.9, 1.6), (.96, 2.5), (1.0, 2.9), (1.06, 3.02), (1.06, 3.16), (1.0, 3.22), (.93, 3.1), (.86, 2.2), (.74, 1.1), (.5, .7), (.02, .66))], flip=True)
m.box("#ff5b9c", (0, 0, 1.55), (.01, .01, .01), 0); [m.torus("#ff5b9c", (0, 0, 0), .01, .005, 6, 4)]
for x in (-1, 1):
    for y in (-2.6, 2.6): m.ball("Gold", (1.5 * x, y, .12), .5, (1, 1.2, .9), sub=2); m.ball("Gold", (1.75 * x, y * 1.08, -.3), .34, sub=2)
    m.cyl("#aab4c2", (2.55 * x, -1.9, 1.9), .62, 1.6, "y", n=24, bevel=.1); m.cyl("Glow#fff2b0", (2.55 * x, -2.75, 1.9), .5, .16, "y", n=24); m.torus("Gold", (2.55 * x, -2.7, 1.9), .6, .1, 24, 8, rot=(PI / 2, 0, 0))
    m.torus("#ff8a2a", (2.6 * x, 1.4, 2.0), .75, .24, 24, 10, rot=(0, PI / 2, 0)); [m.box("#ffffff", (2.62 * x, 1.4 + .75 * cos(a), 2.0 + .75 * sin(a)), (.56, .3, .3), .05, 1, rot=(-a, 0, 0)) for a in (.8, 2.4, 3.9, 5.5)]
m.cyl("Gold", (0, 3.7, 4.6), .16, 3.6, n=10); m.cyl("Gold", (0, 3.0, 6.3), .16, 1.5, "y", n=10); m.cyl("Gold", (0, 2.4, 6.1), .3, .5, r2=.75, n=20, bevel=.05, rot=(PI, 0, 0)); m.cyl("#aab4c2", (0, 4.7, 1.6), .25, 1.2, "y", n=12)      # shower = periscope
m.ball("#ffd21f", (0, -4.3, 3.9), .7, (1, 1.15, .85), sub=3); m.ball("#ffd21f", (0, -4.6, 4.75), .48, sub=3); m.box("#ff7a1a", (0, -5.1, 4.7), (.42, .35, .14), .05, 2); [m.ball("#1d1a22", (.2 * x, -4.98, 4.9), .08, sub=2) for x in (-1, 1)]                # duck
done(m, "Sub")
m = Model(); [m.box("Gold", (0, 0, 0), (.5, .16, 2.5), .07, 1, rot=(0, k * PI / 3, 0)) for k in range(3)]; m.ball("Gold", (0, .1, 0), .3, sub=2); done(m, "Screw")
m = Model(); sheet(m, "Bubble", [[(2.5 * math.sqrt(1 - h * h) * cos(t), .2 + 3.5 * math.sqrt(1 - h * h) * sin(t), 3.1 + 5.0 * h) for t in (j / 48 * math.tau for j in range(49))] for h in [sin(i / 16 * PI / 2) for i in range(17)]]); done(m, "Dome", sharp=80)
# ---------- penguin with goggles, 2.9 tall, faces -Y ----------
m = Model(); K, WP = "#232a45", "#ffffff"
m.ball(K, (0, 0, 1.25), 1.0, (.98, .9, 1.22), sub=4); m.ball(WP, (0, -.22, 1.15), .86, (.9, .86, 1.16), sub=4); m.ball(K, (0, .02, 2.4), .74, (1.04, 1, .95), sub=4)
for x in (-1, 1):
    m.ball(WP, (.27 * x, -.4, 2.38), .36, (1, .9, 1.1), sub=3); m.ball("#14131c", (.27 * x, -.72, 2.45), .115, (1, .5, 1.25), sub=3); m.ball("#ffffff", (.3 * x, -.79, 2.51), .04, sub=1); m.ball("#ff9db5", (.5 * x, -.6, 2.18), .1, (1, .4, .7), sub=2)
    m.ball(K, (1.0 * x, -.05, 1.5), .52, (.28, .6, 1.25), sub=3, rot=(0, -.5 * x, 0)); m.ball("#ff9a2e", (.4 * x, -.45, .1), .36, (1, 1.3, .35), sub=3)
    m.torus("#e2392f", (.29 * x, -.56, 2.9), .25, .075, 24, 8, rot=(PI / 2 - .6, 0, 0)); m.ball("Glass", (.29 * x, -.54, 2.9), .23, (1, .4, 1), sub=3, rot=(-.6, 0, 0))
m.cyl("#ff9a2e", (0, -.85, 2.22), .2, .42, "y", r2=.05, n=14, bevel=.03); m.torus("#e2392f", (0, .05, 2.78), .71, .07, 36, 8, rot=(.12, 0, 0), squash=1.6); m.torus("#ffd02e", (0, -.04, 1.9), .68, .15, 32, 8, squash=.8); m.box("#ffd02e", (.45, -.72, 1.5), (.3, .14, .75), .06, 2, rot=(0, .15, 0)); done(m, "Penguin")
# ---------- sea life and signs ----------
m = Model(); m.ball("Tint", (0, 0, 0), 1, (.42, 1.25, .8), sub=3); m.prism("Tint", [(0, 0), (.9, .7), (.9, -.7)], .16, (0, 1.05, 0), rot=(0, 0, PI / 2), bevel=.04); m.prism("Tint", [(-.5, 0), (.5, 0), (.3, .7)], .12, (0, 0, .65), rot=(0, 0, PI / 2), bevel=.03)
for x in (-1, 1): m.ball("#ffffff", (.33 * x, -.7, .2), .2, sub=2); m.ball("#14131c", (.44 * x, -.78, .22), .12, sub=2)
m.box("#ffffff", (0, -.1, 0), (.9, .3, 1.35), .1, 2); done(m, "Fish")
m = Model(); rows = [[(r * cos(t), r * sin(t), z) for t in (j / 28 * math.tau for j in range(29))] for r, z in ((.02, 1), (.5, .9), (.85, .55), (1, .1), (.96, -.1), (.8, .0), (.4, .25), (.02, .3))]; sheet(m, "Glow#7fe8ff", rows, flip=True)
for i in range(7): a = i / 7 * math.tau; [m.ball("Glow#c9a2ff", ((.55 + .08 * sin(k * 1.5 + i)) * cos(a), (.55 + .08 * sin(k * 1.5 + i)) * sin(a), -.15 - .3 * k), .1 - .012 * k, (1, 1, 2), sub=1) for k in range(6)]
done(m, "Jelly")
m = Model(); [m.ball("Tint", (x, 0, -1), .55, (1.15, .7, .85), sub=3, rot=(0, -.4, 0)) for x in (-.8, 1.0)]; [m.box("Tint", (x + .5, 0, .3), (.2, .3, 2.6), .07, 1) for x in (-.8, 1.0)]; m.box("Tint", (.6, 0, 1.55), (2.0, .34, .5), .08, 1, rot=(0, -.1, 0)); done(m, "Note")
m = Model(); pts = [(1.0 * 16 * sin(t) ** 3 / 16, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16) for t in (i / 40 * math.tau for i in range(40))]; m.prism("Tint", pts[::-1], .5, bevel=.16, seg=4); done(m, "Heart")
for n, t, c in (("SignBaby", "BABY", "#2f8fff"), ("SignMama", "MAMA", "#8a4be0")):
    m = Model(); m.cyl("#a8653a", (0, .1, .2), .14, 4.6, n=10); m.box("#ffffff", (0, 0, 3.4), (4.6, .3, 2.3), .2, 3); m.box(c, (0, -.1, 3.4), (4.2, .25, 1.9), .14, 2); m.text("#ffffff", t, (0, -.24, 3.4), 1.35, .07); done(m, n)
# ---------- mama's country, already small: fits her back ----------
m = Model(); rnd = random.Random(3)                     # mountain range with snow
for x, y, h, r in ((0, 0, 30, 15), (-13, 4, 21, 12), (12, 3, 23, 12), (-5, -8, 14, 9), (21, -3, 14, 9), (-22, -2, 12, 9)):
    n, rows = 26, []
    for k in range(9):
        q = k / 8; rows.append([((r * (1 - q) ** .85 + .05) * cos(t) * (1 + .2 * sin(5 * t + x) + .1 * sin(9 * t + k * .6)) + x, (r * (1 - q) ** .85 + .05) * sin(t) * (1 + .2 * sin(5 * t + x) + .1 * sin(9 * t + k * .6)) + y, h * q - 3) for t in (j / n * math.tau for j in range(n + 1))])
    sheet(m, "#7d86a8", rows[:5]); sheet(m, "#a3acc8", rows[4:6]); sheet(m, "#ffffff", rows[5:])
done(m, "Peaks", sharp=25)
for i, (c, g) in enumerate((("#ff8a5c", "#ffe1a8"), ("#3fb8c9", "#e8fbff"), ("#f6c945", "#fff6d2"), ("#e8608f", "#ffe0ec"))):      # little skyscrapers, 2 wide
    m = Model(); h = (9, 12, 7, 10.5)[i]; m.box(c, (0, 0, h / 2 - 1), (2.3, 2.3, h + 2), .12, 2); m.box(c, (0, 0, h + .7), (1.4, 1.4, 1.6), .1, 2); m.cyl("#dfe4ea", (0, 0, h + 2.3), .07, 1.8, n=6)
    for z in range(int(h)): m.box(g, (0, 0, z + .6), (2.4, 1.7, .45), 0); m.box(g, (0, 0, z + .6), (1.7, 2.4, .45), 0)
    done(m, f"Mini{i + 1}")
m = Model()                                             # a clump of houses and trees
for i in range(13):
    x, y = rnd.uniform(-4, 4), rnd.uniform(-4, 4); c = rnd.choice((WH, "#ffe3b8", "#ffc9b0")); m.box(c, (x, y, .2), (1.2, 1.2, 1.8), .06, 1); m.prism(rnd.choice(("#e2532f", "#e8742f", BL)), [(-.8, 0), (.8, 0), (0, .8)], 1.4, (x, y, 1.05), bevel=.03, seg=1)
for i in range(16): x, y = rnd.uniform(-5, 5), rnd.uniform(-5, 5); m.ball(rnd.choice(("#3fa83f", "#58c04a", "#2f8f3f")), (x, y, .9), .8, (1, 1, 1.25), sub=1, noise=.12, seed=i)
done(m, "Hamlet")
m = Model(); [m.ball(rnd.choice(("#2f8f3f", "#3fa83f", "#58c04a")), (rnd.gauss(0, 2.6), rnd.gauss(0, 2.6), rnd.uniform(.3, 1.2)), rnd.uniform(.8, 1.5), (1, 1, 1.3), sub=1, noise=.14, seed=i) for i in range(34)]; done(m, "Wood")
for n, o in out.items(): print("KIT", n, sum(len(p.vertices) - 2 for p in o.data.polygons))
export(GLB / "octo.glb")
