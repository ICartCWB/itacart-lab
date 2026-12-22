"""The ITACaRT grid: one cell split at each level, the scheme of the plane, the cells of the two borders, and the same parallelogram in three places.

land.csv is the land under the five maps, clipped from Natural Earth 1:50m, which is in the public domain, and tools/guards.json declares it. The
maps show what Figs. 5 and 8 of Silva, Dietzsch and Shiguemori (2025) show; every line of the grid and every limit on them comes from the library.
"""
import csv
import math
from pathlib import Path

import itacart

from .inside_a_cell import area, codes
from .zoo import FINEST, LEVELS, ZOO, cell, path, place, side

LAND = Path(__file__).with_name("land.csv")
# West, south, east and north of each map, in degrees; the longitudes go on after 180.
WINDOWS = {
    "chukotka": (173.9, 60.9, 193.7, 75.4), "fiji": (174.9, -25.9, 186.9, -11.4),
    "italy": (5.6, 35.2, 20.4, 48.11), "china": (117.0, 27.1, 129.9, 39.7), "kamchatka": (152.7, 50.85, 172.4, 63.26),
}
# The place of each angle, on the land or at sea near the middle of its map.
PLACES = {"italy": (12.5, 42.0), "china": (124.0, 33.0), "kamchatka": (160.0, 56.0)}
# The level-1 cells of the three panels of the borders: a triangle and two trapezoids.
BORDERS = {"meridian": "NE(0000/0498)", "north": "NE(1412/0501)", "equator": "NE(2001/0027)"}
BASE = itacart.cell_size(1)


def land():
    found = {}
    with LAND.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            found.setdefault(row["window"], {}).setdefault(row["ring"], []).append((float(row["longitude"]), float(row["latitude"])))
    return {name: list(rings.values()) for name, rings in found.items()}


def line(points):
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in (place(*point) for point in points))


def split(level):
    """The parent of the cell of V1 at a level, divided into its children, as a drawing of 520 by 270 on the plane, where every cell of a level is
    the same parallelogram. West is to the left, so the codes of the northwest quadrant grow from the right."""
    parent, size = cell(ZOO["V1"], level - 1), itacart.cell_size(level)
    ratio = round(itacart.cell_size(level - 1) / size)
    x0, y0 = itacart.cell_to_sinusoidal(parent)
    unit = 250 / ratio
    draw = lambda west, north: (260 - west * unit + north * unit, 260 - north * unit)
    children = []
    for child in itacart.get_children(parent, flatten=True):
        x, y = itacart.cell_to_sinusoidal(child)
        north = round((y - y0) / size)
        # The first corner is a step to the east for each step to the north: the oblique sides of this quadrant go that way.
        west = round((x0 - x) / size) + north
        ring = [draw(west + 1, north), draw(west, north), draw(west, north + 1), draw(west + 1, north + 1)]
        middle = [sum(axis) / 4 for axis in zip(*ring)]
        children.append({"code": f"({itacart.split_components(child)[-1]}", "d": path(ring), "at": place(*middle)})
    return children


def written(name):
    """Whether the library writes a cell in bits. It does not for the polar caps, which are a row of their own after the last one."""
    try:
        return bool(itacart.serialize_to_blob(name))
    except itacart.InvalidIndexError:
        return False


def table():
    """The levels of the grid, with the scales for which the library names each one."""
    last = max(column for column in range(2100) if itacart.is_valid_cell(f"NE({column:04}/0000)"))
    row = max(row for row in range(1100) if written(f"NE(0000/{row:04})"))
    for level in LEVELS:
        alphabet = [f"({code}" for code in itacart.refinement_alphabet(level)] if level > 1 else ["0000/0000", f"{last}/{row:04}"]
        yield {
            "level": level, "side": side(level), "area": area(level), "codes": [alphabet[0], alphabet[-1]], "ratio": f"1:{itacart.refinement_ratio(level)}" if level > 1 else "",
            "visualization": f"1:{itacart.VISUALIZATION_SCALE[level]:,}", "analysis": f"1:{itacart.ANALYSIS_SCALE[level]:,}",
        }


