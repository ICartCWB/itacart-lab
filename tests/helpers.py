"""Copies of the repository to break on purpose. Nothing here touches the real files."""
import csv
import hashlib
import io
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
LEFT_OUT = shutil.ignore_patterns(".git", "node_modules", ".venv", "dist", ".astro", ".vercel", "__pycache__", "generated")
WITHHELD = "withheld"
# An id with the form of the anonymous ones, written in two pieces so that the guards do not find it in this file.
ANONYMOUS = "T" + "-999"


def link(target, place):
    """A link to a folder, without a copy: a junction on Windows, where symbolic links need a permission."""
    if os.name == "nt":
        subprocess.run(["cmd", "/c", "mklink", "/J", str(place), str(target)], check=True, stdout=subprocess.DEVNULL)
    else:
        os.symlink(target, place, target_is_directory=True)


class Copy:
    """A copy of the repository in a temporary folder."""

    def __init__(self, installed=False):
        self.folder = pathlib.Path(tempfile.mkdtemp(prefix="itacart-lab-")).resolve()
        self.root = self.folder / "copy"
        shutil.copytree(ROOT, self.root, ignore=LEFT_OUT)
        if installed:
            for name in ("node_modules", ".venv"):
                link(ROOT / name, self.root / name)

    def close(self):
        for name in ("node_modules", ".venv"):
            place = self.root / name
            if place.is_symlink():
                place.unlink()
            elif os.name == "nt" and place.exists():
                os.rmdir(place)  # the junction, not what it points to
        shutil.rmtree(self.folder, ignore_errors=True)

    # ------------------------------------------------------------ the package

    def json(self, path):
        return json.loads((self.root / path).read_text(encoding="utf-8"))

    def write_json(self, path, value):
        (self.root / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    def table(self, path):
        return list(csv.reader(io.StringIO((self.root / "public-data" / path).read_bytes().decode("utf-8"), newline="")))

    def write_table(self, path, rows):
        buffer = io.StringIO(newline="")
        csv.writer(buffer, lineterminator="\n").writerows(rows)
        (self.root / "public-data" / path).write_bytes(buffer.getvalue().encode("utf-8"))

    def seal(self):
        """Write the manifest again, as an export would: the package is whole, and only its content is wrong."""
        folder = self.root / "public-data"
        manifest = self.json("public-data/manifest.json")
        known = {f["path"]: f for f in manifest["files"]}
        files = []
        for file in sorted(p for p in folder.rglob("*") if p.is_file() and p.name != "manifest.json"):
            path, data = file.relative_to(folder).as_posix(), file.read_bytes()
            entry = {"path": path, "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
            if path.endswith(".csv"):
                entry["rows"] = len(self.table(path)) - 1
                entry["source_sha256"] = known.get(path, {}).get("source_sha256", "0" * 64)
            files.append(entry)
        manifest["files"] = files
        self.write_json("public-data/manifest.json", manifest)

    # ------------------------------------------------------------ programs

    def guards(self, *what):
        """Exit code and what was found."""
        done = subprocess.run([sys.executable, "-I", str(self.root / "tools" / "guards.py"), *what, "--root", str(self.root), "--require-package"],
                              capture_output=True, text=True, encoding="utf-8")
        return done.returncode, done.stderr

    def node(self, *steps):
        env = {**os.environ, "PYTHONUTF8": "1", "NO_COLOR": "1"}
        done = subprocess.run(["node", "tools/run.mjs", *steps], cwd=self.root, capture_output=True, text=True, encoding="utf-8", env=env)
        return done.returncode, done.stdout + done.stderr
