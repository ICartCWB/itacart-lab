"""Carry the repository between machines as one zip with a manifest.

    python -I tools/transport.py pack [--out FILE.zip]        write the package; the guards run first
    python -I tools/transport.py verify FILE.zip              check every file against the manifest
    python -I tools/transport.py apply FILE.zip [--yes]       bring this repository to what is in the package

The package holds what git would take, and nothing else: no .git, no installed or built folder, no .env. Its MANIFEST.sha256 has one line
for each file. “apply” verifies first and shows what would change; with --yes it writes, and deletes the files that left the package.
It never touches .git, .env files, or what is installed or built, and it does not commit: the commit is a step of who applies it.
"""
import argparse
import hashlib
import pathlib
import subprocess
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from guards import repository_files  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIST = "MANIFEST.sha256"
WHEN = (2026, 1, 1, 0, 0, 0)
EXECUTABLE = {".githooks/pre-commit"}


def of_this_machine(path):
    """Settings and keys: never read, never written and never deleted, even where git is not there to ignore them."""
    name = pathlib.PurePosixPath(path).name
    return name.startswith(".env") or name.endswith((".pem", ".key"))


def pack(out):
    guards = subprocess.run([sys.executable, "-I", str(ROOT / "tools" / "guards.py"), "package", "repo", "--require-package"])
    if guards.returncode:
        sys.exit("transport: the guards refused the repository; no package was written")
    files = {path: (ROOT / path).read_bytes() for path in repository_files(ROOT) if path != LIST and not path.endswith(".zip")}
    listing = "".join(f"{hashlib.sha256(data).hexdigest()}  {path}\n" for path, data in sorted(files.items()))
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as package:
        for path, data in [(LIST, listing.encode("utf-8")), *sorted(files.items())]:
            entry = zipfile.ZipInfo(f"{ROOT.name}/{path}", WHEN)
            entry.compress_type, entry.create_system = zipfile.ZIP_DEFLATED, 3
            entry.external_attr = (0o100755 if path in EXECUTABLE else 0o100644) << 16
            package.writestr(entry, data)
    print(f"transport: {out.name}: {len(files)} files, {out.stat().st_size:,} bytes, sha256 {hashlib.sha256(out.read_bytes()).hexdigest()}")


def read(file):
    """The files of a package, after every check: safe names, one top folder, the manifest and nothing beside it."""
    files = {}
    with zipfile.ZipFile(file) as package:
        for entry in package.infolist():
            if entry.is_dir():
                continue
            parts = pathlib.PurePosixPath(entry.filename).parts
            if entry.filename.startswith("/") or ".." in parts or "\\" in entry.filename or ":" in entry.filename or len(parts) < 2:
                sys.exit(f"transport: unsafe name in the package: {entry.filename}")
            if of_this_machine(entry.filename):
                sys.exit(f"transport: a file of settings or a key in the package: {entry.filename}")
            files["/".join(parts[1:])] = package.read(entry)
        if len({pathlib.PurePosixPath(n).parts[0] for n in package.namelist()}) != 1:
            sys.exit("transport: the package has more than one folder")
    if LIST not in files:
        sys.exit("transport: the package has no manifest")
    expected = dict(reversed(line.split("  ", 1)) for line in files.pop(LIST).decode("utf-8").splitlines())
    wrong = sorted(set(files) ^ set(expected)) + sorted(p for p in set(files) & set(expected) if hashlib.sha256(files[p]).hexdigest() != expected[p])
    if wrong:
        sys.exit("transport: not what the manifest says: " + ", ".join(wrong[:10]))
    return files


def apply(file, yes):
    files = read(file)
    here = {p for p in repository_files(ROOT) if p != LIST and not of_this_machine(p)}
    new = sorted(set(files) - here)
    changed = sorted(p for p in set(files) & here if (ROOT / p).read_bytes() != files[p])
    gone = sorted(here - set(files))
    for word, paths in (("new", new), ("changed", changed), ("deleted", gone)):
        for path in paths:
            print(f"  {word}: {path}")
    print(f"transport: {len(new)} new, {len(changed)} changed, {len(gone)} deleted, {len(files) - len(new) - len(changed)} equal")
    if not yes:
        print("transport: nothing was written; run again with --yes to do it")
        return
    for path in new + changed:
        target = ROOT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(files[path])
        if path in EXECUTABLE:
            target.chmod(0o755)
    for path in gone:
        (ROOT / path).unlink()
    print("transport: done; the next step is the commit, which runs the guards")


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Carry the repository between machines as one zip with a manifest.")
    parser.add_argument("what", choices=["pack", "verify", "apply"])
    parser.add_argument("file", nargs="?", type=pathlib.Path)
    parser.add_argument("--out", type=pathlib.Path, default=ROOT.parent / f"{ROOT.name}.zip")
    parser.add_argument("--yes", action="store_true")
    args = parser.parse_args()
    if args.what == "pack":
        return pack(args.out)
    if not args.file:
        parser.error("which package?")
    if args.what == "verify":
        return print(f"transport: {args.file.name}: {len(read(args.file))} files, all equal to the manifest")
    return apply(args.file, args.yes)


if __name__ == "__main__":
    main()
