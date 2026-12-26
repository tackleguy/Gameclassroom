// New Games Batch 14 — Iconic Board & Tabletop Games (10 Titles)
(() => {
 'use strict';

 // === Shared Tabletop Craft Helpers ===
 const TAU = Math.PI * 2;
 const rollD6 = () => 1 + Math.floor(gameRoll() * 6);
 const pickRand = a => a[Math.floor(gameRoll() * a.length)];
 const hitRect = (mx, my, x, y, w, h) => mx >= x && mx <= x + w && my >= y && my <= y + h;
 const hitCirc = (mx, my, x, y, r) => (mx - x) * (mx - x) + (my - y) * (my - y) <= r * r;

 function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
   const j = Math.floor(gameRoll() * (i + 1));
   const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
 }

 function fitTxt(c, text, x, y, maxW, size, color, align = 'center', weight = 700) {
  const s = String(text);
  let fs = size;
  c.font = weight + ' ' + fs + 'px Arial, sans-serif';
  const w = c.measureText(s).width;
  if (w > maxW && maxW > 12) fs = Math.max(8.5, Math.floor(fs * (maxW / w) * 10) / 10);
  txt(c, s, x, y, fs, color, align, weight);
 }

 function wrapTxt(c, text, x, y, maxW, lineH, size, color, align = 'center', weight = 600) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  c.font = weight + ' ' + size + 'px Arial, sans-serif';
  for (const w of words) {
   const test = cur ? cur + ' ' + w : w;
   if (c.measureText(test).width <= maxW || !cur) cur = test;
   else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  const shown = lines.slice(0, 2);
  const startY = y - ((shown.length - 1) * lineH) / 2;
  for (let i = 0; i < shown.length; i++) fitTxt(c, shown[i], x, startY + i * lineH, maxW, size, color, align, weight);
 }

 function victoryFanfare(g, x = 480, y = 260, col = '#fde047', win = true) {
  if (win) {
   g.fx('clear');
   g.chord?.([60, 64, 67, 72], 0.42, 'triangle', 0.16);
   g.ring?.(x, y, col, 180);
   g.ring?.(x, y, '#ffffff', 110);
   g.burst(x, y, col, 32);
   g.burst(x - 120, y - 40, '#ffffff', 16);
   g.burst(x + 120, y - 40, col, 16);
   g.flash?.(col, 0.22);
  } else {
   g.chord?.([57, 53, 50], 0.36, 'sine', 0.12);
   g.ring?.(x, y, '#fb7185', 120);
  }
 }

 function woodBg(c, top = '#2e1d14', mid = '#1c110c', bot = '#0e0805') {
  const g = c.createRadialGradient(450, 225, 36, 480, 270, 640);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bot);
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 540);
  c.save();
  // Fine layered walnut wood grain & subtle burl ripples
  for (let y = 10; y < 540; y += 16) {
   c.strokeStyle = y % 32 === 10 ? 'rgba(255,216,154,0.042)' : 'rgba(0,0,0,0.12)';
   c.lineWidth = y % 48 === 10 ? 2.2 : 1.2;
   c.beginPath();
   c.moveTo(0, y);
   c.bezierCurveTo(280, y + Math.sin(y * 0.07) * 7, 660, y - Math.cos(y * 0.05) * 7, 960, y);
   c.stroke();
  }
  c.restore();
  // Double-line inlaid brass border with corner accents
  rr(c, 9, 9, 942, 522, 15, null, 'rgba(222,182,110,0.22)', 1.5);
  rr(c, 13, 13, 934, 514, 12, null, 'rgba(222,182,110,0.08)', 1);
 }

 function woodFrame(c, x, y, w, h, r = 14, outer = '#5a331d', inner = '#30190e', trim = '#dfb15d') {
  rr(c, x + 4, y + 7, w, h, r, 'rgba(0,0,0,0.52)');
  const gr = c.createLinearGradient(x, y, x + w * 0.15, y + h);
  gr.addColorStop(0, outer);
  gr.addColorStop(0.45, inner);
  gr.addColorStop(1, '#1d0e07');
  rr(c, x, y, w, h, r, gr, trim, 2.2);
  // Warm top-bevel catchlight & inner brass pinstripe
  rr(c, x + 4, y + 4, w - 8, h - 8, Math.max(4, r - 4), null, 'rgba(255,232,182,0.22)', 1);
  // Brass corner rivets for artisan joinery feel
  const ins = Math.min(12, r * 0.85);
  if (w > 180 && h > 140 && r <= 24) {
   for (const [rx, ry] of [[x + ins, y + ins], [x + w - ins, y + ins], [x + ins, y + h - ins], [x + w - ins, y + h - ins]]) {
    c.beginPath(); c.arc(rx, ry, 2.6, 0, TAU);
    c.fillStyle = '#f3cc78'; c.fill();
    c.beginPath(); c.arc(rx - 0.7, ry - 0.7, 1, 0, TAU);
    c.fillStyle = '#fff9e6'; c.fill();
   }
  }
 }

 function glossDisc(c, x, y, r, light, dark, rim = 'rgba(255,255,255,0.4)', label = '', labelCol = '#fff') {
  c.save();
  c.beginPath();
  c.arc(x + 1.8, y + 3.2, r * 1.02, 0, TAU);
  c.fillStyle = 'rgba(0,0,0,0.42)';
  c.fill();
  const gr = c.createRadialGradient(x - r * 0.34, y - r * 0.36, r * 0.08, x, y, r);
  gr.addColorStop(0, light);
  gr.addColorStop(0.68, dark);
  gr.addColorStop(1, '#090706');
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = gr;
  c.fill();
  if (rim) {
   c.lineWidth = 1.6;
   c.strokeStyle = rim;
   c.stroke();
  }
  // Subtle turned inner lathe ring
  if (r >= 10) {
   c.beginPath();
   c.arc(x, y, r * 0.72, 0, TAU);
   c.lineWidth = 0.9;
   c.strokeStyle = 'rgba(255,255,255,0.16)';
   c.stroke();
  }
  c.beginPath();
  c.ellipse(x - r * 0.27, y - r * 0.31, r * 0.34, r * 0.19, -0.52, 0, TAU);
  c.fillStyle = 'rgba(255,255,255,0.34)';
  c.fill();
  if (label) txt(c, String(label), x, y + 0.6, Math.max(9.5, Math.round(r * 0.9)), labelCol, 'center', 800);
  c.restore();
 }

 function tableBtn(c, x, y, w, h, label, active = false, disabled = false, accent = '#e6b85c') {
  const fill = disabled ? 'rgba(28,20,16,0.7)' : active ? accent : 'rgba(42,27,19,0.94)';
  const stroke = disabled ? 'rgba(255,255,255,0.08)' : active ? '#fff8e2' : 'rgba(230,184,92,0.52)';
  if (!disabled) rr(c, x, y + 2, w, h, 9, 'rgba(0,0,0,0.34)');
  rr(c, x, y, w, h, 9, fill, stroke, active ? 2 : 1.3);
  if (!disabled) {
   rr(c, x + 2, y + 1.5, w - 4, h * 0.44, 7, active ? 'rgba(255,255,255,0.22)' : 'rgba(255,236,195,0.06)');
  }
  fitTxt(c, label, x + w / 2, y + h / 2 + 0.5, w - 16, Math.min(14.5, Math.round(h * 0.43)), disabled ? '#7c6c5f' : active ? '#1b1008' : '#f7ecda', 'center', 800);
 }

 function hudCard(c, x, y, w, h, title, val, sub = '', accent = '#e6b85c', active = false) {
  rr(c, x, y + 2, w, h, 11, 'rgba(0,0,0,0.3)');
  const bg = active ? 'rgba(30,20,14,0.96)' : 'rgba(18,12,9,0.88)';
  rr(c, x, y, w, h, 11, bg, active ? accent : 'rgba(230,184,92,0.22)', active ? 2.2 : 1.2);
  if (active) {
   rr(c, x + 3, y + 7, 3.5, h - 14, 2, accent);
  }
  fitTxt(c, title, x + 13, y + Math.min(16, h * 0.28), w - 42, 10.5, active ? accent : '#cbb698', 'left', 800);
  const valY = h >= 60 ? y + h * 0.65 : y + h * 0.72;
  const valSz = h >= 60 ? 20 : 17;
  fitTxt(c, String(val), x + 13, valY, sub ? w * 0.58 : w - 24, valSz, active ? '#ffffff' : '#f1e5d3', 'left', 900);
  if (sub) fitTxt(c, sub, x + w - 11, valY, w * 0.4, 11, active ? accent : '#bda88c', 'right', 700);
 }

 function coverWood(h, c1 = '#4b2a19', c2 = '#25130b', c3 = '#120905') {
  h.sky(c1, c2, c3);
  for (let i = 0; i < 16; i++) {
   const y = i * 24 - 10;
   h.line(-20, y, 620, y + Math.sin(i * 0.8) * 12, 'rgba(255,214,148,0.05)', 2);
  }
  h.glow(300, 145, 220, '#f5c45128');
 }

 // =========================================================================
 // GAME 1: ROYAL BACKGAMMON (backgammon)
 // =========================================================================
 function createBackgammon(g) {
  const c = g.ctx, dk = diceKit(c);
  const fast = g.mode === 1, local = g.mode === 2;
  const totalCheckers = fast ? 10 : 15;
  const board = new Int8Array(26);
  if (fast) {
   board[13] = 3; board[8] = 3; board[6] = 4;
   board[12] = -3; board[17] = -3; board[19] = -4;
  } else {
   board[24] = 2; board[13] = 5; board[8] = 3; board[6] = 5;
   board[1] = -2; board[12] = -5; board[17] = -3; board[19] = -5;
  }
  const bar = { 1: 0, [-1]: 0 };
  const off = { 1: 0, [-1]: 0 };

  let turn = 1; // 1 = White (Player 1, 24->1), -1 = Crimson (AI or P2, 1->24)
  let phase = 'roll'; // 'roll' | 'move' | 'over'
  let dice = [];
  let rolledPair = [3, 5];
  let usedDice = [];
  let rollAnim = 0;
  let selected = null; // 'bar' or 1..24
  let cursorPt = 24;
  let hintMove = null;
  let aiQueue = [];
  let aiWait = 0;
  let passWait = 0;
  let anim = null;
  let turnUndo = [];
  let score = 0;
  let hitEarned = false, offEarned = false;
  let hoverPt = null;
  let lastArc = null;
  let tPulse = 0;
  let statusMsg = 'Roll the dice to begin!';

  const BX = 30, BY = 26, BW = 712, BH = 488;
  const INNER_L = BX + 16, INNER_T = BY + 22, INNER_H = BH - 44;
  const PT_W = 48;
  const BAR_X = INNER_L + 6 * PT_W + 4, BAR_W = 42;
  const RIGHT_L = BAR_X + BAR_W + 4;
  const TRAY_X = RIGHT_L + 6 * PT_W + 8, TRAY_W = 44;

  const isHuman = () => local || turn === 1;

  function pointX(pt) {
   // Top: 13..18 left, 19..24 right; Bottom: 12..7 left, 6..1 right
   if (pt >= 13 && pt <= 18) return INNER_L + (pt - 13) * PT_W + PT_W / 2;
   if (pt >= 19 && pt <= 24) return RIGHT_L + (pt - 19) * PT_W + PT_W / 2;
   if (pt >= 7 && pt <= 12) return INNER_L + (12 - pt) * PT_W + PT_W / 2;
   return RIGHT_L + (6 - pt) * PT_W + PT_W / 2;
  }
  const isTopPt = pt => pt >= 13;

  function checkerPos(pt, idx, count) {
   if (pt === 'bar1') return [BAR_X + BAR_W / 2, INNER_T + INNER_H / 2 + 24 + Math.min(idx, 4) * 26];
   if (pt === 'bar-1') return [BAR_X + BAR_W / 2, INNER_T + INNER_H / 2 - 24 - Math.min(idx, 4) * 26];
   if (pt === 'off1') return [TRAY_X + TRAY_W / 2, INNER_T + INNER_H - 14 - idx * 10];
   if (pt === 'off-1') return [TRAY_X + TRAY_W / 2, INNER_T + 14 + idx * 10];
   const x = pointX(pt);
   const top = isTopPt(pt);
   const step = count > 5 ? 150 / count : 32;
   const y = top ? (INNER_T + 20 + idx * step) : (INNER_T + INNER_H - 20 - idx * step);
   return [x, y];
  }

  function allInHome(b, br, p) {
   if (br[p] > 0) return false;
   if (p === 1) {
    for (let i = 7; i <= 24; i++) if (b[i] > 0) return false;
    return true;
   }
   for (let i = 1; i <= 18; i++) if (b[i] < 0) return false;
   return true;
  }

  function rawSingleMoves(b, br, p, die) {
   const res = [];
   const dir = -p;
   if (br[p] > 0) {
    const to = p === 1 ? 25 - die : die;
    if (b[to] * p >= -1) res.push({ from: 'bar', to, die, hit: b[to] === -p });
    return res;
   }
   const canBear = allInHome(b, br, p);
   for (let i = 1; i <= 24; i++) {
    if (b[i] * p <= 0) continue;
    const to = i + dir * die;
    if (to >= 1 && to <= 24) {
     if (b[to] * p >= -1) res.push({ from: i, to, die, hit: b[to] === -p });
    } else if (canBear) {
     if ((p === 1 && to === 0) || (p === -1 && to === 25)) {
      res.push({ from: i, to: 'off', die, hit: false });
     } else {
      let higher = false;
      if (p === 1) { for (let h = i + 1; h <= 6; h++) if (b[h] > 0) higher = true; }
      else { for (let h = 19; h < i; h++) if (b[h] < 0) higher = true; }
      if (!higher) res.push({ from: i, to: 'off', die, hit: false });
     }
    }
   }
   return res;
  }

  function applySim(b, br, of, p, m) {
   const nb = b.slice(), nbr = { 1: br[1], [-1]: br[-1] }, nof = { 1: of[1], [-1]: of[-1] };
   if (m.from === 'bar') nbr[p]--; else nb[m.from] -= p;
   if (m.to === 'off') { nof[p]++; }
   else {
    if (nb[m.to] === -p) { nb[m.to] = 0; nbr[-p]++; }
    nb[m.to] += p;
   }
   return { b: nb, br: nbr, of: nof };
  }

  function maxDiceDepth(b, br, of, p, remDice) {
   if (!remDice.length) return 0;
   const seen = new Set();
   let best = 0;
   for (let i = 0; i < remDice.length; i++) {
    const d = remDice[i];
    if (seen.has(d)) continue;
    seen.add(d);
    const moves = rawSingleMoves(b, br, p, d);
    if (!moves.length) continue;
    if (remDice.length === 1) return 1;
    const nextDice = remDice.slice(0, i).concat(remDice.slice(i + 1));
    for (const m of moves) {
     const st = applySim(b, br, of, p, m);
     const depth = 1 + maxDiceDepth(st.b, st.br, st.of, p, nextDice);
     if (depth > best) best = depth;
     if (best === remDice.length) return best;
    }
   }
   return best;
  }

  function getLegalMoves(p = turn, remDice = dice) {
   if (!remDice.length) return [];
   const uniq = [...new Set(remDice)];
   const all = [];
   let bestDepth = 0;
   for (const d of uniq) {
    const idx = remDice.indexOf(d);
    const nextDice = remDice.slice(0, idx).concat(remDice.slice(idx + 1));
    for (const m of rawSingleMoves(board, bar, p, d)) {
     const st = applySim(board, bar, off, p, m);
     const depth = 1 + maxDiceDepth(st.b, st.br, st.of, p, nextDice);
     if (depth > bestDepth) bestDepth = depth;
     all.push({ ...m, depth });
    }
   }
   let filtered = all.filter(m => m.depth === bestDepth);
   // Standard rule: if only 1 of 2 distinct dice can be played, must play the higher die if possible
   if (bestDepth === 1 && uniq.length === 2) {
    const hi = Math.max(uniq[0], uniq[1]);
    const hiMoves = filtered.filter(m => m.die === hi);
    if (hiMoves.length) filtered = hiMoves;
   }
   return filtered;
  }

  function pipCount(b, br, p) {
   let sum = br[p] * 25;
   for (let i = 1; i <= 24; i++) {
    if (p === 1 && b[i] > 0) sum += b[i] * i;
    if (p === -1 && b[i] < 0) sum += -b[i] * (25 - i);
   }
   return sum;
  }

  function evalState(b, br, of, p) {
   let val = of[p] * 48 - of[-p] * 42;
   val += (pipCount(b, br, -p) - pipCount(b, br, p)) * 1.15;
   val += br[-p] * 34 - br[p] * 38;
   let oppFurthest = p === 1 ? 0 : 25;
   for (let i = 1; i <= 24; i++) {
    if (p === 1 && b[i] < 0 && i > oppFurthest) oppFurthest = i;
    if (p === -1 && b[i] > 0 && i < oppFurthest) oppFurthest = i;
   }
   let primeRun = 0;
   for (let i = 1; i <= 24; i++) {
    const cnt = b[i] * p;
    const inHome = p === 1 ? i <= 6 : i >= 19;
    if (cnt >= 2) {
     val += inHome ? 15 : 10;
     primeRun++;
     if (primeRun >= 3) val += 7;
    } else {
     primeRun = 0;
     if (cnt === 1) {
      let hasChaser = br[-p] > 0;
      if (!hasChaser) {
       if (p === 1) { for (let k = 1; k < i; k++) if (b[k] < 0) { hasChaser = true; break; } }
       else { for (let k = i + 1; k <= 24; k++) if (b[k] > 0) { hasChaser = true; break; } }
      }
      val -= hasChaser ? (inHome ? 22 : 16) : 3;
     }
    }
   }
   return val;
  }

  function chooseBestSequence(p, remDice) {
   let bestScore = -1e9, bestSeq = [];
   const visitedStates = new Set();
   function dfs(b, br, of, rDice, seq) {
    const key = rDice.join(',') + '|' + br[1] + ',' + br[-1] + '|' + of[1] + ',' + of[-1] + '|' + b.join(',');
    if (visitedStates.has(key)) return;
    visitedStates.add(key);
    const uniq = [...new Set(rDice)];
    let moved = false;
    for (const d of uniq) {
     const idx = rDice.indexOf(d);
     const nextDice = rDice.slice(0, idx).concat(rDice.slice(idx + 1));
     const moves = rawSingleMoves(b, br, p, d);
     for (const m of moves) {
      moved = true;
      const st = applySim(b, br, of, p, m);
      seq.push(m);
      dfs(st.b, st.br, st.of, nextDice, seq);
      seq.pop();
     }
    }
    if (!moved && seq.length > 0) {
     const sc = seq.length * 500 + evalState(b, br, of, p) + (gameRoll() - 0.5) * 2;
     if (sc > bestScore) { bestScore = sc; bestSeq = seq.slice(); }
    }
   }
   dfs(board, bar, off, remDice, []);
   return bestSeq;
  }

  function addScore(pts) {
   if (local) return;
   score = Math.max(0, score + pts);
   g.score(score);
  }

  function startRoll() {
   if (phase !== 'roll' || rollAnim > 0) return;
   const d1 = rollD6(), d2 = rollD6();
   rolledPair = [d1, d2];
   dice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
   usedDice = [];
   turnUndo = [];
   selected = null;
   hintMove = null;
   rollAnim = 0.34;
   g.fx('click');
   g.note?.(d1 === d2 ? 72 : 64, 0.08, 'triangle', 0.14);
   if (d1 === d2) g.popup(480, 140, `DOUBLES ${d1}-${d1}! (4 Moves)`, '#ffd666');
  }

  function finishRoll() {
   const legal = getLegalMoves(turn, dice);
   if (!legal.length) {
    statusMsg = (turn === 1 ? 'White' : 'Crimson') + ' has no legal moves!';
    g.popup(420, 270, 'Blocked — Turn Passes', '#f87171');
    passWait = 0.85;
    phase = 'pass';
    return;
   }
   phase = 'move';
   if (isHuman()) {
    statusMsg = (turn === 1 ? (local ? 'White' : 'Your') : 'Crimson') + ' turn — pick a checker';
    if (bar[turn] > 0) selected = 'bar';
    else {
     const firstFrom = legal[0].from;
     cursorPt = typeof firstFrom === 'number' ? firstFrom : 24;
    }
   } else {
    statusMsg = 'Crimson AI thinking...';
    aiQueue = chooseBestSequence(-1, dice);
    aiWait = 0.42;
   }
  }

  function executeMove(m, recordUndo = true) {
   if (recordUndo) {
    turnUndo.push({
     board: board.slice(),
     bar: { 1: bar[1], [-1]: bar[-1] },
     off: { 1: off[1], [-1]: off[-1] },
     dice: dice.slice(),
     usedDice: usedDice.slice()
    });
   }
   const p = turn;
   const srcIdx = m.from === 'bar' ? Math.max(0, bar[p] - 1) : Math.max(0, Math.abs(board[m.from]) - 1);
   const srcCnt = m.from === 'bar' ? bar[p] : Math.abs(board[m.from]);
   const [sx, sy] = checkerPos(m.from === 'bar' ? ('bar' + p) : m.from, srcIdx, srcCnt);

   if (m.from === 'bar') bar[p]--;
   else board[m.from] -= p;

   let hitBlot = false;
   if (m.to === 'off') {
    off[p]++;
   } else {
    if (board[m.to] === -p) {
     board[m.to] = 0;
     bar[-p]++;
     hitBlot = true;
    }
    board[m.to] += p;
   }

   const dstIdx = m.to === 'off' ? Math.max(0, off[p] - 1) : Math.max(0, Math.abs(board[m.to]) - 1);
   const dstCnt = m.to === 'off' ? off[p] : Math.abs(board[m.to]);
   const [tx, ty] = checkerPos(m.to === 'off' ? ('off' + p) : m.to, dstIdx, dstCnt);

   anim = { p, sx, sy, tx, ty, t: 0, dur: 0.17 };
   lastArc = { p, sx, sy, tx, ty, alpha: 1 };
   const di = dice.indexOf(m.die);
   if (di >= 0) dice.splice(di, 1);
   usedDice.push(m.die);
   selected = null;
   hintMove = null;

   if (hitBlot) {
    g.fx('hit');
    g.shake(5);
    g.hitstop?.(0.035);
    g.ring?.(tx, ty, '#fbbf24', 58);
    g.chord?.([55, 62, 67], 0.2, 'sawtooth', 0.11);
    g.burst(tx, ty, '#fbbf24', 20);
    g.popup(tx, ty - 18, 'BLOT HIT!', '#fbbf24');
    if (p === 1 && !local) {
     addScore(45);
     if (!hitEarned) { hitEarned = true; g.medal(0); }
    }
   } else if (m.to === 'off') {
    g.fx('score');
    g.ring?.(tx, ty, '#86efac', 48);
    g.chord?.([64, 69, 76], 0.18, 'triangle', 0.12);
    g.burst(tx, ty, p === 1 ? '#fef3c7' : '#fb7185', 16);
    g.popup(tx - 24, ty, 'BORNE OFF!', '#86efac');
    if (p === 1 && !local) {
     addScore(35);
     if (!offEarned) { offEarned = true; g.medal(1); }
    }
   } else {
    g.fx('tap');
    g.ring?.(tx, ty, p === 1 ? '#fef3c7' : '#fb7185', 30);
    g.note?.(p === 1 ? 60 : 52, 0.06, 'sine', 0.12);
    if (p === 1 && !local && m.to <= 6 && board[m.to] === 2) addScore(15);
   }

   // Check victory
   if (off[p] >= totalCheckers) {
    phase = 'over';
    const gammon = off[-p] === 0;
    const winner = local ? (p === 1 ? 'White Wins!' : 'Crimson Wins!') : (p === 1 ? (gammon ? 'GAMMON VICTORY!' : 'You Win!') : 'Crimson AI Wins');
    if (p === 1 && !local) {
     addScore(500 + pipCount(board, bar, -1) * 4 + (gammon ? 300 : 0));
     g.medal(2);
    }
    victoryFanfare(g, 390, 270, p === 1 ? '#fde047' : '#fb7185', local || p === 1);
    const detail = `${gammon ? 'Gammon! · ' : ''}Off: White ${off[1]}/${totalCheckers} · Crimson ${off[-1]}/${totalCheckers}`;
    g.over(winner, detail);
    return;
   }

   // Continue or switch turn
   if (dice.length === 0) {
    endTurn();
   } else {
    const nextLegal = getLegalMoves(turn, dice);
    if (!nextLegal.length) {
     statusMsg = 'No more legal moves — turn passes';
     passWait = 0.7;
     phase = 'pass';
     aiQueue = [];
    } else if (isHuman() && bar[turn] > 0) {
     selected = 'bar';
    }
   }
  }

  function endTurn() {
   turn = -turn;
   phase = 'roll';
   dice = [];
   usedDice = [];
   selected = null;
   hintMove = null;
   aiQueue = [];
   turnUndo = [];
   if (!isHuman()) {
    statusMsg = 'Crimson AI rolling...';
    aiWait = 0.42;
   } else {
    statusMsg = (local ? (turn === 1 ? 'White' : 'Crimson') : 'Your') + ' turn — Roll dice!';
   }
  }

  function undoLastMove() {
   if (!isHuman() || phase !== 'move' || !turnUndo.length) return;
   const snap = turnUndo.pop();
   board.set(snap.board);
   bar[1] = snap.bar[1]; bar[-1] = snap.bar[-1];
   off[1] = snap.off[1]; off[-1] = snap.off[-1];
   dice = snap.dice;
   usedDice = snap.usedDice;
   selected = bar[turn] > 0 ? 'bar' : null;
   hintMove = null;
   g.fx('click');
  }

  function showHint() {
   if (!isHuman() || phase !== 'move') return;
   const seq = chooseBestSequence(turn, dice);
   if (seq.length) {
    hintMove = seq[0];
    selected = hintMove.from;
    g.fx('click');
    g.popup(480, 74, `Hint: ${hintMove.from === 'bar' ? 'Bar' : 'Pt ' + hintMove.from} → ${hintMove.to === 'off' ? 'Bear Off' : 'Pt ' + hintMove.to}`, '#38bdf8');
   }
  }

  function pointAt(mx, my) {
   // Bear-off tray
   if (hitRect(mx, my, TRAY_X - 4, INNER_T, TRAY_W + 8, INNER_H)) return 'off';
   // Bar
   if (hitRect(mx, my, BAR_X, INNER_T, BAR_W, INNER_H)) return 'bar';
   if (my < INNER_T || my > INNER_T + INNER_H) return null;
   const top = my < INNER_T + INNER_H / 2;
   if (mx >= INNER_L && mx < INNER_L + 6 * PT_W) {
    const col = Math.floor((mx - INNER_L) / PT_W);
    return top ? 13 + col : 12 - col;
   }
   if (mx >= RIGHT_L && mx < RIGHT_L + 6 * PT_W) {
    const col = Math.floor((mx - RIGHT_L) / PT_W);
    return top ? 19 + col : 6 - col;
   }
   return null;
  }

  function handleSelectOrMove(pt) {
   if (!isHuman() || phase !== 'move' || anim) return;
   const legal = getLegalMoves(turn, dice);
   if (selected !== null) {
    // Check if clicking a valid destination from selected
    const matches = legal.filter(m => m.from === selected && m.to === pt);
    if (matches.length) {
     // Prefer exact die match (smallest die if bearing off)
     matches.sort((a, b) => a.die - b.die);
     executeMove(matches[0]);
     return;
    }
   }
   // Otherwise try selecting this point as source
   const fromMatches = legal.filter(m => m.from === pt);
   if (fromMatches.length) {
    if (selected === pt && fromMatches.length === 1) {
     executeMove(fromMatches[0]);
    } else {
     selected = pt;
     g.fx('click');
    }
   } else {
    if (bar[turn] > 0) selected = 'bar';
    else selected = null;
   }
  }

  return {
   update(dt) {
    tPulse += dt;
    if (lastArc) {
     lastArc.alpha = Math.max(0, lastArc.alpha - dt * 0.42);
     if (lastArc.alpha <= 0) lastArc = null;
    }
    if (anim) {
     anim.t += dt;
     if (anim.t >= anim.dur) anim = null;
    }
    if (rollAnim > 0) {
     rollAnim -= dt;
     if (rollAnim <= 0) finishRoll();
     return;
    }
    if (phase === 'pass') {
     passWait -= dt;
     if (passWait <= 0) endTurn();
     return;
    }
    if (!isHuman() && phase !== 'over' && !anim) {
     aiWait -= dt;
     if (aiWait <= 0) {
      if (phase === 'roll') {
       startRoll();
      } else if (phase === 'move') {
       if (aiQueue.length) {
        executeMove(aiQueue.shift(), false);
        aiWait = 0.42;
       } else {
        const leg = getLegalMoves(-1, dice);
        if (leg.length) executeMove(leg[0], false);
        else endTurn();
        aiWait = 0.42;
       }
      }
     }
    }
   },
   draw() {
    woodBg(c, '#311d13', '#1d100a', '#0f0805');
    // Mahogany case
    woodFrame(c, BX, BY, BW, BH, 14, '#64341e', '#3a1c10', '#dfb15d');
    // Inner green baize left & right bays (perfectly symmetric, zero overlap with bear-off tray!)
    const feltGrad = c.createLinearGradient(0, INNER_T, 0, INNER_T + INNER_H);
    feltGrad.addColorStop(0, '#144835');
    feltGrad.addColorStop(0.5, '#0c3324');
    feltGrad.addColorStop(1, '#124130');
    rr(c, INNER_L, INNER_T, 6 * PT_W, INNER_H, 6, feltGrad, 'rgba(217,169,89,0.34)', 1.3);
    rr(c, RIGHT_L, INNER_T, 6 * PT_W, INNER_H, 6, feltGrad, 'rgba(217,169,89,0.34)', 1.3);
    // Subtle etched felt directional watermarks
    txt(c, 'OUTER BOARD', INNER_L + 3 * PT_W, INNER_T + INNER_H / 2, 11, 'rgba(230,200,145,0.14)', 'center', 800);
    txt(c, 'CRIMSON HOME ↑   ·   WHITE HOME ↓', RIGHT_L + 3 * PT_W, INNER_T + INNER_H / 2, 10, 'rgba(230,200,145,0.18)', 'center', 800);

    // Center Bar with polished brass hinges
    rr(c, BAR_X, INNER_T, BAR_W, INNER_H, 4, '#2d160c', '#c89a4c', 1.4);
    for (const hy of [INNER_T + 72, INNER_T + INNER_H - 72]) {
     rr(c, BAR_X + 12, hy - 14, BAR_W - 24, 28, 4, '#c79743', '#fce09b', 1.2);
     c.beginPath(); c.arc(BAR_X + BAR_W / 2, hy - 7, 1.8, 0, TAU); c.fillStyle = '#5c3c11'; c.fill();
     c.beginPath(); c.arc(BAR_X + BAR_W / 2, hy + 7, 1.8, 0, TAU); c.fill();
    }
    txt(c, 'BAR', BAR_X + BAR_W / 2, INNER_T + INNER_H / 2, 10, '#caa874', 'center', 800);

    // Bear-off tray (cleanly separated from Point 1 / Point 24)
    rr(c, TRAY_X, INNER_T, TRAY_W, INNER_H, 6, '#211008', '#c89a4c', 1.4);
    c.strokeStyle = 'rgba(217,169,89,0.28)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(TRAY_X + 4, INNER_T + INNER_H / 2); c.lineTo(TRAY_X + TRAY_W - 4, INNER_T + INNER_H / 2); c.stroke();
    txt(c, 'OFF', TRAY_X + TRAY_W / 2, INNER_T + INNER_H / 2, 9.5, '#caa874', 'center', 800);

    const legal = (isHuman() && phase === 'move') ? getLegalMoves(turn, dice) : [];
    const legalFroms = new Set(legal.map(m => m.from));
    const selMoves = selected !== null ? legal.filter(m => m.from === selected) : [];
    const legalTos = new Map();
    for (const m of selMoves) if (!legalTos.has(m.to) || m.die < legalTos.get(m.to).die) legalTos.set(m.to, m);
    const pulse = 0.55 + 0.45 * Math.sin(tPulse * 6);

    // Draw 24 triangles
    for (let pt = 1; pt <= 24; pt++) {
     const cx = pointX(pt);
     const top = isTopPt(pt);
     const baseY = top ? INNER_T + 2 : INNER_T + INNER_H - 2;
     const tipY = top ? INNER_T + 194 : INNER_T + INNER_H - 194;
     const dark = pt % 2 === 0;
     const isTarget = legalTos.has(pt);
     const isSel = selected === pt;
     const isHint = hintMove && (hintMove.from === pt || hintMove.to === pt);

     c.beginPath();
     c.moveTo(cx - PT_W * 0.44, baseY);
     c.lineTo(cx + PT_W * 0.44, baseY);
     c.lineTo(cx, tipY);
     c.closePath();
     c.fillStyle = isTarget ? `rgba(52,211,153,${0.42 + pulse * 0.25})` : dark ? '#90252f' : '#e6d4b3';
     c.fill();
     c.lineWidth = isSel || isTarget || isHint ? 2.4 : 1;
     c.strokeStyle = isSel ? '#fde047' : isTarget ? '#86efac' : isHint ? '#38bdf8' : 'rgba(30,15,8,0.45)';
     c.stroke();

     // Point number on wood rim
     txt(c, String(pt), cx, top ? BY + 12 : BY + BH - 12, 10, isSel ? '#fde047' : isTarget ? '#86efac' : '#caa874', 'center', 700);

     // Keyboard cursor indicator
     if (isHuman() && phase === 'move' && cursorPt === pt && selected === null) {
      rr(c, cx - PT_W * 0.44, top ? INNER_T + 2 : INNER_T + INNER_H - 42, PT_W * 0.88, 40, 6, null, 'rgba(56,189,248,0.75)', 1.8);
     }
    }

    // Bear-off target highlight
    if (legalTos.has('off')) {
     rr(c, TRAY_X - 2, INNER_T + (turn === 1 ? INNER_H / 2 + 6 : 2), TRAY_W + 4, INNER_H / 2 - 8, 6, `rgba(34,197,94,${0.25 + pulse * 0.2})`, '#86efac', 2.4);
     txt(c, 'BEAR', TRAY_X + TRAY_W / 2, turn === 1 ? INNER_T + INNER_H - 40 : INNER_T + 40, 10, '#dcfce7', 'center', 800);
    }

    // Subtle last-move arc trail
    if (lastArc) {
     c.save();
     c.globalAlpha = lastArc.alpha * 0.65;
     c.strokeStyle = lastArc.p === 1 ? '#fde047' : '#fb7185';
     c.lineWidth = 2.4;
     c.setLineDash([5, 4]);
     c.beginPath();
     c.moveTo(lastArc.sx, lastArc.sy);
     c.quadraticCurveTo((lastArc.sx + lastArc.tx) / 2, Math.min(lastArc.sy, lastArc.ty) - 24, lastArc.tx, lastArc.ty);
     c.stroke();
     c.restore();
    }

    // Draw checkers on points
    for (let pt = 1; pt <= 24; pt++) {
     const v = board[pt];
     if (!v) continue;
     const p = v > 0 ? 1 : -1;
     const cnt = Math.abs(v);
     const drawCnt = Math.min(cnt, 6);
     for (let i = 0; i < drawCnt; i++) {
      const [x, y] = checkerPos(pt, i, drawCnt);
      const isTopOne = i === drawCnt - 1;
      const canMove = isTopOne && isHuman() && phase === 'move' && p === turn && legalFroms.has(pt);
      const selGlow = isTopOne && selected === pt;
      const rim = selGlow ? '#fde047' : canMove ? '#7dd3fc' : (p === 1 ? '#b49464' : '#fda4af');
      if (canMove && selected === null) {
       c.beginPath(); c.arc(x, y, 19.5, 0, TAU);
       c.strokeStyle = `rgba(125,211,252,${0.3 + pulse * 0.45})`; c.lineWidth = 2; c.stroke();
      }
      glossDisc(c, x, y, 16.5, p === 1 ? '#fffdf5' : '#ef4444', p === 1 ? '#d8c39e' : '#881337', rim, (isTopOne && cnt > 5) ? String(cnt) : '', p === 1 ? '#291a0d' : '#fff');
     }
    }

    // Bar checkers
    for (const p of [1, -1]) {
     for (let i = 0; i < Math.min(bar[p], 5); i++) {
      const [x, y] = checkerPos('bar' + p, i, bar[p]);
      const rim = (selected === 'bar' && p === turn) ? '#fde047' : (p === 1 ? '#b49464' : '#fda4af');
      glossDisc(c, x, y, 15.5, p === 1 ? '#fffdf5' : '#ef4444', p === 1 ? '#d8c39e' : '#881337', rim, (i === Math.min(bar[p], 5) - 1 && bar[p] > 1) ? String(bar[p]) : '', p === 1 ? '#291a0d' : '#fff');
     }
    }

    // Borne-off checkers in tray
    for (const p of [1, -1]) {
     for (let i = 0; i < off[p]; i++) {
      const [x, y] = checkerPos('off' + p, i, off[p]);
      rr(c, x - 15, y - 4, 30, 8, 3, p === 1 ? '#f5ebd6' : '#dc2626', p === 1 ? '#a0845c' : '#7f1d1d', 1);
     }
    }

    // Legal target pulsing badges showing exact die number (or HIT!)
    for (const [to, mv] of legalTos.entries()) {
     if (to === 'off') continue;
     const [tx, ty] = checkerPos(to, Math.min(Math.abs(board[to]), 5), Math.min(Math.abs(board[to]) + 1, 6));
     const isHit = board[to] === -turn;
     c.beginPath(); c.arc(tx, ty, 11 + pulse * 2, 0, TAU);
     c.fillStyle = isHit ? 'rgba(251,191,36,0.95)' : 'rgba(52,211,153,0.92)';
     c.fill();
     c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke();
     txt(c, isHit ? '!' : String(mv.die), tx, ty + 0.5, 11, '#0c1610', 'center', 900);
    }

    // Animated gliding checker
    if (anim) {
     const u = clamp(anim.t / anim.dur, 0, 1);
     const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
     const x = anim.sx + (anim.tx - anim.sx) * e;
     const y = anim.sy + (anim.ty - anim.sy) * e - Math.sin(u * Math.PI) * 18;
     glossDisc(c, x, y, 17.5, anim.p === 1 ? '#fffdf5' : '#ef4444', anim.p === 1 ? '#d8c39e' : '#881337', '#fde047');
    }

    // Right Sidebar HUD (x=754..944)
    const sx = 754, sw = 190;
    rr(c, sx, 26, sw, 488, 14, 'rgba(18,11,8,0.9)', 'rgba(217,169,89,0.32)', 1.5);
    fitTxt(c, 'ROYAL BACKGAMMON', sx + sw / 2, 48, sw - 16, 13.5, '#e6b85c', 'center', 900);
    txt(c, fast ? 'FAST 10-CHECKER' : local ? '2-PLAYER MATCH' : 'CLASSIC 15-CHECKER', sx + sw / 2, 66, 10, '#a69279', 'center', 700);

    hudCard(c, sx + 10, 82, sw - 20, 62, local ? 'WHITE (24 → 1)' : 'YOU · WHITE (24 → 1)', `Pip ${pipCount(board, bar, 1)}`, `Off ${off[1]}/${totalCheckers}`, '#f5e6c8', turn === 1);
    hudCard(c, sx + 10, 154, sw - 20, 62, local ? 'CRIMSON (1 → 24)' : 'AI · CRIMSON (1 → 24)', `Pip ${pipCount(board, bar, -1)}`, `Off ${off[-1]}/${totalCheckers}`, '#fb7185', turn === -1);

    // Dice Tray
    rr(c, sx + 10, 228, sw - 20, 108, 12, 'rgba(12,38,28,0.92)', 'rgba(217,169,89,0.42)', 1.4);
    txt(c, rollAnim > 0 ? 'ROLLING...' : dice.length ? `MOVES LEFT: ${dice.length}` : 'DICE TRAY', sx + sw / 2, 246, 11, '#cbb698', 'center', 800);
    if (rollAnim > 0) {
     const spin = rollAnim * 24;
     dk.drawDie(sx + sw / 2 - 28, 292, 42, 1 + (Math.floor(rollAnim * 45) % 6), true, '#f5b841', spin);
     dk.drawDie(sx + sw / 2 + 28, 292, 42, 1 + (Math.floor(rollAnim * 53 + 2) % 6), true, '#f5b841', -spin);
    } else {
     const allD = rolledPair[0] === rolledPair[1] ? [rolledPair[0], rolledPair[0], rolledPair[0], rolledPair[0]] : rolledPair;
     const remCopy = dice.slice();
     const sz = allD.length === 4 ? 32 : 42;
     const gap = allD.length === 4 ? 38 : 56;
     const startX = sx + sw / 2 - ((allD.length - 1) * gap) / 2;
     for (let i = 0; i < allD.length; i++) {
      const val = allD[i];
      const remIdx = remCopy.indexOf(val);
      const activeDie = remIdx >= 0;
      if (activeDie) remCopy.splice(remIdx, 1);
      c.save();
      if (!activeDie && phase === 'move') c.globalAlpha = 0.34;
      dk.drawDie(startX + i * gap, 292, sz, val, activeDie && phase === 'move', turn === 1 ? '#fde047' : '#fb7185', 0);
      c.restore();
     }
    }

    // Action Buttons
    tableBtn(c, sx + 10, 348, sw - 20, 42, phase === 'roll' && isHuman() ? 'ROLL DICE (SPACE)' : (turn === 1 ? 'WHITE TO MOVE' : 'CRIMSON TO MOVE'), phase === 'roll' && isHuman(), !(phase === 'roll' && isHuman()), '#e6b85c');
    tableBtn(c, sx + 10, 400, (sw - 28) / 2, 34, 'HINT (H)', false, !(isHuman() && phase === 'move'), '#38bdf8');
    tableBtn(c, sx + 18 + (sw - 28) / 2, 400, (sw - 28) / 2, 34, 'UNDO (Z)', false, !(isHuman() && phase === 'move' && turnUndo.length), '#f59e0b');

    // Status message (auto-wrapped cleanly!)
    rr(c, sx + 10, 446, sw - 20, 56, 8, 'rgba(34,20,13,0.88)', 'rgba(255,255,255,0.08)', 1);
    wrapTxt(c, hoverPt !== null && typeof hoverPt === 'number'
     ? `Point ${hoverPt} · ${Math.abs(board[hoverPt])} ${board[hoverPt] > 0 ? 'White' : board[hoverPt] < 0 ? 'Crimson' : 'Empty'}`
     : statusMsg, sx + sw / 2, 474, sw - 34, 15, 11, '#f3e5cf', 'center', 700);
   },
   key(code) {
    if (phase === 'over') return;
    if (code === 'Space') {
     if (phase === 'roll' && isHuman()) { startRoll(); return; }
     if (phase === 'move' && isHuman()) {
      const legal = getLegalMoves(turn, dice);
      if (selected !== null) {
       const opts = legal.filter(m => m.from === selected);
       if (opts.length) { executeMove(opts[0]); return; }
      } else {
       handleSelectOrMove(bar[turn] > 0 ? 'bar' : cursorPt);
       return;
      }
     }
    }
    if (code === 'KeyH') { showHint(); return; }
    if (code === 'KeyZ' || code === 'Backspace') { undoLastMove(); return; }
    if (!isHuman() || phase !== 'move') return;
    const legal = getLegalMoves(turn, dice);
    if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') {
     const froms = [...new Set(legal.map(m => m.from))];
     if (!froms.length) return;
     const dir = (code === 'ArrowRight' || code === 'ArrowDown') ? 1 : -1;
     if (selected === null) {
      const idx = froms.indexOf(cursorPt);
      const next = froms[(idx + dir + froms.length) % froms.length];
      cursorPt = typeof next === 'number' ? next : cursorPt;
      if (next === 'bar') selected = 'bar';
     } else {
      const tos = [...new Set(legal.filter(m => m.from === selected).map(m => m.to))];
      if (tos.length) {
       const idx = tos.indexOf(cursorPt);
       cursorPt = tos[(idx + dir + tos.length) % tos.length];
      }
     }
     g.fx('click');
    }
    if (code === 'Enter') {
     if (selected !== null) {
      const match = legal.find(m => m.from === selected && m.to === cursorPt) || legal.find(m => m.from === selected);
      if (match) executeMove(match);
     } else {
      handleSelectOrMove(bar[turn] > 0 ? 'bar' : cursorPt);
     }
    }
   },
   pointer(type, x, y) {
    if (type === 'move') { hoverPt = pointAt(x, y); return; }
    if (type !== 'down' || phase === 'over') return;
    const sx = 756, sw = 188;
    if (hitRect(x, y, sx + 10, 352, sw - 20, 42) || (phase === 'roll' && hitRect(x, y, sx + 10, 230, sw - 20, 108))) {
     if (phase === 'roll' && isHuman()) startRoll();
     return;
    }
    if (hitRect(x, y, sx + 10, 404, (sw - 28) / 2, 34)) { showHint(); return; }
    if (hitRect(x, y, sx + 18 + (sw - 28) / 2, 404, (sw - 28) / 2, 34)) { undoLastMove(); return; }
    const pt = pointAt(x, y);
    if (pt !== null) handleSelectOrMove(pt);
   }
  };
 }

 registerGame({
  id: 'backgammon',
  title: 'Royal Backgammon',
  cat: 'Strategy',
  counterpart: 'Backgammon',
  create: createBackgammon,
  description: 'Roll twin dice, race 15 checkers home across the 24-point mahogany board, hit lone enemy blots to the bar, and bear off first.',
  guide: 'Click checker & point,Space|Roll dice,← →|Cycle points,Enter|Move,H|Hint,Z|Undo',
  modes: ['vs AI', 'Fast Match'],
  modeDetails: [
   'Full 15-checker classic Backgammon against a tactical AI. Roll doubles for four moves and trap exposed blots.',
   'Quick 10-checker skirmish starting closer to the home board for rapid tactical battles and fast bear-offs.'
  ],
  couch: [
   'Take turns on one mahogany board. White races 24 → 1 and Crimson races 1 → 24. First to bear off all checkers wins.',
   'Click checker & target,Space|Roll dice,← →|Select,Enter|Move,Z|Undo'
  ],
  mastery: [
   'Roll doubles for four moves, build home-board primes, and knock lone opponent blots onto the center bar.',
   'Hit an opponent blot onto the center bar',
   'Bear off your first checker from your home board',
   'Defeat the AI in Royal Backgammon'
  ],
  playTips: 'Secure points with two or more checkers to form primes that block enemy movement. Avoid leaving lone blots in front of rival checkers, and prioritize re-entering from the bar before building home anchors.',
  aliases: 'backgammon tavla nardi dice board checker bear off blot mahogany classic tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyH', 'KeyZ'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#582e1a', '#2c150c', '#140905');
   h.rr(h.c, 64, 34, 472, 252, 14, '#3e1e11', '#d9a959', 3);
   h.rect(82, 48, 206, 224, '#113c2b');
   h.rect(312, 48, 206, 224, '#113c2b');
   h.rect(288, 48, 24, 224, '#2d150b');
   for (let i = 0; i < 6; i++) {
    const lx = 84 + i * 34, rx = 314 + i * 34;
    h.path([lx, 48, lx + 32, 48, lx + 16, 150], i % 2 ? '#8f242e' : '#e7d5b4');
    h.path([lx, 272, lx + 32, 272, lx + 16, 170], i % 2 ? '#e7d5b4' : '#8f242e');
    h.path([rx, 48, rx + 32, 48, rx + 16, 150], i % 2 ? '#8f242e' : '#e7d5b4');
    h.path([rx, 272, rx + 32, 272, rx + 16, 170], i % 2 ? '#e7d5b4' : '#8f242e');
   }
   for (let i = 0; i < 4; i++) h.dot(100, 62 + i * 24, 12, '#f8eedc');
   for (let i = 0; i < 3; i++) h.dot(236, 258 - i * 24, 12, '#dc2626');
   for (let i = 0; i < 4; i++) h.dot(466, 258 - i * 24, 12, '#f8eedc');
   for (let i = 0; i < 3; i++) h.dot(364, 62 + i * 24, 12, '#dc2626');
   h.place(255, 160 + h.float * 4, 1, -0.18 + h.tilt * 0.08, () => {
    h.rr(h.c, -22, -22, 44, 44, 9, '#fffdf5', '#cbd5e1', 2);
    for (const [dx, dy] of [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]]) h.dot(dx, dy, 4, '#1e293b');
   });
   h.place(350, 158 - h.float * 4, 1, 0.22 - h.tilt * 0.08, () => {
    h.rr(h.c, -22, -22, 44, 44, 9, '#fffdf5', '#cbd5e1', 2);
    for (const [dx, dy] of [[-10, -11], [10, -11], [-10, 0], [10, 0], [-10, 11], [10, 11]]) h.dot(dx, dy, 4, '#1e293b');
   });
  }
 });

 // =========================================================================
 // GAME 2: ZEN GO 9×9 (go)
 // =========================================================================
 function createGo(g) {
  const c = g.ctx;
  const N = g.mode === 1 ? 7 : 9;
  const local = g.mode === 2;
  const komi = N === 7 ? 3.5 : 5.5;

  let board = new Int8Array(N * N);
  let turn = 1; // 1 = Black (P1), -1 = White (AI or P2)
  let caps = { 1: 0, [-1]: 0 }; // captures scored BY each color
  let history = [];
  let prevHash = '';
  let lastMove = -1;
  let consecutivePasses = 0;
  let moveNum = 0;
  let showTerritory = false;
  let ripples = [];
  let hintIdx = -1;
  let tPulse = 0;
  let aiTimer = 0;
  let ended = false;
  let cursor = Math.floor(N / 2) * N + Math.floor(N / 2);
  let hoverIdx = -1;
  let invalidFlash = { idx: -1, t: 0, msg: '' };
  let score = 0;
  let medCap = false, medBig = false;
  let statusMsg = 'Black plays first — place on an intersection';

  const GOBAN = 466;
  const GX = 122, GY = 37;
  const PAD = 38;
  const STEP = (GOBAN - PAD * 2) / (N - 1);
  const STONE_R = Math.min(22, STEP * 0.46);
  const COLS = 'ABCDEFGHJ';

  const isHuman = () => local || turn === 1;
  const idxXY = i => [GX + PAD + (i % N) * STEP, GY + PAD + Math.floor(i / N) * STEP];
  const hashBoard = b => b.join('');

  function neighbors(i) {
   const r = Math.floor(i / N), col = i % N, out = [];
   if (r > 0) out.push(i - N);
   if (r < N - 1) out.push(i + N);
   if (col > 0) out.push(i - 1);
   if (col < N - 1) out.push(i + 1);
   return out;
  }

  function getGroup(b, start) {
   const color = b[start];
   const stones = [], libs = new Set(), seen = new Set([start]);
   const q = [start];
   while (q.length) {
    const u = q.pop();
    stones.push(u);
    for (const v of neighbors(u)) {
     if (b[v] === 0) libs.add(v);
     else if (b[v] === color && !seen.has(v)) { seen.add(v); q.push(v); }
    }
   }
   return { stones, libs };
  }

  function tryMove(b, idx, color, koHash) {
   if (idx < 0 || idx >= N * N || b[idx] !== 0) return null;
   const nb = b.slice();
   nb[idx] = color;
   const captured = [];
   const checked = new Set();
   for (const n of neighbors(idx)) {
    if (nb[n] === -color && !checked.has(n)) {
     const grp = getGroup(nb, n);
     for (const s of grp.stones) checked.add(s);
     if (grp.libs.size === 0) {
      for (const s of grp.stones) { nb[s] = 0; captured.push(s); }
     }
    }
   }
   if (captured.length === 0) {
    const selfGrp = getGroup(nb, idx);
    if (selfGrp.libs.size === 0) return { error: 'Suicide illegal' };
   }
   const h = hashBoard(nb);
   if (koHash && h === koHash) return { error: 'Ko rule violation' };
   return { nb, captured, hash: h };
  }

  function computeArea(b) {
   const owner = new Int8Array(N * N); // 1 black, -1 white, 0 neutral
   const visited = new Uint8Array(N * N);
   let bScore = 0, wScore = komi;
   for (let i = 0; i < N * N; i++) {
    if (b[i] === 1) { owner[i] = 1; bScore++; }
    else if (b[i] === -1) { owner[i] = -1; wScore++; }
   }
   for (let i = 0; i < N * N; i++) {
    if (b[i] !== 0 || visited[i]) continue;
    const region = [], q = [i];
    visited[i] = 1;
    let touchB = false, touchW = false;
    while (q.length) {
     const u = q.pop();
     region.push(u);
     for (const v of neighbors(u)) {
      if (b[v] === 1) touchB = true;
      else if (b[v] === -1) touchW = true;
      else if (!visited[v]) { visited[v] = 1; q.push(v); }
     }
    }
    if (touchB && !touchW) {
     for (const u of region) { owner[u] = 1; bScore++; }
    } else if (touchW && !touchB) {
     for (const u of region) { owner[u] = -1; wScore++; }
    }
   }
   // Soft influence estimation for mid-game territory preview
   const est = new Int8Array(owner);
   for (let i = 0; i < N * N; i++) {
    if (est[i] !== 0) continue;
    let inf = 0;
    const r0 = Math.floor(i / N), c0 = i % N;
    for (let j = 0; j < N * N; j++) {
     if (b[j] === 0) continue;
     const d = Math.abs(Math.floor(j / N) - r0) + Math.abs((j % N) - c0);
     if (d <= 3) inf += b[j] / (d * d);
    }
    if (inf > 0.65) est[i] = 1;
    else if (inf < -0.65) est[i] = -1;
   }
   return { bScore, wScore, owner, est };
  }

  function isOwnEye(b, idx, color) {
   const nbs = neighbors(idx);
   if (nbs.some(n => b[n] !== color)) return false;
   // Check diagonals to avoid false eyes
   const r = Math.floor(idx / N), col = idx % N;
   let enemyDiag = 0, totalDiag = 0;
   for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const nr = r + dr, nc = col + dc;
    if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
     totalDiag++;
     if (b[nr * N + nc] === -color) enemyDiag++;
    }
   }
   return totalDiag < 4 ? enemyDiag === 0 : enemyDiag <= 1;
  }

  function chooseAIMove(color) {
   const curArea = computeArea(board);
   let bestIdx = -1, bestVal = 4; // threshold to pass if nothing worthwhile
   const mid = (N - 1) / 2;

   for (let i = 0; i < N * N; i++) {
    if (board[i] !== 0) continue;
    if (isOwnEye(board, i, color)) continue;
    const res = tryMove(board, i, color, prevHash);
    if (!res || res.error) continue;
    const nb = res.nb;
    const selfGrp = getGroup(nb, i);
    let v = 0;
    // Captures!
    if (res.captured.length > 0) v += 95 * res.captured.length;
    // Avoid self-atari unless capturing
    if (selfGrp.libs.size === 1 && res.captured.length === 0) v -= 75;
    else if (selfGrp.libs.size === 2) v += 6;
    else v += Math.min(selfGrp.libs.size, 5) * 4;

    // Save friendly groups in atari
    for (const n of neighbors(i)) {
     if (board[n] === color) {
      const oldG = getGroup(board, n);
      if (oldG.libs.size === 1 && selfGrp.libs.size >= 2) v += 72 * oldG.stones.length;
      else if (oldG.libs.size === 2 && selfGrp.libs.size >= 3) v += 16;
     } else if (board[n] === -color && nb[n] === -color) {
      const eG = getGroup(nb, n);
      if (eG.libs.size === 1) v += 44 * eG.stones.length;
      else if (eG.libs.size === 2) v += 15;
     }
    }

    // Territory & influence gain
    const nextArea = computeArea(nb);
    const diffBefore = color === -1 ? (curArea.wScore - curArea.bScore) : (curArea.bScore - curArea.wScore);
    const diffAfter = color === -1 ? (nextArea.wScore - nextArea.bScore) : (nextArea.bScore - nextArea.wScore);
    v += (diffAfter - diffBefore) * 14;

    // Opening shape preference (3rd line & star points)
    const r = Math.floor(i / N), col = i % N;
    const edgeDist = Math.min(r, N - 1 - r, col, N - 1 - col);
    if (moveNum < 14) {
     if (edgeDist === 2) v += 14;
     else if (edgeDist === 1) v += 5;
     else if (edgeDist === 0) v -= 12;
     v += Math.max(0, 6 - (Math.abs(r - mid) + Math.abs(col - mid)));
    } else if (edgeDist === 0 && res.captured.length === 0 && v < 18) {
     v -= 6;
    }

    // Small contact / fight bonus near recent stones
    if (lastMove >= 0) {
     const dr = Math.abs(Math.floor(lastMove / N) - r), dc = Math.abs((lastMove % N) - col);
     if (dr + dc <= 2) v += 8;
    }

    v += (gameRoll() - 0.5) * 3.5;
    if (v > bestVal) { bestVal = v; bestIdx = i; }
   }

   // If opponent just passed and AI is already winning comfortably, pass to conclude!
   if (consecutivePasses === 1) {
    const lead = color === -1 ? (curArea.wScore - curArea.bScore) : (curArea.bScore - curArea.wScore);
    if (lead > 0 && bestVal < 36) return -1;
    if (moveNum > N * N * 0.55 && bestVal < 26) return -1;
   }
   return bestIdx;
  }

  function updateScoreLive() {
   if (local) return;
   const a = computeArea(board);
   score = Math.max(0, Math.round(120 + (a.bScore - a.wScore) * 22 + caps[1] * 55));
   g.score(score);
  }

  function finishGame() {
   ended = true;
   const a = computeArea(board);
   const blackWins = a.bScore > a.wScore;
   const diff = Math.abs(a.bScore - a.wScore).toFixed(1);
   if (!local && blackWins) {
    if (a.bScore - a.wScore >= 5 && !medBig) { medBig = true; g.medal(1); }
    g.medal(2);
    score = Math.max(score, Math.round(500 + (a.bScore - a.wScore) * 35 + caps[1] * 60));
    g.score(score);
   }
   victoryFanfare(g, GX + GOBAN / 2, GY + GOBAN / 2, blackWins ? '#fde047' : '#e2e8f0', local || blackWins);
   const title = local ? (blackWins ? 'Black Wins!' : 'White Wins!') : (blackWins ? 'Victory on the Goban!' : 'White AI Wins');
   g.over(title, `Black ${a.bScore.toFixed(1)} vs White ${a.wScore.toFixed(1)} (Komi ${komi}) · Margin +${diff}`);
  }

  function playAt(idx) {
   if (ended) return;
   const res = tryMove(board, idx, turn, prevHash);
   if (!res) return;
   if (res.error) {
    invalidFlash = { idx, t: 0.65, msg: res.error };
    g.fx('hit');
    const [x, y] = idxXY(idx);
    g.popup(x, y - 16, res.error, '#f87171');
    return;
   }
   history.push({ board: board.slice(), caps: { ...caps }, prevHash, lastMove, turn, consecutivePasses });
   prevHash = hashBoard(board);
   board = res.nb;
   lastMove = idx;
   hintIdx = -1;
   consecutivePasses = 0;
   moveNum++;
   const [x, y] = idxXY(idx);
   ripples.push({ x, y, t: 0, dur: 0.42, col: turn === 1 ? '#fde047' : '#ffffff' });
   g.ring?.(x, y, turn === 1 ? '#fde047' : '#f8fafc', STONE_R * 2.4);

   if (res.captured.length > 0) {
    caps[turn] += res.captured.length;
    g.fx('score');
    g.shake(3.5);
    g.hitstop?.(0.03);
    g.chord?.([60, 67, 72], 0.24, 'triangle', 0.14);
    for (const s of res.captured) {
     const [cx, cy] = idxXY(s);
     g.burst(cx, cy, turn === 1 ? '#f8fafc' : '#334155', 12);
     g.ring?.(cx, cy, '#fde047', 42);
    }
    g.popup(x, y - 20, `Captured ${res.captured.length}!`, '#fde047');
    if (turn === 1 && !local) {
     if (!medCap) { medCap = true; g.medal(0); }
     if (caps[1] >= 5 && !medBig) { medBig = true; g.medal(1); }
    }
   } else {
    g.fx('tap');
    g.note?.(turn === 1 ? 52 : 57, 0.06, 'triangle', 0.14);
   }

   turn = -turn;
   updateScoreLive();
   if (!isHuman()) {
    statusMsg = 'White AI contemplating...';
    aiTimer = 0.36;
   } else {
    statusMsg = (local ? (turn === 1 ? 'Black' : 'White') : 'Your (Black)') + ' turn';
   }
  }

  function doPass() {
   if (ended) return;
   history.push({ board: board.slice(), caps: { ...caps }, prevHash, lastMove, turn, consecutivePasses });
   consecutivePasses++;
   hintIdx = -1;
   g.fx('click');
   g.note?.(50, 0.1, 'sine', 0.1);
   g.popup(GX + GOBAN / 2, GY + 34, (turn === 1 ? 'Black' : 'White') + ' Passed', '#cbd5e1');
   if (consecutivePasses >= 2) {
    finishGame();
    return;
   }
   turn = -turn;
   if (!isHuman()) {
    statusMsg = 'White AI considering pass...';
    aiTimer = 0.42;
   } else {
    statusMsg = (local ? (turn === 1 ? 'Black' : 'White') : 'Black') + ' turn — Pass again to score';
   }
  }

  function doUndo() {
   if (ended || !history.length) return;
   const steps = (!local && history.length >= 2 && isHuman()) ? 2 : 1;
   let snap = null;
   for (let k = 0; k < steps && history.length; k++) snap = history.pop();
   if (!snap) return;
   board = snap.board;
   caps = snap.caps;
   prevHash = snap.prevHash;
   lastMove = snap.lastMove;
   turn = snap.turn;
   consecutivePasses = snap.consecutivePasses;
   moveNum = Math.max(0, moveNum - steps);
   hintIdx = -1;
   statusMsg = 'Move undone';
   g.fx('click');
  }

  function triggerHint() {
   if (ended || !isHuman()) return;
   hintIdx = chooseAIMove(turn);
   g.fx('click');
   if (hintIdx >= 0) {
    cursor = hintIdx;
    const colCh = COLS[hintIdx % N], rowNum = N - Math.floor(hintIdx / N);
    statusMsg = `Suggested play: ${colCh}${rowNum}`;
   } else {
    statusMsg = 'Board settled — consider Passing (P)!';
   }
  }

  function intersectAt(mx, my) {
   const col = Math.round((mx - (GX + PAD)) / STEP);
   const row = Math.round((my - (GY + PAD)) / STEP);
   if (col < 0 || col >= N || row < 0 || row >= N) return -1;
   const [x, y] = idxXY(row * N + col);
   return hitCirc(mx, my, x, y, STEP * 0.48) ? row * N + col : -1;
  }

  return {
   update(dt) {
    tPulse += dt;
    for (let i = ripples.length - 1; i >= 0; i--) {
     ripples[i].t += dt;
     if (ripples[i].t >= ripples[i].dur) ripples.splice(i, 1);
    }
    if (invalidFlash.t > 0) invalidFlash.t = Math.max(0, invalidFlash.t - dt);
    if (ended) return;
    if (!isHuman()) {
     aiTimer -= dt;
     if (aiTimer <= 0) {
      const mv = chooseAIMove(-1);
      if (mv < 0) doPass();
      else playAt(mv);
     }
    }
   },
   draw() {
    woodBg(c, '#291e14', '#18120c', '#0d0907');
    const pulse = 0.55 + 0.45 * Math.sin(tPulse * 5.5);

    // Rich Kaya-wood Goban with thick lacquer bevel
    rr(c, GX + 6, GY + 10, GOBAN, GOBAN, 10, 'rgba(0,0,0,0.52)');
    const kGrad = c.createLinearGradient(GX, GY, GX + GOBAN, GY + GOBAN);
    kGrad.addColorStop(0, '#e8c47c');
    kGrad.addColorStop(0.5, '#d6a959');
    kGrad.addColorStop(1, '#bd8c3d');
    rr(c, GX, GY, GOBAN, GOBAN, 10, kGrad, '#6b471d', 2.8);
    rr(c, GX + 3, GY + 3, GOBAN - 6, GOBAN - 6, 8, null, 'rgba(255,244,210,0.28)', 1);
    c.save();
    for (let i = 0; i < 28; i++) {
     const ly = GY + 10 + i * 16.5;
     c.strokeStyle = i % 2 ? 'rgba(115,72,22,0.08)' : 'rgba(255,240,200,0.06)';
     c.lineWidth = 1.4;
     c.beginPath(); c.moveTo(GX + 4, ly); c.lineTo(GX + GOBAN - 4, ly + Math.sin(i * 0.9) * 3.5); c.stroke();
    }
    c.restore();

    // Ink Grid
    c.strokeStyle = '#2a1a0a';
    c.lineWidth = 1.35;
    for (let i = 0; i < N; i++) {
     const pos = PAD + i * STEP;
     c.beginPath(); c.moveTo(GX + PAD, GY + pos); c.lineTo(GX + GOBAN - PAD, GY + pos); c.stroke();
     c.beginPath(); c.moveTo(GX + pos, GY + PAD); c.lineTo(GX + pos, GY + GOBAN - PAD); c.stroke();
     txt(c, COLS[i], GX + pos, GY + 16, 11, '#583816', 'center', 700);
     txt(c, String(N - i), GX + 16, GY + pos, 11, '#583816', 'center', 700);
    }

    // Star points (Hoshi)
    const stars = N === 9
     ? [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]]
     : [[2, 2], [4, 2], [3, 3], [2, 4], [4, 4]];
    for (const [sc, sr] of stars) {
     const [sx, sy] = idxXY(sr * N + sc);
     c.beginPath(); c.arc(sx, sy, 4.2, 0, TAU); c.fillStyle = '#261709'; c.fill();
    }

    // Territory Estimation Overlay
    const area = computeArea(board);
    if (showTerritory) {
     for (let i = 0; i < N * N; i++) {
      if (board[i] !== 0 || area.est[i] === 0) continue;
      const [x, y] = idxXY(i);
      const isB = area.est[i] === 1;
      rr(c, x - 7, y - 7, 14, 14, 3, isB ? 'rgba(15,23,42,0.74)' : 'rgba(255,255,255,0.82)', isB ? '#94a3b8' : '#334155', 1.2);
     }
    }

    // Stone Placement Zen Ripples
    for (const rp of ripples) {
     const u = clamp(rp.t / rp.dur, 0, 1);
     c.save();
     c.globalAlpha = (1 - u) * 0.72;
     c.beginPath(); c.arc(rp.x, rp.y, STONE_R * (0.9 + u * 1.45), 0, TAU);
     c.lineWidth = 2.6 * (1 - u * 0.5);
     c.strokeStyle = rp.col;
     c.stroke();
     c.restore();
    }

    // Detect stones currently in Atari (1 liberty) for subtle clarity pulse
    const inAtari = new Uint8Array(N * N);
    const seenAt = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) {
     if (board[i] === 0 || seenAt[i]) continue;
     const grp = getGroup(board, i);
     for (const s of grp.stones) {
      seenAt[s] = 1;
      if (grp.libs.size === 1) inAtari[s] = 1;
     }
    }

    // Draw Stones
    for (let i = 0; i < N * N; i++) {
     if (board[i] === 0) continue;
     const [x, y] = idxXY(i);
     const isB = board[i] === 1;
     if (inAtari[i]) {
      c.beginPath(); c.arc(x, y, STONE_R + 3, 0, TAU);
      c.strokeStyle = `rgba(239,68,68,${0.35 + pulse * 0.5})`; c.lineWidth = 2.2; c.stroke();
     }
     glossDisc(c, x, y, STONE_R, isB ? '#475569' : '#ffffff', isB ? '#0f172a' : '#d5dce4', isB ? '#64748b' : '#94a3b8');
     if (i === lastMove) {
      c.beginPath(); c.arc(x, y, STONE_R * 0.42, 0, TAU);
      c.lineWidth = 2.2;
      c.strokeStyle = isB ? '#fde047' : '#dc2626';
      c.stroke();
     }
    }

    // Hint Intersection Glow
    if (hintIdx >= 0 && board[hintIdx] === 0) {
     const [hx, hy] = idxXY(hintIdx);
     c.beginPath(); c.arc(hx, hy, STONE_R * (0.85 + pulse * 0.2), 0, TAU);
     c.fillStyle = 'rgba(74,222,128,0.28)'; c.fill();
     c.lineWidth = 2.6; c.strokeStyle = '#4ade80'; c.stroke();
    }

    // Ghost Hover / Cursor Preview
    const targetIdx = hoverIdx >= 0 ? hoverIdx : cursor;
    if (isHuman() && !ended && targetIdx >= 0 && board[targetIdx] === 0) {
     const [x, y] = idxXY(targetIdx);
     c.save();
     c.globalAlpha = 0.48;
     glossDisc(c, x, y, STONE_R, turn === 1 ? '#475569' : '#ffffff', turn === 1 ? '#0f172a' : '#d5dce4', '#fde047');
     c.restore();
    }

    if (invalidFlash.t > 0 && invalidFlash.idx >= 0) {
     const [x, y] = idxXY(invalidFlash.idx);
     c.strokeStyle = '#ef4444'; c.lineWidth = 3;
     c.beginPath(); c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); c.stroke();
    }

    // Right Zen Panel (x=622..934)
    const sx = 622, sw = 312;
    rr(c, sx, 37, sw, 466, 14, 'rgba(19,14,10,0.92)', 'rgba(213,169,91,0.34)', 1.5);
    txt(c, `ZEN GO ${N}×${N}`, sx + sw / 2, 64, 18, '#e6c278', 'center', 900);
    txt(c, `Chinese Area Rules · Komi +${komi}`, sx + sw / 2, 83, 11, '#b5a084', 'center', 700);

    // Black & White Bowls / Cards
    hudCard(c, sx + 16, 100, sw - 32, 66, local ? 'BLACK (PLAYER 1)' : 'BLACK (YOU)', `${area.bScore.toFixed(1)} pts`, `Captures: ${caps[1]}`, '#f8fafc', turn === 1);
    glossDisc(c, sx + sw - 38, 120, 11, '#475569', '#0f172a', '#94a3b8');

    hudCard(c, sx + 16, 174, sw - 32, 66, local ? 'WHITE (PLAYER 2)' : 'WHITE (AI)', `${area.wScore.toFixed(1)} pts`, `Captures: ${caps[-1]}`, '#e6c278', turn === -1);
    glossDisc(c, sx + sw - 38, 194, 11, '#ffffff', '#cbd5e1', '#64748b');

    // Live Area Balance Bar
    const totArea = Math.max(1, area.bScore + area.wScore);
    const bFrac = clamp(area.bScore / totArea, 0.08, 0.92);
    rr(c, sx + 16, 250, sw - 32, 10, 5, '#e2e8f0', 'rgba(213,169,91,0.45)', 1);
    rr(c, sx + 16, 250, (sw - 32) * bFrac, 10, 5, '#334155');
    c.strokeStyle = '#fde047'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sx + sw / 2, 248); c.lineTo(sx + sw / 2, 262); c.stroke();

    // Move & Status Box
    rr(c, sx + 16, 270, sw - 32, 60, 10, 'rgba(34,24,16,0.88)', 'rgba(255,255,255,0.08)', 1);
    txt(c, `Move #${moveNum} · ${consecutivePasses ? '1 Pass Recorded' : 'Red halo = Atari (1 liberty)'}`, sx + sw / 2, 287, 10.5, '#e6c278', 'center', 700);
    wrapTxt(c, statusMsg, sx + sw / 2, 311, sw - 46, 13, 11, '#d6c7b2', 'center', 600);

    // Controls
    tableBtn(c, sx + 16, 344, sw - 32, 38, showTerritory ? 'TERRITORY OVERLAY: ON (T)' : 'TERRITORY OVERLAY: OFF (T)', showTerritory, false, '#38bdf8');
    const bw3 = (sw - 48) / 3;
    tableBtn(c, sx + 16, 394, bw3, 38, 'PASS (P)', false, !isHuman() || ended, '#e6b85c');
    tableBtn(c, sx + 24 + bw3, 394, bw3, 38, 'HINT (H)', false, !isHuman() || ended, '#4ade80');
    tableBtn(c, sx + 32 + bw3 * 2, 394, bw3, 38, 'UNDO (Z)', false, !history.length || ended, '#f59e0b');
    txt(c, 'Two consecutive passes score the goban', sx + sw / 2, 456, 11, '#9d8a72', 'center', 600);
    txt(c, 'Click intersection · Arrows + Enter · H Hint', sx + sw / 2, 476, 10, '#7c6a55', 'center', 600);
   },
   key(code) {
    if (ended) return;
    if (code === 'KeyT') { showTerritory = !showTerritory; g.fx('click'); return; }
    if (code === 'KeyP' && isHuman()) { doPass(); return; }
    if (code === 'KeyH' && isHuman()) { triggerHint(); return; }
    if (code === 'KeyZ' && isHuman()) { doUndo(); return; }
    const r = Math.floor(cursor / N), col = cursor % N;
    if (code === 'ArrowUp' && r > 0) cursor -= N;
    else if (code === 'ArrowDown' && r < N - 1) cursor += N;
    else if (code === 'ArrowLeft' && col > 0) cursor -= 1;
    else if (code === 'ArrowRight' && col < N - 1) cursor += 1;
    else if ((code === 'Enter' || code === 'Space') && isHuman()) playAt(cursor);
   },
   pointer(type, x, y) {
    if (type === 'move') { hoverIdx = intersectAt(x, y); return; }
    if (type !== 'down' || ended) return;
    const sx = 622, sw = 312, bw3 = (sw - 48) / 3;
    if (hitRect(x, y, sx + 16, 344, sw - 32, 38)) { showTerritory = !showTerritory; g.fx('click'); return; }
    if (hitRect(x, y, sx + 16, 394, bw3, 38)) { if (isHuman()) doPass(); return; }
    if (hitRect(x, y, sx + 24 + bw3, 394, bw3, 38)) { if (isHuman()) triggerHint(); return; }
    if (hitRect(x, y, sx + 32 + bw3 * 2, 394, bw3, 38)) { if (isHuman()) doUndo(); return; }
    if (!isHuman()) return;
    const idx = intersectAt(x, y);
    if (idx >= 0) { cursor = idx; playAt(idx); }
   }
  };
 }

 registerGame({
  id: 'go',
  title: 'Zen Go 9×9',
  cat: 'Strategy',
  counterpart: 'Go / Baduk',
  create: createGo,
  description: 'Surround territory and capture rival groups on a kaya-wood goban with authentic liberty flood-fill, Ko protection, and Chinese area scoring.',
  guide: 'Click intersection,Arrows|Cursor,Enter / Space|Place stone,T|Territory overlay,P|Pass,Z|Undo',
  modes: ['9×9 vs AI', '7×7 Blitz'],
  modeDetails: [
   'Classic 9×9 Go against a liberty-aware AI with 5.5 komi and toggleable live territory estimation.',
   'Fast 7×7 tactical goban with 3.5 komi where every stone triggers immediate close-quarters combat.'
  ],
  couch: [
   'Take turns placing Black and White stones on a 9×9 kaya-wood goban. Two consecutive passes score the board.',
   'Click intersection,Arrows|Cursor,Enter|Place,T|Territory,P|Pass,Z|Undo'
  ],
  mastery: [
   'Surround enemy groups to cut off their final liberty, protect two eyes, and pass when borders settle.',
   'Capture an enemy stone or group',
   'Capture 5+ stones or win by a 5+ point margin',
   'Defeat the AI in Zen Go'
  ],
  playTips: 'Groups with two separate eyes can never be captured. Watch for stones down to a single liberty (atari) and toggle the Territory overlay (T) to judge whether to invade or pass.',
  aliases: 'go baduk weiqi goban stones territory capture atari ko kaya board strategy',
  soundBank: 6,
  controller: ['Space', 'KeyT', 'KeyP', 'KeyZ'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#3b2817', '#1e130a', '#0f0905');
   h.rr(h.c, 152, 22, 296, 276, 12, '#d8ac5e', '#6f481b', 3);
   for (let i = 0; i < 9; i++) {
    const x = 180 + i * 30, y = 44 + i * 29;
    h.line(180, y, 420, y, '#34200c', 1.4);
    h.line(x, 44, x, 276, '#34200c', 1.4);
   }
   for (const [cx, cy] of [[240, 102], [360, 102], [300, 160], [240, 218], [360, 218]]) h.dot(cx, cy, 3.5, '#2b1808');
   const blacks = [[240, 102], [270, 102], [270, 131], [300, 160], [330, 160], [240, 189], [360, 131]];
   const whites = [[300, 102], [300, 131], [330, 131], [270, 160], [270, 189], [330, 189], [360, 160]];
   for (const [x, y] of blacks) {
    h.dot(x + 2, y + 3, 13, 'rgba(0,0,0,0.4)');
    h.dot(x, y, 13, '#111827');
    h.dot(x - 4, y - 4, 3.5, '#64748b');
   }
   for (const [x, y] of whites) {
    h.dot(x + 2, y + 3, 13, 'rgba(0,0,0,0.35)');
    h.dot(x, y, 13, '#f8fafc');
    h.dot(x - 4, y - 4, 3.5, '#ffffff');
   }
   h.sparkle(300, 160 + h.float * 2, 9, '#fde047');
  }
 });

 // =========================================================================
 // GAME 3: PEBBLE PIT (mancala)
 // =========================================================================
 function createMancala(g) {
  const c = g.ctx;
  const masterAI = g.mode === 1, local = g.mode === 2;

  const GEM_COLORS = [
   ['#6ee7b7', '#059669'], // emerald
   ['#fde047', '#ca8a04'], // amber
   ['#7dd3fc', '#0284c7'], // sapphire
   ['#fda4af', '#e11d48'], // ruby
   ['#d8b4fe', '#7c3aed'], // amethyst
   ['#5eead4', '#0d9488']  // turquoise
  ];

  // 14 pits: 0..5 = P1 bottom (L->R), 6 = P1 Store (Right), 7..12 = P2 top (R->L), 13 = P2 Store (Left)
  const pits = Array.from({ length: 14 }, () => []);
  let pebbleId = 0;
  for (let i = 0; i < 14; i++) {
   if (i === 6 || i === 13) continue;
   for (let k = 0; k < 4; k++) {
    pits[i].push({
     id: pebbleId++,
     col: GEM_COLORS[(i * 3 + k) % GEM_COLORS.length],
     ox: rand(-15, 15),
     oy: rand(-14, 14)
    });
   }
  }

  let turn = 0; // 0 = P1 (bottom, 0..5), 1 = P2 / AI (top, 7..12)
  let cursor = 2; // 0..5 relative pit index
  let hoverPit = -1;
  let hintPit = -1;
  let sowing = null; // { side, hand: [...], curIdx, timer, step, srcIdx }
  let flying = []; // { sx, sy, tx, ty, t, dur, col }
  let aiWait = 0;
  let ended = false;
  let extraEarned = false, capEarned = false;
  let score = 0;
  let statusMsg = 'Pick any lower pit to sow counter-clockwise';

  const BX = 48, BY = 114, BW = 864, BH = 324;
  const isHuman = () => local || turn === 0;

  function pitCenter(idx) {
   if (idx === 6) return [BX + BW - 66, BY + BH / 2];
   if (idx === 13) return [BX + 66, BY + BH / 2];
   if (idx >= 0 && idx <= 5) return [BX + 172 + idx * 104, BY + BH - 84];
   // 7..12 run right-to-left along top row
   return [BX + 172 + (12 - idx) * 104, BY + 84];
  }

  function pitCounts() { return pits.map(p => p.length); }

  function simSow(counts, side, pitIdx) {
   const a = counts.slice();
   let hand = a[pitIdx];
   if (hand <= 0) return null;
   a[pitIdx] = 0;
   const myStore = side === 0 ? 6 : 13;
   const oppStore = side === 0 ? 13 : 6;
   let idx = pitIdx;
   while (hand > 0) {
    idx = (idx + 1) % 14;
    if (idx === oppStore) continue;
    a[idx]++;
    hand--;
   }
   let extra = idx === myStore;
   let captured = 0;
   const onMySide = side === 0 ? (idx >= 0 && idx <= 5) : (idx >= 7 && idx <= 12);
   if (!extra && onMySide && a[idx] === 1) {
    const opp = 12 - idx;
    if (a[opp] > 0) {
     captured = a[opp] + 1;
     a[myStore] += captured;
     a[idx] = 0;
     a[opp] = 0;
    }
   }
   let sum0 = 0, sum1 = 0;
   for (let i = 0; i < 6; i++) sum0 += a[i];
   for (let i = 7; i < 13; i++) sum1 += a[i];
   let over = false;
   if (sum0 === 0 || sum1 === 0) {
    a[6] += sum0; a[13] += sum1;
    for (let i = 0; i < 6; i++) a[i] = 0;
    for (let i = 7; i < 13; i++) a[i] = 0;
    over = true;
   }
   return { a, nextSide: extra ? side : 1 - side, extra, captured, lastIdx: idx, over };
  }

  function evalCounts(a) {
   let s0 = 0, s1 = 0;
   for (let i = 0; i < 6; i++) s0 += a[i];
   for (let i = 7; i < 13; i++) s1 += a[i];
   return (a[13] - a[6]) * 12 + (s1 - s0) * 2.2;
  }

  function alphabeta(a, side, depth, alpha, beta) {
   let sum0 = 0, sum1 = 0;
   for (let i = 0; i < 6; i++) sum0 += a[i];
   for (let i = 7; i < 13; i++) sum1 += a[i];
   if (depth === 0 || sum0 === 0 || sum1 === 0) return evalCounts(a);
   const start = side === 0 ? 0 : 7;
   const maximizing = side === 1;
   if (maximizing) {
    let best = -1e9;
    for (let i = start; i < start + 6; i++) {
     if (a[i] === 0) continue;
     const res = simSow(a, side, i);
     const v = alphabeta(res.a, res.nextSide, res.nextSide === side ? depth : depth - 1, alpha, beta);
     if (v > best) best = v;
     if (best > alpha) alpha = best;
     if (beta <= alpha) break;
    }
    return best;
   } else {
    let best = 1e9;
    for (let i = start; i < start + 6; i++) {
     if (a[i] === 0) continue;
     const res = simSow(a, side, i);
     const v = alphabeta(res.a, res.nextSide, res.nextSide === side ? depth : depth - 1, alpha, beta);
     if (v < best) best = v;
     if (best < beta) beta = best;
     if (beta <= alpha) break;
    }
    return best;
   }
  }

  function chooseBestPit(side, depth) {
   const a = pitCounts();
   const start = side === 0 ? 0 : 7;
   let bestPit = -1, bestVal = side === 1 ? -1e9 : 1e9;
   for (let i = start; i < start + 6; i++) {
    if (a[i] === 0) continue;
    const res = simSow(a, side, i);
    const v = alphabeta(res.a, res.nextSide, depth - 1, -1e9, 1e9) + (depth <= 2 ? (gameRoll() - 0.5) * 8 : (gameRoll() - 0.5) * 0.4);
    if (side === 1 ? v > bestVal : v < bestVal) { bestVal = v; bestPit = i; }
   }
   return bestPit;
  }

  function updateScoreLive() {
   if (local) return;
   score = Math.max(0, pits[6].length * 25 + Math.max(0, pits[6].length - pits[13].length) * 15);
   g.score(score);
  }

  function startSow(pitIdx) {
   if (ended || sowing) return;
   const valid = turn === 0 ? (pitIdx >= 0 && pitIdx <= 5) : (pitIdx >= 7 && pitIdx <= 12);
   if (!valid || pits[pitIdx].length === 0) return;
   const hand = pits[pitIdx].splice(0);
   hintPit = -1;
   sowing = { side: turn, hand, curIdx: pitIdx, timer: 0.02, step: 0, lastIdx: pitIdx };
   g.fx('click');
  }

  function finishSow(lastIdx, side) {
   const myStore = side === 0 ? 6 : 13;
   const onMySide = side === 0 ? (lastIdx >= 0 && lastIdx <= 5) : (lastIdx >= 7 && lastIdx <= 12);
   let extra = lastIdx === myStore;

   if (!extra && onMySide && pits[lastIdx].length === 1) {
    const opp = 12 - lastIdx;
    if (pits[opp].length > 0) {
     const capturedCnt = pits[opp].length + 1;
     const [sx, sy] = pitCenter(opp);
     const [tx, ty] = pitCenter(myStore);
     const grabbed = pits[opp].splice(0).concat(pits[lastIdx].splice(0));
     for (const p of grabbed) {
      p.ox = rand(-22, 22); p.oy = rand(-78, 78);
      pits[myStore].push(p);
      flying.push({ sx, sy, tx, ty, t: 0, dur: 0.28, col: p.col });
     }
     g.fx('score');
     g.shake(4.5);
     g.hitstop?.(0.035);
     g.ring?.(sx, sy, '#fde047', 64);
     g.ring?.(tx, ty, '#fde047', 86);
     g.chord?.([60, 64, 67, 72], 0.28, 'triangle', 0.14);
     g.burst(tx, ty, '#fde047', 24);
     g.popup(tx, ty - 28, `CAPTURE +${capturedCnt}!`, '#fde047');
     if (side === 0 && !local && !capEarned) { capEarned = true; g.medal(1); }
    }
   }

   if (extra) {
    const [tx, ty] = pitCenter(myStore);
    g.fx('score');
    g.ring?.(tx, ty, '#86efac', 72);
    g.chord?.([64, 69, 76], 0.22, 'sine', 0.13);
    g.burst(tx, ty, '#86efac', 16);
    g.popup(tx, ty - 34, 'EXTRA TURN!', '#86efac');
    if (side === 0 && !local && !extraEarned) { extraEarned = true; g.medal(0); }
   }

   // Check end condition
   let sum0 = 0, sum1 = 0;
   for (let i = 0; i < 6; i++) sum0 += pits[i].length;
   for (let i = 7; i < 13; i++) sum1 += pits[i].length;
   if (sum0 === 0 || sum1 === 0) {
    for (let i = 0; i < 6; i++) {
     for (const p of pits[i].splice(0)) { p.ox = rand(-22, 22); p.oy = rand(-78, 78); pits[6].push(p); }
    }
    for (let i = 7; i < 13; i++) {
     for (const p of pits[i].splice(0)) { p.ox = rand(-22, 22); p.oy = rand(-78, 78); pits[13].push(p); }
    }
    ended = true;
    const p1 = pits[6].length, p2 = pits[13].length;
    updateScoreLive();
    if (!local && p1 > p2) {
     score += 450 + (p1 - p2) * 20;
     g.score(score);
     g.medal(2);
    }
    victoryFanfare(g, 480, 276, p1 >= p2 ? '#6ee7b7' : '#fb7185', local || p1 >= p2);
    const title = p1 === p2 ? 'Draw Match!' : local ? (p1 > p2 ? 'Player 1 Wins!' : 'Player 2 Wins!') : (p1 > p2 ? 'You Win Pebble Pit!' : 'AI Wins');
    g.over(title, `Final Stores: ${local ? 'P1' : 'You'} ${p1} — ${local ? 'P2' : 'AI'} ${p2}`);
    return;
   }

   updateScoreLive();
   turn = extra ? side : 1 - side;
   if (!isHuman()) {
    statusMsg = extra ? 'AI earned an extra turn!' : 'AI evaluating pits...';
    aiWait = 0.45;
   } else {
    statusMsg = extra ? 'Extra turn! Sow again!' : (local ? (turn === 0 ? 'Player 1 (Bottom)' : 'Player 2 (Top)') : 'Your') + ' turn — pick a pit';
    // Snap keyboard cursor to a non-empty pit on active side
    const base = turn === 0 ? 0 : 7;
    if (pits[base + cursor].length === 0) {
     for (let k = 0; k < 6; k++) if (pits[base + k].length > 0) { cursor = k; break; }
    }
   }
  }

  function pitAt(mx, my) {
   for (let i = 0; i < 14; i++) {
    if (i === 6 || i === 13) continue;
    const [px, py] = pitCenter(i);
    if (hitCirc(mx, my, px, py, 44)) return i;
   }
   return -1;
  }

  return {
   update(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
     flying[i].t += dt;
     if (flying[i].t >= flying[i].dur) flying.splice(i, 1);
    }
    if (sowing) {
     sowing.timer -= dt;
     if (sowing.timer <= 0) {
      const oppStore = sowing.side === 0 ? 13 : 6;
      let nextIdx = (sowing.curIdx + 1) % 14;
      if (nextIdx === oppStore) nextIdx = (nextIdx + 1) % 14;
      const [sx, sy] = pitCenter(sowing.curIdx);
      const [tx, ty] = pitCenter(nextIdx);
      const peb = sowing.hand.pop();
      const isStore = nextIdx === 6 || nextIdx === 13;
      peb.ox = rand(isStore ? -22 : -17, isStore ? 22 : 17);
      peb.oy = rand(isStore ? -82 : -16, isStore ? 82 : 16);
      pits[nextIdx].push(peb);
      flying.push({ sx, sy, tx: tx + peb.ox, ty: ty + peb.oy, t: 0, dur: 0.13, col: peb.col });
      g.ring?.(tx, ty, peb.col[0], 26);
      sowing.curIdx = nextIdx;
      sowing.step++;
      g.fx('tap');
      const notes = [60, 62, 64, 67, 69, 72, 74, 76];
      g.note?.(notes[sowing.step % notes.length], 0.06, 'sine', 0.11);
      if (sowing.hand.length === 0) {
       const doneIdx = nextIdx, doneSide = sowing.side;
       sowing = null;
       finishSow(doneIdx, doneSide);
      } else {
       sowing.timer = 0.13;
      }
     }
     return;
    }
    if (!ended && !isHuman()) {
     aiWait -= dt;
     if (aiWait <= 0) {
      const pick = chooseBestPit(1, masterAI ? 5 : 2);
      if (pick >= 0) startSow(pick);
     }
    }
   },
   draw() {
    woodBg(c, '#312015', '#1d120b', '#100906');

    // Top HUD
    hudCard(c, 50, 18, 250, 64, local ? 'PLAYER 2 · TOP ROW' : (masterAI ? 'MASTER AI · TOP ROW' : 'CLASSIC AI · TOP ROW'), `${pits[13].length} pebbles`, 'Left Store', '#fb7185', turn === 1);
    rr(c, 322, 20, 316, 60, 12, 'rgba(20,13,9,0.9)', 'rgba(230,184,92,0.34)', 1.4);
    txt(c, 'PEBBLE PIT · MANCALA', 480, 39, 15, '#e6b85c', 'center', 900);
    fitTxt(c, statusMsg, 480, 61, 294, 11.5, '#d9c6ab', 'center', 700);
    hudCard(c, 660, 18, 250, 64, local ? 'PLAYER 1 · BOTTOM ROW' : 'YOU · BOTTOM ROW', `${pits[6].length} pebbles`, 'Right Store', '#6ee7b7', turn === 0);

    // Carved wooden Mancala board
    woodFrame(c, BX, BY, BW, BH, 48, '#744423', '#492712', '#dfb15d');
    // Center hinge split line + etched sowing arrows
    c.strokeStyle = 'rgba(18,8,3,0.48)';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(BX + BW / 2, BY + 10); c.lineTo(BX + BW / 2, BY + BH - 10); c.stroke();
    rr(c, BX + BW / 2 - 7, BY + 6, 14, 18, 3, '#c89742', '#fce09b', 1);
    rr(c, BX + BW / 2 - 7, BY + BH - 24, 14, 18, 3, '#c89742', '#fce09b', 1);
    txt(c, '←  ←  ←  TOP ROW  ←  ←  ←', BX + BW / 2, BY + BH / 2 - 12, 10, 'rgba(240,204,142,0.22)', 'center', 800);
    txt(c, '→  →  →  YOUR ROW  →  →  →', BX + BW / 2, BY + BH / 2 + 12, 10, 'rgba(240,204,142,0.28)', 'center', 800);

    // Preview simulation & exact sowing path on hover
    let previewRes = null;
    const previewPath = new Set();
    const validHover = isHuman() && !sowing && hoverPit >= 0 && (turn === 0 ? hoverPit <= 5 : hoverPit >= 7) && pits[hoverPit].length > 0;
    if (validHover) {
     previewRes = simSow(pitCounts(), turn, hoverPit);
     const oppStore = turn === 0 ? 13 : 6;
     let idx = hoverPit;
     for (let k = 0; k < pits[hoverPit].length; k++) {
      idx = (idx + 1) % 14;
      if (idx === oppStore) idx = (idx + 1) % 14;
      previewPath.add(idx);
     }
    }

    // End Stores (6 = P1 Right, 13 = P2 Left)
    for (const sIdx of [13, 6]) {
     const [sx, sy] = pitCenter(sIdx);
     const isP1 = sIdx === 6;
     const glowExtra = previewRes && previewRes.lastIdx === sIdx;
     const inPath = previewPath.has(sIdx);
     const sg = c.createRadialGradient(sx, sy, 14, sx, sy, 110);
     sg.addColorStop(0, '#271309');
     sg.addColorStop(1, '#1a0c05');
     rr(c, sx - 42, sy - 122, 84, 244, 42, sg, glowExtra ? '#86efac' : inPath ? '#fde047' : (isP1 && turn === 0) || (!isP1 && turn === 1) ? '#e6b85c' : 'rgba(215,165,84,0.32)', glowExtra ? 3.2 : inPath ? 2.4 : 1.8);
     for (const p of pits[sIdx]) {
      glossDisc(c, sx + p.ox, sy + p.oy, 9, p.col[0], p.col[1], 'rgba(255,255,255,0.48)');
     }
     rr(c, sx - 22, sy + 128, 44, 22, 8, 'rgba(18,11,7,0.9)', isP1 ? '#6ee7b7' : '#fb7185', 1.2);
     txt(c, String(pits[sIdx].length), sx, sy + 139, 13, '#fff', 'center', 900);
    }

    // 12 Carved Circular Pits
    const activeCursorIdx = turn === 0 ? cursor : 12 - cursor;
    for (let i = 0; i < 14; i++) {
     if (i === 6 || i === 13) continue;
     const [px, py] = pitCenter(i);
     const ownPit = turn === 0 ? i <= 5 : i >= 7;
     const canPick = isHuman() && !sowing && ownPit && pits[i].length > 0;
     const isHov = hoverPit === i && canPick;
     const isCur = isHuman() && !sowing && activeCursorIdx === i && ownPit;
     const isHint = hintPit === i;
     const isDest = previewRes && previewRes.lastIdx === i;
     const isCapOpp = previewRes && previewRes.captured > 0 && (12 - previewRes.lastIdx) === i;
     const inPath = previewPath.has(i);

     const pg = c.createRadialGradient(px + 4, py + 6, 8, px, py, 44);
     pg.addColorStop(0, '#190c05');
     pg.addColorStop(0.8, '#2d160b');
     pg.addColorStop(1, '#432311');
     c.beginPath(); c.arc(px, py, 41, 0, TAU);
     c.fillStyle = pg; c.fill();
     c.lineWidth = isHov || isDest || isCapOpp || isHint ? 3 : (isCur || inPath) ? 2.2 : 1.4;
     c.strokeStyle = isCapOpp ? '#fb7185' : isDest ? '#fde047' : isHint ? '#38bdf8' : isHov ? '#86efac' : inPath ? 'rgba(134,239,172,0.65)' : isCur ? 'rgba(253,224,71,0.72)' : 'rgba(220,174,104,0.28)';
     c.stroke();

     // Pebbles inside pit
     for (const p of pits[i]) {
      glossDisc(c, px + p.ox, py + p.oy, 9.5, p.col[0], p.col[1], 'rgba(255,255,255,0.52)');
     }

     // Subtle engraved key number (1-6) on active player's row
     if (ownPit && isHuman()) {
      const keyNum = i <= 5 ? i + 1 : 13 - i;
      txt(c, `[${keyNum}]`, px, i <= 5 ? py - 50 : py + 50, 9.5, 'rgba(230,196,136,0.55)', 'center', 700);
     }

     // Crisp count pill above/below pit
     const pillY = i <= 5 ? py + 54 : py - 54;
     rr(c, px - 17, pillY - 11, 34, 22, 8, 'rgba(18,11,7,0.92)', isHov ? '#86efac' : isDest ? '#fde047' : 'rgba(215,165,84,0.34)', 1.2);
     txt(c, String(pits[i].length), px, pillY, 13, pits[i].length ? '#f8efe0' : '#7a6957', 'center', 800);
    }

    // Flying animated pebbles
    for (const f of flying) {
     const u = clamp(f.t / f.dur, 0, 1);
     const x = f.sx + (f.tx - f.sx) * u;
     const y = f.sy + (f.ty - f.sy) * u - Math.sin(u * Math.PI) * 34;
     glossDisc(c, x, y, 10.5, f.col[0], f.col[1], '#fff');
    }

    // Sowing hand badge
    if (sowing) {
     const [hx, hy] = pitCenter(sowing.curIdx);
     rr(c, hx - 36, hy - 66, 72, 24, 8, '#fde047', '#fff', 1.5);
     txt(c, `Hand: ${sowing.hand.length}`, hx, hy - 54, 12, '#1f1208', 'center', 900);
    }

    // Hover Tooltip
    if (validHover && previewRes) {
     const [hx, hy] = pitCenter(hoverPit);
     const tag = previewRes.extra ? '★ EXTRA TURN!' : previewRes.captured ? `★ CAPTURE +${previewRes.captured}!` : `Lands in Pit`;
     const tx = clamp(hx, 160, 800), ty = hoverPit <= 5 ? hy - 66 : hy + 66;
     rr(c, tx - 98, ty - 16, 196, 32, 9, 'rgba(12,9,7,0.95)', previewRes.extra || previewRes.captured ? '#fde047' : '#86efac', 1.8);
     fitTxt(c, `${pits[hoverPit].length} pebbles · ${tag}`, tx, ty, 182, 12, previewRes.extra || previewRes.captured ? '#fde047' : '#e2f8ec', 'center', 800);
    }

    // Bottom Bar (Direction indicator + Hint button)
    txt(c, '↺ Counter-Clockwise Sowing · Keys 1–6 or Arrows + Enter', 360, 488, 13, '#cbb698', 'center', 700);
    tableBtn(c, 740, 468, 168, 38, 'SUGGEST MOVE (H)', false, !isHuman() || !!sowing || ended, '#38bdf8');
   },
   key(code) {
    if (ended || sowing || !isHuman()) return;
    if (code === 'KeyH') {
     hintPit = chooseBestPit(turn, 4);
     g.fx('click');
     return;
    }
    if (code === 'ArrowLeft') { cursor = (cursor + 5) % 6; g.fx('click'); return; }
    if (code === 'ArrowRight') { cursor = (cursor + 1) % 6; g.fx('click'); return; }
    if (/^Digit[1-6]$/.test(code)) {
     const k = Number(code.slice(5)) - 1;
     const idx = turn === 0 ? k : 12 - k;
     cursor = k;
     startSow(idx);
     return;
    }
    if (code === 'Enter' || code === 'Space') {
     const idx = turn === 0 ? cursor : 12 - cursor;
     startSow(idx);
    }
   },
   pointer(type, x, y) {
    if (type === 'move') { hoverPit = pitAt(x, y); return; }
    if (type !== 'down' || ended || sowing) return;
    if (hitRect(x, y, 740, 468, 168, 38) && isHuman()) {
     hintPit = chooseBestPit(turn, 4);
     g.fx('click');
     return;
    }
    if (!isHuman()) return;
    const p = pitAt(x, y);
    if (p >= 0) startSow(p);
   }
  };
 }

 registerGame({
  id: 'mancala',
  title: 'Pebble Pit',
  cat: 'Strategy',
  counterpart: 'Mancala',
  create: createMancala,
  description: 'Sow gleaming glass pebbles counter-clockwise across a carved 12-pit walnut board, chaining extra turns and sweeping opposite-pit captures.',
  guide: 'Click any of your 6 pits,← →|Select pit,1–6|Quick sow,Enter / Space|Sow,H|Hint',
  modes: ['Classic AI', 'Master AI'],
  modeDetails: [
   'Balanced Mancala duel against a 2-ply lookahead AI — perfect for chaining extra turns and opposite-pit captures.',
   'Deep 5-ply alpha-beta Master AI that guards against captures and sets up multi-turn store cascades.'
  ],
  couch: [
   'Take turns sowing from your 6 pits. Drop the last pebble in your store for a bonus turn, or in an empty home pit to capture opposite pebbles.',
   'Click your pit,← →|Select,1–6|Sow pit,Enter|Sow'
  ],
  mastery: [
   'Hover any pit to preview its landing spot — chain store landings for extra turns and sweep heavy opposite pits.',
   'Earn an extra turn by dropping your last pebble in your store',
   'Pull off an opposite-pit capture',
   'Defeat the AI in Pebble Pit'
  ],
  playTips: 'Open with the 3rd pit from the left (4 pebbles) to land directly in your store for an immediate free turn. Keep an empty pit on your side across from a loaded enemy pit to set up a huge capture.',
  aliases: 'mancala kalah oware sungka pebbles pits wooden board sowing strategy classic',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyH'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#4a2c17', '#26150b', '#120905');
   h.rr(h.c, 48, 66, 504, 188, 52, '#693c1e', '#dfa954', 3.5);
   h.rr(h.c, 70, 94, 54, 132, 27, '#221007', '#b9853b', 2);
   h.rr(h.c, 476, 94, 54, 132, 27, '#221007', '#b9853b', 2);
   const cols = ['#6ee7b7', '#fde047', '#7dd3fc', '#fda4af', '#d8b4fe', '#5eead4'];
   for (let i = 0; i < 6; i++) {
    const px = 160 + i * 56;
    for (const py of [122, 198]) {
     h.dot(px, py, 22, '#221007');
     for (let k = 0; k < 4; k++) {
      const a = k * 1.57 + i * 0.5;
      h.dot(px + Math.cos(a) * 8, py + Math.sin(a) * 8, 5.5, cols[(i + k) % cols.length]);
     }
    }
   }
   h.dot(300, 152 + h.float * 5, 11, '#fde047');
   h.sparkle(503, 150 + h.float * 3, 12, '#6ee7b7');
  }
 });

 // =========================================================================
 // GAME 4: DOMINOES (domino)
 // =========================================================================
 function createDominoes(g) {
  const c = g.ctx;
  const blockMode = g.mode === 1, local = g.mode === 2;
  const targetScore = blockMode ? 60 : (local ? 100 : 150);

  const PIP_OFF = {
   0: [],
   1: [[0, 0]],
   2: [[-0.27, -0.27], [0.27, 0.27]],
   3: [[-0.27, -0.27], [0, 0], [0.27, 0.27]],
   4: [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]],
   5: [[-0.27, -0.27], [0.27, -0.27], [0, 0], [-0.27, 0.27], [0.27, 0.27]],
   6: [[-0.27, -0.28], [0.27, -0.28], [-0.27, 0], [0.27, 0], [-0.27, 0.28], [0.27, 0.28]]
  };

  let scores = [0, 0];
  let roundNum = 1;
  let hands = [[], []];
  let boneyard = [];
  let rootTile = null; // { a, b, isSpinner }
  let arms = { left: [], right: [], up: [], down: [] }; // each tile: { inVal, outVal, isDouble }
  let turn = 0; // 0 = P1, 1 = AI or P2
  let selTile = 0;
  let passCount = 0;
  let aiTimer = 0;
  let roundPause = 0;
  let roundBanner = '';
  let veil = false; // 2P hand-hiding screen between turns
  let ended = false;
  let medFive = false, medBigFive = false;
  let statusMsg = 'Select a domino from your rack to start the chain';
  let hoverTarget = null;
  let hoverHand = -1;

  const isHuman = () => local || turn === 0;

  function startRound(starter = 0) {
   const deck = [];
   for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) deck.push({ a, b });
   const shuf = shuffleArr(deck);
   hands = [shuf.slice(0, 7), shuf.slice(7, 14)];
   boneyard = shuf.slice(14);
   rootTile = null;
   arms = { left: [], right: [], up: [], down: [] };
   passCount = 0;
   selTile = 0;
   turn = starter;
   veil = local;
   roundBanner = '';
   statusMsg = `Round ${roundNum} — ` + (isHuman() ? 'Play any domino to begin!' : 'AI leading...');
   if (!isHuman()) aiTimer = 0.55;
  }

  function getOpenEnds() {
   if (!rootTile) return [{ arm: 'root', val: -1 }];
   const ends = [];
   const lVal = arms.left.length ? arms.left[arms.left.length - 1].outVal : rootTile.a;
   const rVal = arms.right.length ? arms.right[arms.right.length - 1].outVal : rootTile.b;
   ends.push({ arm: 'left', val: lVal });
   ends.push({ arm: 'right', val: rVal });
   if (!blockMode && rootTile.isSpinner && arms.left.length > 0 && arms.right.length > 0) {
    const uVal = arms.up.length ? arms.up[arms.up.length - 1].outVal : rootTile.a;
    const dVal = arms.down.length ? arms.down[arms.down.length - 1].outVal : rootTile.a;
    ends.push({ arm: 'up', val: uVal });
    ends.push({ arm: 'down', val: dVal });
   }
   return ends;
  }

  function openPipSum() {
   if (!rootTile) return 0;
   const lLen = arms.left.length, rLen = arms.right.length;
   const uLen = arms.up.length, dLen = arms.down.length;
   if (lLen === 0 && rLen === 0) return rootTile.a + rootTile.b;
   let sum = 0;
   if (lLen > 0) {
    const t = arms.left[lLen - 1];
    sum += t.isDouble ? t.outVal * 2 : t.outVal;
   } else {
    sum += rootTile.a === rootTile.b ? rootTile.a * 2 : rootTile.a;
   }
   if (rLen > 0) {
    const t = arms.right[rLen - 1];
    sum += t.isDouble ? t.outVal * 2 : t.outVal;
   } else {
    sum += rootTile.a === rootTile.b ? rootTile.b * 2 : rootTile.b;
   }
   if (uLen > 0) {
    const t = arms.up[uLen - 1];
    sum += t.isDouble ? t.outVal * 2 : t.outVal;
   }
   if (dLen > 0) {
    const t = arms.down[dLen - 1];
    sum += t.isDouble ? t.outVal * 2 : t.outVal;
   }
   return sum;
  }

  function legalMovesFor(p) {
   const h = hands[p];
   const ends = getOpenEnds();
   const moves = [];
   for (let i = 0; i < h.length; i++) {
    const t = h[i];
    for (const e of ends) {
     if (e.arm === 'root' || t.a === e.val || t.b === e.val) {
      moves.push({ idx: i, arm: e.arm, req: e.val, tile: t });
     }
    }
   }
   return moves;
  }

  function simPipSumAfter(tile, arm) {
   if (!rootTile) return tile.a + tile.b;
   const saveRoot = rootTile;
   const saveArm = arms[arm].slice();
   const req = getOpenEnds().find(e => e.arm === arm).val;
   const outVal = tile.a === req ? tile.b : tile.a;
   arms[arm].push({ inVal: req, outVal, isDouble: tile.a === tile.b });
   const s = openPipSum();
   arms[arm] = saveArm;
   rootTile = saveRoot;
   return s;
  }

  // Deterministic 4-quadrant snake layout inside x=46..914, y=82..374
  function computeBoardLayout() {
   const placed = []; // { x, y, horiz, v1, v2, isSpinner }
   const dropZones = []; // { arm, x, y, horiz, req }
   const CX = 480, CY = 228;
   const L = 44, S = 22;

   if (!rootTile) {
    dropZones.push({ arm: 'root', x: CX, y: CY, horiz: true, req: -1 });
    return { placed, dropZones };
   }

   const rDbl = rootTile.a === rootTile.b;
   placed.push({ x: CX, y: CY, horiz: !rDbl, v1: rootTile.a, v2: rootTile.b, isSpinner: rootTile.isSpinner });

   function layoutArm(armName, startX, startY, initDx, initDy) {
    let ax = startX, ay = startY, dx = initDx, dy = initDy;
    const list = arms[armName];
    for (let i = 0; i < list.length; i++) {
     const t = list[i];
     // Turn checks to keep every arm cleanly inside its dedicated quadrant
     let turning = false;
     if (armName === 'right') {
      if (dx === 1 && ax > 830) { dx = 0; dy = -1; ax -= 11; ay -= 11; turning = true; }
      else if (dy === -1 && ay < 162) { dx = -1; dy = 0; ax -= 11; ay += 11; turning = true; }
      else if (dx === -1 && ax < 548) { dx = 0; dy = -1; ax += 11; ay -= 11; turning = true; }
      else if (dy === -1 && ay < 110) { dx = 1; dy = 0; ax += 11; ay += 11; turning = true; }
     } else if (armName === 'left') {
      if (dx === -1 && ax < 130) { dx = 0; dy = 1; ax += 11; ay += 11; turning = true; }
      else if (dy === 1 && ay > 294) { dx = 1; dy = 0; ax += 11; ay -= 11; turning = true; }
      else if (dx === 1 && ax > 412) { dx = 0; dy = 1; ax -= 11; ay += 11; turning = true; }
      else if (dy === 1 && ay > 346) { dx = -1; dy = 0; ax -= 11; ay -= 11; turning = true; }
     } else if (armName === 'up') {
      if (dy === -1 && ay < 142) { dx = -1; dy = 0; ax -= 11; ay += 11; turning = true; }
      else if (dx === -1 && ax < 120) { dx = 0; dy = 1; ax += 11; ay += 11; turning = true; }
     } else if (armName === 'down') {
      if (dy === 1 && ay > 314) { dx = 1; dy = 0; ax += 11; ay -= 11; turning = true; }
      else if (dx === 1 && ax > 840) { dx = 0; dy = -1; ax -= 11; ay -= 11; turning = true; }
     }

     const horizMove = dx !== 0;
     const transverse = t.isDouble && !turning;
     const advance = transverse ? S : L;
     const cx = ax + dx * (advance / 2);
     const cy = ay + dy * (advance / 2);
     const horizTile = transverse ? !horizMove : horizMove;
     const v1 = (dx > 0 || dy > 0) ? t.inVal : t.outVal;
     const v2 = (dx > 0 || dy > 0) ? t.outVal : t.inVal;
     placed.push({ x: cx, y: cy, horiz: horizTile, v1, v2, isSpinner: false });
     ax += dx * advance;
     ay += dy * advance;
    }
    // Open drop zone at the tip of this arm
    const ends = getOpenEnds();
    const endObj = ends.find(e => e.arm === armName);
    if (endObj) {
     let zx = ax + dx * 24, zy = ay + dy * 24, zH = dx !== 0;
     if (armName === 'right' && dx === 1 && zx > 856) { zx = ax - 11; zy = ay - 30; zH = false; }
     if (armName === 'left' && dx === -1 && zx < 104) { zx = ax + 11; zy = ay + 30; zH = false; }
     dropZones.push({ arm: armName, x: clamp(zx, 68, 892), y: clamp(zy, 102, 356), horiz: zH, req: endObj.val });
    }
   }

   layoutArm('left', CX - (rDbl ? S / 2 : L / 2), CY, -1, 0);
   layoutArm('right', CX + (rDbl ? S / 2 : L / 2), CY, 1, 0);
   if (!blockMode && rootTile.isSpinner && arms.left.length > 0 && arms.right.length > 0) {
    layoutArm('up', CX, CY - L / 2, 0, -1);
    layoutArm('down', CX, CY + L / 2, 0, 1);
   }
   return { placed, dropZones };
  }

  function drawDominoTile(x, y, w, h, v1, v2, horiz, sel = false, playable = false, isSpin = false) {
   c.save();
   c.translate(x, y);
   rr(c, -w / 2 + 2, -h / 2 + 4, w, h, 5, 'rgba(0,0,0,0.36)');
   const gr = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
   gr.addColorStop(0, '#fffdf7');
   gr.addColorStop(1, '#e8dec8');
   rr(c, -w / 2, -h / 2, w, h, 5, gr, sel ? '#fde047' : playable ? '#7dd3fc' : isSpin ? '#d9a441' : '#8b775c', sel ? 2.8 : playable ? 2 : 1.2);
   // Divider line + brass center pin
   c.strokeStyle = '#735f47';
   c.lineWidth = 1.3;
   c.beginPath();
   if (horiz) { c.moveTo(0, -h / 2 + 3); c.lineTo(0, h / 2 - 3); }
   else { c.moveTo(-w / 2 + 3, 0); c.lineTo(w / 2 - 3, 0); }
   c.stroke();
   c.beginPath(); c.arc(0, 0, Math.min(w, h) * 0.085, 0, TAU);
   c.fillStyle = '#d4a145'; c.fill();

   const half = horiz ? w / 2 : h / 2;
   const span = Math.min(half, horiz ? h : w) * 0.78;
   const pipR = Math.max(1.9, span * 0.13);
   const drawHalf = (val, ox, oy) => {
    const pts = PIP_OFF[val] || [];
    const col = val === 6 ? '#991b1b' : val === 5 ? '#1d4ed8' : '#18181b';
    for (const [px, py] of pts) {
     c.beginPath();
     c.arc(ox + px * span, oy + py * span, pipR, 0, TAU);
     c.fillStyle = col;
     c.fill();
    }
   };
   if (horiz) {
    drawHalf(v1, -w / 4, 0);
    drawHalf(v2, w / 4, 0);
   } else {
    drawHalf(v1, 0, -h / 4);
    drawHalf(v2, 0, h / 4);
   }
   c.restore();
  }

  function handPips(p) {
   return hands[p].reduce((s, t) => s + t.a + t.b, 0);
  }

  function endRound(winner, reason) {
   const loser = 1 - winner;
   let bonus = handPips(loser);
   if (reason === 'blocked') bonus = Math.max(0, handPips(loser) - handPips(winner));
   if (!blockMode) bonus = Math.round(bonus / 5) * 5;
   scores[winner] += bonus;
   if (!local) g.score(scores[0] * 10);
   g.fx('clear');
   g.chord?.([60, 64, 67, 72], 0.34, 'triangle', 0.14);
   g.ring?.(480, 228, '#fde047', 140);
   g.burst(480, 220, '#fde047', 26);

   if (scores[winner] >= targetScore) {
    ended = true;
    if (!local && winner === 0) {
     g.score(scores[0] * 10 + 400);
     g.medal(2);
    }
    victoryFanfare(g, 480, 228, '#fde047', local || winner === 0);
    const title = local ? `Player ${winner + 1} Wins the Match!` : (winner === 0 ? 'Domino Champion!' : 'AI Wins the Match');
    g.over(title, `Final Score: ${local ? 'P1' : 'You'} ${scores[0]} — ${local ? 'P2' : 'AI'} ${scores[1]} (${reason})`);
    return;
   }
   roundNum++;
   roundBanner = `${local ? 'Player ' + (winner + 1) : (winner === 0 ? 'You' : 'AI')} won round (+${bonus} pts)!`;
   roundPause = 1.6;
   turn = winner;
  }

  function playTile(p, tileIdx, arm) {
   const tile = hands[p][tileIdx];
   if (!tile) return;
   const preDrop = computeBoardLayout().dropZones.find(d => d.arm === arm);
   hands[p].splice(tileIdx, 1);
   passCount = 0;

   if (arm === 'root') {
    rootTile = { a: tile.a, b: tile.b, isSpinner: !blockMode && tile.a === tile.b };
   } else {
    const endObj = getOpenEnds().find(e => e.arm === arm);
    const outVal = tile.a === endObj.val ? tile.b : tile.a;
    arms[arm].push({ inVal: endObj.val, outVal, isDouble: tile.a === tile.b });
   }

   const fxX = preDrop ? preDrop.x : 480, fxY = preDrop ? preDrop.y : 228;
   g.fx('tap');
   g.ring?.(fxX, fxY, '#fef3c7', 38);
   g.note?.(54 + (tile.a + tile.b), 0.06, 'triangle', 0.14);

   // All-Fives scoring!
   if (!blockMode) {
    const sum = openPipSum();
    if (sum > 0 && sum % 5 === 0) {
     scores[p] += sum;
     g.fx('score');
     g.ring?.(fxX, fxY, '#fde047', 74);
     g.chord?.([64, 68, 71, 76], 0.24, 'triangle', 0.14);
     g.burst(fxX, fxY, '#fde047', 22);
     g.popup(fxX, fxY - 26, `+${sum} ALL-FIVES!`, '#fde047');
     if (p === 0 && !local) {
      g.score(scores[0] * 10);
      if (!medFive) { medFive = true; g.medal(0); }
      if (sum >= 15 && !medBigFive) { medBigFive = true; g.medal(1); }
     }
     if (scores[p] >= targetScore) {
      ended = true;
      if (p === 0 && !local) { g.score(scores[0] * 10 + 400); g.medal(2); }
      victoryFanfare(g, 480, 228, '#fde047', local || p === 0);
      g.over(local ? `Player ${p + 1} Wins!` : (p === 0 ? 'All-Fives Champion!' : 'AI Wins!'), `Reached ${scores[p]} pts (Target ${targetScore})`);
      return;
     }
    }
   }

   if (hands[p].length === 0) {
    endRound(p, 'Domino!');
    return;
   }

   turn = 1 - p;
   selTile = clamp(selTile, 0, Math.max(0, hands[turn].length - 1));
   if (local) {
    veil = true;
    statusMsg = `Pass to Player ${turn + 1} — Click to reveal hand`;
   } else if (turn === 1) {
    statusMsg = 'AI inspecting open ends...';
    aiTimer = 0.55;
   } else {
    statusMsg = 'Your turn — click a matching tile & end';
   }
  }

  function drawFromBoneyard(p) {
   if (boneyard.length === 0) {
    passCount++;
    g.fx('click');
    g.popup(480, 228, (p === 0 ? (local ? 'P1' : 'You') : (local ? 'P2' : 'AI')) + ' Passed!', '#fb923c');
    if (passCount >= 2) {
     const p0 = handPips(0), p1 = handPips(1);
     endRound(p0 <= p1 ? 0 : 1, 'blocked');
     return;
    }
    turn = 1 - p;
    if (local) veil = true;
    else if (turn === 1) aiTimer = 0.5;
    return;
   }
   const t = boneyard.pop();
   hands[p].push(t);
   g.fx('click');
   g.popup(840, 440, `Drew [${t.a}|${t.b}]`, '#7dd3fc');
   if (p === turn && isHuman()) selTile = hands[p].length - 1;
  }

  function runAITurn() {
   const moves = legalMovesFor(1);
   if (!moves.length) {
    drawFromBoneyard(1);
    aiTimer = 0.45;
    return;
   }
   let best = moves[0], bestVal = -1e9;
   for (const m of moves) {
    let v = (m.tile.a + m.tile.b) * 2.2;
    if (m.tile.a === m.tile.b) v += 8;
    if (!blockMode) {
     const sum = simPipSumAfter(m.tile, m.arm);
     if (sum > 0 && sum % 5 === 0) v += sum * 14;
    }
    // Keep hand pip diversity
    const remCounts = new Set();
    hands[1].forEach((t, idx) => { if (idx !== m.idx) { remCounts.add(t.a); remCounts.add(t.b); } });
    v += remCounts.size * 3.5 + (gameRoll() - 0.5) * 2;
    if (v > bestVal) { bestVal = v; best = m; }
   }
   playTile(1, best.idx, best.arm);
  }

  function handRects(p) {
   const h = hands[p];
   const count = h.length;
   const tw = count > 10 ? 40 : 48, th = count > 10 ? 74 : 88;
   const gap = count > 10 ? 6 : 10;
   const totalW = count * tw + Math.max(0, count - 1) * gap;
   const sx = Math.max(36, 400 - totalW / 2);
   return h.map((t, i) => ({ idx: i, x: sx + i * (tw + gap), y: 422, w: tw, h: th, t }));
  }

  startRound(0);

  return {
   update(dt) {
    if (ended) return;
    if (roundPause > 0) {
     roundPause -= dt;
     if (roundPause <= 0) startRound(turn);
     return;
    }
    if (!isHuman()) {
     aiTimer -= dt;
     if (aiTimer <= 0) runAITurn();
    }
   },
   draw() {
    // Emerald Felt Casino Table
    woodBg(c, '#164d36', '#0d3625', '#061f15');
    woodFrame(c, 22, 68, 916, 318, 18, '#64361d', '#351b0e', '#dfb15d');
    const felt = c.createRadialGradient(480, 228, 30, 480, 228, 490);
    felt.addColorStop(0, '#186042');
    felt.addColorStop(1, '#0a3020');
    rr(c, 34, 80, 892, 294, 12, felt, 'rgba(214,164,78,0.34)', 1.3);
    // Subtle gold felt inner trim & center table emblem
    rr(c, 42, 88, 876, 278, 8, null, 'rgba(235,198,125,0.12)', 1);
    if (!rootTile) {
     c.beginPath(); c.arc(480, 228, 52, 0, TAU);
     c.strokeStyle = 'rgba(235,198,125,0.16)'; c.lineWidth = 1.5; c.stroke();
     txt(c, blockMode ? 'LEAD ANY DOMINO' : 'LEAD A DOUBLE FOR 4-WAY SPINNER', 480, 266, 10.5, 'rgba(235,198,125,0.42)', 'center', 700);
    }

    // Rival's face-down dominoes neatly lined along top edge of baize table
    const oppP = local ? 1 - turn : 1;
    const oppCnt = Math.min(hands[oppP].length, 14);
    if (oppCnt > 0) {
     const ow = 16, oh = 26, og = 5;
     const ox0 = 480 - (oppCnt * ow + (oppCnt - 1) * og) / 2;
     for (let i = 0; i < oppCnt; i++) {
      rr(c, ox0 + i * (ow + og), 84, ow, oh, 3.5, '#2b1b13', '#caa059', 1.1);
      c.beginPath(); c.arc(ox0 + i * (ow + og) + ow / 2, 97, 2, 0, TAU); c.fillStyle = '#d4a145'; c.fill();
     }
    }

    // Top Header Bar
    hudCard(c, 24, 10, 222, 50, local ? 'PLAYER 1' : 'YOU', `${scores[0]} / ${targetScore}`, `${hands[0].length} tiles`, '#7dd3fc', turn === 0);
    rr(c, 260, 12, 440, 46, 11, 'rgba(14,22,18,0.9)', 'rgba(214,164,78,0.38)', 1.3);
    const pipSum = openPipSum();
    const isMult5 = !blockMode && pipSum > 0 && pipSum % 5 === 0;
    fitTxt(c, blockMode ? `BLOCK DOMINOES · ROUND ${roundNum}` : `ALL-FIVES · OPEN ENDS SUM: ${pipSum}${isMult5 ? ' ★' : ''}`, 480, 27, 416, 13, isMult5 ? '#fde047' : '#e6c278', 'center', 900);
    fitTxt(c, statusMsg, 480, 46, 416, 11, '#cbd5e1', 'center', 600);
    hudCard(c, 714, 10, 222, 50, local ? 'PLAYER 2' : 'DOMINO AI', `${scores[1]} / ${targetScore}`, `${hands[1].length} tiles`, '#fb7185', turn === 1);

    // Placed Domino Chain
    const { placed, dropZones } = computeBoardLayout();
    for (const p of placed) {
     drawDominoTile(p.x, p.y, p.horiz ? 44 : 22, p.horiz ? 22 : 44, p.v1, p.v2, p.horiz, false, false, p.isSpinner);
    }

    // Legal Drop Zones for currently selected hand tile (with live All-Fives score preview!)
    const activePlayer = local ? turn : 0;
    const moves = (isHuman() && !veil && roundPause <= 0) ? legalMovesFor(activePlayer) : [];
    const playableTileIdxs = new Set(moves.map(m => m.idx));
    const selMoves = moves.filter(m => m.idx === selTile);

    for (const dz of dropZones) {
     const mv = selMoves.find(m => m.arm === dz.arm);
     if (!mv) continue;
     const w = dz.horiz ? 48 : 26, h = dz.horiz ? 26 : 48;
     const isHov = hoverTarget === dz.arm;
     const projSum = !blockMode ? simPipSumAfter(mv.tile, dz.arm) : 0;
     const scoresFive = !blockMode && projSum > 0 && projSum % 5 === 0;
     rr(c, dz.x - w / 2, dz.y - h / 2, w, h, 5, isHov || scoresFive ? 'rgba(253,224,71,0.42)' : 'rgba(56,189,248,0.28)', isHov || scoresFive ? '#fde047' : '#7dd3fc', 2.4);
     txt(c, scoresFive ? `+${projSum}` : (dz.req < 0 ? 'PLAY' : String(dz.req)), dz.x, dz.y, 12, scoresFive ? '#fef08a' : '#fff', 'center', 900);
    }

    // Bottom Wooden Hand Rack & Boneyard
    rr(c, 22, 396, 728, 130, 12, 'rgba(26,15,10,0.9)', 'rgba(214,164,78,0.34)', 1.4);
    if (veil) {
     txt(c, `PLAYER ${turn + 1}'S TURN — PASS DEVICE`, 386, 442, 18, '#fde047', 'center', 900);
     tableBtn(c, 276, 466, 220, 40, `REVEAL PLAYER ${turn + 1} HAND`, true, false, '#e6b85c');
    } else {
     const rects = handRects(activePlayer);
     for (const r of rects) {
      const canPlay = playableTileIdxs.has(r.idx);
      const isSel = r.idx === selTile;
      const lift = isSel ? -14 : (hoverHand === r.idx ? -7 : 0);
      c.save();
      if (!canPlay && isHuman() && roundPause <= 0) c.globalAlpha = 0.55;
      drawDominoTile(r.x + r.w / 2, r.y + r.h / 2 + lift, r.w, r.h, r.t.a, r.t.b, false, isSel, canPlay);
      c.restore();
     }
     if (isHuman() && !moves.length && roundPause <= 0) {
      txt(c, boneyard.length ? 'No matching tile — Draw from Boneyard!' : 'No moves & empty Boneyard — Click Pass!', 386, 408, 12, '#fb923c', 'center', 800);
     }
    }

    // Boneyard / Action Panel (Right Bottom)
    rr(c, 762, 396, 176, 130, 12, 'rgba(26,15,10,0.9)', 'rgba(214,164,78,0.34)', 1.4);
    txt(c, 'BONEYARD', 850, 415, 12, '#d9b980', 'center', 800);
    txt(c, `${boneyard.length} tiles left`, 850, 434, 15, '#fff', 'center', 900);
    const needDraw = isHuman() && !veil && roundPause <= 0 && moves.length === 0;
    tableBtn(c, 774, 452, 152, 34, boneyard.length ? 'DRAW TILE (D)' : 'PASS TURN (D)', needDraw, !needDraw, '#38bdf8');
    tableBtn(c, 774, 492, 152, 26, 'PLAY SELECTED', selMoves.length > 0 && !veil, !(selMoves.length > 0 && !veil), '#22c55e');

    if (roundPause > 0 && roundBanner) {
     rr(c, 220, 192, 520, 74, 14, 'rgba(10,16,14,0.94)', '#fde047', 2.4);
     txt(c, roundBanner, 480, 229, 22, '#fde047', 'center', 900);
    }
   },
   key(code) {
    if (ended || roundPause > 0) return;
    if (veil && (code === 'Space' || code === 'Enter')) { veil = false; g.fx('click'); return; }
    if (!isHuman() || veil) return;
    const p = local ? turn : 0;
    const h = hands[p];
    if (code === 'ArrowLeft' && h.length) { selTile = (selTile - 1 + h.length) % h.length; g.fx('click'); return; }
    if (code === 'ArrowRight' && h.length) { selTile = (selTile + 1) % h.length; g.fx('click'); return; }
    if (code === 'KeyD') {
     if (!legalMovesFor(p).length) drawFromBoneyard(p);
     return;
    }
    if (code === 'Enter' || code === 'Space') {
     const mvs = legalMovesFor(p).filter(m => m.idx === selTile);
     if (mvs.length) {
      // Pick highest-scoring arm automatically for keyboard Space/Enter
      mvs.sort((a, b) => {
       const sa = !blockMode ? simPipSumAfter(a.tile, a.arm) : 0;
       const sb = !blockMode ? simPipSumAfter(b.tile, b.arm) : 0;
       return ((sb % 5 === 0 ? sb : 0) - (sa % 5 === 0 ? sa : 0));
      });
      playTile(p, mvs[0].idx, mvs[0].arm);
     } else if (!legalMovesFor(p).length) {
      drawFromBoneyard(p);
     }
    }
   },
   pointer(type, x, y) {
    const p = local ? turn : 0;
    const { dropZones } = computeBoardLayout();
    if (type === 'move') {
     hoverTarget = null;
     for (const dz of dropZones) {
      if (hitRect(x, y, dz.x - 28, dz.y - 28, 56, 56)) { hoverTarget = dz.arm; break; }
     }
     hoverHand = -1;
     if (!veil) {
      for (const r of handRects(p)) {
       if (hitRect(x, y, r.x, r.y - 16, r.w, r.h + 18)) { hoverHand = r.idx; break; }
      }
     }
     return;
    }
    if (type !== 'down' || ended || roundPause > 0) return;
    if (veil) {
     if (hitRect(x, y, 22, 396, 728, 130)) { veil = false; g.fx('click'); }
     return;
    }
    if (!isHuman()) return;
    const allMoves = legalMovesFor(p);
    // Draw/Pass button
    if (hitRect(x, y, 774, 452, 152, 34)) {
     if (!allMoves.length) drawFromBoneyard(p);
     return;
    }
    // Quick Play button
    if (hitRect(x, y, 774, 492, 152, 26)) {
     const sm = allMoves.filter(m => m.idx === selTile);
     if (sm.length) playTile(p, sm[0].idx, sm[0].arm);
     return;
    }
    // Click on an open board drop zone
    const selMoves = allMoves.filter(m => m.idx === selTile);
    for (const dz of dropZones) {
     if (hitRect(x, y, dz.x - 28, dz.y - 28, 56, 56)) {
      const m = selMoves.find(mv => mv.arm === dz.arm);
      if (m) { playTile(p, m.idx, m.arm); return; }
     }
    }
    // Click a tile in hand rack
    for (const r of handRects(p)) {
     if (hitRect(x, y, r.x, r.y - 16, r.w, r.h + 18)) {
      const tMoves = allMoves.filter(m => m.idx === r.idx);
      if (selTile === r.idx && tMoves.length === 1) {
       playTile(p, tMoves[0].idx, tMoves[0].arm);
      } else {
       selTile = r.idx;
       g.fx('click');
       // If clicking on an empty board, immediately allow click or double-click
       if (!rootTile && tMoves.length === 1) playTile(p, r.idx, 'root');
      }
      return;
     }
    }
   }
  };
 }

 registerGame({
  id: 'domino',
  title: 'Dominoes',
  cat: 'Strategy',
  counterpart: 'All-Fives Dominoes',
  create: createDominoes,
  description: 'Snap ivory Double-Six tiles onto a snaking baize table. Score +5, +10, +15, or +20 whenever open chain ends sum to a multiple of 5!',
  guide: 'Click tile & glowing end,← →|Select tile,Enter / Space|Play,D|Draw or Pass',
  modes: ['All-Fives 150', 'Block Classic'],
  modeDetails: [
   'Classic Muggins / All-Fives to 150 points: score every time open ends sum to a multiple of 5, with 4-way spinner doubles.',
   'Pure Block Dominoes to 60 points: shed your tiles first or lock the board with the lowest pip total.'
  ],
  couch: [
   'Pass-and-play All-Fives Dominoes to 100 points with a private hand veil between turns.',
   'Click tile & end,← →|Select,Enter|Play,D|Draw'
  ],
  mastery: [
   'In All-Fives, a double at the open tip counts both halves — use doubles to swing the sum into a +15 or +20 score!',
   'Score an All-Fives multiple of 5 on the table',
   'Score +15 or more in a single domino placement',
   'Win a full Dominoes match against the AI'
  ],
  playTips: 'Shed heavy doubles like [6|6] or [5|5] early before they trap you. In All-Fives, check both ends before placing — turning a 4 into a 6 can jump the open total straight to 15 or 20.',
  aliases: 'domino dominoes all fives muggins bones boneyard double six tiles spinner tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyD'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#144d36', '#0a2d1f', '#04160e');
   h.rr(h.c, 36, 26, 528, 268, 16, '#0f3d2a', '#d7a54f', 3);
   const drawDom = (x, y, ang, a, b) => {
    h.place(x, y, 1, ang, () => {
     h.rr(h.c, -42, -21, 84, 42, 7, '#fbf5e6', '#8a7459', 2);
     h.line(0, -18, 0, 18, '#6e5a42', 2);
     h.dot(0, 0, 3.5, '#d4a145');
     const drawP = (v, ox) => {
      const m = { 1: [[0, 0]], 2: [[-9, -9], [9, 9]], 3: [[-9, -9], [0, 0], [9, 9]], 4: [[-9, -9], [9, -9], [-9, 9], [9, 9]], 5: [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]], 6: [[-9, -10], [9, -10], [-9, 0], [9, 0], [-9, 10], [9, 10]] }[v] || [];
      for (const [px, py] of m) h.dot(ox + px, py, 3.3, v === 5 ? '#1d4ed8' : v === 6 ? '#991b1b' : '#18181b');
     };
     drawP(a, -21); drawP(b, 21);
    });
   };
   drawDom(210, 160, 0, 5, 5);
   drawDom(300, 160, 0, 5, 6);
   drawDom(390, 160, 0, 6, 4);
   drawDom(210, 82, Math.PI / 2, 5, 3);
   drawDom(440, 224 + h.float * 5, -0.22 + h.tilt * 0.08, 4, 5);
   h.sparkle(300, 100 + h.float * 3, 12, '#fde047');
  }
 });

 // =========================================================================
 // GAME 5: CROWN LUDO (ludo)
 // =========================================================================
 function createLudo(g) {
  const c = g.ctx, dk = diceKit(c);
  const quick = g.mode === 1, local = g.mode === 2;
  const activeSeats = local ? [0, 2] : [0, 1, 2, 3]; // Red vs Yellow in 2P, 4 players in solo
  const pawnsPerPlayer = quick ? 2 : 4;

  const PLAYERS = [
   { name: local ? 'Red (P1)' : 'You (Red)', light: '#f87171', dark: '#b91c1c', tint: '#7f1d1d', start: 0 },
   { name: 'Emerald AI', light: '#4ade80', dark: '#15803d', tint: '#14532d', start: 13 },
   { name: local ? 'Gold (P2)' : 'Gold AI', light: '#fde047', dark: '#ca8a04', tint: '#713f12', start: 26 },
   { name: 'Sapphire AI', light: '#60a5fa', dark: '#1d4ed8', tint: '#1e3a8a', start: 39 }
  ];

  // Exact 52-square clockwise perimeter track on 15x15 cross grid
  const TRACK = [
   [1,6],[2,6],[3,6],[4,6],[5,6],
   [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
   [7,0],
   [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],
   [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
   [14,7],
   [14,8],[13,8],[12,8],[11,8],[10,8],[9,8],
   [8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
   [7,14],
   [6,14],[6,13],[6,12],[6,11],[6,10],[6,9],
   [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
   [0,7],[0,6]
  ];
  const HOME_LANES = [
   [[1,7],[2,7],[3,7],[4,7],[5,7]],
   [[7,1],[7,2],[7,3],[7,4],[7,5]],
   [[13,7],[12,7],[11,7],[10,7],[9,7]],
   [[7,13],[7,12],[7,11],[7,10],[7,9]]
  ];
  const YARDS = [
   [[1.8,1.8],[4.2,1.8],[1.8,4.2],[4.2,4.2]],
   [[10.8,1.8],[13.2,1.8],[10.8,4.2],[13.2,4.2]],
   [[10.8,10.8],[13.2,10.8],[10.8,13.2],[13.2,13.2]],
   [[1.8,10.8],[4.2,10.8],[1.8,13.2],[4.2,13.2]]
  ];
  const SAFE_TILES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

  const BX = 234, BY = 24, BSIZE = 492, CS = BSIZE / 15;
  const gridXY = (col, row) => [BX + (col + 0.5) * CS, BY + (row + 0.5) * CS];

  // Pawns: pos -1 = yard, 0..50 = track, 51..55 = home stretch, 56 = finished crown
  const pawns = [[], [], [], []];
  for (const s of activeSeats) {
   for (let i = 0; i < pawnsPerPlayer; i++) {
    pawns[s].push({ seat: s, idx: i, pos: (quick && i === 0) ? 0 : -1 });
   }
  }

  let seatPtr = 0;
  let turn = activeSeats[0];
  let phase = 'roll'; // 'roll' | 'rolling' | 'pick' | 'hopping' | 'over'
  let dieVal = 6;
  let rollTimer = 0;
  let aiTimer = 0;
  let sixStreak = 0;
  let selChoice = 0;
  let hopAnim = null; // { pawn, path: [[x,y],...], seg, t, targetPos, bonus }
  let score = 0;
  let medStar = false, medCap = false;
  let statusMsg = 'Roll the die! Roll a 6 to launch a pawn.';
  let recentLog = 'Race pawns clockwise into the Crown!';
  let hoverPawn = null;
  let tPulse = 0;

  const isHuman = () => local || turn === 0;

  function pawnGridCoord(seat, idx, pos) {
   if (pos < 0) return YARDS[seat][idx];
   if (pos <= 50) return TRACK[(PLAYERS[seat].start + pos) % 52];
   if (pos <= 55) return HOME_LANES[seat][pos - 51];
   // Finished around center crown
   const ang = (seat * 90 + idx * 18 - 27) * Math.PI / 180;
   return [7 + Math.cos(ang) * 0.72, 7 + Math.sin(ang) * 0.72];
  }

  function pawnScreenXY(seat, idx, pos) {
   const [col, row] = pawnGridCoord(seat, idx, pos);
   return gridXY(col, row);
  }

  function legalPawns(seat, die) {
   const out = [];
   for (const pw of pawns[seat]) {
    if (pw.pos === -1) {
     if (die === 6) out.push(pw);
    } else if (pw.pos < 56 && pw.pos + die <= 56) {
     out.push(pw);
    }
   }
   return out;
  }

  function nextSeat() {
   seatPtr = (seatPtr + 1) % activeSeats.length;
   turn = activeSeats[seatPtr];
   sixStreak = 0;
   phase = 'roll';
   statusMsg = `${PLAYERS[turn].name}'s turn — Roll!`;
   if (!isHuman()) aiTimer = 0.42;
  }

  function startRoll() {
   if (phase !== 'roll') return;
   dieVal = rollD6();
   phase = 'rolling';
   rollTimer = 0.34;
   g.fx('click');
   g.note?.(60 + dieVal * 2, 0.07, 'triangle', 0.14);
  }

  function finishRoll() {
   const legal = legalPawns(turn, dieVal);
   if (!legal.length) {
    recentLog = `${PLAYERS[turn].name} rolled ${dieVal} — no moves`;
    phase = 'waitPass';
    aiTimer = 0.5;
    return;
   }
   if (dieVal === 6) sixStreak++;
   if (isHuman()) {
    phase = 'pick';
    selChoice = 0;
    statusMsg = `Rolled ${dieVal}! Click a glowing pawn (or 1–${pawnsPerPlayer})`;
    // Auto-execute if all legal moves are identical (only 1 pawn can move, or all are yard pawns)
    const allYard = legal.every(p => p.pos === -1);
    if (legal.length === 1 || allYard) {
     beginPawnMove(legal[0]);
    }
   } else {
    // AI picks best pawn
    let best = legal[0], bestVal = -1e9;
    for (const pw of legal) {
     const np = pw.pos === -1 ? 0 : pw.pos + dieVal;
     let v = np * 1.4;
     if (np === 56) v += 240;
     if (pw.pos === -1) v += 95;
     if (np <= 50) {
      const trk = (PLAYERS[turn].start + np) % 52;
      if (SAFE_TILES.has(trk)) v += 65;
      else {
       // Check capture!
       for (const s of activeSeats) {
        if (s === turn) continue;
        for (const op of pawns[s]) {
         if (op.pos >= 0 && op.pos <= 50 && ((PLAYERS[s].start + op.pos) % 52) === trk) v += 160;
        }
       }
      }
     }
     if (pw.pos >= 0 && pw.pos <= 50 && SAFE_TILES.has((PLAYERS[turn].start + pw.pos) % 52)) v -= 24;
     v += (gameRoll() - 0.5) * 8;
     if (v > bestVal) { bestVal = v; best = pw; }
    }
    beginPawnMove(best);
   }
  }

  function beginPawnMove(pw) {
   const targetPos = pw.pos === -1 ? 0 : pw.pos + dieVal;
   const path = [pawnScreenXY(pw.seat, pw.idx, pw.pos)];
   if (pw.pos === -1) {
    path.push(pawnScreenXY(pw.seat, pw.idx, 0));
   } else {
    for (let step = pw.pos + 1; step <= targetPos; step++) {
     path.push(pawnScreenXY(pw.seat, pw.idx, step));
    }
   }
   phase = 'hopping';
   hopAnim = { pawn: pw, path, seg: 0, t: 0, targetPos };
  }

  function completePawnMove(pw, targetPos) {
   pw.pos = targetPos;
   let bonusRoll = dieVal === 6 && sixStreak < 3;
   const [px, py] = pawnScreenXY(pw.seat, pw.idx, targetPos);

   if (targetPos === 56) {
    bonusRoll = true;
    g.fx('clear');
    g.ring?.(px, py, '#fde047', 68);
    g.chord?.([60, 64, 67, 72], 0.26, 'triangle', 0.14);
    g.burst(px, py, PLAYERS[pw.seat].light, 24);
    g.popup(px, py - 22, 'CROWN HOME! +Roll', '#fde047');
    recentLog = `${PLAYERS[pw.seat].name} crowned a pawn!`;
    if (pw.seat === 0 && !local) { score += 180; g.score(score); }
   } else if (targetPos <= 50) {
    const trk = (PLAYERS[pw.seat].start + targetPos) % 52;
    if (SAFE_TILES.has(trk)) {
     g.fx('score');
     g.ring?.(px, py, '#fde047', 42);
     if (pw.seat === 0 && !local && !medStar) { medStar = true; g.medal(0); }
    } else {
     // Capture check!
     let captured = 0;
     for (const s of activeSeats) {
      if (s === pw.seat) continue;
      for (const op of pawns[s]) {
       if (op.pos >= 0 && op.pos <= 50 && ((PLAYERS[s].start + op.pos) % 52) === trk) {
        op.pos = -1;
        captured++;
       }
      }
     }
     if (captured > 0) {
      bonusRoll = true;
      g.fx('hit');
      g.shake(5.5);
      g.hitstop?.(0.035);
      g.ring?.(px, py, '#fb7185', 66);
      g.chord?.([55, 62, 67], 0.22, 'sawtooth', 0.11);
      g.burst(px, py, '#fde047', 24);
      g.popup(px, py - 24, 'KNOCKED BACK! +Roll', '#fde047');
      recentLog = `${PLAYERS[pw.seat].name} knocked a rival back!`;
      if (pw.seat === 0 && !local) {
       score += 120 * captured;
       g.score(score);
       if (!medCap) { medCap = true; g.medal(1); }
      }
     }
    }
   }

   if (pw.seat === 0 && !local) {
    score = Math.max(score, pawns[0].reduce((s, p) => s + Math.max(0, p.pos) * 4, 0));
    g.score(score);
   }

   // Victory check
   if (pawns[pw.seat].every(p => p.pos === 56)) {
    phase = 'over';
    if (pw.seat === 0 && !local) {
     score += 600;
     g.score(score);
     g.medal(2);
    }
    victoryFanfare(g, BX + BSIZE / 2, BY + BSIZE / 2, PLAYERS[pw.seat].light, local || pw.seat === 0);
    const title = local ? `${PLAYERS[pw.seat].name} Wins!` : (pw.seat === 0 ? 'Crown Ludo Champion!' : `${PLAYERS[pw.seat].name} Wins!`);
    g.over(title, `All ${pawnsPerPlayer} pawns reached the royal crown!`);
    return;
   }

   if (bonusRoll) {
    phase = 'roll';
    statusMsg = `${PLAYERS[turn].name} gets a BONUS ROLL!`;
    if (!isHuman()) aiTimer = 0.45;
   } else {
    nextSeat();
   }
  }

  function drawStar(cx, cy, r, col) {
   c.beginPath();
   for (let i = 0; i < 10; i++) {
    const a = Math.PI * (i / 5 - 0.5), rad = i % 2 ? r * 0.46 : r;
    if (i === 0) c.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    else c.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
   }
   c.closePath();
   c.fillStyle = col;
   c.fill();
  }

  return {
   update(dt) {
    tPulse += dt;
    if (phase === 'over') return;
    if (phase === 'rolling') {
     rollTimer -= dt;
     if (rollTimer <= 0) finishRoll();
     return;
    }
    if (phase === 'waitPass') {
     aiTimer -= dt;
     if (aiTimer <= 0) nextSeat();
     return;
    }
    if (phase === 'hopping' && hopAnim) {
     hopAnim.t += dt * 7.2;
     if (hopAnim.t >= 1) {
      hopAnim.t = 0;
      hopAnim.seg++;
      g.fx('tap');
      g.note?.(58 + hopAnim.seg * 2, 0.05, 'sine', 0.1);
      if (hopAnim.seg >= hopAnim.path.length - 1) {
       const doneP = hopAnim.pawn, tgt = hopAnim.targetPos;
       hopAnim = null;
       completePawnMove(doneP, tgt);
      }
     }
     return;
    }
    if (!isHuman() && phase === 'roll') {
     aiTimer -= dt;
     if (aiTimer <= 0) startRoll();
    }
   },
   draw() {
    woodBg(c, '#2d1c13', '#1a100a', '#0f0805');
    woodFrame(c, BX - 8, BY - 8, BSIZE + 16, BSIZE + 16, 14, '#64361d', '#361c0e', '#dfb15d');
    rr(c, BX, BY, BSIZE, BSIZE, 6, '#f6efe0', '#5a3820', 2);
    const pulse = 0.55 + 0.45 * Math.sin(tPulse * 6.5);

    // Draw 4 corner yards
    const yardDefs = [
     [0, 0, PLAYERS[0]], [9, 0, PLAYERS[1]], [9, 9, PLAYERS[2]], [0, 9, PLAYERS[3]]
    ];
    for (let s = 0; s < 4; s++) {
     const [gx, gy, pl] = yardDefs[s];
     const x = BX + gx * CS, y = BY + gy * CS, w = 6 * CS;
     c.fillStyle = activeSeats.includes(s) ? pl.dark : '#3d3630';
     c.fillRect(x, y, w, w);
     rr(c, x + CS * 0.75, y + CS * 0.75, w - CS * 1.5, w - CS * 1.5, 10, '#f8f2e4', turn === s ? '#fde047' : pl.light, turn === s ? 3.2 : 1.5);
     for (let i = 0; i < 4; i++) {
      const [yc, yr] = YARDS[s][i];
      const [cx, cy] = gridXY(yc, yr);
      c.beginPath(); c.arc(cx, cy, CS * 0.44, 0, TAU);
      c.fillStyle = activeSeats.includes(s) ? pl.dark + '30' : '#00000018'; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = pl.dark; c.stroke();
     }
    }

    // Track cells
    for (let i = 0; i < 52; i++) {
     const [col, row] = TRACK[i];
     const x = BX + col * CS, y = BY + row * CS;
     let fill = '#faf4e6';
     if (i === 0) fill = PLAYERS[0].light;
     else if (i === 13) fill = PLAYERS[1].light;
     else if (i === 26) fill = PLAYERS[2].light;
     else if (i === 39) fill = PLAYERS[3].light;
     c.fillStyle = fill;
     c.fillRect(x, y, CS, CS);
     c.strokeStyle = '#9c8669'; c.lineWidth = 1;
     c.strokeRect(x, y, CS, CS);
     if (SAFE_TILES.has(i)) {
      drawStar(x + CS / 2, y + CS / 2, CS * 0.34, [0, 13, 26, 39].includes(i) ? '#ffffffdd' : '#d97706');
     }
    }
    // Home-stretch entry arrows on the 4 outer center turn squares
    for (const [col, row, arrow, sIdx] of [[0,7,'→',0],[7,0,'↓',1],[14,7,'←',2],[7,14,'↑',3]]) {
     const [ax, ay] = gridXY(col, row);
     txt(c, arrow, ax, ay + 0.5, 15, PLAYERS[sIdx].dark, 'center', 900);
    }

    // Colored Home Stretch Lanes
    for (let s = 0; s < 4; s++) {
     for (const [col, row] of HOME_LANES[s]) {
      const x = BX + col * CS, y = BY + row * CS;
      c.fillStyle = PLAYERS[s].light + 'aa';
      c.fillRect(x, y, CS, CS);
      c.strokeStyle = PLAYERS[s].dark; c.lineWidth = 1;
      c.strokeRect(x, y, CS, CS);
     }
    }

    // Center 3x3 Crown Triangles
    const cx0 = BX + 6 * CS, cy0 = BY + 6 * CS, cw = 3 * CS, midX = cx0 + cw / 2, midY = cy0 + cw / 2;
    const tris = [
     [0, [cx0, cy0, cx0, cy0 + cw, midX, midY]],
     [1, [cx0, cy0, cx0 + cw, cy0, midX, midY]],
     [2, [cx0 + cw, cy0, cx0 + cw, cy0 + cw, midX, midY]],
     [3, [cx0, cy0 + cw, cx0 + cw, cy0 + cw, midX, midY]]
    ];
    for (const [s, pts] of tris) {
     c.beginPath(); c.moveTo(pts[0], pts[1]); c.lineTo(pts[2], pts[3]); c.lineTo(pts[4], pts[5]); c.closePath();
     c.fillStyle = PLAYERS[s].dark; c.fill();
     c.strokeStyle = '#fef3c7'; c.lineWidth = 1.5; c.stroke();
    }
    glossDisc(c, midX, midY, 17, '#fef08a', '#b45309', '#fff', '♛', '#3b1d06');

    // Target destination preview arc when picking a pawn
    const legal = (isHuman() && phase === 'pick') ? legalPawns(turn, dieVal) : [];
    const previewPw = (hoverPawn && legal.includes(hoverPawn)) ? hoverPawn : (legal.length ? legal[selChoice % legal.length] : null);
    if (previewPw) {
     const np = previewPw.pos === -1 ? 0 : previewPw.pos + dieVal;
     const [sx, sy] = pawnScreenXY(previewPw.seat, previewPw.idx, previewPw.pos);
     const [tx, ty] = pawnScreenXY(previewPw.seat, previewPw.idx, np);
     c.save();
     c.setLineDash([5, 4]); c.strokeStyle = '#fde047'; c.lineWidth = 2.5;
     c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + tx) / 2, Math.min(sy, ty) - 24, tx, ty); c.stroke();
     c.setLineDash([]);
     c.beginPath(); c.arc(tx, ty, 12 + pulse * 3, 0, TAU);
     c.strokeStyle = '#fde047'; c.lineWidth = 2.6; c.stroke();
     c.restore();
    }

    // Group stationary pawns by cell so overlapping pawns fan cleanly
    const cellGroups = new Map();
    for (const s of activeSeats) {
     for (const pw of pawns[s]) {
      if (hopAnim && hopAnim.pawn === pw) continue;
      const [px, py] = pawnScreenXY(pw.seat, pw.idx, pw.pos);
      const key = `${Math.round(px)},${Math.round(py)}`;
      if (!cellGroups.has(key)) cellGroups.set(key, []);
      cellGroups.get(key).push({ pw, px, py });
     }
    }
    for (const list of cellGroups.values()) {
     list.forEach((item, idx) => {
      const spread = list.length > 1 ? 7 : 0;
      const ang = (idx / list.length) * TAU;
      const canPick = legal.includes(item.pw);
      const bounce = canPick ? Math.sin(tPulse * 8 + idx) * 2.5 : 0;
      const x = item.px + Math.cos(ang) * spread;
      const y = item.py + Math.sin(ang) * spread - Math.abs(bounce);
      const isKeySel = canPick && previewPw === item.pw;
      if (canPick) {
       c.beginPath(); c.arc(x, y, 15.5 + pulse * 2, 0, TAU);
       c.fillStyle = isKeySel ? 'rgba(253,224,71,0.45)' : 'rgba(255,255,255,0.28)';
       c.fill();
       c.lineWidth = isKeySel ? 2.8 : 1.8; c.strokeStyle = isKeySel ? '#fde047' : '#fff'; c.stroke();
      }
      const pl = PLAYERS[item.pw.seat];
      glossDisc(c, x, y, 11.5, pl.light, pl.dark, canPick ? '#fef08a' : '#fff', String(item.pw.idx + 1), '#111');
     });
    }

    // Animated Hopping Pawn
    if (hopAnim) {
     const a = hopAnim.path[hopAnim.seg], b = hopAnim.path[hopAnim.seg + 1];
     const u = clamp(hopAnim.t, 0, 1);
     const x = a[0] + (b[0] - a[0]) * u;
     const y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 18;
     const pl = PLAYERS[hopAnim.pawn.seat];
     glossDisc(c, x, y, 13, pl.light, pl.dark, '#fde047', String(hopAnim.pawn.idx + 1), '#111');
    }

    // Left Sidebar (x=14..216): Seat cards
    rr(c, 14, 24, 202, 492, 14, 'rgba(20,12,8,0.9)', 'rgba(223,169,81,0.34)', 1.5);
    txt(c, 'CROWN LUDO', 115, 48, 16, '#e6b85c', 'center', 900);
    txt(c, quick ? 'QUICK 2-PAWN' : local ? '2P DUEL' : '4-PLAYER RACE', 115, 66, 10, '#bba487', 'center', 700);
    for (let idx = 0; idx < activeSeats.length; idx++) {
     const s = activeSeats[idx];
     const done = pawns[s].filter(p => p.pos === 56).length;
     hudCard(c, 24, 84 + idx * 72, 182, 62, PLAYERS[s].name.toUpperCase(), `${done} / ${pawnsPerPlayer} Home`, turn === s ? 'TURN' : '', PLAYERS[s].light, turn === s);
    }

    // Right Sidebar (x=744..946): Dice Tray, Roll Button & Log
    rr(c, 744, 24, 202, 492, 14, 'rgba(20,12,8,0.9)', 'rgba(223,169,81,0.34)', 1.5);
    txt(c, 'ROYAL DIE', 845, 52, 13, '#e6b85c', 'center', 900);
    rr(c, 764, 70, 162, 132, 14, 'rgba(13,44,32,0.92)', 'rgba(223,169,81,0.44)', 1.6);
    if (phase === 'rolling') {
     dk.drawDie(845, 136, 70, 1 + (Math.floor(rollTimer * 40) % 6), true, '#fde047', rollTimer * 26);
    } else {
     dk.drawDie(845, 136, 70, dieVal, phase === 'pick' || dieVal === 6, PLAYERS[turn].light, 0);
    }

    const canRoll = isHuman() && phase === 'roll';
    tableBtn(c, 764, 222, 162, 46, canRoll ? 'ROLL DIE (SPACE)' : (phase === 'pick' ? 'PICK PAWN' : 'WAIT...'), canRoll, !canRoll, PLAYERS[turn].light);

    rr(c, 764, 282, 162, 102, 10, 'rgba(34,21,14,0.9)', 'rgba(255,255,255,0.1)', 1);
    txt(c, 'TURN STATUS', 845, 297, 10, '#e6b85c', 'center', 800);
    wrapTxt(c, statusMsg, 845, 323, 146, 14, 11, '#f8fafc', 'center', 700);
    wrapTxt(c, recentLog, 845, 362, 146, 13, 10, '#cbb698', 'center', 600);

    rr(c, 764, 396, 162, 104, 10, 'rgba(28,17,11,0.88)', 'rgba(223,169,81,0.2)', 1);
    txt(c, 'RULES REMINDER', 845, 414, 10, '#e6b85c', 'center', 800);
    txt(c, '• Roll 6 to exit yard', 776, 434, 10, '#d8c5aa', 'left', 600);
    txt(c, '• ★ Squares are safe', 776, 452, 10, '#d8c5aa', 'left', 600);
    txt(c, '• Capture = Bonus Roll', 776, 470, 10, '#d8c5aa', 'left', 600);
    txt(c, '• Exact roll into Crown', 776, 488, 10, '#d8c5aa', 'left', 600);
   },
   key(code) {
    if (phase === 'over' || !isHuman()) return;
    if (code === 'Space') {
     if (phase === 'roll') { startRoll(); return; }
     if (phase === 'pick') {
      const leg = legalPawns(turn, dieVal);
      if (leg.length) beginPawnMove(leg[selChoice % leg.length]);
      return;
     }
    }
    if (phase === 'pick') {
     const leg = legalPawns(turn, dieVal);
     if (!leg.length) return;
     if (code === 'ArrowLeft' || code === 'ArrowUp') { selChoice = (selChoice - 1 + leg.length) % leg.length; g.fx('click'); }
     else if (code === 'ArrowRight' || code === 'ArrowDown') { selChoice = (selChoice + 1) % leg.length; g.fx('click'); }
     else if (code === 'Enter') beginPawnMove(leg[selChoice % leg.length]);
     else if (/^Digit[1-4]$/.test(code)) {
      const idx = Number(code.slice(5)) - 1;
      const found = leg.find(p => p.idx === idx);
      if (found) beginPawnMove(found);
     }
    }
   },
   pointer(type, x, y) {
    if (type === 'move') {
     hoverPawn = null;
     if (phase === 'pick' && isHuman()) {
      for (const pw of legalPawns(turn, dieVal)) {
       const [px, py] = pawnScreenXY(pw.seat, pw.idx, pw.pos);
       if (Math.hypot(x - px, y - py) < 28) { hoverPawn = pw; break; }
      }
     }
     return;
    }
    if (type !== 'down' || phase === 'over' || !isHuman()) return;
    if (phase === 'roll' && (hitRect(x, y, 764, 70, 162, 132) || hitRect(x, y, 764, 222, 162, 46))) {
     startRoll();
     return;
    }
    if (phase === 'pick') {
     const leg = legalPawns(turn, dieVal);
     let best = null, bestD = 32;
     for (const pw of leg) {
      const [px, py] = pawnScreenXY(pw.seat, pw.idx, pw.pos);
      const d = Math.hypot(x - px, y - py);
      if (d < bestD) { bestD = d; best = pw; }
     }
     if (best) beginPawnMove(best);
    }
   }
  };
 }

 registerGame({
  id: 'ludo',
  title: 'Crown Ludo',
  cat: 'Strategy',
  counterpart: 'Ludo / Sorry!',
  create: createLudo,
  description: 'Roll a 6 to launch pawns out of your home yard, dodge rival captures on golden Star squares, and race all four pawns into the center Crown!',
  guide: 'Click Die or glowing pawn,Space|Roll / Move,← →|Cycle pawn,1–4|Select pawn',
  modes: ['4-Player Race', 'Quick 2-Pawn'],
  modeDetails: [
   'Classic 4-player cross-board Ludo race against Emerald, Gold, and Sapphire AI opponents.',
   'Fast 2-Pawn blitz starting with one pawn already on the track for immediate action and captures.'
  ],
  couch: [
   'Head-to-head Red vs Gold Ludo on one board. Roll 6 to launch and earn bonus rolls, knock rivals back, and reach the crown first.',
   'Click Die or pawn,Space|Roll / Move,1–4|Pick pawn'
  ],
  mastery: [
   'Park pawns on golden Star squares to stay immune to capture, and hunt rival pawns for free bonus rolls!',
   'Launch a pawn and land safely on a Star square',
   'Knock an opponent pawn back to their yard',
   'Bring all your pawns home to win Crown Ludo'
  ],
  playTips: 'Spread two pawns onto the track early so you always have tactical choices. Wait just behind an enemy pawn near non-safe corners — capturing grants both a huge setback to your rival and an extra roll!',
  aliases: 'ludo sorry parcheesi pachisi cross board dice pawns race star safe crown tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#3d2214', '#1f1109', '#0e0704');
   h.rr(h.c, 160, 20, 280, 280, 14, '#f8f1e1', '#dfa951', 3);
   h.rect(168, 28, 102, 102, '#dc2626');
   h.rect(330, 28, 102, 102, '#16a34a');
   h.rect(330, 190, 102, 102, '#eab308');
   h.rect(168, 190, 102, 102, '#2563eb');
   h.rect(168, 146, 102, 28, '#f87171');
   h.rect(286, 28, 28, 102, '#4ade80');
   h.rect(330, 146, 102, 28, '#fde047');
   h.rect(286, 190, 28, 102, '#60a5fa');
   h.path([270, 130, 270, 190, 300, 160], '#b91c1c');
   h.path([270, 130, 330, 130, 300, 160], '#15803d');
   h.path([330, 130, 330, 190, 300, 160], '#ca8a04');
   h.path([270, 190, 330, 190, 300, 160], '#1d4ed8');
   h.dot(300, 160, 16, '#fef08a');
   h.place(476, 162 + h.float * 5, 1, 0.2 + h.tilt * 0.1, () => {
    h.rr(h.c, -26, -26, 52, 52, 10, '#fffdf6', '#cbd5e1', 2);
    for (const [dx, dy] of [[-12, -13], [12, -13], [-12, 0], [12, 0], [-12, 13], [12, 13]]) h.dot(dx, dy, 4.5, '#0f172a');
   });
   h.sparkle(300, 160, 13, '#ffffff');
  }
 });

 // =========================================================================
 // GAME 6: CHUTES & LADDERS (snakes)
 // =========================================================================
 function createSnakes(g) {
  const c = g.ctx, dk = diceKit(c);
  const turbo = g.mode === 1, local = g.mode === 2;

  const LADDERS = [
   [4, 25], [13, 46], [22, 41], [33, 49],
   [42, 63], [50, 69], [62, 81], [74, 92]
  ];
  const SNAKES = [
   [27, 7, '#16a34a', '#bbf7d0'],
   [38, 17, '#e11d48', '#fecdd3'],
   [54, 31, '#7c3aed', '#e9d5ff'],
   [66, 45, '#0284c7', '#bae6fd'],
   [76, 58, '#ea580c', '#fed7aa'],
   [89, 53, '#dc2626', '#fef08a'],
   [95, 73, '#0d9488', '#99f6e4'],
   [98, 79, '#9333ea', '#fde047']
  ];
  const LADDER_MAP = Object.fromEntries(LADDERS);
  const SNAKE_MAP = Object.fromEntries(SNAKES.map(s => [s[0], s]));

  const GX = 38, GY = 24, BSIZE = 492, CELL = BSIZE / 10;

  function sqXY(sq) {
   if (sq <= 0) return [GX - 14, GY + BSIZE - CELL * 0.5];
   const s = clamp(sq, 1, 100);
   const rBot = Math.floor((s - 1) / 10);
   const col = rBot % 2 === 0 ? (s - 1) % 10 : 9 - ((s - 1) % 10);
   return [GX + (col + 0.5) * CELL, GY + (9 - rBot + 0.5) * CELL];
  }

  function snakePt(headSq, tailSq, u) {
   const [hx, hy] = sqXY(headSq), [tx, ty] = sqXY(tailSq);
   const dx = tx - hx, dy = ty - hy, len = Math.hypot(dx, dy) || 1;
   const nx = -dy / len, ny = dx / len;
   const wave = Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI) * 20;
   return [hx + dx * u + nx * wave, hy + dy * u + ny * wave];
  }

  const racers = local
   ? [
      { name: 'Player 1', light: '#38bdf8', dark: '#0369a1', sq: 0, boosts: 0, human: true },
      { name: 'Player 2', light: '#fb7185', dark: '#be123c', sq: 0, boosts: 0, human: true }
     ]
   : [
      { name: 'You', light: '#38bdf8', dark: '#0369a1', sq: 0, boosts: turbo ? 3 : 0, human: true },
      { name: 'Crimson AI', light: '#fb7185', dark: '#be123c', sq: 0, boosts: turbo ? 3 : 0, human: false },
      { name: 'Emerald AI', light: '#4ade80', dark: '#15803d', sq: 0, boosts: turbo ? 3 : 0, human: false },
      { name: 'Amber AI', light: '#fde047', dark: '#ca8a04', sq: 0, boosts: turbo ? 3 : 0, human: false }
     ];

  let turn = 0;
  let phase = 'roll'; // 'roll' | 'rolling' | 'nudge' | 'hopping' | 'portal' | 'over'
  let dieVal = 6;
  let effectiveRoll = 6;
  let rollTimer = 0;
  let aiTimer = 0;
  let hopAnim = null; // { racer, steps: [sq,...], idx, t, extraTurn }
  let portalAnim = null; // { racer, type: 'ladder'|'snake', fromSq, toSq, t, extraTurn }
  let score = 0;
  let laddersClimbed = 0;
  let medLadder = false, med75 = false;
  let statusMsg = 'Roll the 3D die to begin the race to 100!';
  let eventTicker = 'Climb wooden ladders · Avoid coiled snakes!';

  const curRacer = () => racers[turn];

  function startRoll() {
   if (phase !== 'roll') return;
   dieVal = rollD6();
   effectiveRoll = dieVal;
   phase = 'rolling';
   rollTimer = 0.36;
   g.fx('click');
   g.note?.(58 + dieVal * 2, 0.08, 'triangle', 0.14);
  }

  function resolveLandingTarget(startSq, roll) {
   const steps = [];
   let cur = startSq;
   let dir = 1;
   for (let i = 0; i < roll; i++) {
    cur += dir;
    if (cur > 100) { cur = 99; dir = -1; }
    steps.push(cur);
   }
   return steps;
  }

  function finishRoll() {
   const r = curRacer();
   if (turbo && r.boosts > 0) {
    if (r.human) {
     phase = 'nudge';
     statusMsg = `Rolled ${dieVal}! Keep (Space) or Nudge -1 / +1 (${r.boosts} left)`;
     return;
    } else {
     // Smart AI checks if -1 or +1 hits a ladder or dodges a snake!
     const evalRoll = rv => {
      const end = resolveLandingTarget(r.sq, rv).slice(-1)[0];
      if (end === 100) return 999;
      if (LADDER_MAP[end]) return LADDER_MAP[end] + 40;
      if (SNAKE_MAP[end]) return SNAKE_MAP[end][1] - 40;
      return end;
     };
     const base = evalRoll(dieVal);
     const plus = dieVal < 6 ? evalRoll(dieVal + 1) : -999;
     const minus = dieVal > 1 ? evalRoll(dieVal - 1) : -999;
     if (plus > base + 12) { effectiveRoll = dieVal + 1; r.boosts--; eventTicker = `${r.name} used Turbo +1!`; }
     else if (minus > base + 12) { effectiveRoll = dieVal - 1; r.boosts--; eventTicker = `${r.name} used Turbo -1!`; }
    }
   }
   launchHop(effectiveRoll);
  }

  function launchHop(stepsCount) {
   const r = curRacer();
   const steps = resolveLandingTarget(r.sq, stepsCount);
   const extraTurn = dieVal === 6;
   phase = 'hopping';
   hopAnim = { racer: r, fromSq: r.sq, steps, idx: 0, t: 0, extraTurn };
   statusMsg = `${r.name} advances ${stepsCount} spaces...`;
  }

  function afterMove(r, extraTurn) {
   if (!local && r === racers[0]) {
    score = Math.max(score, r.sq * 8 + laddersClimbed * 60);
    g.score(score);
    if (r.sq >= 75 && !med75) { med75 = true; g.medal(1); }
   }
   if (r.sq >= 100) {
    phase = 'over';
    const [wx, wy] = sqXY(100);
    g.burst(wx, wy, '#fde047', 30);
    if (!local && r === racers[0]) {
     score += 650;
     g.score(score);
     g.medal(2);
     g.fx('clear');
    }
    const title = local ? `${r.name} Reached 100!` : (r === racers[0] ? 'Victory at Square 100!' : `${r.name} Won the Race`);
    g.over(title, `Final: ${racers.map(p => `${p.name} #${p.sq}`).join(' · ')}`);
    return;
   }
   if (extraTurn) {
    phase = 'roll';
    statusMsg = `${r.name} rolled a 6 — BONUS ROLL!`;
    if (!r.human) aiTimer = 0.45;
   } else {
    turn = (turn + 1) % racers.length;
    phase = 'roll';
    statusMsg = `${curRacer().name}'s turn — Roll die!`;
    if (!curRacer().human) aiTimer = 0.42;
   }
  }

  function drawLadder(sqA, sqB) {
   const [x1, y1] = sqXY(sqA), [x2, y2] = sqXY(sqB);
   const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
   const nx = (-dy / len) * 9, ny = (dx / len) * 9;
   c.save();
   c.lineCap = 'round';
   // Shadow
   c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 5;
   c.beginPath(); c.moveTo(x1 + nx + 2, y1 + ny + 3); c.lineTo(x2 + nx + 2, y2 + ny + 3);
   c.moveTo(x1 - nx + 2, y1 - ny + 3); c.lineTo(x2 - nx + 2, y2 - ny + 3); c.stroke();
   // Rungs
   const rungs = Math.max(4, Math.floor(len / 18));
   for (let i = 1; i < rungs; i++) {
    const u = i / rungs;
    const rx = x1 + dx * u, ry = y1 + dy * u;
    c.strokeStyle = '#92400e'; c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(rx - nx, ry - ny); c.lineTo(rx + nx, ry + ny); c.stroke();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(rx - nx, ry - ny); c.lineTo(rx + nx, ry + ny); c.stroke();
   }
   // Wooden side rails
   for (const s of [-1, 1]) {
    c.strokeStyle = '#78350f'; c.lineWidth = 5.5;
    c.beginPath(); c.moveTo(x1 + nx * s, y1 + ny * s); c.lineTo(x2 + nx * s, y2 + ny * s); c.stroke();
    c.strokeStyle = '#d97706'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x1 + nx * s, y1 + ny * s); c.lineTo(x2 + nx * s, y2 + ny * s); c.stroke();
   }
   c.restore();
  }

  function drawSnake(headSq, tailSq, bodyCol, spotCol) {
   const segs = 28;
   const pts = [];
   for (let i = 0; i <= segs; i++) pts.push(snakePt(headSq, tailSq, i / segs));
   c.save();
   c.lineCap = 'round'; c.lineJoin = 'round';
   // Shadow
   c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + 2, y + 3) : c.moveTo(x + 2, y + 3));
   c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 10; c.stroke();
   // Outline & Body
   c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
   c.strokeStyle = '#1f1610'; c.lineWidth = 10.5; c.stroke();
   c.strokeStyle = bodyCol; c.lineWidth = 7.5; c.stroke();
   // Scale stripes
   for (let i = 2; i < segs - 1; i += 3) {
    c.beginPath(); c.arc(pts[i][0], pts[i][1], 2.2, 0, TAU);
    c.fillStyle = spotCol; c.fill();
   }
   // Head & eyes + forked tongue
   const [hx, hy] = pts[0], [nx, ny] = pts[1];
   const ang = Math.atan2(hy - ny, hx - nx);
   c.save();
   c.translate(hx, hy); c.rotate(ang);
   // Forked red tongue
   c.strokeStyle = '#ef4444'; c.lineWidth = 1.6;
   c.beginPath(); c.moveTo(7, 0); c.lineTo(13, 0); c.lineTo(16, -3); c.moveTo(13, 0); c.lineTo(16, 3); c.stroke();
   // Oval head
   c.beginPath(); c.ellipse(0, 0, 8.5, 6.2, 0, 0, TAU);
   c.fillStyle = bodyCol; c.fill();
   c.lineWidth = 1.5; c.strokeStyle = '#1f1610'; c.stroke();
   // Eyes
   for (const ey of [-2.8, 2.8]) {
    c.beginPath(); c.arc(2.2, ey, 2, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(2.8, ey, 1, 0, TAU); c.fillStyle = '#000'; c.fill();
   }
   c.restore();
   c.restore();
  }

  return {
   update(dt) {
    if (phase === 'over') return;
    if (phase === 'rolling') {
     rollTimer -= dt;
     if (rollTimer <= 0) finishRoll();
     return;
    }
    if (phase === 'hopping' && hopAnim) {
     hopAnim.t += dt * 7.5;
     if (hopAnim.t >= 1) {
      hopAnim.t = 0;
      const reached = hopAnim.steps[hopAnim.idx];
      hopAnim.racer.sq = reached;
      hopAnim.fromSq = reached;
      hopAnim.idx++;
      g.fx('tap');
      g.note?.(56 + (reached % 12) * 2, 0.05, 'sine', 0.1);
      if (hopAnim.idx >= hopAnim.steps.length) {
       const r = hopAnim.racer, ex = hopAnim.extraTurn;
       hopAnim = null;
       if (LADDER_MAP[r.sq]) {
        const dest = LADDER_MAP[r.sq];
        phase = 'portal';
        portalAnim = { racer: r, type: 'ladder', fromSq: r.sq, toSq: dest, t: 0, extraTurn: ex };
        eventTicker = `${r.name} climbs Ladder ${r.sq} → ${dest}!`;
        const [px, py] = sqXY(r.sq);
        g.fx('score'); g.burst(px, py, '#fde047', 16); g.popup(px, py - 18, `LADDER ↑ ${dest}`, '#86efac');
        if (!local && r === racers[0]) {
         laddersClimbed++;
         if (laddersClimbed >= 2 && !medLadder) { medLadder = true; g.medal(0); }
        }
       } else if (SNAKE_MAP[r.sq]) {
        const dest = SNAKE_MAP[r.sq][1];
        phase = 'portal';
        portalAnim = { racer: r, type: 'snake', fromSq: r.sq, toSq: dest, t: 0, extraTurn: ex };
        eventTicker = `${r.name} slides Snake ${r.sq} → ${dest}!`;
        const [px, py] = sqXY(r.sq);
        g.fx('hit'); g.shake(4); g.popup(px, py - 18, `SNAKE ↓ ${dest}`, '#fb7185');
       } else {
        afterMove(r, ex);
       }
      }
     }
     return;
    }
    if (phase === 'portal' && portalAnim) {
     portalAnim.t += dt * (portalAnim.type === 'ladder' ? 1.85 : 1.55);
     if (portalAnim.t >= 1) {
      const r = portalAnim.racer, dest = portalAnim.toSq, ex = portalAnim.extraTurn;
      r.sq = dest;
      const [px, py] = sqXY(dest);
      if (portalAnim.type === 'ladder') g.burst(px, py, '#86efac', 14);
      portalAnim = null;
      afterMove(r, ex);
     }
     return;
    }
    if (!curRacer().human && phase === 'roll') {
     aiTimer -= dt;
     if (aiTimer <= 0) startRoll();
    }
   },
   draw() {
    woodBg(c, '#2d2015', '#1a120c', '#0e0a07');
    woodFrame(c, GX - 8, GY - 8, BSIZE + 16, BSIZE + 16, 14, '#60381e', '#381e0f', '#dfa951');

    // 10x10 Boustrophedon Board Tiles
    const palettes = ['#f8eed6', '#e6f4d8', '#fbe5c8', '#dceefb'];
    for (let sq = 1; sq <= 100; sq++) {
     const rBot = Math.floor((sq - 1) / 10);
     const col = rBot % 2 === 0 ? (sq - 1) % 10 : 9 - ((sq - 1) % 10);
     const x = GX + col * CELL, y = GY + (9 - rBot) * CELL;
     let bg = palettes[(rBot + col) % palettes.length];
     if (sq === 100) bg = '#fde047';
     else if (sq === 1) bg = '#bbf7d0';
     c.fillStyle = bg;
     c.fillRect(x, y, CELL, CELL);
     c.strokeStyle = 'rgba(110,80,45,0.28)'; c.lineWidth = 1;
     c.strokeRect(x, y, CELL, CELL);
     txt(c, String(sq), x + 7, y + 10, 10, sq === 100 ? '#713f12' : '#5e4427', 'left', 800);
     if (sq === 100) txt(c, '♛', x + CELL / 2, y + CELL / 2 + 5, 22, '#92400e', 'center', 900);
     // Subtle boustrophedon direction arrow on row ends
     if (sq % 10 === 0 && sq < 100) txt(c, '↑', x + CELL - 9, y + 10, 10, 'rgba(120,80,40,0.45)', 'center', 800);
     else if (sq % 10 === 1) txt(c, rBot % 2 === 0 ? '→' : '←', x + CELL - 10, y + 10, 9, 'rgba(120,80,40,0.4)', 'center', 800);
    }

    // Draw Ladders then Snakes
    for (const [a, b] of LADDERS) drawLadder(a, b);
    for (const [hSq, tSq, col, spot] of SNAKES) drawSnake(hSq, tSq, col, spot);

    // Draw Racers
    racers.forEach((r, idx) => {
     let x, y;
     if (hopAnim && hopAnim.racer === r) {
      const [ax, ay] = sqXY(hopAnim.fromSq);
      const [bx, by] = sqXY(hopAnim.steps[hopAnim.idx]);
      const u = clamp(hopAnim.t, 0, 1);
      x = ax + (bx - ax) * u;
      y = ay + (by - ay) * u - Math.sin(u * Math.PI) * 18;
     } else if (portalAnim && portalAnim.racer === r) {
      const u = clamp(portalAnim.t, 0, 1);
      if (portalAnim.type === 'ladder') {
       const [ax, ay] = sqXY(portalAnim.fromSq), [bx, by] = sqXY(portalAnim.toSq);
       x = ax + (bx - ax) * u; y = ay + (by - ay) * u;
      } else {
       [x, y] = snakePt(portalAnim.fromSq, portalAnim.toSq, u);
      }
     } else {
      const [sx, sy] = sqXY(r.sq);
      const offX = ((idx % 2) * 2 - 1) * 9, offY = (idx < 2 ? -1 : 1) * 7;
      x = sx + offX; y = sy + offY;
     }
     const isCur = idx === turn;
     glossDisc(c, x, y, isCur ? 12.5 : 10.5, r.light, r.dark, isCur ? '#fde047' : '#fff', String(idx + 1), '#0b1220');
    });

    // Right Dashboard (x=554..940)
    const sx = 554, sw = 386;
    rr(c, sx, 24, sw, 492, 14, 'rgba(19,13,9,0.9)', 'rgba(223,169,81,0.32)', 1.5);
    txt(c, 'CHUTES & LADDERS', sx + sw / 2, 50, 18, '#e6b85c', 'center', 900);
    txt(c, turbo ? 'TURBO BOOST MODE (3 NUDGES)' : local ? '2-PLAYER BOARD RACE' : 'CLASSIC 100 RACE', sx + sw / 2, 70, 11, '#bca78a', 'center', 700);

    // 3D Die Tray + Roll / Nudge Controls
    rr(c, sx + 18, 86, sw - 36, 134, 14, 'rgba(14,44,32,0.9)', 'rgba(223,169,81,0.42)', 1.5);
    if (phase === 'rolling') {
     dk.drawDie(sx + 84, 152, 68, 1 + (Math.floor(rollTimer * 42) % 6), true, '#fde047', rollTimer * 28);
    } else {
     dk.drawDie(sx + 84, 152, 68, effectiveRoll, dieVal === 6 || phase === 'nudge', curRacer().light, 0);
    }

    if (phase === 'nudge') {
     txt(c, `TURBO NUDGE (${curRacer().boosts} left)`, sx + 252, 108, 12, '#fde047', 'center', 800);
     tableBtn(c, sx + 150, 122, 64, 38, '-1 (←)', false, dieVal <= 1, '#fb7185');
     tableBtn(c, sx + 220, 122, 72, 38, `GO ${dieVal}`, true, false, '#4ade80');
     tableBtn(c, sx + 298, 122, 64, 38, '+1 (→)', false, dieVal >= 6, '#38bdf8');
     const targetPreview = resolveLandingTarget(curRacer().sq, dieVal).slice(-1)[0];
     txt(c, `Lands on #${targetPreview}${LADDER_MAP[targetPreview] ? ' (Ladder!)' : SNAKE_MAP[targetPreview] ? ' (Snake!)' : ''}`, sx + 254, 184, 11, '#e2e8f0', 'center', 700);
    } else {
     const canRoll = curRacer().human && phase === 'roll';
     tableBtn(c, sx + 154, 116, 198, 48, canRoll ? 'ROLL DIE (SPACE)' : `${curRacer().name.toUpperCase()}...`, canRoll, !canRoll, curRacer().light);
     txt(c, statusMsg.slice(0, 36), sx + 253, 186, 11, '#d8c7af', 'center', 700);
    }

    // Event Ticker
    rr(c, sx + 18, 232, sw - 36, 36, 9, 'rgba(34,22,14,0.9)', 'rgba(255,255,255,0.1)', 1);
    txt(c, eventTicker, sx + sw / 2, 250, 12, '#fde047', 'center', 800);

    // Player Race Progress Bars
    racers.forEach((r, i) => {
     const ry = 282 + i * 56;
     const isCur = i === turn;
     rr(c, sx + 18, ry, sw - 36, 48, 10, 'rgba(28,18,12,0.88)', isCur ? r.light : 'rgba(255,255,255,0.1)', isCur ? 2 : 1);
     glossDisc(c, sx + 40, ry + 24, 11, r.light, r.dark, '#fff', String(i + 1), '#0b1220');
     txt(c, r.name + (turbo ? `  ⚡${r.boosts}` : ''), sx + 60, ry + 16, 12, '#f8fafc', 'left', 800);
     txt(c, `Square ${r.sq} / 100`, sx + sw - 30, ry + 16, 12, r.light, 'right', 800);
     rr(c, sx + 60, ry + 30, sw - 92, 8, 4, 'rgba(0,0,0,0.5)');
     if (r.sq > 0) rr(c, sx + 60, ry + 30, Math.max(8, (sw - 92) * (r.sq / 100)), 8, 4, r.light);
    });
   },
   key(code) {
    if (phase === 'over' || !curRacer().human) return;
    if (phase === 'roll' && (code === 'Space' || code === 'Enter')) { startRoll(); return; }
    if (phase === 'nudge') {
     if (code === 'ArrowLeft' && dieVal > 1) { curRacer().boosts--; effectiveRoll = dieVal - 1; eventTicker = `Turbo Nudge -1 → ${effectiveRoll}!`; launchHop(effectiveRoll); }
     else if (code === 'ArrowRight' && dieVal < 6) { curRacer().boosts--; effectiveRoll = dieVal + 1; eventTicker = `Turbo Nudge +1 → ${effectiveRoll}!`; launchHop(effectiveRoll); }
     else if (code === 'Space' || code === 'Enter') launchHop(dieVal);
    }
   },
   pointer(type, x, y) {
    if (type !== 'down' || phase === 'over' || !curRacer().human) return;
    const sx = 554;
    if (phase === 'roll' && hitRect(x, y, sx + 18, 86, 350, 134)) { startRoll(); return; }
    if (phase === 'nudge') {
     if (hitRect(x, y, sx + 150, 122, 64, 38) && dieVal > 1) { curRacer().boosts--; effectiveRoll = dieVal - 1; eventTicker = `Turbo Nudge -1 → ${effectiveRoll}!`; launchHop(effectiveRoll); }
     else if (hitRect(x, y, sx + 220, 122, 72, 38)) { launchHop(dieVal); }
     else if (hitRect(x, y, sx + 298, 122, 64, 38) && dieVal < 6) { curRacer().boosts--; effectiveRoll = dieVal + 1; eventTicker = `Turbo Nudge +1 → ${effectiveRoll}!`; launchHop(effectiveRoll); }
    }
   }
  };
 }

 registerGame({
  id: 'snakes',
  title: 'Chutes & Ladders',
  cat: 'Strategy',
  counterpart: 'Snakes & Ladders',
  create: createSnakes,
  description: 'Roll the 3D die and race across an illustrated 10×10 board — climb wooden ladders skyward, dodge curving coiled snakes, and hit Square 100 first!',
  guide: 'Click Roll or Space|Roll Die,← / →|Turbo Nudge (-1/+1 in Turbo mode)',
  modes: ['Classic 100', 'Turbo Boost'],
  modeDetails: [
   'Classic 4-player race from Square 1 to 100 with 8 wooden ladders, 8 coiled snakes, and bonus rolls on 6.',
   'Tactical Turbo Boost race: spend 3 Turbo Charges to nudge any die roll by -1 or +1 to catch ladders or dodge snakes!'
  ],
  couch: [
   'Two-player race to Square 100 on one illustrated board. Roll a 6 for a bonus roll and bounce back on exact overshoots!',
   'Click Roll or Space|Roll Die'
  ],
  mastery: [
   'Roll 6 for bonus turns, and in Turbo Boost save your ±1 nudges to dodge late-board snakes like 98 and 95!',
   'Climb 2 wooden ladders in a single race',
   'Reach Square 75 or higher',
   'Win the race to Square 100'
  ],
  playTips: 'In Turbo Boost mode, save at least one ±1 nudge for the final top row (squares 91–99) where snakes 95 and 98 guard the golden crown at Square 100.',
  aliases: 'snakes ladders chutes board game 100 dice race kids classic family tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'ArrowLeft', 'ArrowRight'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#2e4a2b', '#182b18', '#0a140b');
   h.rr(h.c, 120, 22, 360, 276, 14, '#f8eed6', '#dfa951', 3);
   const pal = ['#f8eed6', '#e6f4d8', '#fbe5c8', '#dceefb'];
   for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) {
    h.rect(132 + col * 56, 34 + r * 50, 56, 50, pal[(r + col) % 4]);
   }
   // Wooden ladder
   h.line(185, 260, 295, 65, '#92400e', 7);
   h.line(207, 270, 317, 75, '#92400e', 7);
   for (let i = 1; i <= 6; i++) {
    const u = i / 7;
    h.line(185 + 110 * u, 260 - 195 * u, 207 + 110 * u, 270 - 195 * u, '#d97706', 4.5);
   }
   // Coiled colorful snake
   const sp = [];
   for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    sp.push(410 - u * 95 + Math.sin(u * Math.PI * 3) * 26, 62 + u * 200);
   }
   h.path(sp, '#14532d', 14);
   h.path(sp, '#22c55e', 9);
   h.dot(410, 62, 11, '#16a34a');
   h.dot(406, 58, 3, '#fff'); h.dot(414, 58, 3, '#fff');
   h.dot(252, 152 + h.float * 5, 13, '#38bdf8');
   h.sparkle(160, 58, 12, '#fde047');
  }
 });

 // =========================================================================
 // GAME 7: ATLAS CONQUEST (risk)
 // =========================================================================
 function createRisk(g) {
  const c = g.ctx, dk = diceKit(c);
  const skirmish = g.mode === 1;
  const winTerritories = skirmish ? 15 : 24;

  const CONTINENTS = [
   { name: 'N. America', bonus: 4, col: '#d97706', ids: [0, 1, 2, 3] },
   { name: 'S. America', bonus: 2, col: '#16a34a', ids: [4, 5, 6] },
   { name: 'Europe',     bonus: 4, col: '#2563eb', ids: [7, 8, 9, 10] },
   { name: 'Africa',     bonus: 3, col: '#ca8a04', ids: [11, 12, 13, 14] },
   { name: 'Asia',       bonus: 5, col: '#dc2626', ids: [15, 16, 17, 18, 19, 20] },
   { name: 'Oceania',    bonus: 2, col: '#9333ea', ids: [21, 22, 23] }
  ];

  const EMPIRES = [
   { name: 'You (Sapphire)', fill: '#0284c7', light: '#38bdf8', dark: '#0c4a6e' },
   { name: 'Crimson Empire', fill: '#e11d48', light: '#fb7185', dark: '#881337' },
   { name: 'Emerald Realm',  fill: '#16a34a', light: '#4ade80', dark: '#14532d' },
   { name: 'Amber Dynasty',  fill: '#d97706', light: '#fbbf24', dark: '#78350f' }
  ];

  const TERR_DEFS = [
   // N. America (0..3)
   { id: 0,  name: 'Alaska',    cont: 0, x: 76,  y: 122, adj: [1, 2, 16] },
   { id: 1,  name: 'Canada',    cont: 0, x: 168, y: 122, adj: [0, 2, 7] },
   { id: 2,  name: 'Heartland', cont: 0, x: 146, y: 196, adj: [0, 1, 3] },
   { id: 3,  name: 'Mexico',    cont: 0, x: 138, y: 270, adj: [2, 4] },
   // S. America (4..6)
   { id: 4,  name: 'Andes',     cont: 1, x: 194, y: 336, adj: [3, 5, 6] },
   { id: 5,  name: 'Brazil',    cont: 1, x: 262, y: 356, adj: [4, 6, 11] },
   { id: 6,  name: 'Patagonia', cont: 1, x: 218, y: 432, adj: [4, 5] },
   // Europe (7..10)
   { id: 7,  name: 'Britain',   cont: 2, x: 326, y: 138, adj: [1, 8, 9] },
   { id: 8,  name: 'West Euro', cont: 2, x: 352, y: 204, adj: [7, 9, 10, 11] },
   { id: 9,  name: 'Nordics',   cont: 2, x: 416, y: 128, adj: [7, 8, 10, 15] },
   { id: 10, name: 'East Euro', cont: 2, x: 436, y: 194, adj: [8, 9, 12, 15, 17] },
   // Africa (11..14)
   { id: 11, name: 'Sahara',    cont: 3, x: 356, y: 286, adj: [5, 8, 12, 13] },
   { id: 12, name: 'Egypt',     cont: 3, x: 434, y: 276, adj: [10, 11, 13, 17] },
   { id: 13, name: 'Congo',     cont: 3, x: 400, y: 364, adj: [11, 12, 14] },
   { id: 14, name: 'Cape',      cont: 3, x: 432, y: 440, adj: [13] },
   // Asia (15..20)
   { id: 15, name: 'Ural',      cont: 4, x: 512, y: 134, adj: [9, 10, 16, 17, 19] },
   { id: 16, name: 'Siberia',   cont: 4, x: 604, y: 122, adj: [0, 15, 19, 20] },
   { id: 17, name: 'Mid East',  cont: 4, x: 504, y: 246, adj: [10, 12, 15, 18, 19] },
   { id: 18, name: 'India',     cont: 4, x: 564, y: 288, adj: [17, 19, 21] },
   { id: 19, name: 'China',     cont: 4, x: 622, y: 214, adj: [15, 16, 17, 18, 20, 21] },
   { id: 20, name: 'Japan',     cont: 4, x: 690, y: 196, adj: [16, 19] },
   // Oceania (21..23)
   { id: 21, name: 'Indonesia', cont: 5, x: 612, y: 360, adj: [18, 19, 22, 23] },
   { id: 22, name: 'Outback',   cont: 5, x: 626, y: 440, adj: [21, 23] },
   { id: 23, name: 'Tasman',    cont: 5, x: 696, y: 432, adj: [21, 22] }
  ];

  // Deal 24 territories evenly among 4 empires
  const dealOrder = shuffleArr(TERR_DEFS.map(t => t.id));
  const terrs = TERR_DEFS.map(d => ({ ...d, owner: 0, troops: skirmish ? 4 : 3 }));
  dealOrder.forEach((id, i) => {
   terrs[id].owner = i % 4;
   terrs[id].troops = (skirmish ? 4 : 3) + (i < 4 ? 1 : 0);
  });

  let turn = 0; // 0 = You, 1..3 = AI
  let phase = 'reinforce'; // 'reinforce' | 'attack' | 'fortify' | 'ai' | 'over'
  let pool = 0;
  let sel = -1;
  let fortDst = -1;
  let cursorId = terrs.find(t => t.owner === 0).id;
  let hoverId = -1;
  let blitz = false;
  let lastBattle = null; // { atkDice, defDice, atkLoss, defLoss, fromId, toId, t }
  let aiQueue = [];
  let aiTimer = 0;
  let roundNum = 1;
  let score = 0;
  let conqueredCount = 0;
  let medCap3 = false, medCont = false;
  let statusMsg = 'Click your territories to deploy reinforcements!';

  const ownedBy = p => terrs.filter(t => t.owner === p);
  const ownsContinent = (p, cont) => cont.ids.every(id => terrs[id].owner === p);

  function calcReinforcements(p) {
   const cnt = ownedBy(p).length;
   if (cnt === 0) return 0;
   let total = Math.max(3, Math.floor(cnt / 3));
   for (const cont of CONTINENTS) {
    if (ownsContinent(p, cont)) total += cont.bonus;
   }
   return total;
  }

  function connectedOwned(startId, p) {
   const seen = new Set([startId]);
   const q = [startId];
   while (q.length) {
    const u = q.pop();
    for (const v of terrs[u].adj) {
     if (terrs[v].owner === p && !seen.has(v)) { seen.add(v); q.push(v); }
    }
   }
   seen.delete(startId);
   return seen;
  }

  function checkVictory() {
   const mine = ownedBy(0).length;
   if (mine === 0) {
    phase = 'over';
    g.over('Empire Fallen', `Survived ${roundNum} rounds · Conquered ${conqueredCount} territories`);
    return true;
   }
   const aliveOthers = [1, 2, 3].filter(p => ownedBy(p).length > 0);
   if (mine >= winTerritories || aliveOthers.length === 0) {
    phase = 'over';
    score += 750 + mine * 30;
    g.score(score);
    g.medal(2);
    g.fx('clear');
    g.over('WORLD CONQUERED!', `Commanded ${mine}/24 territories in ${roundNum} rounds!`);
    return true;
   }
   return false;
  }

  function beginPlayerTurn() {
   turn = 0;
   phase = 'reinforce';
   sel = -1;
   fortDst = -1;
   pool = calcReinforcements(0);
   if (!medCont && CONTINENTS.some(ct => ownsContinent(0, ct))) {
    medCont = true; g.medal(1);
    g.popup(374, 80, 'CONTINENT CONTROL BONUS!', '#fde047');
   }
   statusMsg = `Reinforce: deploy ${pool} troops on your territories`;
  }

  function resolveCombatRound(atkId, defId) {
   const atk = terrs[atkId], def = terrs[defId];
   if (!atk || !def || atk.troops < 2 || atk.owner === def.owner) return false;
   const aCnt = Math.min(3, atk.troops - 1);
   const dCnt = Math.min(2, def.troops);
   const atkDice = Array.from({ length: aCnt }, rollD6).sort((a, b) => b - a);
   const defDice = Array.from({ length: dCnt }, rollD6).sort((a, b) => b - a);
   let aLoss = 0, dLoss = 0;
   const pairs = Math.min(aCnt, dCnt);
   for (let i = 0; i < pairs; i++) {
    if (atkDice[i] > defDice[i]) dLoss++;
    else aLoss++; // Defender wins ties!
   }
   atk.troops -= aLoss;
   def.troops -= dLoss;
   lastBattle = { atkDice, defDice, atkLoss: aLoss, defLoss: dLoss, fromId: atkId, toId: defId, t: 0.7 };

   if (def.troops <= 0) {
    def.owner = atk.owner;
    const moveTroops = Math.max(1, atk.troops - 1);
    def.troops = moveTroops;
    atk.troops = 1;
    g.fx('score');
    g.shake(4);
    g.burst(def.x, def.y, EMPIRES[atk.owner].light, 20);
    g.popup(def.x, def.y - 22, `${def.name.toUpperCase()} CAPTURED!`, EMPIRES[atk.owner].light);
    if (atk.owner === 0) {
     conqueredCount++;
     score += 65;
     g.score(score);
     if (conqueredCount >= 3 && !medCap3) { medCap3 = true; g.medal(0); }
     if (!medCont && CONTINENTS.some(ct => ownsContinent(0, ct))) { medCont = true; g.medal(1); }
    }
    return true; // conquered
   } else {
    g.fx('hit');
    if (aLoss) g.popup(atk.x, atk.y - 18, `-${aLoss}`, '#f87171');
    if (dLoss) g.popup(def.x, def.y - 18, `-${dLoss}`, '#fbbf24');
    return false;
   }
  }

  function advancePlayerPhase() {
   if (phase === 'reinforce' && pool > 0) return;
   if (phase === 'attack') {
    phase = 'fortify';
    sel = -1; fortDst = -1;
    statusMsg = 'Fortify: click owned territory → connected ally (or End Turn)';
    g.fx('click');
   } else if (phase === 'fortify') {
    startAITurns();
   }
  }

  function startAITurns() {
   sel = -1; fortDst = -1;
   phase = 'ai';
   aiQueue = [];
   for (const p of [1, 2, 3]) {
    if (ownedBy(p).length > 0) aiQueue.push({ p, step: 'reinforce', attacksLeft: 6 });
   }
   aiTimer = 0.25;
   statusMsg = 'Rival empires mobilizing...';
  }

  function stepAI() {
   if (!aiQueue.length) {
    roundNum++;
    if (!checkVictory()) beginPlayerTurn();
    return;
   }
   const job = aiQueue[0];
   const p = job.p;
   turn = p;
   const mine = ownedBy(p);
   if (!mine.length) { aiQueue.shift(); return; }

   if (job.step === 'reinforce') {
    const r = calcReinforcements(p);
    // Prioritize border territories with enemy neighbors
    const borders = mine.filter(t => t.adj.some(nid => terrs[nid].owner !== p));
    const targetList = borders.length ? borders : mine;
    targetList.sort((a, b) => {
     const aEnemy = Math.min(...a.adj.filter(id => terrs[id].owner !== p).map(id => terrs[id].troops), 99);
     const bEnemy = Math.min(...b.adj.filter(id => terrs[id].owner !== p).map(id => terrs[id].troops), 99);
     return (b.troops - bEnemy) - (a.troops - aEnemy);
    });
    const dest = targetList[0];
    dest.troops += r;
    g.popup(dest.x, dest.y - 16, `+${r}`, EMPIRES[p].light);
    statusMsg = `${EMPIRES[p].name} reinforced ${dest.name} (+${r})`;
    job.step = 'attack';
    aiTimer = 0.28;
    return;
   }

   if (job.step === 'attack') {
    // Pick best advantageous attack
    let bestAtk = null, bestScore = -1e9;
    for (const t of mine) {
     if (t.troops < 3) continue;
     for (const nid of t.adj) {
      const e = terrs[nid];
      if (e.owner === p) continue;
      const ratio = t.troops / Math.max(1, e.troops);
      if (ratio >= 1.28 || t.troops >= e.troops + 2) {
       let sc = (t.troops - e.troops) * 10 + (e.owner === 0 ? 6 : 0);
       // Bonus for completing a continent
       const cont = CONTINENTS[e.cont];
       const missing = cont.ids.filter(id => terrs[id].owner !== p).length;
       if (missing === 1) sc += 40;
       if (sc > bestScore) { bestScore = sc; bestAtk = [t.id, e.id]; }
      }
     }
    }
    if (bestAtk && job.attacksLeft > 0) {
     job.attacksLeft--;
     statusMsg = `${EMPIRES[p].name}: ${terrs[bestAtk[0]].name} ⚔ ${terrs[bestAtk[1]].name}`;
     resolveCombatRound(bestAtk[0], bestAtk[1]);
     if (checkVictory()) return;
     aiTimer = 0.3;
     return;
    }
    job.step = 'fortify';
    aiTimer = 0.16;
    return;
   }

   if (job.step === 'fortify') {
    // Move surplus interior troops to frontline border
    const interior = mine.filter(t => t.troops > 2 && t.adj.every(nid => terrs[nid].owner === p));
    if (interior.length) {
     interior.sort((a, b) => b.troops - a.troops);
     const src = interior[0];
     const conn = [...connectedOwned(src.id, p)].map(id => terrs[id]).filter(t => t.adj.some(nid => terrs[nid].owner !== p));
     if (conn.length) {
      const dst = conn[0];
      const mv = src.troops - 1;
      src.troops = 1;
      dst.troops += mv;
     }
    }
    aiQueue.shift();
    aiTimer = 0.22;
   }
  }

  function clickTerritory(id, rightBtn = false) {
   if (phase === 'over' || phase === 'ai' || id < 0) return;
   const t = terrs[id];
   cursorId = id;

   if (phase === 'reinforce') {
    if (t.owner !== 0) { g.fx('hit'); return; }
    const amt = rightBtn ? Math.min(5, pool) : 1;
    t.troops += amt;
    pool -= amt;
    g.fx('tap');
    g.popup(t.x, t.y - 18, `+${amt}`, '#38bdf8');
    if (pool <= 0) {
     phase = 'attack';
     statusMsg = 'Attack: click your territory (2+) → adjacent enemy';
     g.fx('click');
    } else {
     statusMsg = `Reinforce: ${pool} troops remaining`;
    }
    return;
   }

   if (phase === 'attack') {
    if (sel >= 0 && t.owner !== 0 && terrs[sel].adj.includes(id) && terrs[sel].troops >= 2) {
     if (blitz) {
      let guard = 30;
      while (terrs[sel].troops >= 2 && terrs[id].owner !== 0 && guard-- > 0) {
       const won = resolveCombatRound(sel, id);
       if (won) break;
      }
     } else {
      resolveCombatRound(sel, id);
     }
     if (checkVictory()) return;
     if (terrs[id].owner === 0) sel = terrs[id].troops >= 2 ? id : -1;
     else if (terrs[sel].troops < 2) sel = -1;
     return;
    }
    if (t.owner === 0 && t.troops >= 2) {
     sel = (sel === id) ? -1 : id;
     g.fx('click');
     statusMsg = sel >= 0 ? `Selected ${t.name} (${t.troops}) — click red target to attack!` : 'Select a territory with 2+ troops to attack';
    } else {
     sel = -1;
    }
    return;
   }

   if (phase === 'fortify') {
    if (t.owner !== 0) return;
    if (sel < 0) {
     if (t.troops >= 2) { sel = id; g.fx('click'); statusMsg = `Fortify from ${t.name} — click any connected ally`; }
     return;
    }
    if (id === sel) { sel = -1; fortDst = -1; g.fx('click'); return; }
    if ((fortDst < 0 || fortDst === id) && connectedOwned(sel, 0).has(id) && terrs[sel].troops >= 2) {
     fortDst = id;
     const amt = rightBtn ? (terrs[sel].troops - 1) : 1;
     terrs[sel].troops -= amt;
     terrs[id].troops += amt;
     g.fx('tap');
     g.popup(terrs[id].x, terrs[id].y - 16, `+${amt}`, '#86efac');
     statusMsg = `Moved to ${terrs[id].name} (${terrs[sel].troops - 1} left to send, or End Turn)`;
    }
   }
  }

  function terrAt(mx, my) {
   for (const t of terrs) {
    if (hitCirc(mx, my, t.x, t.y, 29)) return t.id;
   }
   return -1;
  }

  beginPlayerTurn();

  return {
   update(dt) {
    if (lastBattle && lastBattle.t > 0) lastBattle.t = Math.max(0, lastBattle.t - dt);
    if (phase === 'ai') {
     aiTimer -= dt;
     if (aiTimer <= 0) stepAI();
    }
   },
   draw() {
    woodBg(c, '#1c2836', '#101926', '#080d16');
    // Brass Map Frame + Deep Cartographic Ocean
    woodFrame(c, 16, 40, 718, 456, 14, '#5a3a22', '#2d1c10', '#d4a657');
    const sea = c.createRadialGradient(375, 260, 40, 375, 260, 420);
    sea.addColorStop(0, '#163d5c');
    sea.addColorStop(1, '#0a1f36');
    rr(c, 26, 50, 698, 436, 9, sea, 'rgba(212,166,87,0.35)', 1.2);

    // Subtle ocean graticule lines
    c.strokeStyle = 'rgba(147,197,253,0.08)';
    c.lineWidth = 1;
    for (let x = 80; x < 720; x += 64) { c.beginPath(); c.moveTo(x, 52); c.lineTo(x, 484); c.stroke(); }
    for (let y = 96; y < 480; y += 64) { c.beginPath(); c.moveTo(28, y); c.lineTo(722, y); c.stroke(); }

    // Top Header Banner
    txt(c, `ATLAS CONQUEST · ROUND ${roundNum} · ${skirmish ? 'SKIRMISH (15 TO WIN)' : 'WORLD DOMINATION (24)'}`, 375, 22, 14, '#e6b85c', 'center', 900);

    // Draw Territory Connections (solid overland, dashed sea routes!)
    for (const t of terrs) {
     for (const nid of t.adj) {
      if (nid < t.id) continue;
      const o = terrs[nid];
      // Special Bering Strait wrap (Alaska 0 <-> Siberia 16)
      if (t.id === 0 && o.id === 16) {
       c.save();
       c.setLineDash([5, 5]); c.strokeStyle = 'rgba(253,224,71,0.55)'; c.lineWidth = 2;
       c.beginPath(); c.moveTo(t.x, t.y); c.lineTo(28, t.y); c.stroke();
       c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(722, o.y); c.stroke();
       c.restore();
       txt(c, '⇄', 36, t.y - 10, 12, '#fde047', 'center', 800);
       txt(c, '⇄', 712, o.y - 10, 12, '#fde047', 'center', 800);
       continue;
      }
      const isSea = t.cont !== o.cont;
      c.save();
      if (isSea) c.setLineDash([5, 5]);
      c.strokeStyle = isSea ? 'rgba(186,230,253,0.45)' : 'rgba(241,218,171,0.34)';
      c.lineWidth = isSea ? 1.8 : 2.6;
      c.beginPath(); c.moveTo(t.x, t.y); c.lineTo(o.x, o.y); c.stroke();
      c.restore();
     }
    }

    // Active Battle Flash Line
    if (lastBattle && lastBattle.t > 0) {
     const a = terrs[lastBattle.fromId], b = terrs[lastBattle.toId];
     c.save();
     c.globalAlpha = clamp(lastBattle.t * 1.5, 0, 1);
     c.strokeStyle = '#fde047'; c.lineWidth = 4;
     c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
     c.restore();
    }

    const validTargets = new Set();
    if (phase === 'attack' && sel >= 0) {
     for (const nid of terrs[sel].adj) if (terrs[nid].owner !== 0) validTargets.add(nid);
    } else if (phase === 'fortify' && sel >= 0) {
     for (const cid of connectedOwned(sel, 0)) if (fortDst < 0 || fortDst === cid) validTargets.add(cid);
    }

    // Draw 24 Stylized Landmass Territories
    for (const t of terrs) {
     const emp = EMPIRES[t.owner];
     const cont = CONTINENTS[t.cont];
     const isSel = sel === t.id;
     const isTgt = validTargets.has(t.id);
     const isHov = hoverId === t.id || cursorId === t.id;

     // Stylized landmass octagon halo colored by continent
     c.beginPath();
     for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * TAU + 0.3;
      const rx = 31 + ((t.id * 7 + k * 5) % 5), ry = 25 + ((t.id * 3 + k * 7) % 4);
      const px = t.x + Math.cos(ang) * rx, py = t.y + Math.sin(ang) * ry;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
     }
     c.closePath();
     c.fillStyle = emp.dark + 'e0';
     c.fill();
     c.lineWidth = isSel ? 3.2 : isTgt ? 2.8 : isHov ? 2.2 : 1.8;
     c.strokeStyle = isSel ? '#fde047' : isTgt ? (phase === 'attack' ? '#ef4444' : '#4ade80') : cont.col;
     c.stroke();

     // Center Troop Disc
     glossDisc(c, t.x, t.y - 3, 15, emp.light, emp.fill, isSel ? '#fde047' : '#fff', String(t.troops), '#0b1220');
     // Name Pill
     rr(c, t.x - 30, t.y + 13, 60, 14, 4, 'rgba(9,14,24,0.86)');
     txt(c, t.name, t.x, t.y + 20, 9.5, '#f1f5f9', 'center', 700);
    }

    // Bottom Continent Bonus Legend (y=502..530)
    for (let i = 0; i < CONTINENTS.length; i++) {
     const ct = CONTINENTS[i];
     const lx = 18 + i * 120;
     const mine = ownsContinent(0, ct);
     rr(c, lx, 502, 114, 26, 7, mine ? ct.col + '55' : 'rgba(14,22,34,0.88)', mine ? '#fde047' : ct.col, mine ? 2 : 1.2);
     txt(c, `${ct.name} +${ct.bonus}`, lx + 57, 515, 10, mine ? '#fef08a' : '#e2e8f0', 'center', 800);
    }

    // Right Command Sidebar (x=746..946)
    const sx = 746, sw = 200;
    rr(c, sx, 40, sw, 488, 14, 'rgba(13,20,31,0.92)', 'rgba(212,166,87,0.34)', 1.5);

    // Phase Banner
    const phaseCols = { reinforce: '#38bdf8', attack: '#f43f5e', fortify: '#4ade80', ai: '#fbbf24', over: '#e6b85c' };
    const phaseLabel = phase === 'reinforce' ? `1. REINFORCE (+${pool})` : phase === 'attack' ? '2. ATTACK PHASE' : phase === 'fortify' ? '3. FORTIFY PHASE' : 'RIVAL TURN...';
    rr(c, sx + 10, 52, sw - 20, 36, 9, (phaseCols[phase] || '#38bdf8') + '2a', phaseCols[phase] || '#38bdf8', 1.8);
    txt(c, phaseLabel, sx + sw / 2, 70, 12, phaseCols[phase] || '#fff', 'center', 900);

    // 4 Empire Standings
    EMPIRES.forEach((emp, i) => {
     const cnt = ownedBy(i).length;
     const trps = ownedBy(i).reduce((s, t) => s + t.troops, 0);
     const ey = 98 + i * 44;
     rr(c, sx + 10, ey, sw - 20, 38, 8, 'rgba(22,32,48,0.88)', turn === i ? emp.light : 'rgba(255,255,255,0.08)', turn === i ? 2 : 1);
     c.beginPath(); c.arc(sx + 24, ey + 19, 6, 0, TAU); c.fillStyle = emp.light; c.fill();
     txt(c, emp.name.split(' ')[0], sx + 36, ey + 13, 11, cnt ? '#f8fafc' : '#64748b', 'left', 800);
     txt(c, cnt ? `${cnt} terr · ${trps}⚔` : 'ELIMINATED', sx + 36, ey + 27, 10, cnt ? '#cbd5e1' : '#ef4444', 'left', 700);
    });

    // Battle Dice Tray
    rr(c, sx + 10, 282, sw - 20, 100, 10, 'rgba(9,16,26,0.9)', 'rgba(212,166,87,0.32)', 1.2);
    txt(c, 'COMBAT DICE (3v2)', sx + sw / 2, 297, 10, '#e6b85c', 'center', 800);
    if (lastBattle) {
     lastBattle.atkDice.forEach((v, i) => dk.drawDie(sx + 46 + i * 36, 326, 28, v, true, '#f43f5e'));
     lastBattle.defDice.forEach((v, i) => dk.drawDie(sx + 64 + i * 36, 362, 28, v, true, '#38bdf8'));
     txt(c, `ATK -${lastBattle.atkLoss}`, sx + sw - 16, 326, 10, '#fb7185', 'right', 800);
     txt(c, `DEF -${lastBattle.defLoss}`, sx + sw - 16, 362, 10, '#7dd3fc', 'right', 800);
    } else {
     txt(c, 'Attack an enemy to roll!', sx + sw / 2, 338, 11, '#94a3b8', 'center', 600);
    }

    // Action Buttons
    if (phase === 'reinforce') {
     tableBtn(c, sx + 10, 394, sw - 20, 36, `AUTO-DEPLOY FRONT (+${pool})`, true, false, '#38bdf8');
    } else if (phase === 'attack') {
     tableBtn(c, sx + 10, 394, sw - 20, 34, blitz ? 'BLITZ ATTACK: ON (B)' : 'BLITZ ATTACK: OFF (B)', blitz, false, '#f43f5e');
     tableBtn(c, sx + 10, 434, sw - 20, 38, 'NEXT: FORTIFY (E)', true, false, '#4ade80');
    } else if (phase === 'fortify') {
     tableBtn(c, sx + 10, 394, sw - 20, 34, 'END TURN (E)', true, false, '#e6b85c');
    }
    // Status Note
    txt(c, statusMsg.slice(0, 30), sx + sw / 2, 492, 10, '#e2e8f0', 'center', 700);
    txt(c, 'Right-click: +5 deploy / all', sx + sw / 2, 510, 9.5, '#94a3b8', 'center', 600);
   },
   key(code) {
    if (phase === 'over' || phase === 'ai') return;
    if (code === 'KeyB' && phase === 'attack') { blitz = !blitz; g.fx('click'); return; }
    if (code === 'KeyE') { advancePlayerPhase(); return; }
    if (code === 'Space' || code === 'Enter') { clickTerritory(cursorId, false); return; }
    // Spatial arrow navigation to nearest territory in direction
    const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (dirs[code]) {
     const [dx, dy] = dirs[code], cur = terrs[cursorId];
     let best = cursorId, bestCost = 1e9;
     for (const t of terrs) {
      if (t.id === cur.id) continue;
      const vx = t.x - cur.x, vy = t.y - cur.y;
      const proj = vx * dx + vy * dy;
      if (proj > 12) {
       const perp = Math.abs(vx * dy - vy * dx);
       const cost = proj + perp * 2.2;
       if (cost < bestCost) { bestCost = cost; best = t.id; }
      }
     }
     cursorId = best;
     g.fx('click');
    }
   },
   pointer(type, x, y, button) {
    if (type === 'move') { hoverId = terrAt(x, y); return; }
    if (type !== 'down' || phase === 'over' || phase === 'ai') return;
    const sx = 746, sw = 200;
    if (phase === 'reinforce' && hitRect(x, y, sx + 10, 394, sw - 20, 36)) {
     // Auto-deploy remaining reinforcements to frontline territories
     const borders = ownedBy(0).filter(t => t.adj.some(nid => terrs[nid].owner !== 0));
     const targets = borders.length ? borders : ownedBy(0);
     while (pool > 0 && targets.length) {
      const t = targets[pool % targets.length];
      t.troops++; pool--;
     }
     phase = 'attack';
     statusMsg = 'Attack: click your territory (2+) → adjacent enemy';
     g.fx('score');
     return;
    }
    if (phase === 'attack' && hitRect(x, y, sx + 10, 394, sw - 20, 34)) { blitz = !blitz; g.fx('click'); return; }
    if (phase === 'attack' && hitRect(x, y, sx + 10, 434, sw - 20, 38)) { advancePlayerPhase(); return; }
    if (phase === 'fortify' && hitRect(x, y, sx + 10, 394, sw - 20, 34)) { advancePlayerPhase(); return; }
    const tid = terrAt(x, y);
    if (tid >= 0) clickTerritory(tid, button === 2);
   }
  };
 }

 registerGame({
  id: 'risk',
  title: 'Atlas Conquest',
  cat: 'Strategy',
  counterpart: 'Risk',
  create: createRisk,
  description: 'Command sapphire armies across a 24-territory world map! Reinforce continents, launch 3v2 dice assaults over land and sea routes, and conquer rival empires.',
  guide: 'Click territories to deploy / attack / fortify,Right-click|+5 deploy,B|Blitz toggle,E|Next phase,Arrows + Enter|Map cursor',
  modes: ['World Domination', 'Quick Skirmish'],
  modeDetails: [
   'Full 24-territory global war against Crimson, Emerald, and Amber AI empires. Conquer the entire world!',
   'Accelerated Skirmish with larger starting garrisons — control 15 of 24 territories to claim total victory.'
  ],
  mastery: [
   'Secure compact continents like South America (+2) or Oceania (+2) early for steady reinforcement bonuses every turn.',
   'Capture 3 enemy territories in a single campaign',
   'Control an entire continent to earn its reinforcement bonus',
   'Win Atlas Conquest against the 3 AI empires'
  ],
  playTips: 'Attacking with 4+ troops lets you roll 3 attack dice against 2 defense dice, swinging odds strongly in your favor. Toggle Blitz (B) for rapid assaults, and fortify interior armies to frontline borders before ending your turn.',
  aliases: 'risk atlas conquest world domination map continents dice armies strategy war board',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyB', 'KeyE'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#143352', '#0b1e36', '#061120');
   for (let i = 0; i < 8; i++) h.line(0, 40 * i, 600, 40 * i, 'rgba(147,197,253,0.08)', 1);
   for (let i = 0; i < 10; i++) h.line(60 * i, 0, 60 * i, 320, 'rgba(147,197,253,0.08)', 1);
   const nodes = [
    [110, 95, '#d97706', '#38bdf8', '8'], [175, 135, '#d97706', '#38bdf8', '6'],
    [190, 235, '#16a34a', '#4ade80', '5'], [310, 105, '#2563eb', '#38bdf8', '9'],
    [340, 225, '#ca8a04', '#fbbf24', '4'], [455, 118, '#dc2626', '#fb7185', '7'],
    [485, 240, '#9333ea', '#fb7185', '5']
   ];
   const edges = [[0,1],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5],[5,6]];
   for (const [a, b] of edges) h.line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], 'rgba(253,224,71,0.45)', 2.4);
   for (const [x, y, border, fill, num] of nodes) {
    h.dot(x, y, 28, border + '55');
    h.dot(x, y, 20, fill);
    h.txt(h.c, num, x, y + 1, 15, '#071120', 'center', 900);
   }
   h.place(388, 165 + h.float * 4, 1, -0.18 + h.tilt * 0.08, () => {
    h.rr(h.c, -20, -20, 40, 40, 8, '#ef4444', '#fecdd3', 2);
    for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 0], [9, 0], [-9, 9], [9, 9]]) h.dot(dx, dy, 3.2, '#fff');
   });
   h.sparkle(310, 105, 12, '#fde047');
  }
 });

 // =========================================================================
 // GAME 8: HEX SETTLERS (catan)
 // =========================================================================
 function createCatan(g) {
  const c = g.ctx, dk = diceKit(c);
  const targetVP = g.mode === 1 ? 8 : 10;

  const RES_KEYS = ['wood', 'brick', 'wheat', 'sheep', 'ore'];
  const RES_META = {
   wood:   { name: 'Wood',   col: '#1e6b3a', light: '#4ade80', icon: '🌲' },
   brick:  { name: 'Brick',  col: '#b44c2e', light: '#f87171', icon: '🧱' },
   wheat:  { name: 'Wheat',  col: '#ca8a04', light: '#fde047', icon: '🌾' },
   sheep:  { name: 'Sheep',  col: '#65a30d', light: '#a3e635', icon: '🐑' },
   ore:    { name: 'Ore',    col: '#475569', light: '#94a3b8', icon: '⛰' },
   desert: { name: 'Desert', col: '#d4b47c', light: '#fef3c7', icon: '☀' }
  };

  const SEATS = [
   { name: 'You',       col: '#38bdf8', dark: '#0369a1', res: { wood: 1, brick: 1, wheat: 1, sheep: 1, ore: 0 }, human: true },
   { name: 'Crimson AI', col: '#fb7185', dark: '#be123c', res: { wood: 1, brick: 1, wheat: 1, sheep: 1, ore: 0 }, human: false },
   { name: 'Amber AI',   col: '#fbbf24', dark: '#b45309', res: { wood: 1, brick: 1, wheat: 1, sheep: 1, ore: 0 }, human: false }
  ];

  // Build authentic 19-hex Catan island graph
  const R = 44, CX = 310, CY = 272;
  const terrains = shuffleArr([
   'wood','wood','wood','wood',
   'brick','brick','brick',
   'wheat','wheat','wheat','wheat',
   'sheep','sheep','sheep','sheep',
   'ore','ore','ore',
   'desert'
  ]);
  const tokens = shuffleArr([2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12]);

  const hexes = [];
  let ti = 0, ni = 0;
  for (let r = -2; r <= 2; r++) {
   const qMin = Math.max(-2, -r - 2), qMax = Math.min(2, -r + 2);
   for (let q = qMin; q <= qMax; q++) {
    const res = terrains[ti++];
    const num = res === 'desert' ? 0 : tokens[ni++];
    const x = CX + R * Math.sqrt(3) * (q + r / 2);
    const y = CY + R * 1.5 * r;
    hexes.push({ id: hexes.length, q, r, x, y, res, num, flash: 0 });
   }
  }
  let robberHex = hexes.find(h => h.res === 'desert').id;

  // Deduplicate 54 vertices & 72 edges
  const verts = [];
  const edges = [];
  function findOrAddVert(vx, vy) {
   for (const v of verts) if (Math.hypot(v.x - vx, v.y - vy) < 4) return v.id;
   const id = verts.length;
   verts.push({ id, x: vx, y: vy, hexIds: [], adjV: [], adjE: [], owner: -1, kind: 0, port: false });
   return id;
  }
  function findOrAddEdge(v1, v2) {
   const a = Math.min(v1, v2), b = Math.max(v1, v2);
   for (const e of edges) if (e.v1 === a && e.v2 === b) return e.id;
   const id = edges.length;
   edges.push({ id, v1: a, v2: b, x: (verts[a].x + verts[b].x) / 2, y: (verts[a].y + verts[b].y) / 2, owner: -1 });
   verts[a].adjV.push(b); verts[b].adjV.push(a);
   verts[a].adjE.push(id); verts[b].adjE.push(id);
   return id;
  }

  for (const h of hexes) {
   const vids = [];
   for (let k = 0; k < 6; k++) {
    const ang = Math.PI / 6 + k * Math.PI / 3;
    const vid = findOrAddVert(h.x + Math.cos(ang) * R, h.y + Math.sin(ang) * R);
    vids.push(vid);
    if (!verts[vid].hexIds.includes(h.id)) verts[vid].hexIds.push(h.id);
   }
   h.verts = vids;
   for (let k = 0; k < 6; k++) findOrAddEdge(vids[k], vids[(k + 1) % 6]);
  }

  // Mark 5 spaced coastal vertices as 3:1 Harbor Ports
  const coastal = verts.filter(v => v.hexIds.length <= 2).sort((a, b) => Math.atan2(a.y - CY, a.x - CX) - Math.atan2(b.y - CY, b.x - CX));
  for (let i = 0; i < 5; i++) {
   const idx = Math.floor((i * coastal.length) / 5);
   if (coastal[idx]) coastal[idx].port = true;
  }

  // Balanced snake draft of 2 starting Settlements + 2 Roads per player
  const probWeight = n => n === 0 ? 0 : (6 - Math.abs(7 - n));
  function draftStartSettlement(p, grantRes) {
   const cands = verts.filter(v => v.owner < 0 && v.adjV.every(av => verts[av].owner < 0));
   cands.sort((a, b) => {
    const sa = a.hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0) + (a.hexIds.length === 3 ? 4 : 0);
    const sb = b.hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0) + (b.hexIds.length === 3 ? 4 : 0);
    return sb - sa;
   });
   const pick = cands[Math.min(cands.length - 1, Math.floor(gameRoll() * Math.min(3, cands.length)))];
   pick.owner = p; pick.kind = 1;
   const freeE = pick.adjE.find(ei => edges[ei].owner < 0);
   if (freeE !== undefined) edges[freeE].owner = p;
   if (grantRes) {
    for (const hi of pick.hexIds) {
     const r = hexes[hi].res;
     if (r !== 'desert') SEATS[p].res[r]++;
    }
   }
  }
  for (const p of [0, 1, 2]) draftStartSettlement(p, false);
  for (const p of [2, 1, 0]) draftStartSettlement(p, true);

  let turn = 0;
  let phase = 'roll'; // 'roll' | 'rolling' | 'robber' | 'act' | 'over'
  let tool = null; // null | 'road' | 'settle' | 'city' | 'trade'
  let tradeGive = null;
  let dicePair = [4, 3];
  let rollTimer = 0;
  let aiTimer = 0;
  let longestRoadOwner = -1;
  let longestRoadLen = 4; // Must reach >= 5 to claim
  let roundNum = 1;
  let score = 0;
  let medBuild = false, medRoad = false;
  let hoverV = -1, hoverE = -1, hoverH = -1;
  let keyChoice = 0;
  let statusMsg = 'Roll 2d6 (Space) to harvest resources from matching hexes!';

  const COSTS = {
   road:   { wood: 1, brick: 1 },
   settle: { wood: 1, brick: 1, wheat: 1, sheep: 1 },
   city:   { wheat: 2, ore: 3 }
  };

  function hasCost(p, cost) {
   for (const [k, v] of Object.entries(cost)) if (SEATS[p].res[k] < v) return false;
   return true;
  }
  function payCost(p, cost) {
   for (const [k, v] of Object.entries(cost)) SEATS[p].res[k] -= v;
  }
  function totalCards(p) {
   return RES_KEYS.reduce((s, k) => s + SEATS[p].res[k], 0);
  }
  function tradeRate(p) {
   return verts.some(v => v.owner === p && v.port) ? 3 : 4;
  }

  function legalRoadEdges(p) {
   return edges.filter(e => {
    if (e.owner >= 0) return false;
    for (const vid of [e.v1, e.v2]) {
     const v = verts[vid];
     if (v.owner === p) return true;
     if (v.owner < 0 && v.adjE.some(ae => edges[ae].owner === p)) return true;
    }
    return false;
   }).map(e => e.id);
  }

  function legalSettleVerts(p) {
   return verts.filter(v => {
    if (v.owner >= 0) return false;
    if (v.adjV.some(av => verts[av].owner >= 0)) return false;
    return v.adjE.some(ae => edges[ae].owner === p);
   }).map(v => v.id);
  }

  function legalCityVerts(p) {
   return verts.filter(v => v.owner === p && v.kind === 1).map(v => v.id);
  }

  function computeLongestRoad(p) {
   const myEdges = edges.filter(e => e.owner === p);
   if (myEdges.length < 5) return myEdges.length;
   let best = 0;
   const used = new Set();
   function dfs(vId, len) {
    if (len > best) best = len;
    const v = verts[vId];
    if (v.owner >= 0 && v.owner !== p && len > 0) return;
    for (const eid of v.adjE) {
     if (edges[eid].owner !== p || used.has(eid)) continue;
     used.add(eid);
     const nxt = edges[eid].v1 === vId ? edges[eid].v2 : edges[eid].v1;
     dfs(nxt, len + 1);
     used.delete(eid);
    }
   }
   const startVerts = new Set();
   for (const e of myEdges) { startVerts.add(e.v1); startVerts.add(e.v2); }
   for (const vid of startVerts) dfs(vid, 0);
   return best;
  }

  function updateLongestRoad(p) {
   const len = computeLongestRoad(p);
   if (len >= 5 && len > longestRoadLen) {
    longestRoadLen = len;
    if (longestRoadOwner !== p) {
     longestRoadOwner = p;
     g.fx('score');
     g.popup(310, 74, `${SEATS[p].name} CLAIMS LONGEST ROAD (+2 VP)!`, '#fde047');
     if (p === 0 && !medRoad) { medRoad = true; g.medal(1); }
    }
   }
  }

  function calcVP(p) {
   let vp = 0;
   for (const v of verts) if (v.owner === p) vp += v.kind;
   if (longestRoadOwner === p) vp += 2;
   return vp;
  }

  function checkVictory(p) {
   const vp = calcVP(p);
   if (p === 0) {
    score = Math.max(score, vp * 110 + totalCards(0) * 10);
    g.score(score);
   }
   if (vp >= targetVP) {
    phase = 'over';
    if (p === 0) {
     score += 650;
     g.score(score);
     g.medal(2);
     g.fx('clear');
    }
    const title = p === 0 ? 'LORD OF THE ISLAND!' : `${SEATS[p].name} Won!`;
    g.over(title, `${SEATS[p].name} reached ${vp} VP in ${roundNum} rounds!`);
    return true;
   }
   return false;
  }

  function startRoll() {
   if (phase !== 'roll') return;
   dicePair = [rollD6(), rollD6()];
   phase = 'rolling';
   rollTimer = 0.34;
   g.fx('click');
   g.note?.(60 + dicePair[0] + dicePair[1], 0.08, 'triangle', 0.14);
  }

  function finishRoll() {
   const sum = dicePair[0] + dicePair[1];
   if (sum === 7) {
    // Discard half for anyone holding > 7 cards
    for (let p = 0; p < 3; p++) {
     let tot = totalCards(p);
     if (tot > 7) {
      let drop = Math.floor(tot / 2);
      while (drop > 0) {
       const avail = RES_KEYS.filter(k => SEATS[p].res[k] > 0);
       if (!avail.length) break;
       SEATS[p].res[pickRand(avail)]--;
       drop--;
      }
     }
    }
    g.fx('hit'); g.shake(4);
    if (turn === 0) {
     phase = 'robber';
     tool = null;
     statusMsg = 'ROLLED 7! Click any hex to move the Robber & steal a card!';
     g.popup(310, 260, 'ROBBER! Click a Hex', '#f87171');
    } else {
     // AI moves robber to best hex touching player
     let bestH = hexes.find(h => h.id !== robberHex && h.verts.some(vi => verts[vi].owner === 0)) || hexes.find(h => h.id !== robberHex);
     placeRobber(bestH.id, turn);
     phase = 'act';
     aiTimer = 0.42;
    }
    return;
   }

   // Harvest resources from all matching non-robber hexes
   let harvestedAny = false;
   for (const h of hexes) {
    if (h.num !== sum || h.id === robberHex || h.res === 'desert') continue;
    h.flash = 1.0;
    for (const vid of h.verts) {
     const v = verts[vid];
     if (v.owner >= 0) {
      SEATS[v.owner].res[h.res] += v.kind;
      harvestedAny = true;
      if (v.owner === 0) {
       g.popup(h.x, h.y - 12, `+${v.kind} ${RES_META[h.res].name}`, RES_META[h.res].light);
      }
     }
    }
   }
   if (harvestedAny) g.fx('score');
   phase = 'act';
   if (turn === 0) {
    statusMsg = `Rolled ${sum}! Build Roads, Settlements, Cities, or Trade`;
   } else {
    statusMsg = `${SEATS[turn].name} rolled ${sum} — building...`;
    aiTimer = 0.48;
   }
  }

  function placeRobber(hid, p) {
   if (hid === robberHex) return;
   robberHex = hid;
   const h = hexes[hid];
   const victims = [...new Set(h.verts.map(vi => verts[vi].owner).filter(o => o >= 0 && o !== p && totalCards(o) > 0))];
   if (victims.length) {
    const vic = pickRand(victims);
    const poolRes = RES_KEYS.filter(k => SEATS[vic].res[k] > 0);
    if (poolRes.length) {
     const stolen = pickRand(poolRes);
     SEATS[vic].res[stolen]--;
     SEATS[p].res[stolen]++;
     g.popup(h.x, h.y - 18, `${SEATS[p].name} stole ${RES_META[stolen].name}!`, '#fde047');
    }
   }
   g.fx('click');
   phase = 'act';
   if (p === 0) statusMsg = 'Robber placed! Build, Trade, or End Turn';
  }

  function buildRoad(p, eid) {
   if (!hasCost(p, COSTS.road) || !legalRoadEdges(p).includes(eid)) return false;
   payCost(p, COSTS.road);
   edges[eid].owner = p;
   g.fx('tap');
   g.burst(edges[eid].x, edges[eid].y, SEATS[p].col, 10);
   updateLongestRoad(p);
   checkVictory(p);
   return true;
  }

  function buildSettle(p, vid) {
   if (!hasCost(p, COSTS.settle) || !legalSettleVerts(p).includes(vid)) return false;
   payCost(p, COSTS.settle);
   verts[vid].owner = p; verts[vid].kind = 1;
   g.fx('score');
   g.burst(verts[vid].x, verts[vid].y, SEATS[p].col, 16);
   g.popup(verts[vid].x, verts[vid].y - 18, '+1 VP SETTLEMENT!', '#fde047');
   if (p === 0 && !medBuild) { medBuild = true; g.medal(0); }
   checkVictory(p);
   return true;
  }

  function buildCity(p, vid) {
   if (!hasCost(p, COSTS.city) || !legalCityVerts(p).includes(vid)) return false;
   payCost(p, COSTS.city);
   verts[vid].kind = 2;
   g.fx('score');
   g.burst(verts[vid].x, verts[vid].y, '#fde047', 18);
   g.popup(verts[vid].x, verts[vid].y - 18, '+1 VP CITY (2× Harvest)!', '#fde047');
   if (p === 0 && !medBuild) { medBuild = true; g.medal(0); }
   checkVictory(p);
   return true;
  }

  function runAIBuild(p) {
   // Try bank trade if sitting on surplus of a resource
   const rate = tradeRate(p);
   for (const k of RES_KEYS) {
    if (SEATS[p].res[k] >= rate + 1) {
     const need = RES_KEYS.slice().sort((a, b) => SEATS[p].res[a] - SEATS[p].res[b])[0];
     if (need !== k) { SEATS[p].res[k] -= rate; SEATS[p].res[need]++; }
    }
   }
   // Priority: City > Settlement > Road
   const cities = legalCityVerts(p);
   if (hasCost(p, COSTS.city) && cities.length) {
    cities.sort((a, b) => verts[b].hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0) - verts[a].hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0));
    buildCity(p, cities[0]);
    if (phase === 'over') return;
   }
   const settles = legalSettleVerts(p);
   if (hasCost(p, COSTS.settle) && settles.length) {
    settles.sort((a, b) => verts[b].hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0) - verts[a].hexIds.reduce((s, hi) => s + probWeight(hexes[hi].num), 0));
    buildSettle(p, settles[0]);
    if (phase === 'over') return;
   }
   const roads = legalRoadEdges(p);
   if (hasCost(p, COSTS.road) && roads.length && (settles.length === 0 || SEATS[p].res.wood >= 2)) {
    buildRoad(p, pickRand(roads));
    if (phase === 'over') return;
   }
   nextTurn();
  }

  function nextTurn() {
   if (phase === 'over') return;
   tool = null; tradeGive = null;
   turn = (turn + 1) % 3;
   if (turn === 0) roundNum++;
   phase = 'roll';
   if (turn === 0) {
    statusMsg = `Round ${roundNum} — Roll 2d6 (Space) to harvest!`;
   } else {
    statusMsg = `${SEATS[turn].name} rolling...`;
    aiTimer = 0.42;
   }
  }

  function drawHexPoly(x, y, rad, fill, stroke, lw = 2) {
   c.beginPath();
   for (let k = 0; k < 6; k++) {
    const a = Math.PI / 6 + k * Math.PI / 3;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
   }
   c.closePath();
   if (fill) { c.fillStyle = fill; c.fill(); }
   if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  }

  return {
   update(dt) {
    for (const h of hexes) if (h.flash > 0) h.flash = Math.max(0, h.flash - dt * 1.6);
    if (phase === 'over') return;
    if (phase === 'rolling') {
     rollTimer -= dt;
     if (rollTimer <= 0) finishRoll();
     return;
    }
    if (turn !== 0) {
     aiTimer -= dt;
     if (aiTimer <= 0) {
      if (phase === 'roll') startRoll();
      else if (phase === 'act') runAIBuild(turn);
     }
    }
   },
   draw() {
    // Rich azure ocean + warm island wood border
    const bg = c.createRadialGradient(310, 270, 60, 310, 270, 420);
    bg.addColorStop(0, '#0e4e73');
    bg.addColorStop(0.7, '#082c47');
    bg.addColorStop(1, '#051a2e');
    c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
    rr(c, 12, 12, 936, 516, 14, null, 'rgba(218,175,96,0.28)', 1.5);

    // Subtle ocean wave ripples
    c.strokeStyle = 'rgba(186,230,253,0.08)'; c.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
     c.beginPath(); c.arc(310, 272, 232 + i * 24, 0, TAU); c.stroke();
    }
    txt(c, `HEX SETTLERS · RACE TO ${targetVP} VP · ROUND ${roundNum}`, 310, 30, 15, '#f5d07a', 'center', 900);

    // Draw 19 Terrain Hexes
    for (const h of hexes) {
     const rm = RES_META[h.res];
     drawHexPoly(h.x, h.y, R - 1.5, rm.col, '#e7d2a4', 2.2);
     if (h.flash > 0) {
      drawHexPoly(h.x, h.y, R - 4, `rgba(253,224,71,${h.flash * 0.45})`, '#fde047', 2.5);
     }
     if (phase === 'robber' && (hoverH === h.id || (keyChoice % hexes.length) === h.id) && h.id !== robberHex) {
      drawHexPoly(h.x, h.y, R - 4, 'rgba(239,68,68,0.32)', '#ef4444', 3);
     }
     txt(c, rm.name.toUpperCase(), h.x, h.y - 21, 8.5, 'rgba(255,255,255,0.85)', 'center', 800);
     // Number Token Disc
     if (h.num > 0) {
      c.beginPath(); c.arc(h.x, h.y + 4, 15, 0, TAU);
      c.fillStyle = '#fbf3df'; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#926c38'; c.stroke();
      const hot = h.num === 6 || h.num === 8;
      txt(c, String(h.num), h.x, h.y + 2, 14, hot ? '#dc2626' : '#1e293b', 'center', 900);
      const pips = '•'.repeat(probWeight(h.num));
      txt(c, pips, h.x, h.y + 13, 8, hot ? '#dc2626' : '#64748b', 'center', 900);
     }
     // Robber Pawn
     if (h.id === robberHex) {
      c.save();
      c.beginPath(); c.ellipse(h.x, h.y + 10, 11, 6, 0, 0, TAU); c.fillStyle = '#0f172a'; c.fill();
      c.beginPath(); c.arc(h.x, h.y - 2, 8.5, 0, TAU); c.fillStyle = '#1e293b'; c.fill();
      c.strokeStyle = '#f87171'; c.lineWidth = 2; c.stroke();
      txt(c, 'R', h.x, h.y - 2, 10, '#f87171', 'center', 900);
      c.restore();
     }
    }

    // Coastal 3:1 Harbor Badges
    for (const v of verts) {
     if (!v.port) continue;
     const ang = Math.atan2(v.y - CY, v.x - CX);
     const bx = v.x + Math.cos(ang) * 20, by = v.y + Math.sin(ang) * 20;
     c.strokeStyle = '#fde047'; c.lineWidth = 1.5;
     c.beginPath(); c.moveTo(v.x, v.y); c.lineTo(bx, by); c.stroke();
     rr(c, bx - 16, by - 9, 32, 18, 6, '#1e293b', '#fde047', 1.2);
     txt(c, '3:1', bx, by, 9.5, '#fde047', 'center', 900);
    }

    // Legal build sets for highlights
    const legRoads = (turn === 0 && phase === 'act' && tool === 'road') ? legalRoadEdges(0) : [];
    const legSettles = (turn === 0 && phase === 'act' && tool === 'settle') ? legalSettleVerts(0) : [];
    const legCities = (turn === 0 && phase === 'act' && tool === 'city') ? legalCityVerts(0) : [];

    // Draw Roads & Legal Road Highlights
    for (const e of edges) {
     const a = verts[e.v1], b = verts[e.v2];
     if (e.owner >= 0) {
      c.strokeStyle = '#090d16'; c.lineWidth = 8.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      c.strokeStyle = SEATS[e.owner].col; c.lineWidth = 5;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
     } else if (legRoads.includes(e.id)) {
      const isFocus = hoverE === e.id || legRoads[keyChoice % legRoads.length] === e.id;
      c.strokeStyle = isFocus ? '#fde047' : 'rgba(56,189,248,0.75)';
      c.lineWidth = isFocus ? 6.5 : 4.5;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
     }
    }

    // Draw Settlements, Cities & Legal Vertex Highlights
    for (const v of verts) {
     if (v.owner >= 0) {
      const s = SEATS[v.owner];
      if (v.kind === 1) {
       // House settlement icon
       c.save(); c.translate(v.x, v.y);
       c.beginPath(); c.moveTo(-8, 7); c.lineTo(-8, -2); c.lineTo(0, -10); c.lineTo(8, -2); c.lineTo(8, 7); c.closePath();
       c.fillStyle = s.col; c.fill();
       c.lineWidth = 2; c.strokeStyle = legCities.includes(v.id) ? '#fde047' : '#0b1220'; c.stroke();
       c.restore();
      } else {
       // Crenellated City Castle icon
       c.save(); c.translate(v.x, v.y);
       c.beginPath();
       c.moveTo(-11, 9); c.lineTo(-11, -7); c.lineTo(-6, -7); c.lineTo(-6, -3);
       c.lineTo(-2, -3); c.lineTo(-2, -11); c.lineTo(11, -11); c.lineTo(11, 9); c.closePath();
       c.fillStyle = s.col; c.fill();
       c.lineWidth = 2.2; c.strokeStyle = '#fde047'; c.stroke();
       txt(c, '2', 2, 1, 9, '#091120', 'center', 900);
       c.restore();
      }
     } else if (legSettles.includes(v.id)) {
      const isFocus = hoverV === v.id || legSettles[keyChoice % legSettles.length] === v.id;
      c.beginPath(); c.arc(v.x, v.y, isFocus ? 10 : 7.5, 0, TAU);
      c.fillStyle = isFocus ? '#fde047' : 'rgba(74,222,128,0.85)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
     }
    }

    // Right Sidebar Dashboard (x=594..944)
    const sx = 594, sw = 350;
    rr(c, sx, 20, sw, 500, 14, 'rgba(13,22,34,0.92)', 'rgba(218,175,96,0.34)', 1.5);

    // 3 Player VP Cards
    SEATS.forEach((s, i) => {
     const vx = sx + 10 + i * 112;
     const vp = calcVP(i);
     const hasLR = longestRoadOwner === i;
     rr(c, vx, 30, 106, 68, 9, 'rgba(20,33,50,0.9)', turn === i ? s.col : 'rgba(255,255,255,0.1)', turn === i ? 2.2 : 1);
     txt(c, s.name.split(' ')[0], vx + 53, 45, 11, s.col, 'center', 800);
     txt(c, `${vp} / ${targetVP} VP`, vx + 53, 66, 15, '#fff', 'center', 900);
     txt(c, hasLR ? '★ Longest Rd' : `${totalCards(i)} cards`, vx + 53, 85, 9.5, hasLR ? '#fde047' : '#94a3b8', 'center', 700);
    });

    // Your 5 Resource Cards
    txt(c, `YOUR RESOURCES · BANK TRADE ${tradeRate(0)}:1`, sx + sw / 2, 114, 10.5, '#e6b85c', 'center', 800);
    RES_KEYS.forEach((k, i) => {
     const rx = sx + 10 + i * 67, rm = RES_META[k];
     const cnt = SEATS[0].res[k];
     const isGive = tool === 'trade' && tradeGive === k;
     rr(c, rx, 126, 62, 68, 9, rm.col + 'cc', isGive ? '#fde047' : rm.light, isGive ? 2.6 : 1.4);
     txt(c, rm.name, rx + 31, 142, 10, '#fff', 'center', 800);
     txt(c, String(cnt), rx + 31, 168, 22, '#fff', 'center', 900);
    });

    // Dice & Primary Turn Button
    rr(c, sx + 10, 206, sw - 20, 74, 11, 'rgba(10,36,28,0.9)', 'rgba(218,175,96,0.34)', 1.3);
    if (phase === 'rolling') {
     dk.drawDie(sx + 48, 243, 40, 1 + (Math.floor(rollTimer * 40) % 6), true, '#fde047', rollTimer * 24);
     dk.drawDie(sx + 98, 243, 40, 1 + (Math.floor(rollTimer * 47 + 3) % 6), true, '#fde047', -rollTimer * 24);
    } else {
     dk.drawDie(sx + 48, 243, 40, dicePair[0], phase !== 'roll', SEATS[turn].col);
     dk.drawDie(sx + 98, 243, 40, dicePair[1], phase !== 'roll', SEATS[turn].col);
    }
    if (turn === 0 && phase === 'roll') {
     tableBtn(c, sx + 136, 220, 194, 46, 'ROLL 2d6 (SPACE)', true, false, '#fde047');
    } else if (turn === 0 && phase === 'act') {
     tableBtn(c, sx + 136, 220, 194, 46, 'END TURN (E / SPACE)', true, false, '#38bdf8');
    } else {
     tableBtn(c, sx + 136, 220, 194, 46, phase === 'robber' ? 'PLACE ROBBER!' : `${SEATS[turn].name}...`, false, true, '#94a3b8');
    }

    // Build & Trade Drawer
    const canAct = turn === 0 && phase === 'act';
    if (tool === 'trade' && canAct) {
     const rate = tradeRate(0);
     rr(c, sx + 10, 292, sw - 20, 166, 10, 'rgba(18,28,44,0.95)', '#fde047', 1.6);
     txt(c, !tradeGive ? `TRADE ${rate}:1 — STEP 1: PICK RESOURCE TO GIVE` : `GIVING ${rate} ${tradeGive.toUpperCase()} — PICK RESOURCE TO GET`, sx + sw / 2, 312, 10.5, '#fde047', 'center', 800);
     RES_KEYS.forEach((k, i) => {
      const bx = sx + 18 + i * 64, rm = RES_META[k];
      const ok = !tradeGive ? SEATS[0].res[k] >= rate : k !== tradeGive;
      tableBtn(c, bx, 330, 58, 54, rm.name, false, !ok, rm.light);
      txt(c, !tradeGive ? `(${SEATS[0].res[k]})` : '+1', bx + 29, 372, 10, ok ? '#fff' : '#64748b', 'center', 800);
     });
     tableBtn(c, sx + 96, 404, 158, 38, 'CANCEL TRADE', false, false, '#fb7185');
    } else {
     const rOk = canAct && hasCost(0, COSTS.road) && legalRoadEdges(0).length > 0;
     const sOk = canAct && hasCost(0, COSTS.settle) && legalSettleVerts(0).length > 0;
     const cOk = canAct && hasCost(0, COSTS.city) && legalCityVerts(0).length > 0;
     const tOk = canAct && RES_KEYS.some(k => SEATS[0].res[k] >= tradeRate(0));

     tableBtn(c, sx + 10, 294, sw - 20, 36, `1 · BUILD ROAD  (1 Wood, 1 Brick)`, tool === 'road', !rOk, '#4ade80');
     tableBtn(c, sx + 10, 338, sw - 20, 36, `2 · SETTLEMENT +1VP (W, B, Wh, Sh)`, tool === 'settle', !sOk, '#38bdf8');
     tableBtn(c, sx + 10, 382, sw - 20, 36, `3 · UPGRADE CITY +1VP (2 Wh, 3 Ore)`, tool === 'city', !cOk, '#fde047');
     tableBtn(c, sx + 10, 426, sw - 20, 36, `4 · BANK TRADE (${tradeRate(0)}:1 ANY RESOURCE)`, false, !tOk, '#c084fc');
    }

    // Status Banner
    rr(c, sx + 10, 472, sw - 20, 38, 8, 'rgba(22,34,52,0.88)', 'rgba(255,255,255,0.1)', 1);
    txt(c, statusMsg.slice(0, 46), sx + sw / 2, 491, 10.5, '#e2e8f0', 'center', 700);
   },
   key(code) {
    if (phase === 'over' || turn !== 0) return;
    if (phase === 'roll' && (code === 'Space' || code === 'Enter')) { startRoll(); return; }
    if (phase === 'robber') {
     if (code === 'ArrowLeft' || code === 'ArrowUp') { keyChoice = (keyChoice + hexes.length - 1) % hexes.length; if (keyChoice === robberHex) keyChoice = (keyChoice + hexes.length - 1) % hexes.length; g.fx('click'); return; }
     if (code === 'ArrowRight' || code === 'ArrowDown') { keyChoice = (keyChoice + 1) % hexes.length; if (keyChoice === robberHex) keyChoice = (keyChoice + 1) % hexes.length; g.fx('click'); return; }
     if (code === 'Enter' || code === 'Space') {
      const target = (keyChoice % hexes.length) === robberHex ? (robberHex + 1) % hexes.length : (keyChoice % hexes.length);
      placeRobber(target, 0);
     }
     return;
    }
    if (phase === 'act') {
     if (code === 'Backspace' || code === 'Escape') { tool = null; tradeGive = null; g.fx('click'); return; }
     if (tool === 'trade' && /^Digit[1-5]$/.test(code)) {
      const k = RES_KEYS[Number(code.slice(5)) - 1];
      const rate = tradeRate(0);
      if (!tradeGive) {
       if (SEATS[0].res[k] >= rate) { tradeGive = k; g.fx('click'); }
      } else if (k !== tradeGive) {
       SEATS[0].res[tradeGive] -= rate;
       SEATS[0].res[k] += 1;
       g.fx('score');
       g.popup(769, 160, `Traded ${rate} ${tradeGive} → 1 ${k}!`, '#c084fc');
       tool = null; tradeGive = null;
      }
      return;
     }
     if (code === 'KeyE' || (code === 'Space' && !tool)) { nextTurn(); return; }
     if (code === 'Digit1' && hasCost(0, COSTS.road) && legalRoadEdges(0).length) { tool = tool === 'road' ? null : 'road'; keyChoice = 0; g.fx('click'); return; }
     if (code === 'Digit2' && hasCost(0, COSTS.settle) && legalSettleVerts(0).length) { tool = tool === 'settle' ? null : 'settle'; keyChoice = 0; g.fx('click'); return; }
     if (code === 'Digit3' && hasCost(0, COSTS.city) && legalCityVerts(0).length) { tool = tool === 'city' ? null : 'city'; keyChoice = 0; g.fx('click'); return; }
     if (code === 'Digit4' && RES_KEYS.some(k => SEATS[0].res[k] >= tradeRate(0))) { tool = tool === 'trade' ? null : 'trade'; tradeGive = null; g.fx('click'); return; }
     if (code === 'ArrowLeft' || code === 'ArrowRight') {
      keyChoice += code === 'ArrowRight' ? 1 : -1;
      if (keyChoice < 0) keyChoice = 99;
      g.fx('click');
     }
     if ((code === 'Enter' || code === 'Space') && tool && tool !== 'trade') {
      if (tool === 'road') { const l = legalRoadEdges(0); if (l.length) { buildRoad(0, l[keyChoice % l.length]); tool = null; } }
      else if (tool === 'settle') { const l = legalSettleVerts(0); if (l.length) { buildSettle(0, l[keyChoice % l.length]); tool = null; } }
      else if (tool === 'city') { const l = legalCityVerts(0); if (l.length) { buildCity(0, l[keyChoice % l.length]); tool = null; } }
     }
    }
   },
   pointer(type, x, y) {
    if (type === 'move') {
     hoverV = -1; hoverE = -1; hoverH = -1;
     for (const v of verts) if (hitCirc(x, y, v.x, v.y, 14)) { hoverV = v.id; break; }
     for (const e of edges) if (hitCirc(x, y, e.x, e.y, 14)) { hoverE = e.id; break; }
     for (const h of hexes) if (hitCirc(x, y, h.x, h.y, R * 0.78)) { hoverH = h.id; break; }
     return;
    }
    if (type !== 'down' || phase === 'over' || turn !== 0) return;
    const sx = 594, sw = 350;

    if (phase === 'roll' && hitRect(x, y, sx + 10, 206, sw - 20, 74)) { startRoll(); return; }
    if (phase === 'robber') {
     for (const h of hexes) {
      if (hitCirc(x, y, h.x, h.y, R * 0.8) && h.id !== robberHex) { placeRobber(h.id, 0); return; }
     }
     return;
    }
    if (phase !== 'act') return;

    // End Turn button
    if (hitRect(x, y, sx + 136, 220, 194, 46)) { nextTurn(); return; }

    // Trade drawer clicks
    if (tool === 'trade') {
     const rate = tradeRate(0);
     if (hitRect(x, y, sx + 96, 404, 158, 38)) { tool = null; tradeGive = null; g.fx('click'); return; }
     for (let i = 0; i < RES_KEYS.length; i++) {
      const k = RES_KEYS[i], bx = sx + 18 + i * 64;
      if (hitRect(x, y, bx, 330, 58, 54)) {
       if (!tradeGive) {
        if (SEATS[0].res[k] >= rate) { tradeGive = k; g.fx('click'); }
       } else if (k !== tradeGive) {
        SEATS[0].res[tradeGive] -= rate;
        SEATS[0].res[k] += 1;
        g.fx('score');
        g.popup(sx + sw / 2, 160, `Traded ${rate} ${tradeGive} → 1 ${k}!`, '#c084fc');
        tool = null; tradeGive = null;
       }
       return;
      }
     }
     return;
    }

    // Build tool buttons
    if (hitRect(x, y, sx + 10, 294, sw - 20, 36) && hasCost(0, COSTS.road) && legalRoadEdges(0).length) { tool = tool === 'road' ? null : 'road'; g.fx('click'); return; }
    if (hitRect(x, y, sx + 10, 338, sw - 20, 36) && hasCost(0, COSTS.settle) && legalSettleVerts(0).length) { tool = tool === 'settle' ? null : 'settle'; g.fx('click'); return; }
    if (hitRect(x, y, sx + 10, 382, sw - 20, 36) && hasCost(0, COSTS.city) && legalCityVerts(0).length) { tool = tool === 'city' ? null : 'city'; g.fx('click'); return; }
    if (hitRect(x, y, sx + 10, 426, sw - 20, 36) && RES_KEYS.some(k => SEATS[0].res[k] >= tradeRate(0))) { tool = 'trade'; tradeGive = null; g.fx('click'); return; }

    // Map placement clicks
    if (tool === 'road') {
     for (const eid of legalRoadEdges(0)) {
      if (hitCirc(x, y, edges[eid].x, edges[eid].y, 16)) { buildRoad(0, eid); tool = null; return; }
     }
    } else if (tool === 'settle') {
     for (const vid of legalSettleVerts(0)) {
      if (hitCirc(x, y, verts[vid].x, verts[vid].y, 16)) { buildSettle(0, vid); tool = null; return; }
     }
    } else if (tool === 'city') {
     for (const vid of legalCityVerts(0)) {
      if (hitCirc(x, y, verts[vid].x, verts[vid].y, 16)) { buildCity(0, vid); tool = null; return; }
     }
    }
   }
  };
 }

 registerGame({
  id: 'catan',
  title: 'Hex Settlers',
  cat: 'Strategy',
  counterpart: 'Catan',
  create: createCatan,
  description: 'Roll 2d6 to harvest Wood, Brick, Wheat, Sheep, and Ore across a 19-hex island! Build Roads, Settlements, and Cities, command the Robber, and race to 10 VP.',
  guide: 'Space|Roll 2d6 / End Turn,1–4|Build Road / Settlement / City / Trade,Click glowing vertices & edges',
  modes: ['Race to 10 VP', 'Fast 8 VP'],
  modeDetails: [
   'Full 19-hex Catan island race to 10 Victory Points against Crimson and Amber AI settlers.',
   'Brisk 8 Victory Point island sprint — expand rapidly and race for the Longest Road bonus!'
  ],
  mastery: [
   'Expand onto high-probability 6 and 8 hexes, claim a coastal 3:1 Harbor, and connect 5+ continuous roads for +2 VP!',
   'Build a new Settlement or upgrade a Settlement into a City',
   'Claim the Longest Road (+2 VP) bonus with 5+ connected roads',
   'Win the Victory Point race in Hex Settlers'
  ],
  playTips: 'Numbers 6 and 8 roll most frequently (marked in crimson with 5 dots). Upgrading a settlement on a 6/8 Ore or Wheat hex into a City doubles its harvest and accelerates late-game expansion.',
  aliases: 'catan settlers hex island resource trade wood brick wheat sheep ore robber longest road board',
  soundBank: 6,
  controller: ['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyE'],
  boardGame: true,
  cover(h) {
   h.sky('#0f4e73', '#082c47', '#04182b');
   const drawHex = (cx, cy, r, col, num) => {
    const pts = [];
    for (let k = 0; k < 6; k++) {
     const a = Math.PI / 6 + k * Math.PI / 3;
     pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    h.path(pts, col);
    h.path(pts.concat(pts.slice(0, 2)), '#e7d2a4', 2.5);
    if (num) {
     h.dot(cx, cy, 14, '#fbf3df');
     h.txt(h.c, String(num), cx, cy + 1, 14, num === 6 || num === 8 ? '#dc2626' : '#1e293b', 'center', 900);
    }
   };
   const R = 44, dx = R * Math.sqrt(3);
   const layout = [
    [-1, -1, '#1e6b3a', 6], [0, -1, '#ca8a04', 8], [1, -1, '#475569', 5],
    [-1, 0, '#b44c2e', 9], [0, 0, '#d4b47c', 0], [1, 0, '#65a30d', 4],
    [-1, 1, '#65a30d', 10], [0, 1, '#1e6b3a', 5], [1, 1, '#ca8a04', 9]
   ];
   for (const [q, r, col, num] of layout) {
    drawHex(300 + dx * (q + r * 0.5), 160 + R * 1.5 * r, R - 2, col, num);
   }
   h.line(262, 138, 300, 116, '#38bdf8', 7);
   h.line(300, 116, 338, 138, '#38bdf8', 7);
   h.dot(300, 116, 11, '#38bdf8');
   h.dot(300, 160 + h.float * 3, 12, '#1e293b');
   h.sparkle(300, 116, 12, '#fde047');
  }
 });

 // =========================================================================
 // GAME 9: ULTIMATE XO (tictactoe)
 // =========================================================================
 function createUltimateXO(g) {
  const c = g.ctx;
  const local = g.mode === 2;
  let variant = g.mode === 1 ? 'gomoku' : 'ultimate'; // 'ultimate' (9x9) | 'gomoku' (15x15)

  const LINES3 = [
   [0,1,2],[3,4,5],[6,7,8],
   [0,3,6],[1,4,7],[2,5,8],
   [0,4,8],[2,4,6]
  ];

  // Ultimate 9x9 state
  let boards = Array.from({ length: 9 }, () => new Int8Array(9));
  let meta = new Int8Array(9); // 0 open, 1 X, -1 O, 2 draw
  let activeBoard = -1; // -1 = free move on any open board
  let lastU = null; // { b, c }
  let uCursor = { b: 4, c: 4 };
  let uHover = null;

  // Gomoku 15x15 state
  const GN = 15;
  let gBoard = new Int8Array(GN * GN);
  let lastG = -1;
  let winLineG = null;
  let gCursor = 7 * GN + 7;
  let gHover = -1;

  let turn = 1; // 1 = X / Black (P1), -1 = O / White (AI or P2)
  let aiTimer = 0;
  let ended = false;
  let history = [];
  let hintCell = null;
  let score = 0;
  let medMini = false, medMid = false;
  let statusMsg = '';

  const isHuman = () => local || turn === 1;

  function resetVariant(v) {
   variant = v;
   boards = Array.from({ length: 9 }, () => new Int8Array(9));
   meta = new Int8Array(9);
   activeBoard = -1;
   lastU = null;
   uCursor = { b: 4, c: 4 };
   gBoard = new Int8Array(GN * GN);
   lastG = -1;
   winLineG = null;
   gCursor = 7 * GN + 7;
   turn = 1;
   aiTimer = 0;
   ended = false;
   history = [];
   hintCell = null;
   statusMsg = variant === 'ultimate'
    ? 'Free opening move! Your cell sends your rival to that mini-board.'
    : 'Connect 5 glossy stones in a row on the 15×15 board!';
  }
  resetVariant(variant);

  // --- Ultimate 9x9 Logic ---
  function checkLine3(arr) {
   for (const [a, b, d] of LINES3) {
    if (arr[a] !== 0 && arr[a] !== 2 && arr[a] === arr[b] && arr[a] === arr[d]) return arr[a];
   }
   return 0;
  }

  function legalUltimateMoves() {
   const mvs = [];
   const bs = activeBoard >= 0 && meta[activeBoard] === 0 ? [activeBoard] : [0,1,2,3,4,5,6,7,8].filter(b => meta[b] === 0);
   for (const b of bs) {
    for (let k = 0; k < 9; k++) if (boards[b][k] === 0) mvs.push({ b, c: k });
   }
   return mvs;
  }

  function evalUltimateMove(b, cell, p) {
   const sub = boards[b].slice();
   sub[cell] = p;
   const subWin = checkLine3(sub);
   const m2 = meta.slice();
   if (subWin) m2[b] = subWin;
   else if (sub.every(v => v !== 0)) m2[b] = 2;

   let val = 0;
   if (checkLine3(m2) === p) return 100000;
   // Block opponent winning meta?
   const subOpp = boards[b].slice(); subOpp[cell] = -p;
   if (checkLine3(subOpp) === -p) {
    const mOpp = meta.slice(); mOpp[b] = -p;
    if (checkLine3(mOpp) === -p) val += 14000;
    else val += 240;
   }
   if (subWin === p) {
    val += b === 4 ? 420 : ([0,2,6,8].includes(b) ? 310 : 220);
    // Meta 2-in-a-row bonus
    for (const [x, y, z] of LINES3) {
     const vals = [m2[x], m2[y], m2[z]];
     if (vals.filter(v => v === p).length === 2 && vals.includes(0)) val += 360;
    }
   }
   // Two-in-a-row inside mini-board
   for (const [x, y, z] of LINES3) {
    const vals = [sub[x], sub[y], sub[z]];
    if (vals.filter(v => v === p).length === 2 && vals.includes(0)) val += 34;
    if (vals.filter(v => v === -p).length === 2 && vals.includes(0)) val -= 18;
   }
   if (cell === 4) val += 18;
   else if ([0,2,6,8].includes(cell)) val += 10;

   // Crucial Ultimate strategy: where are we sending opponent?
   const nextB = m2[cell] === 0 ? cell : -1;
   if (nextB === -1) {
    val -= 190; // Never gift a free board lightly!
   } else {
    // Check if opponent can immediately win nextB
    const targetSub = nextB === b ? sub : boards[nextB];
    for (let k = 0; k < 9; k++) {
     if (targetSub[k] === 0) {
      const tst = targetSub.slice(); tst[k] = -p;
      if (checkLine3(tst) === -p) { val -= 260; break; }
     }
    }
   }
   return val + (gameRoll() - 0.5) * 6;
  }

  function playUltimate(b, cell) {
   if (ended || meta[b] !== 0 || boards[b][cell] !== 0) return;
   if (activeBoard >= 0 && b !== activeBoard) return;

   history.push({
    boards: boards.map(a => a.slice()),
    meta: meta.slice(),
    activeBoard, lastU, turn
   });

   boards[b][cell] = turn;
   lastU = { b, c: cell };
   hintCell = null;
   const [cx, cy] = ultCellCenter(b, cell);
   g.fx('tap');
   g.note?.(turn === 1 ? 62 : 55, 0.06, 'triangle', 0.13);

   const w = checkLine3(boards[b]);
   if (w) {
    meta[b] = w;
    const [bx, by] = ultCellCenter(b, 4);
    g.fx('score');
    g.burst(bx, by, w === 1 ? '#38bdf8' : '#fb7185', 20);
    g.popup(bx, by - 14, (w === 1 ? 'X' : 'O') + ' CLAIMS BOARD!', w === 1 ? '#38bdf8' : '#fb7185');
    if (w === 1 && !local) {
     score += b === 4 ? 160 : 110;
     g.score(score);
     if (!medMini) { medMini = true; g.medal(0); }
     if (b === 4 && !medMid) { medMid = true; g.medal(1); }
    }
   } else if (boards[b].every(v => v !== 0)) {
    meta[b] = 2;
   }

   const metaWin = checkLine3(meta);
   if (metaWin || meta.every(v => v !== 0)) {
    ended = true;
    let winner = metaWin;
    if (!winner) {
     const cxCnt = meta.filter(v => v === 1).length, coCnt = meta.filter(v => v === -1).length;
     winner = cxCnt > coCnt ? 1 : coCnt > cxCnt ? -1 : 0;
    }
    if (winner === 1 && !local) {
     score += 650;
     g.score(score);
     g.medal(2);
     g.fx('clear');
    }
    const title = winner === 0 ? 'Ultimate Draw!' : local ? (winner === 1 ? 'Player X Wins!' : 'Player O Wins!') : (winner === 1 ? 'ULTIMATE VICTORY!' : 'AI Wins Ultimate XO');
    g.over(title, `Mini-boards: X ${meta.filter(v => v === 1).length} — O ${meta.filter(v => v === -1).length}`);
    return;
   }

   activeBoard = meta[cell] === 0 ? cell : -1;
   turn = -turn;
   if (activeBoard >= 0) uCursor = { b: activeBoard, c: 4 };
   if (!isHuman()) {
    statusMsg = 'AI calculating meta response...';
    aiTimer = 0.36;
   } else {
    statusMsg = activeBoard < 0
     ? `${turn === 1 ? 'X' : 'O'} has a FREE MOVE — play any open board!`
     : `${turn === 1 ? 'X' : 'O'} must play in the glowing cyan mini-board!`;
   }
  }

  // --- Gomoku 15x15 Logic ---
  const GDIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];

  function checkGomokuWin(b, idx, p) {
   const r0 = Math.floor(idx / GN), c0 = idx % GN;
   for (const [dc, dr] of GDIRS) {
    const line = [idx];
    for (const sgn of [-1, 1]) {
     let r = r0 + dr * sgn, col = c0 + dc * sgn;
     while (r >= 0 && r < GN && col >= 0 && col < GN && b[r * GN + col] === p) {
      line.push(r * GN + col);
      r += dr * sgn; col += dc * sgn;
     }
    }
    if (line.length >= 5) {
     line.sort((a, b2) => a - b2);
     return line;
    }
   }
   return null;
  }

  function evalGomokuPoint(b, idx, p) {
   const r0 = Math.floor(idx / GN), c0 = idx % GN;
   let total = 0;
   for (const [dc, dr] of GDIRS) {
    let cnt = 1, open = 0;
    for (const sgn of [-1, 1]) {
     let r = r0 + dr * sgn, col = c0 + dc * sgn;
     while (r >= 0 && r < GN && col >= 0 && col < GN && b[r * GN + col] === p) {
      cnt++; r += dr * sgn; col += dc * sgn;
     }
     if (r >= 0 && r < GN && col >= 0 && col < GN && b[r * GN + col] === 0) open++;
    }
    if (cnt >= 5) total += 1000000;
    else if (cnt === 4 && open === 2) total += 90000;
    else if (cnt === 4 && open === 1) total += 14000;
    else if (cnt === 3 && open === 2) total += 9500;
    else if (cnt === 3 && open === 1) total += 900;
    else if (cnt === 2 && open === 2) total += 420;
    else if (cnt === 2 && open === 1) total += 80;
    else total += open * 10;
   }
   return total;
  }

  function chooseGomokuMove(p) {
   let hasStone = false;
   for (let i = 0; i < GN * GN; i++) if (gBoard[i] !== 0) { hasStone = true; break; }
   if (!hasStone) return 7 * GN + 7;
   let best = -1, bestSc = -1e9;
   for (let i = 0; i < GN * GN; i++) {
    if (gBoard[i] !== 0) continue;
    const r = Math.floor(i / GN), col = i % GN;
    let near = false;
    for (let dr = -2; dr <= 2 && !near; dr++) {
     for (let dc = -2; dc <= 2; dc++) {
      const nr = r + dr, nc = col + dc;
      if (nr >= 0 && nr < GN && nc >= 0 && nc < GN && gBoard[nr * GN + nc] !== 0) { near = true; break; }
     }
    }
    if (!near) continue;
    const atk = evalGomokuPoint(gBoard, i, p);
    const def = evalGomokuPoint(gBoard, i, -p);
    const centerBias = 16 - (Math.abs(r - 7) + Math.abs(col - 7));
    const sc = atk * 1.08 + def * 0.96 + centerBias + (gameRoll() - 0.5) * 8;
    if (sc > bestSc) { bestSc = sc; best = i; }
   }
   return best;
  }

  function playGomoku(idx) {
   if (ended || idx < 0 || idx >= GN * GN || gBoard[idx] !== 0) return;
   history.push({ gBoard: gBoard.slice(), lastG, turn });
   // Check medal triggers BEFORE placing
   const threatBlocked = evalGomokuPoint(gBoard, idx, -turn) >= 9000;
   gBoard[idx] = turn;
   lastG = idx;
   hintCell = null;
   g.fx('tap');
   g.note?.(turn === 1 ? 58 : 64, 0.055, 'triangle', 0.13);

   if (turn === 1 && !local) {
    const atkVal = evalGomokuPoint(gBoard, idx, 1);
    if (atkVal >= 9000 && !medMini) { medMini = true; g.medal(0); }
    if (threatBlocked && !medMid) { medMid = true; g.medal(1); }
    score = Math.max(score, score + (threatBlocked ? 45 : 15));
    g.score(score);
   }

   const wl = checkGomokuWin(gBoard, idx, turn);
   if (wl) {
    winLineG = wl;
    ended = true;
    const [wx, wy] = gXY(idx);
    g.burst(wx, wy, '#fde047', 28);
    if (turn === 1 && !local) {
     score += 650;
     g.score(score);
     g.medal(2);
     g.fx('clear');
    }
    const title = local ? (turn === 1 ? 'Black Wins 5-in-a-Row!' : 'White Wins 5-in-a-Row!') : (turn === 1 ? 'FIVE IN A ROW!' : 'Gomoku AI Wins');
    g.over(title, `Connected 5 stones on the 15×15 board!`);
    return;
   }
   if (gBoard.every(v => v !== 0)) {
    ended = true;
    g.over('Board Full — Draw!', 'All 225 intersections filled.');
    return;
   }
   turn = -turn;
   if (!isHuman()) {
    statusMsg = 'Gomoku AI scanning threats...';
    aiTimer = 0.34;
   } else {
    statusMsg = (local ? (turn === 1 ? 'Black' : 'White') : 'Your (Black)') + ' turn — build 5 in a row!';
   }
  }

  function doUndo() {
   if (ended || !history.length) return;
   const steps = (!local && history.length >= 2 && isHuman()) ? 2 : 1;
   let snap = null;
   for (let k = 0; k < steps && history.length; k++) snap = history.pop();
   if (!snap) return;
   if (variant === 'ultimate') {
    boards = snap.boards; meta = snap.meta; activeBoard = snap.activeBoard; lastU = snap.lastU; turn = snap.turn;
   } else {
    gBoard = snap.gBoard; lastG = snap.lastG; turn = snap.turn;
   }
   hintCell = null;
   g.fx('click');
  }

  // Geometry helpers
  const UX = 124, UY = 38, USIZE = 462, UMETA = USIZE / 3, UCELL = (UMETA - 14) / 3;
  function ultCellCenter(b, cell) {
   const br = Math.floor(b / 3), bc = b % 3;
   const cr = Math.floor(cell / 3), cc = cell % 3;
   return [
    UX + bc * UMETA + 7 + (cc + 0.5) * UCELL,
    UY + br * UMETA + 7 + (cr + 0.5) * UCELL
   ];
  }
  function ultAt(mx, my) {
   if (!hitRect(mx, my, UX, UY, USIZE, USIZE)) return null;
   const bc = Math.floor((mx - UX) / UMETA), br = Math.floor((my - UY) / UMETA);
   const lx = (mx - UX) - bc * UMETA - 7, ly = (my - UY) - br * UMETA - 7;
   if (lx < 0 || ly < 0 || lx >= UCELL * 3 || ly >= UCELL * 3) return null;
   const cc = Math.floor(lx / UCELL), cr = Math.floor(ly / UCELL);
   return { b: br * 3 + bc, c: cr * 3 + cc };
  }

  const GX = 124, GY = 38, GSIZE = 462, GPAD = 21, GSTEP = (GSIZE - GPAD * 2) / (GN - 1);
  const gXY = i => [GX + GPAD + (i % GN) * GSTEP, GY + GPAD + Math.floor(i / GN) * GSTEP];
  function gomokuAt(mx, my) {
   const col = Math.round((mx - (GX + GPAD)) / GSTEP);
   const row = Math.round((my - (GY + GPAD)) / GSTEP);
   if (col < 0 || col >= GN || row < 0 || row >= GN) return -1;
   const [x, y] = gXY(row * GN + col);
   return hitCirc(mx, my, x, y, GSTEP * 0.48) ? row * GN + col : -1;
  }

  function drawMark(x, y, r, mark, lw = 3.2) {
   if (mark === 1) {
    c.strokeStyle = '#38bdf8'; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke();
   } else if (mark === -1) {
    c.strokeStyle = '#fb7185'; c.lineWidth = lw;
    c.beginPath(); c.arc(x, y, r * 0.95, 0, TAU); c.stroke();
   }
  }

  return {
   update(dt) {
    if (ended) return;
    if (!isHuman()) {
     aiTimer -= dt;
     if (aiTimer <= 0) {
      if (variant === 'ultimate') {
       const mvs = legalUltimateMoves();
       if (mvs.length) {
        mvs.sort((a, b2) => evalUltimateMove(b2.b, b2.c, -1) - evalUltimateMove(a.b, a.c, -1));
        playUltimate(mvs[0].b, mvs[0].c);
       }
      } else {
       const mv = chooseGomokuMove(-1);
       if (mv >= 0) playGomoku(mv);
      }
     }
    }
   },
   draw() {
    woodBg(c, '#241a15', '#15100e', '#0a0807');

    if (variant === 'ultimate') {
     woodFrame(c, UX - 10, UY - 10, USIZE + 20, USIZE + 20, 14, '#54331d', '#2b190e', '#d6a452');
     rr(c, UX, UY, USIZE, USIZE, 8, '#111827', '#d6a452', 2);

     // Preview which mini-board hover will send opponent to!
     let sendPreview = -1;
     if (isHuman() && !ended && uHover && meta[uHover.b] === 0 && boards[uHover.b][uHover.c] === 0 && (activeBoard < 0 || activeBoard === uHover.b)) {
      sendPreview = meta[uHover.c] === 0 ? uHover.c : -1;
     }

     for (let b = 0; b < 9; b++) {
      const br = Math.floor(b / 3), bc = b % 3;
      const bx = UX + bc * UMETA + 5, by = UY + br * UMETA + 5, bw = UMETA - 10;
      const isActive = !ended && meta[b] === 0 && (activeBoard === b || activeBoard === -1);
      const isTargeted = activeBoard === b && meta[b] === 0;
      const isSendTarget = sendPreview === b;

      rr(c, bx, by, bw, bw, 8, meta[b] === 1 ? 'rgba(14,116,144,0.28)' : meta[b] === -1 ? 'rgba(190,18,60,0.28)' : isTargeted ? 'rgba(14,165,233,0.16)' : 'rgba(22,31,48,0.88)',
       isTargeted ? '#38bdf8' : isActive ? 'rgba(253,224,71,0.58)' : 'rgba(255,255,255,0.1)', isTargeted ? 3 : 1.4);

      if (isSendTarget) {
       c.save(); c.setLineDash([5, 4]);
       rr(c, bx + 2, by + 2, bw - 4, bw - 4, 7, null, 'rgba(253,224,71,0.85)', 2);
       c.restore();
      }

      // Inner 3x3 grid lines
      c.strokeStyle = 'rgba(148,163,184,0.28)'; c.lineWidth = 1.2;
      for (let i = 1; i <= 2; i++) {
       c.beginPath(); c.moveTo(bx + 2 + i * UCELL, by + 6); c.lineTo(bx + 2 + i * UCELL, by + bw - 6); c.stroke();
       c.beginPath(); c.moveTo(bx + 6, by + 2 + i * UCELL); c.lineTo(bx + bw - 6, by + 2 + i * UCELL); c.stroke();
      }

      // Cells
      for (let k = 0; k < 9; k++) {
       const [cx, cy] = ultCellCenter(b, k);
       const val = boards[b][k];
       if (val !== 0) {
        drawMark(cx, cy, UCELL * 0.3, val, 3.2);
       }
       if (lastU && lastU.b === b && lastU.c === k) {
        rr(c, cx - UCELL * 0.44, cy - UCELL * 0.44, UCELL * 0.88, UCELL * 0.88, 5, null, '#fde047', 1.8);
       }
       if (hintCell && hintCell.b === b && hintCell.c === k) {
        rr(c, cx - UCELL * 0.44, cy - UCELL * 0.44, UCELL * 0.88, UCELL * 0.88, 5, 'rgba(74,222,128,0.28)', '#4ade80', 2);
       }
       if (isHuman() && isActive && val === 0 && ((uHover && uHover.b === b && uHover.c === k) || (uCursor.b === b && uCursor.c === k))) {
        c.save(); c.globalAlpha = 0.45;
        drawMark(cx, cy, UCELL * 0.28, turn, 2.5);
        c.restore();
       }
      }

      // Large stamped meta winner emblem
      if (meta[b] === 1 || meta[b] === -1) {
       c.save(); c.globalAlpha = 0.85;
       drawMark(bx + bw / 2, by + bw / 2, bw * 0.33, meta[b], 7);
       c.restore();
      } else if (meta[b] === 2) {
       txt(c, 'DRAW', bx + bw / 2, by + bw / 2, 18, 'rgba(148,163,184,0.6)', 'center', 900);
      }
     }
    } else {
     // Gomoku 15x15 Kaya Wood Board
     woodFrame(c, GX - 10, GY - 10, GSIZE + 20, GSIZE + 20, 12, '#6c421d', '#3a200d', '#dfa951');
     const kg = c.createLinearGradient(GX, GY, GX + GSIZE, GY + GSIZE);
     kg.addColorStop(0, '#e2bc73'); kg.addColorStop(1, '#c49345');
     rr(c, GX, GY, GSIZE, GSIZE, 6, kg, '#5b3714', 2);

     c.strokeStyle = '#331f0c'; c.lineWidth = 1.1;
     for (let i = 0; i < GN; i++) {
      const p = GPAD + i * GSTEP;
      c.beginPath(); c.moveTo(GX + GPAD, GY + p); c.lineTo(GX + GSIZE - GPAD, GY + p); c.stroke();
      c.beginPath(); c.moveTo(GX + p, GY + GPAD); c.lineTo(GX + p, GY + GSIZE - GPAD); c.stroke();
     }
     for (const [sc, sr] of [[3,3],[11,3],[7,7],[3,11],[11,11]]) {
      const [sx, sy] = gXY(sr * GN + sc);
      c.beginPath(); c.arc(sx, sy, 3.6, 0, TAU); c.fillStyle = '#291707'; c.fill();
     }
     for (let i = 0; i < GN * GN; i++) {
      if (gBoard[i] === 0) continue;
      const [x, y] = gXY(i);
      const isB = gBoard[i] === 1;
      glossDisc(c, x, y, GSTEP * 0.44, isB ? '#475569' : '#ffffff', isB ? '#0f172a' : '#cfd8e3', isB ? '#64748b' : '#94a3b8');
      if (i === lastG) {
       c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fillStyle = isB ? '#fde047' : '#dc2626'; c.fill();
      }
     }
     if (winLineG) {
      const [x1, y1] = gXY(winLineG[0]), [x2, y2] = gXY(winLineG[winLineG.length - 1]);
      c.strokeStyle = '#fde047'; c.lineWidth = 4.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
     }
     const tgt = gHover >= 0 ? gHover : gCursor;
     if (isHuman() && !ended && tgt >= 0 && gBoard[tgt] === 0) {
      const [x, y] = gXY(tgt);
      c.save(); c.globalAlpha = 0.48;
      glossDisc(c, x, y, GSTEP * 0.43, turn === 1 ? '#475569' : '#ffffff', turn === 1 ? '#0f172a' : '#cfd8e3', '#fde047');
      c.restore();
     }
     if (hintCell !== null && typeof hintCell === 'number') {
      const [hx, hy] = gXY(hintCell);
      c.beginPath(); c.arc(hx, hy, GSTEP * 0.45, 0, TAU); c.strokeStyle = '#22c55e'; c.lineWidth = 3; c.stroke();
     }
    }

    // Right Panel (x=618..936)
    const sx = 618, sw = 318;
    rr(c, sx, 38, sw, 462, 14, 'rgba(17,15,20,0.92)', 'rgba(214,164,82,0.34)', 1.5);
    txt(c, variant === 'ultimate' ? 'ULTIMATE XO 9×9' : 'GOMOKU 15×15', sx + sw / 2, 68, 19, '#e6b85c', 'center', 900);
    txt(c, variant === 'ultimate' ? 'Win 3 mini-boards in a row!' : 'Connect 5 stones in any direction!', sx + sw / 2, 90, 11, '#b8a898', 'center', 700);

    const p1Score = variant === 'ultimate' ? `${meta.filter(v => v === 1).length} Boards` : `${gBoard.filter(v => v === 1).length} Stones`;
    const p2Score = variant === 'ultimate' ? `${meta.filter(v => v === -1).length} Boards` : `${gBoard.filter(v => v === -1).length} Stones`;
    hudCard(c, sx + 16, 112, sw - 32, 66, local ? (variant === 'ultimate' ? 'PLAYER 1 (X)' : 'PLAYER 1 (BLACK)') : (variant === 'ultimate' ? 'YOU (X)' : 'YOU (BLACK)'), p1Score, turn === 1 ? 'YOUR TURN' : '', '#38bdf8', turn === 1);
    hudCard(c, sx + 16, 190, sw - 32, 66, local ? (variant === 'ultimate' ? 'PLAYER 2 (O)' : 'PLAYER 2 (WHITE)') : (variant === 'ultimate' ? 'TACTICAL AI (O)' : 'GOMOKU AI (WHITE)'), p2Score, turn === -1 ? 'ACTIVE' : '', '#fb7185', turn === -1);

    rr(c, sx + 16, 272, sw - 32, 66, 10, 'rgba(28,24,34,0.9)', activeBoard < 0 && variant === 'ultimate' ? '#fde047' : 'rgba(56,189,248,0.4)', 1.5);
    txt(c, variant === 'ultimate' ? (activeBoard < 0 ? '★ FREE MOVE — ANY OPEN BOARD' : `TARGET: MINI-BOARD #${activeBoard + 1}`) : '5-IN-A-ROW THREAT BATTLE', sx + sw / 2, 294, 12, activeBoard < 0 && variant === 'ultimate' ? '#fde047' : '#7dd3fc', 'center', 800);
    txt(c, statusMsg.slice(0, 42), sx + sw / 2, 318, 10.5, '#e2e8f0', 'center', 600);

    tableBtn(c, sx + 16, 356, (sw - 42) / 2, 40, 'HINT (H)', false, !isHuman() || ended, '#4ade80');
    tableBtn(c, sx + 26 + (sw - 42) / 2, 356, (sw - 42) / 2, 40, 'UNDO (Z)', false, !history.length || ended, '#f59e0b');
    if (local) {
     tableBtn(c, sx + 16, 410, sw - 32, 38, variant === 'ultimate' ? 'SWITCH 2P TO GOMOKU 15×15' : 'SWITCH 2P TO ULTIMATE 9×9', false, false, '#38bdf8');
    } else {
     txt(c, variant === 'ultimate' ? 'Hover cell: dotted yellow box previews' : 'Open-four (4 with both ends free)', sx + sw / 2, 424, 11, '#a89a8c', 'center', 600);
     txt(c, variant === 'ultimate' ? 'which mini-board your rival is sent to!' : 'guarantees an unstoppable victory!', sx + sw / 2, 444, 11, '#a89a8c', 'center', 600);
    }
   },
   key(code) {
    if (ended || !isHuman()) return;
    if (code === 'KeyZ') { doUndo(); return; }
    if (code === 'KeyH') {
     if (variant === 'ultimate') {
      const mvs = legalUltimateMoves();
      if (mvs.length) {
       mvs.sort((a, b2) => evalUltimateMove(b2.b, b2.c, turn) - evalUltimateMove(a.b, a.c, turn));
       hintCell = mvs[0];
       uCursor = { ...mvs[0] };
      }
     } else {
      const mv = chooseGomokuMove(turn);
      if (mv >= 0) { hintCell = mv; gCursor = mv; }
     }
     g.fx('click');
     return;
    }
    if (variant === 'ultimate') {
     // Move 9x9 global cursor (row 0..8, col 0..8)
     let gr = Math.floor(uCursor.b / 3) * 3 + Math.floor(uCursor.c / 3);
     let gc = (uCursor.b % 3) * 3 + (uCursor.c % 3);
     if (code === 'ArrowUp' && gr > 0) gr--;
     else if (code === 'ArrowDown' && gr < 8) gr++;
     else if (code === 'ArrowLeft' && gc > 0) gc--;
     else if (code === 'ArrowRight' && gc < 8) gc++;
     else if (code === 'Enter' || code === 'Space') { playUltimate(uCursor.b, uCursor.c); return; }
     uCursor = { b: Math.floor(gr / 3) * 3 + Math.floor(gc / 3), c: (gr % 3) * 3 + (gc % 3) };
    } else {
     const r = Math.floor(gCursor / GN), col = gCursor % GN;
     if (code === 'ArrowUp' && r > 0) gCursor -= GN;
     else if (code === 'ArrowDown' && r < GN - 1) gCursor += GN;
     else if (code === 'ArrowLeft' && col > 0) gCursor -= 1;
     else if (code === 'ArrowRight' && col < GN - 1) gCursor += 1;
     else if (code === 'Enter' || code === 'Space') playGomoku(gCursor);
    }
   },
   pointer(type, x, y) {
    if (type === 'move') {
     if (variant === 'ultimate') uHover = ultAt(x, y);
     else gHover = gomokuAt(x, y);
     return;
    }
    if (type !== 'down' || ended) return;
    const sx = 618, sw = 318;
    if (hitRect(x, y, sx + 16, 356, (sw - 42) / 2, 40) && isHuman()) {
     if (variant === 'ultimate') {
      const mvs = legalUltimateMoves();
      if (mvs.length) { mvs.sort((a, b2) => evalUltimateMove(b2.b, b2.c, turn) - evalUltimateMove(a.b, a.c, turn)); hintCell = mvs[0]; }
     } else {
      hintCell = chooseGomokuMove(turn);
     }
     g.fx('click'); return;
    }
    if (hitRect(x, y, sx + 26 + (sw - 42) / 2, 356, (sw - 42) / 2, 40) && isHuman()) { doUndo(); return; }
    if (local && hitRect(x, y, sx + 16, 410, sw - 32, 38)) {
     resetVariant(variant === 'ultimate' ? 'gomoku' : 'ultimate');
     g.fx('click'); return;
    }
    if (!isHuman()) return;
    if (variant === 'ultimate') {
     const hit = ultAt(x, y);
     if (hit) { uCursor = hit; playUltimate(hit.b, hit.c); }
    } else {
     const idx = gomokuAt(x, y);
     if (idx >= 0) { gCursor = idx; playGomoku(idx); }
    }
   }
  };
 }

 registerGame({
  id: 'tictactoe',
  title: 'Ultimate XO',
  cat: 'Strategy',
  counterpart: 'Ultimate Tic-Tac-Toe & Gomoku',
  create: createUltimateXO,
  description: 'Two iconic grid strategy battles in one! Outsmart the AI across 9 linked mini-boards in Ultimate Tic-Tac-Toe, or connect 5 stones in classic 15×15 Gomoku.',
  guide: 'Click cell or intersection,Arrows|Move cursor,Enter / Space|Place mark,H|Hint,Z|Undo',
  modes: ['Ultimate 9×9', 'Gomoku 15×15'],
  modeDetails: [
   'Authentic Ultimate Tic-Tac-Toe: your cell choice dictates which mini-board your opponent must play in next. Win 3 mini-boards in a row!',
   'Classic 15×15 wooden Gomoku (5-in-a-Row) against a sharp open-four and fork-detecting AI.'
  ],
  couch: [
   'Local 2-player Ultimate 9×9 (with an in-game button to switch to 15×15 Gomoku anytime!).',
   'Click cell,Arrows|Cursor,Enter|Place,Z|Undo'
  ],
  mastery: [
   'In Ultimate 9×9 avoid sending your rival to a finished board (which grants a Free Move); in Gomoku build double open-three forks!',
   'Win a mini-board in Ultimate or create an open-three threat in Gomoku',
   'Claim the center meta-board or block a lethal Gomoku threat',
   'Defeat the AI in Ultimate XO'
  ],
  playTips: 'In Ultimate 9×9, watch the yellow dashed preview when hovering a cell — it shows exactly which mini-board your rival will be forced into next. Controlling the center meta-board gives maximum leverage.',
  aliases: 'ultimate tic tac toe xo gomoku five in a row connect 5 meta grid strategy tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyH', 'KeyZ'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#281c2e', '#14111d', '#090810');
   h.rr(h.c, 152, 22, 296, 276, 14, '#111827', '#dfa951', 3);
   for (let i = 1; i <= 2; i++) {
    h.line(152 + i * 98.6, 28, 152 + i * 98.6, 292, '#dfa951', 3.5);
    h.line(158, 22 + i * 92, 442, 22 + i * 92, '#dfa951', 3.5);
   }
   // Luminous cyan active mini-board highlight (center)
   h.rr(h.c, 255, 118, 90, 84, 8, 'rgba(56,189,248,0.2)', '#38bdf8', 3);
   for (let i = 1; i <= 2; i++) {
    h.line(255 + i * 30, 124, 255 + i * 30, 196, 'rgba(186,230,253,0.45)', 1.4);
    h.line(261, 118 + i * 28, 339, 118 + i * 28, 'rgba(186,230,253,0.45)', 1.4);
   }
   // Big won X top-left & bottom-right
   const drawX = (cx, cy, r, w) => {
    h.line(cx - r, cy - r, cx + r, cy + r, '#38bdf8', w);
    h.line(cx + r, cy - r, cx - r, cy + r, '#38bdf8', w);
   };
   const drawO = (cx, cy, r, w) => {
    h.c.beginPath(); h.c.arc(cx, cy, r, 0, Math.PI * 2); h.c.strokeStyle = '#fb7185'; h.c.lineWidth = w; h.c.stroke();
   };
   drawX(202, 68, 28, 7);
   drawO(398, 68, 26, 7);
   drawO(202, 252, 26, 7);
   drawX(398, 252, 28, 7);
   drawX(300, 160 + h.float * 2, 10, 4);
   drawO(270, 134, 9, 3.5);
   h.sparkle(300, 160, 11, '#fde047');
  }
 });

 // =========================================================================
 // GAME 10: STAR HALMA (chinese)
 // =========================================================================
 function createStarHalma(g) {
  const c = g.ctx;
  const clash3 = g.mode === 1, local = g.mode === 2;

  const CX = 342, CY = 270, SP = 28.4;
  const SQRT3 = Math.sqrt(3);
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];

  // Build exact 121-hole 6-pointed Star of David hex grid
  const holes = [];
  const keyMap = new Map();
  const keyOf = (q, r) => `${q},${r}`;

  for (let r = -8; r <= 8; r++) {
   for (let q = -8; q <= 8; q++) {
    const s = -q - r;
    if (Math.abs(s) > 8) continue;
    const over = (Math.abs(q) > 4 ? 1 : 0) + (Math.abs(r) > 4 ? 1 : 0) + (Math.abs(s) > 4 ? 1 : 0);
    if (over > 1) continue;
    const id = holes.length;
    const x = CX + SP * (q + r * 0.5);
    const y = CY + SP * (r * SQRT3 * 0.5);
    let zone = 0; // 0 center, 1 South, 2 North, 3 NW, 4 SE, 5 NE, 6 SW
    if (r >= 5) zone = 1;
    else if (r <= -5) zone = 2;
    else if (s >= 5) zone = 3;
    else if (s <= -5) zone = 4;
    else if (q >= 5) zone = 5;
    else if (q <= -5) zone = 6;
    holes.push({ id, q, r, s, x, y, zone, piece: -1 });
    keyMap.set(keyOf(q, r), id);
   }
  }

  // Player seat definitions (all non-overlapping start/target triangles)
  const SEATS = clash3
   ? [
      { name: 'You (Emerald)', light: '#6ee7b7', dark: '#047857', startZone: 1, targetZone: 2, goal: [4, -8, 4], human: true, prog: h => -h.r },
      { name: 'Sapphire AI',   light: '#7dd3fc', dark: '#0369a1', startZone: 3, targetZone: 4, goal: [4, 4, -8], human: false, prog: h => -h.s },
      { name: 'Amber AI',      light: '#fde047', dark: '#b45309', startZone: 5, targetZone: 6, goal: [-8, 4, 4], human: false, prog: h => -h.q }
     ]
   : [
      { name: local ? 'Emerald (P1)' : 'You (Emerald)', light: '#6ee7b7', dark: '#047857', startZone: 1, targetZone: 2, goal: [4, -8, 4], human: true, prog: h => -h.r },
      { name: local ? 'Ruby (P2)' : 'Ruby AI',          light: '#fda4af', dark: '#be123c', startZone: 2, targetZone: 1, goal: [-4, 8, -4], human: local, prog: h => h.r }
     ];

  // Populate 10 glass marbles per player in their starting star point
  for (const h of holes) {
   SEATS.forEach((s, idx) => {
    if (h.zone === s.startZone) h.piece = idx;
   });
  }

  let turn = 0;
  let selected = -1;
  let reachMap = new Map(); // destId -> { path: [holeId,...], hops }
  let hoverId = -1;
  let cursorId = holes.find(h => h.piece === 0).id;
  let hopAnim = null; // { seat, path: [holeId,...], seg, t, dstId }
  let aiTimer = 0;
  let turnCount = 0;
  let ended = false;
  let hintPair = null; // { from, to }
  let score = 0;
  let med3Hop = false, medHalf = false;
  let statusMsg = 'Click an Emerald marble to explore steps & multi-hop jumps!';

  const isHuman = () => SEATS[turn].human;

  // BFS Explorer finding BOTH adjacent single steps AND deep multi-hop jump chains!
  function exploreMoves(startId) {
   const res = new Map();
   const sh = holes[startId];
   // 1. Adjacent empty single steps
   for (const [dq, dr] of DIRS) {
    const nid = keyMap.get(keyOf(sh.q + dq, sh.r + dr));
    if (nid !== undefined && holes[nid].piece === -1) {
     res.set(nid, { path: [startId, nid], hops: 0 });
    }
   }
   // 2. Multi-hop chain jumps over ANY marble (BFS for shortest hop sequence)
   const q = [{ id: startId, path: [startId], hops: 0 }];
   const visited = new Set([startId]);
   while (q.length) {
    const cur = q.shift();
    const ch = holes[cur.id];
    for (const [dq, dr] of DIRS) {
     const midId = keyMap.get(keyOf(ch.q + dq, ch.r + dr));
     const landId = keyMap.get(keyOf(ch.q + dq * 2, ch.r + dr * 2));
     if (midId !== undefined && landId !== undefined && holes[midId].piece !== -1 && holes[landId].piece === -1 && !visited.has(landId)) {
      visited.add(landId);
      const np = cur.path.concat(landId);
      const info = { path: np, hops: cur.hops + 1 };
      res.set(landId, info);
      q.push({ id: landId, path: np, hops: cur.hops + 1 });
     }
    }
   }
   return res;
  }

  function marblesInGoal(seatIdx) {
   const tz = SEATS[seatIdx].targetZone;
   return holes.filter(h => h.zone === tz && h.piece === seatIdx).length;
  }

  function selectMarble(id) {
   if (ended || hopAnim || !isHuman()) return;
   if (holes[id].piece === turn) {
    selected = id;
    reachMap = exploreMoves(id);
    hintPair = null;
    g.fx('click');
    const maxHop = Math.max(0, ...[...reachMap.values()].map(m => m.hops));
    statusMsg = maxHop >= 2 ? `Selected marble — ${reachMap.size} moves (up to ${maxHop}-hop chain!)` : `Selected marble — click any glowing green/gold hole`;
   } else if (selected >= 0 && reachMap.has(id)) {
    launchMove(selected, id, reachMap.get(id));
   } else {
    selected = -1;
    reachMap.clear();
   }
  }

  function launchMove(fromId, toId, moveInfo) {
   const seat = holes[fromId].piece;
   holes[fromId].piece = -1;
   selected = -1;
   reachMap.clear();
   hintPair = null;
   hopAnim = { seat, path: moveInfo.path, seg: 0, t: 0, dstId: toId, hops: moveInfo.hops };
   g.fx('tap');
  }

  function completeMove(seat, dstId, hops) {
   holes[dstId].piece = seat;
   const dstH = holes[dstId];
   if (hops >= 2) {
    g.fx('score');
    g.burst(dstH.x, dstH.y, SEATS[seat].light, 14);
    g.popup(dstH.x, dstH.y - 20, `${hops}-HOP CHAIN!`, '#fde047');
   }
   if (seat === 0 && !local) {
    if (hops >= 3 && !med3Hop) { med3Hop = true; g.medal(0); }
    const inGoal = marblesInGoal(0);
    if (inGoal >= 5 && !medHalf) { medHalf = true; g.medal(1); }
    const progSum = holes.filter(h => h.piece === 0).reduce((s, h) => s + (h.r * -1 + 8), 0);
    score = Math.max(score, progSum * 5 + inGoal * 45 + (hops >= 2 ? hops * 25 : 0));
    g.score(score);
   }

   // Victory check: all 10 marbles inside target star triangle
   if (marblesInGoal(seat) === 10) {
    ended = true;
    g.burst(dstH.x, dstH.y, '#fde047', 32);
    if (seat === 0 && !local) {
     score += 700;
     g.score(score);
     g.medal(2);
     g.fx('clear');
    }
    const title = local ? `${SEATS[seat].name} Wins!` : (seat === 0 ? 'STAR HALMA CHAMPION!' : `${SEATS[seat].name} Won the Race!`);
    g.over(title, `Moved all 10 glass marbles into the opposite star point in ${Math.ceil(turnCount / SEATS.length)} turns!`);
    return;
   }

   turnCount++;
   turn = (turn + 1) % SEATS.length;
   if (!isHuman()) {
    statusMsg = `${SEATS[turn].name} scanning hop chains...`;
    aiTimer = 0.34;
   } else {
    statusMsg = `${SEATS[turn].name}'s turn — click a marble to move or chain-jump!`;
   }
  }

  function chooseBestMove(seatIdx) {
   const s = SEATS[seatIdx];
   const [gq, gr, gs] = s.goal;
   const myHoles = holes.filter(h => h.piece === seatIdx);
   const minProg = Math.min(...myHoles.map(h => s.prog(h)));
   let best = null, bestSc = -1e9;

   for (const h of myHoles) {
    const mvs = exploreMoves(h.id);
    const p0 = s.prog(h);
    const dGoal0 = (Math.abs(h.q - gq) + Math.abs(h.r - gr) + Math.abs(h.s - gs)) / 2;
    for (const [dstId, info] of mvs.entries()) {
     const d = holes[dstId];
     const p1 = s.prog(d);
     const dGoal1 = (Math.abs(d.q - gq) + Math.abs(d.r - gr) + Math.abs(d.s - gs)) / 2;
     let sc = (p1 - p0) * 18 + (dGoal0 - dGoal1) * 14;
     // Extra priority to advance straggling marbles at the back!
     if (p0 <= minProg + 2 && p1 > p0) sc += 16;
     // Reward entering target triangle & filling deepest tip
     if (d.zone === s.targetZone && h.zone !== s.targetZone) sc += 28;
     if (h.zone === s.targetZone && d.zone !== s.targetZone) sc -= 45;
     if (d.zone === s.targetZone) sc += (8 - dGoal1) * 3;
     // Slight center highway preference in mid-board
     const lat = Math.abs(d.x - CX) / 140;
     if (d.zone === 0) sc -= lat * 4;
     sc += (gameRoll() - 0.5) * 1.5;
     if (sc > bestSc) { bestSc = sc; best = { from: h.id, to: dstId, info }; }
    }
   }
   return best;
  }

  function holeAt(mx, my) {
   let best = -1, bestD = 15;
   for (const h of holes) {
    const d = Math.hypot(mx - h.x, my - h.y);
    if (d < bestD) { bestD = d; best = h.id; }
   }
   return best;
  }

  function starVert(q, r, scale = 1.13) {
   return [CX + SP * (q + r * 0.5) * scale, CY + SP * (r * SQRT3 * 0.5) * scale];
  }

  return {
   update(dt) {
    if (ended) return;
    if (hopAnim) {
     hopAnim.t += dt * 5.8;
     if (hopAnim.t >= 1) {
      hopAnim.t = 0;
      hopAnim.seg++;
      g.fx('tap');
      g.note?.(64 + hopAnim.seg * 3, 0.06, 'sine', 0.13);
      if (hopAnim.seg >= hopAnim.path.length - 1) {
       const { seat, dstId, hops } = hopAnim;
       hopAnim = null;
       completeMove(seat, dstId, hops);
      }
     }
     return;
    }
    if (!isHuman()) {
     aiTimer -= dt;
     if (aiTimer <= 0) {
      const mv = chooseBestMove(turn);
      if (mv) launchMove(mv.from, mv.to, mv.info);
      else turn = (turn + 1) % SEATS.length;
     }
    }
   },
   draw() {
    woodBg(c, '#2d1c13', '#19100a', '#0d0705');

    // Carved Hexagonal / 6-Pointed Star Wooden Board
    c.save();
    // Outer round walnut medallion base
    c.beginPath(); c.arc(CX + 3, CY + 6, 250, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.44)'; c.fill();
    const wg = c.createRadialGradient(CX - 50, CY - 50, 30, CX, CY, 252);
    wg.addColorStop(0, '#784624');
    wg.addColorStop(0.65, '#4e2b14');
    wg.addColorStop(1, '#2b160a');
    c.beginPath(); c.arc(CX, CY, 248, 0, TAU); c.fillStyle = wg; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#d8a653'; c.stroke();

    // Two overlapping equilateral star triangles inlaid in lighter maple wood
    const drawTri = (pts, fill, stroke) => {
     c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.lineTo(pts[2][0], pts[2][1]); c.closePath();
     c.fillStyle = fill; c.fill();
     if (stroke) { c.lineWidth = 2; c.strokeStyle = stroke; c.stroke(); }
    };
    const tDown = [starVert(-4, 8), starVert(-4, -4), starVert(8, -4)];
    const tUp   = [starVert(4, -8), starVert(-8, 4), starVert(4, 4)];
    drawTri(tDown, '#c9995a', '#f2cf84');
    drawTri(tUp, '#c9995a', '#f2cf84');
    // Re-fill inner center hexagon slightly warmer
    c.beginPath();
    for (const [q, r] of [[0,-4],[4,-4],[4,0],[0,4],[-4,4],[-4,0]]) {
     const [px, py] = starVert(q, r, 1.07);
     if (q === 0 && r === -4) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = '#d7ad71'; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(92,50,18,0.45)'; c.stroke();
    c.restore();

    // Subtle hex lattice lines connecting adjacent holes
    c.strokeStyle = 'rgba(78,42,16,0.22)'; c.lineWidth = 1;
    for (const h of holes) {
     for (const [dq, dr] of [[1,0],[0,1],[1,-1]]) {
      const nid = keyMap.get(keyOf(h.q + dq, h.r + dr));
      if (nid !== undefined) {
       c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(holes[nid].x, holes[nid].y); c.stroke();
      }
     }
    }

    // Zone tints for active start/target triangles
    const zoneTint = {
     1: '#04785740',
     2: clash3 ? '#04785725' : '#be123c40',
     3: clash3 ? '#0369a140' : null,
     4: clash3 ? '#0369a125' : null,
     5: clash3 ? '#b4530940' : null,
     6: clash3 ? '#b4530925' : null
    };

    // Draw 121 Recessed Marble Holes & Reachable Highlights
    for (const h of holes) {
     const isReach = reachMap.has(h.id);
     const moveInfo = isReach ? reachMap.get(h.id) : null;
     const isSel = selected === h.id;
     const isHint = hintPair && (hintPair.from === h.id || hintPair.to === h.id);

     // Hole dimple
     c.beginPath(); c.arc(h.x, h.y, 10.5, 0, TAU);
     c.fillStyle = zoneTint[h.zone] || 'rgba(54,28,11,0.42)'; c.fill();
     c.beginPath(); c.arc(h.x, h.y, 7.5, 0, TAU);
     c.fillStyle = '#3c1e0c'; c.fill();

     if (isReach) {
      const multi = moveInfo.hops >= 2;
      c.beginPath(); c.arc(h.x, h.y, 11.5, 0, TAU);
      c.fillStyle = multi ? 'rgba(253,224,71,0.34)' : 'rgba(74,222,128,0.32)'; c.fill();
      c.lineWidth = 2.2; c.strokeStyle = multi ? '#fde047' : '#4ade80'; c.stroke();
     }
     if (isHint) {
      c.beginPath(); c.arc(h.x, h.y, 13, 0, TAU);
      c.lineWidth = 2.4; c.strokeStyle = '#38bdf8'; c.stroke();
     }
     if (isHuman() && cursorId === h.id) {
      c.beginPath(); c.arc(h.x, h.y, 13.5, 0, TAU);
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke();
     }

     // Glass Marble
     if (h.piece >= 0) {
      const s = SEATS[h.piece];
      glossDisc(c, h.x, h.y, isSel ? 12.2 : 10.6, s.light, s.dark, isSel ? '#fde047' : 'rgba(255,255,255,0.55)');
     }
    }

    // Glowing Multi-Hop Arc Preview when hovering a reachable destination!
    const previewDest = (hoverId >= 0 && reachMap.has(hoverId)) ? hoverId : (reachMap.has(cursorId) ? cursorId : -1);
    if (previewDest >= 0) {
     const info = reachMap.get(previewDest);
     c.save();
     c.strokeStyle = info.hops >= 2 ? '#fde047' : '#86efac';
     c.lineWidth = 3;
     c.setLineDash([6, 4]);
     for (let i = 0; i < info.path.length - 1; i++) {
      const a = holes[info.path[i]], b = holes[info.path[i + 1]];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - (info.hops > 0 ? 18 : 6);
      c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(mx, my, b.x, b.y); c.stroke();
      if (i > 0) {
       c.beginPath(); c.arc(a.x, a.y, 4.5, 0, TAU); c.fillStyle = '#fde047'; c.fill();
      }
     }
     c.restore();
     if (info.hops >= 2) {
      const dh = holes[previewDest];
      rr(c, dh.x - 32, dh.y - 30, 64, 20, 6, 'rgba(15,10,7,0.92)', '#fde047', 1.5);
      txt(c, `${info.hops}-HOP!`, dh.x, dh.y - 20, 11, '#fde047', 'center', 900);
     }
    }

    // Animated Hopping Marble along its chain arc!
    if (hopAnim) {
     const a = holes[hopAnim.path[hopAnim.seg]], b = holes[hopAnim.path[hopAnim.seg + 1]];
     const u = clamp(hopAnim.t, 0, 1);
     const x = a.x + (b.x - a.x) * u;
     const y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * (hopAnim.hops > 0 ? 24 : 10);
     const s = SEATS[hopAnim.seat];
     glossDisc(c, x, y, 12.2, s.light, s.dark, '#fde047');
    }

    // Right Sidebar Dashboard (x=618..940)
    const sx = 618, sw = 322;
    rr(c, sx, 24, sw, 492, 14, 'rgba(18,12,8,0.9)', 'rgba(216,166,83,0.34)', 1.5);
    txt(c, 'STAR HALMA', sx + sw / 2, 52, 20, '#e6b85c', 'center', 900);
    txt(c, clash3 ? '3-CORNER MARBLE CLASH' : local ? '2-PLAYER STAR DUEL' : 'CHINESE CHECKERS DUEL', sx + sw / 2, 74, 11, '#bfa98d', 'center', 700);

    SEATS.forEach((s, i) => {
     const inGoal = marblesInGoal(i);
     const sy = 96 + i * 78;
     hudCard(c, sx + 16, sy, sw - 32, 68, s.name.toUpperCase(), `${inGoal} / 10 Home`, turn === i ? 'ACTIVE TURN' : '', s.light, turn === i);
     glossDisc(c, sx + sw - 40, sy + 20, 10, s.light, s.dark, '#fff');
    });

    const boxY = 96 + SEATS.length * 78 + 12;
    rr(c, sx + 16, boxY, sw - 32, 64, 10, 'rgba(32,21,14,0.9)', 'rgba(255,255,255,0.1)', 1);
    txt(c, `TURN ${Math.floor(turnCount / SEATS.length) + 1}`, sx + sw / 2, boxY + 18, 11, '#e6b85c', 'center', 800);
    txt(c, statusMsg.slice(0, 44), sx + sw / 2, boxY + 42, 10.5, '#f1e5d1', 'center', 600);

    tableBtn(c, sx + 16, 424, sw - 32, 42, 'BEST CHAIN HINT (H)', false, !isHuman() || !!hopAnim || ended, '#38bdf8');
    txt(c, 'Green = Step · Gold = Multi-Hop Chain Jump!', sx + sw / 2, 488, 11, '#cbb698', 'center', 700);
   },
   key(code) {
    if (ended || hopAnim || !isHuman()) return;
    if (code === 'KeyH') {
     const mv = chooseBestMove(turn);
     if (mv) {
      hintPair = { from: mv.from, to: mv.to };
      selected = mv.from;
      reachMap = exploreMoves(mv.from);
      cursorId = mv.to;
      g.fx('click');
     }
     return;
    }
    if (code === 'Escape' || code === 'Backspace') { selected = -1; reachMap.clear(); g.fx('click'); return; }
    if (code === 'Enter' || code === 'Space') { selectMarble(cursorId); return; }
    const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (dirs[code]) {
     const [dx, dy] = dirs[code], cur = holes[cursorId];
     const candidates = selected >= 0 ? [...reachMap.keys()].map(id => holes[id]) : holes.filter(h => h.piece === turn);
     let best = cursorId, bestCost = 1e9;
     for (const h of candidates) {
      if (h.id === cur.id) continue;
      const vx = h.x - cur.x, vy = h.y - cur.y;
      const proj = vx * dx + vy * dy;
      if (proj > 4) {
       const cost = proj + Math.abs(vx * dy - vy * dx) * 1.9;
       if (cost < bestCost) { bestCost = cost; best = h.id; }
      }
     }
     if (best === cursorId && candidates.length) {
      const idx = candidates.findIndex(h => h.id === cursorId);
      best = candidates[(idx + (dx + dy > 0 ? 1 : candidates.length - 1)) % candidates.length].id;
     }
     cursorId = best;
     g.fx('click');
    }
   },
   pointer(type, x, y) {
    if (type === 'move') { hoverId = holeAt(x, y); return; }
    if (type !== 'down' || ended || hopAnim) return;
    const sx = 618, sw = 322;
    if (hitRect(x, y, sx + 16, 424, sw - 32, 42) && isHuman()) {
     const mv = chooseBestMove(turn);
     if (mv) {
      hintPair = { from: mv.from, to: mv.to };
      selected = mv.from;
      reachMap = exploreMoves(mv.from);
      g.fx('click');
     }
     return;
    }
    if (!isHuman()) return;
    const hid = holeAt(x, y);
    if (hid >= 0) { cursorId = hid; selectMarble(hid); }
   }
  };
 }

 registerGame({
  id: 'chinese',
  title: 'Star Halma',
  cat: 'Strategy',
  counterpart: 'Chinese Checkers',
  create: createStarHalma,
  description: 'Vault gleaming glass marbles across an authentic 121-hole 6-pointed star wooden board! Chain multi-hop jumps over any marble to fill the opposite star point first.',
  guide: 'Click marble then glowing hole,Arrows|Cycle marbles / targets,Enter / Space|Move,H|Best Chain Hint',
  modes: ['vs AI Duel', '3-Corner Clash'],
  modeDetails: [
   'Classic South-vs-North duel across the 6-pointed star against a chain-hopping Ruby AI.',
   '3-Corner Clash across the full star against Sapphire (NW) and Amber (NE) AI opponents — traffic creates mega 5-hop ladders!'
  ],
  couch: [
   'Two-player Star Halma race on one wooden board. Emerald races North while Ruby races South — first to place all 10 marbles home wins.',
   'Click marble & glowing hole,Arrows|Select,Enter|Move'
  ],
  mastery: [
   'Click a marble and hover gold rings to preview glowing multi-hop arc paths — build marble ladders down the center!',
   'Execute a 3-hop or longer chain jump in one turn',
   'Land 5 of your 10 marbles inside the opposite star triangle',
   'Win a Star Halma race against the AI'
  ],
  playTips: 'Advance marbles together as a staggered bridge rather than stranding a single marble at the back. Always check if moving a mid-board marble one step creates a 4-hop highway for your trailing marbles next turn!',
  aliases: 'chinese checkers star halma marbles hop jump six pointed star wooden board tabletop',
  soundBank: 6,
  controller: ['Space', 'Enter', 'KeyH'],
  boardGame: true,
  cover(h) {
   coverWood(h, '#4a2a16', '#25140a', '#110804');
   h.dot(300, 160, 146, '#5c341b');
   h.path([300, 294, 184, 92, 416, 92], '#cfa05f');
   h.path([300, 26, 184, 228, 416, 228], '#cfa05f');
   // South Emerald marbles
   for (const [x, y] of [[300, 266], [288, 246], [312, 246], [276, 226], [300, 226], [324, 226]]) {
    h.dot(x, y, 8.5, '#059669'); h.dot(x - 2.5, y - 2.5, 2.8, '#a7f3d0');
   }
   // North Ruby marbles
   for (const [x, y] of [[300, 54], [288, 74], [312, 74], [276, 94], [300, 94], [324, 94]]) {
    h.dot(x, y, 8.5, '#e11d48'); h.dot(x - 2.5, y - 2.5, 2.8, '#fecdd3');
   }
   // Center jump chain showcase
   h.dot(288, 178, 8.5, '#0284c7');
   h.dot(312, 142, 8.5, '#d97706');
   h.c.save();
   h.c.strokeStyle = '#fde047'; h.c.lineWidth = 3; h.c.setLineDash([6, 4]);
   h.c.beginPath();
   h.c.moveTo(276, 198);
   h.c.quadraticCurveTo(282, 152, 300, 160);
   h.c.quadraticCurveTo(318, 114, 324, 122);
   h.c.stroke();
   h.c.restore();
   h.dot(324, 122 + h.float * 4, 10, '#6ee7b7');
   h.sparkle(324, 122, 11, '#fde047');
  }
 });

})();
