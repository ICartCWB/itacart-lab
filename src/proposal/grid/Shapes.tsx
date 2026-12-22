/** The same parallelogram over three places of one quadrant: its angle changes, and its area does not. */
import example from "../../generated/example/grid-shapes.json";
import { Choice, Claim, Facts, numberIn, Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const PLACES = ["italy", "china", "kamchatka"] as const;
type Place = (typeof PLACES)[number];

export default function Shapes({ lang }: { lang: Lang }) {
  const w = words(lang);
  const num = numberIn(lang);
  const [chosen, choose] = useChoice<Place>("place", PLACES, "italy");
  const names = { italy: w("Italian Peninsula", "Península Itálica"), china: w("East China Sea", "Mar da China Oriental"), kamchatka: w("Kamchatka Peninsula", "Península de Kamchatka") };
  const looks = {
    italy: w("Grid over the Italian Peninsula: parallelograms close to 45 degrees.", "A grade sobre a Península Itálica: paralelogramos perto de 45 graus."),
    china: w("Grid over the East China Sea: cells close to squares.", "A grade sobre o Mar da China Oriental: células perto de quadrados."),
    kamchatka: w("Grid over the Kamchatka Peninsula: cells strongly sheared.", "A grade sobre a Península de Kamchatka: células muito inclinadas."),
  };
  const place = example.places[chosen];
  return (
    <>
      <Choice class="il-seg" style="width:fit-content;max-width:100%;flex-wrap:wrap" label={w("Place", "Lugar")} options={PLACES.map((id) => ({ id, label: names[id] }))} chosen={chosen} choose={choose} />
      <figure class="il-figure" style="margin:0">
        <div class="pz-paper" style="--cols:3">
          {PLACES.map((id, i) => {
            const { height, land, grid, one, angle } = example.places[id];
            return (
              <figure key={id} data-on={id === chosen ? "" : undefined}>
                <svg class="pz-atlas" viewBox={`0 0 390 ${height}`} role="img" aria-label={looks[id]}>
                  <path class="land" d={land} />
                  <path class="one" d={one} />
                  <path class="grid" d={grid} />
                </svg>
                <figcaption>
                  ({"abc"[i]}) {names[id]} · {num(angle)}
                </figcaption>
              </figure>
            );
          })}
        </div>
        <figcaption class="il-note" style="margin-top:6px">
          <b>{w("The same parallelogram across one quadrant.", "O mesmo paralelogramo ao longo de um quadrante.")}</b>{" "}
          {w(
            `One line every ${example.spacing}; in orange, one hundred of the 10 km cells. After Silva, Dietzsch and Shiguemori (2025), Fig. 8, CC BY 4.0; grid from the library, land from Natural Earth (public domain).`,
            `Uma linha a cada ${example.spacing}; em laranja, cem das células de 10 km. Conforme Silva, Dietzsch e Shiguemori (2025), Fig. 8, CC BY 4.0; grade da biblioteca, terras do Natural Earth (domínio público).`,
          )}
        </figcaption>
      </figure>
      <Facts class="st-two">
        {[
          [w("10 km cell", "Célula de 10 km"), <code>{place.id}</code>],
          [w("Angle", "Ângulo"), num(place.angle)],
          [w("Area", "Área"), num(place.area)],
        ]}
      </Facts>
      <p style="margin:0">
        {w(
          "On the plane every cell of a level is the same parallelogram. On the ellipsoid its angle changes with latitude and longitude: close to 45° near the prime meridian and the equator, nearly square in the East China Sea, beyond 135° in Kamchatka.",
          "No plano, toda célula de um nível é o mesmo paralelogramo. No elipsoide, o seu ângulo muda com a latitude e a longitude: perto de 45° junto do meridiano de Greenwich e do equador, quase quadrado no Mar da China Oriental, além de 135° em Kamchatka.",
        )}
      </p>
      <Takeaway lang={lang}>
        {w(
          <>
            The grid does not remove angular distortion, as <Claim show={() => choose("china")}>the East China Sea</Claim> and <Claim show={() => choose("kamchatka")}>Kamchatka</Claim> show: it keeps the area and the parallelogram topology. Angles measured over
            the globe: Results › Grid properties.
          </>,
          <>
            A grade não remove a distorção angular, como mostram <Claim show={() => choose("china")}>o Mar da China Oriental</Claim> e <Claim show={() => choose("kamchatka")}>Kamchatka</Claim>: ela conserva a área e a topologia de paralelogramos. Ângulos medidos
            pelo globo: Resultados › Propriedades da grade.
          </>,
        )}
      </Takeaway>
    </>
  );
}
