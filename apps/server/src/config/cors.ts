import cors from "cors";
import { env } from "./env";

export const corsMiddleware = cors({
  origin: env.CORS_ORIGIN.split(",").map(s => s.trim()),
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "X-Org-Id"],
});
