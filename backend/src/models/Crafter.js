// @ts-check
import Model from "./Model.js"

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
     */
    constructor({
        id = null,
        email,
        passwordHash = null,
        role = "user",
        nickname,
        createdAt = null,
        updatedAt = null,
    }) {
        super({ id });
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.nickname = nickname;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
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
            passwordHash: this.passwordHash,
            role: this.role,
            nickname: this.nickname,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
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
            updatedAt: this.updatedAt
        }
    }
}
