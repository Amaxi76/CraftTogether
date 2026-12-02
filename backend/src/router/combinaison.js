import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createCombinaisonRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    /**
     * @openapi
     * /combinaison:
     *   get:
     *     summary: Rechercher une combinaison de ressource
     *     parameters:
     *       - in: query
     *         name: resource1Id
     *         required: true
     *         schema: { type: integer }
     *       - in: query
     *         name: resource2Id
     *         required: true
     *         schema: { type: integer }
     *     responses:
     *       200:
     *         description: La combinaison trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Combinaison'
     *       404:
     *         description: Aucune combinaison pour ces ressources
     */
    router.get("/", controller.getCombinaison)

    /**
     * @openapi
     * /combinaison:
     *   post:
     *     summary: Ajouter une nouvelle combinaison de ressource
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               crafterId:
     *                 type: number
     *                 example: 2
     *               resource1Id:
     *                 type: number
     *                 example: 1
     *               resource2Id:
     *                 type: number
     *                 example: 1
     *               result:
     *                 $ref: '#/components/schemas/Resource'
     *               resultId:
     *                 type: number
     *                 example: 1
     *     responses:
     *       200:
     *         description: La combinaison trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Combinaison'
     *       400:
     *         description: |
     *           - Au moins une des ressources n'existe pas
     *           - Le crafter n'existe pas
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     */
    router.post("/", controller.addCombinaison)
    return router
}
