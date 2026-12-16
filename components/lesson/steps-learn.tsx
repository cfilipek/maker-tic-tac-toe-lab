'use client'

import { GAME_PARTS, QUIZ, ROLES } from '@/lib/lesson'
import { SectionHeading, StepForm, TextField } from '@/components/lesson/step-form'

export type StepProps = {
  answers: Record<string, string>
  onNext: () => void
}

export function IntroStep({ answers, onNext }: StepProps) {
  const plan = [
    'Learn the 6 parts of a game.',
    'Break down classic Tic Tac Toe into those 6 parts.',
    'Learn what modding is and brainstorm ideas.',
    'Design and build your mod by changing 3 or more parts.',
    'Playtest with your group and classmates.',
    'Reflect and present your game.',
  ]
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Lesson 4.02" title="Redesigning a classic to be more engaging">
        <p>
          <strong className="text-foreground">Learning target:</strong> I can playtest and &ldquo;mod&rdquo; a game in
          order to identify what my target audience (my class) finds most engaging about games.
        </p>
      </SectionHeading>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <h3 className="font-heading text-lg font-bold">The plan</h3>
          <ol className="flex flex-col gap-2">
            {plan.map((item, i) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed">
                <span className="font-mono text-primary">{i + 1}.</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border bg-accent/40 p-5">
          <h3 className="font-heading text-lg font-bold">By the end, your group will...</h3>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed">
            <li>Modify 3 or more parts of Tic Tac Toe to make it more engaging.</li>
            <li>Show you understand the new game design vocabulary.</li>
            <li>Have a playable game ready for playtest day.</li>
          </ul>
        </div>
      </div>

      <StepForm stepId="intro" onNext={onNext}>
        <div className="flex flex-col gap-4">
          <h3 className="font-heading text-xl font-bold">Assign your roles</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Groups of 3 to 4. In a group of 3, one person takes two roles.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {ROLES.map((role) => (
              <TextField key={role.id} single name={role.id} label={role.name} hint={role.job} defaultValue={answers[role.id]} />
            ))}
          </div>
        </div>
        <TextField
          name="favorite_game"
          label="Warm-up: Name a game (video, board, or playground) your whole group enjoys. What makes it fun?"
          defaultValue={answers.favorite_game}
        />
      </StepForm>
    </div>
  )
}

export function PartsStep({ answers, onNext }: StepProps) {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Vocabulary" title="Every game is built from 6 parts">
        <p>Change any one of these and you have a different game. That is the secret to modding.</p>
      </SectionHeading>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAME_PARTS.map((part) => (
          <article key={part.id} className="flex flex-col gap-2 rounded-xl border bg-card p-5">
            <h3 className="font-heading text-2xl font-extrabold">{part.name}</h3>
            <p className="font-medium leading-relaxed">{part.question}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Examples: </span>
              {part.examples}
            </p>
          </article>
        ))}
      </div>

      <section aria-labelledby="pacman-heading" className="flex flex-col gap-4">
        <h3 id="pacman-heading" className="font-heading text-xl font-bold">
          Example: the 6 parts of Pac-Man
        </h3>
        <div className="overflow-hidden rounded-xl border bg-card">
          <dl className="divide-y">
            {GAME_PARTS.map((part) => (
              <div key={part.id} className="grid gap-1 p-4 sm:grid-cols-4 sm:gap-4">
                <dt className="font-heading font-bold">{part.name}</dt>
                <dd className="text-sm leading-relaxed sm:col-span-3">
                  <ul className="flex flex-col gap-1">
                    {part.pacman.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <StepForm stepId="parts" onNext={onNext}>
        <div className="flex flex-col gap-2">
          <h3 className="font-heading text-xl font-bold">Quick check: name the part</h3>
          <p className="text-sm text-muted-foreground">Decide as a group. Your teacher will see your score.</p>
        </div>
        <div className="flex flex-col gap-4">
          {QUIZ.map((q, i) => (
            <fieldset key={q.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
              <legend className="sr-only">Question {i + 1}</legend>
              <p className="font-medium leading-relaxed">
                <span className="font-mono text-primary">Q{i + 1}. </span>
                {q.prompt}
              </p>
              <div className="flex flex-wrap gap-2">
                {GAME_PARTS.map((part) => (
                  <label
                    key={part.id}
                    className="cursor-pointer rounded-lg border border-input px-3 py-1.5 text-sm transition-colors hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={part.id}
                      defaultChecked={answers[q.id] === part.id}
                      required
                      className="sr-only"
                    />
                    {part.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </StepForm>
    </div>
  )
}

export function BreakdownStep({ answers, onNext }: StepProps) {
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Analyze" title="Break down classic Tic Tac Toe">
        <p>
          Before you can change a game, you need to know how it works. Describe each part of regular Tic Tac Toe in your
          own words. Stuck? Peek at the hint, but write your own answer first.
        </p>
      </SectionHeading>
      <StepForm stepId="breakdown" onNext={onNext}>
        <div className="grid gap-4 md:grid-cols-2">
          {GAME_PARTS.map((part) => (
            <div key={part.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
              <TextField name={part.id} label={`${part.name}: ${part.question}`} defaultValue={answers[part.id]} rows={2} required />
              <details className="text-sm text-muted-foreground">
                <summary className="cursor-pointer select-none font-medium text-primary">Show a hint</summary>
                <p className="mt-2 leading-relaxed">{part.ticTacToe}</p>
              </details>
            </div>
          ))}
        </div>
      </StepForm>
    </div>
  )
}

export function ModdingStep({ answers, onNext }: StepProps) {
  const examples = [
    {
      name: 'Counter-Strike',
      detail: 'Started in 1999 as a fan-made mod of Half-Life. It became so popular it turned into its own game series.',
    },
    {
      name: 'Dota',
      detail: 'Began as a custom map for Warcraft III. Players changed the space, goal, and rules and created a whole new genre.',
    },
    {
      name: 'Minecraft mods',
      detail: 'Players add new components (blocks, creatures), new mechanics, and new challenges to the same world.',
    },
    {
      name: 'House rules',
      detail: 'Ever played Monopoly where Free Parking pays out cash? That is a mod to the rules, no computer needed.',
    },
  ]
  const threeAs = [
    { word: 'Amusing', meaning: 'It is funny, surprising, or silly in a good way.' },
    { word: 'Appealing', meaning: 'It looks and feels good. People want to try it.' },
    { word: 'Addicting', meaning: 'People want to play "just one more round."' },
  ]
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading eyebrow="Intro to modding" title="A mod is a game someone changed on purpose">
        <p>
          <strong className="text-foreground">Modding</strong> (short for modifying) means taking an existing game and
          changing one or more of its parts to create a new experience. Game designers mod to fix problems, add
          surprise, or make a game more engaging for a specific audience.
        </p>
      </SectionHeading>

      <div className="grid gap-4 sm:grid-cols-2">
        {examples.map((ex) => (
          <article key={ex.name} className="flex flex-col gap-1 rounded-xl border bg-card p-5">
            <h3 className="font-heading text-lg font-bold">{ex.name}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{ex.detail}</p>
          </article>
        ))}
      </div>

      <section aria-labelledby="three-as" className="flex flex-col gap-4 rounded-xl border bg-accent/40 p-5">
        <h3 id="three-as" className="font-heading text-xl font-bold">
          A good mod makes a game more...
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {threeAs.map((a) => (
            <div key={a.word} className="flex flex-col gap-1">
              <p className="font-heading text-2xl font-extrabold">{a.word}</p>
              <p className="text-sm leading-relaxed">{a.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="mod-tips" className="flex flex-col gap-3">
        <h3 id="mod-tips" className="font-heading text-xl font-bold">
          How designers mod (design thinking)
        </h3>
        <ul className="grid gap-3 text-sm leading-relaxed sm:grid-cols-3">
          <li className="rounded-xl border bg-card p-4">
            <strong className="block font-heading text-base">Ideate</strong>
            Go wild. List lots of ideas before judging any of them.
          </li>
          <li className="rounded-xl border bg-card p-4">
            <strong className="block font-heading text-base">Iterate</strong>
            Pick the best ideas, try them, and change them when they do not work.
          </li>
          <li className="rounded-xl border bg-card p-4">
            <strong className="block font-heading text-base">Playtest</strong>
            Have real players try it. Watch what makes them laugh, groan, or want a rematch.
          </li>
        </ul>
      </section>

      <StepForm stepId="modding" onNext={onNext}>
        <TextField
          name="mod_example"
          label="Name a game you have seen modded (or one you would love to mod). What part of the game would you change?"
          defaultValue={answers.mod_example}
        />
        <TextField
          name="brainstorm"
          label="Ideate: Spend 10+ minutes listing at least 5 wild ways to change Tic Tac Toe."
          hint="Think about every part: a bigger board? A new way to win? Pieces that move? A timer?"
          defaultValue={answers.brainstorm}
          rows={6}
          required
        />
      </StepForm>
    </div>
  )
}
