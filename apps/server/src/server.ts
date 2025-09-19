import express from "express";
import morgan from "morgan";
import { corsMiddleware } from "./config/cors";
import { helmetMiddleware, rateLimiter } from "./config/security";
import { errorHandler } from "./middleware/errorHandler";
import { authRouter } from "./modules/auth/auth.routes";
import { userRouter } from "./modules/user/user.routes";
import { orgRouter } from "./modules/org/org.routes";
import { healthRouter } from "./modules/health/health.routes";
import { eventRouter } from "./modules/event/event.routes";
import { resolveTenant } from "./middleware/tenant";

export function buildServer() {
  const app = express();
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(corsMiddleware);
  app.use(helmetMiddleware);
  app.use(rateLimiter);
  app.use(resolveTenant);

  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", userRouter);
  app.use("/api/orgs", orgRouter);
  app.use("/api/events", eventRouter);

  app.use(errorHandler);
  return app;
}
