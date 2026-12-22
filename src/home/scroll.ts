/** The figure of the home at each step: the map and the panel of the step, and what the figure shows in words. */
import "../kit/boxes";
import { tell } from "../kit/story";

const story = document.querySelector<HTMLElement>("[data-story]")!;
const figures = [...story.querySelectorAll<HTMLElement>("[data-figure]")];
const said = story.querySelector("#about-figure [data-said]")!;

tell(story, (step) => {
  figures.forEach((_, i) => story.classList.toggle(`s${i}`, i <= step));
  said.textContent = figures[step]!.textContent;
});
