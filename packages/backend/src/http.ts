import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, type ZodType } from 'zod';
import type { ApiError as ContractsApiError, PaginatedResponse } from '@repo/contracts';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string | null = null,
    public details: Record<string, unknown> | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof ZodError) {
    return new ApiError(400, 'Validation failed', 'VALIDATION_ERROR', {
      issues: error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (error instanceof Error) {
    return new ApiError(500, 'Internal server error', 'INTERNAL_ERROR');
  }
  return new ApiError(500, 'Internal server error', 'INTERNAL_ERROR');
}

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler =
  (fn: AsyncHandler): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };

export function ok<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({ data, error: null });
}

export function paginated<T>(
  res: Response,
  { data, total, page, pageSize }: { data: T[]; total: number; page: number; pageSize: number },
): Response {
  const body: PaginatedResponse<T> = { data, total, page, pageSize };
  return res.json({ data: body, error: null });
}

export function toPagination(query: { page?: number; pageSize?: number }): { page: number; pageSize: number; skip: number; take: number } {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 20));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function paramId(req: Request): string {
  const id = req.params.id;
  return Array.isArray(id) ? (id[0] ?? '') : (id ?? '');
}

export function fail(res: Response, status: number, error: string, code: string | null = null): Response {
  const body: ContractsApiError = { error, code, details: null };
  return res.status(status).json({ data: null, error: body });
}

export function validate<T extends ZodType>(schema: T): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(new ApiError(400, 'Validation failed', 'VALIDATION_ERROR', {
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      }));
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export function validateQuery<T extends ZodType>(schema: T): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      next(new ApiError(400, 'Validation failed', 'VALIDATION_ERROR', {
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      }));
      return;
    }
    req.query = parsed.data as Request['query'];
    next();
  };
}