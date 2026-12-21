"""The few numbers of the site that are not one cell: counts of rows, sums and ends of a range.

Each function reads the package and gives the text that the page shows; its first line says how the number is obtained. They only count,
add whole numbers, take the smallest and the largest, or round for display; nothing is measured here.
"""
from decimal import ROUND_HALF_UP, Decimal

from public_package import PackageError, whole


def objects_in_the_spelling_test(p):
    """sum of the column “Objects”"""
    return str(sum(whole(r["Objects"]) for r in p["canonicalization-integers-vs-cells"].rows))


def spellings_per_object(p):
    """the value of “Spellings” in every row"""
    return p["canonicalization-integers-vs-cells"].single("Spellings")


def restricted_objects_in_the_spelling_test(p):
    """the value of “Objects” in the row of the restricted objects, together"""
    return p["canonicalization-integers-vs-cells"].cell("Restricted objects, together", "Objects")


def largest_displacement_over_reach_by_position(p):
    """largest value of “Max displacement / own reach” over the 28 positions"""
    return max((r["Max displacement / own reach"] for r in p["vertex-fidelity-by-position"].rows), key=Decimal)


def results_equal_in_1_2_2(p):
    """rows with “Equal” = yes, of all rows"""
    t = p["grid-geodesy-rerun-1-2-2"]
    return f"{len(t.where(Equal='yes'))} of {len(t.rows)}"


def version_of_the_rerun(p):
    """the value of “itacart” in every row"""
    return p["grid-geodesy-rerun-1-2-2"].single("itacart")


def fuji_blocks_read(p):
    """number of rows"""
    return str(len(p["fuji-block-gas-limit"].rows))


def fuji_block_gas_limit(p):
    """the value of “Gas limit” in every row"""
    return p["fuji-block-gas-limit"].single("Gas limit")


def fuji_transactions(p):
    """sum of the column “Number”"""
    return str(sum(whole(r["Number"]) for r in p["fuji-gas-parity"].rows))


def fuji_transactions_of_equal_gas(p):
    """sum of the first numbers of the column “Gas equal”"""
    return str(sum(whole(r["Gas equal"].split(" of ")[0]) for r in p["fuji-gas-parity"].rows))


def polygons_with_the_exact_count(p):
    """rows with “Count − Pick and the rule (cells)” = 0"""
    return str(sum(r["Count − Pick and the rule (cells)"] == "0" for r in p["exact-count-pick"].rows))


def lattice_positions(p):
    """number of rows"""
    return f"{len(p['cell-reach-map'].rows):,}"


def _cell_area(p, resolution):
    t = p["coverings"]
    return t.single("Cell area (m²)", t.where(Grid="ITACaRT, count", Resolution=resolution))


def cell_area_of_level_3(p):
    """the value of “Cell area (m²)” in the rows of the count of ITACaRT at resolution 3"""
    return _cell_area(p, "3")


def cell_area_of_level_9(p):
    """the value of “Cell area (m²)” in the rows of the count of ITACaRT at resolution 9"""
    return _cell_area(p, "9")


def cell_area_of_level_13(p):
    """the value of “Cell area (m²)” in the rows of the count of ITACaRT at resolution 13"""
    return _cell_area(p, "13")


def _finest_count(p, column):
    rows = [r for r in p["area-error-by-class"].rows if r["Grid"] == "ITACaRT, count at resolution 13" and r["Class"] != "Lots"]
    values = sorted((Decimal(r[column]) for r in rows))
    if len(values) != 4:
        raise PackageError(f"area-error-by-class: {len(values)} classes of countries and islands, 4 expected")
    return values[0], values[-1]


def error_of_the_count_at_level_13(p):
    """smallest and largest “Median |error| (ppm)” of the count at resolution 13 over countries and islands, with one digit"""
    low, high = _finest_count(p, "Median |error| (ppm)")
    return f"{low.quantize(Decimal('0.0001'), ROUND_HALF_UP)} to {high.quantize(Decimal('0.01'), ROUND_HALF_UP)}"


def time_of_the_count_at_level_13(p):
    """smallest and largest “Median time (s)” of the count at resolution 13 over countries and islands"""
    low, high = _finest_count(p, "Median time (s)")
    return f"{(low * 1000).quantize(Decimal('1'), ROUND_HALF_UP)} ms to {high.quantize(Decimal('0.1'), ROUND_HALF_UP)} s"


def _whole_ratio(p, grid):
    return str(Decimal(p["blocked-error-summary"].cell(grid, "Median ratio")).quantize(Decimal("1"), ROUND_HALF_UP))


def error_of_h3_over_itacart(p):
    """row H3, “Median ratio”, as a whole number"""
    return _whole_ratio(p, "H3")


def error_of_s2_over_itacart(p):
    """row S2, “Median ratio”, as a whole number"""
    return _whole_ratio(p, "S2")


