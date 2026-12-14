import { beforeAll, describe, expect, test } from "vitest"
import request from "supertest"
import { signInAsMorgan } from "./signIn.js"

describe("combinaison", () => {
    let morgan
    beforeAll(async () => {
        morgan = await signInAsMorgan(global.app)
    })

    test("GET /combinaison - visiteur", async () => {
        const response = await request(global.app)
            .get("/combinaison")
            .query({ resource1Id: 1, resource2Id: 2 })

        expect(response.status).toBe(200)
        expect(response.body.combinaison.result.id).toBe(6)
        expect(response.body.id).toBeFalsy()
        expect(response.body.crafter).toBeFalsy()
    })
    test.each(["new", "existing"])("POST /combinaison/%s - visiteur", async (path) => {
        const response = await request(global.app)
            .post(`/combinaison/${path}`)
            .send({ resource1Id: 1, resource2Id: 6, resultId: 3, result: { name: "Tsunami", emoji: "🌊" } })

        expect(response.status).toBe(401)
    })
    test("GET /combinaison", async () => {
        const response = await morgan
            .get("/combinaison")
            .query({ resource1Id: 1, resource2Id: 2 })

        expect(response.status).toBe(200)
        expect(response.body.id).toBe(2)
        expect(response.body.crafter?.id).toBe(2)
        expect(response.body.combinaison?.resource1?.id).toBe(1)
        expect(response.body.combinaison?.resource2?.id).toBe(2)
        expect(response.body.combinaison?.result?.id).toBe(6)
    })
    test("POST /combinaison/new - with nonexisting resource1", async () => {
        const response = await morgan
            .post("/combinaison/new")
            .send({
                resource1Id: 100,
                resource2Id: 6,
                result: { name: "Tsunami", emoji: "🌊" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new - with nonexisting resource2", async () => {
        const response = await morgan
            .post("/combinaison/new")
            .send({
                resource1Id: 1,
                resource2Id: 600,
                result: { name: "Tsunami", emoji: "🌊" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new - with existing result", async () => {
        const response = await morgan
            .post("/combinaison/new")
            .send({
                resource1Id: 1,
                resource2Id: 6,
                result: { name: "Air", emoji: "🌬️" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new", async () => {
        const response = await morgan
            .post("/combinaison/new")
            .send({
                resource1Id: 1,
                resource2Id: 6,
                result: { name: "Tsunami", emoji: "🌊" },
            })
        
        expect(response.status).toBe(200)
        expect(response.body.id).toBe(16)
        expect(response.body.crafter.id).toBe(2)
        expect(response.body.combinaison.id).toBe(11)
        expect(response.body.combinaison.resource1.id).toBe(1)
        expect(response.body.combinaison.resource2.id).toBe(6)
        expect(response.body.combinaison.result.id).toBe(15)
    })
    test("POST /combinaison/existing - with existing combinaison", async () => {
        const response = await morgan
            .post("/combinaison/existing")
            .send({ resource1Id: 1, resource2Id: 2, resultId: 2 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with nonexisting first resource", async () => {
        const response = await morgan
            .post("/combinaison/existing")
            .send({ resource1Id: 100, resource2Id: 9, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with nonexisting second resources", async () => {
        const response = await morgan
            .post("/combinaison/existing")
            .send({ resource1Id: 3, resource2Id: 200, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with same crafter", async () => {
        const response = await morgan
            .post("/combinaison/existing")
            .send({ resource1Id: 3, resource2Id: 15, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing", async () => {
        const response = await morgan
            .post("/combinaison/existing")
            .send({ resource1Id: 6, resource2Id: 7, resultId: 3 })
        
        expect(response.status).toBe(200)
        expect(response.body.id).toBe(17)
        expect(response.body.crafter.id).toBe(2)
        expect(response.body.combinaison.id).toBe(12)
        expect(response.body.combinaison.resource1.id).toBe(6)
        expect(response.body.combinaison.resource2.id).toBe(7)
        expect(response.body.combinaison.result.id).toBe(3)
        expect(response.body.combinaison.crafter.id).toBe(2)
    })
})