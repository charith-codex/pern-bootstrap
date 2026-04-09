import type { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "@/config/auth";
import { AppError } from "./error.middleware";

declare global {
  namespace Express {
    interface Request {
      user: { id: string; email: string };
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

    req.user = { id: session.user.id, email: session.user.email };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(401, "Unauthorized"));
  }
}
