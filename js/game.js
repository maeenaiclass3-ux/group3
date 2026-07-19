// ---- Space Wave Dash — core game engine ----
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const PLAYER_OFFSET = 220; // fixed screen-x of the ship
const PLAYER_RADIUS = 9;

let state = 'credits'; // credits | start | select | myLevels | editing | playing | paused | dead | win
let currentLevelIndex = 0;
let activeLevel = null;
let isCustomLevel = false;
let testPlayReturnToEditor = false;
let camera = { x: 0 };
let player = { y: PLAY_HEIGHT / 2, holding: false };
let attempts = 1;
let trail = [];
let particles = [];
let lastTime = 0;
let animFrame = null;
let levelTime = 0;
let score = 0;
let lastCheckpointX = 0;
let speedMultiplier = 1;
let speedBoostTimer = 0;

const CUSTOM_KEY = 'fandash_custom_levels_v1';
function loadCustomLevels() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || []; } catch (e) { return []; }
}
function saveCustomLevels(list) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}
let customLevels = loadCustomLevels();

const PROGRESS_KEY = 'fandash_progress_v1';
function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { unlocked: 1 };
}
function saveProgress(p) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}
let progress = loadProgress();

// ---------- Screen management ----------
const screens = {
  credits: document.getElementById('creditsScreen'),
  start: document.getElementById('startScreen'),
  select: document.getElementById('levelSelect'),
  myLevels: document.getElementById('myLevelsScreen'),
  pause: document.getElementById('pauseScreen'),
  death: document.getElementById('deathScreen'),
  win: document.getElementById('winScreen')
};
const hud = document.getElementById('hud');

function showOnly(name) {
  Object.values(screens).forEach(el => el.classList.add('hidden'));
  hud.classList.add('hidden');
  if (name && screens[name]) screens[name].classList.remove('hidden');
  if (name === 'playing') hud.classList.remove('hidden');
}

// ---------- Level select UI ----------
function buildLevelGrid() {
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const unlocked = i < progress.unlocked;
    const btn = document.createElement('button');
    btn.className = 'levelTile' + (unlocked ? '' : ' locked');
    const hue = LEVEL_HUES[i % LEVEL_HUES.length];
    btn.style.setProperty('--hue', hue);
    const name = t('levelNames')[i] !== undefined ? I18N[currentLang].levelNames[i] : '';
    btn.innerHTML = `
      <div class="levelNum">${i + 1}</div>
      <div class="levelTileName">${unlocked ? I18N[currentLang].levelNames[i] : t('locked')}</div>
      ${!unlocked ? '<div class="lockIcon">🔒</div>' : ''}
    `;
    if (unlocked) {
      btn.addEventListener('click', () => startLevel(i));
    }
    grid.appendChild(btn);
  }
}

function onLanguageChanged() {
  if (state === 'select') buildLevelGrid();
  if (state === 'myLevels') buildMyLevelsList();
  if (state === 'editing' && typeof refreshEditorLabels === 'function') refreshEditorLabels();
  updateHudLabels();
}

function updateHudLabels() {
  const tag = document.getElementById('levelNameTag');
  if (isCustomLevel && activeLevel) {
    tag.textContent = activeLevel.name || '';
  } else if (currentLevelIndex != null && I18N[currentLang].levelNames[currentLevelIndex]) {
    tag.textContent = `${t('levelWord')} ${currentLevelIndex + 1}: ${I18N[currentLang].levelNames[currentLevelIndex]}`;
  }
}

function updateCoinHud() {
  const el = document.getElementById('coinCount');
  const hasCoins = activeLevel && activeLevel.objects && activeLevel.objects.some(o => o.type === 'coin');
  if (hasCoins) { el.classList.remove('hidden'); el.textContent = `🪙 ${score}`; }
  else { el.classList.add('hidden'); }
}