def _slopes(p):
    lots = {r["Polygon"] for r in p["coverings"].rows if r["Class"] == "Lots"}
    return [r["Slope, median"] for r in p["error-vs-cell-size"].where(Grid="ITACaRT (count)") if r["Polygon"] != "all" and r["Polygon"] not in lots]


def slopes_of_countries_and_islands(p):
    """smallest and largest “Slope, median” of the count of ITACaRT over countries and islands (not the lots)"""
    values = sorted(_slopes(p), key=Decimal)
    return f"{values[0]} to {values[-1]}"


def number_of_countries_and_islands_with_a_slope(p):
    """rows of the count of ITACaRT that are countries or islands"""
    return str(len(_slopes(p)))


def _time_ends(p, grid):
    t = p["times-same-cell-size-summary"]
    return f"{t.cell(grid, 'Ratio, smallest')} to {t.cell(grid, 'Ratio, largest')}"


def _faster_listing(p, grid):
    rows = p["times-same-cell-size"].where(Grid=grid)
    return f"{sum(Decimal(r['Ratio (grid ÷ ITACaRT)'].replace(',', '')) < 1 for r in rows)} of {len(rows)}"


def time_ratio_of_h3(p):
    """row H3: “Ratio, smallest” to “Ratio, largest”"""
    return _time_ends(p, "H3")


def time_ratio_of_s2(p):
    """row S2: “Ratio, smallest” to “Ratio, largest”"""
    return _time_ends(p, "S2")


def time_ratio_of_rhealpix(p):
    """row rHEALPix: “Ratio, smallest” to “Ratio, largest”"""
    return _time_ends(p, "rHEALPix")


def blocks_where_h3_lists_faster(p):
    """rows of H3 with “Ratio (grid ÷ ITACaRT)” below 1, of all of them"""
    return _faster_listing(p, "H3")


def blocks_where_s2_lists_faster(p):
    """rows of S2 with “Ratio (grid ÷ ITACaRT)” below 1, of all of them"""
    return _faster_listing(p, "S2")


def blocks_where_rhealpix_lists_faster(p):
    """rows of rHEALPix with “Ratio (grid ÷ ITACaRT)” below 1, of all of them"""
    return _faster_listing(p, "rHEALPix")


# number -> (table it is read from, function)
DERIVED = {
    "objects-in-the-spelling-test": ("canonicalization-integers-vs-cells", objects_in_the_spelling_test),
    "spellings-per-object": ("canonicalization-integers-vs-cells", spellings_per_object),
    "restricted-objects-in-the-spelling-test": ("canonicalization-integers-vs-cells", restricted_objects_in_the_spelling_test),
    "largest-displacement-over-reach-by-position": ("vertex-fidelity-by-position", largest_displacement_over_reach_by_position),
    "results-equal-in-1-2-2": ("grid-geodesy-rerun-1-2-2", results_equal_in_1_2_2),
    "version-of-the-rerun": ("grid-geodesy-rerun-1-2-2", version_of_the_rerun),
    "fuji-blocks-read": ("fuji-block-gas-limit", fuji_blocks_read),
    "fuji-block-gas-limit": ("fuji-block-gas-limit", fuji_block_gas_limit),
    "fuji-transactions": ("fuji-gas-parity", fuji_transactions),
    "fuji-transactions-of-equal-gas": ("fuji-gas-parity", fuji_transactions_of_equal_gas),
    "polygons-with-the-exact-count": ("exact-count-pick", polygons_with_the_exact_count),
    "lattice-positions": ("cell-reach-map", lattice_positions),
    "cell-area-of-level-3": ("coverings", cell_area_of_level_3),
    "cell-area-of-level-9": ("coverings", cell_area_of_level_9),
    "cell-area-of-level-13": ("coverings", cell_area_of_level_13),
    "error-of-the-count-at-level-13": ("area-error-by-class", error_of_the_count_at_level_13),
    "time-of-the-count-at-level-13": ("area-error-by-class", time_of_the_count_at_level_13),
    "error-of-h3-over-itacart": ("blocked-error-summary", error_of_h3_over_itacart),
    "error-of-s2-over-itacart": ("blocked-error-summary", error_of_s2_over_itacart),
    "slopes-of-countries-and-islands": ("error-vs-cell-size", slopes_of_countries_and_islands),
    "number-of-countries-and-islands-with-a-slope": ("error-vs-cell-size", number_of_countries_and_islands_with_a_slope),
    "time-ratio-of-h3": ("times-same-cell-size-summary", time_ratio_of_h3),
    "time-ratio-of-s2": ("times-same-cell-size-summary", time_ratio_of_s2),
    "time-ratio-of-rhealpix": ("times-same-cell-size-summary", time_ratio_of_rhealpix),
    "blocks-where-h3-lists-faster": ("times-same-cell-size", blocks_where_h3_lists_faster),
    "blocks-where-s2-lists-faster": ("times-same-cell-size", blocks_where_s2_lists_faster),
    "blocks-where-rhealpix-lists-faster": ("times-same-cell-size", blocks_where_rhealpix_lists_faster),
}
