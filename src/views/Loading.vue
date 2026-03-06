<script setup lang="ts">
import { ref, onMounted } from 'vue'

const progress = ref(0)
const emit = defineEmits<{
  complete: []
}>()

onMounted(() => {
  const duration = 2200
  const start = performance.now()
  let maxSeen = 0
  function tick() {
    const elapsed = performance.now() - start
    const next = Math.min(100, (elapsed / duration) * 100)
    maxSeen = Math.max(maxSeen, next)
    progress.value = maxSeen
    if (progress.value < 100) requestAnimationFrame(tick)
    else setTimeout(() => emit('complete'), 350)
  }
  requestAnimationFrame(tick)
})
</script>

<template>
  <div class="loading">
    <div class="bg-shapes">
      <div class="shape shape-1" />
      <div class="shape shape-2" />
      <div class="shape shape-3" />
      <div class="shape shape-4" />
      <div class="shape shape-5" />
    </div>

    <div class="content">
      <h1 class="loading-title">
        <span class="char" style="--i: 0">加</span>
        <span class="char" style="--i: 1">载</span>
        <span class="char" style="--i: 2">中</span>
        <span class="dot">.</span>
      </h1>

      <div class="bar-wrap">
        <div class="bar-bg" />
        <div class="bar" :style="{ width: progress + '%' }">
          <div class="bar-shine" />
        </div>
        <div class="bar-glow" :style="{ width: progress + '%' }" />
      </div>

      <div class="percent-wrap">
        <span class="percent">{{ Math.round(progress) }}</span>
        <span class="percent-suffix">%</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loading {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #0d0d1a;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.loading::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 80% 50% at 50% 20%,
    rgba(233, 69, 96, 0.15) 0%,
    transparent 50%
  );
  animation: pulse-bg 3s ease-in-out infinite;
  pointer-events: none;
}

@keyframes pulse-bg {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.bg-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.shape {
  position: absolute;
  border-radius: 4px;
  opacity: 0.12;
  animation: float 8s ease-in-out infinite;
}

.shape-1 {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #67e8f9, #e94560);
  top: 15%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 16px;
  height: 32px;
  background: linear-gradient(180deg, #c4b5fd, #6ee7b7);
  top: 60%;
  right: 15%;
  animation-delay: -2s;
}

.shape-3 {
  width: 28px;
  height: 14px;
  background: linear-gradient(90deg, #fde047, #f9a8d4);
  bottom: 25%;
  left: 20%;
  animation-delay: -4s;
}

.shape-4 {
  width: 20px;
  height: 20px;
  background: linear-gradient(135deg, #93c5fd, #fdba74);
  top: 35%;
  right: 25%;
  animation-delay: -1s;
}

.shape-5 {
  width: 18px;
  height: 36px;
  background: linear-gradient(180deg, #e94560, #67e8f9);
  bottom: 15%;
  right: 30%;
  animation-delay: -3s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(8px, -12px) rotate(5deg);
  }
  50% {
    transform: translate(-6px, 8px) rotate(-3deg);
  }
  75% {
    transform: translate(10px, 4px) rotate(2deg);
  }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 320px;
}

.loading-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 2.5rem;
  display: flex;
  align-items: center;
  gap: 2px;
  letter-spacing: 0.15em;
}

.char {
  display: inline-block;
  background: linear-gradient(135deg, #fff 0%, #e94560 50%, #c4b5fd 100%);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: char-pop 0.6s ease-out backwards;
  animation-delay: calc(0.1s * var(--i));
}

.dot {
  display: inline-block;
  color: #e94560;
  animation: dot-blink 0.8s step-end infinite;
  margin-left: 2px;
}

@keyframes char-pop {
  0% {
    opacity: 0;
    transform: translateY(12px) scale(0.8);
  }
  60% {
    transform: translateY(-2px) scale(1.05);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes dot-blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0.2; }
}

.bar-wrap {
  width: 100%;
  height: 14px;
  border-radius: 10px;
  position: relative;
  margin-bottom: 1.25rem;
  overflow: visible;
}

.bar-bg {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.bar {
  position: relative;
  height: 100%;
  border-radius: 10px;
  overflow: hidden;
  transition: none;
  background: linear-gradient(
    90deg,
    #e94560 0%,
    #c4b5fd 40%,
    #67e8f9 100%
  );
}

.bar-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    105deg,
    transparent 0%,
    rgba(255, 255, 255, 0.4) 40%,
    transparent 60%
  );
  animation: shine 1.8s ease-in-out 1 forwards;
}

@keyframes shine {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.bar-glow {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  border-radius: 10px;
  box-shadow: 0 0 20px rgba(233, 69, 96, 0.5), 0 0 40px rgba(196, 181, 253, 0.3);
  pointer-events: none;
  transition: none;
}

.percent-wrap {
  font-variant-numeric: tabular-nums;
}

.percent {
  font-size: 1.75rem;
  font-weight: 700;
  background: linear-gradient(135deg, #fff, #e94560);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: 0.05em;
}

.percent-suffix {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 2px;
}
</style>
