import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { env } from '../../src/config/env';
import { signAccessToken, verifyAccessToken } from '../../src/utils/jwt';

describe('verifyAccessToken', () => {
  it('returns the subject and role for a valid token', () => {
    const token = signAccessToken({ sub: 'user-123', role: 'admin' });

    expect(verifyAccessToken(token)).toEqual({ sub: 'user-123', role: 'admin' });
  });

  it('throws for a malformed token', () => {
    expect(() => verifyAccessToken('not-a-jwt')).toThrow(jwt.JsonWebTokenError);
  });

  it('throws for an expired token', () => {
    const expiredToken = jwt.sign({ role: 'user' }, env.JWT_SECRET, {
      subject: 'user-123',
      expiresIn: -1,
    });

    expect(() => verifyAccessToken(expiredToken)).toThrow(jwt.TokenExpiredError);
  });

  it('throws when the token payload is missing required claims', () => {
    const tokenWithoutRole = jwt.sign({}, env.JWT_SECRET, { subject: 'user-123' });

    expect(() => verifyAccessToken(tokenWithoutRole)).toThrow(jwt.JsonWebTokenError);
  });
});
