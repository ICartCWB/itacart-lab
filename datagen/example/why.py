"""The opening of Why: the values of its story, taken from the pages that explain each one."""
from .geometric_equivalence import arrows, spelling
from .geometric_equivalence import figures as equivalence
from .implicit_choices import areas, edge, methods, offset
from .ledger_limits import CONTRACT, VERTICES, on_the_ground, size, wavy
from .zoo import ZOO, place

# The reference and four other ways of writing the same polygon: start, clockwise, format, writer and decimals.
ROWS = {
    "reference": (0, False, "geojson", 0, 8), "start": (2, False, "geojson", 0, 8), "clockwise": (0, True, "geojson", 0, 8),
    "wkb": (0, False, "wkb", 1, 8), "decimals": (0, False, "geojson", 0, 6),
}


def edges():
    """An edge of 15 km at 23° S. The drawing shows it 440 wide, and the offset 70 high."""
    meters = 15000
    apart = edge(-23, meters, None)["offset"]
    return {"offset": offset(apart), "exaggeration": f"{round(70 / apart / (440 / meters) / 100) * 100:,}"}


def differences():
    """What two methods take from the area of the polygon, and the bar of each one: the longest has 250."""
    found, counts = areas(), {name: round(area * 1e4) for name, area in methods().items()}
    apart = {name: abs(counts[name] - counts["ellipsoid"]) for name in ("utm", "sphere")}
    return {name: {"equivalents": found[name]["inEquivalents"], "bar": round(250 * value / max(apart.values()), 1)} for name, value in apart.items()}


def growth():
    """The bytes of a polygon as its vertices grow, against the limit of a contract: 2,000 vertices are 430 wide, and 50 KB are 320 high."""
    at = lambda count, data: place(70 + 430 * count / 2000, 440 - 320 * data / 50000)
    lines = {}
    for form in ("wkb", "geojson"):
        few, many = (size(on_the_ground(wavy(count)), form)["bytes"] for count in (1000, 2000))
        each = (many - few) / 1000
        # A point at each polygon of the page of the limits, up to 2,000 vertices: the bytes grow by the same amount with each vertex.
        points = [at(count, few + each * (count - 1000)) for count in VERTICES if count <= 2000]
        lines[form] = {"line": points, "crossing": at(1000 + (CONTRACT - few) / each, CONTRACT), "bits": round(8 * each)}
    return {"lines": lines, "limit": at(0, CONTRACT)[1], "most": f"{2000:,}", "top": "50 KB"}


def figures():
    every = equivalence()["geometric-equivalence"]
    rows = {name: spelling(*choices) for name, choices in ROWS.items()}
    return {"why-opening": {
        "arrows": arrows(), "spellings": len(every["spellings"]), "hashes": every["hashes"],
        "rows": {name: {"text": row["text"][:22], "hash": row["hash"][:8]} for name, row in rows.items()},
        "edge": edges(), "areas": differences(), "growth": growth(),
    }}
