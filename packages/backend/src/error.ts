import type { NextFunction, Request, Response } from 'express';
import { logger } from './logger.js';
import { toApiError } from './http.js';

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ data: null, error: { error: 'Route not found', code: 'NOT_FOUND', details: null } });
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction): void {
  const apiError = toApiError(error);

  if (apiError.status >= 500) {
    logger.error(
      { err: error instanceof Error ? { message: error.message, stack: error.stack } : error, method: req.method, path: req.path },
      'unhandled error',
    );
  } else {
    logger.warn({ method: req.method, path: req.path, status: apiError.status, message: apiError.message }, 'request rejected');
  }

  res.status(apiError.status).json({
    data: null,
    error: {
      error: apiError.message,
      code: apiError.code,
      details: apiError.details,
    },
  });
}