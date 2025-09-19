import { Request, Response } from "express";
import { prisma } from "../../prisma";

export async function listOrgs(_req: Request, res: Response) {
  const orgs = await prisma.organization.findMany({ orderBy: { createdAt: "desc" } });
  res.json(orgs);
}

export async function createOrg(req: Request, res: Response) {
  const { name } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const org = await prisma.organization.create({ data: { name, slug } });
  res.status(201).json(org);
}
