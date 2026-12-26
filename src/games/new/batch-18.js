// New Games Batch 18 — Authentic Real-World Sports (10 Studio-Grade Games)
(() => {
 'use strict';

 // === Shared Private Sports Broadcast & Visual Helpers ===
 const TAU = Math.PI * 2;
 const lerp = (a, b, t) => a + (b - a) * t;
 const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

 function fmtClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return (m > 0 ? m + ':' + String(Math.floor(r)).padStart(2, '0') : String(Math.floor(r)).padStart(2, '0')) + '.' + String(Math.floor((r % 1) * 100)).padStart(2, '0');
 }

 function playFanfare(g, kind) {
  if (kind === 'charge') {
   g.chord?.([60, 64, 67], 0.14, 'sawtooth', 0.10);
   g.note?.(72, 0.28, 'triangle', 0.18);
  } else if (kind === 'victory') {
   g.chord?.([60, 64, 67, 72], 0.36, 'triangle', 0.16);
   g.note?.(76, 0.32, 'triangle', 0.16);
  } else if (kind === 'gong') {
   g.chord?.([43, 50, 55, 62], 0.44, 'triangle', 0.20);
   g.note?.(38, 0.46, 'sine', 0.18);
  } else if (kind === 'sweet') {
   g.chord?.([67, 71, 74, 79], 0.22, 'triangle', 0.15);
  } else if (kind === 'whistle') {
   g.note?.(88, 0.14, 'sine', 0.14);
   g.note?.(91, 0.18, 'sine', 0.12);
  } else if (kind === 'bell') {
   g.chord?.([72, 79, 84], 0.32, 'triangle', 0.18);
  }
 }

 function drawBroadcastBug(c, x, y, w, h, leftTag, leftVal, rightTag, rightVal, accent = '#38bdf8', centerText = '') {
  c.save();
  rr(c, x, y + 3, w, h, 10, 'rgba(0,0,0,0.46)');
  const bg = c.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#16233d');
  bg.addColorStop(0.5, '#0e172c');
  bg.addColorStop(1, '#070d1b');
  rr(c, x, y, w, h, 10, bg, 'rgba(255,255,255,0.22)', 1.4);
  // Subtle top TV broadcast glass highlight
  rr(c, x + 8, y + 2, w - 16, h * 0.28, 4, 'rgba(255,255,255,0.06)');
  rr(c, x + 2, y + 3, 5, h - 6, 3, accent);
  txt(c, leftTag, x + 16, y + h * 0.33, 11, '#94a3b8', 'left', 800);
  txt(c, String(leftVal), x + 16, y + h * 0.72, 18, '#f8fafc', 'left', 900);
  if (centerText) {
   rr(c, x + w * 0.38, y + 6, w * 0.24, h - 12, 7, 'rgba(255,255,255,0.09)', accent + '66', 1.1);
   txt(c, centerText, x + w * 0.5, y + h * 0.52, 13, accent, 'center', 900);
  }
  if (rightTag || rightVal !== undefined) {
   txt(c, rightTag, x + w - 14, y + h * 0.33, 11, '#94a3b8', 'right', 800);
   txt(c, String(rightVal ?? ''), x + w - 14, y + h * 0.72, 18, accent, 'right', 900);
  }
  c.restore();
 }

 function drawCallout(c, text, sub, timer, maxTime, accent = '#f5b841', yCenter = 225) {
  if (timer <= 0 || !text) return;
  const p = clamp(timer / maxTime, 0, 1);
  const alpha = p < 0.2 ? p / 0.2 : p > 0.88 ? (1 - p) / 0.12 : 1;
  const sc = p > 0.86 ? 1 + (p - 0.86) * 2.4 : 1;
  c.save();
  c.globalAlpha = clamp(alpha, 0, 1);
  c.translate(480, yCenter);
  c.scale(sc, sc);
  const bw = Math.max(330, text.length * 22 + 76);
  const bh = sub ? 96 : 68;
  rr(c, -bw / 2, -bh / 2 + 5, bw, bh, 16, 'rgba(0,0,0,0.52)');
  const g = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
  g.addColorStop(0, 'rgba(15,25,46,0.96)');
  g.addColorStop(1, 'rgba(6,11,24,0.97)');
  rr(c, -bw / 2, -bh / 2, bw, bh, 16, g, accent, 3);
  rr(c, -bw / 2 + 10, -bh / 2 + 4, bw - 20, 14, 6, 'rgba(255,255,255,0.07)');
  txt(c, text, 0, sub ? -12 : 2, 32, accent, 'center', 900);
  if (sub) txt(c, sub, 0, 24, 16, '#e2e8f0', 'center', 700);
  c.restore();
 }

 function drawCrowdStrip(c, x, y, w, h, t, rows = 4, palette = ['#ef4444', '#38bdf8', '#f59e0b', '#f8fafc', '#22c55e', '#a855f7'], hype = 0) {
  c.save();
  c.fillStyle = '#0c1324';
  c.fillRect(x, y, w, h);
  const rowH = h / rows;
  const waveSpeed = hype > 0 ? 7.8 : 2.6;
  for (let r = 0; r < rows; r++) {
   c.fillStyle = r % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.24)';
   c.fillRect(x, y + r * rowH, w, rowH);
   const step = 11;
   for (let i = 0; i < w / step; i++) {
    const seed = (r * 97 + i * 31) % 100;
    const wave = Math.sin(t * waveSpeed - i * 0.24 + r * 0.35);
    const cheerLift = hype > 0 ? Math.max(0, wave) * (4.5 + hype * 3.5) : (Math.sin(t * 5.2 + seed) > 0.72 ? 2.2 : 0);
    const cx = x + i * step + 5;
    const cy = y + r * rowH + rowH * 0.64 - cheerLift;
    c.fillStyle = palette[(i + r * 3 + seed) % palette.length];
    c.beginPath();
    c.arc(cx, cy - 3.5, 2.8, 0, TAU);
    c.fill();
    c.fillRect(cx - 3.5, cy - 0.5, 7, 5);
    // Arms raised in Mexican stadium wave on hype!
    if (hype > 0 && wave > 0.45) {
     c.fillRect(cx - 5, cy - 4, 2, 4);
     c.fillRect(cx + 3, cy - 4, 2, 4);
    }
   }
  }
  // Stadium Camera Flashbulbs popping across the stands!
  const bulbCount = hype > 0 ? 14 : 4;
  for (let f = 0; f < bulbCount; f++) {
   const bucket = Math.floor(t * (hype > 0 ? 11 : 4.5) + f * 3.7);
   const phase = (t * (hype > 0 ? 11 : 4.5) + f * 3.7) % 1;
   if (phase < 0.28) {
    const a = (1 - phase / 0.28) * (hype > 0 ? 0.95 : 0.68);
    const fx = x + ((bucket * 197 + f * 83) % Math.max(20, Math.floor(w - 16))) + 8;
    const fy = y + ((bucket * 131 + f * 59) % Math.max(12, Math.floor(h - 10))) + 5;
    c.globalAlpha = a;
    const rad = hype > 0 ? 11 : 7;
    const fg = c.createRadialGradient(fx, fy, 0.5, fx, fy, rad);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.45, 'rgba(224,242,254,0.75)');
    fg.addColorStop(1, 'rgba(224,242,254,0)');
    c.fillStyle = fg;
    c.fillRect(fx - rad, fy - rad, rad * 2, rad * 2);
   }
  }
  c.restore();
 }

 // =========================================================================
 // 1. GOLF — Fairway Pro (PGA Tour Golf)
 // =========================================================================
 function createGolf(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const quickMode = g.mode === 1;

  const CLUBS = [
   { key: '1', name: 'Driver', short: 'DR', maxYds: 265, loft: 0.44, roll: 0.986, spin: 0.4, roughPen: 0.66, sandPen: 0.45, color: '#ef4444' },
   { key: '2', name: '3-Wood', short: '3W', maxYds: 220, loft: 0.52, roll: 0.982, spin: 0.6, roughPen: 0.76, sandPen: 0.55, color: '#f97316' },
   { key: '3', name: '7-Iron', short: '7I', maxYds: 162, loft: 0.74, roll: 0.968, spin: 0.85, roughPen: 0.86, sandPen: 0.72, color: '#38bdf8' },
   { key: '4', name: 'Wedge', short: 'PW', maxYds: 98, loft: 1.05, roll: 0.942, spin: 1.0, roughPen: 0.94, sandPen: 0.92, color: '#22c55e' },
   { key: '5', name: 'Putter', short: 'PT', maxYds: 48, loft: 0.0, roll: 0.984, spin: 0.0, roughPen: 0.55, sandPen: 0.3, color: '#f5b841' }
  ];

  // 9 distinct hand-crafted championship holes in playfield space (x: 30..670, y: 36..430)
  const ALL_HOLES = [
   {
    num: 1, name: 'Pinecrest Opener', par: 4, yards: 390,
    tee: [92, 348], pin: [586, 134],
    fairway: [[165, 320, 82, 46, -0.38], [290, 266, 108, 54, -0.36], [426, 206, 112, 56, -0.35], [534, 158, 72, 46, -0.34]],
    green: { x: 582, y: 136, rx: 56, ry: 40, ang: -0.3, sx: -0.09, sy: 0.05 },
    bunkers: [{ x: 512, y: 112, rx: 32, ry: 17, ang: -0.4 }, { x: 356, y: 288, rx: 34, ry: 18, ang: -0.2 }],
    waters: [],
    trees: [[120, 220, 22], [185, 195, 24], [250, 165, 20], [310, 128, 25], [220, 385, 24], [390, 335, 23], [485, 285, 26], [625, 228, 22]]
   },
   {
    num: 2, name: 'Lagoon Island', par: 3, yards: 165,
    tee: [115, 345], pin: [538, 174],
    fairway: [[148, 332, 62, 42, -0.35]],
    green: { x: 534, y: 178, rx: 64, ry: 46, ang: -0.15, sx: 0.06, sy: 0.08 },
    bunkers: [{ x: 472, y: 214, rx: 28, ry: 15, ang: -0.5 }, { x: 582, y: 136, rx: 24, ry: 14, ang: 0.3 }],
    waters: [{ x: 410, y: 222, rx: 196, ry: 138, ang: -0.12 }],
    trees: [[86, 232, 22], [166, 208, 20], [188, 398, 22], [636, 94, 24], [642, 276, 21]]
   },
   {
    num: 3, name: 'Dogleg Oaks', par: 4, yards: 425,
    tee: [108, 372], pin: [596, 252],
    fairway: [[138, 305, 58, 86, 0.22], [198, 198, 72, 76, 0.55], [318, 152, 98, 54, 0.14], [456, 196, 94, 52, 0.35]],
    green: { x: 588, y: 254, rx: 56, ry: 42, ang: 0.2, sx: -0.07, sy: -0.06 },
    bunkers: [{ x: 520, y: 274, rx: 30, ry: 17, ang: 0.4 }, { x: 266, y: 98, rx: 32, ry: 15, ang: 0.1 }],
    waters: [],
    trees: [[275, 254, 27], [326, 266, 28], [374, 282, 26], [308, 326, 25], [228, 326, 24], [426, 330, 26], [486, 108, 22], [585, 134, 23]]
   },
   {
    num: 4, name: 'Canyon Ridge', par: 5, yards: 545,
    tee: [76, 368], pin: [614, 102],
    fairway: [[154, 344, 86, 46, -0.25], [266, 300, 88, 48, -0.45], [386, 222, 92, 48, -0.5], [508, 154, 86, 46, -0.4]],
    green: { x: 608, y: 106, rx: 52, ry: 38, ang: -0.35, sx: -0.08, sy: 0.08 },
    bunkers: [{ x: 544, y: 90, rx: 30, ry: 16, ang: -0.3 }, { x: 440, y: 248, rx: 28, ry: 16, ang: -0.4 }],
    waters: [{ x: 332, y: 264, rx: 28, ry: 96, ang: 0.85 }],
    trees: [[126, 244, 24], [198, 212, 23], [260, 162, 24], [462, 306, 25], [552, 240, 26], [244, 398, 23]]
   },
   {
    num: 5, name: 'Dune Links', par: 3, yards: 192,
    tee: [110, 236], pin: [576, 222],
    fairway: [[160, 236, 65, 38, 0], [340, 230, 96, 42, -0.04]],
    green: { x: 572, y: 224, rx: 58, ry: 44, ang: 0.06, sx: 0.09, sy: -0.07 },
    bunkers: [{ x: 500, y: 178, rx: 32, ry: 18, ang: -0.3 }, { x: 506, y: 274, rx: 34, ry: 18, ang: 0.25 }, { x: 616, y: 276, rx: 28, ry: 15, ang: -0.3 }, { x: 344, y: 172, rx: 34, ry: 16, ang: 0.1 }],
    waters: [{ x: 345, y: 345, rx: 145, ry: 48, ang: -0.05 }],
    trees: [[144, 128, 20], [228, 114, 22], [442, 102, 21], [198, 355, 22]]
   },
   {
    num: 6, name: 'Twin Lakes', par: 4, yards: 412,
    tee: [94, 356], pin: [586, 124],
    fairway: [[176, 336, 86, 46, -0.12], [322, 326, 98, 46, -0.15], [454, 260, 88, 52, -0.72], [532, 176, 74, 46, -0.58]],
    green: { x: 582, y: 128, rx: 56, ry: 40, ang: -0.4, sx: -0.05, sy: 0.09 },
    bunkers: [{ x: 518, y: 108, rx: 28, ry: 16, ang: -0.2 }, { x: 402, y: 348, rx: 30, ry: 16, ang: -0.2 }],
    waters: [{ x: 312, y: 184, rx: 118, ry: 68, ang: -0.32 }, { x: 576, y: 294, rx: 76, ry: 56, ang: 0.2 }],
    trees: [[104, 214, 24], [166, 146, 25], [244, 92, 22], [430, 96, 24]]
   },
   {
    num: 7, name: 'Cypress Bend', par: 5, yards: 568,
    tee: [582, 372], pin: [112, 114],
    fairway: [[494, 356, 96, 48, 0.14], [358, 316, 96, 50, 0.35], [244, 238, 92, 50, 0.6], [164, 158, 76, 48, 0.55]],
    green: { x: 114, y: 116, rx: 58, ry: 42, ang: 0.45, sx: 0.08, sy: 0.06 },
    bunkers: [{ x: 184, y: 102, rx: 32, ry: 16, ang: 0.4 }, { x: 348, y: 368, rx: 34, ry: 16, ang: 0.1 }],
    waters: [{ x: 144, y: 324, rx: 112, ry: 74, ang: 0.42 }],
    trees: [[482, 246, 26], [420, 188, 26], [356, 134, 25], [286, 102, 23], [592, 268, 25], [612, 180, 24]]
   },
   {
    num: 8, name: 'Whispering Pines', par: 4, yards: 440,
    tee: [86, 234], pin: [604, 232],
    fairway: [[176, 234, 96, 40, 0], [326, 234, 114, 42, 0], [478, 234, 98, 44, 0]],
    green: { x: 598, y: 232, rx: 54, ry: 44, ang: 0, sx: -0.09, sy: -0.05 },
    bunkers: [{ x: 536, y: 184, rx: 30, ry: 16, ang: -0.2 }, { x: 536, y: 282, rx: 30, ry: 16, ang: 0.2 }, { x: 334, y: 182, rx: 28, ry: 14, ang: 0 }],
    waters: [],
    trees: [[168, 150, 24], [242, 146, 26], [396, 144, 25], [468, 148, 24], [170, 316, 25], [256, 322, 26], [344, 320, 26], [430, 318, 25], [642, 146, 23], [644, 318, 23]]
   },
   {
    num: 9, name: 'Championship 18th', par: 5, yards: 560,
    tee: [94, 374], pin: [592, 118],
    fairway: [[178, 354, 92, 46, -0.22], [306, 304, 100, 48, -0.4], [428, 224, 98, 48, -0.52], [530, 156, 78, 46, -0.48]],
    green: { x: 588, y: 120, rx: 58, ry: 42, ang: -0.4, sx: -0.07, sy: 0.08 },
    bunkers: [{ x: 520, y: 98, rx: 32, ry: 16, ang: -0.35 }, { x: 356, y: 230, rx: 30, ry: 16, ang: -0.4 }],
    waters: [{ x: 526, y: 286, rx: 122, ry: 82, ang: -0.3 }],
    trees: [[124, 260, 23], [198, 212, 25], [276, 160, 25], [362, 112, 24], [250, 396, 22]],
    gallery: true
   }
  ];

  const holes = quickMode ? [ALL_HOLES[0], ALL_HOLES[1], ALL_HOLES[8]] : ALL_HOLES;
  let holeIdx = 0;
  let hole = holes[0];
  let pxPerYd = 1;
  let windSpd = 0, windAng = 0;
  let ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  let safePos = { x: 0, y: 0 };
  let strokes = 0;
  let clubIdx = 0;
  let aimAng = 0;
  let phase = 'aim'; // 'aim' | 'power' | 'acc' | 'flight' | 'holeEnd'
  let meterVal = 0, meterDir = 1, lockedPower = 0, lockedAcc = 0;
  let scores = new Array(holes.length).fill(0);
  let totalPoints = 0;
  let sweetStreak = 0;
  let gotBirdie = false, gotEagle = false;
  let trail = [];
  let banner = { text: '', sub: '', t: 0, max: 1.8, col: '#f5b841' };
  let holeEndTimer = 0;
  let time = 0;
  let draggingAim = false;
  let lastShotYds = 0;
  let shotOrigin = { x: 0, y: 0 };
  let ended = false;

  function inEllipse(px, py, ex, ey, rx, ry, ang = 0) {
   const dx = px - ex, dy = py - ey;
   const ca = Math.cos(-ang), sa = Math.sin(-ang);
   const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
   return (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1;
  }

  function surfaceAt(x, y) {
   const gr = hole.green;
   if (inEllipse(x, y, gr.x, gr.y, gr.rx, gr.ry, gr.ang)) return 'green';
   for (const b of hole.bunkers) if (inEllipse(x, y, b.x, b.y, b.rx, b.ry, b.ang)) return 'bunker';
   for (const w of hole.waters) if (inEllipse(x, y, w.x, w.y, w.rx, w.ry, w.ang)) return 'water';
   for (const f of hole.fairway) if (inEllipse(x, y, f[0], f[1], f[2], f[3], f[4])) return 'fairway';
   if (dist(x, y, hole.tee[0], hole.tee[1]) < 24) return 'tee';
   return 'rough';
  }

  function autoClub() {
   const surf = surfaceAt(ball.x, ball.y);
   if (surf === 'green') { clubIdx = 4; return; }
   const ydsLeft = dist(ball.x, ball.y, hole.pin[0], hole.pin[1]) / pxPerYd;
   if (surf === 'bunker') { clubIdx = ydsLeft > 110 ? 2 : 3; return; }
   if (ydsLeft <= 32 && surf === 'fairway') { clubIdx = 4; return; }
   if (ydsLeft <= 96) clubIdx = 3;
   else if (ydsLeft <= 162) clubIdx = 2;
   else if (ydsLeft <= 222) clubIdx = 1;
   else clubIdx = 0;
  }

  function loadHole(idx) {
   holeIdx = idx;
   hole = holes[idx];
   pxPerYd = dist(hole.tee[0], hole.tee[1], hole.pin[0], hole.pin[1]) / hole.yards;
   ball = { x: hole.tee[0], y: hole.tee[1], z: 0, vx: 0, vy: 0, vz: 0 };
   safePos = { x: ball.x, y: ball.y };
   strokes = 0;
   trail = [];
   windSpd = Math.round(rand(2, hole.par === 3 ? 13 : 11));
   windAng = rand(0, TAU);
   aimAng = Math.atan2(hole.pin[1] - ball.y, hole.pin[0] - ball.x);
   autoClub();
   phase = 'aim';
   meterVal = 0;
   banner = { text: `HOLE ${idx + 1} · PAR ${hole.par}`, sub: `${hole.name} · ${hole.yards} YDS`, t: 1.5, max: 1.5, col: '#38bdf8' };
  }

  function triggerSwingClick() {
   if (ended) return;
   if (phase === 'holeEnd') {
    if (holeEndTimer < 1.2) advanceHole();
    return;
   }
   if (phase === 'aim') {
    phase = 'power';
    meterVal = 0;
    meterDir = 1;
    g.fx('click');
   } else if (phase === 'power') {
    lockedPower = clamp(meterVal, 0.08, 1.08);
    phase = 'acc';
    meterDir = -1;
    g.fx('tap');
   } else if (phase === 'acc') {
    lockedAcc = meterVal - 0.16; // 0.16 is sweet spot center
    launchShot();
   }
  }

  function launchShot() {
   const club = CLUBS[clubIdx];
   const surf = surfaceAt(ball.x, ball.y);
   safePos = { x: ball.x, y: ball.y };
   shotOrigin = { x: ball.x, y: ball.y };
   strokes++;

   const sweetTol = clubIdx === 4 ? 0.048 : 0.040;
   const sweet = Math.abs(lockedAcc) <= sweetTol;
   if (sweet) {
    sweetStreak++;
    g.popup(ball.x, ball.y - 24, sweetStreak >= 2 ? `PURE STRIKE ×${sweetStreak}!` : 'SWEET SPOT!', '#f5b841');
    g.burst(ball.x, ball.y, '#f5b841', 15);
    g.ring?.(ball.x, ball.y, '#f5b841', 34);
    playFanfare(g, 'sweet');
    totalPoints += 65 + sweetStreak * 25;
    g.score(totalPoints);
   } else {
    sweetStreak = 0;
   }

   let surfPen = 1;
   if (surf === 'rough') surfPen = club.roughPen;
   else if (surf === 'bunker') surfPen = club.sandPen;

   // Accuracy error bends shot angle and slightly reduces power
   const errMag = Math.abs(lockedAcc);
   const angleErr = lockedAcc * (clubIdx === 4 ? 0.36 : (0.90 + (4 - clubIdx) * 0.22));
   const accPowerPen = sweet ? 1.03 : clamp(1 - errMag * 0.45, 0.68, 1);

   const finalAng = aimAng + angleErr;
   const targetYds = club.maxYds * lockedPower * surfPen * accPowerPen;
   const targetPx = targetYds * pxPerYd;

   if (clubIdx === 4) {
    // Putter: pure ground roll tuned so 100% power rolls ~48 yds
    const rollSpeed = Math.sqrt(Math.max(10, targetPx * 2.15));
    ball.vx = Math.cos(finalAng) * rollSpeed * 1.16;
    ball.vy = Math.sin(finalAng) * rollSpeed * 1.16;
    ball.vz = 0;
    ball.z = 0;
    g.fx('tap');
    g.note?.(70, 0.06, 'sine', 0.14);
   } else {
    // 3D airborne trajectory: range = v_horiz * (2 * vz / grav)
    const grav = 380;
    const carryFrac = clubIdx === 0 ? 0.78 : clubIdx === 1 ? 0.82 : clubIdx === 2 ? 0.89 : 0.94;
    const carryPx = targetPx * carryFrac;
    const flightT = clamp(Math.sqrt(carryPx / 95) * (0.65 + club.loft * 0.48), 0.55, 2.65);
    const vHoriz = carryPx / flightT;
    ball.vx = Math.cos(finalAng) * vHoriz;
    ball.vy = Math.sin(finalAng) * vHoriz;
    ball.vz = 0.5 * grav * flightT;
    ball.z = 0.5;
    g.fx('hit');
    if (sweet && clubIdx === 0) g.hitstop?.(0.04);
    // Authentic turf divot chunks or bunker sand blast!
    if (surf === 'bunker') {
     g.burst(ball.x, ball.y, '#fde68a', 24);
     g.burst(ball.x, ball.y, '#d97706', 10);
    } else {
     g.burst(ball.x, ball.y, '#4ade80', 14);
     g.burst(ball.x, ball.y, '#166534', 9);
    }
   }

   trail = [{ x: ball.x, y: ball.y, z: ball.z }];
   phase = 'flight';
  }

  function holeOut() {
   scores[holeIdx] = strokes;
   const diff = strokes - hole.par;
   let label = 'PAR', col = '#38bdf8', pts = 400;
   if (strokes === 1) { label = 'HOLE-IN-ONE!!'; col = '#f5b841'; pts = 2500; gotBirdie = true; gotEagle = true; }
   else if (diff <= -3) { label = 'ALBATROSS!!'; col = '#f5b841'; pts = 2000; gotBirdie = true; gotEagle = true; }
   else if (diff === -2) { label = 'EAGLE!'; col = '#f5b841'; pts = 1300; gotBirdie = true; gotEagle = true; }
   else if (diff === -1) { label = 'BIRDIE!'; col = '#22c55e'; pts = 780; gotBirdie = true; }
   else if (diff === 0) { label = 'PAR'; col = '#38bdf8'; pts = 420; }
   else if (diff === 1) { label = 'BOGEY'; col = '#f97316'; pts = 200; }
   else { label = diff === 2 ? 'DOUBLE BOGEY' : `+${diff} OVER`; col = '#ef4444'; pts = 80; }

   totalPoints += pts;
   g.score(totalPoints);
   g.fx(diff <= -1 ? 'clear' : 'score');
   g.burst(hole.pin[0], hole.pin[1], col, diff <= -1 ? 42 : 20);
   g.ring?.(hole.pin[0], hole.pin[1], col, diff <= -1 ? 82 : 52);
   if (diff <= -1) {
    g.hitstop?.(diff <= -2 ? 0.11 : 0.07);
    g.flash?.(col, diff <= -2 ? 0.30 : 0.18);
    g.ring?.(hole.pin[0], hole.pin[1], '#ffffff', 46);
    playFanfare(g, diff <= -2 ? 'victory' : 'sweet');
   } else if (diff === 0) {
    playFanfare(g, 'bell');
   }
   if (gotBirdie) g.medal(0);
   if (gotEagle) g.medal(2);

   banner = { text: label, sub: `${strokes} stroke${strokes === 1 ? '' : 's'} on Par ${hole.par} (+${pts})`, t: 2.1, max: 2.1, col };
   phase = 'holeEnd';
   holeEndTimer = 2.0;
  }

  function advanceHole() {
   if (holeIdx + 1 < holes.length) {
    loadHole(holeIdx + 1);
   } else {
    finishRound();
   }
  }

  function finishRound() {
   if (ended) return;
   ended = true;
   const totPar = holes.reduce((a, h) => a + h.par, 0);
   const totStr = scores.reduce((a, s) => a + s, 0);
   const rel = totStr - totPar;
   if (rel <= 0) {
    totalPoints += Math.max(300, (1 - rel) * 450);
    g.score(totalPoints);
   }
   if (rel <= (quickMode ? 0 : 1)) g.medal(1);
   if (rel <= (quickMode ? -2 : -3) || gotEagle) g.medal(2);
   const relStr = rel === 0 ? 'EVEN PAR' : rel < 0 ? `${rel} UNDER PAR` : `+${rel} OVER PAR`;
   g.over(rel <= 0 ? 'Championship Finish!' : 'Clubhouse Complete', `${totStr} strokes (${relStr}) across ${holes.length} holes`);
  }

  loadHole(0);

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (ended) return;

   if (phase === 'aim') {
    const fine = g.down('ShiftLeft') || g.down('ShiftRight') ? 0.35 : 1;
    const turn = (Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA')));
    if (turn) aimAng += turn * 1.45 * fine * dt;
   } else if (phase === 'power') {
    const spd = clubIdx === 4 ? 0.68 : 0.96;
    meterVal += spd * dt;
    if (meterVal >= 1.08) {
     meterVal = 1.08;
     lockedPower = 1.08;
     phase = 'acc';
     meterDir = -1;
    }
   } else if (phase === 'acc') {
    const spd = clubIdx === 4 ? 0.78 : 1.12;
    meterVal -= spd * dt;
    if (meterVal <= 0) {
     meterVal = 0;
     lockedAcc = -0.16;
     launchShot();
    }
   } else if (phase === 'flight') {
    const grav = 380;
    const club = CLUBS[clubIdx];
    const airborne = ball.z > 0.01;
    if (airborne) {
     const wForce = windSpd * 3.1 * (clubIdx === 0 ? 1.15 : clubIdx === 3 ? 0.95 : 1);
     ball.vx += Math.cos(windAng) * wForce * dt;
     ball.vy += Math.sin(windAng) * wForce * dt;
     ball.vz -= grav * dt;
     ball.z += ball.vz * dt;

     // Tree canopy collision if low enough
     for (const [trx, try_, trr] of hole.trees) {
      if (ball.z < 52 && dist(ball.x, ball.y, trx, try_) < trr + 3) {
       ball.vx *= -0.25;
       ball.vy *= -0.25;
       ball.vz = Math.min(ball.vz, 30);
       g.fx('hit');
       g.burst(ball.x, ball.y, '#4ade80', 10);
       g.popup(ball.x, ball.y - 16, 'TIMBER!', '#86efac');
       break;
      }
     }

     if (ball.z <= 0) {
      ball.z = 0;
      const surf = surfaceAt(ball.x, ball.y);
      if (surf === 'water') {
       handleWaterHazard();
       return;
      }
      const bounce = surf === 'bunker' ? 0.14 : surf === 'rough' ? 0.32 : surf === 'green' ? 0.4 : 0.5;
      if (Math.abs(ball.vz) > 42) {
       ball.vz = -ball.vz * bounce;
       ball.vx *= surf === 'bunker' ? 0.34 : (0.72 - club.spin * 0.14);
       ball.vy *= surf === 'bunker' ? 0.34 : (0.72 - club.spin * 0.14);
       g.fx('tap');
       g.burst(ball.x, ball.y, surf === 'bunker' ? '#fde68a' : '#ffffff', 6);
      } else {
       ball.vz = 0;
      }
     }
    } else {
     // Rolling on ground
     const surf = surfaceAt(ball.x, ball.y);
     if (surf === 'water') {
      handleWaterHazard();
      return;
     }
     if (surf === 'green') {
      // Subtle putting slope break
      ball.vx += hole.green.sx * 48 * dt;
      ball.vy += hole.green.sy * 48 * dt;
     }
     const drag = surf === 'bunker' ? 0.85 : surf === 'rough' ? 0.92 : surf === 'green' ? 0.976 : club.roll;
     const damp = Math.pow(drag, dt * 60);
     ball.vx *= damp;
     ball.vy *= damp;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Out-of-bounds playfield containment
    if (ball.x < 24 || ball.x > 676 || ball.y < 24 || ball.y > 438) {
     ball.x = clamp(ball.x, 28, 672);
     ball.y = clamp(ball.y, 28, 434);
     ball.vx *= -0.45;
     ball.vy *= -0.45;
    }

    // Record flight trail
    if (trail.length === 0 || dist(ball.x, ball.y, trail[trail.length - 1].x, trail[trail.length - 1].y) > 5) {
     trail.push({ x: ball.x, y: ball.y, z: ball.z });
     if (trail.length > 90) trail.shift();
    }

    // Cup check
    const speed = Math.hypot(ball.vx, ball.vy);
    const dPin = dist(ball.x, ball.y, hole.pin[0], hole.pin[1]);
    if (ball.z < 5 && dPin < 12.5) {
     if (speed < 135) {
      ball.x = hole.pin[0];
      ball.y = hole.pin[1];
      ball.vx = ball.vy = ball.vz = 0;
      holeOut();
      return;
     } else if (dPin < 8) {
      // Lip out!
      ball.vx *= 0.55;
      ball.vy *= 0.55;
      g.popup(hole.pin[0], hole.pin[1] - 18, 'LIP OUT!', '#fb923c');
      g.fx('click');
     }
    }

    // Check stopped
    if (ball.z <= 0.01 && speed < 4.5) {
     ball.vx = ball.vy = ball.vz = 0;
     lastShotYds = Math.round(dist(shotOrigin.x, shotOrigin.y, ball.x, ball.y) / pxPerYd);
     if (strokes >= hole.par + 4) {
      // Max stroke limit (pick up ball cleanly)
      holeOut();
      return;
     }
     aimAng = Math.atan2(hole.pin[1] - ball.y, hole.pin[0] - ball.x);
     autoClub();
     phase = 'aim';
    }
   } else if (phase === 'holeEnd') {
    holeEndTimer -= dt;
    if (holeEndTimer <= 0) advanceHole();
   }
  }

  function handleWaterHazard() {
   g.fx('boom');
   g.burst(ball.x, ball.y, '#38bdf8', 22);
   g.ring?.(ball.x, ball.y, '#bae6fd', 38);
   strokes++; // +1 water penalty
   g.popup(ball.x, ball.y - 20, 'WATER! +1 PENALTY', '#38bdf8');
   ball = { x: safePos.x, y: safePos.y, z: 0, vx: 0, vy: 0, vz: 0 };
   trail = [];
   if (strokes >= hole.par + 4) {
    holeOut();
    return;
   }
   aimAng = Math.atan2(hole.pin[1] - ball.y, hole.pin[0] - ball.x);
   autoClub();
   phase = 'aim';
  }

  function drawEllipse(x, y, rx, ry, ang, fill, stroke, lw = 2) {
   c.save();
   c.translate(x, y);
   c.rotate(ang);
   c.beginPath();
   c.ellipse(0, 0, rx, ry, 0, 0, TAU);
   if (fill) { c.fillStyle = fill; c.fill(); }
   if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
   c.restore();
  }

  function draw() {
   // 1. Deep rough turf background
   const bg = c.createLinearGradient(0, 0, 700, 460);
   bg.addColorStop(0, '#144926');
   bg.addColorStop(1, '#0e361c');
   c.fillStyle = bg;
   c.fillRect(0, 0, 700, 456);

   // Subtle mowed rough stripes
   c.fillStyle = 'rgba(255,255,255,0.035)';
   for (let x = 0; x < 700; x += 26) c.fillRect(x, 0, 13, 456);

   // 2. Water hazards with shimmering ripples
   for (const w of hole.waters) {
    drawEllipse(w.x, w.y, w.rx + 5, w.ry + 5, w.ang, '#0c4a6e');
    const wg = c.createRadialGradient(w.x - 16, w.y - 12, 8, w.x, w.y, Math.max(w.rx, w.ry));
    wg.addColorStop(0, '#38bdf8');
    wg.addColorStop(0.65, '#0284c7');
    wg.addColorStop(1, '#075985');
    drawEllipse(w.x, w.y, w.rx, w.ry, w.ang, wg, 'rgba(186,230,253,0.45)', 2);
    c.save();
    c.translate(w.x, w.y);
    c.rotate(w.ang);
    c.strokeStyle = 'rgba(224,242,254,0.28)';
    c.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
     const rx = (Math.sin(time * 2 + i) * 8);
     c.beginPath();
     c.moveTo(-w.rx * 0.45 + rx, i * 16);
     c.lineTo(w.rx * 0.38 + rx, i * 16);
     c.stroke();
    }
    c.restore();
   }

   // 3. Fairway polygons/ellipses (outer fringe + lush mowed interior)
   for (const f of hole.fairway) drawEllipse(f[0], f[1], f[2] + 5, f[3] + 5, f[4], '#1d6b34');
   for (const f of hole.fairway) drawEllipse(f[0], f[1], f[2], f[3], f[4], '#2e8b44');
   // Fairway mow stripe highlights
   c.save();
   c.beginPath();
   for (const f of hole.fairway) {
    c.save();
    c.translate(f[0], f[1]);
    c.rotate(f[4]);
    c.moveTo(f[2], 0);
    c.ellipse(0, 0, f[2], f[3], 0, 0, TAU);
    c.restore();
   }
   c.clip();
   c.fillStyle = 'rgba(134,239,172,0.12)';
   for (let x = -40; x < 740; x += 24) c.fillRect(x, 0, 12, 460);
   c.restore();

   // 4. Sand bunkers with lip shadow
   for (const b of hole.bunkers) {
    drawEllipse(b.x, b.y, b.rx + 2, b.ry + 2, b.ang, '#b45309');
    drawEllipse(b.x + 1, b.y + 1, b.rx, b.ry, b.ang, '#f6e0a8', '#e5c176', 2);
    drawEllipse(b.x + 3, b.y + 3, b.rx * 0.72, b.ry * 0.65, b.ang, 'rgba(255,251,235,0.45)');
   }

   // 5. Tee box
   const tx = hole.tee[0], ty = hole.tee[1];
   rr(c, tx - 18, ty - 14, 36, 28, 6, '#3ca355', '#86efac', 1.4);
   c.fillStyle = '#f8fafc';
   c.beginPath(); c.arc(tx - 8, ty - 7, 3, 0, TAU); c.arc(tx + 8, ty + 7, 3, 0, TAU); c.fill();

   // 6. Putting Green with contour rings & slope hints
   const gr = hole.green;
   drawEllipse(gr.x, gr.y, gr.rx + 5, gr.ry + 5, gr.ang, '#34a853');
   drawEllipse(gr.x, gr.y, gr.rx, gr.ry, gr.ang, '#4ade80', '#bbf7d0', 1.8);
   drawEllipse(gr.x, gr.y, gr.rx * 0.65, gr.ry * 0.65, gr.ang, null, 'rgba(255,255,255,0.14)', 1);
   // Subtle green slope arrows when near/on green
   if (surfaceAt(ball.x, ball.y) === 'green' || dist(ball.x, ball.y, gr.x, gr.y) < 110) {
    c.save();
    c.strokeStyle = 'rgba(254,240,138,0.55)';
    c.lineWidth = 1.6;
    const sa = Math.atan2(gr.sy, gr.sx);
    for (let dx = -22; dx <= 22; dx += 22) {
     for (let dy = -14; dy <= 14; dy += 14) {
      const px = gr.x + dx, py = gr.y + dy;
      if (!inEllipse(px, py, gr.x, gr.y, gr.rx * 0.8, gr.ry * 0.8, gr.ang)) continue;
      c.beginPath();
      c.moveTo(px - Math.cos(sa) * 5, py - Math.sin(sa) * 5);
      c.lineTo(px + Math.cos(sa) * 6, py + Math.sin(sa) * 6);
      c.stroke();
     }
    }
    c.restore();
   }

   // Optional championship grandstand on Hole 9
   if (hole.gallery) {
    rr(c, 588, 18, 98, 44, 8, '#1e293b', '#f5b841', 2);
    drawCrowdStrip(c, 594, 24, 86, 32, time, 3);
   }

   // 7. Cup & waving flagstick
   const px = hole.pin[0], py = hole.pin[1];
   c.beginPath(); c.arc(px, py, 6.2, 0, TAU); c.fillStyle = '#0f172a'; c.fill();
   c.strokeStyle = '#f8fafc'; c.lineWidth = 1.6; c.stroke();
   // Flag pole & waving pennant
   c.strokeStyle = '#f8fafc'; c.lineWidth = 2.2;
   c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 34); c.stroke();
   const wave = Math.sin(time * (4 + windSpd * 0.45)) * 3.5;
   const fDir = Math.cos(windAng) >= 0 ? 1 : -1;
   c.fillStyle = '#ef4444';
   c.beginPath();
   c.moveTo(px, py - 34);
   c.lineTo(px + fDir * 22, py - 27 + wave);
   c.lineTo(px, py - 20);
   c.closePath();
   c.fill();

   // 8. Aiming Guide & Predicted Carry Target
   if (phase === 'aim' || phase === 'power' || phase === 'acc') {
    const club = CLUBS[clubIdx];
    const surf = surfaceAt(ball.x, ball.y);
    const pen = surf === 'rough' ? club.roughPen : surf === 'bunker' ? club.sandPen : 1;
    const estPx = club.maxYds * pen * pxPerYd * (phase === 'aim' ? 0.92 : lockedPower || meterVal || 0.92);
    const tx2 = ball.x + Math.cos(aimAng) * estPx;
    const ty2 = ball.y + Math.sin(aimAng) * estPx;

    c.save();
    c.setLineDash([6, 6]);
    c.strokeStyle = 'rgba(255,255,255,0.78)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ball.x, ball.y);
    c.lineTo(tx2, ty2);
    c.stroke();
    c.setLineDash([]);
    // Target reticle ring
    c.beginPath(); c.arc(tx2, ty2, 11, 0, TAU);
    c.strokeStyle = club.color; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(tx2, ty2, 3, 0, TAU);
    c.fillStyle = '#ffffff'; c.fill();
    c.restore();
   }

   // 9. Flight Trail
   if (trail.length > 1) {
    c.save();
    for (let i = 1; i < trail.length; i++) {
     const a = trail[i - 1], b = trail[i];
     c.strokeStyle = `rgba(255,255,255,${(i / trail.length) * 0.75})`;
     c.lineWidth = 2.4;
     c.beginPath();
     c.moveTo(a.x, a.y - a.z * 0.62);
     c.lineTo(b.x, b.y - b.z * 0.62);
     c.stroke();
    }
    c.restore();
   }

   // 10. Golf Ball & Height Shadow
   if (phase !== 'holeEnd') {
    const shScale = clamp(1 - ball.z / 260, 0.45, 1);
    c.beginPath();
    c.ellipse(ball.x + 2 + ball.z * 0.14, ball.y + 3 + ball.z * 0.1, 4.5 * shScale, 3.2 * shScale, 0, 0, TAU);
    c.fillStyle = 'rgba(0,0,0,0.42)';
    c.fill();
    const bR = 4.6 + clamp(ball.z * 0.03, 0, 4.2);
    const byDraw = ball.y - ball.z * 0.62;
    c.beginPath(); c.arc(ball.x, byDraw, bR, 0, TAU);
    c.fillStyle = '#ffffff'; c.fill();
    c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke();
   }

   // 11. 3D Canopy Trees (drawn above ground so ball flies under/over them)
   for (const [trx, try_, trr] of hole.trees) {
    c.beginPath(); c.arc(trx + 6, try_ + 7, trr * 0.96, 0, TAU);
    c.fillStyle = 'rgba(0,0,0,0.34)'; c.fill();
    const tg = c.createRadialGradient(trx - trr * 0.3, try_ - trr * 0.3, 3, trx, try_, trr);
    tg.addColorStop(0, '#4ade80');
    tg.addColorStop(0.55, '#15803d');
    tg.addColorStop(1, '#064e3b');
    c.beginPath(); c.arc(trx, try_, trr, 0, TAU); c.fillStyle = tg; c.fill();
    c.strokeStyle = 'rgba(134,239,172,0.28)'; c.lineWidth = 1.2; c.stroke();
   }

   // Subtle live wind gust streaks drifting across the course
   if (windSpd > 0) {
    c.save();
    c.beginPath(); c.rect(0, 0, 700, 456); c.clip();
    c.strokeStyle = 'rgba(224,242,254,0.18)';
    c.lineWidth = 1.6;
    const wx = Math.cos(windAng), wy = Math.sin(windAng);
    const wLen = 14 + windSpd * 2.4;
    for (let i = 0; i < 10; i++) {
     const gx = ((i * 97 + time * windSpd * 14 * wx) % 700 + 700) % 700;
     const gy = ((i * 61 + time * windSpd * 14 * wy) % 456 + 456) % 456;
     c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + wx * wLen, gy + wy * wLen); c.stroke();
    }
    c.restore();
   }

   // 12. Top Course Broadcast Bug
   const ydsLeft = Math.max(0, Math.round(dist(ball.x, ball.y, hole.pin[0], hole.pin[1]) / pxPerYd));
   const curParTot = holes.slice(0, holeIdx).reduce((a, h) => a + h.par, 0);
   const curStrTot = scores.slice(0, holeIdx).reduce((a, s) => a + s, 0);
   const relNow = curStrTot - curParTot;
   const relTxt = holeIdx === 0 ? 'E' : relNow === 0 ? 'E' : relNow > 0 ? `+${relNow}` : String(relNow);
   drawBroadcastBug(c, 12, 10, 496, 44, `HOLE ${holeIdx + 1}/${holes.length} · PAR ${hole.par}`, hole.name, 'TOURNAMENT', relTxt, '#22c55e', `${ydsLeft} YDS`);

   // 13. Right PGA Caddy Sidebar (x: 700..960)
   const sbGrad = c.createLinearGradient(700, 0, 960, 540);
   sbGrad.addColorStop(0, '#0d172a');
   sbGrad.addColorStop(1, '#070d19');
   c.fillStyle = sbGrad;
   c.fillRect(700, 0, 260, 540);
   c.strokeStyle = 'rgba(255,255,255,0.12)';
   c.lineWidth = 1.5;
   c.beginPath(); c.moveTo(700, 0); c.lineTo(700, 540); c.stroke();

   // Wind Compass Card
   hud.panel(714, 12, 232, 92, 12);
   txt(c, 'WIND & LIE', 728, 30, 12, '#94a3b8', 'left', 800);
   const surf = surfaceAt(ball.x, ball.y).toUpperCase();
   const surfCol = surf === 'GREEN' ? '#4ade80' : surf === 'FAIRWAY' || surf === 'TEE' ? '#38bdf8' : surf === 'BUNKER' ? '#f5b841' : '#f97316';
   hud.pill(846, 18, 90, 24, surf, surfCol);
   // Compass dial
   c.save();
   c.translate(754, 68);
   c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fillStyle = '#0f1d36'; c.fill();
   c.strokeStyle = 'rgba(56,189,248,0.45)'; c.lineWidth = 2; c.stroke();
   c.rotate(windAng);
   c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
   c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke();
   c.fillStyle = '#f5b841';
   c.beginPath(); c.moveTo(17, 0); c.lineTo(7, -6); c.lineTo(7, 6); c.closePath(); c.fill();
   c.restore();
   txt(c, `${windSpd} MPH`, 840, 62, 22, '#f8fafc', 'center', 900);
   txt(c, `STROKE #${strokes + 1}`, 840, 86, 12, '#94a3b8', 'center', 700);

   // Club Bag Selector (1-5)
   hud.panel(714, 114, 232, 214, 12);
   txt(c, 'CLUB BAG (KEYS 1–5)', 728, 132, 12, '#94a3b8', 'left', 800);
   for (let i = 0; i < CLUBS.length; i++) {
    const cl = CLUBS[i];
    const cy = 148 + i * 34;
    const sel = i === clubIdx;
    rr(c, 724, cy, 212, 29, 8, sel ? cl.color : 'rgba(15,23,42,0.85)', sel ? '#ffffff' : 'rgba(255,255,255,0.14)', sel ? 2 : 1);
    txt(c, `${cl.key} · ${cl.name}`, 736, cy + 15, 13, sel ? '#06121f' : '#e2e8f0', 'left', 800);
    txt(c, `${cl.maxYds}y`, 924, cy + 15, 13, sel ? '#06121f' : '#94a3b8', 'right', 800);
   }

   // Live Scorecard Grid
   hud.panel(714, 338, 232, 112, 12);
   txt(c, 'SCORECARD', 728, 355, 12, '#94a3b8', 'left', 800);
   txt(c, `PTS ${totalPoints}`, 934, 355, 12, '#f5b841', 'right', 800);
   const cols = holes.length;
   const cw = 212 / cols;
   for (let i = 0; i < cols; i++) {
    const cx = 724 + i * cw;
    const cur = i === holeIdx;
    rr(c, cx + 1, 368, cw - 2, 70, 5, cur ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.04)', cur ? '#38bdf8' : 'rgba(255,255,255,0.08)', 1);
    txt(c, String(i + 1), cx + cw / 2, 380, 10, '#94a3b8', 'center', 800);
    txt(c, String(holes[i].par), cx + cw / 2, 398, 11, '#cbd5e1', 'center', 700);
    const sc = scores[i];
    if (sc > 0) {
     const d = sc - holes[i].par;
     const scCol = d <= -2 ? '#f5b841' : d === -1 ? '#22c55e' : d === 0 ? '#f8fafc' : '#f87171';
     txt(c, String(sc), cx + cw / 2, 421, 13, scCol, 'center', 900);
    } else if (cur && strokes > 0) {
     txt(c, String(strokes), cx + cw / 2, 421, 12, '#38bdf8', 'center', 700);
    } else {
     txt(c, '·', cx + cw / 2, 421, 12, '#475569', 'center', 700);
    }
   }

   // Swing Action Button on Sidebar bottom
   const btnLabel = phase === 'aim' ? 'START SWING' : phase === 'power' ? 'SET POWER!' : phase === 'acc' ? 'STRIKE!' : phase === 'flight' ? 'IN FLIGHT...' : 'NEXT HOLE';
   const btnCol = phase === 'acc' ? '#f5b841' : phase === 'power' ? '#22c55e' : '#38bdf8';
   hud.button(714, 462, 232, 64, btnLabel, phase !== 'flight', btnCol);

   // 14. Bottom 3-Click Swing Meter Bar (x: 0..700, y: 456..540)
   const mbGrad = c.createLinearGradient(0, 456, 0, 540);
   mbGrad.addColorStop(0, '#0f192d');
   mbGrad.addColorStop(1, '#070c18');
   c.fillStyle = mbGrad;
   c.fillRect(0, 456, 700, 84);
   c.strokeStyle = 'rgba(255,255,255,0.14)';
   c.beginPath(); c.moveTo(0, 456); c.lineTo(700, 456); c.stroke();

   const mx = 28, my = 486, mw = 644, mh = 28;
   const stepMsg = phase === 'aim'
    ? 'AIM WITH ← → OR CLICK COURSE · PRESS SPACE TO START 3-CLICK SWING'
    : phase === 'power'
    ? 'CLICK 2: LOCK POWER AT DESIRED DISTANCE!'
    : phase === 'acc'
    ? 'CLICK 3: NAIL THE GOLD SWEET SPOT!'
    : phase === 'flight'
    ? `BALL IN FLIGHT · ${Math.round(ball.z)} FT HIGH`
    : 'HOLE COMPLETE!';
   txt(c, stepMsg, 350, 472, 12, phase === 'acc' ? '#f5b841' : '#cbd5e1', 'center', 800);

   // Meter track
   rr(c, mx, my, mw, mh, 14, '#091020', 'rgba(255,255,255,0.2)', 1.5);
   // Sweet spot zone (0.125 .. 0.195 of 1.08)
   const toX = v => mx + clamp(v / 1.08, 0, 1) * mw;
   rr(c, toX(0.08), my + 3, toX(0.24) - toX(0.08), mh - 6, 4, 'rgba(34,197,94,0.38)');
   rr(c, toX(0.125), my + 2, toX(0.195) - toX(0.125), mh - 4, 4, '#f5b841');
   // Overdrive zone (1.00 .. 1.08)
   rr(c, toX(1.0), my + 3, toX(1.08) - toX(1.0), mh - 6, 4, 'rgba(239,68,68,0.55)');

   // Power fill
   if (phase === 'power' || phase === 'acc') {
    const pShow = phase === 'power' ? meterVal : lockedPower;
    const pGrad = c.createLinearGradient(mx, my, mx + mw, my);
    pGrad.addColorStop(0, '#38bdf8');
    pGrad.addColorStop(0.7, '#22c55e');
    pGrad.addColorStop(0.92, '#f5b841');
    pGrad.addColorStop(1, '#ef4444');
    rr(c, toX(0.16), my + 6, Math.max(4, toX(pShow) - toX(0.16)), mh - 12, 6, pGrad);
   }

   // Percentage ticks
   for (const pct of [0.25, 0.5, 0.75, 1.0]) {
    const pxT = toX(pct);
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(pxT, my + 2); c.lineTo(pxT, my + mh - 2); c.stroke();
    txt(c, `${Math.round(pct * 100)}%`, pxT, my + mh + 13, 10, '#94a3b8', 'center', 700);
   }
   txt(c, 'SWEET', toX(0.16), my + mh + 13, 10, '#f5b841', 'center', 800);

   // Active cursor needle
   if (phase === 'power' || phase === 'acc') {
    const nx = toX(meterVal);
    rr(c, nx - 3, my - 4, 6, mh + 8, 3, '#ffffff', '#0f172a', 1.2);
   }

   if (lastShotYds > 0 && phase === 'aim' && strokes > 0) {
    txt(c, `LAST SHOT: ${lastShotYds} YDS`, 682, 28, 12, '#86efac', 'right', 800);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 220);
  }

  function key(k) {
   if (k === 'Space' || k === 'Enter') { triggerSwingClick(); return; }
   if (phase === 'aim') {
    if (k >= 'Digit1' && k <= 'Digit5') {
     clubIdx = Number(k.slice(5)) - 1;
     g.fx('click');
    } else if (k === 'KeyQ' || k === 'ArrowUp' || k === 'KeyW') {
     clubIdx = (clubIdx + CLUBS.length - 1) % CLUBS.length;
     g.fx('click');
    } else if (k === 'KeyE' || k === 'ArrowDown' || k === 'KeyS') {
     clubIdx = (clubIdx + 1) % CLUBS.length;
     g.fx('click');
    }
   }
  }

  function pointer(type, x, y) {
   if (type === 'down') {
    // Check club selection clicks on right panel
    if (x >= 724 && x <= 936 && y >= 148 && y <= 318 && phase === 'aim') {
     const idx = Math.floor((y - 148) / 34);
     if (idx >= 0 && idx < CLUBS.length) { clubIdx = idx; g.fx('click'); return; }
    }
    // Check swing button or bottom swing bar
    if ((x >= 714 && y >= 462) || (x < 700 && y >= 456)) {
     triggerSwingClick();
     return;
    }
    // During active power/acc meter, clicking anywhere triggers click 2/3!
    if (phase === 'power' || phase === 'acc' || phase === 'holeEnd') {
     triggerSwingClick();
     return;
    }
    // Otherwise clicking on the course aims toward the cursor
    if (phase === 'aim' && x < 700 && y < 456) {
     aimAng = Math.atan2(y - ball.y, x - ball.x);
     draggingAim = true;
    }
   } else if (type === 'move' && draggingAim && phase === 'aim') {
    aimAng = Math.atan2(y - ball.y, x - ball.x);
   } else if (type === 'up') {
    draggingAim = false;
   }
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'golf',
  title: 'Fairway Pro',
  cat: 'Sports',
  counterpart: 'PGA Tour Golf',
  create: createGolf,
  description: 'Tee off across 9 championship holes with wind, sand traps, water hazards, 5 clubs and the classic 3-click PGA swing meter.',
  guide: '← →|Aim,1–5|Club,Space|3-Click swing,Click course to aim · Click meter or button to swing',
  modes: ['9-Hole Championship', '3-Hole Quick'],
  modeDetails: [
   'Play all 9 distinct Par 3, Par 4 and Par 5 championship holes for the lowest tournament score.',
   'Express 3-hole showcase featuring a Par 4 opener, Island Green Par 3 and Championship Par 5.'
  ],
  mastery: [
   'Use Wedge from bunkers and read the wind compass before locking your 3-click accuracy sweet spot.',
   'Card a Birdie or better on any hole.',
   'Finish your round at or under Par (+1 or better on 9-Hole).',
   'Finish -3 under Par on 9-Hole (or -2 on 3-Hole) or sink an Eagle / Hole-in-One.'
  ],
  playTips: 'Press 1–5 (or click the Club Bag) to match your distance to the pin. Hold Shift while pressing Left/Right for fine aim. Nail Click 3 inside the gold Sweet Spot band for pure distance and dead-straight flight!',
  aliases: 'golf pga tour fairway golf course putting green birdie eagle driver club swing meter sports',
  soundBank: 0,
  controller: ['Space', 'KeyQ', 'KeyE', '', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, rr, txt } = h;
   sky('#0284c7', '#38bdf8', '#bae6fd', '#e0f2fe');
   glow(488, 66, 95, '#fef08aff');
   dot(488, 66, 28, '#fef9c3');
   // Rolling hills & distant pines
   path([0, 210, 140, 162, 320, 186, 480, 152, 600, 184, 600, 320, 0, 320], '#166534');
   path([0, 232, 180, 198, 410, 212, 600, 182, 600, 320, 0, 320], '#15803d');
   // Fairway & sparkling pond
   ell(140, 266, 128, 36, '#0284c7', -0.08);
   ell(136, 262, 118, 28, '#38bdf8', -0.08);
   path([190, 320, 260, 216, 470, 214, 595, 320], '#22c55e');
   // Lush putting green + bunker
   ell(396, 246, 142, 46, '#4ade80', -0.05);
   ell(258, 264, 52, 18, '#fde68a', -0.15);
   // Flagstick waving
   line(432, 238, 432, 128, '#f8fafc', 4);
   path([432, 128, 482 + tilt * 6, 144, 432, 160], '#ef4444');
   dot(432, 238, 9, '#0f172a');
   // Glowing ball arc + golf ball in flight
   c.save();
   c.strokeStyle = 'rgba(255,255,255,0.75)';
   c.lineWidth = 4;
   c.setLineDash([10, 8]);
   c.beginPath();
   c.moveTo(96, 285);
   c.quadraticCurveTo(220, 62, 344, 134 + float * 5);
   c.stroke();
   c.setLineDash([]);
   c.restore();
   place(344, 134 + float * 5, 1, 0, () => {
    glow(0, 0, 38, '#ffffffcc');
    dot(0, 0, 20, '#ffffff');
    for (let i = 0; i < 7; i++) {
     const a = i * 0.9;
     dot(Math.cos(a) * 9, Math.sin(a) * 9, 2.5, '#cbd5e1');
    }
    sparkle(-12, -14, 12, '#fef08a');
   });
   // Stylized 3-click gauge accent at bottom
   rr(c, 160, 278, 280, 22, 11, 'rgba(9,16,32,0.86)', '#f8fafc', 2);
   rr(c, 188, 282, 42, 14, 5, '#f5b841');
   rr(c, 234, 284, 175, 10, 5, grad(234, 284, 410, 284, '#38bdf8', '#22c55e', '#f5b841'));
   txt(c, 'FAIRWAY PRO', 300, 36, 22, '#0f172a', 'center', 900);
  }
 });

 // =========================================================================
 // 2. TABLETENNIS — Spin Pong Pro (3D Table Tennis + Local 2P)
 // =========================================================================
 function createTableTennis(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const proSpin = g.mode === 1;
  const duo = g.mode === 2;

  const RIVALS = [
   { name: 'KENJI', title: 'Rookie Counter-Hitter', col: '#38bdf8', spd: 2.05, spinSkill: 0.45, react: 0.14, err: 0.14 },
   { name: 'SOFIA', title: 'Spin Master', col: '#a855f7', spd: 2.65, spinSkill: 1.05, react: 0.08, err: 0.08 },
   { name: 'VIKTOR', title: 'World Champion', col: '#f5b841', spd: 3.35, spinSkill: 1.45, react: 0.04, err: 0.04 }
  ];

  // 3D Projection: x in [-1, 1], y in [0 (near) .. 2 (far)], z >= 0 (height)
  const NET_Y = 1.0, NET_H = 0.21;
  function proj(x, y, z) {
   const depth = y + 1.32;
   const s = 560 / Math.max(0.35, depth);
   return {
    x: 480 + x * s * 0.87,
    y: 126 + (0.80 - z) * s,
    s
   };
  }
  // Inverse mapping from screen pointer to near/far paddle (x, z)
  function screenToPaddle(sx, sy, yPlane) {
   const depth = yPlane + 1.32;
   const s = 560 / depth;
   return {
    x: clamp((sx - 480) / (s * 0.87), -1.18, 1.18),
    z: clamp(0.80 - (sy - 126) / s, 0.04, 0.72)
   };
  }

  let round = proSpin ? 2 : 0;
  let rival = RIVALS[round];
  let pts = [0, 0]; // [P1, P2/AI]
  let server = 0; // 0 = P1, 1 = P2/AI
  let rally = 0, bestRally = 0, totalScore = 0;
  let state = 'serve'; // 'serve' | 'play' | 'pointOver' | 'roundOver'
  let stateTimer = 0.7;
  let lastHitter = 0;
  let bouncesOnHalf = [0, 0];
  let speedKmh = 0, lastSpinLabel = '';
  let banner = { text: '', sub: '', t: 0, max: 1.4, col: '#38bdf8' };
  let time = 0, ended = false;

  const p1 = { x: 0, z: 0.22, vx: 0, vz: 0, tx: 0, tz: 0.22, swing: 0, mouseActive: false };
  const p2 = { x: 0, z: 0.22, vx: 0, vz: 0, tx: 0, tz: 0.22, swing: 0, touchId: null };
  const ball = { x: 0, y: 0.12, z: 0.3, vx: 0, vy: 0, vz: 0, spinX: 0, spinY: 0 };
  const trail = [];
  const touches = new Map();

  function resetServe(who) {
   server = who;
   state = 'serve';
   stateTimer = duo ? 0.55 : (who === 0 ? 0.4 : 0.75);
   rally = 0;
   bouncesOnHalf = [0, 0];
   trail.length = 0;
   lastSpinLabel = '';
   if (who === 0) {
    ball.x = clamp(p1.x, -0.7, 0.7);
    ball.y = 0.08;
    ball.z = 0.34;
    ball.vx = ball.vy = ball.vz = ball.spinX = ball.spinY = 0;
   } else {
    ball.x = clamp(p2.x, -0.65, 0.65);
    ball.y = 1.92;
    ball.z = 0.34;
    ball.vx = ball.vy = ball.vz = ball.spinX = ball.spinY = 0;
   }
  }

  function serveBall(who) {
   state = 'play';
   lastHitter = who;
   bouncesOnHalf = [0, 0];
   const dir = who === 0 ? 1 : -1;
   const spX = who === 0 ? clamp(p1.vx * 0.9, -2.2, 2.2) : rand(-1.3, 1.3) * rival.spinSkill;
   const targetX = clamp(who === 0 ? -ball.x * 0.5 + spX * 0.18 : rand(-0.68, 0.68), -0.82, 0.82);
   const flight = proSpin ? 0.58 : 0.66;
   ball.vy = dir * (1.58 / flight);
   ball.vx = (targetX - ball.x) / flight - spX * 0.22;
   ball.vz = 1.15;
   ball.spinX = spX * (proSpin ? 1.35 : 1);
   ball.spinY = 0.7;
   speedKmh = Math.round(48 + Math.hypot(ball.vx, ball.vy) * 18);
   if (who === 0) p1.swing = 1; else p2.swing = 1;
   g.fx('tap');
  }

  function strikeBall(who, pad, powerBoost = false, sliceHeld = false) {
   const dir = who === 0 ? 1 : -1;
   const spinMul = proSpin ? 1.45 : 1.0;

   // Lateral velocity imparts genuine Magnus curve sidespin
   const spX = clamp(pad.vx * 1.15 * spinMul, -3.6, 3.6);
   // Upward stroke or Space imparts topspin; downward or slice imparts backspin
   let spY = clamp(pad.vz * 1.35 + (powerBoost ? 2.3 : 0.75) - (sliceHeld ? 2.6 : 0), -2.4, 3.3) * spinMul;

   // Aim direction steered by contact offset and paddle movement
   const aimX = clamp(pad.x * 0.52 + pad.vx * 0.34 + (who === 1 && !duo ? rand(-0.55, 0.55) : 0), -0.88, 0.88);
   const baseSpeed = (proSpin ? 2.85 : 2.42) + Math.min(0.85, rally * 0.055) + (powerBoost ? 0.52 : 0) - (sliceHeld ? 0.35 : 0);
   const vy = dir * baseSpeed;
   const targetY = who === 0 ? clamp(1.52 + (powerBoost ? 0.22 : 0) - (sliceHeld ? 0.18 : 0), 1.25, 1.88) : clamp(0.48 - (powerBoost ? 0.18 : 0), 0.16, 0.76);
   const tToLand = Math.max(0.28, Math.abs(targetY - ball.y) / Math.abs(vy));

   const gravEff = 4.9 + spY * 0.72; // Topspin dips down harder!
   const vz = clamp((0 - ball.z + 0.5 * gravEff * tToLand * tToLand) / tToLand, 0.55, 2.75);
   // Account for half of Magnus lateral drift so intentional aim lands near targetX
   const vx = (aimX - ball.x) / tToLand - spX * 0.32 * tToLand;

   ball.vx = vx;
   ball.vy = vy;
   ball.vz = vz;
   ball.spinX = spX;
   ball.spinY = spY;
   ball.y = who === 0 ? Math.max(ball.y, 0.06) : Math.min(ball.y, 1.94);

   lastHitter = who;
   bouncesOnHalf = [0, 0];
   rally++;
   bestRally = Math.max(bestRally, rally);
   pad.swing = 1;

   speedKmh = Math.round(52 + Math.hypot(vx, vy) * 24 + Math.abs(spY) * 8);
   if (Math.abs(spX) > 1.35) lastSpinLabel = spX > 0 ? 'CURVE RIGHT!' : 'CURVE LEFT!';
   else if (spY > 1.75) lastSpinLabel = 'TOPSPIN SMASH!';
   else if (spY < -0.7) lastSpinLabel = 'BACKSPIN CHOP';
   else lastSpinLabel = 'CLEAN DRIVE';

   const pr = proj(ball.x, ball.y, ball.z);
   if (who === 0) {
    const bonus = Math.round(20 + rally * 8 + (Math.abs(spX) + Math.max(0, spY)) * 14);
    totalScore += bonus;
    g.score(totalScore);
    if (bestRally >= 10) g.medal(0);
   }
   const hitCol = Math.abs(spX) > 1.35 ? '#e879f9' : spY > 1.75 ? '#f5b841' : spY < -0.7 ? '#38bdf8' : '#ffffff';
   g.burst(pr.x, pr.y, hitCol, powerBoost ? 18 : 9);
   g.ring?.(pr.x, pr.y, hitCol, powerBoost ? 48 : 26);
   if (powerBoost || speedKmh >= 105) {
    g.hitstop?.(0.045);
    g.shake(3.2);
   }
   g.fx(powerBoost ? 'hit' : 'tap');
   g.note?.(who === 0 ? 64 + Math.min(16, rally) : 58, 0.06, 'triangle', 0.15);
   if (rally === 10) playFanfare(g, 'sweet');
  }

  let crowdHype = 0;
  function awardPoint(winner, reason) {
   pts[winner]++;
   state = 'pointOver';
   stateTimer = 1.25;
   crowdHype = winner === 0 ? 1.8 : 0.7;
   const col = winner === 0 ? '#22c55e' : '#ef4444';
   banner = {
    text: winner === 0 ? (duo ? 'P1 POINT!' : 'POINT WON!') : (duo ? 'P2 POINT!' : `${rival.name} POINT`),
    sub: reason,
    t: 1.2, max: 1.2, col
   };
   if (winner === 0) {
    totalScore += 180 + rally * 20;
    g.score(totalScore);
    g.fx('score');
    if (rally >= 6) playFanfare(g, 'sweet');
   } else {
    g.fx('hit');
    g.shake(4);
   }

   // Check match win: First to 11, win by 2
   const p1Won = pts[0] >= 11 && pts[0] - pts[1] >= 2;
   const p2Won = pts[1] >= 11 && pts[1] - pts[0] >= 2;
   if (p1Won || p2Won) {
    playFanfare(g, p1Won ? 'victory' : 'gong');
    g.hitstop?.(0.09);
    g.flash?.(p1Won ? '#f5b841' : '#ef4444', 0.25);
    if (duo) {
     ended = true;
     g.over(p1Won ? 'Player 1 Wins!' : 'Player 2 Wins!', `Final ${pts[0]}–${pts[1]} · Best Rally ${bestRally}`);
     return;
    }
    if (p1Won) {
     g.medal(0);
     totalScore += 750 + (pts[0] - pts[1]) * 85;
     g.score(totalScore);
     g.fx('clear');
     if (proSpin) {
      g.medal(1);
      if (pts[1] <= 5) g.medal(2);
      ended = true;
      g.over('Pro Spin Champion!', `Defeated ${rival.name} ${pts[0]}–${pts[1]} · Best Rally ${bestRally}`);
      return;
     }
     if (round >= 1) g.medal(1);
     if (round === 2) {
      g.medal(2);
      ended = true;
      g.over('World Tour Champion!', `Beat all 3 pros · Final ${pts[0]}–${pts[1]}`);
      return;
     }
     state = 'roundOver';
     stateTimer = 2.0;
     banner = { text: `ROUND ${round + 1} WON!`, sub: `Next challenger: ${RIVALS[round + 1].name}`, t: 2.0, max: 2.0, col: '#f5b841' };
    } else {
     ended = true;
     g.over('Match Over', `${rival.name} took the match ${pts[1]}–${pts[0]} · Best Rally ${bestRally}`);
    }
   }
  }

  function nextServer() {
   const tot = pts[0] + pts[1];
   if (pts[0] >= 10 && pts[1] >= 10) return tot % 2;
   return Math.floor(tot / 2) % 2;
  }

  resetServe(0);
  banner = { text: duo ? '2P TABLE TENNIS' : `VS ${rival.name}`, sub: duo ? 'First to 11 · Win by 2' : rival.title, t: 1.4, max: 1.4, col: rival.col };

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (crowdHype > 0) crowdHype = Math.max(0, crowdHype - dt);
   p1.swing = Math.max(0, p1.swing - dt * 5.2);
   p2.swing = Math.max(0, p2.swing - dt * 5.2);
   if (ended) return;

   // P1 movement (Keyboard + smooth mouse target)
   const k1x = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
   const k1z = Number(g.down('KeyW') || (!duo && g.down('ArrowUp'))) - Number(g.down('KeyS') || (!duo && g.down('ArrowDown')));
   const prev1x = p1.x, prev1z = p1.z;
   if (k1x || k1z) {
    p1.mouseActive = false;
    p1.x = clamp(p1.x + k1x * 2.55 * dt, -1.18, 1.18);
    p1.z = clamp(p1.z + k1z * 1.45 * dt, 0.04, 0.72);
   } else if (p1.mouseActive) {
    p1.x = lerp(p1.x, p1.tx, clamp(dt * 24, 0, 1));
    p1.z = lerp(p1.z, p1.tz, clamp(dt * 24, 0, 1));
   }
   p1.vx = lerp(p1.vx, (p1.x - prev1x) / Math.max(0.001, dt), 0.35);
   p1.vz = lerp(p1.vz, (p1.z - prev1z) / Math.max(0.001, dt), 0.35);

   // P2 movement (Local 2P or AI)
   const prev2x = p2.x, prev2z = p2.z;
   if (duo) {
    const k2x = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
    const k2z = Number(g.down('ArrowUp')) - Number(g.down('ArrowDown'));
    if (k2x || k2z) {
     p2.x = clamp(p2.x + k2x * 2.55 * dt, -1.18, 1.18);
     p2.z = clamp(p2.z + k2z * 1.45 * dt, 0.04, 0.72);
    } else if (p2.touchId !== null) {
     p2.x = lerp(p2.x, p2.tx, clamp(dt * 22, 0, 1));
     p2.z = lerp(p2.z, p2.tz, clamp(dt * 22, 0, 1));
    }
   } else {
    // AI predicts where ball crosses y = 1.98
    let wantX = 0, wantZ = 0.24;
    if (state === 'play' && ball.vy > 0) {
     const tRem = clamp((1.96 - ball.y) / Math.max(0.4, ball.vy), 0, 1.1);
     wantX = clamp(ball.x + ball.vx * tRem + ball.spinX * 0.28 * tRem * tRem + Math.sin(time * 2.3) * rival.err, -1.12, 1.12);
     wantZ = clamp(Math.max(0.16, ball.z), 0.12, 0.56);
    } else if (state === 'serve' && server === 1) {
     wantX = Math.sin(time * 2.1) * 0.45;
    }
    const maxStep = rival.spd * dt;
    p2.x += clamp(wantX - p2.x, -maxStep, maxStep);
    p2.z += clamp(wantZ - p2.z, -maxStep * 0.7, maxStep * 0.7);
   }
   p2.vx = lerp(p2.vx, (p2.x - prev2x) / Math.max(0.001, dt), 0.35);
   p2.vz = lerp(p2.vz, (p2.z - prev2z) / Math.max(0.001, dt), 0.35);

   if (state === 'serve') {
    if (server === 0) {
     ball.x = clamp(p1.x, -0.78, 0.78);
     ball.z = 0.28 + Math.abs(Math.sin(time * 5.5)) * 0.12;
     stateTimer -= dt;
     if (stateTimer <= 0 && !duo) {
      // Auto-ready prompt; wait for Space/click or auto-serve if moving? Let player press Space/click or auto-serve after 2.2s
      if (stateTimer < -2.2) serveBall(0);
     }
    } else {
     ball.x = clamp(p2.x, -0.78, 0.78);
     ball.z = 0.28 + Math.abs(Math.sin(time * 5.5)) * 0.12;
     stateTimer -= dt;
     if (stateTimer <= 0 && !duo) serveBall(1);
    }
    return;
   }

   if (state === 'pointOver') {
    stateTimer -= dt;
    if (stateTimer <= 0) resetServe(nextServer());
    return;
   }

   if (state === 'roundOver') {
    stateTimer -= dt;
    if (stateTimer <= 0) {
     round++;
     rival = RIVALS[round];
     pts = [0, 0];
     resetServe(0);
     banner = { text: `ROUND ${round + 1}: ${rival.name}`, sub: rival.title, t: 1.6, max: 1.6, col: rival.col };
    }
    return;
   }

   // === Live 3D Ball Physics ===
   const prevY = ball.y;
   const grav = 4.9 + ball.spinY * 0.72; // Magnus vertical dip from topspin/backspin
   ball.vx += ball.spinX * 0.95 * dt;    // Magnus lateral curve
   ball.vz -= grav * dt;

   ball.x += ball.vx * dt;
   ball.y += ball.vy * dt;
   ball.z += ball.vz * dt;

   trail.push({ x: ball.x, y: ball.y, z: ball.z, spX: ball.spinX, spY: ball.spinY });
   if (trail.length > 26) trail.shift();

   // Net collision check when crossing y = 1.0
   if ((prevY < NET_Y && ball.y >= NET_Y) || (prevY > NET_Y && ball.y <= NET_Y)) {
    if (ball.z < NET_H - 0.02 && Math.abs(ball.x) <= 1.06) {
     // Clipped into net!
     ball.vy *= -0.25;
     ball.vz = 0.3;
     g.fx('hit');
     awardPoint(1 - lastHitter, 'NET FAULT');
     return;
    } else if (ball.z < NET_H + 0.03 && Math.abs(ball.x) <= 1.06) {
     // Net cord dribble over!
     ball.vz += 0.35;
     ball.vy *= 0.86;
     g.popup(480, 260, 'NET CORD!', '#f5b841');
     g.fx('click');
    }
   }

   // Table surface bounce
   if (ball.z <= 0 && ball.vz < 0) {
    const onTable = Math.abs(ball.x) <= 1.03 && ball.y >= -0.02 && ball.y <= 2.02;
    if (onTable) {
     ball.z = 0;
     ball.vz = -ball.vz * (0.78 - clamp(ball.spinY * 0.04, -0.08, 0.1));
     // Spin kicks the ball on bounce!
     ball.vx += ball.spinX * 0.22;
     ball.vy += (ball.vy >= 0 ? 1 : -1) * ball.spinY * 0.16;
     ball.spinX *= 0.72;
     ball.spinY *= 0.68;

     const half = ball.y < NET_Y ? 0 : 1;
     bouncesOnHalf[half]++;
     const bp = proj(ball.x, ball.y, 0);
     g.ring?.(bp.x, bp.y, '#ffffff', 18);
     g.fx('tap');

     // Fault if bounced on your own side after your shot
     if (half === lastHitter) {
      awardPoint(1 - lastHitter, 'BOUNCED ON OWN SIDE');
      return;
     }
     // Double bounce on receiver's half -> hitter wins point!
     if (bouncesOnHalf[half] >= 2) {
      awardPoint(lastHitter, lastSpinLabel || 'CLEAN WINNER!');
      return;
     }
    } else {
     // Missed table completely!
     const receiverHalf = 1 - lastHitter;
     if (bouncesOnHalf[receiverHalf] >= 1) {
      awardPoint(lastHitter, 'PAST THE BASELINE!');
     } else {
      awardPoint(1 - lastHitter, 'SHOT LONG / WIDE');
     }
     return;
    }
   }

   // Paddle Strike Checks
   if (ball.vy < 0 && ball.y <= 0.25 && ball.y >= -0.28) {
    if (Math.abs(ball.x - p1.x) <= 0.33 && Math.abs(ball.z - p1.z) <= 0.33 && bouncesOnHalf[0] >= 1) {
     strikeBall(0, p1, g.down('Space'), g.down('KeyS') || g.down('ShiftLeft'));
     return;
    }
   }
   if (ball.vy > 0 && ball.y >= 1.78 && ball.y <= 2.24) {
    const reach = duo ? 0.31 : 0.28;
    if (Math.abs(ball.x - p2.x) <= reach && Math.abs(ball.z - p2.z) <= 0.30 && bouncesOnHalf[1] >= 1) {
     const aiPower = !duo && gameRoll() < 0.28 + round * 0.14;
     strikeBall(1, p2, duo ? g.down('Enter') : aiPower, duo ? g.down('ShiftRight') : false);
     return;
    }
   }

   // Ball flew far past either baseline
   if (ball.y < -0.45) {
    awardPoint(bouncesOnHalf[0] >= 1 ? 1 : 0, bouncesOnHalf[0] >= 1 ? 'ACE / WINNER!' : 'LONG OUT!');
   } else if (ball.y > 2.45) {
    awardPoint(bouncesOnHalf[1] >= 1 ? 0 : 1, bouncesOnHalf[1] >= 1 ? 'WINNER!' : 'LONG OUT!');
   }
  }

  function drawPaddle(pad, yPlane, bodyCol, rimCol, isNear) {
   const p = proj(pad.x, yPlane, pad.z);
   const r = (isNear ? 44 : 26) * (1 + pad.swing * 0.14);
   const tilt = clamp(pad.x * 0.42 + pad.vx * 0.14, -0.6, 0.6);
   c.save();
   c.translate(p.x, p.y);
   c.rotate(tilt);
   c.globalAlpha = isNear ? 0.72 : 0.85;
   // Handle
   rr(c, -r * 0.17, r * 0.65, r * 0.34, r * 0.75, 5, '#d97706', '#78350f', 1.5);
   // Translucent rubber blade
   c.beginPath();
   c.ellipse(0, 0, r * 0.86, r, 0, 0, TAU);
   c.fillStyle = bodyCol;
   c.fill();
   c.lineWidth = isNear ? 3 : 2;
   c.strokeStyle = rimCol;
   c.stroke();
   // Inner rubber sheen
   c.beginPath();
   c.ellipse(-r * 0.2, -r * 0.22, r * 0.32, r * 0.48, -0.3, 0, TAU);
   c.fillStyle = 'rgba(255,255,255,0.22)';
   c.fill();
   c.restore();
  }

  function draw() {
   // Arena backdrop
   const bg = c.createLinearGradient(0, 0, 0, 540);
   bg.addColorStop(0, '#070c1b');
   bg.addColorStop(0.42, '#101d38');
   bg.addColorStop(1, '#091122');
   c.fillStyle = bg;
   c.fillRect(0, 0, 960, 540);

   // Arena spotlights & subtle crowd strip
   for (const lx of [210, 480, 750]) {
    const sg = c.createRadialGradient(lx, 12, 4, lx, 12, 220);
    sg.addColorStop(0, 'rgba(186,230,253,0.24)');
    sg.addColorStop(1, 'rgba(186,230,253,0)');
    c.fillStyle = sg;
    c.fillRect(lx - 220, 0, 440, 240);
   }
   drawCrowdStrip(c, 40, 126, 880, 72, time, 4, undefined, crowdHype + (rally >= 6 ? 0.6 : 0));
   // Court barrier boards
   rr(c, 58, 198, 844, 34, 6, '#0f2344', '#38bdf8', 1.5);
   txt(c, 'SPIN PONG PRO  ·  WORLD TABLE TENNIS TOUR  ·  NEXUS ARENA', 480, 216, 12, 'rgba(186,230,253,0.75)', 'center', 800);

   // Floor reflection
   c.fillStyle = '#141e33';
   c.fillRect(0, 232, 960, 308);

   // Table 3D corners
   const nL = proj(-1, 0, 0), nR = proj(1, 0, 0);
   const fL = proj(-1, 2, 0), fR = proj(1, 2, 0);
   const mL = proj(-1, 1, 0), mR = proj(1, 1, 0);
   const cNear = proj(0, 0, 0), cFar = proj(0, 2, 0);

   // Table under-shadow & legs
   c.fillStyle = 'rgba(0,0,0,0.45)';
   c.beginPath();
   c.moveTo(fL.x - 10, fL.y + 52); c.lineTo(fR.x + 10, fR.y + 52);
   c.lineTo(nR.x + 28, nR.y + 62); c.lineTo(nL.x - 28, nL.y + 62);
   c.closePath(); c.fill();
   // Table front apron & frame
   c.fillStyle = '#0c2345';
   c.beginPath();
   c.moveTo(nL.x, nL.y); c.lineTo(nR.x, nR.y);
   c.lineTo(nR.x, nR.y + 26); c.lineTo(nL.x, nL.y + 26);
   c.closePath(); c.fill();
   c.strokeStyle = '#38bdf8'; c.lineWidth = 2; c.stroke();

   // Table playing surface (ITTF tournament royal blue)
   const tg = c.createLinearGradient(0, fL.y, 0, nL.y);
   tg.addColorStop(0, '#0f3d7a');
   tg.addColorStop(0.5, '#1354a3');
   tg.addColorStop(1, '#1b69c4');
   c.fillStyle = tg;
   c.beginPath();
   c.moveTo(fL.x, fL.y); c.lineTo(fR.x, fR.y);
   c.lineTo(nR.x, nR.y); c.lineTo(nL.x, nL.y);
   c.closePath(); c.fill();

   // Crisp white lines (perimeter + center service line)
   c.strokeStyle = '#f8fafc'; c.lineWidth = 3.2;
   c.stroke();
   c.lineWidth = 2;
   c.beginPath(); c.moveTo(cFar.x, cFar.y); c.lineTo(cNear.x, cNear.y); c.stroke();

   // Far paddle (behind net)
   drawPaddle(p2, 2.02, duo ? '#38bdf8' : rival.col, '#ffffff', false);

   // Ball behind net? Draw before net if y > 1
   const drawBallAndTrail = () => {
    // Landing shadow directly on table
    if (ball.y >= -0.1 && ball.y <= 2.1) {
     const sh = proj(ball.x, clamp(ball.y, 0, 2), 0);
     const sr = clamp(sh.s * 0.036 * (1 - ball.z * 0.45), 3, 14);
     c.beginPath(); c.ellipse(sh.x, sh.y, sr, sr * 0.5, 0, 0, TAU);
     c.fillStyle = 'rgba(0,0,0,0.44)'; c.fill();
     // Landing ring helper on near side
     if (state === 'play' && ball.vy < 0 && ball.y < 1.15) {
      c.beginPath(); c.ellipse(sh.x, sh.y, sr * 1.6, sr * 0.85, 0, 0, TAU);
      c.strokeStyle = 'rgba(245,184,65,0.58)'; c.lineWidth = 1.8; c.stroke();
     }
    }
    // Dual-layer glowing spin ribbon trail (wide outer aura + bright core)
    c.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
     const a = trail[i - 1], b = trail[i];
     const pa = proj(a.x, a.y, a.z), pb = proj(b.x, b.y, b.z);
     const frac = i / trail.length;
     const rgb = Math.abs(b.spX) > 1.3 ? '232,121,249' : b.spY > 1.6 ? '245,184,65' : b.spY < -0.6 ? '56,189,248' : '255,255,255';
     const w = Math.max(2, pb.s * 0.036 * frac);
     c.strokeStyle = `rgba(${rgb},${frac * 0.34})`;
     c.lineWidth = w * 2.1;
     c.beginPath(); c.moveTo(pa.x, pa.y); c.lineTo(pb.x, pb.y); c.stroke();
     c.strokeStyle = `rgba(${rgb},${frac * 0.88})`;
     c.lineWidth = w * 0.85;
     c.beginPath(); c.moveTo(pa.x, pa.y); c.lineTo(pb.x, pb.y); c.stroke();
    }
    // 3D Ping-Pong Ball
    const bp = proj(ball.x, ball.y, ball.z);
    const br = clamp(bp.s * 0.036, 4.5, 16);
    const bgBall = c.createRadialGradient(bp.x - br * 0.3, bp.y - br * 0.3, 1, bp.x, bp.y, br);
    bgBall.addColorStop(0, '#ffffff');
    bgBall.addColorStop(0.75, '#fef3c7');
    bgBall.addColorStop(1, '#f59e0b');
    c.beginPath(); c.arc(bp.x, bp.y, br, 0, TAU);
    c.fillStyle = bgBall; c.fill();
   };

   if (ball.y > NET_Y) drawBallAndTrail();

   // 3D Center Net (translucent mesh + crisp white top tape + posts)
   const nTopL = proj(-1.05, NET_Y, NET_H), nTopR = proj(1.05, NET_Y, NET_H);
   const nBotL = proj(-1.05, NET_Y, 0), nBotR = proj(1.05, NET_Y, 0);
   c.fillStyle = 'rgba(15,23,42,0.52)';
   c.beginPath();
   c.moveTo(nTopL.x, nTopL.y); c.lineTo(nTopR.x, nTopR.y);
   c.lineTo(nBotR.x, nBotR.y); c.lineTo(nBotL.x, nBotL.y);
   c.closePath(); c.fill();
   // Net grid mesh
   c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1;
   for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    c.beginPath();
    c.moveTo(lerp(nTopL.x, nTopR.x, f), lerp(nTopL.y, nTopR.y, f));
    c.lineTo(lerp(nBotL.x, nBotR.x, f), lerp(nBotL.y, nBotR.y, f));
    c.stroke();
   }
   for (let j = 1; j <= 3; j++) {
    const f = j / 4;
    c.beginPath();
    c.moveTo(nTopL.x, lerp(nTopL.y, nBotL.y, f));
    c.lineTo(nTopR.x, lerp(nTopR.y, nBotR.y, f));
    c.stroke();
   }
   // White net top tape & posts
   c.strokeStyle = '#ffffff'; c.lineWidth = 4;
   c.beginPath(); c.moveTo(nTopL.x, nTopL.y); c.lineTo(nTopR.x, nTopR.y); c.stroke();
   c.strokeStyle = '#94a3b8'; c.lineWidth = 5;
   c.beginPath(); c.moveTo(nTopL.x, nTopL.y); c.lineTo(nBotL.x, nBotL.y + 4); c.moveTo(nTopR.x, nTopR.y); c.lineTo(nBotR.x, nBotR.y + 4); c.stroke();

   if (ball.y <= NET_Y) drawBallAndTrail();

   // Near translucent player paddle (always on top of table/ball for clear sight!)
   drawPaddle(p1, -0.02, '#ef4444', '#fca5a5', true);

   // === Broadcast Scoreboard HUD ===
   const p2Label = duo ? 'PLAYER 2' : `${rival.name} (RD ${round + 1}/3)`;
   drawBroadcastBug(c, 18, 12, 370, 50, server === 0 ? '● YOU' : 'YOU', pts[0], server === 1 ? `● ${p2Label}` : p2Label, pts[1], '#f5b841', `RALLY ${rally}`);
   drawBroadcastBug(c, 670, 12, 272, 50, 'BALL SPEED', `${speedKmh} km/h`, 'SPIN', lastSpinLabel || (proSpin ? 'PRO SPIN' : 'READY'), '#38bdf8');

   // Serve instruction pill
   if (state === 'serve' && (server === 0 || duo)) {
    const whoServe = server === 0 ? 'CLICK OR PRESS SPACE TO SERVE' : 'P2: PRESS ENTER TO SERVE';
    hud.pill(310, 488, 340, 34, whoServe, '#f5b841');
   } else if (state === 'play') {
    const spinHint = duo ? 'P1: WASD + Space  ·  P2: Arrows + Enter' : 'SWIPE FAST FOR CURVE · HOLD SPACE FOR TOPSPIN SMASH';
    txt(c, spinHint, 480, 522, 12, 'rgba(203,213,225,0.72)', 'center', 700);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 195);
  }

  function key(k) {
   if (state === 'serve') {
    if (server === 0 && (k === 'Space' || (!duo && k === 'Enter'))) serveBall(0);
    else if (duo && server === 1 && k === 'Enter') serveBall(1);
   }
  }

  function touch(type, x, y, id) {
   if (type === 'up' || type === 'cancel') {
    touches.delete(id);
    if (p2.touchId === id) p2.touchId = null;
    return;
   }
   if (type === 'down') {
    touches.set(id, { x, y, side: duo && y < 270 ? 1 : 0 });
    if (state === 'serve') {
     if (server === 0 && (!duo || y >= 270)) serveBall(0);
     else if (duo && server === 1 && y < 270) serveBall(1);
    }
   }
   const info = touches.get(id) || { side: duo && y < 270 ? 1 : 0 };
   if (duo && info.side === 1) {
    p2.touchId = id;
    const pos = screenToPaddle(x, y, 2.0);
    p2.tx = pos.x; p2.tz = pos.z;
   } else {
    p1.mouseActive = true;
    const pos = screenToPaddle(x, y, 0.0);
    p1.tx = pos.x; p1.tz = pos.z;
   }
  }

  function pointer(type, x, y) {
   if (type === 'down') {
    if (state === 'serve' && server === 0) serveBall(0);
    p1.mouseActive = true;
    const pos = screenToPaddle(x, y, 0.0);
    p1.tx = pos.x; p1.tz = pos.z;
   } else if (type === 'move') {
    p1.mouseActive = true;
    const pos = screenToPaddle(x, y, 0.0);
    p1.tx = pos.x; p1.tz = pos.z;
   }
  }

  return { update, draw, key, pointer, touch };
 }

 registerGame({
  id: 'tabletennis',
  title: 'Spin Pong Pro',
  cat: 'Sports',
  counterpart: '3D Table Tennis',
  create: createTableTennis,
  description: 'Over-the-shoulder 3D table tennis with genuine topspin, backspin and banana-curve physics. First to 11 across 3 world pros or 2P.',
  guide: 'Mouse / ← ↑ ↓ →|Move paddle,Swipe laterally|Curve spin,Space|Topspin smash,S / Shift|Backspin chop',
  modes: ['World Tour AI', 'Pro Spin'],
  modeDetails: [
   'Battle 3 escalating table tennis pros (Kenji, Sofia, Viktor) to 11 points, win by 2.',
   'Amplified Magnus curve and high-velocity spin showdown straight against World Champion Viktor.'
  ],
  couch: [
   'Local 2-player 3D match! First to 11, win by 2. Swipe or press smash for lethal curve and topspin.',
   'W A S D + Space|P1 Near paddle,← ↑ ↓ → + Enter|P2 Far paddle,Drag on your half on touch'
  ],
  splitControls: [['Space'], ['Enter']],
  mastery: [
   'Swipe horizontally right as the ball touches your paddle to bend devastating sidespin curves.',
   'Win a match or sustain a 10-shot rally.',
   'Defeat Spin Master Sofia (Round 2) or win in Pro Spin.',
   'Win the 3-round World Tour Championship or win 11–5 or better in Pro Spin.'
  ],
  playTips: 'Watch the gold bounce ring on your half of the table. Move the paddle sideways on impact to whip magenta sidespin curves, or hold Space for blistering gold topspin drives.',
  aliases: 'table tennis ping pong 3d paddle spin pong sports multiplayer 2p racket',
  soundBank: 0,
  controller: ['Space', 'ShiftLeft'],
  cover(h) {
   const { c, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#060c1d', '#0f1f40', '#132a54');
   glow(300, 90, 180, '#38bdf855');
   // 3D Perspective Table
   path([160, 146, 440, 146, 540, 294, 60, 294], grad(0, 146, 0, 294, '#0f3d7a', '#1d6fd1'));
   path([160, 146, 440, 146, 540, 294, 60, 294], '#ffffff', 4);
   line(300, 146, 300, 294, '#ffffff', 3);
   // Net across middle
   path([114, 184, 486, 184, 486, 212, 114, 212], 'rgba(10,18,36,0.65)');
   line(114, 184, 486, 184, '#f8fafc', 4);
   // Curving glowing spin arc
   c.save();
   c.strokeStyle = '#e879f9';
   c.lineWidth = 7;
   c.beginPath();
   c.moveTo(410, 128);
   c.bezierCurveTo(300, 74, 180, 110, 232, 198 + float * 5);
   c.stroke();
   c.strokeStyle = '#f5b841';
   c.lineWidth = 3;
   c.stroke();
   c.restore();
   // Translucent red foreground paddle
   place(195, 224 + tilt * 6, 1, -0.35, () => {
    path([-10, 40, 10, 40, 12, 95, -12, 95], '#d97706');
    ell(0, 0, 44, 52, 'rgba(239,68,68,0.88)');
    c.beginPath(); c.ellipse(0, 0, 44, 52, 0, 0, Math.PI * 2); c.strokeStyle = '#fecaca'; c.lineWidth = 4; c.stroke();
   });
   // Glowing ping pong ball
   place(254, 178 + float * 6, 1, 0, () => {
    glow(0, 0, 34, '#fef08add');
    dot(0, 0, 16, '#ffffff');
    sparkle(-12, -12, 11, '#f5b841');
   });
   txt(c, 'SPIN PONG PRO', 300, 40, 24, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 3. SOCCERHEAD — Big Head Cup (Head Soccer + Local 2P)
 // =========================================================================
 function createSoccerHead(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const chaos = g.mode === 1;
  const duo = g.mode === 2;

  const GROUND = 454;
  const GOAL_W = 68;
  const BASE_GOAL_H = 148;
  const CUP_RIVALS = [
   { name: 'MATEO', country: 'ESP', jersey: '#ef4444', trim: '#f5b841', hair: '#1e1b4b', skin: '#f5c29b', spd: 325, jump: 560, skill: 0.72 },
   { name: 'KAI', country: 'JPN', jersey: '#a855f7', trim: '#38bdf8', hair: '#0f172a', skin: '#fbd3b0', spd: 375, jump: 600, skill: 0.86 },
   { name: 'ZIDANE', country: 'FRA', jersey: '#0f172a', trim: '#f5b841', hair: '#334155', skin: '#e8b58a', spd: 425, jump: 635, skill: 0.96 }
  ];

  const PU_TYPES = [
   { id: 'giant', label: 'GIANT BALL', col: '#f5b841', icon: '⚽' },
   { id: 'tiny', label: 'TINY GOAL', col: '#22c55e', icon: '▼' },
   { id: 'big', label: 'BIG GOAL', col: '#ef4444', icon: '▲' },
   { id: 'freeze', label: 'FREEZE FOE', col: '#38bdf8', icon: '❄' },
   { id: 'speed', label: 'SUPER SPEED', col: '#e879f9', icon: '⚡' }
  ];

  let cupRound = 0;
  let rival = duo
   ? { name: 'PLAYER 2', country: 'P2', jersey: '#ef4444', trim: '#fef08a', hair: '#450a0a', skin: '#f5c29b', spd: 380, jump: 600, skill: 1 }
   : CUP_RIVALS[0];

  let scores = [0, 0];
  let matchTime = duo || chaos ? 60 : 45;
  let goldenGoal = false;
  let totalPoints = 0;
  let kickOffTimer = 1.0;
  let roundOverTimer = 0;
  let netRipple = [0, 0];
  let time = 0, ended = false;
  let banner = { text: '', sub: '', t: 0, max: 1.5, col: '#f5b841' };

  const mkPlayer = (side) => ({
   side, x: side === 0 ? 240 : 720, y: GROUND, vx: 0, vy: 0,
   dir: side === 0 ? 1 : -1,
   kickAnim: 0, kickCool: 0,
   dashAnim: 0, dashCool: 0,
   freezeT: 0, speedT: 0,
   happyT: 0,
   goalScale: 1, goalScaleT: 0
  });
  let players = [mkPlayer(0), mkPlayer(1)];

  const ball = { x: 480, y: 210, vx: 0, vy: 0, r: 21, rot: 0, spin: 0, lastTouch: 0 };
  let giantBallT = 0;
  let bubbles = [];
  let bubbleTimer = chaos ? 3.0 : 5.8;
  let activeEffectText = '';
  let activeEffectT = 0;
  const touchState = { left: false, right: false, jump: false, kick: false, dash: false };

  function resetPositions(serveSide = -1) {
   players[0].x = 240; players[0].y = GROUND; players[0].vx = players[0].vy = 0; players[0].dir = 1;
   players[1].x = 720; players[1].y = GROUND; players[1].vx = players[1].vy = 0; players[1].dir = -1;
   ball.x = 480; ball.y = 185;
   ball.vx = serveSide === 0 ? -90 : serveSide === 1 ? 90 : rand(-70, 70);
   ball.vy = -40; ball.spin = 0;
   kickOffTimer = 0.85;
  }

  function startRound(idx) {
   cupRound = idx;
   if (!duo) rival = CUP_RIVALS[Math.min(idx, CUP_RIVALS.length - 1)];
   scores = [0, 0];
   matchTime = duo || chaos ? 60 : 45;
   goldenGoal = false;
   giantBallT = 0;
   bubbles = [];
   bubbleTimer = chaos ? 2.8 : 5.5;
   players = [mkPlayer(0), mkPlayer(1)];
   resetPositions(-1);
   const rName = duo ? 'LOCAL 2P MATCH' : chaos ? 'ARCADE CHAOS' : ['QUARTERFINAL', 'SEMIFINAL', 'CUP FINAL'][idx];
   banner = { text: rName, sub: duo ? '60s · WASD+Space vs Arrows+Enter' : `VS ${rival.name} (${rival.country})`, t: 1.5, max: 1.5, col: '#38bdf8' };
  }

  let crowdHype = 0;
  const ballTrail = [];
  function doKick(p) {
   if (p.kickCool > 0 || p.freezeT > 0) return;
   p.kickAnim = 0.24;
   p.kickCool = 0.30;
   const footX = p.x + p.dir * 32, footY = p.y - 18;
   const d = dist(footX, footY, ball.x, ball.y);
   const reach = ball.r + 42;
   if (d < reach) {
    const power = p.speedT > 0 ? 1.24 : 1.0;
    const highBall = ball.y < p.y - 45;
    ball.vx = p.dir * (highBall ? 700 : 635) * power + p.vx * 0.25;
    ball.vy = (highBall ? -255 : -375) * power;
    ball.spin = p.dir * 16;
    ball.lastTouch = p.side;
    g.fx('hit');
    g.shake(4.8);
    g.burst(ball.x, ball.y, '#f5b841', 16);
    g.burst(p.x, GROUND, '#4ade80', 6);
    g.ring?.(ball.x, ball.y, '#fef08a', 40);
    g.hitstop?.(0.038);
    g.note?.(55, 0.08, 'triangle', 0.16);
   } else {
    g.fx('tap');
   }
  }

  function doDashHeader(p) {
   if (p.dashCool > 0 || p.freezeT > 0) return;
   p.dashAnim = 0.28;
   p.dashCool = 1.0;
   const boost = p.speedT > 0 ? 645 : 545;
   p.vx = p.dir * boost;
   if (p.y >= GROUND - 2) p.vy = -315;
   g.fx('jump');
   g.burst(p.x - p.dir * 18, p.y - 38, p.side === 0 ? '#38bdf8' : '#ef4444', 12);
  }

  function applyPowerUp(pu, bySide) {
   const me = players[bySide], foe = players[1 - bySide];
   activeEffectText = `${bySide === 0 ? 'P1' : (duo ? 'P2' : rival.name)}: ${pu.label}!`;
   activeEffectT = 2.4;
   crowdHype = Math.max(crowdHype, 1.0);
   g.fx('clear');
   playFanfare(g, 'sweet');
   g.burst(pu.x, pu.y, pu.col, 24);
   g.ring?.(pu.x, pu.y, pu.col, 52);
   g.popup(pu.x, pu.y - 18, pu.label + '!', pu.col);

   if (pu.id === 'giant') {
    giantBallT = 8.0;
   } else if (pu.id === 'tiny') {
    me.goalScale = 0.62; me.goalScaleT = 8.5;
   } else if (pu.id === 'big') {
    foe.goalScale = 1.38; foe.goalScaleT = 8.5;
   } else if (pu.id === 'freeze') {
    foe.freezeT = 3.4; foe.vx = 0;
    g.burst(foe.x, foe.y - 42, '#bae6fd', 24);
   } else if (pu.id === 'speed') {
    me.speedT = 7.0;
   }
  }

  function scoreGoal(scorerSide) {
   scores[scorerSide]++;
   netRipple[1 - scorerSide] = 1.0;
   players[scorerSide].happyT = 1.8;
   crowdHype = 2.4;
   ballTrail.length = 0;
   g.fx('score');
   playFanfare(g, goldenGoal ? 'victory' : 'charge');
   g.hitstop?.(0.085);
   g.shake(8.5);
   const gCol = scorerSide === 0 ? '#38bdf8' : '#ef4444';
   g.flash?.(gCol, 0.30);
   const gx = scorerSide === 0 ? 905 : 55;
   g.ring?.(gx, GROUND - 70, gCol, 92);
   g.ring?.(gx, GROUND - 70, '#f5b841', 54);
   g.burst(gx, GROUND - 70, gCol, 40);
   g.burst(gx, GROUND - 70, '#f5b841', 24);

   if (scorerSide === 0) {
    totalPoints += 350 + (goldenGoal ? 500 : 0);
    g.score(totalPoints);
    if (scores[0] >= 3) g.medal(0);
    if (chaos && scores[0] >= 8) g.medal(2);
   }

   banner = {
    text: goldenGoal ? 'GOLDEN GOAL!!' : 'GOAL!!',
    sub: `${scores[0]} — ${scores[1]}`,
    t: 1.45, max: 1.45,
    col: gCol
   };

   if (goldenGoal) {
    finishMatch();
    return;
   }
   resetPositions(1 - scorerSide);
  }

  function finishMatch() {
   if (ended) return;
   const p1Won = scores[0] > scores[1];
   if (duo) {
    ended = true;
    g.over(p1Won ? 'Player 1 Wins!' : 'Player 2 Wins!', `Final Score ${scores[0]}–${scores[1]}`);
    return;
   }
   if (p1Won) {
    totalPoints += 600 + (scores[0] - scores[1]) * 180;
    g.score(totalPoints);
    if (scores[0] - scores[1] >= 3) g.medal(1);
    if (chaos) {
     if (scores[0] >= 8) g.medal(2);
     ended = true;
     g.over('Arcade Chaos Victory!', `Defeated ${rival.name} ${scores[0]}–${scores[1]}`);
     return;
    }
    if (cupRound >= 1) g.medal(1);
    if (cupRound >= 2) {
     g.medal(2);
     ended = true;
     g.over('Big Head Cup Champion!', `Lifted the Trophy · Final ${scores[0]}–${scores[1]}`);
     return;
    }
    roundOverTimer = 2.0;
    banner = { text: 'ADVANCING!', sub: `Next match: ${CUP_RIVALS[cupRound + 1].name}`, t: 2.0, max: 2.0, col: '#f5b841' };
    g.fx('clear');
   } else {
    ended = true;
    g.over('Full Time', `${rival.name} won ${scores[1]}–${scores[0]}`);
   }
  }

  startRound(0);

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (activeEffectT > 0) activeEffectT = Math.max(0, activeEffectT - dt);
   if (crowdHype > 0) crowdHype = Math.max(0, crowdHype - dt);
   netRipple[0] = Math.max(0, netRipple[0] - dt * 2.2);
   netRipple[1] = Math.max(0, netRipple[1] - dt * 2.2);
   if (Math.hypot(ball.vx, ball.vy) > 460) {
    ballTrail.push({ x: ball.x, y: ball.y, r: ball.r });
    if (ballTrail.length > 14) ballTrail.shift();
   } else if (ballTrail.length > 0) {
    ballTrail.shift();
   }
   if (ended) return;

   if (roundOverTimer > 0) {
    roundOverTimer -= dt;
    if (roundOverTimer <= 0) startRound(cupRound + 1);
    return;
   }

   // Timers
   if (giantBallT > 0) giantBallT = Math.max(0, giantBallT - dt);
   ball.r = lerp(ball.r, giantBallT > 0 ? 37 : 21, clamp(dt * 8, 0, 1));

   for (const p of players) {
    p.kickAnim = Math.max(0, p.kickAnim - dt);
    p.kickCool = Math.max(0, p.kickCool - dt);
    p.dashAnim = Math.max(0, p.dashAnim - dt);
    p.dashCool = Math.max(0, p.dashCool - dt);
    p.freezeT = Math.max(0, p.freezeT - dt);
    p.speedT = Math.max(0, p.speedT - dt);
    p.happyT = Math.max(0, p.happyT - dt);
    if (p.goalScaleT > 0) {
     p.goalScaleT -= dt;
     if (p.goalScaleT <= 0) p.goalScale = 1;
    }
   }

   if (kickOffTimer > 0) {
    kickOffTimer -= dt;
    return;
   }

   // Clock
   if (!goldenGoal) {
    matchTime -= dt;
    if (matchTime <= 0) {
     matchTime = 0;
     if (scores[0] === scores[1]) {
      goldenGoal = true;
      banner = { text: 'GOLDEN GOAL!', sub: 'Next Goal Wins Immediately!', t: 1.8, max: 1.8, col: '#f5b841' };
      g.fx('clear');
     } else {
      finishMatch();
      return;
     }
    }
   }

   // Spawn Floating Power-Up Bubbles
   bubbleTimer -= dt;
   if (bubbleTimer <= 0 && bubbles.length < (chaos ? 3 : 2)) {
    const t = PU_TYPES[Math.floor(gameRoll() * PU_TYPES.length)];
    bubbles.push({
     ...t,
     x: rand(220, 740), y: rand(130, 265),
     vx: rand(-35, 35), phase: rand(0, TAU), life: 11
    });
    bubbleTimer = chaos ? rand(3.5, 5.5) : rand(6.5, 9.5);
   }
   for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += Math.sin(time * 3 + b.phase) * 26 * dt;
    if (b.x < 170 || b.x > 790) b.vx *= -1;
    if (b.life <= 0) { bubbles.splice(i, 1); continue; }
    // Ball hits bubble
    if (dist(ball.x, ball.y, b.x, b.y) < ball.r + 24) {
     applyPowerUp(b, ball.lastTouch);
     bubbles.splice(i, 1);
     continue;
    }
    // Player head hits bubble
    for (const p of players) {
     if (dist(p.x, p.y - 54, b.x, b.y) < 30 + 22) {
      applyPowerUp(b, p.side);
      bubbles.splice(i, 1);
      break;
     }
    }
   }

   // === P1 Controls ===
   const p1 = players[0];
   if (p1.freezeT <= 0) {
    const mv1 = Number(g.down('KeyD') || (!duo && g.down('ArrowRight')) || touchState.right)
              - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')) || touchState.left);
    const spd1 = 385 * (p1.speedT > 0 ? 1.38 : 1);
    if (p1.dashAnim <= 0) p1.vx = lerp(p1.vx, mv1 * spd1, clamp(dt * 18, 0, 1));
    if (mv1) p1.dir = mv1 > 0 ? 1 : -1;
    if ((g.down('KeyW') || (!duo && g.down('ArrowUp')) || touchState.jump) && p1.y >= GROUND - 1) {
     p1.vy = -595;
     g.fx('jump');
    }
   }

   // === P2 / AI Controls ===
   const p2 = players[1];
   if (p2.freezeT <= 0) {
    if (duo) {
     const mv2 = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
     const spd2 = 385 * (p2.speedT > 0 ? 1.38 : 1);
     if (p2.dashAnim <= 0) p2.vx = lerp(p2.vx, mv2 * spd2, clamp(dt * 18, 0, 1));
     if (mv2) p2.dir = mv2 > 0 ? 1 : -1;
     if (g.down('ArrowUp') && p2.y >= GROUND - 1) {
      p2.vy = -595;
      g.fx('jump');
     }
    } else {
     // Smart competitive Head Soccer AI
     const spd2 = rival.spd * (p2.speedT > 0 ? 1.32 : 1);
     let targetX = clamp(ball.x + 28, 140, 845);
     if (ball.x < 340 && ball.vx < -80) targetX = clamp(ball.x + 180, 480, 760); // Hold midfield if ball is far away
     const dx = targetX - p2.x;
     const mv = Math.abs(dx) > 16 ? Math.sign(dx) : 0;
     if (p2.dashAnim <= 0) p2.vx = lerp(p2.vx, mv * spd2, clamp(dt * 14, 0, 1));
     p2.dir = ball.x <= p2.x + 20 ? -1 : 1;
     // Jump to head high balls
     if (p2.y >= GROUND - 1 && Math.abs(ball.x - p2.x) < 95 && ball.y < GROUND - 85 && ball.y > GROUND - 250 && gameRoll() < rival.skill * 0.2) {
      p2.vy = -rival.jump;
      g.fx('jump');
     }
     // Power kick when ball is close in front
     if (p2.kickCool <= 0 && dist(p2.x - 28, p2.y - 20, ball.x, ball.y) < ball.r + 36 && ball.x < p2.x + 15) {
      doKick(p2);
     }
     // Dash-header when ball is airborne in attack zone
     if (p2.dashCool <= 0 && ball.x < p2.x && p2.x - ball.x < 130 && ball.y < GROUND - 70 && ball.y > GROUND - 170 && gameRoll() < 0.045 * rival.skill) {
      doDashHeader(p2);
     }
    }
   }

   // Integrate Players
   for (const p of players) {
    p.vy += 1480 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; }
    p.x = clamp(p.x, GOAL_W + 26, 960 - GOAL_W - 26);
   }

   // Player-player body separation
   const pdx = players[1].x - players[0].x, pdy = players[1].y - players[0].y;
   const pDist = Math.hypot(pdx, pdy);
   if (pDist < 54 && pDist > 0.1) {
    const push = (54 - pDist) * 0.5;
    const nx = pdx / pDist;
    players[0].x -= nx * push;
    players[1].x += nx * push;
   }

   // === Ball Physics ===
   ball.vy += 1060 * dt;
   ball.vx += ball.spin * 14 * dt; // Magnus spin curve
   ball.spin *= Math.pow(0.96, dt * 60);
   ball.x += ball.vx * dt;
   ball.y += ball.vy * dt;
   ball.rot += (ball.vx * 0.025 + ball.spin * 0.18) * dt;

   // Pitch ground bounce
   if (ball.y + ball.r > GROUND) {
    ball.y = GROUND - ball.r;
    if (Math.abs(ball.vy) > 90) {
     ball.vy = -ball.vy * 0.78;
     ball.vx *= 0.94;
     g.fx('tap');
    } else {
     ball.vy = 0;
     ball.vx *= 0.96;
    }
   }
   // Ceiling bounce
   if (ball.y - ball.r < 68) {
    ball.y = 68 + ball.r;
    ball.vy = Math.abs(ball.vy) * 0.75;
   }

   // Goal & Crossbar collisions
   const gH0 = BASE_GOAL_H * players[0].goalScale;
   const gH1 = BASE_GOAL_H * players[1].goalScale;
   const crossY0 = GROUND - gH0;
   const crossY1 = GROUND - gH1;

   // Left Goal check (P2 scores!)
   if (ball.x - ball.r < GOAL_W) {
    if (ball.y > crossY0 + 6) {
     if (ball.x < GOAL_W - 12) {
      scoreGoal(1);
      return;
     }
    } else if (dist(ball.x, ball.y, GOAL_W, crossY0) < ball.r + 7) {
     // Metallic crossbar clang!
     const ang = Math.atan2(ball.y - crossY0, ball.x - GOAL_W);
     const sp = Math.max(260, Math.hypot(ball.vx, ball.vy) * 0.85);
     ball.vx = Math.cos(ang) * sp;
     ball.vy = Math.sin(ang) * sp;
     g.fx('hit'); g.shake(4); g.burst(GOAL_W, crossY0, '#ffffff', 12);
    } else if (ball.x - ball.r < 12) {
     ball.x = 12 + ball.r;
     ball.vx = Math.abs(ball.vx) * 0.82;
    }
   }

   // Right Goal check (P1 scores!)
   if (ball.x + ball.r > 960 - GOAL_W) {
    if (ball.y > crossY1 + 6) {
     if (ball.x > 960 - GOAL_W + 12) {
      scoreGoal(0);
      return;
     }
    } else if (dist(ball.x, ball.y, 960 - GOAL_W, crossY1) < ball.r + 7) {
     const ang = Math.atan2(ball.y - crossY1, ball.x - (960 - GOAL_W));
     const sp = Math.max(260, Math.hypot(ball.vx, ball.vy) * 0.85);
     ball.vx = Math.cos(ang) * sp;
     ball.vy = Math.sin(ang) * sp;
     g.fx('hit'); g.shake(4); g.burst(960 - GOAL_W, crossY1, '#ffffff', 12);
    } else if (ball.x + ball.r > 948) {
     ball.x = 948 - ball.r;
     ball.vx = -Math.abs(ball.vx) * 0.82;
    }
   }

   // Big-Head & Body Collisions with Soccer Ball
   for (const p of players) {
    const headX = p.x, headY = p.y - 54, headR = 30;
    const dx = ball.x - headX, dy = ball.y - headY;
    const d = Math.hypot(dx, dy);
    const minD = headR + ball.r;
    if (d < minD && d > 0.001) {
     const nx = dx / d, ny = dy / d;
     ball.x = headX + nx * (minD + 1);
     ball.y = headY + ny * (minD + 1);
     const dashMul = p.dashAnim > 0 ? 1.48 : 1.0;
     const sp = Math.max(330, Math.hypot(ball.vx, ball.vy) * 0.88) * dashMul;
     ball.vx = nx * sp + p.vx * 0.55;
     ball.vy = ny * sp + p.vy * 0.35 - (p.dashAnim > 0 ? 110 : 50);
     ball.spin = clamp(p.vx * 0.03, -12, 12);
     ball.lastTouch = p.side;
     g.fx(p.dashAnim > 0 ? 'hit' : 'tap');
     if (p.dashAnim > 0) {
      g.shake(4);
      g.burst(ball.x, ball.y, '#f5b841', 12);
     }
    }
    // Lower body collision
    const bx = p.x, by = p.y - 18, br = 18;
    const bdx = ball.x - bx, bdy = ball.y - by;
    const bd = Math.hypot(bdx, bdy);
    if (bd < br + ball.r && bd > 0.001) {
     const nx = bdx / bd, ny = bdy / bd;
     ball.x = bx + nx * (br + ball.r + 1);
     ball.y = by + ny * (br + ball.r + 1);
     ball.vx = nx * 280 + p.vx * 0.65;
     ball.vy = Math.min(-140, ny * 260);
     ball.lastTouch = p.side;
     g.fx('tap');
    }
   }

   // Cap max ball speed cleanly
   const curSp = Math.hypot(ball.vx, ball.vy);
   if (curSp > 980) { ball.vx *= 980 / curSp; ball.vy *= 980 / curSp; }
  }

  function drawGoal(leftSide, goalH, ripple) {
   const topY = GROUND - goalH;
   const x0 = leftSide ? 10 : 960 - GOAL_W;
   const xFront = leftSide ? GOAL_W : 960 - GOAL_W;
   const xBack = leftSide ? 12 : 948;

   // Goal net backing with ripple bulge
   const bulge = Math.sin(ripple * Math.PI * 5) * ripple * 12 * (leftSide ? -1 : 1);
   c.save();
   c.fillStyle = 'rgba(241,245,249,0.14)';
   c.beginPath();
   c.moveTo(xFront, topY);
   c.lineTo(xBack + bulge, topY + 12);
   c.lineTo(xBack + bulge, GROUND);
   c.lineTo(xFront, GROUND);
   c.closePath();
   c.fill();

   // Net mesh lines
   c.strokeStyle = 'rgba(255,255,255,0.34)';
   c.lineWidth = 1.2;
   for (let i = 1; i < 6; i++) {
    const mx = lerp(xFront, xBack + bulge, i / 6);
    c.beginPath(); c.moveTo(mx, lerp(topY, topY + 12, i / 6)); c.lineTo(mx, GROUND); c.stroke();
   }
   for (let j = 1; j < 7; j++) {
    const my = lerp(topY + 10, GROUND, j / 7);
    c.beginPath(); c.moveTo(xFront, my); c.lineTo(xBack + bulge, my); c.stroke();
   }
   // Goal frame & crossbar
   c.strokeStyle = '#f8fafc'; c.lineWidth = 7; c.lineCap = 'round';
   c.beginPath();
   c.moveTo(xBack, GROUND); c.lineTo(xBack, topY + 10); c.lineTo(xFront, topY); c.lineTo(xFront, GROUND);
   c.stroke();
   c.restore();
  }

  function drawBigHeadPlayer(p, cfg) {
   c.save();
   c.translate(p.x, p.y);
   // Ground shadow
   const sh = clamp(1 - (GROUND - p.y) / 240, 0.35, 1);
   c.beginPath(); c.ellipse(0, 2, 26 * sh, 6 * sh, 0, 0, TAU);
   c.fillStyle = 'rgba(0,0,0,0.42)'; c.fill();

   // Speed aura
   if (p.speedT > 0) {
    c.beginPath(); c.arc(0, -44, 42 + Math.sin(time * 16) * 4, 0, TAU);
    c.fillStyle = 'rgba(232,121,249,0.22)'; c.fill();
   }
   // Dash-header flame
   if (p.dashAnim > 0) {
    c.fillStyle = 'rgba(245,184,65,0.45)';
    c.beginPath(); c.ellipse(-p.dir * 26, -54, 34, 18, 0, 0, TAU); c.fill();
   }

   // Articulated kicking leg + cleat
   const kickSwing = p.kickAnim > 0 ? Math.sin((p.kickAnim / 0.24) * Math.PI) * 1.35 : 0;
   const runSwing = Math.abs(p.vx) > 25 && p.y >= GROUND - 2 ? Math.sin(time * 16) * 0.45 : 0;
   // Back foot
   c.save();
   c.translate(-p.dir * 6, -12);
   c.rotate(-runSwing);
   rr(c, -6, 0, 14, 12, 5, '#0f172a', '#ffffff', 1.2);
   c.restore();
   // Front kicking cleat
   c.save();
   c.translate(p.dir * 6, -14);
   c.rotate(p.dir * (-kickSwing + runSwing));
   rr(c, p.dir > 0 ? -4 : -22, -2, 26, 13, 6, cfg.trim, '#0f172a', 1.8);
   c.restore();

   // Compact stylized jersey torso
   rr(c, -15, -34, 30, 22, 8, cfg.jersey, '#0f172a', 2);
   rr(c, -4, -34, 8, 22, 2, cfg.trim);

   // Iconic Oversized Expressive Head!
   c.save();
   c.translate(0, -56);
   c.rotate(clamp(p.vx * 0.0004, -0.18, 0.18));
   // Head sphere
   const hg = c.createRadialGradient(-8, -10, 4, 0, 0, 32);
   hg.addColorStop(0, '#ffe4cc');
   hg.addColorStop(0.75, cfg.skin);
   hg.addColorStop(1, '#c9936d');
   c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fillStyle = hg; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 2.4; c.stroke();

   // Hair & sports headband
   c.beginPath(); c.arc(0, -4, 30, Math.PI * 1.05, Math.PI * 1.95);
   c.fillStyle = cfg.hair; c.fill();
   rr(c, -28, -16, 56, 8, 3, cfg.jersey, cfg.trim, 1.2);

   // Eyes tracking the soccer ball!
   const lookAng = Math.atan2(ball.y - (p.y - 56), ball.x - p.x);
   const lx = Math.cos(lookAng) * 2.8, ly = Math.sin(lookAng) * 2.2;
   for (const ex of [p.dir * 7 - 7, p.dir * 7 + 7]) {
    c.beginPath(); c.ellipse(ex, -1, 5.2, 6.2, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.strokeStyle = '#0f172a'; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.arc(ex + lx, -1 + ly, 2.5, 0, TAU); c.fillStyle = '#0f172a'; c.fill();
   }
   // Expressive mouth (ecstatic smile on goal or determined grit)
   c.strokeStyle = '#7c2d12'; c.lineWidth = 2.4; c.lineCap = 'round';
   c.beginPath();
   if (p.happyT > 0) {
    c.arc(p.dir * 6, 10, 8, 0.1, Math.PI - 0.1);
   } else if (p.freezeT > 0) {
    c.moveTo(p.dir * 4 - 6, 13); c.lineTo(p.dir * 4 + 6, 13);
   } else {
    c.arc(p.dir * 6, 11, 6, 0.25, Math.PI - 0.25);
   }
   c.stroke();
   c.restore();

   // Ice Freeze block overlay!
   if (p.freezeT > 0) {
    rr(c, -36, -92, 72, 94, 12, 'rgba(56,189,248,0.42)', '#bae6fd', 2.5);
    txt(c, '❄', 0, -48, 28, '#e0f2fe', 'center', 900);
   }
   c.restore();
  }

  function draw() {
   // Floodlit night stadium sky
   const sky = c.createLinearGradient(0, 0, 0, 340);
   sky.addColorStop(0, '#050b1c');
   sky.addColorStop(0.6, '#0f2147');
   sky.addColorStop(1, '#1a3566');
   c.fillStyle = sky;
   c.fillRect(0, 0, 960, 540);

   // Stadium floodlight beams
   for (const fx of [140, 820]) {
    const fl = c.createRadialGradient(fx, 40, 6, fx, 40, 260);
    fl.addColorStop(0, 'rgba(254,249,195,0.34)');
    fl.addColorStop(1, 'rgba(254,249,195,0)');
    c.fillStyle = fl;
    c.fillRect(fx - 260, 0, 520, 300);
    rr(c, fx - 24, 24, 48, 16, 4, '#f8fafc', '#94a3b8', 2);
   }

   // Cheering Stadium Stands with Goal Wave & Flashbulbs
   drawCrowdStrip(c, 0, 240, 960, 120, time, 6, undefined, crowdHype + (goldenGoal ? 0.8 : 0));
   // Pitchside digital ad boards
   rr(c, 0, 360, 960, 28, 0, '#0c1b36', '#38bdf8', 1.5);
   txt(c, 'BIG HEAD CUP   ·   NEXUS STADIUM   ·   POWER-UP ARENA   ·   WORLD FINALS', 480, 375, 11, '#bae6fd', 'center', 800);

   // Lush striped soccer pitch
   const pitch = c.createLinearGradient(0, 388, 0, 540);
   pitch.addColorStop(0, '#15803d');
   pitch.addColorStop(0.55, '#16a34a');
   pitch.addColorStop(1, '#14532d');
   c.fillStyle = pitch;
   c.fillRect(0, 388, 960, 152);
   c.fillStyle = 'rgba(255,255,255,0.06)';
   for (let x = 0; x < 960; x += 64) c.fillRect(x, 388, 32, 152);
   // Crisp touchline & center line
   c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
   c.beginPath(); c.moveTo(0, GROUND); c.lineTo(960, GROUND); c.moveTo(480, 388); c.lineTo(480, GROUND); c.stroke();

   // Floating Arena Power-Up Bubbles
   for (const b of bubbles) {
    c.save();
    c.translate(b.x, b.y);
    const pulse = 1 + Math.sin(time * 6 + b.phase) * 0.08;
    c.scale(pulse, pulse);
    c.beginPath(); c.arc(0, 0, 23, 0, TAU);
    c.fillStyle = 'rgba(10,18,36,0.78)'; c.fill();
    c.strokeStyle = b.col; c.lineWidth = 3; c.stroke();
    txt(c, b.icon, 0, -2, 18, b.col, 'center', 900);
    txt(c, b.label.split(' ')[0], 0, 14, 8, '#f8fafc', 'center', 800);
    c.restore();
   }

   // Goals (drawn behind/around players)
   drawGoal(true, BASE_GOAL_H * players[0].goalScale, netRipple[0]);
   drawGoal(false, BASE_GOAL_H * players[1].goalScale, netRipple[1]);

   // Players
   drawBigHeadPlayer(players[0], { jersey: '#2563eb', trim: '#38bdf8', hair: '#1e293b', skin: '#f7cba4' });
   drawBigHeadPlayer(players[1], rival);

   // Blazing power-kick comet trail behind soccer ball!
   for (let i = 0; i < ballTrail.length; i++) {
    const bt = ballTrail[i];
    const frac = (i + 1) / ballTrail.length;
    c.beginPath(); c.arc(bt.x, bt.y, bt.r * frac * 0.88, 0, TAU);
    c.fillStyle = `rgba(245,184,65,${frac * 0.36})`; c.fill();
   }

   // Classic Pentagon Soccer Ball
   c.save();
   // Ground shadow
   const bsh = clamp(1 - (GROUND - ball.y) / 360, 0.3, 1);
   c.beginPath(); c.ellipse(ball.x, GROUND + 2, ball.r * bsh, 5 * bsh, 0, 0, TAU);
   c.fillStyle = 'rgba(0,0,0,0.4)'; c.fill();
   c.translate(ball.x, ball.y);
   c.rotate(ball.rot);
   c.beginPath(); c.arc(0, 0, ball.r, 0, TAU);
   c.fillStyle = '#ffffff'; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.stroke();
   // Pentagon patches
   c.fillStyle = '#0f172a';
   c.beginPath(); c.arc(0, 0, ball.r * 0.34, 0, TAU); c.fill();
   for (let i = 0; i < 5; i++) {
    const a = i * (TAU / 5);
    c.beginPath();
    c.arc(Math.cos(a) * ball.r * 0.82, Math.sin(a) * ball.r * 0.82, ball.r * 0.25, 0, TAU);
    c.fill();
   }
   c.restore();

   // Broadcast Stadium Scoreboard
   const clockTxt = goldenGoal ? 'GOLDEN GOAL' : String(Math.ceil(matchTime)).padStart(2, '0') + 's';
   drawBroadcastBug(c, 225, 10, 510, 50, 'LEO (P1)', scores[0], `${rival.name} (${rival.country})`, scores[1], goldenGoal ? '#f5b841' : '#38bdf8', clockTxt);
   if (activeEffectT > 0) {
    hud.pill(325, 68, 310, 28, activeEffectText, '#f5b841');
   }

   // Subtle bottom touch/arcade buttons strip (below pitch line y=476..528)
   if (!duo) {
    hud.button(20, 480, 82, 44, '◀', touchState.left, '#38bdf8');
    hud.button(110, 480, 82, 44, '▶', touchState.right, '#38bdf8');
    hud.button(658, 480, 92, 44, 'JUMP', touchState.jump, '#22c55e');
    hud.button(758, 480, 92, 44, 'HEADER', players[0].dashAnim > 0, '#e879f9');
    hud.button(858, 480, 84, 44, 'KICK!', players[0].kickAnim > 0, '#f5b841');
    txt(c, 'HIT FLOATING BUBBLES FOR POWER-UPS · SPACE: KICK · S/X: DASH-HEADER', 424, 502, 11, '#cbd5e1', 'center', 700);
   } else {
    txt(c, 'P1: WASD + SPACE (Kick) / S (Header)    ·    P2: ARROWS + ENTER (Kick) / ↓ (Header)', 480, 502, 13, '#e2e8f0', 'center', 800);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 210);
  }

  function key(k) {
   if (k === 'Space' || k === 'KeyF') doKick(players[0]);
   else if (k === 'KeyS' || k === 'KeyX' || (!duo && k === 'ArrowDown')) doDashHeader(players[0]);
   if (duo) {
    if (k === 'Enter' || k === 'ShiftRight') doKick(players[1]);
    else if (k === 'ArrowDown') doDashHeader(players[1]);
   }
  }

  function pointer(type, x, y) {
   if (type === 'up') {
    touchState.left = touchState.right = touchState.jump = false;
    return;
   }
   if (type === 'down') {
    if (y >= 472) {
     if (x < 105) touchState.left = true;
     else if (x < 200) touchState.right = true;
     else if (x >= 655 && x < 754) touchState.jump = true;
     else if (x >= 754 && x < 855) doDashHeader(players[0]);
     else if (x >= 855) doKick(players[0]);
    } else {
     // Click anywhere in playfield kicks toward target!
     doKick(players[0]);
    }
   }
  }

  function touch(type, x, y, id) {
   pointer(type, x, y);
  }

  return { update, draw, key, pointer, touch };
 }

 registerGame({
  id: 'soccerhead',
  title: 'Big Head Cup',
  cat: 'Sports',
  counterpart: 'Head Soccer',
  create: createSoccerHead,
  description: 'Fast, hilarious 1v1 big-head stadium soccer with power kicks, dash-headers, arena power-up bubbles, golden goal overtime and 2P.',
  guide: 'A D / ← →|Run,W / ↑|Jump,Space|Power-Kick,S / X|Dash-Header,Tap bottom buttons on touch',
  modes: ['Cup Tournament', 'Arcade Chaos'],
  modeDetails: [
   'Battle through Quarterfinal, Semifinal and Cup Final against 3 escalating international rivals.',
   '60-second high-voltage match with rapid arena power-up bubbles (Giant Ball, Freeze, Big Goal, Super Speed).'
  ],
  couch: [
   'Local 2-player 60-second showdown with arena power-up bubbles and Golden Goal overtime!',
   'W A S D + Space|P1 Move · Header · Kick,← ↑ ↓ → + Enter|P2 Move · Header · Kick'
  ],
  splitControls: [['KeyW', 'Space', 'KeyS'], ['ArrowUp', 'Enter', 'ArrowDown']],
  mastery: [
   'Time a Dash-Header in mid-air to rocket high balls past your rival and pop overhead power-up bubbles.',
   'Score 3 goals in a single match.',
   'Win a match by 3+ goals or advance to the Cup Final.',
   'Win the 3-round Cup Tournament or score 8+ goals in Arcade Chaos.'
  ],
  playTips: 'Pop overhead bubbles with the ball or your head: Freeze locks your rival in ice, Tiny Goal shrinks your net, and Big Goal expands theirs. Tied at 0:00 triggers instant Golden Goal overtime!',
  aliases: 'head soccer big head football soccer cup goal kick header powerup sports 2p multiplayer',
  soundBank: 0,
  controller: ['Space', 'KeyX', 'ArrowUp'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#060f28', '#122959', '#1d407c');
   glow(110, 48, 120, '#fef9c399');
   glow(490, 48, 120, '#fef9c399');
   // Pitch
   rect(0, 224, 600, 96, grad(0, 224, 0, 320, '#15803d', '#16a34a', '#14532d'));
   line(0, 266, 600, 266, '#ffffffaa', 4);
   // Goal on right
   path([510, 142, 588, 152, 588, 266, 510, 266], 'rgba(255,255,255,0.2)');
   path([510, 266, 510, 142, 588, 152, 588, 266], '#f8fafc', 6);
   // Power-up bubble floating
   place(315, 76 + float * 5, 1, 0, () => {
    glow(0, 0, 34, '#38bdf899');
    dot(0, 0, 22, '#0f172a');
    c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.stroke();
    txt(c, '⚡', 0, 2, 20, '#f5b841', 'center', 900);
   });
   // Left Blue Big-Head Athlete leaping
   place(176, 210 + float * 6, 1.15, tilt * 0.08, () => {
    rect(-14, 18, 28, 24, '#2563eb');
    dot(0, -10, 34, '#f7cba4');
    c.beginPath(); c.arc(0, -10, 34, 0, Math.PI * 2); c.strokeStyle = '#0f172a'; c.lineWidth = 3; c.stroke();
    path([-33, -18, 33, -18, 30, -34, 0, -44, -30, -34], '#1e293b');
    rect(-32, -24, 64, 9, '#2563eb');
    dot(8, -10, 6, '#ffffff'); dot(10, -10, 3, '#0f172a');
    dot(22, -10, 6, '#ffffff'); dot(24, -10, 3, '#0f172a');
    // Kicking boot
    ell(34, 34, 16, 8, '#38bdf8', -0.4);
   });
   // Right Red Big-Head Rival
   place(444, 224 - float * 5, 1.05, -tilt * 0.08, () => {
    rect(-14, 18, 28, 24, '#ef4444');
    dot(0, -10, 32, '#e8b58a');
    c.beginPath(); c.arc(0, -10, 32, 0, Math.PI * 2); c.strokeStyle = '#0f172a'; c.lineWidth = 3; c.stroke();
    rect(-30, -24, 60, 8, '#ef4444');
    dot(-10, -10, 5.5, '#ffffff'); dot(-12, -10, 2.8, '#0f172a');
    dot(-22, -10, 5.5, '#ffffff'); dot(-24, -10, 2.8, '#0f172a');
   });
   // Blazing soccer ball between them
   place(310, 174 - float * 7, 1, 0, () => {
    glow(0, 0, 44, '#f5b841cc');
    dot(0, 0, 25, '#ffffff');
    dot(0, 0, 9, '#0f172a');
    for (let i = 0; i < 5; i++) {
     const a = i * 1.256;
     dot(Math.cos(a) * 20, Math.sin(a) * 20, 6.5, '#0f172a');
    }
    sparkle(-22, -18, 12, '#fef08a');
   });
   txt(c, 'BIG HEAD CUP', 300, 32, 24, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 4. F1 — Grand Prix 3D (Formula 1 / Monaco GP)
 // =========================================================================
 function createF1(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const timeTrial = g.mode === 1;
  const TOTAL_LAPS = 3;

  // Build authentic Monaco / Grand Prix closed circuit (260 road segments)
  const SEG_LEN = 120;
  const N = 260;
  const segments = [];
  const DRS_ZONES = [[22, 62], [176, 214]];
  const PIT_SEG_START = 242, PIT_SEG_END = 259;

  for (let i = 0; i < N; i++) {
   let curve = 0, elev = 0;
   // Sector 1: Main straight -> Fast right sweeper -> Uphill climb & S-chicane
   if (i >= 55 && i < 82) curve = 2.4 * Math.sin(((i - 55) / 27) * Math.PI);
   else if (i >= 92 && i < 116) curve = -3.1 * Math.sin(((i - 92) / 24) * Math.PI);
   else if (i >= 118 && i < 140) curve = 2.9 * Math.sin(((i - 118) / 22) * Math.PI);
   // Sector 2: Monaco Hairpin (tight left!)
   else if (i >= 146 && i < 170) curve = -4.2 * Math.sin(((i - 146) / 24) * Math.PI);
   // Sector 3: Back DRS Straight -> Final double apex right onto Pit Straight
   else if (i >= 216 && i < 238) curve = 3.2 * Math.sin(((i - 216) / 22) * Math.PI);

   // Authentic rolling Monaco elevation hills
   if (i >= 30 && i < 100) elev = Math.sin(((i - 30) / 70) * Math.PI) * 950;
   else if (i >= 120 && i < 190) elev = -Math.sin(((i - 120) / 70) * Math.PI) * 620;
   else if (i >= 200 && i < 245) elev = Math.sin(((i - 200) / 45) * Math.PI) * 420;

   const inDrs = DRS_ZONES.some(([a, b]) => i >= a && i <= b);
   const isDrsStart = DRS_ZONES.some(([a]) => i === a);
   const isPit = i >= PIT_SEG_START || i <= 8;
   const brakeSign = (i === 140 ? '150m' : i === 142 ? '100m' : i === 144 ? '50m' : (i === 51 ? '100m' : ''));
   segments.push({
    i, curve, y: elev, inDrs, isDrsStart, isPit, brakeSign,
    prop: i % 7 === 0 ? (i % 14 === 0 ? 'stand' : 'tree') : (i % 11 === 0 ? 'board' : null)
   });
  }
  const TRACK_LEN = N * SEG_LEN;

  // Precompute authentic closed Monaco Grand Prix circuit silhouette for live minimap!
  const mapPts = [];
  {
   const anchors = [
    [0, 38], [28, 34], [42, 16], [34, -8], [14, -14],
    [24, -32], [-6, -38], [-34, -26], [-24, -4], [-40, 12], [-30, 34]
   ];
   const M = anchors.length;
   for (let i = 0; i < N; i++) {
    const f = (i / N) * M;
    const k0 = Math.floor(f) % M;
    const k1 = (k0 + 1) % M;
    const k2 = (k0 + 2) % M;
    const km = (k0 - 1 + M) % M;
    const t = f - Math.floor(f);
    // Catmull-Rom spline for buttery smooth closed GP circuit
    const cr = (p0, p1, p2, p3) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    mapPts.push({
     x: 891 + cr(anchors[km][0], anchors[k0][0], anchors[k1][0], anchors[k2][0]),
     y: 66 + cr(anchors[km][1], anchors[k0][1], anchors[k1][1], anchors[k2][1])
    });
   }
  }

  // 11 Competitive F1 Rivals (or Gold Ghost in Time Trial)
  const LIVERIES = [
   { team: 'SCUDERIA', body: '#dc2626', wing: '#fef08a', num: '16' },
   { team: 'SILVER', body: '#94a3b8', wing: '#2dd4bf', num: '44' },
   { team: 'PAPAYA', body: '#f97316', wing: '#0f172a', num: '4' },
   { team: 'ORACLE', body: '#1e3a8a', wing: '#ef4444', num: '1' },
   { team: 'ASTON', body: '#059669', wing: '#a3e635', num: '14' },
   { team: 'ALPINE', body: '#0284c7', wing: '#ec4899', num: '10' }
  ];
  const rivals = [];
  if (!timeTrial) {
   for (let r = 0; r < 11; r++) {
    const liv = LIVERIES[r % LIVERIES.length];
    rivals.push({
     id: r,
     ...liv,
     z: (r + 1) * 460 + 350, // Staggered F1 starting grid ahead of player (player starts P12 or P8? Start P10!)
     x: (r % 2 === 0 ? -0.44 : 0.44),
     targetX: (r % 2 === 0 ? -0.35 : 0.35),
     spd: 0,
     maxSpd: 7900 + r * 145 + rand(-90, 90),
     lap: 1,
     totalZ: (r + 1) * 460 + 350
    });
   }
  } else {
   // Time trial gold ghost car targeting 27.5s lap!
   rivals.push({
    id: 0, team: 'GOLD GHOST', body: '#f5b841', wing: '#fef9c3', num: 'G',
    z: 100, x: 0, targetX: 0, spd: 0, maxSpd: TRACK_LEN / 27.5, lap: 1, totalZ: 100, ghost: true
   });
  }

  let playerZ = 0;
  let playerTotalZ = 0;
  let playerX = -0.35; // -1..1 road width (kerbs at ±1.05, offroad > 1.18)
  let speed = 0;       // units/sec; 10200 ≈ 340 km/h!
  let steerVis = 0;
  let tireGrip = 1.0;  // 1.0 -> 0.15
  let drsActive = false;
  let slipstream = false;
  let pitTimer = 0;
  let lap = 1;
  let lapTime = 0, bestLap = 999, lastSplit = 0, splitT = 0;
  let lightsTimer = 2.6, prevLit = 0, prevGear = 1; // 5-red-lights starting sequence!
  let raceStarted = false;
  let totalScore = 0, overtakes = 0, prevPlace = timeTrial ? 1 : 12;
  let place = timeTrial ? 1 : 12;
  let time = 0, ended = false;
  let pointerSteer = 0, pointerDown = false;
  let banner = { text: 'LIGHTS OUT SOON...', sub: 'Hold ↑ / W for full throttle · Space for DRS', t: 2.2, max: 2.2, col: '#ef4444' };

  function segAt(z) {
   const idx = ((Math.floor(z / SEG_LEN) % N) + N) % N;
   return segments[idx];
  }

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (splitT > 0) splitT = Math.max(0, splitT - dt);
   if (ended) return;

   // 5 Red Lights Start Sequence with authentic F1 countdown beeps!
   if (!raceStarted) {
    lightsTimer -= dt;
    const lit = Math.min(5, Math.ceil((2.6 - lightsTimer) / 0.48));
    if (lit > prevLit) {
     prevLit = lit;
     g.note?.(57, 0.12, 'square', 0.10);
    }
    if (lightsTimer <= 0) {
     raceStarted = true;
     banner = { text: 'LIGHTS OUT!', sub: 'AWAY WE GO!', t: 1.0, max: 1.0, col: '#22c55e' };
     g.fx('clear');
     g.note?.(69, 0.24, 'sawtooth', 0.14);
     g.flash?.('#22c55e', 0.18);
    }
    return;
   }

   lapTime += dt;
   const seg = segAt(playerZ);

   // Pit Stop Refresh!
   if (pitTimer > 0) {
    pitTimer -= dt;
    speed = lerp(speed, 2600, dt * 8);
    playerX = lerp(playerX, 1.38, dt * 8);
    if (pitTimer <= 0) {
     tireGrip = 1.0;
     g.fx('clear');
     playFanfare(g, 'sweet');
     g.popup(480, 300, 'FRESH SOFT TIRES 100%!', '#22c55e');
     banner = { text: 'BOX COMPLETE!', sub: 'Tire Grip Restored to 100%', t: 1.1, max: 1.1, col: '#22c55e' };
    }
   } else {
    // Steering input
    const steerIn = clamp(
     (Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'))) + (pointerDown ? pointerSteer : 0),
     -1, 1
    );
    steerVis = lerp(steerVis, steerIn, clamp(dt * 12, 0, 1));
    const braking = g.down('ArrowDown') || g.down('KeyS');
    const fullGas = g.down('ArrowUp') || g.down('KeyW') || !braking;

    // DRS availability inside marked green DRS zones
    if (seg.inDrs && (g.down('Space') || drsActive)) {
     if (!drsActive && g.down('Space')) {
      drsActive = true;
      g.fx('shoot');
      g.hitstop?.(0.035);
      g.flash?.('#22c55e', 0.16);
      g.ring?.(480, 445, '#4ade80', 68);
      g.note?.(74, 0.14, 'sawtooth', 0.12);
      g.popup(480, 355, 'DRS OPEN! +40 KM/H', '#22c55e');
     }
    } else {
     drsActive = false;
    }
    if (braking) drsActive = false;

    // Slipstream drafting behind nearby rival car!
    slipstream = false;
    if (!timeTrial) {
     for (const rv of rivals) {
      let dz = (rv.z - playerZ + TRACK_LEN) % TRACK_LEN;
      if (dz > 120 && dz < 980 && Math.abs(rv.x - playerX) < 0.42 && speed > 5200) {
       slipstream = true;
       break;
      }
     }
    }

    // Enter Pit Lane if sliding right into cyan pit apron with worn tires
    if (seg.isPit && playerX > 1.12 && tireGrip < 0.85 && speed > 1800) {
     pitTimer = 1.45;
     drsActive = false;
     g.fx('click');
     banner = { text: 'PIT STOP!', sub: 'Changing to fresh Soft Slicks...', t: 1.4, max: 1.4, col: '#38bdf8' };
    }

    // Speed & Acceleration
    const onKerb = Math.abs(playerX) >= 0.94 && Math.abs(playerX) <= 1.15;
    const offRoad = Math.abs(playerX) > 1.10 && !seg.isPit;
    const gripFactor = 0.74 + tireGrip * 0.26;
    let maxSpd = (g.down('ArrowUp') || g.down('KeyW') ? 9350 : 8900);
    if (drsActive) maxSpd += 1480;
    if (slipstream) maxSpd += 750;
    if (offRoad) maxSpd *= 0.58;

    if (braking) {
     speed = Math.max(0, speed - 9500 * dt);
     if (speed > 4500 && gameRoll() < 0.42) g.burst(480 + steerVis * 18, 482, '#e2e8f0', 2);
    } else if (fullGas) {
     const accel = speed < 4500 ? 4850 : speed < 7500 ? 3150 : 1980;
     speed = Math.min(maxSpd, speed + accel * (drsActive ? 1.38 : 1) * dt);
    }
    if (speed > maxSpd) speed = lerp(speed, maxSpd, clamp(dt * 4.2, 0, 1));

    // Titanium plank sparks under F1 chassis at DRS top speed or riding FIA apex kerbs!
    if ((drsActive && speed > 8400 && gameRoll() < 0.55) || (onKerb && speed > 5200 && gameRoll() < 0.45)) {
     g.burst(480 + steerVis * 18 + rand(-24, 24), 482, gameRoll() < 0.6 ? '#fbbf24' : '#f97316', 2);
    }
    // Gear upshift audio chirp!
    const curGear = clamp(Math.floor((speed * 0.0325) / 42) + 1, 1, 8);
    if (curGear > prevGear) g.note?.(42 + curGear * 4, 0.045, 'sawtooth', 0.06);
    prevGear = curGear;

    // Lateral steering + refined Monaco corner centrifugal push!
    const spdNorm = speed / 9500;
    const turnPower = 2.12 * gripFactor * clamp(spdNorm * 1.4, 0.28, 1.05);
    playerX += steerIn * turnPower * dt;
    playerX -= seg.curve * spdNorm * spdNorm * (1.0 - tireGrip * 0.24) * 0.50 * dt;
    playerX = clamp(playerX, -1.65, seg.isPit ? 1.55 : 1.65);

    // Tire wear (faster off-road or hard high-speed cornering)
    const wearRate = 0.0082 + (offRoad ? 0.030 : 0) + (Math.abs(seg.curve) > 2 && spdNorm > 0.75 ? 0.0085 : 0);
    tireGrip = Math.max(0.18, tireGrip - wearRate * dt);
   }

   // Advance Player position along circuit
   const prevZ = playerZ;
   playerZ += speed * dt;
   playerTotalZ += speed * dt;
   if (playerZ >= TRACK_LEN) {
    playerZ -= TRACK_LEN;
    if (lapTime < bestLap) {
     lastSplit = bestLap < 900 ? lapTime - bestLap : 0;
     bestLap = lapTime;
     splitT = 2.5;
    } else {
     lastSplit = lapTime - bestLap;
     splitT = 2.5;
    }
    totalScore += Math.round(800 + Math.max(0, (36 - lapTime) * 45));
    g.score(Math.floor(totalScore));

    if (lap >= TOTAL_LAPS) {
     playFanfare(g, place <= 3 || timeTrial ? 'victory' : 'charge');
     finishRace();
     return;
    }
    lap++;
    lapTime = 0;
    g.fx('clear');
    playFanfare(g, 'sweet');
    banner = {
     text: lap === TOTAL_LAPS ? 'FINAL LAP!' : `LAP ${lap} / ${TOTAL_LAPS}`,
     sub: `Best Lap: ${fmtClock(bestLap)}`,
     t: 1.5, max: 1.5, col: '#f5b841'
    };
   }

   // Update Rivals & Collision Checks
   for (const rv of rivals) {
    const rSeg = segAt(rv.z);
    const cornerSlow = 1 - Math.abs(rSeg.curve) * 0.045;
    const tgtSpd = rv.maxSpd * (rv.ghost ? 1 : cornerSlow);
    rv.spd = lerp(rv.spd, tgtSpd, clamp(dt * 2.4, 0, 1));
    rv.z += rv.spd * dt;
    rv.totalZ += rv.spd * dt;
    if (rv.z >= TRACK_LEN) { rv.z -= TRACK_LEN; rv.lap++; }
    if (!rv.ghost) {
     // Smooth racing line weaving
     rv.targetX = clamp(-rSeg.curve * 0.16 + Math.sin(time * 0.7 + rv.id) * 0.25, -0.78, 0.78);
     rv.x = lerp(rv.x, rv.targetX, clamp(dt * 1.8, 0, 1));

     // Wheel-to-wheel collision check
     const dz = Math.abs(rv.totalZ - playerTotalZ);
     if (dz < 145 && Math.abs(rv.x - playerX) < 0.34 && pitTimer <= 0) {
      speed *= 0.72;
      playerX += Math.sign(playerX - rv.x || 1) * 0.18;
      g.fx('hit');
      g.shake(5);
      g.burst(480 + (rv.x - playerX) * 180, 415, '#f5b841', 12);
     }
    }
   }

   // Calculate live Race Position & Overtake Bonuses
   if (!timeTrial) {
    let ahead = 0;
    for (const rv of rivals) if (rv.totalZ > playerTotalZ) ahead++;
    place = 1 + ahead;
    if (place < prevPlace) {
     overtakes++;
     totalScore += 220;
     g.score(totalScore);
     g.popup(480, 145, `OVERTAKE! P${place}`, '#22c55e');
     g.fx('score');
    }
    prevPlace = place;
   }

   // Continuous racing speed points
   totalScore += (speed / 9000) * 18 * dt;
   g.score(Math.floor(totalScore));
  }

  function finishRace() {
   if (ended) return;
   ended = true;
   g.medal(0);
   if (timeTrial) {
    const beatGold = bestLap <= 28.0;
    if (bestLap <= 31.0) g.medal(1);
    if (beatGold) g.medal(2);
    totalScore += Math.round(Math.max(500, (38 - bestLap) * 260));
    g.score(totalScore);
    g.over(beatGold ? 'Track Record Shattered!' : 'Time Trial Complete', `Best Lap ${fmtClock(bestLap)} · Total 3 Laps`);
   } else {
    const posBonus = Math.max(0, (13 - place) * 320);
    totalScore += posBonus;
    g.score(totalScore);
    if (place <= 3) g.medal(1);
    if (place === 1) g.medal(2);
    g.over(place === 1 ? 'GRAND PRIX WINNER!' : place <= 3 ? `PODIUM FINISH · P${place}!` : `FINISHED P${place} / 12`, `Best Lap ${fmtClock(bestLap)} · ${overtakes} Overtakes`);
   }
  }

  function drawF1Car(sx, sy, scale, bodyCol, wingCol, steer, drsOpen, isPlayer, ghost = false) {
   c.save();
   c.translate(sx, sy);
   c.scale(scale, scale);
   if (ghost) c.globalAlpha = 0.55;
   // Ground shadow
   c.fillStyle = 'rgba(0,0,0,0.45)';
   c.beginPath(); c.ellipse(0, 6, 46, 12, 0, 0, TAU); c.fill();
   // Wide rear Pirelli slick tires
   rr(c, -44, -22, 18, 28, 5, '#0f172a', '#334155', 1.5);
   rr(c, 26, -22, 18, 28, 5, '#0f172a', '#334155', 1.5);
   // Red soft-compound tire sidewalls
   c.strokeStyle = isPlayer && tireGrip < 0.35 ? '#f97316' : '#ef4444'; c.lineWidth = 2;
   c.beginPath(); c.moveTo(-42, -16); c.lineTo(-42, 0); c.moveTo(42, -16); c.lineTo(42, 0); c.stroke();
   // Diffuser & glowing red FIA rain light
   rr(c, -22, -14, 44, 14, 3, '#1e293b');
   const blink = Math.sin(time * 18) > 0;
   rr(c, -3, -12, 6, 9, 2, blink ? '#ff2a2a' : '#7f1d1d');
   // Sculpted sidepods & engine cover
   c.fillStyle = bodyCol;
   c.beginPath();
   c.moveTo(-28, -14); c.lineTo(-22, -32); c.lineTo(-10, -44);
   c.lineTo(10, -44); c.lineTo(22, -32); c.lineTo(28, -14);
   c.closePath(); c.fill();
   c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.4; c.stroke();
   // Cockpit Halo & Driver Helmet
   c.beginPath(); c.arc(0, -34, 9, 0, TAU); c.fillStyle = wingCol; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 3;
   c.beginPath(); c.arc(0, -33, 12, Math.PI, TAU); c.stroke();
   // Multi-element Rear Wing (flips open visibly when DRS is active!)
   const wingGap = drsOpen ? -9 : 0;
   rr(c, -34, -30, 68, 7, 2, wingCol, '#0f172a', 1.2);
   rr(c, -34, -39 + wingGap, 68, 6, 2, drsOpen ? '#22c55e' : bodyCol, '#0f172a', 1.2);
   // Endplates
   rr(c, -36, -42, 4, 24, 1, '#0f172a');
   rr(c, 32, -42, 4, 24, 1, '#0f172a');
   // Front tire hints peeking out during turn
   if (isPlayer) {
    const sOff = steer * 7;
    rr(c, -34 + sOff, -40, 10, 14, 3, '#0f172a');
    rr(c, 24 + sOff, -40, 10, 14, 3, '#0f172a');
   }
   c.restore();
  }

  function draw() {
   // Riviera Mediterranean Sky + Mountains
   const horizonBase = 212;
   const sky = c.createLinearGradient(0, 0, 0, horizonBase + 30);
   sky.addColorStop(0, '#0c234e');
   sky.addColorStop(0.55, '#1d5fa3');
   sky.addColorStop(1, '#7dd3fc');
   c.fillStyle = sky;
   c.fillRect(0, 0, 960, 540);

   // Distant Monaco hills & harbor skyline
   const curSeg = segAt(playerZ);
   const skyShift = -((playerZ * 0.015) % 960);
   c.fillStyle = '#1e3a5f';
   c.beginPath();
   c.moveTo(0, horizonBase + 20);
   for (let x = 0; x <= 960; x += 60) {
    const h = 34 + Math.sin((x - skyShift) * 0.011) * 24 + Math.cos((x - skyShift) * 0.023) * 14;
    c.lineTo(x, horizonBase + 15 - h);
   }
   c.lineTo(960, horizonBase + 20); c.closePath(); c.fill();

   // Base ground below horizon
   c.fillStyle = '#14532d';
   c.fillRect(0, horizonBase, 960, 540 - horizonBase);

   // === Pseudo-3D Road Segment Projection ===
   const DRAW_DIST = 92;
   const baseIdx = ((Math.floor(playerZ / SEG_LEN) % N) + N) % N;
   const baseFrac = (playerZ % SEG_LEN) / SEG_LEN;
   const camH = 1050 + lerp(segments[baseIdx].y, segments[(baseIdx + 1) % N].y, baseFrac);
   const camD = 0.86;
   const roadW = 1900;

   let dxCurve = -(segments[baseIdx].curve * baseFrac);
   let xCurve = 0;
   let maxY = 540;
   const projected = [];

   for (let n = 0; n < DRAW_DIST; n++) {
    const idx = (baseIdx + n) % N;
    const s = segments[idx];
    const zNear = (n - baseFrac) * SEG_LEN + 100;
    const zFar = (n + 1 - baseFrac) * SEG_LEN + 100;
    if (zNear <= 1) continue;

    const pScale = camD / zNear;
    const px = 480 + pScale * (xCurve - playerX * roadW) * 480;
    const py = horizonBase - pScale * (s.y - camH) * 270;
    const pw = pScale * roadW * 480;

    xCurve += dxCurve * 26;
    dxCurve += s.curve * 0.72;

    projected.push({ n, idx, s, px, py, pw, scale: pScale, clipY: maxY });
    if (py < maxY) maxY = py;
   }

   // Draw road painter's algorithm back-to-front
   for (let k = projected.length - 1; k >= 1; k--) {
    const far = projected[k], near = projected[k - 1];
    if (far.py >= near.py || far.py >= near.clipY) continue;
    const alt = Math.floor(near.idx / 2) % 2 === 0;

    // Grass / verges
    c.fillStyle = alt ? '#166534' : '#15803d';
    c.fillRect(0, far.py, 960, near.py - far.py + 1);

    // FIA Red-and-White Apex Kerbs
    const drawQuad = (x1, y1, w1, x2, y2, w2, col) => {
     c.fillStyle = col;
     c.beginPath();
     c.moveTo(x1 - w1, y1 + 0.9); c.lineTo(x1 + w1, y1 + 0.9);
     c.lineTo(x2 + w2, y2 - 0.2); c.lineTo(x2 - w2, y2 - 0.2);
     c.closePath(); c.fill();
    };
    drawQuad(near.px, near.py, near.pw * 1.15, far.px, far.py, far.pw * 1.15, alt ? '#ef4444' : '#f8fafc');

    // Pit Lane Cyan Apron on Right!
    if (near.s.isPit) {
     c.fillStyle = alt ? '#0284c7' : '#0369a1';
     c.beginPath();
     c.moveTo(near.px + near.pw * 1.14, near.py); c.lineTo(near.px + near.pw * 1.62, near.py);
     c.lineTo(far.px + far.pw * 1.62, far.py); c.lineTo(far.px + far.pw * 1.14, far.py);
     c.closePath(); c.fill();
    }

    // Main Asphalt Surface
    drawQuad(near.px, near.py, near.pw, far.px, far.py, far.pw, alt ? '#272c38' : '#2e3442');

    // White edge lines & dashed racing center line
    drawQuad(near.px - near.pw * 0.94, near.py, near.pw * 0.03, far.px - far.pw * 0.94, far.py, far.pw * 0.03, '#f8fafc');
    drawQuad(near.px + near.pw * 0.94, near.py, near.pw * 0.03, far.px + far.pw * 0.94, far.py, far.pw * 0.03, '#f8fafc');
    if (alt) {
     drawQuad(near.px, near.py, near.pw * 0.025, far.px, far.py, far.pw * 0.025, near.s.inDrs ? '#22c55e' : 'rgba(255,255,255,0.4)');
    }

    // Start/Finish Checkered Line
    if (near.idx === 0 || near.idx === 1) {
     for (let sq = -5; sq < 5; sq++) {
      const a0 = near.px + (sq / 5) * near.pw, a1 = near.px + ((sq + 1) / 5) * near.pw;
      const b0 = far.px + (sq / 5) * far.pw, b1 = far.px + ((sq + 1) / 5) * far.pw;
      c.fillStyle = (sq + near.idx) % 2 === 0 ? '#ffffff' : '#0f172a';
      c.beginPath(); c.moveTo(a0, near.py); c.lineTo(a1, near.py); c.lineTo(b1, far.py); c.lineTo(b0, far.py); c.closePath(); c.fill();
     }
    }

    // Trackside Grandstands / Sponsor Boards / Trees / DRS Arch / Brake Markers
    const sprScale = near.pw / 310;
    if (near.s.isDrsStart && sprScale > 0.08) {
     // Glowing Neon Green DRS Overhead Gantry!
     const gh = 135 * sprScale;
     c.fillStyle = '#0f172a';
     c.fillRect(near.px - near.pw * 1.15, near.py - gh, 10 * sprScale, gh);
     c.fillRect(near.px + near.pw * 1.15 - 10 * sprScale, near.py - gh, 10 * sprScale, gh);
     rr(c, near.px - near.pw * 1.15, near.py - gh, near.pw * 2.3, 28 * sprScale, 4, '#052e16', '#22c55e', Math.max(1, 2.5 * sprScale));
     if (sprScale > 0.22) txt(c, 'DRS BOOST ZONE', near.px, near.py - gh + 15 * sprScale, Math.round(16 * sprScale), '#4ade80', 'center', 900);
    }
    if (near.idx === 0 && sprScale > 0.08) {
     // Start/Finish Gantry + 5 Red Lights
     const gh = 150 * sprScale;
     c.fillStyle = '#1e293b';
     c.fillRect(near.px - near.pw * 1.18, near.py - gh, 12 * sprScale, gh);
     c.fillRect(near.px + near.pw * 1.18 - 12 * sprScale, near.py - gh, 12 * sprScale, gh);
     rr(c, near.px - near.pw * 1.18, near.py - gh, near.pw * 2.36, 30 * sprScale, 4, '#0f172a', '#ef4444', 2);
     if (sprScale > 0.25) txt(c, 'GRAND PRIX 3D', near.px, near.py - gh + 16 * sprScale, Math.round(15 * sprScale), '#f8fafc', 'center', 900);
    }
    if (near.s.brakeSign && sprScale > 0.14) {
     const bx = near.px - near.pw * 1.38;
     rr(c, bx - 18 * sprScale, near.py - 36 * sprScale, 36 * sprScale, 24 * sprScale, 3, '#f8fafc', '#ef4444', 1.5);
     if (sprScale > 0.24) txt(c, near.s.brakeSign, bx, near.py - 23 * sprScale, Math.round(11 * sprScale), '#0f172a', 'center', 900);
    }
    if (near.s.prop === 'tree' && sprScale > 0.08) {
     for (const side of [-1, 1]) {
      const tx = near.px + side * near.pw * (1.5 + (near.idx % 3) * 0.22);
      c.fillStyle = '#78350f';
      c.fillRect(tx - 5 * sprScale, near.py - 56 * sprScale, 10 * sprScale, 56 * sprScale);
      c.beginPath(); c.arc(tx, near.py - 68 * sprScale, 26 * sprScale, 0, TAU);
      c.fillStyle = '#15803d'; c.fill();
     }
    } else if (near.s.prop === 'stand' && sprScale > 0.1) {
     const sx = near.px - near.pw * 1.95;
     rr(c, sx - 55 * sprScale, near.py - 72 * sprScale, 110 * sprScale, 72 * sprScale, 4, '#1e293b', '#38bdf8', 1);
    }

    // Draw any Rival F1 Cars on this road segment!
    for (const rv of rivals) {
     const rIdx = ((Math.floor(rv.z / SEG_LEN) % N) + N) % N;
     if (rIdx === near.idx && near.py < near.clipY + 20) {
      const rx = near.px + rv.x * near.pw;
      const rSc = clamp(near.pw / 210, 0.08, 1.45);
      drawF1Car(rx, near.py, rSc, rv.body, rv.wing, 0, false, false, !!rv.ghost);
     }
    }
   }

   // Slipstream wind speedlines when drafting!
   if (slipstream || drsActive) {
    c.save();
    c.strokeStyle = drsActive ? 'rgba(74,222,128,0.42)' : 'rgba(186,230,253,0.38)';
    c.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
     const a = (i / 12) * TAU + Math.sin(time * 8 + i) * 0.08;
     const r0 = 150 + ((time * 680 + i * 73) % 210);
     c.beginPath();
     c.moveTo(480 + Math.cos(a) * r0, 290 + Math.sin(a) * r0 * 0.65);
     c.lineTo(480 + Math.cos(a) * (r0 + 55), 290 + Math.sin(a) * (r0 + 55) * 0.65);
     c.stroke();
    }
    c.restore();
   }

   // Player's Open-Wheel F1 Machine!
   const bounce = speed > 1500 ? Math.sin(time * 42) * 1.4 : 0;
   drawF1Car(480 + steerVis * 18, 474 + bounce, 1.55, '#0ea5e9', '#f5b841', steerVis, drsActive, true);

   // 5 Red Starting Lights Overlay
   if (!raceStarted) {
    const lit = Math.min(5, Math.ceil((2.6 - lightsTimer) / 0.48));
    rr(c, 330, 108, 300, 74, 14, 'rgba(7,12,24,0.92)', '#334155', 2);
    for (let i = 0; i < 5; i++) {
     const lx = 368 + i * 56;
     c.beginPath(); c.arc(lx, 145, 16, 0, TAU);
     c.fillStyle = i < lit ? '#ef4444' : '#1e293b'; c.fill();
     if (i < lit) {
      c.beginPath(); c.arc(lx, 145, 22, 0, TAU);
      c.fillStyle = 'rgba(239,68,68,0.28)'; c.fill();
     }
    }
   }

   // === F1 Broadcast Telemetry HUD ===
   // Top-Left F1 Timing Tower
   const posTxt = timeTrial ? 'TIME TRIAL' : `P${place} / 12`;
   drawBroadcastBug(c, 16, 12, 308, 56, `LAP ${lap} / ${TOTAL_LAPS}`, fmtClock(lapTime), 'POSITION', posTxt, '#ef4444');
   if (bestLap < 900) {
    hud.pill(16, 74, 152, 26, `BEST ${fmtClock(bestLap)}`, '#a855f7');
   }
   if (splitT > 0 && lastSplit !== 0) {
    const faster = lastSplit < 0;
    hud.pill(174, 74, 118, 26, (faster ? '' : '+') + lastSplit.toFixed(2) + 's', faster ? '#22c55e' : '#ef4444');
   }

   // Live Circuit Minimap (Top-Right)
   hud.panel(834, 12, 114, 122, 12);
   c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4;
   c.beginPath();
   for (let i = 0; i < mapPts.length; i += 2) {
    if (i === 0) c.moveTo(mapPts[i].x, mapPts[i].y); else c.lineTo(mapPts[i].x, mapPts[i].y);
   }
   c.closePath(); c.stroke();
   // Rivals on minimap
   for (const rv of rivals) {
    const mp = mapPts[((Math.floor(rv.z / SEG_LEN) % N) + N) % N];
    c.beginPath(); c.arc(mp.x, mp.y, 2.6, 0, TAU); c.fillStyle = rv.body; c.fill();
   }
   // Player dot on minimap
   const pmp = mapPts[baseIdx];
   c.beginPath(); c.arc(pmp.x, pmp.y, 4.5, 0, TAU); c.fillStyle = '#38bdf8'; c.fill();
   c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.stroke();
   txt(c, 'MONACO GP', 891, 122, 10, '#94a3b8', 'center', 800);

   // Bottom-Right F1 Halo Cockpit Telemetry Pod
   hud.panel(676, 424, 268, 104, 14);
   const kmh = Math.round(speed * 0.0325);
   const gear = clamp(Math.floor(kmh / 42) + 1, 1, 8);
   const rpm = clamp((kmh % 42) / 42 + (gear === 8 ? 0.45 : 0.2), 0.1, 1);
   // Shift LED Strip
   for (let i = 0; i < 12; i++) {
    const lit = i / 12 < rpm;
    const lc = i < 4 ? '#22c55e' : i < 8 ? '#ef4444' : '#a855f7';
    rr(c, 690 + i * 20, 434, 15, 7, 3, lit ? lc : 'rgba(255,255,255,0.1)');
   }
   txt(c, String(kmh), 738, 474, 34, '#f8fafc', 'center', 900);
   txt(c, 'KM/H', 738, 502, 11, '#94a3b8', 'center', 800);
   rr(c, 796, 448, 44, 48, 10, '#0f172a', '#38bdf8', 1.8);
   txt(c, String(gear), 818, 472, 26, '#38bdf8', 'center', 900);
   txt(c, 'GEAR', 818, 509, 10, '#94a3b8', 'center', 800);

   // Tire Grip & DRS status on Telemetry Pod
   const tCol = tireGrip > 0.55 ? '#22c55e' : tireGrip > 0.32 ? '#f5b841' : '#ef4444';
   txt(c, `TIRES ${Math.round(tireGrip * 100)}%`, 894, 456, 11, tCol, 'center', 800);
   hud.bar(852, 466, 82, 10, tireGrip, tCol);
   const drsCol = drsActive ? '#22c55e' : curSeg.inDrs ? '#f5b841' : '#475569';
   hud.button(852, 484, 82, 32, drsActive ? 'DRS ON' : curSeg.inDrs ? 'DRS!' : 'DRS', drsActive || curSeg.inDrs, drsCol);

   // Status Alerts (Slipstream / Pit Advisory / DRS Prompt)
   if (slipstream) hud.pill(360, 14, 240, 30, 'SLIPSTREAM DRAFTING!', '#38bdf8');
   else if (curSeg.inDrs && !drsActive) hud.pill(360, 14, 240, 30, 'PRESS SPACE · DRS READY!', '#22c55e');
   else if (tireGrip < 0.35) hud.pill(355, 14, 250, 30, 'TIRES WORN · RIGHT PIT LANE!', '#f97316');

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 195);
  }

  function key(k) {
   if (k === 'Space' && raceStarted && segAt(playerZ).inDrs && !drsActive) {
    drsActive = true;
    g.fx('shoot');
    g.popup(480, 355, 'DRS OPEN!', '#22c55e');
   }
  }

  function pointer(type, x, y) {
   if (type === 'up') { pointerDown = false; pointerSteer = 0; return; }
   if (type === 'down') {
    if (x >= 845 && y >= 475 && segAt(playerZ).inDrs) {
     drsActive = true; g.fx('shoot'); return;
    }
    pointerDown = true;
    pointerSteer = clamp((x - 480) / 260, -1, 1);
   } else if (type === 'move' && pointerDown) {
    pointerSteer = clamp((x - 480) / 260, -1, 1);
   }
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'f1',
  title: 'Grand Prix 3D',
  cat: 'Sports',
  counterpart: 'Formula 1 / Monaco GP',
  create: createF1,
  description: 'Blistering pseudo-3D Formula 1 racing across elevation hills, apex kerbs, slipstream drafting, DRS boost straights and Pit Lane stops.',
  guide: '← → / A D|Steer,↑ / W|Full gas,↓ / S|Brake,Space|DRS Boost,Drag left/right to steer on touch',
  modes: ['3-Lap Grand Prix', 'Time Trial'],
  modeDetails: [
   'Start from the back of the 12-car F1 grid and fight through 3 laps of Monaco curves to P1.',
   'Solo 3-lap hot-lap session chasing the Gold Ghost car for an official track record.'
  ],
  mastery: [
   'Tuck behind rivals for Slipstream speed, open DRS on green straights and hit the right-side Pit Lane if tires wear low.',
   'Complete all 3 laps of the Grand Prix or Time Trial.',
   'Finish on the Podium (P1–P3) or clock a sub-31s lap in Time Trial.',
   'Win P1 in the 3-Lap Grand Prix or beat the 28.0s Gold Ghost in Time Trial.'
  ],
  playTips: 'Watch the 150m/100m/50m markers before the tight left hairpin and tap Brake slightly to hug the red-and-white apex kerb without wearing tires. Hit Space inside green DRS zones for +40 km/h!',
  aliases: 'f1 formula 1 monaco gp grand prix racing 3d cars motorsport drs pit stop sports',
  soundBank: 0,
  controller: ['Space', 'ArrowDown', '', '', '', '', 'ArrowDown', 'ArrowUp'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, float, tilt, txt } = h;
   sky('#071a3e', '#1c5ea8', '#7dd3fc');
   path([0, 152, 130, 108, 290, 134, 460, 96, 600, 136, 600, 320, 0, 320], '#1e3a5f');
   rect(0, 152, 600, 168, '#15803d');
   // Sweeping pseudo-3D asphalt + red/white FIA kerbs
   path([262, 152, 344, 152, 578, 320, 28, 320], '#ef4444');
   path([272, 152, 334, 152, 540, 320, 68, 320], '#272c38');
   line(303, 152, 303, 320, '#22c55e', 5);
   // Green DRS Gantry
   rect(192, 104, 224, 24, '#052e16');
   line(192, 104, 192, 174, '#94a3b8', 6);
   line(416, 104, 416, 174, '#94a3b8', 6);
   txt(c, 'DRS ZONE', 304, 117, 13, '#4ade80', 'center', 900);
   // Rival Red F1 Car ahead
   place(362, 196, 0.56, 0, () => {
    rect(-40, -18, 16, 24, '#0f172a'); rect(24, -18, 16, 24, '#0f172a');
    path([-26, -10, -14, -40, 14, -40, 26, -10], '#dc2626');
    rect(-34, -34, 68, 10, '#fef08a');
   });
   // Foreground Cyan/Gold Player F1 Machine
   place(274 + tilt * 8, 272 + float * 2, 1.48, tilt * 0.04, () => {
    glow(0, -10, 72, '#38bdf844');
    rect(-44, -22, 18, 28, '#0f172a'); rect(26, -22, 18, 28, '#0f172a');
    path([-28, -14, -12, -46, 12, -46, 28, -14], '#0ea5e9');
    dot(0, -34, 9, '#f5b841');
    rect(-35, -34, 70, 8, '#f5b841');
    rect(-35, -45, 70, 7, '#22c55e');
    dot(0, -8, 4.5, '#ef4444');
   });
   txt(c, 'GRAND PRIX 3D', 300, 34, 24, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 5. TRACK — Olympic Decathlon (Track & Field)
 // =========================================================================
 function createTrack(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const blitz = g.mode === 1;

  const EVENTS = blitz
   ? [
      { id: 'dash', name: '100m Dash · Heat', target: '10.20s' },
      { id: 'hurdles', name: '110m Hurdles', target: '13.40s' },
      { id: 'dash2', name: '100m Dash · Final', target: '9.85s' }
     ]
   : [
      { id: 'dash', name: '100m Dash', target: '9.95s' },
      { id: 'longjump', name: 'Long Jump', target: '8.50m' },
      { id: 'javelin', name: 'Javelin Throw', target: '86.0m' },
      { id: 'hurdles', name: '110m Hurdles', target: '13.30s' },
      { id: 'highjump', name: 'High Jump', target: '2.34m' }
     ];

  const RIVALS = [
   { name: 'BOLT-X', col: '#f5b841', baseSpd: 9.85 },
   { name: 'SILVA', col: '#22c55e', baseSpd: 9.45 },
   { name: 'TANAKA', col: '#ef4444', baseSpd: 9.15 }
  ];

  let evIdx = 0;
  let ev = EVENTS[0];
  let totalPts = 0;
  let eventResults = [];
  let subPhase = 'intro'; // 'intro' | 'ready' | 'run' | 'angle' | 'air' | 'result' | 'summary'
  let phaseT = 1.4;
  let time = 0, ended = false;

  // Rhythm stride system (alternating A/D or Left/Right without over-straining!)
  let lastSide = 0; // -1 left, +1 right
  let rhythm = 0;   // 0..1.25 (0.55..0.98 = optimal green/gold, >1.06 = cramp over-strain!)
  let crampT = 0;
  let speed = 0;    // m/s
  let posM = 0;     // meters along track/runway
  let raceClock = 0;
  let gunDelay = 0;
  let camX = 0;

  // Event-specific state
  let rivalPos = [0, 0, 0];
  let rivalZ = [0, 0, 0];
  let playerZ = 0, playerVz = 0;
  let hurdles = [];
  let hurdlesCleared = 0;
  let attempt = 1, bestMark = 0;
  let angleVal = 18, angleDir = 1, angleHolding = false;
  let jav = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, flying: false, landed: false, dist: 0 };
  let hjHeights = [1.96, 2.08, 2.20, 2.30, 2.40, 2.48];
  let hjIdx = 0, hjMisses = 0, hjBarY = 0, hjBarFall = 0;
  let archVal = 0, archDir = 1, archLocked = false, archGood = false;
  let sandSplash = 0, crowdHype = 0;

  let banner = { text: '', sub: '', t: 0, max: 1.5, col: '#f5b841' };

  function setupEvent(idx) {
   evIdx = idx;
   ev = EVENTS[idx];
   rhythm = 0; crampT = 0; speed = 0; posM = 0; raceClock = 0; camX = 0;
   playerZ = 0; playerVz = 0; lastSide = 0;
   attempt = 1; bestMark = 0;
   angleVal = 15; angleDir = 1; angleHolding = false;
   sandSplash = 0;
   jav = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, flying: false, landed: false, dist: 0 };
   hjIdx = 0; hjMisses = 0; hjBarFall = 0; archVal = 0; archLocked = false;
   rivalPos = [0, 0, 0]; rivalZ = [0, 0, 0];
   hurdles = []; hurdlesCleared = 0;
   if (ev.id === 'hurdles') {
    for (let h = 0; h < 10; h++) hurdles.push({ m: 14 + h * 9.5, hit: false, cleared: false });
   }

   subPhase = 'ready';
   gunDelay = (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles') ? rand(1.15, 1.95) : 0.85;
   banner = {
    text: `EVENT ${idx + 1}/${EVENTS.length}: ${ev.name.toUpperCase()}`,
    sub: eventInstruction(ev.id),
    t: 1.5, max: 1.5, col: '#38bdf8'
   };
  }

  function eventInstruction(id) {
   if (id === 'dash' || id === 'dash2') return 'Wait for BANG! Alternate A / D (or ← / →) in the green zone!';
   if (id === 'longjump') return 'Sprint to the board, then tap/hold SPACE for a 42° takeoff!';
   if (id === 'javelin') return 'Sprint the runway, hold & release SPACE near 42° before the line!';
   if (id === 'hurdles') return 'Alternate A / D to sprint · Press SPACE to clear all 10 hurdles!';
   return 'Run up, press SPACE to jump, then tap SPACE in gold to arch over the bar!';
  }

  function pumpStride(side) {
   if (subPhase === 'ready' && (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles')) {
    // False start warning if too early!
    if (gunDelay > 0.15) {
     gunDelay += 0.35;
     g.fx('hit');
     g.popup(220, 320, 'WAIT FOR GUN!', '#ef4444');
    }
    return;
   }
   if (subPhase !== 'run') return;
   if (crampT > 0) return;

   const alternated = side !== lastSide || lastSide === 0;
   lastSide = side;
   const boost = alternated ? 0.205 : 0.055;
   rhythm = Math.min(1.24, rhythm + boost);
   if (rhythm > 1.09) {
    // Over-strained! Brief cramp penalty rewards clean rhythm
    crampT = 0.30;
    rhythm = 0.65;
    speed *= 0.86;
    g.fx('hit');
    g.popup(260, 290, 'OVER-STRAIN! KEEP RHYTHM', '#f97316');
   } else {
    g.fx('tap');
    if (rhythm >= 0.55) g.burst(232, 398, '#fca5a5', 2);
   }
  }

  function completeEvent(markLabel, pts) {
   const p = Math.max(100, Math.round(pts));
   totalPts += p;
   g.score(totalPts);
   crowdHype = 2.4;
   eventResults.push({ name: ev.name, mark: markLabel, pts: p });
   if (totalPts >= 2400) g.medal(0);
   if (totalPts >= 3500) g.medal(1);
   if (totalPts >= 4400) g.medal(2);

   g.fx('clear');
   playFanfare(g, p >= 820 ? 'victory' : 'charge');
   g.hitstop?.(0.08);
   g.flash?.('#f5b841', 0.22);
   g.ring?.(480, 240, '#f5b841', 84);
   g.burst(480, 240, '#f5b841', 34);
   banner = { text: `${ev.name.toUpperCase()} · ${markLabel}`, sub: `+${p} OLYMPIC POINTS (TOTAL ${totalPts})`, t: 2.2, max: 2.2, col: '#f5b841' };
   subPhase = 'summary';
   phaseT = 2.25;
  }

  function nextAttemptOrFinishField() {
   if (attempt < 2) {
    attempt++;
    posM = 0; speed = 0; rhythm = 0; crampT = 0; playerZ = 0; playerVz = 0; camX = 0;
    angleVal = 15; angleDir = 1; angleHolding = false;
    jav = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, flying: false, landed: false, dist: 0 };
    subPhase = 'run';
    banner = { text: `ATTEMPT 2 / 2`, sub: `Best so far: ${bestMark > 0 ? bestMark.toFixed(2) + 'm' : 'NO MARK'}`, t: 1.2, max: 1.2, col: '#38bdf8' };
   } else {
    if (ev.id === 'longjump') {
     const pts = bestMark <= 0 ? 150 : clamp((bestMark - 4.2) * 235, 180, 1180);
     completeEvent(bestMark > 0 ? bestMark.toFixed(2) + 'm' : 'FOUL', pts);
    } else {
     const pts = bestMark <= 0 ? 150 : clamp((bestMark - 25) * 16.5, 180, 1180);
     completeEvent(bestMark > 0 ? bestMark.toFixed(1) + 'm' : 'FOUL', pts);
    }
   }
  }

  function startHighJumpAttempt() {
   posM = 0; speed = 0; rhythm = 0; crampT = 0; playerZ = 0; playerVz = 0;
   hjBarFall = 0; archVal = 0; archDir = 1; archLocked = false; archGood = false;
   subPhase = 'run';
   banner = { text: `BAR AT ${hjHeights[hjIdx].toFixed(2)}m`, sub: `Misses: ${hjMisses}/3 · Build speed & press SPACE at takeoff`, t: 1.25, max: 1.25, col: '#38bdf8' };
  }

  function doActionDown() {
   if (ended) return;
   if (subPhase === 'summary' && phaseT < 1.3) {
    advanceNextEvent();
    return;
   }
   if (ev.id === 'hurdles' && subPhase === 'run' && playerZ <= 0.01) {
    playerVz = 5.45;
    g.fx('jump');
    // Check if timed nicely in front of an upcoming hurdle
    for (const h of hurdles) {
     if (!h.hit && !h.cleared && h.m - posM > 0.3 && h.m - posM < 2.9) {
      speed = Math.min(11.4, speed + 0.55);
      g.popup(270, 310, 'CLEAN JUMP!', '#22c55e');
      break;
     }
    }
   } else if ((ev.id === 'longjump' || ev.id === 'javelin') && subPhase === 'run') {
    if (posM > 14) {
     angleHolding = true;
     angleVal = 16;
     angleDir = 1;
     subPhase = 'angle';
     g.fx('click');
    }
   } else if (ev.id === 'highjump') {
    if (subPhase === 'run' && posM > 14) {
     // Takeoff toward bar!
     const spdRatio = clamp(speed / 9.2, 0.55, 1.12);
     const distErr = Math.abs(posM - 27.5);
     const timingBonus = distErr < 2.2 ? 1.06 : distErr < 4.5 ? 0.96 : 0.82;
     playerVz = (6.3 + spdRatio * 1.15) * timingBonus;
     subPhase = 'air';
     archVal = 0; archDir = 1; archLocked = false;
     g.fx('jump');
    } else if (subPhase === 'air' && !archLocked) {
     archLocked = true;
     archGood = Math.abs(archVal - 0.5) <= 0.16;
     if (archGood) {
      playerVz += 0.85;
      g.fx('score');
      g.popup(480, 220, 'PERFECT FOSBURY ARCH!', '#f5b841');
     } else {
      g.fx('tap');
     }
    }
   }
  }

  function doActionUp() {
   if ((ev.id === 'longjump' || ev.id === 'javelin') && subPhase === 'angle' && angleHolding) {
    angleHolding = false;
    launchFieldAttempt();
   }
  }

  function launchFieldAttempt() {
   const rad = (angleVal * Math.PI) / 180;
   const optErr = Math.abs(angleVal - 42);
   const angleBonus = optErr <= 4 ? 1.07 : optErr <= 9 ? 1.0 : 0.84;

   if (ev.id === 'longjump') {
    if (posM > 32.6) {
     // Foul!
     g.fx('boom');
     banner = { text: 'FOUL!', sub: 'Stepped past the red takeoff board', t: 1.4, max: 1.4, col: '#ef4444' };
     subPhase = 'result'; phaseT = 1.45;
     return;
    }
    const boardPenalty = clamp(1 - Math.max(0, 32.0 - posM) * 0.04, 0.72, 1);
    const launchSpd = Math.max(6.8, speed * 0.98) * angleBonus * boardPenalty;
    speed = Math.cos(rad) * launchSpd * 1.12;
    playerVz = Math.sin(rad) * launchSpd * 0.86;
    subPhase = 'air';
    g.fx('jump');
    if (optErr <= 4) g.popup(360, 260, `PERFECT ${Math.round(angleVal)}°!`, '#f5b841');
   } else if (ev.id === 'javelin') {
    if (posM > 32.6) {
     g.fx('boom');
     banner = { text: 'FOUL!', sub: 'Crossed the throwing arc', t: 1.4, max: 1.4, col: '#ef4444' };
     subPhase = 'result'; phaseT = 1.45;
     return;
    }
    const power = (24.5 + speed * 0.92) * angleBonus;
    jav.x = posM;
    jav.y = 2.0;
    jav.vx = Math.cos(rad) * power;
    jav.vy = Math.sin(rad) * power;
    jav.ang = -rad;
    jav.flying = true;
    jav.landed = false;
    subPhase = 'air';
    g.fx('shoot');
    if (optErr <= 4) g.popup(360, 240, `OPTIMAL ${Math.round(angleVal)}° RELEASE!`, '#f5b841');
   }
  }

  function advanceNextEvent() {
   if (evIdx + 1 < EVENTS.length) {
    setupEvent(evIdx + 1);
   } else {
    ended = true;
    const medalTier = totalPts >= 4400 ? 'GOLD MEDAL PODIUM!' : totalPts >= 3500 ? 'SILVER MEDAL PODIUM!' : totalPts >= 2400 ? 'BRONZE MEDAL PODIUM!' : 'OLYMPIC FINISHER';
    g.over(medalTier, `${totalPts.toLocaleString()} Olympic Pts across ${EVENTS.length} events`);
   }
  }

  setupEvent(0);

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (crampT > 0) crampT = Math.max(0, crampT - dt);
   if (sandSplash > 0) sandSplash = Math.max(0, sandSplash - dt);
   if (crowdHype > 0) crowdHype = Math.max(0, crowdHype - dt);
   if (ended) return;

   if (subPhase === 'ready') {
    gunDelay -= dt;
    if (gunDelay <= 0) {
     subPhase = 'run';
     if (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles') {
      crowdHype = 1.2;
      g.fx('boom');
      g.flash?.('#ffffff', 0.24);
      g.note?.(79, 0.08, 'square', 0.14);
      banner = { text: 'BANG!! GO!', sub: 'Alternate A / D inside the green rhythm bar!', t: 0.75, max: 0.75, col: '#22c55e' };
     } else if (ev.id === 'highjump') {
      startHighJumpAttempt();
     }
    }
    return;
   }

   if (subPhase === 'summary') {
    phaseT -= dt;
    if (phaseT <= 0) advanceNextEvent();
    return;
   }

   if (subPhase === 'result') {
    phaseT -= dt;
    if (phaseT <= 0) {
     if (ev.id === 'longjump' || ev.id === 'javelin') nextAttemptOrFinishField();
     else if (ev.id === 'highjump') {
      if (hjMisses >= 3 || hjIdx >= hjHeights.length) {
       const pts = bestMark <= 0 ? 150 : clamp((bestMark - 1.72) * 1450, 220, 1180);
       completeEvent(bestMark > 0 ? bestMark.toFixed(2) + 'm' : 'NH', pts);
      } else {
       startHighJumpAttempt();
      }
     }
    }
    return;
   }

   // Rhythm decay & speed mapping
   rhythm = Math.max(0, rhythm - 0.54 * dt);
   const optimalZone = rhythm >= 0.55 && rhythm <= 1.02;
   const targetSpd = crampT > 0 ? 6.2 : optimalZone ? 9.2 + (rhythm - 0.55) * 6.0 : rhythm * 13.8;

   if (subPhase === 'run' || subPhase === 'angle') {
    speed = lerp(speed, clamp(targetSpd, 0, 11.85), clamp(dt * 4.5, 0, 1));
    posM += speed * dt;

    if (subPhase === 'angle') {
     angleVal += angleDir * 108 * dt;
     if (angleVal >= 72) { angleVal = 72; angleDir = -1; }
     if (angleVal <= 12) { angleVal = 12; angleDir = 1; }
     if (posM > 32.9) {
      angleHolding = false;
      launchFieldAttempt();
      return;
     }
    }

    // Event-specific run logic
    if (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles') {
     raceClock += dt;
     // Player jump arc during hurdles
     if (playerZ > 0 || playerVz > 0) {
      playerVz -= 17.5 * dt;
      playerZ += playerVz * dt;
      if (playerZ < 0) { playerZ = 0; playerVz = 0; }
     }
     // Hurdle collisions
     if (ev.id === 'hurdles') {
      for (const h of hurdles) {
       if (!h.hit && !h.cleared && Math.abs(posM - h.m) < 0.65) {
        if (playerZ < 0.68) {
         h.hit = true;
         speed *= 0.62;
         rhythm *= 0.55;
         g.fx('hit'); g.shake(4);
         g.popup(280, 320, 'CLIPPED HURDLE!', '#ef4444');
        } else {
         h.cleared = true;
         hurdlesCleared++;
         g.fx('score');
        }
       }
      }
     }
     // AI Sprinters
     for (let i = 0; i < 3; i++) {
      const rv = RIVALS[i];
      const sp = rv.baseSpd + (ev.id === 'dash2' ? 0.45 : 0) + Math.sin(time * 2.5 + i) * 0.42;
      rivalPos[i] += sp * dt;
      if (ev.id === 'hurdles') {
       // AI hops cleanly over hurdles
       const nearH = hurdles.some(h => Math.abs(rivalPos[i] - h.m) < 1.3);
       rivalZ[i] = lerp(rivalZ[i], nearH ? 0.95 : 0, clamp(dt * 12, 0, 1));
      }
     }
     camX = posM;
     const finishM = ev.id === 'hurdles' ? 110 : 100;
     if (posM >= finishM) {
      let place = 1;
      for (let i = 0; i < 3; i++) if (rivalPos[i] >= finishM) place++;
      const pts = ev.id === 'hurdles'
       ? clamp((18.5 - raceClock) * 195 + hurdlesCleared * 25 + (4 - place) * 55, 220, 1220)
       : clamp((14.2 - raceClock) * 240 + (4 - place) * 65, 220, 1220);
      completeEvent(`${raceClock.toFixed(2)}s (#${place})`, pts);
      return;
     }
    } else if (ev.id === 'longjump' || ev.id === 'javelin') {
     camX = posM;
     if (posM > 32.9 && subPhase === 'run') {
      // Crossed foul line without pressing jump/throw!
      g.fx('boom');
      banner = { text: 'FOUL!', sub: 'Must press & release SPACE before the red line!', t: 1.4, max: 1.4, col: '#ef4444' };
      subPhase = 'result'; phaseT = 1.45;
     }
    } else if (ev.id === 'highjump') {
     camX = posM;
     if (posM > 30.2) {
      // Ran straight into the bar!
      hjMisses++;
      hjBarFall = 1;
      g.fx('hit');
      banner = { text: 'KNOCKED BAR!', sub: `Miss ${hjMisses}/3`, t: 1.3, max: 1.3, col: '#ef4444' };
      subPhase = 'result'; phaseT = 1.35;
     }
    }
   } else if (subPhase === 'air') {
    if (ev.id === 'longjump') {
     posM += speed * dt;
     playerVz -= 9.8 * dt;
     playerZ += playerVz * dt;
     camX = posM;
     if (playerZ <= 0) {
      playerZ = 0;
      const jumpDist = Math.max(0, posM - 32.0);
      bestMark = Math.max(bestMark, jumpDist);
      sandSplash = 0.8;
      crowdHype = jumpDist >= 7.8 ? 1.8 : 0.9;
      g.fx('hit');
      g.burst(460, 412, '#fde68a', 32);
      g.burst(460, 412, '#d97706', 14);
      g.ring?.(460, 412, '#fde68a', 54);
      if (jumpDist >= 8.0) { g.hitstop?.(0.06); playFanfare(g, 'sweet'); }
      banner = { text: `${jumpDist.toFixed(2)} METERS!`, sub: jumpDist >= 8.4 ? 'OLYMPIC RECORD CLASS!' : 'Clean Landing!', t: 1.5, max: 1.5, col: '#f5b841' };
      subPhase = 'result'; phaseT = 1.55;
     }
    } else if (ev.id === 'javelin') {
     jav.vy -= 9.81 * dt;
     jav.x += jav.vx * dt;
     jav.y += jav.vy * dt;
     jav.ang = Math.atan2(-jav.vy, jav.vx);
     camX = jav.x;
     if (gameRoll() < 0.35) g.burst(240, clamp(405 - jav.y * 7.8, 90, 405), '#fef08a', 1);
     if (jav.y <= 0) {
      jav.y = 0;
      jav.flying = false; jav.landed = true;
      const throwDist = Math.max(0, jav.x - 32.0);
      bestMark = Math.max(bestMark, throwDist);
      crowdHype = throwDist >= 78 ? 1.9 : 1.0;
      g.fx('hit');
      g.burst(480, 408, '#4ade80', 22);
      g.ring?.(480, 408, '#f5b841', 56);
      if (throwDist >= 80) { g.hitstop?.(0.07); playFanfare(g, 'sweet'); }
      banner = { text: `${throwDist.toFixed(1)} METERS!`, sub: throwDist >= 85 ? 'WORLD-CLASS LAUNCH!' : 'Javelin Stuck Clean!', t: 1.5, max: 1.5, col: '#f5b841' };
      subPhase = 'result'; phaseT = 1.55;
     }
    } else if (ev.id === 'highjump') {
     // Arch gauge sweeps quickly while airborne!
     if (!archLocked) {
      archVal += archDir * 2.1 * dt;
      if (archVal >= 1) { archVal = 1; archDir = -1; }
      if (archVal <= 0) { archVal = 0; archDir = 1; }
     }
     posM += Math.max(3.6, speed * 0.45) * dt;
     playerVz -= 10.6 * dt;
     playerZ += playerVz * dt;
     camX = Math.min(31, posM);
     const barH = hjHeights[hjIdx];
     if (Math.abs(posM - 30.0) < 0.55 && playerZ < barH - 0.08 && hjBarFall === 0) {
      hjBarFall = 1;
      g.fx('hit');
     }
     if (playerZ <= 0.45 && posM >= 30.8) {
      if (hjBarFall === 0) {
       bestMark = barH;
       hjIdx++;
       crowdHype = 2.0;
       g.fx('clear');
       playFanfare(g, 'sweet');
       g.hitstop?.(0.06);
       g.ring?.(480, 260, '#22c55e', 74);
       g.burst(480, 260, '#22c55e', 28);
       banner = { text: `CLEARED ${barH.toFixed(2)}m!`, sub: hjIdx < hjHeights.length ? `Bar rises to ${hjHeights[hjIdx].toFixed(2)}m` : 'PERFECT CLEAN SWEEP!', t: 1.45, max: 1.45, col: '#22c55e' };
      } else {
       hjMisses++;
       g.fx('boom');
       banner = { text: `MISS AT ${barH.toFixed(2)}m`, sub: `Strikes: ${hjMisses} / 3`, t: 1.4, max: 1.4, col: '#ef4444' };
      }
      subPhase = 'result'; phaseT = 1.45;
     }
    }
   }
  }

  function drawRunner(sx, sy, stridePhase, col, isJumping, archPose = false) {
   c.save();
   c.translate(sx, sy);
   if (archPose) c.rotate(-1.35);
   const s = Math.sin(stridePhase);
   // Legs
   c.strokeStyle = '#0f172a'; c.lineWidth = 6.5; c.lineCap = 'round';
   c.beginPath();
   c.moveTo(0, -18); c.lineTo(s * 14, -6); c.lineTo(s * 18 - 4, isJumping ? -4 : 0);
   c.moveTo(0, -18); c.lineTo(-s * 14, -6); c.lineTo(-s * 18 - 4, isJumping ? -6 : 0);
   c.stroke();
   // Torso singlet
   c.strokeStyle = col; c.lineWidth = 10;
   c.beginPath(); c.moveTo(0, -18); c.lineTo(5, -36); c.stroke();
   // Arms pumping
   c.strokeStyle = '#f5c29b'; c.lineWidth = 4.5;
   c.beginPath();
   c.moveTo(4, -34); c.lineTo(4 - s * 13, -24);
   c.moveTo(4, -34); c.lineTo(4 + s * 13, -22);
   c.stroke();
   // Head + sweatband
   c.beginPath(); c.arc(7, -44, 8, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();
   c.strokeStyle = col; c.lineWidth = 3;
   c.beginPath(); c.moveTo(0, -47); c.lineTo(14, -47); c.stroke();
   c.restore();
  }

  function draw() {
   // Bright Olympic Stadium Sky
   const sky = c.createLinearGradient(0, 0, 0, 260);
   sky.addColorStop(0, '#0c4a6e');
   sky.addColorStop(0.55, '#38bdf8');
   sky.addColorStop(1, '#bae6fd');
   c.fillStyle = sky;
   c.fillRect(0, 0, 960, 540);

   // Stadium Upper Roof & Fluttering Olympic Flags
   c.fillStyle = '#e2e8f0';
   c.fillRect(0, 128, 960, 18);
   const flagCols = ['#ef4444', '#38bdf8', '#22c55e', '#f5b841', '#a855f7'];
   for (let i = 0; i < 12; i++) {
    const fx = 42 + i * 80;
    c.strokeStyle = '#64748b'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(fx, 128); c.lineTo(fx, 98); c.stroke();
    c.fillStyle = flagCols[i % flagCols.length];
    const wv = Math.sin(time * 5 + i) * 3;
    c.beginPath(); c.moveTo(fx, 98); c.lineTo(fx + 22, 103 + wv); c.lineTo(fx, 112); c.closePath(); c.fill();
   }

   // Packed Stadium Stands + Giant Digital Jumbotron (with Mexican Wave & Flashbulbs!)
   drawCrowdStrip(c, 0, 146, 960, 112, time, 5, undefined, crowdHype + (speed > 10.2 ? 0.5 : 0));
   rr(c, 322, 14, 316, 94, 12, '#070e1d', '#f5b841', 2.4);
   txt(c, ev.name.toUpperCase(), 480, 34, 14, '#f5b841', 'center', 900);
   const liveStat = (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles')
    ? `${raceClock.toFixed(2)}s  ·  ${Math.min(ev.id === 'hurdles' ? 110 : 100, Math.floor(posM))}m`
    : ev.id === 'highjump'
    ? `BAR ${hjHeights[Math.min(hjIdx, hjHeights.length - 1)].toFixed(2)}m  ·  BEST ${bestMark > 0 ? bestMark.toFixed(2) + 'm' : '—'}`
    : `ATT ${attempt}/2  ·  BEST ${bestMark > 0 ? bestMark.toFixed(1) + 'm' : '—'}`;
   txt(c, liveStat, 480, 64, 21, '#f8fafc', 'center', 900);
   txt(c, `OLYMPIC PTS: ${totalPts.toLocaleString()}   ·   TARGET ${ev.target}`, 480, 90, 11, '#38bdf8', 'center', 800);

   // Infield Lush Grass
   c.fillStyle = '#15803d';
   c.fillRect(0, 258, 960, 82);

   // Clay-Red Mondo Athletic Track Surface
   const trGrad = c.createLinearGradient(0, 332, 0, 476);
   trGrad.addColorStop(0, '#b91c1c');
   trGrad.addColorStop(0.5, '#dc2626');
   trGrad.addColorStop(1, '#991b1b');
   c.fillStyle = trGrad;
   c.fillRect(0, 332, 960, 144);

   const pxPerM = ev.id === 'javelin' && subPhase === 'air' ? 14 : 26;
   const worldToScreen = m => 240 + (m - camX) * pxPerM;

   // Draw Event-Specific Field Markings & Entities
   if (ev.id === 'dash' || ev.id === 'dash2' || ev.id === 'hurdles') {
    const finishM = ev.id === 'hurdles' ? 110 : 100;
    // 4 white lane dividers
    for (let l = 0; l <= 4; l++) {
     const ly = 336 + l * 33;
     c.strokeStyle = 'rgba(255,255,255,0.68)'; c.lineWidth = 2;
     c.beginPath(); c.moveTo(0, ly); c.lineTo(960, ly); c.stroke();
    }
    // Distance yardage lines every 10m
    for (let m = 0; m <= finishM; m += 10) {
     const mx = worldToScreen(m);
     if (mx < -20 || mx > 980) continue;
     c.strokeStyle = m === finishM ? '#f5b841' : 'rgba(255,255,255,0.35)';
     c.lineWidth = m === finishM ? 6 : 2;
     c.beginPath(); c.moveTo(mx, 336); c.lineTo(mx, 468); c.stroke();
     txt(c, m === finishM ? 'FINISH' : `${m}m`, mx, 322, 11, m === finishM ? '#f5b841' : '#e2e8f0', 'center', 800);
    }
    // Hurdles in all 4 lanes
    if (ev.id === 'hurdles') {
     for (const h of hurdles) {
      const hx = worldToScreen(h.m);
      if (hx < -30 || hx > 990) continue;
      for (let l = 0; l < 4; l++) {
       const ly = 365 + l * 33;
       const knocked = l === 1 && h.hit;
       c.save();
       c.translate(hx, ly);
       if (knocked) c.rotate(1.25);
       c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
       c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.stroke();
       rr(c, -5, -26, 10, 7, 1, l === 1 ? '#f5b841' : '#ef4444', '#ffffff', 1);
       c.restore();
      }
     }
    }
    // Draw 3 AI sprinters + Player (Lane 2 = index 1)
    const lanes = [
     { lane: 0, m: rivalPos[0], z: rivalZ[0], col: RIVALS[0].col },
     { lane: 1, m: posM, z: playerZ, col: '#38bdf8', me: true },
     { lane: 2, m: rivalPos[1], z: rivalZ[1], col: RIVALS[1].col },
     { lane: 3, m: rivalPos[2], z: rivalZ[2], col: RIVALS[2].col }
    ];
    for (const r of lanes) {
     const rx = worldToScreen(r.m);
     const ry = 364 + r.lane * 33;
     c.beginPath(); c.ellipse(rx, ry, 14, 4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
     drawRunner(rx, ry - r.z * 26, r.m * 2.1, r.col, r.z > 0.1);
     if (r.me) txt(c, 'YOU', rx, ry - 58 - r.z * 26, 10, '#38bdf8', 'center', 900);
    }
   } else if (ev.id === 'longjump') {
    // Runway + White/Red Foul Board at 32m + Golden Sandpit (32m..43m)
    const bx = worldToScreen(32.0);
    rr(c, bx, 358, 12 * pxPerM, 86, 6, '#f6d58e', '#b45309', 2);
    // Distance ticks along sandpit
    for (let d = 5; d <= 10; d++) {
     const dx = worldToScreen(32.0 + d);
     c.strokeStyle = 'rgba(120,53,15,0.45)'; c.lineWidth = 1.5;
     c.beginPath(); c.moveTo(dx, 358); c.lineTo(dx, 444); c.stroke();
     txt(c, `${d}m`, dx, 456, 11, '#fef08a', 'center', 800);
    }
    // Takeoff board
    c.fillStyle = '#ffffff'; c.fillRect(bx - 12, 358, 12, 86);
    c.fillStyle = '#ef4444'; c.fillRect(bx, 358, 8, 86);
    txt(c, 'TAKEOFF', bx - 4, 344, 10, '#fef08a', 'center', 900);

    const px = worldToScreen(posM);
    c.beginPath(); c.ellipse(px, 405, 14, 4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
    drawRunner(px, 405 - playerZ * 36, subPhase === 'air' ? 1.2 : posM * 2.1, '#38bdf8', subPhase === 'air');
   } else if (ev.id === 'javelin') {
    const bx = worldToScreen(32.0);
    // Throwing arc line & green infield distance arcs (50m..100m)
    c.fillStyle = '#16a34a';
    c.fillRect(bx, 332, 960 - bx + 100, 144);
    c.strokeStyle = '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(bx, 332); c.lineTo(bx, 476); c.stroke();
    for (let d = 20; d <= 100; d += 10) {
     const dx = worldToScreen(32.0 + d);
     if (dx < bx || dx > 980) continue;
     c.strokeStyle = d === 90 ? '#f5b841' : 'rgba(255,255,255,0.38)';
     c.lineWidth = d === 90 ? 3 : 1.5;
     c.beginPath(); c.moveTo(dx, 332); c.lineTo(dx, 476); c.stroke();
     txt(c, d === 90 ? '90m WR' : `${d}m`, dx, 464, 11, d === 90 ? '#f5b841' : '#f8fafc', 'center', 800);
    }
    const px = worldToScreen(posM);
    if (px > -30 && px < 990) drawRunner(px, 405, posM * 2.1, '#38bdf8', false);
    // Spinning Javelin!
    const jx = jav.flying || jav.landed ? worldToScreen(jav.x) : px + 10;
    const jy = jav.flying || jav.landed ? 405 - jav.y * 7.8 : 370;
    const ja = jav.flying || jav.landed ? jav.ang : (subPhase === 'angle' ? -(angleVal * Math.PI) / 180 : -0.35);
    c.save();
    c.translate(jx, jy);
    c.rotate(ja);
    c.strokeStyle = '#f8fafc'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(28, 0); c.stroke();
    c.fillStyle = '#ef4444';
    c.beginPath(); c.moveTo(32, 0); c.lineTo(22, -4); c.lineTo(22, 4); c.closePath(); c.fill();
    c.restore();
   } else if (ev.id === 'highjump') {
    const barX = worldToScreen(30.0);
    const barH = hjHeights[Math.min(hjIdx, hjHeights.length - 1)];
    const barScreenY = 412 - barH * 56;
    // Foam landing mat behind standards
    rr(c, barX + 12, 372, 138, 46, 8, '#dc2626', '#fca5a5', 2);
    // Takeoff target zone on ground
    rr(c, worldToScreen(25.5), 408, 4.0 * pxPerM, 12, 4, 'rgba(245,184,65,0.45)', '#f5b841', 1.5);
    txt(c, 'TAKEOFF', worldToScreen(27.5), 432, 10, '#f5b841', 'center', 900);
    // High Jump Upright Standards & Horizontal Crossbar
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(barX, 416); c.lineTo(barX, 248); c.stroke();
    c.save();
    c.translate(barX, barScreenY + (hjBarFall ? 54 : 0));
    if (hjBarFall) c.rotate(0.42);
    c.strokeStyle = '#fef08a'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-18, 0); c.lineTo(22, 0); c.stroke();
    c.restore();
    txt(c, `${barH.toFixed(2)}m`, barX, barScreenY - 16, 12, '#fef08a', 'center', 900);

    const px = worldToScreen(posM);
    drawRunner(px, 412 - playerZ * 56, posM * 2.1, '#38bdf8', subPhase === 'air', subPhase === 'air' && archGood);

    // Mid-air Arch Clearance Gauge!
    if (subPhase === 'air' && !archLocked) {
     hud.panel(345, 195, 270, 56, 12);
     txt(c, 'TAP SPACE IN GOLD TO ARCH!', 480, 212, 12, '#f5b841', 'center', 900);
     rr(c, 365, 224, 230, 16, 8, '#0f172a', 'rgba(255,255,255,0.2)', 1);
     rr(c, 365 + 230 * 0.34, 225, 230 * 0.32, 14, 5, '#f5b841');
     rr(c, 365 + 230 * archVal - 4, 221, 8, 22, 3, '#ffffff');
    }
   }

   // Angle Sweep Gauge Overlay for Long Jump / Javelin
   if (subPhase === 'angle') {
    hud.panel(340, 195, 280, 62, 12);
    txt(c, `RELEASE AT 42°!  (${Math.round(angleVal)}°)`, 480, 214, 14, '#f5b841', 'center', 900);
    rr(c, 360, 228, 240, 18, 9, '#0f172a', 'rgba(255,255,255,0.2)', 1);
    const toAx = a => 360 + ((a - 12) / 60) * 240;
    rr(c, toAx(38), 230, toAx(46) - toAx(38), 14, 5, '#22c55e');
    rr(c, toAx(angleVal) - 4, 225, 8, 24, 3, '#ffffff');
   }

   // Bottom Rhythm Stride & Controls Bar (y: 476..540)
   c.fillStyle = '#080f1f';
   c.fillRect(0, 476, 960, 64);
   c.strokeStyle = 'rgba(255,255,255,0.14)';
   c.beginPath(); c.moveTo(0, 476); c.lineTo(960, 476); c.stroke();

   // Rhythm Stride Bar
   txt(c, crampT > 0 ? 'OVER-STRAIN!' : 'STRIDE RHYTHM (ALTERNATE A / D)', 260, 491, 11, crampT > 0 ? '#ef4444' : '#94a3b8', 'center', 800);
   rr(c, 120, 502, 280, 22, 11, '#0f172a', 'rgba(255,255,255,0.2)', 1.2);
   // Green sweet zone (0.55..1.00 of 1.25)
   rr(c, 120 + (0.55 / 1.25) * 280, 504, (0.45 / 1.25) * 280, 18, 5, 'rgba(34,197,94,0.35)');
   rr(c, 120 + (1.02 / 1.25) * 280, 504, (0.23 / 1.25) * 280, 18, 5, 'rgba(239,68,68,0.45)');
   const rCol = rhythm > 1.02 ? '#ef4444' : rhythm >= 0.55 ? '#22c55e' : '#38bdf8';
   rr(c, 122, 506, Math.max(8, clamp(rhythm / 1.25, 0, 1) * 276), 14, 7, rCol);
   txt(c, `${speed.toFixed(1)} m/s`, 452, 513, 16, '#f8fafc', 'center', 900);

   // Clickable Touch Controls on Bottom Bar
   hud.button(520, 486, 112, 44, '◀ LEFT (A)', lastSide === -1, '#38bdf8');
   hud.button(642, 486, 112, 44, 'RIGHT (D) ▶', lastSide === 1, '#38bdf8');
   const actTxt = ev.id === 'javelin' ? 'THROW' : ev.id === 'dash' || ev.id === 'dash2' ? 'SPRINT' : 'JUMP / ACT';
   hud.button(768, 486, 174, 44, `${actTxt} (SPACE)`, angleHolding, '#f5b841');

   // Event progress pills top-left
   for (let i = 0; i < EVENTS.length; i++) {
    const done = i < eventResults.length;
    const cur = i === evIdx;
    rr(c, 14, 14 + i * 20, 174, 16, 4, cur ? 'rgba(56,189,248,0.32)' : 'rgba(8,14,28,0.78)', cur ? '#38bdf8' : 'rgba(255,255,255,0.12)', 1);
    txt(c, `${i + 1}. ${EVENTS[i].name.slice(0, 11)}`, 22, 22 + i * 20, 10, cur ? '#f8fafc' : '#94a3b8', 'left', 800);
    if (done) txt(c, eventResults[i].mark, 182, 22 + i * 20, 10, '#f5b841', 'right', 800);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 245);
  }

  function key(k) {
   if (k === 'KeyA' || k === 'ArrowLeft') pumpStride(-1);
   else if (k === 'KeyD' || k === 'ArrowRight') pumpStride(1);
   else if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW' || k === 'Enter') {
    if (subPhase === 'angle') doActionUp();
    else doActionDown();
   }
  }

  function pointer(type, x, y) {
   if (type === 'down') {
    if (subPhase === 'summary' && phaseT < 1.3) { advanceNextEvent(); return; }
    if (y >= 476) {
     if (x >= 515 && x < 638) pumpStride(-1);
     else if (x >= 638 && x < 762) pumpStride(1);
     else if (x >= 762) doActionDown();
    } else if (subPhase === 'angle') {
     doActionUp();
    } else if (subPhase === 'air' && ev.id === 'highjump') {
     doActionDown();
    } else {
     // Alternate clicks left/right half of track to sprint cleanly!
     pumpStride(x < 480 ? -1 : 1);
    }
   } else if (type === 'up') {
    if (subPhase === 'angle') doActionUp();
   }
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'track',
  title: 'Olympic Decathlon',
  cat: 'Sports',
  counterpart: 'Track & Field',
  create: createTrack,
  description: 'Compete across 5 iconic Olympic stadium athletics events: 100m Dash, Long Jump, Javelin Throw, 110m Hurdles and High Jump.',
  guide: 'A D / ← →|Alternate stride,Space / ↑|Jump / Throw / Arch,Tap bottom Left / Right / Act buttons on touch',
  modes: ['5-Event Meet', 'Sprint Blitz'],
  modeDetails: [
   'Full 5-event stadium championship (100m Dash, Long Jump, Javelin, 110m Hurdles, High Jump) for the Gold Podium.',
   'High-velocity 3-race sprint & hurdles gauntlet for pure speedrun Olympic points.'
  ],
  mastery: [
   'Keep your alternating stride rhythm inside the green Efficiency Zone — frantic over-mashing causes cramp slowdown!',
   'Score 2,400+ total Olympic points (Bronze Podium).',
   'Score 3,500+ total Olympic points (Silver Podium).',
   'Score 4,400+ total Olympic points to claim Olympic Gold.'
  ],
  playTips: 'In Long Jump & Javelin, sprint up to the white board, press Space to start the Angle Gauge, then press or release Space right on 42° before crossing the red foul line!',
  aliases: 'track and field olympics decathlon 100m dash sprint long jump javelin hurdles high jump athletics sports',
  soundBank: 0,
  controller: ['Space', 'ArrowUp'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#0c4a6e', '#0284c7', '#7dd3fc');
   glow(510, 62, 100, '#fef08aff');
   // Stadium stands & Olympic rings motif
   rect(0, 128, 600, 68, '#1e293b');
   const rings = ['#38bdf8', '#f5b841', '#f8fafc', '#22c55e', '#ef4444'];
   for (let i = 0; i < 5; i++) {
    c.beginPath(); c.arc(240 + i * 30, 86 + (i % 2) * 14, 14, 0, Math.PI * 2);
    c.strokeStyle = rings[i]; c.lineWidth = 3.5; c.stroke();
   }
   // Red Mondo track lanes
   rect(0, 196, 600, 124, grad(0, 196, 0, 320, '#b91c1c', '#dc2626', '#7f1d1d'));
   for (let y = 216; y <= 306; y += 30) line(0, y, 600, y, '#ffffffaa', 3);
   // Hurdle in foreground
   line(446, 290, 446, 224, '#ffffff', 6);
   rect(434, 218, 24, 14, '#f5b841');
   // Leaping Olympic Sprinter clearing hurdle
   place(326, 220 + float * 6, 1.35, -0.14 + tilt * 0.05, () => {
    line(-6, 10, -28, 26, '#0f172a', 8);
    line(6, 10, 36, 4, '#0f172a', 8);
    line(-4, 10, 8, -22, '#38bdf8', 14);
    line(6, -18, 34, -24, '#f5c29b', 6);
    line(4, -18, -22, -6, '#f5c29b', 6);
    dot(14, -34, 12, '#f5c29b');
    line(4, -38, 24, -38, '#ef4444', 4);
   });
   // Soaring javelin streak overhead
   line(80, 152, 260, 114, '#f5b841', 5);
   sparkle(264, 113, 14, '#fef08a');
   txt(c, 'OLYMPIC DECATHLON', 300, 34, 23, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 6. KARATE — Dojo Clash (Karate Champ + Local 2P)
 // =========================================================================
 function createKarate(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const sudden = g.mode === 1;
  const duo = g.mode === 2;

  const FLOOR_Y = 424;
  const MASTERS = [
   { name: 'HANA', belt: '#22c55e', rank: 'Green Belt', react: 0.36, aggro: 0.45, parry: 0.14, spd: 220 },
   { name: 'KENZO', belt: '#92400e', rank: 'Brown Belt', react: 0.25, aggro: 0.62, parry: 0.28, spd: 255 },
   { name: 'RYUJI', belt: '#1e3a8a', rank: '1st Dan', react: 0.18, aggro: 0.76, parry: 0.42, spd: 285 },
   { name: 'KURODA', belt: '#0f172a', rank: 'Grandmaster', react: 0.12, aggro: 0.88, parry: 0.56, spd: 315 }
  ];

  // Move definitions (startup, active, recovery, reach, height: 'high'|'mid'|'low', isIppon)
  const MOVES = {
   high:  { name: 'HIGH KICK',  start: 0.15, act: 0.12, rec: 0.26, reach: 108, zone: 'high', ippon: true },
   mid:   { name: 'MID PUNCH',  start: 0.08, act: 0.10, rec: 0.18, reach: 84,  zone: 'mid',  ippon: false },
   low:   { name: 'LOW SWEEP',  start: 0.13, act: 0.12, rec: 0.24, reach: 96,  zone: 'low',  ippon: false }
  };

  let boutIdx = 0;
  let master = MASTERS[0];
  let pts = [0, 0]; // Half-point increments: 2 = 1.0 pt (Ippon), 6 = 3.0 pts to win!
  let streak = 0, totalScore = 0, parries = 0;
  let state = 'hajime'; // 'hajime' | 'fight' | 'pointCall' | 'boutOver'
  let stateT = 1.1;
  let refSide = -1; // -1 neutral, 0 Red (P1), 1 Blue (P2)
  let refHigh = false; // true = Ippon vertical flag, false = Waza-ari 45°
  let freezeT = 0;
  let slashFx = null;
  let banner = { text: '', sub: '', t: 0, max: 1.5, col: '#f5b841' };
  let time = 0, ended = false;

  const mkFighter = (side) => ({
   side,
   x: side === 0 ? 340 : 620,
   dir: side === 0 ? 1 : -1,
   move: null, // { type, t, hitDone }
   guard: null, // null | 'high' | 'low'
   guardT: 0,
   stunT: 0,
   parryWinT: 0,
   aiCool: 0.4,
   stepAnim: 0
  });
  let fighters = [mkFighter(0), mkFighter(1)];

  function resetBoutPositions(callHajime = true) {
   fighters[0] = mkFighter(0);
   fighters[1] = mkFighter(1);
   refSide = -1; refHigh = false;
   state = 'hajime';
   stateT = callHajime ? 0.95 : 0.55;
   if (callHajime) {
    banner = { text: 'HAJIME!', sub: duo ? 'First to 3.0 Points Wins' : sudden ? `Sudden Ippon · Streak ${streak}` : `Bout ${boutIdx + 1}/4 vs ${master.name}`, t: 0.9, max: 0.9, col: '#f5b841' };
    g.fx('click');
   }
  }

  function startAttack(f, type) {
   if (state !== 'fight' || f.move || f.stunT > 0) return;
   f.guard = null;
   f.move = { type, t: 0, hitDone: false, counter: f.parryWinT > 0 };
   f.parryWinT = 0;
   g.fx('tap');
  }

  function startGuard(f, low) {
   if (state !== 'fight' || f.move || f.stunT > 0) return;
   const nextG = low ? 'low' : 'high';
   if (f.guard !== nextG) f.guardT = 0; // Fresh guard tap opens 0.16s Perfect Parry window!
   f.guard = nextG;
  }

  function awardKaratePoint(winner, isIppon, label) {
   const gain = (sudden || isIppon) ? 2 : 1; // 2 = full Ippon (1.0), 1 = Waza-ari (0.5)
   pts[winner] += gain;
   refSide = winner;
   refHigh = gain >= 2;
   freezeT = gain >= 2 ? 0.28 : 0.14;

   const loser = fighters[1 - winner];
   loser.stunT = 0.9;
   slashFx = { x: loser.x, y: FLOOR_Y - 72, t: 0.35, col: winner === 0 ? '#ef4444' : '#38bdf8' };

   g.fx(gain >= 2 ? 'clear' : 'hit');
   g.shake(gain >= 2 ? 8.5 : 4.0);
   const hitCol = winner === 0 ? '#ef4444' : '#38bdf8';
   g.burst(loser.x, FLOOR_Y - 72, hitCol, gain >= 2 ? 34 : 16);
   g.burst(loser.x, FLOOR_Y - 72, '#ffffff', gain >= 2 ? 14 : 6);
   g.ring?.(loser.x, FLOOR_Y - 72, hitCol, gain >= 2 ? 96 : 52);
   if (gain >= 2) {
    g.ring?.(loser.x, FLOOR_Y - 72, '#f5b841', 56);
    g.hitstop?.(0.13);
    g.flash?.(hitCol, 0.34);
    playFanfare(g, 'gong');
   } else {
    g.hitstop?.(0.06);
    g.flash?.('#ffffff', 0.14);
    g.note?.(64, 0.18, 'triangle', 0.2);
   }

   if (winner === 0) {
    totalScore += gain >= 2 ? 350 : 180;
    g.score(totalScore);
   }

   const call = gain >= 2 ? 'IPPON!!' : 'WAZA-ARI!';
   const who = winner === 0 ? 'AKA (RED)' : (duo ? 'AO (BLUE)' : master.name);
   banner = { text: `${call} · ${who}`, sub: label, t: 1.45, max: 1.45, col: winner === 0 ? '#ef4444' : '#38bdf8' };

   if (sudden) {
    if (winner === 0) {
     streak++;
     totalScore += 200 + streak * 60;
     g.score(totalScore);
     if (streak >= 3) g.medal(0);
     if (streak >= 5) g.medal(1);
     if (streak >= 8) g.medal(2);
     master = MASTERS[Math.min(MASTERS.length - 1, Math.floor(streak / 2))];
     pts = [0, 0];
     state = 'pointCall';
     stateT = 1.35;
    } else {
     ended = true;
     g.over('Sudden Ippon Ended', `Defeated after ${streak} consecutive Ippons!`);
    }
    return;
   }

   // Check Bout Win (first to 3.0 points = 6 half-points!)
   if (pts[winner] >= 6) {
    if (duo) {
     ended = true;
     g.over(winner === 0 ? 'AKA (Player 1) Wins!' : 'AO (Player 2) Wins!', `Final ${(pts[0] / 2).toFixed(1)} — ${(pts[1] / 2).toFixed(1)}`);
     return;
    }
    if (winner === 0) {
     totalScore += 650 + (pts[0] - pts[1]) * 90;
     g.score(totalScore);
     if (boutIdx === 0) g.medal(0);
     if (boutIdx >= 1 && parries >= 1) g.medal(1);
     if (boutIdx >= MASTERS.length - 1) {
      g.medal(1);
      g.medal(2);
      ended = true;
      g.over('BLACK BELT GRANDMASTER!', `Defeated Grandmaster Kuroda · Score ${totalScore.toLocaleString()}`);
      return;
     }
     state = 'boutOver';
     stateT = 2.0;
     banner = { text: 'SHOBU ARI · VICTORY!', sub: `Next Master: ${MASTERS[boutIdx + 1].name} (${MASTERS[boutIdx + 1].rank})`, t: 2.0, max: 2.0, col: '#f5b841' };
    } else {
     ended = true;
     g.over('Bout Lost', `${master.name} (${master.rank}) won ${(pts[1] / 2).toFixed(1)}–${(pts[0] / 2).toFixed(1)}`);
    }
   } else {
    state = 'pointCall';
    stateT = 1.45;
   }
  }

  resetBoutPositions(true);

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (slashFx) { slashFx.t -= dt; if (slashFx.t <= 0) slashFx = null; }
   if (ended) return;

   if (freezeT > 0) { freezeT -= dt; return; }

   if (state === 'hajime') {
    stateT -= dt;
    if (stateT <= 0) state = 'fight';
    return;
   }
   if (state === 'pointCall') {
    stateT -= dt;
    if (stateT <= 0) resetBoutPositions(false);
    return;
   }
   if (state === 'boutOver') {
    stateT -= dt;
    if (stateT <= 0) {
     boutIdx++;
     master = MASTERS[boutIdx];
     pts = [0, 0];
     resetBoutPositions(true);
    }
    return;
   }

   const p1 = fighters[0], p2 = fighters[1];
   p1.dir = p2.x >= p1.x ? 1 : -1;
   p2.dir = -p1.dir;

   // === P1 Movement & Guard ===
   if (p1.stunT <= 0 && !p1.move) {
    const guardHeld = g.down('KeyQ') || g.down('ShiftLeft') || (!duo && g.down('ShiftRight'));
    const lowHeld = g.down('KeyS') || (!duo && g.down('ArrowDown'));
    if (guardHeld) {
     startGuard(p1, lowHeld);
     p1.guardT += dt;
    } else {
     p1.guard = null;
     const mv1 = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
     p1.x += mv1 * 275 * dt;
     if (mv1) p1.stepAnim += dt * 12;
    }
   }

   // === P2 / Dojo Master AI ===
   if (p2.stunT <= 0 && !p2.move) {
    if (duo) {
     const guard2 = g.down('ShiftRight') || g.down('Slash');
     const low2 = g.down('ArrowDown');
     if (guard2) {
      startGuard(p2, low2);
      p2.guardT += dt;
     } else {
      p2.guard = null;
      const mv2 = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
      p2.x += mv2 * 275 * dt;
      if (mv2) p2.stepAnim += dt * 12;
     }
    } else {
     // Authentic tactical Karate AI
     const gap = Math.abs(p2.x - p1.x);
     p2.aiCool -= dt;
     // React to player incoming strike with Guard / Parry!
     if (p1.move && !p1.move.hitDone && gap < 126 && p2.aiCool <= 0.08) {
      const mInfo = MOVES[p1.move.type];
      if (gameRoll() < master.parry) {
       startGuard(p2, mInfo.zone === 'low');
       p2.guardT = 0.05;
       p2.aiCool = 0.25;
      }
     } else {
      p2.guard = null;
      const idealGap = 88;
      if (gap > idealGap + 14) {
       p2.x += p2.dir * master.spd * dt;
       p2.stepAnim += dt * 11;
      } else if (gap < 64) {
       p2.x -= p2.dir * master.spd * 0.7 * dt;
       p2.stepAnim += dt * 9;
      }
      if (p2.aiCool <= 0 && gap < 114) {
       const r = gameRoll();
       if (r < master.aggro) {
        const pick = p1.guard === 'high' ? 'low' : r < 0.32 ? 'high' : r < 0.68 ? 'mid' : 'low';
        startAttack(p2, pick);
       }
       p2.aiCool = master.react + rand(0.18, 0.45);
      }
     }
    }
   }

   // Keep fighters inside tatami bounds & separated
   for (const f of fighters) {
    f.x = clamp(f.x, 145, 815);
    if (f.stunT > 0) f.stunT = Math.max(0, f.stunT - dt);
    if (f.parryWinT > 0) f.parryWinT = Math.max(0, f.parryWinT - dt);
   }
   const sep = Math.abs(p2.x - p1.x);
   if (sep < 58) {
    const push = (58 - sep) * 0.5;
    if (p1.x < p2.x) { p1.x -= push; p2.x += push; }
    else { p1.x += push; p2.x -= push; }
   }

   // Resolve Active Attacks & Perfect Parries
   for (let i = 0; i < 2; i++) {
    const atk = fighters[i], def = fighters[1 - i];
    if (!atk.move) continue;
    const m = MOVES[atk.move.type];
    atk.move.t += dt;
    // Slight forward lunge during active frames
    if (atk.move.t >= m.start && atk.move.t <= m.start + m.act) {
     atk.x = clamp(atk.x + atk.dir * 85 * dt, 145, 815);
     if (!atk.move.hitDone) {
      const gap = Math.abs(def.x - atk.x);
      if (gap <= m.reach) {
       atk.move.hitDone = true;
       // Check Guard / Perfect Parry!
       const blocked = def.guard && (
        (m.zone === 'low' && def.guard === 'low') ||
        (m.zone !== 'low' && def.guard === 'high')
       );
       if (blocked) {
        const perfect = def.guardT <= 0.19;
        if (perfect) {
         // PERFECT PARRY!
         atk.stunT = 0.72;
         atk.move = null;
         def.parryWinT = 0.85;
         def.guard = null;
         if (def.side === 0) {
          parries++;
          totalScore += 150;
          g.score(totalScore);
         }
         g.fx('clear');
         g.hitstop?.(0.09);
         g.flash?.('#38bdf8', 0.28);
         g.ring?.(def.x, FLOOR_Y - 76, '#38bdf8', 62);
         g.ring?.(def.x, FLOOR_Y - 76, '#ffffff', 32);
         g.burst(def.x, FLOOR_Y - 76, '#bae6fd', 18);
         g.popup(def.x, FLOOR_Y - 125, 'PERFECT PARRY!', '#38bdf8');
         g.chord?.([74, 81, 86], 0.22, 'triangle', 0.18);
         freezeT = 0.12;
        } else {
         // Standard Block
         atk.x -= atk.dir * 18;
         def.x += atk.dir * 14;
         g.fx('click');
         g.burst((atk.x + def.x) * 0.5, FLOOR_Y - 76, '#cbd5e1', 8);
         g.popup(def.x, FLOOR_Y - 118, 'BLOCKED', '#94a3b8');
        }
       } else {
        // CLEAN HIT!
        const isCounter = atk.move.counter || def.stunT > 0;
        const isIppon = m.ippon || isCounter;
        const desc = isCounter ? `COUNTER ${m.name}!!` : m.name;
        awardKaratePoint(atk.side, isIppon, desc);
        return;
       }
      }
     }
    }
    if (atk.move && atk.move.t >= m.start + m.act + m.rec) {
     atk.move = null;
    }
   }
  }

  function drawReferee() {
   c.save();
   c.translate(480, 294);
   // Formal black blazer & trousers
   rr(c, -15, -24, 30, 36, 6, '#0f172a', '#334155', 1.4);
   rr(c, -5, -22, 10, 22, 2, '#f8fafc');
   rr(c, -12, 10, 10, 26, 3, '#1e293b');
   rr(c, 2, 10, 10, 26, 3, '#1e293b');
   // Head
   c.beginPath(); c.arc(0, -37, 12, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();
   c.beginPath(); c.arc(0, -40, 12, Math.PI, TAU); c.fillStyle = '#1e293b'; c.fill();
   // Red (left/AKA) and Blue (right/AO) signal flags!
   const drawFlagArm = (side, col) => {
    const raised = refSide === (side < 0 ? 0 : 1);
    const ang = raised ? (refHigh ? -1.45 : -0.78) : 0.75;
    c.save();
    c.translate(side * 14, -18);
    c.rotate(side * ang);
    c.strokeStyle = '#0f172a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(side * 24, 0); c.stroke();
    // Wooden flag handle + crisp flag pennant
    c.strokeStyle = '#d97706'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(side * 24, 0); c.lineTo(side * 44, -10); c.stroke();
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(side * 34, -5); c.lineTo(side * 48, -12); c.lineTo(side * 46, 4); c.lineTo(side * 32, 8);
    c.closePath(); c.fill();
    c.restore();
   };
   drawFlagArm(-1, '#ef4444');
   drawFlagArm(1, '#38bdf8');
   c.restore();
  }

  function drawKarateka(f, beltCol, headbandCol) {
   c.save();
   c.translate(f.x, FLOOR_Y);
   // Tatami floor shadow
   c.beginPath(); c.ellipse(0, 4, 34, 8, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.34)'; c.fill();

   const d = f.dir;
   const mv = f.move;
   const activeStrike = mv && mv.t >= MOVES[mv.type].start && mv.t <= MOVES[mv.type].start + MOVES[mv.type].act;
   const crouch = f.guard === 'low' || (mv && mv.type === 'low' && activeStrike);
   const hipY = crouch ? -34 : -48;
   const sway = Math.sin(f.stepAnim) * 5;

   // Back leg & Front leg (white gi pants)
   c.strokeStyle = '#f8fafc'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round';
   c.beginPath();
   c.moveTo(-d * 10, hipY); c.lineTo(-d * (22 + sway), -20); c.lineTo(-d * (26 + sway), -2);
   c.stroke();
   c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.stroke();

   // Front leg (snaps into High Kick or Low Sweep!)
   c.strokeStyle = '#ffffff'; c.lineWidth = 14;
   c.beginPath();
   if (mv && mv.type === 'high' && activeStrike) {
    c.moveTo(d * 4, hipY); c.lineTo(d * 42, hipY - 22); c.lineTo(d * 86, hipY - 46);
   } else if (mv && mv.type === 'low' && activeStrike) {
    c.moveTo(d * 4, hipY); c.lineTo(d * 44, -12); c.lineTo(d * 84, -4);
   } else {
    c.moveTo(d * 10, hipY); c.lineTo(d * (22 - sway), -20); c.lineTo(d * (26 - sway), -2);
   }
   c.stroke();

   // Crisp White Karate Gi Tunic
   const torsoTop = hipY - 48;
   rr(c, -18, torsoTop, 36, 52, 8, '#f8fafc', '#94a3b8', 2);
   // V-collar lapel
   c.strokeStyle = '#cbd5e1'; c.lineWidth = 3;
   c.beginPath(); c.moveTo(-8, torsoTop); c.lineTo(d * 4, torsoTop + 20); c.lineTo(10, torsoTop); c.stroke();
   // Tied Martial Arts Belt (Obi)
   rr(c, -19, hipY - 8, 38, 10, 3, beltCol, '#0f172a', 1.4);
   c.strokeStyle = beltCol; c.lineWidth = 6;
   c.beginPath(); c.moveTo(d * 4, hipY); c.lineTo(d * 12, hipY + 18); c.stroke();

   // Arms (Guard pose, Mid Punch extension, or Ready Stance)
   c.strokeStyle = '#ffffff'; c.lineWidth = 11;
   c.beginPath();
   if (mv && mv.type === 'mid' && activeStrike) {
    c.moveTo(d * 8, torsoTop + 12); c.lineTo(d * 72, torsoTop + 14);
   } else if (f.guard) {
    const gy = f.guard === 'high' ? torsoTop + 6 : torsoTop + 34;
    c.moveTo(d * 8, torsoTop + 12); c.lineTo(d * 28, gy); c.lineTo(d * 24, gy - 16);
   } else {
    c.moveTo(d * 8, torsoTop + 12); c.lineTo(d * 28, torsoTop + 20); c.lineTo(d * 38, torsoTop + 8);
   }
   c.stroke();

   // Fist highlight
   const fx = mv && mv.type === 'mid' && activeStrike ? d * 74 : f.guard ? d * 24 : d * 40;
   const fy = mv && mv.type === 'mid' && activeStrike ? torsoTop + 14 : f.guard ? (f.guard === 'high' ? torsoTop - 10 : torsoTop + 20) : torsoTop + 6;
   c.beginPath(); c.arc(fx, fy, 7, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();

   // Head & Flowing Headband
   const headY = torsoTop - 16;
   c.beginPath(); c.arc(0, headY, 15, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 1.6; c.stroke();
   c.beginPath(); c.arc(0, headY - 3, 15, Math.PI, TAU); c.fillStyle = '#0f172a'; c.fill();
   rr(c, -15, headY - 8, 30, 5, 2, headbandCol);
   // Flowing headband tail
   c.strokeStyle = headbandCol; c.lineWidth = 3.5;
   c.beginPath(); c.moveTo(-d * 14, headY - 6); c.lineTo(-d * 30, headY - 2 + Math.sin(time * 9 + f.side) * 4); c.stroke();

   // Guard shield arc indicator
   if (f.guard) {
    c.strokeStyle = f.guardT <= 0.17 ? '#f5b841' : '#38bdf8';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(d * 24, f.guard === 'high' ? torsoTop + 4 : hipY + 8, 22, d > 0 ? -1.1 : Math.PI - 1.1, d > 0 ? 1.1 : Math.PI + 1.1);
    c.stroke();
   }
   // Stun stars after being parried
   if (f.stunT > 0) {
    for (let s = 0; s < 3; s++) {
     const a = time * 8 + s * 2.1;
     txt(c, '★', Math.cos(a) * 20, headY - 24 + Math.sin(a) * 5, 13, '#f5b841', 'center', 900);
    }
   }
   if (f.parryWinT > 0) {
    txt(c, 'COUNTER!', 0, headY - 30, 12, '#38bdf8', 'center', 900);
   }
   c.restore();
  }

  function draw() {
   // Traditional Warm Wooden Dojo Backdrop
   const wall = c.createLinearGradient(0, 0, 0, 340);
   wall.addColorStop(0, '#3b2416');
   wall.addColorStop(1, '#5c3a21');
   c.fillStyle = wall;
   c.fillRect(0, 0, 960, 540);

   // Shoji Paper Sliding Screens
   for (const sx of [56, 210, 622, 776]) {
    rr(c, sx, 84, 128, 228, 4, '#f5efe0', '#452816', 5);
    c.strokeStyle = '#784829'; c.lineWidth = 2;
    for (let gx = sx + 32; gx < sx + 128; gx += 32) { c.beginPath(); c.moveTo(gx, 84); c.lineTo(gx, 312); c.stroke(); }
    for (let gy = 122; gy < 312; gy += 38) { c.beginPath(); c.moveTo(sx, gy); c.lineTo(sx + 128, gy); c.stroke(); }
   }

   // Center Calligraphy Scroll ("空手道" — Way of Karate)
   rr(c, 424, 72, 112, 180, 4, '#faf3e0', '#1e293b', 4);
   rr(c, 416, 68, 128, 10, 3, '#78350f');
   rr(c, 416, 248, 128, 10, 3, '#78350f');
   txt(c, '空', 480, 112, 34, '#0f172a', 'center', 900);
   txt(c, '手', 480, 160, 34, '#0f172a', 'center', 900);
   txt(c, '道', 480, 208, 34, '#b91c1c', 'center', 900);

   // Tatami Straw Mat Arena Floor
   const tat = c.createLinearGradient(0, 314, 0, 480);
   tat.addColorStop(0, '#c8b47c');
   tat.addColorStop(0.5, '#d9c892');
   tat.addColorStop(1, '#a8945c');
   c.fillStyle = tat;
   c.fillRect(0, 314, 960, 162);
   // Tatami mat seams
   c.strokeStyle = 'rgba(69,40,22,0.28)'; c.lineWidth = 2;
   for (let x = 80; x < 960; x += 110) { c.beginPath(); c.moveTo(x, 314); c.lineTo(x - 30, 476); c.stroke(); }
   // Red/White Match Boundary Lines & Starting Marks
   rr(c, 118, 346, 724, 102, 4, null, '#b91c1c', 4);
   c.fillStyle = '#ef4444'; c.fillRect(326, 422, 28, 5);
   c.fillStyle = '#38bdf8'; c.fillRect(606, 422, 28, 5);

   // Referee & Both Martial Artists
   drawReferee();
   drawKarateka(fighters[0], '#dc2626', '#ef4444');
   drawKarateka(fighters[1], duo ? '#2563eb' : master.belt, '#38bdf8');

   // Ink-brush Impact Slash FX!
   if (slashFx) {
    c.save();
    c.globalAlpha = slashFx.t / 0.35;
    c.strokeStyle = slashFx.col; c.lineWidth = 8;
    c.beginPath(); c.moveTo(slashFx.x - 42, slashFx.y - 30); c.lineTo(slashFx.x + 42, slashFx.y + 30); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(slashFx.x - 38, slashFx.y + 26); c.lineTo(slashFx.x + 38, slashFx.y - 26); c.stroke();
    c.restore();
   }

   // === Dojo Broadcast Scoreboard ===
   const p1Str = sudden ? `STREAK ${streak}` : `${(pts[0] / 2).toFixed(1)} / 3.0`;
   const p2Str = sudden ? '1-HIT IPPON' : `${(pts[1] / 2).toFixed(1)} / 3.0`;
   drawBroadcastBug(c, 180, 10, 600, 48, 'AKA · RED (P1)', p1Str, duo ? 'AO · BLUE (P2)' : `${master.name} (${master.rank})`, p2Str, '#ef4444', 'DOJO CLASH');

   // Bottom Controls / Clickable Dojo Moves Bar (y: 476..540)
   c.fillStyle = '#0c1220';
   c.fillRect(0, 476, 960, 64);
   if (!duo) {
    hud.button(18, 486, 174, 44, 'HIGH KICK (W)', fighters[0].move?.type === 'high', '#ef4444');
    hud.button(204, 486, 174, 44, 'MID PUNCH (SPC)', fighters[0].move?.type === 'mid', '#f5b841');
    hud.button(390, 486, 174, 44, 'LOW SWEEP (S)', fighters[0].move?.type === 'low', '#22c55e');
    hud.button(576, 486, 174, 44, 'GUARD / PARRY (Q)', !!fighters[0].guard, '#38bdf8');
    txt(c, 'A / D: MOVE · TAP Q: PARRY', 856, 508, 11, '#cbd5e1', 'center', 700);
   } else {
    txt(c, 'P1: A/D Move · W Kick · SPACE Punch · S Sweep · Q Guard   |   P2: ←/→ Move · ↑ Kick · ENTER Punch · ↓ Sweep · RShift Guard', 480, 508, 12, '#e2e8f0', 'center', 800);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 210);
  }

  function key(k) {
   if (k === 'KeyW' || (!duo && k === 'ArrowUp')) startAttack(fighters[0], 'high');
   else if (k === 'Space' || k === 'KeyF') startAttack(fighters[0], 'mid');
   else if (k === 'KeyE' || (k === 'KeyS' && !g.down('KeyQ') && !g.down('ShiftLeft'))) startAttack(fighters[0], 'low');
   if (duo) {
    if (k === 'ArrowUp') startAttack(fighters[1], 'high');
    else if (k === 'Enter') startAttack(fighters[1], 'mid');
    else if (k === 'ArrowDown' && !g.down('ShiftRight')) startAttack(fighters[1], 'low');
   }
  }

  function pointer(type, x, y) {
   if (type === 'down') {
    if (y >= 476 && !duo) {
     if (x < 196) startAttack(fighters[0], 'high');
     else if (x < 382) startAttack(fighters[0], 'mid');
     else if (x < 568) startAttack(fighters[0], 'low');
     else if (x < 756) startGuard(fighters[0], false);
    } else if (!duo) {
     // Tap high/mid/low on dojo floor to strike!
     if (y < 290) startAttack(fighters[0], 'high');
     else if (y < 380) startAttack(fighters[0], 'mid');
     else startAttack(fighters[0], 'low');
    }
   } else if (type === 'up') {
    fighters[0].guard = null;
   }
  }

  function touch(type, x, y) { pointer(type, x, y); }

  return { update, draw, key, pointer, touch };
 }

 registerGame({
  id: 'karate',
  title: 'Dojo Clash',
  cat: 'Sports',
  counterpart: 'Karate Champ',
  create: createKarate,
  description: 'Authentic tatami dojo martial arts with High Kick, Mid Punch, Low Sweep, Perfect Parry, Referee flags, Waza-ari & Ippon!',
  guide: 'A D / ← →|Footwork,W / ↑|High Kick (Ippon),Space|Mid Punch,S / E|Low Sweep,Q / Shift|Guard & Parry',
  modes: ['Black Belt Tourney', 'Sudden Ippon'],
  modeDetails: [
   'First to 3.0 points across 4 escalating Dojo Masters up to Grandmaster Kuroda.',
   'Every clean strike is an instant IPPON! Survive an endless gauntlet of challengers.'
  ],
  couch: [
   'Local 2-player Karate Championship! First to 3.0 points wins. Parry strikes for instant counter-Ippons!',
   'A D + W / Space / S / Q|P1 Move · Kick · Punch · Sweep · Guard,← → + ↑ / Enter / ↓ / RShift|P2 Controls'
  ],
  splitControls: [['KeyW', 'Space', 'KeyS', 'KeyQ'], ['ArrowUp', 'Enter', 'ArrowDown', 'ShiftRight']],
  mastery: [
   'Tap Guard right before impact for a Perfect Parry that staggers your foe for a guaranteed Counter-Ippon!',
   'Win Bout 1 in Tourney or score 3 consecutive Ippons in Sudden Ippon.',
   'Win Bout 2 with a Perfect Parry or reach a 5-win Sudden Ippon streak.',
   'Defeat Grandmaster Kuroda to claim the Black Belt or score 8 straight Sudden Ippons.'
  ],
  playTips: 'High Kicks have the longest reach and award a full 1.0 Ippon; Mid Punches are fastest (0.5 Waza-ari); Low Sweeps shatter standing high guards. Hold S + Q to low-block sweeps!',
  aliases: 'karate champ dojo martial arts fighting ippon waza-ari kick punch parry sports 2p multiplayer',
  soundBank: 0,
  controller: ['Space', 'KeyW', 'KeyE', 'KeyQ'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#3b2416', '#5c3a21', '#784829');
   // Shoji screens & Kanji scroll
   rect(34, 62, 118, 174, '#f5efe0');
   rect(448, 62, 118, 174, '#f5efe0');
   rect(252, 54, 96, 152, '#faf3e0');
   txt(c, '空手', 300, 128, 36, '#0f172a', 'center', 900);
   // Tatami mat floor
   rect(0, 224, 600, 96, grad(0, 224, 0, 320, '#d9c892', '#a8945c'));
   line(40, 242, 560, 242, '#b91c1c', 5);
   // Left Red-Belt Fighter launching leaping High Kick!
   place(204, 214 + float * 5, 1.15, tilt * 0.04, () => {
    line(-16, 48, -6, 6, '#f8fafc', 16);
    line(6, 4, 82, -32, '#ffffff', 16);
    rect(-18, -38, 36, 46, '#f8fafc');
    rect(-20, 0, 40, 10, '#dc2626');
    dot(0, -54, 16, '#f5c29b');
    rect(-16, -62, 32, 6, '#ef4444');
   });
   // Right Blue-Belt Fighter guarding/countering
   place(416, 220 - float * 4, 1.12, -tilt * 0.04, () => {
    line(16, 48, 4, 6, '#f8fafc', 16);
    line(-8, 48, -16, 6, '#e2e8f0', 16);
    rect(-18, -38, 36, 46, '#f8fafc');
    rect(-20, 0, 40, 10, '#2563eb');
    line(-14, -22, -48, -26, '#ffffff', 13);
    dot(0, -54, 16, '#f5c29b');
    rect(-16, -62, 32, 6, '#38bdf8');
   });
   // Dramatic Ippon clash impact starburst!
   place(312, 178, 1, 0, () => {
    glow(0, 0, 48, '#f5b841dd');
    sparkle(0, 0, 28, '#ffffff');
    sparkle(14, -12, 12, '#ef4444');
   });
   txt(c, 'DOJO CLASH', 300, 30, 24, '#fef3c7', 'center', 900);
  }
 });

 // =========================================================================
 // 7. BMX — BMX Halfpipe (BMX Halfpipe / California Games)
 // =========================================================================
 function createBMX(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const bigAirMode = g.mode === 1;

  // Exact parametric U-shaped vert halfpipe
  const R = 160;
  const FLAT_L = 340, FLAT_R = 620, FLOOR_Y = 456, LIP_Y = FLOOR_Y - R; // LIP_Y = 296
  const L_Q = (Math.PI * 0.5) * R;
  const L_F = FLAT_R - FLAT_L;
  const S_TOTAL = 2 * L_Q + L_F;

  function samplePipe(s) {
   if (s <= L_Q) {
    const phi = clamp(s / R, 0, Math.PI * 0.5);
    return { x: FLAT_L - R * Math.cos(phi), y: LIP_Y + R * Math.sin(phi), ang: Math.PI * 0.5 - phi, zone: 'left' };
   } else if (s <= L_Q + L_F) {
    return { x: FLAT_L + (s - L_Q), y: FLOOR_Y, ang: 0, zone: 'flat' };
   } else {
    const phi = clamp((s - L_Q - L_F) / R, 0, Math.PI * 0.5);
    return { x: FLAT_R + R * Math.sin(phi), y: LIP_Y + R * Math.cos(phi), ang: -phi, zone: 'right' };
   }
  }

  function wrapAngle(a) {
   let r = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
   return r;
  }

  const TRICKS = [
   { id: 'spin', key: 'Z / 1', name: '360 BARSPIN', pts: 520, dur: 0.38, col: '#38bdf8' },
   { id: 'whip', key: 'X / 2', name: 'TAILWHIP',    pts: 580, dur: 0.42, col: '#22c55e' },
   { id: 'super', key: 'C / 3', name: 'SUPERMAN',   pts: 680, dur: 0.46, col: '#e879f9' },
   { id: 'nohand', key: 'SPACE / 4', name: 'NO-HANDER', pts: 480, dur: 0.36, col: '#f5b841' }
  ];

  let s = L_Q + L_F * 0.5;
  let vs = 320; // arc speed along pipe (+ right, - left)
  let inAir = false;
  let airSide = 1; // -1 left lip, +1 right lip
  let airX = 0, airY = 0, airVy = 0;
  let airPitch = 0;       // 0 = perfectly aligned for clean vert entry!
  let airPitchVel = 0;
  let flipAcc = 0;
  let flipsThisAir = 0;
  let activeTrick = null; // { id, name, pts, t, dur, col }
  let airTricks = [];
  let airBasePts = 0;
  let peakHeightFt = 0, bestAirFt = 0, bestSingleAirPts = 0;
  let comboMult = 1;
  let totalScore = 0;
  let runTimer = 60.0;
  let airsLeft = 5;
  let pumping = false;
  let crashT = 0;
  let wheelRot = 0;
  let time = 0, ended = false;
  let pointerPump = false;
  let banner = { text: bigAirMode ? 'BIG AIR BEST TRICK' : '60s VERT JAM', sub: 'Hold ↓ on the way DOWN to pump high! Pull tricks above the lip!', t: 1.8, max: 1.8, col: '#f5b841' };

  function triggerTrick(idx) {
   if (!inAir || crashT > 0 || ended) return;
   if (activeTrick) return; // Finish current trick first!
   const tr = TRICKS[idx];
   if (!tr) return;
   // Check if already did a spin this air -> upgrade 360 to 720!
   const repeatCount = airTricks.filter(n => n.startsWith(tr.name.slice(0, 4))).length;
   const label = tr.id === 'spin' && repeatCount > 0 ? '720 SUPER SPIN' : tr.name;
   const pts = repeatCount > 0 ? Math.round(tr.pts * 0.78) : tr.pts;
   activeTrick = { ...tr, name: label, pts, t: 0 };
   g.fx('tap');
   g.note?.(64 + idx * 4, 0.08, 'triangle', 0.16);
  }

  function finishRun() {
   if (ended) return;
   ended = true;
   if (totalScore >= 4000) g.medal(0);
   if (totalScore >= 10000) g.medal(1);
   if (totalScore >= 20000 || (bigAirMode && bestSingleAirPts >= 4500)) g.medal(2);
   g.over(
    totalScore >= 20000 ? 'VERT LEGEND!' : totalScore >= 10000 ? 'X-GAMES PODIUM!' : 'SESSION COMPLETE',
    `Best Air ${bestAirFt.toFixed(1)} ft · Best Trick ${bestSingleAirPts.toLocaleString()} pts`
   );
  }

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (ended) return;

   if (!bigAirMode) {
    runTimer -= dt;
    if (runTimer <= 0 && !inAir) {
     runTimer = 0;
     finishRun();
     return;
    }
   }

   if (crashT > 0) {
    crashT -= dt;
    if (crashT <= 0) {
     s = L_Q + L_F * 0.5;
     vs = 310;
     inAir = false;
     airPitch = 0;
     if (bigAirMode && airsLeft <= 0) finishRun();
    }
    return;
   }

   const leftHeld = g.down('ArrowLeft') || g.down('KeyA');
   const rightHeld = g.down('ArrowRight') || g.down('KeyD');
   const downHeld = g.down('ArrowDown') || g.down('KeyS') || pointerPump;

   if (!inAir) {
    const pt = samplePipe(s);
    // Gravity along curved ramp
    const gravA = 880 * Math.sin(pt.ang);
    vs += gravA * dt;

    // Gentle pedal assist on flat bottom so rider never gets stuck
    if (pt.zone === 'flat') {
     if (rightHeld) vs += 440 * dt;
     if (leftHeld) vs -= 440 * dt;
     if (Math.abs(vs) < 220) vs += (vs >= 0 ? 1 : -1) * 180 * dt;
    }

    // Authentic Vert Pumping! Hold Down while descending either transition wall!
    const goingDownLeft = pt.zone === 'left' && vs > 0;
    const goingDownRight = pt.zone === 'right' && vs < 0;
    const goingUpWall = (pt.zone === 'left' && vs < 0) || (pt.zone === 'right' && vs > 0);
    pumping = downHeld && (goingDownLeft || goingDownRight);
   if (pumping) {
    vs += Math.sign(vs) * 880 * dt;
    if (gameRoll() < 0.45) g.burst(pt.x, pt.y, gameRoll() < 0.55 ? '#e2e8f0' : '#fde68a', 2);
   } else if (downHeld && goingUpWall) {
    // Crouching on way up absorbs momentum slightly
    vs *= Math.pow(0.95, dt * 60);
   }

   // Mild rolling resistance & speed cap
   vs *= Math.pow(0.9965, dt * 60);
   vs = clamp(vs, -940, 940);
   s += vs * dt;
   wheelRot += vs * 0.045 * dt;

   // Launch above Coping Lip!
   if (s < 0 || s > S_TOTAL) {
    const launchSpd = Math.abs(vs);
    if (launchSpd > 260) {
     inAir = true;
     airSide = s < 0 ? -1 : 1;
     airX = airSide < 0 ? FLAT_L - R : FLAT_R + R;
     airY = LIP_Y - 2;
     airVy = -launchSpd * (bigAirMode ? 1.06 : 0.96);
     airPitch = 0;
     airPitchVel = 0;
     flipAcc = 0;
     flipsThisAir = 0;
     activeTrick = null;
     airTricks = [];
     airBasePts = 0;
     peakHeightFt = 0;
     g.fx('jump');
     g.burst(airX, LIP_Y, '#f5b841', 16);
     g.burst(airX, LIP_Y, '#e2e8f0', 8);
     g.ring?.(airX, LIP_Y, '#f5b841', 42);
    } else {
     s = clamp(s, 1, S_TOTAL - 1);
     vs *= -0.7;
    }
   }
  } else {
   // === Mid-Air Vert Flight & Trick System ===
   pumping = false;
   airVy += 680 * dt;
   airY += airVy * dt;
   const curHeightFt = Math.max(0, (LIP_Y - airY) / 14);
   if (curHeightFt > peakHeightFt) peakHeightFt = curHeightFt;
   if (peakHeightFt > bestAirFt) bestAirFt = peakHeightFt;
   if (gameRoll() < 0.35 && curHeightFt > 2) g.burst(airX, airY, activeTrick ? activeTrick.col : '#38bdf8', 1);

   // Pitch Rotation (Backflips / Frontflips!)
   const spinIn = Number(rightHeld) - Number(leftHeld);
   if (spinIn) {
    airPitchVel = lerp(airPitchVel, spinIn * 6.4, clamp(dt * 12, 0, 1));
   } else {
    // Subtle auto-damping when releasing keys so leveling wheels feels crisp
    airPitchVel *= Math.pow(0.84, dt * 60);
   }
   const dPitch = airPitchVel * dt;
   airPitch += dPitch;
   flipAcc += dPitch;
   if (Math.abs(flipAcc) >= TAU * 0.88) {
    const dir = flipAcc > 0 ? 1 : -1;
    flipAcc -= dir * TAU;
    flipsThisAir++;
    const isBack = (airSide > 0 && dir > 0) || (airSide < 0 && dir < 0);
    const fName = flipsThisAir >= 2 ? (flipsThisAir === 2 ? 'DOUBLE FLIP!' : 'TRIPLE FLIP!!') : (isBack ? 'BACKFLIP' : 'FRONTFLIP');
    const fPts = 620 * flipsThisAir;
    airTricks.push(fName);
    airBasePts += fPts;
    g.fx('score');
    g.note?.(68 + flipsThisAir * 5, 0.10, 'triangle', 0.16);
    g.popup(airX, airY - 34, `${fName} +${fPts}`, '#f5b841');
    g.burst(airX, airY, '#f5b841', 16);
    g.ring?.(airX, airY, '#f5b841', 44);
   }

   // Active Grab / Whip / Spin Trick Progress
   if (activeTrick) {
    activeTrick.t += dt;
    if (activeTrick.t >= activeTrick.dur) {
     airTricks.push(activeTrick.name);
     airBasePts += activeTrick.pts;
     g.fx('score');
     g.popup(airX, airY - 30, `${activeTrick.name} +${activeTrick.pts}`, activeTrick.col);
     g.burst(airX, airY, activeTrick.col, 16);
     g.ring?.(airX, airY, activeTrick.col, 40);
     activeTrick = null;
    }
   }

   // Re-enter Coping Lip!
   if (airY >= LIP_Y && airVy > 0) {
    inAir = false;
    const angleErr = Math.abs(wrapAngle(airPitch)) * (180 / Math.PI);
    const midTrickCrash = activeTrick !== null;
    if (bigAirMode) airsLeft--;

    if (!midTrickCrash && angleErr <= 32) {
     // STOMPED CLEAN LANDING!
     const heightBonus = Math.round(peakHeightFt * 28);
     const rawAirPts = airBasePts + (airTricks.length > 0 ? heightBonus : 0);
     if (airTricks.length > 0) {
      const banked = rawAirPts * comboMult;
      totalScore += banked;
      g.score(totalScore);
      bestSingleAirPts = Math.max(bestSingleAirPts, banked);
      if (airTricks.length >= 3) g.medal(1);
      if (totalScore >= 4000) g.medal(0);
      if (totalScore >= 10000) g.medal(1);
      if (totalScore >= 20000 || (bigAirMode && bestSingleAirPts >= 4500)) g.medal(2);
      banner = {
       text: `STOMPED! +${banked.toLocaleString()}`,
       sub: `${airTricks.join(' + ')} (×${comboMult})`,
       t: 1.5, max: 1.5, col: '#22c55e'
      };
      comboMult = Math.min(5, comboMult + 1);
      g.fx('clear');
      g.hitstop?.(airTricks.length >= 2 ? 0.075 : 0.045);
      g.flash?.('#22c55e', airTricks.length >= 2 ? 0.24 : 0.14);
      playFanfare(g, airTricks.length >= 3 ? 'victory' : 'sweet');
      g.burst(airX, LIP_Y, '#22c55e', 30);
      g.burst(airX, LIP_Y, '#e2e8f0', 12);
      g.ring?.(airX, LIP_Y, '#4ade80', 68);
     } else {
      g.fx('tap');
     }
      // Preserve & reward clean vert landing with smooth speed boost!
      const reSpd = clamp(Math.max(airVy * 1.04, 420), 420, 880);
      vs = airSide < 0 ? reSpd : -reSpd;
      s = airSide < 0 ? 4 : S_TOTAL - 4;
      if (bigAirMode && airsLeft <= 0) finishRun();
      else if (!bigAirMode && runTimer <= 0) finishRun();
     } else if (!midTrickCrash && angleErr <= 48) {
      // SKETCHY LANDING!
      const banked = Math.round(airBasePts * 0.5);
      if (banked > 0) {
       totalScore += banked;
       g.score(totalScore);
      }
      comboMult = 1;
      vs = (airSide < 0 ? 1 : -1) * clamp(airVy * 0.72, 260, 560);
      s = airSide < 0 ? 4 : S_TOTAL - 4;
      g.fx('hit');
      banner = { text: 'SKETCHY LANDING!', sub: banked > 0 ? `+${banked} pts · Multiplier Reset` : 'Level wheels with ramp!', t: 1.25, max: 1.25, col: '#f5b841' };
      if (bigAirMode && airsLeft <= 0) finishRun();
      else if (!bigAirMode && runTimer <= 0) finishRun();
     } else {
      // WIPEOUT!
      crashT = 0.85;
      comboMult = 1;
      g.fx('boom');
      g.shake(8);
      g.burst(airX, LIP_Y, '#ef4444', 28);
      banner = {
       text: 'WIPEOUT!!',
       sub: midTrickCrash ? 'Finish trick before touchdown!' : 'Level your wheels to match the vert wall!',
       t: 1.25, max: 1.25, col: '#ef4444'
      };
     }
    }
   }
  }

  function drawBMXRider(x, y, rot, facing, crouchAmt, trick) {
   c.save();
   c.translate(x, y);
   c.rotate(rot);
   c.scale(facing, 1);

   const spinScaleX = trick && trick.id === 'spin' ? Math.cos((trick.t / trick.dur) * TAU) : 1;
   const whipPhase = trick && trick.id === 'whip' ? Math.sin((trick.t / trick.dur) * Math.PI) : 0;
   const superPose = trick && trick.id === 'super' ? Math.sin((trick.t / trick.dur) * Math.PI) : 0;
   const noHand = trick && trick.id === 'nohand' ? Math.sin((trick.t / trick.dur) * Math.PI) : 0;

   c.save();
   c.scale(Math.abs(spinScaleX) < 0.18 ? 0.18 * Math.sign(spinScaleX || 1) : spinScaleX, 1);

   // Rear & Front BMX Wheels
   const rearX = -22 + whipPhase * 12;
   for (const wx of [rearX, 22]) {
    c.beginPath(); c.arc(wx, -13, 13, 0, TAU);
    c.strokeStyle = '#0f172a'; c.lineWidth = 4.5; c.stroke();
    c.beginPath(); c.arc(wx, -13, 9.5, 0, TAU);
    c.strokeStyle = '#38bdf8'; c.lineWidth = 1.6; c.stroke();
    for (let k = 0; k < 4; k++) {
     const a = wheelRot + k * (Math.PI / 4);
     c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1;
     c.beginPath(); c.moveTo(wx - Math.cos(a) * 9, -13 - Math.sin(a) * 9); c.lineTo(wx + Math.cos(a) * 9, -13 + Math.sin(a) * 9); c.stroke();
    }
   }

   // Tubular Neon BMX Frame + Handlebars
   c.strokeStyle = '#f5b841'; c.lineWidth = 3.8; c.lineCap = 'round'; c.lineJoin = 'round';
   c.beginPath();
   c.moveTo(rearX, -13); c.lineTo(-4, -14); c.lineTo(14, -30); c.lineTo(-8, -28); c.closePath();
   c.moveTo(22, -13); c.lineTo(13, -38); c.lineTo(9, -40);
   c.stroke();

   // Rider Body (animated Pumping crouch / Superman stretch / No-Hander!)
   const hipX = -8 - superPose * 26;
   const hipY = -30 + crouchAmt * 7 - superPose * 14;
   const shX = 4 - superPose * 12;
   const shY = -50 + crouchAmt * 10 - superPose * 4;

   // Legs
   c.strokeStyle = '#1e293b'; c.lineWidth = 6;
   c.beginPath();
   c.moveTo(hipX, hipY);
   if (superPose > 0.2) {
    c.lineTo(hipX - 24, hipY - 4);
   } else {
    c.lineTo(hipX + 8, -20); c.lineTo(-4, -14);
   }
   c.stroke();

   // Jersey Torso
   c.strokeStyle = '#ef4444'; c.lineWidth = 9;
   c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(shX, shY); c.stroke();

   // Arms
   c.strokeStyle = '#f5c29b'; c.lineWidth = 4.5;
   c.beginPath();
   if (noHand > 0.2) {
    c.moveTo(shX, shY); c.lineTo(shX - 22, shY - 12);
    c.moveTo(shX, shY); c.lineTo(shX + 20, shY - 14);
   } else {
    c.moveTo(shX, shY); c.lineTo(13, -38);
   }
   c.stroke();

   // BMX Helmet + Visor
   c.beginPath(); c.arc(shX + 4, shY - 11, 9, 0, TAU); c.fillStyle = '#38bdf8'; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 1.8; c.stroke();
   rr(c, shX + 5, shY - 14, 8, 5, 2, '#0f172a');

   c.restore();
   c.restore();
  }

  function draw() {
   // Golden Venice Beach / X-Games Sunset Sky
   const sky = c.createLinearGradient(0, 0, 0, 440);
   sky.addColorStop(0, '#1e1b4b');
   sky.addColorStop(0.4, '#7c2d12');
   sky.addColorStop(0.76, '#ea580c');
   sky.addColorStop(1, '#fbbf24');
   c.fillStyle = sky;
   c.fillRect(0, 0, 960, 540);

   // Glowing Sunset Disc + Palm Tree Silhouettes
   const sun = c.createRadialGradient(480, 220, 18, 480, 220, 150);
   sun.addColorStop(0, 'rgba(254,249,195,0.95)');
   sun.addColorStop(0.4, 'rgba(251,191,36,0.45)');
   sun.addColorStop(1, 'rgba(251,191,36,0)');
   c.fillStyle = sun;
   c.fillRect(320, 60, 320, 320);

   // Silhouetted palms along beach horizon
   c.fillStyle = '#1e1b4b';
   for (const px of [58, 126, 834, 902]) {
    c.fillRect(px - 4, 240, 8, 180);
    for (let f = -2; f <= 2; f++) {
     c.beginPath();
     c.ellipse(px + f * 18, 240 + Math.abs(f) * 6, 24, 6, f * 0.45, 0, TAU);
     c.fill();
    }
   }

   // Spectator bleachers behind halfpipe (erupt with wave & flashbulbs on big airs/combos!)
   drawCrowdStrip(c, 165, 320, 630, 82, time, 4, undefined, inAir ? 1.4 : (comboMult > 1 ? 0.65 : 0));

   // === Gleaming Wooden/Neon U-Shaped Vert Halfpipe ===
   // Left & Right Decks + Framing Structure
   rr(c, 108, LIP_Y, 72, FLOOR_Y - LIP_Y + 32, 4, '#1e293b', '#f5b841', 2);
   rr(c, 780, LIP_Y, 72, FLOOR_Y - LIP_Y + 32, 4, '#1e293b', '#f5b841', 2);
   // Solid Ramp Shell under the smooth curved surface
   const wood = c.createLinearGradient(0, LIP_Y, 0, FLOOR_Y + 26);
   wood.addColorStop(0, '#d97706');
   wood.addColorStop(0.55, '#b45309');
   wood.addColorStop(1, '#78350f');
   c.fillStyle = wood;
   c.beginPath();
   c.moveTo(FLAT_L - R, LIP_Y);
   for (let k = 0; k <= 40; k++) {
    const p = samplePipe((k / 40) * S_TOTAL);
    c.lineTo(p.x, p.y);
   }
   c.lineTo(FLAT_R + R, FLOOR_Y + 32);
   c.lineTo(FLAT_L - R, FLOOR_Y + 32);
   c.closePath();
   c.fill();

   // Crisp riding deck highlight + Steel Coping Lips!
   c.strokeStyle = '#fde68a'; c.lineWidth = 6;
   c.beginPath();
   for (let k = 0; k <= 48; k++) {
    const p = samplePipe((k / 48) * S_TOTAL);
    if (k === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y);
   }
   c.stroke();
   // Steel coping pipes
   for (const cx of [FLAT_L - R, FLAT_R + R]) {
    c.beginPath(); c.arc(cx, LIP_Y, 7, 0, TAU);
    c.fillStyle = '#e2e8f0'; c.fill();
    c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.stroke();
   }
   // Halfpipe sponsor decal on lower face
   txt(c, 'NEXUS VERT GAMES · CALIFORNIA HALFPIPE', 480, 474, 12, 'rgba(254,243,199,0.58)', 'center', 900);

   // === Draw Rider ===
   if (crashT <= 0) {
    if (!inAir) {
     const pt = samplePipe(s);
     drawBMXRider(pt.x, pt.y, pt.ang, vs >= 0 ? 1 : -1, pumping ? 1 : 0, null);
    } else {
     // Base landing orientation matches vert entry on that wall
     const baseRot = airSide < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
     // Visual Landing Alignment Ring when descending!
     if (airVy > 0) {
      const err = Math.abs(wrapAngle(airPitch)) * (180 / Math.PI);
      const col = activeTrick ? '#ef4444' : err <= 28 ? '#22c55e' : err <= 48 ? '#f5b841' : '#ef4444';
      c.save();
      c.strokeStyle = col; c.lineWidth = 3.5;
      c.beginPath(); c.arc(airX, airY - 20, 44, 0, TAU); c.stroke();
      txt(c, activeTrick ? 'FINISH TRICK!' : err <= 28 ? 'LEVEL ✓' : 'LEVEL WHEELS!', airX, airY - 72, 11, col, 'center', 900);
      c.restore();
     }
     drawBMXRider(airX, airY, baseRot + airPitch, airSide < 0 ? 1 : -1, 0, activeTrick);
    }
   } else {
    txt(c, '💥', airX, LIP_Y - 12, 34, '#ef4444', 'center', 900);
   }

   // === X-Games Broadcast HUD ===
   const clockStr = bigAirMode ? `AIR ${Math.max(1, 6 - airsLeft)} / 5` : `${Math.max(0, runTimer).toFixed(1)}s`;
   drawBroadcastBug(c, 16, 12, 386, 50, 'VERT SCORE', totalScore.toLocaleString(), `COMBO ×${comboMult}`, clockStr, '#f5b841', `${Math.round(peakHeightFt)} FT AIR`);

   // Live Pump & Speed Gauge (Top-Right)
   hud.panel(680, 12, 264, 50, 12);
   const spdPct = clamp(Math.abs(vs) / 900, 0, 1);
   txt(c, pumping ? 'PUMP BOOST!!' : 'PIPE SPEED', 694, 28, 11, pumping ? '#38bdf8' : '#94a3b8', 'left', 800);
   txt(c, `BEST ${bestAirFt.toFixed(1)} FT`, 930, 28, 11, '#f5b841', 'right', 800);
   hud.bar(694, 40, 236, 12, spdPct, pumping ? '#38bdf8' : '#22c55e');

   // Live Mid-Air Trick Chain Ticker!
   if (inAir && (airTricks.length > 0 || activeTrick)) {
    const chain = [...airTricks, ...(activeTrick ? [activeTrick.name + '...'] : [])].join(' + ');
    hud.pill(180, 74, 600, 32, `${chain}  ·  ${airBasePts} × ${comboMult}`, '#f5b841');
   }

   // Bottom Interactive Trick & Pump Pad Bar (y: 486..536)
   c.fillStyle = '#090e1c';
   c.fillRect(0, 486, 960, 54);
   hud.button(14, 492, 164, 40, '↓ PUMP DOWN', pumping, '#38bdf8');
   for (let i = 0; i < TRICKS.length; i++) {
    const tr = TRICKS[i];
    const kTag = tr.key.startsWith('SPACE') ? 'SPC' : tr.key.split(' ')[0];
    const nTag = tr.id === 'nohand' ? 'NO-HAND' : tr.name.split(' ')[0];
    hud.button(188 + i * 164, 492, 154, 40, `${kTag} · ${nTag}`, activeTrick?.id === tr.id, tr.col);
   }
   txt(c, '← → FLIP', 902, 512, 12, '#cbd5e1', 'center', 800);

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 175);
  }

  function key(k) {
   if (k === 'Digit1' || k === 'KeyZ') triggerTrick(0);
   else if (k === 'Digit2' || k === 'KeyX') triggerTrick(1);
   else if (k === 'Digit3' || k === 'KeyC') triggerTrick(2);
   else if (k === 'Digit4' || k === 'Space') triggerTrick(3);
  }

  function pointer(type, x, y) {
   if (type === 'up') { pointerPump = false; return; }
   if (type === 'down') {
    if (y >= 486) {
     if (x < 182) pointerPump = true;
     else if (x < 844) triggerTrick(Math.floor((x - 188) / 164));
    } else if (inAir) {
     // Clicking canvas in mid-air pulls a fresh trick!
     triggerTrick(Math.floor(gameRoll() * TRICKS.length));
    } else {
     pointerPump = true;
    }
   }
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'bmx',
  title: 'BMX Halfpipe',
  cat: 'Sports',
  counterpart: 'BMX Halfpipe / California Games',
  create: createBMX,
  description: 'Pump the curved U-shaped vert halfpipe for towering airs, chain Backflips, 360/720 Spins, Tailwhips & Supermans, and stomp clean landings!',
  guide: '↓ / S|Pump going down ramp,← →|Backflip / Frontflip in air,Z X C Space (1–4)|Barspin · Tailwhip · Superman · No-Hander',
  modes: ['60s Vert Jam', 'Big Air Best Trick'],
  modeDetails: [
   '60-second freestyle halfpipe competition — build a ×5 clean-landing multiplier for huge scores!',
   'Five massive boosted vert launches to set the highest single-air trick combo.'
  ],
  mastery: [
   'Hold Down ONLY while dropping down the ramp walls, release going up, and level your wheels green before re-entering the coping!',
   'Score 4,000+ points in a session.',
   'Score 10,000+ points or stomp a 3-trick combo in a single air.',
   'Score 20,000+ points (or land a 4,500+ pt single air in Big Air Best Trick).'
  ],
  playTips: 'Hold ↓ / S on the way down each transition to build speed, release as you rise past the coping lip, then chain tricks with Z, X, C, Space and Backflips with ← →. Watch the green LEVEL ring before touchdown!',
  aliases: 'bmx halfpipe california games vert ramp freestyle bike tricks backflip tailwhip x-games sports',
  soundBank: 0,
  controller: ['Space', 'KeyZ', 'KeyX', 'KeyC'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#1e1b4b', '#9a3412', '#f59e0b');
   glow(300, 146, 120, '#fef08add');
   dot(300, 146, 46, '#fef3c7');
   // U-shaped Wooden Halfpipe silhouette
   path([46, 168, 46, 320, 554, 320, 554, 168, 504, 168, 494, 224, 444, 268, 370, 282, 230, 282, 156, 268, 106, 224, 96, 168], grad(0, 168, 0, 320, '#d97706', '#78350f'));
   path([96, 168, 106, 224, 156, 268, 230, 282, 370, 282, 444, 268, 494, 224, 504, 168], '#fef08a', 6);
   dot(96, 168, 8, '#e2e8f0'); dot(504, 168, 8, '#e2e8f0');
   // Big Air Neon Trail Arc
   c.save();
   c.strokeStyle = '#38bdf8'; c.lineWidth = 6;
   c.beginPath(); c.moveTo(504, 168); c.quadraticCurveTo(468, 72, 344, 118 + float * 6); c.stroke();
   c.restore();
   // Inverted BMX Rider pulling Tailwhip/Backflip high above lip!
   place(336, 130 + float * 7, 1.32, -0.58 + tilt * 0.14, () => {
    glow(0, 0, 54, '#f5b84199');
    c.beginPath(); c.arc(-24, 12, 14, 0, Math.PI * 2); c.strokeStyle = '#0f172a'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(24, 12, 14, 0, Math.PI * 2); c.strokeStyle = '#0f172a'; c.lineWidth = 5; c.stroke();
    path([-24, 12, -2, 8, 16, -12, -8, -10], '#f5b841', 4);
    line(24, 12, 14, -20, '#38bdf8', 4);
    line(-10, -14, 6, -34, '#ef4444', 10);
    dot(10, -45, 10, '#38bdf8');
    sparkle(-34, -20, 12, '#fef08a');
   });
   txt(c, 'BMX HALFPIPE', 300, 34, 25, '#fef3c7', 'center', 900);
  }
 });

 // =========================================================================
 // 8. SWIM — Lane 4 Sprint (Olympic Swimming)
 // =========================================================================
 function createSwim(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const medley = g.mode === 1;
  const TOTAL_LAPS = medley ? 4 : 2; // 2×50m = 100m Free, 4×50m = 200m Medley
  const STROKES = medley ? ['BUTTERFLY', 'BACKSTROKE', 'BREASTSTROKE', 'FREESTYLE'] : ['FREESTYLE', 'FREESTYLE'];
  const WR_TIME = medley ? 114.0 : 46.8; // Authentic Olympic WR lines!
  const TOTAL_M = TOTAL_LAPS * 50;

  const SWIMMERS = [
   { lane: 0, name: 'DRESSEL', nat: 'USA', cap: '#ef4444', basePace: medley ? 1.72 : 2.08 },
   { lane: 1, name: 'CHALMERS', nat: 'AUS', cap: '#f5b841', basePace: medley ? 1.76 : 2.13 },
   { lane: 2, name: 'PAN', nat: 'CHN', cap: '#dc2626', basePace: medley ? 1.79 : 2.16 },
   { lane: 3, name: 'YOU (LN 4)', nat: 'NXS', cap: '#38bdf8', basePace: 0, isPlayer: true },
   { lane: 4, name: 'POPOVICI', nat: 'ROU', cap: '#22c55e', basePace: medley ? 1.75 : 2.14 },
   { lane: 5, name: 'MARCHAND', nat: 'FRA', cap: '#a855f7', basePace: medley ? 1.81 : 2.10 }
  ];

  // Swimmer runtime states (distM: 0..TOTAL_M, poolX: 0..50m along pool)
  const racers = SWIMMERS.map((s, i) => ({
   ...s, distM: 0, lap: 0, dir: 1, poolX: 0, spd: 0, phase: rand(0, TAU),
   turnBoost: 0, finished: false, finishTime: 0, breathT: 0
  }));
  const me = racers[3];

  let state = 'marks'; // 'marks' | 'readyBeep' | 'swim' | 'done'
  let marksTimer = rand(1.35, 2.15);
  let beepAge = 0;
  let raceClock = 0;
  let lastArm = 0;
  let cadence = 0; // 0..1.25 (green Efficiency Zone: 0.52..0.94!)
  let oxygen = 1.0;
  let flipPromptActive = false;
  let flipRing = 0;
  let turnedThisLap = false;
  let camPoolX = 0; // 0..50m camera focus
  let wakes = [];
  let totalScore = 0;
  let time = 0, ended = false;
  let banner = { text: 'TAKE YOUR MARKS...', sub: 'Wait for the START HORN, then press SPACE to dive!', t: 1.5, max: 1.5, col: '#f5b841' };

  function updatePoolCoord(r) {
   const lapIdx = Math.min(TOTAL_LAPS - 1, Math.floor(r.distM / 50));
   r.lap = lapIdx;
   const within = r.distM - lapIdx * 50;
   r.dir = lapIdx % 2 === 0 ? 1 : -1;
   r.poolX = r.dir > 0 ? within : 50 - within;
  }

  function diveStart() {
   if (state === 'marks') {
    // False start warning!
    marksTimer += 0.45;
    g.fx('hit');
    g.popup(180, 290, 'HOLD ON THE BLOCK!', '#ef4444');
    return;
   }
   if (state !== 'readyBeep') return;
   state = 'swim';
   const react = beepAge;
   const great = react <= 0.28;
   me.spd = great ? 3.55 : react <= 0.55 ? 2.9 : 2.25;
   me.turnBoost = great ? 1.1 : 0.6;
   cadence = 0.68;
   g.fx('clear');
   g.burst(160, 296, '#bae6fd', 26);
   g.popup(220, 260, great ? `LIGHTNING DIVE! (${react.toFixed(2)}s)` : `CLEAN START (${react.toFixed(2)}s)`, great ? '#f5b841' : '#38bdf8');
   if (great) { totalScore += 250; g.score(totalScore); }
  }

  function pullStroke(side) {
   if (state === 'readyBeep') { diveStart(); return; }
   if (state !== 'swim' || me.finished) return;
   const alt = side !== lastArm || lastArm === 0;
   lastArm = side;
   const gain = alt ? 0.195 : 0.05;
   cadence = Math.min(1.22, cadence + gain);
   if (cadence > 0.98) {
    // Over-stroking splash drag!
    oxygen = Math.max(0, oxygen - 0.045);
    g.fx('tap');
   } else {
    g.fx('tap');
   }
   wakes.push({ x: me.poolX, lane: me.lane, r: 4, a: 0.7 });
  }

  function doBreatheOrTurn() {
   if (state === 'marks' || state === 'readyBeep') { diveStart(); return; }
   if (state !== 'swim' || me.finished) return;

   // Check 50m Wall Flip-Turn Timing!
   const lapProgress = me.distM - me.lap * 50;
   const approachingWall = me.lap < TOTAL_LAPS - 1 && lapProgress >= 44.2 && !turnedThisLap;
   if (approachingWall) {
    turnedThisLap = true;
    const distToWall = 50 - lapProgress;
    const perfect = distToWall >= 0.4 && distToWall <= 2.9;
    me.distM = (me.lap + 1) * 50 + 0.4;
    updatePoolCoord(me);
    me.spd = perfect ? 3.65 : 2.55;
    me.turnBoost = perfect ? 1.25 : 0.55;
    oxygen = Math.min(1, oxygen + 0.35);
    g.fx(perfect ? 'clear' : 'tap');
    g.burst(poolToScreenX(me.poolX), 124 + me.lane * 56, perfect ? '#f5b841' : '#38bdf8', 24);
    g.popup(480, 220, perfect ? 'PERFECT FLIP-TURN! +TURBO' : 'WALL TURN!', perfect ? '#f5b841' : '#38bdf8');
    if (perfect) { totalScore += 300; g.score(totalScore); }
    return;
   }

   // Otherwise take a crisp Breath!
   if (me.breathT <= 0 && oxygen < 0.94) {
    me.breathT = 0.28;
    oxygen = 1.0;
    me.spd *= 0.90;
    g.fx('click');
    g.popup(poolToScreenX(me.poolX), 116 + me.lane * 56, 'BREATHE · O2 FULL', '#38bdf8');
   }
  }

  function poolToScreenX(pm) {
   // Map 0..50m into view window (camera smoothly follows swimmer with 26m visible window)
   return 90 + (pm - camPoolX) * 30;
  }

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (ended) return;

   if (state === 'marks') {
    marksTimer -= dt;
    if (marksTimer <= 0) {
     state = 'readyBeep';
     beepAge = 0;
     g.fx('clear');
     g.flash?.('#f5b841', 0.25);
     banner = { text: 'BEEP!! DIVE!', sub: 'Press SPACE now!', t: 0.75, max: 0.75, col: '#22c55e' };
     // AI swimmers launch after realistic 0.14–0.28s reaction
     for (const r of racers) if (!r.isPlayer) r.spd = 3.1 + rand(-0.2, 0.25);
    }
    return;
   }

   if (state === 'readyBeep') {
    beepAge += dt;
    raceClock += dt;
    // Rivals already dove in!
    for (const r of racers) {
     if (!r.isPlayer && beepAge > 0.16) {
      r.distM += r.spd * dt;
      updatePoolCoord(r);
     }
    }
    if (beepAge > 1.2) diveStart(); // Auto-dive if player forgot
    return;
   }

   raceClock += dt;

   // Player Swimming Physics
   const curStroke = STROKES[Math.min(me.lap, STROKES.length - 1)];
   cadence = Math.max(0, cadence - 0.50 * dt);
   if (me.turnBoost > 0) me.turnBoost = Math.max(0, me.turnBoost - dt);
   if (me.breathT > 0) me.breathT = Math.max(0, me.breathT - dt);

   // Oxygen management (Backstroke breathes freely!)
   if (curStroke === 'BACKSTROKE') {
    oxygen = Math.min(1, oxygen + 0.18 * dt);
   } else {
    const o2Drain = 0.082 + (cadence > 0.96 ? 0.08 : 0);
    oxygen = Math.max(0, oxygen - o2Drain * dt);
   }

   const inGreen = cadence >= 0.52 && cadence <= 0.95;
   const overDrag = cadence > 0.95;
   const strokeScale = curStroke === 'BREASTSTROKE' ? 0.86 : curStroke === 'BUTTERFLY' ? 0.96 : curStroke === 'BACKSTROKE' ? 0.92 : 1.05;
   let targetSpd = inGreen
    ? (2.06 + (cadence - 0.52) * 0.65) * strokeScale
    : overDrag
    ? 1.72 * strokeScale
    : (0.7 + cadence * 2.55) * strokeScale;
   if (oxygen <= 0.02) targetSpd *= 0.52;
   if (me.turnBoost > 0) targetSpd = Math.max(targetSpd, 2.85 + me.turnBoost * 0.65);

   me.spd = lerp(me.spd, targetSpd, clamp(dt * 3.8, 0, 1));
   me.distM += me.spd * dt;
   me.phase += (3.5 + me.spd * 4.2) * dt;

   // Automatic missed flip-turn if player hits wall without pressing Space
   const lapProg = me.distM - me.lap * 50;
   flipPromptActive = me.lap < TOTAL_LAPS - 1 && lapProg >= 44.0 && !turnedThisLap;
   flipRing = clamp((50 - lapProg) / 6.0, 0, 1);
   if (me.lap < TOTAL_LAPS - 1 && lapProg >= 50) {
    if (!turnedThisLap) {
     me.spd *= 0.68;
     oxygen = Math.min(1, oxygen + 0.25);
     g.popup(480, 220, 'SLOW WALL TURN', '#f97316');
     g.fx('hit');
    }
    turnedThisLap = false;
   } else if (lapProg < 40) {
    turnedThisLap = false;
   }
   updatePoolCoord(me);

   // Smooth camera tracking along 50m pool
   const idealCam = clamp(me.poolX - (me.dir > 0 ? 11 : 15), 0, 24);
   camPoolX = lerp(camPoolX, idealCam, clamp(dt * 5.2, 0, 1));

   // Rival Swimmers
   for (const r of racers) {
    if (r.isPlayer || r.finished) continue;
    const stMod = medley ? (r.lap === 2 ? 0.86 : r.lap === 1 ? 0.93 : r.lap === 0 ? 0.98 : 1.08) : 1;
    const surge = Math.sin(raceClock * 0.9 + r.lane * 1.7) * 0.14 + (r.distM > TOTAL_M - 15 ? 0.12 : 0);
    r.spd = lerp(r.spd, (r.basePace + surge) * stMod, clamp(dt * 2.5, 0, 1));
    r.distM += r.spd * dt;
    r.phase += (3.5 + r.spd * 4.0) * dt;
    updatePoolCoord(r);
    if (r.distM >= TOTAL_M) { r.finished = true; r.finishTime = raceClock; }
   }

   // Foam wakes
   if (gameRoll() < 0.45) {
    for (const r of racers) wakes.push({ x: r.poolX - r.dir * 0.9, lane: r.lane, r: 3, a: 0.55 });
   }
   for (let i = wakes.length - 1; i >= 0; i--) {
    wakes[i].r += 18 * dt;
    wakes[i].a -= 0.9 * dt;
    if (wakes[i].a <= 0) wakes.splice(i, 1);
   }

   // Live distance score
   const progScore = Math.round((me.distM / TOTAL_M) * 1200);
   if (progScore > totalScore) { totalScore = progScore; g.score(totalScore); }

   // Finish Touchpad!
   if (me.distM >= TOTAL_M) {
    me.finished = true;
    me.finishTime = raceClock;
    ended = true;
    let place = 1;
    for (const r of racers) if (!r.isPlayer && r.distM >= TOTAL_M) place++;
    const beatWR = raceClock <= WR_TIME;
    totalScore += Math.max(200, (7 - place) * 450) + (beatWR ? 1500 : 0);
    g.score(totalScore);
    if (place <= 3) g.medal(0);
    if (place === 1) g.medal(1);
    if (place === 1 && beatWR) g.medal(2);
    const ord = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'][place - 1];
    g.over(beatWR && place === 1 ? 'NEW WORLD RECORD!!' : place === 1 ? 'OLYMPIC GOLD · 1ST PLACE!' : `FINISHED ${ord}`, `Time ${fmtClock(raceClock)} (WR ${fmtClock(WR_TIME)})`);
   }
  }

  function drawSwimmer(r) {
   const sx = poolToScreenX(r.poolX);
   const sy = 124 + r.lane * 56;
   if (sx < -60 || sx > 1020) return;
   const stroke = STROKES[Math.min(r.lap, STROKES.length - 1)];

   c.save();
   c.translate(sx, sy);
   if (r.dir < 0) c.scale(-1, 1);

   // Glowing underwater kick foam trail
   c.fillStyle = 'rgba(224,242,254,0.45)';
   c.beginPath(); c.ellipse(-28, 0, 22, 9 + Math.sin(r.phase * 2) * 3, 0, 0, TAU); c.fill();

   // Kicking Legs
   const kick = Math.sin(r.phase * 2.2) * 7;
   c.strokeStyle = '#f5c29b'; c.lineWidth = 5; c.lineCap = 'round';
   c.beginPath();
   c.moveTo(-10, -4); c.lineTo(-28, -5 + kick);
   c.moveTo(-10, 4); c.lineTo(-28, 5 - kick);
   c.stroke();

   // Swimmer Torso & Racing Suit
   rr(c, -14, -8, 28, 16, 8, r.isPlayer ? '#0284c7' : '#1e293b', '#ffffff', 1.2);

   // Stroke-Authentic Animated Arms!
   c.strokeStyle = '#f5c29b'; c.lineWidth = 4.8;
   const a1 = Math.sin(r.phase), a2 = Math.cos(r.phase);
   c.beginPath();
   if (stroke === 'BUTTERFLY') {
    c.moveTo(6, -8); c.lineTo(6 + a1 * 22, -16 - Math.abs(a2) * 6);
    c.moveTo(6, 8); c.lineTo(6 + a1 * 22, 16 + Math.abs(a2) * 6);
   } else if (stroke === 'BREASTSTROKE') {
    const spread = 8 + Math.max(0, a1) * 14;
    c.moveTo(8, -6); c.lineTo(22 - a1 * 8, -spread);
    c.moveTo(8, 6); c.lineTo(22 - a1 * 8, spread);
   } else {
    // Freestyle / Backstroke alternating windmill arms!
    c.moveTo(6, -8); c.lineTo(6 + a1 * 22, -14);
    c.moveTo(6, 8); c.lineTo(6 - a1 * 22, 14);
   }
   c.stroke();

   // Swim Cap & Goggles (turns head to side when breathing!)
   const brTilt = r.breathT > 0 ? 5 : 0;
   c.beginPath(); c.arc(17, brTilt, 8.5, 0, TAU); c.fillStyle = r.cap; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 1.4; c.stroke();
   c.fillStyle = '#e0f2fe';
   c.fillRect(21, brTilt - 4, 4, 8);
   c.restore();

   if (r.isPlayer) {
    txt(c, 'LANE 4', sx, sy - 22, 10, '#fef08a', 'center', 900);
   }
  }

  function draw() {
   // Sunlit Olympic Aquatic Center Deck
   c.fillStyle = '#0f172a';
   c.fillRect(0, 0, 960, 540);
   c.fillStyle = '#cbd5e1';
   c.fillRect(0, 72, 960, 396);

   // Pool water rectangle (0m..50m mapped via camera)
   const wall0X = poolToScreenX(0);
   const wall50X = poolToScreenX(50);
   const poolL = Math.max(0, wall0X), poolR = Math.min(960, wall50X);
   const water = c.createLinearGradient(0, 96, 0, 446);
   water.addColorStop(0, '#0284c7');
   water.addColorStop(0.5, '#0ea5e9');
   water.addColorStop(1, '#0369a1');
   c.fillStyle = water;
   c.fillRect(poolL, 96, Math.max(0, poolR - poolL), 350);

   // Shimmering Water Caustics Grid
   c.save();
   c.beginPath(); c.rect(poolL, 96, Math.max(0, poolR - poolL), 350); c.clip();
   c.strokeStyle = 'rgba(186,230,253,0.16)'; c.lineWidth = 2;
   for (let m = 0; m <= 50; m += 2) {
    const cx = poolToScreenX(m) + Math.sin(time * 2.4 + m) * 5;
    c.beginPath(); c.moveTo(cx, 96); c.lineTo(cx - 12, 446); c.stroke();
   }

   // Highlight Lane 4 Championship Lane
   c.fillStyle = 'rgba(254,240,138,0.10)';
   c.fillRect(poolL, 96 + 3 * 56, Math.max(0, poolR - poolL), 56);

   // Dark T-Shaped Floor Lane Guides & 25m / 5m Markers
   for (let l = 0; l < 6; l++) {
    const cy = 124 + l * 56;
    c.strokeStyle = 'rgba(15,23,42,0.45)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(wall0X + 35, cy); c.lineTo(wall50X - 35, cy); c.stroke();
    // End T-bars
    c.beginPath();
    c.moveTo(wall0X + 35, cy - 14); c.lineTo(wall0X + 35, cy + 14);
    c.moveTo(wall50X - 35, cy - 14); c.lineTo(wall50X - 35, cy + 14);
    c.stroke();
   }

   // Virtual World Record Yellow Broadcast Line!
   const wrDist = Math.min(TOTAL_M, (raceClock / WR_TIME) * TOTAL_M);
   const wrLap = Math.floor(wrDist / 50);
   const wrPoolX = wrLap % 2 === 0 ? wrDist - wrLap * 50 : 50 - (wrDist - wrLap * 50);
   const wrX = poolToScreenX(wrPoolX);
   if (wrX >= poolL && wrX <= poolR && state === 'swim') {
    c.strokeStyle = '#facc15'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(wrX, 96); c.lineTo(wrX, 446); c.stroke();
    rr(c, wrX - 16, 98, 32, 18, 4, '#facc15');
    txt(c, 'WR', wrX, 108, 10, '#0f172a', 'center', 900);
   }

   // Floating Water Foam Wakes
   for (const w of wakes) {
    const wx = poolToScreenX(w.x), wy = 124 + w.lane * 56;
    c.beginPath(); c.arc(wx, wy, w.r, 0, TAU);
    c.strokeStyle = `rgba(224,242,254,${clamp(w.a, 0, 1)})`; c.lineWidth = 1.6; c.stroke();
   }

   // Floating FINA Lane Divider Buoys (Red in final 5m near both walls!)
   for (let b = 1; b < 6; b++) {
    const by = 96 + b * 56;
    for (let m = 0.5; m < 50; m += 0.85) {
     const bx = poolToScreenX(m);
     if (bx < poolL - 6 || bx > poolR + 6) continue;
     const isWarn = m < 5 || m > 45;
     c.fillStyle = isWarn ? '#ef4444' : (Math.floor(m * 2) % 2 ? '#f8fafc' : (b === 3 || b === 4 ? '#facc15' : '#38bdf8'));
     c.fillRect(bx - 4, by - 3.5, 8, 7);
    }
   }

   // Electronic Yellow Touchpads & Starting Blocks at 0m and 50m Walls
   for (const [wx, isStart] of [[wall0X, true], [wall50X, false]]) {
    if (wx < -60 || wx > 1020) continue;
    c.fillStyle = '#facc15';
    c.fillRect(isStart ? wx - 8 : wx, 96, 8, 350);
    for (let l = 0; l < 6; l++) {
     const by = 104 + l * 56;
     if (isStart) {
      rr(c, wx - 42, by, 32, 40, 6, l === 3 ? '#38bdf8' : '#334155', '#f8fafc', 1.5);
      txt(c, String(l + 1), wx - 26, by + 20, 14, '#f8fafc', 'center', 900);
     }
    }
   }

   // Draw All 6 Swimmers
   for (const r of racers) drawSwimmer(r);

   // 50m Wall Flip-Turn Timing Ring!
   if (flipPromptActive) {
    const wallX = me.dir > 0 ? wall50X : wall0X;
    const ty = 124 + me.lane * 56;
    c.beginPath(); c.arc(wallX, ty, 18 + flipRing * 36, 0, TAU);
    c.strokeStyle = flipRing < 0.48 ? '#f5b841' : '#38bdf8'; c.lineWidth = 4; c.stroke();
    hud.pill(340, 108, 280, 32, 'WALL AHEAD · PRESS SPACE TO FLIP-TURN!', '#f5b841');
   }
   c.restore();

   // === Olympic Aquatic Broadcast HUD ===
   let place = 1;
   for (const r of racers) if (!r.isPlayer && r.distM > me.distM) place++;
   const curStroke = STROKES[Math.min(me.lap, STROKES.length - 1)];
   drawBroadcastBug(c, 16, 10, 496, 52, `${medley ? '200M MEDLEY' : '100M FREE'} · ${Math.min(TOTAL_M, Math.floor(me.distM))}m/${TOTAL_M}m`, fmtClock(raceClock), 'PLACE', `${['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'][place - 1]} / 6`, '#38bdf8', curStroke);
   drawBroadcastBug(c, 680, 10, 264, 52, 'WORLD RECORD', fmtClock(WR_TIME), 'SPEED', `${me.spd.toFixed(2)} m/s`, '#facc15');

   // Bottom Efficiency Cadence & Oxygen Bar (y: 468..540)
   c.fillStyle = '#081020';
   c.fillRect(0, 468, 960, 72);

   // Efficiency Cadence Meter
   txt(c, 'STROKE EFFICIENCY (ALTERNATE A / D)', 195, 484, 11, '#94a3b8', 'center', 800);
   rr(c, 24, 496, 340, 24, 12, '#0f172a', 'rgba(255,255,255,0.2)', 1.2);
   rr(c, 24 + (0.52 / 1.25) * 340, 498, (0.43 / 1.25) * 340, 20, 6, 'rgba(34,197,94,0.42)');
   rr(c, 24 + (0.98 / 1.25) * 340, 498, (0.27 / 1.25) * 340, 20, 6, 'rgba(239,68,68,0.45)');
   const cadCol = cadence > 0.96 ? '#ef4444' : cadence >= 0.52 ? '#22c55e' : '#38bdf8';
   rr(c, 26, 500, Math.max(8, clamp(cadence / 1.25, 0, 1) * 336), 16, 8, cadCol);

   // Oxygen Meter
   const o2Col = oxygen < 0.28 ? '#ef4444' : '#38bdf8';
   txt(c, curStroke === 'BACKSTROKE' ? 'OXYGEN (BACKSTROKE FREE)' : oxygen < 0.28 ? 'LOW O2! PRESS SPACE!' : 'OXYGEN (SPACE TO BREATHE)', 505, 484, 11, o2Col, 'center', 800);
   hud.bar(392, 498, 226, 20, oxygen, o2Col);

   // Clickable Swim Pads
   hud.button(640, 482, 92, 44, '◀ PULL', lastArm === -1, '#38bdf8');
   hud.button(740, 482, 92, 44, 'PULL ▶', lastArm === 1, '#38bdf8');
   hud.button(840, 482, 108, 44, flipPromptActive ? 'FLIP-TURN!' : 'BREATHE', flipPromptActive || oxygen < 0.3, flipPromptActive ? '#f5b841' : '#22c55e');

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 250);
  }

  function key(k) {
   if (k === 'KeyA' || k === 'ArrowLeft') pullStroke(-1);
   else if (k === 'KeyD' || k === 'ArrowRight') pullStroke(1);
   else if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW' || k === 'Enter') doBreatheOrTurn();
  }

  function pointer(type, x, y) {
   if (type !== 'down') return;
   if (state === 'marks' || state === 'readyBeep') { diveStart(); return; }
   if (y >= 468) {
    if (x >= 635 && x < 736) pullStroke(-1);
    else if (x >= 736 && x < 836) pullStroke(1);
    else if (x >= 836) doBreatheOrTurn();
   } else if (flipPromptActive) {
    doBreatheOrTurn();
   } else {
    pullStroke(x < 480 ? -1 : 1);
   }
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'swim',
  title: 'Lane 4 Sprint',
  cat: 'Sports',
  counterpart: 'Olympic Swimming',
  create: createSwim,
  description: 'Sunlit 6-lane Olympic pool showdown! Nail the reaction dive, pace alternating strokes in the green Efficiency Zone, breathe & hit 50m flip-turns.',
  guide: 'Space|Dive · Breathe · Flip-Turn,A D / ← →|Alternate arm strokes,Tap Pull / Breathe pads on touch',
  modes: ['100m Freestyle', '200m Medley'],
  modeDetails: [
   'Two blazing 50m lengths of pure Freestyle chasing Olympic Gold and the 46.80s World Record line.',
   'Four 50m lengths cycling Butterfly, Backstroke, Breaststroke and Freestyle against 5 elite rivals.'
  ],
  mastery: [
   'Hold a steady alternating rhythm inside the green Efficiency Zone and hit Space as you reach the 50m wall for a turbo flip-turn!',
   'Finish on the Olympic Podium (Top 3).',
   'Win 1st Place Olympic Gold.',
   'Win 1st Place AND beat the yellow World Record line.'
  ],
  playTips: 'Wait for the BEEP before diving, alternate A / D smoothly without entering the red splash zone, tap Space to breathe before O2 hits zero, and time Space in the gold ring at the wall for an explosive flip-turn!',
  aliases: 'swimming olympic pool lane 4 freestyle medley flip turn butterfly sports',
  soundBank: 0,
  controller: ['Space', 'ArrowUp'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#0369a1', '#0ea5e9', '#0284c7');
   // Sunlit caustic shimmer lines
   for (let i = 0; i < 14; i++) {
    line(i * 48 + tilt * 6, 0, i * 48 - 28 + tilt * 6, 320, 'rgba(186,230,253,0.22)', 4);
   }
   // Yellow Touchpad & Lane Floor Lines
   rect(562, 0, 38, 320, '#cbd5e1');
   rect(550, 0, 12, 320, '#facc15');
   for (const ly of [76, 160, 244]) line(30, ly, 515, ly, 'rgba(15,23,42,0.38)', 8);
   // Floating FINA Lane Buoys
   for (const by of [118, 202]) {
    for (let x = 14; x < 546; x += 18) {
     rect(x, by - 5, 13, 10, x > 455 ? '#ef4444' : (x % 36 === 0 ? '#facc15' : '#f8fafc'));
    }
   }
   // Yellow WR broadcast line
   line(432, 0, 432, 320, '#facc15', 5);
   // Lane 4 Champion Swimmer slicing forward with foam wake!
   place(340 + float * 8, 160, 1.38, 0, () => {
    ell(-52, 0, 46, 18, 'rgba(224,242,254,0.52)');
    line(-16, -6, -42, -10 + tilt * 6, '#f5c29b', 7);
    line(-16, 6, -42, 10 - tilt * 6, '#f5c29b', 7);
    ell(0, 0, 22, 12, '#0284c7');
    line(8, -10, 38, -22, '#f5c29b', 7);
    line(8, 10, -14, 22, '#f5c29b', 7);
    dot(26, 0, 12, '#38bdf8');
    sparkle(42, -16, 12, '#ffffff');
   });
   // Rival swimmers in upper/lower lanes
   for (const [rx, ry, cap] of [[286, 76, '#ef4444'], [304, 244, '#22c55e']]) {
    place(rx - float * 5, ry, 1.15, 0, () => {
     ell(-38, 0, 34, 13, 'rgba(224,242,254,0.38)');
     ell(0, 0, 19, 10, '#1e293b');
     dot(22, 0, 10, cap);
    });
   }
   txt(c, 'LANE 4 SPRINT', 300, 32, 24, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 9. CRICKET — Wicket Six (Stick Cricket)
 // =========================================================================
 function createCricket(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const superOver = g.mode === 1;

  const MAX_OVERS = superOver ? 1 : 5;
  const MAX_BALLS = MAX_OVERS * 6;
  const MAX_WICKETS = superOver ? 2 : 5;
  const TARGET = superOver ? 18 : 58;

  const BOWLERS = [
   { name: 'STARC (FAST)', style: 'PACE', spd: 1.05, spin: 0.0, col: '#f5b841' },
   { name: 'BUMRAH (YORKER)', style: 'YORKER', spd: 1.12, spin: 0.15, col: '#38bdf8' },
   { name: 'RASHID (SPIN)', style: 'LEG-SPIN', spd: 0.86, spin: 1.0, col: '#a855f7' },
   { name: 'ARCHER (BOUNCER)', style: 'BOUNCER', spd: 1.10, spin: -0.1, col: '#ef4444' },
   { name: 'CUMMINS (SWING)', style: 'SWING', spd: 1.06, spin: 0.45, col: '#22c55e' }
  ];

  let runs = 0, wickets = 0, ballsBowled = 0;
  let sixes = 0, fours = 0, totalScore = 0;
  let overHistory = [];
  let bowler = BOWLERS[0];

  // Delivery state machine: 'runup' | 'flight' | 'hitFlight' | 'result'
  let dState = 'runup';
  let stateT = 0.85;
  let bowlerProg = 0;

  // Pitch ball coordinates: z from 1.0 (bowler crease) -> 0.0 (batter crease)
  // x: -1 (leg-side / left) .. 0 (stumps) .. +1 (off-side / right)
  const del = {
   type: 'GOOD', // 'GOOD' | 'YORKER' | 'BOUNCER' | 'SPIN'
   pitchZ: 0.28, pitchX: 0, spinDir: 0,
   z: 1.0, x: 0, h: 0.55, vz: 1.25,
   bounced: false, swung: false,
   markerCol: '#f5b841'
  };

  // Hit ball trajectory after bat contact
  const hitBall = { x: 480, y: 410, z: 20, vx: 0, vy: 0, vz: 0, active: false, trail: [] };
  let batAnim = { side: 0, t: 0 }; // -1 leg, 0 loft, +1 off
  let stumpsBroken = 0;
  let banner = { text: superOver ? 'SUPER OVER CHASE!' : '5-OVER CHASE!', sub: `Chase ${TARGET} runs in ${MAX_OVERS} over${MAX_OVERS > 1 ? 's' : ''} · ← Pull · ↑/Space Loft · → Drive`, t: 1.7, max: 1.7, col: '#f5b841' };
  let time = 0, ended = false;

  // Perspective pitch projection (z: 1 far bowler -> 0 near batter)
  function pitchProj(x, z, h = 0) {
   const s = 1 / (0.38 + z * 0.92);
   const sy = 190 + (1 - z) * 238 - h * s * 42;
   const sx = 480 + x * 105 * s;
   return { x: sx, y: sy, s };
  }

  function prepareNextBall() {
   if (runs >= TARGET) {
    finishInnings(true);
    return;
   }
   if (ballsBowled >= MAX_BALLS || wickets >= MAX_WICKETS) {
    finishInnings(false);
    return;
   }
   const overNum = Math.floor(ballsBowled / 6);
   if (ballsBowled % 6 === 0) {
    overHistory = [];
    bowler = BOWLERS[overNum % BOWLERS.length];
    if (ballsBowled > 0) {
     banner = { text: `OVER ${overNum + 1} · ${bowler.name}`, sub: `Need ${TARGET - runs} runs from ${MAX_BALLS - ballsBowled} balls`, t: 1.2, max: 1.2, col: bowler.col };
    }
   }
   stumpsBroken = 0;
   hitBall.active = false;
   hitBall.trail = [];
   dState = 'runup';
   bowlerProg = 0;
   stateT = 0.72;

   // Choose realistic delivery type based on bowler style
   const r = gameRoll();
   if (bowler.style === 'LEG-SPIN' || (r < 0.24 && ballsBowled > 1)) {
    del.type = 'SPIN';
    del.pitchZ = rand(0.24, 0.34);
    del.spinDir = gameRoll() < 0.5 ? -1 : 1;
    del.pitchX = -del.spinDir * rand(0.22, 0.48);
    del.vz = 1.05 * bowler.spd;
    del.markerCol = '#a855f7';
   } else if (bowler.style === 'YORKER' || r < 0.46) {
    del.type = 'YORKER';
    del.pitchZ = rand(0.06, 0.13);
    del.pitchX = rand(-0.24, 0.24);
    del.spinDir = 0;
    del.vz = 1.38 * bowler.spd;
    del.markerCol = '#38bdf8';
   } else if (bowler.style === 'BOUNCER' || r < 0.70) {
    del.type = 'BOUNCER';
    del.pitchZ = rand(0.42, 0.52);
    del.pitchX = rand(-0.34, 0.22);
    del.spinDir = 0;
    del.vz = 1.32 * bowler.spd;
    del.markerCol = '#ef4444';
   } else {
    del.type = 'GOOD';
    del.pitchZ = rand(0.22, 0.34);
    del.pitchX = rand(-0.38, 0.42);
    del.spinDir = bowler.spin * (gameRoll() < 0.5 ? -0.45 : 0.45);
    del.vz = 1.22 * bowler.spd;
    del.markerCol = '#f5b841';
   }
   del.z = 1.0; del.x = 0.08; del.h = 0.75;
   del.bounced = false; del.swung = false;
  }

  function swingBat(dir) {
   // dir: -1 Leg Pull, 0 Lofted Straight Six, +1 Off Cover Drive
   if (ended || dState !== 'flight' || del.swung) return;
   del.swung = true;
   batAnim = { side: dir, t: 0.32 };

   // Sweet spot is right around z = 0.09 (slightly later for Yorker at z = 0.06)
   const sweetZ = del.type === 'YORKER' ? 0.065 : del.type === 'BOUNCER' ? 0.12 : 0.095;
   const err = del.z - sweetZ; // >0 early, <0 late
   const absErr = Math.abs(err);

   // Line match bonus: Leg Pull matches x <= 0.18, Off Drive matches x >= -0.18, Loft works anywhere!
   const lineMatch = dir === 0 || (dir < 0 && del.x <= 0.20) || (dir > 0 && del.x >= -0.20);
   const effectiveErr = absErr + (lineMatch ? 0 : 0.045);

   ballsBowled++;

   if (effectiveErr <= 0.042) {
    // MAXIMUM SIX!!
    const isLoft = dir === 0 || del.type === 'BOUNCER' || effectiveErr <= 0.028;
    const scored = isLoft ? 6 : 4;
    awardRuns(scored, dir, isLoft ? 'HUGE SIX!!' : 'CRACKING FOUR!', isLoft ? '#f5b841' : '#22c55e', true);
   } else if (effectiveErr <= 0.076) {
    // Piercing Boundary FOUR!
    awardRuns(4, dir, 'BOUNDARY FOUR!', '#22c55e', false);
   } else if (effectiveErr <= 0.125) {
    // Solid Gap Shot (2 or 3 runs)
    const scored = effectiveErr <= 0.098 ? 3 : 2;
    awardRuns(scored, dir, `${scored} RUNS!`, '#38bdf8', false);
   } else if (effectiveErr <= 0.175) {
    // Quick Single
    awardRuns(1, dir, 'QUICK SINGLE (1)', '#cbd5e1', false);
   } else if (effectiveErr <= 0.245) {
    // Miscued Top-Edge -> CAUGHT OUT!
    wickets++;
    overHistory.push('W');
    launchHitBall(dir * 110, -140, 290);
    g.fx('boom');
    g.shake(5);
    banner = { text: 'OUT! CAUGHT!!', sub: err > 0 ? 'Too Early · Top Edge Pop-Up!' : 'Too Late · Edged Behind!', t: 1.45, max: 1.45, col: '#ef4444' };
    dState = 'result';
    stateT = 1.45;
   } else {
    // Swung way too early/late — play and miss!
    g.fx('tap');
    g.popup(480, 340, err > 0 ? 'WAY TOO EARLY!' : 'TOO LATE!', '#94a3b8');
    // Let ball keep flying to see if it bowls the stumps!
    ballsBowled--;
    del.swung = true;
   }
  }

  function launchHitBall(vx, vy, vz) {
   const bp = pitchProj(del.x, Math.max(0, del.z), del.h);
   hitBall.x = bp.x; hitBall.y = bp.y; hitBall.z = 12;
   hitBall.vx = vx; hitBall.vy = vy; hitBall.vz = vz;
   hitBall.active = true; hitBall.trail = [{ x: bp.x, y: bp.y }];
  }

  function awardRuns(n, dir, call, col, huge) {
   runs += n;
   overHistory.push(String(n));
   if (n === 6) sixes++;
   if (n === 4) fours++;
   totalScore += n * 120 + (n === 6 ? 250 : n === 4 ? 100 : 0);
   g.score(totalScore);
   if (sixes >= 2) g.medal(0);

   const shotVx = dir === 0 ? rand(-75, 75) : dir * rand(210, 340);
   const shotVy = n === 6 ? -360 : n === 4 ? -320 : -220;
   const shotVz = n === 6 ? 380 : n === 4 ? 95 : 140;
   launchHitBall(shotVx, shotVy, shotVz);

   g.fx(n >= 6 ? 'clear' : n >= 4 ? 'score' : 'hit');
   g.shake(n === 6 ? 7 : n === 4 ? 4 : 2);
   g.burst(480 + dir * 24, 398, col, n === 6 ? 34 : 18);
   if (huge) g.flash?.('#f5b841', 0.22);

   banner = { text: call, sub: `${runs}/${wickets} · Need ${Math.max(0, TARGET - runs)} to win`, t: 1.3, max: 1.3, col };
   dState = 'hitFlight';
   stateT = 1.25;
  }

  function finishInnings(won) {
   if (ended) return;
   ended = true;
   if (won) {
    const wktsLeft = MAX_WICKETS - wickets;
    const ballsLeft = MAX_BALLS - ballsBowled;
    totalScore += 1200 + wktsLeft * 250 + ballsLeft * 65;
    g.score(totalScore);
    g.medal(1);
    if ((!superOver && wktsLeft >= 3) || (superOver && runs >= 24)) g.medal(2);
    g.fx('clear');
    g.over(superOver ? 'SUPER OVER CHAMPIONS!' : 'CHASE COMPLETE · VICTORY!', `${runs}/${wickets} in ${Math.floor(ballsBowled / 6)}.${ballsBowled % 6} overs · ${sixes} Sixes!`);
   } else {
    g.over('INNINGS OVER', `Finished ${runs}/${wickets} (Target ${TARGET}) · ${sixes} Sixes, ${fours} Fours`);
   }
  }

  prepareNextBall();

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (batAnim.t > 0) batAnim.t = Math.max(0, batAnim.t - dt);
   if (ended) return;

   if (dState === 'runup') {
    stateT -= dt;
    bowlerProg = clamp(1 - stateT / 0.72, 0, 1);
    if (stateT <= 0) {
     dState = 'flight';
     g.fx('tap');
    }
    return;
   }

   if (dState === 'flight') {
    del.z -= del.vz * dt;
    // Trajectory before & after pitch bounce!
    if (del.z > del.pitchZ) {
     const frac = (1.0 - del.z) / Math.max(0.05, 1.0 - del.pitchZ);
     del.x = lerp(0.08, del.pitchX, frac);
     del.h = 0.75 * (1 - frac * frac);
    } else {
     if (!del.bounced) {
      del.bounced = true;
      g.fx('click');
     }
     const after = (del.pitchZ - del.z) / Math.max(0.05, del.pitchZ);
     del.x = del.pitchX + del.spinDir * after * 0.42;
     const peakH = del.type === 'BOUNCER' ? 0.88 : del.type === 'YORKER' ? 0.14 : 0.46;
     del.h = Math.sin(clamp(after, 0, 1.2) * Math.PI * 0.65) * peakH;
    }

    // Reached Stumps without contact!
    if (del.z <= -0.04) {
     ballsBowled++;
     const onStumps = Math.abs(del.x) <= 0.30 && del.h <= 0.68;
     if (onStumps) {
      wickets++;
      overHistory.push('W');
      stumpsBroken = 1.0;
      g.fx('boom');
      g.shake(8);
      g.burst(480, 424, '#f5b841', 24);
      banner = { text: 'BOWLED!! TIMBER!', sub: `Clean bowled by ${bowler.name}!`, t: 1.5, max: 1.5, col: '#ef4444' };
     } else {
      overHistory.push('•');
      g.fx('tap');
      banner = { text: 'DOT BALL', sub: 'Missed outside stump!', t: 0.95, max: 0.95, col: '#94a3b8' };
     }
     dState = 'result';
     stateT = onStumps ? 1.5 : 0.95;
    }
    return;
   }

   if (dState === 'hitFlight' || dState === 'result') {
    if (hitBall.active) {
     hitBall.vz -= 520 * dt;
     hitBall.x += hitBall.vx * dt;
     hitBall.y += hitBall.vy * dt;
     hitBall.z += hitBall.vz * dt;
     if (hitBall.z < 0) { hitBall.z = 0; hitBall.vz *= -0.45; hitBall.vx *= 0.82; hitBall.vy *= 0.82; }
     hitBall.trail.push({ x: hitBall.x, y: hitBall.y - hitBall.z * 0.65 });
     if (hitBall.trail.length > 22) hitBall.trail.shift();
    }
    stateT -= dt;
    if (stateT <= 0) prepareNextBall();
   }
  }

  function draw() {
   // Bright Twilight Cricket Stadium Sky
   const sky = c.createLinearGradient(0, 0, 0, 210);
   sky.addColorStop(0, '#07142e');
   sky.addColorStop(0.55, '#133163');
   sky.addColorStop(1, '#38bdf8');
   c.fillStyle = sky;
   c.fillRect(0, 0, 960, 540);

   // Stadium Floodlight Towers
   for (const tx of [125, 835]) {
    c.strokeStyle = '#94a3b8'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(tx, 155); c.lineTo(tx, 48); c.stroke();
    rr(c, tx - 30, 34, 60, 22, 4, '#f8fafc', '#cbd5e1', 2);
    const fl = c.createRadialGradient(tx, 46, 8, tx, 46, 175);
    fl.addColorStop(0, 'rgba(254,249,195,0.34)'); fl.addColorStop(1, 'rgba(254,249,195,0)');
    c.fillStyle = fl; c.fillRect(tx - 175, 0, 350, 220);
   }

   // Two-Tier Curved Stadium Stands + White Sight-Screen behind Bowler
   drawCrowdStrip(c, 0, 118, 960, 80, time, 4);
   rr(c, 424, 128, 112, 66, 4, '#f8fafc', '#94a3b8', 2); // Official White Sight Screen!

   // Lush Emerald Oval Outfield + White Boundary Rope
   const grass = c.createLinearGradient(0, 196, 0, 540);
   grass.addColorStop(0, '#166534');
   grass.addColorStop(0.5, '#16a34a');
   grass.addColorStop(1, '#14532d');
   c.fillStyle = grass;
   c.fillRect(0, 196, 960, 344);
   // Mowed stadium stripes
   c.fillStyle = 'rgba(255,255,255,0.05)';
   for (let y = 204; y < 540; y += 34) c.fillRect(0, y, 960, 17);
   // White Boundary Rope Arc
   c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3.5;
   c.beginPath(); c.ellipse(480, 350, 470, 152, 0, Math.PI, TAU); c.stroke();

   // Fielders positioned on the outfield
   for (const [fx, fy] of [[210, 245], [320, 218], [640, 218], [750, 245], [160, 322], [800, 322]]) {
    c.fillStyle = '#0f172a'; c.beginPath(); c.ellipse(fx, fy + 10, 8, 3, 0, 0, TAU); c.fill();
    rr(c, fx - 5, fy - 6, 10, 15, 3, '#f8fafc', '#1e293b', 1);
    c.beginPath(); c.arc(fx, fy - 11, 5, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();
   }

   // 22-Yard Golden-Clay Cricket Pitch in Perspective!
   const pGrad = c.createLinearGradient(0, 198, 0, 466);
   pGrad.addColorStop(0, '#d6b67c');
   pGrad.addColorStop(1, '#e8cfa0');
   c.fillStyle = pGrad;
   c.beginPath();
   c.moveTo(446, 200); c.lineTo(514, 200);
   c.lineTo(638, 466); c.lineTo(322, 466);
   c.closePath(); c.fill();
   c.strokeStyle = 'rgba(120,53,15,0.35)'; c.lineWidth = 2; c.stroke();

   // Popping Crease White Lines (Far & Near)
   c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
   c.beginPath(); c.moveTo(436, 214); c.lineTo(524, 214); c.moveTo(334, 412); c.lineTo(626, 412); c.stroke();

   // Far Wicket Stumps
   for (const sx of [474, 480, 486]) {
    c.strokeStyle = '#fef3c7'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(sx, 208); c.lineTo(sx, 190); c.stroke();
   }

   // Animated Bowler Running Up!
   const bY = 178 + bowlerProg * 36;
   const bStride = Math.sin(bowlerProg * 14) * 6;
   c.save();
   c.translate(492, bY);
   c.strokeStyle = '#f8fafc'; c.lineWidth = 4;
   c.beginPath(); c.moveTo(0, 0); c.lineTo(-5, 14 + bStride); c.moveTo(0, 0); c.lineTo(5, 14 - bStride); c.stroke();
   rr(c, -6, -15, 12, 16, 3, bowler.col, '#0f172a', 1);
   c.beginPath(); c.arc(0, -20, 5.5, 0, TAU); c.fillStyle = '#f5c29b'; c.fill();
   c.restore();

   // Pitch Bounce Target Marker (shows Yorker / Bouncer / Good Length / Spin!)
   if (dState === 'flight' || (dState === 'runup' && bowlerProg > 0.45)) {
    const mp = pitchProj(del.pitchX, del.pitchZ, 0);
    c.save();
    c.beginPath(); c.ellipse(mp.x, mp.y, 18 * mp.s * 0.65, 8 * mp.s * 0.65, 0, 0, TAU);
    c.fillStyle = del.markerCol + '44'; c.fill();
    c.strokeStyle = del.markerCol; c.lineWidth = 2.2; c.stroke();
    txt(c, del.type, mp.x, mp.y - 14, 11, del.markerCol, 'center', 900);
    c.restore();

    // Sweet-Spot Batting Timing Band around Crease
    const sw = pitchProj(del.x, 0.095, 0);
    c.strokeStyle = Math.abs(del.z - 0.095) < 0.055 ? '#22c55e' : 'rgba(255,255,255,0.28)';
    c.lineWidth = Math.abs(del.z - 0.095) < 0.055 ? 3.5 : 1.5;
    c.beginPath(); c.moveTo(352, sw.y); c.lineTo(608, sw.y); c.stroke();
   }

   // Incoming Crimson Cricket Ball + Ground Shadow
   if (dState === 'flight') {
    const sh = pitchProj(del.x, clamp(del.z, 0, 1), 0);
    const bp = pitchProj(del.x, clamp(del.z, 0, 1), del.h);
    const r = clamp(4.8 * bp.s, 3.5, 13);
    c.beginPath(); c.ellipse(sh.x, sh.y, r, r * 0.45, 0, 0, TAU);
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fill();
    c.beginPath(); c.arc(bp.x, bp.y, r, 0, TAU);
    c.fillStyle = '#dc2626'; c.fill();
    c.strokeStyle = '#fef08a'; c.lineWidth = 1.4; c.stroke();
   }

   // Hit Ball Soaring into the Stadium Stands!
   if (hitBall.active) {
    for (let i = 1; i < hitBall.trail.length; i++) {
     const a = hitBall.trail[i - 1], b = hitBall.trail[i];
     c.strokeStyle = `rgba(245,184,65,${(i / hitBall.trail.length) * 0.85})`;
     c.lineWidth = 4 * (i / hitBall.trail.length);
     c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    const hy = hitBall.y - hitBall.z * 0.65;
    c.beginPath(); c.arc(hitBall.x, hy, clamp(8 - hitBall.z * 0.012, 3.5, 9), 0, TAU);
    c.fillStyle = '#ef4444'; c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
   }

   // Batter (Classic Semi-Translucent Silhouette Behind Crease with Willow Bat!)
   c.save();
   c.translate(454, 412);
   c.globalAlpha = 0.88;
   // Batting Pads & Trousers
   rr(c, -16, -24, 13, 30, 4, '#f8fafc', '#94a3b8', 1.4);
   rr(c, 3, -24, 13, 30, 4, '#f8fafc', '#94a3b8', 1.4);
   // Jersey Torso + Helmet
   rr(c, -16, -64, 32, 42, 8, '#0284c7', '#38bdf8', 1.8);
   c.beginPath(); c.arc(0, -76, 13, 0, TAU); c.fillStyle = '#0f172a'; c.fill();
   rr(c, -11, -77, 22, 6, 2, '#f5b841');
   // Articulated English Willow Cricket Bat!
   const swingP = batAnim.t > 0 ? Math.sin((batAnim.t / 0.32) * Math.PI) : 0;
   const batAng = batAnim.t > 0
    ? (batAnim.side < 0 ? -1.9 * swingP : batAnim.side > 0 ? 1.85 * swingP : -2.2 * swingP)
    : 0.42;
   c.save();
   c.translate(16, -42);
   c.rotate(batAng);
   rr(c, -4, 0, 8, 18, 2, '#1e293b');
   rr(c, -8, 16, 16, 48, 4, '#f3d092', '#92400e', 1.8);
   c.restore();
   c.restore();

   // Foreground 3-Stump Wooden Wickets & Bails (shatter dramatically if bowled!)
   for (let i = -1; i <= 1; i++) {
    const sx = 480 + i * 16;
    c.save();
    c.translate(sx, 456);
    if (stumpsBroken > 0) c.rotate(i * 0.72 + 0.35);
    rr(c, -3.5, -52, 7, 52, 2, '#fde68a', '#92400e', 1.2);
    c.restore();
   }
   if (stumpsBroken <= 0) {
    rr(c, 462, 401, 16, 4, 2, '#f59e0b');
    rr(c, 482, 401, 16, 4, 2, '#f59e0b');
   }

   // === Official TV Broadcast Cricket Scoreboard ===
   const oversStr = `${Math.floor(ballsBowled / 6)}.${ballsBowled % 6} / ${MAX_OVERS}.0`;
   const need = Math.max(0, TARGET - runs);
   const rem = Math.max(0, MAX_BALLS - ballsBowled);
   const crr = ballsBowled > 0 ? (runs / (ballsBowled / 6)).toFixed(2) : '0.00';
   const rrr = rem > 0 ? (need / (rem / 6)).toFixed(2) : '0.00';
   drawBroadcastBug(c, 16, 10, 412, 54, `OVERS ${oversStr}`, `${runs} / ${wickets}`, `TARGET ${TARGET}`, `NEED ${need} (${rem}b)`, '#f5b841', `CRR ${crr}`);
   drawBroadcastBug(c, 650, 10, 294, 54, `BOWLER · ${bowler.style}`, bowler.name, 'RRR', rrr, bowler.col);

   // 6 Ball-by-Ball Over Tracker Dots
   hud.panel(438, 10, 202, 54, 10);
   txt(c, 'THIS OVER', 539, 23, 10, '#94a3b8', 'center', 800);
   for (let i = 0; i < 6; i++) {
    const bx = 458 + i * 32;
    const val = overHistory[i];
    const bc = val === '6' ? '#f5b841' : val === '4' ? '#22c55e' : val === 'W' ? '#ef4444' : val ? '#38bdf8' : 'rgba(255,255,255,0.12)';
    c.beginPath(); c.arc(bx, 45, 11.5, 0, TAU); c.fillStyle = bc; c.fill();
    if (val) txt(c, val, bx, 46, 11, val === '•' || val === 'W' ? '#ffffff' : '#06121f', 'center', 900);
   }

   // Bottom Shot Selector Buttons (y: 472..534)
   c.fillStyle = 'rgba(7,12,24,0.92)';
   c.fillRect(0, 470, 960, 70);
   hud.button(36, 480, 268, 48, '◀ LEG-SIDE PULL (← / A)', batAnim.t > 0 && batAnim.side < 0, '#38bdf8');
   hud.button(346, 480, 268, 48, '▲ LOFTED SIX! (↑ / SPACE)', batAnim.t > 0 && batAnim.side === 0, '#f5b841');
   hud.button(656, 480, 268, 48, 'OFF-SIDE DRIVE (→ / D) ▶', batAnim.t > 0 && batAnim.side > 0, '#22c55e');

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 250);
  }

  function key(k) {
   if (k === 'ArrowLeft' || k === 'KeyA') swingBat(-1);
   else if (k === 'ArrowRight' || k === 'KeyD') swingBat(1);
   else if (k === 'ArrowUp' || k === 'KeyW' || k === 'Space' || k === 'Enter') swingBat(0);
  }

  function pointer(type, x, y) {
   if (type !== 'down') return;
   if (x < 330) swingBat(-1);
   else if (x > 630) swingBat(1);
   else swingBat(0);
  }

  return { update, draw, key, pointer };
 }

 registerGame({
  id: 'cricket',
  title: 'Wicket Six',
  cat: 'Sports',
  counterpart: 'Stick Cricket',
  create: createCricket,
  description: 'Behind-the-batter stadium cricket chase! Read Yorkers, Bouncers & Leg-Spin bounce markers to crush 4s and colossal 6s into the stands!',
  guide: '← / A|Leg-Side Pull,↑ / Space|Lofted Six,→ / D|Off-Side Cover Drive,Tap left / center / right to swing',
  modes: ['5-Over Chase', 'Super Over'],
  modeDetails: [
   'Chase a competitive target of 58 runs in 5 overs (30 balls) against 5 specialist international bowlers.',
   'High-pressure 1-over (6-ball) Super Over thriller chasing 18 runs with 2 wickets in hand!'
  ],
  mastery: [
   'Match your swing direction to the pitch marker side and swing right as the ball reaches the glowing crease line!',
   'Launch 2 Sixes in an innings.',
   'Win the chase in either 5-Over Chase or Super Over.',
   'Win the 5-Over Chase with 3+ wickets in hand (or smash 24+ runs in a Super Over).'
  ],
  playTips: 'Watch the color-coded pitch marker: Gold = Good Length, Cyan = fast Yorker (swing slightly later!), Red = high Bouncer (crush with Leg Pull or Loft!), Violet = Leg-Spin that turns across the pitch!',
  aliases: 'cricket stick cricket wicket six batting bowler runs overs super over stadium sports',
  soundBank: 0,
  controller: ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#07142e', '#133163', '#38bdf8');
   glow(106, 48, 90, '#fef9c3aa');
   glow(494, 48, 90, '#fef9c3aa');
   // Oval green outfield + golden clay 22-yard pitch
   rect(0, 152, 600, 168, grad(0, 152, 0, 320, '#166534', '#16a34a', '#14532d'));
   path([264, 152, 336, 152, 434, 320, 166, 320], grad(0, 152, 0, 320, '#d6b67c', '#e8cfa0'));
   line(180, 274, 420, 274, '#ffffff', 4);
   // 3 Golden Wooden Wicket Stumps + Flying Bails
   for (const sx of [282, 300, 318]) rect(sx - 4, 232, 8, 74, '#fde68a');
   rect(278, 226, 20, 6, '#f59e0b'); rect(302, 226, 20, 6, '#f59e0b');
   // English Willow Bat mid-loft swing!
   place(236, 232 + tilt * 5, 1.15, -0.78 + tilt * 0.08, () => {
    rect(-6, -34, 12, 26, '#1e293b');
    rect(-13, -8, 26, 86, '#f3d092');
    path([-13, -8, 13, -8, 13, 78, -13, 78], '#92400e', 3);
   });
   // Blazing Crimson Cricket Ball launching into the stands for SIX!!
   c.save();
   c.strokeStyle = '#f5b841'; c.lineWidth = 7;
   c.beginPath(); c.moveTo(260, 218); c.quadraticCurveTo(350, 96, 456, 102 + float * 6); c.stroke();
   c.restore();
   place(456, 102 + float * 6, 1, 0, () => {
    glow(0, 0, 44, '#f5b841dd');
    dot(0, 0, 20, '#dc2626');
    line(-16, -6, 16, 6, '#fef08a', 3);
    sparkle(-18, -18, 14, '#ffffff');
   });
   txt(c, 'SIX!', 456, 152, 24, '#f5b841', 'center', 900);
   txt(c, 'WICKET SIX', 300, 34, 24, '#f8fafc', 'center', 900);
  }
 });

 // =========================================================================
 // 10. WRESTLE — Ring Rumble (Pro Wrestling / Royal Rumble + Local 2P)
 // =========================================================================
 function createWrestle(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const singles = g.mode === 1;
  const duo = g.mode === 2;
  const isRumble = g.mode === 0;

  // 4-Corner Pro-Wrestling Ring Geometry
  const RL = 190, RR = 770, RT = 148, RB = 440;
  const CORNERS = [[RL + 8, RT + 8], [RR - 8, RT + 8], [RL + 8, RB - 8], [RR - 8, RB - 8]];

  const ROSTER = [
   { name: 'EL FUEGO', col: '#ef4444', trim: '#f5b841', mask: true,  spd: 235, pwr: 1.05 },
   { name: 'TITAN REX', col: '#38bdf8', trim: '#f8fafc', mask: false, spd: 205, pwr: 1.12 },
   { name: 'VIPER VANCE', col: '#22c55e', trim: '#0f172a', mask: false, spd: 245, pwr: 0.96 },
   { name: 'GOLD RUSH', col: '#f5b841', trim: '#1e293b', mask: true,  spd: 225, pwr: 1.02 },
   { name: 'CRUSHER KANE', col: '#b91c1c', trim: '#0f172a', mask: true, spd: 198, pwr: 1.16 },
   { name: 'APEX PRIME', col: '#a855f7', trim: '#f5b841', mask: false, spd: 238, pwr: 1.18 }
  ];

  // Elastic springy rope displacement on all 4 sides [top, bottom, left, right]
  const ropeFlex = [0, 0, 0, 0];
  const ropeVel = [0, 0, 0, 0];

  function makeWrestler(idx, id, x, y, humanSlot = -1) {
   const tpl = ROSTER[idx % ROSTER.length];
   return {
    id, idx, ...tpl, humanSlot,
    x, y, z: 0, vx: 0, vy: 0, vz: 0,
    facing: x < 480 ? 1 : -1,
    hp: 100, maxHp: 100,
    finisher: 0, // 0..100
    state: 'idle', // 'idle' | 'strike' | 'grapple' | 'grappled' | 'whip' | 'slamAir' | 'down' | 'turnbuckle' | 'elbowAir' | 'pinning' | 'pinned' | 'eliminated' | 'entering'
    stT: 0,
    combo: 0,
    partner: null,
    targetX: x, targetY: y,
    aiCool: rand(0.3, 0.7),
    anim: 0,
    hitDone: false,
    clingMashes: 0
   };
  }

  let wrestlers = [];
  let nextEntrantIdx = 2;
  let entrantTimer = 10.5;
  let eliminatedCount = 0;
  let totalScore = 0;
  let didElbow = false;
  let pinCount = 0, pinClock = 0, pinCoverer = null, pinVictim = null;
  let pyroT = 0;
  let hitstopT = 0;
  let time = 0, ended = false;
  let banner = { text: '', sub: '', t: 0, max: 1.6, col: '#f5b841' };

  // Initialize Match Roster
  const p1 = makeWrestler(0, 0, 355, 294, 0);
  wrestlers.push(p1);
  if (duo) {
   wrestlers.push(makeWrestler(1, 1, 605, 294, 1));
   banner = { text: '2P CHAMPIONSHIP!', sub: 'Wear down rival & press Strike over them for a 1-2-3 Pinfall!', t: 1.7, max: 1.7, col: '#38bdf8' };
  } else if (singles) {
   wrestlers.push(makeWrestler(5, 1, 605, 294, -1)); // Fight World Champion Apex Prime!
   banner = { text: 'TITLE MATCH: VS APEX PRIME', sub: 'Slam, Whip, Flying Elbow & Pin for the 1-2-3!', t: 1.7, max: 1.7, col: '#a855f7' };
  } else {
   wrestlers.push(makeWrestler(1, 1, 605, 294, -1));
   banner = { text: '6-WRESTLER ROYAL RUMBLE!', sub: 'Weaken foes & Whip/Toss them OVER THE TOP ROPE!', t: 1.8, max: 1.8, col: '#f5b841' };
  }

  function aliveWrestlers() { return wrestlers.filter(w => w.state !== 'eliminated'); }

  function nearestFoe(me, maxD = 999) {
   let best = null, bd = maxD;
   for (const w of wrestlers) {
    if (w === me || w.state === 'eliminated' || w.state === 'entering') continue;
    const d = dist(me.x, me.y, w.x, w.y);
    if (d < bd) { bd = d; best = w; }
   }
   return best;
  }

  function bounceRope(side, impulse) {
   ropeVel[side] += impulse;
   g.fx('tap');
  }

  function eliminateWrestler(w, by) {
   if (w.state === 'eliminated') return;
   w.state = 'eliminated';
   w.stT = 0.9;
   // Fly cleanly outside the nearest rope!
   const dL = w.x - RL, dR = RR - w.x, dT = w.y - RT, dB = RB - w.y;
   const m = Math.min(dL, dR, dT, dB);
   if (m === dL) { w.vx = -310; w.vy = -40; bounceRope(2, -420); }
   else if (m === dR) { w.vx = 310; w.vy = -40; bounceRope(3, 420); }
   else if (m === dT) { w.vx = 0; w.vy = -260; bounceRope(0, -420); }
   else { w.vx = 0; w.vy = 260; bounceRope(1, 420); }
   w.vz = 320; w.z = 12;

   g.fx('boom');
   g.shake(8);
   g.burst(w.x, w.y, w.col, 30);
   g.flash?.('#f5b841', 0.25);
   eliminatedCount++;

   if (w === p1) {
    ended = true;
    g.over('ELIMINATED!', `Tossed over the top rope! Eliminations: ${eliminatedCount - 1}`);
    return;
   }
   if (by === p1) {
    totalScore += 650;
    g.score(totalScore);
    g.medal(0);
    if (eliminatedCount >= 3) g.medal(1);
   }
   banner = { text: `${w.name} ELIMINATED!!`, sub: `${Math.max(0, 6 - eliminatedCount)} Superstars Remaining`, t: 1.5, max: 1.5, col: '#f5b841' };

   // Check Royal Rumble Win!
   const remainingInRing = aliveWrestlers();
   if (nextEntrantIdx >= 6 && remainingInRing.length === 1 && remainingInRing[0] === p1) {
    totalScore += 1800;
    g.score(totalScore);
    g.medal(1); g.medal(2);
    ended = true;
    g.over('ROYAL RUMBLE WINNER!!', `Last Superstar Standing · Score ${totalScore.toLocaleString()}`);
   }
  }

  function doStrikeOrPin(w) {
   if (ended || w.state === 'eliminated' || w.state === 'entering') return;
   // If currently locked in a Grapple -> execute THUNDEROUS BODY SLAM / SUPLEX!
   if (w.state === 'grapple' && w.partner) {
    executeBodySlam(w, w.partner);
    return;
   }
   // If perched on Turnbuckle -> launch FLYING ELBOW DROP!
   if (w.state === 'turnbuckle') {
    launchFlyingElbow(w);
    return;
   }
   if (w.state !== 'idle') return;

   const foe = nearestFoe(w, 96);
   // Check 1-2-3 PINFALL COVER over downed opponent in Singles / 2P!
   if (!isRumble && foe && foe.state === 'down' && dist(w.x, w.y, foe.x, foe.y) < 76) {
    w.state = 'pinning'; w.stT = 4.0;
    foe.state = 'pinned'; foe.stT = 4.0;
    w.x = foe.x; w.y = foe.y - 6;
    pinCoverer = w; pinVictim = foe; pinCount = 0; pinClock = 0.72;
    g.fx('click');
    banner = { text: 'PINFALL COVER!!', sub: 'Referee sliding in for the count...', t: 1.0, max: 1.0, col: '#38bdf8' };
    return;
   }
   // In Rumble, striking a low-HP foe right on the ropes can toss them out!
   if (isRumble && foe && foe.hp <= 28 && isNearRopes(foe) && dist(w.x, w.y, foe.x, foe.y) < 78) {
    eliminateWrestler(foe, w);
    return;
   }

   // Crisp 3-hit Strike Combo (Jab -> Chop -> Knockdown Lariat)
   w.combo = (w.combo + 1) % 3;
   w.state = 'strike';
   w.stT = 0.24;
   w.hitDone = false;
   if (foe) w.facing = foe.x >= w.x ? 1 : -1;
   g.fx('tap');
  }

  function doGrappleOrWhip(w, dirX, dirY) {
   if (ended || w.state === 'eliminated' || w.state === 'entering') return;
   if (w.state === 'grapple' && w.partner) {
    if (Math.abs(dirX) > 0.1 || Math.abs(dirY) > 0.1) {
     executeIrishWhip(w, w.partner, dirX, dirY);
    } else {
     executeBodySlam(w, w.partner);
    }
    return;
   }
   if (w.state !== 'idle') return;
   const foe = nearestFoe(w, 86);
   if (foe && (foe.state === 'idle' || foe.state === 'strike' || foe.state === 'whip')) {
    w.state = 'grapple'; w.stT = 1.35; w.partner = foe;
    foe.state = 'grappled'; foe.stT = 1.35; foe.partner = w;
    foe.x = w.x + w.facing * 38; foe.y = w.y;
    g.fx('click');
    if (w === p1) g.popup(w.x, w.y - 68, 'LOCK-UP! SPACE=SLAM · DIR+X=WHIP', '#f5b841');
   }
  }

  function executeBodySlam(w, foe) {
   w.state = 'idle'; w.partner = null;
   foe.state = 'slamAir'; foe.partner = null; foe.stT = 0.55;
   foe.vx = w.facing * 130; foe.vy = 0; foe.vz = 320; foe.z = 22;
   foe.hp = Math.max(0, foe.hp - Math.round(20 * w.pwr));
   w.finisher = Math.min(100, w.finisher + 26);
   hitstopT = 0.06;
   g.fx('hit'); g.shake(6);
   g.burst(foe.x, foe.y - 24, '#f5b841', 18);
   g.popup(foe.x, foe.y - 60, w.combo === 2 ? 'GERMAN SUPLEX!!' : 'BODY SLAM!!', '#f5b841');
   if (w === p1) { totalScore += 180; g.score(totalScore); }
  }

  function executeIrishWhip(w, foe, dx, dy) {
   const len = Math.hypot(dx, dy) || 1;
   w.state = 'idle'; w.partner = null;
   foe.state = 'whip'; foe.partner = null; foe.stT = 1.15;
   foe.vx = (dx / len) * 520; foe.vy = (dy / len) * 420;
   foe.hp = Math.max(0, foe.hp - 10);
   w.finisher = Math.min(100, w.finisher + 18);
   g.fx('shoot');
   g.popup(w.x, w.y - 58, 'IRISH WHIP!!', '#38bdf8');
   if (w === p1) { totalScore += 120; g.score(totalScore); }
  }

  function doTurnbuckleOrFinisher(w) {
   if (ended || w.state === 'eliminated' || w.state === 'entering') return;
   // 1. If already on turnbuckle -> Flying Elbow Drop!
   if (w.state === 'turnbuckle') {
    launchFlyingElbow(w);
    return;
   }
   // 2. If Finisher bar is 100% & near a rival -> SIGNATURE FINISHER!!
   const foe = nearestFoe(w, 125);
   if (w.finisher >= 100 && foe && foe.state !== 'eliminated' && (w.state === 'idle' || w.state === 'grapple')) {
    w.finisher = 0;
    w.state = 'idle'; w.partner = null;
    foe.partner = null;
    foe.hp = Math.max(0, foe.hp - 44);
    foe.state = 'down'; foe.stT = 2.6;
    foe.x = clamp(w.x + w.facing * 52, RL + 24, RR - 24);
    foe.y = w.y;
    hitstopT = 0.14;
    g.fx('clear'); g.fx('boom');
    g.shake(11);
    g.flash?.('#f5b841', 0.35);
    g.ring?.(foe.x, foe.y, '#f5b841', 74);
    g.burst(foe.x, foe.y, '#f5b841', 36);
    banner = { text: `${w.name} FINISHER!!`, sub: 'DEVASTATING POWERBOMB!!', t: 1.4, max: 1.4, col: '#f5b841' };
    if (w === p1) { totalScore += 450; g.score(totalScore); }
    if (isRumble && isNearRopes(foe) && foe.hp <= 22) eliminateWrestler(foe, w);
    return;
   }
   // 3. Climb Nearest Corner Turnbuckle if close!
   if (w.state === 'idle') {
    let bestC = null, cd = 135;
    for (const pt of CORNERS) {
     const d = dist(w.x, w.y, pt[0], pt[1]);
     if (d < cd) { cd = d; bestC = pt; }
    }
    if (bestC) {
     w.state = 'turnbuckle'; w.stT = 2.2;
     w.x = bestC[0]; w.y = bestC[1]; w.z = 44;
     w.vx = w.vy = 0;
     g.fx('jump');
     if (w === p1) g.popup(w.x, w.y - 68, 'PRESS C / SPACE FOR FLYING ELBOW!', '#f5b841');
    }
   }
  }

  function launchFlyingElbow(w) {
   const foe = nearestFoe(w, 650);
   w.state = 'elbowAir'; w.stT = 0.65;
   const tx = foe ? foe.x : 480, ty = foe ? foe.y : 294;
   w.vx = (tx - w.x) / 0.56;
   w.vy = (ty - w.y) / 0.56;
   w.vz = 260;
   w.facing = tx >= w.x ? 1 : -1;
   g.fx('shoot');
  }

  function isNearRopes(w) {
   return w.x < RL + 54 || w.x > RR - 54 || w.y < RT + 48 || w.y > RB - 48;
  }

  function update(dt) {
   time += dt;
   if (banner.t > 0) banner.t = Math.max(0, banner.t - dt);
   if (pyroT > 0) pyroT = Math.max(0, pyroT - dt);
   if (ended) return;

   // Springy elastic rope physics on all 4 sides
   for (let i = 0; i < 4; i++) {
    ropeVel[i] += (-120 * ropeFlex[i] - 11 * ropeVel[i]) * dt;
    ropeFlex[i] += ropeVel[i] * dt;
   }

   if (hitstopT > 0) { hitstopT -= dt; return; }

   // Royal Rumble Entrance Countdown!
   if (isRumble && nextEntrantIdx < 6) {
    if (aliveWrestlers().length < 4) {
     entrantTimer -= dt;
     if (entrantTimer <= 0) {
      const nw = makeWrestler(nextEntrantIdx, nextEntrantIdx, 480, 42, -1);
      nw.state = 'entering'; nw.stT = 1.25;
      wrestlers.push(nw);
      nextEntrantIdx++;
      entrantTimer = 10.5;
      pyroT = 1.2;
      g.fx('clear');
      g.burst(420, 62, '#f5b841', 20);
      g.burst(540, 62, '#ef4444', 20);
      banner = { text: `ENTRANT #${nextEntrantIdx}: ${nw.name}!`, sub: 'Sprinting down the entrance ramp!', t: 1.5, max: 1.5, col: nw.col };
     }
    }
   }

   // Pinfall 1-2-3 Referee Count!
   if (pinCoverer && pinVictim) {
    pinClock -= dt;
    if (pinClock <= 0) {
     pinCount++;
     pinClock = 0.85;
     g.fx('hit'); g.shake(4);
     g.popup(pinVictim.x, pinVictim.y - 72, `${pinCount}!!`, '#f5b841');
     if (pinCount === 2 && pinVictim.hp > 22) {
      // Dramatic Kick-Out at 2!!
      pinVictim.state = 'idle'; pinVictim.stT = 0;
      pinCoverer.state = 'idle'; pinCoverer.stT = 0;
      pinCoverer.x -= pinCoverer.facing * 42;
      pinCoverer = null; pinVictim = null;
      g.fx('jump');
      banner = { text: 'KICK OUT AT TWO!!', sub: 'Weaken them more before going for the pin!', t: 1.2, max: 1.2, col: '#38bdf8' };
     } else if (pinCount >= 3) {
      // 1-2-3 PINFALL VICTORY!!
      const winner = pinCoverer;
      ended = true;
      g.fx('clear');
      if (duo) {
       g.over(`${winner.name} WINS BY PINFALL!`, '1 — 2 — 3! New Ring Rumble Champion!');
      } else if (winner === p1) {
       totalScore += 1500 + Math.round(p1.hp * 12);
       g.score(totalScore);
       g.medal(1);
       if (p1.hp >= 50) g.medal(2);
       g.over('CHAMPION BY PINFALL!!', `1-2-3 over ${pinVictim.name} · ${Math.round(p1.hp)}% HP Left`);
      } else {
       g.over('PINNED 1-2-3!', `${winner.name} retained the Championship Belt`);
      }
      return;
     }
    }
   }

   // Update Every Wrestler
   for (const w of wrestlers) {
    w.anim += dt;
    if (w.state === 'eliminated') {
     w.vz -= 980 * dt;
     w.x += w.vx * dt; w.y += w.vy * dt; w.z = Math.max(0, w.z + w.vz * dt);
     w.vx *= 0.96; w.vy *= 0.96;
     continue;
    }
    if (w.state === 'entering') {
     w.y += 128 * dt;
     if (w.y >= RT + 48) { w.state = 'idle'; bounceRope(0, 180); }
     continue;
    }

    // State timers
    if (w.stT > 0) w.stT -= dt;

    if (w.state === 'idle') {
     let mx = 0, my = 0;
     if (w.humanSlot === 0) {
      mx = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
      my = Number(g.down('KeyS') || (!duo && g.down('ArrowDown'))) - Number(g.down('KeyW') || (!duo && g.down('ArrowUp')));
     } else if (w.humanSlot === 1) {
      mx = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
      my = Number(g.down('ArrowDown')) - Number(g.down('ArrowUp'));
     } else {
      // Aggressive Pro-Wrestling AI
      const foe = nearestFoe(w);
      w.aiCool -= dt;
      if (foe) {
       const dx = foe.x - w.x, dy = foe.y - w.y, d = Math.hypot(dx, dy) || 1;
       if (d > 58) { mx = dx / d; my = dy / d; }
       if (w.aiCool <= 0) {
        if (!isRumble && foe.state === 'down' && foe.hp <= 22 && d < 75) {
         doStrikeOrPin(w);
        } else if (w.finisher >= 100 && d < 105) {
         doTurnbuckleOrFinisher(w);
        } else if (d < 78) {
         if (gameRoll() < 0.34) doGrappleOrWhip(w, dx, dy);
         else doStrikeOrPin(w);
        }
        w.aiCool = rand(0.35, 0.78);
       }
      }
     }
     const len = Math.hypot(mx, my);
     if (len > 0.01) {
      w.vx = (mx / len) * w.spd;
      w.vy = (my / len) * w.spd * 0.82;
      if (Math.abs(mx) > 0.1) w.facing = mx > 0 ? 1 : -1;
     } else {
      w.vx *= 0.8; w.vy *= 0.8;
     }
     w.x += w.vx * dt; w.y += w.vy * dt;
    } else if (w.state === 'strike') {
     if (!w.hitDone && w.stT < 0.14) {
      w.hitDone = true;
      const foe = nearestFoe(w, 82);
      if (foe && foe.state !== 'down' && foe.state !== 'elbowAir') {
       const dmg = Math.round((w.combo === 2 ? 14 : 8) * w.pwr);
       foe.hp = Math.max(0, foe.hp - dmg);
       foe.x += w.facing * (w.combo === 2 ? 28 : 12);
       w.finisher = Math.min(100, w.finisher + (w.combo === 2 ? 18 : 10));
       g.fx('hit'); g.shake(w.combo === 2 ? 4.5 : 2);
       g.burst(foe.x, foe.y - 36, '#fef08a', w.combo === 2 ? 14 : 7);
       if (w === p1) { totalScore += w.combo === 2 ? 90 : 40; g.score(totalScore); }
       if (w.combo === 2 || foe.hp <= 0) {
        foe.state = 'down'; foe.stT = foe.hp <= 0 ? 2.4 : 1.1;
        if (isRumble && isNearRopes(foe) && foe.hp <= 26) eliminateWrestler(foe, w);
       }
      }
     }
     if (w.stT <= 0) w.state = 'idle';
    } else if (w.state === 'grapple') {
     if (w.humanSlot === -1 && w.stT < 0.95 && w.partner) {
      // AI finishes grapple with Slam or Whip toward ropes!
      if (isRumble && gameRoll() < 0.55) executeIrishWhip(w, w.partner, w.x < 480 ? -1 : 1, 0);
      else executeBodySlam(w, w.partner);
     }
     if (w.stT <= 0) {
      if (w.partner) { w.partner.state = 'idle'; w.partner.partner = null; }
      w.state = 'idle'; w.partner = null;
     }
    } else if (w.state === 'whip') {
     w.x += w.vx * dt; w.y += w.vy * dt;
     // Elastic rope rebound OR Over-The-Top-Rope Elimination!
     let hitSide = -1;
     if (w.x <= RL + 16) hitSide = 2;
     else if (w.x >= RR - 16) hitSide = 3;
     else if (w.y <= RT + 16) hitSide = 0;
     else if (w.y >= RB - 16) hitSide = 1;
     if (hitSide >= 0) {
      if (isRumble && w.hp <= 30) {
       eliminateWrestler(w, p1);
       continue;
      }
      // Springy rope rebound!
      if (hitSide === 2 || hitSide === 3) { w.vx = -w.vx * 0.85; bounceRope(hitSide, hitSide === 2 ? -320 : 320); }
      else { w.vy = -w.vy * 0.85; bounceRope(hitSide, hitSide === 0 ? -320 : 320); }
      g.popup(w.x, w.y - 54, 'ROPE REBOUND!', '#38bdf8');
      w.stT = Math.min(w.stT, 0.45);
     }
     if (w.stT <= 0) w.state = 'idle';
    } else if (w.state === 'slamAir') {
     w.vz -= 1180 * dt;
     w.x += w.vx * dt; w.y += w.vy * dt; w.z += w.vz * dt;
     if (w.z <= 0) {
      w.z = 0; w.state = 'down'; w.stT = 1.45;
      g.fx('boom'); g.shake(6);
      g.ring?.(w.x, w.y, '#ffffff', 42);
     }
    } else if (w.state === 'turnbuckle') {
     if (w.stT <= 0) launchFlyingElbow(w);
    } else if (w.state === 'elbowAir') {
     w.vz -= 960 * dt;
     w.x += w.vx * dt; w.y += w.vy * dt; w.z += w.vz * dt;
     if (w.z <= 0) {
      w.z = 0; w.state = 'idle';
      g.fx('boom'); g.shake(9);
      g.ring?.(w.x, w.y, '#f5b841', 64);
      g.burst(w.x, w.y, '#f5b841', 26);
      let hitAny = false;
      for (const foe of wrestlers) {
       if (foe !== w && foe.state !== 'eliminated' && dist(w.x, w.y, foe.x, foe.y) < 92) {
        foe.hp = Math.max(0, foe.hp - 26);
        foe.state = 'down'; foe.stT = 1.85;
        hitAny = true;
       }
      }
      if (hitAny && w === p1) {
       didElbow = true; g.medal(0);
       totalScore += 320; g.score(totalScore);
       w.finisher = Math.min(100, w.finisher + 35);
       g.popup(w.x, w.y - 62, 'FLYING ELBOW DROP!!', '#f5b841');
      }
     }
    } else if (w.state === 'down') {
     if (w.stT <= 0) {
      w.state = 'idle';
      if (w.hp <= 0) w.hp = 18; // Second wind if not pinned/eliminated!
     }
    }

    // Keep active wrestlers cleanly inside elastic ring ropes
    if (w.state !== 'turnbuckle' && w.state !== 'entering') {
     w.x = clamp(w.x, RL + 16, RR - 16);
     w.y = clamp(w.y, RT + 16, RB - 16);
    }
   }
  }

  function drawRingRope(x1, y1, x2, y2, flexX, flexY, col) {
   const mx = (x1 + x2) * 0.5 + flexX, my = (y1 + y2) * 0.5 + flexY;
   c.strokeStyle = col; c.lineWidth = 3.2;
   c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
  }

  function drawWrestler(w) {
   c.save();
   c.translate(w.x, w.y);
   // Canvas shadow
   const sh = clamp(1 - w.z / 160, 0.4, 1);
   c.beginPath(); c.ellipse(0, 4, 22 * sh, 8 * sh, 0, 0, TAU);
   c.fillStyle = 'rgba(0,0,0,0.42)'; c.fill();

   c.translate(0, -w.z);
   if (w.state === 'down' || w.state === 'pinned') {
    // Grounded flat on canvas
    c.rotate(w.facing * 1.48);
    c.translate(0, 14);
   } else if (w.state === 'slamAir') {
    c.rotate(w.anim * 8);
   } else if (w.state === 'elbowAir') {
    c.rotate(w.facing * 1.15);
   }

   const d = w.facing;
   const bob = w.state === 'idle' && Math.hypot(w.vx, w.vy) > 25 ? Math.sin(w.anim * 16) * 4 : 0;

   // Boots & Muscular Legs
   rr(c, -14, -14 + bob, 11, 16, 4, '#0f172a', w.trim, 1.4);
   rr(c, 3, -14 - bob, 11, 16, 4, '#0f172a', w.trim, 1.4);
   // Wrestling Trunks & Championship Waistband
   rr(c, -16, -28, 32, 16, 5, w.col, '#0f172a', 1.6);
   rr(c, -16, -29, 32, 5, 2, w.trim);
   // Broad Muscular Torso
   rr(c, -18, -54, 36, 28, 8, '#f5c29b', '#7c2d12', 1.5);
   // Singlet shoulder straps
   c.strokeStyle = w.col; c.lineWidth = 6;
   c.beginPath(); c.moveTo(-10, -28); c.lineTo(-10, -53); c.moveTo(10, -28); c.lineTo(10, -53); c.stroke();

   // Arms (Striking punch/lariat, Grapple lock, or Raised flexing!)
   c.strokeStyle = '#f5c29b'; c.lineWidth = 9; c.lineCap = 'round';
   c.beginPath();
   if (w.state === 'strike') {
    c.moveTo(d * 10, -44); c.lineTo(d * 46, -44);
   } else if (w.state === 'grapple' || w.state === 'grappled') {
    c.moveTo(d * 12, -46); c.lineTo(d * 28, -48);
   } else if (w.state === 'turnbuckle') {
    c.moveTo(-16, -48); c.lineTo(-28, -72);
    c.moveTo(16, -48); c.lineTo(28, -72);
   } else {
    c.moveTo(-16, -46); c.lineTo(-24, -30);
    c.moveTo(16, -46); c.lineTo(24, -30);
   }
   c.stroke();

   // Head (Luchador Mask or Fierce Superstar Hair!)
   c.beginPath(); c.arc(0, -64, 13, 0, TAU);
   c.fillStyle = w.mask ? w.col : '#f5c29b'; c.fill();
   c.strokeStyle = '#0f172a'; c.lineWidth = 1.8; c.stroke();
   if (w.mask) {
    rr(c, -8, -68, 16, 6, 2, w.trim);
    c.fillStyle = '#0f172a'; c.fillRect(-5, -67, 3, 4); c.fillRect(2, -67, 3, 4);
   } else {
    c.beginPath(); c.arc(0, -68, 13, Math.PI, TAU); c.fillStyle = w.col; c.fill();
   }
   c.restore();

   // Overhead HP Bar & Name Tag
   if (w.state !== 'eliminated') {
    const oy = w.y - w.z - 88;
    const hpPct = clamp(w.hp / w.maxHp, 0, 1);
    rr(c, w.x - 28, oy, 56, 7, 3, 'rgba(10,16,30,0.85)', 'rgba(255,255,255,0.22)', 1);
    rr(c, w.x - 27, oy + 1, 54 * hpPct, 5, 2, hpPct > 0.45 ? '#22c55e' : hpPct > 0.25 ? '#f5b841' : '#ef4444');
    txt(c, w === p1 ? 'P1' : w.humanSlot === 1 ? 'P2' : w.name.split(' ')[0], w.x, oy - 8, 10, w.col, 'center', 900);
    if (isRumble && w.hp <= 28 && w !== p1) {
     txt(c, 'TOSS OUT!', w.x, oy - 20, 10, '#f5b841', 'center', 900);
    }
   }
  }

  function draw() {
   // Spotlight Pro-Wrestling Arena & Packed Crowd
   c.fillStyle = '#070a14';
   c.fillRect(0, 0, 960, 540);
   drawCrowdStrip(c, 0, 0, 960, 540, time, 14);
   // Dark vignette focusing drama on the ring
   const vig = c.createRadialGradient(480, 290, 220, 480, 290, 560);
   vig.addColorStop(0, 'rgba(7,10,20,0.12)');
   vig.addColorStop(1, 'rgba(7,10,20,0.88)');
   c.fillStyle = vig;
   c.fillRect(0, 0, 960, 540);

   // Illuminated Steel Entrance Ramp at Top-Center!
   const ramp = c.createLinearGradient(420, 0, 540, 0);
   ramp.addColorStop(0, '#1e293b'); ramp.addColorStop(0.5, '#334155'); ramp.addColorStop(1, '#1e293b');
   c.fillStyle = ramp;
   c.fillRect(426, 0, 108, RT);
   c.strokeStyle = pyroT > 0 ? '#f5b841' : '#38bdf8'; c.lineWidth = 3;
   c.strokeRect(426, 0, 108, RT);

   // Arena Floor Apron & Ring Skirt
   rr(c, RL - 24, RT - 16, (RR - RL) + 48, (RB - RT) + 52, 8, '#0f172a', '#334155', 2);
   rr(c, RL - 16, RB + 6, (RR - RL) + 32, 26, 4, '#1e3a8a', '#f5b841', 2);
   txt(c, 'NEXUS PRO WRESTLING  ·  RING RUMBLE', 480, RB + 20, 11, '#fef08a', 'center', 900);

   // Blue Canvas Ring Mat + Championship Center Emblem
   const mat = c.createRadialGradient(480, 294, 30, 480, 294, 340);
   mat.addColorStop(0, '#2563eb');
   mat.addColorStop(0.7, '#1d4ed8');
   mat.addColorStop(1, '#1e3a8a');
   rr(c, RL, RT, RR - RL, RB - RT, 6, mat, '#93c5fd', 3);
   c.beginPath(); c.arc(480, 294, 58, 0, TAU);
   c.fillStyle = 'rgba(245,184,65,0.16)'; c.fill();
   c.strokeStyle = 'rgba(245,184,65,0.48)'; c.lineWidth = 3; c.stroke();
   txt(c, 'RUMBLE', 480, 295, 16, 'rgba(254,240,138,0.42)', 'center', 900);

   // Top Elastic Ring Ropes (drawn behind wrestlers)
   const ropeCols = ['#ef4444', '#f8fafc', '#38bdf8'];
   for (let tier = 0; tier < 3; tier++) {
    const off = -18 + tier * 7;
    drawRingRope(RL, RT + off, RR, RT + off, 0, ropeFlex[0], ropeCols[tier]);
   }

   // Sort wrestlers back-to-front by Y for clean depth!
   const sorted = [...wrestlers].sort((a, b) => a.y - b.y);
   for (const w of sorted) drawWrestler(w);

   // Side & Bottom Elastic Ring Ropes (drawn over lower legs for authentic ring depth!)
   for (let tier = 0; tier < 3; tier++) {
    const off = -18 + tier * 7;
    drawRingRope(RL, RT + off, RL, RB + off, ropeFlex[2], 0, ropeCols[tier]);
    drawRingRope(RR, RT + off, RR, RB + off, ropeFlex[3], 0, ropeCols[tier]);
    drawRingRope(RL, RB + off, RR, RB + off, 0, ropeFlex[1], ropeCols[tier]);
   }

   // 4 Padded Corner Turnbuckle Posts
   for (let i = 0; i < 4; i++) {
    const [cx, cy] = CORNERS[i];
    rr(c, cx - 10, cy - 28, 20, 34, 5, i % 2 === 0 ? '#ef4444' : '#38bdf8', '#f8fafc', 2);
   }

   // === Pro-Wrestling Arena Broadcast HUD ===
   const subRight = isRumble
    ? (nextEntrantIdx < 6 ? `NEXT IN ${Math.ceil(entrantTimer)}s` : `${aliveWrestlers().length} LEFT`)
    : `${wrestlers[1].name} ${Math.round(wrestlers[1].hp)}%`;
   drawBroadcastBug(c, 16, 10, 368, 52, 'EL FUEGO (P1)', `${Math.round(p1.hp)}% HP`, isRumble ? 'ROYAL RUMBLE' : 'CHALLENGER', subRight, '#ef4444');

   // Finisher Meter Top-Right
   hud.panel(676, 10, 268, 52, 12);
   const finReady = p1.finisher >= 100;
   txt(c, finReady ? '⚡ FINISHER READY! PRESS V / C' : 'FINISHER METER', 810, 26, 11, finReady ? '#f5b841' : '#94a3b8', 'center', 900);
   hud.bar(690, 38, 240, 14, p1.finisher / 100, finReady ? '#f5b841' : '#a855f7');

   // Bottom Controls / Clickable Action Bar (y: 480..536)
   c.fillStyle = 'rgba(7,10,20,0.92)';
   c.fillRect(0, 476, 960, 64);
   if (!duo) {
    hud.button(20, 486, 182, 44, isRumble ? 'STRIKE / TOSS' : 'STRIKE / PIN', p1.state === 'strike', '#ef4444');
    hud.button(214, 486, 198, 44, 'GRAPPLE / WHIP (X)', p1.state === 'grapple', '#38bdf8');
    hud.button(424, 486, 198, 44, 'CORNER ELBOW (C)', p1.state === 'turnbuckle', '#22c55e');
    hud.button(634, 486, 198, 44, '⚡ FINISHER (V)', finReady, '#f5b841');
    txt(c, 'WASD: MOVE', 896, 508, 12, '#cbd5e1', 'center', 800);
   } else {
    txt(c, 'P1: WASD + F/Space Strike/Pin · G Grapple · H Elbow/Finisher  |  P2: Arrows + Enter Strike/Pin · RShift Grapple · . Elbow/Finisher', 480, 508, 11, '#e2e8f0', 'center', 800);
   }

   drawCallout(c, banner.text, banner.sub, banner.t, banner.max, banner.col, 220);
  }

  function key(k) {
   const d1x = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
   const d1y = Number(g.down('KeyS') || (!duo && g.down('ArrowDown'))) - Number(g.down('KeyW') || (!duo && g.down('ArrowUp')));
   if (k === 'Space' || k === 'KeyF' || k === 'KeyJ') doStrikeOrPin(p1);
   else if (k === 'KeyX' || k === 'KeyG' || k === 'KeyK') doGrappleOrWhip(p1, d1x, d1y);
   else if (k === 'KeyC' || k === 'KeyH' || k === 'KeyL' || k === 'KeyV' || k === 'ShiftLeft') doTurnbuckleOrFinisher(p1);

   if (duo && wrestlers[1]) {
    const p2 = wrestlers[1];
    const d2x = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
    const d2y = Number(g.down('ArrowDown')) - Number(g.down('ArrowUp'));
    if (k === 'Enter') doStrikeOrPin(p2);
    else if (k === 'ShiftRight' || k === 'Slash') doGrappleOrWhip(p2, d2x, d2y);
    else if (k === 'Period') doTurnbuckleOrFinisher(p2);
   }
  }

  function pointer(type, x, y) {
   if (type !== 'down') return;
   if (y >= 476 && !duo) {
    if (x < 206) doStrikeOrPin(p1);
    else if (x < 418) doGrappleOrWhip(p1, p1.facing, 0);
    else if (x < 628) doTurnbuckleOrFinisher(p1);
    else if (x < 838) doTurnbuckleOrFinisher(p1);
   } else if (!duo) {
    // Click inside ring to step toward spot & strike!
    p1.x = clamp(lerp(p1.x, x, 0.35), RL + 16, RR - 16);
    p1.y = clamp(lerp(p1.y, y, 0.35), RT + 16, RB - 16);
    doStrikeOrPin(p1);
   }
  }

  function touch(type, x, y) { pointer(type, x, y); }

  return { update, draw, key, pointer, touch };
 }

 registerGame({
  id: 'wrestle',
  title: 'Ring Rumble',
  cat: 'Sports',
  counterpart: 'Pro Wrestling / Royal Rumble',
  create: createWrestle,
  description: '4-corner pro-wrestling ring with elastic ropes, grapple slams, Irish whips, turnbuckle Flying Elbow Drops, Finishers, 1-2-3 Pinfalls & 6-Wrestler Rumble!',
  guide: 'WASD / ← ↑ ↓ →|Move,Space / F|Strike · Pin · Toss,X / G|Grapple · Body Slam · Irish Whip,C / V|Turnbuckle Elbow · Finisher',
  modes: ['6-Wrestler Rumble', '1v1 Championship'],
  modeDetails: [
   'Survive 6 superstars entering down the ramp! Weaken rivals and whip or toss them OVER THE TOP ROPE to win!',
   'Classic 1v1 Championship Title Match against Apex Prime — hit slams, elbows & finishers then pin for the 1-2-3!'
  ],
  couch: [
   'Local 2-player 1v1 Pro Wrestling Championship! Chain slams, whips, flying elbows & finishers to score the 1-2-3 Pinfall!',
   'WASD + F / G / H|P1 Move · Strike/Pin · Grapple · Elbow/Finisher,← ↑ ↓ → + Enter / RShift / .|P2 Controls'
  ],
  splitControls: [['KeyF', 'KeyG', 'KeyH'], ['Enter', 'ShiftRight', 'Period']],
  mastery: [
   'Hold a direction during a Grapple and press X to Irish Whip weakened rivals into — or straight over — the elastic ropes!',
   'Eliminate a rival in the Rumble or nail a Flying Elbow Drop from the turnbuckle.',
   'Win the 1v1 Championship or eliminate 3 rivals in the Rumble.',
   'Win the 6-Wrestler Royal Rumble or win 1v1 Championship with 50%+ HP remaining.'
  ],
  playTips: 'In Rumble, drain a foe below 30% HP then Whip (Direction + X) or Strike near the ropes to toss them out! Climb any corner turnbuckle with C for a Flying Elbow Drop, and unleash your Finisher with V at 100%!',
  aliases: 'wrestling pro wrestling royal rumble wwe ring slam suplex pinfall elbow drop fighting sports 2p multiplayer',
  soundBank: 0,
  controller: ['Space', 'KeyX', 'KeyC', 'KeyV'],
  cover(h) {
   const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, float, tilt, txt } = h;
   sky('#070a14', '#131d38', '#090e1c');
   glow(160, 42, 130, '#38bdf877');
   glow(440, 42, 130, '#f5b84177');
   // Perspective 4-corner pro wrestling ring
   path([94, 174, 506, 174, 566, 304, 34, 304], grad(0, 174, 0, 304, '#1e3a8a', '#2563eb'));
   // Corner Turnbuckles
   rect(86, 132, 16, 48, '#ef4444'); rect(498, 132, 16, 48, '#38bdf8');
   // Elastic Red/White/Blue Ropes
   for (const [ry, col] of [[144, '#ef4444'], [156, '#f8fafc'], [168, '#38bdf8']]) {
    line(96, ry, 504, ry, col, 4);
   }
   // Luchador El Fuego soaring off turnbuckle for Flying Elbow Drop!
   place(228, 148 + float * 8, 1.25, 0.72 + tilt * 0.08, () => {
    glow(0, 0, 56, '#f5b841aa');
    rect(-18, -28, 36, 34, '#f5c29b');
    rect(-18, 4, 36, 16, '#ef4444');
    line(-16, -22, -38, -32, '#f5c29b', 10);
    line(16, -22, 36, -6, '#f5c29b', 10);
    dot(0, -40, 15, '#ef4444');
    rect(-10, -45, 20, 6, '#f5b841');
    sparkle(-32, -34, 13, '#fef08a');
   });
   // Rival Titan Rex braced on the mat below
   place(388, 246, 1.15, 0, () => {
    rect(-18, -26, 36, 32, '#f5c29b');
    rect(-18, 4, 36, 16, '#38bdf8');
    dot(0, -40, 15, '#f5c29b');
   });
   // Foreground bottom elastic ropes
   line(38, 266, 562, 266, '#ef4444', 5);
   line(34, 282, 566, 282, '#f8fafc', 5);
   txt(c, 'RING RUMBLE', 300, 34, 25, '#f5b841', 'center', 900);
  }
 });
})();
