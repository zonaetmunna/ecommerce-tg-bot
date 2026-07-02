import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/ApiError.js';

type Target = 'body' | 'query' | 'params';

/** Validates & coerces req[target] with a Zod schema, replacing it with parsed data. */
export const validate =
  (schema: ZodTypeAny, target: Target = 'body'): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return next(
        ApiError.badRequest('Validation failed', result.error.flatten().fieldErrors),
      );
    }
    (req as unknown as Record<Target, unknown>)[target] = result.data;
    next();
  };
