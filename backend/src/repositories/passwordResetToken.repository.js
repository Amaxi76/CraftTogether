import Dao from "../dao/Dao.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import { Database } from "sqlite3";

class PasswordResetTokenRepository extends Dao {

	/**
	 * @param {Database} connection 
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
			const statement = this.connection.prepare(`
				SELECT id, crafter_id, token_hash, expire_at, used_at
				FROM password_reset_token
				WHERE id = ?`);

			statement.get([id], (err, data) => {
				if (err) {
					return reject(err);
				}

				if (!data) {
					return resolve(null);
				}

				return resolve(new PasswordResetToken({
					id: data.id,
					crafterId: data.crafter_id,
					tokenHash: data.token_hash,
					expireAt: data.expire_at,
					usedAt: data.used_at
				}));
			});
		});
	}

	/**
	 * @param {string} tokenHash
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async findByTokenHash(tokenHash) {
		return new Promise((resolve, reject) => {
			const statement = this.connection.prepare(`
				SELECT id, crafter_id, token_hash, expire_at, used_at
				FROM password_reset_token
				WHERE token_hash = ?`);
			
			statement.get([tokenHash], (err, data) => {
				if (err) {
					return reject(err);
				}

				if (!data) {
					return resolve(null);
				}

				return resolve(new PasswordResetToken({
					id: data.id,
					crafterId: data.crafter_id,
					tokenHash: data.token_hash,
					expireAt: data.expire_at,
					usedAt: data.used_at
				}));
			})
		})
	}

	/**
	 * @param {PasswordResetToken} passwordResetToken
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async insert(passwordResetToken) {
		return new Promise((resolve, reject) => {
			const statement = this.connection.prepare(`
				INSERT INTO password_reset_token (crafter_id, token_hash, expire_at)
				VALUES (?, ?, ?)`);
			statement.run([passwordResetToken.crafterId, passwordResetToken.tokenHash, passwordResetToken.expireAt],
				function (err) {
					return err ? reject(err) : resolve({ id: this.lastID })
				}
			)
		}).then(({id}) => this.findById(id));
	}

	/**
	 * @param {number} crafterId
	 * @returns {Promise<number>}
	 */
	async deleteByCrafterId(crafterId) {
		return new Promise((resolve, reject) => {
			const statement = this.connection.prepare(`
				DELETE FROM password_reset_token
				WHERE crafter_id = ?
			`);

			statement.run([crafterId], function (err) {
				return err ? reject(err) : resolve(this.changes);
			});
		});
	}

	/**
	 * @param {string} tokenHash
	 * @returns {Promise<PasswordResetToken | null>}
	 */
	async deleteByTokenHash(tokenHash) {
		const existingToken = await this.findByTokenHash(tokenHash);
		if (!existingToken) {
			return null;
		}

		return new Promise((resolve, reject) => {
			const statement = this.connection.prepare(`
				DELETE FROM password_reset_token
				WHERE token_hash = ?
			`);

			statement.run([tokenHash], (err) => (err ? reject(err) : resolve(existingToken)));
		});
	}
}

export default PasswordResetTokenRepository;