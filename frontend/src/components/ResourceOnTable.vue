<script setup>
const props = defineProps(['grabbed', 'instance', 'grabResource', 'resources'])

</script>

<template>
    <div 
        class="resource absolute left-0 top-0 text-white select-none will-change-transform z-20 cursor-grab"
            :class="[
            grabbed?.uid === instance.uid ? 'grabbed' : '',
            { 'animate-pulse opacity-50': instance.pending },
            ]"
            :style="{ transform: `translate3d(${instance.position.x}px, ${instance.position.y}px, 0)` }"
            @mousedown.prevent="grabResource(instance, $event)"
        >
    <div class="flex flex-col items-center" :class="{ danger: instance.danger }">
        <span class="text-5xl">{{ resources[instance.id].emoji }}</span>
        <span class="text-2xl">{{ resources[instance.id].name }}</span>
    </div>
  </div>

</template>