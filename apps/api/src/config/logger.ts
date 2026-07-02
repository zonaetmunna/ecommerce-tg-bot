/** Tiny structured-ish logger. Swap for pino/winston post-MVP. */
const ts = () => new Date().toISOString();

export const logger = {
  info: (...a: unknown[]) => console.log(`[${ts()}] INFO `, ...a),
  warn: (...a: unknown[]) => console.warn(`[${ts()}] WARN `, ...a),
  error: (...a: unknown[]) => console.error(`[${ts()}] ERROR`, ...a),
  debug: (...a: unknown[]) => console.debug(`[${ts()}] DEBUG`, ...a),
};
