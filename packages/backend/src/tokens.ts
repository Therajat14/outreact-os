import { SignJWT, jwtVerify } from 'jose';

const encoder = new TextEncoder();
const key = encoder.encode(process.env.JWT_SECRET ?? '');

function parseExpiry(exp: string | undefined): number {
  const value = exp ?? '7d';
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) return 60 * 60 * 24 * 7;
  const n = Number(match[1]);
  const unit = match[2];
  const mult = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
  return n * mult;
}

export const JWT_TTL_SECONDS = parseExpiry(process.env.JWT_EXPIRES_IN);

export interface SessionClaims {
  sub: string;
  jti: string;
  email?: string;
}

export async function signSessionToken(userId: string, email: string, remember: boolean): Promise<string> {
  const ttl = remember ? JWT_TTL_SECONDS * 4 : JWT_TTL_SECONDS;
  return new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttl)
    .sign(key);
}

export async function verifySessionToken(token: string): Promise<SessionClaims> {
  if (!process.env.JWT_SECRET) throw new Error('Missing JWT_SECRET');
  const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
  if (!payload.sub || !payload.jti) throw new Error('Invalid token claims');
  return { sub: payload.sub, jti: payload.jti, email: typeof payload.email === 'string' ? payload.email : undefined };
}