const names = new Intl.DisplayNames("en", { type: "region" });

/** "Nepal" for "NP". */
export function countryName(code: string): string {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}
