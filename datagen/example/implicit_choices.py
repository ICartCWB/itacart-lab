"""Area and implicit choices: the area of the polygon by four methods, and a long edge read along the parallel or along the geodesic."""
import math

import geographiclib
import itacart
import pyproj
import shapely
from geographiclib.geodesic import Geodesic
from pyproj import Transformer
from shapely.geometry import Polygon

from .polygon import drawn_length
from .zoo import MINUS, TO_UTM, ZOO, degrees, measure

# The sphere of the same area as the ellipsoid, of the mean radius that IUGG gives.
RADIUS = 6371008.8
SPHERE = Geodesic(RADIUS, 0)
TO_MERCATOR = Transformer.from_crs("EPSG:4326", "EPSG:3857", always_xy=True)
# Where the square of each difference is in the drawing: around the middle of the polygon, and the one of Web Mercator, larger than it, beside it.
CENTER, BESIDE = (250, 330), (262, 262)


def planar(projection):
    return Polygon(projection.transform(*degrees(point)) for point in ZOO.values()).area


def methods():
    """The area of the polygon by each method, in square meters: geodesic on the ellipsoid and on a sphere, planar in UTM and in Web Mercator."""
    return {"ellipsoid": measure(ZOO.values())[1], "utm": planar(TO_UTM), "sphere": measure(ZOO.values(), SPHERE)[1], "mercator": planar(TO_MERCATOR)}


def areas():
    every = methods()
    reference, found = every["ellipsoid"], {}
    for name, area in every.items():
        found[name] = {"area": f"{area:,.2f} m²", "equivalents": f"{round(area * 1e4):,}"}
        if name == "ellipsoid":
            continue
        difference = area - reference
        sign, edge = "+" if difference > 0 else MINUS, math.sqrt(abs(difference))
        size = round(drawn_length(edge), 1)
        x, y = BESIDE if size > 100 else (round(middle - size / 2, 1) for middle in CENTER)
        found[name] |= {
            "difference": f"{sign}{abs(difference):,.2f} m²",
            "inEquivalents": f"{sign}{abs(round(area * 1e4) - round(reference * 1e4)):,}",
            "relative": f"{sign}{abs(difference / reference):.3%}",
            "side": f"{edge:.1f} m",
            "square": [x, y, size],
        }
    return found


# ---------------------------------------------------------------- long edges

LATITUDES = (-5, -15, -23, -30)
LENGTHS = {1000: "1 km", 5000: "5 km", 15000: "15 km", 50000: "50 km", 102500: "102.5 km"}
STEPS = {None: None, 10000: "10 km", 1000: "1 km", 100: "100 m"}


def four_digits(number):
    """The rule of the two thirds holds to about a part in a million, and the last digits of a long count would change from one computer to another."""
    return round(number, 3 - math.floor(math.log10(number)))


def offset(meters):
    for unit, size, decimals in (("m", 1, 2), ("cm", 0.01, 1)):
        if meters >= size:
            return f"{meters / size:.{decimals}f} {unit}"
    text = f"{meters * 1000:.1f}"
    return f"{'0' if text == '0.0' else text} mm"


def edge(latitude, meters, step):
    """An edge between two vertices of the same parallel. Each segment has its ends on the geodesic and is read along the straight line of its latitudes
    and longitudes; the largest offset of the two readings is in the middle, and the area between them is two thirds of the base times the height."""
    longitude = math.degrees(meters / (itacart.prime_vertical_radius(latitude) * math.cos(math.radians(latitude))))
    line = Geodesic.WGS84.InverseLine(latitude, 0, latitude, longitude)
    segments = math.ceil(meters / step) if step else 1
    ends = [line.Position(line.s13 * number / segments) for number in range(segments + 1)]
    offsets = []
    for number, (one, other) in enumerate(zip(ends, ends[1:])):
        middle = line.Position(line.s13 * (number + 0.5) / segments)
        offsets.append(Geodesic.WGS84.Inverse((one["lat2"] + other["lat2"]) / 2, (one["lon2"] + other["lon2"]) / 2, middle["lat2"], middle["lon2"])["s12"])
    area = 2 / 3 * line.s13 / segments * math.fsum(offsets)
    return {"offset": max(offsets), "area": f"{four_digits(area):,.0f} m²" if area >= 100 else f"{area:.1f} m²", "equivalents": f"{round(four_digits(area * 1e4)):,}", "segments": segments}


def edges():
    found = []
    for latitude in LATITUDES:
        for meters in LENGTHS:
            of_the_length = [edge(latitude, meters, step) for step in STEPS]
            # The drawing is 480 wide and 140 high, whatever the edge.
            exaggeration = round(four_digits(140 / 480 * meters / of_the_length[0]["offset"]))
            found += [one | {"offset": offset(one["offset"]), "exaggeration": f"{exaggeration:,}"} for one in of_the_length]
    return found


def figures():
    return {
        "implicit-areas": areas(),
        # What computed the areas: the geodesics on the ellipsoid and on the sphere, the projections, and the planar areas.
        "implicit-software": {"geodesics": f"GeographicLib {geographiclib.__version__}", "projections": f"pyproj {pyproj.__version__}", "planar": f"Shapely {shapely.__version__}",
                              "radius": f"{RADIUS:,} m"},
        "implicit-edges": {
            "latitudes": [f"{-latitude}° S" for latitude in LATITUDES], "lengths": list(LENGTHS.values()), "steps": list(STEPS.values()), "edges": edges(),
        },
    }
