import express from "express";
import AuthController from "../controllers/auth.controller.js";
import createRequireAuth from "../middlewares/auth.middleware.js";

export function createAuthRouter(connection) {
	const authController = new AuthController(connection);
	const requireAuth = createRequireAuth(connection);

	const router = express.Router();

	/**
	 * @openapi
	 * /auth/me:
	 *   get:
	 *     tags: [Authentification]
	 *     summary: Renvoyer le crafter connecté
	 *     security:
	 *       - sessionCookie: []
	 *     responses:
	 *       200:
	 *         description: Le crafter connecté
	 *         content:
	 *           application/json:
	 *             schema:
	 *               type: object
	 *               properties:
	 *                 crafter:
	 *                   $ref: '#/components/schemas/Account'
	 *       401:
	 *         description: Il faut être connecté
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.get("/me", requireAuth, authController.me);

	/**
	 * @openapi
	 * /auth/signup:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Créer un compte
	 *     description: Ne connecte pas le crafter, il faut ensuite appeler `/auth/signin`.
	 *     requestBody:
	 *       required: true
	 *       content:
	 *         application/json:
	 *           schema:
	 *             type: object
	 *             required: [email, nickname, password]
	 *             properties:
	 *               email:
	 *                 type: string
	 *                 format: email
	 *                 example: joueur@crafttogether.com
	 *               nickname:
	 *                 type: string
	 *                 minLength: 2
	 *                 maxLength: 32
	 *                 example: morgan
	 *               password:
	 *                 type: string
	 *                 format: password
	 *                 minLength: 12
	 *                 maxLength: 128
	 *                 example: motdepasse123
	 *     responses:
	 *       201:
	 *         description: Le compte créé
	 *         content:
	 *           application/json:
	 *             schema:
	 *               type: object
	 *               properties:
	 *                 crafter:
	 *                   $ref: '#/components/schemas/Account'
	 *       400:
	 *         description: Données invalides (le détail par champ est dans `detail`)
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 *       409:
	 *         description: L'email ou le pseudo est déjà utilisé
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.post("/signup", authController.signup);

	/**
	 * @openapi
	 * /auth/signin:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Se connecter
	 *     requestBody:
	 *       required: true
	 *       content:
	 *         application/json:
	 *           schema:
	 *             type: object
	 *             required: [email, password]
	 *             properties:
	 *               email:
	 *                 type: string
	 *                 format: email
	 *                 example: joueur@crafttogether.com
	 *               password:
	 *                 type: string
	 *                 format: password
	 *                 example: motdepasse123
	 *     responses:
	 *       200:
	 *         description: Le crafter connecté
	 *         headers:
	 *           Set-Cookie:
	 *             description: Cookie de session `craft.sid`, valable 7 jours
	 *             schema:
	 *               type: string
	 *         content:
	 *           application/json:
	 *             schema:
	 *               type: object
	 *               properties:
	 *                 crafter:
	 *                   $ref: '#/components/schemas/Account'
	 *       400:
	 *         description: Données invalides (le détail par champ est dans `detail`)
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 *       401:
	 *         description: Identifiants incorrects
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.post("/signin", authController.signin);

	/**
	 * @openapi
	 * /auth/signout:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Se déconnecter
	 *     responses:
	 *       200:
	 *         description: La session est détruite
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Message'
	 */
	router.post("/signout", authController.signout);

	/**
	 * @openapi
	 * /auth/forgot-password:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Demander un lien de réinitialisation du mot de passe
	 *     description: Le lien est envoyé par mail et reste valable 15 minutes. La réponse est la même que le compte existe ou non.
	 *     requestBody:
	 *       required: true
	 *       content:
	 *         application/json:
	 *           schema:
	 *             type: object
	 *             required: [email]
	 *             properties:
	 *               email:
	 *                 type: string
	 *                 format: email
	 *                 example: joueur@crafttogether.com
	 *     responses:
	 *       200:
	 *         description: La demande est prise en compte
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Message'
	 *       400:
	 *         description: Données invalides (le détail par champ est dans `detail`)
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.post("/forgot-password", authController.forgotPassword);

	/**
	 * @openapi
	 * /auth/reset-password:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Choisir un nouveau mot de passe avec le lien reçu par mail
	 *     description: Le lien ne sert qu'une fois et toutes les sessions ouvertes sont révoquées.
	 *     requestBody:
	 *       required: true
	 *       content:
	 *         application/json:
	 *           schema:
	 *             type: object
	 *             required: [token, password]
	 *             properties:
	 *               token:
	 *                 type: string
	 *                 pattern: '^[a-f0-9]{64}$'
	 *                 example: a3f1c9d2e4b5a6978877665544332211a3f1c9d2e4b5a6978877665544332211
	 *               password:
	 *                 type: string
	 *                 format: password
	 *                 minLength: 12
	 *                 maxLength: 128
	 *                 example: motdepasse123
	 *     responses:
	 *       200:
	 *         description: Le mot de passe est réinitialisé
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Message'
	 *       400:
	 *         description: Données invalides, ou lien invalide ou expiré
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.post("/reset-password", authController.resetPassword);

	/**
	 * @openapi
	 * /auth/change-password:
	 *   post:
	 *     tags: [Authentification]
	 *     summary: Changer son mot de passe
	 *     security:
	 *       - sessionCookie: []
	 *     requestBody:
	 *       required: true
	 *       content:
	 *         application/json:
	 *           schema:
	 *             type: object
	 *             required: [oldPassword, newPassword]
	 *             properties:
	 *               oldPassword:
	 *                 type: string
	 *                 format: password
	 *                 example: motdepasse123
	 *               newPassword:
	 *                 type: string
	 *                 format: password
	 *                 minLength: 12
	 *                 maxLength: 128
	 *                 example: motdepasse123
	 *     responses:
	 *       200:
	 *         description: Le mot de passe est modifié
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Message'
	 *       400:
	 *         description: Données invalides ou mot de passe actuel incorrect
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 *       401:
	 *         description: Il faut être connecté
	 *         content:
	 *           application/json:
	 *             schema:
	 *               $ref: '#/components/schemas/Error'
	 */
	router.post("/change-password", requireAuth, authController.changePassword);

	return router;
}
