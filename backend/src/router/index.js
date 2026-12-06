import express, { Router } from "express"
import { createResourceRouter } from "./resource.route.js"
import { createCombinaisonRouter } from "./combinaison.js"
import { createInventoryRouter } from "./inventory.route.js"
import { createNetworkRouter } from "./network.js"
import { createSwaggerRouter } from "./docs.js"
import { logger } from "../logger.js"

/**
 * @param {import("sqlite3").Database} connection
 * @returns {Router}
 */
export function createRouter(connection) {
    return express.Router()
        .get("/", (_, res) => res.send({ ok: true }))
        .use("/resource", createResourceRouter(connection))
        .use("/combinaison", createCombinaisonRouter(connection))
        .use("/inventory", createInventoryRouter(connection))
        .use("/network", createNetworkRouter(connection))
        .use("/docs", ...createSwaggerRouter())
        .use(errorHandler)
}

/**
 * @param {any} err
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */
const errorHandler = (err, req, res, next) => {
    const status = validateStatus(err.status)

    if (status >= 500) {
        logger.error({ err }, "Erreur serveur")
        return res.status(status).json({ message: "Erreur serveur" })
    }

    logger.warn(err.message)
    res.status(status).json({ message: err.message });
}

/**
 * @param {any} status
 * @returns {number}
 */
const validateStatus = (status) => {
    if (Number.isInteger(status) && status >= 400 && status < 600) {
        return status
    }
    return 500
}