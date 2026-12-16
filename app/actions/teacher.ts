'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { studentGroups } from '@/lib/db/schema'
import { checkTeacherPassword, endTeacherSession, isTeacher, startTeacherSession } from '@/lib/session'

export type LoginState = { error?: string }

export async function teacherLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get('password') ?? '')
  if (!password || password.length > 200 || !checkTeacherPassword(password)) {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return { error: 'Incorrect password.' }
  }
  await startTeacherSession()
  redirect('/teacher')
}

export async function teacherLogout() {
  await endTeacherSession()
  redirect('/teacher')
}

export async function deleteGroup(formData: FormData) {
  if (!(await isTeacher())) throw new Error('Unauthorized')
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id) || id <= 0) return
  await db.delete(studentGroups).where(eq(studentGroups.id, id))
  revalidatePath('/teacher')
}
