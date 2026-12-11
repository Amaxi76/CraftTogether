<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import BlueprintBackground from "./BlueprintBackground.vue";
import BlueprintHeader from "./BlueprintHeader.vue";
import BlueprintFooter from "./BlueprintFooter.vue";

defineProps({
	figure: { type: String, default: "" },
	caption: { type: String, default: "" },
});

const emit = defineEmits(["close"]);

const onKey = (e) => {
	if (e.key === "Escape") emit("close");
};

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
	<div class="fixed inset-0 z-50 flex items-center justify-center md:p-6">
		<div
			class="absolute inset-0 bg-ink-900/60 backdrop-blur-xs transition-all"
			@click="emit('close')"
		/>

		<section
			class="relative h-dvh w-full overflow-y-auto md:h-auto md:max-h-[calc(100dvh-48px)] md:w-200 md:shadow-[0_24px_64px_-16px_rgb(28_24_21/0.55)]"
		>
			<BlueprintBackground>
				<BlueprintHeader :figure="figure" :caption="caption" @close="emit('close')" />

				<main class="relative flex-1">
					<slot />
				</main>

				<BlueprintFooter />
			</BlueprintBackground>
		</section>
	</div>
</template>
