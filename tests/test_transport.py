"""The package that carries the repository: complete, checked, and unable to write outside it."""
import pathlib
import subprocess
import sys
import unittest
import zipfile
from collections import Counter

from helpers import ROOT, Copy

sys.path.insert(0, str(ROOT / "tools"))
from guards import repository_files  # noqa: E402

MODULES = {".js", ".jsx", ".mjs", ".ts", ".tsx"}


class Transport(unittest.TestCase):
    def setUp(self):
        self.copy = Copy()
        self.addCleanup(self.copy.close)
        self.zip = self.copy.folder / "package.zip"

    def run_it(self, *args):
        return subprocess.run([sys.executable, "-I", str(self.copy.root / "tools" / "transport.py"), *map(str, args)], capture_output=True, text=True, encoding="utf-8")

    def rewrite(self, change):
        """The package again, with its entries changed and its manifest as it was."""
        with zipfile.ZipFile(self.zip) as old:
            entries = [(i.filename, old.read(i)) for i in old.infolist()]
        with zipfile.ZipFile(self.zip, "w") as new:
            for name, data in change(entries):
                new.writestr(name, data)

    def test_there_and_back(self):
        self.assertEqual(self.run_it("pack", "--out", self.zip).returncode, 0)
        self.assertEqual(self.run_it("verify", self.zip).returncode, 0)
        names = {pathlib.PurePosixPath(n).relative_to("copy").as_posix() for n in zipfile.ZipFile(self.zip).namelist()}
        self.assertIn("public-data/manifest.json", names)
        self.assertFalse([n for n in names if n.startswith((".git/", "node_modules/", "dist/", ".venv/")) or ".env" in n])

        root = self.copy.root
        page = root / "src" / "site" / "text.ts"
        right = page.read_bytes()
        page.write_text("changed", encoding="utf-8")
        (root / "robots.txt").write_text("one file more", encoding="utf-8")
        (root / "public" / "theme.js").unlink()
        (root / ".env").write_text("NAME=value", encoding="utf-8")
        shown = self.run_it("apply", self.zip).stdout
        self.assertIn("1 new, 1 changed, 1 deleted", shown)
        self.assertEqual(page.read_text(encoding="utf-8"), "changed")
        self.assertEqual(self.run_it("apply", self.zip, "--yes").returncode, 0)
        self.assertEqual(page.read_bytes(), right)
        self.assertTrue((root / "public" / "theme.js").exists())
        self.assertFalse((root / "robots.txt").exists())
        self.assertTrue((root / ".env").exists(), "a file with the settings of the machine was deleted")

    def test_the_folder_as_it_comes_out_of_the_package(self):
        """Unzipped by hand, with its manifest: the guards pass, git leaves the manifest out, and the package made from there is the same."""
        self.assertEqual(self.run_it("pack", "--out", self.zip).returncode, 0)
        place = self.copy.folder / "another machine"
        with zipfile.ZipFile(self.zip) as package:
            package.extractall(place)
        self.copy.root = place / "copy"
        self.assertTrue((self.copy.root / "MANIFEST.sha256").exists())
        self.assertEqual(self.copy.guards("package", "repo"), (0, ""))
        again = self.copy.folder / "again.zip"
        self.assertEqual(self.run_it("pack", "--out", again).returncode, 0)
        self.assertEqual(again.read_bytes(), self.zip.read_bytes())
        for args in (["init", "-q"], ["add", "-A"]):
            subprocess.run(["git", *args], cwd=self.copy.root, check=True, capture_output=True)
        staged = subprocess.run(["git", "ls-files"], cwd=self.copy.root, check=True, capture_output=True, text=True).stdout.splitlines()
        self.assertIn("tools/guards.py", staged)
        self.assertNotIn("MANIFEST.sha256", staged)

    def test_a_package_that_is_not_what_it_says(self):
        cases = {
            "a file changed": lambda e: [(n, b"other" if n.endswith("theme.js") else d) for n, d in e],
            "a file more": lambda e: e + [("copy/extra.txt", b"x")],
            "a file less": lambda e: [x for x in e if not x[0].endswith("theme.js")],
            "a name that leaves the folder": lambda e: e + [("copy/../../outside.txt", b"x")],
            "a file of settings": lambda e: e + [("copy/.env", b"x")],
            "no manifest": lambda e: [x for x in e if not x[0].endswith("MANIFEST.sha256")],
        }
        for name, change in cases.items():
            with self.subTest(name):
                self.assertEqual(self.run_it("pack", "--out", self.zip).returncode, 0)
                self.rewrite(change)
                self.assertNotEqual(self.run_it("verify", self.zip).returncode, 0)
                self.assertNotEqual(self.run_it("apply", self.zip, "--yes").returncode, 0)
        self.assertFalse((self.copy.folder.parent / "outside.txt").exists())

    def test_windows_can_tell_the_files_apart(self):
        """There, a name in capitals is the same name, and an import without its extension takes the first file that has it."""
        files = [pathlib.PurePosixPath(path) for path in repository_files(ROOT)]
        for names in ([str(f) for f in files], [str(f.with_suffix("")) for f in files if f.suffix in MODULES]):
            times = Counter(name.lower() for name in names)
            self.assertEqual([name for name in names if times[name.lower()] > 1], [])
        self.assertEqual([str(f) for f in files if set(str(f)) & set('<>:"|?*\\') or any(part[-1] in ". " for part in f.parts)], [])

    def test_the_guards_come_before_the_package(self):
        (self.copy.root / "src" / "area.geojson").write_text("{}", encoding="utf-8")
        self.assertNotEqual(self.run_it("pack", "--out", self.zip).returncode, 0)
        self.assertFalse(self.zip.exists())


if __name__ == "__main__":
    unittest.main()
