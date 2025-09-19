import { Request, Response } from 'express'
import { prisma } from '../../prisma'

export async function listEvents(req: Request, res: Response) {
  const { orgId } = (req as any).user
  const events = await prisma.event.findMany({
    where: { organizationId: orgId },
    orderBy: { startsAt: 'asc' },
  })
  res.json(events)
}

export async function getEvent(req: Request, res: Response) {
  const { orgId } = (req as any).user
  const { id } = req.params
  const evt = await prisma.event.findFirst({ where: { id, organizationId: orgId } })
  if (!evt) return res.status(404).json({ error: 'NotFound' })
  res.json(evt)
}

export async function createEvent(req: Request, res: Response) {
  const { orgId, uid } = (req as any).user
  const { name, description, startsAt, endsAt, location } = req.body
  const evt = await prisma.event.create({
    data: {
      name,
      description,
      startsAt: new Date(startsAt),
      endsAt: new Date(endsAt),
      location,
      organizationId: orgId!,
      createdById: uid,
    }
  })
  res.status(201).json(evt)
}

export async function updateEvent(req: Request, res: Response) {
  const { orgId } = (req as any).user
  const { id } = req.params
  const data = req.body
  const evt = await prisma.event.update({
    where: { id },
    data: {
      ...data,
      ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}),
      ...(data.endsAt ? { endsAt: new Date(data.endsAt) } : {}),
    }
  })
  if (evt.organizationId !== orgId) return res.status(403).json({ error: 'Forbidden' })
  res.json(evt)
}

export async function deleteEvent(req: Request, res: Response) {
  const { orgId } = (req as any).user
  const { id } = req.params
  const evt = await prisma.event.findUnique({ where: { id } })
  if (!evt || evt.organizationId !== orgId) return res.status(404).json({ error: 'NotFound' })
  await prisma.event.delete({ where: { id } })
  res.status(204).send()
}
