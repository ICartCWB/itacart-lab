import { value } from "../../site/format";

/** A number of square meters as an area to read: whole km² from 100 km² on, with one decimal from 1 km² on, and as the table has it below that. */
export const area = (text: string): string => {
  const size = Math.abs(value(text));
  const sign = value(text) < 0 ? "−" : text.startsWith("+") ? "+" : "";
  if (size >= 1e8) return `${sign}${(size / 1e6).toLocaleString("en-US", { maximumFractionDigits: 0 })} km²`;
  if (size >= 1e6) return `${sign}${(size / 1e6).toFixed(1)} km²`;
  return `${text.replace("-", "−")} m²`;
};
