<script setup>
import { computed } from 'vue';
import ResourceEmoji from './ResourceEmoji.vue';


const props = defineProps(['emoji', 'name', 'resourceId', 'type'])
const emit = defineEmits(['spawn', 'openInfo'])

const colors = {
  '': 'text-white',
  discovery: 'text-amber-300 bg-amber-300/20',
  basic: 'text-white bg-white/20',
  custom: 'text-pink-300 bg-pink-300/20',
}

const resourceType = {
  basic: "basique",
  discovery: "découverte",
  custom: "personnalisé",
  other: "autre",
}

</script>

<template>
  <div class="mr-5 text-white text-md flex items-center hover:bg-white/10 transition-all duration-100 border border-transparent border-dashed hover:border-white">
    <!-- Zone de spawn -->
    <div
      class="flex-1 flex items-center text-left p-1 cursor-pointer gap-2"
      @mousedown.left.prevent="emit('spawn', props.resourceId, $event)"
    >
      <ResourceEmoji :emoji="props.emoji" class="flex-none"/>
      <div class="flex flex-col grow">
        <span class="text-md first-letter:capitalize font-bold">{{ props.name }}</span>
        <div>
          <span :class="colors[props.type]" class="border rounded-full px-2 text-xs">{{ resourceType[props.type] }}</span>
        </div>
      </div>
      <!-- 3 points -->
      <div
        v-if="props.type !== 'basic'"
        type="div"
        class="flex-none p-1 m-1 rounded cursor-pointer hover:bg-white/20"
        aria-label="Informations"
        @mousedown.left.stop="emit('openInfo', resourceId)"
      >
        <svg width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
        </svg>
      </div>
    </div>
  </div>
</template>