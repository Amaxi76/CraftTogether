import { afterAll } from "vitest"
import Database from "../src/database/Database.js"

const DB_NAME = process.env.DB_NAME
const DB_ADMIN_EMAIL = process.env.DB_ADMIN_EMAIL
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const DB_ENCODING = process.env.DB_ENCODING
const DB_REGEN = process.env.DB_REGEN === "true"
const DB_LANG = process.env.DB_LANG

const POOL_ID = process.env.VITEST_POOL_ID ?? "default"

global.db = new Database({
    name: `${DB_NAME}-pool${POOL_ID}`,
    adminNickname: DB_ADMIN_NICKNAME,
    adminEmail: DB_ADMIN_EMAIL,
    adminPassword: DB_ADMIN_PASSWORD,
    encoding: DB_ENCODING,
})
global.connection = await global.db.init({
    regen: DB_REGEN,
    test: true,
    lang: DB_LANG,
})

afterAll(async () => {
    await global.db.drop()
})
