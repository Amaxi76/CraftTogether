import "dotenv/config"
import { existsSync } from "node:fs"
import express from "express"
import { createRouter } from "./src/router/index.js"
import Database from "./src/database/Database.js"
import { logger } from "./src/logger.js"
import { pinoHttp } from "pino-http"
import errorHandler from "./src/middlewares/error.middleware.js"
import { createSessionMiddleware } from "./src/config/session.js"

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME
const SERVER_PORT = process.env.SERVER_PORT

const DB_NAME = process.env.DB_NAME
const DB_ADMIN_EMAIL = process.env.DB_ADMIN_EMAIL
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const DB_ENCODING = process.env.DB_ENCODING
const DB_REGEN = process.env.DB_REGEN === "true"
const DB_LANG = process.env.DB_LANG

/**
 * Démarre le serveur.
 * @param {import("sqlite3").Database} connection
 * @returns {Promise<import("http").Server>}
 */
const startServer = (connection) => {
    return new Promise((resolve, reject) => {
        const app = createApp(connection)
        const server = app.listen(SERVER_PORT, SERVER_HOSTNAME, () => resolve(server))
        server.once("error", reject)
        logger.info(`Server started at http://${SERVER_HOSTNAME}:${SERVER_PORT}/`)
    })
}

/**
 * Arrête le serveur.
 * @param {import("http").Server} server
 * @param {Database} database
 */
const stopServer = async (server, database) => {
    await new Promise((resolve) => server.close(resolve))
    logger.info("Server stopped")

    await database.exportResourcesToCsv("./data/csv/resources.backup.csv")
    await database.exportCombinaisonsToCsv("./data/csv/combinaisons.backup.csv")
    logger.info("Data exported")

    await database.close()
    logger.info("Database closed")
    process.exit(0)
}

/**
 * Crée l'application.
 * @param {import("sqlite3").Database} connection
 * @returns {express.Express}
 */
export const createApp = (connection) => {
    return express()
        .set("view engine", "ejs")
        // derrière le proxy HTTPS (Caddy) : nécessaire pour que le cookie de session `secure` soit envoyé
        .set("trust proxy", 1)
        .use(express.json())
        .use(pinoHttp({ logger, autoLogging: false }))
        .use(createSessionMiddleware())
        .use("/", createRouter(connection))
        .use(errorHandler)
}

if (import.meta.main) {
    const database = new Database({
        name: DB_NAME,
		adminEmail : DB_ADMIN_EMAIL,
        adminNickname: DB_ADMIN_NICKNAME,
        adminPassword: DB_ADMIN_PASSWORD,
        encoding: DB_ENCODING,
    })


    // base absente (premier lancement) : elle est créée même si DB_REGEN=false
    database.init({ regen: DB_REGEN || !existsSync(database.pathname), lang: DB_LANG })
        .then((connection) => startServer(connection))
        .then((server) => process.on("SIGINT", () => stopServer(server, database)))
        .catch((err) => logger.fatal(err))
}