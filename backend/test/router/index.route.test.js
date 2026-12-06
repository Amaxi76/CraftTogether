import { describe, expect, test } from "vitest"
import request from "supertest"

describe("index", () => {
    test("GET /", async () => {
        const response = await request(global.app).get("/")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ ok: true });
    })
})