import argon2 from "argon2";
import crypto from "node:crypto";

import Crafter from "../models/Crafter.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import CrafterRepository from "../repositories/crafter.repository.js";
import PasswordResetTokenRepository from "../repositories/passwordResetToken.repository.js";
import CraftTogetherError from "../errors/CraftTogetherError.js";
import { logger } from "../logger.js";
import { sendPasswordResetMail } from "./mail.service.js";

const RESET_TOKEN_MINUTES = 15;

const normalizeEmail = (email) => email.trim().toLowerCase();
const hashPassword = (password) => argon2.hash(password, { type: argon2.argon2id });
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

const FAKE_HASH = hashPassword(crypto.randomBytes(32).toString("hex"));

class AuthService {
	constructor(connection) {
		this.crafterRepository = new CrafterRepository(connection);
		this.passwordResetTokenRepository = new PasswordResetTokenRepository(connection);
	}

	signup = async (email, nickname, password) => {
		const normalizedEmail = normalizeEmail(email);
		const existingCrafter = await this.crafterRepository.findByEmail(normalizedEmail);

		if (existingCrafter) {
			throw new CraftTogetherError(409, "Cet email est déjà utilisé.");
		}

		const passwordHash = await hashPassword(password);
		const newCrafter = new Crafter({ email: normalizedEmail, nickname, passwordHash });

		try {
			return await this.crafterRepository.insert(newCrafter);
		} catch (error) {
			if (error.code === "SQLITE_CONSTRAINT") {
				if (error.message.includes("crafter.nickname")) {
					throw new CraftTogetherError(409, "Ce pseudo est déjà utilisé.");
				}
				throw new CraftTogetherError(409, "Cet email est déjà utilisé.");
			}
			throw error;
		}
	};

	signin = async (email, password) => {
		const crafter = await this.crafterRepository.findByEmail(normalizeEmail(email));

		const hash = crafter?.passwordHash ?? (await FAKE_HASH);
		const isPasswordValid = await argon2.verify(hash, password);

		if (!crafter || !isPasswordValid) {
			throw new CraftTogetherError(401, "Identifiants incorrects.");
		}

		return crafter;
	};

	forgotPassword = async (email) => {
		const crafter = await this.crafterRepository.findByEmail(normalizeEmail(email));

		if (!crafter) {
			return;
		}

		const rawToken = crypto.randomBytes(32).toString("hex");

		await this.passwordResetTokenRepository.deleteByCrafterId(crafter.id);
		await this.passwordResetTokenRepository.insert(
			new PasswordResetToken({
				crafterId: crafter.id,
				tokenHash: sha256(rawToken),
				expireAt: Date.now() + RESET_TOKEN_MINUTES * 60 * 1000,
			}),
		);

		// Pas d'await : attendre l'envoi révélerait, par le temps de réponse, que le compte existe
		sendPasswordResetMail(crafter.email, rawToken, RESET_TOKEN_MINUTES).catch((error) =>
			logger.error(error, "Échec de l'envoi du mail de réinitialisation"),
		);
	};

	resetPassword = async (token, password) => {
		const resetToken = await this.passwordResetTokenRepository.findByTokenHash(sha256(token));

		if (!resetToken?.isValid()) {
			throw new CraftTogetherError(400, "Lien de réinitialisation invalide ou expiré.");
		}

		await this.crafterRepository.updatePassword(
			resetToken.crafterId,
			await hashPassword(password),
		);
		await this.passwordResetTokenRepository.deleteByCrafterId(resetToken.crafterId);
	};

	changePassword = async (crafterId, oldPassword, newPassword) => {
		const crafter = await this.crafterRepository.findByIdWithPassword(crafterId);

		if (!crafter) {
			throw new CraftTogetherError(401, "Session invalide.");
		}

		if (!(await argon2.verify(crafter.passwordHash, oldPassword))) {
			throw new CraftTogetherError(400, "Mot de passe actuel incorrect.", {
				oldPassword: "Mot de passe actuel incorrect.",
			});
		}

		const updatedCrafter = await this.crafterRepository.updatePassword(
			crafterId,
			await hashPassword(newPassword),
		);

		if (!updatedCrafter) {
			throw new CraftTogetherError(401, "Session invalide.");
		}

		return updatedCrafter;
	};
}

export default AuthService;
