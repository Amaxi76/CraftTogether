import Dao from "./Dao.js"
import Combinaison from "../models/Combinaison.js"
import Resource from "../models/Resource.js"
import { toCrafter } from "../repositories/crafter.repository.js"
import Crafter from "../models/Crafter.js"

const COLUMNS = [
    "combinaison_id",
    "resource1_id", "resource1_type", "resource1_name", "resource1_emoji", "resource1_weight", "resource1_effect",
    "resource1_crafter_id", "resource1_crafter_role", "resource1_crafter_nickname",
    "resource2_id", "resource2_type", "resource2_name", "resource2_emoji", "resource2_weight", "resource2_effect",
    "resource2_crafter_id", "resource2_crafter_role", "resource2_crafter_nickname",
    "result_id", "result_type", "result_name", "result_emoji", "result_weight", "result_effect",
    "result_crafter_id", "result_crafter_role", "result_crafter_nickname",
    "crafter_id", "crafter_role", "crafter_nickname",
    "json"
]

/**
 * @param {object} data 
 * @param {number} data.combinaison_id
 * @param {number} data.resource1_id
 * @param {string} data.resource1_type
 * @param {string} data.resource1_name
 * @param {string} data.resource1_emoji
 * @param {number} data.resource1_weight
 * @param {string} data.resource1_effect
 * @param {number} data.resource1_crafter_id
 * @param {string} data.resource1_crafter_role
 * @param {string} data.resource1_crafter_nickname
 * @param {number} data.resource2_id
 * @param {string} data.resource2_type
 * @param {string} data.resource2_name
 * @param {string} data.resource2_emoji
 * @param {number} data.resource2_weight
 * @param {string} data.resource2_effect
 * @param {number} data.resource2_crafter_id
 * @param {string} data.resource2_crafter_role
 * @param {string} data.resource2_crafter_nickname
 * @param {number} data.result_id
 * @param {string} data.result_type
 * @param {string} data.result_name
 * @param {string} data.result_emoji
 * @param {number} data.result_weight
 * @param {string} data.result_effect
 * @param {number} data.result_crafter_id
 * @param {string} data.result_crafter_role
 * @param {string} data.result_crafter_nickname
 * @param {number} data.crafter_id
 * @param {string} data.crafter_role
 * @param {string} data.crafter_nickname
 * @param {string} data.json
 * @returns 
 */
export function toCombinaison(data) {
    const resources = {}

    for (const key of ["resource1", "resource2", "result"]) {
        resources[key] = new Resource({
            id: data[`${key}_id`],
            type: data[`${key}_type`],
            name: data[`${key}_name`],
            emoji: data[`${key}_emoji`],
            weight: data[`${key}_weight`],
            effect: data[`${key}_effect`],
            crafter: data[`${key}_crafter_id`] ? new Crafter({
                id: data[`${key}_crafter_id`],
                role: data[`${key}_crafter_role`],
                nickname: data[`${key}_crafter_nickname`],
            }) : null
        })
    }
    return new Combinaison({
        id: data.combinaison_id,
        ...resources,
        crafter: data.crafter_id === null ? null : toCrafter(data),
        json: data.json ? JSON.parse(data.json) : null,
    })
}

/**
 * @extends {Dao<Combinaison>}
 */
export default class CombinaisonDao extends Dao {

    /**
     * @returns {Promise<number>}
     */
    async count() {
        return new Promise((resolve, reject) => {
            this.connection.get(`
                SELECT COUNT(*) AS count
                FROM combinaison
            `, (err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    /**
     * @param {number} resource1Id
     * @param {number} resource2Id
     * @returns {Promise<Combinaison | null>}
     */
    async findByIngredients(resource1Id, resource2Id) {
        return new Promise((resolve, reject) => {
            this.connection.get(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_combinaison
                WHERE (resource1_id = ? AND resource2_id = ?)
                   OR (resource2_id = ? AND resource1_id = ?)
            `, [
                resource1Id,
                resource2Id,
                resource1Id,
                resource2Id
            ], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toCombinaison(data))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @param {number} id
     * @returns {Promise<Combinaison | null>}
     */
    async findById(id) {
        return new Promise((resolve, reject) => {
            this.connection.get(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_combinaison
                WHERE combinaison_id = ?
            `, [id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toCombinaison(data))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @returns {Promise<Combinaison[]>}
     */
    async findAll() {
        return new Promise((resolve, reject) => {
            this.connection.all(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_combinaison
            `, (err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map(toCombinaison))
            })
        })
    }

    /**
     * @param {Combinaison} combinaison
     * @returns {Promise<Combinaison | null>}
     */
    async insert(combinaison) {
        return new Promise((resolve, reject) => {
            this.connection.run(`
                INSERT INTO combinaison (resource1_id, resource2_id, result_id, crafter_id, json)
                VALUES (?, ?, ?, ?, ?)
            `, [
                combinaison.resource1.id,
                combinaison.resource2.id,
                combinaison.result.id,
                combinaison.crafter?.id,
                combinaison.json,
            ], function (err) {
                return err ? reject(err) : resolve({ id: this.lastID })
            })
        }).then(({ id }) => this.findById(id))
    }

    /**
     * @param {Combinaison} combinaison
     * @returns {Promise<Combinaison | null>}
     */
    async update(combinaison) {
        return new Promise((resolve, reject) => {
            this.connection.run(`
                UPDATE combinaison
                SET
                    resource1_id = ?,
                    resource2_id = ?,
                    result_id = ?,
                    crafter_id = ?,
                    json = ?
                WHERE id = ?
            `, [
                combinaison.resource1.id,
                combinaison.resource2.id,
                combinaison.result.id,
                combinaison.crafter?.id,
                combinaison.json,
                combinaison.id,
            ], (err) => err ? reject(err) : resolve(null))
        }).then(() => this.find(combinaison))
    }

    /**
     * @param {number} id
     * @returns {Promise<Combinaison | null>}
     */
    async deleteById(id) {
        return this.findById(id).then((combinaison) => {
            if (combinaison === null) {
                return Promise.resolve(null)
            }
            return new Promise((resolve, reject) => {
                this.connection.run(`
                    DELETE FROM combinaison
                    WHERE id = ?
                `, [combinaison.id],
                    (err) => err ? reject(err) : resolve(combinaison)
                )
            })
        })
    }
}
