/** From grid to ledger, told by the scroll: a figure that stays, and the seven steps that pass by it, one component each. The movement is in scroll.ts. */
import type { ComponentChildren } from "preact";
import opening from "../../generated/example/geometryblob.json";
import { Icon } from "../../kit/Icon";
import { Term } from "../../kit/pieces";
import { requirement } from "../../kit/requirement-list";
import { words } from "../../site/format";
import { href, proposal, results, type Lang } from "../../site/pages";
import { LIBRARY } from "../../site/text";
import { Figure, layers } from "./Figure";

interface Step {
  title: string;
  component?: string;
  text: ComponentChildren;
  more: string;
  /** The figure in words. */
  figure: string;
}

const header = opening.hex.length / 2;

export function steps(lang: Lang): Step[] {
  const w = words(lang);
  const level = (
    <Term id="level13" lang={lang}>
      {w("level-13", "nível 13")}
    </Term>
  );
  const blob = (
    <Term id="geometryBlob" lang={lang}>
      GeometryBlob
    </Term>
  );
  return [
    {
      title: w("From Grid to Ledger", "Da grade à rede"),
      text: w(
        "A grid, cells as vertices, one canonical spelling, a compact encoding and a registry let a ledger record hold the cadastral geometry itself.",
        "Uma grade, células como vértices, uma só grafia canônica, uma codificação compacta e um registro permitem que uma rede imutável guarde a própria geometria cadastral.",
      ),
      more: w(
        `Grid: Silva, Dietzsch and Shiguemori (2025), CC BY 4.0 · formats and interfaces: itacart ${LIBRARY.version} and the registry specifications`,
        `Grade: Silva, Dietzsch e Shiguemori (2025), CC BY 4.0 · formatos e interfaces: itacart ${LIBRARY.version} e as especificações do registro`,
      ),
      figure: w(
        "The requirement map as the Why part left it: three facets, seven requirements and an empty column for the components.",
        "O mapa de requisitos como a parte Por quê o deixou: três facetas, sete requisitos e uma coluna vazia para os componentes.",
      ),
    },
    {
      title: w("A grid of its own", "Uma grade própria"),
      component: w("Grid", "Grade"),
      text: w(
        "ITACaRT divides the WGS 84 ellipsoid into equal-area cells, down to 1 cm². Each identifier names a spatial unit with its level, extent, area and hierarchy.",
        "O ITACaRT divide o elipsoide WGS 84 em células de área igual, até 1 cm². Cada identificador nomeia uma unidade espacial com o seu nível, extensão, área e hierarquia.",
      ),
      more: w(
        "The grid gives the record a spatial reference of its own, the unit of area and the hierarchy. It does not make the record compact or canonical: those come from the next layers.",
        "A grade dá ao registro uma referência espacial própria, a unidade de área e a hierarquia. Ela não torna o registro compacto nem canônico: isso vem das camadas seguintes.",
      ),
      figure: w("First layer: the ITACaRT grid, a lattice of equal-area parallelogram cells. Requirement 2 lights up.", "Primeira camada: a grade ITACaRT, um reticulado de células de área igual em forma de paralelogramo. O requisito 2 se acende."),
    },
    {
      title: w("Cells as vertices", "Células como vértices"),
      component: w("Cells as vertices", "Células como vértices"),
      text: w(
        <>Each vertex becomes the {level} cell that contains it, placed at the cell's centroid: a representation uncertainty of the order of a centimeter.</>,
        <>Cada vértice vira a célula de {level} que o contém, posto no centroide da célula: uma incerteza de representação da ordem de um centímetro.</>,
      ),
      more: w(
        "The cell is 1 cm² in area; how far a written vertex can lie from its center depends on the shape of the cell and is measured in the Results. The survey's own accuracy stays outside the cell.",
        "A célula tem 1 cm² de área; a que distância do centro um vértice gravado pode estar depende da forma da célula e é medida nos Resultados. A acurácia do próprio levantamento fica fora da célula.",
      ),
      figure: w("Second layer: a polygon whose vertices go to level-13 cells. Requirement 1 lights up.", "Segunda camada: um polígono cujos vértices vão para células de nível 13. O requisito 1 se acende."),
    },
    {
      title: w("One spelling per shape", "Uma grafia por forma"),
      component: w("Canonicalization", "Canonização"),
      text: w(
        "Ring direction is fixed at ingestion, each ring starts at its smallest cell and parts are sorted: every spelling of these kinds gives one sequence.",
        "O sentido do anel é fixado na ingestão, cada anel começa na sua menor célula e as partes são ordenadas: toda grafia desses tipos dá uma só sequência.",
      ),
      more: w(
        "Covered: starting vertex, ring direction, order of parts, line direction, and format or writer once decoded. Not covered: extra or missing vertices, the order of holes, or vertices that fall into other cells.",
        "Cobertos: vértice inicial, sentido do anel, ordem das partes, direção da linha e, depois de decodificados, formato e programa. Não cobertos: vértices a mais ou a menos, a ordem dos buracos e vértices que caem em outras células.",
      ),
      figure: w("Third layer: a ring of seven cells that starts at its smallest cell. Requirement 3 lights up.", "Terceira camada: um anel de sete células que começa na sua menor célula. O requisito 3 se acende."),
    },
    {
      title: w("Shared prefixes, fewer bytes", "Prefixos comuns, menos bytes"),
      component: w("Compression", "Compressão"),
      text: w(
        <>
          The {blob} declares profile, edges and densification in {header} bytes; each vertex then writes only the levels it does not share with the previous one.
        </>,
        <>
          O {blob} declara perfil, arestas e densificação em {header} bytes; depois, cada vértice escreve só os níveis que não tem em comum com o anterior.
        </>,
      ),
      more: w(
        "Compactness comes from this compression, not from the grid: integer coordinates with differences reach the same order of size, as the Results show. The bytes are integers, the same on every platform.",
        "A compacidade vem dessa compressão, e não da grade: coordenadas inteiras com diferenças chegam à mesma ordem de tamanho, como mostram os Resultados. Os bytes são inteiros, iguais em toda plataforma.",
      ),
      figure: w(
        `Fourth layer: a strip of bytes, a ${header}-byte header and then vertices of shrinking size. Requirements 4, 6 and 7 light up.`,
        `Quarta camada: uma faixa de bytes, um cabeçalho de ${header} bytes e depois vértices cada vez menores. Os requisitos 4, 6 e 7 se acendem.`,
      ),
    },
    {
      title: w("One identity, one record", "Uma identidade, um registro"),
      component: w("Registration", "Registro"),
      text: w(
        "The contract validates the blob and refuses a second record with the same geometry, type, subtype and, when present, vertical data.",
        "O contrato valida o blob e recusa um segundo registro com a mesma geometria, o mesmo tipo e subtipo e, quando existem, os mesmos dados verticais.",
      ),
      more: w(
        "The record keeps the bytes, inline or as contract code, and an ERC-721 token for it; a property's 1 cm² tokens are counted off chain from the blob itself. The token represents the on-chain record; any legal effect depends on land law, not on the token standard.",
        "O registro guarda os bytes, em si mesmo ou como código de contrato, e um token ERC-721 para ele; os tokens de 1 cm² de uma propriedade são contados fora da rede a partir do próprio blob. O token representa o registro na rede; qualquer efeito jurídico depende do direito fundiário, e não do padrão do token.",
      ),
      figure: w("Fifth layer: a record card with its identity and its storage. Requirements 3, 5 and 7 light up.", "Quinta camada: uma ficha de registro com a sua identidade e a sua gravação. Os requisitos 3, 5 e 7 se acendem."),
    },
    {
      title: w("Heights beside the shape", "Alturas ao lado da forma"),
      component: w("Vertical information", "Informação vertical"),
      text: w(
        "Zoning and infrastructure can carry heights in a VerticalBlob beside the geometry, which does not change. The grid stays two-dimensional.",
        "Zoneamento e infraestrutura podem ter alturas num VerticalBlob ao lado da geometria, que não muda. A grade continua bidimensional.",
      ),
      more: w(
        "A single value, one value per vertex or a base and a height, in centimeters, with a declared vertical reference. With vertical data, the record's identity includes it. No volumes and no obstacle evaluation.",
        "Um só valor, um valor por vértice ou uma base e uma altura, em centímetros, com uma referência vertical declarada. Com dados verticais, a identidade do registro os inclui. Sem volumes nem avaliação de obstáculos.",
      ),
      figure: w("A dashed side layer: the VerticalBlob, heights beside the geometry, for zoning and infrastructure only.", "Uma camada lateral tracejada: o VerticalBlob, alturas ao lado da geometria, só para zoneamento e infraestrutura."),
    },
    {
      title: w("Every requirement, a component", "Cada requisito, um componente"),
      text: w("Each requirement now has the components that address it. The Results add the evidence.", "Cada requisito tem agora os componentes que o atendem. Os Resultados acrescentam as evidências."),
      more: w(
        "A requirement may need more than one component. The VerticalBlob extends the record and has no requirement of its own.",
        "Um requisito pode precisar de mais de um componente. O VerticalBlob estende o registro e não tem requisito próprio.",
      ),
      figure: w(
        "The requirement map with the column of components filled in; the VerticalBlob stays apart, as an extension.",
        "O mapa de requisitos com a coluna dos componentes preenchida; o VerticalBlob fica à parte, como uma extensão.",
      ),
    },
  ];
}

