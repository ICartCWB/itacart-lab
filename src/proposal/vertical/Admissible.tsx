/** Which types of record may have heights, and in which form. */
import { Choice, Claim, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const TYPES = ["property", "zoning", "infrastructure"] as const;
type Type = (typeof TYPES)[number];
const FORMS = ["SINGLE", "VECTOR", "BASE_HEIGHT"] as const;
const ALLOWED: Record<Type, readonly [boolean, boolean, boolean]> = { property: [false, false, false], zoning: [true, true, false], infrastructure: [true, true, true] };

export default function Admissible({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Type>("type", TYPES, "zoning");
  const type = w("Type", "Tipo");
  const on = (id: Type) => (id === chosen ? "" : undefined);
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={type} options={TYPES.map((id) => ({ id, label: id.toUpperCase() }))} chosen={chosen} choose={choose} />
      <div class="il-table-wrap">
        <table class="il-table stack">
          <thead>
            <tr>
              {[type, ...FORMS].map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPES.map((id) => (
              <tr key={id}>
                <td data-label={type} data-on={on(id)}>
                  {id.toUpperCase()}
                </td>
                {FORMS.map((form, i) => (
                  <td key={form} data-label={form} data-on={on(id)}>
                    {ALLOWED[id][i] ? w("yes", "sim") : w("no", "não")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style="margin:0">
        {w(
          "SINGLE gives one value for the whole geometry; VECTOR one value per vertex; BASE_HEIGHT a base and a height above it. Values are integers in centimeters, with the quantity and the vertical reference declared in the header. A property has no vertical data.",
          "SINGLE dá um valor para toda a geometria; VECTOR, um valor por vértice; BASE_HEIGHT, uma base e uma altura acima dela. Os valores são inteiros em centímetros, com a grandeza e a referência vertical declaradas no cabeçalho. Uma propriedade não tem dados verticais.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            Heights belong to <Claim show={() => choose("zoning")}>zoning</Claim> and <Claim show={() => choose("infrastructure")}>infrastructure</Claim>; <Claim show={() => choose("property")}>a property</Claim> stays two-dimensional.
          </>,
          <>
            As alturas são do <Claim show={() => choose("zoning")}>zoneamento</Claim> e da <Claim show={() => choose("infrastructure")}>infraestrutura</Claim>; <Claim show={() => choose("property")}>uma propriedade</Claim> continua bidimensional.
          </>,
        )}
      </Takeaway>
      <p class="il-note" style="margin:0">
        {w("Codes of the header as in the VerticalBlob specification, version 1.", "Códigos do cabeçalho como na especificação do VerticalBlob, versão 1.")}
      </p>
    </>
  );
}
