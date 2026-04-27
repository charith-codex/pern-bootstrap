import { db } from '@/config/db'
import { user } from '@/db/schema'
import { eq, ne } from 'drizzle-orm'
import { AppError } from '@/middleware/error.middleware'
import { auth } from '@/config/auth'
import type { CreateUserBody, UpdateUserRoleBody } from './admin.schema'
import type { UserRole } from '@/db/schema'

/** Fields safe to return to the admin client */
function sanitizeUser(u: typeof user.$inferSelect) {
  const { id, name, email, role, image, createdAt } = u
  return { id, name, email, role, image, createdAt }
}

/** List all non-admin users (admins see everyone) */
export async function listAllUsers() {
  const users = await db.select().from(user).orderBy(user.createdAt)
  return users.map(sanitizeUser)
}

/** Create a new seller or manager user */
export async function createManagedUser(data: CreateUserBody) {
  // Check if email is already taken
  const [existing] = await db.select().from(user).where(eq(user.email, data.email))
  if (existing) throw new AppError(409, 'Email already in use')

  // Use better-auth to create the user (handles password hashing)
  const result = await auth.api.signUpEmail({
    body: { name: data.name, email: data.email, password: data.password },
    asResponse: false,
  })

  if (!result?.user?.id) throw new AppError(500, 'Failed to create user')

  // Update role in DB (better-auth defaults to 'customer')
  const [updated] = await db
    .update(user)
    .set({ role: data.role as UserRole })
    .where(eq(user.id, result.user.id))
    .returning()

  if (!updated) throw new AppError(500, 'Failed to set user role')

  return sanitizeUser(updated)
}

/** Update the role of a user by ID */
export async function updateUserRole(id: string, data: UpdateUserRoleBody) {
  const [updated] = await db
    .update(user)
    .set({ role: data.role as UserRole, updatedAt: new Date() })
    .where(eq(user.id, id))
    .returning()

  if (!updated) throw new AppError(404, 'User not found')
  return sanitizeUser(updated)
}

/** Delete a user by ID */
export async function deleteUser(id: string) {
  const [deleted] = await db.delete(user).where(eq(user.id, id)).returning()
  if (!deleted) throw new AppError(404, 'User not found')
  return { success: true }
}
