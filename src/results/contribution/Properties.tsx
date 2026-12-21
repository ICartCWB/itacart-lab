/** The figure of the page: five properties of a record, each one with integers and with cells, and the layer it comes from. */
import type { ComponentChildren } from "preact";
import { Axes, Chart, Dots, Line, scale, type Point } from "../../kit/Chart";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Bars, Choice, Claim, Facts, FoldedTable, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Properties as Numbers, Size } from "./data";
import { Rings, Squares } from "./Spellings";

interface Props {
  lang: Lang;
  title: string;
  numbers: Numbers;
}

const PROPERTIES = ["size", "spelling", "fidelity", "area", "hierarchy"] as const;
type Property = (typeof PROPERTIES)[number];
type Layer = "comp" | "canon" | "quant" | "grid";
const LAYER: Record<Property, Layer> = { size: "comp", spelling: "canon", fidelity: "quant", area: "grid", hierarchy: "grid" };

const s = scale({ width: 540, height: 230, x: [-2, 62], y: [0.7, 1.7], left: 46 });

export default function Properties({ lang, title, numbers }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const [property, choose] = useChoice("property", PROPERTIES, "size");
  const [data, chooseData] = useChoice("data", ["real", "circles"], "real");
  const [form, chooseForm] = useChoice("form", ["raw", "canon"], "raw");
  const [region, chooseRegion] = useChoice("region", numbers.regions.map(({ id }) => id), "hectare");
  const deeper = useDeeper([
    { id: "design", name: w("Design", "Desenho"), body: <Design lang={lang} numbers={numbers} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} manifest={numbers.manifest} /> },
  ]);

  const names: Record<Property, string> = {
    size: w("Size", "Tamanho"),
    spelling: w("One spelling", "Grafia única"),
    fidelity: w("Fidelity", "Fidelidade"),
    area: w("Unit of area", "Unidade de área"),
    hierarchy: w("Hierarchy", "Hierarquia"),
  };
  const layers: Record<Layer, string> = {
    comp: w("Compression", "Compressão"),
    canon: w("Canonicalization", "Canonização"),
    quant: w("Quantization", "Quantização"),
    grid: w("Grid", "Grade"),
  };
  const layer = layers[LAYER[property]].toLowerCase();

  const [fixed, full, bits, twkb, blob] = numbers.sizes as [Size, Size, Size, Size, Size];
  const { cellMean, cellMax, integerMean, integerMax } = numbers.fidelity;
  const [equator, south] = [numbers.latitudes[0]!, numbers.latitudes.at(-1)!];
  const range = num(`${equator.points} to ${south.points}`);
  const one = w("1 encoding", "1 codificação");
  const none = `${numbers.mismatches} ${w("mismatches", "divergências")}`;
  const facts: Record<Property, [string, string]> = {
    size: [num(`${bits.real}× / ${twkb.real}×`), num(`${blob.real}×`)],
    spelling: [one, one],
    fidelity: [`${w("max", "máx.")} ${num(integerMax)} cm`, `${w("max", "máx.")} ${num(cellMax)} cm`],
    area: [`${range} ${w("points per cm²", "pontos por cm²")}`, w("1 cell per cm²", "1 célula por cm²")],
    hierarchy: [w("boxes vary with latitude", "caixas variam com a latitude"), `${none}; ${w("areas constant", "áreas constantes")}`],
  };

  const source = <span class="src">{w("Contribution of the grid", "Contribuição da grade")}</span>;
  const many = `${numbers.objects} ${w("objects", "objetos")} × ${numbers.perObject} ${w("spellings", "grafias")}`;

  const spellingText = (
    <>
      <p class="rs-sub">
        {w(
          `${numbers.objects} objects, each written in ${numbers.perObject} spellings: other starting vertices, the other direction, parts in another order. One square is one spelling; one color is one encoding. Encodings per object, the same for integer coordinates and for cells:`,
          `${numbers.objects} objetos, cada um escrito em ${numbers.perObject} grafias: outros vértices iniciais, o outro sentido, as partes em outra ordem. Um quadrado é uma grafia; uma cor é uma codificação. Codificações por objeto, as mesmas para coordenadas inteiras e para células:`,
        )}
      </p>
    </>
  );
  const spellingRead = (
    <p class="rs-read">
      <b>{many}:</b>{" "}
      {w(
        `without canonicalization, up to ${numbers.perObject} different encodings per object, fewer only where spellings coincide by chance; with it, one. The same for integer coordinates and for cells.`,
        `sem canonização, até ${numbers.perObject} codificações diferentes por objeto, menos só onde grafias coincidem por acaso; com ela, uma. O mesmo vale para coordenadas inteiras e para células.`,
      )}
      {source}
    </p>
  );
  const goal = (
    <p class="rs-goal">
      <b>{w("Why it matters.", "Por que importa.")}</b>{" "}
      {w(
        "Cutting the last digits off an identifier gives a larger region that contains the point. Parcels can then be searched or counted by region without coordinates. That is fair only if a region of the same level covers the same ground in the north and in the south.",
        "Cortar os últimos dígitos de um identificador dá uma região maior, que contém o ponto. Assim, terrenos podem ser buscados ou contados por região, sem coordenadas. Isso só é justo se uma região do mesmo nível cobre a mesma área de terreno no norte e no sul.",
      )}
    </p>
  );
  const hierarchyText = <HierarchyText lang={lang} numbers={numbers} none={none} source={source} />;

  const claim = (to: Property, text: string) => <Claim show={() => choose(to)}>{text}</Claim>;

  return (
    <>
      <section class="il-stage" aria-label={w("Exploration: integers and cells, property by property", "Exploração: inteiros e células, propriedade a propriedade")}>
        <div class="vis rs-vis">
          <p class="cap">
            <b>{names[property]}</b> · {w("comes from", "vem da")} {layer}
          </p>
          {property === "size" && (
            <>
              <Choice
                label={w("Data", "Dados")}
                class="il-seg"
                style="margin:0 0 8px"
                options={[
                  { id: "real", label: `${numbers.polygons} ${w("real polygons", "polígonos reais")}` },
                  { id: "circles", label: `${numbers.circles} ${w("synthetic circles", "círculos sintéticos")}` },
                ]}
                chosen={data}
                choose={chooseData}
              />
              <Bars
                longest={1.1}
                reference={1}
                bars={[
                  { size: fixed, label: w("Integers · fixed 64 bits", "Inteiros · 64 bits fixos") },
                  { size: full, label: w("Cells · full index, 65 bits", "Células · índice completo, 65 bits") },
                  { size: bits, label: w("Integers · bit-packed differences", "Inteiros · diferenças empacotadas em bits") },
                  { size: twkb, label: w("Integers · TWKB-style varints", "Inteiros · varints no estilo TWKB") },
                  { size: blob, label: w("Cells · GeometryBlob", "Células · GeometryBlob") },
                ].map(({ size, label }) => ({ label, shown: `${num(size[data])}×`, length: Number(size[data]), color: size.id.startsWith("itacart") ? "c3" : "" }))}
              />
              <p class="rs-scale">
                <span>0×</span>
                <span>{num("1.1")}×</span>
              </p>
              <p class="rs-read">
                {w("Multiples of the fixed integer pair, over the same canonical sequence and the same header.", "Múltiplos do par de inteiros fixo, sobre a mesma sequência canônica e com o mesmo cabeçalho.")}
                {source}
              </p>
            </>
          )}
          {property === "spelling" && (
            <>
              <Choice
                label={w("Canonicalization", "Canonização")}
                class="il-seg"
                style="margin:0 0 8px"
                options={[
                  { id: "raw", label: w("As written", "Como escrito") },
                  { id: "canon", label: w("Canonicalized", "Canonizado") },
                ]}
                chosen={form}
                choose={chooseForm}
              />
              <Rings lang={lang} form={form} />
              <div class="only-wide st-plain">{spellingText}</div>
              <p class="rs-sub only-narrow">
                {many} · {w("one square = one spelling · one color = one encoding", "um quadrado = uma grafia · uma cor = uma codificação")}
              </p>
              <Squares lang={lang} form={form} numbers={numbers} />
              <div class="only-wide st-plain">{spellingRead}</div>
            </>
          )}
          {property === "fidelity" && (
            <>
              <Bars
                longest={1.2}
                bars={[
                  { label: w("Cells · mean", "Células · média"), of: cellMean, color: "c3" as const },
                  { label: w("Cells · largest", "Células · maior"), of: cellMax, color: "c3" as const },
                  { label: w("Integers · mean", "Inteiros · média"), of: integerMean, color: "" as const },
                  { label: w("Integers · largest", "Inteiros · maior"), of: integerMax, color: "" as const },
                ].map(({ of, ...bar }) => ({ ...bar, shown: `${num(of)} cm`, length: value(of) }))}
              />
              <p class="rs-scale">
                <span>0 cm</span>
                <span>{num("1.2")} cm</span>
              </p>
              <p class="rs-read">
                {w("Both quantizations, about a square centimeter, give centimetric fidelity.", "As duas quantizações, de cerca de um centímetro quadrado, dão fidelidade centimétrica.")}
                {source}
              </p>
            </>
          )}
          {property === "area" && <Density lang={lang} latitudes={numbers.latitudes} />}
          {property === "hierarchy" && (
            <>
              <div class="only-wide st-plain">{goal}</div>
              <p class="rs-goal only-narrow">
                <b>{w("Same level, same ground?", "Mesmo nível, mesmo terreno?")}</b> {w("Area of a region cut from an identifier, at 0° and at 60° S.", "Área de uma região cortada de um identificador, a 0° e a 60° S.")}
              </p>
              <Choice
                label={w("Region size", "Tamanho da região")}
                class="il-seg"
                style="margin:0 0 10px"
                options={numbers.regions.map(({ id }) => ({ id, label: regionNames(lang)[id][0] }))}
                chosen={region}
                choose={chooseRegion}
              />
              <Regions lang={lang} region={numbers.regions.find(({ id }) => id === region)!} />
              <div class="only-wide st-plain">{hierarchyText}</div>
            </>
          )}
          <StageTip lang={lang}>
            {w(
              "The same canonical sequence of vertices written with integer coordinates (10⁻⁷ degree) and with level-13 cells, with and without compression. Each property shows the two side by side and the layer it comes from.",
              "A mesma sequência canônica de vértices escrita com coordenadas inteiras (10⁻⁷ grau) e com células de nível 13, com e sem compressão. Cada propriedade mostra as duas lado a lado e a camada de que vem.",
            )}
          </StageTip>
        </div>
        <div class="panel">
          <div>
            <p class="ex-lbl">
              <span>{w("Property", "Propriedade")}</span>
            </p>
            <Choice label={w("Property", "Propriedade")} look="chips" options={PROPERTIES.map((id) => ({ id, label: names[id] }))} chosen={property} choose={choose} />
          </div>
          <Facts class="rs-from">
            {[
              [w("Comes from", "Vem da"), layer],
              [w("Integers", "Inteiros"), facts[property][0]],
              [w("Cells", "Células"), facts[property][1]],
            ]}
          </Facts>
          {property === "hierarchy" && (
            <div class="rs-hnote only-narrow">
              {goal}
              {hierarchyText}
            </div>
          )}
          {property === "spelling" && (
            <div class="rs-hnote only-narrow">
              {spellingText}
              {spellingRead}
            </div>
          )}
          <Takeaway lang={lang}>
            {w(
              <>
                {claim("size", "Size")} and {claim("spelling", "one spelling")} come from compression and canonicalization, for integers too; {claim("area", "the unit of area")} and {claim("hierarchy", "the hierarchy")} come only from the grid.
              </>,
              <>
                {claim("size", "O tamanho")} e {claim("spelling", "a grafia única")} vêm da compressão e da canonização, também para inteiros; {claim("area", "a unidade de área")} e {claim("hierarchy", "a hierarquia")} vêm só da grade.
              </>,
            )}
          </Takeaway>
          <DeeperButton state={deeper} lang={lang} />
        </div>
        <DeeperPanel state={deeper} title={title} lang={lang} />
      </section>
      <section class="rs-conclusion" aria-labelledby="layers">
        <h2 id="layers">{w("What each layer gives", "O que cada camada dá")}</h2>
        <Layers
          lang={lang}
          chosen={property}
          names={{ ...names, fidelity: w("Centimetric fidelity", "Fidelidade centimétrica") }}
          layers={layers}
          rows={{
            size: [
              `${w("bit-packed differences", "diferenças empacotadas em bits")} ${num(bits.real)}×; ${w("TWKB style", "estilo TWKB")} ${num(twkb.real)}× ${w("of fixed", "do fixo")}`,
              `GeometryBlob ${num(blob.real)}×; ${w("full index", "índice completo")} ${num(full.real)}× ${w("of fixed", "do fixo")}`,
            ],
            spelling: [`${one} ${w("for", "para")} ${numbers.perObject} ${w("spellings", "grafias")}`, `${one} ${w("for", "para")} ${numbers.perObject} ${w("spellings", "grafias")}`],
            fidelity: [`${w("largest displacement", "maior deslocamento")} ${num(integerMax)} cm`, `${w("largest displacement", "maior deslocamento")} ${num(cellMax)} cm`],
            area: [`${range} ${w("lattice points per cm²", "pontos do reticulado por cm²")}`, `${num(equator.cells)} ${w("cell per cm², 0° to 60° S", "célula por cm², de 0° a 60° S")}`],
            hierarchy: [
              w("prefix boxes change area with latitude", "caixas de prefixo mudam de área com a latitude") + ` (${num(numbers.regions[1]!.box.ratio)}× ${w("at 5 decimals", "com 5 casas")})`,
              `${w("prefix = containing cell", "prefixo = célula que contém")}, ${num(numbers.checks)} ${w("checks; areas constant", "conferências; áreas constantes")}`,
            ],
          }}
        />
      </section>
    </>
  );
}

