// ---- Procedural (seeded) level generation for the "Wave" flight mode ----
// Each level is a tube defined by keyframes {x, gapCenter, gapHeight}.
// The player must stay between the interpolated top/bottom walls.

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLAY_HEIGHT = 500;
const WALL_PAD = 10; // minimum distance from canvas top/bottom

const LEVEL_HUES = [190, 265, 315, 5, 35, 55, 150, 200, 280, 330];

// Shared tube-shape generator, used by both the built-in procedural levels
// and the level editor's custom levels.
function generateTubeKeyframes(seed, opts) {
  const rng = mulberry32(seed);
  const { gapHeight, segLenBase, totalWorldLength, pinchChance, centerAmplitude } = opts;
  const segLenVariance = opts.segLenVariance != null ? opts.segLenVariance : 60;
  const pinchFactor = opts.pinchFactor != null ? opts.pinchFactor : 0.55;

  const keyframes = [];
  keyframes.push({ x: 0, gapCenter: PLAY_HEIGHT / 2, gapHeight });
  keyframes.push({ x: 260, gapCenter: PLAY_HEIGHT / 2, gapHeight });

  let x = 260;
  let lastCenter = PLAY_HEIGHT / 2;
  let dir = rng() < 0.5 ? -1 : 1;

  while (x < totalWorldLength - 400) {
    const segLen = segLenBase + (rng() * 2 - 1) * segLenVariance;
    x += Math.max(90, segLen);

    if (rng() < 0.72) dir *= -1;

    let nextCenter = lastCenter + dir * (centerAmplitude * (0.5 + rng() * 0.6));
    const minC = gapHeight / 2 + WALL_PAD;
    const maxC = PLAY_HEIGHT - gapHeight / 2 - WALL_PAD;
    nextCenter = clamp(nextCenter, minC, maxC);

    let gh = gapHeight;
    if (rng() < pinchChance) {
      gh = Math.max(70, gapHeight * pinchFactor);
    }

    keyframes.push({ x, gapCenter: nextCenter, gapHeight: gh });
    lastCenter = nextCenter;
  }

  keyframes.push({ x: totalWorldLength - 300, gapCenter: PLAY_HEIGHT / 2, gapHeight });
  keyframes.push({ x: totalWorldLength, gapCenter: PLAY_HEIGHT / 2, gapHeight });
  return keyframes;
}

function buildLevel(index) {
  // index: 0-9 (level 1..10)
  const diff = index / 9; // 0 -> easy, 1 -> hardest

  const gapHeight = lerp(240, 105, diff);
  const segLenBase = lerp(300, 150, diff);
  const speed = lerp(230, 430, diff);
  const totalWorldLength = lerp(5200, 9200, diff);
  const pinchChance = lerp(0.08, 0.42, diff);
  const pinchFactor = lerp(0.8, 0.5, diff);
  const centerAmplitude = lerp(70, 170, diff);

  const keyframes = generateTubeKeyframes(1000 + index * 77, {
    gapHeight, segLenBase, totalWorldLength, pinchChance, pinchFactor, centerAmplitude
  });

  return {
    index,
    keyframes,
    speed,
    length: totalWorldLength,
    hue: LEVEL_HUES[index % LEVEL_HUES.length],
    waveSpeed: lerp(300, 420, diff)
  };
}

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function getBoundsAt(level, worldX) {
  const kf = level.keyframes;
  if (worldX <= kf[0].x) {
    return { top: kf[0].gapCenter - kf[0].gapHeight / 2, bottom: kf[0].gapCenter + kf[0].gapHeight / 2 };
  }
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i], b = kf[i + 1];
    if (worldX >= a.x && worldX <= b.x) {
      const t = (worldX - a.x) / (b.x - a.x || 1);
      const gapCenter = lerp(a.gapCenter, b.gapCenter, t);
      const gapHeight = lerp(a.gapHeight, b.gapHeight, t);
      return { top: gapCenter - gapHeight / 2, bottom: gapCenter + gapHeight / 2 };
    }
  }
  const last = kf[kf.length - 1];
  return { top: last.gapCenter - last.gapHeight / 2, bottom: last.gapCenter + last.gapHeight / 2 };
}

const LEVELS = [];
for (let i = 0; i < 10; i++) LEVELS.push(buildLevel(i));
