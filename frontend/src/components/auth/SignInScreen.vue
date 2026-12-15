<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useAuth } from "@/composables/auth.js";
import BlueprintPopup from "../ui/blueprint/BlueprintPopUp.vue";
import CraftTogetherLogo from "../CraftTogetherLogo.vue";
import FormField from "../ui/FormField.vue";
import Button from "../ui/Button.vue";

const emit = defineEmits(["success", "close", "forgot", "switch"]);
const { signin } = useAuth();

const form = reactive({ email: "", password: "" });
const loading = ref(false);
const serverError = ref("");
const firstField = ref();

const hasError = computed(() => Boolean(serverError.value));
const helperMessage = computed(() => serverError.value || "\u00A0");

watch(form, () => {
	if (serverError.value) serverError.value = "";
});

async function onSubmit(e) {
	serverError.value = "";

	const el = e.target;
	if (!el.checkValidity()) {
		el.reportValidity();
		return;
	}

	loading.value = true;
	try {
		const crafter = await signin(form.email.trim(), form.password);
		emit("success", crafter);
		emit("close");
	} catch (err) {
		const details = err?.detail ? Object.values(err.detail).join(" ") : "";
		serverError.value =
			[err?.message, details].filter(Boolean).join(" ") ||
			"Impossible de se connecter. Réessaie.";
	} finally {
		loading.value = false;
	}
}

onMounted(() => firstField.value?.focus());
</script>

<template>
	<BlueprintPopup
		figure="Fig. 02 — Plan de connexion"
		caption="Deux éléments, un mystère"
		@close="emit('close')"
	>
		<form
			novalidate
			class="mx-auto flex w-full max-w-120 flex-col gap-[clamp(0.75rem,2.2vh,2rem)] px-6 py-6 md:px-0"
			@submit.prevent="onSubmit"
		>
			<div class="flex flex-col gap-[clamp(0.5rem,1.5vh,1.5rem)]">
				<CraftTogetherLogo tone="light" />
				<div class="flex flex-col gap-1">
					<h1
						class="font-serif text-[clamp(1.75rem,4.8vh,3.5rem)] leading-[1.08] tracking-[-0.01em]"
					>
						Me connecter
					</h1>
					<p
						class="font-sans text-[clamp(0.875rem,1.8vh,1.0625rem)] leading-snug opacity-85"
					>
						C'est l'heure de reprendre là où tu en étais !
					</p>
				</div>
			</div>

			<div class="flex flex-col gap-[clamp(0.5rem,1.2vh,1rem)]">
				<div class="flex flex-col">
					<FormField
						ref="firstField"
						v-model="form.email"
						label="E-mail"
						type="email"
						name="email"
						autocomplete="email"
						placeholder="joueur@crafttogether.com"
						:disabled="loading"
						required
					/>
					<FormField
						v-model="form.password"
						label="Mot de passe"
						type="password"
						name="password"
						autocomplete="current-password"
						placeholder="Ton mot de passe"
						:disabled="loading"
						required
					/>
				</div>

				<div class="flex items-center justify-end text-xs/4 md:text-sm/5">
					<button
						type="button"
						class="underline underline-offset-2"
						@click="emit('forgot')"
					>
						Mot de passe oublié ?
					</button>
				</div>

				<p
					:role="hasError ? 'alert' : undefined"
					class="min-h-4 font-sans text-xs/4 md:min-h-5 md:text-sm/5"
					:class="hasError ? 'font-medium text-state-error-on-blueprint' : 'opacity-80'"
				>
					{{ helperMessage }}
				</p>
			</div>

			<Button
				variant="primary"
				type="submit"
				:disabled="loading"
				:label="loading ? 'Connexion en cours...' : 'Me connecter'"
			/>

			<p class="text-center font-sans text-xs/4 md:text-sm/5">
				Nouveau sur CraftTogether ?
				<button
					type="button"
					:disabled="loading"
					class="cursor-pointer font-medium text-paper-50 underline underline-offset-2 hover:decoration-2 disabled:opacity-50"
					@click="emit('switch')"
				>
					Créer mon compte
				</button>
			</p>
		</form>
	</BlueprintPopup>
</template>
