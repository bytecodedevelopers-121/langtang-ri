/** Lists are typed one item per line. */
export const toLines = (text: string): string[] => text.split("\n").map((line) => line.trim()).filter(Boolean);
export const fromLines = (items: string[]): string => items.join("\n");
