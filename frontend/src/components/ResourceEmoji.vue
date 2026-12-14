<script setup>
import { computed } from 'vue'
const props = defineProps({ emoji: String })

const segmenter = new Intl.Segmenter('fr', { granularity: 'grapheme' })

const splitEmojis = (str) => [...segmenter.segment(str)].map((s) => s.segment)

const emojies = computed(() => splitEmojis(props.emoji) ?? ["❓"])
</script>
<template>
    <div class="relative size-15 text-center select-none">
        <template v-if="emojies.length === 0">
            <span class="text-4xl text-white/30 absolute top-1/2 left-1/2 -translate-1/2">{{ placeholder }}</span>
        </template>
        <template v-if="emojies.length === 1">
            <span class="text-4xl absolute top-1/2 left-1/2 -translate-1/2">{{ emojies[0] }}</span>
        </template>
        <template v-else-if="emojies.length === 2">
            <span class="text-3xl absolute left-0 top-0">{{ emojies[1] }}</span>
            <span class="text-4xl absolute right-0 bottom-1">{{ emojies[0] }}</span>
        </template>
        <template v-else>
            <span class="text-shadow-xl text-2xl absolute left-0 top-0">{{ emojies[2] }}</span>
            <span class="text-shadow-xl text-2xl absolute right-0 top-0">{{ emojies[1] }}</span>
            <span class="text-shadow-xl text-4xl absolute left-1/2 bottom-1 -translate-x-1/2">{{ emojies[0] }}</span>
        </template>
    </div>
</template>