/**
 * The figure of the page: the polygon of the zoo in three data models, its coordinates, the cells of its vertices and the cells that cover it;
 * and, for the vertex cells, one vertex in its cell. From the map to a vertex, from one vertex to another and from one level to another, the
 * figure zooms over the ground (see zoom.tsx).
 */
import type { ComponentChildren } from "preact";
import { useRef } from "preact/hooks";
import polygon from "../../generated/example/polygon.json";
import coverage from "../../generated/example/cell-indexed-coverage.json";
import shape from "../../generated/example/cell-indexed-polygon.json";
import rebuilt from "../../generated/example/cell-indexed-vertices.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { StageTip } from "../../kit/StageTip";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";
import { useVertex, Vertices } from "../Vertices";
import { cameraOf, type Frame, GROUND, Ground, MAP, matrix, MIDDLE, moved, type Place, placement, type Point, Ruler, useZoom, VertexMarks } from "../zoom";
import { type Model, useLevel, useMap, useModel } from "./state";

type Zoomed = (typeof rebuilt)[number]["zoom"][number];
/** The map of the polygon, as a view of its own. */
const AT_MAP = { scale: MAP.scale, map: true } as const;
type View = Zoomed | typeof AT_MAP;
const zoomed = (view: View): view is Zoomed => !("map" in view);
const VERTICES = Object.keys(GROUND) as (keyof typeof GROUND)[];
const FINEST = rebuilt[rebuilt.length - 1]!.level;
const FIRST = rebuilt[0]!.level;

