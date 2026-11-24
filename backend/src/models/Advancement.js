// @ts-check
import Crafter from "./Crafter.js"
import Model from "./Model.js"
import Resource from "./Resource.js"

/**
* @openapi
* components:
*   schemas:
*     Advancement:
*       type: object
*       properties:
*         id:
*           type: number
*           description: L'identifiant de la progression
*         crafter:
*           $ref: '#/components/schemas/Crafter'
*           description: Le crafter de la progression
*         resource:
*           $ref: '#/components/schemas/Resource'
*           description: La ressource de la progression
*         discoveredAt:
*           type: string
*           description: L'heure et la date de la progression
*/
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
