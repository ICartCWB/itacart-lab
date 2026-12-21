/**
 * The figure of the opening: the map of the requirements, and over it the evidence of one of them. The one that stays on the screen has the
 * charts of every step, and map.ts shows the one in progress. On paper and without scripts each step has a figure of its own, which is still.
 */
import { Fragment } from "preact";
import { requirement } from "../../kit/requirement-list";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";
import { answers, extension, facets, Say, type Chart, type Step } from "./steps";

interface Props {
  lang: Lang;
  steps: readonly Step[];
  /** The step of a still figure. */
  at?: number;
}

const percent = (length: number, longest: number) => `${Math.max(0, Math.min(100, (100 * length) / longest)).toFixed(2)}%`;

function Bars({ lang, chart: { caption, bars, longest, line }, still, ...place }: { lang: Lang; chart: Chart; still: boolean; hidden: boolean }) {
  return (
    <div class="rs-mini" {...place}>
      <p class="cap">
        <Say phrase={caption} lang={lang} bare={still} />
      </p>
      <ul>
        {bars.map(({ label, shown, length, teal }) => (
          <li key={label}>
            <span class="lb">{label}</span>
            <span class="tr">
              <b class={teal ? "t" : ""} style={`--w:${percent(length, longest)}`} />
              {line !== undefined && <i class="ref" style={`--r:${percent(line, longest)}`} />}
            </span>
            <span class="vv">{shown}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Figure({ lang, steps, at }: Props) {
  const w = words(lang);
  const still = at !== undefined;
  const now = at ?? 0;
  /** What the scripts look for. The still figures do not have it. */
  const live = <T extends object>(attributes: T) => (still ? {} : attributes);
  const said = answers(lang);
  const last = steps.length - 1;
  const { full, short } = extension(lang);
  const shown = steps.map((step, i) => ({ ...step, i })).filter(({ i }) => !still || i === at);
  return (
    <div class="rs-stage">
      <div class={now === 0 ? "rs-ev idle" : "rs-ev"}>
        <div class="mini">
          {shown.map(({ i, chart }) => {
            const place = { hidden: i !== now, ...live({ "data-at": i }) };
            if (chart) return <Bars key={i} lang={lang} chart={chart} still={still} {...place} />;
            if (i === 0)
              return (
                <span key={i} class="big" {...place}>
                  →
                </span>
              );
            return (
              <Fragment key={i}>
                <span class="rs-dots7" aria-hidden="true" {...place}>
                  {said.map((_, k) => (
                    <i key={k} />
                  ))}
                </span>
                <span class="lbd" {...place}>
                  {w("7 of 7", "7 de 7")}
                </span>
              </Fragment>
            );
          })}
        </div>
        {shown.map(({ i, evidence }) => (
          <span key={i} class="lb" hidden={i !== now} {...live({ "data-at": i })}>
            {evidence}
          </span>
        ))}
      </div>
      <div class="rs-map">
        <div class="il-rmap on-dark">
          <div class="hd" aria-hidden="true">
            <span>{w("Facet", "Faceta")}</span>
            <span>{w("Requirement", "Requisito")}</span>
            <span class="cmp-h">{w("Components", "Componentes")}</span>
            <span class="evd-h">{w("Evidence", "Evidência")}</span>
          </div>
          {facets(lang).map(({ name, about, numbers }) => (
            <section key={name} style={`--n:${numbers.length}`}>
              <h3>
                <small>{name}</small>
                {about}
              </h3>
              {numbers.map((number) => {
                const { short, components, evidence } = said[number - 1]!;
                const current = number === now;
                return (
                  <Fragment key={number}>
                    <button type="button" class={current ? "cur" : ""} disabled={still} {...live({ "data-number": number, "data-box": "about-requirement", "data-fill": `requirement-${number}`, "aria-expanded": false })}>
                      <b>{number}</b>
                      <span class="full">{requirement(number, lang).name}</span>
                      <span class="short">{short}</span>
                    </button>
                    <span class="cmp">
                      {components.map((component) => (
                        <i key={component}>{component}</i>
                      ))}
                    </span>
                    <span class={`evd${now >= number ? " got" : ""}${current ? " cur" : ""}`} {...live({ "data-number": number })}>
                      {evidence.map((one) => (
                        <i key={one}>{one}</i>
                      ))}
                    </span>
                  </Fragment>
                );
              })}
            </section>
          ))}
        </div>
        <p class={now === last ? "ext on" : "ext"}>
          <span class="full">
            <Say phrase={full} lang={lang} bare={still} />
          </span>
          <span class="short">{short}</span>
        </p>
      </div>
    </div>
  );
}
