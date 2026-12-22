/** A hash on the ledger and the file of the geometry elsewhere: as registered, edited or lost. The two hashes come from the build. */
import example from "../../generated/example/ledger-files.json";
import { Choice, numberIn, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

type File = "registered" | "edited" | "lost";

export default function Custody({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [file, choose] = useChoice<File>("file", ["registered", "edited", "lost"], "registered");
  const shown = {
    registered: { look: "ok", sign: "=", what: w("keccak256 of the file", "keccak256 do arquivo"), hash: example.registeredShort, card: "", say: w("The hashes match: this file is the one registered.", "Os hashes coincidem: este arquivo é o registrado.") },
    edited: {
      look: "bad",
      sign: "≠",
      what: w("keccak256 of the file", "keccak256 do arquivo"),
      hash: example.editedShort,
      card: "edited",
      say: w(
        `One vertex moved ${example.moved}: the hashes differ. The record shows that the file changed, not what changed, and it cannot restore the original.`,
        `Um vértice se moveu ${num(example.moved)}: os hashes diferem. O registro mostra que o arquivo mudou, não o que mudou, e não consegue restaurar o original.`,
      ),
    },
    lost: { look: "none", sign: "?", what: w("no file", "nenhum arquivo"), hash: "—", card: "lost", say: w("The record keeps 32 bytes. Without the file, the geometry cannot be read, compared or measured on chain.", "O registro guarda 32 bytes. Sem o arquivo, a geometria não pode ser lida, comparada nem medida na rede.") },
  }[file];
  return (
    <div class="ex-mini">
      <div class="vis">
        <div class="ex-custody">
          <div class="card ledger">
            <p class="k">{w("On chain · the record", "Na rede · o registro")}</p>
            <p class="h">keccak256</p>
            <code>{example.registeredShort}</code>
          </div>
          <div class={`link ${shown.look}`}>
            <span>{shown.sign}</span>
          </div>
          <div class={`card file ${shown.card}`}>
            <p class="k">{w("Off chain · geometry.wkb", "Fora da rede · geometry.wkb")}</p>
            <p class="h">{shown.what}</p>
            <code>{shown.hash}</code>
          </div>
        </div>
      </div>
      <div class="side">
        <div class="">
          <p class="ex-lbl">{w("The file", "O arquivo")}</p>
          <Choice
            class="il-seg"
            label={w("The file", "O arquivo")}
            options={[
              { id: "registered", label: w("As registered", "Como registrado") },
              { id: "edited", label: w("Edited", "Editado") },
              { id: "lost", label: w("Lost", "Perdido") },
            ]}
            chosen={file}
            choose={choose}
          />
        </div>
        <p class="ex-verdict">{shown.say}</p>
        <Takeaway lang={lang}>{w("A hash can verify a copy of the geometry kept elsewhere, but it cannot replace it.", "Um hash pode conferir uma cópia da geometria guardada em outro lugar, mas não pode substituí-la.")}</Takeaway>
      </div>
    </div>
  );
}
