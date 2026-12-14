const DEFAULTS = {
  follow: 0.8,// 0<follow<1
  friction: 0.85,// 1 = glisse plus longtemps
  minSpeed: 0.515,// (px/frame)
  sidebarPush: 1.45,
  sidebarMinEscape: 1.5, // vitesse minimale (px/frame) pour sortir de la sidebar
  throwLookahead: 5,  // anticipation in sidebar

  // explosion
  explosionFalloff: 1, // 1 = linéaire , 2 = chute plus rapide

  // bordures
  imageWidth: 3840,
  imageHeight: 2160,
  maxCenterY: -500,
  diagonalSlope: -2.8,
  diagonalOffset: -5000,
}

/**
 * @param {object}   dependances
 * @param {(instance) => HTMLElement|undefined} dependances.getElement  element DOM d'une instance
 * @param {() => Array<any>} [dependances.getInstances] toutes les instances posées sur l'établi (utilisé par explosion)
 * @param {(instance) => number} dependances.getWeight
 * @param {(x:number) => boolean} dependances.isInSidebar x (bord gauche de element) est dans la sidebar ?
 * @param {(instance, held:boolean) => void} [dependances.onFrame] a chaque frame
 * @param {(instance) => void} [dependances.onSettle] quand y a plus de vitesse (on check si y a fusion)
 * @param {(instance) => void} [dependances.onDiscard] suppr element
 * @param {object} [dependances.options]                                surcharge de DEFAULTS
 */
