"""Write the public data package from the frozen results.

    python -I tools/export_public.py --frozen DIR --map MAP.json --out public-data
                                     [--report FILE] [--trace FILE] [--check]

The rules of the export are not in this repository: the map links the public names to the files of the
frozen results and says, table by table, which columns and rows leave and why. It is a private file, given
as an argument. This program only applies it, and refuses anything the map does not account for:

- the sha256 of every source has to be the one the map expects, and the header the one it was written for;
- a rule that matches nothing is an error, and so is a name used twice;
- no value is computed, except the two aggregations the map can ask for (a sum of rows, a range of rows);
- the output is deterministic: the same input gives the same bytes. With --check, nothing is written and the
  package on disk has to be equal to the one the rules give.

Only the standard library is used, and nothing is imported from the frozen results.
"""
import argparse
import csv
import hashlib
import io
import json
import pathlib
import re
import sys

WITHHELD = "withheld"
NUMBER = re.compile(r"[<>+\-−]?\d[\d,]*(\.\d+)?(e[+\-]?\d+)?( ?%)?")

US_SPELLING = [
    (r"\bcentimetre", "centimeter"), (r"\bmillimetre", "millimeter"), (r"\bkilometre", "kilometer"),
    (r"\bmicrometre", "micrometer"), (r"\bnanometre", "nanometer"), (r"\bmetre", "meter"), (r"\bcentre", "center"),
    (r"\bneighbour", "neighbor"), (r"\bcatalogue", "catalog"), (r"\blicence", "license"), (r"\bcolour", "color"),
    (r"\bbehaviour", "behavior"), (r"\bmodelling", "modeling"), (r"\bmodelled", "modeled"), (r"\blabelled", "labeled"),
    (r"\bfavour", "favor"), (r"\bgrey\b", "gray"), (r"\bprogramme", "program"),
    (r"\b(organ|recogn|canonical|quant|normal|optim|minim|maxim|summar|visual|character|serial|initial|local)"
     r"is(e|es|ed|ing|ation|ations)\b", r"\1iz\2"),
    (r"\banalys(e|es|ed|ing)\b", r"analyz\1"),
]


class RuleError(SystemExit):
    """A rule of the map does not fit the source: the export stops and writes nothing."""

    def __init__(self, table, message):
        super().__init__(f"export: {table}: {message}")


def us_spelling(text):
    for pattern, replacement in US_SPELLING:
        def swap(match, replacement=replacement):
            new = match.expand(replacement)
            return new[0].upper() + new[1:] if match.group(0)[0].isupper() else new
        text = re.sub(pattern, swap, text, flags=re.I)
    return text


def sha256(data):
    return hashlib.sha256(data).hexdigest()


# ---------------------------------------------------------------- reading


def read_markdown(text, name):
    tables, buffer = [], []
    for line in text.splitlines() + [""]:
        if line.startswith("|"):
            buffer.append([cell.strip() for cell in line.strip().strip("|").split("|")])
        elif buffer:
            tables.append((buffer[0], buffer[2:]))
            buffer = []
    if len(tables) != 1:
        raise RuleError(name, f"{len(tables)} tables in the source, one expected")
    return tables[0]


def read_source(rule, raw):
    name, kind = rule["name"], rule["format"]
    text = raw.decode("utf-8")
    if kind == "csv":
        rows = list(csv.reader(io.StringIO(text, newline="")))
        return rows[0], rows[1:]
    if kind == "markdown":
        return read_markdown(text, name)
    if kind == "json":
        items = json.loads(text)[rule["json_list"]]
        header = rule["header"]
        return header, [[f"{item[key]:,}" if isinstance(item[key], int) else str(item[key]) for key in header] for item in items]
    raise RuleError(name, f"unknown format {kind}")


# ---------------------------------------------------------------- rules


def matches(row, index, where):
    return all(row["cells"][index[column]] in values for column, values in where.items())


def number(text):
    return int(text.replace(",", ""))


