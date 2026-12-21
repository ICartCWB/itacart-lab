/** From requirements to evidence, told by the scroll: a map that stays, and nine steps that pass by it. The movement is in map.ts. */
import type { ComponentChildren } from "preact";
import { Icon } from "../../kit/Icon";
import { requirement } from "../../kit/requirement-list";
import { words } from "../../site/format";
import { allPages, data, href, pagesOf, results, type Lang } from "../../site/pages";
import { Figure } from "./Figure";
import { Say, steps } from "./steps";

/** A small box, closed at first. kit/boxes.ts opens it. */
function Box({ lang, id, class: other, children }: { lang: Lang; id: string; class?: string; children?: ComponentChildren }) {
  return (
    <div class={other ? `il-pop ${other}` : "il-pop"} role="status" id={id} hidden>
      <button class="x" type="button" aria-label={words(lang)("Close", "Fechar")}>
        <Icon name="close" />
      </button>
      {children}
    </div>
  );
}

export function Story({ lang }: { lang: Lang }) {
  const w = words(lang);
  const all = steps(lang);
  const last = all.length - 1;
  const question = w("What am I seeing?", "O que estou vendo?");
  const toPage = (id: string) => allPages.find((page) => page.id === id)!;
  return (
    <section class="il-story rs at-0" aria-label={w("Results story", "História dos resultados")} data-story>
      <div class="il-story-stage">
        <div class="il-story-vis">
          <Figure lang={lang} steps={all} />
        </div>
        <div class="il-story-tools">
          <button class="il-story-btn" type="button" aria-pressed="false" aria-label={w("Turn animations off", "Desligar as animações")} data-motion>
            <Icon name="pause" />
            <Icon name="play" />
          </button>
          <button class="il-tipbtn on-dark" type="button" aria-label={question} aria-expanded="false" data-box="about-figure" style="margin:8px 6px 0 0">
            <Icon name="info" size={14} />
          </button>
        </div>
        <div class="il-story-rail" role="group" aria-label={w("Steps", "Passos")}>
          {all.slice(1).map(({ title }, i) => (
            <button key={title} type="button" class="" aria-label={w(`Step ${i + 1} of ${last}: ${title}`, `Passo ${i + 1} de ${last}: ${title}`)}>
              <span />
            </button>
          ))}
        </div>
        <div class="il-story-badge">
          <span class="il-badge ref">
            <Icon name="book" size={14} />
            {w("Frozen results", "Resultados congelados")}
          </span>
        </div>
        <Box lang={lang} id="about-figure">
          <b>{question}</b>{" "}
          <span class="st-plain" data-said>
            {all[0]!.figure}
          </span>
        </Box>
        <Box lang={lang} id="about-requirement">
          <span class="st-plain" data-said />
        </Box>
      </div>
      <div class="il-story-steps">
        {all.map(({ title, kicker, facet, text, more, figure, page: id }, step) => (
          <section key={step} class={step === 0 ? "il-step on" : "il-step"} id={`step-${step}`} aria-labelledby={`step-${step}-title`} data-place data-count={step > 0 && step < last ? `${step}/${last - 1}` : undefined}>
            <div class="il-step-card">
              {step === 0 ? (
                <>
                  <p class="st-kicker">{kicker}</p>
                  <h1 class="st-h1" id="step-0-title">
                    {title}
                  </h1>
                  <p class="st-lede">
                    <Say phrase={text} lang={lang} />
                  </p>
                  <nav class="op-strip" aria-label={w("Pages of the Results", "Páginas dos Resultados")}>
                    {pagesOf(results)
                      .slice(1)
                      .map((page) => (
                        <a key={page.id} href={href(page, lang)}>
                          <b>{page.number}</b>
                          {page.name[lang]}
                        </a>
                      ))}
                    <a href={href(data, lang)}>
                      <b>·</b>
                      {data.title[lang]}
                    </a>
                  </nav>
                  <p class="il-story-cue">
                    <Icon name="arrowDown" size={14} />
                    {w("Scroll to follow · ", "Role para acompanhar · ")}
                    <a class="il-story-skip" href="#after-story">
                      {w("Skip the story", "Pular a história")}
                    </a>
                  </p>
                  <p class="il-sr" data-figure>
                    {figure}
                  </p>
                  <p class="st-src">{more}</p>
                </>
              ) : (
                <>
                  <p class="il-step-k">
                    {kicker}
                    {facet && <span class="fk">{facet}</span>}
                  </p>
                  <h2 class="il-step-t" id={`step-${step}-title`}>
                    {title}
                  </h2>
                  <p class="il-step-x">
                    <Say phrase={text} lang={lang} />
                  </p>
                  <p class="il-sr" data-figure>
                    {figure}
                  </p>
                  <button class="il-linkbtn" type="button" aria-expanded="false" data-box={`more-${step}`}>
                    {w("More", "Mais")}
                  </button>
                  {id && (
                    <a class="il-step-go" href={href(toPage(id), lang)}>
                      {w("See it on", "Veja em")} {toPage(id).number} · {toPage(id).name[lang]} ›
                    </a>
                  )}
                  <Box lang={lang} id={`more-${step}`}>
                    <b>{title}.</b> {more}
                  </Box>
                  {step < last && <About lang={lang} number={step} />}
                  {step === last && (
                    <div class="il-step-acts">
                      <a class="il-btn" href="#after-story">
                        {w("Explore this part", "Explorar esta parte")}
                      </a>
                      <a class="il-btn accent" href={href(data, lang)}>
                        {data.title[lang]}
                        <Icon name="arrowRight" size={16} />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
            <div class="st-still" aria-hidden="true">
              <Figure lang={lang} steps={all} at={step} />
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

/** What a requirement asks. On the screen, its button in the map shows it; on paper and without scripts, it stays in the step. */
function About({ lang, number }: { lang: Lang; number: number }) {
  const { name, text, from } = requirement(number, lang);
  return (
    <p class="st-about" id={`requirement-${number}`}>
      <b>
        {number} · {name}.
      </b>{" "}
      {text}{" "}
      <span class="src">
        {words(lang)("Source", "Fonte")}: {from}.
      </span>
    </p>
  );
}
