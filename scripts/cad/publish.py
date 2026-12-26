"""Finished renders and measured facts -> what the site serves.

    cad/venv/bin/python -I scripts/cad/publish.py <slug> [drafts]     drafts: fill shots that have no final render yet

Writes public/robots/<slug>/<shot>.webp (transparent), and collects camera positions and conversion facts into
src/three/robot/cameras.json and src/content/robots/facts.json. Numbers on the site come from here, not from typing.
"""
import fcntl, json, os, pathlib, subprocess, sys

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

ROOT = pathlib.Path(__file__).resolve().parents[2]
slug, sources = sys.argv[1], ["drafts", "renders"] if "drafts" in sys.argv else ["renders"]
work, out = ROOT / "cad/work" / slug, ROOT / "public/robots" / slug
out.mkdir(parents=True, exist_ok=True)
spec = json.loads((ROOT / "cad/robots" / f"{slug}.json").read_text())


def merge(path, key, value):
    """Several robots may be published at once, and they share these files."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(ROOT / "cad/work/.lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        data = json.loads(path.read_text()) if path.exists() else {}
        data[key] = value
        path.write_text(json.dumps(dict(sorted(data.items())), indent=1) + "\n")


def soften(im, reach=0.14):
    """A soft shadow can be wider than the photograph. Let it run out before the edge, and leave the robot alone:
    the shadow catcher writes pure black with partial alpha, the robot is opaque."""
    a = np.asarray(im).astype(np.float32)
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    edge = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (reach * w)
    t = np.clip(edge, 0, 1)
    shadow = (a[..., 3] < 250) & (a[..., :3].max(axis=2) < 24)
    a[..., 3] = np.where(shadow, a[..., 3] * t * t * (3 - 2 * t), a[..., 3])
    return Image.fromarray(a.round().astype(np.uint8), "RGBA")


def curve():
    """The colour curve of the live models, see scripts/studio/grade.py. Baked once by Blender."""
    cube = ROOT / "cad/work/grade.cube"
    source = ROOT / "scripts/studio/grade.py"
    if not cube.exists() or cube.stat().st_mtime < source.stat().st_mtime:
        blender = os.environ.get("BLENDER", "/Applications/Blender.app/Contents/MacOS/Blender")
        subprocess.run([blender, "-b", "--factory-startup", "-P", source, "--", cube], check=True, stdout=subprocess.DEVNULL)
    n = int(cube.open().readline().split()[1])
    return np.loadtxt(cube, skiprows=1, dtype=np.float32).reshape(n, n, n, 3)


def grade(im, table):
    a = np.asarray(im).astype(np.float32) / 255
    r, g, b = np.moveaxis(a[..., :3], -1, 0) * (len(table) - 1)
    for k in range(3):
        a[..., k] = map_coordinates(table[..., k], (b, g, r), order=1)
    return Image.fromarray((a * 255).round().astype(np.uint8), "RGBA")


table = curve()
shots, outline = {}, {}
found = {png.stem: png for folder in sources for png in sorted((work / folder).glob("*.png"))}
for name, png in sorted(found.items()):
    im = Image.open(png).convert("RGBA")
    width = {"front": 2000, "exploded": 1800}.get(name, 1600)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    if name in ("side", "top", "front"):  # where the robot itself ends: dimension lines, and the common scale in Compare
        solid = im.getchannel("A").point(lambda a: 255 if a > 250 else 0).getbbox()
        outline[name] = [round(v / (im.height if i % 2 else im.width), 4) for i, v in enumerate(solid)]
    im = grade(soften(im), table)
    if name == "lineup" and im.height < round(width * 1560 / 1760):  # one canvas for the whole hall; older renders lack the room
        tall = Image.new("RGBA", (width, round(width * 1560 / 1760)))
        tall.paste(im, (0, round(width * 120 / 1760)))
        im = tall
    im.save(out / f"{name}.webp", quality=84, alpha_quality=90, method=6)
    shots[name] = [im.width, im.height, (out / f"{name}.webp").stat().st_size]
    if name == "front":
        merge(ROOT / "src/three/robot/cameras.json", slug, json.loads((png.parent / "cameras.json").read_text())["front"])

robot = json.loads((work / "robot.json").read_text())
parts = json.loads((work / "parts.json").read_text())
pack = json.loads((work / "pack.json").read_text()) if (work / "pack.json").exists() else {}
old = json.loads((ROOT / "src/content/robots/facts.json").read_text()).get(slug, {}) if (ROOT / "src/content/robots/facts.json").exists() else {}
f = spec.get("frame", {})
axes = {a[1]: i for i, a in enumerate(("front", "left", "up"))}
size = robot["cad"]["mm"]
front, up = "xyz".index(f.get("front", "+x")[1]), "xyz".index(f.get("up", "+z")[1])
placed = len({p.get("occ", i) for i, p in enumerate(parts["parts"])})
facts = {
    # Bounding box of the robot as drawn: length (front to back), width, height.
    "mm": [round(size[front]), round(size[3 - front - up]), round(size[up])],
    "parts": placed,
    "unique": len({str(p.get("whole", p["key"])) for p in parts["parts"]}),
    "triangles": sum(p["tris"] for p in parts["parts"]),
    "tessellation": {"linearMm": parts.get("linear"), "angularRad": parts.get("angular")},
    "web": {k: {"bytes": v["bytes"], "triangles": v["triangles"], "largestErrorMm": v["largestErrorMm"], "draws": v["draws"]} for k, v in pack.items()} or old.get("web", {}),
    "shots": shots or old.get("shots", {}),
    "outline": outline or old.get("outline", {}),
}
merge(ROOT / "src/content/robots/facts.json", slug, facts)
print(slug, facts["mm"], facts["parts"], "parts", list(facts["shots"]), {k: v["bytes"] for k, v in facts["web"].items()})
