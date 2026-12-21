/** “Go deeper” of the comparison: how it was made, what it does not say, and where its numbers come from. */
import { numberIn } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Method as Numbers } from "./data";

export function Method({ lang, method }: { lang: Lang; method: Numbers }) {
  const w = words(lang);
  const num = numberIn(lang);
  const { polygons, smallest, largest, naturalEarth, step, placements, most } = method;
  return (
    <>
      <p>
        {w(
          `${polygons} polygons in five classes, from ${smallest} to the ${largest} of Brazil: large, medium and small countries, microstates and islands, and six lots generated from a fixed seed, irregular and turned at random, in both hemispheres. Countries from Natural Earth ${naturalEarth}; none crosses the antimeridian or reaches the polar caps. Every polygon is densified along the geodesic at ${step}, and its geodesic area on the WGS84 ellipsoid is the reference for all grids. Each grid gives the area as its library does: the number of cells times the area of a cell in ITACaRT and rHEALPix, whose cells have equal area on the ellipsoid; the sum of the areas of the cells in H3 and S2, whose libraries compute them on a sphere.`,
          `${polygons} polígonos em cinco classes, de ${smallest} aos ${num(largest)} do Brasil: países grandes, médios e pequenos, microestados e ilhas, e seis lotes gerados de uma semente fixa, irregulares e girados ao acaso, nos dois hemisférios. Os países vêm do Natural Earth ${naturalEarth}; nenhum cruza o antimeridiano nem chega às calotas polares. Todo polígono é densificado ao longo da geodésica a ${step}, e a sua área geodésica no elipsoide WGS84 é a referência de todas as grades. Cada grade dá a área como a sua biblioteca dá: o número de células vezes a área de uma célula no ITACaRT e no rHEALPix, cujas células têm área igual no elipsoide; a soma das áreas das células em H3 e S2, cujas bibliotecas as calculam numa esfera.`,
        )}
      </p>
      <p>
        {w(
          `Errors are compared between grids in a blocked experiment, with the cell size as the block. Each covering of H3, S2 and rHEALPix in the pairs of cells of about the same size is a block; every polygon is placed ${placements} times at random, moved as a whole on its local equal-area plane, and the count of ITACaRT at its 13 resolutions in each placement is read at exactly the mean cell of the covering. The root mean square of the error over the placements is compared by the Wilcoxon signed-rank and sign tests, over the blocks and over the polygons. Times come from one machine in one session; the time of the count at the cell of each block is interpolated between two of its resolutions, as the error, and the grids that list stop at ${most} cells per covering.`,
          `Os erros das grades são comparados num experimento em blocos, com o tamanho da célula como bloco. Cada cobertura de H3, S2 e rHEALPix nos pares de células de tamanho parecido é um bloco; todo polígono é posicionado ${placements} vezes ao acaso, movido inteiro no seu plano equivalente local, e a contagem do ITACaRT nas suas 13 resoluções, em cada posicionamento, é lida exatamente na célula média da cobertura. A raiz do erro quadrático médio nos posicionamentos é comparada pelos testes de Wilcoxon (postos sinalizados) e do sinal, sobre os blocos e sobre os polígonos. Os tempos vêm de uma máquina, numa sessão; o tempo da contagem na célula de cada bloco é interpolado entre duas das suas resoluções, como o erro, e as grades que listam param em ${num(most)} células por cobertura.`,
        )}
      </p>
    </>
  );
}

export function Cautions({ lang, step, same }: { lang: Lang; step: string; same: string }) {
  const w = words(lang);
  const cautions = [
    [
      w("Same cell size.", "Mesmo tamanho de célula."),
      w("The error of the count at the cell size of the other grid is interpolated between two of its resolutions; one block was extrapolated.", "O erro da contagem no tamanho de célula da outra grade é interpolado entre duas das suas resoluções; um bloco foi extrapolado."),
    ],
    [w("Significance.", "Significância."), w("Only against H3 and S2; against rHEALPix, the error is the same.", "Só contra H3 e S2; contra o rHEALPix, o erro é o mesmo.")],
    [
      w("Sphere.", "Esfera."),
      w(
        `H3 and S2 give the area of their cells on a sphere; their error comes from that sphere, not from the shape of their cells, and it vanishes near ${same} of latitude.`,
        `H3 e S2 dão a área das suas células numa esfera; o erro delas vem dessa esfera, e não da forma das células, e some perto de ${numberIn(lang)(same)} de latitude.`,
      ),
    ],
    [w("Times.", "Tempos."), w("They compare implementations, not grids; the time of the count grows slowly with the resolution, it is not constant.", "Comparam implementações, e não grades; o tempo da contagem cresce devagar com a resolução, não é constante.")],
    [
      w("Time at the same cell size.", "Tempo no mesmo tamanho de célula."),
      w("The time of the count at the cell of each block is interpolated between two of its resolutions, from the frozen times of one placement.", "O tempo da contagem na célula de cada bloco é interpolado entre duas das suas resoluções, a partir dos tempos congelados de um posicionamento."),
    ],
    [w("Reference.", "Referência."), w(`The geodesic area of the polygon densified at ${step}; below what it can measure, the charts show the floor.`, `A área geodésica do polígono densificado a ${step}; abaixo do que ela consegue medir, os gráficos mostram o piso.`)],
  ];
  return (
    <ul class="rs-claims" style="margin:0">
      {cautions.map(([title, text]) => (
        <li key={title}>
          <b>{title}</b> {text}
        </li>
      ))}
    </ul>
  );
}

const BENCHMARK = "https://github.com/gatorlab-geo/dggs-bench";
const PREPRINT = "10.31223/X5B47J";

export function Sources({ lang, method: { manifests, frozen, naturalEarth } }: { lang: Lang; method: Numbers }) {
  const w = words(lang);
  return (
    <>
      <p>
        {w("Frozen results of the blocked experiment (manifest ", "Resultados congelados do experimento em blocos (manifesto ")}
        <code>{manifests.blocked}</code>
        {w(`, frozen on ${frozen}), of the area comparison (`, `, congelado em ${frozen}), da comparação de área (`)}
        <code>{manifests.area}</code>
        {w("), of the pairs of about the same cell size (", "), dos pares de tamanho de célula parecido (")}
        <code>{manifests.pairs}</code>
        {w(") and of the times at the same cell size (", ") e dos tempos no mesmo tamanho de célula (")}
        <code>{manifests.times}</code>
        {w("). The earlier test of the area of the cells comes from the frozen comparison of cell geometry (", "). O teste anterior da área das células vem da comparação congelada da geometria das células (")}
        <code>{manifests.cells}</code>).
      </p>
      <p>
        {w(`Countries: Natural Earth ${naturalEarth}, public domain. H3, S2 and rHEALPix through the adapters of `, `Países: Natural Earth ${naturalEarth}, domínio público. H3, S2 e rHEALPix pelos adaptadores do `)}
        <a href={BENCHMARK}>dggs-bench</a>
        {w(", an open benchmark of discrete global grid systems (Juhász, 2026, doi:", ", um benchmark aberto de sistemas de grades globais discretas (Juhász, 2026, doi:")}
        <a href={`https://doi.org/${PREPRINT}`}>{PREPRINT}</a>
        {w(", preprint under review).", ", preprint em revisão).")}
      </p>
    </>
  );
}
