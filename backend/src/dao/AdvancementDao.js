import Dao from "./Dao.js"
import Advancement from "../models/Advancement.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

export default class AdvancementDao extends Dao {

    constructor(connection) {
        super(connection)
    }

    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM advancement
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    async exists(model) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM advancement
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
                    return resolve(new Advancement({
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
                    }))
                }
                return resolve(null)
            })
        })
    }

    async findAll() {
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
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map((data) => {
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
                }))
            })
        })
    }

    async findAllByCrafterId(id) {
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
                WHERE crafter_id = ?
            `)
            statement.all([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data.length === 0) {
                    return resolve(null)
                }
                resolve(data.map((data) => {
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
                }))
            })
        })
    }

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
            ], (err) => err ? reject(err) : resolve())
        }).then(() => this.find(advancement))
    }

    async delete(advancement) {
        return this.find(advancement).then((advancement) => {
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
