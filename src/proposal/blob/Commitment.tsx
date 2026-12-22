/** The set of the vertex cells in 35 bytes, part by part. */
import example from "../../generated/example/geometryblob-commitment.json";
import { Choice, Claim, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const PARTS = ["magic", "format", "quadrant", "hash"] as const;
type Part = (typeof PARTS)[number];

export default function Commitment({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Part>("part", PARTS, "hash");
  const { parts, bytes, key, hashBytes, quadrant, hash, short } = example;
  const [magic, format, code] = parts;
  const names = { magic: "Magic", format: w("Format", "Formato"), quadrant: w("Quadrant", "Quadrante"), hash: "keccak256" };
  const about: Record<Part, string> = {
    magic: w("The first byte of a TreeBlob: what follows is about the set of the cells, and not about the sequence.", "O primeiro byte de um TreeBlob: o que vem depois trata do conjunto das células, e não da sequência."),
    format: w("The version of this envelope. A TreeBlob has another value here, so the two are never taken for each other.", "A versão deste envelope. Um TreeBlob tem outro valor aqui, e assim os dois não se confundem."),
    quadrant: w("The quadrant that all the cells share. It is hashed too, before the keys.", "O quadrante em que estão todas as células. Ele também entra no hash, antes das chaves."),
    hash: w(
      `The hash of the quadrant and of the keys, sorted: another start or direction of the ring gives the same ${hashBytes} bytes.`,
      `O hash do quadrante e das chaves, ordenadas: outro início ou outro sentido do anel dá os mesmos ${hashBytes} bytes.`,
    ),
  };
  const on = (part: Part) => (part === chosen ? "" : undefined);
  return (
    <>
      <div
        class="pz-cbar"
        role="img"
        aria-label={w(`The ${bytes}-byte commitment to scale: ${magic}, ${format} and ${code}, one byte each, then a ${hashBytes}-byte keccak256.`, `O compromisso de ${bytes} bytes em escala: ${magic}, ${format} e ${code}, um byte cada, e um keccak256 de ${hashBytes} bytes.`)}
      >
        <span class="m b1" data-on={on("magic")} style="--b:1">
          {magic}
        </span>
        <span class="b1" data-on={on("format")} style="--b:1">
          {format}
        </span>
        <span class="b1" data-on={on("quadrant")} style="--b:1">
          {code}
        </span>
        <span data-on={on("hash")} style={`--b:${hashBytes}`}>
          keccak256 · {hash}
        </span>
      </div>
      <ul class="pz-ckey">
        <li>
          <code>{magic}</code> magic · 1 byte
        </li>
        <li>
          <code>{format}</code> {w("format", "formato")} · 1 byte
        </li>
        <li>
          <code>{code}</code> {w("quadrant", "quadrante")} {quadrant} · 1 byte
        </li>
        <li>
          <code>keccak256</code> {w("of the quadrant and the sorted cell keys", "do quadrante e das chaves das células, ordenadas")} · {hashBytes} bytes
        </li>
      </ul>
      <Choice class="il-seg" style="flex-wrap:wrap;width:fit-content" label={w("Part of the commitment", "Parte do compromisso")} options={PARTS.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
      <p class="pz-part" style="margin:0">
        {about[chosen]}
      </p>
      <p style="margin:0">
        {w(
          `The specification commits the set of vertex cells in ${bytes} bytes: ${magic}, a zero byte, the quadrant and the keccak256 of the quadrant and of the cells’ ${key}-byte keys, sorted. Any party rebuilds it from the GeometryBlob.`,
          `A especificação compromete o conjunto das células dos vértices em ${bytes} bytes: ${magic}, um byte zero, o quadrante e o keccak256 do quadrante e das chaves de ${key} bytes das células, ordenadas. Qualquer parte o refaz a partir do GeometryBlob.`,
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            The commitment fixes <Claim show={() => choose("hash")}>the set</Claim> without storing the tree; the order stays in the GeometryBlob.
          </>,
          <>
            O compromisso fixa <Claim show={() => choose("hash")}>o conjunto</Claim> sem guardar a árvore; a ordem fica no GeometryBlob.
          </>,
        )}
      </Takeaway>
      <p class="il-note" style="margin:0">
        Zoo: <code>{short}</code>, {w("computed at build after the geometry encoding specification.", "calculado na construção do site conforme a especificação de codificação da geometria.")}
      </p>
    </>
  );
}
