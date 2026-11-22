import Model from "./Model.js"

export default class Crafter extends Model {
    constructor(id, role, nickname, password) {
        super(id)
        this.role = role
        this.nickname = nickname
        this.password = password
    }

    toObject() {
        return {
            ...super.toObject(),
            role: this.role,
            nickname: this.nickname,
        }
    }

    equals(crafter) {
        return super.equals(crafter)
            && this.role === crafter.role
            && this.nickname === crafter.nickname
    }

    clone() {
        return new Crafter(
            this.id,
            this.role,
            this.nickname,
            this.password,
        )
    }
}
