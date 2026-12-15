<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import { createResourcePhysics } from "@/assets/workbench_effects/resource_physics.js";

import { getInventory, getCombinaison, ApiError } from "@/repositories/CraftingRepository.js";
import Resource from "@/viewmodels/Resource.js";
import ResourceOnTable from "@/components/ResourceOnTable.vue";
import NewCombinaisonModal from "@/components/NewCombinaisonModal.vue";
import { fuse, PRESETS } from "@/assets/fusion_lib_v3.js";
import ResourceInfo from "@/components/ResourceInfo.vue";
import NewCombinaisonPrompt from "@/components/NewCombinaisonPrompt.vue";
import ResourceList from "@/components/ResourceList.vue";
import WorkbenchBackdrop from "@/components/WorkbenchBackdrop.vue";
import AuthPopups from "@/components/auth/AuthPopups.vue";
import Button from "@/components/ui/Button.vue";
import { Broom } from "reicon-vue";
import { useAuth } from "@/composables/auth.js";
import gsap from "gsap";
const hour = new Date().getHours();
const isDay = ref(hour >= 7 && hour <= 18);

const SIDEBAR_WIDTH = 400;

// x : part de la largeur libre, y : px dans l'image de fond, yaw : degrés
const AUTH_PLANS = [
	{ id: "signin", label: "CONNEXION", x: 0.3, y: 557, yaw: 12 },
	{ id: "signup", label: "INSCRIPTION", x: 0.71, y: 557, yaw: -7 },
];

const { crafter, isAuthenticated } = useAuth();
const backdrop = ref(null);
const authPopups = ref(null);
const isReadingPlan = ref(false);

const resources = ref({});

const combinaisons = ref({});

const visibleResources = ref([]);
const nouveauUid = ref(null);
const errorMessage = ref("");

let lastRefresh = 0;

async function refreshResources() {
	const refresh = ++lastRefresh;
	let result;
	try {
		result = await getInventory();
	} catch (error) {
		if (refresh === lastRefresh)
			errorMessage.value = "Impossible de charger l'inventaire : " + error.message;
		return;
	}
	if (refresh !== lastRefresh) return; // le joueur a changé entre-temps

	const inventory = {};
	for (const resource of result.resources) {
		inventory[resource.id] = {
			name: resource.name,
			emoji: resource.emoji,
			crafter: resource.crafter,
			type: resource.type,
			weight: resource.weight ?? 1,
		};
	}
	for (const [id, list] of Object.entries(result.combinaisons)) {
		const dates = list
			.map((c) => c.discoveredAt)
			.filter(Boolean)
			.sort();
		if (inventory[id] && dates.length) {
			inventory[id].discoveredAt = dates[0];
		}
	}

	resources.value = inventory;
	combinaisons.value = result.combinaisons;
	// Un élément posé pendant le chargement peut manquer au nouvel inventaire : le garder bloquerait le rendu
	visibleResources.value = visibleResources.value.filter((r) => inventory[r.id]);
}

const elements = new Map();

function getElement(instance) {
	return elements.get(instance.uid);
}

function setElement(uid, component) {
	if (component) elements.set(uid, component.$el);
	else elements.delete(uid);
}

let nextUid = 0;
function createInstance(id, x, y) {
	return { uid: ++nextUid, id: Number(id), position: { x, y }, pending: false, overlay: false };
}

const grabbed = ref(null);

const unknownPair = ref(null);
const showModal = ref(false);
const resourceLookedUp = ref(null);

let cachedRects = new Map();

function snapshotRects() {
	cachedRects.clear();
	for (const r of visibleResources.value) {
		const el = getElement(r);
		if (el) cachedRects.set(r.uid, el.getBoundingClientRect());
	}
}

const physics = createResourcePhysics({
	getElement,
	getInstances: () => visibleResources.value,
	getWeight: (instance) => resources.value[instance.id]?.weight ?? 1,
	isInSidebar: (x) => isInSidebar({ left: x }),
	onFrame: onPhysicsFrame,
	onSettle: onPhysicsSettle,
	onDiscard: (instance) => {
		visibleResources.value = visibleResources.value.filter((r) => r !== instance);
	},
});

function onPhysicsFrame(instance, held) {
	if (!held) return;
	const element = getElement(instance);
	if (!element) return;
	const rect = element.getBoundingClientRect();
	instance.danger = isInSidebar(rect);

	for (const r of visibleResources.value) r.overlay = false;
	const target = findOverlapping(instance, rect);
	if (target) target.overlay = true;
}