// ---------- My Levels ----------
function buildMyLevelsList() {
  const list = document.getElementById('myLevelsList');
  list.innerHTML = '';
  if (!customLevels.length) {
    const p = document.createElement('p');
    p.className = 'myLevelEmpty';
    p.textContent = t('myLevelsEmpty');
    list.appendChild(p);
    return;
  }
  customLevels.forEach(lvl => {
    const row = document.createElement('div');
    row.className = 'myLevelRow';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'myLevelName';
    nameSpan.textContent = lvl.name || t('defaultLevelName');

    const playBtn = document.createElement('button');
    playBtn.className = 'miniBtn';
    playBtn.textContent = t('playWord');
    playBtn.addEventListener('click', () => startCustomLevel(lvl));

    const editBtn = document.createElement('button');
    editBtn.className = 'miniBtn';
    editBtn.textContent = t('editWord');
    editBtn.addEventListener('click', () => enterEditor(lvl));

    const delBtn = document.createElement('button');
    delBtn.className = 'miniBtn danger';
    delBtn.textContent = t('deleteWord');
    delBtn.addEventListener('click', () => {
      customLevels = customLevels.filter(l => l.id !== lvl.id);
      saveCustomLevels(customLevels);
      buildMyLevelsList();
    });

    row.append(nameSpan, playBtn, editBtn, delBtn);
    list.appendChild(row);
  });
}

// ---------- Game flow ----------
function runtimeFromCustom(cfg) {
  return {
    index: -1,
    name: cfg.name,
    keyframes: cfg.keyframes,
    speed: cfg.speed,
    waveSpeed: cfg.waveSpeed,
    length: cfg.length,
    hue: cfg.hue,
    bgHueShift: cfg.bgHueShift,
    starDensity: cfg.starDensity,
    objects: cfg.objects,
    customBpm: cfg.bpm,
    customScale: cfg.scale,
    musicOn: cfg.musicOn
  };
}

function beginPlay() {
  camera.x = 0;
  player.y = PLAY_HEIGHT / 2;
  player.holding = false;
  attempts = 1;
  trail = [];
  particles = [];
  levelTime = 0;
  score = 0;
  lastCheckpointX = 0;
  speedMultiplier = 1;
  speedBoostTimer = 0;
  if (activeLevel.objects) activeLevel.objects.forEach(o => { o.hit = false; });
  state = 'playing';
  showOnly('playing');
  updateHudLabels();
  updateCoinHud();
  document.getElementById('attemptCount').textContent = `${t('attemptLabel')} ${attempts}`;
  lastTime = performance.now();
  if (animFrame) cancelAnimationFrame(animFrame);
  animFrame = requestAnimationFrame(loop);
  MusicEngine.start(activeLevel);
}

function startLevel(index) {
  currentLevelIndex = index;
  isCustomLevel = false;
  activeLevel = LEVELS[index];
  beginPlay();
}

function startCustomLevel(cfg) {
  currentLevelIndex = null;
  isCustomLevel = true;
  activeLevel = runtimeFromCustom(cfg);
  beginPlay();
}

function resetAttempt() {
  camera.x = lastCheckpointX;
  player.y = PLAY_HEIGHT / 2;
  player.holding = false;
  trail = [];
  particles = [];
  levelTime = 0;
  score = 0;
  speedMultiplier = 1;
  speedBoostTimer = 0;
  if (activeLevel.objects) activeLevel.objects.forEach(o => { o.hit = false; });
}

let deathTime = 0;

function die() {
  state = 'dead';
  deathTime = performance.now();
  MusicEngine.stop();
  MusicEngine.playCrash();
  spawnExplosion(PLAYER_OFFSET, player.y, activeLevel ? activeLevel.hue : 200);
  const level = activeLevel;
  const pct = Math.min(100, Math.floor((camera.x / (level.length - 300)) * 100));
  document.getElementById('deathProgress').textContent = `${t('progressLabel')}: ${pct}%`;
  showOnly('death');
}

function retryFromDeath() {
  resetAttempt();
  attempts++;
  document.getElementById('attemptCount').textContent = `${t('attemptLabel')} ${attempts}`;
  updateCoinHud();
  state = 'playing';
  showOnly('playing');
  lastTime = performance.now();
  MusicEngine.start(activeLevel);
}

