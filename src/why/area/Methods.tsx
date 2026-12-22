/**
 * The figure of the page: the polygon of the zoo and, drawn to scale as a square, what each common method of area adds to or takes from the
 * geodesic area on the ellipsoid. Every area comes from the build.
 */
import polygon from "../../generated/example/polygon.json";
import areas from "../../generated/example/implicit-areas.json";
import software from "../../generated/example/implicit-software.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";

const METHODS = ["ellipsoid", "utm", "sphere", "mercator"] as const;
type Method = (typeof METHODS)[number];
type Compared = (typeof areas)["utm"];
const compared = (method: Method): Compared | null => (method === "ellipsoid" ? null : areas[method]);

export default function Methods({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [method, choose] = useChoice<Method>("method", METHODS, "utm");
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <About lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <p>{w("Karney (2013) for geodesics.", "Karney (2013), para as geodésicas.")}</p> },
  ]);
  const area = areas[method];
  const other = compared(method);
  const names: Record<Method, string> = {
    ellipsoid: w("Ellipsoid (geodesic)", "Elipsoide (geodésica)"),
    utm: w("UTM 18N (planar)", "UTM 18N (plana)"),
    sphere: w("Sphere (geodesic)", "Esfera (geodésica)"),
    mercator: w("Web Mercator (planar)", "Web Mercator (plana)"),
  };
  const buttons: Record<Method, string> = { ellipsoid: w("Ellipsoid", "Elipsoide"), utm: "UTM 18N", sphere: w("Sphere", "Esfera"), mercator: "Web Mercator" };
  const none = "—";
  return (
    <section class="il-stage" aria-label={w("Exploration: one polygon, four areas", "Exploração: um polígono, quatro áreas")}>
      <div class="vis">
        <div class="ex-map">
          <svg class="m-svg" viewBox="0 0 560 560" role="img" aria-label={w(`The zoo polygon; ${names[method]}: ${area.area}`, `O polígono do zoológico; ${names[method]}: ${num(area.area)}`)}>
            <path class="m-coord solid" d={polygon.outline} />
            {other && <rect class="ae-diff" x={other.square[0]} y={other.square[1]} width={other.square[2]} height={other.square[2]} />}
            <path class="m-scale" d={`M24 536 h${polygon.bar.length} M24 530 v12 M${24 + polygon.bar.length} 530 v12`} />
            <text class="m-lbl" x="24" y="522">
              {polygon.bar.text}
            </text>
          </svg>
          <p class="ex-note">
            <b>{names[method]}</b> ·{" "}
            {other
              ? w(`difference ${other.difference}, a square of ${other.side} a side`, `diferença de ${num(other.difference)}, um quadrado de ${num(other.side)} de lado`)
              : w("the reference: geodesic area on WGS 84", "a referência: área geodésica no WGS 84")}
          </p>
        </div>
        <StageTip lang={lang}>
          {w(
            "The zoo polygon and, drawn to scale as a square, how much the chosen method adds or removes compared with the geodesic area on the ellipsoid.",
            "O polígono do zoológico e, desenhado em escala como um quadrado, quanto o método escolhido acrescenta ou tira da área geodésica no elipsoide.",
          )}
        </StageTip>
        <Marks>
          {[
            ["ks", w("the zoo", "o zoológico")],
            ["kd", w("difference from the ellipsoid, drawn to scale as a square", "diferença em relação ao elipsoide, desenhada em escala como um quadrado")],
          ]}
        </Marks>
      </div>
      <div class="panel">
        <div class="">
          <p class="ex-lbl">{w("Method", "Método")}</p>
          <Choice class="il-seg" label={w("Method", "Método")} options={METHODS.map((id) => ({ id, label: buttons[id] }))} chosen={method} choose={choose} />
        </div>
        <div class="ex-facts5">
          <Facts>
            {[
              [w("Area", "Área"), num(area.area)],
              [w("1 cm² equivalents", "Equivalentes de 1 cm²"), num(area.equivalents)],
              [w("Difference", "Diferença"), other ? num(other.difference) : none],
              [w("In equivalents", "Em equivalentes"), other ? num(other.inEquivalents) : none],
              [w("Relative", "Relativa"), other ? num(other.relative) : none],
            ]}
          </Facts>
        </div>
        <p class="il-note ex-eqnote">
          {w(
            "Equivalents divide the area by 1 cm². They are not a count of grid cells, which follows rules of its own (Proposal).",
            "Os equivalentes dividem a área por 1 cm². Não são uma contagem de células da grade, que segue regras próprias (Proposta).",
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Each method is valid on its own terms, yet the areas differ, as <Claim show={() => choose("utm")}>in UTM 18N</Claim> or <Claim show={() => choose("mercator")}>in Web Mercator</Claim> against{" "}
              <Claim show={() => choose("ellipsoid")}>the ellipsoid</Claim>. A shared record has to declare how its area is computed.
            </>,
            <>
              Cada método é válido nos seus próprios termos, mas as áreas diferem, como <Claim show={() => choose("utm")}>em UTM 18N</Claim> ou <Claim show={() => choose("mercator")}>em Web Mercator</Claim> diante{" "}
              <Claim show={() => choose("ellipsoid")}>do elipsoide</Claim>. Um registro compartilhado precisa declarar como a sua área é calculada.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const About = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  const { geodesics, projections, planar, radius } = software;
  return (
    <>
      <p>
        {w(
          `Areas of the zoo: geodesic on the WGS 84 ellipsoid (${geodesics}); planar in UTM zone 18N and in Web Mercator (${projections} and ${planar}); geodesic on a sphere of radius ${radius}. Equivalents divide the area by 1 cm².`,
          `Áreas do zoológico: geodésica no elipsoide WGS 84 (${geodesics}); plana em UTM, fuso 18N, e em Web Mercator (${projections} e ${planar}); geodésica numa esfera de raio ${numberIn("pt")(radius)}. Os equivalentes dividem a área por 1 cm².`,
        )}
      </p>
      <p>
        {w(
          "Long edges: two vertices on one parallel, the edge read along the parallel or along the geodesic, densified along the geodesic at the chosen step; the offset is taken at mid-segment.",
          "Arestas longas: dois vértices num mesmo paralelo, a aresta lida ao longo do paralelo ou ao longo da geodésica, adensada ao longo da geodésica no passo escolhido; o afastamento é tomado no meio de cada segmento.",
        )}
      </p>
    </>
  );
};
