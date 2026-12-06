<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'

defineOptions({ inheritAttrs: false })

defineProps({
  // Classes de position de la règle (relative au plus proche parent positionné)
  trackClass: { type: String, default: 'top-0 right-0 bottom-20 w-8' },
})

// --- Réglages de la règle ---
const SPACING = 7 // px entre deux graduations
const MAJOR_EVERY = 5 // un grand trait tous les 5 traits
const MINOR_LEN = 8 // longueur d'un petit trait au repos
const MAJOR_LEN = 16 // longueur d'un grand trait au repos
const BONUS_LEN = 14 // longueur ajoutée au maximum près de la position
const RADIUS = 55 // distance (px) sur laquelle l'effet s'étend

const listEl = ref(null)
const trackEl = ref(null)
const state = reactive({ trackH: 0, ratio: 0, visible: false })

function update() {
  const list = listEl.value
  const track = trackEl.value
  if (!list || !track) return

  const maxScroll = list.scrollHeight - list.clientHeight
  state.visible = maxScroll > 0
  state.trackH = track.clientHeight
  state.ratio = maxScroll > 0 ? list.scrollTop / maxScroll : 0
}

const ticks = computed(() => {
  const count = Math.floor(state.trackH / SPACING) + 1
  const pos = state.ratio * (count - 1) * SPACING
  const result = []

  for (let i = 0; i < count; i++) {
    const y = i * SPACING
    const major = i % MAJOR_EVERY === 0
    const d = (y - pos) / RADIUS
    const influence = Math.exp(-d * d * 2) // 1 sur la position, 0 loin
    const near = influence > 0.35

    result.push({
      y,
      width: (major ? MAJOR_LEN : MINOR_LEN) + influence * BONUS_LEN,
      color: near ? 'rgb(255 255 255)' : major ? 'rgb(255 255 255 / 0.85)' : 'rgb(255 255 255 / 0.5)',
    })
  }
  return result
})

// Clic ou glissement sur la règle : le scroll suit le pointeur
let dragging = false

function scrollToPointer(event) {
  const list = listEl.value
  const rect = trackEl.value.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  list.scrollTop = ratio * (list.scrollHeight - list.clientHeight)
}

function onPointerDown(event) {
  event.preventDefault()
  dragging = true
  event.currentTarget.setPointerCapture(event.pointerId)
  scrollToPointer(event)
}

function onPointerMove(event) {
  if (dragging) scrollToPointer(event)
}

function onPointerUp() {
  dragging = false
}

let resizeObserver
let mutationObserver

onMounted(() => {
  // Taille de la liste ou de la règle modifiée
  resizeObserver = new ResizeObserver(update)
  resizeObserver.observe(listEl.value)
  resizeObserver.observe(trackEl.value)
  // Contenu modifié (recherche, tri, nouvelle ressource)
  mutationObserver = new MutationObserver(update)
  mutationObserver.observe(listEl.value, { childList: true, subtree: true })
  update()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  mutationObserver?.disconnect()
})
</script>

<template>
  <!-- display: contents : la règle se positionne par rapport au parent du composant -->
  <div class="contents">
    <div ref="listEl" v-bind="$attrs" class="ruler-scroll overflow-y-scroll" @scroll="update">
      <slot />
    </div>

    <div
      v-show="state.visible"
      ref="trackEl"
      class="ruler-track absolute cursor-pointer select-none"
      :class="trackClass"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <span
        v-for="(tick, i) in ticks"
        :key="i"
        class="absolute right-0 h-px"
        :style="{ top: `${tick.y}px`, width: `${tick.width}px`, backgroundColor: tick.color }"
      />
    </div>
  </div>
</template>

<style scoped>
/* Barre native masquée (Firefox + Chrome/Safari) */
.ruler-scroll {
  scrollbar-width: none;
}
.ruler-scroll::-webkit-scrollbar {
  display: none;
}

/* Fine ligne de base de la règle */
.ruler-track {
  border-right: 1px solid rgb(255 255 255 / 0.4);
  touch-action: none;
}
</style>