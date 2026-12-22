/** The choices of a spelling of the polygon: where its ring starts, which way it runs, the format, the writer of the format. */
import { useChoice } from "../../kit/state";
import type { Vertex } from "../Vertices";

export const DIRECTIONS = ["counterclockwise", "clockwise"] as const;
export type Direction = (typeof DIRECTIONS)[number];
export const FORMATS = ["geojson", "wkt", "wkb"] as const;
export type Format = (typeof FORMATS)[number];
/** Each format has two usual writers: compact or spaced text, and the two byte orders of WKB. */
export const WRITERS = ["first", "second"] as const;
export type Writer = (typeof WRITERS)[number];
const VERTICES = ["V1", "V2", "V3", "V4", "V5", "V6", "V7"] as const satisfies readonly Vertex[];

export const useStart = () => useChoice<Vertex>("start", VERTICES, "V1");
