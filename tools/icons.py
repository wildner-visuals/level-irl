"""Erzeugt die App-Symbole (doppelter Pfeil nach oben) ohne Zusatzpakete."""
import struct, zlib

def pixel(x, y):  # x, y in 0..1
    stops = [(34, 225, 255), (139, 92, 246), (255, 61, 166)]
    t = (x + y) / 2 * 2
    i = min(int(t), 1)
    bg = [a + (b - a) * (t - i) for a, b in zip(stops[i], stops[i + 1])]
    for top in (0.22, 0.47):  # zwei Winkel
        edge = top + abs(x - 0.5) * 0.75
        if abs(x - 0.5) <= 0.28 and edge <= y <= edge + 0.15:
            return (11, 8, 32)
    return tuple(int(c) for c in bg)

def write(size):
    raw = b"".join(b"\0" + bytes(v for px in range(size) for v in pixel((px + .5) / size, (py + .5) / size)) for py in range(size))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    open(f"icons/icon-{size}.png", "wb").write(png)

write(192); write(512)
