import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { env } from '../../src/config/env';
import { requireAdmin, requireAuth } from '../../src/middleware/auth';
import { errorHandler } from '../../src/middleware/errorHandler';
import { signAccessToken } from '../../src/utils/jwt';

const app = express();

app.get('/protected', requireAuth, (req, res) => {
  res.status(200).json({ user: req.user });
});

app.get('/admin', requireAuth, requireAdmin, (req, res) => {
  res.status(200).json({ user: req.user });
});

app.use(errorHandler);

const authHeader = (token: string): string => `Bearer ${token}`;

describe('requireAuth', () => {
  it('attaches the token subject and role to the request', async () => {
    const token = signAccessToken({ sub: 'user-123', role: 'user' });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', authHeader(token))
      .expect(200);

    expect(response.body).toEqual({
      user: {
        id: 'user-123',
        role: 'user',
      },
    });
  });

  it('accepts the Bearer scheme case-insensitively', async () => {
    const token = signAccessToken({ sub: 'user-123', role: 'user' });

    await request(app).get('/protected').set('Authorization', `bearer ${token}`).expect(200);
  });

  it('rejects a missing Authorization header', async () => {
    const response = await request(app).get('/protected').expect(401);

    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Authentication required',
      },
    });
  });

  it('rejects a non-Bearer authorization scheme', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Basic abc123')
      .expect(401);

    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'A valid Bearer token is required',
      },
    });
  });

  it('rejects a malformed token', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', authHeader('not-a-jwt'))
      .expect(401);

    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Invalid or expired access token',
      },
    });
  });

  it('rejects an expired token', async () => {
    const expiredToken = jwt.sign({ role: 'user' }, env.JWT_SECRET, {
      subject: 'user-123',
      expiresIn: -1,
    });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', authHeader(expiredToken))
      .expect(401);

    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Invalid or expired access token',
      },
    });
  });

  it('rejects a token missing the required role claim', async () => {
    const tokenWithoutRole = jwt.sign({}, env.JWT_SECRET, { subject: 'user-123' });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', authHeader(tokenWithoutRole))
      .expect(401);

    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });
});

describe('requireAdmin', () => {
  it('allows an admin token through', async () => {
    const token = signAccessToken({ sub: 'admin-1', role: 'admin' });

    const response = await request(app)
      .get('/admin')
      .set('Authorization', authHeader(token))
      .expect(200);

    expect(response.body).toEqual({
      user: {
        id: 'admin-1',
        role: 'admin',
      },
    });
  });

  it('rejects a user token with FORBIDDEN', async () => {
    const token = signAccessToken({ sub: 'user-123', role: 'user' });

    const response = await request(app)
      .get('/admin')
      .set('Authorization', authHeader(token))
      .expect(403);

    expect(response.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: 'Admin access required',
      },
    });
  });
});
