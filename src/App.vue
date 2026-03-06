<script setup lang="ts">
import { ref } from 'vue'
import Home from './views/Home.vue'
import Loading from './views/Loading.vue'
import Game from './views/Game.vue'

type View = 'home' | 'loading' | 'game'

const view = ref<View>('home')
const gameLevel = ref(0)
const difficultyIndex = ref(0)

function goHome() {
  view.value = 'home'
}

function startGame(difficulty: number = 0) {
  difficultyIndex.value = difficulty
  view.value = 'loading'
}

function onLoadingComplete() {
  gameLevel.value = 0
  view.value = 'game'
}

function nextLevel() {
  if (gameLevel.value < 9) {
    gameLevel.value += 1
    view.value = 'game'
  }
}
</script>

<template>
  <Home v-if="view === 'home'" @start="startGame" />
  <Loading v-else-if="view === 'loading'" @complete="onLoadingComplete" />
  <Game
    v-else-if="view === 'game'"
    :key="`${gameLevel}-${difficultyIndex}`"
    :level-index="gameLevel"
    :difficulty-index="difficultyIndex"
    @back="goHome"
    @next-level="nextLevel"
  />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  min-height: 100%;
  height: 100%;
  overflow: hidden;
  overflow-x: hidden;
  max-width: 100vw;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}
</style>
