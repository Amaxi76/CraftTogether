import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "@/composables/auth.js";
import { onUnauthorized } from "@/repositories/http";
import WorkbenchScreen from "../views/WorkbenchScreen.vue";

const auth = useAuth();

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: "/",
			alias: "/reset-password", // lien envoyé par mail, le popup lit ?token=
			name: "workbench",
			component: WorkbenchScreen,
		},
	],
});

router.beforeEach(async (to) => {
	await auth.init();

	if (to.meta.requiresAuth && !auth.isAuthenticated.value) {
		return { name: "signin", query: { redirect: to.fullPath } };
	}

	if (to.meta.guestOnly && auth.isAuthenticated.value) {
		return { name: "workbench" };
	}
});

onUnauthorized(() => {
	if (!auth.isAuthenticated.value) {
		return;
	}
	// les plans de connexion réapparaissent sur la table
	auth.clear();
});

export default router;