let releasedUid = null;

// obj a l'arret, on check la fusion
function onPhysicsSettle(instance) {
	const element = getElement(instance);
	if (!element || instance.pending) return;
	const droppedByUser = instance.uid === releasedUid;
	if (droppedByUser) releasedUid = null;
	snapshotRects();
	const target = findOverlapping(instance, element.getBoundingClientRect());
	if (target) fuseResources(instance, target, droppedByUser);
}

function grabResource(instance, event) {
	if (event.button !== 0 || instance.pending) return;
	grabbed.value = instance;
	physics.grab(instance, event.clientX, event.clientY);
}

function moveResource(event) {
	if (!grabbed.value) return;
	physics.move(grabbed.value, event);
}

watch(
	grabbed,
	(instance) => {
		if (instance) snapshotRects();
	},
	{ flush: "post" },
);

function isInSidebar(rect) {
	return rect.left > window.innerWidth - SIDEBAR_WIDTH;
}

function releaseResource() {
	if (!grabbed.value) return;
	const source = grabbed.value;
	grabbed.value = null;
	source.danger = false;
	for (const r of visibleResources.value) r.overlay = false;

	visibleResources.value.sort((e1, e2) => e1.position.y - e2.position.y);
	releasedUid = source.uid;
	physics.release(source);
}

function findOverlapping(source, rect) {
	for (const resource of visibleResources.value) {
		if (resource === source || resource.pending) continue;
		const other = cachedRects.get(resource.uid);
		if (other && rectsOverlap(rect, other)) return resource;
	}
	return null;
}

function rectsOverlap(a, b) {
	return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function isOnTable(instance) {
	return visibleResources.value.some((r) => r.uid === instance.uid);
}

function toViewModel(id) {
	return new Resource({ ...resources.value[id], id });
}

function detach(instance) {
	physics.forget(instance);
	const element = getElement(instance);
	const rect = element.getBoundingClientRect();
	const clone = element.cloneNode(true);

	clone.classList.remove(
		"resource",
		"grabbed",
		"perspective-dramatic",
		"transform-3d",
		"will-change-transform",
	);
	clone.removeAttribute("data-uid");

	clone.querySelector(":scope > img.animate-spin")?.remove();

	const inner = clone.firstElementChild;
	inner?.classList.remove(
		"animate-pulse",
		"opacity-50",
		"danger",
		"cursor-grab",
		"cursor-grabbing",
		"-translate-y-3",
		"transition-transform",
		"duration-50",
		"will-change-transform",
	);

	Object.assign(clone.style, {
		position: "fixed",
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		transform: "none",
		zIndex: 30,
	});
	document.body.appendChild(clone);
	visibleResources.value = visibleResources.value.filter((r) => r.uid !== instance.uid);
	return clone;
}

function registerCombinaison(combinaison) {
	const resource1Id = combinaison.resource1.id;
	const resource2Id = combinaison.resource2.id;
	const list = (combinaisons.value[combinaison.result.id] ??= []);

	const exists = list.some(
		(c) =>
			(c.resource1Id === resource1Id && c.resource2Id === resource2Id) ||
			(c.resource1Id === resource2Id && c.resource2Id === resource1Id),
	);
	if (exists) return;

	list.push({
		resource1Id,
		resource2Id,
		crafter: combinaison.crafter,
		discoveredAt: new Date().toISOString(),
	});
}

async function fuseResources(source, target, askIfNotExist = true) {
	source.pending = true;
	target.pending = true;
	errorMessage.value = "";

	try {
		const combinaison = await getCombinaison(toViewModel(source.id), toViewModel(target.id));
		if (!isOnTable(source) || !isOnTable(target)) return; // table vidée entre-temps
		await applyCombinaison(source, target, combinaison);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			if (!isOnTable(source) || !isOnTable(target)) return;
			// on ne peut pas combiner une ressource que l'on a créée soi-même
			const isOwn = (id) =>
				isAuthenticated.value && toViewModel(id).crafter?.id === crafter.value.id;
			if (!isOwn(source.id) && !isOwn(target.id) && askIfNotExist) {
				askNewCombinaison(source, target);
			} else {
				source.pending = false;
				target.pending = false;
			}
		} else {
			failFusion(source, target, error);
		}
	}
}