function win() {
  state = 'win';
  MusicEngine.stop();
  MusicEngine.playWinJingle();
  if (!isCustomLevel && currentLevelIndex + 1 >= progress.unlocked) {
    progress.unlocked = Math.min(10, currentLevelIndex + 2);
    saveProgress(progress);
  }
  document.getElementById('winAttempts').textContent = `${t('attemptLabel')}: ${attempts}`;
  const nextBtn = document.getElementById('nextLevelBtn');
  nextBtn.style.display = (!isCustomLevel && currentLevelIndex < 9) ? 'inline-block' : 'none';
  showOnly('win');
}

// ---------- Input ----------
function setHold(v) {
  if (state === 'playing') player.holding = v;
}
const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab']);
const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
window.addEventListener('keydown', e => {
  if (TYPING_TAGS.has((e.target && e.target.tagName) || '')) return;
  if (e.code === 'Space') { e.preventDefault(); setHold(true); }
  if (e.code === 'Escape' && state === 'playing') togglePause();
  if (state === 'dead' && !e.repeat && !IGNORED_KEYS.has(e.key) && performance.now() - deathTime > 350) {
    retryFromDeath();
  }
  if (state === 'credits' && !e.repeat && !IGNORED_KEYS.has(e.key)) {
    leaveCredits();
  }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') { e.preventDefault(); setHold(false); }
});
canvas.addEventListener('mousedown', () => setHold(true));
window.addEventListener('mouseup', () => setHold(false));
canvas.addEventListener('touchstart', e => { e.preventDefault(); setHold(true); }, { passive: false });
window.addEventListener('touchend', () => setHold(false));
canvas.addEventListener('touchcancel', () => setHold(false));

function togglePause() {
  if (state === 'playing') {
    state = 'paused'; showOnly('pause');
    MusicEngine.pause();
  } else if (state === 'paused') {
    state = 'playing'; showOnly('playing'); lastTime = performance.now();
    MusicEngine.resume();
  }
}

// ---------- Credits intro ----------
let creditsTimer = null;
let creditsFireworkTimers = [];

function fireworkBurst() {
  const x = 150 + Math.random() * (canvas.width - 300);
  const y = 100 + Math.random() * (canvas.height - 200);
  const hue = LEVEL_HUES[Math.floor(Math.random() * LEVEL_HUES.length)];
  spawnExplosion(x, y, hue);
}

function startCreditsFireworks() {
  creditsFireworkTimers = [
    setTimeout(fireworkBurst, 300),
    setTimeout(fireworkBurst, 1250),
    setTimeout(fireworkBurst, 1600),
    setTimeout(fireworkBurst, 2250)
  ];
}

function leaveCredits() {
  if (state !== 'credits') return;
  clearTimeout(creditsTimer);
  creditsFireworkTimers.forEach(clearTimeout);
  state = 'start';
  showOnly('start');
}
document.getElementById('creditsScreen').addEventListener('click', leaveCredits);

// ---------- Buttons ----------
document.getElementById('playBtn').addEventListener('click', () => {
  state = 'select'; showOnly('select'); buildLevelGrid();
});
document.getElementById('backToStart').addEventListener('click', () => {
  state = 'start'; showOnly('start');
});
document.getElementById('langBtn').addEventListener('click', toggleLanguage);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('resumeBtn').addEventListener('click', togglePause);
document.getElementById('muteBtn').addEventListener('click', () => {
  const m = MusicEngine.toggleMuted();
  document.getElementById('muteBtn').textContent = m ? '🔇' : '🔊';
});
document.getElementById('muteBtn').textContent = MusicEngine.isMuted() ? '🔇' : '🔊';

function quitToMenu() {
  MusicEngine.stop();
  if (testPlayReturnToEditor) {
    testPlayReturnToEditor = false;
    enterEditor(editingLevel);
    return;
  }
  if (isCustomLevel) { state = 'myLevels'; showOnly('myLevels'); buildMyLevelsList(); }
  else { state = 'select'; showOnly('select'); buildLevelGrid(); }
}
document.getElementById('restartBtn').addEventListener('click', retryFromDeath);
document.getElementById('quitBtn').addEventListener('click', quitToMenu);
document.getElementById('retryBtn').addEventListener('click', retryFromDeath);
document.getElementById('deathQuitBtn').addEventListener('click', quitToMenu);
document.getElementById('nextLevelBtn').addEventListener('click', () => startLevel(currentLevelIndex + 1));
document.getElementById('winQuitBtn').addEventListener('click', quitToMenu);

