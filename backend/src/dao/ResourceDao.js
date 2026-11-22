import Dao from "./Dao.js"
import Resource from "../models/Resource.js"
import Crafter from "../models/Crafter.js"

export default class ResourceDao extends Dao {

    constructor(connection) {
        super(connection)
    }

    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM resource
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    async exists(model) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM resource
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
                    resource_id,
                    resource_type,
                    resource_name,
                    resource_emoji,
                    crafter_id,
                    crafter_role,
                    crafter_nickname
                FROM joined_resource
                WHERE resource_id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(new Resource({
                        id: data.resource_id,
                        type: data.resource_type,
                        name: data.resource_name,
                        emoji: data.resource_emoji,
                        crafter: data.crafter_id === null ? null : new Crafter({
                            id: data.crafter_id, 
                            role: data.crafter_role, 
                            nickname: data.crafter_nickname
                        })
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
                    resource_id, 
                    resource_type, 
                    resource_name, 
                    resource_emoji, 
                    crafter_id, 
                    crafter_role,
                    crafter_nickname
                FROM joined_resource
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map((data) => {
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
                }))
            })
        })
    }

    async insert(resource) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                INSERT INTO resource (type, name, emoji, crafter_id)
                VALUES (?, ?, ?, ?)
            `)
            statement.run(
                [resource.type, resource.name, resource.emoji, resource.crafter?.id],
                function (err) {
                    return err ? reject(err) : resolve({ id: this.lastID })
                }
            )
        }).then(({ id }) => this.findById(id))
    }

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
            ], (err) => err ? reject(err) : resolve())
        }).then(() => this.find(resource))
    }

    async delete(resource) {
        return this.find(resource).then((resource) => {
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
