/** What the blob of the zoo says before its first vertex: the fields of the header and of the ring, with their bits. */
import example from "../../generated/example/geometryblob.json";
import { useFocusWhenItScrolls } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

export function HeaderTable({ lang }: { lang: Lang }) {
  const w = words(lang);
  const table = useFocusWhenItScrolls();
  const { header, ring, sections } = example;
  const names: Record<string, string> = {
    magic: "magic",
    version: w("version", "versão"),
    profile: w("canonical profile", "perfil canônico"),
    edges: w("edge model", "modelo de aresta"),
    densification: w("densification", "densificação"),
    mode: w("resolution mode", "modo de resolução"),
    step: "max_segment_m",
    level: w("resolution", "resolução"),
    type: w("geometry type", "tipo de geometria"),
    components: w("components", "componentes"),
    parts: w("parts", "partes"),
    role: w("ring role", "papel do anel"),
    reserved: w("reserved", "reservado"),
    vertices: w("vertices", "vértices"),
  };
  const heads = [w("Field", "Campo"), "Bits", "Zoo"];
  const rows = (fields: typeof header) =>
    fields.map(({ field, bits, value }) => (
      <tr key={field}>
        <td data-label={heads[0]}>{names[field]}</td>
        <td data-label={heads[1]}>{bits}</td>
        <td data-label={heads[2]}>
          <code>{value}</code>
        </td>
      </tr>
    ));
  return (
    <div class="il-table-wrap" ref={table}>
      <table class="il-table stack">
        <thead>
          <tr>
            {heads.map((head) => (
              <th key={head} scope="col">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows(header)}
          <tr class="grp">
            <td colSpan={3}>{w(`Ring structure (${sections.prefix.ring} bits)`, `Estrutura do anel (${sections.prefix.ring} bits)`)}</td>
          </tr>
          {rows(ring)}
        </tbody>
      </table>
    </div>
  );
}

export function HeaderBytes({ lang }: { lang: Lang }) {
  const w = words(lang);
  const bits = example.sections.prefix.header;
  return (
    <p class="il-note" style="margin:6px 0 0">
      {w("Header", "Cabeçalho")}: {bits} bits = {example.hex.length / 2} bytes, <code>{example.hex}</code>.
    </p>
  );
}
