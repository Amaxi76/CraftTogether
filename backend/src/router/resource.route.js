import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createResourceRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    
    /**
     * @openapi
     * /resource:
     *   get:
     *     summary: Rechercher les ressources correspondantes à un nom
     *     parameters:
     *       - in: query
     *         name: name
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: La ressource trouvée
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                  $ref: '#/components/schemas/Resource'
     *       400:
     *         description: Un nom de ressource foit être fourni
     */
    router.get("/", controller.getResourcesByName)

    /**
     * @openapi
     * /resource/{id}:
     *   get:
     *     summary: Rechercher une ressource par son id
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: La ressource trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Resource'
     *       404:
     *         description: Aucune resource trouvée
     */
    router.get("/:id", controller.getResourceById)
    return router
}
