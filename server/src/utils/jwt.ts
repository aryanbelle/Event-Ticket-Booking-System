import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
}

const isTokenPayload = (payload: JwtPayload): payload is JwtPayload & TokenPayload => {
  return (
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    (payload.role === 'user' || payload.role === 'admin')
  );
};

export const signAccessToken = ({ sub, role }: TokenPayload): string => {
  const options: SignOptions = {
    subject: sub,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign({ role }, env.JWT_SECRET, options);
};

export const verifyAccessToken = (token: string): TokenPayload => {
  const payload = jwt.verify(token, env.JWT_SECRET);

  if (typeof payload === 'string' || !isTokenPayload(payload)) {
    throw new jwt.JsonWebTokenError('Invalid access token payload');
  }

  return { sub: payload.sub, role: payload.role };
};
