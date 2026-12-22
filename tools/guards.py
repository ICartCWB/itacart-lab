"""Guards of the ITACaRT Web Lab.

    python -I tools/guards.py package repo      before the data are read, and before every commit
    python -I tools/guards.py screens           over the pages, after they are built

They stop the build and the commit; they do not only warn. While one of them fails, no page is published and no
data enter the history of the repository, which is permanent. What they look for:

    integrity     the package is the one of its manifest, file by file
    visibility    restricted items only in aggregates: no row, no name, no anonymous id, no point and no map
    disclosure    no total from which the value of a single restricted item can be worked out
    codes         no internal code of the project and no internal file name
    addresses     only the contracts of the registry on the test network
    secrets       no key, token or password
    geometries    no coordinates of a parcel, in any format, outside the declared public files; of the illustrative example, only what its
                  generator writes, and only while it is of the declared vertices
    wording       American English and one version of the library

The lists they use are in guards.json. The names of the restricted items are there only as sha256.
Only the standard library is used. Exit code: 0 when everything passes, 1 when something is found.
"""
import argparse
import csv
import hashlib
import html
import io
import json
import pathlib
import re
import struct
import subprocess
import sys
import unicodedata
from decimal import ROUND_HALF_EVEN, Decimal
from fractions import Fraction

WITHHELD = "withheld"
GRAINS = {"level", "position", "check", "group", "item", "polygon", "transaction", "contract", "version"}
TEXT_FILES = {".astro", ".cjs", ".css", ".csv", ".html", ".in", ".js", ".json", ".jsx", ".md", ".mjs", ".ps1", ".py", ".sh", ".svg", ".toml",
              ".ts", ".tsx", ".txt", ".webmanifest", ".xml", ".yaml", ".yml", ""}
BINARY_FILES = {".avif", ".ico", ".jpg", ".jpeg", ".pdf", ".png", ".webp", ".woff", ".woff2"}
SKIP_FOLDERS = {".git", "node_modules", "dist", ".venv", ".astro", ".vercel", "__pycache__", "generated"}

# ---------------------------------------------------------------- patterns

ANONYMOUS_ID = re.compile(r"(?<![\w-])[TRG]-\d{3}[A-Za-z]?(?![\w-])")
CODES = [
    ("synthetic id", re.compile(r"(?<!\w)S\.[A-Z][A-Z0-9]{1,4}\.[A-Z0-9][A-Z0-9.]*")),
    ("experiment", re.compile(r"(?<![\w#.-])X[1-4](?:\.\d+)?(?:[a-z]|v)?(?![\w-])")),
    ("phase", re.compile(r"(?<![\w#.(/-])A[1-7]b?(?:_r\d+)?(?![\w(-])")),
    ("phase", re.compile(r"(?<!\w)[Aa][1-7]b?_(?:r\d+|grids)\w*")),
    ("stage", re.compile(r"(?<!\w)S[12][ab](?:\.\d)?(?!\w)")),
    ("revision", re.compile(r"\brevision r\d\b|(?<=[\s(,])r[2-9](?=[\s),.;])")),
    ("decision or pending item", re.compile(r"(?<![\w-])[DP]-(?:[A-Z]{1,2}\d?[a-z]?\.\d+|S\d[a-z]\.\d+)")),
    ("objective", re.compile(r"(?<!\w)OE\d(?!\w)")),
    ("gas model", re.compile(r"(?<![\w#.-])M[1-4](?=[\s),.;:]|$)(?!\s*-?\d)")),
    ("internal file", re.compile(r"(?<!\w)x\d{1,2}[a-z]{0,3}\d?_[a-z0-9_]+")),
    ("internal folder", re.compile(r"(?<!\w)(?:experiment[s]/|results/a\d|a\d/(?:csv|tables|500m))")),
    ("internal file", re.compile(r"\bMANI[F]EST\.json\b|\brun_info\b|\breport_summary\b|\bcatalog\.csv\b")),
    ("internal label", re.compile(r"\bripu[t]il\b|\bR[I]P\b|\bSPIU[n]et\b", re.I)),
]
PLACE = re.compile(r"(?i)^(?:[\w-]+[ _])?(?:lon|long|longitude|lat|latitude|easting|northing|coordinates?|coords?)(?![a-z])")
ADDRESS = re.compile(r"(?<![0-9a-zA-Z])0x[0-9a-fA-F]{40}(?![0-9a-fA-F])")
HEX64 = re.compile(r"(?<![0-9a-zA-Z])(?:0x)?[0-9a-fA-F]{64,}(?![0-9a-zA-Z])")
LONG_HEX = re.compile(r"(?<!sha256 )(?<![0-9a-zA-Z])(?:0x)?(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}(?![0-9a-zA-Z])")
DIGEST = re.compile(r"(?:0x)?[0-9a-fA-F]{32,}|[A-Za-z0-9+/]{43,}={0,2}")
SECRETS = [
    ("private key block", re.compile(r"-----BEGIN [A-Z ]*(?:PRIVATE KEY|CERTIFICATE)")),
    ("GitHub token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})")),
    ("Vercel or npm token", re.compile(r"\b(?:vc[pkcr]_[A-Za-z0-9]{20,}|npm_[A-Za-z0-9]{30,})")),
    ("cloud key", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}")),
    ("API key", re.compile(r"\b(?:sk|pk|rk)[-_](?:live|test|ant|proj)[-_][A-Za-z0-9_-]{16,}|\bxox[abprs]-[A-Za-z0-9-]{10,}")),
    ("signed token", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.")),
    ("address with a password", re.compile(r"\b[a-z][a-z0-9+.-]*://[^\s/:@\"'<>]+:[^\s/@\"'<>]+@")),
    ("node provider key", re.compile(r"\b(?:infura\.io/v3|alchemy\.com/v2|quiknode\.pro|getblock\.io)/[A-Za-z0-9_-]{16,}")),
    ("password or token in the text", re.compile(
        r"(?i)\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|private[_-]?key|mnemonic|senha)\b[\"']?\s*[:=]\s*[\"'][^\"'\s]{8,}[\"']")),
]
GEOMETRY_FILES = {".shp", ".shx", ".dbf", ".prj", ".cpg", ".kml", ".kmz", ".gpkg", ".geojson", ".topojson", ".gml", ".gpx", ".dxf", ".dwg", ".dgn",
                  ".wkt", ".wkb", ".tif", ".tiff", ".las", ".laz", ".mdb", ".accdb", ".sqlite", ".db", ".gdb"}
