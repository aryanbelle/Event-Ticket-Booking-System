import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { adminAuth, createStoredEvent, otherUserId, userAuth, userId } from '../helpers/bookings';

const app = createApp();

describe('GET /api/bookings/stats', () => {
  it('requires authentication', async () => {
    await request(app).get('/api/bookings/stats').expect(401);
  });

  it('rejects non-admin users', async () => {
    const response = await request(app).get('/api/bookings/stats').set(userAuth).expect(403);

    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('returns zero metrics when there are no bookings', async () => {
    const response = await request(app).get('/api/bookings/stats').set(adminAuth).expect(200);

    expect(response.body).toEqual({
      stats: {
        confirmedBookings: 0,
        ticketsSold: 0,
      },
    });
  });

  it('aggregates confirmed bookings across events and users', async () => {
    const firstEvent = await createStoredEvent({ eventCode: 'STATS-1' });
    const secondEvent = await createStoredEvent({ eventCode: 'STATS-2' });
    const bookedAt = new Date();

    await Booking.create([
      {
        user: new Types.ObjectId(userId),
        event: firstEvent._id,
        tickets: 2,
        totalPrice: 199,
        status: 'confirmed',
        bookedAt,
      },
      {
        user: new Types.ObjectId(otherUserId),
        event: secondEvent._id,
        tickets: 1,
        totalPrice: 99.5,
        status: 'confirmed',
        bookedAt,
      },
      {
        user: new Types.ObjectId(userId),
        event: firstEvent._id,
        tickets: 3,
        totalPrice: 298.5,
        status: 'cancelled',
        bookedAt,
        cancelledAt: bookedAt,
      },
      {
        user: new Types.ObjectId(otherUserId),
        event: secondEvent._id,
        tickets: 4,
        totalPrice: 398,
        status: 'cancelled',
        bookedAt,
        cancelledAt: bookedAt,
      },
    ]);

    const response = await request(app).get('/api/bookings/stats').set(adminAuth).expect(200);

    expect(response.body).toEqual({
      stats: {
        confirmedBookings: 2,
        ticketsSold: 3,
      },
    });
  });
});
