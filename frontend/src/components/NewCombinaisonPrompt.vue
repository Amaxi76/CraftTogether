<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

defineProps({
	x: { type: Number, required: true },
	y: { type: Number, required: true },
	message: { type: String, required: true },
});

const emit = defineEmits(["confirm", "cancel"]);

const root = ref(null);

function onPointerDownOutside(event) {
	if (!root.value.contains(event.target)) emit("cancel");
}

onMounted(() => window.addEventListener("pointerdown", onPointerDownOutside, true));
onBeforeUnmount(() => window.removeEventListener("pointerdown", onPointerDownOutside, true));
</script>

<template>
	<div
		ref="root"
		class="prompt fixed z-40 flex w-max -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 select-none"
		:style="{ left: `${x}px`, top: `${y}px` }"
	>
		<!-- Filtre qui rend le trait irrégulier -->
		<svg class="absolute size-0" aria-hidden="true">
			<filter id="marker-rough" x="-20%" y="-20%" width="140%" height="140%">
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.04"
					numOctaves="3"
					result="noise"
				/>
				<feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
			</filter>
		</svg>

		<!-- Cadre du texte -->
		<div class="wood relative flex px-5 py-3 items-center justify-center rounded-2xl">
			<p class="relative text-lg text-white">{{ message }}</p>
		</div>

		<div class="flex gap-6">
			<button
				type="button"
				aria-label="Annuler"
				class="doodle text-red-400"
				@click="emit('cancel')"
			>
				<svg viewBox="0 0 64 64" class="size-16 overflow-visible" aria-hidden="true">
					<path
						class="fill"
						d="M32 6 C50 5 60 19 58 34 C57 50 44 59 30 58 C15 57 5 45 6 31 C7 16 17 7 32 6 Z"
					/>
					<path
						class="stroke"
						pathLength="1"
						style="--delay: 0.35s"
						d="M36 6 C52 9 61 22 58 37 C54 53 40 61 26 57 C11 52 3 39 7 25 C12 11 25 3 43 9"
					/>
					<path
						class="stroke bold"
						pathLength="1"
						style="--delay: 0.75s"
						d="M22 21 C29 28 36 36 44 44"
					/>
					<path
						class="stroke bold"
						pathLength="1"
						style="--delay: 0.95s"
						d="M43 20 C36 28 29 35 20 43"
					/>
				</svg>
			</button>

			<button
				type="button"
				aria-label="Confirmer"
				class="doodle text-green-400"
				@click="emit('confirm')"
			>
				<svg viewBox="0 0 64 64" class="size-16 overflow-visible" aria-hidden="true">
					<path
						class="fill"
						d="M32 6 C50 5 60 19 58 34 C57 50 44 59 30 58 C15 57 5 45 6 31 C7 16 17 7 32 6 Z"
					/>
					<path
						class="stroke"
						pathLength="1"
						style="--delay: 0.5s"
						d="M28 7 C45 3 59 17 58 33 C57 49 44 60 29 58 C13 55 3 41 7 26 C11 13 21 6 36 6"
					/>
					<path
						class="stroke bold"
						pathLength="1"
						style="--delay: 0.9s"
						d="M18 33 C22 36 25 41 28 45 C33 35 40 26 50 18"
					/>
				</svg>
			</button>
		</div>
	</div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Permanent+Marker&display=swap");

.prompt {
	font-family: "Permanent Marker", cursive;
}

.fill {
	fill: rgba(20, 12, 6, 0);
}

/* Traits au marqueur, fixes par défaut (cadre du texte) */
.stroke {
	fill: none;
	stroke: currentColor;
	stroke-width: 3.5;
	stroke-linecap: round;
	stroke-linejoin: round;
	filter: url(#marker-rough);
}

.thin {
	stroke-width: 1.5;
	opacity: 0.6;
}

.bold {
	stroke-width: 6;
}

/* Tracé animé UNIQUEMENT sur les boutons */
.doodle .stroke {
	stroke-dasharray: 1 2;
	stroke-dashoffset: 1.05;
	animation: draw 0.45s ease-out var(--delay, 0s) forwards;
}

.doodle .bold {
	animation-duration: 0.2s;
}

.doodle {
	cursor: pointer;
	transition: transform 0.15s;
}

.doodle:hover {
	transform: rotate(-6deg) scale(1.1);
}

.doodle:hover .fill {
	fill: color-mix(in srgb, currentColor 30%, rgb(20 12 6 / 0));
}

.doodle:active {
	transform: scale(0.95);
}

@keyframes draw {
	to {
		stroke-dashoffset: 0;
	}
}

/* Apparition élastique (Transition "pop" du Workbench) */
.prompt.pop-enter-active {
	transition:
		transform 0.5s cubic-bezier(0.34, 1.8, 0.64, 1),
		opacity 0.25s ease-out;
}

.prompt.pop-leave-active {
	transition:
		transform 0.2s ease-in,
		opacity 0.2s ease-in;
	pointer-events: none;
}

.prompt.pop-enter-from,
.prompt.pop-leave-to {
	transform: scale(0.5);
	opacity: 0;
}
</style>
