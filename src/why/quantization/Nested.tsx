/** Whether the region of a coordinate is inside the one it has with a decimal less. */
import example from "../../generated/example/quantization-nested.json";
import { Claim, Takeaway } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { useVertex, Vertices, type Vertex } from "../Vertices";

/** The vertices where a rounded region sticks out of the one before. */
const outside = (Object.keys(example) as Vertex[]).filter((vertex) => example[vertex].some(({ inside }) => !inside));

export default function Nested({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [vertex, choose] = useVertex();
  const names = { rounded: w("Rounded", "Arredondado"), truncated: w("Truncated", "Truncado") } as const;
  const claims = outside.map((id, i) => (
    <>
      {i > 0 && (i === outside.length - 1 ? w(" and ", " e ") : ", ")}
      {w("", "no ")}
      <Claim show={() => choose(id)}>{id}</Claim>
    </>
  ));
  return (
    <>
      <Vertices lang={lang} />
      <ul class="ex-nest">
        {example[vertex].map(({ decimals, hypothesis, now, before, inside }) => (
          <li key={`${decimals} ${hypothesis}`}>
            <svg viewBox="0 0 150 150" style="width:100%;height:auto" aria-hidden="true">
              <path class="m-reg" d={now} />
              <path class="m-prev" d={before} />
            </svg>
            <b>
              {w(`${decimals} decimals in ${decimals - 1}`, `${decimals} casas em ${decimals - 1}`)} · {names[hypothesis as keyof typeof names]}
            </b>
            <span class={inside ? "ok" : "no"}>{inside ? `✓ ${w("inside", "dentro")}` : `✗ ${w("sticks out", "sai para fora")}`}</span>
          </li>
        ))}
      </ul>
      <Takeaway lang={lang}>
        {w(
          <>Truncated digits nest, as an implicit grid in degree space; rounded ones may not, as at {claims}. Neither is a declared, equal-area hierarchy; grid cells nest by construction.</>,
          <>
            Dígitos truncados se aninham, como uma grade implícita em graus; arredondados podem não se aninhar, como {claims}. Nenhum dos dois é uma hierarquia declarada de áreas iguais; as células da grade se aninham por
            construção.
          </>,
        )}
      </Takeaway>
    </>
  );
}
