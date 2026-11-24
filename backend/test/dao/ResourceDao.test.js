import { assert, test, describe } from "vitest"
import ResourceDao from "../../src/dao/ResourceDao.js"
import Resource from "../../src/models/Resource.js"

const dao = new ResourceDao(global.connection)

describe("ResourceDao", () => {
    test("ResourceDao.count", async () => {
        assert.equal(await dao.count(), 14)
    })
    test("ResourceDao.exists", async () => {
        assert.isTrue(await dao.exists(new Resource({ id: 1 })))
        assert.isFalse(await dao.exists(new Resource({ id: 100 })))
    })
    test("ResourceDao.findById", async () => {
        const expected = new Resource({ id: 1, type: "basic", name: "Air", emoji: "🌬️" })
        const actual = await dao.findById(1)

        assert.isTrue(actual.equals(expected))
        assert.isNull(await dao.findById(100))
    })
    test("ResourceDao.findAll", async () => {
        assert.equal((await dao.findAll()).length, 14)
    })
    test("ResourceDao.insert", async () => {
        const actual = await dao.insert(new Resource({ type: "custom", name: "Nuages", emoji: "⛅" }))
        const expected = new Resource({ id: 15, type: "custom", name: "Nuages", emoji: "⛅" })

        assert.isTrue(actual.equals(expected))
        assert.isTrue(await dao.exists(actual))
    })
    test("ResourceDao.update", async () => {
        const actual = await dao.update(new Resource({ id: 15, type: "discovery", name: "Nuage", emoji: "☁️" }))
        const expected = new Resource({ id: 15, type: "discovery", name: "Nuage", emoji: "☁️" })

        assert.isTrue(actual.equals(expected))
    })
    test("ResourceDao.delete", async () => {
        const actual = await dao.delete(new Resource({ id: 15 }))
        const expected = new Resource({ id: 15, type: "discovery", name: "Nuage", emoji: "☁️" })

        assert.isTrue(actual.equals(expected))
        assert.isFalse(await dao.exists(new Resource({ id: 15 })))
    })
})

