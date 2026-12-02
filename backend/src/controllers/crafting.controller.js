import createError from "http-errors"
import sqlite3 from "sqlite3"
import CraftingService from "../service/CraftingService.js"
import Controller from "./controller.js"
import {
    validateNewCombinaisonWithExistingResult,
    validateResourceId,
    validateResourceName,
    validateNewCombinaisonWithNewResult,
    validateExistingCombinaison,
    validateCrafterId
} from "../validators/crafting.validator.js"
import Combinaison from "../models/Combinaison.js"

class CraftingController extends Controller {

    constructor(connection) {
        super(connection)
        this.service = new CraftingService(connection)
        this.getResourceById = this.getResourceById.bind(this)
        this.getResourcesByName = this.getResourcesByName.bind(this)
        this.getCombinaison = this.getCombinaison.bind(this)
        this.addCombinaisonWithNewResult = this.addCombinaisonWithNewResult.bind(this)
        this.addCombinaisonWithExistingResult = this.addCombinaisonWithExistingResult.bind(this)
        this.getAdvancements = this.getAdvancements.bind(this)
    }

    async getResourceById(req, res, next) {
        let resource = validateResourceId(req.params.id)
        resource = await this.checkExistingResource(resource)
        res.send(await this.service.getResource(resource))
    }

    async getResourcesByName(req, res, next) {
        if (req.query.name === undefined) {
            return next(createError(400, "Un nom de ressource doit être fourni"))
        }
        const name = validateResourceName(req.query.name)
        res.send(await this.service.getResourcesByName(name))
    }

    async getCombinaison(req, res, next) {
        const data = validateExistingCombinaison(req.query)
        const combinaison = await this.checkExistingCombinaison(data)
        res.send(combinaison)
    }

    async checkExistingCombinaison(data) {
        const combinaison = await this.service.getCombinaison(data)

        if (combinaison === null) {
            throw createError(404, "Aucune combinaison trouvée")
        }
        return combinaison
    }

    async addCombinaisonWithNewResult(req, res, next) {
        let combinaison = validateNewCombinaisonWithNewResult(req.body)
        combinaison = await this.checkNewCombinaison(combinaison)
        combinaison = await this.checkCombinaisonWithNewResource(combinaison)
        combinaison = await this.service.addCombinaisonResult(combinaison)
        combinaison = await this.service.addCombinaison(combinaison)
        const advancement = await this.service.addAdvancement(combinaison)
        return res.send(advancement)
    }

    async checkNewCombinaison(combinaison) {
        if (await this.service.getCombinaison(combinaison) !== null) {
            throw createError(400, "Cette combinaison de ressource existe déjà")
        }
        return combinaison
    }

    async addCombinaisonWithExistingResult(req, res, next) {
        let combinaison = validateNewCombinaisonWithExistingResult(req.body)
        combinaison = await this.checkNewCombinaison(combinaison)
        combinaison = await this.checkCombinaisonWithExistingResource(combinaison)
        combinaison = await this.service.addCombinaison(combinaison)
        const advancement = await this.service.addAdvancement(combinaison)
        return res.send(advancement)
    }

    async checkCombinaisonWithNewResource(combinaison) {
        const resource1 = await this.checkExistingResource(combinaison.resource1)
        const resource2 = await this.checkExistingResource(combinaison.resource2)
        const result = await this.checkNewResource(combinaison.result)
        const crafter = await this.checkExistingCrafter(combinaison.crafter)

        this.checkDifferentCrafter(resource1, crafter)
        this.checkDifferentCrafter(resource2, crafter)

        return new Combinaison({ resource1, resource2, result, crafter })
    }

    async checkCombinaisonWithExistingResource(combinaison) {
        const resource1 = await this.checkExistingResource(combinaison.resource1)
        const resource2 = await this.checkExistingResource(combinaison.resource2)
        const result = await this.checkExistingResource(combinaison.result)
        const crafter = await this.checkExistingCrafter(combinaison.crafter)

        this.checkDifferentCrafter(resource1, crafter)
        this.checkDifferentCrafter(resource2, crafter)

        return new Combinaison({ resource1, resource2, result, crafter })
    }

    async checkExistingResource(resource) {
        const checkedResource = await this.service.getResource(resource)

        if (checkedResource === null) {
            throw createError(400, `La resource '${resource.id}' n'existe pas`)
        }
        return checkedResource
    }

    async checkNewResource(resource) {
        const checkedResource = await this.service.getResourceByName(resource)

        if (checkedResource !== null) {
            throw createError(400, `La resource '${checkedResource.name}' existe déjà`)
        }
        return resource.clone()
    }

    async checkExistingCrafter(crafter) {
        const checkedCrafter = await this.service.getCrafter(crafter)

        if (checkedCrafter === null) {
            throw createError(400, `Le crafter '${crafter.id}' n'existe pas`)
        }
        return checkedCrafter
    }

    checkDifferentCrafter(resource, crafter) {
        if (resource.crafter?.id === crafter.id) {
            throw createError(400, "La combinaison ne peut pas être façonnée par le même crafter qui a façonné les ingrédients")
        }
    }

    async getAdvancements(req, res, next) {
        const validatedCrafter = validateCrafterId(req.params.crafterId)
        const checkedCrafter = await this.checkExistingCrafter(validatedCrafter)
        res.send(await this.service.getAdvancements(checkedCrafter))
    }
}

export default CraftingController