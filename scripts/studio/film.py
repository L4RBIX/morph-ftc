"""Rendered frames -> a small film the page can play and scrub.

    cad/venv/bin/python -I scripts/studio/film.py <slug> <assembly|turntable> <frames per second>

Writes public/robots/<slug>/<kind>-<frames>.mp4 and its first frame as .webp, both on the wall colour of the photo section, so the
film has no visible frame. Colours go through the same table as the photographs (publish.py bakes it). A key picture every 8 frames keeps dragging smooth. Needs ffmpeg.
"""
import io, pathlib, subprocess, sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
WALL = "0x201f1c"  # .gallery in src/components/robots/robots.module.css
slug, kind, fps = sys.argv[1], sys.argv[2], sys.argv[3]
CUBE = "cad/work/grade.cube"  # relative, a colon or a space in the path would end the filter
frames = ROOT / "cad/work" / slug / "frames" / kind
count = len(list(frames.glob("*.png")))
out = ROOT / "public/robots" / slug / f"{kind}-{count}"
on_wall = f"[0]split[a][b];[a]drawbox=c={WALL}:t=fill:replace=1,format=gbrp[w];[b]format=gbrap,lut3d=file={CUBE}[c];[w][c]overlay=format=gbrp"
ffmpeg = ["ffmpeg", "-y", "-loglevel", "error"]
subprocess.run([*ffmpeg, "-framerate", fps, "-i", frames / "%04d.png", "-filter_complex", f"{on_wall},scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p",
                "-c:v", "libx264", "-preset", "veryslow", "-crf", "21", "-g", "8", "-bf", "2", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out.with_suffix(".mp4")], check=True, cwd=ROOT)
first = subprocess.run([*ffmpeg, "-i", out.with_suffix(".mp4"), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], check=True, capture_output=True).stdout
Image.open(io.BytesIO(first)).convert("RGB").save(out.with_suffix(".webp"), quality=84, method=6)
for f in (out.with_suffix(".mp4"), out.with_suffix(".webp")):
    print(f.relative_to(ROOT), f.stat().st_size)
print(f"{count} frames, {count / float(fps):.2f} s")
