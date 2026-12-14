import CrafterRepository from "../repositories/crafter.repository.js";

/**
 * Renvoie le crafter de la session, ou null si elle est absente, expirée ou révoquée.
 */
const findSessionCrafter = async (crafterRepository, session) => {
	if (!session?.crafterId) {
		return null;
	}
	const crafter = await crafterRepository.findById(session.crafterId);
	return crafter?.sessionVersion === session.sessionVersion ? crafter : null;
};

/**
 * Refuse la requête si personne n'est connecté, sinon renseigne `req.crafter`.
 */
const createRequireAuth = (connection) => {
	const crafterRepository = new CrafterRepository(connection);

	return async (req, res, next) => {
		if (!req.session?.crafterId) {
			return res.status(401).json({ error: "Vous n'êtes pas connecté." });
		}

		const crafter = await findSessionCrafter(crafterRepository, req.session);
		if (!crafter) {
			req.session.destroy(() => {});
			return res.status(401).json({ error: "Session expirée, veuillez vous reconnecter." });
		}

		req.crafter = crafter;
		return next();
	};
};

/**
 * Renseigne `req.crafter` (null pour un visiteur) sans bloquer la requête.
 */
const createOptionalAuth = (connection) => {
	const crafterRepository = new CrafterRepository(connection);

	return async (req, res, next) => {
		req.crafter = await findSessionCrafter(crafterRepository, req.session);
		return next();
	};
};

export { createOptionalAuth };
export default createRequireAuth;
