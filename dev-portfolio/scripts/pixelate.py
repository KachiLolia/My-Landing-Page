"""Turn a cutout photo into a pixel-art portrait.
Usage: python scripts/pixelate.py in.webp out.png [width_px] [colours]"""
import sys
from PIL import Image, ImageEnhance, ImageFilter

src, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 96
colours = int(sys.argv[4]) if len(sys.argv) > 4 else 56

im = Image.open(src).convert("RGBA")
im = im.crop(im.getchannel("A").getbbox())
size = (width, round(im.height * width / im.width))
alpha = im.getchannel("A").resize(size, Image.BOX).point(lambda a: 255 if a > 120 else 0)
rgb = Image.new("RGB", im.size, (120, 80, 90))
rgb.paste(im, mask=im.getchannel("A"))
rgb = rgb.resize(size, Image.BOX)
rgb = ImageEnhance.Color(rgb).enhance(1.12)
rgb = rgb.quantize(colours, method=Image.MAXCOVERAGE, dither=Image.NONE).convert("RGB")

# one-pixel outline, so it reads as a sprite on any background
canvas = Image.new("RGBA", (size[0] + 2, size[1] + 1), (0, 0, 0, 0))
big = Image.new("L", canvas.size, 0)
big.paste(alpha, (1, 1))
canvas.paste((58, 35, 64, 255), mask=big.filter(ImageFilter.MaxFilter(3)))
canvas.paste(rgb, (1, 1), alpha)
canvas.save(out, optimize=True)
print(canvas.size)
