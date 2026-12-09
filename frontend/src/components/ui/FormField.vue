<script setup>
import { computed, ref, useId } from "vue";

const props = defineProps({
	label: { type: String, required: true },
	type: { type: String, default: "text" },
	placeholder: String,
	autocomplete: String,
	invalid: Boolean,
	required: Boolean,
	disabled: Boolean,
	describedBy: String,
});

const model = defineModel({ type: String, default: "" });

const id = useId();
const input = ref();
const revealed = ref(false);

const isPassword = computed(() => props.type === "password");
const inputType = computed(() => (isPassword.value && revealed.value ? "text" : props.type));

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
	<div
		class="group relative -mt-px flex h-16 items-center gap-3 border px-4 first:mt-0 transition-colors duration-150 motion-reduce:transition-none focus-within:z-10 focus-within:bg-paper-50"
		:class="[
			invalid
				? 'z-10 border-2 border-state-error-on-blueprint bg-blueprint-800'
				: 'border-blueprint-line bg-blueprint-800',
			disabled ? 'cursor-not-allowed' : 'cursor-text not-focus-within:hover:bg-blueprint-500',
		]"
		@click="input?.focus()"
	>
		<div class="flex min-w-0 flex-1 flex-col gap-0.5" :class="{ 'opacity-45': disabled }">
			<label
				:for="id"
				class="font-mono text-[11px]/4 font-bold uppercase tracking-[0.08em] group-focus-within:text-ink-900"
				:class="invalid ? 'text-state-error-on-blueprint' : 'text-blueprint-line'"
			>
				{{ label }}
			</label>

			<input
				:id="id"
				ref="input"
				v-model="model"
				:type="inputType"
				:placeholder="placeholder"
				:autocomplete="autocomplete"
				:required="required"
				:disabled="disabled"
				class="w-full truncate font-mono text-base/[22px] font-medium text-blueprint-line caret-terracotta-500 outline-none placeholder:text-blueprint-line/70 group-focus-within:text-ink-900 group-focus-within:placeholder:text-ink-900/50 disabled:cursor-not-allowed"
			/>
		</div>

		<button
			v-if="isPassword"
			type="button"
			:disabled="disabled"
			class="-mr-2 min-h-11 px-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-blueprint-line group-focus-within:text-ink-900 focus-visible:outline-current disabled:opacity-45"
			@click.stop="revealed = !revealed"
		>
			{{ revealed ? "Hide" : "Show" }}
		</button>
	</div>
</template>
