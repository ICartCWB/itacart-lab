"""Read the public package, and nothing else.

Every number of the site comes from here, as the text of a cell: no number is typed in a page and none is computed again. Each reading
leaves a record of the file, the row and the column, and from the records the build writes the table that links every number to its file.
"""
import csv
import io
import json
import pathlib
import re
import unicodedata

WITHHELD = "withheld"


class PackageError(SystemExit):
    def __init__(self, message):
        super().__init__(f"data: {message}")


def slug(text):
    """A neutral, stable piece of a key: “Median |error| (ppm)” -> median-error-ppm."""
    text = re.sub(r"^\s*[-−](?=\d)", "minus ", text)
    for sign, word in (("<", " under "), (">=", " from "), (">", " over "), ("%", " pct "), ("²", "2"), ("³", "3"), ("°", " deg "), ("µ", "u"), ("÷", " by ")):
        text = text.replace(sign, word)
    text = re.sub(r"(?<=\d),(?=\d{3})", "", text)
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def whole(text):
    """The integer written in a cell, with its commas."""
    if not re.fullmatch(r"[+\-−]?\d[\d,]*", text):
        raise PackageError(f"not a whole number: {text!r}")
    return int(text.replace(",", "").replace("−", "-"))


class Table:
    def __init__(self, entry, text):
        rows = list(csv.reader(io.StringIO(text, newline="")))
        self.name, self.file, self.entry = entry["table"], entry["file"], entry
        self.columns, self.rows = rows[0], [dict(zip(rows[0], row)) for row in rows[1:]]
        self.key = entry["key"]
        self.by_key = {tuple(row[c] for c in self.key): row for row in self.rows}

    def row(self, *key):
        if key not in self.by_key:
            raise PackageError(f"{self.name}: no row {' | '.join(key)}")
        return self.by_key[key]

    def cell(self, key, column):
        key = (key,) if isinstance(key, str) else tuple(key)
        row = self.row(*key)
        if column not in row:
            raise PackageError(f"{self.name}: no column {column!r}")
        if row[column] == WITHHELD:
            raise PackageError(f"{self.name}: {' | '.join(key)}, {column}: the package withholds this number")
        return row[column]

    def where(self, **match):
        return [row for row in self.rows if all(row[c.replace("_", " ")] == v for c, v in match.items())]

    def single(self, column, rows=None):
        """The value that a column repeats in every row."""
        values = {row[column] for row in (self.rows if rows is None else rows)}
        if len(values) != 1:
            raise PackageError(f"{self.name}: {column!r} has {len(values)} values, one expected")
        return values.pop()

    def stated(self, label):
        """A number that the title or the note of the table gives in words."""
        if label not in self.entry.get("stated", {}):
            raise PackageError(f"{self.name}: nothing stated as {label!r}")
        return self.entry["stated"][label]["value"]


class Package:
    def __init__(self, folder):
        self.folder = pathlib.Path(folder)
        read = lambda name: (self.folder / name).read_text(encoding="utf-8")
        self.dictionary = json.loads(read("dictionary.json"))["tables"]
        meta = json.loads(read("sets.json"))
        self.sets = {s["set"]: s for s in meta["sets"]}
        self.application = meta["application"]
        self.tables = {entry["table"]: Table(entry, read(entry["file"])) for entry in self.dictionary}

    def __getitem__(self, name):
        if name not in self.tables:
            raise PackageError(f"no table {name!r} in the package")
        return self.tables[name]

    def of_set(self, name, field):
        """Metadata of a frozen set: “files”, “versions.itacart”, “stated.polygons”."""
        value = self.sets[name] if name in self.sets else None
        if value is None:
            raise PackageError(f"no set {name!r} in the package")
        first, _, rest = field.partition(".")
        value = value.get(first)
        if rest:
            value = (value or {}).get(rest)
        if isinstance(value, dict):
            value = value.get("value")
        if value is None:
            raise PackageError(f"set {name}: no {field!r}")
        return str(value)
