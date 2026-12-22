"""GeometryBlob and TreeBlob: the ring of the polygon in bits, field by field, as they are in the blob; the set of its cells and its commitment."""
import itacart

from .formats import digest
from .zoo import FINEST, ZOO, bar, cell

# The longest edge that the application writes without dividing it, in meters. No edge of the polygon is as long.
STEP = 500
CELLS = {name: cell(vertex, FINEST) for name, vertex in ZOO.items()}
# The fields of the header and of the structure of a ring, with their bits, in the order of the specification of the encoding.
HEADER = (("magic", 8), ("version", 8), ("profile", 4), ("edges", 4), ("densification", 4), ("mode", 4), ("step", 16), ("level", 4), ("type", 4), ("components", 16))
RING = (("parts", 16), ("role", 4), ("reserved", 4), ("vertices", 16))
ROLES = ("EXTERIOR", "INTERIOR")
QUADRANTS = ("NE", "NW", "SE", "SW")
SHARED, COLUMN, ROW = 4, 11, 10


def encode(ring):
    return itacart.encode_geometry([ring], max_segment_m=STEP)


class Bits:
    """The bits of a blob, read from the first one on."""

    def __init__(self, data):
        self.text, self.at = "".join(f"{byte:08b}" for byte in data), 0

    def read(self, count):
        self.at += count
        return self.text[self.at - count:self.at]


def codes(level):
    """The first and the last code of a level: 1 and 4 at the even ones, and a letter from A to E and a digit from 1 to 5 at the odd ones."""
    return ["(1", "(4"] if level % 2 == 0 else ["(A1", "(E5"]


def width(level):
    """The bits of a code: 2 at the even levels, with 4 children, and 5 at the odd ones, with 25."""
    return 2 if level % 2 == 0 else 5


def fields_of(name):
    """A cell in full: what each level says, its code, after its parenthesis as in the identifier, and its bits."""
    quadrant, base, *codes = itacart.split_components(name)
    column, row = base.split("/")
    yield {"level": 0, "part": "", "code": quadrant, "bits": f"{QUADRANTS.index(quadrant):02b}"}
    yield {"level": 1, "part": "column", "code": column, "bits": f"{int(column):0{COLUMN}b}"}
    yield {"level": 1, "part": "row", "code": row, "bits": f"{int(row):0{ROW}b}"}
    for level, code in enumerate(codes, 2):
        value = int(code) - 1 if level % 2 == 0 else ("ABCDE".index(code[0])) * 5 + int(code[1]) - 1
        yield {"level": level, "part": "", "code": f"({code}", "bits": f"{value:0{width(level)}b}"}


def size(fields):
    return sum(len(field["bits"]) for field in fields)


def vertices(bits, ring):
    """Each vertex as the blob writes it. The bits come from the blob, and have to be the ones of its cell."""
    names, before = {cell: name for name, cell in CELLS.items()}, None
    for cell_name in ring:
        full, shared = list(fields_of(cell_name)), None
        if before is not None:
            written = bits.read(SHARED)
            # The number of levels that are the same, from level 0 on: “0100” is five levels less one, 0 to 4.
            shared = {"through": int(written, 2), "bits": written, "with": names[before]}
        own = [field for field in full if shared is None or field["level"] > shared["through"]]
        if any(bits.read(len(field["bits"])) != field["bits"] for field in own):
            raise SystemExit(f"example: the blob does not write {cell_name} as the page says")
        before = cell_name
        quadrant, base, *codes = itacart.split_components(cell_name)
        yield {
            "name": names[cell_name], "codes": [quadrant, *(f"({code}" for code in codes)], "fields": full, "shared": shared,
            "own": size(own), "written": size(own) + (SHARED if shared else 0), "full": size(full),
        }


