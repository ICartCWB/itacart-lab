/** A long edge between two vertices on one parallel: read along the parallel or along the geodesic, and densified along the geodesic. */
import example from "../../generated/example/implicit-edges.json";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const LATITUDES = ["5S", "15S", "23S", "30S"] as const;
const LENGTHS = ["1km", "5km", "15km", "50km", "102.5km"] as const;
const STEPS = ["none", "10km", "1km", "100m"] as const;
type Latitude = (typeof LATITUDES)[number];
type Length = (typeof LENGTHS)[number];
type Step = (typeof STEPS)[number];
/** The chords along the geodesic, as many as the segments, and no more than the drawing can tell apart. */
const MOST = 64;

export default function Edges({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [latitude, chooseLatitude] = useChoice<Latitude>("latitude", LATITUDES, "23S");
  const [length, chooseLength] = useChoice<Length>("length", LENGTHS, "15km");
  const [step, chooseStep] = useChoice<Step>("densify", STEPS, "none");
  const [la, li, de] = [LATITUDES.indexOf(latitude), LENGTHS.indexOf(length), STEPS.indexOf(step)];
  const edge = example.edges[la * LENGTHS.length * STEPS.length + li * STEPS.length + de]!;
  const segments = Math.min(edge.segments, MOST);
  const chord =
    edge.segments > 1
      ? "M" +
        Array.from({ length: segments + 1 }, (_, i) => {
          const t = i / segments;
          return `${(40 + 480 * t).toFixed(1)} ${(80 + 280 * t * (1 - t)).toFixed(1)}`;
        }).join(" L")
      : "";
  const show = (to: { latitude?: Latitude; length?: Length; step?: Step }) => () => {
    if (to.latitude) chooseLatitude(to.latitude);
    if (to.length) chooseLength(to.length);
    if (to.step) chooseStep(to.step);
  };
  const lengthName = example.lengths[li]!;
  const latitudeName = example.latitudes[la]!;
  return (
    <div class="ex-mini ex-latgrid">
      <div class="side c1">
        <div class="">
          <p class="ex-lbl">{w("Latitude", "Latitude")}</p>
          <Choice class="il-seg" label={w("Latitude", "Latitude")} options={LATITUDES.map((id, i) => ({ id, label: example.latitudes[i]! }))} chosen={latitude} choose={chooseLatitude} />
        </div>
        <Slider
          id="length"
          label={w("Edge length", "Comprimento da aresta")}
          low={0}
          high={LENGTHS.length - 1}
          value={li}
          choose={(to) => chooseLength(LENGTHS[to]!)}
          shown={num(lengthName)}
          ends={[num(example.lengths[0]!), num(example.lengths[LENGTHS.length - 1]!)]}
        />
        <div class="">
          <p class="ex-lbl">{w("Densify along the geodesic", "Adensar ao longo da geodésica")}</p>
          <Choice
            class="il-seg"
            label={w("Densify along the geodesic", "Adensar ao longo da geodésica")}
            options={STEPS.map((id, i) => ({ id, label: example.steps[i] ?? w("None", "Nenhum") }))}
            chosen={step}
            choose={chooseStep}
          />
        </div>
      </div>
      <div class="figs">
        <div class="vis">
          <svg class="m-svg" viewBox="0 0 560 300" role="img" aria-label={w(`${lengthName} edge at ${latitudeName}: offset ${edge.offset}`, `Aresta de ${num(lengthName)} a ${latitudeName}: afastamento de ${num(edge.offset)}`)}>
            <path class="ae-par lt" d="M40 80 L520 80" />
            <path class="ae-geo lt" d="M40 80 Q280 360 520 80" />
            <path class="ae-chord" d={chord} />
            <circle class="m-v" cx="40" cy="80" r="5" />
            <circle class="m-v" cx="520" cy="80" r="5" />
            <path class="ae-meas" d="M280 80 V220" />
            <text class="m-lbl" x="48" y="66">
              {w("along the parallel", "ao longo do paralelo")}
            </text>
            <text class="m-lbl ae-low" x="296" y="236">
              {w("geodesic", "geodésica")}
            </text>
            <text class="m-lbl" x="296" y="156">
              {num(edge.offset)}
            </text>
            <text class="m-lbl b ae-two" x="40" y="264">
              {w(`offset exaggerated ×${edge.exaggeration}`, `afastamento exagerado ×${num(edge.exaggeration)}`)}
            </text>
            <text class="m-lbl b ae-two" x="40" y="286">
              {w(`${edge.segments} segment(s) drawn as chords`, `${edge.segments} segmento(s) em cordas`)}
            </text>
            <text class="m-lbl b ae-one" x="40" y="286">
              {w(`offset exaggerated ×${edge.exaggeration} · ${edge.segments} segment(s) drawn as chords`, `afastamento exagerado ×${num(edge.exaggeration)} · ${edge.segments} segmento(s) em cordas`)}
            </text>
          </svg>
        </div>
      </div>
      <div class="side c2">
        <Facts class="st-two">
          {[
            [w("Largest offset", "Maior afastamento"), num(edge.offset)],
            [w("Area between", "Área entre elas"), num(edge.area)],
            [w("1 cm² equivalents", "Equivalentes de 1 cm²"), num(edge.equivalents)],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              Between distant vertices the edge is a choice, as for <Claim show={show({ latitude: "23S", length: "102.5km", step: "none" })}>102.5 km at 23° S</Claim> or for{" "}
              <Claim show={show({ latitude: "23S", length: "15km", step: "none" })}>an approach edge of 15 km</Claim>. Halving an edge cuts the offset to about a quarter, so{" "}
              <Claim show={show({ step: "1km" })}>densifying every 1 km</Claim> brings the readings together.
            </>,
            <>
              Entre vértices distantes a aresta é uma escolha, como em <Claim show={show({ latitude: "23S", length: "102.5km", step: "none" })}>102,5 km a 23° S</Claim> ou numa{" "}
              <Claim show={show({ latitude: "23S", length: "15km", step: "none" })}>aresta de aproximação de 15 km</Claim>. Dividir uma aresta ao meio reduz o afastamento a cerca de um quarto, e por isso{" "}
              <Claim show={show({ step: "1km" })}>adensar a cada 1 km</Claim> aproxima as leituras.
            </>,
          )}
        </Takeaway>
      </div>
    </div>
  );
}
