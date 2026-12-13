import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKeyError } from '../utils/mongoErrors.js';

const errorResponse = (code: string, message: string, details?: unknown) => ({
  error: {
    code,
    message,
    ...(details === undefined ? {} : { details }),
  },
});

export const notFoundHandler: RequestHandler = (req, res) => {
  res
    .status(404)
    .json(errorResponse('NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json(errorResponse(error.code, error.message, error.details));
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json(
      errorResponse(
        'VALIDATION_ERROR',
        'Request validation failed',
        error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      ),
    );
    return;
  }

  if (isDuplicateKeyError(error)) {
    res.status(409).json(errorResponse('CONFLICT', 'A resource with that value already exists'));
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json(errorResponse('INVALID_JSON', 'Malformed JSON body'));
    return;
  }

  console.error('Unhandled error', error);
  res.status(500).json(errorResponse('INTERNAL_ERROR', 'An unexpected error occurred'));
};
