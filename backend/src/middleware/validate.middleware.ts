import type { Request, Response, NextFunction } from 'express'
import { z, type ZodSchema } from 'zod'

interface ValidateSchemas {
  body?: ZodSchema
  query?: ZodSchema
  params?: ZodSchema
}

export function validate(schemas: ValidateSchemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = z
      .object({
        ...(schemas.body && { body: schemas.body }),
        ...(schemas.query && { query: schemas.query }),
        ...(schemas.params && { params: schemas.params }),
      })
      .safeParse({
        body: req.body,
        query: req.query,
        params: req.params,
      })

    if (!result.success) {
      res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten(),
      })
      return
    }

    if (schemas.body) req.body = result.data.body
    if (schemas.query) req.query = result.data.query as typeof req.query
    if (schemas.params) req.params = result.data.params as typeof req.params

    next()
  }
}
