/**
 * The small boxes of a page that has no islands. A button with data-box opens the box with that id, one at a time, and the button closes it
 * too. Escape and the cross close the open one, and the button gets the focus back. With data-fill, the box shows the words of another element
 * of the page, which is where they are on paper. In an island, the same is done by usePopup.
 */
const buttons = [...document.querySelectorAll<HTMLButtonElement>("button[data-box]")];
let opener: HTMLButtonElement | undefined;

const boxOf = (button: HTMLButtonElement) => document.getElementById(button.dataset.box!)!;

function open(button: HTMLButtonElement | undefined) {
  for (const box of new Set(buttons.map(boxOf))) box.hidden = true;
  for (const other of buttons) other.setAttribute("aria-expanded", String(other === button));
  opener = button;
  if (!button) return;
  const box = boxOf(button);
  const from = button.dataset.fill && document.getElementById(button.dataset.fill);
  if (from) box.querySelector("[data-said]")!.replaceChildren(...from.cloneNode(true).childNodes);
  box.hidden = false;
}

function close() {
  const from = opener;
  open(undefined);
  from?.focus({ preventScroll: true });
}

for (const button of buttons) button.addEventListener("click", () => open(button === opener ? undefined : button));
document.addEventListener("click", (event) => {
  if (opener && event.target instanceof Element && event.target.closest(".il-pop .x")) close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && opener) close();
});

export {}; // a module, so that its names are its own
