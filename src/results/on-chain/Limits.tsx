/** The figure of the page: the gas of one contour with more and more vertices, against the limits of a block. */
import { Axes, Chart, Line, Dots, scale, Spots, type Point } from "../../kit/Chart";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { ladder as Ladder, Limit, network as Network } from "./data";

interface Props {
  lang: Lang;
  title: string;
  limits: readonly Limit[];
  ladder: typeof Ladder;
  network: typeof Network;
  /** How many land-parcel records there are. */
  parcels: string;
}

const s = scale({ width: 560, height: 320, x: [0, 9000], y: [0, 45e6], left: 48, right: 16 });
/** The limits above this one are out of the drawing. */
const TOP = 45e6;

export default function Limits({ lang, title, limits, ladder, network, parcels }: Props) {
  const w = words(lang);
  const num = numberIn(lang);
  const observed = limits.find((limit) => limit.observed)!;
  const [id, choose] = useChoice("limit", limits.map((limit) => limit.id), observed.id);
  const chosen = limits.find((limit) => limit.id === id)!;

  const once = ladder.filter(({ staged }) => !staged).map(({ vertices, gas }): Point => [vertices, gas]);
  const stages = ladder.filter(({ staged }) => staged).map(({ vertices, gas }): Point => [vertices, gas]);
  const line = (limit: Limit) => `cap-line${limit.observed ? " obs" : ""}${limit === chosen ? " on" : ""}`;

  const names = { observed: w("observed", "observado"), scenario: w("scenario", "cenário") };
  const deeper = useDeeper([
    { id: "method", name: w("Method", "Método"), body: <Method lang={lang} network={network} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);

  return (
    <section class="il-stage" aria-label={w("Exploration: gas against the block limits", "Exploração: gas contra os limites do bloco")}>
      <div class="vis rs-vis">
        <p class="cap">
          <b>{w("Gas of one contour", "Gas de um contorno")}</b> · {w("against vertices, with block gas limits", "contra os vértices, com os limites de gas do bloco")}
        </p>
        <Spots
          scale={s}
          label={w("Block gas limit", "Limite de gas do bloco")}
          spots={limits.map((limit) => ({ id: limit.id, at: [value(limit.vertices), Math.min(limit.gas, 44e6)], label: `${limit.name}: ${num(limit.vertices)} ${w("vertices", "vértices")}` }))}
          chosen={id}
          choose={choose}
        >
          <Chart
            scale={s}
            alt={`${w("Gas of one contour against vertices, with the block gas limits; chosen: ", "Gas de um contorno contra os vértices, com os limites de gas do bloco; escolhido: ")}${chosen.name}.`}
          >
            <Axes
              scale={s}
              x={[0, 2000, 4000, 6000, 8000]}
              y={[0, 10e6, 20e6, 30e6, 40e6]}
              xName={w("vertices", "vértices")}
              yName={w("gas (million)", "gas (milhões)")}
              xText={(vertices) => num(vertices.toLocaleString("en-US"))}
              yText={(gas) => String(gas / 1e6)}
            />
            {limits
              .filter(({ gas }) => gas <= TOP)
              .map((limit) => (
                <>
                  <line class={line(limit)} x1={s.left} x2={s.right} y1={s.y(limit.gas).toFixed(1)} y2={s.y(limit.gas).toFixed(1)} />
                  {limit.observed ? (
                    <text x={s.left + 4} y={(s.y(limit.gas) - 4).toFixed(1)} class="v">
                      {limit.name}
                    </text>
                  ) : (
                    <text x={s.right - 2} y={(s.y(limit.gas) + 13).toFixed(1)} text-anchor="end" class="v">
                      {limit.name}
                    </text>
                  )}
                </>
              ))}
            <Line scale={s} points={once} class="s1" />
            <Dots scale={s} points={once} class="s1" radius={4} />
            <Line scale={s} points={[...once.slice(-1), ...stages]} class="s2 dash" />
            <Dots scale={s} points={stages} class="s2" radius={4} />
            {limits.map((limit) => {
              const x = s.x(value(limit.vertices));
              return limit.byBytes ? (
                <>
                  <line class={line(limit)} x1={x.toFixed(1)} x2={x.toFixed(1)} y1={s.top} y2={s.bottom} />
                  <text x={(x - 4).toFixed(1)} y={s.top + 12} text-anchor="end" class="v">
                    {limit.name} → {num(limit.vertices)}
                  </text>
                </>
              ) : (
                <circle class={`pt${limit === chosen ? " sel" : ""} s1`} cx={x.toFixed(1)} cy={s.y(limit.gas).toFixed(1)} r="6" />
              );
            })}
          </Chart>
        </Spots>
        <ul class="rs-key">
          <li>
            <i class="ln" style="background:var(--series-1)" />
            {w("in one transaction", "numa transação")}
          </li>
          <li>
            <i class="dash" style="color:var(--series-2)" />
            {w("in stages (total of the transactions)", "em etapas (soma das transações)")}
          </li>
          <li>
            <i class="dt" style="background:var(--series-1)" />
            {w("largest contour of one transaction", "maior contorno de uma transação")}
          </li>
          <li>
            <i class="ln" style="background:var(--teal-ink)" />
            {w("limit read on Fuji", "limite lido no Fuji")}
          </li>
          <li>
            <i class="dash" style="color:var(--ink-3)" />
            {names.scenario}
          </li>
        </ul>
        <StageTip lang={lang}>
          {w(
            "The curve is one synthetic contour of 10 km with more and more vertices. Up to the limit of a block it is sent in one transaction; above it, in stages. Each record of the base is checked on its own against the limits.",
            "A curva é um contorno sintético de 10 km com cada vez mais vértices. Até o limite de um bloco, ele vai numa transação; acima, em etapas. Cada registro da base é conferido sozinho contra os limites.",
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div>
          <p class="ex-lbl">
            <span>{w("Block gas limit", "Limite de gas do bloco")}</span>
          </p>
          <Choice
            label={w("Block gas limit", "Limite de gas do bloco")}
            look="chips"
            options={limits.map((limit) => ({
              id: limit.id,
              label: (
                <>
                  {limit.name}
                  <small>{limit.observed ? names.observed : names.scenario}</small>
                </>
              ),
            }))}
            chosen={id}
            choose={choose}
          />
        </div>
        <Facts>
          {[
            [w("Land parcels that fit", "Terrenos que cabem"), num(chosen.fit)],
            [w("With a margin of 25%", "Com folga de 25%"), num(chosen.withMargin)],
            [w("Largest contour, one transaction", "Maior contorno, uma transação"), num(chosen.vertices)],
          ]}
        </Facts>
        <p class="il-note" style="margin:-6px 0 0">
          <span class={`rs-kind ${chosen.observed ? "obs" : "scn"}`}>{chosen.observed ? `${names.observed} · Fuji, ${network.readOn}` : names.scenario}</span>
          {` · ${w("What binds", "O que limita")}: ${chosen.byBytes ? "bytes" : "gas"} · ${w("Requirement 7 · Fit in one transaction", "Requisito 7 · Caber numa transação")}.`}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              Each of the {parcels} land-parcel records fits in one transaction under <Claim show={() => choose(observed.id)}>the {observed.name} limit read on Fuji</Claim> on {network.readOn}; a larger record goes{" "}
              <Claim section="stages">in stages</Claim>.
            </>,
            <>
              Cada um dos {parcels} registros de terrenos cabe numa transação sob <Claim show={() => choose(observed.id)}>o limite de {observed.name} lido no Fuji</Claim> em {network.readOn}; um registro maior vai{" "}
              <Claim section="stages">em etapas</Claim>.
            </>,
          )}
        </Takeaway>
        <p class="il-note" style="margin:0">
          {w("Costs in gas; a cost in AVAX needs a dated mainnet price.", "Custos em gas; um custo em AVAX pede o preço datado da mainnet.")}
        </p>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

function Method({ lang, network }: { lang: Lang; network: typeof Network }) {
  const num = numberIn(lang);
  return words(lang)(
    <>
      <p>
        The gas limit of the block was read from {network.blocks} consecutive blocks of Fuji on {network.readOn}: {network.gas} in all of them. The other limits are sensitivity scenarios. A transaction also carries at most {network.bytes} bytes.
        The client decides between one transaction and stages by a simulation on the network.
      </p>
      <p>
        Gas is measured on a local chain with the same contracts, and every Fuji transaction was replayed there with the same state: with the two charging rules of the C-Chain applied, each one spends the same gas.
      </p>
    </>,
    <>
      <p>
        O limite de gas do bloco foi lido em {network.blocks} blocos seguidos do Fuji em {network.readOn}: {num(network.gas)} em todos. Os outros limites são cenários de sensibilidade. Uma transação leva também no máximo {num(network.bytes)}{" "}
        bytes. O cliente decide entre uma transação e etapas por uma simulação na rede.
      </p>
      <p>
        O gas é medido numa rede local com os mesmos contratos, e cada transação do Fuji foi repetida lá com o mesmo estado: aplicadas as duas regras de cobrança da C-Chain, cada uma gasta o mesmo gas.
      </p>
    </>,
  );
}

const Sources = ({ lang }: { lang: Lang }) => (
  <p>
    {words(lang)(
      "Frozen result of the base at 500 m (manifest on the Data and citation page): block gas limits, the ladder of contour sizes, registration in stages, storage path, gas model and its parts, additional gas of the vertical data, registrations and checks, and the Fuji run with its audit, replay and fractionation.",
      "Resultado congelado da base a 500 m (manifesto na página Dados e citação): limites de gas do bloco, a escada de tamanhos de contorno, o registro em etapas, o caminho de armazenamento, o modelo de gas e suas parcelas, o gas adicional do dado vertical, os registros e as conferências, e a rodada do Fuji com auditoria, repetição e fracionamento.",
    )}
  </p>
);
