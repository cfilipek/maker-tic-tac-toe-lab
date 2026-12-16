'use client'

import { useState } from 'react'
import { PartyPopper } from 'lucide-react'
import { GAME_PARTS, REFLECTION_QUESTIONS, PART_NAME } from '@/lib/lesson'
import { modifiedParts, type GameConfig } from '@/lib/game-config'
import { cn } from '@/lib/utils'
import { ModLab } from '@/components/game/mod-lab'
import { GameBoard } from '@/components/game/game-board'
import { SectionHeading, StepForm, TextField } from '@/components/lesson/step-form'
import type { StepProps } from '@/components/lesson/steps-learn'

type BuildProps = StepProps & { config: GameConfig }

export function DesignStep({ answers, onNext, config }: BuildProps) {
  const modded = modifiedParts(config)
  const [open, setOpen] = useState<string[]>(() =>
    GAME_PARTS.filter((p) => answers[`${p.id}_how`] || modded.includes(p.id)).map((p) => p.id),
  )

  return (
    <div className="flex flex-col gap-10">
      <SectionHeading eyebrow="Design" title="Build your mod in the Mod Lab">
        <p>
          Change <strong className="text-foreground">at least 3 of the 6 parts</strong>. Try settings, play a few
          rounds right here, and save when your group agrees. Iterate for 15 to 30 minutes.
        </p>
      </SectionHeading>

      <ModLab initialConfig={config} />

      <section aria-labelledby="explain-mods" className="flex flex-col gap-6">
        <SectionHeading title="Which parts did you modify?">
          <p>
            For each part you changed, explain <em>how</em> you modified it and <em>why</em> it makes the game more
            amusing, appealing, or addicting. Your saved game currently modifies:{' '}
            <strong className="text-foreground">
              {modded.length ? modded.map((p) => PART_NAME[p]).join(', ') : 'nothing yet'}
            </strong>
            .
          </p>
        </SectionHeading>

        <StepForm stepId="design" onNext={onNext}>
          <TextField single name="game_title" label="Your game's name" defaultValue={answers.game_title ?? config.title} />
          <div className="flex flex-col gap-3">
            {GAME_PARTS.map((part) => {
              const isOpen = open.includes(part.id)
              return (
                <div key={part.id} className={cn('rounded-xl border bg-card', isOpen && 'border-primary')}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`explain-${part.id}`}
                    onClick={() =>
                      setOpen((o) => (o.includes(part.id) ? o.filter((id) => id !== part.id) : [...o, part.id]))
                    }
                    className="flex w-full items-center justify-between gap-3 p-4 text-left"
                  >
                    <span className="font-heading text-lg font-bold">{part.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {modded.includes(part.id) ? 'Modded in your game' : isOpen ? 'Hide' : 'I changed this'}
                    </span>
                  </button>
                  <div id={`explain-${part.id}`} hidden={!isOpen} className="grid gap-4 px-4 pb-4 md:grid-cols-2">
                    <TextField
                      name={`${part.id}_how`}
                      label="How did you modify it?"
                      defaultValue={answers[`${part.id}_how`]}
                    />
                    <TextField
                      name={`${part.id}_why`}
                      label="How does it make the game more amusing, appealing, or addicting?"
                      defaultValue={answers[`${part.id}_why`]}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </StepForm>
      </section>
    </div>
  )
}

export function PlaytestStep({ answers, onNext, config }: BuildProps) {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Playtest" title={`Playtest: ${config.title}`}>
        <p>
          Play at least 3 rounds inside your group, then trade devices with another group so classmates can try it. Watch
          their faces. Where do they get confused? When do they ask for a rematch?
        </p>
      </SectionHeading>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4">
          <GameBoard config={config} />
        </div>
        <StepForm stepId="playtest" onNext={onNext}>
          <TextField single name="rounds" label="How many rounds did you playtest?" defaultValue={answers.rounds} />
          <TextField
            name="tester_feedback"
            label="What did your playtesters say or do? (Quotes are great.)"
            defaultValue={answers.tester_feedback}
            rows={4}
          />
          <TextField
            name="changes_made"
            label="What did you change (iterate) after playtesting?"
            hint="Go back to the Design step to update your game if needed."
            defaultValue={answers.changes_made}
            rows={3}
          />
        </StepForm>
      </div>
    </div>
  )
}

export function ReflectStep({ answers, onNext, done }: StepProps & { done: boolean }) {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Reflect" title="Reflect and get ready to present">
        <p>Answer these as a group. Be ready to talk about them during your presentation.</p>
      </SectionHeading>
      {done && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-primary bg-card p-4">
          <PartyPopper className="size-6 text-primary" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Mission complete.</strong> Your teacher can see all of your work. Nice job, game designers.
          </p>
        </div>
      )}
      <StepForm stepId="reflect" onNext={onNext} submitLabel="Save reflection">
        {REFLECTION_QUESTIONS.map((q, i) => (
          <TextField key={q.id} name={q.id} label={`${i + 1}. ${q.label}`} defaultValue={answers[q.id]} rows={3} required />
        ))}
        <div className="flex flex-col gap-3 rounded-xl border bg-accent/40 p-5">
          <h3 className="font-heading text-lg font-bold">What we learned so far</h3>
          <p className="text-sm leading-relaxed">Can we define the 6 parts of a game? Can we make a game more engaging?</p>
          <TextField
            name="engaging_statement"
            label="Finish the sentence: We can make an engaging game if we can..."
            defaultValue={answers.engaging_statement}
            rows={2}
          />
        </div>
      </StepForm>
    </div>
  )
}
