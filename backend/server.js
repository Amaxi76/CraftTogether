import "dotenv/config"
import express from "express"
import { createRouter } from "./src/router/index.js"
import Database from "./src/database/Database.js"
import { logger } from "./src/logger.js"
import { pinoHttp } from "pino-http"

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME
const SERVER_PORT = process.env.SERVER_PORT

const DB_NAME = process.env.DB_NAME
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const DB_ENCODING = process.env.DB_ENCODING
const DB_RESET = process.env.DB_RESET === "true"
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
 * @param {Database} connection
 */
const stopServer = async (server, connection) => {
    await new Promise((resolve) => server.close(resolve))
    logger.info("Server stopped")
    await connection.close()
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
        .use(express.json())
        .use(pinoHttp({ logger, autoLogging: false }))
        .use("/", createRouter(connection))
}

if (import.meta.main) {
    const database = new Database({
        name: DB_NAME,
        adminNickname: DB_ADMIN_NICKNAME,
        adminPassword: DB_ADMIN_PASSWORD,
        encoding: DB_ENCODING,
    })

    database.init({ reset: DB_RESET, lang: DB_LANG })
        .then((connection) => startServer(connection))
        .then((server) => process.on("SIGINT", () => stopServer(server, database)))
        .catch((err) => logger.fatal(err))
}
