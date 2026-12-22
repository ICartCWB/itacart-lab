/** Where the bytes of a blob go, by its size: in the storage of the registry, in the code of a data contract, or in stages. */
import example from "../../generated/example/registry-storage.json";
import { Choice, Claim, numberIn, Takeaway, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const SIZES = example.blobs.map(({ vertices }) => vertices.replace(",", ""));

export default function Storage({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice("blob", SIZES, SIZES[0]!);
  const at = SIZES.indexOf(chosen);
  const blob = example.blobs[at]!;
  const [most, limit] = [num(example.most), num(example.limit)];
  const where = { inline: w("inline", "no próprio registro"), contract: w("SSTORE2, one contract", "SSTORE2, um contrato"), stages: w("in stages", "em etapas") }[blob.where];
  const name = (i: number) => (i ? w(`ring of ${example.blobs[i]!.vertices}`, `anel de ${num(example.blobs[i]!.vertices)}`) : w("zoo", "zoológico"));
  return (
    <div class="ex-mini pz-compact">
      <div class="vis">
        <div class="ex-meters pz-meters">
          <div class="ex-meter">
            <p class="t">
              {w("Where the bytes go", "Para onde vão os bytes")}
              <span>{w("blob size in bytes, log scale up to one contract", "tamanho do blob em bytes, escala logarítmica até um contrato")}</span>
            </p>
            <p class="v">
              <span>
                {name(at)}: {num(blob.bytes)} bytes · {where}
              </span>
              <span class="lim-l">{limit}</span>
            </p>
            <div class="track">
              <div class="bar code" style={`width:${blob.wide}%`} />
              <div class="lim" style={`left:${example.marks[0]}%`} title={example.inline} />
              <div class="lim" style={`left:${example.marks[1]}%`} />
            </div>
            <p class="ticks" style="position:relative">
              <span>1 B</span>
              <span style={`position:absolute;left:${example.marks[0]}%;transform:translateX(-50%)`}>{example.inline} B</span>
              <span>{w(`SSTORE2 up to ${most}`, `SSTORE2 até ${most}`)}</span>
            </p>
          </div>
        </div>
      </div>
      <div class="side">
        <div>
          <p class="ex-lbl">{w("Blob of", "Blob de")}</p>
          <Choice class="il-seg" style="flex-wrap:wrap" label={w("Blob", "Blob")} options={SIZES.map((id, i) => ({ id, label: i ? w(`${example.blobs[i]!.vertices} vertices`, `${num(example.blobs[i]!.vertices)} vértices`) : w("the zoo", "zoológico") }))} chosen={chosen} choose={choose} />
          <p class="il-note" style="margin:6px 0 0">
            {w("The zoo, and synthetic rings around it.", "O zoológico, e anéis sintéticos ao redor dele.")}
          </p>
        </div>
        <p style="margin:0">
          {w(
            <>
              Blobs below {example.inline} bytes are kept inline in storage. Larger ones are written once as the code of a data contract (
              <Term id="sstore2" lang={lang}>
                SSTORE2
              </Term>
              ) and read back with EXTCODECOPY, up to {most} bytes in one contract, one less than the {limit} that EIP-170 allows for the code of a contract. A record that does not fit in one transaction goes in stages, with the same identity.
            </>,
            <>
              Blobs abaixo de {example.inline} bytes ficam no próprio armazenamento do registro. Os maiores são gravados uma vez como o código de um contrato de dados (
              <Term id="sstore2" lang={lang}>
                SSTORE2
              </Term>
              ) e lidos de volta com EXTCODECOPY, até {most} bytes num contrato, um a menos que os {limit} que o EIP-170 permite para o código de um contrato. Um registro que não cabe numa transação vai em etapas, com a mesma identidade.
            </>,
          )}
        </p>
        <p class="il-note" style="margin:0">
          {w(
            "Two different limits: EIP-170 caps the code of one contract; a transaction is capped by the gas capacity of the block (ACP-176), read from the network. Whether a record fits in one transaction is measured in Results › On-chain registration.",
            "Dois limites diferentes: o EIP-170 limita o código de um contrato; uma transação é limitada pela capacidade de gas do bloco (ACP-176), lida da rede. Se um registro cabe numa transação é medido em Resultados › Registro on-chain.",
          )}
        </p>
        <Takeaway lang={lang}>
          {w(
            <>
              The geometry itself is on chain, not only its hash: <Claim show={() => choose(SIZES[0]!)}>small blobs inline</Claim>, <Claim show={() => choose(SIZES[2]!)}>large ones as contract code</Claim>.
            </>,
            <>
              A própria geometria fica na rede, e não só o seu hash: <Claim show={() => choose(SIZES[0]!)}>blobs pequenos no próprio registro</Claim>, <Claim show={() => choose(SIZES[2]!)}>os grandes como código de contrato</Claim>.
            </>,
          )}
        </Takeaway>
      </div>
    </div>
  );
}
