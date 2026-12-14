<script setup>
import { computed, useSlots } from "vue";

const props = defineProps({
	type: { type: String, default: "button" },
	disabled: { type: Boolean, default: false },
	label: { type: String, default: "" },
	icon: { type: [Object, Function], default: null },
	iconSize: { type: [Number, String], default: 18 },
	iconColor: { type: String, default: "currentColor" },
	iconWeight: { type: String, default: "Outline" },
	iconPosition: {
		type: String,
		default: "left",
		validator: (val) => ["left", "right"].includes(val),
	},
	variant: {
		type: String,
		default: "primary",
		validator: (val) => ["primary", "secondary"].includes(val),
	},
});

const slots = useSlots();

const isIconOnly = computed(() => !props.label && !slots.default);

const variantClasses = {
	primary:
		"rounded-xs bg-terracotta-500 text-paper-50 hover:bg-terracotta-600 active:bg-terracotta-700",
	secondary:
		"border border-blueprint-line bg-blueprint-800 text-blueprint-line hover:bg-paper-50 hover:text-blueprint-800 active:bg-paper-200",
};

</script>

<template>
	<button
		:type="type"
		:disabled="disabled"
		class="group inline-flex cursor-pointer items-center justify-center gap-2.5 font-sans text-[15px]/5 font-semibold tracking-[0.01em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60"
		:class="[
			variantClasses[variant],
			isIconOnly ? 'size-11 shrink-0 p-0' : 'h-13 w-full px-6',
		]"
	>
		<component
			:is="icon"
			v-if="icon && iconPosition === 'left'"
			:size="iconSize"
			:color="iconColor"
			:weight="iconWeight"
			class="shrink-0"
		/>

		<span v-if="!isIconOnly">
			<slot>{{ label }}</slot>
		</span>

		<component
			:is="icon"
			v-if="icon && iconPosition === 'right'"
			:size="iconSize"
			:color="iconColor"
			:weight="iconWeight"
			class="shrink-0"
		/>
	</button>
</template>