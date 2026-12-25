export class AppError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}
export const notFound = (what = 'Resource') => new AppError(404, 'not_found', `${what} not found`);
export const forbidden = (message = 'You do not have permission to do this') => new AppError(403, 'forbidden', message);
export const unauthorized = (code = 'unauthorized', message = 'Authentication required') => new AppError(401, code, message);
export const conflict = (code: string, message: string, fields?: Record<string, string>) => new AppError(409, code, message, fields);
export const invalid = (fields: Record<string, string>, message = 'Validation failed') => new AppError(422, 'validation_failed', message, fields);
