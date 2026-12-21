/** Numbers and words in the two languages. Nothing is calculated here: a number is only written in another way. */
import type { Both, Lang } from "./pages";

/** The word of each language, side by side in the code: w("vertices", "vértices"). */
export const words =
  (lang: Lang) =>
  <T>(en: T, pt: T): T =>
    lang === "pt" ? pt : en;

/** 8,034 and 3.0% in English; 8.034 and 3,0% in Portuguese. */
export const num = (text: string, lang: Lang): string =>
  lang === "pt" ? text.replace(/[.,]/g, (mark) => (mark === "," ? "." : ",")).replaceAll(" of ", " de ").replaceAll(" to ", " a ") : text;

/** 6.21681e-05 as 0.0000621681, and 12309.1 as 12,309.1: the same digits, for who reads. */
export const plain = (text: string): string => {
  const [, sign, whole, part = "", power = "0"] = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(text) ?? [];
  if (whole === undefined) throw new Error(`“${text}” is not a plain number`);
  const digits = whole + part;
  const point = whole.length + Number(power);
  const before = point > 0 ? digits.slice(0, point).padEnd(point, "0") : "0";
  const after = point >= 0 ? digits.slice(point) : "0".repeat(-point) + digits;
  return `${sign}${before.replace(/\B(?=(\d{3})+$)/g, ",")}${after && `.${after}`}`;
};

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** 6.4e-09 as 6.4 × 10⁻⁹. */
export const powers = (text: string): string => {
  const [mantissa = "", power] = text.split("e");
  if (!Number(power)) return mantissa;
  return `${mantissa} × 10${String(Number(power)).replace(/\d/g, (digit) => RAISED[Number(digit)]!).replace("-", "⁻")}`;
};

/** What counts as one number in a sentence: a digest and a version stay as they are; any other follows the language. */
const NUMBERS = /\b[0-9a-f]{12,}\b|\d+(?:\.\d+){2,}|(?:(?<!\w)[-+])?\d+(?:,\d{3})*(?:\.\d+)?(?:e[-+]?\d+)?/g;
const FIXED = /^(?:[0-9a-f]{12,}|\d+(?:\.\d+){2,})$/;

/** The numbers of a sentence of a table, in their order. If the table no longer says it in these words, the build stops. */
export const numbersIn = (text: string, words: string): string[] => {
  if (text.replace(NUMBERS, "#") !== words) throw new Error(`“${text}” is no longer “${words}”`);
  return text.match(NUMBERS) ?? [];
};

/**
 * A sentence of a table, in the two languages: both("436 of 436 items", "# of # items", "# de # itens"). The numbers are always those of the
 * table, in the same order; “#2” asks for the second one.
 */
export const both = (text: string, words: string, others: string): Both => {
  const numbers = numbersIn(text, words);
  let next = 0;
  const pt = others.replace(/#(\d?)/g, (_, at: string) => {
    const number = numbers[at ? Number(at) - 1 : next++];
    if (number === undefined) throw new Error(`“${others}” has more numbers than “${text}”`);
    return FIXED.test(number) ? number : num(number, "pt");
  });
  return { en: text, pt };
};

/** The value of a number, only to place its mark in a drawing. */
export const value = (text: string): number => {
  const read = Number(text.replace(/[,%+]/g, "").replace("−", "-"));
  if (Number.isNaN(read)) throw new Error(`“${text}” is not a number`);
  return read;
};
