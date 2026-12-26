"""Photographs an assembled robot.

    Blender -b cad/work/<slug>/model.blend -P scripts/studio/shoot.py -- <slug> <draft|final> [shot ...]
    Blender -b cad/work/<slug>/model.blend -P scripts/studio/shoot.py -- <slug> <assembly|turntable> <frames> <width> <height> <samples>
    Blender -b cad/work/<slug>/model.blend -P scripts/studio/shoot.py -- <slug> scene [shot]
    scene renders nothing. It saves the robot in its lit studio, ready for that shot, as cad/work/<slug>/studio.blend.
    FRAMES=24-47 in front of a film renders only that part, and frames that exist are never rendered again.

Shots come from cad/robots/<slug>.json ("shots") on top of the defaults below. Everything is rendered on a transparent
background with a caught shadow, so the page background shows through. Drafts are a quarter of the pixels and few samples.
"""
import json, math, os, pathlib, sys

import bpy
from mathutils import Vector

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/studio"))
import studio  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
slug, quality, wanted = args[0], args[1], args[2:]
spec = json.loads((ROOT / "cad/robots" / f"{slug}.json").read_text())
out = ROOT / "cad/work" / slug / ("renders" if quality == "final" else "drafts")

# az: 0 looks at the front, 90 at the robot's left side. size in final pixels. at/look in metres, robot frame.
DEFAULTS = {
    "front": {"az": 38, "el": 13, "size": [2400, 1600]},
    "rear": {"az": 218, "el": 18, "size": [2400, 1600]},
    "side": {"az": 90, "el": 0.5, "size": [2400, 1400], "lens": 200},
    "top": {"az": 0.01, "el": 89.9, "size": [2000, 2000], "lens": 200},
    # room: rows added above and below without moving the camera, for a raised tower and for arms that reach forward.
    "lineup": {"az": 32, "el": 9, "size": [1760, 1400], "tone": "light", "scale": 2200, "room": [120, 40]},
}
shots = {**DEFAULTS, **spec.get("shots", {})}


def pose(shot, along=None):
    """Explode by the per-mechanism offsets in the spec; turn anything that really turns.

    along (0..1) walks through the build order instead: every mechanism travels home during its own "step".
    """
    k = shot.get("explode", 0)
    last = max(n.get("step", 1) for n in spec["nodes"].values())
    for name, node in {"Chassis": {}, **spec["nodes"]}.items():
        o = bpy.data.objects[name]
        if along is not None:
            t = min(1, max(0, along * (last + 2.5) - node.get("step", 0)) / 2.5)
            k = 1 - t * t * (3 - 2 * t)
        lift = spec.get("explodeLift", 0.1) * k
        off = Vector(node.get("explode", (0, 0, 0))) * k
        if not node.get("parent"):
            off.z += lift
        o.location = Vector(o["home"]) + off
        o.rotation_euler = (0, 0, 0)
    for name, turn in shot.get("turn", {}).items():
        axis = {"side": 1, "up": 2, "front": 0}[spec["nodes"][name].get("spin", spec["nodes"][name].get("hinge", "side"))]
        bpy.data.objects[name].rotation_euler[axis] = math.radians(turn)
    bpy.context.view_layer.update()


def visible(shot):
    only = shot.get("only")
    for o in bpy.data.objects:
        if o.type not in ("MESH", "FONT") or o.name == "floor":
            continue
        top = o
        while top.parent:
            top = top.parent if "home" in top.parent else top.parent
            if top.name in spec["nodes"] or top.name == "Chassis":
                break
        group = spec["nodes"].get(top.name, {}).get("group", "chassis")
        o.hide_render = (bool(only) and group not in only) or top.name in shot.get("without", [])


def main():
    for name in ["Chassis", *spec["nodes"]]:
        o = bpy.data.objects[name]
        o["home"] = list(o.location)
    base_lo, base_hi = studio.bounds()
    tone = None
    cams = json.loads((out / "cameras.json").read_text()) if (out / "cameras.json").exists() else {}
    for name in wanted or (["front"] if quality == "scene" else shots):
        s = shots[name]
        if s.get("tone", "dark") != tone:
            for o in [o for o in bpy.data.objects if o.type == "LIGHT"]:
                bpy.data.objects.remove(o)
            tone = s.get("tone", "dark")
            studio.rig(tone, tuple((base_lo + base_hi) / 2))
        pose(s)
        visible(s)
        lo, hi = studio.bounds()
        mid = Vector(s["look"]) if "look" in s else (lo + hi) / 2
        ground = bpy.data.objects.get("floor") or studio.floor(0)
        ground.location.z = 0
        ground.hide_render = not s.get("floor", True)
        w, h = s["size"]
        lens = s.get("lens", 85)
        fov = 2 * math.atan(18 / lens)
        if "scale" in s:  # pixels per metre at the robot, so every robot in the line-up is drawn to one scale
            dist = (w / s["scale"]) / (2 * math.tan(fov / 2))
            mid = Vector((mid.x, mid.y, (h * 0.5 - 0.12 * h) / s["scale"]))
        elif "dist" in s:
            dist = s["dist"]
        else:
            mid, dist = fit(s, corners(), fov, w / h)
            dist *= s.get("margin", 1.1)
        above, below = s.get("room", (0, 0))
        side, rise = s.get("shift", (0, 0))
        h += above + below
        assert w >= h or not (above or below), "the lens measures the longer side"
        studio.camera(studio.orbit(s["az"], s["el"], dist, mid), mid, lens, (side, rise + (above - below) / 2 / w))
        if s.get("blur"):
            cam = bpy.context.scene.camera.data
            cam.dof.use_dof, cam.dof.focus_distance, cam.dof.aperture_fstop = True, dist, s["blur"]
        full = quality != "draft"
        q = 1 if full else 0.36
        studio.engine(round(w * q), round(h * q), s.get("samples", int(os.environ.get("SAMPLES", 320))) if full else 32, 0.015 if full else 0.06)
        bpy.context.scene.view_settings.exposure = s.get("exposure", 0)
        if quality == "scene":
            bpy.ops.wm.save_as_mainfile(filepath=str(out.parent / "studio.blend"), compress=True, copy=True)
            return
        studio.shoot(out / f"{name}.png")
        # Enough to put a WebGL camera exactly where this one stood.
        cams[name] = {"eye": [round(x, 5) for x in studio.orbit(s["az"], s["el"], dist, mid)], "at": [round(x, 5) for x in mid], "hfov": round(math.degrees(fov), 4), "size": [w, h]}
        (out / "cameras.json").write_text(json.dumps(cams, indent=1))


