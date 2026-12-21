/** The polygons of the comparison, from the largest, and their classes. The names are those of the tables, which come from Natural Earth. */
import type { Both } from "../../site/pages";

export const CLASSES = {
  "large-countries": { en: "Large countries", pt: "Países grandes" },
  "medium-countries": { en: "Medium countries", pt: "Países médios" },
  "small-countries": { en: "Small countries", pt: "Países pequenos" },
  "microstates-and-islands": { en: "Microstates and islands", pt: "Microestados e ilhas" },
  lots: { en: "Lots", pt: "Lotes" },
} satisfies Record<string, Both>;
export type Class = keyof typeof CLASSES;
export const CLASS_IDS = Object.keys(CLASSES) as Class[];

/** The short name of a class, on a button. */
export const chip = (id: Class): Both => (id === "microstates-and-islands" ? { en: "Microstates, islands", pt: "Microestados, ilhas" } : CLASSES[id]);

const lot = (size: string, unit: string): Both => ({ en: `Lot ${size} ${unit}`, pt: `Lote de ${size.replace(/[.,]/g, (mark) => (mark === "," ? "." : ","))} ${unit}` });

export const POLYGONS = {
  brazil: ["large-countries", { en: "Brazil", pt: "Brasil" }],
  india: ["large-countries", { en: "India", pt: "Índia" }],
  argentina: ["large-countries", { en: "Argentina", pt: "Argentina" }],
  kazakhstan: ["large-countries", { en: "Kazakhstan", pt: "Cazaquistão" }],
  "south-africa": ["large-countries", { en: "South Africa", pt: "África do Sul" }],
  france: ["medium-countries", { en: "France", pt: "França" }],
  ukraine: ["medium-countries", { en: "Ukraine", pt: "Ucrânia" }],
  madagascar: ["medium-countries", { en: "Madagascar", pt: "Madagascar" }],
  sweden: ["medium-countries", { en: "Sweden", pt: "Suécia" }],
  kenya: ["medium-countries", { en: "Kenya", pt: "Quênia" }],
  uruguay: ["medium-countries", { en: "Uruguay", pt: "Uruguai" }],
  "sri-lanka": ["small-countries", { en: "Sri Lanka", pt: "Sri Lanka" }],
  jamaica: ["small-countries", { en: "Jamaica", pt: "Jamaica" }],
  austria: ["small-countries", { en: "Austria", pt: "Áustria" }],
  estonia: ["small-countries", { en: "Estonia", pt: "Estônia" }],
  "faroe-islands": ["small-countries", { en: "Faroe Islands", pt: "Ilhas Faroé" }],
  lesotho: ["small-countries", { en: "Lesotho", pt: "Lesoto" }],
  "falkland-islands": ["small-countries", { en: "Falkland Islands", pt: "Ilhas Malvinas (Falkland)" }],
  singapore: ["microstates-and-islands", { en: "Singapore", pt: "Singapura" }],
  malta: ["microstates-and-islands", { en: "Malta", pt: "Malta" }],
  monaco: ["microstates-and-islands", { en: "Monaco", pt: "Mônaco" }],
  "isle-of-man": ["microstates-and-islands", { en: "Isle of Man", pt: "Ilha de Man" }],
  nauru: ["microstates-and-islands", { en: "Nauru", pt: "Nauru" }],
  "norfolk-island": ["microstates-and-islands", { en: "Norfolk Island", pt: "Ilha Norfolk" }],
  "heard-island-and-mcdonald-islands": ["microstates-and-islands", { en: "Heard Island and McDonald Islands", pt: "Ilha Heard e Ilhas McDonald" }],
  "lot-12-m2": ["lots", lot("12", "m²")],
  "lot-1200-m2": ["lots", lot("1,200", "m²")],
  "lot-1-2-ha": ["lots", lot("1.2", "ha")],
  "lot-12-ha": ["lots", lot("12", "ha")],
  "lot-0-9-km2": ["lots", lot("0.9", "km²")],
} satisfies Record<string, readonly [Class, Both]>;
export type Polygon = keyof typeof POLYGONS;
export const POLYGON_IDS = Object.keys(POLYGONS) as Polygon[];
export const classOf = (id: Polygon): Class => POLYGONS[id][0];
export const nameOf = (id: Polygon): Both => POLYGONS[id][1];

/** The other three grids, in the order of the tables. */
export const GRIDS = { h3: "H3", s2: "S2", rhealpix: "rHEALPix" } as const;
export type Grid = keyof typeof GRIDS;
export const GRID_IDS = Object.keys(GRIDS) as Grid[];
