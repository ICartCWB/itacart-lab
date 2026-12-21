/** What happens to a record that does not fit in one transaction. */
import { Bars, Choice, Facts, FoldedTable, numberIn, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { staged as Contours, stagedOnFuji as OnFuji } from "./data";

export default function Staged({ lang, contours, onFuji }: { lang: Lang; contours: typeof Contours; onFuji: typeof OnFuji }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [id, choose] = useChoice("contour", contours.map((contour) => contour.id), contours.at(-1)!.id);
  const chosen = contours.find((contour) => contour.id === id)!;
  const outcomes: Record<string, string> = {
    fits: w("fits", "cabe"),
    "above the gas of a block": w("above the gas of a block", "acima do gas de um bloco"),
    "above the size limit": w("above the size limit", "acima do teto de bytes"),
  };
  const contourName = (vertices: string) => w(`Synthetic contour, ${vertices} vertices`, `Contorno sintético, ${num(vertices)} vértices`);

  return (
    <>
      <p class="rs-sub">
        {w("Transactions per synthetic contour, with the ", "Transações por contorno sintético, com o ")}
        <Term id="blockGasLimit" lang={lang}>
          {w("block gas limit", "limite de gas do bloco")}
        </Term>
        {w(" of Fuji", " do Fuji")}
      </p>
      <Bars bars={contours.map(({ vertices, transactions }) => ({ label: `${num(vertices)} ${w("vertices", "vértices")}`, shown: `${transactions} tx`, length: value(transactions), color: "c2" }))} />
      <div style="height:10px" />
      <Choice label={w("Contour", "Contorno")} look="chips" options={contours.map((contour) => ({ id: contour.id, label: `${num(contour.vertices)} ${w("vertices", "vértices")}` }))} chosen={id} choose={choose} />
      <Facts>
        {[
          ["Bytes", num(chosen.bytes)],
          [w("In one transaction", "Numa transação"), outcomes[chosen.whole]],
          [w("Transactions", "Transações"), chosen.transactions],
          ["Gas, total", num(chosen.gas)],
          [w("Increase", "Acréscimo"), num(chosen.increase)],
        ]}
      </Facts>
      <FoldedTable
        id="stages-table"
        lang={lang}
        head={[w("Vertices", "Vértices"), "Bytes", w("In one transaction", "Numa transação"), w("Transactions", "Transações"), "Gas, total", w("Increase", "Acréscimo")]}
        rows={contours.map((contour) => [num(contour.vertices), num(contour.bytes), outcomes[contour.whole], contour.transactions, num(contour.gas), num(contour.increase)])}
      />
      <p style="margin:8px 0 0">
        {w("On Fuji", "No Fuji")}: {onFuji.map(({ vertices, transactions }) => `${contourName(vertices)}: ${transactions} ${w("transactions", "transações")}`).join("; ")}.{" "}
        {w("Each stage took at most half of a block.", "Cada etapa ocupou no máximo metade de um bloco.")}
      </p>
    </>
  );
}
