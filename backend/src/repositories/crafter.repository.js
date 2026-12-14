// @ts-check
import Dao from "../dao/Dao.js";
import Crafter from "../models/Crafter.js";

/**
 * @param {any} row
 * @returns {Crafter}
 */
export const toCrafter = (row) =>
	new Crafter({
		id: row.id || row.crafter_id,
		email: row.email,
		passwordHash: row.password_hash ?? null,
		role: row.role,
		nickname: row.nickname,
		sessionVersion: row.session_version ?? 0,
	});

/**
 * @extends {Dao<Crafter>}
 */
export default class CrafterRepository extends Dao {
	/**
	 * @param {import("sqlite3").Database} connection
	 */
	constructor(connection) {
		super(connection);
	}

	/**
	 * @param {string} email
	 * @returns {Promise<Crafter | null>}
	 */
	async findByEmail(email) {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT id, email, password_hash, role, nickname, session_version
                FROM crafter
                WHERE email = ?`,
				[email],
				(err, data) => {
					if (err) {
						return reject(err);
					}
					return resolve(data ? toCrafter(data) : null);
				},
			);
		});
	}

	/**
	 * @returns {Promise<number>}
	 */
	async count() {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT COUNT(*) AS count
                FROM crafter`,
				(err, row) => {
					if (err) {
						return reject(err);
					}
					resolve(row.count);
				},
			);
		});
	}

	/**
	 * @param {number} id
	 * @returns {Promise<Crafter | null>}
	 */
	async findById(id) {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT id, email, role, nickname, session_version
                FROM crafter
                WHERE id = ?`,
				[id],
				(err, data) => {
					if (err) {
						return reject(err);
					}
					return resolve(data ? toCrafter(data) : null);
				},
			);
		});
	}

	/**
	 * @param {number} id
	 * @returns {Promise<Crafter | null>}
	 */
	async findByIdWithPassword(id) {
		return new Promise((resolve, reject) => {
			this.connection.get(
				`SELECT id, email, password_hash, role, nickname, session_version
                FROM crafter
                WHERE id = ?`,
				[id],
				(err, data) => {
					if (err) {
						return reject(err);
					}
					return resolve(data ? toCrafter(data) : null);
				},
			);
		});
	}

	/**
	 * @returns {Promise<Crafter[]>}
	 */
	async findAll() {
		return new Promise((resolve, reject) => {
			this.connection.all(
				`SELECT id, email, role, nickname, session_version
                FROM crafter`,
				(err, rows) => {
					if (err) {
						return reject(err);
					}
					return resolve(rows.map(toCrafter));
				},
			);
		});
	}

	/**
	 * @param {Crafter} crafter
	 * @returns {Promise<Crafter | null>}
	 */
	async insert(crafter) {
		const id = await new Promise((resolve, reject) => {
			this.connection.run(
				`INSERT INTO crafter (email, password_hash, role, nickname)
                VALUES (?, ?, ?, ?)`,
				[crafter.email, crafter.passwordHash, crafter.role, crafter.nickname],
				function (err) {
					return err ? reject(err) : resolve(this.lastID);
				},
			);
		});
		return this.findById(id);
	}

	/**
	 * @param {Crafter} crafter
	 * @returns {Promise<Crafter | null>}
	 */
	async update(crafter) {
		await new Promise((resolve, reject) => {
			this.connection.run(
				`UPDATE crafter
                SET role = ?, nickname = ?
                WHERE id = ?`,
				[crafter.role, crafter.nickname, crafter.id],
				(err) => (err ? reject(err) : resolve(null)),
			);
		});
		return this.find(crafter);
	}

	/**
	 * @param {number} crafterId
	 * @param {string} newPasswordHash
	 * @returns {Promise<Crafter | null>}
	 */
	async updatePassword(crafterId, newPasswordHash) {
		await new Promise((resolve, reject) => {
			this.connection.run(
				`UPDATE crafter
                SET password_hash = ?, session_version = session_version + 1
                WHERE id = ?`,
				[newPasswordHash, crafterId],
				(err) => (err ? reject(err) : resolve(null)),
			);
		});
		return this.findById(crafterId);
	}

	/**
	 * @param {number} id
	 * @returns {Promise<Crafter | null>}
	 */
	async deleteById(id) {
		const crafter = await this.findById(id);
		if (!crafter) {
			return null;
		}

		return new Promise((resolve, reject) => {
			this.connection.run(
				`DELETE FROM crafter
                WHERE id = ?`,
				[id],
				(err) => (err ? reject(err) : resolve(crafter)),
			);
		});
	}
}
