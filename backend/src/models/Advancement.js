import Model from "./Model.js"

export default class Advancement extends Model {
    constructor(id, crafter, resource, discoveredAt) {
        super(id)
        this.crafter = crafter
        this.resource = resource
        this.discoveredAt = discoveredAt
    }

    toObject() {
        return {
            ...super.toObject(),
            crafter: this.crafter,
            resource: this.resource,
            discoveredAt: this.discoveredAt,
        }
    }

    equals(advancement) {
        return super.equals(advancement)
            && this.crafter.equals(advancement.crafter)
            && this.resource.equals(advancement.resource)
    }

    clone() {
        return new Advancement(
            this.id,
            this.crafter.clone(),
            this.resource.clone(),
            this.discoveredAt,
        )
    }
}
