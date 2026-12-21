/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import { value } from "../../site/format";
import { n, sure } from "../../site/numbers";
import { manifest } from "../frozen";

// ---------------------------------------------------------------- the figure: designed contours, one change at a time

const VERTICES = ["8", "16", "32", "64", "128", "256", "512", "1024", "2048", "4096"] as const;
const PERIMETERS = ["0-1", "0-3", "1", "3", "10", "30", "100", "300"] as const;
const SPACINGS = ["even-spacing", "uneven-spacing-sd-0-5-draw-1", "uneven-spacing-sd-0-5-draw-2", "uneven-spacing-sd-0-5-draw-3", "uneven-spacing-sd-1-0-draw-1", "uneven-spacing-sd-1-0-draw-2", "uneven-spacing-sd-1-0-draw-3", "uneven-spacing-sd-1-5-draw-1", "uneven-spacing-sd-1-5-draw-2", "uneven-spacing-sd-1-5-draw-3"] as const;

type Row =
  | `vertices/synthetic-contour-10-km-${(typeof VERTICES)[number]}-vertices`
  | `scale/synthetic-contour-${(typeof PERIMETERS)[number]}-km-256-vertices`
  | `spacing/synthetic-contour-${(typeof SPACINGS)[number]}`;

const contour = (id: string, row: Row) => ({
  id,
  vertices: n(`size-by-design/${row}/vertices`),
  perimeter: n(`size-by-design/${row}/perimeter-km`),
  bytes: n(`size-by-design/${row}/bytes`),
  predicted: n(`size-by-design/${row}/predicted-bytes`),
  error: n(`size-by-design/${row}/prediction-error`),
  bits: n(`size-by-design/${row}/bits-vertex`),
  spread: n(`size-by-design/${row}/sd-log2-spacing`),
});
export type Contour = ReturnType<typeof contour>;

export const LONGITUDES = ["1", "47", "100", "160"] as const;
export const LATITUDES = ["0-04", "10", "22", "35", "50", "65", "80"] as const;
export type Longitude = (typeof LONGITUDES)[number];

const positions = LONGITUDES.flatMap((longitude) =>
  LATITUDES.map((latitude) => ({
    longitude,
    latitude,
    bytes: n(`size-by-position/${longitude}-w/${latitude}-s/mean-bytes-5-offsets`),
    angle: n(`size-by-position/${longitude}-w/${latitude}-s/cell-base-angle-deg`),
    change: n(`size-by-position/${longitude}-w/${latitude}-s/bytes-vs-equator`),
  })),
);
export type Position = (typeof positions)[number];

const polygons = n("size-prediction-error/grid-spacing-calibrated-synthetic/real-data-all/n");
const prediction = (measured: "grid" | "ground") => ({
  error: n(`size-prediction-error/${measured}-spacing-calibrated-synthetic/real-data-all/mape`),
  within: n(`size-prediction-error/${measured}-spacing-calibrated-synthetic/real-data-all/within-5-pct`),
  high: n(`size-prediction-error/${measured}-spacing-calibrated-synthetic/real-data-all/p95-ape`),
});

export const designs = {
  vertices: VERTICES.map((id) => contour(id, `vertices/synthetic-contour-10-km-${id}-vertices`)),
  scale: PERIMETERS.map((id) => contour(`${id}-km`, `scale/synthetic-contour-${id}-km-256-vertices`)),
  spacing: SPACINGS.map((id) => contour(id, `spacing/synthetic-contour-${id}`)),
  positions,
  polygons,
  fit: { vertices: n("size-regression/real-data-all/cv-mape-n-only"), spacing: n("size-regression/real-data-all/cv-mape-n-s-grid") },
  prediction: { grid: prediction("grid"), ground: prediction("ground") },
  law: { fixed: n("size-law/per-delta-law-spacing-measured-in-the-grid/a-bits~8-89"), doubling: n("size-law/per-delta-law-spacing-measured-in-the-grid/b-bits-per-doubling-of-d~2-184") },
  manifests: { base: manifest("base-500m"), again: manifest("reproduction-1-3-0") },
};
export type Designs = typeof designs;

const { vertices, scale } = designs;
sure(value(vertices.at(-1)!.bytes) / value(vertices[0]!.bytes) < value(vertices.at(-1)!.vertices) / value(vertices[0]!.vertices), "the bytes grow less than the vertices");
sure(value(scale.at(-1)!.bits) > value(scale[0]!.bits), "each vertex costs more bits on a larger shape");
sure(designs.spacing.slice(1).every(({ bytes }) => value(bytes) < value(designs.spacing[0]!.bytes)), "the blob gets smaller when the spacing is uneven");

// ---------------------------------------------------------------- the prediction, by set

const SCOPES = ["real-data-all", "real-land-parcels", "real-administrative-zoning", "real-plan-surfaces", "synthetic-polygons", "synthetic-lines"] as const;
export const scopes = SCOPES.map((row) => ({
  id: row,
  items: n(`size-prediction-error/grid-spacing-calibrated-synthetic/${row}/n`),
  error: n(`size-prediction-error/grid-spacing-calibrated-synthetic/${row}/mape`),
  high: n(`size-prediction-error/grid-spacing-calibrated-synthetic/${row}/p95-ape`),
  within: n(`size-prediction-error/grid-spacing-calibrated-synthetic/${row}/within-5-pct`),
}));

