import createError from "http-errors"
import CraftingService from "../service/CraftingService.js"
import Controller from "./controller.js"
import { validateNewCombinaison, validateExistingCombinaison } from "../validators/crafting.validator.js"

class CraftingController extends Controller {

    constructor(connection) {
        super(connection)
        this.service = new CraftingService(connection)
        this.getCombinaison = this.getCombinaison.bind(this)
        this.addCombinaison = this.addCombinaison.bind(this)
    }

    async getCombinaison(req, res, next) {
        const data = validateExistingCombinaison(req.query)

        if (data === null) {
            return next(createError(400, "Combinaison invalide"))
        }

        const combinaison = await this.service.getCombinaison(data)

        if (combinaison === null) {
            return next(createError(404, "Aucune combinaison trouvée"))
        }
        res.send(combinaison)
    }

    async addCombinaison(req, res, next) {
        let combinaison = validateNewCombinaison(req.body)

        if (combinaison === null) {
            return next(createError(400, "Combinaison invalide"))
        }
        
        if (await this.service.getCombinaison(combinaison) !== null) {
            return next(createError(400, "La combinaison existe déjà"))
        }

        const firstResource = await this.service.getResource(combinaison.resource1.id)

        if (firstResource === null) {
            return next(createError(400, "La première ressource n'existe pas"))
        }

        const secondResource = await this.service.getResource(combinaison.resource2.id)

        if (secondResource === null) {
            return next(createError(400, "La seconde ressource n'existe pas"))
        }

        const crafter = await this.service.getCrafter(combinaison.crafter.id)

        if (crafter === null) {
            return next(createError(400, "Le crafter n'existe pas"))
        }

        let resultingResource

        if (combinaison.result.id === undefined) {
            resultingResource = await this.service.addResource(combinaison.result, crafter)
        } else {
            resultingResource = await this.service.getResource(combinaison.result.id)

            if (resultingResource === null) {
                return next(createError(400, "La ressource résultante n'existe pas"))
            }
        }

        if (firstResource.crafter?.id === crafter.id || secondResource.crafter?.id === crafter.id) {
            return next(createError(400, "La combinaison ne peut pas être façonnée par le même crafter qui a façonné les ingrédients"))
        }

        await this.service.addCombinaison(crafter.id, firstResource.id, secondResource.id, resultingResource)
        const advancement = await this.service.addAdvancement(crafter.id, resultingResource)
        return res.send(advancement)
    }
}

export default CraftingController