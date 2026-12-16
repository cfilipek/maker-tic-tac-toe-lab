'use server'

import { randomInt } from 'node:crypto'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { studentGroups } from '@/lib/db/schema'
import { BANDS, STEPS, STEP_FIELDS, isStepId, writtenParts, type Band } from '@/lib/lesson'
import { sanitizeConfig } from '@/lib/game-config'
import { JOIN_CODE_PATTERN, clearGroupCookie, getCurrentGroup, setGroupCookie } from '@/lib/session'

export type FormState = { error?: string; ok?: boolean; savedAt?: number }

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const MAX_FIELD = 2000

function generateJoinCode() {
  let code = ''
  for (let i = 0; i < 8; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return code
}

export async function createGroup(_prev: FormState, formData: FormData): Promise<FormState> {
  const band = String(formData.get('band') ?? '')
  const groupName = String(formData.get('groupName') ?? '').trim()
  const members = String(formData.get('members') ?? '').trim()

  if (!BANDS.includes(band as Band)) return { error: 'Choose your class band.' }
  if (groupName.length < 2 || groupName.length > 40) return { error: 'Group name must be 2 to 40 characters.' }
  if (members.length < 2 || members.length > 300) return { error: 'List every group member (first names are fine).' }

  let joinCode = ''
  for (let attempt = 0; attempt < 5 && !joinCode; attempt++) {
    const candidate = generateJoinCode()
    const inserted = await db
      .insert(studentGroups)
      .values({ band, groupName, members, joinCode: candidate })
      .onConflictDoNothing()
      .returning({ joinCode: studentGroups.joinCode })
    if (inserted.length > 0) joinCode = inserted[0].joinCode
  }
  if (!joinCode) return { error: 'Could not create your group. Please try again.' }

  await setGroupCookie(joinCode)
  redirect('/learn')
}

export async function resumeGroup(_prev: FormState, formData: FormData): Promise<FormState> {
  const code = String(formData.get('joinCode') ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  if (!JOIN_CODE_PATTERN.test(code)) return { error: 'Group codes are 8 letters and numbers.' }

  const [group] = await db
    .select({ id: studentGroups.id })
    .from(studentGroups)
    .where(eq(studentGroups.joinCode, code))
    .limit(1)
  if (!group) return { error: 'No group found with that code. Ask your teacher.' }

  await setGroupCookie(code)
  redirect('/learn')
}

export async function leaveGroup() {
  await clearGroupCookie()
  redirect('/')
}

export async function saveStep(stepId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const group = await getCurrentGroup()
  if (!group) return { error: 'Your group session expired. Re-enter your group code on the home page.' }
  if (!isStepId(stepId)) return { error: 'Unknown step.' }

  const fields: Record<string, string> = {}
  for (const key of STEP_FIELDS[stepId]) {
    const value = formData.get(key)
    if (typeof value === 'string') fields[key] = value.slice(0, MAX_FIELD)
  }

  const stepIndex = STEPS.findIndex((step) => step.id === stepId)
  const meetsRequirement = stepId !== 'design' || writtenParts(fields).length >= 3
  const completed = meetsRequirement
    ? Array.from(new Set([...group.completedSteps, stepIndex])).sort((a, b) => a - b)
    : group.completedSteps.filter((s) => s !== stepIndex)

  await db
    .update(studentGroups)
    .set({
      answers: sql`${studentGroups.answers} || jsonb_build_object(${stepId}::text, ${JSON.stringify(fields)}::jsonb)`,
      completedSteps: completed,
      updatedAt: new Date(),
    })
    .where(eq(studentGroups.id, group.id))

  revalidatePath('/learn')
  if (!meetsRequirement) {
    return { error: 'Saved, but you need to explain how AND why for at least 3 parts to finish this step.' }
  }
  return { ok: true, savedAt: Date.now() }
}

export async function saveGameConfig(config: unknown): Promise<FormState> {
  const group = await getCurrentGroup()
  if (!group) return { error: 'Your group session expired. Re-enter your group code on the home page.' }
  const clean = sanitizeConfig(config)
  await db
    .update(studentGroups)
    .set({ gameConfig: clean, updatedAt: new Date() })
    .where(eq(studentGroups.id, group.id))
  revalidatePath('/learn')
  return { ok: true, savedAt: Date.now() }
}
