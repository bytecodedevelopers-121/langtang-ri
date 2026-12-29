export interface LabelledLine {
  label: string;
  text: string;
}

/** Reads a list written one per line as "name: text". A line without a name, in a draft, keeps its text. */
export function parseLabelledLines(value: string): LabelledLine[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(":");
      return colon > 0 ? { label: line.slice(0, colon).trim(), text: line.slice(colon + 1).trim() } : { label: "", text: line };
    });
}
