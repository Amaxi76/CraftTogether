// @ts-check
import Crafter from "./Crafter.js"
import Model from "./Model.js"
import Resource from "./Resource.js"

/**
* @openapi
* components:
*   schemas:
*     Combinaison:
*       type: object
*       properties:
*         id:
*           type: number
*           description: L'identifiant de la combinaison
*           example: 1
*         resource1:
*           $ref: '#/components/schemas/Resource'
*           description: Le premier ingrédient de la combinaison
*         resource2:
*           $ref: '#/components/schemas/Resource'
*           description: Le second ingrédient de la combinaison
*         result:
*           $ref: '#/components/schemas/Resource'
*           description: Le résultat de la combinaison
*         crafter:
*           $ref: '#/components/schemas/Crafter'
*           description: Le crafter de la combinaison
*         json:
*           type: object
*           description: Les données JSON de la combinaison
*/
export default class Combinaison extends Model {
    
    /**
     * 
     * @param {object} data 
     * @param {number} data.id 
     * @param {Resource} data.resource1
     * @param {Resource} data.resource2
     * @param {Resource} data.result
     * @param {Crafter | null} [data.crafter]
     * @param {object | null} [data.json]
     */
    constructor({ id, resource1, resource2, result, crafter = null, json = null }) {
        super({ id })
        this.resource1 = resource1
        this.resource2 = resource2
        this.result = result
        this.crafter = crafter
        this.json = json
    }

    /**
     * @param {any} other 
     * @returns {boolean}
     */
    equals(other) {
        return super.equals(other)
            && this.resource1.equals(other.resource1)
            && this.resource2.equals(other.resource2)
            && this.result.equals(other.result)
    }

    /**
     * @returns {Combinaison}
     */
    clone() {
        return new Combinaison({
            id: this.id,
            resource1: this.resource1.clone(),
            resource2: this.resource2.clone(),
            result: this.result.clone(),
            crafter: this.crafter?.clone(),
            json: this.json ? structuredClone(this.json) : null,
        })
    }
}
