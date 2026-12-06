<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { initDust } from '../assets/workbench_effects/dust.js'
import { initLightFlicker } from '../assets/workbench_effects/light_manager.js'

import dayOnly from '../assets/day/day_onlylight3.png'
import dayNo from '../assets/day/day_nolight3.png'
import nightOnly from '../assets/night/night_onlylight3.png'
import nightNo from '../assets/night/night_nolight3.png'
import { getInventory, getCombinaison } from '@/repositories/CraftingRepository.js'
import Resource from '@/viewmodels/Resource.js'
import ResourceOnTable from '@/components/ResourceOnTable.vue'
import ResourceInList from '@/components/ResourceInList.vue'
import NewCombinaisonModal from '@/components/NewCombinaisonModal.vue'
import { fuse, PRESETS } from '@/assets/fusion_lib_v3.js'
import ResourceInfo from '@/components/ResourceInfo.vue'
import NewCombinaisonPrompt from '@/components/NewCombinaisonPrompt.vue'

const hour = new Date().getHours()
const isDay = ref(hour >= 7 && hour <= 18)

// Catalogue des ressources découvertes, indexé par id
const resources = ref({})

const combinaisons = ref({})

const resourceSearch = ref('')


const resourceVisibleSearch = computed(()=>{
  const temp = []
  for ( const [ id, resource] of Object.entries(resources.value)) {
    if (resource.name.toLowerCase().includes(resourceSearch.value.toLowerCase())){
      temp.push(id)
    }
  }
  return temp
})

async function refreshResources() {
  resources.value = {}

  const result = await getInventory(2)
  combinaisons.value = result.combinaisons
  for (const resource of result.resources) {
    resources.value[resource.id] = {
      name: resource.name,
      emoji: resource.emoji,
      crafter: resource.crafter,
      type: resource.type,
    }
  }
}

refreshResources()

const elements = new Map()

function getElement(instance) {
  return elements.get(instance.uid)
}

function setElement(uid, component) {
  if (component) elements.set(uid, component.$el)
  else elements.delete(uid)
}

// Exemplaires posés sur l'établi : uid = l'exemplaire, id = la ressource
let nextUid = 0
function createInstance(id, x, y) {
  return { uid: ++nextUid, id: Number(id), position: { x, y }, pending: false }
}

const visibleResources = ref([])
const grabbed = ref(null)
const errorMessage = ref('')
// Paire sans combinaison connue : { source, target } tant que la fenêtre est ouverte
const unknownPair = ref(null)
const showModal = ref(false)
let offset = { x: 0, y: 0 }
const resourceLookedUp = ref(null)

function grabResource(instance, event) {
  if (event.button !== 0 || instance.pending ) return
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
  grabbed.value.danger = isInSidebar(getElement(grabbed.value))
}

function isInSidebar(el){
  return el.getBoundingClientRect().left > window.innerWidth - 400
}

function releaseResource() {
  if (!grabbed.value) return
  const source = grabbed.value
  const target = findOverlapping(getElement(source))
  grabbed.value = null
  if (target) {
    fuseResources(source, target)
  } else {
    if (isInSidebar(getElement(source))){
      visibleResources.value = visibleResources.value.filter(e => e !== source)
    }
  }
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

function detach(instance) {
  const element = getElement(instance)
  const rect = element.getBoundingClientRect()
  const clone = element.cloneNode(true)
  clone.classList.remove('resource', 'grabbed', 'animate-pulse', 'opacity-50')
  clone.removeAttribute('data-uid')
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    transform: 'none',
    zIndex: 30,
  })
  document.body.appendChild(clone)
  visibleResources.value = visibleResources.value.filter((r) => r.uid !== instance.uid)
  return clone
}

function registerCombinaison(combinaison) {
  const resource1Id = combinaison.resource1.id
  const resource2Id = combinaison.resource2.id
  const list = (combinaisons.value[combinaison.result.id] ??= [])

  const exists = list.some(
    (c) =>
      (c.resource1Id === resource1Id && c.resource2Id === resource2Id) ||
      (c.resource1Id === resource2Id && c.resource2Id === resource1Id),
  )
  if (exists) return

  list.push({
    resource1Id,
    resource2Id,
    crafter: combinaison.crafter,
    discoveredAt: new Date().toISOString(),
  })
}

async function fuseResources(source, target) {
  source.pending = true
  target.pending = true
  errorMessage.value = ''

  try {
    const combinaison = await getCombinaison(toViewModel(source.id), toViewModel(target.id))
    await applyCombinaison(source, target, combinaison)
    registerCombinaison(combinaison)
  } catch (error) {
    // 404 = la combinaison n'existe pas encore dans la base
    if (error.message.includes('404')) {
      askNewCombinaison(source, target)
    } else {
      failFusion(source, target, error)
    }
  }
}

