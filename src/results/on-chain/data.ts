/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import { value } from "../../site/format";
import { n, outOf, sure } from "../../site/numbers";
import sets from "../../generated/sets.json";

/** The versions with which the base was written, and with which it was read again. */
const written = sets.sets.find(({ set }) => set === "base-500m")!.versions.itacart;
const { itacart } = sets.application;

// ---------------------------------------------------------------- the figure: one contour against the limits of a block

const LIMITS = ["8000000", "15000000", "30000000", "32000000-fuji", "80000000"] as const;

export const limits = LIMITS.map((row) => {
  const gas = Number.parseInt(row, 10);
  const million = String(gas / 1e6);
  return {
    id: million,
    name: `${million} M`,
    gas,
    observed: row === "32000000-fuji",
    fit: n(`block-gas-limits/${row}/land-parcels-that-fit`),
    withMargin: n(`block-gas-limits/${row}/with-a-margin-of-25-pct`),
    vertices: n(`block-gas-limits/${row}/largest-contour-vertices`),
    byBytes: n(`block-gas-limits/${row}/what-binds`) === "bytes",
  };
});
export type Limit = (typeof limits)[number];

export const observed = limits.find((limit) => limit.observed)!;
export const [parcels] = outOf(observed.fit);
sure(parcels === outOf(observed.fit)[1], "every land-parcel record fits in one transaction under the limit read on Fuji");
sure(n("derived/fuji-block-gas-limit") === observed.gas.toLocaleString("en-US"), "the limit read on Fuji is the one of the figure");

const LADDER = ["2000", "3000", "4000", "5000", "6000", "6250", "6500", "7000", "7500", "8000", "8192", "8500"] as const;

export const ladder = LADDER.map((row) => ({
  vertices: Number(row),
  gas: value(n(`vertex-ladder/${row}/gas`)),
  staged: n(`vertex-ladder/${row}/registration`) !== "one transaction",
}));

export const network = {
  readOn: n("fuji-block-gas-limit/stated/read-on"),
  blocks: n("derived/fuji-blocks-read"),
  gas: n("derived/fuji-block-gas-limit"),
  bytes: n("block-gas-limits/stated/size-limit-of-one-transaction"),
};

// ---------------------------------------------------------------- in stages

const CONTOURS = ["6000", "7000", "8000", "8192", "16384"] as const;

export const staged = CONTOURS.map((row) => {
  const at = `staged-registration/synthetic-contour-${row}-vertices` as const;
  return {
    id: row,
    vertices: n(`${at}/vertices`),
    bytes: n(`${at}/bytes`),
    /** Whether the same contour would fit in one transaction, and if not, why. */
    whole: n(`${at}/in-one-transaction`),
    transactions: n(`${at}/transactions`),
    gas: n(`${at}/gas-total`),
    increase: n(`${at}/increase`),
  };
});

const STAGES = {
  "7000": ["opening", "part-0", "part-1", "part-2", "closing"],
  "16384": ["opening", "part-0", "part-1", "part-2", "part-3", "part-4", "closing"],
} as const;

export const stagedOnFuji = [
  { vertices: n("staged-registration/synthetic-contour-7000-vertices/vertices"), transactions: String(STAGES["7000"].length) },
  { vertices: n("staged-registration/synthetic-contour-16384-vertices/vertices"), transactions: String(STAGES["16384"].length) },
];
sure(
  [
    ...STAGES["7000"].map((stage) => n(`fuji-staged-registrations/synthetic-contour-7000-vertices/${stage}/of-a-block`)),
    ...STAGES["16384"].map((stage) => n(`fuji-staged-registrations/synthetic-contour-16384-vertices/${stage}/of-a-block`)),
  ].every((share) => value(share) <= 50),
  "each stage took at most half of a block",
);

// ---------------------------------------------------------------- the model of the gas

const MODELS = ["fixed-bytes-vertices", "the-same-and-the-storage-path", "fixed-vertices", "fixed-bytes"] as const;

export const models = MODELS.map((row) => ({
  id: row,
  fixed: n(`gas-models/all/${row}/fixed-part`),
  perByte: n(`gas-models/all/${row}/per-byte`),
  perVertex: n(`gas-models/all/${row}/per-vertex`),
  r2: n(`gas-models/all/${row}/r2`),
  error: n(`gas-models/all/${row}/mean-relative-error`),
}));
export const modeled = n("gas-models/all/fixed-bytes-vertices/n");

// ---------------------------------------------------------------- the parts of the gas

const PARTS = ["validation", "writing-of-the-blob", "other", "intrinsic-and-calldata", "log"] as const;
const BY_SIZE = ["under-256-b", "256-1023-b", "1024-4095-b", "from-4096-b"] as const;
const BY_PATH = ["inline-storage", "sstore2"] as const;

const group = (row: (typeof BY_SIZE)[number] | (typeof BY_PATH)[number]) => ({
  id: row,
  registrations: n(`gas-by-part/${row}/n`),
  gas: n(`gas-by-part/${row}/median-gas`),
  shares: PARTS.map((part) => n(`gas-by-part/${row}/${part}`)),
  validation: n(`gas-by-part/${row}/validation-median`),
  writing: n(`gas-by-part/${row}/writing-median`),
});
export const bySize = BY_SIZE.map(group);
export const byPath = BY_PATH.map(group);
export type Group = (typeof bySize)[number];

