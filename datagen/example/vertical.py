"""Vertical information: three objects of a synthetic aerodrome with their heights, each in its VerticalBlob, by version 1 of its specification.

The aerodrome is at sea, so that it suggests no real one: 600 m of elevation and a runway of 3,000 m to the east. The inner horizontal surface is 45 m above it,
a polygon of 16 sides and a radius of 4,000 m; the approach section starts 60 m before the threshold with 300 m of width, opens 15% to each side and
climbs 2% along 3,000 m; the mast has 35 m over a ground at 612.30 m. The page shows no coordinate and no cell of them, only sizes, heights and hashes.
"""
import math

import itacart

from .formats import digest
from .geometryblob import STEP, short
from .registry import record_id, subtype
from .zoo import FINEST, MINUS

# The reference point of the aerodrome: west and south, in degrees.
WEST, SOUTH = 40.3, 22.4
MODALITIES = {"SINGLE": 1, "VECTOR": 2, "BASE_HEIGHT": 3}
# The other fields of the header: an altitude, in centimeters, above mean sea level, without interpolation.
QUANTITY, UNIT, REFERENCE, INTERPOLATION = 1, 1, 1, 0
HEADER = 9


def at(east, north):
    """The point that many meters to the east and to the north of the reference point, along two geodesics."""
    point = (-WEST, -SOUTH)
    if east:
        point = itacart.direct_geodesic(*point, 90.0 if east > 0 else 270.0, abs(east))
    if north:
        point = itacart.direct_geodesic(*point, 0.0 if north > 0 else 180.0, abs(north))
    return point


def leb128(number):
    """A whole number in groups of 7 bits, the lowest first; the first bit of each byte says whether there is another one."""
    out = bytearray()
    while True:
        low, number = number & 0x7F, number >> 7
        out.append(low | (0x80 if number else 0))
        if not number:
            return bytes(out)


def zigzag(number):
    """0, −1, 1, −2, 2, … as 0, 1, 2, 3, 4, …: small numbers stay small with either sign."""
    return 2 * number if number >= 0 else -2 * number - 1


def rounded(value):
    """To the nearest whole number, and a half away from zero, as the specification says."""
    return int(math.copysign(math.floor(abs(value) + 0.5), value))


def blob(modality, values):
    header = bytes([0xC9, 1, MODALITIES[modality], QUANTITY, UNIT, REFERENCE, INTERPOLATION]) + len(values).to_bytes(2, "big")
    names, blocks, before = {"SINGLE": ["value"], "VECTOR": ["first"], "BASE_HEIGHT": ["base", "height"]}[modality], [], None
    for i, value in enumerate(values):
        difference = modality == "VECTOR" and i > 0
        number = value - before if difference else value
        sign = "" if not difference or number == 0 else "+" if number > 0 else MINUS
        blocks.append({"kind": "difference" if difference else names[i], "value": f"{sign}{abs(number):,}", "hex": leb128(zigzag(number)).hex()})
        before = value
    data = header + b"".join(bytes.fromhex(block["hex"]) for block in blocks)
    fields = [header[k:k + 1].hex() for k in range(7)] + [header[7:].hex()]
    return data, {"header": fields, "count": str(len(values)), "blocks": [block | {"bytes": len(block["hex"]) // 2} for block in blocks]}


def ring_of(corners, values=None):
    """The ring densified with the step, in cells, in the canonical order; and one value per vertex, on the line between those of the corners."""
    cells, heights = [], []
    for i, corner in enumerate(corners):
        points = itacart.densify_segment(corner, corners[(i + 1) % len(corners)], STEP)
        pieces = len(points) - 1
        for k in range(pieces):  # the last point is the first one of the next edge
            cells.append(itacart.geo_to_cell(*points[k], FINEST))
            if values:
                start, end = values[i], values[(i + 1) % len(corners)]
                heights.append(start + rounded((end - start) * k / pieces))
    [canonical] = itacart.canonicalize_rings([cells])
    turn = cells.index(canonical[0])
    if canonical != cells[turn:] + cells[:turn]:
        raise SystemExit("example: the canonical ring is not the same ring from another vertex")
    return canonical, heights[turn:] + heights[:turn]


def meters(centimeters):
    return f"{centimeters / 100:.2f} m"


def encoded(rings, type="POLYGON"):
    return itacart.encode_geometry(rings, geometry_type=type, max_segment_m=STEP, resolution=FINEST)


def objects():
    surface, _ = ring_of([at(4000 * math.cos(math.pi * k / 8), 4000 * math.sin(math.pi * k / 8)) for k in range(16)])
    section, heights = ring_of([at(-4560, -600), at(-1560, -150), at(-1560, 150), at(-4560, 600)], [66000, 60000, 60000, 66000])
    mast = [itacart.geo_to_cell(*at(-900, 400), FINEST)]
    found = {}
    for id, ring, geometry, type, modality, values in (
        ("surface", surface, "POLYGON", "ZONING", "SINGLE", [64500]), ("approach", section, "POLYGON", "ZONING", "VECTOR", heights), ("mast", mast, "POINT", "INFRASTRUCTURE", "BASE_HEIGHT", [61230, 3500]),
    ):
        vertical, said = blob(modality, values)
        found[id] = {"type": type, "modality": modality, "vertices": str(len(ring)), "vertical": str(len(vertical)), "geometry": str(len(encoded([ring], geometry))), **said}
    geometry_hash, name = itacart.geometry_hash(encoded([section])), subtype("PBZPA")
    found["approach"] |= {"flat": short(record_id(geometry_hash, "ZONING", name)), "tall": short(record_id(geometry_hash, "ZONING", name, bytes.fromhex(digest(blob("VECTOR", heights)[0]))))}
    return found, heights


def figures():
    found, heights = objects()
    # The side view: the threshold in the middle, 3,000 m in 112.5 units and 60 m in 90, with the heights exaggerated.
    up = lambda centimeters: round(135 - 1.5 * (centimeters / 100 - 600), 1)
    low, high = min(heights), max(heights)
    return {
        "vertical": {
            "objects": found, "headerBytes": HEADER, "step": f"{STEP} m",
            "heights": {"surface": meters(64500), "base": meters(61230), "mast": meters(3500), "from": meters(low), "to": meters(high)},
            "labels": {"surface": f"{645} m", "from": f"{low // 100}", "to": f"{high // 100} m"},
            "drawing": {"surface": f"M20.0 {up(64500)} H320.0", "approach": f"M170.0 {up(low)} L282.5 {up(high)}", "mast": f"M237.5 {up(61230)} V{up(61230 + 3500)}", "ends": [up(61230 + 3500), up(61230)]},
        },
        "vertical-order": {"values": [{"name": f"v{i}", "value": meters(value)} for i, value in enumerate(heights, 1)], "vertices": str(len(heights))},
    }
