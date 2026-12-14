import { describe, expect, test } from "vitest"
import request from "supertest"
import { signInAsMorgan } from "./signIn.js"

describe("inventory", () => {
    test("GET /inventory - visiteur", async () => {
        const response = await request(global.app).get("/inventory")

        expect(response.status).toBe(200)
        expect(response.body.basics.length).toBe(4)
        expect(response.body.advancements).toEqual([])
    })
    test("GET /inventory - connecté", async () => {
        const morgan = await signInAsMorgan(global.app)
        const response = await morgan.get("/inventory")

        expect(response.status).toBe(200)
        expect(response.body.basics.length).toBe(4)
        expect(response.body.advancements.length).toBe(5)
    })
})
