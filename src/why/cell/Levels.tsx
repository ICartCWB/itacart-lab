/**
 * The figure of the page: the cell of a vertex at a level, with its parent, its eight neighbors and its children, and the identifier that names
 * it. From one level to another the figure zooms through the levels between them, and from one vertex to another it flies over the polygon
 * (see zoom.tsx).
 */
import { useRef } from "preact/hooks";
import example from "../../generated/example/inside-a-cell.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { StageTip } from "../../kit/StageTip";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { useVertex, Vertices } from "../Vertices";
import { cameraOf, type Frame, GROUND, Ground, matrix, type Place, placement, type Point, Ruler, useZoom, VertexMarks } from "../zoom";
import { useLevel } from "./level";

type View = (typeof example.vertices)["V1"]["views"][number];
const LEVELS = example.levels;
const FINEST = LEVELS.length;

/** The codes of the identifier of the vertex, from the base cell: one button for each level, which shows it. */
function Identifier({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [vertex] = useVertex();
  const [level, choose] = useLevel();
  const { quadrant, codes } = example.vertices[vertex];
  return (
    <div>
      <p class="ex-lbl">{w("Identifier · tap a code", "Identificador · toque num código")}</p>
      <div class="ex-id" aria-live="polite">
        <span title={w("level 0, quadrant", "nível 0, quadrante")}>{quadrant}</span>
        {codes.map((code, i) => (
          <>
            <span class="p">(</span>
            <button
              type="button"
              data-code=""
              class={i + 1 > level ? "fine" : ""}
              aria-current={i + 1 === level ? "true" : "false"}
              aria-label={w(`Level ${i + 1}: ${code.slice(1)}`, `Nível ${i + 1}: ${code.slice(1)}`)}
              onClick={() => choose(i + 1)}
            >
              {code.slice(1)}
            </button>
          </>
        ))}
        <span class="p">{")".repeat(codes.length)}</span>
      </div>
    </div>
  );
}

/** The levels from the quadrant to the finest one: the ancestors, the level shown and the finer ones. */
function Ladder({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [level] = useLevel();
  return (
    <div>
      <ol class="ex-hs" aria-label={w(`Levels 0 to ${FINEST}`, `Níveis 0 a ${FINEST}`)}>
        {Array.from({ length: FINEST + 1 }, (_, k) => (
          <li class={k < level ? "anc" : k === level ? "on" : ""}>{k}</li>
        ))}
      </ol>
      <p class="ex-hs-key">
        <span>
          <i class="a" />
          {w("ancestors", "ancestrais")}
        </span>
        <span>
          <i class="o" />
          {w("this level", "este nível")}
        </span>
        <span>
          <i class="d" />
          {w("finer levels", "níveis mais finos")}
        </span>
      </p>
    </div>
  );
}

export default function Levels({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [vertex] = useVertex();
  const [level, chooseLevel] = useLevel();
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "spec", name: w("Specification", "Especificação"), body: <Specification lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const views = example.vertices[vertex].views;
  const view = views[level - 1]!;
  const about = LEVELS[level - 1]!;
  const figure = useRef<SVGSVGElement>(null);
  const place: Place<View> = { views, index: level - 1, set: `cell ${vertex}`, anchor: GROUND[vertex], at: (one) => one.vertex as unknown as Point };
  const frame = useZoom(place, figure);
  const camera = frame?.camera ?? cameraOf(view.scale, place.at(view), place.anchor);
  const [x, y] = view.vertex;
  const split = about.ratio ? `1:${about.ratio}` : w("base cell", "célula-base");
  const claim = (to: number, text: string) => <Claim show={() => chooseLevel(to)}>{text}</Claim>;
  const common = example.common;

  return (
    <section class="il-stage" aria-label={w("Exploration: the levels of one identifier", "Exploração: os níveis de um identificador")}>
      <div class="vis">
        <div class="ex-map">
          <svg
            ref={figure}
            class="m-svg"
            viewBox="0 0 560 560"
            role="img"
            aria-label={w(`${vertex}: its level-${level} cell with parent, neighbors and children`, `${vertex}: a sua célula de nível ${level}, com o pai, as vizinhas e as filhas`)}
          >
            <Ground camera={camera} marked={frame ? frame.layers.map((layer) => layer.anchor) : [place.anchor]} />
            {frame ? (
              <Moving frame={frame} />
            ) : (
              <>
                <path class="m-nb" d={view.neighbors} />
                <path class="m-par" d={view.parent} />
                <path class="m-kid" d={view.children} />
                <path class="m-cell" d={view.cell} />
                <circle class="m-v" cx={x} cy={y} r="6" />
              </>
            )}
            <Ruler scale={camera.scale} />
          </svg>
        </div>
        <p class="ex-note">
          <b>
            {vertex} · {w("level", "nível")} {level} · {num(about.area)}
          </b>{" "}
          · {w("dashed: parent · thin: neighbors and children", "tracejado: pai · fino: vizinhas e filhas")}
          <span class="ex-poly">
            {" "}
            · <i class="ks" />
            {w("polygon", "polígono")}
          </span>
        </p>
        <StageTip lang={lang}>
          {w(
            "One vertex of the zoo and the cell that holds it at the chosen level: the parent (dashed), the eight neighbors and the children. Move the level, or tap a code of the identifier.",
            "Um vértice do zoológico e a célula que o contém no nível escolhido: o pai (tracejado), as oito vizinhas e as filhas. Mova o nível, ou toque num código do identificador.",
          )}
        </StageTip>
      </div>
      <div class="panel">
        <Vertices lang={lang} />
        <Slider
          id="level"
          label={w("Level", "Nível")}
          low={1}
          high={FINEST}
          value={level}
          choose={chooseLevel}
          shown={`${level} · ${num(about.side)}`}
          ends={[`1 · ${num(LEVELS[0]!.side)}`, `${FINEST} · ${num(LEVELS[FINEST - 1]!.area)}`]}
        />
        <Identifier lang={lang} />
        <Ladder lang={lang} />
        <Facts>
          {[
            [w("Area", "Área"), num(about.area)],
            [w("Split", "Divisão"), split],
            [w("Children", "Filhas"), view.count ? w(`${view.count} × level ${level + 1}`, `${view.count} × nível ${level + 1}`) : w("none", "nenhuma")],
            [w("Shape", "Forma"), num(view.angle)],
            [w("Reach", "Alcance"), num(view.reach)],
            [w("Ancestors", "Ancestrais"), level],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              Each code refines the cell: the identifier carries its level, and with it the size and the area of the cell. All seven vertices share {claim(common, `level ${common}`)}; at {claim(9, "level 9")} the cell is{" "}
              {LEVELS[8]!.area}, and at {claim(FINEST, `level ${FINEST}`)}, {LEVELS[FINEST - 1]!.area}.
            </>,
            <>
              Cada código refina a célula: o identificador carrega o seu nível e, com ele, o tamanho e a área da célula. Os sete vértices compartilham o {claim(common, `nível ${common}`)}; no {claim(9, "nível 9")} a célula mede{" "}
              {num(LEVELS[8]!.area)}, e no {claim(FINEST, `nível ${FINEST}`)}, {num(LEVELS[FINEST - 1]!.area)}.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

/** The views of a moment of the zoom, each one with the camera. */
function Moving({ frame }: { frame: Frame<View> }) {
  return (
    <>
      {frame.layers.map((layer) => {
        const where = placement(frame.camera, layer);
        if (!where) return null;
        const { neighbors, parent, children, cell } = layer.view;
        return (
          <g opacity={layer.seen.toFixed(3)}>
            <g transform={matrix(where)}>
              <path class="m-nb" d={neighbors} />
              <path class="m-par" d={parent} />
              <path class="m-kid" d={children} />
              <path class="m-cell" d={cell} />
            </g>
          </g>
        );
      })}
      <VertexMarks frame={frame} r={6} />
    </>
  );
}

const Method = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "The seven vertex cells are those of the paper (Fig. 7b), computed with itacart 1.3.0 from the coordinates of Fig. 8; parents, children, neighbors and levels come from the library. The site computes them when it is built and draws them here.",
      "As sete células dos vértices são as do artigo (Fig. 7b), calculadas com a itacart 1.3.0 a partir das coordenadas da Fig. 8; pais, filhas, vizinhas e níveis vêm da biblioteca. O site os calcula quando é construído e os desenha aqui.",
    )}
  </p>
);

const Specification = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <p>
      {w("How the grid is built, from the projection to the quadrants: Proposal › The ITACaRT grid. Identifier grammar, levels and API: ", "Como a grade é construída, da projeção aos quadrantes: Proposta › A grade ITACaRT. Gramática do identificador, níveis e API: ")}
      <a href="https://itacart.github.io/itacart/">{w("itacart documentation", "documentação da itacart")}</a>.
    </p>
  );
};

const Sources = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        Silva, I. N.; Dietzsch, G.; Shiguemori, E. H. (2025). <i>Revista Brasileira de Cartografia</i>, v. 77. doi:10.14393/rbcv77n0a-79281.
      </p>
      <p>
        Silva, I. N.; Shiguemori, E. H.; Dietzsch, G. (2025). <i>Proceedings of the Brazilian Symposium on GeoInformatics</i>, Fig. 8{w(": the zoo's coordinates.", ": as coordenadas do zoológico.")}
      </p>
    </>
  );
};
