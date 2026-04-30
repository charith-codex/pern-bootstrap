import { User } from '@/db/models'
import { AppError } from '@/middleware/error.middleware'
import { auth } from '@/config/auth'
import type { CreateUserBody, UpdateUserRoleBody } from './admin.schema'

/** Fields safe to return to the admin client */
function sanitizeUser(u: User) {
  const { id, name, email, role, image, createdAt } = u
  return { id, name, email, role, image, createdAt }
}

/** List all non-admin users (admins see everyone) */
export async function listAllUsers() {
  const users = await User.findAll({ order: [['createdAt', 'ASC']] })
  return users.map(sanitizeUser)
}

/** Create a new seller or manager user */
export async function createManagedUser(data: CreateUserBody) {
  // Check if email is already taken
  const existing = await User.findOne({ where: { email: data.email } })
  if (existing) throw new AppError(409, 'Email already in use')

  // Use better-auth to create the user (handles password hashing)
  const result = await auth.api.signUpEmail({
    body: { name: data.name, email: data.email, password: data.password },
    asResponse: false,
  })

  if (!result?.user?.id) throw new AppError(500, 'Failed to create user')

  // Update role in DB (better-auth defaults to 'customer')
  const user = await User.findByPk(result.user.id)
  if (!user) throw new AppError(500, 'Failed to find created user')
  
  await user.update({ role: data.role })

  return sanitizeUser(user)
}

/** Update the role of a user by ID */
export async function updateUserRole(id: string, data: UpdateUserRoleBody) {
  const user = await User.findByPk(id)
  if (!user) throw new AppError(404, 'User not found')

  await user.update({ role: data.role })
  return sanitizeUser(user)
}

/** Delete a user by ID */
export async function deleteUser(id: string) {
  const user = await User.findByPk(id)
  if (!user) throw new AppError(404, 'User not found')

  await user.destroy()
  return { success: true }
}
