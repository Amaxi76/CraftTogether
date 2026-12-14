// @ts-check
import "dotenv/config"
import sqlite3 from "sqlite3"
import argon2 from "argon2"
import fs from "fs/promises"
import { logger } from "../logger.js"
import Resource from "../models/Resource.js"
import Combinaison from "../models/Combinaison.js"
import Crafter from "../models/Crafter.js"

/**
 * Représente une base du données du projet.
 */
export default class Database {

    /**
     * @param {object} options - les options de la base de données
     * @param {string} options.name - le nom de la base de données
     * @param {string} options.adminEmail - l'email de l'administrateur
     * @param {string} options.adminNickname - le nom de l'administrateur
     * @param {string} options.adminPassword - le mot de passe de l'administrateur
     * @param {BufferEncoding} [options.encoding=utf-8] - l'encodage de la base de données
     */
    constructor({ name, adminNickname, adminEmail, adminPassword, encoding = "utf-8" }) {
        this.name = name
        this.pathname = `./data/${name}.sqlite`
        this.adminEmail = adminEmail
        this.adminNickname = adminNickname
        this.adminPassword = adminPassword
        this.encoding = encoding
        this.connection = null
    }
    
    /**
     * Initialise la base de données.
     * @param {object} options - les options d'initialisation
     * @param {boolean} [options.regen=false] - booléen indiquant si la base de données doit être regénérée
     * @param {boolean} [options.test=false] - booléen indiquant s'il sagit d'une base de données de test
     * @param {string} [options.lang="fr"] - la langue des données
     * @returns {Promise<sqlite3.Database>}
     */
    async init({ regen = false, test = false, lang = "fr" }) {
        if (regen) {
            await this.drop()

            logger.info(`Creating database...`)
            await this.executeFile("./data/sql/tables.sql")
            await this.executeFile("./data/sql/views.sql")
            await this.executeFile("./data/sql/triggers.sql")
            await this.insertAdmin(this.adminEmail, this.adminNickname, this.adminPassword)
            await this.executeFile("./data/sql/tuples.sql")

            if (test) {
                await this.executeFile("./data/sql/tuples.test.sql")
            } else {
                const resources = await this.importResourcesFromCsv(`./data/csv/resources.${lang}.csv`)
                await this.importCombinaisonsFromCsv(`./data/csv/combinaisons.${lang}.csv`, resources)
            }
            logger.info(`Database created at '${this.pathname}'`)
        } else {
            logger.info(`Database connected at '${this.pathname}'`)
        }
        return this.getConnection()
    }

    /**
     * Insère un administrateur dans la base de données avec les identifiants spécifiés.
     * @param {string} email - l'email de l'administrateur
     * @param {string} nickname - le nom de l'administrateur
     * @param {string} password - le mot de passe de l'administrateur, en clair
     * @returns {Promise<Crafter>}
     */
    async insertAdmin(email, nickname, password) {
        const role = "admin"
        const passwordHash = await argon2.hash(password, { type: argon2.argon2id })
        return new Promise((resolve, reject) => {
            this.getConnection().run(`
                INSERT INTO crafter (email, role, nickname, password_hash)
                VALUES (?, ?, ?, ?)
            `, [email, role, nickname, passwordHash], function (err) {
                if (err) {
                    return reject(err)
                }
                resolve(new Crafter({ id: this.lastID, email, nickname, passwordHash, role }))
            })
        })
    }

    /**
     * Insère des ressources dans la base de données à partir du fichier CSV spécifié.
     * @param {string} path - le chemin du fichier CSV contenant les ressource à insérer
     * @returns {Promise<Resource[]>} les resources insérées
     */
    async importResourcesFromCsv(path) {
        const lines = await this.readCsv(path)
        const resources = []
        const statement = this.getConnection().prepare(`
            INSERT INTO resource (emoji, name, type, weight, effect)
            VALUES (?, ?, ?, ?, ?)
        `)
        await this.exec("BEGIN")

        try {
            for (const params of lines) {
                const [emoji, name, type, weight, effect] = params

                resources.push(await new Promise((resolve, reject) => {
                    statement.run(params, function (err) {
                        if (err) {
                            return reject(err)
                        }
                        resolve(new Resource({ id: this.lastID, emoji, name, type, weight:parseFloat(weight), effect }))
                    })
                }))
            }
            await this.exec("COMMIT")
        } catch (err) {
            await this.exec("ROLLBACK")
            throw err
        } finally {
            statement.finalize()
        }
        return resources
    }

