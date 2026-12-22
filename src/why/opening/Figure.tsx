/**
 * The figure of the opening of Why, one state for each step: a synthetic aerodrome in three layers, then overlaid; the tolerances of a survey;
 * the spellings of the zoo; an edge and three areas; the bytes against the limits; and the map of the requirements. The scene is drawn, not
 * measured; the values of the zoo come from the generator, and the reference values are cited.
 */
import example from "../../generated/example/why-opening.json";
import polygon from "../../generated/example/polygon.json";
import limits from "../../generated/example/ledger-polygons.json";
import { requirement } from "../../kit/requirement-list";
import { num, words } from "../../site/format";
import { why, type Lang } from "../../site/pages";

/** Where a button is in the square of the figure, from the fractions of its side from the left and from the top. */
const place = (x: number, y: number) => `left:${+(x * 100).toFixed(1)}%;top:${+(y * 100).toFixed(1)}%`;

/** The three layers of the scene: where their button is in the square of the figure, from its left and from its top, and what it says. */
export const layers = (lang: Lang) => {
  const w = words(lang);
  return [
    { n: 1, x: 0.045, y: 0.85, pos: place(0.045, 0.85), name: w("Property · land parcels", "Propriedade · parcelas de terra"), text: w("In SPUnet, a polygon in SIRGAS 2000; the area adopted is typed into a field of its own.", "No SPUnet, um polígono em SIRGAS 2000; a área adotada é digitada num campo próprio.") },
    { n: 2, x: 0.045, y: 0.535, pos: place(0.045, 0.535), name: w("Infrastructure · runway, buildings, markers", "Infraestrutura · pista, edificações, marcos"), text: w("Thematic records related to the parcels: points, lines or polygons.", "Registros temáticos ligados às parcelas: pontos, linhas ou polígonos.") },
    { n: 3, x: 0.045, y: 0.22, pos: place(0.045, 0.22), name: w("Zoning · protection surfaces, administrative zoning", "Zoneamento · superfícies de proteção, zoneamento administrativo"), text: w("Sets of obstacle limitation surfaces; the plans come as lines without heights.", "Conjuntos de superfícies limitadoras de obstáculos; os planos vêm como linhas sem altura.") },
  ] as const;
};

/** The relation that the overlay shows, and where its button is. */
export const relation = (lang: Lang) => {
  const w = words(lang);
  return {
    x: 0.184,
    y: 0.627,
    pos: place(0.184, 0.627),
    name: w("Relation to analyze", "Relação a analisar"),
    text: w("A building under an approach surface. Whether it is an obstacle depends on its top altitude and the surface above it.", "Uma edificação sob uma superfície de aproximação. Se é um obstáculo depende da sua altitude de topo e da superfície acima dela."),
  };
};

/** The short names of the requirements, for the map on the phone. */
const SHORT = {
  en: ["Centimetric precision", "Exact area as token unit", "One canonical identity", "Determinism across platforms", "Reproducible token count", "Declared edges and densification", "Fit in one transaction"],
  pt: ["Precisão centimétrica", "Área exata como unidade", "Uma identidade canônica", "Determinismo entre plataformas", "Contagem reproduzível", "Arestas e densificação declaradas", "Caber numa transação"],
};

