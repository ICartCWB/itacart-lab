/** The names that the pages give to the sets of geometries. */
import type { Lang } from "../site/pages";

const names = {
  "land-parcels": ["Land parcels", "Terrenos"],
  "administrative-zoning": ["Administrative zoning", "Zoneamento administrativo"],
  "plan-surfaces": ["Plan surfaces", "Superfícies de planos"],
  synthetic: ["Synthetic", "Sintéticos"],
  circles: ["Circles", "Círculos"],
  "real-data": ["Real data", "Dados reais"],
} as const;

export type SetName = keyof typeof names;
export const setName = (set: SetName, lang: Lang): string => names[set][lang === "pt" ? 1 : 0];
