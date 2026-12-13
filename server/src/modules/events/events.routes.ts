import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { addSeatsToEvent, book } from '../bookings/bookings.controller.js';
import { addSeatsSchema, bookTicketsSchema } from '../bookings/bookings.schemas.js';
import { create, getOne, list, remove, search, update } from './events.controller.js';
import { createEventSchema, searchEventsQuerySchema, updateEventSchema } from './events.schemas.js';

export const eventsRouter = Router();

eventsRouter.use(requireAuth);

eventsRouter.get('/search', validateQuery(searchEventsQuerySchema), search);
eventsRouter.get('/', list);
eventsRouter.get('/:id', getOne);
eventsRouter.post('/', requireAdmin, validateBody(createEventSchema), create);
eventsRouter.put('/:id', requireAdmin, validateBody(updateEventSchema), update);
eventsRouter.delete('/:id', requireAdmin, remove);
eventsRouter.post('/:id/book', validateBody(bookTicketsSchema), book);
eventsRouter.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), addSeatsToEvent);
