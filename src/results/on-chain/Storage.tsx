/** Two ways of writing the same bytes, and the size where the contract goes from one to the other. */
import { Axes, Chart, Dots, Line, scale, Spots, type Point } from "../../kit/Chart";
import { Claim, Facts, numberIn, Takeaway, Term } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { value, words } from "../../site/format";
import type { Lang } from "../../site/pages";
import type { storage as Paths } from "./data";

const s = scale({ width: 520, height: 240, x: [0, 260], y: [0, 240000], left: 56, right: 14 });

export default function Storage({ lang, paths, crossing }: { lang: Lang; paths: typeof Paths; crossing: string }) {
  const w = words(lang);
  const num = numberIn(lang);
  const { sizes, change } = paths;
  const [id, choose] = useChoice("size", sizes.map((size) => size.id), change);
  const chosen = sizes.find((size) => size.id === id)!;
  const line = (path: "inline" | "sstore2") => sizes.map((size): Point => [Number(size.id), value(size[path])]);
  const at = s.x(value(change));
  const claim = (size: string) => <Claim show={() => choose(size)}>{size} bytes</Claim>;

  return (
    <>
      <p class="rs-pkcap">{w("Tap a size", "Toque num tamanho")}</p>
      <Spots scale={s} label={w("Size", "Tamanho")} spots={sizes.map((size) => ({ id: size.id, at: [Number(size.id), value(size.inline)], label: `${size.id} bytes` }))} chosen={id} choose={choose}>
        <Chart
          scale={s}
          alt={w(
            `Gas of writing the same bytes inline and through SSTORE2, from ${sizes[0]!.id} to ${sizes.at(-1)!.id} bytes.`,
            `Gas para gravar os mesmos bytes inline e pelo SSTORE2, de ${sizes[0]!.id} a ${sizes.at(-1)!.id} bytes.`,
          )}
        >
          <Axes scale={s} x={[0, 64, 128, 192, 256]} y={[0, 80000, 160000, 240000]} xName="bytes" yName={w("gas (thousand)", "gas (mil)")} yText={(gas) => String(gas / 1000)} />
          <Line scale={s} points={line("inline")} class="s2" />
          <Dots scale={s} points={line("inline")} class="s2" radius={3} />
          <Line scale={s} points={line("sstore2")} class="s1" />
          <Dots scale={s} points={line("sstore2")} class="s1" radius={3} />
          <line class="cap-line obs" x1={at.toFixed(1)} x2={at.toFixed(1)} y1={s.top} y2={s.bottom} />
          <text x={(at + 4).toFixed(1)} y={s.top + 12} class="v">
            {change} B
          </text>
        </Chart>
      </Spots>
      <ul class="rs-key">
        <li>
          <i class="ln" style="background:var(--series-2)" />
          inline
        </li>
        <li>
          <i class="ln" style="background:var(--series-1)" />
          <Term id="sstore2" lang={lang}>
            SSTORE2
          </Term>
        </li>
      </ul>
      <Facts>
        {[
          ["Bytes", chosen.id],
          ["Inline", `${num(chosen.inline)} gas`],
          ["SSTORE2", `${num(chosen.sstore2)} gas`],
          [w("Cheaper", "Mais barato"), chosen.cheaper],
        ]}
      </Facts>
      <Takeaway lang={lang}>
        {w(
          <>
            The contract switches to SSTORE2 at {claim(change)}; measured size by size, SSTORE2 already costs less from {claim(crossing)} on.
          </>,
          <>
            O contrato passa ao SSTORE2 em {claim(change)}; medido tamanho a tamanho, o SSTORE2 já custa menos a partir de {claim(crossing)}.
          </>,
        )}
      </Takeaway>
    </>
  );
}
