/**
 * The figure of the page: the bytes of the polygon in a usual format against the most a contract can hold, and the gas to store them, as code
 * or as storage words; or only the hash of the geometry. The bytes and the gas come from the build; the meters only place them.
 */
import example from "../../generated/example/ledger-polygons.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, numberIn, Takeaway, Term } from "../../kit/pieces";
import { Slider } from "../../kit/Slider";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const FORMATS = ["geojson", "wkt", "wkb"] as const;
type Format = (typeof FORMATS)[number];
type Kept = "geometry" | "hash";
const COUNTS = example.polygons.map(({ vertices }) => String(vertices));
/** The meter of the bytes is twice the limit long; the one of the gas goes from 10³ to 10⁹, a sixth for each power of ten. */
const width = (bytes: number) => Math.min(100, (100 * bytes) / (2 * example.contract));
const gas = (value: number) => (100 * (Math.log10(value) - 3)) / 6;
const percent = (value: number) => `${value.toFixed(2)}%`;

export default function Record({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [kept, chooseKept] = useChoice<Kept>("record", ["geometry", "hash"], "geometry");
  const [format, chooseFormat] = useChoice<Format>("format", FORMATS, "wkb");
  const [count, chooseCount] = useChoice("vertices", COUNTS, COUNTS[0]!);
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} /> },
    { id: "limits", name: w("Limits", "Limites"), body: <Limits lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <p>Wood (2022), Ethereum yellow paper; Buterin (2016), EIP-170; Buttolph (2025), ACP-176; Sequence (2026), SSTORE2.</p> },
  ]);
  const index = COUNTS.indexOf(count);
  const polygon = example.polygons[index]!;
  const written = polygon.formats[format];
  const hash = kept === "hash";
  const bytes = hash ? example.hash.bytes : written.bytes;
  const wordsGas = hash ? example.hash.wordsText : written.wordsText;
  const fits = hash || written.contract;
  const look = hash ? "hash" : bytes > 2 * example.contract ? "over" : fits ? "" : "no";
  const show = (to: { kept?: Kept; format?: Format; count?: string }) => () => {
    if (to.kept) chooseKept(to.kept);
    if (to.format) chooseFormat(to.format);
    if (to.count) chooseCount(to.count);
  };
  const names = { geojson: "GeoJSON", wkt: "WKT", wkb: "WKB" };
  const thousand = example.polygons.find(({ vertices }) => vertices === 1000)!;

  return (
    <section class="il-stage" aria-label={w("Exploration: what a ledger record can hold", "Exploração: o que um registro na rede imutável comporta")}>
      <div class="vis">
        <div class="ex-map ex-dark-fig">
          <div class="ex-meters">
            {/* Above the meters, and not over the first of them, as in the frame. */}
            {hash && (
              <p class="ex-note">
                <b>{w("Only the hash", "Só o hash")}</b> · {w("32 bytes on chain; the geometry stays in a file elsewhere", "32 bytes na rede; a geometria fica num arquivo em outro lugar")}
              </p>
            )}
            <svg class="ex-thumb" viewBox="0 0 200 200" aria-hidden="true">
              <path class="m-coord solid" d={polygon.drawing} />
            </svg>
            <div class="ex-meter">
              <p class="t">
                {w("Bytes stored in one piece", "Bytes gravados numa só peça")} <span>{w("contract code · EIP-170", "código de contrato · EIP-170")}</span>
              </p>
              <div class="track">
                <i class="lim" style="left:50%" />
                <b class={`bar ${look}`} style={`width:${percent(width(bytes))}`} />
              </div>
              <p class="v">
                <span>{num(`${hash ? example.hash.bytes : written.text} bytes`)}</span>
                <span class="lim-l">{num(`${example.contractText} bytes`)}</span>
              </p>
            </div>
            <div class="ex-meter log">
              <p class="t">
                {w("Gas to store the bytes, at least", "Gas para gravar os bytes, no mínimo")} <span>{w("log scale", "escala logarítmica")}</span>
              </p>
              {!hash && (
                <>
                  <div class="track">
                    <b class="bar code" style={`width:${percent(gas(written.code))}`} />
                  </div>
                  <p class="v">
                    <span>{w(`as code: ${written.codeText} gas`, `como código: ${num(written.codeText)} de gas`)}</span>
                  </p>
                </>
              )}
              <div class="track">
                <b class="bar words" style={`width:${percent(gas(hash ? example.hash.words : written.words))}`} />
              </div>
              <p class="v">
                <span>{w(`as storage words: ${wordsGas} gas`, `como palavras de armazenamento: ${num(wordsGas)} de gas`)}</span>
              </p>
              <p class="ticks">
                <span>10³</span>
                <span>10⁶</span>
                <span>10⁹</span>
              </p>
            </div>
            <p class="ex-blk">
              {w(
                "Transaction: within the gas capacity of a block, a state of the network under ACP-176, read when the record is written.",
                "Transação: dentro da capacidade de gas de um bloco, um estado da rede sob a ACP-176, lido quando o registro é gravado.",
              )}
            </p>
          </div>
        </div>
        <StageTip lang={lang}>
          {w(
            "Top: the bytes of the polygon against the 24,576-byte limit of contract code, drawn to twice the limit. Bottom: the gas to store those bytes, as code or as storage words, on a logarithmic scale. The block's gas capacity is not drawn: it is read from the network.",
            "Em cima: os bytes do polígono diante do limite de 24.576 bytes do código de um contrato, desenhado até o dobro do limite. Embaixo: o gas para gravar esses bytes, como código ou como palavras de armazenamento, em escala logarítmica. A capacidade de gas do bloco não é desenhada: ela é lida da rede.",
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div class="">
          <p class="ex-lbl">{w("On chain", "Na rede")}</p>
          <Choice
            class="il-seg"
            label={w("On chain", "Na rede")}
            options={[
              { id: "geometry", label: w("The geometry", "A geometria") },
              { id: "hash", label: w("Its hash only", "Só o seu hash") },
            ]}
            chosen={kept}
            choose={chooseKept}
          />
        </div>
        {!hash && (
          <>
            <div class="">
              <p class="ex-lbl">{w("Format", "Formato")}</p>
              <Choice class="il-seg" label={w("Format", "Formato")} options={FORMATS.map((id) => ({ id, label: names[id] }))} chosen={format} choose={chooseFormat} />
            </div>
            <Slider
              id="vertices"
              label={w("Vertices", "Vértices")}
              low={0}
              high={COUNTS.length - 1}
              value={index}
              choose={(to) => chooseCount(COUNTS[to]!)}
              shown={num(polygon.count)}
              ends={[w(`${example.polygons[0]!.count} (the zoo)`, `${example.polygons[0]!.count} (o zoológico)`), num(example.polygons[COUNTS.length - 1]!.count)]}
            />
          </>
        )}
        <dl class="il-facts">
          <div>
            <dt>{w("Bytes", "Bytes")}</dt>
            <dd>{num(`${hash ? example.hash.bytes : written.text} bytes`)}</dd>
          </div>
          <div>
            <dt>{w("In one contract", "Num só contrato")}</dt>
            <dd class={fits ? "" : "il-warn"}>
              {hash ? w("Yes · 32 bytes", "Sim · 32 bytes") : written.contract ? w("Yes", "Sim") : w(`No · ${written.limits} × the limit`, `Não · ${num(written.limits)} × o limite`)}
            </dd>
          </div>
          <div>
            <dt>{w("Storage gas, at least", "Gas para gravar, no mínimo")}</dt>
            <dd>{num(wordsGas)}</dd>
          </div>
        </dl>
        <p class="il-note" style="margin:-6px 0 0">
          {w("The transaction also pays for its input and execution.", "A transação também paga pelos seus dados de entrada e pela execução.")}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Usual formats grow with every vertex: large polygons exceed one contract, as <Claim show={show({ kept: "geometry", format: "geojson", count: String(thousand.vertices) })}>{thousand.count} vertices in GeoJSON</Claim>, and every
              byte costs gas, even for <Claim show={show({ kept: "geometry", format: "wkb", count: COUNTS[0]! })}>the zoo in WKB</Claim>. Storing <Claim show={show({ kept: "hash" })}>only the hash</Claim> avoids the
              limits, not the problem.
            </>,
            <>
              Os formatos usuais crescem a cada vértice: polígonos grandes passam de um contrato, como <Claim show={show({ kept: "geometry", format: "geojson", count: String(thousand.vertices) })}>{num(thousand.count)} vértices em GeoJSON</Claim>, e
              cada byte custa gas, mesmo para <Claim show={show({ kept: "geometry", format: "wkb", count: COUNTS[0]! })}>o zoológico em WKB</Claim>. Gravar <Claim show={show({ kept: "hash" })}>só o hash</Claim> evita os
              limites, não o problema.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Method = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      `Bytes are exact for each format: GeoJSON and WKT with 7 decimals, WKB with doubles. Storage gas is a lower bound for writing the bytes alone: 200 gas per byte of contract code, or ${example.wordText} gas per new 32-byte storage word. The transaction also pays for its input and execution.`,
      `Os bytes são exatos para cada formato: GeoJSON e WKT com 7 casas decimais, WKB com números em precisão dupla. O gas de armazenamento é um limite inferior para gravar só os bytes: 200 de gas por byte de código de contrato, ou ${numberIn("pt")(example.wordText)} de gas por nova palavra de armazenamento de 32 bytes. A transação também paga pelos seus dados de entrada e pela execução.`,
    )}
  </p>
);

const Limits = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <p>
        <b>{w("Contract size.", "Tamanho do contrato.")}</b> {w("EIP-170 caps the code of a contract at 24,576 bytes, so one ", "A EIP-170 limita o código de um contrato a 24.576 bytes, e assim uma gravação ")}
        <Term id="sstore2" lang={lang}>
          SSTORE2
        </Term>
        {w(" write holds about 24 KB.", " comporta cerca de 24 KB.")}
      </p>
      <p>
        <b>{w("Block gas.", "Gas do bloco.")}</b>{" "}
        {w(
          `On the Avalanche C-Chain, ACP-176 made the gas target dynamic: the most gas a block can consume is the capacity available when it is built. Until 2025 the target was static, ${example.staticTarget} gas per 10-second window. The ceiling is read from the network when a record is written.`,
          `Na Avalanche C-Chain, a ACP-176 tornou dinâmico o alvo de gas: o máximo de gas que um bloco pode consumir é a capacidade disponível quando ele é montado. Até 2025 o alvo era fixo, ${numberIn("pt")(example.staticTarget)} de gas por janela de 10 segundos. O teto é lido da rede quando um registro é gravado.`,
        )}
      </p>
    </>
  );
};
