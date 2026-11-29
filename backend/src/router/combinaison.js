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
     *           - La combinaison existe déjà
     *           - La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients
     */
    router.post("/", async (req, res, next) => {
        const { crafterId, resource1Id, resource2Id, result, resultId } = req.body

        const combinaison = await service.getCombinaison(resource1Id, resource2Id)

        if (combinaison !== null) {
            return next(createError(400, "La combinaison existe déjà"))
        }

        const firstResource = await service.getResource(resource1Id)

        if (firstResource === null) {
            return next(createError(400, "La première ressource n'existe pas"))
        }

        const secondResource = await service.getResource(resource2Id)

        if (secondResource === null) {
            return next(createError(400, "La seconde ressource n'existe pas"))
        }

        const crafter = await service.getCrafter(crafterId)

        if (crafter === null) {
            return next(createError(400, "Le crafter n'existe pas"))
        }

        let resultingResource

        if (result === undefined) {
            resultingResource = await service.getResource(resultId)

            if (resultingResource === null) {
                return next(createError(400, "La ressource résultante n'existe pas"))
            }
        } else {
            resultingResource = await service.addResource(result, crafter)
        }

        if (firstResource.crafter?.id === crafterId || secondResource.crafter?.id === crafterId) {
            return next(createError(400, "La combinaison ne peut pas être façonné par le même crafter qui a façonné les ingrédients"))
        }

        await service.addCombinaison(crafterId, resource1Id, resource2Id, resultingResource)
        const advancement = await service.addAdvancement(crafterId, resultingResource)
        return res.send(advancement)
    })
    return router
}
