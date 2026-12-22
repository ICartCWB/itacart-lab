"""The deposit: the package of the site, byte by byte, with a description that says the same as the site."""
import json
import pathlib
import subprocess
import sys
import unittest
import zipfile

from helpers import ANONYMOUS, Copy


class Deposit(unittest.TestCase):
    def setUp(self):
        self.copy = Copy()
        self.addCleanup(self.copy.close)

    def write(self, name="deposit.zip"):
        file = self.copy.folder / name
        done = subprocess.run([sys.executable, "-I", str(self.copy.root / "tools" / "deposit.py"), "--out", str(file)], capture_output=True, text=True, encoding="utf-8")
        return file, done

    def read(self, file):
        with zipfile.ZipFile(file) as package:
            return {name.split("/", 1)[1]: package.read(name) for name in package.namelist()}

    def test_it_holds_the_package_of_the_site(self):
        file, done = self.write()
        self.assertEqual(done.returncode, 0, done.stderr)
        files, folder = self.read(file), self.copy.root / "public-data"
        here = {"public-data/" + p.relative_to(folder).as_posix(): p.read_bytes() for p in folder.rglob("*") if p.is_file()}
        self.assertEqual({path: data for path, data in files.items() if path.startswith("public-data/")}, here)
        self.assertEqual(set(files) - set(here), {"README.md", "CITATION.cff", "metadata.json"})
        self.assertEqual(file.read_bytes(), self.write("again.zip")[0].read_bytes(), "the same repository gives the same zip")

    def test_the_doi_is_in_every_description(self):
        about = self.copy.json("src/site/deposit.json")
        self.copy.write_json("src/site/deposit.json", {**about, "doi": "10.5281/zenodo.1234567"})
        files = self.read(self.write()[0])
        for name in ("README.md", "CITATION.cff", "metadata.json"):
            self.assertIn("10.5281/zenodo.1234567", files[name].decode("utf-8"), name)
        self.assertEqual(json.loads(files["metadata.json"])["version"], about["version"])

    def test_a_restricted_item_stops_it(self):
        path = next(p.relative_to(self.copy.root / "public-data").as_posix() for p in sorted((self.copy.root / "public-data").rglob("*.csv")))
        rows = self.copy.table(path)
        rows[1][0] = ANONYMOUS
        self.copy.write_table(path, rows)
        self.copy.seal()
        file, done = self.write()
        self.assertNotEqual(done.returncode, 0)
        self.assertFalse(pathlib.Path(file).exists())


if __name__ == "__main__":
    unittest.main()
