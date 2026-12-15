import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createResourceRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    
    /**
     * @openapi
     * /resource:
     *   get:
     *     tags: [Ressources]
     *     summary: Rechercher les ressources correspondantes à un nom
     *     parameters:
     *       - in: query
     *         name: name
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Les ressources trouvées
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                  $ref: '#/components/schemas/Resource'
     *       400:
     *         description: Un nom de ressource doit être fourni
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     */
    router.get("/", controller.getResourcesByName)

    /**
     * @openapi
     * /resource/{id}:
     *   get:
     *     tags: [Ressources]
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
     *       400:
     *         description: L'id est invalide ou la ressource n'existe pas
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     */
    router.get("/:id", controller.getResourceById)
    return router
}
