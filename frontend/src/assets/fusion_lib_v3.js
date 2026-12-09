/* ====================================================================== *
 *  fusion_lib v3 — animations de fusion basées sur GSAP (+ canvas-confetti)
 *
 *  À charger dans cet ordre :
 *    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
 *    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script>  <!-- optionnel -->
 *    <script src="fusion_lib_v3.js"></script>
 *
 *  L'API est inchangée : fuse(a, b, create_result, PRESETS["spiral"]).
 *  canvas-confetti est optionnel : sans lui, confetti_fx() retombe sur des
 *  particules DOM.
 * ====================================================================== */

import { gsap } from 'gsap'

if (typeof gsap === "undefined") {
  throw new Error("fusion_lib: GSAP n'est pas chargé (voir l'en-tête du fichier).");
}

const TAU = Math.PI * 2;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function center_of(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

/* ------------------------------------------------------------------ */
/*  Easings                                                            */
/*  Les easings CSS d'origine sont reproduits à l'identique (courbes   */
/*  de Bézier), pour que le rendu reste fidèle à la version WAAPI.     */
/*  Toute chaîne GSAP ("power2.in", "back.out(2)", ...) ou fonction    */
/*  est aussi acceptée.                                                */
/* ------------------------------------------------------------------ */

function cubic_bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return function (x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { // Newton
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1; // bissection de secours
    t = x;
    for (let i = 0; i < 32; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (x > v) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}

const CSS_EASES = {
  "ease-in": cubic_bezier(0.42, 0, 1, 1),
  "ease-out": cubic_bezier(0, 0, 0.58, 1),
  "ease-in-out": cubic_bezier(0.42, 0, 0.58, 1),
  linear: "none",
};
const BURST_EASE = cubic_bezier(0.2, 0.4, 0.6, .8); // easing historique de burst()

function css_ease(name) {
  return typeof name === "string" && name in CSS_EASES ? CSS_EASES[name] : name;
}

/** Interpolation linéaire par morceaux : track([[0,0],[.5,1],[1,0]])(k) */
function track(points) {
  return (k) => {
    if (k <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
      if (k <= points[i][0]) {
        const [k0, v0] = points[i - 1];
        const [k1, v1] = points[i];
        return lerp(v0, v1, (k - k0) / (k1 - k0));
      }
    }
    return points[points.length - 1][1];
  };
}

/** Tween GSAP sur un simple compteur 0 -> 1 ; `on_update` reçoit la progression (easing appliqué). */
function drive(duration_ms, ease, on_update, on_complete) {
  const p = { k: 0 };
  return gsap.to(p, {
    k: 1,
    duration: duration_ms / 1000,
    ease: css_ease(ease),
    onUpdate: () => on_update(p.k),
    onComplete: on_complete,
  });
}

/* ------------------------------------------------------------------ */
/*  Particules de base                                                 */
/*  Toutes les particules sont posées EXACTEMENT sur (x, y) puis       */
/*  centrées par xPercent/yPercent -50 : indépendant de la taille ou   */
/*  de la bordure (box-sizing: border-box).                            */
/* ------------------------------------------------------------------ */

function spawn(x, y, w, h, style = {}, { center = true } = {}) {
  const el = document.createElement("div");
  Object.assign(el.style, style);
  Object.assign(el.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    boxSizing: "border-box",
    pointerEvents: "none",
    zIndex: 20,
  });
  document.body.appendChild(el);
  if (center) gsap.set(el, { xPercent: -50, yPercent: -50 });
  return el;
}

/** motion(k) -> { x, y, scale, opacity, rotation(deg) } ; k = progression 0..1 après easing */
function play_motion(el, motion, duration, ease) {
  const apply = (m) => gsap.set(el, {
    x: m.x ?? 0,
    y: m.y ?? 0,
    scale: m.scale ?? 1,
    opacity: m.opacity ?? 1,
    rotation: m.rotation ?? 0,
  });
  apply(motion(0));
  return drive(duration, ease, (k) => apply(motion(k)), () => el.remove());
}

function one_particle(x, y, size, roundness, motion, duration = 500, ease = "ease-in-out", style = {}) {
  const el = spawn(x, y, size, size, style);
  el.style.borderRadius = `${roundness * 50}%`;
  return play_motion(el, motion, duration, ease);
}

function one_particle_img(x, y, size, img_src, motion, duration = 500, ease = "ease-in-out", style = {}) {
  const el = spawn(x, y, size, size, {
    ...style,
    backgroundImage: `url(${img_src})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  });
  return play_motion(el, motion, duration, ease);
}

/* ------------------------------------------------------------------ */
/*  Trajectoires de particules                                         */
/*  Une trajectoire = fn(dx, dy) -> motion(k).                         */
/*   - fn.ease      : easing appliqué au temps (défaut : BURST_EASE)   */
/*   - fn.per_burst : (optionnel) appelé une fois par burst, renvoie   */
/*                    le fn(dx, dy) à utiliser -> permet de partager   */
/*                    un état (ex. sens de rotation) entre particules. */
/* ------------------------------------------------------------------ */

function default_motion(dx, dy) {
  const X = track([[0, 0], [0.5, dx * 0.5], [1, dx]]);
  const Y = track([[0, 0], [0.5, dy * 0.5], [1, dy + 50]]);
  const S = track([[0, 1], [0.5, 0.5], [1, 0]]);
  const O = track([[0, 1], [0.5, 0.75], [1, 0]]);
  return (k) => ({ x: X(k), y: Y(k), scale: S(k), opacity: O(k) });
}

function trajectory_gravity(duration, gravity) {
  const T = duration / 1000;
  return function (dx, dy) {
    return (k) => {
      const t = k * T;
      return {
        x: dx * t,
        y: dy * t + 0.5 * gravity * t * t,
        scale: 1 - k * 0.8,
        opacity: Math.min(1, (1 - k) * 2), // reste visible puis s'efface sur la fin
      };
    };
  };
}

/**
 * Spirale "galaxie" :
 *  - toutes les particules d'un même burst tournent dans le MÊME sens
 *    (avant : sens aléatoire par particule => nuage brouillon, pas une spirale)
 *  - elles sont regroupées en `arms` bras, qui s'enroulent autour du point de fusion
 *  - le rayon accélère (départ lent près du centre, puis projection)
 *  - la rotation est rapide au début puis ralentit (spin_ease) => effet d'essorage
 *  - chaque particule a son propre nombre de tours et une légère ondulation (lisse)
 *
 * duration : conservé pour compatibilité (la durée réelle vient du burst).
 * turns    : tours d'enroulement au départ
 * opts     : arms (4), accel (2.0), tightness (0.35, 0 = tout sur le bras),
 *            spin_ease ("power2.out"), wobble (0.05), dir (0 = aléatoire par burst, 1 ou -1)
 */
function trajectory_spiral(duration, turns = 1.5, opts = {}) {
  const { arms = 4, accel = 2.0, tightness = 0.35, spin_ease = "power2.out", wobble = 0.05, dir = 0 } = opts;
  const spin_fn = gsap.parseEase(spin_ease);
  const step = TAU / arms;

  const fn = function (dx, dy) { // utilisable seule (sens fixe horaire)
    return fn.per_burst(1)(dx, dy);
  };
  fn.per_burst = function (forced_dir) {
    const d = forced_dir || dir || pick([-1, 1]);
    const rot0 = rand(0, TAU);
    return function (dx, dy) {
      const dist = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - rot0;
      const arm = Math.round(a / step);
      const a_final = rot0 + arm * step + (a - arm * step) * tightness;
      const my_swirl = turns * TAU * rand(0.8, 1.2);
      const my_accel = accel * rand(0.85, 1.2);
      const wob_amp = dist * wobble * rand(0.5, 1.5);
      const wob_freq = rand(2, 4);
      const wob_phase = rand(0, TAU);
      return (k) => {
        const r = Math.max(0, dist * Math.pow(k, my_accel)
          + Math.sin(k * wob_freq * TAU + wob_phase) * wob_amp * Math.sin(k * Math.PI));
        const ang = a_final - d * my_swirl * (1 - spin_fn(k)); // retard angulaire qui se résorbe
        return {
          x: Math.cos(ang) * r,
          y: Math.sin(ang) * r,
          scale: 1 - 0.85 * k,
          opacity: k < 0.6 ? 1 : (1 - k) / 0.4,
        };
      };
    };
  };
  fn.ease = "none"; // l'accélération est déjà dans le calcul
  return fn;
}

/** Trajectoire ondulée (serpentin) : avance en ligne droite avec une oscillation perpendiculaire. */
function trajectory_wave(amplitude = 18, waves = 3) {
  return function (dx, dy) {
    const dist = Math.hypot(dx, dy) || 1;
    const px = -dy / dist, py = dx / dist; // vecteur perpendiculaire
    const phase = rand(0, TAU);
    return (k) => {
      const osc = Math.sin(k * waves * TAU + phase) * amplitude * k;
      return {
        x: dx * k + px * osc,
        y: dy * k + py * osc,
        scale: 1 - 0.8 * k,
        opacity: 1 - k * k,
      };
    };
  };
}

/** Rebondit sur un "sol" imaginaire situé `floor` px sous le point de fusion. */
function trajectory_bounce(duration = 1500, gravity = 1400, bounce = 0.55, floor = 90, steps = 36) {
  const fn = function (dx, dy) {
    const dt = duration / 1000 / steps;
    let y = 0;
    let vy = dy * 1.6 - 250; // petit biais vers le haut
    const ys = [];
    for (let s = 0; s <= steps; s++) {
      ys.push(y);
      vy += gravity * dt;
      y += vy * dt;
      if (y > floor) { y = floor; vy = -vy * bounce; }
    }
    return (k) => {
      const f = k * steps;
      const i = Math.min(Math.floor(f), steps - 1);
      return {
        x: dx * (1 - Math.pow(1 - k, 2)),
        y: lerp(ys[i], ys[i + 1], f - i),
        scale: 1 - 0.6 * k * k,
        opacity: k < 0.75 ? 1 : (1 - k) / 0.25,
      };
    };
  };
  fn.ease = "none";
  return fn;
}

/** Part vers l'extérieur en arc puis revient vers le centre (effet "réabsorbé"). */
function trajectory_boomerang(curve = 0.35) {
  const fn = function (dx, dy) {
    const c = curve * pick([-1, 1]);
    return (k) => {
      const out = Math.sin(k * Math.PI);
      const bend = Math.sin(k * TAU) * c;
      return {
        x: dx * out - dy * bend,
        y: dy * out + dx * bend,
        scale: 1 - 0.4 * out,
        opacity: k < 0.8 ? 1 : (1 - k) / 0.2,
      };
    };
  };
  fn.ease = "ease-in-out";
  return fn;
}

/* ------------------------------------------------------------------ */
/*  Effets sur les éléments  fn(el, duration, ctx) -> tween            */
/*  ctx = { mx, my } : point de fusion                                 */
/*                                                                     */
/*  Répartition des propriétés (pour pouvoir combiner les effets) :    */
/*   - orbit                 -> transform x / y (GSAP)                 */
/*   - scale_effect, spin    -> transform scale / rotation (GSAP)      */
/*   - brighten              -> filter                                 */
/*   - shake                 -> propriétés CSS `translate` et `rotate` */
/*  => shake se combine avec orbit sans conflit ; shake et spin        */
/*  (rotation) restent indépendants car ils n'écrivent pas au même     */
/*  endroit.                                                           */
/* ------------------------------------------------------------------ */

function shake(x, y, rot, intensity, speed, duration = 500, easing = "ease-in-out") {
  return function (el, _duration = duration) {
    const n = 20;
    const frames = [];
    for (let i = 0; i < n; i++) {
      // si on est entre 2 valeurs du tableau d'intensité, on interpole linéairement
      const k = i / (n - 1);
      const idx = k * (intensity.length - 1);
      const idx0 = Math.floor(idx);
      const idx1 = Math.ceil(idx);
      const k_interp = lerp(intensity[idx0], intensity[idx1], idx - idx0);
      frames.push({
        tx: (Math.random() * 2 - 1) * x * k_interp,
        ty: (Math.random() * 2 - 1) * y * k_interp,
        r: Math.cos(k * speed) * rot * k_interp,
      });
    }
    frames.push({ tx: 0, ty: 0, r: 0 }); // retour au repos
    return drive(_duration, easing, (k) => {
      const f = k * (frames.length - 1);
      const i = Math.min(Math.floor(f), frames.length - 2);
      const t = f - i;
      const a = frames[i], b = frames[i + 1];
      el.style.translate = `${lerp(a.tx, b.tx, t)}px ${lerp(a.ty, b.ty, t)}px`;
      el.style.rotate = `${lerp(a.r, b.r, t)}deg`;
    }, () => {
      el.style.translate = "";
      el.style.rotate = "";
    });
  };
}

function scale_effect(start, end, duration = 500, easing = "ease-in-out") {
  return function (el, _duration = duration) {
    return gsap.fromTo(el, { scale: start }, { scale: end, duration: _duration / 1000, ease: css_ease(easing) });
  };
}

function brighten(start, end, duration = 500, easing = "ease-in-out") {
  return function (el, _duration = duration) {
    return gsap.fromTo(
      el,
      { filter: `brightness(${start})` },
      { filter: `brightness(${end})`, duration: _duration / 1000, ease: css_ease(easing) },
    );
  };
}

/**
 * L'élément tourne autour du point de fusion en se rapprochant en spirale,
 * au lieu de glisser en ligne droite.
 *  - turns     : nombre de tours avant d'arriver au centre
 *  - accel     : >1 = le rapprochement accélère (comme l'eau qui part dans un siphon)
 *  - direction : 1 (horaire), -1 (anti-horaire), 0 (aléatoire)
 *    -> même direction sur A et B pour une "danse" à deux corps
 *
 * Désactive automatiquement join_to_center (qui ferait doublon).
 */
function orbit(turns = 1, accel = 1.8, direction = 0) {
  const fn = function (el, _duration = 500, ctx = {}) {
    const [cx, cy] = center_of(el);
    const mx = ctx.mx ?? cx;
    const my = ctx.my ?? cy;
    const vx = cx - mx;
    const vy = cy - my;
    const r0 = Math.hypot(vx, vy);
    const a0 = Math.atan2(vy, vx);
    const dir = direction || pick([-1, 1]);
    return drive(_duration, "none", (k) => {
      const r = r0 * (1 - Math.pow(k, accel));
      const a = a0 + dir * turns * TAU * Math.pow(k, 1.4); // tourne de plus en plus vite
      gsap.set(el, { x: Math.cos(a) * r - vx, y: Math.sin(a) * r - vy });
    });
  };
  fn.orbits = true;
  return fn;
}

/** L'élément tourne sur lui-même (transform rotation). */
function spin(turns = 1, duration = 500, easing = "ease-in") {
  return function (el, _duration = duration) {
    return gsap.fromTo(el, { rotation: 0 }, { rotation: turns * 360, duration: _duration / 1000, ease: css_ease(easing) });
  };
}

/* ------------------------------------------------------------------ */
/*  FX (effets sur la scène)  fn(mx, my, duration)                     */
/* ------------------------------------------------------------------ */

function implosion(n, radius, colors) {
  return function (mx, my, duration = 300) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const r = radius * (0.6 + Math.random() * 0.4);
      one_particle(mx + Math.cos(a) * r, my + Math.sin(a) * r, 6, 1,
        (k) => ({ x: -Math.cos(a) * r * k, y: -Math.sin(a) * r * k, scale: lerp(1, 0.3, k), opacity: k }),
        duration, "ease-in", { background: pick(colors) });
    }
  };
}

function flash(color = "#fff", duration = 200) {
  return function () {
    const el = document.createElement("div");
    Object.assign(el.style, { position: "fixed", inset: 0, background: color, pointerEvents: "none", zIndex: 19 });
    document.body.appendChild(el);
    gsap.fromTo(el, { opacity: 0.7 }, {
      opacity: 0,
      duration: duration / 1000,
      ease: css_ease("ease-out"),
      onComplete: () => el.remove(),
    });
  };
}

function burst(nb_particles, distance, min_size, max_size, colors, roundness = 1.0, trajectory_callback = null) {
  return function (mx, my, duration = 1500) {
    // une trajectoire peut partager un état entre les particules d'un burst (per_burst)
    const make = trajectory_callback
      ? (trajectory_callback.per_burst ? trajectory_callback.per_burst() : trajectory_callback)
      : default_motion;
    const ease = (trajectory_callback && trajectory_callback.ease) || BURST_EASE;
    for (let i = 0; i < nb_particles; i++) {
      const angle = Math.random() * TAU;
      const dist = distance * (0.3 + Math.random() * 0.7);
      const color = pick(colors);
      let dx = Math.cos(angle) * dist;
      let dy = Math.sin(angle) * dist;
      dx += Math.random() * 10 - 5; // léger bruit pour éviter que les particules ne se superposent
      dy += Math.random() * 10 - 5;
      one_particle(
        mx,
        my,
        min_size + Math.random() * (max_size - min_size),
        roundness,
        make(dx, dy),
        duration + Math.random() * 500,
        ease,
        { background: color, boxShadow: `0 0 8px ${color}` },
      );
    }
  };
}

/**
 * Confettis via canvas-confetti (une seule passe canvas, bien plus léger que des dizaines de div).
 * Réglages par défaut : petits, SANS rotation (flat), courte portée.
 * opts : count, colors, velocity, decay, gravity, ticks, scalar, shapes, spread, flat
 */
function confetti_fx(opts = {}) {
  const o = {
    count: 36,
    colors: ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"],
    velocity: 9, // portée : ~ velocity / (1 - decay)
    decay: 0.87,
    gravity: 0.5,
    ticks: 40, // durée de vie (frames)
    scalar: 0.7, // taille
    shapes: ["square"],
    spread: 360,
    flat: true, // true = pas de rotation ni de "flip" 3D
    ...opts,
  };
  return function (mx, my, duration = 800) {
    burst(o.count, o.velocity * 8, 4, 7, o.colors, 0.0, trajectory_gravity(duration, 400))(mx, my, duration);
  };
}

function shockwave(size, scale, _duration, colors, roundness = 1.0) {
  return function (mx, my, duration = _duration) {
    one_particle(
      mx,
      my,
      size,
      roundness,
      (k) => ({ scale: lerp(0.2, scale, k), opacity: 0.9 * (1 - k) }),
      duration,
      "ease-out",
      { border: `3px solid ${colors[0]}` },
    );
  };
}

function shockwave_img(size, scale, _duration, img_src, rotation = 0) {
  return function (mx, my, duration = _duration) {
    one_particle_img(
      mx,
      my,
      size,
      img_src,
      (k) => ({ scale: lerp(0.2, scale, k), opacity: 0.9 * (1 - k), rotation: rotation * k }),
      duration,
      "ease-out",
    );
  };
}

/** Onde de choc inversée (anneau qui se resserre vers le centre) -> effet de "charge". */
function charge_ring(size, scale, colors, roundness = 1.0) {
  return function (mx, my, duration = 300) {
    one_particle(
      mx,
      my,
      size,
      roundness,
      (k) => ({ scale: lerp(scale, 0.2, k), opacity: 0.9 * k }),
      duration,
      "ease-in",
      { border: `3px solid ${colors[0]}` },
    );
  };
}

/** Rayons lumineux qui jaillissent du centre et tournent légèrement. */
function rays(n = 12, length = 160, thickness = 4, colors = ["#ffffff"], spin_angle = 0.4) {
  return function (mx, my, duration = 600) {
    const base = Math.random() * TAU;
    for (let i = 0; i < n; i++) {
      const a = base + (i / n) * TAU + rand(-0.08, 0.08);
      const L = length * rand(0.6, 1.1);
      const color = pick(colors);
      const el = spawn(mx, my - thickness / 2, L, thickness, {
        background: `linear-gradient(90deg, ${color}, transparent)`,
        borderRadius: `${thickness}px`,
      }, { center: false });
      gsap.set(el, { transformOrigin: "0% 50%" });
      const rot = track([[0, a], [0.35, a + spin_angle * 0.5], [1, a + spin_angle]]);
      const sx = track([[0, 0], [0.35, 1], [1, 0.1]]);
      const along = track([[0, 0], [0.35, 0], [1, L * 0.5]]);
      const op = track([[0, 1], [0.35, 1], [1, 0]]);
      drive(duration, "ease-out", (k) => {
        const ang = rot(k);
        gsap.set(el, {
          rotation: (ang * 180) / Math.PI,
          scaleX: sx(k),
          x: Math.cos(ang) * along(k),
          y: Math.sin(ang) * along(k),
          opacity: op(k),
        });
      }, () => el.remove());
    }
  };
}

/** Éclairs en zigzag (SVG) qui scintillent autour du point de fusion. */
function lightning(n = 4, length = 120, color = "#bfe9ff", segments = 7, width = 2) {
  return function (mx, my, duration = 300) {
    const NS = "http://www.w3.org/2000/svg";
    const S = length * 2.4;
    const flicker = track([[0, 0], [0.15, 1], [0.4, 0.3], [0.55, 1], [1, 0]]);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const L = length * rand(0.6, 1);
      const pts = [];
      for (let s = 0; s <= segments; s++) {
        const d = (s / segments) * L;
        const off = s === 0 ? 0 : rand(-1, 1) * L * 0.12;
        pts.push([
          Math.cos(a) * d - Math.sin(a) * off + S / 2,
          Math.sin(a) * d + Math.cos(a) * off + S / 2,
        ]);
      }
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", S);
      svg.setAttribute("height", S);
      Object.assign(svg.style, {
        position: "fixed",
        left: `${mx - S / 2}px`,
        top: `${my - S / 2}px`,
        pointerEvents: "none",
        overflow: "visible",
        zIndex: 20,
        filter: `drop-shadow(0 0 6px ${color})`,
        opacity: 0,
      });
      const line = document.createElementNS(NS, "polyline");
      line.setAttribute("points", pts.map(([x, y]) => `${x},${y}`).join(" "));
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", color);
      line.setAttribute("stroke-width", width);
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("stroke-linejoin", "round");
      svg.appendChild(line);
      document.body.appendChild(svg);
      drive(duration * rand(0.6, 1), "none", (k) => { svg.style.opacity = flicker(k); }, () => svg.remove());
    }
  };
}

/** Répète un fx n fois, espacé de `interval` ms (ex: 3 ondes de choc en cascade). */
function repeat_fx(fx, n = 3, interval = 120) {
  return function (mx, my, duration) {
    for (let i = 0; i < n; i++) {
      gsap.delayedCall((i * interval) / 1000, () => fx(mx, my, duration));
    }
  };
}

/**
 * Secoue un élément de la page (ex: le plateau de jeu) au moment de la fusion.
 * `target` = élément ou sélecteur CSS. Éviter document.body (ça décalerait les particules en position: fixed).
 */
function shake_target(target, x = 6, y = 6, rot = 1, intensity = [1, 0.7, 0.3, 0], duration = 400) {
  const run = shake(x, y, rot, intensity, 12, duration, "none");
  return function () {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) run(el, duration);
  };
}

/* ------------------------------------------------------------------ */
/*  Presets                                                            */
/* ------------------------------------------------------------------ */

const RESULT_POP = [
  shake(0, 0, 10, [1.0, 1.0, 0.8, 0.0], 5.0),
  scale_effect(0.0, 1.0),
  brighten(3.0, 1.0),
];

const MAGIC_STAR = {
  approach_duration: 250, // durée du rapprochement (ms)
  post_fusion_duration: 300, // durée de l'animation post-fusion (ms)
  join_to_center: true, // si true, les éléments se rapprochent vers le centre de la zone de fusion, sinon sur eux mêmes
  elementA: [
    shake(0, 0, 10, [0.2, 0.8, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  elementB: [
    shake(0, 0, 10, [0.2, 1.0, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  result: [
    shake(0, 0, 10, [1.0, 1.0, 0.8, 0.0], 5.0),
    scale_effect(0.0, 1.0),
    brighten(3.0, 1.0),
  ],
  fx_pre_fusion: [],
  fx_post_fusion: [
    burst(28, 140, 4, 8, ["#fff3b0", "#ffd166", "#f4a261", "#ffffff"], 0.0),
    shockwave(80, 3.0, 500, ["#fff3b0", "#ffd166", "#f4a261", "#ffffff"], 1.0),
    shockwave_img(80, 3.0, 500, "../images/star.png", 45),
  ],
};

const WATER = {
  approach_duration: 250,
  post_fusion_duration: 750,
  join_to_center: true,
  elementA: [
    shake(0, 0, 10, [0.2, 0.8, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  elementB: [
    shake(0, 0, 10, [0.2, 1.0, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  result: [
    shake(0, 0, 10, [1.0, 1.0, 0.8, 0.0], 5.0),
    scale_effect(0.0, 1.0),
    brighten(3.0, 1.0),
  ],
  fx_pre_fusion: [],
  fx_post_fusion: [
    burst(28, 540, 8, 16, ["#b0e6ff", "#66abff", "#616df4", "#ffffff"], 1.0, trajectory_gravity(500, 1500)),
    shockwave(80, 3.0, 500, ["#b0dfff", "#66ebff", "#61c1f4", "#ffffff"], 1.0),
  ],
};

const FIRE = {
  approach_duration: 250,
  post_fusion_duration: 500,
  join_to_center: true,
  elementA: [
    shake(0, 0, 10, [0.2, 0.8, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  elementB: [
    shake(0, 0, 10, [0.2, 1.0, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  result: [
    shake(0, 0, 10, [1.0, 1.0, 0.8, 0.0], 5.0),
    scale_effect(0.0, 1.0),
    brighten(3.0, 1.0),
  ],
  fx_pre_fusion: [],
  fx_post_fusion: [
    burst(28, 200, 2, 8, ["#ffb0b0", "#ff6666", "#f58362", "#ffffff"], 1.0, trajectory_gravity(500, -1500)),
    shockwave(80, 3.0, 500, ["#ffc9b0", "#ffd466", "#f59262", "#ffffff"], 1.0),
  ],
};

const STONE = {
  approach_duration: 250,
  post_fusion_duration: 500,
  join_to_center: true,
  elementA: [
    shake(0, 0, 10, [0.2, 0.8, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  elementB: [
    shake(0, 0, 10, [0.2, 1.0, 1.0, 1.0, 1.0], 5.0),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  result: [
    shake(0, 0, 10, [1.0, 1.0, 0.8, 0.0], 5.0),
    scale_effect(0.0, 1.0),
    brighten(3.0, 1.0),
  ],
  fx_pre_fusion: [],
  fx_post_fusion: [
    burst(28, 200, 8, 10, ["#b0b0b0", "#666666", "#828282", "#ffffff"], 1.0),
    shockwave(80, 3.0, 500, ["#c7c7c7", "#d1d1d1", "#929262", "#ffffff"], 1.0),
  ],
};

// Spirale : les éléments orbitent l'un autour de l'autre (même sens) avant de fusionner,
// puis les particules s'enroulent en bras de galaxie autour du point de fusion.
const SPIRAL = {
  approach_duration: 550,
  post_fusion_duration: 800, // était 300 : trop rapide pour qu'on voie la spirale
  join_to_center: false, // inutile avec orbit() (désactivé automatiquement de toute façon)
  elementA: [
    orbit(1.25, 2.0, 1),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  elementB: [
    orbit(1.25, 2.0, 1),
    scale_effect(1.0, 0.0),
    brighten(1.0, 3.0),
  ],
  result: RESULT_POP,
  fx_pre_fusion: [
    implosion(20, 80, ["#fff3b0", "#ffd166", "#f4a261", "#ffffff"]),
  ],
  fx_post_fusion: [
    shockwave(50, 4, 200, ["#6666ff"], 1.0),
    burst(36, 150, 5, 11, ["#b0e6ff", "#66abff", "#616df4", "#ffffff"], 1.0, trajectory_spiral(500, 1.2, { arms: 6, accel: 2.2 })),
    burst(12, 90, 6, 10, ["#ffffff", "#aab0ff"], 1.0, trajectory_boomerang()),
  ],
};

// Trou noir violet : double orbite rapide, charge, flash, spirale + particules "réabsorbées".
const VORTEX = {
  approach_duration: 350,
  post_fusion_duration: 600,
  join_to_center: false,
  elementA: [orbit(2, 2.2, 1), scale_effect(1.0, 0.0), brighten(1.0, 3.0)],
  elementB: [orbit(2, 2.2, 1), scale_effect(1.0, 0.0), brighten(1.0, 3.0)],
  result: RESULT_POP,
  fx_pre_fusion: [
    implosion(26, 110, ["#e0aaff", "#c77dff", "#9d4edd", "#ffffff"]),
    charge_ring(160, 1.0, ["#c77dff"]),
  ],
  fx_post_fusion: [
    flash("#e8d8ff", 250),
    burst(34, 170, 4, 10, ["#e0aaff", "#c77dff", "#9d4edd", "#ffffff"], 1.0, trajectory_spiral(600, 1.6, { arms: 5, accel: 2.2 })),
    burst(12, 90, 6, 10, ["#ffffff", "#e0aaff"], 1.0, trajectory_boomerang()),
    shockwave(80, 3.5, 600, ["#c77dff"], 1.0),
  ],
};

// Électrique : éléments qui vibrent, éclairs pendant l'approche, rayons + serpentins à l'impact.
const ELECTRIC = {
  approach_duration: 350,
  post_fusion_duration: 600,
  join_to_center: true,
  elementA: [shake(6, 6, 8, [0.3, 1.0, 1.0, 1.0, 1.0], 14), scale_effect(1.0, 0.0), brighten(1.0, 4.0)],
  elementB: [shake(6, 6, 8, [0.3, 1.0, 1.0, 1.0, 1.0], 14), scale_effect(1.0, 0.0), brighten(1.0, 4.0)],
  result: RESULT_POP,
  fx_pre_fusion: [
    repeat_fx(lightning(3, 70, "#bfe9ff"), 3, 90),
  ],
  fx_post_fusion: [
    flash("#e6f7ff", 200),
    rays(14, 170, 3, ["#ffffff", "#bfe9ff", "#ffe66d"], 0.5),
    lightning(7, 160, "#bfe9ff", 8, 2),
    burst(24, 150, 3, 6, ["#bfe9ff", "#ffffff", "#ffe66d"], 0.0, trajectory_wave(18, 3)),
    repeat_fx(shockwave(70, 3.0, 450, ["#bfe9ff"], 1.0), 2, 120),
  ],
};

// Confettis colorés : petits, sans rotation, courte portée (canvas-confetti).
const CONFETTI = {
  approach_duration: 300,
  post_fusion_duration: 800,
  join_to_center: false,
  elementA: [orbit(0.5, 1.3, 1), scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  elementB: [orbit(0.5, 1.3, 1), scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  result: RESULT_POP,
  fx_pre_fusion: [],
  fx_post_fusion: [
    confetti_fx({ count: 36, velocity: 9, scalar: 0.7, ticks: 40 }),
    shockwave(80, 3.0, 500, ["#ffca3a"], 1.0),
  ],
};

// Gélatineux : gouttes vertes qui rebondissent sur un sol imaginaire.
const BLOB = {
  approach_duration: 300,
  post_fusion_duration: 500,
  join_to_center: true,
  elementA: [scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  elementB: [scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  result: RESULT_POP,
  fx_pre_fusion: [],
  fx_post_fusion: [
    burst(22, 120, 10, 20, ["#caffbf", "#9bf6a0", "#52b788", "#ffffff"], 1.0, trajectory_bounce(500)),
    shockwave(80, 2.5, 450, ["#9bf6a0"], 1.0),
  ],
};

const DEFAULT = {
  approach_duration: 300,
  post_fusion_duration: 300,
  join_to_center: true,
  elementA: [scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  elementB: [scale_effect(1.0, 0.0), brighten(1.0, 2.0)],
  result: RESULT_POP,
  fx_pre_fusion: [],
  fx_post_fusion: [
    shockwave(50, 2.5, 300, ["#ffffff"], 1.0),
  ],
};

const PRESETS = {
  "STARS": MAGIC_STAR,
  "AQUA": WATER,
  "FIRE": FIRE,
  "SPIRAL": SPIRAL,
  "ELECTRICITY": ELECTRIC,
  "BLOB": BLOB,
  "DEFAULT": DEFAULT,

  "STONE": STONE,
  
  "vortex": VORTEX,
  "confetti": CONFETTI,

  "default": DEFAULT,
};

/* ------------------------------------------------------------------ */
/*  Fusion                                                             */
/* ------------------------------------------------------------------ */

export function fuse(a, b, create_result, options = {}) {
  const cfg = { ...options };
  return fuse_interne(a, b, create_result, cfg);
}

async function fuse_interne(a, b, create_result, options = {}) {
  a.style.pointerEvents = b.style.pointerEvents = "none";

  const effects_a = options.elementA ?? [];
  const effects_b = options.elementB ?? [];
  const fx_pre = options.fx_pre_fusion ?? [];
  const fx_post = options.fx_post_fusion ?? [];
  const fx_result = options.result ?? [];

  const [ax, ay] = center_of(a);
  const [bx, by] = center_of(b);
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const ctx = { mx, my };

  // si un effet orbit() est présent, c'est lui qui gère le déplacement
  const orbiting = [...effects_a, ...effects_b].some((e) => e.orbits);
  if (options.join_to_center && !orbiting) {
    for (const el of [a, b]) {
      gsap.to(el, {
        left: mx - el.offsetWidth / 2,
        top: my - el.offsetHeight / 2,
        duration: options.approach_duration / 1000,
        ease: css_ease("ease-in-out"),
      });
    }
  }

  for (const effect of effects_a) effect(a, options.approach_duration, ctx);
  for (const effect of effects_b) effect(b, options.approach_duration, ctx);
  for (const effect of fx_pre) effect(mx, my, options.approach_duration);

  await wait(options.approach_duration);

  for (const effect of fx_post) effect(mx, my, options.post_fusion_duration);
  gsap.killTweensOf([a, b]);
  a.remove();
  b.remove();

  const result = await create_result(mx, my);
  for (const effect of fx_result) effect(result, options.post_fusion_duration, ctx);

  // GSAP laisse un transform / filter inline : on nettoie l'élément une fois l'animation finie
  gsap.delayedCall(options.post_fusion_duration / 1000 + 0.05, () => {
    if (result && result.isConnected) gsap.set(result, { clearProps: "transform,filter" });
  });
  return result;
}
export { PRESETS };