"""The home: the polygon from its seven coordinates to the bytes and to the hash of the ledger."""
import itacart

from .formats import digest, rounded
from .inside_a_cell import area, codes
from .zoo import FINEST, LEVELS, ZOO, bar, cell, corners, local, path, place, side, signed

# A hundred meters are 173 units. The lattice of the background has the cells of level 6, and the ones of the vertices are of level 7.
SCALE, LATTICE, AROUND_THE_VERTICES = 1.73, 6, 7
CELLS = {name: cell(vertex, FINEST) for name, vertex in ZOO.items()}
# The bytes of the header, and the ones of the structure of a polygon of one ring: the number of rings, the role of this one and its vertices.
HEADER, STRUCTURE = 9, 5


def drawing():
    middle = tuple((min(axis) + max(axis)) / 2 for axis in zip(*ZOO.values()))
    draw = lambda point: (280 + local(point, middle)[0] * SCALE, 280 - local(point, middle)[1] * SCALE)
    shape = lambda ring: path(map(draw, ring))
    # All seven vertices are in one cell of 500 m, and the lattice is the cells of 50 m in it.
    shared = itacart.common_ancestor(itacart.compose(CELLS.values()))
    return {
        "outline": shape(ZOO.values()), "vertices": [place(*draw(vertex)) for vertex in ZOO.values()],
        "lattice": [shape(corners(name)) for name in itacart.get_descendants(shared, LATTICE)],
        "cells": [shape(corners(cell(vertex, AROUND_THE_VERTICES))) for vertex in ZOO.values()],
        "scale": {"text": bar(100)["text"], "length": round(100 * SCALE, 1)},
    }


def spelling(start, writer):
    """The positions of the ring from a vertex, closed, with 6 decimals."""
    names, comma = list(ZOO), ", " if writer else ","
    ring = rounded(ZOO.values(), 6)
    ring = ring[start:] + ring[:start + 1]
    text = f"[{comma.join(f'[{x}{comma}{y}]' for x, y in ring)}]"
    hash = digest(text.encode())
    return {"start": names[start], "spaces": bool(writer), "text": text[:text.index("]", text.index("]") + 1) + 2], "hash": hash, "short": f"#{hash[:8]}…"}


def blob():
    data = itacart.encode_geometry([list(CELLS.values())], max_segment_m=500)
    if data[HEADER:HEADER + STRUCTURE] != bytes((0, 1, 0, 0, len(ZOO))):
        raise SystemExit("example: the blob is not divided as the page says")
    parts = {"header": data[:HEADER], "structure": data[HEADER:HEADER + STRUCTURE], "vertices": data[HEADER + STRUCTURE:]}
    hash = itacart.geometry_hash(data).hex()
    return {"bytes": len(data), "parts": {name: part.hex(" ") for name, part in parts.items()}, "sizes": {name: len(part) for name, part in parts.items()},
            "hash": hash, "short": f"0x{hash[:8]}…{hash[-8:]}"}


def ladder(name):
    """A vertex from its cell around the vertices down to its cell of level 13: the side of each cell, its area at the last one, and the code that each
    level adds, after its parenthesis."""
    parts = itacart.split_components(CELLS[name])
    return [{"level": level, "side": side(level) if level < FINEST else f"{side(level)}²", "code": f"({parts[level]}"} for level in range(AROUND_THE_VERTICES, FINEST + 1)]


def figures():
    names = {name: vertex for vertex, name in CELLS.items()}
    common = itacart.get_resolution(itacart.common_ancestor(itacart.compose(CELLS.values())))
    first = itacart.split_components(CELLS["V1"])
    positions = dict(zip(ZOO, rounded(ZOO.values(), 5)))
    return {
        "home-drawing": drawing(),
        "home-values": {
            "vertices": {name: {"longitude": signed(x), "latitude": str(y), "cell": CELLS[name]} for name, (x, y) in positions.items()},
            "spellings": [spelling(0, 0), spelling(2, 0), spelling(0, 1)],
            "sides": [side(level) for level in LEVELS],
            "common": common,
            # The part of the identifiers that the seven share, as the page writes it, and as an identifier begins; and the rest of each one.
            "shared": f"{first[0]} {first[1]} · " + " · ".join(first[2:common + 1]),
            "sharedStart": f"{first[0]}(" + "(".join(first[1:common + 1]) + "(…",
            "endings": {name: codes(CELLS[name], common) for name in ZOO},
            "ladder": ladder("V1"),
            # The identifier of the first vertex as the ladder writes it: what the levels above the ladder say, and in bold what the ladder adds.
            "ladderCell": {"above": "(".join(first[:AROUND_THE_VERTICES]) + "(", "added": CELLS["V1"][len("(".join(first[:AROUND_THE_VERTICES])) + 1:]},
            "lattice": {"level": LATTICE, "side": side(LATTICE)},
            # The areas of a few levels, round in the decimal system.
            "areas": [area(level) for level in (1, 3, 9, FINEST)],
            "canonical": [names[name] for name in itacart.canonicalize_rings([list(CELLS.values())])[0]],
            "blob": blob(),
        },
    }
