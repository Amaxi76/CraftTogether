<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { initDust } from '../assets/workbench_effects/dust.js'
import { initLightFlicker } from '../assets/workbench_effects/light_manager.js'

import dayOnly from '../assets/day/day_onlylight3.png'
import dayNo from '../assets/day/day_nolight3.png'
import nightOnly from '../assets/night/night_onlylight3.png'
import nightNo from '../assets/night/night_nolight3.png'
import { getCombinaison } from '@/repositories/CraftingRepository.js'
import Resource from '@/viewmodels/Resource.js'

const hour = new Date().getHours()
const isDay = ref(hour >= 7 && hour <= 18)

// Catalogue des ressources découvertes, indexé par id
const resources = ref({
  1: { type: 'basic', name: 'Air', emoji: '🌬️', crafter: null },
  2: { type: 'basic', name: 'Eau', emoji: '💧', crafter: null },
  3: { type: 'basic', name: 'Feu', emoji: '🔥', crafter: null },
  4: { type: 'basic', name: 'Terre', emoji: '🌍', crafter: null },
  5: { type: 'basic', name: 'Tornade', emoji: '🌪️', crafter: null },
})

// Exemplaires posés sur l'établi : uid = l'exemplaire, id = la ressource
let nextUid = 0
function createInstance(id, x, y) {
  return { uid: ++nextUid, id: Number(id), position: { x, y }, pending: false }
}

const visibleResources = ref([createInstance(5, 10, 10), createInstance(1, 120, 10)])
const grabbed = ref(null)
const errorMessage = ref('')
let grabbedElement = null
let offset = { x: 0, y: 0 }

function grabResource(instance, event) {
  if (event.button !== 0 || instance.pending) return
  grabbedElement = event.currentTarget
  offset = {
    x: event.clientX - instance.position.x,
    y: event.clientY - instance.position.y,
  }
  grabbed.value = instance
}

function moveResource(event) {
  if (!grabbed.value) return
  grabbed.value.position.x = event.clientX - offset.x
  grabbed.value.position.y = event.clientY - offset.y
}

function releaseResource() {
  if (!grabbed.value) return
  const source = grabbed.value
  const target = findOverlapping(grabbedElement)
  grabbed.value = null
  grabbedElement = null
  if (target) fuseResources(source, target)
}

function findOverlapping(element) {
  const other = Array.from(document.querySelectorAll('.resource'))
    .find((e) => e !== element && isOverlapping(element, e))
  if (!other) return null
  return visibleResources.value.find((r) => r.uid === Number(other.dataset.uid) && !r.pending)
}

function isOverlapping(el1, el2) {
  const a = el1.getBoundingClientRect()
  const b = el2.getBoundingClientRect()
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom)
}

function toViewModel(id) {
  return new Resource({ ...resources.value[id], id })
}

async function fuseResources(source, target) {
  source.pending = true
  target.pending = true
  errorMessage.value = ''

  try {
    const combinaison = await getCombinaison(toViewModel(source.id), toViewModel(target.id))
    const result = combinaison.result
    if (!result?.id || !result.name) {
      throw new Error('Résultat de combinaison incomplet')
    }

    resources.value[result.id] = {
      type: result.type,
      name: result.name,
      emoji: result.emoji ?? result.emojie,
      crafter: result.crafter,
    }

    // Remplace les deux ingrédients par le résultat, à la place de la cible
    visibleResources.value = visibleResources.value.filter(
      (r) => r.uid !== source.uid && r.uid !== target.uid,
    )
    visibleResources.value.push(createInstance(result.id, target.position.x, target.position.y))
  } catch (error) {
    console.error(error)
    errorMessage.value = 'La fusion a échoué : ' + error.message
    source.pending = false
    target.pending = false
  }
}

// Clic dans le panneau : pose un nouvel exemplaire sur l'établi
function spawnResource(id) {
  const shift = (nextUid % 8) * 30
  visibleResources.value.push(createInstance(id, 200 + shift, 200 + shift))
}

const onlyLightSrc = computed(() => (isDay.value ? dayOnly : nightOnly))
const noLightSrc = computed(() => (isDay.value ? dayNo : nightNo))

const onlyLightEl = ref(null)
const dustCanvas = ref(null)
let flicker, stopDust

onMounted(() => {
  flicker = initLightFlicker((v) => {
    onlyLightEl.value.style.opacity = v
  })
  // stopDust = initDust(dustCanvas.value)

  window.addEventListener('mousemove', moveResource)
  window.addEventListener('mouseup', releaseResource)
})

onUnmounted(() => {
  flicker?.stop()
  stopDust?.()
  window.removeEventListener('mousemove', moveResource)
  window.removeEventListener('mouseup', releaseResource)
})
</script>

<template>
  <div
    v-for="instance in visibleResources"
    :key="instance.uid"
    :data-uid="instance.uid"
    class="resource absolute left-0 top-0 flex flex-col items-center text-white select-none will-change-transform"
    :class="[
      grabbed?.uid === instance.uid ? 'z-30 cursor-grabbing brightness-200' : 'z-20 cursor-grab',
      { 'animate-pulse opacity-50': instance.pending },
    ]"
    :style="{ transform: `translate3d(${instance.position.x}px, ${instance.position.y}px, 0)` }"
    @mousedown.prevent="grabResource(instance, $event)"
  >
    <span class="text-5xl">{{ resources[instance.id].emoji }}</span>
    <span class="text-2xl">{{ resources[instance.id].name }}</span>
  </div>

  <div class="fixed inset-0 w-screen h-screen isolate">
    <img ref="onlyLightEl" :src="onlyLightSrc" class="layer-img mix-blend-screen">
    <img :src="noLightSrc" class="layer-img -z-10">
  </div>

  <div class="h-screen absolute right-0 w-100 top-0 drop-shadow-xl bg-side-effect bg-cover bg-no-repeat">
    <div class="flex flex-col ml-40">
      <button
        v-for="(resource, id) in resources"
        :key="id"
        type="button"
        class="text-left text-white p-5 text-2xl cursor-pointer"
        @click="spawnResource(id)"
      >
        <span>{{ resource.emoji }}</span>
        <span>{{ resource.name }}</span>
      </button>
    </div>
  </div>

  <p v-if="errorMessage" class="fixed bottom-4 left-4 z-40 rounded bg-red-900 p-3 text-white">
    {{ errorMessage }}
  </p>

  <canvas ref="dustCanvas" class="absolute inset-0 w-full h-full pointer-events-none" />
</template>

<style scoped>
@reference "tailwindcss";

.layer-img {
  @apply absolute inset-0 w-full h-full object-cover select-none pointer-events-none;
}
</style>