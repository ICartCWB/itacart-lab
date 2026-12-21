/** Drawings of the numbers of the tables. The values only place the marks; what is written comes from the tables. */
import type { ComponentChildren, TargetedKeyboardEvent, TargetedMouseEvent } from "preact";
import { useRef } from "preact/hooks";

type Range = readonly [number, number];
export type Point = readonly [number, number];

interface Size {
  width: number;
  height: number;
  x: Range;
  y: Range;
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  /** The axes where each step multiplies the value, and does not add to it. */
  log?: "x" | "y" | "xy";
}

const px = (place: number) => place.toFixed(1);

/** The box of a drawing and the places of the values in it. */
export function scale({ width, height, x, y, left = 52, right = 14, top = 24, bottom = 34, log = undefined }: Size) {
  const inside = (axis: "x" | "y", value: number, [low, high]: Range, start: number, end: number) => {
    const at = log?.includes(axis) ? Math.log10 : (place: number) => place;
    return start + ((at(value) - at(low)) / (at(high) - at(low))) * (end - start);
  };
  const box = { width, height, left, right: width - right, top, bottom: height - bottom };
  return {
    ...box,
    x: (value: number) => inside("x", value, x, box.left, box.right),
    y: (value: number) => inside("y", value, y, box.bottom, box.top),
  };
}
export type Scale = ReturnType<typeof scale>;

interface ChartProps {
  scale: Scale;
  /** What the drawing shows, in words. */
  alt: string;
  children: ComponentChildren;
}

export function Chart({ scale: s, alt, children }: ChartProps) {
  return (
    <svg class="rs-ch" viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={alt}>
      {children}
    </svg>
  );
}

interface AxesProps {
  scale: Scale;
  x: readonly number[];
  y: readonly number[];
  xName: string;
  yName: string;
  xText?: (value: number) => string;
  yText?: (value: number) => string;
}

/** The lines behind the marks, with the values and the names of the two axes. */
export function Axes({ scale: s, x, y, xName, yName, xText = String, yText = String }: AxesProps) {
  return (
    <>
      <g class="grid">
        {y.map((value) => (
          <line key={value} x1={s.left} x2={s.right} y1={px(s.y(value))} y2={px(s.y(value))} />
        ))}
      </g>
      <g class="axis">
        <line x1={s.left} x2={s.right} y1={s.bottom} y2={s.bottom} />
      </g>
      {y.map((value) => (
        <text key={value} x={s.left - 6} y={px(s.y(value) + 4)} text-anchor="end">
          {yText(value)}
        </text>
      ))}
      {x.map((value) => (
        <text key={value} x={px(s.x(value))} y={s.bottom + 16} text-anchor="middle">
          {xText(value)}
        </text>
      ))}
      <text x={px((s.left + s.right) / 2)} y={s.height - 3} text-anchor="middle">
        {xName}
      </text>
      <text x={s.left - 6} y="12" text-anchor="start" class="v">
        {yName}
      </text>
    </>
  );
}

export function Line({ scale: s, points, class: name }: { scale: Scale; points: readonly Point[]; class: string }) {
  return <path class={`ln ${name}`} d={points.map(([x, y], i) => `${i ? "L" : "M"}${px(s.x(x))} ${px(s.y(y))}`).join(" ")} />;
}

export function Dots({ scale: s, points, class: name, radius = 4.5 }: { scale: Scale; points: readonly Point[]; class: string; radius?: number }) {
  return (
    <>
      {points.map(([x, y], i) => (
        <circle key={i} class={`pt ${name}`} cx={px(s.x(x))} cy={px(s.y(y))} r={radius} />
      ))}
    </>
  );
}

export interface Spot<T extends string> {
  id: T;
  /** Where it is, in the values of the axes. */
  at: Point;
  label: string;
  /** The line it belongs to. Where lines cross, the one of the chosen point answers first. */
  line?: string;
}

interface SpotsProps<T extends string> {
  scale: Scale;
  /** What the points are, for who does not see them. */
  label: string;
  spots: readonly Spot<T>[];
  chosen: T;
  choose: (spot: T) => void;
  children: ComponentChildren;
}

/** As far as a finger may be from the point it means, in pixels. */
const NEAR = 44;
/** Points closer than this to the finger may be the one it means: another tap in the same place goes to the next of them. */
const TOGETHER = 22;
const SAME_PLACE = 12;

/**
 * A drawing whose points can be chosen. The buttons over the points are close to each other, so a click or a touch goes to the nearest
 * point, wherever it lands. With the keyboard, Tab enters at the chosen point and the arrows go from one to the next.
 */
export function Spots<T extends string>({ scale: s, label, spots, chosen, choose, children }: SpotsProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<Point>([-99, -99]);
  const place = ({ at }: Spot<T>) => [(100 * s.x(at[0])) / s.width, (100 * s.y(at[1])) / s.height] as const;
  const entry = spots.some((spot) => spot.id === chosen) ? chosen : spots[0]?.id;
  const line = spots.find((spot) => spot.id === chosen)?.line;

  const click = (event: TargetedMouseEvent<HTMLDivElement>) => {
    if (event.detail === 0) return; // from the keyboard: the button itself answers
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const [atX, atY] = [event.clientX - left, event.clientY - top];
    const again = Math.hypot(atX - last.current[0], atY - last.current[1]) < SAME_PLACE;
    last.current = [atX, atY];
    const near = spots
      .map((spot) => {
        const [x, y] = place(spot);
        return { spot, far: Math.hypot(atX - (x * width) / 100, atY - (y * height) / 100) };
      })
      .sort((one, other) => one.far - other.far);
    const close = near.filter(({ far }) => far <= TOGETHER);
    const first = close.filter(({ spot }) => line !== undefined && spot.line === line);
    const order = close.length ? [...first, ...close.filter((one) => !first.includes(one))] : near.slice(0, 1).filter(({ far }) => far <= NEAR);
    const now = order.findIndex(({ spot }) => spot.id === chosen);
    const to = order[again && now >= 0 ? (now + 1) % order.length : 0];
    if (to) choose(to.spot.id);
  };

  const press = (event: TargetedKeyboardEvent<HTMLDivElement>) => {
    const at = spots.findIndex((spot) => spot.id === chosen);
    const places: Record<string, number> = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: spots.length - 1 };
    const to = places[event.key];
    const spot = to === undefined ? undefined : spots[to];
    if (!spot) return;
    event.preventDefault();
    choose(spot.id);
    box.current?.querySelectorAll<HTMLButtonElement>("button")[spots.indexOf(spot)]?.focus();
  };

  return (
    <div class="rs-fig" onClick={click}>
      {children}
      <div class="rs-hits" role="group" aria-label={label} ref={box} onKeyDown={press}>
        {spots.map((spot) => {
          const [x, y] = place(spot);
          return (
            <button
              class={line === undefined ? "rs-hit" : `rs-hit ${spot.line === line ? "top" : ""}`}
              type="button"
              key={spot.id}
              data-line={spot.line}
              style={`left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`}
              aria-label={spot.label}
              aria-pressed={spot.id === chosen}
              tabIndex={spot.id === entry ? 0 : -1}
              onClick={(event) => event.detail === 0 && choose(spot.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
