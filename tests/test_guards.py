"""The guards refuse what they have to refuse. Each test breaks one thing in a copy of the repository, and seals the package again."""
import csv
import hashlib
import html
import json
import struct
import unittest

from helpers import ANONYMOUS, ROOT, WITHHELD, Copy

ITEMS = "reproduction-1-3-0/count-times.csv"
SETS = "base-500m/neighbor-code-savings.csv"
FIDELITY = "base-500m/vertex-fidelity.csv"


class Guards(unittest.TestCase):
    def setUp(self):
        self.copy = Copy()
        self.addCleanup(self.copy.close)

    def refused(self, check, *what, seal=True):
        if seal:
            self.copy.seal()
        code, found = self.copy.guards(*(what or ("package",)))
        self.assertEqual(code, 1, f"the guards let it pass\n{found}")
        self.assertIn(f"  {check}:", found)

    def test_the_repository_as_it_is(self):
        code, found = self.copy.guards("package", "repo")
        self.assertEqual((code, found), (0, ""))

    # ------------------------------------------------------------ visibility

    def test_a_row_of_a_restricted_item(self):
        rows = self.copy.table(ITEMS)
        row = list(rows[1])
        row[0], row[rows[0].index("Visibility")] = "Another land parcel", "restricted"
        self.copy.write_table(ITEMS, rows + [row])
        self.refused("visibility")

    def test_an_anonymous_id(self):
        rows = self.copy.table(ITEMS)
        rows[1][0] = ANONYMOUS
        self.copy.write_table(ITEMS, rows)
        self.refused("visibility")

    def test_the_name_of_a_restricted_item(self):
        config = self.copy.json("tools/guards.json")
        config["restricted_names_sha256"].append(hashlib.sha256(b"CAMPO DE TESTE").hexdigest())
        self.copy.write_json("tools/guards.json", config)
        rows = self.copy.table(ITEMS)
        for name in ("Campo de teste (SBMT)", "campo-de-teste-2", "CÂMPO_DE_TESTE", "The Campo de Teste, 500 m"):
            with self.subTest(name):
                rows[1][0] = name
                self.copy.write_table(ITEMS, rows)
                self.refused("visibility")

    def test_a_group_of_one_item(self):
        rows = self.copy.table(SETS)
        rows.append(["Another set", "1", *rows[1][2:]])
        self.copy.write_table(SETS, rows)
        self.refused("visibility")

    def test_a_table_that_the_dictionary_does_not_know(self):
        self.copy.write_table("base-500m/items.csv", [["Item", "Bytes"], ["one", "10"], ["two", "20"]])
        self.refused("visibility")

    def test_a_polygon_that_is_not_one_of_the_public_ones(self):
        path = "area-comparison-other-grids/exact-count-pick.csv"
        rows = self.copy.table(path)
        rows.append(["Another polygon", *rows[1][1:]])
        self.copy.write_table(path, rows)
        self.refused("visibility")

    # ------------------------------------------------------------ what a total gives away

    def fill(self, path, column, values):
        rows = self.copy.table(path)
        at = rows[0].index(column)
        for row in rows[1:]:
            if row[0] in values:
                self.assertEqual(row[at], WITHHELD)
                row[at] = values[row[0]]
        self.copy.write_table(path, rows)

    def test_a_total_and_all_its_parts_but_one(self):
        self.fill(SETS, "Vertices crossing Res 1", {"Land parcels": "50", "Administrative zoning": "30", "Plan surfaces": "200"})
        self.refused("disclosure")

    def test_the_largest_value_that_is_in_no_part(self):
        self.fill(FIDELITY, "Max displacement (cm)", {"Land parcels": "0.9", "Administrative zoning": "0.9", "Plan surfaces": "0.9"})
        self.refused("disclosure")

    def test_the_extreme_of_a_part_whatever_its_value(self):
        """Shown only where a part reaches the total, the extremes would tell that the other ones, withheld, are of the item left out."""
        rows = self.copy.table(FIDELITY)
        total = next(row for row in rows if row[0] == "Real data")[rows[0].index("Max p95 displacement (cm)")]
        self.fill(FIDELITY, "Max p95 displacement (cm)", {"Land parcels": total})
        self.refused("disclosure")

    def test_an_extreme_that_is_kept_and_that_no_part_reaches(self):
        rows = self.copy.table(FIDELITY)
        at = rows[0].index("Max displacement / own reach")
        for row in rows[1:]:
            row[at] = "0.950" if row[0] != "Real data" else row[at]
        self.copy.write_table(FIDELITY, rows)
        self.refused("disclosure")

    def test_the_sets_of_another_table_without_their_total(self):
        dictionary = self.copy.json("public-data/dictionary.json")
        groups = next(t for t in dictionary["tables"] if t["file"] == FIDELITY)["groups"]
        del groups["parts"], groups["total"]
        self.copy.write_json("public-data/dictionary.json", dictionary)
        self.refused("disclosure")

    def test_a_column_that_does_not_say_how_it_was_obtained(self):
        dictionary = self.copy.json("public-data/dictionary.json")
        entry = next(t for t in dictionary["tables"] if t["table"] == "neighbor-code-savings")
        del entry["statistics"]["Gain"]
        self.copy.write_json("public-data/dictionary.json", dictionary)
        self.refused("disclosure")

    # ------------------------------------------------------------ the rest of the package

    def test_bytes_that_are_not_those_of_the_manifest(self):
        rows = self.copy.table(ITEMS)
        rows[1][2] = "7.8"
        self.copy.write_table(ITEMS, rows)
        self.refused("integrity", seal=False)

    def test_an_internal_code(self):
        rows = self.copy.table("base-500m/size-law.csv")
        rows[1][0] = "Circles (X" + "3.1)"
        self.copy.write_table("base-500m/size-law.csv", rows)
        self.refused("codes")

    def test_another_address(self):
        rows = self.copy.table("base-500m/fuji-deployment.csv")
        rows[1][1] = "0x" + "ab" * 20
        self.copy.write_table("base-500m/fuji-deployment.csv", rows)
        self.refused("addresses")

    def test_a_geometry_as_a_blob(self):
        rows = self.copy.table("base-500m/size-law.csv")
        rows[1][0] = "0x01" + "9f3c" * 12
        self.copy.write_table("base-500m/size-law.csv", rows)
        self.refused("geometries")

    def test_positions_in_a_table_that_is_not_one_of_positions(self):
        first, dictionary = self.copy.table(ITEMS), self.copy.json("public-data/dictionary.json")
        for name in ("Longitude", "Lat (deg)", "lon_deg", "Easting (m)", "Vertex longitude"):
            with self.subTest(column=name):
                self.copy.write_table(ITEMS, [first[0] + [name]] + [row + ["-45.5"] for row in first[1:]])
                changed = self.copy.json("public-data/dictionary.json")
                next(t for t in changed["tables"] if t["file"] == ITEMS)["columns"].append({"name": name, "kind": "number"})
                self.copy.write_json("public-data/dictionary.json", changed)
                self.refused("geometries")
                self.copy.write_json("public-data/dictionary.json", dictionary)

    def test_british_spelling(self):
        rows = self.copy.table("base-500m/size-law.csv")
        rows[1][0] = "Circles, cell cent" + "res"
        self.copy.write_table("base-500m/size-law.csv", rows)
        self.refused("wording")

    # ------------------------------------------------------------ the repository

    def put(self, path, content):
        file = self.copy.root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(content if isinstance(content, bytes) else content.encode("utf-8"))

    def test_files_that_do_not_belong_in_the_repository(self):
        cases = {
            "secrets": {".env": "NAME=value", "src/site/key.ts": 'export const password = "' + "a1b2c3d4e5f6" + '";', "deploy.txt": "gh" + "p_" + "A1b2C3d4" * 5},
            "geometries": {"src/data/area.geojson": "{}", "src/data/area.json": '{"type": "Poly' + 'gon", "coord' + 'inates": [[[-45.1, -22.9]]]}',
                           "public/map.png": b"\x89PNG\r\n", "data.zip": b"PK\x03\x04", "src/data/ring.ts": "export const ring = [" + "[-45.12345, -22.98765], " * 4 + "];"},
            "codes": {"src/site/note.ts": "// from the experiment X" + "3.1"},
            "visibility": {"src/site/item.ts": f"export const item = '{ANONYMOUS}';"},
            "addresses": {"src/site/account.ts": "export const account = '0x" + "cd" * 20 + "';"},
        }
        for check, files in cases.items():
            for path, content in files.items():
                with self.subTest(path=path):
                    self.put(path, content)
                    self.refused(check, "repo", seal=False)
                    (self.copy.root / path).unlink()
        self.assertEqual(self.copy.guards("repo")[0], 0)

    def test_another_version_of_the_library(self):
        self.put("requirements.txt", "itacart==1.2.2\n")
        self.refused("wording", "repo", seal=False)

    # ------------------------------------------------------------ the pages

    def test_pages(self):
        page = '<!doctype html><html lang="en"><body><p>{}</p></body></html>'
        self.put("dist/index.html", page.format("The value of a cell."))
        self.assertEqual(self.copy.guards("screens")[0], 0)
        cases = {
            "visibility": ("dist/a.html", page.format(f"Item {ANONYMOUS}")),
            "codes": ("dist/b.html", page.format("Results of the X" + "3.8")),
            "addresses": ("dist/c.html", page.format("0x" + "ef" * 20)),
            "wording": ("dist/d.html", page.format("See the disser" + "tation.")),
            "geometries": ("dist/photo.png", b"\x89PNG\r\n"),
        }
        for check, (path, content) in cases.items():
            with self.subTest(path=path):
                self.put(path, content)
                self.refused(check, "screens", seal=False)
                (self.copy.root / path).unlink()

    def test_no_page_at_all(self):
        self.refused("integrity", "screens", seal=False)

    # ------------------------------------------------------------ the illustrative example

    PAGE = '<!doctype html><html lang="en"><body><p>{}</p></body></html>'
    CELL = "N" + "W(0625/0451(1(E1(3)))"

    def spellings(self, move=lambda x, y: (x, y)):
        """The example in the ways that a page may write it, or another geometry, with the vertices moved."""
        with (ROOT / "datagen" / "example" / "zoo.csv").open(encoding="utf-8", newline="") as file:
            ring = [move(row["longitude"], row["latitude"]) for row in csv.DictReader(file)]
        ring.append(ring[0])
        places = b"".join(struct.pack("<dd", float(x), float(y)) for x, y in ring)
        return {
            "WKT": "POLY" + "GON ((" + ", ".join(f"{x} {y}" for x, y in ring) + "))",
            "GeoJSON": json.dumps({"type": "Poly" + "gon", "coord" + "inates": [[[float(x), float(y)] for x, y in ring]]}, separators=(",", ":")),
            "WKB": (struct.pack("<BIII", 1, 3, 1, len(ring)) + places).hex(),
            "coordinates": "[" + ",".join(f"[{x},{y}]" for x, y in ring) + "]",
        }

    def generate(self, *texts):
        """What the generator of the example leaves for the pages."""
        self.put("src/generated/example/test.json", json.dumps({"texts": texts}, ensure_ascii=False))

    def shown(self, text):
        self.put("dist/index.html", self.PAGE.format(html.escape(text)))
        self.put("dist/_astro/page.js", "const shown=" + json.dumps(text) + ";")

    def test_the_example_as_its_generator_writes_it(self):
        spellings = self.spellings()
        texts = [*spellings.values(), self.CELL, hashlib.sha256(spellings["WKT"].encode()).hexdigest()]
        self.generate(*texts)
        for text in texts:
            with self.subTest(text[:20]):
                self.put("dist/index.html", self.PAGE.format(html.escape(text)))
                self.assertEqual(self.copy.guards("screens"), (0, ""))

    def test_the_example_as_a_bundler_and_a_page_write_it(self):
        """In a script, inside a string of JSON inside a string of the script; and a hash with 0x before it, in a page."""
        spellings = self.spellings()
        digest = hashlib.sha256(spellings["WKT"].encode()).hexdigest()
        self.generate(*spellings.values(), digest)
        page = self.PAGE.format(f"<code>0x{digest}</code>")
        bundle = lambda text: json.dumps({"text": text}, separators=(",", ":")).replace("\\", "\\\\").replace("'", "\\'")  # as JSON.parse('…') of a bundler
        self.put("dist/index.html", page)
        self.put("dist/_astro/page.js", f"const shown=JSON.parse('{bundle(spellings['GeoJSON'])}'),other=" + json.dumps(spellings["GeoJSON"]) + ";")
        self.assertEqual(self.copy.guards("screens"), (0, ""))
        moved = self.spellings(lambda x, y: (x[:-1] + str((int(x[-1]) + 1) % 10), y))
        for name, (check, file, text) in {
            "another hash with 0x": ("secrets", "dist/index.html", self.PAGE.format(f"<code>0x{hashlib.sha256(b'another').hexdigest()}</code>")),
            "another geometry in a script": ("geometries", "dist/_astro/page.js", f"const shown=JSON.parse('{bundle(moved['GeoJSON'])}');"),
            "another geometry in a string": ("geometries", "dist/_astro/page.js", "const shown=" + json.dumps(moved["GeoJSON"]) + ";"),
        }.items():
            with self.subTest(name):
                self.put("dist/index.html", page)
                self.put("dist/_astro/page.js", "const shown=1;")
                self.put(file, text)
                self.refused(check, "screens", seal=False)

    def test_what_the_generator_did_not_write(self):
        """Another geometry, another cell and another hash, beside the ones of the example."""
        spellings, moved = self.spellings(), self.spellings(lambda x, y: (x[:-1] + str((int(x[-1]) + 1) % 10), y))
        digest = hashlib.sha256(b"the example").hexdigest()
        self.generate(*spellings.values(), self.CELL, digest)
        others = {**{name: ("secrets" if name == "WKB" else "geometries", text) for name, text in moved.items()},
                  "a cell beside": ("geometries", self.CELL.replace("(3)", "(4)")), "a cell inside": ("geometries", self.CELL.replace("(3)", "(3(C3))")),
                  "a cell elsewhere": ("geometries", "S" + "W(0520/0261(3(B2)))"), "a hash": ("secrets", hashlib.sha256(b"another").hexdigest())}
        for name, (check, text) in others.items():
            with self.subTest(name):
                self.shown(text)
                self.refused(check, "screens", seal=False)

    def test_a_generator_that_writes_another_place(self):
        """What the generator wrote is looked at too: it has to be of the declared vertices."""
        moved = self.spellings(lambda x, y: (x, y[:-1] + str((int(y[-1]) + 1) % 10)))
        self.put("dist/index.html", self.PAGE.format("The example."))
        for text in (*moved.values(), "S" + "W(0520/0261(3(B2)))"):
            with self.subTest(text[:20]):
                self.generate(text)
                self.refused("geometries", "screens", seal=False)

    def test_the_vertices_of_the_example_are_the_declared_ones(self):
        path = "datagen/example/zoo.csv"
        text = (self.copy.root / path).read_text(encoding="utf-8")
        self.put(path, text.replace("V1,", "V0,"))
        self.put("dist/index.html", self.PAGE.format("The example."))
        for what in ("repo", "screens"):
            self.refused("geometries", what, seal=False)

    def test_the_land_of_the_maps_is_the_declared_one(self):
        """The coastlines under the maps are of Natural Earth. A point more, which could be of a parcel, is another file."""
        path = "datagen/example/land.csv"
        text = (self.copy.root / path).read_text(encoding="utf-8")
        self.assertEqual(self.copy.guards("repo"), (0, ""))
        self.put(path, text + "italy,99,12.50,41.90\n")
        self.refused("geometries", "repo", seal=False)

    def test_the_codes_of_the_levels(self):
        code = "A" + "2"
        marked = (f'<b data-code="true">{code}</b> <i data-code>C3 2 {code} 1</i> <span data-code="true">…{code}</span> <span data-code>…3({code}(2</span> '
                  f'<button data-code="" aria-label="Level 9: {code}">{code}</button> <button aria-label="Nível 9: {code}" data-code>{code}</button>')
        self.put("dist/index.html", self.PAGE.format(marked))
        self.assertEqual(self.copy.guards("screens"), (0, ""))
        for text in (f"<b>{code}</b>", f"<b data-code>A{7}</b>", f"<b data-code>C3</b> of {code}", f'<button aria-label="Level 9: {code}">x</button>',
                     f'<button data-code aria-label="Phase {code}">C3</button>', f'<button data-code aria-label="Level 9: {code} done">C3</button>'):
            with self.subTest(text):
                self.put("dist/index.html", self.PAGE.format(text))
                self.refused("codes", "screens", seal=False)

    def test_a_table_of_positions_that_is_not_declared(self):
        self.put("src/data/places.csv", "Name,Longitude,Latitude\nHere,-45.1,-22.9\n")
        self.refused("geometries", "repo", seal=False)


if __name__ == "__main__":
    unittest.main()
