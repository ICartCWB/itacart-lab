"""Cells as vertices: the ring of the polygon from a spelling to one sequence of cells; where the vertex of a cell is read; and a long edge divided
along the geodesic."""
import itertools
import math

import itacart

from .geometric_equivalence import DECIMALS, POINTS, turned
from .geometryblob import STEP
from .formats import FORMATS, WRITERS, rounded
from .zoo import FINEST, ZOO, bar, cell, corners, distance, fit, length, local, path, place

NAMES = list(ZOO)
ORIGIN = POINTS[0]


# ---------------------------------------------------------------- from a spelling to the sequence


def sequence(start, clockwise, decimals):
    """The canonical sequence of a spelling: its ring counterclockwise, each vertex to its cell, and the least cell first."""
    ring = turned(start, clockwise)
    if clockwise:  # what ingestion does: the other direction, from the same vertex
        ring = [ring[0], *reversed(ring[1:])]
    [canonical] = itacart.canonicalize_rings([[cell(point, FINEST) for point in rounded(ring, decimals)]])
    return tuple(canonical)


def spellings():
    found = {choice: sequence(*choice) for choice in itertools.product(range(len(POINTS)), (False, True), DECIMALS)}
    orders, moved = {}, {}
    for decimals in DECIMALS:
        cells = {cell(point, FINEST): name for name, point in zip(NAMES, rounded(POINTS, decimals))}
        [one] = {found[choice] for choice in found if choice[2] == decimals}
        orders[decimals] = [cells[name] for name in one]
        moved[decimals] = sum(cell(point, FINEST) != name for point, name in zip(POINTS, cells))
    every = sorted(set(found.values()), key=lambda one: one != found[0, False, DECIMALS[0]])
    counts = {"starts": len(POINTS), "directions": 2, "formats": len(FORMATS), "writers": len(WRITERS), "decimals": len(DECIMALS)}
    return {
        "counts": counts, "spellings": math.prod(counts.values()), "sequences": len(every), "decimals": [str(decimals) for decimals in DECIMALS],
        "which": {decimals: every.index(found[0, False, decimals]) for decimals in DECIMALS}, "orders": orders, "moved": moved,
    }


def drawing():
    """The ring in 360 by 250, with the names outside it, and its longest edge."""
    ground = [local(point, ORIGIN) for point in POINTS]
    draw = lambda point: (fit(ground, box=182, center=125)(point)[0] + 55, fit(ground, box=182, center=125)(point)[1])
    ring = [draw(point) for point in ground]
    away = lambda x, y, far: (x + far * (x - 180) / math.hypot(x - 180, y - 125), y + far * (y - 125) / math.hypot(x - 180, y - 125))
    lengths = [distance(one, other) for one, other in zip(POINTS, POINTS[1:] + POINTS[:1])]
    k = max(range(len(POINTS)), key=lengths.__getitem__)
    (x, y), (u, v) = ring[k], ring[(k + 1) % len(ring)]
    side = math.hypot(u - x, v - y)
    if lengths[k] > STEP:
        raise SystemExit("example: an edge of the polygon is longer than the step")
    return {
        "ring": path(ring), "vertices": [place(*point) for point in ring], "names": [place(*away(*point, 18)) for point in ring],
        "longest": {"d": f"M{x:.1f} {y:.1f} L{u:.1f} {v:.1f}", "from": NAMES[k], "to": NAMES[(k + 1) % len(ring)], "length": f"{lengths[k]:.0f} m", "at": place((x + u) / 2 - 14 * (v - y) / side, (y + v) / 2 + 14 * (u - x) / side)},
    }


# ---------------------------------------------------------------- where the vertex is read


def millimeters(meters):
    return "0 mm" if meters < 5e-9 else f"{meters * 1000:.2f} mm"


