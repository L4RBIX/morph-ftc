"""Last step of every studio picture: the shadow fades before the edge, and the colours follow the live models."""
import os, pathlib, subprocess

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

ROOT = pathlib.Path(__file__).resolve().parents[2]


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
