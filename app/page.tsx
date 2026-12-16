import { redirect } from 'next/navigation'
import { getCurrentGroup } from '@/lib/session'
import { GAME_PARTS } from '@/lib/lesson'
import { JoinPanel } from '@/components/landing/join-panel'
import { ClassicBoard } from '@/components/landing/classic-board'

export default async function HomePage() {
  const group = await getCurrentGroup()
  if (group) redirect('/learn')

  return (
    <main className="graph-paper min-h-dvh">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-10 md:py-16">
        <header>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            CTE Foundations &middot; Unit 4: Video Games
          </p>
        </header>

        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h1 className="font-heading text-5xl font-extrabold leading-none tracking-tight text-balance md:text-7xl">
              Mod <span className="highlight">Tic Tac Toe.</span>
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
              Everyone knows Tic Tac Toe, and everyone knows it gets boring fast. Your group will learn the 6 parts of a
              game, then change at least 3 of them to make it more amusing, appealing, or addicting.
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="The 6 parts of a game">
              {GAME_PARTS.map((part) => (
                <li key={part.id} className="rounded-full border bg-card px-3 py-1 text-sm font-medium">
                  {part.name}
                </li>
              ))}
            </ul>
            <JoinPanel />
          </div>
          <div className="hidden lg:block">
            <ClassicBoard />
          </div>
        </section>
      </div>
    </main>
  )
}
