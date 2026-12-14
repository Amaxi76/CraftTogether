import Model from "./Model.js";

class PasswordResetToken extends Model {
	/**
	 * @param {object} data
	 * @param {number | null} [data.id]
	 * @param {number} data.crafterId
	 * @param {string} data.tokenHash
	 * @param {number} data.expireAt
	 * @param {number | null} [data.usedAt]
	 */
	constructor({ id = null, crafterId, tokenHash, expireAt, usedAt = null }) {
		super({ id });
		this.crafterId = crafterId;
		this.tokenHash = tokenHash;
		this.expireAt = expireAt;
		this.usedAt = usedAt;
	}

	/**
	 * @returns {boolean}
	 */
	isValid() {
		return this.usedAt === null && this.expireAt > Date.now();
	}

	/**
	 * @param {any} other
	 * @returns {boolean}
	 */
	equals(other) {
		return (
			super.equals(other) &&
			this.crafterId === other.crafterId &&
			this.tokenHash === other.tokenHash &&
			this.expireAt === other.expireAt
		);
	}

	/**
	 * @returns {PasswordResetToken}
	 */
	clone() {
		return new PasswordResetToken({
			id: this.id,
			crafterId: this.crafterId,
			tokenHash: this.tokenHash,
			expireAt: this.expireAt,
			usedAt: this.usedAt,
		});
	}
}

export default PasswordResetToken;
