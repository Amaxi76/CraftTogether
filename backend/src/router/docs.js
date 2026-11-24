import swaggerUi from "swagger-ui-express"
import swaggerJSDoc from "swagger-jsdoc"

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
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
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
