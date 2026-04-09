import { db } from '@/config/db'
import { user } from '@/db/schema'
import { eq } from 'drizzle-orm'
import type { UpdateUserBody } from './users.schema'
import { AppError } from '@/middleware/error.middleware'

export async function getUserById(id: string) {
  const [dbUser] = await db.select().from(user).where(eq(user.id, id))
  if (!dbUser) throw new AppError(404, 'User not found')
  return dbUser
}

export async function updateUser(id: string, data: UpdateUserBody) {
  const [updated] = await db
    .update(user)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(user.id, id))
    .returning()
  if (!updated) throw new AppError(404, 'User not found')
  return updated
}
