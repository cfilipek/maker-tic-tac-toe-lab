import type { PartId } from '@/lib/lesson'

export const SYMBOLS = ['X', 'O', '★', '♥', '▲', '●', '♦', '☀', '☾', '♣'] as const

export type GoalMode = 'line' | 'avoid' | 'points'

export type GameConfig = {
  title: string
  boardSize: 3 | 4 | 5
  winLength: 3 | 4 | 5
  goalMode: GoalMode
  vanishing: boolean
  noCenterOpening: boolean
  gravity: boolean
  steals: 0 | 1 | 2
  blockedCells: 0 | 1 | 2 | 3 | 4
  turnTimer: 0 | 5 | 10
  playerOneName: string
  playerTwoName: string
  playerOneSymbol: string
  playerTwoSymbol: string
}

export const DEFAULT_CONFIG: GameConfig = {
  title: 'Tic Tac Toe',
  boardSize: 3,
  winLength: 3,
  goalMode: 'line',
  vanishing: false,
  noCenterOpening: false,
  gravity: false,
  steals: 0,
  blockedCells: 0,
  turnTimer: 0,
  playerOneName: 'Player X',
  playerTwoName: 'Player O',
  playerOneSymbol: 'X',
  playerTwoSymbol: 'O',
}

function pick<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback
}

function cleanText(value: unknown, fallback: string, max: number) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim().slice(0, max)
  return trimmed.length > 0 ? trimmed : fallback
}

export function sanitizeConfig(input: unknown): GameConfig {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const boardSize = pick(raw.boardSize, [3, 4, 5] as const, DEFAULT_CONFIG.boardSize)
  let winLength = pick(raw.winLength, [3, 4, 5] as const, DEFAULT_CONFIG.winLength)
  if (winLength > boardSize) winLength = boardSize
  const playerOneSymbol = pick(raw.playerOneSymbol, SYMBOLS, 'X')
  let playerTwoSymbol = pick(raw.playerTwoSymbol, SYMBOLS, 'O')
  if (playerTwoSymbol === playerOneSymbol) playerTwoSymbol = playerOneSymbol === 'O' ? 'X' : 'O'

  return {
    title: cleanText(raw.title, DEFAULT_CONFIG.title, 60),
    boardSize,
    winLength,
    goalMode: pick(raw.goalMode, ['line', 'avoid', 'points'] as const, 'line'),
    vanishing: raw.vanishing === true,
    noCenterOpening: raw.noCenterOpening === true,
    gravity: raw.gravity === true,
    steals: pick(raw.steals, [0, 1, 2] as const, 0),
    blockedCells: pick(raw.blockedCells, [0, 1, 2, 3, 4] as const, 0),
    turnTimer: pick(raw.turnTimer, [0, 5, 10] as const, 0),
    playerOneName: cleanText(raw.playerOneName, DEFAULT_CONFIG.playerOneName, 24),
    playerTwoName: cleanText(raw.playerTwoName, DEFAULT_CONFIG.playerTwoName, 24),
    playerOneSymbol,
    playerTwoSymbol,
  }
}

export function modifiedParts(config: GameConfig): PartId[] {
  const parts: PartId[] = []
  if (config.goalMode !== 'line' || config.winLength !== 3) parts.push('goal')
  if (config.vanishing || config.noCenterOpening) parts.push('rules')
  if (config.boardSize !== 3) parts.push('space')
  if (config.gravity || config.steals > 0) parts.push('mechanics')
  if (config.blockedCells > 0 || config.turnTimer > 0) parts.push('challenge')
  if (
    config.playerOneSymbol !== 'X' ||
    config.playerTwoSymbol !== 'O' ||
    config.playerOneName !== DEFAULT_CONFIG.playerOneName ||
    config.playerTwoName !== DEFAULT_CONFIG.playerTwoName
  )
    parts.push('components')
  return parts
}
