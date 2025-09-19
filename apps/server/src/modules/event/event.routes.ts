import { Router } from 'express'
import { requireAuth, requireOrg } from '../../middleware/auth'
import { validate } from '../../utils/validator'
import { CreateEventSchema, UpdateEventSchema } from './event.schemas'
import { listEvents, getEvent, createEvent, updateEvent, deleteEvent } from './event.controller'

export const eventRouter = Router()

eventRouter.use(requireAuth, requireOrg)

eventRouter.get('/', listEvents)
eventRouter.get('/:id', getEvent)
eventRouter.post('/', validate(CreateEventSchema), createEvent)
eventRouter.patch('/:id', validate(UpdateEventSchema), updateEvent)
eventRouter.delete('/:id', deleteEvent)
