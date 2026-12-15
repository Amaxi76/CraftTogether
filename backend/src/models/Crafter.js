// @ts-check
import Model from "./Model.js"

/**
* @openapi
* components:
*   schemas:
*     Crafter:
*       type: object
*       properties:
*         id:
*           type: number
*           description: L'identifiant du crafter
*           example: 2
*         role:
*           type: string
*           description: Le role du crafter
*           example: "user"
*         nickname:
*           type: string
*           description: Le pseudo du crafter
*           example: "morgan"
*     Account:
*       description: Le compte du crafter connecté
*       allOf:
*         - $ref: '#/components/schemas/Crafter'
*         - type: object
*           properties:
*             email:
*               type: string
*               format: email
*               example: "joueur@crafttogether.com"
*             createdAt:
*               type: string
*               nullable: true
*             updatedAt:
*               type: string
*               nullable: true
*/
export default class Crafter extends Model {
	/**
	 * @param {object} data
	 * @param {number | null} [data.id=null]
	 * @param {string} data.email
	 * @param {string | null} [data.passwordHash=null]
	 * @param {"user" | "admin"} [data.role="user"]
	 * @param {string} data.nickname
	 * @param {string | null} [data.createdAt=null]
	 * @param {string | null} [data.updatedAt=null]
	 * @param {number | null} [data.sessionVersion=null]
	 */
	constructor({
		id = null,
		email,
		passwordHash = null,
		role = "user",
		nickname,
		createdAt = null,
		updatedAt = null,
		sessionVersion = 0,
	}) {
		super({ id });
		this.email = email;
		this.passwordHash = passwordHash;
		this.role = role;
		this.nickname = nickname;
		this.createdAt = createdAt;
		this.updatedAt = updatedAt;
		this.sessionVersion = sessionVersion;
	}

	/**
	 * @param {any} other
	 * @returns {boolean}
	 */
	equals(other) {
		return super.equals(other) && this.role === other.role && this.nickname === other.nickname;
	}

	/**
	 * @returns {Crafter}
	 */
	clone() {
		return new Crafter({
			id: this.id,
			email: this.email,
			passwordHash: this.passwordHash,
			role: this.role,
			nickname: this.nickname,
			createdAt: this.createdAt,
			updatedAt: this.updatedAt,
			sessionVersion: this.sessionVersion,
		});
	}

	/**
	 * @returns {{
	 *   id: number | null,
	 *   email: string,
	 *   role: 'user' | 'admin',
	 *   nickname: string,
	 *   createdAt: string | null,
	 *   updatedAt: string | null
	 * }}
	 */
	toJSON() {
		return {
			id: this.id,
			email: this.email,
			role: this.role,
			nickname: this.nickname,
			createdAt: this.createdAt,
			updatedAt: this.updatedAt,
		};
	}
}
