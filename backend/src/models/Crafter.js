// @ts-check
import Model from "./Model.js"

export default class Crafter extends Model {

    /**
     * @param {object} data
     * @param {number} data.id
     * @param {string} data.email
     * @param {string | null} [data.password_hash=null]
     * @param {"user" | "admin"} [data.role='user']
     * @param {string} data.nickname
     * @param {string | null} [data.created_at=null]
     * @param {string | null} [data.updated_at=null]
     */
    constructor({ id, email, password_hash = null, role="user", nickname, created_at = null, updated_at = null }) {
        super({ id })
        this.email = email
        this.passwordHash = password_hash
        this.role = role
        this.nickname = nickname
        this.createdAt = created_at
        this.updatedAt = updated_at
    }

    /**
     * @param {any} other
     * @returns {boolean}
     */
    equals(other) {
        return super.equals(other)
            && this.role === other.role
            && this.nickname === other.nickname
    }

    /**
     * @returns {Crafter}
     */
    clone() {
        return new Crafter({
            id: this.id, 
            email: this.email,
            password_hash: this.passwordHash,
            role: this.role, 
            nickname: this.nickname,
            created_at: this.createdAt,
            updated_at: this.updatedAt
        })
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
            updatedAt: this.updatedAt
        }
    }
}
