import CraftTogetherError from "../errors/CraftTogetherError.js";

const EMAIL_REGEX = /^[^\s@]+@[^.\s@]+(?:\.[^.\s@]+)+$/;
const PASSWORD_MIN = 12;
const PASSWORD_MAX = 128;
const NICKNAME_MIN = 2;
const NICKNAME_MAX = 32;
const RESET_TOKEN_REGEX = /^[a-f0-9]{64}$/;

const ensureObject = (body) => {
	if (!body || typeof body !== "object") {
		throw new CraftTogetherError(400, "Données invalides.");
	}
};

const throwIfErrors = (errors) => {
	if (Object.keys(errors).length > 0) {
		throw new CraftTogetherError(400, "Données invalides.", errors);
	}
};

const checkEmail = (email, errors) => {
	if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
		errors.email = "Adresse email invalide.";
		return null;
	}
	return email.trim();
};

const checkNickname = (nickname, errors) => {
	if (typeof nickname !== "string") {
		errors.nickname = "Pseudo requis.";
		return null;
	}

	const cleanNickname = nickname.trim();
	if (cleanNickname.length < NICKNAME_MIN || cleanNickname.length > NICKNAME_MAX) {
		errors.nickname = `Le pseudo doit faire entre ${NICKNAME_MIN} et ${NICKNAME_MAX} caractères.`;
		return null;
	}

	return cleanNickname;
};

const checkRequiredPassword = (value, field, errors) => {
	if (typeof value !== "string" || value.length === 0) {
		errors[field] = "Mot de passe requis.";
		return null;
	}
	return value;
};

const checkNewPassword = (password, field, errors) => {
	if (typeof password !== "string") {
		errors[field] = "Mot de passe invalide";
		return null;
	}

	if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
		errors[field] =
			`Le mot de passe doit faire entre ${PASSWORD_MIN} et ${PASSWORD_MAX} caractères.`;
		return null;
	}

	return password;
};

const validateSignUp = (body) => {
	ensureObject(body);
	const errors = {};

	const email = checkEmail(body.email, errors);
	const nickname = checkNickname(body.nickname, errors);
	const password = checkNewPassword(body.password, "password", errors);

	throwIfErrors(errors);
	return { email, nickname, password };
};

const validateSignIn = (body) => {
	ensureObject(body);
	const errors = {};

	const email = checkEmail(body.email, errors);
	const password = checkRequiredPassword(body.password, "password", errors);

	throwIfErrors(errors);
	return { email, password };
};

const validateForgotPassword = (body) => {
	ensureObject(body);
	const errors = {};

	const email = checkEmail(body.email, errors);

	throwIfErrors(errors);
	return { email };
};

const validateResetPassword = (body) => {
	ensureObject(body);
	const errors = {};

	let token = null;
	if (typeof body.token !== "string" || !RESET_TOKEN_REGEX.test(body.token.trim())) {
		errors.token = "Lien de réinitialisation invalide.";
	} else {
		token = body.token.trim();
	}
	const password = checkNewPassword(body.password, "password", errors);

	throwIfErrors(errors);
	return { token, password };
};

const validateChangePassword = (body) => {
	ensureObject(body);
	const errors = {};

	const oldPassword = checkRequiredPassword(body.oldPassword, "oldPassword", errors);
	const newPassword = checkNewPassword(body.newPassword, "newPassword", errors);

	throwIfErrors(errors);
	return { oldPassword, newPassword };
};

export {
	validateSignIn,
	validateSignUp,
	validateForgotPassword,
	validateResetPassword,
	validateChangePassword,
};
