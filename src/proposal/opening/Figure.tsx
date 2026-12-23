/**
 * The figure of the opening of Proposal: the map of the requirements, and over it, from the first step to the sixth, the components one on top of the
 * other. The styles show the layers of the steps passed. On paper and without scripts each step has a figure of its own, which is still.
 */
import opening from "../../generated/example/geometryblob.json";
import { Term } from "../../kit/pieces";
import { requirement } from "../../kit/requirement-list";
import { answers, facets } from "../../results/opening/steps";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

/** The requirements that each layer lights up, by its step. */
const MET: readonly (readonly number[])[] = [[], [2], [1], [3], [4, 6, 7], [3, 5, 7], []];
export const LAYERS = 6;
const LAST = LAYERS + 1;
const header = opening.hex.length / 2;

export interface Layer {
  /** Its page and its kind: “01 · Grid”. */
  place: string;
  name: string;
  gives: string;
  about: string;
  page: string;
}

export function layers(lang: Lang): Layer[] {
  const w = words(lang);
  return [
    {
      place: w("01 · Grid", "01 · Grade"),
      name: w("The ITACaRT grid", "A grade ITACaRT"),
      gives: w("Own reference · unit of area · hierarchy", "Referência própria · área · hierarquia"),
      about: w(
        "The grid gives a spatial reference of its own, the unit of area and the hierarchy. By itself it does not make a record compact or canonical.",
        "A grade dá uma referência espacial própria, a unidade de área e a hierarquia. Sozinha, ela não torna um registro compacto nem canônico.",
      ),
      page: "proposal/grid",
    },
    {
      place: w("02 · Vertices", "02 · Vértices"),
      name: w("Cells as vertices", "Células como vértices"),
      gives: w("Level-13 cells · centimeter-order uncertainty", "Nível 13 · ordem do centímetro"),
      about: w(
        "Each vertex is replaced by the level-13 cell that contains it and placed at its centroid; long edges are densified along the geodesic first.",
        "Cada vértice é trocado pela célula de nível 13 que o contém e posto no seu centroide; antes, as arestas longas são densificadas ao longo da geodésica.",
      ),
      page: "proposal/canonicalization",
    },
    {
      place: w("02 · Order", "02 · Ordem"),
      name: w("Canonicalization", "Canonização"),
      gives: w("One spelling per shape", "Uma grafia por forma"),
      about: w(
        "Ring direction is fixed at ingestion and each ring starts at its smallest cell; the parts of a multi-geometry are sorted and lines read both ways.",
        "O sentido do anel é fixado na ingestão e cada anel começa na sua menor célula; as partes de uma multigeometria são ordenadas, e as linhas, lidas nos dois sentidos.",
      ),
      page: "proposal/canonicalization",
    },
    {
      place: "03 · Bytes",
      name: "GeometryBlob",
      gives: w("Compression · declared profile", "Compressão · perfil declarado"),
      about: w(
        "Nine bytes declare the profile, the edge model, the densification and the resolution; each vertex then writes only the levels it does not share with the previous one.",
        "Nove bytes declaram o perfil, o modelo de aresta, a densificação e a resolução; depois, cada vértice escreve só os níveis que não tem em comum com o anterior.",
      ),
      page: "proposal/geometryblob",
    },
    {
      place: w("04 · Ledger", "04 · Rede"),
      name: w("Registration", "Registro"),
      gives: w("One record per identity · 1 cm² tokens", "Um por identidade · tokens de 1 cm²"),
      about: w(
        "The contract checks the blob, refuses a record whose identity already exists, stores the bytes and issues an ERC-721 token; a property's 1 cm² tokens are counted off chain from the blob.",
        "O contrato confere o blob, recusa um registro cuja identidade já existe, grava os bytes e emite um token ERC-721; os tokens de 1 cm² de uma propriedade são contados fora da rede a partir do blob.",
      ),
      page: "proposal/registry",
    },
    {
      place: w("05 · Extension", "05 · Extensão"),
      name: "VerticalBlob",
      gives: w("Heights beside the shape", "Alturas ao lado da forma"),
      about: w(
        "Zoning and infrastructure may carry heights in a VerticalBlob beside the GeometryBlob, which does not change. No volumes and no obstacle evaluation.",
        "Zoneamento e infraestrutura podem ter alturas num VerticalBlob ao lado do GeometryBlob, que não muda. Sem volumes nem avaliação de obstáculos.",
      ),
      page: "proposal/vertical",
    },
  ];
}

const SEQUENCE = opening.vertices.map(({ name }) => name);
const VERTICES = [[14, 44], [40, 10], [92, 8], [128, 30], [84, 50]] as const;
const TOKENS = [[108, 14], [118, 14], [128, 14], [108, 24], [118, 24], [128, 24], [138, 24]] as const;
/** The header and seven vertices, each one shorter or longer by what it shares: a drawing, not to scale. */
const BYTES = [[2, 30], [34, 14], [50, 26], [78, 14], [94, 12], [108, 14], [124, 12], [138, 10]] as const;

