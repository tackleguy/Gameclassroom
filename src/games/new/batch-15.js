// New Games Batch 15 — Logic & Brain Puzzles (10 Iconic Studio-Grade Games)
(() => {
  'use strict';

  const PI = Math.PI;
  const TAU = PI * 2;
  const hitRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const tone = (g, midi, dur = 0.08, wave = 'triangle', vol = 0.14) => g.note?.(midi, dur, wave, vol);
  const chime = (g, midis, dur = 0.26, wave = 'triangle', vol = 0.22) => g.chord?.(midis, dur, wave, vol);
  function fanfare(g, x, y, col = '#4ade80') {
    chime(g, [60, 64, 67, 72, 76], 0.42, 'triangle', 0.26);
    tone(g, 84, 0.24, 'sine', 0.14);
    g.flash?.(col, 0.2);
    g.ring?.(x, y, col, 96);
    g.ring?.(x, y, '#fef08a', 142);
  }

  function shuffleRoll(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(gameRoll() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shadeHex(hex, factor) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp(Math.round(((n >> 16) & 255) * factor), 0, 255);
    const g = clamp(Math.round(((n >> 8) & 255) * factor), 0, 255);
    const b = clamp(Math.round((n & 255) * factor), 0, 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function bgStudio(c, inner, outer, dotCol = 'rgba(255,255,255,0.055)') {
    const grad = c.createRadialGradient(480, 220, 20, 480, 270, 620);
    grad.addColorStop(0, inner);
    grad.addColorStop(1, outer);
    c.fillStyle = grad;
    c.fillRect(0, 0, 960, 540);
    c.fillStyle = dotCol;
    for (let y = 18; y < 540; y += 26) {
      for (let x = 18; x < 960; x += 26) c.fillRect(x, y, 1.5, 1.5);
    }
  }

  function studioBtn(c, r, label, opts = {}) {
    const { active = false, disabled = false, accent = '#38bdf8', size = 15, sub = '' } = opts;
    const fill = disabled ? 'rgba(15,23,42,0.55)' : active ? accent : 'rgba(22,32,52,0.92)';
    const stroke = disabled ? 'rgba(148,163,184,0.14)' : active ? '#ffffff' : 'rgba(255,255,255,0.22)';
    rr(c, r.x, r.y, r.w, r.h, 10, fill, stroke, active ? 2 : 1.2);
    if (!disabled) {
      rr(c, r.x + 2, r.y + 1.5, r.w - 4, Math.min(10, r.h * 0.35), 7, active ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.07)');
    }
    const fg = disabled ? '#64748b' : active ? '#071324' : '#f1f5f9';
    if (sub) {
      txt(c, label, r.x + r.w / 2, r.y + r.h * 0.42, size, fg, 'center', 800);
      txt(c, sub, r.x + r.w / 2, r.y + r.h * 0.76, Math.max(10, size - 4), disabled ? '#475569' : active ? '#0f172a' : '#94a3b8', 'center', 600);
    } else {
      txt(c, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, size, fg, 'center', 800);
    }
  }

  function drawStar5(c, x, y, rad, fill, stroke = null, lw = 1.6, rot = -PI / 2) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * PI) / 5;
      const rr2 = i % 2 ? rad * 0.46 : rad;
      const px = x + Math.cos(a) * rr2;
      const py = y + Math.sin(a) * rr2;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  // Verified puzzle datasets (Rush Hour BFS, Flow Free 100% fill, Tangram 0% overlap, Laser raycast, Cut the Rope Verlet)
  const DS = {
    RUSH_HOUR: [[4,[[2,1,2,0],[3,1,3,1],[1,5,2,1],[4,4,2,1],[0,4,2,1],[2,0,2,1],[0,2,2,0],[2,3,2,1],[4,2,2,0]]],[5,[[2,0,2,0],[2,3,2,1],[4,3,2,0],[4,0,2,1],[1,0,2,0],[2,4,2,1],[1,5,3,1],[1,2,2,1],[5,1,3,0],[3,1,2,0]]],[6,[[2,1,2,0],[3,2,2,0],[0,4,2,0],[2,4,2,1],[4,0,2,1],[4,4,2,1],[1,4,2,0],[4,5,2,1],[0,1,2,0],[2,5,2,1],[4,2,2,0]]],[7,[[2,2,2,0],[0,1,2,0],[2,4,2,1],[3,2,2,1],[4,4,2,0],[4,1,2,1],[1,1,3,0],[1,5,2,1],[0,3,2,0],[0,0,3,1],[5,3,2,0],[3,0,2,1]]],[8,[[2,1,2,0],[3,1,3,1],[3,0,2,1],[0,0,2,1],[2,4,2,1],[0,2,2,1],[5,3,2,0],[0,3,2,1],[4,2,2,0],[4,4,2,0],[0,4,2,1],[2,5,2,1]]],[9,[[2,0,2,0],[0,3,2,0],[5,0,2,0],[1,0,2,0],[4,2,3,0],[1,2,3,1],[0,5,3,1],[2,3,2,1]]],[10,[[2,1,2,0],[3,1,3,1],[5,2,2,0],[0,3,2,0],[1,0,2,1],[2,4,2,1],[3,2,2,1],[1,5,3,1],[0,1,2,1],[2,3,2,1],[4,3,2,0],[1,3,2,0],[3,0,3,1]]],[11,[[2,0,2,0],[1,2,2,1],[1,4,3,1],[4,0,2,1],[3,2,2,0],[0,2,2,0],[5,4,2,0],[4,4,2,0],[4,3,2,1],[4,1,2,0],[0,0,2,0]]],[12,[[2,0,2,0],[2,3,3,1],[4,0,2,1],[0,1,3,0],[0,5,3,1],[5,3,3,0],[1,2,2,0],[4,2,2,1],[4,1,2,1],[2,2,2,1],[1,0,2,0],[1,4,2,1]]],[12,[[2,0,2,0],[4,1,3,0],[0,2,3,0],[3,0,3,1],[2,3,2,1],[4,4,2,1],[1,0,2,0],[1,5,2,1],[5,1,2,0],[4,5,2,1],[2,2,2,1]]],[13,[[2,0,2,0],[1,2,2,1],[3,4,2,0],[0,5,3,1],[1,4,2,1],[2,3,2,1],[0,1,2,0],[4,4,2,1],[4,1,3,0],[0,0,2,1],[3,1,2,0]]],[13,[[2,0,2,0],[5,2,3,0],[0,2,3,0],[4,4,2,0],[0,5,2,1],[3,0,2,1],[3,3,2,1],[3,1,2,0],[3,4,2,0],[0,0,2,0],[1,2,2,1],[1,4,2,1]]],[13,[[2,2,2,0],[4,3,2,0],[1,2,2,0],[4,1,2,1],[0,2,3,0],[1,4,3,1],[4,5,2,1],[0,1,2,1],[3,2,2,1],[3,0,2,0],[1,0,2,1],[2,5,2,1]]],[14,[[2,0,2,0],[4,2,3,0],[5,2,3,0],[3,4,2,0],[0,2,3,1],[1,4,2,1],[3,2,2,0],[0,3,2,0],[0,0,2,1],[1,3,2,1],[0,5,3,1]]],[14,[[2,2,2,0],[0,5,2,1],[4,3,2,1],[4,4,2,0],[0,3,2,1],[5,0,3,0],[2,0,3,1],[3,1,2,1],[0,0,2,0],[1,4,3,1]]],[14,[[2,0,2,0],[5,2,3,0],[0,0,2,1],[4,3,2,0],[1,3,3,1],[0,5,2,1],[0,1,3,0],[3,2,2,1],[4,0,2,1],[3,5,3,1],[2,4,2,1],[3,0,2,0]]],[15,[[2,0,2,0],[3,4,2,1],[1,4,2,0],[4,1,2,0],[4,0,2,1],[5,2,3,0],[2,3,2,1],[2,2,2,1],[0,1,2,1],[3,0,2,0],[0,2,2,0],[1,2,2,0],[3,5,2,1]]],[15,[[2,0,2,0],[4,0,2,1],[1,4,3,1],[0,0,2,0],[2,3,2,1],[1,2,2,1],[0,2,3,0],[0,5,2,1],[5,3,2,0],[2,5,2,1],[4,2,3,0]]],[15,[[2,0,2,0],[0,0,2,1],[4,2,3,0],[3,5,2,1],[0,3,2,0],[2,3,2,1],[1,3,2,0],[2,2,2,1],[5,0,3,0],[2,4,2,1],[0,1,2,0],[0,5,2,1]]],[16,[[2,0,2,0],[1,2,2,0],[3,4,2,1],[2,5,3,1],[4,0,3,0],[2,2,2,1],[1,4,2,0],[0,0,2,1],[5,1,3,0],[0,1,2,0]]],[17,[[2,1,2,0],[3,2,3,0],[1,5,2,1],[4,0,2,0],[4,2,3,0],[1,3,2,1],[0,2,2,1],[3,5,2,1],[5,1,2,0],[1,4,2,1],[0,3,2,0],[2,0,2,1],[5,3,2,0]]],[21,[[2,0,2,0],[0,2,2,0],[3,5,3,1],[1,3,3,1],[4,1,3,0],[3,4,3,1],[1,4,2,0],[0,0,2,1],[0,4,2,0],[2,2,2,1]]],[21,[[2,2,2,0],[0,5,2,1],[2,4,2,1],[3,2,2,1],[3,5,2,1],[4,0,2,1],[1,1,3,0],[4,1,2,1],[4,3,2,0],[0,4,2,1],[5,2,2,0]]],[23,[[2,1,2,0],[2,5,2,1],[0,2,2,1],[0,0,2,1],[0,4,2,0],[3,3,2,1],[0,3,2,1],[4,0,3,0],[5,2,2,0],[4,5,2,1],[3,4,3,1],[5,0,2,0]]]],
    FLOW_BOARDS: [[5,[[20,15,10,5],[0,1,2,3,4,9,14],[21,22,23,24,19],[16,17,18,13,8,7],[6,11,12]]],[5,[[0,5,10,15,20],[21,16,11,6,1,2],[3,4,9,14],[24,19,18,13,8,7],[23,22,17,12]]],[5,[[0,5,10],[1,6,11,12],[4,3,2,7],[9,8,13,18,17,16,15],[20,21,22,23,24,19,14]]],[5,[[20,15,10],[0,5,6,11,16],[1,2,7,12,17,22,21],[24,23,18,13,8],[19,14,9,4,3]]],[5,[[4,9,14,19,24,23],[18,13,8,3,2,1,0],[7,6,5,10,15,20],[12,11,16],[21,22,17]]],[5,[[4,9,14,19,24,23,22],[21,20,15,10,5],[0,1,2,3,8,13,18],[16,17,12],[7,6,11]]],[6,[[5,4,3,2,1,0,6],[7,8,9,10,11,17,23],[29,35,34,33,32,31,30],[16,15,14,13,12,18,24,25],[19,20,26,27],[21,22,28]]],[6,[[5,4,3,2,1,0,6],[35,29,23,17,11,10],[16,22,28,34,33,32,31,30],[9,15,21,27,26,25,24,18],[12,13,19,20],[14,8,7]]],[6,[[35,29,23,17,11,5,4],[3,2,1,0,6],[12,18,24,30,31,32,33,34],[28,27,26,25,19,13,7,8],[20,14,15,9,10],[16,22,21]]],[6,[[35,34,33,32,31,30],[24,18,12,6,0,1,2,3,4],[5,11,17,23,29,28,27],[10,16,22,21,20],[26,25,19,13,7,8],[14,15,9]]],[6,[[5,11,17,23,29],[35,34,33,32,31,30],[0,6,12,18,24,25,26],[4,10,16,22,28,27],[21,20,19,13,7,1,2,3,9],[8,14,15]]],[6,[[30,24,18,12,6,0,1,2],[5,4,3,9,8,7,13,19,25],[31,32,26,20,14,15,16],[10,11,17,23,29,35,34,33,27],[28,22,21]]],[7,[[42,43,44,45,46,47],[48,41,40,39,38,37,36,35],[6,13,20,27,34,33,32],[28,21,14,7,0,1,2,3],[4,5,12,19,26,25,24,31,30,29],[11,18,17,16,23,22],[15,8,9,10]]],[7,[[48,47,46,45,44,43,42,35,28,21],[14,7,0,1,2,3,4,5,6],[41,40,39,38,37,36,29,22,15],[8,9,10,11,12,13,20,27,34,33,32],[30,31,24,25,26,19],[18,17,16,23]]],[7,[[48,47,46,45,44,43,42,35,28,21,14],[7,0,1,2,3,4,5],[6,13,12,11],[36,29,22,15,8],[37,38,39,40,41,34,27,20,19,18,25],[26,33,32,31,30,23,16],[24,17,10,9]]],[7,[[48,41,34,27,20,13,6,5,4,3],[2,1,0,7,14,21,28,35],[42,43,44,45,46,47,40,33,26,19],[12,11,10,9,8,15,22,29,36],[18,25,32,39,38,37,30,23],[31,24,17,16]]],[7,[[6,5,4,3,2,1],[0,7,8,9,10],[14,15,16,17,18,11],[13,12,19,26,25,24,23,22,21,28,35],[20,27,34,33,32,31,30,29,36,43,42],[44,37,38,39,40,41,48],[47,46,45]]],[7,[[42,35,28,21,14,7,0,1,2],[3,4,5,6,13],[20,27,34,41],[48,47,40,33,26,19,12,11,10,9],[8,15,22,29,36,43,44],[37,30,23,16,17,18,25,32,39,46,45],[38,31,24]]],[8,[[0,1,2,3,4,5,6,7,15,23,31],[63,62,61,60,59,58,57,56,48,40,32],[14,13,12,11,10,9,8,16,24,25,33,41,49],[17,18,19,20,21],[22,30,29,28,27,26,34,42,50],[35,43,51,52,53,54,55,47,39,38,37],[36,44,45,46]]],[8,[[56,48,40,32,24,16,8,0,1,2],[3,4,5,6,7,15,23,31,39,47,55],[63,62,61,60,59,58,57,49,41,33,25,17,9],[54,46,38,30,22,14,13,12],[21,20,19,11,10],[18,26,34,42,50,51,52,53,45,37],[29,28,27,35],[43,44,36]]],[8,[[56,57,58,59,60,61,62,63],[55,47,39,31,23,15,7,6,5,4,3,2,1],[0,8,16,24,32,40],[48,49,50,51,52,53],[54,46,45,44,43,42],[41,33,25,17,9,10,11,12,13,14,22,30,38],[18,26,34,35,36,37,29,21,20],[19,27,28]]],[8,[[63,62,61,60],[56,57,58,59,51,52,53,54,55,47,39],[0,8,16,24,32,40,48,49,50,42,43,44],[41,33,34,35,36,37,45,46],[38,30,31,23,15,7],[1,9,17,25,26,27],[22,14,6,5,4,3,2,10,18,19,20,28],[29,21,13,12,11]]],[8,[[56,57,58,59,60,61,62,63,55,47],[54,53,52,51,50,49,48,40,32],[0,1,2,3,4,5,6],[7,15,23,31,39,38,46,45,44,43,42,41,33],[14,13,12,11,10,9,8,16,24,25,26],[34,35,36,37,29,30,22],[17,18,19,27],[21,20,28]]],[8,[[56,57,58,59,60,61,62,63,55,47],[39,31,23,15,7,6,5,4,3,2],[48,40,32,24,16,8,0],[1,9,10,11,12,13,14],[54,53,52,51,50,49,41,33,25],[17,18,26,34,42,43,44,45],[46,38,30,22,21,20,19,27,35,36],[37,29,28]]]],
    TANGRAMS: [['Classic Square',[['LT',0,-1,0,0],['LT',-1,0,6,0],['ST',1.5,-1,2,0],['SQ',1,0,0,0],['MT',1,1,4,0],['ST',0,0.5,4,0],['PG',-0.5,1.5,0,1]]],['Sitting Cat',[['SQ',-2,-2,0,0],['ST',-2.5,-3,6,0],['ST',-1.5,-3,2,0],['LT',-1,1,6,0],['LT',0,2,4,0],['MT',1,2,2,0],['PG',2.5,1.5,2,0]]],['Graceful Swan',[['LT',0,1,4,0],['LT',2,1,0,0],['ST',3,-0.5,4,0],['MT',1,-1,6,0],['SQ',-2,1,0,0],['PG',-2.5,-0.5,2,0],['ST',-3,-1.5,0,0]]],['Rocket Ship',[['SQ',0,-3,0,0],['LT',-1,0,2,0],['LT',1,0,6,0],['PG',-1.5,1.5,2,1],['ST',1.5,1,2,0],['MT',0,3.4142,1,0],['ST',0,3.9142,0,0]]],['Sailboat',[['LT',-1,-1,2,0],['MT',1,0,6,0],['ST',0.5,-2,6,0],['LT',0,2,0,0],['PG',-2.5,1.5,0,0],['SQ',2,2,0,0],['ST',3,1.5,0,0]]],['Sly Fox',[['SQ',-2,-1,0,0],['ST',-1.5,-2,2,0],['ST',-3,-1.5,0,0],['LT',0,0,6,0],['LT',1,1,4,0],['MT',-2,1,4,0],['PG',3.5,0.5,0,1]]],['Cottage House',[['LT',0,-1,4,0],['LT',0,1,0,0],['MT',-1,1,6,0],['ST',1.5,1,2,0],['ST',1,1.5,4,0],['PG',-2.5,-0.5,0,1],['SQ',2,-1,0,0]]],['Sprinter',[['SQ',0,-2,0,0],['LT',0,0,0,0],['ST',2.5,-1,6,0],['ST',-2.5,0,2,0],['LT',0,2,4,0],['PG',-2.5,2.5,0,1],['MT',2,3,2,0]]],['Pine Tree',[['MT',0,-2,1,0],['LT',0,-1,4,0],['LT',0,1,4,0],['ST',-2,1.5,0,0],['ST',2,1.5,0,0],['SQ',0,2.7071,1,0],['PG',0.5,3.9142,0,0]]],['Tropical Fish',[['LT',-1,-1,4,0],['LT',-1,1,0,0],['ST',0.5,-1,2,0],['ST',0.5,1,2,0],['SQ',2,0,0,0],['PG',3.5,-0.5,0,0],['MT',2,1,4,0]]],['Glowing Candle',[['SQ',0,-3,0,0],['LT',0,0,6,0],['MT',0,-1,2,0],['ST',0.5,1,2,0],['ST',0,1.5,4,0],['LT',0,3,4,0],['PG',2.5,3.5,0,0]]],['Soaring Dove',[['SQ',0,0,0,0],['LT',-1,-1,0,0],['LT',1,-1,2,0],['ST',1,0.5,4,0],['ST',2.5,1,6,0],['PG',-1.5,0.5,0,0],['MT',-1,2,2,0]]],['Royal Crown',[['LT',0,1,0,0],['MT',-1,1,6,0],['ST',1.5,1,2,0],['ST',1,1.5,4,0],['LT',0,-1,4,0],['SQ',-2,-1,0,0],['PG',2.5,-0.5,0,0]]],['Butterfly',[['LT',-1,-1,6,0],['LT',1,-1,2,0],['SQ',0,0,0,0],['ST',-1,0.5,4,0],['ST',1,0.5,4,0],['MT',-1,2,0,0],['PG',1.5,1.5,0,0]]],['Stepping Camel',[['LT',0,0,4,0],['MT',-1,2,0,0],['LT',2,2,0,0],['ST',3.5,2,2,0],['SQ',-2,0,0,0],['PG',-2.5,-1.5,2,0],['ST',-3,-2.5,0,0]]],['Crystal Chalice',[['LT',0,-1,0,0],['ST',-2,-1.5,4,0],['ST',2,-1.5,4,0],['SQ',0,1,0,0],['LT',0,3,4,0],['PG',-1.5,2.5,0,1],['MT',2,2,0,0]]]],
    LASERS: [{name:'First Beam',cols:7,rows:5,par:1,emitters:[[2,0,0]],items:[['M',2,4,1,0],['T',0,4],['B',2,6]]},{name:'Corner Bounce',cols:7,rows:5,par:2,emitters:[[0,0,0]],items:[['M',0,5,0,1],['M',4,5,1,0],['T',4,1],['B',2,3],['B',2,4]]},{name:'Zig-Zag Relay',cols:7,rows:5,par:3,emitters:[[4,0,0]],items:[['B',4,4],['M',4,2,1,0],['M',1,2,1,0],['T',1,4],['M',1,6,0,1],['T',4,6],['B',2,5]]},{name:'Twin Prism',cols:7,rows:5,par:2,emitters:[[2,0,0]],items:[['S',2,3,1,0],['T',2,6],['M',0,3,1,0],['T',0,6],['B',4,3]]},{name:'Obsidian Vault',cols:7,rows:5,par:4,emitters:[[0,1,1]],items:[['B',2,2],['B',2,3],['B',2,4],['M',4,1,0,1],['T',4,3],['M',4,6,1,0],['M',0,6,0,1],['M',0,3,1,0],['T',1,3]]},{name:'Mobile Relay',cols:7,rows:5,par:2,emitters:[[1,0,0]],items:[['B',1,5],['V',3,2,1,1,3,1],['M',4,3,0,1],['T',4,6],['B',2,5]]},{name:'Forked Spectrum',cols:7,rows:5,par:3,emitters:[[2,0,0]],items:[['S',2,2,1,0],['T',0,2],['S',2,5,0,1],['T',2,6],['M',4,5,1,0],['T',4,1],['B',3,3]]},{name:'Periscope',cols:7,rows:5,par:4,emitters:[[0,0,0]],items:[['B',1,1],['B',1,2],['B',1,3],['M',0,4,0,1],['M',2,4,1,0],['T',2,2],['V',4,5,1,2,0,0],['M',4,0,0,1],['T',4,3]]},{name:'Crossfire Lens',cols:7,rows:5,par:4,emitters:[[2,0,0]],items:[['M',2,5,1,0],['M',0,5,0,1],['T',0,3],['M',0,2,1,0],['M',4,2,0,1],['T',4,5],['B',3,4]]},{name:'Prism Matrix',cols:7,rows:5,par:4,emitters:[[4,0,0]],items:[['S',4,2,1,0],['T',4,6],['S',1,2,1,0],['T',0,2],['V',3,4,0,1,5,1],['T',3,5],['B',2,4],['B',0,5]]},{name:'Grand Gallery',cols:8,rows:6,par:5,emitters:[[0,0,0]],items:[['B',2,2],['B',2,3],['B',4,4],['M',0,6,0,1],['S',3,6,1,0],['T',5,6],['M',3,1,0,1],['M',1,1,1,0],['T',1,4],['M',1,7,0,1],['T',4,7]]},{name:'Dual Carriages',cols:8,rows:6,par:4,emitters:[[5,0,0]],items:[['B',5,5],['B',2,4],['B',3,2],['V',4,1,1,5,3,0],['S',1,3,1,0],['T',0,3],['V',4,6,0,1,7,1],['T',4,7],['M',5,7,1,0],['T',5,6]]},{name:'Starburst Core',cols:8,rows:6,par:5,emitters:[[2,0,0]],items:[['S',2,2,1,0],['T',0,2],['S',2,4,0,1],['T',5,4],['S',2,6,1,0],['T',2,7],['M',0,6,0,1],['M',0,4,1,0],['T',1,4],['B',4,2],['B',4,6]]},{name:'Mirror Citadel',cols:8,rows:6,par:6,emitters:[[0,1,1]],items:[['B',2,3],['B',3,3],['B',1,5],['M',4,1,0,1],['S',4,4,1,0],['T',4,7],['M',0,4,1,0],['M',0,7,0,1],['V',3,5,1,2,7,0],['T',2,6],['M',2,5,1,0],['T',5,5]]},{name:'Prism Crown',cols:8,rows:6,par:6,emitters:[[3,0,0]],items:[['B',1,3],['B',2,6],['B',3,6],['S',3,2,1,0],['M',0,2,1,0],['T',0,5],['S',0,7,0,1],['T',3,7],['V',5,1,0,3,4,1],['M',5,4,1,0],['T',5,0],['V',2,1,1,5,7,0],['T',5,6]]}],
    ROPES: [{name:'First Snip',candy:[480,170],monster:[480,456],ropes:[[480,72,98]],stars:[[480,235],[480,310],[480,385]]},{name:'Sweet Swing',candy:[310,215],monster:[532,462],ropes:[[270,88,134],[470,88,205]],stars:[[355,255],[418,294],[485,365]]},{name:'Double Tie',candy:[480,170],monster:[482,458],ropes:[[355,82,152],[605,82,152]],stars:[[481,235],[482,310],[482,385]]},{name:'Bubble Express',candy:[380,185],monster:[380,118],ropes:[[380,75,110]],bubbles:[[380,380]],stars:[[380,355],[380,280],[380,205]]},{name:'Bouncy Cushion',candy:[315,160],monster:[580,458],ropes:[[315,72,88]],bumpers:[[315,340,0.62,-0.78,102]],stars:[[315,240],[415,312],[515,362]]},{name:'Triple Cradle',candy:[300,195],monster:[594,458],ropes:[[245,78,130],[435,78,180],[585,78,308]],stars:[[345,235],[420,285],[515,375]]},{name:'Air Bellows',candy:[365,230],monster:[580,455],ropes:[[365,80,150]],puffs:[[235,230,185,0]],stars:[[485,158],[545,195],[568,320]]},{name:'Floating Arc',candy:[320,375],monster:[501,462],ropes:[[455,225,205]],bubbles:[[320,375]],stars:[[375,342],[448,350],[492,392]]},{name:'Pinball Drop',candy:[305,145],monster:[493,458],ropes:[[305,65,80]],bumpers:[[305,295,0.58,-0.81,102],[535,315,-0.62,-0.78,108]],stars:[[305,215],[410,263],[462,355]]},{name:'Spike Dodge',candy:[310,210],monster:[525,462],ropes:[[275,80,136],[465,80,204]],spikes:[[310,405,148,22]],stars:[[355,248],[415,288],[478,365]]},{name:'Sky Delivery',candy:[325,200],monster:[655,242],ropes:[[325,80,120]],bubbles:[[325,395]],puffs:[[210,235,180,-35]],spikes:[[450,335,24,155]],stars:[[325,335],[475,305],[575,272]]},{name:'Candy Symphony',candy:[295,195],monster:[502,462],ropes:[[250,75,128],[440,75,192]],bumpers:[[520,360,0.45,-0.89,102]],spikes:[[300,425,136,22]],stars:[[340,236],[405,282],[465,368]]}]
  };

  // =========================================================================
  // 1. CUBE TWIST 3D (Rubik's Cube) — id: 'rubik'
  // =========================================================================
  function createRubik(g) {
    const c = g.ctx;
    const is2 = g.mode === 1;
    const N = is2 ? 2 : 3;
    const FACE_COLS = {
      U: '#f8fafc', D: '#facc15', R: '#ef4444', L: '#f97316', F: '#22c55e', B: '#3b82f6'
    };
    const FACE_SPEC = {
      U: { axis: [0, 1, 0], layer: 1 },
      D: { axis: [0, -1, 0], layer: -1 },
      R: { axis: [1, 0, 0], layer: 1 },
      L: { axis: [-1, 0, 0], layer: -1 },
      F: { axis: [0, 0, 1], layer: 1 },
      B: { axis: [0, 0, -1], layer: -1 }
    };
    const FACES = ['U', 'D', 'L', 'R', 'F', 'B'];

    let cubies = [];
    let movePath = []; // compressed path from solved -> powers exact Step-Hint!
    let undoStack = [];
    let queue = [];
    let anim = null; // { face, dir, prog, dur, recordUndo, recordPath }
    let yaw = -0.64, pitch = 0.50, vyaw = 0, vpitch = 0;
    let cubeNum = 1, moves = 0, solvedCount = 0, totalScore = 0, timer = 0, scrambleLen = 0;
    let usedHint = false, celebrate = 0, hintFlash = null;
    let dragMode = null; // 'orbit' | 'swipe'
    let dragStart = null, swipeInfo = null, renderedStickers = [];
    let ended = false;

    const CX = 395, CY = 278, SCALE = is2 ? 122 : 94;

    // Right-hand Rodrigues rotation around unit axis a by angle ang
    function rotVec(vx, vy, vz, ax, ay, az, ang) {
      const co = Math.cos(ang), si = Math.sin(ang);
      const dot = vx * ax + vy * ay + vz * az;
      const cx = ay * vz - az * vy;
      const cy = az * vx - ax * vz;
      const cz = ax * vy - ay * vx;
      return [
        vx * co + cx * si + ax * dot * (1 - co),
        vy * co + cy * si + ay * dot * (1 - co),
        vz * co + cz * si + az * dot * (1 - co)
      ];
    }

    function snapCoord(v) {
      return is2 ? (v > 0 ? 0.5 : -0.5) : Math.round(v);
    }
    function snapNorm(v) {
      return Math.abs(v) < 0.5 ? 0 : (v > 0 ? 1 : -1);
    }

    function buildSolved() {
      cubies = [];
      const coords = is2 ? [-0.5, 0.5] : [-1, 0, 1];
      const maxC = is2 ? 0.5 : 1;
      for (const x of coords) {
        for (const y of coords) {
          for (const z of coords) {
            if (!is2 && x === 0 && y === 0 && z === 0) continue;
            const stickers = [];
            if (y === maxC) stickers.push({ nx: 0, ny: 1, nz: 0, col: FACE_COLS.U });
            if (y === -maxC) stickers.push({ nx: 0, ny: -1, nz: 0, col: FACE_COLS.D });
            if (x === maxC) stickers.push({ nx: 1, ny: 0, nz: 0, col: FACE_COLS.R });
            if (x === -maxC) stickers.push({ nx: -1, ny: 0, nz: 0, col: FACE_COLS.L });
            if (z === maxC) stickers.push({ nx: 0, ny: 0, nz: 1, col: FACE_COLS.F });
            if (z === -maxC) stickers.push({ nx: 0, ny: 0, nz: -1, col: FACE_COLS.B });
            cubies.push({ x, y, z, stickers });
          }
        }
      }
    }

    function inFace(cb, face) {
      const th = is2 ? 0.2 : 0.5;
      if (face === 'U') return cb.y > th;
      if (face === 'D') return cb.y < -th;
      if (face === 'R') return cb.x > th;
      if (face === 'L') return cb.x < -th;
      if (face === 'F') return cb.z > th;
      if (face === 'B') return cb.z < -th;
      return false;
    }

    function applyMoveInstant(face, dir) {
      // dir: +1 = clockwise looking at face (-PI/2 around outward normal), -1 = prime (+PI/2)
      const [ax, ay, az] = FACE_SPEC[face].axis;
      const ang = -dir * PI / 2;
      for (const cb of cubies) {
        if (!inFace(cb, face)) continue;
        const [nx, ny, nz] = rotVec(cb.x, cb.y, cb.z, ax, ay, az, ang);
        cb.x = snapCoord(nx); cb.y = snapCoord(ny); cb.z = snapCoord(nz);
        for (const st of cb.stickers) {
          const [sx, sy, sz] = rotVec(st.nx, st.ny, st.nz, ax, ay, az, ang);
          st.nx = snapNorm(sx); st.ny = snapNorm(sy); st.nz = snapNorm(sz);
        }
      }
    }

    function pushMovePath(face, dir) {
      const n = movePath.length;
      if (n > 0 && movePath[n - 1].face === face && movePath[n - 1].dir === -dir) {
        movePath.pop();
        return;
      }
      if (n >= 2 && movePath[n - 1].face === face && movePath[n - 2].face === face &&
          movePath[n - 1].dir === dir && movePath[n - 2].dir === dir) {
        movePath.pop();
        movePath.pop();
        movePath.push({ face, dir: -dir });
        return;
      }
      movePath.push({ face, dir });
    }

    function isSolved() {
      const normals = [[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
      for (const [nx, ny, nz] of normals) {
        let first = null;
        for (const cb of cubies) {
          for (const st of cb.stickers) {
            if (st.nx === nx && st.ny === ny && st.nz === nz) {
              if (!first) first = st.col;
              else if (st.col !== first) return false;
            }
          }
        }
      }
      return true;
    }

    function startScramble(num) {
      cubeNum = num;
      buildSolved();
      movePath = [];
      undoStack = [];
      queue = [];
      anim = null;
      moves = 0;
      timer = 0;
      usedHint = false;
      celebrate = 0;
      hintFlash = null;
      const baseLen = is2 ? [5, 7, 9, 11] : [6, 9, 12, 16];
      scrambleLen = baseLen[Math.min(baseLen.length - 1, num - 1)];
      let lastFace = '';
      for (let i = 0; i < scrambleLen; i++) {
        let f;
        do { f = FACES[Math.floor(gameRoll() * 6)]; } while (f === lastFace);
        lastFace = f;
        const dir = gameRoll() < 0.5 ? 1 : -1;
        applyMoveInstant(f, dir);
        pushMovePath(f, dir);
      }
      if (isSolved()) {
        applyMoveInstant('R', 1); pushMovePath('R', 1);
        applyMoveInstant('U', 1); pushMovePath('U', 1);
      }
    }

    function enqueueMove(face, dir, recordUndo = true) {
      if (celebrate > 0 || ended) return;
      if (queue.length > 4) return;
      queue.push({ face, dir, recordUndo });
    }

    function doHint() {
      if (celebrate > 0 || ended || !movePath.length) return;
      usedHint = true;
      const top = movePath[movePath.length - 1];
      hintFlash = { label: top.face + (top.dir === 1 ? "'" : ''), ttl: 1.4 };
      enqueueMove(top.face, -top.dir, true);
      g.popup(395, 78, 'HINT: ' + hintFlash.label, '#facc15');
    }

    function doUndo() {
      if (celebrate > 0 || ended || !undoStack.length) return;
      const last = undoStack.pop();
      enqueueMove(last.face, -last.dir, false);
      g.fx('tap');
    }

    // 3D Camera projection
    function camTransform(x, y, z) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const dist = 7.4;
      const persp = dist / (dist - z2);
      return [CX + x1 * SCALE * persp, CY - y2 * SCALE * persp, z2, persp];
    }

    function camRotOnly(x, y, z) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      return [x1, y2, z2];
    }

    function faceBasis(nx, ny, nz) {
      // Returns two tangent unit vectors u, v perpendicular to n
      if (Math.abs(ny) > 0.5) return [[1, 0, 0], [0, 0, ny > 0 ? 1 : -1]];
      if (Math.abs(nx) > 0.5) return [[0, 0, nx > 0 ? -1 : 1], [0, 1, 0]];
      return [[nz > 0 ? 1 : -1, 0, 0], [0, 1, 0]];
    }

    function pointInQuad(px, py, q) {
      let pos = 0, neg = 0;
      for (let i = 0; i < 4; i++) {
        const a = q[i], b = q[(i + 1) % 4];
        const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
        if (cr > 0) pos++; else if (cr < 0) neg++;
      }
      return pos === 0 || neg === 0;
    }

    // Build right-side move button layout
    const MOVE_BTNS = [];
    FACES.forEach((f, i) => {
      const bx = 668 + (i % 2) * 134;
      const by = 104 + Math.floor(i / 2) * 54;
      MOVE_BTNS.push({ x: bx, y: by, w: 58, h: 35, face: f, dir: 1, label: f });
      MOVE_BTNS.push({ x: bx + 64, y: by, w: 58, h: 35, face: f, dir: -1, label: f + "'" });
    });
    const BTN_UNDO = { x: 668, y: 268, w: 126, h: 38 };
    const BTN_HINT = { x: 802, y: 268, w: 126, h: 38 };
    const BTN_VIEW = { x: 668, y: 316, w: 126, h: 38 };
    const BTN_SCRAM = { x: 802, y: 316, w: 126, h: 38 };
    const BTN_FINISH = { x: 668, y: 466, w: 260, h: 42 };

    startScramble(1);

    function drawMiniNet() {
      // Unfolded 2D cube net in bottom-left so all 6 faces are readable at a glance
      const sz = is2 ? 17 : 12;
      const gap = 2;
      const cell = sz + gap;
      const facePx = N * cell;
      const ox = 28, oy = 356;
      rr(c, 16, 340, facePx * 4 + 34, facePx * 3 + 28, 12, 'rgba(9,14,26,0.82)', 'rgba(255,255,255,0.14)', 1.2);
      const layout = {
        U: [1, 0, [0, 1, 0]],
        L: [0, 1, [-1, 0, 0]],
        F: [1, 1, [0, 0, 1]],
        R: [2, 1, [1, 0, 0]],
        B: [3, 1, [0, 0, -1]],
        D: [1, 2, [0, -1, 0]]
      };
      const offset = is2 ? 0.5 : 1;
      for (const f of FACES) {
        const [gx, gy, norm] = layout[f];
        const fx = ox + gx * (facePx + 4);
        const fy = oy + gy * (facePx + 4);
        for (const cb of cubies) {
          for (const st of cb.stickers) {
            if (st.nx !== norm[0] || st.ny !== norm[1] || st.nz !== norm[2]) continue;
            let u = 0, v = 0;
            if (f === 'U') { u = cb.x + offset; v = cb.z + offset; }
            else if (f === 'D') { u = cb.x + offset; v = offset - cb.z; }
            else if (f === 'F') { u = cb.x + offset; v = offset - cb.y; }
            else if (f === 'B') { u = offset - cb.x; v = offset - cb.y; }
            else if (f === 'R') { u = offset - cb.z; v = offset - cb.y; }
            else if (f === 'L') { u = cb.z + offset; v = offset - cb.y; }
            const colIdx = Math.round(u);
            const rowIdx = Math.round(v);
            rr(c, fx + colIdx * cell, fy + rowIdx * cell, sz, sz, 2.5, st.col, 'rgba(0,0,0,0.45)', 0.8);
          }
        }
      }
      txt(c, '2D MAP', 16 + (facePx * 4 + 34) / 2, 349, 10, '#94a3b8', 'center', 700);
    }

    return {
      update(dt) {
        if (ended) return;
        if (celebrate > 0) {
          celebrate -= dt;
          yaw += dt * 1.15;
          if (celebrate <= 0) startScramble(cubeNum + 1);
          return;
        }
        timer += dt;
        if (hintFlash && (hintFlash.ttl -= dt) <= 0) hintFlash = null;

        // Keyboard orbit
        const orbSpd = 2.1;
        if (g.down('ArrowLeft')) yaw -= orbSpd * dt;
        if (g.down('ArrowRight')) yaw += orbSpd * dt;
        if (g.down('ArrowUp')) pitch = clamp(pitch + orbSpd * dt, -1.25, 1.25);
        if (g.down('ArrowDown')) pitch = clamp(pitch - orbSpd * dt, -1.25, 1.25);
        if (!dragMode) {
          yaw += vyaw * dt;
          pitch = clamp(pitch + vpitch * dt, -1.25, 1.25);
          vyaw *= Math.pow(0.06, dt);
          vpitch *= Math.pow(0.06, dt);
        }

        if (!anim && queue.length) {
          const nxt = queue.shift();
          anim = { ...nxt, prog: 0, dur: 0.145 };
          g.fx('tap');
          tone(g, 58 + FACES.indexOf(nxt.face) * 3 + (nxt.dir > 0 ? 2 : 0), 0.06, 'triangle', 0.1);
        }
        if (anim) {
          anim.prog += dt / anim.dur;
          if (anim.prog >= 1) {
            applyMoveInstant(anim.face, anim.dir);
            pushMovePath(anim.face, anim.dir);
            if (anim.recordUndo) {
              undoStack.push({ face: anim.face, dir: anim.dir });
              if (undoStack.length > 80) undoStack.shift();
              moves++;
            }
            anim = null;
            // Magnetic speedcube snap harmonic rising as you close in on solved!
            const progNote = 62 + clamp(12 - movePath.length, 0, 12);
            tone(g, progNote, 0.055, 'sine', 0.09);
            if (isSolved()) {
              solvedCount++;
              const parBonus = Math.max(0, (scrambleLen + 8 - moves) * 20);
              const speedBonus = Math.max(0, Math.round((60 - timer) * 6));
              const pts = (is2 ? 320 : 480) + scrambleLen * 35 + parBonus + speedBonus + (usedHint ? 0 : 180);
              totalScore += pts;
              g.score(totalScore);
              g.fx('clear');
              fanfare(g, CX, CY, '#38bdf8');
              g.burst(CX, CY, '#38bdf8', 28);
              g.burst(CX, CY, '#facc15', 22);
              g.popup(CX, CY - 90, `CUBE #${cubeNum} SOLVED! +${pts}`, '#4ade80');
              g.medal(0);
              if (!usedHint) g.medal(1);
              if (solvedCount >= 3 || (scrambleLen >= 12 && timer <= 60)) g.medal(2);
              celebrate = 1.65;
            }
          }
        }
      },

      draw() {
        bgStudio(c, '#162544', '#070b14', 'rgba(56,189,248,0.06)');

        // Subtle platform glow beneath cube
        const glowG = c.createRadialGradient(CX, CY + 135, 10, CX, CY + 135, 165);
        glowG.addColorStop(0, celebrate > 0 ? 'rgba(74,222,128,0.34)' : 'rgba(56,189,248,0.22)');
        glowG.addColorStop(1, 'rgba(56,189,248,0)');
        c.fillStyle = glowG;
        c.beginPath(); c.ellipse(CX, CY + 135, 165, 42, 0, 0, TAU); c.fill();

        // Top-left compact HUD bar
        rr(c, 16, 14, 622, 54, 14, 'rgba(10,16,30,0.86)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, is2 ? '2×2 POCKET' : '3×3 CLASSIC', 34, 33, 13, '#38bdf8', 'left', 800);
        txt(c, `CUBE #${cubeNum} · ${scrambleLen}-MOVE SCRAMBLE`, 34, 52, 12, '#94a3b8', 'left', 600);
        txt(c, `TIME ${fmtTime(timer)}`, 330, 42, 19, '#f8fafc', 'center', 800);
        txt(c, `MOVES ${moves}`, 470, 42, 18, '#facc15', 'center', 800);
        txt(c, `SOLVED ${solvedCount}`, 580, 42, 16, '#4ade80', 'center', 800);

        // Compute 3D quads for all cubie bodies & stickers
        const quads = [];
        const half = is2 ? 0.47 : 0.465;
        const stickHalf = is2 ? 0.40 : 0.39;
        const ease = anim ? (1 - Math.cos(clamp(anim.prog, 0, 1) * PI)) * 0.5 : 0;
        const animAxis = anim ? FACE_SPEC[anim.face].axis : null;
        const animAng = anim ? -anim.dir * (PI / 2) * ease : 0;

        const allFaceNormals = [
          [1,0,0], [-1,0,0], [0,1,0], [0,-1,0], [0,0,1], [0,0,-1]
        ];
        const lightDir = [0.42, 0.72, 0.55];

        for (const cb of cubies) {
          const turning = anim && inFace(cb, anim.face);
          let cx = cb.x, cy = cb.y, cz = cb.z;
          if (turning) [cx, cy, cz] = rotVec(cx, cy, cz, animAxis[0], animAxis[1], animAxis[2], animAng);

          // Draw dark chassis faces + stickers
          for (const fn of allFaceNormals) {
            let [nx, ny, nz] = fn;
            let [ux, uy, uz] = faceBasis(nx, ny, nz)[0];
            let [vx, vy, vz] = faceBasis(nx, ny, nz)[1];
            const st = cb.stickers.find(s => s.nx === fn[0] && s.ny === fn[1] && s.nz === fn[2]);

            if (turning) {
              [nx, ny, nz] = rotVec(nx, ny, nz, animAxis[0], animAxis[1], animAxis[2], animAng);
              [ux, uy, uz] = rotVec(ux, uy, uz, animAxis[0], animAxis[1], animAxis[2], animAng);
              [vx, vy, vz] = rotVec(vx, vy, vz, animAxis[0], animAxis[1], animAxis[2], animAng);
            }
            // Backface cull in camera space
            const [rnx, rny, rnz] = camRotOnly(nx, ny, nz);
            if (rnz < -0.18) continue;

            const shade = clamp(0.68 + 0.38 * (rnx * lightDir[0] + rny * lightDir[1] + rnz * lightDir[2]), 0.55, 1.15);

            // Chassis black quad
            const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([su, sv]) =>
              camTransform(
                cx + nx * half + (ux * su + vx * sv) * half,
                cy + ny * half + (uy * su + vy * sv) * half,
                cz + nz * half + (uz * su + vz * sv) * half
              )
            );
            const avgZ = (corners[0][2] + corners[1][2] + corners[2][2] + corners[3][2]) * 0.25;
            quads.push({ z: avgZ, pts: corners, fill: '#0b101b', stroke: '#1e293b', lw: 1, sticker: null });

            if (st) {
              const sCorners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([su, sv]) =>
                camTransform(
                  cx + nx * (half + 0.015) + (ux * su + vx * sv) * stickHalf,
                  cy + ny * (half + 0.015) + (uy * su + vy * sv) * stickHalf,
                  cz + nz * (half + 0.015) + (uz * su + vz * sv) * stickHalf
                )
              );
              quads.push({
                z: avgZ + 0.025,
                pts: sCorners,
                fill: shadeHex(st.col, shade),
                hi: shadeHex(st.col, Math.min(1.3, shade * 1.18)),
                stroke: 'rgba(0,0,0,0.34)',
                lw: 1.3,
                sticker: { cb, fn, pts: sCorners, nx: fn[0], ny: fn[1], nz: fn[2] }
              });
            }
          }
        }

        quads.sort((a, b) => a.z - b.z);
        renderedStickers = [];
        for (const q of quads) {
          c.beginPath();
          c.moveTo(q.pts[0][0], q.pts[0][1]);
          c.lineTo(q.pts[1][0], q.pts[1][1]);
          c.lineTo(q.pts[2][0], q.pts[2][1]);
          c.lineTo(q.pts[3][0], q.pts[3][1]);
          c.closePath();
          c.fillStyle = q.fill;
          c.fill();
          if (q.sticker) {
            // Glossy molded speedcube sticker bevel + corner specular sheen
            const p0 = q.pts[0], p1 = q.pts[1], p2 = q.pts[2], p3 = q.pts[3];
            const mx = (p0[0] + p1[0] + p2[0] + p3[0]) * 0.25;
            const my = (p0[1] + p1[1] + p2[1] + p3[1]) * 0.25;
            c.beginPath();
            c.moveTo(p0[0] + (mx - p0[0]) * 0.14, p0[1] + (my - p0[1]) * 0.14);
            c.lineTo(p1[0] + (mx - p1[0]) * 0.14, p1[1] + (my - p1[1]) * 0.14);
            c.lineTo(mx, my);
            c.lineTo(p3[0] + (mx - p3[0]) * 0.14, p3[1] + (my - p3[1]) * 0.14);
            c.closePath();
            c.fillStyle = 'rgba(255,255,255,0.16)';
            c.fill();
            // Crisp glossy rim highlight along top-left edges
            c.strokeStyle = 'rgba(255,255,255,0.28)';
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(p3[0], p3[1]); c.lineTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]);
            c.stroke();
          }
          if (q.stroke) { c.strokeStyle = q.stroke; c.lineWidth = q.lw; c.stroke(); }
          if (q.sticker) renderedStickers.push(q.sticker);
        }

        // Subtle orbit / swipe instructions
        txt(c, 'Drag outside cube to orbit 3D · Swipe any face or click face buttons to twist', 330, 520, 12, '#94a3b8', 'center', 600);
        drawMiniNet();

        // Right control dock
        rr(c, 652, 14, 292, 512, 16, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, 'FACE TURNS', 798, 42, 15, '#38bdf8', 'center', 800);
        txt(c, 'Keys: U D L R F B (Shift = Prime) or 1–6', 798, 64, 11, '#94a3b8', 'center', 600);

        const faceNames = { U: 'UP', D: 'DOWN', L: 'LEFT', R: 'RIGHT', F: 'FRONT', B: 'BACK' };
        FACES.forEach((f, i) => {
          const bx = 668 + (i % 2) * 134;
          const by = 92 + Math.floor(i / 2) * 54;
          txt(c, faceNames[f], bx + 61, by, 10, FACE_COLS[f], 'center', 800);
        });
        for (const b of MOVE_BTNS) {
          const isHint = hintFlash && hintFlash.label === b.label;
          studioBtn(c, b, b.label, { active: isHint, accent: '#facc15', size: 16 });
        }

        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length, size: 14 });
        studioBtn(c, BTN_HINT, 'Hint (H)', { active: !!hintFlash, accent: '#facc15', size: 14 });
        studioBtn(c, BTN_VIEW, 'Reset View', { size: 14 });
        studioBtn(c, BTN_SCRAM, 'New Scramble', { size: 14 });

        // Solver progress info box
        rr(c, 668, 372, 260, 74, 12, 'rgba(15,23,42,0.8)', 'rgba(255,255,255,0.1)', 1);
        txt(c, `Moves From Solved: ≤ ${movePath.length}`, 798, 398, 14, '#e2e8f0', 'center', 700);
        txt(c, usedHint ? 'Hint used on this cube' : 'No-Hint Silver Eligible!', 798, 424, 12, usedHint ? '#94a3b8' : '#4ade80', 'center', 700);

        studioBtn(c, BTN_FINISH, solvedCount > 0 ? 'Bank Score & Finish' : 'End Session', {
          active: solvedCount > 0, accent: '#4ade80', size: 15
        });

        if (celebrate > 0) {
          rr(c, 195, 224, 400, 84, 16, 'rgba(6,18,32,0.94)', '#4ade80', 2.5);
          txt(c, 'CUBE SOLVED!', 395, 254, 30, '#4ade80', 'center', 900);
          txt(c, `Loading Cube #${cubeNum + 1} (${is2 ? Math.min(11, scrambleLen + 2) : Math.min(16, scrambleLen + 3)} moves)...`, 395, 286, 15, '#e2e8f0', 'center', 600);
        }
      },

      key(code) {
        if (ended || celebrate > 0) return;
        const prime = g.down('ShiftLeft') || g.down('ShiftRight');
        const map = {
          KeyU: 'U', KeyD: 'D', KeyL: 'L', KeyR: 'R', KeyF: 'F', KeyB: 'B',
          Digit1: 'U', Digit2: 'D', Digit3: 'L', Digit4: 'R', Digit5: 'F', Digit6: 'B'
        };
        if (map[code]) { enqueueMove(map[code], prime ? -1 : 1, true); return; }
        if (code === 'KeyZ') { doUndo(); return; }
        if (code === 'KeyH') { doHint(); return; }
        if (code === 'Space') { yaw = -0.64; pitch = 0.50; vyaw = 0; vpitch = 0; g.fx('click'); }
      },

      pointer(type, x, y, button) {
        if (ended) return;
        if (type === 'down') {
          for (const b of MOVE_BTNS) {
            if (hitRect(x, y, b)) { enqueueMove(b.face, b.dir, true); return; }
          }
          if (hitRect(x, y, BTN_UNDO)) { doUndo(); return; }
          if (hitRect(x, y, BTN_HINT)) { doHint(); return; }
          if (hitRect(x, y, BTN_VIEW)) { yaw = -0.64; pitch = 0.50; vyaw = 0; vpitch = 0; g.fx('click'); return; }
          if (hitRect(x, y, BTN_SCRAM)) { startScramble(cubeNum); g.fx('click'); return; }
          if (hitRect(x, y, BTN_FINISH)) {
            ended = true;
            g.over(solvedCount > 0 ? 'Speedcube Session Complete' : 'Cube Twist Ended',
              `Solved ${solvedCount} cube${solvedCount === 1 ? '' : 's'} (${is2 ? '2×2' : '3×3'})`);
            return;
          }
          // Check if clicking on a visible sticker (front-to-back)
          if (button !== 2 && x < 645) {
            for (let i = renderedStickers.length - 1; i >= 0; i--) {
              const st = renderedStickers[i];
              if (pointInQuad(x, y, st.pts)) {
                dragMode = 'swipe';
                dragStart = { x, y };
                swipeInfo = st;
                return;
              }
            }
          }
          if (x < 650) {
            dragMode = 'orbit';
            dragStart = { x, y };
            vyaw = 0; vpitch = 0;
          }
        } else if (type === 'move' && dragMode) {
          const dx = x - dragStart.x, dy = y - dragStart.y;
          if (dragMode === 'orbit') {
            yaw += dx * 0.0085;
            pitch = clamp(pitch + dy * 0.0085, -1.25, 1.25);
            vyaw = clamp(dx * 0.06, -1.8, 1.8);
            vpitch = clamp(dy * 0.06, -1.8, 1.8);
            dragStart = { x, y };
          } else if (dragMode === 'swipe' && Math.hypot(dx, dy) > 20 && swipeInfo) {
            // Find which outer face turn best aligns with drag vector on the clicked sticker!
            const { cb, fn } = swipeInfo;
            const [p0x, p0y] = camTransform(cb.x + fn[0] * 0.5, cb.y + fn[1] * 0.5, cb.z + fn[2] * 0.5);
            let best = null, bestDot = 0.25;
            const dLen = Math.hypot(dx, dy);
            const ndx = dx / dLen, ndy = dy / dLen;
            for (const f of FACES) {
              if (!inFace(cb, f)) continue;
              const [ax, ay, az] = FACE_SPEC[f].axis;
              // Skip rotating around the sticker's own normal
              if (Math.abs(ax * fn[0] + ay * fn[1] + az * fn[2]) > 0.5) continue;
              for (const dir of [1, -1]) {
                const ang = -dir * 0.22;
                const [tx, ty, tz] = rotVec(cb.x + fn[0] * 0.5, cb.y + fn[1] * 0.5, cb.z + fn[2] * 0.5, ax, ay, az, ang);
                const [p1x, p1y] = camTransform(tx, ty, tz);
                const vx = p1x - p0x, vy = p1y - p0y;
                const vl = Math.hypot(vx, vy);
                if (vl < 1) continue;
                const dot = (vx / vl) * ndx + (vy / vl) * ndy;
                if (dot > bestDot) { bestDot = dot; best = { face: f, dir }; }
              }
            }
            if (best) enqueueMove(best.face, best.dir, true);
            dragMode = null;
            swipeInfo = null;
          }
        } else if (type === 'up') {
          dragMode = null;
          swipeInfo = null;
        }
      }
    };
  }

  registerGame({
    id: 'rubik',
    title: 'Cube Twist 3D',
    cat: 'Puzzle',
    counterpart: "Rubik's Cube",
    create: createRubik,
    description: 'Twist an interactive 3D Rubik\'s Cube with smooth orbit camera, direct face swipes, crisp move notation buttons, and live step hints.',
    guide: 'Drag outside|Orbit 3D,Swipe face|Twist layer,U D L R F B|Turn face,Shift+Key|Prime turn,1–6|Quick turns,Z|Undo,H|Step hint',
    modes: ['3×3 Classic', '2×2 Pocket'],
    modeDetails: [
      'Full 54-sticker 3×3 speedcube with escalating solvable scrambles from 6 to 16 moves.',
      'Fast 24-sticker 2×2 Pocket Cube — ideal for rapid speedsolving and learning twists.'
    ],
    mastery: [
      'Use the 2D unfolded map in the bottom-left to spot hidden stickers without spinning the whole cube.',
      'Solve your first scrambled cube',
      'Solve a cube without using Hint',
      'Solve 3 cubes in one session or beat a 12-move scramble under 60s'
    ],
    playTips: 'Drag anywhere outside the cube to spin the 3D view, or swipe right across a sticker to twist its layer. Press Shift with U/D/L/R/F/B (or click the prime buttons) for counter-clockwise turns. Step Hint always guides you cleanly back toward solved.',
    aliases: 'rubik rubiks cube 3d speedcube twist puzzle 2x2 3x3 magic cube',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, path, place, sparkle, stars, float, tilt, rr, txt } = h;
      sky('#0c1733', '#152a56', '#090e1f');
      stars(55);
      glow(300, 165, 185, '#38bdf866');
      glow(430, 95, 110, '#facc1544');
      // 3D Isometric 3x3 Rubik's Cube centerpiece
      place(300, 166 + float * 5, 1.06, tilt * 0.04, () => {
        const s = 34;
        const iso = (x, y, z) => [(x - z) * s * 0.88, (x + z) * s * 0.48 - y * s * 0.96];
        const topC = ['#f8fafc','#ef4444','#f8fafc','#facc15','#f8fafc','#3b82f6','#22c55e','#f8fafc','#f97316'];
        const leftC = ['#22c55e','#22c55e','#facc15','#f97316','#22c55e','#3b82f6','#22c55e','#ef4444','#22c55e'];
        const rightC = ['#ef4444','#f8fafc','#ef4444','#3b82f6','#ef4444','#facc15','#ef4444','#f97316','#ef4444'];
        // Chassis backing
        const p0 = iso(0,3,0), p1 = iso(3,3,0), p2 = iso(3,3,3), p3 = iso(0,3,3);
        const p4 = iso(0,0,3), p5 = iso(3,0,3), p6 = iso(3,0,0);
        path([...p0,...p1,...p2,...p3], '#090d16');
        path([...p3,...p2,...p5,...p4], '#070a12');
        path([...p2,...p1,...p6,...p5], '#05070d');
        const inset = 0.09;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const qT = [iso(i+inset,3,j+inset), iso(i+1-inset,3,j+inset), iso(i+1-inset,3,j+1-inset), iso(i+inset,3,j+1-inset)].flat();
            path(qT, topC[i*3+j]);
            const qL = [iso(i+inset,j+inset,3), iso(i+1-inset,j+inset,3), iso(i+1-inset,j+1-inset,3), iso(i+inset,j+1-inset,3)].flat();
            path(qL, leftC[i*3+j]);
            const qR = [iso(3,j+inset,i+inset), iso(3,j+inset,i+1-inset), iso(3,j+1-inset,i+1-inset), iso(3,j+1-inset,i+inset)].flat();
            path(qR, rightC[i*3+j]);
          }
        }
        // Subtle neon twist arc arrow
        c.strokeStyle = '#38bdf8'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.arc(0, -10, 128, -0.55, 0.45); c.stroke();
        path([114, 48, 126, 36, 134, 52], '#38bdf8');
      });
      sparkle(155, 86, 14, '#7dd3fc');
      sparkle(452, 232, 12, '#fef08a');
      rr(c, 22, 260, 118, 34, 10, 'rgba(8,14,28,0.8)', '#38bdf8', 1.5);
      txt(c, "R U R' U'", 81, 278, 14, '#f8fafc', 'center', 800);
    }
  });

  // =========================================================================
  // 2. GRIDLOCK ESCAPE (Rush Hour) — id: 'rushhour'
  // =========================================================================
  function createRushHour(g) {
    const c = g.ctx;
    const isMaster = g.mode === 1;
    const puzzleIndices = isMaster
      ? Array.from({ length: 14 }, (_, i) => i + 10)
      : Array.from({ length: 18 }, (_, i) => i);

    const CAR_PALETTE = [
      { body: '#ef4444', roof: '#fca5a5', dark: '#991b1b' }, // 0: Red hero sports car!
      { body: '#f59e0b', roof: '#fde68a', dark: '#92400e' },
      { body: '#38bdf8', roof: '#bae6fd', dark: '#0369a1' },
      { body: '#22c55e', roof: '#bbf7d0', dark: '#15803d' },
      { body: '#a855f7', roof: '#e9d5ff', dark: '#6b21a8' },
      { body: '#ec4899', roof: '#fbcfe8', dark: '#9d174d' },
      { body: '#14b8a6', roof: '#99f6e4', dark: '#0f766e' },
      { body: '#6366f1', roof: '#c7d2fe', dark: '#3730a3' },
      { body: '#eab308', roof: '#fef08a', dark: '#854d0e' },
      { body: '#fb7185', roof: '#fecdd3', dark: '#be123c' },
      { body: '#06b6d4', roof: '#a5f3fc', dark: '#0e7490' },
      { body: '#84cc16', roof: '#d9f99d', dark: '#3f6212' },
      { body: '#f97316', roof: '#fed7aa', dark: '#9a3412' },
      { body: '#64748b', roof: '#cbd5e1', dark: '#334155' }
    ];

    const BX = 132, BY = 68, CELL = 68, BOARD = CELL * 6;
    const BTN_UNDO = { x: 642, y: 266, w: 134, h: 42 };
    const BTN_RESET = { x: 788, y: 266, w: 134, h: 42 };
    const BTN_HINT = { x: 642, y: 318, w: 280, h: 42 };
    const BTN_PREV = { x: 642, y: 370, w: 134, h: 38 };
    const BTN_NEXT = { x: 788, y: 370, w: 134, h: 38 };
    const BTN_END = { x: 642, y: 468, w: 280, h: 42 };

    let stageIdx = 0, par = 4, vehicles = [], undoStack = [];
    let moves = 0, solvedStages = new Set(), threeStarCount = 0, totalScore = 0;
    let selected = 0, drag = null, hintMove = null, exitAnim = 0, gateOpen = 0, t = 0;
    let ended = false;

    function loadStage(idx) {
      stageIdx = clamp(idx, 0, puzzleIndices.length - 1);
      const raw = DS.RUSH_HOUR[puzzleIndices[stageIdx]];
      par = raw[0];
      vehicles = raw[1].map(([r, c0, len, dir], i) => ({
        id: i, r, c: c0, len, dir, // dir 0 = H, 1 = V
        drawR: r, drawC: c0
      }));
      undoStack = [];
      moves = 0;
      selected = 0;
      drag = null;
      hintMove = null;
      exitAnim = 0;
      gateOpen = 0;
    }

    function buildOcc(ignoreId = -1) {
      const occ = Array.from({ length: 6 }, () => Array(6).fill(-1));
      for (const v of vehicles) {
        if (v.id === ignoreId) continue;
        for (let k = 0; k < v.len; k++) {
          const rr2 = v.r + (v.dir ? k : 0);
          const cc2 = v.c + (v.dir ? 0 : k);
          if (rr2 >= 0 && rr2 < 6 && cc2 >= 0 && cc2 < 6) occ[rr2][cc2] = v.id;
        }
      }
      return occ;
    }

    function slideBounds(v) {
      const occ = buildOcc(v.id);
      const cur = v.dir ? v.r : v.c;
      let lo = cur, hi = cur;
      while (lo > 0) {
        const nr = v.dir ? lo - 1 : v.r;
        const nc = v.dir ? v.c : lo - 1;
        if (occ[nr][nc] !== -1) break;
        lo--;
      }
      while (hi + v.len < 6) {
        const nr = v.dir ? hi + v.len : v.r;
        const nc = v.dir ? v.c : hi + v.len;
        if (occ[nr][nc] !== -1) break;
        hi++;
      }
      return [lo, hi];
    }

    function commitMove(v, newPos, pushUndo = true) {
      const oldPos = v.dir ? v.r : v.c;
      if (newPos === oldPos) return false;
      if (pushUndo) {
        undoStack.push({ id: v.id, oldPos });
        if (undoStack.length > 120) undoStack.shift();
        moves++;
      }
      if (v.dir) v.r = newPos; else v.c = newPos;
      hintMove = null;
      g.fx('tap');
      tone(g, 52 + (v.id % 8) * 2, 0.055, 'triangle', 0.11);
      tone(g, 59 + (v.id % 8) * 2, 0.045, 'sine', 0.07);
      if (v.id === 0 && v.c === 4) {
        // Trigger victorious escape!
        exitAnim = 0.01;
        g.fx('clear');
        fanfare(g, BX + BOARD + 10, BY + 2.5 * CELL, '#4ade80');
        const stars = moves <= par ? 3 : moves <= par + 4 ? 2 : 1;
        const firstClear = !solvedStages.has(stageIdx);
        if (firstClear) {
          solvedStages.add(stageIdx);
          if (stars === 3) threeStarCount++;
          const pts = 240 + par * 25 + stars * 110 + (isMaster ? 120 : 0);
          totalScore += pts;
          g.score(totalScore);
          g.popup(BX + BOARD - 30, BY + 2.5 * CELL - 40, `ESCAPED! ${'★'.repeat(stars)} +${pts}`, '#4ade80');
        } else {
          g.popup(BX + BOARD - 30, BY + 2.5 * CELL - 40, `CLEAR! ${'★'.repeat(stars)}`, '#facc15');
        }
        g.burst(BX + BOARD + 10, BY + 2.5 * CELL, '#ef4444', 24);
        g.burst(BX + BOARD + 10, BY + 2.5 * CELL, '#facc15', 18);
        if (solvedStages.size >= 3) g.medal(0);
        if (threeStarCount >= 6) g.medal(1);
        if (solvedStages.size >= 12 || (isMaster && solvedStages.size >= 5)) g.medal(2);
      }
      return true;
    }

    // Live optimal BFS Hint solver (fast <4ms capped at 6000 states)
    function computeHint() {
      if (exitAnim > 0) return;
      const n = vehicles.length;
      const start = vehicles.map(v => v.dir ? v.r : v.c);
      const key = p => p.join(',');
      const seen = new Set([key(start)]);
      const q = [{ p: start, first: null }];
      let head = 0;
      while (head < q.length && seen.size < 8000) {
        const { p, first } = q[head++];
        if (p[0] === 4 && first) {
          hintMove = first;
          selected = first.id;
          g.fx('click');
          chime(g, [67, 74], 0.16, 'sine', 0.14);
          g.popup(BX + BOARD / 2, BY - 16, 'OPTIMAL MOVE SHOWN', '#facc15');
          return;
        }
        const occ = new Int8Array(36).fill(-1);
        for (let i = 0; i < n; i++) {
          const v = vehicles[i], pos = p[i];
          if (!v.dir) for (let k = 0; k < v.len; k++) occ[v.r * 6 + pos + k] = i;
          else for (let k = 0; k < v.len; k++) occ[(pos + k) * 6 + v.c] = i;
        }
        for (let i = 0; i < n; i++) {
          const v = vehicles[i], pos = p[i];
          for (let np = pos - 1; np >= 0; np--) {
            const cell = !v.dir ? v.r * 6 + np : np * 6 + v.c;
            if (occ[cell] !== -1) break;
            const nxt = p.slice(); nxt[i] = np;
            const k = key(nxt);
            if (!seen.has(k)) { seen.add(k); q.push({ p: nxt, first: first || { id: i, to: np } }); }
          }
          for (let np = pos + 1; np + v.len <= 6; np++) {
            const cell = !v.dir ? v.r * 6 + np + v.len - 1 : (np + v.len - 1) * 6 + v.c;
            if (occ[cell] !== -1) break;
            const nxt = p.slice(); nxt[i] = np;
            const k = key(nxt);
            if (!seen.has(k)) { seen.add(k); q.push({ p: nxt, first: first || { id: i, to: np } }); }
          }
        }
      }
      g.popup(BX + BOARD / 2, BY - 16, 'TRY UNDOING A STEP', '#fb7185');
    }

    function drawVehicle(v) {
      const pal = CAR_PALETTE[v.id % CAR_PALETTE.length];
      const pad = 5;
      const x = BX + v.drawC * CELL + pad;
      const y = BY + v.drawR * CELL + pad;
      const w = (v.dir ? 1 : v.len) * CELL - pad * 2;
      const h = (v.dir ? v.len : 1) * CELL - pad * 2;
      const isSel = selected === v.id;
      const isHint = hintMove && hintMove.id === v.id;
      const moving = Math.abs(v.drawC - v.c) > 0.04 || Math.abs(v.drawR - v.r) > 0.04 || (v.id === 0 && exitAnim > 0);

      // Warm headlight beam cones projecting ahead of the Red Hero Sports Car!
      if (v.id === 0) {
        const beamG = c.createLinearGradient(x + w, y, x + w + 62, y);
        beamG.addColorStop(0, 'rgba(254,240,138,0.34)');
        beamG.addColorStop(1, 'rgba(254,240,138,0)');
        c.fillStyle = beamG;
        c.beginPath();
        c.moveTo(x + w - 2, y + 10); c.lineTo(x + w + 62, y - 6);
        c.lineTo(x + w + 62, y + h + 6); c.lineTo(x + w - 2, y + h - 10);
        c.closePath();
        c.fill();
      }

      // Ground shadow
      rr(c, x + 3, y + 5, w, h, 12, 'rgba(0,0,0,0.44)');
      // Main chassis
      const grad = v.dir
        ? c.createLinearGradient(x, y, x + w, y)
        : c.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, pal.roof);
      grad.addColorStop(0.28, pal.body);
      grad.addColorStop(1, pal.dark);
      rr(c, x, y, w, h, 12, grad, isHint ? '#facc15' : isSel ? '#ffffff' : 'rgba(255,255,255,0.3)', isHint || isSel ? 2.6 : 1.3);

      // Subtle glossy hood/roof specular gleam (extra bright while sliding!)
      const gleamA = moving ? 0.28 : 0.14;
      rr(c, x + 5, y + 4, v.dir ? w * 0.34 : w - 10, v.dir ? h - 8 : h * 0.28, 6, `rgba(255,255,255,${gleamA})`);

      // Cabin & windshields + headlights/taillights
      if (!v.dir) {
        const cabX = x + (v.len === 3 ? w * 0.12 : w * 0.22);
        const cabW = v.len === 3 ? w * 0.62 : w * 0.52;
        rr(c, cabX, y + 8, cabW, h - 16, 7, 'rgba(15,23,42,0.62)', 'rgba(255,255,255,0.22)', 1);
        rr(c, cabX + 7, y + 11, cabW - 14, h - 22, 5, pal.body);
        // Front headlights & rear taillights on horizontal vehicles
        rr(c, x + w - 5, y + 9, 4, 10, 2, '#fef08a');
        rr(c, x + w - 5, y + h - 19, 4, 10, 2, '#fef08a');
        rr(c, x + 1, y + 10, 3.5, 9, 1.5, '#fb7185');
        rr(c, x + 1, y + h - 19, 3.5, 9, 1.5, '#fb7185');
        if (v.id === 0) {
          // Red hero racing stripes + crisp dark badge for EXIT label
          c.fillStyle = 'rgba(255,255,255,0.82)';
          c.fillRect(x + 8, y + h / 2 - 3.2, w - 16, 2);
          c.fillRect(x + 8, y + h / 2 + 1.2, w - 16, 2);
          rr(c, x + w * 0.25, y + h * 0.31, w * 0.48, h * 0.38, 6, 'rgba(15,23,42,0.72)', 'rgba(255,255,255,0.35)', 1);
          txt(c, 'EXIT →', x + w * 0.49, y + h * 0.51, 10.5, '#ffffff', 'center', 900);
        } else if (v.len === 3) {
          // Truck cargo ribs
          c.fillStyle = 'rgba(255,255,255,0.18)';
          for (let rx = x + 18; rx < x + w - 38; rx += 16) c.fillRect(rx, y + 10, 4, h - 20);
        }
      } else {
        const cabY = y + (v.len === 3 ? h * 0.12 : h * 0.22);
        const cabH = v.len === 3 ? h * 0.62 : h * 0.52;
        rr(c, x + 8, cabY, w - 16, cabH, 7, 'rgba(15,23,42,0.62)', 'rgba(255,255,255,0.22)', 1);
        rr(c, x + 11, cabY + 7, w - 22, cabH - 14, 5, pal.body);
        // Front headlights (bottom) & rear taillights (top)
        rr(c, x + 9, y + h - 5, 10, 4, 2, '#fef08a');
        rr(c, x + w - 19, y + h - 5, 10, 4, 2, '#fef08a');
        rr(c, x + 10, y + 1, 9, 3.5, 1.5, '#fb7185');
        rr(c, x + w - 19, y + 1, 9, 3.5, 1.5, '#fb7185');
        if (v.len === 3) {
          c.fillStyle = 'rgba(255,255,255,0.18)';
          for (let ry = y + 18; ry < y + h - 38; ry += 16) c.fillRect(x + 10, ry, w - 20, 4);
        }
      }

      // Hint directional arrow overlay
      if (isHint) {
        const curPos = v.dir ? v.r : v.c;
        const step = Math.sign(hintMove.to - curPos);
        const cx = x + w / 2, cy = y + h / 2;
        const pulse = Math.sin(t * 9) * 4;
        const ax = cx + (v.dir ? 0 : step * (22 + pulse));
        const ay = cy + (v.dir ? step * (22 + pulse) : 0);
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(ax, ay, 11, 0, TAU); c.fill();
        txt(c, v.dir ? (step > 0 ? '↓' : '↑') : (step > 0 ? '→' : '←'), ax, ay + 1, 14, '#09111f', 'center', 900);
      }
    }

    loadStage(0);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        // Smooth vehicle interpolation
        for (const v of vehicles) {
          if (drag && drag.v === v) continue;
          if (v.id === 0 && exitAnim > 0) continue;
          v.drawR += (v.r - v.drawR) * Math.min(1, dt * 22);
          v.drawC += (v.c - v.drawC) * Math.min(1, dt * 22);
        }
        if (exitAnim > 0) {
          exitAnim += dt;
          gateOpen = clamp(exitAnim * 3.5, 0, 1);
          vehicles[0].drawC = 4 + exitAnim * exitAnim * 8.5;
          if (exitAnim > 1.25) {
            if (stageIdx + 1 < puzzleIndices.length) {
              loadStage(stageIdx + 1);
            } else {
              ended = true;
              g.over('All Jams Cleared!', `Escaped ${solvedStages.size}/${puzzleIndices.length} parking lots · ${threeStarCount} Par stars`);
            }
          }
        }
      },

      draw() {
        bgStudio(c, '#1c2438', '#090d16', 'rgba(255,255,255,0.045)');

        // Parking lot asphalt surround
        rr(c, BX - 18, BY - 18, BOARD + 36, BOARD + 36, 20, '#0f172a', '#334155', 2.5);
        rr(c, BX - 6, BY - 6, BOARD + 12, BOARD + 12, 12, '#1e293b', '#475569', 1.5);

        // Exit lane cutout on right wall at row 2
        const exitY = BY + 2 * CELL;
        c.fillStyle = '#1e293b';
        c.fillRect(BX + BOARD - 2, exitY + 2, 72, CELL - 4);
        // Glowing green exit chevrons
        for (let k = 0; k < 3; k++) {
          const shift = ((t * 48 + k * 20) % 56);
          const alpha = 0.25 + 0.55 * (1 - shift / 56);
          txt(c, '›', BX + BOARD + 10 + shift, exitY + CELL / 2, 26, `rgba(74,222,128,${alpha.toFixed(2)})`, 'center', 900);
        }
        // Lifting barrier arm
        c.save();
        c.translate(BX + BOARD + 6, exitY + 4);
        c.rotate(-gateOpen * 1.35);
        rr(c, -4, 0, 8, CELL - 8, 4, '#ef4444', '#ffffff', 1.4);
        c.restore();

        // 6x6 parking bays
        for (let r = 0; r < 6; r++) {
          for (let col = 0; col < 6; col++) {
            const cx = BX + col * CELL, cy = BY + r * CELL;
            const exitRow = r === 2;
            rr(c, cx + 2, cy + 2, CELL - 4, CELL - 4, 6, exitRow ? '#253348' : '#1b2638', 'rgba(148,163,184,0.14)', 1);
          }
        }
        // Subtle exit lane road dashes on row 2
        c.strokeStyle = 'rgba(250,204,21,0.22)';
        c.lineWidth = 2; c.setLineDash([8, 8]);
        c.beginPath(); c.moveTo(BX + 10, exitY + CELL / 2); c.lineTo(BX + BOARD + 52, exitY + CELL / 2); c.stroke();
        c.setLineDash([]);

        // Draw all vehicles (clipped softly on exit lane right boundary)
        c.save();
        c.beginPath();
        c.rect(BX - 12, BY - 12, BOARD + 105, BOARD + 24);
        c.clip();
        for (const v of vehicles) drawVehicle(v);
        c.restore();

        // Title bar above board
        txt(c, `LOT #${stageIdx + 1} / ${puzzleIndices.length} · ${isMaster ? 'MASTER PACK' : 'CLASSIC LOT'}`, BX + BOARD / 2, 32, 18, '#f8fafc', 'center', 800);
        txt(c, 'Slide cars along their lanes so the red sports car reaches the EXIT gate', BX + BOARD / 2, 505, 13, '#94a3b8', 'center', 600);

        // Right studio HUD panel
        rr(c, 624, 48, 316, 476, 18, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, 'GRIDLOCK HUD', 782, 78, 15, '#ef4444', 'center', 800);

        // Moves vs Par card
        rr(c, 642, 98, 280, 92, 12, 'rgba(15,23,42,0.82)', 'rgba(255,255,255,0.1)', 1);
        txt(c, 'MOVES', 712, 120, 12, '#94a3b8', 'center', 700);
        txt(c, String(moves), 712, 154, 32, moves <= par ? '#4ade80' : '#facc15', 'center', 900);
        txt(c, 'PAR', 852, 120, 12, '#94a3b8', 'center', 700);
        txt(c, String(par), 852, 154, 32, '#38bdf8', 'center', 900);

        // Star target indicator
        const curStars = moves <= par ? 3 : moves <= par + 4 ? 2 : 1;
        for (let i = 0; i < 3; i++) {
          drawStar5(c, 742 + i * 40, 217, 13, i < curStars ? '#facc15' : '#1e293b', i < curStars ? '#fef08a' : '#475569', 1.4);
        }
        txt(c, `CLEARED ${solvedStages.size}/${puzzleIndices.length} · 3★ PAR: ${threeStarCount}`, 782, 248, 12, '#94a3b8', 'center', 700);

        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length, size: 14 });
        studioBtn(c, BTN_RESET, 'Reset (X)', { size: 14 });
        studioBtn(c, BTN_HINT, 'Optimal Hint (H)', { active: !!hintMove, accent: '#facc15', size: 15 });
        studioBtn(c, BTN_PREV, '◀ Prev Lot', { disabled: stageIdx === 0, size: 13 });
        studioBtn(c, BTN_NEXT, 'Next Lot ▶', { disabled: stageIdx >= puzzleIndices.length - 1, size: 13 });

        txt(c, 'Keys: Q/E pick car · Arrows slide', 782, 434, 12, '#64748b', 'center', 600);
        studioBtn(c, BTN_END, solvedStages.size > 0 ? 'Bank Score & Finish' : 'End Run', {
          active: solvedStages.size > 0, accent: '#4ade80', size: 15
        });
      },

      key(code) {
        if (ended || exitAnim > 0) return;
        if (code === 'KeyZ') {
          if (undoStack.length) {
            const u = undoStack.pop();
            const v = vehicles[u.id];
            if (v.dir) v.r = u.oldPos; else v.c = u.oldPos;
            moves = Math.max(0, moves - 1);
            hintMove = null;
            g.fx('tap');
          }
          return;
        }
        if (code === 'KeyX') { loadStage(stageIdx); g.fx('click'); return; }
        if (code === 'KeyH') { computeHint(); return; }
        if (code === 'KeyQ' || code === 'KeyE' || code === 'Space') {
          const step = code === 'KeyQ' ? -1 : 1;
          selected = (selected + step + vehicles.length) % vehicles.length;
          g.fx('click');
          return;
        }
        const v = vehicles[selected];
        if (!v) return;
        const [lo, hi] = slideBounds(v);
        if (!v.dir) {
          if (code === 'ArrowLeft' || code === 'KeyA') commitMove(v, Math.max(lo, v.c - 1), true);
          if (code === 'ArrowRight' || code === 'KeyD') commitMove(v, Math.min(hi, v.c + 1), true);
        } else {
          if (code === 'ArrowUp' || code === 'KeyW') commitMove(v, Math.max(lo, v.r - 1), true);
          if (code === 'ArrowDown' || code === 'KeyS') commitMove(v, Math.min(hi, v.r + 1), true);
        }
      },

      pointer(type, x, y) {
        if (ended || exitAnim > 0) return;
        if (type === 'down') {
          if (hitRect(x, y, BTN_UNDO) && undoStack.length) { this.key('KeyZ'); return; }
          if (hitRect(x, y, BTN_RESET)) { loadStage(stageIdx); g.fx('click'); return; }
          if (hitRect(x, y, BTN_HINT)) { computeHint(); return; }
          if (hitRect(x, y, BTN_PREV) && stageIdx > 0) { loadStage(stageIdx - 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_NEXT) && stageIdx + 1 < puzzleIndices.length) { loadStage(stageIdx + 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_END)) {
            ended = true;
            g.over('Gridlock Session Complete', `Cleared ${solvedStages.size} lots · ${threeStarCount} 3-star solves`);
            return;
          }
          // Check vehicle hit
          const col = (x - BX) / CELL, row = (y - BY) / CELL;
          if (col >= 0 && col < 6 && row >= 0 && row < 6) {
            const cI = Math.floor(col), rI = Math.floor(row);
            for (const v of vehicles) {
              const inV = v.dir
                ? (cI === v.c && rI >= v.r && rI < v.r + v.len)
                : (rI === v.r && cI >= v.c && cI < v.c + v.len);
              if (inV) {
                selected = v.id;
                const [lo, hi] = slideBounds(v);
                drag = { v, startX: x, startY: y, origPos: v.dir ? v.r : v.c, lo, hi };
                g.fx('click');
                return;
              }
            }
          }
        } else if (type === 'move' && drag) {
          const { v, startX, startY, origPos, lo, hi } = drag;
          const delta = (v.dir ? (y - startY) : (x - startX)) / CELL;
          const clamped = clamp(origPos + delta, lo, hi);
          if (v.dir) v.drawR = clamped; else v.drawC = clamped;
        } else if (type === 'up' && drag) {
          const { v, origPos, lo, hi } = drag;
          const target = clamp(Math.round(v.dir ? v.drawR : v.drawC), lo, hi);
          drag = null;
          if (target !== origPos) commitMove(v, target, true);
        }
      }
    };
  }

  registerGame({
    id: 'rushhour',
    title: 'Gridlock Escape',
    cat: 'Puzzle',
    counterpart: 'Rush Hour',
    create: createRushHour,
    description: 'Slide bumper-to-bumper cars and trucks along their lanes to clear a path for the red sports car through the exit gate.',
    guide: 'Drag vehicle|Slide smoothly,Q / E / Space|Cycle car,Arrows|Slide selected,Z|Undo,H|Optimal BFS hint,X|Reset lot',
    modes: ['18 Puzzles', 'Master Pack'],
    modeDetails: [
      '18 verified solvable traffic jams escalating from crisp 4-move warmups to dense 15-move puzzles.',
      '14 tight high-density jams from 13 to 23 optimal moves for Rush Hour veterans.'
    ],
    mastery: [
      'Work backward from the red car’s exit row — notice which tall vertical trucks block Row 3 first.',
      'Escape 3 traffic jams',
      'Earn 3-star Par ratings on 6 puzzles',
      'Clear 12 Classic lots or 5 Master Pack jams'
    ],
    playTips: 'Drag any car smoothly along its axis — collisions stop cleanly against other vehicles. Every single puzzle has a verified optimal par and a live BFS Optimal Hint button if a tight jam stumps you.',
    aliases: 'rush hour gridlock parking jam unblock car traffic escape sliding puzzle',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, rect, path, place, sparkle, float, tilt, rr, txt } = h;
      sky('#101729', '#1e2942', '#0b101d');
      glow(450, 165, 165, '#4ade8044');
      glow(240, 175, 145, '#ef444455');
      // Isometric-feel angled parking board
      place(295, 165 + float * 3, 1, -0.05 + tilt * 0.02, () => {
        rr(c, -195, -118, 390, 236, 18, '#0f172a', '#475569', 3);
        rr(c, -182, -106, 364, 212, 12, '#1e293b', '#334155', 1.5);
        // Exit gate gap
        rect(175, -28, 34, 56, '#1e293b');
        txt(c, 'EXIT ›', 216, 0, 15, '#4ade80', 'center', 900);
        // Grid lines
        c.strokeStyle = 'rgba(148,163,184,0.16)'; c.lineWidth = 1.2;
        for (let i = -2; i <= 2; i++) {
          c.beginPath(); c.moveTo(i * 60, -104); c.lineTo(i * 60, 104); c.stroke();
        }
        // Colored blocking trucks & cars
        rr(c, -172, -96, 52, 108, 10, '#38bdf8', '#bae6fd', 2);
        rr(c, -108, -96, 112, 48, 10, '#f59e0b', '#fde68a', 2);
        rr(c, 16, -96, 48, 162, 10, '#a855f7', '#e9d5ff', 2);
        rr(c, 76, -34, 48, 134, 10, '#22c55e', '#bbf7d0', 2);
        rr(c, -108, 44, 168, 48, 10, '#14b8a6', '#99f6e4', 2);
        // Glossy Red Hero Sports Car!
        rr(c, -116, -24, 120, 48, 12, '#ef4444', '#ffffff', 2.6);
        rr(c, -86, -15, 58, 30, 6, '#7f1d1d');
        rect(-104, -3, 94, 2.5, '#ffffffcc');
        rect(-104, 1, 94, 2.5, '#ffffffcc');
        rr(c, -2, -17, 6, 10, 2, '#fef08a');
        rr(c, -2, 7, 6, 10, 2, '#fef08a');
        // Headlight beams
        path([4, -15, 68, -32, 68, 32, 4, 15], 'rgba(254,240,138,0.22)');
      });
      sparkle(492, 140, 13, '#86efac');
    }
  });

  // =========================================================================
  // 3. NEON FLOW (Flow Free) — id: 'flow'
  // =========================================================================
  function createFlow(g) {
    const c = g.ctx;
    const isTimed = g.mode === 1;
    const COLORS = [
      '#ff3b6b', '#38bdf8', '#4ade80', '#facc15',
      '#c084fc', '#fb923c', '#2dd4bf', '#f472b6'
    ];
    const BTN_UNDO = { x: 642, y: 298, w: 134, h: 40 };
    const BTN_RESET = { x: 788, y: 298, w: 134, h: 40 };
    const BTN_HINT = { x: 642, y: 348, w: 280, h: 40 };
    const BTN_PREV = { x: 642, y: 398, w: 134, h: 36 };
    const BTN_NEXT = { x: 788, y: 398, w: 134, h: 36 };
    const BTN_END = { x: 642, y: 468, w: 280, h: 42 };

    let stageIdx = 0, N = 5, solPaths = [], endpoints = [], paths = [];
    let undoStack = [], activeColor = -1, drawing = false;
    let cursor = 0, kbHolding = false;
    let moves = 0, solvedBoards = new Set(), perfectFills = 0, totalScore = 0;
    let timeLeft = isTimed ? 95 : 0, elapsed = 0, celebrate = 0, t = 0, ended = false;

    const BOARD_PX = 432;
    const BX = 128, BY = 60;
    const cellSz = () => BOARD_PX / N;
    const cellXY = idx => [BX + ((idx % N) + 0.5) * cellSz(), BY + (Math.floor(idx / N) + 0.5) * cellSz()];
    const cellAt = (x, y) => {
      const s = cellSz();
      const col = Math.floor((x - BX) / s), row = Math.floor((y - BY) / s);
      return (col >= 0 && col < N && row >= 0 && row < N) ? row * N + col : -1;
    };
    const isAdj = (a, b) => Math.abs((a % N) - (b % N)) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
    const endpointColor = cell => endpoints.findIndex(([a, b]) => a === cell || b === cell);

    function clonePaths() { return paths.map(p => p.slice()); }

    function loadStage(idx) {
      stageIdx = clamp(idx, 0, DS.FLOW_BOARDS.length - 1);
      const raw = DS.FLOW_BOARDS[stageIdx];
      N = raw[0];
      solPaths = raw[1];
      endpoints = solPaths.map(p => [p[0], p[p.length - 1]]);
      paths = solPaths.map(() => []);
      undoStack = [];
      activeColor = -1;
      drawing = false;
      kbHolding = false;
      cursor = endpoints[0][0];
      moves = 0;
      celebrate = 0;
    }

    function isColorDone(ci) {
      const p = paths[ci];
      if (!p || p.length < 2) return false;
      const [a, b] = endpoints[ci];
      return (p[0] === a && p[p.length - 1] === b) || (p[0] === b && p[p.length - 1] === a);
    }

    function boardStats() {
      let connected = 0;
      const occ = new Set();
      for (let i = 0; i < endpoints.length; i++) {
        if (isColorDone(i)) connected++;
        occ.add(endpoints[i][0]);
        occ.add(endpoints[i][1]);
        for (const cell of paths[i]) occ.add(cell);
      }
      return { connected, total: endpoints.length, pct: Math.round((occ.size / (N * N)) * 100), filledCells: occ.size };
    }

    function pushUndo() {
      undoStack.push(clonePaths());
      if (undoStack.length > 60) undoStack.shift();
    }

    function startPipeAt(cell) {
      const ep = endpointColor(cell);
      if (ep >= 0) {
        pushUndo();
        activeColor = ep;
        paths[ep] = [cell];
        moves++;
        g.fx('click');
        tone(g, 58 + ep * 3, 0.06, 'sine', 0.12);
        return true;
      }
      // Or pick up from an existing pipe cell
      for (let i = 0; i < paths.length; i++) {
        const pos = paths[i].indexOf(cell);
        if (pos >= 0) {
          pushUndo();
          activeColor = i;
          paths[i] = paths[i].slice(0, pos + 1);
          g.fx('tap');
          return true;
        }
      }
      return false;
    }

    function extendPipeTo(cell) {
      if (activeColor < 0 || cell < 0) return;
      const p = paths[activeColor];
      if (!p.length) return;
      const last = p[p.length - 1];
      if (cell === last) return;

      // Backtrack along own pipe?
      const ownIdx = p.indexOf(cell);
      if (ownIdx >= 0) {
        paths[activeColor] = p.slice(0, ownIdx + 1);
        g.fx('tap');
        return;
      }
      // If pipe already connected both endpoints, stop extending beyond second endpoint
      if (isColorDone(activeColor)) return;
      if (!isAdj(last, cell)) return;

      // Cannot enter another color's endpoint dot!
      const ep = endpointColor(cell);
      if (ep >= 0 && ep !== activeColor) return;

      // Crossing another color's pipe cleanly truncates it right before this cell!
      for (let i = 0; i < paths.length; i++) {
        if (i === activeColor) continue;
        const cutAt = paths[i].indexOf(cell);
        if (cutAt >= 0) {
          paths[i] = paths[i].slice(0, cutAt);
          const [px, py] = cellXY(cell);
          g.burst(px, py, COLORS[i % COLORS.length], 6);
          g.fx('tap');
        }
      }

      p.push(cell);
      const [px, py] = cellXY(cell);
      const penta = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
      if (ep === activeColor) {
        g.fx('score');
        const root = 64 + (activeColor % 6) * 2;
        chime(g, [root, root + 4, root + 7], 0.22, 'triangle', 0.2);
        g.burst(px, py, COLORS[activeColor % COLORS.length], 14);
        g.ring?.(px, py, COLORS[activeColor % COLORS.length], 34);
        checkSolved();
      } else {
        tone(g, penta[(p.length - 1) % penta.length], 0.045, 'sine', 0.08);
      }
    }

    function checkSolved() {
      const st = boardStats();
      if (st.connected < st.total) return;
      const perfect = st.filledCells === N * N;
      const firstClear = !solvedBoards.has(stageIdx);
      if (firstClear) {
        solvedBoards.add(stageIdx);
        if (perfect) perfectFills++;
        const pts = 180 + N * 45 + (perfect ? 250 : 0);
        totalScore += pts;
        g.score(totalScore);
        if (isTimed) timeLeft += perfect ? 20 : 14;
        g.popup(BX + BOARD_PX / 2, BY + BOARD_PX / 2 - 20, perfect ? `100% PERFECT! +${pts}` : `FLOW COMPLETE! +${pts}`, perfect ? '#facc15' : '#4ade80');
      } else {
        g.popup(BX + BOARD_PX / 2, BY + BOARD_PX / 2 - 20, perfect ? '100% PERFECT!' : 'BOARD SOLVED!', '#4ade80');
      }
      g.fx('clear');
      fanfare(g, BX + BOARD_PX / 2, BY + BOARD_PX / 2, perfect ? '#facc15' : '#38bdf8');
      for (let i = 0; i < 3; i++) g.burst(BX + 110 + i * 110, BY + 210, COLORS[i], 18);
      if (solvedBoards.size >= 3) g.medal(0);
      if (perfect && N >= 6) g.medal(1);
      if (solvedBoards.size >= 10 || (isTimed && solvedBoards.size >= 6)) g.medal(2);
      drawing = false;
      kbHolding = false;
      activeColor = -1;
      celebrate = 1.25;
    }

    function doHint() {
      if (celebrate > 0 || ended) return;
      // Pick first unsolved color and complete its exact verified path
      let target = -1;
      for (let i = 0; i < solPaths.length; i++) {
        if (!isColorDone(i)) { target = i; break; }
      }
      if (target < 0) return;
      pushUndo();
      const sp = solPaths[target].slice();
      // Truncate any overlapping pipes cleanly
      for (let i = 0; i < paths.length; i++) {
        if (i === target) continue;
        for (const cCell of sp) {
          const idx = paths[i].indexOf(cCell);
          if (idx >= 0) paths[i] = paths[i].slice(0, idx);
        }
      }
      paths[target] = sp;
      const [px, py] = cellXY(sp[Math.floor(sp.length / 2)]);
      g.burst(px, py, COLORS[target % COLORS.length], 14);
      g.ring?.(px, py, COLORS[target % COLORS.length], 40);
      chime(g, [67, 71, 74], 0.2, 'triangle', 0.18);
      g.popup(px, py - 18, 'PIPE HINT!', '#facc15');
      g.fx('score');
      checkSolved();
    }

    loadStage(0);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        elapsed += dt;
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) {
            if (stageIdx + 1 < DS.FLOW_BOARDS.length) loadStage(stageIdx + 1);
            else if (isTimed) loadStage(0);
            else {
              ended = true;
              g.over('All 24 Flows Complete!', `Solved ${solvedBoards.size}/24 · ${perfectFills} Perfect 100% fills`);
            }
          }
          return;
        }
        if (isTimed) {
          timeLeft -= dt;
          if (timeLeft <= 0) {
            timeLeft = 0;
            ended = true;
            g.over("Time's Up!", `Completed ${solvedBoards.size} neon circuits · ${perfectFills} Perfect fills`);
          }
        }
      },

      draw() {
        bgStudio(c, '#121833', '#050812', 'rgba(56,189,248,0.05)');
        const s = cellSz();
        const st = boardStats();

        // Board outer glowing frame
        rr(c, BX - 12, BY - 12, BOARD_PX + 24, BOARD_PX + 24, 18, '#070b17', 'rgba(56,189,248,0.28)', 2);

        // Cells & tinted filled backdrop
        const cellOwner = new Int8Array(N * N).fill(-1);
        for (let i = 0; i < paths.length; i++) {
          for (const cell of paths[i]) cellOwner[cell] = i;
        }
        for (let r = 0; r < N; r++) {
          for (let col = 0; col < N; col++) {
            const idx = r * N + col;
            const x = BX + col * s, y = BY + r * s;
            const own = cellOwner[idx];
            c.fillStyle = own >= 0 ? COLORS[own % COLORS.length] + '22' : '#0b1224';
            c.fillRect(x + 1, y + 1, s - 2, s - 2);
            c.strokeStyle = 'rgba(148,163,184,0.16)';
            c.lineWidth = 1;
            c.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
          }
        }

        // Draw luminous neon pipes + traveling energy pulses along completed circuits!
        c.lineCap = 'round';
        c.lineJoin = 'round';
        for (let i = 0; i < paths.length; i++) {
          const p = paths[i];
          if (p.length < 2) continue;
          const col = COLORS[i % COLORS.length];
          const done = isColorDone(i);
          // Outer bloom
          c.beginPath();
          for (let k = 0; k < p.length; k++) {
            const [px, py] = cellXY(p[k]);
            if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.strokeStyle = col + (done ? '58' : '44');
          c.lineWidth = s * (done ? 0.48 : 0.44);
          c.stroke();
          // Main neon tube
          c.strokeStyle = col;
          c.lineWidth = s * 0.28;
          c.stroke();
          // Inner luminous core
          c.strokeStyle = 'rgba(255,255,255,0.72)';
          c.lineWidth = Math.max(3, s * 0.08);
          c.stroke();

          // Traveling plasma energy orbs along live completed pipes
          if (done) {
            const segs = p.length - 1;
            const pos = ((t * 2.4 + i * 0.7) % segs);
            const idx = Math.floor(pos);
            const frac = pos - idx;
            const [ax, ay] = cellXY(p[idx]);
            const [bx, by] = cellXY(p[idx + 1]);
            const ox = ax + (bx - ax) * frac, oy = ay + (by - ay) * frac;
            const og = c.createRadialGradient(ox, oy, 1, ox, oy, s * 0.24);
            og.addColorStop(0, '#ffffff');
            og.addColorStop(0.5, col + 'cc');
            og.addColorStop(1, col + '00');
            c.fillStyle = og;
            c.beginPath(); c.arc(ox, oy, s * 0.24, 0, TAU); c.fill();
          }
        }

        // Draw luminous dot pairs
        const dotR = s * 0.30;
        for (let i = 0; i < endpoints.length; i++) {
          const col = COLORS[i % COLORS.length];
          const done = isColorDone(i);
          for (const cell of endpoints[i]) {
            const [px, py] = cellXY(cell);
            const gg = c.createRadialGradient(px, py, 2, px, py, dotR * 1.75);
            gg.addColorStop(0, col + (done ? '99' : '66'));
            gg.addColorStop(1, col + '00');
            c.fillStyle = gg;
            c.beginPath(); c.arc(px, py, dotR * 1.75, 0, TAU); c.fill();

            c.beginPath(); c.arc(px, py, dotR, 0, TAU);
            c.fillStyle = col; c.fill();
            c.lineWidth = done ? 2.8 : 1.8;
            c.strokeStyle = done ? '#ffffff' : 'rgba(255,255,255,0.55)';
            c.stroke();

            // Specular highlight orb
            c.beginPath(); c.arc(px - dotR * 0.28, py - dotR * 0.28, dotR * 0.28, 0, TAU);
            c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();

            if (done) {
              drawStar5(c, px, py, dotR * 0.44, '#ffffff');
            }
          }
        }

        // Keyboard cursor highlight
        const [curX, curY] = cellXY(cursor);
        rr(c, curX - s * 0.46, curY - s * 0.46, s * 0.92, s * 0.92, 8, null,
          kbHolding && activeColor >= 0 ? COLORS[activeColor % COLORS.length] : 'rgba(255,255,255,0.5)', kbHolding ? 3 : 1.5);

        // Header & footer
        txt(c, `CIRCUIT #${stageIdx + 1} / ${DS.FLOW_BOARDS.length} · ${N}×${N} GRID`, BX + BOARD_PX / 2, 28, 18, '#f8fafc', 'center', 800);
        txt(c, 'Connect every matching dot pair · Fill 100% of tiles for Perfect Star Bonus!', BX + BOARD_PX / 2, 514, 13, '#94a3b8', 'center', 600);

        // Right HUD Panel
        rr(c, 624, 48, 316, 476, 18, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, isTimed ? 'TIMED FLOW' : 'NEON FLOW', 782, 78, 16, '#38bdf8', 'center', 800);

        // Timer / Stage box
        rr(c, 642, 98, 280, 62, 12, 'rgba(15,23,42,0.85)', isTimed && timeLeft < 15 ? '#ef4444' : 'rgba(255,255,255,0.1)', 1.2);
        txt(c, isTimed ? 'TIME LEFT' : 'SOLVED', 710, 118, 11, '#94a3b8', 'center', 700);
        txt(c, isTimed ? fmtTime(Math.ceil(timeLeft)) : `${solvedBoards.size}/${DS.FLOW_BOARDS.length}`, 710, 142, 22,
          isTimed && timeLeft < 15 ? '#ef4444' : '#f8fafc', 'center', 900);
        txt(c, 'MOVES', 852, 118, 11, '#94a3b8', 'center', 700);
        txt(c, String(moves), 852, 142, 22, '#facc15', 'center', 900);

        // Live Pipes Connected + Board Filled % Meters
        rr(c, 642, 170, 280, 116, 12, 'rgba(15,23,42,0.85)', 'rgba(255,255,255,0.1)', 1);
        txt(c, `Pipes Connected: ${st.connected} / ${st.total}`, 658, 194, 14, '#e2e8f0', 'left', 700);
        const hkit = hudKit(c);
        hkit.bar(658, 208, 248, 12, st.connected / Math.max(1, st.total), '#38bdf8');
        txt(c, `Board Filled: ${st.pct}%`, 658, 242, 14, st.pct === 100 ? '#facc15' : '#e2e8f0', 'left', 700);
        hkit.bar(658, 256, 248, 12, st.pct / 100, st.pct === 100 ? '#facc15' : '#4ade80');

        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length, size: 14 });
        studioBtn(c, BTN_RESET, 'Clear (X)', { size: 14 });
        studioBtn(c, BTN_HINT, 'Complete 1 Pipe (H)', { accent: '#facc15', size: 14 });
        studioBtn(c, BTN_PREV, '◀ Prev Grid', { disabled: stageIdx === 0, size: 13 });
        studioBtn(c, BTN_NEXT, 'Next Grid ▶', { disabled: stageIdx >= DS.FLOW_BOARDS.length - 1, size: 13 });

        txt(c, `Perfect 100% Stars: ★ ${perfectFills}`, 782, 450, 13, '#facc15', 'center', 700);
        studioBtn(c, BTN_END, solvedBoards.size > 0 ? 'Bank Score & Finish' : 'End Run', {
          active: solvedBoards.size > 0, accent: '#4ade80', size: 15
        });
      },

      key(code) {
        if (ended || celebrate > 0) return;
        if (code === 'KeyZ') {
          if (undoStack.length) { paths = undoStack.pop(); activeColor = -1; kbHolding = false; g.fx('tap'); }
          return;
        }
        if (code === 'KeyX') { loadStage(stageIdx); g.fx('click'); return; }
        if (code === 'KeyH') { doHint(); return; }
        if (code.startsWith('Digit')) {
          const num = parseInt(code.slice(5), 10) - 1;
          if (num >= 0 && num < endpoints.length) {
            cursor = endpoints[num][0];
            kbHolding = false; activeColor = -1;
            g.fx('click');
          }
          return;
        }
        if (code === 'Space' || code === 'Enter') {
          if (kbHolding) { kbHolding = false; activeColor = -1; g.fx('tap'); }
          else if (startPipeAt(cursor)) { kbHolding = true; }
          return;
        }
        const row = Math.floor(cursor / N), col = cursor % N;
        let nr = row, nc = col;
        if (code === 'ArrowUp' || code === 'KeyW') nr = Math.max(0, row - 1);
        else if (code === 'ArrowDown' || code === 'KeyS') nr = Math.min(N - 1, row + 1);
        else if (code === 'ArrowLeft' || code === 'KeyA') nc = Math.max(0, col - 1);
        else if (code === 'ArrowRight' || code === 'KeyD') nc = Math.min(N - 1, col + 1);
        else return;
        const nxt = nr * N + nc;
        if (nxt !== cursor) {
          cursor = nxt;
          if (kbHolding) extendPipeTo(cursor);
        }
      },

      pointer(type, x, y) {
        if (ended || celebrate > 0) return;
        if (type === 'down') {
          if (hitRect(x, y, BTN_UNDO) && undoStack.length) { this.key('KeyZ'); return; }
          if (hitRect(x, y, BTN_RESET)) { loadStage(stageIdx); g.fx('click'); return; }
          if (hitRect(x, y, BTN_HINT)) { doHint(); return; }
          if (hitRect(x, y, BTN_PREV) && stageIdx > 0) { loadStage(stageIdx - 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_NEXT) && stageIdx + 1 < DS.FLOW_BOARDS.length) { loadStage(stageIdx + 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_END)) {
            ended = true;
            g.over('Neon Flow Complete', `Cleared ${solvedBoards.size} circuits · ${perfectFills} Perfect 100% fills`);
            return;
          }
          const cell = cellAt(x, y);
          if (cell >= 0) {
            cursor = cell;
            kbHolding = false;
            if (startPipeAt(cell)) drawing = true;
          }
        } else if (type === 'move' && drawing) {
          const cell = cellAt(x, y);
          if (cell >= 0) { cursor = cell; extendPipeTo(cell); }
        } else if (type === 'up') {
          drawing = false;
          activeColor = -1;
        }
      }
    };
  }

  registerGame({
    id: 'flow',
    title: 'Neon Flow',
    cat: 'Puzzle',
    counterpart: 'Flow Free',
    create: createFlow,
    description: 'Link luminous neon dot pairs across 5×5 to 8×8 dark grids without crossing pipes. Fill 100% of the board for the Perfect Star bonus!',
    guide: 'Drag dot|Draw neon pipe,Arrows|Move cursor,Space|Start / drop pipe,1–8|Jump to color,Z|Undo,H|Pipe hint,X|Clear grid',
    modes: ['Relaxed 5×5–8×8', 'Timed Flow'],
    modeDetails: [
      '24 guaranteed 100%-fillable boards escalating smoothly from 5×5 up to 8×8.',
      'Race a 95-second circuit clock — every solved board adds bonus time (+20s for 100% fill)!'
    ],
    mastery: [
      'Trace edge-hugging pairs around the outer rim first — corners almost always force a unique turn.',
      'Solve 3 Neon Flow circuits',
      'Achieve a 100% Perfect Fill on a 6×6 or larger board',
      'Solve 10 boards in Relaxed mode or 6 in Timed Flow'
    ],
    playTips: 'Drag from either endpoint to draw a glowing neon pipe. Crossing another pipe cleanly trims it, and backtracking along your own pipe erases step-by-step. Watch the Board Filled % meter to claim the 100% Perfect Star bonus.',
    aliases: 'flow free neon pipes connect dots link color lines numberlink puzzle',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, dot, line, sparkle, float, rr } = h;
      sky('#070b18', '#111a38', '#060913');
      glow(210, 140, 140, '#ff3b6b44');
      glow(395, 190, 145, '#38bdf844');
      const gx = 164, gy = 34, s = 54;
      rr(c, gx - 10, gy - 10, s * 5 + 20, s * 5 + 20, 18, '#080e1f', '#38bdf866', 2);
      for (let i = 0; i <= 5; i++) {
        line(gx + i * s, gy, gx + i * s, gy + s * 5, 'rgba(148,163,184,0.16)', 1.2);
        line(gx, gy + i * s, gx + s * 5, gy + i * s, 'rgba(148,163,184,0.16)', 1.2);
      }
      const pt = (col, row) => [gx + (col + 0.5) * s, gy + (row + 0.5) * s];
      const pipes = [
        { col: '#ff3b6b', cells: [[0,0],[0,1],[0,2],[1,2],[2,2]] },
        { col: '#38bdf8', cells: [[1,0],[2,0],[3,0],[4,0],[4,1],[4,2]] },
        { col: '#4ade80', cells: [[1,1],[2,1],[3,1],[3,2],[3,3],[3,4]] },
        { col: '#facc15', cells: [[0,3],[0,4],[1,4],[2,4],[2,3],[1,3]] }
      ];
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const p of pipes) {
        c.beginPath();
        p.cells.forEach(([cc, rr2], k) => {
          const [px, py] = pt(cc, rr2);
          if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
        });
        c.strokeStyle = p.col + '55'; c.lineWidth = 24; c.stroke();
        c.strokeStyle = p.col; c.lineWidth = 14; c.stroke();
        c.strokeStyle = '#ffffffaa'; c.lineWidth = 4; c.stroke();
        for (const end of [p.cells[0], p.cells[p.cells.length - 1]]) {
          const [px, py] = pt(end[0], end[1]);
          glow(px, py, 26, p.col + '88');
          dot(px, py, 16, p.col);
          dot(px - 4, py - 4, 4.5, '#ffffffaa');
        }
      }
      sparkle(465, 92 + float * 5, 14, '#38bdf8');
      sparkle(115, 232 - float * 4, 12, '#facc15');
    }
  });

  // =========================================================================
  // 4. CANDY SNIP (Cut the Rope) — id: 'cutrope'
  // =========================================================================
  function createCutRope(g) {
    const c = g.ctx;
    const isStarMastery = g.mode === 1;
    const BTN_RETRY = { x: 778, y: 18, w: 78, h: 34 };
    const BTN_NEXT = { x: 864, y: 18, w: 78, h: 34 };
    const BTN_PREV = { x: 692, y: 18, w: 78, h: 34 };

    let stageIdx = 0, candy = null, ropes = [], cutPieces = [];
    let stars = [], bubbles = [], bumpers = [], puffs = [], spikes = [];
    let monster = [480, 456], bestStars = Array(DS.ROPES.length).fill(0);
    let levelsFed = new Set(), totalScore = 0;
    let sliceTrail = [], slicing = false, lastPt = null;
    let stateTimer = 0, levelState = 'play', chomp = 0, windFx = [], t = 0, ended = false;
    let candyAngle = 0;

    function segIntersects(x1, y1, x2, y2, x3, y3, x4, y4) {
      const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
      if (Math.abs(d) < 1e-6) return false;
      const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
      const v = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d;
      return u >= 0 && u <= 1 && v >= 0 && v <= 1;
    }

    function loadLevel(idx) {
      stageIdx = clamp(idx, 0, DS.ROPES.length - 1);
      const lvl = DS.ROPES[stageIdx];
      candy = { x: lvl.candy[0], y: lvl.candy[1], ox: lvl.candy[0], oy: lvl.candy[1], r: 17, bubble: false };
      ropes = lvl.ropes.map(([ax, ay, len], i) => {
        const segs = Math.max(6, Math.round(len / 18));
        const pts = [];
        for (let k = 0; k <= segs; k++) {
          const f = k / segs;
          const px = ax + (candy.x - ax) * f;
          const py = ay + (candy.y - ay) * f;
          pts.push({ x: px, y: py, ox: px, oy: py });
        }
        return { id: i, ax, ay, len, segLen: len / segs, pts, cut: false };
      });
      cutPieces = [];
      stars = lvl.stars.map(([x, y]) => ({ x, y, got: false, pulse: rand(0, TAU) }));
      bubbles = (lvl.bubbles || []).map(([x, y]) => ({ x, y, active: true }));
      bumpers = (lvl.bumpers || []).map(([x, y, nx, ny, w]) => {
        const m = Math.hypot(nx, ny) || 1;
        return { x, y, nx: nx / m, ny: ny / m, w: w || 92, bounce: 0 };
      });
      puffs = (lvl.puffs || []).map(([x, y, dx, dy]) => ({ x, y, dx, dy, sq: 0 }));
      spikes = (lvl.spikes || []).map(([x, y, w, h]) => ({ x, y, w, h }));
      monster = lvl.monster.slice();
      sliceTrail = [];
      windFx = [];
      levelState = 'play';
      stateTimer = 0;
      chomp = 0;
      candyAngle = 0;
    }

    function cutRope(rp, splitIdx = -1) {
      if (!rp || rp.cut) return;
      rp.cut = true;
      const mid = splitIdx >= 0 ? splitIdx : Math.floor(rp.pts.length / 2);
      const mp = rp.pts[mid];
      g.fx('shoot');
      tone(g, 74, 0.05, 'triangle', 0.12);
      g.burst(mp.x, mp.y, '#fef08a', 10);
      // Spawn fluttering cut halves
      cutPieces.push({ pts: rp.pts.slice(0, mid + 1).map(p => ({ ...p })), anchor: true, life: 0.9 });
      cutPieces.push({ pts: rp.pts.slice(mid).map(p => ({ ...p })), anchor: false, life: 0.7 });
    }

    function popBubble() {
      if (!candy.bubble || levelState !== 'play') return;
      candy.bubble = false;
      g.fx('click');
      tone(g, 82, 0.07, 'sine', 0.15);
      g.burst(candy.x, candy.y, '#7dd3fc', 16);
      g.ring?.(candy.x, candy.y, '#bae6fd', 42);
    }

    function triggerPuff(pf) {
      if (levelState !== 'play') return;
      pf.sq = 1;
      const dt = 1 / 120;
      candy.ox -= pf.dx * dt * 2.1;
      candy.oy -= pf.dy * dt * 2.1;
      g.fx('jump');
      tone(g, 54, 0.08, 'sine', 0.11);
      const m = Math.hypot(pf.dx, pf.dy) || 1;
      const ux = pf.dx / m, uy = pf.dy / m;
      for (let i = 0; i < 6; i++) {
        windFx.push({
          x: pf.x + ux * 22 + rand(-10, 10),
          y: pf.y + uy * 22 + rand(-10, 10),
          vx: ux * rand(210, 340),
          vy: uy * rand(210, 340),
          life: 0.45
        });
      }
    }

    function totalStarsEarned() { return bestStars.reduce((a, b) => a + b, 0); }

    loadLevel(0);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        // Fade slice trail & wind particles
        for (let i = sliceTrail.length - 1; i >= 0; i--) {
          if ((sliceTrail[i].life -= dt) <= 0) sliceTrail.splice(i, 1);
        }
        for (let i = windFx.length - 1; i >= 0; i--) {
          const w = windFx[i];
          w.x += w.vx * dt; w.y += w.vy * dt;
          if ((w.life -= dt) <= 0) windFx.splice(i, 1);
        }
        for (const bp of bumpers) bp.bounce = Math.max(0, bp.bounce - dt * 5);
        for (const pf of puffs) pf.sq = Math.max(0, pf.sq - dt * 5);
        for (let i = cutPieces.length - 1; i >= 0; i--) {
          const cp = cutPieces[i];
          cp.life -= dt;
          if (cp.life <= 0) { cutPieces.splice(i, 1); continue; }
          for (let k = cp.anchor ? 1 : 0; k < cp.pts.length; k++) {
            const p = cp.pts[k];
            const vx = (p.x - p.ox) * 0.96, vy = (p.y - p.oy) * 0.96;
            p.ox = p.x; p.oy = p.y;
            p.x += vx; p.y += vy + 520 * dt * dt;
          }
        }

        if (levelState !== 'play') {
          stateTimer -= dt;
          if (levelState === 'won') chomp += dt * 12;
          if (stateTimer <= 0) {
            if (levelState === 'won') {
              if (stageIdx + 1 < DS.ROPES.length) loadLevel(stageIdx + 1);
              else {
                ended = true;
                g.over('All 12 Candy Boxes Cleared!', `Collected ${totalStarsEarned()}/36 gold stars!`);
              }
            } else {
              loadLevel(stageIdx);
            }
          }
          return;
        }

        // Exact verified Verlet integration
        const grav = candy.bubble ? -195 : 640;
        const damp = candy.bubble ? 0.992 : 0.9985;
        const vx = (candy.x - candy.ox) * damp;
        const vy = (candy.y - candy.oy) * damp;
        candy.ox = candy.x;
        candy.oy = candy.y;
        candy.x += vx;
        candy.y += vy + grav * dt * dt;
        candyAngle += vx * 0.055;

        for (const rp of ropes) {
          if (rp.cut) continue;
          for (let i = 1; i < rp.pts.length - 1; i++) {
            const p = rp.pts[i];
            const rvx = (p.x - p.ox) * 0.99, rvy = (p.y - p.oy) * 0.99;
            p.ox = p.x; p.oy = p.y;
            p.x += rvx; p.y += rvy + 520 * dt * dt;
          }
        }

        for (let it = 0; it < 14; it++) {
          for (const rp of ropes) {
            if (rp.cut) continue;
            rp.pts[0].x = rp.ax; rp.pts[0].y = rp.ay;
            const last = rp.pts.length - 1;
            rp.pts[last].x = candy.x; rp.pts[last].y = candy.y;
            for (let i = 0; i < last; i++) {
              const p1 = rp.pts[i], p2 = rp.pts[i + 1];
              const dx = p2.x - p1.x, dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 0.0001;
              if (dist > rp.segLen) {
                const diff = (dist - rp.segLen) / dist;
                const w1 = i === 0 ? 0 : (i + 1 === last ? 0.72 : 0.5);
                const w2 = i === 0 ? 1 : (i + 1 === last ? 0.28 : 0.5);
                p1.x += dx * diff * w1; p1.y += dy * diff * w1;
                p2.x -= dx * diff * w2; p2.y -= dy * diff * w2;
              }
            }
            candy.x = rp.pts[last].x; candy.y = rp.pts[last].y;
          }
        }

        // Bouncy angled bumpers
        for (const bp of bumpers) {
          const tx = -bp.ny, ty = bp.nx;
          const rx = candy.x - bp.x, ry = candy.y - bp.y;
          const along = rx * tx + ry * ty;
          const perp = rx * bp.nx + ry * bp.ny;
          if (Math.abs(along) <= bp.w * 0.5 + candy.r * 0.6 && Math.abs(perp) < candy.r + 8) {
            const cvx = candy.x - candy.ox, cvy = candy.y - candy.oy;
            const vn = cvx * bp.nx + cvy * bp.ny;
            if (vn < 0) {
              const push = (candy.r + 8) - Math.abs(perp);
              candy.x += bp.nx * push; candy.y += bp.ny * push;
              candy.ox = candy.x - (cvx - 1.82 * vn * bp.nx);
              candy.oy = candy.y - (cvy - 1.82 * vn * bp.ny);
              bp.bounce = 1;
              g.fx('jump');
              tone(g, 66, 0.09, 'sine', 0.14);
              g.burst(candy.x, candy.y, '#38bdf8', 10);
            }
          }
        }

        // Soap bubbles
        if (!candy.bubble) {
          for (const b of bubbles) {
            if (b.active && Math.hypot(candy.x - b.x, candy.y - b.y) < 36) {
              b.active = false;
              candy.bubble = true;
              candy.ox = candy.x - (candy.x - candy.ox) * 0.25;
              candy.oy = candy.y - (candy.y - candy.oy) * 0.25;
              g.fx('score');
              tone(g, 76, 0.1, 'sine', 0.14);
              g.ring?.(candy.x, candy.y, '#bae6fd', 38);
            }
          }
        }

        // Gold stars
        let gotCount = 0;
        for (const s of stars) {
          if (s.got) { gotCount++; continue; }
          if (Math.hypot(candy.x - s.x, candy.y - s.y) < 36) {
            s.got = true;
            gotCount++;
            g.fx('score');
            const starChords = [[67, 71, 74], [72, 76, 79], [76, 79, 84]];
            chime(g, starChords[Math.min(2, gotCount - 1)], 0.24, 'triangle', 0.22);
            g.burst(s.x, s.y, '#facc15', 18);
            g.ring?.(s.x, s.y, '#fef08a', 42);
            g.popup(s.x, s.y - 20, '★', '#facc15');
          }
        }

        // Spikes
        for (const sp of spikes) {
          if (candy.x + candy.r - 4 > sp.x && candy.x - candy.r + 4 < sp.x + sp.w &&
              candy.y + candy.r - 4 > sp.y && candy.y - candy.r + 4 < sp.y + sp.h) {
            levelState = 'lost';
            stateTimer = 0.72;
            g.fx('boom');
            g.shake(6);
            g.burst(candy.x, candy.y, '#ef4444', 20);
            g.popup(candy.x, candy.y - 24, 'CRUNCHED!', '#fb7185');
            return;
          }
        }

        // Monster catch!
        if (Math.hypot(candy.x - monster[0], candy.y - monster[1]) < 42) {
          const stGot = stars.filter(s => s.got).length;
          if (isStarMastery && stGot < 2) {
            levelState = 'lost';
            stateTimer = 0.95;
            g.fx('hit');
            g.popup(monster[0], monster[1] - 48, 'NEED 2+ ★ IN MASTERY!', '#facc15');
            return;
          }
          levelState = 'won';
          stateTimer = 1.25;
          const prevBest = bestStars[stageIdx];
          if (stGot > prevBest) bestStars[stageIdx] = stGot;
          const isNew = !levelsFed.has(stageIdx);
          levelsFed.add(stageIdx);
          const pts = (isNew ? 220 : 0) + Math.max(0, stGot - prevBest) * 140 + (isNew ? stGot * 100 : 0);
          if (pts > 0) { totalScore += pts; g.score(totalScore); }
          g.fx('clear');
          fanfare(g, monster[0], monster[1], '#4ade80');
          g.burst(monster[0], monster[1], '#4ade80', 26);
          g.burst(monster[0], monster[1], '#facc15', 20);
          g.popup(monster[0], monster[1] - 54, `YUM! ${'★'.repeat(stGot)}${pts ? ' +' + pts : ''}`, '#4ade80');
          if (levelsFed.size >= 3) g.medal(0);
          if (bestStars.filter(x => x === 3).length >= 5) g.medal(1);
          if (levelsFed.size >= DS.ROPES.length || totalStarsEarned() >= 27) g.medal(2);
          return;
        }

        // Out of bounds
        if (candy.y > 565 || candy.y < -55 || candy.x < -30 || candy.x > 990) {
          levelState = 'lost';
          stateTimer = 0.65;
          g.fx('hit');
          g.popup(clamp(candy.x, 120, 840), clamp(candy.y, 80, 480), 'MISSED!', '#fb7185');
        }
      },

      draw() {
        // Warm cardboard toybox studio backdrop
        const bg = c.createRadialGradient(480, 260, 40, 480, 270, 580);
        bg.addColorStop(0, '#3a2c22');
        bg.addColorStop(1, '#1a130e');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);
        // Subtle stitched box grid lines
        c.strokeStyle = 'rgba(255,220,175,0.05)';
        c.lineWidth = 1;
        for (let x = 40; x < 960; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke(); }
        for (let y = 40; y < 540; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }

        // Top HUD bar
        rr(c, 16, 12, 928, 46, 14, 'rgba(18,13,10,0.85)', 'rgba(250,204,21,0.22)', 1.3);
        const lvl = DS.ROPES[stageIdx];
        txt(c, `BOX ${stageIdx + 1}/12 · ${lvl.name.toUpperCase()}`, 34, 35, 16, '#fef08a', 'left', 800);
        // Live stars for current box
        for (let i = 0; i < 3; i++) {
          const got = stars[i]?.got;
          drawStar5(c, 360 + i * 32, 35, 12, got ? '#facc15' : '#2c221b', got ? '#fff' : '#6b5344', 1.3);
        }
        txt(c, `TOTAL ★ ${totalStarsEarned()}/36`, 520, 35, 15, '#facc15', 'center', 800);
        studioBtn(c, BTN_PREV, '◀ Prev', { disabled: stageIdx === 0, size: 12 });
        studioBtn(c, BTN_RETRY, 'Retry (X)', { size: 12 });
        studioBtn(c, BTN_NEXT, 'Next ▶', { disabled: stageIdx >= DS.ROPES.length - 1, size: 12 });

        // Spikes
        for (const sp of spikes) {
          rr(c, sp.x, sp.y, sp.w, sp.h, 4, '#334155', '#94a3b8', 1.2);
          const horiz = sp.w >= sp.h;
          const cnt = Math.max(3, Math.floor((horiz ? sp.w : sp.h) / 16));
          c.fillStyle = '#ef4444';
          for (let i = 0; i < cnt; i++) {
            c.beginPath();
            if (horiz) {
              const sx = sp.x + (i / cnt) * sp.w, sw = sp.w / cnt;
              c.moveTo(sx + 1, sp.y); c.lineTo(sx + sw / 2, sp.y - 10); c.lineTo(sx + sw - 1, sp.y);
            } else {
              const sy = sp.y + (i / cnt) * sp.h, sh = sp.h / cnt;
              c.moveTo(sp.x, sy + 1); c.lineTo(sp.x - 10, sy + sh / 2); c.lineTo(sp.x, sy + sh - 1);
            }
            c.closePath(); c.fill();
          }
        }

        // Bouncy bumpers
        for (const bp of bumpers) {
          c.save();
          c.translate(bp.x, bp.y);
          c.rotate(Math.atan2(bp.nx, -bp.ny));
          const sc = 1 + bp.bounce * 0.14;
          c.scale(sc, 1 / sc);
          rr(c, -bp.w / 2, -9, bp.w, 18, 9, '#0284c7', '#7dd3fc', 2.2);
          rr(c, -bp.w / 2 + 8, -5, bp.w - 16, 5, 3, '#bae6fd');
          c.restore();
        }

        // Air puffs (clickable bellows!)
        for (const pf of puffs) {
          c.save();
          c.translate(pf.x, pf.y);
          c.rotate(Math.atan2(pf.dy, pf.dx));
          const sc = 1 - pf.sq * 0.22;
          c.scale(sc, 1 + pf.sq * 0.16);
          rr(c, -26, -20, 44, 40, 14, '#0ea5e9', '#bae6fd', 2.2);
          rr(c, 16, -9, 14, 18, 5, '#38bdf8', '#e0f2fe', 1.6);
          txt(c, 'PUFF', -4, 1, 10, '#061524', 'center', 900);
          c.restore();
          txt(c, 'Click / Space', pf.x, pf.y + 34, 11, '#7dd3fc', 'center', 700);
        }

        // Wind puff particles
        for (const w of windFx) {
          c.strokeStyle = `rgba(186,230,253,${clamp(w.life * 2, 0, 1).toFixed(2)})`;
          c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x - w.vx * 0.05, w.y - w.vy * 0.05); c.stroke();
        }

        // Floating Iridescent Soap Bubbles
        for (const b of bubbles) {
          if (!b.active) continue;
          const by = b.y + Math.sin(t * 3.5 + b.x) * 4;
          c.beginPath(); c.arc(b.x, by, 28, 0, TAU);
          c.fillStyle = 'rgba(125,211,252,0.22)'; c.fill();
          c.strokeStyle = 'rgba(186,230,253,0.88)'; c.lineWidth = 2.2; c.stroke();
          // Iridescent pink/gold rim shimmer arc
          c.beginPath(); c.arc(b.x, by, 25, t * 1.4, t * 1.4 + 1.3);
          c.strokeStyle = 'rgba(244,114,182,0.55)'; c.lineWidth = 2.4; c.stroke();
          c.beginPath(); c.arc(b.x - 9, by - 9, 7, 0, TAU);
          c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill();
        }

        // Gold floating stars
        for (const s of stars) {
          if (s.got) continue;
          const sy = s.y + Math.sin(t * 4 + s.pulse) * 4;
          const gg = c.createRadialGradient(s.x, sy, 2, s.x, sy, 28);
          gg.addColorStop(0, 'rgba(250,204,21,0.45)');
          gg.addColorStop(1, 'rgba(250,204,21,0)');
          c.fillStyle = gg;
          c.beginPath(); c.arc(s.x, sy, 28, 0, TAU); c.fill();
          drawStar5(c, s.x, sy, 16, '#facc15', '#fef08a', 2, -PI / 2 + Math.sin(t * 2 + s.pulse) * 0.14);
        }

        // Wooden perch + Cute Expressive Green Critter (anticipation wiggle + joyful victory bounce!)
        const [mx, my] = monster;
        rr(c, mx - 46, my + 24, 92, 16, 6, '#7c4a21', '#d99b52', 1.6);
        const distToCandy = Math.hypot(candy.x - mx, candy.y - my);
        const excited = levelState === 'play' && distToCandy < 175;
        const hopY = levelState === 'won' ? -Math.abs(Math.sin(chomp * 0.7)) * 12 : excited ? -Math.abs(Math.sin(t * 9)) * 4 : 0;
        // Critter body
        c.save();
        c.translate(mx, my + hopY);
        const sqY = levelState === 'won' ? 1 + Math.sin(chomp) * 0.12 : excited ? 1 + Math.sin(t * 10) * 0.06 : 1 + Math.sin(t * 3) * 0.03;
        c.scale(1 / sqY, sqY);
        // Wiggling antenna nub
        const antWag = (excited || levelState === 'won') ? Math.sin(t * 18) * 6 : Math.sin(t * 3) * 2;
        c.strokeStyle = '#22c55e'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(6 + antWag * 0.5, -37, 13 + antWag, -34); c.stroke();
        c.beginPath(); c.arc(14 + antWag, -34, 4.5, 0, TAU); c.fillStyle = '#4ade80'; c.fill();
        // Rounded green critter head
        const mg = c.createRadialGradient(-8, -10, 4, 0, 0, 34);
        mg.addColorStop(0, '#86efac'); mg.addColorStop(0.55, '#22c55e'); mg.addColorStop(1, '#15803d');
        c.beginPath(); c.ellipse(0, 0, 32, 27, 0, 0, TAU);
        c.fillStyle = mg; c.fill();
        c.strokeStyle = '#14532d'; c.lineWidth = 2; c.stroke();
        // Cute rosy cheeks when excited or celebrating!
        if (excited || levelState === 'won') {
          c.fillStyle = 'rgba(251,113,133,0.42)';
          c.beginPath(); c.ellipse(-20, 4, 6, 3.5, 0, 0, TAU); c.fill();
          c.beginPath(); c.ellipse(20, 4, 6, 3.5, 0, 0, TAU); c.fill();
        }
        // Tracking eyes (happy curved eyes on win!)
        const ang = Math.atan2(candy.y - my, candy.x - mx);
        for (const ex of [-11, 11]) {
          c.beginPath(); c.arc(ex, -8, 8.5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
          c.strokeStyle = '#14532d'; c.lineWidth = 1.2; c.stroke();
          c.beginPath(); c.arc(ex + Math.cos(ang) * 3.2, -8 + Math.sin(ang) * 3.2, 4.2, 0, TAU);
          c.fillStyle = '#0f172a'; c.fill();
          c.beginPath(); c.arc(ex + Math.cos(ang) * 2 - 1.5, -9.5 + Math.sin(ang) * 2, 1.6, 0, TAU);
          c.fillStyle = '#ffffff'; c.fill();
        }
        // Mouth (open wide excitedly when candy is close, happy chomp on win)
        if (excited || levelState === 'won') {
          const openH = levelState === 'won' ? 7 + Math.abs(Math.sin(chomp)) * 7 : 13;
          c.beginPath(); c.ellipse(0, 10, 17, openH, 0, 0, TAU);
          c.fillStyle = '#7f1d1d'; c.fill();
          c.strokeStyle = '#14532d'; c.lineWidth = 1.6; c.stroke();
          // Cute triangular white teeth
          c.fillStyle = '#ffffff';
          c.beginPath(); c.moveTo(-10, 10 - openH + 1); c.lineTo(-6, 10 - openH + 7); c.lineTo(-2, 10 - openH + 1); c.fill();
          c.beginPath(); c.moveTo(2, 10 - openH + 1); c.lineTo(6, 10 - openH + 7); c.lineTo(10, 10 - openH + 1); c.fill();
        } else {
          c.strokeStyle = '#14532d'; c.lineWidth = 2.4; c.lineCap = 'round';
          c.beginPath(); c.arc(0, 6, 11, 0.15 * PI, 0.85 * PI); c.stroke();
        }
        c.restore();
        // Joyful floating celebration stars above critter on win!
        if (levelState === 'won') {
          for (let i = -1; i <= 1; i++) {
            drawStar5(c, mx + i * 26, my - 46 - Math.abs(Math.sin(chomp * 0.6 + i)) * 12, 8, '#facc15', '#ffffff', 1.2);
          }
        }

        // Cut fluttering rope halves
        for (const cp of cutPieces) {
          c.strokeStyle = `rgba(217,175,112,${clamp(cp.life * 1.4, 0, 0.85).toFixed(2)})`;
          c.lineWidth = 4; c.lineCap = 'round';
          c.beginPath();
          cp.pts.forEach((p, k) => k === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y));
          c.stroke();
        }

        // Active taut ropes + numbered brass anchor pins
        for (const rp of ropes) {
          if (!rp.cut) {
            c.strokeStyle = '#92400e'; c.lineWidth = 6.2; c.lineCap = 'round'; c.lineJoin = 'round';
            c.beginPath();
            rp.pts.forEach((p, k) => k === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y));
            c.stroke();
            c.strokeStyle = '#f5d08a'; c.lineWidth = 3.2; c.setLineDash([6, 4]);
            c.stroke();
            c.setLineDash([]);
          }
          // Brass anchor ring & key tag (1-3)
          c.beginPath(); c.arc(rp.ax, rp.ay, 12, 0, TAU);
          c.fillStyle = rp.cut ? '#3f3026' : '#d97706'; c.fill();
          c.strokeStyle = rp.cut ? '#786150' : '#fef08a'; c.lineWidth = 2.2; c.stroke();
          txt(c, String(rp.id + 1), rp.ax, rp.ay + 0.5, 11, rp.cut ? '#a8907e' : '#1c1008', 'center', 900);
        }

        // Glossy Peppermint Striped Candy
        if (levelState !== 'won') {
          c.save();
          c.translate(candy.x, candy.y);
          c.rotate(candyAngle);
          c.beginPath(); c.arc(0, 0, candy.r, 0, TAU);
          c.fillStyle = '#fff7ed'; c.fill();
          // Pinwheel red stripes
          c.save();
          c.beginPath(); c.arc(0, 0, candy.r, 0, TAU); c.clip();
          for (let i = 0; i < 6; i++) {
            const a = (i * TAU) / 6;
            c.beginPath(); c.moveTo(0, 0);
            c.arc(0, 0, candy.r + 2, a, a + PI / 6);
            c.closePath();
            c.fillStyle = '#ef4444'; c.fill();
          }
          c.restore();
          c.beginPath(); c.arc(0, 0, candy.r, 0, TAU);
          c.strokeStyle = '#991b1b'; c.lineWidth = 2; c.stroke();
          // Glossy candy shine
          c.beginPath(); c.ellipse(-5, -6, 6, 3.5, -0.5, 0, TAU);
          c.fillStyle = 'rgba(255,255,255,0.72)'; c.fill();
          c.restore();

          // Bubble encasing candy!
          if (candy.bubble) {
            c.beginPath(); c.arc(candy.x, candy.y, 29, 0, TAU);
            c.fillStyle = 'rgba(125,211,252,0.24)'; c.fill();
            c.strokeStyle = '#bae6fd'; c.lineWidth = 2.6; c.stroke();
            c.beginPath(); c.arc(candy.x - 10, candy.y - 10, 7, 0, TAU);
            c.fillStyle = 'rgba(255,255,255,0.65)'; c.fill();
            txt(c, 'POP!', candy.x, candy.y - 38, 12, '#bae6fd', 'center', 800);
          }
        }

        // Glowing snip blade trail
        if (sliceTrail.length >= 2) {
          c.lineCap = 'round';
          for (let i = 1; i < sliceTrail.length; i++) {
            const a = sliceTrail[i - 1], b = sliceTrail[i];
            const al = clamp(b.life * 4.5, 0, 1);
            c.strokeStyle = `rgba(125,211,252,${(al * 0.45).toFixed(2)})`;
            c.lineWidth = 10 * al;
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
            c.strokeStyle = `rgba(255,255,255,${al.toFixed(2)})`;
            c.lineWidth = 3.2 * al;
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          }
        }

        txt(c, 'Swipe across ropes (or press 1–3) to snip · Click bubble / puff (or Space) to activate', 480, 524, 12, '#cbb59c', 'center', 600);
      },

      key(code) {
        if (ended) return;
        if (code === 'KeyX' || code === 'KeyZ') { loadLevel(stageIdx); g.fx('click'); return; }
        if (code === 'Digit1' && ropes[0]) { cutRope(ropes[0]); return; }
        if (code === 'Digit2' && ropes[1]) { cutRope(ropes[1]); return; }
        if (code === 'Digit3' && ropes[2]) { cutRope(ropes[2]); return; }
        if (code === 'Space' || code === 'Enter') {
          if (candy.bubble) popBubble();
          else if (puffs.length) triggerPuff(puffs[0]);
          else {
            const firstLive = ropes.find(r => !r.cut);
            if (firstLive) cutRope(firstLive);
          }
          return;
        }
        if (code === 'ArrowRight' && stageIdx + 1 < DS.ROPES.length) { loadLevel(stageIdx + 1); g.fx('click'); }
        if (code === 'ArrowLeft' && stageIdx > 0) { loadLevel(stageIdx - 1); g.fx('click'); }
      },

      pointer(type, x, y) {
        if (ended) return;
        if (type === 'down') {
          if (hitRect(x, y, BTN_RETRY)) { loadLevel(stageIdx); g.fx('click'); return; }
          if (hitRect(x, y, BTN_PREV) && stageIdx > 0) { loadLevel(stageIdx - 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_NEXT) && stageIdx + 1 < DS.ROPES.length) { loadLevel(stageIdx + 1); g.fx('click'); return; }
          // Pop bubble if clicking on candy's bubble
          if (candy.bubble && Math.hypot(x - candy.x, y - candy.y) < 42) { popBubble(); return; }
          // Trigger air bellows if clicked
          for (const pf of puffs) {
            if (Math.hypot(x - pf.x, y - pf.y) < 38) { triggerPuff(pf); return; }
          }
          // Clicking directly on an anchor pin also cuts that rope!
          for (const rp of ropes) {
            if (!rp.cut && Math.hypot(x - rp.ax, y - rp.ay) < 20) { cutRope(rp, 1); return; }
          }
          slicing = true;
          lastPt = { x, y };
          sliceTrail.push({ x, y, life: 0.22 });
        } else if (type === 'move' && slicing && lastPt) {
          if (Math.hypot(x - lastPt.x, y - lastPt.y) > 4) {
            sliceTrail.push({ x, y, life: 0.22 });
            if (sliceTrail.length > 18) sliceTrail.shift();
            // Test intersection against every live rope segment!
            for (const rp of ropes) {
              if (rp.cut) continue;
              for (let i = 0; i < rp.pts.length - 1; i++) {
                const a = rp.pts[i], b = rp.pts[i + 1];
                if (segIntersects(lastPt.x, lastPt.y, x, y, a.x, a.y, b.x, b.y)) {
                  cutRope(rp, i);
                  break;
                }
              }
            }
            lastPt = { x, y };
          }
        } else if (type === 'up') {
          slicing = false;
          lastPt = null;
        }
      }
    };
  }

  registerGame({
    id: 'cutrope',
    title: 'Candy Snip',
    cat: 'Puzzle',
    counterpart: 'Cut the Rope',
    create: createCutRope,
    description: 'Slice swinging Verlet ropes to feed glossy peppermint candy to the hungry green critter while collecting all three floating gold stars!',
    guide: 'Swipe rope|Snip rope,1 2 3|Snip by pin,Click bubble / Space|Pop bubble or puff air,X|Retry box,← →|Switch box',
    modes: ['12 Box Levels', 'Star Mastery'],
    modeDetails: [
      'Play through 12 physics toyboxes introducing pendulums, soap bubbles, bouncy cushions, air bellows, and spikes.',
      'Star Mastery requires collecting at least 2 gold stars per box — chase a clean 36/36 star sweep!'
    ],
    mastery: [
      'Let the candy build pendulum momentum before snipping the second rope so it arcs cleanly through every star.',
      'Feed the critter in 3 levels',
      'Earn 3 gold stars on 5 different box levels',
      'Clear all 12 boxes or collect 27+ stars'
    ],
    playTips: 'Swipe cleanly across any rope (or press 1–3) to cut it. Tap a floating soap bubble (or press Space) to pop it right above the critter, and tap blue air bellows to puff swinging candy across gaps.',
    aliases: 'cut the rope candy snip physics pendulum om nom stars bubble rope puzzle',
    soundBank: 9,
    controller: ['Space', 'Digit1', 'Digit2', 'Digit3', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, dot, ell, line, path, place, sparkle, float, tilt, rr } = h;
      sky('#3b281c', '#261810', '#160d08');
      glow(300, 145, 165, '#facc1544');
      glow(300, 250, 125, '#4ade8044');
      // Rope anchored from top-left to swinging candy
      const cx = 300 + tilt * 14, cy = 140 + float * 5;
      line(185, 22, cx, cy, '#92400e', 7);
      line(185, 22, cx, cy, '#f5d08a', 3);
      dot(185, 22, 13, '#d97706'); dot(185, 22, 7, '#fef08a');
      // Glowing snip slash across the rope!
      line(210, 95, 285, 68, '#7dd3fc88', 11);
      line(210, 95, 285, 68, '#ffffff', 3.5);
      // Striped glossy candy
      place(cx, cy, 1, tilt * 0.25, () => {
        dot(0, 0, 30, '#fff7ed');
        c.save(); c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.clip();
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6;
          c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 34, a, a + PI / 6); c.closePath();
          c.fillStyle = '#ef4444'; c.fill();
        }
        c.restore();
        c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.strokeStyle = '#991b1b'; c.lineWidth = 3; c.stroke();
        ell(-9, -10, 9, 5, '#ffffffaa', -0.4);
      });
      // Floating gold stars
      for (const [sx, sy, sr] of [[155, 190, 18], [435, 130, 20], [452, 228, 16]]) {
        glow(sx, sy, 34, '#facc1555');
        drawStar5(c, sx, sy + float * 3, sr, '#facc15', '#fef08a', 2);
      }
      // Cute green critter waiting eagerly below!
      place(300, 256, 1.05, 0, () => {
        rr(c, -56, 26, 112, 18, 6, '#7c4a21', '#d99b52', 2);
        ell(0, 0, 40, 33, '#22c55e');
        ell(-14, -10, 10, 10, '#ffffff'); ell(14, -10, 10, 10, '#ffffff');
        dot(-14, -13, 5, '#0f172a'); dot(14, -13, 5, '#0f172a');
        ell(0, 11, 20, 14, '#7f1d1d');
        path([-11, -1, -6, 7, -1, -1], '#ffffff');
        path([1, -1, 6, 7, 11, -1], '#ffffff');
      });
      sparkle(250, 78, 12, '#e0f2fe');
    }
  });

  // =========================================================================
  // 5. ALCHEMIST TUBES (Water Sort Puzzle) — id: 'watersort'
  // =========================================================================
  function createWaterSort(g) {
    const c = g.ctx;
    const isParMode = g.mode === 1;
    const POTIONS = [
      { top: '#ff7aa2', main: '#ef235c', dark: '#99123b' }, // Ruby
      { top: '#7dd3fc', main: '#0284c7', dark: '#075985' }, // Sapphire
      { top: '#86efac', main: '#16a34a', dark: '#14532d' }, // Emerald
      { top: '#fde047', main: '#eab308', dark: '#a16207' }, // Amber
      { top: '#d8b4fe', main: '#9333ea', dark: '#581c87' }, // Amethyst
      { top: '#fdba74', main: '#ea580c', dark: '#9a3412' }, // Sunset
      { top: '#5eead4', main: '#0d9488', dark: '#115e59' }, // Cyan
      { top: '#f9a8d4', main: '#db2777', dark: '#831843' }  // Rose
    ];

    const BTN_UNDO = { x: 112, y: 482, w: 150, h: 40 };
    const BTN_RESET = { x: 278, y: 482, w: 150, h: 40 };
    const BTN_SPARE = { x: 444, y: 482, w: 204, h: 40 };
    const BTN_END = { x: 664, y: 482, w: 184, h: 40 };

    let level = 1, numColors = 4, parPours = 14;
    let tubes = [], initialTubes = [], corks = [];
    let selected = -1, cursor = 0, undoStack = [];
    let pours = 0, spareUsed = false, levelsCleared = 0, parClears = 0, totalScore = 0;
    let anim = null; // { from, to, color, count, prog, fromBefore, toBefore }
    let celebrate = 0, t = 0, ended = false;

    const isDoneTube = arr => arr.length === 4 && arr[0] === arr[1] && arr[1] === arr[2] && arr[2] === arr[3];
    const isAllSolved = ts => ts.every(arr => arr.length === 0 || isDoneTube(arr));

    function canPour(fromIdx, toIdx, ts = tubes) {
      if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= ts.length || toIdx >= ts.length) return 0;
      const src = ts[fromIdx], dst = ts[toIdx];
      if (!src.length || dst.length >= 4) return 0;
      if (isDoneTube(src)) return 0;
      const col = src[src.length - 1];
      if (dst.length > 0 && dst[dst.length - 1] !== col) return 0;
      let run = 1;
      while (run < src.length && src[src.length - 1 - run] === col) run++;
      return Math.min(run, 4 - dst.length);
    }

    // Fast bounded DFS solvability verifier so every generated board is 100% solvable!
    function verifySolvable(startTubes) {
      const seen = new Set();
      let steps = 0;
      const canonical = ts => ts.map(a => a.join('')).sort().join('|');
      function dfs(ts) {
        if (++steps > 2200) return false;
        if (isAllSolved(ts)) return true;
        const key = canonical(ts);
        if (seen.has(key)) return false;
        seen.add(key);
        const moves = [];
        for (let i = 0; i < ts.length; i++) {
          if (!ts[i].length || isDoneTube(ts[i])) continue;
          const allSame = ts[i].every(v => v === ts[i][0]);
          let usedEmpty = false;
          for (let j = 0; j < ts.length; j++) {
            if (i === j) continue;
            if (ts[j].length === 0) {
              if (allSame || usedEmpty) continue;
              usedEmpty = true;
            }
            const cnt = canPour(i, j, ts);
            if (cnt > 0) {
              // Prioritize pours that complete or stack onto matching colors
              const prio = ts[j].length > 0 ? 10 + ts[j].length : 1;
              moves.push({ i, j, cnt, prio });
            }
          }
        }
        moves.sort((a, b) => b.prio - a.prio);
        for (const m of moves) {
          const next = ts.map(a => a.slice());
          const col = next[m.i][next[m.i].length - 1];
          for (let k = 0; k < m.cnt; k++) { next[m.i].pop(); next[m.j].push(col); }
          if (dfs(next)) return true;
        }
        return false;
      }
      return dfs(startTubes);
    }

    function generateLevel(lvl) {
      level = lvl;
      numColors = clamp(3 + lvl, 4, 8);
      parPours = numColors * 3 + 3;
      let built = null;
      for (let attempt = 0; attempt < 30; attempt++) {
        const pool = [];
        for (let col = 0; col < numColors; col++) {
          for (let k = 0; k < 4; k++) pool.push(col);
        }
        const sh = shuffleRoll(pool);
        const ts = [];
        let trivial = false;
        for (let i = 0; i < numColors; i++) {
          const slice = sh.slice(i * 4, i * 4 + 4);
          if (isDoneTube(slice)) trivial = true;
          ts.push(slice);
        }
        ts.push([], []); // 2 empty tubes
        if (trivial) continue;
        if (verifySolvable(ts)) { built = ts; break; }
      }
      if (!built) {
        // Fallback guaranteed solvable deterministic interleave
        built = Array.from({ length: numColors }, (_, i) => [i, (i + 1) % numColors, (i + 2) % numColors, (i + 3) % numColors]);
        built.push([], []);
      }
      tubes = built.map(a => a.slice());
      initialTubes = built.map(a => a.slice());
      corks = tubes.map(() => 0);
      selected = -1;
      cursor = 0;
      undoStack = [];
      pours = 0;
      spareUsed = false;
      anim = null;
      celebrate = 0;
    }

    function tubeSlots() {
      const n = tubes.length;
      const slots = [];
      if (n <= 7) {
        const gap = Math.min(116, 760 / n);
        const startX = 480 - ((n - 1) * gap) / 2;
        for (let i = 0; i < n; i++) slots.push({ x: startX + i * gap, y: 274, w: 62, h: 176 });
      } else {
        const topN = Math.ceil(n / 2), botN = n - topN;
        const gapT = Math.min(116, 740 / topN);
        const sxT = 480 - ((topN - 1) * gapT) / 2;
        for (let i = 0; i < topN; i++) slots.push({ x: sxT + i * gapT, y: 176, w: 54, h: 146 });
        const gapB = Math.min(116, 740 / botN);
        const sxB = 480 - ((botN - 1) * gapB) / 2;
        for (let i = 0; i < botN; i++) slots.push({ x: sxB + i * gapB, y: 360, w: 54, h: 146 });
      }
      return slots;
    }

    function startPour(from, to) {
      if (anim || celebrate > 0 || ended) return false;
      const cnt = canPour(from, to);
      if (cnt <= 0) {
        g.fx('hit');
        selected = -1;
        return false;
      }
      undoStack.push(tubes.map(a => a.slice()));
      if (undoStack.length > 80) undoStack.shift();
      const color = tubes[from][tubes[from].length - 1];
      anim = {
        from, to, color, count: cnt, prog: 0,
        fromBefore: tubes[from].slice(),
        toBefore: tubes[to].slice()
      };
      selected = -1;
      pours++;
      g.fx('click');
      tone(g, 56 + color * 3, 0.14, 'sine', 0.11);
      return true;
    }

    function handleTubeClick(idx) {
      if (anim || celebrate > 0 || ended || idx < 0 || idx >= tubes.length) return;
      cursor = idx;
      if (selected < 0) {
        if (!tubes[idx].length || isDoneTube(tubes[idx])) { g.fx('tap'); return; }
        selected = idx;
        g.fx('click');
        tone(g, 64, 0.05, 'triangle', 0.1);
      } else if (selected === idx) {
        selected = -1;
        g.fx('tap');
      } else {
        if (!startPour(selected, idx)) {
          // If target wasn't valid pour destination, re-select target if non-empty
          if (tubes[idx].length && !isDoneTube(tubes[idx])) selected = idx;
        }
      }
    }

    function drawGlassTube(x, y, w, h, layers, opts = {}) {
      const { angle = 0, sel = false, cur = false, cork = 0, drainFrac = 0, fillFrac = 0, fillCol = 0, label = '' } = opts;
      c.save();
      c.translate(x, y);
      if (angle) c.rotate(angle);
      const hw = w / 2, hh = h / 2, rad = hw;

      // Ground glow when selected
      if (sel) {
        const gg = c.createRadialGradient(0, 0, 8, 0, 0, w * 1.15);
        gg.addColorStop(0, 'rgba(250,204,21,0.34)');
        gg.addColorStop(1, 'rgba(250,204,21,0)');
        c.fillStyle = gg;
        c.beginPath(); c.arc(0, 0, w * 1.15, 0, TAU); c.fill();
      }

      // Clip interior of glass tube (rounded bottom)
      c.save();
      c.beginPath();
      c.moveTo(-hw + 4, -hh + 10);
      c.lineTo(-hw + 4, hh - rad);
      c.arc(0, hh - rad, hw - 4, PI, 0, true);
      c.lineTo(hw - 4, -hh + 10);
      c.closePath();
      c.fillStyle = 'rgba(15,23,42,0.55)';
      c.fill();
      c.clip();

      const usableH = h - 24;
      const layerH = usableH / 4;
      const botY = hh - 4;
      const totalLayers = layers.length;

      // Draw each potion layer
      for (let i = 0; i < totalLayers; i++) {
        const p = POTIONS[layers[i] % POTIONS.length];
        const frac = (i === totalLayers - 1 && drainFrac > 0) ? (1 - drainFrac) : 1;
        const lh = layerH * frac;
        const topY = botY - i * layerH - lh;
        const lg = c.createLinearGradient(-hw, topY, hw, topY);
        lg.addColorStop(0, p.dark);
        lg.addColorStop(0.32, p.main);
        lg.addColorStop(0.75, p.main);
        lg.addColorStop(1, p.dark);
        c.fillStyle = lg;
        c.fillRect(-hw, topY, w, lh + 1.5);
        // Meniscus shimmer on top layer
        if (i === totalLayers - 1 && fillFrac <= 0) {
          c.fillStyle = p.top;
          c.beginPath(); c.ellipse(0, topY + 1, hw - 5, 4, 0, 0, TAU); c.fill();
        }
        // Multi-bubble alchemy fizz rising inside each potion layer!
        for (let b = 0; b < 2; b++) {
          const phase = ((t * (0.48 + b * 0.22) + i * 0.37 + b * 0.51) % 0.85);
          const bx = Math.sin(t * 2.2 + i * 2.7 + b * 4.1 + x) * (hw * 0.48);
          const by = topY + lh * (0.92 - phase);
          c.fillStyle = b === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.24)';
          c.beginPath(); c.arc(bx, by, b === 0 ? 2.4 : 1.5, 0, TAU); c.fill();
        }
      }
      // Rising incoming pour layer + lively splash droplets!
      if (fillFrac > 0) {
        const p = POTIONS[fillCol % POTIONS.length];
        const lh = layerH * fillFrac;
        const topY = botY - totalLayers * layerH - lh;
        c.fillStyle = p.main;
        c.fillRect(-hw, topY, w, lh + 2);
        c.fillStyle = p.top;
        c.beginPath(); c.ellipse(0, topY + 1, hw - 5, 4.5, 0, 0, TAU); c.fill();
        for (let s = 0; s < 3; s++) {
          const sp = ((t * 5.2 + s * 0.33) % 1);
          const sx = (s - 1) * 9 * sp;
          const sy = topY - Math.sin(sp * PI) * 14;
          c.fillStyle = p.top;
          c.beginPath(); c.arc(sx, sy, 2.3 * (1 - sp * 0.5), 0, TAU); c.fill();
        }
      }
      c.restore();

      // Glass tube outer rim & specular reflection
      c.beginPath();
      c.moveTo(-hw + 3, -hh + 8);
      c.lineTo(-hw + 3, hh - rad);
      c.arc(0, hh - rad, hw - 3, PI, 0, true);
      c.lineTo(hw - 3, -hh + 8);
      c.strokeStyle = sel ? '#facc15' : cur ? '#38bdf8' : 'rgba(226,232,240,0.68)';
      c.lineWidth = sel ? 3 : cur ? 2.4 : 2;
      c.stroke();
      // Flared glass lip
      rr(c, -hw - 3, -hh + 2, w + 6, 9, 4, 'rgba(226,232,240,0.22)', sel ? '#facc15' : 'rgba(226,232,240,0.65)', 1.5);
      // Vertical glass gleam
      c.fillStyle = 'rgba(255,255,255,0.22)';
      rr(c, -hw + 8, -hh + 18, 5, h - 42, 3, 'rgba(255,255,255,0.22)');

      // Pop-down wooden cork + floating golden alchemy sparkles when completed!
      if (cork > 0) {
        const cy = -hh - 24 + cork * 26;
        c.beginPath();
        c.moveTo(-hw * 0.62, cy - 12);
        c.lineTo(hw * 0.62, cy - 12);
        c.lineTo(hw * 0.48, cy + 12);
        c.lineTo(-hw * 0.48, cy + 12);
        c.closePath();
        c.fillStyle = '#b45309'; c.fill();
        c.strokeStyle = '#fde68a'; c.lineWidth = 1.4; c.stroke();
        if (cork > 0.85) {
          for (let k = 0; k < 2; k++) {
            const ph = (t * 1.1 + k * 0.5 + x * 0.01) % 1;
            const sx = Math.sin(ph * TAU + k * 2) * (hw * 0.65);
            const sy = -hh - 14 - ph * 22;
            c.fillStyle = `rgba(254,240,138,${(1 - ph).toFixed(2)})`;
            drawStar5(c, sx, sy, 4.2 * (1 - ph * 0.4), `rgba(254,240,138,${(1 - ph).toFixed(2)})`);
          }
        }
      }

      c.restore();
      if (label) txt(c, label, x, y + hh + 16, 11, cur ? '#38bdf8' : '#94a3b8', 'center', 700);
    }

    generateLevel(1);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        for (let i = 0; i < tubes.length; i++) {
          const target = isDoneTube(tubes[i]) ? 1 : 0;
          corks[i] = corks[i] || 0;
          corks[i] += (target - corks[i]) * Math.min(1, dt * 12);
        }
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) generateLevel(level + 1);
          return;
        }
        if (anim) {
          const prevP = anim.prog;
          anim.prog += dt * 1.95;
          // Gentle rising bubbling tones while liquid streams into target flask
          if (prevP < 0.45 && anim.prog >= 0.45) tone(g, 62 + anim.color * 2, 0.07, 'sine', 0.1);
          if (prevP < 0.68 && anim.prog >= 0.68) tone(g, 67 + anim.color * 2, 0.07, 'sine', 0.1);
          if (anim.prog >= 1) {
            const { from, to, color, count } = anim;
            for (let k = 0; k < count; k++) {
              tubes[from].pop();
              tubes[to].push(color);
            }
            const slots = tubeSlots();
            const dstSlot = slots[to];
            if (isDoneTube(tubes[to])) {
              g.fx('score');
              chime(g, [67, 71, 74, 79], 0.34, 'triangle', 0.24);
              g.flash?.('#facc15', 0.12);
              g.burst(dstSlot.x, dstSlot.y - dstSlot.h / 2, POTIONS[color].top, 22);
              g.ring?.(dstSlot.x, dstSlot.y - dstSlot.h / 2, '#facc15', 44);
              g.popup(dstSlot.x, dstSlot.y - dstSlot.h / 2 - 22, 'CORKED!', '#facc15');
            }
            anim = null;
            if (isAllSolved(tubes)) {
              levelsCleared++;
              const beatPar = pours <= parPours;
              if (beatPar) parClears++;
              const pts = 260 + numColors * 75 + (beatPar ? 200 : 0) + (spareUsed ? 0 : 120);
              totalScore += pts;
              g.score(totalScore);
              g.fx('clear');
              fanfare(g, 480, 250, '#c084fc');
              for (const bx of [260, 480, 700]) g.burst(bx, 240, '#facc15', 18);
              g.popup(480, 210, `LAB #${level} SORTED! +${pts}`, '#4ade80');
              if (levelsCleared >= 2) g.medal(0);
              if (numColors >= 6 && !spareUsed) g.medal(1);
              if (level >= 6 || (isParMode && parClears >= 4)) g.medal(2);
              celebrate = 1.45;
            }
          }
        }
      },

      draw() {
        bgStudio(c, '#1c1838', '#090714', 'rgba(192,132,252,0.06)');

        // Top HUD bar
        rr(c, 22, 14, 916, 48, 14, 'rgba(13,11,28,0.88)', 'rgba(192,132,252,0.28)', 1.3);
        txt(c, `ALCHEMIST LAB #${level} · ${numColors} ELIXIRS`, 42, 38, 17, '#e9d5ff', 'left', 800);
        txt(c, `POURS: ${pours}${isParMode ? ' / PAR ' + parPours : ''}`, 480, 38, 17,
          pours <= parPours ? '#4ade80' : '#facc15', 'center', 800);
        txt(c, `SORTED: ${levelsCleared} · PAR ★ ${parClears}`, 916, 38, 15, '#38bdf8', 'right', 700);

        const slots = tubeSlots();
        // Draw stationary tubes first
        for (let i = 0; i < tubes.length; i++) {
          if (anim && anim.from === i) continue;
          const sl = slots[i];
          const lift = selected === i ? -22 : 0;
          let fillFrac = 0, fillCol = 0;
          let dispLayers = tubes[i];
          if (anim && anim.to === i) {
            dispLayers = anim.toBefore;
            const p = clamp((anim.prog - 0.25) / 0.53, 0, 1);
            fillFrac = anim.count * p;
            fillCol = anim.color;
          }
          drawGlassTube(sl.x, sl.y + lift, sl.w, sl.h, dispLayers, {
            sel: selected === i, cur: cursor === i, cork: corks[i] || 0,
            fillFrac, fillCol, label: i < 9 ? String(i + 1) : i === 9 ? '0' : '-'
          });
        }

        // Draw animated pouring source tube + silky curved liquid stream!
        if (anim) {
          const sf = slots[anim.from], st = slots[anim.to];
          const dir = st.x >= sf.x ? 1 : -1;
          const pourX = st.x - dir * (st.w * 0.92);
          const pourY = st.y - st.h * 0.62;
          let gx = sf.x, gy = sf.y, ang = 0, drain = 0;
          if (anim.prog < 0.25) {
            const f = anim.prog / 0.25;
            const e = f * f * (3 - 2 * f);
            gx = sf.x + (pourX - sf.x) * e;
            gy = sf.y + (pourY - sf.y) * e;
            ang = dir * 1.18 * e;
          } else if (anim.prog < 0.78) {
            gx = pourX; gy = pourY; ang = dir * 1.18;
            drain = ((anim.prog - 0.25) / 0.53) * anim.count;
          } else {
            const f = (anim.prog - 0.78) / 0.22;
            const e = f * f * (3 - 2 * f);
            gx = pourX + (sf.x - pourX) * e;
            gy = pourY + (sf.y - pourY) * e;
            ang = dir * 1.18 * (1 - e);
            drain = anim.count;
          }
          // Draw pouring liquid arc during Phase 2!
          if (anim.prog >= 0.25 && anim.prog <= 0.78) {
            const lipX = gx + Math.sin(ang) * (sf.h * 0.46) + dir * 4;
            const lipY = gy - Math.cos(ang) * (sf.h * 0.46) + 2;
            const p = clamp((anim.prog - 0.25) / 0.53, 0, 1);
            const targetTopY = st.y + st.h / 2 - 8 - ((anim.toBefore.length + anim.count * p) / 4) * (st.h - 24);
            const pot = POTIONS[anim.color % POTIONS.length];
            c.strokeStyle = pot.main;
            c.lineWidth = 8.5;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(lipX, lipY);
            c.quadraticCurveTo(st.x, lipY + 14, st.x, targetTopY);
            c.stroke();
            c.strokeStyle = pot.top;
            c.lineWidth = 3;
            c.stroke();
          }
          // Compute remaining layers in source tube while draining
          const wholeDrained = Math.floor(drain);
          const partialDrain = drain - wholeDrained;
          const remLayers = anim.fromBefore.slice(0, Math.max(0, anim.fromBefore.length - wholeDrained));
          drawGlassTube(gx, gy, sf.w, sf.h, remLayers, {
            angle: ang, sel: true, drainFrac: remLayers.length ? partialDrain : 0
          });
        }

        // Bottom Studio Controls Bar
        studioBtn(c, BTN_UNDO, `Undo (Z)`, { disabled: !undoStack.length || !!anim, size: 14 });
        studioBtn(c, BTN_RESET, 'Reset (X)', { disabled: !!anim, size: 14 });
        studioBtn(c, BTN_SPARE, spareUsed ? 'Spare Tube Used' : '+1 Spare Tube (H)', {
          disabled: spareUsed || !!anim, active: !spareUsed, accent: '#c084fc', size: 14
        });
        studioBtn(c, BTN_END, levelsCleared > 0 ? 'Bank & Finish' : 'End Lab', {
          active: levelsCleared > 0, accent: '#4ade80', size: 14
        });
        txt(c, 'Click source → target tube (or keys 1–9 / Arrows + Space)', 480, 464, 12, '#94a3b8', 'center', 600);
      },

      key(code) {
        if (ended || anim || celebrate > 0) return;
        if (code === 'KeyZ' && undoStack.length) {
          tubes = undoStack.pop();
          pours = Math.max(0, pours - 1);
          selected = -1;
          g.fx('tap');
          return;
        }
        if (code === 'KeyX') {
          tubes = initialTubes.map(a => a.slice());
          if (spareUsed) tubes.push([]);
          undoStack = []; pours = 0; selected = -1;
          g.fx('click');
          return;
        }
        if (code === 'KeyH' && !spareUsed) {
          spareUsed = true;
          tubes.push([]);
          corks.push(0);
          g.fx('score');
          g.popup(480, 260, '+1 SPARE TUBE ADDED!', '#c084fc');
          return;
        }
        if (code === 'ArrowLeft' || code === 'KeyA') { cursor = (cursor - 1 + tubes.length) % tubes.length; g.fx('click'); return; }
        if (code === 'ArrowRight' || code === 'KeyD') { cursor = (cursor + 1) % tubes.length; g.fx('click'); return; }
        if (code === 'Space' || code === 'Enter') { handleTubeClick(cursor); return; }
        if (code.startsWith('Digit')) {
          const d = parseInt(code.slice(5), 10);
          const idx = d === 0 ? 9 : d - 1;
          if (idx >= 0 && idx < tubes.length) handleTubeClick(idx);
        }
      },

      pointer(type, x, y) {
        if (ended || type !== 'down') return;
        if (hitRect(x, y, BTN_UNDO) && undoStack.length && !anim) { this.key('KeyZ'); return; }
        if (hitRect(x, y, BTN_RESET) && !anim) { this.key('KeyX'); return; }
        if (hitRect(x, y, BTN_SPARE) && !spareUsed && !anim) { this.key('KeyH'); return; }
        if (hitRect(x, y, BTN_END)) {
          ended = true;
          g.over('Alchemist Session Complete', `Sorted ${levelsCleared} lab benches · ${parClears} Par clears`);
          return;
        }
        const slots = tubeSlots();
        for (let i = 0; i < slots.length; i++) {
          const sl = slots[i];
          if (Math.abs(x - sl.x) <= sl.w * 0.72 && Math.abs(y - sl.y) <= sl.h * 0.62) {
            handleTubeClick(i);
            return;
          }
        }
      }
    };
  }

  registerGame({
    id: 'watersort',
    title: 'Alchemist Tubes',
    cat: 'Puzzle',
    counterpart: 'Water Sort Puzzle',
    create: createWaterSort,
    description: 'Pour jewel-toned alchemical potions between glass test tubes until every color is neatly corked in its own flask.',
    guide: 'Click tube|Select & pour,1–9 / 0|Pick tube by number,← → + Space|Select & pour,Z|Undo,H|+1 Spare tube,X|Reset bench',
    modes: ['Endless Lab', 'Par Challenge'],
    modeDetails: [
      'Guaranteed-solvable alchemy benches escalating smoothly from 4 to 8 vivid elixirs with Undo and +1 Spare Tube.',
      'Par Challenge tracks optimal pour targets on every bench for huge bonus scores and Gold mastery!'
    ],
    mastery: [
      'Keep at least one empty tube open as a staging flask before diving deep into buried bottom layers.',
      'Complete 2 alchemy benches',
      'Sort a 6+ elixir bench without using the +1 Spare Tube',
      'Reach Lab #6 or beat 4 benches under Par in Par Challenge'
    ],
    playTips: 'You can only pour onto a matching top color or an empty glass tube. Consecutive matching top layers pour together in one smooth tilted stream. Completed 4-layer flasks pop a wooden cork automatically!',
    aliases: 'water sort puzzle alchemist tubes color liquid pour test tube chemistry sorting',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, place, sparkle, float, tilt, rr } = h;
      sky('#140d29', '#251748', '#090614');
      glow(245, 165, 150, '#ec489955');
      glow(370, 175, 150, '#38bdf855');
      const drawFlask = (x, y, ang, cols) => {
        place(x, y, 1, ang, () => {
          rr(c, -26, -78, 52, 156, [6, 6, 26, 26], 'rgba(15,23,42,0.72)', 'rgba(226,232,240,0.82)', 2.6);
          c.save();
          c.beginPath(); c.roundRect(-22, -72, 44, 146, [4, 4, 22, 22]); c.clip();
          cols.forEach((col, i) => {
            c.fillStyle = col;
            c.fillRect(-24, 74 - (i + 1) * 34, 48, 35);
          });
          c.restore();
          rr(c, -30, -82, 60, 10, 4, 'rgba(226,232,240,0.28)', 'rgba(255,255,255,0.72)', 1.6);
          rr(c, -18, -64, 5, 112, 3, 'rgba(255,255,255,0.28)');
        });
      };
      // Pouring liquid arc!
      c.strokeStyle = '#38bdf8'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(270, 96 + float * 3); c.quadraticCurveTo(324, 106, 336, 178); c.stroke();
      c.strokeStyle = '#bae6fd'; c.lineWidth = 3.5; c.stroke();
      drawFlask(132, 186, 0, ['#16a34a', '#16a34a', '#16a34a', '#16a34a']);
      drawFlask(230, 126 + float * 3, 0.85 + tilt * 0.06, ['#ef235c', '#eab308', '#38bdf8']);
      drawFlask(338, 192, 0, ['#9333ea', '#38bdf8', '#38bdf8']);
      drawFlask(460, 186, 0, ['#ef235c', '#eab308', '#9333ea', '#ef235c']);
      sparkle(338, 140, 14, '#7dd3fc');
      sparkle(132, 92, 14, '#fde047');
    }
  });

  // =========================================================================
  // 6. LASER MIRRORS (Laser Maze / Khet) — id: 'unblock'
  // =========================================================================
  function createLaserMirrors(g) {
    const c = g.ctx;
    const isPrismMaster = g.mode === 1;
    const startChamber = isPrismMaster ? 5 : 0;
    const chambers = DS.LASERS.slice(startChamber);
    const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // E, S, W, N
    const REFL_SLASH = [3, 2, 1, 0];
    const REFL_BACK = [1, 0, 3, 2];

    const BTN_UNDO = { x: 678, y: 268, w: 122, h: 38 };
    const BTN_RESET = { x: 810, y: 268, w: 122, h: 38 };
    const BTN_HINT = { x: 678, y: 316, w: 254, h: 40 };
    const BTN_PREV = { x: 678, y: 366, w: 122, h: 36 };
    const BTN_NEXT = { x: 810, y: 366, w: 122, h: 36 };
    const BTN_END = { x: 678, y: 468, w: 254, h: 42 };

    let stageIdx = 0, ch = null, items = [], undoStack = [];
    let clicks = 0, solvedChambers = new Set(), totalScore = 0;
    let selectedMov = null, dragMov = null, cursor = [0, 0];
    let beamSegs = [], bouncePts = [], litSet = new Set(), totalTargets = 0;
    let celebrate = 0, t = 0, ended = false;

    function layout() {
      const cell = Math.min(Math.floor(580 / ch.cols), Math.floor(420 / ch.rows));
      const bw = cell * ch.cols, bh = cell * ch.rows;
      return { cell, bx: Math.floor(338 - bw / 2), by: Math.floor(276 - bh / 2), bw, bh };
    }

    function snapshot() {
      return items.map(it => ({ r: it.r, c: it.c, ori: it.ori }));
    }

    function traceBeams() {
      const map = new Map();
      totalTargets = 0;
      for (const it of items) {
        map.set(it.r + ',' + it.c, it);
        if (it.kind === 'T') totalTargets++;
      }
      litSet = new Set();
      beamSegs = [];
      bouncePts = [];
      const visited = new Set();
      const q = ch.emitters.map(([r, c0, d], idx) => ({ r, c: c0, d, col: idx % 2 ? '#38bdf8' : '#ff3355' }));
      while (q.length) {
        let { r, c: cc, d, col } = q.shift();
        let steps = 0;
        while (steps++ < 120) {
          const sk = `${r},${cc},${d}`;
          if (visited.has(sk)) break;
          visited.add(sk);
          const nr = r + DIRS[d][0], nc = cc + DIRS[d][1];
          if (nr < 0 || nr >= ch.rows || nc < 0 || nc >= ch.cols) {
            beamSegs.push({ r1: r, c1: cc, r2: r + DIRS[d][0] * 0.5, c2: cc + DIRS[d][1] * 0.5, col });
            break;
          }
          beamSegs.push({ r1: r, c1: cc, r2: nr, c2: nc, col });
          r = nr; cc = nc;
          const cell = map.get(r + ',' + cc);
          if (!cell) continue;
          if (cell.kind === 'B') { bouncePts.push({ r, c: cc, col, kind: 'B' }); break; }
          if (cell.kind === 'T') { litSet.add(r + ',' + cc); bouncePts.push({ r, c: cc, col: '#4ade80', kind: 'T' }); continue; }
          if (cell.kind === 'M' || cell.kind === 'V') {
            bouncePts.push({ r, c: cc, col, kind: 'M' });
            d = cell.ori === 0 ? REFL_SLASH[d] : REFL_BACK[d];
            continue;
          }
          if (cell.kind === 'S') {
            bouncePts.push({ r, c: cc, col: '#38bdf8', kind: 'S' });
            const rd = cell.ori === 0 ? REFL_SLASH[d] : REFL_BACK[d];
            q.push({ r, c: cc, d: rd, col: '#38bdf8' });
            continue;
          }
        }
      }
    }

    function checkWin() {
      const prevLit = litSet.size;
      traceBeams();
      if (litSet.size > prevLit && litSet.size < totalTargets) {
        // Crisp crystal lock chime whenever a new crystal ignites!
        chime(g, [72, 76, 81], 0.24, 'sine', 0.2);
      }
      if (litSet.size === totalTargets && totalTargets > 0 && celebrate <= 0) {
        const firstClear = !solvedChambers.has(stageIdx);
        if (firstClear) {
          solvedChambers.add(stageIdx);
          const parBonus = clicks <= ch.par + 1 ? 180 : 60;
          const pts = 240 + ch.par * 35 + parBonus + (isPrismMaster ? 120 : 0);
          totalScore += pts;
          g.score(totalScore);
          const hasSplitter = items.some(it => it.kind === 'S');
          if (solvedChambers.size >= 3) g.medal(0);
          if (hasSplitter && clicks <= ch.par + 1) g.medal(1);
          if (solvedChambers.size >= 10) g.medal(2);
          g.popup(338, 120, `CHAMBER IGNITED! +${pts}`, '#4ade80');
        } else {
          g.popup(338, 120, 'ALL CRYSTALS LIT!', '#4ade80');
        }
        g.fx('clear');
        fanfare(g, 338, 270, '#4ade80');
        const { cell, bx, by } = layout();
        for (const it of items) {
          if (it.kind === 'T') {
            const tx = bx + (it.c + 0.5) * cell, ty = by + (it.r + 0.5) * cell;
            g.burst(tx, ty, '#4ade80', 18);
            g.ring?.(tx, ty, '#86efac', 54);
          }
        }
        celebrate = 1.35;
      }
    }

    function loadChamber(idx) {
      stageIdx = clamp(idx, 0, chambers.length - 1);
      ch = chambers[stageIdx];
      items = ch.items.map(raw => {
        const kind = raw[0];
        if (kind === 'V') return { kind, r: raw[1], c: raw[2], ori: raw[3], solR: raw[4], solC: raw[5], solOri: raw[6], ang: raw[3] ? PI / 4 : -PI / 4 };
        if (kind === 'M' || kind === 'S') return { kind, r: raw[1], c: raw[2], ori: raw[3], solOri: raw[4], ang: raw[3] ? PI / 4 : -PI / 4 };
        return { kind, r: raw[1], c: raw[2], ori: 0, ang: 0 };
      });
      undoStack = [];
      clicks = 0;
      selectedMov = null;
      dragMov = null;
      cursor = [Math.floor(ch.rows / 2), Math.floor(ch.cols / 2)];
      celebrate = 0;
      traceBeams();
    }

    function isCellOccupied(r, c0, ignore = null) {
      if (ch.emitters.some(e => e[0] === r && e[1] === c0)) return true;
      return items.some(it => it !== ignore && it.r === r && it.c === c0);
    }

    function rotateItem(it) {
      if (!it || (it.kind !== 'M' && it.kind !== 'S' && it.kind !== 'V')) return;
      undoStack.push(snapshot());
      it.ori = 1 - it.ori;
      clicks++;
      g.fx('click');
      tone(g, 62 + it.ori * 5, 0.06, 'sine', 0.11);
      checkWin();
    }

    function moveMovable(it, nr, nc) {
      if (!it || it.kind !== 'V' || nr < 0 || nr >= ch.rows || nc < 0 || nc >= ch.cols) return false;
      if (it.r === nr && it.c === nc) return false;
      if (isCellOccupied(nr, nc, it)) return false;
      undoStack.push(snapshot());
      it.r = nr; it.c = nc;
      clicks++;
      g.fx('tap');
      tone(g, 67, 0.07, 'triangle', 0.11);
      checkWin();
      return true;
    }

    function doHint() {
      if (celebrate > 0 || ended) return;
      for (const it of items) {
        if (it.kind === 'V' && (it.r !== it.solR || it.c !== it.solC || it.ori !== it.solOri)) {
          if (!isCellOccupied(it.solR, it.solC, it)) {
            undoStack.push(snapshot());
            it.r = it.solR; it.c = it.solC; it.ori = it.solOri;
            clicks++;
            const { cell, bx, by } = layout();
            g.ring?.(bx + (it.c + 0.5) * cell, by + (it.r + 0.5) * cell, '#facc15', 36);
            chime(g, [69, 74], 0.18, 'sine', 0.16);
            g.popup(338, 86, 'MOVABLE MIRROR ALIGNED!', '#facc15');
            g.fx('score');
            checkWin();
            return;
          }
        }
        if ((it.kind === 'M' || it.kind === 'S') && it.ori !== it.solOri) {
          undoStack.push(snapshot());
          it.ori = it.solOri;
          clicks++;
          const { cell, bx, by } = layout();
          g.ring?.(bx + (it.c + 0.5) * cell, by + (it.r + 0.5) * cell, '#facc15', 36);
          chime(g, [69, 74], 0.18, 'sine', 0.16);
          g.popup(338, 86, 'OPTIC ALIGNED!', '#facc15');
          g.fx('score');
          checkWin();
          return;
        }
      }
    }

    loadChamber(0);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        for (const it of items) {
          const targetAng = it.ori ? PI / 4 : -PI / 4;
          it.ang += (targetAng - it.ang) * Math.min(1, dt * 18);
        }
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) {
            if (stageIdx + 1 < chambers.length) loadChamber(stageIdx + 1);
            else {
              ended = true;
              g.over('All Optical Chambers Cleared!', `Illuminated ${solvedChambers.size}/${chambers.length} laser mazes!`);
            }
          }
        }
      },

      draw() {
        bgStudio(c, '#151c30', '#070a12', 'rgba(255,51,85,0.05)');
        const { cell, bx, by, bw, bh } = layout();

        // Optical bench frame
        rr(c, bx - 14, by - 14, bw + 28, bh + 28, 18, '#090e1a', 'rgba(148,163,184,0.28)', 2);
        for (let r = 0; r < ch.rows; r++) {
          for (let col = 0; col < ch.cols; col++) {
            const x = bx + col * cell, y = by + r * cell;
            rr(c, x + 2, y + 2, cell - 4, cell - 4, 8, '#0f172a', 'rgba(148,163,184,0.14)', 1);
            // Highlight valid drop spots when a movable mirror is selected
            if (selectedMov && !isCellOccupied(r, col, selectedMov)) {
              c.fillStyle = 'rgba(250,204,21,0.12)';
              c.beginPath(); c.arc(x + cell / 2, y + cell / 2, 5, 0, TAU); c.fill();
            }
          }
        }

        // Draw live raycast laser beams!
        c.lineCap = 'round';
        for (const seg of beamSegs) {
          const x1 = bx + (seg.c1 + 0.5) * cell, y1 = by + (seg.r1 + 0.5) * cell;
          const x2 = bx + (seg.c2 + 0.5) * cell, y2 = by + (seg.r2 + 0.5) * cell;
          c.strokeStyle = seg.col + '44'; c.lineWidth = 14;
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
          c.strokeStyle = seg.col; c.lineWidth = 4.5; c.stroke();
          c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.6; c.stroke();
          // Animated traveling photon dot
          const f = (t * 2.8) % 1;
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 2.5, 0, TAU); c.fill();
        }

        // Animated photon sparks & flare glints at every active mirror / prism / crystal hit!
        for (const bp of bouncePts) {
          const px = bx + (bp.c + 0.5) * cell, py = by + (bp.r + 0.5) * cell;
          const pulse = 0.75 + 0.25 * Math.sin(t * 14 + bp.r * 3 + bp.c);
          const gg = c.createRadialGradient(px, py, 1, px, py, cell * 0.32);
          gg.addColorStop(0, '#ffffffcc');
          gg.addColorStop(0.45, bp.col + '88');
          gg.addColorStop(1, bp.col + '00');
          c.fillStyle = gg;
          c.beginPath(); c.arc(px, py, cell * 0.32 * pulse, 0, TAU); c.fill();
          // Tiny orbiting photon sparks
          for (let k = 0; k < 3; k++) {
            const ang = t * 5.5 + k * (TAU / 3) + bp.r;
            const rad = 8 + ((t * 22 + k * 7) % 10);
            c.fillStyle = k === 0 ? '#ffffff' : bp.col;
            c.beginPath(); c.arc(px + Math.cos(ang) * rad, py + Math.sin(ang) * rad, 1.8, 0, TAU); c.fill();
          }
        }

        // Draw Emitters
        for (const [er, ec, ed] of ch.emitters) {
          const cx = bx + (ec + 0.5) * cell, cy = by + (er + 0.5) * cell;
          c.save();
          c.translate(cx, cy);
          c.rotate(ed * PI / 2);
          rr(c, -cell * 0.36, -cell * 0.3, cell * 0.66, cell * 0.6, 10, '#334155', '#94a3b8', 2);
          rr(c, cell * 0.16, -cell * 0.14, cell * 0.24, cell * 0.28, 4, '#ff3355', '#fecdd3', 1.4);
          c.beginPath(); c.arc(-4, 0, 7, 0, TAU); c.fillStyle = '#ff3355'; c.fill();
          c.restore();
        }

        // Draw Board Items
        for (const it of items) {
          const isDragging = dragMov && dragMov.it === it;
          const cx = isDragging ? dragMov.x : bx + (it.c + 0.5) * cell;
          const cy = isDragging ? dragMov.y : by + (it.r + 0.5) * cell;

          if (it.kind === 'B') {
            const s = cell * 0.78;
            rr(c, cx - s / 2, cy - s / 2, s, s, 9, '#1e293b', '#475569', 2);
            rr(c, cx - s / 2 + 6, cy - s / 2 + 6, s - 12, s - 12, 5, '#0f172a', '#334155', 1);
            for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
              c.fillStyle = '#64748b'; c.beginPath(); c.arc(cx + dx * (s * 0.33), cy + dy * (s * 0.33), 2.5, 0, TAU); c.fill();
            }
          } else if (it.kind === 'T') {
            const lit = litSet.has(it.r + ',' + it.c);
            const r = cell * 0.32;
            if (lit) {
              const gg = c.createRadialGradient(cx, cy, 4, cx, cy, r * 2.1);
              gg.addColorStop(0, 'rgba(74,222,128,0.65)');
              gg.addColorStop(1, 'rgba(74,222,128,0)');
              c.fillStyle = gg; c.beginPath(); c.arc(cx, cy, r * 2.1, 0, TAU); c.fill();
            }
            c.save();
            c.translate(cx, cy);
            c.rotate(lit ? t * 0.9 : 0);
            c.beginPath();
            c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0);
            c.closePath();
            c.fillStyle = lit ? '#4ade80' : '#1e293b'; c.fill();
            c.strokeStyle = lit ? '#ffffff' : '#64748b'; c.lineWidth = 2.4; c.stroke();
            c.beginPath();
            c.moveTo(0, -r * 0.5); c.lineTo(r * 0.5, 0); c.lineTo(0, r * 0.5); c.lineTo(-r * 0.5, 0);
            c.closePath();
            c.fillStyle = lit ? '#dcfce7' : '#334155'; c.fill();
            c.restore();
          } else if (it.kind === 'M' || it.kind === 'S' || it.kind === 'V') {
            const s = cell * 0.74;
            const isMov = it.kind === 'V';
            const isSpl = it.kind === 'S';
            const sel = selectedMov === it;
            rr(c, cx - s / 2, cy - s / 2, s, s, 10,
              isMov ? 'rgba(250,204,21,0.14)' : isSpl ? 'rgba(56,189,248,0.14)' : 'rgba(30,41,59,0.68)',
              sel ? '#ffffff' : isMov ? '#facc15' : isSpl ? '#38bdf8' : '#64748b', sel ? 2.6 : 1.6);
            c.save();
            c.translate(cx, cy);
            c.rotate(it.ang);
            const barLen = cell * 0.64;
            if (isSpl) {
              rr(c, -barLen / 2, -4.5, barLen, 9, 4, 'rgba(56,189,248,0.55)', '#e0f2fe', 1.6);
              c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
            } else {
              rr(c, -barLen / 2, -5.5, barLen, 11, 4, '#94a3b8', '#ffffff', 1.6);
              rr(c, -barLen / 2 + 3, -2, barLen - 6, 4, 2, isMov ? '#fef08a' : '#e0f2fe');
            }
            c.restore();
            if (isMov) txt(c, 'MOVE', cx, cy + s * 0.36, 8, '#facc15', 'center', 800);
            else if (isSpl) txt(c, 'SPLIT', cx, cy + s * 0.36, 8, '#38bdf8', 'center', 800);
          }
        }

        // Keyboard cursor
        const curX = bx + cursor[1] * cell, curY = by + cursor[0] * cell;
        rr(c, curX + 2, curY + 2, cell - 4, cell - 4, 8, null, 'rgba(255,255,255,0.45)', 1.6);

        // Header & footer
        txt(c, `CHAMBER #${stageIdx + 1}/${chambers.length} · ${ch.name.toUpperCase()}`, 338, 28, 18, '#f8fafc', 'center', 800);
        txt(c, 'Click mirrors & prisms to rotate · Drag gold MOVE mirrors to empty tiles', 338, 514, 12, '#94a3b8', 'center', 600);

        // Right Studio HUD
        rr(c, 662, 48, 282, 476, 18, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, isPrismMaster ? 'PRISM MASTER' : 'LASER MIRRORS', 803, 78, 15, '#ff3355', 'center', 800);

        rr(c, 678, 98, 254, 88, 12, 'rgba(15,23,42,0.85)', 'rgba(255,255,255,0.1)', 1);
        txt(c, 'CRYSTALS LIT', 742, 120, 11, '#94a3b8', 'center', 700);
        txt(c, `${litSet.size} / ${totalTargets}`, 742, 152, 26, litSet.size === totalTargets ? '#4ade80' : '#38bdf8', 'center', 900);
        txt(c, 'CLICKS / PAR', 866, 120, 11, '#94a3b8', 'center', 700);
        txt(c, `${clicks} / ${ch.par}`, 866, 152, 24, clicks <= ch.par + 1 ? '#4ade80' : '#facc15', 'center', 900);

        // Legend card
        rr(c, 678, 196, 254, 62, 10, 'rgba(15,23,42,0.75)', 'rgba(255,255,255,0.08)', 1);
        txt(c, 'Silver = Rotate · Cyan = Split Beam', 805, 217, 11, '#cbd5e1', 'center', 700);
        txt(c, 'Gold = Drag or Click+Place Mirror', 805, 238, 11, '#facc15', 'center', 700);

        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length, size: 13 });
        studioBtn(c, BTN_RESET, 'Reset (X)', { size: 13 });
        studioBtn(c, BTN_HINT, 'Align 1 Optic (H)', { accent: '#facc15', size: 14 });
        studioBtn(c, BTN_PREV, '◀ Prev', { disabled: stageIdx === 0, size: 13 });
        studioBtn(c, BTN_NEXT, 'Next ▶', { disabled: stageIdx >= chambers.length - 1, size: 13 });

        txt(c, `Chambers Cleared: ${solvedChambers.size} / ${chambers.length}`, 803, 434, 13, '#4ade80', 'center', 700);
        studioBtn(c, BTN_END, solvedChambers.size > 0 ? 'Bank & Finish' : 'End Session', {
          active: solvedChambers.size > 0, accent: '#4ade80', size: 14
        });
      },

      key(code) {
        if (ended || celebrate > 0) return;
        if (code === 'KeyZ' && undoStack.length) {
          const prev = undoStack.pop();
          prev.forEach((p, i) => { items[i].r = p.r; items[i].c = p.c; items[i].ori = p.ori; });
          clicks = Math.max(0, clicks - 1);
          traceBeams();
          g.fx('tap');
          return;
        }
        if (code === 'KeyX') { loadChamber(stageIdx); g.fx('click'); return; }
        if (code === 'KeyH') { doHint(); return; }
        if (code === 'ArrowUp' || code === 'KeyW') cursor[0] = Math.max(0, cursor[0] - 1);
        else if (code === 'ArrowDown' || code === 'KeyS') cursor[0] = Math.min(ch.rows - 1, cursor[0] + 1);
        else if (code === 'ArrowLeft' || code === 'KeyA') cursor[1] = Math.max(0, cursor[1] - 1);
        else if (code === 'ArrowRight' || code === 'KeyD') cursor[1] = Math.min(ch.cols - 1, cursor[1] + 1);
        else if (code === 'Space' || code === 'Enter' || code === 'KeyQ' || code === 'KeyE') {
          const it = items.find(x => x.r === cursor[0] && x.c === cursor[1]);
          if (it && (it.kind === 'M' || it.kind === 'S')) {
            rotateItem(it);
          } else if (it && it.kind === 'V') {
            if (selectedMov === it || code === 'KeyQ' || code === 'KeyE') rotateItem(it);
            selectedMov = it;
          } else if (selectedMov && !isCellOccupied(cursor[0], cursor[1], selectedMov)) {
            moveMovable(selectedMov, cursor[0], cursor[1]);
            selectedMov = null;
          }
        }
      },

      pointer(type, x, y, button) {
        if (ended || celebrate > 0) return;
        const { cell, bx, by } = layout();
        const col = Math.floor((x - bx) / cell), row = Math.floor((y - by) / cell);
        const onBoard = col >= 0 && col < ch.cols && row >= 0 && row < ch.rows;

        if (type === 'down') {
          if (hitRect(x, y, BTN_UNDO) && undoStack.length) { this.key('KeyZ'); return; }
          if (hitRect(x, y, BTN_RESET)) { loadChamber(stageIdx); g.fx('click'); return; }
          if (hitRect(x, y, BTN_HINT)) { doHint(); return; }
          if (hitRect(x, y, BTN_PREV) && stageIdx > 0) { loadChamber(stageIdx - 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_NEXT) && stageIdx + 1 < chambers.length) { loadChamber(stageIdx + 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_END)) {
            ended = true;
            g.over('Optical Lab Complete', `Illuminated ${solvedChambers.size}/${chambers.length} laser chambers`);
            return;
          }
          if (!onBoard) { selectedMov = null; return; }
          cursor = [row, col];
          const it = items.find(i => i.r === row && i.c === col);
          if (it && (it.kind === 'M' || it.kind === 'S')) {
            selectedMov = null;
            rotateItem(it);
          } else if (it && it.kind === 'V') {
            if (button === 2) { rotateItem(it); return; }
            dragMov = { it, startX: x, startY: y, x, y, moved: false };
            selectedMov = it;
          } else if (selectedMov && !isCellOccupied(row, col, selectedMov)) {
            moveMovable(selectedMov, row, col);
            selectedMov = null;
          } else {
            selectedMov = null;
          }
        } else if (type === 'move' && dragMov) {
          dragMov.x = x; dragMov.y = y;
          if (Math.hypot(x - dragMov.startX, y - dragMov.startY) > 14) dragMov.moved = true;
        } else if (type === 'up' && dragMov) {
          const dm = dragMov;
          dragMov = null;
          if (dm.moved) {
            if (onBoard && !isCellOccupied(row, col, dm.it)) {
              moveMovable(dm.it, row, col);
              selectedMov = null;
            }
          } else {
            // Quick click on a movable mirror rotates it AND keeps it selected for click-to-place!
            rotateItem(dm.it);
          }
        }
      }
    };
  }

  registerGame({
    id: 'unblock',
    title: 'Laser Mirrors',
    cat: 'Puzzle',
    counterpart: 'Laser Maze / Khet',
    create: createLaserMirrors,
    description: 'Aim live raycast laser beams through rotatable mirrors, movable relays, and cyan beam-splitters to ignite every crystal target at once!',
    guide: 'Click mirror / prism|Rotate 90°,Drag gold mirror|Slide to empty tile,Arrows + Space|Cursor control,Z|Undo,H|Align optic,X|Reset',
    modes: ['15 Optical Chambers', 'Prism Master'],
    modeDetails: [
      '15 handcrafted raycast optical chambers progressing from single reflections to 4-crystal prism matrices.',
      'Jump straight into the 10 advanced Prism Master chambers featuring beam-splitters and movable relays!'
    ],
    mastery: [
      'Trace backward from each crystal target to see which splitter or mirror must fire into its lane.',
      'Illuminate 3 Optical Chambers',
      'Solve a Beam-Splitter chamber within Par clicks',
      'Complete 10 Optical Chambers (or all 10 Prism Master chambers)'
    ],
    playTips: 'Silver mirrors bounce beams 90°, cyan beam-splitters both reflect AND transmit straight through simultaneously, and gold-rimmed mirrors can be dragged onto any open tile (or tapped to rotate). Light every emerald crystal at the same time!',
    aliases: 'laser maze khet mirrors optics prism beam splitter crystal raycast reflection puzzle',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, line, path, place, sparkle, float, rr } = h;
      sky('#080d1a', '#131d36', '#050811');
      glow(120, 225, 110, '#ff335566');
      glow(465, 105, 120, '#4ade8066');
      glow(315, 225, 110, '#38bdf855');
      // Laser beams (primary crimson + split cyan!)
      c.lineCap = 'round';
      for (const [w, col] of [[18, '#ff335544'], [6, '#ff3355'], [2, '#ffffff']]) {
        line(95, 225, 315, 225, col, w);
        line(315, 225, 315, 105, col, w);
        line(315, 105, 465, 105, col, w);
      }
      for (const [w, col] of [[16, '#38bdf844'], [5, '#38bdf8'], [2, '#ffffff']]) {
        line(315, 225, 465, 225, col, w);
      }
      // Emitter left
      rr(c, 58, 196, 56, 58, 12, '#334155', '#94a3b8', 2.4);
      rr(c, 106, 212, 18, 26, 4, '#ff3355', '#fecdd3', 1.6);
      // Beam splitter at (315, 225)
      place(315, 225, 1, -PI / 4, () => {
        rr(c, -34, -7, 68, 14, 5, '#38bdf8aa', '#ffffff', 2);
      });
      // Mirror at (315, 105)
      place(315, 105, 1, -PI / 4, () => {
        rr(c, -34, -7, 68, 14, 5, '#cbd5e1', '#ffffff', 2);
      });
      // Two glowing emerald crystals at (465, 105) and (465, 225)
      for (const cy of [105, 225]) {
        place(465, cy + float * 3, 1, 0, () => {
          path([0, -28, 28, 0, 0, 28, -28, 0], '#4ade80');
          path([0, -16, 16, 0, 0, 16, -16, 0], '#dcfce7');
        });
      }
      sparkle(315, 225, 16, '#ffffff');
      sparkle(465, 105, 14, '#86efac');
    }
  });

  // =========================================================================
  // 7. TOWER OF HANOI — id: 'hanoi'
  // =========================================================================
  function createHanoi(g) {
    const c = g.ctx;
    const isGrand = g.mode === 1;
    const DISC_PAL = [
      { top: '#ff8da1', main: '#ef4444', rim: '#fecaca' },
      { top: '#fdba74', main: '#f97316', rim: '#fed7aa' },
      { top: '#fde047', main: '#eab308', rim: '#fef9c3' },
      { top: '#86efac', main: '#22c55e', rim: '#dcfce7' },
      { top: '#7dd3fc', main: '#0ea5e9', rim: '#e0f2fe' },
      { top: '#a5b4fc', main: '#6366f1', rim: '#e0e7ff' },
      { top: '#e879f9', main: '#c026d3', rim: '#fae8ff' }
    ];

    const PEG_X = [220, 480, 740];
    const BASE_Y = 418;
    const PEG_TOP = 166;
    const DISC_H = 26;

    const BTN_UNDO = { x: 112, y: 482, w: 150, h: 40 };
    const BTN_RESET = { x: 278, y: 482, w: 150, h: 40 };
    const BTN_HINT = { x: 444, y: 482, w: 204, h: 40 };
    const BTN_END = { x: 664, y: 482, w: 184, h: 40 };

    let numDiscs = isGrand ? 7 : 3;
    let pegs = [[], [], []], undoStack = [];
    let selectedPeg = -1, cursorPeg = 0, moves = 0, optimal = 7;
    let anim = null; // { disc, from, to, prog, x1, y1, x2, y2 }
    let hintPair = null, invalidShake = 0, towersSolved = 0, optimalSolves = 0, totalScore = 0;
    let celebrate = 0, t = 0, ended = false;

    const discW = d => 56 + d * 24;
    const discY = idx => BASE_Y - 14 - idx * DISC_H;

    function loadTower(n) {
      numDiscs = clamp(n, 3, 7);
      optimal = (1 << numDiscs) - 1;
      pegs = [[], [], []];
      for (let d = numDiscs; d >= 1; d--) pegs[0].push(d);
      undoStack = [];
      selectedPeg = -1;
      cursorPeg = 0;
      moves = 0;
      anim = null;
      hintPair = null;
      celebrate = 0;
    }

    // Exact mathematically optimal next move from ANY legal Hanoi state!
    function computeOptimalMove() {
      function solve(disc, dest) {
        if (disc <= 0) return null;
        const cur = pegs.findIndex(p => p.includes(disc));
        if (cur < 0) return null;
        if (cur === dest) return solve(disc - 1, dest);
        const aux = 3 - cur - dest;
        const topCur = pegs[cur][pegs[cur].length - 1];
        const topDst = pegs[dest].length ? pegs[dest][pegs[dest].length - 1] : 99;
        if (topCur === disc && topDst > disc) return { from: cur, to: dest };
        return solve(disc - 1, aux);
      }
      return solve(numDiscs, 2);
    }

    function tryMove(from, to, recordUndo = true) {
      if (anim || celebrate > 0 || ended || from === to) return false;
      if (!pegs[from].length) return false;
      const d = pegs[from][pegs[from].length - 1];
      const topDst = pegs[to].length ? pegs[to][pegs[to].length - 1] : 99;
      if (d > topDst) {
        invalidShake = 0.28;
        g.fx('hit');
        g.popup(PEG_X[to], PEG_TOP - 22, "Larger disc can't sit on smaller!", '#fb7185');
        return false;
      }
      const x1 = PEG_X[from], y1 = discY(pegs[from].length - 1);
      const x2 = PEG_X[to], y2 = discY(pegs[to].length);
      pegs[from].pop();
      anim = { disc: d, from, to, prog: 0, x1, y1, x2, y2, recordUndo };
      selectedPeg = -1;
      hintPair = null;
      g.fx('tap');
      tone(g, 52 + (8 - d) * 3, 0.08, 'triangle', 0.13);
      return true;
    }

    function selectOrMove(p) {
      if (anim || celebrate > 0 || ended) return;
      cursorPeg = p;
      if (selectedPeg < 0) {
        if (!pegs[p].length) { g.fx('tap'); return; }
        selectedPeg = p;
        g.fx('click');
        tone(g, 66, 0.05, 'sine', 0.1);
      } else if (selectedPeg === p) {
        selectedPeg = -1;
        g.fx('tap');
      } else {
        if (!tryMove(selectedPeg, p, true)) selectedPeg = -1;
      }
    }

    function drawDisc(x, y, d, lifted = false) {
      const w = discW(d), h = DISC_H - 2;
      const pal = DISC_PAL[(d - 1) % DISC_PAL.length];
      // Drop shadow
      rr(c, x - w / 2 + 2, y - h / 2 + 4, w, h, 11, 'rgba(0,0,0,0.38)');
      const grad = c.createLinearGradient(x - w / 2, y - h / 2, x - w / 2, y + h / 2);
      grad.addColorStop(0, pal.top);
      grad.addColorStop(0.55, pal.main);
      grad.addColorStop(1, shadeHex(pal.main, 0.58));
      rr(c, x - w / 2, y - h / 2, w, h, 11, grad, lifted ? '#ffffff' : pal.rim, lifted ? 2.5 : 1.5);
      // Specular gleam
      rr(c, x - w / 2 + 10, y - h / 2 + 3, w - 20, 4.5, 2.5, 'rgba(255,255,255,0.36)');
      txt(c, String(d), x, y + 1, 13, '#0b1020', 'center', 900);
    }

    loadTower(isGrand ? 7 : 3);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        if (invalidShake > 0) invalidShake = Math.max(0, invalidShake - dt);
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) {
            if (!isGrand && numDiscs < 7) loadTower(numDiscs + 1);
            else {
              ended = true;
              g.over('Tower of Hanoi Mastered!', `Solved ${numDiscs}-disc tower · ${optimalSolves} Optimal par solves`);
            }
          }
          return;
        }
        if (anim) {
          anim.prog += dt * 4.4;
          if (anim.prog >= 1) {
            pegs[anim.to].push(anim.disc);
            if (anim.recordUndo) {
              undoStack.push({ from: anim.from, to: anim.to });
              if (undoStack.length > 200) undoStack.shift();
              moves++;
            }
            const landX = anim.x2, landY = anim.y2;
            const dVal = anim.disc;
            const toPeg = anim.to;
            anim = null;
            const hScale = [52, 55, 57, 60, 62, 64, 67];
            const noteVal = hScale[clamp(numDiscs - dVal, 0, hScale.length - 1)];
            // Extra resonant harmonic if disc locks into its exact final bottom-up home on Peg 3!
            const homeIdx = numDiscs - dVal;
            const lockedHome = toPeg === 2 && pegs[2].length === homeIdx + 1 && pegs[2].every((v, k) => v === numDiscs - k);
            if (lockedHome) {
              chime(g, [noteVal, noteVal + 7, noteVal + 12], 0.22, 'triangle', 0.2);
              g.ring?.(landX, landY, '#4ade80', 38);
            } else {
              tone(g, noteVal, 0.1, 'triangle', 0.15);
            }
            g.burst(landX, landY, DISC_PAL[(dVal - 1) % DISC_PAL.length].top, 7);

            // Check win on Peg 3 (index 2)
            if (pegs[2].length === numDiscs) {
              towersSolved++;
              const isOpt = moves === optimal;
              if (isOpt) optimalSolves++;
              const eff = Math.round((optimal / Math.max(1, moves)) * 100);
              const pts = 200 + numDiscs * 120 + (isOpt ? 300 : Math.round(eff * 1.8));
              totalScore += pts;
              g.score(totalScore);
              g.fx('clear');
              fanfare(g, PEG_X[2], BASE_Y - 90, isOpt ? '#facc15' : '#4ade80');
              g.burst(PEG_X[2], BASE_Y - 90, '#facc15', 30);
              g.popup(PEG_X[2], PEG_TOP - 32, isOpt ? `OPTIMAL ${moves}/${optimal}! +${pts}` : `SOLVED (${eff}%) +${pts}`, isOpt ? '#facc15' : '#4ade80');
              if (numDiscs >= 3) g.medal(0);
              if (numDiscs >= 5 && isOpt) g.medal(1);
              if (numDiscs >= 7) g.medal(2);
              celebrate = 1.6;
            }
          }
        }
      },

      draw() {
        // Warm velvet workshop backdrop with overhead spotlight
        const bg = c.createRadialGradient(480, 145, 30, 480, 290, 620);
        bg.addColorStop(0, '#2b2038');
        bg.addColorStop(0.55, '#151224');
        bg.addColorStop(1, '#090712');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // Top HUD bar
        rr(c, 24, 14, 912, 52, 14, 'rgba(13,11,24,0.88)', 'rgba(250,204,21,0.26)', 1.3);
        txt(c, `TOWER OF HANOI · ${numDiscs} DISCS`, 46, 40, 18, '#fef08a', 'left', 800);
        txt(c, `MOVES: ${moves}`, 395, 40, 19, moves <= optimal ? '#4ade80' : '#facc15', 'center', 800);
        txt(c, `OPTIMAL PAR (2^${numDiscs}-1): ${optimal}`, 615, 40, 16, '#38bdf8', 'center', 800);
        const eff = moves === 0 ? 100 : Math.min(100, Math.round((optimal / moves) * 100));
        txt(c, `EFF ${eff}%`, 896, 40, 16, eff === 100 ? '#4ade80' : '#cbd5e1', 'right', 800);

        // Subtle emerald progress aura around Peg 3 (GOAL) as home discs stack up!
        let homeLocked = 0;
        for (let i = 0; i < pegs[2].length; i++) {
          if (pegs[2][i] === numDiscs - i) homeLocked++; else break;
        }
        if (homeLocked > 0) {
          const gg = c.createRadialGradient(PEG_X[2], BASE_Y - 70, 12, PEG_X[2], BASE_Y - 70, 155);
          gg.addColorStop(0, `rgba(74,222,128,${(0.1 + (homeLocked / numDiscs) * 0.22).toFixed(2)})`);
          gg.addColorStop(1, 'rgba(74,222,128,0)');
          c.fillStyle = gg;
          c.beginPath(); c.arc(PEG_X[2], BASE_Y - 70, 155, 0, TAU); c.fill();
        }

        // Polished mahogany pedestal base
        const mah = c.createLinearGradient(0, BASE_Y, 0, BASE_Y + 34);
        mah.addColorStop(0, '#92400e');
        mah.addColorStop(0.35, '#78350f');
        mah.addColorStop(1, '#451a03');
        rr(c, 84, BASE_Y, 792, 34, 12, mah, '#d97706', 2);
        rr(c, 96, BASE_Y + 4, 768, 5, 3, 'rgba(254,243,199,0.22)');

        // Draw 3 gleaming brushed-brass pegs
        for (let p = 0; p < 3; p++) {
          const px = PEG_X[p];
          const isCur = cursorPeg === p;
          const isSel = selectedPeg === p;
          const isGoal = p === 2;
          // Peg highlight lane
          if (isCur || isSel) {
            rr(c, px - 110, 120, 220, BASE_Y - 120, 16,
              isSel ? 'rgba(250,204,21,0.09)' : 'rgba(56,189,248,0.06)',
              isSel ? 'rgba(250,204,21,0.45)' : 'rgba(56,189,248,0.24)', 1.5);
          }
          // Brass rod + polished crown glint
          const brass = c.createLinearGradient(px - 8, 0, px + 8, 0);
          brass.addColorStop(0, '#92400e');
          brass.addColorStop(0.38, '#fef08a');
          brass.addColorStop(0.7, '#d97706');
          brass.addColorStop(1, '#78350f');
          rr(c, px - 8, PEG_TOP, 16, BASE_Y - PEG_TOP + 2, [8, 8, 2, 2], brass, '#fde68a', 1);
          c.beginPath(); c.arc(px - 2, PEG_TOP + 7, 3, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.65)'; c.fill();
          // Peg base collar
          rr(c, px - 22, BASE_Y - 4, 44, 8, 4, '#b45309', '#fef08a', 1);
          // Peg number plaque on mahogany base
          rr(c, px - 42, BASE_Y + 8, 84, 20, 6, isGoal ? 'rgba(22,163,74,0.35)' : 'rgba(15,23,42,0.55)',
            isGoal ? '#4ade80' : 'rgba(254,240,138,0.35)', 1.2);
          txt(c, isGoal ? '3 · GOAL' : `PEG ${p + 1}`, px, BASE_Y + 19, 11, isGoal ? '#86efac' : '#fef08a', 'center', 800);
        }

        // Draw Hint Arc Arrow if active
        if (hintPair) {
          const x1 = PEG_X[hintPair.from], x2 = PEG_X[hintPair.to];
          const midX = (x1 + x2) / 2, arcY = 104 + Math.sin(t * 7) * 5;
          c.strokeStyle = '#facc15'; c.lineWidth = 3.5; c.setLineDash([7, 5]);
          c.beginPath(); c.moveTo(x1, PEG_TOP - 14); c.quadraticCurveTo(midX, arcY, x2, PEG_TOP - 14); c.stroke();
          c.setLineDash([]);
          c.fillStyle = '#facc15';
          c.beginPath(); c.moveTo(x2, PEG_TOP - 8); c.lineTo(x2 - 8, PEG_TOP - 22); c.lineTo(x2 + 8, PEG_TOP - 22); c.closePath(); c.fill();
          txt(c, `MOVE ${hintPair.from + 1} → ${hintPair.to + 1}`, midX, arcY + 4, 12, '#fef08a', 'center', 800);
        }

        // Draw stacked discs
        for (let p = 0; p < 3; p++) {
          const stack = pegs[p];
          for (let i = 0; i < stack.length; i++) {
            const isTopSel = selectedPeg === p && i === stack.length - 1;
            const shakeX = (isTopSel && invalidShake > 0) ? Math.sin(invalidShake * 55) * 9 : 0;
            const dy = isTopSel ? PEG_TOP - 26 + Math.sin(t * 6) * 3 : discY(i);
            drawDisc(PEG_X[p] + shakeX, dy, stack[i], isTopSel);
          }
        }

        // Draw in-flight animated disc along smooth 3-phase lift-glide-drop arc!
        if (anim) {
          const p = anim.prog;
          const liftY = PEG_TOP - 34;
          let dx, dy;
          if (p < 0.3) {
            const f = p / 0.3;
            dx = anim.x1;
            dy = anim.y1 + (liftY - anim.y1) * (1 - Math.pow(1 - f, 2));
          } else if (p < 0.72) {
            const f = (p - 0.3) / 0.42;
            const e = f * f * (3 - 2 * f);
            dx = anim.x1 + (anim.x2 - anim.x1) * e;
            dy = liftY - Math.sin(f * PI) * 24;
          } else {
            const f = (p - 0.72) / 0.28;
            dx = anim.x2;
            dy = liftY + (anim.y2 - liftY) * (f * f);
          }
          drawDisc(dx, dy, anim.disc, true);
        }

        // Bottom controls
        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length || !!anim, size: 14 });
        studioBtn(c, BTN_RESET, 'Reset (X)', { disabled: !!anim, size: 14 });
        studioBtn(c, BTN_HINT, 'Optimal Hint (H)', { active: !!hintPair, accent: '#facc15', size: 14 });
        studioBtn(c, BTN_END, towersSolved > 0 ? 'Bank & Finish' : 'End Session', {
          active: towersSolved > 0, accent: '#4ade80', size: 14
        });
        txt(c, 'Click Pegs or press 1 2 3 · Move entire stack to Peg 3', 480, 466, 12, '#94a3b8', 'center', 600);
      },

      key(code) {
        if (ended || anim || celebrate > 0) return;
        if (code === 'KeyZ' && undoStack.length) {
          const last = undoStack.pop();
          const d = pegs[last.to].pop();
          pegs[last.from].push(d);
          moves = Math.max(0, moves - 1);
          selectedPeg = -1; hintPair = null;
          g.fx('tap');
          return;
        }
        if (code === 'KeyX') { loadTower(numDiscs); g.fx('click'); return; }
        if (code === 'KeyH') {
          hintPair = computeOptimalMove();
          if (hintPair) { g.fx('click'); g.popup(480, 92, `OPTIMAL: PEG ${hintPair.from + 1} → PEG ${hintPair.to + 1}`, '#facc15'); }
          return;
        }
        if (code === 'Digit1') { selectOrMove(0); return; }
        if (code === 'Digit2') { selectOrMove(1); return; }
        if (code === 'Digit3') { selectOrMove(2); return; }
        if (code === 'ArrowLeft' || code === 'KeyA') { cursorPeg = (cursorPeg + 2) % 3; g.fx('click'); return; }
        if (code === 'ArrowRight' || code === 'KeyD') { cursorPeg = (cursorPeg + 1) % 3; g.fx('click'); return; }
        if (code === 'Space' || code === 'Enter') { selectOrMove(cursorPeg); }
      },

      pointer(type, x, y) {
        if (ended || anim || celebrate > 0) return;
        if (type === 'down') {
          if (hitRect(x, y, BTN_UNDO) && undoStack.length) { this.key('KeyZ'); return; }
          if (hitRect(x, y, BTN_RESET)) { loadTower(numDiscs); g.fx('click'); return; }
          if (hitRect(x, y, BTN_HINT)) { this.key('KeyH'); return; }
          if (hitRect(x, y, BTN_END)) {
            ended = true;
            g.over('Tower of Hanoi Summary', `Cleared ${towersSolved} towers · ${optimalSolves} Optimal par solves`);
            return;
          }
          if (y >= 95 && y <= BASE_Y + 38) {
            const p = x < 350 ? 0 : x < 610 ? 1 : 2;
            selectOrMove(p);
          }
        }
      }
    };
  }

  registerGame({
    id: 'hanoi',
    title: 'Tower of Hanoi',
    cat: 'Puzzle',
    counterpart: 'Tower of Hanoi',
    create: createHanoi,
    description: 'Transfer the graduated neon-rimmed discs to Peg 3 without ever placing a larger disc atop a smaller one. Beat the optimal 2^n - 1 par!',
    guide: 'Click peg|Lift & drop disc,1 2 3|Select peg directly,← → + Space|Pick & drop,Z|Undo,H|Optimal move hint,X|Reset tower',
    modes: ['3→7 Progressive', '7-Disc Grandmaster'],
    modeDetails: [
      'Climb from a quick 3-disc warmup (7 moves) all the way up to the legendary 7-disc tower (127 moves)!',
      'Face the full 7-disc Grandmaster tower immediately — 127 optimal moves of pure recursive harmony.'
    ],
    mastery: [
      'Move Disc 1 in the same cyclic direction every other turn (Right for odd towers, Left for even towers).',
      'Solve the 3-disc tower',
      'Solve a 5-disc or larger tower in optimal 2^n - 1 moves',
      'Conquer the 7-disc tower'
    ],
    playTips: 'Click a peg (or press 1, 2, 3) to lift its top disc, then click the target peg to drop it along a smooth arc. The Optimal Hint computes the mathematically shortest move from any legal state!',
    aliases: 'tower of hanoi discs pegs brass recursive math logic classic puzzle',
    soundBank: 9,
    controller: ['Space', 'KeyZ', 'KeyH', 'KeyX', 'Digit1', 'Digit2', 'Digit3'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, sparkle, float, rr } = h;
      sky('#1c132b', '#2b1d3d', '#0c0816');
      glow(300, 165, 190, '#facc1544');
      glow(445, 200, 110, '#4ade8033');
      // Mahogany base
      rr(c, 64, 248, 472, 28, 10, '#78350f', '#d97706', 2.4);
      // 3 brass pegs
      for (const px of [156, 300, 444]) {
        rr(c, px - 6, 86, 12, 164, 6, '#eab308', '#fef08a', 1.4);
      }
      // Left stack discs
      const cols = ['#c026d3', '#6366f1', '#0ea5e9', '#22c55e', '#eab308', '#ef4444'];
      for (let i = 0; i < 5; i++) {
        const w = 132 - i * 18;
        rr(c, 156 - w / 2, 226 - i * 22, w, 20, 9, cols[i], '#ffffffaa', 1.5);
      }
      // Mid disc hovering in an arc!
      rr(c, 300 - 28, 72 + float * 6, 56, 20, 9, cols[5], '#ffffff', 2.2);
      c.strokeStyle = '#fef08a99'; c.lineWidth = 3; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(156, 114); c.quadraticCurveTo(228, 48, 294, 72 + float * 6); c.stroke();
      c.setLineDash([]);
      sparkle(300, 58 + float * 6, 14, '#fef08a');
    }
  });

  // =========================================================================
  // 8. KENKEN GRID (KenKen / Calcudoku) — id: 'kakuro'
  // =========================================================================
  function createKenKen(g) {
    const c = g.ctx;
    const N = g.mode === 0 ? 4 : g.mode === 1 ? 5 : 6;
    const BOARD_PX = 420;
    const BX = 132, BY = 68;
    const CELL = BOARD_PX / N;

    const BTN_NOTES = { x: 642, y: 274, w: 134, h: 40 };
    const BTN_ERASE = { x: 788, y: 274, w: 134, h: 40 };
    const BTN_CHECK = { x: 642, y: 324, w: 134, h: 40 };
    const BTN_HINT = { x: 788, y: 324, w: 134, h: 40 };
    const BTN_UNDO = { x: 642, y: 374, w: 134, h: 38 };
    const BTN_NEW = { x: 788, y: 374, w: 134, h: 38 };
    const BTN_END = { x: 642, y: 468, w: 280, h: 42 };

    let sol = [], grid = [], notes = [], cages = [], cellCage = [];
    let selected = 0, noteMode = false, undoStack = [];
    let puzzleNum = 1, solvedCount = 0, usedHint = false, totalScore = 0;
    let checkFlash = 0, elapsed = 0, celebrate = 0, ended = false;

    function makeLatinSquare(n) {
      const base = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, col) => ((r + col) % n) + 1));
      const rowOrd = shuffleRoll(Array.from({ length: n }, (_, i) => i));
      const colOrd = shuffleRoll(Array.from({ length: n }, (_, i) => i));
      const symOrd = shuffleRoll(Array.from({ length: n }, (_, i) => i + 1));
      const out = Array(n * n).fill(0);
      for (let r = 0; r < n; r++) {
        for (let col = 0; col < n; col++) {
          out[r * n + col] = symOrd[base[rowOrd[r]][colOrd[col]] - 1];
        }
      }
      return out;
    }

    function cageValid(cg, vals) {
      if (cg.cells.length === 1) return vals[0] === cg.target;
      if (cg.op === '+') return vals.reduce((a, b) => a + b, 0) === cg.target;
      if (cg.op === '×') return vals.reduce((a, b) => a * b, 1) === cg.target;
      if (cg.op === '-') return Math.abs(vals[0] - vals[1]) === cg.target;
      if (cg.op === '÷') {
        const hi = Math.max(vals[0], vals[1]), lo = Math.min(vals[0], vals[1]);
        return lo > 0 && hi / lo === cg.target;
      }
      return false;
    }

    function partitionCages(latin) {
      const assigned = new Int8Array(N * N).fill(-1);
      const list = [];
      const order = shuffleRoll(Array.from({ length: N * N }, (_, i) => i));
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      let singletons = 0;

      for (const start of order) {
        if (assigned[start] !== -1) continue;
        const cid = list.length;
        const cells = [start];
        assigned[start] = cid;
        const want = singletons < 1 && gameRoll() < 0.14 ? 1 : (gameRoll() < 0.62 ? 2 : 3);
        while (cells.length < want) {
          const frontier = [];
          for (const u of cells) {
            const ur = Math.floor(u / N), uc = u % N;
            for (const [dr, dc] of dirs) {
              const nr = ur + dr, nc = uc + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && assigned[nr * N + nc] === -1) {
                frontier.push(nr * N + nc);
              }
            }
          }
          if (!frontier.length) break;
          const pick = frontier[Math.floor(gameRoll() * frontier.length)];
          assigned[pick] = cid;
          cells.push(pick);
        }
        cells.sort((a, b) => a - b);
        if (cells.length === 1) singletons++;
        const vals = cells.map(i => latin[i]);
        let op = '', target = vals[0];
        if (cells.length === 2) {
          const hi = Math.max(vals[0], vals[1]), lo = Math.min(vals[0], vals[1]);
          if (hi % lo === 0 && hi / lo >= 2 && gameRoll() < 0.45) { op = '÷'; target = hi / lo; }
          else if (gameRoll() < 0.44) { op = '-'; target = hi - lo; }
          else if (gameRoll() < 0.52) { op = '×'; target = hi * lo; }
          else { op = '+'; target = hi + lo; }
        } else if (cells.length === 3) {
          const prod = vals[0] * vals[1] * vals[2];
          if (prod <= 90 && gameRoll() < 0.46) { op = '×'; target = prod; }
          else { op = '+'; target = vals[0] + vals[1] + vals[2]; }
        }
        list.push({ id: cid, cells, op, target, anchor: cells[0] });
      }
      return { cages: list, cellCage: Array.from(assigned) };
    }

    // Fast bounded uniqueness score (prefer unique-solution cages on 4x4 & 5x5!)
    function countSolutions(cgs, map, maxNodes = 900) {
      const b = Array(N * N).fill(0);
      let sols = 0, nodes = 0;
      const cellToCage = map.map(cid => cgs[cid]);
      function bt(idx) {
        if (sols >= 2 || ++nodes > maxNodes) return;
        if (idx === N * N) { sols++; return; }
        const r = Math.floor(idx / N), col = idx % N;
        const cg = cellToCage[idx];
        for (let v = 1; v <= N; v++) {
          let ok = true;
          for (let k = 0; k < N; k++) {
            if (b[r * N + k] === v || b[k * N + col] === v) { ok = false; break; }
          }
          if (!ok) continue;
          b[idx] = v;
          if (cg.cells.every(ci => b[ci] > 0)) {
            if (!cageValid(cg, cg.cells.map(ci => b[ci]))) { b[idx] = 0; continue; }
          }
          bt(idx + 1);
          b[idx] = 0;
        }
      }
      bt(0);
      return sols;
    }

    function generatePuzzle(num) {
      puzzleNum = num;
      sol = makeLatinSquare(N);
      let best = null, bestSols = 99;
      const tries = N <= 5 ? 8 : 3;
      for (let i = 0; i < tries; i++) {
        const p = partitionCages(sol);
        const s = N <= 5 ? countSolutions(p.cages, p.cellCage, N === 4 ? 1200 : 800) : 1;
        if (s < bestSols) { bestSols = s; best = p; }
        if (s === 1) break;
      }
      cages = best.cages;
      cellCage = best.cellCage;
      grid = Array(N * N).fill(0);
      notes = Array.from({ length: N * N }, () => new Set());
      // Pre-fill any 1-cell singleton cages as crisp starting anchors? Better: let user enter them OR leave clean (just like real KenKen, 1-cell cages show their freebie number!).
      undoStack = [];
      selected = 0;
      usedHint = false;
      checkFlash = 0;
      celebrate = 0;
    }

    function isRowColConflict(idx) {
      const v = grid[idx];
      if (!v) return false;
      const r = Math.floor(idx / N), col = idx % N;
      for (let k = 0; k < N; k++) {
        if (k !== col && grid[r * N + k] === v) return true;
        if (k !== r && grid[k * N + col] === v) return true;
      }
      return false;
    }

    function checkSolved() {
      if (grid.some(v => v === 0)) return false;
      for (let i = 0; i < N * N; i++) if (isRowColConflict(i)) return false;
      for (const cg of cages) {
        if (!cageValid(cg, cg.cells.map(ci => grid[ci]))) return false;
      }
      solvedCount++;
      const pts = (N === 4 ? 320 : N === 5 ? 520 : 780) + (usedHint ? 0 : 200);
      totalScore += pts;
      g.score(totalScore);
      g.fx('clear');
      tone(g, 72, 0.12, 'triangle', 0.16);
      tone(g, 79, 0.18, 'triangle', 0.16);
      for (const bx of [220, 342, 464]) g.burst(bx, 270, '#4ade80', 18);
      g.popup(BX + BOARD_PX / 2, BY + BOARD_PX / 2 - 20, `KENKEN SOLVED! +${pts}`, '#4ade80');
      g.medal(0);
      if (N >= 5 && !usedHint) g.medal(1);
      if (solvedCount >= 3 || N === 6) g.medal(2);
      celebrate = 1.5;
      return true;
    }

    function enterDigit(d) {
      if (ended || celebrate > 0) return;
      if (noteMode && d > 0) {
        if (grid[selected] !== 0) return;
        const set = notes[selected];
        if (set.has(d)) set.delete(d); else set.add(d);
        g.fx('click');
        return;
      }
      if (grid[selected] === d) return;
      undoStack.push({ idx: selected, prev: grid[selected] });
      if (undoStack.length > 100) undoStack.shift();
      grid[selected] = d;
      if (d > 0) {
        notes[selected].clear();
        // Auto-clear matching pencil notes in same row & col
        const r = Math.floor(selected / N), col = selected % N;
        for (let k = 0; k < N; k++) {
          notes[r * N + k].delete(d);
          notes[k * N + col].delete(d);
        }
        g.fx('tap');
        tone(g, 56 + d * 3, 0.06, 'triangle', 0.11);
        checkSolved();
      } else {
        g.fx('click');
      }
    }

    function doHint() {
      if (ended || celebrate > 0) return;
      // Pick selected cell if empty/wrong, else first empty/wrong cell
      let target = (grid[selected] !== sol[selected]) ? selected : -1;
      if (target < 0) target = grid.findIndex((v, i) => v !== sol[i]);
      if (target < 0) return;
      usedHint = true;
      selected = target;
      undoStack.push({ idx: target, prev: grid[target] });
      grid[target] = sol[target];
      notes[target].clear();
      const rx = BX + ((target % N) + 0.5) * CELL, ry = BY + (Math.floor(target / N) + 0.5) * CELL;
      g.ring?.(rx, ry, '#facc15', 34);
      g.popup(rx, ry - 20, `HINT: ${sol[target]}`, '#facc15');
      g.fx('score');
      checkSolved();
    }

    function keypadRects() {
      const list = [];
      for (let d = 1; d <= N; d++) {
        const i = d - 1;
        const cols = N === 4 ? 4 : 3;
        const w = cols === 4 ? 64 : 88;
        const x = 642 + (i % cols) * (w + 8);
        const y = 162 + Math.floor(i / cols) * 52;
        list.push({ d, x, y, w, h: 44 });
      }
      return list;
    }

    generatePuzzle(1);

    return {
      update(dt) {
        if (ended) return;
        elapsed += dt;
        if (checkFlash > 0) checkFlash = Math.max(0, checkFlash - dt);
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) generatePuzzle(puzzleNum + 1);
        }
      },

      draw() {
        bgStudio(c, '#162436', '#070b14', 'rgba(56,189,248,0.05)');

        // Outer board frame
        rr(c, BX - 10, BY - 10, BOARD_PX + 20, BOARD_PX + 20, 16, '#090f1d', '#38bdf866', 2);

        // Compute cage states
        const cageStatus = cages.map(cg => {
          const vals = cg.cells.map(ci => grid[ci]);
          if (vals.some(v => v === 0)) return 0; // incomplete
          return cageValid(cg, vals) ? 1 : -1;
        });

        // Draw cells
        for (let r = 0; r < N; r++) {
          for (let col = 0; col < N; col++) {
            const idx = r * N + col;
            const x = BX + col * CELL, y = BY + r * CELL;
            const st = cageStatus[cellCage[idx]];
            const conflict = isRowColConflict(idx);
            const wrongCheck = checkFlash > 0 && grid[idx] > 0 && grid[idx] !== sol[idx];
            const isSel = selected === idx;
            const sameCage = cellCage[idx] === cellCage[selected];

            let fill = '#0f172a';
            if (wrongCheck || conflict || st === -1) fill = 'rgba(239,68,68,0.22)';
            else if (st === 1) fill = 'rgba(34,197,94,0.16)';
            else if (sameCage) fill = 'rgba(56,189,248,0.1)';
            if (isSel) fill = 'rgba(56,189,248,0.24)';

            c.fillStyle = fill;
            c.fillRect(x, y, CELL, CELL);
            c.strokeStyle = 'rgba(148,163,184,0.2)';
            c.lineWidth = 1;
            c.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);

            // Digit or pencil notes
            const val = grid[idx];
            if (val > 0) {
              const colTxt = (wrongCheck || conflict || st === -1) ? '#fca5a5' : st === 1 ? '#86efac' : '#f8fafc';
              txt(c, String(val), x + CELL / 2, y + CELL * 0.59, Math.round(CELL * 0.44), colTxt, 'center', 800);
            } else if (notes[idx].size > 0) {
              const fs = Math.max(10, Math.round(CELL * 0.16));
              for (const nVal of notes[idx]) {
                const ni = nVal - 1;
                const nx = x + CELL * (0.24 + (ni % 3) * 0.26);
                const ny = y + CELL * (0.50 + Math.floor(ni / 3) * 0.26);
                txt(c, String(nVal), nx, ny, fs, '#94a3b8', 'center', 700);
              }
            }
          }
        }

        // Draw BOLD bright cage borders & top-left arithmetic clue badges!
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 3.2;
        c.lineCap = 'square';
        for (let r = 0; r < N; r++) {
          for (let col = 0; col < N; col++) {
            const idx = r * N + col, cid = cellCage[idx];
            const x = BX + col * CELL, y = BY + r * CELL;
            if (r === 0 || cellCage[(r - 1) * N + col] !== cid) {
              c.beginPath(); c.moveTo(x, y); c.lineTo(x + CELL, y); c.stroke();
            }
            if (r === N - 1 || cellCage[(r + 1) * N + col] !== cid) {
              c.beginPath(); c.moveTo(x, y + CELL); c.lineTo(x + CELL, y + CELL); c.stroke();
            }
            if (col === 0 || cellCage[r * N + col - 1] !== cid) {
              c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + CELL); c.stroke();
            }
            if (col === N - 1 || cellCage[r * N + col + 1] !== cid) {
              c.beginPath(); c.moveTo(x + CELL, y); c.lineTo(x + CELL, y + CELL); c.stroke();
            }
          }
        }

        for (const cg of cages) {
          const r = Math.floor(cg.anchor / N), col = cg.anchor % N;
          const x = BX + col * CELL + 7, y = BY + r * CELL + 15;
          const st = cageStatus[cg.id];
          const clueCol = st === 1 ? '#4ade80' : st === -1 ? '#fb7185' : '#facc15';
          txt(c, cg.target + cg.op, x, y, Math.max(13, Math.round(CELL * 0.19)), clueCol, 'left', 900);
        }

        // Selected cell crisp glow border
        const sr = Math.floor(selected / N), sc = selected % N;
        rr(c, BX + sc * CELL + 3, BY + sr * CELL + 3, CELL - 6, CELL - 6, 6, null, '#38bdf8', 3);

        // Title & hint bar
        txt(c, `KENKEN ${N}×${N} · GRID #${puzzleNum}`, BX + BOARD_PX / 2, 32, 19, '#f8fafc', 'center', 800);
        txt(c, `Fill 1–${N} once per row & column · Match every bold cage's math target!`, BX + BOARD_PX / 2, 514, 13, '#94a3b8', 'center', 600);

        // Right Studio Panel
        rr(c, 624, 48, 316, 476, 18, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, 'CALCUDOKU PAD', 782, 78, 15, '#38bdf8', 'center', 800);

        rr(c, 642, 96, 280, 54, 12, 'rgba(15,23,42,0.85)', 'rgba(255,255,255,0.1)', 1);
        txt(c, `TIME ${fmtTime(elapsed)}`, 714, 123, 17, '#f8fafc', 'center', 800);
        txt(c, `SOLVED ${solvedCount}`, 850, 123, 17, '#4ade80', 'center', 800);

        // Digit keypad 1..N
        for (const k of keypadRects()) {
          studioBtn(c, k, String(k.d), {
            active: !noteMode && grid[selected] === k.d,
            accent: noteMode ? '#facc15' : '#38bdf8',
            size: 20
          });
        }

        studioBtn(c, BTN_NOTES, noteMode ? 'Notes: ON (N)' : 'Notes: OFF (N)', { active: noteMode, accent: '#facc15', size: 13 });
        studioBtn(c, BTN_ERASE, 'Erase (Del)', { size: 13 });
        studioBtn(c, BTN_CHECK, 'Check (C)', { active: checkFlash > 0, accent: '#38bdf8', size: 13 });
        studioBtn(c, BTN_HINT, 'Hint (H)', { accent: '#facc15', size: 13 });
        studioBtn(c, BTN_UNDO, 'Undo (Z)', { disabled: !undoStack.length, size: 13 });
        studioBtn(c, BTN_NEW, 'New Grid', { size: 13 });

        txt(c, usedHint ? 'Hint used on this grid' : 'No-Hint Silver Eligible!', 782, 438, 12, usedHint ? '#94a3b8' : '#4ade80', 'center', 700);
        studioBtn(c, BTN_END, solvedCount > 0 ? 'Bank Score & Finish' : 'End Session', {
          active: solvedCount > 0, accent: '#4ade80', size: 15
        });
      },

      key(code) {
        if (ended || celebrate > 0) return;
        const r = Math.floor(selected / N), col = selected % N;
        if (code === 'ArrowUp' || code === 'KeyW') { selected = Math.max(0, r - 1) * N + col; return; }
        if (code === 'ArrowDown' || code === 'KeyS') { selected = Math.min(N - 1, r + 1) * N + col; return; }
        if (code === 'ArrowLeft' || code === 'KeyA') { selected = r * N + Math.max(0, col - 1); return; }
        if (code === 'ArrowRight' || code === 'KeyD') { selected = r * N + Math.min(N - 1, col + 1); return; }
        if (code === 'KeyN') { noteMode = !noteMode; g.fx('click'); return; }
        if (code === 'KeyC') { checkFlash = 1.6; g.fx('click'); g.popup(BX + BOARD_PX / 2, BY - 16, 'CHECKING ENTRIES', '#38bdf8'); return; }
        if (code === 'KeyH') { doHint(); return; }
        if (code === 'KeyZ' && undoStack.length) {
          const u = undoStack.pop();
          grid[u.idx] = u.prev; selected = u.idx; g.fx('tap'); return;
        }
        if (code === 'Backspace' || code === 'Delete' || code === 'Digit0') { enterDigit(0); return; }
        if (code.startsWith('Digit') || code.startsWith('Numpad')) {
          const d = parseInt(code.slice(-1), 10);
          if (d >= 1 && d <= N) enterDigit(d);
        }
      },

      pointer(type, x, y) {
        if (ended || celebrate > 0 || type !== 'down') return;
        for (const k of keypadRects()) {
          if (hitRect(x, y, k)) { enterDigit(k.d); return; }
        }
        if (hitRect(x, y, BTN_NOTES)) { noteMode = !noteMode; g.fx('click'); return; }
        if (hitRect(x, y, BTN_ERASE)) { enterDigit(0); return; }
        if (hitRect(x, y, BTN_CHECK)) { this.key('KeyC'); return; }
        if (hitRect(x, y, BTN_HINT)) { doHint(); return; }
        if (hitRect(x, y, BTN_UNDO) && undoStack.length) { this.key('KeyZ'); return; }
        if (hitRect(x, y, BTN_NEW)) { generatePuzzle(puzzleNum); g.fx('click'); return; }
        if (hitRect(x, y, BTN_END)) {
          ended = true;
          g.over('KenKen Session Complete', `Solved ${solvedCount} ${N}×${N} Calcudoku grids`);
          return;
        }
        const col = Math.floor((x - BX) / CELL), row = Math.floor((y - BY) / CELL);
        if (col >= 0 && col < N && row >= 0 && row < N) {
          selected = row * N + col;
          g.fx('click');
        }
      }
    };
  }

  registerGame({
    id: 'kakuro',
    title: 'KenKen Grid',
    cat: 'Puzzle',
    counterpart: 'KenKen / Calcudoku',
    create: createKenKen,
    description: 'Fill each row and column with unique digits 1–N while satisfying every bold-outlined arithmetic cage (+, −, ×, ÷).',
    guide: 'Click / Arrows|Select cell,1–6|Enter digit,N|Pencil notes,C|Check errors,H|Reveal hint,Z|Undo,Backspace|Erase',
    modes: ['4×4 Quick', '5×5 Classic', '6×6 Expert'],
    modeDetails: [
      'Snappy 4×4 Latin-square cages — ideal for rapid arithmetic deduction.',
      'Balanced 5×5 Calcudoku with rich multiplication, division, and difference cages.',
      'Deep 6×6 Expert KenKen grids with pencil notes and live cage math verification.'
    ],
    mastery: [
      'Start with 1-cell freebies and division/multiplication cages whose factors severely limit valid digits.',
      'Solve your first KenKen grid',
      'Solve a 5×5 or 6×6 grid without using Hint',
      'Solve 3 grids in one session or conquer a 6×6 Expert grid'
    ],
    playTips: 'Every row and column holds each digit 1–N exactly once, and digits inside each bold cage must combine via its operator (+, −, ×, ÷) to equal the corner target. Completed cages glow green when correct and red if off!',
    aliases: 'kenken calcudoku kakuro math sudoku arithmetic cages latin square grid puzzle',
    soundBank: 9,
    controller: ['KeyN', 'KeyZ', 'KeyH', 'KeyC'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, sparkle, float, rr, txt } = h;
      sky('#0c172b', '#172a45', '#070c17');
      glow(300, 160, 185, '#38bdf844');
      const gx = 176, gy = 36, s = 62;
      rr(c, gx - 10, gy - 10, s * 4 + 20, s * 4 + 20, 16, '#0a1222', '#38bdf8', 2.4);
      const fills = ['#0f2942','#0f2942','#133629','#133629','#2a1f3d','#0f1c33','#133629','#2b2615','#2a1f3d','#0f1c33','#0f1c33','#2b2615','#16293d','#16293d','#291a2e','#291a2e'];
      const digits = ['3','4','2','1','4','2','1','3','1','3','4','2','2','1','3','4'];
      for (let i = 0; i < 16; i++) {
        const r = Math.floor(i / 4), col = i % 4;
        rr(c, gx + col * s + 1, gy + r * s + 1, s - 2, s - 2, 4, fills[i], 'rgba(148,163,184,0.22)', 1);
        txt(c, digits[i], gx + (col + 0.5) * s, gy + (r + 0.62) * s, 26, '#f8fafc', 'center', 800);
      }
      // Bold cage outlines & clues
      c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
      c.strokeRect(gx, gy, s * 2, s);
      c.strokeRect(gx + s * 2, gy, s * 2, s);
      c.strokeRect(gx, gy + s, s, s * 2);
      c.strokeRect(gx + s * 3, gy + s, s, s * 2);
      c.strokeRect(gx, gy + s * 3, s * 2, s);
      c.strokeRect(gx + s * 2, gy + s * 3, s * 2, s);
      txt(c, '12×', gx + 7, gy + 14, 13, '#facc15', 'left', 900);
      txt(c, '2÷', gx + s * 2 + 7, gy + 14, 13, '#4ade80', 'left', 900);
      txt(c, '3−', gx + 7, gy + s + 14, 13, '#38bdf8', 'left', 900);
      txt(c, '5+', gx + s * 3 + 7, gy + s + 14, 13, '#f472b6', 'left', 900);
      txt(c, '3+', gx + 7, gy + s * 3 + 14, 13, '#facc15', 'left', 900);
      txt(c, '12×', gx + s * 2 + 7, gy + s * 3 + 14, 13, '#4ade80', 'left', 900);
      sparkle(468, 86 + float * 5, 14, '#facc15');
    }
  });

  // =========================================================================
  // 9. SHADOW TANGRAM (Tangram) — id: 'tangram'
  // =========================================================================
  function createTangram(g) {
    const c = g.ctx;
    const isZen = g.mode === 1;
    const TAN_BASE = {
      LT: [[-2, -1], [2, -1], [0, 1]],
      MT: [[-1, -1], [1, -1], [-1, 1]],
      ST: [[-1, -0.5], [1, -0.5], [0, 0.5]],
      SQ: [[0, -1], [1, 0], [0, 1], [-1, 0]],
      PG: [[-1.5, -0.5], [0.5, -0.5], [1.5, 0.5], [-0.5, 0.5]]
    };
    const TAN_DEFS = [
      { t: 'LT', col: '#ff5e7e', name: 'Large Tri 1' },
      { t: 'LT', col: '#38bdf8', name: 'Large Tri 2' },
      { t: 'MT', col: '#facc15', name: 'Medium Tri' },
      { t: 'ST', col: '#4ade80', name: 'Small Tri 1' },
      { t: 'ST', col: '#c084fc', name: 'Small Tri 2' },
      { t: 'SQ', col: '#fb923c', name: 'Square' },
      { t: 'PG', col: '#2dd4bf', name: 'Parallelogram' }
    ];

    const BTN_ROTL = { x: 668, y: 214, w: 126, h: 40 };
    const BTN_ROTR = { x: 804, y: 214, w: 126, h: 40 };
    const BTN_FLIP = { x: 668, y: 264, w: 126, h: 40 };
    const BTN_HINT = { x: 804, y: 264, w: 126, h: 40 };
    const BTN_RESET = { x: 668, y: 314, w: 262, h: 38 };
    const BTN_PREV = { x: 668, y: 362, w: 126, h: 36 };
    const BTN_NEXT = { x: 804, y: 362, w: 126, h: 36 };
    const BTN_SEAM = { x: 668, y: 408, w: 262, h: 36 };
    const BTN_END = { x: 668, y: 472, w: 262, h: 42 };

    // Fast offscreen mask evaluator (112x112) for exact live % Match coverage
    const MASK_SZ = 112;
    const tCanvas = document.createElement('canvas');
    const pCanvas = document.createElement('canvas');
    tCanvas.width = pCanvas.width = MASK_SZ;
    tCanvas.height = pCanvas.height = MASK_SZ;
    const tCtx = tCanvas.getContext('2d', { willReadFrequently: true });
    const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
    let targetMask = null, targetPx = 1;

    let stageIdx = 0, silName = '', slots = [], pieces = [];
    let unitPx = 36, boardCX = 335, boardCY = 278;
    let maskMinX = 0, maskMinY = 0, maskSpan = 300;
    let selected = 0, drag = null, matchPct = 0, showSeams = isZen;
    let usedHint = false, solvedSet = new Set(), noHintClears = 0, totalScore = 0;
    let celebrate = 0, t = 0, ended = false;

    function worldPoly(p) {
      const base = TAN_BASE[p.t];
      const ang = (p.r * PI) / 4;
      const co = Math.cos(ang), si = Math.sin(ang);
      const fl = p.f ? -1 : 1;
      return base.map(([bx, by]) => [
        p.x + (bx * fl * co - by * si) * unitPx,
        p.y + (bx * fl * si + by * co) * unitPx
      ]);
    }

    function pip(px, py, poly) {
      let ins = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
        if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    }

    function orientMatches(p, sl) {
      const pr = ((p.r % 8) + 8) % 8;
      const sr = ((sl.r % 8) + 8) % 8;
      if (p.t === 'SQ') return (pr % 2) === (sr % 2);
      if (p.t === 'PG') return p.f === sl.f && (pr % 4) === (sr % 4);
      // Triangles are symmetric under flip + compensating rotation!
      if (p.f === sl.f) return pr === sr;
      if (p.t === 'LT' || p.t === 'ST') return pr === sr; // symmetric across local Y-axis!
      if (p.t === 'MT') return pr === ((sr + 2) % 8); // local flip swaps legs -> +90° equivalent!
      return false;
    }

    function rasterizeMask(ctx2d, polyList) {
      ctx2d.clearRect(0, 0, MASK_SZ, MASK_SZ);
      ctx2d.fillStyle = '#ffffff';
      const scale = MASK_SZ / maskSpan;
      for (const poly of polyList) {
        ctx2d.beginPath();
        for (let i = 0; i < poly.length; i++) {
          const mx = (poly[i][0] - maskMinX) * scale;
          const my = (poly[i][1] - maskMinY) * scale;
          if (i === 0) ctx2d.moveTo(mx, my); else ctx2d.lineTo(mx, my);
        }
        ctx2d.closePath();
        ctx2d.fill();
      }
      return ctx2d.getImageData(0, 0, MASK_SZ, MASK_SZ).data;
    }

    function evalMatch() {
      if (!targetMask) return;
      const pData = rasterizeMask(pCtx, pieces.map(worldPoly));
      let overlap = 0, playerPx = 0;
      for (let i = 3; i < pData.length; i += 4) {
        const inT = targetMask[i] > 128;
        const inP = pData[i] > 128;
        if (inP) playerPx++;
        if (inT && inP) overlap++;
      }
      const denom = Math.max(targetPx, playerPx, 1);
      matchPct = Math.min(100, Math.round((overlap / denom) * 100));
      if (matchPct >= 95 && celebrate <= 0) {
        // Snap every piece nicely & celebrate!
        matchPct = 100;
        const isNew = !solvedSet.has(stageIdx);
        if (isNew) {
          solvedSet.add(stageIdx);
          if (!usedHint) noHintClears++;
          const pts = 320 + (usedHint ? 0 : 180) + (isZen ? 0 : 80);
          totalScore += pts;
          g.score(totalScore);
          g.popup(boardCX, 110, `${silName.toUpperCase()} SOLVED! +${pts}`, '#4ade80');
        } else {
          g.popup(boardCX, 110, `${silName.toUpperCase()} COMPLETE!`, '#4ade80');
        }
        g.fx('clear');
        tone(g, 72, 0.12, 'triangle', 0.16);
        tone(g, 79, 0.18, 'triangle', 0.16);
        g.burst(boardCX, boardCY, '#facc15', 26);
        g.burst(boardCX, boardCY, '#38bdf8', 22);
        if (solvedSet.size >= 2) g.medal(0);
        if (noHintClears >= 5) g.medal(1);
        if (solvedSet.size >= 10) g.medal(2);
        celebrate = 1.6;
      }
    }

    function arrangeTray() {
      // Arrange the 7 pieces neatly around the outer rim of the silhouette board!
      const trayPos = [
        [96, 130, 1], [570, 130, 5], [96, 265, 3],
        [570, 265, 7], [96, 392, 0], [570, 392, 1], [335, 472, 0]
      ];
      pieces = TAN_DEFS.map((d, i) => ({
        id: i, t: d.t, col: d.col,
        x: trayPos[i][0], y: trayPos[i][1],
        r: trayPos[i][2], f: 0, snapped: -1
      }));
      selected = 0;
      evalMatch();
    }

    function loadSilhouette(idx) {
      stageIdx = clamp(idx, 0, DS.TANGRAMS.length - 1);
      const [name, rawSlots] = DS.TANGRAMS[stageIdx];
      silName = name;
      // Measure unscaled bounds to fit cleanly inside center board
      let minX = 99, maxX = -99, minY = 99, maxY = -99;
      for (const s of rawSlots) {
        const ang = (s[3] * PI) / 4, co = Math.cos(ang), si = Math.sin(ang), fl = s[4] ? -1 : 1;
        for (const [bx, by] of TAN_BASE[s[0]]) {
          const wx = s[1] + bx * fl * co - by * si;
          const wy = s[2] + bx * fl * si + by * co;
          minX = Math.min(minX, wx); maxX = Math.max(maxX, wx);
          minY = Math.min(minY, wy); maxY = Math.max(maxY, wy);
        }
      }
      const spanW = maxX - minX, spanH = maxY - minY;
      unitPx = Math.min(38, 290 / Math.max(spanW, 1), 270 / Math.max(spanH, 1));
      const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
      boardCX = 335; boardCY = 258;

      slots = rawSlots.map((s, i) => ({
        idx: i, t: s[0],
        x: boardCX + (s[1] - midX) * unitPx,
        y: boardCY + (s[2] - midY) * unitPx,
        r: s[3], f: s[4]
      }));

      // Configure offscreen mask bounds with margin
      maskSpan = Math.max(spanW, spanH) * unitPx + 80;
      maskMinX = boardCX - maskSpan / 2;
      maskMinY = boardCY - maskSpan / 2;
      targetMask = rasterizeMask(tCtx, slots.map(worldPoly));
      targetPx = 0;
      for (let i = 3; i < targetMask.length; i += 4) if (targetMask[i] > 128) targetPx++;

      usedHint = false;
      celebrate = 0;
      drag = null;
      arrangeTray();
    }

    function trySnapPiece(p) {
      p.snapped = -1;
      let best = null, bestD = 30;
      for (const sl of slots) {
        if (sl.t !== p.t) continue;
        if (!orientMatches(p, sl)) continue;
        if (pieces.some(other => other !== p && other.snapped === sl.idx)) continue;
        const d = Math.hypot(p.x - sl.x, p.y - sl.y);
        if (d < bestD) { bestD = d; best = sl; }
      }
      if (best) {
        p.x = best.x; p.y = best.y; p.r = best.r; p.f = best.f; p.snapped = best.idx;
        g.fx('score');
        tone(g, 70 + p.id * 2, 0.08, 'triangle', 0.13);
        g.ring?.(p.x, p.y, p.col, 32);
      }
      evalMatch();
    }

    function rotateSelected(delta) {
      if (celebrate > 0 || ended) return;
      const p = pieces[selected];
      if (!p) return;
      p.r = ((p.r + delta) % 8 + 8) % 8;
      p.snapped = -1;
      g.fx('click');
      tone(g, 60 + p.r * 2, 0.05, 'sine', 0.1);
      trySnapPiece(p);
    }

    function flipSelected() {
      if (celebrate > 0 || ended) return;
      const p = pieces[selected];
      if (!p) return;
      p.f = 1 - p.f;
      p.snapped = -1;
      g.fx('click');
      tone(g, 64, 0.06, 'triangle', 0.11);
      trySnapPiece(p);
    }

    function doHint() {
      if (celebrate > 0 || ended) return;
      // Pick first unoccupied slot and snap a matching unsnapped piece into it!
      for (const sl of slots) {
        if (pieces.some(p => p.snapped === sl.idx)) continue;
        const cand = pieces.find(p => p.t === sl.t && p.snapped < 0);
        if (cand) {
          usedHint = true;
          cand.x = sl.x; cand.y = sl.y; cand.r = sl.r; cand.f = sl.f; cand.snapped = sl.idx;
          selected = cand.id;
          g.fx('score');
          g.ring?.(cand.x, cand.y, '#facc15', 42);
          g.popup(cand.x, cand.y - 22, 'TAN PLACED!', '#facc15');
          evalMatch();
          return;
        }
      }
    }

    loadSilhouette(0);

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) {
            if (stageIdx + 1 < DS.TANGRAMS.length) loadSilhouette(stageIdx + 1);
            else {
              ended = true;
              g.over('All 16 Tangrams Solved!', `Completed ${solvedSet.size}/16 silhouettes · ${noHintClears} No-Hint clears`);
            }
          }
        }
      },

      draw() {
        bgStudio(c, '#1c1b30', '#0a0914', 'rgba(250,204,21,0.045)');

        // Main silhouette canvas mat
        rr(c, 18, 46, 626, 478, 18, 'rgba(13,15,28,0.88)', 'rgba(255,255,255,0.14)', 1.4);

        // Draw target dark shadow silhouette with subtle aura!
        c.save();
        c.shadowColor = celebrate > 0 ? '#4ade80' : '#38bdf8';
        c.shadowBlur = celebrate > 0 ? 22 : 12;
        for (const sl of slots) {
          const poly = worldPoly(sl);
          c.beginPath();
          poly.forEach(([px, py], k) => k === 0 ? c.moveTo(px, py) : c.lineTo(px, py));
          c.closePath();
          c.fillStyle = '#060810';
          c.fill();
        }
        c.restore();

        // Crisp outer rim / optional Zen seam guide lines
        for (const sl of slots) {
          const poly = worldPoly(sl);
          c.beginPath();
          poly.forEach(([px, py], k) => k === 0 ? c.moveTo(px, py) : c.lineTo(px, py));
          c.closePath();
          c.fillStyle = '#05070e';
          c.fill();
          if (showSeams) {
            c.strokeStyle = 'rgba(148,163,184,0.22)';
            c.lineWidth = 1;
            c.setLineDash([4, 4]);
            c.stroke();
            c.setLineDash([]);
          }
        }

        // Draw the 7 vibrant geometric tans (selected piece rendered on top!)
        const drawOrder = pieces.slice().sort((a, b) => (a.id === selected ? 1 : b.id === selected ? -1 : 0));
        for (const p of drawOrder) {
          const poly = worldPoly(p);
          const isSel = p.id === selected;
          c.save();
          if (isSel) {
            c.shadowColor = 'rgba(0,0,0,0.55)';
            c.shadowBlur = 12;
            c.shadowOffsetY = 4;
          }
          c.beginPath();
          poly.forEach(([px, py], k) => k === 0 ? c.moveTo(px, py) : c.lineTo(px, py));
          c.closePath();
          c.fillStyle = p.col;
          c.fill();
          c.strokeStyle = isSel ? '#ffffff' : 'rgba(15,23,42,0.72)';
          c.lineWidth = isSel ? 2.8 : 1.4;
          c.stroke();
          c.restore();

          // Subtle piece number tag on unselected tray pieces
          if (isSel) {
            c.beginPath(); c.arc(p.x, p.y, 4.5, 0, TAU);
            c.fillStyle = '#ffffff'; c.fill();
          }
        }

        // Header & footer
        txt(c, `SILHOUETTE #${stageIdx + 1}/16 · ${silName.toUpperCase()}`, 331, 26, 18, '#fef08a', 'center', 800);
        txt(c, 'Drag tans onto the shadow · Right-click or E / Space to rotate 45° · F to flip', 331, 512, 12, '#94a3b8', 'center', 600);

        // Right Control Studio Dock
        rr(c, 654, 46, 290, 478, 18, 'rgba(10,16,30,0.9)', 'rgba(255,255,255,0.14)', 1.3);
        txt(c, isZen ? 'ZEN TANGRAM' : 'SHADOW TANGRAM', 799, 74, 15, '#facc15', 'center', 800);

        // Live % Match Coverage Gauge
        rr(c, 668, 94, 262, 108, 12, 'rgba(15,23,42,0.85)', matchPct >= 95 ? '#4ade80' : 'rgba(255,255,255,0.1)', 1.2);
        txt(c, 'SILHOUETTE MATCH', 799, 114, 11, '#94a3b8', 'center', 700);
        txt(c, `${matchPct}%`, 799, 148, 34, matchPct >= 95 ? '#4ade80' : matchPct >= 70 ? '#facc15' : '#38bdf8', 'center', 900);
        const hkit = hudKit(c);
        hkit.bar(684, 174, 230, 12, matchPct / 100, matchPct >= 95 ? '#4ade80' : '#facc15');

        studioBtn(c, BTN_ROTL, '⟲ −45° (Q)', { size: 13 });
        studioBtn(c, BTN_ROTR, '⟳ +45° (E)', { active: true, accent: '#38bdf8', size: 13 });
        studioBtn(c, BTN_FLIP, 'Flip (F)', { size: 13 });
        studioBtn(c, BTN_HINT, 'Place 1 Tan (H)', { accent: '#facc15', size: 13 });
        studioBtn(c, BTN_RESET, 'Reset Pieces (X)', { size: 13 });
        studioBtn(c, BTN_PREV, '◀ Prev Shape', { disabled: stageIdx === 0, size: 12 });
        studioBtn(c, BTN_NEXT, 'Next Shape ▶', { disabled: stageIdx >= DS.TANGRAMS.length - 1, size: 12 });
        studioBtn(c, BTN_SEAM, showSeams ? 'Seam Guides: ON' : 'Seam Guides: OFF', { active: showSeams, accent: '#c084fc', size: 12 });

        txt(c, `Solved: ${solvedSet.size}/16 · No-Hint: ${noHintClears}`, 799, 456, 12, '#94a3b8', 'center', 700);
        studioBtn(c, BTN_END, solvedSet.size > 0 ? 'Bank & Finish' : 'End Session', {
          active: solvedSet.size > 0, accent: '#4ade80', size: 14
        });
      },

      key(code) {
        if (ended || celebrate > 0) return;
        if (code === 'KeyE' || code === 'KeyR' || code === 'Space') { rotateSelected(1); return; }
        if (code === 'KeyQ') { rotateSelected(-1); return; }
        if (code === 'KeyF') { flipSelected(); return; }
        if (code === 'KeyH') { doHint(); return; }
        if (code === 'KeyX') { arrangeTray(); g.fx('click'); return; }
        if (code.startsWith('Digit')) {
          const d = parseInt(code.slice(5), 10) - 1;
          if (d >= 0 && d < 7) { selected = d; g.fx('click'); }
          return;
        }
        const p = pieces[selected];
        if (!p) return;
        const step = g.down('ShiftLeft') || g.down('ShiftRight') ? 4 : 14;
        if (code === 'ArrowUp' || code === 'KeyW') { p.y = clamp(p.y - step, 68, 498); trySnapPiece(p); }
        else if (code === 'ArrowDown' || code === 'KeyS') { p.y = clamp(p.y + step, 68, 498); trySnapPiece(p); }
        else if (code === 'ArrowLeft' || code === 'KeyA') { p.x = clamp(p.x - step, 38, 624); trySnapPiece(p); }
        else if (code === 'ArrowRight' || code === 'KeyD') { p.x = clamp(p.x + step, 38, 624); trySnapPiece(p); }
      },

      pointer(type, x, y, button) {
        if (ended || celebrate > 0) return;
        if (type === 'down') {
          if (hitRect(x, y, BTN_ROTL)) { rotateSelected(-1); return; }
          if (hitRect(x, y, BTN_ROTR)) { rotateSelected(1); return; }
          if (hitRect(x, y, BTN_FLIP)) { flipSelected(); return; }
          if (hitRect(x, y, BTN_HINT)) { doHint(); return; }
          if (hitRect(x, y, BTN_RESET)) { arrangeTray(); g.fx('click'); return; }
          if (hitRect(x, y, BTN_PREV) && stageIdx > 0) { loadSilhouette(stageIdx - 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_NEXT) && stageIdx + 1 < DS.TANGRAMS.length) { loadSilhouette(stageIdx + 1); g.fx('click'); return; }
          if (hitRect(x, y, BTN_SEAM)) { showSeams = !showSeams; g.fx('click'); return; }
          if (hitRect(x, y, BTN_END)) {
            ended = true;
            g.over('Tangram Gallery Complete', `Solved ${solvedSet.size}/16 silhouettes · ${noHintClears} No-Hint solves`);
            return;
          }
          // Hit-test pieces top-to-bottom (selected piece tested first!)
          const order = [pieces[selected], ...pieces.filter((_, i) => i !== selected).reverse()];
          for (const p of order) {
            if (pip(x, y, worldPoly(p))) {
              selected = p.id;
              if (button === 2) { rotateSelected(1); return; }
              drag = { p, ox: p.x - x, oy: p.y - y };
              p.snapped = -1;
              g.fx('click');
              return;
            }
          }
        } else if (type === 'move' && drag) {
          drag.p.x = clamp(x + drag.ox, 40, 622);
          drag.p.y = clamp(y + drag.oy, 68, 498);
        } else if (type === 'up' && drag) {
          const p = drag.p;
          drag = null;
          trySnapPiece(p);
        }
      }
    };
  }

  registerGame({
    id: 'tangram',
    title: 'Shadow Tangram',
    cat: 'Puzzle',
    counterpart: 'Tangram',
    create: createTangram,
    description: 'Arrange all 7 classic geometric tans—rotating 45° and flipping—to fill 16 iconic shadow silhouettes with magnetic snap and live % Match!',
    guide: 'Drag tan|Move piece,Right-click / E / Space|Rotate 45°,Q|Rotate −45°,F|Flip piece,1–7 + Arrows|Keyboard nudge,H|Place 1 tan,X|Reset',
    modes: ['16 Silhouettes', 'Zen Shapes'],
    modeDetails: [
      'Solve 16 verified silhouettes (Cat, Swan, Rocket, Boat, Fox, House, Butterfly, Chalice & more) against pure dark shadows.',
      'Relaxed Zen mode with gentle seam guides turned on by default for stress-free geometric flow.'
    ],
    mastery: [
      'Place the two Large Triangles first — they cover half the entire silhouette and immediately lock in the layout.',
      'Complete 2 Tangram silhouettes',
      'Complete 5 silhouettes without using Hint',
      'Complete 10 silhouettes in one session'
    ],
    playTips: 'Drag any of the 7 geometric tans onto the silhouette. Right-click or press E/Space to spin 45°, and press F to flip the teal Parallelogram. Pieces magnetically snap when dropped near a valid spot!',
    aliases: 'tangram shadow silhouette geometry 7 tans puzzle shapes cat swan rocket flip rotate',
    soundBank: 9,
    controller: ['Space', 'KeyF', 'KeyH', 'KeyX'],
    boardGame: true,
    cover(h) {
      const { c, sky, glow, path, place, sparkle, float, tilt } = h;
      sky('#141226', '#211d3d', '#0b0a16');
      glow(300, 162, 185, '#facc1544');
      glow(170, 210, 110, '#ff5e7e44');
      glow(430, 140, 110, '#38bdf844');
      // Sitting Cat tangram rendered vibrantly!
      place(305, 178 + float * 4, 34, tilt * 0.03, () => {
        const drawT = (pts, col) => {
          path(pts.flat(), col);
          c.strokeStyle = '#0f172a'; c.lineWidth = 0.08; c.stroke();
        };
        // Shadow glow outline
        drawT([[-2,-3],[-1,-2],[-2,-1],[-3,-2]], '#fb923c'); // Head SQ
        drawT([[-3,-2],[-3,-4],[-2,-3]], '#4ade80');        // Left Ear ST
        drawT([[-1,-4],[-1,-2],[-2,-3]], '#c084fc');        // Right Ear ST
        drawT([[-2,3],[-2,-1],[0,1]], '#ff5e7e');           // Chest LT1
        drawT([[-2,3],[2,3],[0,1]], '#38bdf8');             // Body LT2
        drawT([[2,1],[2,3],[0,1]], '#facc15');              // Haunch MT
        drawT([[3,0],[3,2],[2,3],[2,1]], '#2dd4bf');        // Tail PG
      });
      sparkle(145, 84, 15, '#fef08a');
      sparkle(456, 112, 13, '#7dd3fc');
    }
  });

  // =========================================================================
  // 10. GALLOWS WORD (Hangman) — id: 'hangman', typingGame: true
  // =========================================================================
  function createHangman(g) {
    const c = g.ctx;
    const isTour = g.mode === 1;

    // 6 Curated Themed Word Banks — 32 clean, unmistakable words each (192 unique words!)
    const BANKS = [
      {
        name: 'SPACE', col: '#38bdf8',
        words: [
          'ASTEROID','NEBULA','GALAXY','ECLIPSE','COMET','ORBITAL','QUASAR','PULSAR',
          'SATURN','JUPITER','MERCURY','NEPTUNE','METEOR','GRAVITY','COSMOS','ROCKET',
          'SHUTTLE','CAPSULE','SOLSTICE','EQUINOX','HORIZON','STARDUST','SATELLITE','TELESCOPE',
          'APOGEE','MAGNETAR','CORONA','CRATER','LIGHTYEAR','PLANETOID','SUPERGIANT','AURORA'
        ]
      },
      {
        name: 'ANIMALS', col: '#4ade80',
        words: [
          'PENGUIN','DOLPHIN','CHEETAH','GIRAFFE','OCTOPUS','PANTHER','FALCON','LEOPARD',
          'WALRUS','MEERKAT','GAZELLE','NARWHAL','PELICAN','ROOSTER','LOBSTER','HAMSTER',
          'SPARROW','CARIBOU','BUFFALO','FLAMINGO','HEDGEHOG','KANGAROO','PLATYPUS','SCORPION',
          'TORTOISE','SQUIRREL','ELEPHANT','CHIPMUNK','STINGRAY','ALBATROSS','CHAMELEON','PEACOCK'
        ]
      },
      {
        name: 'WORLD CITIES', col: '#facc15',
        words: [
          'TOKYO','PARIS','LONDON','CAIRO','SYDNEY','VIENNA','PRAGUE','ATHENS',
          'LISBON','DUBLIN','SEOUL','MADRID','BERLIN','VENICE','KYOTO','NAIROBI',
          'HAVANA','TORONTO','SEATTLE','CHICAGO','MUMBAI','BANGKOK','HELSINKI','REYKJAVIK',
          'FLORENCE','ISTANBUL','SANTIAGO','MONTREAL','BRUSSELS','BUDAPEST','STOCKHOLM','AMSTERDAM'
        ]
      },
      {
        name: 'SCIENCE', col: '#c084fc',
        words: [
          'MOLECULE','ELECTRON','CATALYST','SPECTRUM','ISOTOPE','PHOTON','ENZYME','POLYMER',
          'NEUTRON','PROTON','VOLTAGE','QUANTUM','THERMAL','OSMOSIS','FISSION','CRYSTAL',
          'MAGNET','ELEMENT','NUCLEUS','GENOME','PRISM','MOMENTUM','ENTROPY','VELOCITY',
          'FRICTION','PRESSURE','COMPOUND','REACTION','ALCHEMY','CIRCUIT','PENDULUM','PLASMA'
        ]
      },
      {
        name: 'SPORTS', col: '#fb923c',
        words: [
          'ARCHERY','BOWLING','CRICKET','CYCLING','FENCING','HOCKEY','KAYAKING','LACROSSE',
          'MARATHON','ROWING','SAILING','SKATING','SOCCER','SURFING','TENNIS','VOLLEY',
          'BASEBALL','FOOTBALL','HANDBALL','JAVELIN','BIATHLON','BADMINTON','WRESTLING','GYMNASTICS',
          'TRIATHLON','SLALOM','CURLING','HURDLES','SPRINTER','PLAYOFFS','PENALTY','STADIUM'
        ]
      },
      {
        name: 'GAMING', col: '#f472b6',
        words: [
          'ARCADE','JOYSTICK','PIXELS','CONSOLE','DUNGEON','QUESTS','BOSSES','SPEEDRUN',
          'COMBO','CHECKPOINT','POWERUP','HIGHSCORE','SIDEQUEST','PLATFORM','ROGUELIKE','SANDBOX',
          'INVENTORY','COOLDOWN','RESPAWN','LEADERBOARD','CONTROLLER','CARTRIDGE','OVERWORLD','CRITICAL',
          'LEVELING','STRATEGY','PUZZLER','QUESTLINE','SHIELDING','ADVENTURE','SCOREBOARD','CHAMPION'
        ]
      }
    ];

    const KB_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    const BTN_HINT = { x: 642, y: 18, w: 146, h: 38 };
    const BTN_NEXT = { x: 798, y: 18, w: 138, h: 38 };

    let usedWords = new Set();
    let bankIdx = 0, word = '', guessed = new Set(), misses = 0;
    let partProg = [0, 0, 0, 0, 0, 0];
    let streak = 0, bestStreak = 0, solvedCount = 0, hintsLeft = 2, tourRound = 0, tourShields = 2;
    let totalScore = 0, roundState = 'play', stateTimer = 0, t = 0, ended = false;

    function pickWord(catIdx) {
      bankIdx = catIdx % BANKS.length;
      const pool = BANKS[bankIdx].words.filter(w => !usedWords.has(w));
      const src = pool.length ? pool : BANKS[bankIdx].words;
      word = src[Math.floor(gameRoll() * src.length)];
      usedWords.add(word);
      guessed = new Set();
      misses = 0;
      partProg = [0, 0, 0, 0, 0, 0];
      roundState = 'play';
      stateTimer = 0;
    }

    function keyRects() {
      const list = [];
      const kw = 46, kh = 40, gap = 6;
      KB_ROWS.forEach((row, rIdx) => {
        const totalW = row.length * kw + (row.length - 1) * gap;
        const sx = 616 - totalW / 2;
        const sy = 352 + rIdx * (kh + 7);
        for (let i = 0; i < row.length; i++) {
          list.push({ ch: row[i], x: sx + i * (kw + gap), y: sy, w: kw, h: kh });
        }
      });
      return list;
    }

    function isWordComplete() {
      for (const ch of word) if (!guessed.has(ch)) return false;
      return true;
    }

    function guessLetter(ch) {
      if (ended || roundState !== 'play' || guessed.has(ch)) return;
      guessed.add(ch);
      if (word.includes(ch)) {
        const count = [...word].filter(x => x === ch).length;
        g.fx('score');
        tone(g, 64 + Math.min(12, guessed.size), 0.08, 'triangle', 0.14);
        g.popup(616, 250, `+${count} "${ch}"!`, '#4ade80');
        if (isWordComplete()) {
          roundState = 'won';
          stateTimer = 1.55;
          solvedCount++;
          streak++;
          bestStreak = Math.max(bestStreak, streak);
          if (solvedCount % 2 === 0) hintsLeft = Math.min(4, hintsLeft + 1);
          const flawless = misses === 0;
          const mult = Math.min(5, 1 + Math.floor((streak - 1) * 0.5));
          const pts = Math.round((150 + (6 - misses) * 40 + (flawless ? 120 : 0)) * mult);
          totalScore += pts;
          g.score(totalScore);
          g.fx('clear');
          tone(g, 72, 0.12, 'triangle', 0.16);
          tone(g, 79, 0.18, 'triangle', 0.16);
          g.burst(616, 200, '#4ade80', 24);
          g.burst(616, 200, '#facc15', 18);
          g.popup(616, 175, flawless ? `FLAWLESS! +${pts}` : `SOLVED! ×${mult} +${pts}`, flawless ? '#facc15' : '#4ade80');
          if (solvedCount >= 3) g.medal(0);
          if (flawless) g.medal(1);
          if (streak >= 6 || (isTour && tourRound >= BANKS.length - 1)) g.medal(2);
        }
      } else {
        misses++;
        g.fx('hit');
        tone(g, 42 - misses * 2, 0.1, 'sawtooth', 0.1);
        g.shake(4);
        if (misses >= 6) {
          roundState = 'lost';
          stateTimer = 1.9;
          streak = 0;
          g.fx('boom');
          g.popup(616, 180, `WORD WAS: ${word}`, '#fb7185');
        }
      }
    }

    function useHint() {
      if (ended || roundState !== 'play' || hintsLeft <= 0) return;
      const missing = [...new Set([...word].filter(ch => !guessed.has(ch)))];
      if (!missing.length) return;
      // Prioritize vowels first!
      const vowels = missing.filter(ch => 'AEIOU'.includes(ch));
      const pick = vowels.length ? vowels[Math.floor(gameRoll() * vowels.length)] : missing[Math.floor(gameRoll() * missing.length)];
      hintsLeft--;
      g.popup(616, 136, `VOWEL / LETTER HINT: ${pick}`, '#facc15');
      guessLetter(pick);
    }

    function advanceRound() {
      if (roundState === 'won') {
        if (isTour) {
          tourRound++;
          if (tourRound >= BANKS.length) {
            totalScore += 600;
            g.score(totalScore);
            g.medal(2);
            ended = true;
            g.over('Category Tour Champion!', `Cleared all 6 categories · ${solvedCount}/6 solved`);
            return;
          }
          pickWord(tourRound);
        } else {
          pickWord(Math.floor(gameRoll() * BANKS.length));
        }
      } else if (roundState === 'lost') {
        if (isTour && tourShields > 0) {
          tourShields--;
          tourRound++;
          if (tourRound >= BANKS.length) {
            ended = true;
            g.over('Category Tour Complete!', `Solved ${solvedCount}/6 categories across the world`);
            return;
          }
          pickWord(tourRound);
        } else {
          ended = true;
          g.over('Out of Guesses!', `Missed "${word}" · Best streak ${bestStreak} (${solvedCount} words)`);
        }
      }
    }

    pickWord(isTour ? 0 : Math.floor(gameRoll() * BANKS.length));

    return {
      update(dt) {
        if (ended) return;
        t += dt;
        for (let i = 0; i < 6; i++) {
          const tgt = i < misses ? 1 : 0;
          partProg[i] += (tgt - partProg[i]) * Math.min(1, dt * 11);
        }
        if (roundState !== 'play') {
          stateTimer -= dt;
          if (stateTimer <= 0) advanceRound();
        }
      },

      draw() {
        // Warm oak frame around rich slate-emerald chalkboard!
        c.fillStyle = '#3f2614';
        c.fillRect(0, 0, 960, 540);
        const boardG = c.createRadialGradient(480, 240, 30, 480, 270, 560);
        boardG.addColorStop(0, '#18332c');
        boardG.addColorStop(1, '#0d1e1a');
        rr(c, 16, 16, 928, 508, 16, boardG, '#854d27', 5);
        rr(c, 22, 22, 916, 496, 12, null, 'rgba(255,255,255,0.08)', 1.2);

        // Subtle chalk dust texture
        c.fillStyle = 'rgba(255,255,255,0.03)';
        for (let i = 0; i < 45; i++) {
          c.fillRect(36 + ((i * 197) % 880), 42 + ((i * 131) % 440), 2, 2);
        }

        // Top Chalk Header Bar
        const bank = BANKS[bankIdx];
        rr(c, 36, 20, 220, 36, 10, 'rgba(7,18,15,0.68)', bank.col, 1.5);
        txt(c, `CATEGORY: ${bank.name}`, 146, 39, 13, bank.col, 'center', 800);

        txt(c, isTour ? `TOUR ${tourRound + 1}/6 · SHIELDS ${'♥'.repeat(tourShields)}` : `STREAK ×${streak} (BEST ${bestStreak})`,
          445, 39, 15, '#fef08a', 'center', 800);

        studioBtn(c, BTN_HINT, `Hint (${hintsLeft}) [1]`, {
          disabled: hintsLeft <= 0 || roundState !== 'play', active: hintsLeft > 0 && roundState === 'play', accent: '#facc15', size: 13
        });
        studioBtn(c, BTN_NEXT, roundState === 'play' ? 'End Run' : 'Next Word →', {
          active: roundState !== 'play', accent: '#4ade80', size: 13
        });

        // LEFT: Crisp Chalk Gallows + Stick Figure (x: 44..312, y: 80..480)
        rr(c, 38, 76, 266, 412, 14, 'rgba(7,18,15,0.42)', 'rgba(255,255,255,0.12)', 1.4);
        c.strokeStyle = '#e2e8f0';
        c.lineCap = 'round';
        c.lineJoin = 'round';
        // Gallows frame
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(74, 424); c.lineTo(246, 424);  // base
        c.moveTo(116, 424); c.lineTo(116, 118); // post
        c.lineTo(214, 118);                     // top beam
        c.lineTo(214, 156);                     // rope
        c.moveTo(116, 158); c.lineTo(154, 118); // diagonal brace
        c.stroke();

        // Stick Figure drawn smoothly with 6 animated chalk strokes!
        const hx = 214, hy = 186;
        const figCol = roundState === 'lost' ? '#fb7185' : roundState === 'won' ? '#86efac' : '#f8fafc';
        c.strokeStyle = figCol;
        c.lineWidth = 4.6;
        // 1. Head
        if (partProg[0] > 0.02) {
          c.beginPath();
          c.arc(hx, hy, 26, -PI / 2, -PI / 2 + TAU * clamp(partProg[0], 0, 1));
          c.stroke();
        }
        // 2. Torso
        if (partProg[1] > 0.02) {
          c.beginPath(); c.moveTo(hx, hy + 26); c.lineTo(hx, hy + 26 + 96 * partProg[1]); c.stroke();
        }
        // 3. Left Arm
        if (partProg[2] > 0.02) {
          c.beginPath(); c.moveTo(hx, hy + 46); c.lineTo(hx - 40 * partProg[2], hy + 46 + 44 * partProg[2]); c.stroke();
        }
        // 4. Right Arm
        if (partProg[3] > 0.02) {
          c.beginPath(); c.moveTo(hx, hy + 46); c.lineTo(hx + 40 * partProg[3], hy + 46 + 44 * partProg[3]); c.stroke();
        }
        // 5. Left Leg
        if (partProg[4] > 0.02) {
          c.beginPath(); c.moveTo(hx, hy + 122); c.lineTo(hx - 36 * partProg[4], hy + 122 + 64 * partProg[4]); c.stroke();
        }
        // 6. Right Leg + expressive face!
        if (partProg[5] > 0.02) {
          c.beginPath(); c.moveTo(hx, hy + 122); c.lineTo(hx + 36 * partProg[5], hy + 122 + 64 * partProg[5]); c.stroke();
        }
        if (partProg[0] > 0.85) {
          c.lineWidth = 2.4;
          if (misses >= 6) {
            // Dizzy X eyes
            for (const ex of [-9, 9]) {
              c.beginPath();
              c.moveTo(hx + ex - 4, hy - 7); c.lineTo(hx + ex + 4, hy + 1);
              c.moveTo(hx + ex + 4, hy - 7); c.lineTo(hx + ex - 4, hy + 1);
              c.stroke();
            }
            c.beginPath(); c.arc(hx, hy + 14, 7, PI * 1.15, PI * 1.85); c.stroke();
          } else {
            c.fillStyle = figCol;
            c.beginPath(); c.arc(hx - 8, hy - 4, 2.8, 0, TAU); c.fill();
            c.beginPath(); c.arc(hx + 8, hy - 4, 2.8, 0, TAU); c.fill();
            c.beginPath();
            if (roundState === 'won') c.arc(hx, hy + 5, 9, 0.15 * PI, 0.85 * PI);
            else c.moveTo(hx - 6, hy + 9), c.lineTo(hx + 6, hy + 9);
            c.stroke();
          }
        }

        // Lives / Misses dots beneath gallows
        txt(c, `CHANCES LEFT: ${6 - misses} / 6`, 171, 456, 13, misses >= 5 ? '#fb7185' : '#cbd5e1', 'center', 800);
        for (let i = 0; i < 6; i++) {
          c.beginPath(); c.arc(106 + i * 26, 474, 5.5, 0, TAU);
          c.fillStyle = i < 6 - misses ? '#4ade80' : '#ef444455';
          c.fill();
        }

        // RIGHT TOP: Word Chalk Letter Slots!
        const n = word.length;
        const slotW = Math.min(48, Math.floor(540 / Math.max(n, 1)) - 6);
        const gap = 8;
        const rowW = n * slotW + (n - 1) * gap;
        const startX = 616 - rowW / 2;
        const slotY = 200;

        txt(c, roundState === 'won' ? 'SOLVED! PRESS ENTER FOR NEXT WORD' :
               roundState === 'lost' ? 'OUT OF CHANCES!' :
               `GUESS THE ${n}-LETTER ${bank.name} WORD`,
          616, 118, 14, roundState === 'won' ? '#4ade80' : roundState === 'lost' ? '#fb7185' : '#a7f3d0', 'center', 800);

        for (let i = 0; i < n; i++) {
          const ch = word[i];
          const sx = startX + i * (slotW + gap);
          const revealed = guessed.has(ch);
          const missedReveal = !revealed && roundState === 'lost';
          // Chalk tile slot
          rr(c, sx, slotY - 30, slotW, 60, 8,
            revealed ? 'rgba(74,222,128,0.12)' : missedReveal ? 'rgba(239,68,68,0.14)' : 'rgba(255,255,255,0.04)',
            revealed ? '#4ade8088' : missedReveal ? '#fb718588' : 'rgba(255,255,255,0.18)', 1.4);
          // Crisp chalk underline
          c.fillStyle = revealed ? '#4ade80' : missedReveal ? '#fb7185' : '#e2e8f0';
          c.fillRect(sx + 5, slotY + 24, slotW - 10, 3);
          if (revealed || missedReveal) {
            txt(c, ch, sx + slotW / 2, slotY - 2, Math.min(32, Math.round(slotW * 0.68)),
              revealed ? '#f8fafc' : '#fca5a5', 'center', 900);
          }
        }

        // Wrong guesses tally line
        const wrongList = [...guessed].filter(ch => !word.includes(ch));
        txt(c, wrongList.length ? 'MISSED: ' + wrongList.join(' · ') : 'TYPE A–Z OR CLICK CHALK KEYS BELOW',
          616, 286, 13, wrongList.length ? '#fca5a5' : '#94a3b8', 'center', 700);

        // RIGHT BOTTOM: Interactive On-Screen QWERTY Chalk Keyboard!
        for (const k of keyRects()) {
          const tried = guessed.has(k.ch);
          const hit = tried && word.includes(k.ch);
          const miss = tried && !hit;
          rr(c, k.x, k.y, k.w, k.h, 8,
            hit ? 'rgba(34,197,94,0.34)' : miss ? 'rgba(239,68,68,0.16)' : 'rgba(255,255,255,0.1)',
            hit ? '#4ade80' : miss ? '#ef444466' : 'rgba(255,255,255,0.3)', hit ? 2 : 1.2);
          txt(c, k.ch, k.x + k.w / 2, k.y + k.h / 2 + 1, 17,
            hit ? '#dcfce7' : miss ? '#64748b' : '#f8fafc', 'center', 800);
          if (miss) {
            c.strokeStyle = '#ef4444aa'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(k.x + 10, k.y + 8); c.lineTo(k.x + k.w - 10, k.y + k.h - 8); c.stroke();
          }
        }

        // Decorative chalk sticks resting on bottom oak ledge
        rr(c, 58, 502, 42, 7, 3, '#f8fafc');
        rr(c, 112, 502, 34, 7, 3, '#fde047');
        rr(c, 156, 502, 28, 7, 3, '#7dd3fc');
      },

      key(code) {
        if (ended) return;
        if (roundState !== 'play') {
          if (code === 'Enter' || code === 'Space') advanceRound();
          return;
        }
        if (code.startsWith('Key') && code.length === 4) {
          guessLetter(code.slice(3));
          return;
        }
        if (code === 'Digit1') { useHint(); }
      },

      pointer(type, x, y) {
        if (ended || type !== 'down') return;
        if (hitRect(x, y, BTN_HINT)) { useHint(); return; }
        if (hitRect(x, y, BTN_NEXT)) {
          if (roundState !== 'play') { advanceRound(); return; }
          ended = true;
          g.over('Gallows Word Summary', `Solved ${solvedCount} words · Best streak ${bestStreak}`);
          return;
        }
        if (roundState !== 'play') { advanceRound(); return; }
        for (const k of keyRects()) {
          if (hitRect(x, y, k)) { guessLetter(k.ch); return; }
        }
      }
    };
  }

  registerGame({
    id: 'hangman',
    title: 'Gallows Word',
    cat: 'Puzzle',
    counterpart: 'Hangman',
    create: createHangman,
    description: 'Crack 192+ curated words across 6 themed chalkboard banks (Space, Animals, World Cities, Science, Sports, Gaming) before the 6th miss!',
    guide: 'A–Z|Guess letter,Click chalk keys|Guess letter,1|Vowel hint,Enter / Space|Next word',
    modes: ['Classic Streak', 'Category Tour'],
    modeDetails: [
      'Chain wins across 6 themed word banks with rising streak multipliers — 6 misses ends the run!',
      'Tour all 6 categories in sequence (Space → Gaming) with 2 Tour Shields and a Champion bonus.'
    ],
    mastery: [
      'Open with high-frequency vowels and consonants (E, A, R, T, S, N) and save Hints for tricky 5-letter traps.',
      'Solve 3 words in a single run',
      'Solve a word with zero misses (Flawless)',
      'Reach a 6-word streak or complete the 6-category Tour'
    ],
    playTips: 'Type directly on your physical keyboard or tap the chalkboard A–Z keys. Every 2 words solved earns another Vowel/Letter Hint token (press 1 or click Hint). Flawless zero-miss solves award big bonus multipliers!',
    aliases: 'hangman gallows word guess letters chalkboard vocabulary spelling trivia puzzle',
    soundBank: 9,
    controller: ['Space', 'Enter', 'Digit1'],
    boardGame: true,
    typingGame: true,
    cover(h) {
      const { c, sky, glow, line, dot, sparkle, float, rr, txt } = h;
      sky('#142c26', '#10241f', '#091512');
      rr(c, 16, 16, 568, 288, 16, '#142d27', '#854d27', 6);
      glow(420, 145, 130, '#4ade8033');
      // Chalk gallows left
      c.lineCap = 'round';
      line(64, 260, 200, 260, '#e2e8f0', 6);
      line(102, 260, 102, 56, '#e2e8f0', 6);
      line(102, 56, 188, 56, '#e2e8f0', 6);
      line(188, 56, 188, 92, '#e2e8f0', 5);
      line(102, 92, 136, 56, '#e2e8f0', 5);
      // Stick figure in crisp chalk
      c.strokeStyle = '#f8fafc'; c.lineWidth = 4.2;
      c.beginPath(); c.arc(188, 114, 21, 0, TAU); c.stroke();
      line(188, 135, 188, 198, '#f8fafc', 4.2);
      line(188, 148, 158, 178, '#f8fafc', 4.2);
      line(188, 148, 218, 178, '#f8fafc', 4.2);
      line(188, 198, 162, 240, '#f8fafc', 4.2);
      dot(182, 110, 2.5, '#f8fafc'); dot(194, 110, 2.5, '#f8fafc');
      // Word slots right ("G A L A _ Y")
      const letters = ['G','A','L','A','','Y'];
      letters.forEach((ch, i) => {
        const sx = 258 + i * 50;
        rr(c, sx, 110, 42, 56, 8, ch ? 'rgba(74,222,128,0.16)' : 'rgba(255,255,255,0.06)', ch ? '#4ade80' : '#94a3b8', 1.6);
        if (ch) txt(c, ch, sx + 21, 137, 28, '#f8fafc', 'center', 900);
        else txt(c, '?', sx + 21, 137 + float * 3, 26, '#facc15', 'center', 900);
      });
      // Mini chalk keyboard tiles below
      ['Q','W','E','R','T','Y'].forEach((ch, i) => {
        const kx = 278 + i * 44;
        const ok = ch === 'E' || ch === 'R';
        rr(c, kx, 206, 36, 34, 6, ok ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.12)', ok ? '#ef4444' : '#cbd5e1', 1.2);
        txt(c, ch, kx + 18, 224, 15, ok ? '#fca5a5' : '#f8fafc', 'center', 800);
      });
      sparkle(480, 74 + float * 4, 14, '#fef08a');
    }
  });
})();