const PLANE = "matrix(0.55 0 -0.30 0.28 248";
const SCENE = {
  zoning: (
    <>
      <path class="ae-ih" d="M254.4 437.2 L508.2 344.8 A150 150 0 0 0 405.6 62.8 L151.8 155.2 A150 150 0 0 0 254.4 437.2 Z" />
      <path class="ae-zone" d="M175.9 274.1 L196.4 330.5 L40.9 415.1 L2.4 309.3 Z" />
      <path class="ae-zone" d="M463.6 169.5 L484.1 225.9 L657.6 190.7 L619.1 84.9 Z" />
      <path class="ae-adm" d="M300 222 L318 268 L338 350" />
    </>
  ),
  infrastructure: (
    <>
      <path class="ae-twy" d="M232.2 317.5 L448.4 238.9" />
      <path class="ae-rwy" d="M200.4 288.7 L454.2 196.3 L459.6 211.3 L205.8 303.7 Z" />
      <rect class="ae-bld" x="339.5" y="299.4" width="22" height="14" rx="2" />
      <rect class="ae-bld" x="286.8" y="322.8" width="16" height="12" rx="2" />
      <rect class="ae-bld" x="406.6" y="274.6" width="18" height="12" rx="2" />
      <rect class="ae-bld" x="438.7" y="248.8" width="26" height="16" rx="2" />
      <path class="ae-mark" d="M270 337 l7 12 h-14 Z" />
    </>
  ),
  property: (
    <>
      <path class="ae-priv" d="M60.0 318.0 L128.0 300.0 L140.0 352.0 L72.0 372.0 ZM72.0 372.0 L140.0 352.0 L150.0 404.0 L84.0 424.0 ZM10.0 330.0 L60.0 318.0 L72.0 372.0 L18.0 386.0 Z" />
      <path class="ae-prop" d="M175.0 300.0 L215.0 262.0 L300.0 222.0 L420.0 175.0 L480.0 172.0 L512.0 210.0 L500.0 262.0 L430.0 300.0 L330.0 352.0 L240.0 372.0 L190.0 345.0 Z" />
    </>
  ),
};

/** The tolerances of a boundary vertex, on a logarithmic scale: the radius, the value and what it is for. */
const TOLERANCES = (lang: Lang) => {
  const w = words(lang);
  return [
    [90.4, 172.6, "8 cm", w("urban vertex · NBR 17047", "vértice urbano · NBR 17047")],
    [127.7, 135.3, "24 cm", w("two surveys of a vertex", "dois levantamentos")],
    [152.5, 110.5, "0.50 m", w("artificial boundary · INCRA", "limite artificial · INCRA")],
    [213.2, 49.8, "3.00 m", w("natural boundary", "limite natural")],
    [244.3, 18.7, "7.50 m", w("inaccessible boundary", "limite inacessível")],
  ] as const;
};

/**
 * at: the step of a still figure, for paper and for a page without scripts. It has only the layer of its step, the requirements met up to it,
 * and no buttons. Without it, the figure has every layer, and the story shows the one of the step in progress.
 */
/** The step at which each requirement is met, 1 to 7. */
const MET = [2, 2, 3, 3, 4, 4, 5];

