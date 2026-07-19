// ---- Space Wave Dash — level editor ----
const editorCanvas = document.getElementById('editorCanvas');
const ectx = editorCanvas.getContext('2d');

let editingLevel = null;
let editorCam = { x: 0 };
let selectedTool = 'spike_floor';
let editorAnim = null;
let editorPointer = { down: false, dragged: false, startX: 0, startCamX: 0 };

const TOOL_ICONS = {
  spike_floor: '▲', spike_ceil: '▼', block_floor: '⬛', block_ceil: '⬛',
  saw: '⚙', moving_spike: '◆', coin: '●', boost: '⏩', slow: '⏪', checkpoint: '🚩'
};

function makeBlankCustomLevel() {
  return {
    id: 'custom_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: t('defaultLevelName'),
    hue: 200,
    bgHueShift: 40,
    speed: 260,
    waveSpeed: 340,
    length: 6000,
    gapHeightBase: 190,
    pinchChance: 0.2,
    amplitude: 110,
    starDensity: 60,
    bpm: 130,
    scale: 'minor',
    musicOn: true,
    seed: Math.floor(Math.random() * 1000000),
    objects: [],
    keyframes: []
  };
}

function buildCustomTube(cfg) {
  return generateTubeKeyframes(cfg.seed, {
    gapHeight: cfg.gapHeightBase,
    segLenBase: 220,
    totalWorldLength: cfg.length,
    pinchChance: cfg.pinchChance,
    pinchFactor: 0.55,
    centerAmplitude: cfg.amplitude
  });
}

function regenerateTubePreview() {
  editingLevel.keyframes = buildCustomTube(editingLevel);
}

// ---------- Enter / exit ----------
function enterEditor(existingLevel) {
  editingLevel = existingLevel ? JSON.parse(JSON.stringify(existingLevel)) : makeBlankCustomLevel();
  if (!editingLevel.keyframes || !editingLevel.keyframes.length) regenerateTubePreview();
  editorCam.x = 0;
  selectedTool = 'spike_floor';
  state = 'editing';
  showOnly();
  document.getElementById('editorScreen').classList.remove('hidden');
  document.getElementById('editorNameInput').value = editingLevel.name;
  buildToolbar();
  buildSettingsPanel();
  if (editorAnim) cancelAnimationFrame(editorAnim);
  editorLoop();
}

function exitEditorScreen() {
  document.getElementById('editorScreen').classList.add('hidden');
  if (editorAnim) cancelAnimationFrame(editorAnim);
  editorAnim = null;
}

function refreshEditorLabels() {
  if (!editingLevel) return;
  buildToolbar();
  buildSettingsPanel();
}

document.getElementById('editorBackBtn').addEventListener('click', () => {
  exitEditorScreen();
  state = 'myLevels';
  showOnly('myLevels');
  buildMyLevelsList();
});

document.getElementById('editorSaveBtn').addEventListener('click', () => {
  editingLevel.name = document.getElementById('editorNameInput').value.trim() || t('defaultLevelName');
  const idx = customLevels.findIndex(l => l.id === editingLevel.id);
  if (idx >= 0) customLevels[idx] = editingLevel; else customLevels.push(editingLevel);
  saveCustomLevels(customLevels);
  const btn = document.getElementById('editorSaveBtn');
  const original = btn.textContent;
  btn.textContent = t('saved');
  setTimeout(() => { btn.textContent = original; }, 900);
});

document.getElementById('editorTestBtn').addEventListener('click', () => {
  editingLevel.name = document.getElementById('editorNameInput').value.trim() || editingLevel.name;
  regenerateTubePreview();
  exitEditorScreen();
  testPlayReturnToEditor = true;
  startCustomLevel(editingLevel);
});

// ---------- Toolbar ----------
function buildToolbar() {
  const bar = document.getElementById('editorToolbar');
  bar.innerHTML = '';
  OBJECT_ORDER.forEach(type => {
    const def = OBJECT_TYPES[type];
    const btn = document.createElement('button');
    btn.className = 'toolBtn' + (selectedTool === type ? ' active' : '');
    btn.innerHTML = `<span class="toolIcon" style="color:${def.color}">${TOOL_ICONS[type]}</span><span>${t(def.labelKey)}</span>`;
    btn.addEventListener('click', () => { selectedTool = type; buildToolbar(); });
    bar.appendChild(btn);
  });
  const eraseBtn = document.createElement('button');
  eraseBtn.className = 'toolBtn' + (selectedTool === 'eraser' ? ' active' : '');
  eraseBtn.innerHTML = `<span class="toolIcon">✖</span><span>${t('toolEraser')}</span>`;
  eraseBtn.addEventListener('click', () => { selectedTool = 'eraser'; buildToolbar(); });
  bar.appendChild(eraseBtn);
}

