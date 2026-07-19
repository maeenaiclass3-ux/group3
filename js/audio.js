// ---- Procedural beat-synced music engine (Web Audio API, no external assets) ----
const MusicEngine = (() => {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let schedulerId = null;
  let nextNoteTime = 0;
  let beatIndex = 0;
  let secondsPerBeat = 0.5;
  let scale = [];
  let rootFreq = 110;
  let useHats = false;
  let beatTimes = [];
  let muted = localStorage.getItem('fandash_muted') === '1';

  const SCALES = {
    major: [0, 2, 4, 7, 9],   // pentatonic major - bright, early levels
    minor: [0, 3, 5, 7, 10],  // pentatonic minor - moody, mid levels
    dark: [0, 1, 5, 7, 8]     // phrygian-flavored - tense, hard levels
  };
  const ROOTS = [98.0, 110.0, 87.31, 123.47, 92.5, 116.54, 82.41, 103.83, 110.0, 130.81];

  function buildNoiseBuffer() {
    const size = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.35;
      masterGain.connect(ctx.destination);
      noiseBuffer = buildNoiseBuffer();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function configureForLevel(level) {
    if (level.customBpm != null) {
      secondsPerBeat = 60 / level.customBpm;
      rootFreq = ROOTS[Math.floor((level.hue || 0) / 36) % ROOTS.length];
      scale = SCALES[level.customScale] || SCALES.minor;
      useHats = true;
      return;
    }
    const diff = level.index / 9;
    const bpm = lerp(112, 168, diff);
    secondsPerBeat = 60 / bpm;
    rootFreq = ROOTS[level.index % ROOTS.length];
    scale = diff < 0.4 ? SCALES.major : diff < 0.75 ? SCALES.minor : SCALES.dark;
    useHats = diff > 0.5;
  }

  function playKick(time) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(time); osc.stop(time + 0.2);
  }

  function playBass(time, freq) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.45, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + secondsPerBeat * 0.85);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(time); osc.stop(time + secondsPerBeat);
  }

  function playHat(time) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    src.connect(filter); filter.connect(gain); gain.connect(masterGain);
    src.start(time); src.stop(time + 0.06);
  }

  function scheduleBeat(time) {
    beatTimes.push(time);
    if (beatTimes.length > 8) beatTimes.shift();
  }

  function scheduler() {
    while (nextNoteTime < ctx.currentTime + 0.12) {
      scheduleBeat(nextNoteTime);
      playKick(nextNoteTime);
      const note = scale[beatIndex % scale.length];
      playBass(nextNoteTime, rootFreq * Math.pow(2, note / 12));
      if (useHats) playHat(nextNoteTime + secondsPerBeat / 2);
      beatIndex++;
      nextNoteTime += secondsPerBeat;
    }
    schedulerId = setTimeout(scheduler, 25);
  }

  function start(level) {
    if (level.musicOn === false) { stop(); return; }
    ensureCtx();
    configureForLevel(level);
    beatIndex = 0;
    beatTimes = [];
    nextNoteTime = ctx.currentTime + 0.05;
    if (schedulerId) clearTimeout(schedulerId);
    scheduler();
  }

  function stop() {
    if (schedulerId) clearTimeout(schedulerId);
    schedulerId = null;
    beatTimes = [];
  }

  function pause() {
    if (schedulerId) clearTimeout(schedulerId);
    schedulerId = null;
    if (ctx) ctx.suspend();
  }

  function resume() {
    if (!ctx) return;
    ctx.resume();
    nextNoteTime = ctx.currentTime + 0.05;
    scheduler();
  }

  function getBeatPulse() {
    if (!ctx) return 0;
    const now = ctx.currentTime;
    let last = -Infinity;
    for (const bt of beatTimes) if (bt <= now && bt > last) last = bt;
    if (last === -Infinity) return 0;
    return Math.max(0, Math.exp(-(now - last) * 4.5));
  }

  function playCrash() {
    ensureCtx();
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    src.connect(gain); gain.connect(masterGain);
    src.start(t); src.stop(t + 0.4);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.3);
    oGain.gain.setValueAtTime(0.5, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(oGain); oGain.connect(masterGain);
    osc.start(t); osc.stop(t + 0.32);
  }

  function playWinJingle() {
    ensureCtx();
    const t = ctx.currentTime;
    const notes = [0, 4, 7, 12, 16];
    notes.forEach((n, i) => playBass(t + i * 0.11, 220 * Math.pow(2, n / 12)));
  }

  function setMuted(v) {
    muted = v;
    localStorage.setItem('fandash_muted', v ? '1' : '0');
    if (masterGain) masterGain.gain.value = v ? 0 : 0.35;
  }
  function toggleMuted() { setMuted(!muted); return muted; }
  function isMuted() { return muted; }

  return { start, stop, pause, resume, getBeatPulse, playCrash, playWinJingle, toggleMuted, isMuted };
})();
