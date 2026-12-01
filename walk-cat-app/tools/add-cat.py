"""把 AI 生成的貓貓圖放進 App 和網頁版。

用法：python3 walk-cat-app/tools/add-cat.py <編號 1-12> <圖片路徑>
會裁掉透明留白、補成正方形、縮成 512×512，
存成 walk-cat-app/assets/cats/cat-XX.png 和 walk-cat/cats/cat-XX.png，
並打開 src/lib/catImages.ts 裡對應的那一行。
"""
import os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
n, src = int(sys.argv[1]), sys.argv[2]
name = f"cat-{n:02d}.png"

im = Image.open(src).convert("RGBA")
if im.getchannel("A").getextrema()[0] == 255:
    sys.exit("這張圖沒有透明背景，請先去背")
box = im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
im = im.crop(box)
w, h = im.size
side = int(max(w, h) * 1.06)
sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
sq.paste(im, ((side - w) // 2, (side - h) // 2))
out = sq.resize((512, 512), Image.LANCZOS)
for d in ("walk-cat-app/assets/cats", "walk-cat/cats"):
    out.save(os.path.join(ROOT, d, name), optimize=True)

ts = os.path.join(ROOT, "walk-cat-app/src/lib/catImages.ts")
s = open(ts, encoding="utf-8").read()
s = re.sub(rf"^  // ({n}: require\('../../assets/cats/{name}'\),)$", r"  \1", s, flags=re.M)
open(ts, "w", encoding="utf-8").write(s)
print("ok", name)
