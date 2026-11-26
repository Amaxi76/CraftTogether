import "dotenv/config"
import sqlite3 from "sqlite3"
import fs from "fs/promises"

export default class Database {

    constructor({ name, adminNickname, adminPassword, encoding = "utf-8" }) {
        this.name = name
        this.pathname = `./data/${name}.db`
        this.adminNickname = adminNickname
        this.adminPassword = adminPassword
        this.encoding = encoding
        this.connection = null
    }
    
    async init(reset = false) {
        if (reset) {
            await this.drop()
            await this.executeFile(`./data/tables.sql`)
            await this.executeFile(`./data/views.sql`)
            await this.executeFile(`./data/triggers.sql`)
            await this.executeFile(`./data/indexes.sql`)
            await this.insertAdmin(this.adminNickname, this.adminPassword)
            await this.executeFile(`./data/tuples.sql`)
        }
        return this.getConnection()
    }

    async insertAdmin(nickname, password) {
        return new Promise((resolve, reject) => {
            const statement = this.getConnection().prepare(`
                INSERT INTO crafter (role, nickname, password)
                VALUES ('admin', ?, ?)
            `)
            statement.run([nickname, password], (err) => err ? reject(err) : resolve())
        })
    }

    async exists() {
        return await doesFileExist(this.pathname)
    }

    async executeFile(filename) {
        if (await doesFileExist(filename)) {
            await this.exec(await fs.readFile(filename, this.encoding))
        }
    }

    async exec(sql) {
        return new Promise((resolve, reject) => {
            this.getConnection().exec(sql, (err) => err ? reject(err) : resolve())
        })
    }

    getConnection() {
        if (this.connection === null) {
            this.connection = new sqlite3.Database(this.pathname, (err) => {
                if (err) throw err
                
                this.connection.run('PRAGMA foreign_keys = ON;', (err) => {
                    if (err) throw err;
                })
            })
        }
        return this.connection
    }

    async drop() {
        await fs.rm(this.pathname, { force: true })
    }

    async close() {
        return new Promise((resolve, reject) => {
            this.getConnection().close((err) => err ? reject(err) : resolve())
        })
    }
}

async function doesFileExist(pathname) {
    return await fs.access(pathname)
        .then(() => true)
        .catch(() => false)
}