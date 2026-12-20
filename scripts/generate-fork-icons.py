#!/usr/bin/env python3
"""Generate the fork's own icon set (design source: assets/icon.svg / assets/iconTemplate.svg).

Usage: python3 scripts/generate-fork-icons.py
Requires Pillow.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import struct

ROOT = Path(__file__).resolve().parent.parent
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size):
    try:
        return ImageFont.truetype(FONT_BOLD, size)
    except Exception:
        return ImageFont.load_default()


def gradient(size, c1=(15, 118, 110), c2=(29, 78, 216)):
    img = Image.new("RGBA", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = (
                round(c1[0] + (c2[0] - c1[0]) * t),
                round(c1[1] + (c2[1] - c1[1]) * t),
                round(c1[2] + (c2[2] - c1[2]) * t),
                255,
            )
    return img


def make_main_icon(size=1024):
    S = 4
    W = size * S
    k = W / 1024.0
    bg = gradient(W).resize((W, W), Image.Resampling.LANCZOS)
    mask = Image.new("L", (W, W), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([64 * k, 64 * k, 960 * k, 960 * k], radius=200 * k, fill=255)
    icon = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    icon.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(icon)
    # chat bubble
    d.rounded_rectangle([200 * k, 300 * k, 824 * k, 716 * k], radius=120 * k, fill=(255, 255, 255, 255))
    d.polygon([(408 * k, 700 * k), (408 * k, 840 * k), (548 * k, 700 * k)], fill=(255, 255, 255, 255))
    # coin
    d.ellipse([400 * k, 386 * k, 624 * k, 610 * k], fill=(15, 118, 110, 255))
    # dollar sign
    f = font(round(220 * k))
    bbox = d.textbbox((0, 0), "$", font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((512 * k) - tw / 2 - bbox[0], (498 * k) - th / 2 - bbox[1]), "$", font=f, fill=(255, 255, 255, 255))
    return icon.resize((size, size), Image.Resampling.LANCZOS)


def make_template_icon(size=512):
    S = 4
    W = size * S
    k = W / 512.0
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([100 * k, 128 * k, 412 * k, 336 * k], radius=60 * k, fill=(0, 0, 0, 255))
    d.polygon([(204 * k, 330 * k), (204 * k, 392 * k), (274 * k, 330 * k)], fill=(0, 0, 0, 255))
    # cut coin out (transparent) and draw a black dollar sign
    d.ellipse([200 * k, 174 * k, 312 * k, 286 * k], fill=(0, 0, 0, 0))
    f = font(round(110 * k))
    bbox = d.textbbox((0, 0), "$", font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((256 * k - tw / 2 - bbox[0], 230 * k - th / 2 - bbox[1]), "$", font=f, fill=(0, 0, 0, 255))
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    r, g, b, a = img.split()
    gray = Image.new("L", img.size, 0)
    return Image.merge("LA", (gray, a)).convert("RGBA")


def save_png(rel, img):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    img.save(p, format="PNG")


def build_ico(png_by_size, sizes):
    images = [(s, png_by_size[s]) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(images))
    entries = b""
    offset = 6 + 16 * len(images)
    for s, data in images:
        w = 0 if s >= 256 else s
        entries += struct.pack("<BBBBHHII", w, w, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    return header + entries + b"".join(data for _, data in images)


def build_icns(png_by_type):
    chunks = []
    for t, data in png_by_type.items():
        chunks.append(t.encode("ascii") + struct.pack(">I", len(data) + 8) + data)
    body = b"".join(chunks)
    return b"icns" + struct.pack(">I", len(body) + 8) + body


def png_bytes(img):
    import io
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


main1024 = make_main_icon(1024)
sizes = [16, 24, 32, 48, 64, 96, 128, 256, 512, 1024]
png_by_size = {}
for s in sizes:
    img = main1024 if s == 1024 else main1024.resize((s, s), Image.Resampling.LANCZOS)
    png_by_size[s] = png_bytes(img)
    save_png(f"assets/icons/{s}x{s}.png", img)

save_png("assets/icon-raw.png", main1024)
save_png("assets/icon.png", main1024)
(ROOT / "assets/icon.ico").write_bytes(build_ico(png_by_size, [16, 24, 32, 48, 64, 128, 256]))

icns_types = {
    "icp4": 16, "icp5": 32, "icp6": 64, "ic07": 128, "ic08": 256, "ic09": 512,
    "ic10": 1024, "ic11": 32, "ic12": 64, "ic13": 256, "ic14": 512,
}
(ROOT / "assets/icon.icns").write_bytes(build_icns({t: png_by_size[s] for t, s in icns_types.items()}))

template512 = make_template_icon(512)
save_png("assets/iconTemplateRaw.png", template512)
save_png("assets/iconTemplateRawPreview.png", template512)
save_png("assets/iconTemplate.png", template512.resize((16, 16), Image.Resampling.LANCZOS))
save_png("assets/iconTemplate@2x.png", template512.resize((64, 64), Image.Resampling.LANCZOS))

# Renderer / web assets
save_png("src/renderer/static/icon.png", main1024)
save_png("src/renderer/static/favicon.png", main1024.resize((32, 32), Image.Resampling.LANCZOS))
(ROOT / "src/renderer/favicon.ico").write_bytes(build_ico(png_by_size, [16, 32, 48]))
save_png("src/renderer/static/app-icons/default.png", main1024.resize((180, 180), Image.Resampling.LANCZOS))
save_png("src/renderer/static/app-icons/flat-gradient.png", main1024)
save_png("src/renderer/static/app-icons/sculpted.png", main1024)
svg = (ROOT / "assets/icon.svg").read_text()
(ROOT / "src/renderer/static/icons/icon-chatbox.svg").write_text(svg)

# PWA / store icons
for s in [48, 72, 96, 128, 192, 256, 512]:
    img = main1024.resize((s, s), Image.Resampling.LANCZOS)
    p = ROOT / f"icons/icon-{s}.webp"
    img.save(p, format="WEBP", quality=92)

# Mobile resource sources (not used by macOS desktop build, kept on-brand)
for rel in [
    "resources/icon-only.png", "resources/icon-foreground.png", "resources/icon-background.png",
    "resources/icon-sculpted.png", "resources/icon-flat-gradient.png",
]:
    save_png(rel, main1024)
(ROOT / "resources/icon-flat-gradient.svg").write_text(svg)

for rel, bg in [("resources/splash.png", (248, 250, 252, 255)), ("resources/splash-dark.png", (15, 23, 42, 255))]:
    canvas = Image.new("RGBA", (2732, 2732), bg)
    icon = main1024.resize((820, 820), Image.Resampling.LANCZOS)
    canvas.alpha_composite(icon, ((2732 - 820) // 2, (2732 - 820) // 2))
    save_png(rel, canvas)

for rel, bg, fg in [
    ("src/renderer/static/images/notifications/default-light.png", (241, 245, 249, 255), (15, 23, 42, 255)),
    ("src/renderer/static/images/notifications/default-dark.png", (15, 23, 42, 255), (248, 250, 252, 255)),
]:
    canvas = Image.new("RGBA", (571, 164), bg)
    icon = main1024.resize((96, 96), Image.Resampling.LANCZOS)
    canvas.alpha_composite(icon, (24, 34))
    d = ImageDraw.Draw(canvas)
    d.text((132, 54), "Chatbox Cost", font=font(36), fill=fg)
    save_png(rel, canvas)

print("Generated fork icon set from assets/icon.svg")