CLOSED_FILES = {".zip", ".7z", ".rar", ".gz", ".tgz", ".tar", ".bz2", ".xz", ".pkl", ".pickle", ".npy", ".npz", ".parquet", ".feather", ".arrow",
                ".xlsx", ".xls", ".docx", ".exe", ".dll", ".so", ".whl", ".bin", ".blob"}
GEOMETRIES = [
    ("GeoJSON", re.compile(r"[\"'](?:coordinates|geometries)[\"']\s*:\s*\[|[\"']type[\"']\s*:\s*[\"'](?:Multi)?(?:Polygon|LineString|Point)[\"']|\bFeatureCollection\b")),
    ("WKT", re.compile(r"\b(?:MULTI)?(?:POLYGON|LINESTRING|POINT)\s*(?:Z|M|ZM)?\s*\(+\s*-?\d", re.I)),
    ("list of coordinates", re.compile(
        r"(?:[\[(]\s*-?(?:1[0-7]\d|\d{1,2})\.\d{4,}\s*,\s*-?\d{1,2}\.\d{4,}\s*[\])]\s*,?\s*){3}")),
    ("cell of the grid", re.compile(r"\b[NS][EW]\(\d{3,4}/\d{3,4}\(\d")),
]
BRITISH = re.compile(r"\b(?:centre|centimetre|millimetre|kilometre|micrometre|nanometre|metre|neighbour|catalogue|licence|colour|behaviour|modelling|modelled|"
                     r"labelled|favour|grey\b|programme|travell|analys(?:e|ed|ing)\b|(?:organ|recogn|canonical|quant|normal|optim|minim|maxim|summar|visual|"
                     r"character|serial)is(?:e|es|ed|ing|ation|ations)\b)", re.I)


class Findings(list):
    def add(self, check, where, what):
        self.append({"check": check, "where": str(where), "what": what})


# In the pages, the codes of the levels of the grid, some of which look like the code of a phase, are in elements marked with data-code: one
# code, or the codes of an identifier after the ones that two cells share, …3(A1(2. The name of such an element for a screen reader may say
# its level and its code: Level 9: C3.
GRID_CODES = re.compile(r"(<\w+\b[^>]*\sdata-code\b[^>]*>)(?:…|\(|[A-E][1-5]|[1-4]| )+(?=</)")
GRID_NAME = re.compile(r"(<\w+\b(?=[^>]*\sdata-code\b)[^>]*\saria-label=\"(?:Level|Nível) \d{1,2}: )(?:[A-E][1-5]|[1-4])(?=\")")


# ---------------------------------------------------------------- the illustrative example


def points_of(text):
    """The positions written in a text, as decimals: WKT, GeoJSON, or the bytes of a polygon in WKB."""
    if re.fullmatch(r"(?:0x)?0(?:103000000|000000003)[0-9a-fA-F]+", text):
        data = bytes.fromhex(text.removeprefix("0x"))
        order = "<" if data[0] else ">"
        rings, at = struct.unpack_from(order + "I", data, 5)[0], 9
        for _ in range(rings):
            count, at = struct.unpack_from(order + "I", data, at)[0], at + 4
            for _ in range(count):
                yield tuple(Decimal(repr(value)) for value in struct.unpack_from(order + "dd", data, at))
                at += 16
        return
    for x, y in re.findall(r"(-?\d+\.\d+)\s*[\s,]\s*(-?\d+\.\d+)", text):
        yield Decimal(x), Decimal(y)


