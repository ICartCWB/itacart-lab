/** The numbers of the opening, read in the build: those that answer each requirement, most of them the same of the pages that follow. */
import { plain, value } from "../../site/format";
import { n, outOf, sure } from "../../site/numbers";
import { LIBRARY } from "../../site/text";
import { byPosition, largestShare } from "../binary/data";
import { frozen } from "../data/data";
import { base, lines } from "../library/data";
import { ladder, network, observed, parcels, staged } from "../on-chain/data";
import { placements } from "../other-grids/data";

/** Every geometry of the base. */
export const items = outOf(base.processed)[1];
sure(frozen.length === 9, "the numbers of the results come from nine frozen sets");

// ---------------------------------------------------------------- 1, centimetric precision

const SETS = ["land-parcels", "administrative-zoning", "plan-surfaces", "synthetic"] as const;
export const reach = {
  polygons: n("vertex-fidelity/real-data/items"),
  range: n("grid-conformance-geodesics/set/reach-of-the-level-13-cell"),
  largest: n("vertex-fidelity/real-data/max-displacement-own-reach"),
  bySet: SETS.map((row) => ({ id: row, largest: n(`vertex-fidelity/${row}/max-displacement-own-reach`) })),
  positions: String(byPosition.positions.length),
  byPosition: largestShare,
};
sure([...reach.bySet.map(({ largest }) => largest), reach.largest, reach.byPosition].every((share) => value(share) < 1), "no vertex moved beyond the reach of its cell");

// ---------------------------------------------------------------- 2, exact area

const LATITUDES = ["minus-0-001", "minus-20-000", "minus-40-000", "minus-60-000"] as const;
export const area = {
  cells: n("area-unit-by-latitude/minus-0-001/res-13-cells-counted"),
  measured: n("area-unit-by-latitude/minus-0-001/area-cm2"),
  /** Of the integer points, by degrees south of the equator. */
  points: LATITUDES.map((row) => ({ south: Number(row.split("-")[1]), points: n(`area-unit-by-latitude/${row}/points-per-cm2`) })),
};
sure(LATITUDES.every((row) => n(`area-unit-by-latitude/${row}/res-13-cells-counted`) === area.measured), "a square of 10 m has one cell for each square centimeter at every latitude");

// ---------------------------------------------------------------- 3, one canonical identity

const FAMILIES = ["catalog-items", "random-polygon", "random-multipolygon", "random-line"] as const;
export const identity = {
  families: FAMILIES.map((row) => ({ id: row, objects: n(`canonicalization-checks/${row}/objects`) })),
  refused: n("catalog-registrations/stated/refused"),
};
sure(FAMILIES.every((row) => n(`canonicalization-checks/${row}/objects-with-more-than-one-blob`) === "0"), "no object gave more than one blob");

// ---------------------------------------------------------------- 4 and 5, the same on two platforms, and exact

export const platforms = { blobs: base.sameBlobs, counts: base.sameCounts, version: LIBRARY.version };
export const reference = {
  linux: n("token-recount-1-3-0/counts-equal-to-the-whole-number-reference-areal-items/linux"),
  windows: n("token-recount-1-3-0/counts-equal-to-the-whole-number-reference-areal-items/windows"),
};
/** The items that have an area. */
export const areal = outOf(reference.linux)[1];

// ---------------------------------------------------------------- 6, declared edges

const STEPS = ["1-km", "500-m", "300-m"] as const;
const offset = (row: (typeof STEPS)[number]) => n(`densification-threshold/largest-offset-in-the-base-mm/${row}`);
export const edges = {
  steps: STEPS.map((row) => ({ step: row.replace("-", " "), offset: offset(row), declared: row === "500-m" })),
  /** With the step that the header of the blob declares, and with a step twice as long. */
  largest: offset("500-m"),
  longer: offset("1-km"),
  over: n("densification-threshold/items-with-an-edge-more-than-1-cm-off-the-geodesic/1-km"),
  error: lines.error,
  distance: lines.km,
};

// ---------------------------------------------------------------- 7, one transaction

const VERTICES = [4000, 6000, 8000];
const increases = staged.map(({ increase }) => increase).filter((increase) => increase !== "-").sort((one, other) => value(one) - value(other));
export const chain = {
  limit: network.gas,
  /** The same limit in a few letters, such as 32 M. */
  short: observed.name,
  gas: observed.gas,
  readOn: network.readOn,
  parcels,
  largest: observed.vertices,
  contours: ladder.filter(({ vertices }) => VERTICES.includes(vertices)).map((step) => ({ ...step, vertices: plain(String(step.vertices)), million: (step.gas / 1e6).toFixed(1) })),
  increases: [increases[0]!, increases.at(-1)!] as const,
};
sure(observed.withMargin === observed.fit, "every land-parcel record also fits with a margin of 25%");

// ---------------------------------------------------------------- what the results do not claim

export const limits = {
  polygons: n("tokens-vs-geodesic-area/real-data/polygons"),
  difference: n("tokens-vs-geodesic-area/real-data/densified-at-500-m"),
  records: n("fuji-registered-sets/total/registered"),
  compared: n("area-comparison-other-grids/set/polygons"),
  placements,
};
