import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { connectDatabase } from '../db/connect.js';

export const ensureDatabase: RequestHandler = async (_req, _res, next) => {
  try {
    await connectDatabase(env.MONGODB_URI, { dbName: env.DB_NAME });
    next();
  } catch (error) {
    next(error);
  }
};
