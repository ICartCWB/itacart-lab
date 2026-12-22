/** From the ellipsoid to the plane: the four quadrants, each one the mirror image of its neighbors, and the parallelogram of a cell. */
import example from "../../generated/example/grid.json";
import { Choice, Claim, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

/** Each quadrant: the signs of its two axes, and where its name is in the scheme. */
const QUADRANTS = { NE: [1, 1, 296, 56], NW: [-1, 1, 24, 56], SE: [1, -1, 296, 236], SW: [-1, -1, 24, 236] } as const;
type Quadrant = keyof typeof QUADRANTS;
const NAMES = ["NE", "NW", "SE", "SW"] as const satisfies readonly Quadrant[];

export default function Plane({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Quadrant>("quadrant", NAMES, "NE");
  const [east, north] = QUADRANTS[chosen];
  const plus = (sign: number) => (sign > 0 ? "+" : "−");
  const point = (x: string, y: string) => (
    <>
      (<i>x</i>
      {x && ` ${x} `}
      {x && <i>l</i>}, <i>y</i>
      {y && ` ${y} `}
      {y && <i>l</i>})
    </>
  );
  return (
    <>
      <Choice class="il-seg" style="width:fit-content" label={w("Quadrant", "Quadrante")} options={NAMES.map((id) => ({ id, label: id }))} chosen={chosen} choose={choose} />
      <div class="pz-sch2">
        <figure class="pz-panel">
          <svg
            class="pz-sch"
            viewBox="0 0 320 260"
            role="img"
            aria-label={w(
              "(a) The four quadrants of the projection plane, NW, NE, SW and SE, each the mirror image of its neighbors across the equator and the prime meridian, with one parallelogram cell in each.",
              "(a) Os quatro quadrantes do plano da projeção, NW, NE, SW e SE, cada um a imagem espelhada dos vizinhos pelo equador e pelo meridiano de Greenwich, com uma célula em cada um.",
            )}
          >
            <defs>
              <Arrow id="pzA1" look="ah o" />
              <Arrow id="pzA1x" look="ah" />
            </defs>
            <path class="ln" d={example.globe} />
            <path class="ax" marker-start="url(#pzA1x)" marker-end="url(#pzA1x)" d="M160 36 V244" />
            <path class="ax" marker-start="url(#pzA1x)" marker-end="url(#pzA1x)" d="M24 140 H296" />
            {NAMES.map((id) => {
              const [x, y] = QUADRANTS[id];
              const corner = (a: number, b: number) => `${160 + x * a} ${140 - y * b}`;
              return <polygon key={id} class={id === chosen ? "cl2" : "cl"} points={[corner(44, 16), corner(80, 16), corner(44, 52), corner(8, 52)].join(" ")} />;
            })}
            {["M140 82 Q160 62 180 82", "M140 198 Q160 218 180 198", "M96 118 Q76 140 96 162", "M224 118 Q244 140 224 162"].map((d) => (
              <path key={d} class="arr" marker-start="url(#pzA1)" marker-end="url(#pzA1)" d={d} />
            ))}
            {(["NW", "NE", "SW", "SE"] as const).map((id) => {
              const [x, , at, y] = QUADRANTS[id];
              return (
                <text key={id} class="tx b" x={at} y={y} text-anchor={x > 0 ? "end" : undefined}>
                  {id}
                </text>
              );
            })}
            <text class="tx" x="160" y="20" text-anchor="middle">
              {w("mirrored across the axes", "espelhados pelos eixos")}
            </text>
          </svg>
          <figcaption>
            <b>(a)</b> {w("Four quadrants start at the equator and the prime meridian; each mirrors its neighbors, so no index is negative.", "Quatro quadrantes começam no equador e no meridiano de Greenwich; cada um espelha os vizinhos, e por isso nenhum índice é negativo.")}
          </figcaption>
        </figure>
        <figure class="pz-panel">
          <svg
            class="pz-sch"
            viewBox="0 0 320 260"
            role="img"
            aria-label={w(
              "(b) A cell on the projection plane in the NE quadrant: lower-left vertex (x, y); the other vertices are (x + l, y), (x, y + l) and (x − l, y + l), so base and height are both l and the sides lean 45 degrees.",
              "(b) Uma célula no plano da projeção, no quadrante NE: vértice inferior esquerdo (x, y); os outros vértices são (x + l, y), (x, y + l) e (x − l, y + l), de modo que base e altura medem l e os lados se inclinam 45 graus.",
            )}
          >
            <defs>
              <Arrow id="pzB1" look="ah" />
            </defs>
            <path class="ax" marker-end="url(#pzB1)" d="M52 222 V22" />
            <path class="ax" marker-end="url(#pzB1)" d="M44 214 H306" />
            <path class="dsh" d="M94 76 V214 M182 76 V214 M270 164 V214 M52 76 H94 M52 164 H182" />
            <polygon class="cl" points="182 164 270 164 182 76 94 76" />
            <path class="dim" d="M72 76 V164 M66 76 H78 M66 164 H78" />
            <path class="dim" d="M160.0 164.0 A22 22 0 0 1 166.4 148.4" />
            <circle class="dot" cx="182" cy="164" r="4" />
            {([
              [94, 232, "middle", "x − l"],
              [182, 232, "middle", "x"],
              [270, 232, "middle", "x + l"],
              [46, 80, "end", "y + l"],
              [46, 168, "end", "y"],
              [138, 67, "middle", "l"],
              [226, 183, "middle", "l"],
              [66, 124, "end", "l"],
              [157, 158, "end", "45°"],
            ] as const).map(([x, y, anchor, text]) => (
              <text key={`${x} ${y}`} class="tm" x={x} y={y} text-anchor={anchor}>
                {text}
              </text>
            ))}
          </svg>
          <figcaption>
            <b>(b)</b>{" "}
            {w(
              <>
                On the plane, a cell with lower-left vertex (<i>x</i>, <i>y</i>) in the NE quadrant has base and height <i>l</i>: its sides lean 45°.
              </>,
              <>
                No plano, uma célula com vértice inferior esquerdo (<i>x</i>, <i>y</i>) no quadrante NE tem base e altura <i>l</i>: os seus lados se inclinam 45°.
              </>,
            )}
          </figcaption>
        </figure>
      </div>
      <p class="pz-said" style="margin:0" aria-live="polite">
        {w("In the", "No quadrante")} <b>{chosen}</b>
        {w(" quadrant, a cell with origin", ", uma célula com origem em")} {point("", "")} {w("also has the vertices", "tem também os vértices")} {point(plus(east), "")}, {point("", plus(north))}{" "}
        {w("and", "e")} {point(plus(-east), plus(north))}.
      </p>
      <p class="il-note" style="margin:0">
        {w("Adapted from Silva, Dietzsch and Shiguemori (2025), Fig. 1, CC BY 4.0.", "Adaptado de Silva, Dietzsch e Shiguemori (2025), Fig. 1, CC BY 4.0.")}
      </p>
      <p style="margin:0">
        {w(
          "Base and height are measured on the WGS 84 ellipsoid and laid on the parallels plane projection, which keeps areas. Each quadrant starts at the equator and the prime meridian and mirrors the others, so no index is negative.",
          "Base e altura são medidas no elipsoide WGS 84 e levadas à projeção em plano de paralelos, que conserva as áreas. Cada quadrante começa no equador e no meridiano de Greenwich e espelha os outros, e por isso nenhum índice é negativo.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            Equal area comes from the projection; the parallelogram follows its shape, at about 45° from the center of each quadrant, and <Claim show={() => choose("NW")}>the NW, where the zoo is,</Claim> mirrors <Claim show={() => choose("NE")}>the NE</Claim>.
          </>,
          <>
            A área igual vem da projeção; o paralelogramo segue a forma dela, a cerca de 45° a partir do centro de cada quadrante, e <Claim show={() => choose("NW")}>o NW, do zoológico</Claim> espelha <Claim show={() => choose("NE")}>o NE</Claim>.
          </>,
        )}
      </Takeaway>
    </>
  );
}

const Arrow = ({ id, look }: { id: string; look: string }) => (
  <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class={look} d="M0 1 L9 5 L0 9 Z" />
  </marker>
);
