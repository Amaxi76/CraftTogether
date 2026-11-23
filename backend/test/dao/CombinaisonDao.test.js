import { assert, test, describe, beforeAll, afterAll } from "vitest"
import CombinaisonDao from "../../src/dao/CombinaisonDao.js"
import Database from "../../src/database/Database.js"
import Combinaison from "../../src/models/Combinaison.js"
import Resource from "../../src/models/Resource.js"

let db, connection, dao

beforeAll(async () => {
    db = new Database({
        name: "test-combinaison",
        adminNickname: "admin",
        adminPassword: "admin",
        encoding: "utf-8",
    })
    connection = await db.init(true)
    dao = new CombinaisonDao(connection)
})

describe("CombinaisonDao", () => {
    test("CombinaisonDao.count", async () => {
        assert.equal(await dao.count(), 10)
    })
    test("CombinaisonDao.exists", async () => {
        assert.isTrue(await dao.exists(new Combinaison({ id: 1 })))
        assert.isFalse(await dao.exists(new Combinaison({ id: 100 })))
    })
    test("CombinaisonDao.findById", async () => {
        const actual = await dao.findById(1)
        const expected = new Combinaison({
            id: 1,
            resource1: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
            resource2: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
            result: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
        })

        assert.isTrue(actual.equals(expected))
        assert.isNull(await dao.findById(100))
    })
    test("CombinaisonDao.findAll", async () => {
        assert.equal((await dao.findAll()).length, 10)
    })
    test("CombinaisonDao.insert", async () => {
        const actual = await dao.insert(new Combinaison({
            resource1: new Resource({ id: 1 }),
            resource2: new Resource({ id: 5 }),
            result: new Resource({ id: 1 }),
        }))
        const expected = new Combinaison({
            id: 11,
            resource1: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
            resource2: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
            result: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
        })

        assert.isTrue(actual.equals(expected))
        assert.isTrue(await dao.exists(actual))
    })
    test("CombinaisonDao.update", async () => {
        const actual = await dao.update(new Combinaison({
            id: 11,
            resource1: new Resource({ id: 1 }),
            resource2: new Resource({ id: 5 }),
            result: new Resource({ id: 5 })
        }))
        const expected = new Combinaison({
            id: 11,
            resource1: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
            resource2: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
            result: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
        })

        assert.isTrue(actual.equals(expected))
    })
    test("CombinaisonDao.delete", async () => {
        const actual = await dao.delete(new Combinaison({ id: 11 }))
        const expected = new Combinaison({
            id: 11,
            resource1: new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" }),
            resource2: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
            result: new Resource({ id: 5, type: "discovery", name: "Tornade", emoji: "🌪️" }),
        })

        assert.isTrue(actual.equals(expected))
        assert.isFalse(await dao.exists(new Combinaison({ id: 11 })))
    })
})

afterAll(async () => {
    await db.drop()
})
