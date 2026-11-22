import Model from "./Model.js"

export default class Combinaison extends Model {
    constructor(id, resource1, resource2, result, crafter = null, json = null) {
        super(id)
        this.resource1 = resource1
        this.resource2 = resource2
        this.result = result
        this.crafter = crafter
        this.json = json
    }

    toObject() {
        return {
            ...super.toObject(),
            resource1: this.resource1,
            resource2: this.resource2,
            result: this.result,
            crafter: this.crafter,
            json: this.json,
        }
    }

    equals(combinaison) {
        return super.equals(combinaison)
            && this.resource1.equals(combinaison.resource1)
            && this.resource2.equals(combinaison.resource2)
            && this.result.equals(combinaison.result)
    }
}
