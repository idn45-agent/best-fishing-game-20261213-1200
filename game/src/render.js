// Painting the Glass Lagoon: sky and water by hour, the three spots, the
// angler and the bending rod, fish shadows, the leaping catch and the HUD.
import { WATER_Y, ANGLER_X, ROD_TIP, phaseOf, spotOf, baitOf, rodOf, creelValue } from './sim.js';
import { PHASES } from './species.js';
import { GOAL_COINS, DAYS } from './tackle.js';
import { drawFish } from './fish-art.js';

export const W = 1280; export const H = 800;

const SKIES = [
  { top: '#3a4a8f', mid: '#e88ca0', low: '#ffd9a0', water: ['#7fb2d9', '#2e5f8f'], hill: '#4a5a8f', orb: '#fff0c0', orbY: 330 },
  { top: '#4da3e8', mid: '#9fd4f2', low: '#e8f6ff', water: ['#5fb8d9', '#1f6f9f'], hill: '#5a8f6f', orb: '#fff7d0', orbY: 120 },
  { top: '#2e2a63', mid: '#b04a7a', low: '#ff9a5c', water: ['#5a6fb8', '#26356e'], hill: '#332a5e', orb: '#ffb060', orbY: 400 },
  { top: '#070d2b', mid: '#16224f', low: '#2a3a73', water: ['#1d3468', '#0a173d'], hill: '#101a3d', orb: '#f7ecd0', orbY: 130 },
];

function sky(ctx, g) {
  const s = SKIES[phaseOf(g.hour)];
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, s.top); grad.addColorStop(0.62, s.mid); grad.addColorStop(1, s.low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, WATER_Y);
  if (phaseOf(g.hour) === 3 || phaseOf(g.hour) === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 173.3) % W; const y = (i * 97.7) % 330;
      ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun or moon with halo
  const orbX = phaseOf(g.hour) === 3 ? 980 : 900;
  const halo = ctx.createRadialGradient(orbX, s.orbY, 10, orbX, s.orbY, 190);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(orbX - 200, s.orbY - 200, 400, 400);
  ctx.fillStyle = s.orb;
  ctx.beginPath(); ctx.arc(orbX, s.orbY, phaseOf(g.hour) === 3 ? 52 : 44, 0, 6.29); ctx.fill();
  if (phaseOf(g.hour) === 3) {
    ctx.fillStyle = 'rgba(190,175,140,0.5)';
    for (const [dx, dy, r] of [[-16, -8, 9], [14, 12, 7], [4, -22, 5]]) {
      ctx.beginPath(); ctx.arc(orbX + dx, s.orbY + dy, r, 0, 6.29); ctx.fill();
    }
  }
  // layered hills
  for (const [base, amp, alpha] of [[WATER_Y - 66, 46, 0.55], [WATER_Y - 26, 34, 0.85]]) {
    ctx.fillStyle = s.hill; ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + base)) * amp);
    ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return s;
}

