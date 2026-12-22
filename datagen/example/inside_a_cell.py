"""Inside a cell: the cell of a vertex at each level, with its parent, its neighbors and its children."""
import itacart

from .zoo import FINEST, LEVELS, ZOO, cell, corners, fit, length, local, path, place, side

# A step in the lattice of the grid, from the cell: along its base and along its oblique side, both away from the origin of the quadrant.
# The zoo is in the northwest quadrant, so the first one goes to the west and the second one to the north. Row by row, as on a map.
AROUND = [(west, north) for north in (1, 0, -1) for west in (1, 0, -1)]


def lattice(name):
    """Column and row of a cell among all the cells of its level, from the origin of its quadrant."""
    x, y = itacart.cell_to_sinusoidal(name)
    size = itacart.cell_size(itacart.get_resolution(name))
    return round(abs(x) / size), round(abs(y) / size)


def neighbors(name):
    """The eight neighbors by their step from the cell. One step to the north, along the oblique side, is also a column less."""
    column, row = lattice(name)
    found = {}
    for other in itacart.grid_ring(name, 1):
        x, y = lattice(other)
        found[x - column + y - row, y - row] = other
    if sorted(found) != sorted(set(AROUND) - {(0, 0)}):
        raise SystemExit(f"example: {name} has not the eight neighbors of an ordinary cell")
    return found


def shared(one, other):
    """The finest level at which two cells are in the same one; level 0 is the quadrant."""
    ancestors = [set(itacart.get_ancestors(name)) | {name} for name in (one, other)]
    return max((itacart.get_resolution(name) for name in ancestors[0] & ancestors[1]), default=0)


def codes(name, after=0):
    """The codes of an identifier after a level, each one after its parenthesis, as the identifier writes them: (B5, (3, (E3. Written so, a code
    is never alone, where it could be read as something else."""
    return [f"({code}" for code in itacart.split_components(name)[after + 1:]]


def view(vertex, level):
    name = cell(vertex, level)
    around = neighbors(name)
    parent = itacart.get_parent(name) if level > 1 else None
    children = list(itacart.get_children(name, flatten=True)) if level < FINEST else []
    outline = lambda other: [local(point, vertex) for point in corners(other)]
    others = [*around.values(), *([parent] if parent else [])]
    draw = fit([point for other in (name, *others) for point in outline(other)], box=508, center=280)
    shape = lambda *names: "".join(path(map(draw, outline(other))) for other in names)
    relatives, whole = {step: shared(name, other) for step, other in around.items()}, level - 1
    scale = draw((1, 0))[0] - draw((0, 0))[0]
    return {
        # How many units of the drawing a meter is, for the zoom from one level to another.
        "scale": float(f"{scale:.6g}"),
        "cell": shape(name),
        "parent": shape(parent) if parent else "",
        "neighbors": shape(*around.values()),
        "children": shape(*children),
        "vertex": place(*draw((0, 0))),
        "reach": length(itacart.cell_max_uncertainty(name)),
        "angle": f"{itacart.cell_base_angle(name):.1f}°",
        "count": len(children),
        # How many neighbors have another parent, and the level that the most distant relative shares. At level 1 the parent is the quadrant.
        "strangers": sum(level < whole for level in relatives.values()),
        "least": min(relatives.values()),
        "lattice": [{"codes": "".join(codes(around[step], relatives[step])), "shares": relatives[step], "far": relatives[step] < whole} if step in around else None for step in AROUND],
    }


def area(level):
    """The area of the cells of a level, in the unit that suits it: 100 km², 25 ha, 2,500 m², 1 cm²."""
    square = itacart.nominal_cell_area(level)
    for unit, size in (("km²", 1e6), ("ha", 1e4), ("m²", 1), ("cm²", 1e-4)):
        if square >= size:
            return f"{square / size:,.10g} {unit}"
    raise SystemExit(f"example: level {level} has no area")


def figures():
    levels = [{"side": side(level), "area": area(level), "ratio": itacart.refinement_ratio(level) if level > 1 else None} for level in LEVELS]
    # The identifier of each vertex, from the quadrant: NW, then its codes one level after another.
    vertices = {name: {"cell": cell(vertex, FINEST), "quadrant": itacart.split_components(cell(vertex, FINEST))[0], "codes": codes(cell(vertex, FINEST)), "views": [view(vertex, level) for level in LEVELS]} for name, vertex in ZOO.items()}
    common = min(shared(one["cell"], other["cell"]) for one in vertices.values() for other in vertices.values() if one is not other)
    return {"inside-a-cell": {"levels": levels, "common": common, "vertices": vertices}}
