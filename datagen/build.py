"""Generate the data of the pages from the public package.

    python -I datagen/build.py [--package public-data] [--out src/generated] [--no-library]

Writes, in src/generated, which is never committed:

    numbers.json          every declared number, by key
    number-sources.csv    the table that links every number to the public file, the row and the column it comes from
    sets.json             the versions panel: date, manifest and software of every frozen set, and the pages that read it

It also asks the library installed in the build, itacart 1.3.0, for a few values of the package, and stops if they differ:
the site has a single version of the library, and it has to be the one of the results.
"""
import argparse
import csv
import io
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from derived import DERIVED  # noqa: E402
from public_package import Package, PackageError  # noqa: E402

LANGUAGE_FREE_PAGES = ("results", "results/grid", "results/library", "results/other-grids", "results/binary", "results/grid-contribution", "results/on-chain", "data")


def resolve(package, number):
    """Value, public file, row, column and how the number is obtained."""
    source, name, column = number["source"], number["name"], number["column"]
    if source == "table":
        table = package[name]
        key = tuple(number["row"].split(" | "))
        value, how = table.cell(key, column), "the cell"
        if number["part"]:
            if number["part"] not in value:
                raise PackageError(f"{number['key']}: the cell no longer has “{number['part']}”")
            value, how = number["part"], "part of the cell"
        return value, table.file, number["row"], column, how
    if source == "stated":
        return package[name].stated(column), "dictionary.json", name, column, "stated in the title or in the note of the table"
    if source == "set":
        return package.of_set(name, column), "sets.json", name, column, "metadata of the set"
    if source == "application":
        return package.application[column], "sets.json", "application", column, "version of the application"
    if source == "derived":
        table, function = DERIVED[name]
        return function(package), package[table].file, "", "", function.__doc__.strip()
    raise PackageError(f"{number['key']}: unknown source {source!r}")


def numbers(package, declared):
    values, rows = {}, []
    for number in declared:
        if number["key"] in values:
            raise PackageError(f"declared twice: {number['key']}")
        unknown = set(number["pages"].split()) - set(LANGUAGE_FREE_PAGES)
        if unknown:
            raise PackageError(f"{number['key']}: unknown page {', '.join(sorted(unknown))}")
        value, file, row, column, how = resolve(package, number)
        values[number["key"]] = value
        rows.append([number["key"], value, number["pages"], file, row, column, how])
    return values, rows


def sets_panel(package, rows):
    folders = {}
    for _key, _value, pages, file, *_rest in rows:
        folders.setdefault(file.split("/")[0], set()).update(pages.split())
    panel = []
    for entry in package.sets.values():
        read = folders.get(entry["set"], set()) - {"data"}
        panel.append({**{k: entry[k] for k in ("set", "title", "about", "frozen_on", "files", "manifest_sha256", "versions")},
                      "pages": [p for p in LANGUAGE_FREE_PAGES if p in read]})
    return {"sets": panel, "application": package.application}


def check_library(package):
    """The library of the build against the package: base angle and reach at the five reference points."""
    import itacart
    expected = package.application["itacart"]
    if itacart.__version__ != expected:
        raise PackageError(f"itacart {itacart.__version__} is installed, and the site has a single version, {expected}")
    table = package["cell-reference-points"]
    for row in table.rows:
        cell = itacart.geo_to_cell(float(row["Lon (deg)"]), float(row["Lat (deg)"]), 13)
        for column, value in (("Angle at Res 13 (deg)", itacart.cell_base_angle(cell)), ("Reach at Res 13 (cm)", itacart.cell_max_uncertainty(cell) * 100)):
            if f"{value:.4f}" != row[column]:
                raise PackageError(f"itacart gives {value:.4f} for {column} at {row['Point']}, and the package has {row[column]}")
    return 2 * len(table.rows)


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Generate the data of the pages from the public package.")
    root = pathlib.Path(__file__).resolve().parent.parent
    parser.add_argument("--package", type=pathlib.Path, default=root / "public-data")
    parser.add_argument("--numbers", type=pathlib.Path, default=root / "datagen" / "numbers.csv")
    parser.add_argument("--out", type=pathlib.Path, default=root / "src" / "generated")
    parser.add_argument("--no-library", action="store_true", help="only to compare the numbers where the library is not installed")
    args = parser.parse_args()
    package = Package(args.package)
    declared = list(csv.DictReader(args.numbers.open(encoding="utf-8", newline="")))
    values, rows = numbers(package, declared)
    args.out.mkdir(parents=True, exist_ok=True)
    write = lambda name, text: (args.out / name).write_bytes(text.encode("utf-8"))
    write("numbers.json", json.dumps(values, ensure_ascii=False, indent=0) + "\n")
    write("sets.json", json.dumps(sets_panel(package, rows), ensure_ascii=False, indent=1) + "\n")
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(["key", "value", "pages", "file", "row", "column", "how"])
    writer.writerows(rows)
    write("number-sources.csv", buffer.getvalue())
    checked = "" if args.no_library else f"; {check_library(package)} values equal in the library of the build"
    print(f"data: {len(values)} numbers from {len({r[3] for r in rows})} files{checked}")


if __name__ == "__main__":
    main()
