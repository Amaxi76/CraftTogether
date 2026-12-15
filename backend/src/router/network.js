import express from "express"
import Network from "../service/Network.js"

export function createNetworkRouter(connection) {
    /**
     * @openapi
     * /network:
     *   get:
     *     tags: [Ressources]
     *     summary: Afficher le graphe des ressources et de leurs combinaisons
     *     responses:
     *       200:
     *         description: Une page HTML
     *         content:
     *           text/html:
     *             schema:
     *               type: string
     */
    return express.Router()
        .get("/", (req, res) => {
            new Network(connection).getVisNetwork().then((payload) => {
                res.render("network", { payload })
            }).catch((err) => res.send(err))
        })
}
