export type Grid = { rows: number; cols: number }

/** default color of a cell that has never died (tailwind bg-slate-950) */
export const DEFAULT_MEMORY_COLOR = '#020617'
/** a memory with this color can't get any brighter */
export const MAX_MEMORY_COLOR = '#ffffff'
/** in the same order as getSurroundingPoints, a rainbow around the explosion */
export const SPARK_COLORS = [
  '#ef4444', // top left: red
  '#f97316', // top: orange
  '#facc15', // top right: yellow
  '#ec4899', // left: pink
  '#22c55e', // right: green
  '#a855f7', // bottom left: purple
  '#3b82f6', // bottom: blue
  '#06b6d4' //  bottom right: cyan
]

/** same as Coordinates, but each cell also holds a #hex color */
export type CoordinatesWithColor = {
  [rowIdx: string]: {
    [colIdx: string]: { color: string }
  }
}
/** represents coordinate system in the game */
export type Coordinates = {
  [rowIdx: string]: {
    [colIdx: string]: true
  }
}

export type GameState = {
  grid: Grid
  population: Coordinates
  memoriesOfPast?: CoordinatesWithColor,
  supernova?: boolean,
  /** colors of the cells born from a supernova explosion, only for this generation */
  sparks?: CoordinatesWithColor
}

/** determine whether space should be populated from current status and neighbors */
export type GameRule = (populated: boolean, neighbors: number) => boolean

export const classicRule: GameRule = (
  populated: boolean,
  neighbors: number
) => {
  if (neighbors < 0) throw new Error('neighbors must equals or greater than 0')

  if (neighbors < 2) return false
  if (neighbors === 2) return populated
  if (neighbors === 3) return true

  return false
}

export function stringify(state: GameState) {
  const { grid, population } = state

  let result = ''

  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const char = population[row]?.[col] ? 'o' : 'x'
      const sep = col < grid.cols - 1 ? ' ' : '\n'
      result += char + sep
    }
  }

  result = '\n' + result

  return result
}

export type ParseOptions = { rows?: number; cols?: number; center?: boolean }
export function parse(text: string, option?: ParseOptions) {
  if (!text)
    return {
      grid: { rows: option?.rows ?? 0, cols: option?.cols ?? 0 },
      population: {}
    }

  const grid = text
    .trim()
    .split(/\s{2,}/)
    .map(row => row.split(' '))

  const rows = grid.length
  const cols = grid.map(row => row.length).sort()[0] // minimum

  if (option?.rows && option.rows < rows)
    throw new Error(
      'option.rows must be greater or equal than the given text rows'
    )

  if (option?.cols && option.cols < cols)
    throw new Error(
      'option.cols must be greater or equal than the given text columns'
    )

  return {
    grid: { rows: option?.rows ?? rows, cols: option?.cols ?? cols },
    population: grid.reduce((acc, row, rowIdx) => {
      for (let colIdx = 0; colIdx < cols; colIdx++) {
        const [shiftRows, shiftCols] = option?.center
          ? [centering(rows, option.rows), centering(cols, option.cols)]
          : [0, 0]

        switch (row[colIdx]) {
          case 'x':
            break
          case 'o':
            if (!acc[rowIdx + shiftRows])
              acc[rowIdx + shiftRows] = { [colIdx + shiftCols]: true }
            else acc[rowIdx + shiftRows][colIdx + shiftCols] = true
            break
          default:
            throw new Error(
              "character must be only either 'x' or 'o' with single space between."
            )
        }
      }
      return acc
    }, {} as Coordinates),
    memoriesOfPast: undefined
  }

  function centering(size: number, boundary?: number) {
    if (!boundary) return 0

    size = size % 2 === 0 ? size / 2 : Math.floor(size / 2)
    boundary = boundary % 2 === 0 ? boundary / 2 : Math.floor(boundary / 2)

    return boundary - size
  }
}

export function colorEntries(coordinates: CoordinatesWithColor = {}) {
  const results: [number, number, string][] = []

  for (const rowIdx in coordinates) {
    for (const colIdx in coordinates[rowIdx]) {
      results.push([+rowIdx, +colIdx, coordinates[rowIdx][colIdx].color])
    }
  }

  return results
}

export function entries(coordinates: Coordinates) {
  const results = []

  for (const rowIdx in coordinates) {
    for (const colIdx in coordinates[rowIdx]) {
      results.push([+rowIdx, +colIdx])
    }
  }

  return results
}

export function seed(rows: number, cols: number): GameState {
  const population: Coordinates = {}

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (1 - Math.random() >= 0.3) continue
      if (!population[r]) population[r] = { [c]: true }
      else population[r][c] = true
    }

  return {
    grid: { rows, cols },
    population
  }
}

/** how much each RGB channel brightens per death (8 deaths -> #ffffff) */
const MEMORY_STEP = 8

