import { ref, computed, readonly } from "vue";
import * as authRepository from "@/repositories/auth.repository.js";

const crafter = ref(null);
const isReady = ref(false);
let initPromise = null;

export function useAuth() {
	const isAuthenticated = computed(() => crafter.value != null);

	function init() {
		if (!initPromise) {
			initPromise = authRepository
				.me()
				.then((current) => {
					crafter.value = current;
				})
				.catch(() => {
					crafter.value = null;
				})
				.finally(() => {
					isReady.value = true;
				});
		}
		return initPromise;
	}

	async function signin(email, password) {
		crafter.value = await authRepository.signin(email, password);
		return crafter.value;
	}

	async function signup(email, nickname, password) {
		await authRepository.signup(email, nickname, password);
		return signin(email, password);
	}

	async function signout() {
		try {
			await authRepository.signout();
		} finally {
			crafter.value = null;
		}
	}

	async function forgotPassword(email) {
		return await authRepository.forgotPassword(email);
	}

	async function resetPassword(token, password) {
		return await authRepository.resetPassword(token, password);
	}

	function clear() {
		crafter.value = null;
	}

	return {
		crafter: readonly(crafter),
		isAuthenticated,
		isReady: readonly(isReady),
		init,
		signin,
		signup,
		signout,
		forgotPassword,
		resetPassword,
		clear,
	};
}
