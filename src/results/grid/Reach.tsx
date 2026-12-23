/**
 * The figure of the page: the reach of the finest cell over the globe. The map is an image, drawn from the public table. A touch, a click or
 * the arrows go to the nearest sample of that table, and the dots to the places that were measured one by one.
 */
import type { TargetedKeyboardEvent, TargetedMouseEvent } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useText } from "../../kit/state";
import { powers, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { drawing } from "./cell";
import type { Place, Reach as Numbers } from "./data";
import { zoneOf, ZONES } from "./quadrants";
import { samples, type Samples } from "./samples";

interface Props {
  lang: Lang;
  title: string;
  numbers: Numbers;
  /** The address of the image. */
  map: string;
}

/** What is shown of a place, measured or read from the map. */
interface Shown {
  name: string;
  full: string;
  kind: string;
  about: string;
  note: string;
  lon: number;
  lat: number;
  angle: string;
  reach: string;
  /** In a trapezoid at the edge of an extension, the drawing of an ordinary cell would be wrong. */
  trapezoid: boolean;
}

// The drawing has two units for each degree.
const [WIDTH, HEIGHT] = [720, 360];
const X = (lon: number) => (lon + 180) * 2;
const Y = (lat: number) => (90 - lat) * 2;
/** The names of the lines, where the lines are. */
const LINES = [
  ["0.75", 518.9, 105],
  ["1.00", 559, 201.8],
  ["1.25", 663, 304.1],
  ["1.50", 690, 335],
] as const;
const QUADRANTS = [
  ["NW", 344, 174],
  ["NE", 366, 174],
  ["SW", 344, 192],
  ["SE", 366, 192],
] as const;
const [LOW, HIGH] = [0.7, 1.66];

export default function Reach({ lang, title, numbers, map }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const { places } = numbers;
  const [place, choosePlace] = useText("place");
  const [popup, setPopup] = useState(false);
  const [data, setData] = useState<Samples | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} manifest={numbers.manifest} /> },
  ]);

  // A place of the map in the address, or the first touch, asks for the samples.
  const wanted = place !== null && !places.some(({ id }) => id === place);
  useEffect(() => {
    if (wanted && !data) samples().then(setData);
  }, [wanted]);

  const sample = wanted ? data?.at(place) : undefined;
  const known = places.find(({ id }) => id === place) ?? places[0]!;
  const shown = sample ? fromMap(lang, sample) : measured(lang, known);
  const at = { x: X(shown.lon), y: Y(shown.lat) };

  const goTo = (id: string) => choosePlace(id === places[0]!.id ? null : id);
  const show = (id: string) => {
    goTo(id);
    setPopup(true);
  };
  const showNearest = async (lon: number, lat: number) => {
    const all = data ?? (await samples());
    setData(all);
    show(all.nearest(lon, lat));
  };
  const close = () => {
    setPopup(false);
    box.current?.focus({ preventScroll: true });
  };

  const click = (event: TargetedMouseEvent<HTMLDivElement>) => {
    if (event.detail === 0) return; // from the keyboard: the dot itself answers
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const [x, y] = [event.clientX - left, event.clientY - top];
    // On a small map the dots are close to each other: a touch on one of them goes to the nearest.
    if (event.target instanceof Element && event.target.closest("button")) {
      const far = ({ lon, lat }: Place) => Math.hypot((X(lon) / WIDTH) * width - x, (Y(lat) / HEIGHT) * height - y);
      return show(places.reduce((one, other) => (far(other) < far(one) ? other : one)).id);
    }
    showNearest((x / width) * 360 - 180, 90 - (y / height) * 180);
  };
  const press = async (event: TargetedKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && popup) return close();
    const [right, up] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key] ?? [0, 0];
    if (event.target !== event.currentTarget || !(right || up)) return;
    event.preventDefault();
    const all = data ?? (await samples());
    setData(all);
    show(all.beside(shown.lon, shown.lat, right!, up!));
  };

  const angle = `${num(shown.angle)}°`;
  const reach = `${num(shown.reach)} cm`;
  const cell = drawing(Number(shown.angle), Number(shown.reach), shown.lon, shown.lat);
  const side = `${at.x / 7.2 > 58 ? "l" : "r"} ${at.y / 3.6 > 55 ? "t" : "b"}`;

  return (
    <section class="il-stage rs-mapstage" aria-label={w("Exploration: the reach of the cell over the globe", "Exploração: o alcance da célula no globo")}>
      <div class="vis rs-vis rs-mapvis">
        <p class="cap" aria-live="polite">
          <b>{shown.name}</b> · {w("base angle", "ângulo da base")} {angle} · {w("reach", "alcance")} {reach}
        </p>
        <div class="rs-wwrap">
          <div
            class="rs-wmap"
            ref={box}
            tabIndex={0}
            role="application"
            aria-label={w("World map: the arrow keys move the chosen place by two degrees", "Mapa-múndi: as setas movem o lugar escolhido de dois em dois graus")}
            onClick={click}
            onKeyDown={press}
          >
            <img src={map} alt="" width={1440} height={720} draggable={false} />
            <Overlay lang={lang} places={places} chosen={sample ? undefined : known} mark={sample ? at : undefined} />
            <div class="rs-hits">
              {places.map(({ id, full, lon, lat }) => (
                <button
                  class="rs-hot"
                  type="button"
                  key={id}
                  style={`left:${((100 * X(lon)) / WIDTH).toFixed(2)}%;top:${((100 * Y(lat)) / HEIGHT).toFixed(2)}%`}
                  aria-label={full[lang]}
                  aria-pressed={!sample && id === known.id}
                  onClick={(event) => event.detail === 0 && show(id)}
                />
              ))}
            </div>
          </div>
          {popup && (
            <div class={`rs-pop ${side}`} style={`left:${(at.x / 7.2).toFixed(2)}%;top:${(at.y / 3.6).toFixed(2)}%`} role="dialog" aria-label={shown.full} onKeyDown={(event) => event.key === "Escape" && close()}>
              <button class="x" type="button" aria-label={w("Close", "Fechar")} onClick={close}>
                ×
              </button>
              <p class="t">{shown.full}</p>
              <p class="k">{shown.kind}</p>
              <dl>
                <div>
                  <dt>{w("Base angle", "Ângulo da base")}</dt>
                  <dd>{angle}</dd>
                </div>
                <div>
                  <dt>{w("Reach", "Alcance")}</dt>
                  <dd>{reach}</dd>
                </div>
              </dl>
              <p class="n">{shown.about}</p>
            </div>
          )}
        </div>
        <p
          class="il-sr"
          role="img"
          aria-label={w(
            `World map of the reach of the level-13 cell, from ${numbers.shortest} cm where the cell is square to ${numbers.farthest} cm near the poles along the antimeridian; chosen: ${shown.full}, base angle ${angle}, reach ${reach}.`,
            `Mapa-múndi do alcance da célula de nível 13, de ${num(numbers.shortest)} cm, onde a célula é quadrada, a ${num(numbers.farthest)} cm perto dos polos, ao longo do antimeridiano; escolhido: ${shown.full}, ângulo da base ${angle}, alcance ${reach}.`,
          )}
        />
        <StageTip lang={lang}>
          {w(
            "The map colors the reach of the level-13 cell over the globe, from the frozen map of 1° bins; lines mark 0.75, 1.00, 1.25 and 1.50 cm. Tap anywhere for the nearest sample, or a dot for a position measured one by one. Below, the cell at the chosen place: a parallelogram of 1 cm² whose base angle θ changes with position; the dashed circle is its reach, from the center to the farthest corner.",
            "As cores do mapa são o alcance da célula de nível 13 no globo, a partir do mapa congelado de células de 1°; as linhas marcam 0,75, 1,00, 1,25 e 1,50 cm. Toque em qualquer lugar para ver a amostra mais próxima, ou num ponto para uma posição medida uma a uma. Abaixo, a célula no lugar escolhido: um paralelogramo de 1 cm² cujo ângulo da base θ muda com a posição; o círculo tracejado é o alcance, do centro ao canto mais distante.",
          )}
        </StageTip>
      </div>
      <div class="vis rs-vis rs-mapfoot">
        <div class="rs-wfoot">
          <div class="rs-cbar">
            <p class="lb">
              {w("Reach of the ", "Alcance da célula de ")}
              <Term id="level13" lang={lang}>
                {w("level-13", "nível 13")}
              </Term>
              {w(" cell, cm", ", cm")}
            </p>
            <div class="bar" />
            <div class="tk">
              {LINES.map(([line]) => (
                <span key={line} style={`left:${((100 * (Number(line) - LOW)) / (HIGH - LOW)).toFixed(1)}%`}>
                  {num(line)}
                </span>
              ))}
            </div>
            <p class="nt">{w("Tap the map or a dot · land outline: Natural Earth", "Toque no mapa ou num ponto · contorno: Natural Earth")}</p>
          </div>
          <div class="rs-wcell">
            <svg
              class={`rs-cell${shown.trapezoid ? " hide" : ""}`}
              viewBox="0 0 300 300"
              role="img"
              aria-label={w(`Level-13 cell at ${shown.full}: base angle ${angle}, reach ${reach}.`, `Célula de nível 13 em ${shown.full}: ângulo da base ${angle}, alcance ${reach}.`)}
            >
              <circle class="reach" cx={cell.center} cy={cell.center} r={cell.reach} />
              <polygon class="cellp" points={cell.corners} />
              <path class="ang" d={cell.arc} />
              <line class="rad" x1={cell.center} y1={cell.center} x2={cell.farX} y2={cell.farY} />
              <circle class="ctr" cx={cell.center} cy={cell.center} r="4" />
              <text class="only-wide" x={cell.nameX} y={cell.nameY} style="font:600 11px var(--font-mono);fill:var(--ink)">
                θ
              </text>
              <text class="only-narrow st-theta" x={cell.middleX} y={cell.middleY}>
                θ
              </text>
            </svg>
            <ul class="rs-key">
              <li>
                <i style="background:var(--teal-wash);box-shadow:inset 0 0 0 2px var(--teal-ink)" />
                {w("cell, 1 cm sides", "célula, lados de 1 cm")}
              </li>
              <li>
                <i class="dash" style="color:var(--orange)" />
                {w("reach", "alcance")}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            <span>{w("Position", "Posição")}</span>
          </p>
          <div class="rs-chips" role="group" aria-label={w("Position", "Posição")}>
            {places.map(({ id, name }) => (
              <button type="button" key={id} aria-pressed={!sample && id === known.id} onClick={() => goTo(id)}>
                {name[lang]}
              </button>
            ))}
          </div>
        </div>
        <Facts>
          {[
            [w("Base angle", "Ângulo da base"), angle],
            [w("Reach", "Alcance"), reach],
            [w("Area", "Área"), "1 cm² (nominal)"],
          ]}
        </Facts>
        <p class="il-note" style="margin:-6px 0 0">
          {shown.note}
        </p>
        <Takeaway lang={lang}>
          {w("Every cell keeps its area; its shape changes with the place, and the reach goes from ", "Toda célula mantém a área; a forma muda com o lugar, e o alcance vai de ")}
          <Claim show={() => show("100w-35s")}>{num(numbers.shortest)} cm</Claim>
          {w(" to ", " a ")}
          <Claim show={() => show("chukotka")}>{num(numbers.farthest)} cm</Claim>.
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

function measured(lang: Lang, { name, full, lon, lat, angle, reach, apart }: Place): Shown {
  const w = words(lang);
  const kind = apart ? w("reference point", "ponto de referência") : w("extreme", "extremo");
  const about = apart
    ? `${w("|independent − library|", "|independente − biblioteca|")} ${numberIn(lang)(powers(apart))} m`
    : w("largest reach of the sampled globe", "maior alcance do globo amostrado");
  return { name: name[lang], full: full[lang], kind, about, note: `${full[lang]} · ${kind} · ${about}`, lon, lat, angle, reach, trapezoid: false };
}

function fromMap(lang: Lang, { lon, lat, angle, reach, trapezoid }: ReturnType<Samples["at"]> & object): Shown {
  const w = words(lang);
  const num = numberIn(lang);
  const degrees = (place: number, one: string, other: string) => `${num(String(Math.abs(place)))}° ${place >= 0 ? one : other}`;
  const name = `${degrees(lon, w("E", "E"), w("W", "W"))}, ${degrees(lat, "N", "S")}`;
  const quadrant = `${lat >= 0 ? "N" : "S"}${lon >= 0 ? "E" : "W"}`;
  const shape = trapezoid ? w("trapezoid at the edge of an extension, not equal-area by design", "trapézio na borda de uma extensão, de área diferente por desenho") : w("parallelogram", "paralelogramo");
  const zone = zoneOf(lon, lat);
  const kind = `${w(`${quadrant} quadrant`, `quadrante ${quadrant}`)} · ${shape}${zone ? ` · ${zone.name[lang]}` : ""}`;
  return {
    name,
    full: w(`Map sample at ${name}`, `Amostra do mapa em ${name}`),
    kind,
    about: w("Nearest sample of the frozen 1° map, every second bin; values rounded.", "Amostra mais próxima do mapa congelado de 1°, uma a cada duas células; valores arredondados."),
    note: `${w("Nearest sample of the frozen map (1° bins, every second one), values rounded", "Amostra mais próxima do mapa congelado (células de 1°, uma a cada duas), valores arredondados")} · ${kind}`,
    lon,
    lat,
    angle,
    reach,
    trapezoid,
  };
}

/** What goes over the image: the meridians and the parallels, the names of the lines, the two extensions and the places. */
function Overlay({ lang, places, chosen, mark }: { lang: Lang; places: readonly Place[]; chosen: Place | undefined; mark: { x: number; y: number } | undefined }) {
  const first = places[0]!;
  return (
    <svg class="rs-wov" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => X(-150 + 30 * i)).map((x) => (
        <line key={`x${x}`} class="gr" x1={x} x2={x} y1="0" y2={HEIGHT} />
      ))}
      {Array.from({ length: 5 }, (_, i) => Y(-60 + 30 * i)).map((y) => (
        <line key={`y${y}`} class="gr" x1="0" x2={WIDTH} y1={y} y2={y} />
      ))}
      <line class="gr eq" x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} />
      <line class="gr eq" x1={WIDTH / 2} x2={WIDTH / 2} y1="0" y2={HEIGHT} />
      {QUADRANTS.map(([name, x, y]) => (
        <text key={name} class="q" x={x} y={y} text-anchor={x < WIDTH / 2 ? "end" : "start"}>
          {name}
        </text>
      ))}
      {ZONES.map(({ name, west, east, south, north }) => (
        <>
          <rect class="zone" x={X(west).toFixed(1)} y={Y(north).toFixed(1)} width={(X(east) - X(west)).toFixed(1)} height={(Y(south) - Y(north)).toFixed(1)} />
          <text class="zl" x={(X(east) + 4).toFixed(1)} y={(Y((south + north) / 2) + 4).toFixed(1)}>
            {name[lang]}
          </text>
        </>
      ))}
      {LINES.map(([line, x, y]) => (
        <text key={line} class="iso" x={x} y={y} text-anchor="middle">
          {numberIn(lang)(line)} cm
        </text>
      ))}
      {places.map((place, i) => (
        <circle key={place.id} class={`pt${i === places.length - 1 ? " x" : ""}${place === chosen ? " on" : ""}`} cx={X(place.lon).toFixed(1)} cy={Y(place.lat).toFixed(1)} r="5" />
      ))}
      <circle class={mark ? "mk" : "mk hide"} cx={(mark?.x ?? X((chosen ?? first).lon)).toFixed(1)} cy={(mark?.y ?? Y((chosen ?? first).lat)).toFixed(1)} r="7" />
    </svg>
  );
}