def by_section(vertex_bits):
    """The blob by section, in bits; the end is padded to a whole byte."""
    header, ring = (sum(count for _, count in part) for part in (HEADER, RING))
    used = header + ring + vertex_bits
    padding = -used % 8
    return {"header": header, "ring": ring, "vertices": vertex_bits, "padding": padding, "bits": used + padding, "bytes": (used + padding) // 8}


def blob():
    data = encode(list(CELLS.values()))
    said, bits = itacart.decode_geometry(data), Bits(data)
    read = {name: int(bits.read(count), 2) for name, count in (*HEADER, *RING)}
    [ring] = said["rings"]
    if (read["step"], read["level"], read["components"], read["parts"], read["vertices"]) != (STEP, said["resolution"], 1, 1, len(ring)):
        raise SystemExit("example: the header is not divided as the page says")
    found = list(vertices(bits, ring))
    sections = by_section(sum(vertex["written"] for vertex in found))
    if set(bits.text[bits.at:]) - {"0"} or (sections["bits"], sections["bytes"]) != (len(bits.text), len(data)):
        raise SystemExit("example: the sections are not the whole blob")
    values = {
        "magic": f"0x{read['magic']:02X}", "version": str(read["version"]), "profile": said["canonical_profile"], "edges": said["edge_model"],
        "densification": said["densification_model"], "mode": said["resolution_mode"], "step": bar(STEP)["text"], "level": str(read["level"]),
        "type": said["geometry_type"], "components": str(read["components"]), "parts": str(read["parts"]), "role": ROLES[read["role"]], "reserved": str(read["reserved"]),
        "vertices": str(read["vertices"]),
    }
    column, row = (field for field in found[0]["fields"] if field["level"] == 1)
    return {
        "bytes": len(data), "hex": data[:9].hex(), "vertices": found,
        "sections": {"prefix": sections, "full": by_section(sum(vertex["full"] for vertex in found))},
        "header": [{"field": name, "bits": count, "value": values[name]} for name, count in HEADER],
        "ring": [{"field": name, "bits": count, "value": values[name]} for name, count in RING],
        "widths": {"shared": SHARED, "quadrant": 2, "column": COLUMN, "row": ROW, "even": width(2), "odd": width(3)},
        "codes": {"even": codes(2), "odd": codes(3)},
        "base": f"{column['code']}/{row['code']}",
        **{part: {"code": field["code"], "hex": f"0x{int(field['bits'], 2):X}", "bits": field["bits"]} for part, field in (("column", column), ("row", row))},
        "tree": len(itacart.geometry_to_tree(data)),
    }


def short(hexadecimal):
    return f"0x{hexadecimal[:8]}…{hexadecimal[-6:]}"


def rings():
    """Two rings through the same four cells: the corners of a square of 8 m, at sea and far from the borders of the quadrant. A synthetic case, and
    not a parcel: the page shows only the hashes."""
    side, corner = 8, (20.0, 35.0)
    east = itacart.direct_geodesic(*corner, 90, side)
    ground = corner, east, itacart.direct_geodesic(*east, 0, side), itacart.direct_geodesic(*corner, 0, side)
    cells = [itacart.geo_to_cell(*point, FINEST) for point in ground]
    found = {}
    for name, order in (("simple", (0, 1, 2, 3)), ("crossed", (0, 2, 1, 3))):
        data = encode([cells[i] for i in order])
        found[name] = {"order": " ".join(str(i + 1) for i in order), "bytes": len(data), "blob": short(itacart.geometry_hash(data).hex()),
                       "tree": short(digest(itacart.geometry_to_tree(data)))}
    if found["simple"]["tree"] != found["crossed"]["tree"] or found["simple"]["blob"] == found["crossed"]["blob"]:
        raise SystemExit("example: the two rings are not one set of cells and two sequences")
    return {"side": bar(side)["text"], "cells": len(cells), "quadrant": "NE", **found}


def commitment():
    """The set of the vertex cells in 35 bytes, by section 17 of the specification: the magic byte of the tree, a zero, the quadrant and the keccak256
    of the quadrant and of the keys of the cells, sorted. A key is the bits of a cell in full, from the left of 9 bytes."""
    keys = set()
    for name in CELLS.values():
        bits = "".join(field["bits"] for field in fields_of(name))
        keys.add(int(bits.ljust(72, "0"), 2).to_bytes(9, "big"))
    quadrant = bytes([QUADRANTS.index("NW")])
    hash = digest(quadrant + b"".join(sorted(keys)))
    head = bytes([0xC7, 0x00]) + quadrant
    whole = head.hex() + hash
    return {"bytes": len(whole) // 2, "key": 9, "hashBytes": len(hash) // 2, "parts": [f"{byte:02X}" for byte in head], "quadrant": "NW", "short": f"{whole[:14]}…{whole[-6:]}", "hash": f"{hash[:8]}…{hash[-6:]}"}


def index():
    """The cells of the vertices as one compositional index, as Fig. 7b of the paper prints it, and where the codes of each vertex are in it."""
    text = itacart.compose(list(CELLS.values()))
    paths, at, stack, codes = {}, 0, [], []
    # Each code of the text, with the ones it is inside of.
    while at < len(text):
        if text[at] in "(),":
            if text[at] == "(":
                stack.append(codes[-1])
            elif text[at] == ")":
                stack.pop()
            at += 1
            continue
        end = at
        while end < len(text) and text[end] not in "(),":
            end += 1
        codes.append((at, end, tuple(stack)))
        at = end
    for name, cell_name in CELLS.items():
        parts = itacart.split_components(cell_name)
        [leaf] = [code for code in codes if [text[a:b] for a, b, _ in (*code[2], code)] == parts]
        paths[name] = [[a, b] for a, b, _ in (*leaf[2], leaf)]
    return {"text": text, "characters": len(text), "paths": paths}


def figures():
    return {"geometryblob": blob(), "geometryblob-rings": rings(), "geometryblob-commitment": commitment(), "geometryblob-index": index()}
