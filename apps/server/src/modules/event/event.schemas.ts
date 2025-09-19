import { z } from 'zod'

export const CreateEventSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    description: z.string().optional(),
    startsAt: z.string(),
    endsAt: z.string(),
    location: z.string().optional(),
  })
})

export const UpdateEventSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    startsAt: z.string().optional(),
    endsAt: z.string().optional(),
    location: z.string().optional(),
  })
})
