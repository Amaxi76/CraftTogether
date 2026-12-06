// @ts-check

import Combinaison from '@/viewmodels/Combinaison.js'
import Resource from '@/viewmodels/Resource.js'

const BACKEND_URL = 'http://localhost:3000'
const CRAFTER_ID = 2

/**
 * Format des données renvoyées par GET /inventory/:id
 *
 * @typedef {ConstructorParameters<typeof Resource>[0]} ResourceData
 *
 * @typedef {object} Advancement
 * @property {object} combinaison
 * @property {{ id: number }} combinaison.resource1
 * @property {{ id: number }} combinaison.resource2
 * @property {ResourceData & { id: number }} combinaison.result
 *
 * @typedef {object} InventoryResponse
 * @property {ResourceData[]} basics
 * @property {Advancement[]} advancements
 *
 * @typedef {object} Inventory
 * @property {Resource[]} resources
 * @property {Record<number, [number, number][]>} combinaisons
 */

/**
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function request(path, options) {
  const response = await fetch(`${BACKEND_URL}${path}`, options)
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`)
  }
  return response.json()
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

  return new Combinaison(await request(`/combinaison?${params}`))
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

  /** @type {Record<number, [number, number][]>} */
  const combinaisons = {}

  for (const { combinaison } of advancements) {
    const resultId = combinaison.result.id
    combinaisons[resultId] ??= []
    combinaisons[resultId].push([combinaison.resource1.id, combinaison.resource2.id])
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