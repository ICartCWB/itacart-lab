/** The figure of the page: the ring of the zoo as a spelling writes it, and the six steps that lead from any spelling to one sequence of cells. */
import example from "../../generated/example/canonicalization.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, Takeaway } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice, useWhole } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY, LINKS } from "../../site/text";

const VERTICES = ["V1", "V2", "V3", "V4", "V5", "V6", "V7"] as const;
type Vertex = (typeof VERTICES)[number];
const DIRECTIONS = ["counterclockwise", "clockwise"] as const;
type Direction = (typeof DIRECTIONS)[number];
type Decimals = keyof typeof example.orders;
const DECIMALS = example.decimals as Decimals[];
const MOST = DECIMALS[0]!;
const LEAST = DECIMALS[DECIMALS.length - 1]!;
const { counts, drawing, step: limit } = example;
const { longest } = drawing;
const edge = `${longest.from}–${longest.to}`;
/** The steps by their number, from 1. */
const DENSIFY = 3;
const CELLS = 4;
const STEPS = 6;

export default function Steps({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const [step, go] = useWhole("step", 1, STEPS, 1);
  const [start, chooseStart] = useChoice<Vertex>("start", VERTICES, "V1");
  const [direction, chooseDirection] = useChoice<Direction>("direction", DIRECTIONS, "counterclockwise");
  const [decimals, chooseDecimals] = useChoice<Decimals>("decimals", DECIMALS, MOST);
  const deeper = useDeeper([
    { id: "pipeline", name: w("Pipeline", "Etapas"), body: <Pipeline lang={lang} /> },
    { id: "order", name: w("Why this order", "Por que nesta ordem"), body: <Order lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const clockwise = direction === "clockwise";
  const first = VERTICES.indexOf(start);
  const turned = (way: number) => VERTICES.map((_, i) => VERTICES[(first + way * i + VERTICES.length) % VERTICES.length]!);
  const order: readonly string[] = step > CELLS ? example.orders[decimals] : turned(step === 1 && clockwise ? -1 : 1);
  const moved = step >= CELLS && example.moved[decimals] > 0;
  const said = [
    w("Read: the spelling is decoded to coordinates; its format and its writer are gone at this point.", "Leitura: a grafia é decodificada em coordenadas; o formato e o programa que a escreveu já não contam aqui."),
    w(
      "Direction: ingestion sets the ring counter-clockwise (RFC 7946), keeping its first vertex. The library itself never reverses a ring.",
      "Sentido: a ingestão põe o anel no sentido anti-horário (RFC 7946) e mantém o seu primeiro vértice. A biblioteca nunca inverte um anel.",
    ),
    w(
      `Densify: before the cells are taken, every edge longer than M = ${limit} is split along the geodesic into equal pieces. The zoo's longest edge, ${edge}, is ${longest.length}, so no vertex is added; for a long edge, see More to explore › Long edges, declared.`,
      `Densificação: antes de tomar as células, toda aresta maior que M = ${limit} é dividida ao longo da geodésica em partes iguais. A maior aresta do zoológico, ${edge}, tem ${longest.length}, e por isso nenhum vértice é acrescentado; para uma aresta longa, veja Mais para explorar › Arestas longas, declaradas.`,
    ),
    w("Cells: each vertex becomes the level-13 cell that contains it, placed at the cell's centroid.", "Células: cada vértice vira a célula de nível 13 que o contém, posto no centroide da célula."),
    w("Start: the ring is rotated to begin at its least cell, comparing identifiers as text.", "Início: o anel é girado para começar na sua menor célula, comparando os identificadores como texto."),
    w("Sequence: the order the GeometryBlob stores. The same geometry gives the same sequence.", "Sequência: a ordem que o GeometryBlob guarda. A mesma geometria dá a mesma sequência.") +
      (moved ? w(` With ${LEAST} decimals the cells changed: another sequence.`, ` Com ${LEAST} casas decimais as células mudaram: outra sequência.`) : ""),
  ];
  const names = [w("Read", "Leitura"), w("Direction", "Sentido"), w("Densify", "Densificação"), w("Cells", "Células"), w("Start", "Início"), w("Sequence", "Sequência")];
  const ways = { counterclockwise: w("Counter-clockwise", "Anti-horário"), clockwise: w("Clockwise", "Horário") };
  const way = step === 1 ? `${clockwise ? "↻" : "↺"} ${ways[direction].toLowerCase()}, ${w("as written", "como escrito")}` : `↺ ${ways.counterclockwise.toLowerCase()}`;
  const show = (choices: { start?: Vertex; direction?: Direction; decimals: Decimals }) => () => {
    if (choices.start) chooseStart(choices.start);
    if (choices.direction) chooseDirection(choices.direction);
    chooseDecimals(choices.decimals);
    go(STEPS);
  };
  const kept = DECIMALS.filter((one) => example.which[one] === 0).join(w(" or ", " ou "));

  return (
    <section class="il-stage" aria-label={w("Exploration: from a spelling to one sequence of cells", "Exploração: de uma grafia a uma sequência de células")}>
      <div class="vis">
        <div class="pz-fig">
          <svg
            viewBox="0 0 360 250"
            role="img"
            aria-label={w(
              `The zoo ring of seven vertices; this spelling starts at ${start}, ${ways[direction].toLowerCase()}.`,
              `O anel de sete vértices do zoológico; esta grafia começa no ${start}, no sentido ${ways[direction].toLowerCase()}.`,
            )}
            style="max-width:420px;margin:0 auto"
          >
            <path class="m-poly" d={drawing.ring} style="fill:rgb(53 195 177 / .12);stroke:#35c3b1;stroke-width:2" />
            {VERTICES.map((name, i) => {
              const [x, y] = drawing.vertices[i] as [number, number];
              const [u, v] = drawing.names[i] as [number, number];
              return (
                <>
                  <rect class={`pz-vtx${name === order[0] ? " on" : ""}`} x={(x - 6).toFixed(1)} y={(y - 6).toFixed(1)} width="12" height="12" rx="2" />
                  <text class="pz-klbl" x={u} y={v} style="font-size:12px">
                    {name}
                  </text>
                </>
              );
            })}
            {step === DENSIFY && (
              <g>
                <path d={longest.d} style="fill:none;stroke:#ef8354;stroke-width:4;stroke-linecap:round" />
                <text class="pz-klbl on" x={longest.at[0]} y={longest.at[1]} style="font-size:12px;text-anchor:start">
                  {edge} · {longest.length}
                </text>
              </g>
            )}
          </svg>
          <p class="cap">
            <b>
              {w("Step", "Etapa")} {step} / {STEPS}
            </b>{" "}
            · {names[step - 1]} · {way}
          </p>
          <ul class="pz-seq" aria-label={w("Vertices in order", "Vértices em ordem")}>
            {order.map((name, i) => (
              <li key={name} class={`${i === 0 ? "first" : ""}${moved ? " moved" : ""}`}>
                {name}
              </li>
            ))}
          </ul>
          {moved && (
            <p class="pz-note-d">
              {w(
                <>
                  <b>Other cells.</b> With {LEAST} decimals all seven vertices fall into other level-13 cells: another sequence and another hash, because the geometry changed.
                </>,
                <>
                  <b>Outras células.</b> Com {LEAST} casas decimais, os sete vértices caem em outras células de nível 13: outra sequência e outro hash, porque a geometria mudou.
                </>,
              )}
            </p>
          )}
          {step === DENSIFY && (
            <p class="pz-note-d">
              {w(
                <>
                  <b>No vertex added.</b> Every edge is shorter than <i>M</i> = {limit}.
                </>,
                <>
                  <b>Nenhum vértice acrescentado.</b> Toda aresta é menor que <i>M</i> = {limit}.
                </>,
              )}
            </p>
          )}
        </div>
        <StageTip lang={lang}>
          {w(
            `Top: the zoo ring with its seven vertices; the orange one is where the order of the current step begins. At Densify, the longest edge is marked: it is shorter than the step M, so no vertex is added. Bottom: the vertices in that order. With ${LEAST} decimals the vertices move by a few centimeters and fall into other cells, so the sequence is another one.`,
            `Em cima: o anel do zoológico com os seus sete vértices; o laranja é onde começa a ordem da etapa atual. Em Densificação, a maior aresta fica marcada: ela é menor que o passo M, e por isso nenhum vértice é acrescentado. Embaixo: os vértices nessa ordem. Com ${LEAST} casas decimais, os vértices se movem alguns centímetros e caem em outras células, e por isso a sequência é outra.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div class="il-steps" role="group" aria-label={w("The six steps", "As seis etapas")}>
          <ol>
            {names.map((name, i) => (
              <li key={name}>
                <button type="button" aria-label={`${i + 1}: ${name}`} aria-current={step === i + 1 ? "step" : "false"} onClick={() => go(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <p class="say" aria-live="polite">
            {said[step - 1]}
          </p>
          <div class="nav">
            <button class="il-btn" type="button" aria-disabled={step === 1} onClick={() => go(Math.max(1, step - 1))}>
              {w("Back", "Voltar")}
            </button>
            <button class="il-btn primary" type="button" aria-disabled={step === STEPS} onClick={() => go(Math.min(STEPS, step + 1))}>
              {w("Next", "Avançar")}
            </button>
          </div>
        </div>
        <div class="pz-inp" role="group" aria-label={w("Change how the ring is written", "Mude como o anel é escrito")}>
          <p class="pz-inp-h">{w("Change how the ring is written", "Mude como o anel é escrito")}</p>
          <div>
            <p class="ex-lbl">{w("Starts at", "Começa em")}</p>
            <Choice class="il-seg" style="flex-wrap:wrap" label={w("Starting vertex", "Vértice inicial")} options={VERTICES.map((id) => ({ id, label: id }))} chosen={start} choose={chooseStart} />
          </div>
          <div>
            <p class="ex-lbl">{w("Direction", "Sentido")}</p>
            <Choice class="il-seg" label={w("Direction", "Sentido")} options={DIRECTIONS.map((id) => ({ id, label: ways[id] }))} chosen={direction} choose={chooseDirection} />
          </div>
          <div>
            <p class="ex-lbl">{w("Decimals", "Casas decimais")}</p>
            <Choice class="il-seg" label={w("Decimals", "Casas decimais")} options={DECIMALS.map((id) => ({ id, label: id }))} chosen={decimals} choose={chooseDecimals} />
          </div>
        </div>
        <Facts>
          {[
            [w("Spellings of this ring", "Grafias deste anel"), example.spellings],
            [w("Sequences they give", "Sequências que elas dão"), example.sequences],
            [
              w("This spelling", "Esta grafia"),
              example.which[decimals] === 0 ? w(`sequence A (${kept} decimals)`, `sequência A (${kept} casas)`) : w(`sequence B (${String(LEAST)} decimals)`, `sequência B (${String(LEAST)} casas)`),
            ],
          ]}
        </Facts>
        <p class="il-note" style="margin:-6px 0 0">
          {w(
            `${example.spellings} = ${counts.starts} starts × ${counts.directions} directions × ${counts.formats} formats × ${counts.writers} writers × ${counts.decimals} decimals, as in Why › Geometric equivalence.`,
            `${example.spellings} = ${counts.starts} inícios × ${counts.directions} sentidos × ${counts.formats} formatos × ${counts.writers} programas × ${counts.decimals} precisões, como em Por quê › Equivalência geométrica.`,
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              <Claim show={show({ start: "V5", direction: "clockwise", decimals: MOST })}>Start, direction</Claim>, part order and writer change only the spelling, and ingestion and canonicalization give them one sequence;{" "}
              <Claim show={show({ decimals: LEAST })}>fewer decimals</Claim> move the vertices, so the sequence changes.
            </>,
            <>
              <Claim show={show({ start: "V5", direction: "clockwise", decimals: MOST })}>Início, sentido</Claim>, ordem das partes e programa mudam só a grafia, e a ingestão e a canonização dão a todas uma só sequência;{" "}
              <Claim show={show({ decimals: LEAST })}>menos casas decimais</Claim> movem os vértices, e por isso a sequência muda.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Pipeline = ({ lang }: { lang: Lang }) =>
  words(lang)(
    <ol style="margin:0;padding-left:20px">
      <li>
        <b>Ingest.</b> GeoJSON in WGS 84 longitude and latitude (CRS84 or EPSG:4326), or SIRGAS 2000 (EPSG:4674) with its frame recorded; projected systems are refused; heights are dropped.
      </li>
      <li>
        <b>Orient.</b> Exterior rings counter-clockwise, holes clockwise (RFC 7946), before any vertex is mapped.
      </li>
      <li>
        <b>Densify.</b> Edges longer than <i>M</i> split into ⌊<i>d</i>/<i>M</i>⌋ + 1 pieces along the geodesic (Vincenty).
      </li>
      <li>
        <b>Cells.</b> Each vertex, original or added, to its level-13 cell.
      </li>
      <li>
        <b>Canonicalize.</b> Each ring rotated to start at its least cell; lines and parts ordered by the application.
      </li>
      <li>
        <b>Encode.</b> The GeometryBlob (03).
      </li>
    </ol>,
    <ol style="margin:0;padding-left:20px">
      <li>
        <b>Ingestão.</b> GeoJSON em longitude e latitude WGS 84 (CRS84 ou EPSG:4326), ou em SIRGAS 2000 (EPSG:4674), com o referencial registrado; sistemas projetados são recusados; as alturas são descartadas.
      </li>
      <li>
        <b>Orientação.</b> Anéis externos no sentido anti-horário e buracos no horário (RFC 7946), antes de mapear qualquer vértice.
      </li>
      <li>
        <b>Densificação.</b> Arestas maiores que <i>M</i> divididas em ⌊<i>d</i>/<i>M</i>⌋ + 1 partes ao longo da geodésica (Vincenty).
      </li>
      <li>
        <b>Células.</b> Cada vértice, original ou acrescentado, à sua célula de nível 13.
      </li>
      <li>
        <b>Canonização.</b> Cada anel girado para começar na sua menor célula; linhas e partes ordenadas pela aplicação.
      </li>
      <li>
        <b>Codificação.</b> O GeometryBlob (03).
      </li>
    </ol>,
  );

const Order = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        {w(
          "The direction is fixed at ingestion because the library keeps the winding it receives: reversing a ring changes its meaning and its hash, while rotating only changes its spelling. The ordering key is the identifier as text, which for cells of one level is also the order of their binary keys.",
          "O sentido é fixado na ingestão porque a biblioteca mantém o sentido que recebe: inverter um anel muda o seu significado e o seu hash, enquanto girá-lo só muda a grafia. A chave da ordem é o identificador como texto, que, para células de um mesmo nível, é também a ordem das suas chaves binárias.",
        )}
      </p>
      <p>
        {w(
          "The same rules would apply to integer coordinates: one spelling comes from canonicalization, not from the grid (Results › Contribution of the grid).",
          "As mesmas regras valeriam para coordenadas inteiras: a grafia única vem da canonização, e não da grade (Resultados › Contribuição da grade).",
        )}
      </p>
    </>
  );
};

const Sources = ({ lang }: { lang: Lang }) =>
  words(lang)(
    <p>
      itacart {LIBRARY.version}: <code>canonicalize_rings</code> and <code>encode_geometry</code>; <a href={LINKS.documentation}>documentation</a>. Application rules: ingestion (ring orientation, accepted reference systems) and vertex extraction (line direction,
      order of parts). RFC 7946 (GeoJSON) for ring orientation. Silva, Dietzsch and Shiguemori (2025): vertex representation (Fig. 7b) and representative position (Frames 4 and 5).
    </p>,
    <p>
      itacart {LIBRARY.version}: <code>canonicalize_rings</code> e <code>encode_geometry</code>; <a href={LINKS.documentation}>documentação</a>. Regras da aplicação: ingestão (orientação dos anéis, sistemas de referência aceitos) e extração dos vértices
      (sentido das linhas, ordem das partes). RFC 7946 (GeoJSON) para a orientação dos anéis. Silva, Dietzsch e Shiguemori (2025): representação dos vértices (Fig. 7b) e posição representativa (Quadros 4 e 5).
    </p>,
  );
