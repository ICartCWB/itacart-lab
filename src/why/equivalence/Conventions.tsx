/** The conventions of six encodings of a polygon: their form, their coordinates and the direction of the exterior ring. From their documentation. */
import polygon from "../../generated/example/polygon.json";
import { Choice, Takeaway, useFocusWhenItScrolls } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { Arrows } from "./Arrows";

const ENCODINGS = ["wkt", "wkb", "shapefile", "geojson", "polyline", "mvt"] as const;
type Encoding = (typeof ENCODINGS)[number];

export default function Conventions({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Encoding>("encoding", ENCODINGS, "geojson");
  const table = useFocusWhenItScrolls();
  const counter = w("Counterclockwise", "Anti-horário");
  const clockwise = w("Clockwise", "Horário");
  const text = w("Text", "Texto");
  const binary = w("Binary", "Binário");
  const absolute = w("Absolute", "Absolutas");
  const differences = w("Differences", "Diferenças");
  const float = w("64-bit floating point", "Ponto flutuante de 64 bits");
  // Name, form, coordinates, positions of the vertices, exterior ring, and the way the ring runs on the map (none, where it is not applicable).
  const rows: Record<Encoding, readonly [string, string, string, string, string, "ccw" | "cw" | null]> = {
    wkt: ["WKT", text, w("Decimal numbers", "Números decimais"), absolute, counter, "ccw"],
    wkb: ["WKB", binary, float, absolute, counter, "ccw"],
    shapefile: ["Shapefile", binary, float, absolute, clockwise, "cw"],
    geojson: ["GeoJSON", text, w("Decimal degrees", "Graus decimais"), absolute, counter, "ccw"],
    polyline: ["Encoded Polyline", text, w("Integers, degrees × 10⁵", "Inteiros, graus × 10⁵"), differences, w("Not applicable", "Não se aplica"), null],
    mvt: ["Mapbox Vector Tile", binary, w("Integer tile coordinates", "Coordenadas inteiras do bloco"), differences, w("Clockwise (y axis down)", "Horário (eixo y para baixo)"), "cw"],
  };
  const [name, , , , ring, way] = rows[chosen];
  const heads = [w("Form", "Forma"), w("Coordinates", "Coordenadas"), w("Vertex positions", "Posições dos vértices"), w("Exterior ring", "Anel exterior")];
  return (
    <div class="ex-mini">
      <div class="vis">
        <svg class="m-svg" viewBox="0 0 560 560" role="img" aria-label={w(`${name}: exterior ring ${ring}`, `${name}: anel exterior ${ring}`)}>
          <path class="m-coord solid" d={polygon.outline} />
          {way && <Arrows clockwise={way === "cw"} />}
        </svg>
        <p class="ex-note">
          <b>{name}</b> · {w("exterior ring", "anel exterior")}: {ring}
        </p>
      </div>
      <div class="side">
        <Choice class="ex-chipset" label={w("Encoding", "Codificação")} options={ENCODINGS.map((id) => ({ id, label: rows[id][0] }))} chosen={chosen} choose={choose} />
        <div class="il-table-wrap" tabIndex={0} ref={table}>
          <table class="il-table stack ex-conv">
            <thead>
              <tr>
                <th scope="col">{w("Encoding", "Codificação")}</th>
                {heads.map((head) => (
                  <th scope="col">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ENCODINGS.map((id) => (
                <tr class={id === chosen ? "on" : ""}>
                  <th scope="row">{rows[id][0]}</th>
                  {rows[id].slice(1, 5).map((cell, i) => (
                    <td data-label={heads[i]}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p class="il-note" style="margin:0">
          {w("From the documentation of each format, abridged.", "Da documentação de cada formato, resumida.")}
        </p>
        <Takeaway lang={lang}>{w("Each format has its own conventions, and none fixes the starting vertex of a ring.", "Cada formato tem as suas convenções, e nenhum fixa o vértice inicial de um anel.")}</Takeaway>
      </div>
    </div>
  );
}
