export const BANDS = ['C', 'E', 'F'] as const
export type Band = (typeof BANDS)[number]

export type PartId = 'goal' | 'rules' | 'space' | 'mechanics' | 'challenge' | 'components'

export type GamePart = {
  id: PartId
  name: string
  question: string
  examples: string
  pacman: string[]
  ticTacToe: string
}

export const GAME_PARTS: GamePart[] = [
  {
    id: 'goal',
    name: 'Goal',
    question: 'What does a player or team have to do to win?',
    examples: 'Cross the finish line first, collect the most marbles, be the last one standing.',
    pacman: [
      'Get the highest amount of points (eat all the dots, fruit, and blue ghosts) while avoiding the ghosts.',
    ],
    ticTacToe: 'Be the first to get 3 of your marks in a row: across, down, or diagonal.',
  },
  {
    id: 'rules',
    name: 'Rules',
    question: 'What relationships define what a player can and cannot do in the game?',
    examples:
      'Players\u2019 legs are tied together, everyone starts on the same line, wait 3 minutes, only throw to the left.',
    pacman: [
      'Stay within the boundaries while avoiding the ghosts.',
      'You get 3 lives.',
      'Earn one extra life ONCE after 10,000 points.',
      'Clear every dot before moving to the next level.',
    ],
    ticTacToe: 'Players take turns. One mark per turn. You can\u2019t play in a square that is already taken.',
  },
  {
    id: 'space',
    name: 'Space',
    question: 'Where does the game take place, and how does the space affect the game?',
    examples: 'A basketball court, a circle, the classroom, the park, the squares of a grid, a specific board.',
    pacman: ['A framed, maze-like stage with walls and one \u201cwarp\u201d tunnel.'],
    ticTacToe: 'A 3 \u00d7 3 grid of 9 squares.',
  },
  {
    id: 'mechanics',
    name: 'Core Mechanics',
    question: 'What core actions or moves does the player do to power the play of the game?',
    examples: 'Jumping, wiggling, searching, solving clues, ducking, dodging.',
    pacman: [
      'Moving up, down, left, right.',
      'Eating blue ghosts, dots, and fruit.',
      'Dodging ghosts.',
    ],
    ticTacToe: 'Placing a mark (X or O) in an empty square.',
  },
  {
    id: 'challenge',
    name: 'Challenge',
    question: 'What obstacles make reaching the goal more fun and interesting?',
    examples: 'Your leg is tied to a teammate\u2019s, the marble is hidden, getting hit with a ball ends your play.',
    pacman: [
      'Survive each increasingly difficult stage.',
      'Walls and barricades.',
      'Ghosts that chase you.',
      'Limited lives and beating the high score.',
    ],
    ticTacToe: 'Your opponent blocks your rows while trying to make their own.',
  },
  {
    id: 'components',
    name: 'Components',
    question: 'What materials or parts are needed to play?',
    examples: 'Bandanas, a grassy field, red rubber balls, a court.',
    pacman: ['Pac-Man', 'Ghosts', 'Dots', 'Power dots', 'Bonus fruit'],
    ticTacToe: 'A grid, X marks, O marks, and 2 players (plus paper and pencil if offline).',
  },
]

export const PART_NAME: Record<PartId, string> = Object.fromEntries(
  GAME_PARTS.map((part) => [part.id, part.name]),
) as Record<PartId, string>

export const QUIZ = [
  { id: 'q1', prompt: 'Chess is played on an 8 \u00d7 8 checkered board.', answer: 'space' },
  { id: 'q2', prompt: 'In tag, whoever is \u201cit\u201d chases and touches another player.', answer: 'mechanics' },
  { id: 'q3', prompt: 'In Monopoly, you win by being the last player who is not bankrupt.', answer: 'goal' },
  {
    id: 'q4',
    prompt: 'In Uno, you may only play a card that matches the color or number on top of the pile.',
    answer: 'rules',
  },
  { id: 'q5', prompt: 'In Mario Kart, banana peels and blue shells slow you down.', answer: 'challenge' },
  { id: 'q6', prompt: 'Jenga needs a tower of 54 wooden blocks.', answer: 'components' },
] as const satisfies ReadonlyArray<{ id: string; prompt: string; answer: PartId }>

export const ROLES = [
  { id: 'role_facilitator', name: 'Facilitator', job: 'Keeps the group on task and makes sure everyone is heard.' },
  { id: 'role_recorder', name: 'Recorder', job: 'Types the group\u2019s answers on this site.' },
  { id: 'role_materials', name: 'Materials Manager', job: 'Gathers and organizes anything needed to playtest.' },
  { id: 'role_presenter', name: 'Presenter', job: 'Leads the group presentation at the end.' },
]

export type StepId = 'intro' | 'parts' | 'breakdown' | 'modding' | 'design' | 'playtest' | 'reflect'

export const STEPS: { id: StepId; short: string; title: string }[] = [
  { id: 'intro', short: 'Start', title: 'Get your crew ready' },
  { id: 'parts', short: '6 Parts', title: 'The 6 parts of a game' },
  { id: 'breakdown', short: 'Break it down', title: 'Break down classic Tic Tac Toe' },
  { id: 'modding', short: 'Modding', title: 'What is modding?' },
  { id: 'design', short: 'Design', title: 'Design & build your mod' },
  { id: 'playtest', short: 'Playtest', title: 'Playtest your game' },
  { id: 'reflect', short: 'Reflect', title: 'Reflect & present' },
]

export const REFLECTION_QUESTIONS = [
  { id: 'worked', label: 'Which of the 6 parts of your game worked well? Explain.' },
  { id: 'not_worked', label: 'Which of the 6 parts did not work as well as expected? Explain.' },
  { id: 'change', label: 'If you could change something about your current version, what would it be and why?' },
  {
    id: 'performance_task',
    label: 'How can you use something you learned today to design a more engaging game for the Performance Task?',
  },
]

const partFieldIds = GAME_PARTS.flatMap((part) => [`${part.id}_how`, `${part.id}_why`])

export const STEP_FIELDS: Record<StepId, string[]> = {
  intro: [...ROLES.map((role) => role.id), 'favorite_game'],
  parts: QUIZ.map((q) => q.id),
  breakdown: GAME_PARTS.map((part) => part.id),
  modding: ['mod_example', 'brainstorm'],
  design: ['game_title', ...partFieldIds],
  playtest: ['rounds', 'tester_feedback', 'changes_made'],
  reflect: [...REFLECTION_QUESTIONS.map((q) => q.id), 'engaging_statement'],
}

export function isStepId(value: string): value is StepId {
  return STEPS.some((step) => step.id === value)
}

export function quizScore(answers: Record<string, string> | undefined) {
  if (!answers) return 0
  return QUIZ.filter((q) => answers[q.id] === q.answer).length
}

export function writtenParts(answers: Record<string, string> | undefined): PartId[] {
  if (!answers) return []
  return GAME_PARTS.filter(
    (part) => (answers[`${part.id}_how`] ?? '').trim().length > 0 && (answers[`${part.id}_why`] ?? '').trim().length > 0,
  ).map((part) => part.id)
}
