export default class Model {
    constructor(id) {
        if (new.target === Model) {
            throw new Error("Model is an abstract class")
        }
        this.id = id
    }

    toJson() {
        return JSON.stringify(this.toObject())
    }

    toObject() {
        return { id: this.id }
    }

    equals(model) {
        return this.id === model.id
    }

    clone() {
        throw new Error("Model.clone is an abstract method")
    }
}
