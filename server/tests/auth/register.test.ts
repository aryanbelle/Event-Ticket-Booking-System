import jwt, { type JwtPayload } from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { User } from '../../src/models/User';

const app = createApp();

const validRegistration = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'CorrectHorse123!',
};

const invalidRegistrations = [
  {
    label: 'a missing name',
    payload: { email: 'missing-name@example.com', password: 'StrongPass123!' },
    invalidField: 'name',
  },
  {
    label: 'an invalid email',
    payload: { name: 'Ada Lovelace', email: 'not-an-email', password: 'StrongPass123!' },
    invalidField: 'email',
  },
  {
    label: 'a short password',
    payload: { name: 'Ada Lovelace', email: 'short-password@example.com', password: 'short' },
    invalidField: 'password',
  },
];

describe('POST /api/auth/register', () => {
  it('registers a user, stores a password hash, and returns a token', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration)
      .expect(201);

    expect(response.body).toEqual({
      token: expect.any(String),
      user: {
        id: expect.any(String),
        name: validRegistration.name,
        email: validRegistration.email,
        role: 'user',
      },
    });

    const decoded = jwt.verify(response.body.token as string, env.JWT_SECRET) as JwtPayload;
    expect(decoded).toMatchObject({
      sub: response.body.user.id,
      role: 'user',
    });

    const storedUser = await User.findOne({ email: validRegistration.email })
      .select('+passwordHash')
      .exec();

    expect(storedUser).not.toBeNull();
    expect(storedUser?.passwordHash).not.toBe(validRegistration.password);
    expect(storedUser?.passwordHash).toEqual(expect.any(String));
  });

  it('rejects a duplicate email, including case variants', async () => {
    await request(app).post('/api/auth/register').send(validRegistration).expect(201);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, email: validRegistration.email.toUpperCase() })
      .expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'EMAIL_IN_USE',
        message: 'An account with this email already exists',
      },
    });
    expect(await User.countDocuments()).toBe(1);
  });

  it('does not allow a role to be set during registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, role: 'admin' })
      .expect(201);

    const storedUser = await User.findOne({ email: validRegistration.email }).exec();
    expect(storedUser?.role).toBe('user');
  });

  it.each(invalidRegistrations)(
    'rejects $label with a validation error',
    async ({ payload, invalidField }) => {
      const response = await request(app).post('/api/auth/register').send(payload).expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );
      expect(await User.countDocuments()).toBe(0);
    },
  );

  it('rejects malformed JSON with a clear error', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);

    expect(response.body).toEqual({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON body',
      },
    });
  });
});
