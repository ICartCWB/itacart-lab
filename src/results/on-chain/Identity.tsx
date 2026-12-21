/** The whole base on a local chain: each geometry enters once and comes back as it was written. */
import { Choice, Facts, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { base as Base } from "./data";

export default function Identity({ lang, base }: { lang: Lang; base: typeof Base }) {
  const w = words(lang);
  const num = numberIn(lang);
  const names = { property: w("Property", "Propriedade"), zoning: w("Zoning", "Zoneamento"), infrastructure: w("Infrastructure", "Infraestrutura") };
  const [id, choose] = useChoice("category", base.categories.map((category) => category.id), "property");
  const chosen = base.categories.find((category) => category.id === id)!;

  return (
    <>
      <Facts>
        {[
          [w("Registered", "Registrados"), num(`${base.registered} of ${base.items}`)],
          [w("Repeats refused", "Repetições recusadas"), base.refused],
          [w("Checks passed", "Conferências aprovadas"), num(base.checks)],
        ]}
      </Facts>
      <div style="height:10px" />
      <Choice label={w("Category", "Categoria")} options={base.categories.map((category) => ({ id: category.id, label: names[category.id] }))} chosen={id} choose={choose} />
      <Facts>
        {[
          [w("Records", "Registros"), num(chosen.records)],
          [w("Inline storage", "Armazenamento inline"), num(chosen.inline)],
          ["SSTORE2", num(chosen.sstore2)],
          [w("Median gas", "Gas mediano"), num(chosen.gas)],
        ]}
      </Facts>
    </>
  );
}
