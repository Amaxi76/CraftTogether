// @ts-check

export default class ViewModel {
    /**
     *  @param {object} model
     *  @param {number} model.id
     */
    constructor({ id }) {
        if (new.target === ViewModel) {
            throw new Error("ViewModel is abstract");
        }

        this.id = id;
    }
}
