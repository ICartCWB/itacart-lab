/** Rethinking the cadastre, told by the scroll: a figure that stays, and the six steps of the three facets that pass by it. The movement is in scroll.ts. */
import type { ComponentChildren } from "preact";
import equivalence from "../../generated/example/geometric-equivalence.json";
import areas from "../../generated/example/implicit-areas.json";
import limits from "../../generated/example/ledger-polygons.json";
import example from "../../generated/example/why-opening.json";
import { Icon } from "../../kit/Icon";
import { requirement } from "../../kit/requirement-list";
import { num, words } from "../../site/format";
import { href, proposal, type Lang } from "../../site/pages";
import { Figure, layers, relation } from "./Figure";

interface Step {
  title: string;
  facet?: string;
  text: string;
  more: string;
  /** The figure in words. */
  figure: string;
}

export function steps(lang: Lang): Step[] {
  const w = words(lang);
  const m = (text: string) => num(text, lang);
  const [coordinates, formats, hashes] = [w("Beyond Coordinates", "Além das coordenadas"), w("Beyond Formats", "Além dos formatos"), w("Beyond Hashes", "Além dos hashes")];
  const moved = Object.values(equivalence.moved).find((one) => one !== null)!.distance;
  const unsigned = (text: string) => text.replace(/^[−+]/, "");
  const { wkb, geojson } = example.growth.lines;
  return [
    {
      title: w("Rethinking the Cadastre", "Repensando o cadastro"),
      text: w(
        "Putting cadastral geometries on an immutable ledger raises problems on three fronts: spatial reference, record identity and network limits.",
        "Pôr geometrias cadastrais numa rede imutável levanta problemas em três frentes: a referência espacial, a identidade do registro e os limites da rede.",
      ),
      more: w(
        "Scene: synthetic aerodrome, no real data · example: Central Park Zoo, geometry © OpenStreetMap contributors (ODbL), vertex cells from Silva, Dietzsch and Shiguemori (2025), Fig. 7b, CC BY 4.0",
        "Cena: aeródromo sintético, sem dados reais · exemplo: Zoológico do Central Park, geometria © OpenStreetMap contributors (ODbL), células dos vértices de Silva, Dietzsch e Shiguemori (2025), Fig. 7b, CC BY 4.0",
      ),
      figure: w(
        "A synthetic aerodrome drawn as three separate layers: property parcels, infrastructure (runway and buildings) and zoning (approach surfaces, the inner horizontal surface and administrative zoning).",
        "Um aeródromo sintético desenhado em três camadas separadas: as parcelas da propriedade, a infraestrutura (pista e edificações) e o zoneamento (superfícies de aproximação, a superfície horizontal interna e o zoneamento administrativo).",
      ),
    },
    {
      title: w("Three layers, one ground", "Três camadas, um só chão"),
      facet: coordinates,
      text: w(
        "Property, infrastructure and zoning are recorded apart. Overlaid, they show how they relate: here, a building under an approach surface, to be analyzed.",
        "Propriedade, infraestrutura e zoneamento são registrados à parte. Sobrepostos, mostram como se relacionam: aqui, uma edificação sob uma superfície de aproximação, a ser analisada.",
      ),
      more: w(
        "A building stands on a property, in the part used by one military organization, below the protection surfaces of the aerodrome. Whether this one is an obstacle depends on its top altitude and on the surface above it; the lines of a protection plan carry no heights. The scene is synthetic.",
        "Uma edificação fica numa propriedade, na parte usada por uma organização militar, abaixo das superfícies de proteção do aeródromo. Se ela é um obstáculo depende da sua altitude de topo e da superfície acima dela; as linhas de um plano de proteção não trazem alturas. A cena é sintética.",
      ),
      figure: w("The three layers overlaid. A building outside the property lies under an approach surface: a relation to analyze.", "As três camadas sobrepostas. Uma edificação fora da propriedade fica sob uma superfície de aproximação: uma relação a analisar."),
    },
    {
      title: w("Centimeters matter", "Os centímetros importam"),
      facet: coordinates,
      text: w("An urban vertex is surveyed to 8 cm, and any rounding adds error. The area adopted in the federal record is a typed number.", "Um vértice urbano é levantado com 8 cm, e qualquer arredondamento soma erro. A área adotada no registro federal é um número digitado."),
      more: w(
        "NBR 17047: 8 cm for each vertex of an urban parcel, and up to 24 cm between two surveys of the same vertex. INCRA: 0.50 m for artificial boundaries, 3.00 m for natural ones and 7.50 m for inaccessible ones. In SPUnet the platform computes the area of the polygon, but the area adopted is typed into a field of its own.",
        "NBR 17047: 8 cm para cada vértice de uma parcela urbana, e até 24 cm entre dois levantamentos do mesmo vértice. INCRA: 0,50 m para limites artificiais, 3,00 m para os naturais e 7,50 m para os inacessíveis. No SPUnet a plataforma calcula a área do polígono, mas a área adotada é digitada num campo próprio.",
      ),
      figure: w(
        "One boundary vertex with the tolerance circles of the survey standards, on a logarithmic scale, and a record whose area is typed.",
        "Um vértice de limite com os círculos de tolerância das normas de levantamento, em escala logarítmica, e um registro cuja área é digitada.",
      ),
    },
    {
      title: w("One shape, many spellings", "Uma forma, muitas grafias"),
      facet: formats,
      text: w(
        "A ledger names data by the hash of its bytes. The same parcel, from another vertex, direction or writer, gives other bytes and another hash.",
        "Uma rede imutável nomeia os dados pelo hash dos seus bytes. A mesma parcela, a partir de outro vértice, em outro sentido ou por outra escrita, dá outros bytes e outro hash.",
      ),
      more: w(
        `Simple Features calls two geometries equal when each contains the other, so one polygon has many spellings: ${example.spellings} here, with ${example.hashes} different hashes. Dropping to 6 decimals is different: it moves the vertices, up to ${moved}.`,
        `O Simple Features chama duas geometrias de iguais quando cada uma contém a outra, e assim um polígono tem muitas grafias: ${example.spellings} aqui, com ${example.hashes} hashes diferentes. Descer para 6 casas decimais é outra coisa: move os vértices, até ${m(moved)}.`,
      ),
      figure: w(
        `The zoo polygon and four of its ${example.spellings} spellings, each with a different keccak256 hash; one of them, with fewer decimals, also moves the vertices.`,
        `O polígono do zoológico e quatro das suas ${example.spellings} grafias, cada uma com um hash keccak256 diferente; uma delas, com menos casas decimais, também move os vértices.`,
      ),
    },
    {
      title: w("Hidden choices change the area", "Escolhas ocultas mudam a área"),
      facet: formats,
      text: w(
        "Between two vertices the edge can follow a geodesic or a parallel, and the area depends on the method. Undeclared, neither can be recomputed.",
        "Entre dois vértices a aresta pode seguir uma geodésica ou um paralelo, e a área depende do método. Sem declaração, nenhuma das duas pode ser recalculada.",
      ),
      more: w(
        `Read along the parallel, a 15 km approach-surface edge at 23° S departs ${example.edge.offset} from the geodesic; halving the edge cuts that to about a quarter. The zoo measures ${unsigned(areas.utm.difference)} less in UTM 18N than on the ellipsoid: ${unsigned(areas.utm.inEquivalents)} equivalents of 1 cm², not a count of cells.`,
        `Lida ao longo do paralelo, uma aresta de 15 km de uma superfície de aproximação a 23° S se afasta ${m(example.edge.offset)} da geodésica; dividir a aresta ao meio reduz isso a cerca de um quarto. O zoológico mede ${m(unsigned(areas.utm.difference))} a menos em UTM 18N do que no elipsoide: ${m(unsigned(areas.utm.inEquivalents))} equivalentes de 1 cm², não uma contagem de células.`,
      ),
      figure: w(
        "A 15 km edge read along the parallel and along the geodesic, offset exaggerated; below, the zoo's area by three methods, as differences in 1 cm² equivalents.",
        "Uma aresta de 15 km lida ao longo do paralelo e ao longo da geodésica, com o afastamento exagerado; abaixo, a área do zoológico por três métodos, como diferenças em equivalentes de 1 cm².",
      ),
    },
    {
      title: w("Every byte has a cost", "Cada byte tem um custo"),
      facet: hashes,
      text: w(
        `A vertex takes ${wkb.bits} bits in WKB, about ${geojson.bits} in GeoJSON. Block gas and contract size cap each record; registries usually store only a hash.`,
        `Um vértice ocupa ${wkb.bits} bits em WKB, cerca de ${geojson.bits} em GeoJSON. O gas do bloco e o tamanho do contrato limitam cada registro; os registros costumam gravar só um hash.`,
      ),
      more: w(
        `Two limits bound what one transaction can write: the gas that a transaction can spend in one block, a state of the network under ACP-176, and ${limits.contractText} bytes of code per contract (EIP-170), about 24 KB in one SSTORE2 write. A hash can verify a copy of the geometry; it cannot replace it.`,
        `Dois limites restringem o que uma transação pode gravar: o gas que uma transação pode gastar num bloco, um estado da rede sob a ACP-176, e ${m(limits.contractText)} bytes de código por contrato (EIP-170), cerca de 24 KB numa gravação SSTORE2. Um hash pode conferir uma cópia da geometria; não pode substituí-la.`,
      ),
      figure: w(
        `Bytes needed to store a polygon in WKB and in GeoJSON as its vertices grow, against the ${limits.contractText}-byte contract limit, and the 32 bytes of a hash.`,
        `Os bytes para gravar um polígono em WKB e em GeoJSON conforme os vértices crescem, diante do limite de ${m(limits.contractText)} bytes de um contrato, e os 32 bytes de um hash.`,
      ),
    },
    {
      title: w("Three facets, seven requirements", "Três facetas, sete requisitos"),
      text: w(
        "Each facet sets requirements for an on-chain cadastral registry. The Proposal adds the components that meet them; the Results add the evidence.",
        "Cada faceta traz requisitos para um registro cadastral na rede. A Proposta acrescenta os componentes que os atendem; os Resultados, as evidências.",
      ),
      more: w("Tap a requirement for its source.", "Toque num requisito para ver a sua origem."),
      figure: w("Three facets and seven requirements; the column of components is left empty for the Proposal.", "Três facetas e sete requisitos; a coluna dos componentes fica vazia para a Proposta."),
    },
  ];
}

