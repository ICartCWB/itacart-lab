/** One of a few groups, and its bars. The bars of all the groups are to the same scale. */
import { Bars, Choice, type Bar } from "./pieces";
import { useChoice } from "./state";

interface Props {
  /** Its name in the address of the page. */
  name: string;
  label: string;
  options: readonly { id: string; label: string; bars: readonly Bar[] }[];
  look?: "segments" | "chips" | undefined;
  longest: number;
  reference?: number | undefined;
  /** What is written at the two ends of the scale. */
  ends: readonly [string, string];
}

export default function PickBars({ name, label, options, look, longest, reference, ends }: Props) {
  const [id, choose] = useChoice(name, options.map((option) => option.id), options[0]!.id);
  return (
    <>
      <Choice label={label} look={look} options={options} chosen={id} choose={choose} />
      <Bars bars={options.find((option) => option.id === id)!.bars} longest={longest} reference={reference} />
      <Ends of={ends} />
    </>
  );
}

/** The two ends of the scale of the bars. */
export const Ends = ({ of: [from, to], style }: { of: readonly [string, string]; style?: string }) => (
  <p class="rs-scale" style={style}>
    <span>{from}</span>
    <span>{to}</span>
  </p>
);
