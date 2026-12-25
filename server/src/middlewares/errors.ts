import type { ErrorRequestHandler, RequestHandler } from 'express';
import { MulterError } from 'multer';
import { AppError } from '../utils/errors.js';
import { logger } from '../config/logger.js';

export const apiNotFound: RequestHandler = () => { throw new AppError(404, 'route_not_found', 'No such endpoint'); };

function toAppError(err: any): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof MulterError) return new AppError(413, err.code === 'LIMIT_FILE_SIZE' ? 'file_too_large' : 'upload_failed', 'Upload rejected');
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? '_';
    return new AppError(409, 'duplicate', 'This value is already in use', { [field]: 'duplicate' });
  }
  if (err?.name === 'ValidationError') return new AppError(422, 'validation_failed', 'Validation failed', Object.fromEntries(Object.keys(err.errors).map((k) => [k, 'invalid'])));
  if (err?.name === 'CastError') return new AppError(400, 'bad_request', 'Malformed value');
  if (err?.type === 'entity.too.large') return new AppError(413, 'payload_too_large', 'Request body is too large');
  if (err?.type === 'entity.parse.failed') return new AppError(400, 'bad_json', 'Request body is not valid JSON');
  // express.static and body parsers raise plain errors that carry their own client status.
  if (err?.status === 404) return new AppError(404, 'not_found', 'Not found');
  if (err?.status >= 400 && err?.status < 500) return new AppError(err.status, 'bad_request', 'Malformed request');
  return new AppError(500, 'internal', 'Something went wrong on our side');
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const e = toAppError(err);
  if (e.status >= 500) logger.error({ err, url: req.originalUrl }, 'request failed');
  if (res.headersSent) return next(err);
  if (!req.originalUrl.startsWith('/api')) return void res.status(e.status).type('text/plain').send(e.message);
  res.status(e.status).json({ success: false, error: { code: e.code, message: e.message, ...(e.fields && { fields: e.fields }) } });
};
