import type { RequestHandler } from 'express';
import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';

function extractToken(header?: string): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

/** Requires a valid customer JWT (issued from Telegram initData login). */
export const telegramAuth: RequestHandler = (req, _res, next) => {
  const token = extractToken(req.headers.authorization);
  if (!token) return next(ApiError.unauthorized('Missing bearer token'));
  try {
    const payload = verifyToken(token);
    if (payload.kind !== 'customer') return next(ApiError.forbidden('Customer token required'));
    req.auth = payload;
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

/** Requires a valid admin JWT. Optionally restrict to specific roles. */
export const adminAuth =
  (...roles: string[]): RequestHandler =>
  (req, _res, next) => {
    const token = extractToken(req.headers.authorization);
    if (!token) return next(ApiError.unauthorized('Missing bearer token'));
    try {
      const payload = verifyToken(token);
      if (payload.kind !== 'admin') return next(ApiError.forbidden('Admin token required'));
      if (roles.length && !roles.includes(payload.role)) {
        return next(ApiError.forbidden('Insufficient role'));
      }
      req.auth = payload;
      next();
    } catch {
      next(ApiError.unauthorized('Invalid or expired token'));
    }
  };
