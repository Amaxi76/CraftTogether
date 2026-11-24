// @ts-check
import Dao from "./Dao.js"
import Crafter from "../models/Crafter.js"
import sqlite3 from "sqlite3"

/**
 * @extends {Dao<Crafter>}
 */
export default class CrafterDao extends Dao {

    /**
     * @param {sqlite3.Database} connection
     */
    constructor(connection) {
        super(connection)
    }

    /**
     * @returns {Promise<number>}
     */
    async count() {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                SELECT COUNT(*) AS count
                FROM crafter
            `)
            statement.get((err, { count }) => err ? reject(err) : resolve(count))
        })
    }

    /**
     * @param {number} id 
     * @returns {Promise<Crafter| null>}
     */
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
                    return resolve(new Crafter({ id, role, nickname }))
                }
                return resolve(null)
            })
        })
    }

    /**
     * @returns {Promise<Crafter[]>}
     */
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
                resolve(data.map((data) => new Crafter(data)))
            })
        })
    }

    /**
     * @param {Crafter} crafter
     * @returns {Promise<Crafter | null>}
     */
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

    /**
     * @param {Crafter} crafter
     * @returns {Promise<Crafter | null>}
     */
    async update(crafter) {
        return new Promise((resolve, reject) => {
            const statement = this.connection.prepare(`
                UPDATE crafter
                SET role = ?, nickname = ?
                WHERE id = ?
            `)
            statement.run(
                [crafter.role, crafter.nickname,crafter.id],
                (err) => err ? reject(err) : resolve(null)
            )
        }).then(() => this.find(crafter))
    }

    /**
     * @param {Crafter} crafter
     * @returns {Promise<Crafter | null>}
     */
    async delete(crafter) {
        return this.find(crafter).then((crafter) => {
            if (crafter === null) {
                return Promise.resolve(null)
            }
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
