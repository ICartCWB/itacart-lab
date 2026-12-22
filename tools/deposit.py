"""Write the deposit with the data and the results: one zip with the public package that the site reads, and what a repository of data asks for.

    python -I tools/deposit.py --out FILE.zip

The zip holds public-data/, file by file as it is here, with its manifest; a README; CITATION.cff; and metadata.json, with the fields of the form
of Zenodo. The title, the version, the date and the DOI are those of src/site/deposit.json, which the site reads too. The guards run over the
package and over the new texts before anything is written, and the zip is read again after it. The same repository gives the same zip.
"""
import argparse
import hashlib
import json
import pathlib
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from guards import Findings, Package, guard_package, scan_text  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
WHEN = (2026, 1, 1, 0, 0, 0)
SITE = "https://itacart-lab.vercel.app"
LICENSE = ("CC-BY-4.0", "https://creativecommons.org/licenses/by/4.0/")
AUTHOR = {"family": "Silva", "given": "Israel Nunes da", "orcid": "0009-0006-4168-1043"}
PAPER = {
    "title": "ITACaRT: An Equal-Area Parallelogram Discrete Global Grid System for Terrestrial Cadastral Mapping—Designed for Usability and Blockchain Integration",
    "journal": "Revista Brasileira de Cartografia",
    "volume": 77,
    "year": 2025,
    "doi": "10.14393/rbcv77n0a-79281",
    "authors": [("Silva", "Israel Nunes da"), ("Dietzsch", "Gabriel"), ("Shiguemori", "Elcio Hideiti")],
}
LIBRARY = "https://pypi.org/project/itacart/"
CODE = "https://github.com/ICartCWB/itacart-lab"
KEYWORDS = ["discrete global grid system", "DGGS", "ITACaRT", "equal-area grid", "cadastre", "vector geometry", "binary encoding", "blockchain", "smart contracts"]
ABOUT = (
    "Results behind the ITACaRT Web Lab: the geometry of the cells of ITACaRT, an equal-area discrete global grid system, and its comparison with other grids; "
    "the count of its cells; the binary representation of cadastral geometries; and their registration on a public test network."
)
VISIBILITY = "Land parcels of restricted visibility appear only in aggregates. Rows by item are only of public aerodromes, public protection plans and synthetic items."


def readme(deposit, package):
    doi = f"\n  https://doi.org/{deposit['doi']}" if deposit["doi"] else ""
    return f"""# {deposit['title']}

Version {deposit['version']}, {deposit['date']}. By Israel Nunes da Silva, ORCID https://orcid.org/{AUTHOR['orcid']}.

{ABOUT} The site, {SITE}, reads this same package.

## What is here

- `public-data/`: {len(package.tables)} tables in CSV (UTF-8), in {len(package.sets['sets'])} sets. Start with `public-data/README.md`, which explains each table.
- `public-data/dictionary.json`: every table and column. `public-data/sets.json`: the date, the manifest and the software versions of each set.
- `public-data/manifest.json`: the sha256 of every file, and of the frozen file it comes from.
- `CITATION.cff` and `metadata.json`: how to cite the deposit, and its description.

In the tables, a comma groups the thousands and a point marks the decimals. The manifest itself has the
sha256 {hashlib.sha256(package.files['manifest.json']).hexdigest()}.

## Visibility

{VISIBILITY}

## How to cite

- The data and the results: Silva, I. N. {deposit['title']}. Zenodo, version {deposit['version']}, {deposit['date'][:4]}.{doi}
- The grid: Silva, I. N.; Dietzsch, G.; Shiguemori, E. H. {PAPER['title']}. {PAPER['journal']}, v. {PAPER['volume']}, {PAPER['year']}.
  https://doi.org/{PAPER['doi']}

## License

Creative Commons Attribution 4.0 International (CC BY 4.0), {LICENSE[1]}. The outlines of the countries used in the comparison with other
grids are of Natural Earth, in the public domain.
"""


