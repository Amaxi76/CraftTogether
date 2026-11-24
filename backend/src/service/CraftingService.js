import sqlite3 from "sqlite3";
import CombinaisonDao from "../dao/CombinaisonDao.js";
import AdvancementDao from "../dao/AdvancementDao.js";
import Combinaison from "../models/Combinaison.js";
import Resource from "../models/Resource.js";
import Advancement from "../models/Advancement.js";
import Crafter from "../models/Crafter.js";

export default class CraftingService {

    /**
     * @param {sqlite3.Database} connection
     */
    constructor(connection) {
        this.combinaisonDao = new CombinaisonDao(connection)
        this.advancementDao = new AdvancementDao(connection)
    }
    
    /** 
     * @param {number} resource1Id
     * @param {number} resource2Id
     */
    async getCombinaison(resource1Id, resource2Id) {
        return await this.combinaisonDao.findByIngredient(resource1Id, resource2Id)
    }

    /**
     * @returns {Promise<Combinaison[]>}
     */
    async getAllCombinaisons() {
        return await this.combinaisonDao.findAll()
    }

    /**
     * @param {number} resource1Id
     * @param {number} resource2Id
     * @param {Resource} result
     */
    async addCombinaison(resource1Id, resource2Id, result) {
        return await this.combinaisonDao.insert(new Combinaison({
            resource1: new Resource({ id: resource1Id }),
            resource2: new Resource({ id: resource2Id }),
            result: new Resource(result),
        }))
    }

    /**
     * @param {number} crafterId
     * @param {Resource} resource
     */
    async addAdvancement(crafterId, resource) {
        return await this.advancementDao.insert(new Advancement({
            crafter: new Crafter({ id: crafterId }),
            resource: resource,
        }))
    }
}