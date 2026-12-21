/**
 * The numbers of the pages, by key. Each one comes from a table of the public package: datagen/numbers.csv says from which one, and none
 * is written in the code. A key that does not exist stops the build here; the types find it before that, in `npm test`.
 *
 * Only for the build. A script of the pages receives the few numbers it draws, and never imports this file: the list is long.
 */
import numbers from "../generated/numbers.json";

export type NumberKey = keyof typeof numbers;

/** The number as the public table writes it. */
export function n(key: NumberKey): string {
  const text = (numbers as Partial<Record<string, string>>)[key];
  if (text === undefined) throw new Error(`There is no number “${key}”. The ones that exist are in datagen/numbers.csv.`);
  return text;
}

/** The keys that start with these words: the rows that a table has. */
export const keysOf = (start: string): NumberKey[] => (Object.keys(numbers) as NumberKey[]).filter((key) => key.startsWith(start));

/** The two sides of “202 of 202”. */
export function outOf(text: string): [string, string] {
  const [part, whole, ...more] = text.split(" of ");
  if (part === undefined || whole === undefined || more.length) throw new Error(`“${text}” is not a number out of another`);
  return [part, whole];
}

/** What a sentence of the page says beyond its numbers. If the tables no longer say so, the build stops, and the sentence has to change. */
export function sure(fact: boolean, sentence: string): void {
  if (!fact) throw new Error(`The tables no longer say that ${sentence}`);
}
