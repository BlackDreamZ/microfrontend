const isProduction =
        typeof process !== "undefined" &&
        typeof process.env !== "undefined" &&
        process.env.NODE_ENV === "production";

/**
 * Простейший логгер для фронтенда.
 * В dev пишет всё, в production можно заглушить info/warn при необходимости.
 */
export const logger = {
  info(message: string, ...args: unknown[]): void {
    if (isProduction) {
      // если нужно — можно вообще не логировать info в проде
      // return;
    }
    // eslint-disable-next-line no-console
    console.log(`[INFO] ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]): void {
    if (isProduction) {
      // обычно warn в проде всё-таки оставляют
    }
    // eslint-disable-next-line no-console
    console.warn(`[WARN] ${message}`, ...args);
  },

  error(message: string, error?: unknown, ...rest: unknown[]): void {
    // eslint-disable-next-line no-console
    if (error instanceof Error) {
      console.error(`[ERROR] ${message}`, error.message, error.stack, ...rest);
    } else if (typeof error !== "undefined") {
      console.error(`[ERROR] ${message}`, error, ...rest);
    } else {
      console.error(`[ERROR] ${message}`, ...rest);
    }
  },
};
