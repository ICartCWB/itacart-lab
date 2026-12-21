/** Terms that a reader may not know, with one sentence each. A page explains a term where it first appears. */
import type { Both } from "../site/pages";

export const glossary = {
  lattice: {
    en: "Integer coordinates in units of 10⁻⁷ degree, a common way to store positions. The points of that lattice are not spread evenly over the ground: they crowd toward the poles.",
    pt: "Coordenadas inteiras em unidades de 10⁻⁷ grau, uma forma comum de guardar posições. Os pontos desse reticulado não se espalham por igual no terreno: eles se adensam em direção aos polos.",
  },
  latticePoints: {
    en: "Points of the integer lattice of 10⁻⁷ degree in longitude and latitude. On the ground they are not evenly spread: closer together toward the poles.",
    pt: "Pontos do reticulado inteiro de 10⁻⁷ grau em longitude e latitude. No terreno, eles não se espalham por igual: ficam mais próximos em direção aos polos.",
  },
  halfOpen: {
    en: "A rule that gives a point lying exactly on an edge to one side only, so that no cell is counted twice or lost.",
    pt: "Regra que dá a um lado só o ponto que cai exatamente sobre uma aresta, para que nenhuma célula seja contada duas vezes nem perdida.",
  },
  ulp: {
    en: "Unit in the last place: the smallest step by which a floating-point number can change.",
    pt: "Unidade na última casa (unit in the last place): o menor passo em que um número de ponto flutuante pode mudar.",
  },
  sstore2: {
    en: "A way to keep bytes on chain as the code of a small contract; for larger blobs it costs less gas than ordinary storage.",
    pt: "Forma de guardar bytes na rede como o código de um pequeno contrato; para blobs maiores, custa menos gas que o armazenamento comum.",
  },
  geographicLib: {
    en: "An independent library for geodesics on the ellipsoid, used here as the reference.",
    pt: "Biblioteca independente para geodésicas no elipsoide, usada aqui como referência.",
  },
  geometryBlob: {
    en: "The binary form of a geometry kept on chain: the level-13 cells of its vertices, compressed by shared prefixes.",
    pt: "A forma binária de uma geometria gravada na rede: as células de nível 13 dos seus vértices, comprimidas pelos prefixos em comum.",
  },
  verticalBlob: {
    en: "The binary form of the heights recorded beside a geometry, for zoning and infrastructure.",
    pt: "A forma binária das alturas gravadas ao lado de uma geometria, para zoneamento e infraestrutura.",
  },
  twkb: {
    en: "Tiny Well-Known Binary, a compact format for geometries; here only a size reference.",
    pt: "Tiny Well-Known Binary, um formato compacto de geometrias; aqui, só uma referência de tamanho.",
  },
  canonicalization: {
    en: "Rewriting a geometry so that every way of writing it gives the same sequence of vertices.",
    pt: "Reescrita de uma geometria para que toda forma de escrevê-la dê a mesma sequência de vértices.",
  },
  fuji: {
    en: "The public test network of Avalanche, where blocks and gas work as on the main network.",
    pt: "A rede pública de testes da Avalanche, em que blocos e gas funcionam como na rede principal.",
  },
  blockGasLimit: {
    en: "The most gas that all the transactions of one block may use together.",
    pt: "O máximo de gas que todas as transações de um bloco podem usar juntas.",
  },
  densificationStep: {
    en: "The longest edge allowed before an edge is divided along the geodesic.",
    pt: "O maior comprimento que uma aresta pode ter antes de ser dividida ao longo da geodésica.",
  },
  vincenty: {
    en: "A classic method to compute distances and directions on the ellipsoid.",
    pt: "Método clássico para calcular distâncias e direções no elipsoide.",
  },
  laea: {
    en: "Lambert azimuthal equal-area projection, an independent way to check cell areas.",
    pt: "Projeção azimutal equivalente de Lambert, uma forma independente de conferir a área das células.",
  },
  level13: {
    en: "The finest level of the grid: cells of 1 cm².",
    pt: "O nível mais fino da grade: células de 1 cm².",
  },
} satisfies Record<string, Both>;