def quadrants():
    """The outline of the globe on the plane, for the scheme of the four quadrants."""
    rim = [(120 * math.cos(math.radians(phi)), phi) for phi in range(-90, 91, 5)]
    return line([(160 + x, 140 - y / 0.9) for x, y in rim] + [(160 - x, 140 - y / 0.9) for x, y in reversed(rim)]) + " Z"


def trapezoid(name, unit, at):
    """A cell cut by the antimeridian, on the plane, with the parallelogram that it would be and the border."""
    x0, y0 = itacart.cell_to_sinusoidal(name)
    draw = lambda point: (at[0] + (point[0] - x0) / BASE * unit, at[1] - (point[1] - y0) / BASE * unit)
    limit = lambda y: itacart.geodetic_to_sinusoidal(180.0, itacart.sinusoidal_to_geodetic(0.0, y)[1])[0]
    border = [(limit(y0 + north * BASE), y0 + north * BASE) for north in (-0.35 + 1.7 * step / 40 for step in range(41))]
    right, top = limit(y0), limit(y0 + BASE)
    # Which of its two horizontal sides is longer than the one of the parallelogram.
    longer = [(x0 + BASE, y0), (right, y0)] if right > x0 + BASE else [(x0, y0 + BASE), (top, y0 + BASE)]
    return {
        "cell": path([draw((x0, y0)), draw((right, y0)), draw((top, y0 + BASE)), draw((x0 - BASE, y0 + BASE))]),
        "whole": path([draw(point) for point in ((x0, y0), (x0 + BASE, y0), (x0, y0 + BASE), (x0 - BASE, y0 + BASE))]),
        "border": line([draw(point) for point in border]), "longer": line([draw(point) for point in longer]),
        "side": "lower" if right > x0 + BASE else "upper",
    }


def borders():
    found = {}
    for name, id in BORDERS.items():
        square = itacart.effective_cell_area(id)
        _, latitude = itacart.sinusoidal_to_geodetic(0.0, itacart.cell_to_sinusoidal(id)[1])
        found[name] = {"id": id, "area": f"{square / BASE**2:.3g}", "square": f"{square / 1e6:.4g} km²", "equal": itacart.is_equal_area_cell(id), "shape": itacart.cell_shape(id), "latitude": f"{latitude:.1f}°"}
    found["north"] |= trapezoid(BORDERS["north"], 72, (120.2, 150))
    found["equator"] |= trapezoid(BORDERS["equator"], 100, (160, 160))
    return found


def mercator(latitude):
    """The ordinate of a parallel in degrees of the equator. The maps are conformal, so that an angle on them is the angle on the ground."""
    phi, e = math.radians(latitude), math.sqrt(itacart.WGS84_E2)
    return math.degrees(math.atanh(math.sin(phi)) - e * math.atanh(e * math.sin(phi)))


def sheet(name, width, flat=False):
    """How to draw a window: a function of longitude and latitude, and the height of the drawing."""
    west, south, east, north = WINDOWS[name]
    unit, up = width / (east - west), (lambda latitude: latitude) if flat else mercator
    return lambda point: ((point[0] - west) * unit, (up(north) - up(point[1])) * unit), round((up(north) - up(south)) * unit)


def ground(name, draw, rings):
    return "".join(path([draw(point) for point in ring]) for ring in rings[name])