/** What each layer draws. */
const drawings = (lang: Lang) => [
  <>
    {[6, 30, 54, 78].map((x) => (
      <path key={x} class="mark" d={`M${x} 46 L${x + 24} 46 L${x + 44} 12 L${x + 20} 12 Z`} />
    ))}
    <path class="cell" d="M54 46 L78 46 L98 12 L74 12 Z" />
    <path class="mark" d="M66 46 L86 12 M64 29 L88 29" />
    <text class="lbl" x="104" y="50">
      1 cm²
    </text>
  </>,
  <>
    <path class="orig" d={`M${VERTICES.map((one) => one.join(" ")).join(" L")} Z`} />
    {VERTICES.map(([x, y]) => (
      <rect key={x} class="cell" x={x - 4} y={y - 4} width="8" height="8" rx="1.5" />
    ))}
    <circle class="hot" cx="40" cy="10" r="2.5" />
  </>,
  <>
    {SEQUENCE.map((name, i) => (
      <g key={name} class="chip" style={`--i:${i}`}>
        <rect class={i ? "blk" : "blk h"} x={4 + 20 * i} y="16" width="17" height="22" rx="4" />
        <text class="lbl" x={12.5 + 20 * i} y="31" text-anchor="middle">
          {name}
        </text>
      </g>
    ))}
    <path class="mark" d="M12 44 Q75 58 136 44" />
    <path class="hot" d="M136 44 l-6 -4 l1 7 z" />
  </>,
  <>
    {BYTES.map(([x, width], i) => (
      <rect key={x} class={i ? "blk" : "blk h"} x={x} y="18" width={width} height="20" rx="3" />
    ))}
    <text class="lbl" x="6" y="12">
      {header} B
    </text>
    <text class="lbl" x="52" y="12">
      {words(lang)("vertices", "vértices")}
    </text>
  </>,
  <>
    <rect class="blk" x="6" y="6" width="92" height="44" rx="6" />
    <path class="mark" d="M16 20 H70 M16 30 H86 M16 40 H60" />
    <rect class="blk h" x="74" y="34" width="18" height="12" rx="3" />
    {TOKENS.map(([x, y]) => (
      <rect key={`${x} ${y}`} class="cell" x={x} y={y} width="8" height="8" rx="1" />
    ))}
    <text class="lbl" x="106" y="48">
      1 cm²
    </text>
  </>,
  <>
    <path class="mark" d="M4 48 H146" />
    <path class="ramp" d="M10 44 L60 44 L140 12" />
    <path class="mark" d="M60 44 V48 M140 12 V48" />
    <circle class="hot" cx="60" cy="44" r="2.5" />
    <circle class="hot" cx="140" cy="12" r="2.5" />
  </>,
];

/** at: the step of a still figure. */
export function Figure({ lang, at }: { lang: Lang; at?: number }) {
  const w = words(lang);
  const still = at !== undefined;
  const mapped = !still || at === 0 || at === LAST;
  const said = answers(lang);
  const drawn = drawings(lang);
  const met = new Set(still ? MET.slice(0, at + 1).flat() : []);
  return (
    <div class="pz-stage">
      {!(still && mapped) && (
        <div class="pz-rr" aria-hidden="true">
          <span class="lb">{w("Requirements", "Requisitos")}</span>
          {said.map((_, i) => (
            <b key={i} class={`q${i + 1}${met.has(i + 1) ? " lit" : ""}`}>
              {i + 1}
            </b>
          ))}
        </div>
      )}
      {mapped && (
        <div class={`pz-scene pz-map on${at === LAST ? " filled" : ""}`} data-scene={still ? undefined : "map"}>
          <div class="il-rmap on-dark">
            <div class="hd" aria-hidden="true">
              <span>{w("Facet", "Faceta")}</span>
              <span>{w("Requirement", "Requisito")}</span>
              <span class="cmp-h">{w("Components", "Componentes")}</span>
            </div>
            {facets(lang).map(({ name, about, numbers }) => (
              <section key={name} style={`--n:${numbers.length}`}>
                <h3>
                  <small>{name}</small>
                  {about}
                </h3>
                {numbers.map((number) => {
                  const { short, components } = said[number - 1]!;
                  return (
                    <>
                      <button type="button" disabled={still} {...(still ? {} : { "aria-expanded": "false", "data-box": `requirement-${number}` })}>
                        <b>{number}</b>
                        <span class="full">{requirement(number, lang).name}</span>
                        <span class="short">{short}</span>
                      </button>
                      <span class="cmp">
                        {components.map((component) => (
                          <i key={component}>{component}</i>
                        ))}
                      </span>
                    </>
                  );
                })}
              </section>
            ))}
          </div>
          {(!still || at === LAST) && (
            <p class="ext">
              {w("Extension", "Extensão")} ·{" "}
              {still ? (
                "VerticalBlob"
              ) : (
                <Term id="verticalBlob" lang={lang}>
                  VerticalBlob
                </Term>
              )}
              {w(": heights", ": alturas")}
              <span class="full">{w(" beside the geometry,", " ao lado da geometria,")}</span> {w("for zoning and infrastructure.", "para zoneamento e infraestrutura.")}
              <span class="full"> {w("No requirement of its own.", "Sem requisito próprio.")}</span>
            </p>
          )}
        </div>
      )}
      {!(still && mapped) && (
        <div class={`pz-scene pz-stack ${still ? "on" : "off"}`} data-scene={still ? undefined : "stack"}>
          {layers(lang).map(({ place, name, gives }, i) =>
            still && i + 1 > at ? null : (
              <button key={name + place} class={`pz-ly l${i + 1}${still && i + 1 === at ? " now" : ""}`} type="button" disabled={still} {...(still ? {} : { "aria-expanded": "false", "data-box": `layer-${i + 1}` })}>
                <span class="tx">
                  <span class="n">{place}</span>
                  <span class="t">{name}</span>
                  <span class="g">{gives}</span>
                </span>
                <svg viewBox="0 0 150 56" aria-hidden="true">
                  {drawn[i]}
                </svg>
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
