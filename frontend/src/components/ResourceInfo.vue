<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const emit = defineEmits(['close'])

const props = defineProps({
  resources: { type: Object, required: true },
  resourceId: { type: Number, required: true },
  combinaisons: { type: [Object, Array], required: true },
})

// État local : permet de jouer l'animation de sortie avant de prévenir le parent
const open = ref(true)

function close() {
  open.value = false
}

const resource = computed(
  () => props.resources[props.resourceId] ?? { emoji: '❔', name: 'Inconnu', type: '', crafter: null },
)

const typeLabels = {
  basic: 'Élément de base',
  discovery: 'Découverte',
  custom: 'Création',
}

const typeLabel = computed(() => typeLabels[resource.value.type] ?? 'Élément')

function crafterName(crafter) {
  return crafter?.nickname ?? ''
}

function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('fr-FR') : ''
}

// TODO : relier le nom du créateur de la ressource (resource.value.crafter)
const resourceCreator = computed(() => crafterName(resource.value.crafter))

const recipes = computed(() =>
  (props.combinaisons[props.resourceId] ?? []).map((c) => ({
    key: `${c.resource1Id}-${c.resource2Id}`,
    ingredients: [c.resource1Id, c.resource2Id].map(
      (id) => props.resources[id] ?? { emoji: '❔', name: 'Inconnu' },
    ),
    creator: crafterName(c.crafter),
    date: formatDate(c.discoveredAt),
  })),
)

function onKeydown(event) {
  if (event.key === 'Escape') close()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer" appear @after-leave="emit('close')">
      <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center">
        <div class="backdrop absolute inset-0 bg-black/60 backdrop-blur-xs" @click="close" />

        <section
          role="dialog"
          aria-modal="true"
          :aria-label="resource.name"
          class="drawer-panel relative flex h-[85vh] w-full max-w-2xl flex-col text-white"
        >
          <!-- Façade en bois -->
          <header class="wood relative z-10 flex h-16 shrink-0 items-center justify-center rounded-t-xl">
            <div class="brass h-4 w-36 rounded-full" />
            <button
              type="button"
              aria-label="Fermer"
              class="brass absolute right-4 flex size-10 cursor-pointer items-center justify-center rounded-full text-lg font-bold text-amber-950 transition-transform duration-300 ease-[cubic-bezier(0.34,1.8,0.64,1)] hover:scale-115"
              @click="close"
            >
              ✕
            </button>
          </header>

          <!-- Feuille blueprint -->
          <div class="min-h-0 flex-1 bg-popup-window bg-size-[100%_100%] bg-no-repeat px-[14%] py-6 font-mono drop-shadow-2xl">
            <div class="flex h-full flex-col gap-5 overflow-y-auto pr-1 scheme-dark">

              <!-- Fiche de la ressource -->
              <div class="flex flex-col items-center gap-2 text-center">
                <div class="flex size-28 items-center justify-center rounded-full border-2 border-dashed border-white/70 bg-white/10">
                  <span class="text-6xl">{{ resource.emoji }}</span>
                </div>
                <h2 class="text-3xl font-bold uppercase tracking-widest">{{ resource.name }}</h2>
                <span class="border border-white/60 px-3 py-0.5 text-xs uppercase tracking-widest">
                  {{ typeLabel }}
                </span>
              </div>

              <!-- Cartouche du créateur -->
              <dl class="flex border border-white/60 text-sm">
                <dt class="border-r border-white/60 bg-white/10 px-3 py-2 uppercase">Créateur</dt>
                <dd class="flex-1 px-3 py-2">{{ resourceCreator || '—' }}</dd>
              </dl>

              <!-- Combinaisons -->
              <div>
                <h3 class="mb-3 flex items-center gap-3 text-sm uppercase tracking-widest">
                  <span class="h-px flex-1 bg-white/50" />
                  Plans de fabrication ({{ recipes.length }})
                  <span class="h-px flex-1 bg-white/50" />
                </h3>

                <p v-if="!recipes.length" class="text-center text-sm text-white/70">
                  Aucun plan connu pour cet élément.
                </p>

                <ul v-else class="flex flex-col gap-3">
                  <li
                    v-for="(recipe, index) in recipes"
                    :key="recipe.key"
                    class="border border-dashed border-white/50 bg-blue-950/30 p-3 transition-colors hover:bg-white/10"
                  >
                    <p class="mb-2 text-xs text-white/60">PLAN N°{{ index + 1 }}</p>

                    <div class="flex items-center justify-center gap-4">
                      <template v-for="(ingredient, i) in recipe.ingredients" :key="i">
                        <span v-if="i > 0" class="text-2xl">+</span>
                        <div class="flex w-28 flex-col items-center text-center">
                          <span class="text-4xl">{{ ingredient.emoji }}</span>
                          <span class="text-sm">{{ ingredient.name }}</span>
                        </div>
                      </template>
                    </div>

                    <p class="mt-2 border-t border-white/30 pt-2 text-right text-xs text-white/80">
                      Tracé par : {{ recipe.creator || '—' }}<template v-if="recipe.date"> · Découvert le {{ recipe.date }}</template>
                    </p>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>

/* Animation du tiroir */
.drawer-enter-active,
.drawer-leave-active {
  transition: all 0.5s;
}

.drawer-enter-active .backdrop,
.drawer-leave-active .backdrop {
  transition: opacity 0.35s;
}

.drawer-enter-active .drawer-panel {
  transition: transform 0.5s cubic-bezier(0.34, 1.25, 0.64, 1);
}

.drawer-leave-active .drawer-panel {
  transition: transform 0.35s cubic-bezier(0.5, 0, 0.75, 0);
}

.drawer-enter-from .backdrop,
.drawer-leave-to .backdrop {
  opacity: 0;
}

.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateY(100%);
}
</style>