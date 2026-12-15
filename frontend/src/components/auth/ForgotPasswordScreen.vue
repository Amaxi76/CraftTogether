<script setup>
import { onMounted, ref } from "vue";
import { useAuth } from "@/composables/auth.js";
import BlueprintPopup from "../ui/blueprint/BlueprintPopUp.vue";
import CraftTogetherLogo from "../CraftTogetherLogo.vue";
import FormField from "../ui/FormField.vue";
import Button from "../ui/Button.vue";

const emit = defineEmits(["close", "switch"]);
const { forgotPassword } = useAuth();

const email = ref("");
const loading = ref(false);
const sent = ref(false);
const serverError = ref("");
const firstField = ref();

async function onSubmit(e) {
	serverError.value = "";
	if (!e.target.checkValidity()) {
		e.target.reportValidity();
		return;
	}

	loading.value = true;
	try {
		await forgotPassword(email.value.trim());
		sent.value = true;
	} catch (err) {
		const details = err?.detail ? Object.values(err.detail).join(" ") : "";
		serverError.value =
			[err?.message, details].filter(Boolean).join(" ") ||
			"Impossible d'envoyer l'e-mail. Réessaie.";
	} finally {
		loading.value = false;
	}
}

onMounted(() => firstField.value?.focus());
</script>

<template>
	<BlueprintPopup
		figure="Fig. 03 — Récupération d'accès"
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
						Mot de passe oublié
					</h1>
					<p
						class="font-sans text-[clamp(0.875rem,1.8vh,1.0625rem)] leading-snug opacity-85"
					>
						{{
							sent
								? "Si un compte correspond à cette adresse, un lien de réinitialisation vient d'être envoyé."
								: "Saisis ton e-mail pour recevoir un lien de réinitialisation."
						}}
					</p>
				</div>
			</div>

			<template v-if="!sent">
				<div class="flex flex-col gap-2">
					<FormField
						ref="firstField"
						v-model="email"
						label="E-mail"
						type="email"
						name="email"
						autocomplete="email"
						placeholder="joueur@crafttogether.com"
						:disabled="loading"
						required
					/>

					<p
						:role="serverError ? 'alert' : undefined"
						class="min-h-4 font-sans text-xs/4 font-medium text-state-error-on-blueprint md:min-h-5 md:text-sm/5"
					>
						{{ serverError || "\u00A0" }}
					</p>
				</div>

				<Button
					variant="primary"
					type="submit"
					:disabled="loading"
					:label="loading ? 'Envoi en cours...' : 'Réinitialiser mon mot de passe'"
				/>
			</template>

			<Button
				v-else
				variant="primary"
				type="button"
				label="Retour à la connexion"
				@click="emit('switch')"
			/>
		</form>
	</BlueprintPopup>
</template>
