/** The numbers of the results that the page tells, read in the build. The rest of the page is the example, which its generator computes. */
import { manifest } from "../../results/frozen";
import { n } from "../../site/numbers";

export const size = {
  fixed: n("size-law/per-delta-law-spacing-measured-in-the-grid/a-bits~8-89"),
  doubling: n("size-law/per-delta-law-spacing-measured-in-the-grid/b-bits-per-doubling-of-d~2-184"),
  error: n("size-prediction-error/grid-spacing-calibrated-synthetic/real-data-all/mape"),
  polygons: n("size-prediction-error/grid-spacing-calibrated-synthetic/real-data-all/n"),
  manifest: manifest("base-500m"),
};
export type Size = typeof size;
