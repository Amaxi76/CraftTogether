const createRequireAuth = (crafterRepository) => async (req, res, next) => {
	if (!req.session?.crafterId) {
		return res.status(401).json({ error: "Vous n'êtes pas connecté." });
	}

	let crafter;
	try {
		crafter = await crafterRepository.findById(req.session.crafterId);
	} catch (error) {
		return next(error);
	}

	if (!crafter) {
		req.session.destroy(() => {});
		return res.status(401).json({ error: "Session invalide." });
	}

	req.crafter = crafter;
	return next();
};

export default createRequireAuth;