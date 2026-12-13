// The two panels that show what the day was worth: the catch journal with all
// twelve species, and the tackle shop where the creel turns into better gear.
import { SPECIES, SPOTS, PHASES } from './species.js';
import { BAITS, RODS, LINES } from './tackle.js';
import { creelValue } from './sim.js';
import { drawFish } from './fish-art.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(9,14,34,0.96)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawJournal(ctx, g) {
  panel(ctx, 90, 92, 1100, 640);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`Catch Journal — ${Object.keys(g.journal).length} of 12 species`, 640, 152);
  ctx.font = '20px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText(`Creel: ${g.creel.length} fish worth ${creelValue(g)} coins · purse ${g.coins} coins · press J or click to close`, 640, 186);
  SPECIES.forEach((s, i) => {
    const col = i % 4; const row = Math.floor(i / 4);
    const x = 126 + col * 268; const y = 214 + row * 168;
    const entry = g.journal[s.id];
    ctx.fillStyle = entry ? 'rgba(38,54,104,0.9)' : 'rgba(20,28,58,0.9)';
    ctx.beginPath(); ctx.roundRect(x, y, 248, 150, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(170,200,255,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    if (entry) drawFish(ctx, s, x + 124, y + 52, 168, 0, 1, 1, 0.7);
    else {
      drawFish(ctx, s, x + 124, y + 52, 168, 0, 1, 0.16, 0);
      ctx.fillStyle = '#8fa5d8'; ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('?', x + 124, y + 64);
    }
    ctx.fillStyle = entry ? '#ffffff' : '#8fa5d8';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(entry ? s.name : 'Undiscovered', x + 124, y + 112);
    ctx.font = '17px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
    const spot = SPOTS.find((p) => p.id === s.spot).name;
    const hours = s.phases.map((p) => PHASES[p]).join('/');
    ctx.fillText(entry ? `caught ${entry.caught} · best ${entry.bestKg.toFixed(2)} kg` : `${spot} · ${hours}`, x + 124, y + 136);
  });
}

const SHOP_ROWS = [
  ['bait', 'BAIT', BAITS], ['rod', 'RODS', RODS], ['line', 'LINE', LINES],
];

export function shopRegions(g) {
  const regions = [];
  SHOP_ROWS.forEach(([kind, , items], r) => {
    items.forEach((item, i) => {
      regions.push({ kind, index: i, item, x: 150 + i * 268, y: 252 + r * 138, w: 248, h: 112 });
    });
  });
  regions.push({ kind: 'sell', index: -1, x: 440, y: 676, w: 400, h: 48 });
  void g;
  return regions;
}

export function drawShop(ctx, g) {
  panel(ctx, 90, 92, 1100, 660);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Tackle Shop', 640, 150);
  ctx.font = '21px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText(`Purse ${g.coins} coins · creel ${g.creel.length} fish worth ${creelValue(g)} coins · press B or click outside to close`, 640, 184);
  for (const region of shopRegions(g)) {
    if (region.kind === 'sell') continue;
    const { item, kind, index } = region;
    const owned = g.owned[kind].includes(item.id);
    const equipped = g[kind] === index;
    ctx.fillStyle = equipped ? 'rgba(84,68,20,0.95)' : owned ? 'rgba(38,54,104,0.92)' : 'rgba(20,28,58,0.92)';
    ctx.beginPath(); ctx.roundRect(region.x, region.y, region.w, region.h, 12); ctx.fill();
    ctx.strokeStyle = equipped ? '#ffe14d' : 'rgba(170,200,255,0.4)';
    ctx.lineWidth = equipped ? 3 : 1.4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(item.name, region.x + region.w / 2, region.y + 34);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = equipped ? '#ffe14d' : owned ? '#7fe8a8' : g.coins >= item.price ? '#ffd98a' : '#ff8a7a';
    ctx.fillText(equipped ? 'EQUIPPED' : owned ? 'Owned — click to equip' : `${item.price} coins`, region.x + region.w / 2, region.y + 62);
    ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
    wrapText(ctx, item.note, region.x + region.w / 2, region.y + 86, region.w - 24, 19);
  }
  SHOP_ROWS.forEach(([, label], r) => {
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(label, 150, 240 + r * 138);
    ctx.textAlign = 'center';
  });
  const sell = shopRegions(g).find((r) => r.kind === 'sell');
  ctx.fillStyle = g.creel.length ? 'rgba(46,110,64,0.95)' : 'rgba(30,40,70,0.9)';
  ctx.beginPath(); ctx.roundRect(sell.x, sell.y, sell.w, sell.h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(190,255,210,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(`Sell the creel — ${creelValue(g)} coins`, 640, sell.y + 32);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' '); let line = ''; let yy = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) ctx.fillText(line, x, yy);
}

export function drawPanel(ctx, g) {
  if (g.panel === 'journal') drawJournal(ctx, g);
  if (g.panel === 'shop') drawShop(ctx, g);
}