function spotProps(ctx, g, s) {
  const spot = spotOf(g).id;
  ctx.fillStyle = 'rgba(16,22,48,0.92)';
  if (spot === 'chapel') {
    // sunken chapel: tower, arched window, roof sunk to the waterline
    ctx.fillRect(1010, 238, 92, WATER_Y - 238);
    ctx.beginPath(); ctx.moveTo(996, 242); ctx.lineTo(1056, 168); ctx.lineTo(1116, 242); ctx.closePath(); ctx.fill();
    ctx.fillRect(1050, 128, 12, 48);
    ctx.fillStyle = 'rgba(255,214,120,0.95)';
    ctx.beginPath();
    ctx.moveTo(1038, 360); ctx.lineTo(1038, 300); ctx.quadraticCurveTo(1056, 278, 1074, 300); ctx.lineTo(1074, 360);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(16,22,48,0.92)';
    ctx.fillRect(1150, 392, 70, WATER_Y - 392);
    ctx.beginPath(); ctx.moveTo(1140, 396); ctx.lineTo(1185, 348); ctx.lineTo(1230, 396); ctx.closePath(); ctx.fill();
  } else if (spot === 'falls') {
    ctx.beginPath();
    ctx.moveTo(1080, WATER_Y); ctx.lineTo(1120, 190); ctx.lineTo(1280, 150); ctx.lineTo(1280, WATER_Y);
    ctx.closePath(); ctx.fill();
    const fall = ctx.createLinearGradient(0, 200, 0, WATER_Y);
    fall.addColorStop(0, 'rgba(220,245,255,0.95)'); fall.addColorStop(1, 'rgba(160,220,255,0.55)');
    ctx.fillStyle = fall;
    for (let i = 0; i < 5; i += 1) ctx.fillRect(1162 + i * 17, 205 + (i % 2) * 14, 9, WATER_Y - 205);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(1200, WATER_Y + 8, 110, 20, 0, 0, 6.29); ctx.fill();
  } else {
    // willow over the pier
    ctx.strokeStyle = 'rgba(24,34,40,0.95)'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(58, WATER_Y); ctx.quadraticCurveTo(84, 330, 150, 252); ctx.stroke();
    ctx.fillStyle = 'rgba(46,96,58,0.92)';
    ctx.beginPath(); ctx.ellipse(178, 238, 138, 58, -0.12, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(64,128,74,0.9)';
    ctx.beginPath(); ctx.ellipse(150, 218, 104, 44, -0.08, 0, 6.29); ctx.fill();
    ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(76,140,84,0.88)';
    for (let i = 0; i < 26; i += 1) {
      const x = 58 + i * 10 + Math.sin(i * 7.3) * 8;
      ctx.beginPath(); ctx.moveTo(x + 42, 246 + Math.abs(Math.sin(i * 3.1)) * 34);
      ctx.quadraticCurveTo(x + 30, 362, x + Math.sin(g.time * 0.8 + i) * 7, 452);
      ctx.stroke();
    }
  }
  void s;
}

function water(ctx, g, s) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, s.water[0]); grad.addColorStop(1, s.water[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // orb reflection path
  const orbX = phaseOf(g.hour) === 3 ? 980 : 900;
  for (let i = 0; i < 42; i += 1) {
    const y = WATER_Y + 8 + i * 7.6;
    const wob = Math.sin(g.time * 1.7 + i * 1.9) * (6 + i * 0.7);
    ctx.fillStyle = `rgba(255,238,190,${0.34 - i * 0.006})`;
    ctx.fillRect(orbX - 26 - i * 1.1 + wob, y, 52 + i * 2.2, 3);
  }
  // surface shimmer lines
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const y = WATER_Y + 12 + i * 12.4;
    const x = ((i * 211.7 + g.time * (9 + i)) % (W + 160)) - 80;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46 + (i % 5) * 13, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, WATER_Y - 1.5, W, 3);
}

