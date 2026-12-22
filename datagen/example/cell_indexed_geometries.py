"""Cell-indexed geometries: the polygon written as the cells of its vertices, and as the cells that cover it."""
import itacart
from shapely.geometry import Polygon

from .polygon import drawn
from .zoo import FINEST, MINUS, ZOO, cell, corners, degrees, distance, fit, length, local, measure, path, place, side

LEVELS = range(4, FINEST + 1)
# The coverage is counted while its cells have a size that a map shows, and drawn while they can be told apart.
COUNTED = range(5, 11)
DRAWN = range(5, 9)


def change(part, whole):
    """A difference in percent, with its sign; one that rounds to zero has none."""
    text = f"{100 * (part - whole) / whole:+.2f}"
    return f"{'0.00' if float(text) == 0 else text.replace('-', MINUS)}%"


def rebuilt(level):
    """The polygon through the centroids of the cells of its vertices. A cell that follows itself is written once."""
    names = {vertex: cell(point, level) for vertex, point in ZOO.items()}
    centroids = {name: itacart.cell_to_centroid(name) for name in names.values()}
    kept = {vertex: centroids[name] for vertex, name in names.items()}
    before = dict(zip(names, [None, *names.values()]))
    merged = [vertex for vertex, name in names.items() if name == before[vertex]]
    ring = [centroid for vertex, centroid in kept.items() if vertex not in merged]
    polygon = len(ring) > 2
    area = measure(ring)[1] if polygon else None
    return {
        "level": level, "side": side(level), "cells": len(centroids),
        "drawing": "".join(path(map(drawn, corners(name))) for name in centroids),
        "polygon": path(map(drawn, ring)) if polygon else "",
        "shifts": " ".join("M{} {} L{} {}".format(*place(*drawn(point)), *place(*drawn(kept[vertex]))) for vertex, point in ZOO.items()),
        "largest": length(max(distance(point, kept[vertex]) for vertex, point in ZOO.items())),
        "reach": length(itacart.cell_max_uncertainty(names["V1"])),
        "area": f"{area:,.0f} m²" if polygon else None,
        "change": change(area, measure(ZOO.values())[1]) if polygon else None,
        "merged": merged,
        "zoom": [zoom(point, names[vertex]) for vertex, point in ZOO.items()],
    }


def zoom(vertex, name):
    """A vertex inside its cell, and how far it is from the centroid."""
    centroid = itacart.cell_to_centroid(name)
    ring = [local(point, centroid) for point in corners(name)]
    draw = fit(ring, box=400, center=280)
    marks = {"vertex": place(*draw(local(vertex, centroid))), "centroid": place(*draw((0, 0)))}
    # How many units of the drawing a meter is, for the zoom from the map and from one level to another.
    scale = draw((1, 0))[0] - draw((0, 0))[0]
    return {"scale": float(f"{scale:.6g}"), "cell": path(map(draw, ring)), **marks, "distance": length(distance(vertex, centroid))}


def coverage(level):
    """The cells whose centroid is inside the polygon. The finest levels are estimated: the area of the polygon over the one of a cell."""
    square = itacart.nominal_cell_area(level)
    polygon, counted = Polygon(map(degrees, ZOO.values())), level in COUNTED
    cells = itacart.count_internal_cells(polygon, level) if counted else round(measure(ZOO.values())[1] / square)
    names = list(itacart.iter_cells(itacart.polyfill(polygon, level))) if level in DRAWN else []
    if names and len(names) != cells:
        raise SystemExit(f"example: level {level} has {cells} cells, and {len(names)} would be drawn")
    return {
        "level": level, "side": side(level), "cells": cells, "count": f"{cells:,}", "counted": counted, "area": f"{cells * square:,.0f} m²",
        "drawing": "".join(path(map(drawn, corners(name))) for name in names),
    }


def counted_over_the_blob():
    """The level-13 cells of the stored geometry, counted one by one over its blob, whose vertices are the centroids of the vertex cells; and how
    many fewer they are than the estimate from the area of the polygon, in square centimeters. Both numbers are on the pages."""
    cells = itacart.count_cells_in_blob(itacart.encode_geometry([[cell(point, FINEST) for point in ZOO.values()]], max_segment_m=500), FINEST)
    fewer = coverage(FINEST)["cells"] - cells
    return {"cells": cells, "count": f"{cells:,}", "fewer": f"{fewer * itacart.nominal_cell_area(FINEST) * 1e4:,.0f} cm²"}


def figures():
    perimeter, area = measure(ZOO.values())
    return {
        "cell-indexed-polygon": {"vertices": len(ZOO), "area": f"{area:,.0f} m²", "perimeter": length(perimeter), "blob": counted_over_the_blob()},
        "cell-indexed-vertices": [rebuilt(level) for level in LEVELS],
        "cell-indexed-coverage": [coverage(level) for level in range(COUNTED[0], FINEST + 1)],
    }
