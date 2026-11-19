import "dotenv/config"
import express from "express"
import Database from "./src/database/Database.js"

const HOSTNAME = process.env.SERVER_HOSTNAME
const PORT = process.env.SERVER_PORT

const app = express()

app.use("/", (req, res) => {
    res.send("hello")
})

Database.init().then((db) => {
    app.listen(PORT, HOSTNAME, (err) => {
        console.log(`Server started at http://${HOSTNAME}:${PORT}`)
    })
})
