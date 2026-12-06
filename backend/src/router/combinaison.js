import express from "express"
import CraftingController from "../controllers/crafting.controller.js"

export function createCombinaisonRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    /**
     * @openapi
     * /combinaison/{crafterId}:
     *   get:
     *     summary: Essaie une combinaison de ressource
     *     parameters:
     *       - in: path
     *         name: crafterId
     *         required: true
     *         schema:
     *           type: integer
     *       - in: query
     *         name: resource1Id
     *         required: true
     *         schema:
     *           type: integer
     *       - in: query
     *         name: resource2Id
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: La progression trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Advancement'
     *       404:
     *         description: Aucune combinaison pour ces ressources
     */
    router.get("/:crafterId", controller.tryCombinaison)

    /**
     * @openapi
     * /combinaison/new:
     *   post:
     *     summary: Ajouter une nouvelle combinaison de ressource avec une nouvelle ressource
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
     *     responses:
     *       200:
     *         description: La progression trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Advancement'
     *       400:
     *         description: |
     *           - Au moins une des ressources n'existe pas
     *           - Le crafter n'existe pas
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     */
    router.post("/new", controller.addCombinaisonWithNewResult)

    /**
     * @openapi
     * /combinaison/existing:
     *   post:
     *     summary: Ajouter une nouvelle combinaison de ressource avec une ressource existante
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
     *               resultId:
     *                 type: number
     *                 example: 1
     *     responses:
     *       200:
     *         description: La progression trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Advancement'
     *       400:
     *         description: |
     *           - Au moins une des ressources n'existe pas
     *           - Le crafter n'existe pas
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     */
    router.post("/existing", controller.addCombinaisonWithExistingResult)
    return router
}
