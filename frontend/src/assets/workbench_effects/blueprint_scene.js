// Scène three.js de la workbench : le décor (mur + table) est l'image de fond projetée sur
// de la géométrie. Caméra au repos, le rendu est identique à l'image en `object-cover`,
// mais la caméra peut plonger sur un plan qui se déroule.
import * as THREE from "three";
import gsap from "gsap";

// Les couleurs des images sont affichées telles quelles, sans conversion sRGB <-> linéaire.
THREE.ColorManagement.enabled = false;

// --- Repère du décor : même ratio que les images. Les positions ci-dessous sont dans ce repère. ---
const STAGE = { width: 1920, height: 1080 };
const TABLE_BACK_Y = 317; // bord du fond de la table dans l'image
const FOCAL = 1368; // distance focale en pixels du décor
const CAMERA_TILT = THREE.MathUtils.degToRad(32);
const START_DISTANCE = 10;
const PLANS_WIDTH = 1480; // largeur libre sous laquelle les plans rétrécissent

// --- Feuille ---
const SHEET_WIDTH = 3.07;
const DEFAULT_SHEET_LENGTH = SHEET_WIDTH * 0.75;
const ROLL_CORE = 0.07;
const ROLL_TIGHTNESS = 0.026;
const ROLL_PITCH = 0.062;
const PAPER_LIFT = 0.012;
const TAG = { width: 1.9, arc: 0.44 };

// --- Animation : instants (s) sur une timeline unique, jouée à l'envers pour refermer ---
const DURATION = 1.5;
const CLOSE_SPEED = 1.4;
const UNROLL = { start: 0.08, duration: 0.9 };
const TRAVEL = { start: 0.4, duration: 1.05 }; // la caméra part avant la fin du déroulage
const REVEAL = { start: 1.2, duration: 0.3 }; // apparition du contenu HTML

const ROOM_TINT = { day: [1, 0.84, 0.72], night: [0.8, 0.76, 0.96] };

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const clamp01 = (v) => clamp(v, 0, 1);
const easeInOut = gsap.parseEase("power2.inOut");
const phase = (time, { start, duration }) => clamp01((time - start) / duration);

const DECOR_VERTEX = /* glsl */ `
	uniform mat4 projector;
	varying vec4 projected;
	void main() {
		vec4 world = modelMatrix * vec4(position, 1.);
		projected = projector * world;
		gl_Position = projectionMatrix * viewMatrix * world;
	}`;

const DECOR_FRAGMENT = /* glsl */ `
	uniform sampler2D baseMap;
	uniform sampler2D lightMap;
	uniform float light;
	uniform float focus;
	varying vec4 projected;

	// équivalent du mix-blend-mode: screen
	vec3 decor(vec2 uv, float bias) {
		vec3 base = texture2D(baseMap, uv, bias).rgb;
		vec3 glow = texture2D(lightMap, uv, bias).rgb * light;
		return 1. - (1. - base) * (1. - glow);
	}

	void main() {
		vec2 uv = projected.xy / projected.w * .5 + .5;
		vec3 color = vec3(0.);
		if (focus > 0.) {
			for (int i = 0; i < 16; i++) {
				float a = float(i) * 2.39996;
				float r = sqrt((float(i) + .5) / 16.) * .007 * focus;
				color += decor(uv + r * vec2(cos(a), sin(a) * 1.8), focus * 1.2);
			}
			color /= 16.;
		} else {
			color = decor(uv, 0.);
		}
		gl_FragColor = vec4(color * (1. - .62 * focus), 1.);
	}`;

const PAPER_VERTEX = /* glsl */ `
	varying vec2 vUv;
	varying vec3 vNormal;
	void main() {
		vUv = uv;
		vNormal = normalize(mat3(modelMatrix) * normal);
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
	}`;

