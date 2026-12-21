/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import marks from "../../generated/coverings.json";
import { both, numbersIn, value } from "../../site/format";
import { keysOf, n, sure, type NumberKey } from "../../site/numbers";
import { manifest } from "../frozen";
import { area } from "./area";
import { classOf, CLASS_IDS, GRID_IDS, POLYGON_IDS, type Class, type Grid, type Polygon } from "./polygons";

// ---------------------------------------------------------------- the blocks: a polygon and the cell size of another grid

/** The levels of a grid at which a polygon has a block, from the coarsest. */
const levels = (polygon: Polygon, grid: Grid) => {
  const at = `blocked-error-by-block/${polygon}/${grid}/`;
  return [...new Set(keysOf(at).map((key) => Number(key.slice(at.length).split("/")[0])))].sort((one, other) => one - other);
};

export const blocks = POLYGON_IDS.flatMap((polygon) =>
  GRID_IDS.flatMap((grid) =>
    levels(polygon, grid).map((level) => {
      const error = (column: string) => n(`blocked-error-by-block/${polygon}/${grid}/${level}/${column}` as NumberKey);
      const time = (column: string) => n(`times-same-cell-size/${polygon}/${grid}/${level}/${column}` as NumberKey);
      return {
        id: `${polygon}-${grid}-${level}`,
        polygon,
        grid,
        level: String(level),
        cell: error("mean-cell-m2"),
        /** Between which levels the count was read, such as 1-2. */
        read: error("itacart-resolutions-read"),
        error: { grid: error("grid-rms-m2"), count: error("itacart-rms-m2"), ratio: error("ratio-grid-by-itacart") },
        ppm: { grid: error("grid-rms-ppm"), count: error("itacart-rms-at-the-cell-ppm") },
        time: { grid: time("grid-time-s"), count: time("itacart-time-at-the-cell-s"), ratio: time("ratio-grid-by-itacart") },
      };
    }),
  ),
);
export type Block = (typeof blocks)[number];

export const placements = n("blocked-error-summary/stated/placements");

const summary = <G extends Grid>(grid: G) => ({
  blocks: n(`blocked-error-summary/${grid}/blocks`),
  polygons: n(`blocked-error-summary/${grid}/polygons`),
  less: n(`blocked-error-summary/${grid}/itacart-errs-less-blocks`),
  ratio: n(`blocked-error-summary/${grid}/median-ratio`),
  p: n(`blocked-error-summary/${grid}/wilcoxon-p-blocks`),
  time: n(`times-same-cell-size-summary/${grid}/ratio-median`),
  range: n(`derived/time-ratio-of-${grid}`),
  /** Blocks where the listing of the grid took less time than the count. */
  sooner: n(`derived/blocks-where-${grid}-lists-faster`),
});
export const summaries = { h3: summary("h3"), s2: summary("s2"), rhealpix: summary("rhealpix") };
export type Summaries = typeof summaries;
for (const grid of GRID_IDS) sure(blocks.filter((block) => block.grid === grid).length === Number(summaries[grid].blocks), `there are as many blocks of ${grid} as the summary says`);
const extrapolated = blocks.filter(({ read }) => read.includes("extrapolated"));
sure(extrapolated.length === 1 && extrapolated[0]?.id === "lot-12-m2-s2-30", "one block was extrapolated: S2 at level 30 in the lot of 12 m²");

/** The block that the takeaway tells. */
const brazil = blocks.find(({ id }) => id === "brazil-s2-10")!;
export const told = { cell: area(brazil.cell), count: area(brazil.error.count), grid: area(brazil.error.grid) };

export const times = { h3: n("derived/error-of-h3-over-itacart"), s2: n("derived/error-of-s2-over-itacart") };

// ---------------------------------------------------------------- the count is the area