function pierAndAngler(ctx, g) {
  // pier planks and posts
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(0, WATER_Y + 58, 430, 16);
  ctx.fillStyle = '#5d4430';
  for (let x = 6; x < 430; x += 42) ctx.fillRect(x, WATER_Y + 56, 36, 6);
  ctx.fillStyle = '#3a2a1c';
  for (const x of [40, 180, 330, 408]) ctx.fillRect(x, WATER_Y + 66, 16, 150);
  // lantern on a post
  ctx.fillRect(402, WATER_Y - 44, 8, 104);
  const glow = ctx.createRadialGradient(406, WATER_Y - 56, 4, 406, WATER_Y - 56, 86);
  glow.addColorStop(0, 'rgba(255,205,110,0.85)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(316, WATER_Y - 146, 180, 180);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(396, WATER_Y - 70, 20, 26);
  ctx.strokeStyle = '#2c1f12'; ctx.lineWidth = 3; ctx.strokeRect(396, WATER_Y - 70, 20, 26);
  // creel basket
  ctx.fillStyle = '#8a6a3d';
  ctx.beginPath(); ctx.moveTo(150, WATER_Y + 58); ctx.lineTo(162, WATER_Y + 22); ctx.lineTo(212, WATER_Y + 22); ctx.lineTo(224, WATER_Y + 58); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,42,20,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(156, WATER_Y + 34 + i * 9); ctx.lineTo(218, WATER_Y + 34 + i * 9); ctx.stroke(); }
  if (g.creel.length) {
    const top = g.creel[g.creel.length - 1];
    drawFish(ctx, top.species, 188, WATER_Y + 16, 56, -0.5, 1, 1, 0.4);
  }
  // angler silhouette, seated, hat, arms to the rod
  const ax = ANGLER_X; const ay = WATER_Y + 58;
  ctx.fillStyle = '#141c38';
  ctx.beginPath(); ctx.ellipse(ax, ay - 74, 27, 40, 0.16, 0, 6.29); ctx.fill(); // torso
  ctx.beginPath(); ctx.arc(ax + 10, ay - 128, 17, 0, 6.29); ctx.fill(); // head
  ctx.fillRect(ax - 20, ay - 140, 62, 7); // hat brim
  ctx.fillRect(ax - 4, ay - 158, 34, 20); // hat crown
  ctx.strokeStyle = '#141c38'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 34); ctx.lineTo(ax + 58, ay - 6); ctx.lineTo(ax + 62, ay + 40); ctx.stroke(); // leg
  ctx.beginPath(); ctx.moveTo(ax - 8, ay - 30); ctx.lineTo(ax - 44, ay - 2); ctx.stroke();
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 18, ay - 92); ctx.lineTo(ax + 66, ay - 66); ctx.stroke(); // arm to grip
  // rod, bending with tension or charge
  const bend = g.mode === 'fight' ? g.fight.tension * 74 : g.mode === 'charging' ? g.charge * 44 : 12;
  const grip = { x: ax + 66, y: ay - 66 };
  const tip = { x: ROD_TIP.x + bend * 0.32, y: ROD_TIP.y + bend };
  ctx.strokeStyle = '#2c1f12'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 96 + bend * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 8, 9, 0, 6.29); ctx.fill();
  return tip;
}

function lineAndBobber(ctx, g, tip) {
  ctx.strokeStyle = 'rgba(240,246,255,0.9)'; ctx.lineWidth = 2;
  if (g.mode === 'casting' && g.bobber) {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.min(tip.y, g.bobber.y) - 40, g.bobber.x, g.bobber.y);
    ctx.stroke();
    drawBobber(ctx, g.bobber.x, g.bobber.y);
  } else if ((g.mode === 'waiting' || g.mode === 'bite') && g.bobber) {
    const by = WATER_Y + 2 + (g.bobber.dip || 0);
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, WATER_Y - 66, g.bobber.x, by);
    ctx.stroke();
    drawBobber(ctx, g.bobber.x, by);
    if (g.mode === 'bite') {
      ctx.fillStyle = '#ffe14d'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('!', g.bobber.x, WATER_Y - 56 + Math.sin(g.time * 18) * 4);
    }
  } else if (g.mode === 'fight' && g.fight) {
    const f = g.fight;
    const leaping = f.leapT > 0;
    const fy = leaping ? WATER_Y - Math.sin((0.9 - f.leapT) / 0.9 * Math.PI) * 126 : f.fishY;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + f.fishX) / 2, Math.min(tip.y, fy) - 26 - f.tension * 30, f.fishX + 30, fy);
    ctx.stroke();
    const size = 92 + g.fish.kg * 6.5;
    drawFish(ctx, g.fish.species, f.fishX, fy, Math.min(215, size),
      leaping ? -0.42 : Math.sin(g.time * 5) * 0.14, -1, leaping ? 1 : 0.82, 0.9);
    if (leaping) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 16; i += 1) {
        const a = i / 16 * 6.28; const r = 26 + (i % 5) * 13;
        ctx.beginPath(); ctx.arc(f.fishX + Math.cos(a) * r, WATER_Y + 4 + Math.abs(Math.sin(a)) * 8, 3.2, 0, 6.29); ctx.fill();
      }
    }
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.arc(x, y, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,48,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(x - 2, y - 20, 4, 12);
}

