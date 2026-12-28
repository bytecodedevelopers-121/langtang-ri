// Prisma `Decimal` fields serialize over the API as numeric strings, not JS
// numbers, so coerce when reading.
export function toNumber(value: number | string | null | undefined): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isNaN(n) ? undefined : n;
}
