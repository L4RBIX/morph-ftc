"""Contact sheet: python scripts/studio/sheet.py out.jpg columns width img [img...]"""
import sys

from PIL import Image

out, cols, width, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for f in files:
    im = Image.open(f).convert("RGBA")
    bg = Image.new("RGBA", im.size, (220, 218, 212, 255))
    bg.alpha_composite(im)
    ims.append(bg.convert("RGB").resize((width, round(im.height * width / im.width)), Image.LANCZOS))
rows = [ims[i : i + cols] for i in range(0, len(ims), cols)]
sheet = Image.new("RGB", (cols * width, sum(max(i.height for i in r) for r in rows)), (220, 218, 212))
y = 0
for r in rows:
    for x, im in enumerate(r):
        sheet.paste(im, (x * width, y))
    y += max(i.height for i in r)
sheet.save(out, quality=86)
