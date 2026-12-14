<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { initLightFlicker } from "@/assets/workbench_effects/light_manager.js";
import dayLight from "@/assets/day/day_onlylight4.png";
import dayBase from "@/assets/day/day_nolight4.png";
import nightLight from "@/assets/night/night_onlylight4.png";
import nightBase from "@/assets/night/night_nolight4.png";
import paper from "@/assets/popup_window_notear.png";

const props = defineProps({
	isDay: { type: Boolean, default: true },
	plans: { type: Array, required: true },
	plansVisible: { type: Boolean, default: true },
	reservedRight: { type: Number, default: 0 },
});

const emit = defineEmits(["select"]);

const decor = computed(() =>
	props.isDay ? { base: dayBase, light: dayLight } : { base: nightBase, light: nightLight },
);

const canvas = ref();
const lightImage = ref();
const scene = shallowRef(null);
const isActive = computed(() => scene.value !== null);
const reveal = ref(1);

let flicker;
let light = 1;
let panelSize = null;
let openedPlan = null;
let isUnmounted = false;

function setLight(value) {
	light = value;
	if (scene.value) scene.value.setLight(value);
	else if (lightImage.value) lightImage.value.style.opacity = value;
}

// Sans WebGL (ou si une texture manque), les images restent affichées et les popups s'ouvrent sans animation.
async function loadScene() {
	try {
		const { createBlueprintScene } =
			await import("@/assets/workbench_effects/blueprint_scene.js");
		if (isUnmounted) return;
		const created = await createBlueprintScene({
			canvas: canvas.value,
			decor: decor.value,
			paper,
			panelColor: getComputedStyle(document.documentElement)
				.getPropertyValue("--color-blueprint-700")
				.trim(),
			isDay: props.isDay,
			plans: props.plans,
			reservedRight: props.reservedRight,
			onReveal: (value) => (reveal.value = value),
		});
		if (isUnmounted) {
			created.dispose();
			return;
		}
		created.setLight(light);
		created.setPlansVisible(props.plansVisible);
		if (panelSize) created.setPanelSize(...panelSize);
		// popup ouvert pendant le chargement : on le rejoint sans rejouer l'animation
		if (openedPlan) created.open(openedPlan, { immediate: true });
		scene.value = created;
	} catch (error) {
		console.warn("Scène 3D indisponible, décor statique utilisé.", error);
		reveal.value = 1;
	}
}

onMounted(() => {
	flicker = initLightFlicker(setLight);
	loadScene();
});

onBeforeUnmount(() => {
	isUnmounted = true;
	flicker?.stop();
	scene.value?.dispose();
});

watch(
	() => props.plansVisible,
	(visible) => scene.value?.setPlansVisible(visible),
);

function onPointerMove(event) {
	const hovered = scene.value?.planAt(event.clientX, event.clientY);
	canvas.value.style.cursor = hovered ? "pointer" : "";
}

function onClick(event) {
	const id = scene.value?.planAt(event.clientX, event.clientY);
	if (!id) return;
	canvas.value.style.cursor = "";
	emit("select", id);
}

defineExpose({
	isActive,
	reveal,
	async open(id) {
		openedPlan = id;
		await scene.value?.open(id);
	},
	async close() {
		openedPlan = null;
		await scene.value?.close();
	},
	setPanelSize(width, height) {
		panelSize = [width, height];
		scene.value?.setPanelSize(width, height);
	},
});
</script>

<template>
	<div class="fixed inset-0 isolate">
		<template v-if="!isActive">
			<img :src="decor.base" alt="" class="layer" />
			<img ref="lightImage" :src="decor.light" alt="" class="layer mix-blend-screen" />
		</template>

		<canvas
			ref="canvas"
			class="absolute inset-0 size-full"
			:class="{ invisible: !isActive }"
			@pointermove="onPointerMove"
			@click="onClick"
		/>

		<!-- Les rouleaux sont dessinés dans le canvas : équivalent clavier, et seul accès sans WebGL -->
		<div v-if="plansVisible" class="absolute top-5 left-5 flex gap-3">
			<button
				v-for="plan in plans"
				:key="plan.id"
				type="button"
				class="cursor-pointer border border-blueprint-line bg-blueprint-800 px-4 py-2 font-mono text-sm text-blueprint-line"
				:class="{ 'sr-only focus:not-sr-only focus:px-4 focus:py-2': isActive }"
				@click="emit('select', plan.id)"
			>
				{{ plan.label }}
			</button>
		</div>
	</div>
</template>

<style scoped>
@reference "tailwindcss";

.layer {
	@apply pointer-events-none absolute inset-0 size-full object-cover select-none;
}
</style>