// ---------- Settings panel ----------
function buildSettingsPanel() {
  const panel = document.getElementById('editorSettings');
  panel.innerHTML = '';

  const heading = document.createElement('div');
  heading.style.cssText = 'font-size:11px;letter-spacing:1px;color:#7fe0ff;';
  heading.textContent = t('settingsHeading');
  panel.appendChild(heading);

  function addSlider(labelKey, min, max, step, getVal, onChange) {
    const group = document.createElement('div');
    group.className = 'settingGroup';
    const label = document.createElement('label');
    const valSpan = document.createElement('span');
    label.textContent = t(labelKey) + ' ';
    label.appendChild(valSpan);
    const input = document.createElement('input');
    input.type = 'range';
    input.min = min; input.max = max; input.step = step;
    input.value = getVal();
    valSpan.textContent = input.value;
    input.addEventListener('input', () => {
      valSpan.textContent = input.value;
      onChange(parseFloat(input.value));
    });
    group.append(label, input);
    panel.appendChild(group);
  }

  addSlider('settingWidth', 90, 260, 5, () => editingLevel.gapHeightBase,
    v => { editingLevel.gapHeightBase = v; regenerateTubePreview(); });
  addSlider('settingSpeed', 140, 480, 10, () => editingLevel.speed, v => { editingLevel.speed = v; });
  addSlider('settingWaveSpeed', 200, 480, 10, () => editingLevel.waveSpeed, v => { editingLevel.waveSpeed = v; });
  addSlider('settingLength', 3000, 12000, 200, () => editingLevel.length,
    v => { editingLevel.length = v; regenerateTubePreview(); });
  addSlider('settingHue', 0, 359, 1, () => editingLevel.hue, v => { editingLevel.hue = v; });
  addSlider('settingBgShift', 0, 120, 5, () => editingLevel.bgHueShift, v => { editingLevel.bgHueShift = v; });
  addSlider('settingStars', 10, 140, 5, () => editingLevel.starDensity, v => { editingLevel.starDensity = v; });
  addSlider('settingPinch', 0, 0.6, 0.02, () => editingLevel.pinchChance,
    v => { editingLevel.pinchChance = v; regenerateTubePreview(); });
  addSlider('settingAmplitude', 30, 220, 5, () => editingLevel.amplitude,
    v => { editingLevel.amplitude = v; regenerateTubePreview(); });

  const divider = document.createElement('hr');
  divider.className = 'settingDivider';
  panel.appendChild(divider);

  addSlider('settingBpm', 80, 200, 2, () => editingLevel.bpm, v => { editingLevel.bpm = v; });

  const scaleGroup = document.createElement('div');
  scaleGroup.className = 'settingGroup';
  const scaleLabel = document.createElement('label');
  scaleLabel.textContent = t('settingScale');
  const select = document.createElement('select');
  [['major', 'scaleBright'], ['minor', 'scaleMoody'], ['dark', 'scaleDark']].forEach(([val, key]) => {
    const opt = document.createElement('option');
    opt.value = val; opt.textContent = t(key);
    if (editingLevel.scale === val) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => { editingLevel.scale = select.value; });
  scaleGroup.append(scaleLabel, select);
  panel.appendChild(scaleGroup);

  const toggleRow = document.createElement('div');
  toggleRow.className = 'toggleRow';
  const toggleLabel = document.createElement('span');
  toggleLabel.textContent = t('settingMusicOn');
  const toggleInput = document.createElement('input');
  toggleInput.type = 'checkbox';
  toggleInput.checked = editingLevel.musicOn;
  toggleInput.addEventListener('change', () => { editingLevel.musicOn = toggleInput.checked; });
  toggleRow.append(toggleLabel, toggleInput);
  panel.appendChild(toggleRow);

  const shuffleBtn = document.createElement('button');
  shuffleBtn.className = 'pillBtn';
  shuffleBtn.textContent = t('settingShuffle');
  shuffleBtn.addEventListener('click', () => {
    editingLevel.seed = Math.floor(Math.random() * 1000000);
    regenerateTubePreview();
  });
  panel.appendChild(shuffleBtn);
}

// ---------- Canvas interaction ----------
function getEventXY(e) {
  if (e.changedTouches && e.changedTouches.length) return { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY };
  if (e.touches && e.touches.length) return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
  return { clientX: e.clientX, clientY: e.clientY };
}
function getCanvasPos(e) {
  const { clientX, clientY } = getEventXY(e);
  const rect = editorCanvas.getBoundingClientRect();
  const scaleX = editorCanvas.width / rect.width;
  const scaleY = editorCanvas.height / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

function placeOrEraseAt(worldX, worldY) {
  worldX = clamp(worldX, 40, editingLevel.length - 40);
  worldY = clamp(worldY, 20, PLAY_HEIGHT - 20);
  if (selectedTool === 'eraser') {
    let idx = -1, best = 44;
    editingLevel.objects.forEach((o, i) => {
      const eff = effectiveObjectPos(editingLevel, o, levelTime);
      const d = Math.hypot(o.x - worldX, eff.y - worldY);
      if (d < best) { best = d; idx = i; }
    });
    if (idx >= 0) editingLevel.objects.splice(idx, 1);
    return;
  }
  const def = OBJECT_TYPES[selectedTool];
  const obj = { type: selectedTool, x: worldX, size: def.size };
  if (def.attach === 'float') obj.y = worldY;
  if (def.moving) obj.amplitude = 40;
  editingLevel.objects.push(obj);
}

function editorPointerDown(e) {
  const pos = getCanvasPos(e);
  editorPointer.down = true;
  editorPointer.dragged = false;
  editorPointer.startX = pos.x;
  editorPointer.startCamX = editorCam.x;
}
function editorPointerMove(e) {
  if (!editorPointer.down) return;
  const pos = getCanvasPos(e);
  const delta = pos.x - editorPointer.startX;
  if (Math.abs(delta) > 6) editorPointer.dragged = true;
  if (editorPointer.dragged) {
    editorCam.x = clamp(editorPointer.startCamX - delta, 0, Math.max(0, editingLevel.length - 200));
  }
}
function editorPointerUp(e) {
  if (!editorPointer.down) return;
  editorPointer.down = false;
  if (!editorPointer.dragged) {
    const pos = getCanvasPos(e);
    const scaleY = editorCanvas.height / PLAY_HEIGHT;
    placeOrEraseAt(editorCam.x + pos.x, pos.y / scaleY);
  }
}

editorCanvas.addEventListener('mousedown', editorPointerDown);
window.addEventListener('mousemove', e => { if (state === 'editing') editorPointerMove(e); });
window.addEventListener('mouseup', e => { if (state === 'editing') editorPointerUp(e); });
editorCanvas.addEventListener('touchstart', e => { e.preventDefault(); editorPointerDown(e); }, { passive: false });
editorCanvas.addEventListener('touchmove', e => { e.preventDefault(); editorPointerMove(e); }, { passive: false });
editorCanvas.addEventListener('touchend', e => { e.preventDefault(); editorPointerUp(e); }, { passive: false });

// ---------- Render loop ----------
function editorLoop() {
  if (state !== 'editing') return;
  levelTime += 0.016;
  editorRenderFrame();
  editorAnim = requestAnimationFrame(editorLoop);
}

function editorRenderFrame() {
  const w = editorCanvas.width, h = editorCanvas.height;
  const scaleY = h / PLAY_HEIGHT;
  const hue = editingLevel.hue;

  ectx.clearRect(0, 0, w, h);
  const grad = ectx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, `hsl(${hue}, 60%, 8%)`);
  grad.addColorStop(1, `hsl(${(hue + (editingLevel.bgHueShift || 40)) % 360}, 55%, 5%)`);
  ectx.fillStyle = grad;
  ectx.fillRect(0, 0, w, h);

  const startWorld = editorCam.x - 20, endWorld = editorCam.x + w + 20, step = 12;

  ectx.beginPath();
  let started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(editingLevel, wx);
    const sx = wx - editorCam.x;
    if (!started) { ectx.moveTo(sx, b.top * scaleY); started = true; } else ectx.lineTo(sx, b.top * scaleY);
  }
  ectx.lineTo(endWorld - editorCam.x, 0); ectx.lineTo(startWorld - editorCam.x, 0); ectx.closePath();
  ectx.fillStyle = `hsla(${hue}, 85%, 55%, 0.85)`;
  ectx.shadowColor = `hsl(${hue}, 90%, 60%)`; ectx.shadowBlur = 10;
  ectx.fill();

  ectx.beginPath();
  started = false;
  for (let wx = startWorld; wx <= endWorld; wx += step) {
    const b = getBoundsAt(editingLevel, wx);
    const sx = wx - editorCam.x;
    if (!started) { ectx.moveTo(sx, b.bottom * scaleY); started = true; } else ectx.lineTo(sx, b.bottom * scaleY);
  }
  ectx.lineTo(endWorld - editorCam.x, h); ectx.lineTo(startWorld - editorCam.x, h); ectx.closePath();
  ectx.fill();
  ectx.shadowBlur = 0;

  (editingLevel.objects || []).forEach(obj => {
    if (obj.x < editorCam.x - 60 || obj.x > editorCam.x + w + 60) return;
    const eff = effectiveObjectPos(editingLevel, obj, levelTime);
    const size = (obj.size || OBJECT_TYPES[obj.type].size) * scaleY;
    drawObjectShape(ectx, obj.type, obj.x - editorCam.x, eff.y * scaleY, size, obj.hit, levelTime);
  });

  // start / end markers
  ectx.fillStyle = 'rgba(255,255,255,0.5)';
  if (editorCam.x < 40) ectx.fillRect(2 - editorCam.x, 0, 2, h);
  ectx.fillRect(editingLevel.length - editorCam.x, 0, 2, h);

  // mini-map scrubber
  const mmY = h - 12, mmW = w - 20, mmX = 10;
  ectx.fillStyle = 'rgba(255,255,255,0.15)';
  ectx.fillRect(mmX, mmY, mmW, 5);
  const playhead = mmX + clamp(editorCam.x / editingLevel.length, 0, 1) * mmW;
  ectx.fillStyle = `hsl(${hue}, 90%, 65%)`;
  ectx.fillRect(playhead - 2, mmY - 2, 4, 9);
}
