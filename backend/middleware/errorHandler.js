import { logger } from '../utils/logger.js';

export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  const isValidation = err.name === 'ZodError' || err.name === 'ValidationError' || err.name === 'MulterError';
  const statusCode = err.statusCode || (isValidation ? 400 : 500);
  const message = err.name === 'ZodError'
    ? err.errors.map((issue) => issue.message).join(', ')
    : err.message;
  logger.error('request.failed', { message: err.message, stack: err.stack, statusCode });
  res.status(statusCode).json({
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'Something went wrong' : message
  });
}
