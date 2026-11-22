import { assert, test, describe, beforeAll, afterAll } from "vitest"
import CrafterDao from "../../src/dao/CrafterDao.js"
import Database from "../../src/database/Database.js"
import Crafter from "../../src/models/Crafter.js"

let db, connection, dao

beforeAll(async () => {
    db = new Database({
        name: "test-crafter",
        adminNickname: "admin",
        adminPassword: "admin",
        encoding: "utf-8",
    })
    connection = await db.init(true)
    dao = new CrafterDao(connection)
})

describe("CrafterDao", () => {
    test("CrafterDao.count", async () => {
        assert.equal(await dao.count(), 4)
    })
    test("CrafterDao.exists", async () => {
        assert.isTrue(await dao.exists(new Crafter(2, "user", "morgan")))
        assert.isFalse(await dao.exists(new Crafter(100, "user", "ismael")))
    })
    test("CrafterDao.findById", async () => {
        const expected = new Crafter(2, "user", "morgan")
        const actual = await dao.findById(2)
    
        assert.isTrue(actual.equals(expected))
        assert.isNull(await dao.findById(100))
    })
    test("CrafterDao.findAll", async () => {
        const actual = (await dao.findAll()).sort((a, b) => a.id - b.id)
        const expected = [
            new Crafter(1, "admin", "admin"),
            new Crafter(2, "user", "morgan"),
            new Crafter(3, "user", "max"),
            new Crafter(4, "user", "tom"),
        ]
        for (let i = 0; i < actual.length; i++) {
            assert.isTrue(actual[i].equals(expected[i]))
        }
    })
    test("CrafterDao.insert", async () => {
        const actual = await dao.insert(new Crafter(undefined, "user", "ismael", "1234"))
        const expected = new Crafter(5, "user", "ismael")
        
        assert.isTrue(actual.equals(expected))
        assert.isTrue(await dao.exists(actual))
    })
    test("CrafterDao.update", async () => {
        const actual = await dao.update(new Crafter(5, "user", "ismaël", "1234"))
        const expected = new Crafter(5, "user", "ismaël", "1234")
        
        assert.isTrue(actual.equals(expected))
    })
    test("CrafterDao.delete", async () => {
        const actual = await dao.delete(new Crafter(5))
        const expected = new Crafter(5, "user", "ismaël", "1234")
        
        assert.isTrue(actual.equals(expected))
        assert.isFalse(await dao.exists(new Crafter(5)))
    })
})

afterAll(async () => {
    await db.drop()
})
