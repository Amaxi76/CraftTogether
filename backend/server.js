import "dotenv/config"
import express from "express"
import Database from "./src/database/Database.js"
import Network from "./src/service/Network.js"

const HOSTNAME = process.env.SERVER_HOSTNAME
const PORT = process.env.SERVER_PORT

const app = express()
app.set("view engine", "ejs")

app.get("/network", (req, res) => {
    new Network().getVisNetwork().then((network) => {
        res.render("network", { payload: network })
    }).catch((err) => res.send(err))
})

Database.init().then((db) => {
    app.listen(PORT, HOSTNAME, (err) => {
        console.log(`Server started at http://${HOSTNAME}:${PORT}/`)
    })
})
