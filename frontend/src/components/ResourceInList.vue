<script setup>

const props = defineProps(['emoji', 'name', 'resourceId', 'type'])
const emit = defineEmits(['spawn', 'openInfo'])

const colors = {
  '':'text-white',
  'discovery': 'text-amber-300',
  'basic': 'text-white text-shadow-[0_0_10px_rgba(255_255_255_/_0.75)] ',
  'custom': 'text-pink-300 text-shadow-[0_0_10px_rgba(255_100_255_/_0.5)]'
}

</script>

<template>
  <div
    class="prompt mr-5 text-white text-2xl flex items-center hover:bg-white/10 outline-dashed transition-all duration-100 outline -outline-offset-10 outline-transparent 
    hover:outline-white/50"
  >
    <!-- Zone de spawn -->
    <button
      type="button"
      class="flex-1 flex items-center text-left p-5 cursor-pointer"
      @mousedown.left.prevent="emit('spawn', props.resourceId, $event)"
    >
      <span class="text-5xl">{{ props.emoji }}</span>
      <span :class="colors[props.type]">{{ props.name }}</span>
    </button>

    <!-- 3 points -->
    <button
      type="button"
      class="p-2 mr-5 rounded cursor-pointer hover:bg-white/20"
      aria-label="Informations"
      @click="emit('openInfo', resourceId)"
    >
      <svg width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
      </svg>
    </button>
  </div>
</template>