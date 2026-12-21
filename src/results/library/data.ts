/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import sets from "../../generated/sets.json";
import { both, plain, powers, value } from "../../site/format";
import { n, outOf, sure } from "../../site/numbers";
import { manifest } from "../frozen";

// ---------------------------------------------------------------- one circle, three versions, two platforms

const VERSIONS = [
  { id: "1.2.0", key: "1-2-0" },
  { id: "1.2.1", key: "1-2-1" },
  { id: "1.2.2", key: "1-2-2" },
] as const;
const PLATFORMS = ["linux", "windows"] as const;

const exact = n("test-circle-count/stated/exact-count");

const versions = VERSIONS.map(({ id, key }) => {
  const [linux, windows] = PLATFORMS.map((platform) => {
    const at = `test-circle-count/${platform}/${key}` as const;
    return {
      count: n(`${at}/count`),
      off: n(`${at}/count-exact`),
      row: n(`${at}/cut-along-a-row-parts-whole`),
      oblique: n(`${at}/oblique-cut-parts-whole`),
      nudged: n(`${at}/change-after-1-ulp`),
      transcribed: n(`${at}/source`) === "transcribed",
    };
  });
  if (!linux || !windows) throw new Error("The circle was counted on two platforms");
  sure(!linux.transcribed, "the counts on Linux were run for this set");
  sure(linux.row === windows.row && linux.oblique === windows.oblique, "a cut changes the count by the same number on the two platforms");
  return {
    id,
    linux,
    windows,
    yes: {
      same: linux.count === windows.count,
      exact: linux.off === "0" && windows.off === "0",
      cut: linux.row === "0" && linux.oblique === "0",
      nudged: linux.nudged === "0" && windows.nudged === "0",
    },
  };
});
export type Version = (typeof versions)[number];

/** Out of all the items, or out of all the area items. */
const share = (text: string, words: string) => {
  const pattern = both(text, words, "# de #");
  const [some, all] = outOf(pattern.en.split(" ").slice(0, 3).join(" "));
  return { some, all, shown: `${some} of ${all}`, part: value(some) / value(all) };
};
const byVersion = {
  exact: [
    null,
    share(n("count-by-library-version/equal-to-the-exact-half-open-count/1-2-1"), "# of # areal items"),
    share(n("count-by-library-version/equal-to-the-exact-half-open-count/1-2-2"), "# of # areal items"),
  ],
  same: [
    share(n("count-by-library-version/same-count-on-linux-and-windows/1-2-0"), "# of # reference items"),
    share(n("count-by-library-version/same-count-on-linux-and-windows/1-2-1"), "# of # items"),
    share(n("count-by-library-version/same-count-on-linux-and-windows/1-2-2"), "# of # items"),
  ],
} as const;
sure(n("count-by-library-version/equal-to-the-exact-half-open-count/1-2-0") === "Not measured", "the exactness of version 1.2.0 was not measured");
sure(byVersion.exact[2].part === 1 && byVersion.same[2].part === 1, "version 1.2.2 is exact and the same on the two platforms in every item");
sure(byVersion.same[1].shown === byVersion.same[2].shown, "versions 1.2.1 and 1.2.2 are the same on the two platforms in as many items");

const areaItems = byVersion.exact[2].all;

// ---------------------------------------------------------------- the base at 500 m, counted again with the version of the site

const recount = (row: "items-processed" | "blobs-equal-to-those-of-the-base-at-500-m-sha256" | "counts-equal-to-the-catalog-1-2-2" | "counts-equal-to-the-whole-number-reference-areal-items") => {
  const [linux, windows] = [n(`token-recount-1-3-0/${row}/linux`), n(`token-recount-1-3-0/${row}/windows`)];
  const [some, all] = outOf(linux);
  sure(linux === windows && some === all, `the two platforms agree with the base in every item (${row})`);
  return linux;
};
const crossed = (row: "blobs-equal-on-the-two-platforms" | "counts-equal-on-the-two-platforms") => {
  const [some, all] = outOf(n(`token-recount-1-3-0/${row}/linux`));
  sure(some === all, `the two platforms agree with each other in every item (${row})`);
  return `${some} of ${all}`;
};
export const base = {
  processed: recount("items-processed"),
  blobs: recount("blobs-equal-to-those-of-the-base-at-500-m-sha256"),
  catalog: recount("counts-equal-to-the-catalog-1-2-2"),
  reference: recount("counts-equal-to-the-whole-number-reference-areal-items"),
  sameBlobs: crossed("blobs-equal-on-the-two-platforms"),
  sameCounts: crossed("counts-equal-on-the-two-platforms"),
};

