// Full-viewport pixel-ocean bathymetry renderer & suspenseful dive-down animator.
// Zero external dependencies; scales cleanly for desktop, ultrawide, and mobile DPR.

const TIER_DEFS = [
  { id: 'plankton',   label: 'PLANKTON',          pts: 10,  offset: 100,  color: '#7fa6c2', fish: 'shrimp' },
  { id: 'too_clever', label: 'TOO CLEVER',        pts: 15,  offset: 150,  color: '#f0a843', fish: 'small'  },
  { id: 'schooler',   label: 'SCHOOLER',          pts: 30,  offset: 300,  color: '#3fe0ff', fish: 'school' },
  { id: 'rare',       label: 'RARE',              pts: 60,  offset: 600,  color: '#4bf5a8', fish: 'manta'  },
  { id: 'deep_cut',   label: 'DEEP CUT',          pts: 85,  offset: 850,  color: '#ff5c7c', fish: 'angler' },
  { id: 'krillion',   label: 'ONE IN A KRILLION', pts: 100, offset: 1000, color: '#ffe066', fish: 'krill'  },
];

const LANDMARKS = [
  { depth: 40,    side: 'right', text: 'recreational scuba limit' },
  { depth: 100,   side: 'left',  text: 'kelp forests thrive above' },
  { depth: 200,   side: 'right', text: 'most sunlight stops here' },
  { depth: 332,   side: 'right', text: 'deepest scuba dive ever - 332m' },
  { depth: 380,   side: 'left',  text: 'sperm whales hunt below here' },
  { depth: 530,   side: 'right', text: 'emperor penguins dive this deep' },
  { depth: 700,   side: 'left',  text: 'glass squid drift in silence' },
  { depth: 1000,  side: 'right', text: 'midnight zone - zero sunlight' },
  { depth: 1200,  side: 'left',  text: 'giant squid patrol these waters' },
  { depth: 1800,  side: 'right', text: 'colossal squid cruising depth' },
  { depth: 2250,  side: 'left',  text: 'cuvier beaked whales reach here' },
  { depth: 2990,  side: 'right', text: 'deepest recorded whale dive' },
  { depth: 3800,  side: 'left',  text: 'wreck of the Titanic - 3,800m' },
  { depth: 4000,  side: 'right', text: 'abyssal zone begins' },
  { depth: 4800,  side: 'left',  text: 'average ocean floor depth' },
  { depth: 5600,  side: 'right', text: 'black smoker hydrothermal vents' },
  { depth: 6000,  side: 'left',  text: 'hadal trench zone begins' },
  { depth: 7000,  side: 'right', text: 'pressure exceeds 700 atmospheres' },
  { depth: 8178,  side: 'left',  text: 'deepest snailfish filmed' },
  { depth: 9500,  side: 'right', text: 'trench walls narrow into darkness' },
  { depth: 10935, side: 'left',  text: 'Challenger Deep - deepest point' },
];

