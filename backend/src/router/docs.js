import swaggerUi from "swagger-ui-express"
import swaggerJSDoc from "swagger-jsdoc"
import { SESSION_COOKIE_NAME } from "../config/session.js"

const SERVER_HOSTNAME = process.env.SERVER_HOSTNAME
const SERVER_PORT = process.env.SERVER_PORT

export const spec = {
        openapi: "3.0.0",
        info: {
            title: "Craft Together API",
            version: "1.0.0",
            description: "Documentation de l'API Craft Together",
        },
        servers: [{ url: `http://${SERVER_HOSTNAME}:${SERVER_PORT}` }],
        security: [], // routes publiques par défaut
        components: {
            securitySchemes: {
                sessionCookie: {
                    type: "apiKey",
                    in: "cookie",
                    name: SESSION_COOKIE_NAME,
                    description: "Cookie de session déposé par `POST /auth/signin`",
                },
            },
            schemas: {
                Error: {
                    type: "object",
                    description: "Format de toutes les erreurs de l'API",
                    required: ["error"],
                    properties: {
                        error: { type: "string", example: "Données invalides." },
                        detail: {
                            type: "object",
                            description: "Message d'erreur de chaque champ invalide",
                            additionalProperties: { type: "string" },
                            example: { email: "Adresse email invalide." },
                        },
                    },
                },
                Message: {
                    type: "object",
                    properties: { message: { type: "string", example: "Déconnecté." } },
                },
            },
        },
}

export const swaggerSpec = swaggerJSDoc({
    definition: spec,
    apis: ["./src/router/*.js", "./src/models/*.js"],
})

export function createSwaggerRouter() {
    return [swaggerUi.serve, swaggerUi.setup(swaggerSpec)]
}
