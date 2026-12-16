import type { Metadata } from 'next'
import { asc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { studentGroups } from '@/lib/db/schema'
import { isTeacher } from '@/lib/session'
import { sanitizeConfig } from '@/lib/game-config'
import { TeacherLogin } from '@/components/teacher/teacher-login'
import { TeacherDashboard, type GroupSummary } from '@/components/teacher/teacher-dashboard'

export const metadata: Metadata = {
  title: 'Teacher dashboard | Unit 4: Mod Tic Tac Toe',
  robots: { index: false, follow: false },
}

export default async function TeacherPage() {
  if (!(await isTeacher())) return <TeacherLogin />

  const rows = await db.select().from(studentGroups).orderBy(asc(studentGroups.band), asc(studentGroups.groupName))
  const groups: GroupSummary[] = rows.map((row) => ({
    id: row.id,
    band: row.band,
    groupName: row.groupName,
    members: row.members,
    joinCode: row.joinCode,
    completedSteps: row.completedSteps,
    answers: row.answers,
    config: sanitizeConfig(row.gameConfig),
    hasSavedGame: Object.keys(row.gameConfig ?? {}).length > 0,
    updatedAt: row.updatedAt.toISOString(),
  }))

  return <TeacherDashboard groups={groups} />
}
