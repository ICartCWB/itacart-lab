/**
 * Below 1081 px the figure stays under the header while its controls pass below it. The sheet needs its height, to leave room for them in a
 * low window and to keep out of its way the button that gets the focus: see --figure in site.css.
 */
for (const stage of document.querySelectorAll<HTMLElement>(".il-stage")) {
  const figure = stage.querySelector<HTMLElement>(":scope > .vis");
  if (figure) new ResizeObserver(() => stage.style.setProperty("--figure", `${figure.offsetHeight}px`)).observe(figure);
}
