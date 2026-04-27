import { db } from "@/config/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { UpdateUserBody } from "./users.schema";
import { AppError } from "@/middleware/error.middleware";

/** Fields safe to return to the client */
function sanitizeUser(u: typeof user.$inferSelect) {
  const { id, name, email, image, role } = u;
  return { id, name, email, image, role };
}

export async function getUserById(id: string) {
  const [dbUser] = await db.select().from(user).where(eq(user.id, id));
  if (!dbUser) throw new AppError(404, "User not found");
  return sanitizeUser(dbUser);
}

export async function updateUser(id: string, data: UpdateUserBody) {
  try {
    const [updated] = await db
      .update(user)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(user.id, id))
      .returning();

    if (!updated) throw new AppError(404, "User not found");
    return sanitizeUser(updated);
  } catch (err: unknown) {
    // Postgres unique constraint violation (email already taken)
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code: string }).code === "23505"
    ) {
      throw new AppError(409, "Email already in use");
    }
    throw err;
  }
}
