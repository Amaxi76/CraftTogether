<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { provideBlueprintStage } from "@/composables/blueprintStage.js";
import SignInScreen from "./SignInScreen.vue";
import SignUpScreen from "./SignUpScreen.vue";
import ForgotPasswordScreen from "./ForgotPasswordScreen.vue";
import ResetPasswordScreen from "./ResetPasswordScreen.vue";

const props = defineProps({
	/** Instance de WorkbenchBackdrop, null tant qu'elle n'est pas montée */
	backdrop: { type: Object, default: null },
});

/** Vrai de l'ouverture du plan jusqu'à ce qu'il commence à se refermer */
const isFocused = defineModel("focused", { type: Boolean, default: false });

const route = useRoute();
const router = useRouter();

// null = fermé | 'signin' | 'signup' | 'forgot' | 'reset'
const activePopup = ref(null);
const resetToken = ref("");

provideBlueprintStage({
	isActive: computed(() => props.backdrop?.isActive ?? false),
	reveal: computed(() => props.backdrop?.reveal ?? 1),
	setPanelSize: (width, height) => props.backdrop?.setPanelSize(width, height),
});

/** @param {"signin" | "signup" | "reset"} popup */
async function open(popup) {
	if (activePopup.value) return;
	activePopup.value = popup;
	isFocused.value = true;
	await nextTick(); // le popup est monté : la feuille connaît sa taille avant de se dérouler
	// seuls deux plans sont posés sur la table, la réinitialisation utilise celui de connexion
	await props.backdrop?.open(popup === "signup" ? "signup" : "signin");
}

// Le popup reste monté pendant que le plan s'enroule, pour que son contenu s'efface en douceur.
async function close() {
	if (!isFocused.value) return;
	isFocused.value = false;
	document.activeElement?.blur();
	await props.backdrop?.close();
	activePopup.value = null;
}

// Arrivée depuis le lien du mail (/reset-password?token=...)
onMounted(() => {
	const { token } = route.query;
	if (typeof token !== "string" || !token) return;

	resetToken.value = token;
	open("reset");
	// retire le token de la barre d'adresse et de l'historique
	router.replace({ name: "workbench" });
});

defineExpose({ open });
</script>

<template>
	<!-- Un seul popup à la fois : changer de formulaire garde le même plan déroulé -->
	<SignInScreen
		v-if="activePopup === 'signin'"
		@close="close"
		@switch="activePopup = 'signup'"
		@forgot="activePopup = 'forgot'"
	/>
	<SignUpScreen
		v-else-if="activePopup === 'signup'"
		@close="close"
		@switch="activePopup = 'signin'"
	/>
	<ForgotPasswordScreen
		v-else-if="activePopup === 'forgot'"
		@close="close"
		@switch="activePopup = 'signin'"
	/>
	<ResetPasswordScreen
		v-else-if="activePopup === 'reset'"
		:token="resetToken"
		@close="close"
		@success="activePopup = 'signin'"
	/>
</template>
