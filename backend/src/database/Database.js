import "dotenv/config"
import sqlite3 from "sqlite3"
import fs from "fs/promises"

const PATHNAME = process.env.DB_PATHNAME
const ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const ENCODING = process.env.DB_ENCODING || "utf-8"

export default class Database {
    
    static async init() {
        if (!(await Database.exists())) {
            await Database.exec(await fs.readFile("data/tables.sql", ENCODING))
            await Database.exec(await fs.readFile("data/views.sql", ENCODING))
            await Database.exec(`
                INSERT INTO crafter (role, nickname, password)
                VALUES ('admin', '${ADMIN_NICKNAME}', '${ADMIN_PASSWORD}')
            `, ENCODING)
            await Database.exec(await fs.readFile("data/tuples.sql", ENCODING))
        }
        return this.getConnection()
    }

    static async exists() {
        return await fs.access(PATHNAME)
            .then(() => true)
            .catch(() => false)
    }

    static exec(sql) {
        return new Promise((resolve, reject) => {
            Database.getConnection().exec(sql, (err) => err ? reject(err) : resolve())
        })
    }

    static getConnection() {
        return new sqlite3.Database(PATHNAME)
    }
}
