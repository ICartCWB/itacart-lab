/** Where the vertex of a cell is read: at the corner that names it, as the paper says, or at its centroid, as the library does. */
import example from "../../generated/example/canonicalization-position.json";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY } from "../../site/text";

const POSITIONS = ["paper", "library"] as const;
type Position = (typeof POSITIONS)[number];

export default function Position({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice<Position>("position", POSITIONS, "library");
  const position = example[chosen];
  const centroid = chosen === "library";
  const [x, y] = example.paper.at as [number, number];
  const [u, v] = position.at as [number, number];
  const said = centroid ? w("the centroid", "o centroide") : w("the origin corner", "o canto de origem");
  return (
    <div class="ex-mini pz-compact">
      <div class="vis">
        <div class="pz-mini">
          <p class="cap">
            <b>{w("V1 of the zoo", "V1 do zoológico")}</b> · {w("level 13 · on the ground", "nível 13 · no terreno")}
          </p>
          <svg
            class="pz-mini-svg"
            viewBox="0 0 300 236"
            role="img"
            aria-label={w(
              `The level-13 cell of V1 on the ground, 1 cm². The identifier origin is its south-east corner; the representative position is ${said}.`,
              `A célula de nível 13 do V1 no terreno, 1 cm². A origem do identificador é o canto sudeste; a posição representativa é ${said}.`,
            )}
          >
            <path class="m-scale" d={`M20 222 H${20 + example.bar} M20 218 V226 M${20 + example.bar} 218 V226`} />
            <text class="m-lbl" x={20 + example.bar / 2} y="211" text-anchor="middle">
              {example.barText}
            </text>
            <path class="m-scale" d="M24 58 V26 M20 32 L24 24 L28 32" />
            <text class="m-lbl b" x="24" y="72" text-anchor="middle">
              N
            </text>
            <path class="m-cell" d={example.cell} />
            <path class="pz-far" d={position.far} />
            {centroid && (
              <>
                <path class="pz-link" d={`M${x} ${y} L${u} ${v}`} />
                <text class="m-lbl b" x={(x + u) / 2 - 10} y={(y + v) / 2 + 8} text-anchor="end">
                  {num(position.from)}
                </text>
              </>
            )}
            <rect class="pz-orig" x={(x - 6).toFixed(1)} y={(y - 6).toFixed(1)} width="12" height="12" transform={`rotate(45 ${x} ${y})`} />
            <circle class="pz-rep" cx={u} cy={v} r="6.5" />
            <text class="m-lbl b" x={x + 12} y={y + 5}>
              {w("identifier", "âncora")}
            </text>
            {lang === "en" && (
              <text class="m-lbl b" x={x + 12} y={y + 22}>
                origin
              </text>
            )}
          </svg>
        </div>
        <ul class="ex-keyrow pz-key">
          <li>
            <i class="kv" />
            {w("representative position", "posição representativa")}
          </li>
          <li>
            <i class="pz-ko" />
            {w("identifier origin", "origem do identificador, a âncora")}
          </li>
          <li>
            <i class="pz-kf" />
            {w("to the farthest point of the cell", "até o ponto mais distante da célula")}
          </li>
        </ul>
      </div>
      <div class="side">
        <div>
          <p class="ex-lbl">{w("Representative position", "Posição representativa")}</p>
          <Choice
            class="il-seg"
            style="flex-wrap:wrap"
            label={w("Representative position", "Posição representativa")}
            options={[
              { id: "paper", label: w("Paper: origin corner", "Artigo: canto de origem") },
              { id: "library", label: w("itacart: centroid", "itacart: centroide") },
            ]}
            chosen={chosen}
            choose={choose}
          />
        </div>
        <Facts class="ex-facts4">
          {[
            [w("Representative position", "Posição representativa"), said],
            [w("Inside the cell", "Dentro da célula"), centroid ? w("yes", "sim") : w("no, on its boundary", "não, na sua borda")],
            [w("From the identifier origin", "Da origem do identificador"), num(position.from) + (centroid ? "" : w(" (the same point)", " (o mesmo ponto)"))],
            [w("Farthest point of the cell", "Ponto mais distante da célula"), num(position.farthest)],
          ]}
        </Facts>
        <p style="margin:0">
          {w(
            "The identifier is anchored at the origin corner either way: the vertex nearest the equator and the prime meridian, lower left in the NE quadrant and lower right here, in the NW. The paper takes that corner as the representative position and notes that an implementation may use the centroid; itacart does, so a written vertex is read back inside its cell.",
            "Nos dois casos o identificador é ancorado no canto de origem: o vértice mais perto do equador e do meridiano de Greenwich, inferior esquerdo no quadrante NE e inferior direito aqui, no NW. O artigo toma esse canto como posição representativa e observa que uma implementação pode usar o centroide; a itacart usa, e assim um vértice gravado é lido de volta dentro da sua célula.",
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              <Claim show={() => choose("paper")}>The anchor names the cell</Claim>; <Claim show={() => choose("library")}>the centroid is where the vertex is read</Claim>. At V1 this cuts the farthest point of the cell from{" "}
              {example.paper.farthest.replace(" mm", "")} to {example.library.farthest}.
            </>,
            <>
              <Claim show={() => choose("paper")}>A âncora nomeia a célula</Claim>; <Claim show={() => choose("library")}>o centroide é onde o vértice é lido</Claim>. No V1, isso reduz a distância ao ponto mais distante da célula de{" "}
              {num(example.paper.farthest.replace(" mm", ""))} para {num(example.library.farthest)}.
            </>,
          )}
        </Takeaway>
        <p class="il-note" style="margin:0">
          {w("Ground shape at V1", "Forma no terreno, no V1")} ({w("angle", "ângulo de")} {example.angle}; {w("45° on the projection plane", "45° no plano da projeção")}), {w("from", "da")} itacart {LIBRARY.version}: <code>cell_to_anchor</code>,{" "}
          <code>cell_to_centroid</code>, <code>cell_max_uncertainty</code>.{" "}
          {w(
            "Paper: Frame 4, requirement 12, and Frame 5, requirement 27. How far a written vertex can lie from the centroid: Why › Quantization and uncertainty.",
            "Artigo: Quadro 4, requisito 12, e Quadro 5, requisito 27. A que distância do centroide um vértice gravado pode estar: Por quê › Quantização e incerteza.",
          )}
        </p>
      </div>
    </div>
  );
}
