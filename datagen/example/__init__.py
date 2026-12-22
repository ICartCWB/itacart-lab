"""The illustrative example of the pages: the Central Park Zoo, in New York, computed in the build with the library.

zoo.csv is the only geometry of the example. It has the seven vertices of the zoo in OpenStreetMap, as Silva, Shiguemori and Dietzsch print
them (2025, GeoInfo, Fig. 8), and tools/guards.json declares it; land.csv, the land under five maps of the world, is of Natural Earth, and it declares
that too. Each module here writes what one page shows, in src/generated/example, and
polygon.py the map that most of them draw; the scripts of the pages only draw it. No value of the example is typed in a page, and nothing here is
a result of the base.
"""
import json

from . import (
    canonicalization, cell_indexed_geometries, geometric_equivalence, geometryblob, grid, home, implicit_choices, inside_a_cell, ledger_limits, polygon, quantization, registry, spatial_references, vertical, why,
)

PAGES = (
    polygon, home, why, spatial_references, inside_a_cell, quantization, cell_indexed_geometries, geometric_equivalence, implicit_choices, ledger_limits,
    geometryblob, grid, canonicalization, registry, vertical,
)


def write(folder):
    """The files of the example, and how many vertices, files and values they come from and have."""
    folder.mkdir(parents=True, exist_ok=True)
    names = set()
    for page in PAGES:
        for name, content in page.figures().items():
            names.add(name)
            (folder / f"{name}.json").write_bytes((json.dumps(content, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8"))
    for old in folder.glob("*.json"):
        if old.stem not in names:
            old.unlink()
    return len(names)
