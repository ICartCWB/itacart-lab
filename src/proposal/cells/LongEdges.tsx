/** A long edge divided along the geodesic: how many pieces a step gives, and how far a straight reading of each piece is from the geodesic. */
import example from "../../generated/example/canonicalization-edges.json";
import { Choice, Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY } from "../../site/text";

/** The choices by the names that they have in the address: 2.5 km is “2.5km”. */
const id = (text: string) => text.replace(/[ ,]/g, "");
const LENGTHS = example.lengths.map(id);
const STEPS = example.steps.map(id);

export default function LongEdges({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [length, chooseLength] = useChoice("length", LENGTHS, LENGTHS[1]!);
  const [step, chooseStep] = useChoice("max", STEPS, STEPS[STEPS.length - 1]!);
  const [i, k] = [LENGTHS.indexOf(length), STEPS.indexOf(step)];
  const edge = example.edges[i * STEPS.length + k]!;
  const [lengthText, stepText] = [num(example.lengths[i]!), num(example.steps[k]!)];
  const whole = edge.pieces === 1;
  const about = w(`${lengthText} along ${example.latitude} · step ${stepText}`, `${lengthText} ao longo de ${example.latitude} · passo de ${stepText}`);
  const show = (one: number, other: number) => () => {
    chooseLength(LENGTHS[one]!);
    chooseStep(STEPS[other]!);
  };
  const tick = (text: string) => <span key={text}>{text}</span>;
  return (
    <div class="ex-mini pz-compact">
      <div class="vis">
        <div class="pz-mini">
          <p class="cap">
            <b>{about}</b>
          </p>
          <svg
            class="pz-mini-svg"
            viewBox="0 0 320 150"
            role="img"
            aria-label={w(
              `An edge from A to B: ${about}. ${whole ? "No vertex is added." : `${edge.added} vertices are added along the geodesic.`}`,
              `Uma aresta de A a B: ${about}. ${whole ? "Nenhum vértice é acrescentado." : `Vértices acrescentados ao longo da geodésica: ${edge.added}.`}`,
            )}
          >
            <path class="pz-pl" d="M20 44 H300" />
            <path class="pz-geo" d="M20 44 Q160 132 300 44" />
            <path class="pz-chord" d={edge.chord} />
            <path class="pz-dots" d={edge.dots} />
            <circle class="m-v" cx="20" cy="44" r="5" />
            <circle class="m-v" cx="300" cy="44" r="5" />
            <text class="m-lbl b" x="12" y="49" text-anchor="end">
              A
            </text>
            <text class="m-lbl b" x="308" y="49">
              B
            </text>
            <text class="m-lbl" x="160" y="32" text-anchor="middle">
              {w("straight on the plane", "reta no plano")}
            </text>
            <text class="m-lbl b" x="160" y="110" text-anchor="middle">
              {w("geodesic", "geodésica")}
            </text>
            <text class="m-lbl" x="300" y="142" text-anchor="end">
              {w("bulge not to scale", "curvatura fora de escala")}
            </text>
          </svg>
        </div>
        <div class="ex-meters pz-meters">
          <div class="ex-meter">
            <p class="t">
              {w("Gap, whole edge", "Afastamento, aresta inteira")}
              <span>{w("largest distance between the geodesic and the straight segment", "maior distância entre a geodésica e o segmento reto")}</span>
            </p>
            <p class="v">
              <span>{num(edge.whole)}</span>
            </p>
            <div class="track">
              <div class="bar words" style={`width:${edge.wide[0]}%`} />
            </div>
          </div>
          <div class="ex-meter">
            <p class="t">
              {w("Gap, step", "Afastamento, passo de")} {stepText}
            </p>
            <p class="v">
              <span>{num(edge.gap)}</span>
            </p>
            <div class="track">
              <div class="bar code" style={`width:${edge.wide[1]}%`} />
            </div>
            <p class="ticks">{example.ticks.map(tick)}</p>
          </div>
        </div>
      </div>
      <div class="side">
        <div>
          <p class="ex-lbl">{w("Edge length", "Comprimento da aresta")}</p>
          <Choice class="il-seg" style="flex-wrap:wrap" label={w("Edge length", "Comprimento da aresta")} options={LENGTHS.map((one, at) => ({ id: one, label: num(example.lengths[at]!) }))} chosen={length} choose={chooseLength} />
        </div>
        <div>
          <p class="ex-lbl">
            <span>
              {w("Step", "Passo")} <i>M</i> (<code>max_segment_m</code>)
            </span>
          </p>
          <Choice class="il-seg" style="flex-wrap:wrap" label={w("Step", "Passo")} options={STEPS.map((one, at) => ({ id: one, label: num(example.steps[at]!) }))} chosen={step} choose={chooseStep} />
        </div>
        <Facts class="ex-facts4">
          {[
            [
              <>
                {w("Pieces", "Partes")}{" "}
                <span style="text-transform:none">
                  (⌊<i>d</i>/<i>M</i>⌋ + 1)
                </span>
              </>,
              edge.pieces,
            ],
            [w("Vertices added", "Vértices acrescentados"), edge.added],
            [w("Piece length", "Comprimento da parte"), num(edge.piece)],
            [w("Header field", "Campo do cabeçalho"), num(edge.header)],
          ]}
        </Facts>
        {whole && (
          <p class="il-note" style="margin:-4px 0 0">
            {w("The edge is not longer than the step: no vertex is added.", "A aresta não é maior que o passo: nenhum vértice é acrescentado.")}
          </p>
        )}
        <p style="margin:0">
          {w(
            <>
              Before the cells are taken, every edge longer than <i>M</i> is split along the geodesic into equal pieces; between two vertices, any software may draw a straight segment, and the gap shrinks with the square of the piece. The{" "}
              <Term id="geometryBlob" lang={lang}>
                GeometryBlob
              </Term>{" "}
              header declares the edge model (WGS 84 geodesic), the densification (orthodromic,{" "}
              <Term id="vincenty" lang={lang}>
                Vincenty
              </Term>
              ) and <i>M</i>: {example.steps[2]} by default in the library, {example.steps[3]} in the application.
            </>,
            <>
              Antes de tomar as células, toda aresta maior que <i>M</i> é dividida ao longo da geodésica em partes iguais; entre dois vértices, qualquer programa pode traçar um segmento reto, e o afastamento diminui com o quadrado da parte. O cabeçalho do{" "}
              <Term id="geometryBlob" lang={lang}>
                GeometryBlob
              </Term>{" "}
              declara o modelo de aresta (geodésica no WGS 84), a densificação (ortodrômica,{" "}
              <Term id="vincenty" lang={lang}>
                Vincenty
              </Term>
              ) e <i>M</i>: {num(example.steps[2]!)} por padrão na biblioteca, {example.steps[3]} na aplicação.
            </>,
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Densification bounds how far a straight reading can stray from the declared geodesic: <Claim show={show(2, 3)}>millimeters with the step of the application</Claim>, while <Claim show={show(0, 0)}>an edge shorter than the step</Claim> stays whole.
              The step is part of the header, so another step gives another GeometryBlob. Why the reading matters: Why › Area and implicit choices.
            </>,
            <>
              A densificação limita quanto uma leitura reta pode se afastar da geodésica declarada: <Claim show={show(2, 3)}>milímetros com o passo da aplicação</Claim>, enquanto <Claim show={show(0, 0)}>uma aresta menor que o passo</Claim> fica inteira. O
              passo faz parte do cabeçalho, e por isso outro passo dá outro GeometryBlob. Por que a leitura importa: Por quê › Área e escolhas implícitas.
            </>,
          )}
        </Takeaway>
        <p class="il-note" style="margin:0">
          {w(`An east–west edge along ${example.latitude}, densified with itacart ${LIBRARY.version} (`, `Uma aresta leste–oeste ao longo de ${example.latitude}, densificada com a itacart ${LIBRARY.version} (`)}
          <code>densify_segment</code>
          {w(") at build; gaps measured on the projection plane. Illustrative values.", ") na construção do site; afastamentos medidos no plano da projeção. Valores ilustrativos.")}
        </p>
      </div>
    </div>
  );
}