function shadowsAndRipples(ctx, g) {
  for (const sh of g.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y, sh.size * 2.6, Math.sin(g.time + sh.phase) * 0.08,
      sh.vx >= 0 ? 1 : -1, 0.34, 0.25);
  }
  for (const r of [...g.ripples, ...g.splashes]) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 6.29); ctx.stroke();
  }
  if (phaseOf(g.hour) >= 2) {
    ctx.fillStyle = 'rgba(255,240,160,0.9)';
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 137.5 + Math.sin(g.time * 0.7 + i * 2.4) * 34 + W) % W;
      const y = 300 + ((i * 61.3) % 190) + Math.cos(g.time * 0.9 + i) * 12;
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(g.time * 1.6 + i * 1.7));
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(10,16,38,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(170,200,255,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
}

function hud(ctx, g) {
  panel(ctx, 18, 16, 1244, 58, 0.78);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('MOONFALL REEL', 38, 54);
  ctx.font = '21px Georgia, serif'; ctx.fillStyle = '#d9e4ff';
  const clock = `${String(g.hour).padStart(2, '0')}:00 ${PHASES[phaseOf(g.hour)]}`;
  ctx.fillText(`Day ${g.day}/${DAYS} · ${clock} · ${spotOf(g).name}`, 330, 54);
  ctx.textAlign = 'right';
  ctx.fillText(`Coins ${g.coins}/${GOAL_COINS}   Creel ${g.creel.length} (${creelValue(g)}c)   Caught ${g.totalCaught}`, 1242, 54);
  ctx.textAlign = 'left'; ctx.font = '18px Georgia, serif'; ctx.fillStyle = 'rgba(217,228,255,0.92)';
  ctx.fillText(`${rodOf(g).name} · ${baitOf(g).name}   [1/2/3 spot · J journal · B shop]`, 38, 102);
  if (g.messageT > 0 && g.message) {
    ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,12,30,0.72)';
    const w = ctx.measureText(g.message).width + 52;
    ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 116, w, 52, 12); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.fillText(g.message, W / 2, 152);
  }
  if (g.mode === 'charging') meter(ctx, 'CAST POWER', g.charge, '#7fe8a8');
  if (g.mode === 'fight' && g.fight) {
    meter(ctx, 'LINE TENSION — ease off in the red', g.fight.tension,
      g.fight.tension > 0.82 ? '#ff5f4d' : g.fight.tension > 0.6 ? '#ffb84d' : '#7fe8a8');
    ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#d9e4ff';
    ctx.fillText(`Fish ${Math.round(g.fight.distance * 40)} m out · stamina ${Math.round(g.fight.stamina * 100)}%`, W / 2, 762);
  }
  if (g.mode === 'idle' && !g.panel) {
    ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,243,196,0.95)';
    ctx.fillText('Hold Space / mouse to charge your cast', W / 2, 762);
  }
}

function meter(ctx, label, frac, colour) {
  const w = 560; const x = W / 2 - w / 2; const y = 700;
  panel(ctx, x - 18, y - 38, w + 36, 76, 0.82);
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#d9e4ff';
  ctx.fillText(label, W / 2, y - 12);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, y, w, 20);
  ctx.fillStyle = 'rgba(255,95,77,0.4)'; ctx.fillRect(x + w * 0.82, y, w * 0.18, 20);
  ctx.fillStyle = colour; ctx.fillRect(x, y, w * Math.min(1, frac), 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.strokeRect(x, y, w, 20);
}