const PAPER_FRAGMENT = /* glsl */ `
	uniform sampler2D map;
	uniform vec3 room;
	uniform vec3 panelColor;
	uniform float crop;
	uniform float focus;
	uniform float chosen;
	uniform float flatten;
	uniform float opacity;
	varying vec2 vUv;
	varying vec3 vNormal;

	void main() {
		vec3 color = texture2D(map, vec2(vUv.x, .5 + (vUv.y - .5) * crop)).rgb * .74;
		#ifdef BACK
			color = mix(color, vec3(.55, .74, .86), .5);
			vec2 grid = abs(fract(vUv * vec2(22., 16.)) - .5);
			color += .07 * step(.46, max(grid.x, grid.y));
		#endif

		vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.);
		vec3 L = normalize(vec3(-.3, .85, .4));
		float light = clamp(.55 + .45 * max(dot(N, L), 0.) / L.y, .45, 1.2);
		float shine = .16 * pow(max(dot(N, normalize(vec3(-.2, .75, .62))), 0.), 14.)
			* (1. - pow(abs(N.y), 24.));
		float rim = step(min(vUv.x, 1. - vUv.x), .004) * (1. - focus) * .22; // tranche du papier
		vec3 ambience = mix(room * (1. - .65 * focus), mix(room, vec3(1.), focus), chosen);
		color = (color * light + shine + rim) * ambience;

		// une fois à plat, la feuille prend la couleur du popup HTML qui se pose dessus
		gl_FragColor = vec4(mix(color, panelColor, flatten), opacity);
	}`;

function createTagTexture(text) {
	const canvas = document.createElement("canvas");
	canvas.width = 1024;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#e6dcc8";
	ctx.fillRect(0, 0, 1024, 256);
	ctx.strokeStyle = "#1d4a72";
	ctx.lineWidth = 8;
	ctx.strokeRect(16, 16, 992, 224);
	ctx.fillStyle = "#12304f";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.font = "bold 128px Consolas, 'Ubuntu Mono', monospace";
	ctx.fillText(text, 512, 136, 940);
	return new THREE.CanvasTexture(canvas);
}

function createShadowTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d");
	// carré dessiné hors champ, seule son ombre est visible (ctx.filter n'existe pas sur Safari)
	ctx.shadowColor = "#000";
	ctx.shadowBlur = 24;
	ctx.shadowOffsetX = 200;
	ctx.fillRect(26 - 200, 26, 76, 76);
	return new THREE.CanvasTexture(canvas);
}

