'use client'

import { useActionState, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { BANDS } from '@/lib/lesson'
import { createGroup, resumeGroup, type FormState } from '@/app/actions/group'

const inputClass =
  'h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function JoinPanel() {
  const [mode, setMode] = useState<'new' | 'resume'>('new')
  const [createState, createAction, creating] = useActionState<FormState, FormData>(createGroup, {})
  const [resumeState, resumeAction, resuming] = useActionState<FormState, FormData>(resumeGroup, {})

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm">
      <div role="tablist" aria-label="Start or continue" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {(['new', 'resume'] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              'rounded-md py-2 text-sm font-medium transition-colors',
              mode === m ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {m === 'new' ? 'New group' : 'I have a group code'}
          </button>
        ))}
      </div>

      {mode === 'new' ? (
        <form action={createAction} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Class band</legend>
            <div className="grid grid-cols-3 gap-2">
              {BANDS.map((band) => (
                <label
                  key={band}
                  className="flex cursor-pointer items-center justify-center rounded-lg border border-input py-3 font-heading text-xl font-bold transition-colors hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input type="radio" name="band" value={band} required className="sr-only" />
                  Band {band}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Group name
            <input name="groupName" required minLength={2} maxLength={40} placeholder="The Grid Lords" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Group members
            <input
              name="members"
              required
              minLength={2}
              maxLength={300}
              placeholder="Maya, Jordan, Luis, Ava"
              className={inputClass}
            />
          </label>
          {createState.error && (
            <p role="alert" className="text-sm text-destructive">
              {createState.error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-11 text-base" disabled={creating}>
            {creating ? 'Creating...' : 'Start Unit 4'}
            <ArrowRight aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <form action={resumeAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Group code
            <input
              name="joinCode"
              required
              autoComplete="off"
              placeholder="ABCD2345"
              className={cn(inputClass, 'font-mono uppercase tracking-widest')}
            />
          </label>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your code is shown at the top of your group&apos;s page. Your teacher can also look it up.
          </p>
          {resumeState.error && (
            <p role="alert" className="text-sm text-destructive">
              {resumeState.error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-11 text-base" disabled={resuming}>
            {resuming ? 'Finding group...' : 'Continue'}
            <ArrowRight aria-hidden="true" />
          </Button>
        </form>
      )}
    </div>
  )
}
