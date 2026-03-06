<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ start: [number] }>()
const difficulty = ref(0)
const options = [
  { label: '简单', value: 0 },
  { label: '一般', value: 1 },
  { label: '困难', value: 2 },
]

function start() {
  emit('start', difficulty.value)
}
</script>

<template>
  <div class="home">
    <div class="bg-shapes">
      <div class="shape shape-1" />
      <div class="shape shape-2" />
      <div class="shape shape-3" />
      <div class="shape shape-4" />
      <div class="shape shape-5" />
      <div class="shape shape-6" />
    </div>

    <div class="bg-glow" />

    <div class="content">
      <h1 class="title">
        <span class="char" style="--i: 0">俄</span>
        <span class="char" style="--i: 1">罗</span>
        <span class="char" style="--i: 2">斯</span>
        <span class="char" style="--i: 3">方</span>
        <span class="char" style="--i: 4">块</span>
      </h1>
      <p class="subtitle">送给又菜又爱玩的张老师</p>

      <div class="difficulty-wrap">
        <span class="difficulty-label">游戏难度</span>
        <div class="difficulty-options">
          <button
            v-for="opt in options"
            :key="opt.value"
            type="button"
            class="difficulty-btn"
            :class="{ active: difficulty === opt.value }"
            @click="difficulty = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <button class="btn-start" @click="start">
        <span class="btn-text">开始游戏</span>
        <span class="btn-shine" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #0d0d1a;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
}

.home::before {
  content: '';
  position: absolute;
  inset: 0;
  background: 
    linear-gradient(135deg, rgba(233, 69, 96, 0.08) 0%, transparent 40%),
    linear-gradient(225deg, rgba(196, 181, 253, 0.06) 0%, transparent 50%),
    linear-gradient(315deg, rgba(103, 232, 249, 0.05) 0%, transparent 45%);
  pointer-events: none;
  animation: bg-shift 8s ease-in-out infinite alternate;
}

@keyframes bg-shift {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0.85; transform: scale(1.02); }
}

.bg-glow {
  position: absolute;
  width: 120%;
  height: 80%;
  top: 10%;
  left: -10%;
  background: radial-gradient(
    ellipse 60% 50% at 50% 40%,
    rgba(233, 69, 96, 0.2) 0%,
    rgba(196, 181, 253, 0.08) 40%,
    transparent 70%
  );
  pointer-events: none;
  animation: glow-pulse 4s ease-in-out infinite;
}

@keyframes glow-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.05); }
}

.bg-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.shape {
  position: absolute;
  border-radius: 4px;
  opacity: 0.15;
  animation: float 10s ease-in-out infinite;
}

.shape-1 {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #67e8f9, #e94560);
  top: 12%;
  left: 8%;
  animation-delay: 0s;
}

.shape-2 {
  width: 18px;
  height: 36px;
  background: linear-gradient(180deg, #c4b5fd, #6ee7b7);
  top: 55%;
  right: 12%;
  animation-delay: -2s;
}

.shape-3 {
  width: 32px;
  height: 16px;
  background: linear-gradient(90deg, #fde047, #f9a8d4);
  bottom: 20%;
  left: 15%;
  animation-delay: -4s;
}

.shape-4 {
  width: 22px;
  height: 22px;
  background: linear-gradient(135deg, #93c5fd, #fdba74);
  top: 30%;
  right: 20%;
  animation-delay: -1s;
}

.shape-5 {
  width: 20px;
  height: 40px;
  background: linear-gradient(180deg, #e94560, #67e8f9);
  bottom: 35%;
  right: 25%;
  animation-delay: -3s;
}

.shape-6 {
  width: 24px;
  height: 12px;
  background: linear-gradient(90deg, #6ee7b7, #c4b5fd);
  top: 70%;
  left: 22%;
  animation-delay: -5s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(10px, -15px) rotate(6deg); }
  50% { transform: translate(-8px, 10px) rotate(-4deg); }
  75% { transform: translate(12px, 6px) rotate(3deg); }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.title {
  font-size: clamp(2rem, 7vw, 3.25rem);
  font-weight: 800;
  margin-bottom: 0.5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px 4px;
  letter-spacing: 0.08em;
}

.char {
  display: inline-block;
  background: linear-gradient(135deg, #fff 0%, #e94560 35%, #c4b5fd 70%, #67e8f9 100%);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: char-enter 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
  animation-delay: calc(0.08s * var(--i));
}

@keyframes char-enter {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0.85);
  }
  60% {
    transform: translateY(-3px) scale(1.03);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.subtitle {
  font-size: 1rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.5em;
  margin-bottom: 1.5rem;
  animation: subtitle-fade 1s ease-out 0.5s backwards;
}

@keyframes subtitle-fade {
  0% {
    opacity: 0;
    letter-spacing: 0.2em;
  }
  100% {
    opacity: 1;
    letter-spacing: 0.5em;
  }
}

.difficulty-wrap {
  margin-bottom: 2rem;
  text-align: center;
}

.difficulty-label {
  display: block;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 0.6rem;
}

.difficulty-options {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.difficulty-btn {
  padding: 0.5rem 1rem;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.difficulty-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.3);
}

.difficulty-btn.active {
  color: #fff;
  background: rgba(233, 69, 96, 0.35);
  border-color: #e94560;
}

.btn-start {
  position: relative;
  padding: 1rem 2.5rem;
  font-size: 1.15rem;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #e94560 0%, #c73e54 50%, #a03045 100%);
  border: none;
  border-radius: 14px;
  cursor: pointer;
  overflow: hidden;
  box-shadow:
    0 4px 24px rgba(233, 69, 96, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  transition: transform 0.2s, box-shadow 0.2s;
  animation: btn-enter 0.6s ease-out 0.4s backwards;
}

.btn-start:hover {
  transform: scale(1.06);
  box-shadow:
    0 8px 32px rgba(233, 69, 96, 0.5),
    0 0 40px rgba(233, 69, 96, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.15) inset;
}

.btn-start:active {
  transform: scale(0.98);
}

.btn-text {
  position: relative;
  z-index: 1;
}

.btn-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 0%,
    rgba(255, 255, 255, 0.25) 45%,
    transparent 55%
  );
  transform: translateX(-100%);
  transition: transform 0.6s ease;
  pointer-events: none;
}

.btn-start:hover .btn-shine {
  transform: translateX(100%);
}

@keyframes btn-enter {
  0% {
    opacity: 0;
    transform: translateY(12px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
