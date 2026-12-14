// @ts-check

import Combinaison from "./Combinaison";
import ViewModel from "./ViewModel";
import Crafter from "./Crafter";

export default class Resource extends ViewModel {
    /**
     * @param {object} model
     * @param {Number} model.id 
     * @param {String} model.name 
     * @param {String} model.type 
     * @param {String} model.emoji 
     * @param {Number} model.weight 
     * @param {String} model.effect 
     * @param {Crafter} model.crafter 
     * @param {Combinaison} model.combinaisons 
     * @param {Date} model.discoveredAt 
     */
    constructor({id, name, emoji, type, weight, effect, crafter, combinaisons, discoveredAt}) {
        super({ id });

        this.name = name;
        this.emoji = emoji;
        this.type = type;
        this.effect = effect;
        this.weight = weight;
        this.crafter = crafter;
        this.combinaisons = combinaisons;
        this.discoveredAt = discoveredAt;
    }
}
