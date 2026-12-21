/** What the opening says: the start, one step for each requirement, and the complete map. */
import type { glossary } from "../../kit/glossary";
import { Term } from "../../kit/pieces";
import { requirement } from "../../kit/requirement-list";
import { num, value, words } from "../../site/format";
import { outOf } from "../../site/numbers";
import { why, type Lang } from "../../site/pages";
import { area, areal, chain, edges, identity, items, platforms, reach, reference } from "./data";

/** Words, and between them the terms that have an explanation. */
export type Phrase = readonly (string | readonly [keyof typeof glossary, string])[];

/** In the figures of paper, which come after the same words with their explanations, a term is a word like the others. */
export function Say({ phrase, lang, bare }: { phrase: Phrase; lang: Lang; bare?: boolean | undefined }) {
  return (
    <>
      {phrase.map((piece) =>
        typeof piece === "string" ? (
          piece
        ) : bare ? (
          piece[1]
        ) : (
          <Term id={piece[0]} lang={lang}>
            {piece[1]}
          </Term>
        ),
      )}
    </>
  );
}

export interface Chart {
  caption: Phrase;
  bars: readonly { label: string; shown: string; length: number; teal?: boolean }[];
  longest: number;
  /** Where the line that crosses the bars is. */
  line?: number;
}

export interface Step {
  title: string;
  /** Over the title: the requirement, and its facet. */
  kicker: string;
  facet?: string;
  text: Phrase;
  /** What “More” adds. */
  more: string;
  /** In the figure: a chart and what it shows. */
  evidence: string;
  chart?: Chart;
  /** The figure in words. */
  figure: string;
  /** The page that has the whole result. */
  page?: string;
}

/** The facets are the groups of the first part, with the same requirements. */
const FACETS = [
  [1, 2],
  [3, 4, 5, 6],
  [7],
];
export const facets = (lang: Lang) => FACETS.map((numbers, i) => ({ name: why.groups[i]!.name![lang], about: why.groups[i]!.about![lang], numbers }));

/** What the map says of each requirement: its name for the phone, the components of the proposal and the evidence of the results. */
export const answers = (lang: Lang): { short: string; components: string[]; evidence: string[] }[] => {
  const w = words(lang);
  const cells = w("Cells as vertices", "Células como vértices");
  const library = w("Grid and library", "Grade e biblioteca");
  const registration = w("Registration", "Registro");
  const blob = "GeometryBlob";
  return [
    { short: w("Centimetric precision", "Precisão centimétrica"), components: [cells], evidence: [w("within the cell", "dentro da célula"), w("reach", "alcance")] },
    { short: w("Exact area as token unit", "Área exata como unidade"), components: [library, registration], evidence: [w("equal area", "áreas iguais"), w("area unit", "unidade de área")] },
    { short: w("One canonical identity", "Uma identidade canônica"), components: [w("Canonicalization", "Canonização"), blob], evidence: [w("one blob", "um só blob"), w("repeats refused", "repetidos recusados")] },
    { short: w("Determinism across platforms", "Determinismo entre plataformas"), components: [blob, library], evidence: [w("two platforms", "duas plataformas")] },
    { short: w("Reproducible token count", "Contagem reproduzível"), components: [registration], evidence: [w("exact count", "contagem exata"), w("read back", "relida da rede")] },
    { short: w("Declared edges and densification", "Arestas e densificação declaradas"), components: [cells, blob], evidence: [w("geodesics", "geodésicas"), w("500 m step", "passo de 500 m")] },
    { short: w("Fit in one transaction", "Caber em uma transação"), components: [blob, registration], evidence: [w("one transaction", "uma transação"), w("size predicted", "tamanho previsto")] },
  ];
};

export const extension = (lang: Lang): { full: Phrase; short: string } => {
  const w = words(lang);
  return {
    full: [
      w("Extension · ", "Extensão · "),
      ["verticalBlob", "VerticalBlob"],
      w(": heights beside the geometry, for zoning and infrastructure; evidence for requirements 3 and 7.", ": alturas ao lado da geometria, para zoneamento e infraestrutura; evidência para os requisitos 3 e 7."),
    ],
    short: w("Extension · heights in a VerticalBlob", "Extensão · alturas num VerticalBlob"),
  };
};

