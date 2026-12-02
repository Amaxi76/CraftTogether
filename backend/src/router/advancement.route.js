import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createAdvancementRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    
    /**
     * @openapi
     * /advancement/{crafterId}:
     *   get:
     *     summary: Rechercher l'inventaire d'un crafter
     *     parameters:
     *       - in: path
     *         name: crafterId
     *         required: true
     *         schema:
     *           type: number
     *     responses:
     *       200:
     *         description: L'ensemble des ressources trouvées du crafter
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                  $ref: '#/components/schemas/Resource'
     *       400:
     *         description: ID de crafter invalide
     */
    router.get("/:crafterId", controller.getAdvancements)
    return router
}