const WATER_PALETTES = [
  { depth: 0,    top: [22, 74, 114], bot: [11, 36, 62] },
  { depth: 280,  top: [16, 56, 92],  bot: [9, 28, 48] },
  { depth: 650,  top: [9, 30, 52],   bot: [6, 15, 28] },
  { depth: 1500, top: [7, 19, 35],   bot: [4, 10, 20] },
  { depth: 4000, top: [4, 12, 24],   bot: [2, 6, 13] },
  { depth: 7500, top: [2, 7, 16],    bot: [1, 4, 10] },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function sampleWater(depth) {
  if (depth <= WATER_PALETTES[0].depth) return WATER_PALETTES[0];
  const last = WATER_PALETTES[WATER_PALETTES.length - 1];
  if (depth >= last.depth) return last;
  for (let i = 0; i < WATER_PALETTES.length - 1; i += 1) {
    const a = WATER_PALETTES[i];
    const b = WATER_PALETTES[i + 1];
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
  return WATER_PALETTES[0];
}

// Suspenseful descent curve: slow break-away (12%), fast plunge, long cubic/quartic ease-out (40%)
function descentEase(u) {
  const t = clamp(u, 0, 1);
  if (t < 0.12) {
    const p = t / 0.12;
    return 0.045 * p * p;
  }
  if (t < 0.60) {
    const p = (t - 0.12) / 0.48;
    return 0.045 + 0.645 * (p * (1.12 - 0.12 * p));
  }
  const p = (t - 0.60) / 0.40;
  return 0.69 + 0.31 * (1 - Math.pow(1 - p, 3.3));
}

function drawNotchedRect(ctx, x, y, w, h, cut = 5) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

export function createOceanCanvas(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) {
    return {
      setPhase() {},
      snapToDepth() {},
      setCameraDepth() {},
      playDive() { return Promise.resolve(); },
      playMissPuff() {},
      clearReveal() {},
      getRevealAnchorY() { return window.innerHeight * 0.5; },
    };
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let phase = 'title'; // 'title' | 'prompt' | 'diving' | 'reveal' | 'report'
  let cameraDepth = 0;
  let targetCameraDepth = 0;
  let youDepth = 0;
  let roundStartDepth = 0;
  let timeSec = 0;
  let lastTs = 0;

  // Ambient entities
  const clouds = [
    { x: 0.03, y: 0.11, w: 120, h: 28, speed: 0.0022 },
    { x: 0.44, y: 0.05, w: 230, h: 48, speed: 0.0014 },
    { x: 0.88, y: 0.12, w: 190, h: 36, speed: 0.0018 },
    { x: 0.25, y: 0.01, w: 180, h: 22, speed: 0.0010 },
  ];

  const fish = Array.from({ length: 14 }, (_, idx) => ({
    x: Math.random(),
    depth: 35 + idx * 95 + (Math.random() - 0.5) * 40,
    speed: (0.006 + Math.random() * 0.014) * (Math.random() > 0.5 ? 1 : -1),
    size: 1.5 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
  }));

  const deepFish = Array.from({ length: 10 }, (_, idx) => ({
    x: Math.random(),
    depth: 1300 + idx * 650 + Math.random() * 200,
    speed: (0.005 + Math.random() * 0.011) * (Math.random() > 0.5 ? 1 : -1),
    size: 1.6 + Math.random() * 1.8,
  }));

  const snow = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() > 0.65 ? 2 : 1,
    alpha: 0.10 + Math.random() * 0.25,
    speed: 0.006 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    bio: Math.random() > 0.78,
  }));

  const bubbles = []; // world-space or screen-space open-circle bubbles
  const tierPulses = {}; // tierId -> timestamp remaining (0..1)
  let crossedSet = new Set();

  // Active dive/reveal state
  let activeDive = null;
  let revealState = null;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getPxPerMeter() {
    return clamp(height / 430, 1.25, 2.25);
  }

  function getAnchorY() {
    if (phase === 'title') return height * 0.58;
    const t = clamp(cameraDepth / 180, 0, 1);
    return lerp(height * 0.27, height * 0.50, t);
  }

  function depthToY(d) {
    return getAnchorY() + (d - cameraDepth) * getPxPerMeter();
  }

  function spawnBubble(worldXFrac, worldDepth, opts = {}) {
    if (bubbles.length > 260) bubbles.shift();
    bubbles.push({
      xFrac: worldXFrac,
      xOffset: opts.xOffset || 0,
      depth: worldDepth,
      r: opts.r ?? (1.6 + Math.random() * 2.8),
      vyDepth: opts.vyDepth ?? (18 + Math.random() * 34), // rises upward (decreases depth)
      vx: opts.vx ?? ((Math.random() - 0.5) * 28),
      life: 1,
      decay: opts.decay ?? (0.28 + Math.random() * 0.26),
      color: opts.color || 'rgba(195, 240, 255, 0.78)',
      filled: Boolean(opts.filled),
    });
  }

  function spawnBurstAt(centerDepth, color, count = 46) {
    for (let i = 0; i < count; i += 1) {
      const spreadX = (Math.random() - 0.5) * 140;
      const spreadD = (Math.random() - 0.5) * 26;
      const isHighlight = i % 5 === 0;
      spawnBubble(0.5, centerDepth + spreadD, {
        xOffset: spreadX * 0.55 + (Math.random() - 0.5) * 18,
        r: isHighlight ? 2.4 + Math.random() * 3.0 : 1.5 + Math.random() * 2.4,
        vyDepth: 20 + Math.random() * 48,
        vx: spreadX * 0.35,
        decay: 0.16 + Math.random() * 0.18,
        color: isHighlight ? color : 'rgba(205, 242, 255, 0.76)',
        filled: i % 11 === 0,
      });
    }
  }

  // Pixel art: fishing boat silhouette rocking on waterline
  function drawFishingBoat(cx, waterlineY) {
    const p = width < 640 ? 3 : 4;
    const bob = Math.sin(timeSec * 1.45) * 2.6;
    const tilt = Math.sin(timeSec * 1.15 + 0.6) * 0.025;

    ctx.save();
    ctx.translate(cx, waterlineY + bob + 2);
    ctx.rotate(tilt);

    ctx.fillStyle = '#0e1b29';
    // Hull
    ctx.fillRect(-13 * p, -2 * p, 24 * p, 3 * p);
    ctx.fillRect(-12 * p, 1 * p, 22 * p, 2 * p);
    ctx.fillRect(-10 * p, 3 * p, 18 * p, 1 * p);
    // Bow flare on right
    ctx.fillRect(10 * p, -4 * p, 3 * p, 3 * p);
    ctx.fillRect(12 * p, -5 * p, 3 * p, 2 * p);
    // Stern cabin edge on left
    ctx.fillRect(-14 * p, -4 * p, 3 * p, 2 * p);
    // Cabin / wheelhouse
    ctx.fillRect(-4 * p, -8 * p, 9 * p, 6 * p);
    ctx.fillRect(-5 * p, -9 * p, 11 * p, 1 * p);
    // Cabin rear deck
    ctx.fillRect(-9 * p, -5 * p, 5 * p, 3 * p);
    // Smokestack
    ctx.fillRect(-8 * p, -8 * p, 2 * p, 3 * p);
    // Mast
    ctx.fillRect(-1 * p, -18 * p, 2 * p, 10 * p);
    // Tiny cabin windows
    ctx.fillStyle = '#33536e';
    ctx.fillRect(-2 * p, -6 * p, 2 * p, 2 * p);
    ctx.fillRect(1.5 * p, -6 * p, 2 * p, 2 * p);

    // Waving coral-pink pennant flag (matches reference!)
    const wave1 = Math.sin(timeSec * 4.2) * 0.8 * p;
    const wave2 = Math.sin(timeSec * 4.2 - 1.1) * 1.1 * p;
    ctx.fillStyle = '#ff5475';
    ctx.fillRect(-1 * p, -17 * p, -3 * p, 4 * p);
    ctx.fillRect(-4 * p, -16.8 * p + wave1 * 0.25, -2.5 * p, 3 * p);
    ctx.fillRect(-6.5 * p, -16.5 * p + wave2 * 0.35, -1.5 * p, 1.5 * p);

    // Subtle crisp top highlight on flag
    ctx.fillStyle = '#ff8ea5';
    ctx.fillRect(-1 * p, -17 * p, -3 * p, 0.8 * p);

    ctx.restore();
  }

  // Pixel art: iconic glowing red krill sprite
  function drawPixelKrill(cx, cy, scale = 3, bobAmp = 3, flip = false) {
    const by = cy + Math.sin(timeSec * 2.5) * bobAmp;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(by));
    if (flip) ctx.scale(-1, 1);

    // Soft coral radial glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, scale * 9.5);
    glow.addColorStop(0, 'rgba(255, 65, 105, 0.38)');
    glow.addColorStop(0.55, 'rgba(255, 65, 105, 0.12)');
    glow.addColorStop(1, 'rgba(255, 65, 105, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, scale * 9.5, 0, Math.PI * 2);
    ctx.fill();

    const p = scale;
    // Antennae swaying slightly
    const ant = Math.sin(timeSec * 4.5) * 0.6;
    ctx.fillStyle = '#ff8fa3';
    ctx.fillRect(1 * p, -4 * p, 3 * p, 0.8 * p);
    ctx.fillRect(3.5 * p, (-4.8 + ant) * p, 2 * p, 0.8 * p);
    ctx.fillRect(2 * p, -2.5 * p, 2.5 * p, 0.7 * p);

    // Curved shrimp/krill body segments
    ctx.fillStyle = '#ff365e';
    ctx.fillRect(-3 * p, -2 * p, 5 * p, 2 * p);
    ctx.fillRect(-4 * p, 0 * p, 3 * p, 2 * p);
    ctx.fillRect(-3 * p, 2 * p, 4 * p, 2 * p);
    ctx.fillRect(-1 * p, 3 * p, 4 * p, 1.8 * p);

    // Head
    ctx.fillStyle = '#ff5276';
    ctx.fillRect(0 * p, -3 * p, 3 * p, 2.5 * p);

    // Tail fan
    ctx.fillStyle = '#ff7290';
    ctx.fillRect(2.5 * p, 2.6 * p, 2 * p, 1.6 * p);
    ctx.fillRect(3.8 * p, 1.8 * p, 1.2 * p, 1.2 * p);

    // Belly highlight
    ctx.fillStyle = '#ffd1dc';
    ctx.fillRect(-2 * p, -1 * p, 3 * p, 1 * p);
    ctx.fillRect(-2.5 * p, 1 * p, 1.8 * p, 1.2 * p);

    // Tiny legs
    ctx.fillStyle = '#ffa3b6';
    ctx.fillRect(0 * p, 0.5 * p, 1 * p, 1.5 * p);
    ctx.fillRect(1.2 * p, -0.2 * p, 1 * p, 1.5 * p);

    // Dark eye
    ctx.fillStyle = '#09111c';
    ctx.fillRect(1.5 * p, -2.2 * p, 1 * p, 1 * p);

    ctx.restore();
  }

  // Pixel art: tiny fish icon for tier lines & burst reveal
  function drawTierIcon(x, y, type, color, scale = 2) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = color;
    const p = scale;
    if (type === 'krill') {
      ctx.fillRect(-2 * p, -1.5 * p, 4 * p, 3 * p);
      ctx.fillRect(-3.5 * p, -0.5 * p, 1.5 * p, 1.5 * p);
      ctx.fillRect(2 * p, -1 * p, 1.5 * p, 2 * p);
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(-1 * p, -1 * p, 1 * p, 1 * p);
    } else if (type === 'manta') {
      ctx.fillRect(-3 * p, -0.5 * p, 6 * p, 1.5 * p);
      ctx.fillRect(-1 * p, -2 * p, 2 * p, 4 * p);
      ctx.fillRect(3 * p, 0, 2 * p, 0.8 * p);
    } else if (type === 'angler') {
      ctx.fillRect(-2.5 * p, -1.5 * p, 4.5 * p, 3 * p);
      ctx.fillRect(2 * p, -1 * p, 1.5 * p, 2 * p);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-3 * p, -2.8 * p, 1.2 * p, 1.2 * p);
    } else {
      ctx.fillRect(-2.5 * p, -1 * p, 4 * p, 2 * p);
      ctx.fillRect(-1.5 * p, -1.8 * p, 2 * p, 3.6 * p);
      ctx.fillRect(1.5 * p, -1.5 * p, 1.2 * p, 3 * p);
    }
    ctx.restore();
  }

  // Pixel art: ambient silhouette fish
  function drawSilhouetteFish(x, y, size, dir, color = 'rgba(5, 16, 29, 0.72)') {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(dir, 1);
    ctx.fillStyle = color;
    const p = size;
    ctx.fillRect(-3 * p, -1.2 * p, 5 * p, 2.4 * p);
    ctx.fillRect(-1.8 * p, -2 * p, 3 * p, 4 * p);
    ctx.fillRect(2.2 * p, -1 * p, 1.5 * p, 2 * p);
    ctx.fillRect(-4.5 * p, -1.8 * p, 1.5 * p, 1.2 * p);
    ctx.fillRect(-4.5 * p, 0.6 * p, 1.5 * p, 1.2 * p);
    ctx.restore();
  }

  function drawSky(waterlineY) {
    if (waterlineY <= 0) return;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterlineY);
    skyGrad.addColorStop(0, '#c6dfee');
    skyGrad.addColorStop(0.55, '#deeff7');
    skyGrad.addColorStop(1, '#eef7fb');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, waterlineY + 12);

    // Top-right warm sun glow
    const sunGrad = ctx.createRadialGradient(
      width * 0.85,
      height * 0.04,
      10,
      width * 0.85,
      height * 0.04,
      Math.max(width, height) * 0.34
    );
    sunGrad.addColorStop(0, 'rgba(255, 240, 175, 0.52)');
    sunGrad.addColorStop(0.45, 'rgba(255, 242, 195, 0.16)');
    sunGrad.addColorStop(1, 'rgba(255, 242, 195, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, waterlineY + 10);

    // Stepped pixel clouds (only show nicely on title & upper surface)
    for (const c of clouds) {
      const cx = ((c.x + timeSec * c.speed) % 1.28 - 0.14) * width;
      const cy = c.y * height - (phase === 'title' ? 0 : Math.max(0, cameraDepth * 1.4));
      if (cy + c.h > waterlineY - 12 || cy + c.h < 0) continue;
      const w = c.w;
      const h = c.h;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(Math.round(cx + w * 0.18), Math.round(cy), Math.round(w * 0.52), Math.round(h * 0.42));
      ctx.fillRect(Math.round(cx + w * 0.08), Math.round(cy + h * 0.25), Math.round(w * 0.78), Math.round(h * 0.46));
      ctx.fillRect(Math.round(cx), Math.round(cy + h * 0.55), Math.round(w), Math.round(h * 0.45));
      // Soft cool underside
      ctx.fillStyle = 'rgba(195, 222, 236, 0.45)';
      ctx.fillRect(Math.round(cx), Math.round(cy + h * 0.85), Math.round(w), Math.round(h * 0.15));
    }

    // Subtle crisp 3px horizontal scanline texture across the overcast sky
    ctx.fillStyle = 'rgba(30, 72, 100, 0.032)';
    for (let y = 0; y < waterlineY; y += 3) {
      ctx.fillRect(0, y, width, 1);
    }

    // Pale aqua horizon shimmer behind waves
    ctx.fillStyle = '#9dd4cd';
    ctx.fillRect(0, Math.round(waterlineY - 6), width, 12);
  }

  function drawWaterSurfaceAndBody(waterlineY) {
    const bodyStart = Math.max(0, waterlineY);
    const pal = sampleWater(cameraDepth + 120);
    const wGrad = ctx.createLinearGradient(0, bodyStart, 0, height);
    wGrad.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
    wGrad.addColorStop(1, `rgb(${pal.bot[0]}, ${pal.bot[1]}, ${pal.bot[2]})`);
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, bodyStart, width, height - bodyStart + 4);

    // Sharp stepped dark-shelf band around 460m (gives that iconic Krillion transition!)
    const shelfY = depthToY(465);
    if (shelfY < height) {
      const sy = Math.max(0, Math.round(shelfY));
      ctx.fillStyle = 'rgba(3, 8, 16, 0.62)';
      ctx.fillRect(0, sy, width, height - sy + 4);
      // Slight horizon ridge line
      ctx.fillStyle = 'rgba(110, 175, 215, 0.09)';
      ctx.fillRect(0, sy, width, 2);

      // Pixel kelp/coral silhouette on the left at ~465m
      const kx = Math.round(width * 0.055);
      const p = width < 640 ? 6 : 8;
      ctx.fillStyle = 'rgba(3, 7, 14, 0.86)';
      // Main frond cluster
      ctx.fillRect(kx, sy - 6 * p, p, 6 * p);
      ctx.fillRect(kx + p, sy - 4 * p, p, 4 * p);
      ctx.fillRect(kx - p, sy - 5 * p, p, 3 * p);
      ctx.fillRect(kx + 2 * p, sy - 2 * p, p, 2 * p);
      ctx.fillRect(kx - 2 * p, sy - 2 * p, p, 2 * p);
      ctx.fillRect(kx + 3 * p, sy - 8 * p, p, 8 * p);
      ctx.fillRect(kx + 4 * p, sy - 6 * p, p, 4 * p);
      ctx.fillRect(kx + 5 * p, sy - 3 * p, p, 3 * p);
      // Small rocky outcrop on right
      const rx = Math.round(width * 0.90);
      ctx.fillRect(rx, sy - 2 * p, 6 * p, 2 * p);
      ctx.fillRect(rx + p, sy - 3 * p, 4 * p, p);
      ctx.fillRect(rx + 2 * p, sy - 4 * p, 2 * p, p);
    }

    // Shipwreck silhouette near 3800m
    const wreckY = depthToY(3820);
    if (wreckY > -80 && wreckY < height + 80) {
      ctx.save();
      ctx.translate(width * 0.14, wreckY);
      ctx.rotate(-0.08);
      ctx.fillStyle = 'rgba(8, 18, 30, 0.65)';
      ctx.fillRect(-52, -16, 104, 22);
      ctx.fillRect(-30, -34, 24, 18);
      ctx.fillRect(10, -42, 6, 26);
      ctx.restore();
    }

    // Diagonal pixel-stepped sunbeams from surface down to ~850m
    const sunFade = clamp(1 - (cameraDepth - 60) / 860, 0, 1);
    if (sunFade > 0.03 && phase !== 'title') {
      const topY = Math.max(0, waterlineY + 4);
      ctx.save();
      for (let i = 0; i < 4; i += 1) {
        const sway = Math.sin(timeSec * 0.35 + i * 1.9) * 20;
        const xTop = width * (0.31 + i * 0.13) + sway;
        const spread = 55 + i * 10;
        const slant = -110 - i * 18;
        const beamH = height - topY;
        const bGrad = ctx.createLinearGradient(xTop, topY, xTop + slant, topY + beamH);
        bGrad.addColorStop(0, `rgba(145, 220, 250, ${0.072 * sunFade})`);
        bGrad.addColorStop(0.55, `rgba(115, 195, 235, ${0.038 * sunFade})`);
        bGrad.addColorStop(1, 'rgba(115, 195, 235, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.moveTo(xTop, topY);
        ctx.lineTo(xTop + spread, topY);
        ctx.lineTo(xTop + spread + slant * 1.15, height);
        ctx.lineTo(xTop + slant * 1.15, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Faint scanlines in deep water for cohesive pixel aesthetic
    ctx.fillStyle = 'rgba(255, 255, 255, 0.014)';
    for (let y = Math.round(bodyStart); y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }

    // Gentle undulating dark-blue waterline waves when surface is in view
    if (waterlineY > -40 && waterlineY < height + 40) {
      ctx.save();
      // Back wave crest
      ctx.fillStyle = '#18537f';
      ctx.beginPath();
      ctx.moveTo(0, waterlineY + 18);
      for (let x = 0; x <= width + 24; x += 24) {
        const wy = waterlineY + Math.sin(x * 0.014 + timeSec * 1.2) * 5;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(width, waterlineY + 26);
      ctx.lineTo(0, waterlineY + 26);
      ctx.closePath();
      ctx.fill();

      // Foreground darker shelf wave
      ctx.fillStyle = '#0f3859';
      ctx.beginPath();
      ctx.moveTo(0, waterlineY + 40);
      for (let x = 0; x <= width + 24; x += 24) {
        const wy = waterlineY + 12 + Math.sin(x * 0.012 - timeSec * 0.9 + 1.5) * 4;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(width, waterlineY + 46);
      ctx.lineTo(0, waterlineY + 46);
      ctx.closePath();
      ctx.fill();

      // Subtle vignette band right below title waves for crisp white button legibility
      if (phase === 'title') {
        const vGrad = ctx.createLinearGradient(0, waterlineY + 18, 0, height);
        vGrad.addColorStop(0, 'rgba(7, 26, 46, 0.0)');
        vGrad.addColorStop(0.55, 'rgba(4, 13, 25, 0.72)');
        vGrad.addColorStop(1, 'rgba(3, 8, 15, 0.94)');
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, waterlineY + 18, width, height - waterlineY);
      }
      ctx.restore();
    }
  }

  function drawOceanLandmarks() {
    if (phase === 'title') return;
    ctx.save();
    ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    const showText = width >= 540;

    for (const lm of LANDMARKS) {
      const y = Math.round(depthToY(lm.depth));
      if (y < 40 || y > height - 40) continue;
      // Fade cleanly if behind top HUD
      const alpha = clamp((y - 48) / 48, 0, 1) * clamp((height - 40 - y) / 48, 0, 1) * 0.42;
      if (alpha <= 0.02 || !showText) continue;

      ctx.strokeStyle = `rgba(170, 205, 225, ${alpha * 0.65})`;
      ctx.fillStyle = `rgba(182, 214, 232, ${alpha})`;
      ctx.lineWidth = 1;

      if (lm.side === 'right') {
        const xEnd = width - 48;
        ctx.textAlign = 'right';
        ctx.fillText(lm.text, xEnd - 18, y);
        ctx.beginPath();
        ctx.moveTo(xEnd - 12, y);
        ctx.lineTo(xEnd + 6, y);
        ctx.stroke();
      } else {
        const xStart = 36;
        ctx.textAlign = 'left';
        ctx.beginPath();
        ctx.moveTo(xStart, y);
        ctx.lineTo(xStart + 18, y);
        ctx.stroke();
        ctx.fillText(lm.text, xStart + 24, y);
      }
    }
    ctx.restore();
  }

  function drawDepthRuler() {
    if (phase === 'title' || width < 440) return;
    const xLine = width - 10;
    const pxM = getPxPerMeter();
    const minD = Math.max(0, Math.floor((cameraDepth - getAnchorY() / pxM) / 20) * 20);
    const maxD = Math.ceil((cameraDepth + (height - getAnchorY()) / pxM) / 20) * 20;

    ctx.save();
    ctx.strokeStyle = 'rgba(130, 180, 210, 0.24)';
    ctx.fillStyle = 'rgba(155, 198, 222, 0.48)';
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    ctx.beginPath();
    ctx.moveTo(xLine, 0);
    ctx.lineTo(xLine, height);
    ctx.stroke();

    // Live coral "YOU ◄" marker tracking current depth
    const youY = Math.round(depthToY(youDepth));

    for (let d = minD; d <= maxD; d += 20) {
      const y = Math.round(depthToY(d));
      if (y < 14 || y > height - 14) continue;
      const isMajor = d % 100 === 0;
      const tickW = isMajor ? 9 : 4;
      ctx.strokeStyle = isMajor ? 'rgba(150, 200, 228, 0.42)' : 'rgba(130, 180, 210, 0.20)';
      ctx.beginPath();
      ctx.moveTo(xLine - tickW, y);
      ctx.lineTo(xLine, y);
      ctx.stroke();

      if (isMajor && d >= 0 && Math.abs(y - youY) >= 15) {
        const label = d === 0 ? '0m' : `-${d.toLocaleString()}m`;
        ctx.fillText(label, xLine - 13, y);
      }
    }

    if (youY >= 14 && youY <= height - 14) {
      ctx.fillStyle = 'rgba(5, 14, 24, 0.85)';
      ctx.fillRect(xLine - 44, youY - 7, 27, 14);
      ctx.fillStyle = '#ff5c7c';
      ctx.fillRect(xLine - 16, youY - 1, 16, 2);
      ctx.beginPath();
      ctx.moveTo(xLine - 2, youY - 4);
      ctx.lineTo(xLine - 8, youY);
      ctx.lineTo(xLine - 2, youY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.font = 'bold 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('YOU', xLine - 20, youY);
    }

    ctx.restore();
  }

  function drawTierLines() {
    if (phase !== 'diving' && phase !== 'reveal') return;
    const base = activeDive ? activeDive.startDepth : roundStartDepth;

    ctx.save();
    ctx.font = 'bold 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'right';

    for (const tier of TIER_DEFS) {
      const y = Math.round(depthToY(base + tier.offset));
      if (y < 24 || y > height - 24) continue;

      const isLanded = revealState && revealState.tierId === tier.id;
      const pulse = tierPulses[tier.id] || 0;
      const lineAlpha = isLanded ? 0.92 : clamp(0.42 + pulse * 0.55, 0.35, 1);

      ctx.save();
      ctx.strokeStyle = tier.color;
      ctx.globalAlpha = lineAlpha;
      ctx.lineWidth = isLanded ? 1.8 : 1.1;
      ctx.setLineDash(isLanded ? [6, 5] : [4, 5]);
      ctx.beginPath();
      ctx.moveTo(width * 0.25, y);
      ctx.lineTo(width * 0.72, y);
      ctx.stroke();
      ctx.restore();

      // Right-aligned tier icon + name · points (matches reference!)
      const labelX = width < 640 ? width - 22 : width * 0.715;
      if (pulse > 0.05) {
        ctx.save();
        ctx.shadowColor = tier.color;
        ctx.shadowBlur = 12 * pulse;
        ctx.fillStyle = tier.color;
        ctx.globalAlpha = 0.95;
        ctx.fillText(`${tier.label} · ${tier.pts}`, labelX, y - 5);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = isLanded ? 0.95 : 0.72;
        ctx.fillStyle = tier.color;
        const text = `${tier.label} · ${tier.pts}`;
        ctx.fillText(text, labelX, y - 5);
        const tw = ctx.measureText(text).width;
        drawTierIcon(labelX - tw - 12, y - 9, tier.fish, tier.color, 1.5);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawPlaque() {
    if (!activeDive) return;
    const d = activeDive.currentDepth;
    const cy = depthToY(d);
    const cx = width * 0.5;

    // Beat 1 micro-jitter right before ballast drops
    let jitterX = 0;
    let jitterY = 0;
    let rot = -0.19; // ~ -11 deg like reference image_3.png
    if (activeDive.stage === 'lock') {
      const p = clamp(activeDive.elapsed / activeDive.lockMs, 0, 1);
      rot = lerp(-0.08, -0.19, p);
      if (p > 0.65 && !prefersReduced) {
        const amp = (p - 0.65) * 4.2;
        jitterX = Math.sin(timeSec * 65) * amp;
        jitterY = Math.cos(timeSec * 72) * (amp * 0.6);
      }
    } else {
      // Gentle underwater wobble as it plunges through currents
      rot = -0.19 + Math.sin(timeSec * 5.2) * 0.04;
    }

    const label = `"${activeDive.answer.toUpperCase()}" ▼`;
    ctx.save();
    ctx.translate(Math.round(cx + jitterX), Math.round(cy + jitterY));
    ctx.rotate(rot);

    ctx.font = `bold ${width < 520 ? 15 : 19}px "Silkscreen", "JetBrains Mono", monospace`;
    const metrics = ctx.measureText(label);
    const padX = width < 520 ? 16 : 22;
    const pw = Math.min(width - 64, Math.max(150, metrics.width + padX * 2));
    const ph = width < 520 ? 44 : 52;

    // Soft cyan/tier backlight aura
    const glowColor = activeDive.stage === 'drop' && activeDive.crossedCount >= 3
      ? activeDive.tierColor
      : '#3fe0ff';
    const aura = ctx.createRadialGradient(0, -14, 4, 0, -10, pw * 0.68);
    aura.addColorStop(0, glowColor === '#3fe0ff' ? 'rgba(63, 224, 255, 0.28)' : 'rgba(255, 224, 102, 0.24)');
    aura.addColorStop(1, 'rgba(63, 224, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -12, pw * 0.68, 0, Math.PI * 2);
    ctx.fill();

    // Dark pixel-notched plaque body
    drawNotchedRect(ctx, -pw / 2, -ph / 2, pw, ph, 6);
    ctx.fillStyle = 'rgba(13, 25, 42, 0.96)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(90, 150, 185, 0.35)';
    ctx.stroke();

    // Plaque label
    ctx.fillStyle = '#d7e6f2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1, pw - 20);

    ctx.restore();

    // Red pixel krill clinging right next to bottom-left corner of the tilted plaque!
    drawPixelKrill(cx - pw * 0.16 + jitterX, cy + ph * 0.35 + jitterY, width < 520 ? 2.6 : 3.1, 1.5, false);
  }

  function drawRevealBurstIcon() {
    if (!revealState || phase !== 'reveal') return;
    const cy = depthToY(revealState.landDepth);
    const tier = TIER_DEFS.find((t) => t.id === revealState.tierId) || TIER_DEFS[2];

    // Glowing pixel fish hovering right above the landed line (matches image_2.png!)
    ctx.save();
    ctx.shadowColor = tier.color;
    ctx.shadowBlur = 18;
    drawTierIcon(width * 0.495, cy - 34 + Math.sin(timeSec * 3.1) * 3, tier.fish, tier.color, width < 520 ? 3.5 : 4.4);
    ctx.restore();

    // Red pixel krill hovering gently to the left of the burst
    drawPixelKrill(width * 0.45, cy - 22, width < 520 ? 2.4 : 2.9, 2.5, false);
  }

  function drawMarineSnowAndFish(dt) {
    if (phase === 'title') {
      // Very faint silhouettes in deep title water
      for (let i = 0; i < 3; i += 1) {
        const f = fish[i];
        f.x = (f.x + f.speed * dt + 1.2) % 1.2;
        const fx = (f.x - 0.1) * width;
        const fy = height * (0.72 + i * 0.08);
        drawSilhouetteFish(fx, fy, f.size * 1.4, f.speed > 0 ? -1 : 1, 'rgba(3, 11, 20, 0.55)');
      }
      return;
    }

    // Drifting ambient fish schools
    for (const f of fish) {
      f.x = (f.x + f.speed * dt + 1.2) % 1.2;
      const y = depthToY(f.depth);
      if (y < 20 || y > height - 20) continue;
      if (cameraDepth > 900) continue;
      drawSilhouetteFish((f.x - 0.1) * width, y, f.size * 1.35, f.speed > 0 ? -1 : 1);
    }

    // Deep abyssal silhouettes
    for (const f of deepFish) {
      f.x = (f.x + f.speed * dt + 1.2) % 1.2;
      const y = depthToY(f.depth);
      if (y < 20 || y > height - 20) continue;
      drawSilhouetteFish((f.x - 0.1) * width, y, f.size * 1.5, f.speed > 0 ? -1 : 1, 'rgba(63, 224, 255, 0.14)');
    }

    // Marine snow & deep bioluminescent specks
    for (const m of snow) {
      m.y = (m.y + m.speed * dt) % 1;
      const sx = (m.x + Math.sin(timeSec * 0.4 + m.phase) * 0.01) * width;
      const sy = m.y * height;
      if (sy < depthToY(0) + 4) continue;
      const bioBoost = cameraDepth > 1000 && m.bio ? 0.5 + 0.5 * Math.sin(timeSec * 2.4 + m.phase) : 0;
      ctx.fillStyle = bioBoost > 0.15
        ? `rgba(75, 245, 168, ${m.alpha * 0.8 + bioBoost * 0.25})`
        : `rgba(180, 220, 245, ${m.alpha})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), m.size, m.size);
    }
  }

  function drawBubbles(dt) {
    for (let i = bubbles.length - 1; i >= 0; i -= 1) {
      const b = bubbles[i];
      b.life -= b.decay * dt;
      b.depth -= b.vyDepth * dt;
      b.xOffset += b.vx * dt;
      if (b.life <= 0) {
        bubbles.splice(i, 1);
        continue;
      }
      const x = width * b.xFrac + b.xOffset;
      const y = depthToY(b.depth);
      if (y < -20 || y > height + 20) continue;
      ctx.save();
      ctx.globalAlpha = clamp(b.life, 0, 1);
      ctx.beginPath();
      ctx.arc(Math.round(x), Math.round(y), b.r, 0, Math.PI * 2);
      if (b.filled) {
        ctx.fillStyle = b.color;
        ctx.fill();
      } else {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function tickAnimation(dt) {
    // Decay tier highlight pulses
    for (const key of Object.keys(tierPulses)) {
      tierPulses[key] = Math.max(0, tierPulses[key] - dt * 1.45);
    }

    if (activeDive) {
      activeDive.elapsed += dt * 1000;
      if (activeDive.stage === 'lock') {
        // Gentle tension bubbles rising off top edge of locked plaque
        if (Math.random() < dt * 18) {
          spawnBubble(0.5, activeDive.startDepth - 10, {
            xOffset: (Math.random() - 0.5) * 44,
            r: 1.5 + Math.random() * 2.2,
            vyDepth: 26 + Math.random() * 24,
            decay: 0.72,
          });
        }
        if (activeDive.elapsed >= activeDive.lockMs) {
          activeDive.stage = 'drop';
          activeDive.elapsed = 0;
          activeDive.onLock?.();
        }
      } else if (activeDive.stage === 'drop') {
        const u = clamp(activeDive.elapsed / activeDive.dropMs, 0, 1);
        const eased = descentEase(u);
        const prevDepth = activeDive.currentDepth;
        activeDive.currentDepth = activeDive.startDepth + activeDive.sinkMeters * eased;
        youDepth = activeDive.currentDepth;
        cameraDepth = lerp(cameraDepth, activeDive.currentDepth, prefersReduced ? 1 : 0.16);
        targetCameraDepth = activeDive.currentDepth;

        // Streaming pixel bubbles trailing up behind the plunging plaque
        const bubbleRate = u < 0.75 ? 48 : 24;
        if (!prefersReduced && Math.random() < dt * bubbleRate) {
          spawnBubble(0.5, activeDive.currentDepth - 12, {
            xOffset: (Math.random() - 0.5) * 76,
            r: 1.5 + Math.random() * 3.1,
            vyDepth: 14 + Math.random() * 36,
            decay: 0.34 + Math.random() * 0.25,
          });
        }

        // Check threshold crossings!
        for (let i = 0; i < TIER_DEFS.length; i += 1) {
          const tier = TIER_DEFS[i];
          const threshold = activeDive.startDepth + tier.offset;
          if (!crossedSet.has(tier.id) && activeDive.currentDepth >= threshold && threshold <= activeDive.targetDepth + 2) {
            crossedSet.add(tier.id);
            tierPulses[tier.id] = 1;
            activeDive.crossedCount = i + 1;
            activeDive.onCrossTier?.(i, tier);
            // Scatter celebratory micro-bubbles along crossed line
            for (let k = 0; k < 6; k += 1) {
              spawnBubble(0.32 + Math.random() * 0.36, threshold, {
                r: 1.4 + Math.random() * 2,
                vyDepth: 16 + Math.random() * 20,
                decay: 0.5,
                color: tier.color,
              });
            }
          }
        }

        if (Math.round(prevDepth) !== Math.round(activeDive.currentDepth)) {
          activeDive.onDepthTick?.(Math.round(activeDive.currentDepth));
        }

        if (u >= 1) {
          const done = activeDive;
          const landDepth = done.targetDepth;
          activeDive = null;
          youDepth = landDepth;
          cameraDepth = landDepth;
          targetCameraDepth = landDepth;
          phase = 'reveal';
          revealState = {
            tierId: done.tierId,
            landDepth,
            tierColor: done.tierColor,
          };
          spawnBurstAt(landDepth - 6, done.tierColor, prefersReduced ? 12 : 48);
          done.onDepthTick?.(Math.round(landDepth));
          done.onLand?.();
          done.resolve?.();
        }
      }
    } else {
      cameraDepth = lerp(cameraDepth, targetCameraDepth, prefersReduced ? 1 : 0.08);
    }
  }

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    timeSec += dt;

    tickAnimation(dt);

    const waterlineY = phase === 'title' ? Math.round(height * 0.58) : depthToY(0);
    drawSky(waterlineY);
    drawWaterSurfaceAndBody(waterlineY);

    // Fishing boat rests right on the waterline
    if (waterlineY > -90 && waterlineY < height + 40) {
      const boatX = phase === 'title' ? width * 0.29 : width * 0.295;
      drawFishingBoat(boatX, waterlineY);
    }

    drawOceanLandmarks();
    drawMarineSnowAndFish(dt);
    drawTierLines();
    drawBubbles(dt);
    drawDepthRuler();

    if (phase === 'title') {
      // Iconic red pixel krill bobbing just beneath the waves on the right
      drawPixelKrill(width * 0.59, waterlineY + (height < 640 ? 34 : 52), width < 640 ? 2.5 : 3.2, 4, false);
    } else if (phase === 'prompt') {
      drawPixelKrill(width < 640 ? 30 : Math.max(36, width * 0.032), height - (width < 640 ? 112 : 124), width < 640 ? 2.3 : 3.0, 3.2, false);
    } else if (phase === 'diving') {
      drawPlaque();
    } else if (phase === 'reveal') {
      drawRevealBurstIcon();
    }

    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);

  return {
    setPhase(nextPhase) {
      phase = nextPhase;
      if (nextPhase === 'title') {
        activeDive = null;
        revealState = null;
        cameraDepth = 0;
        targetCameraDepth = 0;
        youDepth = 0;
        roundStartDepth = 0;
      }
    },
    snapToDepth(depth) {
      const d = Math.max(0, Number(depth) || 0);
      cameraDepth = d;
      targetCameraDepth = d;
      youDepth = d;
      roundStartDepth = d;
    },
    setCameraDepth(depth) {
      const d = Math.max(0, Number(depth) || 0);
      targetCameraDepth = d;
      youDepth = d;
      roundStartDepth = d;
    },
    clearReveal() {
      revealState = null;
      activeDive = null;
    },
    playMissPuff() {
      spawnBurstAt(youDepth, '#7fa6c2', 18);
    },
    getRevealAnchorY() {
      if (revealState) return clamp(depthToY(revealState.landDepth), 150, height - 210);
      return height * 0.5;
    },
    playDive({
      answer,
      tierId,
      tierColor,
      sinkMeters,
      startDepth,
      onLock,
      onDepthTick,
      onCrossTier,
      onLand,
    }) {
      return new Promise((resolve) => {
        const safeStart = Math.max(0, Number(startDepth) || 0);
        const safeSink = Math.max(40, Number(sinkMeters) || 100);
        const target = safeStart + safeSink;

        phase = 'diving';
        revealState = null;
        crossedSet = new Set();
        roundStartDepth = safeStart;
        cameraDepth = safeStart;
        targetCameraDepth = safeStart;
        youDepth = safeStart;

        const lockMs = prefersReduced ? 110 : 620;
        const dropMs = prefersReduced ? 260 : 1250 + Math.pow(safeSink, 0.78) * 10.5;

        activeDive = {
          stage: 'lock',
          elapsed: 0,
          lockMs,
          dropMs,
          answer: String(answer || '').slice(0, 26),
          tierId,
          tierColor: tierColor || '#3fe0ff',
          startDepth: safeStart,
          currentDepth: safeStart,
          sinkMeters: safeSink,
          targetDepth: target,
          crossedCount: 0,
          onLock,
          onDepthTick,
          onCrossTier,
          onLand,
          resolve,
        };
      });
    },
  };
}
