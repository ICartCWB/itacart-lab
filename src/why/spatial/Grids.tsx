/** Six existing grids against what a cadastre asks: equal area on the ellipsoid, cells of round metric area, and identifiers with a hierarchy. */
import { Choice, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const GRIDS = ["h3", "s2", "rhealpix", "geosot", "dggrid", "parallels"] as const;
type Grid = (typeof GRIDS)[number];

export default function Grids({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [grid, choose] = useChoice<Grid>("grid", GRIDS, "h3");
  const no = w("No", "Não");
  const sphere = w("Icosahedron on a sphere", "Icosaedro numa esfera");
  const squares = w("Quadrilaterals (4)", "Quadriláteros (4)");
  const rows: Record<Grid, { name: string; cells: readonly [string, string, string, string]; verdict: string }> = {
    h3: {
      name: "H3",
      cells: [sphere, w("Hexagons (7)", "Hexágonos (7)"), no, w("15 (mean 0.895 m²)", "15 (média de 0,895 m²)")],
      verdict: w(
        "H3: neither equal area nor centimetric cells; containment between levels is exact in the index but approximate on the ground.",
        "H3: nem área igual nem células centimétricas; a contenção entre níveis é exata no índice, mas aproximada no terreno.",
      ),
    },
    s2: { name: "S2", cells: [w("Cube on a sphere", "Cubo numa esfera"), squares, no, w("30 (0.44 to 0.93 cm²)", "30 (0,44 a 0,93 cm²)")], verdict: w("S2: centimetric cells, without equal area.", "S2: células centimétricas, sem área igual.") },
    rhealpix: {
      name: "rHEALPix",
      cells: [w("Cube on an ellipsoid", "Cubo num elipsoide"), w("Squares (9 by default)", "Quadrados (9 por padrão)"), w("Yes", "Sim"), w("15 (under 1 m²)", "15 (menos de 1 m²)")],
      verdict: w(
        "rHEALPix: equal area through a sphere of equal area; cell areas are fractions of the ellipsoid's area, not round metric units.",
        "rHEALPix: área igual por meio de uma esfera de mesma área; as áreas das células são frações da área do elipsoide, não unidades métricas redondas.",
      ),
    },
    geosot: { name: "GeoSOT", cells: [w("Latitude and longitude", "Latitude e longitude"), squares, no, w("32 (centimetric)", "32 (centimétrico)")], verdict: w("GeoSOT: centimetric cells, without equal area.", "GeoSOT: células centimétricas, sem área igual.") },
    dggrid: {
      name: "DGGRID",
      cells: [sphere, w("Triangles, diamonds (4); hexagons (3, 4, 7)", "Triângulos, losangos (4); hexágonos (3, 4, 7)"), w("Yes (ISEA)", "Sim (ISEA)"), w("35 (attempted)", "35 (tentado)")],
      verdict: w(
        "DGGRID: equal area through a sphere of equal area; cell areas are not round metric units.",
        "DGGRID: área igual por meio de uma esfera de mesma área; as áreas das células não são unidades métricas redondas.",
      ),
    },
    parallels: {
      name: w("Parallels plane grid", "Grade do plano dos paralelos"),
      cells: [w("Ellipsoid", "Elipsoide"), w("Squares (no fixed ratio)", "Quadrados (sem razão fixa)"), w("Yes, except broken cells", "Sim, exceto células partidas"), w("Any grid size", "Qualquer tamanho")],
      verdict: w(
        "Parallels plane grid: equal area on the ellipsoid itself, but cells referred to by row and column, without identifiers that carry a hierarchy.",
        "Grade do plano dos paralelos: área igual sobre o próprio elipsoide, mas células referidas por linha e coluna, sem identificadores que carreguem hierarquia.",
      ),
    },
  };
  const labels = [w("Base", "Base"), w("Cells (ratio)", "Células (razão)"), w("Equal area", "Área igual"), w("Finest level", "Nível mais fino")] as const;

  return (
    <>
      <Choice class="ex-chipset" label={w("Grid", "Grade")} options={GRIDS.map((id) => ({ id, label: rows[id].name }))} chosen={grid} choose={choose} />
      <p class="ex-verdict">{rows[grid].verdict}</p>
      <div class="il-table-wrap">
        <table class="il-table stack ex-grids">
          <thead>
            <tr>
              <th scope="col">{w("Grid", "Grade")}</th>
              <th scope="col">{labels[0]}</th>
              <th scope="col">{w("Cells (refinement ratio)", "Células (razão de refinamento)")}</th>
              <th scope="col">{labels[2]}</th>
              <th scope="col">{labels[3]}</th>
            </tr>
          </thead>
          <tbody>
            {GRIDS.map((id) => (
              <tr class={id === grid ? "on" : ""}>
                <th scope="row">{rows[id].name}</th>
                {rows[id].cells.map((text, i) => (
                  <td data-label={labels[i]}>{text}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="il-note" style="margin:0">
        {w("Based on the documentation of each grid.", "Com base na documentação de cada grade.")}
      </p>
      <Takeaway lang={lang}>
        {w(
          "None of the grids examined combines equal-area cells on the ellipsoid, levels with cells of round metric area, and nested cells with hierarchical identifiers.",
          "Nenhuma das grades examinadas reúne células de área igual sobre o elipsoide, níveis com células de área métrica redonda e células aninhadas com identificadores hierárquicos.",
        )}
      </Takeaway>
    </>
  );
}
