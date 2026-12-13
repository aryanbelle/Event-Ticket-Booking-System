import { Types, isValidObjectId } from 'mongoose';
import { Booking } from '../../models/Booking.js';
import type { BookingDocument, BookingStatus } from '../../models/Booking.js';
import { Event } from '../../models/Event.js';
import type { EventDocument } from '../../models/Event.js';
import { AppError } from '../../utils/AppError.js';
import { toEventResponse } from '../events/events.service.js';
import type { EventResponse } from '../events/events.service.js';
import type { AddSeatsInput, BookTicketsInput } from './bookings.schemas.js';

export interface BookingResponse {
  id: string;
  event: EventResponse | null;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}

export interface BookingStats {
  confirmedBookings: number;
  ticketsSold: number;
}

const EVENT_NOT_FOUND_MESSAGE = 'Event not found';
const EVENT_ALREADY_STARTED_MESSAGE = 'This event has already started';
const NOT_ENOUGH_SEATS_MESSAGE = 'Not enough seats available';
const BOOKING_NOT_FOUND_MESSAGE = 'Booking not found';
const BOOKING_ALREADY_CANCELLED_MESSAGE = 'This booking has already been cancelled';
const CANCEL_FORBIDDEN_MESSAGE = 'You can only cancel your own booking';

const eventNotFound = (): AppError => new AppError(404, 'EVENT_NOT_FOUND', EVENT_NOT_FOUND_MESSAGE);

const eventAlreadyStarted = (): AppError =>
  new AppError(409, 'EVENT_ALREADY_STARTED', EVENT_ALREADY_STARTED_MESSAGE);

const notEnoughSeats = (): AppError =>
  new AppError(409, 'NOT_ENOUGH_SEATS', NOT_ENOUGH_SEATS_MESSAGE);

const bookingNotFound = (): AppError =>
  new AppError(404, 'BOOKING_NOT_FOUND', BOOKING_NOT_FOUND_MESSAGE);

const bookingAlreadyCancelled = (): AppError =>
  new AppError(409, 'BOOKING_ALREADY_CANCELLED', BOOKING_ALREADY_CANCELLED_MESSAGE);

const cancelForbidden = (): AppError => new AppError(403, 'FORBIDDEN', CANCEL_FORBIDDEN_MESSAGE);

const toBookingResponse = (
  booking: BookingDocument,
  event: EventDocument | null,
): BookingResponse => ({
  id: String(booking._id),
  event: event ? toEventResponse(event) : null,
  tickets: booking.tickets,
  totalPrice: booking.totalPrice,
  status: booking.status,
  bookedAt: booking.bookedAt.toISOString(),
  cancelledAt: booking.cancelledAt ? booking.cancelledAt.toISOString() : null,
});

const ensureValidEventId = (eventId: string): void => {
  if (!isValidObjectId(eventId)) {
    throw new AppError(400, 'INVALID_EVENT_ID', 'Invalid event id');
  }
};

const ensureValidBookingId = (bookingId: string): void => {
  if (!isValidObjectId(bookingId)) {
    throw new AppError(400, 'INVALID_BOOKING_ID', 'Invalid booking id');
  }
};

const ensureValidUserId = (userId: string): void => {
  if (!isValidObjectId(userId)) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
};

export const bookTickets = async (
  eventId: string,
  userId: string,
  input: BookTicketsInput,
): Promise<BookingResponse> => {
  ensureValidEventId(eventId);
  ensureValidUserId(userId);

  const now = new Date();
  const event = await Event.findById(eventId).exec();

  if (!event) {
    throw eventNotFound();
  }

  if (event.startsAt <= now) {
    throw eventAlreadyStarted();
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      startsAt: { $gt: now },
      seatsAvailable: { $gte: input.tickets },
    },
    { $inc: { seatsAvailable: -input.tickets } },
    { returnDocument: 'after' },
  ).exec();

  if (!updatedEvent) {
    const latestEvent = await Event.findById(eventId).exec();

    if (!latestEvent) {
      throw eventNotFound();
    }

    if (latestEvent.startsAt <= now) {
      throw eventAlreadyStarted();
    }

    throw notEnoughSeats();
  }

  const totalPrice = Math.round(updatedEvent.ticketPrice * input.tickets * 100) / 100;

  try {
    const booking = await Booking.create({
      user: new Types.ObjectId(userId),
      event: updatedEvent._id,
      tickets: input.tickets,
      totalPrice,
      status: 'confirmed',
      bookedAt: now,
    });

    return toBookingResponse(booking, updatedEvent);
  } catch (error) {
    await Event.updateOne({ _id: eventId }, { $inc: { seatsAvailable: input.tickets } }).exec();
    throw error;
  }
};

export const addSeats = async (eventId: string, input: AddSeatsInput): Promise<EventResponse> => {
  ensureValidEventId(eventId);

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: input.seats } },
    { returnDocument: 'after' },
  ).exec();

  if (!event) {
    throw eventNotFound();
  }

  return toEventResponse(event);
};

export const listMyBookings = async (userId: string): Promise<BookingResponse[]> => {
  ensureValidUserId(userId);

  const bookings = await Booking.find({ user: new Types.ObjectId(userId) })
    .sort({ bookedAt: -1, _id: -1 })
    .exec();

  if (bookings.length === 0) {
    return [];
  }

  const events = await Event.find({
    _id: { $in: bookings.map((booking) => booking.event) },
  }).exec();
  const eventsById = new Map(events.map((event) => [String(event._id), event]));

  return bookings.map((booking) =>
    toBookingResponse(booking, eventsById.get(String(booking.event)) ?? null),
  );
};

export const getBookingStats = async (): Promise<BookingStats> => {
  const [stats] = await Booking.aggregate<BookingStats>([
    {
      $group: {
        _id: null,
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
        },
        ticketsSold: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, '$tickets', 0] },
        },
      },
    },
    { $project: { _id: 0, confirmedBookings: 1, ticketsSold: 1 } },
  ]).exec();

  return {
    confirmedBookings: stats?.confirmedBookings ?? 0,
    ticketsSold: stats?.ticketsSold ?? 0,
  };
};

export const cancelBooking = async (
  bookingId: string,
  userId: string,
): Promise<BookingResponse> => {
  ensureValidBookingId(bookingId);
  ensureValidUserId(userId);

  const booking = await Booking.findById(bookingId).exec();

  if (!booking) {
    throw bookingNotFound();
  }

  if (String(booking.user) !== userId) {
    throw cancelForbidden();
  }

  if (booking.status === 'cancelled') {
    throw bookingAlreadyCancelled();
  }

  const event = await Event.findById(booking.event).exec();

  if (!event) {
    throw eventNotFound();
  }

  const now = new Date();

  if (event.startsAt <= now) {
    throw eventAlreadyStarted();
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      user: new Types.ObjectId(userId),
      status: 'confirmed',
    },
    { $set: { status: 'cancelled', cancelledAt: now } },
    { returnDocument: 'after' },
  ).exec();

  if (!cancelledBooking) {
    const latestBooking = await Booking.findById(bookingId).exec();

    if (!latestBooking) {
      throw bookingNotFound();
    }

    if (latestBooking.status === 'cancelled') {
      throw bookingAlreadyCancelled();
    }

    throw new AppError(409, 'BOOKING_NOT_CANCELLABLE', 'Booking could not be cancelled');
  }

  const restoredEvent = await Event.findByIdAndUpdate(
    cancelledBooking.event,
    { $inc: { seatsAvailable: cancelledBooking.tickets } },
    { returnDocument: 'after' },
  ).exec();

  return toBookingResponse(cancelledBooking, restoredEvent ?? event);
};
