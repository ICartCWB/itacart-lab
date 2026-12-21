/** What a coarser level, or another densification step, does to the size and to the fidelity. */
import { Choice, Facts, FoldedTable, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Coarser as Numbers } from "./data";

export default function Coarser({ lang, numbers }: { lang: Lang; numbers: Numbers }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [change, chooseChange] = useChoice("change", ["level", "step"], "level");
  const [levelId, chooseLevel] = useChoice("level", numbers.levels.map(({ id }) => id), "9");
  const [stepId, chooseStep] = useChoice("step", numbers.steps.map(({ id }) => id), "500-m");
  const level = numbers.levels.find(({ id }) => id === levelId)!;
  const step = numbers.steps.find(({ id }) => id === stepId)!;
  const names = { level: w("Level", "Nível"), step: w("Densification step", "Passo de densificação") };
  return (
    <>
      <Choice label={w("What changes", "O que muda")} options={[{ id: "level", label: names.level }, { id: "step", label: names.step }]} chosen={change} choose={chooseChange} />
      {change === "level" ? (
        <>
          <Choice label={names.level} look="chips" options={numbers.levels.map(({ id }) => ({ id, label: `${w("level", "nível")} ${id}` }))} chosen={levelId} choose={chooseLevel} />
          <Facts>
            {[
              ["Bytes", num(level.bytes)],
              [w("Of level 13", "Do nível 13"), num(level.of13)],
              [w("Largest displacement", "Maior deslocamento"), `${num(level.displacement)} cm`],
            ]}
          </Facts>
        </>
      ) : (
        <>
          <Choice label={names.step} look="chips" options={numbers.steps.map(({ id, name }) => ({ id, label: name }))} chosen={stepId} choose={chooseStep} />
          <Facts>
            {[
              [w("Largest offset of a straight edge from its geodesic", "Maior afastamento de uma aresta reta da sua geodésica"), `${num(step.offset)} mm`],
              [w("Bytes against 1 km", "Bytes em relação a 1 km"), num(step.bytes)],
            ]}
          </Facts>
          <p class="il-note" style="margin:6px 0 0">
            {w("The base uses 500 m; the step is declared in the header of the blob.", "A base usa 500 m; o passo é declarado no cabeçalho do blob.")}
          </p>
          <FoldedTable
            id="steps"
            lang={lang}
            title={w("Against 500 m, items with long edges", "Em relação a 500 m, itens com arestas longas")}
            head={w(["Step (m)", "Items with other N", "Median N ratio", "90th percentile, bytes", "Total bytes"], ["Passo (m)", "Itens com outro N", "Razão mediana de N", "Percentil 90, bytes", "Total de bytes"])}
            rows={numbers.longest.map((row) => [row.step, row.items, row.vertices, row.high, row.total].map(num))}
          />
        </>
      )}
    </>
  );
}
