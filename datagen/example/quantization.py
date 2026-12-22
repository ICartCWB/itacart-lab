"""Quantization and uncertainty: the region that a written coordinate stands for, beside a cell of the same order of magnitude."""
import math
from decimal import ROUND_DOWN, ROUND_HALF_EVEN, Decimal

import itacart
import pyproj

from .zoo import FINEST, FROM_UTM, LEVELS, TO_UTM, ZOO, cell, corners, degrees, distance, fit, length, local, meters_of_a_degree, path, place, side, signed

# The decimals of each notation, and the level whose cell has the same order of magnitude.
NOTATIONS = {"latlon": {4: 7, 5: 9, 6: 11, 7: 13, 8: 13}, "utm": {0: 9, 1: 11, 2: 13, 3: 13}}
HYPOTHESES = {"rounded": ROUND_HALF_EVEN, "truncated": ROUND_DOWN}


def interval(value, decimals, hypothesis):
    """The value as it is written, and the two ends of what it may have been before. Cutting the digits goes toward zero."""
    unit = Decimal(1).scaleb(-decimals)
    written = value.quantize(unit, HYPOTHESES[hypothesis])
    if hypothesis == "rounded":
        return written, written - unit / 2, written + unit / 2
    return (written, written - unit, written) if value < 0 else (written, written, written + unit)


class Region:
    """What a vertex stands for when it is written in a notation, with a number of decimals, under a hypothesis."""

    def __init__(self, vertex, notation, decimals, hypothesis):
        self.at = vertex if notation == "latlon" else tuple(Decimal(repr(value)) for value in TO_UTM.transform(*degrees(vertex)))
        self.degrees = (lambda x, y: (x, y)) if notation == "latlon" else (lambda x, y: FROM_UTM.transform(float(x), float(y)))
        self.axes = [interval(value, decimals, hypothesis) for value in self.at]
        (x, self.west, self.east), (y, self.south, self.north) = self.axes
        self.written = self.degrees(x, y)
        self.text = [signed(y), signed(x)] if notation == "latlon" else [f"{x:,}", f"{y:,}"]

    def ring(self):
        return [self.degrees(x, y) for x, y in ((self.west, self.north), (self.east, self.north), (self.east, self.south), (self.west, self.south))]

    def inside(self, other):
        return all(low >= outer_low and high <= outer_high for (_, low, high), (_, outer_low, outer_high) in zip(self.axes, other.axes))


def view(vertex, notation, decimals, hypothesis):
    region, level = Region(vertex, notation, decimals, hypothesis), NOTATIONS[notation][decimals]
    name = cell(vertex, level)
    centroid = itacart.cell_to_centroid(name)
    ring, around = ([local(point, vertex) for point in points] for points in (region.ring(), corners(name)))
    draw = fit(ring + around, box=440, center=280)
    # How many units a meter is: with the vertex, which is in every view, the page goes from one view to the next as a zoom over the ground.
    scale = draw((1, 0))[0] - draw((0, 0))[0]
    wide, high = (max(axis) - min(axis) for axis in zip(*ring))
    written = local(region.written, vertex)
    return {
        "written": region.text,
        "region": path(map(draw, ring)),
        "cell": path(map(draw, around)),
        "marks": [place(*draw(point)) for point in (local(centroid, vertex), written, (0, 0))],
        "scale": float(f"{scale:.6g}"),
        "size": f"{length(wide)} × {length(high)}",
        "farthest": length(max(math.dist(written, point) for point in ring)),
        "moved": length(distance(region.written, vertex)),
        "shared": max(level for level in LEVELS if cell(region.written, level) == cell(vertex, level)),
        "toCentroid": length(distance(vertex, centroid)),
        "reach": length(itacart.cell_max_uncertainty(name)),
    }


def nested(vertex):
    """Each region in latitude and longitude, and the one with a decimal less."""
    drawings = []
    for decimals in list(NOTATIONS["latlon"])[1:]:
        for hypothesis in HYPOTHESES:
            now, before = (Region(vertex, "latlon", number, hypothesis) for number in (decimals, decimals - 1))
            rings = [[local(point, vertex) for point in region.ring()] for region in (now, before)]
            draw = fit(rings[0] + rings[1], box=122, center=75)
            drawings.append({"decimals": decimals, "hypothesis": hypothesis, "now": path(map(draw, rings[0])), "before": path(map(draw, rings[1])), "inside": now.inside(before)})
    return drawings


# ---------------------------------------------------------------- resolution, representation and survey

