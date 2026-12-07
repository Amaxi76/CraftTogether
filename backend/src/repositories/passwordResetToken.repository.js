// @ts-check

import Dao from "../dao/Dao.js";
import PasswordResetToken from "../models/PasswordResetToken.js";

/**
 * @param {any} row
 * @returns {PasswordResetToken}
 */
const toPasswordResetToken = (row) =>
	new PasswordResetToken({
		id: row.id,
		crafterId: row.crafter_id,
		tokenHash: row.token_hash,
		expireAt: row.expire_at,
		usedAt: row.used_at ?? null,
	});

/**
 * @extends {Dao<PasswordResetToken>}
 */
class PasswordResetTokenRepository extends Dao {
	/**
	 * @param {import("sqlite3").Database} connection
	 */
	constructor(connection) {
		super(connection);
	}

	/**
	 * @param {number} id
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async findById(id) {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT id, crafter_id, token_hash, expire_at, used_at
				FROM password_reset_token
				WHERE id = ?`,
				[id],
				(err, data) => {
					if (err) {
						return reject(err);
					}
					return resolve(data ? toPasswordResetToken(data) : null);
				},
			);
		});
	}

	/**
	 * @param {string} tokenHash
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async findByTokenHash(tokenHash) {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT id, crafter_id, token_hash, expire_at, used_at
				FROM password_reset_token
				WHERE token_hash = ?`,
				[tokenHash],
				(err, data) => {
					if (err) {
						return reject(err);
					}
					return resolve(data ? toPasswordResetToken(data) : null);
				},
			);
		});
	}

	/**
	 * @param {PasswordResetToken} passwordResetToken
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async insert(passwordResetToken) {
		const id = await new Promise((resolve, reject) => {
			this.connection.run(
				`INSERT INTO password_reset_token (crafter_id, token_hash, expire_at)
				VALUES (?, ?, ?)`,
				[
					passwordResetToken.crafterId,
					passwordResetToken.tokenHash,
					passwordResetToken.expireAt,
				],
				function (err) {
					return err ? reject(err) : resolve(this.lastID);
				},
			);
		});
		return this.findById(id);
	}

	/**
	 * @param {number} id
	 * @returns {Promise<PasswordResetToken | null>} le token supprimé, ou null s'il n'existait pas
	 */
	async deleteById(id) {
		const token = await this.findById(id);
		if (!token) {
			return null;
		}

		return new Promise((resolve, reject) => {
			this.connection.run(
				`DELETE FROM password_reset_token
				WHERE id = ?`,
				[id],
				(err) => (err ? reject(err) : resolve(token)),
			);
		});
	}

	/**
	 * @param {number} crafterId
	 * @returns {Promise<number>}
	 */
	async deleteByCrafterId(crafterId) {
		return new Promise((resolve, reject) => {
			this.connection.run(
				`DELETE FROM password_reset_token
				WHERE crafter_id = ?`,
				[crafterId],
				function (err) {
					return err ? reject(err) : resolve(this.changes);
				},
			);
		});
	}

	/**
	 * @param {string} tokenHash
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async deleteByTokenHash(tokenHash) {
		const token = await this.findByTokenHash(tokenHash);
		if (!token) {
			return null;
		}

		return new Promise((resolve, reject) => {
			this.connection.run(
				`DELETE FROM password_reset_token
				WHERE token_hash = ?`,
				[tokenHash],
				(err) => (err ? reject(err) : resolve(token)),
			);
		});
	}
}

export default PasswordResetTokenRepository;