export function Figure({ lang, at }: { lang: Lang; at?: number }) {
  const still = at !== undefined;
  const shows = (k: number) => !still || k === at;
  const layer = (k: number) => `wy-l wy-l${k}${still ? " on" : ""}`;
  const w = words(lang);
  const m = (text: string) => num(text, lang);
  const { rows, areas, edge, growth } = example;
  const shown = [
    [w("Reference", "Referência"), rows.reference, "ref"],
    [w("Start at V3", "Início no V3"), rows.start, "rep"],
    [w("Clockwise", "Sentido horário"), rows.clockwise, "rep"],
    ["WKB, big-endian", rows.wkb, "rep"],
    [w("6 decimals", "6 casas decimais"), rows.decimals, "geo"],
  ] as const;
  const bars = [
    // The ellipsoid is the reference: its difference is none, and its bar a sliver of 2 so that the row is seen.
    [w("Ellipsoid", "Elipsoide"), { equivalents: "0", bar: 0 }, 352],
    ["UTM 18N", areas.utm, 406],
    [w("Sphere", "Esfera"), areas.sphere, 460],
  ] as const;
  const line = (points: readonly (readonly number[])[]) => "M" + points.map(([x, y]) => `${x!.toFixed(1)} ${y!.toFixed(1)}`).join(" L");
  const facets = why.groups.map((group, i) => ({ group, numbers: [[1, 2], [3, 4, 5, 6], [7]][i]! }));
  const all = layers(lang);
  const pointed = relation(lang);
  return (
    <div class="wy-stage">
      <div class="wy-sq">
        {shows(0) && (
          <div class={layer(0)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              <g transform={`${PLANE} 24)`}>
                <rect class="ae-plane" x="0" y="0" width="560" height="560" rx="18" />
                {SCENE.zoning}
              </g>
              <text class="ae-lbl" x="24" y="54">
                3 · {w("Zoning", "Zoneamento")}
              </text>
              <text class="ae-sub" x="24" y="76">
                {w("protection surfaces", "superfícies de proteção")}
              </text>
              <g transform={`${PLANE} 200)`}>
                <rect class="ae-plane" x="0" y="0" width="560" height="560" rx="18" />
                {SCENE.infrastructure}
              </g>
              <text class="ae-lbl" x="24" y="230">
                2 · {w("Infrastructure", "Infraestrutura")}
              </text>
              <text class="ae-sub" x="24" y="252">
                {w("runway and buildings", "pista e edificações")}
              </text>
              <g transform={`${PLANE} 376)`}>
                <rect class="ae-plane" x="0" y="0" width="560" height="560" rx="18" />
                {SCENE.property}
              </g>
              <text class="ae-lbl" x="24" y="406">
                1 · {w("Property", "Propriedade")}
              </text>
              <text class="ae-sub" x="24" y="428">
                {w("land parcels", "parcelas de terra")}
              </text>
            </svg>
            {!still &&
              all.map(({ n, pos, name }) => (
                <button class="il-hs" type="button" style={pos} aria-label={w(`Layer ${n}: ${name}`, `Camada ${n}: ${name}`)} aria-expanded="false" data-box={`layer-${n}`}>
                  {n}
                </button>
              ))}
          </div>
        )}
        {shows(1) && (
          <div class={layer(1)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              {SCENE.property}
              {SCENE.zoning}
              {SCENE.infrastructure}
              <rect class="ae-bld rel" x="95.0" y="345.0" width="16" height="12" rx="2" />
              <circle class="ae-rel" cx="103.0" cy="351.0" r="20" />
              <path class="ae-lead" d="M119.0 365.0 L163.0 443.0" />
              <text class="ae-lbl b" x="167.0" y="455.0">
                {pointed.name}
              </text>
              <text class="ae-sub" x="167.0" y="475.0">
                {w("top altitude vs the approach surface", "altitude de topo diante da superfície de aproximação")}
              </text>
            </svg>
            <ul class="wy-legend">
              <li>
                <i class="k-prop" />
                {w("Property", "Propriedade")}
              </li>
              <li>
                <i class="k-infra" />
                {w("Infrastructure", "Infraestrutura")}
              </li>
              <li>
                <i class="k-zone" />
                {w("Zoning", "Zoneamento")}
              </li>
            </ul>
            {!still && (
              <button class="il-hs" type="button" style={pointed.pos} aria-label={pointed.name} aria-expanded="false" data-box="relation">
                !
              </button>
            )}
          </div>
        )}
        {shows(2) && (
          <div class={layer(2)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              <path class="ae-edge" d="M300 268 L40 470 M300 268 L548 420" />
              {TOLERANCES(lang).map(([r]) => (
                <circle class="ae-tol" cx="300" cy="268" r={r} />
              ))}
              <circle class="ae-dot" cx="300" cy="268" r="20.0" />
              <circle class="m-v" cx="300" cy="268" r="5" />
              {TOLERANCES(lang).map(([, y, value, what]) => (
                <text class="ae-tl" x="306" y={y}>
                  <tspan class="v">{m(value)}</tspan> {what}
                </text>
              ))}
              <text class="ae-tl" x="306" y="243.0">
                <tspan class="v">1 cm</tspan>
              </text>
              <g transform="translate(22 432)">
                <rect class="ae-card" width="268" height="70" rx="10" />
                <text class="ae-sub" x="14" y="24">
                  {w("Federal record · area adopted", "Registro federal · área adotada")}
                </text>
                <rect class="ae-field" x="14" y="34" width="180" height="26" rx="5" />
                <path class="ae-cursor" d="M24 39 V55" />
                <text class="ae-sub" x="204" y="53">
                  {w("m² (typed)", "m² (à mão)")}
                </text>
              </g>
              <text class="ae-sub" x="548" y="500" text-anchor="end">
                {w("log scale", "escala logarítmica")}
              </text>
            </svg>
          </div>
        )}
        {shows(3) && (
          <div class={layer(3)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              <g transform="translate(14 12) scale(0.42)">
                <path class="m-coord solid" d={polygon.outline} />
                {example.arrows.map(([x, y, angle]) => (
                  <path class="ae-arr" transform={`translate(${x} ${y}) rotate(${angle})`} d="M-7 -6 L5 0 L-7 6 Z" />
                ))}
                <circle class="ae-start" cx={polygon.vertices[0]![0]} cy={polygon.vertices[0]![1]} r="16" />
              </g>
              <text class="ae-big" x="292" y="70">
                {w("1 parcel", "1 parcela")}
              </text>
              <text class="ae-big" x="292" y="128">
                {w(`${example.spellings} spellings`, `${example.spellings} grafias`)}
              </text>
              <text class="ae-big o" x="292" y="186">
                {w(`${example.hashes} hashes`, `${example.hashes} hashes`)}
              </text>
              <text class="ae-sub" x="292" y="214">
                {w("keccak256 of the bytes", "keccak256 dos bytes")}
              </text>
              {shown.map(([name, row, look], i) => (
                <>
                  <text class={`ae-rl ${look}`} x="22" y={290 + 44 * i}>
                    {name}
                  </text>
                  <text class="ae-mono" x="158" y={290 + 44 * i}>
                    {row.text}…
                  </text>
                  <text class={`ae-mono h ${look}`} x="500" y={290 + 44 * i} text-anchor="end">
                    0x{row.hash}…
                  </text>
                </>
              ))}
              <text class="ae-sub" x="22" y="506">
                <tspan class="t-rep">{w("teal", "verde")}</tspan>
                {w(": same geometry, other bytes · ", ": mesma geometria, outros bytes · ")}
                <tspan class="t-geo">{w("orange", "laranja")}</tspan>
                {w(": the vertices moved", ": os vértices se moveram")}
              </text>
            </svg>
          </div>
        )}
        {shows(4) && (
          <div class={layer(4)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              <text class="ae-lbl" x="22" y="40">
                {w("A 15 km edge at 23° S", "Uma aresta de 15 km a 23° S")}
              </text>
              <path class="ae-par" d="M60 110 L500 110" />
              <path class="ae-geo" d="M60 110 Q280 250 500 110" />
              <circle class="m-v" cx="60" cy="110" r="5" />
              <circle class="m-v" cx="500" cy="110" r="5" />
              <path class="ae-meas" d="M280 110 V180" />
              <text class="ae-sub" x="290" y="150.0">
                {m(edge.offset)}
              </text>
              <text class="ae-sub" x="60" y="96">
                {w("along the parallel", "ao longo do paralelo")}
              </text>
              <text class="ae-sub" x="380" y="190">
                {w("geodesic", "geodésica")}
              </text>
              <text class="ae-sub" x="22" y="236">
                {w(`offset exaggerated about ${edge.exaggeration} times`, `afastamento exagerado cerca de ${m(edge.exaggeration)} vezes`)}
              </text>
              <text class="ae-lbl" x="22" y="318">
                {w("The zoo's area: difference from the ellipsoid", "A área do zoológico: diferença em relação ao elipsoide")}
              </text>
              <text class="ae-sub" x="22" y="338">
                {w("in 1 cm² equivalents, not cells", "em equivalentes de 1 cm², não em células")}
              </text>
              {bars.map(([name, value, y]) => (
                <>
                  <text class="ae-sub" x="22" y={y + 15}>
                    {name}
                  </text>
                  <rect class="ae-bar" x="196" y={y} width={Math.max(2, value.bar).toFixed(1)} height="20" rx="3" />
                  <text class="ae-mono" x={(204 + value.bar).toFixed(1)} y={y + 15}>
                    {m(value.equivalents)}
                  </text>
                </>
              ))}
            </svg>
          </div>
        )}
        {shows(5) && (
          <div class={layer(5)}>
            <svg class="m-svg" viewBox="0 0 560 560" aria-hidden="true">
              <path class="ae-lw" d="M70 40 h30" />
              <text class="ae-tl" x="110" y="45">
                <tspan class="v">WKB</tspan> · {w(`${growth.lines.wkb.bits} bits per vertex`, `${growth.lines.wkb.bits} bits por vértice`)}
              </text>
              <path class="ae-lg" d="M70 64 h30" />
              <text class="ae-tl" x="110" y="69">
                <tspan class="v">GeoJSON</tspan> · {w(`about ${growth.lines.geojson.bits} bits per vertex`, `cerca de ${growth.lines.geojson.bits} bits por vértice`)}
              </text>
              <path class="ae-lim" d="M70 88 h30" />
              <text class="ae-tl" x="110" y="93">
                <tspan class="v">{m(`${limits.contractText} bytes`)}</tspan> · {w("contract code limit (EIP-170)", "limite do código de contrato (EIP-170)")}
              </text>
              <path class="ae-axis" d="M70 120 V440 H500" />
              <text class="ae-sub" x="62" y="126" text-anchor="end">
                {growth.top}
              </text>
              <text class="ae-sub" x="62" y="444" text-anchor="end">
                0
              </text>
              <text class="ae-sub" x="70" y="462">
                0
              </text>
              <text class="ae-sub" x="500" y="462" text-anchor="end">
                {w(`${growth.most} vertices`, `${m(growth.most)} vértices`)}
              </text>
              <path class="ae-lim" d={`M70 ${growth.limit} H500`} />
              <path class="ae-lw" d={line(growth.lines.wkb.line)} />
              <path class="ae-lg" d={line(growth.lines.geojson.line)} />
              <circle class="ae-x" cx={growth.lines.wkb.crossing[0]} cy={growth.lines.wkb.crossing[1]} r="6" />
              <circle class="ae-x" cx={growth.lines.geojson.crossing[0]} cy={growth.lines.geojson.crossing[1]} r="6" />
              <path class="ae-hash" d="M70 438.8 H500" />
              <text class="ae-sub" x="500" y="431.8" text-anchor="end">
                {w("hash only · 32 bytes", "só o hash · 32 bytes")}
              </text>
              <text class="ae-sub" x="70" y="490">
                {w("Transaction: within the gas capacity of a block,", "Transação: dentro da capacidade de gas de um bloco,")}
              </text>
              <text class="ae-sub" x="70" y="508">
                {w("read from the network (ACP-176), never a constant.", "lida da rede (ACP-176), nunca uma constante.")}
              </text>
            </svg>
          </div>
        )}
        {shows(6) && (
          <div class={layer(6)}>
            <div class="il-rmap on-dark">
              <div class="hd" aria-hidden="true">
                <span>{w("Facet", "Faceta")}</span>
                <span>{w("Requirement", "Requisito")}</span>
                <span class="ghost-h">
                  <span class="full">{w("Components · in the Proposal", "Componentes · na Proposta")}</span>
                  <span class="short">{w("Proposal", "Proposta")}</span>
                </span>
              </div>
              {facets.map(({ group, numbers }) => (
                <section style={`--n:${numbers.length}`}>
                  <h3>
                    <small>{group.name![lang]}</small>
                    {group.about![lang]}
                  </h3>
                  {numbers.map((number) => (
                    <>
                      <button type="button" disabled={still} {...(still ? {} : { "aria-expanded": "false", "data-box": `requirement-${number}` })}>
                        <b>{number}</b>
                        <span class="full">{requirement(number, lang).name}</span>
                        <span class="short">{SHORT[lang][number - 1]}</span>
                      </button>
                      <span class="ghost" aria-hidden="true" />
                    </>
                  ))}
                </section>
              ))}
            </div>
          </div>
        )}
        {(!still || (at >= 2 && at <= 5)) && (
          <div class={still ? "wy-rr on" : "wy-rr"} aria-hidden="true">
            {[1, 2, 3, 4, 5, 6, 7].map((number) => (
              <span class={`r${number}${still && MET[number - 1]! <= at ? " lit" : ""}`}>{number}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
