/** The requirements that the results of a page answer: one button for each number, and its text when it is pressed. */
import { words } from "../site/format";
import type { Lang } from "../site/pages";
import { Icon } from "./Icon";
import type { Requirement } from "./requirement-list";
import { usePopup } from "./StageTip";

export default function Requirements({ lang, requirements }: { lang: Lang; requirements: readonly Requirement[] }) {
  const w = words(lang);
  const { shown, toggle, close } = usePopup(0);
  const open = requirements.find(({ number }) => number === shown);
  return (
    <>
      <span class="il-reqs">
        <span class="lbl">{w("Requirements", "Requisitos")}</span>
        {requirements.map(({ number, name }) => (
          <button
            class="il-req"
            type="button"
            key={number}
            aria-expanded={number === shown}
            aria-label={`${w("Requirement", "Requisito")} ${number}: ${name}`}
            onClick={(event) => toggle(number, event.currentTarget)}
          >
            {number}
          </button>
        ))}
      </span>
      {open && (
        <div class="il-pop il-req-pop" role="status">
          <button class="x" type="button" aria-label={w("Close", "Fechar")} onClick={close}>
            <Icon name="close" />
          </button>
          <b>
            {open.number} · {open.name}.
          </b>{" "}
          {open.text}{" "}
          <span class="src">
            {w("Source", "Fonte")}: {open.from}.
          </span>
        </div>
      )}
    </>
  );
}
