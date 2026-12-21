/** One object written in many ways: each color is one encoding. Canonicalized, all of them have the same. */
import { numberIn } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Properties } from "./data";

type Vertex = readonly [number, number];
/** A schematic ring, counter-clockwise on the screen. The first vertex is in the least cell. */
const RING: readonly Vertex[] = [
  [10, 47],
  [46, 52],
  [56, 26],
  [34, 8],
  [8, 22],
];

const p = (place: number) => place.toFixed(1);

/** Where a spelling starts, and the way it goes. */
function Start({ class: name, from, to }: { class: string; from: Vertex; to: Vertex }) {
  const [x, y] = from;
  const along = (share: number): Vertex => [x + share * (to[0] - x), y + share * (to[1] - y)];
  const [tail, head] = [along(0.22), along(0.64)];
  const angle = Math.atan2(head[1] - tail[1], head[0] - tail[0]);
  const [one, other] = [0.5, -0.5].map((turn): Vertex => [head[0] - 4.6 * Math.cos(angle + turn), head[1] - 4.6 * Math.sin(angle + turn)]) as [Vertex, Vertex];
  return (
    <g class={name}>
      <circle class="cm-st" cx={x} cy={y} r="4" />
      <path class="cm-ar" d={`M${p(tail[0])} ${p(tail[1])} L${p(head[0])} ${p(head[1])} M${p(one[0])} ${p(one[1])} L${p(head[0])} ${p(head[1])} L${p(other[0])} ${p(other[1])}`} />
    </g>
  );
}

export function Rings({ lang, form }: { lang: Lang; form: "raw" | "canon" }) {
  const w = words(lang);
  const size = RING.length;
  const spellings = [1, -1].flatMap((way) => RING.map((start, i) => ({ start, next: RING[(i + way + size) % size]! })));
  const all = spellings.length;
  return (
    <div class={`rs-canon ${form}`}>
      <ul
        class="rs-cmini"
        role="img"
        aria-label={w(
          `One ring of ${size} vertices written in ${all} ways: ${size} starting vertices and 2 directions. As written, ${all} encodings; canonicalized, every spelling starts at the least cell and runs counter-clockwise: 1 encoding.`,
          `Um anel de ${size} vértices escrito de ${all} formas: ${size} vértices iniciais e 2 sentidos. Como escrito, ${all} codificações; canonizada, toda grafia começa na menor célula e segue no sentido anti-horário: 1 codificação.`,
        )}
      >
        {spellings.map(({ start, next }, i) => (
          <li key={i}>
            <svg viewBox="0 0 64 60" aria-hidden="true">
              <polygon class="cm-pg" points={RING.map(([x, y]) => `${x},${y}`).join(" ")} />
              {RING.map(([x, y], j) => (
                <circle key={j} class="cm-vx" cx={x} cy={y} r="2.2" />
              ))}
              <Start class="cm-r" from={start} to={next} />
              <Start class="cm-c" from={RING[0]!} to={RING[1]!} />
            </svg>
          </li>
        ))}
      </ul>
      <p class="rs-cnote">
        <span class="wr">{w(`${size} starting vertices × 2 directions: ${all} spellings, ${all} encodings`, `${size} vértices iniciais × 2 sentidos: ${all} grafias, ${all} codificações`)}</span>
        <span class="wc">{w(`Start at the least cell, counter-clockwise: ${all} spellings, 1 encoding`, `Começo na menor célula, sentido anti-horário: ${all} grafias, 1 codificação`)}</span>
      </p>
    </div>
  );
}

export function Squares({ lang, form, numbers }: { lang: Lang; form: "raw" | "canon"; numbers: Properties }) {
  const w = words(lang);
  const num = numberIn(lang);
  const names: Record<Properties["spellings"][number]["id"], string> = {
    "sbmt-land-parcel": w("SBMT land parcel", "Terreno do SBMT"),
    "sbgr-land-parcel": w("SBGR land parcel", "Terreno do SBGR"),
    "sbmt-hi": "SBMT.HI",
    "sbmt-con": "SBMT.CON",
    "sbmt-he": "SBMT.HE",
    "sbcg-he": "SBCG.HE",
    "synthetic-contour-10-km-256-vertices": w("Synthetic contour, 10 km, 256 vertices", "Contorno sintético, 10 km, 256 vértices"),
    "synthetic-contour-uneven-spacing-sd-1-5-draw-1": w("Synthetic contour, uneven spacing (SD 1.5), draw 1", "Contorno sintético, espaçamento desigual (DP 1,5), sorteio 1"),
    "restricted-objects-together": w(`${numbers.restricted} restricted objects, together · per object`, `${numbers.restricted} objetos restritos, juntos · por objeto`),
  };
  const all = Number(numbers.perObject);
  return (
    <ul class={`rs-spg ${form}`}>
      {numbers.spellings.map(({ id, raw, canonical }) => {
        const together = id === "restricted-objects-together";
        const [least, most] = raw.split(" to ").map(Number) as [number, number];
        return (
          <li key={id} class={together ? "agg" : undefined}>
            <span class="nm">{names[id]}</span>
            <span class="sq">
              {together ? (
                <span class="rng">
                  <i class="raw" style={`left:${((100 * (least - 1)) / (all - 1)).toFixed(1)}%;width:${((100 * (most - least)) / (all - 1)).toFixed(1)}%`} />
                  <i class="one" />
                </span>
              ) : (
                Array.from({ length: all }, (_, i) => <i key={i} />)
              )}
            </span>
            <span class="ct">
              <b class="c0">{num(raw)}</b>
              <b class="c1">{canonical}</b>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
