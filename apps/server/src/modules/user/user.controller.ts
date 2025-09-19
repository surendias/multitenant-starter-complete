import { Request, Response } from "express";
import { prisma } from "../../prisma";

export async function me(req: Request, res: Response) {
  const { uid } = (req as any).user;
  const user = await prisma.user.findUnique({ where: { id: uid }, select: { id: true, email: true, username: true, isSuperAdmin: true } });
  res.json(user);
}

export async function listOrgUsers(req: Request, res: Response) {
  const { orgId } = (req as any).user;
  const members = await prisma.membership.findMany({ where: { organizationId: orgId }, include: { user: true } });
  res.json(members.map(m => ({ id: m.user.id, email: m.user.email, username: m.user.username, role: m.role })));
}
