// New Games Batch 16 — Iconic Shooters & Combat (10 Studio-Grade Games)
(() => {
'use strict';

// --- Shared Batch-16 Internal Helpers ---
const TAU = Math.PI * 2;
const dist2 = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const lerp = (a, b, t) => a + (b - a) * t;
const normAng = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const rectHit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
const rInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(gameRoll() * arr.length)];

function drawHeartShape(c, x, y, r, fill, stroke = '#111827') {
  c.save();
  c.beginPath();
  c.moveTo(x, y + r * 0.72);
  c.bezierCurveTo(x - r * 1.25, y - r * 0.1, x - r * 0.9, y - r * 1.15, x, y - r * 0.35);
  c.bezierCurveTo(x + r * 0.9, y - r * 1.15, x + r * 1.25, y - r * 0.1, x, y + r * 0.72);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke(); }
  c.restore();
}

function triggerHitstop(g, localObj, sec) {
  if (g.hitstop) g.hitstop(sec);
  else localObj.freeze = Math.max(localObj.freeze || 0, sec);
}

function drawBanner(c, text, sub = '', alpha = 1, accent = '#f5b841', centered = false) {
  if (alpha <= 0.01 || !text) return;
  c.save();
  c.globalAlpha = clamp(alpha, 0, 1);
  const titleSz = text.length > 24 ? 22 : text.length > 18 ? 26 : 30;
  const subSz = sub && sub.length > 42 ? 13 : 15;
  const bw = clamp(Math.max(text.length * (titleSz * 0.65), (sub ? sub.length : 0) * (subSz * 0.58)) + 56, 360, 720);
  const bh = sub ? 76 : 56;
  const bx = 480 - bw / 2;
  const by = centered ? 270 - bh / 2 : 76;
  rr(c, bx, by, bw, bh, 14, 'rgba(7,11,20,0.9)', accent, 2.2);
  txt(c, text, 480, sub ? by + 28 : by + bh / 2 + 1, titleSz, accent, 'center', 900);
  if (sub) txt(c, sub, 480, by + 56, subSz, '#e2e8f0', 'center', 700);
  c.restore();
}

// Tick-driven musical stinger & fanfare sequencer (no stray timers!)
function createStinger(g) {
  const q = [];
  return {
    play(seq) {
      for (const s of seq) q.push({ t: s[0], m: s[1], d: s[2] ?? 0.14, w: s[3] ?? 'triangle', v: s[4] ?? 0.22 });
    },
    step(dt) {
      for (let i = q.length - 1; i >= 0; i--) {
        q[i].t -= dt;
        if (q[i].t <= 0) {
          const it = q.splice(i, 1)[0];
          if (Array.isArray(it.m)) g.chord?.(it.m, it.d, it.w, it.v);
          else g.note?.(it.m, it.d, it.w, it.v);
        }
      }
    }
  };
}

// Directional crimson impact vignette (dirX: -1 left, 1 right; dirY: -1 top, 1 bottom)
function drawDamageVignette(c, alpha, dirX = 0, dirY = 0, w = 960, h = 540, col = '220,38,38') {
  if (alpha <= 0.01) return;
  const a = clamp(alpha, 0, 0.72);
  c.save();
  // Perimeter vignette
  const rg = c.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.62);
  rg.addColorStop(0, `rgba(${col},0)`);
  rg.addColorStop(1, `rgba(${col},${(a * 0.78).toFixed(2)})`);
  c.fillStyle = rg;
  c.fillRect(0, 0, w, h);
  // Directional edge arc indicator
  if (Math.abs(dirX) > 0.15 || Math.abs(dirY) > 0.15) {
    const cx = w / 2 + dirX * (w * 0.42), cy = h / 2 + dirY * (h * 0.42);
    const dg = c.createRadialGradient(cx, cy, 10, cx, cy, 240);
    dg.addColorStop(0, `rgba(248,113,113,${a.toFixed(2)})`);
    dg.addColorStop(1, `rgba(248,113,113,0)`);
    c.fillStyle = dg;
    c.fillRect(0, 0, w, h);
  }
  c.restore();
}

// Spinning ejected brass/shotgun shell casings pool
function createCasings(maxN = 48) {
  const list = [];
  return {
    spawn(x, y, vx, vy, col = '#facc15', w = 6, h = 3, floorY = 9999) {
      if (list.length >= maxN) list.shift();
      list.push({ x, y, vx, vy, rot: rand(0, TAU), vr: rand(-18, 18), col, w, h, floorY, ttl: 1.5 });
    },
    step(dt, grav = 780) {
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i];
        s.vy += grav * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
        if (s.y >= s.floorY) { s.y = s.floorY; s.vy = -Math.abs(s.vy) * 0.42; s.vx *= 0.68; s.vr *= 0.6; }
        s.ttl -= dt;
        if (s.ttl <= 0) list.splice(i, 1);
      }
    },
    draw(c, camX = 0) {
      for (const s of list) {
        c.save();
        c.globalAlpha = clamp(s.ttl * 2, 0, 1);
        c.translate(s.x - camX, s.y);
        c.rotate(s.rot);
        c.fillStyle = s.col;
        c.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        c.fillStyle = '#fef9c3';
        c.fillRect(-s.w / 2, -s.h / 2, s.w * 0.35, s.h);
        c.restore();
      }
    },
    clear() { list.length = 0; }
  };
}

// ============================================================================
// 1. CITADEL 3D (DOOM 1993) — Authentic Textured 3D DDA Raycaster
// ============================================================================
(() => {
  // Pre-generate procedural 32x32 wall textures once
  let wallTexCache = null;
  function getWallTextures() {
    if (wallTexCache) return wallTexCache;
    const makeTex = fn => {
      const cv = document.createElement('canvas');
      cv.width = 32; cv.height = 32;
      const t = cv.getContext('2d');
      fn(t);
      return cv;
    };
    wallTexCache = {
      // 1: Stone brick fortress
      1: makeTex(t => {
        t.fillStyle = '#52525b'; t.fillRect(0, 0, 32, 32);
        for (let r = 0; r < 4; r++) {
          const y = r * 8, off = (r % 2) * 8;
          for (let i = -1; i < 3; i++) {
            const bx = i * 16 + off;
            t.fillStyle = (r + i) % 2 ? '#646773' : '#575a66';
            t.fillRect(bx + 1, y + 1, 14, 6);
            t.fillStyle = '#787b8a'; t.fillRect(bx + 1, y + 1, 14, 1);
            t.fillStyle = '#333640'; t.fillRect(bx + 1, y + 6, 14, 1);
          }
          t.fillStyle = '#27272a'; t.fillRect(0, y, 32, 1);
        }
        t.fillStyle = '#3f4b3b'; t.fillRect(4, 24, 6, 8); t.fillRect(22, 26, 5, 6);
      }),
      // 2: UAC Tech Steel Panel
      2: makeTex(t => {
        t.fillStyle = '#3b4a5e'; t.fillRect(0, 0, 32, 32);
        t.fillStyle = '#4e617a'; t.fillRect(2, 2, 28, 28);
        t.fillStyle = '#263242'; t.fillRect(4, 4, 24, 11); t.fillRect(4, 17, 24, 11);
        t.fillStyle = '#607794'; t.fillRect(5, 5, 22, 9); t.fillRect(5, 18, 22, 9);
        t.fillStyle = '#1e293b';
        for (let y = 6; y <= 26; y += 6) { t.fillRect(3, y, 2, 2); t.fillRect(27, y, 2, 2); }
        t.fillStyle = '#f59e0b'; t.fillRect(0, 29, 32, 3);
        t.fillStyle = '#111827';
        for (let x = 0; x < 32; x += 8) t.fillRect(x, 29, 4, 3);
      }),
      // 3: Hell Magma Obsidian
      3: makeTex(t => {
        t.fillStyle = '#2b181d'; t.fillRect(0, 0, 32, 32);
        t.fillStyle = '#421d24'; t.fillRect(1, 2, 14, 13); t.fillRect(17, 1, 14, 15);
        t.fillRect(2, 17, 13, 13); t.fillRect(16, 18, 15, 12);
        t.fillStyle = '#ea580c'; t.fillRect(15, 0, 2, 32); t.fillRect(0, 15, 32, 2);
        t.fillStyle = '#fde047'; t.fillRect(15, 4, 1, 24); t.fillRect(4, 16, 22, 1);
      }),
      // 4: Red Locked Steel Door
      4: makeTex(t => {
        t.fillStyle = '#334155'; t.fillRect(0, 0, 32, 32);
        t.fillStyle = '#475569'; t.fillRect(3, 2, 26, 28);
        t.fillStyle = '#ef4444'; t.fillRect(0, 0, 3, 32); t.fillRect(29, 0, 3, 32);
        t.fillStyle = '#991b1b'; t.fillRect(8, 10, 16, 12);
        t.fillStyle = '#f87171'; t.fillRect(11, 13, 10, 6);
        t.fillStyle = '#0f172a'; t.fillRect(15, 2, 2, 28);
      }),
      // 5: Blue Locked Steel Door
      5: makeTex(t => {
        t.fillStyle = '#334155'; t.fillRect(0, 0, 32, 32);
        t.fillStyle = '#475569'; t.fillRect(3, 2, 26, 28);
        t.fillStyle = '#38bdf8'; t.fillRect(0, 0, 3, 32); t.fillRect(29, 0, 3, 32);
        t.fillStyle = '#0369a1'; t.fillRect(8, 10, 16, 12);
        t.fillStyle = '#7dd3fc'; t.fillRect(11, 13, 10, 6);
        t.fillStyle = '#0f172a'; t.fillRect(15, 2, 2, 28);
      }),
      // 6: Glowing Exit Switch Wall
      6: makeTex(t => {
        t.fillStyle = '#1f2937'; t.fillRect(0, 0, 32, 32);
        t.fillStyle = '#374151'; t.fillRect(2, 2, 28, 28);
        t.fillStyle = '#111827'; t.fillRect(7, 7, 18, 18);
        t.fillStyle = '#22c55e'; t.fillRect(9, 9, 14, 14);
        t.fillStyle = '#bbf7d0'; t.fillRect(12, 12, 8, 8);
        t.fillStyle = '#ef4444'; t.fillRect(4, 3, 24, 2);
      })
    };
    return wallTexCache;
  }

  // 5 Handcrafted Dungeon Floors (12x12 grids)
  // Legend: 1=stone, 2=tech, 3=hell, 4=red door, 5=blue door, 6=exit switch
  // P=player, I=imp, T=trooper, C=cacodemon, B=cyberdemon
  // r=red key, b=blue key, m=medkit, a=armor, s=shells, p=plasma
  const DOOM_MAPS = [
    {
      name: 'E1M1 HANGAR',
      ceil: ['#141824', '#22293b'], floor: ['#2e2b27', '#1a1816'],
      grid: [
        '222222222222',
        '2P..2..I..m2',
        '2...2..s...2',
        '2.I.4....T.2',
        '2...2222.222',
        '2.r....2...2',
        '222.22.2.I.2',
        '2a..2..2...2',
        '2.T.2.p5..I2',
        '2...2..2...2',
        '2m.b...2..62',
        '222222222222'
      ]
    },
    {
      name: 'E1M2 NUCLEAR',
      ceil: ['#111c1a', '#1b2e2a'], floor: ['#282c26', '#151814'],
      grid: [
        '111111111111',
        '1P.s.1..I.a1',
        '1....1.....1',
        '1.T..4.C.T.1',
        '111.11111.11',
        '1r..I..p..b1',
        '1..11..11..1',
        '1m.1....1.s1',
        '1..1.C..1..1',
        '1..115111..1',
        '1I...6...T.1',
        '111111111111'
      ]
    },
    {
      name: 'E1M3 REFINERY',
      ceil: ['#1c1421', '#2c1d33'], floor: ['#2b2320', '#171211'],
      grid: [
        '222222222222',
        '2P..s.2..a.2',
        '2.22..2.C..2',
        '2.2r..4..I.2',
        '2.2.T.222.22',
        '2.....2p...2',
        '222.222..T.2',
        '2m..I...2..2',
        '2.C...222522',
        '2..b..2..I.2',
        '2s...T2.m.62',
        '222222222222'
      ]
    },
    {
      name: 'E1M4 OBSIDIAN',
      ceil: ['#241114', '#38191e'], floor: ['#2b1b18', '#170d0c'],
      grid: [
        '333333333333',
        '3P..a.3.C..3',
        '3.33..3..s.3',
        '3.I.T.4.I..3',
        '333.33333.33',
        '3r.p....m..3',
        '3..33..33.C3',
        '3..3.T..3..3',
        '3I.3..b.3..3',
        '3..3335333.3',
        '3m..C..6.p.3',
        '333333333333'
      ]
    },
    {
      name: 'E1M5 HELL CORE',
      ceil: ['#2e0d0d', '#4a1414'], floor: ['#301610', '#180a07'],
      grid: [
        '333333333333',
        '3P.s.p.a.m.3',
        '3..3....3..3',
        '3I.3.C..3.I3',
        '3..334433..3',
        '3r........b3',
        '3..3....3..3',
        '3T.3.B..3.T3',
        '3..3....3..3',
        '3m.335533.p3',
        '3a...6....s3',
        '333333333333'
      ]
    }
  ];

  function createDoom(g) {
    const c = g.ctx;
    const tex = getWallTextures();
    const nightmare = g.mode === 1;
    const scoreMult = nightmare ? 1.5 : 1;

    let stageIdx = 0;
    let map = [];
    let explored = [];
    let mapW = 12, mapH = 12;
    let px = 1.5, py = 1.5, pa = 0;
    let hp = 100, armor = 25;
    let weapon = 1; // 1=Pistol, 2=Shotgun, 3=Plasma
    let ammo = { 1: 99, 2: 24, 3: 40 };
    let keys = { red: false, blue: false };
    let enemies = [];
    let items = [];
    let projs = [];
    let kills = 0, totalKills = 0;
    let score = 0;
    let ended = false;
    let fireCd = 0, recoil = 0, muzzleT = 0, hurtT = 0, hurtDirX = 0, hurtDirY = 0, pickupT = 0, bob = 0;
    let hitMarkT = 0, hitMarkKill = false;
    let faceTimer = 0, faceDir = 0, faceGrin = 0;
    let showMap = true;
    let banner = { text: '', sub: '', t: 0 };
    let dragging = false, dragLastX = 0, touchMove = 0, touchTurn = 0;
    let m0 = false, m1 = false, m2 = false;
    const zbuf = new Float32Array(240);
    const stinger = createStinger(g);
    const casings = createCasings(24);

    function addScore(n) {
      score += Math.round(n * scoreMult);
      g.score(score);
      if (score >= 12000 && !m2) { m2 = true; g.medal(2); }
    }

    function loadStage(idx) {
      const def = DOOM_MAPS[idx % DOOM_MAPS.length];
      stageIdx = idx;
      mapH = def.grid.length;
      mapW = def.grid[0].length;
      map = Array.from({ length: mapH }, (_, y) => Array.from({ length: mapW }, (__, x) => {
        const ch = def.grid[y][x];
        return (ch >= '1' && ch <= '6') ? Number(ch) : 0;
      }));
      explored = Array.from({ length: mapH }, () => new Uint8Array(mapW));
      enemies = [];
      items = [];
      projs = [];
      casings.clear();
      keys = { red: false, blue: false };
      for (let y = 0; y < mapH; y++) {
        for (let x = 0; x < mapW; x++) {
          const ch = def.grid[y][x];
          const cx = x + 0.5, cy = y + 0.5;
          if (ch === 'P') { px = cx; py = cy; pa = 0; }
          else if (ch === 'I') enemies.push({ type: 'imp', x: cx, y: cy, hp: nightmare ? 55 : 40, maxHp: nightmare ? 55 : 40, cd: rand(0.6, 1.5), hitT: 0, state: 'idle', dead: false, deadT: 0, phase: rand(0, TAU) });
          else if (ch === 'T') enemies.push({ type: 'trooper', x: cx, y: cy, hp: nightmare ? 70 : 50, maxHp: nightmare ? 70 : 50, cd: rand(0.7, 1.6), hitT: 0, state: 'idle', dead: false, deadT: 0, phase: rand(0, TAU) });
          else if (ch === 'C') enemies.push({ type: 'caco', x: cx, y: cy, hp: nightmare ? 115 : 85, maxHp: nightmare ? 115 : 85, cd: rand(0.9, 1.8), hitT: 0, state: 'idle', dead: false, deadT: 0, phase: rand(0, TAU) });
          else if (ch === 'B') enemies.push({ type: 'cyber', x: cx, y: cy, hp: nightmare ? 360 : 270, maxHp: nightmare ? 360 : 270, cd: 1.4, hitT: 0, state: 'idle', dead: false, deadT: 0, phase: 0 });
          else if ('rbmasp'.includes(ch)) items.push({ type: ch, x: cx, y: cy, taken: false });
        }
      }
      // Classic E1M1 metal-bass riff stinger
      stinger.play([[0, 40, 0.1, 'sawtooth', 0.22], [0.1, 40, 0.1, 'sawtooth', 0.22], [0.2, 52, 0.12, 'sawtooth', 0.24], [0.33, 40, 0.1, 'sawtooth', 0.22], [0.43, 50, 0.14, 'sawtooth', 0.24], [0.58, [40, 47, 52], 0.28, 'sawtooth', 0.2]]);
      banner = { text: def.name, sub: idx === 4 ? 'SLAY THE CYBER-DEMON & HIT EXIT' : 'FIND KEYCARDS • REACH GREEN EXIT', t: 2.2 };
    }

    loadStage(0);

    function wallAt(x, y) {
      const mx = Math.floor(x), my = Math.floor(y);
      if (mx < 0 || my < 0 || mx >= mapW || my >= mapH) return 1;
      return map[my][mx];
    }

    function canPass(x, y, rad = 0.24) {
      for (const ox of [-rad, rad]) {
        for (const oy of [-rad, rad]) {
          const w = wallAt(x + ox, y + oy);
          if (w > 0) return false;
        }
      }
      return true;
    }

    function tryInteract() {
      const tx = px + Math.cos(pa) * 0.95;
      const ty = py + Math.sin(pa) * 0.95;
      const mx = Math.floor(tx), my = Math.floor(ty);
      if (mx < 0 || my < 0 || mx >= mapW || my >= mapH) return;
      const w = map[my][mx];
      if (w === 4) {
        if (keys.red) {
          map[my][mx] = 0;
          g.fx('clear'); g.flash?.('#f87171', 0.22); g.popup(480, 180, 'RED DOOR OPENED!', '#f87171');
          stinger.play([[0, [52, 59], 0.12, 'sawtooth', 0.2], [0.11, [59, 64], 0.24, 'triangle', 0.24]]);
          addScore(150);
        } else {
          g.fx('tap'); g.note?.(45, 0.12, 'sawtooth', 0.2); g.popup(480, 180, 'NEED RED KEYCARD', '#f87171');
        }
      } else if (w === 5) {
        if (keys.blue) {
          map[my][mx] = 0;
          g.fx('clear'); g.flash?.('#38bdf8', 0.22); g.popup(480, 180, 'BLUE DOOR OPENED!', '#38bdf8');
          stinger.play([[0, [55, 62], 0.12, 'sawtooth', 0.2], [0.11, [62, 67], 0.24, 'triangle', 0.24]]);
          addScore(150);
        } else {
          g.fx('tap'); g.note?.(45, 0.12, 'sawtooth', 0.2); g.popup(480, 180, 'NEED BLUE KEYCARD', '#38bdf8');
        }
      } else if (w === 6) {
        // Exit switch!
        const bossAlive = enemies.some(e => e.type === 'cyber' && !e.dead);
        if (bossAlive) {
          g.fx('tap'); g.note?.(40, 0.16, 'sawtooth', 0.22); g.popup(480, 180, 'DEFEAT THE CYBER-DEMON FIRST!', '#fbbf24');
          return;
        }
        g.fx('clear'); g.flash?.('#4ade80', 0.3);
        stinger.play([[0, 64, 0.11, 'square', 0.2], [0.1, 67, 0.11, 'square', 0.2], [0.2, 71, 0.11, 'square', 0.2], [0.3, [76, 79, 83], 0.32, 'triangle', 0.26]]);
        addScore(800 + stageIdx * 300);
        if (!m0) { m0 = true; g.medal(0); }
        if (stageIdx >= 1 && !m1) { m1 = true; g.medal(1); }
        if (stageIdx >= 4 && !nightmare) {
          if (!m2) { m2 = true; g.medal(2); }
          ended = true;
          g.over('CITADEL CONQUERED!', `Cleared all 5 Hell Floors · ${totalKills} Demons Slain`);
          return;
        }
        hp = Math.min(100, hp + 20);
        ammo[2] = Math.min(50, ammo[2] + 8);
        ammo[3] = Math.min(99, ammo[3] + 15);
        loadStage(stageIdx + 1);
      }
    }

    function lineClear(x1, y1, x2, y2) {
      const steps = Math.ceil(dist2(x1, y1, x2, y2) * 8);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (wallAt(lerp(x1, x2, t), lerp(y1, y2, t)) > 0) return false;
      }
      return true;
    }

    function damageEnemy(e, dmg, fromShotgun = false) {
      if (e.dead) return;
      e.hp -= dmg;
      e.hitT = 0.14;
      e.state = 'alert';
      hitMarkT = 0.16; hitMarkKill = false;
      if (e.hp <= 0) {
        e.dead = true;
        e.deadT = 0.45;
        hitMarkT = 0.26; hitMarkKill = true;
        kills++; totalKills++;
        const pts = e.type === 'cyber' ? 2500 : e.type === 'caco' ? 450 : e.type === 'trooper' ? 300 : 220;
        addScore(pts);
        g.fx('boom'); g.shake(e.type === 'cyber' ? 11 : fromShotgun ? 5.5 : 4);
        g.hitstop?.(e.type === 'cyber' ? 0.08 : fromShotgun ? 0.04 : 0.025);
        g.ring?.(480, 224, e.type === 'cyber' ? '#fde047' : '#fb923c', e.type === 'cyber' ? 140 : 62);
        if (e.type === 'cyber') {
          g.flash?.('#fde047', 0.35);
          stinger.play([[0, [52, 59, 64], 0.16, 'sawtooth', 0.24], [0.16, [55, 62, 67], 0.18, 'sawtooth', 0.24], [0.34, [64, 71, 76], 0.38, 'triangle', 0.28]]);
        }
        g.popup(480, 195, e.type === 'cyber' ? 'CYBER-DEMON SLAIN! +2500' : '+' + pts, '#fbbf24');
        if (totalKills >= 25 && !m1) { m1 = true; g.medal(1); }
        if (e.type === 'cyber' && !m2) { m2 = true; g.medal(2); }
        // Drop ammo on kill
        if (gameRoll() < 0.45) items.push({ type: gameRoll() < 0.5 ? 's' : 'm', x: e.x, y: e.y, taken: false });
      } else {
        g.fx('hit');
      }
    }

    function shoot() {
      if (fireCd > 0 || ended) return;
      if (weapon === 1) {
        fireCd = 0.22; recoil = 1; muzzleT = 0.08;
        g.fx('shoot'); g.shake(2);
        casings.spawn(500, 365, rand(110, 190), rand(-180, -110), '#facc15', 7, 3, 446);
        hitscanShot(0.028, 23, false);
      } else if (weapon === 2) {
        if (ammo[2] <= 0) { weapon = 1; g.fx('tap'); return; }
        ammo[2]--; fireCd = 0.58; recoil = 1.65; muzzleT = 0.13;
        g.fx('boom'); g.shake(6); g.flash?.('#fef08a', 0.14);
        g.note?.(48, 0.09, 'sawtooth', 0.22);
        casings.spawn(510, 355, rand(140, 230), rand(-210, -130), '#ef4444', 11, 5, 446);
        for (let i = 0; i < 7; i++) hitscanShot(rand(-0.115, 0.115), 14, true);
      } else if (weapon === 3) {
        if (ammo[3] <= 0) { weapon = 1; g.fx('tap'); return; }
        ammo[3]--; fireCd = 0.11; recoil = 0.65; muzzleT = 0.06;
        g.fx('shoot'); g.note?.(78, 0.06, 'sawtooth', 0.14);
        projs.push({ friendly: true, x: px + Math.cos(pa) * 0.35, y: py + Math.sin(pa) * 0.35, vx: Math.cos(pa) * 11.5, vy: Math.sin(pa) * 11.5, dmg: 26, col: '#38bdf8', ttl: 2.2 });
      }
    }

    function hitscanShot(spread, dmg, fromShotgun = false) {
      const ang = pa + spread;
      let best = null, bestD = 12;
      for (const e of enemies) {
        if (e.dead) continue;
        const d = dist2(px, py, e.x, e.y);
        if (d > bestD) continue;
        const ea = Math.atan2(e.y - py, e.x - px);
        const diff = Math.abs(normAng(ea - ang));
        const radAng = Math.atan2(e.type === 'cyber' ? 0.52 : 0.38, Math.max(0.2, d));
        if (diff < radAng && lineClear(px, py, e.x, e.y)) {
          best = e; bestD = d;
        }
      }
      if (best) damageEnemy(best, dmg, fromShotgun);
    }

    function hurtPlayer(dmg, srcX = px, srcY = py) {
      if (ended) return;
      const absorbed = Math.min(armor, Math.round(dmg * 0.55));
      armor -= absorbed;
      hp = Math.max(0, hp - (dmg - absorbed));
      hurtT = 0.44;
      const rel = normAng(Math.atan2(srcY - py, srcX - px) - pa);
      hurtDirX = Math.sin(rel);
      hurtDirY = -Math.cos(rel);
      g.fx('hit'); g.shake(6.5); g.flash?.('#ef4444', 0.24);
      g.note?.(42, 0.12, 'sawtooth', 0.2);
      if (hp <= 0) {
        ended = true;
        g.over('FALLEN IN THE CITADEL', `Reached ${DOOM_MAPS[stageIdx % 5].name} · ${totalKills} Demons Slain`);
      }
    }

    function update(dt) {
      if (ended) return;
      stinger.step(dt);
      casings.step(dt, 720);
      if (fireCd > 0) fireCd -= dt;
      if (recoil > 0) recoil = Math.max(0, recoil - dt * 4.5);
      if (muzzleT > 0) muzzleT -= dt;
      if (hurtT > 0) hurtT -= dt;
      if (pickupT > 0) pickupT -= dt;
      if (faceGrin > 0) faceGrin -= dt;
      if (hitMarkT > 0) hitMarkT -= dt;
      if (banner.t > 0) banner.t -= dt;

      faceTimer -= dt;
      if (faceTimer <= 0) { faceTimer = rand(0.9, 2.2); faceDir = rInt(-1, 1); }

      // Controls: WASD move/strafe, Arrows turn/move
      const turn = (Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'))) * 2.55 + touchTurn;
      pa = normAng(pa + turn * dt);

      const fwd = (Number(g.down('KeyW') || g.down('ArrowUp')) - Number(g.down('KeyS') || g.down('ArrowDown'))) + touchMove;
      const strafe = Number(g.down('KeyD')) - Number(g.down('KeyA'));
      const spd = 3.6;
      const mx = (Math.cos(pa) * fwd - Math.sin(pa) * strafe) * spd * dt;
      const my = (Math.sin(pa) * fwd + Math.cos(pa) * strafe) * spd * dt;
      if (Math.hypot(mx, my) > 0.001) {
        bob += dt * 11;
        if (canPass(px + mx, py)) px += mx;
        if (canPass(px, py + my)) py += my;
      }

      if (g.down('Space')) shoot();

      // Auto-interact when bumping doors or exit switch
      const fx = px + Math.cos(pa) * 0.55, fy = py + Math.sin(pa) * 0.55;
      const fw = wallAt(fx, fy);
      if ((fw === 4 && keys.red) || (fw === 5 && keys.blue) || fw === 6) tryInteract();

      // Reveal automap tiles nearby
      const pmx = Math.floor(px), pmy = Math.floor(py);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = pmx + dx, ny = pmy + dy;
          if (nx >= 0 && ny >= 0 && nx < mapW && ny < mapH) explored[ny][nx] = 1;
        }
      }

      // Pickups
      for (const it of items) {
        if (it.taken) continue;
        if (dist2(px, py, it.x, it.y) < 0.62) {
          if (it.type === 'm' && hp >= 100) continue;
          if (it.type === 'a' && armor >= 100) continue;
          it.taken = true; pickupT = 0.28; faceGrin = 1.0;
          g.fx('score');
          if (it.type === 'r') {
            keys.red = true; addScore(250); g.popup(480, 170, 'RED KEYCARD ACQUIRED!', '#f87171');
            stinger.play([[0, 64, 0.09, 'square', 0.2], [0.09, 69, 0.09, 'square', 0.2], [0.18, [73, 76], 0.24, 'triangle', 0.24]]);
          } else if (it.type === 'b') {
            keys.blue = true; addScore(250); g.popup(480, 170, 'BLUE KEYCARD ACQUIRED!', '#38bdf8');
            stinger.play([[0, 67, 0.09, 'square', 0.2], [0.09, 71, 0.09, 'square', 0.2], [0.18, [74, 79], 0.24, 'triangle', 0.24]]);
          } else if (it.type === 'm') { hp = Math.min(100, hp + 28); g.note?.(72, 0.14, 'triangle', 0.2); g.popup(480, 170, '+28 HEALTH', '#4ade80'); }
          else if (it.type === 'a') { armor = Math.min(100, armor + 45); g.note?.(69, 0.14, 'triangle', 0.2); g.popup(480, 170, '+45 ARMOR', '#60a5fa'); }
          else if (it.type === 's') { ammo[2] = Math.min(60, ammo[2] + 10); weapon = 2; g.note?.(55, 0.12, 'sawtooth', 0.18); g.popup(480, 170, '+10 SHOTGUN SHELLS', '#fbbf24'); }
          else if (it.type === 'p') { ammo[3] = Math.min(120, ammo[3] + 22); weapon = 3; g.note?.(79, 0.12, 'sawtooth', 0.18); g.popup(480, 170, '+22 PLASMA CELLS', '#38bdf8'); }
        }
      }

      // Update enemies
      for (const e of enemies) {
        if (e.dead) { if (e.deadT > 0) e.deadT -= dt; continue; }
        if (e.hitT > 0) e.hitT -= dt;
        e.phase += dt * 4.5;
        const d = dist2(px, py, e.x, e.y);
        const sees = d < 8.5 && lineClear(px, py, e.x, e.y);
        if (sees) e.state = 'alert';
        if (e.state === 'alert') {
          const ang = Math.atan2(py - e.y, px - e.x);
          const es = (e.type === 'cyber' ? 1.15 : e.type === 'caco' ? 1.4 : 1.3) * (nightmare ? 1.32 : 1);
          const keepDist = e.type === 'cyber' ? 2.6 : e.type === 'trooper' ? 2.4 : 1.45;
          if (d > keepDist) {
            const nx = e.x + Math.cos(ang) * es * dt;
            const ny = e.y + Math.sin(ang) * es * dt;
            if (canPass(nx, e.y, 0.24)) e.x = nx;
            if (canPass(e.x, ny, 0.24)) e.y = ny;
          }
          e.cd -= dt * (nightmare ? 1.32 : 1);
          if (e.cd <= 0 && sees) {
            e.cd = e.type === 'cyber' ? 1.55 : e.type === 'trooper' ? 1.3 : 1.6;
            if (e.type === 'cyber') {
              for (const s of [-0.15, 0, 0.15]) {
                projs.push({ friendly: false, x: e.x, y: e.y, vx: Math.cos(ang + s) * 5.0, vy: Math.sin(ang + s) * 5.0, dmg: nightmare ? 20 : 15, col: '#fb923c', ttl: 3 });
              }
              g.fx('boom'); g.shake(3.5); g.note?.(36, 0.18, 'sawtooth', 0.24);
            } else {
              const pCol = e.type === 'caco' ? '#c084fc' : e.type === 'trooper' ? '#ef4444' : '#f97316';
              projs.push({ friendly: false, x: e.x, y: e.y, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5, dmg: nightmare ? 15 : 10, col: pCol, ttl: 3 });
              g.fx('shoot');
            }
          }
        }
      }

      // Update projectiles
      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
        if (p.ttl <= 0 || wallAt(p.x, p.y) > 0) { projs.splice(i, 1); continue; }
        if (p.friendly) {
          let hit = false;
          for (const e of enemies) {
            if (!e.dead && dist2(p.x, p.y, e.x, e.y) < (e.type === 'cyber' ? 0.58 : 0.44)) {
              damageEnemy(e, p.dmg, false); hit = true; break;
            }
          }
          if (hit) projs.splice(i, 1);
        } else if (dist2(p.x, p.y, px, py) < 0.34) {
          hurtPlayer(p.dmg, p.x - p.vx * 0.2, p.y - p.vy * 0.2);
          projs.splice(i, 1);
        }
      }
    }

    function drawEnemySprite(e, sx, top, h, w) {
      const flash = e.hitT > 0;
      const deadScale = e.dead ? clamp(e.deadT / 0.45, 0.25, 1) : 1;
      const cy = top + h * (1 - 0.5 * deadScale);
      const sh = h * deadScale;
      c.save();
      if (e.dead) c.globalAlpha = 0.72;
      if (e.type === 'imp') {
        const body = flash ? '#fff' : '#854d0e';
        const belly = flash ? '#fef08a' : '#a16207';
        c.fillStyle = body;
        c.beginPath(); c.ellipse(sx, cy, w * 0.32, sh * 0.4, 0, 0, TAU); c.fill();
        c.fillStyle = belly;
        c.beginPath(); c.ellipse(sx, cy + sh * 0.05, w * 0.2, sh * 0.25, 0, 0, TAU); c.fill();
        // Horns & glowing red eyes
        c.fillStyle = flash ? '#fff' : '#e5e7eb';
        c.beginPath(); c.moveTo(sx - w * 0.16, cy - sh * 0.34); c.lineTo(sx - w * 0.28, cy - sh * 0.52); c.lineTo(sx - w * 0.06, cy - sh * 0.38); c.fill();
        c.beginPath(); c.moveTo(sx + w * 0.16, cy - sh * 0.34); c.lineTo(sx + w * 0.28, cy - sh * 0.52); c.lineTo(sx + w * 0.06, cy - sh * 0.38); c.fill();
        if (!e.dead) {
          c.fillStyle = '#ef4444';
          c.fillRect(sx - w * 0.12, cy - sh * 0.24, w * 0.08, sh * 0.06);
          c.fillRect(sx + w * 0.04, cy - sh * 0.24, w * 0.08, sh * 0.06);
          // Fireball charging claw
          c.fillStyle = '#fb923c';
          c.beginPath(); c.arc(sx + w * 0.3, cy - sh * 0.05 + Math.sin(e.phase) * sh * 0.06, w * 0.11, 0, TAU); c.fill();
        }
      } else if (e.type === 'trooper') {
        c.fillStyle = flash ? '#fff' : '#334155';
        c.fillRect(sx - w * 0.26, cy - sh * 0.32, w * 0.52, sh * 0.65);
        c.fillStyle = flash ? '#fff' : '#475569';
        c.fillRect(sx - w * 0.2, cy - sh * 0.45, w * 0.4, sh * 0.2);
        c.fillStyle = '#ef4444';
        c.fillRect(sx - w * 0.14, cy - sh * 0.38, w * 0.28, sh * 0.06);
        c.fillStyle = '#1e293b';
        c.fillRect(sx + w * 0.15, cy - sh * 0.08, w * 0.25, sh * 0.09);
      } else if (e.type === 'caco') {
        const hover = e.dead ? 0 : Math.sin(e.phase) * sh * 0.08;
        c.fillStyle = flash ? '#fff' : '#dc2626';
        c.beginPath(); c.arc(sx, cy - sh * 0.1 + hover, w * 0.38, 0, TAU); c.fill();
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(sx, cy - sh * 0.16 + hover, w * 0.13, 0, TAU); c.fill();
        c.fillStyle = '#14532d';
        c.beginPath(); c.arc(sx, cy - sh * 0.16 + hover, w * 0.06, 0, TAU); c.fill();
        c.fillStyle = '#450a0a';
        c.beginPath(); c.ellipse(sx, cy + sh * 0.06 + hover, w * 0.2, sh * 0.1, 0, 0, TAU); c.fill();
      } else if (e.type === 'cyber') {
        // Towering Cyber-Demon boss
        c.fillStyle = flash ? '#fff' : '#7f1d1d';
        c.fillRect(sx - w * 0.42, cy - sh * 0.42, w * 0.84, sh * 0.82);
        c.fillStyle = '#64748b'; // Cybernetic arm & leg
        c.fillRect(sx - w * 0.48, cy - sh * 0.18, w * 0.22, sh * 0.38);
        c.fillRect(sx + w * 0.12, cy + sh * 0.08, w * 0.22, sh * 0.35);
        c.fillStyle = '#fef08a';
        c.beginPath(); c.moveTo(sx - w * 0.26, cy - sh * 0.4); c.lineTo(sx - w * 0.46, cy - sh * 0.58); c.lineTo(sx - w * 0.12, cy - sh * 0.44); c.fill();
        c.beginPath(); c.moveTo(sx + w * 0.26, cy - sh * 0.4); c.lineTo(sx + w * 0.46, cy - sh * 0.58); c.lineTo(sx + w * 0.12, cy - sh * 0.44); c.fill();
        c.fillStyle = '#ef4444';
        c.fillRect(sx - w * 0.16, cy - sh * 0.3, w * 0.1, sh * 0.06);
        c.fillRect(sx + w * 0.06, cy - sh * 0.3, w * 0.1, sh * 0.06);
        // Boss HP bar
        if (!e.dead) {
          c.fillStyle = '#090d16'; c.fillRect(sx - w * 0.4, top - 12, w * 0.8, 7);
          c.fillStyle = '#ef4444'; c.fillRect(sx - w * 0.39, top - 11, w * 0.78 * clamp(e.hp / e.maxHp, 0, 1), 5);
        }
      }
      c.restore();
    }

    function drawWeaponView() {
      const bx = 480 + Math.cos(bob) * 14;
      const by = 448 + Math.abs(Math.sin(bob)) * 11 + recoil * 34;
      c.save();
      if (muzzleT > 0) {
        const mc = weapon === 3 ? '#38bdf8' : '#fde047';
        const grd = c.createRadialGradient(bx, by - 110, 4, bx, by - 110, 95);
        grd.addColorStop(0, '#ffffff');
        grd.addColorStop(0.35, mc);
        grd.addColorStop(1, 'rgba(255,140,0,0)');
        c.fillStyle = grd;
        c.beginPath(); c.arc(bx, by - 110, 95, 0, TAU); c.fill();
      }
      if (weapon === 1) {
        // Classic Pistol
        rr(c, bx - 22, by - 102, 44, 108, 6, '#334155', '#0f172a', 3);
        rr(c, bx - 14, by - 124, 28, 34, 4, '#64748b', '#0f172a', 2);
        c.fillStyle = '#0f172a'; c.fillRect(bx - 5, by - 122, 10, 12);
        c.fillStyle = '#94a3b8'; c.fillRect(bx - 16, by - 94, 6, 46);
      } else if (weapon === 2) {
        // Pump Shotgun
        rr(c, bx - 26, by - 135, 22, 145, 5, '#475569', '#0f172a', 3);
        rr(c, bx + 4, by - 135, 22, 145, 5, '#475569', '#0f172a', 3);
        rr(c, bx - 32, by - 76, 64, 48, 7, '#78350f', '#0f172a', 3);
        c.fillStyle = '#94a3b8'; c.fillRect(bx - 20, by - 128, 6, 60); c.fillRect(bx + 10, by - 128, 6, 60);
      } else {
        // Plasma Rifle
        rr(c, bx - 44, by - 118, 88, 128, 10, '#1e293b', '#0f172a', 3);
        rr(c, bx - 30, by - 136, 60, 48, 6, '#334155', '#38bdf8', 2);
        for (let i = 0; i < 4; i++) {
          c.fillStyle = muzzleT > 0 ? '#e0f2fe' : '#38bdf8';
          c.fillRect(bx - 22, by - 126 + i * 10, 44, 5);
        }
      }
      c.restore();
    }

    function drawStatusBar() {
      const y = 448, h = 92;
      // Brushed steel background
      const steel = c.createLinearGradient(0, y, 0, 540);
      steel.addColorStop(0, '#475569'); steel.addColorStop(0.5, '#334155'); steel.addColorStop(1, '#1e293b');
      c.fillStyle = steel; c.fillRect(0, y, 960, h);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.strokeRect(1, y + 1, 958, h - 2);

      // Dividers
      const boxes = [[12, 150], [174, 150], [336, 102], [448, 88], [546, 150], [708, 118], [836, 112]];
      for (const [bx, bw] of boxes) {
        rr(c, bx, y + 8, bw, h - 16, 6, '#111827', '#64748b', 2);
      }
      // AMMO
      const curAmmo = weapon === 1 ? 'INF' : String(ammo[weapon]);
      txt(c, curAmmo, 87, y + 40, 34, '#ef4444', 'center', 900);
      txt(c, 'AMMO', 87, y + 71, 13, '#cbd5e1', 'center', 800);
      // HEALTH
      txt(c, hp + '%', 249, y + 40, 34, hp > 35 ? '#ef4444' : '#facc15', 'center', 900);
      txt(c, 'HEALTH', 249, y + 71, 13, '#cbd5e1', 'center', 800);
      // ARMS 1 2 3
      txt(c, 'ARMS', 387, y + 22, 12, '#cbd5e1', 'center', 800);
      for (let i = 1; i <= 3; i++) {
        const ax = 346 + (i - 1) * 29;
        rr(c, ax, y + 36, 24, 34, 4, weapon === i ? '#f59e0b' : '#1e293b', '#64748b', 1.5);
        txt(c, String(i), ax + 12, y + 54, 16, weapon === i ? '#090d16' : '#94a3b8', 'center', 900);
      }
      // Animated Marine Visor Face!
      const fx = 492, fy = y + 46;
      rr(c, fx - 28, fy - 28, 56, 56, 12, '#475569', '#94a3b8', 2);
      rr(c, fx - 22, fy - 22, 44, 44, 9, '#166534', '#22c55e', 1.5); // helmet
      // Visor
      rr(c, fx - 17, fy - 12, 34, 18, 5, hurtT > 0 ? '#ef4444' : faceGrin > 0 ? '#fde047' : '#0ea5e9', '#0f172a', 1.5);
      // Pupils looking left/right
      const lookX = faceDir * 4;
      c.fillStyle = '#ffffff';
      c.fillRect(fx - 9 + lookX, fy - 6, 5, 5);
      c.fillRect(fx + 4 + lookX, fy - 6, 5, 5);
      // Visor crack when low HP
      if (hp <= 35) {
        c.strokeStyle = '#fef08a'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(fx - 12, fy - 10); c.lineTo(fx - 4, fy); c.lineTo(fx - 9, fy + 5); c.stroke();
      }
      // Respirator chin
      rr(c, fx - 10, fy + 10, 20, 9, 3, '#1e293b', '#64748b', 1);

      // ARMOR
      txt(c, armor + '%', 621, y + 40, 34, '#38bdf8', 'center', 900);
      txt(c, 'ARMOR', 621, y + 71, 13, '#cbd5e1', 'center', 800);
      // KEYS
      txt(c, 'KEYS', 767, y + 22, 12, '#cbd5e1', 'center', 800);
      rr(c, 724, y + 36, 36, 28, 5, keys.red ? '#ef4444' : '#1e293b', '#f87171', 1.5);
      txt(c, 'R', 742, y + 51, 15, keys.red ? '#fff' : '#475569', 'center', 900);
      rr(c, 772, y + 36, 36, 28, 5, keys.blue ? '#38bdf8' : '#1e293b', '#7dd3fc', 1.5);
      txt(c, 'B', 790, y + 51, 15, keys.blue ? '#090d16' : '#475569', 'center', 900);
      // FLOOR / KILLS
      txt(c, 'E1M' + ((stageIdx % 5) + 1), 892, y + 36, 22, '#f59e0b', 'center', 900);
      txt(c, 'KILLS ' + totalKills, 892, y + 66, 13, '#94a3b8', 'center', 700);
    }

    function drawAutomap() {
      if (!showMap) return;
      const cell = 11, ox = 960 - mapW * cell - 16, oy = 14;
      rr(c, ox - 6, oy - 6, mapW * cell + 12, mapH * cell + 12, 8, 'rgba(7,11,20,0.78)', 'rgba(148,163,184,0.35)', 1.5);
      for (let y = 0; y < mapH; y++) {
        for (let x = 0; x < mapW; x++) {
          if (!explored[y][x]) continue;
          const w = map[y][x];
          if (w === 0) c.fillStyle = 'rgba(51,65,85,0.45)';
          else if (w === 4) c.fillStyle = '#ef4444';
          else if (w === 5) c.fillStyle = '#38bdf8';
          else if (w === 6) c.fillStyle = '#22c55e';
          else c.fillStyle = '#94a3b8';
          c.fillRect(ox + x * cell, oy + y * cell, cell - 1, cell - 1);
        }
      }
      // Enemies visible on radar
      for (const e of enemies) {
        if (e.dead || !explored[Math.floor(e.y)]?.[Math.floor(e.x)]) continue;
        c.fillStyle = e.type === 'cyber' ? '#facc15' : '#fb7185';
        c.fillRect(ox + e.x * cell - 2, oy + e.y * cell - 2, 4, 4);
      }
      // Player arrow
      const ppx = ox + px * cell, ppy = oy + py * cell;
      c.strokeStyle = '#4ade80'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(ppx, ppy); c.lineTo(ppx + Math.cos(pa) * 9, ppy + Math.sin(pa) * 9); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ppx, ppy, 3, 0, TAU); c.fill();
    }

    function draw() {
      const def = DOOM_MAPS[stageIdx % DOOM_MAPS.length];
      const vh = 448, halfH = vh / 2;
      c.save();
      c.beginPath(); c.rect(0, 0, 960, vh); c.clip();
      // Ceiling & Floor gradients
      const cg = c.createLinearGradient(0, 0, 0, halfH);
      cg.addColorStop(0, def.ceil[0]); cg.addColorStop(1, def.ceil[1]);
      c.fillStyle = cg; c.fillRect(0, 0, 960, halfH);
      const fg = c.createLinearGradient(0, halfH, 0, vh);
      fg.addColorStop(0, def.floor[1]); fg.addColorStop(1, def.floor[0]);
      c.fillStyle = fg; c.fillRect(0, halfH, 960, halfH);

      // DDA Raycasting (240 crisp textured columns)
      const cols = 240, colW = 960 / cols, fov = 1.08;
      for (let i = 0; i < cols; i++) {
        const camX = (i / cols) * 2 - 1;
        const rayA = pa + Math.atan(camX * Math.tan(fov / 2));
        const rdx = Math.cos(rayA), rdy = Math.sin(rayA);
        let mx = Math.floor(px), my = Math.floor(py);
        const ddx = Math.abs(1 / (rdx || 1e-6)), ddy = Math.abs(1 / (rdy || 1e-6));
        let stepX, stepY, sdx, sdy;
        if (rdx < 0) { stepX = -1; sdx = (px - mx) * ddx; } else { stepX = 1; sdx = (mx + 1 - px) * ddx; }
        if (rdy < 0) { stepY = -1; sdy = (py - my) * ddy; } else { stepY = 1; sdy = (my + 1 - py) * ddy; }
        let hit = 0, side = 0, guard = 0;
        while (!hit && guard++ < 32) {
          if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; }
          else { sdy += ddy; my += stepY; side = 1; }
          if (mx < 0 || my < 0 || mx >= mapW || my >= mapH) { hit = 1; break; }
          hit = map[my][mx];
        }
        const rawDist = side === 0 ? sdx - ddx : sdy - ddy;
        const perp = Math.max(0.08, rawDist * Math.cos(rayA - pa));
        zbuf[i] = perp;
        const lineH = Math.min(vh * 3, vh / perp);
        const top = halfH - lineH / 2;
        const wallX = (side === 0 ? py + rawDist * rdy : px + rawDist * rdx) % 1;
        const tx = clamp(Math.floor((wallX < 0 ? wallX + 1 : wallX) * 32), 0, 31);
        const img = tex[hit] || tex[1];
        c.drawImage(img, tx, 0, 1, 32, i * colW, top, colW + 0.5, lineH);
        // Depth & directional shading
        const shade = clamp((perp / 11) + (side ? 0.22 : 0), 0, 0.82);
        if (shade > 0.02) {
          c.fillStyle = `rgba(5,7,14,${shade.toFixed(2)})`;
          c.fillRect(i * colW, top, colW + 0.5, lineH);
        }
      }

      // Collect & sort 3D sprites back-to-front
      const sprites = [];
      for (const e of enemies) {
        if (e.dead && e.deadT <= 0) continue;
        sprites.push({ kind: 'enemy', obj: e, d: dist2(px, py, e.x, e.y), x: e.x, y: e.y });
      }
      for (const it of items) {
        if (it.taken) continue;
        sprites.push({ kind: 'item', obj: it, d: dist2(px, py, it.x, it.y), x: it.x, y: it.y });
      }
      for (const p of projs) {
        sprites.push({ kind: 'proj', obj: p, d: dist2(px, py, p.x, p.y), x: p.x, y: p.y });
      }
      sprites.sort((a, b) => b.d - a.d);

      const tanHalf = Math.tan(fov / 2);
      for (const sp of sprites) {
        const ang = normAng(Math.atan2(sp.y - py, sp.x - px) - pa);
        if (Math.abs(ang) > fov * 0.72) continue;
        const perp = sp.d * Math.cos(ang);
        if (perp < 0.28) continue;
        const sx = (0.5 + Math.tan(ang) / (2 * tanHalf)) * 960;
        const colIdx = clamp(Math.floor(sx / colW), 0, cols - 1);
        if (perp > zbuf[colIdx] + 0.18) continue;

        if (sp.kind === 'enemy') {
          const scale = sp.obj.type === 'cyber' ? 1.12 : 0.84;
          const sh = Math.min(vh * 1.32, (vh / perp) * scale);
          const sw = sh * 0.78;
          drawEnemySprite(sp.obj, sx, halfH - sh * 0.48, sh, sw);
        } else if (sp.kind === 'item') {
          const sz = clamp((vh / perp) * 0.28, 6, 84);
          const iy = halfH + Math.min(vh * 0.38, (vh / perp) * 0.26);
          const t = sp.obj.type;
          c.save();
          if (t === 'r' || t === 'b') {
            rr(c, sx - sz * 0.6, iy - sz * 0.4, sz * 1.2, sz * 0.8, 4, t === 'r' ? '#ef4444' : '#38bdf8', '#fff', 2);
            txt(c, 'KEY', sx, iy, Math.max(8, sz * 0.42), '#090d16', 'center', 900);
          } else if (t === 'm') {
            rr(c, sx - sz * 0.55, iy - sz * 0.45, sz * 1.1, sz * 0.9, 4, '#f8fafc', '#94a3b8', 2);
            c.fillStyle = '#ef4444';
            c.fillRect(sx - sz * 0.14, iy - sz * 0.3, sz * 0.28, sz * 0.6);
            c.fillRect(sx - sz * 0.3, iy - sz * 0.14, sz * 0.6, sz * 0.28);
          } else if (t === 'a') {
            rr(c, sx - sz * 0.5, iy - sz * 0.5, sz, sz, 6, '#2563eb', '#93c5fd', 2);
          } else {
            rr(c, sx - sz * 0.55, iy - sz * 0.35, sz * 1.1, sz * 0.7, 4, t === 'p' ? '#0284c7' : '#d97706', '#fef08a', 2);
          }
          c.restore();
        } else {
          const r = clamp((vh / perp) * 0.11, 3, 28);
          c.fillStyle = sp.obj.col;
          c.beginPath(); c.arc(sx, halfH, r, 0, TAU); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(sx, halfH, r * 0.45, 0, TAU); c.fill();
        }
      }

      // Crosshair + dynamic Hit-Marker X
      c.strokeStyle = 'rgba(255,255,255,0.78)'; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(470, halfH); c.lineTo(476, halfH); c.moveTo(484, halfH); c.lineTo(490, halfH);
      c.moveTo(480, halfH - 10); c.lineTo(480, halfH - 4); c.moveTo(480, halfH + 4); c.lineTo(480, halfH + 10);
      c.stroke();
      if (hitMarkT > 0) {
        c.strokeStyle = hitMarkKill ? '#ef4444' : '#fde047';
        c.lineWidth = hitMarkKill ? 3 : 2.2;
        const s = hitMarkKill ? 14 : 10;
        c.beginPath();
        c.moveTo(480 - s, halfH - s); c.lineTo(480 - 4, halfH - 4);
        c.moveTo(480 + s, halfH - s); c.lineTo(480 + 4, halfH - 4);
        c.moveTo(480 - s, halfH + s); c.lineTo(480 - 4, halfH + 4);
        c.moveTo(480 + s, halfH + s); c.lineTo(480 + 4, halfH + 4);
        c.stroke();
      }

      drawWeaponView();
      casings.draw(c, 0);

      // Directional red damage vignette / golden pickup glow
      if (hurtT > 0) drawDamageVignette(c, hurtT * 1.45, hurtDirX, hurtDirY, 960, vh);
      if (pickupT > 0) {
        c.fillStyle = `rgba(250,204,21,${(pickupT * 0.42).toFixed(2)})`;
        c.fillRect(0, 0, 960, vh);
      }
      c.restore();

      drawStatusBar();
      drawAutomap();

      // Floor banner
      if (banner.t > 0) {
        const a = Math.min(1, banner.t * 1.5);
        drawBanner(c, banner.text, banner.sub, a, '#ef4444');
      }
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'Digit1') { weapon = 1; g.fx('click'); }
        else if (code === 'Digit2') { weapon = 2; g.fx('click'); }
        else if (code === 'Digit3') { weapon = 3; g.fx('click'); }
        else if (code === 'KeyQ') { weapon = (weapon % 3) + 1; g.fx('click'); }
        else if (code === 'KeyE') tryInteract();
        else if (code === 'KeyM') { showMap = !showMap; g.fx('click'); }
        else if (code === 'Space') shoot();
      },
      pointer(type, x, y) {
        if (type === 'down') {
          // Clickable HUD weapons
          if (y >= 456 && x >= 340 && x <= 435) {
            weapon = clamp(Math.floor((x - 344) / 29) + 1, 1, 3);
            g.fx('click'); return;
          }
          dragging = true; dragLastX = x;
          shoot();
        } else if (type === 'move' && dragging) {
          pa = normAng(pa + (x - dragLastX) * 0.008);
          dragLastX = x;
        } else if (type === 'up') {
          dragging = false; touchMove = 0; touchTurn = 0;
        }
      }
    };
  }

  registerGame({
    id: 'doom',
    title: 'Citadel 3D',
    cat: 'Action',
    counterpart: 'DOOM (1993)',
    leftUsesLetters: true,
    soundBank: 7,
    modes: ['5-Stage Campaign', 'Nightmare Rush'],
    modeDetails: [
      'Fight through 5 dungeon floors, collect Red & Blue Keycards, switch 3 weapons, and slay the Cyber-Demon.',
      'Nightmare Rush: faster demons, higher damage, endless floors, and 1.5x score multiplier!'
    ],
    description: 'First-person 3D raycaster! Blast imps & cyber-demons with Pistol, Shotgun & Plasma Rifle, grab keycards, and hit the Exit.',
    guide: 'W A S D|Move & strafe,← → / Drag|Turn,Space / Click|Fire,1 2 3 / Q|Switch weapon,E|Open door / Exit,M|Automap',
    mastery: [
      'Use Shotgun (2) up close and Plasma (3) for hallway crowds. Grab Red & Blue keycards to unlock doors.',
      'Clear Floor 1 and open a Keycard door',
      'Slay 25 demons or reach Floor 3',
      'Defeat the Cyber-Demon and clear all 5 floors'
    ],
    playTips: 'Strafe sideways with A/D to dodge slow orange Imp fireballs. Switch to the Pump Shotgun (2) around corners for instant bursts and watch the automap for keycard chambers.',
    aliases: 'doom fps 3d raycaster shooter demon shotgun plasma wolfenstein corridor retro first person',
    controller: ['Space', 'KeyE', 'KeyQ', 'KeyM', 'Digit2', 'Digit3'],
    create: createDoom,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, random, float, rr, txt } = h;
      sky('#14070a', '#350d14', '#5c1816', '#210a0c');
      // Perspective corridor walls
      path([0, 0, 210, 88, 210, 232, 0, 320], grad(0, 0, 210, 0, '#44403c', '#1c1917'));
      path([600, 0, 390, 88, 390, 232, 600, 320], grad(600, 0, 390, 0, '#44403c', '#1c1917'));
      // Tech rivets & lava veins
      for (let i = 0; i < 4; i++) {
        const t = i / 4;
        path([t * 200, t * 84, t * 200 + 8, t * 86, t * 200 + 8, 320 - t * 86, t * 200, 320 - t * 84], '#0c0a0988');
        path([600 - t * 200, t * 84, 592 - t * 200, t * 86, 592 - t * 200, 320 - t * 86, 600 - t * 200, 320 - t * 84], '#0c0a0988');
      }
      // Floor
      path([0, 320, 210, 232, 390, 232, 600, 320], grad(0, 232, 0, 320, '#1c1917', '#451a14'));
      // Glowing hell portal
      glow(300, 154, 128, '#f9731699');
      rect(218, 92, 164, 140, grad(0, 92, 0, 232, '#ef4444', '#7f1d1d'));
      // Cyber-Demon silhouette
      const bob = float * 4;
      path([252, 232, 260, 136 + bob, 282, 120 + bob, 318, 120 + bob, 340, 136 + bob, 348, 232], '#18090c');
      path([274, 122 + bob, 248, 94 + bob, 288, 114 + bob], '#facc15');
      path([326, 122 + bob, 352, 94 + bob, 312, 114 + bob], '#facc15');
      dot(288, 140 + bob, 5, '#fef08a'); dot(312, 140 + bob, 5, '#fef08a');
      // Flying sparks
      for (let i = 0; i < 22; i++) sparkle(random(40, 560), random(20, 240), random(2, 6), i % 2 ? '#fb923c' : '#fde047');
      // Foreground double-barrel shotgun
      rr(c, 270, 210, 24, 118, 6, grad(270, 210, 294, 210, '#64748b', '#1e293b'), '#090d16', 2);
      rr(c, 306, 210, 24, 118, 6, grad(306, 210, 330, 210, '#64748b', '#1e293b'), '#090d16', 2);
      rr(c, 262, 258, 76, 62, 8, '#78350f', '#090d16', 2);
      // Mini status strip
      rr(c, 16, 264, 116, 42, 8, '#1e293bee', '#94a3b8', 2);
      txt(c, '100%', 74, 285, 22, '#ef4444', 'center', 900);
    }
  });
})();

// ============================================================================
// 2. IRON COMMANDO (Contra / Metal Slug) — 8-Way Run-and-Gun + 2P Co-op
// ============================================================================
(() => {
  function createContra(g) {
    const c = g.ctx;
    const hardcore = g.mode === 1;
    const is2P = g.mode === 2;
    const scoreMult = hardcore ? 2 : 1;

    let camX = 0, sector = 1, score = 0, ended = false, time = 0, hurtT = 0;
    let m0 = false, m1 = false, m2 = false;
    let totalKills = 0;
    let bossActive = false, bossDefeatedT = 0;
    let boss = null;

    const SECTOR_LEN = 3050;
    let platforms = [];
    let enemies = [];
    let capsules = [];
    let pickups = [];
    let bullets = [];
    let eBullets = [];
    let booms = [];
    let muzzles = [];
    const stinger = createStinger(g);
    const casings = createCasings(42);
    let banner = { text: 'SECTOR 1 · JUNGLE ASSAULT', sub: '8-WAY AIM · SHOOT WINGED PODS FOR SPREAD GUN', t: 2.2 };

    const makePlayer = (idx, x) => ({
      idx, x, y: 310, vx: 0, vy: 0, w: 24, h: 44,
      facing: 1, aimX: 1, aimY: 0, onGround: false, prone: false,
      weapon: 'M', fireCd: 0, invul: 1.8, lives: hardcore ? 1 : 3, alive: true,
      col: idx === 0 ? '#38bdf8' : '#fb7185',
      band: idx === 0 ? '#ef4444' : '#facc15',
      anim: 0, dropTimer: 0
    });

    const players = is2P ? [makePlayer(0, 120), makePlayer(1, 70)] : [makePlayer(0, 120)];

    function addScore(n) {
      score += Math.round(n * scoreMult);
      g.score(score);
    }

    function buildSector(sec) {
      camX = 0; bossActive = false; bossDefeatedT = 0;
      platforms = []; enemies = []; capsules = []; pickups = []; bullets = []; eBullets = []; muzzles = [];
      casings.clear();
      // Ground & bridges
      platforms.push({ x: -100, y: 452, w: 820, h: 100, solid: true, kind: 'jungle' });
      platforms.push({ x: 740, y: 420, w: 460, h: 18, solid: false, kind: 'bridge' });
      platforms.push({ x: 1220, y: 452, w: 680, h: 100, solid: true, kind: 'jungle' });
      platforms.push({ x: 1920, y: 416, w: 420, h: 18, solid: false, kind: 'bridge' });
      platforms.push({ x: 2360, y: 452, w: 1100, h: 100, solid: true, kind: 'fort' });
      // Elevated multi-tier ledges
      const tiers = [
        [240, 342, 220], [520, 268, 190], [820, 310, 210], [1040, 240, 170],
        [1360, 338, 240], [1640, 260, 200], [1980, 304, 210], [2210, 232, 160],
        [2540, 340, 190], [2540, 245, 160]
      ];
      for (const [x, y, w] of tiers) platforms.push({ x, y, w, h: 16, solid: false, kind: 'ledge' });

      // Spawn soldiers & turrets along the sector
      for (let x = 360; x < SECTOR_LEN - 260; x += (hardcore ? 145 : 175)) {
        const roll = gameRoll();
        if (roll < 0.42) {
          enemies.push({ type: 'runner', x, y: 200, vx: -115 - sec * 12, vy: 0, hp: 1 + Math.floor((sec - 1) / 2), w: 22, h: 40, cd: rand(0.8, 1.8), hitT: 0 });
        } else if (roll < 0.72) {
          const p = platforms.find(pl => !pl.solid && x >= pl.x && x <= pl.x + pl.w - 20);
          enemies.push({ type: 'sniper', x, y: p ? p.y - 40 : 412, vx: 0, vy: 0, hp: 2, w: 24, h: 40, cd: rand(0.6, 1.5), hitT: 0 });
        } else {
          const p = platforms.find(pl => x >= pl.x && x <= pl.x + pl.w - 30);
          enemies.push({ type: 'turret', x, y: (p ? p.y : 452) - 34, vx: 0, vy: 0, hp: 4 + sec, w: 34, h: 34, cd: rand(0.8, 1.6), ang: Math.PI, hitT: 0 });
        }
      }

      // Flying weapon capsules
      const podWeapons = ['S', 'L', 'R', 'S', 'L'];
      for (let i = 0; i < podWeapons.length; i++) {
        capsules.push({ x: 580 + i * 540, baseY: 130 + (i % 2) * 55, y: 140, vx: 130, w: 36, h: 24, weapon: podWeapons[i], active: false, dead: false, phase: i * 1.3 });
      }

      // Giant Armored Fortress Boss
      const bx = SECTOR_LEN + 260;
      boss = {
        x: bx, y: 110, w: 220, h: 342,
        coreHp: 52 + sec * 24, coreMax: 52 + sec * 24,
        turret1Hp: 18 + sec * 8, turret2Hp: 18 + sec * 8,
        cd1: 1.2, cd2: 1.7, coreCd: 2.2, hitT: 0, alive: true
      };

      for (const p of players) {
        if (!p.alive && is2P) { p.alive = true; p.lives = 1; }
        p.x = 120 - p.idx * 45; p.y = 320; p.vx = 0; p.vy = 0; p.invul = 1.6;
      }
      // Heroic Contra march stinger!
      stinger.play([[0, 57, 0.1, 'square', 0.18], [0.1, 60, 0.1, 'square', 0.18], [0.2, 64, 0.12, 'square', 0.2], [0.34, [69, 73], 0.26, 'triangle', 0.24]]);
      banner = { text: `SECTOR ${sec} · ${sec % 2 ? 'JUNGLE ASSAULT' : 'IRON CITADEL'}`, sub: hardcore ? 'HARDCORE 1-HIT · 2X SCORE' : 'DESTROY THE FORTRESS CORE', t: 2.0 };
    }

    buildSector(1);

    function firePlayer(p) {
      if (p.fireCd > 0) return;
      const ax = p.aimX, ay = p.aimY;
      const len = Math.hypot(ax, ay) || 1;
      const dx = ax / len, dy = ay / len;
      const gx = p.x + dx * 20, gy = (p.prone ? p.y + 10 : p.y - 6) + dy * 16;
      muzzles.push({ x: gx, y: gy, r: p.weapon === 'S' ? 14 : 10, col: p.weapon === 'L' ? '#38bdf8' : '#fef08a', t: 0.065 });
      if (p.weapon !== 'L') {
        casings.spawn(p.x, p.prone ? p.y + 8 : p.y - 6, -p.facing * rand(55, 115), rand(-180, -110), '#facc15', 5, 2.5, 450);
      }
      if (p.weapon === 'S') {
        p.fireCd = 0.24;
        const baseA = Math.atan2(dy, dx);
        for (const off of [-0.3, -0.15, 0, 0.15, 0.3]) {
          bullets.push({ x: gx, y: gy, vx: Math.cos(baseA + off) * 580, vy: Math.sin(baseA + off) * 580, r: 6, dmg: 1.4, pierce: false, col: '#fb7185', owner: p.idx, ttl: 1.4 });
        }
        g.fx('shoot'); g.note?.(54, 0.06, 'sawtooth', 0.14);
      } else if (p.weapon === 'L') {
        p.fireCd = 0.28;
        bullets.push({ x: gx, y: gy, vx: dx * 760, vy: dy * 760, r: 9, dmg: 3.4, pierce: true, col: '#38bdf8', owner: p.idx, ttl: 1.3 });
        g.fx('shoot'); g.note?.(82, 0.08, 'sawtooth', 0.14);
      } else if (p.weapon === 'R') {
        p.fireCd = 0.085;
        bullets.push({ x: gx, y: gy, vx: dx * 690, vy: dy * 690, r: 5, dmg: 1.5, pierce: false, col: '#facc15', owner: p.idx, ttl: 1.2 });
        g.fx('shoot');
      } else {
        p.fireCd = 0.15;
        bullets.push({ x: gx, y: gy, vx: dx * 620, vy: dy * 620, r: 4.5, dmg: 1.3, pierce: false, col: '#fde047', owner: p.idx, ttl: 1.2 });
        g.fx('shoot');
      }
    }

    function hurtPlayer(p) {
      if (p.invul > 0 || !p.alive) return;
      p.lives--;
      p.weapon = 'M';
      hurtT = 0.42;
      g.fx('boom'); g.shake(8); g.hitstop?.(0.05); g.flash?.('#ef4444', 0.28);
      g.burst(p.x - camX, p.y, '#f97316', 24);
      g.note?.(38, 0.16, 'sawtooth', 0.22);
      if (p.lives <= 0) {
        p.alive = false;
        if (players.every(pl => !pl.alive)) {
          ended = true;
          g.over('MISSION FAILED', `Sector ${sector} · ${totalKills} Enemies Eliminated`);
        }
      } else {
        p.invul = 2.4; p.vy = -260; p.y = Math.min(p.y, 260);
      }
    }

    function updatePlayer(p, dt) {
      if (!p.alive) return;
      if (p.fireCd > 0) p.fireCd -= dt;
      if (p.invul > 0) p.invul -= dt;
      if (p.dropTimer > 0) p.dropTimer -= dt;

      let left, right, up, down, jump, fire;
      if (!is2P) {
        left = g.down('ArrowLeft') || g.down('KeyA');
        right = g.down('ArrowRight') || g.down('KeyD');
        up = g.down('ArrowUp') || g.down('KeyW');
        down = g.down('ArrowDown') || g.down('KeyS');
        fire = g.down('Space') || g.down('KeyF') || g.down('KeyX') || g.down('KeyJ');
        jump = g.down('KeyZ') || g.down('KeyC') || g.down('ShiftLeft') || g.down('KeyK');
      } else if (p.idx === 0) {
        left = g.down('KeyA'); right = g.down('KeyD'); up = g.down('KeyW'); down = g.down('KeyS');
        fire = g.down('KeyF') || g.down('Space');
        jump = g.down('KeyG') || g.down('ShiftLeft');
      } else {
        left = g.down('ArrowLeft'); right = g.down('ArrowRight'); up = g.down('ArrowUp'); down = g.down('ArrowDown');
        fire = g.down('Enter') || g.down('KeyL');
        jump = g.down('ShiftRight') || g.down('KeyK');
      }

      const mx = Number(right) - Number(left);
      const my = Number(down) - Number(up);
      if (mx !== 0) p.facing = mx;
      p.prone = p.onGround && down && mx === 0;

      // True 8-way aim!
      if (p.prone) { p.aimX = p.facing; p.aimY = 0; }
      else if (mx !== 0 || my !== 0) {
        p.aimX = mx;
        p.aimY = (!p.onGround && down) ? 1 : (up ? -1 : 0);
        if (p.aimX === 0 && p.aimY === 0) p.aimX = p.facing;
      } else {
        p.aimX = p.facing; p.aimY = 0;
      }

      p.vx = p.prone ? 0 : mx * 215;
      if (jump && p.onGround) {
        if (down) { p.dropTimer = 0.22; p.onGround = false; }
        else { p.vy = -515; p.onGround = false; g.fx('jump'); }
      }

      p.vy += 1260 * dt;
      const prevBottom = p.y + p.h / 2;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = clamp(p.x, camX + 22, Math.min(SECTOR_LEN + 220, camX + 935));
      if (Math.abs(p.vx) > 5 && p.onGround) p.anim += dt * 13;

      p.onGround = false;
      for (const pl of platforms) {
        if (p.x + 10 > pl.x && p.x - 10 < pl.x + pl.w) {
          const curBottom = p.y + p.h / 2;
          if (p.vy >= 0 && prevBottom <= pl.y + 10 && curBottom >= pl.y) {
            if (!pl.solid && p.dropTimer > 0) continue;
            p.y = pl.y - p.h / 2;
            p.vy = 0;
            p.onGround = true;
          }
        }
      }

      if (p.y > 570) hurtPlayer(p);
      if (fire) firePlayer(p);
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      stinger.step(dt);
      casings.step(dt, 780);
      if (hurtT > 0) hurtT -= dt;
      if (banner.t > 0) banner.t -= dt;
      for (let i = muzzles.length - 1; i >= 0; i--) { muzzles[i].t -= dt; if (muzzles[i].t <= 0) muzzles.splice(i, 1); }

      for (const p of players) updatePlayer(p, dt);

      // Camera forward scroll (classic Contra never scrolls backward)
      const leadX = Math.max(...players.filter(p => p.alive).map(p => p.x));
      if (leadX - camX > 420 && camX < SECTOR_LEN - 360) {
        camX = Math.min(SECTOR_LEN - 360, leadX - 420);
      }
      if (camX >= SECTOR_LEN - 420 && !bossActive) {
        bossActive = true;
        banner = { text: 'WARNING · ARMORED FORTRESS', sub: 'DESTROY THE TWIN TURRETS & GLOWING CORE!', t: 2.2 };
        g.fx('boom'); g.shake(6); g.flash?.('#ef4444', 0.25);
        stinger.play([[0, [45, 51], 0.16, 'sawtooth', 0.22], [0.22, [45, 51], 0.16, 'sawtooth', 0.22], [0.44, [48, 54], 0.26, 'sawtooth', 0.24]]);
      }

      // Flying weapon capsules
      for (const cap of capsules) {
        if (cap.dead) continue;
        if (!cap.active && camX + 960 >= cap.x - 40) { cap.active = true; cap.x = camX - 30; }
        if (!cap.active) continue;
        cap.phase += dt * 5;
        cap.x += cap.vx * dt;
        cap.y = cap.baseY + Math.sin(cap.phase) * 42;
        if (cap.x > camX + 1050) cap.dead = true;
      }

      // Pickups
      for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        pk.vy += 620 * dt; pk.x += pk.vx * dt; pk.y += pk.vy * dt;
        for (const pl of platforms) {
          if (pk.x > pl.x && pk.x < pl.x + pl.w && pk.vy > 0 && pk.y + 12 >= pl.y && pk.y < pl.y + 16) {
            pk.y = pl.y - 12; pk.vy = 0; pk.vx *= 0.4;
          }
        }
        let grabbed = false;
        for (const p of players) {
          if (p.alive && dist2(p.x, p.y, pk.x, pk.y) < 36) {
            p.weapon = pk.weapon;
            addScore(350);
            const names = { S: 'SPREAD GUN!', L: 'PIERCING LASER!', R: 'RAPID FIRE!' };
            g.fx('clear'); g.ring?.(p.x - camX, p.y, '#fde047', 68);
            stinger.play([[0, 64, 0.07, 'square', 0.2], [0.07, 69, 0.07, 'square', 0.2], [0.14, [73, 76], 0.2, 'triangle', 0.24]]);
            g.popup(p.x - camX, p.y - 26, names[pk.weapon] || pk.weapon, '#fde047');
            if ((pk.weapon === 'S' || pk.weapon === 'L') && !m0) { m0 = true; g.medal(0); }
            grabbed = true; break;
          }
        }
        if (grabbed || pk.y > 560) pickups.splice(i, 1);
      }

      // Enemies
      const alivePlayers = players.filter(p => p.alive);
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.x > camX + 1040 || e.x < camX - 180) continue;
        if (e.hitT > 0) e.hitT -= dt;
        const target = alivePlayers[0];
        if (!target) continue;

        if (e.type === 'runner') {
          e.vy += 1100 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
          for (const pl of platforms) {
            if (e.x > pl.x && e.x < pl.x + pl.w && e.vy >= 0 && e.y + e.h / 2 >= pl.y && e.y + e.h / 2 <= pl.y + 20) {
              e.y = pl.y - e.h / 2; e.vy = 0;
            }
          }
          if (e.y > 560) { enemies.splice(i, 1); continue; }
        } else if (e.type === 'sniper' || e.type === 'turret') {
          e.ang = Math.atan2(target.y - e.y, target.x - e.x);
          e.cd -= dt * (hardcore ? 1.32 : 1);
          if (e.cd <= 0 && Math.abs(e.x - target.x) < 720) {
            e.cd = e.type === 'turret' ? 1.6 : 1.8;
            eBullets.push({ x: e.x + Math.cos(e.ang) * 16, y: e.y + Math.sin(e.ang) * 16, vx: Math.cos(e.ang) * 260, vy: Math.sin(e.ang) * 260, r: 5.5, col: '#fb7185' });
          }
        }
        // Fair contact hitbox
        for (const p of alivePlayers) {
          if (dist2(p.x, p.y, e.x, e.y) < 22) hurtPlayer(p);
        }
      }

      // Fortress Boss AI
      if (bossActive && boss.alive && alivePlayers.length) {
        if (boss.hitT > 0) boss.hitT -= dt;
        const t = alivePlayers[0];
        if (boss.turret1Hp > 0) {
          boss.cd1 -= dt * (hardcore ? 1.32 : 1);
          if (boss.cd1 <= 0) {
            boss.cd1 = 1.5;
            const a = Math.atan2(t.y - (boss.y + 72), t.x - (boss.x + 12));
            eBullets.push({ x: boss.x + 12, y: boss.y + 72, vx: Math.cos(a) * 275, vy: Math.sin(a) * 275, r: 6.5, col: '#f97316' });
            muzzles.push({ x: boss.x - 16, y: boss.y + 72, r: 12, col: '#fb923c', t: 0.08 });
          }
        }
        if (boss.turret2Hp > 0) {
          boss.cd2 -= dt * (hardcore ? 1.32 : 1);
          if (boss.cd2 <= 0) {
            boss.cd2 = 1.7;
            const a = Math.atan2(t.y - (boss.y + 150), t.x - (boss.x + 12));
            eBullets.push({ x: boss.x + 12, y: boss.y + 150, vx: Math.cos(a) * 285, vy: Math.sin(a) * 285, r: 6.5, col: '#f97316' });
            muzzles.push({ x: boss.x - 16, y: boss.y + 150, r: 12, col: '#fb923c', t: 0.08 });
          }
        }
        boss.coreCd -= dt * (hardcore ? 1.32 : 1);
        if (boss.coreCd <= 0) {
          boss.coreCd = 2.25;
          for (const a of [Math.PI - 0.34, Math.PI, Math.PI + 0.34]) {
            eBullets.push({ x: boss.x + 28, y: boss.y + 245, vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, r: 8, col: '#ef4444' });
          }
          g.fx('shoot'); g.note?.(44, 0.14, 'sawtooth', 0.2);
        }
      }

      if (bossDefeatedT > 0) {
        bossDefeatedT -= dt;
        if (gameRoll() < 0.35) {
          const ex = boss.x + rand(10, 170), ey = boss.y + rand(20, 310);
          booms.push({ x: ex, y: ey, r: rand(14, 42), t: 0.35 });
          g.ring?.(ex - camX, ey, '#fde047', 60);
          g.fx('boom'); g.shake(6);
        }
        if (bossDefeatedT <= 0) {
          sector++;
          buildSector(sector);
        }
      }

      // Player Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.ttl -= dt;
        if (b.ttl <= 0 || b.x < camX - 40 || b.x > camX + 1000 || b.y < -40 || b.y > 580) {
          bullets.splice(i, 1); continue;
        }
        let consumed = false;
        // Hit capsules
        for (const cap of capsules) {
          if (cap.active && !cap.dead && Math.abs(b.x - cap.x) < 26 && Math.abs(b.y - cap.y) < 20) {
            cap.dead = true; consumed = !b.pierce;
            pickups.push({ x: cap.x, y: cap.y, vx: 60, vy: -190, weapon: cap.weapon });
            booms.push({ x: cap.x, y: cap.y, r: 22, t: 0.25 });
            g.ring?.(cap.x - camX, cap.y, '#fde047', 48);
            g.fx('boom'); addScore(200); break;
          }
        }
        // Hit enemies
        if (!consumed) {
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.abs(b.x - e.x) < e.w * 0.7 && Math.abs(b.y - e.y) < e.h * 0.7) {
              e.hp -= b.dmg; e.hitT = 0.08; consumed = !b.pierce;
              if (e.hp <= 0) {
                booms.push({ x: e.x, y: e.y, r: 24, t: 0.28 });
                if (e.type === 'turret') { g.hitstop?.(0.035); g.ring?.(e.x - camX, e.y, '#fb923c', 55); }
                enemies.splice(j, 1); totalKills++;
                addScore(e.type === 'turret' ? 250 : 150);
                g.fx(e.type === 'turret' ? 'boom' : 'hit');
                if (totalKills >= 20 && !m1) { m1 = true; g.medal(1); }
              }
              if (consumed) break;
            }
          }
        }
        // Hit Boss
        if (!consumed && bossActive && boss.alive && b.x > boss.x - 10 && b.x < boss.x + 120) {
          if (boss.turret1Hp > 0 && Math.abs(b.y - (boss.y + 72)) < 28) {
            boss.turret1Hp -= b.dmg; consumed = true; g.fx('hit');
            if (boss.turret1Hp <= 0) {
              booms.push({ x: boss.x + 20, y: boss.y + 72, r: 36, t: 0.4 });
              g.hitstop?.(0.05); g.ring?.(boss.x + 20 - camX, boss.y + 72, '#fde047', 85);
              addScore(800); g.fx('boom'); g.shake(6);
            }
          } else if (boss.turret2Hp > 0 && Math.abs(b.y - (boss.y + 150)) < 28) {
            boss.turret2Hp -= b.dmg; consumed = true; g.fx('hit');
            if (boss.turret2Hp <= 0) {
              booms.push({ x: boss.x + 20, y: boss.y + 150, r: 36, t: 0.4 });
              g.hitstop?.(0.05); g.ring?.(boss.x + 20 - camX, boss.y + 150, '#fde047', 85);
              addScore(800); g.fx('boom'); g.shake(6);
            }
          } else if (Math.abs(b.y - (boss.y + 245)) < 44) {
            boss.coreHp -= b.dmg; boss.hitT = 0.08; consumed = true; g.fx('hit');
            if (boss.coreHp <= 0) {
              boss.alive = false; bossDefeatedT = 2.1; eBullets = [];
              addScore(3000);
              if (!m1) { m1 = true; g.medal(1); }
              if (!m2) { m2 = true; g.medal(2); }
              g.hitstop?.(0.09); g.flash?.('#fde047', 0.42); g.ring?.(boss.x + 32 - camX, boss.y + 245, '#fde047', 160);
              stinger.play([[0, 60, 0.1, 'square', 0.2], [0.1, 64, 0.1, 'square', 0.2], [0.2, 67, 0.1, 'square', 0.2], [0.32, [72, 76, 79], 0.4, 'triangle', 0.28]]);
              g.fx('clear'); g.popup(480, 180, 'FORTRESS DESTROYED! +3000', '#fde047');
            }
          }
        }
        if (consumed) bullets.splice(i, 1);
      }

      // Enemy Bullets (fair 10px player core hitbox!)
      for (let i = eBullets.length - 1; i >= 0; i--) {
        const b = eBullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < camX - 40 || b.x > camX + 1000 || b.y < -40 || b.y > 560) { eBullets.splice(i, 1); continue; }
        let hit = false;
        for (const p of alivePlayers) {
          const hh = p.prone ? 9 : 16;
          const py = p.prone ? p.y + 11 : p.y;
          if (Math.abs(b.x - p.x) < 10 && Math.abs(b.y - py) < hh) {
            hurtPlayer(p); hit = true; break;
          }
        }
        if (hit) eBullets.splice(i, 1);
      }

      for (let i = booms.length - 1; i >= 0; i--) {
        booms[i].t -= dt;
        if (booms[i].t <= 0) booms.splice(i, 1);
      }
    }

    function draw() {
      // Sunset jungle sky
      const skyG = c.createLinearGradient(0, 0, 0, 540);
      skyG.addColorStop(0, '#0f172a'); skyG.addColorStop(0.45, '#4c1d3d'); skyG.addColorStop(0.8, '#c2410c'); skyG.addColorStop(1, '#1e1b4b');
      c.fillStyle = skyG; c.fillRect(0, 0, 960, 540);

      // Parallax mountains & waterfalls
      c.fillStyle = '#1e1b38';
      for (let i = 0; i < 9; i++) {
        const mx = ((i * 220 - camX * 0.18) % 1980 + 1980) % 1980 - 200;
        c.beginPath(); c.moveTo(mx, 460); c.lineTo(mx + 120, 175 + (i % 3) * 35); c.lineTo(mx + 250, 460); c.fill();
      }
      // Parallax waterfalls
      for (const wx of [860, 2060]) {
        const sx = wx - camX;
        if (sx > -180 && sx < 1060) {
          c.fillStyle = 'rgba(56,189,248,0.28)'; c.fillRect(sx, 200, 140, 340);
          c.fillStyle = 'rgba(224,242,254,0.45)';
          for (let k = 0; k < 6; k++) c.fillRect(sx + k * 24 + 4, 200 + ((time * 260 + k * 57) % 300), 5, 36);
        }
      }
      // Midground jungle silhouettes
      c.fillStyle = '#0f2922';
      for (let i = 0; i < 14; i++) {
        const tx = ((i * 140 - camX * 0.45) % 1960 + 1960) % 1960 - 120;
        c.beginPath(); c.arc(tx, 430, 74, Math.PI, TAU); c.fill();
      }

      // Platforms & Bridges
      for (const pl of platforms) {
        const sx = pl.x - camX;
        if (sx + pl.w < -40 || sx > 1000) continue;
        if (pl.kind === 'bridge') {
          c.fillStyle = '#78350f'; c.fillRect(sx, pl.y, pl.w, pl.h);
          c.fillStyle = '#f59e0b'; c.fillRect(sx, pl.y, pl.w, 4);
          c.strokeStyle = '#451a03'; c.lineWidth = 2;
          for (let bx = 0; bx < pl.w; bx += 28) c.strokeRect(sx + bx, pl.y, 28, pl.h);
        } else if (pl.kind === 'ledge') {
          rr(c, sx, pl.y, pl.w, pl.h, 4, '#334155', '#94a3b8', 1.5);
          c.fillStyle = '#16a34a'; c.fillRect(sx + 2, pl.y, pl.w - 4, 5);
        } else {
          c.fillStyle = pl.kind === 'fort' ? '#334155' : '#3f2e21';
          c.fillRect(sx, pl.y, pl.w, pl.h);
          c.fillStyle = pl.kind === 'fort' ? '#64748b' : '#22c55e';
          c.fillRect(sx, pl.y, pl.w, 10);
        }
      }

      // Fortress Boss
      if (boss) {
        const bx = boss.x - camX;
        if (bx < 1040) {
          c.fillStyle = '#1e293b'; c.fillRect(bx, boss.y, boss.w, boss.h);
          c.strokeStyle = '#64748b'; c.lineWidth = 3; c.strokeRect(bx, boss.y, boss.w, boss.h);
          // Armor plates
          for (let y = 0; y < boss.h; y += 38) {
            c.fillStyle = '#334155'; c.fillRect(bx + 12, boss.y + y + 6, boss.w - 24, 26);
          }
          // Twin turrets with telegraph charge glow
          for (const [ty, thp, tcd] of [[72, boss.turret1Hp, boss.cd1], [150, boss.turret2Hp, boss.cd2]]) {
            if (thp > 0) {
              const warn = tcd < 0.35;
              rr(c, bx - 16, boss.y + ty - 14, 40, 28, 6, '#475569', warn ? '#fde047' : '#f97316', warn ? 3 : 2);
              c.fillStyle = warn ? '#fef08a' : '#ef4444'; c.fillRect(bx - 24, boss.y + ty - 5, 16, 10);
            } else {
              c.fillStyle = '#090d16'; c.beginPath(); c.arc(bx + 6, boss.y + ty, 14, 0, TAU); c.fill();
            }
          }
          // Glowing weak core with firing telegraph ring
          if (boss.alive) {
            const pulse = 0.75 + 0.25 * Math.sin(time * 10);
            if (boss.coreCd < 0.45) {
              c.strokeStyle = '#fef08a'; c.lineWidth = 3;
              c.beginPath(); c.arc(bx + 32, boss.y + 245, 36 + boss.coreCd * 24, 0, TAU); c.stroke();
            }
            c.fillStyle = boss.hitT > 0 ? '#ffffff' : `rgba(239,68,68,${pulse.toFixed(2)})`;
            c.beginPath(); c.arc(bx + 32, boss.y + 245, 30, 0, TAU); c.fill();
            c.fillStyle = '#fef08a';
            c.beginPath(); c.arc(bx + 32, boss.y + 245, 14, 0, TAU); c.fill();
            // Boss HP bar at top center
            if (bossActive) {
              hudKit(c).panel(300, 14, 360, 32, 10);
              txt(c, 'FORTRESS CORE', 376, 30, 12, '#fca5a5', 'center', 800);
              hudKit(c).bar(448, 22, 198, 16, boss.coreHp / boss.coreMax, '#ef4444');
            }
          }
        }
      }

      // Capsules & Pickups
      for (const cap of capsules) {
        if (!cap.active || cap.dead) continue;
        const sx = cap.x - camX;
        c.fillStyle = '#ef4444';
        c.beginPath(); c.ellipse(sx, cap.y, 20, 12, 0, 0, TAU); c.fill();
        c.fillStyle = '#e2e8f0';
        c.fillRect(sx - 26, cap.y - 3, 52, 6);
        txt(c, cap.weapon, sx, cap.y + 1, 13, '#fef08a', 'center', 900);
      }
      for (const pk of pickups) {
        const sx = pk.x - camX;
        rr(c, sx - 14, pk.y - 12, 28, 24, 6, '#dc2626', '#fef08a', 2);
        txt(c, pk.weapon, sx, pk.y + 1, 15, '#ffffff', 'center', 900);
      }

      // Enemies
      for (const e of enemies) {
        const sx = e.x - camX;
        if (sx < -40 || sx > 1000) continue;
        if (e.type === 'turret') {
          c.fillStyle = e.hitT > 0 ? '#fff' : '#475569';
          c.beginPath(); c.arc(sx, e.y, 17, 0, TAU); c.fill();
          c.strokeStyle = e.cd < 0.35 ? '#fde047' : '#ef4444'; c.lineWidth = 5;
          c.beginPath(); c.moveTo(sx, e.y); c.lineTo(sx + Math.cos(e.ang) * 22, e.y + Math.sin(e.ang) * 22); c.stroke();
          c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(sx, e.y, 6, 0, TAU); c.fill();
        } else {
          c.fillStyle = e.hitT > 0 ? '#fff' : (e.type === 'sniper' ? '#a855f7' : '#ef4444');
          rr(c, sx - 10, e.y - 12, 20, 24, 4, c.fillStyle);
          c.fillStyle = '#fde68a'; c.beginPath(); c.arc(sx, e.y - 16, 7, 0, TAU); c.fill();
          c.fillStyle = '#1e293b'; c.fillRect(sx - 18, e.y - 6, 16, 5);
        }
      }

      // Shell casings bouncing on ground
      casings.draw(c, camX);

      // Players
      for (const p of players) {
        if (!p.alive) continue;
        if (p.invul > 0 && Math.floor(time * 20) % 2) continue;
        const sx = p.x - camX;
        c.save();
        c.translate(sx, p.y);
        if (p.prone) {
          rr(c, -20, 6, 40, 14, 5, p.col, '#0f172a', 1.5);
          c.fillStyle = '#fde68a'; c.beginPath(); c.arc(p.facing * 16, 8, 7, 0, TAU); c.fill();
          c.fillStyle = p.band; c.fillRect(p.facing * 10, 3, 12, 4);
          c.fillStyle = '#cbd5e1'; c.fillRect(p.facing > 0 ? 18 : -34, 8, 16, 5);
        } else {
          // Legs
          const stride = p.onGround ? Math.sin(p.anim) * 8 : 6;
          c.strokeStyle = '#1e3a8a'; c.lineWidth = 6; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-4, 6); c.lineTo(-4 - stride, 21); c.moveTo(4, 6); c.lineTo(4 + stride, 21); c.stroke();
          // Torso
          rr(c, -10, -12, 20, 22, 4, p.col, '#0f172a', 1.5);
          // Head & fluttering headband
          c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -18, 8, 0, TAU); c.fill();
          c.fillStyle = p.band; c.fillRect(-8, -23, 16, 4);
          c.strokeStyle = p.band; c.lineWidth = 3;
          c.beginPath(); c.moveTo(-p.facing * 8, -21); c.lineTo(-p.facing * 18, -19 + Math.sin(time * 16) * 3); c.stroke();
          // 8-way Rifle
          const len = Math.hypot(p.aimX, p.aimY) || 1;
          c.strokeStyle = '#e2e8f0'; c.lineWidth = 5;
          c.beginPath(); c.moveTo(0, -4); c.lineTo((p.aimX / len) * 24, -4 + (p.aimY / len) * 24); c.stroke();
        }
        c.restore();
      }

      // Muzzle flashes
      for (const m of muzzles) {
        const sx = m.x - camX;
        c.fillStyle = m.col; c.beginPath(); c.arc(sx, m.y, m.r, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, m.y, m.r * 0.5, 0, TAU); c.fill();
      }

      // Bullets & Explosions
      for (const b of bullets) {
        const sx = b.x - camX;
        c.fillStyle = b.col; c.beginPath(); c.arc(sx, b.y, b.r, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, b.y, b.r * 0.45, 0, TAU); c.fill();
      }
      for (const b of eBullets) {
        const sx = b.x - camX;
        c.fillStyle = b.col; c.beginPath(); c.arc(sx, b.y, b.r, 0, TAU); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(sx, b.y, b.r * 0.45, 0, TAU); c.fill();
      }
      for (const ex of booms) {
        const sx = ex.x - camX;
        c.fillStyle = `rgba(251,146,60,${clamp(ex.t * 3, 0, 1).toFixed(2)})`;
        c.beginPath(); c.arc(sx, ex.y, ex.r * (1.4 - ex.t), 0, TAU); c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath(); c.arc(sx, ex.y, ex.r * 0.45, 0, TAU); c.fill();
      }

      if (hurtT > 0) drawDamageVignette(c, hurtT * 1.4, 0, 0);

      // HUD
      hudKit(c).panel(14, 12, is2P ? 280 : 210, 44, 12);
      txt(c, `P1 ♥${players[0].lives}  [${players[0].weapon}]`, is2P ? 88 : 119, 34, 15, '#38bdf8', 'center', 800);
      if (is2P) txt(c, `P2 ♥${players[1].lives}  [${players[1].weapon}]`, 220, 34, 15, '#fb7185', 'center', 800);
      hudKit(c).panel(756, 12, 190, 44, 12);
      txt(c, `SEC ${sector} · KILLS ${totalKills}`, 851, 34, 14, '#fde047', 'center', 800);

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.4), '#f97316');
    }

    return {
      update,
      draw,
      key(code) {
        // Also allow quick jump on W/ArrowUp tap in solo when not aiming straight up while holding fire
        if (!is2P && (code === 'KeyW' || code === 'ArrowUp')) {
          const p = players[0];
          if (p.alive && p.onGround && !g.down('Space')) { p.vy = -515; p.onGround = false; g.fx('jump'); }
        }
        if (is2P && code === 'KeyW' && players[0].alive && players[0].onGround && !g.down('KeyF')) {
          players[0].vy = -515; players[0].onGround = false; g.fx('jump');
        }
        if (is2P && code === 'ArrowUp' && players[1].alive && players[1].onGround && !g.down('Enter')) {
          players[1].vy = -515; players[1].onGround = false; g.fx('jump');
        }
      },
      pointer(type, x, y) {
        if (type === 'down') {
          const p = players[0];
          if (!p.alive) return;
          if (y < 220 && p.onGround) { p.vy = -515; p.onGround = false; g.fx('jump'); }
          else {
            const dx = (x + camX) - p.x, dy = y - p.y;
            p.aimX = Math.sign(dx) || p.facing;
            p.aimY = Math.abs(dy) > 50 ? Math.sign(dy) : 0;
            p.facing = p.aimX;
            firePlayer(p);
          }
        }
      }
    };
  }

  registerGame({
    id: 'contra',
    title: 'Iron Commando',
    cat: 'Action',
    counterpart: 'Contra / Metal Slug',
    soundBank: 7,
    modes: ['Jungle Assault', 'Hardcore 1-Hit'],
    modeDetails: [
      'Side-scrolling 8-way run-and-gun across jungle bridges & waterfalls. Grab S Spread & L Laser pods and blow up the Fortress Core!',
      'Hardcore 1-Hit: one life, faster turrets, double score multiplier.'
    ],
    couch: [
      '2-Player Co-op! Storm the jungle fortress side-by-side and blast the Armored Core together.',
      'P1 WASD + F / G|Move · Fire · Jump,P2 Arrows + Enter / Shift|Move · Fire · Jump'
    ],
    splitControls: [
      ['KeyF', 'KeyG', 'KeyS'],
      ['Enter', 'ShiftRight', 'ArrowDown']
    ],
    description: '8-way aiming run-and-gun! Leap jungle bridges, shoot winged capsules for 5-Way Spread & Laser, and destroy the Fortress Boss.',
    guide: '← → / A D|Run,↑ ↓ / W S|Aim 8-way / Duck,Z / Shift / Tap ↑|Jump,Space / F / X|Fire',
    mastery: [
      'Hold diagonals while running to shoot upward turrets. Shoot flying red capsules for the 5-Way Spread Gun (S).',
      'Catch a Spread (S) or Laser (L) weapon upgrade',
      'Defeat 20 enemy troops and reach the Armored Fortress',
      'Destroy the Armored Fortress Boss Core'
    ],
    playTips: 'Hold Down on solid ground to go prone under horizontal sniper shots. Hold Down + Jump on thin bridges to drop to a lower tier, and keep the 5-way Spread Gun alive for the Fortress Core!',
    aliases: 'contra metal slug run and gun side scroller commando spread gun co-op 2p shooter jungle',
    controller: ['Space', 'KeyZ', 'KeyX', 'ArrowDown'],
    create: createContra,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, random, float, rr, txt } = h;
      sky('#0f172a', '#581c45', '#ea580c', '#7c2d12');
      // Jungle waterfall backdrop
      rect(355, 65, 95, 255, grad(0, 65, 0, 320, '#38bdf8', '#0284c788'));
      for (let i = 0; i < 8; i++) rect(365 + i * 11, 80 + ((i * 33) % 160), 4, 48, '#e0f2fe88');
      // Steel bridge
      rect(0, 242, 600, 22, '#78350f');
      rect(0, 242, 600, 5, '#f59e0b');
      // Armored Fortress wall on right
      rect(445, 58, 160, 262, '#1e293b');
      glow(472, 185, 68, '#ef4444cc');
      dot(472, 185, 28, '#ef4444'); dot(472, 185, 13, '#fef08a');
      // Flying Spread capsule
      const cy = 78 + float * 7;
      rr(c, 228, cy - 12, 48, 24, 12, '#ef4444', '#fef08a', 2);
      txt(c, 'S', 252, cy + 1, 16, '#fff', 'center', 900);
      // Commando firing 5-way spread!
      rr(c, 108, 178, 32, 44, 6, '#38bdf8', '#0f172a', 2);
      dot(124, 164, 13, '#fde68a');
      rect(111, 154, 26, 6, '#ef4444');
      path([111, 157, 86, 150 + float * 3, 92, 164], '#ef4444');
      rect(134, 184, 34, 9, '#cbd5e1');
      // 5-way spread shots!
      for (const ang of [-0.32, -0.16, 0, 0.16, 0.32]) {
        for (let k = 1; k <= 3; k++) {
          const sx = 172 + Math.cos(ang) * k * 68, sy = 188 + Math.sin(ang) * k * 68;
          dot(sx, sy, 8, '#fb7185'); dot(sx, sy, 4, '#fff');
        }
      }
      for (let i = 0; i < 16; i++) sparkle(random(280, 560), random(40, 240), random(2, 6), '#fde047');
    }
  });
})();

// ============================================================================
// 3. STREET FURY (Street Fighter II) — 1v1 2D Fighter + Local 2P Versus
// ============================================================================
(() => {
  const ROSTER = [
    { id: 'ryujin', name: 'RYUJIN', style: 'BALANCED', gi: '#f8fafc', accent: '#ef4444', skin: '#f5cfa0', hair: '#1e1b18', spd: 255, jump: 640, power: 1.0, specName: 'HADOUKEN', superName: 'SHINKU WAVE' },
    { id: 'meilin', name: 'MEI-LIN', style: 'AGILE KICK', gi: '#2563eb', accent: '#facc15', skin: '#fae0be', hair: '#1c1917', spd: 315, jump: 695, power: 0.9, specName: 'LIGHTNING KICK', superName: 'PHOENIX FLURRY' },
    { id: 'striker', name: 'STRIKER', style: 'SONIC ZONE', gi: '#3f6212', accent: '#f59e0b', skin: '#f3c794', hair: '#fde047', spd: 265, jump: 650, power: 1.0, specName: 'SONIC BLADE', superName: 'SONIC HURRICANE' },
    { id: 'titan', name: 'TITAN', style: 'POWERHOUSE', gi: '#dc2626', accent: '#fbbf24', skin: '#e8b384', hair: '#451a03', spd: 205, jump: 585, power: 1.32, specName: 'CYCLONE LARIAT', superName: 'ATOMIC CRUSHER' }
  ];

  const STAGES = [
    { name: 'SUNSET KYOTO DOJO', sky: ['#1e1b4b', '#9d174d', '#f97316', '#fde047'], floor: '#78350f', accent: '#ef4444' },
    { name: 'NEON HARBOR DOCKS', sky: ['#090d16', '#1e3a8a', '#0284c7', '#38bdf8'], floor: '#334155', accent: '#38bdf8' },
    { name: 'TEMPLE ROOFTOP', sky: ['#170d2e', '#581c87', '#be185d', '#fb923c'], floor: '#4c1d95', accent: '#c084fc' },
    { name: 'VOLCANIC SANCTUM', sky: ['#1a0505', '#7f1d1d', '#dc2626', '#fbbf24'], floor: '#292524', accent: '#f97316' }
  ];

  function createStreet(g) {
    const c = g.ctx;
    const survival = g.mode === 1;
    const is2P = g.mode === 2;

    let phase = 'select'; // 'select' | 'intro' | 'fight' | 'ko'
    let selP1 = 0, selP2 = 1;
    let stageIdx = 0, matchNum = 0, roundNum = 1, survivalWins = 0;
    let score = 0, ended = false, time = 0, roundTimer = 99;
    let phaseT = 0, koSlow = 1, fightChimeDone = false;
    let hitstopObj = { freeze: 0 };
    let superFlash = { t: 0, x: 480, y: 360, col: '#fde047', name: '' };
    let banner = { text: '', sub: '', col: '#facc15' };
    let m0 = false, m1 = false, m2 = false;
    const stinger = createStinger(g);

    const GROUND = 468;
    let f1 = null, f2 = null, projs = [], sparks = [], trails = [];

    function makeFighter(idx, charIdx, x, facing) {
      const ch = ROSTER[charIdx % ROSTER.length];
      return {
        idx, ch, x, y: GROUND, vx: 0, vy: 0, facing,
        hp: 100, drainHp: 100, maxHp: 100, superM: 0, wins: 0,
        state: 'idle', stateT: 0, atkKind: null, hitDone: false, uppercut: false,
        crouch: false, blocking: false, stunT: 0, hitFlash: 0,
        combo: 0, comboT: 0, aiCd: 0.3, anim: 0
      };
    }

    function startMatch() {
      f1 = makeFighter(0, selP1, 270, 1);
      f2 = makeFighter(1, selP2, 690, -1);
      roundNum = 1;
      startRound();
    }

    function startRound() {
      f1.x = 270; f1.y = GROUND; f1.vx = 0; f1.vy = 0; f1.facing = 1;
      f2.x = 690; f2.y = GROUND; f2.vx = 0; f2.vy = 0; f2.facing = -1;
      if (!survival || roundNum === 1) f1.hp = 100;
      else f1.hp = Math.min(100, f1.hp + 38);
      f1.drainHp = f1.hp;
      f2.hp = 100; f2.drainHp = 100;
      f1.state = 'idle'; f2.state = 'idle'; f1.stunT = 0; f2.stunT = 0;
      f1.combo = 0; f2.combo = 0;
      projs = []; sparks = []; trails = [];
      roundTimer = 99; koSlow = 1; fightChimeDone = false;
      phase = 'intro'; phaseT = 1.35;
      banner = { text: survival ? `SURVIVAL #${survivalWins + 1}` : `ROUND ${roundNum}`, sub: `${f1.ch.name}  VS  ${f2.ch.name}`, col: '#facc15' };
      stinger.play([[0, [52, 59], 0.14, 'sawtooth', 0.2], [0.18, [55, 62], 0.18, 'triangle', 0.22]]);
      g.fx('click');
    }

    function launchAttack(f, kind) {
      if (f.stunT > 0 || f.state === 'atk' || f.state === 'ko') return;
      if (kind === 'super' && f.superM < 100) return;
      f.state = 'atk'; f.atkKind = kind; f.hitDone = false; f.uppercut = false;
      if (kind === 'light') { f.stateT = 0.24; g.fx('tap'); g.note?.(64, 0.05, 'triangle', 0.14); }
      else if (kind === 'heavy') { f.stateT = 0.4; f.vx = f.facing * (f.crouch ? 160 : 95); g.fx('shoot'); g.note?.(52, 0.08, 'sawtooth', 0.16); }
      else if (kind === 'special') {
        f.stateT = 0.44;
        const holdUp = (f.idx === 0 && (g.down('KeyW') || (!is2P && g.down('ArrowUp')))) || (f.idx === 1 && is2P && g.down('ArrowUp'));
        if (f.ch.id === 'ryujin' && holdUp) {
          // Rising Dragon Shoryuken Uppercut!
          f.uppercut = true; f.vy = -560; f.vx = f.facing * 200; f.stateT = 0.48;
          g.fx('boom'); g.note?.(72, 0.16, 'sawtooth', 0.22); g.ring?.(f.x, f.y - 50, '#f97316', 68);
          g.popup(f.x, f.y - 130, 'DRAGON UPPERCUT!', '#fb923c');
        } else if (f.ch.id === 'ryujin' || f.ch.id === 'striker') {
          g.fx('shoot'); g.note?.(f.ch.id === 'striker' ? 76 : 62, 0.12, 'sawtooth', 0.2);
          g.popup(f.x, f.y - 125, f.ch.specName + '!', f.ch.accent);
          projs.push({ owner: f.idx, x: f.x + f.facing * 42, y: f.y - 66, vx: f.facing * (f.ch.id === 'striker' ? 545 : 475), r: 18, dmg: 12 * f.ch.power, col: f.ch.id === 'striker' ? '#facc15' : '#38bdf8', crescent: f.ch.id === 'striker', superP: false, ttl: 2.2 });
        } else if (f.ch.id === 'meilin') {
          f.vx = f.facing * 430; g.fx('shoot'); g.note?.(79, 0.1, 'square', 0.18);
          g.popup(f.x, f.y - 125, f.ch.specName + '!', '#38bdf8');
        } else {
          f.vx = f.facing * 270; g.fx('boom'); g.note?.(45, 0.14, 'sawtooth', 0.22);
          g.ring?.(f.x, f.y - 55, '#ef4444', 76);
          g.popup(f.x, f.y - 125, f.ch.specName + '!', '#fbbf24');
        }
      } else if (kind === 'super') {
        f.superM = 0; f.stateT = 0.62;
        superFlash = { t: 0.38, x: f.x, y: f.y - 68, col: f.ch.accent, name: f.ch.superName };
        triggerHitstop(g, hitstopObj, 0.14);
        g.fx('clear'); g.shake(10); g.flash?.('#fde047', 0.42); g.ring?.(f.x, f.y - 68, '#fde047', 150);
        stinger.play([[0, [60, 67], 0.1, 'sawtooth', 0.22], [0.07, [64, 71], 0.1, 'sawtooth', 0.22], [0.14, [72, 76, 79], 0.32, 'triangle', 0.28]]);
        g.popup(f.x, f.y - 138, f.ch.superName + '!!', '#fde047');
        if (f.idx === 0 && !m1) { m1 = true; g.medal(1); }
        if (f.ch.id === 'ryujin' || f.ch.id === 'striker') {
          projs.push({ owner: f.idx, x: f.x + f.facing * 46, y: f.y - 68, vx: f.facing * 650, r: 34, dmg: 26 * f.ch.power, col: '#fde047', crescent: f.ch.id === 'striker', superP: true, ttl: 2.2 });
        } else {
          f.vx = f.facing * 540;
        }
      }
    }

    function applyHit(atk, def, dmg, kb, isLow, isSuper) {
      if (def.state === 'ko') return;
      const blocked = def.blocking && !isSuper && (!isLow || def.crouch);
      if (blocked) {
        const chip = Math.max(1, Math.round(dmg * 0.18));
        def.hp = Math.max(1, def.hp - chip);
        def.vx = atk.facing * kb * 0.55;
        def.stunT = 0.16;
        atk.superM = Math.min(100, atk.superM + 6);
        def.superM = Math.min(100, def.superM + 9);
        sparks.push({ x: (atk.x + def.x) / 2, y: def.y - 66, col: '#38bdf8', r: 24, block: true, t: 0.22 });
        g.fx('tap'); g.note?.(86, 0.06, 'triangle', 0.18);
        return;
      }
      const counter = def.state === 'atk' && !def.hitDone;
      const finalDmg = Math.round(dmg * (counter ? 1.25 : 1));
      def.hp = Math.max(0, def.hp - finalDmg);
      def.stunT = isSuper ? 0.54 : kb > 240 ? 0.36 : 0.22;
      def.state = 'stun'; def.hitFlash = 0.16;
      def.vx = atk.facing * kb;
      if (isLow || isSuper || kb > 280) def.vy = -280;
      atk.superM = Math.min(100, atk.superM + (isSuper ? 0 : 16));
      def.superM = Math.min(100, def.superM + 11);
      atk.combo++; atk.comboT = 1.45;
      const hx = (atk.x + def.x) / 2, hy = def.y - 66;
      sparks.push({ x: hx, y: hy, col: isSuper ? '#fde047' : counter ? '#ef4444' : '#f97316', r: isSuper ? 44 : 28, block: false, t: 0.24 });
      g.ring?.(hx, hy, isSuper ? '#fde047' : '#fb923c', isSuper ? 95 : 52);
      triggerHitstop(g, hitstopObj, isSuper ? 0.11 : kb > 230 ? 0.065 : 0.038);
      g.fx(isSuper ? 'boom' : 'hit');
      g.note?.(isSuper ? 42 : kb > 230 ? 48 : 56, 0.09, 'sawtooth', 0.18);
      g.shake(isSuper ? 11 : kb > 230 ? 6.5 : 3.2);
      if (atk.idx === 0) {
        score += Math.round(finalDmg * (12 + atk.combo * 5) + (counter ? 150 : 0));
        g.score(score);
        if (atk.combo >= 3 && !m0) { m0 = true; g.medal(0); }
      }
      if (counter) g.popup(def.x, def.y - 135, 'COUNTER!', '#fb7185');
      if (atk.combo >= 2) g.popup(def.x, def.y - 110, `${atk.combo} HIT COMBO!`, '#fde047');
      if (def.hp <= 0) triggerKO(atk, def);
    }

    function triggerKO(winner, loser) {
      loser.state = 'ko'; loser.vx = winner.facing * 340; loser.vy = -350;
      winner.wins++;
      const perfect = winner.hp >= winner.maxHp;
      phase = 'ko'; phaseT = 2.2; koSlow = 0.2;
      banner = { text: perfect ? 'PERFECT K.O.!!' : 'K.O.!!', sub: `${winner.ch.name} WINS THE ROUND`, col: perfect ? '#fde047' : '#ef4444' };
      g.fx('boom'); g.shake(13); g.flash?.('#ffffff', 0.45); g.ring?.(loser.x, loser.y - 60, '#fde047', 165);
      stinger.play([[0, [48, 55, 60], 0.18, 'sawtooth', 0.26], [0.22, [60, 64, 67], 0.18, 'triangle', 0.24], [0.42, [64, 67, 72, 76], 0.42, 'triangle', 0.28]]);
      if (winner.idx === 0) {
        score += 800 + Math.round(f1.hp * 10) + (perfect ? 1000 : 0);
        g.score(score);
        if (!m0) { m0 = true; g.medal(0); }
      }
    }

    function updateFighter(f, foe, dt) {
      if (f.hitFlash > 0) f.hitFlash -= dt;
      if (f.comboT > 0) { f.comboT -= dt; if (f.comboT <= 0) f.combo = 0; }
      f.drainHp = lerp(f.drainHp, f.hp, dt * 4.5);
      const onGround = f.y >= GROUND - 1;
      if (onGround && f.state !== 'atk' && f.state !== 'ko') {
        f.facing = foe.x >= f.x ? 1 : -1;
      }

      if (f.stunT > 0) {
        f.stunT -= dt;
        if (f.stunT <= 0 && f.state === 'stun') f.state = 'idle';
      }

      if (f.state === 'atk') {
        f.stateT -= dt;
        // Afterimages for Mei-Lin kicks, Shoryuken, and Super dashes
        if ((f.atkKind === 'super' || f.uppercut || (f.atkKind === 'special' && f.ch.id === 'meilin')) && Math.floor(time * 60) % 2 === 0) {
          trails.push({ x: f.x, y: f.y, facing: f.facing, col: f.atkKind === 'super' ? '#fde047' : f.uppercut ? '#fb923c' : '#38bdf8', t: 0.22 });
        }
        // Melee hitbox window
        if (!f.hitDone && f.stateT < 0.3 && f.stateT > 0.08) {
          const reach = f.atkKind === 'super' ? 118 : f.atkKind === 'heavy' ? 94 : f.atkKind === 'special' ? 98 : 76;
          const dx = (foe.x - f.x) * f.facing;
          if (dx > -12 && dx < reach && Math.abs(foe.y - f.y) < (f.uppercut ? 115 : 78)) {
            if (f.atkKind === 'light') { applyHit(f, foe, 7 * f.ch.power, 140, false, false); f.hitDone = true; }
            else if (f.atkKind === 'heavy') { applyHit(f, foe, 14 * f.ch.power, 265, f.crouch, false); f.hitDone = true; }
            else if (f.uppercut) { applyHit(f, foe, 18 * f.ch.power, 320, false, false); f.hitDone = true; }
            else if (f.atkKind === 'special' && (f.ch.id === 'meilin' || f.ch.id === 'titan')) {
              applyHit(f, foe, 16 * f.ch.power, 310, false, false); f.hitDone = true;
            } else if (f.atkKind === 'super' && (f.ch.id === 'meilin' || f.ch.id === 'titan')) {
              applyHit(f, foe, 28 * f.ch.power, 420, false, true); f.hitDone = true;
            }
          }
        }
        if (f.stateT <= 0) { f.state = 'idle'; f.atkKind = null; f.uppercut = false; }
      }

      // Movement & Controls
      f.blocking = false;
      if (phase === 'fight' && f.state !== 'atk' && f.state !== 'stun' && f.state !== 'ko') {
        let mx = 0, wantJump = false, wantCrouch = false;
        if (f.idx === 0) {
          mx = Number(g.down('KeyD') || (!is2P && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!is2P && g.down('ArrowLeft')));
          wantJump = g.down('KeyW') || (!is2P && g.down('ArrowUp'));
          wantCrouch = g.down('KeyS') || (!is2P && g.down('ArrowDown'));
        } else if (is2P) {
          mx = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
          wantJump = g.down('ArrowUp');
          wantCrouch = g.down('ArrowDown');
        } else {
          // Tactical Fighting AI
          f.aiCd -= dt;
          const d = Math.abs(foe.x - f.x);
          const diffBoost = Math.min(0.42, (matchNum + survivalWins) * 0.1);
          if (foe.state === 'atk' && d < 120 && gameRoll() < 0.34 + diffBoost) {
            mx = -f.facing; // Block!
          } else if (d > 110) {
            mx = f.facing;
          } else if (d < 62) {
            mx = -f.facing;
          }
          if (f.aiCd <= 0) {
            f.aiCd = rand(0.35, 0.8) - diffBoost * 0.32;
            if (f.superM >= 100 && d < 280) launchAttack(f, 'super');
            else if (d < 85) launchAttack(f, gameRoll() < 0.55 ? 'light' : 'heavy');
            else if (d > 160 && d < 460 && gameRoll() < 0.45) launchAttack(f, 'special');
            else if (gameRoll() < 0.22 && onGround) wantJump = true;
          }
        }
        f.crouch = onGround && wantCrouch;
        if (mx === -f.facing && (foe.state === 'atk' || projs.some(p => p.owner !== f.idx))) {
          f.blocking = true;
        }
        if (onGround) {
          f.vx = f.crouch ? 0 : mx * f.ch.spd;
          if (wantJump && !f.crouch) { f.vy = -f.ch.jump; g.fx('jump'); }
        }
      }

      // Physics
      f.vy += 1550 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.y >= GROUND) { f.y = GROUND; f.vy = 0; if (f.state !== 'atk') f.vx *= 0.82; }
      f.x = clamp(f.x, 76, 884);
      f.anim += dt * (Math.abs(f.vx) > 20 ? 12 : 4);
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      stinger.step(dt);
      if (superFlash.t > 0) superFlash.t -= dt;
      if (hitstopObj.freeze > 0) { hitstopObj.freeze -= dt; return; }
      if (phase === 'select') return;

      const stepDt = dt * koSlow;
      if (phase === 'intro') {
        phaseT -= dt;
        if (phaseT <= 0.45) {
          banner = { text: 'FIGHT!', sub: '', col: '#4ade80' };
          if (!fightChimeDone) { fightChimeDone = true; g.chord?.([64, 68, 71, 76], 0.22, 'square', 0.24); }
        }
        if (phaseT <= 0) phase = 'fight';
      } else if (phase === 'fight') {
        roundTimer = Math.max(0, roundTimer - dt);
        if (roundTimer <= 0) {
          triggerKO(f1.hp >= f2.hp ? f1 : f2, f1.hp >= f2.hp ? f2 : f1);
        }
      } else if (phase === 'ko') {
        koSlow = lerp(koSlow, 1, dt * 1.4);
        phaseT -= dt;
        if (phaseT <= 0) {
          if (is2P) {
            if (f1.wins >= 2 || f2.wins >= 2) {
              ended = true;
              g.over(`${f1.wins >= 2 ? 'P1 ' + f1.ch.name : 'P2 ' + f2.ch.name} WINS!`, `Final ${f1.wins} - ${f2.wins}`);
            } else { roundNum++; startRound(); }
          } else if (survival) {
            if (f1.hp <= 0) {
              ended = true;
              g.over('SURVIVAL OVER', `Defeated ${survivalWins} Challengers`);
            } else {
              survivalWins++;
              if (survivalWins >= 2 && !m1) { m1 = true; g.medal(1); }
              if (survivalWins >= 5 && !m2) { m2 = true; g.medal(2); }
              selP2 = (selP2 + 1) % ROSTER.length;
              stageIdx = (stageIdx + 1) % STAGES.length;
              f2 = makeFighter(1, selP2, 690, -1);
              roundNum++; startRound();
            }
          } else {
            // Arcade Ladder (Best of 3)
            if (f2.wins >= 2) {
              ended = true;
              g.over('DEFEATED', `Stopped at Match ${matchNum + 1} (${STAGES[stageIdx].name})`);
            } else if (f1.wins >= 2) {
              matchNum++;
              if (matchNum >= 2 && !m1) { m1 = true; g.medal(1); }
              if (matchNum >= 4) {
                if (!m2) { m2 = true; g.medal(2); }
                ended = true;
                g.over('WORLD WARRIOR CHAMPION!', `Conquered all 4 fighters as ${f1.ch.name}!`);
              } else {
                selP2 = (selP1 + matchNum + 1) % ROSTER.length;
                stageIdx = matchNum % STAGES.length;
                startMatch();
              }
            } else {
              roundNum++; startRound();
            }
          }
        }
      }

      updateFighter(f1, f2, stepDt);
      updateFighter(f2, f1, stepDt);

      // Keep fighters from overlapping completely
      const sep = f2.x - f1.x;
      if (Math.abs(sep) < 46 && Math.abs(f1.y - f2.y) < 70) {
        const push = (46 - Math.abs(sep)) * 0.5 * (sep >= 0 ? 1 : -1);
        f1.x = clamp(f1.x - push, 76, 884);
        f2.x = clamp(f2.x + push, 76, 884);
      }

      // Projectiles
      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.x += p.vx * stepDt; p.ttl -= stepDt;
        if (p.ttl <= 0 || p.x < -40 || p.x > 1000) { projs.splice(i, 1); continue; }
        const foe = p.owner === 0 ? f2 : f1;
        const atk = p.owner === 0 ? f1 : f2;
        if (Math.abs(p.x - foe.x) < p.r + 22 && Math.abs(p.y - (foe.y - 54)) < p.r + 44) {
          // Titan's Lariat destroys non-super fireballs!
          if (!p.superP && foe.state === 'atk' && foe.atkKind === 'special' && foe.ch.id === 'titan') {
            sparks.push({ x: p.x, y: p.y, col: '#fbbf24', r: 28, block: true, t: 0.22 });
            g.fx('tap'); g.note?.(82, 0.08, 'triangle', 0.2); projs.splice(i, 1); continue;
          }
          applyHit(atk, foe, p.dmg, p.superP ? 380 : 210, false, p.superP);
          projs.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        sparks[i].t -= dt;
        if (sparks[i].t <= 0) sparks.splice(i, 1);
      }
      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].t -= dt;
        if (trails[i].t <= 0) trails.splice(i, 1);
      }
    }

    function drawFighter(f) {
      c.save();
      c.translate(f.x, f.y);
      // Shadow
      c.fillStyle = 'rgba(0,0,0,0.42)';
      c.beginPath(); c.ellipse(0, 4, 34, 9, 0, 0, TAU); c.fill();
      c.scale(f.facing, 1);

      const h = f.crouch ? 72 : 108;
      const bob = f.state === 'idle' ? Math.sin(f.anim) * 3 : 0;
      const flash = f.hitFlash > 0;
      const colGi = flash ? '#ffffff' : f.ch.gi;
      const colAcc = flash ? '#fde047' : f.ch.accent;

      if (f.state === 'ko') {
        c.rotate(-Math.PI * 0.45);
        c.translate(0, -18);
      }

      // Legs
      const stride = Math.abs(f.vx) > 25 ? Math.sin(f.anim) * 14 : 0;
      c.strokeStyle = colGi; c.lineWidth = 14; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-10, -h * 0.44); c.lineTo(-14 - stride, -6); c.moveTo(10, -h * 0.44); c.lineTo(14 + stride, -6); c.stroke();
      // Torso
      rr(c, -20, -h + 24 + bob, 40, h * 0.46, 8, colGi, '#0f172a', 2);
      // Belt / sash
      c.fillStyle = colAcc; c.fillRect(-20, -h * 0.46 + bob, 40, 8);
      // Head
      c.fillStyle = flash ? '#fff' : f.ch.skin;
      c.beginPath(); c.arc(0, -h + 12 + bob, 16, 0, TAU); c.fill();
      c.fillStyle = f.ch.hair;
      c.beginPath(); c.arc(0, -h + 7 + bob, 16, Math.PI, TAU); c.fill();
      // Headband
      c.fillStyle = colAcc; c.fillRect(-16, -h + 4 + bob, 32, 5);

      // Arms / Attack pose
      if (f.state === 'atk') {
        const ext = f.atkKind === 'super' ? 68 : f.atkKind === 'heavy' ? 56 : f.atkKind === 'special' ? 54 : 44;
        const fistY = f.uppercut ? -h - 24 : -h + 36 + (f.crouch ? 24 : 0);
        c.strokeStyle = f.ch.skin; c.lineWidth = 13;
        c.beginPath(); c.moveTo(6, -h + 36); c.lineTo(f.uppercut ? 22 : ext, fistY); c.stroke();
        c.fillStyle = f.uppercut ? '#fb923c' : colAcc;
        c.beginPath(); c.arc(f.uppercut ? 22 : ext, fistY, f.atkKind === 'super' || f.uppercut ? 18 : 11, 0, TAU); c.fill();
        if (f.ch.id === 'titan' && (f.atkKind === 'special' || f.atkKind === 'super')) {
          c.strokeStyle = 'rgba(251,191,36,0.75)'; c.lineWidth = 4;
          c.beginPath(); c.ellipse(0, -h * 0.5, 52, 16, 0, 0, TAU); c.stroke();
        }
      } else if (f.blocking) {
        rr(c, 10, -h + 24, 14, 38, 6, '#38bdf8', '#ffffff', 2);
      } else {
        c.strokeStyle = f.ch.skin; c.lineWidth = 11;
        c.beginPath(); c.moveTo(6, -h + 36 + bob); c.lineTo(24, -h + 42 + bob); c.stroke();
        c.fillStyle = colAcc; c.beginPath(); c.arc(26, -h + 42 + bob, 7, 0, TAU); c.fill();
      }
      c.restore();
    }

    function drawSelectScreen() {
      const bg = c.createLinearGradient(0, 0, 960, 540);
      bg.addColorStop(0, '#0f172a'); bg.addColorStop(0.5, '#3b0764'); bg.addColorStop(1, '#7c2d12');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
      txt(c, 'STREET FURY', 480, 52, 42, '#facc15', 'center', 900);
      txt(c, is2P ? 'CHOOSE FIGHTERS (P1: A/D · P2: ←/→) — SPACE TO FIGHT' : 'SELECT YOUR FIGHTER — CLICK OR PRESS SPACE TO FIGHT', 480, 92, 16, '#e2e8f0', 'center', 700);

      for (let i = 0; i < ROSTER.length; i++) {
        const ch = ROSTER[i];
        const x = 68 + i * 214, y = 132, w = 186, h = 278;
        const p1On = selP1 === i, p2On = is2P && selP2 === i;
        rr(c, x, y, w, h, 16, 'rgba(15,23,42,0.88)', p1On ? '#38bdf8' : p2On ? '#fb7185' : 'rgba(255,255,255,0.2)', p1On || p2On ? 4 : 1.5);
        // Portrait graphic
        c.save();
        c.translate(x + w / 2, y + 124);
        c.fillStyle = ch.gi; rr(c, -34, -18, 68, 66, 12, ch.gi, '#0f172a', 2);
        c.fillStyle = ch.skin; c.beginPath(); c.arc(0, -34, 24, 0, TAU); c.fill();
        c.fillStyle = ch.hair; c.beginPath(); c.arc(0, -40, 24, Math.PI, TAU); c.fill();
        c.fillStyle = ch.accent; c.fillRect(-24, -44, 48, 7);
        c.restore();
        txt(c, ch.name, x + w / 2, y + 196, 22, '#ffffff', 'center', 900);
        txt(c, ch.style, x + w / 2, y + 220, 13, ch.accent, 'center', 800);
        txt(c, ch.specName, x + w / 2, y + 244, 12, '#94a3b8', 'center', 700);
        if (p1On) hudKit(c).pill(x + 14, y + 10, 56, 24, 'P1', '#38bdf8');
        if (p2On) hudKit(c).pill(x + w - 70, y + 10, 56, 24, 'P2', '#fb7185');
      }
      hudKit(c).button(350, 444, 260, 56, 'START FIGHT!', true, '#f59e0b');
    }

    function draw() {
      if (phase === 'select') { drawSelectScreen(); return; }
      const st = STAGES[stageIdx % STAGES.length];
      // Stage sky
      const sg = c.createLinearGradient(0, 0, 0, 420);
      st.sky.forEach((col, i) => sg.addColorStop(i / (st.sky.length - 1), col));
      c.fillStyle = sg; c.fillRect(0, 0, 960, 420);

      // Sun / Moon & Architectural silhouette
      c.fillStyle = 'rgba(254,240,138,0.28)';
      c.beginPath(); c.arc(480, 230, 95, 0, TAU); c.fill();
      c.fillStyle = '#0f172a88';
      // Pagoda / skyline roofs
      c.beginPath();
      c.moveTo(120, 420); c.lineTo(150, 270); c.lineTo(100, 270); c.lineTo(240, 200); c.lineTo(380, 270); c.lineTo(330, 270); c.lineTo(360, 420);
      c.fill();
      c.beginPath();
      c.moveTo(620, 420); c.lineTo(660, 250); c.lineTo(790, 250); c.lineTo(830, 420);
      c.fill();

      // Dramatic Super Flash Freeze / K.O. Sunburst Backdrop!
      if (superFlash.t > 0 || phase === 'ko') {
        const cx = superFlash.t > 0 ? superFlash.x : 480;
        const cy = superFlash.t > 0 ? superFlash.y : 250;
        const alpha = superFlash.t > 0 ? clamp(superFlash.t * 2.4, 0, 0.72) : 0.35;
        c.save();
        c.fillStyle = `rgba(9,6,24,${alpha.toFixed(2)})`;
        c.fillRect(0, 0, 960, 420);
        c.strokeStyle = superFlash.t > 0 ? 'rgba(253,224,71,0.55)' : 'rgba(239,68,68,0.38)';
        c.lineWidth = 4;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + time * 2.5;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); c.lineTo(cx + Math.cos(a) * 580, cy + Math.sin(a) * 580); c.stroke();
        }
        c.restore();
      }

      // Stage Floor with perspective lines
      c.fillStyle = st.floor; c.fillRect(0, 420, 960, 120);
      c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, 420); c.lineTo(960, 420); c.stroke();
      for (let i = -4; i <= 4; i++) {
        c.beginPath(); c.moveTo(480 + i * 95, 420); c.lineTo(480 + i * 165, 540); c.stroke();
      }

      // Special dash afterimage trails
      for (const tr of trails) {
        c.save();
        c.globalAlpha = clamp(tr.t * 2.2, 0, 0.55);
        c.fillStyle = tr.col;
        rr(c, tr.x - 18, tr.y - 98, 36, 86, 10, tr.col);
        c.restore();
      }

      drawFighter(f1);
      drawFighter(f2);

      // Projectiles (Hadouken & Spinning Sonic Crescent!)
      for (const p of projs) {
        c.save();
        c.translate(p.x, p.y);
        if (p.crescent) {
          c.rotate(time * 22);
          c.strokeStyle = p.col; c.lineWidth = p.superP ? 10 : 6;
          c.beginPath(); c.arc(0, 0, p.r, -1.1, 1.1); c.stroke();
        }
        const grd = c.createRadialGradient(0, 0, 2, 0, 0, p.r * 1.45);
        grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.5, p.col); grd.addColorStop(1, 'rgba(56,189,248,0)');
        c.fillStyle = grd; c.beginPath(); c.arc(0, 0, p.r * 1.45, 0, TAU); c.fill();
        c.restore();
      }
      // Hit & Hexagonal Block Sparks
      for (const sp of sparks) {
        c.save();
        c.strokeStyle = sp.col; c.lineWidth = sp.block ? 3.5 : 3;
        const rad = sp.r * (1.35 - sp.t * 3);
        if (sp.block) {
          c.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * TAU;
            if (k === 0) c.moveTo(sp.x + Math.cos(a) * rad, sp.y + Math.sin(a) * rad);
            else c.lineTo(sp.x + Math.cos(a) * rad, sp.y + Math.sin(a) * rad);
          }
          c.closePath(); c.stroke();
        } else {
          c.beginPath(); c.arc(sp.x, sp.y, rad, 0, TAU); c.stroke();
        }
        c.restore();
      }

      // Classic Street Fighter II Top Health Bars with Trailing Red Drain!
      rr(c, 22, 16, 392, 34, 8, '#090d16dd', '#facc15', 2);
      const dw1 = 384 * clamp(f1.drainHp / f1.maxHp, 0, 1);
      const w1 = 384 * clamp(f1.hp / f1.maxHp, 0, 1);
      if (dw1 > w1) rr(c, 26 + (384 - dw1), 20, dw1, 26, 5, '#dc2626');
      rr(c, 26 + (384 - w1), 20, w1, 26, 5, f1.hp > 30 ? '#facc15' : '#ef4444');
      txt(c, f1.ch.name, 34, 64, 15, '#ffffff', 'left', 900);

      rr(c, 546, 16, 392, 34, 8, '#090d16dd', '#facc15', 2);
      const dw2 = 384 * clamp(f2.drainHp / f2.maxHp, 0, 1);
      const w2 = 384 * clamp(f2.hp / f2.maxHp, 0, 1);
      if (dw2 > w2) rr(c, 550, 20, dw2, 26, 5, '#dc2626');
      rr(c, 550, 20, w2, 26, 5, f2.hp > 30 ? '#facc15' : '#ef4444');
      txt(c, f2.ch.name, 926, 64, 15, '#ffffff', 'right', 900);

      // Center Timer
      rr(c, 434, 12, 92, 48, 12, '#090d16ee', '#f59e0b', 2.5);
      txt(c, String(Math.ceil(roundTimer)).padStart(2, '0'), 480, 38, 28, '#fde047', 'center', 900);

      // Round win pips
      for (let i = 0; i < 2; i++) {
        c.fillStyle = i < f1.wins ? '#facc15' : '#334155';
        c.beginPath(); c.arc(392 - i * 20, 64, 6, 0, TAU); c.fill();
        c.fillStyle = i < f2.wins ? '#facc15' : '#334155';
        c.beginPath(); c.arc(568 + i * 20, 64, 6, 0, TAU); c.fill();
      }

      // Bottom Super Meters
      hudKit(c).bar(24, 504, 240, 18, f1.superM / 100, f1.superM >= 100 ? '#fde047' : '#38bdf8');
      txt(c, f1.superM >= 100 ? 'SUPER READY (Q/V)!' : 'SUPER', 144, 492, 12, f1.superM >= 100 ? '#fde047' : '#94a3b8', 'center', 800);
      hudKit(c).bar(696, 504, 240, 18, f2.superM / 100, f2.superM >= 100 ? '#fde047' : '#fb7185');
      txt(c, f2.superM >= 100 ? 'SUPER READY!' : 'SUPER', 816, 492, 12, f2.superM >= 100 ? '#fde047' : '#94a3b8', 'center', 800);

      if (phase === 'intro' || phase === 'ko') {
        hudKit(c).banner(banner.text, banner.sub, 1, banner.col);
      }
    }

    return {
      update,
      draw,
      key(code) {
        if (phase === 'select') {
          if (code === 'KeyA' || (!is2P && code === 'ArrowLeft')) { selP1 = (selP1 + 3) % 4; g.fx('click'); }
          else if (code === 'KeyD' || (!is2P && code === 'ArrowRight')) { selP1 = (selP1 + 1) % 4; g.fx('click'); }
          else if (is2P && code === 'ArrowLeft') { selP2 = (selP2 + 3) % 4; g.fx('click'); }
          else if (is2P && code === 'ArrowRight') { selP2 = (selP2 + 1) % 4; g.fx('click'); }
          else if (code === 'Space' || code === 'Enter') {
            if (!is2P) selP2 = (selP1 + 1) % 4;
            startMatch();
          }
          return;
        }
        if (phase !== 'fight') return;
        // P1 attacks
        if (code === 'Space' || code === 'KeyF' || (!is2P && code === 'KeyZ')) launchAttack(f1, 'light');
        else if (code === 'KeyG' || (!is2P && code === 'KeyX')) launchAttack(f1, 'heavy');
        else if (code === 'KeyE' || (!is2P && code === 'KeyC')) launchAttack(f1, 'special');
        else if (code === 'KeyQ' || (!is2P && code === 'KeyV')) launchAttack(f1, 'super');
        // P2 attacks (in 2P mode)
        if (is2P) {
          if (code === 'Enter' || code === 'KeyJ' || code === 'Numpad1') launchAttack(f2, 'light');
          else if (code === 'ShiftRight' || code === 'KeyK' || code === 'Numpad2') launchAttack(f2, 'heavy');
          else if (code === 'KeyL' || code === 'Semicolon' || code === 'Numpad3') launchAttack(f2, 'special');
          else if (code === 'KeyU' || code === 'Quote' || code === 'Numpad0') launchAttack(f2, 'super');
        }
      },
      pointer(type, x, y) {
        if (type !== 'down') return;
        if (phase === 'select') {
          for (let i = 0; i < 4; i++) {
            const cx = 68 + i * 214;
            if (x >= cx && x <= cx + 186 && y >= 132 && y <= 410) {
              selP1 = i;
              if (!is2P) { selP2 = (selP1 + 1) % 4; startMatch(); }
              else g.fx('click');
              return;
            }
          }
          if (!is2P) selP2 = (selP1 + 1) % 4;
          startMatch();
          return;
        }
        if (phase === 'fight') {
          if (y < 180) { if (f1.y >= GROUND - 1) f1.vy = -f1.ch.jump; }
          else if (x < 300) launchAttack(f1, 'light');
          else if (x < 600) launchAttack(f1, 'heavy');
          else launchAttack(f1, f1.superM >= 100 ? 'super' : 'special');
        }
      }
    };
  }

  registerGame({
    id: 'street',
    title: 'Street Fury',
    cat: 'Action',
    counterpart: 'Street Fighter II',
    soundBank: 0,
    modes: ['Arcade Ladder', 'Survival'],
    modeDetails: [
      'Pick from 4 iconic martial artists and win Best-of-3 rounds across 4 world stages!',
      'Survival Gauntlet: face endless fighters with partial health recovery between wins.'
    ],
    couch: [
      'Local 2-Player Versus! Choose your fighters and clash in a Best-of-3 martial arts duel.',
      'P1 WASD + F/G/E/Q|Move · Light · Heavy · Spec · Super,P2 Arrows + Enter/Shift/L/U|Move · Light · Heavy · Spec · Super'
    ],
    splitControls: [
      ['KeyF', 'KeyG', 'KeyE', 'KeyQ'],
      ['Enter', 'ShiftRight', 'KeyL', 'KeyU']
    ],
    description: '2D 1v1 fighting game! Pick from 4 fighters, hold back to block, unleash fireballs, combos & Super Arts on sunset stages.',
    guide: 'A D / ← →|Walk · Hold back to block,W / ↑|Jump,S / ↓|Crouch,Space / F|Light,X / G|Heavy,C / E|Special,V / Q|Super',
    mastery: [
      'Hold away from your foe to block attacks. Fill your Super bar to unleash a massive Super Art (Q/V)!',
      'Win your first round or land a 3-hit combo',
      'Unleash a Super Art and win 2 Arcade matches',
      'Conquer the full 4-fighter Arcade Ladder'
    ],
    playTips: 'Crouch + Heavy executes a low sweep that knocks down standing opponents! Titan’s Cyclone Lariat (E/C) spins right through enemy fireballs.',
    aliases: 'street fighter fighting game martial arts karate hadouken 1v1 versus arcade fighter 2p',
    controller: ['Space', 'KeyX', 'KeyC', 'KeyV'],
    create: createStreet,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, float, rr, txt } = h;
      sky('#1e1b4b', '#9d174d', '#f97316', '#fde047');
      glow(300, 180, 145, '#fde047aa');
      // Pagoda roof silhouette
      path([60, 260, 175, 165, 290, 260], '#1e1b4b88');
      path([310, 260, 425, 175, 540, 260], '#1e1b4b88');
      rect(0, 250, 600, 70, '#451a03');
      // Left Fighter (Ryujin throwing Hadouken)
      rr(c, 118, 152, 46, 86, 10, '#f8fafc', '#0f172a', 2);
      dot(141, 134, 18, '#f5cfa0');
      rect(123, 124, 36, 7, '#ef4444');
      path([123, 127, 94, 118 + float * 4, 100, 135], '#ef4444');
      // Giant Hadouken Fireball
      glow(285, 182, 74, '#38bdf8ee');
      dot(285, 182, 30, '#38bdf8'); dot(292, 182, 17, '#ffffff');
      // Right Fighter (Mei-Lin kicking)
      rr(c, 422, 148, 44, 86, 10, '#2563eb', '#0f172a', 2);
      dot(444, 130, 17, '#fae0be');
      rect(428, 120, 32, 6, '#facc15');
      sparkle(360, 180, 22, '#fde047');
      // Top VS Health bars
      rr(c, 22, 18, 220, 20, 6, '#090d16cc', '#facc15', 2);
      rr(c, 48, 21, 190, 14, 4, '#22c55e');
      rr(c, 358, 18, 220, 20, 6, '#090d16cc', '#facc15', 2);
      rr(c, 362, 21, 165, 14, 4, '#22c55e');
      txt(c, 'KO', 300, 29, 22, '#facc15', 'center', 900);
    }
  });
})();

// ============================================================================
// 4. VOLT RUNNER (Mega Man) — 4 Robot Masters, Charge Buster & Weapon Copying
// ============================================================================
(() => {
  const BOSSES = [
    { id: 'pyro', name: 'PYRO MAN', col: '#ef4444', trim: '#fbbf24', bg: ['#1f0a0a', '#451a1a', '#7c2d12'], wpnName: 'PYRO FLAME', wpnCol: '#f97316', weakTo: 2, hazard: 'lava' },
    { id: 'cryo', name: 'CRYO MAN', col: '#38bdf8', trim: '#e0f2fe', bg: ['#081b2e', '#0c4a6e', '#164e63'], wpnName: 'CRYO FREEZE', wpnCol: '#67e8f9', weakTo: 4, hazard: 'ice' },
    { id: 'volt', name: 'VOLT MAN', col: '#facc15', trim: '#fef08a', bg: ['#1a1608', '#3f340c', '#1e293b'], wpnName: 'VOLT BOLT', wpnCol: '#fde047', weakTo: 1, hazard: 'shock' },
    { id: 'gale', name: 'GALE MAN', col: '#22c55e', trim: '#bbf7d0', bg: ['#071e1a', '#0f4c3a', '#1e3a5f'], wpnName: 'GALE BLADE', wpnCol: '#4ade80', weakTo: 3, hazard: 'wind' }
  ];

  function createMegaman(g) {
    const c = g.ctx;
    const bossRush = g.mode === 1;

    let phase = bossRush ? 'stage' : 'select'; // 'select' | 'stage' | 'victory'
    let cursor = 0;
    let cleared = [false, false, false, false];
    let unlocked = bossRush ? [true, true, true, true, true] : [true, false, false, false, false]; // 0=Buster, 1=Pyro, 2=Cryo, 3=Volt, 4=Gale
    let wpnEnergy = [28, 28, 28, 28, 28];
    let curWpn = 0;
    let rushIdx = 0;
    let curBossIdx = 0;
    let eTanks = bossRush ? 2 : 1;
    let score = 0, ended = false, time = 0, victoryT = 0, teleportT = 0, hurtT = 0, bossFill = 0;
    let m0 = false, m1 = false, m2 = false;
    const stinger = createStinger(g);

    let camX = 0, inBossRoom = false;
    let platforms = [], enemies = [], bullets = [], eBullets = [], drops = [], rings = [];
    let boss = null;
    let banner = { text: '', sub: '', t: 0 };

    const pl = {
      x: 110, y: 340, vx: 0, vy: 0, w: 26, h: 42, facing: 1,
      hp: 28, maxHp: 28, onGround: false, slideT: 0, invul: 0,
      charge: 0, chargeTick: 0, wasFire: false, anim: 0, fireCd: 0
    };

    const STAGE_W = 2400;

    function addScore(n) { score += n; g.score(score); }

    function loadStage(idx) {
      curBossIdx = idx;
      const bdef = BOSSES[idx];
      phase = 'stage';
      inBossRoom = bossRush;
      teleportT = 0.55;
      bossFill = bossRush ? 0 : 28;
      camX = bossRush ? STAGE_W - 960 : 0;
      platforms = []; enemies = []; bullets = []; eBullets = []; drops = []; rings = [];
      pl.x = bossRush ? STAGE_W - 820 : 100;
      pl.y = 360; pl.vx = 0; pl.vy = 0; pl.invul = 1.0; pl.charge = 0; pl.slideT = 0;
      if (!bossRush) pl.hp = pl.maxHp;

      // Ground & industrial platforms
      platforms.push({ x: -80, y: 468, w: 720, h: 90 });
      platforms.push({ x: 720, y: 468, w: 480, h: 90 });
      platforms.push({ x: 1280, y: 468, w: 1250, h: 90 });
      const ledges = [
        [240, 366, 170], [490, 290, 150], [670, 385, 110],
        [860, 340, 180], [1120, 275, 160], [1360, 365, 160],
        [1560, 290, 140], [1810, 355, 120], [2140, 355, 120]
      ];
      for (const [x, y, w] of ledges) platforms.push({ x, y, w, h: 18 });

      // Stage enemies (Mettaurs + Shield Joes + Floating Turrets)
      if (!bossRush) {
        const spots = [
          ['met', 360, 444], ['joe', 580, 444], ['drone', 780, 250],
          ['met', 940, 316], ['joe', 1100, 444], ['drone', 1320, 230],
          ['met', 1430, 341], ['joe', 1580, 444]
        ];
        for (const [type, x, y] of spots) {
          enemies.push({ type, x, y, hp: type === 'joe' ? 6 : 3, shield: type === 'met' || type === 'joe', cd: rand(0.6, 1.8), hitT: 0, phase: rand(0, TAU) });
        }
        // Collectible E-Tank mid-stage!
        drops.push({ x: 1185, y: 245, kind: 'etank', vy: 0 });
      }

      // Robot Master Boss at far chamber
      boss = {
        idx, def: bdef, x: STAGE_W - 140, y: 420, vx: 0, vy: 0,
        hp: 28, maxHp: 28, facing: -1, cd: 1.0, state: 'idle', stateT: 0,
        hitT: 0, alive: true, freezeT: 0
      };
      // Classic Mega Man teleport beam-in stinger!
      stinger.play([[0, 62, 0.08, 'square', 0.18], [0.08, 69, 0.08, 'square', 0.18], [0.16, 74, 0.12, 'square', 0.2], [0.3, [78, 81], 0.22, 'triangle', 0.22]]);
      banner = { text: bossRush ? `BOSS RUSH · ${bdef.name}` : bdef.name + ' STAGE', sub: 'HOLD SPACE FOR CHARGE BEAM · DOWN+JUMP TO SLIDE', t: 2.0 };
    }

    if (bossRush) loadStage(0);

    function fireWeapon(chargeLvl) {
      if (pl.fireCd > 0) return;
      const sx = pl.x + pl.facing * 20, sy = pl.y - 4;
      if (curWpn === 0) {
        // Mega Buster (lemon, mid, or full cyan Plasma Charge Beam!)
        pl.fireCd = 0.14;
        if (chargeLvl >= 2) {
          bullets.push({ x: sx, y: sy, vx: pl.facing * 740, vy: 0, r: 17, dmg: 6, wpn: 0, pierce: true, charged: true, col: '#38bdf8', ttl: 1.4 });
          g.fx('boom'); g.shake(4.5); g.ring?.(sx - camX, sy, '#38bdf8', 58); g.note?.(74, 0.14, 'sawtooth', 0.2);
        } else if (chargeLvl === 1) {
          bullets.push({ x: sx, y: sy, vx: pl.facing * 640, vy: 0, r: 10, dmg: 3, wpn: 0, pierce: false, charged: false, col: '#4ade80', ttl: 1.3 });
          g.fx('shoot'); g.note?.(69, 0.08, 'square', 0.16);
        } else {
          bullets.push({ x: sx, y: sy, vx: pl.facing * 590, vy: 0, r: 6, dmg: 1.5, wpn: 0, pierce: false, charged: false, col: '#fde047', ttl: 1.2 });
          g.fx('shoot');
        }
      } else {
        if (wpnEnergy[curWpn] <= 0) { curWpn = 0; g.fx('tap'); return; }
        wpnEnergy[curWpn] = Math.max(0, wpnEnergy[curWpn] - 2);
        pl.fireCd = 0.28;
        g.fx('shoot');
        if (curWpn === 1) { // Pyro Flame arc
          g.note?.(55, 0.1, 'sawtooth', 0.16);
          for (const vy of [-180, -60, 60]) {
            bullets.push({ x: sx, y: sy, vx: pl.facing * 430, vy, grav: 580, r: 10, dmg: 3.5, wpn: 1, pierce: false, col: '#f97316', ttl: 1.4 });
          }
        } else if (curWpn === 2) { // Cryo Freeze shard (slows/stuns!)
          g.note?.(86, 0.1, 'triangle', 0.18);
          bullets.push({ x: sx, y: sy, vx: pl.facing * 610, vy: 0, r: 12, dmg: 3.5, wpn: 2, pierce: true, col: '#67e8f9', ttl: 1.3 });
        } else if (curWpn === 3) { // Volt Bolt triple electric wave
          g.note?.(80, 0.09, 'square', 0.16);
          for (const dy of [-18, 0, 18]) {
            bullets.push({ x: sx, y: sy + dy, vx: pl.facing * 670, vy: 0, r: 9, dmg: 3.2, wpn: 3, pierce: false, col: '#fde047', ttl: 1.2 });
          }
        } else if (curWpn === 4) { // Gale Blade boomerang tornado
          g.note?.(76, 0.12, 'triangle', 0.18);
          bullets.push({ x: sx, y: sy, vx: pl.facing * 520, vy: -90, wave: true, r: 14, dmg: 4.0, wpn: 4, pierce: true, col: '#4ade80', ttl: 1.5 });
        }
      }
    }

    function hurtPlayer(dmg) {
      if (pl.invul > 0 || ended) return;
      pl.hp = Math.max(0, pl.hp - dmg);
      pl.invul = 1.25; hurtT = 0.35;
      pl.vx = -pl.facing * 180; pl.vy = -210;
      g.fx('hit'); g.shake(6); g.hitstop?.(0.04);
      g.note?.(44, 0.12, 'sawtooth', 0.2);
      if (pl.hp <= 0) {
        if (eTanks > 0) {
          eTanks--; pl.hp = pl.maxHp;
          g.fx('clear'); g.flash?.('#4ade80', 0.3);
          stinger.play([[0, 64, 0.08, 'triangle', 0.2], [0.08, 71, 0.08, 'triangle', 0.2], [0.16, 76, 0.18, 'triangle', 0.24]]);
          g.popup(pl.x - camX, pl.y - 30, 'AUTO E-TANK FULL HEAL!', '#4ade80');
        } else {
          ended = true;
          g.over('SYSTEM SHUTDOWN', `Defeated ${cleared.filter(Boolean).length}/4 Robot Masters`);
        }
      }
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      stinger.step(dt);
      if (hurtT > 0) hurtT -= dt;
      if (banner.t > 0) banner.t -= dt;

      if (phase === 'select') return;
      if (teleportT > 0) {
        teleportT -= dt;
        if (teleportT <= 0) g.ring?.(pl.x - camX, pl.y, '#38bdf8', 58);
        return;
      }
      if (phase === 'victory') {
        victoryT -= dt;
        for (const rg of rings) rg.r += dt * 190;
        if (victoryT <= 0) {
          if (bossRush) {
            rushIdx++;
            if (rushIdx >= 4) {
              if (!m2) { m2 = true; g.medal(2); }
              ended = true;
              g.over('BOSS RUSH CLEARED!', `All 4 Robot Masters Vanquished!`);
            } else {
              pl.hp = Math.min(pl.maxHp, pl.hp + 12);
              loadStage(rushIdx);
            }
          } else if (cleared.every(Boolean)) {
            if (!m2) { m2 = true; g.medal(2); }
            ended = true;
            g.over('DR. VOLT DEFEATED!', 'All 4 Robot Masters Conquered & Weapons Copied!');
          } else {
            phase = 'select';
            cursor = cleared.findIndex(v => !v);
            if (cursor < 0) cursor = 0;
          }
        }
        return;
      }

      if (pl.invul > 0) pl.invul -= dt;
      if (pl.fireCd > 0) pl.fireCd -= dt;

      // Player controls
      const left = g.down('ArrowLeft') || g.down('KeyA');
      const right = g.down('ArrowRight') || g.down('KeyD');
      const fireHeld = g.down('Space') || g.down('KeyX') || g.down('KeyZ');
      const bdef = BOSSES[curBossIdx];

      const mx = Number(right) - Number(left);
      if (pl.slideT > 0) {
        pl.slideT -= dt;
        pl.vx = pl.facing * 430;
      } else {
        if (mx !== 0) pl.facing = mx;
        const targetVx = mx * 245 + (bdef.hazard === 'wind' && !inBossRoom ? -42 : 0);
        const friction = bdef.hazard === 'ice' ? 0.08 : 0.45;
        pl.vx = lerp(pl.vx, targetVx, friction);
      }

      // Charge buster logic + authentic rising charge audio hum
      if (fireHeld) {
        if (!pl.wasFire) fireWeapon(0);
        if (curWpn === 0) {
          pl.charge = Math.min(1.5, pl.charge + dt);
          pl.chargeTick -= dt;
          if (pl.charge > 0.32 && pl.chargeTick <= 0) {
            pl.chargeTick = pl.charge >= 1.05 ? 0.14 : 0.2;
            g.note?.(pl.charge >= 1.05 ? 81 : 72, 0.06, 'sine', 0.1);
          }
        }
      } else if (pl.wasFire) {
        if (curWpn === 0 && pl.charge >= 0.45) {
          fireWeapon(pl.charge >= 1.05 ? 2 : 1);
        }
        pl.charge = 0;
      }
      pl.wasFire = fireHeld;

      pl.vy += 1360 * dt;
      const prevBot = pl.y + pl.h / 2;
      pl.x += pl.vx * dt;
      pl.y += pl.vy * dt;
      const minX = inBossRoom ? STAGE_W - 940 : 20;
      pl.x = clamp(pl.x, minX, STAGE_W - 24);
      if (Math.abs(pl.vx) > 20 && pl.onGround) pl.anim += dt * 13;

      pl.onGround = false;
      for (const pf of platforms) {
        if (pl.x + 11 > pf.x && pl.x - 11 < pf.x + pf.w && pl.vy >= 0 && prevBot <= pf.y + 12 && pl.y + pl.h / 2 >= pf.y) {
          pl.y = pf.y - pl.h / 2; pl.vy = 0; pl.onGround = true;
        }
      }
      if (pl.y > 565) { pl.y = 260; pl.vy = 0; hurtPlayer(6); }

      // Camera & Boss Shutter Entry + Classic Pip-by-Pip Boss HP Bar Fill-Up!
      if (!inBossRoom) {
        camX = clamp(pl.x - 360, 0, STAGE_W - 960);
        if (pl.x >= STAGE_W - 880) {
          inBossRoom = true; bossFill = 0;
          banner = { text: 'WARNING · ' + bdef.name, sub: `WEAKNESS: ${BOSSES[bdef.weakTo - 1].wpnName}`, t: 1.9 };
          g.fx('boom'); g.shake(5); g.flash?.(bdef.col, 0.25);
          stinger.play([[0, [57, 64], 0.14, 'square', 0.2], [0.18, [57, 64], 0.14, 'square', 0.2], [0.36, [60, 67], 0.26, 'sawtooth', 0.24]]);
        }
      } else {
        camX = lerp(camX, STAGE_W - 960, 0.14);
        if (bossFill < 28) {
          const prev = Math.floor(bossFill / 2);
          bossFill = Math.min(28, bossFill + dt * 36);
          if (Math.floor(bossFill / 2) > prev) g.note?.(64 + Math.floor(bossFill * 0.6), 0.04, 'square', 0.12);
        }
      }

      // Enemies
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        if (e.hitT > 0) e.hitT -= dt;
        e.phase += dt * 3;
        if (Math.abs(e.x - pl.x) > 560) continue;
        e.cd -= dt;
        if (e.type === 'drone') {
          e.y += Math.sin(e.phase) * 55 * dt;
          if (e.cd <= 0) {
            e.cd = 1.8;
            const a = Math.atan2(pl.y - e.y, pl.x - e.x);
            eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 6, dmg: 3, col: '#fb7185' });
          }
        } else {
          e.shield = e.cd > 0.75;
          if (e.cd <= 0) {
            e.cd = 2.1;
            const dir = pl.x < e.x ? -1 : 1;
            for (const vy of e.type === 'met' ? [-90, 0, 90] : [0]) {
              eBullets.push({ x: e.x + dir * 16, y: e.y - 4, vx: dir * 280, vy, r: 5.5, dmg: 3, col: '#facc15' });
            }
          }
        }
        if (dist2(pl.x, pl.y, e.x, e.y) < 26) hurtPlayer(3);
      }

      // Robot Master Boss AI — 4 Distinct Signature Patterns!
      if (inBossRoom && boss && boss.alive && bossFill >= 28) {
        if (boss.hitT > 0) boss.hitT -= dt;
        if (boss.freezeT > 0) boss.freezeT -= dt;
        const bStep = boss.freezeT > 0 ? dt * 0.35 : dt;
        boss.facing = pl.x < boss.x ? -1 : 1;
        boss.cd -= bStep;
        if (boss.cd <= 0) {
          boss.cd = rand(0.95, 1.5);
          const a = Math.atan2(pl.y - boss.y, pl.x - boss.x);
          if (gameRoll() < 0.44) {
            // Signature mobility move (Cryo slides, others leap!)
            if (boss.idx === 1) { boss.vx = boss.facing * 420; boss.vy = -120; }
            else { boss.vy = -590; boss.vx = boss.facing * rand(180, 320); }
          } else {
            if (boss.idx === 0) { // Pyro Man: lobbed gravity fireballs!
              for (const vy of [-360, -240, -120]) eBullets.push({ x: boss.x + boss.facing * 22, y: boss.y - 12, vx: boss.facing * 260, vy, grav: 620, r: 9, dmg: 4, col: '#f97316' });
            } else if (boss.idx === 1) { // Cryo Man: crisp icicle triple spread
              for (const off of [-0.18, 0, 0.18]) eBullets.push({ x: boss.x + boss.facing * 22, y: boss.y - 6, vx: Math.cos(a + off) * 340, vy: Math.sin(a + off) * 340, r: 8, dmg: 4, col: '#67e8f9' });
            } else if (boss.idx === 2) { // Volt Man: electric floor wave + mid bolt
              eBullets.push({ x: boss.x + boss.facing * 22, y: 452, vx: boss.facing * 320, vy: 0, r: 10, dmg: 4, col: '#fde047' });
              eBullets.push({ x: boss.x + boss.facing * 22, y: boss.y - 12, vx: Math.cos(a) * 350, vy: Math.sin(a) * 350, r: 8, dmg: 4, col: '#fde047' });
            } else { // Gale Man: swirling wind blades
              for (const off of [-0.24, 0, 0.24]) eBullets.push({ x: boss.x + boss.facing * 22, y: boss.y - 6, vx: Math.cos(a + off) * 310, vy: Math.sin(a + off) * 310, wave: true, r: 9, dmg: 4, col: '#4ade80' });
            }
            g.fx('shoot');
          }
        }
        boss.vy += 1350 * bStep;
        boss.x = clamp(boss.x + boss.vx * bStep, STAGE_W - 910, STAGE_W - 44);
        boss.y += boss.vy * bStep;
        if (boss.y >= 442) { boss.y = 442; boss.vy = 0; boss.vx *= 0.78; }
        if (dist2(pl.x, pl.y, boss.x, boss.y) < 32) hurtPlayer(4);
      }

      // Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        if (b.grav) b.vy += b.grav * dt;
        if (b.wave) b.vy = Math.sin(time * 18) * 180;
        b.x += b.vx * dt; b.y += b.vy * dt; b.ttl -= dt;
        if (b.ttl <= 0 || b.x < camX - 40 || b.x > camX + 1000) { bullets.splice(i, 1); continue; }
        let hit = false;
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          if (dist2(b.x, b.y, e.x, e.y) < b.r + 18) {
            if (e.shield && !b.pierce) { g.fx('tap'); g.note?.(90, 0.04, 'triangle', 0.15); hit = true; break; }
            e.hp -= b.dmg; e.hitT = 0.08; hit = !b.pierce;
            if (e.hp <= 0) {
              addScore(b.charged ? 350 : 200);
              if (b.charged) { g.hitstop?.(0.045); g.ring?.(e.x - camX, e.y, '#38bdf8', 72); }
              g.fx('boom'); g.burst(e.x - camX, e.y, '#38bdf8', 16);
              if (b.charged && !m0) { m0 = true; g.medal(0); }
              if (gameRoll() < 0.55) drops.push({ x: e.x, y: e.y, kind: gameRoll() < 0.6 ? 'hp' : 'wpn', vy: -180 });
            } else g.fx('hit');
            if (hit) break;
          }
        }
        if (!hit && inBossRoom && boss && boss.alive && bossFill >= 28 && dist2(b.x, b.y, boss.x, boss.y) < b.r + 25) {
          const isWeak = b.wpn === boss.def.weakTo;
          const dmg = isWeak ? b.dmg * 2.4 : b.dmg;
          boss.hp = Math.max(0, boss.hp - dmg);
          boss.hitT = 0.14;
          if (isWeak || b.wpn === 2) boss.freezeT = 0.65;
          hit = true;
          g.fx(isWeak ? 'boom' : 'hit');
          if (isWeak || b.charged) {
            g.hitstop?.(isWeak ? 0.055 : 0.04);
            g.ring?.(boss.x - camX, boss.y, isWeak ? '#fde047' : '#38bdf8', isWeak ? 84 : 62);
          }
          if (isWeak) g.popup(boss.x - camX, boss.y - 36, 'WEAKNESS!!', '#fde047');
          if (boss.hp <= 0) {
            boss.alive = false; eBullets = [];
            cleared[boss.idx] = true;
            unlocked[boss.idx + 1] = true;
            wpnEnergy[boss.idx + 1] = 28;
            addScore(2500);
            const clearedCnt = cleared.filter(Boolean).length;
            if (clearedCnt >= 2 && !m1) { m1 = true; g.medal(1); }
            rings = Array.from({ length: 8 }, (_, k) => ({ x: boss.x - camX, y: boss.y, r: 8 + k * 6, ang: k * (TAU / 8), col: boss.def.wpnCol }));
            phase = 'victory'; victoryT = 2.4;
            banner = { text: `${boss.def.name} DEFEATED!`, sub: `COPIED WEAPON: ${boss.def.wpnName} (KEY ${boss.idx + 2})`, t: 2.4 };
            // Classic Mega Man Weapon Acquired Fanfare!
            stinger.play([[0, 64, 0.1, 'square', 0.22], [0.1, 67, 0.1, 'square', 0.22], [0.2, 71, 0.1, 'square', 0.22], [0.3, 76, 0.12, 'square', 0.24], [0.44, [72, 76, 79, 84], 0.46, 'triangle', 0.28]]);
            g.fx('clear'); g.shake(11); g.flash?.('#ffffff', 0.42);
          }
        }
        if (hit) bullets.splice(i, 1);
      }

      // Enemy bullets
      for (let i = eBullets.length - 1; i >= 0; i--) {
        const b = eBullets[i];
        if (b.grav) b.vy += b.grav * dt;
        if (b.wave) b.vy += Math.sin(time * 16) * 260 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < camX - 40 || b.x > camX + 1000 || b.y < -40 || b.y > 580) { eBullets.splice(i, 1); continue; }
        const ph = pl.slideT > 0 ? 10 : 18;
        if (Math.abs(b.x - pl.x) < b.r + 10 && Math.abs(b.y - (pl.slideT > 0 ? pl.y + 10 : pl.y)) < b.r + ph) {
          hurtPlayer(b.dmg); eBullets.splice(i, 1);
        }
      }

      // Drops
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 650 * dt; d.y += d.vy * dt;
        for (const pf of platforms) {
          if (d.x > pf.x && d.x < pf.x + pf.w && d.vy > 0 && d.y + 10 >= pf.y && d.y < pf.y + 18) { d.y = pf.y - 10; d.vy = 0; }
        }
        if (dist2(pl.x, pl.y, d.x, d.y) < 30) {
          if (d.kind === 'hp') { pl.hp = Math.min(pl.maxHp, pl.hp + 8); g.note?.(76, 0.1, 'triangle', 0.2); g.popup(pl.x - camX, pl.y - 25, '+HP', '#4ade80'); }
          else if (d.kind === 'wpn') { wpnEnergy[curWpn] = Math.min(28, wpnEnergy[curWpn] + 10); g.note?.(79, 0.1, 'triangle', 0.2); g.popup(pl.x - camX, pl.y - 25, '+ENERGY', '#38bdf8'); }
          else if (d.kind === 'etank') { eTanks++; g.chord?.([67, 71, 74, 79], 0.24, 'triangle', 0.22); g.popup(pl.x - camX, pl.y - 25, '+1 E-TANK!', '#fde047'); }
          g.fx('score'); addScore(150); drops.splice(i, 1);
        }
      }
    }

    function drawSelect() {
      c.fillStyle = '#070c1c'; c.fillRect(0, 0, 960, 540);
      // Grid scanlines
      c.strokeStyle = 'rgba(56,189,248,0.12)'; c.lineWidth = 1;
      for (let x = 0; x < 960; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke(); }
      for (let y = 0; y < 540; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }

      txt(c, 'STAGE SELECT · VOLT RUNNER', 480, 44, 30, '#38bdf8', 'center', 900);
      txt(c, 'CLICK A ROBOT MASTER OR PRESS ARROWS + SPACE TO DEPLOY', 480, 76, 14, '#94a3b8', 'center', 700);

      const coords = [[140, 108], [580, 108], [140, 318], [580, 318]];
      for (let i = 0; i < 4; i++) {
        const b = BOSSES[i], [x, y] = coords[i];
        const sel = cursor === i;
        rr(c, x, y, 240, 178, 14, cleared[i] ? '#111827' : '#0f172a', sel ? '#fde047' : b.col, sel ? 4 : 2);
        // Robot Master Bust
        c.save(); c.translate(x + 120, y + 72);
        rr(c, -30, -24, 60, 52, 12, cleared[i] ? '#334155' : b.col, '#090d16', 2);
        rr(c, -22, -10, 44, 20, 5, '#0f172a', b.trim, 1.5);
        c.fillStyle = cleared[i] ? '#64748b' : '#fef08a';
        c.fillRect(-14, -4, 9, 7); c.fillRect(5, -4, 9, 7);
        c.restore();
        txt(c, b.name, x + 120, y + 128, 20, cleared[i] ? '#64748b' : '#ffffff', 'center', 900);
        txt(c, cleared[i] ? 'CLEARED · WEAPON COPIED' : `REWARD: ${b.wpnName}`, x + 120, y + 154, 12, cleared[i] ? '#4ade80' : b.wpnCol, 'center', 700);
      }

      // Center Volt Runner Portrait
      rr(c, 405, 198, 150, 180, 16, '#0c2444', '#38bdf8', 3);
      rr(c, 452, 232, 56, 56, 16, '#2563eb', '#93c5fd', 2);
      rr(c, 462, 250, 36, 24, 6, '#fde68a');
      c.fillStyle = '#0f172a'; c.fillRect(468, 258, 7, 8); c.fillRect(485, 258, 7, 8);
      txt(c, 'VOLT', 480, 316, 18, '#38bdf8', 'center', 900);
      txt(c, `${cleared.filter(Boolean).length}/4 CLEARED`, 480, 344, 13, '#fde047', 'center', 800);
    }

    function drawBarVertical(x, y, val, max, col) {
      rr(c, x, y, 16, 120, 4, '#090d16dd', '#94a3b8', 1.5);
      const pips = Math.ceil((val / max) * 14);
      for (let i = 0; i < pips; i++) {
        c.fillStyle = col;
        c.fillRect(x + 3, y + 112 - i * 8, 10, 5);
      }
    }

    function draw() {
      if (phase === 'select') { drawSelect(); return; }
      const bdef = BOSSES[curBossIdx];
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bdef.bg.forEach((col, i) => bg.addColorStop(i / (bdef.bg.length - 1), col));
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Industrial steel grid background
      c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 2;
      for (let x = -(camX * 0.4) % 80; x < 960; x += 80) {
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke();
      }

      // Platforms
      for (const pf of platforms) {
        const sx = pf.x - camX;
        if (sx + pf.w < -40 || sx > 1000) continue;
        rr(c, sx, pf.y, pf.w, pf.h, 4, '#1e293b', bdef.col, 2);
        c.fillStyle = bdef.trim; c.fillRect(sx + 4, pf.y + 2, pf.w - 8, 4);
      }

      // Drops
      for (const d of drops) {
        const sx = d.x - camX;
        if (d.kind === 'etank') {
          rr(c, sx - 13, d.y - 13, 26, 26, 6, '#2563eb', '#fde047', 2);
          txt(c, 'E', sx, d.y + 1, 16, '#fde047', 'center', 900);
        } else {
          c.fillStyle = d.kind === 'hp' ? '#fde047' : '#38bdf8';
          c.beginPath(); c.arc(sx, d.y, 9, 0, TAU); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx - 2, d.y - 2, 3, 0, TAU); c.fill();
        }
      }

      // Enemies
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const sx = e.x - camX;
        if (sx < -40 || sx > 1000) continue;
        c.fillStyle = e.hitT > 0 ? '#ffffff' : (e.type === 'met' ? '#facc15' : e.type === 'joe' ? '#22c55e' : '#a855f7');
        if (e.type === 'met') {
          c.beginPath(); c.arc(sx, e.y + 4, 16, Math.PI, TAU); c.fill();
          if (!e.shield) { c.fillStyle = '#090d16'; c.fillRect(sx - 10, e.y + 2, 20, 10); c.fillStyle = '#fff'; c.fillRect(sx - 6, e.y + 5, 4, 4); c.fillRect(sx + 2, e.y + 5, 4, 4); }
        } else if (e.type === 'joe') {
          rr(c, sx - 14, e.y - 18, 28, 36, 6, c.fillStyle, '#0f172a', 2);
          if (e.shield) rr(c, sx - 22, e.y - 14, 10, 28, 3, '#cbd5e1', '#0f172a', 1.5);
        } else {
          c.beginPath(); c.arc(sx, e.y, 16, 0, TAU); c.fill();
          c.fillStyle = '#ef4444'; c.beginPath(); c.arc(sx, e.y, 6, 0, TAU); c.fill();
        }
      }

      // Boss + Pip-by-Pip Boss Bar Fill!
      if (boss && boss.alive && inBossRoom) {
        const bx = boss.x - camX;
        c.save(); c.translate(bx, boss.y);
        rr(c, -22, -32, 44, 58, 10, boss.hitT > 0 ? '#ffffff' : boss.def.col, boss.def.trim, 2.5);
        rr(c, -15, -24, 30, 14, 4, '#090d16');
        c.fillStyle = boss.freezeT > 0 ? '#67e8f9' : '#fef08a';
        c.fillRect(-9, -20, 6, 6); c.fillRect(3, -20, 6, 6);
        c.restore();
        drawBarVertical(926, 72, Math.min(boss.hp, bossFill), boss.maxHp, boss.def.col);
      }

      // Player (Volt Runner) OR Classic Teleport Beam-In!
      const sx = pl.x - camX;
      if (teleportT > 0) {
        const p = 1 - teleportT / 0.55;
        const beamY = lerp(0, pl.y, Math.min(1, p * 1.4));
        c.fillStyle = '#38bdf8'; c.fillRect(sx - 6, 0, 12, beamY + 20);
        c.fillStyle = '#ffffff'; c.fillRect(sx - 2, 0, 4, beamY + 20);
      } else if (!(pl.invul > 0 && Math.floor(time * 20) % 2)) {
        c.save(); c.translate(sx, pl.y);
        // Charge aura + full-charge orbiting sparks!
        if (pl.charge > 0.3) {
          c.strokeStyle = pl.charge >= 1.05 ? '#38bdf8' : '#4ade80';
          c.lineWidth = pl.charge >= 1.05 ? 4 : 3;
          c.beginPath(); c.arc(0, 0, 26 + Math.sin(time * 32) * 4, 0, TAU); c.stroke();
          if (pl.charge >= 1.05) {
            for (let k = 0; k < 4; k++) {
              const a = time * 14 + k * (TAU / 4);
              c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(Math.cos(a) * 28, Math.sin(a) * 28, 3.5, 0, TAU); c.fill();
            }
          }
        }
        const suitCol = curWpn === 0 ? '#2563eb' : BOSSES[curWpn - 1].wpnCol;
        if (pl.slideT > 0) {
          rr(c, -22, 4, 44, 16, 8, suitCol, '#93c5fd', 2);
        } else {
          rr(c, -13, -18, 26, 38, 8, suitCol, '#93c5fd', 2);
          rr(c, pl.facing > 0 ? -4 : -10, -14, 14, 12, 4, '#fde68a');
          // Buster Arm Cannon
          rr(c, pl.facing > 0 ? 8 : -24, -4, 16, 10, 4, '#60a5fa', '#e0f2fe', 1.5);
        }
        c.restore();
      }

      // Bullets & Victory Plasma Rings
      for (const b of bullets) {
        const bx = b.x - camX;
        c.fillStyle = b.col; c.beginPath(); c.arc(bx, b.y, b.r, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx, b.y, b.r * 0.45, 0, TAU); c.fill();
      }
      for (const b of eBullets) {
        const bx = b.x - camX;
        c.fillStyle = b.col; c.beginPath(); c.arc(bx, b.y, b.r, 0, TAU); c.fill();
      }
      for (const rg of rings) {
        c.fillStyle = rg.col;
        c.beginPath(); c.arc(rg.x + Math.cos(rg.ang) * rg.r, rg.y + Math.sin(rg.ang) * rg.r, 10, 0, TAU); c.fill();
      }

      if (hurtT > 0) drawDamageVignette(c, hurtT * 1.3, 0, 0);

      // Classic Mega Man Vertical Bars & Weapon Strip
      drawBarVertical(18, 72, pl.hp, pl.maxHp, '#fde047');
      if (curWpn > 0) drawBarVertical(42, 72, wpnEnergy[curWpn], 28, BOSSES[curWpn - 1].wpnCol);
      // Top weapon tabs (1-5) + E-Tank button
      const wNames = ['1 BUSTER', '2 PYRO', '3 CRYO', '4 VOLT', '5 GALE'];
      for (let i = 0; i < 5; i++) {
        const wx = 18 + i * 116;
        const on = curWpn === i;
        rr(c, wx, 14, 108, 32, 8, unlocked[i] ? (on ? '#38bdf8' : 'rgba(15,23,42,0.85)') : 'rgba(15,23,42,0.4)', on ? '#fff' : 'rgba(255,255,255,0.2)', 1.5);
        txt(c, wNames[i], wx + 54, 30, 12, unlocked[i] ? (on ? '#090d16' : '#e2e8f0') : '#475569', 'center', 800);
      }
      rr(c, 616, 14, 108, 32, 8, eTanks > 0 ? '#166534' : '#1e293b', '#4ade80', 1.5);
      txt(c, `E-TANK ×${eTanks}`, 670, 30, 12, '#bbf7d0', 'center', 800);

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.4), bdef.col);
    }

    return {
      update,
      draw,
      key(code) {
        if (phase === 'select') {
          if (code === 'ArrowRight' || code === 'KeyD') { cursor = (cursor + 1) % 4; g.fx('click'); }
          else if (code === 'ArrowLeft' || code === 'KeyA') { cursor = (cursor + 3) % 4; g.fx('click'); }
          else if (code === 'ArrowDown' || code === 'KeyS') { cursor = (cursor + 2) % 4; g.fx('click'); }
          else if (code === 'ArrowUp' || code === 'KeyW') { cursor = (cursor + 2) % 4; g.fx('click'); }
          else if (code === 'Space' || code === 'Enter') loadStage(cursor);
          return;
        }
        if (phase !== 'stage') return;
        if (code === 'ArrowUp' || code === 'KeyW' || code === 'KeyK') {
          if (pl.onGround) {
            if (g.down('ArrowDown') || g.down('KeyS')) { pl.slideT = 0.28; g.fx('tap'); }
            else { pl.vy = -565; pl.onGround = false; g.fx('jump'); }
          }
        } else if (code === 'ShiftLeft' || code === 'KeyC') {
          if (pl.onGround) { pl.slideT = 0.28; g.fx('tap'); }
        } else if (code === 'KeyE') {
          if (eTanks > 0 && pl.hp < pl.maxHp) {
            eTanks--; pl.hp = pl.maxHp; g.fx('clear'); g.popup(pl.x - camX, pl.y - 26, 'E-TANK USED!', '#4ade80');
          }
        } else if (code >= 'Digit1' && code <= 'Digit5') {
          const w = Number(code[5]) - 1;
          if (unlocked[w]) { curWpn = w; pl.charge = 0; g.fx('click'); }
        } else if (code === 'KeyQ') {
          for (let k = 1; k <= 5; k++) {
            const nxt = (curWpn + k) % 5;
            if (unlocked[nxt]) { curWpn = nxt; pl.charge = 0; g.fx('click'); break; }
          }
        }
      },
      pointer(type, x, y) {
        if (type !== 'down') return;
        if (phase === 'select') {
          const coords = [[140, 108], [580, 108], [140, 318], [580, 318]];
          for (let i = 0; i < 4; i++) {
            if (x >= coords[i][0] && x <= coords[i][0] + 240 && y >= coords[i][1] && y <= coords[i][1] + 178) {
              loadStage(i); return;
            }
          }
          loadStage(cursor);
          return;
        }
        // Weapon bar click
        if (y <= 52) {
          for (let i = 0; i < 5; i++) {
            if (x >= 18 + i * 116 && x <= 126 + i * 116 && unlocked[i]) { curWpn = i; g.fx('click'); return; }
          }
          if (x >= 616 && x <= 724 && eTanks > 0 && pl.hp < pl.maxHp) { eTanks--; pl.hp = pl.maxHp; g.fx('clear'); return; }
        }
        if (y < 240 && pl.onGround) { pl.vy = -565; pl.onGround = false; g.fx('jump'); }
        else fireWeapon(2);
      }
    };
  }

  registerGame({
    id: 'megaman',
    title: 'Volt Runner',
    cat: 'Action',
    counterpart: 'Mega Man',
    soundBank: 2,
    modes: ['4 Boss Stages', 'Boss Rush'],
    modeDetails: [
      'Pick any of 4 elemental Robot Masters (Pyro, Cryo, Volt, Gale), defeat them, and copy their weapons to exploit the next boss’s weakness!',
      'Boss Rush: face all 4 Robot Masters back-to-back with every weapon unlocked and 2 E-Tanks!'
    ],
    description: 'Action platformer with Stage Select, Charge-Shot Plasma Buster, slide dash, E-Tanks & Boss Weapon Copying!',
    guide: '← → / A D|Run,↑ / W|Jump,Shift / C / ↓+↑|Slide Dash,Space / X|Shoot · Hold to Charge,1–5 / Q|Switch Copied Weapons,E|Use E-Tank',
    mastery: [
      'Hold Space to charge a piercing cyan Plasma Beam! Beat a Robot Master to copy their weapon and exploit weakness chains.',
      'Destroy an enemy with a Full Charge Shot',
      'Defeat 2 Robot Masters and copy their weapons',
      'Defeat all 4 Robot Masters or clear Boss Rush'
    ],
    playTips: 'Weakness cycle: Cryo Freeze beats Pyro Man → Gale Blade beats Cryo Man → Volt Bolt beats Gale Man → Pyro Flame beats Volt Man! Charge shots pierce Mettaur helmets.',
    aliases: 'mega man megaman platformer robot master charge shot buster action shooter capcom retro',
    controller: ['Space', 'ArrowUp', 'KeyC', 'KeyQ', 'KeyE'],
    create: createMegaman,
    cover(h) {
      const { c, rect, dot, grad, sky, glow, sparkle, random, float, rr, txt } = h;
      sky('#060f24', '#0c2444', '#1e3a8a', '#0f172a');
      // Neon lab grid
      for (let x = 0; x < 600; x += 40) rect(x, 0, 1, 320, '#38bdf822');
      for (let y = 0; y < 320; y += 40) rect(0, y, 600, 1, '#38bdf822');
      // Hero silhouette on left charging plasma buster
      const y = 175 + float * 5;
      rr(c, 88, y - 48, 56, 86, 14, '#2563eb', '#93c5fd', 2.5);
      rr(c, 108, y - 34, 30, 22, 6, '#fde68a');
      // Blazing Charge Beam across cover!
      glow(280, y - 6, 110, '#38bdf8cc');
      rect(152, y - 22, 340, 32, grad(152, 0, 492, 0, '#ffffff', '#38bdf8', '#38bdf800'));
      rect(152, y - 10, 320, 10, '#ffffff');
      // 4 Robot Master Mini Badges on right
      const cols = ['#ef4444', '#38bdf8', '#facc15', '#22c55e'];
      const labs = ['PYRO', 'CRYO', 'VOLT', 'GALE'];
      for (let i = 0; i < 4; i++) {
        const bx = 438 + (i % 2) * 76, by = 78 + Math.floor(i / 2) * 84;
        rr(c, bx, by, 66, 68, 10, '#0f172aee', cols[i], 2.5);
        dot(bx + 33, by + 28, 16, cols[i]);
        txt(c, labs[i], bx + 33, by + 56, 11, '#fff', 'center', 900);
      }
      for (let i = 0; i < 18; i++) sparkle(random(140, 420), random(80, 250), random(2, 6), '#e0f2fe');
    }
  });
})();

// ============================================================================
// 5. RELIC QUEST (The Legend of Zelda) — Top-Down 3×3 Interconnected Dungeon
// ============================================================================
(() => {
  function createZelda(g) {
    const c = g.ctx;
    const heroMode = g.mode === 1;
    const scoreMult = heroMode ? 1.5 : 1;

    const HUD_H = 78;
    const ROOM_W = 960, ROOM_H = 540 - HUD_H; // 960 x 462
    const COLS = 15, ROWS = 7; // 64px tiles (960 x 448 + 14px margin)
    const TS = 64, OY = HUD_H + 7;

    let rx = 1, ry = 2; // Start at Bottom-Center Courtyard (1,2)
    let trans = null; // Smooth camera pan between rooms
    let score = 0, ended = false, time = 0;
    let rupees = 0, keys = 0, bombs = 5, subItem = 0; // 0=Boomerang, 1=Bomb
    let kills = 0, secretsFound = 0;
    let m0 = false, m1 = false, m2 = false;

    const pl = {
      x: 480, y: OY + 320, dirX: 0, dirY: -1,
      hp: heroMode ? 6 : 10, maxHp: heroMode ? 6 : 10, // half-hearts!
      slashT: 0, invul: 0, swordBeamCd: 0
    };

    // 3x3 interconnected room definitions
    // Tile legend: '#' wall, '.' floor, '~' water, 'C' cracked secret wall, 'P' push block, 'D' locked boss door (top of 1,1)
    const ROOM_DEFS = {
      '0,0': {
        name: 'CRACKED VAULT', theme: '#292524', floor: '#44403c',
        grid: [
          '###############',
          '#......C......#',
          '#..##.....##..#',
          '#............. ',
          '#..##.....##..#',
          '#.............#',
          '#######.#######'
        ],
        enemies: [{ type: 'darknut', x: 480, y: OY + 220 }, { type: 'keese', x: 260, y: OY + 160 }],
        chest: { x: 480, y: OY + 128, reward: 'heart', hidden: true }
      },
      '1,0': {
        name: 'BOSS SANCTUM', theme: '#3b0764', floor: '#1e1b4b',
        grid: [
          '###############',
          '#.............#',
          '#..#.......#..#',
          '...............',
          '#..#.......#..#',
          '#.............#',
          '#######.#######'
        ],
        enemies: [{ type: 'boss', x: 480, y: OY + 180 }],
        relic: { x: 480, y: OY + 128, visible: false, taken: false }
      },
      '2,0': {
        name: 'ROYAL TREASURY', theme: '#422006', floor: '#573212',
        grid: [
          '###############',
          '#.............#',
          '#..###...###..#',
          ' .............#',
          '#..###...###..#',
          '#.............#',
          '#######.#######'
        ],
        enemies: [{ type: 'moblin', x: 560, y: OY + 190 }, { type: 'moblin', x: 680, y: OY + 300 }],
        chest: { x: 760, y: OY + 140, reward: 'key', hidden: false }
      },
      '0,1': {
        name: 'PUSH-BLOCK SHRINE', theme: '#1e293b', floor: '#334155',
        grid: [
          '#######.#######',
          '#.............#',
          '#....#...#....#',
          '#.....P....... ',
          '#....#...#....#',
          '#.............#',
          '#######.#######'
        ],
        enemies: [{ type: 'octorok', x: 240, y: OY + 180 }, { type: 'keese', x: 680, y: OY + 300 }],
        chest: { x: 200, y: OY + 128, reward: 'key', hidden: true }
      },
      '1,1': {
        name: 'GRAND HALL', theme: '#1c2b26', floor: '#2a3d36',
        grid: [
          '#######D#######',
          '#.............#',
          '#..~.......~..#',
          ' ............. ',
          '#..~.......~..#',
          '#.............#',
          '#######.#######'
        ],
        enemies: [{ type: 'darknut', x: 340, y: OY + 220 }, { type: 'moblin', x: 620, y: OY + 220 }]
      },
      '2,1': {
        name: 'LAKE BRIDGE', theme: '#164e63', floor: '#1e3a5f',
        grid: [
          '#######.#######',
          '#~~.........~~#',
          '#~~...~~~...~~#',
          ' .....~~~.....#',
          '#~~...~~~...~~#',
          '#~~.........~~#',
          '#######.#######'
        ],
        enemies: [{ type: 'octorok', x: 640, y: OY + 140 }, { type: 'octorok', x: 640, y: OY + 340 }]
      },
      '0,2': {
        name: 'WESTERN GROVE', theme: '#14532d', floor: '#1e3a28',
        grid: [
          '#######.#######',
          '#.............#',
          '#..##.....##..#',
          '#............. ',
          '#..##.....##..#',
          '#.............#',
          '###############'
        ],
        enemies: [{ type: 'octorok', x: 240, y: OY + 220 }, { type: 'keese', x: 460, y: OY + 140 }],
        chest: { x: 180, y: OY + 340, reward: 'bombs', hidden: false }
      },
      '1,2': {
        name: 'COURTYARD ENTRANCE', theme: '#15803d', floor: '#284a31',
        grid: [
          '#######.#######',
          '#.............#',
          '#..#.......#..#',
          ' ............. ',
          '#..#.......#..#',
          '#.............#',
          '###############'
        ],
        enemies: [{ type: 'octorok', x: 300, y: OY + 160 }, { type: 'octorok', x: 660, y: OY + 160 }]
      },
      '2,2': {
        name: 'EASTERN RUINS', theme: '#3f3f46', floor: '#52525b',
        grid: [
          '#######.#######',
          '#.............#',
          '#..##..C..##..#',
          ' .............#',
          '#..##.....##..#',
          '#.............#',
          '###############'
        ],
        enemies: [{ type: 'moblin', x: 540, y: OY + 240 }, { type: 'keese', x: 700, y: OY + 160 }],
        chest: { x: 480, y: OY + 112, reward: 'rupees', hidden: true }
      }
    };

    // Instantiate mutable room state
    const rooms = {};
    for (const [k, def] of Object.entries(ROOM_DEFS)) {
      rooms[k] = {
        ...def,
        visited: k === '1,2',
        tiles: def.grid.map(r => r.split('')),
        enemies: def.enemies.map(e => ({
          ...e,
          hp: e.type === 'boss' ? (heroMode ? 28 : 22) : e.type === 'darknut' ? (heroMode ? 7 : 5) : e.type === 'moblin' ? 4 : 2,
          maxHp: e.type === 'boss' ? (heroMode ? 28 : 22) : 5,
          vx: 0, vy: 0, cd: rand(0.5, 1.5), stunT: 0, hitT: 0, dirX: 0, dirY: 1, phase: rand(0, TAU)
        })),
        chest: def.chest ? { ...def.chest, opened: false } : null,
        relic: def.relic ? { ...def.relic } : null,
        drops: []
      };
    }

    let projs = [], placedBombs = [], boom = null;
    let banner = { text: 'COURTYARD ENTRANCE', sub: 'FIND KEYS & SECRETS · CLAIM THE GOLDEN RELIC', t: 2.2 };

    const curRoom = () => rooms[`${rx},${ry}`];
    function addScore(n) { score += Math.round(n * scoreMult); g.score(score); }

    function tileAt(rm, wx, wy) {
      const tx = Math.floor(wx / TS), ty = Math.floor((wy - OY) / TS);
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return '.';
      return rm.tiles[ty][tx];
    }

    function blocked(rm, wx, wy, rad = 16) {
      for (const ox of [-rad, rad]) {
        for (const oy of [-rad, rad]) {
          const ch = tileAt(rm, wx + ox, wy + oy);
          if (ch === '#' || ch === '~' || ch === 'C' || ch === 'P' || ch === 'D') return ch;
        }
      }
      return null;
    }

    function useSubItem() {
      if (subItem === 0) {
        if (boom) return;
        boom = { x: pl.x, y: pl.y, vx: pl.dirX * 430, vy: pl.dirY * 430, returning: false, t: 0.45 };
        g.fx('shoot');
      } else {
        if (bombs <= 0) { g.fx('tap'); return; }
        bombs--;
        placedBombs.push({ x: pl.x + pl.dirX * 30, y: pl.y + pl.dirY * 30, t: 1.45 });
        g.fx('click');
      }
    }

    function swordSlash() {
      if (pl.slashT > 0) return;
      pl.slashT = 0.24;
      g.fx('shoot');
      // Sword beam at full hearts!
      if (pl.hp >= pl.maxHp && pl.swordBeamCd <= 0) {
        pl.swordBeamCd = 0.55;
        projs.push({ friendly: true, x: pl.x + pl.dirX * 26, y: pl.y + pl.dirY * 26, vx: pl.dirX * 480, vy: pl.dirY * 480, r: 9, dmg: 2, col: '#fde047', ttl: 1.5 });
      }
      // Hit enemies in slash arc
      const rm = curRoom();
      const sx = pl.x + pl.dirX * 38, sy = pl.y + pl.dirY * 38;
      for (const e of rm.enemies) {
        if (e.hp <= 0) continue;
        if (dist2(sx, sy, e.x, e.y) < (e.type === 'boss' ? 62 : 46)) {
          damageEnemy(rm, e, 2, pl.dirX, pl.dirY);
        }
      }
    }

    function damageEnemy(rm, e, dmg, kx, ky) {
      if (e.hp <= 0) return;
      e.hp -= dmg; e.hitT = 0.14;
      e.x = clamp(e.x + kx * 18, 72, ROOM_W - 72);
      e.y = clamp(e.y + ky * 18, OY + 72, OY + ROOM_H - 80);
      g.fx('hit');
      if (e.hp <= 0) {
        kills++;
        const pts = e.type === 'boss' ? 3000 : e.type === 'darknut' ? 400 : 200;
        addScore(pts);
        g.fx('boom'); g.burst(e.x, e.y, '#fbbf24', 18);
        if (kills >= 12 && keys >= 2 && !m1) { m1 = true; g.medal(1); }
        if (e.type === 'boss' && rm.relic) {
          rm.relic.visible = true;
          g.popup(480, 220, 'GUARDIAN VANQUISHED! CLAIM THE RELIC!', '#fde047');
        } else if (gameRoll() < 0.7) {
          rm.drops.push({ x: e.x, y: e.y, kind: gameRoll() < 0.5 ? 'rupee' : gameRoll() < 0.7 ? 'heart' : 'bomb' });
        }
      }
    }

    function hurtHero(dmg) {
      if (pl.invul > 0 || ended) return;
      pl.hp = Math.max(0, pl.hp - dmg);
      pl.invul = 1.1;
      g.fx('hit'); g.shake(6);
      if (pl.hp <= 0) {
        ended = true;
        g.over('HERO FALLEN', `Rupees ${rupees} · Monsters Defeated ${kills}`);
      }
    }

    function changeRoom(dx, dy) {
      const nx = rx + dx, ny = ry + dy;
      if (!rooms[`${nx},${ny}`]) return;
      trans = { from: `${rx},${ry}`, to: `${nx},${ny}`, dx, dy, t: 0 };
      rx = nx; ry = ny;
      rooms[`${rx},${ry}`].visited = true;
      projs = []; placedBombs = []; boom = null;
      if (dx > 0) pl.x = 46;
      else if (dx < 0) pl.x = ROOM_W - 46;
      else if (dy > 0) pl.y = OY + 46;
      else if (dy < 0) pl.y = OY + ROWS * TS - 46;
      banner = { text: curRoom().name, sub: '', t: 1.4 };
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      if (banner.t > 0) banner.t -= dt;
      if (pl.slashT > 0) pl.slashT -= dt;
      if (pl.invul > 0) pl.invul -= dt;
      if (pl.swordBeamCd > 0) pl.swordBeamCd -= dt;

      if (trans) {
        trans.t += dt * 3.1;
        if (trans.t >= 1) trans = null;
        return;
      }

      const rm = curRoom();
      const mx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      const my = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (mx !== 0 || my !== 0) {
        if (Math.abs(mx) >= Math.abs(my)) { pl.dirX = Math.sign(mx); pl.dirY = 0; }
        else { pl.dirX = 0; pl.dirY = Math.sign(my); }
      }

      const spd = 215;
      const nx = pl.x + mx * spd * dt, ny = pl.y + my * spd * dt;
      // Check locked boss door ('D') or push block ('P')
      const hitX = blocked(rm, nx, pl.y);
      const hitY = blocked(rm, pl.x, ny);
      if (hitX === 'D' || hitY === 'D') {
        if (keys > 0) {
          keys--;
          for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) if (rm.tiles[r][col] === 'D') rm.tiles[r][col] = '.';
          g.fx('clear'); g.popup(480, 150, 'BOSS CHAMBER UNLOCKED!', '#fde047'); addScore(400);
        } else {
          g.popup(480, 150, 'LOCKED — FIND A DUNGEON KEY!', '#fb7185');
        }
      }
      if (hitX === 'P' || hitY === 'P') {
        // Push block reveals hidden chest!
        for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) if (rm.tiles[r][col] === 'P') {
          rm.tiles[r][col] = '.';
          if (rm.chest) rm.chest.hidden = false;
          secretsFound++; addScore(500);
          if (!m0) { m0 = true; g.medal(0); }
          g.fx('clear'); g.popup(480, 200, 'SECRET SHRINE REVEALED!', '#fde047');
        }
      }

      if (!hitX) pl.x = nx;
      if (!hitY) pl.y = ny;

      // Room transitions at edges
      if (pl.x < 16) changeRoom(-1, 0);
      else if (pl.x > ROOM_W - 16) changeRoom(1, 0);
      else if (pl.y < OY + 16) changeRoom(0, -1);
      else if (pl.y > OY + ROWS * TS - 16) changeRoom(0, 1);

      // Chest pickup
      if (rm.chest && !rm.chest.hidden && !rm.chest.opened && dist2(pl.x, pl.y, rm.chest.x, rm.chest.y) < 38) {
        rm.chest.opened = true; g.fx('clear'); addScore(500);
        if (rm.chest.reward === 'key') { keys++; g.popup(rm.chest.x, rm.chest.y - 20, '+1 DUNGEON KEY!', '#fde047'); if (keys >= 2 && kills >= 12 && !m1) { m1 = true; g.medal(1); } }
        else if (rm.chest.reward === 'heart') { pl.maxHp += 2; pl.hp = pl.maxHp; g.popup(rm.chest.x, rm.chest.y - 20, '+1 HEART CONTAINER!', '#ef4444'); }
        else if (rm.chest.reward === 'bombs') { bombs += 5; g.popup(rm.chest.x, rm.chest.y - 20, '+5 BOMBS!', '#38bdf8'); }
        else { rupees += 50; addScore(500); g.popup(rm.chest.x, rm.chest.y - 20, '+50 RUPEES!', '#4ade80'); }
      }

      // Golden Relic Victory!
      if (rm.relic && rm.relic.visible && !rm.relic.taken && dist2(pl.x, pl.y, rm.relic.x, rm.relic.y) < 42) {
        rm.relic.taken = true; addScore(3500);
        if (!m2) { m2 = true; g.medal(2); }
        ended = true;
        g.fx('clear');
        g.over('GOLDEN RELIC CLAIMED!', `Rupees ${rupees} · Secrets ${secretsFound} · Monsters Slain ${kills}`);
        return;
      }

      // Drops
      for (let i = rm.drops.length - 1; i >= 0; i--) {
        const d = rm.drops[i];
        if (dist2(pl.x, pl.y, d.x, d.y) < 28) {
          if (d.kind === 'rupee') { rupees += 5; addScore(100); g.popup(d.x, d.y, '+5', '#4ade80'); }
          else if (d.kind === 'heart') { pl.hp = Math.min(pl.maxHp, pl.hp + 2); g.popup(d.x, d.y, '+♥', '#ef4444'); }
          else if (d.kind === 'bomb') { bombs++; g.popup(d.x, d.y, '+BOMB', '#38bdf8'); }
          g.fx('score'); rm.drops.splice(i, 1);
        }
      }

      // Boomerang
      if (boom) {
        boom.t -= dt;
        if (!boom.returning && (boom.t <= 0 || blocked(rm, boom.x, boom.y, 8))) boom.returning = true;
        if (boom.returning) {
          const a = Math.atan2(pl.y - boom.y, pl.x - boom.x);
          boom.vx = Math.cos(a) * 480; boom.vy = Math.sin(a) * 480;
          if (dist2(pl.x, pl.y, boom.x, boom.y) < 24) { boom = null; }
        }
        if (boom) {
          boom.x += boom.vx * dt; boom.y += boom.vy * dt;
          for (const e of rm.enemies) {
            if (e.hp > 0 && dist2(boom.x, boom.y, e.x, e.y) < 30) {
              e.stunT = 2.0; e.hitT = 0.1; boom.returning = true; g.fx('tap');
            }
          }
          for (const d of rm.drops) {
            if (dist2(boom.x, boom.y, d.x, d.y) < 32) { d.x = boom.x; d.y = boom.y; }
          }
        }
      }

      // Bombs
      for (let i = placedBombs.length - 1; i >= 0; i--) {
        const bm = placedBombs[i];
        bm.t -= dt;
        if (bm.t <= 0) {
          g.fx('boom'); g.shake(7); g.burst(bm.x, bm.y, '#fb923c', 26); g.ring?.(bm.x, bm.y, '#fde047', 86);
          // Blast cracked walls ('C')!
          for (let r = 0; r < ROWS; r++) {
            for (let col = 0; col < COLS; col++) {
              if (rm.tiles[r][col] === 'C' && dist2(bm.x, bm.y, col * TS + 32, OY + r * TS + 32) < 96) {
                rm.tiles[r][col] = '.';
                if (rm.chest) rm.chest.hidden = false;
                secretsFound++; addScore(600);
                if (!m0) { m0 = true; g.medal(0); }
                g.fx('clear'); g.popup(col * TS + 32, OY + r * TS + 32, 'SECRET WALL BLASTED!', '#fde047');
              }
            }
          }
          for (const e of rm.enemies) {
            if (e.hp > 0 && dist2(bm.x, bm.y, e.x, e.y) < 95) damageEnemy(rm, e, 6, Math.sign(e.x - bm.x), Math.sign(e.y - bm.y));
          }
          placedBombs.splice(i, 1);
        }
      }

      // Enemies
      for (const e of rm.enemies) {
        if (e.hp <= 0) continue;
        if (e.hitT > 0) e.hitT -= dt;
        if (e.stunT > 0) { e.stunT -= dt; continue; }
        e.phase += dt * 4;
        const a = Math.atan2(pl.y - e.y, pl.x - e.x);
        const spdE = e.type === 'keese' ? 120 : e.type === 'boss' ? 80 : e.type === 'darknut' ? 92 : 76;
        const ex = e.x + Math.cos(a) * spdE * dt * (heroMode ? 1.25 : 1);
        const ey = e.y + Math.sin(a) * spdE * dt * (heroMode ? 1.25 : 1);
        if (e.type === 'keese' || !blocked(rm, ex, e.y, 16)) e.x = ex;
        if (e.type === 'keese' || !blocked(rm, e.x, ey, 16)) e.y = ey;

        e.cd -= dt * (heroMode ? 1.3 : 1);
        if (e.cd <= 0 && (e.type === 'octorok' || e.type === 'moblin' || e.type === 'boss')) {
          e.cd = e.type === 'boss' ? 1.4 : 2.0;
          const angles = e.type === 'boss' ? [a - 0.3, a, a + 0.3] : [a];
          for (const ang of angles) {
            projs.push({ friendly: false, x: e.x, y: e.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260, r: e.type === 'boss' ? 10 : 7, dmg: e.type === 'boss' ? 2 : 1, col: e.type === 'boss' ? '#f97316' : '#cbd5e1', ttl: 2.5 });
          }
        }
        if (dist2(pl.x, pl.y, e.x, e.y) < (e.type === 'boss' ? 38 : 26)) hurtHero(e.type === 'boss' ? 2 : 1);
      }

      // Projectiles (with Shield Blocking!)
      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
        if (p.ttl <= 0 || blocked(rm, p.x, p.y, 5) === '#') { projs.splice(i, 1); continue; }
        if (p.friendly) {
          let hit = false;
          for (const e of rm.enemies) {
            if (e.hp > 0 && dist2(p.x, p.y, e.x, e.y) < (e.type === 'boss' ? 38 : 24)) {
              damageEnemy(rm, e, p.dmg, Math.sign(p.vx), Math.sign(p.vy)); hit = true; break;
            }
          }
          if (hit) projs.splice(i, 1);
        } else if (dist2(p.x, p.y, pl.x, pl.y) < 22) {
          // Shield blocks frontal projectiles when not slashing!
          const dotFront = (p.vx * pl.dirX + p.vy * pl.dirY) < -30;
          if (dotFront && pl.slashT <= 0 && p.r <= 8) {
            g.fx('tap'); g.popup(pl.x, pl.y - 24, 'SHIELD!', '#38bdf8');
          } else {
            hurtHero(p.dmg);
          }
          projs.splice(i, 1);
        }
      }
    }

    function drawRoom(rm, ox, oy) {
      c.save(); c.translate(ox, oy);
      c.fillStyle = rm.floor; c.fillRect(0, OY, ROOM_W, ROOM_H);
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const ch = rm.tiles[r][col], tx = col * TS, ty = OY + r * TS;
          if (ch === '#') {
            rr(c, tx + 2, ty + 2, TS - 4, TS - 4, 6, rm.theme, 'rgba(255,255,255,0.14)', 2);
          } else if (ch === '~') {
            c.fillStyle = '#0284c7'; c.fillRect(tx, ty, TS, TS);
            c.fillStyle = 'rgba(186,230,253,0.35)';
            c.fillRect(tx + 8 + Math.sin(time * 3 + r) * 6, ty + 24, 32, 4);
          } else if (ch === 'C') {
            rr(c, tx + 2, ty + 2, TS - 4, TS - 4, 6, rm.theme, '#f59e0b', 2);
            c.strokeStyle = '#090d16'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(tx + 18, ty + 14); c.lineTo(tx + 34, ty + 32); c.lineTo(tx + 24, ty + 50); c.stroke();
          } else if (ch === 'P') {
            rr(c, tx + 6, ty + 6, TS - 12, TS - 12, 8, '#64748b', '#fde047', 2.5);
            txt(c, '◈', tx + 32, ty + 33, 22, '#fde047');
          } else if (ch === 'D') {
            rr(c, tx + 2, ty + 2, TS - 4, TS - 4, 6, '#7f1d1d', '#fde047', 3);
            txt(c, '🔑', tx + 32, ty + 34, 24, '#fde047');
          } else {
            c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1; c.strokeRect(tx, ty, TS, TS);
          }
        }
      }
      // Chest
      if (rm.chest && !rm.chest.hidden) {
        rr(c, rm.chest.x - 18, rm.chest.y - 14, 36, 28, 6, rm.chest.opened ? '#475569' : '#b45309', '#fde047', 2.5);
        c.fillStyle = '#fde047'; c.fillRect(rm.chest.x - 4, rm.chest.y - 3, 8, 8);
      }
      // Golden Relic
      if (rm.relic && rm.relic.visible && !rm.relic.taken) {
        const yBob = Math.sin(time * 5) * 6;
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(rm.relic.x, rm.relic.y - 24 + yBob); c.lineTo(rm.relic.x + 22, rm.relic.y + 14 + yBob); c.lineTo(rm.relic.x - 22, rm.relic.y + 14 + yBob); c.closePath(); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
      }
      // Drops
      for (const d of rm.drops) {
        if (d.kind === 'rupee') {
          c.fillStyle = '#22c55e';
          c.beginPath(); c.moveTo(d.x, d.y - 10); c.lineTo(d.x + 7, d.y); c.lineTo(d.x, d.y + 10); c.lineTo(d.x - 7, d.y); c.closePath(); c.fill();
        } else if (d.kind === 'heart') drawHeartShape(c, d.x, d.y, 9, '#ef4444');
        else { c.fillStyle = '#1e293b'; c.beginPath(); c.arc(d.x, d.y, 8, 0, TAU); c.fill(); c.fillStyle = '#fbbf24'; c.fillRect(d.x - 1, d.y - 12, 3, 5); }
      }
      // Enemies
      for (const e of rm.enemies) {
        if (e.hp <= 0) continue;
        c.save(); c.translate(e.x, e.y);
        const col = e.hitT > 0 ? '#ffffff' : e.stunT > 0 ? '#67e8f9' : e.type === 'boss' ? '#eab308' : e.type === 'darknut' ? '#6366f1' : e.type === 'moblin' ? '#ea580c' : e.type === 'keese' ? '#9333ea' : '#dc2626';
        const r = e.type === 'boss' ? 30 : 18;
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
        c.strokeStyle = '#090d16'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#fef08a'; c.fillRect(-r * 0.45, -r * 0.25, r * 0.3, r * 0.25); c.fillRect(r * 0.15, -r * 0.25, r * 0.3, r * 0.25);
        if (e.type === 'boss') {
          rr(c, -36, -46, 72, 8, 3, '#090d16');
          rr(c, -35, -45, 70 * clamp(e.hp / e.maxHp, 0, 1), 6, 2, '#ef4444');
        }
        c.restore();
      }
      c.restore();
    }

    function drawHUD() {
      c.fillStyle = '#090d16'; c.fillRect(0, 0, 960, HUD_H);
      c.strokeStyle = '#334155'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, HUD_H); c.lineTo(960, HUD_H); c.stroke();
      // 3x3 Minimap
      for (let my = 0; my < 3; my++) {
        for (let mx = 0; mx < 3; mx++) {
          const rm = rooms[`${mx},${my}`];
          const bx = 22 + mx * 28, by = 11 + my * 19;
          rr(c, bx, by, 24, 15, 3, rm.visited ? (mx === 1 && my === 0 ? '#7f1d1d' : '#334155') : '#111827', mx === rx && my === ry ? '#4ade80' : '#475569', mx === rx && my === ry ? 2 : 1);
          if (mx === rx && my === ry) { c.fillStyle = '#4ade80'; c.fillRect(bx + 9, by + 5, 6, 5); }
        }
      }
      // Rupees, Keys, Bombs
      txt(c, `♦ ${rupees}`, 168, 26, 17, '#4ade80', 'left', 800);
      txt(c, `🔑 ${keys}`, 168, 54, 17, '#fde047', 'left', 800);
      txt(c, `💣 ${bombs}`, 256, 26, 17, '#38bdf8', 'left', 800);
      // B-Slot Sub-Item & A-Slot Sword
      rr(c, 360, 14, 128, 50, 10, '#1e293b', '#38bdf8', 2);
      txt(c, 'X · ' + (subItem === 0 ? 'BOOMERANG' : 'BOMB'), 424, 39, 13, '#e0f2fe', 'center', 800);
      rr(c, 504, 14, 114, 50, 10, '#1e293b', '#fde047', 2);
      txt(c, 'SPACE · SWORD', 561, 39, 13, '#fef08a', 'center', 800);
      // Hearts row!
      txt(c, '— LIFE —', 790, 20, 12, '#f87171', 'center', 800);
      const totalH = Math.ceil(pl.maxHp / 2);
      for (let i = 0; i < totalH; i++) {
        const hv = clamp(pl.hp - i * 2, 0, 2);
        drawHeartShape(c, 675 + i * 34, 49, 12, hv === 2 ? '#ef4444' : hv === 1 ? '#fb923c' : '#1e293b', '#f8fafc');
      }
    }

    function draw() {
      c.fillStyle = '#090d16'; c.fillRect(0, 0, 960, 540);
      if (trans) {
        const p = clamp(trans.t, 0, 1);
        drawRoom(rooms[trans.from], -trans.dx * ROOM_W * p, -trans.dy * ROOM_H * p);
        drawRoom(rooms[trans.to], trans.dx * ROOM_W * (1 - p), trans.dy * ROOM_H * (1 - p));
      } else {
        drawRoom(curRoom(), 0, 0);
        // Placed bombs
        for (const bm of placedBombs) {
          c.fillStyle = Math.floor(bm.t * 10) % 2 ? '#ef4444' : '#1e293b';
          c.beginPath(); c.arc(bm.x, bm.y, 12, 0, TAU); c.fill();
          c.fillStyle = '#fde047'; c.beginPath(); c.arc(bm.x + 6, bm.y - 11, 4, 0, TAU); c.fill();
        }
        // Boomerang
        if (boom) {
          c.save(); c.translate(boom.x, boom.y); c.rotate(time * 22);
          c.strokeStyle = '#38bdf8'; c.lineWidth = 5;
          c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 1.25); c.stroke();
          c.restore();
        }
        // Hero
        if (!(pl.invul > 0 && Math.floor(time * 18) % 2)) {
          c.save(); c.translate(pl.x, pl.y);
          rr(c, -15, -16, 30, 32, 8, '#16a34a', '#052e16', 2); // green tunic
          c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -10, 10, 0, TAU); c.fill();
          c.fillStyle = '#22c55e'; c.beginPath(); c.moveTo(-10, -12); c.lineTo(10, -12); c.lineTo(-4, -26); c.fill(); // hero cap
          // Shield in front
          rr(c, pl.dirX * 14 - 5, pl.dirY * 14 - 6, 10, 12, 3, '#b45309', '#fde047', 1.5);
          // Sword slash arc
          if (pl.slashT > 0) {
            c.strokeStyle = '#fde047'; c.lineWidth = 6; c.lineCap = 'round';
            const a = Math.atan2(pl.dirY, pl.dirX);
            c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke();
          }
          c.restore();
        }
        // Projectiles
        for (const p of projs) {
          c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
        }
      }
      drawHUD();
      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.5), '#4ade80');
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'Space' || code === 'KeyZ') swordSlash();
        else if (code === 'KeyX' || code === 'KeyE') useSubItem();
        else if (code === 'KeyC' || code === 'Digit1' || code === 'Digit2') {
          subItem = code === 'Digit1' ? 0 : code === 'Digit2' ? 1 : 1 - subItem;
          g.fx('click');
        }
      },
      pointer(type, x, y, btn) {
        if (type !== 'down') return;
        if (y < HUD_H) {
          if (x >= 360 && x <= 488) { subItem = 1 - subItem; g.fx('click'); }
          return;
        }
        const dx = x - pl.x, dy = y - pl.y;
        if (Math.abs(dx) >= Math.abs(dy)) { pl.dirX = Math.sign(dx) || 1; pl.dirY = 0; }
        else { pl.dirX = 0; pl.dirY = Math.sign(dy) || 1; }
        if (btn === 2) useSubItem();
        else swordSlash();
      }
    };
  }

  registerGame({
    id: 'zelda',
    title: 'Relic Quest',
    cat: 'Action',
    counterpart: 'The Legend of Zelda',
    soundBank: 7,
    modes: ['Dungeon Quest', 'Hero Mode'],
    modeDetails: [
      'Explore an interconnected 3×3 dungeon map! Slash sword beams at full hearts, bomb cracked walls, push secret blocks, and claim the Golden Relic!',
      'Hero Mode: 3 Hearts, tougher enemies, and 1.5× score multiplier!'
    ],
    description: 'Top-down dungeon action-adventure! Room-by-room exploration, Sword Beams, Boomerang stun, Bomb secrets & Boss Chamber.',
    guide: '← ↑ ↓ → / WASD|Move & face Shield,Space / Z|Sword Slash (Beam at full ♥),X / E|Use Boomerang / Bomb,C / 1 / 2|Swap Sub-Item',
    mastery: [
      'At full Hearts, your Sword shoots golden Sword Beams! Bomb cracked walls and push marked statues to uncover hidden chests.',
      'Uncover a secret with a Bomb or Push-Block',
      'Collect 2 Dungeon Keys and defeat 12 monsters',
      'Defeat the Boss Guardian and claim the Golden Relic'
    ],
    playTips: 'Face enemy rocks and spears without swinging to block them automatically with your Shield! Swap to Bombs (C) when you spot a cracked wall or use the Boomerang to stun armored Darknuts.',
    aliases: 'zelda legend of zelda adventure dungeon sword boomerang heart containers top down rpg relic',
    controller: ['Space', 'KeyX', 'KeyC', 'Digit2'],
    create: createZelda,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, float, rr } = h;
      sky('#052e16', '#14532d', '#1e3a28', '#090d16');
      // Stone sanctuary tiles
      for (let x = 0; x < 600; x += 48) for (let y = 180; y < 320; y += 48) rr(c, x + 2, y + 2, 44, 44, 4, '#27272a66', '#ffffff14', 1);
      // Glowing Golden Triforce Relic pedestal
      glow(300, 128, 125, '#facc15cc');
      const rb = float * 6;
      path([300, 62 + rb, 342, 134 + rb, 258, 134 + rb], '#facc15');
      path([300, 98 + rb, 321, 134 + rb, 279, 134 + rb], '#fef08a');
      // Hero with emerald tunic, golden shield & glowing sword
      rr(c, 160, 182, 44, 58, 10, '#16a34a', '#052e16', 2);
      dot(182, 164, 17, '#fde68a');
      path([164, 158, 200, 158, 162, 132], '#22c55e');
      // Glowing sword blade
      path([202, 198, 278, 156, 286, 166, 210, 208], '#e0f2fe');
      // Heart container row top right
      for (let i = 0; i < 4; i++) {
        const hx = 432 + i * 36, hy = 38;
        dot(hx - 5, hy - 3, 7, '#ef4444'); dot(hx + 5, hy - 3, 7, '#ef4444');
        path([hx - 12, hy, hx + 12, hy, hx, hy + 13], '#ef4444');
      }
      for (let i = 0; i < 16; i++) sparkle(220 + (i * 23) % 160, 50 + (i * 37) % 120, 4, '#fef08a');
    }
  });
})();

// ============================================================================
// 6. NIGHT KEEP (Castlevania) — Gothic Whip Action, Candles & Vampire Lord
// ============================================================================
(() => {
  function createCastlevania(g) {
    const c = g.ctx;
    const bossHunt = g.mode === 1;

    let stage = bossHunt ? 2 : 0; // 0=Battlements, 1=Chandelier Hall, 2=Throne Room
    let camX = 0, score = 0, ended = false, time = 0;
    let candlesBroken = 0, kills = 0;
    let m0 = false, m1 = false, m2 = false;

    const STAGE_W = 2200;
    const pl = {
      x: 100, y: 390, vx: 0, vy: 0, facing: 1,
      hp: 16, maxHp: 16, hearts: 12, whipLvl: 1, subWpn: 'AXE', // AXE | DAGGER | WATER
      whipT: 0, whipHit: new Set(), subCd: 0, invul: 0, onGround: false, onStair: false, anim: 0
    };

    let platforms = [], stairs = [], candles = [], enemies = [], drops = [], subProjs = [], eProjs = [], flames = [];
    let boss = null;
    let banner = { text: '', sub: '', t: 0 };

    function addScore(n) { score += n; g.score(score); }

    function loadStage(idx) {
      stage = idx;
      camX = 0;
      platforms = []; stairs = []; candles = []; enemies = []; drops = []; subProjs = []; eProjs = []; flames = [];
      pl.x = bossHunt ? 140 : 90; pl.y = 400; pl.vx = 0; pl.vy = 0; pl.onStair = false; pl.invul = 1.0;

      if (idx < 2) {
        // Long Gothic corridor with staircases & upper balconies
        platforms.push({ x: -60, y: 464, w: STAGE_W + 200, h: 90, solid: true });
        platforms.push({ x: 340, y: 332, w: 320, h: 18, solid: false });
        platforms.push({ x: 920, y: 332, w: 360, h: 18, solid: false });
        platforms.push({ x: 1480, y: 332, w: 380, h: 18, solid: false });
        stairs.push({ x1: 240, y1: 464, x2: 372, y2: 332 });
        stairs.push({ x1: 820, y1: 464, x2: 952, y2: 332 });
        stairs.push({ x1: 1380, y1: 464, x2: 1512, y2: 332 });

        // Floating glowing candles
        const lootCycle = ['WHIP', 'HEART', 'AXE', 'HEART', 'WATER', 'MEAT', 'DAGGER', 'HEART', 'MONEY'];
        for (let i = 0; i < 9; i++) {
          candles.push({ x: 200 + i * 215, y: i % 2 ? 268 : 398, loot: lootCycle[i], alive: true });
        }
        // Enemies: Bats, Skeletons, Medusa Heads, Axe Knights
        for (let i = 0; i < 10; i++) {
          const ex = 400 + i * 175;
          const kind = i % 4 === 0 ? 'bat' : i % 4 === 1 ? 'skel' : i % 4 === 2 ? 'medusa' : 'knight';
          enemies.push({
            type: kind, x: ex, y: kind === 'bat' || kind === 'medusa' ? 220 + (i % 2) * 90 : 426,
            baseY: 220 + (i % 2) * 90, hp: kind === 'knight' ? 5 : kind === 'skel' ? 2 : 1,
            cd: rand(0.7, 1.8), hitT: 0, phase: rand(0, TAU), alive: true
          });
        }
        boss = null;
        banner = { text: idx === 0 ? 'STAGE 1 · MOONLIT BATTLEMENTS' : 'STAGE 2 · CHANDELIER HALL', sub: 'CRACK CANDLES FOR MORNING STAR & SUB-WEAPONS', t: 2.2 };
      } else {
        // Stage 2: Throne Room vs Vampire Lord!
        platforms.push({ x: -60, y: 464, w: 1100, h: 90, solid: true });
        platforms.push({ x: 140, y: 342, w: 180, h: 16, solid: false });
        platforms.push({ x: 640, y: 342, w: 180, h: 16, solid: false });
        candles.push({ x: 230, y: 280, loot: 'WATER', alive: true });
        candles.push({ x: 480, y: 380, loot: 'WHIP', alive: true });
        candles.push({ x: 730, y: 280, loot: 'AXE', alive: true });
        boss = {
          x: 760, y: 416, hp: 36, maxHp: 36, form: 1,
          state: 'appear', timer: 1.5, visible: true, hitT: 0, alive: true
        };
        banner = { text: 'THRONE ROOM · VAMPIRE LORD', sub: 'STRIKE HIS HEAD AS HIS CLOAK OPENS · USE HOLY WATER!', t: 2.3 };
      }
    }

    loadStage(bossHunt ? 2 : 0);

    function throwSub() {
      if (pl.subCd > 0 || pl.hearts <= 0) return;
      pl.hearts--; pl.subCd = 0.36;
      g.fx('shoot');
      if (pl.subWpn === 'AXE') {
        subProjs.push({ kind: 'AXE', x: pl.x, y: pl.y - 16, vx: pl.facing * 230, vy: -510, grav: 1120, dmg: 3.5, ttl: 2.0 });
      } else if (pl.subWpn === 'DAGGER') {
        subProjs.push({ kind: 'DAGGER', x: pl.x + pl.facing * 20, y: pl.y - 8, vx: pl.facing * 680, vy: 0, grav: 0, dmg: 2.2, ttl: 1.3 });
      } else {
        subProjs.push({ kind: 'WATER', x: pl.x + pl.facing * 16, y: pl.y - 10, vx: pl.facing * 250, vy: -240, grav: 920, dmg: 2.5, ttl: 1.6 });
      }
    }

    function hurtHero(dmg) {
      if (pl.invul > 0 || ended) return;
      pl.hp = Math.max(0, pl.hp - dmg);
      pl.invul = 1.2; pl.onStair = false;
      pl.vx = -pl.facing * 170; pl.vy = -240;
      g.fx('hit'); g.shake(6);
      if (pl.hp <= 0) {
        ended = true;
        g.over('CLAIMED BY THE NIGHT', `Stage ${stage + 1} · Monsters Vanquished ${kills}`);
      }
    }

    function hitTarget(obj, dmg, isBoss) {
      obj.hp -= dmg; obj.hitT = 0.1;
      g.fx('hit');
      if (obj.hp <= 0) {
        if (isBoss) {
          if (obj.form === 1) {
            obj.form = 2; obj.hp = 26; obj.maxHp = 26; obj.timer = 0.8;
            g.fx('boom'); g.shake(10); g.popup(480, 170, 'DEMON BAT TRANSFORMATION!', '#c084fc');
          } else {
            obj.alive = false; addScore(4000);
            if (!m2) { m2 = true; g.medal(2); }
            ended = true; g.fx('clear');
            g.over('VAMPIRE LORD VANQUISHED!', `Dawn Breaks Over Night Keep · ${kills} Monsters Slain`);
          }
        } else {
          obj.alive = false; kills++;
          addScore(obj.type === 'knight' ? 400 : 200);
          g.fx('boom'); g.burst(obj.x - camX, obj.y, '#c084fc', 16);
          if (kills >= 15 && !m1) { m1 = true; g.medal(1); }
        }
      }
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      if (banner.t > 0) banner.t -= dt;
      if (pl.invul > 0) pl.invul -= dt;
      if (pl.subCd > 0) pl.subCd -= dt;

      const left = g.down('ArrowLeft') || g.down('KeyA');
      const right = g.down('ArrowRight') || g.down('KeyD');
      const up = g.down('ArrowUp') || g.down('KeyW');
      const down = g.down('ArrowDown') || g.down('KeyS');
      const mx = Number(right) - Number(left);
      const my = Number(down) - Number(up);

      // Stair climbing check
      if (!pl.onStair && (up || down)) {
        for (const st of stairs) {
          if (pl.x >= st.x1 - 24 && pl.x <= st.x2 + 24 && pl.y >= st.y2 - 36 && pl.y <= st.y1 + 10) {
            pl.onStair = st; break;
          }
        }
      }

      if (pl.onStair) {
        const st = pl.onStair;
        const dir = up ? 1 : down ? -1 : mx;
        pl.x += dir * 135 * dt;
        const t = clamp((pl.x - st.x1) / (st.x2 - st.x1), 0, 1);
        pl.y = lerp(st.y1, st.y2, t) - 24;
        if (mx !== 0) pl.facing = mx;
        if (t <= 0.01 && down) pl.onStair = false;
        if (t >= 0.99 && up) pl.onStair = false;
      } else {
        if (pl.whipT <= 0) {
          if (mx !== 0) pl.facing = mx;
          pl.vx = pl.onGround ? mx * 195 : lerp(pl.vx, mx * 195, 0.08);
        } else if (pl.onGround) {
          pl.vx *= 0.7;
        }
        pl.vy += 1280 * dt;
        const prevB = pl.y + 24;
        pl.x += pl.vx * dt; pl.y += pl.vy * dt;
        const maxX = stage < 2 ? STAGE_W - 24 : 936;
        pl.x = clamp(pl.x, 24, maxX);
        pl.onGround = false;
        for (const pf of platforms) {
          if (pl.x + 12 > pf.x && pl.x - 12 < pf.x + pf.w && pl.vy >= 0 && prevB <= pf.y + 12 && pl.y + 24 >= pf.y) {
            pl.y = pf.y - 24; pl.vy = 0; pl.onGround = true;
          }
        }
      }

      if (Math.abs(pl.vx) > 20 && pl.onGround) pl.anim += dt * 11;
      camX = stage < 2 ? clamp(pl.x - 380, 0, STAGE_W - 960) : 0;

      // Stage exit portal
      if (stage < 2 && pl.x >= STAGE_W - 60) {
        addScore(1000); g.fx('clear'); loadStage(stage + 1); return;
      }

      // Active Chain Whip hitbox
      if (pl.whipT > 0) {
        pl.whipT -= dt;
        if (pl.whipT < 0.2 && pl.whipT > 0.04) {
          const reach = pl.whipLvl >= 2 ? 132 : 94;
          const wx1 = pl.facing > 0 ? pl.x : pl.x - reach;
          const wx2 = pl.facing > 0 ? pl.x + reach : pl.x;
          for (const cd of candles) {
            if (cd.alive && cd.x >= wx1 - 12 && cd.x <= wx2 + 12 && Math.abs(cd.y - (pl.y - 6)) < 36) {
              cd.alive = false; candlesBroken++;
              g.fx('tap'); g.burst(cd.x - camX, cd.y, '#fbbf24', 10);
              drops.push({ x: cd.x, y: cd.y, vy: -140, loot: cd.loot });
            }
          }
          for (const e of enemies) {
            if (e.alive && !pl.whipHit.has(e) && e.x >= wx1 - 16 && e.x <= wx2 + 16 && Math.abs(e.y - pl.y) < 40) {
              pl.whipHit.add(e); hitTarget(e, pl.whipLvl >= 2 ? 3 : 2, false);
            }
          }
          if (boss && boss.alive && boss.visible && !pl.whipHit.has(boss) && boss.x >= wx1 - 24 && boss.x <= wx2 + 24 && Math.abs(boss.y - pl.y) < 58) {
            pl.whipHit.add(boss); hitTarget(boss, pl.whipLvl >= 2 ? 3 : 2, true);
          }
        }
      }

      // Drops
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 640 * dt; d.y += d.vy * dt;
        for (const pf of platforms) {
          if (d.x > pf.x && d.x < pf.x + pf.w && d.vy > 0 && d.y + 10 >= pf.y && d.y < pf.y + 18) { d.y = pf.y - 10; d.vy = 0; }
        }
        if (dist2(pl.x, pl.y, d.x, d.y) < 34) {
          g.fx('score');
          if (d.loot === 'WHIP') {
            pl.whipLvl = 2; g.popup(pl.x - camX, pl.y - 30, 'MORNING STAR WHIP!', '#fde047'); addScore(400);
            if (candlesBroken >= 6 && !m0) { m0 = true; g.medal(0); }
          } else if (d.loot === 'HEART') { pl.hearts = Math.min(99, pl.hearts + 5); g.popup(pl.x - camX, pl.y - 26, '+5 HEARTS', '#fb7185'); }
          else if (d.loot === 'MEAT') { pl.hp = Math.min(pl.maxHp, pl.hp + 8); g.popup(pl.x - camX, pl.y - 26, 'WALL ROAST +HP!', '#4ade80'); }
          else if (d.loot === 'MONEY') { addScore(750); g.popup(pl.x - camX, pl.y - 26, '+750 GOLD', '#fde047'); }
          else { pl.subWpn = d.loot; pl.hearts += 3; g.popup(pl.x - camX, pl.y - 28, 'SUB: ' + d.loot, '#38bdf8'); }
          if (candlesBroken >= 6 && pl.whipLvl >= 2 && !m0) { m0 = true; g.medal(0); }
          drops.splice(i, 1);
        }
      }

      // Sub-Weapons & Holy Water Flames
      for (let i = subProjs.length - 1; i >= 0; i--) {
        const sp = subProjs[i];
        sp.vy += sp.grav * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.ttl -= dt;
        if (sp.kind === 'WATER' && sp.y >= 454) {
          flames.push({ x: sp.x, y: 454, t: 1.5, tick: 0 });
          g.fx('boom'); subProjs.splice(i, 1); continue;
        }
        if (sp.ttl <= 0) { subProjs.splice(i, 1); continue; }
        for (const e of enemies) {
          if (e.alive && dist2(sp.x, sp.y, e.x, e.y) < 28) {
            hitTarget(e, sp.dmg, false);
            if (sp.kind === 'DAGGER') { subProjs.splice(i, 1); break; }
          }
        }
        if (subProjs[i] && boss && boss.alive && boss.visible && dist2(sp.x, sp.y, boss.x, boss.y) < 36) {
          hitTarget(boss, sp.dmg, true);
          subProjs.splice(i, 1);
        }
      }
      for (let i = flames.length - 1; i >= 0; i--) {
        const fl = flames[i];
        fl.t -= dt; fl.tick -= dt;
        if (fl.tick <= 0) {
          fl.tick = 0.25;
          for (const e of enemies) if (e.alive && Math.abs(e.x - fl.x) < 34 && Math.abs(e.y - fl.y) < 50) hitTarget(e, 2, false);
          if (boss && boss.alive && boss.visible && Math.abs(boss.x - fl.x) < 42 && Math.abs(boss.y - fl.y) < 60) hitTarget(boss, 2, true);
        }
        if (fl.t <= 0) flames.splice(i, 1);
      }

      // Enemies AI
      for (const e of enemies) {
        if (!e.alive) continue;
        if (e.hitT > 0) e.hitT -= dt;
        if (Math.abs(e.x - pl.x) > 540) continue;
        e.phase += dt * 4;
        if (e.type === 'medusa') {
          e.x -= 130 * dt; e.y = e.baseY + Math.sin(e.phase) * 70;
        } else if (e.type === 'bat') {
          const a = Math.atan2(pl.y - e.y, pl.x - e.x);
          e.x += Math.cos(a) * 115 * dt; e.y += Math.sin(a) * 115 * dt;
        } else {
          const dir = pl.x < e.x ? -1 : 1;
          e.x += dir * (e.type === 'knight' ? 58 : 44) * dt;
          e.cd -= dt;
          if (e.cd <= 0) {
            e.cd = e.type === 'knight' ? 1.8 : 2.1;
            eProjs.push({ x: e.x, y: e.y - 12, vx: dir * 210, vy: -290, grav: 720, r: 7, col: '#e2e8f0' });
          }
        }
        if (dist2(pl.x, pl.y, e.x, e.y) < 28) hurtHero(2);
      }

      // Vampire Lord Boss AI
      if (boss && boss.alive) {
        if (boss.hitT > 0) boss.hitT -= dt;
        boss.timer -= dt;
        if (boss.form === 1) {
          if (boss.timer <= 0) {
            if (boss.state === 'appear') {
              // Fire 3-way Hellfire orbs!
              const dir = pl.x < boss.x ? -1 : 1;
              for (const vy of [-80, 0, 80]) {
                eProjs.push({ x: boss.x + dir * 24, y: boss.y - 10, vx: dir * 270, vy, grav: 0, r: 10, col: '#f97316' });
              }
              g.fx('shoot'); boss.state = 'vanish'; boss.timer = 0.85;
            } else if (boss.state === 'vanish') {
              boss.visible = false; boss.state = 'teleport'; boss.timer = 0.8;
            } else {
              boss.x = pl.x > 480 ? rand(140, 380) : rand(580, 820);
              boss.y = 416; boss.visible = true; boss.state = 'appear'; boss.timer = 1.35;
              g.fx('tap');
            }
          }
        } else {
          // Demon Bat Phase 2!
          const a = Math.atan2(pl.y - 60 - boss.y, pl.x - boss.x);
          boss.x = clamp(boss.x + Math.cos(a) * 145 * dt, 70, 890);
          boss.y = clamp(boss.y + Math.sin(a) * 115 * dt + Math.sin(time * 5) * 45 * dt, 130, 390);
          if (boss.timer <= 0) {
            boss.timer = 1.45;
            for (const off of [-0.25, 0, 0.25]) {
              eProjs.push({ x: boss.x, y: boss.y, vx: Math.cos(a + off) * 280, vy: Math.sin(a + off) * 280, grav: 0, r: 9, col: '#c084fc' });
            }
            g.fx('shoot');
          }
        }
        if (boss.visible && dist2(pl.x, pl.y, boss.x, boss.y) < 36) hurtHero(3);
      }

      for (let i = eProjs.length - 1; i >= 0; i--) {
        const ep = eProjs[i];
        ep.vy += ep.grav * dt; ep.x += ep.vx * dt; ep.y += ep.vy * dt;
        if (ep.x < camX - 40 || ep.x > camX + 1000 || ep.y > 560) { eProjs.splice(i, 1); continue; }
        if (dist2(pl.x, pl.y, ep.x, ep.y) < ep.r + 16) { hurtHero(2); eProjs.splice(i, 1); }
      }
    }

    function draw() {
      // Gothic moonlit sky & castle arches
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#070614'); bg.addColorStop(0.55, '#1e1036'); bg.addColorStop(1, '#2b132b');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Luminous Full Moon
      const moonX = 720 - camX * 0.08;
      c.fillStyle = 'rgba(254,249,195,0.14)'; c.beginPath(); c.arc(moonX, 145, 92, 0, TAU); c.fill();
      c.fillStyle = '#fef9c3'; c.beginPath(); c.arc(moonX, 145, 52, 0, TAU); c.fill();

      // Gothic Stained Glass Windows
      for (let i = 0; i < 8; i++) {
        const wx = 120 + i * 280 - camX * 0.5;
        if (wx < -120 || wx > 1060) continue;
        rr(c, wx, 130, 86, 175, 42, 'rgba(139,92,246,0.16)', 'rgba(196,181,253,0.28)', 2);
        c.strokeStyle = 'rgba(196,181,253,0.2)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(wx + 43, 130); c.lineTo(wx + 43, 305); c.moveTo(wx, 218); c.lineTo(wx + 86, 218); c.stroke();
      }

      // Stone Floors & Balconies
      for (const pf of platforms) {
        const sx = pf.x - camX;
        if (sx + pf.w < -40 || sx > 1000) continue;
        c.fillStyle = '#27272a'; c.fillRect(sx, pf.y, pf.w, pf.h);
        c.fillStyle = '#52525b'; c.fillRect(sx, pf.y, pf.w, 6);
        c.strokeStyle = '#18181b'; c.lineWidth = 2;
        const bh = Math.min(22, Math.max(8, pf.h - 6));
        for (let bx = 0; bx < pf.w; bx += 42) c.strokeRect(sx + bx, pf.y + 6, Math.min(42, pf.w - bx), bh);
      }

      // Diagonal Staircases
      for (const st of stairs) {
        c.strokeStyle = '#a1a1aa'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(st.x1 - camX, st.y1); c.lineTo(st.x2 - camX, st.y2); c.stroke();
        for (let k = 0; k < 8; k++) {
          const sx = lerp(st.x1, st.x2, k / 8) - camX, sy = lerp(st.y1, st.y2, k / 8);
          c.fillStyle = '#71717a'; c.fillRect(sx - 8, sy, 16, 6);
        }
      }

      // Exit Door (stages 0 & 1)
      if (stage < 2) {
        const dx = STAGE_W - 64 - camX;
        rr(c, dx, 368, 48, 96, 22, '#4c1d95', '#fde047', 3);
        txt(c, '→', dx + 24, 416, 28, '#fde047');
      }

      // Floating Candles
      for (const cd of candles) {
        if (!cd.alive) continue;
        const sx = cd.x - camX;
        c.fillStyle = '#e5e7eb'; c.fillRect(sx - 4, cd.y, 8, 16);
        c.fillStyle = '#f97316'; c.beginPath(); c.arc(sx, cd.y - 5 + Math.sin(time * 22 + sx) * 2, 7, 0, TAU); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(sx, cd.y - 4, 3.5, 0, TAU); c.fill();
      }

      // Drops
      for (const d of drops) {
        const sx = d.x - camX;
        if (d.loot === 'HEART') drawHeartShape(c, sx, d.y, 9, '#fb7185');
        else {
          rr(c, sx - 13, d.y - 10, 26, 20, 5, '#1e293b', '#fde047', 1.8);
          txt(c, d.loot.slice(0, 1), sx, d.y + 1, 13, '#fde047', 'center', 900);
        }
      }

      // Holy Water Flames
      for (const fl of flames) {
        const sx = fl.x - camX;
        const h = 38 + Math.sin(time * 30) * 10;
        c.fillStyle = 'rgba(56,189,248,0.82)';
        c.beginPath(); c.moveTo(sx - 22, fl.y); c.quadraticCurveTo(sx, fl.y - h * 1.5, sx + 22, fl.y); c.fill();
        c.fillStyle = '#e0f2fe';
        c.beginPath(); c.moveTo(sx - 10, fl.y); c.quadraticCurveTo(sx, fl.y - h, sx + 10, fl.y); c.fill();
      }

      // Enemies
      for (const e of enemies) {
        if (!e.alive) continue;
        const sx = e.x - camX;
        if (sx < -40 || sx > 1000) continue;
        c.fillStyle = e.hitT > 0 ? '#ffffff' : (e.type === 'knight' ? '#64748b' : e.type === 'skel' ? '#f8fafc' : e.type === 'medusa' ? '#22c55e' : '#7e22ce');
        if (e.type === 'bat' || e.type === 'medusa') {
          c.beginPath(); c.arc(sx, e.y, 15, 0, TAU); c.fill();
          c.fillStyle = '#ef4444'; c.fillRect(sx - 6, e.y - 4, 4, 4); c.fillRect(sx + 2, e.y - 4, 4, 4);
        } else {
          rr(c, sx - 13, e.y - 20, 26, 40, 5, c.fillStyle, '#090d16', 2);
          c.fillStyle = '#ef4444'; c.fillRect(sx - 6, e.y - 12, 12, 5);
        }
      }

      // Vampire Lord Boss
      if (boss && boss.alive && boss.visible) {
        c.save(); c.translate(boss.x, boss.y);
        if (boss.form === 1) {
          c.fillStyle = boss.hitT > 0 ? '#ffffff' : '#18181b';
          c.beginPath(); c.moveTo(-26, 36); c.lineTo(-18, -32); c.lineTo(18, -32); c.lineTo(26, 36); c.closePath(); c.fill();
          c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(-16, -24); c.lineTo(0, 12); c.lineTo(16, -24); c.fill();
          c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(0, -36, 13, 0, TAU); c.fill();
          c.fillStyle = '#ef4444'; c.fillRect(-6, -39, 4, 4); c.fillRect(2, -39, 4, 4);
        } else {
          const flap = Math.sin(time * 14) * 18;
          c.fillStyle = boss.hitT > 0 ? '#ffffff' : '#581c87';
          c.beginPath(); c.moveTo(0, -18); c.lineTo(-68, -22 + flap); c.lineTo(-36, 20); c.lineTo(0, 12); c.lineTo(36, 20); c.lineTo(68, -22 + flap); c.closePath(); c.fill();
          c.fillStyle = '#fde047'; c.fillRect(-10, -8, 6, 6); c.fillRect(4, -8, 6, 6);
        }
        c.restore();
      }

      // Belmont Hunter & Chain Whip
      if (!(pl.invul > 0 && Math.floor(time * 18) % 2)) {
        const sx = pl.x - camX;
        c.save(); c.translate(sx, pl.y);
        rr(c, -12, -16, 24, 38, 6, '#92400e', '#fde68a', 1.5);
        c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -22, 9, 0, TAU); c.fill();
        c.fillStyle = '#78350f'; c.fillRect(-9, -28, 18, 5);
        // Whip crack!
        if (pl.whipT > 0) {
          const extend = pl.whipT < 0.2 ? 1 : -0.35;
          const len = (pl.whipLvl >= 2 ? 132 : 94) * extend;
          c.strokeStyle = pl.whipLvl >= 2 ? '#fde047' : '#d97706';
          c.lineWidth = pl.whipLvl >= 2 ? 5 : 4;
          c.beginPath(); c.moveTo(pl.facing * 8, -6); c.lineTo(pl.facing * len, -6); c.stroke();
          if (pl.whipLvl >= 2 && extend > 0) {
            c.fillStyle = '#fef08a'; c.beginPath(); c.arc(pl.facing * len, -6, 8, 0, TAU); c.fill();
          }
        }
        c.restore();
      }

      // Projectiles
      for (const sp of subProjs) {
        const sx = sp.x - camX;
        c.save(); c.translate(sx, sp.y);
        if (sp.kind === 'AXE') { c.rotate(time * 16); rr(c, -11, -7, 22, 14, 4, '#e2e8f0', '#94a3b8', 2); }
        else if (sp.kind === 'DAGGER') { c.fillStyle = '#e0f2fe'; c.fillRect(-12, -3, 24, 6); }
        else { c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); }
        c.restore();
      }
      for (const ep of eProjs) {
        c.fillStyle = ep.col; c.beginPath(); c.arc(ep.x - camX, ep.y, ep.r, 0, TAU); c.fill();
      }

      // Classic Castlevania Top HUD
      c.fillStyle = 'rgba(9,6,18,0.9)'; c.fillRect(0, 0, 960, 62);
      txt(c, 'PLAYER', 24, 20, 12, '#fca5a5', 'left', 800);
      for (let i = 0; i < pl.maxHp; i++) {
        c.fillStyle = i < pl.hp ? '#ef4444' : '#334155';
        c.fillRect(92 + i * 11, 13, 8, 14);
      }
      txt(c, 'ENEMY', 24, 44, 12, '#fde047', 'left', 800);
      const bPips = boss && boss.alive ? Math.ceil((boss.hp / boss.maxHp) * 16) : 0;
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i < bPips ? '#facc15' : '#1e293b';
        c.fillRect(92 + i * 11, 37, 8, 14);
      }
      // Sub-Weapon Box
      rr(c, 316, 10, 122, 42, 8, '#1e1b4b', '#fb7185', 2);
      txt(c, `X · ${pl.subWpn}`, 377, 32, 14, '#fde047', 'center', 900);
      txt(c, `♥ ${pl.hearts}`, 488, 32, 18, '#fb7185', 'center', 900);
      txt(c, pl.whipLvl >= 2 ? 'MORNING STAR' : 'LEATHER WHIP', 650, 32, 14, '#fde047', 'center', 800);
      txt(c, `STAGE 0${stage + 1}`, 860, 32, 16, '#c4b5fd', 'center', 900);

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.5), '#c084fc');
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'Space' || code === 'KeyZ') {
          if (pl.whipT <= 0) { pl.whipT = 0.28; pl.whipHit.clear(); g.fx('shoot'); }
        } else if (code === 'KeyX' || code === 'KeyC') {
          throwSub();
        } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'ShiftLeft') {
          if (!pl.onStair && pl.onGround) { pl.vy = -530; pl.onGround = false; g.fx('jump'); }
        }
      },
      pointer(type, x, y) {
        if (type !== 'down') return;
        if (x >= 316 && x <= 438 && y <= 56) { throwSub(); return; }
        if (y < 220 && pl.onGround) { pl.vy = -530; pl.onGround = false; g.fx('jump'); }
        else if (pl.whipT <= 0) { pl.whipT = 0.28; pl.whipHit.clear(); g.fx('shoot'); }
      }
    };
  }

  registerGame({
    id: 'castlevania',
    title: 'Night Keep',
    cat: 'Action',
    counterpart: 'Castlevania',
    soundBank: 7,
    modes: ['Moonlight Castle', 'Boss Hunt'],
    modeDetails: [
      'Storm moonlit castle battlements & chandelier halls! Crack floating candles for the Morning Star Whip & Sub-Weapons and defeat the Vampire Lord!',
      'Boss Hunt: leap straight into the Throne Room against the Vampire Lord & his Demon Bat final form!'
    ],
    description: 'Gothic castle whip action! Smash candles for Morning Star & Sub-Weapons (Axe, Dagger, Holy Water) and slay the Vampire Lord.',
    guide: '← → / A D|Walk,↑ / W / Shift|Jump or Climb Stairs,Space / Z|Crack Chain Whip,X / C|Throw Sub-Weapon',
    mastery: [
      'Smash floating candles for Hearts, Holy Water, and the golden Morning Star Whip upgrade!',
      'Smash 6 candles and upgrade to the Morning Star Whip',
      'Vanquish 15 monsters across the castle halls',
      'Defeat the Vampire Lord and escape Night Keep'
    ],
    playTips: 'Holy Water creates a lingering blue flame pillar that deals rapid damage to armored Knights and the Vampire Lord right when he teleports in!',
    aliases: 'castlevania gothic vampire whip castle dracula belmont platformer action retro',
    controller: ['Space', 'ArrowUp', 'KeyX'],
    create: createCastlevania,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, stars, float, rr } = h;
      sky('#070614', '#1e1036', '#4c1d95', '#18181b');
      stars(32);
      // Giant Full Moon
      glow(430, 108, 115, '#fef08a99');
      dot(430, 108, 56, '#fef9c3');
      // Gothic spires silhouette
      path([320, 260, 360, 110, 390, 200, 440, 88, 480, 200, 530, 125, 575, 260], '#0f0a1e');
      // Castle bridge floor
      rect(0, 254, 600, 66, '#27272a');
      rect(0, 254, 600, 6, '#71717a');
      // Hunter cracking glowing golden chain whip!
      rr(c, 108, 178, 34, 72, 7, '#92400e', '#fde68a', 2);
      dot(125, 162, 13, '#fde68a');
      path([140, 198, 240, 186 + float * 5, 340, 196, 412, 184], '#fde047', 6);
      dot(414, 184, 12, '#fef08a');
      // Vampire Lord glowing eyes in cloak on right
      path([445, 254, 466, 152, 514, 152, 536, 254], '#18181b');
      dot(482, 162, 4, '#ef4444'); dot(498, 162, 4, '#ef4444');
    }
  });
})();

// ============================================================================
// 7. STAR TRENCH (Star Fox 64) — 3D Perspective Rail Shooter + Barrel Roll
// ============================================================================
(() => {
  function createStarTrench(g) {
    const c = g.ctx;
    const asteroidMode = g.mode === 1;

    let time = 0, distZ = 0, score = 0, ended = false;
    let m0 = false, m1 = false, m2 = false;
    let speed = 340, boostFuel = 100;
    let laserLvl = 1; // 1=Single Twin, 2=Hyper Blue Twin
    let bombs = 3;

    // Arwing state in normalized 3D flight box x:[-240..240], y:[-145..135]
    const ship = {
      x: 0, y: 15, vx: 0, vy: 0, bank: 0, pitch: 0,
      hp: 100, maxHp: 100, rollT: 0, rollDir: 1, invul: 0,
      fireCd: 0, chargeT: 0, wasFire: false, lockTarget: null,
      lastTapKey: '', lastTapT: 0
    };

    const FOCAL = 460;
    const CX = 480, CY = 250;
    const proj3D = (x, y, z) => {
      const s = FOCAL / Math.max(40, z);
      return { sx: CX + x * s, sy: CY + y * s, s };
    };

    let enemies = [], lasers = [], eBolts = [], rings = [], obstacles = [], explosions = [];
    let spawnCd = 0.6, ringCd = 3.2, obsCd = 1.6;
    let boss = null, bossEntered = false;
    let pointerAim = null, pointerFire = false;
    let banner = { text: asteroidMode ? 'ASTEROID ACE · ENDLESS' : 'CORNERIA TRENCH · LAUNCH!', sub: 'HOLD SPACE FOR LOCK-ON TORPEDO · SHIFT FOR BARREL ROLL', t: 2.3 };

    const stars = Array.from({ length: 75 }, () => ({ x: rand(-620, 620), y: rand(-340, 220), z: rand(80, 1400) }));

    function addScore(n) {
      score += n; g.score(score);
      if (asteroidMode && score >= 4500 && !m2) { m2 = true; g.medal(2); }
    }

    function triggerBarrelRoll(dir = 1) {
      if (ship.rollT > 0) return;
      ship.rollT = 0.52; ship.rollDir = dir;
      g.fx('jump'); g.note?.(69, 0.12, 'triangle', 0.14);
    }

    function fireLaser(charged) {
      if (charged && ship.lockTarget && ship.lockTarget.hp > 0) {
        lasers.push({ x: ship.x, y: ship.y, z: 120, vx: 0, vy: 0, vz: 1050, homing: ship.lockTarget, splash: true, dmg: 12, col: '#4ade80', r: 16 });
        g.fx('boom'); g.popup(480, 170, 'LOCK-ON TORPEDO!', '#4ade80');
        ship.lockTarget = null;
        return;
      }
      if (ship.fireCd > 0) return;
      ship.fireCd = 0.13;
      const aimX = ship.x + ship.vx * 0.25, aimY = ship.y + ship.vy * 0.2;
      const col = laserLvl >= 2 ? '#38bdf8' : '#4ade80';
      const dmg = laserLvl >= 2 ? 3.5 : 2.2;
      for (const side of [-24, 24]) {
        lasers.push({ x: ship.x + side, y: ship.y + 6, z: 120, vx: (aimX - ship.x) * 0.6, vy: (aimY - ship.y) * 0.6, vz: 1320, homing: null, splash: false, dmg, col, r: 7 });
      }
      g.fx('shoot');
    }

    function hurtShip(dmg) {
      if (ship.invul > 0 || ended) return;
      ship.hp = Math.max(0, ship.hp - dmg);
      ship.invul = 0.65;
      g.fx('hit'); g.shake(7); g.flash?.('#ef4444', 0.28);
      if (ship.hp <= 0) {
        ended = true;
        g.over('ARWING DOWN!', `Distance ${Math.round(distZ / 10)}m · Final Score ${score}`);
      }
    }

    function spawnEnemyWave() {
      const count = asteroidMode ? rInt(2, 4) : rInt(2, 3);
      const baseX = rand(-150, 150), baseY = rand(-95, 75);
      for (let i = 0; i < count; i++) {
        enemies.push({
          kind: asteroidMode && gameRoll() < 0.4 ? 'ace' : 'fighter',
          x: clamp(baseX + (i - 1) * 75, -230, 230),
          y: clamp(baseY + (i % 2 ? -35 : 35), -130, 110),
          z: 1450 + i * 110,
          vx: rand(-55, 55), vy: rand(-35, 35),
          hp: asteroidMode ? 6 : 4, cd: rand(0.9, 1.9), hitT: 0
        });
      }
    }

    function spawnBoss() {
      bossEntered = true;
      boss = {
        x: 0, y: -25, z: 760, phase: 0, hitT: 0, alive: true,
        coreHp: 56, coreMax: 56, cd: 1.2,
        gens: [
          { ox: -145, oy: -48, hp: 14 }, { ox: 145, oy: -48, hp: 14 },
          { ox: -115, oy: 56, hp: 14 }, { ox: 115, oy: 56, hp: 14 }
        ]
      };
      banner = { text: 'WARNING · DREADNOUGHT CORE', sub: 'DESTROY THE 4 GENERATORS & CENTRAL REACTOR!', t: 2.3 };
      g.fx('boom'); g.shake(8);
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      if (banner.t > 0) banner.t -= dt;
      if (ship.invul > 0) ship.invul -= dt;
      if (ship.fireCd > 0) ship.fireCd -= dt;
      if (ship.rollT > 0) ship.rollT = Math.max(0, ship.rollT - dt);

      // Boost & Brake
      const boosting = (g.down('KeyE') || g.down('KeyC')) && boostFuel > 4;
      const braking = (g.down('KeyQ') || g.down('KeyZ')) && boostFuel > 4;
      if (boosting) { speed = lerp(speed, 620, 0.15); boostFuel = Math.max(0, boostFuel - dt * 42); }
      else if (braking) { speed = lerp(speed, 170, 0.15); boostFuel = Math.max(0, boostFuel - dt * 34); }
      else { speed = lerp(speed, asteroidMode ? 420 : 340, 0.08); boostFuel = Math.min(100, boostFuel + dt * 22); }
      distZ += speed * dt;

      // Steer Arwing
      let mx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      let my = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (pointerAim) {
        mx = clamp((pointerAim.x - CX) / 170 - ship.x / 230, -1, 1);
        my = clamp((pointerAim.y - CY) / 115 - ship.y / 140, -1, 1);
      }
      ship.vx = lerp(ship.vx, mx * 290, 0.22);
      ship.vy = lerp(ship.vy, my * 235, 0.22);
      ship.x = clamp(ship.x + ship.vx * dt, -235, 235);
      ship.y = clamp(ship.y + ship.vy * dt, -135, 125);
      ship.bank = lerp(ship.bank, mx * 0.45, 0.18);
      ship.pitch = lerp(ship.pitch, my * 0.25, 0.18);

      // Fire & Charge Lock-On Torpedo
      const fireHeld = g.down('Space') || pointerFire;
      if (fireHeld) {
        if (!ship.wasFire) fireLaser(false);
        ship.chargeT += dt;
        if (ship.chargeT >= 0.42) {
          // Acquire closest enemy near crosshair!
          let best = null, bestD = 175;
          for (const e of enemies) {
            if (e.hp <= 0 || e.z < 180 || e.z > 1300) continue;
            const d = dist2(e.x, e.y, ship.x, ship.y);
            if (d < bestD) { bestD = d; best = e; }
          }
          if (!best && boss && boss.alive && dist2(boss.x, boss.y, ship.x, ship.y) < 220) best = boss;
          if (best && best !== ship.lockTarget) { ship.lockTarget = best; g.fx('tap'); }
        }
      } else if (ship.wasFire) {
        if (ship.chargeT >= 0.45 && ship.lockTarget) fireLaser(true);
        ship.chargeT = 0; ship.lockTarget = null;
      }
      ship.wasFire = fireHeld;

      // Stars scroll
      for (const s of stars) {
        s.z -= speed * dt * 1.4;
        if (s.z < 40) { s.z = 1400; s.x = rand(-620, 620); s.y = rand(-340, 220); }
      }

      // Trigger Boss at distZ >= 8500 in Trench mode
      if (!asteroidMode && !bossEntered && distZ >= 8500) spawnBoss();

      // Spawners
      if (!bossEntered || asteroidMode) {
        spawnCd -= dt;
        if (spawnCd <= 0) { spawnCd = asteroidMode ? rand(1.4, 2.3) : rand(1.9, 2.9); spawnEnemyWave(); }
        obsCd -= dt;
        if (obsCd <= 0) {
          obsCd = asteroidMode ? rand(0.65, 1.2) : rand(1.2, 2.1);
          obstacles.push({
            kind: asteroidMode ? 'rock' : 'pillar',
            x: rand(-210, 210), y: asteroidMode ? rand(-120, 110) : 45, z: 1500,
            r: asteroidMode ? rand(30, 54) : 34
          });
        }
      }
      ringCd -= dt;
      if (ringCd <= 0) {
        ringCd = 5.4;
        rings.push({ x: rand(-145, 145), y: rand(-80, 70), z: 1500, r: 54, taken: false });
      }

      // Obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.z -= speed * dt * 1.45;
        if (ob.z < 155 && ob.z > 85) {
          const hit = ob.kind === 'pillar' ? (Math.abs(ob.x - ship.x) < ob.r + 18 && ship.y > -75) : (dist2(ob.x, ob.y, ship.x, ship.y) < ob.r + 18);
          if (hit) hurtShip(16);
        }
        if (ob.z < 35) obstacles.splice(i, 1);
      }

      // Gold Rings (Repair Shield + Laser Upgrade!)
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.z -= speed * dt * 1.3;
        if (!rg.taken && rg.z < 150 && rg.z > 80 && dist2(rg.x, rg.y, ship.x, ship.y) < rg.r + 16) {
          rg.taken = true;
          ship.hp = Math.min(ship.maxHp, ship.hp + 25);
          laserLvl = 2;
          addScore(300);
          g.fx('clear'); g.popup(480, 160, 'SHIELD +25 · HYPER LASERS!', '#fde047');
        }
        if (rg.z < 35) rings.splice(i, 1);
      }

      // Enemies
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.hitT > 0) e.hitT -= dt;
        e.z -= (speed * 0.72) * dt;
        e.x = clamp(e.x + e.vx * dt, -240, 240);
        e.y = clamp(e.y + e.vy * dt, -135, 120);
        e.cd -= dt;
        if (e.cd <= 0 && e.z > 320 && e.z < 1200) {
          e.cd = e.kind === 'ace' ? 1.15 : 1.65;
          const dz = e.z - 120;
          const tFlight = dz / 640;
          eBolts.push({ x: e.x, y: e.y, z: e.z, vx: (ship.x - e.x) / tFlight, vy: (ship.y - e.y) / tFlight, vz: -640, col: '#fb7185' });
        }
        if (e.z < 145 && e.z > 85 && dist2(e.x, e.y, ship.x, ship.y) < 38) { hurtShip(15); e.hp = 0; }
        if (e.hp <= 0 || e.z < 40) enemies.splice(i, 1);
      }

      // Dreadnought Core Boss AI
      if (boss && boss.alive) {
        boss.phase += dt;
        if (boss.hitT > 0) boss.hitT -= dt;
        boss.x = Math.sin(boss.phase * 0.9) * 85;
        boss.y = -20 + Math.cos(boss.phase * 1.2) * 35;
        boss.cd -= dt;
        if (boss.cd <= 0) {
          boss.cd = 1.05;
          for (const gn of boss.gens) {
            if (gn.hp <= 0) continue;
            const gx = boss.x + gn.ox, gy = boss.y + gn.oy;
            const tf = (boss.z - 120) / 620;
            eBolts.push({ x: gx, y: gy, z: boss.z, vx: (ship.x - gx) / tf, vy: (ship.y - gy) / tf, vz: -620, col: '#f97316' });
          }
          g.fx('shoot');
        }
      }

      // Player Lasers & Homing Torpedoes
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        if (l.homing && (l.homing.hp > 0 || l.homing.alive)) {
          l.x = lerp(l.x, l.homing.x, dt * 8);
          l.y = lerp(l.y, l.homing.y, dt * 8);
        } else {
          l.x += l.vx * dt; l.y += l.vy * dt;
        }
        l.z += l.vz * dt;
        if (l.z > 1600) { lasers.splice(i, 1); continue; }
        let hit = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (Math.abs(l.z - e.z) < 95 && dist2(l.x, l.y, e.x, e.y) < (l.splash ? 82 : 42)) {
            if (l.splash) {
              let multi = 0;
              for (const e2 of enemies) {
                if (e2.hp > 0 && Math.abs(e2.z - e.z) < 220 && dist2(e2.x, e2.y, e.x, e.y) < 165) {
                  e2.hp -= l.dmg; e2.hitT = 0.12;
                  if (e2.hp <= 0) { multi++; explosions.push({ x: e2.x, y: e2.y, z: e2.z, r: 44, t: 0.4 }); }
                }
              }
              addScore(250 * Math.max(1, multi) + (multi > 1 ? multi * 150 : 0));
              if (multi >= 2 && !m1) { m1 = true; g.medal(1); }
              if (multi >= 2) g.popup(480, 150, `HIT +${multi} MULTI-KILL!`, '#4ade80');
              g.fx('boom'); g.shake(6);
            } else {
              e.hp -= l.dmg; e.hitT = 0.1;
              if (e.hp <= 0) {
                explosions.push({ x: e.x, y: e.y, z: e.z, r: 34, t: 0.35 });
                addScore(200); g.fx('boom');
              } else g.fx('hit');
            }
            hit = true; break;
          }
        }
        // Hit Boss
        if (!hit && boss && boss.alive && Math.abs(l.z - boss.z) < 95) {
          for (const gn of boss.gens) {
            if (gn.hp > 0 && dist2(l.x, l.y, boss.x + gn.ox, boss.y + gn.oy) < 42) {
              gn.hp -= l.dmg; hit = true; g.fx('hit');
              if (gn.hp <= 0) { explosions.push({ x: boss.x + gn.ox, y: boss.y + gn.oy, z: boss.z, r: 52, t: 0.5 }); addScore(500); g.fx('boom'); g.shake(5); }
              break;
            }
          }
          if (!hit && dist2(l.x, l.y, boss.x, boss.y) < 58) {
            const shieldUp = boss.gens.some(gn => gn.hp > 0);
            boss.coreHp -= shieldUp ? l.dmg * 0.4 : l.dmg;
            boss.hitT = 0.1; hit = true; g.fx('hit');
            if (boss.coreHp <= 0) {
              boss.alive = false; addScore(3500);
              if (!m2) { m2 = true; g.medal(2); }
              ended = true; g.fx('clear'); g.shake(12);
              g.over('DREADNOUGHT DESTROYED!', `Mission Accomplished · Corneria Saved!`);
            }
          }
        }
        if (hit) lasers.splice(i, 1);
      }

      // Enemy plasma bolts — BARREL ROLL DEFLECTS THEM!
      for (let i = eBolts.length - 1; i >= 0; i--) {
        const b = eBolts[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        if (b.z < 145 && b.z > 80 && dist2(b.x, b.y, ship.x, ship.y) < 38) {
          if (ship.rollT > 0) {
            // Deflect!
            b.vz = 1100; b.vx = -b.vx * 1.3; b.vy = -b.vy * 1.3; b.col = '#38bdf8';
            addScore(150);
            if (!m0) { m0 = true; g.medal(0); }
            g.fx('clear'); g.popup(480, 340, 'BARREL ROLL DEFLECT! +150', '#38bdf8');
            eBolts.splice(i, 1); continue;
          } else {
            hurtShip(12); eBolts.splice(i, 1); continue;
          }
        }
        if (b.z < 30 || b.z > 1600) eBolts.splice(i, 1);
      }

      for (let i = explosions.length - 1; i >= 0; i--) {
        explosions[i].t -= dt;
        if (explosions[i].t <= 0) explosions.splice(i, 1);
      }
    }

    function drawArwing() {
      const p = proj3D(ship.x * 0.88, ship.y * 0.78 + 52, 155);
      c.save();
      c.translate(p.sx, p.sy);
      const spin = ship.rollT > 0 ? (1 - ship.rollT / 0.52) * TAU * ship.rollDir : ship.bank;
      c.rotate(spin);
      // Barrel roll cyan shield ring!
      if (ship.rollT > 0) {
        c.strokeStyle = 'rgba(56,189,248,0.85)'; c.lineWidth = 4;
        c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.stroke();
      }
      // Left & Right Swept Polygonal Wings
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(0, -24); c.lineTo(-68, 16); c.lineTo(-16, 8); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(0, -24); c.lineTo(68, 16); c.lineTo(16, 8); c.closePath(); c.fill();
      // Blue Wing Accent Fins
      c.fillStyle = '#2563eb';
      c.beginPath(); c.moveTo(-14, -8); c.lineTo(-34, 18); c.lineTo(-12, 10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(14, -8); c.lineTo(34, 18); c.lineTo(12, 10); c.closePath(); c.fill();
      // Central Hull & Cockpit
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.moveTo(0, -34); c.lineTo(-15, 14); c.lineTo(0, 8); c.lineTo(15, 14); c.closePath(); c.fill();
      c.fillStyle = '#0ea5e9';
      c.beginPath(); c.moveTo(0, -18); c.lineTo(-7, 2); c.lineTo(7, 2); c.closePath(); c.fill();
      // Glowing Twin Thrusters
      const flame = 12 + Math.sin(time * 40) * 5;
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.arc(-7, 14, 5, 0, TAU); c.arc(7, 14, 5, 0, TAU); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(0, 15, flame * 0.42, 0, TAU); c.fill();
      c.restore();
    }

    function draw() {
      // Deep Space / Corneria Horizon Sky
      const bg = c.createLinearGradient(0, 0, 0, 540);
      if (asteroidMode) {
        bg.addColorStop(0, '#040611'); bg.addColorStop(0.6, '#140b2e'); bg.addColorStop(1, '#090d16');
      } else {
        bg.addColorStop(0, '#071024'); bg.addColorStop(0.45, '#1e3a8a'); bg.addColorStop(0.55, '#c2410c'); bg.addColorStop(1, '#292524');
      }
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Stars
      c.fillStyle = '#e0f2fe';
      for (const s of stars) {
        const p = proj3D(s.x, s.y, s.z);
        c.fillRect(p.sx, p.sy, Math.max(1.5, p.s * 3), Math.max(1.5, p.s * 3));
      }

      // 3D Perspective Trench Floor & Canyon Walls!
      if (!asteroidMode) {
        c.strokeStyle = 'rgba(251,146,60,0.45)'; c.lineWidth = 2;
        const step = 180;
        const offZ = distZ % step;
        for (let z = 1400 - offZ; z >= 100; z -= step) {
          const fl = proj3D(-280, 145, z), fr = proj3D(280, 145, z);
          const tl = proj3D(-320, -145, z), tr = proj3D(320, -145, z);
          c.beginPath(); c.moveTo(fl.sx, fl.sy); c.lineTo(fr.sx, fr.sy); c.stroke();
          c.strokeStyle = 'rgba(56,189,248,0.25)';
          c.beginPath(); c.moveTo(fl.sx, fl.sy); c.lineTo(tl.sx, tl.sy); c.moveTo(fr.sx, fr.sy); c.lineTo(tr.sx, tr.sy); c.stroke();
          c.strokeStyle = 'rgba(251,146,60,0.45)';
        }
        // Longitudinal rails
        for (const gx of [-280, -140, 0, 140, 280]) {
          const a = proj3D(gx, 145, 1400), b = proj3D(gx, 145, 90);
          c.beginPath(); c.moveTo(a.sx, a.sy); c.lineTo(b.sx, b.sy); c.stroke();
        }
      }

      // Obstacles
      for (const ob of obstacles) {
        const p = proj3D(ob.x, ob.y, ob.z);
        const rrPx = ob.r * p.s;
        if (ob.kind === 'pillar') {
          const base = proj3D(ob.x, 145, ob.z);
          c.fillStyle = '#475569'; c.fillRect(p.sx - rrPx, p.sy - rrPx * 2, rrPx * 2, base.sy - (p.sy - rrPx * 2));
          c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.strokeRect(p.sx - rrPx, p.sy - rrPx * 2, rrPx * 2, base.sy - (p.sy - rrPx * 2));
        } else {
          c.fillStyle = '#57534e'; c.beginPath(); c.arc(p.sx, p.sy, rrPx, 0, TAU); c.fill();
          c.strokeStyle = '#a8a29e'; c.lineWidth = 2; c.stroke();
        }
      }

      // Gold Supply Rings
      for (const rg of rings) {
        if (rg.taken) continue;
        const p = proj3D(rg.x, rg.y, rg.z);
        c.strokeStyle = '#fde047'; c.lineWidth = Math.max(2, 6 * p.s);
        c.beginPath(); c.arc(p.sx, p.sy, rg.r * p.s, 0, TAU); c.stroke();
      }

      // Boss Dreadnought Core
      if (boss && boss.alive) {
        const bp = proj3D(boss.x, boss.y, boss.z);
        const bw = 340 * bp.s, bh = 160 * bp.s;
        // Main polygonal dreadnought hull
        c.fillStyle = boss.hitT > 0 ? '#ffffff' : '#1e293b';
        c.beginPath();
        c.moveTo(bp.sx - bw * 0.55, bp.sy); c.lineTo(bp.sx - bw * 0.3, bp.sy - bh * 0.55);
        c.lineTo(bp.sx + bw * 0.3, bp.sy - bh * 0.55); c.lineTo(bp.sx + bw * 0.55, bp.sy);
        c.lineTo(bp.sx + bw * 0.3, bp.sy + bh * 0.55); c.lineTo(bp.sx - bw * 0.3, bp.sy + bh * 0.55);
        c.closePath(); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 2.5; c.stroke();
        // Central Core
        c.fillStyle = '#ef4444'; c.beginPath(); c.arc(bp.sx, bp.sy, 42 * bp.s, 0, TAU); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(bp.sx, bp.sy, 18 * bp.s, 0, TAU); c.fill();
        // 4 Shield Generators
        for (const gn of boss.gens) {
          if (gn.hp <= 0) continue;
          const gp = proj3D(boss.x + gn.ox, boss.y + gn.oy, boss.z);
          c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(gp.sx, gp.sy, 22 * gp.s, 0, TAU); c.fill();
        }
        hudKit(c).panel(300, 14, 360, 32, 10);
        txt(c, 'DREADNOUGHT', 370, 30, 12, '#fca5a5', 'center', 800);
        hudKit(c).bar(440, 22, 206, 16, boss.coreHp / boss.coreMax, '#ef4444');
      }

      // Enemy Polygonal Fighters
      for (const e of enemies) {
        const p = proj3D(e.x, e.y, e.z);
        const sz = 28 * p.s;
        c.fillStyle = e.hitT > 0 ? '#ffffff' : (e.kind === 'ace' ? '#a855f7' : '#ef4444');
        c.beginPath(); c.moveTo(p.sx, p.sy + sz * 0.7); c.lineTo(p.sx - sz * 1.4, p.sy - sz * 0.4); c.lineTo(p.sx, p.sy - sz * 0.15); c.lineTo(p.sx + sz * 1.4, p.sy - sz * 0.4); c.closePath(); c.fill();
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(p.sx, p.sy, sz * 0.25, 0, TAU); c.fill();
      }

      // Lock-On Reticle Diamond!
      if (ship.lockTarget && (ship.lockTarget.hp > 0 || ship.lockTarget.alive)) {
        const lp = proj3D(ship.lockTarget.x, ship.lockTarget.y, ship.lockTarget.z);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3;
        c.save(); c.translate(lp.sx, lp.sy); c.rotate(Math.PI / 4 + time * 4);
        c.strokeRect(-20, -20, 40, 40); c.restore();
        txt(c, 'LOCK ON!', lp.sx, lp.sy - 34, 13, '#4ade80', 'center', 900);
      }

      // Dual Aiming Reticles (Near & Far)
      const rFar = proj3D(ship.x + ship.vx * 0.28, ship.y + ship.vy * 0.24, 520);
      const rNear = proj3D(ship.x + ship.vx * 0.14, ship.y + ship.vy * 0.12, 280);
      c.strokeStyle = ship.chargeT >= 0.42 ? '#4ade80' : 'rgba(74,222,128,0.75)'; c.lineWidth = 2;
      c.strokeRect(rFar.sx - 12, rFar.sy - 12, 24, 24);
      c.strokeStyle = 'rgba(56,189,248,0.65)';
      c.strokeRect(rNear.sx - 18, rNear.sy - 18, 36, 36);

      // Lasers & Enemy Bolts & Explosions
      for (const l of lasers) {
        const p = proj3D(l.x, l.y, l.z);
        c.fillStyle = l.col; c.beginPath(); c.arc(p.sx, p.sy, Math.max(3, l.r * p.s), 0, TAU); c.fill();
      }
      for (const b of eBolts) {
        const p = proj3D(b.x, b.y, b.z);
        c.fillStyle = b.col; c.beginPath(); c.arc(p.sx, p.sy, Math.max(4, 12 * p.s), 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(p.sx, p.sy, Math.max(2, 5 * p.s), 0, TAU); c.fill();
      }
      for (const ex of explosions) {
        const p = proj3D(ex.x, ex.y, ex.z);
        c.fillStyle = `rgba(251,146,60,${clamp(ex.t * 2.5, 0, 1).toFixed(2)})`;
        c.beginPath(); c.arc(p.sx, p.sy, ex.r * p.s * (1.6 - ex.t), 0, TAU); c.fill();
      }

      drawArwing();

      // Star Fox HUD
      hudKit(c).panel(14, 480, 230, 46, 12);
      txt(c, 'SHIELD', 54, 503, 12, '#38bdf8', 'center', 800);
      hudKit(c).bar(90, 495, 140, 16, ship.hp / ship.maxHp, ship.hp > 35 ? '#22c55e' : '#ef4444');
      hudKit(c).panel(716, 480, 230, 46, 12);
      txt(c, 'BOOST', 754, 503, 12, '#fde047', 'center', 800);
      hudKit(c).bar(790, 495, 140, 16, boostFuel / 100, '#f59e0b');
      hudKit(c).pill(790, 14, 154, 34, `DIST ${Math.round(distZ / 10)}m`, '#38bdf8');

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.4), '#38bdf8');
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') triggerBarrelRoll(1);
        else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowRight' || code === 'KeyD') {
          // Double-tap left/right for iconic Barrel Roll!
          if (ship.lastTapKey === code && time - ship.lastTapT < 0.28) {
            triggerBarrelRoll(code === 'ArrowLeft' || code === 'KeyA' ? -1 : 1);
            ship.lastTapKey = '';
          } else {
            ship.lastTapKey = code; ship.lastTapT = time;
          }
        }
      },
      pointer(type, x, y, btn) {
        if (type === 'down') {
          if (btn === 2) { triggerBarrelRoll(1); return; }
          pointerAim = { x, y }; pointerFire = true;
        } else if (type === 'move' && pointerAim) {
          pointerAim = { x, y };
        } else if (type === 'up') {
          pointerFire = false; pointerAim = null;
        }
      }
    };
  }

  registerGame({
    id: 'missile3d',
    title: 'Star Trench',
    cat: 'Action',
    counterpart: 'Star Fox 64',
    soundBank: 2,
    modes: ['Corneria Trench', 'Asteroid Ace'],
    modeDetails: [
      'Blast down the 3D Corneria canyon trench! Barrel Roll to deflect plasma, fly through Gold Rings, and destroy the Dreadnought Core!',
      'Asteroid Ace: endless deep-space asteroid field & elite rival fighters!'
    ],
    description: '3D perspective rail shooter! Pilot a polygonal Arwing with Lock-On Homing Torpedoes, Barrel Roll deflections, Boost/Brake & Dreadnought Boss.',
    guide: 'WASD / Arrows / Drag|Steer Arwing,Space / Hold Click|Twin Lasers · Hold for Lock-On Torpedo,Shift / X / Double-Tap ←→|Barrel Roll Deflect,E / C|Boost,Q / Z|Brake',
    mastery: [
      'Do a Barrel Roll (Shift/X or double-tap Left/Right) to deflect enemy plasma bolts! Hold Space to lock on and splash fighter groups.',
      'Deflect an enemy plasma bolt with a Barrel Roll',
      'Score a multi-kill with a Charged Lock-On Torpedo',
      'Destroy the Dreadnought Core (or 4,500+ pts in Asteroid Ace)'
    ],
    playTips: 'Fly through spinning Gold Rings to repair 25% Shield and upgrade to Hyper Blue Twin Lasers. Against the Dreadnought, knock out the 4 blue Shield Generators first so the central core takes full damage!',
    aliases: 'star fox starfox rail shooter 3d arwing barrel roll space trench asteroid flight laser',
    controller: ['Space', 'KeyX', 'KeyE', 'KeyQ'],
    create: createStarTrench,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, stars, float, rr } = h;
      sky('#04081a', '#1e3a8a', '#c2410c', '#292524');
      stars(36);
      // 3D trench perspective lines
      for (let i = -3; i <= 3; i++) path([300, 145, 300 + i * 110, 320], '#fb923c66', 2);
      for (let y = 165; y < 320; y += 28) path([0, y, 600, y], '#38bdf844', 1.5);
      // Dreadnought silhouette in distance
      path([210, 118, 250, 86, 350, 86, 390, 118, 350, 146, 250, 146], '#1e293b');
      glow(300, 116, 48, '#ef4444cc'); dot(300, 116, 16, '#fef08a');
      // Twin cyan laser beams
      path([246, 224, 286, 126], '#4ade80', 5);
      path([354, 224, 314, 126], '#4ade80', 5);
      // Sleek Polygonal Arwing in foreground
      const ay = 226 + float * 5;
      path([300, ay - 44, 195, ay + 24, 276, ay + 8], '#e2e8f0');
      path([300, ay - 44, 405, ay + 24, 324, ay + 8], '#e2e8f0');
      path([280, ay - 12, 246, ay + 28, 286, ay + 12], '#2563eb');
      path([320, ay - 12, 354, ay + 28, 314, ay + 12], '#2563eb');
      path([300, ay - 52, 276, ay + 18, 300, ay + 8, 324, ay + 18], '#f8fafc');
      path([300, ay - 26, 289, ay + 2, 311, ay + 2], '#38bdf8');
      glow(300, ay + 22, 36, '#38bdf8dd');
      // Green target lock diamond
      rr(c, 280, 96, 40, 40, 4, null, '#4ade80', 3);
    }
  });
})();

// ============================================================================
// 8. CRITTER WARFARE (Worms) — True Destructible 2D Terrain + 5 Weapons + 2P
// ============================================================================
(() => {
  function createWorms(g) {
    const c = g.ctx;
    const suddenDeath = g.mode === 1;
    const is2P = g.mode === 2;

    const W = 960, H = 540;
    const GW = 480, GH = 270; // 2px resolution true destructible bitmap!
    const mask = new Uint8Array(GW * GH);

    // Offscreen terrain canvas so craters carve smoothly with charred rims
    const terrCv = document.createElement('canvas');
    terrCv.width = W; terrCv.height = H;
    const tc = terrCv.getContext('2d');

    let waterY = 502;
    let wind = rand(-140, 140);
    let score = 0, ended = false, time = 0;
    let m0 = false, m1 = false, m2 = false;
    let turnDmg = 0;

    // Build lush multi-peak island archipelago
    function generateIsland() {
      mask.fill(0);
      tc.clearRect(0, 0, W, H);
      const peaks = [
        { x: 165, h: 175, w: 135 },
        { x: 380, h: 215, w: 155 },
        { x: 585, h: 195, w: 150 },
        { x: 795, h: 170, w: 130 }
      ];
      const heights = new Float32Array(GW);
      for (let gx = 0; gx < GW; gx++) {
        const wx = gx * 2;
        let y = 555;
        for (const pk of peaks) {
          const d = (wx - pk.x) / pk.w;
          if (Math.abs(d) < 1.35) {
            const mound = Math.cos(clamp(d / 1.35, -1, 1) * Math.PI * 0.5);
            y = Math.min(y, 498 - mound * mound * pk.h);
          }
        }
        // Subtle organic ridge ripples
        y += Math.sin(wx * 0.032) * 8 + Math.cos(wx * 0.075) * 4;
        heights[gx] = clamp(y, 185, 545);
        const startGy = Math.floor(heights[gx] / 2);
        for (let gy = startGy; gy < GH; gy++) mask[gy * GW + gx] = 1;
      }
      // Paint rich soil + rock strata + emerald grass topsoil onto offscreen canvas
      const soilG = tc.createLinearGradient(0, 200, 0, 540);
      soilG.addColorStop(0, '#784828'); soilG.addColorStop(0.55, '#57331c'); soilG.addColorStop(1, '#3b2112');
      tc.fillStyle = soilG;
      tc.beginPath(); tc.moveTo(0, H);
      for (let gx = 0; gx < GW; gx++) tc.lineTo(gx * 2, heights[gx]);
      tc.lineTo(W, H); tc.closePath(); tc.fill();
      // Grass crust
      tc.strokeStyle = '#22c55e'; tc.lineWidth = 10; tc.lineJoin = 'round';
      tc.beginPath();
      for (let gx = 0; gx < GW; gx++) {
        if (gx === 0) tc.moveTo(0, heights[0] + 3);
        else tc.lineTo(gx * 2, heights[gx] + 3);
      }
      tc.stroke();
      tc.strokeStyle = '#86efac'; tc.lineWidth = 3; tc.stroke();
    }

    function isSolid(wx, wy) {
      const gx = Math.floor(wx / 2), gy = Math.floor(wy / 2);
      if (gx < 0 || gx >= GW || gy < 0) return false;
      if (gy >= GH) return false;
      return mask[gy * GW + gx] === 1;
    }

    function carveCrater(wx, wy, r) {
      const gr = Math.ceil(r / 2), cx = Math.floor(wx / 2), cy = Math.floor(wy / 2);
      for (let dy = -gr; dy <= gr; dy++) {
        for (let dx = -gr; dx <= gr; dx++) {
          if (dx * dx + dy * dy <= gr * gr) {
            const gx = cx + dx, gy = cy + dy;
            if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) mask[gy * GW + gx] = 0;
          }
        }
      }
      tc.save();
      tc.globalCompositeOperation = 'source-atop';
      tc.fillStyle = '#1c1917';
      tc.beginPath(); tc.arc(wx, wy, r + 5, 0, TAU); tc.fill();
      tc.globalCompositeOperation = 'destination-out';
      tc.beginPath(); tc.arc(wx, wy, r, 0, TAU); tc.fill();
      tc.restore();
    }

    generateIsland();

    function dropY(wx) {
      for (let y = 120; y < waterY - 12; y += 2) {
        if (isSolid(wx, y)) return y - 13;
      }
      return 260;
    }

    const NAMES_B = ['PIP', 'NIBBLES', 'CAPTAIN'];
    const NAMES_R = ['BRUTUS', 'SPIKE', 'VIPER'];
    const critters = [];
    const spawnXs = [130, 355, 560, 215, 430, 785];
    for (let i = 0; i < 6; i++) {
      const team = i < 3 ? 0 : 1;
      const x = spawnXs[i];
      critters.push({
        id: i, team, name: team === 0 ? NAMES_B[i] : NAMES_R[i - 3],
        x, y: dropY(x), vx: 0, vy: 0, facing: team === 0 ? 1 : -1,
        hp: suddenDeath ? 25 : 100, alive: true, onGround: false
      });
    }

    const WEAPONS = [
      { id: 1, name: 'BAZOOKA', short: '1 BAZ', wind: true, dmg: 45, rad: 42 },
      { id: 2, name: 'GRENADE', short: '2 GRN', wind: false, dmg: 42, rad: 40 },
      { id: 3, name: 'SHOTGUN', short: '3 SHT', wind: false, dmg: 24, rad: 16 },
      { id: 4, name: 'AIRSTRIKE', short: '4 AIR', wind: false, dmg: 32, rad: 34 },
      { id: 5, name: 'DYNAMITE', short: '5 DYN', wind: false, dmg: 65, rad: 58 }
    ];

    let curTeam = 0;
    let teamTurnIdx = [0, 0];
    let activeCritter = critters[0];
    let selWpn = 0; // 0..4
    let aimAng = -0.5;
    let power = 0, charging = false;
    let turnState = 'aim'; // 'aim' | 'proj' | 'post'
    let turnTimer = 22, postTimer = 0, shotgunShots = 0;
    let teamStock = [{ air: 1, dyn: 2 }, { air: 1, dyn: 2 }];
    let projs = [], booms = [], splashes = [], crates = [];
    let aiThinkT = 0;
    let banner = { text: 'BLUE SQUAD TURN!', sub: 'A/D WALK · W/S AIM · HOLD SPACE TO FIRE', t: 2.0 };

    function addScore(n) { score += n; g.score(score); }

    function explode(x, y, rad, maxDmg, srcTeam) {
      carveCrater(x, y, rad);
      booms.push({ x, y, r: rad * 1.25, t: 0.42 });
      g.fx('boom'); g.shake(Math.min(11, rad * 0.2)); g.burst(x, y, '#fb923c', 22);
      for (const cr of critters) {
        if (!cr.alive) continue;
        const d = dist2(x, y, cr.x, cr.y);
        if (d < rad + 26) {
          const pct = clamp(1 - d / (rad + 28), 0.15, 1);
          const dmg = Math.round(maxDmg * pct);
          cr.hp = Math.max(0, cr.hp - dmg);
          const ang = Math.atan2(cr.y - y - 16, cr.x - x);
          cr.vx += Math.cos(ang) * (240 + rad * 3) * pct;
          cr.vy += Math.sin(ang) * (240 + rad * 3) * pct - 90;
          cr.onGround = false;
          g.popup(cr.x, cr.y - 26, '-' + dmg, '#fb7185');
          if (srcTeam === 0 && cr.team === 1) {
            turnDmg += dmg; addScore(dmg * 12);
            if (turnDmg >= 50 && !m1) { m1 = true; g.medal(1); }
          }
          if (cr.hp <= 0) {
            cr.alive = false;
            g.popup(cr.x, cr.y - 42, cr.name + ' KO!', '#fde047');
            if (cr.team === 1) addScore(400);
          }
        }
      }
    }

    function nextTurn() {
      // Check win condition first
      const blueAlive = critters.filter(cr => cr.team === 0 && cr.alive);
      const redAlive = critters.filter(cr => cr.team === 1 && cr.alive);
      if (!blueAlive.length || !redAlive.length) {
        ended = true;
        if (blueAlive.length > 0) {
          addScore(1500 + blueAlive.length * 400);
          if (blueAlive.length >= 2 && !m2) { m2 = true; g.medal(2); }
          g.fx('clear');
          g.over(is2P ? 'BLUE SQUAD VICTORY!' : 'ISLAND CONQUERED!', `${blueAlive.length} Critters Survived!`);
        } else {
          g.over(is2P ? 'RED SQUAD VICTORY!' : 'SQUAD WIPED OUT', `Red Squad claimed the island!`);
        }
        return;
      }

      curTeam = 1 - curTeam;
      const pool = curTeam === 0 ? blueAlive : redAlive;
      teamTurnIdx[curTeam] = (teamTurnIdx[curTeam] + 1) % pool.length;
      activeCritter = pool[teamTurnIdx[curTeam]];
      wind = rand(-150, 150);
      if (suddenDeath) waterY = Math.max(360, waterY - 22);
      else waterY = Math.max(430, waterY - 3);
      turnState = 'aim'; turnTimer = 22; power = 0; charging = false; shotgunShots = 0; turnDmg = 0;
      selWpn = 0;
      aimAng = activeCritter.facing > 0 ? -0.45 : -Math.PI + 0.45;
      aiThinkT = 0.9;
      // Chance to drop parachute medkit crate
      if (crates.length < 2 && gameRoll() < 0.38) {
        crates.push({ x: rand(120, 840), y: 40, vy: 48, landed: false });
      }
      banner = { text: `${curTeam === 0 ? 'BLUE' : 'RED'} TURN · ${activeCritter.name}`, sub: `WIND ${Math.abs(Math.round(wind))} ${wind >= 0 ? '→' : '←'}`, t: 1.5 };
    }

    function fireWeapon(pwr, targetX) {
      const cr = activeCritter;
      const wpn = WEAPONS[selWpn];
      const spd = 240 + pwr * 580;
      if (wpn.id === 1) { // Bazooka
        projs.push({ kind: 'baz', x: cr.x + Math.cos(aimAng) * 16, y: cr.y - 6 + Math.sin(aimAng) * 16, vx: Math.cos(aimAng) * spd, vy: Math.sin(aimAng) * spd, team: cr.team, fuse: 5 });
        g.fx('shoot'); turnState = 'proj';
      } else if (wpn.id === 2) { // Bouncing 3s Grenade
        projs.push({ kind: 'grn', x: cr.x + Math.cos(aimAng) * 16, y: cr.y - 6 + Math.sin(aimAng) * 16, vx: Math.cos(aimAng) * spd * 0.85, vy: Math.sin(aimAng) * spd * 0.85, team: cr.team, fuse: 3.0 });
        g.fx('shoot'); turnState = 'proj';
      } else if (wpn.id === 3) { // Double-shot Shotgun!
        let hx = cr.x, hy = cr.y - 6;
        for (let step = 1; step < 420; step += 4) {
          hx = cr.x + Math.cos(aimAng) * step; hy = cr.y - 6 + Math.sin(aimAng) * step;
          const hitC = critters.find(o => o !== cr && o.alive && dist2(hx, hy, o.x, o.y) < 16);
          if (hitC || isSolid(hx, hy)) break;
        }
        explode(hx, hy, 18, 25, cr.team);
        shotgunShots++;
        if (shotgunShots >= 2) { turnState = 'post'; postTimer = 1.4; }
      } else if (wpn.id === 4) { // Precision Airstrike!
        if (teamStock[cr.team].air <= 0) { g.fx('tap'); return; }
        teamStock[cr.team].air--;
        const tx = targetX ?? (cr.x + cr.facing * 260);
        for (let k = -2; k <= 2; k++) {
          projs.push({ kind: 'air', x: clamp(tx + k * 34, 40, 920), y: 20 - Math.abs(k) * 18, vx: cr.facing * 55, vy: 140, team: cr.team, fuse: 6 });
        }
        g.fx('boom'); g.popup(tx, 90, 'AIRSTRIKE INBOUND!', '#fde047');
        if (cr.team === 0 && !m1) { m1 = true; g.medal(1); }
        turnState = 'proj';
      } else if (wpn.id === 5) { // Dynamite!
        if (teamStock[cr.team].dyn <= 0) { g.fx('tap'); return; }
        teamStock[cr.team].dyn--;
        projs.push({ kind: 'dyn', x: cr.x + cr.facing * 14, y: cr.y, vx: 0, vy: 0, team: cr.team, fuse: 3.6 });
        g.fx('click'); g.popup(cr.x, cr.y - 30, 'DYNAMITE! RUN!', '#ef4444');
        turnState = 'post'; postTimer = 4.2;
      }
    }

    function runAI(dt) {
      aiThinkT -= dt;
      if (aiThinkT > 0) return;
      const cr = activeCritter;
      const targets = critters.filter(o => o.team === 0 && o.alive);
      if (!targets.length) { turnState = 'post'; postTimer = 0.5; return; }
      const tgt = targets.reduce((best, o) => dist2(cr.x, cr.y, o.x, o.y) < dist2(cr.x, cr.y, best.x, best.y) ? o : best, targets[0]);
      const dx = tgt.x - cr.x, dy = tgt.y - cr.y;
      cr.facing = dx >= 0 ? 1 : -1;
      if (teamStock[1].air > 0 && Math.abs(dx) > 220 && gameRoll() < 0.35) {
        selWpn = 3; fireWeapon(0.5, tgt.x); return;
      }
      selWpn = gameRoll() < 0.35 ? 1 : 0; // Bazooka or Grenade
      // Estimate ballistic launch angle + wind compensation
      const flightT = clamp(Math.abs(dx) / 360, 0.55, 1.85);
      const wComp = selWpn === 0 ? wind * 0.5 * flightT : 0;
      const vxNeed = (dx - wComp) / flightT + rand(-24, 24);
      const vyNeed = (dy - 0.5 * 440 * flightT * flightT) / flightT + rand(-22, 22);
      aimAng = Math.atan2(vyNeed, vxNeed);
      const spd = Math.hypot(vxNeed, vyNeed);
      const pwr = clamp((spd - 240) / 580, 0.15, 0.98);
      fireWeapon(pwr);
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      if (banner.t > 0) banner.t -= dt;

      // Update critters physics on true bitmap terrain
      for (const cr of critters) {
        if (!cr.alive) continue;
        cr.vy += 680 * dt;
        const nx = clamp(cr.x + cr.vx * dt, 16, W - 16);
        // Climb gentle slopes up to 8px
        if (Math.abs(cr.vx) > 2 && cr.onGround) {
          let climbed = false;
          for (let stepY = 0; stepY >= -8; stepY -= 2) {
            if (!isSolid(nx, cr.y + 10 + stepY)) { cr.x = nx; cr.y += stepY; climbed = true; break; }
          }
          if (!climbed) cr.vx = 0;
        } else {
          if (!isSolid(nx, cr.y)) cr.x = nx;
          else cr.vx *= -0.35;
        }
        const ny = cr.y + cr.vy * dt;
        if (cr.vy >= 0 && isSolid(cr.x, ny + 12)) {
          while (isSolid(cr.x, cr.y + 11)) cr.y -= 2;
          cr.vy = 0; cr.onGround = true; cr.vx *= 0.65;
        } else if (cr.vy < 0 && isSolid(cr.x, ny - 10)) {
          cr.vy = 0;
        } else {
          cr.y = ny; cr.onGround = false;
        }
        // Drowned in rising ocean water!
        if (cr.y + 8 >= waterY) {
          cr.alive = false;
          splashes.push({ x: cr.x, y: waterY, t: 0.65 });
          g.fx('boom'); g.popup(cr.x, waterY - 30, 'SPLASH! ' + cr.name + ' DROWNED!', '#38bdf8');
          if (cr.team === 1) {
            addScore(600);
            if (!m0) { m0 = true; g.medal(0); }
          }
        }
      }

      // Parachute Crates
      for (let i = crates.length - 1; i >= 0; i--) {
        const kt = crates[i];
        if (!kt.landed) {
          kt.y += kt.vy * dt;
          if (isSolid(kt.x, kt.y + 12)) kt.landed = true;
          if (kt.y > waterY) { crates.splice(i, 1); continue; }
        }
        let picked = false;
        for (const cr of critters) {
          if (cr.alive && dist2(cr.x, cr.y, kt.x, kt.y) < 24) {
            cr.hp = Math.min(100, cr.hp + 25);
            g.fx('clear'); g.popup(cr.x, cr.y - 26, '+25 HP CRATE!', '#4ade80');
            picked = true; break;
          }
        }
        if (picked) crates.splice(i, 1);
      }

      // Human controls during 'aim' or post-dynamite retreat
      const humanTurn = is2P || curTeam === 0;
      if (activeCritter && activeCritter.alive && humanTurn && (turnState === 'aim' || (turnState === 'post' && projs.some(p => p.kind === 'dyn')))) {
        const mx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
        if (mx !== 0 && activeCritter.onGround && !charging) {
          activeCritter.vx = mx * 92;
          if (mx !== activeCritter.facing) {
            activeCritter.facing = mx;
            aimAng = Math.PI - aimAng;
          }
        }
        if (turnState === 'aim') {
          const aimDelta = (Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'))) * activeCritter.facing;
          if (aimDelta !== 0) aimAng += aimDelta * 1.9 * dt;
          if (g.down('Space') && (selWpn === 0 || selWpn === 1)) {
            charging = true;
            power = Math.min(1, power + dt * 0.95);
            if (power >= 1) { charging = false; fireWeapon(1); }
          } else if (charging) {
            charging = false; fireWeapon(Math.max(0.15, power));
          }
        }
      }

      if (turnState === 'aim') {
        if (!humanTurn) {
          runAI(dt);
        } else {
          turnTimer -= dt;
          if (turnTimer <= 0) { turnState = 'post'; postTimer = 0.8; }
        }
      }

      // Projectiles update
      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.fuse -= dt;
        if (p.kind === 'baz') p.vx += wind * dt;
        if (p.kind !== 'dyn') { p.vy += 440 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        else { if (!isSolid(p.x, p.y + 10)) p.y += 140 * dt; }

        if (p.y > waterY + 8 || p.x < -30 || p.x > W + 30) {
          splashes.push({ x: clamp(p.x, 20, W - 20), y: waterY, t: 0.45 });
          projs.splice(i, 1); continue;
        }
        if (p.kind === 'grn') {
          if (isSolid(p.x, p.y + 5)) { p.vy = -Math.abs(p.vy) * 0.56; p.vx *= 0.72; p.y -= 4; g.fx('tap'); }
          if (isSolid(p.x + Math.sign(p.vx) * 5, p.y)) { p.vx = -p.vx * 0.6; g.fx('tap'); }
          if (p.fuse <= 0) { explode(p.x, p.y, 40, 42, p.team); projs.splice(i, 1); }
        } else if (p.kind === 'dyn') {
          if (p.fuse <= 0) { explode(p.x, p.y, 58, 65, p.team); projs.splice(i, 1); }
        } else {
          // Bazooka & Airstrike detonate on impact!
          const hitCrit = critters.some(cr => cr.alive && dist2(p.x, p.y, cr.x, cr.y) < 16 && (p.fuse < 4.88 || cr !== activeCritter));
          if (hitCrit || isSolid(p.x, p.y)) {
            explode(p.x, p.y, p.kind === 'air' ? 34 : 42, p.kind === 'air' ? 32 : 45, p.team);
            projs.splice(i, 1);
          }
        }
      }

      if (turnState === 'proj' && projs.length === 0) { turnState = 'post'; postTimer = 1.4; }
      if (turnState === 'post') {
        postTimer -= dt;
        if (postTimer <= 0 && projs.length === 0) nextTurn();
      }

      for (let i = booms.length - 1; i >= 0; i--) { booms[i].t -= dt; if (booms[i].t <= 0) booms.splice(i, 1); }
      for (let i = splashes.length - 1; i >= 0; i--) { splashes[i].t -= dt; if (splashes[i].t <= 0) splashes.splice(i, 1); }
    }

    function draw() {
      // Bright Island Sky
      const sg = c.createLinearGradient(0, 0, 0, H);
      sg.addColorStop(0, '#0284c7'); sg.addColorStop(0.55, '#38bdf8'); sg.addColorStop(1, '#bae6fd');
      c.fillStyle = sg; c.fillRect(0, 0, W, H);

      // Wind-drifting clouds
      c.fillStyle = 'rgba(255,255,255,0.52)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 210 + time * wind * 0.45) % 1160 + 1160) % 1160 - 100;
        const cy = 62 + (i % 3) * 34;
        c.beginPath(); c.ellipse(cx, cy, 52, 16, 0, 0, TAU); c.fill();
      }

      // Draw True Destructible Island Canvas
      c.drawImage(terrCv, 0, 0);

      // Parachute Crates
      for (const kt of crates) {
        if (!kt.landed) {
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(kt.x - 14, kt.y - 24); c.lineTo(kt.x, kt.y - 6); c.moveTo(kt.x + 14, kt.y - 24); c.lineTo(kt.x, kt.y - 6); c.stroke();
          c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(kt.x, kt.y - 22, 16, Math.PI, TAU); c.fill();
        }
        rr(c, kt.x - 10, kt.y - 10, 20, 20, 4, '#f8fafc', '#16a34a', 2);
        c.fillStyle = '#ef4444'; c.fillRect(kt.x - 2, kt.y - 6, 4, 12); c.fillRect(kt.x - 6, kt.y - 2, 12, 4);
      }

      // Critters
      for (const cr of critters) {
        if (!cr.alive) continue;
        const isAct = cr === activeCritter && turnState === 'aim';
        const bodyCol = cr.team === 0 ? '#38bdf8' : '#fb7185';
        const rimCol = cr.team === 0 ? '#0369a1' : '#be123c';
        c.save(); c.translate(cr.x, cr.y);
        rr(c, -9, -12, 18, 22, 9, bodyCol, rimCol, 2);
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cr.facing * 4, -5, 4, 0, TAU); c.fill();
        c.fillStyle = '#090d16'; c.beginPath(); c.arc(cr.facing * 5, -5, 2, 0, TAU); c.fill();
        // HP tag
        rr(c, -18, -32, 36, 15, 5, 'rgba(9,13,22,0.82)', bodyCol, 1.2);
        txt(c, String(cr.hp), 0, -24, 11, '#ffffff', 'center', 800);
        // Active aiming crosshair & power charge bar
        if (isAct && (is2P || curTeam === 0)) {
          const ax = Math.cos(aimAng) * 44, ay = -6 + Math.sin(aimAng) * 44;
          c.strokeStyle = '#fde047'; c.lineWidth = 2;
          c.beginPath(); c.arc(ax, ay, 7, 0, TAU); c.stroke();
          if (selWpn === 2) { // Shotgun laser sight
            c.strokeStyle = 'rgba(239,68,68,0.55)'; c.setLineDash([4, 4]);
            c.beginPath(); c.moveTo(0, -6); c.lineTo(Math.cos(aimAng) * 260, -6 + Math.sin(aimAng) * 260); c.stroke();
            c.setLineDash([]);
          }
          if (charging) {
            rr(c, -22, 16, 44, 7, 3, '#090d16');
            rr(c, -21, 17, 42 * power, 5, 2, power > 0.7 ? '#ef4444' : '#fde047');
          }
        }
        c.restore();
      }

      // Projectiles & Fuse Countdown
      for (const p of projs) {
        c.fillStyle = p.kind === 'grn' ? '#22c55e' : p.kind === 'dyn' ? '#ef4444' : '#1e293b';
        c.beginPath(); c.arc(p.x, p.y, 6, 0, TAU); c.fill();
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(p.x, p.y, 2.5, 0, TAU); c.fill();
        if (p.kind === 'grn' || p.kind === 'dyn') {
          txt(c, String(Math.ceil(p.fuse)), p.x, p.y - 16, 14, '#fef08a', 'center', 900);
        }
      }

      // Explosions
      for (const ex of booms) {
        c.fillStyle = `rgba(251,146,60,${clamp(ex.t * 2.4, 0, 1).toFixed(2)})`;
        c.beginPath(); c.arc(ex.x, ex.y, ex.r * (1.2 - ex.t), 0, TAU); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(ex.x, ex.y, ex.r * 0.45, 0, TAU); c.fill();
      }

      // Translucent Rising Ocean Water
      c.fillStyle = 'rgba(2,132,199,0.72)';
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) c.lineTo(x, waterY + Math.sin(x * 0.04 + time * 4) * 4);
      c.lineTo(W, H); c.closePath(); c.fill();
      for (const sp of splashes) {
        c.fillStyle = `rgba(224,242,254,${clamp(sp.t * 1.6, 0, 1).toFixed(2)})`;
        c.beginPath(); c.arc(sp.x, sp.y - (0.65 - sp.t) * 60, 18, 0, TAU); c.fill();
      }

      // Top HUD: Wind Vane, Turn Clock, Squad Totals
      hudKit(c).panel(14, 12, 236, 40, 10);
      txt(c, 'WIND', 48, 32, 12, '#94a3b8', 'center', 800);
      const wBar = clamp(wind / 150, -1, 1) * 72;
      c.fillStyle = '#1e293b'; c.fillRect(82, 26, 150, 12);
      c.fillStyle = wind >= 0 ? '#38bdf8' : '#fb7185';
      c.fillRect(157, 26, wBar, 12);
      c.fillStyle = '#ffffff'; c.fillRect(156, 23, 2, 18);

      hudKit(c).panel(432, 10, 96, 44, 12);
      txt(c, String(Math.ceil(turnTimer)), 480, 33, 24, turnTimer < 6 ? '#ef4444' : '#fde047', 'center', 900);

      // Weapon Dock at Bottom
      for (let i = 0; i < WEAPONS.length; i++) {
        const wx = 178 + i * 122;
        const on = selWpn === i;
        hudKit(c).button(wx, 496, 114, 34, WEAPONS[i].short, on, '#f59e0b');
      }
      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.4), curTeam === 0 ? '#38bdf8' : '#fb7185');
    }

    return {
      update,
      draw,
      key(code) {
        if (ended || turnState !== 'aim' || (!is2P && curTeam === 1)) return;
        if (code >= 'Digit1' && code <= 'Digit5') { selWpn = Number(code[5]) - 1; g.fx('click'); }
        else if (code === 'KeyQ' || code === 'ShiftLeft') { // Forward hop
          if (activeCritter.onGround) { activeCritter.vx = activeCritter.facing * 125; activeCritter.vy = -270; activeCritter.onGround = false; g.fx('jump'); }
        } else if (code === 'KeyE' || code === 'KeyB') { // High Backflip!
          if (activeCritter.onGround) { activeCritter.vx = -activeCritter.facing * 65; activeCritter.vy = -370; activeCritter.onGround = false; g.fx('jump'); }
        } else if (code === 'Space' && (selWpn === 2 || selWpn === 3 || selWpn === 4)) {
          fireWeapon(0.75);
        }
      },
      pointer(type, x, y) {
        if (ended || turnState !== 'aim' || (!is2P && curTeam === 1)) return;
        if (type === 'down') {
          if (y >= 492) {
            for (let i = 0; i < 5; i++) {
              if (x >= 178 + i * 122 && x <= 292 + i * 122) { selWpn = i; g.fx('click'); return; }
            }
          }
          if (selWpn === 3) { fireWeapon(0.6, x); return; } // Click anywhere for Precision Airstrike!
          aimAng = Math.atan2(y - (activeCritter.y - 6), x - activeCritter.x);
          activeCritter.facing = Math.cos(aimAng) >= 0 ? 1 : -1;
          if (selWpn === 2 || selWpn === 4) fireWeapon(0.7);
          else { charging = true; power = 0.2; }
        } else if (type === 'move' && charging) {
          aimAng = Math.atan2(y - (activeCritter.y - 6), x - activeCritter.x);
          power = clamp(dist2(x, y, activeCritter.x, activeCritter.y) / 280, 0.2, 1);
        } else if (type === 'up' && charging) {
          charging = false; fireWeapon(Math.max(0.2, power));
        }
      }
    };
  }

  registerGame({
    id: 'worms',
    title: 'Critter Warfare',
    cat: 'Strategy',
    counterpart: 'Worms',
    soundBank: 10,
    modes: ['Island Skirmish', 'Sudden Death'],
    modeDetails: [
      'Turn-based 3v3 artillery skirmish on a true destructible island! Check the wind, pick from 5 weapons, blast craters & splash rivals into the sea!',
      'Sudden Death: every critter starts at 25 HP and the ocean rises rapidly every single turn!'
    ],
    couch: [
      'Local 2-Player Hotseat! Take turns commanding Blue Squad vs Red Squad across the destructible island.',
      'A D / ← →|Walk,W S / ↑ ↓|Aim,Q / E|Jump · Backflip,1–5|Weapons,Hold Space / Drag|Fire'
    ],
    splitControls: [
      ['Space', 'KeyQ', 'KeyE', 'Digit1'],
      ['Space', 'KeyQ', 'KeyE', 'Digit1']
    ],
    description: 'Turn-based 3v3 squad battle on true destructible 2D terrain! Bazooka, Grenade, Shotgun, Airstrike & Dynamite over rising water.',
    guide: 'A D / ← →|Walk,W S / ↑ ↓ / Drag|Aim,Q / E|Jump · Backflip,1–5|Bazooka · Grenade · Shotgun · Airstrike · Dynamite,Hold Space|Charge & Fire',
    mastery: [
      'Check the live Wind vane before firing the Bazooka (1). Grenades (2) ignore wind and bounce into craters!',
      'Knock an enemy critter splashing into the ocean',
      'Deal 50+ damage in one turn or call in an Airstrike',
      'Win the Island Skirmish with at least 2 critters surviving'
    ],
    playTips: 'Select Airstrike (4) and click directly over an enemy cluster to drop 5 bombs! Use the Double-Shot Shotgun (3) to knock wounded rivals off cliff edges into the sea.',
    aliases: 'worms artillery destructible terrain bazooka grenade turn based strategy tactical island 2p',
    controller: ['Space', 'KeyQ', 'KeyE', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
    create: createWorms,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, float, rr, txt } = h;
      sky('#0284c7', '#38bdf8', '#bae6fd');
      // Lush destructible island mound with blast crater!
      path([40, 290, 120, 180, 230, 155, 290, 215, 345, 215, 390, 160, 500, 185, 560, 290], '#57331c');
      path([95, 198, 225, 155, 292, 214, 346, 214, 392, 160, 515, 194], '#22c55e', 10);
      // Rising turquoise ocean
      rect(0, 266, 600, 54, grad(0, 266, 0, 320, '#0284c7dd', '#0c4a6e'));
      // Blue Critter aiming Bazooka on left
      rr(c, 150, 136, 24, 30, 12, '#38bdf8', '#0369a1', 2);
      dot(166, 145, 4, '#fff'); dot(168, 145, 2, '#090d16');
      path([165, 150, 202, 134], '#334155', 7);
      // Red Critter flying out of explosion on right!
      glow(428, 154, 72, '#f97316dd');
      dot(428, 154, 32, '#f97316'); dot(428, 154, 16, '#fef08a');
      rr(c, 456, 108 + float * 6, 24, 30, 12, '#fb7185', '#be123c', 2);
      // Parabolic bazooka smoke trail
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        dot(208 + t * 212, 132 - Math.sin(t * Math.PI) * 78, 5 - t * 2, '#ffffffcc');
      }
      // Wind badge
      rr(c, 18, 16, 126, 30, 8, '#090d16cc', '#38bdf8', 1.5);
      txt(c, 'WIND →', 81, 31, 13, '#38bdf8', 'center', 900);
    }
  });
})();

// ============================================================================
// 9. NEON BREACHER (Hotline Miami / Superhot) — Time-Flow Tactical Room Clear
// ============================================================================
(() => {
  const WPNS = {
    fists:   { name: 'FISTS',   melee: true,  ammo: 0,  cd: 0.28, pellets: 1, spread: 0,    spd: 0,   col: '#f8fafc' },
    katana:  { name: 'KATANA',  melee: true,  ammo: 0,  cd: 0.25, pellets: 1, spread: 0,    spd: 0,   col: '#38bdf8' },
    pistol:  { name: 'PISTOL',  melee: false, ammo: 8,  cd: 0.28, pellets: 1, spread: 0.04, spd: 660, col: '#fde047' },
    shotgun: { name: 'SHOTGUN', melee: false, ammo: 4,  cd: 0.58, pellets: 5, spread: 0.22, spd: 620, col: '#f97316' },
    smg:     { name: 'SMG',     melee: false, ammo: 16, cd: 0.11, pellets: 1, spread: 0.11, spd: 680, col: '#c084fc' }
  };

  // 6 Handcrafted Neon Penthouse Floors (walls: [x,y,w,h], doors: [x,y,w,h,hinge], enemies, pickups, elevator)
  const FLOORS = [
    {
      name: 'FLOOR 01 · LOBBY LOUNGE',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [320, 40, 20, 180], [320, 300, 20, 200], [620, 40, 20, 170], [620, 290, 20, 210]],
      doors: [[320, 220, 20, 80], [620, 210, 20, 80]],
      spawn: [110, 265], elev: [865, 265],
      pickups: [{ x: 205, y: 265, kind: 'pistol', ammo: 8 }, { x: 470, y: 420, kind: 'katana', ammo: 0 }],
      enemies: [{ x: 455, y: 255, kind: 'pistol' }, { x: 510, y: 120, kind: 'pistol' }, { x: 760, y: 255, kind: 'shotgun' }, { x: 790, y: 410, kind: 'pistol' }]
    },
    {
      name: 'FLOOR 02 · VIP POOL CLUB',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [240, 40, 20, 200], [240, 320, 20, 180], [440, 190, 160, 160], [700, 40, 20, 160], [700, 280, 20, 220]],
      doors: [[240, 240, 20, 80], [700, 200, 20, 80]],
      spawn: [110, 275], elev: [860, 110],
      pickups: [{ x: 180, y: 170, kind: 'katana', ammo: 0 }, { x: 520, y: 110, kind: 'shotgun', ammo: 4 }],
      enemies: [{ x: 350, y: 120, kind: 'pistol' }, { x: 350, y: 420, kind: 'smg' }, { x: 630, y: 420, kind: 'pistol' }, { x: 800, y: 250, kind: 'shotgun' }, { x: 820, y: 400, kind: 'smg' }]
    },
    {
      name: 'FLOOR 03 · SYNTH ARCHIVE',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [40, 250, 240, 20], [360, 250, 240, 20], [680, 250, 240, 20], [470, 40, 20, 150], [470, 340, 20, 160]],
      doors: [[280, 250, 80, 20], [600, 250, 80, 20]],
      spawn: [110, 415], elev: [855, 115],
      pickups: [{ x: 210, y: 415, kind: 'smg', ammo: 16 }, { x: 160, y: 120, kind: 'shotgun', ammo: 4 }],
      enemies: [{ x: 310, y: 135, kind: 'pistol' }, { x: 640, y: 135, kind: 'smg' }, { x: 610, y: 415, kind: 'shotgun' }, { x: 790, y: 405, kind: 'pistol' }, { x: 780, y: 140, kind: 'smg' }]
    },
    {
      name: 'FLOOR 04 · NEON ATRIUM',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [280, 140, 110, 110], [570, 140, 110, 110], [280, 310, 110, 110], [570, 310, 110, 110]],
      doors: [[430, 250, 100, 20]],
      spawn: [110, 270], elev: [865, 270],
      pickups: [{ x: 185, y: 270, kind: 'shotgun', ammo: 4 }, { x: 480, y: 95, kind: 'katana', ammo: 0 }],
      enemies: [{ x: 480, y: 170, kind: 'smg' }, { x: 480, y: 410, kind: 'shotgun' }, { x: 760, y: 140, kind: 'pistol' }, { x: 760, y: 400, kind: 'smg' }, { x: 820, y: 270, kind: 'shotgun' }, { x: 340, y: 85, kind: 'pistol' }]
    },
    {
      name: 'FLOOR 05 · EXECUTIVE SUITE',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [220, 40, 20, 180], [220, 300, 20, 200], [460, 40, 20, 220], [460, 340, 20, 160], [700, 40, 20, 180], [700, 300, 20, 200]],
      doors: [[220, 220, 20, 80], [460, 260, 20, 80], [700, 220, 20, 80]],
      spawn: [105, 265], elev: [865, 265],
      pickups: [{ x: 165, y: 150, kind: 'katana', ammo: 0 }, { x: 350, y: 420, kind: 'smg', ammo: 16 }],
      enemies: [{ x: 320, y: 245, kind: 'shotgun' }, { x: 350, y: 110, kind: 'pistol' }, { x: 560, y: 280, kind: 'smg' }, { x: 600, y: 120, kind: 'shotgun' }, { x: 800, y: 140, kind: 'smg' }, { x: 800, y: 400, kind: 'shotgun' }]
    },
    {
      name: 'FLOOR 06 · PENTHOUSE ROOF',
      walls: [[20, 20, 920, 20], [20, 500, 920, 20], [20, 20, 20, 500], [920, 20, 20, 500], [260, 140, 20, 260], [680, 140, 20, 260], [390, 220, 180, 100]],
      doors: [[260, 40, 20, 100], [680, 400, 20, 100]],
      spawn: [115, 270], elev: [860, 270],
      pickups: [{ x: 185, y: 270, kind: 'smg', ammo: 16 }, { x: 480, y: 110, kind: 'katana', ammo: 0 }, { x: 480, y: 430, kind: 'shotgun', ammo: 4 }],
      enemies: [{ x: 350, y: 110, kind: 'smg' }, { x: 350, y: 430, kind: 'shotgun' }, { x: 610, y: 110, kind: 'shotgun' }, { x: 610, y: 430, kind: 'smg' }, { x: 800, y: 150, kind: 'smg' }, { x: 800, y: 270, kind: 'shotgun' }, { x: 800, y: 390, kind: 'pistol' }]
    }
  ];

  function createHotline(g) {
    const c = g.ctx;
    const superhot = g.mode === 0;

    let floorIdx = 0, lives = 3, score = 0, ended = false, realTime = 0, timeScale = superhot ? 0.12 : 1;
    let combo = 0, comboT = 0;
    let m0 = false, m1 = false, m2 = false;
    let hitstopObj = { freeze: 0 };

    let walls = [], doors = [], enemies = [], pickups = [], bullets = [], thrown = [], stains = [];
    let elev = { x: 860, y: 265, open: false };
    let aimX = 560, aimY = 270, hasMouse = false;
    let banner = { text: '', sub: '', t: 0 };

    const pl = { x: 110, y: 265, ang: 0, wpn: 'fists', ammo: 0, fireCd: 0, slashT: 0, actionPulse: 0 };

    function addScore(n) { score += n; g.score(score); }

    function loadFloor(idx) {
      floorIdx = idx;
      const def = FLOORS[idx];
      walls = def.walls.map(w => ({ x: w[0], y: w[1], w: w[2], h: w[3] }));
      doors = def.doors.map(d => ({ x: d[0], y: d[1], w: d[2], h: d[3], open: false, swingT: 0 }));
      pickups = def.pickups.map(p => ({ ...p }));
      enemies = def.enemies.map(e => ({
        ...e, ang: Math.PI, alive: true, stunT: 0, alert: false,
        cd: rand(0.45, 1.0), ammo: WPNS[e.kind].ammo
      }));
      bullets = []; thrown = []; stains = [];
      pl.x = def.spawn[0]; pl.y = def.spawn[1]; pl.wpn = 'fists'; pl.ammo = 0; pl.fireCd = 0; pl.slashT = 0;
      elev = { x: def.elev[0], y: def.elev[1], open: false };
      combo = 0; comboT = 0;
      banner = { text: def.name, sub: superhot ? 'TIME MOVES WHEN YOU MOVE · E TO GRAB/THROW' : 'HYPER NEON SPEED · CLEAR ALL HOSTILES!', t: 2.0 };
    }

    loadFloor(0);

    function wallBlock(x, y, r = 13) {
      for (const w of walls) {
        if (x + r > w.x && x - r < w.x + w.w && y + r > w.y && y - r < w.y + w.h) return true;
      }
      return false;
    }

    function lineClear(x1, y1, x2, y2) {
      const steps = Math.ceil(dist2(x1, y1, x2, y2) / 14);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const tx = lerp(x1, x2, t), ty = lerp(y1, y2, t);
        if (wallBlock(tx, ty, 3)) return false;
        for (const d of doors) {
          if (!d.open && tx > d.x && tx < d.x + d.w && ty > d.y && ty < d.y + d.h) return false;
        }
      }
      return true;
    }

    function killEnemy(e, reason = '') {
      if (!e.alive) return;
      e.alive = false;
      combo++; comboT = 3.6;
      const pts = 250 * combo;
      addScore(pts);
      if (combo >= 4 && !m1) { m1 = true; g.medal(1); }
      stains.push({ x: e.x, y: e.y, r: rand(16, 26) });
      // Drop enemy's weapon!
      pickups.push({ x: e.x, y: e.y, kind: e.kind, ammo: Math.max(2, WPNS[e.kind].ammo) });
      triggerHitstop(g, hitstopObj, 0.045);
      g.fx('boom'); g.shake(6); g.burst(e.x, e.y, '#ec4899', 18);
      g.popup(e.x, e.y - 20, combo >= 2 ? `×${combo} ${reason || 'ELIMINATED'}! +${pts}` : '+' + pts, '#f472b6');
      if (enemies.every(en => !en.alive)) {
        elev.open = true;
        g.fx('clear'); g.popup(480, 140, 'FLOOR CLEAR — HEAD TO ELEVATOR!', '#4ade80');
      }
    }

    function attack() {
      if (pl.fireCd > 0 || ended) return;
      const w = WPNS[pl.wpn];
      pl.actionPulse = 0.25;
      if (w.melee) {
        pl.fireCd = w.cd; pl.slashT = 0.16;
        g.fx('shoot');
        const reach = pl.wpn === 'katana' ? 68 : 44;
        const sx = pl.x + Math.cos(pl.ang) * (reach * 0.55), sy = pl.y + Math.sin(pl.ang) * (reach * 0.55);
        for (const e of enemies) {
          if (e.alive && dist2(sx, sy, e.x, e.y) < reach * 0.65) killEnemy(e, pl.wpn === 'katana' ? 'SLICED' : 'KO');
        }
        // Katana slices enemy bullets in mid-air!
        if (pl.wpn === 'katana') {
          for (let i = bullets.length - 1; i >= 0; i--) {
            if (!bullets[i].friendly && dist2(sx, sy, bullets[i].x, bullets[i].y) < 52) {
              g.burst(bullets[i].x, bullets[i].y, '#38bdf8', 8);
              bullets.splice(i, 1); g.fx('tap');
            }
          }
        }
      } else {
        if (pl.ammo <= 0) { g.fx('tap'); g.popup(pl.x, pl.y - 24, 'EMPTY — PRESS E TO THROW!', '#fbbf24'); return; }
        pl.ammo--; pl.fireCd = w.cd;
        g.fx(pl.wpn === 'shotgun' ? 'boom' : 'shoot'); g.shake(pl.wpn === 'shotgun' ? 5 : 2.5);
        for (let i = 0; i < w.pellets; i++) {
          const a = pl.ang + rand(-w.spread, w.spread);
          bullets.push({ friendly: true, x: pl.x + Math.cos(a) * 18, y: pl.y + Math.sin(a) * 18, vx: Math.cos(a) * w.spd, vy: Math.sin(a) * w.spd, px: pl.x, py: pl.y, col: w.col, ttl: 1.8 });
        }
        // Noise alerts nearby guards
        for (const e of enemies) if (e.alive && dist2(pl.x, pl.y, e.x, e.y) < 420) e.alert = true;
      }
    }

    function grabOrThrow() {
      pl.actionPulse = 0.22;
      // If holding weapon -> throw it!
      if (pl.wpn !== 'fists') {
        thrown.push({ kind: pl.wpn, ammo: pl.ammo, x: pl.x + Math.cos(pl.ang) * 16, y: pl.y + Math.sin(pl.ang) * 16, vx: Math.cos(pl.ang) * 580, vy: Math.sin(pl.ang) * 580, spin: 0, ttl: 0.7 });
        pl.wpn = 'fists'; pl.ammo = 0;
        g.fx('shoot'); return;
      }
      // Otherwise pick up nearest weapon!
      let best = -1, bestD = 54;
      for (let i = 0; i < pickups.length; i++) {
        const d = dist2(pl.x, pl.y, pickups[i].x, pickups[i].y);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) {
        const pk = pickups.splice(best, 1)[0];
        pl.wpn = pk.kind; pl.ammo = pk.ammo;
        g.fx('click'); g.popup(pl.x, pl.y - 24, WPNS[pk.kind].name, '#38bdf8');
      }
    }

    function playerHit() {
      lives--;
      g.fx('boom'); g.shake(10); g.flash?.('#ef4444', 0.45);
      if (lives <= 0) {
        ended = true;
        g.over('FLATLINED', `Reached ${FLOORS[floorIdx].name}`);
      } else {
        g.popup(480, 220, `BREACH FAILED — RETRYING FLOOR (${lives} LIVES)`, '#fb7185');
        loadFloor(floorIdx);
      }
    }

    function update(dt) {
      if (ended) return;
      realTime += dt;
      if (hitstopObj.freeze > 0) { hitstopObj.freeze -= dt; return; }
      if (banner.t > 0) banner.t -= dt;

      const mx = Number(g.down('KeyD') || g.down('ArrowRight')) - Number(g.down('KeyA') || g.down('ArrowLeft'));
      const my = Number(g.down('KeyS') || g.down('ArrowDown')) - Number(g.down('KeyW') || g.down('ArrowUp'));
      const moving = mx !== 0 || my !== 0;

      if (pl.actionPulse > 0) pl.actionPulse -= dt;
      if (superhot) {
        const targetScale = (moving || pl.actionPulse > 0) ? 1.0 : 0.11;
        timeScale = lerp(timeScale, targetScale, dt * 16);
      } else {
        timeScale = 1.0;
      }
      const wdt = dt * timeScale;

      if (pl.fireCd > 0) pl.fireCd -= wdt;
      if (pl.slashT > 0) pl.slashT -= wdt;
      if (comboT > 0) { comboT -= wdt; if (comboT <= 0) combo = 0; }

      // Move player
      if (moving) {
        const len = Math.hypot(mx, my) || 1;
        const spd = 265;
        const nx = pl.x + (mx / len) * spd * dt, ny = pl.y + (my / len) * spd * dt;
        if (!wallBlock(nx, pl.y)) pl.x = nx;
        if (!wallBlock(pl.x, ny)) pl.y = ny;
      }

      // Aim toward mouse OR nearest living enemy if keyboard-only!
      if (hasMouse) {
        pl.ang = Math.atan2(aimY - pl.y, aimX - pl.x);
      } else {
        let best = null, bestD = 9999;
        for (const e of enemies) {
          if (!e.alive) continue;
          const d = dist2(pl.x, pl.y, e.x, e.y);
          if (d < bestD && lineClear(pl.x, pl.y, e.x, e.y)) { bestD = d; best = e; }
        }
        if (best) pl.ang = Math.atan2(best.y - pl.y, best.x - pl.x);
        else if (moving) pl.ang = Math.atan2(my, mx);
      }

      if (g.down('Space') && pl.wpn === 'smg') attack();

      // Kick open swinging doors & STUN guards behind them!
      for (const d of doors) {
        if (!d.open && rectHit(pl.x - 20, pl.y - 20, 40, 40, d.x, d.y, d.w, d.h)) {
          d.open = true; d.swingT = 0.25;
          g.fx('hit'); g.shake(4);
          const dcx = d.x + d.w / 2, dcy = d.y + d.h / 2;
          for (const e of enemies) {
            if (e.alive && dist2(dcx, dcy, e.x, e.y) < 95) {
              e.stunT = 2.5; g.popup(e.x, e.y - 24, 'DOOR SLAM STUN!', '#fde047');
              addScore(200);
              if (!m0) { m0 = true; g.medal(0); }
            }
          }
        }
      }

      // Elevator to next floor!
      if (elev.open && dist2(pl.x, pl.y, elev.x, elev.y) < 38) {
        addScore(1000); g.fx('clear');
        if (floorIdx >= FLOORS.length - 1) {
          if (!m2) { m2 = true; g.medal(2); }
          ended = true;
          g.over('PENTHOUSE BREACHED!', `All 6 Neon Floors Cleared!`);
          return;
        }
        loadFloor(floorIdx + 1); return;
      }

      // Thrown Weapons
      for (let i = thrown.length - 1; i >= 0; i--) {
        const th = thrown[i];
        th.x += th.vx * wdt; th.y += th.vy * wdt; th.spin += wdt * 18; th.ttl -= wdt;
        let stop = th.ttl <= 0 || wallBlock(th.x, th.y, 6);
        for (const e of enemies) {
          if (e.alive && dist2(th.x, th.y, e.x, e.y) < 22) {
            e.stunT = 2.6; g.fx('hit'); g.popup(e.x, e.y - 24, 'STUNNED!', '#38bdf8');
            if (!m0) { m0 = true; g.medal(0); }
            if (th.kind === 'katana') killEnemy(e, 'IMPALED');
            stop = true; break;
          }
        }
        if (stop) {
          pickups.push({ x: clamp(th.x, 48, 912), y: clamp(th.y, 48, 492), kind: th.kind, ammo: th.ammo });
          thrown.splice(i, 1);
        }
      }

      // Enemies AI
      for (const e of enemies) {
        if (!e.alive) continue;
        if (e.stunT > 0) { e.stunT -= wdt; continue; }
        const d = dist2(pl.x, pl.y, e.x, e.y);
        const sees = d < 520 && lineClear(e.x, e.y, pl.x, pl.y);
        if (sees) e.alert = true;
        if (e.alert) {
          const targetA = Math.atan2(pl.y - e.y, pl.x - e.x);
          e.ang = targetA;
          if (d > 140) {
            const nx = e.x + Math.cos(targetA) * 115 * wdt, ny = e.y + Math.sin(targetA) * 115 * wdt;
            if (!wallBlock(nx, e.y)) e.x = nx;
            if (!wallBlock(e.x, ny)) e.y = ny;
          }
          e.cd -= wdt;
          if (e.cd <= 0 && sees) {
            const ew = WPNS[e.kind];
            e.cd = e.kind === 'smg' ? 0.35 : e.kind === 'shotgun' ? 1.15 : 0.85;
            for (let i = 0; i < ew.pellets; i++) {
              const a = e.ang + rand(-ew.spread, ew.spread);
              bullets.push({ friendly: false, x: e.x + Math.cos(a) * 18, y: e.y + Math.sin(a) * 18, vx: Math.cos(a) * 440, vy: Math.sin(a) * 440, px: e.x, py: e.y, col: '#ef4444', ttl: 2.2 });
            }
            g.fx('shoot');
          }
        }
      }

      // Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.px = b.x; b.py = b.y;
        b.x += b.vx * wdt; b.y += b.vy * wdt; b.ttl -= wdt;
        if (b.ttl <= 0 || wallBlock(b.x, b.y, 3)) { bullets.splice(i, 1); continue; }
        if (b.friendly) {
          let hit = false;
          for (const e of enemies) {
            if (e.alive && dist2(b.x, b.y, e.x, e.y) < 18) { killEnemy(e); hit = true; break; }
          }
          if (hit) bullets.splice(i, 1);
        } else if (dist2(b.x, b.y, pl.x, pl.y) < 15) {
          bullets.splice(i, 1); playerHit(); return;
        }
      }
    }

    function draw() {
      // Synthwave Penthouse Tiled Floor
      c.fillStyle = superhot && timeScale < 0.3 ? '#0e0a1a' : '#130b24';
      c.fillRect(0, 0, 960, 540);
      c.strokeStyle = 'rgba(236,72,153,0.12)'; c.lineWidth = 1;
      for (let x = 40; x < 920; x += 40) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 500); c.stroke(); }
      for (let y = 40; y < 500; y += 40) { c.beginPath(); c.moveTo(40, y); c.lineTo(920, y); c.stroke(); }

      // Neon Floor Marks
      for (const s of stains) {
        c.fillStyle = 'rgba(236,72,153,0.34)';
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill();
      }

      // Elevator Zone
      rr(c, elev.x - 28, elev.y - 34, 56, 68, 8, elev.open ? 'rgba(34,197,94,0.28)' : 'rgba(51,65,85,0.4)', elev.open ? '#4ade80' : '#64748b', 2.5);
      txt(c, elev.open ? 'EXIT' : 'LOCK', elev.x, elev.y, 13, elev.open ? '#4ade80' : '#94a3b8', 'center', 900);

      // Walls & Swinging Doors
      for (const w of walls) {
        c.fillStyle = '#090d16'; c.fillRect(w.x, w.y, w.w, w.h);
        c.strokeStyle = '#ec4899'; c.lineWidth = 2; c.strokeRect(w.x, w.y, w.w, w.h);
      }
      for (const d of doors) {
        if (!d.open) {
          c.fillStyle = '#f59e0b'; c.fillRect(d.x, d.y, d.w, d.h);
          c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.strokeRect(d.x, d.y, d.w, d.h);
        }
      }

      // Dropped Pickups
      for (const pk of pickups) {
        rr(c, pk.x - 16, pk.y - 9, 32, 18, 5, '#0f172a', WPNS[pk.kind].col, 2);
        txt(c, pk.kind.slice(0, 3).toUpperCase(), pk.x, pk.y + 1, 10, '#fff', 'center', 900);
      }
      for (const th of thrown) {
        c.save(); c.translate(th.x, th.y); c.rotate(th.spin);
        rr(c, -14, -5, 28, 10, 3, WPNS[th.kind].col); c.restore();
      }

      // Enemies
      for (const e of enemies) {
        if (!e.alive) continue;
        c.save(); c.translate(e.x, e.y); c.rotate(e.ang);
        c.fillStyle = e.stunT > 0 ? '#38bdf8' : '#ef4444';
        c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#0f172a'; c.fillRect(6, -3, 16, 6);
        c.restore();
        if (e.stunT > 0) txt(c, 'STUN!', e.x, e.y - 22, 11, '#38bdf8', 'center', 900);
      }

      // Player
      c.save(); c.translate(pl.x, pl.y); c.rotate(pl.ang);
      c.fillStyle = '#22d3ee'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = WPNS[pl.wpn].col; c.fillRect(8, -3, pl.wpn === 'katana' ? 28 : 18, 6);
      if (pl.slashT > 0) {
        c.strokeStyle = '#38bdf8'; c.lineWidth = 5;
        c.beginPath(); c.arc(8, 0, pl.wpn === 'katana' ? 42 : 24, -1.0, 1.0); c.stroke();
      }
      c.restore();

      // Crimson / Neon Bullet Trails!
      for (const b of bullets) {
        c.strokeStyle = b.col; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(b.x - b.vx * 0.04, b.y - b.vy * 0.04); c.lineTo(b.x, b.y); c.stroke();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y, 3, 0, TAU); c.fill();
      }

      // Aim Reticle
      if (hasMouse) {
        c.strokeStyle = '#22d3ee'; c.lineWidth = 2;
        c.beginPath(); c.arc(aimX, aimY, 10, 0, TAU); c.stroke();
      }

      // Time-Flow Visual Pulse Border
      if (superhot && timeScale < 0.3) {
        c.strokeStyle = 'rgba(56,189,248,0.45)'; c.lineWidth = 8;
        c.strokeRect(4, 4, 952, 532);
      }

      // Top HUD
      hudKit(c).panel(14, 10, 260, 36, 10);
      const wLabel = pl.wpn === 'fists' || pl.wpn === 'katana' ? WPNS[pl.wpn].name : `${WPNS[pl.wpn].name} · ${pl.ammo}`;
      txt(c, `${wLabel}  |  ♥${lives}`, 144, 28, 13, '#22d3ee', 'center', 800);
      hudKit(c).panel(350, 10, 260, 36, 10);
      txt(c, superhot ? (timeScale < 0.3 ? 'TIME-FLOW: SLOW (0.1x)' : 'TIME-FLOW: LIVE (1.0x)') : `FLOOR ${floorIdx + 1}/6 · HYPER`, 480, 28, 13, '#f472b6', 'center', 900);
      if (combo >= 2) hudKit(c).pill(790, 10, 150, 36, `COMBO ×${combo}`, '#facc15');

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.5), '#ec4899');
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'Space') attack();
        else if (code === 'KeyE' || code === 'KeyF' || code === 'KeyX') grabOrThrow();
      },
      pointer(type, x, y, btn) {
        aimX = x; aimY = y; hasMouse = true;
        if (type === 'down') {
          if (btn === 2) grabOrThrow();
          else attack();
        }
      }
    };
  }

  registerGame({
    id: 'hotline',
    title: 'Neon Breacher',
    cat: 'Action',
    counterpart: 'Hotline Miami / Superhot',
    leftUsesLetters: true,
    soundBank: 7,
    modes: ['Time-Flow (Superhot)', 'Hyper Neon'],
    modeDetails: [
      'Time-Flow Mode: time slows to 0.1× when you stand still so you can weave between neon bullets! Kick doors to stun guards, grab guns & katanas.',
      'Hyper Neon Mode: blistering full-speed Hotline Miami room clearing across 6 neon penthouse floors!'
    ],
    description: 'Top-down tactical room-clearing action! Time-moves-when-you-move slow-mo, door slams, gun throws, katanas & 6 penthouse floors.',
    guide: 'W A S D / Arrows|Move (drives time in Time-Flow),Mouse|Aim,Left-Click / Space|Attack · Shoot,Right-Click / E|Grab or Throw Weapon',
    mastery: [
      'Rush through yellow doors to stun guards on the other side! Right-click or press E to throw an empty gun and stun an enemy.',
      'Stun a guard with a door slam or thrown weapon',
      'Chain a 4× kill combo on a single floor',
      'Clear all 6 Neon Penthouse Floors'
    ],
    playTips: 'The Katana slices incoming crimson bullets right out of the air! In Time-Flow mode, stop moving between shots to read bullet trajectories safely.',
    aliases: 'hotline miami superhot top down shooter tactical neon synthwave slow motion katana breacher',
    controller: ['Space', 'KeyE'],
    create: createHotline,
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, rr, txt } = h;
      sky('#0c051c', '#2e1065', '#831843', '#110722');
      // Neon synth grid floor
      for (let x = 0; x < 600; x += 36) rect(x, 0, 1, 320, '#ec489933');
      for (let y = 0; y < 320; y += 36) rect(0, y, 600, 1, '#ec489933');
      // Architectural neon room walls
      rr(c, 42, 42, 516, 236, 8, '#090d1666', '#ec4899', 4);
      rect(250, 42, 16, 85, '#ec4899');
      // Kicked-open yellow door slamming a guard!
      path([258, 128, 324, 152, 316, 166, 250, 142], '#facc15');
      // Breacher agent with glowing katana & cyan trail
      glow(185, 185, 62, '#22d3ee99');
      dot(185, 185, 22, '#22d3ee');
      path([200, 180, 266, 140], '#e0f2fe', 6);
      // Crimson frozen slow-mo bullet streaks!
      for (const [bx, by] of [[380, 118], [415, 188], [360, 236]]) {
        path([bx + 85, by, bx, by], '#ef4444', 5);
        dot(bx, by, 5, '#ffffff');
      }
      // Enemy silhouettes
      dot(470, 118, 18, '#ef4444'); dot(480, 215, 18, '#ef4444');
      sparkle(312, 160, 18, '#fde047');
      rr(c, 18, 266, 156, 34, 8, '#090d16ee', '#22d3ee', 2);
      txt(c, 'TIME: 0.1×', 96, 283, 14, '#22d3ee', 'center', 900);
    }
  });
})();

// ============================================================================
// 10. MEADOW CLAY (Duck Hunt / Clay Skeet) — Classic Light-Gun Shooting Gallery
// ============================================================================
(() => {
  function createDuckHunt(g) {
    const c = g.ctx;
    const skeet = g.mode === 1;

    let round = 1, volleyIdx = 0; // 5 volleys of 2 targets = 10 targets per round!
    let shells = 3, score = 0, ended = false, time = 0;
    let results = new Array(10).fill(0); // 0=pending, 1=hit, -1=miss
    let targets = [], feathers = [], smoke = [];
    let aimX = 480, aimY = 230, recoilY = 0, muzzleT = 0;
    let phase = 'intro'; // 'intro' | 'fly' | 'hound' | 'roundEnd'
    let phaseT = 1.1;
    let houndY = 0, houndCaught = 0;
    let m0 = false, m1 = false, m2 = false;
    let banner = { text: skeet ? 'ROUND 1 · CLAY SKEET' : 'ROUND 1 · MEADOW DUCKS', sub: 'CLICK OR SPACE TO SHOOT · 3 SHELLS PER VOLLEY', t: 1.8 };

    const quotaFor = r => Math.min(9, 5 + r); // Round 1: 6/10, Round 2: 7/10, etc.

    function addScore(n) { score += n; g.score(score); }

    function launchVolley() {
      targets = []; shells = 3; phase = 'fly';
      const baseSpd = (skeet ? 270 : 185) + (round - 1) * 34;
      for (let k = 0; k < 2; k++) {
        const slot = volleyIdx * 2 + k;
        if (skeet) {
          // Twin left/right skeet trap houses launching crossing arcs!
          const fromLeft = k === 0;
          targets.push({
            slot, kind: 'clay', x: fromLeft ? 48 : 912, y: 380,
            vx: (fromLeft ? 1 : -1) * rand(baseSpd * 0.9, baseSpd * 1.25),
            vy: rand(-370, -290), grav: 210, r: 22, pts: 750,
            alive: true, falling: false, escaped: false, scale: 1, timer: 4.5, flap: 0
          });
        } else {
          // Multi-colored ducks launching from tall reeds!
          const tierRoll = gameRoll();
          const tier = tierRoll < 0.2 ? 'gold' : tierRoll < 0.55 ? 'blue' : 'green';
          const mult = tier === 'gold' ? 1.45 : tier === 'blue' ? 1.18 : 1.0;
          const pts = tier === 'gold' ? 1200 : tier === 'blue' ? 800 : 500;
          targets.push({
            slot, kind: 'duck', tier, x: rand(140, 820), y: 405,
            vx: (gameRoll() < 0.5 ? -1 : 1) * rand(baseSpd * 0.75, baseSpd * 1.15) * mult,
            vy: -rand(140, 220) * mult, grav: 0, r: 28, pts,
            alive: true, falling: false, escaped: false, scale: 1, timer: 5.2,
            turnCd: rand(0.7, 1.5), flap: rand(0, TAU)
          });
        }
      }
      g.fx('jump');
    }

    function shoot() {
      if (phase !== 'fly' || shells <= 0 || ended) return;
      shells--; muzzleT = 0.05; recoilY = 18;
      smoke.push({ x: aimX, y: aimY, r: 12, t: 0.28 });
      g.fx('boom'); g.shake(4.5); g.flash?.('#ffffff', 0.2);

      let hitsThisShot = 0;
      for (const t of targets) {
        if (!t.alive || t.falling || t.escaped) continue;
        const hitR = t.r * t.scale + 16;
        if (dist2(aimX, aimY, t.x, t.y) <= hitR) {
          t.falling = true; t.vy = -60; t.vx *= 0.2;
          results[t.slot] = 1;
          hitsThisShot++;
          addScore(t.pts + (round - 1) * 100);
          g.fx('score'); g.popup(t.x, t.y - 16, '+' + t.pts, t.kind === 'clay' ? '#fb923c' : '#fde047');
          // Burst feathers or terracotta clay shards!
          const pCol = t.kind === 'clay' ? '#f97316' : t.tier === 'gold' ? '#facc15' : t.tier === 'blue' ? '#38bdf8' : '#22c55e';
          for (let f = 0; f < 14; f++) {
            feathers.push({ x: t.x, y: t.y, vx: rand(-180, 180), vy: rand(-180, 60), col: pCol, t: 0.75 });
          }
        }
      }
      // Check Double hit medal!
      if (targets.every(t => t.falling)) {
        if (!m0) { m0 = true; g.medal(0); }
        g.popup(480, 120, 'DOUBLE HIT!', '#4ade80');
      }
    }

    function update(dt) {
      if (ended) return;
      time += dt;
      if (banner.t > 0) banner.t -= dt;
      if (muzzleT > 0) muzzleT -= dt;
      recoilY = lerp(recoilY, 0, dt * 16);

      // Keyboard crosshair steering
      const kx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      const ky = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (kx !== 0 || ky !== 0) {
        aimX = clamp(aimX + kx * 520 * dt, 24, 936);
        aimY = clamp(aimY + ky * 460 * dt, 24, 430);
      }

      // Particles
      for (let i = feathers.length - 1; i >= 0; i--) {
        const f = feathers[i];
        f.vy += 320 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.t -= dt;
        if (f.t <= 0) feathers.splice(i, 1);
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        smoke[i].r += 65 * dt; smoke[i].t -= dt;
        if (smoke[i].t <= 0) smoke.splice(i, 1);
      }

      if (phase === 'intro') {
        phaseT -= dt;
        if (phaseT <= 0) launchVolley();
      } else if (phase === 'fly') {
        let allDone = true;
        for (const t of targets) {
          if (!t.alive) continue;
          t.flap += dt * 18;
          if (t.falling) {
            t.vy += 680 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
            if (t.y > 418) { t.alive = false; g.fx('tap'); }
            else allDone = false;
          } else {
            allDone = false;
            t.timer -= dt;
            if (t.kind === 'clay') {
              t.vy += t.grav * dt; t.x += t.vx * dt; t.y += t.vy * dt;
              t.scale = Math.max(0.55, t.scale - dt * 0.14);
              if (t.x < -30 || t.x > 990 || t.y > 435 || t.y < -30) {
                t.alive = false; t.escaped = true; results[t.slot] = -1;
              }
            } else {
              // Swooping Duck flight + escape when timer runs out or 0 shells
              if (t.timer <= 0 || shells <= 0) {
                t.vy = -340; t.vx *= 0.98;
                t.x += t.vx * dt; t.y += t.vy * dt;
                if (t.y < -36) { t.alive = false; t.escaped = true; results[t.slot] = -1; }
              } else {
                t.turnCd -= dt;
                if (t.turnCd <= 0) {
                  t.turnCd = rand(0.65, 1.45);
                  t.vx = (gameRoll() < 0.5 ? -1 : 1) * Math.abs(t.vx);
                  t.vy = rand(-190, 140);
                }
                t.x += t.vx * dt; t.y += t.vy * dt;
                if (t.x < 44) { t.x = 44; t.vx = Math.abs(t.vx); }
                if (t.x > 916) { t.x = 916; t.vx = -Math.abs(t.vx); }
                if (t.y < 42) { t.y = 42; t.vy = Math.abs(t.vy); }
                if (t.y > 350) { t.y = 350; t.vy = -Math.abs(t.vy); }
              }
            }
          }
        }
        if (allDone) {
          houndCaught = targets.filter(t => !t.escaped).length;
          phase = 'hound'; phaseT = 1.25; houndY = 0;
          if (houndCaught > 0) g.fx('clear');
        }
      } else if (phase === 'hound') {
        phaseT -= dt;
        houndY = Math.sin(clamp((1.25 - phaseT) / 1.25, 0, 1) * Math.PI) * 74;
        if (phaseT <= 0) {
          volleyIdx++;
          if (volleyIdx >= 5) {
            // Evaluate Round Quota!
            const hits = results.filter(r => r === 1).length;
            const need = quotaFor(round);
            if (hits >= need) {
              if (hits === 10) {
                addScore(2500);
                if (!m2) { m2 = true; g.medal(2); }
                banner = { text: `PERFECT 10/10! +2,500`, sub: `ADVANCING TO ROUND ${round + 1}`, t: 2.0 };
              } else {
                banner = { text: `ROUND ${round} CLEARED (${hits}/10)`, sub: `NEXT QUOTA: ${quotaFor(round + 1)}/10`, t: 1.8 };
              }
              if (round >= 2 && hits >= 8 && !m1) { m1 = true; g.medal(1); }
              if (round >= 4 && !m2) { m2 = true; g.medal(2); }
              g.fx('clear');
              phase = 'roundEnd'; phaseT = 1.8;
            } else {
              ended = true;
              g.over('ROUND FAILED', `Hit ${hits}/10 (Needed ${need}) · Reached Round ${round}`);
            }
          } else {
            launchVolley();
          }
        }
      } else if (phase === 'roundEnd') {
        phaseT -= dt;
        if (phaseT <= 0) {
          round++; volleyIdx = 0; results.fill(0);
          launchVolley();
        }
      }
    }

    function drawDuck(t) {
      c.save(); c.translate(t.x, t.y);
      if (t.falling) c.rotate(time * 12);
      const dir = t.vx >= 0 ? 1 : -1;
      c.scale(dir, 1);
      const body = t.tier === 'gold' ? '#facc15' : t.tier === 'blue' ? '#0284c7' : '#16a34a';
      const wing = t.tier === 'gold' ? '#fef08a' : t.tier === 'blue' ? '#38bdf8' : '#78350f';
      // Body & Head
      c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, 22, 13, 0, 0, TAU); c.fill();
      c.fillStyle = t.tier === 'gold' ? '#eab308' : '#14532d';
      c.beginPath(); c.arc(17, -10, 10, 0, TAU); c.fill();
      // White neck ring & Orange beak
      c.fillStyle = '#ffffff'; c.fillRect(10, -4, 10, 4);
      c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(25, -12); c.lineTo(35, -8); c.lineTo(25, -5); c.fill();
      // Eye
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(19, -12, 3, 0, TAU); c.fill();
      c.fillStyle = '#090d16'; c.beginPath(); c.arc(20, -12, 1.5, 0, TAU); c.fill();
      // Flapping Wing
      const wY = Math.sin(t.flap) * 16;
      c.fillStyle = wing;
      c.beginPath(); c.moveTo(-6, -2); c.lineTo(-16, -6 - wY); c.lineTo(8, -4); c.closePath(); c.fill();
      c.restore();
    }

    function drawHound() {
      if (phase !== 'hound' || houndY <= 2) return;
      const hx = 480, hy = 425 - houndY;
      c.save(); c.translate(hx, hy);
      // Friendly spotted meadow hound
      rr(c, -26, -12, 52, 48, 16, '#b45309', '#451a03', 2);
      c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, 6, 16, 0, TAU); c.fill();
      // Floppy ears
      rr(c, -34, -10, 14, 30, 6, '#78350f');
      rr(c, 20, -10, 14, 30, 6, '#78350f');
      // Eyes & Nose
      c.fillStyle = '#090d16';
      c.beginPath(); c.arc(-8, -2, 3.5, 0, TAU); c.arc(8, -2, 3.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(0, 7, 6, 4, 0, 0, TAU); c.fill();
      // Caught Trophy Display or Playful Chuckle!
      if (houndCaught > 0) {
        txt(c, houndCaught === 2 ? 'DOUBLE CATCH!' : 'NICE SHOT!', 0, -34, 16, '#fde047', 'center', 900);
        for (let k = 0; k < houndCaught; k++) {
          const ox = houndCaught === 2 ? (k === 0 ? -24 : 24) : 0;
          c.fillStyle = skeet ? '#f97316' : '#22c55e';
          c.beginPath(); c.arc(ox, -16, 10, 0, TAU); c.fill();
        }
      } else {
        txt(c, 'HEH HEH!', 0, -30, 15, '#fb7185', 'center', 900);
      }
      c.restore();
    }

    function draw() {
      // Crisp Sunny Meadow Sky
      const sg = c.createLinearGradient(0, 0, 0, 420);
      sg.addColorStop(0, '#0284c7'); sg.addColorStop(0.65, '#38bdf8'); sg.addColorStop(1, '#bae6fd');
      c.fillStyle = sg; c.fillRect(0, 0, 960, 420);

      // Fluffy Clouds
      c.fillStyle = 'rgba(255,255,255,0.82)';
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 235 + time * 14) % 1140) - 90, cy = 64 + (i % 2) * 44;
        for (const [ox, oy, r] of [[0, 0, 26], [24, -8, 30], [50, 0, 24]]) {
          c.beginPath(); c.arc(cx + ox, cy + oy, r, 0, TAU); c.fill();
        }
      }

      // Rolling Green Hills & Oak Tree
      c.fillStyle = '#15803d';
      c.beginPath(); c.moveTo(0, 420); c.quadraticCurveTo(220, 290, 480, 380); c.quadraticCurveTo(750, 290, 960, 405); c.lineTo(960, 420); c.fill();
      if (!skeet) {
        // Classic Oak Tree on left
        c.fillStyle = '#78350f'; c.fillRect(92, 230, 34, 190);
        c.fillStyle = '#166534';
        for (const [tx, ty, r] of [[108, 195, 62], [70, 222, 42], [146, 222, 42]]) {
          c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill();
        }
      } else {
        // Skeet Trap Houses left & right
        rr(c, 16, 350, 56, 68, 6, '#78350f', '#fde047', 2);
        rr(c, 888, 350, 56, 68, 6, '#78350f', '#fde047', 2);
      }

      // Targets in Flight
      for (const t of targets) {
        if (!t.alive) continue;
        if (t.kind === 'duck') drawDuck(t);
        else {
          // Spinning Orange Clay Pigeon Disc!
          c.save(); c.translate(t.x, t.y);
          c.fillStyle = '#f97316'; c.beginPath(); c.ellipse(0, 0, t.r * t.scale, t.r * t.scale * 0.44, 0, 0, TAU); c.fill();
          c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.stroke();
          c.restore();
        }
      }

      // Celebratory Hound behind reeds
      drawHound();

      // Rustling Foreground Meadow Reeds!
      c.fillStyle = '#22c55e'; c.fillRect(0, 400, 960, 54);
      for (let x = 0; x < 960; x += 18) {
        const sway = Math.sin(time * 3 + x * 0.08) * 5;
        c.fillStyle = x % 36 === 0 ? '#16a34a' : '#4ade80';
        c.beginPath(); c.moveTo(x, 424); c.lineTo(x + 8 + sway, 376 + (x % 3) * 8); c.lineTo(x + 16, 424); c.fill();
      }

      // Feathers / Clay Shards & Gun Smoke
      for (const f of feathers) {
        c.fillStyle = f.col; c.fillRect(f.x - 4, f.y - 3, 8, 6);
      }
      for (const sm of smoke) {
        c.strokeStyle = `rgba(255,255,255,${clamp(sm.t * 3, 0, 1).toFixed(2)})`; c.lineWidth = 3;
        c.beginPath(); c.arc(sm.x, sm.y, sm.r, 0, TAU); c.stroke();
      }

      // Classic Bottom Arcade Tracker Bar (Shells, 10-Target Tracker + Pass Quota, Round!)
      c.fillStyle = '#090d16'; c.fillRect(0, 444, 960, 96);
      c.strokeStyle = '#22c55e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 444); c.lineTo(960, 444); c.stroke();

      // 3 Shotgun Shells Box
      rr(c, 22, 458, 152, 68, 10, '#111827', '#4ade80', 2);
      txt(c, 'SHOTS', 98, 513, 12, '#4ade80', 'center', 800);
      for (let i = 0; i < 3; i++) {
        const sx = 54 + i * 38;
        if (i < shells) {
          rr(c, sx - 7, 466, 14, 28, 3, '#ef4444', '#fef08a', 1.5);
          c.fillStyle = '#facc15'; c.fillRect(sx - 7, 486, 14, 8);
        } else {
          rr(c, sx - 7, 466, 14, 28, 3, '#1e293b', '#334155', 1);
        }
      }

      // 10-Target Hit Tracker + Blue Pass Quota Line!
      rr(c, 198, 458, 540, 68, 10, '#111827', '#4ade80', 2);
      txt(c, 'HIT', 230, 481, 15, '#4ade80', 'center', 900);
      const quota = quotaFor(round);
      for (let i = 0; i < 10; i++) {
        const tx = 278 + i * 44;
        const st = results[i];
        const col = st === 1 ? '#ef4444' : st === -1 ? '#334155' : '#f8fafc';
        c.fillStyle = col;
        c.beginPath(); c.arc(tx, 480, 10, 0, TAU); c.fill();
        if (i < quota) { c.fillStyle = '#38bdf8'; c.fillRect(tx - 15, 497, 30, 5); }
      }
      txt(c, `PASS QUOTA: ${quota}/10`, 468, 514, 11, '#38bdf8', 'center', 800);

      // Round Box
      rr(c, 762, 458, 176, 68, 10, '#111827', '#facc15', 2);
      txt(c, `ROUND ${round}`, 850, 482, 20, '#fde047', 'center', 900);
      txt(c, skeet ? 'CLAY SKEET' : 'CLASSIC DUCKS', 850, 509, 12, '#94a3b8', 'center', 800);

      // Muzzle White Flash
      if (muzzleT > 0) {
        c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(0, 0, 960, 444);
      }

      // Crisp Aiming Crosshair
      const cy = aimY - recoilY;
      c.save(); c.translate(aimX, cy);
      c.strokeStyle = '#ef4444'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-30, 0); c.lineTo(-10, 0); c.moveTo(10, 0); c.lineTo(30, 0); c.moveTo(0, -30); c.lineTo(0, -10); c.moveTo(0, 10); c.lineTo(0, 30); c.stroke();
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill();
      c.restore();

      if (banner.t > 0) drawBanner(c, banner.text, banner.sub, Math.min(1, banner.t * 1.4), '#4ade80');
    }

    return {
      update,
      draw,
      key(code) {
        if (code === 'Space' || code === 'Enter') shoot();
      },
      pointer(type, x, y) {
        aimX = clamp(x, 20, 940);
        aimY = clamp(y, 20, 434);
        if (type === 'down') shoot();
      }
    };
  }

  registerGame({
    id: 'duckhunt',
    title: 'Meadow Clay',
    cat: 'Arcade',
    counterpart: 'Duck Hunt / Clay Skeet',
    soundBank: 10,
    modes: ['Classic Ducks', 'Clay Skeet Pro'],
    modeDetails: [
      'Sunny retro meadow gallery! Aim with mouse/touch or keyboard, track 3 shells per volley, clear the 10-duck pass quota, and watch the hound celebrate!',
      'Clay Skeet Pro: high-speed orange clay pigeons launched from twin trap houses in crossing arcs!'
    ],
    description: 'Light-gun meadow gallery! Blast swooping ducks & crossing clay pigeons with 3 shells per volley, 10-target quota bar & celebratory hound.',
    guide: 'Mouse / Touch / Arrows|Aim Crosshair,Click / Space|Fire Shotgun (3 Shells)',
    mastery: [
      'Lead fast Golden Ducks and Clay Pigeons slightly ahead of their arc. Clear the blue Pass Quota bar every round!',
      'Hit both targets in a single volley (Double!)',
      'Clear Round 2 with 8 or more hits',
      'Score a Perfect 10/10 Round (or reach Round 4)'
    ],
    playTips: 'Wait a split second after launch until a duck levels out of its initial climb — or shoot right at the apex of a Clay Pigeon’s arc where its vertical speed slows to zero!',
    aliases: 'duck hunt clay skeet shooting gallery light gun crosshair bird hunter arcade retro',
    controller: ['Space'],
    create: createDuckHunt,
    cover(h) {
      const { c, rect, path, dot, ell, grad, sky, float, rr, txt } = h;
      sky('#0284c7', '#38bdf8', '#bae6fd');
      // Clouds & Green Hills
      dot(120, 62, 24, '#ffffffcc'); dot(148, 56, 28, '#ffffffcc'); dot(176, 64, 22, '#ffffffcc');
      path([0, 260, 180, 195, 390, 245, 600, 190, 600, 320, 0, 320], '#15803d');
      // Oak Tree left
      rect(42, 130, 28, 130, '#78350f');
      dot(56, 115, 48, '#166534'); dot(90, 135, 32, '#166534');
      // Swooping Mallard Duck right-center
      const dy = 112 + float * 8;
      ell(355, dy, 30, 16, '#16a34a');
      dot(380, dy - 12, 13, '#14532d');
      path([390, dy - 15, 408, dy - 10, 390, dy - 6], '#f97316');
      path([342, dy - 4, 322, dy - 30, 366, dy - 8], '#78350f');
      // Red Reticle locked onto duck!
      c.strokeStyle = '#ef4444'; c.lineWidth = 4;
      c.beginPath(); c.arc(365, dy - 4, 34, 0, TAU); c.stroke();
      path([318, dy - 4, 348, dy - 4], '#ffffff', 3); path([382, dy - 4, 412, dy - 4], '#ffffff', 3);
      path([365, dy - 50, 365, dy - 22], '#ffffff', 3); path([365, dy + 14, 365, dy + 42], '#ffffff', 3);
      // Tall foreground reeds + Hound peeking!
      rr(c, 192, 186, 56, 56, 18, '#b45309', '#451a03', 2);
      dot(220, 206, 16, '#fde68a'); dot(212, 198, 4, '#090d16'); dot(228, 198, 4, '#090d16');
      rect(0, 232, 600, 88, '#22c55e');
      for (let x = 0; x < 600; x += 22) path([x, 260, x + 11, 212, x + 22, 260], x % 44 ? '#16a34a' : '#4ade80');
      // Bottom 10-target mini bar
      rr(c, 160, 276, 280, 32, 8, '#090d16ee', '#4ade80', 2);
      for (let i = 0; i < 8; i++) dot(188 + i * 32, 292, 7, i < 6 ? '#ef4444' : '#f8fafc');
    }
  });
})();

})();
