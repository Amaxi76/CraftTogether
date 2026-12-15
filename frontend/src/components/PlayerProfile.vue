<script setup>
import { computed } from "vue";
import { Logout } from "reicon-vue";
import { useAuth } from "@/composables/auth.js";
import Button from "./ui/Button.vue";

const props = defineProps({
	resourceCount: { type: Number, required: true },
});

const { crafter, signout } = useAuth();

const initial = computed(() => crafter.value.nickname.charAt(0).toUpperCase());
const countLabel = computed(
	() => `${props.resourceCount} élément${props.resourceCount > 1 ? "s" : ""}`,
);
</script>

<template>
	<section aria-label="Profil" class="flex items-center gap-3 text-white">
		<div
			aria-hidden="true"
			class="flex size-11 shrink-0 items-center justify-center rounded-full border border-dashed bg-white/10 text-lg font-bold"
		>
			{{ initial }}
		</div>
		<div class="min-w-0 flex-1">
			<p class="truncate font-bold" :title="crafter.nickname">{{ crafter.nickname }}</p>
			<p class="text-xs text-white/70">{{ countLabel }}</p>
		</div>
		<Button
			variant="secondary"
			:icon="Logout"
			aria-label="Se déconnecter"
			title="Se déconnecter"
			@click="signout"
		/>
	</section>
</template>
