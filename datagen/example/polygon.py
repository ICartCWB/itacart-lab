"""The polygon as a map of 560 by 560: the one that most pages draw, with the marks of each one over it. And the ground under the figures that
zoom: the vertices in meters, the map and the scale bars, with which a page goes from one view to another as a camera over the ground."""
from .zoo import BARS, ZOO, fit, local, path, place

MIDDLE = tuple(sum(axis) / len(ZOO) for axis in zip(*ZOO.values()))
# The vertices on the ground, in meters to the east and to the north of the middle.
GROUND = {name: local(vertex, MIDDLE) for name, vertex in ZOO.items()}
on_the_map = fit(list(GROUND.values()), box=448, center=280)


def drawn(point):
    return on_the_map(local(point, MIDDLE))


def drawn_length(meters):
    return on_the_map((meters, 0))[0] - on_the_map((0, 0))[0]


def camera(box=448, below=0):
    """A map of the polygon as a camera: the point of the ground at the middle of the drawing, and how many units a meter is. Without arguments,
    the map that the pages draw; the one of a flight from one vertex to another is a little smaller and lower, so that the names of the
    vertices stay under the note at the top of a figure."""
    (west, east), (south, north) = ((min(axis), max(axis)) for axis in zip(*GROUND.values()))
    scale = box / max(east - west, north - south)
    return {"center": [round((west + east) / 2, 4), round((south + north) / 2 + below / scale, 4)], "scale": float(f"{scale:.6g}")}


def figures():
    vertices = [place(*drawn(vertex)) for vertex in ZOO.values()]
    return {
        "polygon": {
            "outline": path(map(drawn, ZOO.values())), "vertices": vertices, "bar": {"text": "50 m", "length": round(drawn_length(50), 1)},
            "ground": {name: [round(axis, 4) for axis in point] for name, point in GROUND.items()},
            "map": camera(), "flight": camera(380, 36), "bars": BARS,
        },
    }
