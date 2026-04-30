import { User } from '@/db/models'
import type { UpdateUserBody } from './users.schema'
import { AppError } from '@/middleware/error.middleware'

/** Fields safe to return to the client */
function sanitizeUser(u: User) {
  const { id, name, email, image, role } = u
  return { id, name, email, image, role }
}

export async function getUserById(id: string) {
  const dbUser = await User.findByPk(id)
  if (!dbUser) throw new AppError(404, 'User not found')
  return sanitizeUser(dbUser)
}

export async function updateUser(id: string, data: UpdateUserBody) {
  try {
    const user = await User.findByPk(id)
    if (!user) throw new AppError(404, 'User not found')

    await user.update(data)
    return sanitizeUser(user)
  } catch (err: any) {
    // Sequelize unique constraint violation (email already taken)
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new AppError(409, 'Email already in use')
    }
    throw err
  }
}
