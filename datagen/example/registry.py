"""Registration: the identities of the blob of the polygon as each type of record, where blobs of other sizes go, and the count of its area tokens.

Nothing here comes from a network: the values follow the rules of the contract, and the page says that the record is not registered.
"""
import math

import itacart
from shapely.geometry import Point, Polygon, box

from .formats import digest
from .geometryblob import CELLS, encode, short
from .ledger_limits import CONTRACT, on_the_ground, wavy
from .zoo import FINEST, cell, place

# The types of a record by their number in the contract, and the subtypes of the example.
TYPES = {"PROPERTY": 1, "ZONING": 2, "INFRASTRUCTURE": 3}
RECORDS = {"property": ("PROPERTY", None), "military": ("ZONING", "CIVIL_MILITARY"), "administrative": ("ZONING", "ADMINISTRATIVE_OM"), "psz": ("INFRASTRUCTURE", "PSZ")}
# Below this size a blob stays in the storage of the registry; a data contract holds one byte less than its limit, which the first byte takes.
INLINE, DATA_CONTRACT = 96, CONTRACT - 1
BLOB = encode(list(CELLS.values()))


def subtype(name):
    return bytes.fromhex(digest(name.encode())) if name else bytes(32)


def record_id(geometry_hash, type, subtype_id, vertical_hash=b""):
    """keccak256(abi.encode(geometryHash, polygonType, subtypeId[, verticalHash])): each value in a word of 32 bytes."""
    return digest(geometry_hash + TYPES[type].to_bytes(32, "big") + subtype_id + vertical_hash)


def records():
    found = {}
    for id, (type, name) in RECORDS.items():
        found[id] = {"type": type, "code": str(TYPES[type]), "subtype": name or "", "subtypeId": short(subtype(name).hex()) if name else "0x00…00", "recordId": short(record_id(itacart.geometry_hash(BLOB), type, subtype(name)))}
    return found


def sizes():
    """The blob of the polygon and those of synthetic rings around it, on an axis from 1 byte to the code of one contract."""
    along = lambda count: round(100 * min(1, math.log(count) / math.log(CONTRACT)), 2)
    found = []
    for count in (len(CELLS), 100, 10000, 20000):
        data = BLOB if count == len(CELLS) else encode([cell(point, FINEST) for point in on_the_ground(wavy(count))])
        found.append({"vertices": f"{count:,}", "bytes": f"{len(data):,}", "where": "inline" if len(data) < INLINE else "contract" if len(data) <= DATA_CONTRACT else "stages", "wide": along(len(data))})
    if {one["where"] for one in found} != {"inline", "contract", "stages"}:
        raise SystemExit("example: the sizes do not show the three ways to store a blob")
    return {"blobs": found, "inline": str(INLINE), "most": f"{DATA_CONTRACT:,}", "limit": f"{CONTRACT:,}", "marks": [along(INLINE), along(DATA_CONTRACT)]}


def counting():
    """A scheme of the count, not to scale: a parcel over square cells, each one counted if the point at its middle is inside."""
    parcel, cells = Polygon([(46, 34), (238, 22), (266, 138), (70, 150)]), []
    for x in range(10, 290, 20):
        for y in range(6, 166, 20):
            square, middle = box(x, y, x + 20, y + 20), Point(x + 10, y + 10)
            look = "" if not square.intersection(parcel).area else "in" if parcel.contains(square) else "edge" if parcel.contains(middle) else "out"
            cells.append({"at": place(x, y), "look": look})
    count = lambda look: sum(one["look"] == look for one in cells)
    return {"parcel": "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in list(parcel.exterior.coords)[:-1]) + " Z", "cells": cells, "numbers": {look: str(count(look)) for look in ("in", "edge", "out")}, "counted": str(count("in") + count("edge"))}


def figures():
    return {
        "registry": {"geometryHash": short(itacart.geometry_hash(BLOB).hex()), "bytes": str(len(BLOB)), "tokens": f"{itacart.count_cells_in_blob(BLOB, FINEST):,}", "records": records(), "inline": str(INLINE), "most": f"{DATA_CONTRACT:,}"},
        "registry-storage": sizes(), "registry-counting": counting(),
    }
