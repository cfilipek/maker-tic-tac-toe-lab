'use client'

import { useState } from 'react'
import { Check, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STEPS } from '@/lib/lesson'
import type { GameConfig } from '@/lib/game-config'
import type { Answers } from '@/lib/db/schema'
import { leaveGroup } from '@/app/actions/group'
import { BreakdownStep, IntroStep, ModdingStep, PartsStep } from '@/components/lesson/steps-learn'
import { DesignStep, PlaytestStep, ReflectStep } from '@/components/lesson/steps-build'

type Props = {
  band: string
  groupName: string
  members: string
  joinCode: string
  completedSteps: number[]
  answers: Answers
  config: GameConfig
}

export function LessonFlow({ band, groupName, members, joinCode, completedSteps, answers, config }: Props) {
  const firstOpen = STEPS.findIndex((_, i) => !completedSteps.includes(i))
  const [current, setCurrent] = useState(firstOpen === -1 ? STEPS.length - 1 : firstOpen)
  const step = STEPS[current]
  const stepAnswers = answers[step.id] ?? {}
  const allDone = completedSteps.length >= STEPS.length

  function goTo(index: number) {
    setCurrent(Math.max(0, Math.min(STEPS.length - 1, index)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const next = () => goTo(current + 1)

  return (
    <div className="graph-paper min-h-dvh">
      <header className="border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex flex-col">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Band {band} &middot; Unit 4: Video Games
            </p>
            <p className="font-heading text-lg font-bold leading-tight">{groupName}</p>
            <p className="text-sm text-muted-foreground">{members}</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm">
              <span className="text-muted-foreground">Group code </span>
              <span className="rounded-md bg-accent px-2 py-1 font-mono font-bold tracking-widest">{joinCode}</span>
            </p>
            <form action={leaveGroup}>
              <button
                type="submit"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                aria-label="Switch group"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Switch group</span>
              </button>
            </form>
          </div>
        </div>
        <nav aria-label="Lesson steps" className="mx-auto max-w-6xl overflow-x-auto px-5">
          <ol className="flex min-w-max gap-1 pb-2">
            {STEPS.map((s, i) => {
              const done = completedSteps.includes(i)
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === current ? 'step' : undefined}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      i === current ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-5 items-center justify-center rounded-full border text-xs',
                        done && 'border-primary bg-primary text-primary-foreground',
                      )}
                      aria-hidden="true"
                    >
                      {done ? <Check className="size-3" /> : i + 1}
                    </span>
                    {s.short}
                    {done && <span className="sr-only">(complete)</span>}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="rounded-2xl border bg-background/95 p-5 md:p-10">
          {step.id === 'intro' && <IntroStep answers={stepAnswers} onNext={next} />}
          {step.id === 'parts' && <PartsStep answers={stepAnswers} onNext={next} />}
          {step.id === 'breakdown' && <BreakdownStep answers={stepAnswers} onNext={next} />}
          {step.id === 'modding' && <ModdingStep answers={stepAnswers} onNext={next} />}
          {step.id === 'design' && <DesignStep answers={stepAnswers} onNext={next} config={config} />}
          {step.id === 'playtest' && (
            <PlaytestStep key={JSON.stringify(config)} answers={stepAnswers} onNext={next} config={config} />
          )}
          {step.id === 'reflect' && <ReflectStep answers={stepAnswers} onNext={() => {}} done={allDone} />}
        </div>
      </main>
    </div>
  )
}
