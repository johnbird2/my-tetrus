/** 方块形状：每个元素为 4x4 矩阵中为 1 的坐标 [row, col] */
export type Shape = readonly [number, number][]

/** 方块类型 */
export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'

/** 关卡配置 */
export interface LevelConfig {
  level: number
  /** 下落间隔 ms */
  dropInterval: number
  /** 关卡名称 */
  name: string
}
