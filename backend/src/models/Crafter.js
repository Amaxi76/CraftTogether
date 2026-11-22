// @ts-check
import Model from "./Model.js"

export default class Crafter extends Model {

    /**
     * @param {object} data
     * @param {number} data.id
     * @param {"user" | "admin"} data.role
     * @param {string} data.nickname
     * @param {string} [data.password]
     */
    constructor({ id, role, nickname, password }) {
        super({ id })
        this.role = role
        this.nickname = nickname
        this.password = password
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
            role: this.role, 
            nickname: this.nickname,
            password: this.password,
        })
    }
}
