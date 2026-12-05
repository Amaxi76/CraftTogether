// @ts-check
import Crafter from "./Crafter.js"
import Model from "./Model.js"
import Combinaison from "./Combinaison.js"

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
*           default: 1
*         crafter:
*           $ref: '#/components/schemas/Crafter'
*           description: Le crafter de la progression
*         combinaison:
*           $ref: '#/components/schemas/Combinaison'
*           description: La combinaison de ressource de la progression
*         discoveredAt:
*           type: string
*           description: L'heure et la date de la progression
*/
export default class Advancement extends Model {

    /**
     * @param {object} data
     * @param {number} data.id
     * @param {Crafter} data.crafter
     * @param {Combinaison} data.combinaison
     * @param {Date} data.discoveredAt
     */
    constructor({ id, crafter, combinaison, discoveredAt }) {
        super({ id })
        this.crafter = crafter
        this.combinaison = combinaison
        this.discoveredAt = discoveredAt
    }

    /**
     * @param {any} other
     * @returns {boolean}
     */
    equals(other) {
        return super.equals(other)
            && this.crafter.equals(other.crafter)
            && this.combinaison.equals(other.combinaison)
    }

    /**
     * @returns {Advancement}
     */
    clone() {
        return new Advancement({
            id: this.id,
            crafter: this.crafter.clone(),
            combinaison: this.combinaison.clone(),
            discoveredAt: this.discoveredAt,
        })
    }
}
