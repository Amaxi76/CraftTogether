import Dao from "./Dao.js"
import Crafter from "../models/Crafter.js"

export default class CrafterDao extends Dao {

    constructor(connection) {
        super(connection)
    }

    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM crafter
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    async exists(model) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM crafter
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
                SELECT id, role, nickname
                FROM crafter
                WHERE id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    const { id, role, nickname } = data
                    return resolve(new Crafter(id, role, nickname))
                }
                return resolve(null)
            })
        })
    }

    async findAll() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT id, role, nickname
                FROM crafter
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map(({ id, role, nickname }) => new Crafter(id, role, nickname)))
            })
        })
    }

    async insert(crafter) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                INSERT INTO crafter (role, nickname, password)
                VALUES (?, ?, ?)
            `)
            statement.run(
                [crafter.role, crafter.nickname, crafter.password],
                function (err) {
                    return err ? reject(err) : resolve({ id: this.lastID })
                }
            )
        }).then(({ id }) => this.findById(id))
    }

    async update(crafter) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                UPDATE crafter
                SET role = ?, nickname = ?
                WHERE id = ?
            `)
            statement.run(
                [crafter.role, crafter.nickname,crafter.id],
                (err) => err ? reject(err) : resolve()
            )
        }).then(() => this.find(crafter))
    }

    async delete(crafter) {
        return this.find(crafter).then((crafter) => {
            return new Promise((resolve, reject) => {
                const statement = this.connection.prepare(`
                    DELETE FROM crafter
                    WHERE id = ?
                `)
                statement.run(
                    [crafter.id],
                    (err) => err ? reject(err) : resolve(crafter)
                )
            })
        })
    }
}