document.getElementById('myLevelsBtn').addEventListener('click', () => {
  state = 'myLevels'; showOnly('myLevels'); buildMyLevelsList();
});
document.getElementById('myLevelsBack').addEventListener('click', () => {
  state = 'start'; showOnly('start');
});
document.getElementById('createLevelBtn').addEventListener('click', () => enterEditor(null));

// ---------- Particles ----------
function spawnExplosion(x, y, hue) {
  for (let i = 0; i < 28; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 60 + Math.random() * 220;
    particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0.5 + Math.random() * 0.5,
      age: 0,
      hue
    });
  }
}

// ---------- Update ----------
function processLevelObjects(level, playerWorldX) {
  if (!level.objects || !level.objects.length) return false;
  for (const obj of level.objects) {
    const dx = obj.x - playerWorldX;
    if (Math.abs(dx) > 70) continue;
    const def = OBJECT_TYPES[obj.type];
    const eff = effectiveObjectPos(level, obj, levelTime);
    if (Math.abs(dx) > eff.halfW + PLAYER_RADIUS) continue;
    const dy = eff.y - player.y;
    if (Math.abs(dy) > eff.halfH + PLAYER_RADIUS) continue;
    if (def.hazard) { die(); return true; }
    if (def.collectible && !obj.hit) { obj.hit = true; score++; updateCoinHud(); }
    if (def.portal && !obj.hit) {
      obj.hit = true;
      speedMultiplier = def.portal === 'boost' ? 1.6 : 0.55;
      speedBoostTimer = 1.6;
    }
    if (def.checkpoint && !obj.hit) { obj.hit = true; lastCheckpointX = obj.x; }
  }
  return false;
}

function update(dt) {
  if (state !== 'playing') {
    updateParticles(dt);
    return;
  }
  const level = activeLevel;
  levelTime += dt;

  if (speedBoostTimer > 0) {
    speedBoostTimer -= dt;
    if (speedBoostTimer <= 0) speedMultiplier = 1;
  }

  camera.x += level.speed * speedMultiplier * dt;
  player.y += (player.holding ? -level.waveSpeed : level.waveSpeed) * dt;
  player.y = clamp(player.y, -40, PLAY_HEIGHT + 40);

  trail.push({ x: PLAYER_OFFSET, y: player.y, age: 0 });
  if (trail.length > 40) trail.shift();
  trail.forEach(p => p.age += dt);
  trail = trail.filter(p => p.age < 0.6);

  const worldX = camera.x + PLAYER_OFFSET;
  const b = getBoundsAt(level, worldX);
  if (player.y - PLAYER_RADIUS < b.top || player.y + PLAYER_RADIUS > b.bottom) {
    die();
    return;
  }

  if (processLevelObjects(level, worldX)) return;

  if (worldX >= level.length) {
    win();
    return;
  }

  updateParticles(dt);

  // update HUD progress bar
  const pct = clamp((camera.x / (level.length - 300)) * 100, 0, 100);
  document.getElementById('progressBar').style.width = pct + '%';
}

function updateParticles(dt) {
  particles.forEach(p => { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });
  particles = particles.filter(p => p.age < p.life);
}

