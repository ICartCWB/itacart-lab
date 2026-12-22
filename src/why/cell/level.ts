/** The level that the page shows: one choice for the figure and for its sections, from the base cell to the finest one. */
import example from "../../generated/example/inside-a-cell.json";
import { useWhole } from "../../kit/state";

export const useLevel = () => useWhole("level", 1, example.levels.length, example.levels.length);
