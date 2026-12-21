/**
 * What opens and closes on a page: the sections of “More to explore”, the explanations and the tables under the drawings. Each one has a
 * name in data-fold, and the open ones are in the address: ?open=stages+scope. A button with data-section opens a section and goes to it.
 *
 * All the content is in the HTML. A section starts closed, and the script of what is inside it only loads when it is first seen.
 */
import { follow, OPEN, opened, write } from "./state";

const folds = () => [...document.querySelectorAll<HTMLElement>("[data-fold]")];
let printing = false;

const isOpen = (fold: HTMLElement) => (fold instanceof HTMLDetailsElement ? fold.open : fold.querySelector("[aria-expanded]")?.getAttribute("aria-expanded") === "true");

function draw(fold: HTMLElement, open: boolean) {
  if (fold instanceof HTMLDetailsElement) {
    fold.open = open;
    return;
  }
  const button = fold.querySelector<HTMLButtonElement>("button[aria-controls]")!;
  button.setAttribute("aria-expanded", String(open));
  document.getElementById(button.getAttribute("aria-controls")!)!.hidden = !open;
}

/**
 * The names go to the address in the order of the page, so that the same view has always the same address. A table of a view that is not
 * the chosen one is not on the page: its name goes last, and it is still open when the view comes back.
 */
function save(open: Set<string>) {
  const here = [...new Set(folds().map((fold) => fold.dataset.fold!))]; // some have a second place, for the phone
  write(OPEN, [...here.filter((name) => open.has(name)), ...[...open].filter((name) => !here.includes(name))].join(" ") || null);
}

function set(name: string, open: boolean) {
  const all = opened();
  if (all.has(name) === open) return;
  if (open) all.add(name);
  else all.delete(name);
  save(all);
}

function update() {
  const open = opened();
  for (const fold of folds()) draw(fold, open.has(fold.dataset.fold!));
  for (const tools of document.querySelectorAll<HTMLElement>("[data-fold-all]")) {
    const all = inside(tools).every((name) => open.has(name));
    const button = tools.querySelector("button")!;
    button.textContent = (all ? tools.dataset.close : tools.dataset.open)!;
  }
}

/** The explanations that one button opens together. */
const inside = (tools: HTMLElement) => [...tools.parentElement!.querySelectorAll<HTMLElement>("[data-fold]")].map((fold) => fold.dataset.fold!);

function goTo(name: string) {
  const section = document.getElementById(`m-${name}`);
  if (!section) return;
  set(name, true);
  section.querySelector("button")!.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const to = target?.closest<HTMLElement>("[data-section]");
  if (to) return goTo(to.dataset.section!);

  const head = target?.closest<HTMLElement>("button[aria-controls]");
  const fold = head?.closest<HTMLElement>("[data-fold]");
  if (head && fold && !(fold instanceof HTMLDetailsElement) && fold.querySelector("button[aria-controls]") === head) return set(fold.dataset.fold!, !isOpen(fold));

  const tools = target?.closest("button")?.closest<HTMLElement>("[data-fold-all]");
  if (tools) {
    const all = opened();
    const here = inside(tools);
    const close = here.every((name) => all.has(name));
    for (const name of here) {
      if (close) all.delete(name);
      else all.add(name);
    }
    save(all);
  }
});

// The event of a <details> does not go up the page, so it is heard on the way down.
document.addEventListener(
  "toggle",
  (event) => {
    const fold = event.target;
    if (!printing && fold instanceof HTMLDetailsElement && fold.dataset.fold) set(fold.dataset.fold, fold.open);
  },
  true,
);

// On paper everything is open.
let closed: HTMLDetailsElement[] = [];
addEventListener("beforeprint", () => {
  printing = true;
  closed = [...document.querySelectorAll<HTMLDetailsElement>("main details:not([open])")];
  for (const details of closed) details.open = true;
});
addEventListener("afterprint", () => {
  for (const details of closed) details.open = false;
  setTimeout(() => (printing = false)); // the events of the lines above come later
});

// Escape closes the explanation of a term, which opens by itself.
document.addEventListener("keydown", (event) => {
  const at = document.activeElement;
  if (event.key === "Escape" && at instanceof HTMLElement && at.matches(".rs-term")) at.blur();
});

follow(update);
update();
