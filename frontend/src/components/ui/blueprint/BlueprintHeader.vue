<script setup>
import { Xmark } from "reicon-vue";
import SecondaryButton from "../SecondaryButton.vue";
import Button from "../Button.vue";

defineProps({
	figure: { type: String, default: "" },
	caption: { type: String, default: "" },
});

const emit = defineEmits(["close"]);
</script>

<template>
	<header
		class="relative flex items-start justify-between gap-4 px-6 pt-[clamp(1.25rem,3.5vh,3.5rem)] md:px-20"
	>
		<div class="pt-1 md:pt-2">
			<p class="text-mono-s">{{ figure }}</p>
			<p class="text-mono-xs mt-1 opacity-65">{{ caption }}</p>
		</div>
		<div class="flex items-start gap-6">
			<p class="text-mono-xs hidden pt-2 opacity-65 md:block">
				<span class="block">Lat. 45.7826</span>
				<span class="block">Lon. 4.8730</span>
			</p>
			<Button variant="secondary" :icon="Xmark" @click="emit('close')" />
		</div>
	</header>
</template>
