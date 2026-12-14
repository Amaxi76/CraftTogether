<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useBlueprintStage } from "@/composables/blueprintStage.js";
import BlueprintBackground from "./BlueprintBackground.vue";
import BlueprintHeader from "./BlueprintHeader.vue";
import BlueprintFooter from "./BlueprintFooter.vue";

defineProps({
	figure: { type: String, default: "" },
	caption: { type: String, default: "" },
});

const emit = defineEmits(["close"]);

// Si une scène 3D est présente, le popup se pose sur la feuille dépliée, qui prend sa taille.
const stage = useBlueprintStage();
const on3dSheet = computed(() => stage?.isActive.value ?? false);
const panel = ref();

const onKey = (e) => {
	if (e.key === "Escape") emit("close");
};

let observer;
onMounted(() => {
	window.addEventListener("keydown", onKey);
	if (!stage) return;
	observer = new ResizeObserver(() =>
		stage.setPanelSize(panel.value.offsetWidth, panel.value.offsetHeight),
	);
	observer.observe(panel.value);
});
onBeforeUnmount(() => {
	window.removeEventListener("keydown", onKey);
	observer?.disconnect();
});
</script>

<template>
	<div
		class="fixed inset-0 z-50 flex items-center justify-center md:p-6"
		:class="{ 'pointer-events-none': stage && stage.reveal.value < 1 }"
		:style="{ opacity: stage?.reveal.value }"
	>
		<div
			class="absolute inset-0"
			:class="{ 'bg-ink-900/60 backdrop-blur-xs': !on3dSheet }"
			@click="emit('close')"
		/>

		<section
			ref="panel"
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
