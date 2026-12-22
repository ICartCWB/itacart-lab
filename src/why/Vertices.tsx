/** The vertex of the zoo that a page shows: one choice for the whole page, which its figure and its sections follow. */
import { Choice } from "../kit/pieces";
import { useChoice } from "../kit/state";
import { words } from "../site/format";
import type { Lang } from "../site/pages";

const VERTICES = ["V1", "V2", "V3", "V4", "V5", "V6", "V7"] as const;
export type Vertex = (typeof VERTICES)[number];

export const useVertex = () => useChoice<Vertex>("vertex", VERTICES, "V1");

export function Vertices({ lang }: { lang: Lang }) {
  const name = words(lang)("Vertex", "Vértice");
  const [vertex, choose] = useVertex();
  return (
    <div>
      <p class="ex-lbl">
        {name} <span class="v">{vertex}</span>
      </p>
      <Choice class="ex-vp" label={name} options={VERTICES.map((id) => ({ id, label: id }))} chosen={vertex} choose={choose} />
    </div>
  );
}
