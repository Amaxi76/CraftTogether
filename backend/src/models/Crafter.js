import Model from "./Model.js"

export default class Crafter extends Model {
    constructor({ id, role, nickname, password }) {
        super({ id })
        this.role = role
        this.nickname = nickname
        this.password = password
    }

    equals(crafter) {
        return super.equals(crafter)
            && this.role === crafter.role
            && this.nickname === crafter.nickname
    }

    clone() {
        return new Crafter({
            id: this.id, 
            role: this.role, 
            nickname: this.nickname,
            password: this.password,
        })
    }
}
