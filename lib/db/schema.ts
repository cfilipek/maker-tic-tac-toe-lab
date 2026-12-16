import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'
import type { GameConfig } from '@/lib/game-config'

export type Answers = Record<string, Record<string, string>>

export const studentGroups = pgTable('student_groups', {
  id: serial('id').primaryKey(),
  band: text('band').notNull(),
  groupName: text('group_name').notNull(),
  members: text('members').notNull(),
  joinCode: text('join_code').notNull().unique(),
  completedSteps: integer('completed_steps').array().notNull().default([]),
  answers: jsonb('answers').$type<Answers>().notNull().default({}),
  gameConfig: jsonb('game_config').$type<Partial<GameConfig>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type StudentGroup = typeof studentGroups.$inferSelect
