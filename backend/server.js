import "dotenv/config";
import express from "express";
import Database from "./src/database/Database.js";
import Network from "./src/services/Network.js";
import errorHandler from "./src/middlewares/error.middleware.js";
import { createSessionMiddleware } from "./src/config/session.js";

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME;
const SERVER_PORT = process.env.SERVER_PORT;
const DB_NAME = process.env.DB_NAME;
const DB_ADMIN_EMAIL = process.env.DB_NAME;
const DB_ADMIN_NICKNAME = process.env.DB_ADMIN_NICKNAME;
const DB_ADMIN_PASSWORD = process.env.DB_ADMIN_PASSWORD;
const DB_ENCODING = process.env.DB_ENCODING;
const DB_RESET = process.env.DB_RESET === "true";

const app = express();
app.set("view engine", "ejs");
app.use(express.json());
app.use(createSessionMiddleware());

app.get("/network", (req, res) => {
	new Network()
		.getVisNetwork()
		.then((network) => {
			res.render("network", { payload: network });
		})
		.catch((err) => res.send(err));
});

app.use(errorHandler);

const db = new Database({
	name: DB_NAME,
	adminEmail: DB_ADMIN_EMAIL,
	adminNickname: DB_ADMIN_NICKNAME,
	adminPassword: DB_ADMIN_PASSWORD,
	encoding: DB_ENCODING,
});

db.init(DB_RESET).then(() => {
	app.listen(SERVER_PORT, SERVER_HOSTNAME, () => {
		console.log(`Server started at http://${SERVER_HOSTNAME}:${SERVER_PORT}/`);
	});
});
