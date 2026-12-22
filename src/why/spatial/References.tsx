/**
 * The figure of the page: the polygon of the zoo, or one vertex at level 13 with its cell, its neighbors and the boxes that its rounded
 * coordinates stand for. From the map to a vertex, and from one vertex to another, the figure zooms over the ground (see zoom.tsx).
 */
import { useRef } from "preact/hooks";
import polygon from "../../generated/example/polygon.json";
import example from "../../generated/example/spatial-references.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Marks } from "../pieces";
import { useVertex, Vertices } from "../Vertices";
import { cameraOf, type Frame, GROUND, Ground, MAP, matrix, MIDDLE, moved, type Place, placement, type Point, Ruler, useZoom, VertexMarks } from "../zoom";

type Zoomed = (typeof example.vertices)["V1"];
/** The map of the polygon, as a view of its own. */
const AT_MAP = { scale: MAP.scale, map: true } as const;
type View = Zoomed | typeof AT_MAP;
const zoomed = (view: View): view is Zoomed => !("map" in view);
type Map = "polygon" | "vertex";

export default function References({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [vertex, chooseVertex] = useVertex();
  const [map, chooseMap] = useChoice<Map>("map", ["polygon", "vertex"], "polygon");
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "spec", name: w("Specification", "Especificação"), body: <Specification lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const one = example.vertices[vertex];
  const figure = useRef<SVGSVGElement>(null);
  const place: Place<View> =
    map === "vertex"
      ? { views: [one], index: 0, set: `vertex ${vertex}`, anchor: GROUND[vertex], at: (view) => (zoomed(view) ? (view.ground.vertex as unknown as Point) : [MIDDLE, MIDDLE]) }
      : { views: [AT_MAP], index: 0, set: "map", anchor: MAP.center, at: () => [MIDDLE, MIDDLE] };
  const frame = useZoom(place, figure);
  const camera = frame?.camera ?? cameraOf(place.views[0]!.scale, place.at(place.views[0]!), place.anchor);
  const [x, y] = one.ground.vertex;
  const names = { polygon: w("Polygon", "Polígono"), vertex: w("Zoom to vertex", "Aproximar do vértice") };

  return (
    <section class="il-stage" aria-label={w("Exploration: one vertex, three references", "Exploração: um vértice, três referências")}>
      <div class="vis">
        <div class="ex-map">
          <svg
            ref={figure}
            class="m-svg"
            viewBox="0 0 560 560"
            role="img"
            aria-label={
              map === "vertex"
                ? w(`${vertex} at level 13: its cell, its eight neighbors and the rounding boxes`, `${vertex} no nível 13: a sua célula, as oito vizinhas e as caixas de arredondamento`)
                : w("The zoo polygon and its seven vertices", "O polígono do zoológico e os seus sete vértices")
            }
          >
            {frame ? (
              <>
                <Ground camera={camera} marked={frame.layers.map((layer) => layer.anchor)} />
                <Moving frame={frame} />
                <Ruler scale={camera.scale} />
              </>
            ) : map === "vertex" ? (
              <>
                <Ground camera={camera} marked={[place.anchor]} />
                <path class="m-nb" d={one.ground.neighbors} />
                <path class="m-cell" d={one.ground.cell} />
                <path class="m-box utm" d={one.ground.utm} />
                <path class="m-box" d={one.ground.latlon} />
                <circle class="m-c" cx={MIDDLE} cy={MIDDLE} r="7" />
                <circle class="m-v" cx={x} cy={y} r="5" />
                <Ruler scale={camera.scale} bare />
              </>
            ) : (
              <>
                <path class="m-coord" d={polygon.outline} />
                <Ruler scale={camera.scale} bare />
              </>
            )}
          </svg>
          {map === "polygon" &&
            !frame &&
            polygon.vertices.map(([left, top], i) => {
              const name = `V${i + 1}` as typeof vertex;
              return (
                <button
                  class="il-hs"
                  type="button"
                  style={`left:${(left! / 5.6).toFixed(2)}%;top:${(top! / 5.6).toFixed(2)}%`}
                  aria-label={w(`Vertex ${i + 1}`, `Vértice ${i + 1}`)}
                  aria-pressed={vertex === name}
                  onClick={() => {
                    chooseVertex(name);
                    chooseMap("vertex");
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
        </div>
        <StageTip lang={lang}>
          {w(
            "The zoo polygon from its coordinates (dashed). Tap a vertex, or zoom in: the level-13 cell, its neighbors and the regions the rounded coordinates stand for.",
            "O polígono do zoológico a partir das coordenadas (tracejado). Toque num vértice, ou aproxime: a célula de nível 13, as vizinhas e as regiões que as coordenadas arredondadas representam.",
          )}
        </StageTip>
        <Marks>
          {[
            ["ks", w("coordinate polygon", "polígono das coordenadas")],
            ["kc", w("level-13 cell", "célula de nível 13")],
            ["kn", w("neighbors", "vizinhas")],
            ["kr", w("rounding boxes: lat/lon 8 dec. · UTM 0.01 m (dashed)", "caixas de arredondamento: lat/lon 8 casas · UTM 0,01 m (tracejada)")],
            ["kv", w("stored vertex", "vértice guardado")],
          ]}
        </Marks>
      </div>
      <div class="panel">
        <Vertices lang={lang} />
        <div>
          <p class="ex-lbl">{w("Map", "Mapa")}</p>
          <Choice class="il-seg" label={w("Map view", "Vista do mapa")} options={(["polygon", "vertex"] as const).map((id) => ({ id, label: names[id] }))} chosen={map} choose={chooseMap} />
        </div>
        <dl class="ex-refs">
          <div class="k-steel">
            <dt>
              Latitude, longitude <span>WGS 84 · EPSG:4326</span>
            </dt>
            <dd>
              {num(one.latitude)}
              {w(",", ";")} {num(one.longitude)}
            </dd>
          </div>
          <div class="k-steel">
            <dt>
              UTM <span>{w("zone 18N", "fuso 18N")} · EPSG:32618</span>
            </dt>
            <dd>
              {num(one.easting)} E · {num(one.northing)} N
            </dd>
          </div>
          <div class="k-teal">
            <dt>
              {w("ITACaRT cell", "Célula do ITACaRT")} <span>{w("level 13 · 1 cm²", "nível 13 · 1 cm²")}</span>
            </dt>
            <dd data-code="">{one.cell}</dd>
          </div>
        </dl>
        <Facts>
          {[
            [w("Base angle", "Ângulo da base"), num(one.angle)],
            [w("Reach", "Alcance"), num(one.reach)],
            [w("Equal area", "Área igual"), w("yes", "sim")],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            "Coordinates carry a position. Read with the grid specification, the identifier also yields footprint, hierarchy and neighbors. Survey accuracy is metadata in all three.",
            "As coordenadas carregam uma posição. Lido com a especificação da grade, o identificador também dá a área ocupada, a hierarquia e as vizinhas. A acurácia do levantamento é metadado nas três.",
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

/** The vertex views of a moment of the zoom, each one with the camera; the map has nothing but the polygon, which is on the ground. */
function Moving({ frame }: { frame: Frame<View> }) {
  return (
    <>
      {frame.layers.map((layer) => {
        const where = zoomed(layer.view) && placement(frame.camera, layer);
        if (!where || !zoomed(layer.view)) return null;
        const { ground } = layer.view;
        const [cx, cy] = moved(where, [MIDDLE, MIDDLE]);
        return (
          <g opacity={layer.seen.toFixed(3)}>
            <g transform={matrix(where)}>
              <path class="m-nb" d={ground.neighbors} />
              <path class="m-cell" d={ground.cell} />
              <path class="m-box utm" d={ground.utm} />
              <path class="m-box" d={ground.latlon} />
            </g>
            <circle class="m-c" cx={cx} cy={cy} r="7" />
          </g>
        );
      })}
      <VertexMarks frame={frame} />
    </>
  );
}

const Method = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        {w(
          "Every value is computed once, when the site is built: the cells with itacart 1.3.0, UTM with pyproj. The page draws them; it does not compute.",
          "Cada valor é calculado uma vez, quando o site é construído: as células com a itacart 1.3.0, a UTM com o pyproj. A página os desenha; não calcula.",
        )}
      </p>
      <p>
        {w(
          "The coordinates are the zoo's OpenStreetMap vertices, with 7 decimals, printed in Silva, Shiguemori and Dietzsch (2025), Fig. 8; each falls in its ",
          "As coordenadas são os vértices do zoológico no OpenStreetMap, com 7 casas decimais, impressos em Silva, Shiguemori e Dietzsch (2025), Fig. 8; cada um cai na sua ",
        )}
        <Term id="level13" lang={lang}>
          {w("level-13", "célula de nível 13")}
        </Term>
        {w(" cell of Fig. 7b.", " da Fig. 7b.")}
      </p>
    </>
  );
};

const Specification = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        {w(
          "The grid specification fixes the WGS 84 ellipsoid, the equal-area sinusoidal (parallels plane) projection, levels 0 to 13 with 1:4 and 1:25 refinement, geodesic cell edges by default and the centroid as the representative position.",
          "A especificação da grade fixa o elipsoide WGS 84, a projeção sinusoidal de áreas iguais (plano dos paralelos), os níveis 0 a 13 com refinamento 1:4 e 1:25, as arestas geodésicas das células por padrão e o centroide como posição representativa.",
        )}
      </p>
      <p>
        {w(
          "Conformance with OGC Topic 21 / ISO 19170-1 is declared by the library and checked: see Results › Reference implementation.",
          "A conformidade com o OGC Topic 21 / ISO 19170-1 é declarada pela biblioteca e conferida: ver Resultados › Implementação de referência.",
        )}
      </p>
    </>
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
      <p>
        {w(
          "ISO 19111 (referencing by coordinates) and ISO 19112 (referencing by identifiers). RFC 7946, §3.1.10. EPSG:4326 and EPSG:32618.",
          "ISO 19111 (referência por coordenadas) e ISO 19112 (referência por identificadores). RFC 7946, §3.1.10. EPSG:4326 e EPSG:32618.",
        )}
      </p>
    </>
  );
};
