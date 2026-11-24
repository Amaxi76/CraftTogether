import "dotenv/config"
import { swaggerSpec } from "../src/router/docs.js";
import { writeFile } from "fs/promises"

await writeFile("openapi.json", JSON.stringify(swaggerSpec, null, 2))