export function createResourcePhysics({
  getElement,
  getInstances = () => [],
  getWeight = () => 1,
  isInSidebar,
  onFrame = () => {},
  onSettle = () => {},
  onDiscard = () => {},
  options = {},
}) {
  const config = { ...DEFAULTS, ...options }
  const states = new Map()

  function stateOf(instance) {
    let state = states.get(instance.uid)
    if (!state) {
      state = { instance, requestAnimFrameId: 0, grabbed: false, vx: 0, vy: 0, x: 0, y: 0, targetX: 0, targetY: 0, offsetX: 0, offsetY: 0, w: 0, h: 0 }
      states.set(instance.uid, state)
    }
    return state
  }

  function stopLoop(s) {
    cancelAnimationFrame(s.requestAnimFrameId)
    s.requestAnimFrameId = 0
  }

  // lazy load taille : l'élément peut ne pas exister encore au moment du grab
  function measure(state) {
    const el = getElement(state.instance)
    if (!el) return false
    const rect = el.getBoundingClientRect()
    state.w = rect.width
    state.h = rect.height
    return true
  }

  // contraintes

  function center2screen(x,y,w,h){

    const W = window.innerWidth
    const H = window.innerHeight

    return {screenX: x - w / 2 + W / 2, screenY: y - h / 2 + H / 2}
  }

  function constrain(state, left, top) {
    const W = window.innerWidth
    const H = window.innerHeight
    // background cover
    const scale = Math.max(W / config.imageWidth, H / config.imageHeight)

    // screen2center
    let x = left + state.w / 2 - W / 2
    let y = top + state.h / 2 - H / 2

    const maxY = config.maxCenterY * scale
    if (y < maxY) y = maxY

    const limitXMin = ((y / scale - config.diagonalOffset) / config.diagonalSlope) * scale
    if (x < limitXMin) x = limitXMin

    let { screenX, screenY } = center2screen(x,y,state.w,state.h)
    screenX = Math.max(0, Math.min(screenX, W - state.w))
    screenY = Math.max(0, Math.min(screenY, H - state.h))
    return [screenX, screenY]
  }

  function tick(state) {
    const { instance } = state

    if (instance.pending || !getElement(instance)) {
      stopLoop(state)
      states.delete(instance.uid)
      return
    }

    const prevX = state.x
    const prevY = state.y
    const w = Math.max(0.1, getWeight(instance))
    const follow   = Math.min(1, config.follow / w)
    const friction = config.friction ** w
    const push     = config.sidebarPush / w

    if (state.grabbed) {
      state.x += (state.tx - state.x) * follow
      state.y += (state.ty - state.y) * follow

      state.vx = state.vx * 0.6 + (state.x - prevX) * 0.4
      state.vy = state.vy * 0.6 + (state.y - prevY) * 0.4
    } else {
      measure(state)
      if (isInSidebar(state.x)) {
        state.vx -= push
        if (Math.abs(state.vx) < config.sidebarMinEscape) state.vx = -config.sidebarMinEscape
      }

      state.x += state.vx
      state.y += state.vy
      state.vx *= friction
      state.vy *= friction

      // limites
      const [cx, cy] = constrain(state, state.x, state.y)
      if (Math.abs(cx - state.x) > 5) state.vx = 0
      if (Math.abs(cy - state.y) > 5) state.vy = 0
      state.x = cx
      state.y = cy
    }

    instance.position.x = state.x
    instance.position.y = state.y
    onFrame(instance, state.grabbed)

    if (!state.grabbed && !isInSidebar(state.x) && Math.hypot(state.vx, state.vy) < config.minSpeed) {
      stopLoop(state)
      states.delete(instance.uid)
      onSettle(instance)
      return
    }
    state.requestAnimFrameId = requestAnimationFrame(() => tick(state))
  }

  // API - API - API - API - API - API - API - API - API - API - API - API - API - API

  /** debut drag curseur à (clientX, clientY) */
  function grab(instance, clientX, clientY) {
    const s = stateOf(instance)
    stopLoop(s)
    s.grabbed = true
    s.x = s.tx = instance.position.x
    s.y = s.ty = instance.position.y
    s.ox = clientX - instance.position.x
    s.oy = clientY - instance.position.y
    s.vx = 0
    s.vy = 0
    measure(s)
    s.requestAnimFrameId = requestAnimationFrame(() => tick(s))
  }

  function move(instance, event) {
    const s = states.get(instance.uid)
    if (!s || !s.grabbed) return
    s.tx = event.clientX - s.ox
    s.ty = event.clientY - s.oy
  }

  function release(instance) {
    const s = states.get(instance.uid)
    if (!s) return
    s.grabbed = false
    if (isInSidebar(s.x + s.vx * config.throwLookahead)) {
      stopLoop(s)
      states.delete(instance.uid)
      onDiscard(instance)
    }
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} power
   * @param {number} radius
   * @returns {number}
   */
  function explosion(x, y, power, radius) {
    if (!(power > 0) || !(radius > 0)) return 0
    let hit = 0

    for (const instance of getInstances()) {
      if (instance.pending) continue
      const element = getElement(instance)
      if (!element) continue
      if (states.get(instance.uid)?.grabbed) continue

      const rect = element.getBoundingClientRect()
      const dx = rect.left + rect.width / 2 - x
      const dy = rect.top + rect.height / 2 - y
      const dist = Math.hypot(dx, dy)
      if (dist >= radius) continue

      const falloff = (1 - dist / radius) ** config.explosionFalloff
      const weight = Math.max(0.1, getWeight(instance))
      const speed = (power * falloff) / weight
      if (speed < config.minSpeed) continue

      let ux, uy
      if (dist < 1) {
        const angle = Math.random() * Math.PI * 2
        ux = Math.cos(angle)
        uy = Math.sin(angle)
      } else {
        ux = dx / dist
        uy = dy / dist
      }

      const isNew = !states.has(instance.uid)
      const state = stateOf(instance)
      if (isNew) {
        state.x = instance.position.x
        state.y = instance.position.y
      }
      state.grabbed = false
      measure(state)
      state.vx += ux * speed
      state.vy += uy * speed
      if (!state.requestAnimFrameId) {
        state.requestAnimFrameId = requestAnimationFrame(() => tick(state))
      }
      hit++
    }
    return hit
  }

  function forget(instance) {
    const s = states.get(instance.uid)
    if (!s) return
    stopLoop(s)
    states.delete(instance.uid)
  }

  function dispose() {
    for (const s of states.values()) stopLoop(s)
    states.clear()
  }

  return { grab, move, release, explosion, forget, dispose }
}