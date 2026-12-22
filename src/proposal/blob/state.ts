/** What the reader chooses in the figure: a vertex of the ring, and how the vertices are written. */
import { useChoice } from "../../kit/state";

/** In canonical order. */
export const VERTICES = ["V2", "V3", "V4", "V5", "V6", "V7", "V1"] as const;
export type Vertex = (typeof VERTICES)[number];
export const useVertex = () => useChoice<Vertex>("vertex", VERTICES, "V2");

export const WAYS = ["prefix", "full"] as const;
export type Way = (typeof WAYS)[number];
export const useWay = () => useChoice<Way>("written", WAYS, "prefix");
