import ViewModel from "./ViewModel.js";

export default class Crafter extends ViewModel {
	/**
	 * @param {object} model
	 * @param {number | null} [model.id=null]
	 * @param {string} model.email
	 * @param {"user" | "admin"} [model.role="user"]
	 * @param {string} model.nickname
	 * @param {string | null} [model.createdAt=null]
	 * @param {string | null} [model.updatedAt=null]
	 */
	constructor({ id = null, email, role = "user", nickname, createdAt = null, updatedAt = null }) {
		super({ id });

		this.email = email;
		this.role = role;
		this.nickname = nickname;
		this.createdAt = createdAt;
		this.updatedAt = updatedAt;
	}

	get isAdmin() {
		return this.role === "admin";
	}

	get createdAtDate() {
		return this.createdAt ? new Date(this.createdAt) : null;
	}
}
