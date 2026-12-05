import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createInventoryRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    
    /**
     * @openapi
     * /inventory/{crafterId}:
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
     *         description: Les ressources de base et les progressions du crafter
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 basics:
     *                  type: array
     *                  description: Les ressources de bases
     *                  items:
     *                      $ref: '#/components/schemas/Resource'
     *                 advancements:
     *                  type: array
     *                  description: Les progrssions du crafter
     *                  items:
     *                      $ref: '#/components/schemas/Advancement'
     *       400:
     *         description: ID de crafter invalide
     */
    router.get("/:crafterId", controller.getInventory)
    return router
}
