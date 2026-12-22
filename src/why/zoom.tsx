/**
 * The zoom of the figures of Why: a camera over the ground of the example, in meters around the middle of the polygon. A figure goes from one
 * view to another by moving the camera: along a list of views around the same point (the decimals of a coordinate, the levels of a cell), around
 * that point when only what is drawn changes, and in a flight when the point changes (another vertex, the map). The polygon is on the ground, and
 * a scale bar says how long a length is. The script only draws: every view, its scale and where it draws its point come from the build.
 *
 * How long a step takes and how it eases is in the style of the figure, so that whatever stops the transitions, as the reduced motion of the
 * reader, stops the zoom too. Only what the reader chooses moves: the choices of a link come when the scripts take over.
 */
import type { RefObject } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import polygon from "../generated/example/polygon.json";
import { writtenAt } from "../kit/state";

export type Point = readonly [number, number];
export type Vertex = keyof typeof polygon.ground;
/** Where a figure looks: the point of the ground drawn at its middle, and how many units of the drawing a meter is. */
export interface Camera {
  center: Point;
  scale: number;
}
/** A view as the build drew it: how many units a meter is in it. */
export interface Shot {
  scale: number;
}
/** A view, the point of the ground it is around, where it draws that point, how much of it is seen, and how much of the mark of that point. */
export interface Layer<V> {
  view: V;
  anchor: Point;
  at: Point;
  seen: number;
  mark?: number;
}
/** What a figure draws at one moment of a zoom. */
export interface Frame<V> {
  camera: Camera;
  layers: readonly Layer<V>[];
}
/** Where a figure is: the views it goes through one after another (or only one), the one it shows, what they are, and the point they are around. */
export interface Place<V> {
  views: readonly V[];
  index: number;
  set: string;
  anchor: Point;
  at: (view: V) => Point;
}

export const GROUND = polygon.ground as unknown as Record<Vertex, Point>;
const camera = (c: { center: number[]; scale: number }): Camera => ({ center: c.center as unknown as Point, scale: c.scale });
/** The map of the polygon that the pages draw, and the one that a flight from one vertex to another goes through. */
export const MAP = camera(polygon.map);
const FLIGHT = camera(polygon.flight);
/** The middle of the figures, the longest scale bar, the period of the dashes of the polygon and how far from a figure a view is still drawn. */
export const MIDDLE = 280;
const [LONGEST, DASH, FAR] = [150, 12, 9000];

export const drawn = ({ center, scale }: Camera, [x, y]: Point): [number, number] => [MIDDLE + (x - center[0]) * scale, MIDDLE - (y - center[1]) * scale];
const inside = ([x, y]: Point) => x > -20 && x < 580 && y > -20 && y < 580;
const smooth = (low: number, high: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - low) / (high - low)));
  return t * t * (3 - 2 * t);
};
/** How much of a view is seen at a distance from it, in steps: all of it nearby, nothing at a step. */
const seenAt = (distance: number) => 1 - smooth(0.25, 1, distance);
/** How much of a view is seen from farther away: all of it at its own scale, nothing ten times farther. */
const seenFrom = (own: number, scale: number) => 1 - smooth(0, 1, Math.log10(own / scale));

/** The camera that shows a view: the point it is around where the view draws it. */
export function cameraOf(scale: number, at: Point, anchor: Point): Camera {
  return { center: [anchor[0] + (MIDDLE - at[0]) / scale, anchor[1] - (MIDDLE - at[1]) / scale], scale };
}

/** Where the drawing of a layer goes with a camera: how many times larger, and where its origin is. */
export function placement(camera: Camera, layer: Layer<Shot>): { zoom: number; dx: number; dy: number } | null {
  const [x, y] = drawn(camera, layer.anchor);
  if (layer.seen < 0.01 || Math.abs(x - MIDDLE) > FAR || Math.abs(y - MIDDLE) > FAR) return null;
  const zoom = camera.scale / layer.view.scale;
  return { zoom, dx: x - layer.at[0] * zoom, dy: y - layer.at[1] * zoom };
}
export const matrix = ({ zoom, dx, dy }: { zoom: number; dx: number; dy: number }) => `matrix(${zoom.toFixed(5)} 0 0 ${zoom.toFixed(5)} ${dx.toFixed(2)} ${dy.toFixed(2)})`;
/** A mark of a layer, which keeps its size: where it goes. */
export const moved = ({ zoom, dx, dy }: { zoom: number; dx: number; dy: number }, [x, y]: Point) => [(dx + x * zoom).toFixed(1), (dy + y * zoom).toFixed(1)] as const;

