/** What the sentences on the sources say about the frozen sets. */
import sets from "../generated/sets.json";

/** The first and the last digits of the manifest of a set. The Data and citation page has it whole. */
export const manifest = (name: string): string => {
  const found = sets.sets.find(({ set }) => set === name);
  if (!found) throw new Error(`There is no set “${name}”`);
  return `${found.manifest_sha256.slice(0, 8)}…${found.manifest_sha256.slice(-4)}`;
};
