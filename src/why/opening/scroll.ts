/** The figure of the opening of Why at each step: the state of the step, the requirements of the steps passed, and what it shows in words. */
import "../../kit/boxes";
import { tell } from "../../kit/story";

const story = document.querySelector<HTMLElement>("[data-story]")!;
const figures = [...story.querySelectorAll<HTMLElement>("[data-figure]")];
const said = story.querySelector("#about-figure [data-said]")!;

tell(story, (step) => {
  figures.forEach((_, i) => story.classList.toggle(`s${i}`, i <= step));
  said.textContent = figures[step]!.textContent;
});
