import { News } from '@/db/models'
import { AppError } from '@/middleware/error.middleware'
import type { CreateNewsBody, UpdateNewsBody } from './news.schema'

export async function getAllNews() {
  return News.findAll({
    order: [['createdAt', 'ASC']],
  })
}

export async function getNewsById(id: number) {
  const article = await News.findByPk(id)
  if (!article) throw new AppError(404, 'News article not found')
  return article
}

export async function createNews(authorId: string, data: CreateNewsBody) {
  const article = await News.create({ ...data, authorId })
  return article
}

export async function updateNews(id: number, authorId: string, data: UpdateNewsBody) {
  // Verify ownership
  const existing = await getNewsById(id)
  if (existing.authorId !== authorId) throw new AppError(403, 'Forbidden')

  await existing.update(data)
  return existing
}

export async function deleteNews(id: number, authorId: string) {
  // Verify ownership
  const existing = await getNewsById(id)
  if (existing.authorId !== authorId) throw new AppError(403, 'Forbidden')

  await existing.destroy()
  return existing
}
