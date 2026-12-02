import { assert, describe, expect, test } from "vitest"
import { createApp } from "../../server.js"
import request from "supertest"

const app = createApp(global.connection)

describe("advancement", () => {
    test("GET /advancement/{crafterId}", async () => {
        const response = await request(app)
            .get("/advancement/2")

        assert.equal(response.status, 200)
        assert.equal(response.body.length, 5)
    })
    test("GET /advancement/{crafterId} - with invalid ID", async () => {
        const response = await request(app)
            .get("/advancement/morgan")

        assert.equal(response.status, 400)
    })
    test("GET /advancement/{crafterId} - with non-existing ID", async () => {
        const response = await request(app)
            .get("/advancement/200")

        assert.equal(response.status, 400)
    })
})