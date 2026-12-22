/**
 * The figure of the home: the Central Park Zoo drawn to scale over the cells of the grid, and beside it, one panel for each step, from the seven
 * coordinates to the bytes on the ledger. Every value comes from the build (datagen/example/home.py), computed with itacart.
 *
 * The figure that stays on the screen has every panel, and the story shows the one of its step. On paper and without scripts each step has a figure
 * of its own, which is still: with at, the figure has only the panel of that step, without the buttons of the vertices, and the classes of the step
 * around it draw the map as the story does.
 */
import type { ComponentChildren } from "preact";
import drawing from "../generated/example/home-drawing.json";
import values from "../generated/example/home-values.json";
import { Icon } from "../kit/Icon";
import { num, words } from "../site/format";
import type { Lang } from "../site/pages";

const NAMES = Object.keys(values.vertices) as (keyof typeof values.vertices)[];
/** The place of each vertex on the map, as a share of its side, for its button and for its box. */
const percent = (unit: number) => `${((unit / 560) * 100).toFixed(2)}%`;
/** The icon of each row of the ladder: the parallelogram of the cell, smaller at each level. */
const ICONS = [
  "M 4.4 0.5 L 38.4 0.5 L 31.6 17.5 L -2.4 17.5 Z",
  "M 6.1 1.6 L 35.7 1.6 L 29.8 16.4 L 0.2 16.4 Z",
  "M 7.9 2.7 L 33.1 2.7 L 28.1 15.3 L 2.9 15.3 Z",
  "M 9.7 3.8 L 30.5 3.8 L 26.3 14.2 L 5.5 14.2 Z",
  "M 11.5 4.9 L 27.9 4.9 L 24.6 13.1 L 8.2 13.1 Z",
  "M 13.2 6.0 L 25.2 6.0 L 22.8 12.0 L 10.8 12.0 Z",
  "M 15.0 7.1 L 22.6 7.1 L 21.1 10.9 L 13.5 10.9 Z",
];
/** The colors of the three parts of the blob, as in the key. */
const PARTS = { header: ["h", "#2c3c58"], structure: ["r", "#3a4a33"], vertices: ["v", "#105e55"] } as const;
/** The other spelling of the ring in the panel of the canonical form starts at this vertex. */
const OTHER_START = "V5";

/** The place of the box of a vertex: under it, and inside the map. */
export function boxPlace(name: keyof typeof values.vertices) {
  const [x, y] = drawing.vertices[NAMES.indexOf(name)]! as [number, number];
  const left = Math.min(Math.max((x / 560) * 100, 24), 76);
  return `left:${left.toFixed(2).replace(/\.?0+$/, "")}%;top:${Math.min((y / 560) * 100, 70).toFixed(2).replace(/\.?0+$/, "")}%`;
}

/** What a vertex says in its box: its name, the level of its cell, its coordinates and its identifier. */
export function vertexText(name: keyof typeof values.vertices, lang: Lang) {
  const w = words(lang);
  const { longitude, latitude, cell } = values.vertices[name];
  return { title: w(`${name} · level 13 (1 cm²)`, `${name} · nível 13 (1 cm²)`), where: `lon ${num(longitude, lang)} · lat ${num(latitude, lang)}`, cell };
}

/** A small box that kit/boxes.ts opens and closes: hidden until its button opens it. */
export function Box({ lang, id, class: other, style, children }: { lang: Lang; id: string; class?: string; style?: string; children?: ComponentChildren }) {
  return (
    <div class={other ? `il-pop ${other}` : "il-pop"} role="status" id={id} style={style} hidden>
      <button class="x" type="button" aria-label={words(lang)("Close", "Fechar")}>
        <Icon name="close" />
      </button>
      {children}
    </div>
  );
}

