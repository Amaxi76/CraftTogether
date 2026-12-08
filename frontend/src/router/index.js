import { createRouter, createWebHistory } from "vue-router";
import Workbench from "../views/Workbench.vue";

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: "/",
			name: "home",
			component: Workbench,
		},
		{
			path: "/about",
			name: "about",
			// route level code-splitting
			// this generates a separate chunk (About.[hash].js) for this route
			// which is lazy-loaded when the route is visited.
			// component: () => import('../views/AboutView.vue'),
		},
	],
});

router.beforeEach(async (to) => {
	const auth = useAuth();
	await auth.init();

	if (to.meta.requiresAuth && !auth.isAuthenticated.value) {
		return { path: "/signin", query: { redirect: to.fullPath } };
	}
	if (to.meta.guestOnly && auth.isAuthenticated.value) {
		return { path: "/" };
	}
});

export default router;
