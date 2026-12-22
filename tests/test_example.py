"""The illustrative example: its rules, and that every machine writes the same values."""
import hashlib
import json
import os
import pathlib
import sys
import unittest
from decimal import Decimal

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "datagen"))
import itacart  # noqa: E402
from example import PAGES, canonicalization, cell_indexed_geometries, formats, geometric_equivalence, geometryblob, inside_a_cell, quantization, registry, vertical, zoo  # noqa: E402

# Of the texts of all the figures. When a value of the example changes on purpose, the differences are looked at one by one, and this too.
VALUES_SHA256 = "450ebac5960c84e69227440e299544e78a4fee39ee172a0a636cdb8d9edefdf0"


def texts(value):
    """The texts of a figure and its whole numbers, in order. Its drawings are left out: another machine may round the last tenth of a unit in
    another way."""
    if isinstance(value, str):
        if not value.startswith("M"):
            yield value
    elif isinstance(value, int):
        yield value
    elif isinstance(value, (dict, list, tuple)):
        for part in value.values() if isinstance(value, dict) else value:
            yield from texts(part)


class Example(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.figures = {name: content for page in PAGES for name, content in page.figures().items()}
        cls.cells = [zoo.cell(vertex, zoo.FINEST) for vertex in zoo.ZOO.values()]

    def test_the_same_values_on_every_machine(self):
        values = json.dumps({name: list(texts(content)) for name, content in self.figures.items()}, ensure_ascii=False)
        self.assertEqual(hashlib.sha256(values.encode("utf-8")).hexdigest(), VALUES_SHA256)

    def test_how_a_length_is_written(self):
        for meters, text in {7643.6: "7.64 km", 764.61: "765 m", 13.95: "13.9 m", 0.7646: "76.5 cm", 0.0111: "1.11 cm", 0.00699: "6.99 mm", 0: "0.00 mm"}.items():
            self.assertEqual(zoo.length(meters), text)
        self.assertEqual([zoo.side(level) for level in (1, 4, 10, 13)], ["10 km", "500 m", "50 cm", "1 cm"])
        self.assertEqual([inside_a_cell.area(level) for level in (1, 3, 4, 6, 9, 13)], ["100 km²", "1 km²", "25 ha", "2,500 m²", "1 m²", "1 cm²"])

    def test_the_scale_bar(self):
        """1, 2 or 5 times a power of ten, the longest that fits: from 60 to 150 units. The map has the bar of the other pages, 50 m."""
        self.assertEqual([one["meters"] for one in zoo.BARS[:4] + zoo.BARS[-3:]], [0.001, 0.002, 0.005, 0.01, 1000, 2000, 5000])
        self.assertEqual([zoo.ruler(scale) for scale in (29.1634, 380.311, 38031.1)], [{"text": "5 m", "length": 145.8}, {"text": "20 cm", "length": 76.1}, {"text": "2 mm", "length": 76.1}])
        figure, ground = self.figures["quantization-regions"], self.figures["polygon"]
        self.assertEqual(zoo.ruler(ground["map"]["scale"]), ground["bar"])
        self.assertEqual(zoo.ruler(ground["flight"]["scale"])["text"], ground["bar"]["text"])
        for views in (views for vertex in figure["vertices"].values() for notation in vertex.values() for views in notation.values()):
            self.assertTrue(all(60 <= zoo.ruler(view["scale"])["length"] <= 150 for view in views))
            # A decimal more is a zoom of about ten times, but at the last one, where the cell stays at level 13.
            zooms = [finer["scale"] / coarser["scale"] for coarser, finer in zip(views, views[1:])]
            self.assertTrue(all(5 < zoom < 20 for zoom in zooms[:-1]) and 0.9 < zooms[-1] < 2, zooms)
        # A level more is a cell 2 or 5 times narrower, and a figure 2 to 5 times larger, as it holds the parent and the neighbors too.
        for vertex in self.figures["inside-a-cell"]["vertices"].values():
            views = vertex["views"]
            self.assertTrue(all(60 <= zoo.ruler(view["scale"])["length"] <= 150 for view in views))
            zooms = [finer["scale"] / coarser["scale"] for coarser, finer in zip(views, views[1:])]
            self.assertTrue(all(1.9 < zoom < 5.1 for zoom in zooms), zooms)

    def test_the_neighbors_and_what_they_share(self):
        for vertex in zoo.ZOO.values():
            for level in zoo.LEVELS:
                name = zoo.cell(vertex, level)
                around = inside_a_cell.neighbors(name)
                self.assertEqual(sorted(around.values()), sorted(itacart.grid_ring(name, 1)))
                for other in around.values():
                    same = os.path.commonprefix([itacart.split_components(name), itacart.split_components(other)])
                    self.assertEqual(inside_a_cell.shared(name, other), len(same) - 1, (name, other))  # the first part is the quadrant, level 0

    def test_the_estimated_cells_are_close_to_the_ones_that_the_library_counts(self):
        polygon = cell_indexed_geometries.Polygon(map(zoo.degrees, zoo.ZOO.values()))
        for level in self.figures["cell-indexed-coverage"]:
            counted = itacart.count_internal_cells(polygon, level["level"])
            self.assertLessEqual(abs(level["cells"] - counted), 0 if level["counted"] else counted / 100_000, level["level"])

    def test_the_spellings_are_the_same_polygon(self):
        page = self.figures["geometric-equivalence"]
        self.assertEqual((len(page["spellings"]), page["hashes"], len({one["text"] for one in page["spellings"].values()})), (252, 224, 224))
        ring = json.loads(page["spellings"]["V1 counterclockwise geojson first 8"]["text"])["coordinates"][0]
        self.assertEqual([tuple(point) for point in ring[:-1]], [zoo.degrees(vertex) for vertex in zoo.ZOO.values()])
        self.assertEqual(ring[0], ring[-1])
        self.assertEqual({decimals: moved is None for decimals, moved in page["moved"].items()}, {8: True, 7: True, 6: False})
        for start in range(7):
            self.assertEqual(sorted(geometric_equivalence.turned(start, True)), sorted(zoo.ZOO.values()))

    def test_the_bytes_of_each_format(self):
        """A vertex takes 25 bytes in GeoJSON, 23 in WKT and 16 in WKB, and the first one is there twice."""
        for polygon in self.figures["ledger-polygons"]["polygons"]:
            positions = polygon["vertices"] + 1
            self.assertEqual([polygon["formats"][form]["bytes"] for form in formats.FORMATS], [25 * positions + 36, 23 * positions + 10, 16 * positions + 13])

    def test_the_blob_of_the_home_is_the_polygon(self):
        values = self.figures["home-values"]
        data = bytes.fromhex("".join(values["blob"]["parts"].values()))
        self.assertEqual(len(data), values["blob"]["bytes"])
        self.assertEqual(itacart.decode_geometry(data)["rings"], [[values["vertices"][name]["cell"] for name in values["canonical"]]])
        self.assertEqual(values["blob"]["hash"], formats.digest(data))
        self.assertEqual({values["vertices"][name]["cell"] for name in zoo.ZOO}, set(self.cells))
        self.assertEqual(len({itacart.get_parent(name, values["common"]) for name in self.cells}), 1)
        self.assertGreater(len({itacart.get_parent(name, values["common"] + 1) for name in self.cells}), 1)

    def test_the_blob_field_by_field(self):
        """The fields of the page, put together again, are the bytes of the blob; and in full, each vertex is the 65 bits of its cell."""
        page, data = self.figures["geometryblob"], geometryblob.encode(self.cells)
        bits = f"{int.from_bytes(data):0{8 * len(data)}b}"
        written = "".join((vertex["shared"]["bits"] if vertex["shared"] else "") + "".join(field["bits"] for field in vertex["fields"] if not vertex["shared"] or field["level"] > vertex["shared"]["through"])
                          for vertex in page["vertices"])
        sections = page["sections"]["prefix"]
        start = sections["header"] + sections["ring"]
        self.assertEqual(bits[start:], written + "0" * sections["padding"])
        self.assertEqual((page["bytes"], page["hex"], sections["bytes"]), (len(data), data[:9].hex(), len(data)))
        self.assertEqual([vertex["name"] for vertex in page["vertices"]], self.figures["home-values"]["canonical"])
        self.assertEqual({vertex["full"] for vertex in page["vertices"]}, {65})
        self.assertEqual((sections["vertices"], page["sections"]["full"]["vertices"]), (len(written), 65 * len(self.cells)))
        self.assertEqual(data.hex(" ").split()[:9], self.figures["home-values"]["blob"]["parts"]["header"].split())

    def test_a_set_and_its_commitment(self):
        """The index and the commitment do not say where the ring starts; the blob of a crossed ring is another, and its tree the same."""
        index, page = self.figures["geometryblob-index"], self.figures["geometryblob-commitment"]
        self.assertEqual(set(itacart.decompose(index["text"])), set(self.cells))
        for name, vertex in zip(zoo.ZOO, self.cells):
            self.assertEqual([index["text"][a:b] for a, b in index["paths"][name]], itacart.split_components(vertex))
        # The published value of the example, by section 17 of the specification of the encoding.
        self.assertEqual((page["short"], page["bytes"]), ("c70001cb20e95a…a89a81", 35))
        rings = self.figures["geometryblob-rings"]
        self.assertEqual(rings["simple"]["tree"], rings["crossed"]["tree"])
        self.assertNotEqual(rings["simple"]["blob"], rings["crossed"]["blob"])

    def test_the_same_value_in_two_pages(self):
        """The hash of the registered file is the one of its spelling, and the opening takes its numbers from the pages that it opens."""
        binary = next(one for one in self.figures["geometric-equivalence"]["spellings"].values() if one["text"].startswith("01"))
        self.assertEqual(self.figures["ledger-files"]["registered"], binary["hash"])
        self.assertNotEqual(*(self.figures["ledger-files"][file] for file in ("registered", "edited")))
        opening, areas = self.figures["why-opening"], self.figures["implicit-areas"]
        self.assertEqual({name: value["equivalents"] for name, value in opening["areas"].items()}, {name: areas[name]["inEquivalents"] for name in ("utm", "sphere")})
        self.assertEqual(self.figures["cell-indexed-coverage"][-1]["count"], areas["ellipsoid"]["equivalents"])
        self.assertEqual(opening["edge"]["offset"], self.figures["implicit-edges"]["edges"][48]["offset"])


class Proposal(unittest.TestCase):
    """What the pages of Proposal show, against the library and against the values that the author accepted in the design."""

    @classmethod
    def setUpClass(cls):
        cls.figures = {name: content for page in PAGES for name, content in page.figures().items()}

    def test_the_levels_and_the_borders_of_the_grid(self):
        grid, borders, shapes = (self.figures[name] for name in ("grid", "grid-borders", "grid-shapes"))
        self.assertEqual([one["area"] for one in grid["levels"]], [one["area"] for one in self.figures["inside-a-cell"]["levels"]])
        self.assertEqual([len(cells) for cells in grid["splits"].values()], [4, 25])
        # The child in orange is the one of V1, at every level.
        for level in grid["levels"][1:]:
            self.assertIn(grid["codes"][level["level"] - 1], [cell["code"] for cell in grid["splits"][level["ratio"]]])
        self.assertEqual([(borders[name]["shape"], borders[name]["area"], borders[name]["equal"]) for name in ("meridian", "north", "equator")],
                         [("triangle", "1", True), ("trapezoid", "1.05", False), ("trapezoid", "1.38", False)])
        self.assertEqual([[zone["limit"], zone["from"], zone["to"]] for zone in borders["zones"].values()], [["178° W", "15.5° S", "21.5° S"], ["169.5° W", "64° N", "72° N"]])
        angles = [float(place["angle"][:-1]) for place in shapes["places"].values()]
        self.assertTrue(angles[0] < 60 and 85 < angles[1] < 105 and angles[2] > 135, angles)
        self.assertEqual({place["area"] for place in shapes["places"].values()}, {"100 km²"})

    def test_every_spelling_gives_one_of_two_sequences(self):
        page = self.figures["canonicalization"]
        self.assertEqual((page["spellings"], page["sequences"]), (len(self.figures["geometric-equivalence"]["spellings"]), 2))
        self.assertEqual((page["which"], page["moved"]), ({8: 0, 7: 0, 6: 1}, {8: 0, 7: 0, 6: 7}))
        self.assertEqual(page["orders"][8], self.figures["home-values"]["canonical"])

    def test_the_pieces_of_a_long_edge(self):
        """The rule of the encoding, at its limit too: an edge that is five times the step is six pieces. And the gap shrinks with the square of the piece."""
        found = self.figures["canonicalization-edges"]["edges"]
        self.assertEqual([one["pieces"] for one in found], [1, 1, 3, 6, 2, 4, 16, 31, 11, 21, 103, 206])
        self.assertEqual([one["gap"] for one in found[3::4]], ["1.4 mm", "1.9 mm", "2.1 mm"])
        self.assertEqual(self.figures["canonicalization-position"]["paper"]["farthest"], "13.08 mm")

    def test_the_identities_of_one_blob(self):
        page = self.figures["registry"]
        self.assertEqual((page["geometryHash"], page["tokens"]), ("0x73a6f912…d5264d", "325,279,728"))
        self.assertEqual([one["recordId"] for one in page["records"].values()], ["0x753ee9e3…d451ea", "0x5371b6d0…99e0ac", "0xfb8fdf54…5e0586", "0x070d5d88…fb04e3"])
        # A blob of 95 bytes stays in the record, and the largest one of a data contract has a byte less than the limit of the code.
        self.assertEqual((registry.INLINE, registry.DATA_CONTRACT), (96, 24575))

    def test_the_heights_in_bytes(self):
        objects = self.figures["vertical"]["objects"]
        written = {name: ["".join(one["header"]), *(block["hex"] for block in one["blocks"])] for name, one in objects.items()}
        self.assertEqual(written["surface"], ["c90101010101000001", "e8ef07"])
        self.assertEqual(written["approach"], ["c90102010101000012", "c0a907", *["b20d"] * 3, "b40d", *["b20d"] * 3, *["00"] * 3, *["b10d"] * 3, "b30d", *["b10d"] * 3])
        self.assertEqual(written["mast"], ["c90103010101000002", "dcbc07", "d836"])
        self.assertEqual([(one["vertices"], one["vertical"], one["geometry"]) for one in objects.values()], [("64", "12", "361"), ("18", "43", "116"), ("1", "14", "23")])
        self.assertEqual((objects["approach"]["flat"], objects["approach"]["tall"]), ("0x0d6b89bf…df856d", "0xf6ec8c5b…1ab00b"))
        self.assertEqual([vertical.rounded(value) for value in (0.5, -0.5, 1.5, 2.5, -2.4)], [1, -1, 2, 3, -2])
        self.assertEqual([vertical.leb128(vertical.zigzag(value)).hex() for value in (0, -1, 1, 64, -65)], ["00", "01", "02", "8001", "8101"])

    def test_the_scene_says_no_place(self):
        """The aerodrome is synthetic and at sea; the page has its sizes and its heights, and neither a coordinate nor a cell."""
        said = json.dumps([self.figures["vertical"], self.figures["vertical-order"]])
        for part in (str(vertical.WEST), str(vertical.SOUTH), "SW(", "SW\\("):
            self.assertNotIn(part, said)
        longitude, latitude = vertical.at(0, 0)
        self.assertEqual((longitude, latitude), (-40.3, -22.4))


class Quantization(unittest.TestCase):
    def test_what_a_written_number_stands_for(self):
        """Rounding goes to the even digit when it is half way; cutting goes toward zero, so the value was farther from it."""
        for value, hypothesis, expected in (("0.25", "rounded", ("0.2", "0.15", "0.25")), ("0.35", "rounded", ("0.4", "0.35", "0.45")), ("-0.25", "rounded", ("-0.2", "-0.25", "-0.15")),
                                            ("0.29", "truncated", ("0.2", "0.2", "0.3")), ("-0.29", "truncated", ("-0.2", "-0.3", "-0.2"))):
            self.assertEqual(quantization.interval(Decimal(value), 1, hypothesis), tuple(map(Decimal, expected)), (value, hypothesis))

    def test_cut_digits_nest_and_rounded_ones_may_not(self):
        inside = {hypothesis: [] for hypothesis in quantization.HYPOTHESES}
        for vertex in zoo.ZOO.values():
            for drawing in quantization.nested(vertex):
                inside[drawing["hypothesis"]].append(drawing["inside"])
        self.assertTrue(all(inside["truncated"]))
        self.assertFalse(all(inside["rounded"]))

    def test_the_stored_vertex_is_in_its_region(self):
        for vertex in zoo.ZOO.values():
            for notation, levels in quantization.NOTATIONS.items():
                for decimals in levels:
                    for hypothesis in quantization.HYPOTHESES:
                        region = quantization.Region(vertex, notation, decimals, hypothesis)
                        for value, (_, low, high) in zip(region.at, region.axes):
                            self.assertTrue(low <= value <= high)


if __name__ == "__main__":
    unittest.main()
