import express from "express"
import { createResourceRouter } from "./resource.route.js"
import { createCombinaisonRouter } from "./combinaison.js"
import { createInventoryRouter } from "./inventory.route.js"
import { createNetworkRouter } from "./network.js"
import { createSwaggerRouter } from "./docs.js"
import { createAuthRouter } from "./auth.route.js"

/**
 * @param {import("sqlite3").Database} connection
 * @returns {import("express").Router}
 */
export function createRouter(connection) {
    return express.Router()
        .get("/", (_, res) => res.send({ ok: true }))
        .use("/resource", createResourceRouter(connection))
        .use("/auth", createAuthRouter(connection))
        .use("/combinaison", createCombinaisonRouter(connection))
        .use("/inventory", createInventoryRouter(connection))
        .use("/network", createNetworkRouter(connection))
        .use("/docs", ...createSwaggerRouter())
}
