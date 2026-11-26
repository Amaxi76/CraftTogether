import express from "express";
import AuthController from "../controllers/auth.controller.js";
import requireAuth from "../middlewares/auth.middleware.js"

const router = express.Router();

// GET routes
router.get("/me", requireAuth, AuthController.me)

// POST routes
router.post("/signup", AuthController.signup)

router.post("/signin", AuthController.signin)

router.post("/signout", AuthController.signout)

router.post("/forgot-password", AuthController.forgotPassword)

router.post("/reset-password", AuthController.resetPassword)

router.post("/change-password", requireAuth, AuthController.changePassword)

export default router;