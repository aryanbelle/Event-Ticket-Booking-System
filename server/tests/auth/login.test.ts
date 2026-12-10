import bcrypt from 'bcryptjs';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { User } from '../../src/models/User';

const app = createApp();

const email = 'ada@example.com';
const password = 'CorrectHorse123!';

beforeEach(async () => {
  await User.create({
    name: 'Ada Lovelace',
    email,
    passwordHash: await bcrypt.hash(password, 4),
    role: 'user',
  });
});

const invalidCredentialCases = [
  { label: 'a wrong password', email, password: 'WrongPassword1!' },
  { label: 'an unknown email', email: 'nobody@example.com', password },
];

const invalidLoginCases = [
  { label: 'a missing email', payload: { password }, invalidField: 'email' },
  {
    label: 'a malformed email',
    payload: { email: 'not-an-email', password },
    invalidField: 'email',
  },
  { label: 'an empty password', payload: { email, password: '' }, invalidField: 'password' },
];

describe('POST /api/auth/login', () => {
  it('returns a token and user for valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    expect(response.body).toEqual({
      token: expect.any(String),
      user: {
        id: expect.any(String),
        name: 'Ada Lovelace',
        email,
        role: 'user',
      },
    });
    expect(response.body).not.toHaveProperty('user.passwordHash');

    const decoded = jwt.verify(response.body.token as string, env.JWT_SECRET) as JwtPayload;
    expect(decoded).toMatchObject({
      sub: response.body.user.id,
      role: 'user',
    });
  });

  it('finds the user regardless of email casing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ADA@EXAMPLE.COM', password })
      .expect(200);

    expect(response.body.user.email).toBe(email);
  });

  it.each(invalidCredentialCases)(
    'returns INVALID_CREDENTIALS for $label',
    async ({ email: attemptedEmail, password: attemptedPassword }) => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: attemptedEmail, password: attemptedPassword })
        .expect(401);

      expect(response.body).toEqual({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    },
  );

  it.each(invalidLoginCases)(
    'rejects $label with VALIDATION_ERROR',
    async ({ payload, invalidField }) => {
      const response = await request(app).post('/api/auth/login').send(payload).expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );
    },
  );

  it('does not apply the registration password length rule during login', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'short' })
      .expect(401);

    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});
