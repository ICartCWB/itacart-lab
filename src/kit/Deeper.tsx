/**
 * “Go deeper”: the method, the cautions and the sources of a page, in a panel over its figure. On wide screens it comes from the side; at
 * 1080 px and below, from the bottom of the window. It is one panel, and the sheet gives it the two shapes. In print and without scripts
 * it is a plain part of the page.
 */
import type { ComponentChildren, TargetedKeyboardEvent } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { words } from "../site/format";
import type { Lang } from "../site/pages";
import { Icon } from "./Icon";
import { useChoice } from "./state";

export interface DeeperTab {
  id: string;
  name: string;
  body: ComponentChildren;
}

const CLOSED = "";
const PARAMETER = "deeper";

/** The state of the panel, for the button that opens it and for the panel itself, which stand in different places of the stage. */
export function useDeeper(tabs: readonly DeeperTab[]) {
  const [tab, choose] = useChoice(PARAMETER, [CLOSED, ...tabs.map(({ id }) => id)], CLOSED);
  const opener = useRef<HTMLButtonElement>(null);
  return { tabs, tab, choose, opener };
}
type State = ReturnType<typeof useDeeper>;

export function DeeperButton({ state, lang }: { state: State; lang: Lang }) {
  return (
    <button class="il-deeper" type="button" aria-haspopup="dialog" aria-expanded={state.tab !== CLOSED} ref={state.opener} onClick={() => state.choose(state.tabs[0]!.id)}>
      <Icon name="layers" />
      {words(lang)("Go deeper", "Aprofundar")}
    </button>
  );
}

export function DeeperPanel({ state, title, lang }: { state: State; title: string; lang: Lang }) {
  const w = words(lang);
  const { tabs, tab, choose, opener } = state;
  const open = tab !== CLOSED;
  const shown = open ? tab : tabs[0]!.id;
  const panel = useRef<HTMLDivElement>(null);
  const before = useRef(open);

  // Who opens the panel goes into it, and back to the button when it closes.
  useEffect(() => {
    if (open && !before.current) panel.current?.focus();
    if (!open && before.current) opener.current?.focus();
    before.current = open;
  }, [open]);

  const close = () => choose(CLOSED);

  const press = (event: TargetedKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") close();
    if (event.key !== "Tab") return;
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([tabindex='-1']), summary")].filter((stop) => stop.offsetParent !== null);
    const [first, last] = [stops[0], stops.at(-1)];
    const at = document.activeElement;
    if (event.shiftKey ? at === first || at === event.currentTarget : at === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };

  const arrows = (event: TargetedKeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (tabs.findIndex(({ id }) => id === shown) + step + tabs.length) % tabs.length;
    choose(tabs[next]!.id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };

  return (
    <>
      <div class="il-scrim st-scrim" hidden={!open} onClick={close} />
      <div class="il-drawer st-deeper" role="dialog" aria-modal="true" aria-label={`${w("Go deeper", "Aprofundar")}: ${title}`} hidden={!open} tabIndex={-1} ref={panel} onKeyDown={press}>
        <div class="grab" />
        <header>
          <h2>{w("Go deeper", "Aprofundar")}</h2>
          <button class="il-tipbtn" type="button" aria-label={w("Close", "Fechar")} onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        <div class="il-tabs" role="tablist" onKeyDown={arrows}>
          {tabs.map(({ id, name }) => (
            <button role="tab" type="button" key={id} id={`deeper-${id}`} aria-selected={id === shown} aria-controls={`deeper-${id}-body`} tabIndex={id === shown ? 0 : -1} onClick={() => choose(id)}>
              {name}
            </button>
          ))}
        </div>
        {tabs.map(({ id, name, body }) => (
          <div class="il-panel-body" role="tabpanel" key={id} id={`deeper-${id}-body`} aria-labelledby={`deeper-${id}`} data-name={name} hidden={id !== shown} tabIndex={0}>
            {body}
          </div>
        ))}
      </div>
    </>
  );
}
