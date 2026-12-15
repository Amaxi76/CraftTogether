// @ts-check
import Crafter from "./Crafter.js"
import Model from "./Model.js"

/**
* @openapi
* components:
*   schemas:
*     Resource:
*       type: object
*       properties:
*         id:
*           type: number
*           description: L'identifiant de la ressource
*           example: 1
*         type:
*           type: string
*           description: Le type de la ressource
*           enum: [basic, discovery, custom]
*           example: "basic"
*         name:
*           type: string
*           description: Le nom de la ressource
*           example: "Air"
*         emoji:
*           type: string
*           description: Les emojis de la ressource
*           example: "🌬️"
*         weight:
*           type: number
*           description: Le poids de la ressource, qui ralentit son déplacement
*           example: 1
*         effect:
*           type: string
*           description: L'effet visuel joué à la fabrication
*           example: "DEFAULT"
*         crafter:
*           $ref: '#/components/schemas/Crafter'
*           description: Le crafter de la ressource
*/
export default class Resource extends Model {

    /**
     * @param {object} data
     * @param {number} data.id
     * @param {string} data.type
     * @param {string} data.name
     * @param {string} data.emoji
     * @param {number} data.weight
     * @param {string} data.effect
     * @param {Crafter | null} [data.crafter]
     */
    constructor({ id, type, name, emoji, weight, effect, crafter }) {
        super({ id })
        this.type = type
        this.name = name
        this.emoji = emoji
        this.weight = weight
        this.effect = effect
        this.crafter = crafter
    }

	/**
	 * @param {any} other
	 * @returns {boolean}
	 */
	equals(other) {
		return (
			super.equals(other) &&
			this.type === other.type &&
			this.name === other.name &&
			this.emoji === other.emoji
		);
	}

    /**
     * @returns {Resource}
     */
    clone() {
        return new Resource({
            id: this.id,
            type: this.type,
            name: this.name,
            emoji: this.emoji,
            weight: this.weight,
            effect: this.effect,
            crafter: this.crafter?.clone() || null
        })
    }
}
