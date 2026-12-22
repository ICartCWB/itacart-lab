/** The figure of the page: the record of the zoo blob, which fills in step by step, as each type and subtype. Nothing of it is on a network. */
import example from "../../generated/example/registry.json";
import { DeeperButton, DeeperPanel, useDeeper } from "../../kit/Deeper";
import { Choice, Claim, Facts, numberIn, Table, Takeaway, Term } from "../../kit/pieces";
import { StageTip } from "../../kit/StageTip";
import { useChoice, useWhole } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const RECORDS = ["property", "military", "administrative", "psz"] as const;
type Id = (typeof RECORDS)[number];
const SUBMISSIONS = ["first", "again"] as const;
type Submission = (typeof SUBMISSIONS)[number];
const [IDENTITY, CHECK, STORE, TOKEN] = [2, 3, 4, 5];
const STEPS = 5;

export default function Register({ lang, title }: { lang: Lang; title: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [step, go] = useWhole("step", 1, STEPS, 1);
  const [chosen, choose] = useChoice<Id>("record", RECORDS, "property");
  const [submission, submit] = useChoice<Submission>("submission", SUBMISSIONS, "first");
  const deeper = useDeeper([
    { id: "flow", name: w("Flow", "Fluxo"), body: <Flow lang={lang} /> },
    { id: "related", name: w("Related work", "Trabalhos relacionados"), body: <Related lang={lang} /> },
    { id: "sources", name: w("Sources", "Fontes"), body: <Sources lang={lang} /> },
  ]);
  const record = example.records[chosen];
  const property = chosen === "property";
  const again = submission === "again" && step >= CHECK;
  const to = (one: number) => () => {
    go(one);
    submit("first");
  };
  const tokens = num(example.tokens);
  const names = [w("Validate", "Validação"), w("Identity", "Identidade"), w("Check", "Conferência"), w("Store", "Gravação"), w("Token", "Token")];
  const most = num(example.most);
  const said = [
    w(
      "Validate: the contract checks the header and the structure of the blob. It does not recompute the canonical form; that is done before, off chain.",
      "Validação: o contrato confere o cabeçalho e a estrutura do blob. Ele não recalcula a forma canônica; isso é feito antes, fora da rede.",
    ),
    w(
      "Identity: recordId = keccak256(abi.encode(geometryHash, polygonType, subtypeId)); when heights are recorded, verticalHash joins them.",
      "Identidade: recordId = keccak256(abi.encode(geometryHash, polygonType, subtypeId)); quando há alturas gravadas, verticalHash se junta a eles.",
    ),
    w(
      "Check: no record with this identity exists, so the registration goes on. The same identity submitted again is refused with RecordAlreadyExists.",
      "Conferência: não existe registro com esta identidade, e o registro prossegue. A mesma identidade enviada de novo é recusada com RecordAlreadyExists.",
    ),
    w(
      `Store: ${example.bytes} bytes, below ${example.inline}, are kept inline in storage; larger blobs go to SSTORE2, as contract code, up to ${most} bytes per transaction; a record that does not fit in one transaction goes in stages.`,
      `Gravação: ${example.bytes} bytes, abaixo de ${example.inline}, ficam no próprio armazenamento; blobs maiores vão para SSTORE2, como código de contrato, até ${most} bytes por transação; um registro que não cabe numa transação vai em etapas.`,
    ),
    w(
      "Token: an ERC-721 token represents the record. A property's 1 cm² tokens are counted off chain from the blob, by anyone, with the declared versions.",
      "Token: um token ERC-721 representa o registro. Os tokens de 1 cm² de uma propriedade são contados fora da rede a partir do blob, por qualquer pessoa, com as versões declaradas.",
    ),
  ];
  const name = (id: Id) => [example.records[id].type, example.records[id].subtype].filter(Boolean).join(" · ");
  const dim = (from: number) => (step >= from ? "" : "dim");
  const inline = w("inline", "no próprio registro");

  return (
    <section class="il-stage" aria-label={w("Exploration: registering the zoo blob", "Exploração: o registro do blob do zoológico")}>
      <div class="vis">
        <div class="pz-rec">
          <p class="cap pz-rcap">
            <b>
              {w("Step", "Etapa")} {step} / {STEPS}
            </b>{" "}
            · {names[step - 1]}
          </p>
          <ol class="pz-flow">
            {names.map((one, i) => (
              <li key={one} class={i + 1 < step ? "done" : i + 1 === step ? "on" : ""}>
                {i + 1} · {one}
              </li>
            ))}
          </ol>
          <div class="pz-card">
            <p class="hd">
              {w("Record", "Registro")}
              <span>{w("example · not registered", "exemplo · não registrado")}</span>
            </p>
            <dl>
              <dt>geometryHash</dt>
              <dd>{example.geometryHash}</dd>
              <dt>polygonType</dt>
              <dd>
                {record.code} · {record.type}
              </dd>
              <dt>subtypeId</dt>
              <dd>
                {record.subtypeId}
                {property && w(" (none)", " (nenhum)")}
              </dd>
              <dt>recordId</dt>
              <dd class={dim(IDENTITY!)}>{record.recordId}</dd>
              <dt>{w("storage", "gravação")}</dt>
              <dd class={dim(STORE!)}>
                {inline} · {example.bytes} bytes
              </dd>
              <dt>{w("record token", "token do registro")}</dt>
              <dd class={dim(TOKEN!)}>ERC-721</dd>
              <dt>{w("area tokens", "tokens de área")}</dt>
              <dd class={dim(TOKEN!)}>{property ? w(`${tokens} cells of 1 cm²`, `${tokens} células de 1 cm²`) : w("not applicable", "não se aplica")}</dd>
            </dl>
          </div>
          {again && (
            <p class="pz-refuse" role="status">
              <b>{w("Second submission refused.", "Segundo envio recusado.")}</b> RecordAlreadyExists({record.recordId}): {w("this identity is already registered.", "esta identidade já está registrada.")}
            </p>
          )}
        </div>
        <StageTip lang={lang}>
          {w(
            "The record card fills in as the steps pass: the blob is validated, its identity computed and checked, the bytes stored and a token issued. Nothing here is on a network: the values are computed as an example.",
            "A ficha do registro se preenche conforme as etapas passam: o blob é validado, a sua identidade é calculada e conferida, os bytes são gravados e um token é emitido. Nada aqui está numa rede: os valores são calculados como exemplo.",
          )}
        </StageTip>
      </div>
      <div class="panel">
        <div class="il-steps" role="group" aria-label={w("The five steps", "As cinco etapas")}>
          <ol>
            {names.map((one, i) => (
              <li key={one}>
                <button type="button" aria-label={`${i + 1}: ${one}`} aria-current={step === i + 1 ? "step" : "false"} onClick={to(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <p class="say" aria-live="polite">
            {said[step - 1]}
          </p>
          <div class="nav">
            <button class="il-btn" type="button" aria-disabled={step === 1} onClick={to(Math.max(1, step - 1))}>
              {w("Back", "Voltar")}
            </button>
            <button class="il-btn primary" type="button" aria-disabled={step === STEPS} onClick={to(Math.min(STEPS, step + 1))}>
              {w("Next", "Avançar")}
            </button>
          </div>
        </div>
        <div class="pz-inp">
          <p class="ex-lbl">
            <span>{w("Register the zoo blob as", "Registrar o blob do zoológico como")}</span>
          </p>
          <Choice
            class="il-seg pz-col"
            label={w("Type and subtype", "Tipo e subtipo")}
            options={RECORDS.map((id) => ({ id, label: name(id) }))}
            chosen={chosen}
            choose={(id) => {
              choose(id);
              submit("first");
            }}
          />
        </div>
        <Facts class="st-two">
          {[
            ["recordId", record.recordId],
            [w("Storage", "Gravação"), inline],
            [w("Area tokens", "Tokens de área"), property ? tokens : "—"],
          ]}
        </Facts>
        <Takeaway lang={lang}>
          {w(
            <>
              The record's identity is the geometry with its type and subtype, and its heights when present: one blob can be a property and{" "}
              <Claim
                show={() => {
                  choose("military");
                  to(TOKEN!)();
                }}
              >
                a zoning
              </Claim>
              , but{" "}
              <Claim
                show={() => {
                  go(CHECK!);
                  submit("again");
                }}
              >
                the same record is never registered twice
              </Claim>
              . The token represents the on-chain record; any legal effect depends on land law.
            </>,
            <>
              A identidade do registro é a geometria com o seu tipo e subtipo, e com as alturas quando existem: um blob pode ser uma propriedade e{" "}
              <Claim
                show={() => {
                  choose("military");
                  to(TOKEN!)();
                }}
              >
                um zoneamento
              </Claim>
              , mas{" "}
              <Claim
                show={() => {
                  go(CHECK!);
                  submit("again");
                }}
              >
                o mesmo registro não se repete
              </Claim>
              . O token representa o registro na rede; qualquer efeito jurídico depende do direito fundiário.
            </>,
          )}
        </Takeaway>
        <DeeperButton state={deeper} lang={lang} />
      </div>
      <DeeperPanel state={deeper} title={title} lang={lang} />
    </section>
  );
}

const Flow = ({ lang }: { lang: Lang }) => {
  const most = numberIn(lang)(example.most);
  return words(lang)(
    <ol style="margin:0;padding-left:20px">
      <li>
        <b>Validate.</b> The header and the structure of every vertex are checked against the format; the canonical form is not recomputed on chain.
      </li>
      <li>
        <b>Identity.</b> <code>recordId = keccak256(abi.encode(geometryHash, polygonType, subtypeId[, verticalHash]))</code>.
      </li>
      <li>
        <b>Check.</b> A second record with the same identity is refused: <code>RecordAlreadyExists</code>.
      </li>
      <li>
        <b>Store.</b> Inline below {example.inline} bytes; SSTORE2 up to {most} bytes per transaction; a larger record goes in stages, with the same identity.
      </li>
      <li>
        <b>Token.</b> An ERC-721 for the record; for a property, 1 cm² area tokens counted off chain.
      </li>
    </ol>,
    <ol style="margin:0;padding-left:20px">
      <li>
        <b>Validação.</b> O cabeçalho e a estrutura de cada vértice são conferidos com o formato; a forma canônica não é recalculada na rede.
      </li>
      <li>
        <b>Identidade.</b> <code>recordId = keccak256(abi.encode(geometryHash, polygonType, subtypeId[, verticalHash]))</code>.
      </li>
      <li>
        <b>Conferência.</b> Um segundo registro com a mesma identidade é recusado: <code>RecordAlreadyExists</code>.
      </li>
      <li>
        <b>Gravação.</b> No próprio registro abaixo de {example.inline} bytes; SSTORE2 até {most} bytes por transação; um registro maior vai em etapas, com a mesma identidade.
      </li>
      <li>
        <b>Token.</b> Um ERC-721 para o registro; para uma propriedade, tokens de área de 1 cm² contados fora da rede.
      </li>
    </ol>,
  );
};

const Related = ({ lang }: { lang: Lang }) => {
  const w = words(lang);
  return (
    <>
      <Table
        head={[w("Work", "Trabalho"), w("Ledger", "Rede"), w("Spatial reference", "Referência espacial"), w("On chain", "Na rede"), w("Unit", "Unidade")]}
        rows={[[w("This work", "Este trabalho"), "Avalanche C-Chain", w("equal-area cell indices", "índices de células de área igual"), w("full canonical geometry", "geometria canônica completa"), w("1 cm² cell", "célula de 1 cm²")]]}
      />
      <p class="il-note" style="margin:6px 0 0">
        {w("The other works: Why › Ledger limits, What others put on chain.", "Os outros trabalhos: Por quê › Limites da rede, O que outros põem na rede.")}
      </p>
    </>
  );
};

const Sources = ({ lang }: { lang: Lang }) => {
  const fuji = (
    <Term id="fuji" lang={lang}>
      Fuji
    </Term>
  );
  return words(lang)(
    <p>
      Contract interface of the application (<code>ICadastralRegistry</code>): registration, the <code>RecordAlreadyExists</code> refusal and the record token; EIP-170 (contract size) and ACP-176 (block gas). Results of the registration on the {fuji} network:
      Results › On-chain registration.
    </p>,
    <p>
      Interface do contrato da aplicação (<code>ICadastralRegistry</code>): o registro, a recusa <code>RecordAlreadyExists</code> e o token do registro; EIP-170 (tamanho do contrato) e ACP-176 (gas do bloco). Resultados do registro na rede {fuji}: Resultados
      › Registro on-chain.
    </p>,
  );
};
