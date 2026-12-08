import "dotenv/config"
import sqlite3 from "sqlite3"
import fs from "fs/promises"
import { logger } from "../logger.js"
import Resource from "../models/Resource.js"
import Combinaison from "../models/Combinaison.js"
import ResourceDao from "../dao/ResourceDao.js"
import CombinaisonDao from "../dao/CombinaisonDao.js"
import AdvancementDao from "../dao/AdvancementDao.js"
import Advancement from "../models/Advancement.js"
import Crafter from "../models/Crafter.js"

export default class Database {

    constructor({ name, adminNickname, adminPassword, encoding = "utf-8" }) {
        this.name = name
        this.pathname = `./data/${name}.sqlite`
        this.adminNickname = adminNickname
        this.adminPassword = adminPassword
        this.encoding = encoding
        this.connection = null
    }
    
    /**
     * Initialise la base de données.
     * @param {object} [options]
     * @param {boolean} [options.reset=false]
     * @param {boolean} [options.test=false]
     * @param {string} [options.lang="fr"]
     * @returns {sqlite3.Database}
     */
    async init({ reset = false, test = false, lang = "fr" }) {
        if (reset) {
            await this.drop()
            await this.executeFile("./data/sql/tables.sql")
            await this.executeFile("./data/sql/views.sql")
            await this.executeFile("./data/sql/triggers.sql")
            await this.insertAdmin(this.adminNickname, this.adminPassword)
            await this.executeFile("./data/sql/tuples.sql")

            if (test) {
                await this.executeFile("./data/sql/tuples.test.sql")
            } else {
                const resources = await this.insertResourcesFromCsv(lang)
                await this.insertCombinaisonsFromCsv(resources, lang)
            }
            logger.info(`Database created at '${this.pathname}'`)
        } else {
            logger.info(`Database connected at '${this.pathname}'`)
        }
        return this.getConnection()
    }

    async insertAdmin(nickname, password) {
        return new Promise((resolve, reject) => {
            this.getConnection().run(`
                INSERT INTO crafter (role, nickname, password)
                VALUES ('admin', ?, ?)
            `, [nickname, password], (err) => err ? reject(err) : resolve())
        })
    }

    /**
     * @param {string} lang
     * @returns {Promise<(Resource | null)[]>}
     */
    async insertResourcesFromCsv(lang) {
        const dao = new ResourceDao(new sqlite3.Database(this.pathname))

        return fs.readFile(`./data/csv/resources.${lang}.csv`)
            .then((buffer) => {
                const lines = buffer.toString().split("\n").slice(1)
                const promises = []

                for (const line of lines) {
                    const [emoji, name, type] = line.split(",")
                    const resource = new Resource({ type, name, emoji })
                    promises.push(dao.insert(resource))
                }
                return Promise.all(promises)
            })
    }

    /**
     * @param {(Resource | null)[]} resources 
     * @param {string} lang
     * @returns {Promise<(Combinaison | null)[]>}
     */
    async insertCombinaisonsFromCsv(resources, lang) {
        const dao = new CombinaisonDao(this.getConnection())
        const resourceMap = resources
            .filter((resource) => resource !== null)
            .reduce((prev, cur) => ({ ...prev, [cur.name]: cur }), {})

        return await fs.readFile(`./data/csv/combinaisons.${lang}.csv`)
            .then((buffer) => {
                const lines = buffer.toString().split("\n").slice(1)
                const promises = []
                const combinaisons = []

                for (const line of lines) {
                    const [resource1, resource2, result] = line.split(",")
                    const combinaison = new Combinaison({
                        resource1: resourceMap[resource1],
                        resource2: resourceMap[resource2],
                        result: resourceMap[result],
                    })
                    const string = `${combinaison.resource1.name},${combinaison.resource2.name}`

                    if (combinaisons.includes(string)) {
                        logger.error(`${string}`)
                    }
                    combinaisons.push(string)
                    promises.push(dao.insert(combinaison))
                }
                return Promise.all(promises)
            })
    }

    async exists() {
        return await doesFileExist(this.pathname)
    }

    async executeFile(filename) {
        await this.exec(await fs.readFile(filename, this.encoding))
    }

    async exec(sql) {
        return new Promise((resolve, reject) => {
            this.getConnection().exec(sql, (err) => err ? reject(err) : resolve())
        })
    }

    getConnection() {
        if (this.connection === null) {
            this.connection = new sqlite3.Database(this.pathname)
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