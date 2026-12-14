import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "@/composables/auth.js";
import { onUnauthorized } from "@/repositories/http";
import Workbench from "@/views/Workbench.vue";

const auth = useAuth();

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: "/",
			name: "workbench",
			component: Workbench,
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
	auth.clear();
	void router.replace({
		name: "signin",
		query: { redirect: router.currentRoute.value.fullPath, expired: "1" },
	});
});

export default router;
