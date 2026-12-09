<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import ResourceEmoji from './ResourceEmoji.vue';

const MIN_SIZE = 0.8
const MAX_SIZE = 1.2
const height = ref(1000)


function updateHeight() {
  height.value = window.innerHeight
}

const props = defineProps(['grabbed', 'instance', 'resources'])
const emit = defineEmits(['grab'])

const isGrabbed = computed(()=>{
    return props.grabbed?.uid === props.instance.uid
})


onMounted(() => {
  updateHeight()
  window.addEventListener('resize', updateHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateHeight)
})

</script>

<template>
    <div 
        class="resource absolute left-0 top-0 text-white select-none will-change-transform z-20 perspective-dramatic transform-3d"
            :style="{ transform: `translate3d(${instance.position.x}px, ${instance.position.y}px, ${instance.position.y}px)` }">
    <div class="flex flex-col items-center transition-transform duration-50 will-change-transform cursor-grab" 
    :style="{transform: `scale(${(instance.position.y/height)*(MAX_SIZE-MIN_SIZE) + MIN_SIZE})`}"
    :class="{
        danger: instance.danger,
        'animate-pulse opacity-50': instance.pending,
        'cursor-grabbing -translate-y-3': isGrabbed,
        'drop-shadow-[0_0_5px] drop-shadow-amber-50/50': instance.overlay
      }"
    @mousedown.prevent="emit('grab',instance, $event)">
        <ResourceEmoji :emoji="props.resources[props.instance.id].emoji"/>
        <span class="text-sm max-w-30 text-center">{{ props.resources[props.instance.id].name }}</span>
    </div>
    <div class="absolute bg-black/80 w-full h-5 blur-md"
    :class="{ 'blur-lg bg-black/20': isGrabbed }"></div>
  </div>

</template>