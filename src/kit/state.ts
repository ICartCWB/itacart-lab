/**
 * What the reader chose is in the address of the page: ?limit=8&open=stages. A link, a reload and the other language show the same view.
 * The pieces of a page that share a choice read and write it here, and follow each other.
 *
 * The HTML comes with the first view of each choice. The one of the address is applied when the scripts take over.
 */
import { useEffect, useState } from "preact/hooks";

const inBrowser = typeof window !== "undefined";
const followers = new Set<() => void>();
let view = new URLSearchParams(inBrowser ? location.search : "");

const tell = () => followers.forEach((follower) => follower());

if (inBrowser) {
  addEventListener("popstate", () => {
    view = new URLSearchParams(location.search);
    tell();
  });
}

export const read = (name: string): string | null => view.get(name);

let wroteAt = Number.NEGATIVE_INFINITY;
/** When the reader last changed a choice. The choices of a link are read, not written: a figure that moves with the reader stays still for them. */
export const writtenAt = (): number => wroteAt;

/** A choice that goes back to its first value leaves the address. */
export function write(name: string, choice: string | null): void {
  if (view.get(name) === choice) return;
  wroteAt = performance.now();
  if (choice === null) view.delete(name);
  else view.set(name, choice);
  const query = view.toString();
  try {
    history.replaceState(history.state, "", `${location.pathname}${query && `?${query}`}${location.hash}`);
  } catch {
    // Some browsers limit how often the address changes. The view is right all the same, and the next change writes the address.
  }
  tell();
}

export function follow(follower: () => void): () => void {
  followers.add(follower);
  return () => followers.delete(follower);
}

/** What is open on the page, by name: ?open=stages+scope. See fold.ts. */
export const OPEN = "open";
export const opened = () => new Set((read(OPEN) ?? "").split(" ").filter(Boolean));

/** What is not one of a few, such as a place on a map: the text of the address, for the page to read. */
export function useText(name: string): [string | null, (text: string | null) => void] {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setText(read(name));
    update();
    return follow(update);
  }, []);
  return [text, (next) => write(name, next)];
}

/** A whole number between two ends, such as the one of a slider. What is not one of them counts as no choice. */
export function useWhole(name: string, low: number, high: number, first: number): [number, (value: number) => void] {
  const [text, write] = useText(name);
  const read = text !== null && /^\d{1,6}$/.test(text) ? Number(text) : first;
  return [read >= low && read <= high ? read : first, (value) => write(value === first ? null : String(value))];
}

/** One option of a few. What the address says and the page does not have counts as no choice. */
export function useChoice<T extends string>(name: string, options: readonly T[], first: T): [T, (option: T) => void] {
  const [choice, setChoice] = useState<T>(first);
  useEffect(() => {
    const update = () => setChoice(options.find((option) => option === read(name)) ?? first);
    update();
    return follow(update);
  }, []);
  return [choice, (option) => write(name, option === first ? null : option)];
}
