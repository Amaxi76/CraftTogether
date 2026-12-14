// @ts-check

import Crafter from "./Crafter";
import Resource from "./Resource";
import ViewModel from "./ViewModel";

export default class Combinaison extends ViewModel {
    /**
     * @param {object} model
     * @param {Number} model.id
     * @param {Resource} model.resource1
     * @param {Resource} model.resource2
     * @param {Resource} model.result
     * @param {Crafter} model.crafter
     * @param {String} model.discoveredAt
     */
    constructor({ id, resource1, resource2, result, crafter, discoveredAt }) {
        super({ id });

        this.resource1 = resource1;
        this.resource2 = resource2;
        this.result = result;
        this.crafter = crafter;
        this.discoveredAt = discoveredAt
    }
}