class Example:
    """The texts of the example that a page may show: those that its generator wrote, each one looked at again here.

    A geometry is accepted while all its points are vertices of the declared file, with the decimals that the text has. A cell, while it is in
    the base cell of the example or beside it. A run of hexadecimal digits is a hash or a blob of what the generator read, which is that file.
    A script has those texts as a bundler writes them, inside a string of JSON, itself inside a string of the script; and a page may write a
    hash with 0x before it."""

    def __init__(self, root, config, out):
        declared, self.texts = config["example"], []
        source = root / declared["source"]
        known = config["declared_files"].get(declared["source"], {}).get("sha256")
        if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest() != known:
            out.add("geometries", declared["source"], "the vertices of the example are not the declared ones")
            return
        rows = csv.DictReader(io.StringIO(source.read_text(encoding="utf-8"), newline=""))
        self.vertices = [(Decimal(row["longitude"]), Decimal(row["latitude"])) for row in rows]
        self.quadrant, self.column, self.row = re.fullmatch(r"([NS][EW])\((\d+)/(\d+)", declared["base_cell"]).groups()
        for file in sorted((root / declared["generated"]).glob("*.json")):
            for text in sorted(set(strings_of(json.loads(file.read_text(encoding="utf-8"))))):
                if not (HEX64.search(text) or any(pattern.search(text) for _, pattern in GEOMETRIES)):
                    continue
                if self.of_the_example(text):
                    once = json.dumps(text, ensure_ascii=False)[1:-1]
                    self.texts.extend(dict.fromkeys((text, once, once.replace("\\", "\\\\"))))
                else:
                    out.add("geometries", f"{declared['generated']}/{file.name}", f"it is not of the example: {text[:60]}…")

    def of_the_example(self, text):
        points = list(points_of(text))
        if not all(any(all(value == vertex_value.quantize(value, ROUND_HALF_EVEN) for value, vertex_value in zip(point, vertex)) for vertex in self.vertices) for point in points):
            return False
        cells = re.findall(r"\b([NS][EW])\((\d+)/(\d+)", text)
        return all(quadrant == self.quadrant and abs(int(column) - int(self.column)) <= 1 and abs(int(row) - int(self.row)) <= 1 for quadrant, column, row in cells)

    def has(self, text, match):
        """Whether the match is inside one of the texts, written whole."""
        start = match.start() + 2 * (text[match.start():match.start() + 2].lower() == "0x")
        return any(text.find(known, max(0, match.end() - len(known)), start + len(known)) >= 0 for known in self.texts)


def strings_of(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, (dict, list)):
        for part in value.values() if isinstance(value, dict) else value:
            yield from strings_of(part)


# ---------------------------------------------------------------- text, whatever the file


def letters(text):
    plain = unicodedata.normalize("NFD", text)
    return "".join(c for c in plain if not unicodedata.combining(c)).upper()


def restricted_names(text, hashes, cache={}):
    """Names of restricted places: runs of one to five words are compared by sha256 with the list, which holds many more than the ones of the base."""
    found = set()
    for line in set(text.splitlines()):
        words = re.findall(r"[A-Z]+", letters(DIGEST.sub(" ", line)))  # the letters inside a sha256 are no words
        for size in range(1, 6):
            for i in range(len(words) - size + 1):
                run = " ".join(words[i:i + size])
                if len(run) < 3 or len(run) > 60:
                    continue
                if run not in cache:
                    cache[run] = hashlib.sha256(run.encode()).hexdigest()
                if cache[run] in hashes:
                    found.add(cache[run][:8])
    return found


def context(text, match, width=36):
    return re.sub(r"\s+", " ", text[max(0, match.start() - width):match.end() + width]).strip()


def allowed(text, match, rules):
    """A known false positive: the match is inside a piece of text that the configuration accepts, with its reason."""
    return any(m.start() <= match.start() and match.end() <= m.end()
               for rule in rules for m in re.finditer(rule["pattern"], text[max(0, match.start() - 200):match.end() + 200]) for m in [_Shift(m, max(0, match.start() - 200))])


class _Shift:
    def __init__(self, match, by):
        self._start, self._end = match.start() + by, match.end() + by

    def start(self):
        return self._start

    def end(self):
        return self._end


