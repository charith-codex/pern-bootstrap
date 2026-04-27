import { db } from '@/config/db'
import { news } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { AppError } from '@/middleware/error.middleware'
import type { CreateNewsBody, UpdateNewsBody } from './news.schema'

export async function getAllNews() {
  return db.select().from(news).orderBy(news.createdAt)
}

export async function getNewsById(id: number) {
  const [article] = await db.select().from(news).where(eq(news.id, id))
  if (!article) throw new AppError(404, 'News article not found')
  return article
}

export async function createNews(authorId: string, data: CreateNewsBody) {
  const [article] = await db
    .insert(news)
    .values({ ...data, authorId })
    .returning()
  return article
}

export async function updateNews(id: number, authorId: string, data: UpdateNewsBody) {
  // Verify ownership
  const existing = await getNewsById(id)
  if (existing.authorId !== authorId) throw new AppError(403, 'Forbidden')

  const [updated] = await db
    .update(news)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(news.id, id))
    .returning()

  if (!updated) throw new AppError(404, 'News article not found')
  return updated
}

export async function deleteNews(id: number, authorId: string) {
  // Verify ownership
  const existing = await getNewsById(id)
  if (existing.authorId !== authorId) throw new AppError(403, 'Forbidden')

  const [deleted] = await db.delete(news).where(eq(news.id, id)).returning()
  if (!deleted) throw new AppError(404, 'News article not found')
  return deleted
}
