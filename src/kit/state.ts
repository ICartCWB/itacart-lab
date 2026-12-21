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

/** A choice that goes back to its first value leaves the address. */
export function write(name: string, choice: string | null): void {
  if (view.get(name) === choice) return;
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
