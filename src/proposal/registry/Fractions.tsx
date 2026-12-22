/** From the token of a record to tokens of area: the steps, and what each one does. */
import { Choice, Claim, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const STAGES = ["record", "split", "fractions", "back"] as const;
type Stage = (typeof STAGES)[number];

export default function Fractions({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Stage>("stage", STAGES, "split");
  const names = { record: w("ERC-721 record", "registro ERC-721"), split: w("fractionalize", "fracionar"), fractions: w("ERC-20 in cm²", "ERC-20 em cm²"), back: w("back to one token", "voltar a um token") };
  const said = {
    record: w("One token stands for the record of the property.", "Um só token representa o registro da propriedade."),
    split: w("The ERC-721 is frozen, and the ERC-20 is issued.", "O ERC-721 é congelado, e o ERC-20 é emitido."),
    fractions: w("Each unit is one of the property's 1 cm² cells.", "Cada unidade é uma das células de 1 cm² da propriedade."),
    back: w("This design has no such step.", "Este projeto não tem esse passo."),
  };
  const at = STAGES.indexOf(chosen);
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={w("Step", "Passo")} options={STAGES.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
      <ol class="pz-flow pz-light-flow">
        {STAGES.map((id, i) => (
          <li key={id} class={id === "back" ? `skip${at === i ? " on" : ""}` : i === at ? "on" : "done"}>
            {names[id]}
          </li>
        ))}
      </ol>
      <p class="pz-said" style="margin:0" aria-live="polite">
        {said[chosen]}
      </p>
      <p style="margin:0">
        {w(
          "A property record can be fractionalized: its ERC-721 is frozen and an ERC-20 is issued whose units are the property's 1 cm² cells. The step has no way back in this design.",
          "O registro de uma propriedade pode ser fracionado: o seu ERC-721 é congelado e um ERC-20 é emitido, cujas unidades são as células de 1 cm² da propriedade. O passo não tem volta neste projeto.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            <Claim show={() => choose("fractions")}>Fractions are cells of area</Claim>, counted from the same geometry; <Claim show={() => choose("record")}>the record itself</Claim> does not change.
          </>,
          <>
            <Claim show={() => choose("fractions")}>As frações são células de área</Claim>, contadas a partir da mesma geometria; <Claim show={() => choose("record")}>o próprio registro</Claim> não muda.
          </>,
        )}
      </Takeaway>
    </>
  );
}
