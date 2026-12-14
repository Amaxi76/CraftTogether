<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useAuth } from "@/composables/auth.js";
import BlueprintPopup from "../ui/blueprint/BlueprintPopUp.vue";
import CraftTogetherLogo from "../CraftTogetherLogo.vue";
import FormField from "../ui/FormField.vue";
import Button from "../ui/Button.vue";

const emit = defineEmits(["success", "close", "switch"]);
const { signup } = useAuth();

const form = reactive({ email: "", nickname: "", password: "", confirm: "" });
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

const hasError = computed(() => showMismatch.value || showRuleError.value || Boolean(serverError.value));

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

	const el = e.target;
	if (!el.checkValidity() || !passwordOk.value || mismatch.value) {
		el.reportValidity();
		return;
	}

	loading.value = true;
	try {
		const crafter = await signup(
			form.email.trim(),
			form.nickname.trim(),
			form.password,
		);
		emit("success", crafter);
		emit("close");
	} catch (err) {
		const details = err?.detail ? Object.values(err.detail).join(" ") : "";
		serverError.value =
			[err?.message, details].filter(Boolean).join(" ") ||
			"Impossible de créer le compte. Réessaie.";
	} finally {
		loading.value = false;
	}
}

onMounted(() => firstField.value?.focus());
</script>

<template>
	<BlueprintPopup
		figure="Fig. 01 — Plan d'inscription"
		caption="Deux éléments, un mystère"
		@close="emit('close')"
	>
		<form
			novalidate
			class="mx-auto flex w-full max-w-120 flex-col gap-8 px-6 py-6 md:px-0"
			@submit.prevent="onSubmit"
		>
			<div class="flex flex-col gap-4">
				<CraftTogetherLogo tone="light" />
				<div class="flex flex-col gap-1">
					<h1 class="font-serif text-[clamp(1.75rem,4.8vh,3.5rem)] leading-[1.08]">
						Créer mon compte
					</h1>
					<p
						class="font-sans text-[clamp(0.875rem,1.8vh,1.0625rem)] leading-snug opacity-85"
					>
						Envie de sauvegarder ta progression ? Inscris-toi !
					</p>
				</div>
			</div>

			<div class="flex flex-col gap-2">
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
						v-model="form.nickname"
						label="Pseudo"
						name="nickname"
						autocomplete="username"
						placeholder="Comment veux-tu être appelé ?"
						:disabled="loading"
						required
					/>
					<FormField
						v-model="form.password"
						label="Mot de passe"
						type="password"
						name="password"
						placeholder="Choisis un mot de passe sécurisé"
						autocomplete="new-password"
						:disabled="loading"
						required
						:invalid="showRuleError"
					/>
					<FormField
						v-model="form.confirm"
						label="Confirme ton mot de passe"
						type="password"
						name="confirm"
						placeholder="Saisis à nouveau ton mot de passe"
						autocomplete="new-password"
						:disabled="loading"
						required
						:invalid="showMismatch"
					/>
				</div>

				<p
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
				:label="loading ? 'Création de mon compte...' : 'Créer mon compte'"
			/>

			<p class="text-center font-sans text-xs/4 md:text-sm/5">
				Tu as déjà un compte ?
				<button
					type="button"
					:disabled="loading"
					class="cursor-pointer font-medium text-paper-50 underline underline-offset-2 hover:decoration-2 disabled:opacity-50"
					@click="emit('switch')"
				>
					Se connecter
				</button>
			</p>
		</form>
	</BlueprintPopup>
</template>