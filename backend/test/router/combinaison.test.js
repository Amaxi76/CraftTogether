import { describe, expect, test } from "vitest"
import request from "supertest"

describe("combinaison", () => {
    test("GET /combinaison/{crafterId}", async () => {
        const response = await request(app)
            .get("/combinaison/2")
            .query({ resource1Id: 1, resource2Id: 2 })

        expect(response.status).toBe(200)
        expect(response.body.id).toBe(2)
        expect(response.body.crafter?.id).toBe(2)
        expect(response.body.combinaison?.resource1?.id).toBe(1)
        expect(response.body.combinaison?.resource2?.id).toBe(2)
        expect(response.body.combinaison?.result?.id).toBe(6)
    })
    test("POST /combinaison/new - with nonexisting resource1", async () => {
        const response = await request(app)
            .post("/combinaison/new")
            .send({
                crafterId: 2,
                resource1Id: 100,
                resource2Id: 6,
                result: { name: "Tsunami", emoji: "🌊" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new - with nonexisting resource2", async () => {
        const response = await request(app)
            .post("/combinaison/new")
            .send({
                crafterId: 2,
                resource1Id: 1,
                resource2Id: 600,
                result: { name: "Tsunami", emoji: "🌊" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new - with existing result", async () => {
        const response = await request(app)
            .post("/combinaison/new")
            .send({
                crafterId: 2,
                resource1Id: 1,
                resource2Id: 6,
                result: { name: "Air", emoji: "🌬️" },
            })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/new", async () => {
        const response = await request(app)
            .post("/combinaison/new")
            .send({
                crafterId: 2,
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
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 2, resource1Id: 1, resource2Id: 2, resultId: 2 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with nonexisting first resource", async () => {
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 2, resource1Id: 100, resource2Id: 9, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with nonexisting second resources", async () => {
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 2, resource1Id: 3, resource2Id: 200, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with nonexisting crafter", async () => {
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 200, resource1Id: 3, resource2Id: 9, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing - with same crafter", async () => {
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 2, resource1Id: 3, resource2Id: 15, resultId: 10 })
        
        expect(response.status).toBe(400)
    })
    test("POST /combinaison/existing", async () => {
        const response = await request(app)
            .post("/combinaison/existing")
            .send({ crafterId: 2, resource1Id: 6, resource2Id: 7, resultId: 3 })
        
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