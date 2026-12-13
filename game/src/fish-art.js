// Drawing each species so it looks like itself: body plan, fins, glow spots
// and the Old Mooncarp's whiskers, all from the catalogue's colours.
const PLANS = {
  slim: { depth: 0.26, tail: 0.3, fin: 0.3 },
  deep: { depth: 0.42, tail: 0.26, fin: 0.4 },
  eel: { depth: 0.15, tail: 0.14, fin: 0.12 },
  broad: { depth: 0.36, tail: 0.24, fin: 0.32 },
  long: { depth: 0.24, tail: 0.34, fin: 0.26 },
  ray: { depth: 0.52, tail: 0.44, fin: 0.1 },
};

export function drawFish(ctx, species, x, y, size, angle = 0, flip = 1, alpha = 1, glow = 0) {
  const plan = PLANS[species.shape] || PLANS.slim;
  const len = size; const dep = size * plan.depth;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  if (glow > 0) { ctx.shadowColor = species.glow; ctx.shadowBlur = 26 * glow; }
  // tail fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, 0);
  ctx.lineTo(-len * (0.4 + plan.tail), -dep * 0.58);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * (0.4 + plan.tail), dep * 0.58);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -dep, 0, dep);
  grad.addColorStop(0, species.glow); grad.addColorStop(0.45, species.body); grad.addColorStop(1, species.fin);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.18, -dep, -len * 0.3, -dep * 0.62);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.3, dep * 0.62);
  ctx.quadraticCurveTo(len * 0.18, dep, len * 0.52, 0);
  ctx.fill();
  ctx.shadowBlur = 0;
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin; ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -dep * 0.8);
  ctx.quadraticCurveTo(len * 0.04, -dep * (0.92 + plan.fin * 0.55), len * 0.2, -dep * 0.74);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.12, dep * 0.3);
  ctx.quadraticCurveTo(-len * 0.02, dep * 0.95, -len * 0.16, dep * 0.42);
  ctx.closePath(); ctx.fill();
  // scale arcs + glow spots
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, size * 0.012);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(len * (0.22 - i * 0.16), 0, dep * 0.52, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.fillStyle = species.glow;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(len * (0.28 - i * 0.15), Math.sin(i * 2.1) * dep * 0.3, Math.max(1.4, size * 0.022), 0, 6.29);
    ctx.fill();
  }
  // gill + eye
  ctx.strokeStyle = 'rgba(20,26,48,0.45)'; ctx.lineWidth = Math.max(1.2, size * 0.016);
  ctx.beginPath(); ctx.arc(len * 0.3, 0, dep * 0.55, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10162e';
  ctx.beginPath(); ctx.arc(len * 0.38, -dep * 0.22, Math.max(2, size * 0.035), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.395, -dep * 0.27, Math.max(0.8, size * 0.013), 0, 6.29); ctx.fill();
  // whiskers for the broad and the legend
  if (species.shape === 'broad' || species.id === 'old-mooncarp') {
    ctx.strokeStyle = species.glow; ctx.lineWidth = Math.max(1.4, size * 0.02);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, side * dep * 0.12);
      ctx.quadraticCurveTo(len * 0.62, side * dep * 0.3, len * 0.56, side * dep * 0.52);
      ctx.stroke();
    }
  }
  ctx.restore();
}
