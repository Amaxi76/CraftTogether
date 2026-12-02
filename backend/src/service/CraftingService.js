import sqlite3 from "sqlite3";
import CombinaisonDao from "../dao/CombinaisonDao.js";
import CrafterDao from "../dao/CrafterDao.js";
import AdvancementDao from "../dao/AdvancementDao.js";
import ResourceDao from "../dao/ResourceDao.js";
import Combinaison from "../models/Combinaison.js";
import Resource from "../models/Resource.js";
import Advancement from "../models/Advancement.js";
import Crafter from "../models/Crafter.js";

export default class CraftingService {

    /**
     * @param {sqlite3.Database} connection
     */
    constructor(connection) {
        this.crafterDao = new CrafterDao(connection)
        this.resourceDao = new ResourceDao(connection)
        this.combinaisonDao = new CombinaisonDao(connection)
        this.advancementDao = new AdvancementDao(connection)
    }
    
    /** 
     * @param {number} crafterId
     */
    async getCrafter(crafterId) {
        return await this.crafterDao.findById(crafterId)
    }
    
    /** 
     * @param {number} combinaison
     * @return {Promise<Combinaison | null>}
     */
    async getCombinaison(combinaison) {
        return await this.combinaisonDao.findByIngredients(
            combinaison.resource1.id,
            combinaison.resource2.id,
        )
    }

    /**
     * @returns {Promise<Combinaison[]>}
     */
    async getAllCombinaisons() {
        return await this.combinaisonDao.findAll()
    }

    /**
     * @param {number} id
     * @returns {Promise<Resource | null>}
     */
    async getResource(id) {
        return await this.resourceDao.findById(id)
    }

    /**
     * @param {number} crafterId
     * @param {number} resource1Id
     * @param {number} resource2Id
     * @param {Resource} result
     */
    async addCombinaison(crafterId, resource1Id, resource2Id, result) {
        return await this.combinaisonDao.insert(new Combinaison({
            resource1: new Resource({ id: resource1Id }),
            resource2: new Resource({ id: resource2Id }),
            result: new Resource({ ...result, crafter: new Crafter({ id: crafterId })}),
        }))
    }

    /**
     * @param {Resource} resource 
     * @returns {Promise<Resource | null>}
     */
    async addResource(resource, crafter) {
        return await this.resourceDao.findById(resource.id).then((m) => {
            if (m === null) {
                return this.resourceDao.insert(new Resource({ ...resource, crafter }))
            }
            return Promise.resolve(m)
        })
    }

    /**
     * @param {number} crafterId
     * @param {Resource} resource
     */
    async addAdvancement(crafterId, resource) {
        const advancement = await this.advancementDao.findByCrafterAndResource(crafterId, resource.id)

        if (advancement !== null) {
            return advancement
        }
        return await this.advancementDao.insert(new Advancement({
            crafter: new Crafter({ id: crafterId }),
            resource,
        }))
    }
}