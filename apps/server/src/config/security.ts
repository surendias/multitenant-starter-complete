import helmet from "helmet";
import rateLimit from "express-rate-limit";

export const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
});

export const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
});
