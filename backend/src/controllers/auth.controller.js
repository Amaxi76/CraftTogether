import AuthService from "../services/auth.service.js";
import {
	validateSignIn,
	validateSignUp,
	validateForgotPassword,
	validateResetPassword,
	validateChangePassword,
} from "../validators/auth.validator.js";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "../config/session.js";

const sessionAction = (session, action) =>
	new Promise((resolve, reject) => {
		session[action]((err) => (err ? reject(err) : resolve()));
	});

const openSession = async (req, crafter) => {
	await sessionAction(req.session, "regenerate");
	req.session.crafterId = crafter.id;
	req.session.sessionVersion = crafter.sessionVersion;
	await sessionAction(req.session, "save");
};

class AuthController {
	/**
	 * @param {import("sqlite3").Database} connection
	 */
	constructor(connection) {
		this.authService = new AuthService(connection);
	}

	me = (req, res) => {
		return res.status(200).json({ crafter: req.crafter });
	};

	signup = async (req, res, next) => {
		try {
			const { email, nickname, password } = validateSignUp(req.body);
			const crafter = await this.authService.signup(email, nickname, password);

			return res.status(201).json({ crafter });
		} catch (error) {
			return next(error);
		}
	};

	signin = async (req, res, next) => {
		try {
			const { email, password } = validateSignIn(req.body);
			const crafter = await this.authService.signin(email, password);

			await openSession(req, crafter);
			return res.status(200).json({ crafter });
		} catch (err) {
			return next(err);
		}
	};

	signout = async (req, res, next) => {
		try {
			if (req.session) {
				await sessionAction(req.session, "destroy");
			}

			res.clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS);
			return res.status(200).json({ message: "Déconnecté." });
		} catch (error) {
			return next(error);
		}
	};

	forgotPassword = async (req, res, next) => {
		try {
			const { email } = validateForgotPassword(req.body);

			await this.authService.forgotPassword(email);
			return res.status(200).json({
				message:
					"Si un compte correspond à cet email, un lien de réinitialisation a été envoyé.",
			});
		} catch (error) {
			return next(error);
		}
	};

	resetPassword = async (req, res, next) => {
		try {
			const { token, password } = validateResetPassword(req.body);

			await this.authService.resetPassword(token, password);
			return res.status(200).json({ message: "Mot de passe réinitialisé avec succès." });
		} catch (error) {
			return next(error);
		}
	};

	changePassword = async (req, res, next) => {
		try {
			const { oldPassword, newPassword } = validateChangePassword(req.body);

			const crafter = await this.authService.changePassword(
				req.crafter.id,
				oldPassword,
				newPassword,
			);
			await openSession(req, crafter);
			return res.status(200).json({ message: "Mot de passe modifié avec succès." });
		} catch (error) {
			return next(error);
		}
	};
}

export default AuthController;
