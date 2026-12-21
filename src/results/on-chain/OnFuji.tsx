/** The public base on the test network: what is there, and how it was audited from the bytes read back. */
import { Bars, Choice, FoldedTable, numberIn, Status, Table } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { fuji as Fuji } from "./data";

export default function OnFuji({ lang, fuji }: { lang: Lang; fuji: typeof Fuji }) {
  const w = words(lang);
  const [view, choose] = useChoice("fuji", ["records", "audit", "fractionation"], "records");
  return (
    <>
      <Choice
        label={w("View", "Vista")}
        options={[
          { id: "records", label: w("Records", "Registros") },
          { id: "audit", label: w("Audit", "Auditoria") },
          { id: "fractionation", label: w("Fractionation", "Fracionamento") },
        ]}
        chosen={view}
        choose={choose}
      />
      {view === "records" && <Records lang={lang} sets={fuji.sets} />}
      {view === "audit" && <Audit lang={lang} fuji={fuji} />}
      {view === "fractionation" && <Fractionation lang={lang} items={fuji.fractionated} />}
    </>
  );
}

function Records({ lang, sets }: { lang: Lang; sets: (typeof Fuji)["sets"] }) {
  const w = words(lang);
  const names = {
    "land-parcels": w("Land parcels", "Terrenos"),
    "administrative-zoning": w("Administrative zoning", "Zoneamento administrativo"),
    "aerodrome-plans-zoning": w("Aerodrome plans, zoning", "Planos de aeródromo, zoneamento"),
    "aerodrome-plans-surfaces": w("Aerodrome plans, surfaces", "Planos de aeródromo, superfícies"),
    "synthetic-property": w("Synthetic, property", "Sintéticos, propriedade"),
    "synthetic-infrastructure": w("Synthetic, infrastructure", "Sintéticos, infraestrutura"),
    "aerodrome-plans-with-vertical-data": w("Aerodrome plans, with vertical data", "Planos de aeródromo, com dado vertical"),
    "synthetic-with-vertical-data": w("Synthetic, with vertical data", "Sintéticos, com dado vertical"),
    "synthetic-in-stages": w("Synthetic, in stages", "Sintéticos, em etapas"),
  };
  return (
    <>
      <p class="rs-sub">{w("Records on Fuji, by set", "Registros no Fuji, por conjunto")}</p>
      <Bars bars={sets.map(({ id, registered }) => ({ label: names[id], shown: numberIn(lang)(registered), length: value(registered), color: "c3" }))} />
    </>
  );
}

function Audit({ lang, fuji }: { lang: Lang; fuji: typeof Fuji }) {
  const w = words(lang);
  const num = numberIn(lang);
  const { read, written } = fuji.versions;
  const checks = {
    "records-read-from-the-network": w("Records read from the network", "Registros lidos da rede"),
    "geometryhash-equal-to-the-event": w("geometryHash equal to the event", "geometryHash igual ao do evento"),
    "recordid-equal-to-the-one-recomputed": w("recordId equal to the one recomputed", "recordId igual ao recalculado"),
    "declared-tokens-equal-to-the-count-from-the-blob": w("Declared tokens equal to the count from the blob", "Tokens declarados iguais à contagem do blob"),
    "hash-of-the-vertical-data-equal": w("Hash of the vertical data equal", "Hash do dado vertical igual"),
    passed: w("Passed", "Aprovados"),
    "equal-to-the-audit-of-1-2-2": w(`Equal to the audit of ${written}`, `Igual à auditoria da ${written}`),
  };
  return (
    <>
      <div class="rs-lanes">
        <div class="rs-lane det">
          <span class="q">
            <span class="tag">{w("Audit", "Auditoria")}</span>
            {w("Every record recomputed from the bytes read from the network", "Cada registro refeito a partir dos bytes lidos da rede")}
          </span>
          <Status kind="ok">{num(fuji.passed)}</Status>
          <span class="d">
            {w(
              `Hash, identifier, count and vertical hash, on Windows and on Linux, with itacart ${read}. The records were written with version ${written}.`,
              `Hash, identificador, contagem e hash vertical, no Windows e no Linux, com a itacart ${read}. Os registros foram gravados com a versão ${written}.`,
            )}
          </span>
        </div>
        <div class="rs-lane exa">
          <span class="q">
            <span class="tag">{w("Replay", "Repetição")}</span>
            {w("The same transactions on a local chain spend the same gas", "As mesmas transações numa rede local gastam o mesmo gas")}
          </span>
          <Status kind="ok">{num(fuji.replayed)}</Status>
          <span class="d">
            {w("With the two charging rules of the C-Chain applied to the replay.", "Com as duas regras de cobrança da C-Chain aplicadas à repetição.")}
          </span>
        </div>
      </div>
      <Table head={[w("Check", "Conferência"), "Windows", "Linux"]} rows={fuji.audit.map(({ id, windows, linux }) => [checks[id], num(windows) || "—", num(linux)])} />
      <p class="il-note" style="margin:6px 0 0">
        {w(
          `Recomputed with itacart ${read} from the bytes read from the network, without a new transaction. The audit with version ${written} also found the threshold in the header equal to the one of the registry in ${fuji.threshold} records.`,
          `Refeita com a itacart ${read} a partir dos bytes lidos da rede, sem transação nova. A auditoria com a versão ${written} também achou o limiar do cabeçalho igual ao do registro em ${num(fuji.threshold)} registros.`,
        )}
      </p>
    </>
  );
}

function Fractionation({ lang, items }: { lang: Lang; items: (typeof Fuji)["fractionated"] }) {
  const w = words(lang);
  const names = {
    sbmt: "SBMT",
    sbgr: "SBGR",
    "synthetic-8-vertices": w("Synthetic, 8 vertices", "Sintético, 8 vértices"),
    "synthetic-100-m-of-perimeter": w("Synthetic, 100 m of perimeter", "Sintético, 100 m de perímetro"),
  };
  return (
    <>
      <p style="margin:8px 0 0">{w("Fractionation of four public or synthetic properties:", "Fracionamento de quatro propriedades públicas ou sintéticas:")}</p>
      <FoldedTable
        id="fractionation-table"
        lang={lang}
        head={["Item", w("Tokens minted", "Tokens cunhados"), w("Count conserved", "Contagem conservada"), w("One more token", "Um token a mais"), w("Transfer of the title", "Transferência do título")]}
        rows={items.map(({ id, tokens }) => [names[id], numberIn(lang)(tokens), w("yes", "sim"), w("refused", "recusado"), w("refused", "recusada")])}
      />
    </>
  );
}
