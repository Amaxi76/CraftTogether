import express from "express"
import CraftingService from "../service/CraftingService.js"
import createError from "http-errors"

export function createCombinaisonRouter(connection) {
    const service = new CraftingService(connection)

    return express.Router()
        .get("/", async (req, res, next) => {
            const { resource1, resource2 } = req.query
            const data = await service.getCombinaison(resource1, resource2)

            if (!data) {
                return next(createError(404, "Aucune combinaison trouvée"))
            }
            return res.send(data)
        })
        .post("/", async (req, res, next) => {
            const { crafterId, resource1Id, resource2Id, result } = req.body
            await service.addCombinaison(resource1Id, resource2Id, result)
            await service.addAdvancement(crafterId, result)
        })
}
