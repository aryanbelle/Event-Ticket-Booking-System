import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
}

export const signAccessToken = ({ sub, role }: TokenPayload): string => {
  const options: SignOptions = {
    subject: sub,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign({ role }, env.JWT_SECRET, options);
};
