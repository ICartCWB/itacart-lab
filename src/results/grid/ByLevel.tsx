/** The area of the cells measured in two ways and the difference of the base angle from its formula, level by level. */
import { Axes, Chart, Dots, Line, scale, Spots, type Point } from "../../kit/Chart";
import { Choice, Facts, FoldedTable, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { plain, powers, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Angle, Area } from "./data";

const LEVELS = Array.from({ length: 13 }, (_, i) => i + 1);
const inPowers = (value: number) => (value === 1 || value === 100 ? String(value) : powers(value.toExponential()).replace("1 × ", ""));

const areaScale = scale({ width: 520, height: 230, x: [0.5, 13.5], y: [1e-12, 10], left: 58, log: "y" });

export function Areas({ lang, areas }: { lang: Lang; areas: readonly Area[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [level, choose] = useChoice("level", areas.map((area) => area.level), "13");
  const chosen = areas.find((area) => area.level === level)!;
  const line = (of: "geographicLib" | "lambert") => areas.map((area): Point => [Number(area.level), Number(area[of])]);
  const [geographicLib, lambert] = [line("geographicLib"), line("lambert")];
  return (
    <>
      <p class="rs-pkcap">{w("Log scale · tap a level", "Escala logarítmica · toque num nível")}</p>
      <Spots
        scale={areaScale}
        label={w("Level", "Nível")}
        spots={areas.map((area, i) => ({ id: area.level, at: geographicLib[i]!, label: w(`level ${area.level}`, `nível ${area.level}`) }))}
        chosen={level}
        choose={choose}
      >
        <Chart scale={areaScale} alt={w("Largest relative deviation of the cell area per level, two methods, log scale.", "Maior desvio relativo da área da célula por nível, dois métodos, escala logarítmica.")}>
          <Axes scale={areaScale} x={LEVELS} y={[1e-12, 1e-10, 1e-8, 1e-6, 1e-4, 1e-2, 1]} xName={w("level", "nível")} yName={w("largest relative deviation of the cell area", "maior desvio relativo da área da célula")} yText={inPowers} />
          <Line scale={areaScale} points={geographicLib} class="s1" />
          <Dots scale={areaScale} points={geographicLib} class="s1" />
          <Line scale={areaScale} points={lambert} class="s2 dash" />
          <Dots scale={areaScale} points={lambert} class="s2" />
        </Chart>
      </Spots>
      <ul class="rs-key">
        <li>
          <i class="ln" style="background:var(--series-1)" />
          GeographicLib
        </li>
        <li>
          <i class="dash" style="color:var(--series-2)" />
          {w("Lambert azimuthal equal-area (PROJ)", "Azimutal equivalente de Lambert (PROJ)")}
        </li>
      </ul>
      <Facts>
        {[
          [w(`Level ${level}`, `Nível ${level}`), w(`side ${chosen.side}`, `lado de ${chosen.side}`)],
          [w("Library", "Biblioteca"), w(`effective / nominal − 1 = ${chosen.library}`, `efetiva / nominal − 1 = ${chosen.library}`)],
          ["GeographicLib", num(powers(chosen.geographicLib))],
          [w("Lambert equal-area", "Lambert equivalente"), num(powers(chosen.lambert))],
        ]}
      </Facts>
      <p class="il-note" style="margin:6px 0 0">
        {w(
          "The curves show how finely each method can measure, not an error of the cell. At the fine levels GeographicLib reaches the floor of its polygon area, about the same for a polygon of any size, and its relative deviation grows as the cell shrinks; the Lambert projection resolves every level.",
          "As curvas mostram até onde cada método consegue medir, e não um erro da célula. Nos níveis finos, a GeographicLib chega ao piso da sua área de polígono, quase o mesmo para um polígono de qualquer tamanho, e o desvio relativo cresce quando a célula diminui; a projeção de Lambert resolve todos os níveis.",
        )}
      </p>
      <FoldedTable
        id="area-table"
        lang={lang}
        head={[w("Level", "Nível"), w("Nominal side", "Lado nominal"), w("Effective / nominal − 1", "Efetiva / nominal − 1"), "GeographicLib", "LAEA"]}
        rows={areas.map((area) => [area.level, area.side, area.library, num(powers(area.geographicLib)), num(powers(area.lambert))])}
      />
    </>
  );
}

const angleScale = scale({ width: 520, height: 210, x: [0.5, 13.5], y: [1e-6, 100], left: 58, log: "y" });
const FORMS = ["absolute", "signed"] as const;

export function Angles({ lang, angles }: { lang: Lang; angles: readonly Angle[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [form, choose] = useChoice("form", FORMS, "absolute");
  const points = angles.map((angle): Point => [Number(angle.level), Number(angle[form])]);
  const top = angles.reduce((one, other) => (Number(other[form]) > Number(one[form]) ? other : one));
  const look = form === "absolute" ? "s1" : "s2";
  return (
    <>
      <Choice
        label={w("Form of the relation", "Forma da relação")}
        options={[
          { id: "absolute", label: "cot θ = 1 − |λ · sin φ|" },
          { id: "signed", label: "cot θ = 1 − λ · sin φ" },
        ]}
        chosen={form}
        choose={choose}
      />
      <div class="rs-fig">
        <Chart
          scale={angleScale}
          alt={
            form === "absolute"
              ? w("Largest difference between the base angle and the relation, with |λ · sin φ|, per level.", "Maior diferença entre o ângulo da base e a relação, com |λ · sen φ|, por nível.")
              : w("Largest difference between the base angle and the relation, signed form, per level.", "Maior diferença entre o ângulo da base e a relação, na forma com sinal, por nível.")
          }
        >
          <Axes scale={angleScale} x={LEVELS} y={[1e-6, 1e-4, 1e-2, 1, 100]} xName={w("level", "nível")} yName={w("max difference from the relation (°)", "maior diferença em relação à fórmula (°)")} yText={inPowers} />
          <Line scale={angleScale} points={points} class={look} />
          <Dots scale={angleScale} points={points} class={look} />
        </Chart>
      </div>
      <Facts>{[[w("Largest difference", "Maior diferença"), w(`${plain(top[form])}° (level ${top.level})`, `${num(plain(top[form]))}° (nível ${top.level})`)]]}</Facts>
      <FoldedTable
        id="angle-table"
        lang={lang}
        head={[w("Level", "Nível"), w("Nominal side", "Lado nominal"), w("Max |θ − relation| (°)", "Máx. |θ − relação| (°)"), w("Signed form, λ sin φ < 0 (°)", "Forma com sinal, λ sen φ < 0 (°)")]}
        rows={angles.map(({ level, side, absolute, signed }) => [level, side, num(powers(absolute)), num(signed)])}
      />
    </>
  );
}
