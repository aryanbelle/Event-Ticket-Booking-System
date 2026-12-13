import type { RequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';

const AUTHENTICATION_REQUIRED = 'Authentication required';
const INVALID_BEARER = 'A valid Bearer token is required';
const INVALID_TOKEN = 'Invalid or expired access token';
const ADMIN_REQUIRED = 'Admin access required';

const unauthorized = (message: string): AppError => new AppError(401, 'UNAUTHENTICATED', message);

const extractBearerToken = (header: string | undefined): string | undefined => {
  if (!header) {
    return undefined;
  }

  const [scheme, token, ...rest] = header.trim().split(/\s+/);

  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
    return undefined;
  }

  return token;
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.get('authorization');

  if (!header) {
    next(unauthorized(AUTHENTICATION_REQUIRED));
    return;
  }

  const token = extractBearerToken(header);

  if (!token) {
    next(unauthorized(INVALID_BEARER));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(unauthorized(INVALID_TOKEN));
  }
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) {
    next(unauthorized(AUTHENTICATION_REQUIRED));
    return;
  }

  if (req.user.role !== 'admin') {
    next(new AppError(403, 'FORBIDDEN', ADMIN_REQUIRED));
    return;
  }

  next();
};
