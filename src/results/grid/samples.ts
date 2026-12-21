/**
 * The samples of the map, one of every two bins of one degree in each direction. They come in a compact writing, made in the build from the
 * public table (reach_map, in datagen/build.py), and only when a reader first asks for a place.
 */
const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export interface Sample {
  lon: number;
  lat: number;
  angle: string;
  reach: string;
  trapezoid: boolean;
}

let all: ReturnType<typeof load> | undefined;
export const samples = () => (all ??= load());
export type Samples = Awaited<ReturnType<typeof load>>;

async function load() {
  const { west, south, step, columns, rows, samples: text, trapezoids } = (await import("../../generated/reach-map.json")).default;

  // Each number has five bits in each character, the sign in its first bit, and the sixth bit of a character says that more comes.
  const numbers: number[] = [];
  let [number, shift] = [0, 0];
  for (const digit of text) {
    const bits = DIGITS.indexOf(digit);
    number |= (bits & 31) << shift;
    shift += 5;
    if (bits & 32) continue;
    numbers.push(number & 1 ? -((number + 1) >> 1) : number >> 1);
    [number, shift] = [0, 0];
  }
  // Each one is the difference from the cell before it in its row: first the reach, in 0.0001 cm, then the angle, in 0.01 degree.
  for (let i = 0; i < numbers.length; i++) if (i % (2 * columns) > 1) numbers[i]! += numbers[i - 2]!;

  const sample = (column: number, row: number): Sample => {
    const k = 2 * (row * columns + column);
    return {
      lon: west + column * step,
      lat: south + row * step,
      reach: (numbers[k]! / 1e4).toFixed(4),
      angle: (numbers[k + 1]! / 100).toFixed(2),
      trapezoid: trapezoids.some(([j, i]) => j === row && i === column),
    };
  };
  const inside = (place: number, count: number) => Math.max(0, Math.min(count - 1, Math.round(place)));
  const name = (column: number, row: number) => `${west + column * step},${south + row * step}`;
  const column = (lon: number) => inside((lon - west) / step, columns);
  const row = (lat: number) => inside((lat - south) / step, rows);

  return {
    /** The sample of a place of the address, such as -47.5,-23.5, if there is one there. */
    at(place: string): Sample | undefined {
      const [lon, lat, ...more] = place.split(",").map(Number);
      if (lon === undefined || lat === undefined || more.length || Number.isNaN(lon + lat)) return undefined;
      return name(column(lon), row(lat)) === place ? sample(column(lon), row(lat)) : undefined;
    },
    nearest: (lon: number, lat: number) => name(column(lon), row(lat)),
    /** The next sample to one side. */
    beside: (lon: number, lat: number, right: number, up: number) => name(inside(column(lon) + right, columns), inside(row(lat) + up, rows)),
  };
}
