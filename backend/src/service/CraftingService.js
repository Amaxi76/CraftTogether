import sqlite3 from "sqlite3";
import CombinaisonDao from "../dao/CombinaisonDao.js";
import CrafterRepository from "../repositories/crafter.repository.js";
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
        this.crafterDao = new CrafterRepository(connection)
        this.resourceDao = new ResourceDao(connection)
        this.combinaisonDao = new CombinaisonDao(connection)
        this.advancementDao = new AdvancementDao(connection)
    }
    
    /** 
     * @param {Crafter} crafter
     * @returns {Promise<Crafter | null>}
     */
    async getCrafter(crafter) {
        return await this.crafterDao.findById(crafter.id)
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
     * @param {Resource} resource
     * @returns {Promise<Resource | null>}
     */
    async getResource(resource) {
        return await this.resourceDao.findById(resource.id)
    }

    /**
     * @param {Resource} resource
     * @returns {Promise<Resource | null>}
     */
    async getResourceByName(resource) {
        return await this.resourceDao.findByName(resource.name)
    }

    /**
     * @param {string} resource
     * @returns {Promise<Resource[]>}
     */
    async getResourcesByName(name) {
        return await this.resourceDao.findAllByName(name)
    }

    /**
     * @param {Crafter} crafter
     * @param {Resource} resource1
     * @param {Resource} resource2
     * @param {Resource} result
     */
    async addCombinaison(combinaison) {
        return await this.combinaisonDao.insert(combinaison)
    }

    /**
     * @param {Combinaison} combinaison 
     * @returns {Promise<Resource | null>}
     */
    async addCombinaisonResult(combinaison) {
        const result = await this.resourceDao.insert(new Resource({
            ...combinaison.result,
            crafter: combinaison.crafter
        }))
        return new Combinaison({ ...combinaison.clone(), result })
    }

    /**
     * @param {Crafter} crafter
     * @param {Combinaison} combinaison
     * @returns {Promise<Advancement | null>}
     */
    async addAdvancement(crafter, combinaison) {
        const advancement = await this.advancementDao.findByCrafterAndCombinaison(
            crafter?.id,
            combinaison?.id,
        )
        if (advancement !== null) {
            return advancement
        }
        return await this.advancementDao.insert(new Advancement({ crafter, combinaison }))
    }

    /**
     * @param {Crafter} crafter
     * @returns {Promise<{basics: Resource[], advancements: Advancement[]}>}
     */
    async getInventory(crafter) {
        return {
            basics: await this.resourceDao.findAllBasics(),
            advancements: await this.advancementDao.findAllByCrafterId(crafter.id)
        }
    }

    /**
     * @returns {Promise<{basics: Resource[], advancements: []}>}
     */
    async getAllBasics() {
        return {
            basics: await this.resourceDao.findAllBasics(),
            advancements: []
        }
    }
}