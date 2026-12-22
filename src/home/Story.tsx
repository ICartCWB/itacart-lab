/**
 * The story of the home: one polygon, the Central Park Zoo, from seven coordinates to a record on a ledger, in nine steps. The figure stays, and the
 * steps pass beside it, or under it on the phone. The page has no islands: scroll.ts follows the scroll, and kit/boxes.ts opens the small boxes.
 */
import type { ComponentChildren } from "preact";
import values from "../generated/example/home-values.json";
import { Icon } from "../kit/Icon";
import { Term } from "../kit/pieces";
import { words } from "../site/format";
import { href, parts, type Lang } from "../site/pages";
import { LIBRARY } from "../site/text";
import { Box, Figure } from "./Figure";

interface Step {
  title: string;
  text: ComponentChildren;
  /** What the figure shows at the step, for who does not see it. */
  figure: string;
  more: string;
}

export function steps(lang: Lang): Step[] {
  const w = words(lang);
  const { blob, canonical, common, lattice, areas, sharedStart } = values;
  const [header, ring, vertices] = [blob.sizes.header, blob.sizes.structure, blob.sizes.vertices];
  const first = values.ladder[0]!.side;
  return [
    {
      title: w("Polygons written as cells, registered on a ledger", "Polígonos escritos como células, registrados numa rede imutável"),
      text: w("Follow one polygon, the Central Park Zoo, from seven coordinates to a record on an immutable ledger.", "Acompanhe um polígono, o Central Park Zoo, de sete coordenadas até um registro numa rede imutável."),
      figure: w("The seven vertices of the Central Park Zoo, New York, drawn to scale. Tap a vertex for its numbers.", "Os sete vértices do Central Park Zoo, Nova York, em escala. Toque num vértice para ver os números."),
      more: w(
        `Example: Central Park Zoo, New York · geometry © OpenStreetMap contributors (ODbL) · vertex cells from Silva, Dietzsch and Shiguemori (2025), Fig. 7, CC BY 4.0 · computed with itacart ${LIBRARY.version}`,
        `Exemplo: Central Park Zoo, Nova York · geometria © contribuidores do OpenStreetMap (ODbL) · células dos vértices de Silva, Dietzsch e Shiguemori (2025), Fig. 7, CC BY 4.0 · calculado com a itacart ${LIBRARY.version}`,
      ),
    },
    {
      title: w("Seven coordinates", "Sete coordenadas"),
      text: w("A boundary usually travels as coordinates. These are the seven vertices of the Central Park Zoo, in degrees.", "Um limite costuma viajar como coordenadas. Estes são os sete vértices do Central Park Zoo, em graus."),
      figure: w("The seven vertices with their longitude and latitude.", "Os sete vértices com longitude e latitude."),
      more: w(
        "Longitude and latitude on WGS 84: the OpenStreetMap vertices printed in Silva, Shiguemori and Dietzsch (2025), Fig. 8. Tap a vertex on the map to see its numbers.",
        "Longitude e latitude no WGS 84: os vértices do OpenStreetMap impressos em Silva, Shiguemori e Dietzsch (2025), Fig. 8. Toque num vértice do mapa para ver os números.",
      ),
    },
    {
      title: w("One shape, many texts", "Uma forma, muitos textos"),
      text: w("Joined, they make the polygon. Yet the same polygon can be written in many ways, and each text hashes differently.", "Ligados, formam o polígono. Mas o mesmo polígono pode ser escrito de muitas formas, e cada texto gera outro hash."),
      figure: w("The vertices joined into the polygon, and three texts of that same polygon with their hashes.", "Os vértices ligados no polígono e três textos desse mesmo polígono, com os hashes."),
      more: w(
        "Another starting vertex, another layout of the same numbers: the polygon stays, the bytes change. The three texts here give three different keccak256 hashes.",
        "Outro vértice inicial, outro arranjo dos mesmos números: o polígono fica, os bytes mudam. Os três textos daqui dão três hashes keccak256 diferentes.",
      ),
    },
    {
      title: w("The grid", "A grade"),
      text: w(
        `The grid gives every place its own spatial reference, an area unit and a hierarchy, with levels from ${values.sides[0]} down to ${values.sides.at(-1)}.`,
        `A grade dá a cada lugar uma referência espacial própria, uma unidade de área e uma hierarquia, em níveis de ${values.sides[0]} até ${values.sides.at(-1)}.`,
      ),
      figure: w(
        `The grid’s level-${lattice.level} cells, ${lattice.side} wide, over the zoo, and the scale of levels from ${values.sides[0]} to ${values.sides.at(-1)}.`,
        `As células de nível ${lattice.level} da grade, de ${lattice.side}, sobre o zoo, e a escala de níveis de ${values.sides[0]} a ${values.sides.at(-1)}.`,
      ),
      more: w(
        `Equal-area parallelogram cells on WGS 84. Each level splits a cell 1:4 or 1:25, so areas stay round: ${areas.join(", ")}. The map shows level-${lattice.level} cells, ${lattice.side} wide.`,
        `Células em paralelogramo, de área igual, no WGS 84. Cada nível divide uma célula em 1:4 ou 1:25, e as áreas ficam redondas: ${areas.join(", ")}. O mapa mostra as células de nível ${lattice.level}, de ${lattice.side}.`,
      ),
    },
    {
      title: w("Vertex cells", "Células dos vértices"),
      text: (
        <>
          {w("Each vertex is written as the ", "Cada vértice é escrito como a célula de ")}
          <Term id="level13" lang={lang}>
            {w("level-13", "nível 13")}
          </Term>
          {w(
            " cell that contains it: 1 cm² of area, a representation uncertainty of the order of a centimeter.",
            " que o contém: 1 cm² de área, incerteza de representação de ordem centimétrica.",
          )}
        </>
      ),
      figure: w(
        `Vertex V1, from a ${first} cell down to its 1 cm² cell, with the code each level adds.`,
        `O vértice V1, de uma célula de ${first} até a sua célula de 1 cm², com o código que cada nível acrescenta.`,
      ),
      more: w(
        `Here, vertex V1 from ${first} down to its 1 cm² cell; each level adds one code to the identifier. A point on an edge belongs to exactly one cell.`,
        `Aqui, o vértice V1 de ${first} até a sua célula de 1 cm²; cada nível acrescenta um código ao identificador. Um ponto sobre uma aresta pertence a uma única célula.`,
      ),
    },
    {
      title: w("Shared prefix", "Prefixo comum"),
      text: w(
        `Nearby cells share most of their identifier: for all seven vertices, levels 1 to ${common} are the same.`,
        `Células vizinhas repetem quase todo o identificador: nos sete vértices, os níveis 1 a ${common} são iguais.`,
      ),
      figure: w(
        `The seven identifiers: one shared prefix (levels 1 to ${common}) and seven different endings (levels ${common + 1} to 13).`,
        `Os sete identificadores: um prefixo comum (níveis 1 a ${common}) e sete finais diferentes (níveis ${common + 1} a 13).`,
      ),
      more: w(
        `Written together, the seven cells form one compositional index, as in the paper’s Figure 7b (CC BY 4.0): ${sharedStart}. Rebuilt here with itacart ${LIBRARY.version}.`,
        `Escritas juntas, as sete células formam um único índice composicional, como na Figura 7b do artigo (CC BY 4.0): ${sharedStart}. Refeito aqui com a itacart ${LIBRARY.version}.`,
      ),
    },
    {
      title: w("One canonical form", "Uma forma canônica"),
      text: w(
        "Canonicalization gives the ring one spelling: it always starts at the least vertex, keeping its direction.",
        "A canonização dá ao anel uma única grafia: ele começa sempre no menor vértice e mantém o sentido.",
      ),
      figure: w(
        `Two spellings of the ring sliding into the same canonical order, which starts at ${canonical[0]}.`,
        `Duas grafias do anel deslizando para a mesma ordem canônica, que começa em ${canonical[0]}.`,
      ),
      more: w(
        `Least lexicographic cyclic rotation, here starting at ${canonical[0]}. The direction is fixed before that, at ingestion (exterior counterclockwise, RFC 7946); reversing a ring would change its meaning, so canonicalization never does.`,
        `A menor rotação cíclica na ordem lexicográfica, aqui começando em ${canonical[0]}. O sentido é fixado antes, na entrada (exterior anti-horário, RFC 7946); inverter um anel mudaria o seu significado, e por isso a canonização nunca o inverte.`,
      ),
    },
    {
      title: w(`${blob.bytes} bytes`, `${blob.bytes} bytes`),
      text: (
        <>
          {w("Compression packs the canonical ring into a ", "A compressão empacota o anel canônico num ")}
          <Term id="geometryBlob" lang={lang}>
            GeometryBlob
          </Term>
          {w(`: the first vertex in full, then only what changes. Here, ${blob.bytes} bytes.`, `: o primeiro vértice inteiro, depois só o que muda. Aqui, ${blob.bytes} bytes.`)}
        </>
      ),
      figure: w(
        `The ${blob.bytes} bytes of the GeometryBlob: ${header} of header, ${ring} of ring structure, ${vertices} of vertices.`,
        `Os ${blob.bytes} bytes do GeometryBlob: ${header} de cabeçalho, ${ring} de estrutura do anel, ${vertices} de vértices.`,
      ),
      more: w(
        `${header} bytes of header, ${ring} of ring structure, ${vertices} of vertices. Illustrative: computed with itacart ${LIBRARY.version} (geodesic edges, Vincenty densification, 500 m).`,
        `${header} bytes de cabeçalho, ${ring} de estrutura do anel, ${vertices} de vértices. Ilustrativo: calculado com a itacart ${LIBRARY.version} (arestas geodésicas, densificação de Vincenty, 500 m).`,
      ),
    },
    {
      title: w("On the ledger", "Na rede imutável"),
      text: w(
        "Registration stores the blob in a contract. Its keccak256 hash identifies the geometry; the record ID adds type and subtype.",
        "O registro grava o blob num contrato. O hash keccak256 identifica a geometria; o ID do registro acrescenta tipo e subtipo.",
      ),
      figure: w("The blob in a new block of the ledger, with its keccak256 hash.", "O blob num bloco novo da rede, com o hash keccak256."),
      more: w(
        "record ID = keccak256(geometry hash, type, subtype); a duplicate is refused. Blobs under 96 bytes are stored inline, larger ones with SSTORE2; a record too large for one transaction goes in stages. This example is not on the network: the registrations measured are in Results.",
        "ID do registro = keccak256(hash da geometria, tipo, subtipo); um duplicado é recusado. Blobs com menos de 96 bytes ficam no próprio registro, os maiores com SSTORE2; um registro grande demais para uma transação vai em etapas. Este exemplo não está na rede: os registros medidos estão nos Resultados.",
      ),
    },
  ];
}

