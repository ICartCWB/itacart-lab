/** Drawings where both axes are logarithmic, and the mark of each grid: a circle for ITACaRT, a triangle for H3, a square for S2 and a diamond for rHEALPix. */
import type { ComponentChildren } from "preact";
import type { Scale } from "../../kit/Chart";

export const SERIES = ["ITACaRT", "H3", "S2", "rHEALPix"] as const;
const COLORS = ["s1", "s2", "s3", "s4"] as const;
const px = (place: number) => place.toFixed(1);

/** The mark of a grid, by its place in SERIES. */
export function Mark({ of, x, y, size }: { of: number; x: number; y: number; size: number }) {
  if (of === 0) return <circle cx={px(x)} cy={px(y)} r={Number(size.toFixed(2))} />;
  if (of === 1) return <path d={`M${px(x)} ${px(y - size * 1.2)}l${px(size * 1.1)} ${px(size * 2)}h${px(-size * 2.2)}z`} />;
  if (of === 2) return <rect x={px(x - size * 0.85)} y={px(y - size * 0.85)} width={px(size * 1.7)} height={px(size * 1.7)} />;
  const [across, down] = [px(size * 1.05), px(size * 1.25)];
  return <path d={`M${px(x)} ${px(y - size * 1.25)}l${across} ${down}l-${across} ${down}l-${across} -${down}z`} />;
}

/** The marks of one grid. */
export const Marks = ({ of, look = "", children }: { of: number; look?: string; children: ComponentChildren }) => <g class={`pt ${COLORS[of]}${look}`}>{children}</g>;

/** The mark of a grid beside its name. */
export const Swatch = ({ of, look }: { of: number; look?: string }) => (
  <svg class="rs-ch rs-sw2" viewBox="0 0 16 16" aria-hidden="true">
    <Marks of={of} {...(look && { look: ` ${look}` })}>
      <Mark of={of} x={8} y={8.6} size={4.6} />
    </Marks>
  </svg>
);

export type Tick = readonly [number, string];

/** The lines behind the marks, with the values and the names of the two axes. The names at the two ends stay inside the drawing. */
export function LogAxes({ scale: s, x, y, xName, yName }: { scale: Scale; x: readonly Tick[]; y: readonly Tick[]; xName: string; yName: string }) {
  const anchor = (at: number) => (at - s.left < 16 ? "start" : s.right - at < 16 ? "end" : "middle");
  return (
    <>
      <g class="grid">
        {y.map(([value]) => (
          <line key={value} x1={s.left} x2={s.right} y1={px(s.y(value))} y2={px(s.y(value))} />
        ))}
      </g>
      <g class="axis">
        <line x1={s.left} x2={s.right} y1={s.bottom} y2={s.bottom} />
      </g>
      {y.map(([value, text]) => (
        <text key={value} x={s.left - 5} y={px(s.y(value) + 4)} text-anchor="end">
          {text}
        </text>
      ))}
      {x.map(([value, text]) => (
        <text key={value} x={px(s.x(value))} y={s.bottom + 15} text-anchor={anchor(s.x(value))}>
          {text}
        </text>
      ))}
      <text x={px((s.left + s.right) / 2)} y={s.height - 3} text-anchor="middle">
        {xName}
      </text>
      <text x="2" y="12" text-anchor="start" class="v">
        {yName}
      </text>
    </>
  );
}
