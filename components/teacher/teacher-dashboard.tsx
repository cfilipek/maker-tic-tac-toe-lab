'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, LogOut, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  BANDS,
  GAME_PARTS,
  PART_NAME,
  QUIZ,
  REFLECTION_QUESTIONS,
  ROLES,
  STEPS,
  quizScore,
  writtenParts,
} from '@/lib/lesson'
import { modifiedParts, type GameConfig } from '@/lib/game-config'
import type { Answers } from '@/lib/db/schema'
import { deleteGroup, teacherLogout } from '@/app/actions/teacher'
import { GameBoard } from '@/components/game/game-board'

export type GroupSummary = {
  id: number
  band: string
  groupName: string
  members: string
  joinCode: string
  completedSteps: number[]
  answers: Answers
  config: GameConfig
  hasSavedGame: boolean
  updatedAt: string
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function AnswerBlock({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap text-sm leading-relaxed">
        {value?.trim() ? value : <span className="text-muted-foreground italic">No answer</span>}
      </dd>
    </div>
  )
}

function GroupDetail({ group }: { group: GroupSummary }) {
  const a = group.answers
  const [showGame, setShowGame] = useState(false)
  const modded = modifiedParts(group.config)
  return (
    <div className="flex flex-col gap-6 border-t p-5">
      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Roles &amp; warm-up</h4>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <AnswerBlock key={r.id} label={r.name} value={a.intro?.[r.id]} />
          ))}
        </dl>
        <dl>
          <AnswerBlock label="Favorite game" value={a.intro?.favorite_game} />
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Vocabulary check: {quizScore(a.parts)} / {QUIZ.length}</h4>
        <ul className="flex flex-wrap gap-2 text-xs">
          {QUIZ.map((q, i) => {
            const given = a.parts?.[q.id]
            const correct = given === q.answer
            return (
              <li
                key={q.id}
                className={cn('rounded-md border px-2 py-1', given ? (correct ? 'border-primary' : 'border-destructive text-destructive') : '')}
              >
                Q{i + 1}: {given ? PART_NAME[given as keyof typeof PART_NAME] ?? given : 'blank'}
                {given && !correct && ` (should be ${PART_NAME[q.answer]})`}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Classic Tic Tac Toe breakdown</h4>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_PARTS.map((p) => (
            <AnswerBlock key={p.id} label={p.name} value={a.breakdown?.[p.id]} />
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Modding brainstorm</h4>
        <dl className="grid gap-4 sm:grid-cols-2">
          <AnswerBlock label="Mod example" value={a.modding?.mod_example} />
          <AnswerBlock label="Brainstorm" value={a.modding?.brainstorm} />
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-heading font-bold">
            Their game: {a.design?.game_title || group.config.title}
          </h4>
          {group.hasSavedGame && (
            <Button type="button" variant="outline" size="sm" onClick={() => setShowGame((s) => !s)}>
              {showGame ? 'Hide game' : 'Play their game'}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Mod Lab settings change:{' '}
          <span className="text-foreground">{modded.length ? modded.map((p) => PART_NAME[p]).join(', ') : 'nothing yet'}</span>
        </p>
        {showGame && (
          <div className="max-w-md rounded-xl border bg-card p-4">
            <GameBoard config={group.config} />
          </div>
        )}
        <dl className="grid gap-4 md:grid-cols-2">
          {GAME_PARTS.filter((p) => a.design?.[`${p.id}_how`] || a.design?.[`${p.id}_why`]).map((p) => (
            <div key={p.id} className="flex flex-col gap-3 rounded-lg border bg-card p-3">
              <p className="font-heading font-bold">{p.name}</p>
              <AnswerBlock label="How they modified it" value={a.design?.[`${p.id}_how`]} />
              <AnswerBlock label="Why it is more engaging" value={a.design?.[`${p.id}_why`]} />
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Playtest</h4>
        <dl className="grid gap-4 sm:grid-cols-3">
          <AnswerBlock label="Rounds" value={a.playtest?.rounds} />
          <AnswerBlock label="Tester feedback" value={a.playtest?.tester_feedback} />
          <AnswerBlock label="Changes made" value={a.playtest?.changes_made} />
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h4 className="font-heading font-bold">Reflection</h4>
        <dl className="grid gap-4 sm:grid-cols-2">
          {REFLECTION_QUESTIONS.map((q) => (
            <AnswerBlock key={q.id} label={q.label} value={a.reflect?.[q.id]} />
          ))}
          <AnswerBlock label="We can make an engaging game if we can..." value={a.reflect?.engaging_statement} />
        </dl>
      </section>

      <form
        action={deleteGroup}
        onSubmit={(e) => {
          if (!window.confirm(`Delete ${group.groupName}? This removes all of their work.`)) e.preventDefault()
        }}
        className="flex justify-end"
      >
        <input type="hidden" name="id" value={group.id} />
        <Button type="submit" variant="destructive" size="sm">
          <Trash2 aria-hidden="true" />
          Delete group
        </Button>
      </form>
    </div>
  )
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(field)
    return ok
  }
}

function CopyCodeButton({ code, groupName }: { code: string; groupName: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function handleCopy() {
    const ok = await copyText(code)
    setStatus(ok ? 'copied' : 'failed')
    window.setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy group code ${code} for ${groupName}`}
      className={cn(
        'flex items-center justify-between gap-3 border-t px-4 py-3 text-left transition-colors hover:bg-muted sm:w-44 sm:flex-col sm:items-start sm:justify-center sm:gap-1 sm:border-t-0 sm:border-l',
        status === 'copied' && 'bg-accent hover:bg-accent',
      )}
    >
      <span className="text-xs text-muted-foreground">Group code</span>
      <span className="flex items-center gap-2">
        <span className="font-mono text-base font-semibold tracking-wider">{code}</span>
        {status === 'copied' ? (
          <Check className="size-4 text-foreground" aria-hidden="true" />
        ) : (
          <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <span role="status" aria-live="polite" className="text-xs font-medium">
        {status === 'copied' ? 'Copied!' : status === 'failed' ? 'Press Ctrl+C to copy' : <span className="sr-only">Ready</span>}
      </span>
    </button>
  )
}

function GroupRow({ group }: { group: GroupSummary }) {
  const [open, setOpen] = useState(false)
  const done = group.completedSteps.length
  const explained = writtenParts(group.answers.design).length
  const modded = modifiedParts(group.config).length
  const nextStep = STEPS.find((_, i) => !group.completedSteps.includes(i))
  const meetsGoal = explained >= 3 && modded >= 3

  return (
    <li className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-col sm:flex-row sm:items-stretch">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="grid flex-1 gap-3 p-4 text-left md:grid-cols-12 md:items-center"
      >
        <div className="md:col-span-4">
          <p className="font-heading text-lg font-bold">{group.groupName}</p>
          <p className="text-sm text-muted-foreground">{group.members}</p>
        </div>
        <div className="flex flex-col gap-1.5 md:col-span-3">
          <div className="flex gap-1" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span
                key={s.id}
                title={s.short}
                className={cn('h-2 flex-1 rounded-full', group.completedSteps.includes(i) ? 'bg-primary' : 'bg-muted')}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {done}/{STEPS.length} steps {nextStep ? `· on ${nextStep.short}` : '· finished'}
          </p>
        </div>
        <div className="text-sm md:col-span-2">
          <span className={cn('rounded-md px-2 py-1 font-medium', meetsGoal ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
            {Math.min(modded, explained)}/3+ parts
          </span>
        </div>
        <div className="text-xs text-muted-foreground md:col-span-2">
          <p>Last active</p>
          <p>{formatTime(group.updatedAt)}</p>
        </div>
        <ChevronDown
          className={cn('size-5 justify-self-end text-muted-foreground transition-transform md:col-span-1', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
        <CopyCodeButton code={group.joinCode} groupName={group.groupName} />
      </div>
      {open && <GroupDetail group={group} />}
    </li>
  )
}

export function TeacherDashboard({ groups }: { groups: GroupSummary[] }) {
  const [band, setBand] = useState<string>('all')
  const visible = band === 'all' ? groups : groups.filter((g) => g.band === band)
  const bandGroups = band === 'all' ? BANDS.map((b) => ({ band: b, list: visible.filter((g) => g.band === b) })) : [{ band, list: visible }]

  return (
    <div className="graph-paper min-h-dvh">
      <header className="border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Unit 4: Video Games</p>
            <h1 className="font-heading text-2xl font-extrabold">Teacher dashboard</h1>
          </div>
          <form action={teacherLogout}>
            <Button type="submit" variant="outline">
              <LogOut aria-hidden="true" />
              Log out
            </Button>
          </form>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(['all', ...BANDS] as string[]).map((b) => {
            const list = b === 'all' ? groups : groups.filter((g) => g.band === b)
            const finished = list.filter((g) => g.completedSteps.length >= STEPS.length).length
            return (
              <button
                key={b}
                type="button"
                onClick={() => setBand(b)}
                aria-pressed={band === b}
                className={cn(
                  'flex flex-col gap-1 rounded-xl border p-4 text-left transition-colors',
                  band === b ? 'border-foreground bg-foreground text-background' : 'bg-card hover:bg-muted',
                )}
              >
                <span className="font-heading text-lg font-bold">{b === 'all' ? 'All bands' : `Band ${b}`}</span>
                <span className={cn('text-sm', band === b ? 'opacity-80' : 'text-muted-foreground')}>
                  {list.length} {list.length === 1 ? 'group' : 'groups'} &middot; {finished} finished
                </span>
              </button>
            )
          })}
        </div>

        {bandGroups.map(({ band: b, list }) => (
          <section key={b} aria-labelledby={`band-${b}`} className="flex flex-col gap-3">
            <h2 id={`band-${b}`} className="font-heading text-xl font-bold">
              Band {b}
            </h2>
            {list.length === 0 ? (
              <p className="rounded-xl border border-dashed bg-card p-6 text-sm text-muted-foreground">
                No groups have joined Band {b} yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {list.map((g) => (
                  <GroupRow key={g.id} group={g} />
                ))}
              </ul>
            )}
          </section>
        ))}
        <p className="text-xs text-muted-foreground">
          Steps: {STEPS.map((s, i) => `${i + 1}. ${s.short}`).join(' · ')}. &ldquo;Parts&rdquo; counts parts that are both
          changed in the Mod Lab and explained in writing.
        </p>
      </main>
    </div>
  )
}
