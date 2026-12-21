/** How well the bytes and the vertices of a record predict its gas. */
import { Bars, Choice, Facts, FoldedTable, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { models as Models } from "./data";

export default function GasModel({ lang, models, registrations }: { lang: Lang; models: typeof Models; registrations: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const names = {
    "fixed-bytes-vertices": w("Bytes and vertices", "Bytes e vértices"),
    "the-same-and-the-storage-path": w("Plus the storage path", "Mais o caminho de armazenamento"),
    "fixed-vertices": w("Vertices only", "Só vértices"),
    "fixed-bytes": w("Bytes only", "Só bytes"),
  };
  const [id, choose] = useChoice("model", models.map((model) => model.id), models[0]!.id);
  const chosen = models.find((model) => model.id === id)!;
  const head = [w("Fixed part", "Parte fixa"), w("Per byte", "Por byte"), w("Per vertex", "Por vértice"), "R²", w("Mean error", "Erro médio")] as const;
  const facts = (model: (typeof models)[number]) => [num(model.fixed), num(model.perByte), num(model.perVertex), num(model.r2), num(model.error)];

  return (
    <>
      <p class="rs-sub">{w(`Mean relative error of each model, ${registrations} registrations`, `Erro relativo médio de cada modelo, ${registrations} registros`)}</p>
      <Bars bars={models.map((model) => ({ label: names[model.id], shown: num(model.error), length: value(model.error), color: "c3" }))} />
      <div style="height:10px" />
      <Choice label={w("Model", "Modelo")} look="chips" options={models.map((model) => ({ id: model.id, label: names[model.id] }))} chosen={id} choose={choose} />
      <Facts>{facts(chosen).map((fact, i) => [head[i], fact])}</Facts>
      <p class="il-note" style="margin:6px 0 0">
        {w("The client decides by a simulation on the network.", "O cliente decide pela simulação na rede.")}
      </p>
      <FoldedTable id="model-table" lang={lang} head={[w("Model", "Modelo"), ...head]} rows={models.map((model) => [names[model.id], ...facts(model)])} />
    </>
  );
}
