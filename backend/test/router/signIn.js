import argon2 from "argon2"
import request from "supertest"
import CrafterRepository from "../../src/repositories/crafter.repository.js"

const PASSWORD = "motdepasse123"

/**
 * Connecte morgan (id 2), le crafter qui a déjà une progression dans les données de test.
 * @returns {Promise<import("supertest").Agent>} un client qui conserve la session
 */
export async function signInAsMorgan(app) {
    await new CrafterRepository(global.connection).updatePassword(2, await argon2.hash(PASSWORD))
    const agent = request.agent(app)
    await agent
        .post("/auth/signin")
        .send({ email: "morgan@crafttogether.fr", password: PASSWORD })
        .expect(200)
    return agent
}
