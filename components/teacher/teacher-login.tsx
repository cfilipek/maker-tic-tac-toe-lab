'use client'

import { useActionState } from 'react'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { teacherLogin, type LoginState } from '@/app/actions/teacher'

export function TeacherLogin() {
  const [state, action, pending] = useActionState<LoginState, FormData>(teacherLogin, {})
  return (
    <main className="graph-paper flex min-h-dvh items-center justify-center px-5">
      <form action={action} className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-2">
          <span className="flex size-10 items-center justify-center rounded-lg bg-foreground text-background">
            <Lock className="size-5" aria-hidden="true" />
          </span>
          <h1 className="font-heading text-2xl font-extrabold">Teacher dashboard</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Enter the teacher password to see every group&apos;s progress in Bands C, E, and F.
          </p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Password
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="h-11 rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
          {pending ? 'Checking...' : 'Log in'}
        </Button>
        <a href="/" className="text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
          Back to student site
        </a>
      </form>
    </main>
  )
}