function title(ctx, g) {
  ctx.fillStyle = 'rgba(5,8,22,0.42)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('MOONFALL REEL', W / 2, 238);
  ctx.font = 'italic 31px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText('Three nights on the Glass Lagoon', W / 2, 288);
  ctx.font = '24px Georgia, serif'; ctx.fillStyle = '#e8f0ff';
  ctx.fillText(`Earn ${GOAL_COINS} coins in ${DAYS} days to mend your boat — or land Old Mooncarp, the lagoon legend.`, W / 2, 348);
  ctx.fillText('Cast with hold-and-release, strike when the bobber plunges,', W / 2, 392);
  ctx.fillText('then read the fight: reel hard, ease off when it leaps.', W / 2, 426);
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText('Click or press Space to begin Day 1', W / 2, 512);
  void g;
}

function catchCard(ctx, g) {
  const f = g.lastCatch; if (!f) return;
  panel(ctx, 365, 182, 550, 408, 0.94);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(f.trophy ? '★ TROPHY CATCH ★' : 'CAUGHT!', W / 2, 234);
  drawFish(ctx, f.species, W / 2, 332, 248, -0.08, 1, 1, 1);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(f.species.name, W / 2, 462);
  ctx.font = '25px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText(`${f.kg.toFixed(2)} kg · worth ${f.coins} coins · creel now ${g.creel.length} fish (${creelValue(g)}c)`, W / 2, 500);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(f.species.note, W / 2, 534);
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText('Click / Space to cast again', W / 2, 562);
}

function dayEnd(ctx, g) {
  panel(ctx, 330, 170, 620, 440, 0.95);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(`Day ${g.day} — the day's worth`, W / 2, 238);
  ctx.font = '25px Georgia, serif'; ctx.fillStyle = '#e8f0ff';
  const lines = g.dayLog.length
    ? g.dayLog.map((f) => `${f.species.name} — ${f.kg.toFixed(2)} kg — ${f.coins}c`)
    : ['The creel came home empty.'];
  lines.slice(0, 7).forEach((line, i) => ctx.fillText(line, W / 2, 292 + i * 36));
  ctx.font = 'bold 29px Georgia, serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText(`Sold for ${g.daySold || 0} coins · purse ${g.coins}/${GOAL_COINS}`, W / 2, 292 + Math.min(7, lines.length) * 36 + 22);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText(g.won ? 'The boat is mended!' : g.day >= DAYS ? 'The third night ends…' : `Click / Space for Day ${g.day + 1}`, W / 2, 576);
}

function gameOver(ctx, g) {
  ctx.fillStyle = 'rgba(5,8,22,0.55)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 300, 190, 680, 400, 0.96);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(g.won ? 'THE BOAT SAILS AGAIN' : 'THE LAGOON KEEPS ITS SECRET', W / 2, 272);
  ctx.font = '26px Georgia, serif'; ctx.fillStyle = '#e8f0ff';
  ctx.fillText(`${g.totalCaught} fish caught · best ${g.bestKg.toFixed(2)} kg · ${g.totalEarned} coins earned`, W / 2, 340);
  ctx.fillText(`${Object.keys(g.journal).length} of 12 species in the journal`, W / 2, 384);
  ctx.font = 'bold 28px Georgia, serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText('Click / Space to fish another three nights', W / 2, 486);
}

export function draw(ctx, g, drawPanel) {
  const s = sky(ctx, g);
  spotProps(ctx, g, s);
  water(ctx, g, s);
  shadowsAndRipples(ctx, g);
  const tip = pierAndAngler(ctx, g);
  lineAndBobber(ctx, g, tip);
  // foreground reeds
  ctx.strokeStyle = 'rgba(18,40,34,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 15; i += 1) {
    const x = 8 + i * 17 + (i % 3) * 6;
    ctx.beginPath(); ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + Math.sin(g.time + i) * 9, H - 90, x + Math.sin(g.time * 0.8 + i * 1.7) * 16, H - 150 - (i % 4) * 22);
    ctx.stroke();
  }
  if (g.mode === 'title') { title(ctx, g); return; }
  hud(ctx, g);
  if (g.mode === 'caught') catchCard(ctx, g);
  if (g.mode === 'dayend') dayEnd(ctx, g);
  if (g.mode === 'gameover') gameOver(ctx, g);
  if (g.panel && drawPanel) drawPanel(ctx, g);
}
