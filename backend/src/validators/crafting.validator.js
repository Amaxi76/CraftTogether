import createError from "http-errors"
import Combinaison from "../models/Combinaison.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

const EMOJI_REGEX = /^((?:(?:\p{Regional_Indicator}){2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u20E3)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)){1,3}$/u;
const ID_REGEX = /^\d+$/

/**
 * @param {object} query
 * @returns {Combinaison}
 */
const validateExistingCombinaison = (query) => {
    const resource1 = validateResourceId(query.resource1Id)
    const resource2 = validateResourceId(query.resource2Id)
    return new Combinaison({ resource1, resource2 })
}

/**
 * @param {object} body
 * @returns {Combinaison}
 */
const validateNewCombinaisonWithExistingResult = (body) => {
    const resource1 = validateResourceId(body.resource1Id)
    const resource2 = validateResourceId(body.resource2Id)
    const result = validateResourceId(body.resultId)
    const crafter = validateCrafterId(body.crafterId)
    return new Combinaison({ resource1, resource2, result, crafter })
}

/**
 * @param {object} body
 * @returns {Combinaison}
 */
const validateNewCombinaisonWithNewResult = (body) => {
    const resource1 = validateResourceId(body.resource1Id)
    const resource2 = validateResourceId(body.resource2Id)
    const result = validateNewResource(body.result)
    const crafter = validateCrafterId(body.crafterId)
    return new Combinaison({ resource1, resource2, result, crafter })
}

/**
 * @param {any} crafterId
 * @returns {Crafter}
 */
const validateCrafterId = (crafterId) => {
    return new Crafter({ id: validateId(crafterId) })
}

/**
 * @param {any} resourceId
 * @returns {number}
 */
const validateResourceId = (resourceId) => {
    return new Resource({ id: validateId(resourceId) })
}

/**
 * @param {any} id
 * @returns {number}
 */
const validateId = (id) => {
    if (ID_REGEX.test(id)) {
        return Number.parseInt(id)
    }
    if (!Number.isInteger(id) || id <= 0) {
        throw createError(400, `L'id '${id}' est invalide`)
    }
    return id
}

/**
 * @param {any} resource
 * @returns {Resource}
 */
const validateNewResource = (resource) => {
    if (typeof resource !== "object") {
        throw createError(400, "Une ressource doit être un objet")
    }
    return new Resource({
        name: validateResourceName(resource.name),
        emoji: validateResourceEmoji(resource.emoji),
    })
}

/**
 * @param {any} name
 * @returns {string}
 */
const validateResourceName = (name) => {
    if (typeof name !== "string") {
        throw createError(400, "Un nom de ressource doit être une chaîne de caractère")
    }
    const trimmedName = name.trim()

    if (trimmedName.length === 0) {
        throw createError(400, "Un nom de ressource ne peut pas être un chaîne vide")
    }
    if (trimmedName.length > 32) {
        throw createError(400, "Un nom de ressource ne doit pas dépasser 32 caractères")
    }
    return trimmedName
}

/**
 * @param {any} emoji
 * @returns {string}
 */
const validateResourceEmoji = (emoji) => {
    if (typeof emoji !== "string") {
        throw createError(400, "Un émoji doit être une chaîne de caractère")
    }
    const trimmedEmoji = emoji.trim()

    if (!EMOJI_REGEX.test(trimmedEmoji)) {
        throw createError(400, "Un émoji doit être une chaîne contenant uniquement des émojis")
    }
    return trimmedEmoji
}

export {
    validateNewCombinaisonWithExistingResult,
    validateCrafterId,
    validateResourceId,
    validateResourceName,
    validateNewCombinaisonWithNewResult,
    validateExistingCombinaison,
}