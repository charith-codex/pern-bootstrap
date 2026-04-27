import type { Request, Response } from 'express'
import * as newsService from './news.service'

export async function getAll(_req: Request, res: Response) {
  const articles = await newsService.getAllNews()
  res.json({ success: true, data: articles })
}

export async function getOne(req: Request, res: Response) {
  const article = await newsService.getNewsById(Number(req.params.id))
  res.json({ success: true, data: article })
}

export async function create(req: Request, res: Response) {
  const article = await newsService.createNews(req.user.id, req.body)
  res.status(201).json({ success: true, data: article })
}

export async function update(req: Request, res: Response) {
  const article = await newsService.updateNews(Number(req.params.id), req.user.id, req.body)
  res.json({ success: true, data: article })
}

export async function remove(req: Request, res: Response) {
  await newsService.deleteNews(Number(req.params.id), req.user.id)
  res.json({ success: true, message: 'Article deleted' })
}
