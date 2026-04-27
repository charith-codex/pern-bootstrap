import type { Request, Response, NextFunction } from 'express'
import * as adminService from './admin.service'
import type { CreateUserBody, UpdateUserRoleBody, UserIdParams } from './admin.schema'

export async function getUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await adminService.listAllUsers()
    res.json({ success: true, data: users })
  } catch (err) {
    next(err)
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await adminService.createManagedUser(req.body as CreateUserBody)
    res.status(201).json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
}

export async function updateRole(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params as UserIdParams
    const user = await adminService.updateUserRole(id, req.body as UpdateUserRoleBody)
    res.json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params as UserIdParams
    // Prevent self-deletion
    if (id === req.user.id) {
      res.status(400).json({ success: false, message: 'Cannot delete your own account' })
      return
    }
    await adminService.deleteUser(id)
    res.json({ success: true, message: 'User deleted' })
  } catch (err) {
    next(err)
  }
}
