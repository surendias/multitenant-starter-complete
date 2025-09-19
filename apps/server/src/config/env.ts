import "dotenv/config";

function required(name: string, fallback?: string) {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: parseInt(process.env.PORT ?? "4000", 10),
  DATABASE_URL: required("DATABASE_URL"),
  JWT_SECRET: required("JWT_SECRET"),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  TENANT_STRATEGY: (process.env.TENANT_STRATEGY ?? "header") as "header" | "subdomain",
  BASE_DOMAIN: process.env.BASE_DOMAIN ?? "localhost.local",
};