/** Un plan : une feuille enroulée sur la table, avec son étiquette et ses ombres. */
function createPlan({ id, label, x, y, yaw }, { paperMap, shadowMap, anisotropy, shared }) {
	const angle = THREE.MathUtils.degToRad(yaw);
	const group = new THREE.Group(); // origine : le bord haut de la feuille
	group.rotation.y = angle;

	const own = {
		crop: { value: 1 },
		chosen: { value: 0 },
		flatten: { value: 0 },
		opacity: { value: 1 },
	};

	const geometry = new THREE.PlaneGeometry(SHEET_WIDTH, 1, 40, 360);
	const { position, uv } = geometry.attributes;
	const vertices = Array.from({ length: position.count }, (_, i) => ({
		x: position.getX(i),
		v: 1 - uv.getY(i),
	}));

	for (const back of [false, true]) {
		const material = new THREE.ShaderMaterial({
			side: back ? THREE.BackSide : THREE.FrontSide,
			defines: back ? { BACK: "" } : {},
			uniforms: { map: { value: paperMap }, ...shared, ...own },
			vertexShader: PAPER_VERTEX,
			fragmentShader: PAPER_FRAGMENT,
			transparent: true,
		});
		const mesh = new THREE.Mesh(geometry, material);
		mesh.renderOrder = 1;
		group.add(mesh);
	}

	function createShadow() {
		const mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(1, 1),
			new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
		);
		mesh.rotation.x = -Math.PI / 2;
		group.add(mesh);
		return mesh;
	}
	const flatShadow = createShadow();
	const rollShadow = createShadow();

	const tagMap = createTagTexture(label);
	tagMap.anisotropy = anisotropy;
	const tagGeometry = new THREE.PlaneGeometry(TAG.width, TAG.arc, 1, 24);
	const tagPosition = tagGeometry.attributes.position;
	const tagVertices = Array.from({ length: tagPosition.count }, (_, i) => [
		tagPosition.getX(i),
		tagPosition.getY(i),
	]);
	const tag = new THREE.Mesh(
		tagGeometry,
		new THREE.MeshBasicMaterial({ map: tagMap, transparent: true }),
	);
	tag.renderOrder = 2;
	group.add(tag);

	// volume simple pour détecter le survol du rouleau fermé
	const hitBox = new THREE.Mesh(new THREE.BoxGeometry(SHEET_WIDTH, 0.55, 0.6));
	hitBox.position.set(0, 0.27, 0);
	hitBox.visible = false;
	group.add(hitBox);

	/**
	 * La partie avant `flat` est posée sur la table, le reste forme une spirale.
	 * @param {number} open 0 = roulé, 1 = déroulé
	 * @param {number} settle 0 = bords relevés, 1 = parfaitement plat
	 * @param {number} length longueur de la feuille
	 */
	function shape(open, settle, length) {
		const flat = lerp(0.02, length, open);
		const radius = Math.sqrt(ROLL_CORE ** 2 + (length - flat) * ROLL_TIGHTNESS);

		vertices.forEach(({ x: vx, v }, i) => {
			const s = v * length;
			let vy = PAPER_LIFT;
			let vz = s;
			if (s > flat) {
				const a = (s - flat) / radius;
				const r = Math.max(radius - (ROLL_PITCH * a) / (2 * Math.PI), 0.035);
				vz = flat + r * Math.sin(a);
				vy += radius - r * Math.cos(a);
			} else {
				// le papier garde un peu la mémoire du rouleau : bords relevés avant de s'aplatir
				const curl =
					Math.pow(Math.abs(vx) / (SHEET_WIDTH / 2), 6) * 0.05 +
					Math.pow(clamp01(1 - s / 0.35), 2) * 0.07;
				vy += curl * (1 - settle) * clamp01((flat - s) / 0.25);
			}
			position.setXYZ(i, vx, vy, vz);
		});
		position.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
		// recadrage "cover" de la texture
		const { width, height } = paperMap.image ?? { width: 1, height: 1 };
		own.crop.value = Math.min(1, (width / height) * (length / SHEET_WIDTH));

		const opacity = own.opacity.value;
		flatShadow.scale.set(SHEET_WIDTH * 1.3, flat * 1.35, 1);
		flatShadow.position.set(0.05, 0.003, flat / 2 + 0.05);
		flatShadow.material.opacity = 0.45 * opacity;
		rollShadow.scale.set(SHEET_WIDTH * 1.35, radius * 4.2, 1);
		rollShadow.position.set(0.08, 0.006, flat + radius * 0.5);
		rollShadow.material.opacity = 0.75 * clamp01((length - flat) / 0.25) * opacity;

		// l'étiquette glisse et s'efface dès que le rouleau s'ouvre
		const slip = clamp01(open / 0.12);
		tag.visible = slip < 1;
		tag.material.opacity = (1 - slip) * opacity;
		if (tag.visible) {
			tagVertices.forEach(([lx, ly], i) => {
				const a = 0.72 + ly / radius;
				const r = radius - (ROLL_PITCH * (a + Math.PI / 2)) / (2 * Math.PI) + 0.012;
				tagPosition.setXYZ(
					i,
					lx + slip * 0.5,
					PAPER_LIFT + radius + r * Math.sin(a),
					flat + r * Math.cos(a),
				);
			});
			tagPosition.needsUpdate = true;
			tagGeometry.computeBoundingSphere();
		}
	}

	return {
		id,
		x,
		y,
		group,
		hitBox,
		uniforms: own,
		tag,
		shape,
		// caméra à la verticale de la feuille, alignée sur elle
		viewFromAbove: new THREE.Quaternion().setFromEuler(
			new THREE.Euler(-Math.PI / 2, angle, 0, "YXZ"),
		),
		center: (length) =>
			new THREE.Vector3(0, 0, (length * group.scale.x) / 2)
				.applyQuaternion(group.quaternion)
				.add(group.position),
	};
}

/**
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas canvas dimensionné en CSS, la scène suit sa taille
 * @param {{ base: string, light: string }} options.decor images de fond sans et avec lumière
 * @param {string} options.paper texture des plans
 * @param {string} options.panelColor couleur CSS du popup posé sur la feuille dépliée
 * @param {boolean} options.isDay
 * @param {{ id: string, label: string, x: number, y: number, yaw: number }[]} options.plans
 *   x : position dans la largeur libre (0 à 1), y : en px du décor, yaw : en degrés
 * @param {number} [options.reservedRight] largeur (px CSS) masquée à droite par l'interface
 * @param {(reveal: number) => void} [options.onReveal] opacité (0 à 1) du contenu HTML
 */
