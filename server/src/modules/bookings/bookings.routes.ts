import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { cancel, listMine, stats } from './bookings.controller';

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);

bookingsRouter.get('/me', listMine);
bookingsRouter.get('/stats', requireAdmin, stats);
bookingsRouter.post('/:id/cancel', cancel);
