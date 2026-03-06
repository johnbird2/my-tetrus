<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import confetti from 'canvas-confetti'
import { useTetris } from '../game/useTetris'
import { SHAPES, COLORS } from '../game/constants'
import type { TetrominoType } from '../game/types'

const props = defineProps<{
  levelIndex: number
  difficultyIndex?: number
}>()

const emit = defineEmits<{
  back: []
  nextLevel: []
}>()

const invincibleMode = ref(false)
const levelComplete = ref(false)
const countdown = ref(3)
const allComplete = ref(false)
let countdownTimer: ReturnType<typeof setInterval> | null = null
let confettiInterval: ReturnType<typeof setInterval> | null = null

function fireConfetti() {
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } })
}

function startContinuousConfetti() {
  if (confettiInterval) return
  confettiInterval = setInterval(() => {
    fireConfetti()
  }, 1200)
}

function stopContinuousConfetti() {
  if (confettiInterval) {
    clearInterval(confettiInterval)
    confettiInterval = null
  }
}

function toggleInvincible() {
  invincibleMode.value = !invincibleMode.value
}

const {
  board,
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
  COLS,
  ROWS,
} = useTetris(props.levelIndex, props.difficultyIndex ?? 0)

/** 无敌模式下下落非常非常慢（4 秒一格），否则用关卡难度速度 */
const effectiveDropInterval = computed(() =>
  invincibleMode.value ? 4000 : dropInterval.value
)

let timerId: ReturnType<typeof setInterval> | null = null

function tick() {
  moveDown()
}

function startTimer() {
  if (timerId) clearInterval(timerId)
  timerId = setInterval(tick, effectiveDropInterval.value)
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}

function handleKey(e: KeyboardEvent) {
  if (levelComplete.value || allComplete.value) {
    if (e.code === 'Escape') emit('back')
    return
  }
  if (gameOver.value) {
    if (e.code === 'Escape') emit('back')
    return
  }
  switch (e.code) {
    case 'ArrowLeft':
      e.preventDefault()
      moveLeft()
      break
    case 'ArrowRight':
      e.preventDefault()
      moveRight()
      break
    case 'ArrowDown':
      e.preventDefault()
      moveDown()
      break
    case 'ArrowUp':
      e.preventDefault()
      rotate()
      break
    case 'Space':
      e.preventDefault()
      hardDrop()
      break
    case 'Escape':
      e.preventDefault()
      emit('back')
      break
  }
}

onMounted(() => {
  reset()
  startTimer()
  window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
  stopTimer()
  if (countdownTimer) clearInterval(countdownTimer)
  stopContinuousConfetti()
  window.removeEventListener('keydown', handleKey)
})

watch(gameOver, (over) => {
  if (over) stopTimer()
})

watch(invincibleMode, () => {
  if (!gameOver.value && !levelComplete.value && timerId) startTimer()
})

watch(score, () => {
  if (levelComplete.value || gameOver.value || allComplete.value) return
  if (score.value >= levelConfig.passScore) {
    levelComplete.value = true
    stopTimer()
    fireConfetti()
    countdown.value = 3
    countdownTimer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0 && countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
        if (props.levelIndex < 9) {
          emit('nextLevel')
        } else {
          allComplete.value = true
          startContinuousConfetti()
        }
      }
    }, 1000)
  }
}, { immediate: false })

function getNextShapeCells(): { r: number; c: number; color: string }[] {
  const color = COLORS[nextType.value]
  const cells = SHAPES[nextType.value].map(([r, c]) => ({ r, c, color }))
  const minR = Math.min(...cells.map((x) => x.r))
  const maxR = Math.max(...cells.map((x) => x.r))
  const minC = Math.min(...cells.map((x) => x.c))
  const maxC = Math.max(...cells.map((x) => x.c))
  const centerR = (minR + maxR) / 2
  const centerC = (minC + maxC) / 2
  const gridCenter = 2
  const offsetR = Math.round(gridCenter - centerR)
  const offsetC = Math.round(gridCenter - centerC)
  return cells.map(({ r, c, color }) => ({
    r: r + offsetR,
    c: c + offsetC,
    color,
  }))
}
</script>

