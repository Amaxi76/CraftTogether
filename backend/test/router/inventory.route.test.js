import { assert, describe, expect, test } from "vitest"
import { createApp } from "../../server.js"
import request from "supertest"

const app = createApp(global.connection)

describe("inventory", () => {
    test("GET /inventory/{crafterId}", async () => {
        const response = await request(app)
            .get("/inventory/2")

        expect(response.status).toBe(200)
        expect(response.body.basics.length).toBe(4)
        expect(response.body.advancements.length).toBe(5)
    })
    test("GET /inventory/{crafterId} - with invalid ID", async () => {
        const response = await request(app)
            .get("/inventory/morgan")

        expect(response.status).toBe(400)
    })
    test("GET /inventory/{crafterId} - with non-existing ID", async () => {
        const response = await request(app)
            .get("/inventory/200")

        expect(response.status).toBe(400)
    })
})