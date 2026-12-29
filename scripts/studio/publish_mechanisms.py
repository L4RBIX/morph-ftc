"""Finished renders of the teaching models -> public/posters/index/<id>.webp, transparent, 1600 x 1200.

    cad/venv/bin/python -I scripts/studio/publish_mechanisms.py [id ...]
"""
import pathlib, sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/studio"))
from tone import curve, grade, soften

table = curve()
work = ROOT / "cad/work/teaching"
for name in sys.argv[1:] or sorted(f.stem for f in work.glob("*.png") if not f.stem.endswith("-draft")):
    im = grade(soften(Image.open(work / f"{name}.png").convert("RGBA")), table)
    out = ROOT / "public/posters/index" / f"{name}.webp"
    im.save(out, quality=84, alpha_quality=90, method=6)
    print(name, *im.size, out.stat().st_size)
