/** The numbers of the page, read in the build: the frozen sets, the versions that made them and the contracts. */
import sets from "../../generated/sets.json";
import { n, sure, type NumberKey } from "../../site/numbers";
import type { Both } from "../../site/pages";

type SetId = "grid-conformance-geodesics" | "token-count-three-versions" | "base-500m" | "reproduction-1-3-0" | "cell-geometry-other-grids" | "area-comparison-other-grids" | "same-size-pairs-times" | "blocked-experiment" | "times-same-cell-size";

const names: Record<SetId, string> = {
  "grid-conformance-geodesics": "Grade, conformidade e geodésicas",
  "token-count-three-versions": "Contagem de tokens em três versões da biblioteca",
  "base-500m": "Base a 500 m: contagens, representação binária e registro",
  "reproduction-1-3-0": "Reprodução com a versão 1.3.0",
  "cell-geometry-other-grids": "Geometria das células ao lado de outras grades",
  "area-comparison-other-grids": "Comparação de área com outras grades",
  "same-size-pairs-times": "Pares de tamanho de célula parecido, para os tempos",
  "blocked-experiment": "Experimento em blocos no mesmo tamanho de célula",
  "times-same-cell-size": "Tempos no mesmo tamanho de célula",
};

/** The number of each page of the results, by its id: 0 is the opening. */
const NUMBERS: Record<string, number> = { results: 0, "results/grid": 1, "results/library": 2, "results/other-grids": 3, "results/binary": 4, "results/grid-contribution": 5, "results/on-chain": 6 };

/** Which pages read a set, such as “opening, home, 02 and 04 to 06”. */
function readBy(pages: readonly string[]): Both {
  const numbers = pages.map((page) => NUMBERS[page]!).filter((number) => number > 0);
  const runs: number[][] = [];
  for (const number of numbers) {
    const run = runs.at(-1);
    if (run && run.at(-1) === number - 1) run.push(number);
    else runs.push([number]);
  }
  const two = (number: number) => `0${number}`;
  const list = (opening: string, home: string, to: string, and: string) => {
    const items = [...(pages.includes("results") ? [opening] : []), ...(pages.includes("home") ? [home] : []), ...runs.flatMap((run) => (run.length > 2 ? [`${two(run[0]!)}${to}${two(run.at(-1)!)}`] : run.map(two)))];
    return items.length > 1 ? `${items.slice(0, -1).join(", ")}${and}${items.at(-1)}` : items.join("");
  };
  return { en: list("opening", "home", " to ", " and "), pt: list("abertura", "início", " a ", " e ") };
}

export const frozen = sets.sets.map((entry) => {
  const id = entry.set as SetId;
  sure(entry.pages.length > 0, `a page of the results reads the set ${id}`);
  return { id, name: { en: entry.title, pt: names[id] }, pages: readBy(entry.pages), on: entry.frozen_on.slice(0, 10), files: String(entry.files), manifest: entry.manifest_sha256 };
});
sure(frozen.length === 9 && frozen.every(({ name }) => name.pt), "there are nine frozen sets");
export const nameOf = (id: SetId): Both => frozen.find((entry) => entry.id === id)!.name;

/** The version of a program in a set, such as version("base-500m", "geos"). */
export const version = (set: SetId, program: string): string => n(`${set}/set/versions-${program}` as NumberKey);
export const application = sets.application;

export const again = {
  // The grid, the conformance record and the geodesics were produced with an earlier version, and run again.
  first: { with: n("derived/version-of-the-rerun"), equal: n("derived/results-equal-in-1-2-2") },
  now: `${n("rerun-1-3-0/grid-self-assessment-and-geodesy/equal-sha256")} of ${n("rerun-1-3-0/grid-self-assessment-and-geodesy/files")}`,
};
export const finestOfHealpix = n("area-comparison-other-grids/set/finest-rhealpix-resolution");
export const placements = n("blocked-error-summary/stated/placements");
export const naturalEarth = n("area-comparison-other-grids/set/natural-earth");

export const contracts = (
  [
    ["CadastralRegistry", "cadastralregistry"],
    ["PropertyToken", "propertytoken"],
    ["CadastralAdmissibility", "cadastraladmissibility"],
  ] as const
).map(([name, row]) => ({
  name,
  address: n(`fuji-deployment/${row}/address`),
  transaction: n(`fuji-deployment/${row}/transaction-tx-hash`),
  block: n(`fuji-deployment/${row}/block`),
}));
sure(n("fuji-deployment/stated/code-check") === "The code read from the network is the one of the compiled artifacts.", "the code on the network is the one of the compiled artifacts");
export const fuji = { chain: n("fuji-deployment/stated/chain-id"), readOn: n("fuji-block-gas-limit/stated/read-on"), limit: n("derived/fuji-block-gas-limit"), blocks: n("derived/fuji-blocks-read") };

export const records = (
  [
    ["land-parcels", { en: "Land parcels", pt: "Terrenos" }],
    ["administrative-zoning", { en: "Administrative zoning", pt: "Zoneamento administrativo" }],
    ["aerodrome-plans-zoning", { en: "Aerodrome plans, zoning", pt: "Planos de aeródromos, zoneamento" }],
    ["aerodrome-plans-surfaces", { en: "Aerodrome plans, surfaces", pt: "Planos de aeródromos, superfícies" }],
    ["synthetic-property", { en: "Synthetic, property", pt: "Sintéticos, imóveis" }],
    ["synthetic-infrastructure", { en: "Synthetic, infrastructure", pt: "Sintéticos, infraestrutura" }],
    ["aerodrome-plans-with-vertical-data", { en: "Aerodrome plans, with vertical data", pt: "Planos de aeródromos, com dados verticais" }],
    ["synthetic-with-vertical-data", { en: "Synthetic, with vertical data", pt: "Sintéticos, com dados verticais" }],
    ["synthetic-in-stages", { en: "Synthetic, in stages", pt: "Sintéticos, em etapas" }],
    ["total", { en: "Total", pt: "Total" }],
  ] as const
).map(([row, name]) => ({
  name,
  registered: n(`fuji-registered-sets/${row}/registered`),
  refused: n(`fuji-registered-sets/${row}/repetitions-refused`),
  bytes: n(`fuji-registered-sets/${row}/bytes`),
  gas: n(`fuji-registered-sets/${row}/median-gas`),
}));
