import { assert, describe, expect, test } from "vitest"
import { createApp } from "../../server.js"
import request from "supertest"

describe("resource", () => {
    test("GET /resource?name=va", async () => {
        const response = await request(global.app)
            .get("/resource")
            .query({ name: "va" })

        assert.equal(response.status, 200)
        assert.deepEqual(response.body, [
            { id: 6, type: "discovery", name: "Vague", emoji: "🌊", crafter: null, weight: null, effect: null },
            { id: 10, type: "discovery", name: "Vapeur", emoji: "💨", crafter: null, weight: null, effect: null },
        ])
    })
    test("GET /resource/{id}", async () => {
        const response = await request(global.app)
            .get("/resource/1")

        assert.equal(response.status, 200)
        assert.deepEqual(response.body, {
            id: 1,
            type: "basic",
            name: "Air",
            emoji: "🌬️",
            crafter: null,
            weight: null,
            effect: null,
        })
    })
    test("GET /resource/{id} - with invalid ID", async () => {
        const response = await request(global.app)
            .get("/resource/Air")

        assert.equal(response.status, 400)
    })
    test("GET /resource/{id} - with non-existing ID", async () => {
        const response = await request(global.app)
            .get("/resource/100")

        assert.equal(response.status, 400)
    })
})