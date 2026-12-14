import { assert, expect, test, describe } from "vitest"
import CrafterRepository from "../../src/repositories/crafter.repository.js"
import Crafter from "../../src/models/Crafter.js"

const dao = new CrafterRepository(global.connection)

describe("CrafterRepository", () => {
    describe("lecture", () => {
        test("CrafterRepository.count", async () => {
            assert.equal(await dao.count(), 4)
        })

        test("CrafterRepository.exists", async () => {
            assert.isTrue(await dao.exists(new Crafter({ id: 2 })))
            assert.isFalse(await dao.exists(new Crafter({ id: 100 })))
            assert.isFalse(await dao.exists(new Crafter({ email: "x@x.fr", nickname: "x" })))
        })

        test("CrafterRepository.findById", async () => {
            const expected = new Crafter({ id: 2, role: "user", nickname: "morgan" })
            const actual = await dao.findById(2)

            assert.isNotNull(actual)
            assert.isTrue(actual.equals(expected))
            assert.isString(actual.email)
            assert.isNull(await dao.findById(100))
        })

        test("CrafterRepository.findById ne renvoie jamais le hash du mot de passe", async () => {
            const actual = await dao.findById(2)
            assert.isNull(actual.passwordHash)
        })

        test("CrafterRepository.findByIdWithPassword", async () => {
            const actual = await dao.findByIdWithPassword(2)
            assert.isString(actual.passwordHash)
            assert.isNull(await dao.findByIdWithPassword(100))
        })

        test("CrafterRepository.findAll", async () => {
            const actual = (await dao.findAll()).sort((a, b) => a.id - b.id)
            const expected = [
                new Crafter({ id: 1, role: "admin", nickname: "admin" }),
                new Crafter({ id: 2, role: "user", nickname: "morgan" }),
                new Crafter({ id: 3, role: "user", nickname: "max" }),
                new Crafter({ id: 4, role: "user", nickname: "tom" }),
            ]

            assert.equal(actual.length, expected.length)
            for (let i = 0; i < actual.length; i++) {
                assert.isTrue(actual[i].equals(expected[i]))
                assert.isNull(actual[i].passwordHash)
            }
        })

        test("CrafterRepository.findByEmail inconnu", async () => {
            assert.isNull(await dao.findByEmail("inconnu@test.fr"))
        })
    })

    describe("écriture", () => {
        let insertedId

        test("CrafterRepository.insert", async () => {
            const actual = await dao.insert(
                new Crafter({
                    email: "ismael@test.fr",
                    nickname: "ismael",
                    passwordHash: "hash-ismael",
                }),
            )

            assert.isNotNull(actual)
            assert.isNumber(actual.id)
            insertedId = actual.id

            const expected = new Crafter({
                id: insertedId,
                email: "ismael@test.fr",
                role: "user",
                nickname: "ismael",
            })
            assert.isTrue(actual.equals(expected))
            assert.equal(actual.email, "ismael@test.fr")
            assert.isNull(actual.passwordHash)
            assert.isTrue(await dao.exists(actual))
            assert.equal(await dao.count(), 5)
        })

        test("CrafterRepository.insert avec un email déjà utilisé", async () => {
            await expect(
                dao.insert(new Crafter({ email: "ismael@test.fr", nickname: "doublon" })),
            ).rejects.toMatchObject({ code: "SQLITE_CONSTRAINT" })
        })

        test("CrafterRepository.findByEmail", async () => {
            const actual = await dao.findByEmail("ismael@test.fr")

            assert.isNotNull(actual)
            assert.equal(actual.id, insertedId)
            assert.equal(actual.passwordHash, "hash-ismael")
        })

        test("CrafterRepository.update", async () => {
            const actual = await dao.update(
                new Crafter({
                    id: insertedId,
                    email: "ismael@test.fr",
                    role: "user",
                    nickname: "ismaël",
                }),
            )
            const expected = new Crafter({ id: insertedId, role: "user", nickname: "ismaël" })

            assert.isTrue(actual.equals(expected))
            assert.equal((await dao.findById(insertedId)).nickname, "ismaël")
        })

        test("CrafterRepository.updatePassword", async () => {
            const actual = await dao.updatePassword(insertedId, "nouveau-hash")

            assert.equal(actual.id, insertedId)
            assert.isNull(actual.passwordHash)
            assert.equal(actual.sessionVersion, 1)
            assert.equal((await dao.findByIdWithPassword(insertedId)).passwordHash, "nouveau-hash")
        })

        test("CrafterRepository.delete", async () => {
            const actual = await dao.delete(new Crafter({ id: insertedId }))
            const expected = new Crafter({ id: insertedId, role: "user", nickname: "ismaël" })

            assert.isTrue(actual.equals(expected))
            assert.isFalse(await dao.exists(new Crafter({ id: insertedId })))
            assert.equal(await dao.count(), 4)
        })

        test("CrafterRepository.delete d'un crafter inexistant ou sans id", async () => {
            assert.isNull(await dao.delete(new Crafter({ id: insertedId })))
            assert.isNull(await dao.delete(new Crafter({ email: "x@x.fr", nickname: "x" })))
        })
    })
})