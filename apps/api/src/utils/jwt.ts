import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export type TokenPayload =
  | { kind: 'customer'; userId: string; telegramId: number }
  | { kind: 'admin'; adminId: string; role: string };

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
}