export function brighten(hex: string): string {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  
  channels[2] = Math.min(255, channels[2] + MEMORY_STEP+15)
  channels[1] = Math.min(255, channels[1] + MEMORY_STEP+5)
  channels[0] = Math.min(255, channels[0] + MEMORY_STEP)



  return (
    '#' +
    channels
      .map(c => c.toString(16).padStart(2, '0'))
      .join('')
  )
}

export function nextGeneration(
  currentState: GameState,
  rule: GameRule
): GameState {
  const { grid, population } = currentState
  const surroundingSpaces: Coordinates = {}
  const nextGen: Coordinates = {}

  // mark surrounding spaces
  for (const rowIdx in population) {
    for (const colIdx in population[rowIdx]) {
      getSurroundingPoints(+rowIdx, +colIdx).forEach(([row, col]) => {
        if (outOfBound(row, col)) return
        if (population[row]?.[col]) return
        addCoordinate(surroundingSpaces, row.toString(), col.toString())
      })
    }
  }

  // determine surrounding spaces whether they should populate
  for (const rowIdx in surroundingSpaces) {
    for (const colIdx in surroundingSpaces[rowIdx]) {
      let neighbors = 0

      getSurroundingPoints(+rowIdx, +colIdx).forEach(([row, col]) => {
        if (outOfBound(row, col)) return
        if (population[row]?.[col]) neighbors++
      })

      if (!rule(false, neighbors)) continue

      addCoordinate(nextGen, rowIdx, colIdx)
    }
  }

  // determine whether existing population should survives
  for (const rowIdx in population) {
    for (const colIdx in population[rowIdx]) {
      let neighbors = 0

      getSurroundingPoints(+rowIdx, +colIdx).forEach(([row, col]) => {
        if (outOfBound(row, col)) return
        if (population[row]?.[col]) neighbors++
      })

      if (!rule(true, neighbors)) continue

      addCoordinate(nextGen, rowIdx, colIdx)
    }
  }

  // feature is off: play the classic game
  if (!currentState.memoriesOfPast) return { grid, population: nextGen }

  // copy previous memories so we don't mutate the old state
  const memoriesOfPast: CoordinatesWithColor = {}
  const previousMemories = currentState.memoriesOfPast ?? {}
  for (const rowIdx in previousMemories) {
    memoriesOfPast[rowIdx] = { ...previousMemories[rowIdx] }
  }

  const exploding: [number, number][] = []

  // a cell died = alive now, but not alive in the next generation
  for (const rowIdx in population) {
    for (const colIdx in population[rowIdx]) {
      if (nextGen[rowIdx]?.[colIdx]) continue

      const oldColor =
        memoriesOfPast[rowIdx]?.[colIdx]?.color ?? DEFAULT_MEMORY_COLOR
      const color = brighten(oldColor)

      if (!memoriesOfPast[rowIdx]) memoriesOfPast[rowIdx] = {}
      memoriesOfPast[rowIdx][colIdx] = { color }

      if (currentState.supernova && color === MAX_MEMORY_COLOR)
        exploding.push([+rowIdx, +colIdx])
    }
  }

  const sparks: CoordinatesWithColor = {}

  // all neighbors come alive first, each with its own color...
  exploding.forEach(([row, col]) => {
    getSurroundingPoints(row, col).forEach(([r, c], i) => {
      if (outOfBound(r, c)) return
      addCoordinate(nextGen, r.toString(), c.toString())

      if (!sparks[r]) sparks[r] = {}
      sparks[r][c] = { color: SPARK_COLORS[i] }
    })
  })

  // ...then the exploded cells die, even if they are next to each other
  exploding.forEach(([row, col]) => {
    if (nextGen[row]) delete nextGen[row][col]
    if (sparks[row]) delete sparks[row][col]

    // forget the past of the exploded cell and all its neighbors
    const area = [[row, col], ...getSurroundingPoints(row, col)]
    area.forEach(([r, c]) => {
      if (memoriesOfPast[r]) delete memoriesOfPast[r][c]
    })
  })

  return {
    grid,
    population: nextGen,
    memoriesOfPast,
    supernova: currentState.supernova,
    sparks
  }

  function getSurroundingPoints(row: number, col: number) {
    return [
      [row - 1, col - 1],
      [row - 1, col],
      [row - 1, col + 1],
      [row, col - 1],
      [row, col + 1],
      [row + 1, col - 1],
      [row + 1, col],
      [row + 1, col + 1]
    ]
  }

  function outOfBound(row: number, col: number) {
    return row < 0 || row >= grid.rows || col < 0 || col >= grid.cols
  }

  function addCoordinate(coordinates: Coordinates, row: string, col: string) {
    if (!coordinates[row]) coordinates[row] = { [col]: true }
    else coordinates[row][col] = true
  }
}
