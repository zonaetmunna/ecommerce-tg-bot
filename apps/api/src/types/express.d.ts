import 'express';
import type { TokenPayload } from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      auth?: TokenPayload;
    }
  }
}
