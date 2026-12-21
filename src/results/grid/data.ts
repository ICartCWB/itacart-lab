/** The numbers of the page, read in the build. Each piece of the page receives only its own. */
import { value } from "../../site/format";
import { n, sure } from "../../site/numbers";
import type { Both } from "../../site/pages";
import { manifest } from "../frozen";

// ---------------------------------------------------------------- the reach of the finest cell over the globe

export interface Place {
  id: string;
  /** Its name on a button, and its whole name. */
  name: Both;
  full: Both;
  lon: number;
  lat: number;
  /** The base angle of the cell and its reach. */
  angle: string;
  reach: string;
  /** For a point measured in two ways, the difference between them, in meters. */
  apart?: string;
}

const point = (id: string, row: "sao-paulo-praca-da-se" | "greenwich-royal-observatory" | "equator-at-47-w" | "100-w-35-s" | "160-w-80-s", name: Both, full: Both): Place => {
  const at = `cell-reference-points/${row}` as const;
  sure(n(`${at}/angle-at-res-13-deg`) === n(`${at}/relation-deg`), "the base angle follows the relation at the reference points");
  return {
    id,
    name,
    full,
    lon: Number(n(`${at}/lon-deg`)),
    lat: Number(n(`${at}/lat-deg`)),
    angle: n(`${at}/angle-at-res-13-deg`),
    reach: n(`${at}/reach-at-res-13-cm`),
    apart: n(`${at}/independent-library-at-res-13-m`),
  };
};
const same = (name: string): Both => ({ en: name, pt: name });

const [edgeLon, edgeLat] = [n("cell-shape-extremes/reach-cm/max/lon-deg"), n("cell-shape-extremes/reach-cm/max/lat-deg")];
sure(n("cell-shape-extremes/reach-cm/max/found-in") === "Chukotka extension edge", "the largest reach is at the edge of the Chukotka extension");

const places: readonly Place[] = [
  point("sao-paulo", "sao-paulo-praca-da-se", same("São Paulo"), same("São Paulo (Praça da Sé)")),
  point("greenwich", "greenwich-royal-observatory", same("Greenwich"), { en: "Greenwich (Royal Observatory)", pt: "Greenwich (Observatório Real)" }),
  point("equator", "equator-at-47-w", { en: "Equator, 47° W", pt: "Equador, 47° W" }, { en: "Equator at 47° W", pt: "Equador a 47° W" }),
  point("100w-35s", "100-w-35-s", same("100° W, 35° S"), same("100° W, 35° S")),
  point("160w-80s", "160-w-80-s", same("160° W, 80° S"), same("160° W, 80° S")),
  {
    id: "chukotka",
    name: { en: "Chukotka extension", pt: "Extensão de Chukotka" },
    full: { en: `Chukotka extension edge (${edgeLon}° E, ${edgeLat}° N)`, pt: `Borda da extensão de Chukotka (${edgeLon.replace(".", ",")}° E, ${edgeLat.replace(".", ",")}° N)` },
    lon: Number(edgeLon) - 360, // the extension goes beyond the antimeridian
    lat: Number(edgeLat),
    angle: n("cell-shape-extremes/base-angle-deg/max/value"),
    reach: n("cell-shape-extremes/reach-cm/max/value"),
  },
];

const range = n("grid-conformance-geodesics/set/reach-of-the-level-13-cell");
const [shortest, farthest] = range.replace(" cm", "").split(" to ");
if (!shortest || !farthest) throw new Error(`“${range}” is not a range`);

export const reach = { places, shortest, farthest, manifest: manifest("grid-conformance-geodesics") };
export type Reach = typeof reach;

// ---------------------------------------------------------------- the area and the angle, level by level

const LEVELS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"] as const;

export const areas = LEVELS.map((level) => {
  const at = `cell-area-by-level/${level}` as const;
  return {
    level,
    side: n(`${at}/nominal-side`),
    library: n(`${at}/effective-nominal-1-package`),
    geographicLib: n(`${at}/geographiclib-max-rel-deviation`),
    lambert: n(`${at}/laea-max-rel-deviation`),
  };
});
export type Area = (typeof areas)[number];
sure(areas.every(({ library }) => library === "0"), "the area that the library gives is the nominal one at every level");

export const angles = LEVELS.map((level) => {
  const at = `cell-angle-relation/${level}` as const;
  return {
    level,
    side: n(`${at}/nominal-side`),
    absolute: n(`${at}/max-angle-relation-deg`),
    signed: n(`${at}/signed-form-where-lon-sin-lat-under-0-max-deg`),
  };
});
export type Angle = (typeof angles)[number];
sure(value(angles[0]!.absolute) < 1 && angles.every(({ signed }) => value(signed) > 90), "the relation holds with the absolute value, and not with the sign");

export const borders = { trapezoids: n("grid-conformance-geodesics/set/area-of-the-antimeridian-trapezoids"), polar: n("grid-conformance-geodesics/set/area-of-the-polar-cells") };
