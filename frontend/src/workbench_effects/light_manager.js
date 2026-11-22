// src/js/light_manager.js
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function initLightFlicker(
  setOpacity,
  { interval = 2000, shadowProba = 0.025, smoothing = 0.005 } = {},
) {
  let target = Math.random() * 0.2 + 0.8;
  let current = target;
  let shadowTimeout = null;

  setOpacity(current);

  // Choisit une nouvelle valeur cible toutes les 2s
  const targetTimer = setInterval(() => {
    if (Math.random() < shadowProba) {
      target = -1; // "ombre" : la lumière s'éteint
      shadowTimeout = setTimeout(() => {
        target = 2; // puis revient fort
      }, interval * 0.99);
    } else {
      target = Math.random() * 0.5 + 0.5;
    }
  }, interval);

  // Interpolation douce vers la cible
  const lerpTimer = setInterval(() => {
    current = lerp(current, target, smoothing);
    setOpacity(current);
  }, 10);

  return {
    // pour forcer manuellement la valeur (ex: slider)
    set(value) {
      current = value;
      setOpacity(current);
    },
    stop() {
      clearInterval(targetTimer);
      clearInterval(lerpTimer);
      clearTimeout(shadowTimeout);
    },
  };
}