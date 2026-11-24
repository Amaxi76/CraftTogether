// @ts-check
import sqlite3 from "sqlite3"
import Model from "../models/Model.js"

/**
 * @template {Model} T
 */
export default class Dao {
    
    /**
     * @param {sqlite3.Database} connection
     */
    constructor(connection) {
        if (new.target === Dao) {
            throw new Error("Dao is an abstract class");
        }
        this.connection = connection
    }

    /**
     * @returns {Promise<number>}
     */
    async count() {
        throw new Error("Dao.count is an abstract method")
    }

    /**
     * @param {T} model 
     * @returns {Promise<boolean>}
     */
    async exists(model) {
        return await this.find(model) !== null
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async find(model) {
        return await this.findById(model.id)
    }

    /**
     * @param {number} id
     * @returns {Promise<T | null>}
     */
    async findById(id) {
        throw new Error("Dao.findById is an abstract method")
    }

    /**
     * @returns {Promise<T[]>}
     */
    async findAll() {
        throw new Error("Dao.findAll is an abstract method")
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async upsert(model) {
        if (await this.exists(model)) {
            return await this.update(model)
        } else {
            return await this.insert(model)
        }
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async insert(model) {
        throw new Error("Dao.insert is an abstract method")
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async save(model) {
        return await this.findById(model.id).then((m) => {
            if (m === null) {
                return this.insert(model)
            }
            return Promise.resolve(m)
        })
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async update(model) {
        throw new Error("Dao.update is an abstract method")
    }

    /**
     * @param {T} model
     * @returns {Promise<T | null>}
     */
    async delete(model) {
        return await this.deleteById(model.id)
    }

    /**
     * @param {number} id
     * @returns {Promise<T | null>}
     */
    async deleteById(id) {
        throw new Error("Dao.deleteById is an abstract method")
    }
}