def scan_text(text, where, config, out, *, codes=True, wording=False, geometry=True, hashes=frozenset(), example=None):
    accepted = config["accepted_text"]
    of_example = example.has if example else lambda _text, _match: False
    for match in ANONYMOUS_ID.finditer(text):
        out.add("visibility", where, f"anonymous id of an item: … {context(text, match)} …")
    for short in restricted_names(text, set(config["restricted_names_sha256"])):
        out.add("visibility", where, f"name of a restricted place (sha256 {short}…)")
    if codes:
        for label, pattern in CODES:
            for match in pattern.finditer(text):
                if not allowed(text, match, accepted):
                    out.add("codes", where, f"{label} “{match.group(0)}”: … {context(text, match)} …")
    contracts = {c.lower() for c in config["contracts"].values()}
    for match in ADDRESS.finditer(text):
        if match.group(0).lower() not in contracts:
            out.add("addresses", where, f"address that is not one of the contracts: {match.group(0)[:10]}…")
    for label, pattern in SECRETS:
        for match in pattern.finditer(text):
            out.add("secrets", where, f"{label}: {match.group(0)[:12]}…")
    for match in HEX64.finditer(text):
        value = match.group(0).lower().removeprefix("0x")
        before = text[max(0, match.start() - 24):match.start()].lower()
        if value not in hashes and "sha256" not in before and not of_example(text, match):
            out.add("secrets", where, f"{len(value)} hexadecimal digits that are no declared sha256 or transaction: {match.group(0)[:10]}…")
    if geometry:
        for label, pattern in GEOMETRIES:
            for match in pattern.finditer(text):
                if not allowed(text, match, accepted) and not of_example(text, match):
                    out.add("geometries", where, f"{label}: … {context(text, match, 20)[:90]} …")
                    break
    if wording:
        for match in BRITISH.finditer(text):
            if not allowed(text, match, accepted):
                out.add("wording", where, f"British spelling “{match.group(0)}”: … {context(text, match)} …")


# ---------------------------------------------------------------- the public package


class Package:
    def __init__(self, folder):
        self.folder = folder
        self.files = {p.relative_to(folder).as_posix(): p.read_bytes() for p in sorted(folder.rglob("*")) if p.is_file()}
        self.manifest = json.loads(self.files.get("manifest.json", b"{}"))
        self.dictionary = {t["file"]: t for t in json.loads(self.files.get("dictionary.json", b'{"tables": []}'))["tables"]}
        self.sets = json.loads(self.files.get("sets.json", b'{"sets": []}'))
        self.tables = {}
        for path, data in self.files.items():
            if path.endswith(".csv"):
                rows = list(csv.reader(io.StringIO(data.decode("utf-8"), newline="")))
                self.tables[path] = (rows[0] if rows else [], rows[1:])

    def hashes(self):
        """Every sha256 and transaction hash that the package declares: no other run of 64 digits is accepted."""
        known = {f["sha256"] for f in self.manifest.get("files", [])} | {f["source_sha256"] for f in self.manifest.get("files", []) if "source_sha256" in f}
        known |= {s["manifest_sha256"] for s in self.sets["sets"]}
        for path, (header, rows) in self.tables.items():
            kinds = {c["name"]: c["kind"] for c in self.dictionary.get(path, {}).get("columns", [])}
            for i, column in enumerate(header):
                if kinds.get(column) in ("sha256", "tx-hash"):
                    known |= {row[i].lower().removeprefix("0x") for row in rows if i < len(row) and re.fullmatch(r"(?:0x)?[0-9a-f]{64}", row[i])}
        return known


def check_integrity(package, out):
    listed = {f["path"]: f for f in package.manifest.get("files", [])}
    present = set(package.files) - {"manifest.json"}
    if not listed:
        out.add("integrity", "manifest.json", "the package has no manifest")
    for path in sorted(present - set(listed)):
        out.add("integrity", path, "not in the manifest")
    for path in sorted(set(listed) - present):
        out.add("integrity", path, "in the manifest, but missing")
    folders = {s["set"] for s in package.sets["sets"]}
    for path in sorted(present):
        data, entry = package.files[path], listed.get(path, {})
        if entry and (entry["sha256"] != hashlib.sha256(data).hexdigest() or entry["bytes"] != len(data)):
            out.add("integrity", path, "not the bytes of the manifest")
        name = pathlib.PurePosixPath(path)
        if name.suffix == ".csv":
            if len(name.parts) != 2 or name.parts[0] not in folders or not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*\.csv", name.name):
                out.add("integrity", path, "a table has to be in the folder of a declared set, with a neutral name")
            if not re.fullmatch(r"[0-9a-f]{64}", str(entry.get("source_sha256", ""))):
                out.add("integrity", path, "no sha256 of the frozen file it comes from")
            if entry.get("rows") != len(package.tables[path][1]):
                out.add("integrity", path, "not the number of rows of the manifest")
        elif path not in ("README.md", "dictionary.json", "sets.json"):
            out.add("integrity", path, "a file of this kind does not belong in the package")
        if set(entry) - {"path", "sha256", "bytes", "rows", "source_sha256"}:
            out.add("integrity", path, "the manifest says more than it may about the source")


