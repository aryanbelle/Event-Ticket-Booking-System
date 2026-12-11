import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import { createStoredEvent, otherUserAuth, userAuth } from '../helpers/bookings';
import { futureIso, pastIso } from '../helpers/events';

const app = createApp();

const book = async (
  eventId: string,
  auth: Record<string, string>,
  tickets = 1,
): Promise<{ id: string }> => {
  const response = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set(auth)
    .send({ tickets })
    .expect(201);

  return response.body.booking as { id: string };
};

const cancelRequest = (bookingId: string, auth: Record<string, string>) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth);

describe('GET /api/bookings/me', () => {
  it('requires authentication', async () => {
    await request(app).get('/api/bookings/me').expect(401);
  });

  it('returns an empty list when the user has no bookings', async () => {
    const response = await request(app).get('/api/bookings/me').set(userAuth).expect(200);

    expect(response.body).toEqual({ bookings: [] });
  });

  it("returns only the current user's bookings with event details", async () => {
    const eventA = await createStoredEvent({
      name: 'Alpha Night',
      ticketPrice: 40,
      seatsAvailable: 10,
    });
    const eventB = await createStoredEvent({
      name: 'Beta Conference',
      ticketPrice: 60,
      seatsAvailable: 10,
    });

    const booking = await book(eventA.id, userAuth, 2);
    await book(eventB.id, otherUserAuth, 1);

    const response = await request(app).get('/api/bookings/me').set(userAuth).expect(200);

    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0]).toMatchObject({
      id: booking.id,
      tickets: 2,
      totalPrice: 80,
      status: 'confirmed',
      bookedAt: expect.any(String),
      cancelledAt: null,
      event: {
        id: eventA.id,
        eventCode: eventA.eventCode,
        name: 'Alpha Night',
        venue: eventA.venue,
        startsAt: eventA.startsAt.toISOString(),
        ticketPrice: 40,
        seatsAvailable: 8,
      },
    });
  });

  it('includes cancelled bookings', async () => {
    const event = await createStoredEvent({ seatsAvailable: 10 });
    const booking = await book(event.id, userAuth, 1);

    await cancelRequest(booking.id, userAuth).expect(200);

    const response = await request(app).get('/api/bookings/me').set(userAuth).expect(200);

    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0]).toMatchObject({
      id: booking.id,
      status: 'cancelled',
      cancelledAt: expect.any(String),
    });
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('requires authentication', async () => {
    await request(app).post(`/api/bookings/${new Types.ObjectId().toString()}/cancel`).expect(401);
  });

  it("rejects cancelling another user's booking", async () => {
    const event = await createStoredEvent({ seatsAvailable: 10 });
    const booking = await book(event.id, userAuth, 2);

    const response = await cancelRequest(booking.id, otherUserAuth).expect(403);

    expect(response.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: 'You can only cancel your own booking',
      },
    });

    const storedBooking = await Booking.findById(booking.id).exec();
    expect(storedBooking?.status).toBe('confirmed');
    expect((await Event.findById(event.id))?.seatsAvailable).toBe(8);
  });

  it('returns BOOKING_NOT_FOUND for a missing booking', async () => {
    const response = await cancelRequest(new Types.ObjectId().toString(), userAuth).expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'BOOKING_NOT_FOUND',
        message: 'Booking not found',
      },
    });
  });

  it('rejects a malformed booking id', async () => {
    const response = await cancelRequest('not-an-id', userAuth).expect(400);

    expect(response.body.error.code).toBe('INVALID_BOOKING_ID');
  });

  it('cancels a booking, restores seats, and cannot be cancelled twice', async () => {
    const event = await createStoredEvent({ seatsAvailable: 10 });
    const booking = await book(event.id, userAuth, 3);

    const response = await cancelRequest(booking.id, userAuth).expect(200);

    expect(response.body.booking).toMatchObject({
      id: booking.id,
      tickets: 3,
      status: 'cancelled',
      cancelledAt: expect.any(String),
      event: {
        id: event.id,
        seatsAvailable: 10,
      },
    });

    expect((await Event.findById(event.id))?.seatsAvailable).toBe(10);
    expect((await Booking.findById(booking.id))?.status).toBe('cancelled');

    const secondResponse = await cancelRequest(booking.id, userAuth).expect(409);

    expect(secondResponse.body).toEqual({
      error: {
        code: 'BOOKING_ALREADY_CANCELLED',
        message: 'This booking has already been cancelled',
      },
    });
    expect((await Event.findById(event.id))?.seatsAvailable).toBe(10);
  });

  it('rejects cancellation after the event has started', async () => {
    const event = await createStoredEvent({
      startsAt: futureIso(2),
      seatsAvailable: 10,
    });
    const booking = await book(event.id, userAuth, 2);

    await Event.findByIdAndUpdate(event.id, { startsAt: new Date(pastIso(1)) }).exec();

    const response = await cancelRequest(booking.id, userAuth).expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_ALREADY_STARTED',
        message: 'This event has already started',
      },
    });

    const storedBooking = await Booking.findById(booking.id).exec();
    expect(storedBooking?.status).toBe('confirmed');
    expect((await Event.findById(event.id))?.seatsAvailable).toBe(8);
  });
});
