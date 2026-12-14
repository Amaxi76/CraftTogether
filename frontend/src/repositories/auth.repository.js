import Crafter from "@/viewmodels/Crafter";
import { http, ApiError } from "./http";

async function me() {
	try {
		const data = await http.get("/auth/me");
		return new Crafter(data.crafter);
	} catch (error) {
		if (error instanceof ApiError && error.status === 401) {
			return null;
		}
		throw error;
	}
}

async function signup(email, nickname, password) {
	const data = await http.post("/auth/signup", { email, nickname, password });
	return new Crafter(data.crafter);
}

async function signin(email, password) {
	const data = await http.post("/auth/signin", { email, password });
	return new Crafter(data.crafter);
}

async function signout() {
	await http.post("/auth/signout");
}

async function forgotPassword(email) {
	const data = await http.post("/auth/forgot-password", { email });
	return data.message;
}

async function resetPassword(token, password) {
	const data = await http.post("/auth/reset-password", { token, password });
	return data.message;
}

async function changePassword(oldPassword, newPassword) {
	const data = await http.post("/auth/change-password", { oldPassword, newPassword });
	return data.message;
}

export { me, signup, signin, signout, forgotPassword, resetPassword, changePassword };
