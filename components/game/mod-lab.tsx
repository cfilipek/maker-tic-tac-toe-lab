'use client'

import { useState, useTransition } from 'react'
import { Check, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DEFAULT_CONFIG, SYMBOLS, modifiedParts, sanitizeConfig, type GameConfig } from '@/lib/game-config'
import { GAME_PARTS, type PartId } from '@/lib/lesson'
import { saveGameConfig } from '@/app/actions/group'
import { GameBoard } from '@/components/game/game-board'

type Option<T> = { value: T; label: string }

function ChoiceGroup<T extends string | number | boolean>({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string
  name: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <label
              key={String(option.value)}
              className={cn(
                'cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                checked ? 'border-foreground bg-foreground text-background' : 'border-input bg-card hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={checked}
                onChange={() => onChange(option.value)}
              />
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function PartPanel({ part, modified, children }: { part: PartId; modified: boolean; children: React.ReactNode }) {
  const info = GAME_PARTS.find((p) => p.id === part)
  return (
    <section
      aria-labelledby={`lab-${part}`}
      className={cn('flex flex-col gap-4 rounded-xl border bg-card p-4', modified && 'border-primary')}
    >
      <div className="flex items-center justify-between gap-2">
        <h4 id={`lab-${part}`} className="font-heading text-lg font-bold">
          {info?.name}
        </h4>
        {modified ? (
          <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
            <Check className="size-3" aria-hidden="true" /> Modded
          </span>
        ) : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Classic</span>
        )}
      </div>
      {children}
    </section>
  )
}

export function ModLab({ initialConfig }: { initialConfig: GameConfig }) {
  const [config, setConfig] = useState<GameConfig>(initialConfig)
  const [savedJson, setSavedJson] = useState(JSON.stringify(initialConfig))
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const modded = modifiedParts(config)
  const dirty = JSON.stringify(config) !== savedJson

  function update<K extends keyof GameConfig>(key: K, value: GameConfig[K]) {
    setConfig((c) => sanitizeConfig({ ...c, [key]: value }))
  }

  function save() {
    startTransition(async () => {
      const result = await saveGameConfig(config)
      if (result.error) setMessage(result.error)
      else {
        setSavedJson(JSON.stringify(config))
        setMessage('Game saved!')
      }
    })
  }

  const winOptions = ([3, 4, 5] as const)
    .filter((n) => n <= config.boardSize)
    .map((n) => ({ value: n, label: `${n} in a row` }))
  const symbolOptions = SYMBOLS.map((s) => ({ value: s as string, label: s }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-end md:justify-between">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
          Game title
          <input
            value={config.title}
            maxLength={60}
            onChange={(e) => setConfig((c) => ({ ...c, title: e.target.value }))}
            onBlur={() => setConfig((c) => sanitizeConfig(c))}
            className="h-10 rounded-lg border border-input bg-background px-3 font-heading text-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </label>
        <div className="flex items-center gap-3">
          <p className="text-sm">
            <span className={cn('font-heading text-2xl font-bold', modded.length >= 3 ? 'text-primary' : '')}>
              {modded.length}
            </span>
            <span className="text-muted-foreground"> / 6 parts modded {modded.length < 3 && '(need 3+)'}</span>
          </p>
          <Button type="button" onClick={save} disabled={pending || !dirty} size="lg">
            <Save aria-hidden="true" />
            {pending ? 'Saving...' : dirty ? 'Save game' : 'Saved'}
          </Button>
        </div>
      </div>
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-3">
          <PartPanel part="goal" modified={modded.includes('goal')}>
            <ChoiceGroup
              label="How do you win?"
              name="goalMode"
              value={config.goalMode}
              onChange={(v) => update('goalMode', v)}
              options={[
                { value: 'line', label: 'Make a line' },
                { value: 'avoid', label: 'Avoid a line' },
                { value: 'points', label: 'Most lines' },
              ]}
            />
            <ChoiceGroup
              label="Line length"
              name="winLength"
              value={config.winLength}
              onChange={(v) => update('winLength', v)}
              options={winOptions}
            />
          </PartPanel>

          <PartPanel part="rules" modified={modded.includes('rules')}>
            <ChoiceGroup
              label="Vanishing marks (your oldest mark disappears)"
              name="vanishing"
              value={config.vanishing}
              onChange={(v) => update('vanishing', v)}
              options={[
                { value: false, label: 'Off' },
                { value: true, label: 'On' },
              ]}
            />
            <ChoiceGroup
              label="First move can't be in the center"
              name="noCenterOpening"
              value={config.noCenterOpening}
              onChange={(v) => update('noCenterOpening', v)}
              options={[
                { value: false, label: 'Off' },
                { value: true, label: 'On' },
              ]}
            />
          </PartPanel>

          <PartPanel part="space" modified={modded.includes('space')}>
            <ChoiceGroup
              label="Board size"
              name="boardSize"
              value={config.boardSize}
              onChange={(v) => update('boardSize', v)}
              options={[
                { value: 3, label: '3 \u00d7 3' },
                { value: 4, label: '4 \u00d7 4' },
                { value: 5, label: '5 \u00d7 5' },
              ]}
            />
          </PartPanel>

          <PartPanel part="mechanics" modified={modded.includes('mechanics')}>
            <ChoiceGroup
              label="Gravity (marks drop to the bottom)"
              name="gravity"
              value={config.gravity}
              onChange={(v) => update('gravity', v)}
              options={[
                { value: false, label: 'Off' },
                { value: true, label: 'On' },
              ]}
            />
            <ChoiceGroup
              label="Steals per player (take over an opponent's mark)"
              name="steals"
              value={config.steals}
              onChange={(v) => update('steals', v)}
              options={[
                { value: 0, label: 'None' },
                { value: 1, label: '1' },
                { value: 2, label: '2' },
              ]}
            />
          </PartPanel>

          <PartPanel part="challenge" modified={modded.includes('challenge')}>
            <ChoiceGroup
              label="Blocked squares"
              name="blockedCells"
              value={config.blockedCells}
              onChange={(v) => update('blockedCells', v)}
              options={([0, 1, 2, 3, 4] as const).map((n) => ({ value: n, label: String(n) }))}
            />
            <ChoiceGroup
              label="Turn timer"
              name="turnTimer"
              value={config.turnTimer}
              onChange={(v) => update('turnTimer', v)}
              options={[
                { value: 0, label: 'None' },
                { value: 10, label: '10 sec' },
                { value: 5, label: '5 sec' },
              ]}
            />
          </PartPanel>

          <PartPanel part="components" modified={modded.includes('components')}>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Player 1 name
                <input
                  value={config.playerOneName}
                  maxLength={24}
                  onChange={(e) => setConfig((c) => ({ ...c, playerOneName: e.target.value }))}
                  onBlur={() => setConfig((c) => sanitizeConfig(c))}
                  className="h-9 rounded-lg border border-input bg-background px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Player 2 name
                <input
                  value={config.playerTwoName}
                  maxLength={24}
                  onChange={(e) => setConfig((c) => ({ ...c, playerTwoName: e.target.value }))}
                  onBlur={() => setConfig((c) => sanitizeConfig(c))}
                  className="h-9 rounded-lg border border-input bg-background px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </label>
            </div>
            <ChoiceGroup
              label="Player 1 piece"
              name="playerOneSymbol"
              value={config.playerOneSymbol}
              onChange={(v) => update('playerOneSymbol', v)}
              options={symbolOptions.filter((o) => o.value !== config.playerTwoSymbol)}
            />
            <ChoiceGroup
              label="Player 2 piece"
              name="playerTwoSymbol"
              value={config.playerTwoSymbol}
              onChange={(v) => update('playerTwoSymbol', v)}
              options={symbolOptions.filter((o) => o.value !== config.playerOneSymbol)}
            />
          </PartPanel>
        </div>

        <div className="lg:col-span-2">
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:sticky lg:top-4">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-heading text-xl font-bold text-balance">{config.title}</h4>
              <button
                type="button"
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                onClick={() => setConfig({ ...DEFAULT_CONFIG, title: config.title })}
              >
                Reset to classic
              </button>
            </div>
            <p className="text-sm text-muted-foreground">Test-play while you build. Every change restarts the board.</p>
            <GameBoard key={JSON.stringify({ ...config, title: '' })} config={config} />
          </div>
        </div>
      </div>
    </div>
  )
}