def film(kind, count, w, h, samples):
    """Frames for the assembly sequence or a seamless turntable, on a transparent background like the stills."""
    for name in ["Chassis", *spec["nodes"]]:
        o = bpy.data.objects[name]
        o["home"] = list(o.location)
    lo, hi = studio.bounds()
    studio.rig("dark", tuple((lo + hi) / 2))
    studio.floor(0)
    studio.engine(w, h, samples, 0.03, keep=True)
    lens = 85
    fov = 2 * math.atan(18 / lens)
    folder = ROOT / "cad/work" / slug / "frames" / kind
    s = shots["front"]
    ease = lambda f: f * f * (3 - 2 * f)
    if kind == "assembly":
        # Fit the robot at 97 moments, then smooth, so the camera closes in only as fast as the robot does.
        # Every frame lies on that one path, however many there are: a film can get frames in between later.
        far, keys, plan = shots["exploded"], 97, []
        for i in range(keys):
            f = i / (keys - 1)
            pose({}, along=f)
            view = {"az": far["az"] + (s["az"] - far["az"]) * ease(f), "el": far["el"] + (s["el"] - far["el"]) * ease(f)}
            plan.append((view, *fit(view, corners(), fov, w / h)))
        near = lambda i, n: plan[max(0, i - n):i + n + 1]
        plan = [(v, sum((p[1] for p in near(i, 8)), Vector()) / len(near(i, 8)), sum(p[2] for p in near(i, 8)) / len(near(i, 8)) * 1.1) for i, (v, *_) in enumerate(plan)]

        def between(i):
            x = i / (count - 1) * (keys - 1)
            a = min(int(x), keys - 2)
            (v0, m0, d0), (v1, m1, d1), t = plan[a], plan[a + 1], x - a
            return {k: v0[k] + (v1[k] - v0[k]) * t for k in v0}, m0.lerp(m1, t), d0 + (d1 - d0) * t
        plan = [between(i) for i in range(count)]
    else:
        pose({"explode": 0})
        r = max(math.hypot(p.x, p.y) for p in corners())
        mid = Vector((0, 0, (lo.z + hi.z) / 2))
        dist = r / math.sin(fov / 2) * 1.02
        plan = [({"az": s["az"] + 360 * i / count, "el": s["el"]}, mid, dist) for i in range(count)]
    first, last = (int(x) for x in os.environ.get("FRAMES", f"0-{count - 1}").split("-"))
    for i, (view, mid, dist) in enumerate(plan):
        path = folder / f"{i:04d}.png"
        if path.exists() or not first <= i <= last:
            continue
        if kind == "assembly":
            pose({}, along=i / (count - 1))
        studio.camera(studio.orbit(view["az"], view["el"], dist, mid), mid, lens)
        studio.shoot(path)


def corners():
    """The eight box corners of every visible part: a much tighter hull than one box around the whole robot."""
    pts = []
    for o in bpy.data.objects:
        if o.type in ("MESH", "FONT") and o.name != "floor" and not o.hide_render:
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    return pts


def fit(s, pts, fov, aspect):
    """Centres the robot in the frame and backs off until every corner is inside. Returns (target, distance)."""
    eye = Vector(studio.orbit(s["az"], s["el"], 1, (0, 0, 0)))
    side = Vector((0, 0, 1)).cross(eye).normalized()
    up = eye.cross(side).normalized()
    tx = math.tan(fov / 2)
    ty = tx / aspect
    mid = sum(pts, Vector()) / len(pts)
    dist = 2.0
    for _ in range(12):
        x = [(p - mid).dot(side) / (dist - (p - mid).dot(eye)) for p in pts]
        y = [(p - mid).dot(up) / (dist - (p - mid).dot(eye)) for p in pts]
        mid = mid + side * (max(x) + min(x)) / 2 * dist + up * (max(y) + min(y)) / 2 * dist
        dist *= max((max(x) - min(x)) / 2 / tx, (max(y) - min(y)) / 2 / ty)
    return mid, dist


if quality in ("assembly", "turntable"):
    film(quality, *(int(x) for x in wanted))
else:
    main()