function askNewCombinaison(source, target) {
  // Si la modale est déjà ouverte, on libère simplement la nouvelle paire
  if (showModal.value) {
    source.pending = false
    target.pending = false
    return
  }
  // Une ancienne bulle est remplacée par la nouvelle
  if (unknownPair.value) cancelCombinaison()

  const a = getElement(source).getBoundingClientRect()
  const b = getElement(target).getBoundingClientRect()
  const x = (a.left + a.width / 2 + b.left + b.width / 2) / 2
  const y = (a.top + a.height / 2 + b.top + b.height / 2) / 2

  unknownPair.value = {
    source,
    target,
    // on évite que la bulle sorte de l'écran
    x: Math.min(Math.max(x, 180), window.innerWidth - 180),
    y: Math.min(Math.max(y, 80), window.innerHeight - 80),
  }
}

async function applyCombinaison(source, target, combinaison) {
  const result = combinaison.result
  if (!result?.id || !result.name) {
    throw new Error('Résultat de combinaison incomplet')
  }

  resources.value[result.id] = {
    type: result.type,
    name: result.name,
    emoji: result.emoji,
    crafter: result.crafter,
  }
  registerCombinaison(combinaison)

  const a = detach(source)
  const b = detach(target)
  await fuse(a, b, (x, y) => createResource(result.id, x, y), PRESETS.spiral)
}

function failFusion(source, target, error) {
  console.error(error)
  errorMessage.value = 'La fusion a échoué : ' + error.message
  source.pending = false
  target.pending = false
}

async function onCombinaisonCreated(combinaison) {
  const { source, target } = unknownPair.value
  showModal.value = false
  unknownPair.value = null
  try {
    await applyCombinaison(source, target, combinaison)
    registerCombinaison(combinaison)
  } catch (error) {
    failFusion(source, target, error)
  }
}

function cancelCombinaison() {
  if (!unknownPair.value) return
  unknownPair.value.source.pending = false
  unknownPair.value.target.pending = false
  unknownPair.value = null
  showModal.value = false
}


// Clic dans le panneau : pose un nouvel exemplaire sur l'établi
function spawnResource(id, event) {
  offset = { x: 40, y: 20 }
  grabbed.value = addResource(id, event.clientX - offset.x, event.clientY - offset.y)
}

function addResource(id, x, y) {
  visibleResources.value.push(createInstance(id, x, y))
  return visibleResources.value.at(-1)
}


async function createResource(id, x, y) {
  const instance = addResource(id, x, y)
  await nextTick()
  const element = getElement(instance)
  instance.position.x = x - element.offsetWidth / 2
  instance.position.y = y - element.offsetHeight / 2
  await nextTick()
  return element.firstElementChild
}

const onlyLightSrc = computed(() => (isDay.value ? dayOnly : nightOnly))
const noLightSrc = computed(() => (isDay.value ? dayNo : nightNo))

const onlyLightEl = ref(null)
const dustCanvas = ref(null)
let flicker, stopDust

function openResourceInfo(resourceId) {
  resourceLookedUp.value = Number(resourceId)
}

onMounted(() => {
  console.log(resources.value)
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
  <div class="absolute top-0 left-0 w-full h-full overflow-hidden">
  <ResourceOnTable :ref="(component) => setElement(instance.uid, component)"
  v-for="instance in visibleResources"
    :key="instance.uid"
    :data-uid="instance.uid"
    :grabbed="grabbed" 
    :instance="instance" 
    :resources="resources"
    @grab="grabResource"
    >
  </ResourceOnTable>
  </div>

  <div class="fixed inset-0 w-screen h-screen isolate">
    <img ref="onlyLightEl" :src="onlyLightSrc" class="layer-img mix-blend-screen">
    <img :src="noLightSrc" class="layer-img -z-10">
  </div>

  <div class="h-screen absolute right-0 w-100 top-0 bottom-0 drop-shadow-[0_0_10px_rgba(0_0_0/1.0)] bg-side-effect bg-cover bg-no-repeat">
    <div class="flex flex-col ml-20 overflow-y-scroll h-full pb-20">
    <ResourceInList
    v-for="id in resourceVisibleSearch"
      :key="id" 
      :emoji="resources[id].emoji" 
      :name="resources[id].name"
      :type="resources[id].type"
      :resource-id="id"
      @spawn="spawnResource"
      @open-info="openResourceInfo"
      >
    </ResourceInList>
    </div>
    <input v-model="resourceSearch" type="text" placeholder="Recherche" 
      class="absolute bottom-0 backdrop-blur-2xl p-3 border border-white text-white border-dashed ml-20 mr-10 mb-2 focus:outline-none"
      />
  </div>

  <Transition name="pop">
    <NewCombinaisonPrompt
      v-if="unknownPair && !showModal"
      :key="`${unknownPair.source.uid}-${unknownPair.target.uid}`"
      :x="unknownPair.x"
      :y="unknownPair.y"
      @confirm="showModal = true"
      @cancel="cancelCombinaison"
    />
  </Transition>

  <NewCombinaisonModal
    v-if="unknownPair && showModal"
    :resource1="toViewModel(unknownPair.source.id)"
    :resource2="toViewModel(unknownPair.target.id)"
    :resources="resources"
    @created="onCombinaisonCreated"
    @cancel="cancelCombinaison"
  />

  <ResourceInfo
  v-if="resourceLookedUp"
  :combinaisons="combinaisons"
  :resources="resources"
  :resource-id="resourceLookedUp"
  @close="resourceLookedUp = undefined"
  >
  
  </ResourceInfo>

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