function askNewCombinaison(source, target) {
	if (showModal.value) {
		source.pending = false;
		target.pending = false;
		return;
	}
	if (unknownPair.value) cancelCombinaison();

	const a = getElement(source).getBoundingClientRect();
	const b = getElement(target).getBoundingClientRect();
	const x = (a.left + a.width / 2 + b.left + b.width / 2) / 2;
	const y = (a.top + a.height / 2 + b.top + b.height / 2) / 2;

	unknownPair.value = {
		source,
		target,
		x: Math.min(Math.max(x, 180), window.innerWidth - 180),
		y: Math.min(Math.max(y, 80), window.innerHeight - 80),
	};
}

async function applyCombinaison(source, target, combinaison) {
	const result = combinaison.result;
	if (!result?.id || !result.name) {
		throw new Error("Résultat de combinaison incomplet");
	}

	const isNewDiscovery = !resources.value[result.id];

	resources.value[result.id] = {
		type: result.type,
		name: result.name,
		emoji: result.emoji,
		crafter: result.crafter,
		discoveredAt: resources.value[result.id]?.discoveredAt ?? new Date().toISOString(),
		weight: result.weight ?? 1,
		effect: result.effect ?? "",
	};
	registerCombinaison(combinaison);
	const a = detach(source);
	const b = detach(target);
	const playerId = crafter.value?.id;

	await fuse(
		a,
		b,
		(x, y) => {
			// le joueur a changé pendant l'animation : le résultat n'est plus à lui
			if (crafter.value?.id !== playerId) return document.createElement("div");
			physics.explosion(x, y, 20, 200);
			return createResource(result.id, x, y, isNewDiscovery);
		},
		PRESETS[result.effect] ?? PRESETS.default,
	);
}

function failFusion(source, target, error) {
	console.error(error);
	errorMessage.value = "La fusion a échoué : " + error.message;
	source.pending = false;
	target.pending = false;
}

async function onCombinaisonCreated(combinaison) {
	const { source, target } = unknownPair.value;
	showModal.value = false;
	unknownPair.value = null;
	try {
		await applyCombinaison(source, target, combinaison);
	} catch (error) {
		failFusion(source, target, error);
	}
}

// Combinaison interrompue par la connexion, reposée sur la table une fois le joueur connecté
let pairToResume = null;

function confirmCombinaison() {
	if (isAuthenticated.value) {
		showModal.value = true;
		return;
	}
	const { source, target } = unknownPair.value;
	pairToResume = [source, target].map(({ id, position }) => ({
		id,
		name: resources.value[id].name,
		...position,
	}));
	cancelCombinaison();
	authPopups.value.open("signin");
}

async function resumeCombinaison() {
	const pair = pairToResume;
	pairToResume = null;
	if (!pair) return;

	// le joueur n'a peut-être pas encore découvert ce que le visiteur avait trouvé
	const missing = pair.find(({ id }) => !resources.value[id]);
	if (missing) {
		errorMessage.value = `Tu n'as pas encore découvert « ${missing.name} » avec ce compte.`;
		return;
	}

	const [source, target] = pair.map(({ id, x, y }) => addResource(id, x, y));
	await nextTick();
	fuseResources(source, target);
}

function cancelCombinaison() {
	if (!unknownPair.value) return;
	unknownPair.value.source.pending = false;
	unknownPair.value.target.pending = false;
	unknownPair.value = null;
	showModal.value = false;
}

function spawnResource(id, event) {
	const instance = addResource(id, event.clientX - 40, event.clientY - 20);
	grabbed.value = instance;
	physics.grab(instance, event.clientX, event.clientY);
}

function addResource(id, x, y) {
	visibleResources.value.push(createInstance(id, x, y));
	return visibleResources.value.at(-1);
}

async function createResource(id, x, y, isNew = false) {
	const instance = addResource(id, x, y);
	if (isNew) {
		nouveauUid.value = instance.uid;
		setTimeout(() => {
			if (nouveauUid.value === instance.uid) nouveauUid.value = null;
		}, 3000);
	}
	await nextTick();
	const element = getElement(instance);
	const inner = element.firstElementChild;
	gsap.set(inner, { scale: 0 });

	instance.position.x = x - element.offsetWidth / 2;
	instance.position.y = y - element.offsetHeight / 2;
	await nextTick();
	return inner;
}

const dustCanvas = ref(null);

function openResourceInfo(resourceId) {
	resourceLookedUp.value = Number(resourceId);
}

function duplicateResource(instance) {
	if (instance.pending) return;
	addResource(instance.id, instance.position.x + 30, instance.position.y + 30);
}

refreshResources();