def citation(deposit):
    lines = [
        "cff-version: 1.2.0",
        "message: If you use these data, please cite this deposit, and the paper for the grid.",
        "type: dataset",
        f"title: {json.dumps(deposit['title'])}",
        "authors:",
        f"  - family-names: {AUTHOR['family']}",
        f"    given-names: {AUTHOR['given']}",
        f"    orcid: https://orcid.org/{AUTHOR['orcid']}",
        f"version: {deposit['version']}",
        f"date-released: {deposit['date']}",
        *([f"doi: {deposit['doi']}"] if deposit["doi"] else []),
        f"license: {LICENSE[0]}",
        f"url: {SITE}",
        "references:",
        "  - type: article",
        f"    title: {json.dumps(PAPER['title'], ensure_ascii=False)}",
        "    authors:",
        *(line for family, given in PAPER["authors"] for line in (f"      - family-names: {family}", f"        given-names: {given}")),
        f"    journal: {PAPER['journal']}",
        f"    volume: {PAPER['volume']}",
        f"    year: {PAPER['year']}",
        f"    doi: {PAPER['doi']}",
    ]
    return "\n".join(lines) + "\n"


def metadata(deposit):
    fields = {
        "upload_type": "dataset",
        **({"doi": deposit["doi"]} if deposit["doi"] else {}),
        "title": deposit["title"],
        "publication_date": deposit["date"],
        "version": deposit["version"],
        "language": "eng",
        "creators": [{"name": f"{AUTHOR['family']}, {AUTHOR['given']}", "orcid": AUTHOR["orcid"]}],
        "description": f"{ABOUT} The site, {SITE}, reads this same package. {VISIBILITY}",
        "license": LICENSE[0].lower(),
        "access_right": "open",
        "keywords": KEYWORDS,
        "related_identifiers": [
            {"identifier": PAPER["doi"], "relation": "references", "resource_type": "publication-article"},
            {"identifier": SITE, "relation": "isDocumentedBy", "resource_type": "other"},
            {"identifier": LIBRARY, "relation": "references", "resource_type": "software"},
            {"identifier": CODE, "relation": "isSupplementedBy", "resource_type": "software"},
        ],
    }
    return json.dumps(fields, ensure_ascii=False, indent=2) + "\n"


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Write the deposit with the data and the results.")
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    deposit = json.loads((ROOT / "src" / "site" / "deposit.json").read_text(encoding="utf-8"))
    config = json.loads((ROOT / "tools" / "guards.json").read_text(encoding="utf-8"))
    package = Package(ROOT / config["package"])
    texts = {"README.md": readme(deposit, package), "CITATION.cff": citation(deposit), "metadata.json": metadata(deposit)}
    found = Findings()
    guard_package(ROOT, config, found, True)
    for path, text in texts.items():
        scan_text(path + "\n" + text, path, config, found, wording=True, hashes=package.hashes())
    if found:
        for item in found:
            print(f"  {item['check']}: {item['where']}: {item['what']}", file=sys.stderr)
        sys.exit("deposit: the guards refused it; nothing was written")
    files = {**{path: text.encode("utf-8") for path, text in texts.items()}, **{f"{config['package']}/{path}": data for path, data in package.files.items()}}
    top = f"itacart-web-lab-data-{deposit['version']}"
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(args.out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as out:
        for path, data in sorted(files.items()):
            entry = zipfile.ZipInfo(f"{top}/{path}", WHEN)
            entry.compress_type, entry.create_system, entry.external_attr = zipfile.ZIP_DEFLATED, 3, 0o100644 << 16
            out.writestr(entry, data)
    with zipfile.ZipFile(args.out) as again:
        if {name.split("/", 1)[1]: again.read(name) for name in again.namelist()} != files:
            sys.exit("deposit: the zip is not what was written")
    print(f"deposit: {args.out.name}: {len(files)} files, {args.out.stat().st_size:,} bytes, sha256 {hashlib.sha256(args.out.read_bytes()).hexdigest()}")
    if not deposit["doi"]:
        print("deposit: without a DOI: reserve it, write it in src/site/deposit.json and run again")


if __name__ == "__main__":
    main()
