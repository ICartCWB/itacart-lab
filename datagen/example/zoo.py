"""The zoo, the measures on the ellipsoid and the writing of the numbers, for the modules of the pages."""
import csv
import math
import pathlib
from decimal import Decimal

import itacart
from geographiclib.geodesic import Geodesic
from pyproj import Transformer

with (pathlib.Path(__file__).resolve().parent / "zoo.csv").open(encoding="utf-8", newline="") as file:
    ZOO = {row["vertex"]: (Decimal(row["longitude"]), Decimal(row["latitude"])) for row in csv.DictReader(file)}

MINUS = "\u2212"
LEVELS = range(1, 14)
FINEST = 13

# UTM zone 18N, where the zoo is.
TO_UTM = Transformer.from_crs("EPSG:4326", "EPSG:32618", always_xy=True)
FROM_UTM = Transformer.from_crs("EPSG:32618", "EPSG:4326", always_xy=True)


def degrees(point):
    """Longitude and latitude, in degrees, as the libraries take them."""
    return float(point[0]), float(point[1])


def cell(point, level):
    return itacart.geo_to_cell(*degrees(point), level)


def corners(name):
    """The four corners of a parallelogram of the grid, in degrees."""
    ring = itacart.cell_to_boundary(name)
    if len(ring) != 4:
        raise SystemExit(f"example: {name} has {len(ring)} corners, and an ordinary cell has four")
    return ring


def meters_of_a_degree(latitude):
    """The length of one degree of longitude and of one degree of latitude, on the ellipsoid, at a latitude."""
    phi = math.radians(float(latitude))
    return math.radians(1) * itacart.prime_vertical_radius(float(latitude)) * math.cos(phi), math.radians(1) * itacart.meridian_radius(float(latitude))


def local(point, origin):
    """Meters to the east and to the north of an origin, on the plane that touches the ellipsoid there: exact enough for a figure of a few hundred
    meters. The differences are taken in decimal, where a coordinate is what is written."""
    east, north = meters_of_a_degree(origin[1])
    return float(Decimal(point[0]) - Decimal(origin[0])) * east, float(Decimal(point[1]) - Decimal(origin[1])) * north


def distance(a, b):
    """The geodesic between two points, in meters."""
    return itacart.inverse_geodesic(*degrees(a), *degrees(b))[0]


def measure(points, surface=Geodesic.WGS84):
    """The perimeter and the area of a polygon whose edges are geodesics, in meters and in square meters."""
    polygon = surface.Polygon()
    for longitude, latitude in map(degrees, points):
        polygon.AddPoint(latitude, longitude)
    _, perimeter, area = polygon.Compute()
    return perimeter, abs(area)


# ---------------------------------------------------------------- how the numbers are written


def signed(number):
    """The text of a number, with the sign of subtraction and not the hyphen."""
    return str(number).replace("-", MINUS)


def length(meters):
    """A length in three significant digits, in the unit that suits it; in millimeters, with two decimals."""
    for unit, size in (("km", 1000), ("m", 1), ("cm", 0.01)):
        if meters >= size:
            text = f"{meters / size:#.3g}".rstrip(".")
            if "e" in text:
                raise SystemExit(f"example: {meters} m does not fit in three digits")
            return f"{text} {unit}"
    return f"{meters * 1000:.2f} mm"


def side(level):
    """The side of the cells of a level: 10 km, 50 cm."""
    meters = itacart.cell_size(level)
    for unit, size in (("km", 1000), ("m", 1), ("cm", 0.01)):
        if meters >= size:
            return f"{meters / size:.10g} {unit}"
    raise SystemExit(f"example: level {level} has no side")


# ---------------------------------------------------------------- drawings


def bar(meters):
    """A scale bar of a length: 1 mm, 50 cm, 200 m."""
    for unit, size in (("km", 1000), ("m", 1), ("cm", 0.01), ("mm", 0.001)):
        if meters >= size * (1 - 1e-9):
            return {"meters": meters, "text": f"{meters / size:.10g} {unit}"}
    raise SystemExit(f"example: no unit for {meters} m")


# The scale bars that a figure may have: 1, 2 or 5 times a power of ten, from a millimeter to half a kilometer.
BARS = [bar(float(f"{step * 10.0**power:.3g}")) for power in range(-3, 4) for step in (1, 2, 5)]


def ruler(scale, longest=150):
    """The scale bar of a drawing where a meter is that many units: the longest that fits."""
    chosen = [one for one in BARS if one["meters"] * scale <= longest][-1]
    return {"text": chosen["text"], "length": round(chosen["meters"] * scale, 1)}



def place(x, y):
    """A point of a drawing, to a tenth of a unit."""
    return [round(x, 1) + 0.0, round(y, 1) + 0.0]


def path(points):
    """A closed line, as the attribute “d” of a path."""
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in (place(*point) for point in points)) + " Z"


def fit(points, box, center):
    """How to draw points given in meters: the largest scale at which they fit in a square of that size, around the center of the drawing."""
    (west, east), (south, north) = ((min(axis), max(axis)) for axis in zip(*points))
    scale = box / max(east - west, north - south)
    middle = (west + east) / 2, (south + north) / 2
    return lambda point: (center + (point[0] - middle[0]) * scale, center - (point[1] - middle[1]) * scale)
