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
     *     tags: [Fabrication]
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
     *       400:
     *         description: Un id est invalide
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *       404:
     *         description: Aucune combinaison pour ces ressources
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     */
    router.get("/", createOptionalAuth(connection), controller.tryCombinaison)

    /**
     * @openapi
     * /combinaison/new:
     *   post:
     *     tags: [Fabrication]
     *     summary: Ajouter une nouvelle combinaison de ressource avec une nouvelle ressource
     *     security:
     *       - sessionCookie: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [resource1Id, resource2Id, result]
     *             properties:
     *               resource1Id:
     *                 type: integer
     *                 example: 1
     *               resource2Id:
     *                 type: integer
     *                 example: 2
     *               result:
     *                 type: object
     *                 required: [name, emoji]
     *                 properties:
     *                   name:
     *                     type: string
     *                     example: "Boue"
     *                   emoji:
     *                     type: string
     *                     description: De 1 à 3 emojis
     *                     example: "🟤"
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
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *       401:
     *         description: Il faut être connecté
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     */
    router.post("/new", requireAuth, controller.addCombinaisonWithNewResult)

    /**
     * @openapi
     * /combinaison/existing:
     *   post:
     *     tags: [Fabrication]
     *     summary: Ajouter une nouvelle combinaison de ressource avec une ressource existante
     *     security:
     *       - sessionCookie: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [resource1Id, resource2Id, resultId]
     *             properties:
     *               resource1Id:
     *                 type: integer
     *                 example: 1
     *               resource2Id:
     *                 type: integer
     *                 example: 2
     *               resultId:
     *                 type: integer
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
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *       401:
     *         description: Il faut être connecté
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     */
    router.post("/existing", requireAuth, controller.addCombinaisonWithExistingResult)
    return router
}
