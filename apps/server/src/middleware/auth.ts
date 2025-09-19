import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = auth.slice("Bearer ".length);
  try {
    const payload = verifyToken(token) as { uid: string; orgId?: string; isSuperAdmin?: boolean };
    (req as any).user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: "InvalidToken" });
  }
}

export function requireOrg(req: Request, res: Response, next: NextFunction) {
  const { orgId } = (req as any).user || {};
  if (!orgId) return res.status(400).json({ error: "MissingOrgContext" });
  next();
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  const { isSuperAdmin } = (req as any).user || {};
  if (!isSuperAdmin) return res.status(403).json({ error: "Forbidden" });
  next();
}
