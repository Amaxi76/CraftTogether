import express from "express"
import Network from "../service/Network.js"

export function createNetworkRouter(connection) {
    return express.Router()
        .get("/", (req, res) => {
            new Network(connection).getVisNetwork().then((payload) => {
                res.render("network", { payload })
            }).catch((err) => res.send(err))
        })
}
