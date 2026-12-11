import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { cancel, listMine } from './bookings.controller';

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);

bookingsRouter.get('/me', listMine);
bookingsRouter.post('/:id/cancel', cancel);