const EXACT = ["brazil", "france", "sri-lanka", "malta", "lot-1-2-ha"] as const;
export const exact = EXACT.map((polygon) => {
  const at = `exact-count-pick/${polygon}` as const;
  sure(n(`${at}/count-pick-and-the-rule-cells`) === "0", "Pick's theorem predicts the count, cell for cell");
  return {
    polygon,
    geodesic: n(`area-error-finest-level/${polygon}/itacart-count-res-13-m2`),
    registered: n(`area-error-finest-level/${polygon}/against-the-registered-polygon-m2`),
    centers: n(`${at}/lattice-points-on-the-outline-b`),
    difference: n(`${at}/count-registered-area-cm2`),
    bound: n(`${at}/pick-bound-b-2-cm2`),
  };
});
export type Exact = (typeof exact)[number];
export const finest = {
  polygons: n("derived/polygons-with-the-exact-count"),
  error: n("derived/error-of-the-count-at-level-13"),
  time: n("derived/time-of-the-count-at-level-13"),
  growth: n("area-comparison-other-grids/set/growth-of-the-count-time"),
};

// ---------------------------------------------------------------- the paired tests against H3 and S2

const byClass = (grid: Grid) =>
  CLASS_IDS.map((id) => {
    const at = `blocked-error-by-class/${grid}/${id}`;
    const cell = (column: string) => n(`${at}/${column}` as NumberKey);
    // Against rHEALPix the page tells only these; the number of its blocks in a class is that of its rows.
    return { id, less: cell("itacart-errs-less"), count: cell("itacart-rms-median-ppm"), grid: cell("grid-rms-median-ppm") };
  });
export const tests = (["h3", "s2"] as const).map((grid) => ({
  grid,
  lessPolygons: n(`blocked-error-summary/${grid}/itacart-errs-less-polygons`),
  count: n(`blocked-error-summary/${grid}/itacart-rms-median-ppm`),
  rms: n(`blocked-error-summary/${grid}/grid-rms-median-ppm`),
  pPolygons: n(`blocked-error-summary/${grid}/wilcoxon-p-polygons`),
  classes: byClass(grid).map((row) => ({ ...row, blocks: n(`blocked-error-by-class/${grid}/${row.id}/blocks` as NumberKey) })),
}));
export type Tests = typeof tests;
sure(
  tests.every(({ grid, pPolygons }) => Number(summaries[grid].p) < 1e-5 && Number(pPolygons) < 1e-5),
  "the count errs significantly less than H3 and than S2, with p under 10⁻⁵ in each comparison",
);
sure(Number(summaries.rhealpix.p) > 0.05, "the difference from rHEALPix is not significant");

// ---------------------------------------------------------------- the error and the size of the cell

const slope = (polygon: string) => n(`error-vs-cell-size/itacart-count/${polygon}/slope-median` as NumberKey);
const withSlope = POLYGON_IDS.filter((polygon) => keysOf(`error-vs-cell-size/itacart-count/${polygon}/`).length);
const slopes = (inLots: boolean) => withSlope.filter((polygon) => (classOf(polygon) === "lots") === inLots).map((polygon) => Number(slope(polygon)));
export const relation = {
  countries: slopes(false),
  lots: slopes(true),
  count: { median: slope("all"), polygons: n("error-vs-cell-size/itacart-count/all/polygons-or-resolutions"), range: n("derived/slopes-of-countries-and-islands"), countries: n("derived/number-of-countries-and-islands-with-a-slope") },
  grids: Object.fromEntries(
    GRID_IDS.map((grid) => {
      const at = `error-vs-cell-size/${grid}/all` as const;
      const [low, high] = n(`${at}/range`).split(" to ").map(Number);
      if (low === undefined || high === undefined) throw new Error("The slopes go from one to another");
      return [grid, { median: n(`${at}/slope-median`), low, high, polygons: n(`${at}/polygons-or-resolutions`) }];
    }),
  ) as Record<Grid, { median: string; low: number; high: number; polygons: string }>,
};
export type Relation = typeof relation;
sure(relation.countries.length === Number(relation.count.countries), "there is one slope for each country and island");

// ---------------------------------------------------------------- face to face with rHEALPix

export const faced = byClass("rhealpix").map((row) => ({
  ...row,
  rows: blocks.filter((block) => block.grid === "rhealpix" && classOf(block.polygon) === row.id).map(({ id, polygon, level, ppm }) => ({ id, polygon, level, ...ppm })),
}));
export type Faced = typeof faced;

