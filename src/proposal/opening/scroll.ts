/** The figure of the opening of Proposal at each step: the layers of the steps passed, or the map of the requirements, and what it shows in words. */
import "../../kit/boxes";
import { tell } from "../../kit/story";

const story = document.querySelector<HTMLElement>("[data-story]")!;
const figures = [...story.querySelectorAll<HTMLElement>("[data-figure]")];
const said = story.querySelector("#about-figure [data-said]")!;
const [map, stack] = ["map", "stack"].map((name) => story.querySelector(`[data-scene="${name}"]`)!) as [Element, Element];
const last = figures.length - 1;

tell(story, (step) => {
  figures.forEach((_, i) => story.classList.toggle(`s${i}`, i <= step));
  const mapped = step === 0 || step === last;
  for (const [scene, shown] of [[map, mapped], [stack, !mapped]] as const) {
    scene.classList.toggle("on", shown);
    scene.classList.toggle("off", !shown);
  }
  map.classList.toggle("filled", step === last);
  said.textContent = figures[step]!.textContent;
});
