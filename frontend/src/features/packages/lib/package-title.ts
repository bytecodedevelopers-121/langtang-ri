export const packageTitle = ({ name, days }: { name: string; days: number }) => `${name} – ${days} ${days === 1 ? "Day" : "Days"}`;
