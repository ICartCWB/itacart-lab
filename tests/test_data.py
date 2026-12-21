"""The numbers of the site: every one is declared once, comes from the public package and has a key of its own."""
import csv
import pathlib
import re
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "datagen"))
import build  # noqa: E402
from derived import DERIVED  # noqa: E402
from public_package import WITHHELD, Package, PackageError, slug  # noqa: E402


class Numbers(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.package = Package(ROOT / "public-data")
        with (ROOT / "datagen" / "numbers.csv").open(encoding="utf-8", newline="") as file:
            cls.declared = list(csv.DictReader(file))
        cls.values, cls.rows = build.numbers(cls.package, cls.declared)

    def test_every_declared_number_has_a_value_and_a_public_file(self):
        self.assertEqual(len(self.values), len(self.declared))
        for key, _value, _pages, file, *_ in self.rows:
            self.assertTrue((ROOT / "public-data" / file).exists(), key)
        # A cell that the table leaves empty, where the check does not apply, is the only empty value there is.
        self.assertEqual({key.split("/")[0] for key, value in self.values.items() if not value}, {"token-recount-1-3-0"})

    def test_no_withheld_number_is_read(self):
        self.assertNotIn(WITHHELD, self.values.values())
        with self.assertRaises(PackageError):
            self.package["neighbor-code-savings"].cell("Land parcels", "Vertices crossing Res 1")

    def test_every_cell_has_its_own_key(self):
        for table in self.package.tables.values():
            columns = [slug(c) for c in table.columns]
            rows = ["/".join(slug(part) for part in key) for key in table.by_key]
            self.assertEqual(len(set(columns)), len(columns), table.name)
            self.assertEqual(len(set(rows)), len(rows), table.name)
            self.assertEqual(len(rows), len(table.rows), table.name)

    def test_the_pages_of_the_numbers_are_pages_of_the_site(self):
        site = set(re.findall(r"page\(\"([\w/-]+)\"", (ROOT / "src" / "site" / "pages.ts").read_text(encoding="utf-8")))
        self.assertLessEqual(set(build.LANGUAGE_FREE_PAGES), site)

    def test_the_functions_say_how_they_obtain_the_number(self):
        for name, (table, function) in DERIVED.items():
            self.assertIn(table, self.package.tables, name)
            self.assertTrue(function.__doc__, name)


class Drawings(unittest.TestCase):
    """What the scripts of two drawings read: a compact writing of public tables, and nothing else."""

    @classmethod
    def setUpClass(cls):
        cls.package = Package(ROOT / "public-data")

    def test_the_samples_of_the_map_are_those_of_the_table(self):
        written = build.reach_map(self.package)
        numbers, number, places = [], 0, 0
        for letter in written["samples"]:  # as src/results/grid/samples.ts reads it
            digit = build.DIGITS.index(letter)
            number |= (digit & 31) << 5 * places
            places += 1
            if digit < 32:
                numbers.append(-(number >> 1) - 1 if number & 1 else number >> 1)
                number = places = 0
        self.assertEqual(len(numbers), 2 * written["columns"] * written["rows"])
        table = {(float(row["Lon (deg)"]), float(row["Lat (deg)"])): row for row in self.package["cell-reach-map"].rows}
        for j in range(written["rows"]):
            reach = angle = 0
            for i in range(written["columns"]):
                k = 2 * (j * written["columns"] + i)
                reach, angle = reach + numbers[k], angle + numbers[k + 1]
                row = table[written["west"] + i * written["step"], written["south"] + j * written["step"]]
                self.assertAlmostEqual(reach / 10000, float(row["Reach (cm)"]), delta=0.00006)
                self.assertAlmostEqual(angle / 100, float(row["Base angle (deg)"]), delta=0.006)
                self.assertEqual([j, i] in written["trapezoids"], row["Family"] == "trapezoid")

    def test_every_covering_with_an_error_has_a_mark(self):
        rows = [row for row in self.package["coverings"].rows if row["Area error (ppm)"] not in ("refused", "-", "")]
        marks = build.coverings(self.package)
        self.assertEqual(sum(map(len, marks.values())), len(rows))
        self.assertEqual(sorted(mark[1] for of_class in marks.values() for mark in of_class), sorted(float(row["Time (s)"].replace(",", "")) for row in rows))


class Sets(unittest.TestCase):
    def test_every_frozen_set_says_the_pages_that_read_it(self):
        package = Package(ROOT / "public-data")
        with (ROOT / "datagen" / "numbers.csv").open(encoding="utf-8", newline="") as file:
            panel = build.sets_panel(package, list(csv.DictReader(file)))
        self.assertEqual(len(panel["sets"]), len(package.sets))
        for entry in panel["sets"]:
            self.assertTrue(entry["pages"], entry["set"])
            self.assertNotIn("data", entry["pages"], entry["set"])


class Slug(unittest.TestCase):
    def test_slug(self):
        for text, expected in {"Median |error| (ppm)": "median-error-ppm", "32,000,000 (Fuji)": "32000000-fuji", "-10.000": "minus-10-000", ">=4096 B": "from-4096-b",
                               "<256 B": "under-256-b", "Cell area (m²)": "cell-area-m2", "São Paulo": "sao-paulo", "Ratio (grid ÷ ITACaRT)": "ratio-grid-by-itacart"}.items():
            self.assertEqual(slug(text), expected)


if __name__ == "__main__":
    unittest.main()
