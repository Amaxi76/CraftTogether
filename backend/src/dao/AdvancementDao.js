// @ts-check
import Dao from "./Dao.js"
import Advancement from "../models/Advancement.js"
import { toCombinaison } from "./CombinaisonDao.js"
import { toCrafter } from "./CrafterDao.js"

const COLUMNS = [
    "advancement_id", "advancement_discovered_at",
    "crafter_id", "crafter_role", "crafter_nickname",
    "combinaison_id", "json",
    "resource1_id", "resource1_type", "resource1_name", "resource1_emoji",
    "resource1_crafter_id", "resource1_crafter_role", "resource1_crafter_nickname",
    "resource2_id", "resource2_type", "resource2_name", "resource2_emoji",
    "resource2_crafter_id", "resource2_crafter_role", "resource2_crafter_nickname",
    "result_id", "result_type", "result_name", "result_emoji",
    "result_crafter_id", "result_crafter_role", "result_crafter_nickname",
]

/**
 * @param {object} data
 * @param {number} data.advancement_id
 * @param {string} data.advancement_discovered_at
 * @param {number} data.crafter_id
 * @param {string} data.crafter_role
 * @param {string} data.crafter_nickname
 * @param {number} data.combinaison_id
 * @param {string} data.json
 * @param {number} data.resource1_id
 * @param {string} data.resource1_type
 * @param {string} data.resource1_name
 * @param {string} data.resource1_emoji
 * @param {number} data.resource1_crafter_id
 * @param {string} data.resource1_crafter_role
 * @param {string} data.resource1_crafter_nickname
 * @param {number} data.resource2_id
 * @param {string} data.resource2_type
 * @param {string} data.resource2_name
 * @param {string} data.resource2_emoji
 * @param {number} data.resource2_crafter_id
 * @param {string} data.resource2_crafter_role
 * @param {string} data.resource2_crafter_nickname
 * @param {number} data.result_id
 * @param {string} data.result_type
 * @param {string} data.result_name
 * @param {string} data.result_emoji
 * @param {number} data.result_crafter_id
 * @param {string} data.result_crafter_role
 * @param {string} data.result_crafter_nickname
 * @returns {Advancement}
 */
function toAdvancement(data) {
    return new Advancement({
        id: data.advancement_id,
        crafter: toCrafter(data),
        combinaison: toCombinaison(data),
        discoveredAt: new Date(data.advancement_discovered_at),
    })
}

/**
 * @extends {Dao<Advancement>}
 */
export default class AdvancementDao extends Dao {

    /**
     * @returns {Promise<number>}
     */
    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM advancement
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    /**
     * @param {number} id 
     * @returns {Promise<Advancement | null>}
     */
    async findById(id) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_advancement
                WHERE advancement_id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toAdvancement(data))
                }
                return resolve(null)
            })
        })
    }


    /**
     * @param {number} crafterId
     * @param {number} combinaisonId
     * @returns {Promise<Advancement | null>}
     */
    async findByCrafterAndCombinaison(crafterId, combinaisonId) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_advancement
                WHERE crafter_id = ? AND combinaison_id = ?
            `)
            statement.get([crafterId, combinaisonId], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toAdvancement(data))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @returns {Promise<Advancement[]>}
     */
    async findAll() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_advancement
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map(toAdvancement))
            })
        })
    }

    /**
     * @param {number} id
     * @returns {Promise<Advancement[]>}
     */
    async findAllByCrafterId(id) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_advancement
                WHERE crafter_id = ?
            `)
            statement.all([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data.length === 0) {
                    return resolve([])
                }
                resolve(data.map(toAdvancement))
            })
        })
    }

    /**
     * @param {Advancement} advancement
     * @returns {Promise<Advancement | null>}
     */
    async insert(advancement) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                INSERT INTO advancement (crafter_id, combinaison_id)
                VALUES (?, ?)
            `)
            statement.run([
                advancement.crafter.id,
                advancement.combinaison.id,
            ], function (err) {
                return err ? reject(err) : resolve({ id: this.lastID })
            })
        }).then(({ id }) => this.findById(id))
    }

    /**
     * @param {Advancement} advancement
     * @returns {Promise<Advancement | null>}
     */
    async update(advancement) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                UPDATE advancement
                SET
                    crafter_id = ?,
                    combinaison_id = ?,
                    discovered_at = DATETIME('NOW')
                WHERE id = ?
            `)
            statement.run([
                advancement.crafter.id,
                advancement.combinaison.id,
                advancement.id,
            ], (err) => err ? reject(err) : resolve(null))
        }).then(() => this.find(advancement))
    }

    /**
     * @param {number} id
     * @returns {Promise<Advancement | null>}
     */
    async deleteById(id) {
        return this.findById(id).then((advancement) => {
            if (advancement === null) {
                return Promise.resolve(null)
            }
            return new Promise((resolve, reject) => {
                const statement = this.connection.prepare(`
                    DELETE FROM advancement
                    WHERE id = ?
                `)
                statement.run(
                    [advancement.id],
                    (err) => err ? reject(err) : resolve(advancement)
                )
            })
        })
    }
}