// ---------- Render ----------
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // background
  const level = activeLevel || LEVELS[0];
  const hue = level.hue;
  const bgShift = level.bgHueShift != null ? level.bgHueShift : 40;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, `hsl(${hue}, 60%, 8%)`);
  grad.addColorStop(1, `hsl(${(hue + bgShift) % 360}, 55%, 5%)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawStars(hue, level.starDensity != null ? level.starDensity : 60);

  const pulse = MusicEngine.getBeatPulse();

  if (state === 'playing' || state === 'paused' || state === 'dead' || state === 'win') {
    drawTube(level, hue, pulse);
    drawObjects(level);
    drawTrail(hue);
    if (state === 'playing' || state === 'paused') drawPlayer(hue, pulse);
  }

  drawParticles();

  if (pulse > 0.02) {
    ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${pulse * 0.05})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawObjects(level) {
  if (!level.objects || !level.objects.length) return;
  for (const obj of level.objects) {
    if (obj.x < camera.x - 60 || obj.x > camera.x + canvas.width + 60) continue;
    const eff = effectiveObjectPos(level, obj, levelTime);
    const size = obj.size || OBJECT_TYPES[obj.type].size;
    drawObjectShape(ctx, obj.type, obj.x - camera.x, eff.y, size, obj.hit, levelTime);
  }
}

function drawStars(hue, density) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  const t = camera.x * 0.15;
  ctx.fillStyle = `hsl(${hue}, 80%, 85%)`;
  for (let i = 0; i < density; i++) {
    const sx = (i * 173 - t) % (canvas.width + 40);
    const x = sx < 0 ? sx + canvas.width + 40 : sx;
    const y = (i * 97) % canvas.height;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function drawTube(level, hue, pulse) {
  pulse = pulse || 0;
  const startWorld = camera.x - 20;
  const endWorld = camera.x + canvas.width + 20;
  const step = 12;

  ctx.beginPath();
  let started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(level, wx);
    const sx = wx - camera.x;
    if (!started) { ctx.moveTo(sx, b.top); started = true; } else ctx.lineTo(sx, b.top);
  }
  ctx.lineTo(endWorld - camera.x, 0);
  ctx.lineTo(startWorld - camera.x, 0);
  ctx.closePath();
  ctx.fillStyle = `hsla(${hue}, 85%, 55%, 0.85)`;
  ctx.shadowColor = `hsl(${hue}, 90%, 60%)`;
  ctx.shadowBlur = 12 + pulse * 16;
  ctx.fill();

  ctx.beginPath();
  started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(level, wx);
    const sx = wx - camera.x;
    if (!started) { ctx.moveTo(sx, b.bottom); started = true; } else ctx.lineTo(sx, b.bottom);
  }
  ctx.lineTo(endWorld - camera.x, canvas.height);
  ctx.lineTo(startWorld - camera.x, canvas.height);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // glowing edge lines
  ctx.lineWidth = 3;
  ctx.strokeStyle = `hsl(${hue}, 100%, 70%)`;
  ctx.beginPath();
  started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(level, wx);
    const sx = wx - camera.x;
    if (!started) { ctx.moveTo(sx, b.top); started = true; } else ctx.lineTo(sx, b.top);
  }
  ctx.stroke();
  ctx.beginPath();
  started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(level, wx);
    const sx = wx - camera.x;
    if (!started) { ctx.moveTo(sx, b.bottom); started = true; } else ctx.lineTo(sx, b.bottom);
  }
  ctx.stroke();
}

function drawTrail(hue) {
  for (let i = trail.length - 1; i >= 0; i--) {
    const p = trail[i];
    const alpha = Math.max(0, 1 - p.age / 0.6);
    const sx = PLAYER_OFFSET - (trail.length - 1 - i) * 4;
    ctx.beginPath();
    ctx.arc(sx, p.y, PLAYER_RADIUS * 0.6 * alpha + 1, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${hue}, 90%, 65%, ${alpha * 0.45})`;
    ctx.fill();
  }
}

function drawPlayer(hue, pulse) {
  pulse = pulse || 0;
  ctx.save();
  ctx.translate(PLAYER_OFFSET, player.y);
  const angle = player.holding ? -0.5 : 0.5;
  ctx.rotate(angle);
  ctx.shadowColor = `hsl(${hue}, 100%, 70%)`;
  ctx.shadowBlur = 18 + pulse * 18;
  ctx.fillStyle = `hsl(${hue}, 100%, 65%)`;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParticles() {
  particles.forEach(p => {
    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ---------- Loop ----------
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  animFrame = requestAnimationFrame(loop);
}

// ---------- Init ----------
applyLanguage();
showOnly('credits');
startCreditsFireworks();
creditsTimer = setTimeout(leaveCredits, 3800);
render();
animFrame = requestAnimationFrame(loop);
