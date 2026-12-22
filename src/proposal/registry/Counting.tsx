/** The count of the area tokens: a cell is counted if its test point is inside the parcel. A scheme, with the count of the zoo from the library. */
import example from "../../generated/example/registry-counting.json";
import registry from "../../generated/example/registry.json";
import { Choice, Claim, numberIn, Takeaway, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const LOOKS = ["all", "in", "edge", "out"] as const;
type Look = (typeof LOOKS)[number];

export default function Counting({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Look>("cells", LOOKS, "all");
  const names = { all: w("All cells", "Todas"), in: w("Inside", "Dentro"), edge: w("Edge, counted", "Borda, contadas"), out: w("Edge, not counted", "Borda, não contadas") };
  const keys = [
    ["in", w("inside, counted", "dentro, contada")],
    ["edge", w("on the edge, test point inside: counted", "na borda, ponto de teste dentro: contada")],
    ["out", w("on the edge, test point outside: not counted", "na borda, ponto de teste fora: não contada")],
  ] as const;
  const { numbers, counted } = example;
  const said =
    chosen === "all"
      ? w(`In the scheme, ${numbers.in} cells inside and ${numbers.edge} on the edge: ${counted} tokens.`, `No esquema, ${numbers.in} células dentro e ${numbers.edge} na borda: ${counted} tokens.`)
      : chosen === "out"
        ? w(`In the scheme, ${numbers.out} cells touch the parcel and give no token.`, `No esquema, ${numbers.out} células tocam o terreno e não dão token.`)
        : w(`In the scheme, ${numbers[chosen]} of the ${counted} tokens.`, `No esquema, ${numbers[chosen]} dos ${counted} tokens.`);
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={w("Cells", "Células")} options={LOOKS.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
      <figure class="pz-panel" style="max-width:520px">
        <svg
          class="pz-half"
          viewBox="0 0 300 170"
          role="img"
          aria-label={w(
            "A parcel over a grid of cells: cells whose test point falls inside are counted, those whose test point falls outside are not.",
            "Um terreno sobre uma grade de células: as células cujo ponto de teste cai dentro são contadas; aquelas cujo ponto cai fora, não.",
          )}
        >
          {example.cells.map(({ at, look }) => {
            const [x, y] = at as [number, number];
            const faded = chosen !== "all" && look !== chosen ? "" : undefined;
            return (
              <>
                <rect class={`c${look ? ` ${look}` : ""}`} data-faded={faded} x={x} y={y} width="20" height="20" />
                {(look === "edge" || look === "out") && <circle class={`dot${look === "edge" ? " on" : ""}`} data-faded={faded} cx={x + 10} cy={y + 10} r="2.2" />}
              </>
            );
          })}
          <path class="poly" d={example.parcel} />
        </svg>
        <ul class="pz-hkey">
          {keys.map(([look, text]) => (
            <li key={look}>
              <i class={look} />
              {text}
            </li>
          ))}
        </ul>
      </figure>
      <p class="pz-said" style="margin:0" aria-live="polite">
        {said}
      </p>
      <p style="margin:0">
        {w(
          <>
            A property's tokens are its{" "}
            <Term id="level13" lang={lang}>
              level-13
            </Term>{" "}
            cells: one token per 1 cm² cell whose test point falls inside the canonical geometry. A cell on the edge is decided by that point alone, so the count follows from the blob and the declared versions, and any party can recompute it exactly. For the
            zoo, {registry.tokens} cells.
          </>,
          <>
            Os tokens de uma propriedade são as suas células de{" "}
            <Term id="level13" lang={lang}>
              nível 13
            </Term>
            : um token por célula de 1 cm² cujo ponto de teste cai dentro da geometria canônica. Uma célula na borda é decidida só por esse ponto, e por isso a contagem decorre do blob e das versões declaradas, e qualquer parte pode refazê-la com exatidão. No
            zoológico, {numberIn(lang)(registry.tokens)} células.
          </>,
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            The count is reproducible, not declared: it comes from the geometry on chain, <Claim show={() => choose("edge")}>even where a cell is on the edge</Claim>.
          </>,
          <>
            A contagem é reprodutível, e não declarada: ela vem da geometria na rede, <Claim show={() => choose("edge")}>também nas células da borda</Claim>.
          </>,
        )}
      </Takeaway>
      <p class="il-note" style="margin:0">
        {w("Schematic grid, not to scale. Zoo count with", "Grade esquemática, fora de escala. Contagem do zoológico com")} <code>count_cells_in_blob(…, 13)</code>{" "}
        {w("on the stored blob, in whole numbers; an illustrative example.", "sobre o blob gravado, em números inteiros; um exemplo ilustrativo.")}
      </p>
    </>
  );
}
