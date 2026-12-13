import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../../api/index';

describe('Vercel API entrypoint', () => {
  it('serves API requests through the exported Express app', async () => {
    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      service: 'event-ticket-booking-api',
    });
  });
});