def zones(rings):
    """The two areas in which an eastern quadrant goes on after the antimeridian."""
    found = {}
    for name, zone in itacart.EXTENSION_ZONES.items():
        name = name.lower()
        draw, height = sheet(name, 640, flat=True)
        x, limit = draw((180, 0))[0], draw((zone.lon_limit + 360, 0))[0]
        top, bottom = draw((0, zone.lat_max))[1], draw((0, zone.lat_min))[1]
        degrees = lambda value, letters: f"{abs(value):g}° {letters[value < 0]}"
        found[name] = {
            "quadrant": zone.quadrant, "height": height, "land": ground(name, draw, rings),
            "area": path([(x, top), (limit, top), (limit, bottom), (x, bottom)]), "line": line([(x, 0), (x, top), (limit, top), (limit, bottom), (x, bottom), (x, height)]),
            "x": [round(x), round(limit)], "y": [round(top), round(bottom)],
            "limit": degrees(zone.lon_limit, "EW"), "from": degrees(min(zone.lat_min, zone.lat_max, key=abs), "NS"), "to": degrees(max(zone.lat_min, zone.lat_max, key=abs), "NS"),
        }
    return found


def shapes(rings):
    """The grid over three places of the northeast quadrant: one line in every ten of the 10 km cells, and the angle of the cell at a place."""
    step, found = 10 * BASE, {}
    for name, place_ in PLACES.items():
        west, south, east, north = WINDOWS[name]
        draw, height = sheet(name, 390)
        plane = itacart.geodetic_to_sinusoidal
        low, high = plane(0.0, south)[1], plane(0.0, north)[1]
        lines = [line([(0, y), (390, y)]) for y in (draw((0, itacart.sinusoidal_to_geodetic(0.0, k * step)[1]))[1] for k in range(math.ceil(low / step), math.floor(high / step) + 1))]
        sums = [sum(plane(lon, lat)) for lon in (west, east) for lat in (south, north)]
        heights = [low + (high - low) * k / 24 for k in range(25)]
        for k in range(math.floor(min(sums) / step), math.ceil(max(sums) / step) + 1):
            # Along an oblique side of the quadrant, what a step gains to the north it loses to the east.
            seen = [draw(itacart.sinusoidal_to_geodetic(k * step - y, y)) for y in heights if k * step - y < plane(179.9, itacart.sinusoidal_to_geodetic(0.0, y)[1])[0]]
            seen = [point for i, point in enumerate(seen) if any(-60 <= other[0] <= 450 for other in seen[max(0, i - 1):i + 2])]
            if len(seen) > 1:
                lines.append(line(seen))
        x, y = plane(*place_)
        row, slant = math.floor(y / step) * step, math.floor((x + y) / step) * step
        corners = [(slant - row, row), (slant - row + step, row), (slant - row, row + step), (slant - row - step, row + step)]
        id = itacart.geo_to_cell(*place_, 1)
        found[name] = {
            "height": height, "land": ground(name, draw, rings), "grid": "".join(lines), "one": path([draw(itacart.sinusoidal_to_geodetic(*corner)) for corner in corners]),
            "angle": f"{itacart.cell_base_angle(id):.1f}°", "area": f"{itacart.effective_cell_area(id) / 1e6:.4g} km²", "id": id,
        }
    return {"spacing": f"{step / 1000:.0f} km", "places": found}


def figures():
    finest, rings = cell(ZOO["V1"], FINEST), land()
    parts = codes(finest)
    levels = list(table())
    ratios = {}
    for one in levels[1:]:
        divided = split(one["level"])
        if ratios.setdefault(one["ratio"], divided) != divided:
            raise SystemExit(f"example: the cells of level {one['level']} are not divided as those of the other levels")
    return {
        "grid": {
            "quadrant": itacart.split_components(finest)[0], "codes": parts, "levels": levels, "splits": ratios, "globe": quadrants(), "quadrants": list(itacart.QUADRANTS),
            # The two areas that the page writes in hectares, as the paper writes them.
            "squareMeters": [f"{itacart.nominal_cell_area(level):,.0f} m²" for level in (4, 5)],
        },
        "grid-borders": {**borders(), "zones": zones(rings)},
        "grid-shapes": shapes(rings),
    }