def check_dictionary(package, out):
    for path in sorted(set(package.tables) ^ set(package.dictionary)):
        out.add("visibility", path, "a table without an entry in the dictionary, or an entry without its table")
    for path, entry in sorted(package.dictionary.items()):
        if path not in package.tables:
            continue
        header, rows = package.tables[path]
        if header != [c["name"] for c in entry["columns"]]:
            out.add("visibility", path, "the columns are not those of the dictionary")
        if any(len(row) != len(header) for row in rows):
            out.add("integrity", path, "rows of different lengths")
        if entry["grain"] not in GRAINS:
            out.add("visibility", path, f"unknown granularity “{entry['grain']}”: the dictionary has to say what one row is")


def rows_as_dicts(package, path):
    header, rows = package.tables[path]
    return [dict(zip(header, row)) for row in rows]


def whole(text):
    text = text.replace(",", "")
    return int(text) if text.isdigit() else None


def check_visibility(package, config, out):
    """Row by row: what stands for one item has to be public or synthetic; what stands for a group has to be a group."""
    smallest, together = config["smallest_group"], config["together"]
    for path, entry in sorted(package.dictionary.items()):
        if path not in package.tables:
            continue
        rows, grain = rows_as_dicts(package, path), entry["grain"]
        groups = entry.get("groups", {})
        if "Visibility" in package.tables[path][0] or grain == "item":
            for i, row in enumerate(rows, 1):
                seen = row.get("Visibility")
                if seen == together and (whole(row.get(groups.get("count", ""), "")) or 0) >= smallest:
                    continue
                if seen not in config["visibility"]:
                    out.add("visibility", path, f"row {i}: one item with visibility “{seen}”; only {', '.join(config['visibility'])} may appear one by one")
        if grain == "group":
            count = groups.get("count")
            if not count or groups.get("column") not in package.tables[path][0] or count not in package.tables[path][0]:
                out.add("visibility", path, "a table of groups has to say which column names the group and which one counts its items")
                continue
            for i, row in enumerate(rows, 1):
                size = whole(row[count])
                if size is None:
                    out.add("visibility", path, f"row {i}: the group has no number of items")
                elif size < smallest and groups.get("public") != "all":
                    out.add("visibility", path, f"row {i}: a group of {size}, and the smallest one is {smallest}")
        if grain == "polygon" and "Polygon" in package.tables[path][0]:
            for i, row in enumerate(rows, 1):
                if row["Polygon"] not in config["polygons"]:
                    out.add("visibility", path, f"row {i}: “{row['Polygon']}” is not one of the declared public polygons")
        places = [c for c in package.tables[path][0] if PLACE.search(c)]
        if places and path.split("/")[-1][:-4] not in config["tables_of_positions"]:
            out.add("geometries", path, f"columns of positions ({', '.join(places)}) in a table that is not one of positions of the grid")


# ---------------------------------------------------------------- what a total gives away


def read_number(text):
    """Value and half a unit in the last place, or None."""
    match = re.fullmatch(r"([+\-−]?)(\d[\d,]*)(\.\d+)?( ?%)?", text.strip())
    if not match:
        return None
    sign, whole_part, decimals, _percent = match.groups()
    digits = len(decimals) - 1 if decimals else 0
    value = Fraction(whole_part.replace(",", "") + (decimals or ""))
    half = Fraction(1, 2 * 10 ** digits) if decimals or "%" in text else Fraction(0)
    return (-value if sign in ("-", "−") else value), half


def read_range(text):
    ends = [read_number(part) for part in text.split(" to ")]
    return None if len(ends) != 2 or None in ends else (ends[0][0], ends[1][0])


EXTREMES = ("max", "min", "range")


def reached(statistic, total, parts):
    """Whether a part that is shown reaches the extreme of the total."""
    if statistic == "range":
        ends = [read_range(text) for text in (total, *parts)]
        return None not in ends and ends[0][0] >= min(e[0] for e in ends[1:]) and ends[0][1] <= max(e[1] for e in ends[1:])
    values = [read_number(text) for text in (total, *parts)]
    if None in values:
        return False
    first, others = values[0][0], [v[0] for v in values[1:]]
    return first <= max(others) if statistic == "max" else first >= min(others)


