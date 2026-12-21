/**
 * The buttons that copy a citation, a digest or an address. data-copy is the id of the element with the text. Where the browser does not let
 * a page copy, the text is left selected, for the reader to copy it.
 */
let last: HTMLButtonElement | undefined;

// Who listens to the page hears that the text was copied.
const said = document.createElement("div");
said.className = "il-sr";
said.setAttribute("role", "status");
document.body.append(said);

function mark(button: HTMLButtonElement, copied: boolean) {
  const { before, after, what } = button.dataset;
  const word = (copied ? after : before)!;
  button.setAttribute("aria-pressed", String(copied));
  button.setAttribute("aria-label", `${word} ${what}`);
  button.textContent = word;
}

document.addEventListener("click", async (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("button[data-copy]") : null;
  const source = button && document.getElementById(button.dataset.copy!);
  if (!source) return;
  try {
    await navigator.clipboard.writeText(source.textContent!);
  } catch {
    getSelection()?.selectAllChildren(source);
    return;
  }
  if (last) mark(last, false);
  mark(button, true);
  last = button;
  said.textContent = button.getAttribute("aria-label");
});
