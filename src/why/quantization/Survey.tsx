/** The cell of a vertex beside the accuracy of the survey that measured it: three quantities, and which one each choice changes. */
import example from "../../generated/example/quantization-survey.json";
import { Icon } from "../../kit/Icon";
import { Facts, numberIn, Takeaway } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { useWhole } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";
import { useVertex } from "../Vertices";

const { accuracies, levels, cells } = example;
const position = (meters: number) => accuracies.findIndex((accuracy) => accuracy.meters === meters);
const FIRST = { accuracy: position(0.02), level: levels.length };

/** The drawing has the largest of the two in its box. The corners of the cell come in ten thousandths of its side, from the vertex. */
function drawing(places: readonly number[], side: number, accuracy: number) {
  const meters = places.map((place) => (place * side) / 10000);
  const corners = meters.slice(0, 8);
  const scale = 160 / Math.max(accuracy, ...corners.map(Math.abs));
  const at = (i: number) => `${(200 + meters[i]! * scale).toFixed(1)} ${(200 - meters[i + 1]! * scale).toFixed(1)}`;
  const [x, y] = at(8).split(" ");
  return { cell: `M${[0, 2, 4, 6].map(at).join(" L")} Z`, x, y, radius: (accuracy * scale).toFixed(1) };
}

export default function Survey({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [vertex] = useVertex();
  const [at, chooseAccuracy] = useWhole("accuracy", 0, accuracies.length - 1, FIRST.accuracy);
  const [level, chooseLevel] = useWhole("level", 1, levels.length, FIRST.level);
  const accuracy = accuracies[at]!;
  const { side, meters, reach, compared } = levels[level - 1]!;
  const figure = drawing(cells[vertex][level - 1]!, meters, accuracy.meters);
  const share = compared[at]!;
  const finest = levels.at(-1)!;

  const verdicts: Record<string, string> = {
    "much finer": w(
      "The cell is much finer than the survey: indexing at this level adds little to the error already in the measurement.",
      "A célula é muito mais fina que o levantamento: indexar neste nível acrescenta pouco ao erro que a medição já tem.",
    ),
    comparable: w(
      "The cell is about as large as the survey uncertainty: indexing adds an error comparable to the measurement itself.",
      "A célula tem o tamanho da incerteza do levantamento: indexar acrescenta um erro comparável ao da medição.",
    ),
    coarser: w(
      "The cell is coarser than the survey: written as this cell, the vertex loses information the measurement had.",
      "A célula é mais grossa que o levantamento: escrito como esta célula, o vértice perde informação que a medição tinha.",
    ),
  };
  const finer = w(
    `The cell is finer than the survey: written as this cell, the vertex can move by up to ${reach}, ${share} of the stated accuracy.`,
    `A célula é mais fina que o levantamento: escrito como esta célula, o vértice pode se deslocar até ${num(reach)}, ${share} da acurácia declarada.`,
  );
  const names = { accuracy: w("Survey accuracy", "Acurácia do levantamento"), level: w("Level", "Nível") };

  return (
    <div class="ex-mini">
      <div class="vis">
        <svg class="m-svg" viewBox="0 0 400 400" role="img" aria-label={w("How does the cell compare with the survey?", "Como a célula se compara com o levantamento?")}>
          <path class="m-cell" d={figure.cell} />
          <circle class="m-acc" cx="200" cy="200" r={figure.radius} />
          <circle class="m-c" cx={figure.x} cy={figure.y} r="5" />
          <circle class="m-v" cx="200" cy="200" r="5" />
        </svg>
        <Marks>
          {[
            ["ka", names.accuracy],
            ["kc", `${names.level} ${level}`],
            ["kv", w("stored vertex", "vértice guardado")],
          ]}
        </Marks>
      </div>
      <div class="side">
        <Slider id="accuracy" label={names.accuracy} low={0} high={accuracies.length - 1} value={at} choose={chooseAccuracy} shown={accuracy.text} ends={[accuracies[0]!.text, accuracies.at(-1)!.text]} />
        <div class="il-try ref">
          <span>
            <Icon name="book" size={14} />
            {w("Standards:", "Normas:")}
          </span>
          <button type="button" onClick={() => chooseAccuracy(position(0.08))}>
            {w("Urban vertex · 8 cm (NBR 17047)", "Vértice urbano · 8 cm (NBR 17047)")}
          </button>
          <button type="button" onClick={() => chooseAccuracy(position(0.5))}>
            {w("Artificial rural boundary · 0.50 m (INCRA)", "Limite rural artificial · 0,50 m (INCRA)")}
          </button>
        </div>
        <Slider id="level" label={names.level} low={1} high={levels.length} value={level} choose={chooseLevel} shown={`${level} · ${side}`} />
        <Facts class="st-two">
          {[
            [w("Resolution", "Resolução"), side],
            [w("Representation", "Representação"), num(reach)],
            [w("Observation", "Observação"), accuracy.text],
          ]}
        </Facts>
        <p class="il-note" style="margin:-6px 0 0">
          {w("cell size · grid · reach · cell geometry · ± accuracy · survey metadata", "tamanho da célula · grade · alcance · geometria da célula · ± acurácia · metadado do levantamento")}
        </p>
        <p class="ex-verdict">{verdicts[share] ?? finer}</p>
        <p class="il-note" style="margin:0">
          {accuracy.tenth === null ? (
            w(
              `No level has a reach under a tenth of this accuracy: that of the finest one is ${finest.reach}.`,
              `Nenhum nível tem alcance abaixo de um décimo desta acurácia: o do mais fino é de ${num(finest.reach)}.`,
            )
          ) : (
            <>
              {w("The coarsest level whose reach stays under a tenth of the accuracy: level ", "O nível mais grosso cujo alcance fica abaixo de um décimo da acurácia: nível ")}
              {accuracy.tenth} ({levels[accuracy.tenth - 1]!.side}).{" "}
              <button class="il-linkbtn" type="button" onClick={() => chooseLevel(accuracy.tenth!)}>
                {w("Go to level", "Ir ao nível")} {accuracy.tenth}
              </button>
            </>
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            "Resolution belongs to the grid, the reach to the cell's geometry, and the accuracy to the survey. Only the last one is about the measurement.",
            "A resolução é da grade, o alcance é da geometria da célula, e a acurácia é do levantamento. Só a última diz respeito à medição.",
          )}
        </Takeaway>
      </div>
    </div>
  );
}
