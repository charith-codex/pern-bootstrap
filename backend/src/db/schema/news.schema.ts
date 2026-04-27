import { pgTable, text, timestamp, serial } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { user } from './auth.schema'

export const news = pgTable('news', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  authorId: text('author_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const newsRelations = relations(news, ({ one }) => ({
  author: one(user, {
    fields: [news.authorId],
    references: [user.id],
  }),
}))
