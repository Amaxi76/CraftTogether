<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  addCombinaisonExistingResult,
  addCombinaisonCustomResult,
} from '@/repositories/CraftingRepository.js'
import Resource from '@/viewmodels/Resource.js'

const props = defineProps({
  resource1: { type: Object, required: true },
  resource2: { type: Object, required: true },
  resources: { type: Object, required: true }, // catalogue indexé par id
})

const emit = defineEmits(['created', 'cancel'])

const mode = ref('new') // 'new' | 'existing'
const name = ref('')
const emoji = ref('')
const selectedId = ref(null)
const search = ref('')
const saving = ref(false)
const error = ref('')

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
    console.error(e)
    error.value = "L'enregistrement a échoué : " + e.message
  } finally {
    saving.value = false
  }
}

function cancel() {
  if (!saving.value) emit('cancel')
}

function onKeydown(event) {
  if (event.key === 'Escape') cancel()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" @click.self="cancel">
      <form
        role="dialog"
        aria-modal="true"
        class="w-full max-w-md max-h-full overflow-y-auto rounded-xl bg-stone-800 p-6 text-white shadow-2xl"
        @submit.prevent="submit"
      >
        <h2 class="mb-4 text-center text-xl font-bold">Nouvelle combinaison</h2>

        <div class="mb-6 flex items-center justify-center gap-4">
          <div class="flex w-28 flex-col items-center rounded-lg bg-stone-700 p-3">
            <span class="text-4xl">{{ resource1.emoji }}</span>
            <span>{{ resource1.name }}</span>
          </div>
          <span class="text-2xl">+</span>
          <div class="flex w-28 flex-col items-center rounded-lg bg-stone-700 p-3">
            <span class="text-4xl">{{ resource2.emoji }}</span>
            <span>{{ resource2.name }}</span>
          </div>
        </div>

        <div class="mb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            class="cursor-pointer rounded p-2"
            :class="mode === 'new' ? 'bg-amber-600' : 'bg-stone-700'"
            @click="mode = 'new'"
          >
            Nouvel élément
          </button>
          <button
            type="button"
            class="cursor-pointer rounded p-2"
            :class="mode === 'existing' ? 'bg-amber-600' : 'bg-stone-700'"
            @click="mode = 'existing'"
          >
            Élément existant
          </button>
        </div>

        <div v-if="mode === 'new'" class="flex gap-2">
          <input v-model="emoji" aria-label="Emoji" placeholder="✨" maxlength="16"
            class="w-16 rounded bg-stone-700 p-2 text-center text-2xl">
          <input v-model="name" aria-label="Nom" placeholder="Nom de l'élément" maxlength="50"
            class="min-w-0 flex-1 rounded bg-stone-700 p-2">
        </div>

        <div v-else>
          <input v-model="search" aria-label="Rechercher" placeholder="Rechercher..."
            class="mb-2 w-full rounded bg-stone-700 p-2">
          <div class="flex max-h-48 flex-col gap-1 overflow-y-auto">
            <button
              v-for="[id, resource] in filteredResources"
              :key="id"
              type="button"
              class="cursor-pointer rounded p-2 text-left"
              :class="selectedId === id ? 'bg-amber-600' : 'bg-stone-700'"
              @click="selectedId = id"
            >
              {{ resource.emoji }} {{ resource.name }}
            </button>
            <p v-if="!filteredResources.length" class="text-stone-400">Aucun résultat</p>
          </div>
        </div>

        <p v-if="error" class="mt-3 text-red-400">{{ error }}</p>

        <div class="mt-6 flex justify-end gap-2">
          <button type="button" class="cursor-pointer rounded bg-stone-600 px-4 py-2" :disabled="saving" @click="cancel">
            Annuler
          </button>
          <button type="submit" class="cursor-pointer rounded bg-green-700 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="!canSubmit">
            {{ saving ? 'Enregistrement...' : 'Créer' }}
          </button>
        </div>
      </form>
    </div>
  </Teleport>
</template>