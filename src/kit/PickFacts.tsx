/** One of a few, and the facts of the chosen one. */
import type { ComponentChildren } from "preact";
import { Choice, Facts } from "./pieces";
import { useChoice } from "./state";

export interface PickedFacts {
  id: string;
  label: ComponentChildren;
  facts: readonly (readonly [string, string])[];
}

interface Props {
  /** Its name in the address of the page. */
  name: string;
  label: string;
  options: readonly PickedFacts[];
  look?: "segments" | "chips";
  /** The one that is chosen at first, when it is not the first of the list. */
  first?: string;
  /** The class of the facts, where the design has another. */
  class?: string;
}

export default function PickFacts({ name, label, options, look = "chips", first = options[0]!.id, class: other }: Props) {
  const [id, choose] = useChoice(name, options.map((option) => option.id), first);
  return (
    <>
      <Choice label={label} look={look} options={options} chosen={id} choose={choose} />
      <Facts {...(other && { class: other })}>{options.find((option) => option.id === id)!.facts}</Facts>
    </>
  );
}