function Method({ lang }: { lang: Lang }) {
  const w = words(lang);
  return (
    <>
      <p>
        {w(
          "Sampled cells: those containing 11 latitudes (0.05° to 89°) × 5 longitudes × 4 quadrants, the columns of the Greenwich meridian and of the antimeridian, the polar cells and points of the extension zones, at every level (1 to 13). Independent area: corners to the plane with PROJ (",
          "Células amostradas: as que contêm 11 latitudes (0,05° a 89°) × 5 longitudes × 4 quadrantes, as colunas do meridiano de Greenwich e do antimeridiano, as células dos polos e pontos das zonas de extensão, em todos os níveis (1 a 13). Área independente: cantos levados ao plano com o PROJ (",
        )}
        <code>+proj=sinu</code>
        {w("), sides densified as straight lines in the plane, back with PROJ, area on the ellipsoid by ", "), lados densificados como retas no plano, volta com o PROJ e área no elipsoide pela ")}
        <Term id="geographicLib" lang={lang}>
          GeographicLib
        </Term>
        {w(
          " with Richardson extrapolation; second measure: planar area in a Lambert azimuthal equal-area projection centered on the cell.",
          ", com extrapolação de Richardson; segunda medida: a área plana numa projeção azimutal equivalente de Lambert centrada na célula.",
        )}
      </p>
      <p>
        {w("Reach: ", "Alcance: ")}
        <code>cell_max_uncertainty</code>
        {w(
          ", from the centroid to the farthest vertex on the ellipsoid, for regular cells at level 13. It bounds the representation of a vertex by its cell; it is not the accuracy of a survey.",
          ", do centroide ao vértice mais distante no elipsoide, para células regulares de nível 13. Ele limita a representação de um vértice pela sua célula; não é a acurácia de um levantamento.",
        )}
      </p>
    </>
  );
}

function Sources({ lang, manifest }: { lang: Lang; manifest: string }) {
  const w = words(lang);
  return (
    <p>
      {w("Frozen result of the grid, conformance and geodesics (manifest ", "Resultado congelado da grade, da conformidade e das geodésicas (manifesto ")}
      <code>{manifest}</code>
      {w(
        "): reference points, extremes, area by level and the relation of the base angle; the reference figures of the angle and the reach on the globe. The grid only: no item of the base appears on this page.",
        "): pontos de referência, extremos, área por nível e a relação do ângulo da base; as figuras de referência do ângulo e do alcance no globo. Só a grade: nenhum item da base aparece nesta página.",
      )}
    </p>
  );
}
