import ViewModel from "./ViewModel";

export default class Combinaison extends ViewModel {
    constructor(resource1, resource2, result, crafter) {
        super();

        this.resource1 = resource1;
        this.resource2 = resource2;
        this.result = result;
        this.crafter = crafter;
    }
}