import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { connectDatabase } from '../db/connect';

export const ensureDatabase: RequestHandler = async (_req, _res, next) => {
  try {
    await connectDatabase(env.MONGODB_URI, { dbName: env.DB_NAME });
    next();
  } catch (error) {
    next(error);
  }
};
