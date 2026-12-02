import Combinaison from "../models/Combinaison.js"
import Crafter from "../models/Crafter.js"
import Resource from "../models/Resource.js"

const EMOJI_REGEX = /^\p{Emoji}+$/u
const ID_REGEX = /^\d+$/

/**
 * @param {object} query
 * @returns {Combinaison | null}
 */
const validateExistingCombinaison = (query) => {
    const resource1 = validateResourceId(query.resource1Id)
    const resource2 = validateResourceId(query.resource2Id)

    if (someVoid([resource1, resource2])) {
        return null
    }
    return new Combinaison({ resource1, resource2 })
}

/**
 * @param {object} body
 * @returns {Combinaison | null}
 */
const validateNewCombinaison = (body) => {
    const resource1 = validateResourceId(body.resource1Id)
    const resource2 = validateResourceId(body.resource2Id)
    const newResult = validateNewResource(body.result)
    const existingResult = validateResourceId(body.resultId)
    const crafter = validateCrafterId(body.crafterId)

    if (someVoid([crafter, resource1, resource2]) && allVoid([newResult, existingResult])) {
        return null
    }
    const result = newResult || existingResult
    return new Combinaison({ resource1, resource2, result, crafter })
}

/**
 * @param {any} crafterId
 * @returns {Crafter | null}
 */
const validateCrafterId = (crafterId) => {
    const id = validateId(crafterId)

    if (id === null) {
        return null
    }
    return new Crafter({ id })
}

/**
 * @param {any} resourceId
 * @returns {number | null}
 */
const validateResourceId = (resourceId) => {
    const id = validateId(resourceId)

    if (id === null) {
        return null
    }
    return new Resource({ id })
}

/**
 * @param {any} id
 * @returns {number | null}
 */
const validateId = (id) => {
    if (ID_REGEX.test(id)) {
        return Number.parseInt(id)
    }
    if (!Number.isInteger(id) || id <= 0) {
        return null
    }
    return id
}

/**
 * @param {any} resource
 * @returns {Resource | null}
 */
const validateNewResource = (resource) => {
    if (typeof resource !== "object") {
        return null
    }
    const name = validateResourceName(resource.name)
    const emoji = validateResourceEmoji(resource.emoji)

    if (name === null || emoji === null) {
        return null
    }
    return new Resource({ name, emoji })
}

/**
 * @param {any} emoji
 * @returns {string | null}
 */
const validateResourceEmoji = (emoji) => {
    if (typeof emoji !== "string") {
        return null
    }
    const trimmedEmoji = emoji.trim()

    if (!EMOJI_REGEX.test(trimmedEmoji)) {
        return null
    }
    return trimmedEmoji
}

/**
 * @param {any} name
 * @returns {string | null}
 */
const validateResourceName = (name) => {
    if (typeof name !== "string") {
        return null
    }
    const trimmedName = name.trim()

    if (trimmedName.length === 0) {
        return null
    }
    return trimmedName
}

/**
 * @param {any[]} args
 * @returns {boolean}
 */
const someVoid = (args) => {
    return args.some((arg) => !arg)
}

/**
 * @param {any[]} args
 * @returns {boolean}
 */
const allVoid = (args) => {
    return args.every((arg) => !arg)
}

export { validateNewCombinaison, validateExistingCombinaison }