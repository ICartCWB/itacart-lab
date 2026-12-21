/** The time to count the cells of a blob, beside the rest of the pipeline, for each public aerodrome. */
import { Bars, Choice, Facts, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Time } from "./data";

export default function Times({ lang, times }: { lang: Lang; times: readonly Time[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("item", times.map((time) => time.id), times[0]!.id);
  const { count, rest, perimeter } = times.find((time) => time.id === id)!;
  const longest = Math.max(...times.map((time) => value(time.count))) + Math.max(...times.map((time) => value(time.rest)));
  return (
    <>
      <Choice label={w("Item", "Item")} options={times.map((time) => ({ id: time.id, label: time.id }))} chosen={id} choose={choose} />
      <Bars
        longest={longest}
        bars={[
          { label: w("Count from the blob", "Contagem a partir do blob"), shown: `${num(count)} ms`, length: value(count), color: "c3" },
          { label: w("Rest of the pipeline", "Resto do pipeline"), shown: `${num(rest)} ms`, length: value(rest), color: "mute" },
        ]}
      />
      <Facts style="margin-top:8px">{[[w("Perimeter", "Perímetro"), `${num(perimeter)} km`]]}</Facts>
    </>
  );
}
