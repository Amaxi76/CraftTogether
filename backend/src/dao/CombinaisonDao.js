import Dao from "./Dao.js"
import Combinaison from "../models/Combinaison.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

export default class CombinaisonDao extends Dao {

    constructor(connection) {
        super(connection)
    }

    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM combinaison
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    async exists(model) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM combinaison
                WHERE id = ?
            `)
            statement.get(
                [model.id],
                (err, { count }) => err ? reject(err) : resolve(count >= 1)
            )
        })
    }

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
                        resources[key] = new Resource(
                            data[`${key}_id`],
                            data[`${key}_type`],
                            data[`${key}_name`],
                            data[`${key}_emoji`],
                        )
                    }
                    return resolve(new Combinaison(
                        data.combinaison_id,
                        resources.resource1,
                        resources.resource2,
                        resources.result,
                        data.crafter_id === null ? null : new Crafter(
                            data.crafter_id, 
                            data.crafter_role, 
                            data.crafter_nickname
                        ),
                        data.json ? JSON.parse(data.json) : null,
                    ))
                }
                return resolve(null)
            })
        })
    }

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
                        resources[key] = new Resource(
                            data[`${key}_id`],
                            data[`${key}_type`],
                            data[`${key}_name`],
                            data[`${key}_emoji`],
                        )
                    }
                    return new Combinaison(
                        data.combinaison_id,
                        resources.resource1,
                        resources.resource2,
                        resources.result,
                        data.crafter_id === null ? null : new Crafter(
                            data.crafter_id, 
                            data.crafter_role, 
                            data.crafter_nickname
                        ),
                        data.json ? JSON.parse(data.json) : null,
                    )
                }))
            })
        })
    }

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
            ], (err) => err ? reject(err) : resolve())
        }).then(() => this.find(combinaison))
    }

    async delete(combinaison) {
        return this.find(combinaison).then((combinaison) => {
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