<template>
  <div class="game-wrap">
    <div class="game-inner">
      <div class="game-header">
        <button class="btn-back" @click="emit('back')">返回</button>
        <span class="level-name">{{ levelConfig.name }}</span>
        <div class="header-right">
          <div class="invincible-wrap">
            <span class="invincible-label">无敌</span>
            <button
              type="button"
              class="switch-btn"
              :class="{ active: invincibleMode }"
              role="switch"
              :aria-checked="invincibleMode"
              @click="toggleInvincible"
            >
              <span class="switch-thumb" />
            </button>
          </div>
          <div class="scores">
            <span>分数: {{ score }}</span>
          </div>
        </div>
      </div>

      <div class="game-area">
      <div
        class="board"
        :style="{
          '--cols': COLS,
          '--rows': ROWS,
        }"
      >
        <div
          v-for="(row, i) in board"
          :key="i"
          class="row"
        >
          <div
            v-for="(cell, j) in row"
            :key="`${i}-${j}`"
            class="cell"
            :class="{ filled: cell }"
            :style="cell ? { backgroundColor: cell } : {}"
          />
        </div>
      </div>

      <div class="side-panel">
        <div class="next-label">下一个</div>
        <div class="next-preview">
          <div class="next-preview-inner">
            <div
              v-for="(cell, idx) in getNextShapeCells()"
              :key="idx"
              class="preview-cell"
              :style="{
                gridRow: cell.r + 1,
                gridColumn: cell.c + 1,
                backgroundColor: cell.color,
              }"
            />
          </div>
        </div>
        <div class="pass-score-wrap" :class="{ reached: score >= levelConfig.passScore }">
          <span class="pass-score-label">通关分数</span>
          <span class="pass-score-value">{{ levelConfig.passScore }} 分</span>
          <span v-if="score < levelConfig.passScore" class="pass-score-remain">
            还需 {{ levelConfig.passScore - score }} 分
          </span>
          <span v-else class="pass-score-done">✓ 已达标</span>
        </div>
        <p class="hint">↑ 旋转 ← → 移动 ↓ 下落 空格 落底</p>
      </div>
    </div>

      <div class="touch-controls">
        <button type="button" class="touch-btn" aria-label="左移" @click.prevent="moveLeft">←</button>
        <button type="button" class="touch-btn" aria-label="右移" @click.prevent="moveRight">→</button>
        <button type="button" class="touch-btn" aria-label="下落" @click.prevent="moveDown">↓</button>
        <button type="button" class="touch-btn touch-btn-rotate" aria-label="旋转" @click.prevent="rotate">旋转</button>
        <button type="button" class="touch-btn touch-btn-drop" aria-label="落底" @click.prevent="hardDrop">落底</button>
      </div>
    </div>

    <div v-if="levelComplete && !allComplete" class="overlay overlay-level-complete">
      <div class="overlay-box">
        <div class="overlay-title success">恭喜过关</div>
        <p class="overlay-countdown">{{ countdown }} 秒后自动下一关</p>
        <div class="countdown-num">{{ countdown }}</div>
      </div>
    </div>

    <div v-if="allComplete" class="overlay overlay-all-complete">
      <div class="overlay-box">
        <div class="overlay-title success">恭喜全部通关</div>
        <p class="overlay-desc">🎉 太厉害了！</p>
        <button class="btn-overlay primary" @click="stopContinuousConfetti(); emit('back')">返回</button>
      </div>
    </div>

    <div v-if="gameOver && !levelComplete" class="overlay">
      <div class="overlay-box">
        <div class="overlay-title">游戏结束</div>
        <p class="overlay-score">得分: {{ score }}</p>
        <div class="overlay-btns">
          <button class="btn-overlay" @click="reset(); startTimer()">再来一局</button>
          <button class="btn-overlay" @click="emit('back')">返回</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 整体在屏幕内水平垂直居中，适配手机/PC；内容过高时可滚动 */
