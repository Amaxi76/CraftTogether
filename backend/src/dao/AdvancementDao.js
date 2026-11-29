import Dao from "./Dao.js"
import Advancement from "../models/Advancement.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

const COLUMNS = [
    "advancement_id", "advancement_discovered_at",
    "crafter_id", "crafter_role", "crafter_nickname",
    "resource_id", "resource_type", "resource_name", "resource_emoji",
]

/**
 * @param {object} data
 * @param {number} data.advancement_id
 * @param {number} data.crafter_id
 * @param {string} data.crafter_role
 * @param {string} data.crafter_nickname
 * @param {number} data.resource_id
 * @param {string} data.resource_type
 * @param {string} data.resource_name
 * @param {string} data.resource_emoji
 * @param {string} data.advancement_discovered_at
 * @returns {Advancement}
 */
function toAdvancement(data) {
    return new Advancement({
        id: data.advancement_id,
        crafter: new Crafter({
            id: data.crafter_id, 
            role: data.crafter_role, 
            nickname: data.crafter_nickname
        }),
        resource: new Resource({
            id: data.resource_id,
            type: data.resource_type,
            name: data.resource_name,
            emoji: data.resource_emoji,
        }),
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
                SELECT
                    advancement_id,
                    advancement_discovered_at,
                    crafter_id,
                    crafter_role,
                    crafter_nickname,
                    resource_id,
                    resource_type,
                    resource_name,
                    resource_emoji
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
     * @param {number} resourceId
     * @returns {Promise<Advancement | null>}
     */
    async findByCrafterAndResource(crafterId, resourceId) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_advancement
                WHERE crafter_id = ? AND resource_id = ?
            `)
            statement.get([crafterId, resourceId], (err, data) => {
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
                INSERT INTO advancement (crafter_id, resource_id)
                VALUES (?, ?)
            `)
            statement.run([
                advancement.crafter.id,
                advancement.resource.id,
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
                    resource_id = ?,
                    discovered_at = DATETIME('NOW')
                WHERE id = ?
            `)
            statement.run([
                advancement.crafter.id,
                advancement.resource.id,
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
