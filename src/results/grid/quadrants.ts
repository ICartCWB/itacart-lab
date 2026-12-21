/** Where the grid turns: Greenwich, the equator, and the two extensions that keep a country on one side of the antimeridian. */
import type { Both } from "../../site/pages";

interface Zone {
  name: Both;
  west: number;
  east: number;
  south: number;
  north: number;
}

export const ZONES: readonly Zone[] = [
  { name: { en: "Chukotka extension", pt: "Extensão de Chukotka" }, west: -180, east: -169.5, south: 64, north: 72 },
  { name: { en: "Fiji extension", pt: "Extensão de Fiji" }, west: -180, east: -178, south: -21.5, north: -15.5 },
];

export const zoneOf = (lon: number, lat: number): Zone | undefined => ZONES.find(({ west, east, south, north }) => lon >= west && lon <= east && lat >= south && lat <= north);

/** The cells lean to one side in the northwest: they are mirrored in the eastern quadrants, where the extensions belong, and in the southern ones. */
export const mirrored = (lon: number, lat: number) => ({ across: lon >= 0 || zoneOf(lon, lat) !== undefined, down: lat < 0 });