.game-wrap {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: max(0.5rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
  color: #fff;
}

/* 手机端：左右只留一点间距，整体尽量宽 */
@media (max-width: 768px) {
  .game-wrap {
    padding-left: max(0.25rem, env(safe-area-inset-left));
    padding-right: max(0.25rem, env(safe-area-inset-right));
  }
}

/* 顶部、中间、底部统一宽度，垂直方向对齐 */
.game-inner {
  width: fit-content;
  max-width: 100%;
  min-width: 0;
  flex: 0 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding-bottom: 0.5rem;
}

/* 手机端：整列占满宽度；棋盘高度固定，只加宽度、底部永不出界 */
@media (max-width: 768px) {
  .game-inner {
    --mobile-reserve: 16.35rem;
    width: 100%;
    max-width: 100%;
    padding-bottom: 0.5rem;
    box-sizing: border-box;
  }
  .game-header {
    margin-bottom: 0.5rem;
    gap: 0.3rem 0.5rem;
  }
  .game-area {
    margin-top: 0;
    gap: 0.35rem;
  }
  .side-panel {
    gap: 0.4rem;
  }
  .touch-controls {
    margin-top: 0.35rem;
    padding: 0.25rem 0;
    padding-bottom: max(0.25rem, env(safe-area-inset-bottom));
    gap: 0.3rem;
  }
  .touch-btn {
    min-width: 42px;
    min-height: 42px;
    padding: 0.4rem 0.6rem;
    font-size: 1.1rem;
  }
}

.game-header {
  flex-shrink: 0;
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 0.25rem;
  flex-wrap: wrap;
  gap: 0.4rem 0.75rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
  margin-left: auto;
}

.invincible-wrap {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.invincible-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.65);
}

.switch-btn {
  position: relative;
  width: 40px;
  height: 22px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.25);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.switch-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}

.switch-btn.active {
  background: rgba(233, 69, 96, 0.5);
  border-color: #e94560;
}

.switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;
}

.switch-btn.active .switch-thumb {
  transform: translateX(18px);
}

.btn-back {
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
}

.level-name {
  font-weight: 600;
  color: #e94560;
}

.scores {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.9);
}

.game-area {
  flex: 1;
  min-height: 0;
  min-width: 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: clamp(0.5rem, 2vw, 1.5rem);
  align-self: stretch;
}

@media (max-width: 768px) {
  .game-area {
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    gap: 0.5rem;
    overflow: visible;
    flex-shrink: 0;
  }
}

/* 整体适配：棋盘尽量大，宽高比 10:20，用 inset 阴影画边框；PC 用足视口，手机预留头部/侧栏/触控/留白后填满 */
.board {
  --space-top: 3rem;
  --space-bottom: 1rem;
  --board-w: min(
    calc((100vh - var(--space-top) - var(--space-bottom)) / 2),
    calc(100vw - 2rem)
  );
  width: var(--board-w);
  height: calc(var(--board-w) * 2);
  min-width: 0;
  flex-shrink: 0;
  display: grid;
  grid-template-rows: repeat(var(--rows), 1fr);
  grid-template-columns: repeat(var(--cols), 1fr);
  background: rgba(0, 0, 0, 0.35);
  border: none;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

@media (min-width: 769px) {
  .board {
    --space-top: 3rem;
    --space-bottom: 0.5rem;
    --board-w: min(
      calc((100vh - var(--space-top) - var(--space-bottom)) / 2),
      96vw
    );
  }
}

/* 手机端：宽度占满整列（只加宽度），高度固定为一屏内剩余空间，底部永不出界 */
@media (max-width: 768px) {
  .board {
    width: 100%;
    height: calc(100dvh - var(--mobile-reserve, 16rem));
    min-height: 0;
    align-self: stretch;
    min-width: 0;
  }
}

.row {
  display: contents;
}

.cell {
  border: 1px solid rgba(255, 255, 255, 0.32);
  min-height: 0;
}

.cell.filled {
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12);
}

