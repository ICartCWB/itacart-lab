/** The vertices of the ring, one button each, in the order of the page. */
interface Props<T extends string> {
  label: string;
  vertices: readonly T[];
  chosen: T;
  choose: (vertex: T) => void;
}

export function VertexList<T extends string>({ label, vertices, chosen, choose }: Props<T>) {
  return (
    <ul class="ex-vp" aria-label={label}>
      {vertices.map((vertex) => (
        <li key={vertex}>
          <button type="button" aria-pressed={vertex === chosen} onClick={() => choose(vertex)}>
            {vertex}
          </button>
        </li>
      ))}
    </ul>
  );
}
