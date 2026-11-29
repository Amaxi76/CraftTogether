import AuthService from "../services/auth.service.js";
import { validateSignIn, validateSignUp, validateForgotPassword, validateResetPassword, validateChangePassword } from "../validators/auth.validator.js"

class AuthController {

	me = (req, res) => {
		return res.status(200).json({crafter : req.crafter});
	}

	signup = async (req, res, next) => {
		const data = validateSignUp(req.body);

		if (!data) {
			return res.status(400).json({error: "Données invalide"});
		}

		try {
			const crafter = await AuthService.signup(data.email, data.nickname, data.password);
			return res.status(201).json({crafter: crafter});
		} catch (err) {
			if (err.message === 'EMAIL_EXISTS' || err.status === 409) {
				return res.status(409).json({error: "Cet email est déjà utilisé."});
			}
			return next(err);
		}
	}

	signin = async (req, res, next) => {
		const data = validateSignIn(req.body);

		if (!data) {
			return res.status(400).json({error: "Données invalide"});
		}

		try {
			const crafter = await AuthService.signin(data.email, data.password);

			if (!crafter) {
				return res.status(401).json({ error: "Identifiants incorrects." });
			} 

			req.session.regenerate((err) => {
				if (err) {
					return next(err);
				}

				req.session.crafterId = crafter.id;
				req.session.save((err) => {
					if (err) {
						return next(err);
					}

					return res.status(200).json({crafter: crafter});
				})

			})
		} catch (err) {
			return next(err);
		}
	}

	signout = (req, res, next) => {
		if (!req.session) {
			res.clearCookie("connect.sid");
			return res.status(200).json({message : "Deconnecté."});
		}

		req.session.destroy((err) => {
			if (err) {
				return next(err);
			}
			res.clearCookie("connect.sid");
			return res.status(200).json({message : "Deconnecté."});
		});
	}

	forgotPassword = async (req, res, next) => {
		const data = validateForgotPassword(req.body);

		if (!data) {
			return res.status(400).json({error: "Données invalide"});
		}

		try {
			await AuthService.forgotPassword(data.email);
			return res.status(200).json({message: "Si un compte correspond à cet email, un lien de réinitialisation a été envoyé."});
		} catch (err) {
			return next(err);
		}
	}

	resetPassword = async (req, res, next) => {
		const data = validateResetPassword(req.body);

		if (!data) {
			return res.status(400).json({error: "Données invalide"});
		}

		try {
			const success = await AuthService.resetPassword(data.token, data.password);
			
			if (!success) {
				return res.status(400).json({error: "Lien de réinitialisation invalide ou expiré."});
			}

			return res.status(200).json({message: "Mot de passe réinitialisé avec succès."});
		} catch (err) {
			return next(err);
		}
	}

	changePassword = async (req, res, next) => {
		const data = validateChangePassword(req.body);

		if (!data) {
			return res.status(400).json({error: "Données invalide"});
		}

		try {
			const success = await AuthService.changePassword(req.crafter.id, data.oldPassword, data.newPassword);
			
			if (!success) {
				return res.status(401).json({ error: "Mot de passe actuel incorrect." });
			}

			return res.status(200).json({message: "Mot de passe modifié avec succès."});
		} catch (err) {
			return next(err);
		}
	}
}

export default new AuthController();