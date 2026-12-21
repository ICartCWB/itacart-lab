"""The rules of the export, over a small invented set of results. The real rules are a private file and are not needed here."""
import copy
import hashlib
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = "id,centre,visibility,bytes\nA,Neighbour one,public,\"1,200\"\nB,Two,restricted,300\nC,Three,restricted,450\nD,Four,restricted,90\nTotal,All,,\"2,040\"\n"
sha = lambda text: hashlib.sha256(text.encode("utf-8")).hexdigest()


class Export(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.folder = pathlib.Path(self.temporary.name)
        frozen = self.folder / "frozen" / "one"
        frozen.mkdir(parents=True)
        (frozen / "table.csv").write_bytes(SOURCE.encode("utf-8"))
        manifest = json.dumps({"frozen": "2026-01-02T03:04:05-0300", "files": [1, 2, 3], "environment": {"tool": "tool version 9.1"}})
        (frozen / "list.json").write_bytes(manifest.encode("utf-8"))
        self.rules = {
            "package": {"title": "Example", "version": "0", "intro": ["An example."]},
            "application": {"versions": {"tool": "9.1"}},
            "sets": [{"id": "one", "slug": "first-set", "title": "First set", "about": "About.", "manifest": "one/list.json", "manifest_sha256": sha(manifest),
                      "versions": {"tool": {"file": "one/list.json", "sha256": sha(manifest), "path": "environment.tool", "strip": "tool version "}}}],
            "tables": [{"set": "one", "name": "sizes", "source": "one/table.csv", "sha256": sha(SOURCE), "format": "csv", "header": ["id", "centre", "visibility", "bytes"],
                        "columns": ["Item", "Center", "Visibility", "Bytes"], "columns_out": {}, "title": "Sizes.", "row": "one item", "note": "Note.", "grain": "item", "key": ["Item"],
                        "range_rows": {"where": {"Visibility": ["restricted"]}, "count": 3, "reason": "only together", "label": {"Item": "Together", "Center": "-"}, "range": ["Bytes"]},
                        "withhold": [{"where": {"Item": ["A"]}, "columns": ["Bytes"], "count": 1, "reason": "would give the rest"}]}],
        }

    def export(self, rules, *more):
        (self.folder / "map.json").write_text(json.dumps(rules), encoding="utf-8")
        return subprocess.run([sys.executable, "-I", str(ROOT / "tools" / "export_public.py"), "--frozen", str(self.folder / "frozen"), "--map", str(self.folder / "map.json"),
                               "--out", str(self.folder / "out"), *more], capture_output=True, text=True, encoding="utf-8")

    def test_the_rules_are_applied(self):
        done = self.export(self.rules)
        self.assertEqual(done.returncode, 0, done.stderr)
        table = (self.folder / "out" / "first-set" / "sizes.csv").read_text(encoding="utf-8")
        self.assertEqual(table, 'Item,Center,Visibility,Bytes\nA,Neighbor one,public,withheld\nTotal,All,,"2,040"\nTogether,-,restricted,90 to 450\n')
        manifest = json.loads((self.folder / "out" / "manifest.json").read_text(encoding="utf-8"))
        entry = next(f for f in manifest["files"] if f["path"] == "first-set/sizes.csv")
        self.assertEqual((entry["source_sha256"], entry["sha256"], entry["rows"]), (sha(SOURCE), sha(table), 3))
        self.assertNotIn("one/table.csv", (self.folder / "out" / "manifest.json").read_text(encoding="utf-8"))
        sets = json.loads((self.folder / "out" / "sets.json").read_text(encoding="utf-8"))["sets"]
        self.assertEqual((sets[0]["versions"], sets[0]["files"]), ({"tool": "9.1"}, 3))

    def test_the_same_input_gives_the_same_bytes(self):
        self.export(self.rules)
        self.assertEqual(self.export(self.rules, "--check").returncode, 0)
        with (self.folder / "out" / "README.md").open("a", encoding="utf-8") as file:
            file.write("one more line\n")
        self.assertNotEqual(self.export(self.rules, "--check").returncode, 0)

    def test_what_the_rules_do_not_account_for_stops_the_export(self):
        def changed(change):
            rules = copy.deepcopy(self.rules)
            change(rules["tables"][0])
            return rules

        cases = {
            "another source": lambda t: t.update(sha256="0" * 64),
            "another header": lambda t: t.update(header=["id", "centre", "visibility", "size"]),
            "a column that leaves without a reason": lambda t: t.update(columns=["Item", None, "Visibility", "Bytes"], range_rows={**t["range_rows"], "label": {"Item": "Together"}}),
            "another number of rows": lambda t: t["range_rows"].update(count=2),
            "a column of the group without a rule": lambda t: t["range_rows"].update(range=[]),
            "a label that is not there": lambda t: t.update(values={"Item": {"Z": "Last"}}),
        }
        for name, change in cases.items():
            with self.subTest(name):
                self.assertNotEqual(self.export(changed(change)).returncode, 0)
                self.assertFalse((self.folder / "out").exists())


if __name__ == "__main__":
    unittest.main()
