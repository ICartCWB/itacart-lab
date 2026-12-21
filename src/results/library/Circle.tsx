/** The figure of the page: one circle, counted by three versions of the library on two platforms, and four questions about the count. */
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Bars, Choice, Claim, numberIn, Status, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Circle as Numbers, Version } from "./data";

interface Props {
  lang: Lang;
  title: string;
  numbers: Numbers;
}

const QUESTIONS = ["same", "exact", "cut", "nudged"] as const;
type Question = (typeof QUESTIONS)[number];
/** The class of each question: the platforms, the exact count, and the two that change the circle. */
const LANE: Record<Question, string> = { same: "det", exact: "exa", cut: "cut", nudged: "cut" };

export default function Circle({ lang, title, numbers }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const versions = numbers.versions.map(({ id }) => id);
  const [version, chooseVersion] = useChoice("version", versions, "1.2.2");
  const [question, chooseQuestion] = useChoice("question", QUESTIONS, "same");
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} vertices={numbers.vertices} radius={numbers.radius} /> },
    { id: "versions", name: w("Versions", "Versões"), body: <Versions lang={lang} items={numbers.items} now={numbers.now} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} manifests={numbers.manifests} /> },
  ]);

  const counted = numbers.versions.find(({ id }) => id === version)!;
  const answers = answer(lang, counted, numbers.exact);
  const { heard, read } = answers[question];
  const lanes = (
    <div class="rs-lanes" role="group" aria-label={w("Questions about the count", "Perguntas sobre a contagem")}>
      {QUESTIONS.map((id) => (
        <button type="button" key={id} class={`rs-lane ${LANE[id]}${id === question ? " on" : ""}`} aria-pressed={id === question} onClick={() => chooseQuestion(id)}>
          <span class="q">
            <span class="tag">{answers[id].tag}</span>
            {answers[id].question}
          </span>
          <Status kind={counted.yes[id] ? "ok" : "no"}>{counted.yes[id] ? w("Yes", "Sim") : w("No", "Não")}</Status>
          <span class="d">{answers[id].numbers}</span>
        </button>
      ))}
    </div>
  );
  const { exact, same } = numbers.byVersion;
  const notMeasured = w("not measured", "não medida");

  return (
    <section class="il-stage" aria-label={w("Exploration: one circle, three versions, two platforms", "Exploração: um círculo, três versões, duas plataformas")}>
      <div class="vis rs-vis">
        <p class="cap">
          <b>{w("Test circle", "Círculo de teste")}</b> · itacart {version} · {w("tap a question or a part of the circle", "toque numa pergunta ou numa parte do círculo")}
        </p>
        <div class="rs-split st-split" style="grid-column:1/-1;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)">
          <div class="rs-circfig">
            <Drawing
              lang={lang}
              vertices={num(numbers.vertices)}
              question={question}
              lost={!counted.yes.cut}
              choose={chooseQuestion}
              alt={`${w("Synthetic test circle with a row cut and an oblique cut", "Círculo sintético de teste com um corte ao longo de uma linha e um corte oblíquo")}; itacart ${version}. ${heard} ${read}`}
            />
            <p class="rs-cread" role="status">
              <b>{heard}</b> {read}
            </p>
          </div>
          <div class="st-plain only-wide">{lanes}</div>
        </div>
        <StageTip lang={lang}>
          {w(
            `A synthetic circle of ${numbers.vertices} vertices placed on level-13 centers, counted with each library version on Linux and on Windows. The rows separate two questions: whether the two platforms agree (determinism) and whether the count is the exact half-open count (exactness), plus what happens when the circle is cut or nudged.`,
            `Um círculo sintético de ${num(numbers.vertices)} vértices em centros de células de nível 13, contado por cada versão da biblioteca no Linux e no Windows. As linhas separam duas perguntas: se as duas plataformas concordam (determinismo) e se a contagem é a contagem semiaberta exata (exatidão), além do que acontece quando o círculo é cortado ou levemente deslocado.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div class="only-narrow">
          <p class="ex-lbl">
            <span>{w("Question", "Pergunta")}</span>
          </p>
          {lanes}
        </div>
        <div>
          <p class="ex-lbl">
            <span>{w("History of the count, by version", "História da contagem, por versão")}</span>
          </p>
          <Choice
            label={w("History of the count, by library version", "História da contagem, por versão da biblioteca")}
            class="il-seg"
            options={versions.map((id) => ({ id, label: id }))}
            chosen={version}
            choose={chooseVersion}
          />
        </div>
        <p class="rs-pkcap" style="margin:0">
          {w(`The ${numbers.areaItems} area items of the base at 1 km`, `Os ${num(numbers.areaItems)} itens de área da base a 1 km`)}
        </p>
        <div
          class="rs-vfig"
          role="img"
          aria-label={w(
            `Bars by library version: equal to the exact half-open count in ${exact[1].shown} area items with 1.2.1 and ${exact[2].shown} with 1.2.2; the same count on Linux and Windows in ${same[1].shown} items with 1.2.1 and 1.2.2.`,
            `Barras por versão da biblioteca: igual à contagem semiaberta exata em ${num(exact[1].shown)} itens de área com a 1.2.1 e ${num(exact[2].shown)} com a 1.2.2; mesma contagem no Linux e no Windows em ${num(same[1].shown)} itens com a 1.2.1 e a 1.2.2.`,
          )}
        >
          <p class="rs-sub">{w("Equal to the exact half-open count", "Igual à contagem semiaberta exata")}</p>
          <Bars longest={1} bars={versions.map((id, i) => ({ label: id, shown: exact[i] ? num(exact[i].shown) : notMeasured, length: exact[i]?.part ?? 0, color: "c3", on: id === version }))} />
          <p class="rs-sub">{w("Same count on Linux and Windows", "Mesma contagem no Linux e no Windows")}</p>
          <Bars longest={1} bars={versions.map((id, i) => ({ label: id, shown: `${num(same[i]!.shown)}${i === 0 ? w(" reference", " de referência") : ""}`, length: same[i]!.part, on: id === version }))} />
          <p class="rs-scale">
            <span>0%</span>
            <span>100%</span>
          </p>
        </div>
        <Takeaway lang={lang}>
          <Claim
            show={() => {
              chooseVersion("1.2.0");
              chooseQuestion("cut");
            }}
          >
            {w("Version 1.2.0", "A versão 1.2.0")}
          </Claim>
          {w(" lost cells along a cut; ", " perdia células ao longo de um corte; ")}
          <Claim
            show={() => {
              chooseVersion("1.2.2");
              chooseQuestion("exact");
            }}
          >
            {w("since 1.2.2", "desde a 1.2.2")}
          </Claim>
          {w(`, and in 1.3.0, the count is exact in all ${numbers.areaItems} area items, on Linux and on Windows.`, `, e na 1.3.0, a contagem é exata em todos os ${num(numbers.areaItems)} itens de área, no Linux e no Windows.`)}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

/** What each question asks, its answer in numbers, and the sentence that is read under the circle. */
function answer(lang: Lang, { linux, windows, yes }: Version, exact: string): Record<Question, { tag: string; question: string; numbers: string; heard: string; read: string }> {
  const w = words(lang);
  const num = numberIn(lang);
  const later = windows.transcribed ? w(" (transcribed)", " (transcrita)") : "";
  const n = (key: "count" | "off" | "row" | "oblique" | "nudged") => ({ linux: num(linux[key]), windows: num(windows[key]) });
  const [count, off, row, oblique, nudged, all] = [n("count"), n("off"), num(linux.row), num(linux.oblique), n("nudged"), num(exact)];
  return {
    same: {
      tag: w("Determinism", "Determinismo"),
      question: w("Same count on Linux and Windows?", "Mesma contagem no Linux e no Windows?"),
      numbers: yes.same ? w(`${count.linux} on both`, `${count.linux} nos dois`) : `Linux ${count.linux} · Windows ${count.windows}${later}`,
      heard: yes.same ? w("Same on both platforms.", "Igual nas duas plataformas.") : w("Not the same on the two platforms.", "Diferente nas duas plataformas."),
      read: w(`Linux counts ${count.linux} cells and Windows ${count.windows}${later}.`, `O Linux conta ${count.linux} células e o Windows, ${count.windows}${later}.`),
    },
    exact: {
      tag: w("Exactness", "Exatidão"),
      question: w("Equal to the exact half-open count?", "Igual à contagem semiaberta exata?"),
      numbers: yes.exact ? w(`${all}, the exact count, on both`, `${all}, a contagem exata, nos dois`) : w(`Linux ${off.linux} · Windows ${off.windows} cells from ${all}`, `Linux ${off.linux} · Windows ${off.windows} células em relação a ${all}`),
      heard: yes.exact ? w("Exact.", "Exata.") : w("Not exact.", "Não é exata."),
      read: yes.exact
        ? w(`The exact half-open count is ${all} cells, and both platforms give it.`, `A contagem semiaberta exata é de ${all} células, e as duas plataformas chegam a ela.`)
        : w(`The exact half-open count is ${all} cells; Linux is ${off.linux} cells off and Windows ${off.windows}.`, `A contagem semiaberta exata é de ${all} células; a diferença é de ${off.linux} células no Linux e de ${off.windows} no Windows.`),
    },
    cut: {
      tag: w("Additivity", "Aditividade"),
      question: w("Do the parts of a cut add up to the whole?", "As partes de um corte somam o todo?"),
      numbers: yes.cut ? w(`row cut ${row} · oblique cut ${oblique}`, `corte na linha ${row} · corte oblíquo ${oblique}`) : w(`row cut ${row} cells · oblique cut ${oblique}`, `corte na linha ${row} células · corte oblíquo ${oblique}`),
      heard: yes.cut ? w("The parts add up to the whole.", "As partes somam o todo.") : w("Cells are lost on the cut.", "Células se perdem no corte."),
      read:
        w(`Parts minus whole: ${row} along the row and ${oblique} along the oblique line`, `Partes menos o todo: ${row} ao longo da linha e ${oblique} ao longo da oblíqua`) +
        (yes.cut ? "." : w("; the cells on the row cut belong to neither part.", "; as células sobre o corte na linha não ficam em nenhuma das partes.")),
    },
    nudged: {
      tag: w("Robustness", "Robustez"),
      question: w("Same count with each vertex moved ±1 ulp?", "Mesma contagem com cada vértice deslocado ±1 ulp?"),
      numbers: yes.nudged ? w(`change ${nudged.linux} on both`, `variação ${nudged.linux} nos dois`) : w(`Linux ${nudged.linux} · Windows ${nudged.windows} cells`, `Linux ${nudged.linux} · Windows ${nudged.windows} células`),
      heard: yes.nudged ? w("Unchanged.", "Sem mudança.") : w("The count moves.", "A contagem se move."),
      read: w(
        `With every vertex moved by one unit in the last place, the count changes by ${nudged.linux} on Linux and ${nudged.windows} on Windows.`,
        `Com cada vértice deslocado de uma unidade na última casa, a contagem varia ${nudged.linux} no Linux e ${nudged.windows} no Windows.`,
      ),
    },
  };
}

const [WIDTH, HEIGHT, X, Y, RADIUS] = [300, 236, 150, 112, 92];
const at = (turn: number, away = RADIUS) => ({ x: X + away * Math.cos(turn), y: Y - away * Math.sin(turn) });
const px = (length: number) => length.toFixed(1);
const ROW = Y - 26;
const REACH = Math.sqrt(RADIUS ** 2 - 26 ** 2);
const FROM = at((218 * Math.PI) / 180);
const TO = at((42 * Math.PI) / 180);
const DOTS = Array.from({ length: 48 }, (_, i) => at((2 * Math.PI * i) / 48));

/** The circle. The part that the question asks about lights up, and each part asks its question when it is pressed. */
function Drawing({ lang, alt, vertices, question, lost, choose }: { lang: Lang; alt: string; vertices: string; question: Question; lost: boolean; choose: (question: Question) => void }) {
  const w = words(lang);
  const lit = (name: string, on: boolean) => `${name}${on ? " on" : ""}`;
  const spots: readonly (readonly [Question, string, string, string])[] = [
    ["exact", "64.0", "66.0", w("The count of the circle", "A contagem do círculo")],
    ["cut", "70.0", "36.4", w("The cut along a row", "O corte ao longo de uma linha")],
    ["cut", "36.0", "64.6", w("The oblique cut", "O corte oblíquo")],
    ["nudged", "50.0", "87.6", w("The vertices of the outline", "Os vértices do contorno")],
  ];
  return (
    <div class="rs-fig">
      <svg class="rs-ch rs-circ" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={alt}>
        <circle class={lit("cz-in", question === "same" || question === "exact")} cx={X} cy={Y} r={RADIUS} />
        <rect class={lit("cz-lost", question === "cut" && lost)} x={px(X - REACH)} y={ROW - 5} width={px(2 * REACH)} height="10" rx="2" />
        <line class={lit("cz-row", question === "cut")} x1={px(X - REACH)} y1={ROW} x2={px(X + REACH)} y2={ROW} />
        <line class={lit("cz-obl", question === "cut")} x1={px(FROM.x)} y1={px(FROM.y)} x2={px(TO.x)} y2={px(TO.y)} />
        <circle class={lit("cz-ol", question === "nudged")} cx={X} cy={Y} r={RADIUS} />
        <g class={lit("cz-vx", question === "nudged")}>
          {DOTS.map(({ x, y }, i) => (
            <circle key={i} cx={px(x)} cy={px(y)} r="2.6" />
          ))}
        </g>
        <text x={px(X + REACH + 5)} y={ROW + 4} class="v">
          {w("row", "linha")}
        </text>
        <text x={px(TO.x + 4)} y={px(TO.y - 4)} class="v">
          {w("oblique", "oblíquo")}
        </text>
        <text x={X} y={HEIGHT - 6} text-anchor="middle">
          {w(`synthetic · ${vertices} vertices on cell centers`, `sintético · ${vertices} vértices em centros de células`)}
        </text>
      </svg>
      <div class="rs-hits">
        {spots.map(([asks, left, top, label]) => (
          <button
            class="rs-hot"
            type="button"
            key={label}
            style={`left:${left}%;top:${top}%`}
            aria-label={label}
            aria-pressed={asks === question || (asks === "exact" && question === "same")}
            onClick={() => choose(asks)}
          />
        ))}
      </div>
    </div>
  );
}

function Method({ lang, vertices, radius }: { lang: Lang; vertices: string; radius: string }) {
  const w = words(lang);
  return (
    <>
      <p>
        {w(`Test circle: ${vertices} vertices on `, `Círculo de teste: ${numberIn(lang)(vertices)} vértices em centros de `)}
        <Term id="level13" lang={lang}>
          {w("level-13", "nível 13")}
        </Term>
        {w(
          ` centers near 47° W, 22° S, radius ${radius} cells; the exact half-open count computed in whole numbers. Each version counted it on Linux and on Windows, whole and cut in two, and with every vertex moved by one unit in the last place.`,
          `, perto de 47° W, 22° S, com raio de ${numberIn(lang)(radius)} células; a contagem semiaberta exata é calculada em números inteiros. Cada versão o contou no Linux e no Windows, inteiro e cortado em dois, e com cada vértice deslocado de uma unidade na última casa.`,
        )}
      </p>
      <p>
        {w(
          "Versions 1.2.2 and 1.3.0 count the polygon formed by the cells stored in the blob, with straight edges on the grid plane, in whole numbers from the cell indices: no trigonometry, no floating point and no second densification. A center on the outline belongs to exactly one cell side.",
          "As versões 1.2.2 e 1.3.0 contam o polígono formado pelas células guardadas no blob, com arestas retas no plano da grade, em números inteiros, a partir dos índices das células: sem trigonometria, sem ponto flutuante e sem uma segunda densificação. Um centro sobre o contorno pertence a exatamente um dos lados.",
        )}
      </p>
    </>
  );
}

function Versions({ lang, items, now }: { lang: Lang; items: string; now: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  return (
    <>
      <p>
        {w(
          "1.2.0 decided centers on the outline by the last bits of the floating point, so the count depended on the platform, and a cut along a row lost the cells of the cut. 1.2.1 moved the test point by a fixed amount and became the same on both platforms, with small deterministic deviations from the exact rule. 1.2.2 is exact. The version comparison uses the base at 1 km, so that the three versions count the same blobs; the screens elsewhere use the base at 500 m.",
          "A 1.2.0 decidia os centros sobre o contorno pelos últimos bits do ponto flutuante: a contagem dependia da plataforma, e um corte ao longo de uma linha perdia as células do corte. A 1.2.1 deslocou o ponto de teste por uma quantidade fixa e ficou igual nas duas plataformas, com pequenos desvios determinísticos da regra exata. A 1.2.2 é exata. A comparação entre versões usa a base a 1 km, para que as três contem os mesmos blobs; as outras páginas usam a base a 500 m.",
        )}
      </p>
      <p>
        {w(
          `Version 1.3.0, the version of every other result, gives the same blobs and the same counts as version 1.2.2 in all ${items} items of the base at 500 m, on Linux and on Windows, and counts this circle exactly: ${now} cells. Every other result on this site is of version 1.3.0.`,
          `A versão 1.3.0, a de todos os outros resultados, dá os mesmos blobs e as mesmas contagens que a versão 1.2.2 em todos os ${num(items)} itens da base a 500 m, no Linux e no Windows, e conta este círculo com exatidão: ${num(now)} células. Todos os outros resultados deste site são da versão 1.3.0.`,
        )}
      </p>
    </>
  );
}

function Sources({ lang, manifests }: { lang: Lang; manifests: Numbers["manifests"] }) {
  const w = words(lang);
  return (
    <p>
      {w("Frozen results: the grid, conformance and geodesics (manifest ", "Resultados congelados: a grade, a conformidade e as geodésicas (manifesto ")}
      <code>{manifests.grid}</code>
      {w("); the token count in three library versions (", "); a contagem de tokens em três versões da biblioteca (")}
      <code>{manifests.versions}</code>
      {w("); the base at 500 m (", "); a base a 500 m (")}
      <code>{manifests.base}</code>
      {w("); the reproduction with version 1.3.0 (", "); a reprodução com a versão 1.3.0 (")}
      <code>{manifests.again}</code>).
    </p>
  );
}
