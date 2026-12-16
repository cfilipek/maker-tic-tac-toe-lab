import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { studentGroups } from '@/lib/db/schema'

const GROUP_COOKIE = 'cte_group'
const TEACHER_COOKIE = 'cte_teacher'
const TEACHER_SESSION_SECONDS = 60 * 60 * 12

// The v0 preview renders inside a cross-site iframe, which needs SameSite=None cookies.
const cookieBase = {
  httpOnly: true,
  secure: true,
  sameSite: (process.env.NODE_ENV === 'development' ? 'none' : 'lax') as 'none' | 'lax',
  path: '/',
}

export const JOIN_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/

export async function setGroupCookie(joinCode: string) {
  const store = await cookies()
  store.set(GROUP_COOKIE, joinCode, { ...cookieBase, maxAge: 60 * 60 * 24 * 120 })
}

export async function clearGroupCookie() {
  const store = await cookies()
  store.delete(GROUP_COOKIE)
}

export async function getCurrentGroup() {
  const store = await cookies()
  const code = store.get(GROUP_COOKIE)?.value
  if (!code || !JOIN_CODE_PATTERN.test(code)) return null
  const [group] = await db.select().from(studentGroups).where(eq(studentGroups.joinCode, code)).limit(1)
  return group ?? null
}

function sessionSecret() {
  const source = process.env.SESSION_SECRET || process.env.DATABASE_URL
  if (!source) throw new Error('SESSION_SECRET or DATABASE_URL must be set')
  return createHash('sha256').update(`cte-teacher:${source}`).digest()
}

function sign(value: string) {
  return createHmac('sha256', sessionSecret()).update(value).digest('base64url')
}

function safeEqual(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function checkTeacherPassword(password: string) {
  const expected = process.env.TEACHER_PASSWORD || 'Maker!1234'
  return safeEqual(password, expected)
}

export async function startTeacherSession() {
  const expires = Math.floor(Date.now() / 1000) + TEACHER_SESSION_SECONDS
  const payload = `teacher.${expires}`
  const store = await cookies()
  store.set(TEACHER_COOKIE, `${payload}.${sign(payload)}`, { ...cookieBase, maxAge: TEACHER_SESSION_SECONDS })
}

export async function endTeacherSession() {
  const store = await cookies()
  store.delete(TEACHER_COOKIE)
}

export async function isTeacher() {
  const store = await cookies()
  const value = store.get(TEACHER_COOKIE)?.value
  if (!value) return false
  const parts = value.split('.')
  if (parts.length !== 3 || parts[0] !== 'teacher') return false
  const payload = `${parts[0]}.${parts[1]}`
  if (!safeEqual(parts[2], sign(payload))) return false
  const expires = Number(parts[1])
  return Number.isFinite(expires) && expires > Date.now() / 1000
}
