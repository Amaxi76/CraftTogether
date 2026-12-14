import { assert, test, describe, beforeAll, afterAll, expect } from "vitest"
import AdvancementDao from "../../src/dao/AdvancementDao.js"
import Advancement from "../../src/models/Advancement.js"
import Resource from "../../src/models/Resource.js"
import Crafter from "../../src/models/Crafter.js"
import Combinaison from "../../src/models/Combinaison.js"

const dao = new AdvancementDao(global.connection)

describe("AdvancementDao", () => {
    test("AdvancementDao.count", async () => {
        expect(await dao.count()).toBe(15)
    })
    test("AdvancementDao.exists", async () => {
        expect(await dao.exists(new Advancement({ id: 1 }))).toBeTruthy()
        expect(await dao.exists(new Advancement({ id: 100 }))).toBeFalsy()
    })
    test("AdvancementDao.findById", async () => {
        const actual = await dao.findById(1)

        expect(actual.id).toBe(1)
        expect(actual.crafter?.id).toBe(2)
        expect(actual.combinaison?.id).toBe(1)
    })
    test("AdvancementDao.findById - with non-existing ID", async () => {
        assert.isNull(await dao.findById(100))
    })
    test("AdvancementDao.findAll", async () => {
        assert.equal((await dao.findAll()).length, 15)
    })
    test("AdvancementDao.insert", async () => {
        const actual = await dao.insert(new Advancement({
            crafter: new Crafter({ id: 2 }),
            combinaison: new Combinaison({ id: 5 }),
        }))

        expect(actual.id).toBe(16)
        expect(actual.crafter?.id).toBe(2)
        expect(actual.combinaison?.id).toBe(5)
        expect(await dao.exists(actual)).toBeTruthy()
    })
    test("AdvancementDao.update", async () => {
        const actual = await dao.update(new Advancement({
            id: 16,
            crafter: new Crafter({ id: 2 }),
            combinaison: new Combinaison({ id: 6 })
        }))

        console.log(actual)

        expect(actual.id).toBe(16)
        expect(actual.crafter?.id).toBe(2)
        expect(actual.combinaison?.id).toBe(6)
    })
    test("AdvancementDao.delete", async () => {
        const actual = await dao.delete(new Advancement({ id : 16 }))

        expect(actual.id).toBe(16)
        expect(actual.crafter?.id).toBe(2)
        expect(actual.combinaison?.id).toBe(6)
        expect(await dao.exists(new Advancement({ id : 16 }))).toBeFalsy()
    })
})
