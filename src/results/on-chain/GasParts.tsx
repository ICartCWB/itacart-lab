/** What the gas of a registration pays for: five parts, by the size of the blob or by where it is written. */
import { Choice, FoldedTable, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { Group } from "./data";

const PARTS = ["validation", "writing", "record", "transaction", "log"] as const;
const BARS = ["none", "under-256-b", "256-1023-b", "1024-4095-b", "from-4096-b", "inline-storage", "sstore2"] as const;

/** A share narrower than this has no room for its number. */
const ROOM = 9;

export default function GasParts({ lang, bySize, byPath }: { lang: Lang; bySize: readonly Group[]; byPath: readonly Group[] }) {
  const w = words(lang);
  const num = numberIn(lang);
  const parts: Record<(typeof PARTS)[number], string> = {
    validation: w("Validation of the geometry", "Validação da geometria"),
    writing: w("Writing of the blob", "Gravação do blob"),
    record: w("Record, title and checks", "Registro, título e verificações"),
    transaction: w("Transaction and calldata", "Transação e calldata"),
    log: w("Event log", "Log do evento"),
  };
  const names: Record<Group["id"], string> = {
    "under-256-b": w("under 256 B", "abaixo de 256 B"),
    "256-1023-b": w("256 to 1,023 B", "256 a 1.023 B"),
    "1024-4095-b": w("1,024 to 4,095 B", "1.024 a 4.095 B"),
    "from-4096-b": w("4,096 B and up", "4.096 B ou mais"),
    "inline-storage": w("stored inline", "gravado inline"),
    sstore2: w("stored through SSTORE2", "gravado via SSTORE2"),
  };
  const short: Record<Group["id"], string> = {
    "under-256-b": "<256 B",
    "256-1023-b": "256-1023 B",
    "1024-4095-b": "1024-4095 B",
    "from-4096-b": ">=4096 B",
    "inline-storage": w("Inline storage", "Armazenamento inline"),
    sstore2: "SSTORE2",
  };

  const [view, chooseView] = useChoice("group", ["size", "path"], "size");
  const [part, choosePart] = useChoice("part", PARTS, "validation");
  const [pressed, press] = useChoice("bar", BARS, "none");

  const groups = view === "size" ? bySize : byPath;
  const at = PARTS.indexOf(part);
  const group = groups.find(({ id }) => id === pressed);
  const reading = group
    ? `${w(`Blobs ${names[group.id]}: ${group.registrations} registrations, median ${group.gas} gas.`, `Blobs ${names[group.id]}: ${group.registrations} registros, mediana de ${num(group.gas)} gas.`)} ${PARTS.map((name, i) => `${parts[name]} ${num(group.shares[i]!)}`).join(" · ")}.`
    : `${parts[part]}: ${groups.map(({ id, shares }) => `${num(shares[at]!)} ${names[id]}`).join(" · ")}.`;

  return (
    <>
      <p class="rs-sub">
        {w("Share of the gas of a registration by part, mean of each group · tap a part or a bar", "Parte do gas de um registro por etapa, média de cada grupo · toque numa etapa ou numa barra")}
      </p>
      <Choice
        label={w("Group by", "Agrupar por")}
        class="il-seg"
        style="margin:0 0 8px"
        options={[
          { id: "size", label: w("By blob size", "Por tamanho do blob") },
          { id: "path", label: w("By storage path", "Por caminho de gravação") },
        ]}
        chosen={view}
        choose={(other) => {
          press("none");
          chooseView(other);
        }}
      />
      <Choice
        label={w("Part", "Etapa")}
        class="rs-stkkey"
        options={PARTS.map((name, i) => ({
          id: name,
          label: (
            <>
              <i class={`p${i + 1}`} />
              {parts[name]}
            </>
          ),
        }))}
        chosen={part}
        choose={choosePart}
      />
      <ul class="rs-stk">
        {groups.map(({ id, registrations, gas, shares }) => (
          <li key={id}>
            <button type="button" class={id === pressed ? "on" : ""} aria-pressed={id === pressed} onClick={() => press(id === pressed ? "none" : id)}>
              <span class="lb">
                {names[id]}
                <small>
                  {registrations} {w("registrations", "registros")} · {w("median", "mediana")} {num(gas)} gas
                </small>
              </span>
              <span class="st">
                {shares.map((share, i) => (
                  <i class={`p${i + 1} ${i === at ? "on" : "dim"}`} style={`width:${value(share).toFixed(2)}%`} key={i}>
                    {value(share) >= ROOM && <b>{num(share)}</b>}
                  </i>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p class="rs-read" role="status">
        {reading}
      </p>
      <FoldedTable
        id="parts-table"
        lang={lang}
        head={[w("Group", "Grupo"), "n", w("Median gas", "Gas mediano"), w("Validation", "Validação"), w("Writing", "Gravação")]}
        rows={[...bySize, ...byPath].map(({ id, registrations, gas, validation, writing }) => [short[id], registrations, num(gas), num(validation), num(writing)])}
      />
    </>
  );
}
