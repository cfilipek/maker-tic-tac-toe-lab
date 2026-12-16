import type { GameConfig } from '@/lib/game-config'

export type Player = 0 | 1
export type Cell = Player | 'blocked' | null

export type GameState = {
  cells: Cell[]
  order: [number[], number[]]
  turn: Player
  moves: number
  stealsLeft: [number, number]
  stealArmed: boolean
  scores: [number, number]
  lastMove: number | null
  vanished: number | null
  result: null | { winner: Player | null; message: string }
}

export function buildWindows(size: number, length: number) {
  const windows: number[][] = []
  const at = (r: number, c: number) => r * size + c
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ]
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of directions) {
        const endR = r + dr * (length - 1)
        const endC = c + dc * (length - 1)
        if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue
        const line: number[] = []
        for (let k = 0; k < length; k++) line.push(at(r + dr * k, c + dc * k))
        windows.push(line)
      }
    }
  }
  return windows
}

function ownedLines(cells: Cell[], player: Player, windows: number[][]) {
  return windows.filter((line) => line.every((i) => cells[i] === player))
}

export function centerCells(size: number) {
  if (size % 2 === 1) {
    const mid = (size - 1) / 2
    return [mid * size + mid]
  }
  const a = size / 2 - 1
  const b = size / 2
  return [a * size + a, a * size + b, b * size + a, b * size + b]
}

export function newGame(config: GameConfig): GameState {
  const total = config.boardSize * config.boardSize
  const cells: Cell[] = Array(total).fill(null)
  const available = Array.from({ length: total }, (_, i) => i)
  for (let n = 0; n < config.blockedCells; n++) {
    const pickIndex = Math.floor(Math.random() * available.length)
    const [cell] = available.splice(pickIndex, 1)
    cells[cell] = 'blocked'
  }
  return {
    cells,
    order: [[], []],
    turn: 0,
    moves: 0,
    stealsLeft: [config.steals, config.steals],
    stealArmed: false,
    scores: [0, 0],
    lastMove: null,
    vanished: null,
    result: null,
  }
}

function gravityTarget(cells: Cell[], size: number, column: number) {
  if (cells[column] !== null) return null
  let row = 0
  while (row + 1 < size && cells[(row + 1) * size + column] === null) row++
  return row * size + column
}

export type PlayResult = { state: GameState; error?: string }

export function playMove(state: GameState, config: GameConfig, index: number, names: [string, string]): PlayResult {
  if (state.result) return { state }
  const size = config.boardSize
  const player = state.turn
  const opponent: Player = player === 0 ? 1 : 0
  const cells = [...state.cells]
  const order: [number[], number[]] = [[...state.order[0]], [...state.order[1]]]
  const stealsLeft: [number, number] = [...state.stealsLeft]
  let target: number | null = index
  let vanished: number | null = null

  if (state.stealArmed) {
    if (cells[index] !== opponent) return { state, error: 'Steal mode: tap one of your opponent\u2019s marks.' }
    order[opponent] = order[opponent].filter((i) => i !== index)
    stealsLeft[player] -= 1
  } else {
    if (config.gravity) target = gravityTarget(cells, size, index % size)
    if (target === null || cells[target] !== null) return { state, error: 'That space is not open.' }
    if (config.noCenterOpening && state.moves === 0 && centerCells(size).includes(target)) {
      return { state, error: 'House rule: the first move cannot be in the center.' }
    }
  }

  cells[target] = player
  order[player].push(target)

  if (config.vanishing && order[player].length > config.winLength) {
    const oldest = order[player].shift()
    if (oldest !== undefined) {
      cells[oldest] = null
      vanished = oldest
    }
  }

  const windows = buildWindows(size, config.winLength)
  const moves = state.moves + 1
  const openCells = cells.filter((c) => c === null).length
  const moveCap = size * size * 3
  const reachedEnd = openCells === 0 || (config.vanishing && moves >= moveCap)
  let result: GameState['result'] = null
  let scores: [number, number] = state.scores

  if (config.goalMode === 'points') {
    scores = [ownedLines(cells, 0, windows).length, ownedLines(cells, 1, windows).length]
    if (reachedEnd) {
      const winner: Player | null = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1
      result = {
        winner,
        message: winner === null ? `Tie game, ${scores[0]} to ${scores[1]}!` : `${names[winner]} wins with ${scores[winner]} lines!`,
      }
    }
  } else if (ownedLines(cells, player, windows).length > 0) {
    result =
      config.goalMode === 'line'
        ? { winner: player, message: `${names[player]} got ${config.winLength} in a row and wins!` }
        : { winner: opponent, message: `${names[player]} made ${config.winLength} in a row, so ${names[opponent]} wins!` }
  } else if (reachedEnd) {
    result =
      config.goalMode === 'avoid'
        ? { winner: null, message: 'Nobody made a line. It\u2019s a draw!' }
        : { winner: null, message: 'No more moves. It\u2019s a draw!' }
  }

  return {
    state: {
      cells,
      order,
      turn: opponent,
      moves,
      stealsLeft,
      stealArmed: false,
      scores,
      lastMove: target,
      vanished,
      result,
    },
  }
}

export function skipTurn(state: GameState): GameState {
  if (state.result) return state
  return { ...state, turn: state.turn === 0 ? 1 : 0, stealArmed: false, lastMove: null, vanished: null }
}
