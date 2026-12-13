import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppError } from '../src/utils/AppError';

const app = createApp();

describe('GET /api/health', () => {
  it('returns the service health', async () => {
    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      service: 'event-ticket-booking-api',
    });
  });
});

describe('unknown routes', () => {
  it('returns a structured 404 error', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Route GET /api/does-not-exist not found',
      },
    });
  });
});

describe('createApp beforeRoutes', () => {
  it('runs pre-route middleware before handling API requests', async () => {
    const appWithMiddleware = createApp({
      beforeRoutes: [
        (_req, res, next) => {
          res.setHeader('x-before-routes', 'true');
          next();
        },
      ],
    });

    const response = await request(appWithMiddleware).get('/api/health').expect(200);

    expect(response.headers['x-before-routes']).toBe('true');
  });

  it('passes pre-route middleware errors to the error handler', async () => {
    const appWithFailingMiddleware = createApp({
      beforeRoutes: [
        (_req, _res, next) => {
          next(new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is unavailable'));
        },
      ],
    });

    const response = await request(appWithFailingMiddleware).get('/api/health').expect(503);

    expect(response.body).toEqual({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database is unavailable',
      },
    });
  });
});