/** Between two cameras, around a point of the ground: the scale changes as much in each moment, as a zoom does, and the point goes straight. */
function around(a: Camera, b: Camera, f: number, point: Point): Camera {
  const scale = Math.exp(Math.log(a.scale) * (1 - f) + Math.log(b.scale) * f);
  const [[ax, ay], [bx, by]] = [drawn(a, point), drawn(b, point)];
  const [x, y] = [ax + (bx - ax) * f, ay + (by - ay) * f];
  return { center: [point[0] + (MIDDLE - x) / scale, point[1] - (MIDDLE - y) / scale], scale };
}

/** From one camera to another, the shortest way for the eye: the path of van Wijk and Nuij (2003), with ρ = 2. */
function flight(a: Camera, b: Camera): (t: number) => Camera {
  const RHO = 2;
  const [w0, w1] = [(2 * MIDDLE) / a.scale, (2 * MIDDLE) / b.scale];
  const [dx, dy] = [b.center[0] - a.center[0], b.center[1] - a.center[1]];
  const d = Math.hypot(dx, dy);
  const at = (u: number, w: number): Camera => ({ center: [a.center[0] + u * dx, a.center[1] + u * dy], scale: (2 * MIDDLE) / w });
  if (d * a.scale < 1e-6) return (t) => at(t, w0 * (w1 / w0) ** t);
  const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d * d) / (2 * w0 * RHO ** 2 * d);
  const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d * d) / (2 * w1 * RHO ** 2 * d);
  const [r0, r1] = [-Math.asinh(b0), -Math.asinh(b1)];
  return (t) => {
    const r = r0 + (r1 - r0) * t;
    return at((w0 / (RHO ** 2 * d)) * (Math.cosh(r0) * Math.tanh(r) - Math.sinh(r0)), (w0 * Math.cosh(r0)) / Math.cosh(r));
  };
}

type Ease = (t: number) => number;
type Motion<V> = { start: number; length: number; ease: Ease } & (
  | { kind: "steps"; place: Place<V>; from: number; to: number }
  | { kind: "fade"; was: Frame<V>; to: Layer<V> }
  | { kind: "fly"; was: Frame<V>; to: Layer<V>; legs: readonly { until: number; path: (t: number) => Camera }[]; still: boolean }
);

/** The views at a place between two of them. */
function along<V extends Shot>(place: Place<V>, at: number): Frame<V> {
  const { views, anchor } = place;
  const low = Math.max(0, Math.min(Math.floor(at), views.length - 2));
  const [a, b] = [views[low]!, views[low + 1] ?? views[low]!];
  const camera = around(cameraOf(a.scale, place.at(a), anchor), cameraOf(b.scale, place.at(b), anchor), at - low, anchor);
  return { camera, layers: views.flatMap((view, i) => (Math.abs(at - i) < 1 ? [{ view, anchor, at: place.at(view), seen: seenAt(Math.abs(at - i)) }] : [])) };
}

function frameAt<V extends Shot>(motion: Motion<V>, now: number): Frame<V> {
  const t = Math.min(1, (now - motion.start) / motion.length);
  if (motion.kind === "steps") return along(motion.place, motion.from + (motion.to - motion.from) * motion.ease(t));
  const { was, to } = motion;
  if (motion.kind === "fade") {
    const f = motion.ease(t);
    return {
      camera: around(was.camera, cameraOf(to.view.scale, to.at, to.anchor), f, to.anchor),
      layers: [...was.layers.map((layer) => ({ ...layer, seen: layer.seen * seenAt(f) })), { ...to, seen: seenAt(1 - f) }],
    };
  }
  // A flight has one leg, or two through the map; each one eases by itself, and the views are seen near their own scale.
  let start = 0;
  const leg = motion.legs.find(({ until }) => t <= until) ?? motion.legs[motion.legs.length - 1]!;
  for (const { until } of motion.legs) if (until < leg.until) start = until;
  const camera = leg.path(motion.ease((t - start) / (leg.until - start)));
  // Where the figure does not move, as between two vertices in the same cell, the mark goes from one vertex to the other as the views do.
  const marks = (layer: Layer<V>, f: number) => (motion.still ? { mark: (layer.mark ?? 1) * seenAt(f) } : {});
  return {
    camera,
    layers: [
      ...was.layers.map((layer) => ({ ...layer, seen: layer.seen * seenFrom(layer.view.scale, camera.scale) * seenAt(t), ...marks(layer, t) })),
      { ...to, seen: seenFrom(to.view.scale, camera.scale) * seenAt(1 - t), ...marks(to, 1 - t) },
    ],
  };
}