/** A small box, closed at first. kit/boxes.ts opens it. */
function Box({ lang, id, class: other, children }: { lang: Lang; id: string; class?: string; children?: ComponentChildren }) {
  return (
    <div class={other ? `il-pop ${other}` : "il-pop"} role="status" id={id} hidden>
      <button class="x" type="button" aria-label={words(lang)("Close", "Fechar")}>
        <Icon name="close" />
      </button>
      {children}
    </div>
  );
}

/** start: the name of the first step in the header, “Start”. */
export function Story({ lang, start }: { lang: Lang; start: string }) {
  const w = words(lang);
  const all = steps(lang);
  const last = all.length - 1;
  const question = w("What am I seeing?", "O que estou vendo?");
  const pages = proposal.groups.flatMap((group) => group.pages);
  return (
    <section class="il-story pz s0 at-0" aria-label={w("Proposal story", "História da Proposta")} data-story>
      <div class="il-story-stage">
        <div class="il-story-vis">
          <Figure lang={lang} />
        </div>
        <div class="il-story-tools">
          <button class="il-story-btn" type="button" aria-pressed="false" aria-label={w("Turn animations off", "Desligar animações")} data-motion>
            <Icon name="pause" />
            <Icon name="play" />
          </button>
          <button class="il-tipbtn on-dark" type="button" aria-label={question} aria-expanded="false" data-box="about-figure" style="margin:8px 6px 0 0">
            <Icon name="info" size={14} />
          </button>
        </div>
        <div class="il-story-rail" role="group" aria-label={w("Steps", "Passos")}>
          {all.slice(1).map(({ title }, i) => (
            <button key={title} type="button" class="" aria-label={w(`Step ${i + 1} of ${last}: ${title}`, `Passo ${i + 1} de ${last}: ${title}`)}>
              <span />
            </button>
          ))}
        </div>
        <div class="il-story-badge">
          <span class="il-badge ref">
            <Icon name="book" size={14} />
            <span class="full">{w("Reference values · specifications", "Valores de referência · especificações")}</span>
            <span class="short">{w("Reference values", "Valores de referência")}</span>
          </span>
        </div>
        <Box lang={lang} id="about-figure">
          <b>{question}</b>{" "}
          <span class="st-plain" data-said>
            {all[0]!.figure}
          </span>
        </Box>
        {layers(lang).map(({ name, about, page }, i) => (
          <Box lang={lang} id={`layer-${i + 1}`}>
            <b>{name}.</b> {about} <a href={href(pages.find(({ id }) => id === page)!, lang)}>{w("Open the page", "Abrir a página")}</a>
          </Box>
        ))}
        {[1, 2, 3, 4, 5, 6, 7].map((number) => {
          const { name, text, from } = requirement(number, lang);
          return (
            <Box lang={lang} id={`requirement-${number}`} class="pz-req-pop">
              <b>
                {number} · {name}.
              </b>{" "}
              {text}{" "}
              <span class="src">
                {w("Source", "Origem")}: {from}.
              </span>
            </Box>
          );
        })}
      </div>
      <div class="il-story-steps">
        {all.map(({ title, component, text, more, figure }, step) => (
          <section key={step} class={step === 0 ? "il-step on" : "il-step"} id={`step-${step}`} aria-labelledby={step === 0 ? "hero-title" : `step-${step}-t`} data-place data-count={step > 0 ? `${step}/${last}` : undefined} data-name={step === 0 ? start : undefined}>
            <div class="il-step-card">
              {step === 0 ? (
                <>
                  <p class="st-kicker">{w("Part 2 · Proposal", "Parte 2 · Proposta")}</p>
                  <h1 class="st-h1" id="hero-title">
                    {title}
                  </h1>
                  <p class="st-lede">{text}</p>
                  <p class="il-story-cue">
                    <Icon name="arrowDown" size={14} />
                    {w("Scroll to follow · ", "Role para acompanhar · ")}
                    <a class="il-story-skip" href="#after-story">
                      {w("Skip the story", "Pular a história")}
                    </a>
                  </p>
                  <p class="il-sr" data-figure>
                    {figure}
                  </p>
                  <p class="st-src">{more}</p>
                </>
              ) : (
                <>
                  <p class="il-step-k">
                    {step} / {last}
                    <span class="fk">{component}</span>
                  </p>
                  <h2 class="il-step-t" id={`step-${step}-t`}>
                    {title}
                  </h2>
                  <p class="il-step-x">{text}</p>
                  <p class="il-sr" data-figure>
                    {figure}
                  </p>
                  <button class="il-linkbtn" type="button" aria-expanded="false" data-box={`more-${step}`}>
                    {w("More", "Mais")}
                  </button>
                  <Box lang={lang} id={`more-${step}`}>
                    <b>{title}.</b> {more}
                  </Box>
                  {step === last && (
                    <div class="il-step-acts">
                      <a class="il-btn" href="#after-story">
                        {w("Explore this part", "Explorar esta parte")}
                      </a>
                      <a class="il-btn accent" href={href(results.overview, lang)}>
                        {w("See the results", "Ver os resultados")}
                        <Icon name="arrowRight" size={16} />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
            <div class="st-still" aria-hidden="true">
              <Figure lang={lang} at={step} />
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