const ninth = n("grid-properties/cell-area/rhealpix~0-219-km2");
export const rhealpix = {
  ninth,
  nominal: n("grid-properties/surface-and-equal-area/rhealpix~0-0086"),
  centimeter: both(n("grid-properties/the-1-cm2-level/rhealpix~no-level-of-1-cm2-5-67-cm2-at-18-0-63-cm"), "no level of # cm²: # cm² at #, # cm² at #", "nenhum nível de # cm²: # cm² no #, # cm² no #"),
};

const property = (row: "surface-and-equal-area" | "cell-area" | "index-at-the-registry-resolution" | "hierarchy", ours: readonly [string, string], theirs: readonly [string, string]) => [
  both(n(`grid-properties/${row}/itacart`), ...ours),
  both(n(`grid-properties/${row}/rhealpix`), ...theirs),
];
export const properties = [
  {
    name: { en: "Surface and equal area", pt: "Superfície e área igual" },
    of: property(
      "surface-and-equal-area",
      ["WGS# ellipsoid; cells of equal base and height on the ellipsoidal sinusoidal (parallels plane) projection, which is equal-area", "elipsoide WGS84; células de mesma base e mesma altura na projeção sinusoidal elipsoidal (plano dos paralelos), que é equivalente"],
      ["WGS# ellipsoid through the authalic latitude; equal-area by construction (N_side = #); measured: cells at # latitudes and # resolutions within # ppm of #πR²/(#·#^k)", "elipsoide WGS84 pela latitude autálica; área igual por construção (N_side = #2); medido: células em #3 latitudes e #4 resoluções a até #5 ppm de #6πR²/(#7·#8^k)"],
    ),
  },
  {
    name: { en: "Cell area", pt: "Área da célula" },
    of: property(
      "cell-area",
      ["# km² at resolution #, then ÷ # and ÷ # in turn: # km², # km², # km², # ha, … # cm² (resolution #)", "# km² na resolução #, depois ÷ # e ÷ #, alternados: # km², # km², # km², # ha, … # cm² (resolução #)"],
      ["#πR²/(#·#^k): # km² at #, # km² at #, # km² at #, # m² at #, # m² at #, # m² at #", "#πR²/(#·#^k): # km² na #, # km² na #, # km² na #, # m² na #, # m² na #, # m² na #"],
    ),
  },
  { name: { en: "The 1 cm² level", pt: "O nível de 1 cm²" }, of: [both(n("grid-properties/the-1-cm2-level/itacart"), "resolution #: # cm² exactly", "resolução #: # cm², exatos"), rhealpix.centimeter] },
  {
    name: { en: "Index at the registry resolution", pt: "Índice na resolução do registro" },
    of: property(
      "index-at-the-registry-resolution",
      ["compositional string of # characters, or a #-bit integer (# bits, # bytes)", "texto composicional de # caracteres, ou um inteiro de # bits (# bits, # bytes)"],
      ["string of # characters at resolution # (# at #): a face letter and one base-# digit per level", "texto de # caracteres na resolução # (# na #): a letra de uma face e um dígito de base # por nível"],
    ),
  },
  { name: { en: "Hierarchy", pt: "Hierarquia" }, of: property("hierarchy", ["# to # to even resolutions, # to # to odd ones", "# para # nas resoluções pares, # para # nas ímpares"], ["# to # at every level", "# para # em todo nível"]) },
];

// ---------------------------------------------------------------- the unit, the cost and the limits

sure(
  value(n("derived/cell-area-of-level-3")) === 1e6 && value(n("derived/cell-area-of-level-9")) === 1 && value(n("derived/cell-area-of-level-13")) === 1e-4,
  "the cells of levels 3, 9 and 13 have 1 km², 1 m² and 1 cm²",
);
export const unit = {
  equal: n("cell-geometry-four-grids/stated/cells-of-1-km2"),
  points: n("cell-geometry-four-grids/stated/points"),
  /** How far the sphere of H3 and S2 is from the ellipsoid, in ppm: at the equator and at the poles. */
  sphere: numbersIn(n("grid-limitations/h3/area/measured~4490-ppm-at-the-equator-to-8914-ppm-at-t"), "# ppm at the equator to # ppm at the poles").map((ppm) => ppm.replace("-", "−")),
};

