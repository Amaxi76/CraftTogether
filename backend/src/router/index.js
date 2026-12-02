import express from "express"
import { createResourceRouter } from "./resource.route.js"
import { createCombinaisonRouter } from "./combinaison.js"
import { createAdvancementRouter } from "./advancement.route.js"
import { createNetworkRouter } from "./network.js"
import { createSwaggerRouter } from "./docs.js"

export function createRouter(connection) {
    return express.Router()
        .get("/", (req, res) => res.send({ ok: true }))
        .use("/resource", createResourceRouter(connection))
        .use("/combinaison", createCombinaisonRouter(connection))
        .use("/advancement", createAdvancementRouter(connection))
        .use("/network", createNetworkRouter(connection))
        .use("/docs", ...createSwaggerRouter())
        .use(logErrors)
        .use(clientErrorHandler)
        .use(errorHandler)
}

function logErrors(err, req, res, next) {
    console.error(`\x1b[31m${err.stack}\x1b[0m`)
    next(err)
}

function clientErrorHandler(err, req, res, next) {
    if (req.xhr) {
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
function errorHandler(err, req, res, next) {
    res.status(err.status || 500).send(err)
}
