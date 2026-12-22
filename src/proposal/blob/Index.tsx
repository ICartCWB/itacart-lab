/** The seven cells as one compositional index, as the paper prints it, with the codes of a vertex lit. */
import blob from "../../generated/example/geometryblob.json";
import example from "../../generated/example/geometryblob-index.json";
import { Claim, Facts, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { VertexList } from "../VertexList";
import { type Vertex, VERTICES } from "./state";

/** The text in pieces, each one lit or not: the ones between two codes of the vertex are not. */
function pieces(vertex: Vertex) {
  const found: [text: string, lit: boolean][] = [];
  let at = 0;
  for (const [from, to] of example.paths[vertex] as [number, number][]) {
    if (from > at) found.push([example.text.slice(at, from), false]);
    found.push([example.text.slice(from, to), true]);
    at = to;
  }
  found.push([example.text.slice(at), false]);
  return found;
}

export default function Index({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Vertex>("branch", VERTICES, "V2");
  return (
    <>
      <div>
        <p class="ex-lbl">
          {w("The codes of", "Os códigos do")} <span class="v">{chosen}</span>
        </p>
        <VertexList label={w("Vertex of the index", "Vértice do índice")} vertices={VERTICES} chosen={chosen} choose={choose} />
      </div>
      <pre class="pz-tree">{pieces(chosen).map(([text, lit]) => (lit ? <mark data-code="">{text}</mark> : text))}</pre>
      <Facts class="st-two">
        {[
          [w("Paper, Fig. 7b", "Artigo, Fig. 7b"), w(`${example.characters} characters`, `${example.characters} caracteres`)],
          ["GeometryBlob", `${blob.bytes} bytes`],
          [w("Order of the ring", "Ordem do anel"), w("only in the blob", "só no blob")],
        ]}
      </Facts>
      <p style="margin:0">
        {w(
          "The paper writes the seven vertex cells as one compositional index: the shared prefix appears once and the branches follow, but the order of the ring is not kept. The GeometryBlob writes the same cells in ring order, in bits.",
          "O artigo escreve as sete células dos vértices num único índice composicional: o prefixo comum aparece uma vez e os ramos vêm depois, mas a ordem do anel não fica. O GeometryBlob escreve as mesmas células na ordem do anel, em bits.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            Both share prefixes, as <Claim show={() => choose("V3")}>V3</Claim> and <Claim show={() => choose("V4")}>V4</Claim> show; only the GeometryBlob keeps the sequence and declares the profile.
          </>,
          <>
            Os dois compartilham prefixos, como mostram <Claim show={() => choose("V3")}>o V3</Claim> e <Claim show={() => choose("V4")}>o V4</Claim>; só o GeometryBlob guarda a sequência e declara o perfil.
          </>,
        )}
      </Takeaway>
    </>
  );
}
