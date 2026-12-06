import { createApp } from "../../server.js"

global.app = createApp(global.connection, { logs: false })
