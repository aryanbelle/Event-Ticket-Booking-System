import cors from 'cors';
import express from 'express';
import type { RequestHandler } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { bookingsRouter } from './modules/bookings/bookings.routes';
import { eventsRouter } from './modules/events/events.routes';
import { healthRouter } from './modules/health/health.routes';

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export interface CreateAppOptions {
  beforeRoutes?: RequestHandler[];
}

export const createApp = ({ beforeRoutes = [] }: CreateAppOptions = {}): express.Express => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  if (beforeRoutes.length > 0) {
    app.use(...beforeRoutes);
  }

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/bookings', bookingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
