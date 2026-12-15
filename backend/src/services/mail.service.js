import nodemailer from "nodemailer";

import { logger } from "../logger.js";

const MAIL_HOST = process.env.MAIL_HOST || "smtp.gmail.com";
const MAIL_PORT = Number(process.env.MAIL_PORT) || 465;
const MAIL_USER = process.env.MAIL_USER;
const MAIL_PASSWORD = process.env.MAIL_PASSWORD;
const MAIL_FROM = process.env.MAIL_FROM || `"CraftTogether" <${MAIL_USER}>`;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const transporter =
	MAIL_USER && MAIL_PASSWORD
		? nodemailer.createTransport({
				host: MAIL_HOST,
				port: MAIL_PORT,
				secure: MAIL_PORT === 465, // sinon STARTTLS (port 587)
				auth: { user: MAIL_USER, pass: MAIL_PASSWORD },
			})
		: null;

/**
 * Envoie le lien de réinitialisation du mot de passe.
 * Sans configuration mail, le lien est écrit dans les logs (hors production).
 * @param {string} email
 * @param {string} token
 * @param {number} validMinutes durée de validité du lien
 */
export async function sendPasswordResetMail(email, token, validMinutes) {
	const link = new URL("/reset-password", FRONTEND_URL);
	link.searchParams.set("token", token);

	if (!transporter) {
		if (process.env.NODE_ENV === "production") {
			throw new Error("MAIL_USER et MAIL_PASSWORD sont manquants dans la configuration.");
		}
		logger.warn(`Mail non configuré, lien de réinitialisation : ${link}`);
		return;
	}

	await transporter.sendMail({
		from: MAIL_FROM,
		to: email,
		subject: "Réinitialise ton mot de passe CraftTogether",
		text: [
			"Bonjour,",
			"Tu as demandé à réinitialiser ton mot de passe CraftTogether. Ouvre ce lien pour en choisir un nouveau :",
			link,
			`Il est valable ${validMinutes} minutes et ne peut servir qu'une fois.`,
			"Si tu n'es pas à l'origine de cette demande, ignore ce mail : ton mot de passe reste inchangé.",
		].join("\n\n"),
		html: `
			<div style="max-width:480px;margin:0 auto;padding:32px;background:#1b4a87;color:#fbf8f3;font-family:Arial,sans-serif;line-height:1.5">
				<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:400">Réinitialise ton mot de passe</h1>
				<p>Tu as demandé à réinitialiser ton mot de passe CraftTogether.</p>
				<p style="margin:24px 0">
					<a href="${link}" style="display:inline-block;padding:14px 24px;background:#b04a22;color:#fbf8f3;font-weight:bold;text-decoration:none">Choisir un nouveau mot de passe</a>
				</p>
				<p>Ce lien est valable ${validMinutes} minutes et ne peut servir qu'une fois.</p>
				<p style="font-size:13px;opacity:0.85">Si tu n'es pas à l'origine de cette demande, ignore ce mail : ton mot de passe reste inchangé.</p>
			</div>`,
	});
}
