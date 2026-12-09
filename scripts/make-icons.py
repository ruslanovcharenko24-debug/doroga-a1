import struct, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"

def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

def write_png(path, size, painter):
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(painter(x, y, size))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)

def blend(bg, fg, a):
    return tuple(int(bg[i] * (1 - a) + fg[i] * a) for i in range(3)) + (255,)

def icon(maskable=False):
    def paint(x, y, size):
        bg = (16, 33, 28, 255)
        margin = int(size * (0.18 if maskable else 0.08))
        if x < margin or y < margin or x >= size - margin or y >= size - margin:
            return bg if maskable else bg
        # diamond
        cx = cy = (size - 1) / 2
        span = size * (0.34 if maskable else 0.40)
        if abs(x - cx) + abs(y - cy) <= span:
            return (245, 197, 24, 255)
        return bg
    return paint

def apple(x, y, size):
    return icon(False)(x, y, size)

write_png(ROOT / "icon-192.png", 192, icon(False))
write_png(ROOT / "icon-512.png", 512, icon(False))
write_png(ROOT / "icon-512-maskable.png", 512, icon(True))
write_png(ROOT / "apple-touch-icon.png", 180, apple)
print("icons ok")
