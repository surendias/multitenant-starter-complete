import { Request, Response } from "express";
import { prisma } from "../../prisma";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signAccessToken } from "../../utils/jwt";

export async function signup(req: Request, res: Response) {
  const { email, username, password, organizationName } = req.body;
  const slug = organizationName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const passwordHash = await hashPassword(password);

  const org = await prisma.organization.create({
    data: { name: organizationName, slug }
  });
  const user = await prisma.user.create({
    data: { email, username, passwordHash }
  });
  await prisma.membership.create({
    data: { userId: user.id, organizationId: org.id, role: "ORG_ADMIN" }
  });

  const token = signAccessToken({ uid: user.id, orgId: org.id, isSuperAdmin: user.isSuperAdmin });
  res.json({ token, user: { id: user.id, email: user.email, username: user.username }, org });
}

export async function login(req: Request, res: Response) {
  const { usernameOrEmail, password, orgId } = req.body as { usernameOrEmail: string; password: string; orgId?: string };
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: usernameOrEmail }, { username: usernameOrEmail }] }
  });
  if (!user) return res.status(401).json({ error: "InvalidCredentials" });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "InvalidCredentials" });

  let resolvedOrgId = orgId;
  if (!resolvedOrgId) {
    const m = await prisma.membership.findFirst({ where: { userId: user.id } });
    resolvedOrgId = m?.organizationId;
  }

  const token = signAccessToken({ uid: user.id, orgId: resolvedOrgId, isSuperAdmin: user.isSuperAdmin });
  res.json({ token, user: { id: user.id, email: user.email, username: user.username }, orgId: resolvedOrgId });
}
