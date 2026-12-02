import { assert, describe, expect, test } from "vitest"
import { createApp } from "../../server.js"
import request from "supertest"

const app = createApp(global.connection)

describe("index", () => {
    test("GET /", async () => {
        const response = await request(app).get("/")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ ok: true });
    })
})