// @ts-check
import Dao from "./Dao.js"
import Combinaison from "../models/Combinaison.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

/**
 * @extends {Dao<Combinaison>}
 */
export default class CombinaisonDao extends Dao {

    /**
     * @returns {Promise<number>}
     */
    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM combinaison
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    /**
     * @param {number} id
     * @returns {Promise<Combinaison | null>}
     */
    async findById(id) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT
                    combinaison_id,
                    resource1_id,
                    resource1_type,
                    resource1_name,
                    resource1_emoji,
                    resource2_id,
                    resource2_type,
                    resource2_name,
                    resource2_emoji,
                    result_id,
                    result_type,
                    result_name,
                    result_emoji,
                    crafter_id,
                    crafter_role,
                    crafter_nickname,
                    json
                FROM joined_combinaison
                WHERE combinaison_id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    const resources = {}

                    for (const key of ["resource1", "resource2", "result"]) {
                        // @ts-ignore
                        resources[key] = new Resource({
                            id: data[`${key}_id`],
                            type: data[`${key}_type`],
                            name: data[`${key}_name`],
                            emoji: data[`${key}_emoji`],
                        })
                    }
                    // @ts-ignore
                    return resolve(new Combinaison({
                        id: data.combinaison_id,
                        ...resources,
                        crafter: data.crafter_id === null ? null : new Crafter({
                            id: data.crafter_id, 
                            role: data.crafter_role, 
                            nickname: data.crafter_nickname
                        }),
                        json: data.json ? JSON.parse(data.json) : null,
                    }))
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
            const statement = this.connection.prepare(`
                SELECT
                    combinaison_id,
                    resource1_id,
                    resource1_type,
                    resource1_name,
                    resource1_emoji,
                    resource2_id,
                    resource2_type,
                    resource2_name,
                    resource2_emoji,
                    result_id,
                    result_type,
                    result_name,
                    result_emoji,
                    crafter_id,
                    crafter_role,
                    crafter_nickname,
                    json
                FROM joined_combinaison
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map((data) => {
                    const resources = {}

                    for (const key of ["resource1", "resource2", "result"]) {
                        // @ts-ignore
                        resources[key] = new Resource({
                            id: data[`${key}_id`],
                            type: data[`${key}_type`],
                            name: data[`${key}_name`],
                            emoji: data[`${key}_emoji`],
                        })
                    }
                    // @ts-ignore
                    return new Combinaison({
                        id: data.combinaison_id,
                        ...resources,
                        crafter: data.crafter_id === null ? null : new Crafter({
                            id: data.crafter_id, 
                            role: data.crafter_role, 
                            nickname: data.crafter_nickname
                        }),
                        json: data.json ? JSON.parse(data.json) : null,
                    })
                }))
            })
        })
    }

    /**
     * @param {Combinaison} combinaison
     * @returns {Promise<Combinaison | null>}
     */
    async insert(combinaison) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                INSERT INTO combinaison (resource1_id, resource2_id, result_id, crafter_id, json)
                VALUES (?, ?, ?, ?, ?)
            `)
            statement.run([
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
            const statement = this.connection.prepare(`
                UPDATE combinaison
                SET
                    resource1_id = ?,
                    resource2_id = ?,
                    result_id = ?,
                    crafter_id = ?,
                    json = ?
                WHERE id = ?
            `)
            statement.run([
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
                const statement = this.connection.prepare(`
                    DELETE FROM combinaison
                    WHERE id = ?
                `)
                statement.run(
                    [combinaison.id],
                    (err) => err ? reject(err) : resolve(combinaison)
                )
            })
        })
    }
}
