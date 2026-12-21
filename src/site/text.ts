/** Texts of the frame of the pages: header, navigation, footer and the notice of a page that is still to come. */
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
  pagesOf: "Pages of {part}",
  part: "Part",
  description: "Why, proposal and results of registering cadastral geometries on an immutable ledger with an equal-area discrete global grid system.",
  underConstruction: "Under construction",
  underConstructionText: "So far this page has only its address, its navigation and the credits. Nothing here is a result.",
  notFound: "Page not found",
  notFoundText: "There is no page at this address.",
  backHome: "Go to the home page",
  by: "By",
  cite: "How to cite",
  citeLibrary: ["Library: Silva, I. N.", ", version {version}, {date}. PyPI."],
  citeData: "Data and results: Silva, I. N. ITACaRT Web Lab deposit, doi:",
  reserved: "[reserved]",
  resources: "Resources",
  documentation: "Documentation",
  package: "Python package on PyPI",
  source: "Source code",
  fine: ["ITACaRT © ITA and IEAv, BSD 3-Clause. Site content license", ". Results come from frozen experiments; restricted items appear only in aggregates."],
  license: "[text to confirm]",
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
  pagesOf: "Páginas de {part}",
  part: "Parte",
  description: "Por quê, proposta e resultados do registro de geometrias cadastrais numa rede imutável com um sistema de grade global discreta de áreas iguais.",
  underConstruction: "Em construção",
  underConstructionText: "Por enquanto, esta página só tem o endereço, a navegação e os créditos. Nada aqui é resultado.",
  notFound: "Página não encontrada",
  notFoundText: "Não há página neste endereço.",
  backHome: "Ir para o início",
  by: "Por",
  cite: "Como citar",
  citeLibrary: ["Biblioteca: Silva, I. N.", ", versão {version}, de {date}. PyPI."],
  citeData: "Dados e resultados: Silva, I. N. Depósito do ITACaRT Web Lab, doi:",
  reserved: "[reservado]",
  resources: "Recursos",
  documentation: "Documentação",
  package: "Pacote Python no PyPI",
  source: "Código-fonte",
  fine: ["ITACaRT © ITA e IEAv, BSD 3-Clause. Licença do conteúdo do site", ". Os resultados vêm de experimentos congelados; os itens restritos aparecem só em agregados."],
  license: "[pendente]",
};

export const text: Record<Lang, Text> = { en, pt };

/** The single version of the library: the one of the results. */
export const LIBRARY = { version: "1.3.0", date: "2026-12-18" };

export const PAPER = {
  before: "Silva, I. N.; Dietzsch, G.; Shiguemori, E. H. ITACaRT: An Equal-Area Parallelogram Discrete Global Grid System for Terrestrial Cadastral Mapping—Designed for Usability and Blockchain Integration.",
  journal: "Revista Brasileira de Cartografia",
  after: ", v. 77, 2025. doi:10.14393/rbcv77n0a-79281",
};

export const LINKS = {
  documentation: "https://itacart.github.io/itacart/",
  package: "https://pypi.org/project/itacart/",
  source: "https://github.com/itacart/itacart",
  beyondCoordinates: "https://beyond-coordinates.vercel.app/",
};