def apply_rules(rule, header, rows, log):
    """Header and rows of the public table; every row keeps the source position of its cells."""
    name = rule["name"]
    if header != rule["header"]:
        raise RuleError(name, "the header of the source is not the one of the map")
    columns = rule["columns"]
    if len(columns) != len(header):
        raise RuleError(name, "the map does not name every column of the source")
    names = [column if column else f"\0{i}" for i, column in enumerate(columns)]
    if len(set(names)) != len(names):
        raise RuleError(name, "a column name is used twice")
    index = {column: i for i, column in enumerate(names)}
    table = []
    for i, cells in enumerate(rows):
        if len(cells) != len(header):
            raise RuleError(name, f"row {i + 1} has {len(cells)} cells, {len(header)} expected")
        table.append({"cells": list(cells), "from": [[i, j] for j in range(len(cells))]})

    for step in rule.get("drop_rows", []):
        gone = [row for row in table if matches(row, index, step["where"])]
        if len(gone) != step["count"]:
            raise RuleError(name, f"{len(gone)} rows to leave out, {step['count']} expected: {step['reason']}")
        table = [row for row in table if row not in gone]
        log("rows left out", name, len(gone), step["reason"], step["where"])

    step = rule.get("range_rows")
    if step:
        group = [row for row in table if matches(row, index, step["where"])]
        if len(group) != step["count"]:
            raise RuleError(name, f"{len(group)} rows to put together, {step['count']} expected")
        cells, origin = [""] * len(header), [None] * len(header)
        for column, i in index.items():
            values = [row["cells"][i] for row in group]
            if column in step["label"]:
                cells[i] = step["label"][column]
            elif column in step["range"]:
                low, high = min(map(number, values)), max(map(number, values))
                cells[i] = f"{low:,}" if low == high else f"{low:,} to {high:,}"
            elif len(set(values)) == 1:
                cells[i] = values[0]
            elif not column.startswith("\0"):
                raise RuleError(name, f"no rule for the column {column} in the rows put together")
        table = [row for row in table if row not in group] + [{"cells": cells, "from": origin}]
        log("rows put together, as a range", name, len(group), step["reason"], step["where"])

    step = rule.get("sum_rows")
    if step:
        if len(table) != step["count"]:
            raise RuleError(name, f"{len(table)} rows to add up, {step['count']} expected")
        cells = [""] * len(header)
        for column, i in index.items():
            if column in step["label"]:
                cells[i] = step["label"][column]
            elif column in step["sum"]:
                cells[i] = f"{sum(number(row['cells'][i]) for row in table):,}"
            elif not column.startswith("\0"):
                raise RuleError(name, f"no rule for the column {column} in the sum of the rows")
        log("rows added up into one", name, len(table), step["reason"], None)
        table = [{"cells": cells, "from": [None] * len(header)}]

    for column, pairs in rule.get("values", {}).items():
        used = set()
        for row in table:
            old = row["cells"][index[column]]
            if old in pairs:
                row["cells"][index[column]] = pairs[old]
                used.add(old)
        if used != set(pairs):
            raise RuleError(name, f"values of the map not found in {column}: {sorted(set(pairs) - used)}")
        log("labels rewritten", name, len(used), "public wording", {column: sorted(pairs)})

    verbatim = set(rule.get("verbatim", []))
    for row in table:
        for column, i in index.items():
            if not column.startswith("\0") and column not in verbatim and not NUMBER.fullmatch(row["cells"][i]):
                row["cells"][i] = us_spelling(row["cells"][i])

    for step in rule.get("withhold", []):
        hit = [row for row in table if matches(row, index, step["where"])]
        if len(hit) != step["count"]:
            raise RuleError(name, f"{len(hit)} rows with cells to withhold, {step['count']} expected")
        for row in hit:
            for column in step["columns"]:
                row["cells"][index[column]] = WITHHELD
        log("cells withheld", name, len(hit) * len(step["columns"]), step["reason"], {**step["where"], "columns": step["columns"]})

    keep = [i for i, column in enumerate(columns) if column]
    for i, column in enumerate(columns):
        if not column:
            reason = rule["columns_out"].get(header[i])
            if not reason:
                raise RuleError(name, f"no reason for leaving out the column {header[i]}")
            log("column left out", name, 1, reason, header[i])
    out_header = [columns[i] for i in keep]
    out = [{"cells": [row["cells"][i] for i in keep], "from": [row["from"][i] for i in keep]} for row in table]

    for step in rule.get("add_columns", []):
        at = out_header.index(step["after"]) + 1
        by = out_header.index(step["by"]) if "by" in step else None
        for row in out:
            value = step["value"] if by is None else step["map"].get(row["cells"][by])
            if value is None:
                raise RuleError(name, f"no value of {step['name']} for {row['cells'][by]}")
            row["cells"].insert(at, value)
            row["from"].insert(at, None)
        out_header.insert(at, step["name"])
        log("column added", name, 1, step["reason"], step["name"])
    if len(set(out_header)) != len(out_header):
        raise RuleError(name, "a column name is used twice")
    keys = rule["key"]
    seen = set()
    for row in out:
        key = tuple(row["cells"][out_header.index(column)] for column in keys)
        if key in seen:
            raise RuleError(name, f"two rows with the same key {key}")
        seen.add(key)
    return out_header, out


