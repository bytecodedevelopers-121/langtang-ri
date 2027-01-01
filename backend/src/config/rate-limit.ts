import rateLimit from "express-rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

const createLimiter = (limit: number, message: string, skipSuccessfulRequests = false) =>
  rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests,
    message: { status: "error", statusCode: 429, message, data: null },
  });

/** All of /api. The website's server shares one IP, so raise this if it gets busy. */
export const globalLimiter = createLimiter(
  Number(process.env.RATE_LIMIT_MAX) || 2000,
  "Too many requests, please try again later.",
);

/** Login: only failed attempts count. */
export const authLimiter = createLimiter(10, "Too many login attempts, please try again later.", true);

/** Public contact form. */
export const contactLimiter = createLimiter(10, "Too many messages, please try again later.");

/** Public album form. */
export const albumLimiter = createLimiter(10, "Too many albums, please try again later.");

/** Promo codes on the booking form: only wrong ones count, so that they can't be guessed. */
export const promoCodeLimiter = createLimiter(15, "Too many tries. Please wait a few minutes.", true);

/** Public booking form. */
export const bookingLimiter = createLimiter(20, "Too many bookings, please try again later.");
