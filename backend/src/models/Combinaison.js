import Model from "./Model.js"

export default class Combinaison extends Model {
    
    constructor({ id, resource1, resource2, result, crafter = null, json = null }) {
        super({ id })
        this.resource1 = resource1
        this.resource2 = resource2
        this.result = result
        this.crafter = crafter
        this.json = json
    }

    equals(combinaison) {
        return super.equals(combinaison)
            && this.resource1.equals(combinaison.resource1)
            && this.resource2.equals(combinaison.resource2)
            && this.result.equals(combinaison.result)
    }

    clone() {
        return new Combinaison({
            id: this.id,
            resource1: this.resource1.clone(),
            resource2: this.resource2.clone(),
            result: this.result.clone(),
            crafter: this.crafter.clone(),
            json: this.json?.clone(),
        })
    }
}
