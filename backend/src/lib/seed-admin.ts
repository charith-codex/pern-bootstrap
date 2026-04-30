import { User } from '@/db/models'
import { auth } from '@/config/auth'
import { env } from '@/config/env'
import { logger } from '@/lib/logger'

/**
 * Seeds the initial admin user from environment variables.
 * Runs at server startup; skipped if the admin email already exists.
 */
export async function seedAdminUser(): Promise<void> {
  try {
    const adminEmail = env.ADMIN_EMAIL
    const adminPassword = env.ADMIN_PASSWORD

    // Check if user already exists
    const existing = await User.findOne({ where: { email: adminEmail } })
    if (existing) {
      if (existing.role !== 'admin') {
        // Ensure the existing user with that email gets admin role
        await existing.update({ role: 'admin' })
        logger.info(`Admin role granted to existing user: ${adminEmail}`)
      } else {
        logger.info('Admin user already exists, skipping seed.')
      }
      return
    }

    // Create via better-auth (handles password hashing)
    const result = await auth.api.signUpEmail({
      body: {
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
      },
      asResponse: false,
    })

    if (!result?.user?.id) {
      logger.error('Failed to create admin user during seed')
      return
    }

    // Promote to admin role
    const user = await User.findByPk(result.user.id)
    if (user) {
      await user.update({ role: 'admin' })
      logger.info(`Admin user seeded successfully: ${adminEmail}`)
    }
  } catch (err) {
    logger.error(`Error seeding admin user: ${String(err)}`)
  }
}
