<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { initDust } from "../assets/workbench_effects/dust.js";
import { initLightFlicker } from "../assets/workbench_effects/light_manager.js";

import dayOnly from "../assets/day/day_onlylight3.png";
import dayNo from "../assets/day/day_nolight3.png";
import nightOnly from "../assets/night/night_onlylight3.png";
import nightNo from "../assets/night/night_nolight3.png";

const hour = new Date().getHours();
const isDay = ref(hour >= 7 && hour <= 18);

const onlyLightSrc = computed(() => (isDay.value ? dayOnly : nightOnly));
const noLightSrc = computed(() => (isDay.value ? dayNo : nightNo));

const onlyLightEl = ref(null);
const dustCanvas = ref(null);
let flicker, stopDust;

onMounted(() => {
	flicker = initLightFlicker((v) => {
		onlyLightEl.value.style.opacity = v;
	});
	stopDust = initDust(dustCanvas.value);
});

onUnmounted(() => {
	flicker?.stop();
	stopDust?.();
});
</script>

<template>
	<div class="fixed inset-0 w-screen h-screen isolate">
		<img ref="onlyLightEl" :src="onlyLightSrc" class="layer-img mix-blend-screen" />
		<img :src="noLightSrc" class="layer-img -z-10" />
	</div>
	<div
		class="h-screen absolute right-0 w-100 top-0 drop-shadow-xl bg-side-effect bg-cover bg-no-repeat"
	>
		<div class=""></div>
	</div>
	<canvas ref="dustCanvas" class="absolute inset-0 w-full h-full pointer-events-none" />
</template>

<style scoped>
@reference "tailwindcss";

.layer {
	@apply fixed inset-0 w-screen h-screen isolate;
}

.layer-img {
	@apply absolute inset-0 w-full h-full object-cover select-none pointer-events-none;
}
</style>
