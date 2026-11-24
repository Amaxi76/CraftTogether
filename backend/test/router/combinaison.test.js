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
            .query({ resource1: 1, resource2: 2 })

        assert.equal(response.status, 200)
        assert.deepEqual(response.body, {
            id: 2,
            resource1: { id: 1, type: "basic", name: "Air", emoji: "🌬️", crafter: null },
            resource2: { id: 2, type: "basic", name: "Eau", emoji: "💧", crafter: null },
            result: { id: 6, type: "discovery", name: "Vague", emoji: "🌊", crafter: null },
            crafter: null,
            json: null
        })
    })
})