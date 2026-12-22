/** The figure of the page: three objects of a synthetic aerodrome seen from the side, and the heights of the chosen one as they are written in bytes. */
import example from "../../generated/example/vertical.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const OBJECTS = ["surface", "approach", "mast"] as const;
type Id = (typeof OBJECTS)[number];
const { drawing, heights, labels, headerBytes } = example;

export default function Heights({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice<Id>("object", OBJECTS, "approach");
  const deeper = useDeeper([
    { id: "format", name: w("Format", "Formato"), body: <Format lang={lang} /> },
    { id: "limits", name: w("Limits", "Limites"), body: <Limits lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const object = example.objects[chosen];
  const names = {
    surface: w("Inner horizontal surface", "Superfície horizontal interna"),
    approach: w("Approach section", "Seção de aproximação"),
    mast: w("Mast", "Mastro"),
  };
  const values = {
    surface: w(`${heights.surface} for the whole surface`, `${num(heights.surface)} para toda a superfície`),
    approach: w(`one per vertex, ${heights.from.replace(" m", "")} to ${heights.to}`, `um por vértice, de ${num(heights.from.replace(" m", ""))} a ${num(heights.to)}`),
    mast: w(`base ${heights.base}, height ${heights.mast}`, `base ${num(heights.base)}, altura ${num(heights.mast)}`),
  };
  const notes = {
    surface: w("One altitude for the whole surface.", "Uma altitude para toda a superfície."),
    approach: w("One altitude per vertex, in the canonical order of the ring; the first absolute, the others as differences.", "Uma altitude por vértice, na ordem canônica do anel; a primeira absoluta, as outras como diferenças."),
    mast: w("A base altitude and a height above it.", "Uma altitude de base e uma altura acima dela."),
  };
  const kinds: Record<string, string> = { value: w("value", "valor"), first: w("first", "primeiro"), difference: "Δ", base: "base", height: w("height", "altura") };
  const [magic, version, modality, quantity, unit, reference, interpolation, count] = object.header;
  const size = `${object.vertical} bytes`;
  const on = (id: Id) => (id === chosen ? " on" : "");
  // The bytes: under the side view on the computer, and under the choice of the object on the phone.
  const blob = (where: string) => (
    <div class={`pz-vblob ${where}`.trim()}>
      <p class="cap">
        VerticalBlob · {size} · {w(`${headerBytes}-byte header, values in centimeters`, `cabeçalho de ${headerBytes} bytes, valores em centímetros`)}
      </p>
      <div class="il-bits pz-vbits" role="img" aria-label={w(`VerticalBlob of the ${names[chosen]}, ${size}.`, `VerticalBlob: ${names[chosen]}, ${size}.`)}>
        <div class="il-bit magic hd" style={`--b:${headerBytes}`}>
          <span class="f">
            {w("header", "cabeçalho")} · {headerBytes} bytes
          </span>
          <span class="v">
            {w(
              `magic ${magic} · version ${version} · modality ${modality} ${object.modality} · quantity ${quantity} · unit ${unit} cm · reference ${reference} · interpolation ${interpolation} · count ${count} (${object.count})`,
              `magic ${magic} · versão ${version} · modalidade ${modality} ${object.modality} · grandeza ${quantity} · unidade ${unit} cm · referência ${reference} · interpolação ${interpolation} · contagem ${count} (${object.count})`,
            )}
          </span>
        </div>
        {object.blocks.map((block, i) => (
          <div key={i} class="il-bit lv" style={`--b:${block.bytes}`}>
            <span class="f">
              {kinds[block.kind]} {num(block.value)}
            </span>
            <span class="v">{block.hex}</span>
          </div>
        ))}
      </div>
      {"flat" in object && (
        <div class="pz-ids">
          <p>
            <span>{w("recordId, 2D only", "recordId, só 2D")}</span>
            <code>{object.flat}</code>
          </p>
          <p class="on">
            <span>{w("with verticalHash", "com verticalHash")}</span>
            <code>{object.tall}</code>
          </p>
        </div>
      )}
    </div>
  );

  return (
    <section class="il-stage" aria-label={w("Exploration: heights beside the shape", "Exploração: as alturas ao lado da forma")}>
      <div class="vis">
        <div class="pz-fig pz-vfig">
          <p class="cap">
            <b>{names[chosen]}</b> · {object.type} · {object.modality}
          </p>
          <svg class="pz-prof" viewBox="0 0 340 186" role="img" aria-label={w(`Side view of the synthetic aerodrome; selected: ${names[chosen]}.`, `Vista lateral do aeródromo sintético; escolhido: ${names[chosen]}.`)}>
            <path class="gnd" d="M20 138.0 H320 V170 H20 Z" />
            <path class="rwy" d="M80.0 135.0 H170.0" style="stroke:#7c8da4;stroke-width:4" />
            <path class={`surf${on("surface")}`} d={drawing.surface} />
            <path class={`surf${on("approach")}`} d={drawing.approach} />
            <path class={`mast${on("mast")}`} d={drawing.mast} />
            {drawing.ends.map((y) => (
              <circle key={y} class={`pt${on("mast")}`} cx="237.5" cy={y} r="3.5" />
            ))}
            <text class="lbl" x="24" y="61.5">
              {w("inner horizontal", "horizontal interna")} · {labels.surface}
            </text>
            <text class="lbl" x="282.5" y="37" text-anchor="end">
              {w("approach", "aproximação")} · {labels.from} → {labels.to}
            </text>
            <text class="lbl" x="245.5" y="90">
              {w("mast", "mastro")}
            </text>
            <text class="lbl" x="125" y="149" text-anchor="middle">
              {w("runway", "pista")}
            </text>
            <text class="lbl" x="320" y="182" text-anchor="end">
              {w("synthetic · vertical scale exaggerated", "sintético · escala vertical exagerada")}
            </text>
          </svg>
          {blob("only-wide")}
        </div>
        <StageTip lang={lang}>
          {w(
            `A side view of the synthetic aerodrome of the Why opener: the inner horizontal surface, an approach section and a mast. Below, the VerticalBlob of the selected object, to scale: the ${headerBytes}-byte header, then one block per value; and the record identity with and without it.`,
            `Uma vista lateral do aeródromo sintético da abertura do Por quê: a superfície horizontal interna, uma seção de aproximação e um mastro. Abaixo, o VerticalBlob do objeto escolhido, em escala: o cabeçalho de ${headerBytes} bytes e depois um bloco por valor; e a identidade do registro com ele e sem ele.`,
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            <span>{w("Object", "Objeto")}</span>
          </p>
          <Choice
            class="il-seg"
            style="flex-wrap:wrap"
            label={w("Object", "Objeto")}
            options={[
              { id: "surface", label: w("Inner horizontal", "Horizontal interna") },
              { id: "approach", label: names.approach },
              { id: "mast", label: names.mast },
            ]}
            chosen={chosen}
            choose={choose}
          />
        </div>
        <div class="pz-vfig pz-vfig-panel only-narrow">{blob("")}</div>
        <Facts class="ex-facts4">
          {[
            [w("Modality", "Modalidade"), object.modality],
            [w("Values", "Valores"), values[chosen]],
            ["VerticalBlob", size],
            ["GeometryBlob", `${object.geometry} bytes`],
          ]}
        </Facts>
        <p class="il-note" style="margin:-4px 0 0">
          {notes[chosen]}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Heights travel beside the shape, in their own blob, and the{" "}
              <Term id="geometryBlob" lang={lang}>
                GeometryBlob
              </Term>{" "}
              does not change. <Claim show={() => choose("approach")}>When a record has heights</Claim>, its identity includes them; the grid stays two-dimensional, with no volumes and no obstacle evaluation, even for{" "}
              <Claim show={() => choose("mast")}>a mast with base and height</Claim>.
            </>,
            <>
              As alturas vão ao lado da forma, no seu próprio blob, e o{" "}
              <Term id="geometryBlob" lang={lang}>
                GeometryBlob
              </Term>{" "}
              não muda. <Claim show={() => choose("approach")}>Quando um registro tem alturas</Claim>, a sua identidade as inclui; a grade continua bidimensional, sem volumes nem avaliação de obstáculos, mesmo para{" "}
              <Claim show={() => choose("mast")}>um mastro com base e altura</Claim>.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Format = ({ lang }: { lang: Lang }) => {
  const formula = <code>recordId = keccak256(abi.encode(geometryHash, polygonType, subtypeId, verticalHash))</code>;
  const magic = <code>0x{example.objects.surface.header[0]!.toUpperCase()}</code>;
  return words(lang)(
    <>
      <p>
        The VerticalBlob has a {headerBytes}-byte header (magic {magic}, version, modality, quantity, unit, vertical reference, interpolation and a 16-bit count) and then the values: each an integer in centimeters, ZigZag-mapped and written as LEB128. In
        VECTOR, the first value is absolute and the others are differences from the previous one.
      </p>
      <p>With vertical data, {formula}; without it, the identity is the same as for a two-dimensional record.</p>
    </>,
    <>
      <p>
        O VerticalBlob tem um cabeçalho de {headerBytes} bytes (magic {magic}, versão, modalidade, grandeza, unidade, referência vertical, interpolação e uma contagem de 16 bits) e depois os valores: cada um é um inteiro em centímetros, mapeado em ZigZag e
        escrito em LEB128. Em VECTOR, o primeiro valor é absoluto e os outros são diferenças em relação ao anterior.
      </p>
      <p>Com dados verticais, {formula}; sem eles, a identidade é a mesma de um registro bidimensional.</p>
    </>,
  );
};

const Limits = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <ul style="margin:0;padding-left:20px">
      <li>{w("No volumes: the grid and the GeometryBlob stay two-dimensional.", "Sem volumes: a grade e o GeometryBlob continuam bidimensionais.")}</li>
      <li>{w("No obstacle evaluation: the registry keeps the declared values; it does not judge objects against surfaces.", "Sem avaliação de obstáculos: o registro guarda os valores declarados; ele não julga objetos contra superfícies.")}</li>
      <li>{w("The same constant value in SINGLE or in VECTOR gives different record identities.", "O mesmo valor constante em SINGLE ou em VECTOR dá identidades de registro diferentes.")}</li>
    </ul>
  );
};

const Sources = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "The VerticalBlob specification, version 1 (format, modalities, admissibility); the scene is the synthetic aerodrome of the Why opener. The VerticalBlobs shown were computed from that specification, without running the application's code. Cost of the vertical data on chain: Results › On-chain registration.",
      "A especificação do VerticalBlob, versão 1 (formato, modalidades, admissibilidade); a cena é o aeródromo sintético da abertura do Por quê. Os VerticalBlobs mostrados foram calculados a partir dessa especificação, sem executar o código da aplicação. Custo dos dados verticais na rede: Resultados › Registro on-chain.",
    )}
  </p>
);
