import type { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '@/lib/jwt'
import { AppError } from './error.middleware'

declare global {
  namespace Express {
    interface Request {
      user: { id: string; email: string }
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) throw new AppError(401, 'Missing authorization token')

  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    throw new AppError(401, 'Invalid or expired token')
  }
}