/** Of each size of region: the button, and the row of the table. */
const regionNames = (lang: Lang): Record<Numbers["regions"][number]["id"], [string, string]> =>
  words(lang)(
    { hectare: ["A hectare", "about a hectare"], "square-meter": ["A square meter", "about a square meter"], "square-centimeter": ["A square centimeter", "about a square centimeter"] },
    { hectare: ["Um hectare", "cerca de um hectare"], "square-meter": ["Um metro quadrado", "cerca de um metro quadrado"], "square-centimeter": ["Um centímetro quadrado", "cerca de um centímetro quadrado"] },
  );

/** Cells and points of the integer lattice in the same squares, from the equator to 60° S. */
function Density({ lang, latitudes }: { lang: Lang; latitudes: Numbers["latitudes"] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const points = latitudes.map(({ latitude, points }): Point => [latitude, value(points)]);
  const cells = latitudes.map(({ latitude, cells }): Point => [latitude, value(cells)]);
  return (
    <>
      <div class="rs-fig">
        <Chart
          scale={s}
          alt={w("Cells and lattice points per square centimeter by latitude, 10 m squares.", "Células e pontos do reticulado por centímetro quadrado, por latitude, em quadrados de 10 m.")}
        >
          <Axes scale={s} x={[0, 10, 20, 30, 40, 50, 60]} y={[0.8, 1.0, 1.2, 1.4, 1.6]} xName="latitude, ° S" yName={w("per cm²", "por cm²")} yText={(density) => num(density.toFixed(1))} />
          <Line scale={s} points={points} class="s1" />
          <Dots scale={s} points={points} class="s1" radius={3.5} />
          <Line scale={s} points={cells} class="s3" />
          <Dots scale={s} points={cells} class="s3" radius={3.5} />
          <text x={(s.x(60) - 4).toFixed(1)} y={(s.y(1) - 8).toFixed(1)} text-anchor="end" class="t">
            {w("cells: 1 per cm²", "células: 1 por cm²")}
          </text>
          <text x={s.x(40).toFixed(1)} y={s.y(1.25).toFixed(1)} text-anchor="end" class="t">
            {w("10⁻⁷° lattice points", "pontos do reticulado de 10⁻⁷°")}
          </text>
        </Chart>
      </div>
      <ul class="rs-key">
        <li>
          <i class="ln" style="background:var(--series-3)" />
          {w("level-13 cells", "células de nível 13")}
        </li>
        <li>
          <i class="ln" style="background:var(--series-1)" />
          <Term id="lattice" lang={lang}>
            {w("integer lattice", "reticulado inteiro")}
          </Term>{" "}
          {w("of 10⁻⁷ degree", "de 10⁻⁷ grau")}
        </li>
      </ul>
    </>
  );
}

/** The same region in the two hierarchies, at the equator and at 60° S. */
function Regions({ lang, region }: { lang: Lang; region: Numbers["regions"][number] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const side = (mark: "s3" | "s1", name: string, { equator, south, share, ratio }: typeof region.cell) => (
    <div>
      <p class="rs-hk">
        <i class={mark} />
        {name} · m²
      </p>
      <Bars
        class="wv"
        longest={1}
        bars={[
          { label: w("at 0°", "a 0°"), shown: num(equator), length: 1, color: mark === "s3" ? "c3" : "" },
          { label: w("at 60° S", "a 60° S"), shown: num(south), length: share, color: mark === "s3" ? "c3" : "" },
        ]}
      />
      <p class="rs-hm">
        {w("largest ÷ smallest", "maior ÷ menor")}: <b>{num(ratio)}</b>
      </p>
    </div>
  );
  return (
    <div class="rs-hpair">
      {side("s3", `${w("Grid cell, level", "Célula da grade, nível")} ${region.level}`, region.cell)}
      {side("s1", w(`Integer box, ${region.decimals} decimals`, `Caixa inteira, ${region.decimals} casas`), region.box)}
    </div>
  );
}

function HierarchyText({ lang, numbers, none, source }: { lang: Lang; numbers: Numbers; none: string; source: ComponentChildren }) {
  const w = words(lang);
  const num = numberIn(lang);
  return (
    <>
      <p class="rs-read">
        {w(
          "Same level, same ground: a grid cell keeps its area from the equator to 60° S. A box made by cutting decimals of integer coordinates covers about half the ground at 60° S, because meridians come closer together.",
          "Mesmo nível, mesmo terreno: uma célula da grade mantém a sua área do equador a 60° S. Uma caixa feita cortando casas decimais de coordenadas inteiras cobre cerca de metade do terreno a 60° S, porque os meridianos se aproximam.",
        )}
        {source}
      </p>
      <p class="rs-read">
        <b>
          {num(numbers.checks)} {w("checks", "conferências")}, {none}:
        </b>{" "}
        {w(
          `at every level from 1 to 12, cutting the identifier of a vertex gave the cell that really contains it (${numbers.vertices} vertices of the real data). A search by region does not miss or wrongly include a vertex.`,
          `em cada nível, de 1 a 12, cortar o identificador de um vértice deu a célula que de fato o contém (${num(numbers.vertices)} vértices dos dados reais). Uma busca por região não perde um vértice nem inclui outro por engano.`,
        )}
        {source}
      </p>
      <FoldedTable
        id="areas"
        lang={lang}
        title={w("Areas in a table", "Áreas em tabela")}
        head={w(["Region size", "Prefix", "Area at 0° (m²)", "Area at 60° S (m²)", "Largest ÷ smallest"], ["Tamanho da região", "Prefixo", "Área a 0° (m²)", "Área a 60° S (m²)", "Maior ÷ menor"])}
        rows={numbers.regions.flatMap(({ id, level, decimals, cell, box }) => [
          [regionNames(lang)[id][1], `${w("cell, level", "célula, nível")} ${level}`, num(cell.equator), num(cell.south), num(cell.ratio)],
          ["", w(`integer box, ${decimals} decimals`, `caixa inteira, ${decimals} casas`), num(box.equator), num(box.south), num(box.ratio)],
        ])}
      />
    </>
  );
}

interface LayersProps {
  lang: Lang;
  chosen: Property;
  names: Record<Property, string>;
  layers: Record<Layer, string>;
  /** With integers, and with cells. */
  rows: Record<Property, [string, string]>;
}

/** The five properties in one table. The one of the figure is marked. */
function Layers({ lang, chosen, names, layers, rows }: LayersProps) {
  const w = words(lang);
  const head = [w("Property", "Propriedade"), w("Comes from", "Vem da"), w("Integers", "Inteiros"), w("Cells", "Células")] as const;
  return (
    <table class="rs-attr">
      <thead>
        <tr>
          <th scope="col">{head[0]}</th>
          <th scope="col">{head[1]}</th>
          <th scope="col">{head[2]}, 10⁻⁷°</th>
          <th scope="col">
            {head[3]}, {w("level", "nível")} 13
          </th>
        </tr>
      </thead>
      <tbody>
        {PROPERTIES.map((id) => (
          <tr key={id} class={id === chosen ? "on" : ""}>
            <th scope="row">{names[id]}</th>
            <td data-label={head[1]}>
              <span class={`from ${LAYER[id]}`}>{layers[LAYER[id]]}</span>
            </td>
            <td data-label={head[2]}>{rows[id][0]}</td>
            <td data-label={head[3]}>{rows[id][1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const Design = ({ lang, numbers }: { lang: Lang; numbers: Numbers }) =>
  words(lang)(
    <>
      <p>
        Design 2 × 2: two quantizations (integers in 10⁻⁷ degree;{" "}
        <Term id="level13" lang={lang}>
          level-13
        </Term>{" "}
        cells) × with and without compression, over the same densified and canonicalized vertex sequence and the same header; {numbers.polygons} real polygons and {numbers.circles} synthetic circles (2 cm to 1 km). The fidelity is measured against the
        original vertices; the unit of area in geodesic squares of 10 m × 10 m from 0° to 60° S; the hierarchy on the vertices of the real data, levels 1 to 12.
      </p>
      <p>The comparison is about quantization: the integers have no unit of area or hierarchy of their own because they are coordinates, not identifiers of spatial units.</p>
    </>,
    <>
      <p>
        Desenho 2 × 2: duas quantizações (inteiros em 10⁻⁷ grau; células de{" "}
        <Term id="level13" lang={lang}>
          nível 13
        </Term>
        ) × com e sem compressão, sobre a mesma sequência de vértices, densificada e canonizada, e com o mesmo cabeçalho; {numbers.polygons} polígonos reais e {numbers.circles} círculos sintéticos (de 2 cm a 1 km). A fidelidade é medida contra os
        vértices originais; a unidade de área, em quadrados geodésicos de 10 m × 10 m de 0° a 60° S; a hierarquia, nos vértices dos dados reais, nos níveis 1 a 12.
      </p>
      <p>A comparação é sobre a quantização: os inteiros não têm unidade de área nem hierarquia próprias porque são coordenadas, e não identificadores de unidades espaciais.</p>
    </>,
  );

const Sources = ({ lang, manifest }: { lang: Lang; manifest: string }) => (
  <p>
    {words(lang)("Frozen result of the base at 500 m (manifest", "Resultado congelado da base a 500 m (manifesto")} <code>{manifest}</code>
    {words(lang)(
      "): the grid against the encoding, two by two, fidelity, unit of area, canonicalization, hierarchy of prefixes and areas, and the comparison by set; the reference figures of the unit of area and of the bits against spacing.",
      "): a grade contra a codificação, dois a dois, a fidelidade, a unidade de área, a canonização, a hierarquia de prefixos e de áreas e a comparação por conjunto; as figuras de referência da unidade de área e dos bits contra o espaçamento.",
    )}
  </p>
);
