import { cn } from '@/lib/utils'

const CELLS = ['X', 'O', 'X', '', 'X', 'O', 'O', '', 'X']

export function ClassicBoard() {
  return (
    <figure className="flex flex-col items-center gap-4">
      <div
        role="img"
        aria-label="A classic 3 by 3 Tic Tac Toe board where X has won with a diagonal line"
        className="grid aspect-square w-full max-w-md grid-cols-3 gap-2 rounded-2xl bg-foreground p-2 shadow-sm"
      >
        {CELLS.map((mark, i) => (
          <div
            key={i}
            className={cn(
              'flex items-center justify-center rounded-lg bg-card font-heading text-7xl font-extrabold md:text-8xl',
              mark === 'X' ? 'text-primary' : 'text-player-two',
              [0, 4, 8].includes(i) && 'bg-accent',
            )}
          >
            {mark}
          </div>
        ))}
      </div>
      <figcaption className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        The original. 9 squares. 2 players.
      </figcaption>
    </figure>
  )
}
