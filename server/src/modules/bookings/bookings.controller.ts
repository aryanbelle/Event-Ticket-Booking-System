import type { Request, RequestHandler } from 'express';
import { AppError } from '../../utils/AppError.js';
import type { AddSeatsInput, BookTicketsInput } from './bookings.schemas.js';
import {
  addSeats,
  bookTickets,
  cancelBooking,
  getBookingStats,
  listMyBookings,
} from './bookings.service.js';

const getUserId = (req: Request): string => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
  }

  return req.user.id;
};

export const book: RequestHandler<{ id: string }, unknown, BookTicketsInput> = async (req, res) => {
  const booking = await bookTickets(req.params.id, getUserId(req), req.body);
  res.status(201).json({ booking });
};

export const addSeatsToEvent: RequestHandler<{ id: string }, unknown, AddSeatsInput> = async (
  req,
  res,
) => {
  const event = await addSeats(req.params.id, req.body);
  res.status(200).json({ event });
};

export const listMine: RequestHandler = async (req, res) => {
  const bookings = await listMyBookings(getUserId(req));
  res.status(200).json({ bookings });
};

export const stats: RequestHandler = async (_req, res) => {
  const bookingStats = await getBookingStats();
  res.status(200).json({ stats: bookingStats });
};

export const cancel: RequestHandler<{ id: string }> = async (req, res) => {
  const booking = await cancelBooking(req.params.id, getUserId(req));
  res.status(200).json({ booking });
};
