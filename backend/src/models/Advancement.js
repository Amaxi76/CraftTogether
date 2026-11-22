// @ts-check
import Crafter from "./Crafter.js"
import Model from "./Model.js"
import Resource from "./Resource.js"

export default class Advancement extends Model {

    /**
     * @param {object} data
     * @param {number} data.id
     * @param {Crafter} data.crafter
     * @param {Resource} data.resource
     * @param {Date} data.discoveredAt
     */
    constructor({ id, crafter, resource, discoveredAt }) {
        super({ id })
        this.crafter = crafter
        this.resource = resource
        this.discoveredAt = discoveredAt
    }

    /**
     * @param {any} other
     * @returns {boolean}
     */
    equals(other) {
        return super.equals(other)
            && this.crafter.equals(other.crafter)
            && this.resource.equals(other.resource)
    }

    /**
     * @returns {Advancement}
     */
    clone() {
        return new Advancement({
            id: this.id,
            crafter: this.crafter.clone(),
            resource: this.resource.clone(),
            discoveredAt: this.discoveredAt,
        })
    }
}
