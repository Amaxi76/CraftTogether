export default class Model {
    
    /**
     * @param {object} data
     * @param {number} data.id
     */
    constructor({ id }) {
        if (new.target === Model) {
            throw new Error("Model is an abstract class")
        }
        this.id = id
    }

    toJson() {
        return JSON.stringify(this)
    }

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
