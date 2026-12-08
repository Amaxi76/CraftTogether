const BACKEND_URL = "/api";

let unauthorizedHandler = null;

export function onUnauthorized(handler) {
	unauthorizedHandler = handler;
}

export class ApiError extends Error {
	/**
	 * @param {number} status code HTTP (0 = serveur injoignable)
	 * @param {string} message message à afficher
	 * @param {Record<string, string> | null} [detail] erreurs par champ
	 */
	constructor(status, messsage, detail = null) {
		super(messsage);
		this.status = status;
		this.detail = detail;
	}
}

/**
 * @param {string} method
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function request(method, path, body) {
	const options = { method };

	if (body !== undefined) {
		options.headers = { "Content-Type": "application/json" };
		options.body = JSON.stringify(body);
	}

	let response;
	try {
		response = await fetch(`${BACKEND_URL}${path}`, options);
	} catch {
		throw new ApiError(0, "Impossible de contacter le serveur. Vérifie ta connexion.");
	}

	const data = await response.json().catch(() => null);

	if (!response.ok) {
		if (response.status === 401) {
			unauthorizedHandler?.();
		}
		throw new ApiError(
			response.status,
			data?.error ?? "Une erreur est survenue.",
			data?.detail ?? null,
		);
	}
	return data;
}

export const http = {
	get: (path) => request("GET", path),
	post: (path, body = {}) => request("POST", path, body),
};