// Connexion ou déconnexion : on repart d'une table vide avec l'inventaire du nouveau joueur
watch(
	() => crafter.value?.id,
	async () => {
		cancelCombinaison();
		visibleResources.value = [];
		resourceLookedUp.value = null;
		errorMessage.value = "";
		await refreshResources();
		if (isAuthenticated.value) resumeCombinaison();
	},
);

// Plan refermé sans se connecter : la combinaison est abandonnée
watch(isReadingPlan, (isReading) => {
	if (!isReading && !isAuthenticated.value) pairToResume = null;
});

onMounted(() => {
	window.addEventListener("mousemove", moveResource);
	window.addEventListener("mouseup", releaseResource);
	window.addEventListener("contextmenu", (event) => {
		event.preventDefault();
		physics.explosion(event.clientX, event.clientY, 40, 400);
	});
});

onUnmounted(() => {
	physics.dispose();
	window.removeEventListener("mousemove", moveResource);
	window.removeEventListener("mouseup", releaseResource);
});
</script>

<template>
	<div
		class="on-table absolute top-0 left-0 w-full h-full overflow-hidden"
		:class="{ 'on-table--hidden': isReadingPlan }"
		:inert="isReadingPlan"
	>
		<ResourceOnTable
			:ref="(component) => setElement(instance.uid, component)"
			v-for="instance in visibleResources"
			:key="instance.uid"
			:data-uid="instance.uid"
			:grabbed="grabbed"
			:instance="instance"
			:resources="resources"
			:nouveau-uid="nouveauUid"
			@grab="grabResource"
			@duplicate="duplicateResource"
		>
		</ResourceOnTable>
	</div>

	<WorkbenchBackdrop
		ref="backdrop"
		:is-day="isDay"
		:plans="AUTH_PLANS"
		:plans-visible="!isAuthenticated || isReadingPlan"
		:reserved-right="SIDEBAR_WIDTH"
		@select="(id) => authPopups.open(id)"
	/>

	<ResourceList
		class="sidebar"
		:class="{ 'sidebar--dimmed': isReadingPlan }"
		:inert="isReadingPlan"
		:resources="resources"
		@spawn="spawnResource"
		@open-info="openResourceInfo"
	/>

	<Transition name="pop">
		<NewCombinaisonPrompt
			v-if="unknownPair && !showModal && !isReadingPlan"
			:key="`${unknownPair.source.uid}-${unknownPair.target.uid}`"
			:x="unknownPair.x"
			:y="unknownPair.y"
			:message="
				isAuthenticated
					? 'Aucune combinaison, en créer une ?'
					: 'Aucune combinaison, te connecter pour en créer une ?'
			"
			@confirm="confirmCombinaison"
			@cancel="cancelCombinaison"
		/>
	</Transition>

	<NewCombinaisonModal
		v-if="unknownPair && showModal"
		:resource1="toViewModel(unknownPair.source.id)"
		:resource2="toViewModel(unknownPair.target.id)"
		:resources="resources"
		@created="onCombinaisonCreated"
		@cancel="cancelCombinaison"
	/>

	<ResourceInfo
		v-if="resourceLookedUp"
		:combinaisons="combinaisons"
		:resources="resources"
		:resource-id="resourceLookedUp"
		@close="resourceLookedUp = undefined"
	>
	</ResourceInfo>

	<p v-if="errorMessage" class="fixed bottom-24 left-5 z-40 rounded bg-red-900 p-3 text-white">
		{{ errorMessage }}
	</p>

	<div
		class="on-table absolute bottom-5 left-5"
		:class="{ 'on-table--hidden': isReadingPlan }"
		:inert="isReadingPlan"
	>
		<Button
			variant="secondary"
			:icon="Broom"
			label="Tout effacer"
			@click="visibleResources = []"
		/>
	</div>

	<AuthPopups ref="authPopups" v-model:focused="isReadingPlan" :backdrop="backdrop" />

	<canvas ref="dustCanvas" class="absolute inset-0 w-full h-full pointer-events-none" />
</template>

<style scoped>
/* Pendant la lecture d'un plan, la caméra quitte la table : l'interface s'efface puis revient avec elle */
.on-table {
	transition: opacity 0.3s ease-out 0.7s;
}

.on-table--hidden {
	opacity: 0;
	transition: opacity 0.25s ease-out;
}

.sidebar {
	transition: filter 0.5s ease-out;
}

.sidebar--dimmed {
	filter: brightness(0.38) blur(4px);
}
</style>
