import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "@/composables/auth.js";
import { onUnauthorized } from "@/repositories/http";
import WorkbenchScreen from "@/views/WorkbenchScreen.vue";
import SignUpScreen from "@/views/SignUpScreen.vue";
import SignInScreen from "@/views/SignInScreen.vue";
import ForgotPasswordScreen from "@/views/ForgotPasswordScreen.vue";
import ResetPasswordScreen from "@/views/ResetPasswordScreen.vue";
import AccountScreen from "@/views/AccountScreen.vue";

const auth = useAuth();

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{ path: "/", redirect: "/workbench" },
		{
			path: "/workbench",
			name: "workbench",
			component: WorkbenchScreen,
			meta: { requiresAuth: true },
		},
		{
			path: "/account",
			name: "account",
			component: AccountScreen,
			meta: { requiresAuth: true },
		},
		{
			path: "/signup",
			name: "signup",
			component: SignUpScreen,
			meta: { guestOnly: true },
		},
		{
			path: "/signin",
			name: "signin",
			component: SignInScreen,
			meta: { guestOnly: true },
		},
		{
			path: "/forgot-password",
			name: "forgot-password",
			component: ForgotPasswordScreen,
			meta: { guestOnly: true },
		},
		{
			path: "/reset-password",
			name: "reset-password",
			component: ResetPasswordScreen,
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