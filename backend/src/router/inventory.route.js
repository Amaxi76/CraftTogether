import express from "express"
import CraftingController from "../controllers/crafting.controller.js"
import { createOptionalAuth } from "../middlewares/auth.middleware.js"

export function createInventoryRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    
    /**
     * @openapi
     * /inventory:
     *   get:
     *     tags: [Fabrication]
     *     summary: Renvoyer l'inventaire du crafter connecté, ou les ressources de base pour un visiteur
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
     *                  description: Les progressions du crafter
     *                  items:
     *                      $ref: '#/components/schemas/Advancement'
     */
    router.get("/", createOptionalAuth(connection), controller.getInventory)
    return router
}
