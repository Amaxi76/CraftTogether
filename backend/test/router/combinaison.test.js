import { assert, describe, expect, test } from "vitest"
import { createApp } from "../../server.js"
import request from "supertest"

const app = createApp(global.connection)

describe("combinaison", () => {
    test("GET /", async () => {
        const response = await request(app).get("/")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ ok: true });
    })
    test("GET /combinaison", async () => {
        const response = await request(app)
            .get("/combinaison")
            .query({ resource1Id: 1, resource2Id: 2 })

        assert.equal(response.status, 200)
        assert.deepEqual(response.body, {
            id: 2,
            resource1: { id: 1, type: "basic", name: "Air", emoji: "🌬️" },
            resource2: { id: 2, type: "basic", name: "Eau", emoji: "💧" },
            result: { id: 6, type: "discovery", name: "Vague", emoji: "🌊" },
            crafter: null,
            json: null
        })
    })
    test("POST /combinaison", async () => {
        const response = await request(app)
            .post("/combinaison")
            .send({
                crafterId: 2,
                resource1Id: 1,
                resource2Id: 6,
                result: {
                    name: "Tsunami",
                    emoji: "🌊",
                },
            })

        assert.equal(response.status, 200)
        assert.equal(response.body.id, 16)
        assert.deepEqual(response.body.crafter, {
            id: 2,
            role: "user",
            nickname: "morgan",
        })
        assert.deepEqual(response.body.resource, {
            id: 15,
            type: "custom",
            name: "Tsunami",
            emoji: "🌊",
        })
    })
    test("POST /combinaison - with existing combinaison", async () => {
        const response = await request(app)
            .post("/combinaison")
            .send({ crafterId: 2, resource1Id: 1, resource2Id: 2, resultId: 2 })
        
        assert.equal(response.status, 400)
    })
    test("POST /combinaison - with inexisting first resource", async () => {
        const response = await request(app)
            .post("/combinaison")
            .send({ crafterId: 2, resource1Id: 100, resource2Id: 9, resultId: 10 })
        
        assert.equal(response.status, 400)
    })
    test("POST /combinaison - with inexisting second resources", async () => {
        const response = await request(app)
            .post("/combinaison")
            .send({ crafterId: 2, resource1Id: 3, resource2Id: 200, resultId: 10 })
        
        assert.equal(response.status, 400)
    })
    test("POST /combinaison - with inexisting crafter", async () => {
        const response = await request(app)
            .post("/combinaison")
            .send({ crafterId: 200, resource1Id: 3, resource2Id: 9, resultId: 10 })
        
        assert.equal(response.status, 400)
    })
    test("POST /combinaison - with same crafter", async () => {
        await request(app)
            .post("/combinaison")
            .send({ crafterId: 2, resource1Id: 3, resource2Id: 9, resultId: 10 })
            
        const response = await request(app)
            .post("/combinaison")
            .send({ crafterId: 2, resource1Id: 3, resource2Id: 15, resultId: 10 })
        
        assert.equal(response.status, 400)
    })
})