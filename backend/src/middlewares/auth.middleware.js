import CrafterRepository from "../repositories/crafter.repository.js";

const createRequireAuth = (connection) => {
	const crafterRepository = new CrafterRepository(connection);

	return async (req, res, next) => {
		if (!req.session?.crafterId) {
			return res.status(401).json({ error: "Vous n'êtes pas connecté." });
		}

		let crafter;
		try {
			crafter = await crafterRepository.findById(req.session.crafterId);
		} catch (error) {
			return next(error);
		}

		if (!crafter || crafter.sessionVersion !== req.session.sessionVersion) {
			req.session.destroy(() => {});
			return res.status(401).json({ error: "Session expirée, veuillez vous reconnecter." });
		}

		req.crafter = crafter;
		return next();
	};
};

export default createRequireAuth;
