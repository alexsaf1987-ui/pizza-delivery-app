/**
 * Middleware для обработки ошибок
 * Централизованная обработка ошибок Express
 */

/**
 * @param {Error} err - Объект ошибки
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 * @param {NextFunction} next - Express next
 */
export default function errorHandler(err, req, res, next) {
  console.error('❌ Ошибка:', err.message);

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Внутренняя ошибка сервера';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}