// ---------------------------------------------------------------- the same polygons in other formats

const FORMATS = {
  binary: ["twkb-p7", "wkb-legal-vertices", "wkb-same-vertices", "treeblob"],
  text: ["geojson-full-precision", "geojson-7-dp", "index-text"],
  compressed: ["geojson-7-dp-gzip", "index-text-gzip"],
} as const;
type Format = (typeof FORMATS)[keyof typeof FORMATS][number];
const sizesIn = <F extends Format>(formats: readonly F[]) => formats.map((id) => ({ id, times: n(`format-sizes/real-data/${id}` as const) }));
export const formats = { binary: sizesIn(FORMATS.binary), text: sizesIn(FORMATS.text), compressed: sizesIn(FORMATS.compressed) };
export const blob = n("format-sizes/real-data/geometryblob-bytes");

// ---------------------------------------------------------------- coarser levels, other densification steps

const LEVELS = ["9", "11", "13"] as const;
const STEPS = ["1-km", "500-m", "300-m"] as const;
const LONGEST = ["100", "200", "300", "500", "700", "1000", "1500", "2000", "3000", "5000"] as const;

export const coarser = {
  levels: LEVELS.map((row) => ({ id: row, bytes: n(`size-by-level/${row}/bytes`), of13: n(`size-by-level/${row}/x-res-13`), displacement: n(`size-by-level/${row}/max-displacement-cm`) })),
  steps: STEPS.map((id) => ({ id, name: id.replace("-", " "), offset: n(`densification-threshold/largest-offset-in-the-base-mm/${id}`), bytes: n(`densification-threshold/bytes-against-1-km/${id}`) })),
  longest: LONGEST.map((row) => ({
    step: Number(row).toLocaleString("en-US"),
    items: n(`size-by-threshold/${row}/items-with-other-n`),
    vertices: n(`size-by-threshold/${row}/median-n-ratio`),
    high: n(`size-by-threshold/${row}/p90-bytes-ratio`),
    total: n(`size-by-threshold/${row}/total-bytes-ratio`),
  })),
};
export type Coarser = typeof coarser;

// ---------------------------------------------------------------- one blob in every test

const FAMILIES = ["catalog-items", "random-polygon", "random-multipolygon", "random-line", "random-multipoint", "fresh-interpreter-pythonhashseed-4242"] as const;
export const families = FAMILIES.map((row) => ({
  id: row,
  objects: n(`canonicalization-checks/${row}/objects`),
  encodings: n(`canonicalization-checks/${row}/encodings`),
  two: n(`canonicalization-checks/${row}/objects-with-more-than-one-blob`),
  failures: n(`canonicalization-checks/${row}/round-trip-failures`),
  refused: n(`canonicalization-checks/${row}/refused-inputs`),
}));
export const platforms = n("token-recount-1-3-0/blobs-equal-on-the-two-platforms/linux");
sure(families.every(({ two }) => two === "0"), "every object gave one blob");

// ---------------------------------------------------------------- how far the vertices move

const SETS = ["real-data", "land-parcels", "administrative-zoning", "plan-surfaces", "synthetic"] as const;
export const moves = SETS.map((row) => ({
  id: row,
  items: n(`vertex-fidelity/${row}/items`),
  mean: n(`vertex-fidelity/${row}/mean-displacement-cm`),
  reach: n(`vertex-fidelity/${row}/reach-of-the-vertex-cells-cm`),
  share: n(`vertex-fidelity/${row}/max-displacement-own-reach`),
  /** Only of the sets that say nothing about a single restricted item. */
  largest: row === "real-data" || row === "synthetic" ? n(`vertex-fidelity/${row}/max-displacement-cm`) : undefined,
}));
export const largestShare = n("derived/largest-displacement-over-reach-by-position");

// ---------------------------------------------------------------- time

const TIMED = ["all", "land-parcels", "administrative-zoning", "plan-surfaces", "synthetic"] as const;
export const times = TIMED.map((row) => ({
  id: row,
  items: n(`pipeline-times/${row}/items`),
  item: n(`pipeline-times/${row}/pipeline-ms`),
  vertex: n(`pipeline-times/${row}/encode-per-vertex-us`),
  total: row === "all" || row === "synthetic" ? n(`pipeline-times/${row}/pipeline-total-s`) : undefined,
}));

// ---------------------------------------------------------------- the code of the neighbor cell

export const neighbors = SETS.map((row) => ({
  id: row,
  items: n(`neighbor-code-savings/${row}/items`),
  gain: n(`neighbor-code-savings/${row}/gain`),
  gap: n(`neighbor-code-savings/${row}/gap-to-integer-deltas-bit-packed`),
  crossing: row === "real-data" || row === "synthetic" ? { all: n(`neighbor-code-savings/${row}/vertices-crossing-res-1`), neighbor: n(`neighbor-code-savings/${row}/into-a-neighboring-res-1-cell`) } : undefined,
}));

// ---------------------------------------------------------------- where position matters

export const byPosition = {
  positions: positions.map(({ longitude, latitude, change }) => ({ longitude, latitude, change })),
  grid: n("size-position-fit/bits-delta-grid-spacing/r2"),
  ground: n("size-position-fit/bits-delta-ground-spacing/r2"),
};