const now = n("test-circle-count-1-3-0/linux/cells-library");
sure(
  now === exact && now === n("test-circle-count-1-3-0/windows/cells-library") && now === n("test-circle-count-1-3-0/linux/exact-half-open-count"),
  "version 1.3.0 counts the circle exactly on the two platforms",
);
sure(n("test-circle-count-1-3-0/linux/equal-to-1-2-2") === "yes" && n("test-circle-count-1-3-0/windows/equal-to-1-2-2") === "yes", "version 1.3.0 counts the circle like version 1.2.2");
sure(
  [base.catalog, n("identity-1-2-2-vs-1-3-0/sha256-of-the-blob/equal-in-the-two-versions"), n("identity-1-2-2-vs-1-3-0/count-at-res-13-from-the-blob/equal-in-the-two-versions")].every((text) => text === base.blobs),
  "version 1.3.0 gives the same blobs and the same counts as version 1.2.2",
);
sure(sets.application.itacart === "1.3.0", "the version of the application is 1.3.0");

export const circle = {
  versions,
  exact,
  vertices: n("test-circle-count/stated/vertices"),
  /** In cells of level 13. */
  radius: n("test-circle-count/stated/radius"),
  byVersion,
  areaItems,
  now,
  items: outOf(base.blobs)[1],
  manifests: {
    grid: manifest("grid-conformance-geodesics"),
    versions: manifest("token-count-three-versions"),
    base: manifest("base-500m"),
    again: manifest("reproduction-1-3-0"),
  },
};
export type Circle = typeof circle;

// ---------------------------------------------------------------- what each change of version moved

export const changes = (
  [
    ["1.2.0-1.2.1", "1-2-0-to-1-2-1"],
    ["1.2.1-1.2.2", "1-2-1-to-1-2-2"],
    ["1.2.0-1.2.2", "1-2-0-to-1-2-2"],
  ] as const
).map(([id, row]) => ({
  id,
  changed: n(`count-history/${row}/count-changed`),
  items: n(`count-history/${row}/items`),
  sum: n(`count-history/${row}/sum-of-changes-cells`),
  range: n(`count-history/${row}/smallest-to-largest-change-cells`),
}));

const property = (row: "test-circle-count-minus-exact" | "cut-along-a-row-parts-minus-whole" | "same-count-on-linux-and-windows" | "equal-to-the-exact-half-open-count", ...as: readonly (readonly [string, string])[]) =>
  VERSIONS.map(({ key }, i) => both(n(`count-by-library-version/${row}/${key}`), ...as[i]!));
const onBoth = ["# on both", "# nos dois"] as const;
const areal = ["# of # areal items", "# de # itens de área"] as const;
const ofItems = ["# of # items", "# de # itens"] as const;
export const properties = {
  off: property("test-circle-count-minus-exact", ["# (Linux) / # (Windows)", "# (Linux) / # (Windows)"], onBoth, onBoth),
  cut: property("cut-along-a-row-parts-minus-whole", ["#", "#"], onBoth, onBoth),
  same: property("same-count-on-linux-and-windows", ["# of # reference items", "# de # itens de referência"], ofItems, ofItems),
  exact: property("equal-to-the-exact-half-open-count", ["Not measured", "Não medido"], areal, areal),
};

// ---------------------------------------------------------------- the conformance record of the library

const kept = n("requirement-17-self-assessment/stated/requirements-with-the-same-status");
const justified = n("requirement-17-self-assessment/stated/requirements-with-the-same-justification");
sure(value(kept) - value(justified) === 1, "the justification of one requirement changed, and only that one");

const claim = <Row extends "15/sequence-of-levels" | "24/finest-level" | "28/theoretical-average-cell-area-res-1" | "28-29/ordinary-cells-parallelograms-meridian-triangles-res-1" | "28-29/polar-caps-res-1" | "28-29/antemeridian-trapezoids-res-1">(
  id: string,
  requirement: string,
  row: Row,
  name: readonly [string, string],
  declared: readonly [string, string],
  measured: readonly [string, string],
  agrees: readonly [string, string] = ["yes", "sim"],
) => {
  const at = `conformance-declared-vs-measured/${row}` as const;
  return {
    id,
    requirement,
    name: both(n(`${at}/claim`), ...name),
    declared: both(n(`${at}/declared`), ...declared),
    measured: both(n(`${at}/measured`), ...measured),
    agrees: both(n(`${at}/agrees`), ...agrees),
  };
};
const RECORD = "conformance-declared-vs-measured/all/record-of-the-installed-itacart";
sure(n(`${RECORD}/agrees`) === "same record", "the record of the installed library is the one that was declared");

