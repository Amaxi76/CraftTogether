// @ts-check
export default class Model {
    
    /**
     * @param {object} data
     * @param {number | null} [data.id]
     */
    constructor({ id = null}) {
        if (new.target === Model) {
            throw new Error("Model is an abstract class")
        }
        this.id = id
    }

    /**
     * @returns {string}
     */
    toJson() {
        return JSON.stringify(this)
    }

    /**
     * @param {any} other
     * @returns {boolean}
     */
    equals(other) {
        return other !== undefined && this.id === other.id
    }

    /**
     * @returns {Model}
     */
    clone() {
        throw new Error("Model.clone is an abstract method")
    }
}
