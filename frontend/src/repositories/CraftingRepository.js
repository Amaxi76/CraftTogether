// @ts-check

import Combinaison from "../viewmodels/Combinaison";
import Resource from "@/viewmodels/Resource";

const BACKEND_URL = "http://localhost:3000";

async function getData() {}

/**
 *
 * @param {Resource} _resource1
 * @param {Resource} _resource2
 * @returns {Promise<Combinaison>}
 */
export async function getCombinaison(_resource1, _resource2) {
  let resource1,resource2;
  if (_resource1 > _resource2) {
    resource1 = _resource2;
    resource2 = _resource1;
  }else {
    resource1 = _resource1;
    resource2 = _resource2;
  }
  const url =
    `${BACKEND_URL}/combinaison?` +
    new URLSearchParams({
      resource1Id: resource1.id.toString(),
      resource2Id: resource2.id.toString(),
    }).toString();

  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return new Combinaison(result);
  })
}


/**
 * 
 * @param {Number} resource_id 
 * @returns {Promise<Resource>}
 */
export async function getResource(resource_id) {
  const url =
    `${BACKEND_URL}/resource?` +
    new URLSearchParams({
      resource_id: resource_id.toString(),
    }).toString();

  return fetch(url, {
    method: "GET",
    headers: {"Content-Type": "application/json"},
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return Promise.resolve(new Resource(result))
  })
}


/**
 * @param {number} crafter_id
 * @returns {Promise<Resource[]>}
 */
export async function getAdvancements(crafter_id) {
  const response = await fetch(`${BACKEND_URL}/advancement/${crafter_id}`);
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  /** @type {Array<{ resource: ConstructorParameters<typeof Resource>[0] }>} */
  const result = await response.json();

  return result.map((e) => new Resource(e.resource));
}

/**
 * 
 * @param {Number} resource1_id 
 * @param {Number} resource2_id
 * @param {Number} combinaison_result_id 
 * @returns {Promise<Resource>} //TODO a modif devrait renvoyer une combinaison
 */
export async function addCombinaisonExistingResult(resource1_id,resource2_id,combinaison_result_id) {
  const url =
    `${BACKEND_URL}/combinaison/existing`; 

  return await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      crafterId: 2,
      resource1Id: resource1_id.toString(),
      resource2Id: resource2_id.toString(),
      resultId: combinaison_result_id.toString(),
    })
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return Promise.resolve(new Resource(result.resource))
  })
}

/**
 * 
 * @param {Number} resource1_id 
 * @param {Number} resource2_id
 * @param {Resource} combinaison_result 
 * @returns {Promise<Resource>} //TODO a modif devrait renvoyer une combinaison
 */
export async function addCombinaisonCustomResult(resource1_id, resource2_id, combinaison_result){
  const url =
    `${BACKEND_URL}/combinaison/new`; 
  console.log(JSON.stringify(combinaison_result))
  return await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      crafterId: 2,
      resource1Id: resource1_id.toString(),
      resource2Id: resource2_id.toString(),
      result: combinaison_result,
    })
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return Promise.resolve(new Resource(result.resource))
  })
}