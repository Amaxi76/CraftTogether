import ViewModel from "./ViewModel";

export default class Resource extends ViewModel {
    constructor(name, emoji, crafter, combinaisons, discoveredAt) {
        super();

        this.name = name;
        this.emoji = emoji;
        this.crafter = crafter;
        this.combinaisons = combinaisons;
        this.discoveredAt = discoveredAt;
    }
}