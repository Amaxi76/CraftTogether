import { afterAll } from "vitest"
import Database from "../src/database/Database.js"

const DB_NAME = process.env.DB_NAME
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const DB_ENCODING = process.env.DB_ENCODING
const DB_RESET = process.env.DB_RESET === "true"

const POOL_ID = process.env.VITEST_POOL_ID

global.db = new Database({
    name: `${DB_NAME}-pool${POOL_ID ?? 'default'}`,
    adminNickname: DB_ADMIN_NICKNAME,
    adminPassword: DB_ADMIN_PASSWORD,
    encoding: DB_ENCODING,
})
global.connection = await global.db.init(DB_RESET)

afterAll(async () => {
    await global.db.drop()
})
