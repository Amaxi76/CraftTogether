import CraftTogetherError from "../errors/CraftTogetherError.js";

const errorHandler = (err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	if (err instanceof CraftTogetherError) {
		const body = { error: err.message };
		if (err.detail) {
			body.detail = err.detail;
		}

		return res.status(err.status).json(body);
	}

	if (err.type === "entity.parse.failed") {
		return res.status(400).json({ error: "JSON invalide." });
	}

	console.error(err);
	return res.status(500).json({ error: "Erreur serveur." });
};

export default errorHandler;
