// Ambient animated ocean bathymetry canvas: depth gradient, sun rays, marine snow,
// bubble bursts on descent, and subtle bioluminescence in the deep zones.

const DEPTH_PALETTES = [
  { depth: 0,    top: [14, 116, 134], bot: [6, 48, 72] },     // Sunlight
  { depth: 400,  top: [9, 68, 98],    bot: [5, 29, 52] },     // Twilight
  { depth: 1500, top: [7, 36, 62],    bot: [3, 16, 32] },     // Midnight
  { depth: 4000, top: [4, 20, 38],    bot: [2, 9, 19] },      // Abyssal
  { depth: 6500, top: [3, 12, 24],    bot: [1, 5, 11] },      // Hadal
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function samplePalette(depth) {
  if (depth <= DEPTH_PALETTES[0].depth) return DEPTH_PALETTES[0];
  const last = DEPTH_PALETTES[DEPTH_PALETTES.length - 1];
  if (depth >= last.depth) return last;

  for (let i = 0; i < DEPTH_PALETTES.length - 1; i += 1) {
    const a = DEPTH_PALETTES[i];
    const b = DEPTH_PALETTES[i + 1];
    if (depth >= a.depth && depth <= b.depth) {
      const t = (depth - a.depth) / (b.depth - a.depth);
      return {
        top: [
          Math.round(lerp(a.top[0], b.top[0], t)),
          Math.round(lerp(a.top[1], b.top[1], t)),
          Math.round(lerp(a.top[2], b.top[2], t)),
        ],
        bot: [
          Math.round(lerp(a.bot[0], b.bot[0], t)),
          Math.round(lerp(a.bot[1], b.bot[1], t)),
          Math.round(lerp(a.bot[2], b.bot[2], t)),
        ],
      };
    }
  }
  return DEPTH_PALETTES[0];
}

export function createOceanCanvas(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) {
    return { setDepth() {}, triggerDiveBurst() {} };
  }

  let width = 0;
  let height = 0;
  let currentDepth = 0;
  let targetDepth = 0;
  let frame = 0;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const motes = Array.from({ length: 46 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 2.1,
    speed: 0.00018 + Math.random() * 0.00045,
    drift: (Math.random() - 0.5) * 0.00025,
    alpha: 0.14 + Math.random() * 0.34,
    phase: Math.random() * Math.PI * 2,
    warm: Math.random() > 0.72,
  }));

  const bubbles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerDiveBurst(points = 30) {
    if (prefersReduced) return;
    const count = Math.min(34, Math.max(8, Math.round(points / 3)));
    for (let i = 0; i < count; i += 1) {
      bubbles.push({
        x: width * (0.15 + Math.random() * 0.7),
        y: height * (0.65 + Math.random() * 0.4),
        r: 2 + Math.random() * 5.2,
        vy: 1.4 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.9,
        life: 1,
      });
    }
  }

  function draw() {
    frame += 1;
    currentDepth = lerp(currentDepth, targetDepth, 0.045);

    const pal = samplePalette(currentDepth);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
    grad.addColorStop(1, `rgb(${pal.bot[0]}, ${pal.bot[1]}, ${pal.bot[2]})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle sunlit shafts near surface
    const rayAlpha = Math.max(0, 0.11 - (currentDepth / 1800) * 0.11);
    if (rayAlpha > 0.005) {
      ctx.save();
      for (let i = 0; i < 4; i += 1) {
        const sway = Math.sin(frame * 0.005 + i * 1.6) * 28;
        const x = width * (0.16 + i * 0.22) + sway;
        const rayGrad = ctx.createLinearGradient(x, 0, x - 90, height * 0.78);
        rayGrad.addColorStop(0, `rgba(170, 245, 240, ${rayAlpha})`);
        rayGrad.addColorStop(1, 'rgba(170, 245, 240, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(x - 45, 0);
        ctx.lineTo(x + 65, 0);
        ctx.lineTo(x - 10, height * 0.8);
        ctx.lineTo(x - 170, height * 0.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Drifting marine snow & deep bioluminescence
    const bioFactor = Math.min(1, Math.max(0, (currentDepth - 1200) / 3000));
    for (const m of motes) {
      if (!prefersReduced) {
        m.y -= m.speed * (1 + bioFactor * 0.25);
        m.x += m.drift;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }

      const pulse = 0.65 + 0.35 * Math.sin(frame * 0.025 + m.phase);
      const px = m.x * width;
      const py = m.y * height;

      if (bioFactor > 0.25 && m.warm) {
        ctx.fillStyle = `rgba(255, 198, 108, ${m.alpha * pulse * bioFactor * 0.9})`;
      } else if (bioFactor > 0.2) {
        ctx.fillStyle = `rgba(94, 234, 212, ${m.alpha * pulse})`;
      } else {
        ctx.fillStyle = `rgba(204, 242, 248, ${m.alpha * pulse * 0.7})`;
      }

      ctx.beginPath();
      ctx.arc(px, py, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising bubble bursts
    for (let i = bubbles.length - 1; i >= 0; i -= 1) {
      const b = bubbles[i];
      b.y -= b.vy;
      b.x += b.vx + Math.sin(frame * 0.08 + i) * 0.45;
      b.life -= 0.008;
      if (b.life <= 0 || b.y < -20) {
        bubbles.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(205, 245, 250, ${b.life * 0.52})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!prefersReduced) {
      window.requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  draw();

  return {
    setDepth(depth) {
      targetDepth = Math.max(0, Number(depth) || 0);
      if (prefersReduced) draw();
    },
    triggerDiveBurst,
  };
}
