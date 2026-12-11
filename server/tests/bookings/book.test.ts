import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import { createStoredEvent, otherUserAuth, userAuth, userId } from '../helpers/bookings';
import { pastIso } from '../helpers/events';

const app = createApp();

const invalidTicketCases = [
  { label: 'missing tickets', payload: {}, invalidField: 'tickets' },
  { label: 'zero tickets', payload: { tickets: 0 }, invalidField: 'tickets' },
  { label: 'negative tickets', payload: { tickets: -1 }, invalidField: 'tickets' },
  { label: 'fractional tickets', payload: { tickets: 1.5 }, invalidField: 'tickets' },
];

describe('POST /api/events/:id/book', () => {
  it('requires authentication', async () => {
    const event = await createStoredEvent();

    await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 }).expect(401);
  });

  it.each(invalidTicketCases)(
    'rejects $label with VALIDATION_ERROR',
    async ({ payload, invalidField }) => {
      const event = await createStoredEvent({ seatsAvailable: 5 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(userAuth)
        .send(payload)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );

      const storedEvent = await Event.findById(event.id).exec();
      expect(storedEvent?.seatsAvailable).toBe(5);
      expect(await Booking.countDocuments()).toBe(0);
    },
  );

  it('returns EVENT_NOT_FOUND for a missing event', async () => {
    const response = await request(app)
      .post(`/api/events/${new Types.ObjectId().toString()}/book`)
      .set(userAuth)
      .send({ tickets: 1 })
      .expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      },
    });
  });

  it('rejects a malformed event id', async () => {
    const response = await request(app)
      .post('/api/events/not-an-id/book')
      .set(userAuth)
      .send({ tickets: 1 })
      .expect(400);

    expect(response.body.error.code).toBe('INVALID_EVENT_ID');
  });

  it('rejects booking a past event', async () => {
    const event = await createStoredEvent({ startsAt: pastIso(1), seatsAvailable: 5 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(userAuth)
      .send({ tickets: 1 })
      .expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_ALREADY_STARTED',
        message: 'This event has already started',
      },
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('rejects booking more tickets than available without changing seats', async () => {
    const event = await createStoredEvent({ seatsAvailable: 5 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(userAuth)
      .send({ tickets: 6 })
      .expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'NOT_ENOUGH_SEATS',
        message: 'Not enough seats available',
      },
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('books tickets, decrements seats, and stores a price snapshot', async () => {
    const event = await createStoredEvent({ seatsAvailable: 10, ticketPrice: 75 });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(userAuth)
      .send({ tickets: 2 })
      .expect(201);

    expect(response.body.booking).toMatchObject({
      id: expect.any(String),
      event: {
        id: event.id,
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt.toISOString(),
        ticketPrice: 75,
        seatsAvailable: 8,
      },
      tickets: 2,
      totalPrice: 150,
      status: 'confirmed',
      bookedAt: expect.any(String),
      cancelledAt: null,
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.seatsAvailable).toBe(8);

    const storedBooking = await Booking.findById(response.body.booking.id).exec();
    expect(storedBooking).not.toBeNull();
    expect(String(storedBooking?.user)).toBe(userId);
    expect(String(storedBooking?.event)).toBe(event.id);
    expect(storedBooking?.tickets).toBe(2);
    expect(storedBooking?.totalPrice).toBe(150);
    expect(storedBooking?.status).toBe('confirmed');
  });

  it('does not oversell seats when two users book the last tickets concurrently', async () => {
    const event = await createStoredEvent({ seatsAvailable: 5 });

    const [first, second] = await Promise.all([
      request(app).post(`/api/events/${event.id}/book`).set(userAuth).send({ tickets: 4 }),
      request(app).post(`/api/events/${event.id}/book`).set(otherUserAuth).send({ tickets: 4 }),
    ]);

    expect([first.status, second.status].sort()).toEqual([201, 409]);

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.seatsAvailable).toBe(1);
    expect(await Booking.countDocuments()).toBe(1);
  });
});
