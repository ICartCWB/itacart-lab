"""Geometric equivalence: the same polygon written in 252 ways, and what changes in each one."""
import itertools
import math

from .formats import FORMATS, WRITERS, digest, rounded, write
from .polygon import drawn
from .zoo import ZOO, bar, distance, local, place

DECIMALS = (8, 7, 6)
POINTS = list(ZOO.values())


def turned(start, clockwise):
    """The ring from another vertex, in one direction or in the other."""
    ring = POINTS[start:] + POINTS[:start]
    return [ring[0], *reversed(ring[1:])] if clockwise else ring


def spelling(start, clockwise, form, writer, decimals):
    data = write(turned(start, clockwise), form, writer, decimals)
    return {"text": data.hex() if form == "wkb" else data.decode(), "bytes": len(data), "hash": digest(data)}


def moved(decimals):
    """The vertex that a rounding moves the most, in a square of 140 where the bar is 5 cm; nothing where no vertex moves."""
    far, name = max((distance(point, written), name) for (name, point), written in zip(ZOO.items(), rounded(POINTS, decimals)))
    if far == 0:
        return None
    east, north = local(rounded([ZOO[name]], decimals)[0], ZOO[name])
    scale = 58 / max(abs(east), abs(north))
    return {"vertex": name, "distance": f"{far * 1000:.1f} mm", "to": place(70 + east * scale, 70 - north * scale), "bar": round(0.05 * scale, 1), "barText": bar(0.05)["text"]}


def arrows():
    """The middle of each edge and its direction in the drawing, counterclockwise."""
    ring = [place(*drawn(point)) for point in POINTS]
    return [[*place((x + u) / 2, (y + v) / 2), round(math.degrees(math.atan2(v - y, u - x)), 1)] for (x, y), (u, v) in zip(ring, ring[1:] + ring[:1])]


def name(start, clockwise, form, writer, decimals):
    """The choices of a spelling, as the page asks for it: V3 clockwise wkb second 6. The writer is the first or the second one of its format."""
    return f"{list(ZOO)[start]} {'clockwise' if clockwise else 'counterclockwise'} {form} {('first', 'second')[writer]} {decimals}"


def figures():
    choices = itertools.product(range(len(POINTS)), (False, True), FORMATS, WRITERS, DECIMALS)
    spellings = {name(*choice): spelling(*choice) for choice in choices}
    return {"geometric-equivalence": {
        "decimals": DECIMALS, "spellings": spellings, "hashes": len({one["hash"] for one in spellings.values()}),
        "moved": {decimals: moved(decimals) for decimals in DECIMALS}, "arrows": arrows(),
    }}
