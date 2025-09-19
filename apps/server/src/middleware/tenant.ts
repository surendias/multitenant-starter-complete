import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";

export function resolveTenant(req: Request, _res: Response, next: NextFunction) {
  if (env.TENANT_STRATEGY === "header") {
    const orgId = (req.headers["x-org-id"] as string) || undefined;
    (req as any).orgId = orgId;
    return next();
  }
  const host = req.headers.host ?? "";
  const base = env.BASE_DOMAIN;
  if (host.endsWith(base)) {
    const sub = host.replace(`.${base}`, "");
    (req as any).orgSlug = sub === base ? undefined : sub;
  }
  next();
}
