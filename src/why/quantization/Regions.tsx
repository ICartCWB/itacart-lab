/**
 * The figure of the page: the region that a written coordinate stands for, beside a cell of the same order of magnitude. Each view has its own
 * scale, and the two shrink together, ten times a decimal: so the figure goes from one view to the next as a zoom over the ground, around the
 * vertex, which is in every view (see zoom.tsx). From one vertex to another, it flies over the polygon.
 */
import { useRef, useState } from "preact/hooks";
import example from "../../generated/example/quantization-regions.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Icon } from "../../kit/Icon";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { StageTip } from "../../kit/StageTip";
import { useChoice, useWhole, write } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";
import { useVertex, Vertices } from "../Vertices";
import { cameraOf, type Frame, GROUND, Ground, matrix, moved, type Place, placement, type Point, Ruler, useZoom, VertexMarks } from "../zoom";

/** The decimals that each notation can have here, and the ones it starts with. */
const DECIMALS = { latlon: { low: 4, high: 8, first: 7 }, utm: { low: 0, high: 3, first: 2 } } as const;
type Notation = keyof typeof DECIMALS;
type Hypothesis = "rounded" | "truncated";
interface Writing {
  notation: Notation;
  decimals: number;
  hypothesis: Hypothesis;
}
type View = (typeof example.vertices)["V1"]["latlon"]["rounded"][number];

/** What the chosen vertex, written in this way, stands for. */
function useWriting(): [Writing, (writing: Writing) => void] {
  const [notation] = useChoice<Notation>("notation", ["latlon", "utm"], "latlon");
  const [hypothesis] = useChoice<Hypothesis>("digits", ["rounded", "truncated"], "rounded");
  const { low, high, first } = DECIMALS[notation];
  const [decimals] = useWhole("decimals", low, high, first);
  const choose = (to: Writing) => {
    write("notation", to.notation === "latlon" ? null : to.notation);
    write("digits", to.hypothesis === "rounded" ? null : to.hypothesis);
    write("decimals", to.decimals === DECIMALS[to.notation].first ? null : String(to.decimals));
  };
  return [{ notation, decimals, hypothesis }, choose];
}

