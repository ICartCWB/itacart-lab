/** Two rings through the same four cells: another blob, the same tree. */
import example from "../../generated/example/geometryblob-rings.json";
import tree from "../../generated/example/geometryblob.json";
import { Choice, Claim, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY } from "../../site/text";

const RINGS = ["simple", "crossed"] as const;
type Ring = (typeof RINGS)[number];
/** Where each cell is in the drawing, and the ring that goes through them: 1 2 3 4, or 1 3 2 4. */
const CORNERS = [[30, 110], [110, 110], [110, 30], [30, 30]] as const;
const NAMES = [[16, 126], [118, 126], [118, 24], [16, 24]] as const;
const path = (order: string) => `M${order.split(" ").map((cell) => CORNERS[Number(cell) - 1]!.join(" ")).join(" L")} Z`;

export default function Rings({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Ring>("ring", RINGS, "simple");
  const names = { simple: w("Simple ring", "Anel simples"), crossed: w("Crossed ring", "Anel cruzado") };
  const looks = {
    simple: w("A simple ring through cells 1, 2, 3 and 4.", "Um anel simples pelas células 1, 2, 3 e 4."),
    crossed: w("A crossed ring through cells 1, 3, 2 and 4.", "Um anel cruzado pelas células 1, 3, 2 e 4."),
  };
  const cell = (ring: Ring, content: preact.ComponentChildren) => (
    <td data-label={names[ring]} data-on={ring === chosen ? "" : undefined}>
      {content}
    </td>
  );
  const same = w("the same", "o mesmo");
  return (
    <div class="ex-mini pz-compact">
      <div class="vis">
        <div class="pz-mini">
          <p class="cap">
            <b>{w("Four cells, two rings", "Quatro células, dois anéis")}</b>
          </p>
          <div class="pz-pair">
            {RINGS.map((ring) => (
              <figure key={ring} data-on={ring === chosen ? "" : undefined}>
                <svg class="pz-mini-svg" viewBox="0 0 140 140" role="img" aria-label={looks[ring]}>
                  <path class="m-poly" d={path(example[ring].order)} />
                  {CORNERS.map(([x, y], i) => (
                    <rect key={i} class="m-vcell" x={x - 6} y={y - 6} width="12" height="12" rx="2" />
                  ))}
                  {NAMES.map(([x, y], i) => (
                    <text key={i} class="m-lbl b" x={x} y={y}>
                      {i + 1}
                    </text>
                  ))}
                </svg>
                <figcaption>{ring === "simple" ? w("simple", "simples") : w("crossed", "cruzado")}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div class="side">
        <Choice class="il-seg" style="width:fit-content" label={w("Ring", "Anel")} options={RINGS.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
        <div class="il-table-wrap">
          <table class="il-table stack">
            <thead>
              <tr>
                <th scope="col">
                  <span class="il-sr">{w("Property", "Propriedade")}</span>
                </th>
                {RINGS.map((ring) => (
                  <th key={ring} scope="col">
                    {names[ring]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="">{w("Valid polygon", "Polígono válido")}</td>
                {cell("simple", w("yes", "sim"))}
                {cell("crossed", w("no", "não"))}
              </tr>
              <tr>
                <td data-label="">GeometryBlob</td>
                {RINGS.map((ring) =>
                  cell(
                    ring,
                    <span>
                      <code>{example[ring].blob}</code> · {example[ring].bytes} bytes
                    </span>,
                  ),
                )}
              </tr>
              <tr>
                <td data-label="">TreeBlob (keccak256)</td>
                {cell("simple", <code>{example.simple.tree}</code>)}
                {cell(
                  "crossed",
                  <span>
                    <code>{example.crossed.tree}</code> · {same}
                  </span>,
                )}
              </tr>
            </tbody>
          </table>
        </div>
        <p style="margin:0">
          {w(
            `The TreeBlob v1 writes the vertex cells as a tree, a set without order, and is derived off chain with geometry_to_tree: ${tree.tree} bytes for the zoo. Two rings through the same cells, one simple and one crossing itself, have different GeometryBlobs and the same TreeBlob.`,
            `O TreeBlob v1 escreve as células dos vértices como uma árvore, um conjunto sem ordem, derivado fora da rede com geometry_to_tree: ${tree.tree} bytes no zoológico. Dois anéis pelas mesmas células, um simples e outro que se cruza, têm GeometryBlobs diferentes e o mesmo TreeBlob.`,
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              A set cannot tell <Claim show={() => choose("simple")}>a parcel</Claim> from <Claim show={() => choose("crossed")}>a figure that crosses itself</Claim>, so the record is named by the GeometryBlob; the TreeBlob serves cover and ancestry queries.
            </>,
            <>
              Um conjunto não distingue <Claim show={() => choose("simple")}>um terreno</Claim> de <Claim show={() => choose("crossed")}>uma figura que se cruza</Claim>; por isso o registro é nomeado pelo GeometryBlob, e o TreeBlob serve a consultas de cobertura e
              de ancestralidade.
            </>,
          )}
        </Takeaway>
        <p class="il-note" style="margin:0">
          {w(
            `Synthetic case: four level-13 cells at the corners of an ${example.side} square in the ${example.quadrant} quadrant, not a parcel; values computed with itacart ${LIBRARY.version}.`,
            `Caso sintético: quatro células de nível 13 nos cantos de um quadrado de ${example.side} no quadrante ${example.quadrant}, não um terreno; valores calculados com a itacart ${LIBRARY.version}.`,
          )}
        </p>
      </div>
    </div>
  );
}
