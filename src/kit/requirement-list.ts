/** The seven requirements of a registry of geometries on a ledger. The pages say which ones their results answer. */
import type { Lang, Page } from "../site/pages";

export interface Requirement {
  number: number;
  name: string;
  text: string;
  from: string;
}

const requirements: Record<Lang, readonly Omit<Requirement, "number">[]> = {
  en: [
    {
      name: "Centimetric positional precision",
      text: "Each vertex must stay within a few centimeters of its surveyed position. It concerns positional precision, not the size of a cell.",
      from: "survey tolerances; partial land exchanges",
    },
    {
      name: "Exact area as the unit of the tokens",
      text: "If a property's tokens are its area, one token must be an exact, fixed unit of area at any latitude, and the count must follow from the geometry.",
      from: "area adopted as a typed number",
    },
    {
      name: "One canonical identity per geometry",
      text: "The same geometry must always give the same bytes, whatever the starting vertex, the direction or the platform that wrote it.",
      from: "unique identifiers; hashes of bytes",
    },
    {
      name: "Determinism across platforms",
      text: "The bytes, and every quantity derived from them, must be the same on every platform.",
      from: "replicated execution on every node",
    },
    {
      name: "Token count reproducible from on-chain data and the declared versions",
      text: "Any party must recompute the tokens of a property from the data on chain and the declared software versions, without trusting who registered it.",
      from: "audit by any party",
    },
    {
      name: "Declared edges and densification",
      text: "Between vertices kilometers apart the path of an edge is a choice, so the record must declare how edges are read and densified.",
      from: "long edges of protection surfaces",
    },
    {
      name: "Fit in one transaction",
      text: "A record must be written by a single transaction, within the gas capacity of a block, and code stored in one piece within 24,576 bytes.",
      from: "block gas capacity; contract size",
    },
  ],
  pt: [
    {
      name: "Precisão posicional centimétrica",
      text: "Cada vértice deve ficar a poucos centímetros da posição levantada. Trata da precisão posicional, não do tamanho da célula.",
      from: "tolerâncias de levantamento; trocas parciais de terreno",
    },
    {
      name: "Área exata como unidade dos tokens",
      text: "Se os tokens de um imóvel são a sua área, um token deve ser uma unidade de área exata e fixa em qualquer latitude, e a contagem deve decorrer da geometria.",
      from: "área adotada como número digitado",
    },
    {
      name: "Uma identidade canônica por geometria",
      text: "A mesma geometria deve dar sempre os mesmos bytes, qualquer que seja o vértice inicial, o sentido ou a plataforma que a escreveu.",
      from: "identificadores únicos; hashes de bytes",
    },
    {
      name: "Determinismo entre plataformas",
      text: "Os bytes, e toda grandeza derivada deles, devem ser os mesmos em toda plataforma.",
      from: "execução replicada em cada nó",
    },
    {
      name: "Contagem de tokens reproduzível a partir dos dados on-chain e das versões declaradas",
      text: "Qualquer parte deve recalcular os tokens de um imóvel a partir dos dados na rede e das versões declaradas, sem confiar em quem o registrou.",
      from: "auditoria por qualquer parte",
    },
    {
      name: "Arestas e densificação declaradas",
      text: "Entre vértices a quilômetros de distância, o caminho da aresta é uma escolha; o registro deve declarar como as arestas são lidas e densificadas.",
      from: "arestas longas das superfícies de proteção",
    },
    {
      name: "Caber em uma única transação",
      text: "Um registro deve ser gravado por uma única transação, dentro da capacidade de gas de um bloco, e o código guardado numa peça só, com até 24.576 bytes.",
      from: "capacidade de gas do bloco; tamanho de contrato",
    },
  ],
};

export const requirement = (number: number, lang: Lang): Requirement => {
  const found = requirements[lang][number - 1];
  if (!found) throw new Error(`There is no requirement ${number}`);
  return { number, ...found };
};

/** The requirements that each page leads to, in Why, that its component addresses, in Proposal, and that its results answer, in Results. */
const answers: Partial<Record<string, readonly number[]>> = {
  "why/spatial-references": [1, 2],
  "why/inside-a-cell": [2],
  "why/cell-indexed-geometries": [2, 7],
  "why/geometric-equivalence": [3, 4],
  "why/implicit-choices": [4, 5, 6],
  "why/ledger-limits": [7],
  "why/quantization": [1],
  "proposal/grid": [1, 2],
  "proposal/canonicalization": [1, 3, 6],
  "proposal/geometryblob": [3, 4, 6, 7],
  "proposal/registry": [2, 3, 4, 5, 7],
  "results/grid": [1, 2],
  "results/library": [2, 4, 5, 6],
  "results/other-grids": [2],
  "results/binary": [3, 4, 7],
  "results/grid-contribution": [1, 2, 3],
  "results/on-chain": [3, 5, 7],
};
export const answered = (page: Page, lang: Lang): Requirement[] => (answers[page.id] ?? []).map((number) => requirement(number, lang));
