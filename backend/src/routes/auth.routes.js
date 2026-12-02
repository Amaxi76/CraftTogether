import express from "express";
import { authController, requireAuth } from "../../container.js";

export function createAuthRouter() {
    return express.Router()
	.get("/me", requireAuth, authController.me)

	.post("/signup", authController.signup)
	.post("/signin", authController.signin)
	.post("/signout", authController.signout)
	.post("/forgot-password", authController.forgotPassword)
	.post("/reset-password", authController.resetPassword)
	.post("/change-password", requireAuth, authController.changePassword)
}