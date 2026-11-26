// @ts-check

import "dotenv/config";
import Combinaison from "../viewmodels/Combinaison";
import Resource from "@/viewmodels/Resource";

const BACKEND_URL = process.env.BACKEND_URL;

async function getData() {}

/**
 *
 * @param {Resource} resource1
 * @param {Resource} resource2
 * @returns {Promise<Combinaison>}
 */
export async function getCombinaison(resource1, resource2) {
  const url =
    `${BACKEND_URL}/api/combinaison?` +
    new URLSearchParams({
      resource1: resource1.id.toString(),
      resource2: resource2.id.toString(),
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
 * @param {Resource} result 
 * @returns {Promise<Combinaison>}
 */
export async function addCombinaison(resource1_id,resource2_id,result) {
  const url =
    `${BACKEND_URL}/api/resource?` +
    new URLSearchParams({
      resource1_id: resource1_id.toString(),
      resource2_id: resource2_id.toString(),
      result: result.toString(),
    }).toString();

  return await fetch(url, {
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
    return Promise.resolve(new Combinaison(result))
  })
}
