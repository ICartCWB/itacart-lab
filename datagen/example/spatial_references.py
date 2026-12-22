"""Spatial references: one vertex written as latitude and longitude, as UTM and as a cell, and what is around it on the ground."""
import itacart
import pyproj

from .inside_a_cell import neighbors
from .quantization import Region
from .zoo import FINEST, ZOO, cell, corners, length, local, path, place, signed

# The zoom to a vertex: one centimeter is 141.8 units, so that the cell and its neighbors fit in the drawing.
SCALE = 14180


def ground(vertex):
    """The cell of a vertex, in the middle, its neighbors, and what the vertex stands for with 8 decimals and in centimeters of UTM."""
    name = cell(vertex, FINEST)
    centroid = itacart.cell_to_centroid(name)
    draw = lambda point: (280 + point[0] * SCALE, 280 - point[1] * SCALE)
    shape = lambda ring: path(draw(local(point, centroid)) for point in ring)
    return {
        "cell": shape(corners(name)),
        "neighbors": "".join(shape(corners(other)) for other in neighbors(name).values()),
        "vertex": place(*draw(local(vertex, centroid))),
        "latlon": shape(Region(vertex, "latlon", 8, "rounded").ring()),
        "utm": shape(Region(vertex, "utm", 2, "rounded").ring()),
    }


def figures():
    vertices = {}
    for name, vertex in ZOO.items():
        here = cell(vertex, FINEST)
        east, north = Region(vertex, "utm", 2, "rounded").text
        edges = sum(itacart.are_neighbor_cells(here, other) for other in neighbors(here).values())
        vertices[name] = {
            "latitude": f"{vertex[1]:.8f}", "longitude": signed(f"{vertex[0]:.8f}"), "easting": east, "northing": north, "cell": here,
            "angle": f"{itacart.cell_base_angle(here):.1f}°", "reach": length(itacart.cell_max_uncertainty(here)), "edges": edges,
            "scale": SCALE, "ground": ground(vertex),
        }
    return {"spatial-references": {"vertices": vertices, "utm": f"pyproj {pyproj.__version__}"}}