    /**
     * Insère des combinaisons à partir du fichier CSV spécifié.
     * @param {string} path - le chemin du fichier CSV contenant les combinaison à insérer
     * @param {Resource[]} resources - les ressources associées aux combinaisons
     * @returns {Promise<Combinaison[]>} les combinaisons insérées
     */
    async importCombinaisonsFromCsv(path, resources) {
        const resourceMap = Object.fromEntries(
            resources.filter(Boolean).map((resource) => [resource.name, resource])
        )

        const lines = await this.readCsv(path)
        const combinaisons = []
        const statement = this.getConnection().prepare(`
            INSERT INTO combinaison (resource1_id, resource2_id, result_id)
            VALUES (?, ?, ?)
        `)
        await this.exec("BEGIN")

        try {
            for (const line of lines) {
                const resources = line.map((name) => resourceMap[name])
                const params = resources.map((resource) => resource.id)
                const [resource1, resource2, result] = resources

                combinaisons.push(await new Promise((resolve, reject) => {
                    statement.run(params, function (err) {
                        if (err) {
                            return reject(err)
                        }
                        resolve(new Combinaison({ id: this.lastID, resource1, resource2, result }))
                    })
                }))
            }
            await this.exec("COMMIT")
        } catch (err) {
            await this.exec("ROLLBACK")
            throw err
        } finally {
            statement.finalize()
        }
        return combinaisons
    }

    /**
     * Exporte les ressources dans un fichier CSV.
     * @param {string} path - le chemin du fichier CSV
     * @returns {Promise<void>}
     */
    async exportResourcesToCsv(path) {
        const columns = ["emoji", "name", "type"]
        return new Promise((resolve, reject) => {
            this.getConnection().all(`
                SELECT ${columns}
                FROM resource
                ORDER BY name
            `, async (err, data) => {
                if (err) {
                    return reject(err)
                }
                const rows = [columns, ...data.map((row) => Object.values(row))]
                const content = rows.map((row) => row.join(",")).join("\n")
                await fs.writeFile(path, content)
                resolve()
            })
        })
    }

    /**
     * Exporte les combinaisons de ressource dans un fichier CSV.
     * @param {string} path - le chemin du fichier CSV
     * @returns {Promise<void>}
     */
    async exportCombinaisonsToCsv(path) {
        const columns = ["resource1", "resource2", "result"]
        return new Promise((resolve, reject) => {
            this.getConnection().all(`
                SELECT resource1_name, resource2_name, result_name
                FROM joined_combinaison
                ORDER BY resource1_name, resource2_name, result_name
            `, async (err, data) => {
                if (err) {
                    return reject(err)
                }
                const rows = [columns, ...data.map((row) => Object.values(row))]
                const content = rows.map((row) => row.join(",")).join("\n")
                await fs.writeFile(path, content)
                resolve()
            })
        })
    }

    /**
     * Lit et parse le fichier CSV spécifié.
     * @param {string} path - le chemin du fichier CSV
     * @returns {Promise<string[][]>} le fichier CSV parsé
     */
    async readCsv(path) {
        const buffer = await fs.readFile(path)
        return buffer.toString()
            .split("\n")
            .slice(1)
            .filter((line) => line.trim())
            .map((line) => line.split(","))
    }

    /**
     * Détermine si la base de données existe ou non.
     * @returns {Promise<boolean>} `true` si la base de données existes, `false` sinon
     */
    async exists() {
        return await doesFileExist(this.pathname)
    }

    /**
     * Exécute le fichier SQL spécifié.
     * @param {string} path - le chemin du fichier SQL à exécuter
     */
    async executeFile(path) {
        return await this.exec(await fs.readFile(path, this.encoding))
    }

    /**
     * Exécute la requête SQL spécifiée.
     * @param {string} sql - la requête SQL à exécuter
     * @returns {Promise<void>}
     */
    async exec(sql) {
        return new Promise((resolve, reject) => {
            this.getConnection().exec(sql, (err) => err ? reject(err) : resolve())
        })
    }

    /**
     * Renvoie la connexion à la base de données.
     * @returns {sqlite3.Database} la connexion à la base de données
     */
    getConnection() {
        if (this.connection === null) {
            this.connection = new sqlite3.Database(this.pathname)
        }
        return this.connection
    }

    /**
     * Supprime la base de données.
     */
    async drop() {
        await fs.rm(this.pathname, { force: true })
    }

    /**
     * Ferme la connexion à la base de données.
     * @returns {Promise<void>}
     */
    async close() {
        return new Promise((resolve, reject) => {
            this.getConnection().close((err) => err ? reject(err) : resolve())
        })
    }
}

/**
 * Détermine si le fichier spécifié existe ou non
 * @param {string} path - le chemin du fichier à vérifier
 * @returns {Promise<boolean>} `true` si le fichier existe, `false` sinon
 */
async function doesFileExist(path) {
    return await fs.access(path)
        .then(() => true)
        .catch(() => false)
}