/** A small box, closed at first. kit/boxes.ts opens it. */
function Box({ lang, id, class: other, style, children }: { lang: Lang; id: string; class?: string; style?: string; children?: ComponentChildren }) {
  return (
    <div class={other ? `il-pop ${other}` : "il-pop"} role="status" id={id} style={style} hidden>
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
  return (
    <section class="il-story wy s0 at-0" aria-label={w("Why story", "História do Por quê")} data-story>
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
        <div class="il-story-badge wy-badges">
          <span class="il-badge example">
            <Icon name="info" size={14} />
            <span class="full">{w("Illustrative · synthetic scene and zoo example", "Ilustrativo · cena sintética e exemplo do zoológico")}</span>
            <span class="short">{w("Illustrative", "Ilustrativo")}</span>
          </span>
          <span class="il-badge ref wy-refb">
            <Icon name="book" size={14} />
            <span class="full">{w("Reference values · cited", "Valores de referência · citados")}</span>
            <span class="short">{w("Reference values", "Valores de referência")}</span>
          </span>
        </div>
        <Box lang={lang} id="about-figure" style="top:64px;right:16px">
          <b>{question}</b>{" "}
          <span class="st-plain" data-said>
            {all[0]!.figure}
          </span>
        </Box>
        {layers(lang).map(({ n, x, y, name, text }) => (
          <Box lang={lang} id={`layer-${n}`} class={`il-hs-pop wy-pop${y > 0.6 ? " up" : ""}`} style={`--x:${x};--y:${y}`}>
            <b>{name}.</b> {text}
          </Box>
        ))}
        <Box lang={lang} id="relation" class="il-hs-pop wy-pop up" style={`--x:${relation(lang).x};--y:${relation(lang).y}`}>
          <b>{relation(lang).name}.</b> {relation(lang).text}
        </Box>
        {[1, 2, 3, 4, 5, 6, 7].map((number) => {
          const { name, text, from } = requirement(number, lang);
          return (
            <Box lang={lang} id={`requirement-${number}`} class="wy-req-pop">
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
        {all.map(({ title, facet, text, more, figure }, step) => (
          <section key={step} class={step === 0 ? "il-step on" : "il-step"} id={`step-${step}`} aria-labelledby={step === 0 ? "hero-title" : `step-${step}-t`} data-place data-count={step > 0 ? `${step}/${last}` : undefined} data-name={step === 0 ? start : undefined}>
            <div class="il-step-card">
              {step === 0 ? (
                <>
                  <p class="st-kicker">{w("Part 1 · Why", "Parte 1 · Por quê")}</p>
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
                    <span class="fk">{facet}</span>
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
                    <div class="wy-acts">
                      <a class="il-btn" href="#after-story">
                        {w("Explore this part", "Explorar esta parte")}
                      </a>
                      <a class="il-btn accent" href={href(proposal.overview, lang)}>
                        {w("See the proposal", "Ver a proposta")}
                        <Icon name="arrowRight" size={16} />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
            <div class="st-still" aria-hidden="true">
              <div class="wy-box">
                <Figure lang={lang} at={step} />
              </div>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
