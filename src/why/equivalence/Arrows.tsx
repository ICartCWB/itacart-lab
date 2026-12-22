/** Which way a ring runs: an arrow in the middle of each edge of the polygon, counterclockwise or the other way. */
import example from "../../generated/example/geometric-equivalence.json";

export function Arrows({ clockwise }: { clockwise: boolean }) {
  return (
    <>
      {example.arrows.map(([x, y, angle]) => (
        <path class="ae-arr lt" transform={`translate(${x} ${y}) rotate(${angle! + (clockwise ? 180 : 0)})`} d="M-9 -7 L7 0 L-9 7 Z" />
      ))}
    </>
  );
}
