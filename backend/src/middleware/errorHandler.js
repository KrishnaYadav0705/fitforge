import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  if (env.nodeEnv !== 'production') {
    console.error('[FitForge API Error]', err);
  }

  // Prisma known request errors
  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'A record with those details already exists.' });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Requested record was not found.' });
  }

  const statusCode = err?.statusCode || 500;
  const message =
    statusCode < 500 ? err.message : 'Something went wrong on the server. Please try again.';

  res.status(statusCode).json({ error: message });
}
