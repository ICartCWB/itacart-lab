"""Generate the data of the pages: the results, from the public package, and the illustrative example, from the library.

    python -I datagen/build.py [--package public-data] [--out src/generated] [--no-library]

Writes, in src/generated, which is never committed:

    numbers.json          every declared number, by key
    number-sources.csv    the table that links every number to the public file, the row and the column it comes from
    sets.json             the versions panel: date, manifest and software of every frozen set, and the pages that read it
    reach-map.json        the samples that a touch on the world map reads, in a compact writing
    coverings.json        the marks of the drawing of cost: every covering and every count, by class of polygon
    example/              what Why and Proposal show of the illustrative example: see the folder example, beside this file

It also asks the library installed in the build, itacart 1.3.0, for a few values of the package, and stops if they differ:
the site has a single version of the library, and it has to be the one of the results.
"""
import argparse
import csv
import io
import json
import pathlib
import sys
from decimal import ROUND_HALF_EVEN, Decimal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from derived import DERIVED  # noqa: E402
from public_package import Package, PackageError, slug  # noqa: E402

LANGUAGE_FREE_PAGES = ("home", "results", "results/grid", "results/library", "results/other-grids", "results/binary", "results/grid-contribution", "results/on-chain", "data")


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


def set_of(package, number):
    """The frozen set that a number comes from; the versions of the application come from none."""
    if number["source"] in ("set", "application"):
        return number["name"]
    return package[DERIVED[number["name"]][0] if number["source"] == "derived" else number["name"]].entry["set"]


def sets_panel(package, declared):
    reads = {}
    for number in declared:
        reads.setdefault(set_of(package, number), set()).update(number["pages"].split())
    panel = []
    for entry in package.sets.values():
        read = reads.get(entry["set"], set()) - {"data"}
        panel.append({**{k: entry[k] for k in ("set", "title", "about", "frozen_on", "files", "manifest_sha256", "versions")},
                      "pages": [p for p in LANGUAGE_FREE_PAGES if p in read]})
    return {"sets": panel, "application": package.application}


DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
EVERY = 2  # one of every two bins in each direction: 2 degrees


def small(number):
    """A whole number in a few characters: five bits in each, the sign in the first bit, and the sixth bit says that more comes."""
    number, out = 2 * number if number >= 0 else -2 * number - 1, ""
    while number > 31:
        out, number = out + DIGITS[number & 31 | 32], number >> 5
    return out + DIGITS[number]


def reach_map(package):
    """The base angle, in hundredths of a degree, and the reach, in 0.0001 cm, of the cells of the map, row by row from the south. Each one is
    written as its difference from the cell before it in the row."""
    table = package["cell-reach-map"]
    bins = {(Decimal(row["Lon (deg)"]), Decimal(row["Lat (deg)"])): row for row in table.rows}
    lons, lats = (sorted({place[axis] for place in bins}) for axis in (0, 1))
    if len(bins) != len(lons) * len(lats):
        raise PackageError("cell-reach-map: the lattice has holes")
    steps = {b - a for values in (lons, lats) for a, b in zip(values, values[1:])}
    if len(steps) != 1:
        raise PackageError("cell-reach-map: the lattice is not regular")
    lons, lats, text, trapezoids = lons[::EVERY], lats[::EVERY], [], []
    for j, lat in enumerate(lats):
        reach = angle = 0
        for i, lon in enumerate(lons):
            row = bins[lon, lat]
            here = [int((Decimal(row[column]) * times).to_integral_value(ROUND_HALF_EVEN)) for column, times in (("Reach (cm)", 10000), ("Base angle (deg)", 100))]
            text += small(here[0] - reach), small(here[1] - angle)
            reach, angle = here
            if row["Family"] == "trapezoid":
                trapezoids.append([j, i])
    return {"west": float(lons[0]), "south": float(lats[0]), "step": float(steps.pop() * EVERY), "columns": len(lons), "rows": len(lats), "samples": "".join(text), "trapezoids": trapezoids}


GRIDS = ("ITACaRT, count", "H3", "S2", "rHEALPix")


def coverings(package):
    """For each class of polygon, every covering and every count that was measured: the grid, the time in seconds, the size of the error in ppm, or the
    floor of the reference where the error is under it, whether it is at the floor, and, for a count, whether a covering has cells of about its size."""
    paired = {(row["Polygon"], row["ITACaRT resolution"]) for row in package["same-size-pairs"].rows}
    number, marks = lambda text: abs(float(text.replace(",", ""))), {}
    for row in package["coverings"].rows:
        if row["Area error (ppm)"] in ("refused", "-", ""):
            continue
        error, floor = number(row["Area error (ppm)"]), number(row["Floor (ppm)"]) if row["Floor (ppm)"] not in ("-", "") else 0.0
        grid = GRIDS.index(row["Grid"])
        marks.setdefault(slug(row["Class"]), []).append([grid, number(row["Time (s)"]), max(error, floor), error < floor, grid > 0 or (row["Polygon"], row["Resolution"]) in paired])
    return marks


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
    parser = argparse.ArgumentParser(description="Generate the data of the pages: the results and the illustrative example.")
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
    write("sets.json", json.dumps(sets_panel(package, declared), ensure_ascii=False, indent=1) + "\n")
    write("reach-map.json", json.dumps(reach_map(package)) + "\n")
    write("coverings.json", json.dumps(coverings(package)) + "\n")
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(["key", "value", "pages", "file", "row", "column", "how"])
    writer.writerows(rows)
    write("number-sources.csv", buffer.getvalue())
    checked = ""
    if not args.no_library:
        import example
        checked = f"; {check_library(package)} values equal in the library of the build; {example.write(args.out / 'example')} figures of the example"
    print(f"data: {len(values)} numbers from {len({r[3] for r in rows})} files{checked}")


if __name__ == "__main__":
    main()
