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
    `${BACKEND_URL}/api/combinaison?` +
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
    `${BACKEND_URL}/api/resource?` +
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
 * 
 * @param {Number} resource1_id 
 * @param {Number} resource2_id
 * @param {Number} combinaison_result_id 
 * @returns {Promise<Combinaison>}
 */
export async function addCombinaisonExistingResult(resource1_id,resource2_id,combinaison_result_id) {
  const url =
    `${BACKEND_URL}/api/combinaison`; 

  return await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      crafterId: 2,
      resource1Id: resource1_id.toString(),
      resource2Id: resource2_id.toString(),
      result: combinaison_result_id.toString(),
    })
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return Promise.resolve(new Combinaison(result))
  })
}

/**
 * 
 * @param {Number} resource1_id 
 * @param {Number} resource2_id
 * @param {Resource} combinaison_result 
 * @returns {Promise<Combinaison>}
 */
export async function addCombinaisonCustomResult(resource1_id, resource2_id, combinaison_result){
  const url =
    `${BACKEND_URL}/api/combinaison`; 

  return await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      crafterId: 2,
      resource1Id: resource1_id.toString(),
      resource2Id: resource2_id.toString(),
      result: JSON.stringify(combinaison_result),
    })
  })
  .then((response) => {
    if (!response.ok) {
      return Promise.reject(new Error(`Response status: ${response.status}`));
    }
    return response.json();
  })
  .then((result) => {
    return Promise.resolve(new Combinaison(result))
  })
}