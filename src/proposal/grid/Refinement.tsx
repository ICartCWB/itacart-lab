/** The figure of the page: the parent of the cell of V1 at a level, divided into its children, and the identifier with the code that the level adds. */
import example from "../../generated/example/grid.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { StageTip } from "../../kit/StageTip";
import { useWhole } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LINKS } from "../../site/text";

const { levels, codes, quadrant } = example;
const FIRST = 2;
const FINEST = levels.length;
/** The places named under the line: 25 km² is the first cell with a parent; then the hectare, the square meter and the square centimeter. */
const TICKS = [2, 5, 9, 13];
const plain = (code: string) => code.replace("(", "");
type Ratio = keyof typeof example.splits;

export default function Refinement({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [level, choose] = useWhole("level", FIRST, FINEST, FINEST);
  const deeper = useDeeper([
    { id: "construction", name: w("Construction", "Construção"), body: <Construction lang={lang} /> },
    { id: "ma", name: w("From Ma et al.", "De Ma et al."), body: <Before lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const { ratio, side, area } = levels[level - 1]!;
  const added = codes[level - 1]!;
  const split = num(ratio);
  const to = (one: number) => (
    <Claim show={() => choose(one)}>
      {num(levels[one - 1]!.area)} {w(`at level ${one}`, `no nível ${one}`)}
    </Claim>
  );
  return (
    <section class="il-stage" aria-label={w("Exploration: refinement of the grid", "Exploração: o refinamento da grade")}>
      <div class="vis">
        <div class="pz-fig">
          <p class="cap">
            <b>
              {w("Level", "Nível")} {level}
            </b>{" "}
            · {split} · {w("cell", "célula de")} {num(side)} · {num(area)}
          </p>
          <svg
            viewBox="0 0 520 270"
            role="img"
            aria-label={w(
              `Level ${level}: the parent cell split ${split} on the projection plane; child ${plain(added)} contains V1.`,
              `Nível ${level}: a célula-pai dividida em ${split} no plano da projeção; a filha ${plain(added)} contém o V1.`,
            )}
          >
            {example.splits[ratio as Ratio].map(({ code, d, at: [x, y] }) => {
              const on = code === added ? " on" : "";
              return (
                <>
                  <path class={`pz-kid${on}`} d={d} />
                  <text class={`pz-klbl${on}`} x={x} y={y} data-code="">
                    {plain(code)}
                  </text>
                </>
              );
            })}
            <polygon class="pz-par" points="10 260 260 260 510 10 260 10" />
          </svg>
          <p class="pz-id" role="group" aria-label={w("Identifier of V1", "Identificador do V1")}>
            <span>{quadrant}</span>
            {codes.map((code, i) => (
              <>
                <span>(</span>
                <span class={i + 1 < level ? "" : i + 1 === level ? "on" : "fine"} data-code="">
                  {plain(code)}
                </span>
              </>
            ))}
            <span>{")".repeat(codes.length)}</span>
          </p>
          <p class="cap" style="color:#a9b7cb">
            {w(`East is to the right · V1 of the zoo, ${quadrant} quadrant`, `O leste fica à direita · V1 do zoológico, quadrante ${quadrant}`)}
          </p>
        </div>
        <StageTip lang={lang}>
          {w(
            `The parent cell split into its 4 or 25 children on the projection plane, where every cell of a level is the same parallelogram. The orange child contains V1 of the zoo; its code is the one added to the identifier. In the ${quadrant} quadrant the grid is mirrored: codes grow westward and northward.`,
            `A célula-pai dividida em suas 4 ou 25 filhas no plano da projeção, em que toda célula de um nível é o mesmo paralelogramo. A filha em laranja contém o V1 do zoológico; o seu código é o que se acrescenta ao identificador. No quadrante ${quadrant} a grade é espelhada: os códigos crescem para oeste e para norte.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <Slider
          id="level"
          label={w("Level", "Nível")}
          low={FIRST}
          high={FINEST}
          value={level}
          choose={choose}
          shown={String(level)}
          ends={TICKS.map((one) => `${one} · ${num(one === FIRST ? levels[one - 1]!.side : levels[one - 1]!.area)}`)}
        />
        <Facts>
          {[
            [w("Split from the parent", "Divisão do pai"), split],
            [w("Base and height", "Base e altura"), num(side)],
            [w("Area", "Área"), num(area)],
            [w("Code at this level", "Código neste nível"), <code>{plain(added)}</code>],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              Each level splits the cell 1:4 or 1:25, so areas stay decimal: {to(3)}, {to(5)}, {to(9)} and {to(13)}. The identifier carries level, extent and area.
            </>,
            <>
              Cada nível divide a célula em 1:4 ou 1:25, e por isso as áreas ficam decimais: {to(3)}, {to(5)}, {to(9)} e {to(13)}. O identificador carrega nível, extensão e área.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Construction = ({ lang }: { lang: Lang }) => {
  const formula = (
    <p class="il-eq" tabIndex={0}>
      <i>x</i> = (<i>λ</i> − <i>λ</i>
      <sub>0</sub>) <i>N</i> cos <i>φ</i>, &nbsp; <i>y</i> = ∫<sub>0</sub>
      <sup>
        <i>φ</i>
      </sup>{" "}
      <i>M</i> d<i>φ</i>, &nbsp; {words(lang)("with", "com")} <i>N</i> = <i>a</i> / √(1 − <i>e</i>² sin² <i>φ</i>) {words(lang)("and", "e")} <i>M</i> = <i>a</i>(1 − <i>e</i>²) / (1 − <i>e</i>² sin² <i>φ</i>)<sup>3/2</sup>.
    </p>
  );
  return words(lang)(
    <>
      <p>
        The parallels plane projection (Zhou et al., 2007) is the sinusoidal projection on the ellipsoid. With <i>λ</i>
        <sub>0</sub> the central meridian, <i>a</i> the semi-major axis and <i>e</i> the first eccentricity:
      </p>
      {formula}
      <p>
        The abscissa is the length of the parallel from the central meridian and the ordinate the length of the meridian from the equator; the product of the scale factors and the cosine of the angular distortion is 1, so areas are kept. In the NE quadrant a
        cell with lower-left vertex (<i>x</i>, <i>y</i>) and size <i>l</i> has the vertices (<i>x</i> + <i>l</i>, <i>y</i>), (<i>x</i>, <i>y</i> + <i>l</i>) and (<i>x</i> − <i>l</i>, <i>y</i> + <i>l</i>); the other quadrants mirror them across the axes.
      </p>
    </>,
    <>
      <p>
        A projeção em plano de paralelos (<i>parallels plane</i>; Zhou et al., 2007) é a projeção sinusoidal sobre o elipsoide. Com <i>λ</i>
        <sub>0</sub> o meridiano central, <i>a</i> o semieixo maior e <i>e</i> a primeira excentricidade:
      </p>
      {formula}
      <p>
        A abscissa é o comprimento do paralelo a partir do meridiano central, e a ordenada, o do meridiano a partir do equador; o produto dos fatores de escala e do cosseno da distorção angular é 1, e por isso as áreas se conservam. No quadrante NE, uma
        célula com vértice inferior esquerdo (<i>x</i>, <i>y</i>) e tamanho <i>l</i> tem os vértices (<i>x</i> + <i>l</i>, <i>y</i>), (<i>x</i>, <i>y</i> + <i>l</i>) e (<i>x</i> − <i>l</i>, <i>y</i> + <i>l</i>); os outros quadrantes os espelham pelos eixos.
      </p>
    </>,
  );
};

const Before = ({ lang }: { lang: Lang }) =>
  words(lang)(
    <>
      <p>
        <b>Kept from the parallels plane grid</b> (Ma et al., 2009): construction on the ellipsoid, the same equal-area projection, base and height measured on the ellipsoid.
      </p>
      <p>
        <b>Changed:</b> the square becomes a parallelogram, about 45° from the center of each quadrant; the free size of each level becomes a mixed refinement, 1:4 and 1:25, with decimal areas; row and column labels stay only in the 10 km cells (X/Y), under a
        compositional hierarchical index.
      </p>
      <p>
        <b>Added:</b> mirrored quadrants, triangles along the prime meridian and extension areas at the antimeridian. The angular distortion is not removed (Fig. 8).
      </p>
    </>,
    <>
      <p>
        <b>Mantido da grade em plano de paralelos</b> (Ma et al., 2009): construção sobre o elipsoide, a mesma projeção equivalente, base e altura medidas no elipsoide.
      </p>
      <p>
        <b>Mudado:</b> o quadrado passa a paralelogramo, a cerca de 45° a partir do centro de cada quadrante; o tamanho livre de cada nível passa a um refinamento misto, 1:4 e 1:25, com áreas decimais; os rótulos de linha e coluna ficam só nas células de 10 km
        (X/Y), sob um índice hierárquico composicional.
      </p>
      <p>
        <b>Acrescentado:</b> quadrantes espelhados, triângulos ao longo do meridiano de Greenwich e áreas de extensão no antimeridiano. A distorção angular não é removida (Fig. 8).
      </p>
    </>,
  );

const Sources = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        Silva, I. N.; Dietzsch, G.; Shiguemori, E. H. (2025). ITACaRT. <i>Revista Brasileira de Cartografia</i> 77. doi:10.14393/rbcv77n0a-79281. CC BY 4.0: {w("Table 1 and Figs. 1–6 and 8.", "Tabela 1 e Figs. 1–6 e 8.")}
      </p>
      <p>{w("Zhou, C. et al. (2007), parallels plane projection; Ma, T. et al. (2009), a discrete square global grid on that projection.", "Zhou, C. et al. (2007), projeção em plano de paralelos; Ma, T. et al. (2009), uma grade global discreta de quadrados nessa projeção.")}</p>
      <p>
        {w("Conformance with the OGC DGGS specification is declared by the library and checked: see Results › Reference implementation. Code and API: ", "A conformidade com a especificação OGC de DGGS é declarada pela biblioteca e verificada: veja Resultados › Implementação de referência. Código e API: ")}
        <a href={LINKS.documentation}>{w("itacart documentation", "documentação da itacart")}</a>.
      </p>
    </>
  );
};