// ---------------------------------------------------------------- where the bytes are written

/** The sizes of the drawing: the ones around the change of path. */
const SIZES = ["32", "48", "64", "72", "80", "88", "95", "96", "104", "112", "128", "160", "192", "256"] as const;
const LARGER = ["384", "512", "1024", "2048", "4096"] as const;

export const storage = {
  sizes: SIZES.map((row) => ({ id: row, inline: n(`storage-path/${row}/inline`), sstore2: n(`storage-path/${row}/sstore2`), cheaper: n(`storage-path/${row}/cheaper`) })),
  /** The size from which the contract uses SSTORE2. */
  change: n("catalog-registrations/stated/storage-switch"),
};
const last = storage.sizes.findLastIndex(({ cheaper }) => cheaper !== "SSTORE2");
/** The first size from which SSTORE2 always costs less. */
export const crossing = storage.sizes[last + 1]!.id;
sure(LARGER.every((row) => n(`storage-path/${row}/cheaper`) === "SSTORE2"), "SSTORE2 costs less at every size measured above the ones drawn");

// ---------------------------------------------------------------- heights

const HEIGHTS = [
  "infrastructure/base-and-height/synthetic",
  "infrastructure/single/declared",
  "infrastructure/vector/synthetic",
  "zoning/single/declared",
  "zoning/single/synthetic",
  "zoning/vector/declared",
  "zoning/vector/synthetic",
] as const;

export const heights = HEIGHTS.map((row) => {
  const [category, form, values] = row.split("/") as ["infrastructure" | "zoning", "single" | "vector" | "base-and-height", "declared" | "synthetic"];
  return { category, form, values, additional: n(`vertical-data-gas/${row}/additional`) };
});

// ---------------------------------------------------------------- the whole base, on a local chain

const CATEGORIES = ["property", "zoning", "infrastructure"] as const;
const CHECKS = [
  "duplicate-registration-refused",
  "same-blob-other-type-and-subtype-another-recordid",
  "cross-quadrant-blob-registered-35-b-commitment-refused",
  "catalog-items-with-the-same-blob-type-subtype-as-an-earlier-one-refused",
  "read-back-of-the-430-registrations-without-divergence",
  "polygonregistered-events-one-per-record-blob-and-tokenid-equal",
  "runtime-code-of-the-deployed-contracts-equals-the-artifacts",
] as const;
const passed = CHECKS.filter((row) => n(`registration-checks/${row}/passed`) === "yes");

export const base = {
  registered: n("catalog-registrations/stated/registered"),
  items: n("catalog-registrations/stated/items"),
  refused: n("catalog-registrations/stated/refused"),
  checks: `${passed.length} of ${CHECKS.length}`,
  categories: CATEGORIES.map((row) => ({
    id: row,
    records: n(`catalog-registrations/${row}/records`),
    inline: n(`catalog-registrations/${row}/inline-storage`),
    sstore2: n(`catalog-registrations/${row}/sstore2`),
    gas: n(`catalog-registrations/${row}/median-gas`),
  })),
};

// ---------------------------------------------------------------- the public base, on Fuji

const REGISTERED = [
  "land-parcels",
  "administrative-zoning",
  "aerodrome-plans-zoning",
  "aerodrome-plans-surfaces",
  "synthetic-property",
  "synthetic-infrastructure",
  "aerodrome-plans-with-vertical-data",
  "synthetic-with-vertical-data",
  "synthetic-in-stages",
] as const;
const AUDIT = [
  "records-read-from-the-network",
  "geometryhash-equal-to-the-event",
  "recordid-equal-to-the-one-recomputed",
  "declared-tokens-equal-to-the-count-from-the-blob",
  "hash-of-the-vertical-data-equal",
  "passed",
  "equal-to-the-audit-of-1-2-2",
] as const;
const FRACTIONATED = ["sbmt", "sbgr", "synthetic-8-vertices", "synthetic-100-m-of-perimeter"] as const;

export const fuji = {
  sets: REGISTERED.map((row) => ({ id: row, registered: n(`fuji-registered-sets/${row}/registered`) })),
  audit: AUDIT.map((row) => ({ id: row, windows: n(`fuji-audit-1-3-0/${row}/windows`), linux: n(`fuji-audit-1-3-0/${row}/linux`) })),
  passed: n("fuji-audit-1-3-0/passed/windows"),
  replayed: `${n("derived/fuji-transactions-of-equal-gas")} of ${n("derived/fuji-transactions")}`,
  threshold: n("fuji-audit/threshold-in-the-header-equal-to-the-one-of-the-registry/linux-from-the-same-bytes"),
  fractionated: FRACTIONATED.map((row) => ({ id: row, tokens: n(`fuji-fractionation/${row}/tokens-minted`) })),
  versions: { written, read: itacart },
};
sure(
  FRACTIONATED.every((row) => n(`fuji-fractionation/${row}/count-conserved`) === "yes" && n(`fuji-fractionation/${row}/one-more-token`).startsWith("refused") && n(`fuji-fractionation/${row}/transfer-of-the-title`).startsWith("refused")),
  "the four fractionations conserve the count and refuse one more token and the transfer of the title",
);
