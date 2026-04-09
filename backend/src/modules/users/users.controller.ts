import type { Request, Response } from 'express'
import * as usersService from './users.service'

export async function getMe(req: Request, res: Response) {
  const user = await usersService.getUserById(req.user.id)
  res.json({ success: true, data: user })
}

export async function updateMe(req: Request, res: Response) {
  const user = await usersService.updateUser(req.user.id, req.body)
  res.json({ success: true, data: user })
}