export function steps(lang: Lang): Step[] {
  const w = words(lang);
  const m = (text: string) => num(text, lang);
  const share = (text: string) => {
    const [some, all] = outOf(text);
    return { shown: m(text), length: (100 * value(some)) / value(all), teal: true };
  };
  const setNames = {
    "land-parcels": w("Land parcels", "Terrenos"),
    "administrative-zoning": w("Admin. zoning", "Zoneamento"),
    "plan-surfaces": w("Plan surfaces", "Sup. de planos"),
    synthetic: w("Synthetic", "Sintéticos"),
  };
  const families = {
    "catalog-items": w("catalog", "catálogo"),
    "random-polygon": w("polygon", "polígono"),
    "random-multipolygon": w("multipolygon", "multipolígono"),
    "random-line": w("line", "linha"),
  };
  const [blobs] = outOf(platforms.blobs);
  const [counts] = outOf(platforms.counts);
  const [low, high] = chain.increases;
  const points = area.points.map((at) => at.points);

  const answered: Omit<Step, "kicker" | "facet" | "figure">[] = [
    {
      title: w("Within its own cell", "Dentro da própria célula"),
      text: [
        w(
          `In ${reach.polygons} real polygons, no vertex moved beyond the reach of its own level-13 cell; that reach goes from ${reach.range}, depending on position.`,
          `Em ${reach.polygons} polígonos reais, nenhum vértice se deslocou além do alcance da sua própria célula de nível 13; esse alcance vai de ${m(reach.range)}, conforme a posição.`,
        ),
      ],
      more: w(
        `The largest displacement was ${reach.largest} of the cell's reach in real polygons and ${reach.byPosition} on a grid of ${reach.positions} positions. It is a representation uncertainty of the order of a centimeter; survey accuracy is a separate question.`,
        `O maior deslocamento foi de ${m(reach.largest)} do alcance da célula nos polígonos reais e de ${m(reach.byPosition)} numa grade de ${reach.positions} posições. É uma incerteza de representação, da ordem de um centímetro; a acurácia do levantamento é outra questão.`,
      ),
      evidence: w(
        `No vertex left the reach of its own cell: at most ${reach.largest} of it in the ${reach.polygons} real polygons.`,
        `Nenhum vértice saiu do alcance da sua célula: no máximo ${m(reach.largest)} dele em ${reach.polygons} polígonos reais.`,
      ),
      chart: {
        caption: [w("largest displacement ÷ own reach · line: the reach", "maior deslocamento ÷ alcance da célula · linha: o alcance")],
        bars: reach.bySet.map(({ id, largest }) => ({ label: setNames[id], shown: m(largest), length: value(largest), teal: true })),
        longest: 1.2,
        line: 1,
      },
      page: "results/binary",
    },
    {
      title: w("Equal area, counted", "Áreas iguais, contadas"),
      text: [
        w(
          `Every sampled cell keeps its nominal area, and in 10 m squares from 0° to 60° S the count gave ${area.cells} cells for ${area.measured} cm².`,
          `Toda célula amostrada mantém a sua área nominal, e em quadrados de 10 m, de 0° a 60° S, a contagem deu ${m(area.cells)} de células para ${m(area.measured)} cm².`,
        ),
      ],
      more: w(
        `Two independent measurements, GeographicLib and a Lambert azimuthal projection, agree with the nominal area to within their own numerical floor. Integer coordinates give from ${points[0]} to ${points.at(-1)} points per cm² over the same latitudes.`,
        `Duas medições independentes, a da GeographicLib e a de uma projeção azimutal de Lambert, concordam com a área nominal até o piso numérico de cada uma. As coordenadas inteiras dão de ${m(points[0]!)} a ${m(points.at(-1)!)} pontos por cm² nas mesmas latitudes.`,
      ),
      evidence: w("One level-13 cell per cm² at every latitude; integer points per cm² change with latitude.", "Uma célula de nível 13 por cm² em toda latitude; os pontos inteiros por cm² mudam com a latitude."),
      chart: {
        caption: [w("integer points per cm² · line: ", "pontos inteiros por cm² · linha: células de "), ["level13", w("level-13", "nível 13")], w(" cells, 1 per cm²", ", 1 por cm²")],
        bars: area.points.map(({ south, points }) => ({ label: `${south}°${south ? " S" : ""}`, shown: m(points), length: value(points) })),
        longest: 1.8,
        line: 1,
      },
      page: "results/grid-contribution",
    },
    {
      title: w("One blob in every test", "Um só blob em todos os testes"),
      text: [
        w(
          `No catalog item written in five spellings, and no random geometry, produced two different blobs; the contract refused the ${identity.refused} repeated records.`,
          `Nenhum item do catálogo, escrito em cinco grafias, e nenhuma geometria aleatória produziu dois blobs diferentes; o contrato recusou os ${identity.refused} registros repetidos.`,
        ),
      ],
      more: w(
        "Families tested: the catalog in five spellings, random polygons, multipolygons, lines and multipoints, and a fresh interpreter. One spelling comes from canonicalization, and works the same for integer coordinates.",
        "Famílias testadas: o catálogo em cinco grafias; polígonos, multipolígonos, linhas e multipontos aleatórios; e um interpretador iniciado do zero. A grafia única vem da canonização, e funciona do mesmo jeito com coordenadas inteiras.",
      ),
      evidence: w("No object gave two different blobs, in any family tested.", "Nenhum objeto deu dois blobs diferentes, em nenhuma das famílias testadas."),
      chart: {
        caption: [w("objects tested, by family · each gave one blob", "objetos testados, por família · cada um deu um só blob")],
        bars: identity.families.map(({ id, objects }) => ({ label: families[id], shown: m(objects), length: value(objects), teal: true })),
        longest: Math.max(...identity.families.map(({ objects }) => value(objects))),
      },
      page: "results/binary",
    },
    {
      title: w("Same on two platforms", "Igual em duas plataformas"),
      text: [
        w(
          `On Linux and Windows, the ${blobs} blobs of the base matched byte for byte and the ${counts} token counts were equal, with itacart ${platforms.version}.`,
          `No Linux e no Windows, os ${blobs} blobs da base saíram idênticos, byte a byte, e as ${counts} contagens de tokens, iguais, com a itacart ${platforms.version}.`,
        ),
      ],
      more: w(
        "Two platforms were tested; no other platform is claimed. Being the same on both is not by itself being exact: the next requirement shows that the counts are also exact.",
        "Duas plataformas foram testadas, e nada se afirma sobre outras. Ser igual nas duas não é, por si só, ser exato: o próximo requisito mostra que as contagens também são exatas.",
      ),
      evidence: w(`The ${counts} counts are the same on Linux and Windows.`, `As ${counts} contagens são iguais no Linux e no Windows.`),
      chart: {
        caption: [w("the same on Linux and Windows, base at 500 m", "iguais no Linux e no Windows, base a 500 m")],
        bars: [
          { label: "Blobs", ...share(platforms.blobs) },
          { label: w("Token counts", "Contagens"), ...share(platforms.counts) },
        ],
        longest: 100,
      },
      page: "results/library",
    },
    {
      title: w("Recounted, and how exact", "Contagem refeita, e exata"),
      text: [
        w(
          `The library counts, in whole numbers, the level-13 cells whose centers fall inside the polygon formed by the cells stored in the blob. In all ${areal} area items of the base, the count equals one written apart from the library.`,
          `A biblioteca conta, em números inteiros, as células de nível 13 cujos centros caem dentro do polígono formado pelas células guardadas no blob. Nos ${areal} itens de área da base, a contagem é igual à de um programa escrito à parte da biblioteca.`,
        ),
      ],
      more: w(
        `A center on the outline is decided by an exact half-open rule, the same on Linux and on Windows. On Fuji, every record was read back and its count recomputed from the bytes with version ${platforms.version}. The page on the reference implementation tells how the count changed in the versions before.`,
        `Um centro sobre o contorno é decidido por uma regra semiaberta exata, a mesma no Linux e no Windows. No Fuji, todo registro foi lido de volta, e a sua contagem, refeita a partir dos bytes com a versão ${platforms.version}. A página da implementação de referência mostra como a contagem mudou nas versões anteriores.`,
      ),
      evidence: w(`In all ${areal} area items, the count equals one written apart from the library.`, `Nos ${areal} itens de área, a contagem é igual à de um programa escrito à parte da biblioteca.`),
      chart: {
        caption: [w(`equal to a count written apart from the library, ${areal} area items`, `iguais a uma contagem escrita à parte da biblioteca, ${areal} itens de área`)],
        bars: [
          { label: "Linux", ...share(reference.linux) },
          { label: "Windows", ...share(reference.windows) },
        ],
        longest: 100,
      },
      page: "results/library",
    },
    {
      title: w("Edges read the same way", "Arestas lidas do mesmo jeito"),
      text: [
        w(
          `Edges longer than 500 m are divided along the geodesic before the cells are taken, and the header of the blob declares the step. With it, no straight edge between two consecutive vertices of the base departs more than ${edges.largest} mm from its geodesic.`,
          `As arestas com mais de 500 m são divididas ao longo da geodésica antes de virarem células, e o cabeçalho do blob declara o passo. Com ele, nenhuma aresta reta entre dois vértices seguidos da base se afasta mais de ${m(edges.largest)} mm da sua geodésica.`,
        ),
      ],
      more: w(
        `The library's geodesics stay within ${edges.error} m of GeographicLib up to ${edges.distance} km. With a 1 km step, ${edges.over} items had an edge more than 1 cm off, and the largest offset was ${edges.longer} mm.`,
        `As geodésicas da biblioteca ficam a até ${m(edges.error)} m das da GeographicLib, em distâncias de até ${m(edges.distance)} km. Com um passo de 1 km, ${edges.over} itens tinham uma aresta a mais de 1 cm da geodésica, e o maior afastamento foi de ${m(edges.longer)} mm.`,
      ),
      evidence: w(
        `With edges divided every 500 m, no straight edge strays more than ${edges.largest} mm from its geodesic.`,
        `Com as arestas divididas a cada 500 m, nenhuma aresta reta se afasta mais de ${m(edges.largest)} mm da sua geodésica.`,
      ),
      chart: {
        caption: [w("largest offset of a straight edge from its geodesic · line: 1 cm", "maior afastamento de uma aresta reta da sua geodésica · linha: 1 cm")],
        bars: edges.steps.map(({ step, offset, declared }) => ({ label: step, shown: `${m(offset)} mm`, length: value(offset), teal: declared })),
        longest: 25,
        line: 10,
      },
      page: "results/binary",
    },
    {
      title: w("Each record, one transaction", "Cada registro, uma transação"),
      text: [
        w(`Under the ${chain.limit} `, "Sob o "),
        ["blockGasLimit", w("block gas limit", "limite de gas do bloco")],
        w(
          ` read on Fuji on ${chain.readOn}, each of the ${chain.parcels} land-parcel records of the base fits in its own transaction. A larger record goes in stages.`,
          ` lido no Fuji em ${chain.readOn} (${m(chain.limit)}), cada um dos ${chain.parcels} registros de terrenos da base cabe numa transação só dele. Um registro maior vai em etapas.`,
        ),
      ],
      more: w(
        `Also with a 25% margin. The other limits on the page are sensitivity scenarios, not observations; a 10 km contour reaches ${chain.largest} vertices in one transaction at ${chain.short}. A record that does not fit is sent in stages and closes with the same identifier, for ${low} to ${high} more gas: a result beyond the requirement.`,
        `Também com folga de 25%. Os outros limites da página são cenários de sensibilidade, não observações; um contorno de 10 km chega a ${m(chain.largest)} vértices numa transação com ${chain.short}. Um registro que não cabe vai em etapas e se encerra com o mesmo identificador, com ${m(low)} a ${m(high)} a mais de gas: um resultado além do requisito.`,
      ),
      evidence: w(
        `Each of the ${chain.parcels} land-parcel records fits in one transaction under the ${chain.short} limit read on Fuji on ${chain.readOn}; larger records go in stages.`,
        `Cada um dos ${chain.parcels} registros de terrenos cabe numa transação sob o limite de ${chain.short} lido no Fuji em ${chain.readOn}; registros maiores vão em etapas.`,
      ),
      chart: {
        caption: [
          w(`gas of a 10 km contour by vertices · teal: one transaction, orange: in stages · line: ${chain.limit} read on `, `gas de um contorno de 10 km, por vértices · verde: uma transação, laranja: em etapas · linha: ${m(chain.limit)} lidos no `),
          ["fuji", "Fuji"],
        ],
        bars: chain.contours.map(({ vertices, gas, million, staged }) => ({ label: m(vertices), shown: `${m(million)} M`, length: gas, teal: !staged })),
        longest: 45e6,
        line: chain.gas,
      },
      page: "results/on-chain",
    },
  ];

  const facetOf = (number: number) => facets(lang).find(({ numbers }) => numbers.includes(number))!.about;
  const start = w("The map as the Proposal left it; the evidence column fills as you scroll.", "O mapa como a Proposta o deixou; a coluna das evidências se preenche conforme você rola a página.");
  const complete = w("Every requirement now has measured evidence, under the conditions of the experiments.", "Todo requisito tem agora evidência medida, nas condições dos experimentos.");
  return [
    {
      title: w("From Requirements to Evidence", "Dos requisitos às evidências"),
      kicker: w("Part 3 · Results", "Parte 3 · Resultados"),
      text: [
        w(
          `Frozen experiments on the ${items} geometries of the base, on two platforms and on a public test network answer each requirement, within the conditions tested.`,
          `Experimentos congelados com as ${items} geometrias da base, em duas plataformas e numa rede pública de testes, respondem a cada requisito, nas condições testadas.`,
        ),
      ],
      more: w(
        "Requirements and components as in the Proposal · results: nine frozen sets, with their manifests",
        "Requisitos e componentes como na Proposta · resultados: nove conjuntos congelados, com os seus manifestos",
      ),
      evidence: start,
      figure: w(
        "The requirement map as the Proposal left it: facets, requirements and components; the evidence column is empty.",
        "O mapa dos requisitos como a Proposta o deixou: facetas, requisitos e componentes; a coluna das evidências está vazia.",
      ),
    },
    ...answered.map((step, i): Step => {
      const { number } = requirement(i + 1, lang);
      return {
        ...step,
        kicker: `${w("Requirement", "Requisito")} ${number}`,
        facet: facetOf(number),
        figure: `${w(`Requirement ${number} lit, with its evidence: `, `Requisito ${number} aceso, com a sua evidência: `)}${step.evidence}`,
      };
    }),
    {
      title: w("Every requirement, its evidence", "Cada requisito, a sua evidência"),
      kicker: w("All requirements", "Todos os requisitos"),
      text: [
        w(
          "Each requirement now has measured evidence, under the conditions of the experiments. Every number on the next pages is read from a frozen result.",
          "Cada requisito tem agora evidência medida, nas condições dos experimentos. Todo número das próximas páginas é lido de um resultado congelado.",
        ),
      ],
      more: w("The extension, heights in a VerticalBlob, adds evidence to requirements 3 and 7.", "A extensão, com as alturas num VerticalBlob, acrescenta evidência aos requisitos 3 e 7."),
      evidence: complete,
      figure: w("The map complete: every requirement with its evidence; below, the extension for heights.", "O mapa completo: cada requisito com a sua evidência; abaixo, a extensão para as alturas."),
    },
  ];
}