def check_disclosure(package, config, out):
    """A total and all its parts but one item. The difference would be the value of that item, so the sums of the parts are withheld.

    The extremes of the parts are withheld too, whatever their values: if they were withheld only where no part reaches the extreme of the
    total, the cells withheld would tell that the extreme is that of the item. The table may keep the ones it names, and only while a part
    that is shown reaches the extreme of the total."""
    smallest, close = config["smallest_group"], Fraction(config["closest_estimate_percent"], 100)
    sets = {frozenset(e["groups"]["parts"]) for e in package.dictionary.values() if "parts" in e.get("groups", {})}
    for path, entry in sorted(package.dictionary.items()):
        groups = entry.get("groups", {})
        if path in package.tables and "parts" not in groups and groups.get("public") != "all" and groups.get("column") in package.tables[path][0]:
            labels = {row[groups["column"]] for row in rows_as_dicts(package, path)}
            if any(parts <= labels for parts in sets):
                out.add("disclosure", path, "it has the sets of another table, and does not say what their total is")
        if path not in package.tables or "parts" not in groups or groups.get("column") not in package.tables[path][0] or groups.get("count") not in package.tables[path][0]:
            continue
        label, count = groups["column"], groups["count"]
        split = {}
        for row in rows_as_dicts(package, path):
            split.setdefault(row.get(groups.get("within"), ""), {})[row[label]] = row
        for within, rows in split.items():
            where = f"{path}{': ' + within if within else ''}"
            missing = [name for name in [groups.get("total"), *groups["parts"]] if name and name not in rows]
            if missing:
                out.add("disclosure", where, f"rows declared and not found: {', '.join(missing)}")
                continue
            parts = [rows[name] for name in groups["parts"]]
            total = rows.get(groups.get("total"))
            size = whole(total[count]) if total else groups.get("total_elsewhere")
            if size is None:
                continue
            hidden = size - sum(whole(p[count]) for p in parts)
            if hidden == 0 or hidden >= smallest:
                continue
            for column in package.tables[path][0]:
                if column in (label, count, groups.get("within")):
                    continue
                statistic = entry.get("statistics", {}).get(column)
                if statistic is None:
                    out.add("disclosure", where, f"“{column}” does not say how it was obtained, and {hidden} item is in the total and in no part")
                    continue
                if statistic in EXTREMES:
                    kept = column in groups.get("extremes_kept", [])
                    if not kept and any(p[column] != WITHHELD for p in parts):
                        out.add("disclosure", where, f"“{column}”: the extremes of the parts have to be withheld, whatever their values: {hidden} restricted item is in the total and in no part")
                    elif kept and not (total and reached(statistic, total[column], [p[column] for p in parts])):
                        out.add("disclosure", where, f"“{column}”: the extreme of the total is in no part, so it is that of {hidden} restricted item")
                    continue
                if any(p[column] == WITHHELD for p in parts) or (total and total[column] == WITHHELD):
                    continue
                if statistic == "sum":
                    out.add("disclosure", where, f"“{column}”: the total less the parts is the value of {hidden} restricted item")
                elif total and statistic in ("mean over items", "share of items"):
                    values = [(whole(total[count]), read_number(total[column]), 1)] + [(whole(p[count]), read_number(p[column]), -1) for p in parts]
                    if all(v for _n, v, _s in values):
                        estimate = sum(n * v[0] * s for n, v, s in values) / hidden
                        error = sum(n * v[1] for n, v, _s in values) / hidden
                        if estimate and error < close * abs(estimate):
                            out.add("disclosure", where, f"“{column}”: the means give the value of {hidden} restricted item within {config['closest_estimate_percent']}%")
                elif statistic not in ("median", "quantile", "ratio of sums", "mean over vertices", "mean over items", "share of items"):
                    out.add("disclosure", where, f"“{column}”: unknown statistic “{statistic}”")
    check_measures(package, smallest, out)


def check_measures(package, smallest, out):
    """The same quantity in more than one table: the total may be in one of them and the parts in the others."""
    shown = {}
    for path, entry in package.dictionary.items():
        groups = entry.get("groups", {})
        if path not in package.tables or not entry.get("measures") or groups.get("column") not in package.tables[path][0]:
            continue
        for row in rows_as_dicts(package, path):
            for column, measure in entry["measures"].items():
                if row.get(column, WITHHELD) != WITHHELD:
                    shown.setdefault(measure, {}).setdefault(row[groups["column"]], path)
    for path, entry in package.dictionary.items():
        groups = entry.get("groups", {})
        if not {"total", "parts"} <= set(groups):
            continue
        sizes = {row[groups["column"]]: whole(row[groups["count"]]) for row in rows_as_dicts(package, path)} if path in package.tables else {}
        if not sizes or any(sizes.get(name) is None for name in [groups["total"], *groups["parts"]]):
            continue
        hidden = sizes[groups["total"]] - sum(sizes[name] for name in groups["parts"])
        if 0 < hidden < smallest:
            for measure, where in shown.items():
                if groups["total"] in where and all(name in where for name in groups["parts"]):
                    out.add("disclosure", path, f"“{measure}”: the total is in {where[groups['total']]} and every part is shown somewhere")


