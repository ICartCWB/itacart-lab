/** The small pieces that the pages share. The classes are those of the Design System, and the markup is the one of the design. */
import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { num, words } from "../site/format";
import type { Lang } from "../site/pages";
import { glossary } from "./glossary";
import { Icon } from "./Icon";
import { opened } from "./state";

const badges = { result: "lock", example: "info", ref: "book" } as const;

/** Where the numbers of a page come from: a frozen result, an example computed in the build, or values that others published. */
export function Badge({ kind, children }: { kind: keyof typeof badges; children: ComponentChildren }) {
  return (
    <span class={`il-badge ${kind}`}>
      <Icon name={badges[kind]} size={14} />
      {children}
    </span>
  );
}

export const FrozenBadge = ({ children }: { children: ComponentChildren }) => <Badge kind="result">{children}</Badge>;

const marks = { ok: "M20 6 9 17l-5-5", no: "M18 6 6 18M6 6l12 12", part: "M5 12h14" };

/** An outcome, told by a mark and by words, never by the color alone. */
export function Status({ kind, children }: { kind: keyof typeof marks; children: ComponentChildren }) {
  return (
    <span class={`rs-st ${kind}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={marks[kind]} />
      </svg>
      {children}
    </span>
  );
}

/** A term with its explanation, which opens with the mouse, the finger or the keyboard. */
export function Term({ id, lang, children }: { id: keyof typeof glossary; lang: Lang; children: ComponentChildren }) {
  return (
    <button type="button" class="rs-term">
      {children}
      <span class="tip" role="tooltip">
        {glossary[id][lang]}
      </span>
    </button>
  );
}

export interface Option<T extends string> {
  id: T;
  label: ComponentChildren;
}

interface ChoiceProps<T extends string> {
  /** What is chosen, for who does not see the buttons side by side. */
  label: string;
  options: readonly Option<T>[];
  chosen: T;
  choose: (option: T) => void;
  look?: "segments" | "chips" | undefined;
  /** The class and the style, where the design has others. */
  class?: string;
  style?: string;
}

/** One of a few views. */
export function Choice<T extends string>({ label, options, chosen, choose, look = "segments", class: other, style }: ChoiceProps<T>) {
  return (
    <div class={other ?? (look === "chips" ? "rs-chips" : "il-seg rs-pkseg")} role="group" aria-label={label} style={style}>
      {options.map((option) => (
        <button type="button" key={option.id} aria-pressed={option.id === chosen} onClick={() => choose(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Words of a sentence that show their evidence when they are pressed. */
export function Claim({ show, section, children }: { show?: () => void; section?: string; children: ComponentChildren }) {
  return (
    <button class="rs-tk" type="button" onClick={show} data-section={section}>
      {children}
    </button>
  );
}

export function Takeaway({ lang, children }: { lang: Lang; children: ComponentChildren }) {
  return (
    <p class="il-takeaway">
      <b>{words(lang)("Takeaway.", "Em resumo.")}</b> {children}
    </p>
  );
}

export function Facts({ children, class: other, style }: { children: readonly (readonly [ComponentChildren, ComponentChildren])[]; class?: string; style?: string }) {
  return (
    <dl class={`il-facts${other ? ` ${other}` : ""}`} style={style}>
      {children.map(([name, fact], i) => (
        <div key={i}>
          <dt>{name}</dt>
          <dd>{fact}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface Bar {
  label: ComponentChildren;
  /** What is written beside the bar. */
  shown: string;
  /** Its length, from zero. */
  length: number;
  color?: "" | "c2" | "c3" | "mute";
  on?: boolean;
}

interface BarsProps {
  bars: readonly Bar[];
  longest?: number;
  /** A mark on every bar, such as the size that is compared with. */
  reference?: number | undefined;
  class?: string;
  numberStyle?: string;
}

/** Bars that start at zero, each one with its number. */
export function Bars({ bars, longest = Math.max(...bars.map((bar) => bar.length)), reference, class: other, numberStyle }: BarsProps) {
  return (
    <ul class={`rs-bars${other ? ` ${other}` : ""}`}>
      {bars.map((bar, i) => (
        <li key={i} class={bar.on ? "on" : undefined}>
          <span class="lb">{bar.label}</span>
          <span class="tr">
            <b class={bar.color ?? ""} style={`--w:${Math.max(0, Math.min(100, (100 * bar.length) / longest)).toFixed(2)}%`} />
            {reference !== undefined && <i class="ref" style={`--r:${((100 * reference) / longest).toFixed(2)}%`} />}
          </span>
          <span class="vv" style={numberStyle}>
            {bar.shown}
          </span>
        </li>
      ))}
    </ul>
  );
}

interface TableProps {
  head: readonly string[];
  rows: readonly (readonly ComponentChildren[])[];
  /** Wider than the page on some screens: the keyboard has to reach it, to move it sideways. */
  wide?: boolean;
}

/** On the phone, each row becomes a card, and each cell says the name of its column. */
export function Table({ head, rows, wide }: TableProps) {
  return (
    <div class="il-table-wrap" tabIndex={wide ? 0 : undefined}>
      <table class="il-table stack">
        <thead>
          <tr>
            {head.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} data-label={head[j]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The numbers of a drawing, all of them, one step away. The one that comes with another view opens itself, if the address says so. */
export function FoldedTable({ id, lang, title = words(lang)("Table", "Tabela"), ...table }: TableProps & { id: string; lang: Lang; title?: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (box.current) box.current.open = opened().has(id);
  }, []);
  return (
    <details class="rs-tbl" data-fold={id} ref={box}>
      <summary>{title}</summary>
      <Table {...table} />
    </details>
  );
}

/** A number in the writing of the language. */
export const numberIn = (lang: Lang) => (text: string) => num(text, lang);

/** A table that scrolls sideways takes the focus, so that the keyboard can scroll it; where it fits, as when it stacks on the phone, it does not
 * stop the keyboard. The page comes with the focus, for a reader without scripts. */
export function useFocusWhenItScrolls() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const table = box.current;
    if (!table) return;
    const look = () => (table.scrollWidth > table.clientWidth + 1 ? table.setAttribute("tabindex", "0") : table.removeAttribute("tabindex"));
    look();
    const watch = new ResizeObserver(look);
    watch.observe(table);
    return () => watch.disconnect();
  }, []);
  return box;
}
