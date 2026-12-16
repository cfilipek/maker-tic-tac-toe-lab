'use client'

import { useActionState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { saveStep, type FormState } from '@/app/actions/group'
import type { StepId } from '@/lib/lesson'

export function StepForm({
  stepId,
  onNext,
  submitLabel = 'Save & continue',
  children,
}: {
  stepId: StepId
  onNext: () => void
  submitLabel?: string
  children: React.ReactNode
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await saveStep(stepId, prev, formData)
    if (result.ok) onNext()
    return result
  }, {})

  return (
    <form action={action} className="flex flex-col gap-6">
      {children}
      <div className="flex flex-col items-start gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" aria-live="polite" className={cn('text-sm', state.error ? 'text-destructive' : 'text-muted-foreground')}>
          {state.error ?? 'Your answers save to your group when you continue.'}
        </p>
        <Button type="submit" size="lg" className="h-11 px-5 text-base" disabled={pending}>
          {pending ? 'Saving...' : submitLabel}
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}

export function TextField({
  name,
  label,
  hint,
  defaultValue,
  rows = 3,
  single = false,
  required = false,
}: {
  name: string
  label: string
  hint?: string
  defaultValue?: string
  rows?: number
  single?: boolean
  required?: boolean
}) {
  const id = `field-${name}`
  const className =
    'w-full rounded-lg border border-input bg-background px-3 py-2 text-base leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium leading-relaxed">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {single ? (
        <input
          id={id}
          name={name}
          defaultValue={defaultValue}
          maxLength={2000}
          required={required}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(className, 'h-11')}
        />
      ) : (
        <textarea
          id={id}
          name={name}
          defaultValue={defaultValue}
          rows={rows}
          maxLength={2000}
          required={required}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={className}
        />
      )}
    </div>
  )
}

export function SectionHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <p className="font-mono text-xs uppercase tracking-widest text-primary">{eyebrow}</p>}
      <h2 className="font-heading text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{title}</h2>
      {children && <div className="max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">{children}</div>}
    </div>
  )
}