export async function createBlueprintScene({
	canvas,
	decor,
	paper,
	panelColor,
	isDay,
	plans: planConfigs,
	reservedRight = 0,
	onReveal = () => {},
}) {
	const loader = new THREE.TextureLoader();
	const [baseMap, lightMap, paperMap] = await Promise.all(
		[decor.base, decor.light, paper].map((url) => loader.loadAsync(url)),
	);

	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
	renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	const anisotropy = renderer.capabilities.getMaxAnisotropy();
	for (const map of [baseMap, lightMap]) {
		map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
	}
	paperMap.anisotropy = anisotropy;

	const scene = new THREE.Scene();
	const fov = THREE.MathUtils.radToDeg(2 * Math.atan(STAGE.height / 2 / FOCAL));
	const camera = new THREE.PerspectiveCamera(fov, STAGE.width / STAGE.height, 0.1, 100);
	const restView = new THREE.Quaternion().setFromEuler(new THREE.Euler(-CAMERA_TILT, 0, 0));
	const restTarget = new THREE.Vector3();

	function placeCamera(quaternion, target, distance) {
		camera.quaternion.copy(quaternion);
		camera.position.set(0, 0, distance).applyQuaternion(quaternion).add(target);
		camera.updateMatrixWorld();
	}
	placeCamera(restView, restTarget, START_DISTANCE);

	// Caméra au repos et non recadrée : elle sert de projecteur pour l'image et de repère décor -> table.
	const projectorCamera = camera.clone();
	const raycaster = new THREE.Raycaster();
	const pointer = new THREE.Vector2();
	const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
	function stageToTable(x, y) {
		pointer.set((x / STAGE.width) * 2 - 1, 1 - (y / STAGE.height) * 2);
		raycaster.setFromCamera(pointer, projectorCamera);
		return raycaster.ray.intersectPlane(tablePlane, new THREE.Vector3());
	}

	const shared = {
		focus: { value: 0 },
		room: { value: new THREE.Vector3(...(isDay ? ROOM_TINT.day : ROOM_TINT.night)) },
		panelColor: { value: new THREE.Color(panelColor) },
	};

	// ---- décor ----
	const decorMaterial = new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		uniforms: {
			baseMap: { value: baseMap },
			lightMap: { value: lightMap },
			light: { value: 1 },
			focus: shared.focus,
			projector: {
				value: new THREE.Matrix4().multiplyMatrices(
					projectorCamera.projectionMatrix,
					projectorCamera.matrixWorldInverse,
				),
			},
		},
		vertexShader: DECOR_VERTEX,
		fragmentShader: DECOR_FRAGMENT,
	});
	const tableBackZ = stageToTable(STAGE.width / 2, TABLE_BACK_Y).z;
	const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), decorMaterial);
	table.rotation.x = -Math.PI / 2;
	table.position.z = tableBackZ + 20;
	const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), decorMaterial);
	wall.position.set(0, 15, tableBackZ);
	scene.add(table, wall);

	// ---- plans ----
	const shadowMap = createShadowTexture();
	const plans = planConfigs.map((config) =>
		createPlan(config, { paperMap, shadowMap, anisotropy, shared }),
	);
	scene.add(...plans.map((plan) => plan.group));

	// ---- état ----
	const state = { time: 0, plansOpacity: 0 };
	let current = plans[0];
	let coverScale = 1; // px CSS par px du décor
	let panel = null; // taille (px CSS) du popup que la feuille doit épouser
	let dirty = true;

	const view = new THREE.Quaternion();
	const target = new THREE.Vector3();

	/** Positionne feuilles et caméra selon `state`. */
	function update() {
		const { time, plansOpacity } = state;
		const open = easeInOut(phase(time, UNROLL));
		const travel = easeInOut(phase(time, TRAVEL));
		const openLength = panel
			? (SHEET_WIDTH * panel.height) / panel.width
			: DEFAULT_SHEET_LENGTH;
		const length = lerp(DEFAULT_SHEET_LENGTH, openLength, open);

		shared.focus.value = travel;
		for (const plan of plans) {
			const chosen = plan === current;
			plan.uniforms.chosen.value = chosen ? 1 : 0;
			plan.uniforms.flatten.value = chosen ? smoothstep(travel, 0.55, 1) : 0;
			plan.uniforms.opacity.value = plansOpacity;
			plan.tag.material.color.setScalar(chosen ? 1 : 1 - 0.65 * travel);
			// un plan choisi reste visible même si les autres sont masqués
			if (chosen && time > 0) plan.uniforms.opacity.value = Math.max(plansOpacity, open);
			plan.group.visible = plan.uniforms.opacity.value > 0;
			if (chosen) plan.shape(open, travel, length);
			else plan.shape(0, 0, DEFAULT_SHEET_LENGTH);
		}

		const panelWidth = (panel?.width ?? 800) / coverScale;
		const endDistance = (SHEET_WIDTH * current.group.scale.x * FOCAL) / panelWidth;
		view.slerpQuaternions(restView, current.viewFromAbove, travel);
		target.lerpVectors(restTarget, current.center(length), travel);
		placeCamera(view, target, lerp(START_DISTANCE, endDistance, travel));

		onReveal(phase(time, REVEAL));
		dirty = true;
	}

	/** Recadre comme `object-fit: cover` et répartit les plans sur la table visible. */
	function resize() {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		renderer.setSize(width, height, false);

		coverScale = Math.max(width / STAGE.width, height / STAGE.height);
		const visible = { width: width / coverScale, height: height / coverScale };
		const left = (STAGE.width - visible.width) / 2;
		const top = (STAGE.height - visible.height) / 2;
		camera.setViewOffset(STAGE.width, STAGE.height, left, top, visible.width, visible.height);

		const free = Math.max(visible.width - reservedRight / coverScale, visible.width / 2);
		for (const plan of plans) {
			plan.group.position.copy(stageToTable(left + plan.x * free, plan.y));
			plan.group.scale.setScalar(Math.min(1, free / PLANS_WIDTH));
		}
		update();
	}

	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);
	resize();

	function render() {
		if (!dirty) return;
		renderer.render(scene, camera);
		dirty = false;
	}
	gsap.ticker.add(render);

	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

	function playTo(time, { speed = 1, immediate = false } = {}) {
		const duration =
			immediate || reducedMotion.matches ? 0 : Math.abs(time - state.time) / speed;
		// `overwrite: "auto"` ne touche que `time` : les autres tweens de `state` continuent
		return new Promise((resolve) => {
			gsap.to(state, {
				time,
				duration,
				ease: "none",
				overwrite: "auto",
				onUpdate: update,
				onComplete: resolve,
				onInterrupt: resolve,
			});
		});
	}

	return {
		/** Déroule le plan `id` et amène la caméra dessus. */
		open(id, { immediate = false } = {}) {
			if (state.time === 0) current = plans.find((plan) => plan.id === id) ?? current;
			return playTo(DURATION, { immediate });
		},
		close: () => playTo(0, { speed: CLOSE_SPEED }),
		/** Taille du popup HTML, en px CSS : la feuille dépliée s'y superpose exactement. */
		setPanelSize(width, height) {
			if (!width || !height) return;
			panel = { width, height };
			update();
		},
		/** Intensité (0 à 1) de la lumière de la fenêtre. */
		setLight(value) {
			decorMaterial.uniforms.light.value = clamp01(value);
			dirty = true;
		},
		setPlansVisible(visible) {
			gsap.to(state, {
				plansOpacity: visible ? 1 : 0,
				duration: 0.4,
				ease: "power1.out",
				overwrite: "auto",
				onUpdate: update,
			});
		},
		/** @returns {string | null} id du rouleau fermé sous le curseur (coordonnées client) */
		planAt(clientX, clientY) {
			if (state.time > 0 || state.plansOpacity === 0) return null;
			const rect = canvas.getBoundingClientRect();
			pointer.set(
				((clientX - rect.left) / rect.width) * 2 - 1,
				1 - ((clientY - rect.top) / rect.height) * 2,
			);
			raycaster.setFromCamera(pointer, camera);
			const [hit] = raycaster.intersectObjects(plans.map((plan) => plan.hitBox));
			return plans.find((plan) => plan.hitBox === hit?.object)?.id ?? null;
		},
		dispose() {
			gsap.killTweensOf(state);
			gsap.ticker.remove(render);
			resizeObserver.disconnect();
			scene.traverse((object) => {
				object.geometry?.dispose();
				object.material?.map?.dispose();
				object.material?.dispose();
			});
			for (const map of [baseMap, lightMap, paperMap, shadowMap]) map.dispose();
			renderer.dispose();
		},
	};
}
