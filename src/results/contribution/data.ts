/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import { plain, value } from "../../site/format";
import { n, sure } from "../../site/numbers";
import { manifest } from "../frozen";

// ---------------------------------------------------------------- the five properties, with integers and with cells

const ENCODINGS = [
  "integer-1e-7-deg/none-fixed-64-bits",
  "itacart-res-13-cell/none-full-index-65-bits",
  "integer-1e-7-deg/deltas-bit-packed",
  "integer-1e-7-deg/deltas-twkb-style-varints",
  "itacart-res-13-cell/geometryblob-shared-prefixes",
] as const;

const sizes = ENCODINGS.map((row) => ({
  id: row,
  real: n(`quantization-by-compression/${row}/real-data-x-integer-fixed`),
  circles: n(`quantization-by-compression/${row}/circles-x-integer-fixed`),
}));
export type Size = (typeof sizes)[number];

const OBJECTS = ["sbmt-land-parcel", "sbgr-land-parcel", "sbmt-hi", "sbmt-con", "sbmt-he", "sbcg-he", "synthetic-contour-10-km-256-vertices", "synthetic-contour-uneven-spacing-sd-1-5-draw-1"] as const;

const spellings = [...OBJECTS, "restricted-objects-together" as const].map((row) => {
  const at = `canonicalization-integers-vs-cells/${row}` as const;
  const [raw, canonical] = [n(`${at}/cells-raw`), n(`${at}/cells-canonicalized`)];
  sure(n(`${at}/integers-raw`) === raw && n(`${at}/integers-canonicalized`) === canonical, "the number of encodings is the same for integers and for cells");
  sure(canonical === "1", "every object has one encoding once it is canonicalized");
  return { id: row, raw, canonical };
});

const LATITUDES = ["minus-0-001", "minus-10-000", "minus-20-000", "minus-23-500", "minus-30-000", "minus-40-000", "minus-45-000", "minus-50-000", "minus-60-000"] as const;

const latitudes = LATITUDES.map((row) => {
  sure(n(`area-unit-by-latitude/${row}/res-13-cells-counted`) === n(`area-unit-by-latitude/${row}/area-cm2`), "there is one cell for each square centimeter at every latitude");
  return {
    latitude: Number(row.replace("minus-", "").replace("-", ".")),
    points: n(`area-unit-by-latitude/${row}/points-per-cm2`),
    cells: n(`area-unit-by-latitude/${row}/cells-per-cm2`),
  };
});

const REGIONS = [
  { id: "hectare", level: "5", decimals: "3" },
  { id: "square-meter", level: "9", decimals: "5" },
  { id: "square-centimeter", level: "13", decimals: "7" },
] as const;

const areas = (row: `itacart-cell/${"5" | "9" | "13"}` | `integer-prefix-box/${"3" | "5" | "7"}`) => {
  const [equator, south] = [n(`hierarchy-areas/${row}/0-deg`), n(`hierarchy-areas/${row}/minus-60-deg`)];
  return { equator: plain(equator), south: plain(south), share: Number(south) / Number(equator), ratio: n(`hierarchy-areas/${row}/max-min`) };
};
const regions = REGIONS.map((region) => ({ ...region, cell: areas(`itacart-cell/${region.level}`), box: areas(`integer-prefix-box/${region.decimals}`) }));
export type Region = (typeof regions)[number];
sure(regions.every(({ cell }) => value(cell.ratio) === 1), "the area of a level of the grid does not change with the latitude");

export const properties = {
  sizes,
  polygons: n("neighbor-code-savings/real-data/items"),
  circles: n("grid-contribution-by-dataset/circles/items"),
  spellings,
  objects: n("derived/objects-in-the-spelling-test"),
  perObject: n("derived/spellings-per-object"),
  restricted: n("derived/restricted-objects-in-the-spelling-test"),
  fidelity: {
    cellMean: n("fidelity-integers-vs-cells/real-data/cell-mean-displacement-cm"),
    cellMax: n("fidelity-integers-vs-cells/real-data/cell-max-cm"),
    integerMean: n("fidelity-integers-vs-cells/real-data/integer-mean-cm"),
    integerMax: n("fidelity-integers-vs-cells/real-data/integer-max-cm"),
  },
  latitudes,
  regions,
  checks: n("hierarchy-prefixes/real-data/level-checks-1-to-12"),
  vertices: n("hierarchy-prefixes/real-data/vertices-tested"),
  mismatches: n("hierarchy-prefixes/real-data/mismatches"),
  manifest: manifest("base-500m"),
};
export type Properties = typeof properties;

// ---------------------------------------------------------------- by set

const SETS = ["land-parcels", "administrative-zoning", "plan-surfaces", "synthetic", "circles"] as const;
export const sets = SETS.map((row) => ({
  id: row,
  items: n(`grid-contribution-by-dataset/${row}/items`),
  bits: n(`grid-contribution-by-dataset/${row}/blob-vs-bit-packed`),
  twkb: n(`grid-contribution-by-dataset/${row}/blob-vs-twkb-style`),
}));

const GAPS = ["real-data", "land-parcels", "administrative-zoning", "plan-surfaces", "synthetic"] as const;
export const gaps = GAPS.map((row) => ({
  id: row,
  gain: n(`neighbor-code-savings/${row}/gain`),
  gap: n(`neighbor-code-savings/${row}/gap-to-integer-deltas-bit-packed`),
}));
