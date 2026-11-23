import "dotenv/config"
import express from "express"
import Database from "./src/database/Database.js"
import Network from "./src/service/Network.js"

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME
const SERVER_PORT = process.env.SERVER_PORT
const DB_NAME = process.env.DB_NAME
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD
const DB_ENCODING = process.env.DB_ENCODING
const DB_RESET = process.env.DB_RESET === "true"

const app = express()
app.set("view engine", "ejs")

const db = new Database({
    name: DB_NAME,
    adminNickname: DB_ADMIN_NICKNAME,
    adminPassword: DB_ADMIN_PASSWORD,
    encoding: DB_ENCODING,
})

app.get("/network", (req, res) => {
    const connection = db.getConnection()
    
    new Network(connection).getVisNetwork().then((payload) => {
        res.render("network", { payload })
    }).catch((err) => {console.log(err); res.send(err)})
})

db.init(DB_RESET).then((connection) => {
    app.listen(SERVER_PORT, SERVER_HOSTNAME, (err) => {
        console.log(`Server started at http://${SERVER_HOSTNAME}:${SERVER_PORT}/`)
    })
})