/** start: the name of the first step in the header, “Start”. */
export function Story({ lang, start }: { lang: Lang; start: string }) {
  const w = words(lang);
  const all = steps(lang);
  const last = all.length - 1;
  const [why, , results] = parts;
  const acts = (
    <>
      <a class="il-btn accent" href={href(why!.overview, lang)}>
        {w("Start with Why", "Comece pelo Por quê")}
        <Icon name="arrowRight" size={16} />
      </a>
      <a class="il-btn" href={href(results!.overview, lang)}>
        {w("See the results", "Veja os resultados")}
      </a>
    </>
  );
  return (
    <section class="il-story zs s0 at-0" aria-label={w("From coordinates to a ledger", "Das coordenadas à rede imutável")} data-story>
      <div class="il-story-stage">
        <Figure lang={lang} />
        <div class="il-story-tools">
          <button class="il-story-btn" type="button" aria-pressed="false" aria-label={w("Turn animations off", "Desligar animações")} data-motion>
            <Icon name="pause" />
            <Icon name="play" />
          </button>
          <button class="il-tipbtn on-dark" type="button" aria-label={w("What am I seeing?", "O que estou vendo?")} aria-expanded="false" data-box="about-figure" style="margin:8px 6px 0 0">
            <Icon name="info" size={14} />
          </button>
        </div>
        <div class="il-story-rail" role="group" aria-label={w("Steps", "Passos")}>
          {all.slice(1).map(({ title }, i) => (
            <button type="button" aria-label={w(`Step ${i + 1} of ${last}: ${title}`, `Passo ${i + 1} de ${last}: ${title}`)}>
              <span />
            </button>
          ))}
        </div>
        <span class="il-badge example il-story-badge">{w(`Illustrative example · itacart ${LIBRARY.version}`, `Exemplo ilustrativo · itacart ${LIBRARY.version}`)}</span>
        <Box lang={lang} id="about-figure">
          <b>{w("What am I seeing?", "O que estou vendo?")}</b>{" "}
          <span class="st-plain" data-said>
            {all[0]!.figure}
          </span>
        </Box>
      </div>
      <div class="il-story-steps">
        {all.map(({ title, text, more, figure }, step) => (
          <section key={step} class={step === 0 ? "il-step on" : "il-step"} id={`step-${step}`} aria-labelledby={step === 0 ? "hero-title" : `step-${step}-t`} data-place data-count={step > 0 ? `${step}/${last}` : undefined} data-name={step === 0 ? start : undefined}>
            <div class="il-step-card">
              {step === 0 ? (
                <>
                  <p class="st-kicker">ITACaRT Web Lab</p>
                  <h1 class="st-h1" id="hero-title">
                    {title}
                  </h1>
                  <p class="st-lede">{text}</p>
                  <div class="il-step-acts only-wide">{acts}</div>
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
                  {step === last && <div class="il-step-acts">{acts}</div>}
                </>
              )}
            </div>
            <div class="st-still" aria-hidden="true">
              <div class={`zs-box zs ${Array.from({ length: step + 1 }, (_, k) => `s${k}`).join(" ")} at-${step}`}>
                <Figure lang={lang} at={step} />
              </div>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
