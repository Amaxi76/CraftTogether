<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import ResourceEmoji from './ResourceEmoji.vue';
import Resource from '@/viewmodels/Resource.js';

const MIN_SIZE = 0.8
const MAX_SIZE = 1.2
const height = ref(1000)


function updateHeight() {
  height.value = window.innerHeight
}

const props = defineProps({
  grabbed: { type: Object },
  instance: { type: Object },
  resources: { type: Object },
  nouveauUid: { type: Number, default: null },
})

const emit = defineEmits(['grab', 'duplicate'])

const isGrabbed = computed(()=>{
    return props.grabbed?.uid === props.instance.uid
})
const isNew = computed(()=>{
    return props.nouveauUid === props.instance.uid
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
    <img src="../assets/newEffect.png" v-if="isNew"
     class="animate-spin w-30 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none max-w-none"/>
    <div class="flex flex-col items-center transition-transform duration-50 will-change-transform cursor-grab" 
    :style="{transform: `scale(${(instance.position.y/height)*(MAX_SIZE-MIN_SIZE) + MIN_SIZE})`}"
    :class="{
        danger: instance.danger,
        'animate-pulse opacity-50': instance.pending,
        'cursor-grabbing -translate-y-3': isGrabbed,
        'drop-shadow-[0_0_5px] drop-shadow-amber-50/50': instance.overlay
      }"
    @mousedown.prevent="emit('grab', instance, $event)"
    @dblclick.prevent="emit('duplicate', instance)">
        <ResourceEmoji :emoji="props.resources[props.instance.id].emoji"/>
        <span class="text-sm max-w-30 text-center">{{ props.resources[props.instance.id].name }}</span>
    </div>
    <div class="absolute bg-black/80 w-full h-5 blur-md"
    :class="{ 'blur-lg bg-black/20': isGrabbed }"></div>
  </div>

</template>