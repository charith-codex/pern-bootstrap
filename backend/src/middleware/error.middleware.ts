import type { Request, Response, NextFunction } from 'express'
import { logger } from '@/lib/logger'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  const status = err instanceof AppError ? err.statusCode : 500
  const message = err instanceof AppError ? err.message : 'Internal server error'

  if (status >= 500) {
    logger.error({ err, path: req.path, method: req.method }, 'Unhandled error')
  }

  res.status(status).json({ success: false, message })
}
