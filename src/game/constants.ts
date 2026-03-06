import type { Shape, TetrominoType } from './types'

/** 七种俄罗斯方块形状（4x4 内为 1 的格子，0 索引） */
export const SHAPES: Record<TetrominoType, Shape> = {
  I: [[0, 0], [0, 1], [0, 2], [0, 3]],
  O: [[0, 1], [0, 2], [1, 1], [1, 2]],
  T: [[0, 1], [1, 0], [1, 1], [1, 2]],
  S: [[0, 1], [0, 2], [1, 0], [1, 1]],
  Z: [[0, 0], [0, 1], [1, 1], [1, 2]],
  J: [[0, 0], [1, 0], [1, 1], [1, 2]],
  L: [[0, 2], [1, 0], [1, 1], [1, 2]],
}

/** 方块颜色 - 柔和炫彩，不刺眼 */
export const COLORS: Record<TetrominoType, string> = {
  I: '#67e8f9',  /* 青 */
  O: '#fde047',  /* 金 */
  T: '#c4b5fd',  /* 紫 */
  S: '#6ee7b7',  /* 翠绿 */
  Z: '#f9a8d4',  /* 粉 */
  J: '#93c5fd',  /* 蓝 */
  L: '#fdba74',  /* 橙 */
}

/** 游戏区域：列数、行数 */
export const COLS = 10
export const ROWS = 20

/** 关卡配置（10 关），passScore 为通关所需分数 */
export const LEVELS = [
  { level: 1, name: '第一关', passScore: 1000 },
  { level: 2, name: '第二关', passScore: 1500 },
  { level: 3, name: '第三关', passScore: 2000 },
  { level: 4, name: '第四关', passScore: 2500 },
  { level: 5, name: '第五关', passScore: 3000 },
  { level: 6, name: '第六关', passScore: 3500 },
  { level: 7, name: '第七关', passScore: 4000 },
  { level: 8, name: '第八关', passScore: 4500 },
  { level: 9, name: '第九关', passScore: 5000 },
  { level: 10, name: '第十关', passScore: 6000 },
] as const

/** 难度配置：简单 / 一般 / 困难，每难度 10 关的下落间隔(ms) */
export const DIFFICULTIES = [
  { name: '简单' as const, intervals: [900, 850, 800, 750, 700, 650, 600, 550, 500, 450] },
  { name: '一般' as const, intervals: [600, 560, 520, 480, 440, 400, 360, 320, 280, 250] },
  { name: '困难' as const, intervals: [400, 370, 340, 310, 280, 250, 220, 190, 160, 130] },
]

/** 消除一行的基础分数 */
export const POINTS_PER_LINE = 100
