// @ts-check

import Combinaison from '@/viewmodels/Combinaison.js'
import Crafter from '@/viewmodels/Crafter'
import Resource from '@/viewmodels/Resource.js'

const BACKEND_URL = '/api'
const CRAFTER_ID = 2

/**
 * @typedef {ConstructorParameters<typeof Resource>[0]} ResourceData
 *
 * @typedef {object} Advancement
 * @property {string} discoveredAt
 * @property {object} combinaison
 * @property {Crafter} combinaison.crafter
 * @property {{ id: number }} combinaison.resource1
 * @property {{ id: number }} combinaison.resource2
 * @property {ResourceData & { id: number }} combinaison.result
 *
 * @typedef {object} InventoryResponse
 * @property {ResourceData[]} basics
 * @property {Advancement[]} advancements
 *
 * @typedef {object} CombinaisonEntry
 * @property {number} resource1Id
 * @property {number} resource2Id
 * @property {Crafter} crafter
 * @property {string} discoveredAt
 *
 * @typedef {object} Inventory
 * @property {Resource[]} resources
 * @property {Record<number, CombinaisonEntry[]>} combinaisons
 */
export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {any} [body]
   */
  constructor(status, message, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

/**
 * @param {Response} response 
 * @returns 
 */
async function readBody(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

/**
 * @param {*} body 
 * @returns 
 */
function extractMessage(body) {
  if (typeof body === 'string' && body) return body
  if (typeof body?.message === 'string') return body.message
  if (typeof body?.error === 'string') return body.error
  return null
}

/**
 * @param {string} path 
 * @param {*} options 
 * @returns 
 */
async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${BACKEND_URL}${path}`, options)
  } catch {
    throw new ApiError(0, 'Serveur injoignable')
  }

  const body = await readBody(response)
  if (!response.ok) {
    throw new ApiError(
      response.status,
      extractMessage(body) ?? (response.statusText || `Erreur ${response.status}`),
      body,
    )
  }
  return body
}

/**
 * @param {string} path
 * @param {object} body
 * @returns {Promise<any>}
 */
function post(path, body) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/**
 * @param {Resource} a
 * @param {Resource} b
 * @returns {Promise<Combinaison>}
 */
export async function getCombinaison(a, b) {
  // Plus petit id en premier
  const [first, second] = [Number(a.id), Number(b.id)].sort((x, y) => x - y)

  const params = new URLSearchParams({
    resource1Id: String(first),
    resource2Id: String(second),
  })
  const response = await request(`/combinaison/${CRAFTER_ID}?${params}`);

  return new Combinaison({...response.combinaison, discoveredAt:response.discoveredAt} )
}

/**
 * @param {number} resourceId
 * @returns {Promise<Resource>}
 */
export async function getResource(resourceId) {
  const params = new URLSearchParams({ resource_id: String(resourceId) })
  return new Resource(await request(`/resource?${params}`))
}

/**
 * @param {number} crafterId
 * @returns {Promise<Inventory>}
 */
export async function getInventory(crafterId) {
  /** @type {InventoryResponse} */
  const { basics, advancements } = await request(`/inventory/${crafterId}`)

  const resources = [
    ...basics.map((data) => new Resource(data)),
    ...advancements.map((a) => new Resource(a.combinaison.result)),
  ]

  /** @type {Record<number, CombinaisonEntry[]>} */
  const combinaisons = {}

  for (const { combinaison, discoveredAt } of advancements) {
    const resultId = combinaison.result.id
    combinaisons[resultId] ??= []
    combinaisons[resultId].push({
      resource1Id: combinaison.resource1.id,
      resource2Id: combinaison.resource2.id,
      crafter: combinaison.crafter,
      discoveredAt,
    })
  }

  return { resources, combinaisons }
}

/**
 * @param {number} resource1Id
 * @param {number} resource2Id
 * @param {number} resultId
 * @returns {Promise<Combinaison>}
 */
export async function addCombinaisonExistingResult(resource1Id, resource2Id, resultId) {
  const data = await post('/combinaison/existing', {
    crafterId: CRAFTER_ID,
    resource1Id,
    resource2Id,
    resultId,
  })
  return new Combinaison(data.combinaison)
}

/**
 * @param {number} resource1Id
 * @param {number} resource2Id
 * @param {Resource} result
 * @returns {Promise<Combinaison>}
 */
export async function addCombinaisonCustomResult(resource1Id, resource2Id, result) {
  const data = await post('/combinaison/new', {
    crafterId: CRAFTER_ID,
    resource1Id,
    resource2Id,
    result,
  })
  return new Combinaison(data.combinaison)
}