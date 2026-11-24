import express from "express"
import CraftingService from "../service/CraftingService.js"
import createError from "http-errors"

export function createCombinaisonRouter(connection) {
    const service = new CraftingService(connection)

    const router = express.Router()
    /**
     * @openapi
     * /combinaison:
     *   get:
     *     summary: Recherche une combinaison de ressources
     *     parameters:
     *       - in: query
     *         name: resource1
     *         required: true
     *         schema: { type: integer }
     *       - in: query
     *         name: resource2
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
    router.get("/", (req, res, next) => {
        const { resource1, resource2 } = req.query

        service.getCombinaison(resource1, resource2)
            .then((data) => {
                if (!data) {
                    return next(createError(404, "Aucune combinaison trouvée"))
                }
                res.send(data)
            })
            .catch((err) => next(createError(500, "Erreur serveur")))
    })

    /**
     * @openapi
     * /combinaison:
     *   post:
     *     summary: Ajoute une nouvelle combinaison de ressource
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
     *         description: La combinaison trouvée
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Combinaison'
     *       400:
     *         description: |
     *           - Au moins une des ressources n'existe pas
     *           - Le crafter n'existe pas
     *       403:
     *         description: |
     *           - La combinaison existe déjà
     *           - Les ingrédients de la combinaison ne peuvent pas être façonnés par le même crafter que la ressource résultante
     */
    router.post("/", async (req, res, next) => {
        const { crafterId, resource1Id, resource2Id, result } = req.body

        const combinaison = await service.getCombinaison(resource1Id, resource2Id)

        if (combinaison !== null) {
            return next(createError(403, "La combinaison existe déjà"))
        }
        const resource1 = await service.getResource(resource1Id)
        const resource2 = await service.getResource(resource2Id)

        if (resource1 === null || resource2 === null) {
            return next(createError(400, "Au moins une des ressources n'existe pas"))
        }

        const crafter = await service.getCrafter(crafterId)

        if (crafter === null) {
            return next(createError(400, "Le crafter n'existe pas"))
        }
        if (resource1.crafter?.id === crafterId || resource2.crafter?.id === crafterId) {
            return next(createError(403, "Les ingrédients de la combinaison ne peuvent pas être façonnés par le même crafter que la ressource résultante"))
        }
        const resource = await service.addResource(result)
        await service.addCombinaison(crafterId, resource1Id, resource2Id, resource)
        const advancement = await service.addAdvancement(crafterId, resource)
        return res.send(advancement)
    })
    return router
}
