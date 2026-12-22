/** What is fixed for each type of geometry, and by whom. */
import { Choice, Claim, Takeaway, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const TYPES = ["point", "line", "polygon", "multi"] as const;
type Type = (typeof TYPES)[number];
const CODES: Record<Type, string> = { point: "POINT", line: "LINESTRING", polygon: "POLYGON", multi: "MULTI*" };

export default function Types({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Type>("type", TYPES, "polygon");
  const head = [w("Type", "Tipo"), w("Canonical spelling", "Grafia canônica"), w("Fixed by", "Fixada por")];
  const application = w("application", "aplicação");
  const rows: Record<Type, [string, string]> = {
    point: [w("nothing to choose", "nada a escolher"), "—"],
    line: [
      w("the lexicographically smaller of its two directions (default; a directed option keeps the input direction)", "a menor das suas duas direções em ordem lexicográfica (padrão; uma opção dirigida mantém a direção de entrada)"),
      application,
    ],
    polygon: [
      w("exterior counter-clockwise, holes clockwise; each ring rotated to start at its least cell; holes in input order", "externo no sentido anti-horário, buracos no horário; cada anel girado para começar na sua menor célula; buracos na ordem de entrada"),
      w("ingestion; library", "ingestão; biblioteca"),
    ],
    multi: [w("each part as above, then the parts sorted", "cada parte como acima e, depois, as partes ordenadas"), application],
  };
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={head[0]!} options={TYPES.map((id) => ({ id, label: CODES[id] }))} chosen={chosen} choose={choose} />
      <div class="il-table-wrap">
        <table class="il-table stack">
          <thead>
            <tr>
              {head.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPES.map((id) => (
              <tr key={id}>
                {[CODES[id], ...rows[id]].map((cell, i) => (
                  <td key={i} data-label={head[i]} data-on={id === chosen ? "" : undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="il-note" style="margin:0">
        {w(
          <>
            The library only rotates rings; it leaves the order of parts and the direction of lines to the caller, and the application fixes them before encoding. <b>Not covered:</b> extra, missing or duplicated vertices; another{" "}
            <Term id="densificationStep" lang={lang}>
              densification step
            </Term>
            ; another order of holes; another split into parts; vertices that fall into other cells. Each of these gives another sequence.
          </>,
          <>
            A biblioteca só gira os anéis; ela deixa a ordem das partes e a direção das linhas a quem a chama, e a aplicação as fixa antes de codificar. <b>Não cobertos:</b> vértices a mais, a menos ou duplicados; outro{" "}
            <Term id="densificationStep" lang={lang}>
              passo de densificação
            </Term>
            ; outra ordem dos buracos; outra divisão em partes; vértices que caem em outras células. Cada um deles dá outra sequência.
          </>,
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            Canonicalization fixes the spelling within these rules, by the library for <Claim show={() => choose("polygon")}>a ring</Claim> and by the application for <Claim show={() => choose("line")}>a line</Claim>; it does not test geometric equivalence in
            general.
          </>,
          <>
            A canonização fixa a grafia dentro destas regras, pela biblioteca <Claim show={() => choose("polygon")}>num anel</Claim> e pela aplicação <Claim show={() => choose("line")}>numa linha</Claim>; ela não testa a equivalência geométrica em geral.
          </>,
        )}
      </Takeaway>
    </>
  );
}
