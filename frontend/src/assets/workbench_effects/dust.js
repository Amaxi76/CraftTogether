const DUST_CONFIG = {
  // Densité
  count: 65,

  // Couleurs possibles
  colors: ["#e6d19e", "#f5d1c1", "#c2aa7c", "#d6c7ad"],

  // Opacité
  minOpacity: 0.1,
  maxOpacity: 0.4,

  // Taille des particules (pixels)
  minSize: 1,
  maxSize: 4,

  // Vitesse en pixels par frame
  minSpeed: 0.05,
  maxSpeed: 0.35,

  // Mouvement horizontal
  horizontalMovement: 0.25,

  // Durée de vie en frames
  minLifetime: 1500,
  maxLifetime: 3000,

  // Flou en pixels
  minBlur: 2,
  maxBlur: 6,

  // Temps de fondu (en proportion de la durée de vie)
  fadeDuration: 0.25,
};

export function initDust(canvas, config = DUST_CONFIG) {
  const ctx = canvas.getContext("2d");

  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  class DustParticle {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.clientHeight;
    }

    random(min, max) {
      return Math.random() * (max - min) + min;
    }

    reset() {
      this.x = Math.random() * canvas.clientWidth;
      this.y = canvas.clientHeight + Math.random() * 100;

      this.radius = this.random(config.minSize, config.maxSize);

      this.speed = this.random(config.minSpeed, config.maxSpeed);

      this.vx = (Math.random() - 0.5) * config.horizontalMovement;
      this.vy = -this.speed;

      this.phase = Math.random() * Math.PI * 2;
      this.frequency = this.random(0.005, 0.02);

      this.alpha = this.random(config.minOpacity, config.maxOpacity);

      this.age = Math.random() * 1000;

      this.lifetime = this.random(config.minLifetime, config.maxLifetime);

      this.blur = this.random(config.minBlur, config.maxBlur);

      this.color =
        config.colors[Math.floor(Math.random() * config.colors.length)];
    }

    update() {
      this.age++;

      this.x += this.vx + Math.sin(this.phase) * 0.15;
      this.y += this.vy;

      this.phase += this.frequency;

      if (
        this.age > this.lifetime ||
        this.y < -20 ||
        this.x < -20 ||
        this.x > canvas.clientWidth + 20
      ) {
        this.reset();
      }
    }

    draw() {
      const progress = this.age / this.lifetime;
      const fade = DUST_CONFIG.fadeDuration;

      const opacity = Math.min(progress / fade, (1 - progress) / fade, 1);

      ctx.save();

      ctx.globalAlpha = this.alpha * Math.max(0, opacity);
      ctx.filter = `blur(${this.blur}px)`;
      ctx.fillStyle = this.color;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function animateDust() {
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    particles.forEach((particle) => {
      particle.update();
      particle.draw();
    });

    rafId = requestAnimationFrame(animateDust);
  }

  // Démarrage
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  particles = Array.from({ length: config.count }, () => new DustParticle());
  animateDust();

  // Nettoyage
  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resizeCanvas);
  };
}