.side-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
  min-width: 0;
}

/* 用 inset 阴影画框线，避免手机端底部边框被裁掉 */
.pass-score-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.4rem 0.6rem;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 8px;
  border: none;
  box-shadow: inset 0 0 0 1px rgba(253, 224, 71, 0.4);
  font-size: 0.85rem;
  color: rgba(253, 224, 71, 0.95);
}

.pass-score-wrap.reached {
  box-shadow: inset 0 0 0 1px rgba(110, 231, 183, 0.5);
  color: #6ee7b7;
}

.pass-score-label {
  font-size: 0.75rem;
  opacity: 0.9;
}

.pass-score-value {
  font-weight: 700;
  font-size: 1rem;
}

.pass-score-remain {
  font-size: 0.8rem;
  opacity: 0.95;
}

.pass-score-done {
  font-weight: 600;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .side-panel {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    align-items: center;
  }
  .side-panel .hint {
    width: 100%;
    margin-top: 0;
    order: 3;
  }
}

.next-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
}

.next-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  width: 64px;
  height: 64px;
  min-width: 64px;
  min-height: 64px;
  flex-shrink: 0;
  background: rgba(0, 0, 0, 0.3);
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 0;
  overflow: hidden;
}

.next-preview-inner {
  display: grid;
  grid-template-rows: repeat(5, 11px);
  grid-template-columns: repeat(5, 11px);
  width: 55px;
  height: 55px;
  flex-shrink: 0;
}

.preview-cell {
  border-radius: 2px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.hint {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.5);
  max-width: 120px;
  text-align: center;
  margin-top: 0.5rem;
}

/* 手机触控：与顶部、中间同宽，垂直对齐 */
.touch-controls {
  display: none;
  flex-shrink: 0;
  width: 100%;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
  margin-top: 0.5rem;
  padding: 0.35rem 0;
  min-width: 0;
}

@media (hover: none) and (pointer: coarse),
       (max-width: 768px) {
  .touch-controls {
    display: flex;
    padding-bottom: max(0.35rem, env(safe-area-inset-bottom));
  }
}

.touch-btn {
  touch-action: manipulation;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  min-width: 48px;
  min-height: 48px;
  padding: 0.5rem 0.75rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: #fff;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}

.touch-btn:active {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0.95);
}

.touch-btn-rotate {
  font-size: 0.95rem;
  padding: 0.5rem 1rem;
}

.touch-btn-drop {
  background: rgba(233, 69, 96, 0.4);
  border-color: rgba(233, 69, 96, 0.5);
  font-size: 0.95rem;
  padding: 0.5rem 1rem;
}

.touch-btn-drop:active {
  background: rgba(233, 69, 96, 0.6);
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.overlay-box {
  background: linear-gradient(135deg, #16213e, #1a1a2e);
  border: 2px solid #e94560;
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  min-width: 260px;
}

.overlay-level-complete .overlay-box,
.overlay-all-complete .overlay-box {
  border-color: #6ee7b7;
}

.overlay-title {
  font-size: 1.5rem;
  color: #e94560;
  margin-bottom: 0.5rem;
}

.overlay-title.success {
  color: #6ee7b7;
  font-size: 1.6rem;
}

.overlay-countdown {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.countdown-num {
  font-size: 3rem;
  font-weight: 700;
  color: #fde047;
  line-height: 1;
}

.overlay-desc {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

.overlay-score {
  margin-bottom: 1.5rem;
  color: rgba(255, 255, 255, 0.9);
}

.overlay-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
}

.btn-overlay {
  padding: 0.6rem 1.2rem;
  font-size: 0.95rem;
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
}

.btn-overlay.primary {
  background: #e94560;
  border-color: #e94560;
}
</style>
