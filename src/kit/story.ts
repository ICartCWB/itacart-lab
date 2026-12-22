/**
 * A story told by the scroll of the page: a figure that stays, and the steps that pass by it. The step in progress is the last one that reached
 * the line of reading: the middle of the window where the figure is beside the steps, and just below the figure where they pass under it. The
 * scroll is always the one of the page: nothing holds it, and nothing moves by itself.
 *
 * The address follows the reader, as in /results#step-3, so that a link, a reload and the other language lead to the same step.
 */
const beside = matchMedia("(min-width: 1081px)");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** The figure is drawn by the page: draw(3) puts it at the third step. */
export function tell(story: HTMLElement, draw: (step: number) => void): void {
  const header = document.querySelector<HTMLElement>(".st-story")!;
  const [count, name] = [header.querySelector("[data-count]")!, header.querySelector("[data-step-name]")!];
  const stage = story.querySelector<HTMLElement>(".il-story-stage")!;
  const steps = [...story.querySelectorAll<HTMLElement>(".il-step")];
  const rail = [...story.querySelectorAll<HTMLButtonElement>(".il-story-rail button")]; // the start has none
  const motion = story.querySelector<HTMLButtonElement>("[data-motion]")!;
  /** The steps, and the sections after them that a link can lead to. */
  const places = [...document.querySelectorAll<HTMLElement>("[data-place]")];
  let at = 0;

  const show = (step: number) => {
    story.classList.replace(`at-${at}`, `at-${step}`);
    at = step;
    steps.forEach((element, i) => element.classList.toggle("on", i === step));
    rail.forEach((button, i) => {
      button.className = i + 1 < step ? "done" : i + 1 === step ? "on" : "";
      if (i + 1 === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    header.style.setProperty("--p", (step / rail.length).toFixed(3));
    count.textContent = steps[step]!.dataset.count ?? "";
    name.textContent = steps[step]!.dataset.name ?? steps[step]!.querySelector("h1, h2")!.textContent;
    draw(step);
  };

  const measure = () => {
    const line = beside.matches ? innerHeight / 2 : Number.parseFloat(getComputedStyle(stage).top) + stage.offsetHeight + 2;
    const reached = (elements: readonly HTMLElement[]) => Math.max(0, elements.findLastIndex((element) => element.getBoundingClientRect().top <= line));
    const step = reached(steps);
    if (step !== at) show(step);
    header.classList.toggle("is-compact", scrollY > 8);

    // A section after the story is named when it reaches the top of the window, under the header, where its link brings it; a short one
    // would reach the line of reading of the story too soon, and the address would name the next one.
    const top = header.getBoundingClientRect().bottom + 32;
    const place = places.findLast((element) => element.getBoundingClientRect().top <= (element.classList.contains("il-step") ? line : top)) ?? places[0]!;
    const hash = place === steps[0] ? "" : `#${place.id}`;
    if (hash === location.hash) return;
    try {
      history.replaceState(history.state, "", `${location.pathname}${location.search}${hash}`);
    } catch {
      // Some browsers limit how often the address changes. The next step writes it.
    }
  };

  let waiting = 0;
  const soon = () => {
    waiting ||= requestAnimationFrame(() => {
      waiting = 0;
      measure();
    });
  };

  rail.forEach((button, i) =>
    button.addEventListener("click", () => {
      const still = calm.matches || motion.getAttribute("aria-pressed") === "true";
      steps[i + 1]!.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
    }),
  );
  motion.addEventListener("click", () => {
    const off = document.documentElement.classList.toggle("motion-off");
    motion.setAttribute("aria-pressed", String(off));
  });

  const cards = new ResizeObserver((entries) => {
    for (const { target } of entries) if (target instanceof HTMLElement) target.style.setProperty("--card", `${target.offsetHeight}px`);
  });
  for (const step of steps) cards.observe(step.querySelector(".il-step-card")!);

  // The page may open at a step. The address is read before the first measure, which writes it.
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant", block: "start" });
  measure();
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  document.fonts.ready.then(soon);
}
