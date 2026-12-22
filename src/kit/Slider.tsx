/** A whole number that the reader chooses along a line, with its name and what it stands for. */
import type { ComponentChildren } from "preact";

interface Props {
  id: string;
  label: string;
  low: number;
  high: number;
  value: number;
  choose: (value: number) => void;
  /** What is written beside the name. */
  shown: string;
  /** What is written under the line: its two ends, or more places along it. */
  ends?: readonly string[];
  children?: ComponentChildren;
}

export function Slider({ id, label, low, high, value, choose, shown, ends, children }: Props) {
  return (
    <div class="il-ctrl">
      <label class="lbl" for={id}>
        {label} <output>{shown}</output>
      </label>
      <input class="il-range" id={id} type="range" min={low} max={high} step={1} value={value} aria-valuetext={shown} onInput={(event) => choose(Number(event.currentTarget.value))} />
      {ends && (
        <div class="il-ticks">
          {ends.map((end) => (
            <span key={end}>{end}</span>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
