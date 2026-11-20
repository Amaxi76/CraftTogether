export default class ViewModel {
    constructor() {
        if (new.target === ViewModel) {
            throw new Error("ViewModel is abstract");
        }
    }
}