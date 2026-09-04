import type { AuthUser } from '@repo/contracts';
import type { Request, RequestHandler } from 'express';
import { createHash } from 'node:crypto';
import type { User } from '@prisma/client';
import { prisma } from '@repo/db';
import { ApiError, asyncHandler } from './http.js';
import { verifySessionToken } from './tokens.js';
import { tokenIsRevoked } from './redis.js';

export interface AuthRequest extends Request {
  user?: User;
  auth?: { jti: string };
}

export const requireAuth: RequestHandler = asyncHandler(async (req: AuthRequest, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
  }

  let claims: { sub: string; jti: string };
  try {
    claims = await verifySessionToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired token', 'INVALID_TOKEN');
  }

  if (await tokenIsRevoked(claims.jti)) {
    throw new ApiError(401, 'Token has been revoked', 'INVALID_TOKEN');
  }

  const user = await prisma.user.findUnique({ where: { id: claims.sub } });
  if (!user) {
    throw new ApiError(401, 'User no longer exists', 'INVALID_TOKEN');
  }

  req.user = user;
  req.auth = { jti: claims.jti };
  next();
});

export function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export type CurrentUser = User;

export function userToAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
    onboardingCompleted: user.onboardingCompleted,
  };
}