def check_package_text(package, config, out):
    hashes = package.hashes()
    names = "\n".join(package.files)
    scan_text(names, "names of the files", config, out, wording=True)
    for path, data in package.files.items():
        text = data.decode("utf-8", errors="replace")
        verbatim = {c["name"] for c in package.dictionary.get(path, {}).get("columns", []) if c["kind"] == "verbatim"}
        scan_text(text, path, config, out, wording=not verbatim, hashes=hashes)
        if path in package.tables:
            header, rows = package.tables[path]
            kinds = {c["name"]: c["kind"] for c in package.dictionary.get(path, {}).get("columns", [])}
            for i, row in enumerate(rows, 1):
                for column, cell in zip(header, row):
                    kind = kinds.get(column)
                    if kind == "address":
                        if cell not in config["contracts"].values():
                            out.add("addresses", path, f"row {i}: not one of the contracts")
                    elif kind == "tx-hash":
                        if not re.fullmatch(r"0x[0-9a-f]{64}", cell):
                            out.add("integrity", path, f"row {i}: not a transaction hash")
                    elif kind != "sha256" and LONG_HEX.search(cell):
                        out.add("geometries", path, f"row {i}: a long run of hexadecimal digits in “{column}” (a blob or an identifier)")
    version = package.sets.get("application", {}).get("itacart")
    if version != config["itacart"]:
        out.add("wording", "sets.json", f"the version of the library is {version}, and the site has a single one, {config['itacart']}")


def guard_package(root, config, out, required):
    folder = root / config["package"]
    if not folder.exists() or not any(folder.rglob("*")):
        if required:
            out.add("integrity", config["package"], "there is no package")
        return "no package yet"
    package = Package(folder)
    check_integrity(package, out)
    check_dictionary(package, out)
    check_visibility(package, config, out)
    check_disclosure(package, config, out)
    check_package_text(package, config, out)
    return f"{len(package.tables)} tables, {len(package.files)} files"


# ---------------------------------------------------------------- the repository


