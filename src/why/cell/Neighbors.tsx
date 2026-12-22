/** The cell of the vertex and its eight neighbors, as on the map, north up: how far back in the identifier each one meets the cell. */
import example from "../../generated/example/inside-a-cell.json";
import { Claim, Takeaway } from "../../kit/pieces";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { useVertex, type Vertex, Vertices } from "../Vertices";
import { useLevel } from "./level";

export default function Neighbors({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [vertex, chooseVertex] = useVertex();
  const [level, chooseLevel] = useLevel();
  const { codes, views } = example.vertices[vertex];
  const view = views[level - 1]!;
  const show = (to: Vertex, at: number) => () => {
    chooseVertex(to);
    chooseLevel(at);
  };
  const shares = (at: number) => (at ? w(`shares to level ${at}`, `compartilha até o nível ${at}`) : w("shares to level 0 (quadrant)", "compartilha até o nível 0 (quadrante)"));
  const verdict = view.strangers
    ? w(
        `${view.strangers} of the 8 neighbors have another parent; the most distant relative shares the identifier only to level ${view.least}${view.least ? "." : ", the quadrant."}`,
        `${view.strangers} das 8 vizinhas têm outro pai; a parente mais distante compartilha o identificador só até o nível ${view.least}${view.least ? "." : ", o quadrante."}`,
      )
    : w("All 8 neighbors share the same parent.", "As 8 vizinhas têm o mesmo pai.");
  return (
    <>
      <Vertices lang={lang} />
      <ul class="ex-lattice" aria-label={w("The cell and its eight neighbors", "A célula e as suas oito vizinhas")}>
        {view.lattice.map((one) =>
          one ? (
            <li class={one.far ? "far" : ""}>
              <b>{one.far ? w("other parent", "outro pai") : w("same parent", "mesmo pai")}</b>
              <span data-code="">…{one.codes.slice(1)}</span>
              <br />
              <span class="lv">{shares(one.shares)}</span>
            </li>
          ) : (
            <li class="self">
              <b>{w("this cell", "esta célula")}</b>
              <span data-code="">{codes[level - 1]!.slice(1)}</span>
              <br />
              <span class="lv">{w(`level ${level}`, `nível ${level}`)}</span>
            </li>
          ),
        )}
      </ul>
      <p class="ex-verdict">{verdict}</p>
      <Takeaway lang={lang}>
        {w(
          <>
            A shared prefix measures hierarchy, not distance: next door can mean another base cell, as for <Claim show={show("V1", 4)}>V1 at level 4</Claim>, or another parent, as for{" "}
            <Claim show={show("V3", 13)}>V3 at level 13</Claim>; <Claim show={show("V1", 13)}>V1 at level 13</Claim> has all eight neighbors in its parent.
          </>,
          <>
            Um prefixo comum mede hierarquia, não distância: a célula ao lado pode estar em outra célula-base, como no <Claim show={show("V1", 4)}>V1 no nível 4</Claim>, ou ter outro pai, como no{" "}
            <Claim show={show("V3", 13)}>V3 no nível 13</Claim>; o <Claim show={show("V1", 13)}>V1 no nível 13</Claim> tem as oito vizinhas no seu pai.
          </>,
        )}
      </Takeaway>
    </>
  );
}
