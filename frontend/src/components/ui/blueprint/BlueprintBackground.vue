<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";

const MAJOR = 80;
const uid = useId();
const root = ref();
const size = ref({ w: 0, h: 0 });

const columns = computed(() =>
	Array.from({ length: Math.max(0, Math.ceil(size.value.w / MAJOR) - 1) }, (_, i) => ({
		x: (i + 1) * MAJOR + 4,
		label: String(i + 1).padStart(2, "0"),
	})),
);

const rows = computed(() =>
	Array.from({ length: Math.max(0, Math.floor((size.value.h - 40) / MAJOR)) }, (_, i) => ({
		y: (i + 1) * MAJOR + 14,
		label: String.fromCodePoint(65 + (i % 26)),
	})),
);

let observer;
onMounted(() => {
	observer = new ResizeObserver(([entry]) => {
		const { width, height } = entry.contentRect;
		size.value = { w: width, h: height };
	});
	observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
	<div ref="root" class="relative flex min-h-full flex-col bg-blueprint-700 text-blueprint-line">
		<svg
			class="pointer-events-none absolute inset-0 size-full"
			xmlns="http://www.w3.org/2000/svg"
		>
			<defs>
				<pattern :id="`${uid}-minor`" width="16" height="16" patternUnits="userSpaceOnUse">
					<path
						d="M0 0.5H16M0.5 0V16"
						stroke="currentColor"
						stroke-opacity="0.07"
						fill="none"
					/>
				</pattern>
				<pattern
					:id="`${uid}-major`"
					:width="MAJOR"
					:height="MAJOR"
					patternUnits="userSpaceOnUse"
				>
					<path
						:d="`M0 0.5H${MAJOR}M0.5 0V${MAJOR}`"
						stroke="currentColor"
						stroke-opacity="0.16"
						fill="none"
					/>
				</pattern>
			</defs>
			<rect width="100%" height="100%" :fill="`url(#${uid}-minor)`" />
			<rect width="100%" height="100%" :fill="`url(#${uid}-major)`" />

			<g
				class="max-md:hidden"
				fill="currentColor"
				fill-opacity="0.5"
				font-family="IBM Plex Mono, monospace"
				font-size="10"
				letter-spacing="0.6"
			>
				<text v-for="c in columns" :key="c.label" :x="c.x" y="20">{{ c.label }}</text>
				<text
					v-for="r in rows"
					:key="r.label + r.y"
					:x="size.w - 12"
					:y="r.y"
					text-anchor="end"
				>
					{{ r.label }}
				</text>
			</g>
		</svg>

		<slot />
	</div>
</template>