export default function Regions({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [vertex] = useVertex();
  const [writing, choose] = useWriting();
  const [explained, explain] = useState(false);
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "equations", name: w("Equations", "Equações"), body: <Equations lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);

  const { notation, decimals, hypothesis } = writing;
  const { low, high } = DECIMALS[notation];
  const views: readonly View[] = example.vertices[vertex][notation][hypothesis];
  const view = views[decimals - low]!;
  const figure = useRef<SVGSVGElement>(null);
  const place: Place<View> = { views, index: decimals - low, set: `${vertex} ${notation} ${hypothesis}`, anchor: GROUND[vertex], at: (one) => one.marks[2] as unknown as Point };
  const frame = useZoom(place, figure);
  const camera = frame?.camera ?? cameraOf(view.scale, place.at(view), place.anchor);
  const { level, side } = example.scales[notation][decimals - low]!;
  const [centroid, written, stored] = view.marks as [[number, number], [number, number], [number, number]];

  const names = { rounded: w("Rounded", "Arredondado"), truncated: w("Truncated", "Truncado") };
  const [first, second] = view.written.map(num);
  const text = notation === "utm" ? `${first} E${w(",", ";")} ${second} N` : `${first}${w(",", ";")} ${second}`;
  const notations = { latlon: "Lat/lon", utm: "UTM" };
  const name = w("Hypothesis", "Hipótese");
  const claim = (to: Writing, said: string) => <Claim show={() => choose(to)}>{said}</Claim>;

  return (
    <section class="il-stage" aria-label={w("What region does a written vertex stand for?", "Que região um vértice escrito representa?")}>
      <div class="vis">
        <div class="ex-map">
          <svg ref={figure} class="m-svg" viewBox="0 0 560 560" role="img" aria-label={`${text}, ${names[hypothesis]}`}>
            <Ground camera={camera} marked={frame ? frame.layers.map((layer) => layer.anchor) : [place.anchor]} />
            {frame ? (
              <Moving frame={frame} />
            ) : (
              <>
                <path class="m-cell" d={view.cell} />
                <path class="m-reg" d={view.region} />
                <circle class="m-c" cx={centroid[0]} cy={centroid[1]} r="6" />
                <circle class="m-w" cx={written[0]} cy={written[1]} r="6" />
                <circle class="m-v" cx={stored[0]} cy={stored[1]} r="5" />
              </>
            )}
            <Ruler scale={camera.scale} />
          </svg>
        </div>
        <p class="ex-note">
          <b>{text}</b> · {names[hypothesis]} · {w(`scale: level-${level} cell`, `escala: célula de nível ${level}`)} ({side})
        </p>
        <StageTip lang={lang}>
          {w(
            "The region the written value stands for (blue), under the chosen hypothesis, next to a cell of the same order of magnitude (teal): a comparison of scales, not an equivalence. Orange: the stored vertex.",
            "A região que o valor escrito representa (azul), sob a hipótese escolhida, ao lado de uma célula de mesma ordem de grandeza (verde): uma comparação de escalas, não uma equivalência. Laranja: o vértice guardado.",
          )}
        </StageTip>
        <Marks>
          {[
            ["kr", w("notation region", "região da notação")],
            ["kw", w("written value", "valor escrito")],
            ["kc", w("cell", "célula")],
            ["kv", w("stored vertex", "vértice guardado")],
            ["ks", w("polygon", "polígono")],
          ]}
        </Marks>
      </div>
      <div class="panel">
        <Vertices lang={lang} />
        <div>
          <p class="ex-lbl">{w("Notation", "Notação")}</p>
          <Choice
            class="il-seg"
            label={w("Notation", "Notação")}
            options={(["latlon", "utm"] as const).map((id) => ({ id, label: notations[id] }))}
            chosen={notation}
            choose={(to) => choose({ ...writing, notation: to, decimals: DECIMALS[to].first })}
          />
        </div>
        <Slider id="decimals" label={w("Decimals written", "Casas decimais")} low={low} high={high} value={decimals} choose={(to) => choose({ ...writing, decimals: to })} shown={String(decimals)} ends={[String(low), String(high)]}>
          <p class="il-note" style="margin:6px 0 0">
            {w(
              "The cell follows the order of magnitude of the decimals (levels 7, 9, 11 and 13): a comparison of scales, not an exact equivalence between resolutions.",
              "A célula acompanha a ordem de grandeza das casas decimais (níveis 7, 9, 11 e 13): é uma comparação de escalas, não uma equivalência exata entre resoluções.",
            )}
          </p>
        </Slider>
        <div>
          <p class="ex-lbl">
            {name}{" "}
            <button class="il-tipbtn" type="button" aria-label={w("About the hypothesis", "Sobre a hipótese")} aria-expanded={explained} aria-controls="hypothesis" onClick={() => explain(!explained)}>
              <Icon name="info" size={14} />
            </button>
          </p>
          <Choice class="il-seg" label={name} options={(["rounded", "truncated"] as const).map((id) => ({ id, label: names[id] }))} chosen={hypothesis} choose={(to) => choose({ ...writing, hypothesis: to })} />
          <p class="il-note" id="hypothesis" hidden={!explained}>
            {w(
              "If rounded, the surveyed value lies within half a unit of the last digit, on each axis. If truncated toward zero, it lies within one unit of the last digit, away from zero. The notation does not say which (RFC 7946, §3.1.10).",
              "Se arredondado, o valor levantado fica a até meia unidade do último dígito, em cada eixo. Se truncado em direção ao zero, fica a até uma unidade do último dígito, para longe do zero. A notação não diz qual (RFC 7946, §3.1.10).",
            )}
          </p>
        </div>
        <Facts class="ex-facts4">
          {[
            [w("Region", "Região"), num(view.size)],
            [w("Farthest point", "Ponto mais distante"), num(view.farthest)],
            [w("Stored → written", "Guardado → escrito"), num(view.moved)],
            [w("Same cell to level", "Mesma célula até o nível"), view.shared],
            [w("Vertex → centroid", "Vértice → centroide"), num(view.toCentroid)],
            [w(`Level ${level} cell · reach`, `Célula de nível ${level} · alcance`), num(view.reach)],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              A written coordinate and a cell both stand for a region. The coordinate's depends on its digits: {claim({ notation: "latlon", decimals: 7, hypothesis: "rounded" }, "7 decimals, rounded")},{" "}
              {claim({ notation: "latlon", decimals: 7, hypothesis: "truncated" }, "truncated")} or {claim({ notation: "utm", decimals: 0, hypothesis: "rounded" }, "UTM in whole meters")}. Only the cell's is declared by the
              grid; neither is the survey's accuracy.
            </>,
            <>
              Uma coordenada escrita e uma célula representam uma região. A da coordenada depende dos dígitos: {claim({ notation: "latlon", decimals: 7, hypothesis: "rounded" }, "7 casas, arredondado")},{" "}
              {claim({ notation: "latlon", decimals: 7, hypothesis: "truncated" }, "truncado")} ou {claim({ notation: "utm", decimals: 0, hypothesis: "rounded" }, "UTM em metros inteiros")}. Só a da célula é declarada pela grade;
              nenhuma é a acurácia do levantamento.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

/** The views of a moment of the zoom, each one with the camera: the cells and the regions, then their marks, which keep their size. */
function Moving({ frame }: { frame: Frame<View> }) {
  const placed = frame.layers.flatMap((layer) => {
    const where = placement(frame.camera, layer);
    return where ? [{ view: layer.view, seen: layer.seen.toFixed(3), where }] : [];
  });
  return (
    <>
      {placed.map(({ view, seen, where }) => (
        <g opacity={seen} transform={matrix(where)}>
          <path class="m-cell" d={view.cell} />
          <path class="m-reg" d={view.region} />
        </g>
      ))}
      {placed.map(({ view, seen, where }) => {
        const [[cx, cy], [wx, wy]] = [moved(where, view.marks[0] as unknown as Point), moved(where, view.marks[1] as unknown as Point)];
        return (
          <g opacity={seen}>
            <circle class="m-c" cx={cx} cy={cy} r="6" />
            <circle class="m-w" cx={wx} cy={wy} r="6" />
          </g>
        );
      })}
      <VertexMarks frame={frame} />
    </>
  );
}

const Method = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "For each vertex the build writes the coordinates with 4 to 8 decimals (latitude and longitude) or 0 to 3 decimals (UTM), under each hypothesis, and compares the region with the cell of the same order of magnitude: level 7 for 4 decimals, 9 for 5, 11 for 6 and 13 for 7 or 8 (in UTM, 9 for whole meters, 11 for one decimal and 13 for two or three). It is a comparison of scales, not an exact equivalence between resolutions; there is no separate level control.",
      "Para cada vértice, a construção escreve as coordenadas com 4 a 8 casas (latitude e longitude) ou 0 a 3 casas (UTM), sob cada hipótese, e compara a região com a célula de mesma ordem de grandeza: nível 7 para 4 casas, 9 para 5, 11 para 6 e 13 para 7 ou 8 (em UTM, 9 para metros inteiros, 11 para uma casa e 13 para duas ou três). É uma comparação de escalas, não uma equivalência exata entre resoluções; não há controle de nível à parte.",
    )}
  </p>
);

function Equations({ lang }: { lang: Lang }) {
  const w = words(lang);
  const written = (letter: string) => (
    <>
      {letter}
      <sub>w</sub>
    </>
  );
  const unit = (
    <>
      10<sup>−k</sup>
    </>
  );
  return (
    <>
      <p>
        {w("Rounded to ", "Arredondado a ")}
        <i>k</i>
        {w(" decimals:", " casas:")}
      </p>
      <p class="il-eq">
        |φ − {written("φ")}| ≤ ½ · {unit}, |λ − {written("λ")}| ≤ ½ · {unit}
      </p>
      <p>
        {w("Truncated toward zero: φ ∈ [", "Truncado em direção ao zero: φ ∈ [")}
        {written("φ")}, {written("φ")} + {unit}
        {w(
          "] for φ > 0, and the mirror for φ < 0. The reach of a cell is the largest distance from its centroid to its corners.",
          "] para φ > 0, e o espelho para φ < 0. O alcance da célula é a maior distância do centroide até os cantos.",
        )}
      </p>
    </>
  );
}

const Sources = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "RFC 7946, §3.1.10: the number of digits must not be read as uncertainty. Silva, Dietzsch and Shiguemori (2025), CC BY 4.0. ISO 19157-1 for data quality.",
      "RFC 7946, §3.1.10: o número de casas não deve ser lido como incerteza. Silva, Dietzsch e Shiguemori (2025), CC BY 4.0. ISO 19157-1 para a qualidade dos dados.",
    )}
  </p>
);
