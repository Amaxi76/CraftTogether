import { assert, test, describe, beforeAll, afterAll } from "vitest"
import AdvancementDao from "../../src/dao/AdvancementDao.js"
import Database from "../../src/database/Database.js"
import Advancement from "../../src/models/Advancement.js"
import Resource from "../../src/models/Resource.js"
import Crafter from "../../src/models/Crafter.js"

let db, connection, dao

beforeAll(async () => {
    db = new Database({
        name: "test-advancement",
        adminNickname: "admin",
        adminPassword: "admin",
        encoding: "utf-8",
    })
    connection = await db.init(true)
    dao = new AdvancementDao(connection)
})

describe("AdvancementDao", () => {
    test("AdvancementDao.count", async () => {
        assert.equal(await dao.count(), 15)
    })
    test("AdvancementDao.exists", async () => {
        assert.isTrue(await dao.exists(new Advancement(1)))
        assert.isFalse(await dao.exists(new Advancement(100)))
    })
    test("AdvancementDao.findById", async () => {
        const actual = await dao.findById(1)
        const expected = new Advancement(1,
            new Crafter(2, "user", "morgan"),
            new Resource(5, "discovery", "Tornade", "🌪️"),
        )
        assert.isTrue(actual.equals(expected))
        assert.isNull(await dao.findById(100))
    })
    test("AdvancementDao.findAll", async () => {
        assert.equal((await dao.findAll()).length, 15)
    })
    test("AdvancementDao.insert", async () => {
        const actual = await dao.insert(new Advancement(undefined, new Crafter(2), new Resource(9)))
        const expected = new Advancement(16,
            new Crafter(2, "user", "morgan"),
            new Resource(9, "discovery", "Lac", "🌊"),
        )

        assert.isTrue(actual.equals(expected))
        assert.isTrue(await dao.exists(actual))
    })
    test("AdvancementDao.update", async () => {
        const actual = await dao.update(new Advancement(16, new Crafter(2), new Resource(10)))
        const expected = new Advancement(16,
            new Crafter(2, "user", "morgan"),
            new Resource(10, "discovery", "Vapeur", "💨"),
        )

        assert.isTrue(actual.equals(expected))
    })
    test("AdvancementDao.delete", async () => {
        const actual = await dao.delete(new Advancement(16))
        const expected = new Advancement(16,
            new Crafter(2, "user", "morgan"),
            new Resource(10, "discovery", "Vapeur", "💨"),
        )

        assert.isTrue(actual.equals(expected))
        assert.isFalse(await dao.exists(new Advancement(16)))
    })
})

afterAll(async () => {
    await db.drop()
})
