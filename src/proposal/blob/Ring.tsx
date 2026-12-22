/**
 * The figure of the page: the blob of the zoo by section; the codes of its seven vertices, level by level, with what each one repeats of the one
 * above; and one vertex, field by field, to scale. Every code and every bit was read in the blob, in the build.
 */
import example from "../../generated/example/geometryblob.json";
import tree from "../../generated/example/geometryblob-index.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, FrozenBadge, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { LIBRARY, LINKS } from "../../site/text";
import { VertexList } from "../VertexList";
import type { Size } from "./data";
import { HeaderBytes, HeaderTable } from "./Header";
import { useVertex, useWay, type Vertex, VERTICES, type Way, WAYS } from "./state";

type Written = (typeof example.vertices)[number];
const { widths, sections } = example;
const LEVELS = Array.from({ length: tree.paths.V1.length }, (_, level) => level);
const first = example.vertices[0]!;

/** The code of a level, without the parenthesis that comes before it in an identifier. */
const plain = (code: string) => code.replace("(", "");

/** The fields of a vertex, as each way writes them. */
const fieldsOf = (vertex: Written, way: Way) => (way === "prefix" && vertex.shared ? vertex.fields.filter(({ level }) => level > vertex.shared!.through) : vertex.fields);

export default function Ring({ lang, title, size }: { lang: Lang; title: string; size: Size }) {
  const w = words(lang);
  const [chosen, choose] = useVertex();
  const [way, write] = useWay();
  const deeper = useDeeper([
    { id: "layout", name: "Layout", body: <Layout lang={lang} /> },
    { id: "size", name: w("Size", "Tamanho"), body: <Prediction lang={lang} size={size} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const show = (vertex: Vertex, as: Way) => () => {
    choose(vertex);
    write(as);
  };
  const prefix = way === "prefix";
  const section = sections[way];
  const at = VERTICES.indexOf(chosen);
  const vertex = example.vertices[at]!;
  const shared = prefix ? vertex.shared : null;
  const about = !prefix
    ? w(`full index · ${vertex.full} bits`, `índice completo · ${vertex.full} bits`)
    : shared
      ? w(
          `shares levels 0–${shared.through} with ${shared.with} · writes ${shared.bits.length} + ${vertex.own} bits`,
          `tem os níveis 0–${shared.through} em comum com ${shared.with} · escreve ${shared.bits.length} + ${vertex.own} bits`,
        )
      : w(`first vertex, written in full · ${vertex.full} bits`, `primeiro vértice, escrito completo · ${vertex.full} bits`);
  // What the row says after the name of its vertex, for a screen reader: the codes and the count beside it are for the eye.
  const label = (one: Written) => {
    if (!prefix) return w(`: full index, ${one.full} bits`, `: índice completo, ${one.full} bits`);
    if (!one.shared) return w(`: first vertex, written in full, ${one.full} bits`, `: primeiro vértice, escrito completo, ${one.full} bits`);
    return w(
      `: shares levels 0–${one.shared.through} with ${one.shared.with}; writes ${one.written} bits`,
      `: níveis 0–${one.shared.through} em comum com ${one.shared.with}; escreve ${one.written} bits`,
    );
  };
  const parts = { "": "", column: w(" column", " coluna"), row: w(" row", " linha") } as Record<string, string>;
  const zoom = (where: string) => (
    <div class={`pz-zoom ${where}`.trim()}>
      <p class="cap pz-vcap">
        <b>{vertex.name}</b> · {about}
      </p>
      <div class="il-bits" role="img" aria-label={`${vertex.name} · ${about}`}>
        {shared && <Field class="sh" name={w("shared", "comum")} code={`0–${shared.through}`} bits={shared.bits} />}
        {fieldsOf(vertex, way).map(({ level, part, code, bits }) => (
          <Field key={`${level}${part}`} class="lv" name={`L${level}${parts[part]}`} code={plain(code)} bits={bits} />
        ))}
      </div>
    </div>
  );
  const note = (where: string) => (
    <p class={`pz-rl-note ${where}`.trim()}>
      {w(`Level 0 is the quadrant; level 1, X/Y, the column and row of the base cell (${example.base}).`, `O nível 0 é o quadrante; o nível 1, X/Y, a coluna e a linha da célula-base (${example.base}).`)}
    </p>
  );

  return (
    <section class="il-stage" aria-label={w("Exploration: the zoo ring in bits", "Exploração: o anel do zoológico em bits")}>
      <div class="vis">
        <div class="pz-bitfig">
          <p class="cap">
            <b>{section.bytes} bytes</b> · {section.bits} bits · {prefix ? w("shared prefix", "prefixo compartilhado") : w("every vertex in full", "todo vértice completo")}
          </p>
          <div
            class="pz-secbar"
            role="img"
            aria-label={w(
              `The blob by section: header ${section.header} bits, ring ${section.ring}, vertices ${section.vertices}, padding ${section.padding}; ${section.bytes} bytes.`,
              `O blob por seção: cabeçalho ${section.header} bits, anel ${section.ring}, vértices ${section.vertices}, preenchimento ${section.padding}; ${section.bytes} bytes.`,
            )}
          >
            <span class="s-h" style={`flex-grow:${section.header}`}>
              {section.header}
            </span>
            <span class="s-r" style={`flex-grow:${section.ring}`}>
              {section.ring}
            </span>
            <span class="s-v" style={`flex-grow:${section.vertices}`}>
              {section.vertices}
            </span>
            <span class="s-p" style={`flex-grow:${section.padding}`} />
          </div>
          <ul class="pz-seckey">
            {[
              ["s-h", w("header", "cabeçalho")],
              ["s-r", w("ring", "anel")],
              ["s-v", w("vertices", "vértices")],
              ["s-p", w("padding", "preenchimento")],
            ].map(([look, name]) => (
              <li key={look}>
                <i class={look} />
                {name}
              </li>
            ))}
          </ul>
          <p class="cap pz-vcap only-wide">{w("Codes of the seven vertices, level by level, in canonical order", "Códigos dos sete vértices, nível por nível, na ordem canônica")}</p>
          <p class="cap pz-vcap only-narrow">{w("Codes by level, in canonical order", "Códigos por nível, na ordem canônica")}</p>
          <div class={`pz-rl${prefix ? "" : " full"}`} role="group" aria-label={w("Vertices of the ring", "Vértices do anel")}>
            <div class="pz-rl-r hd" aria-hidden="true">
              <span class="vn" />
              {LEVELS.map((level) => (
                <span key={level} class="lh">
                  {level}
                </span>
              ))}
              <span class="bt">bits</span>
            </div>
            {example.vertices.map((one, i) => (
              <button
                type="button"
                key={one.name}
                class={`pz-rl-r${i === at ? " on" : ""}${prefix && at > 0 && i === at - 1 ? " ref" : ""}`}
                aria-pressed={i === at}
                onClick={() => choose(VERTICES[i]!)}
              >
                <span class="vn">{one.name}</span>
                <span class="il-sr">{label(one)}</span>
                {LEVELS.map((level) => (
                  <span key={level} class={one.shared && level <= one.shared.through ? "sh" : "wr"} data-code={level > 1 ? "" : undefined} aria-hidden="true">
                    {level === 1 ? "X/Y" : plain(one.codes[level === 0 ? 0 : level - 1]!)}
                  </span>
                ))}
                <span class="bt" aria-hidden="true">
                  {prefix ? one.written : one.full}
                </span>
              </button>
            ))}
          </div>
          <ul class={`pz-seckey${prefix ? "" : " full"}`}>
            <li class="pre only-wide">
              <i class="k-sh" />
              {w("repeats the vertex above, not written", "repete o vértice de cima, não escrito")}
            </li>
            <li class="pre only-narrow">
              <i class="k-sh" />
              {w("repeated, not written", "repetido, não escrito")}
            </li>
            <li>
              <i class="k-wr" />
              {w("written", "escrito")}
            </li>
            <li class="pre">
              <i class="k-ref" />
              {w("shares with", "compartilha com")}
            </li>
          </ul>
          {note("only-wide")}
          {zoom("only-wide")}
        </div>
        <StageTip lang={lang}>
          {w(
            `Top: the ${sections.prefix.bytes} bytes of the zoo ring by section, in bits. Then the codes of the seven vertices by level, in canonical order; an outlined code repeats the vertex above and is not written. The selected vertex is outlined in orange and the one it shares with is dashed. Under them, the selected vertex zoomed in, field by field, with its code and its bits, to scale.`,
            `Em cima: os ${sections.prefix.bytes} bytes do anel do zoológico por seção, em bits. Depois, os códigos dos sete vértices por nível, na ordem canônica; um código contornado repete o vértice de cima e não é escrito. O vértice escolhido fica contornado em laranja, e aquele com que ele compartilha, tracejado. Abaixo deles, o vértice escolhido ampliado, campo a campo, com o seu código e os seus bits, em escala.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            <span>{w("Vertices written as", "Vértices escritos como")}</span>
          </p>
          <Choice
            class="il-seg"
            style="flex-wrap:wrap"
            label={w("Vertices written as", "Vértices escritos como")}
            options={WAYS.map((id) => ({ id, label: id === "prefix" ? w("Shared prefix", "Prefixo compartilhado") : w("Full index", "Índice completo") }))}
            chosen={way}
            choose={write}
          />
        </div>
        <div>
          <p class="ex-lbl">
            <span>{w("Vertex, in canonical order", "Vértice, na ordem canônica")}</span>
          </p>
          <VertexList label={w("Vertex", "Vértice")} vertices={VERTICES} chosen={chosen} choose={choose} />
        </div>
        <div class="pz-bitfig pz-vfig-panel only-narrow">
          {zoom("")}
          {note("")}
        </div>
        <Facts>
          {[
            ["Blob", `${section.bytes} bytes`],
            [w("All vertices", "Todos os vértices"), `${section.vertices} bits`],
            [w("This vertex", "Este vértice"), shared ? `${vertex.written} bits (${shared.bits.length}\u00a0+\u00a0${vertex.own})` : w(`${vertex.full} bits (in\u00a0full)`, `${vertex.full} bits (completo)`)],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              After the first vertex, each one writes a {widths.shared}-bit count of the levels it <Claim show={show("V3", "prefix")}>shares with the one before</Claim>, then <Claim show={show("V4", "prefix")}>only the levels below</Claim>:{" "}
              {sections.prefix.vertices} bits instead of <Claim show={show(chosen, "full")}>{`${sections.full.vertices} with full indexes`}</Claim> for the zoo. Compactness comes from this compression; the header declares how the sequence was made.
            </>,
            <>
              Depois do primeiro, cada vértice escreve em {widths.shared} bits quantos níveis <Claim show={show("V3", "prefix")}>tem em comum com o anterior</Claim> e <Claim show={show("V4", "prefix")}>só os níveis abaixo</Claim>:{" "}
              {sections.prefix.vertices} bits em vez de <Claim show={show(chosen, "full")}>{`${sections.full.vertices} com índices completos`}</Claim> no zoológico. A compacidade vem dessa compressão; o cabeçalho declara como a sequência foi feita.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

function Field({ class: look, name, code, bits }: { class: string; name: string; code: string; bits: string }) {
  return (
    <div class={`il-bit ${look}`} data-bits={bits.length} style={`--b:${bits.length}`}>
      <span class="f">{name}</span>
      <span class="c" data-code="">
        {code}
      </span>
      <span class="v">{bits}</span>
    </div>
  );
}

function Layout({ lang }: { lang: Lang }) {
  const { column, row } = example;
  const { header, ring } = sections.prefix;
  return (
    <>
      <p>{words(lang)(`The header (${header} bits) and the ring structure (${ring} bits) come first:`, `O cabeçalho (${header} bits) e a estrutura do anel (${ring} bits) vêm primeiro:`)}</p>
      <HeaderTable lang={lang} />
      <HeaderBytes lang={lang} />
      {words(lang)(
        <p>
          The first vertex is written in full, {first.full} bits: quadrant ({widths.quadrant}), column ({widths.column}), row ({widths.row}) and the twelve refinement codes, {widths.even} bits at even levels (1–4) and {widths.odd} at odd levels (
          <Codes />
          ). Each next vertex writes the shared depth ({widths.shared} bits) and only the levels below it. The stream is padded to a whole byte.
        </p>,
        <p>
          O primeiro vértice vai completo, em {first.full} bits: quadrante ({widths.quadrant}), coluna ({widths.column}), linha ({widths.row}) e os doze códigos de refinamento, {widths.even} bits nos níveis pares (1–4) e {widths.odd} nos ímpares (
          <Codes />
          ). Cada vértice seguinte escreve a profundidade comum ({widths.shared} bits) e só os níveis abaixo dela. O fluxo é completado até um byte inteiro.
        </p>,
      )}
      {words(lang)(
        <p>
          Columns and rows are written as they appear in the index, without offset: column {column.code} is <code>{column.hex}</code> (<code>{column.bits}</code>), row {row.code} is <code>{row.hex}</code> (<code>{row.bits}</code>).
        </p>,
        <p>
          Colunas e linhas são escritas como aparecem no índice, sem deslocamento: a coluna {column.code} é <code>{column.hex}</code> (<code>{column.bits}</code>), a linha {row.code} é <code>{row.hex}</code> (<code>{row.bits}</code>).
        </p>,
      )}
    </>
  );
}

/** The codes of an odd level, from the first to the last. */
const Codes = () => (
  <>
    <span data-code="">{plain(example.codes.odd[0]!)}</span>–<span data-code="">{plain(example.codes.odd[1]!)}</span>
  </>
);

function Prediction({ lang, size }: { lang: Lang; size: Size }) {
  const w = words(lang);
  const num = numberIn(lang);
  const { header } = sections.prefix;
  return (
    <>
      <p>
        <FrozenBadge>{w("Frozen result", "Resultado congelado")}</FrozenBadge>
      </p>
      <p>{w("The size can be predicted before encoding:", "O tamanho pode ser previsto antes de codificar:")}</p>
      <p class="il-eq" tabIndex={0}>
        bytes = ⌈({header} + 16<i>C</i> + 89<i>P</i> + Σ
        <sub>
          <i>i</i>
        </sub>{" "}
        clamp({num(size.fixed)} + {num(size.doubling)} log<sub>2</sub>(
        <i>
          g<sub>i</sub>
        </i>{" "}
        / 1 cm), 9, 69)) / 8⌉
      </p>
      {w(
        <p>
          C is the number of components and P of parts; the structure enters exactly ({header} bits of header, 16 per component, 24 per part plus the {first.full} of the first vertex). g<sub>i</sub> is the spacing between consecutive vertices measured along the
          cell axes, where one{" "}
          <Term id="level13" lang={lang}>
            level-13
          </Term>{" "}
          step is 1 cm.
        </p>,
        <p>
          C é o número de componentes e P, o de partes; a estrutura entra exata ({header} bits de cabeçalho, 16 por componente, 24 por parte mais os {first.full} do primeiro vértice). g<sub>i</sub> é o espaçamento entre vértices consecutivos medido nos eixos da
          célula, em que um passo de{" "}
          <Term id="level13" lang={lang}>
            nível 13
          </Term>{" "}
          mede 1 cm.
        </p>,
      )}
      {w(
        <p>
          Mean absolute error of {size.error} on the {size.polygons} real polygons of the base at 500 m (results frozen under manifest <code>{size.manifest}</code>). Comparisons with other formats: Results › Binary representation; the contribution of the grid:
          Results › Contribution of the grid.
        </p>,
        <p>
          Erro médio absoluto de {num(size.error)} nos {size.polygons} polígonos reais da base a 500 m (resultados congelados no manifesto <code>{size.manifest}</code>). Comparações com outros formatos: Resultados › Representação binária; a contribuição da
          grade: Resultados › Contribuição da grade.
        </p>,
      )}
    </>
  );
}

function Sources({ lang }: { lang: Lang }) {
  const functions = (
    <>
      <code>encode_geometry</code>, <code>decode_geometry</code>, <code>geometry_hash</code>, <code>geometry_to_tree</code>
    </>
  );
  return words(lang)(
    <p>
      itacart {LIBRARY.version}: {functions}; the geometry encoding and binary encoding specifications of itacart {LIBRARY.version}. Vertex cells: Silva, Dietzsch and Shiguemori (2025), Fig. 7b, CC BY 4.0.{" "}
      <a href={LINKS.documentation}>itacart documentation</a>.
    </p>,
    <p>
      itacart {LIBRARY.version}: {functions}; as especificações de codificação da geometria e de codificação binária da itacart {LIBRARY.version}. Células dos vértices: Silva, Dietzsch e Shiguemori (2025), Fig. 7b, CC BY 4.0.{" "}
      <a href={LINKS.documentation}>documentação da itacart</a>.
    </p>,
  );
}
