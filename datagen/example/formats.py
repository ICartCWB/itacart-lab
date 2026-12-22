"""The polygon in the usual formats, and the hash of the ledger."""
import struct
from decimal import ROUND_HALF_EVEN, Decimal

from Crypto.Hash import keccak

from .zoo import degrees

# Each format has two usual writers: compact or spaced text, and the two byte orders of a binary number.
FORMATS = ("geojson", "wkt", "wkb")
WRITERS = (0, 1)


def rounded(points, decimals):
    unit = Decimal(1).scaleb(-decimals)
    return [tuple(value.quantize(unit, ROUND_HALF_EVEN) for value in point) for point in points]


def write(points, form, writer=0, decimals=8):
    """The bytes of a polygon of one ring. The ring is closed here, with its first vertex again."""
    ring = rounded(points, decimals)
    ring.append(ring[0])
    comma = ", " if writer else ","
    if form == "geojson":
        colon = ": " if writer else ":"
        positions = comma.join(f"[{x}{comma}{y}]" for x, y in ring)
        return f'{{"type"{colon}"Polygon"{comma}"coordinates"{colon}[[{positions}]]}}'.encode()
    if form == "wkt":
        return f"POLYGON{' ' if writer else ''}(({comma.join(f'{x} {y}' for x, y in ring)}))".encode()
    order = ">" if writer else "<"
    head = struct.pack(f"{order}BIII", 1 - writer, 3, 1, len(ring))
    return head + b"".join(struct.pack(f"{order}dd", *degrees(point)) for point in ring)


def digest(data):
    """keccak256, the hash of the ledger."""
    return keccak.new(digest_bits=256, data=data).hexdigest()