def repository_files(root):
    """What git would take: the files it tracks and the ones it does not ignore; without git, everything but the known folders and the
    manifest that comes at the top of a transport package."""
    if (root / ".git").exists():
        try:
            listing = subprocess.run(["git", "-C", str(root), "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
                                     capture_output=True, check=True).stdout.decode("utf-8")
            return sorted(p for p in listing.split("\0") if p and (root / p).is_file())
        except (OSError, subprocess.CalledProcessError):
            pass
    return sorted(p.relative_to(root).as_posix() for p in root.rglob("*")
                  if p.is_file() and not SKIP_FOLDERS & set(p.relative_to(root).parts[:-1]) and p != root / "MANIFEST.sha256")


def check_file_kind(path, data, config, out):
    """True when the file is text to be read; every other file has to be declared, with what it shows."""
    suffix = pathlib.PurePosixPath(path).suffix.lower()
    name = pathlib.PurePosixPath(path).name.lower()
    declared = config["declared_files"].get(path)
    if declared:
        if declared["sha256"] != hashlib.sha256(data).hexdigest():
            out.add("geometries", path, "a declared file whose bytes changed: check what it shows and declare it again")
        return False
    if name.startswith(".env") or name in ("id_rsa", "id_ed25519", ".npmrc", ".pypirc", ".netrc") or suffix in (".pem", ".key", ".p12", ".pfx", ".keystore"):
        out.add("secrets", path, "a file of this kind may hold a key")
        return False
    if suffix in GEOMETRY_FILES:
        out.add("geometries", path, "a geometry file that is not declared")
        return False
    if suffix in CLOSED_FILES:
        out.add("geometries", path, "a closed file, which the guards cannot read")
        return False
    if suffix in BINARY_FILES:
        out.add("geometries", path, "an image or a font that is not declared, with its source and what it shows")
        return False
    if suffix not in TEXT_FILES or b"\0" in data[:4096]:
        out.add("geometries", path, "a kind of file the guards do not know")
        return False
    return True


def guard_repo(root, config, out, _required):
    files = repository_files(root)
    folder = config["package"].rstrip("/") + "/"
    for path in files:
        if path.startswith(folder):
            continue
        data = (root / path).read_bytes()
        if len(data) > config["largest_file_bytes"]:
            out.add("integrity", path, f"{len(data):,} bytes, more than the limit")
        if not check_file_kind(path, data, config, out):
            continue
        text = data.decode("utf-8", errors="replace")
        if path.endswith(".csv") and any(PLACE.search(name) for name in next(csv.reader(io.StringIO(text, newline="")), [])):
            out.add("geometries", path, "a table of positions that is not declared, with its source and what it shows")
        if path in config["lock_files"]:
            text = re.sub(r"\"integrity\": \"[^\"]*\"|--hash=sha256:[0-9a-f]{64}", " ", text)
            scan_text(text, path, config, out, codes=False)
        elif path == "tools/guards.json":
            scan_text(re.sub(r"\"[0-9a-f]{64}\"", " ", text), path, config, out, codes=False, geometry=False)
        else:
            scan_text(path + "\n" + text, path, config, out, wording=path.startswith(("src/", "public/")) or path.endswith(".md"))
    pinned = (root / "requirements.txt").read_text(encoding="utf-8") if (root / "requirements.txt").exists() else ""
    versions = set(re.findall(r"(?m)^itacart==([\w.]+)", pinned))
    if versions != {config["itacart"]}:
        out.add("wording", "requirements.txt", f"the library has to be pinned to {config['itacart']}, and only once")
    return f"{len(files)} files"


# ---------------------------------------------------------------- the built pages


def page_text(text):
    """What a reader, a screen reader or a robot gets from a page: styles and drawing data out, addresses and labels in."""
    text = re.sub(r"<style\b.*?</style>", " ", text, flags=re.S | re.I)
    text = re.sub(r"\s(?:d|points|transform|viewBox|style|srcset|integrity)=(\"[^\"]*\"|'[^']*')", " ", text)
    text = re.sub(r"(/_astro/[\w.-]+?)\.[\w-]{8}(\.\w+)", r"\1\2", text)
    return GRID_CODES.sub(r"\1 ", GRID_NAME.sub(r"\1 ", html.unescape(text)))


def script_strings(text):
    """The strings of a script that read like text; the names a minifier gives to variables are not looked at."""
    strings = re.findall(r"\"((?:[^\"\\\n]|\\.)*)\"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`", text)
    return "\n".join(s for group in strings for s in group if len(s) > 1)


def guard_screens(root, config, out, _required):
    folder = root / config["pages"]
    files = sorted(p for p in folder.rglob("*") if p.is_file()) if folder.exists() else []
    if not files:
        out.add("integrity", config["pages"], "no page was built")
        return "nothing"
    package = Package(root / config["package"])
    hashes, example, pages = package.hashes(), Example(root, config, out), 0
    declared = {d["sha256"] for d in config["declared_files"].values()} | set(config["package_files_sha256"].values())
    for file in files:
        path, data = file.relative_to(folder).as_posix(), file.read_bytes()
        suffix = file.suffix.lower()
        if suffix == ".map":
            out.add("codes", path, "a source map would publish the comments of the code")
        elif suffix in BINARY_FILES:
            if hashlib.sha256(data).hexdigest() not in declared:
                out.add("geometries", path, "an image or a font that is not declared, with its source and what it shows")
        elif suffix not in TEXT_FILES or not check_file_kind(path, data, {**config, "declared_files": {}}, out):
            if suffix not in GEOMETRY_FILES | CLOSED_FILES:
                out.add("geometries", path, "a kind of file that should not be published")
        else:
            text = data.decode("utf-8", errors="replace")
            pages += suffix == ".html"
            if suffix == ".css":
                scan_text(" ".join(re.findall(r"/\*.*?\*/|content:\s*[\"'][^\"']*[\"']|url\([^)]*\)", text, flags=re.S)), path, config, out, hashes=hashes)
            elif suffix in (".js", ".mjs"):
                scan_text(script_strings(text), path, config, out, hashes=hashes, example=example)
            else:
                text = page_text(text)
                scan_text(path + "\n" + text, path, config, out, hashes=hashes, example=example, wording=not re.search(r"<html[^>]*\blang=\"pt", text))
                for rule in config["forbidden_on_pages"]:
                    for match in re.finditer(rule["pattern"], text):
                        if not allowed(text, match, config["accepted_text"]):
                            out.add("wording", path, f"{rule['reason']}: … {context(text, match)} …")
    return f"{pages} pages, {len(files)} files"


# ---------------------------------------------------------------- command line


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Guards of the ITACaRT Web Lab.")
    parser.add_argument("what", nargs="+", choices=["package", "repo", "screens"])
    parser.add_argument("--root", type=pathlib.Path, default=pathlib.Path(__file__).resolve().parent.parent)
    parser.add_argument("--require-package", action="store_true", help="a missing package is an error (the build uses it)")
    parser.add_argument("--report", type=pathlib.Path)
    args = parser.parse_args()
    root = args.root.resolve()
    config = json.loads((root / "tools" / "guards.json").read_text(encoding="utf-8"))
    guards = {"package": guard_package, "repo": guard_repo, "screens": guard_screens}
    report, failed = {}, False
    for what in args.what:
        out = Findings()
        seen = guards[what](root, config, out, args.require_package)
        report[what] = {"seen": seen, "findings": out}
        failed |= bool(out)
        print(f"guards: {what}: {seen}; " + (f"{len(out)} found" if out else "nothing found"))
        for item in out[:60]:
            print(f"  {item['check']}: {item['where']}: {item['what']}", file=sys.stderr)
        if len(out) > 60:
            print(f"  … and {len(out) - 60} more", file=sys.stderr)
    if args.report:
        args.report.write_text(json.dumps({"passed": not failed, "guards": report}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if failed:
        print("guards: stopped", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
