import type { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "@/config/auth";
import { AppError } from "./error.middleware";
import type { UserRole } from "@/db/schema";

declare global {
  namespace Express {
    interface Request {
      user: { id: string; email: string; role: UserRole };
    }
  }
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) throw new AppError(401, "Unauthorized");

    req.user = {
      id: session.user.id,
      email: session.user.email,
      role: ((session.user as Record<string, unknown>).role as UserRole) ?? "customer",
    };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(401, "Unauthorized"));
  }
}

/**
 * Middleware factory — allows only users with one of the specified roles.
 * Must be used after `authenticate`.
 */
export function requireRole(...roles: UserRole[]) {
  return (_req: Request, _res: Response, next: NextFunction) => {
    if (!roles.includes(_req.user?.role)) {
      return next(new AppError(403, "Forbidden: insufficient permissions"));
    }
    next();
  };
}
