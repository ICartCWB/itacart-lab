/** The heights of the approach section, one per vertex, in the order of its ring: from another vertex, the pairs are the same. */
import example from "../../generated/example/vertical-order.json";
import scene from "../../generated/example/vertical.json";
import { Choice, Claim, numberIn, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const VALUES = example.values;
/** Where the ring may start: at the vertex of the canonical order, or at two others. */
const STARTS = ["v1", "v8", "v12"] as const;
type Start = (typeof STARTS)[number];

export default function Order({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [start, choose] = useChoice<Start>("from", STARTS, "v1");
  const at = VALUES.findIndex(({ name }) => name === start);
  return (
    <>
      <Choice
        class="il-seg"
        style="width:fit-content;max-width:100%;flex-wrap:wrap"
        label={w("The ring starts at", "O anel começa em")}
        options={STARTS.map((id, i) => ({ id, label: i ? w(`From ${id}`, `A partir do ${id}`) : w("Canonical order", "Ordem canônica") }))}
        chosen={start}
        choose={choose}
      />
      <ul class="pz-vals pz-vals-l" aria-label={w("Vertices and their altitudes, in order", "Vértices e as suas altitudes, em ordem")}>
        {[...VALUES.slice(at), ...VALUES.slice(0, at)].map(({ name, value }) => (
          <li key={name} data-on={at > 0 && name === start ? "" : undefined}>
            <small>{name}</small>
            {num(value)}
          </li>
        ))}
      </ul>
      <p style="margin:0">
        {w(
          "VECTOR values are written in the canonical order of the ring's vertices, the same order the GeometryBlob stores: the first value goes with the vertex the ring starts at. Whoever writes the ring from another vertex rotates the values with it, so the pairs never change.",
          "Os valores em VECTOR são escritos na ordem canônica dos vértices do anel, a mesma que o GeometryBlob guarda: o primeiro valor acompanha o vértice em que o anel começa. Quem escreve o anel a partir de outro vértice gira os valores junto, e por isso os pares nunca mudam.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            One ring, <Claim show={() => choose("v1")}>one order</Claim>: geometry and heights are read together, and <Claim show={() => choose("v8")}>from another vertex</Claim> each height stays with its own.
          </>,
          <>
            Um anel, <Claim show={() => choose("v1")}>uma ordem</Claim>: geometria e alturas são lidas juntas, e <Claim show={() => choose("v8")}>a partir de outro vértice</Claim> cada altura continua com o seu.
          </>,
        )}
      </Takeaway>
      <p class="il-note" style="margin:0">
        {w(`Approach section of the synthetic scene, ${example.vertices} vertices after densification at ${scene.step}.`, `Seção de aproximação da cena sintética, ${example.vertices} vértices depois da densificação a ${scene.step}.`)}
      </p>
    </>
  );
}