export default function Models({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [model, chooseModel] = useModel();
  const [chosenLevel, chooseLevel] = useLevel();
  const [map, chooseMap] = useMap();
  const [vertex, setVertex] = useVertex();
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "spec", name: w("Specification", "Especificação"), body: <Specification lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const low = model === "coverage" ? coverage[0]!.level : FIRST;
  const level = Math.max(chosenLevel, low);
  const vertices = rebuilt[level - FIRST]!;
  const covered = coverage[Math.max(level, coverage[0]!.level) - coverage[0]!.level]!;
  const isVertices = model === "vertices";
  const isZoom = isVertices && map === "vertex";
  const index = VERTICES.indexOf(vertex);
  const one = vertices.zoom[index]!;
  const views = rebuilt.map((each) => each.zoom[index]!);
  const figure = useRef<SVGSVGElement>(null);
  const place: Place<View> = isZoom
    ? { views, index: level - FIRST, set: `vertex ${vertex}`, anchor: GROUND[vertex], at: (view) => (zoomed(view) ? (view.vertex as unknown as Point) : [MIDDLE, MIDDLE]) }
    : { views: [AT_MAP], index: 0, set: "map", anchor: MAP.center, at: () => [MIDDLE, MIDDLE] };
  const frame = useZoom(place, figure);
  const camera = frame?.camera ?? cameraOf(place.views[place.index]!.scale, place.at(place.views[place.index]!), place.anchor);

  const go = (to: Model) => {
    chooseModel(to);
    if (to !== "vertices") chooseMap("polygon");
    if (to === "coverage") chooseLevel(Math.max(chosenLevel, coverage[0]!.level));
  };
  const show = (to: Model, at: number) => () => {
    chooseModel(to);
    chooseLevel(at);
    chooseMap("polygon");
  };
  const none = w("none", "nenhum");
  const facts: readonly (readonly [string, string])[] =
    model === "coordinates"
      ? [
          [w("Vertices", "Vértices"), String(shape.vertices)],
          [w("Area", "Área"), num(shape.area)],
          [w("Perimeter", "Perímetro"), num(shape.perimeter)],
        ]
      : isVertices
        ? [
            [w("Distinct cells", "Células distintas"), String(vertices.cells)],
            [w("Largest shift", "Maior deslocamento"), num(vertices.largest)],
            [w("Reach", "Alcance"), num(vertices.reach)],
          ]
        : [
            [w("Cells", "Células"), num(covered.count)],
            [w("Method", "Método"), covered.counted ? w("counted", "contadas") : w("estimated", "estimadas")],
            [w("Cells × area", "Células × área"), num(covered.area)],
          ];
  const note =
    model === "coordinates"
      ? w("The polygon as surveyed: seven coordinate pairs joined by edges.", "O polígono como levantado: sete pares de coordenadas ligados por arestas.")
      : isVertices
        ? vertices.area === null
          ? w(`All seven vertices fall in one level-${level} cell: no polygon at this level.`, `Os sete vértices caem numa só célula de nível ${level}: não há polígono neste nível.`)
          : w(
              `Rebuilt area ${vertices.area} (${vertices.change}). Merged with the previous vertex: ${vertices.merged.join(", ") || none}.`,
              `Área refeita ${num(vertices.area)} (${num(vertices.change ?? "")}). Fundidos com o vértice anterior: ${vertices.merged.join(", ") || none}.`,
            )
        : w("Cells whose centroid falls inside the polygon; the edge is approximated, not covered.", "Células cujo centroide cai dentro do polígono; a borda é aproximada, não coberta.");
  const message =
    model === "coverage" && !covered.drawing
      ? covered.counted
        ? w(`${covered.count} cells at level ${level}: counted, too many to draw. Levels 5 to 8 are drawn.`, `${num(covered.count)} células no nível ${level}: contadas, demais para desenhar. Os níveis 5 a 8 são desenhados.`)
        : w(`About ${covered.count} cells at level ${level}: estimated from the area.`, `Cerca de ${num(covered.count)} células no nível ${level}: estimadas pela área.`)
      : "";
  const [x, y] = one.vertex;
  const [cx, cy] = one.centroid;
  // What the map shows of the model, besides the polygon, which is on the ground; it zooms with the map when the figure flies to a vertex.
  const onTheMap = (
    <>
      <path class="m-cov" d={model === "coverage" ? covered.drawing : ""} />
      <path class="m-vcell" d={vertices.drawing} />
    </>
  );
  const rebuiltOnTheMap = (
    <>
      <path class="m-poly" d={isVertices ? vertices.polygon : ""} />
      <path class="m-shift" d={isVertices ? vertices.shifts : ""} />
    </>
  );

  return (
    <section class="il-stage" aria-label={w("Exploration: one polygon, three data models", "Exploração: um polígono, três modelos de dados")}>
      <div class="vis">
        <div class="ex-map">
          <svg
            ref={figure}
            class="m-svg"
            viewBox="0 0 560 560"
            role="img"
            aria-label={
              isZoom
                ? w(`${vertex} at level ${level}: its cell, the stored vertex and the centroid`, `${vertex} no nível ${level}: a sua célula, o vértice guardado e o centroide`)
                : model === "coverage"
                  ? w(`The zoo and its level-${level} coverage`, `O zoológico e a sua cobertura de nível ${level}`)
                  : isVertices
                    ? w(`The zoo rebuilt from its level-${level} vertex cells`, `O zoológico refeito pelas células de nível ${level} dos seus vértices`)
                    : w("The zoo polygon from its coordinates", "O polígono do zoológico a partir das coordenadas")
            }
          >
            {frame ? (
              <>
                <Ground camera={camera} marked={frame.layers.map((layer) => layer.anchor)} />
                <Moving frame={frame}>
                  {onTheMap}
                  {rebuiltOnTheMap}
                </Moving>
                <Ruler scale={camera.scale} />
              </>
            ) : isZoom ? (
              <>
                <Ground camera={camera} marked={[place.anchor]} />
                <path class="m-vcell" d={one.cell} />
                <path class="m-shift" d={`M${x} ${y} L${cx} ${cy}`} />
                <circle class="m-c" cx={cx} cy={cy} r="7" />
                <circle class="m-v" cx={x} cy={y} r="6" />
                <Ruler scale={camera.scale} />
              </>
            ) : (
              <>
                {onTheMap}
                <path class="m-coord" d={polygon.outline} />
                {rebuiltOnTheMap}
                <Ruler scale={camera.scale} bare />
              </>
            )}
          </svg>
          {!isZoom &&
            !frame &&
            polygon.vertices.map(([left, top], i) => (
              <button
                class="il-hs"
                type="button"
                style={`left:${(left! / 5.6).toFixed(2)}%;top:${(top! / 5.6).toFixed(2)}%`}
                aria-label={isVertices ? w(`Vertex ${i + 1}, zoom in`, `Vértice ${i + 1}, aproximar`) : w(`Vertex ${i + 1}`, `Vértice ${i + 1}`)}
                onClick={() => {
                  chooseModel("vertices");
                  chooseMap("vertex");
                  setVertex(VERTICES[i]!);
                }}
              >
                {i + 1}
              </button>
            ))}
          {/* In the middle of the polygon, which is empty at such a level: at the foot of the map, as in the frame, it covered vertex 2. */}
          {message && !isZoom && <p class="ex-msg">{message}</p>}
        </div>
        {isZoom && (
          <p class="ex-note">
            <b>
              {vertex} · {w("level", "nível")} {level}
            </b>{" "}
            · {w("stored vertex → centroid", "vértice guardado → centroide")}: {num(one.distance)}
          </p>
        )}
        <StageTip lang={lang}>
          {w(
            "The zoo polygon from its coordinates (dashed), and either its vertex cells with the polygon rebuilt from their centroids, or the cells that cover its surface.",
            "O polígono do zoológico a partir das coordenadas (tracejado) e, ou as células dos vértices com o polígono refeito pelos seus centroides, ou as células que cobrem a sua superfície.",
          )}
        </StageTip>
        <Marks>
          {[
            ["ks", w("polygon from coordinates", "polígono das coordenadas")],
            ["kc", w("vertex cells / coverage cells", "células dos vértices / células da cobertura")],
            ["kv", w("shift to the centroid", "deslocamento até o centroide")],
          ]}
        </Marks>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">{w("Model", "Modelo")}</p>
          <Choice
            class="il-seg"
            label={w("Model", "Modelo")}
            options={[
              { id: "coordinates", label: w("Coordinates", "Coordenadas") },
              { id: "vertices", label: w("Vertex cells", "Células dos vértices") },
              { id: "coverage", label: w("Coverage", "Cobertura") },
            ]}
            chosen={model}
            choose={go}
          />
        </div>
        {model !== "coordinates" && (
          <Slider
            id="level"
            label={w("Level", "Nível")}
            low={low}
            high={FINEST}
            value={level}
            choose={chooseLevel}
            shown={`${level} · ${num(vertices.side)}`}
            ends={[String(low), `${FINEST} · 1 cm²`]}
          />
        )}
        {isVertices && (
          <button class="ex-toggle" type="button" role="switch" aria-checked={isZoom} onClick={() => chooseMap(isZoom ? "polygon" : "vertex")}>
            <span class="sw" />
            {w("Zoom to a vertex", "Aproximar de um vértice")}
          </button>
        )}
        {isZoom && <Vertices lang={lang} />}
        <Facts>{facts}</Facts>
        <p class="il-note" style="margin:-8px 0 0">
          {note}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Vertex cells keep the polygon as a vector with declared quantization, until vertices share a cell, as at <Claim show={show("vertices", 5)}>level 5</Claim> or{" "}
              <Claim show={show("vertices", 4)}>level 4</Claim>. Coverage replaces it with cells whose number grows with the area, as at <Claim show={show("coverage", 7)}>level 7</Claim>.
            </>,
            <>
              As células dos vértices mantêm o polígono como vetor, com quantização declarada, até que vértices dividam uma célula, como no <Claim show={show("vertices", 5)}>nível 5</Claim> ou no{" "}
              <Claim show={show("vertices", 4)}>nível 4</Claim>. A cobertura o troca por células cujo número cresce com a área, como no <Claim show={show("coverage", 7)}>nível 7</Claim>.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

/** The views of a moment of the zoom, each one with the camera: the map, with what it shows of the model, and the vertex in its cell. */
function Moving({ frame, children }: { frame: Frame<View>; children: ComponentChildren }) {
  return (
    <>
      {frame.layers.map((layer) => {
        const where = placement(frame.camera, layer);
        if (!where) return null;
        if (!zoomed(layer.view))
          return (
            <g opacity={layer.seen.toFixed(3)}>
              <g transform={matrix(where)}>{children}</g>
            </g>
          );
        const { cell, vertex, centroid } = layer.view;
        const [cx, cy] = moved(where, centroid as unknown as Point);
        const [vx, vy] = moved(where, vertex as unknown as Point);
        return (
          <g opacity={layer.seen.toFixed(3)}>
            <g transform={matrix(where)}>
              <path class="m-vcell" d={cell} />
            </g>
            <path class="m-shift" d={`M${vx} ${vy} L${cx} ${cy}`} />
            <circle class="m-c" cx={cx} cy={cy} r="7" />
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
      "Vertex cells: each vertex is written as its cell at the chosen level (consecutive duplicates removed), and the polygon is rebuilt from the cell centroids, in the same order. Coverage: the cells whose centroid falls inside (center-based selection). Levels 5 to 10 are counted; 11 to 13 are estimated as polygon area ÷ nominal cell area.",
      "Células dos vértices: cada vértice é escrito como a sua célula no nível escolhido (sem as repetições seguidas), e o polígono é refeito pelos centroides das células, na mesma ordem. Cobertura: as células cujo centroide cai dentro (seleção pelo centro). Os níveis 5 a 10 são contados; os de 11 a 13 são estimados como a área do polígono ÷ a área nominal da célula.",
    )}
  </p>
);

const Specification = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <p>
      {w("How vertex cells are ordered, encoded and registered is the Proposal: Cells as vertices, then ", "Como as células dos vértices são ordenadas, codificadas e registradas é a Proposta: Células como vértices, depois ")}
      <Term id="geometryBlob" lang={lang}>
        GeometryBlob
      </Term>
      {w(" and TreeBlob. Sizes of the encodings are in Results › Binary representation.", " e TreeBlob. Os tamanhos das codificações estão em Resultados › Representação binária.")}
    </p>
  );
};

const Sources = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "Silva, Dietzsch and Shiguemori (2025), Fig. 7: (a) compositional fill at levels 6 and 7, (b) vertex representation at level 13, the same zoo (CC BY 4.0).",
      "Silva, Dietzsch e Shiguemori (2025), Fig. 7: (a) preenchimento composicional nos níveis 6 e 7, (b) representação por vértices no nível 13, o mesmo zoológico (CC BY 4.0).",
    )}
  </p>
);
