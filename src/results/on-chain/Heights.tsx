/** The gas that the heights add to a record. */
import { Bars, Choice, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { heights as Groups } from "./data";

const FORMS = ["single", "vector", "base-and-height"] as const;

export default function Heights({ lang, groups }: { lang: Lang; groups: typeof Groups }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [form, choose] = useChoice("heights", FORMS, "single");
  const forms = { single: w("single value", "valor único"), vector: w("vector", "vetor"), "base-and-height": w("base and height", "base e altura") };
  const categories = { infrastructure: w("Infrastructure", "Infraestrutura"), zoning: w("Zoning", "Zoneamento") };
  const values = { declared: w("declared", "declarado"), synthetic: w("synthetic", "sintético") };

  return (
    <>
      <p class="rs-sub">{w("Additional gas, median per group", "Gas adicional, mediana por grupo")}</p>
      <Choice label={w("Form of the vertical data", "Forma do dado vertical")} options={FORMS.map((id) => ({ id, label: forms[id] }))} chosen={form} choose={choose} />
      <Bars
        bars={groups
          .filter((group) => group.form === form)
          .map((group) => ({ label: `${categories[group.category]}, ${values[group.values]}`, shown: num(group.additional), length: value(group.additional), color: "c2" }))}
        longest={Math.max(...groups.map((group) => value(group.additional)))}
      />
      <p class="il-note" style="margin:6px 0 0">
        {w("A linear model of this cost misses too much and is not shown.", "Um modelo linear desse custo erra demais e não aparece.")}
      </p>
    </>
  );
}
