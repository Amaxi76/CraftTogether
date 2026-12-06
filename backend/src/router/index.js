import express from "express"
import { createResourceRouter } from "./resource.route.js"
import { createCombinaisonRouter } from "./combinaison.js"
import { createInventoryRouter } from "./inventory.route.js"
import { createNetworkRouter } from "./network.js"
import { createSwaggerRouter } from "./docs.js"

/**
 * @param {sqlite3.Databse} connection
 * @param {object} options
 * @param {boolean} options.logs
 */
export function createRouter(connection, options) {
    const logErrors = (err, req, res, next) => {
        printError(err.stack)
        next(err)
    }

    const clientErrorHandler = (err, req, res, next) => {
        if (req.xhr) {
            printError(err.stack)
            res.status(500).send({ error: "Erreur serveur" })
        } else {
            next(err)
        }
    }

    /**
     * 
     * @param {any} err 
     * @param {import("express").Request} req 
     * @param {import("express").Response} res 
     * @param {function} next 
     */
    const errorHandler = (err, req, res, next) => {
        printError(err.stack)
        res.status(err.status || 500).send({ error: "Erreur serveur" })
    }

    /**
     * @param {any} message
     */
    const printError = (message) => {
        if (options.logs) {
            console.error(`\x1b[31m${message}\x1b[0m`)
        }
    }
    return express.Router()
        .get("/", (req, res) => res.send({ ok: true }))
        .use("/resource", createResourceRouter(connection))
        .use("/combinaison", createCombinaisonRouter(connection))
        .use("/inventory", createInventoryRouter(connection))
        .use("/network", createNetworkRouter(connection))
        .use("/docs", ...createSwaggerRouter())
        .use(logErrors)
        .use(clientErrorHandler)
        .use(errorHandler)
}