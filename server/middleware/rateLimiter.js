import rateLimit from 'express-rate-limit';

/**
 * Middleware для ограничения частоты запросов (Rate Limiting)
 * Защита от DDoS и брутфорс-атак
 * @returns {Function} Express rate limit middleware
 */
export default function rateLimiter() {
  // Для тестов отключаем rate limiting
  if (process.env.NODE_ENV === 'test' || process.env.PLAYWRIGHT === 'true') {
    return (req, res, next) => next();
  }

  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 100, // макс 100 запросов с одного IP
    message: { error: 'Слишком много запросов, попробуйте позже' },
    standardHeaders: true,
    legacyHeaders: false,
  });
}