export const claims = [
  claim("levels", "15", "15/sequence-of-levels", ["sequence of levels", "sequência de níveis"], ["fourteen levels, # km to # cm", "catorze níveis, de # km a # cm"], ["nominal side # km at Res # and # cm at Res #; measured Res # to #", "lado nominal de # km no nível # e de # cm no nível #; medidos os níveis # a #"]),
  claim("finest", "24", "24/finest-level", ["finest level", "nível mais fino"], ["the sequence stops at resolution #; a finer level is refused", "a sequência para no nível #; um nível mais fino é recusado"], ["geo_to_cell(#, #, #): refused (ResolutionError)", "geo_to_cell(#, #, #): recusado (ResolutionError)"]),
  claim("average", "28", "28/theoretical-average-cell-area-res-1", ["theoretical average cell area, Res #", "área média teórica das células, nível #"], ["# m# over # cells", "# m² em #3 células"], ["# m# (WGS# surface # m# over the same cells)", "# m² (superfície do WGS84 de #4 m² pelas mesmas células)"]),
  claim("ordinary", "28, 29", "28-29/ordinary-cells-parallelograms-meridian-triangles-res-1", ["ordinary cells (parallelograms, meridian triangles), Res #", "células comuns (paralelogramos, triângulos do meridiano), nível #"], ["# of the theoretical average", "# da média teórica"], ["# to # (# cells; GeographicLib # to #)", "# a # (# células; GeographicLib: # a #)"]),
  claim("polar", "28, 29", "28-29/polar-caps-res-1", ["polar caps, Res #", "calotas polares, nível #"], ["#", "#"], ["# (# cells)", "# (# células)"]),
  claim("trapezoids", "28, 29", "28-29/antemeridian-trapezoids-res-1", ["antemeridian trapezoids, Res #", "trapézios do antimeridiano, nível #"], ["# to # (# cells)", "# a # (# células)"], ["# to # (# sampled)", "# a # (# na amostra)"], ["yes (inside the range)", "sim (dentro do intervalo)"]),
].map((item) => ({ ...item, declared: units(item.declared), measured: units(item.measured) }));

export const record = {
  declared: both(n(`${RECORD}/declared`), "frozen record (itacart #), sha# #...", "registro congelado (itacart #), sha256 #3..."),
  kept,
  justified,
};
export const conformance = both(n("grid-conformance-geodesics/set/declared-conformance"), "Core conformant; EA/ERS not; # requirements conformant and # not", "Core conforme; EA/ERS não; # requisitos conformes e # não");

/** Square meters and powers of ten as they are written on paper. */
function units(text: { en: string; pt: string }) {
  const write = (words: string) => words.replace(/\bm2\b/g, "m²").replace(/(\d+[.,]\d+)e\+?(-?\d+)/g, (_, mantissa: string, power: string) => powers(`${mantissa}e${power}`));
  return { en: write(text.en), pt: write(text.pt) };
}

// ---------------------------------------------------------------- the geodesics

const PAIRS = ["short", "long", "high-latitude", "antimeridian", "near-antipodal"] as const;
export const pairs = PAIRS.map((id) => {
  const at = `geodesic-accuracy/${id}` as const;
  const [from, to] = n(`${at}/distance-m`).split(" to ").map(plain);
  if (from === undefined || to === undefined) throw new Error("The distances go from one to another");
  return { id, count: n(`${at}/count`), from, to, converged: n(`${at}/inverse-converged`), error: n(`${at}/inverse-max-distance-error-m`) };
});
export type Pairs = (typeof PAIRS)[number];

/** The longest line, in kilometers: the same digits, with the point three places before. */
const [longest, power] = (n("geodesic-accuracy/long/distance-m").split(" to ")[1] ?? "").split("e");
export const lines = { error: powers(n("geodesic-accuracy/long/inverse-max-distance-error-m")), km: plain(`${longest}e${Number(power) - 3}`) };
export const densified = { segments: n("grid-conformance-geodesics/set/segments-densified"), offset: n("grid-conformance-geodesics/set/offset-of-the-densified-points") };

// ---------------------------------------------------------------- the time

export const times = (["sbmt", "sbgr"] as const).map((row) => ({
  id: row.toUpperCase(),
  count: n(`count-times/${row}/count-from-the-blob`),
  rest: n(`count-times/${row}/pipeline-without-the-count`),
  perimeter: n(`count-times/${row}/perimeter-km`),
}));
export type Time = (typeof times)[number];
export const timed = { version: n("count-times/stated/version"), platform: n("count-times/stated/platform") };
