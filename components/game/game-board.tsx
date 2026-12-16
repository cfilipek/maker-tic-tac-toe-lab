'use client'

import { useEffect, useState } from 'react'
import { RotateCcw, Timer, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { GameConfig } from '@/lib/game-config'
import { newGame, playMove, skipTurn, type GameState, type Player } from '@/lib/game-engine'

const PLAYER_TEXT = ['text-primary', 'text-player-two'] as const
const PLAYER_BG = ['bg-primary text-primary-foreground', 'bg-player-two text-player-two-foreground'] as const

export function GameBoard({ config }: { config: GameConfig }) {
  const [state, setState] = useState<GameState>(() => newGame(config))
  const [error, setError] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState<number>(config.turnTimer)
  const names: [string, string] = [config.playerOneName, config.playerTwoName]
  const symbols = [config.playerOneSymbol, config.playerTwoSymbol]
  const turnKey = `${state.moves}-${state.turn}`

  useEffect(() => {
    if (!config.turnTimer || state.result) return
    setSecondsLeft(config.turnTimer)
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearInterval(id)
  }, [turnKey, config.turnTimer, state.result])

  useEffect(() => {
    if (config.turnTimer && secondsLeft <= 0 && !state.result) {
      setError(`Time's up! ${names[state.turn]} lost their turn.`)
      setState((s) => skipTurn(s))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft])

  function handleCell(index: number) {
    const { state: next, error: moveError } = playMove(state, config, index, names)
    setError(moveError ?? null)
    setState(next)
  }

  function reset() {
    setState(newGame(config))
    setError(null)
    setSecondsLeft(config.turnTimer)
  }

  const size = config.boardSize
  const canSteal = state.stealsLeft[state.turn] > 0 && state.order[state.turn === 0 ? 1 : 0].length > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2" aria-live="polite">
          {state.result ? (
            <p className="font-heading text-lg font-bold">{state.result.message}</p>
          ) : (
            <p className="flex items-center gap-2 text-base">
              <span className={cn('rounded-md px-2 py-0.5 font-heading text-sm font-bold', PLAYER_BG[state.turn])}>
                {symbols[state.turn]}
              </span>
              <span className="font-medium">{names[state.turn]}&apos;s turn</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {config.turnTimer > 0 && !state.result && (
            <span
              className={cn(
                'flex items-center gap-1 rounded-md bg-muted px-2 py-1 font-mono text-sm',
                secondsLeft <= 2 && 'bg-accent',
              )}
              aria-label={`${secondsLeft} seconds left`}
            >
              <Timer className="size-4" aria-hidden="true" />
              {Math.max(secondsLeft, 0)}s
            </span>
          )}
          {config.steals > 0 && !state.result && (
            <Button
              type="button"
              size="sm"
              variant={state.stealArmed ? 'default' : 'outline'}
              disabled={!canSteal}
              aria-pressed={state.stealArmed}
              onClick={() => setState((s) => ({ ...s, stealArmed: !s.stealArmed }))}
            >
              <Zap aria-hidden="true" />
              Steal ({state.stealsLeft[state.turn]})
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            New game
          </Button>
        </div>
      </div>

      {config.goalMode === 'points' && (
        <div className="flex gap-4 font-mono text-sm">
          {([0, 1] as Player[]).map((p) => (
            <span key={p} className={PLAYER_TEXT[p]}>
              {names[p]}: {state.scores[p]} {state.scores[p] === 1 ? 'line' : 'lines'}
            </span>
          ))}
        </div>
      )}

      <div
        role="grid"
        aria-label={`${config.title} board, ${size} by ${size}`}
        className="mx-auto grid w-full max-w-md gap-1.5 rounded-xl bg-foreground p-1.5"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {state.cells.map((cell, i) => {
          const row = Math.floor(i / size) + 1
          const col = (i % size) + 1
          const label =
            cell === 'blocked'
              ? 'blocked'
              : cell === null
                ? 'empty'
                : `${names[cell]} (${symbols[cell]})`
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`Row ${row}, column ${col}: ${label}`}
              disabled={cell === 'blocked' || Boolean(state.result)}
              onClick={() => handleCell(i)}
              className={cn(
                'flex aspect-square items-center justify-center rounded-md bg-card font-heading font-bold transition-colors',
                size === 3 ? 'text-5xl' : size === 4 ? 'text-4xl' : 'text-3xl',
                cell === null && !state.result && 'hover:bg-muted',
                cell === 'blocked' && 'bg-muted-foreground/70',
                state.lastMove === i && 'ring-4 ring-accent ring-inset',
                state.vanished === i && 'bg-accent/40',
                state.stealArmed && cell === (state.turn === 0 ? 1 : 0) && 'ring-4 ring-primary ring-inset',
              )}
            >
              {typeof cell === 'number' && <span className={PLAYER_TEXT[cell]}>{symbols[cell]}</span>}
            </button>
          )
        })}
      </div>

      <p className="min-h-6 text-center text-sm text-muted-foreground" aria-live="assertive">
        {error ?? (config.gravity && !state.result ? 'Gravity is on: tap any square in a column to drop your mark.' : '')}
      </p>
    </div>
  )
}
