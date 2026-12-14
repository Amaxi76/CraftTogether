<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { Picker } from 'emoji-picker-element'
import frI18n from 'emoji-picker-element/i18n/fr'
import frDataSource from 'emoji-picker-element-data/fr/emojibase/data.json?url'
import {
  addCombinaisonExistingResult,
  addCombinaisonCustomResult,
  ApiError,
} from '@/repositories/CraftingRepository.js'
import Resource from '@/viewmodels/Resource.js'
import ResourceEmoji from './ResourceEmoji.vue'

const props = defineProps({
  resource1: { type: Object, required: true },
  resource2: { type: Object, required: true },
  resources: { type: Object, required: true }, // catalogue indexé par id
})

const emit = defineEmits(['created', 'cancel'])

const MAX_EMOJIS = 3

const mode = ref('new') // 'new' | 'existing'
const name = ref('')
const emoji = ref('')
const selectedId = ref(null)
const search = ref('')
const saving = ref(false)
const error = ref('')
const showPicker = ref(false)
const pickerHost = ref(null)

const filteredResources = computed(() =>
  Object.entries(props.resources).filter(([, r]) =>
    r.name.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)

const canSubmit = computed(() => {
  if (saving.value) return false
  if (mode.value === 'new') return Boolean(name.value.trim() && emoji.value.trim())
  return selectedId.value !== null
})

async function submit() {
  if (!canSubmit.value) return
  saving.value = true
  error.value = ''

  // Même ordre que dans getCombinaison : plus petit id en premier
  const [id1, id2] = [Number(props.resource1.id), Number(props.resource2.id)].sort((a, b) => a - b)

  try {
    const combinaison =
      mode.value === 'new'
        ? await addCombinaisonCustomResult(
            id1,
            id2,
            new Resource({
              name: name.value.trim(),
              emoji: emoji.value.trim(),
              type: 'custom',
              crafter: 2,
            }),
          )
        : await addCombinaisonExistingResult(id1, id2, Number(selectedId.value))

    emit('created', combinaison)
  } catch (e) {
    if (e instanceof ApiError && e.status === 400) {
      error.value = "L'enregistrement a échoué : " + e.message
    }
  } finally {
    saving.value = false
  }
}

function cancel() {
  if (!saving.value) emit('cancel')
}

function onKeydown(event) {
  if (event.key !== 'Escape') return
  // Échap ferme d'abord le sélecteur, puis la fenêtre
  if (showPicker.value) showPicker.value = false
  else cancel()
}


// ---- emojis ----------------------------------------------------------------

const emojiRegex = /^(?:(?:\p{Regional_Indicator}){2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u20E3)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*){1,3}$/u;
const segmenter = new Intl.Segmenter('fr', { granularity: 'grapheme' })

const splitEmojis = (str) => [...segmenter.segment(str)].map((s) => s.segment)
// MAX_EMOJIS emojis au maximum (un emoji composé compte pour un seul)
const limitEmojis = (str) => splitEmojis(str).slice(0, MAX_EMOJIS).join('')

function handleEmojiInputChange(event) {
  const saisie = event.target.value
  const matches = saisie.match(emojiRegex)
  const nettoye = limitEmojis(matches ? matches.join('') : '')

  emoji.value = nettoye
  event.target.value = nettoye
}

const nbEmoji = computed(() => (emoji.value ? splitEmojis(emoji.value).length : 0))

function addEmoji(unicode) {
  emoji.value = limitEmojis(emoji.value + unicode)
  if (nbEmoji.value >= MAX_EMOJIS) showPicker.value = false
}

function removeLastEmoji() {
  emoji.value = splitEmojis(emoji.value).slice(0, -1).join('')
}

function shiftEmoji() {
  const emojiArray = emoji.value.match(emojiRegex)
  
  if (!emojiArray || emojiArray.length <= 1) {
    return
  }
  emojiArray.push(emojiArray.shift())
  emoji.value = emojiArray.join("")
}

async function togglePicker() {
  showPicker.value = !showPicker.value
  if (!showPicker.value) return

  await nextTick()
  const host = pickerHost.value
  if (!host || host.childElementCount) return // déjà créé

  const picker = new Picker({ locale: 'fr', i18n: frI18n, dataSource: frDataSource })
  picker.classList.add('dark')
  picker.style.width = '100%'
  picker.style.height = '20rem'
  picker.style.setProperty('--background', 'rgb(3 89 142 / 0.9)')
  picker.style.setProperty('--border-color', 'rgb(255 255 255 / 0.4)')
  picker.addEventListener('emoji-click', (event) => addEmoji(event.detail.unicode))
  host.appendChild(picker)
}

watch(mode, () => {
  showPicker.value = false
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  togglePicker()
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      class="backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      @click.self="cancel"
    >
      <!-- Feuille : se déroule via la variable --p (0 -> 1) -->
      <div class="sheet relative flex max-h-full w-full max-w-2xl drop-shadow-2xl">
        <form
          role="dialog"
          aria-modal="true"
          class="paper max-h-full w-full overflow-y-auto bg-cover px-8 py-7 font-mono text-white sm:px-12"
          @submit.prevent="submit"
        >
          <!-- Titre -->
          <h3 class="mb-6 flex items-center gap-4 text-lg uppercase tracking-[0.3em]">
            <span class="h-px flex-1 bg-white/50" />
            Nouveau plan
            <span class="h-px flex-1 bg-white/50" />
          </h3>

          <!-- Recette : A + B -->
          <div class="mb-6 flex items-center justify-center gap-2 border border-dashed border-white/60 bg-blue-950/25 py-4">
            <div class="flex w-32 flex-col items-center gap-3 text-center">
              <ResourceEmoji :emoji="resource1.emoji" class="border rounded-full border-dashed bg-white/10 overflow-hidden" />
              <span class="text-sm">{{ resource1.name }}</span>
            </div>

            <!-- "+" fin -->
            <svg viewBox="0 0 40 40" class="size-10 shrink-0 text-white/90" aria-hidden="true">
              <path d="M20 4 V36 M4 20 H36" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" fill="none" />
            </svg>

            <div class="flex w-32 flex-col items-center gap-3 text-center">
              <ResourceEmoji :emoji="resource2.emoji" class="border rounded-full border-dashed bg-white/10 overflow-hidden" />
              <span class="text-sm">{{ resource2.name }}</span>
            </div>
          </div>

          <!-- Choix du mode -->
          <div class="mb-5 grid grid-cols-2 border border-white/60 text-sm uppercase tracking-widest">
            <button
              type="button"
              class="cursor-pointer p-2 transition-colors duration-150"
              :class="mode === 'new' ? 'bg-white/25 text-amber-200' : 'hover:bg-white/10'"
              @click="mode = 'new'"
            >
              Nouvel élément
            </button>
            <button
              type="button"
              class="cursor-pointer border-l border-white/60 p-2 transition-colors duration-150"
              :class="mode === 'existing' ? 'bg-white/25 text-amber-200' : 'hover:bg-white/10'"
              @click="mode = 'existing'"
            >
              Élément existant
            </button>
          </div>

          <!-- Nouvel élément -->
          <div v-if="mode === 'new'">
            <div class="flex items-center gap-4 my-1">
              <div class="flex shrink-0 flex-col items-center gap-2">
                
                <ResourceEmoji
                  :emoji="emoji" 
                  class="rounded-full border border-dashed border-white/70 bg-white/10 text-center cursor-pointer hover:bg-white/20 overflow-hidden"
                  :aria-expanded="showPicker"
                  @click="shiftEmoji" />
                
              </div>
              <input
                v-model="name"
                aria-label="Nom"
                placeholder="Nom de l'élément"
                maxlength="50"
                class="min-w-0 flex-1 border-b border-white/70 bg-transparent p-2 text-lg placeholder:text-white/40 focus:border-amber-200 focus:outline-none"
              />
            </div>
            <div class="flex gap-1 text-xs uppercase tracking-wider justify-end my-1">
              <button
                type="button"
                class="cursor-pointer border border-white/60 px-2 py-1 transition-colors duration-150 hover:bg-white/10"
                :class="showPicker ? 'bg-white/25 text-amber-200' : ''"
                :aria-expanded="showPicker"
                @click="togglePicker"
              >
                Emoji {{ nbEmoji }}/{{ MAX_EMOJIS }}
              </button>
              <button
                type="button"
                aria-label="Effacer le dernier emoji"
                class="cursor-pointer border border-white/60 px-2 py-1 transition-colors duration-150 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="!emoji"
                @click="removeLastEmoji"
              >
                
                    <svg width="1.5em" height="1.5em" viewBox="0 -5 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" aria-hidden="true" focusable="false"><defs /><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage"><g sketch:type="MSLayerGroup" transform="translate(-516.000000, -1144.000000)" fill="#ffffff"><path d="M538.708,1151.28 C538.314,1150.89 537.676,1150.89 537.281,1151.28 L534.981,1153.58 L532.742,1151.34 C532.352,1150.95 531.718,1150.95 531.327,1151.34 C530.936,1151.73 530.936,1152.37 531.327,1152.76 L533.566,1154.99 L531.298,1157.26 C530.904,1157.65 530.904,1158.29 531.298,1158.69 C531.692,1159.08 532.331,1159.08 532.725,1158.69 L534.993,1156.42 L537.232,1158.66 C537.623,1159.05 538.257,1159.05 538.647,1158.66 C539.039,1158.27 539.039,1157.63 538.647,1157.24 L536.408,1155.01 L538.708,1152.71 C539.103,1152.31 539.103,1151.68 538.708,1151.28 L538.708,1151.28 Z M545.998,1162 C545.998,1163.1 545.102,1164 543.996,1164 L526.467,1164 L518.316,1154.98 L526.438,1146 L543.996,1146 C545.102,1146 545.998,1146.9 545.998,1148 L545.998,1162 L545.998,1162 Z M543.996,1144 L526.051,1144 C525.771,1143.98 525.485,1144.07 525.271,1144.28 L516.285,1154.22 C516.074,1154.43 515.983,1154.71 515.998,1154.98 C515.983,1155.26 516.074,1155.54 516.285,1155.75 L525.271,1165.69 C525.467,1165.88 525.723,1165.98 525.979,1165.98 L525.979,1166 L543.996,1166 C546.207,1166 548,1164.21 548,1162 L548,1148 C548,1145.79 546.207,1144 543.996,1144 L543.996,1144 Z" sketch:type="MSShapeGroup" /></g></g></svg>
              </button>
            </div>

            <div v-show="showPicker" ref="pickerHost" class="my-1"></div>
          </div>

          <!-- Élément existant -->
          <div v-else>
            <input
              v-model="search"
              aria-label="Rechercher"
              placeholder="Rechercher..."
              class="mb-3 w-full border-b border-white/70 bg-transparent p-2 placeholder:text-white/40 focus:border-amber-200 focus:outline-none"
            />
            <div class="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1 scheme-dark">
              <button
                v-for="[id, resource] in filteredResources"
                :key="id"
                type="button"
                class="flex cursor-pointer items-center gap-3 border p-2 text-left transition-colors duration-150"
                :class="
                  selectedId === id
                    ? 'border-amber-200 bg-amber-200/15 text-amber-200'
                    : 'border-transparent hover:bg-white/10'
                "
                @click="selectedId = id"
              >
                <span class="text-3xl">{{ resource.emoji }}</span>
                {{ resource.name }}
              </button>
              <p v-if="!filteredResources.length" class="text-white/60">Aucun résultat</p>
            </div>
          </div>

          <p v-if="error" class="mt-4 border border-red-300/60 bg-red-950/40 p-2 text-sm text-red-200">
            {{ error }}
          </p>

          <!-- Actions -->
          <div class="mt-7 flex justify-center gap-3">
            <button
              type="button"
              class="w-32 cursor-pointer border border-red-300 px-4 py-2 uppercase tracking-widest text-red-200 transition-colors hover:bg-red-300/30"
              :disabled="saving"
              @click="cancel"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="w-32 cursor-pointer border border-green-300 px-4 py-2 uppercase tracking-widest text-green-200 transition-colors hover:not-disabled:bg-green-200/30 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!canSubmit"
            >
              {{ saving ? 'Envoi...' : 'Créer' }}
            </button>
          </div>
        </form>

        <!-- Rouleau : le dos blanc du papier, au bord de la partie déroulée -->
        <div class="roll pointer-events-none absolute -inset-x-2" aria-hidden="true" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Progression du déroulé, animable grâce à @property */
@property --p {
  syntax: '<number>';
  inherits: true;
  initial-value: 1;
}

.backdrop {
  animation: fade-in 0.3s ease-out both;
}

.sheet {
  animation: unroll 0.95s cubic-bezier(0.45, 0.05, 0.25, 1) both;
}

/* La feuille se découvre du haut vers le bas */
.paper {
  clip-path: inset(0 0 calc((1 - var(--p)) * 100%) 0);
  background:
    linear-gradient(rgb(0 0 0 / 0.25), rgb(0 0 0 / 0.25)),
    url('@/assets/popup_window_notear.png') center / cover;
}

/* Rouleau blanc : un cylindre qui s'amincit en se déroulant */
.roll {
  top: calc(var(--p) * 100%);
  height: calc(64px * (1 - var(--p)) + 8px);
  transform: translateY(-45%);
  border-radius: 6px;
  background: linear-gradient(
    to bottom,
    #a9a9a9 0%,
    #f4f4f4 25%,
    #ffffff 45%,
    #dcdcdc 75%,
    #9d9d9d 100%
  );
  box-shadow:
    0 -6px 12px rgb(0 0 0 / 0.35),
    0 3px 6px rgb(0 0 0 / 0.3);
  animation: roll-fade 0.95s linear both;
}

@keyframes unroll {
  from { --p: 0; }
  to { --p: 1; }
}

@keyframes roll-fade {
  0%, 88% { opacity: 1; }
  100% { opacity: 0; }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .sheet, .backdrop { animation: none; }
  .roll { display: none; }
}
</style>