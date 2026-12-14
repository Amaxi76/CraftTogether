import { logger } from "../logger.js";

/**
 * Toutes les erreurs de l'API sont renvoyées au format `{ error, detail? }`.
 * Gère CraftTogetherError comme les erreurs http-errors.
 */
const errorHandler = (err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	if (err.type === "entity.parse.failed") {
		return res.status(400).json({ error: "JSON invalide." });
	}

	if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
		logger.warn(err.message);
		const body = { error: err.message };
		if (err.detail) {
			body.detail = err.detail;
		}

		return res.status(err.status).json(body);
	}

	logger.error({ err }, "Erreur serveur");
	return res.status(500).json({ error: "Erreur serveur." });
};

export default errorHandler;
