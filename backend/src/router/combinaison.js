import express from "express"
import CraftingController from "../controllers/crafting.controller.js"
import createRequireAuth, { createOptionalAuth } from "../middlewares/auth.middleware.js"

export function createCombinaisonRouter(connection) {
    const controller = new CraftingController(connection)
    const router = express.Router()
    const requireAuth = createRequireAuth(connection)

    /**
     * @openapi
     * /combinaison:
     *   get:
     *     summary: Essaie une combinaison de ressource
     *     parameters:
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
    router.get("/", createOptionalAuth(connection), controller.tryCombinaison)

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
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     *       401:
     *         description: Il faut être connecté
     */
    router.post("/new", requireAuth, controller.addCombinaisonWithNewResult)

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
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     *       401:
     *         description: Il faut être connecté
     */
    router.post("/existing", requireAuth, controller.addCombinaisonWithExistingResult)
    return router
}