# From ±2 mm to ±1 m: the accuracies that the reader can choose, in millimeters. 80 and 500 are the ones of the two standards.
ACCURACIES = {2: "±2 mm", 5: "±5 mm", 10: "±1 cm", 20: "±2 cm", 50: "±5 cm", 80: "±8 cm", 100: "±10 cm", 500: "±50 cm", 1000: "±1 m"}


def compared(reach, accuracy):
    """The reach of a cell against the accuracy of a survey; where the cell is finer, its share of the accuracy."""
    share = reach / accuracy
    if share <= 0.1:
        return "much finer"
    return f"{round(100 * share)}%" if share <= 0.5 else "comparable" if share <= 1 else "coarser"


def survey():
    """The cell of a vertex at every level, in ten thousandths of its side, from the vertex; and what its reach is against each accuracy."""
    cells, tables = {}, []
    for name, vertex in ZOO.items():
        of_vertex, table = [], []
        for level in LEVELS:
            here = cell(vertex, level)
            points = [local(point, vertex) for point in (*corners(here), itacart.cell_to_centroid(here))]
            of_vertex.append([round(10000 * value / itacart.cell_size(level)) for point in points for value in point])
            reach = itacart.cell_max_uncertainty(here)
            table.append({"level": level, "side": side(level), "meters": itacart.cell_size(level), "reach": length(reach), "compared": [compared(reach, mm / 1000) for mm in ACCURACIES]})
        cells[name] = of_vertex
        tables.append(table)
    if any(table != tables[0] for table in tables):
        raise SystemExit("example: the reach of the cells is no longer the same, as it is written, at the seven vertices")
    tenth = [next((row["level"] for row in tables[0] if row["compared"][i] == "much finer"), None) for i in range(len(ACCURACIES))]
    return {"accuracies": [{"text": text, "meters": mm / 1000, "tenth": level} for (mm, text), level in zip(ACCURACIES.items(), tenth)], "levels": tables[0], "cells": cells}


# ---------------------------------------------------------------- one meridian, from the equator to 85° N

LATITUDES = range(86)
MERIDIANS = {"1w": -1.0, "zoo": float(ZOO["V1"][0]), "120w": -120.0}  # the one of the zoo is that of its first vertex
SCALE = 120  # one centimeter, in the two drawings


def latitude():
    """The region of 7 decimals and the finest cell along three meridians."""
    regions, cells, areas = [], {name: [] for name in MERIDIANS}, set()
    for north in LATITUDES:
        wide, high = (100e-7 * meters for meters in meters_of_a_degree(north))
        (left, top), (w, h) = place(110 - wide * SCALE / 2, 110 - high * SCALE / 2), place(wide * SCALE, high * SCALE)
        regions.append({"width": f"{wide:.2f}", "height": f"{high:.2f}", "area": round(wide * high, 4), "box": f"M{left} {top} h{w} v{h} h-{w} Z"})
        for name, longitude in MERIDIANS.items():
            here = itacart.geo_to_cell(longitude, float(north), FINEST)
            lean = SCALE / math.tan(math.radians(itacart.cell_base_angle(here)))
            areas.add(f"{10000 * itacart.effective_cell_area(here):.4f}")
            right = 110 + (SCALE - lean) / 2
            shape = path([(right, 170), (right + lean, 50), (right + lean - SCALE, 50), (right - SCALE, 170)])
            cells[name].append({"cell": shape, "reach": f"{1000 * itacart.cell_max_uncertainty(here):.2f}", "compactness": f"{itacart.compactness(here):.3f}"})
    if len(areas) != 1:
        raise SystemExit(f"example: the finest cells have no longer one area, but {sorted(areas)} cm²")
    return {"meridians": {name: f"{-longitude:.4g}" for name, longitude in MERIDIANS.items()}, "area": areas.pop(), "regions": regions, "cells": cells}


def figures():
    to_centroid = sorted(distance(vertex, itacart.cell_to_centroid(cell(vertex, FINEST))) for vertex in ZOO.values())
    return {
        "quantization-regions": {
            "scales": {notation: [{"decimals": decimals, "level": level, "side": side(level)} for decimals, level in levels.items()] for notation, levels in NOTATIONS.items()},
            "vertices": {name: {notation: {hypothesis: [view(vertex, notation, decimals, hypothesis) for decimals in levels] for hypothesis in HYPOTHESES}
                                for notation, levels in NOTATIONS.items()} for name, vertex in ZOO.items()},
        },
        "quantization-nested": {name: nested(vertex) for name, vertex in ZOO.items()},
        "quantization-survey": survey(),
        "quantization-latitude": latitude(),
        "quantization-stated": {"nearest": length(to_centroid[0]), "farthest": length(to_centroid[-1]), "utm": f"pyproj {pyproj.__version__}"},
    }
