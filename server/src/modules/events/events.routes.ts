import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { validateBody, validateQuery } from '../../middleware/validate';
import { addSeatsToEvent, book } from '../bookings/bookings.controller';
import { addSeatsSchema, bookTicketsSchema } from '../bookings/bookings.schemas';
import { create, getOne, list, remove, search, update } from './events.controller';
import { createEventSchema, searchEventsQuerySchema, updateEventSchema } from './events.schemas';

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
