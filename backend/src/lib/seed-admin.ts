import { db } from '@/config/db'
import { user } from '@/db/schema'
import { eq } from 'drizzle-orm'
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
    const [existing] = await db.select().from(user).where(eq(user.email, adminEmail))
    if (existing) {
      if (existing.role !== 'admin') {
        // Ensure the existing user with that email gets admin role
        await db.update(user).set({ role: 'admin' }).where(eq(user.email, adminEmail))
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
    await db
      .update(user)
      .set({ role: 'admin' })
      .where(eq(user.id, result.user.id))

    logger.info(`Admin user seeded successfully: ${adminEmail}`)
  } catch (err) {
    logger.error(`Error seeding admin user: ${String(err)}`)
  }
}
