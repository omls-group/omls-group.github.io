"""Pack six official swissALTIRegio XYZ tiles into a lossless browser-readable height grid.

Usage: python3 tools/terrain.py /path/to/xyz-zip-files
The folder should contain the six original archives listed in ../terrain.txt.
"""
from pathlib import Path
import struct
import sys
import zipfile
import zlib

# 10 m source cells from (2595005, 1273995), east then south. Keep all cells
# spanning Basel, one in three along each axis outside the municipal extent.
columns = [*range(677, 1340, 3), *range(1340, 1990), *range(1990, 2981, 3)]
rows = [*range(4, 280, 3), *range(280, 1100), *range(1100, 1911, 3)]
width = len(columns)
data = [bytearray(2 * width) for _ in rows]


def chunk(tag, payload):
    return (struct.pack(">I", len(payload)) + tag + payload
            + struct.pack(">I", zlib.crc32(tag + payload)))


def build(folder):
    for east in (2595, 2605, 2615):
        for north in (1264, 1254):
            file = folder / f"swissaltiregio_{east}-{north}_2056_5728.xyz.zip"
            x0, y0 = (east - 2595) * 100, (1264 - north) * 100
            selected = [(i, x) for i, x in enumerate(columns) if x0 <= x < x0 + 1000]
            with zipfile.ZipFile(file) as archive:
                with archive.open(archive.namelist()[0]) as source:
                    assert source.readline().split() == [b"x", b"y", b"z"]
                    lines = source.read().splitlines()
                assert len(lines) == 1_000_000
                for j, y in enumerate(rows):
                    if not y0 <= y < y0 + 1000:
                        continue
                    for i, x in selected:
                        e, n, z = lines[(y - y0) * 1000 + x - x0].split()
                        assert int(e) == 2595005 + 10 * x and int(n) == 1273995 - 10 * y
                        value = round(float(z) * 100) - 23000
                        assert 0 <= value <= 65535
                        data[j][i], data[j][width + i] = divmod(value, 256)

    # Grayscale PNG. Each scanline stores high bytes then low bytes in cm
    # above 230 m. PNG filter 2 takes differences from the row above.
    raw = bytearray()
    previous = bytearray(width * 2)
    for row in data:
        raw.append(2)
        raw.extend((a - b) & 255 for a, b in zip(row, previous))
        previous = row
    header = struct.pack(">IIBBBBB", width * 2, len(rows), 8, 0, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
            + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))


if __name__ == "__main__":
    target = Path(__file__).resolve().parents[1] / "basel-2026.png"
    target.write_bytes(build(Path(sys.argv[1])))
