import express from "express";
import AuthController from "../controllers/auth.controller.js";
import createRequireAuth from "../middlewares/auth.middleware.js";

export function createAuthRouter(connection) {
	const authController = new AuthController(connection);
	const requireAuth = createRequireAuth(connection);

	return express
		.Router()
		.get("/me", requireAuth, authController.me)

		.post("/signup", authController.signup)
		.post("/signin", authController.signin)
		.post("/signout", authController.signout)
		.post("/forgot-password", authController.forgotPassword)
		.post("/reset-password", authController.resetPassword)
		.post("/change-password", requireAuth, authController.changePassword);
}
