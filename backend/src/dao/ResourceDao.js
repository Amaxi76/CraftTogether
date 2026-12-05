// @ts-check
import Dao from "./Dao.js"
import Resource from "../models/Resource.js"
import Crafter from "../models/Crafter.js"

const COLUMNS = [
    "resource_id",
    "resource_type",
    "resource_name",
    "resource_emoji",
    "crafter_id",
    "crafter_role",
    "crafter_nickname"
]

/**
 * @param {object} data
 * @param {number} data.resource_id
 * @param {string} data.resource_type
 * @param {string} data.resource_name
 * @param {string} data.resource_emoji
 * @param {number} data.crafter_id
 * @param {"user" | "admin"} data.crafter_role
 * @param {string} data.crafter_nickname
 * @returns 
 */
function toResource(data) {
    return new Resource({
        id: data.resource_id,
        type: data.resource_type,
        name: data.resource_name,
        emoji: data.resource_emoji,
        crafter: data.crafter_id === null ? null : new Crafter({
            id: data.crafter_id, 
            role: data.crafter_role, 
            nickname: data.crafter_nickname
        })
    })
}

/**
 * @extends {Dao<Resource>}
 */
export default class ResourceDao extends Dao {

    /**
     * @returns {Promise<number>}
     */
    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM resource
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    /**
     * @param {string} name
     * @returns {Promise<Resource | null>}
     */
    async findByName(name) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_resource
                WHERE resource_name = ?
            `)
            statement.get([name], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toResource(data))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @param {string} name
     * @returns {Promise<Resource[]>}
     */
    async findAllByName(name) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_resource
                WHERE LOWER(resource_name) LIKE ?
            `)
            statement.all([`%${name.toLocaleLowerCase()}%`], (err, data) => {
                if (err) {
                    return reject(err)
                }
                return resolve(data.map(toResource))
            })
        })
    }

    /**
     * @return {Promise<Resource[]>}
     */
    async findAllBasics() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_resource
                WHERE resource_type = 'basic'
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                return resolve(data.map(toResource))
            })
        })
    }

    /**
     * @param {number} id
     * @returns {Promise<Resource | null>}
     */
    async findById(id) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_resource
                WHERE resource_id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toResource(data))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @returns {Promise<Resource[]>}
     */
    async findAll() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT ${COLUMNS.join(", ")}
                FROM joined_resource
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map(toResource))
            })
        })
    }

    /**
     * @param {Resource} resource
     * @returns {Promise<Resource | null>}
     */
    async insert(resource) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                INSERT INTO resource (name, emoji, crafter_id)
                VALUES (?, ?, ?)
            `)
            statement.run(
                [resource.name, resource.emoji, resource.crafter?.id],
                function (err) {
                    return err ? reject(err) : resolve({ id: this.lastID })
                }
            )
        }).then(({ id }) => this.findById(id))
    }

    /**
     * @param {Resource} resource
     * @returns {Promise<Resource | null>}
     */
    async update(resource) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                UPDATE resource
                SET type = ?, name = ?, emoji = ?, crafter_id = ?
                WHERE id = ?
            `)
            statement.run([
                resource.type,
                resource.name,
                resource.emoji,
                resource.crafter?.id,
                resource.id
            ], (err) => err ? reject(err) : resolve(null))
        }).then(() => this.find(resource))
    }

    /**
     * @param {number} id
     * @returns {Promise<Resource | null>}
     */
    async deleteById(id) {
        return this.findById(id).then((resource) => {
            if (resource === null) {
                return Promise.resolve(null)
            }
            return new Promise((resolve, reject) => {
                const statement = this.connection.prepare(`
                    DELETE FROM resource
                    WHERE id = ?
                `)
                statement.run(
                    [resource.id],
                    (err) => err ? reject(err) : resolve(resource)
                )
            })
        })
    }
}