# ---------------------------------------------------------------- writing


def write_csv(header, rows):
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(header)
    writer.writerows(row["cells"] for row in rows)
    return buffer.getvalue().encode("utf-8")


def write_json(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def column_kind(rule, column, values):
    declared = rule.get("kinds", {}).get(column)
    if declared:
        return declared
    shown = [v for v in values if v not in ("", "-", "—", WITHHELD)]
    return "number" if shown and all(NUMBER.fullmatch(v) for v in shown) else "text"


def dig(data, path):
    for part in path.split("."):
        data = data[int(part)] if isinstance(data, list) else data[part]
    return data


def build(frozen, rules, log):
    files, dictionary, sets, trace = {}, [], [], {}
    slugs = {s["id"]: s["slug"] for s in rules["sets"]}

    def source(path, expected, what):
        raw = (frozen / path).read_bytes()
        if sha256(raw) != expected:
            raise RuleError(what, "the sha256 of the source is not the one of the map")
        return raw

    for entry in rules["sets"]:
        raw = source(entry["manifest"], entry["manifest_sha256"], entry["slug"])
        manifest = json.loads(raw)
        item = {"set": entry["slug"], "title": entry["title"], "about": entry["about"],
                "frozen_on": manifest["frozen"], "files": len(manifest["files"]), "manifest_sha256": sha256(raw),
                "versions": {}, "stated": {}}
        for component, where in entry.get("versions", {}).items():
            data = json.loads(source(where["file"], where["sha256"], entry["slug"]))
            value = str(dig(data, where["path"]))
            if where.get("strip"):
                value = value.replace(where["strip"], "")
            item["versions"][component] = value
        for label, stated in entry.get("stated", {}).items():
            text = source(stated["file"], stated["sha256"], entry["slug"]).decode("utf-8")
            if stated.get("phrase") is not None:
                if stated["phrase"] not in text:
                    raise RuleError(entry["slug"], f"phrase not found for {label}")
            else:
                found = dig(json.loads(text), stated["path"])
                shown = f"{found:.{stated['decimals']}f}" if "decimals" in stated else str(found)
                if shown != stated["value"]:
                    raise RuleError(entry["slug"], f"{label}: {shown} in the source")
            if stated["value"] not in stated["text"]:
                raise RuleError(entry["slug"], f"the value of {label} is not in its sentence")
            item["stated"][label] = {"value": stated["value"], "text": stated["text"]}
        sets.append(item)

    for rule in rules["tables"]:
        raw = source(rule["source"], rule["sha256"], rule["name"])
        header, rows = read_source(rule, raw)
        out_header, out = apply_rules(rule, header, rows, log)
        for label, stated in rule.get("stated", {}).items():
            if stated["text"] not in rule["title"] + "\n" + rule["note"]:
                raise RuleError(rule["name"], f"the sentence of {label} is not in the title or in the note")
            if stated.get("phrase") and stated["phrase"] not in raw.decode("utf-8"):
                raise RuleError(rule["name"], f"phrase not found for {label}")
        path = f"{slugs[rule['set']]}/{rule['name']}.csv"
        if path in files:
            raise RuleError(rule["name"], "a public name is used twice")
        files[path] = (write_csv(out_header, out), sha256(raw), len(out))
        entry = {"table": rule["name"], "set": slugs[rule["set"]], "file": path, "title": rule["title"], "row": rule["row"],
                 "grain": rule["grain"], "key": rule["key"],
                 "columns": [{"name": column, "kind": column_kind(rule, column, [r["cells"][i] for r in out])}
                             for i, column in enumerate(out_header)],
                 "note": rule["note"]}
        for extra in ("groups", "statistics", "measures"):
            if rule.get(extra):
                entry[extra] = rule[extra]
        if rule.get("stated"):
            entry["stated"] = {k: {"value": v["value"], "text": v["text"]} for k, v in rule["stated"].items()}
        dictionary.append(entry)
        trace[rule["name"]] = {"source": rule["source"], "header": out_header, "rows": [r["cells"] for r in out],
                               "from": [r["from"] for r in out]}
    files["dictionary.json"] = (write_json({"tables": dictionary}), None, None)
    files["sets.json"] = (write_json({"sets": sets, "application": rules["application"]["versions"]}), None, None)
    files["README.md"] = (readme(rules, sets, dictionary).encode("utf-8"), None, None)
    listing = []
    for path in sorted(files):
        data, origin, count = files[path]
        entry = {"path": path, "sha256": sha256(data), "bytes": len(data)}
        if origin:
            entry.update(rows=count, source_sha256=origin)
        listing.append(entry)
    manifest = {"package": rules["package"]["title"], "version": rules["package"]["version"],
                "about": "sha256 of every file of the package and, for the tables, of the frozen file each one comes from.",
                "files": listing}
    files["manifest.json"] = (write_json(manifest), None, None)
    return {path: data for path, (data, _origin, _count) in files.items()}, trace


def readme(rules, sets, dictionary):
    package = rules["package"]
    lines = [f"# {package['title']}", "", *package["intro"], ""]
    lines += ["## Sets", "", "| Set | Folder | Frozen on | Files | Manifest (sha256) |", "|---|---|---|---:|---|"]
    lines += [f"| {s['title']} | `{s['set']}/` | {s['frozen_on'][:10]} | {s['files']} | `{s['manifest_sha256']}` |" for s in sets]
    lines += ["", "The number of files is that of the frozen set; this package holds only the tables the site reads.", ""]
    for s in sets:
        lines += [f"## {s['title']}", "", s["about"], ""]
        for t in (t for t in dictionary if t["set"] == s["set"]):
            lines += [f"### {t['table']}", "", f"**{t['title']}** One row: {t['row']}.", "", t["note"], "",
                      "Columns: " + "; ".join(c["name"] for c in t["columns"]) + ".", ""]
    return "\n".join(lines).rstrip() + "\n"


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Write the public data package from the frozen results.")
    parser.add_argument("--frozen", required=True, type=pathlib.Path)
    parser.add_argument("--map", required=True, type=pathlib.Path)
    parser.add_argument("--out", required=True, type=pathlib.Path)
    parser.add_argument("--report", type=pathlib.Path, help="private list of what left, with the reasons")
    parser.add_argument("--trace", type=pathlib.Path, help="private link between every public cell and its source")
    parser.add_argument("--check", action="store_true", help="write nothing; the package on disk has to be equal")
    args = parser.parse_args()
    rules = json.loads(args.map.read_text(encoding="utf-8"))
    changes = []
    files, trace = build(args.frozen, rules, lambda *entry: changes.append(entry))
    on_disk = {p.relative_to(args.out).as_posix(): p.read_bytes() for p in args.out.rglob("*") if p.is_file()} if args.out.exists() else {}
    if args.check:
        wrong = sorted(set(files) ^ set(on_disk)) + sorted(p for p in set(files) & set(on_disk) if files[p] != on_disk[p])
        if wrong:
            sys.exit("export: the package on disk is not the one the rules give: " + ", ".join(wrong[:8]))
        print(f"export: {len(files)} files, equal to the package on disk")
    else:
        for path in set(on_disk) - set(files):
            (args.out / path).unlink()
        for path, data in files.items():
            target = args.out / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        print(f"export: {len(files)} files, {sum(map(len, files.values())):,} bytes")
    if args.report:
        args.report.write_text(json.dumps([dict(zip(("what", "table", "count", "reason", "detail"), c)) for c in changes],
                                          ensure_ascii=False, indent=1), encoding="utf-8")
    if args.trace:
        args.trace.write_text(json.dumps(trace, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
