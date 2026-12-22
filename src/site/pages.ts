/** The site map: every page, its address and its names in the two languages. Navigation, titles and the language switch read it. */

export type Lang = "en" | "pt";
export type Both = Record<Lang, string>;

export interface Page {
  id: string;
  /** Address without the first slash: English at the root, Portuguese under /pt. */
  path: Both;
  /** Name in the menus. */
  name: Both;
  /** Title of the page. */
  title: Both;
  /** Number inside its part, from 00, the overview. */
  number?: string | undefined;
}

export interface Group {
  name?: Both;
  /** What the group is about, under its name. */
  about?: Both;
  pages: Page[];
}

export interface Part {
  id: string;
  name: Both;
  overview: Page;
  groups: Group[];
}

const page = (id: string, number: string | undefined, path: [string, string], name: [string, string], title: [string, string] = name): Page => ({
  id,
  number,
  path: { en: path[0], pt: path[1] },
  name: { en: name[0], pt: name[1] },
  title: { en: title[0], pt: title[1] },
});

const OVERVIEW: [string, string] = ["Overview", "Visão geral"];

export const home = page("home", undefined, ["", "pt"], ["ITACaRT Web Lab", "ITACaRT Web Lab"]);

export const why: Part = {
  id: "why",
  name: { en: "Why", pt: "Por quê" },
  overview: page("why", "00", ["why", "pt/por-que"], OVERVIEW, ["Rethinking the Cadastre", "Repensando o cadastro"]),
  groups: [
    {
      name: { en: "Beyond Coordinates", pt: "Além das coordenadas" },
      about: { en: "Spatial reference", pt: "Referência espacial" },
      pages: [
        page("why/spatial-references", "01", ["why/spatial-references", "pt/por-que/referencias-espaciais"], ["Spatial references", "Referências espaciais"]),
        page("why/inside-a-cell", "02", ["why/inside-a-cell", "pt/por-que/dentro-da-celula"], ["Inside a cell", "Dentro da célula"]),
        page("why/quantization", "03", ["why/quantization", "pt/por-que/quantizacao"], ["Quantization and uncertainty", "Quantização e incerteza"]),
        page("why/cell-indexed-geometries", "04", ["why/cell-indexed-geometries", "pt/por-que/geometrias-indexadas"], ["Cell-indexed geometries", "Geometrias indexadas"]),
      ],
    },
    {
      name: { en: "Beyond Formats", pt: "Além dos formatos" },
      about: { en: "Record identity", pt: "Identidade do registro" },
      pages: [
        page("why/geometric-equivalence", "05", ["why/geometric-equivalence", "pt/por-que/equivalencia-geometrica"], ["Geometric equivalence", "Equivalência geométrica"]),
        page("why/implicit-choices", "06", ["why/implicit-choices", "pt/por-que/escolhas-implicitas"], ["Area and implicit choices", "Área e escolhas implícitas"]),
      ],
    },
    {
      name: { en: "Beyond Hashes", pt: "Além dos hashes" },
      about: { en: "Network limits", pt: "Limites da rede" },
      pages: [page("why/ledger-limits", "07", ["why/ledger-limits", "pt/por-que/limites-da-rede"], ["Ledger limits", "Limites da rede"])],
    },
  ],
};

export const proposal: Part = {
  id: "proposal",
  name: { en: "Proposal", pt: "Proposta" },
  overview: page("proposal", "00", ["proposal", "pt/proposta"], OVERVIEW, ["From Grid to Ledger", "Da grade à rede"]),
  groups: [
    {
      pages: [
        page("proposal/grid", "01", ["proposal/grid", "pt/proposta/grade"], ["The ITACaRT grid", "A grade ITACaRT"]),
        page("proposal/canonicalization", "02", ["proposal/canonicalization", "pt/proposta/canonizacao"], ["Cells as vertices", "Células como vértices"]),
        page("proposal/geometryblob", "03", ["proposal/geometryblob", "pt/proposta/geometryblob"], ["GeometryBlob and TreeBlob", "GeometryBlob e TreeBlob"]),
        page("proposal/registry", "04", ["proposal/registry", "pt/proposta/registro"], ["Registration", "Registro"]),
        page("proposal/vertical", "05", ["proposal/vertical", "pt/proposta/vertical"], ["Vertical information", "Informação vertical"]),
      ],
    },
  ],
};

export const results: Part = {
  id: "results",
  name: { en: "Results", pt: "Resultados" },
  overview: page("results", "00", ["results", "pt/resultados"], OVERVIEW, ["From Requirements to Evidence", "Dos requisitos às evidências"]),
  groups: [
    {
      name: { en: "The grid", pt: "A grade" },
      pages: [
        page("results/grid", "01", ["results/grid", "pt/resultados/grade"], ["Grid properties", "Propriedades da grade"], ["Geometric properties of the grid", "Propriedades da grade"]),
        page("results/library", "02", ["results/library", "pt/resultados/biblioteca"], ["Reference implementation", "Implementação de referência"], ["Evaluation of the reference implementation", "Implementação de referência"]),
        page("results/other-grids", "03", ["results/other-grids", "pt/resultados/outras-grades"], ["Comparison with other grids", "Comparação com outras grades"]),
      ],
    },
    {
      name: { en: "The representation", pt: "A representação" },
      pages: [
        page("results/binary", "04", ["results/binary", "pt/resultados/representacao-binaria"], ["Binary representation", "Representação binária"], ["Binary geometry representation", "Representação binária"]),
        page("results/grid-contribution", "05", ["results/grid-contribution", "pt/resultados/contribuicao-da-grade"], ["Contribution of the grid", "Contribuição da grade"]),
      ],
    },
    {
      name: { en: "The registry", pt: "O registro" },
      pages: [
        page("results/on-chain", "06", ["results/on-chain", "pt/resultados/registro-on-chain"], ["On-chain registration", "Registro on-chain"], ["On-chain registration and network limits", "Registro on-chain e limites da rede"]),
      ],
    },
  ],
};

export const about = page("about", undefined, ["about", "pt/sobre"], ["About", "Sobre"], ["About the ITACaRT Web Lab", "Sobre o ITACaRT Web Lab"]);
export const data = page("data", undefined, ["data", "pt/dados"], ["Data", "Dados"], ["Data and citation", "Dados e citação"]);

export const parts: Part[] = [why, proposal, results];

/** The pages of a part in reading order, the overview first. */
export const pagesOf = (part: Part): Page[] => [part.overview, ...part.groups.flatMap((group) => group.pages)];

export const allPages: Page[] = [home, ...parts.flatMap(pagesOf), about, data];

export const partOf = (target: Page): Part | undefined => parts.find((part) => pagesOf(part).includes(target));

export const href = (target: Page, lang: Lang): string => `/${target.path[lang]}`;

/** The same page in each language, as a search engine reads it, with the one of who speaks neither; “site” is the public address. */
export const alternates = (target: Page, site: URL): [language: string, address: string][] => [
  ["en", new URL(href(target, "en"), site).href],
  ["pt-BR", new URL(href(target, "pt"), site).href],
  ["x-default", new URL(href(target, "en"), site).href],
];
