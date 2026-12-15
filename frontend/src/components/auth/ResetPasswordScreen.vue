<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useAuth } from "@/composables/auth.js";
import BlueprintPopup from "../ui/blueprint/BlueprintPopUp.vue";
import CraftTogetherLogo from "../CraftTogetherLogo.vue";
import FormField from "../ui/FormField.vue";
import Button from "../ui/Button.vue";

const props = defineProps({
	token: { type: String, required: true },
});

const emit = defineEmits(["success", "close"]);
const { resetPassword } = useAuth();

const form = reactive({ password: "", confirm: "" });
const attempted = ref(false);
const loading = ref(false);
const serverError = ref("");
const firstField = ref();

const passwordOk = computed(() => /^(?=.*\d).{12,}$/.test(form.password));
const mismatch = computed(() => form.confirm.length > 0 && form.confirm !== form.password);

const showRuleError = computed(() => attempted.value && !passwordOk.value);
const showMismatch = computed(
	() => mismatch.value && (attempted.value || form.confirm.length >= form.password.length),
);

const hasError = computed(
	() => showMismatch.value || showRuleError.value || Boolean(serverError.value),
);

const helperMessage = computed(() => {
	if (serverError.value) return serverError.value;
	if (showMismatch.value) return "Les mots de passe ne correspondent pas, vérifie les deux.";
	return "Au moins 12 caractères, incluant un chiffre.";
});

watch(form, () => {
	if (serverError.value) serverError.value = "";
});

async function onSubmit(e) {
	attempted.value = true;
	serverError.value = "";

	if (!e.target.checkValidity() || !passwordOk.value || mismatch.value) {
		e.target.reportValidity();
		return;
	}

	loading.value = true;
	try {
		await resetPassword(props.token, form.password);
		emit("success");
	} catch (err) {
		const details = err?.detail ? Object.values(err.detail).join(" ") : "";
		serverError.value =
			[err?.message, details].filter(Boolean).join(" ") ||
			"Lien invalide ou expiré. Refais une demande.";
	} finally {
		loading.value = false;
	}
}

onMounted(() => firstField.value?.focus());
</script>

<template>
	<BlueprintPopup
		figure="Fig. 04 — Nouveau mot de passe"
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
						Nouveau mot de passe
					</h1>
					<p
						class="font-sans text-[clamp(0.875rem,1.8vh,1.0625rem)] leading-snug opacity-85"
					>
						Choisis un nouveau mot de passe pour sécuriser ton compte.
					</p>
				</div>
			</div>

			<div class="flex flex-col gap-2">
				<div class="flex flex-col">
					<FormField
						ref="firstField"
						v-model="form.password"
						label="Nouveau mot de passe"
						type="password"
						name="password"
						autocomplete="new-password"
						placeholder="Choisis un mot de passe sécurisé"
						:disabled="loading"
						required
						:invalid="showRuleError"
					/>
					<FormField
						v-model="form.confirm"
						label="Confirme le mot de passe"
						type="password"
						name="confirm"
						autocomplete="new-password"
						placeholder="Saisis à nouveau ton mot de passe"
						:disabled="loading"
						required
						:invalid="showMismatch"
					/>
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
				:label="loading ? 'Enregistrement...' : 'Enregistrer le mot de passe'"
			/>
		</form>
	</BlueprintPopup>
</template>
