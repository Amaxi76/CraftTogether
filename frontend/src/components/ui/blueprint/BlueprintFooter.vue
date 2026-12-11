<template>
	<footer
		class="relative flex items-end justify-between px-6 pb-[clamp(1rem,3vh,3rem)] pt-[clamp(0.75rem,2vh,2rem)] md:px-20"
	>
		<div>
			<div class="flex">
				<span
					v-for="i in 5"
					:key="i"
					class="h-1.5 w-6 border border-blueprint-line"
					:class="{ 'bg-blueprint-line': i % 2 }"
				/>
			</div>
			<div class="text-mono-xs mt-1.5 hidden w-30 justify-between opacity-70 md:flex">
				<span>0</span><span>50</span><span>100</span>
			</div>
		</div>
		<p class="text-mono-xs md:mb-4">© 2026 craftTogether</p>
	</footer>
</template>
