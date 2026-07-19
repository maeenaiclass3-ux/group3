// ---- Placeable level-editor objects: spikes, blocks, hazards, pickups ----
const OBJECT_TYPES = {
  spike_floor: { attach: 'floor', hazard: true, size: 30, color: '#ff5566', labelKey: 'toolSpikeFloor' },
  spike_ceil: { attach: 'ceil', hazard: true, size: 30, color: '#ff5566', labelKey: 'toolSpikeCeil' },
  block_floor: { attach: 'floor', hazard: true, size: 34, color: '#ffa64d', labelKey: 'toolBlockFloor' },
  block_ceil: { attach: 'ceil', hazard: true, size: 34, color: '#ffa64d', labelKey: 'toolBlockCeil' },
  saw: { attach: 'float', hazard: true, size: 36, color: '#c9d3e8', labelKey: 'toolSaw' },
  moving_spike: { attach: 'float', hazard: true, size: 26, color: '#ff66d9', moving: true, labelKey: 'toolMovingSpike' },
  coin: { attach: 'float', collectible: true, size: 22, color: '#ffd54a', labelKey: 'toolCoin' },
  boost: { attach: 'float', portal: 'boost', size: 40, color: '#4ad1ff', labelKey: 'toolBoost' },
  slow: { attach: 'float', portal: 'slow', size: 40, color: '#b17bff', labelKey: 'toolSlow' },
  checkpoint: { attach: 'float', checkpoint: true, size: 30, color: '#59ff9d', labelKey: 'toolCheckpoint' }
};

const OBJECT_ORDER = ['spike_floor', 'spike_ceil', 'block_floor', 'block_ceil', 'saw',
  'moving_spike', 'coin', 'boost', 'slow', 'checkpoint'];

function effectiveObjectPos(level, obj, levelTime) {
  const def = OBJECT_TYPES[obj.type];
  const size = obj.size || def.size;
  if (def.attach === 'floor') {
    const b = getBoundsAt(level, obj.x);
    return { y: b.bottom - size / 2, halfW: size / 2, halfH: size / 2 };
  }
  if (def.attach === 'ceil') {
    const b = getBoundsAt(level, obj.x);
    return { y: b.top + size / 2, halfW: size / 2, halfH: size / 2 };
  }
  let y = obj.y != null ? obj.y : PLAY_HEIGHT / 2;
  if (def.moving) {
    y += Math.sin((levelTime || 0) * 2.2 + obj.x * 0.02) * (obj.amplitude || 40);
  }
  return { y, halfW: size / 2, halfH: size / 2 };
}

function drawObjectShape(ctx, type, sx, sy, size, hit, levelTime) {
  const def = OBJECT_TYPES[type];
  if (def.collectible && hit) return; // collected coins vanish

  ctx.save();
  ctx.translate(sx, sy);
  ctx.shadowColor = def.color;
  ctx.shadowBlur = 14;
  ctx.fillStyle = def.color;
  ctx.strokeStyle = def.color;

  switch (type) {
    case 'spike_floor':
      ctx.beginPath();
      ctx.moveTo(0, -size / 2); ctx.lineTo(size / 2, size / 2); ctx.lineTo(-size / 2, size / 2);
      ctx.closePath(); ctx.fill();
      break;
    case 'spike_ceil':
      ctx.beginPath();
      ctx.moveTo(0, size / 2); ctx.lineTo(size / 2, -size / 2); ctx.lineTo(-size / 2, -size / 2);
      ctx.closePath(); ctx.fill();
      break;
    case 'block_floor':
    case 'block_ceil':
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.strokeRect(-size / 2, -size / 2, size, size);
      break;
    case 'saw': {
      const teeth = 8;
      const rot = (levelTime || 0) * 4;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const r = i % 2 === 0 ? size / 2 : size / 3.2;
        const ang = rot + (i / (teeth * 2)) * Math.PI * 2;
        const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2a2f42';
      ctx.beginPath(); ctx.arc(0, 0, size / 5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moving_spike':
      ctx.beginPath();
      ctx.moveTo(0, -size / 2); ctx.lineTo(size / 2, 0); ctx.lineTo(0, size / 2); ctx.lineTo(-size / 2, 0);
      ctx.closePath(); ctx.fill();
      break;
    case 'coin':
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a5c00';
      ctx.font = `bold ${size * 0.55}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 1);
      break;
    case 'boost':
    case 'slow': {
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(0, 0, size / 2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, size / 2.8, 0, Math.PI * 2); ctx.stroke();
      const dir = type === 'boost' ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(-6 * dir, -8); ctx.lineTo(6 * dir, 0); ctx.lineTo(-6 * dir, 8);
      ctx.stroke();
      break;
    }
    case 'checkpoint':
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -size / 2); ctx.lineTo(0, size / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -size / 2); ctx.lineTo(size / 2, -size / 4); ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}
