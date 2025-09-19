import jwt from "jsonwebtoken";
import { env } from "../config/env";

type JwtPayload = { uid: string; orgId?: string; isSuperAdmin?: boolean };

export function signAccessToken(payload: JwtPayload, expiresIn = "30m") {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn });
}

export function verifyToken<T = JwtPayload>(token: string): T {
  return jwt.verify(token, env.JWT_SECRET) as T;
}
