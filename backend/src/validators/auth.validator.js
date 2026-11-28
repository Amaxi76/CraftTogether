function isValidEmail(email) {
	const emailRegex = /^[^\s@]+@[^.\s@]+(?:\.[^.\s@]+)+$/;
	return emailRegex.test(email);
}

const validateSignIn = (body) => {
	if (!body || typeof body !== 'object') {
		return null;
	}

	if (typeof body.email !== 'string' || typeof body.password !== 'string') {
		return null;
	}

	const email = body.email.trim();
	const password = body.password;

	if (!isValidEmail(email)) {
		return null;
	}

	if (password.length === 0) {
		return null;
	}

	return { email, password };
};

const validateSignUp = (body) => {
	if (!body || typeof body !== 'object') {
		return null;
	}

	if (
		typeof body.email !== 'string' ||
		typeof body.password !== 'string' ||
		typeof body.nickname !== 'string'
	) {
		return null;
	}

	const email = body.email.trim();
	const nickname = body.nickname.trim();
	const password = body.password;

	if (!isValidEmail(email)) {
		return null;
	}

	if (nickname.length < 2) {
		return null;
	}

	if (password.length < 12) {
		return null;
	}

	return { email, nickname, password };
};

const validateForgotPassword = (body) => {
	if (!body || typeof body !== 'object') {
		return null;
	}

	if (typeof body.email !== 'string') {
		return null;
	}

	const email = body.email.trim();

	if (!isValidEmail(email)) {
		return null;
	}

	return { email };
};

const validateResetPassword = (body) => {
	if (!body || typeof body !== 'object') {
		return null;
	}

	if (typeof body.token !== 'string' || typeof body.password !== 'string') {
		return null;
	}

	const token = body.token.trim();
	const password = body.password;

	if (token.length === 0) {
		return null;
	}

	if (password.length < 12) {
		return null;
	}

	return { token, password };
};

const validateChangePassword = (body) => {
	if (!body || typeof body !== 'object') {
		return null;
	}

	if (typeof body.oldPassword !== 'string' || typeof body.newPassword !== 'string') {
		return null;
	}

	const oldPassword = body.oldPassword;
	const newPassword = body.newPassword;

	if (oldPassword.length === 0) {
		return null;
	}

	if (newPassword.length < 12) {
		return null;
	}

	return { oldPassword, newPassword };
};

export default { validateSignIn, validateSignUp, validateForgotPassword, validateResetPassword, validateChangePassword };