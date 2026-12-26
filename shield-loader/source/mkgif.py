"""Build a small transparent animated GIF from RGBA PNG frames.

One shared palette; pixels that didn't change since the previous frame are
written as transparent (with "don't dispose"), so only moving dots are stored.
"""
import sys, glob
import numpy as np
from PIL import Image

src, out, fps = sys.argv[1], sys.argv[2], int(sys.argv[3])
files = sorted(glob.glob(f"{src}/f_*.png"))
frames = [Image.open(f).convert("RGBA") for f in files]

# Palette: 255 colours from a sample of opaque pixels across the loop; index 255 = transparent.
sample = np.concatenate([np.asarray(f)[::4, ::4].reshape(-1, 4) for f in frames[::5]])
sample = sample[sample[:, 3] >= 128][:, :3]
side = int(np.ceil(np.sqrt(len(sample))))
pad = np.zeros((side * side, 3), np.uint8); pad[: len(sample)] = sample; pad[len(sample):] = sample[0]
pal_img = Image.fromarray(pad.reshape(side, side, 3)).quantize(colors=255, method=Image.Quantize.MEDIANCUT)
pal = pal_img.getpalette()[: 255 * 3] + [0, 0, 0]
pal_img.putpalette(pal)
TRANSPARENT = 255

indexed = []
for f in frames:
    a = np.asarray(f)
    q = np.asarray(f.convert("RGB").quantize(palette=pal_img, dither=Image.Dither.NONE)).copy()
    q[a[:, :, 3] < 128] = TRANSPARENT
    indexed.append(q)

out_frames = []
prev = None
for q in indexed:
    d = q.copy()
    if prev is not None:
        d[q == prev] = TRANSPARENT
    prev = q
    im = Image.fromarray(d, "P"); im.putpalette(pal)
    out_frames.append(im)

out_frames[0].save(out, save_all=True, append_images=out_frames[1:], duration=round(1000 / fps),
                   loop=0, disposal=1, transparency=TRANSPARENT, optimize=False)
print("frames", len(out_frames))
