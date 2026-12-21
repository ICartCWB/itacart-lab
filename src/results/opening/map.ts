/** The map of the requirements at each step: the evidence of the step lights up, and that of the steps before stays. */
import "../../kit/boxes";
import { tell } from "../../kit/story";

const story = document.querySelector<HTMLElement>("[data-story]")!;
const stage = story.querySelector<HTMLElement>(".il-story-stage")!;
const charts = [...stage.querySelectorAll<HTMLElement>("[data-at]")];
const requirements = [...stage.querySelectorAll<HTMLElement>("[data-number]")];
const figures = [...story.querySelectorAll<HTMLElement>("[data-figure]")];

tell(story, (step) => {
  for (const chart of charts) chart.hidden = Number(chart.dataset.at) !== step;
  for (const element of requirements) {
    const number = Number(element.dataset.number);
    element.classList.toggle("cur", number === step);
    if (element.matches(".evd")) element.classList.toggle("got", number <= step);
  }
  stage.querySelector(".rs-ev")!.classList.toggle("idle", step === 0);
  stage.querySelector(".ext")!.classList.toggle("on", step === figures.length - 1);
  stage.querySelector("#about-figure [data-said]")!.textContent = figures[step]!.textContent;
});
