import { logger } from '../utils/logger.js';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: 'Validation failed', details: err.issues });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'Duplicate', details: err.keyValue });
  }
  logger.error(err);
  res.status(500).json({ error: 'Internal server error' });
};

export const notFound = (req, res) => res.status(404).json({ error: 'Not found' });
