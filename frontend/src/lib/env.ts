import "server-only";

export type AppEnv = "development" | "staging" | "production";

function required(name: string, value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local and set it.`);
  }
  return value;
}

function appEnv(value: string | undefined): AppEnv {
  return value === "production" || value === "staging" ? value : "development";
}

export const env = {
  SITE_URL: required("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, ""),
  API_URL: required("API_URL", process.env.API_URL).replace(/\/+$/, ""),
  APP_ENV: appEnv(process.env.NEXT_PUBLIC_APP_ENV),
  /** Optional: without it, admin edits appear when the cache expires instead of at once. */
  REVALIDATION_SECRET: process.env.REVALIDATION_SECRET?.trim() || undefined,
  OPEN_METEO_API_KEY: process.env.OPEN_METEO_API_KEY?.trim() || undefined,
};

export const isProduction = env.APP_ENV === "production";
