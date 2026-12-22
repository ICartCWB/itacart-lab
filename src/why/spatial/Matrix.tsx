/** What each reference carries, row by row, for the vertex of the page: in the value, derived with its specification, metadata, or nothing. */
import type { ComponentChildren } from "preact";
import example from "../../generated/example/spatial-references.json";
import { Choice, numberIn } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { useVertex } from "../Vertices";

type Kind = "written" | "derived" | "meta" | "none";
type Highlight = "none" | "reference" | "survey";
const COLUMNS = ["latlon", "utm", "cell"] as const;
type Column = (typeof COLUMNS)[number];

const ICONS: Record<Kind, ComponentChildren> = {
  written: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  derived: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="18" r="3" />
      <path d="M6 9v3a6 6 0 0 0 6 6h3" />
    </>
  ),
  meta: (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  none: <path d="M5 12h14" />,
};

/** Where a property comes from, with its icon. */
const Chip = ({ kind, children }: { kind: Kind; children: ComponentChildren }) => (
  <span class={`ex-st ${kind}`}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[kind]}
    </svg>
    {children}
  </span>
);

export default function Matrix({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [vertex] = useVertex();
  const [highlight, chooseHighlight] = useChoice<Highlight>("highlight", ["none", "reference", "survey"], "none");
  const [column, chooseColumn] = useChoice<Column>("reference", COLUMNS, "cell");
  const one = example.vertices[vertex];
  const heads = [w("Latitude, longitude", "Latitude, longitude"), "UTM", w("ITACaRT cell", "Célula do ITACaRT")] as const;
  const kinds = { written: w("In the value", "No valor"), derived: w("Derived", "Derivado"), metadata: w("Metadata", "Metadado"), convention: w("Convention", "Convenção"), none: w("None", "Nenhum") };
  const same = w("Same.", "Idem.");
  type Cell = readonly [keyof typeof kinds, string];
  const rows: readonly { id: string; name: string; on: boolean; cells: readonly [Cell, Cell, Cell] }[] = [
    { id: "pos", name: w("Position", "Posição"), on: false, cells: [["written", w("The two numbers.", "Os dois números.")], ["written", w("The two numbers, once the zone is known.", "Os dois números, conhecido o fuso.")], ["derived", w("The cell centroid, from the identifier.", "O centroide da célula, a partir do identificador.")]] },
    { id: "ref", name: w("Reference system", "Sistema de referência"), on: highlight === "reference", cells: [["metadata", w("EPSG:4326 declared beside the numbers.", "EPSG:4326 declarado ao lado dos números.")], ["metadata", w("Zone, hemisphere and datum: EPSG:32618.", "Fuso, hemisfério e datum: EPSG:32618.")], ["derived", w("Fixed by the grid specification: WGS 84.", "Fixado pela especificação da grade: WGS 84.")]] },
    { id: "res", name: w("Resolution", "Resolução"), on: false, cells: [["convention", w("Decimals are a writing choice (RFC 7946).", "As casas decimais são uma escolha de escrita (RFC 7946).")], ["convention", w("Same: decimals of a meter.", "Idem: casas decimais do metro.")], ["written", w("The level: 13 tokens.", "O nível: 13 códigos.")]] },
    { id: "foot", name: w("Footprint", "Área ocupada"), on: false, cells: [["none", w("A point has no size.", "Um ponto não tem tamanho.")], ["none", same], ["derived", w("A 1 cm² parallelogram.", "Um paralelogramo de 1 cm².")]] },
    { id: "unc", name: w("Representation uncertainty", "Incerteza de representação"), on: false, cells: [["convention", w("Only under an assumed rounding.", "Só sob um arredondamento suposto.")], ["convention", same], ["derived", w(`At most ${one.reach} from the centroid.`, `No máximo ${num(one.reach)} do centroide.`)]] },
    { id: "hier", name: w("Hierarchy", "Hierarquia"), on: false, cells: [["convention", w("Truncating digits is a convention.", "Cortar dígitos é uma convenção.")], ["convention", same], ["derived", w("13 ancestors, by truncation.", "13 ancestrais, por truncamento.")]] },
    { id: "nb", name: w("Neighbors", "Vizinhas"), on: false, cells: [["none", w("Not encoded.", "Não codificadas.")], ["none", w("Not encoded.", "Não codificadas.")], ["derived", w(`8 cells, ${one.edges} sharing an edge.`, `8 células, ${one.edges} com aresta em comum.`)]] },
  ];
  const survey: typeof rows = [
    { id: "acc", name: w("Observation accuracy", "Acurácia da observação"), on: highlight === "survey", cells: [["metadata", w("Survey data quality (ISO 19157-1).", "Qualidade dos dados do levantamento (ISO 19157-1).")], ["metadata", same], ["metadata", w("Same: the level is not the accuracy.", "Idem: o nível não é a acurácia.")]] },
    { id: "epoch", name: w("Frame realization and epoch", "Realização do referencial e época"), on: highlight === "survey", cells: [["metadata", w("Declared with the data.", "Declaradas com os dados.")], ["metadata", same], ["metadata", w("Same: outside the identifier.", "Idem: fora do identificador.")]] },
  ];
  const kindOf = (name: keyof typeof kinds): Kind => (name === "metadata" || name === "convention" ? "meta" : name);
  const line = ({ id, name, on, cells }: (typeof rows)[number]) => (
    <tr class={on ? "on" : ""} key={id}>
      <th scope="row">{name}</th>
      {cells.map(([kind, text], i) => (
        <td data-ref={heads[i]}>
          <Chip kind={kindOf(kind)}>{kinds[kind]}</Chip>
          <p>{text}</p>
        </td>
      ))}
    </tr>
  );
  const toggle = (to: Highlight) => chooseHighlight(highlight === to ? "none" : to);
  // On the computer the two rows are highlighted; on the phone, where the table shows one reference at a time, they are the rows shown.
  const pick = () => (
    <>
      <button type="button" aria-pressed={highlight === "reference"} onClick={() => toggle("reference")}>
        {w("Reference system", "Sistema de referência")}
      </button>
      <button type="button" aria-pressed={highlight === "survey"} onClick={() => toggle("survey")}>
        {w("What none of the three records", "O que nenhuma das três registra")}
      </button>
    </>
  );

  return (
    <>
      <div class="ex-hl only-wide" role="group" aria-label={w("Highlight rows", "Destacar linhas")}>
        <span>{w("Highlight:", "Destacar:")}</span>
        {pick()}
      </div>
      <div class="ex-hl only-narrow" role="group" aria-label={w("Rows shown", "Linhas mostradas")}>
        <span>{w("Show:", "Mostrar:")}</span>
        <button type="button" aria-pressed={highlight === "none"} onClick={() => chooseHighlight("none")}>
          {w("All rows", "Todas as linhas")}
        </button>
        {pick()}
      </div>
      <div class="ex-mx-wrap" style="margin-top:20px">
        <Choice class="ex-mx-seg il-seg" label={w("Reference shown", "Referência mostrada")} options={COLUMNS.map((id, i) => ({ id, label: [w("Lat/lon", "Lat/lon"), "UTM", heads[2]][i]! }))} chosen={column} choose={chooseColumn} />
        <table class={`ex-mx show-${COLUMNS.indexOf(column)}${highlight === "none" ? "" : ` filt filt-${highlight === "reference" ? "ref" : "survey"}`}`}>
          <caption>
            <b>{w("What each reference carries", "O que cada referência carrega")}</b> · {vertex}
          </caption>
          <thead>
            <tr>
              <th scope="col">{w("Property", "Propriedade")}</th>
              {heads.map((head) => (
                <th scope="col">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr class="grp">
              <th colSpan={4} scope="colgroup">
                {w("From the value and its specification", "Do valor e da sua especificação")}
              </th>
            </tr>
            {rows.map(line)}
            <tr class="grp survey">
              <th colSpan={4} scope="colgroup">
                {w("From the survey, in all three", "Do levantamento, nas três")}
              </th>
            </tr>
            {survey.map(line)}
          </tbody>
        </table>
        <ul class="ex-mx-key">
          {(
            [
              ["written", w("In the value", "No valor")],
              ["derived", w("Derived with the specification", "Derivado com a especificação")],
              ["meta", w("Metadata or convention", "Metadado ou convenção")],
              ["none", w("Not available", "Não disponível")],
            ] as const
          ).map(([kind, name]) => (
            <li>
              <Chip kind={kind}>{name}</Chip>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
