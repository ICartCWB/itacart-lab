/** What the figures of Why share. */
import type { ComponentChildren } from "preact";

/** The marks of a drawing and their names, on the color of the drawing. */
export const Marks = ({ children }: { children: readonly (readonly [look: string, name: ComponentChildren])[] }) => (
  <ul class="ex-keyrow">
    {children.map(([look, name]) => (
      <li key={look}>
        <i class={look} />
        {name}
      </li>
    ))}
  </ul>
);
