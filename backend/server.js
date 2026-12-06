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

export async function createDatabase() {
    const db = new Database({
        name: DB_NAME,
        adminNickname: DB_ADMIN_NICKNAME,
        adminPassword: DB_ADMIN_PASSWORD,
        encoding: DB_ENCODING,
    })
    return await db.init(DB_RESET)
}

export function createApp(connection) {
    return express()
        .set("view engine", "ejs")
        .use(express.json())
        .use(pinoHttp({ logger, autoLogging: false }))
        .use("/", createRouter(connection))
}

if (import.meta.main) {
    createDatabase().then((connection) => {
        const app = createApp(connection)
    
        app.listen(SERVER_PORT, SERVER_HOSTNAME, (err) => {
            if (err) {
                return logger.fatal(err.message)
            }
            logger.info(`Server started at http://${SERVER_HOSTNAME}:${SERVER_PORT}/`)
        })
    }).catch(logger.fatal)
}
