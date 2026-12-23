/** The drawing of one cell of the finest level: a parallelogram of sides of 1 cm, from its base angle and its reach. Nothing else is calculated. */
import { mirrored } from "./quadrants";

const UNIT = 84; // the length of 1 cm in the drawing
const CENTER = 150;
const ARC = 18;
const px = (place: number) => place.toFixed(1);

export function drawing(angle: number, reach: number, lon: number, lat: number) {
  const { across, down } = mirrored(lon, lat);
  const turn = (angle * Math.PI) / 180;
  const lean = 1 / Math.tan(turn);
  const corners = [
    [0, 0],
    [1, 0],
    [1 + lean, 1],
    [lean, 1],
  ] as const;
  const middle = [(1 + lean) / 2, 0.5] as const;
  const away = ([x, y]: readonly [number, number]) => (x - middle[0]) ** 2 + (y - middle[1]) ** 2;
  const far = corners.reduce((one, other) => (away(other) > away(one) ? other : one));

  const x = (place: number) => CENTER + (place - middle[0]) * UNIT;
  const y = (place: number) => CENTER - (place - middle[1]) * UNIT;
  const flipX = (place: number) => (across ? 2 * CENTER - place : place);
  const flipY = (place: number) => (down ? 2 * CENTER - place : place);
  const base = { x: x(0), y: y(0) };
  const end = { x: base.x + ARC * Math.cos(turn), y: base.y - ARC * Math.sin(turn) };

  return {
    center: px(CENTER),
    reach: px(reach * UNIT),
    corners: corners.map((corner) => `${px(flipX(x(corner[0])))},${px(flipY(y(corner[1])))}`).join(" "),
    farX: px(flipX(x(far[0]))),
    farY: px(flipY(y(far[1]))),
    arc: `M${px(flipX(base.x + ARC))} ${px(flipY(base.y))} A${ARC} ${ARC} 0 0 ${across !== down ? 1 : 0} ${px(flipX(end.x))} ${px(flipY(end.y))}`,
    nameX: px(flipX(base.x - 16) - (across ? 7 : 0)),
    nameY: px(down ? 2 * CENTER - (base.y + 16) + 11 : base.y + 16),
    // The middle of the same name where the drawing is small and the name is large.
    middleX: px(flipX(base.x - 16)),
    middleY: px(flipY(base.y + 16)),
  };
}
