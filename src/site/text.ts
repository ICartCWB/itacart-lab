/** Texts of the frame of the pages: header, navigation, footer and the notice of a page that is still to come. */
import deposit from "./deposit.json";
import type { Lang } from "./pages";

export const AUTHOR = { name: "Israel Nunes", url: "https://github.com/ICartCWB" };

export const LANGUAGE_TAG: Record<Lang, string> = { en: "en", pt: "pt-BR" };

const en = {
  site: "ITACaRT Web Lab",
  home: "ITACaRT Web Lab, home",
  skip: "Skip to content",
  main: "Main",
  menu: "Menu",
  language: "Language",
  toDark: "Switch to dark theme",
  toLight: "Switch to light theme",
  pagesOf: { why: "Pages of Why", proposal: "Pages of Proposal", results: "Pages of Results" } as Record<string, string>,
  part: "Part",
  description: "Why, proposal and results of registering cadastral geometries on an immutable ledger with an equal-area discrete global grid system.",
  notFound: "Page not found",
  notFoundText: "There is no page at this address.",
  backHome: "Go to the home page",
  by: "By",
  cite: "How to cite",
  citeLibrary: ["Library: Silva, I. N.", ", version {version}, {date}. PyPI."],
  citeData: "Data and results: Silva, I. N. ITACaRT Web Lab deposit, doi:",
  reserved: "[reserved]",
  card: "ITACaRT Web Lab, beside a cell of the grid split into 25 equal parallelograms",
  resources: "Resources",
  documentation: "Documentation",
  package: "Python package on PyPI",
  source: "Source code",
  fine: ["ITACaRT © ITA and IEAv, BSD 3-Clause. Texts and data of this site: ", "; code: MIT. Results come from frozen experiments; restricted items appear only in aggregates."],
};

type Text = typeof en;

const pt: Text = {
  site: "ITACaRT Web Lab",
  home: "ITACaRT Web Lab, início",
  skip: "Ir para o conteúdo",
  main: "Principal",
  menu: "Menu",
  language: "Idioma",
  toDark: "Mudar para o tema escuro",
  toLight: "Mudar para o tema claro",
  pagesOf: { why: "Páginas do Por quê", proposal: "Páginas da Proposta", results: "Páginas dos Resultados" },
  part: "Parte",
  description: "Por quê, proposta e resultados do registro de geometrias cadastrais numa rede imutável com um sistema de grade global discreta de áreas iguais.",
  notFound: "Página não encontrada",
  notFoundText: "Não há página neste endereço.",
  backHome: "Ir para o início",
  by: "Por",
  cite: "Como citar",
  citeLibrary: ["Biblioteca: Silva, I. N.", ", versão {version}, de {date}. PyPI."],
  citeData: "Dados e resultados: Silva, I. N. Depósito do ITACaRT Web Lab, doi:",
  reserved: "[reservado]",
  card: "ITACaRT Web Lab, ao lado de uma célula da grade dividida em 25 paralelogramos iguais",
  resources: "Recursos",
  documentation: "Documentação",
  package: "Pacote Python no PyPI",
  source: "Código-fonte",
  fine: ["ITACaRT © ITA e IEAv, BSD 3-Clause. Textos e dados deste site: ", "; código: MIT. Os resultados vêm de experimentos congelados; os itens restritos aparecem só em agregados."],
};

export const text: Record<Lang, Text> = { en, pt };

/** The single version of the library: the one of the results. */
export const LIBRARY = { version: "1.3.0", date: "2026-12-18" };

export const PAPER = {
  before: "Silva, I. N.; Dietzsch, G.; Shiguemori, E. H. ITACaRT: An Equal-Area Parallelogram Discrete Global Grid System for Terrestrial Cadastral Mapping—Designed for Usability and Blockchain Integration.",
  journal: "Revista Brasileira de Cartografia",
  after: ", v. 77, 2025. doi:10.14393/rbcv77n0a-79281",
};

/** The deposit with the data and the results, from the file that writes the deposit too: null until it has a DOI. */
const doi = deposit.doi as string | null;
export const DEPOSIT = doi === null ? null : { ...deposit, doi };

/** Of the texts, the figures and the data. The code is under the MIT license, in the file LICENSE. */
export const LICENSE = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
export const LINKS = {
  documentation: "https://itacart.github.io/itacart/",
  package: "https://pypi.org/project/itacart/",
  source: "https://github.com/itacart/itacart",
  beyondCoordinates: "https://beyond-coordinates.vercel.app/",
};
