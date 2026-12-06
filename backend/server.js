import "dotenv/config"
import express from "express"
import { createRouter } from "./src/router/index.js"
import Database from "./src/database/Database.js"

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME
const SERVER_PORT = process.env.SERVER_PORT
const SERVER_LOGS = process.env.SERVER_LOGS === "true"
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

export function createApp(connection, options = { logs: true }) {
    const app = express()
    app.set("view engine", "ejs")
    app.use(express.json());
    app.use("/", createRouter(connection, options))
    app.listen(SERVER_PORT, SERVER_HOSTNAME, (err) => {
        if (options.logs) {
            console.log(`Server started at http://${SERVER_HOSTNAME}:${SERVER_PORT}/`)
        }
    })
    return app
}

if (import.meta.main) {
    createApp(await createDatabase(), { logs: SERVER_LOGS })
}
