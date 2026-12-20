import { errorResponse } from '../utils/apiResponse.js';

const PG_ERROR_MAP = {
  '22P02': { status: 400, message: 'Invalid input syntax' },
  23503: { status: 400, message: 'Referenced record does not exist' },
  23505: { status: 409, message: 'A record with this value already exists' },
  23514: { status: 400, message: 'Value violates database constraint' },
};

export const notFoundHandler = (req, res) => {
  return errorResponse(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
};

export const errorHandler = (err, req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return errorResponse(res, 'Malformed JSON request body', 400);
  }

  const mappedPg = err?.code ? PG_ERROR_MAP[err.code] : null;
  const statusCode = mappedPg?.status || err?.statusCode || err?.status || 500;
  const message =
    mappedPg?.message ||
    (statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : err?.message || 'Internal Server Error');

  console.error(`[Error] ${req.method} ${req.originalUrl} - ${statusCode}:`, err);

  const errors = process.env.NODE_ENV === 'development' ? { stack: err?.stack } : null;

  return errorResponse(res, message, statusCode, errors);
};
