import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { validateBody, validateQuery } from '../../middleware/validate';
import { create, list, remove, search, update } from './events.controller';
import { createEventSchema, searchEventsQuerySchema, updateEventSchema } from './events.schemas';

export const eventsRouter = Router();

eventsRouter.use(requireAuth);

eventsRouter.get('/search', validateQuery(searchEventsQuerySchema), search);
eventsRouter.get('/', list);
eventsRouter.post('/', requireAdmin, validateBody(createEventSchema), create);
eventsRouter.put('/:id', requireAdmin, validateBody(updateEventSchema), update);
eventsRouter.delete('/:id', requireAdmin, remove);
