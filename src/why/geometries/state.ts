/** What the page shows, for its figure and its section: the data model, the level and whether the figure is at a vertex. */
import rebuilt from "../../generated/example/cell-indexed-vertices.json";
import { useChoice, useWhole } from "../../kit/state";

export type Model = "coordinates" | "vertices" | "coverage";
export const useModel = () => useChoice<Model>("model", ["coordinates", "vertices", "coverage"], "vertices");
export const useLevel = () => useWhole("level", rebuilt[0]!.level, rebuilt[rebuilt.length - 1]!.level, 7);
export const useMap = () => useChoice<"polygon" | "vertex">("map", ["polygon", "vertex"], "polygon");