export function Figure({ lang, at }: { lang: Lang; at?: number }) {
  const w = words(lang);
  const still = at !== undefined;
  const shows = (k: number) => !still || k === at;
  const panel = (kind: "pan" | "sc", k: number) => `zs-${kind} zs-p${k}`;
  const [v1x, v1y] = drawing.vertices[0]!;
  const blob = values.blob;
  const bytes = (Object.keys(PARTS) as (keyof typeof PARTS)[]).flatMap((part) => blob.parts[part].split(" ").map((byte) => [byte, PARTS[part][0]] as const));
  const order = values.canonical;
  const written = (start: string) => [...NAMES.slice(NAMES.indexOf(start as (typeof NAMES)[number])), ...NAMES.slice(0, NAMES.indexOf(start as (typeof NAMES)[number]))];
  const ticks = values.sides.map((_, i) => 4 + (i * 92) / 12);
  return (
    <div class="il-story-vis zs-vis">
      <div class="zs-map">
        <svg class="zs-svg" viewBox="0 0 560 560" aria-hidden="true">
          <g class="zs-lat">
            {drawing.lattice.map((d) => (
              <path d={d} />
            ))}
          </g>
          <path class="zs-fill" d={drawing.outline} />
          <path class="zs-draw" pathLength={1} d={drawing.outline} />
          <path class="zs-poly" d={drawing.outline} />
          <g class="zs-cell">
            {drawing.cells.map((d) => (
              <path d={d} />
            ))}
          </g>
          <g class="zs-dot">
            {drawing.vertices.map(([x, y]) => (
              <circle cx={x!.toFixed(1)} cy={y!.toFixed(1)} r="6" />
            ))}
          </g>
          <circle class="zs-v1" cx={v1x!.toFixed(1)} cy={v1y!.toFixed(1)} r="26" />
          <text class="zs-name zs-txt" x="257" y="258" text-anchor="middle">
            Central Park Zoo
          </text>
          <g class="zs-scale zs-txt">
            <path d={`M28 530 h${drawing.scale.length.toFixed(1)}`} />
            <path d={`M28 525 v10 M${(28 + drawing.scale.length).toFixed(1)} 525 v10`} />
            <text x="28" y="520">
              {drawing.scale.text}
            </text>
          </g>
        </svg>
        {!still &&
          NAMES.map((name, i) => {
            const [x, y] = drawing.vertices[i]!;
            return (
              <button class="il-hs zs-hs" type="button" style={`left:${percent(x!)};top:${percent(y!)}`} aria-label={w(`Vertex ${name.slice(1)}`, `Vértice ${name.slice(1)}`)} aria-expanded="false" data-box={`vertex-${i + 1}`}>
                {name.slice(1)}
              </button>
            );
          })}
        {!still &&
          NAMES.map((name, i) => {
            const { title, where, cell } = vertexText(name, lang);
            return (
              <Box lang={lang} id={`vertex-${i + 1}`} class="il-hs-pop" style={boxPlace(name)}>
                <b>{title}</b>
                <br />
                {where}
                <br />
                <code>{cell}</code>
              </Box>
            );
          })}
      </div>
      {shows(1) && (
        <div class={panel("pan", 1)} aria-hidden="true">
          <p class="zs-cap">{w("Longitude, latitude (degrees)", "Longitude; latitude (graus)")}</p>
          <ul class="zs-coords">
            {NAMES.map((name) => (
              <li>
                <b>{name}</b> {num(values.vertices[name].longitude, lang)}
                {w(", ", "; ")}
                {num(values.vertices[name].latitude, lang)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {shows(2) && (
        <div class={panel("pan", 2)} aria-hidden="true">
          <p class="zs-cap">{w("Three texts of the same polygon · keccak256", "Três textos do mesmo polígono · keccak256")}</p>
          <div class="zs-spell">
            {values.spellings.map(({ start, spaces, text, short }) => (
              <div>
                <span class="l">
                  {w("start", "início")} {start}
                  {spaces && w(" · with spaces", " · com espaços")}
                </span>
                <code>{text}…</code>
                <span class="h">{short}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {shows(3) && (
        <div class={panel("pan", 3)} aria-hidden="true">
          <p class="zs-cap">{w("Levels of the grid", "Níveis da grade")}</p>
          <div class="zs-levels">
            <div class="bar" />
            {ticks.map((left, i) => (
              <i class={i + 1 === values.lattice.level ? "here" : ""} style={`left:${left.toFixed(2)}%`} />
            ))}
            {values.sides.map((side, i) => i % 2 === 0 && <span style={`left:${ticks[i]!.toFixed(2)}%`}>{side}</span>)}
          </div>
          <p class="zs-here">{w(`On the map: level ${values.lattice.level}, cells ${values.lattice.side} wide`, `No mapa: nível ${values.lattice.level}, células de ${num(values.lattice.side, lang)}`)}</p>
        </div>
      )}
      {shows(4) && (
        <div class={panel("sc", 4)} aria-hidden="true">
          <p class="zs-cap">{w("V1, level by level", "V1, nível a nível")}</p>
          <ul class="zs-ladder">
            {values.ladder.map(({ level, side, code }, i) => (
              <li class={i === values.ladder.length - 1 ? `zs-d${i} last` : `zs-d${i}`}>
                <svg viewBox="0 0 36 18" aria-hidden="true">
                  <path d={ICONS[i]} />
                </svg>
                <span>{num(side, lang)}</span>
                <b data-code="">{code.slice(1)}</b>
                <span class="lv">{w(`level ${level}`, `nível ${level}`)}</span>
              </li>
            ))}
          </ul>
          <p class="zs-id13">
            {values.ladderCell.above}
            <b>{values.ladderCell.added}</b>
          </p>
        </div>
      )}
      {shows(5) && (
        <div class={panel("sc", 5)} aria-hidden="true">
          <p class="zs-cap">{w(`Shared by all seven · levels 1–${values.common}`, `Comum aos sete · níveis 1–${values.common}`)}</p>
          <p class="zs-shared">{values.shared}</p>
          <p class="zs-cap">{w(`Different · levels ${values.common + 1}–13`, `Diferentes · níveis ${values.common + 1}–13`)}</p>
          <ul class="zs-ids">
            {NAMES.map((name, i) => (
              <li class={`zs-d${i}`}>
                <b>{name}</b> <span data-code="">{values.endings[name].map((code) => code.slice(1)).join(" ")}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {shows(6) && (
        <div class={panel("sc", 6)} aria-hidden="true">
          {[NAMES[0]!, OTHER_START].map((start) => (
            <>
              <p class="zs-cap">{start === NAMES[0] ? w(`As written · starts at ${start}`, `Como escrito · começa em ${start}`) : w(`Another spelling · starts at ${start}`, `Outra grafia · começa em ${start}`)}</p>
              <div class="zs-row">
                {written(start).map((name, i) => (
                  <span class={name === order[0] ? "zs-chip first" : "zs-chip"} style={`--i:${i};--c:${order.indexOf(name)}`}>
                    {name}
                  </span>
                ))}
              </div>
            </>
          ))}
          <p class="zs-same">{w(`Same order, same bytes, same hash: starts at ${order[0]}`, `Mesma ordem, mesmos bytes, mesmo hash: começa em ${order[0]}`)}</p>
        </div>
      )}
      {shows(7) && (
        <div class={panel("sc", 7)} aria-hidden="true">
          <p class="zs-cap">GeometryBlob · {blob.bytes} bytes</p>
          <ul class="zs-bytes">
            {bytes.map(([byte, kind], i) => (
              <li class={`${kind} zs-d${Math.floor(i / 7)}`}>{byte}</li>
            ))}
          </ul>
          <p class="zs-key">
            {(
              [
                ["header", w("Header", "Cabeçalho")],
                ["structure", w("Ring", "Anel")],
                ["vertices", w("Vertices", "Vértices")],
              ] as const
            ).map(([part, name]) => (
              <span>
                <i style={`background:${PARTS[part][1]}`} />
                {name} {blob.sizes[part]}
              </span>
            ))}
          </p>
        </div>
      )}
      {shows(8) && (
        <div class={panel("sc", 8)} aria-hidden="true">
          <p class="zs-cap">{w("On the ledger", "Na rede imutável")}</p>
          <div class="zs-chain">
            {[0, 1, 2].map(() => (
              <>
                <span class="zs-blk">{w("block", "bloco")}</span>
                <span class="zs-link" />
              </>
            ))}
            {/* The name breaks after "Geometry" where the block is narrower than it: in the frame it went out of the block. */}
            <span class="zs-blk new">
              Geometry
              <wbr />
              Blob
              <br />
              {blob.bytes} B
            </span>
          </div>
          <p class="zs-hash">
            keccak256 <b>{blob.short}</b>
            <br />
            {w("record ID = keccak256(hash, type, subtype)", "ID do registro = keccak256(hash, tipo, subtipo)")}
          </p>
        </div>
      )}
    </div>
  );
}