const CURVES: Record<string, readonly number[]> = { ease: [0.25, 0.1, 0.25, 1], linear: [0, 0, 1, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] };

/** A timing function of the style, as a function of the time. */
function curve(name: string): Ease {
  const numbers = CURVES[name.trim()] ?? (name.match(/-?[\d.]+/g) ?? []).map(Number);
  if (numbers.length !== 4) return (t) => t;
  const [x1, y1, x2, y2] = numbers as [number, number, number, number];
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    let [low, high] = [0, 1];
    for (let i = 0; i < 20; i++) {
      const middle = (low + high) / 2;
      if (at(x1, x2, middle) < x) low = middle;
      else high = middle;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

/** How long a step takes and how it eases: the two transitions of the figure, the first for a zoom that starts, the second for one that turns. */
function paceOf(element: Element): { length: number; start: Ease; turn: Ease } | null {
  const style = getComputedStyle(element);
  const [time = "0s"] = style.transitionDuration.split(",");
  const length = Number.parseFloat(time) * (time.trim().endsWith("ms") ? 1 : 1000);
  if (!(length >= 50) || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const [start = "ease", turn = start] = style.transitionTimingFunction.split(/,(?![^(]*\))/);
  return { length, start: curve(start), turn: curve(turn) };
}

const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

/**
 * What a figure draws while it goes from one view to another, or nothing when it is still. Several views of a list at once go through the ones
 * between them, another point is reached in a flight, over the map of the polygon when both views are closer than it, and a choice made during a
 * zoom goes on from where the zoom is. figure is the drawing whose style has the pace.
 */
export function useZoom<V extends Shot>(place: Place<V>, figure: RefObject<Element | null>): Frame<V> | null {
  const motion = useRef<Motion<V> | null>(null);
  const last = useRef<{ place: Place<V>; view: V } | null>(null);
  const loop = useRef(0);
  const [, draw] = useState(0);

  useLayoutEffect(() => {
    const before = last.current;
    const view = place.views[place.index]!;
    last.current = { place, view };
    if (!before || (before.place.set === place.set && before.place.index === place.index)) return;
    const now = performance.now();
    const running = motion.current && now < motion.current.start + motion.current.length ? motion.current : null;
    const pace = figure.current && paceOf(figure.current);
    if (!pace || now - writtenAt() > 1000) {
      motion.current = null;
      return;
    }
    const was = before.place;
    const shown: Frame<V> = running ? frameAt(running, now) : { camera: cameraOf(before.view.scale, was.at(before.view), was.anchor), layers: [{ view: before.view, anchor: was.anchor, at: was.at(before.view), seen: 1 }] };
    const ease = running ? pace.turn : pace.start;
    const to: Layer<V> = { view, anchor: place.anchor, at: place.at(view), seen: 1 };
    const target = cameraOf(view.scale, to.at, to.anchor);
    if (was.set === place.set && (!running || (running.kind === "steps" && running.place.set === place.set))) {
      const from = running?.kind === "steps" ? running.from + (running.to - running.from) * running.ease(Math.min(1, (now - running.start) / running.length)) : was.index;
      motion.current = { kind: "steps", place, from, to: place.index, start: now, length: pace.length * Math.max(1, Math.abs(place.index - from)) ** 0.5, ease };
    } else if (same(was.anchor, place.anchor)) {
      const decades = Math.abs(Math.log10(view.scale / shown.camera.scale));
      motion.current = { kind: "fade", was: shown, to, start: now, length: pace.length * Math.max(1, decades) ** 0.5, ease };
    } else {
      // Each leg lasts with how much it zooms. Between two close views of distant points, the flight goes up to the map and down again.
      const through = Math.min(shown.camera.scale, target.scale) > 2 * FLIGHT.scale ? [shown.camera, FLIGHT, target] : [shown.camera, target];
      const lengths = through.slice(1).map((camera, i) => pace.length * Math.max(1, 0.55 + 0.17 * Math.abs(Math.log10(camera.scale / through[i]!.scale))));
      const length = lengths.reduce((a, b) => a + b, 0);
      let until = 0;
      const legs = through.slice(1).map((camera, i) => ({ until: (until += lengths[i]! / length), path: flight(through[i]!, camera) }));
      const still = Math.abs(Math.log(target.scale / shown.camera.scale)) < 0.01 && Math.hypot(target.center[0] - shown.camera.center[0], target.center[1] - shown.camera.center[1]) * target.scale < 0.5;
      motion.current = { kind: "fly", was: shown, to, start: now, length, legs, ease: pace.start, still };
    }
    const tick = () => {
      if (motion.current && performance.now() >= motion.current.start + motion.current.length) motion.current = null;
      draw((n) => n + 1);
      if (motion.current) loop.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(loop.current);
    tick();
  }, [place.set, place.index]);
  useEffect(() => () => cancelAnimationFrame(loop.current), []);

  return motion.current ? frameAt(motion.current, performance.now()) : null;
}

/** An edge of the polygon inside a figure, if it crosses it, with the dashes still around its first end. */
function clip(from: Point, to: Point): { d: string; offset: string } | null {
  const [low, high] = [-40, 600];
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  let [t0, t1] = [0, 1];
  for (const [p, q] of [[-dx, from[0] - low], [dx, high - from[0]], [-dy, from[1] - low], [dy, high - from[1]]] as const) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    if (t0 > t1) return null;
  }
  const point = (t: number) => `${(from[0] + t * dx).toFixed(1)} ${(from[1] + t * dy).toFixed(1)}`;
  return { d: `M${point(t0)} L${point(t1)}`, offset: ((t0 * Math.hypot(dx, dy)) % DASH).toFixed(1) };
}

/**
 * The polygon on the ground: its edges, each one from its end nearer the middle of the figure, so that its dashes stay still around a vertex
 * that is seen; and, when the figure shows the map, its vertices and their names. The vertices that a figure marks itself are not drawn.
 */
export function Ground({ camera, marked }: { camera: Camera; marked: readonly Point[] }) {
  const names = Object.keys(GROUND) as Vertex[];
  const at = names.map((name) => drawn(camera, GROUND[name]));
  // The names only near the scale of the map; the vertices until the polygon is a few dozen units across.
  const decades = Math.log10(camera.scale / MAP.scale);
  const named = 1 - smooth(0.15, 0.5, Math.abs(decades));
  const dots = 1 - smooth(0.9, 1.3, -decades);
  const far = ([x, y]: Point) => Math.hypot(x - MIDDLE, y - MIDDLE);
  return (
    <g class="ex-ground">
      {at.map((one, i) => {
        const other = at[(i + 1) % at.length]!;
        const edge = far(one) <= far(other) ? clip(one, other) : clip(other, one);
        return edge && <path class="m-coord" d={edge.d} stroke-dashoffset={edge.offset} />;
      })}
      {dots > 0.01 &&
        names.map(
          (name, i) =>
            !marked.some((point) => same(point, GROUND[name])) &&
            inside(at[i]!) && <circle class="ex-node" cx={at[i]![0].toFixed(1)} cy={at[i]![1].toFixed(1)} r="3.5" opacity={dots < 0.99 ? dots.toFixed(2) : undefined} />,
        )}
      {named > 0.01 &&
        names.map(
          (name, i) =>
            inside(at[i]!) && (
              <text class="m-lbl" x={(at[i]![0] + 9).toFixed(1)} y={(at[i]![1] - 9).toFixed(1)} opacity={named.toFixed(2)}>
                {name}
              </text>
            ),
        )}
    </g>
  );
}

/** The scale bar of a camera: the longest of 1, 2 or 5 times a power of ten that fits. Bare, as the figures of the pages draw it. */
export function Ruler({ scale, bare }: { scale: number; bare?: boolean }) {
  const bar = polygon.bars.reduce((chosen, one) => (one.meters * scale <= LONGEST ? one : chosen), polygon.bars[0]!);
  const length = bar.meters * scale;
  const drawing = (
    <>
      <path class="m-scale" d={`M24 536 h${length.toFixed(1)} M24 530 v12 M${(24 + length).toFixed(1)} 530 v12`} />
      <text class="m-lbl" x="24" y="522">
        {bar.text}
      </text>
    </>
  );
  return bare ? drawing : <g class="ex-ruler">{drawing}</g>;
}

/** The marks of the vertices of a moment: the orange one of each layer around a vertex, once, of the size of the figure. */
export function VertexMarks({ frame, r = 5 }: { frame: Frame<Shot>; r?: number }) {
  const vertices = Object.values(GROUND);
  const points = vertices.filter((vertex) => frame.layers.some((layer) => same(layer.anchor, vertex)));
  return (
    <>
      {points.map((point) => {
        const [x, y] = drawn(frame.camera, point);
        const seen = Math.max(...frame.layers.filter((layer) => same(layer.anchor, point)).map((layer) => layer.mark ?? 1));
        return seen > 0.01 && <circle class="m-v" cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} opacity={seen < 0.99 ? seen.toFixed(2) : undefined} />;
      })}
    </>
  );
}