def positions():
    """The finest cell of V1 on the ground, its origin corner and its centroid, and the farthest point of the cell from each."""
    name = cell(ZOO["V1"], FINEST)
    centroid, anchor = itacart.cell_to_centroid(name), itacart.cell_to_anchor(name)
    unit = 11000  # units of the drawing in a meter: 1 cm is 110
    draw = lambda point: (150 + local(point, centroid)[0] * unit, 126 - local(point, centroid)[1] * unit)
    ring, found = corners(name), {}
    for id, at in (("paper", anchor), ("library", centroid)):
        far = max(ring, key=lambda point: distance(at, point))
        # The two corners at the ends of the long diagonal are at the same distance from the centroid: the one to the northeast.
        farthest = distance(at, far)
        far = max((point for point in ring if abs(distance(at, point) - farthest) < 1e-7), key=lambda point: point[0])
        (x, y), (u, v) = draw(at), draw(far)
        found[id] = {"at": place(x, y), "far": f"M{x:.1f} {y:.1f} L{u:.1f} {v:.1f}", "from": millimeters(distance(at, anchor)), "farthest": millimeters(farthest)}
    if millimeters(itacart.cell_max_uncertainty(name)) != found["library"]["farthest"]:
        raise SystemExit("example: the reach of the cell is not the distance to its farthest corner")
    return {"cell": path([draw(point) for point in ring]), "bar": round(0.005 * unit), "barText": bar(0.005)["text"], "angle": f"{itacart.cell_base_angle(name):.0f}°", **found}


# ---------------------------------------------------------------- a long edge

LATITUDE = -23.0
LENGTHS = {2500: "2.5 km", 15000: "15 km", 102500: "102.5 km"}
STEPS = {10000: "10 km", 5000: "5 km", 1000: "1,000 m", 500: "500 m"}


def plane_gap(a, b):
    """The largest distance, on the plane of the projection, between the geodesic from one point to another and the straight segment: in the middle."""
    meters, azimuth = itacart.inverse_geodesic(*a, *b)
    middle = itacart.direct_geodesic(*a, azimuth, meters / 2)
    # The central meridian of the plane of the grid is the one of Greenwich.
    (x, y), (u, v), (p, q) = (itacart.geodetic_to_sinusoidal(*point) for point in (a, b, middle))
    return abs((u - x) * (q - y) - (v - y) * (p - x)) / math.hypot(u - x, v - y)


def along_the_parallel(start, meters):
    """The point of the same parallel to the east whose geodesic distance is that."""
    longitude = start[0]
    for _ in range(8):
        longitude += (meters - (itacart.inverse_geodesic(*start, longitude, start[1])[0] if longitude != start[0] else 0)) / (math.radians(1) * itacart.prime_vertical_radius(start[1]) * math.cos(math.radians(start[1])))
    return longitude, start[1]


def gap(meters):
    for unit, size, decimals in (("m", 1, 2), ("cm", 0.01, 1), ("mm", 0.001, 1)):
        if meters >= size:
            return f"{meters / size:.{decimals}f} {unit}"
    raise SystemExit(f"example: a gap of {meters} m is under a millimeter")


def width(meters):
    """The bar of a gap, on an axis from 1 mm to 100 m where each step is ten times the one before."""
    return round(20 * math.log10(meters / 0.001), 1)


def edges():
    start, found = (-45.0, LATITUDE), []
    # The geodesic of the drawing, which is not to scale: a curve from A to B, 44 deep in the middle.
    curve = lambda t: (20 + 280 * t, 44 + 176 * t * (1 - t))
    for meters in LENGTHS:
        # Three micrometers longer, so that a length that is five times a step is six pieces, by the rule, on every computer.
        end = along_the_parallel(start, meters + 3e-6)
        whole = plane_gap(start, end)
        for step in STEPS:
            points = itacart.densify_segment(start, end, step)
            pieces = len(points) - 1
            if pieces != meters // step + 1:
                raise SystemExit(f"example: {meters} m in steps of {step} m are {pieces} pieces")
            largest = max(plane_gap(one, other) for one, other in zip(points, points[1:]))
            drawn = [curve(k / pieces) for k in range(pieces + 1)]
            found.append({
                "pieces": pieces, "added": str(pieces - 1), "piece": f"{meters / pieces:,.1f}".removesuffix(".0") + " m", "whole": gap(whole), "gap": gap(largest),
                "wide": [width(whole), width(largest)], "header": f"{step:,} · 0x{step:04X}",
                "chord": "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in drawn), # Points, or ticks where they would touch.
                "dots": "".join(f"M{x - 3:.1f} {y:.1f}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" if pieces < 100 else f"M{x:.1f} {y - 4:.1f}v8" for x, y in drawn[1:-1]),
            })
    return {"latitude": f"{-LATITUDE:.0f}° S", "lengths": list(LENGTHS.values()), "steps": list(STEPS.values()), "edges": found, "ticks": ["1 mm", "1 cm", "10 cm", "1 m", "10 m", "100 m"]}


def figures():
    return {"canonicalization": {**spellings(), "drawing": drawing(), "step": bar(STEP)["text"]}, "canonicalization-position": positions(), "canonicalization-edges": edges()}
