import { ref, computed } from 'vue'
import type { TetrominoType } from './types'
import { SHAPES, COLORS, COLS, ROWS, LEVELS, DIFFICULTIES, POINTS_PER_LINE } from './constants'

type Cell = string | null

function randomType(): TetrominoType {
  const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']
  return types[Math.floor(Math.random() * types.length)] ?? 'I'
}

/** 旋转形状 90 度顺时针 */
function rotateShape(shape: readonly [number, number][]): [number, number][] {
  return shape.map(([r, c]) => [c, 4 - 1 - r] as [number, number])
}

export function useTetris(levelIndex: number, difficultyIndex: number = 0) {
  const levelInfo = LEVELS[levelIndex] ?? LEVELS[0]
  const difficultyIndexClamped = Math.min(Math.max(0, difficultyIndex), DIFFICULTIES.length - 1)
  const difficulty = DIFFICULTIES[difficultyIndexClamped]
  const interval = difficulty ? (difficulty.intervals[levelIndex] ?? difficulty.intervals[0] ?? 800) : 800
  const levelConfig = {
    name: levelInfo.name,
    dropInterval: interval,
    passScore: levelInfo.passScore ?? 9999,
  }
  const board = ref<Cell[][]>(createEmptyBoard())
  const currentType = ref<TetrominoType>(randomType())
  const currentRow = ref(0)
  const currentCol = ref(Math.floor((COLS - 4) / 2))
  const currentRotation = ref(0)
  const nextType = ref<TetrominoType>(randomType())
  const score = ref(0)
  const lines = ref(0)
  const gameOver = ref(false)
  const dropInterval = ref(levelConfig.dropInterval)

  const currentShape = computed(() => {
    let s = [...SHAPES[currentType.value]]
    for (let i = 0; i < currentRotation.value % 4; i++) {
      s = rotateShape(s)
    }
    return s
  })

  function createEmptyBoard(): Cell[][] {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null) as Cell[])
  }

  function getCurrentCells(): { row: number; col: number; color: string }[] {
    const color = COLORS[currentType.value]
    return currentShape.value
      .map(([r, c]) => ({
        row: currentRow.value + r,
        col: currentCol.value + c,
        color,
      }))
      .filter(({ row }) => row >= 0)
  }

  function collides(dr = 0, dc = 0, shape = currentShape.value): boolean {
    const cells = shape.map(([r, c]) => [
      currentRow.value + r + dr,
      currentCol.value + c + dc,
    ])
    for (const cell of cells) {
      const row = cell[0]
      const col = cell[1]
      if (row === undefined || col === undefined) continue
      if (row >= ROWS || col < 0 || col >= COLS) return true
      if (row >= 0 && board.value[row]?.[col]) return true
    }
    return false
  }

  function mergePiece() {
    const cells = getCurrentCells()
    for (const { row, col, color } of cells) {
      if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        const r = board.value[row]
        if (r) r[col] = color
      }
    }
  }

  function clearFullLines() {
    const newBoard = board.value.filter((row) => row.some((cell) => !cell))
    const cleared = ROWS - newBoard.length
    if (cleared > 0) {
      const newRows = Array.from({ length: cleared }, () =>
        Array(COLS).fill(null) as Cell[]
      )
      board.value = [...newRows, ...newBoard]
      score.value += cleared * POINTS_PER_LINE * (levelIndex + 1)
      lines.value += cleared
    }
  }

  function spawnNext() {
    currentType.value = nextType.value
    nextType.value = randomType()
    currentRow.value = 0
    currentCol.value = Math.floor((COLS - 4) / 2)
    currentRotation.value = 0
    if (collides()) {
      gameOver.value = true
    }
  }

  function moveDown() {
    if (gameOver.value) return
    if (collides(1)) {
      mergePiece()
      clearFullLines()
      spawnNext()
      return
    }
    currentRow.value++
  }

  function moveLeft() {
    if (gameOver.value) return
    if (!collides(0, -1)) currentCol.value--
  }

  function moveRight() {
    if (gameOver.value) return
    if (!collides(0, 1)) currentCol.value++
  }

  function rotate() {
    if (gameOver.value) return
    const nextRot = (currentRotation.value + 1) % 4
    let s = [...SHAPES[currentType.value]]
    for (let i = 0; i < nextRot; i++) s = rotateShape(s)
    if (!collides(0, 0, s)) currentRotation.value = nextRot
  }

  function getShapeForRotation(rot: number): [number, number][] {
    let s = [...SHAPES[currentType.value]]
    for (let i = 0; i < rot % 4; i++) s = rotateShape(s)
    return s
  }

  /** 落底：直接垂直落到当前列最底 */
  function hardDrop() {
    if (gameOver.value) return
    while (!collides(1)) currentRow.value++
    mergePiece()
    clearFullLines()
    spawnNext()
  }

  function reset() {
    board.value = createEmptyBoard()
    currentType.value = randomType()
    nextType.value = randomType()
    currentRow.value = 0
    currentCol.value = Math.floor((COLS - 4) / 2)
    currentRotation.value = 0
    score.value = 0
    lines.value = 0
    gameOver.value = false
  }

  const displayBoard = computed(() => {
    const grid = board.value.map((row) => row.map((c) => c))
    const cells = getCurrentCells()
    for (const { row, col, color } of cells) {
      if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        const r = grid[row]
        if (r) r[col] = color
      }
    }
    return grid
  })

  return {
    board: displayBoard,
    nextType,
    score,
    lines,
    gameOver,
    levelConfig,
    dropInterval,
    moveDown,
    moveLeft,
    moveRight,
    rotate,
    hardDrop,
    reset,
    COLORS,
    COLS,
    ROWS,
  }
}
