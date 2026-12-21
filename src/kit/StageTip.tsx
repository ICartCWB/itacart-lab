/** “What am I seeing?”: one paragraph over the figure, for who asks. */
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { words } from "../site/format";
import type { Lang } from "../site/pages";
import { Icon } from "./Icon";

/** A small box that a button opens and closes. Escape closes it too, and the button gets the focus back. */
export function usePopup<T>(closed: T) {
  const [shown, show] = useState(closed);
  const opener = useRef<HTMLButtonElement | null>(null);
  const close = () => {
    show(closed);
    opener.current?.focus();
  };
  useEffect(() => {
    if (shown === closed) return;
    const press = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [shown]);
  const toggle = (what: T, button: HTMLButtonElement) => {
    opener.current = button;
    show(shown === what ? closed : what);
  };
  return { shown, toggle, close };
}

export function StageTip({ lang, children }: { lang: Lang; children: ComponentChildren }) {
  const w = words(lang);
  const question = w("What am I seeing?", "O que estou vendo?");
  const { shown, toggle, close } = usePopup(false);
  return (
    <>
      <button class="il-tipbtn on-dark stage-tip" type="button" aria-label={question} aria-expanded={shown} onClick={(event) => toggle(true, event.currentTarget)}>
        <Icon name="info" size={14} />
      </button>
      <div class="il-pop" role="status" hidden={!shown}>
        <button class="x" type="button" aria-label={w("Close", "Fechar")} onClick={close}>
          <Icon name="close" />
        </button>
        <b>{question}</b> {children}
      </div>
    </>
  );
}
