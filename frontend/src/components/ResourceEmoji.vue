<script setup>
import { computed } from 'vue'
const props = defineProps({
    emoji: String,
    placeholder: { type: String, default: "❓" },
})
const EMOJI_REGEX = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{1F9B0}-\u{1F9B3}\u{200D}\u{FE0F}]/gu
const emojies = computed(() => props.emoji?.match(EMOJI_REGEX) ?? [])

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