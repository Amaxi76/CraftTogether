<script setup>
defineProps({
	tone: { type: String, default: "light" },
});
</script>

<template>
	<span
		class="inline-flex items-center gap-2.5"
		:class="tone === 'light' ? 'text-blueprint-line' : 'text-ink-900'"
	>
		<svg width="28" height="28" viewBox="0 0 28 28" fill="none">
			<circle cx="10" cy="14" r="8" stroke="currentColor" stroke-width="1.25" />
			<circle cx="18" cy="14" r="8" stroke="currentColor" stroke-width="1.25" />
			<path
				d="M14 7.07A8 8 0 0 1 14 20.93A8 8 0 0 1 14 7.07Z"
				:class="tone === 'light' ? 'fill-current' : 'fill-terracotta-500'"
			/>
		</svg>
		<span class="font-serif text-[22px]/6">craft<em class="italic">Together</em></span>
	</span>
</template>