export const costs = marks as unknown as Record<Class, readonly Mark[]>;
/** The series, the time in seconds, the error in ppm, whether it is at the floor of the reference, and whether it has a pair. */
export type Mark = readonly [number, number, number, boolean, boolean];
export const apart = n("same-size-pairs-summary/stated/largest-difference-of-size");

const [deviation, near, farDeviation, far, compact, farCompact] = numbersIn(
  n("grid-limitations/itacart/shape/measured~angular-deviation-34-deg-within-40-deg-o"),
  "angular deviation #° within #° of the equator, #° beyond #°; compactness # and #",
);
const [finestLevel, finestCell, small, larger] = numbersIn(n("grid-limitations/h3/finest-cell/measured~resolution-15-0-9-m2-no-covering-in-the-"), "resolution #, # m²: no covering in the range for Lot # m#, Lot # m#").filter((_, i) => i !== 3 && i !== 5);
const [slowest] = numbersIn(n("grid-limitations/s2/covering/measured~its-coverer-tests-the-center-of-every-ce"), "its coverer tests the center of every cell of the box: up to # s per covering");
const [leftOut] = numbersIn(n("grid-limitations/rhealpix/polar-faces-above-41-9-deg/measured~26-coverings-left-out-estimated-13-min-t"), "# coverings left out (estimated # min to # h each), Falkland Islands, Faroe Islands without any covering");
sure(n("grid-limitations/itacart/count-from-the-cells-of-the-registry/measured~count-cells-in-rings-refuses-australia-a") === "count_cells_in_rings refuses Australia at every resolution", "the count refuses Australia at every resolution");
sure(n("grid-limitations/s2/area/measured~defined-on-the-sphere-like-h3") === "defined on the sphere, like H3", "the areas of S2 are defined on the sphere, like those of H3");
sure(n("grid-limitations/rhealpix/finest-cell-and-count/measured~no-level-of-1-cm2-no-count-without-listi").endsWith(`cells of area not round (${ninth} at resolution 9)`), "rHEALPix has no level of 1 cm², no count without listing and no round area");
const known = (text: string | undefined) => {
  if (text === undefined) throw new Error("A limit lost one of its numbers");
  return text;
};
export const limits = {
  shape: { deviation: known(deviation), near: known(near), farDeviation: known(farDeviation), far: known(far), compact: known(compact), farCompact: known(farCompact) },
  h3: { level: known(finestLevel), cell: known(finestCell), lots: [known(small), known(larger)] as const },
  slowest: known(slowest),
  leftOut: known(leftOut),
  latitude: n("grid-limitations/rhealpix/polar-faces-above-41-9-deg/where~41-9-deg"),
};

/** Where the sphere of H3 and S2 has the area of the ellipsoid. */
export const sameArea = n("grid-limitations/h3/area/measured~35-3-deg");

// ---------------------------------------------------------------- the method and the sources

const set = "area-comparison-other-grids/set";
export const method = {
  polygons: n(`${set}/polygons`),
  smallest: n(`${set}/smallest-lot`),
  largest: area(n("area-error-finest-level/brazil/geodesic-area-m2")),
  naturalEarth: n(`${set}/natural-earth`),
  step: n(`${set}/densification-step`),
  most: n(`${set}/cells-per-covering`).split(" to ")[1]!,
  placements,
  same: sameArea,
  frozen: n("blocked-experiment/set/frozen-on").slice(0, 10),
  manifests: {
    blocked: manifest("blocked-experiment"),
    area: manifest("area-comparison-other-grids"),
    pairs: manifest("same-size-pairs-times"),
    times: manifest("times-same-cell-size"),
    cells: manifest("cell-geometry-other-grids"),
  },
};
export type Method = typeof method;
