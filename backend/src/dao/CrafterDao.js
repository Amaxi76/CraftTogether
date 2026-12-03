// @ts-check
import Dao from "./Dao.js"
import Crafter from "../models/Crafter.js"
import sqlite3 from "sqlite3"

const COLUMNS = [
    "id AS crafter_id",
    "role AS crafter_role",
    "nickname AS crafter_nickname",
]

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
                SELECT ${COLUMNS.join(", ")}
                FROM crafter
                WHERE id = ?
            `)
            statement.get([id], (err, data) => {
                if (err) {
                    return reject(err)
                }
                if (data) {
                    return resolve(toCrafter(data))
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
                SELECT ${COLUMNS.join(", ")}
                FROM crafter
            `)
            statement.all((err, data) => {
                if (err) {
                    return reject(err)
                }
                resolve(data.map(toCrafter))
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

/**
 * @param {object} data
 * @param {number} data.crafter_id
 * @param {string} data.crafter_role
 * @param {string} data.crafter_nickname
 * @returns {Crafter}
 */
export function toCrafter(data) {
    return new Crafter({
        id: data.crafter_id, 
        role: data.crafter_role, 
        nickname: data.crafter_nickname,
    })
}