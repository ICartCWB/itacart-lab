"""Ledger limits: the bytes of a polygon in the usual formats and the gas to store them, and a hash on the ledger for a file elsewhere."""
import math
from decimal import Decimal

from geographiclib.geodesic import Geodesic

from .formats import FORMATS, digest, rounded, write
from .polygon import MIDDLE
from .zoo import ZOO, bar, degrees, fit, local, meters_of_a_degree, path

# The polygon has seven vertices; the others are synthetic, a wavy ring around it.
VERTICES = (7, 25, 50, 100, 250, 500, 1000, 2000, 5000, 10000)
# The most bytes of code that a contract can have (EIP-170), and the gas to write a byte of code or a new word of storage.
CONTRACT, CODE_BYTE, WORD, WORD_BYTES = 24576, 200, 20000, 32
# The gas target of a block of the Avalanche C-Chain over a window of 10 seconds, until ACP-176 made it dynamic in 2025.
STATIC_TARGET = 15_000_000


def wavy(count):
    """Meters to the east and to the north of the middle: a ring of 70 m with five large waves and seventeen small ones."""
    turns = [2 * math.pi * number / count for number in range(count)]
    radii = [70 * (1 + 0.18 * math.sin(5 * turn) + 0.06 * math.sin(17 * turn)) for turn in turns]
    return [(radius * math.cos(turn), radius * math.sin(turn)) for radius, turn in zip(radii, turns)]


def on_the_ground(points):
    east, north = meters_of_a_degree(MIDDLE[1])
    return [(MIDDLE[0] + Decimal(x / east), MIDDLE[1] + Decimal(y / north)) for x, y in points]


def size(points, form):
    count = len(write(points, form, decimals=8 if form == "wkb" else 7))
    gas = {"code": count * CODE_BYTE, "words": math.ceil(count / WORD_BYTES) * WORD}
    texts = {"text": f"{count:,}", "codeText": f"{gas['code']:,}", "wordsText": f"{gas['words']:,}"}
    return {"bytes": count, "contract": count <= CONTRACT, "limits": f"{count / CONTRACT:.1f}", **gas, **texts}


def polygons():
    found = []
    for count in VERTICES:
        zoo = count == len(ZOO)
        points = list(ZOO.values()) if zoo else on_the_ground(wavy(count))
        # The drawing has no more than 360 vertices, one for each degree.
        shape = [local(point, MIDDLE) for point in points] if zoo else wavy(min(count, 360))
        draw = fit(shape, box=172, center=100) if zoo else (lambda point: (100 + point[0], 100 - point[1]))
        found.append({"vertices": count, "count": f"{count:,}", "drawing": path(map(draw, shape)), "formats": {form: size(points, form) for form in FORMATS}})
    return found


def files():
    """The hash of the file as it was registered, and the one of the same file with a vertex moved 1 cm to the east."""
    step = 0.01
    points = rounded(ZOO.values(), 8)
    longitude, latitude = degrees(points[2])
    moved = Geodesic.WGS84.Direct(latitude, longitude, 90, step)
    edited = [*points[:2], (Decimal(moved["lon2"]), Decimal(moved["lat2"])), *points[3:]]
    registered, changed = digest(write(points, "wkb")), digest(write(edited, "wkb"))
    # The page shows the start of each hash; the start is written here, so that the page says nothing that the build did not write.
    return {"registered": registered, "edited": changed, "registeredShort": f"0x{registered[:16]}…", "editedShort": f"0x{changed[:16]}…",
            "bytes": len(write(points, "wkb")), "moved": bar(step)["text"]}


def figures():
    return {
        "ledger-polygons": {"contract": CONTRACT, "contractText": f"{CONTRACT:,}", "wordText": f"{WORD:,}", "staticTarget": f"{STATIC_TARGET:,}",
                            "hash": {"bytes": WORD_BYTES, "words": WORD, "wordsText": f"{WORD:,}"}, "polygons": polygons()},
        "ledger-files": files(),
    }
