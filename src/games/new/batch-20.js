// New Games Batch 20 — Sim, Tycoon, Survival & Party Classics
(() => {
'use strict';

const TAU = Math.PI * 2;
const rint = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(gameRoll() * arr.length)];
const shuffle = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(gameRoll() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const inRect = (x, y, rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;

function drawHeart(c, x, y, s, fill = '#f43f5e', stroke = null) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, s * 0.35);
  c.bezierCurveTo(-s * 0.9, -s * 0.25, -s * 0.6, -s * 0.95, 0, -s * 0.35);
  c.bezierCurveTo(s * 0.6, -s * 0.95, s * 0.9, -s * 0.25, 0, s * 0.35);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.4; c.stroke(); }
  c.restore();
}

function drawStar(c, x, y, r, fill = '#facc15', stroke = null) {
  c.save();
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    if (i === 0) c.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    else c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.4; c.stroke(); }
  c.restore();
}

function drawBubble(c, x, y, text, fg = '#0f172a', bg = '#ffffff', border = '#cbd5e1') {
  c.save();
  c.font = '700 12px Arial, sans-serif';
  const w = Math.max(48, c.measureText(text).width + 18);
  const bx = clamp(x - w / 2, 8, 952 - w);
  const by = Math.max(8, y - 28);
  rr(c, bx, by, w, 24, 10, bg, border, 1.5);
  c.beginPath();
  c.moveTo(clamp(x, bx + 10, bx + w - 10) - 5, by + 23);
  c.lineTo(clamp(x, bx + 10, bx + w - 10) + 5, by + 23);
  c.lineTo(clamp(x, bx + 10, bx + w - 10), by + 30);
  c.closePath();
  c.fillStyle = bg;
  c.fill();
  txt(c, text, bx + w / 2, by + 12.5, 12, fg, 'center', 700);
  c.restore();
}

function wrapText(c, text, x, y, maxW, lineH, size, col, align = 'center', weight = 700) {
  c.save();
  c.font = `${weight} ${size}px Arial, sans-serif`;
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (c.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const startY = y - ((lines.length - 1) * lineH) / 2;
  for (let i = 0; i < lines.length; i++) {
    txt(c, lines[i], x, startY + i * lineH, size, col, align, weight);
  }
  c.restore();
  return lines.length;
}

// ============================================================================
// 1. HARVEST VALLEY (farm) — Counterpart: Stardew Valley
// ============================================================================
function createFarm(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const endless = g.mode === 1;
  const maxDays = endless ? 999 : 20;

  const CROPS = [
    { id: 'turnip', name: 'Turnip', cost: 10, sell: 32, days: 2, regrow: false, col: '#f8fafc', top: '#a855f7', leaf: '#22c55e' },
    { id: 'corn', name: 'Corn', cost: 24, sell: 78, days: 3, regrow: false, col: '#facc15', top: '#eab308', leaf: '#16a34a' },
    { id: 'berry', name: 'Berry', cost: 40, sell: 95, days: 3, regrow: true, col: '#f43f5e', top: '#fb7185', leaf: '#15803d' },
    { id: 'pumpkin', name: 'Pumpkin', cost: 65, sell: 225, days: 4, regrow: false, col: '#f97316', top: '#ea580c', leaf: '#166534' }
  ];

  const TOOLS = [
    { id: 'hoe', name: 'Hoe', key: '1', col: '#a16207' },
    { id: 'can', name: 'Water', key: '2', col: '#0ea5e9' },
    { id: 'seed', name: 'Seeds', key: '3', col: '#22c55e' },
    { id: 'scythe', name: 'Scythe', key: '4', col: '#f59e0b' },
    { id: 'sprink', name: 'Sprinkler', key: '5', col: '#38bdf8' }
  ];

  const COLS = 6, ROWS = 4;
  const GX = 252, GY = 112, TW = 76, TH = 72;
  const POND = { x: 26, y: 292, w: 184, h: 118 };
  const BIN = { x: 752, y: 84, w: 178, h: 78 };
  const SLEEP_BTN = { x: 752, y: 392, w: 178, h: 48 };

  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      plots.push({
        c: col, r,
        tilled: r === 1 && (col === 2 || col === 3),
        watered: false,
        crop: -1,
        stage: 0, // 0..days
        sprinkler: false,
        bounce: 0
      });
    }
  }

  let day = 1;
  let dayTime = 0; // 0..1 (6am to 10pm)
  const DAY_LEN = 26;
  let weather = 'sunny'; // 'sunny' | 'rainy'
  let gold = 120;
  let totalGold = 120;
  let energy = 24, maxEnergy = 24;
  let water = 12, maxWater = 12;
  let tool = 0; // 0..4
  let seedIdx = 0;
  let selPlot = 8;
  let harvestedCount = 0;
  let ordersDone = 0;
  let sprinklersBuilt = 0;
  let score = 0;
  let time = 0;
  let dayFade = 0;
  let over = false;
  let dragging = false;
  let lastDragPlot = -1;

  const farmer = { x: GX + 2.5 * TW, y: GY + 1.5 * TH, tx: GX + 2.5 * TW, ty: GY + 1.5 * TH, swing: 0, dir: 1 };
  const chicken = { x: 110, y: 222, tx: 145, ty: 235, wait: 1.2 };
  const raindrops = Array.from({ length: 65 }, () => ({ x: rand(0, 960), y: rand(0, 540), s: rand(340, 520) }));
  const splashes = Array.from({ length: 14 }, () => ({ x: rand(30, 930), y: rand(80, 440), t: rand(0, 1) }));
  const butterflies = Array.from({ length: 6 }, () => ({
    x: rand(50, 910), y: rand(95, 420),
    vx: rand(-28, 28), vy: rand(-18, 18),
    col: pick(['#facc15', '#f472b6', '#38bdf8', '#fb923c', '#c084fc']),
    ph: rand(0, TAU)
  }));
  let scytheFX = [];
  const clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 210 + rand(0, 80), y: rand(26, 70), w: rand(60, 105) }));
  const flowers = Array.from({ length: 22 }, () => ({
    x: gameRoll() < 0.5 ? rand(18, 224) : rand(740, 942),
    y: rand(88, 440),
    col: pick(['#fde047', '#f472b6', '#ffffff', '#60a5fa']),
    ph: rand(0, TAU)
  }));

  function makeOrder() {
    const unlocked = day < 3 ? 2 : day < 6 ? 3 : 4;
    const ci = rint(0, unlocked - 1);
    const need = ci === 3 ? rint(2, 3) : rint(3, 5);
    const bonus = Math.round(CROPS[ci].sell * need * 0.55 + 45);
    const who = pick(['Baker', 'Mayor', 'Chef', 'Blacksmith', 'Florist', 'Innkeeper']);
    return { crop: ci, need, have: 0, bonus, who };
  }
  let order = makeOrder();

  function updateScore() {
    score = totalGold + harvestedCount * 15 + ordersDone * 120 + sprinklersBuilt * 100;
    g.score(score);
    if (harvestedCount >= 10 || totalGold >= 400) g.medal(0);
    if (ordersDone >= 3 && totalGold >= 1500) g.medal(1);
    if (totalGold >= 3500 || (sprinklersBuilt >= 3 && totalGold >= 3000)) g.medal(2);
  }

  function plotCenter(idx) {
    const p = plots[idx];
    return [GX + p.c * TW + TW / 2, GY + p.r * TH + TH / 2];
  }

  function plotAt(x, y) {
    if (!inRect(x, y, GX, GY, COLS * TW, ROWS * TH)) return -1;
    const col = Math.floor((x - GX) / TW);
    const row = Math.floor((y - GY) / TH);
    return row * COLS + col;
  }

  function refillCan() {
    water = maxWater;
    farmer.tx = POND.x + POND.w / 2;
    farmer.ty = POND.y + 18;
    g.fx('score');
    g.note?.(76, 0.12, 'sine', 0.22);
    g.ring?.(POND.x + POND.w / 2, POND.y + POND.h / 2, '#38bdf8', 56);
    g.burst(POND.x + POND.w / 2, POND.y + POND.h / 2, '#38bdf8', 18);
    g.popup(POND.x + POND.w / 2, POND.y + 30, 'CAN FULL!', '#38bdf8');
  }

  function harvestPlot(idx) {
    const p = plots[idx];
    if (p.crop < 0) return false;
    const crop = CROPS[p.crop];
    if (p.stage < crop.days) return false;
    const [px, py] = plotCenter(idx);
    const ci = p.crop;
    gold += crop.sell;
    totalGold += crop.sell;
    harvestedCount++;
    p.bounce = 1;
    scytheFX.push({ x: px, y: py, ttl: 0.36, col: crop.col });
    if (crop.regrow) {
      p.stage = 1;
    } else {
      p.crop = -1;
      p.stage = 0;
    }
    g.fx('score');
    g.chord?.([64 + ci * 2, 68 + ci * 2, 71 + ci * 2], 0.22, 'triangle', 0.22);
    g.ring?.(px, py, '#fef08a', 46);
    g.burst(px, py, crop.col, 16);
    g.popup(px, py - 10, `+${crop.sell}g`, '#facc15');
    if (order.crop === ci) {
      order.have++;
      if (order.have >= order.need) {
        gold += order.bonus;
        totalGold += order.bonus;
        ordersDone++;
        g.fx('clear');
        g.chord?.([60, 64, 67, 72], 0.38, 'triangle', 0.26);
        g.flash?.('#facc15', 0.16);
        g.ring?.(BIN.x + BIN.w / 2, BIN.y + 40, '#4ade80', 64);
        g.burst(BIN.x + BIN.w / 2, BIN.y + 40, '#facc15', 26);
        g.popup(BIN.x + BIN.w / 2, BIN.y + 20, `ORDER +${order.bonus}g!`, '#4ade80');
        order = makeOrder();
      }
    }
    updateScore();
    return true;
  }

  function applyTool(idx) {
    if (idx < 0 || idx >= plots.length || over) return;
    selPlot = idx;
    const p = plots[idx];
    const [px, py] = plotCenter(idx);
    farmer.tx = px;
    farmer.ty = py - 8;
    farmer.swing = 1;

    if (tool === 0) { // Hoe
      if (p.crop >= 0 && p.stage >= CROPS[p.crop].days) {
        harvestPlot(idx);
        return;
      }
      if (p.tilled) return;
      if (energy <= 0) { g.popup(px, py, 'Sleep to rest!', '#f87171'); g.fx('tap'); return; }
      p.tilled = true;
      if (weather === 'rainy') p.watered = true;
      p.bounce = 0.8;
      energy--;
      g.fx('tap');
      g.burst(px, py, '#92400e', 8);
    } else if (tool === 1) { // Watering Can
      if (!p.tilled) { g.popup(px, py, 'Till first [1]', '#fbbf24'); g.fx('tap'); return; }
      if (p.watered) return;
      if (water <= 0) { g.popup(px, py, 'Refill at Pond!', '#38bdf8'); g.fx('hit'); return; }
      if (energy <= 0) { g.popup(px, py, 'Sleep to rest!', '#f87171'); g.fx('tap'); return; }
      p.watered = true;
      p.bounce = 0.7;
      water--;
      energy--;
      g.fx('click');
      g.burst(px, py, '#38bdf8', 10);
    } else if (tool === 2) { // Plant Seed
      const crop = CROPS[seedIdx];
      if (!p.tilled) {
        // Convenience: auto-till if energy permits!
        if (energy > 0) {
          p.tilled = true;
          if (weather === 'rainy') p.watered = true;
          energy--;
        } else {
          g.popup(px, py, 'Till soil first!', '#fbbf24'); return;
        }
      }
      if (p.crop >= 0) {
        if (p.stage >= CROPS[p.crop].days) harvestPlot(idx);
        return;
      }
      if (gold < crop.cost) { g.popup(px, py, `Need ${crop.cost}g`, '#f87171'); g.fx('hit'); return; }
      gold -= crop.cost;
      p.crop = seedIdx;
      p.stage = 0;
      p.bounce = 0.9;
      g.fx('jump');
      g.burst(px, py, '#4ade80', 9);
      g.popup(px, py - 10, `-${crop.cost}g`, '#fb923c');
    } else if (tool === 3) { // Scythe — harvests clicked tile + orthogonal ripe neighbors!
      let did = false;
      const targets = [idx];
      if (p.c > 0) targets.push(idx - 1);
      if (p.c < COLS - 1) targets.push(idx + 1);
      if (p.r > 0) targets.push(idx - COLS);
      if (p.r < ROWS - 1) targets.push(idx + COLS);
      for (const ti of targets) {
        if (harvestPlot(ti)) did = true;
      }
      if (!did) g.fx('tap');
    } else if (tool === 4) { // Auto-Sprinkler upgrade
      if (p.sprinkler) { g.popup(px, py, 'Already set!', '#38bdf8'); return; }
      const price = 120;
      if (gold < price) { g.popup(px, py, `Need ${price}g`, '#f87171'); g.fx('hit'); return; }
      gold -= price;
      p.sprinkler = true;
      p.tilled = true;
      sprinklersBuilt++;
      waterSprinklerNeighbors(idx);
      g.fx('clear');
      g.burst(px, py, '#38bdf8', 22);
      g.popup(px, py - 10, 'SPRINKLER!', '#38bdf8');
      updateScore();
    }
  }

  function waterSprinklerNeighbors(idx) {
    const p = plots[idx];
    const dirs = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dc, dr] of dirs) {
      const nc = p.c + dc, nr = p.r + dr;
      if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS) {
        const np = plots[nr * COLS + nc];
        if (np.tilled) np.watered = true;
      }
    }
  }

  function nextDay() {
    if (over) return;
    if (!endless && day >= maxDays) {
      // Auto-harvest any ripe crops on final dawn for fairness
      for (let i = 0; i < plots.length; i++) harvestPlot(i);
      over = true;
      updateScore();
      g.over('Harvest Festival!', `Day ${maxDays} complete · ${totalGold}g earned · ${harvestedCount} crops`);
      return;
    }
    day++;
    dayTime = 0;
    dayFade = 1;
    energy = maxEnergy;
    weather = gameRoll() < 0.28 ? 'rainy' : 'sunny';
    let grew = 0;
    for (const p of plots) {
      if (p.crop >= 0 && p.watered && p.stage < CROPS[p.crop].days) {
        p.stage++;
        p.bounce = 0.85;
        grew++;
      }
      p.watered = weather === 'rainy' && p.tilled;
    }
    for (let i = 0; i < plots.length; i++) {
      if (plots[i].sprinkler) waterSprinklerNeighbors(i);
    }
    g.fx('clear');
    g.chord?.(weather === 'rainy' ? [57, 60, 64, 69] : [62, 66, 69, 74], 0.36, 'triangle', 0.22);
    g.popup(480, 100, `DAY ${day} · ${weather === 'rainy' ? 'RAINY (FREE WATER!)' : 'SUNNY'}`, weather === 'rainy' ? '#38bdf8' : '#facc15');
    if (grew > 0) g.burst(480, 260, '#4ade80', 18);
  }

  function update(dt) {
    if (over) return;
    time += dt;
    dayFade = Math.max(0, dayFade - dt * 2.2);
    farmer.swing = Math.max(0, farmer.swing - dt * 5);

    // Smooth farmer move
    const dx = farmer.tx - farmer.x, dy = farmer.ty - farmer.y;
    if (Math.abs(dx) > 2) farmer.dir = dx >= 0 ? 1 : -1;
    farmer.x += dx * Math.min(1, dt * 10);
    farmer.y += dy * Math.min(1, dt * 10);

    // Chicken wander
    chicken.wait -= dt;
    if (chicken.wait <= 0) {
      chicken.tx = rand(52, 200);
      chicken.ty = rand(182, 266);
      chicken.wait = rand(1.4, 3.2);
    }
    chicken.x = lerp(chicken.x, chicken.tx, dt * 1.6);
    chicken.y = lerp(chicken.y, chicken.ty, dt * 1.6);

    for (const p of plots) p.bounce = Math.max(0, p.bounce - dt * 4);
    for (const cl of clouds) {
      cl.x += dt * 12;
      if (cl.x > 1020) cl.x = -120;
    }
    if (weather === 'rainy') {
      for (const rd of raindrops) {
        rd.x -= dt * 75;
        rd.y += rd.s * dt;
        if (rd.y > 540) { rd.y = -10; rd.x = rand(0, 1040); }
      }
      for (const sp of splashes) {
        sp.t += dt * 2.4;
        if (sp.t >= 1) { sp.t = 0; sp.x = rand(30, 930); sp.y = rand(80, 440); }
      }
    } else {
      for (const bf of butterflies) {
        bf.ph += dt * 16;
        bf.vx += Math.sin(time * 2.1 + bf.ph * 0.2) * dt * 28;
        bf.vy += Math.cos(time * 1.9 + bf.ph * 0.15) * dt * 22;
        bf.vx = clamp(bf.vx, -42, 42);
        bf.vy = clamp(bf.vy, -30, 30);
        bf.x += bf.vx * dt;
        bf.y += bf.vy * dt;
        if (bf.x < 24 || bf.x > 936) bf.vx *= -1;
        if (bf.y < 80 || bf.y > 436) bf.vy *= -1;
      }
    }
    for (let i = scytheFX.length - 1; i >= 0; i--) {
      scytheFX[i].ttl -= dt;
      if (scytheFX[i].ttl <= 0) scytheFX.splice(i, 1);
    }

    dayTime += dt / DAY_LEN;
    if (dayTime >= 1) nextDay();
  }

  function drawCrop(p, px, py) {
    const crop = CROPS[p.crop];
    const ratio = p.stage / crop.days;
    const ripe = p.stage >= crop.days;
    const sway = Math.sin(time * 3 + p.c + p.r) * (ripe ? 2.5 : 1.2);
    const sc = 1 + p.bounce * 0.22;
    c.save();
    c.translate(px, py + 4);
    c.scale(sc, sc);
    if (p.stage === 0) {
      // Stage 1: planted seeds
      c.fillStyle = '#fde68a';
      for (const [sx, sy] of [[-12, -4], [0, 4], [12, -5], [-6, 10], [9, 8]]) {
        c.beginPath(); c.ellipse(sx, sy, 3.5, 2.2, 0.3, 0, TAU); c.fill();
      }
    } else if (ratio < 0.65) {
      // Stage 2: tiny green sprouts
      for (const sx of [-12, 0, 12]) {
        c.strokeStyle = '#22c55e'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(sx, 8); c.quadraticCurveTo(sx + sway, -2, sx - 5 + sway, -7); c.stroke();
        c.beginPath(); c.moveTo(sx, 8); c.quadraticCurveTo(sx + sway, -2, sx + 6 + sway, -5); c.stroke();
      }
    } else if (!ripe) {
      // Stage 3: leafy budding plants
      for (const sx of [-14, 0, 14]) {
        c.fillStyle = crop.leaf;
        c.beginPath(); c.ellipse(sx - 5 + sway, -2, 8, 5, -0.4, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(sx + 5 + sway, -4, 8, 5, 0.4, 0, TAU); c.fill();
        c.fillStyle = crop.col;
        c.beginPath(); c.arc(sx + sway, -6, 4.5, 0, TAU); c.fill();
      }
    } else {
      // Stage 4: lush ripe harvestable crop!
      const bob = Math.sin(time * 5 + p.c * 1.4) * 2;
      c.fillStyle = crop.leaf;
      c.beginPath(); c.ellipse(-14 + sway, 4, 14, 8, -0.3, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(14 + sway, 4, 14, 8, 0.3, 0, TAU); c.fill();
      if (p.crop === 0) { // Turnip
        c.fillStyle = '#f8fafc';
        c.beginPath(); c.arc(sway, 1 + bob, 14, 0, TAU); c.fill();
        c.fillStyle = '#a855f7';
        c.beginPath(); c.arc(sway, -4 + bob, 11, Math.PI, TAU); c.fill();
        c.fillStyle = '#22c55e';
        c.beginPath(); c.ellipse(sway - 5, -16 + bob, 5, 9, -0.35, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(sway + 5, -16 + bob, 5, 9, 0.35, 0, TAU); c.fill();
      } else if (p.crop === 1) { // Corn
        for (const ox of [-10, 10]) {
          rr(c, ox - 6 + sway, -18 + bob, 12, 26, 6, '#facc15', '#ca8a04', 1.4);
          c.fillStyle = '#16a34a';
          c.beginPath(); c.moveTo(ox - 8 + sway, 8 + bob); c.lineTo(ox + sway, -5 + bob); c.lineTo(ox + 8 + sway, 8 + bob); c.fill();
        }
      } else if (p.crop === 2) { // Strawberry
        for (const [ox, oy] of [[-12, -4], [11, -3], [0, 5]]) {
          c.fillStyle = '#f43f5e';
          c.beginPath(); c.arc(ox + sway, oy + bob, 8.5, 0, TAU); c.fill();
          c.fillStyle = '#fde047';
          c.fillRect(ox - 2 + sway, oy - 1 + bob, 2, 2);
          c.fillRect(ox + 2 + sway, oy + 2 + bob, 2, 2);
        }
      } else { // Pumpkin
        c.fillStyle = '#ea580c';
        c.beginPath(); c.ellipse(sway - 9, 0 + bob, 11, 14, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(sway + 9, 0 + bob, 11, 14, 0, 0, TAU); c.fill();
        c.fillStyle = '#f97316';
        c.beginPath(); c.ellipse(sway, 0 + bob, 12, 15, 0, 0, TAU); c.fill();
        rr(c, sway - 3, -19 + bob, 6, 8, 2, '#15803d');
      }
      // Ripe sparkle!
      const sp = 0.5 + 0.5 * Math.sin(time * 7 + p.c * 2 + p.r);
      drawStar(c, 16, -16 + bob, 4 + sp * 3, '#fef08a');
    }
    c.restore();
  }

  function draw() {
    // Meadow background
    const bg = c.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, weather === 'rainy' ? '#3f7d58' : '#58a846');
    bg.addColorStop(1, weather === 'rainy' ? '#2c5c43' : '#3d8234');
    c.fillStyle = bg;
    c.fillRect(0, 0, 960, 540);

    // Subtle sunlit grass stripes
    c.fillStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i < 12; i += 2) c.fillRect(0, 74 + i * 38, 960, 19);

    // Dirt paths
    rr(c, 224, 90, 512, 336, 18, '#c29b61', '#8b683b', 3);
    rr(c, 234, 100, 492, 316, 12, '#78b853');

    // Wildflowers
    for (const fl of flowers) {
      const sw = Math.sin(time * 2.5 + fl.ph) * 2;
      c.fillStyle = fl.col;
      c.beginPath(); c.arc(fl.x + sw, fl.y, 3.5, 0, TAU); c.fill();
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.arc(fl.x + sw, fl.y, 1.5, 0, TAU); c.fill();
    }

    // Wooden Fence around field
    c.fillStyle = '#78350f';
    for (let x = 238; x <= 720; x += 26) {
      c.fillRect(x, 82, 7, 16);
      c.fillRect(x, 420, 7, 16);
    }
    c.fillStyle = '#b45309';
    c.fillRect(236, 86, 490, 4);
    c.fillRect(236, 424, 490, 4);

    // Red Wooden Barn (top-left)
    rr(c, 32, 92, 168, 96, 8, '#b91c1c', '#450a0a', 2.5);
    c.beginPath();
    c.moveTo(22, 114); c.lineTo(116, 62); c.lineTo(210, 114); c.closePath();
    c.fillStyle = '#7f1d1d'; c.fill(); c.strokeStyle = '#fef2f2'; c.lineWidth = 2.5; c.stroke();
    rr(c, 84, 134, 64, 54, 4, '#7c2d12', '#fef2f2', 2);
    c.strokeStyle = '#fef2f2'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(84, 134); c.lineTo(148, 188); c.moveTo(148, 134); c.lineTo(84, 188); c.stroke();
    txt(c, 'BARN', 116, 116, 13, '#fef2f2', 'center', 800);

    // Cute wandering chicken
    c.save();
    c.translate(chicken.x, chicken.y);
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(0, 8, 10, 4, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(0, 0, 10, 8, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(7, -6, 6, 0, TAU); c.fill();
    c.fillStyle = '#ef4444';
    c.beginPath(); c.arc(7, -12, 3, 0, TAU); c.fill();
    c.fillStyle = '#f59e0b';
    c.beginPath(); c.moveTo(12, -7); c.lineTo(17, -5); c.lineTo(12, -3); c.fill();
    c.fillStyle = '#0f172a';
    c.beginPath(); c.arc(9, -7, 1.4, 0, TAU); c.fill();
    c.restore();

    // Watering Pond (bottom-left)
    rr(c, POND.x, POND.y, POND.w, POND.h, 34, '#0284c7', '#bae6fd', 3);
    rr(c, POND.x + 12, POND.y + 12, POND.w - 24, POND.h - 24, 24, '#0ea5e9');
    // Pond ripples & lily pad
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.6;
    const rip = (time * 24) % 28;
    c.beginPath(); c.ellipse(POND.x + 76, POND.y + 62, 10 + rip, 5 + rip * 0.45, 0, 0, TAU); c.stroke();
    c.fillStyle = '#16a34a';
    c.beginPath(); c.arc(POND.x + 138, POND.y + 46, 13, 0.3, TAU - 0.3); c.lineTo(POND.x + 138, POND.y + 46); c.fill();
    c.fillStyle = '#f472b6';
    c.beginPath(); c.arc(POND.x + 138, POND.y + 46, 4.5, 0, TAU); c.fill();
    // Wooden pier
    rr(c, POND.x + 64, POND.y - 8, 54, 26, 4, '#92400e', '#451a03', 2);
    txt(c, 'WATER POND', POND.x + POND.w / 2, POND.y + POND.h - 22, 13, '#e0f2fe', 'center', 800);
    txt(c, 'Click / [E] Refill', POND.x + POND.w / 2, POND.y + POND.h - 8, 10, '#bae6fd', 'center', 700);

    // 6x4 Farm Plots
    for (let i = 0; i < plots.length; i++) {
      const p = plots[i];
      const x = GX + p.c * TW + 3;
      const y = GY + p.r * TH + 3;
      const w = TW - 6, h = TH - 6;
      const fill = !p.tilled ? '#65a34e' : p.watered ? '#5c3419' : '#9a5b2c';
      const stroke = i === selPlot ? '#fef08a' : p.tilled ? '#451a03' : '#4d823b';
      rr(c, x, y, w, h, 8, fill, stroke, i === selPlot ? 2.8 : 1.5);
      if (p.tilled) {
        c.strokeStyle = p.watered ? 'rgba(0,0,0,0.32)' : 'rgba(69,26,3,0.28)';
        c.lineWidth = 2;
        for (let r = 14; r < h - 8; r += 13) {
          c.beginPath(); c.moveTo(x + 8, y + r); c.lineTo(x + w - 8, y + r); c.stroke();
        }
      }
      if (p.crop >= 0) drawCrop(p, x + w / 2, y + h / 2);
      if (p.sprinkler) {
        // Spinning brass corner sprinkler + mist droplets!
        const sx = x + w - 12, sy = y + 12;
        c.save();
        c.translate(sx, sy);
        c.fillStyle = '#0284c7';
        c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
        c.rotate(time * 5);
        c.strokeStyle = '#fde047'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke();
        c.fillStyle = 'rgba(186,230,253,0.85)';
        for (let d = 0; d < 4; d++) {
          const ang = d * Math.PI / 2;
          const dr = 11 + ((time * 28 + d * 4) % 14);
          c.beginPath(); c.arc(Math.cos(ang) * dr, Math.sin(ang) * dr, 2.2, 0, TAU); c.fill();
        }
        c.fillStyle = '#e0f2fe';
        c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill();
        c.restore();
      }
    }

    // Golden harvest scythe crescent arcs
    for (const fx of scytheFX) {
      const a = fx.ttl / 0.36;
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = '#fef08a';
      c.lineWidth = 5 * a;
      c.beginPath();
      c.arc(fx.x, fx.y, 26 + (1 - a) * 16, -2.2, 0.5);
      c.stroke();
      drawStar(c, fx.x + 18, fx.y - 14, 7 * a, fx.col);
      c.restore();
    }

    // Farmer Sprite
    c.save();
    c.translate(farmer.x, farmer.y);
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.ellipse(0, 14, 13, 5, 0, 0, TAU); c.fill();
    // Overalls body
    rr(c, -9, -4, 18, 16, 5, '#2563eb', '#1e3a8a', 1.5);
    c.fillStyle = '#ef4444'; c.fillRect(-7, -4, 14, 5);
    // Head & Straw Hat
    c.fillStyle = '#fed7aa';
    c.beginPath(); c.arc(0, -11, 8.5, 0, TAU); c.fill();
    c.fillStyle = '#facc15';
    c.beginPath(); c.ellipse(0, -16, 15, 5, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(0, -18, 8, Math.PI, TAU); c.fill();
    c.fillStyle = '#dc2626'; c.fillRect(-7.5, -18, 15, 2.5);
    // Tool swing arc
    if (farmer.swing > 0.1) {
      c.strokeStyle = 'rgba(254,240,138,0.85)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(farmer.dir * 8, 0, 18, -1.1, 0.8);
      c.stroke();
    }
    c.restore();

    // Right Panel: Shipping Bin + Town Market Board + Sleep Button
    rr(c, BIN.x, BIN.y, BIN.w, BIN.h, 12, '#78350f', '#f59e0b', 2);
    rr(c, BIN.x + 8, BIN.y + 8, BIN.w - 16, 22, 6, '#92400e');
    txt(c, 'SHIPPING BIN', BIN.x + BIN.w / 2, BIN.y + 19, 12, '#fef3c7', 'center', 800);
    txt(c, `Harvested: ${harvestedCount}`, BIN.x + BIN.w / 2, BIN.y + 46, 14, '#fde68a', 'center', 700);
    txt(c, `Earned: ${totalGold}g`, BIN.x + BIN.w / 2, BIN.y + 65, 12, '#4ade80', 'center', 700);

    // Town Market Order Board
    hud.panel(752, 174, 178, 206, 12, 'rgba(28,25,23,0.9)', '#d97706');
    txt(c, 'TOWN MARKET', 841, 194, 13, '#fbbf24', 'center', 900);
    const oc = CROPS[order.crop];
    txt(c, `${order.who} wants:`, 841, 218, 12, '#e2e8f0', 'center', 700);
    txt(c, `${order.need}× ${oc.name}`, 841, 240, 17, oc.col, 'center', 900);
    hud.bar(770, 258, 142, 14, order.have / order.need, '#4ade80');
    txt(c, `${order.have} / ${order.need}`, 841, 284, 12, '#cbd5e1', 'center', 700);
    txt(c, `Bonus: +${order.bonus}g`, 841, 306, 13, '#facc15', 'center', 800);
    txt(c, `Orders Done: ${ordersDone}`, 841, 330, 12, '#94a3b8', 'center', 700);
    txt(c, `Sprinklers: ${sprinklersBuilt}`, 841, 352, 12, '#38bdf8', 'center', 700);

    // Next Day / Sleep Button
    hud.button(SLEEP_BTN.x, SLEEP_BTN.y, SLEEP_BTN.w, SLEEP_BTN.h, day >= maxDays && !endless ? 'FINISH HARVEST' : 'SLEEP / NEXT DAY', false, '#f59e0b');

    // Weather Atmosphere: Rain + Splash Ripples OR Butterflies + Golden Sunbeams!
    if (weather === 'rainy') {
      c.strokeStyle = 'rgba(186,230,253,0.58)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (const rd of raindrops) {
        c.moveTo(rd.x, rd.y);
        c.lineTo(rd.x - 5, rd.y + 14);
      }
      c.stroke();
      for (const sp of splashes) {
        c.strokeStyle = `rgba(186,230,253,${(1 - sp.t) * 0.55})`;
        c.lineWidth = 1.4;
        c.beginPath();
        c.ellipse(sp.x, sp.y, 2 + sp.t * 10, 1 + sp.t * 4.5, 0, 0, TAU);
        c.stroke();
      }
    } else {
      // Soft diagonal sunbeam shafts across the sunlit valley
      c.save();
      c.fillStyle = `rgba(254,249,195,${0.05 + dayTime * 0.04})`;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(140 + i * 270, 62);
        c.lineTo(220 + i * 270, 62);
        c.lineTo(120 + i * 270, 452);
        c.lineTo(40 + i * 270, 452);
        c.closePath();
        c.fill();
      }
      c.restore();
      // Fluttering seasonal butterflies
      for (const bf of butterflies) {
        const wing = 2.5 + Math.abs(Math.sin(bf.ph)) * 5;
        c.save();
        c.translate(bf.x, bf.y);
        c.fillStyle = bf.col;
        c.beginPath(); c.ellipse(-wing * 0.7, 0, wing, 3.8, -0.3, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(wing * 0.7, 0, wing, 3.8, 0.3, 0, TAU); c.fill();
        c.fillStyle = '#0f172a';
        c.fillRect(-1, -3, 2, 6);
        c.restore();
      }
    }

    // Top HUD Bar
    hud.panel(12, 10, 936, 52, 12, 'rgba(15,23,42,0.88)', 'rgba(255,255,255,0.16)');
    const hr = Math.floor(6 + dayTime * 16);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const hr12 = hr > 12 ? hr - 12 : hr;
    txt(c, endless ? `DAY ${day}` : `DAY ${day}/${maxDays}`, 78, 30, 16, '#facc15', 'center', 900);
    txt(c, `${hr12}:00 ${ampm} · ${weather === 'rainy' ? 'RAINY' : 'SUNNY'}`, 78, 48, 11, weather === 'rainy' ? '#38bdf8' : '#fde047', 'center', 700);

    txt(c, `GOLD: ${gold}g`, 240, 36, 20, '#facc15', 'center', 900);

    // Energy bar
    txt(c, `ENERGY ${energy}/${maxEnergy}`, 415, 24, 11, '#a7f3d0', 'center', 700);
    hud.bar(348, 34, 134, 14, energy / maxEnergy, '#22c55e');

    // Water bar
    txt(c, `WATER ${water}/${maxWater}`, 580, 24, 11, '#bae6fd', 'center', 700);
    hud.bar(514, 34, 134, 14, water / maxWater, '#0ea5e9');

    // Day Progress
    txt(c, 'DAYLIGHT', 744, 24, 11, '#fde68a', 'center', 700);
    hud.bar(678, 34, 134, 14, 1 - dayTime, '#f59e0b');

    txt(c, `SCORE ${score}`, 884, 36, 15, '#f8fafc', 'center', 800);

    // Bottom Toolbar: 5 Tools + 4 Seed Chips
    hud.panel(12, 452, 936, 78, 12, 'rgba(15,23,42,0.92)', 'rgba(255,255,255,0.16)');
    for (let i = 0; i < TOOLS.length; i++) {
      const t = TOOLS[i];
      const bx = 24 + i * 96, by = 463;
      const active = tool === i;
      rr(c, bx, by, 88, 56, 10, active ? t.col : 'rgba(30,41,59,0.92)', active ? '#ffffff' : 'rgba(255,255,255,0.18)', active ? 2.5 : 1.2);
      txt(c, `[${t.key}]`, bx + 16, by + 14, 10, active ? '#0f172a' : '#94a3b8', 'center', 800);
      txt(c, t.name, bx + 44, by + 32, 13, active ? '#0f172a' : '#f8fafc', 'center', 800);
      if (i === 4) txt(c, '120g · 5 tiles', bx + 44, by + 48, 9, active ? '#0f172a' : '#7dd3fc', 'center', 700);
    }

    // Seed Picker Chips
    txt(c, 'SEEDS:', 536, 491, 12, '#94a3b8', 'center', 800);
    for (let i = 0; i < CROPS.length; i++) {
      const cr = CROPS[i];
      const sx = 570 + i * 92, sy = 463;
      const on = seedIdx === i && tool === 2;
      const chosen = seedIdx === i;
      rr(c, sx, sy, 86, 56, 10, on ? '#14532d' : 'rgba(30,41,59,0.92)', chosen ? cr.col : 'rgba(255,255,255,0.16)', chosen ? 2.4 : 1.2);
      txt(c, cr.name, sx + 43, sy + 16, 12, cr.col, 'center', 800);
      txt(c, `${cr.cost}g→${cr.sell}g`, sx + 43, sy + 33, 10, '#e2e8f0', 'center', 700);
      txt(c, `${cr.days}d${cr.regrow ? ' ♻' : ''}`, sx + 43, sy + 47, 10, '#94a3b8', 'center', 700);
    }

    // Morning dawn flash
    if (dayFade > 0.01) {
      c.fillStyle = `rgba(254,249,195,${dayFade * 0.45})`;
      c.fillRect(0, 0, 960, 540);
    }
  }

  function pointer(type, x, y) {
    if (over) return;
    if (type === 'up') { dragging = false; lastDragPlot = -1; return; }
    if (type === 'down') {
      dragging = true;
      if (inRect(x, y, POND.x, POND.y, POND.w, POND.h)) { refillCan(); return; }
      if (inRect(x, y, SLEEP_BTN.x, SLEEP_BTN.y, SLEEP_BTN.w, SLEEP_BTN.h)) { nextDay(); return; }
      for (let i = 0; i < TOOLS.length; i++) {
        if (inRect(x, y, 24 + i * 96, 463, 88, 56)) { tool = i; g.fx('click'); return; }
      }
      for (let i = 0; i < CROPS.length; i++) {
        if (inRect(x, y, 570 + i * 92, 463, 86, 56)) { seedIdx = i; tool = 2; g.fx('click'); return; }
      }
      const pi = plotAt(x, y);
      if (pi >= 0) { lastDragPlot = pi; applyTool(pi); }
    } else if (type === 'move' && dragging) {
      const pi = plotAt(x, y);
      if (pi >= 0 && pi !== lastDragPlot) { lastDragPlot = pi; applyTool(pi); }
    }
  }

  function key(code) {
    if (over) return;
    if (code >= 'Digit1' && code <= 'Digit5') { tool = Number(code[5]) - 1; g.fx('click'); return; }
    if (code === 'KeyQ') { seedIdx = (seedIdx + CROPS.length - 1) % CROPS.length; tool = 2; g.fx('click'); return; }
    if (code === 'KeyE') { refillCan(); return; }
    if (code === 'KeyC') { seedIdx = (seedIdx + 1) % CROPS.length; tool = 2; g.fx('click'); return; }
    if (code === 'Enter') { nextDay(); return; }
    if (code === 'Space') { applyTool(selPlot); return; }
    const col = selPlot % COLS, row = Math.floor(selPlot / COLS);
    if ((code === 'ArrowLeft' || code === 'KeyA') && col > 0) selPlot--;
    if ((code === 'ArrowRight' || code === 'KeyD') && col < COLS - 1) selPlot++;
    if ((code === 'ArrowUp' || code === 'KeyW') && row > 0) selPlot -= COLS;
    if ((code === 'ArrowDown' || code === 'KeyS') && row < ROWS - 1) selPlot += COLS;
    const [px, py] = plotCenter(selPlot);
    farmer.tx = px; farmer.ty = py - 8;
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'farm',
  title: 'Harvest Valley',
  cat: 'Sim',
  counterpart: 'Stardew Valley',
  create: createFarm,
  description: 'Till rich soil, water crops across sunny and rainy days, install auto-sprinklers, and fulfill town market orders to build a thriving valley farm.',
  guide: '1–5|Select tool,Click / Drag|Farm plots,Q C|Cycle seeds,E|Refill can,Enter|Sleep / Next day,WASD / Space|Move & use tool',
  modes: ['20-Day Harvest', 'Endless Farm'],
  modeDetails: [
    'Maximize your gold and town market bonuses before the Day 20 Harvest Festival.',
    'Build your dream automated valley homestead indefinitely with sprinklers and endless orders.'
  ],
  mastery: [
    'Strawberries regrow after harvest, and rain auto-waters every tilled plot for free!',
    'Harvest 10 crops or earn 400g total.',
    'Complete 3 Town Market orders and reach 1,500g.',
    'Earn 3,500g total (or place 3 Sprinklers and earn 3,000g).'
  ],
  playTips: 'Place Auto-Sprinklers in the center rows so each one waters 5 plots automatically every dawn. Use the Scythe [4] to sweep-harvest multiple adjacent ripe crops in a single swing, and watch the Town Market board for massive bonus payouts.',
  aliases: 'farm harvest valley stardew crops farming agriculture sim gardening sprinklers',
  soundBank: 3,
  controller: ['Space', 'Enter', 'KeyE', 'KeyC', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    h.sky('#1d4ed8', '#38bdf8', '#fde68a');
    h.glow(475, 78, 120, '#fef08add');
    h.dot(475, 78, 34, '#fffbeb');
    // Rolling meadow hills
    h.ell(140, 260, 290, 110, '#22c55e');
    h.ell(470, 270, 310, 120, '#16a34a');
    h.rect(-100, 225, 800, 130, '#4ade80');
    // Red Barn
    h.place(125, 178, 1, 0, () => {
      h.rect(-62, -26, 124, 72, '#b91c1c');
      h.path([-74, -22, 0, -70, 74, -22], '#7f1d1d');
      h.rect(-24, 4, 48, 42, '#7c2d12');
      h.line(-24, 4, 24, 46, '#fef2f2', 3);
      h.line(24, 4, -24, 46, '#fef2f2', 3);
    });
    // Rich tilled crop rows
    for (let r = 0; r < 3; r++) {
      const y = 236 + r * 30;
      h.rr(h.c, 220 - r * 18, y, 330 + r * 30, 22, 8, '#78350f', '#451a03', 2);
      for (let i = 0; i < 6; i++) {
        const px = 248 - r * 12 + i * 54;
        if (r === 2) {
          h.ell(px, y + 6, 14, 11, '#f97316');
          h.rect(px - 2, y - 9, 4, 7, '#15803d');
        } else if (r === 1) {
          h.dot(px, y + 4, 9, '#f8fafc');
          h.ell(px, y - 5, 11, 5, '#22c55e');
        } else {
          h.rr(h.c, px - 5, y - 10, 10, 18, 4, '#facc15');
        }
      }
    }
    // Spinning sprinkler water arcs
    h.place(375, 222 + h.float * 2, 1, 0, () => {
      h.glow(0, 0, 48, '#38bdf899');
      h.dot(0, 0, 9, '#f59e0b');
      for (let a = 0; a < 6; a++) {
        const ang = a * Math.PI / 3 + h.tilt * 0.6;
        h.dot(Math.cos(ang) * 28, Math.sin(ang) * 14 - 8, 4, '#bae6fd');
      }
    });
    h.sparkle(480, 180 + h.float * 3, 12, '#fef08a');
    h.sparkle(250, 130, 8, '#ffffff');
  }
});

// ============================================================================
// 2. LEMONADE TYCOON (lemonade) — Counterpart: Lemonade Stand
// ============================================================================
function createLemonade(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const maxDays = g.mode === 1 ? 30 : 14;

  const WEATHERS = [
    { id: 'heat', name: 'Heatwave', temp: '98°F', col: '#f97316', demand: 1.48, idealIce: 4, priceTol: 1.25 },
    { id: 'sunny', name: 'Sunny', temp: '84°F', col: '#facc15', demand: 1.15, idealIce: 3, priceTol: 1.05 },
    { id: 'cloudy', name: 'Cloudy', temp: '72°F', col: '#94a3b8', demand: 0.85, idealIce: 2, priceTol: 0.92 },
    { id: 'rainy', name: 'Rainy', temp: '62°F', col: '#38bdf8', demand: 0.56, idealIce: 1, priceTol: 0.82 }
  ];

  let day = 1;
  let phase = 'prep'; // 'prep' | 'sim' | 'summary'
  let cash = 38.0;
  let startCash = 38.0;
  let rep = 2.6; // 1.0 .. 5.0
  let lemons = 12, sugar = 12, ice = 18, cups = 24;
  let recLemons = 4, recSugar = 4, recIce = 3;
  let price = 1.75;
  let upgrades = { juicer: false, umbrella: false, park: false };

  let weather = WEATHERS[1];
  let simTime = 0, simDur = 17, fast = false;
  let spawnTimer = 0;
  let daySold = 0, dayRev = 0, dayMissed = 0, dayHappy = 0, dayTotal = 0;
  let totalSold = 0, totalProfit = 0;
  let score = 0;
  let time = 0;
  let over = false;
  let walkers = [];
  let bubbles = [];
  let lastSummary = null;
  let pitcherCups = 0;

  function rollWeather() {
    const r = gameRoll();
    if (r < 0.25) return WEATHERS[0];
    if (r < 0.62) return WEATHERS[1];
    if (r < 0.84) return WEATHERS[2];
    return WEATHERS[3];
  }
  weather = rollWeather();

  function maxMakeableCups() {
    const yieldPerPitcher = upgrades.juicer ? 8 : 6;
    const pByL = Math.floor(lemons / recLemons);
    const pByS = Math.floor(sugar / recSugar);
    const byPitcher = Math.min(pByL, pByS) * yieldPerPitcher + pitcherCups;
    const byIce = recIce > 0 ? Math.floor(ice / recIce) : 999;
    return Math.min(byPitcher, byIce, cups);
  }

  function updateScore() {
    const upgCount = (upgrades.juicer ? 1 : 0) + (upgrades.umbrella ? 1 : 0) + (upgrades.park ? 1 : 0);
    score = Math.max(0, Math.round(cash * 10 + totalSold * 12 + rep * 120 + upgCount * 220));
    g.score(score);
    if (totalProfit >= 100 || cash >= 110) g.medal(0);
    if (rep >= 4.0 && upgCount >= 2) g.medal(1);
    if (cash >= (g.mode === 1 ? 650 : 350)) g.medal(2);
  }

  function buySupply(kind, qty, cost) {
    if (cash + 0.001 < cost) { g.fx('hit'); g.popup(480, 260, 'Not enough cash!', '#f87171'); return; }
    cash = Math.round((cash - cost) * 100) / 100;
    if (kind === 'lemons') lemons += qty;
    if (kind === 'sugar') sugar += qty;
    if (kind === 'ice') ice += qty;
    if (kind === 'cups') cups += qty;
    g.fx('click');
  }

  function buyUpgrade(key, cost) {
    if (upgrades[key]) return;
    if (cash + 0.001 < cost) { g.fx('hit'); g.popup(740, 260, 'Need more cash!', '#f87171'); return; }
    cash = Math.round((cash - cost) * 100) / 100;
    upgrades[key] = true;
    rep = Math.min(5.0, rep + 0.25);
    g.fx('clear');
    g.burst(740, 300, '#facc15', 22);
    g.popup(740, 260, 'UPGRADED!', '#4ade80');
    updateScore();
  }

  function startDay() {
    if (maxMakeableCups() <= 0) {
      g.fx('hit');
      g.popup(480, 440, 'Buy supplies first!', '#f87171');
      return;
    }
    phase = 'sim';
    simTime = 0;
    fast = false;
    spawnTimer = 0.35;
    walkers = [];
    bubbles = [];
    daySold = 0; dayRev = 0; dayMissed = 0; dayHappy = 0; dayTotal = 0;
    pitcherCups = 0;
    g.fx('score');
  }

  function evaluateTaste() {
    // Sweet spot: ~4 lemons, ~4 sugar, weather-matched ice
    const ratioDiff = recLemons - recSugar;
    const strength = recLemons + recSugar;
    if (strength <= 4) return { score: 0.45, msg: 'Watery...', good: false };
    if (ratioDiff >= 2) return { score: 0.52, msg: 'Too sour!', good: false };
    if (ratioDiff <= -2) return { score: 0.55, msg: 'Too sweet!', good: false };
    const iceDiff = recIce - weather.idealIce;
    if (iceDiff <= -2 && weather.id === 'heat') return { score: 0.65, msg: 'Needs ice!', good: false };
    if (iceDiff >= 3 && weather.id === 'rainy') return { score: 0.68, msg: 'Too chilly!', good: false };
    if (strength >= 7 && Math.abs(ratioDiff) <= 1 && Math.abs(iceDiff) <= 1) {
      return { score: 1.0, msg: pick(['Perfect! ★', 'Best ever!', 'So refreshing!']), good: true };
    }
    return { score: 0.86, msg: pick(['Yum!', 'Tasty!', 'Nice cup!']), good: true };
  }

  function serveCup() {
    if (cups <= 0 || ice < recIce) return false;
    if (pitcherCups <= 0) {
      if (lemons < recLemons || sugar < recSugar) return false;
      lemons -= recLemons;
      sugar -= recSugar;
      pitcherCups = upgrades.juicer ? 8 : 6;
    }
    pitcherCups--;
    cups--;
    ice -= recIce;
    return true;
  }

  function spawnWalker() {
    const left = gameRoll() < 0.5;
    const w = {
      x: left ? -24 : 984,
      y: rand(358, 412),
      vx: (left ? 1 : -1) * rand(82, 128),
      dir: left ? 1 : -1,
      shirt: pick(['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#ec4899', '#14b8a6', '#f97316']),
      hair: pick(['#1e293b', '#78350f', '#facc15', '#b45309', '#475569']),
      skin: pick(['#fed7aa', '#fdba74', '#d6a27a', '#8d5524']),
      state: 'walk', // 'walk' | 'stop' | 'leave'
      wait: 0,
      decided: false,
      bob: rand(0, TAU)
    };
    walkers.push(w);
  }

  function finishSim() {
    const meltedIce = Math.floor(ice * (weather.id === 'heat' ? 0.85 : 0.6));
    ice = Math.max(0, ice - meltedIce);
    const satPct = daySold > 0 ? Math.round((dayHappy / daySold) * 100) : 0;
    const netDay = Math.round(dayRev * 100) / 100;
    totalProfit = Math.round((cash - startCash) * 100) / 100;
    lastSummary = { day, sold: daySold, rev: netDay, meltedIce, satPct, missed: dayMissed };
    phase = 'summary';
    updateScore();
    g.fx('clear');
  }

  function nextMorning() {
    if (day >= maxDays) {
      over = true;
      updateScore();
      g.over(
        cash >= 250 ? 'Lemonade Mogul!' : 'Summer Complete!',
        `${maxDays} days · $${cash.toFixed(2)} cash · ${totalSold} cups sold · ${rep.toFixed(1)}★`
      );
      return;
    }
    day++;
    weather = rollWeather();
    phase = 'prep';
    g.fx('click');
  }

  function update(dt) {
    if (over) return;
    time += dt;
    if (phase !== 'sim') return;

    const stepDt = dt * (fast ? 2.4 : 1);
    simTime += stepDt;

    const parkMult = upgrades.park ? 1.65 : 1.0;
    const rainSave = weather.id === 'rainy' && upgrades.umbrella ? 1.35 : 1.0;
    const traffic = weather.demand * parkMult * rainSave * (0.75 + rep * 0.14);
    spawnTimer -= stepDt;
    if (spawnTimer <= 0 && simTime < simDur - 2.2) {
      spawnWalker();
      spawnTimer = clamp(1.15 / traffic, 0.24, 1.45);
    }

    const standX = 480;
    for (let i = walkers.length - 1; i >= 0; i--) {
      const w = walkers[i];
      w.bob += stepDt * 11;
      if (w.state === 'walk') {
        w.x += w.vx * stepDt;
        if (!w.decided && Math.abs(w.x - standX) < 52) {
          w.decided = true;
          dayTotal++;
          const maxFair = (1.55 + rep * 0.28 + (upgrades.park ? 0.55 : 0) + (upgrades.umbrella ? 0.2 : 0)) * weather.priceTol;
          const chance = clamp((maxFair - price + 0.85) / 1.65, 0.05, 0.96);
          if (gameRoll() < chance) {
            w.state = 'stop';
            w.wait = upgrades.juicer ? 0.35 : 0.62;
          } else {
            dayMissed++;
            bubbles.push({ x: w.x, y: w.y - 34, text: price > maxFair ? 'Too pricey!' : 'Not thirsty', col: '#ef4444', ttl: 1.25 });
            w.state = 'leave';
          }
        }
      } else if (w.state === 'stop') {
        w.wait -= stepDt;
        if (w.wait <= 0) {
          if (serveCup()) {
            daySold++;
            totalSold++;
            dayRev = Math.round((dayRev + price) * 100) / 100;
            cash = Math.round((cash + price) * 100) / 100;
            const taste = evaluateTaste();
            if (taste.good) {
              dayHappy++;
              rep = Math.min(5.0, rep + (taste.score > 0.95 ? 0.06 : 0.03));
            } else {
              rep = Math.max(1.0, rep - 0.06);
            }
            bubbles.push({ x: w.x, y: w.y - 36, text: taste.msg, col: taste.good ? '#15803d' : '#d97706', ttl: 1.5 });
            g.fx('score');
            g.note?.(84, 0.08, 'sine', 0.22);
            g.note?.(88, 0.14, 'sine', 0.24);
            if (taste.score > 0.95) {
              g.chord?.([72, 76, 79, 84], 0.26, 'triangle', 0.2);
              g.ring?.(standX, 286, '#facc15', 52);
            }
            g.burst(standX, 290, '#facc15', 10);
            g.popup(standX + rand(-30, 30), 260, `+$${price.toFixed(2)}`, '#4ade80');
            updateScore();
          } else {
            dayMissed++;
            rep = Math.max(1.0, rep - 0.04);
            bubbles.push({ x: w.x, y: w.y - 36, text: 'Sold out!!', col: '#dc2626', ttl: 1.3 });
            g.fx('tap');
          }
          w.state = 'leave';
        }
      } else {
        w.x += w.vx * stepDt;
        if (w.x < -40 || w.x > 1000) walkers.splice(i, 1);
      }
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
      bubbles[i].y -= stepDt * 18;
      bubbles[i].ttl -= stepDt;
      if (bubbles[i].ttl <= 0) bubbles.splice(i, 1);
    }

    if (simTime >= simDur && walkers.length === 0) finishSim();
    else if (simTime >= simDur + 2.5) finishSim();
  }

  function drawScene() {
    // Sky based on weather
    const sky = c.createLinearGradient(0, 0, 0, 340);
    if (weather.id === 'heat') { sky.addColorStop(0, '#f97316'); sky.addColorStop(1, '#fef08a'); }
    else if (weather.id === 'sunny') { sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd'); }
    else if (weather.id === 'cloudy') { sky.addColorStop(0, '#64748b'); sky.addColorStop(1, '#cbd5e1'); }
    else { sky.addColorStop(0, '#334155'); sky.addColorStop(1, '#64748b'); }
    c.fillStyle = sky;
    c.fillRect(0, 0, 960, 340);

    // Sun with animated golden rays & gliding summer birds
    if (weather.id === 'heat' || weather.id === 'sunny') {
      c.save();
      c.translate(820, 108);
      c.rotate(time * 0.25);
      c.strokeStyle = 'rgba(254,240,138,0.42)';
      c.lineWidth = 3;
      for (let r = 0; r < 10; r++) {
        const a = (r / 10) * TAU;
        c.beginPath(); c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); c.lineTo(Math.cos(a) * 68, Math.sin(a) * 68); c.stroke();
      }
      c.restore();
      c.fillStyle = 'rgba(254,240,138,0.3)';
      c.beginPath(); c.arc(820, 108, 62, 0, TAU); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(820, 108, 34, 0, TAU); c.fill();
      // Gliding neighborhood sky birds
      c.strokeStyle = 'rgba(15,23,42,0.45)'; c.lineWidth = 2;
      for (let b = 0; b < 3; b++) {
        const bx = ((b * 280 + time * 42) % 1040) - 40;
        const by = 82 + b * 22 + Math.sin(time * 3 + b) * 6;
        const flap = Math.sin(time * 9 + b * 2) * 5;
        c.beginPath(); c.moveTo(bx - 8, by + flap); c.quadraticCurveTo(bx - 3, by - 4, bx, by); c.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap); c.stroke();
      }
    }
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 250 + time * 18) % 1080) - 60;
      const cy = 96 + (i % 2) * 32;
      c.fillStyle = weather.id === 'rainy' ? '#94a3b8' : 'rgba(255,255,255,0.85)';
      c.beginPath(); c.arc(cx, cy, 24, 0, TAU); c.arc(cx + 22, cy - 6, 20, 0, TAU); c.arc(cx + 42, cy, 22, 0, TAU); c.fill();
    }

    // Background lawn & park lake if upgraded
    c.fillStyle = upgrades.park ? '#16a34a' : '#22c55e';
    c.fillRect(0, 268, 960, 82);
    if (upgrades.park) {
      c.fillStyle = '#0ea5e9';
      c.beginPath(); c.ellipse(190, 300, 130, 26, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(780, 300, 120, 24, 0, 0, TAU); c.fill();
      // Shimmer ripples on park lake
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(190, 300, 30 + ((time * 24) % 50), 8, 0, 0, TAU); c.stroke();
    } else {
      // Cozy neighborhood houses & white picket fence
      for (const hx of [85, 760]) {
        rr(c, hx, 198, 118, 80, 4, hx < 400 ? '#fef3c7' : '#e0f2fe', '#94a3b8', 2);
        rr(c, hx + 18, 218, 26, 24, 3, '#bae6fd', '#64748b', 1.4);
        rr(c, hx + 72, 218, 26, 24, 3, '#bae6fd', '#64748b', 1.4);
        rr(c, hx + 48, 244, 22, 34, 3, '#92400e');
        c.beginPath(); c.moveTo(hx - 10, 202); c.lineTo(hx + 59, 152); c.lineTo(hx + 128, 202); c.closePath();
        c.fillStyle = hx < 400 ? '#dc2626' : '#2563eb'; c.fill();
      }
      c.fillStyle = '#f8fafc';
      for (let fx = 0; fx < 960; fx += 20) c.fillRect(fx, 294, 8, 36);
      c.fillRect(0, 304, 960, 5);
    }

    // Swaying lush neighborhood oak trees flanking the stand
    for (const tx of [285, 675]) {
      const sway = Math.sin(time * 1.9 + tx) * 3;
      c.fillStyle = '#78350f'; c.fillRect(tx - 8, 246, 16, 62);
      c.fillStyle = '#15803d'; c.beginPath(); c.arc(tx + sway, 226, 36, 0, TAU); c.fill();
      c.fillStyle = '#22c55e'; c.beginPath(); c.arc(tx - 14 + sway, 232, 24, 0, TAU); c.arc(tx + 16 + sway, 230, 24, 0, TAU); c.fill();
    }

    // Sidewalk & Street
    c.fillStyle = '#cbd5e1'; c.fillRect(0, 342, 960, 88);
    c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5;
    for (let sx = 0; sx < 960; sx += 80) { c.beginPath(); c.moveTo(sx, 342); c.lineTo(sx, 430); c.stroke(); }
    c.fillStyle = '#334155'; c.fillRect(0, 430, 960, 110);
    c.fillStyle = '#facc15';
    for (let rx = 20; rx < 960; rx += 74) c.fillRect(rx, 480, 38, 6);

    // Lemonade Stand at center
    const sx = 398, sy = 248;
    // Umbrella upgrade
    if (upgrades.umbrella) {
      c.fillStyle = '#475569'; c.fillRect(sx + 138, sy - 58, 6, 130);
      c.beginPath(); c.arc(sx + 141, sy - 42, 54, Math.PI, TAU); c.fillStyle = '#ef4444'; c.fill();
      c.beginPath(); c.arc(sx + 141, sy - 42, 34, Math.PI, TAU); c.fillStyle = '#fef08a'; c.fill();
    }
    // Stand posts & striped awning
    c.fillStyle = '#92400e'; c.fillRect(sx + 8, sy - 26, 8, 108); c.fillRect(sx + 148, sy - 26, 8, 108);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 === 0 ? '#facc15' : '#ffffff';
      c.fillRect(sx - 4 + i * 21.5, sy - 42, 21.5, 24);
    }
    rr(c, sx - 4, sy - 42, 172, 24, 4, null, '#a16207', 2);
    // Kid entrepreneur (waves happily when serving!)
    const servingNow = walkers.some(w => w.state === 'stop');
    c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(sx + 82, sy + 14 + (servingNow ? Math.sin(time * 16) * 2 : 0), 15, 0, TAU); c.fill();
    c.fillStyle = '#3b82f6'; c.beginPath(); c.arc(sx + 82, sy + 8, 15, Math.PI, TAU); c.fill();
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(sx + 77, sy + 14, 2, 0, TAU); c.arc(sx + 87, sy + 14, 2, 0, TAU); c.fill();
    // Wooden Counter
    rr(c, sx, sy + 32, 164, 58, 6, '#d97706', '#78350f', 2.5);
    rr(c, sx + 14, sy + 44, 136, 34, 6, '#fef9c3', '#ca8a04', 1.5);
    txt(c, `LEMONADE $${price.toFixed(2)}`, sx + 82, sy + 61, 13, '#854d0e', 'center', 900);
    // Frosted Glass Pitcher & pouring golden stream when serving!
    rr(c, sx + 22, sy + 6, 26, 28, 5, 'rgba(255,255,255,0.75)', '#94a3b8', 1.5);
    rr(c, sx + 25, sy + 12, 20, 20, 3, '#fde047');
    if (servingNow) {
      c.strokeStyle = '#fde047'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(sx + 48, sy + 14); c.quadraticCurveTo(sx + 60, sy + 16, sx + 60, sy + 32); c.stroke();
      rr(c, sx + 53, sy + 20, 14, 14, 3, '#fef08a', '#ffffff', 1.2);
    }
    if (upgrades.juicer) {
      rr(c, sx + 114, sy + 8, 28, 26, 6, '#e2e8f0', '#475569', 1.5);
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(sx + 128, sy + 14, 7, Math.PI, TAU); c.fill();
    }

    // Walkers
    for (const w of walkers) {
      const by = Math.abs(Math.sin(w.bob)) * 4;
      c.save();
      c.translate(w.x, w.y - by);
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.beginPath(); c.ellipse(0, 16 + by, 11, 4, 0, 0, TAU); c.fill();
      rr(c, -9, -6, 18, 20, 6, w.shirt, '#0f172a', 1.4);
      c.fillStyle = w.skin; c.beginPath(); c.arc(0, -14, 9, 0, TAU); c.fill();
      c.fillStyle = w.hair; c.beginPath(); c.arc(0, -17, 9, Math.PI, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(w.dir * 3, -14, 1.5, 0, TAU); c.fill();
      c.restore();
    }

    // Reaction speech bubbles
    for (const b of bubbles) drawBubble(c, b.x, b.y, b.text, b.col);

    // Rain streaks
    if (weather.id === 'rainy') {
      c.strokeStyle = 'rgba(186,230,253,0.55)';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = 0; i < 45; i++) {
        const rx = (i * 37 + time * 120) % 960;
        const ry = (i * 83 + time * 420) % 540;
        c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 13);
      }
      c.stroke();
    }
  }

  function draw() {
    drawScene();

    // Top HUD
    hud.panel(12, 10, 936, 52, 12, 'rgba(15,23,42,0.9)', 'rgba(255,255,255,0.16)');
    txt(c, `DAY ${day}/${maxDays}`, 78, 36, 18, '#facc15', 'center', 900);
    txt(c, `CASH: $${cash.toFixed(2)}`, 225, 36, 19, '#4ade80', 'center', 900);
    txt(c, `REP: ${rep.toFixed(1)} ★`, 382, 36, 17, '#fbbf24', 'center', 800);
    hud.pill(464, 21, 184, 30, `${weather.name} · ${weather.temp}`, weather.col);
    txt(c, `CUPS READY: ${maxMakeableCups()}`, 740, 36, 14, '#e2e8f0', 'center', 800);
    txt(c, `SOLD: ${totalSold}`, 884, 36, 15, '#38bdf8', 'center', 800);

    if (phase === 'prep') {
      // Morning Prep Overlay Board
      hud.panel(22, 74, 916, 452, 16, 'rgba(10,16,28,0.94)', '#facc15');
      txt(c, `MORNING PREP — DAY ${day} (${weather.name} ${weather.temp})`, 480, 102, 20, '#facc15', 'center', 900);

      // Column 1: Supply Market
      hud.panel(38, 124, 290, 322, 12, 'rgba(30,41,59,0.75)', 'rgba(255,255,255,0.14)');
      txt(c, 'SUPPLY MARKET', 183, 146, 14, '#38bdf8', 'center', 900);
      const rows = [
        { k: 'lemons', label: 'Lemons', qty: lemons, col: '#facc15', a: [6, 3], b: [18, 8] },
        { k: 'sugar', label: 'Sugar', qty: sugar, col: '#f8fafc', a: [6, 2], b: [18, 5] },
        { k: 'ice', label: 'Ice Cubes', qty: ice, col: '#38bdf8', a: [12, 1.5], b: [36, 4] },
        { k: 'cups', label: 'Cups', qty: cups, col: '#fb923c', a: [12, 1.5], b: [36, 4] }
      ];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i], ry = 166 + i * 68;
        txt(c, `${r.label}: ${r.qty}`, 54, ry + 14, 14, r.col, 'left', 800);
        hud.button(52, ry + 26, 124, 32, `+${r.a[0]} ($${r.a[1].toFixed(2)})`, false, '#38bdf8');
        hud.button(186, ry + 26, 128, 32, `+${r.b[0]} ($${r.b[1].toFixed(2)})`, false, '#22c55e');
      }

      // Column 2: Recipe & Price Tuner
      hud.panel(342, 124, 292, 322, 12, 'rgba(30,41,59,0.75)', 'rgba(255,255,255,0.14)');
      txt(c, 'RECIPE & PRICE', 488, 146, 14, '#facc15', 'center', 900);
      const tuners = [
        { label: 'Lemons / Pitcher', val: `${recLemons}`, hint: 'Ideal ~4' },
        { label: 'Sugar / Pitcher', val: `${recSugar}`, hint: 'Ideal ~4' },
        { label: 'Ice / Cup', val: `${recIce}`, hint: `Weather ideal: ${weather.idealIce}` },
        { label: 'Price / Cup', val: `$${price.toFixed(2)}`, hint: `Est. max ${maxMakeableCups()} cups` }
      ];
      for (let i = 0; i < tuners.length; i++) {
        const t = tuners[i], ty = 170 + i * 66;
        txt(c, t.label, 358, ty + 8, 13, '#e2e8f0', 'left', 700);
        txt(c, t.hint, 358, ty + 25, 11, '#94a3b8', 'left', 600);
        hud.button(504, ty + 2, 34, 32, '-', false, '#64748b');
        txt(c, t.val, 566, ty + 18, 15, '#fef08a', 'center', 900);
        hud.button(594, ty + 2, 30, 32, '+', false, '#facc15');
      }

      // Column 3: Upgrades
      hud.panel(648, 124, 274, 322, 12, 'rgba(30,41,59,0.75)', 'rgba(255,255,255,0.14)');
      txt(c, 'STAND UPGRADES', 785, 146, 14, '#4ade80', 'center', 900);
      const upgs = [
        { k: 'juicer', name: 'Electric Juicer', cost: 35, desc: '+33% yield & faster serve' },
        { k: 'umbrella', name: 'Sun Umbrella', cost: 45, desc: 'Blocks rain + higher tips' },
        { k: 'park', name: 'Park Spot Permit', cost: 80, desc: '+65% park traffic & tips' }
      ];
      for (let i = 0; i < upgs.length; i++) {
        const u = upgs[i], uy = 170 + i * 86;
        const owned = upgrades[u.k];
        rr(c, 662, uy, 246, 74, 10, owned ? 'rgba(22,101,52,0.55)' : 'rgba(15,23,42,0.85)', owned ? '#4ade80' : 'rgba(255,255,255,0.16)', 1.5);
        txt(c, u.name, 674, uy + 18, 13.5, owned ? '#4ade80' : '#f8fafc', 'left', 800);
        txt(c, u.desc, 674, uy + 35, 10.5, '#cbd5e1', 'left', 600);
        hud.button(796, uy + 46, 102, 22, owned ? 'OWNED ✓' : `BUY $${u.cost}`, owned, '#4ade80');
      }

      // Open Stand CTA
      hud.button(320, 460, 320, 52, 'OPEN STAND ▶  [SPACE]', true, '#4ade80');
    } else if (phase === 'sim') {
      // Live street bottom HUD
      hud.panel(12, 468, 936, 60, 12, 'rgba(15,23,42,0.9)', 'rgba(255,255,255,0.18)');
      txt(c, `DAY ${day} LIVE`, 82, 490, 14, '#facc15', 'center', 900);
      hud.bar(144, 490, 200, 16, simTime / simDur, '#4ade80');
      txt(c, `Sold: ${daySold}  ·  Revenue: $${dayRev.toFixed(2)}  ·  Missed: ${dayMissed}`, 540, 498, 15, '#f8fafc', 'center', 800);
      hud.button(786, 480, 148, 36, fast ? 'SPEED 2× ON' : 'FAST 2× [F]', fast, '#38bdf8');
    } else if (phase === 'summary' && lastSummary) {
      hud.panel(250, 122, 460, 296, 18, 'rgba(10,16,28,0.96)', '#facc15');
      txt(c, `END OF DAY ${lastSummary.day} LEDGER`, 480, 156, 22, '#facc15', 'center', 900);
      txt(c, `Cups Sold: ${lastSummary.sold}`, 480, 200, 18, '#f8fafc', 'center', 800);
      txt(c, `Daily Revenue: +$${lastSummary.rev.toFixed(2)}`, 480, 232, 18, '#4ade80', 'center', 800);
      txt(c, `Customer Satisfaction: ${lastSummary.satPct}%`, 480, 264, 16, '#38bdf8', 'center', 700);
      txt(c, `Ice Melted Overnight: ${lastSummary.meltedIce} cubes`, 480, 294, 14, '#94a3b8', 'center', 700);
      txt(c, `Walk-bys / Missed: ${lastSummary.missed}  ·  Reputation: ${rep.toFixed(1)}★`, 480, 322, 14, '#fbbf24', 'center', 700);
      hud.button(340, 352, 280, 48, day >= maxDays ? 'VIEW FINAL RESULTS' : 'NEXT MORNING ▶', true, '#facc15');
    }
  }

  function pointer(type, x, y) {
    if (over || type !== 'down') return;
    if (phase === 'prep') {
      // Supplies
      const rows = [
        ['lemons', 6, 3, 18, 8],
        ['sugar', 6, 2, 18, 5],
        ['ice', 12, 1.5, 36, 4],
        ['cups', 12, 1.5, 36, 4]
      ];
      for (let i = 0; i < rows.length; i++) {
        const [k, q1, c1, q2, c2] = rows[i];
        const ry = 166 + i * 68;
        if (inRect(x, y, 52, ry + 26, 124, 32)) { buySupply(k, q1, c1); return; }
        if (inRect(x, y, 186, ry + 26, 128, 32)) { buySupply(k, q2, c2); return; }
      }
      // Recipe & Price
      for (let i = 0; i < 4; i++) {
        const ty = 170 + i * 66;
        if (inRect(x, y, 504, ty + 2, 34, 32)) {
          if (i === 0) recLemons = Math.max(1, recLemons - 1);
          if (i === 1) recSugar = Math.max(1, recSugar - 1);
          if (i === 2) recIce = Math.max(0, recIce - 1);
          if (i === 3) price = Math.max(0.5, Math.round((price - 0.25) * 100) / 100);
          g.fx('click'); return;
        }
        if (inRect(x, y, 594, ty + 2, 34, 32)) {
          if (i === 0) recLemons = Math.min(7, recLemons + 1);
          if (i === 1) recSugar = Math.min(7, recSugar + 1);
          if (i === 2) recIce = Math.min(6, recIce + 1);
          if (i === 3) price = Math.min(5.0, Math.round((price + 0.25) * 100) / 100);
          g.fx('click'); return;
        }
      }
      // Upgrades
      const upgs = [['juicer', 35], ['umbrella', 45], ['park', 80]];
      for (let i = 0; i < upgs.length; i++) {
        if (inRect(x, y, 662, 170 + i * 86, 246, 74)) { buyUpgrade(upgs[i][0], upgs[i][1]); return; }
      }
      if (inRect(x, y, 320, 460, 320, 52)) { startDay(); return; }
    } else if (phase === 'sim') {
      if (inRect(x, y, 786, 480, 148, 36)) { fast = !fast; g.fx('click'); }
    } else if (phase === 'summary') {
      if (inRect(x, y, 340, 352, 280, 48)) nextMorning();
    }
  }

  function key(code) {
    if (over) return;
    if (phase === 'prep') {
      if (code === 'Digit1') buySupply('lemons', 6, 3);
      else if (code === 'Digit2') buySupply('sugar', 6, 2);
      else if (code === 'Digit3') buySupply('ice', 12, 1.5);
      else if (code === 'Digit4') buySupply('cups', 12, 1.5);
      else if (code === 'ArrowUp') { price = Math.min(5.0, Math.round((price + 0.25) * 100) / 100); g.fx('click'); }
      else if (code === 'ArrowDown') { price = Math.max(0.5, Math.round((price - 0.25) * 100) / 100); g.fx('click'); }
      else if (code === 'Space' || code === 'Enter') startDay();
    } else if (phase === 'sim') {
      if (code === 'KeyF' || code === 'Space') { fast = !fast; g.fx('click'); }
    } else if (phase === 'summary') {
      if (code === 'Space' || code === 'Enter') nextMorning();
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'lemonade',
  title: 'Lemonade Tycoon',
  cat: 'Sim',
  counterpart: 'Lemonade Stand',
  create: createLemonade,
  description: 'Check the morning weather forecast, stock lemons, sugar, ice and cups, dial in the perfect recipe & price, and grow your sidewalk stand into a summer empire.',
  guide: 'Click|Buy supplies & tune recipe,1–4|Quick-buy packs,↑ ↓|Adjust cup price,Space / Enter|Open stand / Next day,F|Toggle 2× speed',
  modes: ['14-Day Summer', '30-Day Mogul'],
  modeDetails: [
    'Turn $38 into a booming lemonade stand across 14 sunny, cloudy, and heatwave days.',
    'Build a 30-day summer empire with all stand upgrades and maximum cash.'
  ],
  mastery: [
    'Match ice cubes to the weather forecast and buy the Electric Juicer early for bonus cups per pitcher!',
    'Reach $110 cash or $100 net profit.',
    'Reach 4.0★ Reputation and own 2 stand upgrades.',
    'Finish with $350+ cash ($650+ in 30-Day Mogul).'
  ],
  playTips: 'Balance Lemons and Sugar equally (~4 each) for "Perfect! ★" customer bubbles that skyrocket your Reputation. Raise cup prices on Heatwaves and lower them slightly on Rainy days, and remember leftover ice melts overnight!',
  aliases: 'lemonade stand tycoon summer shop business economics sim money profit',
  soundBank: 3,
  controller: ['Space', 'Enter', 'KeyF', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    h.sky('#0284c7', '#38bdf8', '#fef08a');
    h.glow(490, 74, 110, '#fde047cc');
    h.dot(490, 74, 30, '#fffbeb');
    h.rect(-100, 232, 800, 120, '#4ade80');
    h.rect(-100, 272, 800, 80, '#cbd5e1');
    // Striped stand
    h.place(295, 198, 1.05, 0, () => {
      for (let i = 0; i < 8; i++) {
        h.rect(-112 + i * 28, -96, 28, 30, i % 2 ? '#ffffff' : '#facc15');
      }
      h.rect(-104, -66, 10, 118, '#92400e');
      h.rect(94, -66, 10, 118, '#92400e');
      h.rr(h.c, -112, 8, 224, 68, 8, '#d97706', '#78350f', 3);
      h.rr(h.c, -86, 22, 172, 40, 6, '#fef9c3', '#ca8a04', 2);
      h.txt(h.c, 'FRESH LEMONADE', 0, 42, 16, '#854d0e', 'center', 900);
      // Giant pitcher
      h.rr(h.c, -38, -56 + h.float * 2, 76, 64, 12, '#ffffffcc', '#bae6fd', 2.5);
      h.rr(h.c, -32, -40 + h.float * 2, 64, 44, 8, '#fde047');
      // Ice cubes & lemon slice
      h.rr(h.c, -22, -34 + h.float * 2, 16, 16, 4, '#e0f2fe');
      h.rr(h.c, 6, -30 + h.float * 2, 16, 16, 4, '#e0f2fe');
      h.dot(34, -52 + h.float * 2, 16, '#facc15');
      h.dot(34, -52 + h.float * 2, 12, '#fef08a');
    });
    h.sparkle(165, 110, 11, '#fef08a');
    h.sparkle(445, 145 + h.float * 3, 13, '#ffffff');
  }
});

// ============================================================================
// 3. SLICE RUSH (pizza) — Counterpart: Good Pizza, Great Pizza
// ============================================================================
function createPizza(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const rushMode = g.mode === 1;

  const INGS = [
    { id: 'sauce', name: 'Sauce', key: '1', col: '#dc2626', accent: '#ef4444' },
    { id: 'cheese', name: 'Cheese', key: '2', col: '#fde047', accent: '#fef08a' },
    { id: 'pep', name: 'Pepperoni', key: '3', col: '#b91c1c', accent: '#f87171' },
    { id: 'mush', name: 'Mushroom', key: '4', col: '#d6d3d1', accent: '#a8a29e' },
    { id: 'olive', name: 'Olive', key: '5', col: '#1e293b', accent: '#64748b' },
    { id: 'basil', name: 'Basil', key: '6', col: '#16a34a', accent: '#4ade80' },
    { id: 'saus', name: 'Sausage', key: '7', col: '#78350f', accent: '#b45309' }
  ];

  const ORDERS = [
    { text: 'Classic Pepperoni — sauce, cheese & pepperoni!', left: ['pep'], right: ['pep'], crispy: false, price: 18 },
    { text: 'Half pepperoni, half mushroom — extra crispy!', left: ['pep'], right: ['mush'], crispy: true, price: 22 },
    { text: 'Supreme with pepperoni, olives & basil!', left: ['pep', 'olive', 'basil'], right: ['pep', 'olive', 'basil'], crispy: false, price: 25 },
    { text: 'Veggie Garden — mushroom, olive & basil!', left: ['mush', 'olive', 'basil'], right: ['mush', 'olive', 'basil'], crispy: false, price: 22 },
    { text: 'Meat Feast — pepperoni & sausage, crispy!', left: ['pep', 'saus'], right: ['pep', 'saus'], crispy: true, price: 24 },
    { text: 'Fresh Margherita — sauce, cheese & basil!', left: ['basil'], right: ['basil'], crispy: false, price: 17 },
    { text: 'Half sausage, half olive — golden bake!', left: ['saus'], right: ['olive'], crispy: false, price: 21 },
    { text: 'Cheese Lover — sauce & rich cheese only!', left: [], right: [], crispy: false, price: 15 },
    { text: 'Half meat (pep+saus), half veggie (mush+basil)!', left: ['pep', 'saus'], right: ['mush', 'basil'], crispy: true, price: 28 },
    { text: 'Mushroom & Olive Special — extra crispy!', left: ['mush', 'olive'], right: ['mush', 'olive'], crispy: true, price: 23 }
  ];

  const PCX = 330, PCY = 308, PR = 112;
  const OVEN_BTN = { x: 642, y: 294, w: 286, h: 58 };
  const CUT_BTN = { x: 642, y: 364, w: 138, h: 48 };
  const SERVE_BTN = { x: 790, y: 364, w: 138, h: 48 };
  const TRASH_BTN = { x: 642, y: 422, w: 286, h: 36 };

  let day = 1;
  const maxDays = 5;
  let dayGoal = 3;
  let dayServed = 0;
  let rushClock = 115;
  let stage = 'prep'; // 'prep' | 'bake' | 'cut' | 'result'
  let tool = 0; // 0..6
  let sauceDots = [];
  let cheeseDots = [];
  let toppings = []; // {type, x, y, a}
  let bake = 0; // 0..1 (0.48..0.68 golden, 0.68..0.86 extra crispy, >0.86 burnt)
  let cuts = 0; // target 3 cuts = 6 slices
  let dragging = false;
  let cutStart = null;
  let customer = null;
  let lastEval = null;
  let evalTimer = 0;

  let money = 0;
  let servedTotal = 0;
  let happyTotal = 0;
  let perfectStreak = 0;
  let maxPerfectStreak = 0;
  let ratingSum = 0;
  let score = 0;
  let time = 0;
  let over = false;

  function spawnCustomer() {
    const ord = pick(ORDERS);
    customer = {
      order: ord,
      name: pick(['Marco', 'Luna', 'Toby', 'Priya', 'Nadia', 'Leo', 'Rosa', 'Milo']),
      shirt: pick(['#3b82f6', '#ec4899', '#10b981', '#8b5cf6', '#f97316', '#06b6d4']),
      skin: pick(['#fed7aa', '#fdba74', '#d6a27a', '#8d5524']),
      hair: pick(['#1e293b', '#78350f', '#facc15', '#b91c1c', '#475569']),
      patience: 1,
      maxTime: rushMode ? 36 : Math.max(30, 48 - day * 3),
      reaction: ''
    };
    resetPizza();
  }

  function resetPizza() {
    stage = 'prep';
    sauceDots = [];
    cheeseDots = [];
    toppings = [];
    bake = 0;
    cuts = 0;
    cutStart = null;
  }

  spawnCustomer();

  function updateScore() {
    const avg = servedTotal > 0 ? ratingSum / servedTotal : 0;
    score = Math.round(money * 12 + happyTotal * 90 + maxPerfectStreak * 150);
    g.score(score);
    if (happyTotal >= 5) g.medal(0);
    if (maxPerfectStreak >= 3) g.medal(1);
    if (money >= 220 && avg >= 0.85) g.medal(2);
  }

  function addIngredientAt(x, y) {
    if (stage !== 'prep') return;
    const dx = x - PCX, dy = y - PCY;
    const d = Math.hypot(dx, dy);
    if (d > PR - 14) return;
    if (tool === 0) {
      if (sauceDots.length < 90 && !sauceDots.some(p => dist(p.x, p.y, dx, dy) < 16)) {
        sauceDots.push({ x: dx, y: dy, r: rand(17, 23) });
        g.fx('tap');
      }
    } else if (tool === 1) {
      if (cheeseDots.length < 90 && !cheeseDots.some(p => dist(p.x, p.y, dx, dy) < 16)) {
        cheeseDots.push({ x: dx, y: dy, r: rand(15, 21) });
        g.fx('tap');
      }
    } else {
      const id = INGS[tool].id;
      if (toppings.length < 60 && !toppings.some(t => t.type === id && dist(t.x, t.y, dx, dy) < 18)) {
        toppings.push({ type: id, x: dx, y: dy, a: rand(0, TAU) });
        g.fx('click');
      }
    }
  }

  function quickApply(side = 'whole') {
    // Keyboard friendly clean spread / scatter!
    if (stage !== 'prep') return;
    if (tool === 0) {
      sauceDots = [];
      for (let i = 0; i < 36; i++) {
        const ang = i * 2.39996;
        const rad = Math.sqrt(i / 36) * (PR - 22);
        sauceDots.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, r: 21 });
      }
      g.fx('score');
    } else if (tool === 1) {
      cheeseDots = [];
      for (let i = 0; i < 36; i++) {
        const ang = i * 2.39996 + 0.4;
        const rad = Math.sqrt(i / 36) * (PR - 26);
        cheeseDots.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, r: 19 });
      }
      g.fx('score');
    } else {
      const id = INGS[tool].id;
      const count = side === 'whole' ? 12 : 6;
      for (let i = 0; i < count; i++) {
        let ang = rand(0, TAU);
        if (side === 'left') ang = rand(Math.PI * 0.56, Math.PI * 1.44);
        if (side === 'right') ang = rand(-Math.PI * 0.44, Math.PI * 0.44);
        const rad = Math.sqrt(rand(0.12, 0.85)) * (PR - 24);
        toppings.push({ type: id, x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, a: rand(0, TAU) });
      }
      g.fx('click');
    }
  }

  function startBake() {
    if (stage !== 'prep') return;
    stage = 'bake';
    bake = 0;
    g.fx('jump');
    g.popup(785, 250, 'IN THE OVEN!', '#fb923c');
  }

  function pullFromOven() {
    if (stage !== 'bake') return;
    stage = 'cut';
    cuts = 0;
    g.fx('score');
    const goodBake = bake >= 0.46 && bake <= 0.88;
    g.note?.(goodBake ? 74 : 46, 0.16, 'triangle', 0.22);
    g.ring?.(PCX, PCY, goodBake ? '#facc15' : '#ef4444', 120);
    const zone = bake > 0.88 ? 'BURNT!' : bake >= 0.68 ? 'EXTRA CRISPY!' : bake >= 0.46 ? 'GOLDEN!' : 'UNDERBAKED!';
    g.popup(785, 250, zone, goodBake ? '#4ade80' : '#f87171');
  }

  let sliceFlash = 0;
  function doSlice() {
    if (stage !== 'cut') return;
    if (cuts < 3) {
      cuts++;
      sliceFlash = 1;
      g.fx('shoot');
      g.note?.(76 + cuts * 5, 0.09, 'sawtooth', 0.14);
      g.ring?.(PCX, PCY, '#fde047', PR + 14);
      g.burst(PCX, PCY, '#fde047', 14);
      g.burst(PCX + rand(-40, 40), PCY + rand(-40, 40), '#d97706', 8);
      if (cuts === 3) {
        g.chord?.([67, 71, 74], 0.2, 'triangle', 0.2);
        g.popup(PCX, PCY - 40, '6 CLEAN SLICES!', '#4ade80');
      }
    }
  }

  function evaluateAndServe() {
    if (stage !== 'cut' || !customer) return;
    const ord = customer.order;
    const sauceScore = clamp(sauceDots.length / 22, 0, 1);
    const cheeseScore = clamp(cheeseDots.length / 22, 0, 1);

    // Check toppings per half
    const allTypes = ['pep', 'mush', 'olive', 'basil', 'saus'];
    let topScore = 1;
    const issues = [];
    if (sauceScore < 0.65) issues.push('light sauce');
    if (cheeseScore < 0.65) issues.push('light cheese');

    for (const tp of allTypes) {
      const wantL = ord.left.includes(tp);
      const wantR = ord.right.includes(tp);
      const cntL = toppings.filter(t => t.type === tp && t.x <= 4).length;
      const cntR = toppings.filter(t => t.type === tp && t.x >= -4).length;
      if (wantL && cntL < 3) { topScore -= 0.22; issues.push(`missing ${tp}`); }
      if (!wantL && cntL >= 2) { topScore -= 0.16; issues.push(`extra ${tp}`); }
      if (wantR && cntR < 3) { topScore -= 0.22; issues.push(`missing ${tp}`); }
      if (!wantR && cntR >= 2) { topScore -= 0.16; issues.push(`extra ${tp}`); }
    }
    topScore = clamp(topScore, 0, 1);

    // Check bake zone
    let bakeScore = 0;
    if (ord.crispy) {
      if (bake >= 0.66 && bake <= 0.88) bakeScore = 1;
      else if (bake >= 0.48 && bake < 0.66) { bakeScore = 0.68; issues.push('wanted crispier'); }
      else { bakeScore = 0.2; issues.push(bake > 0.88 ? 'burnt!' : 'raw!'); }
    } else {
      if (bake >= 0.46 && bake <= 0.72) bakeScore = 1;
      else if (bake > 0.72 && bake <= 0.88) { bakeScore = 0.72; issues.push('a bit crispy'); }
      else { bakeScore = 0.2; issues.push(bake > 0.88 ? 'burnt!' : 'underbaked!'); }
    }

    const cutScore = cuts >= 3 ? 1 : cuts === 2 ? 0.7 : 0.35;
    if (cuts < 3) issues.push('needs 6 slices');

    const totalAcc = clamp(sauceScore * 0.18 + cheeseScore * 0.18 + topScore * 0.34 + bakeScore * 0.2 + cutScore * 0.1, 0, 1);
    const pct = Math.round(totalAcc * 100);
    const tip = totalAcc >= 0.9 ? Math.round(ord.price * 0.45 + customer.patience * 5) : totalAcc >= 0.7 ? Math.round(ord.price * 0.2) : 0;
    const pay = totalAcc >= 0.55 ? ord.price + tip : Math.round(ord.price * 0.35);

    money += pay;
    servedTotal++;
    ratingSum += totalAcc;
    if (totalAcc >= 0.72) {
      happyTotal++;
      if (rushMode) rushClock = Math.min(130, rushClock + 6);
    }
    if (totalAcc >= 0.9) {
      perfectStreak++;
      maxPerfectStreak = Math.max(maxPerfectStreak, perfectStreak);
    } else {
      perfectStreak = 0;
    }

    const msg = totalAcc >= 0.92 ? 'Mamma Mia! 10/10!' : totalAcc >= 0.75 ? 'Bellissimo! Great pie!' : issues[0] ? `Hmm, ${issues[0]}...` : 'Needs work!';
    lastEval = { pct, pay, tip, msg, good: totalAcc >= 0.72 };
    stage = 'result';
    evalTimer = 1.65;

    if (totalAcc >= 0.72) {
      g.fx('clear');
      g.chord?.(totalAcc >= 0.9 ? [60, 64, 67, 72, 76] : [60, 64, 67, 72], 0.34, 'triangle', 0.24);
      g.flash?.('#4ade80', totalAcc >= 0.9 ? 0.18 : 0.1);
      g.burst(480, 140, '#facc15', 26);
      g.popup(480, 125, `+$${pay} (${pct}%)`, '#4ade80');
    } else {
      g.fx('hit');
      g.chord?.([52, 55, 58], 0.25, 'sawtooth', 0.16);
      g.popup(480, 125, `+$${pay} (${pct}%)`, '#fb923c');
    }
    updateScore();
  }

  function advanceAfterOrder() {
    dayServed++;
    if (!rushMode && dayServed >= dayGoal) {
      if (day >= maxDays) {
        over = true;
        const avg = servedTotal > 0 ? Math.round((ratingSum / servedTotal) * 100) : 0;
        g.over('5-Day Pizzeria Complete!', `$${money} earned · ${happyTotal}/${servedTotal} happy · ${avg}% avg quality`);
        return;
      }
      day++;
      dayServed = 0;
      dayGoal = Math.min(5, 2 + day);
      g.popup(480, 260, `DAY ${day} SHIFT!`, '#facc15');
      g.fx('clear');
    }
    spawnCustomer();
  }

  function update(dt) {
    if (over) return;
    time += dt;
    sliceFlash = Math.max(0, sliceFlash - dt * 5);
    if (rushMode) {
      rushClock -= dt;
      if (rushClock <= 0) {
        over = true;
        updateScore();
        g.over('Dinner Rush Over!', `${servedTotal} pizzas served · $${money} earned · Best streak ${maxPerfectStreak}`);
        return;
      }
    }
    if (stage === 'bake') {
      bake = Math.min(1.05, bake + dt * 0.21);
      if (bake >= 1.04) pullFromOven();
    }
    if (stage === 'result') {
      evalTimer -= dt;
      if (evalTimer <= 0) advanceAfterOrder();
      return;
    }
    if (customer) {
      customer.patience -= dt / customer.maxTime;
      if (customer.patience <= 0) {
        perfectStreak = 0;
        servedTotal++;
        g.fx('hit');
        g.popup(480, 130, 'Customer walked out!', '#ef4444');
        advanceAfterOrder();
      }
    }
  }

  function drawToppingItem(t, cx, cy, scale = 1) {
    const x = cx + t.x * scale, y = cy + t.y * scale;
    c.save();
    c.translate(x, y);
    c.rotate(t.a);
    c.scale(scale, scale);
    if (t.type === 'pep') {
      c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
      c.strokeStyle = '#7f1d1d'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#fca5a5';
      c.fillRect(-4, -3, 2.5, 2.5); c.fillRect(3, 2, 2.5, 2.5); c.fillRect(1, -5, 2, 2);
    } else if (t.type === 'mush') {
      c.fillStyle = '#e7e5e4';
      c.beginPath(); c.arc(0, -2, 10, Math.PI, TAU); c.fill();
      rr(c, -4, -3, 8, 10, 2, '#d6d3d1', '#78716c', 1);
    } else if (t.type === 'olive') {
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(0, 0, 3.2, 0, TAU); c.fill();
    } else if (t.type === 'basil') {
      c.fillStyle = '#15803d';
      c.beginPath(); c.ellipse(0, 0, 11, 6, 0, 0, TAU); c.fill();
      c.strokeStyle = '#4ade80'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke();
    } else if (t.type === 'saus') {
      c.fillStyle = '#78350f';
      c.beginPath(); c.ellipse(0, 0, 9, 7, 0.3, 0, TAU); c.fill();
      c.fillStyle = '#92400e';
      c.beginPath(); c.arc(-2, -1, 4, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawPizza(cx, cy, r) {
    // Wooden peel
    rr(c, cx - r - 18, cy - r - 12, (r + 18) * 2, (r + 12) * 2, 18, '#a16207', '#713f12', 3);
    // Crust color warms up with bake + crisp toasted crust rim speckles!
    const crustCol = bake > 0.88 ? '#3b1d0f' : bake >= 0.68 ? '#b45309' : bake >= 0.46 ? '#d97706' : '#f3d19c';
    const doughCol = bake > 0.88 ? '#451a03' : bake >= 0.68 ? '#d97706' : bake >= 0.46 ? '#f59e0b' : '#fef3c7';
    c.fillStyle = crustCol; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.fillStyle = doughCol; c.beginPath(); c.arc(cx, cy, r - 12, 0, TAU); c.fill();
    if (bake >= 0.46) {
      c.fillStyle = 'rgba(120,53,15,0.45)';
      for (let k = 0; k < 14; k++) {
        const ang = k * (TAU / 14);
        c.beginPath(); c.arc(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6), 3.2, 0, TAU); c.fill();
      }
    }

    // Subtle half guide if order is split half/half
    if (customer && stage === 'prep' && JSON.stringify(customer.order.left) !== JSON.stringify(customer.order.right)) {
      c.save();
      c.setLineDash([6, 6]);
      c.strokeStyle = 'rgba(15,23,42,0.35)';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx, cy - r + 14); c.lineTo(cx, cy + r - 14); c.stroke();
      c.restore();
    }

    // Sauce
    for (const s of sauceDots) {
      c.fillStyle = bake > 0.88 ? '#7f1d1d' : '#dc2626';
      c.beginPath(); c.arc(cx + s.x, cy + s.y, s.r, 0, TAU); c.fill();
    }
    // Melted bubbling mozzarella cheese!
    for (let i = 0; i < cheeseDots.length; i++) {
      const ch = cheeseDots[i];
      c.fillStyle = bake > 0.88 ? '#78350f' : bake >= 0.68 ? '#f59e0b' : bake >= 0.46 ? '#facc15' : '#fef9c3';
      c.beginPath(); c.arc(cx + ch.x, cy + ch.y, ch.r, 0, TAU); c.fill();
      if (bake >= 0.46 && i % 3 === 0) {
        // Bubbling golden-brown cheese blister pulse!
        const bub = 2.6 + Math.sin(time * 7 + i) * 1.1;
        c.fillStyle = bake >= 0.68 ? 'rgba(180,83,9,0.62)' : 'rgba(217,119,6,0.42)';
        c.beginPath(); c.arc(cx + ch.x + 3, cy + ch.y - 2, bub, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.beginPath(); c.arc(cx + ch.x + 2, cy + ch.y - 3, bub * 0.35, 0, TAU); c.fill();
      }
    }
    // Toppings
    for (const t of toppings) drawToppingItem(t, cx, cy, 1);

    // Crisp Slice lines + gleaming steel cutter flash!
    if (cuts > 0) {
      for (let i = 0; i < cuts; i++) {
        const ang = i * (Math.PI / 3);
        const x1 = cx - Math.cos(ang) * r, y1 = cy - Math.sin(ang) * r;
        const x2 = cx + Math.cos(ang) * r, y2 = cy + Math.sin(ang) * r;
        c.strokeStyle = '#451a03'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        if (i === cuts - 1 && sliceFlash > 0.05) {
          c.strokeStyle = `rgba(255,255,255,${sliceFlash})`; c.lineWidth = 6 * sliceFlash;
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        }
      }
    }

    // Rising fragrant steam wisps on freshly baked pizza!
    if (stage === 'cut' && bake >= 0.44) {
      c.save();
      c.strokeStyle = 'rgba(255,255,255,0.42)';
      c.lineWidth = 2.5;
      for (let s = 0; s < 4; s++) {
        const sx = cx - 45 + s * 30;
        const sy = cy - 20 - ((time * 28 + s * 19) % 58);
        c.beginPath();
        c.moveTo(sx, sy + 20);
        c.quadraticCurveTo(sx + Math.sin(time * 5 + s) * 9, sy + 10, sx, sy);
        c.stroke();
      }
      c.restore();
    }
  }

  function draw() {
    // Warm pizzeria kitchen backdrop
    c.fillStyle = '#451a03';
    c.fillRect(0, 0, 960, 540);
    // Red-and-white checkered counter trim
    for (let x = 0; x < 960; x += 24) {
      c.fillStyle = (x / 24) % 2 === 0 ? '#dc2626' : '#fef2f2';
      c.fillRect(x, 152, 24, 16);
    }
    // Steel prep counter
    const ctr = c.createLinearGradient(0, 168, 0, 540);
    ctr.addColorStop(0, '#cbd5e1');
    ctr.addColorStop(1, '#94a3b8');
    c.fillStyle = ctr;
    c.fillRect(0, 168, 960, 372);

    // Top HUD Bar
    hud.panel(12, 8, 936, 44, 10, 'rgba(15,23,42,0.92)', 'rgba(255,255,255,0.16)');
    txt(c, rushMode ? `RUSH ${Math.ceil(rushClock)}s` : `DAY ${day}/${maxDays} (${dayServed}/${dayGoal})`, 108, 30, 16, '#facc15', 'center', 900);
    txt(c, `CASH: $${money}`, 280, 30, 17, '#4ade80', 'center', 900);
    txt(c, `SERVED: ${happyTotal}/${servedTotal}`, 455, 30, 15, '#e2e8f0', 'center', 800);
    txt(c, `PERFECT STREAK: ${perfectStreak}`, 650, 30, 15, '#fb923c', 'center', 800);
    txt(c, `SCORE: ${score}`, 855, 30, 16, '#38bdf8', 'center', 900);

    // Customer Window & Order Ticket (y = 58..150)
    rr(c, 22, 58, 916, 90, 12, '#1e293b', '#f59e0b', 2);
    if (customer) {
      // Customer character left side
      const cx = 104, cy = 114 + Math.sin(time * 4) * 2;
      rr(c, cx - 22, cy - 2, 44, 34, 10, customer.shirt, '#0f172a', 1.8);
      c.fillStyle = customer.skin; c.beginPath(); c.arc(cx, cy - 18, 20, 0, TAU); c.fill();
      c.fillStyle = customer.hair; c.beginPath(); c.arc(cx, cy - 24, 20, Math.PI, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(cx - 7, cy - 18, 2.5, 0, TAU); c.arc(cx + 7, cy - 18, 2.5, 0, TAU); c.fill();
      // Smile / frown based on patience
      c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.beginPath();
      if (customer.patience > 0.35) c.arc(cx, cy - 12, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      else c.arc(cx, cy - 5, 6, 1.15 * Math.PI, 1.85 * Math.PI);
      c.stroke();

      // Order Ticket
      rr(c, 168, 66, 560, 74, 10, '#fffbeb', '#d97706', 2);
      txt(c, `${customer.name.toUpperCase()}'S ORDER ($${customer.order.price})`, 186, 84, 12, '#b45309', 'left', 900);
      wrapText(c, customer.order.text, 448, 114, 524, 18, 16, '#1c1917', 'center', 800);

      // Patience Meter
      txt(c, 'PATIENCE', 834, 80, 12, '#e2e8f0', 'center', 800);
      hud.bar(754, 94, 160, 18, customer.patience, customer.patience > 0.45 ? '#4ade80' : customer.patience > 0.22 ? '#facc15' : '#ef4444');
      txt(c, customer.order.crispy ? 'BAKE: EXTRA CRISPY' : 'BAKE: GOLDEN', 834, 130, 12, customer.order.crispy ? '#fb923c' : '#fde047', 'center', 800);
    }

    // Pizza Board (left-center)
    drawPizza(PCX, PCY, PR);
    const sPct = Math.min(100, Math.round((sauceDots.length / 22) * 100));
    const cPct = Math.min(100, Math.round((cheeseDots.length / 22) * 100));
    hud.pill(30, 184, 140, 28, `Sauce: ${sPct}%`, '#ef4444');
    hud.pill(30, 220, 140, 28, `Cheese: ${cPct}%`, '#facc15');
    hud.pill(30, 256, 140, 28, `Toppings: ${toppings.length}`, '#4ade80');
    hud.pill(30, 292, 140, 28, `Slices: ${cuts * 2}/6`, '#38bdf8');
    // Quick keyboard hint pill
    hud.panel(22, 336, 166, 108, 10, 'rgba(15,23,42,0.86)', 'rgba(255,255,255,0.16)');
    txt(c, 'QUICK FILL', 105, 355, 11, '#94a3b8', 'center', 800);
    hud.button(32, 368, 146, 28, 'FILL WHOLE [Space]', false, '#38bdf8');
    hud.button(32, 402, 70, 28, 'LEFT [Q]', false, '#fb923c');
    hud.button(108, 402, 70, 28, 'RIGHT [E]', false, '#fb923c');

    // Glowing Brick Oven (right side)
    rr(c, 626, 178, 318, 290, 16, '#292524', '#78350f', 3);
    // Brick dome arch
    c.save();
    c.beginPath();
    c.arc(785, 252, 86, Math.PI, TAU);
    c.lineTo(871, 278); c.lineTo(699, 278); c.closePath();
    const fire = c.createRadialGradient(785, 265, 12, 785, 252, 92);
    fire.addColorStop(0, stage === 'bake' ? '#fef08a' : '#fb923c');
    fire.addColorStop(0.55, '#ea580c');
    fire.addColorStop(1, '#431407');
    c.fillStyle = fire; c.fill();
    c.strokeStyle = '#a8a29e'; c.lineWidth = 4; c.stroke();
    c.restore();
    txt(c, 'BRICK OVEN', 785, 198, 14, '#fde68a', 'center', 900);

    // Animated oven flames & pizza silhouette when baking
    if (stage === 'bake') {
      for (let i = 0; i < 5; i++) {
        const fx = 735 + i * 25;
        const fh = 18 + Math.sin(time * 16 + i * 1.4) * 7;
        c.fillStyle = '#fde047';
        c.beginPath(); c.moveTo(fx - 7, 275); c.lineTo(fx, 275 - fh); c.lineTo(fx + 7, 275); c.fill();
      }
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.ellipse(785, 262, 44, 12, 0, 0, TAU); c.fill();
    }

    // Bake Doneness Bar (Golden 46..72%, Extra Crispy 66..88%)
    const bx = 650, by = 280, bw = 270;
    rr(c, bx, by, bw, 10, 5, '#0f172a');
    rr(c, bx + bw * 0.46, by, bw * 0.24, 10, 3, '#facc15'); // Golden
    rr(c, bx + bw * 0.70, by, bw * 0.18, 10, 3, '#f97316'); // Extra Crispy
    rr(c, bx + bw * 0.88, by, bw * 0.12, 10, 3, '#dc2626'); // Burnt
    const mx = bx + clamp(bake, 0, 1) * bw;
    c.fillStyle = '#ffffff'; c.fillRect(mx - 2.5, by - 4, 5, 18);

    // Stage Action Buttons
    if (stage === 'prep') {
      hud.button(OVEN_BTN.x, OVEN_BTN.y, OVEN_BTN.w, OVEN_BTN.h, 'SLIDE INTO OVEN ▶ [ENTER]', true, '#f97316');
    } else if (stage === 'bake') {
      hud.button(OVEN_BTN.x, OVEN_BTN.y, OVEN_BTN.w, OVEN_BTN.h, 'PULL OUT OF OVEN! [SPACE]', true, '#4ade80');
    } else {
      hud.button(OVEN_BTN.x, OVEN_BTN.y, OVEN_BTN.w, OVEN_BTN.h, 'BAKED ✓ — SLICE & SERVE', false, '#64748b');
    }
    hud.button(CUT_BTN.x, CUT_BTN.y, CUT_BTN.w, CUT_BTN.h, `SLICE (${cuts}/3) [C]`, stage === 'cut' && cuts < 3, '#38bdf8');
    hud.button(SERVE_BTN.x, SERVE_BTN.y, SERVE_BTN.w, SERVE_BTN.h, 'SERVE! [ENTER]', stage === 'cut' && cuts >= 3, '#4ade80');
    hud.button(TRASH_BTN.x, TRASH_BTN.y, TRASH_BTN.w, TRASH_BTN.h, 'START FRESH DOUGH [X]', false, '#ef4444');

    // Bottom Ingredient Bins
    hud.panel(12, 474, 936, 58, 12, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.16)');
    for (let i = 0; i < INGS.length; i++) {
      const ing = INGS[i];
      const ix = 22 + i * 132, iy = 482;
      const active = tool === i;
      rr(c, ix, iy, 124, 42, 9, active ? ing.col : 'rgba(30,41,59,0.9)', active ? '#ffffff' : ing.accent, active ? 2.5 : 1.4);
      txt(c, `[${ing.key}] ${ing.name}`, ix + 62, iy + 22, 13, active && (i === 1 || i === 3) ? '#0f172a' : '#ffffff', 'center', 800);
    }

    // Order result banner
    if (stage === 'result' && lastEval) {
      hud.banner(`${lastEval.msg}`, `Quality ${lastEval.pct}%  ·  Earned $${lastEval.pay} (Tip $${lastEval.tip})`, 1, lastEval.good ? '#4ade80' : '#fb923c');
    }
  }

  function pointer(type, x, y) {
    if (over || stage === 'result') return;
    if (type === 'up') {
      if (stage === 'cut' && cutStart) {
        if (dist(cutStart.x, cutStart.y, x, y) > 38) doSlice();
        cutStart = null;
      }
      dragging = false;
      return;
    }
    if (type === 'down') {
      dragging = true;
      // Ingredient bins
      for (let i = 0; i < INGS.length; i++) {
        if (inRect(x, y, 22 + i * 132, 482, 124, 42)) { tool = i; g.fx('click'); return; }
      }
      // Quick fill buttons
      if (inRect(x, y, 32, 368, 146, 28)) { quickApply('whole'); return; }
      if (inRect(x, y, 32, 402, 70, 28)) { quickApply('left'); return; }
      if (inRect(x, y, 108, 402, 70, 28)) { quickApply('right'); return; }
      // Action buttons
      if (inRect(x, y, OVEN_BTN.x, OVEN_BTN.y, OVEN_BTN.w, OVEN_BTN.h)) {
        if (stage === 'prep') startBake();
        else if (stage === 'bake') pullFromOven();
        return;
      }
      if (inRect(x, y, CUT_BTN.x, CUT_BTN.y, CUT_BTN.w, CUT_BTN.h)) { doSlice(); return; }
      if (inRect(x, y, SERVE_BTN.x, SERVE_BTN.y, SERVE_BTN.w, SERVE_BTN.h)) { evaluateAndServe(); return; }
      if (inRect(x, y, TRASH_BTN.x, TRASH_BTN.y, TRASH_BTN.w, TRASH_BTN.h)) { resetPizza(); g.fx('tap'); return; }

      if (stage === 'prep') addIngredientAt(x, y);
      else if (stage === 'cut' && dist(x, y, PCX, PCY) <= PR + 25) {
        cutStart = { x, y };
        doSlice();
      }
    } else if (type === 'move' && dragging && stage === 'prep') {
      addIngredientAt(x, y);
    }
  }

  function key(code) {
    if (over || stage === 'result') return;
    if (code >= 'Digit1' && code <= 'Digit7') { tool = Number(code[5]) - 1; g.fx('click'); return; }
    if (code === 'KeyX') { resetPizza(); g.fx('tap'); return; }
    if (stage === 'prep') {
      if (code === 'Space') quickApply('whole');
      else if (code === 'KeyQ') quickApply('left');
      else if (code === 'KeyE') quickApply('right');
      else if (code === 'Enter' || code === 'KeyB') startBake();
    } else if (stage === 'bake') {
      if (code === 'Space' || code === 'Enter') pullFromOven();
    } else if (stage === 'cut') {
      if (code === 'Space' || code === 'KeyC') doSlice();
      else if (code === 'Enter') evaluateAndServe();
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'pizza',
  title: 'Slice Rush',
  cat: 'Sim',
  counterpart: 'Good Pizza, Great Pizza',
  create: createPizza,
  description: 'Read customer order tickets, swirl rich tomato sauce & mozzarella, scatter crisp toppings on left/right halves, bake in the glowing Brick Oven, slice cleanly & serve for big tips!',
  guide: '1–7|Select ingredient,Drag on dough|Spread / place,Space / Q / E|Quick-fill Whole / Left / Right,Enter|Bake / Serve,C / Click pie|Slice',
  modes: ['5-Day Pizzeria', 'Dinner Rush'],
  modeDetails: [
    'Serve 5 escalating pizzeria shifts and rack up glowing tips and high quality ratings.',
    'Beat the 115-second dinner rush — every happy pizza adds +6 bonus seconds!'
  ],
  mastery: [
    'Watch whether the ticket asks for GOLDEN or EXTRA CRISPY bake, and slice 3 times for 6 clean slices!',
    'Serve 5 happy pizzas.',
    'Chain 3 Perfect (90%+) pizzas in a row.',
    'Earn $220+ revenue with an 85%+ average quality rating.'
  ],
  playTips: 'Drag across the dough for artisan precision or press Space (Whole), Q (Left Half), and E (Right Half) for lightning speed during half-and-half orders. Pull the pie from the brick oven right inside the yellow Golden or orange Extra Crispy band!',
  aliases: 'pizza slice rush good pizza great pizza cooking restaurant kitchen oven chef sim',
  soundBank: 3,
  controller: ['Space', 'Enter', 'KeyQ', 'KeyE', 'KeyC', 'Digit1', 'Digit2', 'Digit3'],
  cover(h) {
    h.sky('#431407', '#7c2d12', '#c2410c');
    h.glow(300, 155, 190, '#fb923ccc');
    // Checkered pizzeria tablecloth bottom
    for (let x = 0; x < 620; x += 30) {
      h.rect(x, 250, 30, 80, (x / 30) % 2 ? '#fef2f2' : '#dc2626');
    }
    // Giant bubbling pizza
    h.place(295, 168 + h.float * 3, 1.05, -0.08 + h.tilt * 0.04, () => {
      h.dot(0, 0, 114, '#b45309');
      h.dot(0, 0, 100, '#dc2626');
      h.dot(0, 0, 92, '#fde047');
      // Slice lifted with stretchy cheese
      h.path([10, -4, 96, -54, 118, 22], '#facc15');
      h.path([4, -6, 26, -12, 16, 4], '#fef08a');
      // Pepperonis & basil leaves
      for (const [px, py] of [[-48, -32], [12, -52], [-56, 28], [-6, 46], [52, 34], [-18, -8], [46, -18]]) {
        h.dot(px, py, 14, '#b91c1c');
        h.dot(px - 3, py - 3, 3, '#fca5a5');
      }
      for (const [bx, by] of [[-26, 22], [28, 12], [-18, -48], [62, -2]]) {
        h.ell(bx, by, 12, 6, '#16a34a', 0.5);
      }
    });
    h.sparkle(460, 86, 12, '#fef08a');
    h.sparkle(135, 92, 9, '#fdba74');
  }
});

// ============================================================================
// 4. TRIAGE CLINIC (hospital) — Counterpart: Two Point Hospital
// ============================================================================
function createHospital(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const surgeMode = g.mode === 1;

  const SYMPTOMS = [
    { id: 'fever', name: 'Fever', col: '#ef4444', steps: ['exam', 'pharm'], fee: 65, icon: '🌡' },
    { id: 'fracture', name: 'Fracture', col: '#38bdf8', steps: ['xray'], fee: 55, icon: '🦴' },
    { id: 'dizzy', name: 'Dizzy', col: '#facc15', steps: ['exam'], fee: 45, icon: '💫' },
    { id: 'cough', name: 'Cough', col: '#4ade80', steps: ['pharm'], fee: 45, icon: '💊' }
  ];

  const ROOMS = {
    exam: { id: 'exam', name: 'EXAM ROOM', key: 'Q', x: 26, y: 74, w: 288, h: 178, col: '#facc15', bg: '#fefce8', dur: 4.0, cap: 1, slots: [] },
    xray: { id: 'xray', name: 'X-RAY LAB', key: 'W', x: 336, y: 74, w: 288, h: 178, col: '#38bdf8', bg: '#f0f9ff', dur: 4.8, cap: 1, slots: [] },
    pharm: { id: 'pharm', name: 'PHARMACY', key: 'E', x: 646, y: 74, w: 288, h: 178, col: '#4ade80', bg: '#f0fdf4', dur: 3.4, cap: 1, slots: [] }
  };

  const BENCH_SLOTS = Array.from({ length: 6 }, (_, i) => ({ x: 96 + i * 86, y: 342 }));
  const UPGRADES = [
    { id: 'nurse', name: 'Hire Nurse', cost: 90, desc: 'Exam 2× speed + calmer wait' },
    { id: 'rad', name: '2nd X-Ray Bay', cost: 110, desc: 'X-Ray holds 2 + faster scan' },
    { id: 'pharm', name: 'Auto-Dispense', cost: 100, desc: 'Pharmacy 2× + $15 bonus' },
    { id: 'coffee', name: 'Coffee Bar', cost: 70, desc: 'Refills waiting patience now!' }
  ];

  let cash = 110;
  let rep = 160; // 0..500 => 0.0..5.0 stars (starts 1.6★)
  let cured = 0;
  let walkouts = 0;
  const maxWalkouts = 5;
  let selectedSeat = -1;
  let waiting = Array(6).fill(null);
  let owned = { nurse: false, rad: false, pharm: false };
  let spawnTimer = 0.8;
  let ambulanceTimer = 22;
  let sirenBanner = 0;
  let pidCounter = 1;
  let score = 0;
  let time = 0;
  let over = false;

  function starRating() { return clamp(rep / 100, 0, 5); }

  function updateScore() {
    score = Math.round(cured * 125 + cash + starRating() * 320);
    g.score(score);
    if (cured >= 10) g.medal(0);
    const upgCount = (owned.nurse ? 1 : 0) + (owned.rad ? 1 : 0) + (owned.pharm ? 1 : 0);
    if (upgCount >= 2 && starRating() >= 3.5) g.medal(1);
    if (starRating() >= 5.0 || (surgeMode && cured >= 35)) g.medal(2);
  }

  function spawnPatient(urgent = false) {
    const emptySeat = waiting.findIndex(w => w === null);
    if (emptySeat < 0) return false;
    const sym = pick(SYMPTOMS);
    waiting[emptySeat] = {
      id: pidCounter++,
      sym,
      stepIdx: 0,
      urgent,
      patience: 1,
      maxWait: urgent ? 19 : (owned.nurse ? 34 : 27),
      shirt: pick(['#6366f1', '#ec4899', '#f97316', '#14b8a6', '#8b5cf6', '#0ea5e9']),
      skin: pick(['#fed7aa', '#fdba74', '#d6a27a', '#8d5524']),
      hair: pick(['#1e293b', '#78350f', '#eab308', '#475569'])
    };
    g.fx('tap');
    return true;
  }

  // Spawn 2 starter patients right away
  spawnPatient(false);
  spawnPatient(false);

  function neededRoomId(p) { return p ? p.sym.steps[p.stepIdx] : null; }

  function admitToRoom(roomId, seatIdx = -1) {
    const rm = ROOMS[roomId];
    if (!rm || rm.slots.length >= rm.cap) {
      g.fx('hit');
      g.popup(rm.x + rm.w / 2, rm.y + 40, 'Room Busy!', '#fb923c');
      return false;
    }
    let idx = seatIdx;
    if (idx < 0 || !waiting[idx] || neededRoomId(waiting[idx]) !== roomId) {
      // Auto-pick the lowest-patience waiting patient who needs this room!
      let best = -1, lowest = 2;
      for (let i = 0; i < waiting.length; i++) {
        if (waiting[i] && neededRoomId(waiting[i]) === roomId && waiting[i].patience < lowest) {
          lowest = waiting[i].patience;
          best = i;
        }
      }
      idx = best;
    }
    if (idx < 0) {
      g.fx('tap');
      g.popup(rm.x + rm.w / 2, rm.y + 40, 'No matching patient!', '#94a3b8');
      return false;
    }
    const p = waiting[idx];
    waiting[idx] = null;
    if (selectedSeat === idx) selectedSeat = -1;
    const speedMult = (roomId === 'exam' && owned.nurse) ? 2.0 : (roomId === 'xray' && owned.rad) ? 1.55 : (roomId === 'pharm' && owned.pharm) ? 2.0 : 1.0;
    rm.slots.push({ patient: p, prog: 0, dur: rm.dur / speedMult });
    g.fx('jump');
    g.burst(rm.x + rm.w / 2, rm.y + 92, rm.col, 10);
    return true;
  }

  function buyUpgrade(idx) {
    const u = UPGRADES[idx];
    if (!u) return;
    if (u.id !== 'coffee' && owned[u.id]) return;
    if (cash < u.cost) { g.fx('hit'); g.popup(790, 320, `Need $${u.cost}`, '#f87171'); return; }
    cash -= u.cost;
    if (u.id === 'coffee') {
      for (const w of waiting) if (w) w.patience = Math.min(1, w.patience + 0.55);
      g.fx('score');
      g.burst(310, 342, '#4ade80', 22);
      g.popup(310, 310, 'PATIENCE RESTORED!', '#4ade80');
      return;
    }
    owned[u.id] = true;
    if (u.id === 'rad') ROOMS.xray.cap = 2;
    g.fx('clear');
    g.burst(790, 360, '#facc15', 22);
    g.popup(790, 310, `${u.name.toUpperCase()}!`, '#4ade80');
    updateScore();
  }

  function finishRoomSlot(rm, slot) {
    const p = slot.patient;
    p.stepIdx++;
    if (p.stepIdx < p.sym.steps.length) {
      // Needs a second station (e.g., Fever: Exam -> Pharmacy). Try auto-sending if open, else back to waiting!
      const nextId = p.sym.steps[p.stepIdx];
      const nextRm = ROOMS[nextId];
      if (nextRm.slots.length < nextRm.cap) {
        const sp = nextId === 'pharm' && owned.pharm ? 2.0 : 1.0;
        nextRm.slots.push({ patient: p, prog: 0, dur: nextRm.dur / sp });
        g.popup(nextRm.x + nextRm.w / 2, nextRm.y + 42, 'TRANSFERRED ▶', '#4ade80');
      } else {
        const seat = waiting.findIndex(w => w === null);
        if (seat >= 0) {
          p.patience = Math.min(1, p.patience + 0.35);
          waiting[seat] = p;
          g.popup(BENCH_SLOTS[seat].x, BENCH_SLOTS[seat].y - 30, 'Needs Pharmacy!', '#4ade80');
        } else {
          // Clinic full -> still cure with partial bonus so player isn't unfairly softlocked
          completeCure(rm, p);
        }
      }
    } else {
      completeCure(rm, p);
    }
  }

  let cureHearts = [];
  function completeCure(rm, p) {
    const bonus = (rm.id === 'pharm' && owned.pharm ? 15 : 0) + (p.urgent ? 30 : 0);
    const pay = p.sym.fee + bonus;
    cash += pay;
    cured++;
    rep = Math.min(500, rep + (p.urgent ? 34 : 22));
    for (let k = 0; k < 3; k++) {
      cureHearts.push({ x: rm.x + rm.w / 2 + rand(-34, 34), y: rm.y + 92, ttl: 1.1, col: k === 0 ? '#4ade80' : '#f43f5e' });
    }
    g.fx('score');
    g.chord?.([64, 68, 71, 76], 0.26, 'triangle', 0.22);
    g.ring?.(rm.x + rm.w / 2, rm.y + 92, '#4ade80', 58);
    g.burst(rm.x + rm.w / 2, rm.y + 92, '#4ade80', 20);
    g.popup(rm.x + rm.w / 2, rm.y + 52, `CURED! +$${pay}`, '#4ade80');
    updateScore();
    if (!surgeMode && rep >= 500) {
      over = true;
      g.over('5-Star Clinic Achieved!', `${cured} patients cured · $${cash} balance · ${walkouts} walkouts`);
    }
  }

  function update(dt) {
    if (over) return;
    time += dt;
    sirenBanner = Math.max(0, sirenBanner - dt);
    for (let i = cureHearts.length - 1; i >= 0; i--) {
      cureHearts[i].y -= dt * 36;
      cureHearts[i].ttl -= dt;
      if (cureHearts[i].ttl <= 0) cureHearts.splice(i, 1);
    }

    // Spawn cadence
    spawnTimer -= dt;
    const rate = surgeMode ? Math.max(1.4, 3.6 - time * 0.015) : Math.max(2.0, 4.1 - cured * 0.06);
    if (spawnTimer <= 0) {
      spawnPatient(false);
      spawnTimer = rate;
    }

    // Ambulance Rush waves
    ambulanceTimer -= dt;
    if (ambulanceTimer <= 0) {
      ambulanceTimer = surgeMode ? 18 : 26;
      sirenBanner = 3.2;
      g.fx('clear');
      g.note?.(76, 0.14, 'square', 0.16);
      g.note?.(69, 0.18, 'square', 0.16);
      g.shake(4);
      let added = 0;
      for (let i = 0; i < 3; i++) if (spawnPatient(true)) added++;
      if (added > 0) g.popup(310, 278, `AMBULANCE! +${added} URGENT`, '#ef4444');
    }

    // Waiting patients patience
    for (let i = 0; i < waiting.length; i++) {
      const p = waiting[i];
      if (!p) continue;
      p.patience -= dt / p.maxWait;
      if (p.patience <= 0) {
        waiting[i] = null;
        if (selectedSeat === i) selectedSeat = -1;
        walkouts++;
        rep = Math.max(0, rep - 28);
        g.fx('boom');
        g.shake(4);
        g.popup(BENCH_SLOTS[i].x, BENCH_SLOTS[i].y - 30, 'WALKOUT!', '#ef4444');
        if (walkouts >= maxWalkouts) {
          over = true;
          updateScore();
          g.over('Clinic Overwhelmed!', `${cured} cured · ${starRating().toFixed(1)}★ Reputation · $${cash} cash`);
          return;
        }
      }
    }

    // Room treatments
    for (const rm of Object.values(ROOMS)) {
      for (let i = rm.slots.length - 1; i >= 0; i--) {
        const s = rm.slots[i];
        s.prog += dt / s.dur;
        if (s.prog >= 1) {
          rm.slots.splice(i, 1);
          finishRoomSlot(rm, s);
        }
      }
    }
  }

  function drawPatientSprite(p, x, y, selected = false) {
    const breathe = Math.sin(time * 5 + p.id) * 1.8;
    c.save();
    c.translate(x, y + breathe);
    if (selected) {
      c.strokeStyle = '#facc15'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.stroke();
    }
    if (p.urgent) {
      const rPulse = 22 + Math.sin(time * 12) * 3;
      c.strokeStyle = Math.floor(time * 8) % 2 ? '#ef4444' : '#38bdf8';
      c.lineWidth = 2.6;
      c.beginPath(); c.arc(0, 0, rPulse, 0, TAU); c.stroke();
    }
    rr(c, -11, -2, 22, 20, 6, p.shirt, '#0f172a', 1.4);
    c.fillStyle = p.skin; c.beginPath(); c.arc(0, -12, 10, 0, TAU); c.fill();
    c.fillStyle = p.hair; c.beginPath(); c.arc(0, -15, 10, Math.PI, TAU); c.fill();
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-3.5, -12, 1.5, 0, TAU); c.arc(3.5, -12, 1.5, 0, TAU); c.fill();
    // Symptom badge above head
    const need = neededRoomId(p);
    const badgeCol = need === 'exam' ? '#facc15' : need === 'xray' ? '#38bdf8' : '#4ade80';
    rr(c, -28, -46, 56, 20, 8, '#0f172a', badgeCol, 1.8);
    txt(c, need.toUpperCase(), 0, -35.5, 10, badgeCol, 'center', 900);
    c.restore();
  }

  function drawDoctor(x, y, coatCol, badgeCol, busy) {
    const bob = busy ? Math.abs(Math.sin(time * 11)) * 3.5 : Math.sin(time * 3) * 1.2;
    c.save();
    c.translate(x, y - bob);
    rr(c, -11, -2, 22, 22, 6, coatCol, '#0f172a', 1.5);
    c.fillStyle = badgeCol; c.fillRect(-3, 2, 6, 12);
    c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(0, -12, 9.5, 0, TAU); c.fill();
    c.fillStyle = '#1e293b'; c.beginPath(); c.arc(0, -15, 9.5, Math.PI, TAU); c.fill();
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-3, -12, 1.4, 0, TAU); c.arc(3, -12, 1.4, 0, TAU); c.fill();
    if (busy) {
      drawHeart(c, 14, -18, 6 + Math.sin(time * 10) * 1.2, '#4ade80');
    }
    c.restore();
  }

  function draw() {
    // Clean sunlit clinical tile floor
    c.fillStyle = '#e2f1f1';
    c.fillRect(0, 0, 960, 540);
    c.strokeStyle = 'rgba(15,118,110,0.08)';
    c.lineWidth = 1;
    for (let x = 0; x < 960; x += 36) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x, 540); c.stroke(); }
    for (let y = 60; y < 540; y += 36) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }

    // Ambulance flashing floor tint
    if (sirenBanner > 0) {
      c.fillStyle = Math.floor(time * 10) % 2 ? 'rgba(239,68,68,0.08)' : 'rgba(56,189,248,0.08)';
      c.fillRect(0, 60, 960, 480);
    }

    // Top HUD
    hud.panel(12, 8, 936, 52, 12, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.16)');
    txt(c, `★ ${starRating().toFixed(1)} / 5.0`, 92, 34, 19, '#facc15', 'center', 900);
    hud.bar(172, 26, 146, 16, starRating() / 5, '#facc15');
    txt(c, `CASH: $${cash}`, 402, 34, 18, '#4ade80', 'center', 900);
    txt(c, `CURED: ${cured}`, 548, 34, 16, '#38bdf8', 'center', 800);
    // Walkout hearts
    txt(c, 'LIVES', 668, 22, 10, '#94a3b8', 'center', 800);
    for (let i = 0; i < maxWalkouts; i++) {
      drawHeart(c, 634 + i * 18, 42, 8, i < maxWalkouts - walkouts ? '#f43f5e' : '#334155');
    }
    txt(c, `SCORE: ${score}`, 856, 34, 16, '#f8fafc', 'center', 900);

    // 3 Treatment Rooms (top half)
    const selNeed = selectedSeat >= 0 ? neededRoomId(waiting[selectedSeat]) : null;
    for (const rm of Object.values(ROOMS)) {
      const highlight = selNeed === rm.id && rm.slots.length < rm.cap;
      const pulse = highlight ? 2.5 + Math.sin(time * 10) * 1.2 : 2;
      rr(c, rm.x, rm.y, rm.w, rm.h, 14, rm.bg, highlight ? '#f59e0b' : rm.col, pulse);
      rr(c, rm.x, rm.y, rm.w, 34, 12, '#0f172a');
      txt(c, `[${rm.key}] ${rm.name}`, rm.x + 14, rm.y + 18, 13, rm.col, 'left', 900);
      txt(c, `${rm.slots.length}/${rm.cap} OCCUPIED`, rm.x + rm.w - 14, rm.y + 18, 11, rm.slots.length < rm.cap ? '#4ade80' : '#fb923c', 'right', 800);

      // Room equipment & animated specialist staff!
      const busy = rm.slots.length > 0;
      if (rm.id === 'exam') {
        rr(c, rm.x + 28, rm.y + 72, 92, 46, 8, '#cbd5e1', '#64748b', 2);
        rr(c, rm.x + 142, rm.y + 52, 114, 48, 8, '#0f172a', '#22c55e', 1.5);
        // Live ECG waveform
        c.strokeStyle = '#4ade80'; c.lineWidth = 2; c.beginPath();
        for (let k = 0; k < 24; k++) {
          const ex = rm.x + 148 + k * 4.2;
          const phase = ((k + Math.floor(time * (busy ? 20 : 12))) % 12);
          const ey = rm.y + 76 + (phase === 4 ? -14 : phase === 5 ? 10 : phase === 6 ? -5 : 0);
          if (k === 0) c.moveTo(ex, ey); else c.lineTo(ex, ey);
        }
        c.stroke();
        drawDoctor(rm.x + 236, rm.y + 124, '#ffffff', '#ef4444', busy);
      } else if (rm.id === 'xray') {
        rr(c, rm.x + 30, rm.y + 54, 96, 86, 12, '#0c4a6e', '#38bdf8', 2.5);
        // Ribcage scan glow + active sweeping laser beam!
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2;
        for (let r = 0; r < 4; r++) {
          c.beginPath(); c.ellipse(rm.x + 78, rm.y + 74 + r * 12, 22 - r * 2, 4, 0, 0, TAU); c.stroke();
        }
        if (busy) {
          const scanY = rm.y + 60 + ((time * 72) % 72);
          c.strokeStyle = '#22d3ee'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(rm.x + 34, scanY); c.lineTo(rm.x + 122, scanY); c.stroke();
        }
        if (owned.rad) txt(c, '2× SCANNER BAY', rm.x + 206, rm.y + 52, 10.5, '#0284c7', 'center', 900);
        drawDoctor(rm.x + 252, rm.y + 124, '#e0f2fe', '#0284c7', busy);
      } else {
        // Medicine shelves
        for (let sh = 0; sh < 3; sh++) {
          rr(c, rm.x + 24, rm.y + 54 + sh * 26, 110, 14, 4, '#bbf7d0', '#16a34a', 1.2);
          for (let b = 0; b < 5; b++) {
            c.fillStyle = b % 2 ? '#ef4444' : '#38bdf8';
            c.fillRect(rm.x + 32 + b * 20, rm.y + 46 + sh * 26, 8, 12);
          }
        }
        drawDoctor(rm.x + 236, rm.y + 124, '#dcfce7', '#16a34a', busy);
      }

      // Active patients inside room
      for (let i = 0; i < rm.slots.length; i++) {
        const s = rm.slots[i];
        const px = rm.x + 74 + i * 116, py = rm.y + 114;
        drawPatientSprite(s.patient, px, py, false);
        hud.bar(rm.x + 22 + i * 116, rm.y + 148, 106, 14, s.prog, rm.col);
      }
      if (rm.slots.length === 0) {
        txt(c, highlight ? 'CLICK TO ROUTE ▶' : 'CLICK TO ADMIT NEXT', rm.x + rm.w / 2, rm.y + 154, 12, highlight ? '#d97706' : '#64748b', 'center', 800);
      }
    }

    // Floating cure heart pulses!
    for (const h of cureHearts) {
      c.save();
      c.globalAlpha = clamp(h.ttl, 0, 1);
      drawHeart(c, h.x, h.y, 9 + (1 - h.ttl) * 4, h.col, '#ffffff');
      c.restore();
    }

    // Reception & Waiting Benches Area (bottom-left)
    rr(c, 26, 270, 598, 250, 16, '#ffffff', '#0f766e', 2.5);
    rr(c, 26, 270, 598, 34, 14, '#0f766e');
    txt(c, 'RECEPTION & WAITING BENCHES (Click patient or press 1–6, then click room or Q/W/E)', 325, 287, 12, '#f0fdfa', 'center', 800);

    // Waiting bench furniture
    rr(c, 52, 356, 544, 18, 6, '#b45309', '#78350f', 1.8);
    for (let i = 0; i < 6; i++) {
      const bs = BENCH_SLOTS[i];
      rr(c, bs.x - 32, bs.y + 24, 64, 22, 6, '#f1f5f9', '#cbd5e1', 1.2);
      txt(c, `[${i + 1}]`, bs.x, bs.y + 35, 11, '#64748b', 'center', 800);
      const p = waiting[i];
      if (p) {
        drawPatientSprite(p, bs.x, bs.y, selectedSeat === i);
        hud.bar(bs.x - 28, bs.y + 52, 56, 9, p.patience, p.patience > 0.45 ? '#22c55e' : p.patience > 0.22 ? '#facc15' : '#ef4444');
        txt(c, p.sym.name, bs.x, bs.y + 72, 11, p.sym.col, 'center', 800);
      }
    }

    // Legend bar at bottom of waiting room
    txt(c, 'Fever: Exam→Pharm ($65)  ·  Fracture: X-Ray ($55)  ·  Dizzy: Exam ($45)  ·  Cough: Pharm ($45)', 325, 498, 11.5, '#334155', 'center', 700);

    // Upgrades & Staff Panel (bottom-right)
    rr(c, 646, 270, 288, 250, 16, '#0f172a', '#38bdf8', 2);
    txt(c, 'STAFF & CLINIC UPGRADES', 790, 290, 13, '#38bdf8', 'center', 900);
    for (let i = 0; i < UPGRADES.length; i++) {
      const u = UPGRADES[i];
      const uy = 308 + i * 51;
      const isOwned = u.id !== 'coffee' && owned[u.id];
      rr(c, 658, uy, 264, 44, 9, isOwned ? 'rgba(22,101,52,0.55)' : 'rgba(30,41,59,0.9)', isOwned ? '#4ade80' : 'rgba(255,255,255,0.18)', 1.4);
      txt(c, u.name, 670, uy + 15, 13, isOwned ? '#4ade80' : '#f8fafc', 'left', 800);
      txt(c, u.desc, 670, uy + 31, 10, '#94a3b8', 'left', 600);
      hud.button(836, uy + 9, 78, 26, isOwned ? 'HIRED' : `$${u.cost}`, isOwned, '#4ade80');
    }

    // Siren banner on Ambulance Rush
    if (sirenBanner > 0) {
      const flash = Math.floor(time * 10) % 2 === 0;
      rr(c, 310, 214, 340, 44, 12, flash ? 'rgba(220,38,38,0.92)' : 'rgba(2,132,199,0.92)', '#ffffff', 2.5);
      txt(c, 'AMBULANCE ARRIVING! +URGENT', 480, 236, 16, '#ffffff', 'center', 900);
    }
  }

  function pointer(type, x, y) {
    if (over || type !== 'down') return;
    // Check waiting seats
    for (let i = 0; i < BENCH_SLOTS.length; i++) {
      const bs = BENCH_SLOTS[i];
      if (inRect(x, y, bs.x - 36, bs.y - 52, 72, 120) && waiting[i]) {
        if (selectedSeat === i) {
          admitToRoom(neededRoomId(waiting[i]), i);
        } else {
          selectedSeat = i;
          g.fx('click');
        }
        return;
      }
    }
    // Check rooms
    for (const rm of Object.values(ROOMS)) {
      if (inRect(x, y, rm.x, rm.y, rm.w, rm.h)) {
        admitToRoom(rm.id, selectedSeat);
        return;
      }
    }
    // Check upgrades
    for (let i = 0; i < UPGRADES.length; i++) {
      if (inRect(x, y, 658, 308 + i * 51, 264, 44)) { buyUpgrade(i); return; }
    }
  }

  function key(code) {
    if (over) return;
    if (code >= 'Digit1' && code <= 'Digit6') {
      const idx = Number(code[5]) - 1;
      if (waiting[idx]) { selectedSeat = idx; g.fx('click'); }
      return;
    }
    if (code === 'KeyQ') admitToRoom('exam', selectedSeat);
    else if (code === 'KeyW') admitToRoom('xray', selectedSeat);
    else if (code === 'KeyE') admitToRoom('pharm', selectedSeat);
    else if (code === 'Space' || code === 'Enter') {
      const idx = selectedSeat >= 0 && waiting[selectedSeat] ? selectedSeat : waiting.findIndex(w => w !== null);
      if (idx >= 0) admitToRoom(neededRoomId(waiting[idx]), idx);
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'hospital',
  title: 'Triage Clinic',
  cat: 'Sim',
  counterpart: 'Two Point Hospital',
  create: createHospital,
  description: 'Route incoming patients from Reception benches to Exam, X-Ray, and Pharmacy rooms, hire specialist staff, handle urgent ambulance surges, and build a 5-Star Clinic!',
  guide: 'Click Room / Q W E|Admit matching patient,1–6 / Click patient|Select patient,Space|Smart-route patient,Click Upgrades|Hire staff & coffee',
  modes: ['5-Star Clinic', 'ER Surge'],
  modeDetails: [
    'Reach a 5.0★ Clinic Reputation before 5 impatient patients walk out.',
    'Survive relentless ambulance rush waves and rack up maximum patient cures!'
  ],
  mastery: [
    'Click any open room directly to pull the most impatient matching patient automatically!',
    'Cure 10 patients.',
    'Hire 2 staff upgrades and reach 3.5★ Reputation.',
    'Reach 5.0★ Clinic Reputation (or 35 cures in ER Surge).'
  ],
  playTips: 'Fever patients need Exam first and then Pharmacy — they automatically transfer if Pharmacy is open! Save $70 for the Coffee Bar whenever an Ambulance Rush drops 3 urgent patients at once.',
  aliases: 'hospital triage clinic two point doctor nurse xray pharmacy medical sim management',
  soundBank: 3,
  controller: ['Space', 'KeyQ', 'KeyW', 'KeyE', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    h.sky('#0f766e', '#14b8a6', '#ccfbf1');
    h.glow(300, 140, 180, '#5eead4aa');
    // Clinic building cutaway
    h.rr(h.c, 92, 62, 416, 212, 18, '#f8fafc', '#0f766e', 4);
    h.rr(h.c, 92, 62, 416, 42, 16, '#0f172a');
    // Red cross emblem
    h.dot(300, 62, 30, '#ffffff');
    h.rect(288, 56, 24, 12, '#ef4444');
    h.rect(294, 50, 12, 24, '#ef4444');
    // Room cards inside cutaway
    h.rr(h.c, 114, 120, 116, 130, 10, '#fef9c3', '#facc15', 2.5);
    h.rr(h.c, 242, 120, 116, 130, 10, '#e0f2fe', '#38bdf8', 2.5);
    h.rr(h.c, 370, 120, 116, 130, 10, '#dcfce7', '#4ade80', 2.5);
    // Hologram X-ray ribs
    h.rr(h.c, 260, 138, 80, 66, 8, '#0c4a6e', '#38bdf8', 2);
    for (let i = 0; i < 4; i++) h.ell(300, 152 + i * 12, 22, 3.5, '#7dd3fc');
    // Floating golden stars
    for (let i = 0; i < 5; i++) {
      h.sparkle(180 + i * 60, 290 + (i % 2 ? h.float * 3 : -h.float * 3), 10, '#facc15');
    }
  }
});

// ============================================================================
// 5. WILD PARK (zoo) — Counterpart: Zoo Tycoon
// ============================================================================
function createZoo(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const sandbox = g.mode === 1;

  const SPECIES = [
    { id: 'lion', name: 'Lions', cost: 120, appeal: 1.0, bg: '#eab308', accent: '#ca8a04', col: '#d97706', sub: 'Savanna' },
    { id: 'panda', name: 'Pandas', cost: 160, appeal: 1.25, bg: '#4ade80', accent: '#15803d', col: '#f8fafc', sub: 'Bamboo' },
    { id: 'penguin', name: 'Penguins', cost: 180, appeal: 1.35, bg: '#7dd3fc', accent: '#0284c7', col: '#0f172a', sub: 'Glacier' },
    { id: 'flamingo', name: 'Flamingos', cost: 140, appeal: 1.15, bg: '#5eead4', accent: '#0d9488', col: '#f472b6', sub: 'Lagoon' },
    { id: 'elephant', name: 'Elephants', cost: 240, appeal: 1.65, bg: '#d97706', accent: '#92400e', col: '#94a3b8', sub: 'Safari' }
  ];

  const AMENITIES = [
    { id: 'snack', name: 'Snack Stand', cost: 75, col: '#f97316', income: 14, happy: 0.14 },
    { id: 'gift', name: 'Gift Shop', cost: 110, col: '#ec4899', income: 24, happy: 0.10 },
    { id: 'bench', name: 'Garden Bench', cost: 45, col: '#22c55e', income: 0, happy: 0.18 }
  ];

  // 6 large exhibit lots (top row 3, mid row 3) + 4 amenity kiosks flanking central promenade
  const LOTS = [
    { id: 0, kind: 'exhibit', x: 38, y: 84, w: 256, h: 122 },
    { id: 1, kind: 'exhibit', x: 352, y: 84, w: 256, h: 122 },
    { id: 2, kind: 'exhibit', x: 666, y: 84, w: 256, h: 122 },
    { id: 3, kind: 'exhibit', x: 38, y: 248, w: 256, h: 122 },
    { id: 4, kind: 'exhibit', x: 352, y: 248, w: 256, h: 122 },
    { id: 5, kind: 'exhibit', x: 666, y: 248, w: 256, h: 122 },
    { id: 6, kind: 'amenity', x: 38, y: 394, w: 170, h: 52 },
    { id: 7, kind: 'amenity', x: 224, y: 394, w: 170, h: 52 },
    { id: 8, kind: 'amenity', x: 566, y: 394, w: 170, h: 52 },
    { id: 9, kind: 'amenity', x: 752, y: 394, w: 170, h: 52 }
  ].map(l => ({ ...l, built: null, level: 0, food: 1, clean: 1, animals: [] }));

  let cash = sandbox ? 1200 : 380;
  let timer = 180;
  let visitorsTotal = 0;
  let happiness = 0.72;
  let rating = 1.0;
  let selectedLot = 0;
  let buildPick = 0; // 0..4 species, 5..7 amenities
  let keeperHired = false;
  let keeper = { x: 480, y: 416, tx: 480, ty: 416, cd: 0 };
  let guests = [];
  let flashes = [];
  let spawnTimer = 0.5;
  let score = 0;
  let time = 0;
  let over = false;

  // Start with 1 Lion exhibit so the park is immediately alive!
  function initExhibit(lot, spIdx) {
    const sp = SPECIES[spIdx];
    lot.built = sp.id;
    lot.spIdx = spIdx;
    lot.level = 1;
    lot.food = 1;
    lot.clean = 1;
    lot.animals = [
      { rx: 0.35, ry: 0.55, vx: rand(-14, 14), vy: rand(-10, 10), ph: rand(0, TAU) },
      { rx: 0.68, ry: 0.58, vx: rand(-14, 14), vy: rand(-10, 10), ph: rand(0, TAU) }
    ];
  }
  initExhibit(LOTS[0], 0);

  function computeRating() {
    const builtEx = LOTS.filter(l => l.kind === 'exhibit' && l.built);
    const builtAm = LOTS.filter(l => l.kind === 'amenity' && l.built);
    const uniqueSpecies = new Set(builtEx.map(l => l.built)).size;
    let appealSum = 0;
    let careAvg = 1;
    if (builtEx.length > 0) {
      let cSum = 0;
      for (const l of builtEx) {
        const sp = SPECIES[l.spIdx];
        const care = (l.food + l.clean) * 0.5;
        cSum += care;
        appealSum += sp.appeal * (1 + (l.level - 1) * 0.45) * (0.45 + 0.55 * care);
      }
      careAvg = cSum / builtEx.length;
    }
    let amHappy = 0;
    for (const a of builtAm) amHappy += AMENITIES[a.amIdx].happy;
    happiness = clamp(0.42 + careAvg * 0.38 + amHappy * 0.55, 0.15, 1.0);
    rating = clamp(0.6 + appealSum * 0.44 + uniqueSpecies * 0.25 + happiness * 0.9, 0.5, 5.0);
    return { builtEx, uniqueSpecies };
  }

  function updateScore() {
    const { builtEx, uniqueSpecies } = computeRating();
    const hasLv3 = builtEx.some(l => l.level >= 3);
    score = Math.round(rating * 620 + visitorsTotal * 16 + cash * 0.6 + uniqueSpecies * 180);
    g.score(score);
    if (builtEx.length >= 3 && visitorsTotal >= 30) g.medal(0);
    if (rating >= 3.5 && hasLv3) g.medal(1);
    if (rating >= 5.0 && uniqueSpecies >= 5) g.medal(2);
  }

  function buildOnLot(lotIdx, pickIdx) {
    const lot = LOTS[lotIdx];
    if (!lot) return;
    if (lot.kind === 'exhibit') {
      if (pickIdx > 4) { g.popup(lot.x + lot.w / 2, lot.y + 40, 'Select an Animal [1-5]!', '#fbbf24'); g.fx('tap'); return; }
      const sp = SPECIES[pickIdx];
      if (lot.built) {
        // Upgrade existing exhibit!
        if (lot.level >= 3) { g.popup(lot.x + lot.w / 2, lot.y + 30, 'MAX LV.3!', '#facc15'); return; }
        const upgCost = Math.round(sp.cost * (lot.level === 1 ? 0.85 : 1.25));
        if (cash < upgCost) { g.fx('hit'); g.popup(lot.x + lot.w / 2, lot.y + 40, `Need $${upgCost}`, '#f87171'); return; }
        cash -= upgCost;
        lot.level++;
        lot.food = 1; lot.clean = 1;
        lot.animals.push({ rx: rand(0.25, 0.75), ry: rand(0.35, 0.75), vx: rand(-15, 15), vy: rand(-12, 12), ph: rand(0, TAU) });
        g.fx('clear');
        g.burst(lot.x + lot.w / 2, lot.y + lot.h / 2, '#facc15', 20);
        g.popup(lot.x + lot.w / 2, lot.y + 28, `UPGRADED LV.${lot.level}!`, '#4ade80');
        updateScore();
        return;
      }
      if (cash < sp.cost) { g.fx('hit'); g.popup(lot.x + lot.w / 2, lot.y + 40, `Need $${sp.cost}`, '#f87171'); return; }
      cash -= sp.cost;
      initExhibit(lot, pickIdx);
      g.fx('clear');
      g.burst(lot.x + lot.w / 2, lot.y + lot.h / 2, sp.bg, 22);
      g.popup(lot.x + lot.w / 2, lot.y + 28, `${sp.name.toUpperCase()} BUILT!`, '#4ade80');
      updateScore();
    } else {
      const amIdx = pickIdx >= 5 ? pickIdx - 5 : 0;
      if (lot.built) { g.popup(lot.x + lot.w / 2, lot.y + 12, 'Already Built!', '#94a3b8'); return; }
      const am = AMENITIES[amIdx];
      if (cash < am.cost) { g.fx('hit'); g.popup(lot.x + lot.w / 2, lot.y + 12, `Need $${am.cost}`, '#f87171'); return; }
      cash -= am.cost;
      lot.built = am.id;
      lot.amIdx = amIdx;
      lot.level = 1;
      g.fx('score');
      g.burst(lot.x + lot.w / 2, lot.y + lot.h / 2, am.col, 16);
      g.popup(lot.x + lot.w / 2, lot.y + 8, `${am.name.toUpperCase()}!`, '#4ade80');
      updateScore();
    }
  }

  function careExhibit(lot, mode) {
    if (!lot || lot.kind !== 'exhibit' || !lot.built) return;
    if (mode === 'feed') {
      if (cash < 10) { g.fx('hit'); g.popup(lot.x + lot.w / 2, lot.y + 30, 'Need $10', '#f87171'); return; }
      cash -= 10;
      lot.food = 1;
      g.fx('score');
      g.burst(lot.x + lot.w / 2, lot.y + lot.h / 2, '#facc15', 14);
      g.popup(lot.x + lot.w / 2, lot.y + 25, 'FED! ♥', '#facc15');
    } else {
      lot.clean = 1;
      g.fx('click');
      g.burst(lot.x + lot.w / 2, lot.y + lot.h / 2, '#38bdf8', 14);
      g.popup(lot.x + lot.w / 2, lot.y + 25, 'SPARKLING CLEAN!', '#38bdf8');
    }
    updateScore();
  }

  function hireKeeper() {
    if (keeperHired) return;
    if (cash < 200) { g.fx('hit'); g.popup(840, 460, 'Need $200', '#f87171'); return; }
    cash -= 200;
    keeperHired = true;
    g.fx('clear');
    g.burst(480, 416, '#4ade80', 22);
    g.popup(480, 390, 'ZOOKEEPER HIRED!', '#4ade80');
    updateScore();
  }

  function spawnGuest() {
    const builtEx = LOTS.filter(l => l.kind === 'exhibit' && l.built);
    if (builtEx.length === 0 || guests.length >= 26) return;
    const target = pick(builtEx);
    const ticket = Math.round(10 + rating * 4);
    cash += ticket;
    visitorsTotal++;
    guests.push({
      x: 480 + rand(-22, 22),
      y: 448,
      tx: target.x + rand(30, target.w - 30),
      ty: target.y + target.h + 14,
      targetLot: target,
      state: 'walk', // 'walk' | 'view' | 'shop' | 'exit'
      wait: 0,
      col: pick(['#3b82f6', '#ef4444', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#facc15']),
      bob: rand(0, TAU)
    });
    updateScore();
  }

  function update(dt) {
    if (over) return;
    time += dt;
    if (!sandbox) {
      timer -= dt;
      if (timer <= 0) {
        over = true;
        updateScore();
        g.over(rating >= 4.5 ? '5-Star Wild Park!' : 'Park Season Ended!', `${rating.toFixed(1)}★ Rating · ${visitorsTotal} guests · $${Math.round(cash)} cash`);
        return;
      }
    }

    // Decay food & clean slowly on built exhibits; animate animals
    for (const lot of LOTS) {
      if (lot.kind !== 'exhibit' || !lot.built) continue;
      lot.food = Math.max(0, lot.food - dt * (0.015 + lot.level * 0.004));
      lot.clean = Math.max(0, lot.clean - dt * (0.012 + lot.level * 0.004));
      for (const a of lot.animals) {
        a.ph += dt * 4.5;
        a.rx += (a.vx / lot.w) * dt;
        a.ry += (a.vy / lot.h) * dt;
        if (a.rx < 0.16 || a.rx > 0.84) a.vx *= -1;
        if (a.ry < 0.36 || a.ry > 0.82) a.vy *= -1;
        a.rx = clamp(a.rx, 0.16, 0.84);
        a.ry = clamp(a.ry, 0.36, 0.82);
      }
    }

    // Auto Zookeeper AI
    if (keeperHired) {
      keeper.cd -= dt;
      let needy = null, lowest = 0.72;
      for (const lot of LOTS) {
        if (lot.kind === 'exhibit' && lot.built) {
          const m = Math.min(lot.food, lot.clean);
          if (m < lowest) { lowest = m; needy = lot; }
        }
      }
      if (needy) {
        keeper.tx = needy.x + needy.w / 2;
        keeper.ty = needy.y + needy.h + 12;
        keeper.x = lerp(keeper.x, keeper.tx, dt * 3.2);
        keeper.y = lerp(keeper.y, keeper.ty, dt * 3.2);
        if (dist(keeper.x, keeper.y, keeper.tx, keeper.ty) < 22 && keeper.cd <= 0) {
          needy.food = 1;
          needy.clean = 1;
          keeper.cd = 1.6;
          g.burst(needy.x + needy.w / 2, needy.y + needy.h / 2, '#4ade80', 8);
        }
      }
    }

    // Guest spawn & stroll
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnGuest();
      spawnTimer = clamp(2.1 - rating * 0.3, 0.42, 1.9);
    }

    const builtShops = LOTS.filter(l => l.kind === 'amenity' && l.built && AMENITIES[l.amIdx].income > 0);
    for (let i = guests.length - 1; i >= 0; i--) {
      const gu = guests[i];
      gu.bob += dt * 10;
      if (gu.state === 'walk' || gu.state === 'shop' || gu.state === 'exit') {
        const dx = gu.tx - gu.x, dy = gu.ty - gu.y;
        const d = Math.hypot(dx, dy);
        if (d < 8) {
          if (gu.state === 'walk') {
            gu.state = 'view';
            gu.wait = rand(1.4, 2.4);
            // Camera flash!
            flashes.push({ x: gu.x, y: gu.y - 12, ttl: 0.35 });
          } else if (gu.state === 'shop') {
            const am = AMENITIES[gu.shopLot.amIdx];
            cash += am.income;
            g.popup(gu.x, gu.y - 14, `+$${am.income}`, '#facc15');
            gu.state = 'exit';
            gu.tx = 480; gu.ty = 452;
          } else {
            guests.splice(i, 1);
            continue;
          }
        } else {
          const sp = 92;
          gu.x += (dx / d) * sp * dt;
          gu.y += (dy / d) * sp * dt;
        }
      } else if (gu.state === 'view') {
        gu.wait -= dt;
        if (gu.wait <= 0) {
          if (builtShops.length > 0 && gameRoll() < 0.58) {
            const sh = pick(builtShops);
            gu.shopLot = sh;
            gu.tx = sh.x + sh.w / 2;
            gu.ty = sh.y - 4;
            gu.state = 'shop';
          } else {
            gu.state = 'exit';
            gu.tx = 480; gu.ty = 452;
          }
        }
      }
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].ttl -= dt;
      if (flashes[i].ttl <= 0) flashes.splice(i, 1);
    }

    computeRating();
    if (!sandbox && rating >= 5.0) {
      over = true;
      updateScore();
      g.over('5-Star Wild Park!', `Reached 5.0★ with ${Math.ceil(timer)}s left · ${visitorsTotal} happy guests!`);
    }
  }

  function drawAnimal(spId, x, y, ph) {
    const hop = Math.abs(Math.sin(ph)) * 3;
    c.save();
    c.translate(x, y - hop);
    // Soft ground shadow
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(0, 10 + hop, 10, 3.5, 0, 0, TAU); c.fill();
    if (spId === 'lion') {
      // Swishing tufted tail
      const wag = Math.sin(ph * 1.4) * 5;
      c.strokeStyle = '#d97706'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(-18, -4 + wag, -16, -9 + wag); c.stroke();
      c.fillStyle = '#92400e'; c.beginPath(); c.arc(-16, -9 + wag, 3, 0, TAU); c.fill();
      c.fillStyle = '#92400e'; c.beginPath(); c.arc(7, -3, 10.5, 0, TAU); c.fill();
      c.fillStyle = '#f59e0b'; c.beginPath(); c.ellipse(-2, 2, 11, 7, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(7, -3, 6.5, 0, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(9, -4, 1.3, 0, TAU); c.fill();
    } else if (spId === 'panda') {
      const chew = Math.sin(ph * 2) * 1.5;
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-5, -10 + chew * 0.4, 4, 0, TAU); c.arc(5, -10 - chew * 0.4, 4, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 3, 10, 8, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(0, -5, 7.5, 0, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-3, -5, 2.2, 0, TAU); c.arc(3, -5, 2.2, 0, TAU); c.fill();
      // Nibbled green bamboo shoot!
      c.strokeStyle = '#15803d'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(4, 2); c.lineTo(12, -8 + chew); c.stroke();
    } else if (spId === 'penguin') {
      c.rotate(Math.sin(ph * 1.6) * 0.16);
      c.fillStyle = '#0f172a'; c.beginPath(); c.ellipse(0, 0, 7.5, 10.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(0, 2, 4.8, 7.2, 0, 0, TAU); c.fill();
      c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(4, -5); c.lineTo(11, -3); c.lineTo(4, -1); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(2.5, -5.5, 1.2, 0, TAU); c.fill();
    } else if (spId === 'flamingo') {
      const nod = Math.sin(ph * 1.3) * 3;
      c.strokeStyle = '#f472b6'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 12); c.stroke();
      c.fillStyle = '#ec4899'; c.beginPath(); c.ellipse(-2, 0, 9.5, 6, 0, 0, TAU); c.fill();
      c.strokeStyle = '#ec4899'; c.lineWidth = 3; c.beginPath(); c.moveTo(5, -2); c.quadraticCurveTo(10, -12 + nod, 5, -14 + nod); c.stroke();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(4, -14 + nod, 1.5, 0, TAU); c.fill();
    } else { // elephant with flapping ear & playful water spray!
      const earFlap = Math.sin(ph * 1.8) * 2.5;
      c.fillStyle = '#64748b'; c.beginPath(); c.ellipse(-2, 2, 14, 10, 0, 0, TAU); c.fill();
      c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(8, -2, 8.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(2 - earFlap * 0.5, -3, 5 + Math.abs(earFlap) * 0.5, 7.5, 0, 0, TAU); c.fill();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(15, -1); c.quadraticCurveTo(22, 4, 18, 9); c.stroke();
      if (Math.sin(ph * 0.5) > 0.55) {
        c.fillStyle = '#7dd3fc';
        for (let d = 0; d < 3; d++) {
          c.beginPath(); c.arc(21 + d * 4, 3 - d * 3 + Math.sin(ph * 4 + d) * 2, 2, 0, TAU); c.fill();
        }
      }
    }
    c.restore();
  }

  function draw() {
    // Lush park grass
    c.fillStyle = '#15803d';
    c.fillRect(0, 0, 960, 540);
    // Cobblestone pathways connecting exhibits & central entrance
    c.fillStyle = '#d6c3a5';
    c.fillRect(20, 208, 920, 38);
    c.fillRect(20, 372, 920, 24);
    c.fillRect(422, 208, 116, 250);
    c.fillRect(306, 84, 34, 310);
    c.fillRect(620, 84, 34, 310);

    // Park Entrance Arch at bottom center
    rr(c, 424, 434, 112, 24, 6, '#78350f', '#facc15', 2);
    txt(c, 'ZOO GATE', 480, 446, 11, '#fef08a', 'center', 900);

    // Draw all 10 Park Lots
    for (let i = 0; i < LOTS.length; i++) {
      const lot = LOTS[i];
      const sel = selectedLot === i;
      if (lot.kind === 'exhibit') {
        if (!lot.built) {
          rr(c, lot.x, lot.y, lot.w, lot.h, 12, 'rgba(22,101,52,0.75)', sel ? '#facc15' : 'rgba(255,255,255,0.28)', sel ? 3 : 1.5);
          txt(c, `EMPTY EXHIBIT LOT #${i + 1}`, lot.x + lot.w / 2, lot.y + 48, 13, '#bbf7d0', 'center', 800);
          txt(c, 'Pick animal below & click to build', lot.x + lot.w / 2, lot.y + 72, 11, '#86efac', 'center', 600);
        } else {
          const sp = SPECIES[lot.spIdx];
          rr(c, lot.x, lot.y, lot.w, lot.h, 12, sp.bg, sel ? '#facc15' : '#451a03', sel ? 3.2 : 2.5);
          // Inner fence accent & biome landscape props!
          rr(c, lot.x + 8, lot.y + 30, lot.w - 16, lot.h - 38, 8, sp.accent + '44');
          if (lot.built === 'lion') {
            c.fillStyle = '#a8a29e'; c.beginPath(); c.ellipse(lot.x + 42, lot.y + 84, 24, 14, 0, 0, TAU); c.fill();
            c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(lot.x + lot.w - 38, lot.y + 54, 22, 10, 0, 0, TAU); c.fill();
          } else if (lot.built === 'panda') {
            c.strokeStyle = '#15803d'; c.lineWidth = 4;
            for (let b = 0; b < 4; b++) {
              const bx = lot.x + 26 + b * 14, sw = Math.sin(time * 2.5 + b) * 3;
              c.beginPath(); c.moveTo(bx, lot.y + lot.h - 14); c.lineTo(bx + sw, lot.y + 42); c.stroke();
            }
          } else if (lot.built === 'penguin') {
            c.fillStyle = '#e0f2fe'; c.beginPath(); c.ellipse(lot.x + lot.w / 2, lot.y + 76, 56, 24, 0, 0, TAU); c.fill();
            c.fillStyle = '#0284c7'; c.beginPath(); c.ellipse(lot.x + lot.w / 2, lot.y + 76, 36, 14, 0, 0, TAU); c.fill();
          } else if (lot.built === 'flamingo') {
            c.fillStyle = '#14b8a6'; c.beginPath(); c.ellipse(lot.x + lot.w / 2, lot.y + 78, 64, 26, 0, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.4;
            c.beginPath(); c.ellipse(lot.x + lot.w / 2, lot.y + 78, 16 + ((time * 18) % 34), 10, 0, 0, TAU); c.stroke();
          } else {
            c.fillStyle = '#0ea5e9'; c.beginPath(); c.ellipse(lot.x + lot.w - 58, lot.y + 78, 36, 18, 0, 0, TAU); c.fill();
          }
          // Header strip
          rr(c, lot.x, lot.y, lot.w, 26, 10, 'rgba(15,23,42,0.86)');
          txt(c, `${sp.name} Lv.${lot.level}`, lot.x + 12, lot.y + 13, 12, '#f8fafc', 'left', 900);
          // Food & Clean micro bars
          hud.bar(lot.x + 122, lot.y + 8, 56, 10, lot.food, lot.food < 0.35 ? '#ef4444' : '#facc15');
          hud.bar(lot.x + 186, lot.y + 8, 56, 10, lot.clean, lot.clean < 0.35 ? '#ef4444' : '#38bdf8');
          // Animals
          for (const a of lot.animals) drawAnimal(lot.built, lot.x + a.rx * lot.w, lot.y + a.ry * lot.h, a.ph);
          // Alert badges if hungry or messy
          if (lot.food < 0.38 || lot.clean < 0.38) {
            const msg = lot.food < lot.clean ? 'FEED [F]' : 'CLEAN [C]';
            rr(c, lot.x + lot.w / 2 - 44, lot.y + lot.h - 24, 88, 20, 8, '#dc2626', '#ffffff', 1.2);
            txt(c, msg, lot.x + lot.w / 2, lot.y + lot.h - 14, 10, '#ffffff', 'center', 900);
          }
        }
      } else {
        if (!lot.built) {
          rr(c, lot.x, lot.y, lot.w, lot.h, 10, 'rgba(15,23,42,0.45)', sel ? '#facc15' : 'rgba(255,255,255,0.28)', sel ? 2.5 : 1.4);
          txt(c, '+ AMENITY PAD', lot.x + lot.w / 2, lot.y + 26, 11, '#e2e8f0', 'center', 800);
        } else {
          const am = AMENITIES[lot.amIdx];
          rr(c, lot.x, lot.y, lot.w, lot.h, 10, am.col, '#ffffff', 2);
          txt(c, am.name.toUpperCase(), lot.x + lot.w / 2, lot.y + 20, 12, '#0f172a', 'center', 900);
          txt(c, am.income > 0 ? `+$${am.income}/guest` : '+Happiness ★', lot.x + lot.w / 2, lot.y + 37, 10, '#1e293b', 'center', 800);
        }
      }
    }

    // Zookeeper sprite
    if (keeperHired) {
      c.fillStyle = '#15803d'; c.beginPath(); c.arc(keeper.x, keeper.y, 10, 0, TAU); c.fill();
      c.fillStyle = '#fde047'; c.beginPath(); c.ellipse(keeper.x, keeper.y - 8, 11, 4, 0, 0, TAU); c.fill();
      txt(c, 'ZK', keeper.x, keeper.y + 1, 9, '#ffffff', 'center', 900);
    }

    // Tiny Animated Park Guests
    for (const gu of guests) {
      const b = Math.abs(Math.sin(gu.bob)) * 2.5;
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(gu.x, gu.y + 6, 6, 2.5, 0, 0, TAU); c.fill();
      c.fillStyle = gu.col; c.beginPath(); c.arc(gu.x, gu.y - b, 6, 0, TAU); c.fill();
      c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(gu.x, gu.y - 7 - b, 4.2, 0, TAU); c.fill();
    }

    // Camera flashes
    for (const fl of flashes) {
      drawStar(c, fl.x, fl.y, 9 * (fl.ttl / 0.35), '#ffffff');
    }

    // Top HUD
    hud.panel(12, 8, 936, 52, 12, 'rgba(15,23,42,0.92)', 'rgba(255,255,255,0.16)');
    txt(c, `★ ${rating.toFixed(1)} / 5.0`, 84, 34, 19, '#facc15', 'center', 900);
    hud.bar(160, 26, 126, 16, rating / 5, '#facc15');
    txt(c, `CASH: $${Math.round(cash)}`, 366, 34, 18, '#4ade80', 'center', 900);
    txt(c, `HAPPY: ${Math.round(happiness * 100)}%`, 520, 34, 15, '#38bdf8', 'center', 800);
    txt(c, `GUESTS: ${visitorsTotal}`, 664, 34, 15, '#e2e8f0', 'center', 800);
    txt(c, sandbox ? 'SANDBOX' : `TIME ${Math.ceil(timer)}s`, 790, 34, 15, '#fb923c', 'center', 900);
    txt(c, `SCORE ${score}`, 894, 34, 13, '#f8fafc', 'center', 800);

    // Bottom Build & Care Bar
    hud.panel(12, 464, 936, 68, 12, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.16)');
    const items = [
      ...SPECIES.map((s, idx) => ({ label: s.name, sub: `$${s.cost}`, col: s.bg, key: String(idx + 1) })),
      ...AMENITIES.map((a, idx) => ({ label: a.name.split(' ')[0], sub: `$${a.cost}`, col: a.col, key: String(idx + 6) }))
    ];
    for (let i = 0; i < items.length; i++) {
      const it = items[i], ix = 20 + i * 82, iy = 474;
      const on = buildPick === i;
      rr(c, ix, iy, 76, 48, 8, on ? it.col : 'rgba(30,41,59,0.92)', on ? '#ffffff' : it.col, on ? 2.4 : 1.3);
      txt(c, `[${it.key}] ${it.label}`, ix + 38, iy + 17, 10.5, on ? '#0f172a' : '#f8fafc', 'center', 800);
      txt(c, it.sub, ix + 38, iy + 35, 11, on ? '#0f172a' : '#fde047', 'center', 800);
    }
    // Care & Zookeeper action buttons
    hud.button(682, 474, 76, 48, 'FEED [F]', false, '#facc15');
    hud.button(764, 474, 80, 48, 'CLEAN [C]', false, '#38bdf8');
    hud.button(850, 474, 88, 48, keeperHired ? 'KEEPER ✓' : 'KEEPER $200', keeperHired, '#4ade80');
  }

  function pointer(type, x, y) {
    if (over || type !== 'down') return;
    // Bottom toolbar
    for (let i = 0; i < 8; i++) {
      if (inRect(x, y, 20 + i * 82, 474, 76, 48)) { buildPick = i; g.fx('click'); return; }
    }
    if (inRect(x, y, 682, 474, 76, 48)) { careExhibit(LOTS[selectedLot], 'feed'); return; }
    if (inRect(x, y, 764, 474, 80, 48)) { careExhibit(LOTS[selectedLot], 'clean'); return; }
    if (inRect(x, y, 850, 474, 88, 48)) { hireKeeper(); return; }

    // Click park lots
    for (let i = 0; i < LOTS.length; i++) {
      const lot = LOTS[i];
      if (inRect(x, y, lot.x, lot.y, lot.w, lot.h)) {
        selectedLot = i;
        if (lot.kind === 'exhibit' && lot.built) {
          // Smart care if hungry/dirty, otherwise upgrade!
          if (lot.food < 0.55) careExhibit(lot, 'feed');
          else if (lot.clean < 0.55) careExhibit(lot, 'clean');
          else buildOnLot(i, lot.spIdx);
        } else {
          buildOnLot(i, buildPick);
        }
        return;
      }
    }
  }

  function key(code) {
    if (over) return;
    if (code >= 'Digit1' && code <= 'Digit8') { buildPick = Number(code[5]) - 1; g.fx('click'); return; }
    if (code === 'KeyF') { careExhibit(LOTS[selectedLot], 'feed'); return; }
    if (code === 'KeyC') { careExhibit(LOTS[selectedLot], 'clean'); return; }
    if (code === 'KeyK') { hireKeeper(); return; }
    if (code === 'Space' || code === 'Enter') { buildOnLot(selectedLot, buildPick); return; }
    if (code === 'ArrowRight' || code === 'KeyD') selectedLot = (selectedLot + 1) % LOTS.length;
    if (code === 'ArrowLeft' || code === 'KeyA') selectedLot = (selectedLot + LOTS.length - 1) % LOTS.length;
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'zoo',
  title: 'Wild Park',
  cat: 'Sim',
  counterpart: 'Zoo Tycoon',
  create: createZoo,
  description: 'Build and upgrade 5 exotic animal habitats plus Snack Stands, Gift Shops, and Garden Benches. Feed animals, clean enclosures, hire a Zookeeper, and create a 5-Star Wild Park!',
  guide: '1–8|Pick animal / amenity,Click lot|Build / Care / Upgrade,F|Feed selected,C|Clean selected,K|Hire Zookeeper,← → Space|Select & build',
  modes: ['5-Star Park', 'Sandbox Zoo'],
  modeDetails: [
    'Grow your park from one lion exhibit to a 5.0★ Wild Park within 180 seconds.',
    'Start with $1,200 and unlimited time to design, upgrade, and automate your dream zoo.'
  ],
  mastery: [
    'Build all 5 unique animal species and add Snack Stands & Gift Shops along the entrance plaza!',
    'Build 3 animal exhibits and welcome 30 guests.',
    'Reach 3.5★ Park Rating and upgrade an exhibit to Lv.3.',
    'Reach 5.0★ Wild Park with all 5 animal species!'
  ],
  playTips: 'Clicking a hungry or messy exhibit automatically feeds or cleans it; clicking a happy exhibit upgrades it to Lv.2 or Lv.3 for extra animals! Hire the Zookeeper ($200) once you have 4+ habitats so they stay 100% spotless automatically.',
  aliases: 'zoo wild park tycoon animals lions pandas penguins flamingos elephants sim builder',
  soundBank: 3,
  controller: ['Space', 'KeyF', 'KeyC', 'KeyK', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    h.sky('#065f46', '#16a34a', '#86efac');
    h.glow(300, 120, 175, '#fde047aa');
    // Winding tan park path
    h.path([245, 330, 278, 195, 322, 195, 355, 330], '#e7d3b1');
    // Four colorful biome habitats
    h.rr(h.c, 42, 48, 224, 118, 16, '#eab308', '#78350f', 3);
    h.rr(h.c, 334, 48, 224, 118, 16, '#7dd3fc', '#0369a1', 3);
    h.rr(h.c, 42, 184, 196, 112, 16, '#4ade80', '#14532d', 3);
    h.rr(h.c, 362, 184, 196, 112, 16, '#5eead4', '#0f766e', 3);
    // Cute Lion (top-left)
    h.place(154, 112 + h.float * 2, 1.3, 0, () => {
      h.dot(0, 0, 22, '#92400e');
      h.dot(0, 0, 15, '#f59e0b');
      h.dot(-5, -3, 2.5, '#0f172a'); h.dot(5, -3, 2.5, '#0f172a');
    });
    // Cute Penguin (top-right)
    h.place(446, 112 - h.float * 2, 1.3, 0, () => {
      h.ell(0, 2, 14, 20, '#0f172a');
      h.ell(0, 6, 9, 13, '#ffffff');
      h.path([6, -4, 16, 0, 6, 4], '#f97316');
    });
    // Cute Panda (bottom-left)
    h.place(140, 244, 1.25, 0, () => {
      h.dot(-12, -14, 7, '#0f172a'); h.dot(12, -14, 7, '#0f172a');
      h.dot(0, 0, 18, '#ffffff');
      h.dot(-6, -2, 4, '#0f172a'); h.dot(6, -2, 4, '#0f172a');
    });
    // Cute Flamingo (bottom-right)
    h.place(460, 244, 1.2, 0, () => {
      h.ell(-4, 4, 18, 12, '#ec4899');
      h.dot(14, -14, 7, '#f472b6');
    });
    // Wooden Zoo Archway center
    h.rr(h.c, 226, 142, 148, 38, 10, '#78350f', '#facc15', 3);
    h.txt(h.c, 'WILD PARK', 300, 161, 17, '#fef08a', 'center', 900);
    h.sparkle(300, 92, 13, '#fef08a');
  }
});

// ============================================================================
// 6. STAR IMPOSTOR (among) — Counterpart: Among Us
// ============================================================================
function createAmong(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const impostorMode = g.mode === 1;

  // 7 Connected Spaceship Rooms on 960x540
  const ROOMS = [
    { id: 'cafe', name: 'Cafeteria', x: 356, y: 68, w: 248, h: 146, col: '#1e293b', vent: null },
    { id: 'med', name: 'MedBay', x: 162, y: 158, w: 164, h: 118, col: '#134e4a', vent: { x: 204, y: 194, link: 'elec' } },
    { id: 'reactor', name: 'Reactor', x: 26, y: 200, w: 114, h: 176, col: '#1e1b4b', vent: { x: 64, y: 342, link: 'med' } },
    { id: 'elec', name: 'Electrical', x: 162, y: 312, w: 172, h: 146, col: '#3b0764', vent: { x: 198, y: 422, link: 'reactor' } },
    { id: 'admin', name: 'Admin', x: 372, y: 304, w: 212, h: 144, col: '#172554', vent: { x: 544, y: 416, link: 'shields' } },
    { id: 'shields', name: 'Shields', x: 626, y: 304, w: 204, h: 144, col: '#064e3b', vent: { x: 770, y: 416, link: 'nav' } },
    { id: 'nav', name: 'Navigation', x: 778, y: 116, w: 156, h: 156, col: '#1e3a8a', vent: { x: 892, y: 154, link: 'admin' } }
  ];

  // Walkable corridors linking all 7 rooms cleanly across doorway thresholds
  const CORRIDORS = [
    { x: 300, y: 170, w: 84, h: 36 }, // Med <-> Cafe
    { x: 114, y: 218, w: 74, h: 38 }, // Reactor <-> Med
    { x: 114, y: 324, w: 74, h: 38 }, // Reactor <-> Elec
    { x: 454, y: 186, w: 46, h: 150 }, // Cafe <-> Admin
    { x: 308, y: 362, w: 92, h: 38 }, // Elec <-> Admin
    { x: 558, y: 362, w: 96, h: 38 }, // Admin <-> Shields
    { x: 578, y: 154, w: 228, h: 38 }, // Cafe <-> Nav
    { x: 786, y: 242, w: 38, h: 94 }  // Nav <-> Shields
  ];

  const COLORS = [
    { name: 'Red', hex: '#ef4444' },
    { name: 'Cyan', hex: '#22d3ee' },
    { name: 'Lime', hex: '#84cc16' },
    { name: 'Yellow', hex: '#facc15' },
    { name: 'Purple', hex: '#a855f7' },
    { name: 'Orange', hex: '#f97316' },
    { name: 'Pink', hex: '#ec4899' }
  ];

  const TASKS = [
    { id: 'wires', name: 'Color Wires', room: 'elec', x: 256, y: 342, done: false },
    { id: 'shields', name: 'Shield Align', room: 'shields', x: 716, y: 342, done: false },
    { id: 'reactor', name: 'Reactor Seq', room: 'reactor', x: 82, y: 266, done: false },
    { id: 'download', name: 'Download Data', room: 'nav', x: 854, y: 190, done: false },
    { id: 'trash', name: 'Trash Chute', room: 'admin', x: 478, y: 342, done: false }
  ];

  const TABLE = { x: 480, y: 138, r: 34 };
  const impIdx = impostorMode ? 0 : rint(1, 6);

  const beans = COLORS.map((col, i) => {
    const ang = (i / 7) * TAU;
    return {
      id: i,
      name: col.name,
      col: col.hex,
      isPlayer: i === 0,
      isImp: i === impIdx,
      alive: true,
      x: 480 + Math.cos(ang) * 58,
      y: 140 + Math.sin(ang) * 44,
      tx: 480,
      ty: 140,
      targetRoom: 0,
      wait: rand(0.6, 2.2),
      dir: 1,
      step: rand(0, TAU),
      lastRoom: 'Cafeteria',
      sawImp: false,
      ventFlash: 0
    };
  });

  let bodies = []; // {id, name, col, x, y, room}
  let phase = 'play'; // 'play' | 'task' | 'meeting' | 'eject'
  let activeTask = null;
  let taskState = null;
  let meetingClues = [];
  let meetingTimer = 0;
  let ejectInfo = null;
  let ejectTimer = 0;

  let killCd = 5.0;
  let saboType = null; // null | 'lights' | 'reactor'
  let saboTimer = 0;
  let saboCd = 4.0;
  let impKillTimer = 11;
  let witnesses = 0;
  let falseEjects = 0;
  let clickTarget = null;
  let score = 0;
  let time = 0;
  let over = false;

  const player = beans[0];

  function roomAt(x, y) {
    for (const r of ROOMS) if (inRect(x, y, r.x, r.y, r.w, r.h)) return r;
    return null;
  }

  function walkable(x, y) {
    for (const r of ROOMS) if (inRect(x, y, r.x + 12, r.y + 16, r.w - 24, r.h - 28)) return true;
    for (const co of CORRIDORS) if (inRect(x, y, co.x + 4, co.y + 4, co.w - 8, co.h - 8)) return true;
    return false;
  }

  function tasksDoneCount() { return TASKS.filter(t => t.done).length; }
  function aliveCrew() { return beans.filter(b => b.alive && !b.isImp).length; }
  function aliveImp() { return beans.filter(b => b.alive && b.isImp).length; }

  function updateScore(winBonus = 0) {
    const elimCount = beans.filter(b => !b.alive && !b.isImp).length;
    score = Math.round((impostorMode ? elimCount * 350 : tasksDoneCount() * 260) + winBonus);
    g.score(score);
    if ((!impostorMode && tasksDoneCount() >= 3) || (impostorMode && elimCount >= 2)) g.medal(0);
    if (winBonus > 0) g.medal(1);
    if (winBonus > 0 && falseEjects === 0 && witnesses === 0 && score >= 2000) g.medal(2);
  }

  function endGame(win, title, detail) {
    over = true;
    updateScore(win ? 1150 : 0);
    g.fx(win ? 'clear' : 'over');
    g.over(title, detail);
  }

  // Open an interactive mini-task!
  function openTask(t) {
    phase = 'task';
    activeTask = t;
    clickTarget = null;
    if (t.id === 'wires') {
      const leftCols = ['#ef4444', '#38bdf8', '#facc15', '#ec4899'];
      taskState = { leftCols, rightOrder: shuffle([0, 1, 2, 3]), selLeft: -1, matched: [] };
    } else if (t.id === 'shields') {
      taskState = { hexes: [0, 1, 0, 1, 0, 1, 0].map(v => v === 1 ? true : false) };
      if (taskState.hexes.every(Boolean)) taskState.hexes[0] = false;
    } else if (t.id === 'reactor') {
      const seq = [rint(0, 8), rint(0, 8), rint(0, 8), rint(0, 8)];
      taskState = { seq, step: 0, showTimer: 2.2, prog: 0 };
    } else if (t.id === 'download') {
      taskState = { pct: 0, started: false };
    } else if (t.id === 'trash') {
      taskState = { pulls: 0 };
    }
    g.fx('click');
  }

  function completeActiveTask() {
    if (!activeTask) return;
    activeTask.done = true;
    phase = 'play';
    g.fx('clear');
    g.burst(activeTask.x, activeTask.y, '#4ade80', 22);
    g.popup(activeTask.x, activeTask.y - 24, 'TASK COMPLETE!', '#4ade80');
    activeTask = null;
    taskState = null;
    updateScore();
    if (!impostorMode && tasksDoneCount() >= TASKS.length) {
      endGame(true, 'CREWMATE VICTORY!', `All 5 ship tasks completed! Impostor was ${beans[impIdx].name}.`);
    }
  }

  function startMeeting(reason) {
    phase = 'meeting';
    clickTarget = null;
    meetingTimer = 28;
    // Reset all alive beans around Cafeteria table
    beans.forEach((b, i) => {
      if (!b.alive) return;
      const a = (i / 7) * TAU;
      b.x = 480 + Math.cos(a) * 58;
      b.y = 140 + Math.sin(a) * 44;
    });
    // Build real clues based on room sightings
    const imp = beans[impIdx];
    meetingClues = [];
    if (!impostorMode) {
      const speakers = shuffle(beans.filter(b => b.alive && !b.isPlayer));
      for (let i = 0; i < Math.min(3, speakers.length); i++) {
        const sp = speakers[i];
        if (sp.isImp) {
          const innocent = pick(beans.filter(b => b.alive && !b.isImp && !b.isPlayer)) || player;
          meetingClues.push(`${sp.name}: "I was in ${sp.lastRoom}. ${innocent.name} looked sus!"`);
        } else if (i === 0 || sp.sawImp) {
          meetingClues.push(`${sp.name}: "I saw ${imp.name} lurking near ${imp.lastRoom}!"`);
        } else {
          const safe = pick(beans.filter(b => b.alive && !b.isImp && b.id !== sp.id)) || player;
          meetingClues.push(`${sp.name}: "${safe.name} was doing tasks cleanly."`);
        }
      }
    } else {
      meetingClues = [
        `${reason}`,
        'Choose a smart Alibi or Deflection to survive the vote!'
      ];
    }
    bodies = [];
    saboType = null;
    g.fx('boom');
    g.shake(5);
  }

  function castVote(targetId) {
    if (phase !== 'meeting') return;
    if (impostorMode) {
      // Player picks one of 3 alibis / blame options (0, 1, 2)
      const surviveChance = witnesses === 0 ? 0.85 : 0.45;
      const survived = targetId !== 2 && gameRoll() < surviveChance + (targetId === 0 ? 0.1 : 0.05);
      if (survived) {
        const scapegoat = pick(beans.filter(b => b.alive && !b.isImp));
        if (scapegoat) {
          scapegoat.alive = false;
          ejectInfo = { name: scapegoat.name, col: scapegoat.col, msg: `${scapegoat.name} was NOT The Impostor. You fooled the crew!`, endWin: false, endLose: false };
        }
      } else {
        player.alive = false;
        ejectInfo = { name: player.name, col: player.col, msg: `${player.name} was caught and ejected!`, endWin: false, endLose: true };
      }
      phase = 'eject';
      ejectTimer = 2.4;
      g.fx('clear');
      return;
    }

    if (targetId < 0) {
      ejectInfo = { name: '', col: '#94a3b8', msg: 'No one was ejected (Skipped).', endWin: false, endLose: false };
    } else {
      const b = beans[targetId];
      b.alive = false;
      if (b.isImp) {
        ejectInfo = { name: b.name, col: b.col, msg: `${b.name} was The Impostor! 0 Impostors remain.`, endWin: true, endLose: false };
      } else {
        falseEjects++;
        ejectInfo = { name: b.name, col: b.col, msg: `${b.name} was NOT The Impostor. 1 Impostor remains.`, endWin: false, endLose: aliveCrew() <= 1 };
      }
    }
    phase = 'eject';
    ejectTimer = 2.4;
    g.fx('clear');
  }

  function tryAction() {
    if (phase !== 'play') return;
    // Report body?
    for (const bd of bodies) {
      if (dist(player.x, player.y, bd.x, bd.y) < 75) {
        startMeeting(`Body of ${bd.name} reported in ${bd.room}!`);
        return;
      }
    }
    // Emergency button?
    if (!impostorMode && dist(player.x, player.y, TABLE.x, TABLE.y) < 68) {
      startMeeting('Emergency Meeting called in Cafeteria!');
      return;
    }
    if (!impostorMode) {
      // Near an unfinished task?
      for (const t of TASKS) {
        if (!t.done && dist(player.x, player.y, t.x, t.y) < 62) {
          openTask(t);
          return;
        }
      }
    } else {
      // Impostor Eliminate!
      if (killCd > 0) { g.fx('tap'); return; }
      let target = null, bestD = 70;
      for (const b of beans) {
        if (!b.isPlayer && b.alive) {
          const d = dist(player.x, player.y, b.x, b.y);
          if (d < bestD) { bestD = d; target = b; }
        }
      }
      if (!target) { g.fx('tap'); g.popup(player.x, player.y - 24, 'Move closer to eliminate!', '#fb923c'); return; }
      target.alive = false;
      killCd = 7.5;
      const rm = roomAt(target.x, target.y);
      bodies.push({ id: target.id, name: target.name, col: target.col, x: target.x, y: target.y, room: rm ? rm.name : 'Corridor' });
      g.fx('boom');
      g.shake(5);
      g.burst(target.x, target.y, target.col, 20);
      g.popup(target.x, target.y - 24, `ELIMINATED ${target.name.toUpperCase()}!`, '#ef4444');
      // Check witnesses in vision
      const visRange = saboType === 'lights' ? 70 : 165;
      const saw = beans.some(b => b.alive && !b.isPlayer && dist(b.x, b.y, target.x, target.y) < visRange);
      if (saw) {
        witnesses++;
        startMeeting('A crewmate witnessed the elimination!');
        return;
      }
      updateScore();
      if (aliveCrew() <= 1) {
        endGame(true, 'IMPOSTOR VICTORY!', `Eliminated the crew with ${witnesses} witnesses!`);
      }
    }
  }

  function tryVent() {
    if (!impostorMode || phase !== 'play') return;
    for (const r of ROOMS) {
      if (r.vent && dist(player.x, player.y, r.vent.x, r.vent.y) < 52) {
        const dest = ROOMS.find(rm => rm.id === r.vent.link);
        if (dest && dest.vent) {
          player.x = dest.vent.x;
          player.y = dest.vent.y;
          clickTarget = null;
          g.fx('jump');
          g.burst(player.x, player.y, '#94a3b8', 12);
          g.popup(player.x, player.y - 22, `VENTED → ${dest.name.toUpperCase()}`, '#38bdf8');
          return;
        }
      }
    }
    g.popup(player.x, player.y - 22, 'Stand on a Vent grate!', '#94a3b8');
  }

  function triggerSabotage() {
    if (!impostorMode || phase !== 'play' || saboCd > 0) return;
    saboType = saboType === 'lights' ? 'reactor' : (gameRoll() < 0.5 ? 'lights' : 'reactor');
    saboTimer = saboType === 'reactor' ? 22 : 14;
    saboCd = 16;
    g.fx('boom');
    g.shake(4);
    g.popup(480, 96, saboType === 'lights' ? 'SABOTAGE: LIGHTS OUT!' : 'SABOTAGE: REACTOR MELTDOWN!', '#ef4444');
  }

  function update(dt) {
    if (over) return;
    time += dt;

    if (phase === 'eject') {
      ejectTimer -= dt;
      if (ejectTimer <= 0) {
        if (ejectInfo.endWin) {
          endGame(true, 'CREWMATE VICTORY!', ejectInfo.msg);
        } else if (ejectInfo.endLose) {
          endGame(false, impostorMode ? 'EJECTED INTO SPACE!' : 'IMPOSTOR WINS!', ejectInfo.msg);
        } else {
          phase = 'play';
        }
      }
      return;
    }

    if (phase === 'task') {
      if (activeTask.id === 'reactor' && taskState.showTimer > 0) taskState.showTimer = Math.max(0, taskState.showTimer - dt);
      if (activeTask.id === 'download' && taskState.started) {
        taskState.pct = Math.min(1, taskState.pct + dt * 0.32);
        if (taskState.pct >= 1) completeActiveTask();
      }
      return;
    }

    if (phase === 'meeting') {
      meetingTimer -= dt;
      if (meetingTimer <= 0) castVote(-1);
      return;
    }

    // Play phase timers
    killCd = Math.max(0, killCd - dt);
    saboCd = Math.max(0, saboCd - dt);
    if (saboType) {
      saboTimer -= dt;
      if (saboTimer <= 0) {
        if (saboType === 'reactor' && impostorMode) {
          endGame(true, 'REACTOR MELTDOWN!', 'Impostor sabotage overwhelmed the ship!');
          return;
        }
        saboType = null;
      }
    }

    // Player movement (WASD / Arrows / Click-to-move)
    let vx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
    let vy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
    if (vx || vy) {
      clickTarget = null;
      const len = Math.hypot(vx, vy);
      vx /= len; vy /= len;
    } else if (clickTarget) {
      const dx = clickTarget.x - player.x, dy = clickTarget.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) clickTarget = null;
      else { vx = dx / d; vy = dy / d; }
    }
    const speed = 158;
    const nx = player.x + vx * speed * dt;
    const ny = player.y + vy * speed * dt;
    if (walkable(nx, player.y)) player.x = nx;
    if (walkable(player.x, ny)) player.y = ny;
    if (Math.abs(vx) > 0.1) player.dir = vx > 0 ? 1 : -1;
    if (vx || vy) player.step += dt * 12;
    const prm = roomAt(player.x, player.y);
    if (prm) player.lastRoom = prm.name;

    // AI Crewmates & AI Impostor patrol
    for (const b of beans) {
      if (b.isPlayer || !b.alive) continue;
      b.ventFlash = Math.max(0, b.ventFlash - dt);
      b.wait -= dt;
      const dx = b.tx - b.x, dy = b.ty - b.y;
      const d = Math.hypot(dx, dy);
      if (d < 10 || b.wait <= 0) {
        // Pick a connected waypoint or room center
        const rm = saboType === 'reactor' ? ROOMS[2] : pick(ROOMS);
        b.tx = rm.x + rand(28, rm.w - 28);
        b.ty = rm.y + rand(34, rm.h - 24);
        b.wait = rand(3.5, 6.5);
      } else {
        const sp = b.isImp ? 96 : 84;
        const stepX = b.x + (dx / d) * sp * dt;
        const stepY = b.y + (dy / d) * sp * dt;
        if (walkable(stepX, stepY)) { b.x = stepX; b.y = stepY; }
        else { b.x = lerp(b.x, b.tx, dt * 1.1); b.y = lerp(b.y, b.ty, dt * 1.1); }
        b.dir = dx >= 0 ? 1 : -1;
        b.step += dt * 9;
      }
      const brm = roomAt(b.x, b.y);
      if (brm) b.lastRoom = brm.name;
      // Crewmate notices body in impostor mode!
      if (impostorMode && bodies.some(bd => dist(b.x, b.y, bd.x, bd.y) < 42)) {
        startMeeting(`${b.name} discovered a body!`);
        return;
      }
    }

    // AI Impostor actions in Crewmate Mode
    if (!impostorMode) {
      const imp = beans[impIdx];
      if (imp && imp.alive) {
        impKillTimer -= dt;
        if (impKillTimer <= 0) {
          impKillTimer = rand(11, 16);
          // Either vent flash or eliminate an isolated AI crewmate
          const victim = beans.find(b => b.alive && !b.isPlayer && !b.isImp && dist(b.x, b.y, player.x, player.y) > 190);
          if (victim && aliveCrew() > 2) {
            imp.x = victim.x + 12; imp.y = victim.y;
            victim.alive = false;
            const rm = roomAt(victim.x, victim.y);
            bodies.push({ id: victim.id, name: victim.name, col: victim.col, x: victim.x, y: victim.y, room: rm ? rm.name : 'Deck' });
            g.popup(480, 96, 'Something sounds sus on deck...', '#fb923c');
          } else {
            imp.ventFlash = 2.0;
          }
        }
      }
    }
  }

  function drawBean(b, x, y, scale = 1, dead = false) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    if (dead) {
      // Crewmate half-bone body
      rr(c, -12, 0, 24, 14, 6, b.col, '#0f172a', 2);
      c.fillStyle = '#f8fafc'; c.fillRect(-3, -10, 6, 12);
      c.beginPath(); c.arc(-3, -10, 3.5, 0, TAU); c.arc(3, -10, 3.5, 0, TAU); c.fill();
      c.restore();
      return;
    }
    const walk = Math.sin(b.step) * 2.5;
    c.fillStyle = 'rgba(0,0,0,0.32)';
    c.beginPath(); c.ellipse(0, 16, 12, 4.5, 0, 0, TAU); c.fill();
    // Backpack
    rr(c, b.dir > 0 ? -15 : 8, -5, 7, 15, 3, b.col, '#0f172a', 1.8);
    // Bean body
    rr(c, -11, -14, 22, 26, 10, b.col, '#0f172a', 2);
    // Legs
    rr(c, -9, 9 + walk * 0.4, 7, 7, 3, b.col, '#0f172a', 1.6);
    rr(c, 2, 9 - walk * 0.4, 7, 7, 3, b.col, '#0f172a', 1.6);
    // Glossy cyan visor
    rr(c, b.dir > 0 ? -2 : -10, -9, 13, 8, 4, '#7dd3fc', '#0f172a', 1.5);
    c.fillStyle = '#ffffff'; c.fillRect(b.dir > 0 ? 4 : -6, -7, 4, 2);
    txt(c, b.name, 0, -22, 10, b.isPlayer ? '#fef08a' : '#e2e8f0', 'center', 800);
    if (b.ventFlash > 0) {
      rr(c, -26, -42, 52, 16, 6, '#dc2626');
      txt(c, 'VENTED!', 0, -34, 9, '#ffffff', 'center', 900);
    }
    c.restore();
  }

  function draw() {
    // Deep space background
    c.fillStyle = '#040712';
    c.fillRect(0, 0, 960, 540);
    c.fillStyle = '#e2e8f0';
    for (let i = 0; i < 65; i++) {
      c.globalAlpha = 0.25 + (i % 5) * 0.14;
      c.fillRect((i * 137) % 960, (i * 89) % 540, 2, 2);
    }
    c.globalAlpha = 1;

    // Draw corridors & 7 rooms
    for (const co of CORRIDORS) rr(c, co.x, co.y, co.w, co.h, 6, '#1e293b', '#475569', 2);
    for (const r of ROOMS) {
      rr(c, r.x, r.y, r.w, r.h, 14, r.col, '#64748b', 3);
      txt(c, r.name.toUpperCase(), r.x + r.w / 2, r.y + 16, 12, '#cbd5e1', 'center', 900);
      if (r.vent) {
        rr(c, r.vent.x - 14, r.vent.y - 10, 28, 20, 4, '#334155', '#94a3b8', 1.5);
        for (let k = -8; k <= 8; k += 5) {
          c.fillStyle = '#0f172a'; c.fillRect(r.vent.x + k - 1, r.vent.y - 6, 2.5, 12);
        }
      }
    }

    // Cafeteria Emergency Table
    c.fillStyle = '#334155'; c.beginPath(); c.arc(TABLE.x, TABLE.y, TABLE.r, 0, TAU); c.fill();
    c.strokeStyle = '#94a3b8'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ef4444'; c.beginPath(); c.arc(TABLE.x, TABLE.y, 13, 0, TAU); c.fill();
    txt(c, 'MEET', TABLE.x, TABLE.y + 1, 8, '#ffffff', 'center', 900);

    // Task terminals (glowing yellow markers in Crewmate mode)
    for (const t of TASKS) {
      if (!impostorMode) {
        const pulse = 1 + Math.sin(time * 6) * 0.15;
        rr(c, t.x - 16, t.y - 14, 32, 28, 6, t.done ? '#16a34a' : '#facc15', '#ffffff', 1.8);
        txt(c, t.done ? '✓' : '!', t.x, t.y + 1, 14 * (t.done ? 1 : pulse), '#0f172a', 'center', 900);
        txt(c, t.name, t.x, t.y + 24, 9.5, t.done ? '#4ade80' : '#fef08a', 'center', 800);
      }
    }

    // Bodies & Crewmates (visibility constrained by Vision Shadow!)
    const visR = saboType === 'lights' ? (impostorMode ? 240 : 120) : 225;
    for (const bd of bodies) {
      if (dist(player.x, player.y, bd.x, bd.y) <= visR + 24) drawBean(bd, bd.x, bd.y, 1, true);
    }
    for (const b of beans) {
      if (!b.alive) continue;
      if (b.isPlayer || dist(player.x, player.y, b.x, b.y) <= visR + 18) drawBean(b, b.x, b.y, 1, false);
    }

    // Vision Fog-of-War Vignette around Player
    const fog = c.createRadialGradient(player.x, player.y, visR * 0.55, player.x, player.y, visR * 1.45);
    fog.addColorStop(0, 'rgba(4,7,18,0)');
    fog.addColorStop(0.75, 'rgba(4,7,18,0.58)');
    fog.addColorStop(1, 'rgba(4,7,18,0.88)');
    c.fillStyle = fog;
    c.fillRect(0, 56, 960, 424);

    // Red sabotage pulse overlay + rotating emergency siren alarm cones!
    if (saboType === 'reactor') {
      const pulse = 0.12 + 0.1 * Math.sin(time * 8);
      c.fillStyle = `rgba(220,38,38,${pulse})`;
      c.fillRect(0, 56, 960, 424);
      for (const [bx, by, dir] of [[86, 224, 1], [854, 140, -1]]) {
        c.save();
        c.translate(bx, by);
        c.rotate(time * 4.2 * dir);
        const cone = c.createRadialGradient(0, 0, 4, 0, 0, 145);
        cone.addColorStop(0, 'rgba(239,68,68,0.62)');
        cone.addColorStop(1, 'rgba(239,68,68,0)');
        c.fillStyle = cone;
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 145, -0.32, 0.32); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 145, Math.PI - 0.32, Math.PI + 0.32); c.closePath(); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
        c.restore();
      }
      rr(c, 326, 62, 308, 28, 8, 'rgba(220,38,38,0.9)', '#fef08a', 2);
      txt(c, `⚠ REACTOR MELTDOWN: ${Math.ceil(saboTimer)}s ⚠`, 480, 76, 13, '#ffffff', 'center', 900);
    }

    // Top HUD
    hud.panel(12, 8, 936, 48, 10, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.16)');
    txt(c, impostorMode ? 'ROLE: IMPOSTOR' : 'ROLE: CREWMATE', 112, 32, 16, impostorMode ? '#ef4444' : '#38bdf8', 'center', 900);
    if (!impostorMode) {
      txt(c, `TASKS: ${tasksDoneCount()}/${TASKS.length}`, 285, 32, 15, '#4ade80', 'center', 800);
      hud.bar(352, 24, 160, 16, tasksDoneCount() / TASKS.length, '#4ade80');
    } else {
      txt(c, `CREW LEFT: ${aliveCrew()}`, 290, 32, 15, '#fb923c', 'center', 800);
      txt(c, saboType ? `${saboType.toUpperCase()} ${Math.ceil(saboTimer)}s` : 'STEALTH READY', 460, 32, 14, '#facc15', 'center', 800);
    }
    txt(c, `ROOM: ${player.lastRoom}`, 650, 32, 14, '#e2e8f0', 'center', 800);
    txt(c, `SCORE: ${score}`, 860, 32, 15, '#facc15', 'center', 900);

    // Bottom Action Bar
    hud.panel(12, 474, 936, 56, 12, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.16)');
    if (!impostorMode) {
      hud.button(26, 482, 220, 40, 'DO TASK / MEET [E/SPACE]', true, '#facc15');
      hud.button(262, 482, 180, 40, 'REPORT BODY [F]', bodies.some(bd => dist(player.x, player.y, bd.x, bd.y) < 85), '#ef4444');
      txt(c, 'Walk with WASD / Arrows or click rooms · Spot who vents or lurks near bodies!', 695, 502, 12, '#cbd5e1', 'center', 700);
    } else {
      hud.button(26, 482, 210, 40, killCd > 0 ? `ELIMINATE (${Math.ceil(killCd)}s)` : 'ELIMINATE [SPACE]', killCd <= 0, '#ef4444');
      hud.button(250, 482, 170, 40, 'VENT JUMP [V]', true, '#38bdf8');
      hud.button(434, 482, 210, 40, saboCd > 0 ? `SABOTAGE (${Math.ceil(saboCd)}s)` : 'SABOTAGE [Q]', saboCd <= 0, '#f97316');
      txt(c, 'Eliminate isolated crewmates out of sight!', 796, 502, 12, '#fca5a5', 'center', 700);
    }

    // Mini-Task Modal Overlay
    if (phase === 'task' && activeTask) {
      hud.panel(220, 96, 520, 348, 18, 'rgba(10,16,28,0.97)', '#facc15');
      txt(c, `MINI-TASK: ${activeTask.name.toUpperCase()}`, 480, 128, 20, '#facc15', 'center', 900);
      hud.button(676, 110, 48, 32, '✕', false, '#ef4444');

      if (activeTask.id === 'wires') {
        txt(c, 'Click a left color plug, then click its matching right plug!', 480, 158, 13, '#cbd5e1', 'center', 700);
        for (let i = 0; i < 4; i++) {
          const ly = 198 + i * 54;
          const col = taskState.leftCols[i];
          rr(c, 280, ly, 74, 34, 8, col, taskState.selLeft === i ? '#ffffff' : '#0f172a', taskState.selLeft === i ? 3 : 1.5);
          const ri = taskState.rightOrder[i];
          rr(c, 606, ly, 74, 34, 8, taskState.leftCols[ri], '#0f172a', 1.5);
          if (taskState.matched.includes(i)) {
            const targetRow = taskState.rightOrder.indexOf(i);
            c.strokeStyle = col; c.lineWidth = 7;
            c.beginPath(); c.moveTo(354, ly + 17); c.lineTo(606, 198 + targetRow * 54 + 17); c.stroke();
          }
        }
      } else if (activeTask.id === 'shields') {
        txt(c, 'Click every RED shield cell to power all 7 hexagons CYAN!', 480, 160, 13, '#cbd5e1', 'center', 700);
        const pts = [[480, 278], [412, 236], [548, 236], [412, 320], [548, 320], [480, 196], [480, 360]];
        for (let i = 0; i < 7; i++) {
          const [hx, hy] = pts[i], on = taskState.hexes[i];
          c.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3;
            const px = hx + Math.cos(a) * 32, py = hy + Math.sin(a) * 32;
            if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.fillStyle = on ? '#22d3ee' : '#ef4444'; c.fill();
          c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
        }
      } else if (activeTask.id === 'reactor') {
        txt(c, taskState.showTimer > 0 ? 'WATCH THE 4-STEP GLOWING SEQUENCE...' : `REPEAT SEQUENCE (${taskState.prog}/4)`, 480, 160, 14, '#38bdf8', 'center', 800);
        const showIdx = taskState.showTimer > 0 ? Math.min(3, Math.floor((2.2 - taskState.showTimer) / 0.55)) : -1;
        for (let i = 0; i < 9; i++) {
          const gx = 372 + (i % 3) * 76, gy = 188 + Math.floor(i / 3) * 72;
          const lit = showIdx >= 0 && taskState.seq[showIdx] === i;
          rr(c, gx, gy, 64, 60, 10, lit ? '#38bdf8' : '#1e293b', '#38bdf8', 2);
          txt(c, String(i + 1), gx + 32, gy + 30, 18, lit ? '#0f172a' : '#94a3b8', 'center', 800);
        }
      } else if (activeTask.id === 'download') {
        txt(c, 'Click BOOST DATA rapidly to complete ship upload!', 480, 178, 14, '#cbd5e1', 'center', 700);
        hud.bar(280, 232, 400, 32, taskState.pct, '#4ade80');
        txt(c, `${Math.round(taskState.pct * 100)}%`, 480, 286, 22, '#4ade80', 'center', 900);
        hud.button(350, 324, 260, 56, 'TAP / SPACE TO BOOST!', true, '#38bdf8');
      } else if (activeTask.id === 'trash') {
        txt(c, `Pull the chute lever 3 times to jettison debris! (${taskState.pulls}/3)`, 480, 174, 14, '#cbd5e1', 'center', 700);
        rr(c, 320, 210, 160, 170, 12, '#0f172a', '#64748b', 2);
        txt(c, taskState.pulls < 3 ? 'SPACE JUNK' : 'EMPTY!', 400, 295, 16, taskState.pulls < 3 ? '#fb923c' : '#4ade80', 'center', 800);
        hud.button(520, 250, 160, 88, 'PULL LEVER! [SPACE]', true, '#facc15');
      }
    }

    // Emergency Meeting Tablet with flashing emergency beacon stripe
    if (phase === 'meeting') {
      hud.panel(120, 68, 720, 404, 18, 'rgba(10,16,28,0.97)', Math.floor(time * 8) % 2 ? '#ef4444' : '#facc15');
      txt(c, '🚨 EMERGENCY MEETING — WHO IS THE IMPOSTOR? 🚨', 480, 102, 20, '#ef4444', 'center', 900);
      for (let i = 0; i < meetingClues.length; i++) {
        rr(c, 152, 122 + i * 32, 656, 26, 8, 'rgba(30,41,59,0.9)', '#38bdf8', 1.2);
        txt(c, meetingClues[i], 480, 135 + i * 32, 12.5, '#e2e8f0', 'center', 700);
      }
      if (!impostorMode) {
        const alive = beans.filter(b => b.alive);
        for (let i = 0; i < alive.length; i++) {
          const b = alive[i];
          const bx = 152 + (i % 2) * 336, by = 228 + Math.floor(i / 2) * 52;
          rr(c, bx, by, 316, 44, 10, '#1e293b', b.col, 2);
          c.fillStyle = b.col; c.beginPath(); c.arc(bx + 26, by + 22, 12, 0, TAU); c.fill();
          txt(c, `${b.name}${b.isPlayer ? ' (You)' : ''} · Last: ${b.lastRoom}`, bx + 48, by + 22, 13, '#f8fafc', 'left', 800);
          if (!b.isPlayer) hud.button(bx + 236, by + 8, 70, 28, 'VOTE', false, '#ef4444');
        }
        hud.button(390, 424, 180, 36, 'SKIP VOTE', false, '#64748b');
      } else {
        const opts = [
          'ALIBI: "I was scanning in MedBay the whole time!"',
          'DEFLECT: "I saw another crewmate near Electrical!"',
          'STAY QUIET: Let them argue among themselves.'
        ];
        for (let i = 0; i < 3; i++) {
          hud.button(180, 224 + i * 68, 600, 50, opts[i], false, i === 0 ? '#38bdf8' : i === 1 ? '#facc15' : '#94a3b8');
        }
      }
    }

    // Dramatic Space Ejection Sequence (nebula + parallax starfield + spinning stardust trail + typewriter!)
    if (phase === 'eject' && ejectInfo) {
      const spg = c.createRadialGradient(480, 270, 20, 480, 270, 580);
      spg.addColorStop(0, '#1e1b4b');
      spg.addColorStop(0.5, '#070b1a');
      spg.addColorStop(1, '#020617');
      c.fillStyle = spg;
      c.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 120; i++) {
        const sp = 28 + (i % 4) * 32;
        c.fillStyle = i % 7 === 0 ? '#7dd3fc' : '#ffffff';
        c.globalAlpha = 0.35 + (i % 5) * 0.14;
        c.fillRect((i * 97 + time * sp) % 960, (i * 53) % 540, i % 6 === 0 ? 3 : 2, i % 6 === 0 ? 3 : 2);
      }
      c.globalAlpha = 1;
      const prog = clamp(1 - ejectTimer / 2.4, 0, 1);
      if (ejectInfo.name) {
        const ex = 110 + prog * 740, ey = 218 + Math.sin(prog * 5) * 14;
        // Trailing stardust sparks behind tumbling bean
        for (let k = 1; k <= 6; k++) {
          c.fillStyle = ejectInfo.col;
          c.globalAlpha = (1 - k / 7) * 0.55;
          c.beginPath(); c.arc(ex - k * 24, ey + Math.sin(time * 9 + k) * 6, 6 - k * 0.7, 0, TAU); c.fill();
        }
        c.globalAlpha = 1;
        c.save();
        c.translate(ex, ey);
        c.rotate(prog * 11);
        rr(c, -17, -21, 34, 40, 14, ejectInfo.col, '#ffffff', 2.4);
        rr(c, -2, -14, 18, 11, 5, '#7dd3fc', '#0f172a', 1.5);
        c.restore();
      }
      // Dramatic typewriter reveal of ejection verdict!
      const shownLen = Math.floor(clamp(prog * 1.45, 0, 1) * ejectInfo.msg.length);
      txt(c, ejectInfo.msg.slice(0, shownLen), 480, 326, 25, '#f8fafc', 'center', 900);
    }
  }

  function pointer(type, x, y) {
    if (over || type !== 'down' || phase === 'eject') return;

    if (phase === 'task' && activeTask) {
      if (inRect(x, y, 676, 110, 48, 32)) { phase = 'play'; activeTask = null; return; }
      if (activeTask.id === 'wires') {
        for (let i = 0; i < 4; i++) {
          const ly = 198 + i * 54;
          if (inRect(x, y, 280, ly, 74, 34) && !taskState.matched.includes(i)) { taskState.selLeft = i; g.fx('click'); return; }
          if (inRect(x, y, 606, ly, 74, 34) && taskState.selLeft >= 0) {
            if (taskState.rightOrder[i] === taskState.selLeft) {
              taskState.matched.push(taskState.selLeft);
              taskState.selLeft = -1;
              g.fx('score');
              if (taskState.matched.length >= 4) completeActiveTask();
            } else {
              taskState.selLeft = -1;
              g.fx('hit');
            }
            return;
          }
        }
      } else if (activeTask.id === 'shields') {
        const pts = [[480, 278], [412, 236], [548, 236], [412, 320], [548, 320], [480, 196], [480, 360]];
        for (let i = 0; i < 7; i++) {
          if (dist(x, y, pts[i][0], pts[i][1]) < 34) {
            taskState.hexes[i] = true;
            g.fx('click');
            if (taskState.hexes.every(Boolean)) completeActiveTask();
            return;
          }
        }
      } else if (activeTask.id === 'reactor' && taskState.showTimer <= 0) {
        for (let i = 0; i < 9; i++) {
          const gx = 372 + (i % 3) * 76, gy = 188 + Math.floor(i / 3) * 72;
          if (inRect(x, y, gx, gy, 64, 60)) {
            if (taskState.seq[taskState.prog] === i) {
              taskState.prog++;
              g.fx('score');
              if (taskState.prog >= 4) completeActiveTask();
            } else {
              taskState.prog = 0;
              taskState.showTimer = 2.2;
              g.fx('hit');
            }
            return;
          }
        }
      } else if (activeTask.id === 'download') {
        if (inRect(x, y, 350, 324, 260, 56)) {
          taskState.started = true;
          taskState.pct = Math.min(1, taskState.pct + 0.16);
          g.fx('click');
          if (taskState.pct >= 1) completeActiveTask();
        }
      } else if (activeTask.id === 'trash') {
        if (inRect(x, y, 520, 250, 160, 88)) {
          taskState.pulls++;
          g.fx('jump');
          if (taskState.pulls >= 3) completeActiveTask();
        }
      }
      return;
    }

    if (phase === 'meeting') {
      if (!impostorMode) {
        const alive = beans.filter(b => b.alive);
        for (let i = 0; i < alive.length; i++) {
          const b = alive[i];
          const bx = 152 + (i % 2) * 336, by = 228 + Math.floor(i / 2) * 52;
          if (!b.isPlayer && inRect(x, y, bx, by, 316, 44)) { castVote(b.id); return; }
        }
        if (inRect(x, y, 390, 424, 180, 36)) { castVote(-1); return; }
      } else {
        for (let i = 0; i < 3; i++) {
          if (inRect(x, y, 180, 224 + i * 68, 600, 50)) { castVote(i); return; }
        }
      }
      return;
    }

    // Play phase bottom buttons
    if (!impostorMode) {
      if (inRect(x, y, 26, 482, 220, 40)) { tryAction(); return; }
      if (inRect(x, y, 262, 482, 180, 40)) { tryAction(); return; }
    } else {
      if (inRect(x, y, 26, 482, 210, 40)) { tryAction(); return; }
      if (inRect(x, y, 250, 482, 170, 40)) { tryVent(); return; }
      if (inRect(x, y, 434, 482, 210, 40)) { triggerSabotage(); return; }
    }

    // Click inside ship to walk there
    if (y > 56 && y < 470) clickTarget = { x, y };
  }

  function key(code) {
    if (over || phase === 'eject') return;
    if (phase === 'task' && activeTask) {
      if (code === 'Space' || code === 'Enter') {
        if (activeTask.id === 'download') {
          taskState.started = true;
          taskState.pct = Math.min(1, taskState.pct + 0.16);
          g.fx('click');
          if (taskState.pct >= 1) completeActiveTask();
        } else if (activeTask.id === 'trash') {
          taskState.pulls++;
          g.fx('jump');
          if (taskState.pulls >= 3) completeActiveTask();
        }
      }
      if (activeTask.id === 'reactor' && taskState.showTimer <= 0 && code >= 'Digit1' && code <= 'Digit9') {
        const idx = Number(code[5]) - 1;
        if (taskState.seq[taskState.prog] === idx) {
          taskState.prog++;
          g.fx('score');
          if (taskState.prog >= 4) completeActiveTask();
        } else { taskState.prog = 0; taskState.showTimer = 2.2; g.fx('hit'); }
      }
      return;
    }
    if (phase === 'meeting') {
      if (impostorMode && code >= 'Digit1' && code <= 'Digit3') castVote(Number(code[5]) - 1);
      return;
    }
    if (code === 'KeyE' || code === 'Space' || code === 'KeyF') tryAction();
    else if (code === 'KeyV') tryVent();
    else if (code === 'KeyQ') triggerSabotage();
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'among',
  title: 'Star Impostor',
  cat: 'Strategy',
  counterpart: 'Among Us',
  create: createAmong,
  description: 'Explore a 7-room starship deck with live vision shadows! Complete 5 interactive ship tasks & vote out the hidden Impostor, or play Impostor Hunt using Vents and Sabotage!',
  guide: 'WASD / Arrows / Click|Move,E / Space|Do task / Meet / Eliminate,F|Report body,V|Vent jump (Impostor),Q|Sabotage Lights / Reactor',
  modes: ['Crewmate Tasks', 'Impostor Hunt'],
  modeDetails: [
    'Complete 5 fast interactive mini-tasks across the ship or call an Emergency Meeting to eject the Impostor!',
    'Hunt isolated crewmates, vanish through Vents [V], trigger Sabotage [Q], and talk your way past Meetings!'
  ],
  mastery: [
    'In Crewmate mode, read Meeting sightings closely; in Impostor mode, sabotage Lights before striking!',
    'Complete 3 tasks (Crew) or score 2 eliminations (Impostor).',
    'Win a full round as Crewmate or Impostor.',
    'Win with zero false ejections / zero witnesses and ≥2,000 score!'
  ],
  playTips: 'Stand near glowing yellow markers and press Space/E to open mini-tasks like Color Wires and Reactor Sequence. As Impostor, stand on metallic floor vents and press V to warp across the ship away from any crime scene.',
  aliases: 'among us star impostor crewmate sus deduction vent sabotage space mystery strategy',
  soundBank: 10,
  controller: ['Space', 'KeyE', 'KeyF', 'KeyV', 'KeyQ'],
  cover(h) {
    h.sky('#020617', '#0f172a', '#1e1b4b');
    h.stars(70);
    h.glow(300, 160, 175, '#ef444466');
    // Emergency button pedestal center
    h.rr(h.c, 224, 198, 152, 86, 16, '#334155', '#94a3b8', 3);
    h.ell(300, 198, 56, 22, '#ef4444');
    h.ell(300, 192, 44, 14, '#f87171');
    // Red Crewmate left
    h.place(148, 176 + h.float * 4, 1.35, -0.1, () => {
      h.rr(h.c, -36, -14, 16, 44, 7, '#b91c1c', '#0f172a', 2.5);
      h.rr(h.c, -26, -42, 52, 74, 24, '#ef4444', '#0f172a', 3);
      h.rr(h.c, -2, -28, 34, 22, 10, '#7dd3fc', '#0f172a', 2.5);
      h.rect(12, -23, 12, 5, '#ffffff');
    });
    // Cyan Crewmate right
    h.place(454, 176 - h.float * 4, 1.35, 0.1, () => {
      h.rr(h.c, 20, -14, 16, 44, 7, '#0891b2', '#0f172a', 2.5);
      h.rr(h.c, -26, -42, 52, 74, 24, '#22d3ee', '#0f172a', 3);
      h.rr(h.c, -32, -28, 34, 22, 10, '#bae6fd', '#0f172a', 2.5);
      h.rect(-22, -23, 12, 5, '#ffffff');
    });
    // Metallic vent grate bottom-right
    h.rr(h.c, 250, 266, 100, 34, 6, '#1e293b', '#64748b', 2);
    for (let x = 264; x <= 336; x += 14) h.rect(x, 273, 6, 20, '#020617');
    h.sparkle(300, 118, 14, '#facc15');
  }
});

// ============================================================================
// 7. TUMBLE ROYALE (fall) — Counterpart: Fall Guys
// ============================================================================
function createFall(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const hexOnly = g.mode === 1;

  const BEAN_COLS = [
    '#f43f5e', '#22d3ee', '#facc15', '#a855f7', '#4ade80', '#fb923c',
    '#ec4899', '#38bdf8', '#84cc16', '#f97316', '#c084fc', '#2dd4bf',
    '#fbbf24', '#60a5fa', '#fb7185', '#34d399'
  ];

  let round = hexOnly ? 3 : 1; // 1: Door Dash/Whirlygig, 2: Seesaw/Slime Climb, 3: Hex-A-Gone
  let phase = 'banner'; // 'banner' | 'play'
  let bannerTimer = 1.6;
  let bannerTitle = '';
  let bannerSub = '';
  let time = 0;
  let roundTime = 0;
  let score = 0;
  let over = false;
  let pointerHold = null;

  // Shared entities per round
  let beans = [];
  let doors = [];
  let sweepers = [];
  let bumpers = [];
  let seesaws = [];
  let pushers = [];
  let slimeY = 540;
  let hexLayers = [];
  let camX = 0;
  let camY = 0;
  let qualifiedList = [];
  let qualifyGoal = 8;

  function makeBean(i, x, y, z = 0) {
    return {
      id: i,
      isPlayer: i === 0,
      col: BEAN_COLS[i % BEAN_COLS.length],
      x, y, z,
      vx: 0, vy: 0, vz: 0,
      layer: 2, // for Hex-A-Gone (2=top gold, 1=mid cyan, 0=bottom magenta)
      diveCd: 0,
      diving: 0,
      stun: 0,
      alive: true,
      qualified: false,
      aiOffset: rand(-55, 55),
      aiSpeed: rand(0.86, 1.07),
      aiJumpCd: rand(0.4, 1.4),
      bob: rand(0, TAU)
    };
  }

  function updateScore(extra = 0) {
    score = Math.max(score, Math.round(score + extra));
    g.score(score);
  }

  function setupRound(r) {
    round = r;
    roundTime = 0;
    phase = 'banner';
    bannerTimer = 1.55;
    qualifiedList = [];
    camX = 0;
    camY = 0;
    pointerHold = null;

    if (r === 1) {
      bannerTitle = 'ROUND 1: DOOR DASH & WHIRLYGIG!';
      bannerSub = '16 Beans Sprint · Top 8 Qualify! Jump [Space] · Dive [Shift/X]';
      qualifyGoal = 8;
      beans = Array.from({ length: 16 }, (_, i) =>
        makeBean(i, 74 + (i % 4) * 32, 124 + Math.floor(i / 4) * 78)
      );
      // 3 Door walls across x = 620, 1280, 1920 (4 doors per wall, 2 real breakable!)
      doors = [];
      for (const wx of [620, 1280, 1920]) {
        const reals = shuffle([0, 1, 2, 3]).slice(0, 2);
        for (let slot = 0; slot < 4; slot++) {
          doors.push({
            x: wx,
            y: 92 + slot * 94,
            w: 24,
            h: 84,
            real: reals.includes(slot),
            broken: false
          });
        }
      }
      // 3 Spinning Whirlygig sweeper bars
      sweepers = [
        { x: 950, y: 274, r: 108, ang: 0, speed: 2.3 },
        { x: 1600, y: 205, r: 96, ang: 1.4, speed: -2.6 },
        { x: 1600, y: 360, r: 96, ang: 0.2, speed: 2.5 }
      ];
      // Bouncing pink bumpers
      bumpers = [
        { x: 420, y: 185, r: 26 }, { x: 420, y: 365, r: 26 },
        { x: 1110, y: 150, r: 26 }, { x: 1110, y: 390, r: 26 },
        { x: 2150, y: 210, r: 28 }, { x: 2150, y: 345, r: 28 }
      ];
    } else if (r === 2) {
      bannerTitle = 'ROUND 2: SEESAW SLIME CLIMB!';
      bannerSub = '8 Beans Climb · Top 4 Qualify! Outrun the Rising Pink Slime!';
      qualifyGoal = 4;
      slimeY = 1280;
      beans = Array.from({ length: 8 }, (_, i) =>
        makeBean(i, 240 + i * 68, 1130)
      );
      // Tilting Seesaws stacked vertically from y=1060 up to y=190
      seesaws = [
        { x: 480, y: 1020, w: 340, tilt: 0, vTilt: 0 },
        { x: 320, y: 860, w: 280, tilt: 0, vTilt: 0 },
        { x: 640, y: 860, w: 280, tilt: 0, vTilt: 0 },
        { x: 480, y: 700, w: 360, tilt: 0, vTilt: 0 },
        { x: 310, y: 540, w: 290, tilt: 0, vTilt: 0 },
        { x: 650, y: 540, w: 290, tilt: 0, vTilt: 0 },
        { x: 480, y: 380, w: 360, tilt: 0, vTilt: 0 }
      ];
      pushers = [
        { x: 110, y: 940, dir: 1, ph: 0 },
        { x: 850, y: 780, dir: -1, ph: 1.5 },
        { x: 110, y: 620, dir: 1, ph: 2.8 },
        { x: 850, y: 460, dir: -1, ph: 0.7 }
      ];
      camY = 740;
    } else {
      const count = hexOnly ? 8 : 4;
      bannerTitle = hexOnly ? 'HEX-A-GONE SURVIVAL!' : 'FINAL ROUND: HEX-A-GONE!';
      bannerSub = `${count} Beans · 3 Vanishing Hex Layers · Last Bean Grabs the GOLDEN CROWN!`;
      qualifyGoal = 1;
      beans = Array.from({ length: count }, (_, i) => {
        const a = (i / count) * TAU;
        return makeBean(i, 480 + Math.cos(a) * 145, 285 + Math.sin(a) * 95);
      });
      // Build 3 concentric hex grids (radius 4 rings)
      hexLayers = [[], [], []];
      const HR = 28;
      for (let L = 0; L < 3; L++) {
        for (let q = -4; q <= 4; q++) {
          for (let rr2 = -4; rr2 <= 4; rr2++) {
            if (Math.abs(q + rr2) > 4) continue;
            const hx = 480 + HR * 1.72 * (q + rr2 * 0.5);
            const hy = 285 + HR * 1.38 * rr2;
            hexLayers[L].push({ x: hx, y: hy, r: HR - 2, state: 0, timer: 0 }); // 0=solid, 1=stepped, 2=gone
          }
        }
      }
    }
    g.fx('clear');
  }

  setupRound(round);

  function triggerJump(b) {
    if (b.stun > 0) return;
    if (round === 2) {
      if (b.vy >= -5 && b.grounded) {
        b.vy = -445;
        b.grounded = false;
        if (b.isPlayer) g.fx('jump');
      }
    } else {
      if (b.z <= 0.1) {
        b.vz = 250;
        if (b.isPlayer) g.fx('jump');
      }
    }
  }

  function triggerDive(b, dirX, dirY) {
    if (b.stun > 0 || b.diveCd > 0) return;
    b.diveCd = 1.05;
    b.diving = 0.28;
    const len = Math.hypot(dirX, dirY) || 1;
    if (round === 2) {
      b.vx += (dirX / len) * 260;
      b.vy = Math.min(b.vy, -240);
    } else {
      b.vx = (dirX / len) * 320;
      b.vy = (dirY / len) * 260;
      b.vz = Math.max(b.vz, 130);
    }
    if (b.isPlayer) {
      g.fx('shoot');
      g.burst(b.x - camX, b.y - camY, '#fef08a', 10);
    }
  }

  function updateRound1(dt) {
    const FINISH_X = 2360;
    for (const sw of sweepers) sw.ang += sw.speed * dt;

    for (const b of beans) {
      if (!b.alive || b.qualified) continue;
      b.diveCd = Math.max(0, b.diveCd - dt);
      b.diving = Math.max(0, b.diving - dt);
      b.stun = Math.max(0, b.stun - dt);
      b.bob += dt * 14;

      // Vertical jump arc
      if (b.z > 0 || b.vz > 0) {
        b.z += b.vz * dt;
        b.vz -= 760 * dt;
        if (b.z <= 0) { b.z = 0; b.vz = 0; }
      }

      let ax = 0, ay = 0;
      if (b.stun <= 0 && b.diving <= 0) {
        if (b.isPlayer) {
          ax = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
          ay = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
          if (!ax && !ay && pointerHold) {
            const dx = (pointerHold.x + camX) - b.x;
            const dy = pointerHold.y - b.y;
            if (Math.hypot(dx, dy) > 14) { ax = dx; ay = dy; }
          }
        } else {
          // Smart Bean AI
          ax = 1;
          // Steer toward a broken door if one is open ahead
          const aheadDoor = doors.find(d => d.x > b.x - 10 && d.x < b.x + 220 && d.broken);
          const targetY = aheadDoor ? aheadDoor.y + aheadDoor.h / 2 : clamp(275 + b.aiOffset + Math.sin(time * 1.4 + b.id) * 65, 110, 440);
          ay = clamp((targetY - b.y) / 60, -0.85, 0.85);
          b.aiJumpCd -= dt;
          if (b.aiJumpCd <= 0) {
            b.aiJumpCd = rand(0.9, 2.2);
            if (sweepers.some(sw => dist(b.x, b.y, sw.x, sw.y) < sw.r + 30)) triggerJump(b);
          }
        }
        const len = Math.hypot(ax, ay);
        if (len > 0) {
          const sp = (b.isPlayer ? 228 : 206 * b.aiSpeed);
          b.vx = lerp(b.vx, (ax / len) * sp, dt * 8);
          b.vy = lerp(b.vy, (ay / len) * sp, dt * 8);
        } else {
          b.vx *= Math.pow(0.08, dt);
          b.vy *= Math.pow(0.08, dt);
        }
      } else {
        b.vx *= Math.pow(0.25, dt);
        b.vy *= Math.pow(0.25, dt);
      }

      b.x += b.vx * dt;
      b.y = clamp(b.y + b.vy * dt, 98, 456);

      // Door collisions
      for (const d of doors) {
        if (d.broken) continue;
        if (b.x + 14 > d.x && b.x - 14 < d.x + d.w && b.y + 12 > d.y && b.y - 12 < d.y + d.h) {
          if (d.real) {
            d.broken = true;
            g.burst(d.x - camX, d.y + d.h / 2, '#f472b6', 14);
            if (b.isPlayer) { g.fx('score'); updateScore(120); g.popup(d.x - camX, b.y - 24, 'SMASH!', '#4ade80'); }
          } else {
            b.x = d.x - 15;
            b.vx = -220;
            b.stun = 0.35;
            if (b.isPlayer) { g.fx('hit'); g.shake(4); g.popup(d.x - camX, b.y - 24, 'SOLID DOOR!', '#fb923c'); }
          }
        }
      }

      // Sweeper bar hits (jumpable!)
      if (b.z < 18) {
        for (const sw of sweepers) {
          const dx = b.x - sw.x, dy = b.y - sw.y;
          const d = Math.hypot(dx, dy);
          if (d < sw.r && d > 12) {
            const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - sw.ang), Math.cos(Math.atan2(dy, dx) - sw.ang)));
            if (angDiff < 0.16 || Math.abs(angDiff - Math.PI) < 0.16) {
              b.vx = -240;
              b.vy = (dy >= 0 ? 1 : -1) * 180;
              b.stun = 0.42;
              if (b.isPlayer) { g.fx('boom'); g.shake(5); g.popup(b.x - camX, b.y - 26, 'BONK!', '#ef4444'); }
            }
          }
        }
      }

      // Bumpers
      for (const bm of bumpers) {
        const d = dist(b.x, b.y, bm.x, bm.y);
        if (d < bm.r + 14 && d > 1) {
          const nx = (b.x - bm.x) / d, ny = (b.y - bm.y) / d;
          b.x = bm.x + nx * (bm.r + 15);
          b.y = bm.y + ny * (bm.r + 15);
          b.vx = nx * 270; b.vy = ny * 270;
          if (b.isPlayer) g.fx('jump');
        }
      }

      // Finish line!
      if (b.x >= FINISH_X) {
        b.qualified = true;
        qualifiedList.push(b.id);
        if (b.isPlayer) {
          const place = qualifiedList.length;
          const pts = 500 + (9 - place) * 60;
          updateScore(pts);
          g.medal(0);
          g.fx('clear');
          g.popup(480, 190, `QUALIFIED #${place}! +${pts}`, '#4ade80');
          setupRound(2);
          return;
        }
        if (qualifiedList.length >= qualifyGoal) {
          over = true;
          g.over('Eliminated in Round 1!', `Finished behind top 8 on Door Dash · Score ${score}`);
          return;
        }
      }
    }

    const p = beans[0];
    camX = clamp(lerp(camX, p.x - 280, dt * 6), 0, 1540);
  }

  function updateRound2(dt) {
    const SUMMIT_Y = 230;
    slimeY -= dt * 36;

    // Update seesaw physics from bean weights
    for (const s of seesaws) {
      let torque = -s.tilt * 2.4; // slight spring back
      for (const b of beans) {
        if (!b.alive || b.qualified) continue;
        if (Math.abs(b.x - s.x) < s.w / 2 && Math.abs(b.y - (s.y + (b.x - s.x) * Math.tan(s.tilt))) < 26) {
          torque += ((b.x - s.x) / (s.w / 2)) * 2.2;
        }
      }
      s.vTilt = (s.vTilt + torque * dt) * Math.pow(0.25, dt);
      s.tilt = clamp(s.tilt + s.vTilt * dt, -0.34, 0.34);
    }

    for (const b of beans) {
      if (!b.alive || b.qualified) continue;
      b.diveCd = Math.max(0, b.diveCd - dt);
      b.diving = Math.max(0, b.diving - dt);
      b.stun = Math.max(0, b.stun - dt);
      b.bob += dt * 12;

      let ax = 0;
      if (b.isPlayer) {
        ax = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
        if (!ax && pointerHold) ax = clamp((pointerHold.x - b.x) / 60, -1, 1);
      } else {
        // AI aims toward next higher seesaw
        const higher = seesaws.filter(s => s.y < b.y - 25).sort((a, z) => (b.y - a.y) - (b.y - z.y))[0];
        const targetX = higher ? higher.x + b.aiOffset * 0.6 : 480;
        ax = clamp((targetX - b.x) / 45, -1, 1);
        b.aiJumpCd -= dt;
        if (b.grounded && b.aiJumpCd <= 0) { triggerJump(b); b.aiJumpCd = rand(0.55, 1.15); }
      }

      if (b.stun <= 0) b.vx = lerp(b.vx, ax * (b.isPlayer ? 250 : 215 * b.aiSpeed), dt * 8);
      b.vy += 940 * dt; // Gravity
      const prevY = b.y;
      b.x = clamp(b.x + b.vx * dt, 58, 902);
      b.y += b.vy * dt;
      b.grounded = false;

      // Ground floor at start (y=1160) & summit deck (y=240)
      if (b.y >= 1160) { b.y = 1160; b.vy = 0; b.grounded = true; }
      if (prevY <= 245 && b.y >= 240 && b.vy >= 0 && Math.abs(b.x - 480) < 340) {
        b.y = 240; b.vy = 0; b.grounded = true;
      }

      // Seesaw platforms
      for (const s of seesaws) {
        if (Math.abs(b.x - s.x) <= s.w / 2 + 6 && b.vy >= 0) {
          const sy = s.y + (b.x - s.x) * Math.tan(s.tilt);
          if (prevY <= sy + 14 && b.y >= sy - 4) {
            b.y = sy - 4;
            b.vy = 0;
            b.grounded = true;
            b.vx += Math.sin(s.tilt) * 260 * dt; // slide along tilt!
          }
        }
      }

      // Wall Pushers
      for (const pu of pushers) {
        const ext = (Math.sin(time * 2.8 + pu.ph) * 0.5 + 0.5) * 140;
        const px = pu.dir > 0 ? 40 + ext : 920 - ext;
        if (Math.abs(b.y - pu.y) < 28 && ((pu.dir > 0 && b.x < px + 18) || (pu.dir < 0 && b.x > px - 18))) {
          b.vx = pu.dir * 290;
          b.stun = 0.28;
          if (b.isPlayer) { g.fx('hit'); g.shake(4); }
        }
      }

      // Rising Slime check
      if (b.y > slimeY + 12) {
        b.alive = false;
        if (b.isPlayer) {
          over = true;
          g.over('Swallowed by Slime!', `Eliminated on Round 2 Seesaw Climb · Score ${score}`);
          return;
        }
      }

      // Summit qualify!
      if (b.y <= SUMMIT_Y + 14 && b.grounded) {
        b.qualified = true;
        qualifiedList.push(b.id);
        if (b.isPlayer) {
          updateScore(750);
          g.medal(1);
          g.fx('clear');
          g.popup(480, 180, 'FINALIST! TO HEX-A-GONE!', '#facc15');
          setupRound(3);
          return;
        }
        if (qualifiedList.length >= qualifyGoal) {
          over = true;
          g.over('Eliminated in Round 2!', `Top 4 reached the Summit first · Score ${score}`);
          return;
        }
      }
    }

    const p = beans[0];
    camY = clamp(lerp(camY, p.y - 310, dt * 6), 60, 760);
  }

  function updateRound3(dt) {
    // Update fading hexes across all 3 layers
    for (let L = 0; L < 3; L++) {
      for (const h of hexLayers[L]) {
        if (h.state === 1) {
          h.timer -= dt;
          if (h.timer <= 0) {
            h.state = 2;
            g.burst(h.x, h.y, L === 2 ? '#facc15' : L === 1 ? '#22d3ee' : '#ec4899', 4);
          }
        }
      }
    }

    const aliveBeans = beans.filter(b => b.alive);
    for (const b of aliveBeans) {
      b.diveCd = Math.max(0, b.diveCd - dt);
      b.diving = Math.max(0, b.diving - dt);
      b.bob += dt * 13;

      if (b.z > 0 || b.vz !== 0) {
        b.z += b.vz * dt;
        b.vz -= 780 * dt;
        if (b.z <= 0) { b.z = 0; b.vz = 0; }
      }

      let ax = 0, ay = 0;
      if (b.diving <= 0) {
        if (b.isPlayer) {
          ax = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
          ay = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
          if (!ax && !ay && pointerHold) {
            const dx = pointerHold.x - b.x, dy = pointerHold.y - b.y;
            if (Math.hypot(dx, dy) > 12) { ax = dx; ay = dy; }
          }
        } else {
          // Hex AI: find nearest solid tile on same layer
          let best = null, bestD = 9999;
          for (const h of hexLayers[b.layer]) {
            if (h.state === 0) {
              const d = dist(b.x, b.y, h.x, h.y);
              if (d < bestD) { bestD = d; best = h; }
            }
          }
          if (best) {
            ax = best.x - b.x; ay = best.y - b.y;
            if (bestD > 42 && b.z <= 0.1) triggerJump(b);
          }
        }
        const len = Math.hypot(ax, ay);
        if (len > 0) {
          const sp = b.isPlayer ? 185 : 155 * b.aiSpeed;
          b.vx = lerp(b.vx, (ax / len) * sp, dt * 8);
          b.vy = lerp(b.vy, (ay / len) * sp, dt * 8);
        } else {
          b.vx *= Math.pow(0.06, dt);
          b.vy *= Math.pow(0.06, dt);
        }
      }
      b.x = clamp(b.x + b.vx * dt, 150, 810);
      b.y = clamp(b.y + b.vy * dt, 90, 475);

      // Check hex support when grounded
      if (b.z <= 0.5) {
        const layerHexes = hexLayers[b.layer];
        let standing = null;
        for (const h of layerHexes) {
          if (h.state < 2 && dist(b.x, b.y, h.x, h.y) < h.r + 5) { standing = h; break; }
        }
        if (standing) {
          if (standing.state === 0) {
            standing.state = 1;
            standing.timer = 0.52;
            if (b.isPlayer) {
              updateScore(12);
              g.fx('tap');
            }
          }
        } else {
          // Fell through a hole!
          if (b.layer > 0) {
            b.layer--;
            b.z = 36;
            b.vz = -40;
            if (b.isPlayer) { g.fx('jump'); g.popup(b.x, b.y - 24, `LAYER ${b.layer + 1}!`, '#38bdf8'); }
          } else {
            b.alive = false;
            g.burst(b.x, b.y, '#ec4899', 18);
            if (b.isPlayer) {
              over = true;
              g.over('Dropped Into Slime!', `Survived ${roundTime.toFixed(1)}s on Hex-A-Gone · Score ${score}`);
              return;
            } else {
              updateScore(220);
              g.popup(b.x, b.y - 20, 'RIVAL OUT! +220', '#4ade80');
            }
          }
        }
      }
    }

    if (hexOnly) {
      if (roundTime >= 15) g.medal(0);
      if (roundTime >= 35) g.medal(1);
    }

    // Check Crown Victory!
    const remaining = beans.filter(b => b.alive);
    if (remaining.length === 1 && remaining[0].isPlayer) {
      over = true;
      updateScore(1500);
      g.medal(0); g.medal(1); g.medal(2);
      g.fx('clear');
      g.chord?.([60, 64, 67, 72, 76], 0.45, 'triangle', 0.28);
      g.flash?.('#facc15', 0.24);
      g.ring?.(480, 240, '#facc15', 160);
      g.burst(480, 220, '#facc15', 42);
      g.over('GOLDEN CROWN WINNER!', `Last bean standing on Hex-A-Gone! (${roundTime.toFixed(1)}s)`);
    }
  }

  function update(dt) {
    if (over) return;
    time += dt;
    if (phase === 'banner') {
      bannerTimer -= dt;
      if (bannerTimer <= 0) phase = 'play';
      return;
    }
    roundTime += dt;
    if (round === 1) updateRound1(dt);
    else if (round === 2) updateRound2(dt);
    else updateRound3(dt);
  }

  function drawJellyBean(b, sx, sy) {
    const hop = b.z * 0.9;
    c.save();
    c.translate(sx, sy);
    // Ground shadow
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.ellipse(0, 12, Math.max(6, 13 - b.z * 0.08), 5, 0, 0, TAU); c.fill();
    c.translate(0, -hop);
    // Dive speed wind streaks!
    if (b.diving > 0) {
      c.strokeStyle = 'rgba(255,255,255,0.75)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-26, -6); c.lineTo(-10, -6);
      c.moveTo(-30, 2); c.lineTo(-12, 2);
      c.moveTo(-24, 9); c.lineTo(-9, 9);
      c.stroke();
      c.rotate(0.55);
    }
    rr(c, -12, -16, 24, 28, 12, b.col, b.isPlayer ? '#ffffff' : '#0f172a', b.isPlayer ? 2.6 : 1.8);
    // Cute faceplate & eyes
    rr(c, -7, -10, 14, 10, 5, '#fef3c7');
    c.fillStyle = '#0f172a';
    c.beginPath(); c.ellipse(-3, -5, 1.8, 3, 0, 0, TAU); c.ellipse(3, -5, 1.8, 3, 0, 0, TAU); c.fill();
    if (b.isPlayer) {
      drawStar(c, 0, -26, 7, '#facc15', '#78350f');
    }
    c.restore();
  }

  function drawCrownGlow(x, y, s = 1) {
    c.save();
    c.translate(x, y + Math.sin(time * 4) * 4);
    c.scale(s, s);
    // Radiant golden rays
    c.save();
    c.rotate(time * 0.9);
    c.fillStyle = 'rgba(250,204,21,0.28)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 44, a, a + 0.25); c.closePath(); c.fill();
    }
    c.restore();
    c.fillStyle = '#facc15';
    c.strokeStyle = '#78350f';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-18, 10); c.lineTo(-22, -12); c.lineTo(-9, -2); c.lineTo(0, -16); c.lineTo(9, -2); c.lineTo(22, -12); c.lineTo(18, 10);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fef08a'; c.beginPath(); c.arc(0, -16, 3.5, 0, TAU); c.fill();
    c.restore();
  }

  function draw() {
    // Candy sky stadium backdrop
    const sky = c.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.55, '#a855f7');
    sky.addColorStop(1, '#f472b6');
    c.fillStyle = sky;
    c.fillRect(0, 0, 960, 540);

    // Floating background clouds
    c.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 210 + time * 18) % 1080) - 60;
      c.beginPath(); c.arc(cx, 88 + (i % 3) * 44, 28, 0, TAU); c.arc(cx + 26, 84 + (i % 3) * 44, 24, 0, TAU); c.fill();
    }

    // Festive fluttering candy stadium confetti!
    const confCols = ['#fef08a', '#f472b6', '#22d3ee', '#4ade80', '#ffffff', '#fb923c'];
    for (let i = 0; i < 28; i++) {
      const fx = ((i * 73 + Math.sin(time * 2 + i) * 32) % 960 + 960) % 960;
      const fy = ((i * 49 + time * (32 + (i % 4) * 14)) % 540);
      c.save();
      c.translate(fx, fy);
      c.rotate(time * 3 + i);
      c.fillStyle = confCols[i % confCols.length];
      c.globalAlpha = 0.65;
      c.fillRect(-5, -2.5, 10, 5);
      c.restore();
    }
    c.globalAlpha = 1;

    if (round === 1) {
      c.save();
      c.translate(-camX, 0);
      // Candy course deck
      rr(c, 20, 76, 2460, 398, 22, '#0ea5e9', '#ffffff', 5);
      rr(c, 36, 92, 2428, 366, 14, '#fde047');
      // Track chevrons
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let x = 180; x < 2340; x += 140) {
        c.beginPath(); c.moveTo(x, 220); c.lineTo(x + 34, 275); c.lineTo(x, 330); c.lineTo(x + 22, 330); c.lineTo(x + 56, 275); c.lineTo(x + 22, 220); c.fill();
      }
      // Checkered Finish Line
      for (let row = 0; row < 12; row++) {
        for (let col = 0; col < 2; col++) {
          c.fillStyle = (row + col) % 2 === 0 ? '#0f172a' : '#ffffff';
          c.fillRect(2360 + col * 24, 92 + row * 30.5, 24, 30.5);
        }
      }
      txt(c, 'FINISH!', 2436, 275, 20, '#ffffff', 'center', 900);

      // Smashable Doors
      for (const d of doors) {
        if (d.broken) {
          c.fillStyle = 'rgba(244,114,182,0.28)';
          c.fillRect(d.x, d.y, d.w, d.h);
        } else {
          rr(c, d.x, d.y, d.w, d.h, 5, '#ec4899', '#ffffff', 2.5);
          // Subtle candy seam hint on real doors
          c.fillStyle = d.real ? '#fef08a' : '#fbcfe8';
          c.fillRect(d.x + 7, d.y + d.h / 2 - 8, 10, 16);
        }
      }

      // Bumpers
      for (const bm of bumpers) {
        c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(bm.x, bm.y, bm.r, 0, TAU); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(bm.x, bm.y, bm.r * 0.45, 0, TAU); c.fill();
      }

      // Whirlygig Spinning Sweepers
      for (const sw of sweepers) {
        c.save();
        c.translate(sw.x, sw.y);
        c.rotate(sw.ang);
        rr(c, -sw.r, -10, sw.r * 2, 20, 10, '#f43f5e', '#ffffff', 2.5);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill();
        c.restore();
      }

      // Beans sorted by y
      for (const b of beans.slice().sort((a, z) => a.y - z.y)) {
        if (b.alive && !b.qualified) drawJellyBean(b, b.x, b.y);
      }
      c.restore();
    } else if (round === 2) {
      c.save();
      c.translate(0, -camY);
      // Mountain backdrop walls
      rr(c, 42, 160, 876, 1040, 20, 'rgba(15,23,42,0.32)', '#ffffff', 3);
      // Summit Finish Platform + glowing Crown marker!
      rr(c, 140, 236, 680, 26, 10, '#4ade80', '#ffffff', 3);
      drawCrownGlow(480, 178, 0.85);
      txt(c, 'SUMMIT FINISH — TOP 4 QUALIFY!', 480, 214, 17, '#fef08a', 'center', 900);
      // Start floor
      rr(c, 60, 1160, 840, 26, 10, '#38bdf8', '#ffffff', 2.5);

      // Seesaws
      for (const s of seesaws) {
        c.save();
        c.translate(s.x, s.y);
        c.rotate(s.tilt);
        rr(c, -s.w / 2, -10, s.w / 2, 20, 6, '#ec4899', '#ffffff', 2);
        rr(c, 0, -10, s.w / 2, 20, 6, '#facc15', '#ffffff', 2);
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
        c.restore();
      }

      // Moving Pushers
      for (const pu of pushers) {
        const ext = (Math.sin(time * 2.8 + pu.ph) * 0.5 + 0.5) * 140;
        const x0 = pu.dir > 0 ? 40 : 920 - ext;
        rr(c, x0, pu.y - 16, Math.max(20, ext), 32, 6, '#f97316', '#ffffff', 2);
      }

      // Beans
      for (const b of beans) if (b.alive && !b.qualified) drawJellyBean(b, b.x, b.y);

      // Rising Neon Pink Slime!
      const slimeGrad = c.createLinearGradient(0, slimeY, 0, slimeY + 260);
      slimeGrad.addColorStop(0, '#f472b6');
      slimeGrad.addColorStop(1, '#be185d');
      c.fillStyle = slimeGrad;
      c.fillRect(0, slimeY, 960, 420);
      c.fillStyle = '#fbcfe8';
      for (let x = 24; x < 960; x += 64) {
        c.beginPath(); c.arc(x, slimeY + Math.sin(time * 4 + x) * 5, 16, 0, TAU); c.fill();
      }
      c.restore();
    } else {
      // Round 3: Hex-A-Gone 3-Layer Arena + Floating Golden Crown trophy!
      drawCrownGlow(880, 112, 1.05);
      const pLayer = beans[0].layer;
      const layerCols = [
        { fill: '#ec4899', edge: '#fbcfe8', name: 'LAYER 1 (BOTTOM — MAGENTA)' },
        { fill: '#06b6d4', edge: '#a5f3fc', name: 'LAYER 2 (MIDDLE — CYAN)' },
        { fill: '#eab308', edge: '#fef08a', name: 'LAYER 3 (TOP — GOLD)' }
      ];
      // Show lower layer faintly for depth, then player's current layer crisp!
      for (let L = 0; L <= pLayer; L++) {
        const isCurrent = L === pLayer;
        c.save();
        c.globalAlpha = isCurrent ? 1 : 0.25;
        const scale = isCurrent ? 1 : 0.86;
        c.translate(480, 285);
        c.scale(scale, scale);
        c.translate(-480, -285);
        for (const h of hexLayers[L]) {
          if (h.state === 2) continue;
          c.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3 + Math.PI / 6;
            const px = h.x + Math.cos(a) * h.r, py = h.y + Math.sin(a) * h.r;
            if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.fillStyle = h.state === 1 ? '#ffffff' : layerCols[L].fill;
          c.fill();
          c.strokeStyle = layerCols[L].edge;
          c.lineWidth = 2;
          c.stroke();
        }
        c.restore();
      }
      // Draw beans on current layer (and faint silhouettes on other layers)
      for (const b of beans) {
        if (!b.alive) continue;
        c.save();
        if (b.layer !== pLayer) c.globalAlpha = 0.3;
        drawJellyBean(b, b.x, b.y);
        c.restore();
      }
      txt(c, layerCols[pLayer].name, 480, 504, 14, layerCols[pLayer].edge, 'center', 900);
    }

    // Top HUD
    hud.panel(12, 8, 936, 48, 12, 'rgba(15,23,42,0.9)', 'rgba(255,255,255,0.2)');
    const rName = round === 1 ? 'RD 1: DOOR DASH' : round === 2 ? 'RD 2: SLIME CLIMB' : 'FINAL: HEX-A-GONE';
    txt(c, rName, 118, 32, 15, '#facc15', 'center', 900);
    const aliveCnt = beans.filter(b => b.alive).length;
    txt(c, round < 3 ? `QUALIFIED: ${qualifiedList.length}/${qualifyGoal}` : `BEANS ALIVE: ${aliveCnt}`, 332, 32, 15, '#4ade80', 'center', 800);
    txt(c, `TIME: ${roundTime.toFixed(1)}s`, 530, 32, 15, '#38bdf8', 'center', 800);
    txt(c, `SCORE: ${score}`, 700, 32, 15, '#f8fafc', 'center', 900);
    hud.button(794, 15, 70, 34, 'JUMP', false, '#4ade80');
    hud.button(870, 15, 70, 34, 'DIVE', false, '#facc15');

    // Round Banner
    if (phase === 'banner') {
      hud.banner(bannerTitle, bannerSub, 1, '#facc15');
    }
  }

  function pointer(type, x, y, button) {
    if (over) return;
    if (type === 'up') { pointerHold = null; return; }
    if (type === 'down') {
      if (inRect(x, y, 794, 15, 70, 34)) { triggerJump(beans[0]); return; }
      if (inRect(x, y, 870, 15, 70, 34)) { triggerDive(beans[0], 1, 0); return; }
      if (button === 2) { triggerDive(beans[0], 1, 0); return; }
      pointerHold = { x, y };
      if (round === 2 && y < 280) triggerJump(beans[0]);
    } else if (type === 'move' && pointerHold) {
      pointerHold = { x, y };
    }
  }

  function key(code) {
    if (over || phase !== 'play') return;
    const p = beans[0];
    if (code === 'Space' || (round === 2 && (code === 'ArrowUp' || code === 'KeyW'))) triggerJump(p);
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyE') {
      const dx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0) || 1;
      const dy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
      triggerDive(p, dx, dy);
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'fall',
  title: 'Tumble Royale',
  cat: 'Action',
  counterpart: 'Fall Guys',
  create: createFall,
  description: 'Race 15 candy-colored jelly beans through Door Dash & Whirlygig, climb tilting Seesaws above rising Slime, and outlast rivals across 3 vanishing Hex-A-Gone layers for the Golden Crown!',
  guide: 'WASD / Arrows / Hold|Move,Space|Jump,Shift / X / Right-Click|Dive-Grab burst',
  modes: ['3-Round Crown Show', 'Hex-A-Gone Survival'],
  modeDetails: [
    'Survive 3 knockout party rounds (16 → 8 → 4 → 1) and grab the Golden Crown!',
    'Drop straight into an intense 8-bean 3-layer Hex-A-Gone survival showdown!'
  ],
  mastery: [
    'In Hex-A-Gone, hop slowly tile-to-tile to conserve floor space and save Dive-Grab [X] to leap wide gaps!',
    'Qualify past Round 1 (or survive 15s in Hex-A-Gone).',
    'Reach the Round 3 Final (or survive 35s in Hex-A-Gone).',
    'Win the Golden Crown!'
  ],
  playTips: 'In Door Dash, watch for the subtle bright seam on real doors or follow rivals who break through first. On Seesaw Climb, jump quickly off steeply tilted platforms before you slide off into the rising pink slime!',
  aliases: 'fall guys tumble royale bean obstacle party hex a gone door dash seesaw slime crown battle royale',
  soundBank: 8,
  controller: ['Space', 'KeyX', 'ShiftLeft'],
  cover(h) {
    h.sky('#0284c7', '#a855f7', '#f472b6');
    h.glow(300, 120, 175, '#fef08acc');
    // Floating Hex-A-Gone tiles below
    const hexPts = [[175, 250, '#ec4899'], [255, 232, '#22d3ee'], [345, 232, '#facc15'], [425, 250, '#ec4899'], [300, 265, '#facc15']];
    for (const [hx, hy, col] of hexPts) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        pts.push(hx + Math.cos(a) * 40, hy + Math.sin(a) * 20);
      }
      h.path(pts, col);
    }
    // Floating Golden Crown center-top
    h.place(300, 90 + h.float * 5, 1.15, h.tilt * 0.08, () => {
      h.glow(0, 0, 56, '#facc15cc');
      h.path([-38, 18, -46, -24, -18, -4, 0, -34, 18, -4, 46, -24, 38, 18], '#facc15');
      h.rect(-38, 14, 76, 10, '#ca8a04');
      h.dot(0, -34, 6, '#fef08a');
    });
    // Joyful diving pink & cyan jelly beans
    h.place(185, 185 - h.float * 4, 1.25, 0.25, () => {
      h.rr(h.c, -22, -28, 44, 52, 22, '#f43f5e', '#ffffff', 3);
      h.rr(h.c, -12, -16, 24, 16, 8, '#fef3c7');
      h.dot(-5, -8, 3, '#0f172a'); h.dot(5, -8, 3, '#0f172a');
    });
    h.place(415, 182 + h.float * 4, 1.25, -0.25, () => {
      h.rr(h.c, -22, -28, 44, 52, 22, '#22d3ee', '#ffffff', 3);
      h.rr(h.c, -12, -16, 24, 16, 8, '#fef3c7');
      h.dot(-5, -8, 3, '#0f172a'); h.dot(5, -8, 3, '#0f172a');
    });
    h.sparkle(120, 90, 10, '#fef08a');
    h.sparkle(485, 105, 12, '#ffffff');
  }
});

// ============================================================================
// 8. QUIZ SHOW (trivia) — Counterpart: Who Wants to Be a Millionaire
// ============================================================================
const TRIVIA_BANK = [
  // --- TIER 1: EASY (30 verified questions) ---
  { t: 1, cat: 'Space', q: 'Which planet is known as the Red Planet?', a: ['Mars', 'Venus', 'Jupiter', 'Saturn'], ok: 0 },
  { t: 1, cat: 'Geography', q: 'What is the capital city of France?', a: ['Lyon', 'Paris', 'Madrid', 'Brussels'], ok: 1 },
  { t: 1, cat: 'Science', q: 'What gas do plants primarily absorb from the air for photosynthesis?', a: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], ok: 2 },
  { t: 1, cat: 'Sports', q: 'How many players from one soccer team are on the field at kickoff?', a: ['9', '10', '11', '12'], ok: 2 },
  { t: 1, cat: 'Geography', q: 'Which is the largest ocean on Earth?', a: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], ok: 3 },
  { t: 1, cat: 'Science', q: 'At standard pressure, at what temperature does water freeze in Celsius?', a: ['0°C', '10°C', '32°C', '-10°C'], ok: 0 },
  { t: 1, cat: 'History', q: 'Who was the first President of the United States?', a: ['Thomas Jefferson', 'George Washington', 'Abraham Lincoln', 'John Adams'], ok: 1 },
  { t: 1, cat: 'Pop Culture', q: 'Which plumber is Nintendo’s iconic red-capped mascot?', a: ['Luigi', 'Wario', 'Mario', 'Sonic'], ok: 2 },
  { t: 1, cat: 'Science', q: 'How many legs does a spider have?', a: ['6', '8', '10', '12'], ok: 1 },
  { t: 1, cat: 'Geography', q: 'On which continent is the Sahara Desert located?', a: ['Asia', 'Australia', 'South America', 'Africa'], ok: 3 },
  { t: 1, cat: 'Tech', q: 'What does "WWW" stand for in a website address?', a: ['World Wide Web', 'Web Wire Window', 'Wide World Wireless', 'World Web Works'], ok: 0 },
  { t: 1, cat: 'Space', q: 'What is the name of the star at the center of our solar system?', a: ['Polaris', 'Sirius', 'The Sun', 'Alpha Centauri'], ok: 2 },
  { t: 1, cat: 'Science', q: 'Which organ pumps blood throughout the human body?', a: ['Lungs', 'Brain', 'Liver', 'Heart'], ok: 3 },
  { t: 1, cat: 'Geography', q: 'Which country is famous for the Great Wall?', a: ['Japan', 'China', 'India', 'Mongolia'], ok: 1 },
  { t: 1, cat: 'Sports', q: 'In basketball, how many points is a standard free throw worth?', a: ['1', '2', '3', '4'], ok: 0 },
  { t: 1, cat: 'Pop Culture', q: 'In "The Lion King", what is the name of Mufasa’s son?', a: ['Scar', 'Timon', 'Simba', 'Rafiki'], ok: 2 },
  { t: 1, cat: 'Science', q: 'Which force keeps planets in orbit around the Sun?', a: ['Friction', 'Magnetism', 'Gravity', 'Static'], ok: 2 },
  { t: 1, cat: 'Geography', q: 'Which country is both a country and a continent?', a: ['Brazil', 'Australia', 'Canada', 'Greenland'], ok: 1 },
  { t: 1, cat: 'History', q: 'Ancient pyramids at Giza were built in which country?', a: ['Greece', 'Peru', 'Mexico', 'Egypt'], ok: 3 },
  { t: 1, cat: 'Science', q: 'What is the chemical symbol for Water?', a: ['CO2', 'H2O', 'O2', 'NaCl'], ok: 1 },
  { t: 1, cat: 'Tech', q: 'Which company makes the iPhone?', a: ['Apple', 'Microsoft', 'Sony', 'Intel'], ok: 0 },
  { t: 1, cat: 'Sports', q: 'In baseball, how many strikes make an out?', a: ['2', '3', '4', '5'], ok: 1 },
  { t: 1, cat: 'Geography', q: 'What is the capital city of Japan?', a: ['Kyoto', 'Osaka', 'Tokyo', 'Seoul'], ok: 2 },
  { t: 1, cat: 'Science', q: 'Which animal is the largest mammal on Earth?', a: ['African Elephant', 'Blue Whale', 'Giraffe', 'Orca'], ok: 1 },
  { t: 1, cat: 'Pop Culture', q: 'How many strings does a standard acoustic guitar have?', a: ['4', '5', '6', '8'], ok: 2 },
  { t: 1, cat: 'Space', q: 'Which planet is famous for its prominent icy ring system?', a: ['Mercury', 'Venus', 'Mars', 'Saturn'], ok: 3 },
  { t: 1, cat: 'Science', q: 'What is the hardest naturally occurring mineral on the Mohs scale?', a: ['Diamond', 'Quartz', 'Ruby', 'Granite'], ok: 0 },
  { t: 1, cat: 'History', q: 'In what year did Christopher Columbus first reach the Americas?', a: ['1492', '1607', '1776', '1519'], ok: 0 },
  { t: 1, cat: 'Geography', q: 'Which U.S. state is known as the Sunshine State?', a: ['Texas', 'California', 'Florida', 'Hawaii'], ok: 2 },
  { t: 1, cat: 'Tech', q: 'How many bits are in a single byte?', a: ['4', '8', '16', '32'], ok: 1 },

  // --- TIER 2: MEDIUM (30 verified questions) ---
  { t: 2, cat: 'Science', q: 'What is the chemical symbol for Gold on the periodic table?', a: ['Ag', 'Gd', 'Au', 'Go'], ok: 2 },
  { t: 2, cat: 'History', q: 'In which year did Apollo 11 first land humans on the Moon?', a: ['1965', '1969', '1971', '1973'], ok: 1 },
  { t: 2, cat: 'Geography', q: 'Which river flows through Cairo, Egypt?', a: ['Amazon', 'Danube', 'Nile', 'Tigris'], ok: 2 },
  { t: 2, cat: 'Space', q: 'Which planet is the largest in our solar system?', a: ['Saturn', 'Neptune', 'Uranus', 'Jupiter'], ok: 3 },
  { t: 2, cat: 'Tech', q: 'What does "CPU" stand for in computing?', a: ['Central Processing Unit', 'Core Power Utility', 'Computer Program Unit', 'Central Peripheral User'], ok: 0 },
  { t: 2, cat: 'Science', q: 'Approximately how many bones are in the adult human body?', a: ['156', '206', '256', '306'], ok: 1 },
  { t: 2, cat: 'Geography', q: 'Mount Everest lies on the border of Nepal and which country?', a: ['India', 'Bhutan', 'China', 'Pakistan'], ok: 2 },
  { t: 2, cat: 'History', q: 'Who painted the "Mona Lisa"?', a: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Donatello'], ok: 2 },
  { t: 2, cat: 'Sports', q: 'Which city hosted the 2024 Summer Olympic Games?', a: ['Tokyo', 'Paris', 'London', 'Los Angeles'], ok: 1 },
  { t: 2, cat: 'Science', q: 'Which gas makes up roughly 78% of Earth’s atmosphere?', a: ['Oxygen', 'Argon', 'Carbon Dioxide', 'Nitrogen'], ok: 3 },
  { t: 2, cat: 'Pop Culture', q: 'Who wrote the novel "1984"?', a: ['George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'H.G. Wells'], ok: 0 },
  { t: 2, cat: 'Geography', q: 'What is the capital city of Canada?', a: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], ok: 2 },
  { t: 2, cat: 'Tech', q: 'Which programming language was created by Guido van Rossum in 1991?', a: ['Java', 'Python', 'Ruby', 'C++'], ok: 1 },
  { t: 2, cat: 'Space', q: 'What is the closest planet to the Sun?', a: ['Mercury', 'Venus', 'Mars', 'Earth'], ok: 0 },
  { t: 2, cat: 'Science', q: 'Which part of a plant cell contains chlorophyll?', a: ['Nucleus', 'Mitochondria', 'Chloroplast', 'Ribosome'], ok: 2 },
  { t: 2, cat: 'History', q: 'The Berlin Wall fell in what year?', a: ['1985', '1989', '1991', '1993'], ok: 1 },
  { t: 2, cat: 'Sports', q: 'In tennis, what term is used for a score of zero?', a: ['Nil', 'Blank', 'Love', 'Duck'], ok: 2 },
  { t: 2, cat: 'Geography', q: 'Which mountain range runs along the western coast of South America?', a: ['Rockies', 'Alps', 'Himalayas', 'Andes'], ok: 3 },
  { t: 2, cat: 'Pop Culture', q: 'In chess, which piece can only move diagonally?', a: ['Rook', 'Bishop', 'Knight', 'Queen'], ok: 1 },
  { t: 2, cat: 'Science', q: 'What is the speed of light in a vacuum, approximately?', a: ['300,000 km/s', '30,000 km/s', '3,000 km/s', '3,000,000 km/s'], ok: 0 },
  { t: 2, cat: 'History', q: 'Who invented the movable-type printing press in Europe around 1440?', a: ['Galileo Galilei', 'Johannes Gutenberg', 'Isaac Newton', 'Martin Luther'], ok: 1 },
  { t: 2, cat: 'Geography', q: 'Which country has the largest land area in the world?', a: ['Canada', 'China', 'United States', 'Russia'], ok: 3 },
  { t: 2, cat: 'Tech', q: 'What does "HTTP" stand for?', a: ['HyperText Transfer Protocol', 'High Transmission Text Path', 'Hyper Terminal Transfer Port', 'Host Text Transport Program'], ok: 0 },
  { t: 2, cat: 'Space', q: 'How many moons does Mars have?', a: ['0', '1', '2', '4'], ok: 2 },
  { t: 2, cat: 'Science', q: 'Which vitamin is primarily produced when human skin is exposed to sunlight?', a: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'], ok: 3 },
  { t: 2, cat: 'Sports', q: 'How many holes are in a standard full round of golf?', a: ['9', '12', '18', '24'], ok: 2 },
  { t: 2, cat: 'Pop Culture', q: 'Which composer wrote the "Moonlight Sonata" and Symphony No. 9?', a: ['Mozart', 'Beethoven', 'Bach', 'Chopin'], ok: 1 },
  { t: 2, cat: 'Geography', q: 'Which European city is divided by the Bosphorus Strait across two continents?', a: ['Athens', 'Istanbul', 'Lisbon', 'Venice'], ok: 1 },
  { t: 2, cat: 'Science', q: 'What element has the atomic number 1?', a: ['Hydrogen', 'Helium', 'Lithium', 'Carbon'], ok: 0 },
  { t: 2, cat: 'History', q: 'Which ancient civilization built Machu Picchu?', a: ['Maya', 'Aztec', 'Inca', 'Olmec'], ok: 2 },

  // --- TIER 3: HARD (30 verified questions) ---
  { t: 3, cat: 'Science', q: 'What is the only metal that is liquid at standard room temperature (20°C)?', a: ['Gallium', 'Mercury', 'Cesium', 'Lead'], ok: 1 },
  { t: 3, cat: 'Space', q: 'Which moon of Saturn has a dense nitrogen atmosphere and methane lakes?', a: ['Europa', 'Ganymede', 'Titan', 'Triton'], ok: 2 },
  { t: 3, cat: 'History', q: 'In what year was the Magna Carta signed at Runnymede?', a: ['1066', '1215', '1348', '1415'], ok: 1 },
  { t: 3, cat: 'Geography', q: 'What is the capital city of Australia?', a: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], ok: 2 },
  { t: 3, cat: 'Tech', q: 'Who is widely credited as the first computer programmer for her notes on Babbage’s Analytical Engine?', a: ['Grace Hopper', 'Ada Lovelace', 'Margaret Hamilton', 'Hedy Lamarr'], ok: 1 },
  { t: 3, cat: 'Science', q: 'What is the SI unit of electrical resistance?', a: ['Volt', 'Ampere', 'Watt', 'Ohm'], ok: 3 },
  { t: 3, cat: 'Geography', q: 'Which landlocked country is completely surrounded by South Africa?', a: ['Lesotho', 'Eswatini', 'Botswana', 'Namibia'], ok: 0 },
  { t: 3, cat: 'Space', q: 'Which planet rotates on its side with an axial tilt of about 98 degrees?', a: ['Neptune', 'Venus', 'Uranus', 'Mercury'], ok: 2 },
  { t: 3, cat: 'History', q: 'Who was the first woman to win a Nobel Prize?', a: ['Rosalind Franklin', 'Marie Curie', 'Dorothy Hodgkin', 'Lise Meitner'], ok: 1 },
  { t: 3, cat: 'Science', q: 'Which blood type is known as the universal red-cell donor?', a: ['AB Positive', 'A Negative', 'O Positive', 'O Negative'], ok: 3 },
  { t: 3, cat: 'Pop Culture', q: 'Which 1972 Atari arcade game sparked the commercial video game industry?', a: ['Space Invaders', 'Pong', 'Breakout', 'Asteroids'], ok: 1 },
  { t: 3, cat: 'Geography', q: 'What is the deepest known point in Earth’s oceans?', a: ['Puerto Rico Trench', 'Java Trench', 'Challenger Deep', 'Tonga Trench'], ok: 2 },
  { t: 3, cat: 'Tech', q: 'In binary, what decimal number does 101101 represent?', a: ['43', '45', '47', '53'], ok: 1 },
  { t: 3, cat: 'Science', q: 'What is the chemical symbol for Tungsten?', a: ['Tu', 'Tg', 'W', 'Sn'], ok: 2 },
  { t: 3, cat: 'History', q: 'Which empire was ruled by Suleiman the Magnificent in the 16th century?', a: ['Roman Empire', 'Ottoman Empire', 'Persian Empire', 'Byzantine Empire'], ok: 1 },
  { t: 3, cat: 'Space', q: 'What is the nearest major spiral galaxy to the Milky Way?', a: ['Andromeda', 'Whirlpool', 'Sombrero', 'Triangulum'], ok: 0 },
  { t: 3, cat: 'Sports', q: 'Which country won the very first FIFA World Cup in 1930?', a: ['Brazil', 'Argentina', 'Italy', 'Uruguay'], ok: 3 },
  { t: 3, cat: 'Science', q: 'What phenomenon bends light as it passes from air into water?', a: ['Diffraction', 'Refraction', 'Polarization', 'Dispersion'], ok: 1 },
  { t: 3, cat: 'Geography', q: 'Which strait separates Europe (Spain) from Africa (Morocco)?', a: ['Strait of Hormuz', 'Strait of Malacca', 'Strait of Gibraltar', 'Bering Strait'], ok: 2 },
  { t: 3, cat: 'Tech', q: 'Which mathematician proposed the famous "Turing Test" in 1950?', a: ['John von Neumann', 'Claude Shannon', 'Alan Turing', 'Alonzo Church'], ok: 2 },
  { t: 3, cat: 'History', q: 'Which treaty formally ended World War I between Germany and the Allied Powers in 1919?', a: ['Treaty of Paris', 'Treaty of Versailles', 'Treaty of Vienna', 'Treaty of Utrecht'], ok: 1 },
  { t: 3, cat: 'Science', q: 'How many pairs of chromosomes are normally found in a human body cell?', a: ['21', '22', '23', '24'], ok: 2 },
  { t: 3, cat: 'Space', q: 'Which spacecraft became the first human-made object to enter interstellar space in 2012?', a: ['Voyager 1', 'Pioneer 10', 'New Horizons', 'Cassini'], ok: 0 },
  { t: 3, cat: 'Geography', q: 'Lake Baikal, the world’s deepest freshwater lake, is located in which country?', a: ['Mongolia', 'Kazakhstan', 'Russia', 'Canada'], ok: 2 },
  { t: 3, cat: 'Pop Culture', q: 'In literature, who wrote "Frankenstein" at age 18?', a: ['Jane Austen', 'Emily Brontë', 'Mary Shelley', 'Charlotte Brontë'], ok: 2 },
  { t: 3, cat: 'Science', q: 'Which subatomic particle carries a negative electric charge?', a: ['Proton', 'Neutron', 'Electron', 'Positron'], ok: 2 },
  { t: 3, cat: 'History', q: 'The Rosetta Stone helped scholars decipher which ancient script?', a: ['Cuneiform', 'Linear B', 'Egyptian Hieroglyphs', 'Sanskrit'], ok: 2 },
  { t: 3, cat: 'Tech', q: 'What is the time complexity of binary search on a sorted array of N elements?', a: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], ok: 1 },
  { t: 3, cat: 'Sports', q: 'In bowling, what is the maximum possible score in a single standard game?', a: ['250', '270', '300', '330'], ok: 2 },
  { t: 3, cat: 'Science', q: 'What is the study of fungi called?', a: ['Botany', 'Mycology', 'Entomology', 'Virology'], ok: 1 }
];

function createTrivia(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const blitz = g.mode === 1;

  const LADDER = [
    100, 200, 300, 500, 1000,
    2000, 4000, 8000, 16000, 32000,
    64000, 125000, 250000, 500000, 1000000
  ];

  // Shuffle per-tier pools so every run is fresh and never repeats!
  const pools = {
    1: shuffle(TRIVIA_BANK.filter(q => q.t === 1)),
    2: shuffle(TRIVIA_BANK.filter(q => q.t === 2)),
    3: shuffle(TRIVIA_BANK.filter(q => q.t === 3))
  };
  const blitzPool = shuffle(TRIVIA_BANK);
  let blitzIdx = 0;

  let tier = 0; // 0..14
  let current = null;
  let hiddenOpts = new Set();
  let lifelines = { fifty: true, audience: true, swap: true };
  let audiencePoll = null; // [p0,p1,p2,p3]
  let pollAnim = 0;
  let phase = 'ask'; // 'ask' | 'lock' | 'reveal'
  let picked = -1;
  let phaseTimer = 0;

  let blitzClock = 60;
  let correctCount = 0;
  let streak = 0;
  let score = 0;
  let time = 0;
  let over = false;

  const CHOICE_RECTS = [
    { x: 46, y: 318, w: 316, h: 66 },
    { x: 378, y: 318, w: 316, h: 66 },
    { x: 46, y: 400, w: 316, h: 66 },
    { x: 378, y: 400, w: 316, h: 66 }
  ];
  const LIFE_RECTS = [
    { id: 'fifty', label: '50:50 [F]', x: 46, y: 74, w: 126, h: 42 },
    { id: 'audience', label: 'AUDIENCE [G]', x: 184, y: 74, w: 146, h: 42 },
    { id: 'swap', label: 'SWAP [H]', x: 342, y: 74, w: 126, h: 42 }
  ];
  const WALK_BTN = { x: 526, y: 74, w: 168, h: 42 };

  function nextQuestion() {
    hiddenOpts = new Set();
    audiencePoll = null;
    pollAnim = 0;
    picked = -1;
    phase = 'ask';
    if (blitz) {
      current = blitzPool[blitzIdx % blitzPool.length];
      blitzIdx++;
    } else {
      const diff = tier < 5 ? 1 : tier < 10 ? 2 : 3;
      current = pools[diff].pop() || pick(TRIVIA_BANK);
    }
  }
  nextQuestion();

  function safePrize() {
    if (tier >= 10) return 32000;
    if (tier >= 5) return 1000;
    return 0;
  }

  function currentBanked() {
    return tier > 0 ? LADDER[tier - 1] : 0;
  }

  function updateScore(val) {
    score = Math.max(score, Math.round(val));
    g.score(score);
    if (!blitz) {
      if (tier >= 5) g.medal(0);
      if (tier >= 10) g.medal(1);
      if (tier >= 15) g.medal(2);
    } else {
      if (correctCount >= 6) g.medal(0);
      if (correctCount >= 14) g.medal(1);
      if (correctCount >= 22) g.medal(2);
    }
  }

  function selectAnswer(idx) {
    if (over || phase !== 'ask' || hiddenOpts.has(idx)) return;
    picked = idx;
    if (blitz) {
      resolveAnswer();
    } else {
      phase = 'lock';
      phaseTimer = 0.72;
      g.fx('click');
      // Suspenseful escalating game-show tension chord!
      const base = 44 + Math.min(12, tier);
      g.chord?.([base, base + 3, base + 6, base + 10], 0.68, 'triangle', 0.24);
      g.ring?.(CHOICE_RECTS[idx].x + 158, CHOICE_RECTS[idx].y + 33, '#facc15', 85);
    }
  }

  function resolveAnswer() {
    const right = picked === current.ok;
    if (right) {
      correctCount++;
      streak++;
      g.fx('score');
      const root = 60 + Math.min(12, tier);
      g.chord?.([root, root + 4, root + 7, root + 12], 0.34, 'triangle', 0.24);
      g.flash?.('#4ade80', 0.14);
      g.ring?.(CHOICE_RECTS[picked].x + 158, CHOICE_RECTS[picked].y + 33, '#4ade80', 110);
      g.burst(CHOICE_RECTS[picked].x + 158, CHOICE_RECTS[picked].y + 33, '#4ade80', 24);
      if (blitz) {
        const pts = 250 * Math.min(5, streak);
        updateScore(score + pts);
        if (streak % 3 === 0) {
          blitzClock = Math.min(75, blitzClock + 3);
          g.popup(370, 260, `STREAK ×${streak}! +3s`, '#4ade80');
        } else {
          g.popup(370, 260, `+${pts}`, '#facc15');
        }
        nextQuestion();
      } else {
        tier++;
        updateScore(LADDER[tier - 1]);
        phase = 'reveal';
        phaseTimer = 1.05;
        if (tier >= 15) {
          g.chord?.([60, 64, 67, 72, 76, 79], 0.55, 'triangle', 0.28);
          g.flash?.('#facc15', 0.28);
          g.burst(480, 220, '#facc15', 50);
          g.fx('clear');
        }
      }
    } else {
      streak = 0;
      g.fx('boom');
      g.chord?.([48, 51, 54], 0.48, 'sawtooth', 0.2);
      g.flash?.('#ef4444', 0.18);
      g.shake(5);
      if (blitz) {
        blitzClock = Math.max(0, blitzClock - 3);
        g.popup(370, 260, `WRONG! Answer: ${['A', 'B', 'C', 'D'][current.ok]} (-3s)`, '#ef4444');
        nextQuestion();
      } else {
        phase = 'reveal';
        phaseTimer = 1.45;
      }
    }
  }

  function useLifeline(id) {
    if (over || phase !== 'ask' || !lifelines[id]) return;
    lifelines[id] = false;
    g.fx('clear');
    g.chord?.([62, 67, 74], 0.28, 'sine', 0.2);
    if (id === 'fifty') {
      const wrongs = shuffle([0, 1, 2, 3].filter(i => i !== current.ok)).slice(0, 2);
      wrongs.forEach(i => {
        hiddenOpts.add(i);
        const r = CHOICE_RECTS[i];
        g.ring?.(r.x + r.w / 2, r.y + r.h / 2, '#38bdf8', 75);
        g.burst(r.x + r.w / 2, r.y + r.h / 2, '#38bdf8', 14);
      });
      g.popup(370, 285, '50:50 — 2 WRONG REMOVED!', '#38bdf8');
    } else if (id === 'audience') {
      const conf = current.t === 1 ? rand(62, 82) : current.t === 2 ? rand(46, 68) : rand(36, 56);
      const poll = [0, 0, 0, 0];
      poll[current.ok] = Math.round(conf);
      let rem = 100 - poll[current.ok];
      const others = [0, 1, 2, 3].filter(i => i !== current.ok && !hiddenOpts.has(i));
      others.forEach((oi, k) => {
        const share = k === others.length - 1 ? rem : rint(0, rem);
        poll[oi] = share;
        rem -= share;
      });
      audiencePoll = poll;
      pollAnim = 0;
      g.popup(370, 150, 'AUDIENCE VOTED!', '#facc15');
    } else if (id === 'swap') {
      g.flash?.('#4ade80', 0.16);
      nextQuestion();
      g.popup(370, 285, 'QUESTION SWAPPED!', '#4ade80');
    }
  }

  function walkAway() {
    if (over || blitz || phase !== 'ask' || tier === 0) return;
    over = true;
    const won = currentBanked();
    updateScore(won);
    g.fx('clear');
    g.chord?.([60, 64, 67, 72], 0.35, 'triangle', 0.24);
    g.over('Walked Away Smart!', `Locked in $${won.toLocaleString()} after ${tier} questions!`);
  }

  function update(dt) {
    if (over) return;
    time += dt;
    if (audiencePoll) pollAnim = Math.min(1, pollAnim + dt * 2.2);
    if (blitz) {
      blitzClock -= dt;
      if (blitzClock <= 0) {
        over = true;
        g.over('60s Lightning Complete!', `${correctCount} correct answers · Score ${score.toLocaleString()}`);
      }
      return;
    }
    if (phase === 'lock') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) resolveAnswer();
    } else if (phase === 'reveal') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        if (picked === current.ok) {
          if (tier >= 15) {
            over = true;
            g.over('$1,000,000 GRAND PRIZE!', 'YOU ARE A QUIZ SHOW MILLIONAIRE!!');
          } else {
            nextQuestion();
          }
        } else {
          over = true;
          const kept = safePrize();
          g.over('Wrong Answer!', `Correct was ${['A', 'B', 'C', 'D'][current.ok]}: ${current.a[current.ok]} · Kept $${kept.toLocaleString()}`);
        }
      }
    }
  }

  function draw() {
    // Deep sapphire TV studio backdrop (warms dramatically on Final Answer lock-in!)
    const bg = c.createRadialGradient(380, 240, 20, 380, 270, 620);
    bg.addColorStop(0, phase === 'lock' ? '#78350f' : '#1e3a8a');
    bg.addColorStop(0.55, '#0f172a');
    bg.addColorStop(1, '#020617');
    c.fillStyle = bg;
    c.fillRect(0, 0, 960, 540);

    // Sweeping TV Spotlight Beams
    for (let i = 0; i < 4; i++) {
      const ang = Math.sin(time * (0.7 + i * 0.25) + i * 1.6) * 0.35;
      c.save();
      c.translate(140 + i * 220, 0);
      c.rotate(ang);
      const beam = c.createLinearGradient(0, 0, 0, 480);
      beam.addColorStop(0, phase === 'lock' ? 'rgba(250,204,21,0.32)' : i % 2 ? 'rgba(56,189,248,0.22)' : 'rgba(250,204,21,0.18)');
      beam.addColorStop(1, 'rgba(56,189,248,0)');
      c.fillStyle = beam;
      c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.lineTo(110, 480); c.lineTo(-110, 480); c.closePath(); c.fill();
      c.restore();
    }

    // Glowing Studio Stage Floor Ring
    c.strokeStyle = phase === 'lock' ? 'rgba(250,204,21,0.45)' : 'rgba(56,189,248,0.25)';
    c.lineWidth = 3;
    c.beginPath(); c.ellipse(370, 260, 270, 82, 0, 0, TAU); c.stroke();

    // Top HUD
    hud.panel(12, 8, 936, 50, 12, 'rgba(10,16,32,0.92)', '#38bdf8');
    if (blitz) {
      txt(c, `LIGHTNING BLITZ: ${Math.ceil(blitzClock)}s`, 150, 33, 18, blitzClock < 12 ? '#ef4444' : '#facc15', 'center', 900);
      txt(c, `CORRECT: ${correctCount}`, 370, 33, 16, '#4ade80', 'center', 800);
      txt(c, `STREAK: ×${Math.max(1, streak)}`, 540, 33, 16, '#fb923c', 'center', 800);
      txt(c, `SCORE: ${score.toLocaleString()}`, 800, 33, 18, '#38bdf8', 'center', 900);
    } else {
      txt(c, `QUESTION ${tier + 1} / 15`, 112, 33, 17, '#38bdf8', 'center', 900);
      txt(c, `PLAYING FOR: $${LADDER[tier].toLocaleString()}`, 356, 33, 19, '#facc15', 'center', 900);
      txt(c, `SAFE HAVEN: $${safePrize().toLocaleString()}`, 620, 33, 15, '#4ade80', 'center', 800);
      txt(c, `BANKED: $${currentBanked().toLocaleString()}`, 845, 33, 15, '#e2e8f0', 'center', 800);
    }

    // Lifelines + Walk Away
    for (const lf of LIFE_RECTS) {
      const avail = lifelines[lf.id];
      rr(c, lf.x, lf.y, lf.w, lf.h, 21, avail ? '#1e3a8a' : '#0f172a', avail ? '#38bdf8' : '#334155', 2);
      txt(c, lf.label, lf.x + lf.w / 2, lf.y + 21, 12.5, avail ? '#f8fafc' : '#475569', 'center', 900);
      if (!avail) {
        c.strokeStyle = '#ef4444'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(lf.x + 14, lf.y + 8); c.lineTo(lf.x + lf.w - 14, lf.y + lf.h - 8); c.stroke();
      }
    }
    if (!blitz) {
      const canWalk = tier > 0 && phase === 'ask';
      rr(c, WALK_BTN.x, WALK_BTN.y, WALK_BTN.w, WALK_BTN.h, 21, canWalk ? '#854d0e' : '#0f172a', canWalk ? '#facc15' : '#334155', 2);
      txt(c, canWalk ? `WALK ($${currentBanked().toLocaleString()})` : 'WALK AWAY [W]', WALK_BTN.x + WALK_BTN.w / 2, WALK_BTN.y + 21, 12, canWalk ? '#fef08a' : '#475569', 'center', 900);
    }

    // Animated Audience Poll Bar Chart (grows smoothly upward!)
    if (audiencePoll) {
      hud.panel(482, 120, 212, 72, 10, 'rgba(15,23,42,0.96)', '#facc15');
      txt(c, 'AUDIENCE POLL', 588, 133, 10.5, '#facc15', 'center', 900);
      const L = ['A', 'B', 'C', 'D'];
      const ease = 1 - Math.pow(1 - pollAnim, 3);
      for (let i = 0; i < 4; i++) {
        const bx = 502 + i * 48, pct = Math.round(audiencePoll[i] * ease);
        const bh = Math.round((pct / 100) * 32);
        rr(c, bx, 176 - bh, 26, Math.max(2, bh), 3, i === current.ok ? '#38bdf8' : '#60a5fa');
        txt(c, `${L[i]}:${pct}%`, bx + 13, 185, 9, '#e2e8f0', 'center', 800);
      }
    }

    // Question Box (iconic glowing lozenge)
    rr(c, 46, 198, 648, 104, 22, 'rgba(10,19,44,0.95)', phase === 'lock' ? '#facc15' : '#38bdf8', 2.8);
    if (current) {
      hud.pill(284, 184, 172, 26, `${current.cat.toUpperCase()} · TIER ${current.t}`, '#facc15');
      wrapText(c, current.q, 370, 256, 600, 24, 19, '#f8fafc', 'center', 800);
    }

    // 4 A/B/C/D Answer Lozenges
    const LABELS = ['A', 'B', 'C', 'D'];
    for (let i = 0; i < 4; i++) {
      const r = CHOICE_RECTS[i];
      if (hiddenOpts.has(i)) {
        rr(c, r.x, r.y, r.w, r.h, 18, 'rgba(15,23,42,0.45)', 'rgba(148,163,184,0.18)', 1.5);
        continue;
      }
      let fill = 'rgba(15,28,62,0.94)', edge = '#38bdf8', textCol = '#f8fafc';
      if (phase === 'lock' && picked === i) {
        fill = '#d97706'; edge = '#fef08a'; textCol = '#0f172a';
      } else if (phase === 'reveal') {
        if (i === current.ok) { fill = '#16a34a'; edge = '#bbf7d0'; textCol = '#ffffff'; }
        else if (i === picked) { fill = '#dc2626'; edge = '#fecaca'; textCol = '#ffffff'; }
      }
      rr(c, r.x, r.y, r.w, r.h, 18, fill, edge, 2.5);
      txt(c, `${LABELS[i]}:`, r.x + 26, r.y + r.h / 2, 18, phase === 'lock' && picked === i ? '#0f172a' : '#facc15', 'center', 900);
      wrapText(c, current.a[i], r.x + 174, r.y + r.h / 2, 244, 18, 15, textCol, 'center', 800);
    }

    // Bottom hint bar
    txt(c, 'Click an answer or press [1–4] / [A–D]  ·  Lifelines: [F] 50:50 · [G] Audience · [H] Swap', 370, 502, 12.5, '#94a3b8', 'center', 700);

    // Right Side: Iconic 15-Tier Prize Ladder!
    hud.panel(716, 68, 230, 456, 14, 'rgba(8,14,30,0.94)', '#38bdf8');
    txt(c, blitz ? 'LIGHTNING RANKS' : 'PRIZE LADDER', 831, 88, 13, '#facc15', 'center', 900);
    for (let i = 14; i >= 0; i--) {
      const ly = 106 + (14 - i) * 27.2;
      const activeTier = !blitz && i === tier;
      const passed = !blitz && i < tier;
      const safe = i === 4 || i === 9 || i === 14;
      if (activeTier) rr(c, 728, ly - 10, 206, 23, 8, '#f59e0b', '#fef08a', 1.6);
      const col = activeTier ? '#0f172a' : safe ? '#facc15' : passed ? '#4ade80' : '#94a3b8';
      txt(c, String(i + 1).padStart(2, ' '), 748, ly + 2, 12.5, col, 'left', 900);
      txt(c, `$${LADDER[i].toLocaleString()}`, 922, ly + 2, 13, col, 'right', safe || activeTier ? 900 : 700);
    }
  }

  function pointer(type, x, y) {
    if (over || type !== 'down' || phase !== 'ask') return;
    for (let i = 0; i < 4; i++) {
      const r = CHOICE_RECTS[i];
      if (inRect(x, y, r.x, r.y, r.w, r.h)) { selectAnswer(i); return; }
    }
    for (const lf of LIFE_RECTS) {
      if (inRect(x, y, lf.x, lf.y, lf.w, lf.h)) { useLifeline(lf.id); return; }
    }
    if (!blitz && inRect(x, y, WALK_BTN.x, WALK_BTN.y, WALK_BTN.w, WALK_BTN.h)) walkAway();
  }

  function key(code) {
    if (over || phase !== 'ask') return;
    if (code === 'Digit1' || code === 'KeyA') selectAnswer(0);
    else if (code === 'Digit2' || code === 'KeyB') selectAnswer(1);
    else if (code === 'Digit3' || code === 'KeyC') selectAnswer(2);
    else if (code === 'Digit4' || code === 'KeyD') selectAnswer(3);
    else if (code === 'KeyF') useLifeline('fifty');
    else if (code === 'KeyG') useLifeline('audience');
    else if (code === 'KeyH') useLifeline('swap');
    else if (code === 'KeyW') walkAway();
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'trivia',
  title: 'Quiz Show',
  cat: 'Puzzle',
  counterpart: 'Who Wants to Be a Millionaire',
  create: createTrivia,
  description: 'Step under the studio spotlights and climb the 15-tier prize ladder from $100 to $1,000,000 across 90 verified questions with 50:50, Ask the Audience, and Swap Question lifelines!',
  guide: '1–4 / A–D / Click|Answer,F|50:50 lifeline,G|Ask Audience poll,H|Swap Question,W|Walk Away with winnings',
  modes: ['15-Tier Millionaire', '60s Lightning'],
  modeDetails: [
    'Answer 15 escalating questions with Safe Havens at $1,000 and $32,000 to win $1,000,000!',
    '60-second rapid-fire trivia blitz! Build streaks for multipliers and +3s bonus time every 3 right!'
  ],
  mastery: [
    'Save your 50:50 and Swap lifelines for the high-stakes Tier 3 questions above $32,000!',
    'Reach the $1,000 Safe Haven (or 6 correct in Lightning).',
    'Reach the $32,000 Safe Haven (or 14 correct in Lightning).',
    'Win the $1,000,000 Grand Prize (or 22+ correct in Lightning)!'
  ],
  playTips: 'Questions escalate through Easy (1–5), Medium (6–10), and Hard (11–15) across Science, History, Geography, Space, Sports, Pop Culture & Tech. If stumped above $32,000 with no lifelines left, use Walk Away [W] to bank your prize safely!',
  aliases: 'trivia quiz show millionaire game show questions knowledge facts science history geography puzzle',
  soundBank: 4,
  controller: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyF', 'KeyG', 'KeyH', 'KeyW'],
  cover(h) {
    h.sky('#020617', '#0f172a', '#1e3a8a');
    h.glow(300, 145, 200, '#38bdf888');
    // Crossing TV studio spotlights
    h.path([60, 0, 115, 0, 380, 320, 260, 320], '#38bdf828');
    h.path([485, 0, 540, 0, 340, 320, 220, 320], '#facc1528');
    // Central Quiz Stage Ring & $1,000,000 Emblem
    h.ell(300, 255, 210, 44, '#1e3a8a');
    h.place(300, 128 + h.float * 4, 1, 0, () => {
      h.glow(0, 0, 115, '#facc15aa');
      h.rr(h.c, -168, -44, 336, 88, 44, '#0a132c', '#facc15', 4);
      h.txt(h.c, '$1,000,000', 0, 2, 42, '#facc15', 'center', 900);
    });
    // Iconic A B C D lozenge pills
    const pills = [[135, 224, 'A: MARS', '#38bdf8'], [465, 224, 'B: TITAN', '#38bdf8'], [135, 272, 'C: GOLD', '#4ade80'], [465, 272, 'D: OHM', '#38bdf8']];
    for (const [px, py, lb, col] of pills) {
      h.rr(h.c, px - 102, py - 18, 204, 36, 18, '#0f1c3e', col, 2.5);
      h.txt(h.c, lb, px, py + 1, 14, '#ffffff', 'center', 800);
    }
    h.sparkle(115, 92, 12, '#fef08a');
    h.sparkle(492, 92, 12, '#38bdf8');
  }
});

// ============================================================================
// 9. TYPE RACER (typing) — Counterpart: ZType / TypeRacer (typingGame: true)
// ============================================================================
const TYPING_WORDS = {
  // Tier 1: 3-4 letter scouts (60 words)
  t1: [
    'ion', 'orb', 'ray', 'arc', 'jet', 'zap', 'lux', 'hex', 'bit', 'cpu',
    'ram', 'sky', 'sun', 'ice', 'ash', 'gem', 'key', 'map', 'pod', 'rig',
    'flux', 'nova', 'core', 'byte', 'beam', 'warp', 'star', 'moon', 'void', 'echo',
    'neon', 'bolt', 'glow', 'grid', 'dash', 'zero', 'code', 'data', 'link', 'node',
    'sync', 'chip', 'disk', 'ping', 'port', 'scan', 'wave', 'zoom', 'fire', 'wind',
    'atom', 'fuel', 'hull', 'dock', 'rift', 'halo', 'apex', 'vibe', 'rush', 'spin'
  ],
  // Tier 2: 5-6 letter fighters (64 words)
  t2: [
    'laser', 'comet', 'orbit', 'pulse', 'cyber', 'prism', 'flare', 'spark',
    'glide', 'sonic', 'turbo', 'blaze', 'storm', 'drift', 'blade', 'titan',
    'vortex', 'quasar', 'nebula', 'photon', 'plasma', 'vector', 'matrix', 'cipher',
    'beacon', 'shield', 'thrust', 'rocket', 'planet', 'meteor', 'galaxy', 'cosmos',
    'signal', 'binary', 'kernel', 'module', 'packet', 'router', 'server', 'socket',
    'stream', 'syntax', 'thread', 'toggle', 'turret', 'zenith', 'chrono', 'fusion',
    'cobalt', 'chrome', 'helios', 'apollo', 'orion', 'pulsar', 'knight', 'ranger',
    'shadow', 'strike', 'sprint', 'launch', 'portal', 'oxygen', 'carbon', 'helium'
  ],
  // Tier 3: 7-8 letter cruisers (56 words)
  t3: [
    'reactor', 'phantom', 'quantum', 'neutron', 'eclipse', 'gravity', 'horizon', 'caliber',
    'breaker', 'charger', 'cyclone', 'destroy', 'dynamo', 'emerald', 'freezer', 'impulse',
    'javelin', 'kinetic', 'lantern', 'machine', 'modular', 'network', 'optical', 'orbital',
    'overrun', 'paradox', 'payload', 'phoenix', 'pioneer', 'polygon', 'program', 'radiant',
    'scanner', 'shatter', 'shuttle', 'silicon', 'solaris', 'spectra', 'stealth', 'voltage',
    'starship', 'velocity', 'asteroid', 'catalyst', 'starfire', 'firewall', 'protocol', 'spectrum',
    'terminal', 'titanium', 'valkyrie', 'hyperion', 'megawatt', 'altitude', 'download', 'magnetic'
  ],
  // Tier 4: 9-12 letter dreadnoughts (44 words)
  t4: [
    'supernova', 'hyperdrive', 'starlight', 'chronicle', 'cybernetic', 'blueprint',
    'satellite', 'spacecraft', 'trajectory', 'accelerator', 'afterburner', 'atmosphere',
    'calibration', 'constellation', 'cybernetics', 'electromagnet', 'equilibrium', 'exploration',
    'frequencies', 'gravitation', 'heliosphere', 'holographic', 'hyperspace', 'interstellar',
    'lightspeed', 'magnetism', 'microchip', 'navigation', 'observatory', 'overclocked',
    'photosphere', 'planetary', 'propulsion', 'quadrillion', 'radiocarbon', 'singularity',
    'stratosphere', 'subroutine', 'synchronize', 'teleporter', 'thermometer', 'transistor',
    'ultraviolet', 'wavelength'
  ]
};

function createTyping(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const turboMode = g.mode === 1;

  const TX = 480, TY = 482;
  const EMP_BTN = { x: 786, y: 474, w: 158, h: 48 };

  const stars = Array.from({ length: 110 }, () => ({
    x: rand(0, 960), y: rand(0, 540), sp: rand(14, 65), r: rand(0.8, 2.2)
  }));

  let wave = 1;
  let waveQuota = 7;
  let waveSpawned = 0;
  let waveCleared = 0;
  let turboClock = 60;
  let shields = 3;
  let empCharges = 1;
  let empKills = 0;
  let empWave = 0;

  let ships = [];
  let bolts = [];
  let lockedId = -1;
  let nextShipId = 1;
  let turretAng = -Math.PI / 2;
  let spawnTimer = 0.4;
  let missFlash = 0;
  let elapsedTyping = 0;
  let totalKeys = 0;
  let correctKeys = 0;
  let destroyed = 0;
  let streak = 0;
  let bestStreak = 0;
  let score = 0;
  let time = 0;
  let over = false;

  function activeFirstLetters() {
    return new Set(ships.map(s => s.word[s.typed] || ''));
  }

  function pickWordFor(kind) {
    const pool = kind === 'boss' ? TYPING_WORDS.t4 : kind === 'cruiser' ? TYPING_WORDS.t3 : kind === 'fighter' ? TYPING_WORDS.t2 : TYPING_WORDS.t1;
    const used = activeFirstLetters();
    for (let tries = 0; tries < 24; tries++) {
      const w = pick(pool).toLowerCase();
      if (!used.has(w[0]) && !ships.some(s => s.word === w)) return w;
    }
    return pick(pool).toLowerCase();
  }

  function spawnShip(forcedKind = null, fx = null, fy = null) {
    let kind = forcedKind;
    if (!kind) {
      const r = gameRoll();
      if (wave >= 3 && wave % 3 === 0 && !ships.some(s => s.kind === 'boss') && waveSpawned === waveQuota - 1 && !turboMode) {
        kind = 'boss';
      } else if (wave >= 4 && r < 0.28) kind = 'cruiser';
      else if (wave >= 2 && r < 0.65) kind = 'fighter';
      else kind = 'scout';
    }
    const word = pickWordFor(kind);
    const speedBase = kind === 'boss' ? 24 : kind === 'cruiser' ? 35 : kind === 'fighter' ? 46 : 60;
    const speedMult = turboMode ? 1.15 : (1 + (wave - 1) * 0.08);
    ships.push({
      id: nextShipId++,
      kind,
      word,
      typed: 0,
      x: fx !== null ? fx : rand(105, 855),
      y: fy !== null ? fy : -24,
      sp: speedBase * speedMult,
      hitFlash: 0,
      missileCd: kind === 'boss' ? 4.2 : 99
    });
    waveSpawned++;
  }

  function calcWpm() {
    if (elapsedTyping < 1.5) return 0;
    return Math.round((correctKeys / 5) / (elapsedTyping / 60));
  }

  function calcAcc() {
    if (totalKeys === 0) return 100;
    return Math.round((correctKeys / totalKeys) * 100);
  }

  function updateScore(extra = 0) {
    score = Math.round(score + extra);
    g.score(score);
    const wpm = calcWpm(), acc = calcAcc();
    if (destroyed >= 15 || wpm >= 30) g.medal(0);
    if ((wave >= 5 && acc >= 90) || wpm >= 50) g.medal(1);
    if ((wave >= 8 || wpm >= 65) && acc >= 92 && destroyed >= 20) g.medal(2);
  }

  function destroyShip(s) {
    const idx = ships.findIndex(x => x.id === s.id);
    if (idx >= 0) ships.splice(idx, 1);
    if (lockedId === s.id) lockedId = -1;
    destroyed++;
    waveCleared++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    empKills++;
    if (empKills >= 10) {
      empKills = 0;
      empCharges = Math.min(3, empCharges + 1);
      g.popup(TX, TY - 56, '+1 EMP NOVA!', '#38bdf8');
    }
    const mult = Math.min(5, 1 + Math.floor(streak / 5));
    const pts = s.word.length * 25 * mult + (s.kind === 'boss' ? 400 : 0);
    updateScore(pts);
    const col = s.kind === 'boss' ? '#f43f5e' : s.kind === 'cruiser' ? '#a855f7' : s.kind === 'fighter' ? '#facc15' : '#38bdf8';
    g.fx(s.kind === 'boss' ? 'clear' : 'score');
    g.burst(s.x, s.y, col, s.kind === 'boss' ? 38 : 18);
    g.ring?.(s.x, s.y, col, s.kind === 'boss' ? 92 : 48);
    g.popup(s.x, s.y - 16, `+${pts}`, col);
    if (s.kind === 'boss') {
      g.shake(7);
      g.hitstop?.(0.045);
      g.flash?.('#f43f5e', 0.22);
      g.chord?.([48, 55, 60, 67], 0.42, 'sawtooth', 0.2);
    }
  }

  let muzzleFlash = 0;
  let turretRecoil = 0;

  function triggerEmp() {
    if (over || empCharges <= 0 || ships.length === 0) return;
    empCharges--;
    empWave = 1;
    g.fx('boom');
    g.shake(7);
    g.hitstop?.(0.04);
    g.flash?.('#22d3ee', 0.24);
    g.chord?.([36, 43, 48, 55], 0.45, 'sawtooth', 0.22);
    g.ring?.(TX, TY, '#22d3ee', 460);
    g.popup(480, 240, 'EMP NOVA BLAST!!', '#22d3ee');
    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.y = Math.max(30, s.y - 95);
      s.typed += 3;
      if (s.typed >= s.word.length) destroyShip(s);
    }
  }

  function handleLetter(ch) {
    if (over) return;
    totalKeys++;
    let target = ships.find(s => s.id === lockedId);
    if (!target) {
      // Auto-lock onto the lowest (most threatening) ship whose word starts with ch!
      const cands = ships.filter(s => s.word[s.typed] === ch).sort((a, b) => b.y - a.y);
      if (cands.length > 0) {
        target = cands[0];
        lockedId = target.id;
      }
    }
    if (target && target.word[target.typed] === ch) {
      correctKeys++;
      target.typed++;
      target.hitFlash = 1;
      muzzleFlash = 1;
      turretRecoil = 1;
      target.y = Math.max(12, target.y - (target.kind === 'boss' ? 4 : 9));
      turretAng = Math.atan2(target.y - TY, target.x - TX);
      bolts.push({ x: TX + Math.cos(turretAng) * 30, y: TY + Math.sin(turretAng) * 30, tx: target.x, ty: target.y, ttl: 0.16, maxTtl: 0.16 });
      g.fx('shoot');
      g.note?.(58 + (target.typed % 12) * 2, 0.08, 'square', 0.16);
      g.burst(target.x, target.y, '#22d3ee', 6);
      g.ring?.(target.x, target.y, '#22d3ee', 24);
      if (target.typed >= target.word.length) destroyShip(target);
    } else {
      missFlash = 1;
      streak = 0;
      g.fx('hit');
    }
  }

  function update(dt) {
    if (over) return;
    time += dt;
    if (totalKeys > 0) elapsedTyping += dt;
    missFlash = Math.max(0, missFlash - dt * 4);
    empWave = Math.max(0, empWave - dt * 2.2);
    muzzleFlash = Math.max(0, muzzleFlash - dt * 12);
    turretRecoil = Math.max(0, turretRecoil - dt * 10);

    for (const st of stars) {
      st.y += st.sp * dt;
      if (st.y > 540) { st.y = -4; st.x = rand(0, 960); }
    }

    if (turboMode) {
      turboClock -= dt;
      if (turboClock <= 0) {
        over = true;
        updateScore(0);
        g.over('Turbo Speed Complete!', `${calcWpm()} WPM · ${calcAcc()}% Accuracy · ${destroyed} words blasted!`);
        return;
      }
    }

    // Spawn logic
    spawnTimer -= dt;
    if (turboMode) {
      if (spawnTimer <= 0 && ships.length < 7) {
        spawnShip();
        spawnTimer = Math.max(0.55, 1.3 - time * 0.01);
      }
    } else {
      if (waveSpawned < waveQuota && spawnTimer <= 0 && ships.length < 6) {
        spawnShip();
        spawnTimer = Math.max(0.62, 1.65 - wave * 0.08);
      }
      // Next wave?
      if (waveSpawned >= waveQuota && ships.length === 0) {
        wave++;
        waveQuota = 6 + wave * 2;
        waveSpawned = 0;
        waveCleared = 0;
        empCharges = Math.min(3, empCharges + 1);
        spawnTimer = 0.8;
        g.fx('clear');
        g.chord?.([60, 64, 67, 72], 0.3, 'triangle', 0.22);
        g.popup(480, 220, `WAVE ${wave}! +1 EMP`, '#38bdf8');
        updateScore(200);
      }
    }

    // Move ships toward Cyber-Turret
    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.hitFlash = Math.max(0, s.hitFlash - dt * 6);
      const dx = TX - s.x, dy = TY - s.y;
      const d = Math.hypot(dx, dy) || 1;
      s.x += (dx / d) * s.sp * dt * 0.35;
      s.y += s.sp * dt;

      // Boss fires 3-letter mini missile!
      if (s.kind === 'boss') {
        s.missileCd -= dt;
        if (s.missileCd <= 0 && ships.length < 8) {
          s.missileCd = 4.6;
          spawnShip('scout', clamp(s.x + rand(-60, 60), 90, 870), s.y + 24);
        }
      }

      if (s.y >= TY - 28) {
        if (lockedId === s.id) lockedId = -1;
        ships.splice(i, 1);
        streak = 0;
        g.fx('boom');
        g.shake(7);
        g.burst(TX, TY - 18, '#ef4444', 24);
        if (!turboMode) {
          shields--;
          g.popup(TX, TY - 48, `SHIELD HIT! (${shields} left)`, '#ef4444');
          if (shields <= 0) {
            over = true;
            updateScore(0);
            g.over('Turret Overrun!', `Reached Wave ${wave} · ${calcWpm()} WPM · ${calcAcc()}% Acc · ${destroyed} ships`);
            return;
          }
        }
      }
    }

    // Track locked ship smoothly
    const locked = ships.find(s => s.id === lockedId);
    if (locked) {
      const want = Math.atan2(locked.y - TY, locked.x - TX);
      turretAng = lerp(turretAng, want, dt * 16);
    }

    for (let i = bolts.length - 1; i >= 0; i--) {
      bolts[i].ttl -= dt;
      if (bolts[i].ttl <= 0) bolts.splice(i, 1);
    }
  }

  function draw() {
    // Deep cosmic space + nebula gradient
    const bg = c.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, '#020617');
    bg.addColorStop(0.65, '#0b112e');
    bg.addColorStop(1, '#1e103d');
    c.fillStyle = bg;
    c.fillRect(0, 0, 960, 540);

    // Subtle cyber grid horizon
    c.strokeStyle = 'rgba(56,189,248,0.08)';
    c.lineWidth = 1;
    for (let y = 380; y < 540; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }

    // Parallax starfield
    for (const st of stars) {
      c.fillStyle = st.sp > 45 ? '#7dd3fc' : '#e2e8f0';
      c.fillRect(st.x, st.y, st.r, st.r);
    }

    // EMP Nova Shockwave double-ring
    if (empWave > 0) {
      const rad = (1 - empWave) * 540;
      c.strokeStyle = `rgba(34,211,238,${empWave})`;
      c.lineWidth = 10;
      c.beginPath(); c.arc(TX, TY, rad, 0, TAU); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${empWave * 0.7})`;
      c.lineWidth = 3;
      c.beginPath(); c.arc(TX, TY, rad * 0.85, 0, TAU); c.stroke();
    }

    // Target sightline to locked ship
    const locked = ships.find(s => s.id === lockedId);
    if (locked) {
      c.save();
      c.setLineDash([7, 7]);
      c.strokeStyle = 'rgba(34,211,238,0.55)';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(TX, TY); c.lineTo(locked.x, locked.y); c.stroke();
      c.restore();
    }

    // Kinetic Plasma Beam Hits + impact blooms!
    for (const b of bolts) {
      const a = clamp(b.ttl / (b.maxTtl || 0.16), 0, 1);
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = '#06b6d4'; c.lineWidth = 10 * a;
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.tx, b.ty); c.stroke();
      c.strokeStyle = '#38bdf8'; c.lineWidth = 5 * a;
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.tx, b.ty); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.tx, b.ty); c.stroke();
      // Kinetic impact star flare at hit target!
      drawStar(c, b.tx, b.ty, 14 * a, '#ffffff', '#22d3ee');
      c.restore();
    }

    // Alien Word-Ships with flickering thruster flames!
    for (const s of ships) {
      const isLock = s.id === lockedId;
      const col = s.hitFlash > 0.2 ? '#ffffff' : s.kind === 'boss' ? '#f43f5e' : s.kind === 'cruiser' ? '#a855f7' : s.kind === 'fighter' ? '#facc15' : '#38bdf8';
      const sz = s.kind === 'boss' ? 26 : s.kind === 'cruiser' ? 18 : s.kind === 'fighter' ? 14 : 11;

      c.save();
      c.translate(s.x, s.y);
      // Thruster exhaust flame above ship tail
      const fl = 6 + Math.sin(time * 32 + s.id) * 4;
      c.fillStyle = s.kind === 'boss' ? '#facc15' : '#fb923c';
      c.beginPath(); c.moveTo(-sz * 0.35, -sz * 0.45); c.lineTo(0, -sz * 0.65 - fl); c.lineTo(sz * 0.35, -sz * 0.45); c.fill();
      if (isLock) {
        c.strokeStyle = '#22d3ee'; c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, sz + 9 + Math.sin(time * 12) * 2, 0, TAU); c.stroke();
      }
      // Alien hull shape
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, sz); c.lineTo(-sz * 1.25, -sz * 0.6); c.lineTo(0, -sz * 0.2); c.lineTo(sz * 1.25, -sz * 0.6);
      c.closePath(); c.fill();
      c.fillStyle = '#0f172a';
      c.beginPath(); c.arc(0, -1, sz * 0.35, 0, TAU); c.fill();
      c.restore();

      // Word Plate Pill!
      c.font = '800 15px Arial, sans-serif';
      const fullW = Math.max(54, c.measureText(s.word.toUpperCase()).width + 20);
      const px = clamp(s.x - fullW / 2, 10, 950 - fullW);
      const py = s.y + sz + 6;
      rr(c, px, py, fullW, 24, 7, isLock ? 'rgba(8,24,48,0.96)' : 'rgba(15,23,42,0.88)', isLock ? '#22d3ee' : 'rgba(255,255,255,0.22)', isLock ? 2.2 : 1.2);

      // Draw typed prefix (gold), active next char (bright cyan), remainder (white)
      const upper = s.word.toUpperCase();
      const typedStr = upper.slice(0, s.typed);
      const nextChar = upper[s.typed] || '';
      const restStr = upper.slice(s.typed + 1);
      const totalW = c.measureText(upper).width;
      let cx = px + (fullW - totalW) / 2;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      if (typedStr) {
        c.fillStyle = '#64748b';
        c.fillText(typedStr, cx, py + 12.5);
        cx += c.measureText(typedStr).width;
      }
      if (nextChar) {
        c.fillStyle = isLock ? '#22d3ee' : '#facc15';
        c.fillText(nextChar, cx, py + 12.5);
        cx += c.measureText(nextChar).width;
      }
      if (restStr) {
        c.fillStyle = '#f8fafc';
        c.fillText(restStr, cx, py + 12.5);
      }
    }

    // Sleek Rotating Cyber-Turret with barrel recoil & twin plasma muzzle flares!
    c.save();
    c.translate(TX, TY);
    // Shield rings
    for (let i = 0; i < shields; i++) {
      c.strokeStyle = 'rgba(56,189,248,0.45)';
      c.lineWidth = 2.5;
      c.beginPath(); c.arc(0, 0, 34 + i * 7, Math.PI, TAU); c.stroke();
    }
    c.rotate(turretAng + Math.PI / 2);
    const rec = turretRecoil * 5.5;
    rr(c, -11, -32 + rec, 7, 26, 3, '#38bdf8');
    rr(c, 4, -32 + rec, 7, 26, 3, '#38bdf8');
    if (muzzleFlash > 0.05) {
      c.save();
      c.globalAlpha = muzzleFlash;
      for (const mx of [-7.5, 7.5]) {
        const mg2 = c.createRadialGradient(mx, -34 + rec, 1, mx, -34 + rec, 18 * muzzleFlash);
        mg2.addColorStop(0, '#ffffff');
        mg2.addColorStop(0.5, '#22d3ee');
        mg2.addColorStop(1, 'rgba(34,211,238,0)');
        c.fillStyle = mg2;
        c.beginPath(); c.arc(mx, -34 + rec, 18 * muzzleFlash, 0, TAU); c.fill();
      }
      c.restore();
    }
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill();
    c.strokeStyle = '#22d3ee'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    c.restore();

    // Red mistype vignette
    if (missFlash > 0.01) {
      c.fillStyle = `rgba(239,68,68,${missFlash * 0.22})`;
      c.fillRect(0, 0, 960, 540);
    }

    // Top Telemetry HUD (TypeRacer + ZType!)
    hud.panel(12, 8, 936, 48, 12, 'rgba(8,14,30,0.92)', '#22d3ee');
    txt(c, turboMode ? `TURBO ${Math.ceil(turboClock)}s` : `WAVE ${wave}`, 82, 32, 17, '#facc15', 'center', 900);
    txt(c, `WPM: ${calcWpm()}`, 220, 32, 17, '#4ade80', 'center', 900);
    txt(c, `ACC: ${calcAcc()}%`, 362, 32, 16, '#38bdf8', 'center', 800);
    txt(c, `STREAK: ×${Math.min(5, 1 + Math.floor(streak / 5))} (${streak})`, 546, 32, 15, '#fb923c', 'center', 800);
    txt(c, `WORDS: ${destroyed}`, 712, 32, 15, '#e2e8f0', 'center', 800);
    txt(c, `SCORE: ${score}`, 868, 32, 16, '#facc15', 'center', 900);

    // Bottom Left Hint & Bottom Right EMP Nova Button
    hud.panel(16, 474, 240, 48, 10, 'rgba(10,16,32,0.88)', 'rgba(255,255,255,0.16)');
    txt(c, 'TYPE A–Z TO BLAST', 136, 490, 12, '#38bdf8', 'center', 900);
    txt(c, 'Backspace: Switch target', 136, 508, 10.5, '#94a3b8', 'center', 700);
    hud.button(EMP_BTN.x, EMP_BTN.y, EMP_BTN.w, EMP_BTN.h, `EMP NOVA (${empCharges})`, empCharges > 0, '#22d3ee');
  }

  function pointer(type, x, y) {
    if (over || type !== 'down') return;
    if (inRect(x, y, EMP_BTN.x, EMP_BTN.y, EMP_BTN.w, EMP_BTN.h)) { triggerEmp(); return; }
    // Click a ship to lock & zap its next letter (helpful on touch/mouse!)
    for (const s of ships) {
      if (dist(x, y, s.x, s.y) < 42) {
        lockedId = s.id;
        handleLetter(s.word[s.typed]);
        return;
      }
    }
  }

  function key(code) {
    if (over) return;
    if (code === 'Enter' || code === 'Tab' || code === 'Space') { triggerEmp(); return; }
    if (code === 'Backspace') { lockedId = -1; g.fx('tap'); return; }
    if (code.startsWith('Key') && code.length === 4) {
      handleLetter(code[3].toLowerCase());
    } else if (code.length === 1 && /^[a-zA-Z]$/.test(code)) {
      handleLetter(code.toLowerCase());
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'typing',
  title: 'Type Racer',
  cat: 'Arcade',
  counterpart: 'ZType / TypeRacer',
  typingGame: true,
  create: createTyping,
  description: 'Command a neon cyber-turret and blast descending alien cruisers by typing their words! Track live WPM, Accuracy %, Streak Multipliers, and unleash EMP Novas across 220+ curated words!',
  guide: 'A–Z|Auto-lock & fire plasma bolts,Enter / Space / Tab|Trigger EMP Nova,Backspace|Drop target lock,Click ship|Tap-fire assist',
  modes: ['Neon ZType Waves', 'Turbo Speed'],
  modeDetails: [
    'Defend your cyber-turret through escalating alien waves and word-launching Boss Dreadnoughts!',
    '60-second pure WPM speed blitz with non-stop streams of words and combo multipliers!'
  ],
  mastery: [
    'Type the first letter of the lowest threat to auto-lock immediately, and save EMP Nova [Enter/Space] for Boss waves!',
    'Destroy 15 word-ships or reach 30 WPM.',
    'Clear Wave 5 with ≥90% accuracy (or reach 50 WPM).',
    'Clear Wave 8 or hit 65+ WPM with ≥92% accuracy!'
  ],
  playTips: 'Every 10 words destroyed charges a fresh EMP Nova that pushes all ships back and strips 3 letters from every active word. Press Backspace anytime if you need to drop your current target lock and zap a fast scout missile.',
  aliases: 'typing type racer ztype keyboard wpm words speed shooter neon space arcade',
  soundBank: 2,
  controller: ['Enter', 'Space', 'Backspace'],
  cover(h) {
    h.sky('#020617', '#0b112e', '#2e1065');
    h.stars(95);
    h.glow(300, 140, 185, '#22d3ee66');
    // Blazing cyan laser beam from bottom turret up to cruiser
    h.line(300, 276, 300, 118, '#22d3ee', 10);
    h.line(300, 276, 300, 118, '#ffffff', 4);
    // Descending Alien Dreadnought with glowing word plate
    h.place(300, 108 + h.float * 4, 1.15, 0, () => {
      h.glow(0, 0, 72, '#f43f5eaa');
      h.path([0, 34, -56, -24, 0, -6, 56, -24], '#f43f5e');
      h.dot(0, -2, 12, '#0f172a');
      h.rr(h.c, -108, 38, 216, 34, 9, '#081830ee', '#22d3ee', 2.5);
      h.txt(h.c, 'HYPERDRIVE', 0, 55, 20, '#22d3ee', 'center', 900);
    });
    // Floating glowing keycaps
    for (const [kx, ky, ch] of [[104, 175, 'Z'], [152, 224, 'T'], [448, 212, 'Y'], [496, 165, 'P']]) {
      h.rr(h.c, kx - 20, ky - 20 + h.float * 2, 40, 40, 8, '#1e293b', '#38bdf8', 2);
      h.txt(h.c, ch, kx, ky + h.float * 2, 18, '#f8fafc', 'center', 900);
    }
    // Cyber-Turret bottom
    h.place(300, 276, 1.15, 0, () => {
      h.rr(h.c, -16, -34, 10, 28, 4, '#38bdf8');
      h.rr(h.c, 6, -34, 10, 28, 4, '#38bdf8');
      h.dot(0, 0, 26, '#0f172a');
      h.dot(0, 0, 12, '#f43f5e');
    });
    h.sparkle(300, 134, 16, '#fef08a');
  }
});

// ============================================================================
// 10. MICRO MIX (party) — Counterpart: WarioWare
// ============================================================================
function createParty(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const endless = g.mode === 1;
  const targetRounds = 20;

  // 10 Genuinely Distinct 5-Second Microgames!
  const GAMES = [
    { id: 'dodge', cmd: 'DODGE!', sub: 'Move with WASD/Arrows or Mouse — survive!', col: '#ef4444' },
    { id: 'catch', cmd: 'CATCH!', sub: 'Catch 3 golden apples — avoid purple bombs!', col: '#facc15' },
    { id: 'swat', cmd: 'SWAT THE FLY!', sub: 'Aim & Click or Space to SMACK the buzzing fly!', col: '#4ade80' },
    { id: 'green', cmd: 'STOP ON GREEN!', sub: 'Slam Space or Click right inside the GREEN band!', col: '#22c55e' },
    { id: 'mash', cmd: 'MASH 12×!', sub: 'Mash Space or Click 12 times to launch the rocket!', col: '#f97316' },
    { id: 'pop', cmd: 'POP BALLOONS!', sub: 'Click all 5 floating balloons (or press 1–5 / Space)!', col: '#ec4899' },
    { id: 'rope', cmd: 'JUMP ROPE!', sub: 'Press Space / ↑ or Click to jump over 3 rope sweeps!', col: '#38bdf8' },
    { id: 'balance', cmd: 'BALANCE!', sub: 'Tap ← → or steer mouse to keep the stack upright!', col: '#a855f7' },
    { id: 'shape', cmd: 'MATCH SHAPE!', sub: 'Click or press 1–4 on the matching glowing shape!', col: '#14b8a6' },
    { id: 'defuse', cmd: 'DEFUSE!', sub: 'Cut the EXACT wire color shown (Click or 1–3)!', col: '#f43f5e' }
  ];

  let lives = 4;
  let round = 0;
  let wins = 0;
  let speedMult = 1.0;
  let phase = 'intro'; // 'intro' | 'play' | 'result'
  let phaseTimer = 1.15;
  let lastResult = null; // 'win' | 'fail' | 'speedup'
  let deck = shuffle(GAMES);
  let cur = null;
  let mg = null;
  let mgTimer = 5.0;
  let mgMax = 5.0;
  let mouse = { x: 480, y: 270 };
  let score = 0;
  let time = 0;
  let over = false;

  function updateScore(add = 0) {
    score = Math.round(score + add);
    g.score(score);
    if (wins >= 5) g.medal(0);
    if (wins >= 12) g.medal(1);
    if ((!endless && wins >= targetRounds) || wins >= 25) g.medal(2);
  }

  function startNextMicrogame() {
    round++;
    speedMult = 1 + Math.floor((round - 1) / 5) * 0.2;
    if (deck.length === 0) deck = shuffle(GAMES);
    cur = deck.pop();
    mgMax = 5.0 / speedMult;
    mgTimer = mgMax;
    phase = 'play';

    // Initialize microgame state
    if (cur.id === 'dodge') {
      mg = {
        px: 480, py: 320,
        hazards: Array.from({ length: 7 }, (_, i) => ({
          x: rand(120, 840), y: -30 - i * 65, vy: rand(220, 320) * speedMult, r: 18
        })),
        won: null
      };
    } else if (cur.id === 'catch') {
      mg = {
        bx: 480, caught: 0,
        items: Array.from({ length: 8 }, (_, i) => ({
          x: rand(130, 830), y: -20 - i * 74, vy: rand(195, 255) * speedMult,
          bomb: i === 2 || i === 5, alive: true
        }))
      };
    } else if (cur.id === 'swat') {
      mg = { fx: rand(240, 720), fy: rand(160, 360), vx: rand(-220, 220), vy: rand(-170, 170), sx: 480, sy: 270, smack: 0 };
    } else if (cur.id === 'green') {
      mg = { pos: 0, dir: 1, sp: 1.65 * speedMult, gStart: rand(0.32, 0.54), gWidth: 0.19, stopped: false };
    } else if (cur.id === 'mash') {
      mg = { count: 0, goal: 12, shake: 0 };
    } else if (cur.id === 'pop') {
      const cols = ['#ef4444', '#facc15', '#38bdf8', '#4ade80', '#ec4899'];
      mg = {
        balloons: Array.from({ length: 5 }, (_, i) => ({
          id: i + 1, x: 180 + i * 150 + rand(-24, 24), y: rand(280, 410),
          vy: -rand(32, 58) * speedMult, r: 34, col: cols[i], popped: false
        }))
      };
    } else if (cur.id === 'rope') {
      mg = { py: 0, vy: 0, ang: 0.4, jumps: 0, cleared: false };
    } else if (cur.id === 'balance') {
      mg = { tilt: rand(-0.18, 0.18) || 0.14, vt: 0 };
    } else if (cur.id === 'shape') {
      const shapes = ['STAR', 'TRIANGLE', 'DIAMOND', 'CIRCLE'];
      const target = pick(shapes);
      mg = { target, opts: shuffle(shapes) };
    } else if (cur.id === 'defuse') {
      const wires = shuffle([
        { name: 'RED', col: '#ef4444' },
        { name: 'BLUE', col: '#38bdf8' },
        { name: 'GREEN', col: '#4ade80' }
      ]);
      mg = { wires, target: pick(wires).name };
    }
    g.fx('jump');
    g.chord?.([60, 67, 72], 0.14, 'square', 0.15);
    cmdPop = 1;
  }

  let cmdPop = 0;

  function finishMicrogame(won) {
    if (phase !== 'play') return;
    if (won) {
      wins++;
      const fastBonus = Math.round((mgTimer / mgMax) * 90);
      updateScore(Math.round(200 * speedMult + fastBonus));
      g.fx('clear');
      g.hitstop?.(0.035);
      const isSpeedUp = round % 5 === 0;
      g.chord?.(isSpeedUp ? [62, 66, 69, 74, 78] : [60, 64, 67, 72], isSpeedUp ? 0.36 : 0.24, 'triangle', 0.24);
      g.flash?.(isSpeedUp ? '#facc15' : '#4ade80', isSpeedUp ? 0.22 : 0.15);
      g.ring?.(480, 260, isSpeedUp ? '#facc15' : '#4ade80', 150);
      g.burst(480, 260, '#4ade80', 30);
      g.popup(480, 210, isSpeedUp ? 'SPEED UP!!' : 'CLEAR!!', isSpeedUp ? '#facc15' : '#4ade80');
      if (!endless && wins >= targetRounds) {
        over = true;
        g.chord?.([60, 64, 67, 72, 76, 79], 0.5, 'triangle', 0.28);
        g.over('TURBO MIX CHAMPION!', `Cleared all ${targetRounds} microgames with ${lives} lives left!`);
        return;
      }
      lastResult = isSpeedUp ? 'speedup' : 'win';
    } else {
      lives--;
      g.fx('boom');
      g.hitstop?.(0.04);
      g.chord?.([48, 51, 54], 0.34, 'sawtooth', 0.2);
      g.flash?.('#ef4444', 0.2);
      g.ring?.(480, 260, '#ef4444', 130);
      g.shake(7);
      g.burst(480, 260, '#ef4444', 28);
      g.popup(480, 210, 'OUCH!! -1 LIFE', '#ef4444');
      if (lives <= 0) {
        over = true;
        updateScore(0);
        g.over('Micro Mix Over!', `Cleared ${wins} microgames · Max Speed ${speedMult.toFixed(1)}×`);
        return;
      }
      lastResult = 'fail';
    }
    phase = 'result';
    phaseTimer = lastResult === 'speedup' ? 1.45 : 1.05;
  }

  function update(dt) {
    if (over) return;
    time += dt;
    cmdPop = Math.max(0, cmdPop - dt * 4.5);

    if (phase === 'intro' || phase === 'result') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) startNextMicrogame();
      return;
    }

    mgTimer -= dt;
    const ax = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
    const ay = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);

    if (cur.id === 'dodge') {
      if (ax || ay) {
        mg.px = clamp(mg.px + ax * 330 * dt, 90, 870);
        mg.py = clamp(mg.py + ay * 300 * dt, 120, 430);
      } else {
        mg.px = lerp(mg.px, clamp(mouse.x, 90, 870), dt * 11);
        mg.py = lerp(mg.py, clamp(mouse.y, 120, 430), dt * 11);
      }
      for (const h of mg.hazards) {
        h.y += h.vy * dt;
        if (h.y > 470) { h.y = -20; h.x = rand(110, 850); }
        if (dist(mg.px, mg.py, h.x, h.y) < h.r + 15) { finishMicrogame(false); return; }
      }
      if (mgTimer <= 0) finishMicrogame(true);
    } else if (cur.id === 'catch') {
      if (ax) mg.bx = clamp(mg.bx + ax * 460 * dt, 100, 860);
      else mg.bx = lerp(mg.bx, clamp(mouse.x, 100, 860), dt * 14);
      for (const it of mg.items) {
        if (!it.alive) continue;
        it.y += it.vy * dt;
        if (Math.abs(it.y - 388) < 26 && Math.abs(it.x - mg.bx) < 56) {
          it.alive = false;
          if (it.bomb) { finishMicrogame(false); return; }
          mg.caught++;
          g.fx('score');
          g.burst(it.x, it.y, '#facc15', 10);
          if (mg.caught >= 3) { finishMicrogame(true); return; }
        }
      }
      if (mgTimer <= 0) finishMicrogame(mg.caught >= 3);
    } else if (cur.id === 'swat') {
      mg.smack = Math.max(0, mg.smack - dt * 6);
      if (ax || ay) {
        mg.sx = clamp(mg.sx + ax * 420 * dt, 90, 870);
        mg.sy = clamp(mg.sy + ay * 380 * dt, 110, 420);
      } else {
        mg.sx = mouse.x; mg.sy = mouse.y;
      }
      mg.fx += mg.vx * dt; mg.fy += mg.vy * dt;
      if (mg.fx < 120 || mg.fx > 840) mg.vx *= -1;
      if (mg.fy < 120 || mg.fy > 410) mg.vy *= -1;
      if (gameRoll() < dt * 2.5) { mg.vx = rand(-250, 250) * speedMult; mg.vy = rand(-190, 190) * speedMult; }
      if (mgTimer <= 0) finishMicrogame(false);
    } else if (cur.id === 'green') {
      if (!mg.stopped) {
        mg.pos += mg.dir * mg.sp * dt;
        if (mg.pos >= 1) { mg.pos = 1; mg.dir = -1; }
        if (mg.pos <= 0) { mg.pos = 0; mg.dir = 1; }
      }
      if (mgTimer <= 0) finishMicrogame(false);
    } else if (cur.id === 'mash') {
      mg.shake = Math.max(0, mg.shake - dt * 8);
      if (mgTimer <= 0) finishMicrogame(mg.count >= mg.goal);
    } else if (cur.id === 'pop') {
      for (const b of mg.balloons) {
        if (b.popped) continue;
        b.y += b.vy * dt;
        if (b.y < 115) b.vy = Math.abs(b.vy);
        if (b.y > 415) b.vy = -Math.abs(b.vy);
      }
      if (mgTimer <= 0) finishMicrogame(mg.balloons.every(b => b.popped));
    } else if (cur.id === 'rope') {
      mg.ang += dt * 3.8 * speedMult;
      if (mg.py > 0 || mg.vy !== 0) {
        mg.py += mg.vy * dt;
        mg.vy -= 1150 * dt;
        if (mg.py <= 0) { mg.py = 0; mg.vy = 0; }
      }
      const phaseMod = mg.ang % TAU;
      // Rope sweeps ground near phaseMod ~ PI
      if (Math.abs(phaseMod - Math.PI) < 0.2) {
        if (mg.py < 24) { finishMicrogame(false); return; }
        if (!mg.cleared) {
          mg.cleared = true;
          mg.jumps++;
          g.fx('score');
          if (mg.jumps >= 3) { finishMicrogame(true); return; }
        }
      } else {
        mg.cleared = false;
      }
      if (mgTimer <= 0) finishMicrogame(true);
    } else if (cur.id === 'balance') {
      // Gravity pulls tilt away from 0; player counter-steers!
      let steer = ax;
      if (!steer) steer = clamp((mouse.x - 480) / 160, -1, 1);
      mg.vt += (mg.tilt * 3.0 + steer * 4.2 + Math.sin(time * 5) * 0.45) * dt;
      mg.vt *= Math.pow(0.28, dt);
      mg.tilt += mg.vt * dt;
      if (Math.abs(mg.tilt) > 0.92) { finishMicrogame(false); return; }
      if (mgTimer <= 0) finishMicrogame(true);
    } else if (cur.id === 'shape' || cur.id === 'defuse') {
      if (mgTimer <= 0) finishMicrogame(false);
    }
  }

  function drawShapeIcon(name, x, y, r, col) {
    c.save();
    c.translate(x, y);
    c.fillStyle = col;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3;
    if (name === 'STAR') {
      drawStar(c, 0, 0, r, col, '#ffffff');
    } else if (name === 'TRIANGLE') {
      c.beginPath(); c.moveTo(0, -r); c.lineTo(r, r * 0.85); c.lineTo(-r, r * 0.85); c.closePath(); c.fill(); c.stroke();
    } else if (name === 'DIAMOND') {
      c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.85, 0); c.lineTo(0, r); c.lineTo(-r * 0.85, 0); c.closePath(); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.arc(0, 0, r * 0.85, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawFuseBar() {
    const pct = clamp(mgTimer / mgMax, 0, 1);
    // Bomb body left + burning rope across bottom
    rr(c, 22, 474, 916, 54, 14, 'rgba(15,23,42,0.92)', '#facc15', 2);
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(62, 501, 20, 0, TAU); c.fill();
    c.strokeStyle = pct < 0.3 ? '#ef4444' : '#f59e0b'; c.lineWidth = 3; c.stroke();
    txt(c, `${Math.ceil(mgTimer)}`, 62, 502, 16, '#facc15', 'center', 900);
    // Rope track
    const rx = 100, rw = 810;
    c.strokeStyle = '#475569'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(rx, 501); c.lineTo(rx + rw, 501); c.stroke();
    c.strokeStyle = '#f59e0b'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(rx, 501); c.lineTo(rx + rw * pct, 501); c.stroke();
    // Crackling Spark + flying spark shower off fuse tip!
    const tipX = rx + rw * pct;
    for (let s = 0; s < 5; s++) {
      const ang = -Math.PI * 0.85 + s * 0.42 + Math.sin(time * 22 + s) * 0.25;
      const distSp = 10 + ((time * 85 + s * 9) % 18);
      c.fillStyle = s % 2 ? '#fef08a' : '#f97316';
      c.beginPath(); c.arc(tipX + Math.cos(ang) * distSp, 501 + Math.sin(ang) * distSp, 2.5, 0, TAU); c.fill();
    }
    drawStar(c, tipX, 501, 13 + Math.sin(time * 35) * 3, '#fef08a', '#ef4444');
  }

  function draw() {
    // High-energy comic pop-art sunburst background
    c.fillStyle = '#1e1b4b';
    c.fillRect(0, 0, 960, 540);
    c.save();
    c.translate(480, 270);
    c.rotate(time * 0.25);
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(236,72,153,0.06)';
      c.beginPath(); c.moveTo(0, 0);
      c.arc(0, 0, 620, (i * TAU) / 16, ((i + 0.5) * TAU) / 16);
      c.closePath(); c.fill();
    }
    c.restore();

    // Top HUD
    hud.panel(12, 8, 936, 48, 12, 'rgba(15,23,42,0.92)', '#facc15');
    txt(c, endless ? `ROUND ${round}` : `ROUND ${round}/${targetRounds}`, 96, 32, 17, '#facc15', 'center', 900);
    txt(c, `SPEED ${speedMult.toFixed(1)}×`, 245, 32, 15, '#fb923c', 'center', 900);
    // 4 Lives
    for (let i = 0; i < 4; i++) {
      drawHeart(c, 430 + i * 32, 32, 12, i < lives ? '#f43f5e' : '#334155', '#ffffff');
    }
    txt(c, `CLEARS: ${wins}`, 675, 32, 15, '#4ade80', 'center', 800);
    txt(c, `SCORE: ${score}`, 856, 32, 16, '#38bdf8', 'center', 900);

    if (phase === 'intro' || phase === 'result') {
      // Punchy WarioWare comic starburst transition screen!
      const accent = lastResult === 'fail' ? '#ef4444' : lastResult === 'speedup' ? '#facc15' : '#4ade80';
      const title = phase === 'intro' ? 'GET READY FOR MICRO MIX!' : lastResult === 'speedup' ? `SPEED UP!! ${(speedMult + 0.2).toFixed(1)}×` : lastResult === 'win' ? 'MICROGAME CLEAR!' : 'OUCH! KEEP GOING!';
      const sub = phase === 'intro' ? '10 rapid-fire 5-second microgames · 4 Lives · Don’t blink!' : `Next up: Round ${round + 1} · ${lives} Lives remaining`;
      c.save();
      c.translate(480, 270);
      c.rotate(Math.sin(time * 6) * 0.04);
      const popScale = 1 + Math.sin(phaseTimer * 9) * 0.04;
      c.scale(popScale, popScale);
      // Giant pop-art jagged starburst behind card
      c.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU + time * 0.8;
        const r = i % 2 === 0 ? 225 : 175;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.65);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.65);
      }
      c.closePath();
      c.fillStyle = accent + '30'; c.fill();
      c.strokeStyle = accent; c.lineWidth = 3; c.stroke();
      c.restore();
      hud.banner(title, sub, 1, accent);
      return;
    }

    // Active Microgame Stage Frame
    rr(c, 42, 70, 876, 392, 18, 'rgba(10,16,32,0.88)', cur.col, 3.5);
    // Giant Bouncy Command Banner Strip (slams in with WarioWare punch!)
    c.save();
    c.translate(480, 100);
    const slam = 1 + cmdPop * 0.34;
    c.scale(slam, slam);
    rr(c, -260, -24, 520, 48, 12, cur.col, '#ffffff', cmdPop > 0.2 ? 3 : 0);
    txt(c, cur.cmd, 0, 0, 26, '#0f172a', 'center', 900);
    c.restore();
    txt(c, cur.sub, 480, 140, 13, '#e2e8f0', 'center', 700);

    // Draw Microgame Contents
    if (cur.id === 'dodge') {
      // Player glowing cube
      rr(c, mg.px - 16, mg.py - 16, 32, 32, 8, '#38bdf8', '#ffffff', 2.5);
      // Falling meteors
      for (const h of mg.hazards) {
        c.fillStyle = '#ef4444'; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(h.x - 4, h.y - 4, h.r * 0.4, 0, TAU); c.fill();
      }
    } else if (cur.id === 'catch') {
      txt(c, `APPLES: ${mg.caught} / 3`, 480, 166, 16, '#facc15', 'center', 900);
      rr(c, mg.bx - 52, 376, 104, 34, 10, '#d97706', '#fef08a', 2.5);
      for (const it of mg.items) {
        if (!it.alive) continue;
        c.fillStyle = it.bomb ? '#7e22ce' : '#facc15';
        c.beginPath(); c.arc(it.x, it.y, 16, 0, TAU); c.fill();
        txt(c, it.bomb ? '✕' : '★', it.x, it.y + 1, 14, it.bomb ? '#ffffff' : '#78350f', 'center', 900);
      }
    } else if (cur.id === 'swat') {
      // Buzzing fly
      c.save();
      c.translate(mg.fx, mg.fy);
      c.fillStyle = 'rgba(255,255,255,0.75)';
      const flap = Math.sin(time * 50) * 6;
      c.beginPath(); c.ellipse(-10, -8 + flap * 0.3, 12, 6, -0.4, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(10, -8 - flap * 0.3, 12, 6, 0.4, 0, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.ellipse(0, 0, 12, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#ef4444'; c.beginPath(); c.arc(-4, -3, 3, 0, TAU); c.arc(4, -3, 3, 0, TAU); c.fill();
      c.restore();
      // Swatter reticle
      const sc = mg.smack > 0 ? 1.25 : 1;
      rr(c, mg.sx - 34 * sc, mg.sy - 34 * sc, 68 * sc, 68 * sc, 12, 'rgba(74,222,128,0.28)', '#4ade80', 3);
      txt(c, 'SWAT', mg.sx, mg.sy, 13, '#4ade80', 'center', 900);
    } else if (cur.id === 'green') {
      const gx = 160, gy = 260, gw = 640, gh = 64;
      rr(c, gx, gy, gw, gh, 14, '#1e293b', '#94a3b8', 3);
      rr(c, gx + mg.gStart * gw, gy + 4, mg.gWidth * gw, gh - 8, 8, '#22c55e', '#bbf7d0', 2);
      const nx = gx + mg.pos * gw;
      rr(c, nx - 6, gy - 14, 12, gh + 28, 6, '#facc15', '#ffffff', 2.5);
      txt(c, 'GREEN ZONE', gx + (mg.gStart + mg.gWidth / 2) * gw, gy + gh / 2, 15, '#052e16', 'center', 900);
    } else if (cur.id === 'mash') {
      const pct = mg.count / mg.goal;
      const sx = mg.shake * rand(-8, 8);
      // Giant inflating rocket-balloon!
      const rad = 34 + pct * 62;
      c.fillStyle = '#f97316'; c.beginPath(); c.arc(480 + sx, 280 - pct * 35, rad, 0, TAU); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 4; c.stroke();
      txt(c, `${mg.count} / ${mg.goal}`, 480 + sx, 280 - pct * 35, 28, '#ffffff', 'center', 900);
      hud.button(350, 392, 260, 52, 'MASH! [SPACE / CLICK]', true, '#facc15');
    } else if (cur.id === 'pop') {
      for (const b of mg.balloons) {
        if (b.popped) continue;
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(b.x, b.y + b.r); c.lineTo(b.x, b.y + b.r + 36); c.stroke();
        c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
        txt(c, String(b.id), b.x, b.y + 1, 22, '#0f172a', 'center', 900);
      }
    } else if (cur.id === 'rope') {
      // Ground & Jump Rope arc
      rr(c, 160, 372, 640, 22, 8, '#334155');
      const ropeY = 265 + Math.cos(mg.ang) * 110;
      const inFront = Math.sin(mg.ang) > 0;
      const drawRope = () => {
        c.strokeStyle = '#facc15'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(190, 265); c.quadraticCurveTo(480, ropeY, 770, 265); c.stroke();
      };
      if (!inFront) drawRope();
      // Cute bean jumper
      rr(c, 458, 314 - mg.py, 44, 58, 20, '#38bdf8', '#ffffff', 3);
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(472, 336 - mg.py, 3.5, 0, TAU); c.arc(488, 336 - mg.py, 3.5, 0, TAU); c.fill();
      if (inFront) drawRope();
      txt(c, `JUMPS: ${mg.jumps} / 3`, 480, 174, 18, '#38bdf8', 'center', 900);
    } else if (cur.id === 'balance') {
      // Balance arc gauge
      const cx = 480, cy = 380;
      c.strokeStyle = '#ef4444'; c.lineWidth = 10;
      c.beginPath(); c.arc(cx, cy, 130, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      c.strokeStyle = '#4ade80'; c.lineWidth = 12;
      c.beginPath(); c.arc(cx, cy, 130, Math.PI * 1.32, Math.PI * 1.68); c.stroke();
      // Tilting stack of plates!
      c.save();
      c.translate(cx, cy);
      c.rotate(mg.tilt * 0.9);
      c.fillStyle = '#f59e0b'; c.fillRect(-5, -150, 10, 150);
      for (let k = 0; k < 5; k++) rr(c, -44, -40 - k * 28, 88, 16, 6, k % 2 ? '#f8fafc' : '#a855f7', '#0f172a', 2);
      c.restore();
    } else if (cur.id === 'shape') {
      txt(c, 'TARGET:', 480, 174, 14, '#94a3b8', 'center', 800);
      drawShapeIcon(mg.target, 480, 224, 34, '#facc15');
      for (let i = 0; i < 4; i++) {
        const bx = 136 + i * 180, by = 304;
        rr(c, bx, by, 148, 118, 14, '#1e293b', '#14b8a6', 2.5);
        drawShapeIcon(mg.opts[i], bx + 74, by + 50, 28, '#38bdf8');
        txt(c, `[${i + 1}] ${mg.opts[i]}`, bx + 74, by + 98, 13, '#f8fafc', 'center', 900);
      }
    } else if (cur.id === 'defuse') {
      // Bomb box + 3 clickable colored wires!
      rr(c, 220, 168, 520, 56, 12, '#0f172a', '#ef4444', 2.5);
      txt(c, `CUT THE ${mg.target} WIRE NOW!`, 480, 196, 22, mg.target === 'RED' ? '#ef4444' : mg.target === 'BLUE' ? '#38bdf8' : '#4ade80', 'center', 900);
      for (let i = 0; i < 3; i++) {
        const w = mg.wires[i];
        const wy = 262 + i * 64;
        rr(c, 210, wy, 540, 44, 12, w.col, '#ffffff', 2.5);
        txt(c, `[${i + 1}] SNIP ${w.name} WIRE ✂`, 480, wy + 22, 17, '#0f172a', 'center', 900);
      }
    }

    drawFuseBar();
  }

  function pointer(type, x, y) {
    if (over) return;
    mouse = { x, y };
    if (type !== 'down' || phase !== 'play') return;

    if (cur.id === 'swat') {
      mg.smack = 1;
      g.fx('hit');
      if (dist(x, y, mg.fx, mg.fy) < 58) finishMicrogame(true);
    } else if (cur.id === 'green') {
      mg.stopped = true;
      finishMicrogame(mg.pos >= mg.gStart && mg.pos <= mg.gStart + mg.gWidth);
    } else if (cur.id === 'mash') {
      mg.count++; mg.shake = 1; g.fx('tap');
      if (mg.count >= mg.goal) finishMicrogame(true);
    } else if (cur.id === 'pop') {
      for (const b of mg.balloons) {
        if (!b.popped && dist(x, y, b.x, b.y) <= b.r + 12) {
          b.popped = true; g.fx('score'); g.burst(b.x, b.y, b.col, 12);
          if (mg.balloons.every(z => z.popped)) finishMicrogame(true);
          return;
        }
      }
    } else if (cur.id === 'rope') {
      if (mg.py <= 2) { mg.vy = 470; g.fx('jump'); }
    } else if (cur.id === 'shape') {
      for (let i = 0; i < 4; i++) {
        if (inRect(x, y, 136 + i * 180, 304, 148, 118)) {
          finishMicrogame(mg.opts[i] === mg.target);
          return;
        }
      }
    } else if (cur.id === 'defuse') {
      for (let i = 0; i < 3; i++) {
        if (inRect(x, y, 210, 262 + i * 64, 540, 44)) {
          finishMicrogame(mg.wires[i].name === mg.target);
          return;
        }
      }
    }
  }

  function key(code) {
    if (over || phase !== 'play') return;
    if (cur.id === 'swat' && (code === 'Space' || code === 'Enter')) {
      mg.smack = 1; g.fx('hit');
      if (dist(mg.sx, mg.sy, mg.fx, mg.fy) < 65) finishMicrogame(true);
    } else if (cur.id === 'green' && (code === 'Space' || code === 'Enter')) {
      mg.stopped = true;
      finishMicrogame(mg.pos >= mg.gStart && mg.pos <= mg.gStart + mg.gWidth);
    } else if (cur.id === 'mash' && (code === 'Space' || code === 'Enter')) {
      mg.count++; mg.shake = 1; g.fx('tap');
      if (mg.count >= mg.goal) finishMicrogame(true);
    } else if (cur.id === 'pop') {
      if (code >= 'Digit1' && code <= 'Digit5') {
        const b = mg.balloons[Number(code[5]) - 1];
        if (b && !b.popped) {
          b.popped = true; g.fx('score'); g.burst(b.x, b.y, b.col, 12);
          if (mg.balloons.every(z => z.popped)) finishMicrogame(true);
        }
      } else if (code === 'Space') {
        const b = mg.balloons.find(z => !z.popped);
        if (b) {
          b.popped = true; g.fx('score'); g.burst(b.x, b.y, b.col, 12);
          if (mg.balloons.every(z => z.popped)) finishMicrogame(true);
        }
      }
    } else if (cur.id === 'rope' && (code === 'Space' || code === 'ArrowUp' || code === 'KeyW')) {
      if (mg.py <= 2) { mg.vy = 470; g.fx('jump'); }
    } else if (cur.id === 'shape' && code >= 'Digit1' && code <= 'Digit4') {
      finishMicrogame(mg.opts[Number(code[5]) - 1] === mg.target);
    } else if (cur.id === 'defuse' && code >= 'Digit1' && code <= 'Digit3') {
      finishMicrogame(mg.wires[Number(code[5]) - 1].name === mg.target);
    }
  }

  return { update, draw, pointer, key };
}

registerGame({
  id: 'party',
  title: 'Micro Mix',
  cat: 'Arcade',
  counterpart: 'WarioWare',
  create: createParty,
  description: 'Survive rapid-fire 5-second microgames chained back-to-back! Dodge meteors, swat flies, pop balloons, jump rope, balance plates, match shapes & defuse bombs as the BPM accelerates!',
  guide: 'WASD / Arrows / Mouse|Steer & aim,Space / Click|Action / Mash / Jump / Stop,1–5|Quick-pick Balloon / Shape / Wire',
  modes: ['Turbo Mix', 'Endless Frenzy'],
  modeDetails: [
    'Clear a 20-round accelerating microgame marathon with 4 lives to win the Turbo Mix Trophy!',
    'Survive an infinite accelerating WarioWare frenzy for maximum streak and score!'
  ],
  mastery: [
    'Read the giant command banner instantly — every 5 rounds boosts game speed by +20%!',
    'Clear 5 microgames.',
    'Clear 12 microgames.',
    'Beat the 20-round Turbo Mix (or clear 25 microgames in Endless Frenzy)!'
  ],
  playTips: 'Keep one hand on WASD/Space and the other on your mouse (or use number keys 1–5 for Pop Balloons, Match Shape, and Defuse!). Faster clears earn extra bonus points on every single microgame.',
  aliases: 'party micro mix warioware minigames fast reflex rapid fire arcade bomb fuse comedy',
  soundBank: 8,
  controller: ['Space', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    h.sky('#be185d', '#7e22ce', '#1e1b4b');
    // Pop-art yellow/cyan comic rays
    for (let i = 0; i < 12; i++) {
      const a1 = (i * Math.PI * 2) / 12, a2 = a1 + 0.22;
      h.path([300, 165, 300 + Math.cos(a1) * 380, 165 + Math.sin(a1) * 380, 300 + Math.cos(a2) * 380, 165 + Math.sin(a2) * 380], i % 2 ? '#facc1526' : '#22d3ee24');
    }
    // Giant Cartoon Ticking Fuse Bomb center
    h.place(300, 178 + h.float * 4, 1.1, h.tilt * 0.06, () => {
      h.glow(0, 0, 110, '#facc15aa');
      h.dot(0, 10, 68, '#0f172a');
      h.dot(-22, -12, 16, '#334155');
      h.rr(h.c, -18, -68, 36, 20, 6, '#475569');
      // Sparking fuse curve
      h.line(0, -68, 42, -104, '#f59e0b', 8);
      h.sparkle(46, -106, 24, '#fef08a');
      h.sparkle(46, -106, 12, '#ef4444');
      h.txt(h.c, 'GO!', 0, 14, 42, '#facc15', 'center', 900);
    });
    // Colorful microgame balloons & star badges
    h.dot(118, 126 - h.float * 4, 30, '#38bdf8');
    h.dot(486, 134 + h.float * 3, 28, '#4ade80');
    h.dot(134, 244 + h.float * 3, 24, '#f43f5e');
    h.dot(468, 248 - h.float * 3, 26, '#facc15');
    h.sparkle(118, 126 - h.float * 4, 10, '#ffffff');
    h.sparkle(486, 134 + h.float * 3, 10, '#ffffff');
  }
});

})();
