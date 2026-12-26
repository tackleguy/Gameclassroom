// New Games Batch 17 — Deep Strategy, Tactics & RPGs
(() => {
'use strict';

// === Shared Batch-17 Helpers ===
const ri = (a, b) => a + Math.floor(gameRoll() * (b - a + 1));
const pick = arr => arr[Math.floor(gameRoll() * arr.length)];
const shuffle = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(gameRoll() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const inRect = (mx, my, x, y, w, h) => mx >= x && mx <= x + w && my >= y && my <= y + h;
const lerp = (a, b, t) => a + (b - a) * t;
const drawBar = (c, x, y, w, h, pct, col, bg = 'rgba(8,12,24,0.85)') => {
  const p = clamp(pct, 0, 1);
  rr(c, x, y, w, h, Math.min(4, h / 2), bg, 'rgba(255,255,255,0.16)', 1);
  if (p > 0.005) rr(c, x + 1, y + 1, Math.max(2, (w - 2) * p), Math.max(1, h - 2), Math.min(3, (h - 2) / 2), col);
};
const drawBtn = (c, x, y, w, h, label, opts = {}) => {
  const { active = false, hover = false, disabled = false, accent = '#38bdf8', sub = '', size = 14 } = opts;
  const fill = disabled ? 'rgba(15,23,42,0.55)' : active ? accent : hover ? 'rgba(30,45,74,0.95)' : 'rgba(13,20,36,0.92)';
  const stroke = disabled ? 'rgba(148,163,184,0.16)' : active ? '#ffffff' : hover ? accent : 'rgba(255,255,255,0.22)';
  rr(c, x, y, w, h, 9, fill, stroke, active ? 2 : 1.3);
  const tc = disabled ? '#64748b' : active ? '#06121f' : '#f1f5f9';
  if (sub) {
    txt(c, label, x + w / 2, y + h * 0.37, size, tc, 'center', 800);
    txt(c, sub, x + w / 2, y + h * 0.72, Math.max(10, size - 3), active ? '#0f172a' : '#94a3b8', 'center', 700);
  } else {
    txt(c, label, x + w / 2, y + h / 2 + 1, size, tc, 'center', 800);
  }
};
const playChord = (g, notes, dur = 0.22, wave = 'triangle', vol = 0.22) => {
  if (g.chord) g.chord(notes, dur, wave, vol);
  else if (g.note) for (let i = 0; i < notes.length; i++) g.note(notes[i], dur, wave, vol * 0.65);
};
const drawTooltip = (c, x, y, title, lines = [], accent = '#f5b841') => {
  const w = Math.max(152, Math.max(title.length * 7.6, ...lines.map(l => l.length * 6.5)) + 24);
  const h = 28 + lines.length * 16;
  const bx = clamp(x + 14, 12, 948 - w), by = clamp(y - h - 10, 12, 528 - h);
  c.save();
  rr(c, bx + 2, by + 4, w, h, 9, 'rgba(0,0,0,0.45)');
  rr(c, bx, by, w, h, 9, 'rgba(9,14,26,0.96)', accent, 1.5);
  txt(c, title, bx + 11, by + 15, 12, accent, 'left', 800);
  lines.forEach((ln, i) => txt(c, ln, bx + 11, by + 32 + i * 16, 11, '#e2e8f0', 'left', 600));
  c.restore();
};
const drawBanner = (c, title, sub = '', alpha = 1, accent = '#f5b841', cy = 128) => {
  if (alpha <= 0.02) return;
  const a = clamp(alpha, 0, 1);
  const w = Math.min(560, Math.max(320, title.length * 13 + 76));
  const h = sub ? 66 : 44;
  c.save(); c.globalAlpha = a;
  rr(c, 480 - w / 2, cy - h / 2, w, h, 14, 'rgba(8,12,24,0.94)', accent, 2.2);
  txt(c, title, 480, sub ? cy - 11 : cy + 1, 20, accent, 'center', 900);
  if (sub) txt(c, sub, 480, cy + 14, 12, '#e2e8f0', 'center', 700);
  c.restore();
};

// ============================================================================
// 1. roguelike — Depths of Dawn (Pixel Dungeon / Brogue)
// ============================================================================
function createRoguelike(g) {
  const c = g.ctx;
  const ironman = g.mode === 1;
  const GW = 21, GH = 13, TS = 32, OX = 18, OY = 60;
  const WEAPONS = [
    { name: 'Rusty Dagger', atk: 3, col: '#94a3b8' },
    { name: 'Iron Shortsword', atk: 6, col: '#cbd5e1' },
    { name: 'Steel Broadsword', atk: 9, col: '#38bdf8' },
    { name: 'Runic Halberd', atk: 13, col: '#a855f7' },
    { name: 'Dawnbreaker', atk: 18, col: '#f5b841' }
  ];
  const ARMORS = [
    { name: 'Cloth Tunic', def: 1, col: '#94a3b8' },
    { name: 'Leather Vest', def: 3, col: '#b45309' },
    { name: 'Chain Hauberk', def: 5, col: '#64748b' },
    { name: 'Knight Plate', def: 8, col: '#38bdf8' },
    { name: 'Aegis Mail', def: 11, col: '#f5b841' }
  ];
  const FOE_TYPES = [
    { id: 'rat', name: 'Cave Rat', minF: 1, maxF: 3, hp: 10, atk: 4, def: 0, xp: 8, gold: 10, col: '#a8a29e' },
    { id: 'slime', name: 'Moss Slime', minF: 1, maxF: 4, hp: 15, atk: 5, def: 1, xp: 12, gold: 14, col: '#4ade80' },
    { id: 'goblin', name: 'Goblin Scout', minF: 2, maxF: 6, hp: 18, atk: 7, def: 1, xp: 16, gold: 22, col: '#84cc16' },
    { id: 'bat', name: 'Shadow Bat', minF: 3, maxF: 7, hp: 20, atk: 9, def: 1, xp: 20, gold: 24, col: '#c084fc' },
    { id: 'skel', name: 'Bone Guard', minF: 4, maxF: 8, hp: 28, atk: 11, def: 3, xp: 28, gold: 32, col: '#e2e8f0' },
    { id: 'orc', name: 'Iron Orc', minF: 5, maxF: 9, hp: 38, atk: 14, def: 4, xp: 36, gold: 45, col: '#22c55e' },
    { id: 'imp', name: 'Flame Imp', minF: 6, maxF: 10, hp: 32, atk: 15, def: 2, xp: 40, gold: 50, col: '#f97316', ranged: true },
    { id: 'wraith', name: 'Dread Wraith', minF: 7, maxF: 10, hp: 44, atk: 18, def: 4, xp: 52, gold: 65, col: '#38bdf8' },
    { id: 'golem', name: 'Runic Golem', minF: 8, maxF: 10, hp: 62, atk: 20, def: 7, xp: 68, gold: 85, col: '#fbbf24' }
  ];

  let floor = 1, turn = 0, totalScore = 0, ended = false, time = 0;
  let grid = [], vis = [], items = [], foes = [], fxList = [], rooms = [];
  let stairs = { x: 1, y: 1 };
  let msg = 'Descend to Floor 10 and slay the Ancient Wyrm!';
  let hoverTile = null, mx = 0, my = 0;
  let walkTarget = null, walkTimer = 0;
  let starvTick = 0;
  let floorBannerTitle = '', floorBannerSub = '', floorBannerT = 0;
  const embers = Array.from({ length: 18 }, () => ({ ox: rand(-115, 115), oy: rand(-75, 75), r: rand(1.1, 2.3), spd: rand(14, 28), ph: rand(0, 6.28) }));

  const p = {
    x: 1, y: 1, vx: 1, vy: 1, ox: 0, oy: 0,
    hp: 40, maxHp: 40, baseAtk: 4, lv: 1, xp: 0, nextXp: 28,
    wpn: { ...WEAPONS[0], plus: 0 }, arm: { ...ARMORS[0], plus: 0 },
    potions: 2, lightnings: 1, teleports: 1, food: 2,
    hunger: 100, gold: 0, fireCd: 0, kills: 0
  };

  function addScore(pts) {
    totalScore += Math.round(pts * (ironman ? 1.4 : 1));
    g.score(totalScore);
  }

  function tileOk(x, y) { return x >= 0 && x < GW && y >= 0 && y < GH; }
  function isWalkable(x, y) { return tileOk(x, y) && grid[y][x] !== 0; }
  function foeAt(x, y) { return foes.find(f => f.hp > 0 && f.x === x && f.y === y); }

  function computeFOV() {
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (vis[y][x] === 2) vis[y][x] = 1;
    vis[p.y][p.x] = 2;
    const rad = 5.8;
    for (let a = 0; a < 96; a++) {
      const ang = (a / 96) * Math.PI * 2;
      const dx = Math.cos(ang) * 0.25, dy = Math.sin(ang) * 0.25;
      let rx = p.x + 0.5, ry = p.y + 0.5;
      for (let s = 0; s < rad * 4; s++) {
        rx += dx; ry += dy;
        const tx = Math.floor(rx), ty = Math.floor(ry);
        if (!tileOk(tx, ty)) break;
        vis[ty][tx] = 2;
        if (grid[ty][tx] === 0) break;
      }
    }
    for (const f of foes) {
      if (f.hp > 0 && vis[f.y][f.x] === 2) f.alert = true;
    }
  }

  function generateFloor(fl) {
    floor = fl;
    grid = Array.from({ length: GH }, () => Array(GW).fill(0));
    vis = Array.from({ length: GH }, () => Array(GW).fill(0));
    items = []; foes = []; rooms = []; walkTarget = null;

    const attempts = 70;
    for (let k = 0; k < attempts && rooms.length < 8; k++) {
      const rw = ri(3, 6), rh = ri(3, 5);
      const rx = ri(1, GW - rw - 2), ry = ri(1, GH - rh - 2);
      let overlap = false;
      for (const r of rooms) {
        if (rx <= r.x + r.w + 1 && rx + rw + 1 >= r.x && ry <= r.y + r.h + 1 && ry + rh + 1 >= r.y) {
          overlap = true; break;
        }
      }
      if (!overlap) {
        rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: Math.floor(rx + rw / 2), cy: Math.floor(ry + rh / 2) });
        for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) grid[y][x] = 1;
      }
    }
    if (rooms.length < 3) {
      rooms = [
        { x: 1, y: 1, w: 5, h: 4, cx: 3, cy: 3 },
        { x: 8, y: 4, w: 5, h: 5, cx: 10, cy: 6 },
        { x: 15, y: 7, w: 5, h: 4, cx: 17, cy: 9 }
      ];
      for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) grid[y][x] = 1;
    }
    const carveCorridor = (x1, y1, x2, y2) => {
      let cx = x1, cy = y1;
      const horizFirst = gameRoll() < 0.5;
      if (horizFirst) {
        while (cx !== x2) { grid[cy][cx] = 1; cx += Math.sign(x2 - cx); }
        while (cy !== y2) { grid[cy][cx] = 1; cy += Math.sign(y2 - cy); }
      } else {
        while (cy !== y2) { grid[cy][cx] = 1; cy += Math.sign(y2 - cy); }
        while (cx !== x2) { grid[cy][cx] = 1; cx += Math.sign(x2 - cx); }
      }
      grid[y2][x2] = 1;
    };
    for (let i = 1; i < rooms.length; i++) carveCorridor(rooms[i - 1].cx, rooms[i - 1].cy, rooms[i].cx, rooms[i].cy);
    if (rooms.length >= 4) carveCorridor(rooms[0].cx, rooms[0].cy, rooms[rooms.length - 1].cx, rooms[rooms.length - 1].cy);

    const startRoom = rooms[0];
    p.x = startRoom.cx; p.y = startRoom.cy; p.vx = p.x; p.vy = p.y;

    // Farthest room for stairs or Wyrm boss
    let farRoom = rooms[rooms.length - 1], bestD = -1;
    for (let i = 1; i < rooms.length; i++) {
      const d = dist(startRoom.cx, startRoom.cy, rooms[i].cx, rooms[i].cy);
      if (d > bestD) { bestD = d; farRoom = rooms[i]; }
    }
    if (fl < 10) {
      stairs = { x: farRoom.cx, y: farRoom.cy };
      grid[stairs.y][stairs.x] = 2;
    } else {
      stairs = { x: -1, y: -1 };
      const bossHp = ironman ? 195 : 155;
      foes.push({
        id: 'wyrm', name: 'Ancient Wyrm', boss: true,
        x: farRoom.cx, y: farRoom.cy, vx: farRoom.cx, vy: farRoom.cy, ox: 0, oy: 0,
        hp: bossHp, maxHp: bossHp, atk: ironman ? 26 : 21, def: 6, xp: 300, gold: 400,
        col: '#ef4444', alert: false, breathWarn: null, breathCd: 2
      });
    }

    const freeTileIn = r => {
      for (let t = 0; t < 25; t++) {
        const tx = ri(r.x, r.x + r.w - 1), ty = ri(r.y, r.y + r.h - 1);
        if ((tx !== p.x || ty !== p.y) && (tx !== stairs.x || ty !== stairs.y) && !foeAt(tx, ty) && !items.some(it => it.x === tx && it.y === ty)) {
          return { x: tx, y: ty };
        }
      }
      return null;
    };

    // Spawn enemies
    const pool = FOE_TYPES.filter(t => fl >= t.minF && fl <= t.maxF);
    const foeCount = (fl === 10 ? 4 : 3 + Math.floor(fl * 0.7)) + (ironman ? 1 : 0);
    for (let i = 0; i < foeCount; i++) {
      const r = rooms[ri(1, rooms.length - 1)];
      const pos = freeTileIn(r);
      if (!pos) continue;
      const tpl = pick(pool.length ? pool : FOE_TYPES);
      const scale = 1 + (fl - 1) * 0.08 + (ironman ? 0.16 : 0);
      const hp = Math.round(tpl.hp * scale);
      foes.push({
        ...tpl, x: pos.x, y: pos.y, vx: pos.x, vy: pos.y, ox: 0, oy: 0,
        hp, maxHp: hp, atk: Math.round(tpl.atk * (1 + (ironman ? 0.15 : 0))),
        alert: false
      });
    }

    // Spawn loot: gold, potions, scrolls, food, weapons/armor
    for (let i = 1; i < rooms.length; i++) {
      const r = rooms[i];
      const gpos = freeTileIn(r);
      if (gpos && gameRoll() < 0.75) items.push({ type: 'gold', x: gpos.x, y: gpos.y, val: ri(15, 30) + fl * 6 });
      const ipos = freeTileIn(r);
      if (ipos && gameRoll() < 0.62) {
        const roll = gameRoll();
        if (roll < 0.34) items.push({ type: 'potion', x: ipos.x, y: ipos.y });
        else if (roll < 0.56) items.push({ type: 'food', x: ipos.x, y: ipos.y });
        else if (roll < 0.76) items.push({ type: 'lightning', x: ipos.x, y: ipos.y });
        else items.push({ type: 'teleport', x: ipos.x, y: ipos.y });
      }
    }
    // Guaranteed food every floor (slightly rarer in ironman)
    if (!ironman || fl % 2 === 1) {
      const fp = freeTileIn(rooms[ri(1, rooms.length - 1)]);
      if (fp) items.push({ type: 'food', x: fp.x, y: fp.y });
    }
    // Guaranteed weapon or armor chest on floors 2, 4, 6, 8, 9
    if ([2, 4, 6, 8, 9].includes(fl)) {
      const tier = Math.min(4, Math.ceil(fl / 2));
      const cp = freeTileIn(rooms[ri(1, rooms.length - 1)]);
      if (cp) {
        const isWpn = fl % 4 === 2 || fl === 9;
        items.push({ type: isWpn ? 'weapon' : 'armor', tier, plus: gameRoll() < 0.35 ? 1 : 0, x: cp.x, y: cp.y });
      }
    }
    // Floor 10 bonus supplies
    if (fl === 10) {
      const sp = freeTileIn(rooms[0]);
      if (sp) items.push({ type: 'potion', x: sp.x, y: sp.y });
    }

    computeFOV();
    if (fl === 4) g.medal(0);
    if (fl === 8) g.medal(1);
    const fNames = ['', 'SUNKEN CRYPT', 'MOSS CATACOMBS', 'GOBLIN WARREN', 'BONE HALLS', 'IRON FOUNDRY', 'EMBER CAVERN', 'SHADOW VAULT', 'RUNIC SANCTUM', 'WYRM APPROACH', 'LAIR OF THE ANCIENT WYRM'];
    floorBannerTitle = fl === 10 ? '⚠ BOSS: ANCIENT WYRM!' : `FLOOR ${fl} · ${fNames[fl]}`;
    floorBannerSub = fl === 10 ? 'Dodge red dragonfire tiles and claim the Dawn Heart!' : `Descend deeper · ${foes.length} foes lurking`;
    floorBannerT = fl === 10 ? 2.6 : 1.7;
    if (fl > 1) {
      msg = fl === 10 ? 'Floor 10 — The Ancient Wyrm awakens! Slay it!' : `Descended to Floor ${fl}. Stay sharp!`;
      addScore(fl * 60);
      g.fx(fl === 10 ? 'boom' : 'clear');
      if (fl === 10) { g.flash?.('#ef4444', 0.22); playChord(g, [45, 48, 52, 57], 0.4, 'sawtooth', 0.22); }
      else playChord(g, [60, 64, 67], 0.22);
    }
  }

  function gainXp(n) {
    p.xp += n;
    while (p.xp >= p.nextXp) {
      p.xp -= p.nextXp;
      p.lv++;
      p.nextXp = Math.round(p.nextXp * 1.45);
      p.maxHp += 8;
      p.baseAtk += 1;
      p.hp = Math.min(p.maxHp, p.hp + 12);
      const px = OX + (p.x + 0.5) * TS, py = OY + (p.y + 0.5) * TS;
      g.popup(px, py - 14, `LEVEL ${p.lv}!`, '#f5b841');
      g.burst(px, py, '#f5b841', 22);
      g.ring?.(px, py, '#f5b841', 42);
      g.flash?.('#fde047', 0.14);
      playChord(g, [60, 64, 67, 72], 0.28);
      g.fx('medal');
      addScore(100);
      msg = `Reached Level ${p.lv}! Max HP +8, Base ATK +1.`;
    }
  }

  function killFoe(f) {
    f.hp = 0;
    p.kills++;
    const fx = OX + (f.x + 0.5) * TS, fy = OY + (f.y + 0.5) * TS;
    g.burst(fx, fy, f.col, f.boss ? 42 : 16);
    g.ring?.(fx, fy, f.col, f.boss ? 58 : 24);
    p.gold += f.gold;
    if (p.gold >= 600) g.medal(1);
    addScore(f.xp * 4 + f.gold);
    gainXp(f.xp);
    if (f.boss) {
      ended = true;
      g.medal(0); g.medal(1); g.medal(2);
      addScore(1200 + p.hp * 10);
      g.fx('medal');
      g.flash?.('#f5b841', 0.35);
      playChord(g, [60, 64, 67, 72], 0.35);
      g.over('Wyrm Slain!', `Conquered all 10 floors at Lv.${p.lv} with ${p.gold} gold`);
    }
  }

  function damagePlayer(dmg, srcName) {
    const taken = Math.max(1, dmg);
    p.hp -= taken;
    const px = OX + (p.x + 0.5) * TS, py = OY + (p.y + 0.5) * TS;
    g.popup(px, py - 10, `-${taken}`, '#f87171');
    g.burst(px, py, '#ef4444', 10);
    g.shake(4.5);
    g.fx('hit');
    if (p.hp <= 0 && !ended) {
      p.hp = 0;
      ended = true;
      g.over('Fallen in the Depths', `Slain by ${srcName} on Floor ${floor}`);
    }
  }

  function hasLOS(x1, y1, x2, y2) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 3;
    if (steps === 0) return true;
    for (let i = 1; i < steps; i++) {
      const tx = Math.floor(lerp(x1 + 0.5, x2 + 0.5, i / steps));
      const ty = Math.floor(lerp(y1 + 0.5, y2 + 0.5, i / steps));
      if (tx === x2 && ty === y2) return true;
      if (!tileOk(tx, ty) || grid[ty][tx] === 0) return false;
    }
    return true;
  }

  function enemyTurn() {
    if (ended) return;
    for (const f of foes) {
      if (f.hp <= 0 || ended) continue;
      const d = Math.abs(f.x - p.x) + Math.abs(f.y - p.y);
      if (!f.alert) {
        if (d <= 6 && vis[f.y][f.x] === 2) f.alert = true;
        else continue;
      }
      // Ancient Wyrm telegraphed breath attack
      if (f.boss) {
        if (f.breathWarn) {
          const hit = f.breathWarn.some(t => t.x === p.x && t.y === p.y);
          for (const t of f.breathWarn) {
            fxList.push({ type: 'fire', x: OX + (t.x + 0.5) * TS, y: OY + (t.y + 0.5) * TS, ttl: 0.42, max: 0.42, r: 17 });
          }
          g.fx('boom'); g.shake(6);
          if (hit) {
            const bDmg = Math.max(6, f.atk + 6 - (p.arm.def + p.arm.plus));
            damagePlayer(bDmg, 'Wyrm Flame');
            msg = `The Ancient Wyrm engulfs you in dragonfire (-${bDmg})!`;
          } else {
            msg = 'You dodged the Wyrm’s dragonfire!';
          }
          f.breathWarn = null;
          f.breathCd = 3;
          continue;
        }
        if (f.breathCd > 0) f.breathCd--;
        if (f.breathCd === 0 && d <= 4 && vis[f.y][f.x] === 2) {
          const tiles = [];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const tx = p.x + dx, ty = p.y + dy;
            if (isWalkable(tx, ty) && (tx !== f.x || ty !== f.y)) tiles.push({ x: tx, y: ty });
          }
          f.breathWarn = tiles;
          msg = 'The Ancient Wyrm inhales deeply! Step out of the red tiles!';
          g.fx('tap');
          continue;
        }
      }

      if (d === 1) {
        f.ox = (p.x - f.x) * 10; f.oy = (p.y - f.y) * 10;
        const dmg = Math.max(1, f.atk - (p.arm.def + p.arm.plus) + ri(-1, 1));
        damagePlayer(dmg, f.name);
        msg = `${f.name} strikes you for ${dmg} dmg!`;
        continue;
      }

      if (f.ranged && d <= 4 && d > 1 && hasLOS(f.x, f.y, p.x, p.y) && gameRoll() < 0.65) {
        fxList.push({
          type: 'bolt', x1: OX + (f.x + 0.5) * TS, y1: OY + (f.y + 0.5) * TS,
          x2: OX + (p.x + 0.5) * TS, y2: OY + (p.y + 0.5) * TS, col: '#f97316', ttl: 0.24, max: 0.24
        });
        const dmg = Math.max(1, f.atk - 2 - (p.arm.def + p.arm.plus));
        damagePlayer(dmg, f.name);
        msg = `${f.name} hurls an ember bolt (-${dmg})!`;
        continue;
      }

      // Move closer along best axis
      const sx = Math.sign(p.x - f.x), sy = Math.sign(p.y - f.y);
      const tries = Math.abs(p.x - f.x) >= Math.abs(p.y - f.y)
        ? [[sx, 0], [0, sy], [sx, sy]]
        : [[0, sy], [sx, 0], [sx, sy]];
      for (const [mx2, my2] of tries) {
        if (!mx2 && !my2) continue;
        if (mx2 && my2) continue; // cardinal move
        const nx = f.x + mx2, ny = f.y + my2;
        if (isWalkable(nx, ny) && !foeAt(nx, ny) && (nx !== p.x || ny !== p.y)) {
          f.x = nx; f.y = ny; break;
        }
      }
    }
  }

  function advanceTurn() {
    turn++;
    if (p.fireCd > 0) p.fireCd--;
    p.hunger = Math.max(0, p.hunger - (ironman ? 1.35 : 0.95));
    if (p.hunger <= 0) {
      starvTick++;
      if (starvTick >= 3) {
        starvTick = 0;
        damagePlayer(1, 'Starvation');
        msg = 'You are starving! Eat a Food Ration (4)!';
      }
    } else {
      starvTick = 0;
    }
    enemyTurn();
    computeFOV();
  }

  function pickupAt(x, y) {
    const idx = items.findIndex(it => it.x === x && it.y === y);
    if (idx < 0) return;
    const it = items[idx];
    const px = OX + (x + 0.5) * TS, py = OY + (y + 0.5) * TS;
    items.splice(idx, 1);
    if (it.type === 'gold') {
      p.gold += it.val;
      if (p.gold >= 600) g.medal(1);
      addScore(it.val * 2);
      g.popup(px, py, `+${it.val}g`, '#f5b841');
      g.fx('score');
      msg = `Found ${it.val} gold coins.`;
    } else if (it.type === 'potion') {
      p.potions++;
      g.popup(px, py, '+Potion', '#f43f5e');
      g.fx('score');
      msg = 'Picked up a Healing Potion (1).';
    } else if (it.type === 'lightning') {
      p.lightnings++;
      g.popup(px, py, '+Lightning', '#38bdf8');
      g.fx('score');
      msg = 'Picked up a Scroll of Lightning (2).';
    } else if (it.type === 'teleport') {
      p.teleports++;
      g.popup(px, py, '+Teleport', '#c084fc');
      g.fx('score');
      msg = 'Picked up a Scroll of Teleport (3).';
    } else if (it.type === 'food') {
      p.food++;
      g.popup(px, py, '+Ration', '#f59e0b');
      g.fx('score');
      msg = 'Picked up a Food Ration (4).';
    } else if (it.type === 'weapon') {
      const w = { ...WEAPONS[it.tier], plus: it.plus };
      if (w.atk + w.plus > p.wpn.atk + p.wpn.plus) {
        p.wpn = w;
        g.popup(px, py, w.name + (w.plus ? `+${w.plus}` : ''), w.col);
        g.burst(px, py, w.col, 16);
        g.fx('clear');
        msg = `Equipped ${w.name}${w.plus ? '+' + w.plus : ''} (ATK +${w.atk + w.plus})!`;
        addScore(80);
      } else {
        p.gold += 35; addScore(40);
        g.popup(px, py, '+35g (sold)', '#f5b841');
        msg = `Sold spare ${w.name} for 35g.`;
      }
    } else if (it.type === 'armor') {
      const a = { ...ARMORS[it.tier], plus: it.plus };
      if (a.def + a.plus > p.arm.def + p.arm.plus) {
        p.arm = a;
        g.popup(px, py, a.name + (a.plus ? `+${a.plus}` : ''), a.col);
        g.burst(px, py, a.col, 16);
        g.fx('clear');
        msg = `Equipped ${a.name}${a.plus ? '+' + a.plus : ''} (DEF +${a.def + a.plus})!`;
        addScore(80);
      } else {
        p.gold += 35; addScore(40);
        g.popup(px, py, '+35g (sold)', '#f5b841');
        msg = `Sold spare ${a.name} for 35g.`;
      }
    }
  }

  function stepPlayer(dx, dy) {
    if (ended) return;
    const nx = p.x + dx, ny = p.y + dy;
    if (!isWalkable(nx, ny)) {
      p.ox = dx * 4; p.oy = dy * 4;
      walkTarget = null;
      return;
    }
    const target = foeAt(nx, ny);
    if (target) {
      walkTarget = null;
      p.ox = dx * 11; p.oy = dy * 11;
      const crit = gameRoll() < 0.16;
      const base = p.baseAtk + p.wpn.atk + p.wpn.plus - target.def + ri(-1, 2);
      const dmg = Math.max(1, Math.round(base * (crit ? 1.6 : 1)));
      target.hp -= dmg;
      const fx = OX + (target.x + 0.5) * TS, fy = OY + (target.y + 0.5) * TS;
      fxList.push({ type: 'slash', x: fx, y: fy, ttl: 0.18, max: 0.18, crit });
      g.popup(fx, fy - 10, crit ? `${dmg}!` : `-${dmg}`, crit ? '#f5b841' : '#ffffff');
      g.burst(fx, fy, crit ? '#f5b841' : '#f8fafc', crit ? 18 : 8);
      if (crit) { g.flash?.('#fde047', 0.14); g.ring?.(fx, fy, '#fde047', 26); g.note?.(76, 0.12, 'triangle', 0.2); }
      g.fx('hit');
      g.hitstop?.(crit ? 0.038 : 0.015);
      if (target.hp <= 0) {
        msg = `Defeated ${target.name} (+${target.xp} XP, +${target.gold}g)!`;
        killFoe(target);
      } else {
        msg = `Hit ${target.name} for ${dmg}${crit ? ' CRIT!' : ''} (${target.hp}/${target.maxHp} HP).`;
      }
      advanceTurn();
      return;
    }
    p.x = nx; p.y = ny;
    g.fx('tap');
    pickupAt(nx, ny);
    if (nx === stairs.x && ny === stairs.y) {
      walkTarget = null;
      msg = 'Stairs down! Press Space or click Stairs to descend.';
    }
    advanceTurn();
  }

  function castFireball() {
    if (ended) return;
    if (p.fireCd > 0) { msg = `Fireball recharging (${p.fireCd} turns).`; g.fx('click'); return; }
    const visFoes = foes.filter(f => f.hp > 0 && vis[f.y][f.x] === 2);
    if (!visFoes.length) { msg = 'No visible enemies in range for Fireball!'; g.fx('click'); return; }
    visFoes.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
    const tgt = visFoes[0];
    p.fireCd = 6;
    const dmg = 10 + floor * 2 + p.lv;
    const tx = OX + (tgt.x + 0.5) * TS, ty = OY + (tgt.y + 0.5) * TS;
    fxList.push({
      type: 'bolt', x1: OX + (p.x + 0.5) * TS, y1: OY + (p.y + 0.5) * TS,
      x2: tx, y2: ty, col: '#fb923c', ttl: 0.22, max: 0.22
    });
    fxList.push({ type: 'fire', x: tx, y: ty, ttl: 0.38, max: 0.38, r: 44 });
    g.fx('boom'); g.shake(5); g.ring?.(tx, ty, '#fb923c', 48);
    let hits = 0;
    for (const f of foes) {
      if (f.hp > 0 && Math.abs(f.x - tgt.x) <= 1 && Math.abs(f.y - tgt.y) <= 1) {
        f.hp -= dmg; hits++;
        g.popup(OX + (f.x + 0.5) * TS, OY + (f.y + 0.5) * TS - 8, `-${dmg}`, '#fb923c');
        if (f.hp <= 0) killFoe(f);
      }
    }
    msg = `Fireball scorches ${hits} foe${hits > 1 ? 's' : ''} for ${dmg} dmg!`;
    advanceTurn();
  }

  function useItem(kind) {
    if (ended) return;
    const px = OX + (p.x + 0.5) * TS, py = OY + (p.y + 0.5) * TS;
    if (kind === 'potion') {
      if (p.potions <= 0) { msg = 'No Healing Potions left!'; g.fx('click'); return; }
      p.potions--;
      const heal = Math.round(p.maxHp * 0.5);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      g.popup(px, py - 10, `+${heal} HP`, '#4ade80');
      g.burst(px, py, '#4ade80', 14);
      g.fx('score');
      msg = `Drank Healing Potion (+${heal} HP).`;
      advanceTurn();
    } else if (kind === 'lightning') {
      if (p.lightnings <= 0) { msg = 'No Lightning Scrolls left!'; g.fx('click'); return; }
      const visFoes = foes.filter(f => f.hp > 0 && vis[f.y][f.x] === 2);
      if (!visFoes.length) { msg = 'No visible enemies to strike!'; g.fx('click'); return; }
      p.lightnings--;
      const dmg = 14 + floor * 3;
      g.fx('boom'); g.shake(6); g.flash?.('#38bdf8', 0.25);
      for (const f of visFoes) {
        const fx = OX + (f.x + 0.5) * TS, fy = OY + (f.y + 0.5) * TS;
        fxList.push({ type: 'bolt', x1: px, y1: py, x2: fx, y2: fy, col: '#38bdf8', ttl: 0.3, max: 0.3 });
        f.hp -= dmg;
        g.popup(fx, fy - 10, `-${dmg}`, '#38bdf8');
        if (f.hp <= 0) killFoe(f);
      }
      msg = `Lightning Scroll zaps ${visFoes.length} enemies for ${dmg} dmg!`;
      advanceTurn();
    } else if (kind === 'teleport') {
      if (p.teleports <= 0) { msg = 'No Teleport Scrolls left!'; g.fx('click'); return; }
      p.teleports--;
      const cands = [];
      for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
        if (grid[y][x] === 1 && !foeAt(x, y) && dist(x, y, p.x, p.y) > 4) cands.push({ x, y });
      }
      if (cands.length) {
        const dst = pick(cands);
        p.x = dst.x; p.y = dst.y; p.vx = dst.x; p.vy = dst.y;
        const nx = OX + (p.x + 0.5) * TS, ny = OY + (p.y + 0.5) * TS;
        g.burst(nx, ny, '#c084fc', 20); g.ring?.(nx, ny, '#c084fc', 34);
        g.fx('clear');
        msg = 'Blinked across the dungeon!';
      }
      computeFOV();
    } else if (kind === 'food') {
      if (p.food <= 0) { msg = 'No Food Rations left!'; g.fx('click'); return; }
      p.food--;
      p.hunger = Math.min(100, p.hunger + 65);
      p.hp = Math.min(p.maxHp, p.hp + 6);
      g.popup(px, py - 10, '+65 Food', '#f59e0b');
      g.fx('score');
      msg = 'Ate Food Ration (+65 Hunger, +6 HP).';
      advanceTurn();
    }
  }

  function waitOrDescend() {
    if (ended) return;
    if (p.x === stairs.x && p.y === stairs.y && floor < 10) {
      generateFloor(floor + 1);
      return;
    }
    if (p.hunger > 20 && p.hp < p.maxHp && !foes.some(f => f.hp > 0 && vis[f.y][f.x] === 2)) {
      p.hp = Math.min(p.maxHp, p.hp + 2);
    }
    msg = 'You wait a moment and listen...';
    advanceTurn();
  }

  const PANEL_BTNS = () => [
    { id: 'fire', x: 712, y: 244, w: 226, h: 36, label: p.fireCd ? `Fireball (${p.fireCd}t)` : 'F · Fireball Spell', accent: '#f97316', disabled: p.fireCd > 0 },
    { id: 'potion', x: 712, y: 288, w: 109, h: 38, label: `1 · Potion`, sub: `×${p.potions}`, accent: '#f43f5e', disabled: p.potions <= 0 },
    { id: 'lightning', x: 829, y: 288, w: 109, h: 38, label: `2 · Bolt`, sub: `×${p.lightnings}`, accent: '#38bdf8', disabled: p.lightnings <= 0 },
    { id: 'teleport', x: 712, y: 334, w: 109, h: 38, label: `3 · Blink`, sub: `×${p.teleports}`, accent: '#c084fc', disabled: p.teleports <= 0 },
    { id: 'food', x: 829, y: 334, w: 109, h: 38, label: `4 · Ration`, sub: `×${p.food}`, accent: '#f59e0b', disabled: p.food <= 0 },
    { id: 'wait', x: 712, y: 382, w: 226, h: 36, label: (p.x === stairs.x && p.y === stairs.y) ? 'SPACE · Descend Stairs' : 'SPACE · Wait / Rest', accent: (p.x === stairs.x && p.y === stairs.y) ? '#4ade80' : '#64748b' }
  ];

  generateFloor(1);

  return {
    update(dt) {
      time += dt;
      if (floorBannerT > 0) floorBannerT -= dt;
      p.vx = lerp(p.vx, p.x, Math.min(1, dt * 18));
      p.vy = lerp(p.vy, p.y, Math.min(1, dt * 18));
      p.ox *= Math.pow(0.001, dt);
      p.oy *= Math.pow(0.001, dt);
      for (const f of foes) {
        f.vx = lerp(f.vx, f.x, Math.min(1, dt * 16));
        f.vy = lerp(f.vy, f.y, Math.min(1, dt * 16));
        f.ox *= Math.pow(0.001, dt);
        f.oy *= Math.pow(0.001, dt);
      }
      for (let i = fxList.length - 1; i >= 0; i--) {
        fxList[i].ttl -= dt;
        if (fxList[i].ttl <= 0) fxList.splice(i, 1);
      }
      if (walkTarget && !ended) {
        walkTimer -= dt;
        if (walkTimer <= 0) {
          walkTimer = 0.095;
          const sawDanger = foes.some(f => f.hp > 0 && vis[f.y][f.x] === 2);
          if ((p.x === walkTarget.x && p.y === walkTarget.y) || sawDanger) {
            walkTarget = null;
          } else {
            const dx = Math.sign(walkTarget.x - p.x), dy = Math.sign(walkTarget.y - p.y);
            if (dx && isWalkable(p.x + dx, p.y) && !foeAt(p.x + dx, p.y)) stepPlayer(dx, 0);
            else if (dy && isWalkable(p.x, p.y + dy) && !foeAt(p.x, p.y + dy)) stepPlayer(0, dy);
            else walkTarget = null;
          }
        }
      }
    },
    draw() {
      // Background
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#0a0c14'); bg.addColorStop(1, '#111422');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Top HUD bar
      rr(c, 16, 10, 928, 42, 10, 'rgba(15,20,34,0.92)', 'rgba(255,255,255,0.12)', 1.2);
      txt(c, `DEPTHS OF DAWN`, 32, 31, 16, '#f5b841', 'left', 900);
      txt(c, `Floor ${floor}/10${ironman ? ' · IRONMAN' : ''}`, 215, 31, 14, ironman ? '#f87171' : '#93c5fd', 'left', 700);
      txt(c, `Lv.${p.lv}`, 415, 31, 14, '#fde047', 'left', 800);
      drawBar(c, 456, 23, 95, 16, p.xp / p.nextXp, '#a855f7');
      txt(c, `XP`, 503, 31, 10, '#fff', 'center', 700);
      txt(c, `Gold ${p.gold}`, 580, 31, 14, '#f5b841', 'left', 800);
      txt(c, `Kills ${p.kills}`, 690, 31, 14, '#cbd5e1', 'left', 700);
      txt(c, `Turn ${turn}`, 815, 31, 14, '#94a3b8', 'left', 700);

      // Dungeon viewport frame
      rr(c, OX - 4, OY - 4, GW * TS + 8, GH * TS + 8, 10, '#06070c', 'rgba(245,184,65,0.25)', 1.5);
      const flicker = Math.sin(time * 8.5) * 0.04 + Math.sin(time * 13.7) * 0.025;

      // Draw tiles
      for (let y = 0; y < GH; y++) {
        for (let x = 0; x < GW; x++) {
          const sx = OX + x * TS, sy = OY + y * TS;
          const v = vis[y][x];
          if (v === 0) {
            c.fillStyle = '#070910';
            c.fillRect(sx, sy, TS, TS);
            continue;
          }
          const t = grid[y][x];
          if (t === 0) {
            c.fillStyle = (x + y) % 2 ? '#23283c' : '#1e2336';
            c.fillRect(sx, sy, TS, TS);
            c.fillStyle = '#333b56';
            c.fillRect(sx + 1, sy + 1, TS - 2, 5);
            c.strokeStyle = '#121521'; c.lineWidth = 1;
            c.strokeRect(sx + 0.5, sy + 0.5, TS - 1, TS - 1);
          } else {
            const checker = (x + y) % 2;
            c.fillStyle = checker ? '#191d2b' : '#151926';
            c.fillRect(sx, sy, TS, TS);
            c.fillStyle = 'rgba(255,255,255,0.03)';
            c.fillRect(sx + 2, sy + 2, TS - 4, TS - 4);
            if (t === 2) {
              // Glowing stone stairs
              rr(c, sx + 3, sy + 3, TS - 6, TS - 6, 4, '#292524', '#f5b841', 1.6);
              for (let st = 0; st < 4; st++) {
                c.fillStyle = st % 2 ? '#78716c' : '#57534e';
                c.fillRect(sx + 6 + st * 4, sy + 6 + st * 5, TS - 12 - st * 4, 4);
              }
            }
          }
          // Torchlight warmth or Fog of War dim
          if (v === 1) {
            c.fillStyle = 'rgba(5,7,14,0.66)';
            c.fillRect(sx, sy, TS, TS);
          } else {
            const d = dist(x, y, p.vx, p.vy);
            const warm = clamp((1 - d / 6.2) * (0.16 + flicker), 0, 0.25);
            if (warm > 0.01) {
              c.fillStyle = `rgba(255,180,75,${warm.toFixed(3)})`;
              c.fillRect(sx, sy, TS, TS);
            }
          }
        }
      }

      // Wyrm breath warning tiles
      for (const f of foes) {
        if (f.hp > 0 && f.breathWarn) {
          const pulse = 0.38 + Math.sin(time * 12) * 0.16;
          for (const bt of f.breathWarn) {
            const sx = OX + bt.x * TS, sy = OY + bt.y * TS;
            rr(c, sx + 2, sy + 2, TS - 4, TS - 4, 4, `rgba(239,68,68,${pulse})`, '#fca5a5', 1.5);
          }
        }
      }

      // Hover highlight
      if (hoverTile && tileOk(hoverTile.x, hoverTile.y) && vis[hoverTile.y][hoverTile.x] > 0 && grid[hoverTile.y][hoverTile.x] !== 0) {
        c.strokeStyle = 'rgba(245,184,65,0.65)'; c.lineWidth = 1.8;
        c.strokeRect(OX + hoverTile.x * TS + 1, OY + hoverTile.y * TS + 1, TS - 2, TS - 2);
      }

      // Draw items
      for (const it of items) {
        if (vis[it.y][it.x] < 2) continue;
        const cx = OX + (it.x + 0.5) * TS, cy = OY + (it.y + 0.5) * TS + Math.sin(time * 4 + it.x) * 1.6;
        if (it.type === 'gold') {
          c.fillStyle = '#f5b841'; c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fef08a'; c.beginPath(); c.arc(cx - 2, cy - 2, 2.2, 0, Math.PI * 2); c.fill();
        } else if (it.type === 'potion') {
          rr(c, cx - 5, cy - 3, 10, 10, 4, '#f43f5e', '#fda4af', 1);
          c.fillStyle = '#cbd5e1'; c.fillRect(cx - 2.5, cy - 7, 5, 4);
        } else if (it.type === 'lightning' || it.type === 'teleport') {
          rr(c, cx - 6, cy - 5, 12, 10, 2, '#fef3c7', it.type === 'lightning' ? '#38bdf8' : '#c084fc', 1.6);
          txt(c, it.type === 'lightning' ? '⚡' : '✦', cx, cy + 0.5, 9, it.type === 'lightning' ? '#0284c7' : '#7e22ce');
        } else if (it.type === 'food') {
          rr(c, cx - 6, cy - 4, 12, 9, 4, '#d97706', '#fde68a', 1);
        } else if (it.type === 'weapon' || it.type === 'armor') {
          const col = it.type === 'weapon' ? WEAPONS[it.tier].col : ARMORS[it.tier].col;
          rr(c, cx - 7, cy - 6, 14, 12, 3, '#451a03', col, 1.8);
          c.fillStyle = col; c.fillRect(cx - 2, cy - 2, 4, 4);
        }
      }

      // Draw enemies
      for (const f of foes) {
        if (f.hp <= 0 || vis[f.y][f.x] < 2) continue;
        const cx = OX + (f.vx + 0.5) * TS + f.ox, cy = OY + (f.vy + 0.5) * TS + f.oy;
        const bob = Math.sin(time * 5 + f.x) * 1.5;
        if (f.boss) {
          // Ancient Wyrm
          c.fillStyle = 'rgba(239,68,68,0.22)';
          c.beginPath(); c.arc(cx, cy, 19 + Math.sin(time * 6) * 2, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#b91c1c';
          c.beginPath();
          c.moveTo(cx - 15, cy - 6 + bob); c.lineTo(cx - 6, cy - 13 + bob); c.lineTo(cx, cy - 5 + bob);
          c.lineTo(cx + 6, cy - 13 + bob); c.lineTo(cx + 15, cy - 6 + bob);
          c.lineTo(cx + 11, cy + 12 + bob); c.lineTo(cx - 11, cy + 12 + bob); c.closePath(); c.fill();
          c.fillStyle = '#fbbf24'; c.fillRect(cx - 6, cy - 3 + bob, 4, 3); c.fillRect(cx + 2, cy - 3 + bob, 4, 3);
        } else {
          c.fillStyle = 'rgba(0,0,0,0.4)';
          c.beginPath(); c.ellipse(cx, cy + 10, 9, 4, 0, 0, Math.PI * 2); c.fill();
          rr(c, cx - 9, cy - 9 + bob, 18, 18, f.id === 'slime' ? 8 : 5, f.col, '#0f172a', 1.6);
          c.fillStyle = '#0f172a';
          c.fillRect(cx - 5, cy - 3 + bob, 3, 3); c.fillRect(cx + 2, cy - 3 + bob, 3, 3);
          if (f.ranged) { c.fillStyle = '#fef08a'; c.beginPath(); c.arc(cx, cy - 11 + bob, 3, 0, Math.PI * 2); c.fill(); }
        }
        drawBar(c, cx - 12, cy - 17, 24, 4, f.hp / f.maxHp, f.boss ? '#f5b841' : '#ef4444');
      }

      // Flickering Dungeon Torchlight Halo & Drifting Embers
      const px = OX + (p.vx + 0.5) * TS + p.ox, py = OY + (p.vy + 0.5) * TS + p.oy;
      c.save();
      c.beginPath(); c.rect(OX, OY, GW * TS, GH * TS); c.clip();
      const th = c.createRadialGradient(px, py, 8, px, py, 168);
      th.addColorStop(0, `rgba(255,190,90,${(0.14 + flicker * 0.5).toFixed(3)})`);
      th.addColorStop(1, 'rgba(255,140,40,0)');
      c.fillStyle = th; c.beginPath(); c.arc(px, py, 168, 0, Math.PI * 2); c.fill();
      for (const em of embers) {
        const ex = px + em.ox + Math.sin(time * 2.1 + em.ph) * 18;
        const ey = py + em.oy - ((time * em.spd + em.ph * 22) % 90) + 45;
        const tx2 = Math.floor((ex - OX) / TS), ty2 = Math.floor((ey - OY) / TS);
        if (tileOk(tx2, ty2) && vis[ty2][tx2] === 2) {
          c.fillStyle = `rgba(255,${170 + Math.floor(em.ph * 12) % 65},70,${0.35 + 0.45 * Math.sin(time * 7 + em.ph)})`;
          c.beginPath(); c.arc(ex, ey, em.r, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();

      // Draw Player
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath(); c.ellipse(px, py + 11, 10, 4.5, 0, 0, Math.PI * 2); c.fill();
      // Hero cape + body + helm + glowing blade
      rr(c, px - 8, py - 8, 16, 17, 5, '#2563eb', '#93c5fd', 1.6);
      rr(c, px - 6, py - 12, 12, 8, 4, '#e2e8f0', '#334155', 1.2);
      c.fillStyle = '#0f172a'; c.fillRect(px - 3, py - 9, 6, 2.5);
      // Weapon glint
      c.strokeStyle = p.wpn.col; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(px + 8, py + 2); c.lineTo(px + 13, py - 9); c.stroke();

      // Draw FX
      for (const fx of fxList) {
        const a = fx.ttl / fx.max;
        c.save(); c.globalAlpha = a;
        if (fx.type === 'slash') {
          c.strokeStyle = fx.crit ? '#fde047' : '#ffffff'; c.lineWidth = fx.crit ? 4.5 : 3;
          c.beginPath(); c.arc(fx.x, fx.y, fx.crit ? 17 : 13, -Math.PI * 0.75, Math.PI * 0.25); c.stroke();
          c.beginPath(); c.moveTo(fx.x - 11, fx.y - 11); c.lineTo(fx.x + 11, fx.y + 11); c.stroke();
        } else if (fx.type === 'bolt') {
          c.strokeStyle = fx.col; c.lineWidth = 4;
          c.beginPath(); c.moveTo(fx.x1, fx.y1);
          c.lineTo((fx.x1 + fx.x2) / 2 + (gameRoll() - 0.5) * 14, (fx.y1 + fx.y2) / 2 + (gameRoll() - 0.5) * 14);
          c.lineTo(fx.x2, fx.y2); c.stroke();
        } else if (fx.type === 'fire') {
          const gr = c.createRadialGradient(fx.x, fx.y, 2, fx.x, fx.y, fx.r);
          gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.5, '#f97316'); gr.addColorStop(1, 'rgba(239,68,68,0)');
          c.fillStyle = gr; c.beginPath(); c.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      // Right RPG Character Sheet Panel
      rr(c, 702, 58, 244, 422, 12, 'rgba(13,18,32,0.94)', 'rgba(255,255,255,0.14)', 1.3);
      txt(c, 'HERO STATUS', 824, 77, 13, '#94a3b8', 'center', 800);
      txt(c, `HP ${p.hp}/${p.maxHp}`, 716, 102, 13, '#fca5a5', 'left', 700);
      drawBar(c, 716, 113, 216, 13, p.hp / p.maxHp, p.hp / p.maxHp < 0.3 ? '#ef4444' : '#22c55e');
      txt(c, `HUNGER ${Math.ceil(p.hunger)}%`, 716, 141, 12, p.hunger < 25 ? '#f87171' : '#fcd34d', 'left', 700);
      drawBar(c, 716, 151, 216, 10, p.hunger / 100, p.hunger < 25 ? '#ef4444' : '#f59e0b');

      // Gear stats
      rr(c, 712, 172, 226, 62, 8, 'rgba(20,28,48,0.85)', 'rgba(255,255,255,0.1)', 1);
      txt(c, `⚔ ${p.wpn.name}${p.wpn.plus ? '+' + p.wpn.plus : ''}`, 722, 190, 12, p.wpn.col, 'left', 700);
      txt(c, `ATK ${p.baseAtk + p.wpn.atk + p.wpn.plus}`, 928, 190, 12, '#f8fafc', 'right', 800);
      txt(c, `🛡 ${p.arm.name}${p.arm.plus ? '+' + p.arm.plus : ''}`, 722, 216, 12, p.arm.col, 'left', 700);
      txt(c, `DEF ${p.arm.def + p.arm.plus}`, 928, 216, 12, '#f8fafc', 'right', 800);

      // Action buttons
      for (const b of PANEL_BTNS()) {
        drawBtn(c, b.x, b.y, b.w, b.h, b.label, {
          accent: b.accent, sub: b.sub, disabled: b.disabled,
          hover: !b.disabled && inRect(mx, my, b.x, b.y, b.w, b.h), size: 12
        });
      }

      // Enemy hover / nearby info box
      const nearFoe = (hoverTile && vis[hoverTile.y]?.[hoverTile.x] === 2 && foeAt(hoverTile.x, hoverTile.y))
        || foes.find(f => f.hp > 0 && vis[f.y][f.x] === 2);
      rr(c, 712, 428, 226, 42, 8, 'rgba(20,28,48,0.85)', 'rgba(255,255,255,0.1)', 1);
      if (nearFoe) {
        txt(c, nearFoe.name, 722, 442, 12, nearFoe.col, 'left', 800);
        txt(c, `HP ${nearFoe.hp}/${nearFoe.maxHp} · ATK ${nearFoe.atk}`, 722, 459, 11, '#cbd5e1', 'left', 600);
      } else {
        txt(c, 'Area quiet — explore!', 825, 449, 12, '#64748b', 'center', 600);
      }

      // Bottom combat log
      rr(c, 16, 488, 928, 42, 10, 'rgba(13,18,32,0.94)', 'rgba(255,255,255,0.12)', 1.2);
      txt(c, msg, 32, 509, 14, '#e2e8f0', 'left', 700);

      // Crisp Hover Tooltip for visible enemy, item, or stairs
      if (hoverTile && vis[hoverTile.y]?.[hoverTile.x] === 2) {
        const hf = foeAt(hoverTile.x, hoverTile.y);
        const hi = items.find(it => it.x === hoverTile.x && it.y === hoverTile.y);
        if (hf) {
          drawTooltip(c, mx, my, hf.name + (hf.boss ? ' (BOSS)' : ''), [
            `HP: ${hf.hp}/${hf.maxHp} · ATK: ${hf.atk} · DEF: ${hf.def}`,
            hf.ranged ? 'Ranged caster · Drops gold & XP' : 'Bump to melee or press F for Fireball'
          ], hf.col);
        } else if (hi) {
          const iNames = { gold: `Gold Pile (${hi.val}g)`, potion: 'Healing Potion (+50% HP)', lightning: 'Scroll of Lightning (AoE)', teleport: 'Scroll of Blink', food: 'Food Ration (+65 Hunger)', weapon: `${WEAPONS[hi.tier].name} (ATK +${WEAPONS[hi.tier].atk + hi.plus})`, armor: `${ARMORS[hi.tier].name} (DEF +${ARMORS[hi.tier].def + hi.plus})` };
          drawTooltip(c, mx, my, iNames[hi.type] || 'Loot', ['Step onto tile to collect'], '#f5b841');
        } else if (hoverTile.x === stairs.x && hoverTile.y === stairs.y) {
          drawTooltip(c, mx, my, `Stairs to Floor ${floor + 1}`, ['Stand on stairs and press Space'], '#4ade80');
        }
      }

      if (floorBannerT > 0) {
        drawBanner(c, floorBannerTitle, floorBannerSub, Math.min(1, floorBannerT * 1.6), floor === 10 ? '#ef4444' : '#f5b841', 120);
      }
    },
    key(code) {
      walkTarget = null;
      if (code === 'ArrowUp' || code === 'KeyW') stepPlayer(0, -1);
      else if (code === 'ArrowDown' || code === 'KeyS') stepPlayer(0, 1);
      else if (code === 'ArrowLeft' || code === 'KeyA') stepPlayer(-1, 0);
      else if (code === 'ArrowRight' || code === 'KeyD') stepPlayer(1, 0);
      else if (code === 'KeyF') castFireball();
      else if (code === 'Digit1') useItem('potion');
      else if (code === 'Digit2') useItem('lightning');
      else if (code === 'Digit3') useItem('teleport');
      else if (code === 'Digit4') useItem('food');
      else if (code === 'Space' || code === 'Enter') waitOrDescend();
    },
    pointer(type, x, y) {
      mx = x; my = y;
      const tx = Math.floor((x - OX) / TS), ty = Math.floor((y - OY) / TS);
      hoverTile = tileOk(tx, ty) ? { x: tx, y: ty } : null;
      if (type !== 'down' || ended) return;
      for (const b of PANEL_BTNS()) {
        if (inRect(x, y, b.x, b.y, b.w, b.h)) {
          if (b.id === 'fire') castFireball();
          else if (b.id === 'wait') waitOrDescend();
          else useItem(b.id);
          return;
        }
      }
      if (hoverTile && vis[ty][tx] > 0 && grid[ty][tx] !== 0) {
        if (tx === p.x && ty === p.y) { waitOrDescend(); return; }
        const md = Math.abs(tx - p.x) + Math.abs(ty - p.y);
        if (md === 1) stepPlayer(tx - p.x, ty - p.y);
        else { walkTarget = { x: tx, y: ty }; walkTimer = 0; }
      }
    }
  };
}

registerGame({
  id: 'roguelike',
  title: 'Depths of Dawn',
  cat: 'Strategy',
  counterpart: 'Pixel Dungeon / Brogue',
  create: createRoguelike,
  description: 'Delve 10 procedural dungeon floors in crisp turn-based combat. Manage torchlight, gear, scrolls, and rations to slay the Ancient Wyrm.',
  guide: 'WASD / Arrows|Move & melee,F|Fireball spell,1–4|Potion / Bolt / Blink / Food,Space|Wait or descend stairs,Click|Move / Attack / Use',
  modes: ['10-Floor Crawl', 'Ironman'],
  modeDetails: [
    'Explore 10 procedural dungeon floors, upgrade gear, and slay the Ancient Wyrm on Floor 10.',
    'Ironman: fiercer monsters, scarcer food rations, and 1.4× score multiplier for veteran crawlers.'
  ],
  mastery: [
    'Lure tough monsters into narrow doorways and save Scrolls of Lightning for crowded rooms.',
    'Descend to Floor 4',
    'Reach Floor 8 or amass 600 Gold',
    'Slay the Ancient Wyrm on Floor 10'
  ],
  playTips: 'Enemies only act when you do, so pause to plan every step! Fireball hits a 3×3 area and cools down as you move. Step out of the Ancient Wyrm’s glowing red telegraph tiles before it breathes fire, and eat Food Rations before hunger hits 0%.',
  aliases: 'roguelike pixel dungeon brogue dungeon crawler rpg turn based wyrm fog of war loot potions scrolls',
  soundBank: 7,
  controller: ['Space', 'KeyF', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    const { c, rect, path, line, ell, dot, grad, sky, glow, place, sparkle, stars, random, float, rr, txt } = h;
    sky('#090b16', '#17152e', '#1e1624');
    // Dungeon archway stone wall
    for (let y = 0; y < 320; y += 36) {
      for (let x = -20; x < 620; x += 64) {
        const off = (y / 36) % 2 ? 32 : 0;
        rr(c, x + off, y, 60, 32, 4, '#1b1f33', '#0e101d', 2);
      }
    }
    // Warm torchlight cavern opening
    glow(300, 175, 220, '#ff8b2b66');
    path([120, 320, 120, 140, 170, 62, 300, 34, 430, 62, 480, 140, 480, 320], grad(0, 40, 0, 320, '#130e1c', '#261820', '#33221d'));
    // Stone dungeon floor perspective grid
    for (let i = 0; i < 6; i++) {
      const y = 212 + i * 20;
      line(110, y, 490, y, '#4a352988', 2);
    }
    for (let i = -3; i <= 3; i++) line(300 + i * 32, 212, 300 + i * 74, 320, '#4a352988', 2);
    // Ancient Wyrm shadow & glowing eyes in background
    glow(370, 128 + float * 3, 78, '#ef444466');
    path([290, 170, 322, 92, 368, 122, 412, 82, 456, 156, 424, 210, 326, 210], '#3b0c18');
    path([345, 134, 360, 128, 355, 140], '#fde047');
    path([395, 134, 380, 128, 385, 140], '#fde047');
    // Wall torches
    for (const tx of [146, 454]) {
      rect(tx - 4, 148, 8, 30, '#78350f');
      glow(tx, 140 + float * 2, 42, '#fb923c88');
      ell(tx, 142 + float * 2, 9, 14, '#f97316');
      ell(tx, 144 + float * 2, 5, 8, '#fef08a');
    }
    // Hero foreground with glowing sword & shield
    place(236, 232, 1.12, 0, () => {
      ell(0, 36, 30, 9, '#00000066');
      rr(c, -20, -18, 40, 48, 10, '#2563eb', '#93c5fd', 2.5);
      rr(c, -16, -42, 32, 26, 8, '#e2e8f0', '#334155', 2);
      rect(-10, -32, 20, 6, '#0f172a');
      // Dawnbreaker sword
      path([20, 6, 44, -46, 52, -40, 28, 12], '#f5b841');
      sparkle(48, -44 + float * 3, 12, '#fef08a');
      // Shield
      rr(c, -34, -8, 22, 30, 6, '#38bdf8', '#e0f2fe', 2);
    });
    // Glowing ruby potion & gold coins
    place(420, 258 + float * 2, 1, 0, () => {
      glow(0, 0, 26, '#f43f5e66');
      dot(0, 4, 13, '#f43f5e');
      dot(-4, 0, 4, '#fda4af');
      rect(-5, -15, 10, 8, '#cbd5e1');
    });
    for (let i = 0; i < 6; i++) dot(365 + i * 11, 275 + (i % 2) * 5, 6, '#f5b841');
    stars(14, 600, 120);
  }
});

// ============================================================================
// 2. spire — Deck Spire (Slay the Spire)
// ============================================================================
function createSpire(g) {
  const c = g.ctx;
  const asc = g.mode === 1;

  const CARD_DB = {
    strike: { name: 'Strike', cost: 1, type: 'atk', dmg: 6, dmgU: 9, col: '#dc2626', desc: u => `Deal ${u ? 9 : 6} dmg.` },
    defend: { name: 'Defend', cost: 1, type: 'skl', blk: 5, blkU: 8, col: '#2563eb', desc: u => `Gain ${u ? 8 : 5} Block.` },
    bash: { name: 'Bash', cost: 2, type: 'atk', dmg: 8, dmgU: 10, vuln: 2, vulnU: 3, col: '#dc2626', desc: u => `Deal ${u ? 10 : 8}. +${u ? 3 : 2} Vuln.` },
    ironwave: { name: 'Iron Wave', cost: 1, type: 'atk', dmg: 5, dmgU: 7, blk: 5, blkU: 7, col: '#ea580c', desc: u => `${u ? 7 : 5} Dmg & ${u ? 7 : 5} Blk.` },
    cleave: { name: 'Cleave', cost: 1, type: 'atk', aoe: true, dmg: 8, dmgU: 11, col: '#dc2626', desc: u => `Deal ${u ? 11 : 8} to ALL.` },
    pommel: { name: 'Pommel', cost: 1, type: 'atk', dmg: 9, dmgU: 11, draw: 1, drawU: 2, col: '#e11d48', desc: u => `Deal ${u ? 11 : 9}. Draw ${u ? 2 : 1}.` },
    shrug: { name: 'Shrug Off', cost: 1, type: 'skl', blk: 8, blkU: 11, draw: 1, drawU: 1, col: '#0284c7', desc: u => `${u ? 11 : 8} Blk. Draw 1.` },
    twin: { name: 'Twin Strike', cost: 1, type: 'atk', dmg: 5, dmgU: 7, hits: 2, col: '#dc2626', desc: u => `Deal ${u ? 7 : 5} twice.` },
    heavy: { name: 'Heavy Blade', cost: 2, type: 'atk', dmg: 14, dmgU: 14, strMult: 3, strMultU: 5, col: '#b91c1c', desc: u => `14 Dmg. STR ×${u ? 5 : 3}.` },
    whirlwind: { name: 'Whirlwind', cost: -1, type: 'atk', aoe: true, dmg: 6, dmgU: 8, col: '#f97316', desc: u => `X Energy: ${u ? 8 : 6}×X ALL.` },
    demon: { name: 'Demon Form', cost: 2, type: 'pwr', demon: 2, demonU: 3, col: '#9333ea', desc: u => `Power: +${u ? 3 : 2} STR/turn.` },
    inflame: { name: 'Inflame', cost: 1, type: 'pwr', str: 3, strU: 4, col: '#9333ea', desc: u => `Power: Gain +${u ? 4 : 3} STR.` },
    impervious: { name: 'Impervious', cost: 2, type: 'skl', blk: 22, blkU: 28, exhaust: true, col: '#1d4ed8', desc: u => `${u ? 28 : 22} Blk. Exhaust.` },
    bodyslam: { name: 'Body Slam', cost: 1, costU: 0, type: 'atk', slam: true, col: '#ea580c', desc: () => `Dmg = your Block.` },
    shockwave: { name: 'Shockwave', cost: 2, type: 'skl', aoe: true, vuln: 3, vulnU: 4, weak: 3, weakU: 4, exhaust: true, col: '#7c3aed', desc: u => `ALL: ${u ? 4 : 3} Weak/Vuln.` },
    bludgeon: { name: 'Bludgeon', cost: 3, type: 'atk', dmg: 28, dmgU: 36, col: '#991b1b', desc: u => `Deal ${u ? 36 : 28} dmg!` }
  };
  const DRAFT_POOL = ['cleave', 'pommel', 'shrug', 'twin', 'heavy', 'whirlwind', 'demon', 'inflame', 'impervious', 'bodyslam', 'shockwave', 'bludgeon'];

  let uid = 1;
  const makeCard = (id, upg = false) => ({ uid: uid++, id, upg });
  const cardCost = card => {
    const d = CARD_DB[card.id];
    if (d.cost === -1) return -1;
    return card.upg && d.costU !== undefined ? d.costU : d.cost;
  };

  let deck = [
    makeCard('strike'), makeCard('strike'), makeCard('strike'), makeCard('strike'),
    makeCard('defend'), makeCard('defend'), makeCard('defend'), makeCard('defend'),
    makeCard('bash'), makeCard('ironwave')
  ];
  let drawPile = [], hand = [], discard = [], exhaust = [];
  let floor = 1, phase = 'combat', totalScore = 0, ended = false, time = 0;
  let energy = 3, maxEnergy = 3;
  let hp = 72, maxHp = 72, block = 0, str = 0, demonStr = 0, pVuln = 0, pWeak = 0;
  let enemies = [], targetIdx = 0, draftChoices = [], smithChoices = [];
  let anims = [], turnLock = 0, bannerMsg = '', bannerTimer = 0;
  let mx = 0, my = 0, hoverCard = -1, heroLunge = 0;

  const FLOORS = [
    { kind: 'combat', label: 'Combat' },
    { kind: 'combat', label: 'Duo' },
    { kind: 'camp', label: 'Camp' },
    { kind: 'elite', label: 'Elite' },
    { kind: 'combat', label: 'Swarm' },
    { kind: 'camp', label: 'Camp' },
    { kind: 'elite', label: 'Elite' },
    { kind: 'boss', label: 'Boss' }
  ];

  function addScore(n) {
    totalScore += Math.round(n * (asc ? 1.35 : 1));
    g.score(totalScore);
  }

  function showBanner(text) { bannerMsg = text; bannerTimer = 1.4; }

  function calcAtkDmg(base, attackerStr, attackerWeak, targetVuln, strMult = 1) {
    let d = base + attackerStr * strMult;
    if (attackerWeak > 0) d = Math.floor(d * 0.75);
    if (targetVuln > 0) d = Math.floor(d * 1.5);
    return Math.max(0, d);
  }

  function spawnFloor(fl) {
    floor = fl;
    if (fl === 4) g.medal(0);
    if (fl === 7) g.medal(1);
    const fdef = FLOORS[fl - 1];
    if (fdef.kind === 'camp') {
      phase = 'camp';
      smithChoices = shuffle(deck.filter(cd => !cd.upg)).slice(0, 3);
      showBanner('Campfire — Rest or Smith!');
      g.fx('clear');
      return;
    }
    phase = 'combat';
    const sc = asc ? 1.2 : 1;
    const mk = (name, mhp, col, shape, plan) => ({
      name, hp: Math.round(mhp * sc), maxHp: Math.round(mhp * sc), col, shape,
      block: 0, str: 0, vuln: 0, weak: 0, step: 0, plan, lunge: 0, intent: null
    });
    if (fl === 1) {
      enemies = [mk('Spire Cultist', 42, '#6366f1', 'hood', [
        { type: 'buff', str: 2, label: '+2 STR' },
        { type: 'atk', val: 8 },
        { type: 'atk', val: 9 },
        { type: 'atkblk', val: 7, blk: 6 }
      ])];
    } else if (fl === 2) {
      enemies = [
        mk('Red Louse', 26, '#f43f5e', 'bug', [{ type: 'atk', val: 7 }, { type: 'buff', str: 2 }, { type: 'atk', val: 8 }]),
        mk('Acid Slime', 30, '#22c55e', 'slime', [{ type: 'atk', val: 6, weak: 1 }, { type: 'blk', val: 8 }, { type: 'atk', val: 9 }])
      ];
    } else if (fl === 4) {
      enemies = [
        mk('Bronze Sentry', 38, '#f59e0b', 'oct', [{ type: 'atk', val: 10 }, { type: 'blk', val: 10, str: 1 }]),
        mk('Solar Sentry', 38, '#fb923c', 'oct', [{ type: 'blk', val: 10, str: 1 }, { type: 'atk', val: 10 }])
      ];
    } else if (fl === 5) {
      enemies = [
        mk('Fang Brute', 48, '#ef4444', 'ogre', [{ type: 'atk', val: 13 }, { type: 'atk', val: 7, hits: 2 }, { type: 'blk', val: 12 }]),
        mk('Hex Imp', 28, '#a855f7', 'hood', [{ type: 'debuff', vuln: 2 }, { type: 'atk', val: 9 }])
      ];
    } else if (fl === 7) {
      enemies = [mk('Iron Warden', 94, '#64748b', 'knight', [
        { type: 'atkblk', val: 11, blk: 12 },
        { type: 'atk', val: 18 },
        { type: 'buff', str: 3, blk: 14 },
        { type: 'atk', val: 8, hits: 2 }
      ])];
    } else {
      enemies = [mk('Spire Tyrant', 135, '#e11d48', 'boss', [
        { type: 'atk', val: 6, hits: 3 },
        { type: 'blk', val: 18, str: 2 },
        { type: 'atk', val: 22 },
        { type: 'atkblk', val: 12, blk: 12, vuln: 2 }
      ])];
    }
    for (const e of enemies) e.intent = e.plan[0];
    targetIdx = 0;
    block = 0; str = 0; demonStr = 0; pVuln = 0; pWeak = 0;
    maxEnergy = (asc && fl >= 5) ? 4 : 3;
    drawPile = shuffle(deck.map(cd => ({ ...cd })));
    hand = []; discard = []; exhaust = [];
    startPlayerTurn();
    showBanner(fl === 8 ? '⚠ BOSS: THE SPIRE TYRANT!' : `Floor ${fl} — ${fdef.label}`);
    if (fl === 8) { g.flash?.('#e11d48', 0.22); playChord(g, [43, 46, 50, 55], 0.42, 'sawtooth', 0.22); }
    else if (fdef.kind === 'elite') playChord(g, [50, 53, 57], 0.28);
  }

  function drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (hand.length >= 7) break;
      if (drawPile.length === 0) {
        if (discard.length === 0) break;
        drawPile = shuffle(discard);
        discard = [];
        g.fx('tap');
      }
      hand.push(drawPile.pop());
    }
  }

  function startPlayerTurn() {
    block = 0;
    energy = maxEnergy;
    if (demonStr > 0) {
      str += demonStr;
      g.popup(220, 210, `+${demonStr} STR`, '#c084fc');
    }
    if (pVuln > 0) pVuln--;
    if (pWeak > 0) pWeak--;
    drawCards(5);
    ensureTarget();
  }

  function ensureTarget() {
    if (!enemies[targetIdx] || enemies[targetIdx].hp <= 0) {
      targetIdx = enemies.findIndex(e => e.hp > 0);
      if (targetIdx < 0) targetIdx = 0;
    }
  }

  function enemyPos(idx) {
    if (enemies.length === 1) return { x: 700, y: 245 };
    return { x: idx === 0 ? 600 : 790, y: 248 };
  }

  function hitEnemy(e, rawDmg, idx) {
    let rem = rawDmg;
    if (e.block > 0) {
      const ab = Math.min(e.block, rem);
      e.block -= ab; rem -= ab;
    }
    e.hp = Math.max(0, e.hp - rem);
    const pos = enemyPos(idx);
    anims.push({ type: 'slash', x: pos.x, y: pos.y - 10, ttl: 0.22, max: 0.22 });
    g.popup(pos.x, pos.y - 36, rem > 0 ? `-${rem}` : 'Blocked!', rem > 0 ? '#f87171' : '#60a5fa');
    g.burst(pos.x, pos.y - 10, rem > 0 ? '#ef4444' : '#60a5fa', 12);
    g.fx('hit');
    if (e.hp <= 0) {
      g.burst(pos.x, pos.y, e.col, 24);
      g.ring?.(pos.x, pos.y, e.col, 42);
      addScore(90 + floor * 25);
    }
  }

  function checkVictory() {
    if (enemies.every(e => e.hp <= 0)) {
      addScore(120 + floor * 40);
      if (floor >= 8) {
        ended = true;
        g.medal(0); g.medal(1); g.medal(2);
        addScore(1000 + hp * 8);
        g.fx('medal');
        g.flash?.('#f5b841', 0.35);
        playChord(g, [60, 64, 67, 72], 0.35);
        g.over('Spire Conquered!', `Defeated the Spire Tyrant with ${hp}/${maxHp} HP & ${deck.length} cards`);
      } else {
        phase = 'draft';
        draftChoices = shuffle(DRAFT_POOL).slice(0, 3).map(id => makeCard(id, floor >= 5 && gameRoll() < 0.3));
        g.fx('clear');
        playChord(g, [60, 64, 67], 0.18);
      }
      return true;
    }
    ensureTarget();
    return false;
  }

  function playCard(idx) {
    if (phase !== 'combat' || turnLock > 0 || ended) return;
    const card = hand[idx];
    if (!card) return;
    const d = CARD_DB[card.id];
    const cost = cardCost(card);
    if (cost !== -1 && energy < cost) {
      g.fx('click');
      g.popup(110, 395, 'Need Energy!', '#f87171');
      return;
    }
    const spent = cost === -1 ? energy : cost;
    energy -= spent;
    hand.splice(idx, 1);

    const u = card.upg;
    ensureTarget();
    heroLunge = 18;

    if (d.blk) {
      const b = u && d.blkU ? d.blkU : d.blk;
      block += b;
      g.popup(220, 200, `+${b} Block`, '#38bdf8');
      g.ring?.(220, 245, '#38bdf8', 54);
      g.note?.(64, 0.14, 'triangle', 0.22);
      g.fx('score');
    }
    if (d.str) {
      const s = u && d.strU ? d.strU : d.str;
      str += s;
      g.popup(220, 185, `+${s} STR`, '#c084fc');
      g.ring?.(220, 245, '#c084fc', 64);
      g.flash?.('#a855f7', 0.14);
      playChord(g, [57, 64, 69], 0.26);
      g.fx('clear');
    }
    if (d.demon) {
      const dm = u && d.demonU ? d.demonU : d.demon;
      demonStr += dm;
      g.popup(220, 185, `Demon +${dm}/t`, '#c084fc');
      g.ring?.(220, 245, '#e879f9', 72);
      g.flash?.('#9333ea', 0.18);
      playChord(g, [52, 59, 64, 67], 0.32);
      g.fx('clear');
    }

    if (d.type === 'atk' || d.vuln || d.weak) {
      const targets = d.aoe ? enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0) : [[enemies[targetIdx], targetIdx]];
      const hits = cost === -1 ? spent : (d.hits || 1);
      for (const [e, ei] of targets) {
        if (!e || e.hp <= 0) continue;
        const pos = enemyPos(ei);
        anims.push({ type: 'arc', x1: 238, y1: 236, x2: pos.x, y2: pos.y - 8, col: d.col, ttl: 0.24, max: 0.24 });
        if (d.type === 'atk') {
          const base = d.slam ? block : (u && d.dmgU ? d.dmgU : d.dmg);
          const sm = u && d.strMultU ? d.strMultU : (d.strMult || 1);
          for (let h = 0; h < hits; h++) {
            if (e.hp <= 0) break;
            const dmg = calcAtkDmg(base, str, pWeak, e.vuln, sm);
            hitEnemy(e, dmg, ei);
          }
          if (hits >= 2 || base >= 20) { g.shake(5); g.hitstop?.(0.032); g.flash?.('#ef4444', 0.1); }
        }
        if (d.vuln) e.vuln += u && d.vulnU ? d.vulnU : d.vuln;
        if (d.weak) e.weak += u && d.weakU ? d.weakU : d.weak;
      }
    }

    if (d.draw) drawCards(u && d.drawU ? d.drawU : d.draw);

    if (d.type === 'pwr' || d.exhaust) exhaust.push(card);
    else discard.push(card);

    checkVictory();
  }

  function endTurn() {
    if (phase !== 'combat' || turnLock > 0 || ended) return;
    while (hand.length) discard.push(hand.pop());
    turnLock = 0.45;
    g.fx('tap');
    // Execute enemy intents
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.hp <= 0 || ended) continue;
      e.block = 0;
      const act = e.intent;
      e.lunge = -18;
      if (act.blk) {
        e.block += act.blk;
        const pos = enemyPos(i);
        g.popup(pos.x, pos.y - 30, `+${act.blk} Blk`, '#38bdf8');
      }
      if (act.str) {
        e.str += act.str;
        const pos = enemyPos(i);
        g.popup(pos.x, pos.y - 50, `+${act.str} STR`, '#c084fc');
      }
      if (act.vuln) pVuln += act.vuln;
      if (act.weak) pWeak += act.weak;
      if (act.type === 'atk' || act.type === 'atkblk') {
        const hits = act.hits || 1;
        for (let h = 0; h < hits; h++) {
          const dmg = calcAtkDmg(act.val, e.str, e.weak, pVuln);
          let rem = dmg;
          if (block > 0) {
            const ab = Math.min(block, rem);
            block -= ab; rem -= ab;
          }
          if (rem > 0) {
            hp = Math.max(0, hp - rem);
            g.popup(220, 200 - h * 18, `-${rem}`, '#ef4444');
            g.burst(220, 245, '#ef4444', 12);
            g.shake(5);
            g.fx('hit');
          } else {
            g.popup(220, 200 - h * 18, 'BLOCKED', '#38bdf8');
            g.fx('click');
          }
          if (hp <= 0 && !ended) {
            ended = true;
            g.over('Slain in the Spire', `Fell to ${e.name} on Floor ${floor}`);
            return;
          }
        }
      }
      if (e.vuln > 0) e.vuln--;
      if (e.weak > 0) e.weak--;
      e.step = (e.step + 1) % e.plan.length;
      e.intent = e.plan[e.step];
    }
  }

  function cardRect(i, total) {
    const cw = 112, ch = 148;
    const gap = Math.min(118, 630 / Math.max(1, total));
    const startX = 480 - ((total - 1) * gap + cw) / 2;
    const x = startX + i * gap;
    const isHov = hoverCard === i;
    const y = isHov ? 366 : 384;
    return { x, y, w: cw, h: ch };
  }

  function drawCardUI(card, x, y, w, h, playable = true, highlight = false) {
    const d = CARD_DB[card.id];
    const cost = cardCost(card);
    c.save();
    rr(c, x + 2, y + 4, w, h, 11, 'rgba(0,0,0,0.45)');
    const bg = c.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1e293b'); bg.addColorStop(1, '#0f172a');
    rr(c, x, y, w, h, 11, bg, highlight ? '#f5b841' : playable ? d.col : '#334155', highlight ? 2.8 : playable ? 2 : 1.2);
    // Header ribbon
    rr(c, x + 5, y + 5, w - 10, 24, 6, d.col);
    txt(c, d.name + (card.upg ? '+' : ''), x + w / 2 + 8, y + 17, 11, card.upg ? '#bbf7d0' : '#ffffff', 'center', 800);
    // Energy orb
    c.beginPath(); c.arc(x + 14, y + 14, 12, 0, Math.PI * 2);
    c.fillStyle = playable ? '#f59e0b' : '#475569'; c.fill();
    c.strokeStyle = '#fef3c7'; c.lineWidth = 1.6; c.stroke();
    txt(c, cost === -1 ? 'X' : String(cost), x + 14, y + 15, 13, '#0f172a', 'center', 900);
    // Art emblem box
    rr(c, x + 10, y + 34, w - 20, 48, 6, 'rgba(15,23,42,0.78)', 'rgba(255,255,255,0.1)', 1);
    const sym = d.type === 'atk' ? '⚔' : d.type === 'skl' ? '🛡' : '✦';
    txt(c, sym, x + w / 2, y + 58, 24, d.col, 'center', 800);
    // Type tag
    txt(c, d.type === 'atk' ? 'ATTACK' : d.type === 'skl' ? 'SKILL' : 'POWER', x + w / 2, y + 92, 9, '#94a3b8', 'center', 700);
    // Description
    const desc = d.desc(card.upg);
    txt(c, desc, x + w / 2, y + 118, 11, '#e2e8f0', 'center', 700);
    c.restore();
  }

  function drawEnemySprite(e, x, y) {
    const bob = Math.sin(time * 3.5 + x * 0.01) * 4;
    c.save();
    c.translate(x + e.lunge, y + bob);
    c.fillStyle = 'rgba(0,0,0,0.4)';
    c.beginPath(); c.ellipse(0, 46, 36, 10, 0, 0, Math.PI * 2); c.fill();
    if (e.shape === 'boss') {
      rr(c, -44, -46, 88, 86, 18, '#4c0519', e.col, 3);
      c.fillStyle = '#fbbf24';
      c.beginPath(); c.moveTo(-26, -46); c.lineTo(-14, -68); c.lineTo(0, -46); c.lineTo(14, -68); c.lineTo(26, -46); c.fill();
      c.fillStyle = '#fde047'; c.fillRect(-20, -14, 12, 7); c.fillRect(8, -14, 12, 7);
    } else if (e.shape === 'slime') {
      c.fillStyle = e.col;
      c.beginPath(); c.arc(0, 12, 30, Math.PI, 0); c.lineTo(30, 32); c.lineTo(-30, 32); c.closePath(); c.fill();
      c.fillStyle = '#052e16'; c.fillRect(-12, 2, 6, 6); c.fillRect(6, 2, 6, 6);
    } else if (e.shape === 'oct') {
      c.fillStyle = e.col;
      c.beginPath(); c.moveTo(0, -38); c.lineTo(28, 0); c.lineTo(0, 38); c.lineTo(-28, 0); c.closePath(); c.fill();
      c.strokeStyle = '#fef3c7'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f87171'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
    } else {
      rr(c, -26, -34, 52, 66, 12, e.col, '#0f172a', 2.5);
      c.fillStyle = '#0f172a'; c.fillRect(-14, -14, 28, 12);
      c.fillStyle = '#fef08a'; c.fillRect(-9, -10, 6, 4); c.fillRect(3, -10, 6, 4);
    }
    c.restore();
  }

  spawnFloor(1);

  return {
    update(dt) {
      time += dt;
      heroLunge *= Math.pow(0.0005, dt);
      for (const e of enemies) e.lunge *= Math.pow(0.0005, dt);
      for (let i = anims.length - 1; i >= 0; i--) {
        anims[i].ttl -= dt;
        if (anims[i].ttl <= 0) anims.splice(i, 1);
      }
      if (bannerTimer > 0) bannerTimer -= dt;
      if (turnLock > 0) {
        turnLock -= dt;
        if (turnLock <= 0 && phase === 'combat' && !ended) startPlayerTurn();
      }
    },
    draw() {
      // Gothic spire arena backdrop
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#0f0c24'); bg.addColorStop(0.62, '#1d1638'); bg.addColorStop(1, '#120f1e');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
      // Stone pillars, flickering braziers & drifting spire motes
      c.fillStyle = 'rgba(255,255,255,0.04)';
      for (const px of [90, 340, 610, 860]) {
        c.fillRect(px, 54, 34, 290);
        const br = c.createRadialGradient(px + 17, 138, 2, px + 17, 138, 46 + Math.sin(time * 7 + px) * 5);
        br.addColorStop(0, 'rgba(251,146,60,0.34)'); br.addColorStop(1, 'rgba(251,146,60,0)');
        c.fillStyle = br; c.beginPath(); c.arc(px + 17, 138, 52, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f97316'; c.beginPath(); c.arc(px + 17, 138 + Math.sin(time * 10 + px) * 1.5, 4.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.04)';
      }
      for (let i = 0; i < 20; i++) {
        const mx2 = (i * 53 + Math.sin(time * 0.7 + i) * 26) % 960;
        const my2 = 300 - ((time * (14 + (i % 5) * 4) + i * 37) % 240);
        c.fillStyle = i % 2 ? 'rgba(192,132,252,0.38)' : 'rgba(251,191,36,0.34)';
        c.beginPath(); c.arc(mx2, my2, 1.8, 0, Math.PI * 2); c.fill();
      }
      const flr = c.createLinearGradient(0, 295, 0, 410);
      flr.addColorStop(0, '#1e1b2e'); flr.addColorStop(1, '#0c0a14');
      c.fillStyle = flr; c.fillRect(0, 295, 960, 245);

      // Top Spire Map Bar
      rr(c, 12, 8, 936, 44, 10, 'rgba(10,14,26,0.92)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, `DECK SPIRE${asc ? ' · ASC' : ''}`, 28, 30, 15, '#f5b841', 'left', 900);
      txt(c, `♥ ${hp}/${maxHp}`, 205, 30, 14, '#f87171', 'left', 800);
      txt(c, `Deck: ${deck.length}`, 310, 30, 13, '#cbd5e1', 'left', 700);
      // 8 floor nodes
      for (let i = 0; i < 8; i++) {
        const nx = 445 + i * 56, ny = 30;
        if (i > 0) {
          c.strokeStyle = i < floor ? '#f5b841' : '#334155'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(nx - 42, ny); c.lineTo(nx - 14, ny); c.stroke();
        }
        const cur = i + 1 === floor, done = i + 1 < floor;
        c.beginPath(); c.arc(nx, ny, cur ? 13 : 10, 0, Math.PI * 2);
        c.fillStyle = done ? '#166534' : cur ? '#f59e0b' : '#1e293b'; c.fill();
        c.strokeStyle = cur ? '#fef08a' : '#475569'; c.lineWidth = 1.6; c.stroke();
        const ic = FLOORS[i].kind === 'camp' ? '🔥' : FLOORS[i].kind === 'boss' ? '☠' : FLOORS[i].kind === 'elite' ? '★' : '⚔';
        txt(c, ic, nx, ny + 1, 11, '#fff', 'center', 700);
      }

      if (phase === 'combat') {
        // Draw Hero
        const hx = 215 + heroLunge, hy = 248;
        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.beginPath(); c.ellipse(hx, hy + 46, 36, 10, 0, 0, Math.PI * 2); c.fill();
        if (block > 0) {
          c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
          c.beginPath(); c.arc(hx, hy, 48, 0, Math.PI * 2); c.stroke();
        }
        rr(c, hx - 22, hy - 32, 44, 62, 10, '#991b1b', '#fca5a5', 2);
        rr(c, hx - 16, hy - 54, 32, 26, 8, '#cbd5e1', '#334155', 1.8);
        c.fillStyle = '#0f172a'; c.fillRect(hx - 8, hy - 44, 18, 6);
        c.strokeStyle = '#f8fafc'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(hx + 22, hy + 4); c.lineTo(hx + 46, hy - 28); c.stroke();
        // Hero HP & Block bar
        drawBar(c, hx - 55, hy + 56, 110, 14, hp / maxHp, '#ef4444');
        txt(c, `${hp}/${maxHp}`, hx, hy + 63, 11, '#fff', 'center', 800);
        if (block > 0) {
          rr(c, hx - 78, hy + 51, 24, 24, 6, '#0284c7', '#bae6fd', 1.5);
          txt(c, String(block), hx - 66, hy + 63, 12, '#fff', 'center', 900);
        }
        let sb = '';
        if (str > 0) sb += `STR+${str} `;
        if (demonStr > 0) sb += `DEM+${demonStr} `;
        if (pVuln > 0) sb += `VULN ${pVuln} `;
        if (pWeak > 0) sb += `WEAK ${pWeak}`;
        if (sb) txt(c, sb.trim(), hx, hy + 82, 11, '#fde047', 'center', 700);

        // Draw Enemies + Clear Intent Icons
        enemies.forEach((e, i) => {
          if (e.hp <= 0) return;
          const pos = enemyPos(i);
          if (i === targetIdx) {
            c.strokeStyle = '#f5b841'; c.lineWidth = 2.4;
            c.beginPath(); c.ellipse(pos.x, pos.y + 39, 44, 11, 0, 0, Math.PI * 2); c.stroke();
          }
          drawEnemySprite(e, pos.x, pos.y);
          // Intent badge above foe
          const act = e.intent;
          let iText = '', iCol = '#94a3b8';
          if (act.type === 'atk' || act.type === 'atkblk') {
            const dmg = calcAtkDmg(act.val, e.str, e.weak, pVuln);
            iText = `⚔ ${dmg}${act.hits ? '×' + act.hits : ''}${act.blk ? ' 🛡' + act.blk : ''}`;
            iCol = '#ef4444';
          } else if (act.type === 'blk') {
            iText = `🛡 ${act.val}${act.str ? ' ☠+' + act.str : ''}`;
            iCol = '#38bdf8';
          } else {
            iText = act.str ? `☠ +${act.str} STR` : `☠ DEBUFF`;
            iCol = '#c084fc';
          }
          rr(c, pos.x - 54, pos.y - 84, 108, 28, 14, 'rgba(10,14,26,0.92)', iCol, 1.8);
          txt(c, iText, pos.x, pos.y - 69, 13, iCol, 'center', 900);

          txt(c, e.name, pos.x, pos.y + 58, 12, '#e2e8f0', 'center', 700);
          drawBar(c, pos.x - 55, pos.y + 68, 110, 14, e.hp / e.maxHp, '#ef4444');
          txt(c, `${e.hp}/${e.maxHp}`, pos.x, pos.y + 75, 11, '#fff', 'center', 800);
          if (e.block > 0) {
            rr(c, pos.x - 78, pos.y + 63, 24, 24, 6, '#0284c7', '#bae6fd', 1.5);
            txt(c, String(e.block), pos.x - 66, pos.y + 75, 12, '#fff', 'center', 900);
          }
          let es = '';
          if (e.str > 0) es += `STR+${e.str} `;
          if (e.vuln > 0) es += `VULN ${e.vuln} `;
          if (e.weak > 0) es += `WEAK ${e.weak}`;
          if (es) txt(c, es.trim(), pos.x, pos.y + 93, 11, '#fb923c', 'center', 700);
        });

        // Energy Orb & Draw/Discard piles & End Turn button
        c.beginPath(); c.arc(72, 424, 34, 0, Math.PI * 2);
        const eg = c.createRadialGradient(64, 414, 4, 72, 424, 34);
        eg.addColorStop(0, '#fef08a'); eg.addColorStop(0.55, '#f59e0b'); eg.addColorStop(1, '#92400e');
        c.fillStyle = eg; c.fill();
        c.strokeStyle = '#fde68a'; c.lineWidth = 3; c.stroke();
        txt(c, `${energy}/${maxEnergy}`, 72, 425, 22, '#0f172a', 'center', 900);
        txt(c, 'ENERGY', 72, 470, 10, '#fcd34d', 'center', 800);

        rr(c, 26, 488, 92, 34, 8, 'rgba(15,23,42,0.9)', '#38bdf8', 1.3);
        txt(c, `Draw: ${drawPile.length}`, 72, 506, 12, '#bae6fd', 'center', 700);
        rr(c, 842, 488, 96, 34, 8, 'rgba(15,23,42,0.9)', '#94a3b8', 1.3);
        txt(c, `Discard: ${discard.length}`, 890, 506, 12, '#cbd5e1', 'center', 700);

        drawBtn(c, 830, 412, 114, 48, 'End Turn', {
          sub: 'E / Space', accent: '#f59e0b', active: false,
          hover: inRect(mx, my, 830, 412, 114, 48), disabled: turnLock > 0
        });

        // Hand of cards
        for (let i = 0; i < hand.length; i++) {
          if (i === hoverCard) continue;
          const r = cardRect(i, hand.length);
          const cost = cardCost(hand[i]);
          drawCardUI(hand[i], r.x, r.y, r.w, r.h, cost === -1 ? energy > 0 : energy >= cost, false);
          txt(c, String(i + 1), r.x + r.w - 14, r.y + r.h - 12, 10, '#64748b', 'center', 700);
        }
        if (hoverCard >= 0 && hoverCard < hand.length) {
          const r = cardRect(hoverCard, hand.length);
          const cost = cardCost(hand[hoverCard]);
          drawCardUI(hand[hoverCard], r.x, r.y, r.w, r.h, cost === -1 ? energy > 0 : energy >= cost, true);
          txt(c, String(hoverCard + 1), r.x + r.w - 14, r.y + r.h - 12, 10, '#f5b841', 'center', 800);
        }
      } else if (phase === 'draft') {
        rr(c, 150, 96, 660, 368, 18, 'rgba(10,14,26,0.95)', '#f5b841', 2.2);
        txt(c, 'VICTORY! DRAFT 1 CARD TO YOUR DECK', 480, 134, 22, '#f5b841', 'center', 900);
        draftChoices.forEach((cd, i) => {
          const x = 236 + i * 180, y = 174;
          drawCardUI(cd, x, y, 132, 174, true, inRect(mx, my, x, y, 132, 174));
          txt(c, `Key ${i + 1}`, x + 66, y + 190, 12, '#94a3b8', 'center', 700);
        });
        drawBtn(c, 405, 396, 150, 42, 'Skip (+30 Score)', {
          accent: '#64748b', hover: inRect(mx, my, 405, 396, 150, 42), size: 13
        });
      } else if (phase === 'camp') {
        rr(c, 130, 96, 700, 376, 18, 'rgba(10,14,26,0.95)', '#fb923c', 2.2);
        txt(c, 'CAMPFIRE REST SITE', 480, 132, 24, '#fb923c', 'center', 900);
        const healAmt = Math.round(maxHp * 0.35);
        drawBtn(c, 220, 162, 520, 56, `1 · Rest by the Fire (Heal +${healAmt} HP)`, {
          accent: '#22c55e', hover: inRect(mx, my, 220, 162, 520, 56), size: 16
        });
        txt(c, 'OR SMITH — UPGRADE ONE CARD PERMANENTLY:', 480, 244, 13, '#cbd5e1', 'center', 800);
        smithChoices.forEach((cd, i) => {
          const x = 225 + i * 185, y = 266;
          drawCardUI({ ...cd, upg: true }, x, y, 136, 168, true, inRect(mx, my, x, y, 136, 168));
          txt(c, `Key ${i + 2}`, x + 68, y + 184, 12, '#bbf7d0', 'center', 700);
        });
      }

      // Slash & Attack Arc FX
      for (const a of anims) {
        const p = a.ttl / a.max;
        c.save(); c.globalAlpha = p;
        if (a.type === 'arc') {
          c.strokeStyle = a.col; c.lineWidth = 4.5 * p + 1;
          c.beginPath(); c.moveTo(a.x1, a.y1);
          c.quadraticCurveTo((a.x1 + a.x2) / 2, Math.min(a.y1, a.y2) - 48, a.x2, a.y2); c.stroke();
        } else {
          c.strokeStyle = '#fef08a'; c.lineWidth = 5;
          c.beginPath(); c.moveTo(a.x - 28, a.y - 24); c.lineTo(a.x + 28, a.y + 24); c.stroke();
          c.strokeStyle = '#f87171'; c.lineWidth = 2.5;
          c.beginPath(); c.arc(a.x, a.y, 32 * (1.2 - p * 0.6), -Math.PI * 0.6, Math.PI * 0.4); c.stroke();
        }
        c.restore();
      }

      // Enemy Intent & Pile Hover Tooltips
      if (phase === 'combat') {
        enemies.forEach((e, i) => {
          if (e.hp <= 0) return;
          const pos = enemyPos(i);
          if (inRect(mx, my, pos.x - 58, pos.y - 88, 116, 36)) {
            const act = e.intent;
            const lines = [];
            if (act.type === 'atk' || act.type === 'atkblk') {
              const dmg = calcAtkDmg(act.val, e.str, e.weak, pVuln);
              lines.push(`Intends to strike for ${dmg}${act.hits ? ' × ' + act.hits : ''} dmg!`);
              if (act.blk) lines.push(`Also gains ${act.blk} Block.`);
            } else if (act.type === 'blk') {
              lines.push(`Intends to defend (+${act.val} Block).`);
              if (act.str) lines.push(`And buffs +${act.str} Strength!`);
            } else {
              lines.push(act.str ? `Buffing +${act.str} permanent Strength!` : 'Applying Vulnerable/Weak debuff!');
            }
            drawTooltip(c, mx, my, `${e.name} Intent`, lines, '#f5b841');
          }
        });
      }

      if (bannerTimer > 0) {
        drawBanner(c, bannerMsg, floor === 8 ? 'Defeat the Tyrant to conquer the Spire!' : '', Math.min(1, bannerTimer * 1.8), floor === 8 ? '#ef4444' : '#f5b841', 102);
      }
    },
    key(code) {
      if (ended) return;
      if (phase === 'combat') {
        if (/^Digit[1-7]$/.test(code)) playCard(Number(code.slice(-1)) - 1);
        else if (code === 'KeyE' || code === 'Space' || code === 'Enter') endTurn();
        else if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'KeyA' || code === 'KeyD') {
          const alive = enemies.map((e, i) => e.hp > 0 ? i : -1).filter(i => i >= 0);
          if (alive.length > 1) {
            const pIdx = alive.indexOf(targetIdx);
            targetIdx = alive[(pIdx + 1) % alive.length];
            g.fx('click');
          }
        }
      } else if (phase === 'draft') {
        if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
          const cd = draftChoices[Number(code.slice(-1)) - 1];
          if (cd) { deck.push(cd); addScore(40); spawnFloor(floor + 1); }
        } else if (code === 'Space' || code === 'KeyS') {
          addScore(30); spawnFloor(floor + 1);
        }
      } else if (phase === 'camp') {
        if (code === 'Digit1' || code === 'Space') {
          hp = Math.min(maxHp, hp + Math.round(maxHp * 0.35));
          g.fx('score'); spawnFloor(floor + 1);
        } else if (code === 'Digit2' || code === 'Digit3' || code === 'Digit4') {
          const cd = smithChoices[Number(code.slice(-1)) - 2];
          if (cd) { cd.upg = true; addScore(50); g.fx('clear'); spawnFloor(floor + 1); }
        }
      }
    },
    pointer(type, x, y) {
      mx = x; my = y;
      if (phase === 'combat') {
        hoverCard = -1;
        for (let i = hand.length - 1; i >= 0; i--) {
          const r = cardRect(i, hand.length);
          if (inRect(x, y, r.x, r.y, r.w, r.h)) { hoverCard = i; break; }
        }
      }
      if (type !== 'down' || ended) return;
      if (phase === 'combat') {
        if (inRect(x, y, 830, 412, 114, 48)) { endTurn(); return; }
        if (hoverCard >= 0) { playCard(hoverCard); return; }
        enemies.forEach((e, i) => {
          if (e.hp <= 0) return;
          const pos = enemyPos(i);
          if (dist(x, y, pos.x, pos.y) < 58) { targetIdx = i; g.fx('click'); }
        });
      } else if (phase === 'draft') {
        for (let i = 0; i < draftChoices.length; i++) {
          if (inRect(x, y, 236 + i * 180, 174, 132, 174)) {
            deck.push(draftChoices[i]); addScore(40); g.fx('score'); spawnFloor(floor + 1); return;
          }
        }
        if (inRect(x, y, 405, 396, 150, 42)) { addScore(30); g.fx('click'); spawnFloor(floor + 1); }
      } else if (phase === 'camp') {
        if (inRect(x, y, 220, 162, 520, 56)) {
          hp = Math.min(maxHp, hp + Math.round(maxHp * 0.35)); g.fx('score'); spawnFloor(floor + 1); return;
        }
        for (let i = 0; i < smithChoices.length; i++) {
          if (inRect(x, y, 225 + i * 185, 266, 136, 168)) {
            smithChoices[i].upg = true; addScore(50); g.fx('clear'); spawnFloor(floor + 1); return;
          }
        }
      }
    }
  };
}

registerGame({
  id: 'spire',
  title: 'Deck Spire',
  cat: 'Cards',
  counterpart: 'Slay the Spire',
  create: createSpire,
  description: 'Climb an 8-floor roguelike deckbuilder! Spend 3 Energy per turn, read enemy intents, stack Block & Strength, draft synergies, and slay the Spire Tyrant.',
  guide: 'Click card / 1–7|Play card,Click enemy / ← →|Switch target,E / Space|End turn,Campfire|Rest or Smith upgrade',
  modes: ['Act I Spire', 'Ascension'],
  modeDetails: [
    'Classic 8-floor deckbuilding climb with 2 campfires, elite duels, and the Spire Tyrant boss.',
    'Ascension: tougher foes (+20% HP), +1 Max Energy relic from Floor 5, and 1.35× score.'
  ],
  mastery: [
    'Apply Vulnerable with Bash before heavy attacks, and only block the exact damage shown on enemy intent icons.',
    'Reach Floor 4',
    'Reach Floor 7',
    'Slay the Floor 8 Spire Tyrant'
  ],
  playTips: 'Watch the icons above every enemy: red swords show exact incoming damage so you never waste Energy over-blocking. Demon Form + Heavy Blade or Twin Strike scales exponentially for the Floor 8 boss, while Cleave and Whirlwind shred multi-enemy floors.',
  aliases: 'deck spire slay the spire deckbuilder roguelike cards energy block vulnerable strength campfire boss',
  soundBank: 6,
  controller: ['Space', 'KeyE', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
  cover(h) {
    const { c, rect, path, ell, dot, grad, sky, glow, place, sparkle, stars, float, tilt, rr, txt } = h;
    sky('#0c0820', '#231347', '#381642');
    stars(42, 600, 220);
    // Spire silhouette rising in the center-back
    glow(300, 120, 150, '#a855f755');
    path([232, 320, 268, 120, 300, 24, 332, 120, 368, 320], grad(0, 24, 0, 320, '#312e81', '#1e1b4b', '#0f172a'));
    path([278, 130, 300, 62, 322, 130], '#4c1d95');
    glow(300, 94, 42, '#f59e0b88');
    // Glowing Energy Orb at bottom-left
    place(130, 242 + float * 3, 1, 0, () => {
      glow(0, 0, 56, '#f59e0b88');
      dot(0, 0, 32, grad(-20, -20, 20, 20, '#fef08a', '#f59e0b', '#b45309'));
      txt(c, '3/3', 0, 2, 20, '#0f172a', 'center', 900);
    });
    // Fanned Roguelike Cards
    const cards = [
      { ang: -0.26, x: 240, y: 205, col: '#2563eb', sym: '🛡', name: 'DEFEND' },
      { ang: 0, x: 320, y: 188, col: '#dc2626', sym: '⚔', name: 'BASH+' },
      { ang: 0.25, x: 400, y: 208, col: '#9333ea', sym: '✦', name: 'DEMON' }
    ];
    cards.forEach((cd, idx) => {
      place(cd.x, cd.y + float * (idx === 1 ? -4 : 3), 1, cd.ang + tilt * 0.03, () => {
        rr(c, -48, -68, 96, 136, 10, '#1e293b', cd.col, 3);
        rr(c, -40, -58, 80, 22, 5, cd.col);
        txt(c, cd.name, 0, -47, 11, '#ffffff', 'center', 800);
        rr(c, -36, -28, 72, 54, 6, '#0f172a', '#ffffff22', 1);
        txt(c, cd.sym, 0, 0, 30, cd.col, 'center', 800);
        dot(-36, -56, 12, '#f59e0b');
        txt(c, idx === 1 ? '2' : '1', -36, -55, 12, '#0f172a', 'center', 900);
      });
    });
    sparkle(466, 98, 13, '#fef08a');
    sparkle(150, 92, 10, '#c084fc');
  }
});

// ============================================================================
// 3. advance — Tactics Front (Advance Wars)
// ============================================================================
function createAdvance(g) {
  const c = g.ctx;
  const skirmish = g.mode === 1;
  const COLS = 14, ROWS = 9, TS = 50, OX = 16, OY = 58;

  const TERRAIN = {
    P: { name: 'Plains', def: 1, col: '#65a30d', cost: { foot: 1, tread: 1, wheel: 2 } },
    F: { name: 'Forest', def: 2, col: '#166534', cost: { foot: 1, tread: 2, wheel: 3 } },
    M: { name: 'Mountain', def: 3, col: '#78716c', cost: { foot: 2, tread: 99, wheel: 99 } },
    R: { name: 'Road', def: 0, col: '#94a3b8', cost: { foot: 1, tread: 1, wheel: 1 } },
    W: { name: 'River', def: 0, col: '#0284c7', cost: { foot: 2, tread: 99, wheel: 99 } },
    C: { name: 'City', def: 3, col: '#64748b', cost: { foot: 1, tread: 1, wheel: 1 }, prop: true },
    B: { name: 'Factory', def: 3, col: '#475569', cost: { foot: 1, tread: 1, wheel: 1 }, prop: true },
    H: { name: 'HQ', def: 4, col: '#334155', cost: { foot: 1, tread: 1, wheel: 1 }, prop: true }
  };

  const UNIT_DB = {
    inf: { name: 'Infantry', short: 'INF', cost: 1000, mv: 3, mt: 'foot', minR: 1, maxR: 1, cap: true },
    aa:  { name: 'Anti-Air', short: 'A-A', cost: 3500, mv: 5, mt: 'tread', minR: 1, maxR: 1 },
    tank:{ name: 'Tank', short: 'TNK', cost: 4000, mv: 5, mt: 'tread', minR: 1, maxR: 1 },
    art: { name: 'Artillery', short: 'ART', cost: 3500, mv: 4, mt: 'tread', minR: 2, maxR: 3, indirect: true },
    rkt: { name: 'Rocket', short: 'RKT', cost: 6500, mv: 4, mt: 'wheel', minR: 3, maxR: 4, indirect: true }
  };
  const BUILD_ORDER = ['inf', 'aa', 'tank', 'art', 'rkt'];
  const DMG_CHART = {
    inf:  { inf: 55, aa: 14, tank: 10, art: 28, rkt: 38 },
    aa:   { inf: 95, aa: 45, tank: 28, art: 58, rkt: 68 },
    tank: { inf: 78, aa: 68, tank: 55, art: 75, rkt: 85 },
    art:  { inf: 90, aa: 75, tank: 70, art: 78, rkt: 85 },
    rkt:  { inf: 105, aa: 88, tank: 85, art: 92, rkt: 95 }
  };

  const MAPS = [
    {
      name: 'Map 1 · River Crossing',
      rows: [
        'PPMMFWPPWFFMPP',
        'PBPPPWCCWPPBPP',
        'PRRRRRRRRRRRRP',
        'HCPPFPWWFPPCCH',
        'PRPPPFWWFPPPRP',
        'PCPPFPWWFPPCBP',
        'PRRRRRRRRRRRRP',
        'PPFFPWCCWPPFPP',
        'PPMMFWPPWFMMPP'
      ],
      owners: { '0,3': 1, '1,1': 1, '1,3': 1, '1,5': 1, '13,3': 2, '11,1': 2, '12,3': 2, '12,5': 2 },
      units: [
        { team: 1, type: 'inf', x: 2, y: 2 }, { team: 1, type: 'inf', x: 2, y: 6 },
        { team: 1, type: 'tank', x: 3, y: 3 }, { team: 1, type: 'art', x: 1, y: 4 },
        { team: 2, type: 'inf', x: 11, y: 2 }, { team: 2, type: 'inf', x: 11, y: 6 },
        { team: 2, type: 'tank', x: 10, y: 3 }, { team: 2, type: 'art', x: 12, y: 4 }
      ]
    },
    {
      name: 'Map 2 · Mountain Pass',
      rows: [
        'PPPMMMCCMMMPPP',
        'PBPRRRRRRRRPBP',
        'PPPRFFMMFFRPPP',
        'HCCRPFCCFPCCRH',
        'PPPRFFMMFFRPPP',
        'PBPRPFCCFPPRBP',
        'PPPRRRRRRRRPCC',
        'PPMMFFCCFFMMPP',
        'PPPPMMMMMMPPPP'
      ],
      owners: { '0,3': 1, '1,1': 1, '1,5': 1, '1,3': 1, '2,3': 1, '13,3': 2, '12,1': 2, '12,5': 2, '11,3': 2, '12,3': 2 },
      units: [
        { team: 1, type: 'inf', x: 2, y: 1 }, { team: 1, type: 'inf', x: 2, y: 5 },
        { team: 1, type: 'tank', x: 3, y: 3 }, { team: 1, type: 'aa', x: 3, y: 1 }, { team: 1, type: 'art', x: 2, y: 4 },
        { team: 2, type: 'inf', x: 11, y: 1 }, { team: 2, type: 'inf', x: 11, y: 5 },
        { team: 2, type: 'tank', x: 10, y: 3 }, { team: 2, type: 'aa', x: 10, y: 5 }, { team: 2, type: 'art', x: 11, y: 4 }
      ]
    },
    {
      name: 'Map 3 · Iron Citadel',
      rows: [
        'PBPFFWCCWFFPBP',
        'PRRRRWPPWRRRRP',
        'PRCPPWFFWPPCRP',
        'HRCFFRRRRFFCRH',
        'PBPPPWCCWPPPBP',
        'HRCFFRRRRFFCRH',
        'PRCPPWFFWPPCRP',
        'PRRRRWPPWRRRRP',
        'PPPMMWCCWMMPPP'
      ],
      owners: { '0,3': 1, '0,5': 1, '1,0': 1, '1,4': 1, '2,3': 1, '13,3': 2, '13,5': 2, '12,0': 2, '12,4': 2, '11,3': 2 },
      units: [
        { team: 1, type: 'inf', x: 2, y: 1 }, { team: 1, type: 'inf', x: 2, y: 7 },
        { team: 1, type: 'tank', x: 3, y: 3 }, { team: 1, type: 'tank', x: 3, y: 5 },
        { team: 1, type: 'rkt', x: 1, y: 3 }, { team: 1, type: 'aa', x: 2, y: 4 },
        { team: 2, type: 'inf', x: 11, y: 1 }, { team: 2, type: 'inf', x: 11, y: 7 },
        { team: 2, type: 'tank', x: 10, y: 3 }, { team: 2, type: 'tank', x: 10, y: 5 },
        { team: 2, type: 'rkt', x: 12, y: 3 }, { team: 2, type: 'art', x: 11, y: 4 }
      ]
    }
  ];

  let mapIdx = skirmish ? 1 : 0;
  let day = 1, turnTeam = 1, totalScore = 0, ended = false, time = 0;
  let gold = [0, 3000, 3000];
  let tiles = [], units = [], anims = [];
  let selUnit = null, selOrigin = null, movedThisStep = false;
  let moveRange = new Set(), atkRange = new Set();
  let buildTile = null;
  let cursor = { x: 2, y: 3 }, hover = null, mx = 0, my = 0;
  let aiQueue = [], aiTimer = 0, statusMsg = 'Blue Turn — Select a unit or Factory!';
  let turnBannerTitle = '', turnBannerSub = '', turnBannerT = 0;
  let kills = 0, caps = 0;

  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }
  const tKey = (x, y) => `${x},${y}`;
  const inBounds = (x, y) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
  const unitAt = (x, y) => units.find(u => u.hp > 0 && u.x === x && u.y === y);

  function loadMap(idx) {
    mapIdx = idx;
    const m = MAPS[idx];
    tiles = [];
    for (let y = 0; y < ROWS; y++) {
      const row = [];
      for (let x = 0; x < COLS; x++) {
        const ch = m.rows[y][x];
        const own = m.owners[tKey(x, y)] || 0;
        row.push({ t: ch, owner: own, cap: 20 });
      }
      tiles.push(row);
    }
    units = m.units.map((u, i) => ({
      id: i + 1, team: u.team, type: u.type, x: u.x, y: u.y, vx: u.x, vy: u.y,
      hp: 10, acted: false
    }));
    day = 1; turnTeam = 1;
    gold = [0, skirmish ? 5000 : 3000, skirmish ? 5000 : 3000];
    selUnit = null; selOrigin = null; buildTile = null; moveRange.clear(); atkRange.clear();
    aiQueue = [];
    statusMsg = `${m.name} — Capture Red HQ or rout all Red units!`;
  }

  function calcDamage(att, def, defTile) {
    const base = DMG_CHART[att.type][def.type] || 30;
    const defStars = TERRAIN[defTile.t].def;
    const atkFactor = att.hp / 10;
    const defMit = 1 - defStars * 0.09 * (def.hp / 10);
    const pct = clamp(Math.round(base * atkFactor * defMit), 1, 100);
    return pct;
  }

  function computeMoveRange(u) {
    const db = UNIT_DB[u.type];
    const distMap = new Map();
    const q = [{ x: u.x, y: u.y, rem: db.mv }];
    distMap.set(tKey(u.x, u.y), db.mv);
    const res = new Set([tKey(u.x, u.y)]);
    while (q.length) {
      q.sort((a, b) => b.rem - a.rem);
      const cur = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (!inBounds(nx, ny)) continue;
        const occ = unitAt(nx, ny);
        if (occ && occ.team !== u.team) continue;
        const mc = TERRAIN[tiles[ny][nx].t].cost[db.mt];
        const rem = cur.rem - mc;
        if (rem < 0) continue;
        const k = tKey(nx, ny);
        if ((distMap.get(k) ?? -1) < rem) {
          distMap.set(k, rem);
          if (!occ || occ === u) res.add(k);
          q.push({ x: nx, y: ny, rem });
        }
      }
    }
    return res;
  }

  function computeAtkRange(u, fromX, fromY, moved) {
    const db = UNIT_DB[u.type];
    const res = new Set();
    if (db.indirect && moved) return res;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const d = Math.abs(x - fromX) + Math.abs(y - fromY);
      if (d >= db.minR && d <= db.maxR) {
        const foe = unitAt(x, y);
        if (foe && foe.team !== u.team) res.add(tKey(x, y));
      }
    }
    return res;
  }

  function clearSelection() {
    if (selUnit && selOrigin && !selUnit.acted) {
      selUnit.x = selOrigin.x; selUnit.y = selOrigin.y;
    }
    selUnit = null; selOrigin = null; movedThisStep = false;
    moveRange.clear(); atkRange.clear(); buildTile = null;
  }

  function selectUnit(u) {
    clearSelection();
    selUnit = u;
    selOrigin = { x: u.x, y: u.y };
    movedThisStep = false;
    moveRange = computeMoveRange(u);
    atkRange = computeAtkRange(u, u.x, u.y, false);
    statusMsg = `${UNIT_DB[u.type].name} (${u.hp} HP) — Move to blue tile or attack red target.`;
    g.fx('click');
  }

  function checkVictory(hqCapturedBy = 0) {
    const blueLeft = units.some(u => u.hp > 0 && u.team === 1);
    const redLeft = units.some(u => u.hp > 0 && u.team === 2);
    if (hqCapturedBy === 1 || !redLeft) {
      addScore(500 + Math.max(0, 20 - day) * 35);
      if (skirmish) {
        g.medal(0); g.medal(1);
        if (day <= 12) g.medal(2);
        ended = true;
        g.fx('medal');
        g.over('Skirmish Victory!', `Defeated Red Army in ${day} days`);
      } else {
        if (mapIdx === 0) g.medal(0);
        if (mapIdx === 1) g.medal(1);
        if (mapIdx < MAPS.length - 1) {
          g.fx('clear');
          playChord(g, [60, 64, 67, 72], 0.25);
          loadMap(mapIdx + 1);
          statusMsg = `Stage Clear! Advancing to ${MAPS[mapIdx].name}!`;
        } else {
          g.medal(2);
          ended = true;
          addScore(800);
          g.fx('medal');
          g.over('Campaign Won!', `Conquered all 3 Tactics Front battlefields!`);
        }
      }
      return true;
    }
    if (hqCapturedBy === 2 || !blueLeft) {
      ended = true;
      g.over('Front Collapsed', `Red Army prevailed on Day ${day}`);
      return true;
    }
    return false;
  }

  function doCombat(att, def) {
    const defTile = tiles[def.y][def.x];
    const attTile = tiles[att.y][att.x];
    const pct = calcDamage(att, def, defTile);
    const dmgHp = Math.max(1, Math.round(pct / 10));
    def.hp = Math.max(0, def.hp - dmgHp);
    const ax = OX + (att.x + 0.5) * TS, ay = OY + (att.y + 0.5) * TS;
    const dx = OX + (def.x + 0.5) * TS, dy = OY + (def.y + 0.5) * TS;
    const isArc = !!UNIT_DB[att.type].indirect;
    anims.push({ x1: ax, y1: ay, x2: dx, y2: dy, col: att.team === 1 ? '#38bdf8' : '#f87171', arc: isArc, ttl: isArc ? 0.34 : 0.26, max: isArc ? 0.34 : 0.26 });
    g.burst(dx, dy, '#fb923c', 18);
    g.ring?.(dx, dy, isArc ? '#fde047' : '#fb923c', isArc ? 44 : 30);
    g.popup(dx, dy - 12, `-${dmgHp}`, '#fb923c');
    g.fx('boom'); g.shake(isArc ? 5.5 : 4); g.hitstop?.(0.024);

    if (def.hp <= 0) {
      if (att.team === 1) {
        kills++;
        if (kills >= 8) g.medal(1);
        addScore(UNIT_DB[def.type].cost / 20);
      }
      g.ring?.(dx, dy, '#ef4444', 52);
      playChord(g, [55, 62], 0.16, 'sawtooth', 0.16);
      statusMsg = `${att.team === 1 ? 'Blue' : 'Red'} ${UNIT_DB[att.type].name} destroyed ${UNIT_DB[def.type].name}!`;
    } else {
      // Counterattack if direct range
      const d = Math.abs(att.x - def.x) + Math.abs(att.y - def.y);
      const ddb = UNIT_DB[def.type];
      if (!ddb.indirect && d >= ddb.minR && d <= ddb.maxR) {
        const cpct = calcDamage(def, att, attTile);
        const cdmg = Math.max(1, Math.round(cpct / 10));
        att.hp = Math.max(0, att.hp - cdmg);
        g.popup(ax, ay - 12, `-${cdmg}`, '#f87171');
        g.burst(ax, ay, '#f87171', 10);
      }
      statusMsg = `Clash! ${UNIT_DB[def.type].name} down to ${def.hp} HP.`;
    }
    att.acted = true;
    selUnit = null; selOrigin = null; moveRange.clear(); atkRange.clear();
    checkVictory(0);
  }

  function doCapture(u) {
    const tl = tiles[u.y][u.x];
    if (!UNIT_DB[u.type].cap || !TERRAIN[tl.t].prop || tl.owner === u.team) return false;
    tl.cap = Math.max(0, tl.cap - u.hp);
    const cx = OX + (u.x + 0.5) * TS, cy = OY + (u.y + 0.5) * TS;
    if (tl.cap <= 0) {
      tl.owner = u.team;
      tl.cap = 20;
      g.burst(cx, cy, u.team === 1 ? '#38bdf8' : '#ef4444', 22);
      g.ring?.(cx, cy, u.team === 1 ? '#38bdf8' : '#ef4444', 44);
      g.popup(cx, cy - 12, 'CAPTURED!', u.team === 1 ? '#38bdf8' : '#ef4444');
      if (u.team === 1) playChord(g, [60, 64, 67, 72], 0.24);
      g.fx('clear');
      if (u.team === 1) {
        caps++;
        if (caps >= 3) g.medal(0);
        addScore(150);
      }
      statusMsg = `${u.team === 1 ? 'Blue' : 'Red'} captured ${TERRAIN[tl.t].name}!`;
      u.acted = true;
      selUnit = null; selOrigin = null; moveRange.clear(); atkRange.clear();
      if (tl.t === 'H') checkVictory(u.team);
    } else {
      g.popup(cx, cy - 12, `Cap ${20 - tl.cap}/20`, '#f5b841');
      g.fx('score');
      statusMsg = `Capturing ${TERRAIN[tl.t].name} (${20 - tl.cap}/20)...`;
      u.acted = true;
      selUnit = null; selOrigin = null; moveRange.clear(); atkRange.clear();
    }
    return true;
  }

  function buildUnit(team, x, y, type) {
    const db = UNIT_DB[type];
    if (gold[team] < db.cost || unitAt(x, y)) return false;
    gold[team] -= db.cost;
    units.push({ id: units.length + 1, team, type, x, y, vx: x, vy: y, hp: 10, acted: true });
    g.burst(OX + (x + 0.5) * TS, OY + (y + 0.5) * TS, team === 1 ? '#38bdf8' : '#ef4444', 12);
    g.fx('score');
    if (team === 1) {
      addScore(35);
      statusMsg = `Deployed ${db.name}! Ready next turn.`;
      buildTile = null;
    }
    return true;
  }

  function startTeamTurn(team) {
    turnTeam = team;
    if (team === 1) day++;
    let income = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const tl = tiles[y][x];
      if (TERRAIN[tl.t].prop && tl.owner === team) {
        income += 1000;
        const u = unitAt(x, y);
        if (u && u.team === team && u.hp < 10) u.hp = Math.min(10, u.hp + 2);
      }
    }
    gold[team] += income;
    for (const u of units) if (u.hp > 0 && u.team === team) u.acted = false;
    turnBannerTitle = team === 1 ? `DAY ${day} · BLUE COMMAND` : `DAY ${day} · RED ARMY PHASE`;
    turnBannerSub = team === 1 ? `Received +${income}g funds · All Blue units ready` : `Red forces maneuvering...`;
    turnBannerT = 1.15;
    if (team === 1) {
      statusMsg = `Day ${day} · Blue Turn (+${income}g)!`;
      playChord(g, [55, 62, 67], 0.22);
      g.fx('clear');
    } else {
      statusMsg = `Day ${day} · Red Army advancing...`;
      playChord(g, [48, 51, 55], 0.22, 'sawtooth', 0.16);
      aiQueue = units.filter(u => u.hp > 0 && u.team === 2).map(u => ({ kind: 'unit', u }));
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (tiles[y][x].t === 'B' && tiles[y][x].owner === 2) aiQueue.push({ kind: 'build', x, y });
      }
      aiTimer = 0.22;
    }
  }

  function stepAI() {
    if (ended) return;
    if (!aiQueue.length) { startTeamTurn(1); return; }
    const job = aiQueue.shift();
    if (job.kind === 'build') {
      if (!unitAt(job.x, job.y)) {
        const redInf = units.filter(u => u.hp > 0 && u.team === 2 && u.type === 'inf').length;
        const choice = redInf < 2 ? 'inf' : gold[2] >= 6500 && gameRoll() < 0.35 ? 'rkt' : gold[2] >= 4000 ? 'tank' : gold[2] >= 3500 ? pick(['aa', 'art']) : 'inf';
        buildUnit(2, job.x, job.y, choice);
      }
      return;
    }
    const u = job.u;
    if (!u || u.hp <= 0 || u.acted) return;
    const db = UNIT_DB[u.type];
    // 1. If already standing on capturable tile, finish capture!
    const curT = tiles[u.y][u.x];
    if (db.cap && TERRAIN[curT.t].prop && curT.owner !== 2) {
      doCapture(u); return;
    }
    // 2. If indirect and has target right now, fire!
    if (db.indirect) {
      const atkNow = [...computeAtkRange(u, u.x, u.y, false)];
      if (atkNow.length) {
        const best = atkNow.map(k => { const [ax, ay] = k.split(',').map(Number); return unitAt(ax, ay); })
          .sort((a, b) => UNIT_DB[b.type].cost - UNIT_DB[a.type].cost)[0];
        if (best) { doCombat(u, best); return; }
      }
    }
    // 3. Evaluate all reachable tiles
    const mr = [...computeMoveRange(u)].map(k => { const [x, y] = k.split(',').map(Number); return { x, y }; });
    let bestAct = null, bestScore = -1e9;
    const blueUnits = units.filter(b => b.hp > 0 && b.team === 1);
    const blueHQ = (() => {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (tiles[y][x].t === 'H' && tiles[y][x].owner === 1) return { x, y };
      return { x: 0, y: 4 };
    })();

    for (const pos of mr) {
      const moved = pos.x !== u.x || pos.y !== u.y;
      const tl = tiles[pos.y][pos.x];
      // Check capture
      if (db.cap && TERRAIN[tl.t].prop && tl.owner !== 2) {
        const sc = (tl.t === 'H' ? 500 : tl.t === 'B' ? 180 : 120) + (20 - tl.cap) * 4;
        if (sc > bestScore) { bestScore = sc; bestAct = { type: 'cap', x: pos.x, y: pos.y }; }
      }
      // Check attack
      const ar = computeAtkRange(u, pos.x, pos.y, moved);
      for (const k of ar) {
        const [tx, ty] = k.split(',').map(Number);
        const foe = unitAt(tx, ty);
        if (!foe) continue;
        const pct = calcDamage(u, foe, tiles[ty][tx]);
        const sc = pct * 1.4 + (pct >= foe.hp * 10 ? 75 : 0) + TERRAIN[tl.t].def * 8;
        if (sc > bestScore) { bestScore = sc; bestAct = { type: 'atk', x: pos.x, y: pos.y, foe }; }
      }
      // Otherwise advance toward objective
      let targetDist = dist(pos.x, pos.y, blueHQ.x, blueHQ.y);
      if (blueUnits.length && !db.cap) {
        const nearB = Math.min(...blueUnits.map(b => dist(pos.x, pos.y, b.x, b.y)));
        targetDist = db.indirect ? Math.abs(nearB - 2.6) : nearB;
      }
      const moveSc = 40 - targetDist * 6 + TERRAIN[tl.t].def * 3;
      if (moveSc > bestScore) { bestScore = moveSc; bestAct = { type: 'move', x: pos.x, y: pos.y }; }
    }
    if (bestAct) {
      if (bestAct.x !== u.x || bestAct.y !== u.y) tiles[u.y][u.x].cap = 20;
      u.x = bestAct.x; u.y = bestAct.y;
      if (bestAct.type === 'cap') doCapture(u);
      else if (bestAct.type === 'atk' && bestAct.foe.hp > 0) doCombat(u, bestAct.foe);
      else u.acted = true;
    } else {
      u.acted = true;
    }
  }

  function clickTile(tx, ty) {
    if (ended || turnTeam !== 1 || !inBounds(tx, ty)) return;
    cursor = { x: tx, y: ty };
    const k = tKey(tx, ty);
    const occ = unitAt(tx, ty);
    const tl = tiles[ty][tx];

    // If unit selected:
    if (selUnit) {
      // Attack target?
      if (atkRange.has(k) && occ && occ.team === 2) {
        doCombat(selUnit, occ);
        return;
      }
      // Confirm wait or capture on current tile
      if (tx === selUnit.x && ty === selUnit.y) {
        if (UNIT_DB[selUnit.type].cap && TERRAIN[tl.t].prop && tl.owner !== 1) {
          doCapture(selUnit);
        } else {
          selUnit.acted = true;
          selUnit = null; selOrigin = null; moveRange.clear(); atkRange.clear();
          g.fx('tap');
        }
        return;
      }
      // Move to valid tile in moveRange
      if (!movedThisStep && moveRange.has(k) && !occ) {
        tiles[selUnit.y][selUnit.x].cap = 20;
        selUnit.x = tx; selUnit.y = ty;
        movedThisStep = true;
        moveRange.clear();
        atkRange = computeAtkRange(selUnit, tx, ty, true);
        const canCap = UNIT_DB[selUnit.type].cap && TERRAIN[tl.t].prop && tl.owner !== 1;
        if (atkRange.size === 0 && !canCap) {
          selUnit.acted = true;
          selUnit = null; selOrigin = null;
          g.fx('tap');
        } else {
          statusMsg = canCap ? 'Click unit or press C to Capture, or click Red target!' : 'Click Red target to fire, or click unit to hold!';
          g.fx('tap');
        }
        return;
      }
      // Clicking elsewhere cancels selection
      clearSelection();
    }

    // Select own unacted unit
    if (occ && occ.team === 1 && !occ.acted) {
      selectUnit(occ);
      return;
    }
    // Select own empty Factory to build
    if (!occ && tl.t === 'B' && tl.owner === 1) {
      buildTile = { x: tx, y: ty };
      statusMsg = `Factory selected — Deploy a unit (${gold[1]}g available)!`;
      g.fx('click');
      return;
    }
    buildTile = null;
  }

  function drawUnitSprite(u) {
    const cx = OX + (u.vx + 0.5) * TS, cy = OY + (u.vy + 0.5) * TS;
    const isBlue = u.team === 1;
    const main = isBlue ? '#2563eb' : '#dc2626';
    const hi = isBlue ? '#93c5fd' : '#fca5a5';
    c.save();
    if (u.acted) c.globalAlpha = 0.58;
    // Shadow
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(cx, cy + 14, 15, 5, 0, 0, Math.PI * 2); c.fill();
    if (u.type === 'inf') {
      rr(c, cx - 8, cy - 4, 16, 16, 4, main, '#0f172a', 1.6);
      c.fillStyle = hi; c.beginPath(); c.arc(cx, cy - 9, 7, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#0f172a'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#334155'; c.fillRect(cx + 6, cy - 3, 9, 3);
    } else if (u.type === 'tank') {
      rr(c, cx - 16, cy + 2, 32, 11, 4, '#1e293b', '#0f172a', 1.4);
      rr(c, cx - 13, cy - 7, 26, 13, 4, main, hi, 1.6);
      rr(c, cx - 7, cy - 13, 14, 9, 3, main, '#0f172a', 1.4);
      c.fillStyle = '#e2e8f0'; c.fillRect(isBlue ? cx + 5 : cx - 19, cy - 10, 14, 4);
    } else if (u.type === 'aa') {
      rr(c, cx - 15, cy + 2, 30, 10, 4, '#1e293b');
      rr(c, cx - 12, cy - 7, 24, 12, 3, main, hi, 1.5);
      c.strokeStyle = '#f8fafc'; c.lineWidth = 2.5;
      const d = isBlue ? 1 : -1;
      c.beginPath(); c.moveTo(cx, cy - 7); c.lineTo(cx + d * 13, cy - 16);
      c.moveTo(cx, cy - 3); c.lineTo(cx + d * 13, cy - 12); c.stroke();
    } else if (u.type === 'art') {
      rr(c, cx - 14, cy + 3, 28, 10, 4, '#1e293b');
      rr(c, cx - 11, cy - 5, 22, 10, 3, main, hi, 1.5);
      c.strokeStyle = '#fef08a'; c.lineWidth = 4;
      const d = isBlue ? 1 : -1;
      c.beginPath(); c.moveTo(cx - d * 2, cy - 4); c.lineTo(cx + d * 14, cy - 16); c.stroke();
    } else {
      rr(c, cx - 16, cy + 3, 32, 10, 4, '#1e293b');
      rr(c, cx - 13, cy - 6, 26, 11, 3, main, hi, 1.5);
      c.fillStyle = '#f59e0b';
      rr(c, cx - 9, cy - 15, 18, 10, 3, '#f59e0b', '#0f172a', 1.3);
    }
    c.restore();
    // Crisp HP badge (1-10)
    if (u.hp < 10) {
      rr(c, cx + 6, cy + 7, 16, 14, 4, '#0f172a', '#ffffffaa', 1);
      txt(c, String(u.hp), cx + 14, cy + 14, 10, '#ffffff', 'center', 900);
    }
    txt(c, UNIT_DB[u.type].short, cx - 10, cy + 16, 8, '#f8fafc', 'center', 800);
  }

  loadMap(mapIdx);

  return {
    update(dt) {
      time += dt;
      if (turnBannerT > 0) turnBannerT -= dt;
      for (const u of units) {
        u.vx = lerp(u.vx, u.x, Math.min(1, dt * 16));
        u.vy = lerp(u.vy, u.y, Math.min(1, dt * 16));
      }
      for (let i = anims.length - 1; i >= 0; i--) {
        anims[i].ttl -= dt;
        if (anims[i].ttl <= 0) anims.splice(i, 1);
      }
      if (turnTeam === 2 && !ended) {
        aiTimer -= dt;
        if (aiTimer <= 0) {
          aiTimer = 0.25;
          stepAI();
        }
      }
    },
    draw() {
      c.fillStyle = '#0c1322'; c.fillRect(0, 0, 960, 540);
      // Top command bar
      rr(c, 16, 8, 928, 42, 10, 'rgba(15,23,42,0.95)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, MAPS[mapIdx].name, 30, 29, 15, '#f5b841', 'left', 900);
      txt(c, `DAY ${day}`, 280, 29, 14, '#e2e8f0', 'left', 800);
      rr(c, 360, 15, 130, 28, 8, turnTeam === 1 ? '#1d4ed8' : '#b91c1c');
      txt(c, turnTeam === 1 ? 'BLUE TURN' : 'RED AI TURN', 425, 29, 12, '#fff', 'center', 900);
      txt(c, `Blue Funds: ${gold[1]}g`, 518, 29, 14, '#60a5fa', 'left', 800);
      txt(c, `Red Funds: ${gold[2]}g`, 710, 29, 14, '#f87171', 'left', 800);

      // Map frame
      rr(c, OX - 3, OY - 3, COLS * TS + 6, ROWS * TS + 6, 8, '#0f172a', 'rgba(255,255,255,0.2)', 1.5);

      // Draw Tiles
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const tl = tiles[y][x];
          const sx = OX + x * TS, sy = OY + y * TS;
          c.fillStyle = TERRAIN[tl.t].col;
          c.fillRect(sx, sy, TS, TS);
          // Terrain detailing
          if (tl.t === 'P') {
            c.fillStyle = (x + y) % 2 ? '#70b316' : '#65a30d';
            c.fillRect(sx, sy, TS, TS);
          } else if (tl.t === 'F') {
            c.fillStyle = '#4d7c0f'; c.fillRect(sx, sy, TS, TS);
            for (const [ox, oy] of [[15, 17], [34, 18], [24, 34]]) {
              c.fillStyle = '#14532d'; c.beginPath(); c.arc(sx + ox, sy + oy, 11, 0, Math.PI * 2); c.fill();
              c.fillStyle = '#16a34a'; c.beginPath(); c.arc(sx + ox - 2, sy + oy - 2, 7, 0, Math.PI * 2); c.fill();
            }
          } else if (tl.t === 'M') {
            c.fillStyle = '#57534e'; c.fillRect(sx, sy, TS, TS);
            c.fillStyle = '#78716c';
            c.beginPath(); c.moveTo(sx + 5, sy + 44); c.lineTo(sx + 25, sy + 7); c.lineTo(sx + 45, sy + 44); c.closePath(); c.fill();
            c.fillStyle = '#e7e5e4';
            c.beginPath(); c.moveTo(sx + 18, sy + 20); c.lineTo(sx + 25, sy + 7); c.lineTo(sx + 32, sy + 20); c.closePath(); c.fill();
          } else if (tl.t === 'W') {
            c.fillStyle = '#0369a1'; c.fillRect(sx, sy, TS, TS);
            c.strokeStyle = 'rgba(186,230,253,0.4)'; c.lineWidth = 2;
            const sh = Math.sin(time * 2.5 + y) * 3;
            c.beginPath(); c.moveTo(sx + 8 + sh, sy + 18); c.lineTo(sx + 34 + sh, sy + 18);
            c.moveTo(sx + 14 - sh, sy + 34); c.lineTo(sx + 40 - sh, sy + 34); c.stroke();
          } else if (tl.t === 'R') {
            c.fillStyle = '#64748b'; c.fillRect(sx, sy, TS, TS);
            c.fillStyle = '#cbd5e1'; c.fillRect(sx + 20, sy + 23, 10, 4);
          } else if (TERRAIN[tl.t].prop) {
            c.fillStyle = '#4d7c0f'; c.fillRect(sx, sy, TS, TS);
            const roof = tl.owner === 1 ? '#2563eb' : tl.owner === 2 ? '#dc2626' : '#cbd5e1';
            rr(c, sx + 8, sy + 12, 34, 30, 5, '#e2e8f0', '#1e293b', 1.5);
            rr(c, sx + 6, sy + 8, 38, 12, 4, roof, '#0f172a', 1.4);
            txt(c, tl.t === 'H' ? '★' : tl.t === 'B' ? '⚙' : '⌂', sx + 25, sy + 31, 15, '#0f172a', 'center', 900);
            if (tl.cap < 20) drawBar(c, sx + 6, sy + 2, 38, 5, (20 - tl.cap) / 20, '#f5b841');
          }
          c.strokeStyle = 'rgba(15,23,42,0.22)'; c.lineWidth = 1;
          c.strokeRect(sx + 0.5, sy + 0.5, TS - 1, TS - 1);

          // Move & Attack range highlights
          const k = tKey(x, y);
          if (moveRange.has(k)) {
            c.fillStyle = 'rgba(56,189,248,0.34)'; c.fillRect(sx + 1, sy + 1, TS - 2, TS - 2);
            c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.5; c.strokeRect(sx + 2, sy + 2, TS - 4, TS - 4);
          }
          if (atkRange.has(k)) {
            c.fillStyle = 'rgba(239,68,68,0.42)'; c.fillRect(sx + 1, sy + 1, TS - 2, TS - 2);
            c.strokeStyle = '#fca5a5'; c.lineWidth = 2; c.strokeRect(sx + 2, sy + 2, TS - 4, TS - 4);
          }
        }
      }

      // Hover threat-range preview for enemy Artillery / Rockets!
      if (!selUnit && hover && inBounds(hover.x, hover.y)) {
        const hu = unitAt(hover.x, hover.y);
        if (hu && hu.team === 2 && UNIT_DB[hu.type].indirect) {
          const db = UNIT_DB[hu.type];
          for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
            const d = Math.abs(x - hu.x) + Math.abs(y - hu.y);
            if (d >= db.minR && d <= db.maxR) {
              c.save(); c.strokeStyle = 'rgba(245,158,11,0.85)'; c.lineWidth = 1.6; c.setLineDash([4, 4]);
              c.fillStyle = 'rgba(245,158,11,0.16)';
              c.fillRect(OX + x * TS + 2, OY + y * TS + 2, TS - 4, TS - 4);
              c.strokeRect(OX + x * TS + 2, OY + y * TS + 2, TS - 4, TS - 4);
              c.restore();
            }
          }
        }
      }

      // Draw Units
      for (const u of units) if (u.hp > 0) drawUnitSprite(u);

      // Active selection / hover reticle
      const curT = hover || cursor;
      if (curT && inBounds(curT.x, curT.y)) {
        c.strokeStyle = '#f5b841'; c.lineWidth = 2.6;
        c.strokeRect(OX + curT.x * TS + 2, OY + curT.y * TS + 2, TS - 4, TS - 4);
      }

      // Tracer & Parabolic Artillery Shell FX
      for (const a of anims) {
        const p = a.ttl / a.max;
        c.save(); c.globalAlpha = p;
        c.strokeStyle = a.col; c.lineWidth = a.arc ? 4.5 : 4;
        c.beginPath(); c.moveTo(a.x1, a.y1);
        if (a.arc) c.quadraticCurveTo((a.x1 + a.x2) / 2, Math.min(a.y1, a.y2) - 82, a.x2, a.y2);
        else c.lineTo(a.x2, a.y2);
        c.stroke();
        c.fillStyle = '#fef08a';
        const t2 = 1 - p;
        const bx = lerp(a.x1, a.x2, t2);
        const by = a.arc ? lerp(a.y1, a.y2, t2) - Math.sin(t2 * Math.PI) * 56 : lerp(a.y1, a.y2, t2);
        c.beginPath(); c.arc(bx, by, 5, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      // Right Command & Intel Panel
      rr(c, 726, 56, 222, 454, 12, 'rgba(15,23,42,0.95)', 'rgba(255,255,255,0.14)', 1.3);
      const inspectPos = hover || cursor;
      const inspTile = inBounds(inspectPos.x, inspectPos.y) ? tiles[inspectPos.y][inspectPos.x] : null;
      const inspUnit = inBounds(inspectPos.x, inspectPos.y) ? unitAt(inspectPos.x, inspectPos.y) : null;

      // Terrain & Defense Star readout
      if (inspTile) {
        const td = TERRAIN[inspTile.t];
        txt(c, td.name.toUpperCase(), 740, 78, 13, '#f8fafc', 'left', 800);
        txt(c, '★'.repeat(td.def) + '☆'.repeat(4 - td.def), 936, 78, 13, '#f5b841', 'right', 700);
        txt(c, `Def +${td.def * 9}%${td.prop ? ` · Cap ${inspTile.cap}/20` : ''}`, 740, 96, 11, '#94a3b8', 'left', 600);
      }

      // Live Combat Damage Preview when hovering enemy in atkRange!
      if (selUnit && inspUnit && inspUnit.team === 2 && atkRange.has(tKey(inspUnit.x, inspUnit.y))) {
        const dmgPct = calcDamage(selUnit, inspUnit, inspTile);
        const remHp = Math.max(0, inspUnit.hp - Math.max(1, Math.round(dmgPct / 10)));
        const canCounter = remHp > 0 && !UNIT_DB[inspUnit.type].indirect && (Math.abs(selUnit.x - inspUnit.x) + Math.abs(selUnit.y - inspUnit.y) === 1);
        const ctrPct = canCounter ? calcDamage({ ...inspUnit, hp: remHp }, selUnit, tiles[selUnit.y][selUnit.x]) : 0;
        rr(c, 736, 114, 202, 74, 9, 'rgba(127,29,29,0.55)', '#f87171', 1.8);
        txt(c, 'COMBAT FORECAST', 837, 130, 11, '#fecaca', 'center', 800);
        txt(c, `YOU DEAL: ${dmgPct}%`, 837, 152, 15, '#fde047', 'center', 900);
        txt(c, canCounter ? `COUNTER: ${ctrPct}%` : 'NO COUNTER!', 837, 173, 12, canCounter ? '#fca5a5' : '#4ade80', 'center', 800);
      } else if (buildTile) {
        txt(c, 'FACTORY DEPLOY (1–5)', 837, 126, 12, '#38bdf8', 'center', 800);
        BUILD_ORDER.forEach((ut, idx) => {
          const db = UNIT_DB[ut];
          const bx = 736, by = 142 + idx * 46, bw = 202, bh = 40;
          const can = gold[1] >= db.cost;
          drawBtn(c, bx, by, bw, bh, `${idx + 1} · ${db.name}`, {
            sub: `${db.cost}g · Mv ${db.mv} · Rng ${db.minR}-${db.maxR}`,
            accent: '#38bdf8', disabled: !can, hover: can && inRect(mx, my, bx, by, bw, bh), size: 12
          });
        });
      } else if (inspUnit) {
        const db = UNIT_DB[inspUnit.type];
        rr(c, 736, 116, 202, 82, 9, 'rgba(30,41,59,0.75)', inspUnit.team === 1 ? '#38bdf8' : '#f87171', 1.4);
        txt(c, `${inspUnit.team === 1 ? 'BLUE' : 'RED'} ${db.name.toUpperCase()}`, 837, 136, 13, inspUnit.team === 1 ? '#93c5fd' : '#fca5a5', 'center', 800);
        txt(c, `HP ${inspUnit.hp}/10 · Move ${db.mv}`, 837, 158, 12, '#e2e8f0', 'center', 700);
        txt(c, db.indirect ? `Indirect Range ${db.minR}–${db.maxR}` : db.cap ? 'Captures Cities & HQ' : 'Direct Assault Unit', 837, 178, 11, '#94a3b8', 'center', 600);
      } else {
        rr(c, 736, 116, 202, 76, 9, 'rgba(30,41,59,0.45)', 'rgba(255,255,255,0.1)', 1);
        txt(c, 'Click a Blue unit to move', 837, 144, 12, '#cbd5e1', 'center', 700);
        txt(c, 'or a Blue Factory to build.', 837, 166, 12, '#94a3b8', 'center', 600);
      }

      // Context action buttons
      if (selUnit && UNIT_DB[selUnit.type].cap && TERRAIN[tiles[selUnit.y][selUnit.x].t].prop && tiles[selUnit.y][selUnit.x].owner !== 1) {
        drawBtn(c, 736, 386, 202, 40, 'C · Capture Property', {
          accent: '#f5b841', hover: inRect(mx, my, 736, 386, 202, 40), size: 13
        });
      } else if (selUnit) {
        drawBtn(c, 736, 386, 202, 40, 'Esc / Click · Cancel Move', {
          accent: '#64748b', hover: inRect(mx, my, 736, 386, 202, 40), size: 12
        });
      }

      drawBtn(c, 736, 444, 202, 52, 'End Turn (E)', {
        sub: turnTeam === 1 ? 'Let Red Army act' : 'Red acting...',
        accent: '#22c55e', disabled: turnTeam !== 1,
        hover: turnTeam === 1 && inRect(mx, my, 736, 444, 202, 52), size: 15
      });

      // Bottom status ticker
      rr(c, 16, 514, 932, 22, 6, 'rgba(15,23,42,0.88)');
      txt(c, statusMsg, 28, 525, 12, '#e2e8f0', 'left', 700);

      if (turnBannerT > 0) {
        drawBanner(c, turnBannerTitle, turnBannerSub, Math.min(1, turnBannerT * 2), turnTeam === 1 ? '#38bdf8' : '#ef4444', 268);
      }
    },
    key(code) {
      if (ended || turnTeam !== 1) return;
      if (code === 'ArrowUp' || code === 'KeyW') cursor.y = Math.max(0, cursor.y - 1);
      else if (code === 'ArrowDown' || code === 'KeyS') cursor.y = Math.min(ROWS - 1, cursor.y + 1);
      else if (code === 'ArrowLeft' || code === 'KeyA') cursor.x = Math.max(0, cursor.x - 1);
      else if (code === 'ArrowRight' || code === 'KeyD') cursor.x = Math.min(COLS - 1, cursor.x + 1);
      else if (code === 'Space' || code === 'Enter') clickTile(cursor.x, cursor.y);
      else if (code === 'KeyC' && selUnit) doCapture(selUnit);
      else if (code === 'KeyE') { clearSelection(); startTeamTurn(2); }
      else if (code === 'Backspace' || code === 'KeyZ') clearSelection();
      else if (buildTile && /^Digit[1-5]$/.test(code)) {
        buildUnit(1, buildTile.x, buildTile.y, BUILD_ORDER[Number(code.slice(-1)) - 1]);
      }
    },
    pointer(type, x, y) {
      mx = x; my = y;
      const tx = Math.floor((x - OX) / TS), ty = Math.floor((y - OY) / TS);
      hover = inBounds(tx, ty) ? { x: tx, y: ty } : null;
      if (type !== 'down' || ended || turnTeam !== 1) return;
      if (inRect(x, y, 736, 444, 202, 52)) { clearSelection(); startTeamTurn(2); return; }
      if (selUnit && inRect(x, y, 736, 386, 202, 40)) {
        if (UNIT_DB[selUnit.type].cap && TERRAIN[tiles[selUnit.y][selUnit.x].t].prop && tiles[selUnit.y][selUnit.x].owner !== 1) doCapture(selUnit);
        else clearSelection();
        return;
      }
      if (buildTile) {
        for (let i = 0; i < BUILD_ORDER.length; i++) {
          if (inRect(x, y, 736, 142 + i * 46, 202, 40)) {
            buildUnit(1, buildTile.x, buildTile.y, BUILD_ORDER[i]);
            return;
          }
        }
      }
      if (hover) clickTile(hover.x, hover.y);
    }
  };
}

registerGame({
  id: 'advance',
  title: 'Tactics Front',
  cat: 'Strategy',
  counterpart: 'Advance Wars',
  create: createAdvance,
  description: 'Command Blue Army across colorful grid battlefields with terrain defense stars, indirect artillery, factory production, and HQ captures.',
  guide: 'Click unit / Space|Select, Move & Attack,C|Capture City / HQ,Click Factory / 1–5|Build units,E|End turn',
  modes: ['3-Map Campaign', 'Skirmish'],
  modeDetails: [
    'Battle across 3 escalating tactical maps: River Crossing, Mountain Pass, and Iron Citadel.',
    'High-economy Mountain Pass skirmish with extra starting funds for immediate combined-arms clashes.'
  ],
  mastery: [
    'Use Forests (2★) and Cities (3★) to cut enemy tank damage, and screen your Artillery with Infantry.',
    'Win Map 1 or capture 3 properties',
    'Win Map 2 or destroy 8 Red units',
    'Conquer all 3 Campaign maps (or win Skirmish in ≤12 days)'
  ],
  playTips: 'Always hover an enemy before attacking to read the Combat Forecast! Artillery and Rockets cannot move and fire on the same turn, but take zero counterattack damage. Capturing neutral Cities and Factories early snowballs your +1000g/turn income.',
  aliases: 'tactics front advance wars turn based tactics strategy tank artillery infantry factory hq grid war',
  soundBank: 10,
  controller: ['Space', 'KeyC', 'KeyE', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
  cover(h) {
    const { c, rect, path, line, ell, dot, grad, sky, glow, place, float, rr, txt } = h;
    sky('#38bdf8', '#7dd3fc', '#bae6fd');
    // Tactical sunlit terrain bands
    rect(0, 140, 600, 180, '#65a30d');
    for (let x = 0; x < 600; x += 60) line(x, 140, x, 320, '#4d7c0f55', 2);
    for (let y = 140; y < 320; y += 45) line(0, y, 600, y, '#4d7c0f55', 2);
    // River & stone bridge
    path([260, 140, 326, 140, 366, 320, 290, 320], '#0284c7');
    rect(255, 200, 108, 42, '#94a3b8');
    line(255, 221, 363, 221, '#f8fafc', 3);
    // Mountains in background
    path([40, 146, 110, 56, 180, 146], '#64748b');
    path([88, 84, 110, 56, 132, 84], '#f8fafc');
    path([420, 146, 495, 48, 570, 146], '#64748b');
    path([470, 80, 495, 48, 520, 80], '#f8fafc');
    // Blue Tank left facing right
    place(165, 224 + float * 2, 1.35, 0, () => {
      rr(c, -34, 8, 68, 22, 8, '#1e293b');
      rr(c, -28, -12, 56, 26, 7, '#2563eb', '#93c5fd', 2.5);
      rr(c, -15, -26, 30, 18, 6, '#1d4ed8', '#bfdbfe', 2);
      rect(12, -21, 34, 8, '#e2e8f0');
    });
    // Red Tank right facing left
    place(445, 224 - float * 2, 1.35, 0, () => {
      rr(c, -34, 8, 68, 22, 8, '#1e293b');
      rr(c, -28, -12, 56, 26, 7, '#dc2626', '#fca5a5', 2.5);
      rr(c, -15, -26, 30, 18, 6, '#b91c1c', '#fecaca', 2);
      rect(-46, -21, 34, 8, '#e2e8f0');
    });
    // Combat Forecast Reticle
    glow(445, 198, 48, '#f59e0b55');
    rr(c, 240, 68, 120, 44, 10, '#0f172aee', '#f5b841', 2.4);
    txt(c, 'DMG 85%', 300, 91, 18, '#fde047', 'center', 900);
  }
});

// ============================================================================
// 4. bloons — Pop Defense (Bloons TD)
// ============================================================================
function createBloons(g) {
  const c = g.ctx;
  const dual = g.mode === 1;
  const MAP_W = 754;

  const PATHS = dual
    ? [
        [{ x: -20, y: 120 }, { x: 240, y: 120 }, { x: 240, y: 390 }, { x: 540, y: 390 }, { x: 540, y: 130 }, { x: 770, y: 130 }],
        [{ x: -20, y: 420 }, { x: 140, y: 420 }, { x: 140, y: 245 }, { x: 640, y: 245 }, { x: 640, y: 420 }, { x: 770, y: 420 }]
      ]
    : [
        [{ x: -20, y: 110 }, { x: 170, y: 110 }, { x: 170, y: 430 }, { x: 380, y: 430 }, { x: 380, y: 105 }, { x: 590, y: 105 }, { x: 590, y: 395 }, { x: 770, y: 395 }]
      ];

  const pathMeta = PATHS.map(pts => {
    const segs = []; let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const len = dist(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
      segs.push({ a: pts[i], b: pts[i + 1], start: total, len });
      total += len;
    }
    return { pts, segs, total };
  });

  function samplePath(pi, d) {
    const pm = pathMeta[pi];
    if (d <= 0) return { x: pm.pts[0].x, y: pm.pts[0].y, ang: 0 };
    for (const s of pm.segs) {
      if (d <= s.start + s.len) {
        const t = (d - s.start) / s.len;
        return { x: lerp(s.a.x, s.b.x, t), y: lerp(s.a.y, s.b.y, t), ang: Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) };
      }
    }
    const last = pm.pts[pm.pts.length - 1];
    return { x: last.x, y: last.y, ang: 0 };
  }

  function distToTrack(x, y) {
    let best = 999;
    for (const pm of pathMeta) {
      for (const s of pm.segs) {
        const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, l2 = dx * dx + dy * dy;
        const t = clamp(((x - s.a.x) * dx + (y - s.a.y) * dy) / l2, 0, 1);
        const px = s.a.x + t * dx, py = s.a.y + t * dy;
        best = Math.min(best, dist(x, y, px, py));
      }
    }
    return best;
  }

  // Exact layered Bloon cascade!
  const BLOONS = [
    { name: 'Red', col: '#ef4444', r: 10.5, spd: 64, hp: 1, leak: 1, kids: [] },
    { name: 'Blue', col: '#3b82f6', r: 11.5, spd: 80, hp: 1, leak: 2, kids: [0] },
    { name: 'Green', col: '#22c55e', r: 12, spd: 96, hp: 1, leak: 3, kids: [1] },
    { name: 'Yellow', col: '#facc15', r: 12.5, spd: 126, hp: 1, leak: 4, kids: [2] },
    { name: 'Pink', col: '#ec4899', r: 13, spd: 152, hp: 1, leak: 5, kids: [3] },
    { name: 'Zebra', col: '#1e293b', r: 13.5, spd: 108, hp: 1, leak: 8, kids: [4, 4], stripe: true },
    { name: 'Rainbow', col: '#a855f7', r: 14, spd: 118, hp: 1, leak: 12, kids: [5, 5], rainbow: true },
    { name: 'Ceramic', col: '#b47342', r: 15, spd: 104, hp: 8, leak: 18, kids: [6, 6], ceramic: true },
    { name: 'MOAB', col: '#0284c7', r: 28, spd: 38, hp: 175, leak: 40, kids: [7, 7, 7, 7], moab: true }
  ];

  const TOWERS = [
    {
      id: 'dart', name: 'Dart Turret', cost: 100, col: '#f59e0b', range: 115, rate: 0.72, dmg: 1, pierce: 2,
      upgs: [
        { name: 'Razor Darts', cost: 85, range: 132, rate: 0.58, dmg: 1, pierce: 4 },
        { name: 'Triple Shot', cost: 175, range: 145, rate: 0.56, dmg: 1, pierce: 4, spread: 3 },
        { name: 'Crossbow Master', cost: 340, range: 205, rate: 0.34, dmg: 4, pierce: 6, spread: 1 }
      ]
    },
    {
      id: 'tack', name: 'Tack Shooter', cost: 160, col: '#ec4899', range: 86, rate: 1.05, dmg: 1, pierce: 1, rays: 8,
      upgs: [
        { name: 'Rapid Tacks', cost: 95, range: 94, rate: 0.72, dmg: 1, pierce: 1, rays: 8 },
        { name: 'Blade Ring', cost: 210, range: 108, rate: 0.62, dmg: 2, pierce: 3, rays: 12 },
        { name: 'Inferno Ring', cost: 420, range: 126, rate: 0.48, dmg: 4, pierce: 5, rays: 16, fire: true }
      ]
    },
    {
      id: 'bomb', name: 'Bomb Cannon', cost: 250, col: '#475569', range: 125, rate: 1.35, dmg: 2, splash: 54,
      upgs: [
        { name: 'Heavy Blast', cost: 130, range: 138, rate: 1.2, dmg: 3, splash: 70 },
        { name: 'Cluster Bomb', cost: 260, range: 145, rate: 1.1, dmg: 3, splash: 74, cluster: true },
        { name: 'MOAB Mauler', cost: 460, range: 168, rate: 0.92, dmg: 5, splash: 82, mauler: true }
      ]
    },
    {
      id: 'ice', name: 'Ice Tower', cost: 190, col: '#38bdf8', range: 98, rate: 1.55, dmg: 1, slow: 2.2,
      upgs: [
        { name: 'Deep Freeze', cost: 100, range: 112, rate: 1.35, dmg: 1, slow: 3.4 },
        { name: 'Frost Shards', cost: 220, range: 124, rate: 1.05, dmg: 3, slow: 3.8 },
        { name: 'Arctic Wind', cost: 400, range: 152, rate: 0.72, dmg: 4, slow: 4.8 }
      ]
    },
    {
      id: 'super', name: 'Super Plasma', cost: 620, col: '#a855f7', range: 162, rate: 0.16, dmg: 1, pierce: 2,
      upgs: [
        { name: 'Laser Vision', cost: 320, range: 185, rate: 0.14, dmg: 2, pierce: 3 },
        { name: 'Plasma Blasts', cost: 540, range: 195, rate: 0.10, dmg: 3, pierce: 4 },
        { name: 'Sun Avatar', cost: 880, range: 215, rate: 0.11, dmg: 3, pierce: 5, spread: 3 }
      ]
    }
  ];

  // 15 escalating waves culminating in Ceramic Rush & MOAB Armada!
  const WAVES = [
    [[0, 14, 0.55]],
    [[0, 10, 0.4], [1, 8, 0.55]],
    [[1, 14, 0.42], [2, 6, 0.55]],
    [[2, 16, 0.36], [3, 6, 0.5]],
    [[1, 12, 0.25], [2, 12, 0.3], [3, 10, 0.42]],
    [[3, 16, 0.32], [4, 10, 0.38]],
    [[4, 20, 0.28], [5, 6, 0.55]],
    [[3, 15, 0.2], [5, 12, 0.4], [6, 4, 0.65]],
    [[5, 14, 0.32], [6, 10, 0.45]],
    [[7, 8, 0.72], [4, 18, 0.22]],
    [[6, 16, 0.32], [7, 10, 0.58]],
    [[8, 1, 1.5], [6, 12, 0.35]],
    [[7, 16, 0.42], [8, 1, 2.2]],
    [[8, 2, 2.4], [7, 14, 0.38], [6, 16, 0.25]],
    [[8, 3, 2.0], [7, 18, 0.32]]
  ];

  let cash = dual ? 340 : 280, lives = 50, wave = 0, totalScore = 0, ended = false, time = 0;
  let speed = 1, autoWave = false, waveActive = false, moabPopped = false;
  let spawnQ = [], spawnTimer = 0, bloons = [], towers = [], projs = [], rings = [];
  let buildIdx = 0, selTower = null;
  let mx = 0, my = 0, nextUid = 1;
  let waveBannerTitle = '', waveBannerSub = '', waveBannerT = 0;

  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }

  function spawnBloon(tier, pi, d) {
    const def = BLOONS[tier];
    const pos = samplePath(pi, d);
    bloons.push({ id: nextUid++, tier, pi, d, x: pos.x, y: pos.y, ang: pos.ang, hp: def.hp, maxHp: def.hp, chill: 0 });
  }

  function startNextWave() {
    if (waveActive || wave >= WAVES.length || ended) return;
    wave++;
    waveActive = true;
    spawnQ = [];
    for (const [tier, count, gap] of WAVES[wave - 1]) {
      for (let i = 0; i < count; i++) spawnQ.push({ tier, gap });
    }
    spawnTimer = 0.05;
    if (wave === 10 || wave === 12 || wave === 15) {
      waveBannerTitle = wave === 15 ? '⚠ FINAL WAVE: MOAB ARMADA!' : wave === 12 ? '⚠ BOSS: MOAB AIRSHIP INBOUND!' : '⚠ WAVE 10: CERAMIC RUSH!';
      waveBannerSub = wave >= 12 ? 'Focus fire with MOAB Maulers & Super Plasma!' : 'Armored Ceramics split into twin Rainbows!';
      waveBannerT = 2.4;
      g.flash?.(wave >= 12 ? '#0284c7' : '#f59e0b', 0.16);
      playChord(g, [40, 47, 52], 0.35, 'sawtooth', 0.2);
    }
    g.fx('clear');
  }

  function popBloon(b, dmg) {
    let rem = dmg;
    while (rem > 0) {
      if (b.hp > rem) { b.hp -= rem; return false; }
      rem -= b.hp;
      const def = BLOONS[b.tier];
      cash += def.moab ? 40 : def.ceramic ? 4 : 1;
      addScore(def.moab ? 260 : def.ceramic ? 24 : 5 + b.tier * 2);
      if (def.moab) {
        if (!moabPopped) { moabPopped = true; g.medal(1); }
        g.popup(b.x, b.y - 16, 'MOAB POPPED!', '#38bdf8');
        g.ring?.(b.x, b.y, '#38bdf8', 78);
        g.flash?.('#38bdf8', 0.22);
        g.hitstop?.(0.04);
        playChord(g, [60, 64, 67, 72], 0.28);
        g.shake(7); g.fx('boom');
      } else {
        g.note?.(58 + b.tier * 3, 0.045, 'sine', 0.11);
        g.fx('tap');
      }
      g.burst(b.x, b.y, def.col, def.moab ? 32 : 5);
      if (!def.kids.length) return true;
      if (def.kids.length === 1) {
        b.tier = def.kids[0];
        b.hp = BLOONS[b.tier].hp;
        b.maxHp = b.hp;
      } else {
        // Multi-child split (Zebra / Rainbow / Ceramic / MOAB)
        def.kids.forEach((kt, idx) => {
          spawnBloon(kt, b.pi, Math.max(0, b.d - idx * 14));
        });
        return true;
      }
    }
    return false;
  }

  function towerStats(tw) {
    const base = TOWERS[tw.typeIdx];
    return tw.tier === 0 ? base : base.upgs[tw.tier - 1];
  }

  function canPlace(x, y) {
    if (x < 24 || x > MAP_W - 24 || y < 24 || y > 516) return false;
    if (distToTrack(x, y) < 34) return false;
    if (!dual && ((x - 276) / 60) ** 2 + ((y - 265) / 44) ** 2 < 1) return false;
    if (towers.some(t => dist(x, y, t.x, t.y) < 34)) return false;
    return true;
  }

  function placeTower(x, y) {
    const base = TOWERS[buildIdx];
    if (!base || cash < base.cost || !canPlace(x, y)) return false;
    cash -= base.cost;
    const tw = { typeIdx: buildIdx, tier: 0, x, y, ang: 0, cd: 0, spent: base.cost, pops: 0, tgtMode: 0 };
    towers.push(tw);
    selTower = tw;
    g.burst(x, y, base.col, 14);
    g.fx('score');
    return true;
  }

  function upgradeSelected() {
    if (!selTower || selTower.tier >= 3) return;
    const next = TOWERS[selTower.typeIdx].upgs[selTower.tier];
    if (cash < next.cost) { g.fx('click'); return; }
    cash -= next.cost;
    selTower.spent += next.cost;
    selTower.tier++;
    g.burst(selTower.x, selTower.y, '#f5b841', 18);
    g.ring?.(selTower.x, selTower.y, '#f5b841', 32);
    g.popup(selTower.x, selTower.y - 16, next.name + '!', '#fde047');
    g.fx('clear');
  }

  function sellSelected() {
    if (!selTower) return;
    const ref = Math.round(selTower.spent * 0.75);
    cash += ref;
    g.popup(selTower.x, selTower.y, `+$${ref}`, '#4ade80');
    towers = towers.filter(t => t !== selTower);
    selTower = null;
    g.fx('click');
  }

  const TGT_MODES = ['First', 'Strong', 'Close'];

  function findTarget(tw, st) {
    let best = null, bestVal = -1e9;
    for (const b of bloons) {
      const d = dist(tw.x, tw.y, b.x, b.y);
      if (d > st.range + BLOONS[b.tier].r) continue;
      const val = tw.tgtMode === 0 ? b.d : tw.tgtMode === 1 ? b.tier * 10000 + b.d : -d;
      if (val > bestVal) { bestVal = val; best = b; }
    }
    return best;
  }

  function stepSim(dt) {
    // Wave spawning
    if (waveActive && spawnQ.length) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const it = spawnQ.shift();
        spawnBloon(it.tier, dual ? (nextUid % 2) : 0, 0);
        spawnTimer = it.gap;
      }
    }
    // Move bloons
    for (let i = bloons.length - 1; i >= 0; i--) {
      const b = bloons[i];
      if (b.chill > 0) b.chill = Math.max(0, b.chill - dt);
      const def = BLOONS[b.tier];
      const slowMult = b.chill > 0 ? (def.moab ? 0.75 : 0.45) : 1;
      b.d += def.spd * slowMult * dt;
      const pm = pathMeta[b.pi];
      if (b.d >= pm.total) {
        lives -= def.leak;
        bloons.splice(i, 1);
        g.shake(5); g.fx('hit');
        if (lives <= 0 && !ended) {
          lives = 0; ended = true;
          g.over('Defenses Breached', `Reached Wave ${wave}/15`);
          return;
        }
      } else {
        const pos = samplePath(b.pi, b.d);
        b.x = pos.x; b.y = pos.y; b.ang = pos.ang;
      }
    }

    // Tower firing
    for (const tw of towers) {
      const base = TOWERS[tw.typeIdx];
      const st = towerStats(tw);
      if (tw.cd > 0) tw.cd -= dt;
      if (tw.cd > 0) continue;

      if (base.id === 'tack') {
        const anyIn = bloons.some(b => dist(tw.x, tw.y, b.x, b.y) <= st.range + BLOONS[b.tier].r);
        if (!anyIn) continue;
        tw.cd = st.rate;
        const rays = st.rays || 8;
        for (let r = 0; r < rays; r++) {
          const a = (r / rays) * Math.PI * 2;
          projs.push({
            x: tw.x, y: tw.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340,
            life: st.range / 320, dmg: st.dmg, pierce: st.pierce || 1, hitSet: new Set(),
            col: st.fire ? '#f97316' : '#f472b6', r: st.fire ? 5 : 3.5, owner: tw
          });
        }
        if (st.fire) rings.push({ x: tw.x, y: tw.y, r: st.range, col: '#f97316', ttl: 0.22, max: 0.22 });
        g.fx('shoot');
      } else if (base.id === 'ice') {
        const hitList = bloons.filter(b => dist(tw.x, tw.y, b.x, b.y) <= st.range + BLOONS[b.tier].r);
        if (!hitList.length) continue;
        tw.cd = st.rate;
        rings.push({ x: tw.x, y: tw.y, r: st.range, col: '#38bdf8', ttl: 0.3, max: 0.3 });
        for (let i = bloons.length - 1; i >= 0; i--) {
          const b = bloons[i];
          if (dist(tw.x, tw.y, b.x, b.y) <= st.range + BLOONS[b.tier].r) {
            b.chill = Math.max(b.chill, st.slow);
            if (popBloon(b, st.dmg)) { bloons.splice(i, 1); tw.pops++; }
          }
        }
        g.fx('click');
      } else {
        const tgt = findTarget(tw, st);
        if (!tgt) continue;
        tw.ang = Math.atan2(tgt.y - tw.y, tgt.x - tw.x);
        tw.cd = st.rate;
        const spread = st.spread || 1;
        for (let s = 0; s < spread; s++) {
          const off = spread > 1 ? (s - (spread - 1) / 2) * 0.16 : 0;
          const a = tw.ang + off;
          const spd = base.id === 'bomb' ? 360 : base.id === 'super' ? 620 : 480;
          projs.push({
            x: tw.x + Math.cos(a) * 14, y: tw.y + Math.sin(a) * 14,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            life: (st.range + 70) / spd, dmg: st.dmg, pierce: st.pierce || 1,
            splash: st.splash || 0, cluster: !!st.cluster, mauler: !!st.mauler,
            hitSet: new Set(),
            col: base.id === 'super' ? (tw.tier === 3 ? '#facc15' : '#c084fc') : base.id === 'bomb' ? '#1e293b' : '#fef08a',
            r: base.id === 'bomb' ? 6 : base.id === 'super' ? 5 : 4, owner: tw
          });
        }
        if (base.id !== 'super' || gameRoll() < 0.35) g.fx('shoot');
      }
    }

    // Move projectiles & resolve collisions
    for (let i = projs.length - 1; i >= 0; i--) {
      const pr = projs[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      if (pr.life <= 0) { projs.splice(i, 1); continue; }
      let dead = false;
      for (let j = bloons.length - 1; j >= 0; j--) {
        const b = bloons[j];
        if (pr.hitSet.has(b.id)) continue;
        if (dist(pr.x, pr.y, b.x, b.y) <= BLOONS[b.tier].r + pr.r + 3) {
          pr.hitSet.add(b.id);
          if (pr.splash > 0) {
            rings.push({ x: pr.x, y: pr.y, r: pr.splash, col: '#fb923c', ttl: 0.24, max: 0.24 });
            g.fx('boom');
            for (let k = bloons.length - 1; k >= 0; k--) {
              const bk = bloons[k];
              if (dist(pr.x, pr.y, bk.x, bk.y) <= pr.splash + BLOONS[bk.tier].r) {
                const md = pr.mauler && bk.tier >= 7 ? pr.dmg * 4 : pr.dmg;
                if (popBloon(bk, md)) { bloons.splice(k, 1); pr.owner.pops++; }
              }
            }
            if (pr.cluster) {
              for (let c2 = 0; c2 < 4; c2++) {
                const a = c2 * Math.PI / 2 + 0.4;
                rings.push({ x: pr.x + Math.cos(a) * 32, y: pr.y + Math.sin(a) * 32, r: 30, col: '#fde047', ttl: 0.2, max: 0.2 });
              }
            }
            dead = true; break;
          } else {
            if (popBloon(b, pr.dmg)) { bloons.splice(j, 1); pr.owner.pops++; }
            pr.pierce--;
            if (pr.pierce <= 0) { dead = true; break; }
          }
        }
      }
      if (dead) projs.splice(i, 1);
    }

    // Rings decay
    for (let i = rings.length - 1; i >= 0; i--) {
      rings[i].ttl -= dt;
      if (rings[i].ttl <= 0) rings.splice(i, 1);
    }

    // Wave clear check
    if (waveActive && spawnQ.length === 0 && bloons.length === 0) {
      waveActive = false;
      const bonus = 85 + wave * 18;
      cash += bonus;
      addScore(120 + wave * 35);
      g.popup(MAP_W / 2, 70, `Wave ${wave} Clear! +$${bonus}`, '#4ade80');
      playChord(g, [60, 64, 67], 0.2);
      g.fx('clear');
      if (wave === 5) g.medal(0);
      if (wave === 12) g.medal(1);
      if (wave >= WAVES.length) {
        g.medal(0); g.medal(1); g.medal(2);
        ended = true;
        addScore(1000 + lives * 20);
        g.fx('medal');
        g.over('Meadow Defended!', `Popped all 15 waves including the MOAB Armada (${lives} lives left)`);
      } else if (autoWave) {
        startNextWave();
      }
    }
  }

  return {
    update(dt) {
      time += dt;
      if (waveBannerT > 0) waveBannerT -= dt;
      if (ended) return;
      for (let s = 0; s < speed; s++) stepSim(dt);
    },
    draw() {
      // Sunlit Meadow Map
      const mg = c.createLinearGradient(0, 0, 0, 540);
      mg.addColorStop(0, '#4d9b2c'); mg.addColorStop(1, '#3b7f23');
      c.fillStyle = mg; c.fillRect(0, 0, MAP_W, 540);
      // Decorative grass patches & pond
      c.fillStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i < 16; i++) {
        c.beginPath(); c.arc((i * 97) % MAP_W, (i * 71) % 540, 26, 0, Math.PI * 2); c.fill();
      }
      if (!dual) {
        c.fillStyle = '#0284c7'; c.beginPath(); c.ellipse(276, 265, 52, 36, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2; c.stroke();
      }
      // Track border + sandy road
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (const pm of pathMeta) {
        c.beginPath();
        pm.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
        c.strokeStyle = '#7c5c3b'; c.lineWidth = 42; c.stroke();
        c.strokeStyle = '#d6b485'; c.lineWidth = 34; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2; c.setLineDash([12, 12]); c.stroke(); c.setLineDash([]);
      }

      // Range ring for selected tower or placement preview
      if (selTower) {
        const st = towerStats(selTower);
        c.fillStyle = 'rgba(56,189,248,0.13)'; c.strokeStyle = 'rgba(56,189,248,0.65)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(selTower.x, selTower.y, st.range, 0, Math.PI * 2); c.fill(); c.stroke();
      } else if (buildIdx >= 0 && mx < MAP_W - 4) {
        const ok = canPlace(mx, my) && cash >= TOWERS[buildIdx].cost;
        c.fillStyle = ok ? 'rgba(74,222,128,0.18)' : 'rgba(239,68,68,0.2)';
        c.strokeStyle = ok ? '#4ade80' : '#ef4444'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(mx, my, TOWERS[buildIdx].range, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.arc(mx, my, 15, 0, Math.PI * 2); c.fillStyle = TOWERS[buildIdx].col; c.fill();
      }

      // Draw Towers (with rotating golden halo for Tier-3 Master towers!)
      for (const tw of towers) {
        const base = TOWERS[tw.typeIdx];
        c.save(); c.translate(tw.x, tw.y);
        if (tw.tier >= 3) {
          c.save(); c.rotate(time * 1.4);
          c.strokeStyle = 'rgba(253,224,71,0.75)'; c.lineWidth = 2; c.setLineDash([6, 5]);
          c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
        c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.arc(2, 4, 17, 0, Math.PI * 2); c.fill();
        c.fillStyle = tw === selTower ? '#fef08a' : '#1e293b';
        c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill();
        c.fillStyle = base.col;
        c.beginPath(); c.arc(0, 0, 13.5, 0, Math.PI * 2); c.fill();
        c.rotate(tw.ang);
        if (base.id === 'dart' || base.id === 'super') {
          c.fillStyle = '#f8fafc'; c.fillRect(2, -3.5, 16, 7);
        } else if (base.id === 'bomb') {
          c.fillStyle = '#0f172a'; c.fillRect(0, -5.5, 18, 11);
        } else if (base.id === 'tack') {
          c.fillStyle = '#fff';
          for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4; c.fillRect(Math.cos(r) * 10 - 2, Math.sin(r) * 10 - 2, 4, 4); }
        } else {
          c.strokeStyle = '#e0f2fe'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.moveTo(0, -8); c.lineTo(0, 8); c.stroke();
        }
        c.restore();
        // Tier stars
        if (tw.tier > 0) txt(c, '★'.repeat(tw.tier), tw.x, tw.y - 21, 10, '#fde047', 'center', 900);
      }

      // Draw Bloons
      for (const b of bloons) {
        const def = BLOONS[b.tier];
        c.save(); c.translate(b.x, b.y);
        if (def.moab) {
          c.rotate(b.ang);
          c.fillStyle = '#0284c7';
          c.beginPath(); c.ellipse(0, 0, 34, 19, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#e0f2fe'; c.lineWidth = 2.5; c.stroke();
          c.fillStyle = '#38bdf8'; c.fillRect(-16, -6, 32, 12);
          c.fillStyle = '#0f172a'; c.fillRect(-34, -14, 10, 28);
          c.rotate(-b.ang);
          drawBar(c, -26, -28, 52, 6, b.hp / b.maxHp, '#38bdf8');
          txt(c, 'MOAB', 0, 1, 10, '#fff', 'center', 900);
        } else {
          c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(2, 5, def.r, def.r * 0.85, 0, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.ellipse(0, 0, def.r * 0.88, def.r, 0, 0, Math.PI * 2);
          c.fillStyle = b.chill > 0 ? '#7dd3fc' : def.col; c.fill();
          if (def.stripe) {
            c.strokeStyle = '#f8fafc'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(-7, -5); c.lineTo(7, -5); c.moveTo(-8, 3); c.lineTo(8, 3); c.stroke();
          } else if (def.rainbow) {
            c.strokeStyle = '#facc15'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8, -3); c.stroke();
            c.strokeStyle = '#22c55e'; c.beginPath(); c.moveTo(-8, 3); c.lineTo(8, 3); c.stroke();
          } else if (def.ceramic && b.hp < b.maxHp) {
            c.strokeStyle = '#451a03'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(-6, -6); c.lineTo(2, 0); c.lineTo(-3, 7); c.stroke();
          }
          c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1.2; c.stroke();
          // Gloss highlight
          c.fillStyle = 'rgba(255,255,255,0.45)';
          c.beginPath(); c.ellipse(-def.r * 0.3, -def.r * 0.35, 3, 4.5, -0.4, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      // Projectiles with crisp motion trails & AoE rings
      for (const pr of projs) {
        c.strokeStyle = pr.col + '88'; c.lineWidth = Math.max(2, pr.r * 1.1);
        c.beginPath(); c.moveTo(pr.x, pr.y); c.lineTo(pr.x - pr.vx * 0.025, pr.y - pr.vy * 0.025); c.stroke();
        c.fillStyle = pr.col;
        c.beginPath(); c.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); c.fill();
      }
      for (const r of rings) {
        c.save(); c.globalAlpha = r.ttl / r.max;
        c.strokeStyle = r.col; c.lineWidth = 3;
        c.beginPath(); c.arc(r.x, r.y, r.r * (1.1 - 0.3 * (r.ttl / r.max)), 0, Math.PI * 2); c.stroke();
        c.restore();
      }

      // Subtle drifting sunlit meadow blossoms
      for (let i = 0; i < 8; i++) {
        const px2 = (i * 117 + time * (16 + (i % 3) * 5)) % MAP_W;
        const py2 = (i * 79 + Math.sin(time * 1.6 + i) * 28 + 40) % 520;
        c.fillStyle = i % 2 ? 'rgba(254,240,138,0.45)' : 'rgba(255,255,255,0.4)';
        c.beginPath(); c.arc(px2, py2, 2.3, 0, Math.PI * 2); c.fill();
      }

      if (waveBannerT > 0) {
        drawBanner(c, waveBannerTitle, waveBannerSub, Math.min(1, waveBannerT * 1.8), wave >= 12 ? '#38bdf8' : '#f5b841', 108);
      }

      // Right Command Panel
      rr(c, MAP_W + 4, 0, 960 - MAP_W - 4, 540, 0, '#0f172a', 'rgba(255,255,255,0.14)', 1.5);
      txt(c, 'POP DEFENSE', 857, 22, 16, '#f5b841', 'center', 900);
      rr(c, 768, 38, 178, 56, 9, 'rgba(30,41,59,0.85)', 'rgba(255,255,255,0.12)', 1);
      txt(c, `$${cash}`, 780, 56, 15, '#4ade80', 'left', 900);
      txt(c, `♥ ${lives}`, 934, 56, 15, '#f87171', 'right', 900);
      txt(c, `Wave ${wave} / ${WAVES.length}`, 857, 79, 13, '#bae6fd', 'center', 800);

      // 5 Tower Cards
      TOWERS.forEach((tw, i) => {
        const bx = 768, by = 104 + i * 44, bw = 178, bh = 38;
        const can = cash >= tw.cost;
        const hov = inRect(mx, my, bx, by, bw, bh);
        drawBtn(c, bx, by, bw, bh, `${i + 1} · ${tw.name}`, {
          sub: `$${tw.cost}`, active: buildIdx === i && !selTower, disabled: !can,
          accent: tw.col, hover: can && hov, size: 12
        });
        if (hov) {
          drawTooltip(c, bx - 185, by + 40, tw.name, [
            `Range ${tw.range} · Rate ${(1 / tw.rate).toFixed(1)}/s`,
            `Max Tier: ${tw.upgs[2].name}`
          ], tw.col);
        }
      });

      // Selected Tower Inspector
      rr(c, 768, 330, 178, 128, 9, 'rgba(30,41,59,0.75)', selTower ? '#f5b841' : 'rgba(255,255,255,0.1)', 1.3);
      if (selTower) {
        const base = TOWERS[selTower.typeIdx];
        txt(c, `${base.name} (T${selTower.tier})`, 857, 347, 12, base.col, 'center', 800);
        txt(c, `Pops: ${selTower.pops} · Tgt: ${TGT_MODES[selTower.tgtMode]}`, 857, 364, 10, '#cbd5e1', 'center', 700);
        if (selTower.tier < 3) {
          const nxt = base.upgs[selTower.tier];
          drawBtn(c, 776, 376, 162, 36, `U · ${nxt.name}`, {
            sub: `$${nxt.cost}`, accent: '#f5b841', disabled: cash < nxt.cost,
            hover: cash >= nxt.cost && inRect(mx, my, 776, 376, 162, 36), size: 11
          });
        } else {
          txt(c, 'MAX TIER!', 857, 394, 12, '#fde047', 'center', 900);
        }
        drawBtn(c, 776, 418, 78, 32, 'Target', { accent: '#38bdf8', hover: inRect(mx, my, 776, 418, 78, 32), size: 11 });
        drawBtn(c, 860, 418, 78, 32, `Sell $${Math.round(selTower.spent * 0.75)}`, { accent: '#ef4444', hover: inRect(mx, my, 860, 418, 78, 32), size: 10 });
      } else {
        txt(c, 'Click map to place', 857, 382, 12, '#94a3b8', 'center', 700);
        txt(c, 'or click tower to upgrade', 857, 402, 11, '#64748b', 'center', 600);
      }

      // Speed, Auto, Start Wave
      drawBtn(c, 768, 466, 86, 28, speed === 1 ? '1× Spd (F)' : '2× Spd (F)', {
        active: speed === 2, accent: '#38bdf8', hover: inRect(mx, my, 768, 466, 86, 28), size: 11
      });
      drawBtn(c, 860, 466, 86, 28, autoWave ? 'Auto: ON' : 'Auto: OFF', {
        active: autoWave, accent: '#22c55e', hover: inRect(mx, my, 860, 466, 86, 28), size: 11
      });
      drawBtn(c, 768, 499, 178, 34, waveActive ? `Wave ${wave} Active...` : `SPACE · Send Wave ${wave + 1}`, {
        active: !waveActive, disabled: waveActive, accent: '#22c55e',
        hover: !waveActive && inRect(mx, my, 768, 499, 178, 34), size: 12
      });
    },
    key(code) {
      if (ended) return;
      if (/^Digit[1-5]$/.test(code)) { buildIdx = Number(code.slice(-1)) - 1; selTower = null; g.fx('click'); }
      else if (code === 'Space' || code === 'Enter') startNextWave();
      else if (code === 'KeyF') { speed = speed === 1 ? 2 : 1; g.fx('click'); }
      else if (code === 'KeyU') upgradeSelected();
      else if (code === 'KeyS') sellSelected();
      else if (code === 'KeyA') { autoWave = !autoWave; g.fx('click'); }
    },
    pointer(type, x, y, button) {
      mx = x; my = y;
      if (type !== 'down' || ended) return;
      if (button === 2) { selTower = null; buildIdx = -1; return; }
      // Right panel clicks
      if (x >= MAP_W) {
        for (let i = 0; i < TOWERS.length; i++) {
          if (inRect(x, y, 768, 104 + i * 44, 178, 38)) { buildIdx = i; selTower = null; g.fx('click'); return; }
        }
        if (selTower) {
          if (inRect(x, y, 776, 376, 162, 36)) { upgradeSelected(); return; }
          if (inRect(x, y, 776, 418, 78, 32)) { selTower.tgtMode = (selTower.tgtMode + 1) % 3; g.fx('click'); return; }
          if (inRect(x, y, 860, 418, 78, 32)) { sellSelected(); return; }
        }
        if (inRect(x, y, 768, 466, 86, 28)) { speed = speed === 1 ? 2 : 1; g.fx('click'); return; }
        if (inRect(x, y, 860, 466, 86, 28)) { autoWave = !autoWave; g.fx('click'); return; }
        if (inRect(x, y, 768, 499, 178, 34)) { startNextWave(); return; }
        return;
      }
      // Map click: select existing tower or place new
      const hit = towers.find(t => dist(x, y, t.x, t.y) < 22);
      if (hit) { selTower = hit; g.fx('click'); return; }
      if (selTower) { selTower = null; return; }
      if (buildIdx >= 0) placeTower(x, y);
    }
  };
}

registerGame({
  id: 'bloons',
  title: 'Pop Defense',
  cat: 'Strategy',
  counterpart: 'Bloons TD',
  create: createBloons,
  description: 'Pop cascading bloon layers from Ceramic and Rainbow down to Red across 15 escalating waves, culminating in armored MOAB airships!',
  guide: '1–5 + Click|Place tower,Click tower|Select & Upgrade (U) / Sell (S),Space|Start wave,F|1× / 2× Speed',
  modes: ['Meadow Loop', 'Double Path'],
  modeDetails: [
    'Classic winding sunlit meadow track with rich corners for Tack Shooters, Ice Towers, and Bomb Cannons.',
    'Dual intersecting lanes where bloons attack on two fronts — dominate the crossroads!'
  ],
  mastery: [
    'Upgrade a Bomb Cannon to MOAB Mauler (Tier 3) for 4× damage against Ceramics and MOAB airships.',
    'Clear Wave 5',
    'Pop your first MOAB airship (Wave 12)',
    'Defeat all 15 Waves'
  ],
  playTips: 'Place Tack Shooters and Ice Towers inside tight U-bends so every pulse hits dozens of bloons at once. Zebra, Rainbow, Ceramic, and MOAB bloons split into multiple children when popped, so pair splash Bomb Cannons with high-speed Super Plasma!',
  aliases: 'pop defense bloons td btd tower defense moab ceramic rainbow tack shooter dart ice super monkey',
  soundBank: 3,
  controller: ['Space', 'KeyF', 'KeyU', 'KeyS', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
  cover(h) {
    const { c, rect, path, ell, dot, grad, sky, glow, place, float, rr, txt } = h;
    sky('#22c55e', '#4d9b2c', '#3b7f23');
    // Winding dirt path
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-20, 230); c.lineTo(180, 230); c.lineTo(180, 100); c.lineTo(420, 100); c.lineTo(420, 240); c.lineTo(620, 240);
    c.strokeStyle = '#7c5c3b'; c.lineWidth = 66; c.stroke();
    c.strokeStyle = '#e2c193'; c.lineWidth = 54; c.stroke();
    // Cascading glossy bloons along the track
    const bl = [
      [85, 228, '#ef4444', 18], [132, 224, '#3b82f6', 19], [178, 175, '#22c55e', 20],
      [215, 102, '#facc15', 21], [272, 98, '#ec4899', 22], [335, 102, '#b47342', 23]
    ];
    for (const [bx, by, col, r] of bl) {
      ell(bx, by + float * 2, r * 0.85, r, col);
      ell(bx - r * 0.28, by - r * 0.35 + float * 2, 4, 6, '#ffffff88', -0.4);
    }
    // Giant Armored Blue MOAB Blimp
    place(476, 218 + float * 4, 1.15, 0, () => {
      glow(0, 0, 72, '#38bdf866');
      ell(0, 0, 72, 36, '#0284c7');
      ell(0, -6, 62, 20, '#38bdf8');
      rect(-74, -22, 18, 44, '#0f172a');
      txt(c, 'MOAB', 6, 3, 20, '#ffffff', 'center', 900);
    });
    // Super Plasma & Tack Shooter Towers firing!
    place(302, 210, 1.1, 0, () => {
      dot(0, 0, 28, '#1e293b'); dot(0, 0, 22, '#a855f7');
      glow(36, -12, 38, '#c084fc88');
      path([14, -6, 118, -32, 118, -18, 14, 6], '#e879f9');
    });
    place(95, 118, 1.05, 0, () => {
      dot(0, 0, 24, '#1e293b'); dot(0, 0, 18, '#ec4899');
      dot(0, 0, 7, '#fef08a');
    });
  }
});

// ============================================================================
// 5. pvz — Garden Guard (Plants vs. Zombies)
// ============================================================================
function createPvz(g) {
  const c = g.ctx;
  const night = g.mode === 1;
  const ROWS = 5, COLS = 9, OX = 140, OY = 98, CW = 86, CH = 84;

  const PLANTS = [
    { id: 'sun', name: 'Sunflower', cost: 50, cd: 6, hp: 70, col: '#facc15', desc: '+25 Sun' },
    { id: 'pea', name: 'Peashooter', cost: 100, cd: 5, hp: 85, col: '#22c55e', desc: 'Pea Shot' },
    { id: 'nut', name: 'Wall-Nut', cost: 50, cd: 14, hp: 440, col: '#b45309', desc: 'Heavy Tank' },
    { id: 'snow', name: 'Snow Pea', cost: 175, cd: 6, hp: 85, col: '#38bdf8', desc: 'Chills Foe' },
    { id: 'rep', name: 'Repeater', cost: 200, cd: 6.5, hp: 90, col: '#16a34a', desc: '2× Peas' },
    { id: 'cherry', name: 'Cherry Bomb', cost: 150, cd: 18, hp: 999, col: '#ef4444', desc: '3×3 Boom!' }
  ];

  let sun = night ? 100 : 75;
  let totalScore = 0, ended = false, time = 0;
  let selPlant = 0, shovelMode = false;
  let cooldowns = PLANTS.map(() => 0);
  let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let mowers = Array.from({ length: ROWS }, (_, r) => ({ r, x: 104, state: 'ready' }));
  let zombies = [], peas = [], suns = [], booms = [], debris = [];
  let skySunTimer = night ? 9.5 : 5.2;
  let elapsed = 0, totalDuration = night ? 145 : 155;
  let spawnTimer = 5.5, flagStage = 0, sunPitch = 0;
  let bannerText = '', bannerTimer = 0;
  let mx = 0, my = 0, hoverCell = null, cursor = { r: 2, c: 2 };

  function addScore(n) { totalScore += Math.round(n * (night ? 1.35 : 1)); g.score(totalScore); }
  const cellCenter = (r, col) => ({ x: OX + (col + 0.5) * CW, y: OY + (r + 0.5) * CH });

  function spawnSun(x, y, targetY, fromSky = false) {
    suns.push({ x, y, ty: targetY, vy: fromSky ? 42 : -45, life: 10, collecting: false, fromSky });
  }

  function spawnZombie(kind, row = ri(0, ROWS - 1), xOff = 0) {
    const base = {
      reg:    { hp: 100, spd: 18, col: '#84cc16', dmg: 18, pts: 35, armor: 'none' },
      flag:   { hp: 120, spd: 22, col: '#84cc16', dmg: 18, pts: 55, armor: 'flag' },
      cone:   { hp: 250, spd: 18, col: '#84cc16', dmg: 19, pts: 65, armor: 'cone' },
      bucket: { hp: 500, spd: 17, col: '#84cc16', dmg: 20, pts: 110, armor: 'bucket' },
      runner: { hp: 135, spd: 32, col: '#a3e635', dmg: 22, pts: 75, armor: 'runner' }
    }[kind];
    zombies.push({
      kind, r: row, x: 965 + xOff, y: OY + (row + 0.5) * CH,
      hp: base.hp, maxHp: base.hp, spd: base.spd, dmg: base.dmg, pts: base.pts,
      armor: base.armor, chill: 0, eatCd: 0, hitFlash: 0, phase: rand(0, 6.28)
    });
  }

  function triggerFlagWave(num) {
    flagStage = num;
    bannerText = num === 3 ? '⚠ FINAL WAVE! HOLD THE LAWN!' : `⚠ HUGE WAVE OF ZOMBIES! (Wave ${num}/3)`;
    bannerTimer = 3.0;
    g.flash?.('#ef4444', 0.16);
    playChord(g, [43, 46, 50], 0.38, 'sawtooth', 0.2);
    g.fx('boom'); g.shake(4.5);
    spawnZombie('flag', 2, 0);
    const count = num === 1 ? 6 : num === 2 ? 10 : 14;
    for (let i = 0; i < count; i++) {
      const r = ri(0, ROWS - 1);
      const roll = gameRoll();
      let k = 'reg';
      if (num === 1) k = roll < 0.45 ? 'cone' : (night && roll < 0.65 ? 'runner' : 'reg');
      else if (num === 2) k = roll < 0.28 ? 'bucket' : roll < 0.68 ? 'cone' : 'runner';
      else k = roll < 0.42 ? 'bucket' : roll < 0.78 ? 'cone' : 'runner';
      spawnZombie(k, r, 35 + i * 24 + rand(0, 20));
    }
    if (num === 2) g.medal(0);
    if (num === 3) g.medal(1);
  }

  function collectSun(s) {
    if (s.collecting) return;
    s.collecting = true;
    sun += 25;
    addScore(10);
    g.popup(s.x, s.y - 10, '+25 ☀', '#fde047');
    g.burst(s.x, s.y, '#fde047', 8);
    g.ring?.(s.x, s.y, '#fde047', 26);
    g.note?.(72 + (sunPitch++ % 5) * 2, 0.12, 'sine', 0.2);
    g.fx('score');
  }

  function plantAt(r, col) {
    if (r < 0 || r >= ROWS || col < 0 || col >= COLS) return;
    if (shovelMode) {
      if (grid[r][col]) {
        const pos = cellCenter(r, col);
        grid[r][col] = null;
        g.burst(pos.x, pos.y, '#a16207', 10);
        g.fx('click');
      }
      shovelMode = false;
      return;
    }
    if (selPlant < 0 || grid[r][col]) return;
    const def = PLANTS[selPlant];
    if (sun < def.cost || cooldowns[selPlant] > 0) {
      g.fx('click');
      const pos = cellCenter(r, col);
      g.popup(pos.x, pos.y, sun < def.cost ? 'Need Sun!' : 'Recharging!', '#f87171');
      return;
    }
    sun -= def.cost;
    cooldowns[selPlant] = def.cd;
    grid[r][col] = {
      id: def.id, hp: def.hp, maxHp: def.hp, r, c: col,
      timer: def.id === 'sun' ? 4.5 : def.id === 'cherry' ? 0.68 : 0.7,
      burst2: 0, sway: rand(0, 6.28)
    };
    const pos = cellCenter(r, col);
    g.burst(pos.x, pos.y, def.col, 12);
    g.fx('tap');
  }

  return {
    update(dt) {
      time += dt;
      if (ended) return;
      elapsed += dt;
      if (bannerTimer > 0) bannerTimer -= dt;
      for (let i = 0; i < cooldowns.length; i++) if (cooldowns[i] > 0) cooldowns[i] = Math.max(0, cooldowns[i] - dt);

      // Falling sky suns
      skySunTimer -= dt;
      if (skySunTimer <= 0) {
        skySunTimer = night ? rand(10, 14) : rand(6.2, 8.8);
        spawnSun(OX + rand(40, COLS * CW - 40), 74, OY + rand(45, ROWS * CH - 35), true);
      }

      // Continuous zombie spawning & 3 Flag Waves
      const prog = elapsed / totalDuration;
      if (prog >= 0.34 && flagStage < 1) triggerFlagWave(1);
      if (prog >= 0.68 && flagStage < 2) triggerFlagWave(2);
      if (prog >= 0.99 && flagStage < 3) triggerFlagWave(3);

      if (flagStage < 3) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const pace = Math.max(2.1, (night ? 5.6 : 7.0) - prog * 4.2);
          spawnTimer = pace + rand(-0.6, 0.8);
          const roll = gameRoll();
          let k = 'reg';
          if (prog > 0.55 && roll < 0.25) k = 'bucket';
          else if (prog > 0.2 && roll < 0.58) k = 'cone';
          else if (night && prog > 0.15 && roll < 0.72) k = 'runner';
          spawnZombie(k);
        }
      } else if (zombies.length === 0) {
        ended = true;
        g.medal(0); g.medal(1); g.medal(2);
        const mowLeft = mowers.filter(m => m.state === 'ready').length;
        addScore(800 + mowLeft * 120);
        g.fx('medal');
        playChord(g, [60, 64, 67, 72], 0.3);
        g.over('Lawn Defended!', `Survived all 3 Flag Waves with ${mowLeft}/5 Lawnmowers intact`);
        return;
      }

      // Plants update
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const pl = grid[r][col];
          if (!pl) continue;
          const pos = cellCenter(r, col);
          if (pl.id === 'sun') {
            pl.timer -= dt;
            if (pl.timer <= 0) {
              pl.timer = 9.0;
              spawnSun(pos.x + rand(-12, 12), pos.y - 6, pos.y + 12, false);
            }
          } else if (pl.id === 'cherry') {
            pl.timer -= dt;
            if (pl.timer <= 0) {
              // 3x3 HUGE EXPLOSION!
              booms.push({ x: pos.x, y: pos.y, r: 145, ttl: 0.45, max: 0.45 });
              g.burst(pos.x, pos.y, '#ef4444', 36);
              g.ring?.(pos.x, pos.y, '#fb923c', 135);
              g.shake(8); g.fx('boom');
              for (let zi = zombies.length - 1; zi >= 0; zi--) {
                const z = zombies[zi];
                if (Math.abs(z.r - r) <= 1 && Math.abs(z.x - pos.x) <= CW * 1.65) {
                  addScore(z.pts);
                  g.burst(z.x, z.y, '#f97316', 12);
                  zombies.splice(zi, 1);
                }
              }
              grid[r][col] = null;
            }
          } else if (pl.id === 'pea' || pl.id === 'snow' || pl.id === 'rep') {
            const hasTarget = zombies.some(z => z.r === r && z.x > pos.x - 10 && z.x < 955);
            if (pl.burst2 > 0) {
              pl.burst2 -= dt;
              if (pl.burst2 <= 0) {
                peas.push({ r, x: pos.x + 22, y: pos.y - 8, vx: 370, dmg: 22, ice: false });
                g.fx('shoot');
              }
            }
            if (hasTarget) {
              pl.timer -= dt;
              if (pl.timer <= 0) {
                pl.timer = 1.4;
                peas.push({ r, x: pos.x + 22, y: pos.y - 8, vx: 370, dmg: 22, ice: pl.id === 'snow' });
                if (pl.id === 'rep') pl.burst2 = 0.19;
                g.fx('shoot');
              }
            } else {
              pl.timer = Math.min(pl.timer, 0.35);
            }
          }
        }
      }

      // Peas update
      for (let i = peas.length - 1; i >= 0; i--) {
        const pr = peas[i];
        pr.x += pr.vx * dt;
        if (pr.x > 970) { peas.splice(i, 1); continue; }
        let hit = false;
        for (let j = zombies.length - 1; j >= 0; j--) {
          const z = zombies[j];
          if (z.r === pr.r && Math.abs(z.x - pr.x) < 22) {
            const prevHp = z.hp;
            z.hp -= pr.dmg; z.hitFlash = 0.1;
            if (pr.ice) z.chill = 4.5;
            if ((z.armor === 'cone' || z.armor === 'bucket') && prevHp > 100 && z.hp <= 100) {
              debris.push({ kind: z.armor, x: z.x, y: z.y - 34, vx: rand(35, 80), vy: -145, rot: 0, vrot: rand(6, 11), ttl: 0.9 });
              g.note?.(z.armor === 'bucket' ? 78 : 66, 0.08, 'square', 0.14);
            }
            g.burst(pr.x, pr.y, pr.ice ? '#7dd3fc' : '#4ade80', 5);
            g.fx('tap');
            if (z.hp <= 0) {
              addScore(z.pts);
              g.burst(z.x, z.y, '#84cc16', 12);
              zombies.splice(j, 1);
            }
            hit = true; break;
          }
        }
        if (hit) peas.splice(i, 1);
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        const db = debris[i];
        db.vy += 380 * dt; db.x += db.vx * dt; db.y += db.vy * dt; db.rot += db.vrot * dt; db.ttl -= dt;
        if (db.ttl <= 0) debris.splice(i, 1);
      }

      // Zombies update
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        if (z.chill > 0) z.chill = Math.max(0, z.chill - dt);
        if (z.hitFlash > 0) z.hitFlash -= dt;
        const slow = z.chill > 0 ? 0.5 : 1;

        // Check plant collision in zombie's lane
        const col = Math.floor((z.x - 14 - OX) / CW);
        const blocker = (col >= 0 && col < COLS) ? grid[z.r][col] : null;
        if (blocker && Math.abs(z.x - (OX + (col + 0.5) * CW)) < 36) {
          z.eatCd -= dt * slow;
          if (z.eatCd <= 0) {
            z.eatCd = 0.65;
            blocker.hp -= z.dmg;
            g.fx('hit');
            if (blocker.hp <= 0) {
              g.burst(OX + (col + 0.5) * CW, OY + (z.r + 0.5) * CH, '#84cc16', 10);
              grid[z.r][col] = null;
            }
          }
        } else {
          z.x -= z.spd * slow * dt;
        }

        // Trigger Lawnmower or Game Over!
        if (z.x < 126) {
          const m = mowers[z.r];
          if (m.state === 'ready') {
            m.state = 'go';
            g.fx('boom'); g.shake(5);
            g.popup(140, z.y - 18, 'LAWNMOWER!', '#ef4444');
          } else if (m.state === 'gone' && z.x < 64 && !ended) {
            ended = true;
            g.over('Zombies Reached the House!', `Held out for ${Math.floor(elapsed)}s (Wave ${flagStage}/3)`);
            return;
          }
        }
      }

      // Lawnmowers mowing
      for (const m of mowers) {
        if (m.state !== 'go') continue;
        m.x += 540 * dt;
        for (let i = zombies.length - 1; i >= 0; i--) {
          if (zombies[i].r === m.r && Math.abs(zombies[i].x - m.x) < 34) {
            addScore(zombies[i].pts);
            g.burst(zombies[i].x, zombies[i].y, '#ef4444', 12);
            zombies.splice(i, 1);
          }
        }
        if (m.x > 990) m.state = 'gone';
      }

      // Suns drift / collect animation
      for (let i = suns.length - 1; i >= 0; i--) {
        const s = suns[i];
        if (s.collecting) {
          s.x = lerp(s.x, 54, Math.min(1, dt * 11));
          s.y = lerp(s.y, 44, Math.min(1, dt * 11));
          if (dist(s.x, s.y, 54, 44) < 16) suns.splice(i, 1);
        } else {
          if (s.fromSky) { if (s.y < s.ty) s.y += s.vy * dt; }
          else { s.vy += 150 * dt; s.y = Math.min(s.ty, s.y + s.vy * dt); }
          s.life -= dt;
          if (s.life <= 0) suns.splice(i, 1);
        }
      }

      for (let i = booms.length - 1; i >= 0; i--) {
        booms[i].ttl -= dt;
        if (booms[i].ttl <= 0) booms.splice(i, 1);
      }
    },
    draw() {
      // Sky & porch background
      const bg = c.createLinearGradient(0, 0, 0, 540);
      if (night) { bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e1b4b'); }
      else { bg.addColorStop(0, '#1e3a20'); bg.addColorStop(1, '#152d17'); }
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // House wooden porch on left
      c.fillStyle = night ? '#334155' : '#78350f'; c.fillRect(0, 92, 134, 428);
      c.fillStyle = night ? '#475569' : '#92400e'; c.fillRect(72, 92, 62, 428);
      for (let r = 0; r < ROWS; r++) {
        c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, OY + r * CH, 134, 2);
      }
      txt(c, 'HOME', 36, 308, 16, 'rgba(255,255,255,0.45)', 'center', 900);

      // 5×9 Checkered Sunlit Lawn
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const sx = OX + col * CW, sy = OY + r * CH;
          const even = (r + col) % 2 === 0;
          c.fillStyle = night
            ? (even ? '#1d4d3a' : '#173f2f')
            : (even ? '#4ca638' : '#3e922c');
          c.fillRect(sx, sy, CW, CH);
        }
      }
      // Street curb & asphalt edge on right
      c.fillStyle = night ? '#334155' : '#9ca3af'; c.fillRect(914, OY, 10, ROWS * CH);
      c.fillStyle = night ? '#1e293b' : '#4b5563'; c.fillRect(924, OY, 36, ROWS * CH);
      for (let r = 0; r < ROWS; r++) {
        c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(939, OY + r * CH + 20, 4, 34);
      }
      // Subtle lane hover & keyboard cursor highlight
      const hl = hoverCell || cursor;
      if (hl && hl.r >= 0 && hl.r < ROWS && hl.c >= 0 && hl.c < COLS) {
        c.strokeStyle = shovelMode ? '#ef4444' : '#fde047';
        c.lineWidth = 2.4;
        c.strokeRect(OX + hl.c * CW + 2, OY + hl.r * CH + 2, CW - 4, CH - 4);
      }

      // Draw 5 Lawnmowers
      for (const m of mowers) {
        if (m.state === 'gone') continue;
        const my2 = OY + (m.r + 0.5) * CH;
        rr(c, m.x - 18, my2 - 14, 34, 24, 6, '#dc2626', '#fecaca', 1.6);
        c.fillStyle = '#1e293b';
        c.beginPath(); c.arc(m.x - 10, my2 + 12, 6, 0, Math.PI * 2); c.arc(m.x + 10, my2 + 12, 6, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(m.x - 16, my2 - 10); c.lineTo(m.x - 28, my2 - 24); c.stroke();
      }

      // Draw Plants
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const pl = grid[r][col];
          if (!pl) continue;
          const pos = cellCenter(r, col);
          const sw = Math.sin(time * 4 + pl.sway) * 2.5;
          c.fillStyle = 'rgba(0,0,0,0.24)';
          c.beginPath(); c.ellipse(pos.x, pos.y + 24, 22, 7, 0, 0, Math.PI * 2); c.fill();
          if (pl.id === 'sun') {
            c.strokeStyle = '#15803d'; c.lineWidth = 5;
            c.beginPath(); c.moveTo(pos.x, pos.y + 22); c.lineTo(pos.x + sw, pos.y - 2); c.stroke();
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2 + time * 0.4;
              c.fillStyle = '#facc15';
              c.beginPath(); c.arc(pos.x + sw + Math.cos(a) * 16, pos.y - 6 + Math.sin(a) * 16, 6.5, 0, Math.PI * 2); c.fill();
            }
            c.fillStyle = '#92400e'; c.beginPath(); c.arc(pos.x + sw, pos.y - 6, 13, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#fef08a'; c.fillRect(pos.x + sw - 5, pos.y - 10, 3, 3); c.fillRect(pos.x + sw + 2, pos.y - 10, 3, 3);
          } else if (pl.id === 'pea' || pl.id === 'snow' || pl.id === 'rep') {
            const headCol = pl.id === 'snow' ? '#38bdf8' : pl.id === 'rep' ? '#15803d' : '#22c55e';
            c.strokeStyle = '#166534'; c.lineWidth = 5;
            c.beginPath(); c.moveTo(pos.x - 2, pos.y + 22); c.lineTo(pos.x + sw, pos.y - 4); c.stroke();
            c.fillStyle = headCol;
            c.beginPath(); c.arc(pos.x + sw, pos.y - 8, 16, 0, Math.PI * 2); c.fill();
            rr(c, pos.x + sw + 8, pos.y - 15, 16, 14, 5, headCol, '#0f172a', 1.4);
            c.fillStyle = '#0f172a'; c.beginPath(); c.arc(pos.x + sw + 2, pos.y - 13, 3, 0, Math.PI * 2); c.fill();
            if (pl.id === 'rep') {
              c.fillStyle = '#86efac';
              c.beginPath(); c.moveTo(pos.x + sw - 16, pos.y - 14); c.lineTo(pos.x + sw - 26, pos.y - 18); c.lineTo(pos.x + sw - 14, pos.y - 4); c.fill();
            }
          } else if (pl.id === 'nut') {
            c.fillStyle = '#b45309';
            c.beginPath(); c.ellipse(pos.x, pos.y + 2, 20, 24, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#78350f'; c.lineWidth = 2; c.stroke();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(pos.x - 6, pos.y - 4, 4, 0, Math.PI * 2); c.arc(pos.x + 6, pos.y - 4, 4, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#0f172a'; c.beginPath(); c.arc(pos.x - 5, pos.y - 4, 2, 0, Math.PI * 2); c.arc(pos.x + 7, pos.y - 4, 2, 0, Math.PI * 2); c.fill();
            if (pl.hp < pl.maxHp * 0.66) {
              c.strokeStyle = '#451a03'; c.lineWidth = 2;
              c.beginPath(); c.moveTo(pos.x - 10, pos.y - 16); c.lineTo(pos.x - 2, pos.y - 8); c.lineTo(pos.x - 6, pos.y + 4); c.stroke();
            }
            if (pl.hp < pl.maxHp * 0.33) {
              c.strokeStyle = '#451a03'; c.lineWidth = 2.4;
              c.beginPath(); c.moveTo(pos.x + 12, pos.y - 14); c.lineTo(pos.x + 4, pos.y + 6); c.stroke();
            }
          } else if (pl.id === 'cherry') {
            const sc = 1 + (0.68 - pl.timer) * 0.9;
            c.save(); c.translate(pos.x, pos.y); c.scale(sc, sc);
            c.strokeStyle = '#15803d'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(-11, 4); c.lineTo(0, -18); c.lineTo(11, 4); c.stroke();
            c.fillStyle = '#dc2626';
            c.beginPath(); c.arc(-11, 8, 12, 0, Math.PI * 2); c.arc(11, 8, 12, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#fef08a'; c.fillRect(-15, 4, 7, 3); c.fillRect(8, 4, 7, 3);
            c.restore();
          }
          if (pl.hp < pl.maxHp && pl.id !== 'cherry') {
            drawBar(c, pos.x - 20, pos.y + 26, 40, 5, pl.hp / pl.maxHp, '#22c55e');
          }
        }
      }

      // Draw Zombies
      for (const z of zombies) {
        const bob = Math.sin(time * 5 + z.phase) * 3;
        const skin = z.hitFlash > 0 ? '#ffffff' : z.chill > 0 ? '#7dd3fc' : '#84cc16';
        c.fillStyle = 'rgba(0,0,0,0.28)';
        c.beginPath(); c.ellipse(z.x, z.y + 26, 17, 6, 0, 0, Math.PI * 2); c.fill();
        // Suit body + outstretched arms
        rr(c, z.x - 11, z.y - 6 + bob, 22, 30, 5, z.chill > 0 ? '#1e40af' : '#3f3f46', '#18181b', 1.4);
        c.fillStyle = '#dc2626'; c.fillRect(z.x - 3, z.y - 2 + bob, 5, 14);
        c.strokeStyle = skin; c.lineWidth = 5;
        c.beginPath(); c.moveTo(z.x - 8, z.y + 2 + bob); c.lineTo(z.x - 24, z.y + 4 + bob); c.stroke();
        // Head
        c.fillStyle = skin; c.beginPath(); c.arc(z.x - 2, z.y - 16 + bob, 13, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#1e293b'; c.lineWidth = 1.4; c.stroke();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(z.x - 7, z.y - 18 + bob, 3, 0, Math.PI * 2); c.fill();
        // Armor: Cone / Bucket / Flag / Runner Headband
        if (z.armor === 'cone' && z.hp > 100) {
          c.fillStyle = '#f97316';
          c.beginPath(); c.moveTo(z.x - 14, z.y - 24 + bob); c.lineTo(z.x - 1, z.y - 46 + bob); c.lineTo(z.x + 12, z.y - 24 + bob); c.closePath(); c.fill();
          c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(z.x - 8, z.y - 32 + bob); c.lineTo(z.x + 6, z.y - 32 + bob); c.stroke();
        } else if (z.armor === 'bucket' && z.hp > 100) {
          rr(c, z.x - 15, z.y - 39 + bob, 26, 20, 4, '#94a3b8', '#334155', 1.8);
          c.fillStyle = '#e2e8f0'; c.fillRect(z.x - 11, z.y - 35 + bob, 6, 12);
        } else if (z.armor === 'flag') {
          c.strokeStyle = '#78350f'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(z.x - 20, z.y + 4 + bob); c.lineTo(z.x - 20, z.y - 38 + bob); c.stroke();
          c.fillStyle = '#dc2626';
          c.beginPath(); c.moveTo(z.x - 20, z.y - 38 + bob); c.lineTo(z.x + 4, z.y - 31 + bob); c.lineTo(z.x - 20, z.y - 22 + bob); c.closePath(); c.fill();
        } else if (z.armor === 'runner') {
          c.fillStyle = '#ef4444'; c.fillRect(z.x - 15, z.y - 24 + bob, 26, 5);
        }
        drawBar(c, z.x - 18, z.y + 28, 36, 4, z.hp / z.maxHp, '#ef4444');
      }

      // Peas with motion trails, popped flying Cones/Buckets & Cherry Booms
      for (const pr of peas) {
        c.strokeStyle = pr.ice ? 'rgba(125,211,252,0.55)' : 'rgba(134,239,172,0.55)'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(pr.x, pr.y); c.lineTo(pr.x - 22, pr.y); c.stroke();
        c.fillStyle = pr.ice ? '#38bdf8' : '#4ade80';
        c.beginPath(); c.arc(pr.x, pr.y, 7.5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = pr.ice ? '#e0f2fe' : '#14532d'; c.lineWidth = 1.5; c.stroke();
      }
      for (const db of debris) {
        c.save(); c.translate(db.x, db.y); c.rotate(db.rot); c.globalAlpha = clamp(db.ttl * 2, 0, 1);
        if (db.kind === 'cone') {
          c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(-11, 8); c.lineTo(0, -14); c.lineTo(11, 8); c.closePath(); c.fill();
        } else {
          rr(c, -11, -9, 22, 18, 4, '#94a3b8', '#334155', 1.5);
        }
        c.restore();
      }
      for (const bm of booms) {
        c.save(); c.globalAlpha = bm.ttl / bm.max;
        const gr = c.createRadialGradient(bm.x, bm.y, 8, bm.x, bm.y, bm.r);
        gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.5, '#ef4444'); gr.addColorStop(1, 'rgba(220,38,38,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(bm.x, bm.y, bm.r, 0, Math.PI * 2); c.fill();
        txt(c, 'KABOOM!', bm.x, bm.y, 26, '#fef08a', 'center', 900);
        c.restore();
      }

      // Ambient sunlit lawn beams & butterflies (Day) or glowing fireflies (Night Rush)!
      if (!night) {
        c.save(); c.fillStyle = 'rgba(254,249,195,0.06)';
        c.beginPath(); c.moveTo(220, 92); c.lineTo(360, 92); c.lineTo(520, 520); c.lineTo(340, 520); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(560, 92); c.lineTo(680, 92); c.lineTo(840, 520); c.lineTo(700, 520); c.closePath(); c.fill();
        c.restore();
      }
      for (let i = 0; i < 6; i++) {
        const bx = 170 + ((i * 157 + time * (night ? 18 : 26) * (i % 2 ? 1 : -1) + 9600) % 730);
        const by = 135 + ((i * 73) % 340) + Math.sin(time * (night ? 2.8 : 6.2) + i * 2) * 16;
        if (night) {
          c.fillStyle = `rgba(253,224,71,${(0.35 + 0.5 * Math.sin(time * 5 + i)).toFixed(2)})`;
          c.beginPath(); c.arc(bx, by, 3, 0, Math.PI * 2); c.fill();
        } else {
          const flap = Math.abs(Math.sin(time * 14 + i)) * 5;
          c.fillStyle = i % 2 ? '#fde047' : '#f472b6';
          c.beginPath(); c.ellipse(bx - 3, by, 4, 2 + flap * 0.5, -0.3, 0, Math.PI * 2);
          c.ellipse(bx + 3, by, 4, 2 + flap * 0.5, 0.3, 0, Math.PI * 2); c.fill();
        }
      }

      // Collectible Glowing Suns
      for (const s of suns) {
        const pulse = 1 + Math.sin(time * 7 + s.x) * 0.08;
        c.save(); c.translate(s.x, s.y); c.scale(pulse, pulse);
        const sg = c.createRadialGradient(0, 0, 4, 0, 0, 26);
        sg.addColorStop(0, '#fef08a'); sg.addColorStop(0.6, '#facc15'); sg.addColorStop(1, 'rgba(250,204,21,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#ca8a04'; c.lineWidth = 1.8; c.stroke();
        txt(c, '25', 0, 1, 11, '#713f12', 'center', 900);
        c.restore();
      }

      // Top Seed Packet Tray
      rr(c, 12, 8, 936, 78, 12, '#3b2414', '#854d0e', 2.2);
      // Sun Bank
      rr(c, 22, 16, 78, 62, 10, '#1e1b4b', '#facc15', 2);
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(61, 36, 13, 0, Math.PI * 2); c.fill();
      txt(c, String(sun), 61, 63, 18, '#fef08a', 'center', 900);

      // 6 Seed Packets + Hover Tooltip
      let hovSeed = -1;
      PLANTS.forEach((pl, i) => {
        const px = 112 + i * 110, py = 14, pw = 102, ph = 66;
        const can = sun >= pl.cost && cooldowns[i] <= 0;
        const active = !shovelMode && selPlant === i;
        if (inRect(mx, my, px, py, pw, ph)) hovSeed = i;
        rr(c, px, py, pw, ph, 8, can ? '#292524' : '#1c1917', active ? '#fde047' : can ? pl.col : '#44403c', active ? 2.8 : 1.5);
        c.fillStyle = pl.col; c.beginPath(); c.arc(px + 20, py + 24, 11, 0, Math.PI * 2); c.fill();
        txt(c, String(i + 1), px + 20, py + 25, 11, '#0f172a', 'center', 900);
        txt(c, pl.name, px + 64, py + 20, 10, '#f8fafc', 'center', 800);
        txt(c, pl.desc, px + 64, py + 36, 9, '#cbd5e1', 'center', 600);
        txt(c, `${pl.cost} ☀`, px + 51, py + 54, 12, sun >= pl.cost ? '#fde047' : '#f87171', 'center', 900);
        if (cooldowns[i] > 0) {
          const pct = cooldowns[i] / pl.cd;
          c.fillStyle = 'rgba(0,0,0,0.62)';
          c.fillRect(px + 1, py + 1, pw - 2, (ph - 2) * pct);
        }
      });

      // Shovel button + Wave Progress Bar
      drawBtn(c, 776, 16, 76, 62, 'X · Dig', {
        sub: 'Shovel', active: shovelMode, accent: '#ef4444',
        hover: inRect(mx, my, 776, 16, 76, 62), size: 12
      });
      rr(c, 860, 16, 78, 62, 8, '#1e293b', 'rgba(255,255,255,0.16)', 1.2);
      txt(c, night ? 'NIGHT' : 'LAWN', 899, 32, 11, night ? '#a5b4fc' : '#86efac', 'center', 900);
      drawBar(c, 868, 45, 62, 10, elapsed / totalDuration, '#ef4444');
      txt(c, `Wave ${flagStage}/3`, 899, 67, 10, '#f8fafc', 'center', 700);

      if (hovSeed >= 0) {
        const pl = PLANTS[hovSeed];
        drawTooltip(c, 112 + hovSeed * 110, 146, `${pl.name} (${pl.cost} Sun)`, [
          `HP ${pl.hp} · Recharge ${pl.cd}s`,
          pl.desc
        ], pl.col);
      }

      if (bannerTimer > 0) {
        drawBanner(c, bannerText, flagStage === 3 ? 'Clear all remaining zombies to win!' : 'Use Snow Peas & Cherry Bombs to hold the line!', Math.min(1, bannerTimer), '#ef4444', 258);
      }
    },
    key(code) {
      if (ended) return;
      if (/^Digit[1-6]$/.test(code)) { selPlant = Number(code.slice(-1)) - 1; shovelMode = false; g.fx('click'); }
      else if (code === 'KeyX') { shovelMode = !shovelMode; g.fx('click'); }
      else if (code === 'ArrowUp' || code === 'KeyW') cursor.r = Math.max(0, cursor.r - 1);
      else if (code === 'ArrowDown' || code === 'KeyS') cursor.r = Math.min(ROWS - 1, cursor.r + 1);
      else if (code === 'ArrowLeft' || code === 'KeyA') cursor.c = Math.max(0, cursor.c - 1);
      else if (code === 'ArrowRight' || code === 'KeyD') cursor.c = Math.min(COLS - 1, cursor.c + 1);
      else if (code === 'Enter') plantAt(cursor.r, cursor.c);
      else if (code === 'Space') {
        const s = suns.find(it => !it.collecting);
        if (s) collectSun(s);
        else plantAt(cursor.r, cursor.c);
      }
    },
    pointer(type, x, y, button) {
      mx = x; my = y;
      const col = Math.floor((x - OX) / CW), row = Math.floor((y - OY) / CH);
      hoverCell = (row >= 0 && row < ROWS && col >= 0 && col < COLS) ? { r: row, c: col } : null;
      // Effortless sun pickup on move-hover or down!
      for (const s of suns) {
        if (!s.collecting && dist(x, y, s.x, s.y) < 30 && (type === 'down' || type === 'move')) {
          collectSun(s);
          if (type === 'down') return;
        }
      }
      if (type !== 'down' || ended) return;
      if (button === 2) { shovelMode = false; return; }
      // Seed packet clicks
      for (let i = 0; i < PLANTS.length; i++) {
        if (inRect(x, y, 112 + i * 110, 14, 102, 66)) { selPlant = i; shovelMode = false; g.fx('click'); return; }
      }
      if (inRect(x, y, 776, 16, 76, 62)) { shovelMode = !shovelMode; g.fx('click'); return; }
      if (hoverCell) { cursor = { ...hoverCell }; plantAt(hoverCell.r, hoverCell.c); }
    }
  };
}

registerGame({
  id: 'pvz',
  title: 'Garden Guard',
  cat: 'Strategy',
  counterpart: 'Plants vs. Zombies',
  create: createPvz,
  description: 'Defend your 5×9 sunlit lawn with Sunflowers, Peashooters, Wall-Nuts, Snow Peas, Repeaters, Cherry Bombs, and 5 emergency Lawnmowers!',
  guide: '1–6 + Click|Plant seed packet,Hover / Click / Space|Collect Sun (+25),X|Shovel,WASD / Enter|Grid plant',
  modes: ['Front Lawn', 'Night Rush'],
  modeDetails: [
    'Classic sunlit front lawn defense with drifting sky suns and 3 escalating Flag Waves.',
    'Night Rush: scarce sky sun makes Sunflowers essential, with early Runners and Bucketheads (+35% score).'
  ],
  mastery: [
    'Plant 2 columns of Sunflowers in the back early, slow Bucketheads with Snow Peas, and save Cherry Bombs for Flag Waves.',
    'Survive Flag Wave 1',
    'Survive Flag Wave 2',
    'Defend the Lawn through the Final Flag Wave'
  ],
  playTips: 'Your 5 Lawnmowers on the left act as one-time lane wipes — try to preserve them for huge bonus score! Wall-Nuts (50 Sun) buy massive time while Snow Peas chill entire lanes to half speed. Cherry Bombs instantly clear a 3×3 cluster of Bucketheads.',
  aliases: 'garden guard plants vs zombies pvz sunflower peashooter wallnut snow pea cherry bomb lawnmower zombies lane defense',
  soundBank: 3,
  controller: ['Space', 'Enter', 'KeyX', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'],
  cover(h) {
    const { c, rect, path, ell, dot, grad, sky, glow, place, float, rr, txt } = h;
    sky('#38bdf8', '#7dd3fc', '#bef264');
    // Checkered lush green lawn
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 6; col++) {
        rect(col * 100, 128 + r * 48, 100, 48, (r + col) % 2 ? '#4ca638' : '#3e922c');
      }
    }
    // Bright floating Sun orb
    place(106, 72 + float * 5, 1, 0, () => {
      glow(0, 0, 56, '#fef08a99');
      dot(0, 0, 26, '#facc15');
      txt(c, '+25', 0, 2, 14, '#713f12', 'center', 900);
    });
    // Red Lawnmower left
    place(62, 232, 1.15, 0, () => {
      rr(c, -22, -16, 44, 28, 7, '#dc2626', '#fecaca', 2);
      dot(-12, 14, 8, '#1e293b'); dot(12, 14, 8, '#1e293b');
    });
    // Smiling Sunflower + Peashooter firing glowing pea + Wall-Nut
    place(164, 212 + float * 2, 1.15, 0, () => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        dot(Math.cos(a) * 22, -6 + Math.sin(a) * 22, 9, '#facc15');
      }
      dot(0, -6, 17, '#92400e');
    });
    place(264, 214 - float * 2, 1.2, 0, () => {
      dot(0, -8, 22, '#22c55e');
      rr(c, 12, -17, 22, 18, 6, '#16a34a', '#14532d', 2);
      dot(4, -14, 4, '#0f172a');
    });
    // Flying glowing pea!
    glow(358, 204, 24, '#4ade8088');
    dot(358, 204, 11, '#4ade80');
    // Conehead & Buckethead Zombies marching in!
    place(448, 208 + float * 3, 1.15, 0, () => {
      rr(c, -16, -6, 32, 46, 7, '#3f3f46');
      dot(0, -24, 18, '#84cc16');
      path([-20, -34, 0, -68, 20, -34], '#f97316');
    });
    place(532, 226 - float * 2, 1.15, 0, () => {
      rr(c, -16, -6, 32, 46, 7, '#3f3f46');
      dot(0, -24, 18, '#84cc16');
      rr(c, -20, -56, 40, 28, 5, '#94a3b8', '#334155', 2);
    });
  }
});

// ============================================================================
// 6. autochess — Tactician Arena (Auto Chess / TFT)
// ============================================================================
function createAutochess(g) {
  const c = g.ctx;
  const endless = g.mode === 1;
  const COLS = 6, ROWS = 4, GX = 204, GY = 58, CW = 76, CH = 66;

  const HERO_DB = [
    { id: 'van', name: 'Vanguard', cost: 1, traits: ['Knight'], hp: 310, atk: 28, spd: 0.85, rng: 1, col: '#3b82f6', ult: 'Aegis Shield +120' },
    { id: 'pyro', name: 'Pyromancer', cost: 1, traits: ['Mage'], hp: 195, atk: 24, spd: 0.9, rng: 3, col: '#f97316', ult: 'Meteor AoE 95' },
    { id: 'arch', name: 'Archer', cost: 1, traits: ['Ranger'], hp: 205, atk: 30, spd: 1.05, rng: 4, col: '#22c55e', ult: '3-Arrow Volley' },
    { id: 'pala', name: 'Paladin', cost: 2, traits: ['Knight', 'Mage'], hp: 340, atk: 32, spd: 0.85, rng: 1, col: '#eab308', ult: 'Holy Nova Heal+Dmg' },
    { id: 'shad', name: 'Shade', cost: 2, traits: ['Assassin'], hp: 235, atk: 44, spd: 1.15, rng: 1, col: '#a855f7', ult: 'Shadow Crit 130' },
    { id: 'fros', name: 'Frostweaver', cost: 3, traits: ['Mage'], hp: 240, atk: 32, spd: 0.92, rng: 3, col: '#38bdf8', ult: 'Blizzard All Foes' },
    { id: 'snip', name: 'Sniper', cost: 3, traits: ['Ranger'], hp: 230, atk: 50, spd: 0.85, rng: 5, col: '#10b981', ult: 'Railshot 185 Dmg' },
    { id: 'valk', name: 'Valkyrie', cost: 3, traits: ['Knight', 'Assassin'], hp: 360, atk: 48, spd: 1.05, rng: 1, col: '#f43f5e', ult: 'Whirlslash + Heal' }
  ];
  const byHero = Object.fromEntries(HERO_DB.map(h => [h.id, h]));

  const TRAITS = [
    { id: 'Knight', tiers: [2, 4], col: '#60a5fa', desc: 'Team +18/+40 Armor' },
    { id: 'Mage', tiers: [2, 4], col: '#c084fc', desc: '+35%/+75% Spell, +25 MP' },
    { id: 'Ranger', tiers: [2, 4], col: '#4ade80', desc: '+30%/+65% Atk Spd' },
    { id: 'Assassin', tiers: [2, 3], col: '#f43f5e', desc: 'Leap + 25%/50% Crit' }
  ];

  let uid = 1;
  let phase = 'prep'; // 'prep' | 'battle' | 'result'
  let round = 1, maxRounds = endless ? 999 : 8;
  let hp = 100, gold = 10, teamCap = 3, streak = 0, wins = 0;
  let totalScore = 0, ended = false, time = 0, resultTimer = 0, merged2 = false;
  let board = []; // player deployed units { uid, id, star, col, row }
  let bench = Array(6).fill(null);
  let shop = [];
  let enemyPreview = [];
  let actors = [], projs = [], fxList = [];
  let selected = null; // { loc:'board'|'bench', idx/unit }
  let mx = 0, my = 0, banner = '', bannerT = 0;

  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }

  function rollShop(free = false) {
    if (!free) {
      if (gold < 2) { g.fx('click'); g.popup(780, 320, 'Need 2g!', '#f87171'); return; }
      gold -= 2; g.fx('tap');
    }
    shop = [];
    for (let i = 0; i < 5; i++) {
      const pool = round <= 2 ? HERO_DB.filter(h => h.cost <= 2) : HERO_DB;
      shop.push(pick(pool).id);
    }
  }

  function buildEnemyWave(r) {
    const res = [];
    const cnt = Math.min(6, 2 + Math.floor((r + 1) / 2));
    for (let i = 0; i < cnt; i++) {
      const pool = r <= 2 ? HERO_DB.filter(h => h.cost <= 2) : HERO_DB;
      const tpl = pick(pool);
      const star = (r >= 6 && i === 0) ? 2 : (r >= 4 && gameRoll() < 0.25 + (r - 4) * 0.1) ? 2 : 1;
      const isMelee = tpl.rng === 1;
      const row = isMelee ? 1 : 0;
      let col = (i * 2 + (row ? 1 : 0)) % COLS;
      while (res.some(e => e.col === col && e.row === row)) col = (col + 1) % COLS;
      res.push({ uid: uid++, id: tpl.id, star, col, row });
    }
    return res;
  }

  function countTraits(unitList) {
    const uniq = new Set(unitList.map(u => u.id));
    const counts = { Knight: 0, Mage: 0, Ranger: 0, Assassin: 0 };
    for (const id of uniq) for (const tr of byHero[id].traits) counts[tr]++;
    return counts;
  }

  function checkMerges() {
    let didMerge = true;
    while (didMerge) {
      didMerge = false;
      const all = [];
      board.forEach((u, i) => all.push({ loc: 'board', idx: i, u }));
      bench.forEach((u, i) => { if (u) all.push({ loc: 'bench', idx: i, u }); });
      const groups = new Map();
      for (const item of all) {
        if (item.u.star >= 3) continue;
        const k = item.u.id + ':' + item.u.star;
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(item);
      }
      for (const list of groups.values()) {
        if (list.length >= 3) {
          // Prefer keeping a board unit!
          list.sort((a, b) => (a.loc === 'board' ? 0 : 1) - (b.loc === 'board' ? 0 : 1));
          const keep = list[0], rem1 = list[1], rem2 = list[2];
          keep.u.star++;
          for (const rem of [rem1, rem2]) {
            if (rem.loc === 'bench') bench[rem.idx] = null;
            else board = board.filter(x => x !== rem.u);
          }
          const px = keep.loc === 'board' ? GX + (keep.u.col + 0.5) * CW : GX + (keep.idx + 0.5) * 76;
          const py = keep.loc === 'board' ? GY + (keep.u.row + 0.5) * CH : 366;
          g.burst(px, py, keep.u.star === 3 ? '#f0abfc' : '#f5b841', 34);
          g.ring?.(px, py, keep.u.star === 3 ? '#f0abfc' : '#f5b841', 64);
          g.flash?.(keep.u.star === 3 ? '#e879f9' : '#f5b841', keep.u.star === 3 ? 0.28 : 0.16);
          g.popup(px, py - 18, `${keep.u.star}★ ${byHero[keep.u.id].name}!`, '#fde047');
          banner = `★ MERGED ${keep.u.star}★ ${byHero[keep.u.id].name.toUpperCase()}! ★`; bannerT = 1.3;
          g.fx('medal');
          playChord(g, keep.u.star === 3 ? [60, 64, 67, 72, 76] : [64, 68, 71, 76], 0.3);
          addScore(keep.u.star === 3 ? 350 : 120);
          if (!merged2) { merged2 = true; g.medal(0); }
          didMerge = true;
          break;
        }
      }
    }
  }

  function buyFromShop(idx) {
    if (phase !== 'prep' || !shop[idx]) return;
    const tpl = byHero[shop[idx]];
    if (gold < tpl.cost) { g.fx('click'); g.popup(100 + idx * 186, 440, 'Need Gold!', '#f87171'); return; }
    const freeBench = bench.findIndex(b => !b);
    // Allow buying if it completes a merge even when bench full!
    const owned1 = [...board, ...bench.filter(Boolean)].filter(u => u.id === tpl.id && u.star === 1).length;
    if (freeBench < 0 && owned1 < 2) {
      g.fx('click'); g.popup(430, 366, 'Bench Full!', '#f87171'); return;
    }
    gold -= tpl.cost;
    shop[idx] = null;
    const nu = { uid: uid++, id: tpl.id, star: 1, col: 0, row: 2 };
    if (freeBench >= 0) bench[freeBench] = nu;
    else board.push(nu); // immediately merged below
    g.fx('score');
    checkMerges();
  }

  function sellSelected() {
    if (phase !== 'prep' || !selected) return;
    const u = selected.u;
    const val = byHero[u.id].cost * (u.star === 3 ? 6 : u.star === 2 ? 3 : 1);
    gold += val;
    if (selected.loc === 'bench') bench[selected.idx] = null;
    else board = board.filter(x => x !== u);
    selected = null;
    g.popup(780, 260, `+${val}g`, '#4ade80');
    g.fx('score');
  }

  function buyCap() {
    if (phase !== 'prep' || teamCap >= 6) return;
    if (gold < 4) { g.fx('click'); return; }
    gold -= 4; teamCap++;
    g.popup(780, 290, `Max Team ${teamCap}!`, '#38bdf8');
    g.fx('clear');
  }

  function makeActor(u, team, traits) {
    const tpl = byHero[u.id];
    const multHp = u.star === 3 ? 3.2 : u.star === 2 ? 1.85 : 1;
    const multAtk = u.star === 3 ? 2.9 : u.star === 2 ? 1.75 : 1;
    const armor = traits.Knight >= 4 ? 40 : traits.Knight >= 2 ? 18 : 0;
    const spellPow = traits.Mage >= 4 ? 1.75 : traits.Mage >= 2 ? 1.35 : 1;
    const startMp = traits.Mage >= 2 ? 25 : 0;
    const spdMult = traits.Ranger >= 4 ? 1.65 : traits.Ranger >= 2 ? 1.3 : 1;
    const crit = traits.Assassin >= 3 ? 0.5 : traits.Assassin >= 2 ? 0.25 : 0.05;
    const maxHp = Math.round(tpl.hp * multHp);
    const act = {
      team, id: u.id, star: u.star, col: u.col, row: u.row,
      x: GX + (u.col + 0.5) * CW, y: GY + (u.row + 0.5) * CH,
      hp: maxHp, maxHp, shield: 0, mp: startMp, maxMp: 100,
      atk: Math.round(tpl.atk * multAtk), spd: tpl.spd * spdMult, rng: tpl.rng,
      armor, spellPow, crit, cd: rand(0.15, 0.45), stun: 0, chill: 0
    };
    if (traits.Assassin >= 2 && tpl.traits.includes('Assassin')) {
      act.row = team === 1 ? 0 : 3;
      act.leapT = 0.35;
      act.tx = GX + (act.col + 0.5) * CW;
      act.ty = GY + (act.row + 0.5) * CH;
    }
    return act;
  }

  function startBattle() {
    if (phase !== 'prep' || ended) return;
    // Auto-deploy from bench if board is empty and bench has units!
    if (board.length === 0) {
      for (let i = 0; i < bench.length && board.length < teamCap; i++) {
        if (bench[i]) {
          const u = bench[i]; bench[i] = null;
          u.row = byHero[u.id].rng === 1 ? 2 : 3;
          u.col = board.length % COLS;
          board.push(u);
        }
      }
    }
    selected = null;
    phase = 'battle';
    const pTraits = countTraits(board);
    const eTraits = countTraits(enemyPreview);
    const activeSynergies = TRAITS.filter(t => pTraits[t.id] >= t.tiers[0]).length;
    if (activeSynergies >= 2 && wins >= 4) g.medal(1);
    actors = [
      ...board.map(u => makeActor(u, 1, pTraits)),
      ...enemyPreview.map(u => makeActor(u, 2, eTraits))
    ];
    projs = []; fxList = [];
    banner = `ROUND ${round} · FIGHT!`; bannerT = 0.95;
    playChord(g, [55, 62, 67], 0.22);
    g.fx('clear');
  }

  function dealActorDmg(target, raw, isSpell = false) {
    const mit = isSpell ? raw : Math.max(6, raw - target.armor * 0.45);
    let dmg = Math.round(mit);
    if (target.shield > 0) {
      const ab = Math.min(target.shield, dmg);
      target.shield -= ab; dmg -= ab;
    }
    target.hp = Math.max(0, target.hp - dmg);
    target.mp = Math.min(target.maxMp, target.mp + 10);
    if (dmg > 0) {
      g.popup(target.x + rand(-8, 8), target.y - 20, isSpell ? `${dmg}!` : `-${dmg}`, isSpell ? '#fde047' : target.team === 2 ? '#f8fafc' : '#fca5a5');
    }
    if (target.hp <= 0) {
      g.burst(target.x, target.y, byHero[target.id].col, 18);
      g.ring?.(target.x, target.y, byHero[target.id].col, 38);
      g.hitstop?.(0.02);
    }
  }

  function castUltimate(a, foes, allies) {
    a.mp = 0;
    const sp = a.spellPow;
    const starSc = a.star === 3 ? 2.4 : a.star === 2 ? 1.6 : 1;
    const near = foes.slice().sort((x, y) => dist(a.x, a.y, x.x, x.y) - dist(a.x, a.y, y.x, y.y))[0];
    if (!near) return;
    g.fx('boom');
    if (a.id === 'van') {
      a.shield += Math.round(120 * starSc * sp);
      near.stun = 1.4;
      dealActorDmg(near, 55 * starSc * sp, true);
      fxList.push({ type: 'ring', x: a.x, y: a.y, r: 44, col: '#60a5fa', ttl: 0.35, max: 0.35 });
    } else if (a.id === 'pyro') {
      fxList.push({ type: 'ring', x: near.x, y: near.y, r: 95, col: '#f97316', ttl: 0.4, max: 0.4 });
      for (const f of foes) if (dist(f.x, f.y, near.x, near.y) < 105) dealActorDmg(f, 95 * starSc * sp, true);
    } else if (a.id === 'arch') {
      for (const f of foes.slice(0, 3)) {
        projs.push({ x: a.x, y: a.y, tgt: f, dmg: a.atk * 1.4, col: '#4ade80', spd: 520 });
      }
    } else if (a.id === 'pala') {
      fxList.push({ type: 'ring', x: a.x, y: a.y, r: 110, col: '#fde047', ttl: 0.42, max: 0.42 });
      for (const al of allies) if (dist(al.x, al.y, a.x, a.y) < 120) al.hp = Math.min(al.maxHp, al.hp + Math.round(85 * starSc * sp));
      for (const f of foes) if (dist(f.x, f.y, a.x, a.y) < 120) dealActorDmg(f, 70 * starSc * sp, true);
    } else if (a.id === 'shad') {
      dealActorDmg(near, 135 * starSc * sp, true);
      fxList.push({ type: 'ring', x: near.x, y: near.y, r: 42, col: '#c084fc', ttl: 0.3, max: 0.3 });
    } else if (a.id === 'fros') {
      fxList.push({ type: 'ring', x: 432, y: 188, r: 190, col: '#38bdf8', ttl: 0.45, max: 0.45 });
      for (const f of foes) { f.chill = 3.0; dealActorDmg(f, 72 * starSc * sp, true); }
    } else if (a.id === 'snip') {
      const far = foes.slice().sort((x, y) => dist(a.x, a.y, y.x, y.y) - dist(a.x, a.y, x.x, x.y))[0];
      fxList.push({ type: 'beam', x1: a.x, y1: a.y, x2: far.x, y2: far.y, col: '#34d399', ttl: 0.32, max: 0.32 });
      dealActorDmg(far, 185 * starSc * sp, true);
    } else if (a.id === 'valk') {
      fxList.push({ type: 'ring', x: a.x, y: a.y, r: 90, col: '#f43f5e', ttl: 0.35, max: 0.35 });
      for (const f of foes) if (dist(f.x, f.y, a.x, a.y) < 100) dealActorDmg(f, 95 * starSc * sp, true);
      a.hp = Math.min(a.maxHp, a.hp + Math.round(90 * starSc));
    }
  }

  function finishRound(won) {
    phase = 'result';
    resultTimer = 1.35;
    if (won) {
      wins++; streak = Math.max(1, streak + 1);
      const interest = Math.min(3, Math.floor(gold / 10));
      const bonus = 5 + Math.min(3, streak) + interest;
      gold += bonus;
      addScore(150 + round * 40);
      banner = `ROUND ${round} WON! +${bonus}g`;
      g.fx('clear');
      const pTraits = countTraits(board);
      if (TRAITS.filter(t => pTraits[t.id] >= t.tiers[0]).length >= 2 && wins >= 4) g.medal(1);
    } else {
      streak = 0;
      const aliveFoes = actors.filter(a => a.team === 2 && a.hp > 0);
      const loss = 10 + aliveFoes.reduce((s, a) => s + a.star * 4, 0);
      hp = Math.max(0, hp - loss);
      const interest = Math.min(3, Math.floor(gold / 10));
      gold += 5 + interest;
      banner = `ROUND ${round} LOST (-${loss} HP)`;
      g.fx('hit'); g.shake(5);
      if (hp <= 0 && !ended) {
        ended = true;
        g.over('Eliminated from Arena', `Finished Round ${round} with ${wins} victories`);
        return;
      }
    }
    bannerT = 1.35;
    if (won && !endless && round >= maxRounds) {
      ended = true;
      g.medal(0); g.medal(1); g.medal(2);
      addScore(900 + hp * 8);
      g.fx('medal');
      g.over('Arena Champion!', `Won the 8-Round Tactician Cup with ${hp} HP left!`);
    } else if (endless && round >= 10) {
      g.medal(2);
    }
  }

  // Initial setup
  rollShop(true);
  enemyPreview = buildEnemyWave(1);

  return {
    update(dt) {
      time += dt;
      if (ended) return;
      if (bannerT > 0) bannerT -= dt;
      for (let i = fxList.length - 1; i >= 0; i--) {
        fxList[i].ttl -= dt;
        if (fxList[i].ttl <= 0) fxList.splice(i, 1);
      }
      if (phase === 'result') {
        resultTimer -= dt;
        if (resultTimer <= 0) {
          round++;
          if (round === 3 && teamCap < 4) teamCap = 4;
          if (round === 6 && teamCap < 5) teamCap = 5;
          phase = 'prep';
          enemyPreview = buildEnemyWave(round);
          rollShop(true);
        }
        return;
      }
      if (phase !== 'battle') return;

      const blueAlive = actors.filter(a => a.team === 1 && a.hp > 0);
      const redAlive = actors.filter(a => a.team === 2 && a.hp > 0);
      if (!blueAlive.length || !redAlive.length) {
        finishRound(blueAlive.length > 0);
        return;
      }

      for (const a of actors) {
        if (a.hp <= 0) continue;
        if (a.leapT > 0) {
          a.leapT -= dt;
          a.x = lerp(a.x, a.tx, Math.min(1, dt * 12));
          a.y = lerp(a.y, a.ty, Math.min(1, dt * 12));
          continue;
        }
        if (a.stun > 0) { a.stun -= dt; continue; }
        if (a.chill > 0) a.chill -= dt;
        const foes = a.team === 1 ? redAlive : blueAlive;
        const allies = a.team === 1 ? blueAlive : redAlive;
        if (!foes.length) continue;
        foes.sort((x, y) => dist(a.x, a.y, x.x, x.y) - dist(a.x, a.y, y.x, y.y));
        const tgt = foes[0];
        const d = dist(a.x, a.y, tgt.x, tgt.y);
        const reach = a.rng === 1 ? 68 : a.rng * 78;
        if (d > reach) {
          const mv = 95 * (a.chill > 0 ? 0.55 : 1) * dt;
          a.x += ((tgt.x - a.x) / d) * mv;
          a.y += ((tgt.y - a.y) / d) * mv;
        } else {
          a.cd -= dt * a.spd * (a.chill > 0 ? 0.6 : 1);
          if (a.cd <= 0) {
            a.cd = 1.0;
            a.mp = Math.min(a.maxMp, a.mp + 24);
            if (a.mp >= a.maxMp) {
              castUltimate(a, foes, allies);
            } else {
              const isCrit = gameRoll() < a.crit;
              const dmg = a.atk * (isCrit ? 2 : 1);
              if (a.rng === 1) {
                dealActorDmg(tgt, dmg, false);
                if (isCrit) g.popup(tgt.x, tgt.y - 16, `CRIT!`, '#f5b841');
                g.fx('hit');
              } else {
                projs.push({ x: a.x, y: a.y, tgt, dmg, col: byHero[a.id].col, spd: 460 });
                g.fx('shoot');
              }
            }
          }
        }
      }

      for (let i = projs.length - 1; i >= 0; i--) {
        const pr = projs[i];
        if (!pr.tgt || pr.tgt.hp <= 0) { projs.splice(i, 1); continue; }
        const d = dist(pr.x, pr.y, pr.tgt.x, pr.tgt.y);
        if (d < 16) {
          dealActorDmg(pr.tgt, pr.dmg, false);
          projs.splice(i, 1);
        } else {
          pr.x += ((pr.tgt.x - pr.x) / d) * pr.spd * dt;
          pr.y += ((pr.tgt.y - pr.y) / d) * pr.spd * dt;
        }
      }
    },
    draw() {
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#0c1020'); bg.addColorStop(1, '#151c33');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Top HUD
      rr(c, 10, 6, 940, 42, 10, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, `TACTICIAN ARENA`, 26, 27, 15, '#f5b841', 'left', 900);
      txt(c, endless ? `Round ${round}` : `Round ${round}/${maxRounds}`, 212, 27, 14, '#e2e8f0', 'left', 800);
      txt(c, `♥ ${hp} HP`, 340, 27, 14, '#f87171', 'left', 800);
      txt(c, `Gold: ${gold}g`, 460, 27, 15, '#fde047', 'left', 900);
      txt(c, `Team: ${board.length}/${teamCap}`, 600, 27, 14, board.length < teamCap ? '#4ade80' : '#93c5fd', 'left', 800);
      txt(c, `Streak: ${streak} · Wins: ${wins}`, 755, 27, 13, '#cbd5e1', 'left', 700);

      // Left Trait Synergies Panel (hovering a trait highlights matching heroes!)
      rr(c, 10, 56, 182, 342, 12, 'rgba(15,23,42,0.92)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, 'TRAIT SYNERGIES', 101, 76, 12, '#f5b841', 'center', 900);
      const tc = countTraits(board);
      let hoverTrait = null;
      TRAITS.forEach((tr, i) => {
        const cnt = tc[tr.id];
        const tier = cnt >= tr.tiers[1] ? 2 : cnt >= tr.tiers[0] ? 1 : 0;
        const y = 94 + i * 74;
        const hov = inRect(mx, my, 18, y, 166, 64);
        if (hov) hoverTrait = tr.id;
        rr(c, 18, y, 166, 64, 9, hov ? 'rgba(38,54,82,0.98)' : tier ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.65)', hov ? '#ffffff' : tier === 2 ? '#f5b841' : tier === 1 ? tr.col : 'rgba(255,255,255,0.1)', hov || tier ? 2 : 1);
        txt(c, tr.id, 30, y + 19, 13, tier || hov ? tr.col : '#94a3b8', 'left', 800);
        txt(c, `${cnt} (${tr.tiers[0]}/${tr.tiers[1]})`, 174, y + 19, 12, tier ? '#fde047' : '#64748b', 'right', 800);
        txt(c, tr.desc, 30, y + 43, 10, tier || hov ? '#e2e8f0' : '#64748b', 'left', 600);
      });

      // 4×6 Arena Grid
      rr(c, GX - 4, GY - 4, COLS * CW + 8, ROWS * CH + 8, 10, '#090d1a', 'rgba(255,255,255,0.18)', 1.5);
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const sx = GX + col * CW, sy = GY + r * CH;
          const isEnemySide = r < 2;
          c.fillStyle = isEnemySide
            ? ((r + col) % 2 ? '#291726' : '#211320')
            : ((r + col) % 2 ? '#16253c' : '#121f33');
          c.fillRect(sx, sy, CW, CH);
          c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
          c.strokeRect(sx + 0.5, sy + 0.5, CW - 1, CH - 1);
        }
      }
      // Midline divider
      c.strokeStyle = 'rgba(245,184,65,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(GX, GY + 2 * CH); c.lineTo(GX + COLS * CW, GY + 2 * CH); c.stroke();

      // Draw Hero token helper
      let hoverHeroTip = null;
      const drawHeroUnit = (x, y, id, star, team, hpPct, mpPct, isSel = false, actorRef = null) => {
        const tpl = byHero[id];
        const traitHl = hoverTrait && tpl.traits.includes(hoverTrait);
        if (dist(mx, my, x, y) < 24) hoverHeroTip = { x, y, tpl, star, team, actorRef };
        c.save();
        if (traitHl) {
          c.strokeStyle = '#fde047'; c.lineWidth = 3;
          c.beginPath(); c.arc(x, y, 29 + Math.sin(time * 9) * 2, 0, Math.PI * 2); c.stroke();
        }
        if (star >= 2) {
          c.strokeStyle = star === 3 ? '#f0abfc' : '#f5b841'; c.lineWidth = star === 3 ? 3.2 : 2.2;
          c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.stroke();
        }
        if (isSel) {
          c.strokeStyle = '#ffffff'; c.lineWidth = 2.6;
          c.beginPath(); c.arc(x, y, 27, 0, Math.PI * 2); c.stroke();
        }
        c.fillStyle = team === 1 ? '#1d4ed8' : '#b91c1c';
        c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
        c.fillStyle = tpl.col;
        c.beginPath(); c.arc(x, y, 15, 0, Math.PI * 2); c.fill();
        txt(c, tpl.name.slice(0, 3).toUpperCase(), x, y + 1, 10, '#0f172a', 'center', 900);
        txt(c, '★'.repeat(star), x, y - 24, 11, star === 3 ? '#f0abfc' : '#fde047', 'center', 900);
        if (hpPct !== null) {
          drawBar(c, x - 22, y + 19, 44, 5, hpPct, team === 1 ? '#4ade80' : '#ef4444');
          drawBar(c, x - 22, y + 25, 44, 4, mpPct, '#38bdf8');
        }
        c.restore();
      };

      if (phase === 'prep') {
        for (const e of enemyPreview) {
          drawHeroUnit(GX + (e.col + 0.5) * CW, GY + (e.row + 0.5) * CH, e.id, e.star, 2, null, null, false);
        }
        for (const u of board) {
          drawHeroUnit(GX + (u.col + 0.5) * CW, GY + (u.row + 0.5) * CH, u.id, u.star, 1, null, null, selected && selected.u === u);
        }
      } else {
        for (const a of actors) {
          if (a.hp <= 0) continue;
          drawHeroUnit(a.x, a.y, a.id, a.star, a.team, a.hp / a.maxHp, a.mp / a.maxMp, false, a);
        }
        for (const pr of projs) {
          const ang = pr.tgt ? Math.atan2(pr.tgt.y - pr.y, pr.tgt.x - pr.x) : 0;
          c.strokeStyle = pr.col + '88'; c.lineWidth = 4;
          c.beginPath(); c.moveTo(pr.x, pr.y); c.lineTo(pr.x - Math.cos(ang) * 16, pr.y - Math.sin(ang) * 16); c.stroke();
          c.fillStyle = pr.col; c.beginPath(); c.arc(pr.x, pr.y, 5.5, 0, Math.PI * 2); c.fill();
        }
      }

      // Spell FX
      for (const fx of fxList) {
        c.save(); c.globalAlpha = fx.ttl / fx.max;
        if (fx.type === 'ring') {
          c.strokeStyle = fx.col; c.lineWidth = 4;
          c.beginPath(); c.arc(fx.x, fx.y, fx.r * (1.15 - 0.35 * (fx.ttl / fx.max)), 0, Math.PI * 2); c.stroke();
        } else if (fx.type === 'beam') {
          c.strokeStyle = fx.col; c.lineWidth = 6;
          c.beginPath(); c.moveTo(fx.x1, fx.y1); c.lineTo(fx.x2, fx.y2); c.stroke();
        }
        c.restore();
      }

      // 6-Slot Bench
      rr(c, GX - 4, 334, COLS * CW + 8, 64, 10, 'rgba(15,23,42,0.92)', 'rgba(255,255,255,0.14)', 1.2);
      for (let i = 0; i < 6; i++) {
        const bx = GX + i * CW, by = 338;
        rr(c, bx + 4, by, CW - 8, 56, 8, 'rgba(30,41,59,0.7)', 'rgba(255,255,255,0.12)', 1);
        if (bench[i]) {
          drawHeroUnit(bx + CW / 2, by + 28, bench[i].id, bench[i].star, 1, null, null, selected && selected.u === bench[i]);
        } else {
          txt(c, 'BENCH', bx + CW / 2, by + 28, 9, '#475569', 'center', 700);
        }
      }

      // Right Control & Unit Inspector Panel
      rr(c, 676, 56, 274, 342, 12, 'rgba(15,23,42,0.94)', 'rgba(255,255,255,0.14)', 1.2);
      if (selected) {
        const u = selected.u, tpl = byHero[u.id];
        txt(c, `${tpl.name} ${'★'.repeat(u.star)}`, 813, 80, 15, tpl.col, 'center', 900);
        txt(c, tpl.traits.join(' / '), 813, 100, 12, '#cbd5e1', 'center', 700);
        txt(c, `Ult: ${tpl.ult}`, 813, 122, 11, '#fde047', 'center', 700);
        txt(c, 'Click blue grid tile to deploy!', 813, 144, 11, '#94a3b8', 'center', 600);
        const sVal = tpl.cost * (u.star === 3 ? 6 : u.star === 2 ? 3 : 1);
        drawBtn(c, 694, 162, 238, 36, `S · Sell Hero (+${sVal}g)`, {
          accent: '#ef4444', hover: inRect(mx, my, 694, 162, 238, 36), size: 12
        });
      } else {
        txt(c, 'PREP & STRATEGY', 813, 82, 13, '#f5b841', 'center', 800);
        txt(c, 'Buy 3 identical heroes to', 813, 110, 12, '#cbd5e1', 'center', 700);
        txt(c, 'auto-merge into a 2★ / 3★!', 813, 130, 12, '#fde047', 'center', 800);
        txt(c, 'Click bench hero -> blue tile', 813, 158, 11, '#94a3b8', 'center', 600);
        txt(c, 'to deploy your squad.', 813, 176, 11, '#94a3b8', 'center', 600);
      }

      drawBtn(c, 694, 214, 238, 40, `D · Reroll Shop (2g)`, {
        accent: '#38bdf8', disabled: phase !== 'prep' || gold < 2,
        hover: phase === 'prep' && gold >= 2 && inRect(mx, my, 694, 214, 238, 40), size: 13
      });
      drawBtn(c, 694, 262, 238, 40, teamCap >= 6 ? 'Team Cap MAX (6)' : `X · +1 Team Slot (4g)`, {
        accent: '#a855f7', disabled: phase !== 'prep' || gold < 4 || teamCap >= 6,
        hover: phase === 'prep' && gold >= 4 && teamCap < 6 && inRect(mx, my, 694, 262, 238, 40), size: 13
      });
      drawBtn(c, 694, 314, 238, 70, phase === 'prep' ? 'SPACE · FIGHT!' : 'BATTLING...', {
        sub: phase === 'prep' ? `Start Round ${round} Auto-Battle` : 'Watch your champions!',
        active: phase === 'prep', disabled: phase !== 'prep', accent: '#22c55e',
        hover: phase === 'prep' && inRect(mx, my, 694, 314, 238, 70), size: 17
      });

      // Bottom 5-Unit Shop Tray
      rr(c, 10, 408, 940, 124, 12, 'rgba(10,14,26,0.96)', 'rgba(255,255,255,0.16)', 1.4);
      const ownedCounts = {};
      for (const u of [...board, ...bench.filter(Boolean)]) {
        if (u.star === 1) ownedCounts[u.id] = (ownedCounts[u.id] || 0) + 1;
      }
      for (let i = 0; i < 5; i++) {
        const sx = 20 + i * 186, sy = 418, sw = 176, sh = 104;
        const id = shop[i];
        if (!id) {
          rr(c, sx, sy, sw, sh, 10, 'rgba(15,23,42,0.5)', 'rgba(255,255,255,0.06)', 1);
          txt(c, 'SOLD', sx + sw / 2, sy + sh / 2, 13, '#475569', 'center', 800);
          continue;
        }
        const tpl = byHero[id];
        const own = ownedCounts[id] || 0;
        const can = phase === 'prep' && gold >= tpl.cost;
        const hov = can && inRect(mx, my, sx, sy, sw, sh);
        rr(c, sx, sy, sw, sh, 10, hov ? '#1e293b' : '#0f172a', own >= 2 ? '#f5b841' : hov ? tpl.col : 'rgba(255,255,255,0.18)', own >= 2 ? 2.4 : 1.5);
        c.fillStyle = tpl.col; c.beginPath(); c.arc(sx + 26, sy + 30, 14, 0, Math.PI * 2); c.fill();
        txt(c, String(i + 1), sx + 26, sy + 31, 12, '#0f172a', 'center', 900);
        txt(c, tpl.name, sx + 50, sy + 22, 13, '#f8fafc', 'left', 800);
        txt(c, `${tpl.cost}g`, sx + sw - 12, sy + 22, 13, gold >= tpl.cost ? '#fde047' : '#f87171', 'right', 900);
        txt(c, tpl.traits.join(' · '), sx + 50, sy + 42, 11, tpl.col, 'left', 700);
        txt(c, tpl.ult, sx + sw / 2, sy + 72, 10, '#94a3b8', 'center', 600);
        if (own >= 1) {
          rr(c, sx + 12, sy + 84, sw - 24, 15, 5, own >= 2 ? '#f59e0b' : '#1e3a8a');
          txt(c, own >= 2 ? '★ MERGE 2★!' : 'PAIR (1/3)', sx + sw / 2, sy + 92, 9, own >= 2 ? '#0f172a' : '#bfdbfe', 'center', 900);
        }
      }

      if (hoverHeroTip) {
        const { tpl, star, team, actorRef } = hoverHeroTip;
        const mHp = star === 3 ? 3.2 : star === 2 ? 1.85 : 1;
        const mAtk = star === 3 ? 2.9 : star === 2 ? 1.75 : 1;
        drawTooltip(c, mx, my, `${team === 1 ? '' : 'ENEMY '}${tpl.name} ${'★'.repeat(star)}`, [
          actorRef ? `HP ${actorRef.hp}/${actorRef.maxHp} · MP ${Math.floor(actorRef.mp)}/100` : `HP ${Math.round(tpl.hp * mHp)} · ATK ${Math.round(tpl.atk * mAtk)} · Rng ${tpl.rng}`,
          `${tpl.traits.join(' / ')} · ${tpl.ult}`
        ], tpl.col);
      }

      if (bannerT > 0) {
        drawBanner(c, banner, '', Math.min(1, bannerT * 2), '#f5b841', 186);
      }
    },
    key(code) {
      if (ended || phase !== 'prep') return;
      if (/^Digit[1-5]$/.test(code)) buyFromShop(Number(code.slice(-1)) - 1);
      else if (code === 'KeyD') rollShop(false);
      else if (code === 'KeyX') buyCap();
      else if (code === 'KeyS') sellSelected();
      else if (code === 'Space' || code === 'Enter') startBattle();
    },
    pointer(type, x, y) {
      mx = x; my = y;
      if (type !== 'down' || ended || phase !== 'prep') return;
      // Right panel buttons
      if (inRect(x, y, 694, 214, 238, 40)) { rollShop(false); return; }
      if (inRect(x, y, 694, 262, 238, 40)) { buyCap(); return; }
      if (inRect(x, y, 694, 314, 238, 70)) { startBattle(); return; }
      if (selected && inRect(x, y, 694, 162, 238, 36)) { sellSelected(); return; }

      // Shop click
      for (let i = 0; i < 5; i++) {
        if (inRect(x, y, 20 + i * 186, 418, 176, 104)) { buyFromShop(i); return; }
      }

      // Bench click
      if (inRect(x, y, GX, 338, COLS * CW, 56)) {
        const bi = clamp(Math.floor((x - GX) / CW), 0, 5);
        if (!selected) {
          if (bench[bi]) { selected = { loc: 'bench', idx: bi, u: bench[bi] }; g.fx('click'); }
        } else {
          if (selected.loc === 'bench' && selected.idx === bi) { selected = null; return; }
          const dest = bench[bi];
          if (selected.loc === 'bench') {
            bench[bi] = selected.u; bench[selected.idx] = dest;
          } else {
            // Board -> Bench
            board = board.filter(u => u !== selected.u);
            bench[bi] = selected.u;
            if (dest) { dest.col = selected.u.col; dest.row = selected.u.row; board.push(dest); }
          }
          selected = null; g.fx('tap');
        }
        return;
      }

      // Board click (bottom 2 rows = player side!)
      if (inRect(x, y, GX, GY + 2 * CH, COLS * CW, 2 * CH)) {
        const col = clamp(Math.floor((x - GX) / CW), 0, COLS - 1);
        const row = clamp(Math.floor((y - GY) / CH), 2, 3);
        const occ = board.find(u => u.col === col && u.row === row);
        if (!selected) {
          if (occ) { selected = { loc: 'board', u: occ }; g.fx('click'); }
        } else {
          if (selected.loc === 'board' && selected.u === occ) { selected = null; return; }
          if (selected.loc === 'board') {
            if (occ) { occ.col = selected.u.col; occ.row = selected.u.row; }
            selected.u.col = col; selected.u.row = row;
            selected = null; g.fx('tap');
          } else {
            // Bench -> Board
            if (occ) {
              bench[selected.idx] = occ;
              board = board.filter(u => u !== occ);
              selected.u.col = col; selected.u.row = row;
              board.push(selected.u);
              selected = null; g.fx('tap');
            } else if (board.length < teamCap) {
              bench[selected.idx] = null;
              selected.u.col = col; selected.u.row = row;
              board.push(selected.u);
              selected = null; g.fx('tap');
            } else {
              g.popup(x, y - 14, `Team Cap ${teamCap}! Buy +1 Slot (X)`, '#f87171');
              g.fx('click');
            }
          }
        }
      }
    }
  };
}

registerGame({
  id: 'autochess',
  title: 'Tactician Arena',
  cat: 'Strategy',
  counterpart: 'Auto Chess / TFT',
  create: createAutochess,
  description: 'Draft heroes from a 5-unit shop, merge 3 copies into glowing 2★ and 3★ champions, stack Trait Synergies, and watch them auto-battle!',
  guide: '1–5 / Click shop|Buy hero,Click hero -> blue grid|Deploy / Swap,D|Reroll (2g),X|+1 Team Slot (4g),S|Sell,Space|Fight!',
  modes: ['8-Round Cup', 'Endless Draft'],
  modeDetails: [
    'Build the ultimate synergy squad and conquer 8 escalating tournament rounds to hoist the Cup.',
    'Endless Draft: push your 3★ dream team as deep into infinite rounds as your Tactician HP holds!'
  ],
  mastery: [
    'Save 10–30 gold to earn up to +3 interest gold every round, and watch for golden MERGE 2★ badges in the shop.',
    'Fuse your first 2★ Champion',
    'Activate 2+ Trait Synergies and win 4 rounds',
    'Win the 8-Round Cup (or reach Round 10 in Endless)'
  ],
  playTips: 'Place Knights in the front row (Row 3) to soak hits while Rangers and Mages charge their Ultimates safely in the back row! Pair 2 Assassins to leap straight onto enemy Snipers, and check the enemy preview on the top rows before clicking FIGHT.',
  aliases: 'tactician arena auto chess tft teamfight tactics autobattler draft merge 2 star 3 star synergy mana',
  soundBank: 6,
  controller: ['Space', 'KeyD', 'KeyX', 'KeyS', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
  cover(h) {
    const { c, rect, path, ell, dot, grad, sky, glow, place, sparkle, float, rr, txt } = h;
    sky('#0c1024', '#1d1b4b', '#2e1065');
    // Perspective chessboard arena floor
    path([40, 320, 120, 170, 480, 170, 560, 320], '#1e293b');
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 6; col++) {
        const y1 = 175 + r * 46, y2 = y1 + 46;
        const t1 = (y1 - 170) / 150, t2 = (y2 - 170) / 150;
        const l1 = 120 - t1 * 80, r1 = 480 + t1 * 80;
        const l2 = 120 - t2 * 80, r2 = 480 + t2 * 80;
        const x1a = l1 + (r1 - l1) * (col / 6), x1b = l1 + (r1 - l1) * ((col + 1) / 6);
        const x2a = l2 + (r2 - l2) * (col / 6), x2b = l2 + (r2 - l2) * ((col + 1) / 6);
        path([x1a, y1, x1b, y1, x2b, y2, x2a, y2], (r + col) % 2 ? '#1e3a5f' : '#14253e');
      }
    }
    // Glowing 3★ Golden Champion centerpiece
    glow(300, 185, 110, '#f5b84177');
    place(300, 210 + float * 4, 1.35, 0, () => {
      ell(0, 34, 34, 10, '#f5b84166');
      rr(c, -22, -22, 44, 52, 12, '#2563eb', '#fde047', 3);
      dot(0, -34, 16, '#eab308');
      txt(c, '★★★', 0, -64, 18, '#fef08a', 'center', 900);
    });
    // Flanking Mage casting fire & Assassin leaping
    place(165, 224 - float * 3, 1.05, 0, () => {
      dot(0, 0, 24, '#f97316');
      glow(28, -22, 30, '#fb923c88');
      txt(c, '★★', 0, -36, 14, '#fde047', 'center', 900);
    });
    place(440, 218 + float * 3, 1.05, 0, () => {
      dot(0, 0, 24, '#a855f7');
      glow(-22, -16, 28, '#c084fc88');
      txt(c, '★★', 0, -36, 14, '#fde047', 'center', 900);
    });
    sparkle(298, 72, 14, '#fef08a');
    sparkle(465, 118, 10, '#38bdf8');
  }
});

// ============================================================================
// 7. metro — Metro Lines (Mini Metro)
// ============================================================================
function createMetro(g) {
  const c = g.ctx;
  const mega = g.mode === 1;

  const LINE_COLS = ['#e11d48', '#2563eb', '#d97706', '#059669'];
  const LINE_NAMES = ['Red', 'Blue', 'Amber', 'Green'];
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  // Winding river spline helper
  const riverY = x => 268 + Math.sin(x * 0.0085 + 0.5) * 62 + Math.cos(x * 0.004) * 28;
  const riverX2 = y => 625 + Math.sin(y * 0.014) * 34; // second channel in Mega Grid

  function crossesRiver(ax, ay, bx, by) {
    const s1 = (ay - riverY(ax)) * (by - riverY(bx)) < 0;
    if (s1) return true;
    if (mega && (ax - riverX2(ay)) * (bx - riverX2(by)) < 0) return true;
    return false;
  }

  let uid = 1, time = 0, ended = false, totalScore = 0;
  let speed = 1, paused = false;
  let delivered = 0, week = 1, weekProg = 0;
  let unlockedLines = 2, activeLine = 0, bridges = mega ? 3 : 2, extraCap = 0;
  let stations = [];
  let lines = LINE_COLS.map((col, i) => ({ id: i, col, stops: [], loop: false, trains: [] }));
  let pendingDraft = null; // [{ id, title, sub }, ...]
  let spawnStationT = 11, spawnPaxT = 1.6;
  let dragFrom = null, clickFrom = null, mx = 0, my = 0;
  let toastMsg = 'Drag between stations to build your Red & Blue lines!', toastT = 4.0;

  function showToast(t) { toastMsg = t; toastT = 2.6; }
  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }

  function addStation(shape, x, y) {
    const st = { id: uid++, shape, x, y, wait: [], crowd: 0 };
    stations.push(st);
    return st;
  }

  function spawnRandomStation() {
    if (stations.length >= 16) return;
    for (let tries = 0; tries < 50; tries++) {
      const x = rand(72, 888), y = rand(82, 434);
      if (Math.abs(y - riverY(x)) < 36) continue;
      if (mega && Math.abs(x - riverX2(y)) < 34) continue;
      if (stations.some(s => dist(s.x, s.y, x, y) < 88)) continue;
      const roll = gameRoll();
      const shape = stations.length >= 7 && roll < 0.14 ? 3 : roll < 0.34 ? 2 : roll < 0.65 ? 1 : 0;
      const st = addStation(shape, x, y);
      g.ring?.(x, y, '#1e293b', 28);
      g.fx('score');
      return st;
    }
  }

  function countBridgesUsed() {
    let used = 0;
    for (const ln of lines) {
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const a = stations.find(s => s.id === ln.stops[i]);
        const b = stations.find(s => s.id === ln.stops[i + 1]);
        if (a && b && crossesRiver(a.x, a.y, b.x, b.y)) used++;
      }
      if (ln.loop && ln.stops.length >= 3) {
        const a = stations.find(s => s.id === ln.stops[ln.stops.length - 1]);
        const b = stations.find(s => s.id === ln.stops[0]);
        if (a && b && crossesRiver(a.x, a.y, b.x, b.y)) used++;
      }
    }
    return used;
  }

  function spawnTrainOn(ln) {
    if (ln.stops.length < 2) return;
    ln.trains.push({ seg: 0, t: 0, dir: 1, pax: [], dwell: 0, x: 0, y: 0, ang: 0 });
  }

  function connectStations(lineIdx, stA, stB) {
    if (lineIdx >= unlockedLines || stA.id === stB.id) return;
    const ln = lines[lineIdx];
    const freeBridges = bridges - countBridgesUsed();

    if (ln.stops.length === 0) {
      if (crossesRiver(stA.x, stA.y, stB.x, stB.y) && freeBridges <= 0) {
        showToast('No Bridges left to cross the river!'); g.fx('click'); return;
      }
      ln.stops = [stA.id, stB.id];
      ln.loop = false;
      if (ln.trains.length === 0) spawnTrainOn(ln);
      g.fx('tap');
      return;
    }

    const first = ln.stops[0], last = ln.stops[ln.stops.length - 1];
    // Closing a loop?
    if (!ln.loop && ln.stops.length >= 3 && ((stA.id === last && stB.id === first) || (stA.id === first && stB.id === last))) {
      if (crossesRiver(stA.x, stA.y, stB.x, stB.y) && freeBridges <= 0) {
        showToast('Need 1 Bridge to close loop across river!'); g.fx('click'); return;
      }
      ln.loop = true;
      showToast(`${LINE_NAMES[lineIdx]} Line loop completed!`);
      g.fx('clear');
      return;
    }
    // Backtracking last segment trims it!
    if (ln.stops.length >= 2 && ((stA.id === last && stB.id === ln.stops[ln.stops.length - 2]) || (stA.id === first && stB.id === ln.stops[1]))) {
      trimLine(lineIdx);
      return;
    }
    if (ln.stops.includes(stB.id) && ln.stops.includes(stA.id)) {
      showToast('Both stations are already on this line.'); g.fx('click'); return;
    }

    // Extend from end or start
    let addEnd = false, addStart = false;
    if (stA.id === last && !ln.stops.includes(stB.id)) addEnd = true;
    else if (stA.id === first && !ln.stops.includes(stB.id)) addStart = true;
    else if (stB.id === last && !ln.stops.includes(stA.id)) { const tmp = stA; stA = stB; stB = tmp; addEnd = true; }
    else if (stB.id === first && !ln.stops.includes(stA.id)) { const tmp = stA; stA = stB; stB = tmp; addStart = true; }
    else {
      // Convenience: append stB to the end of active line if dragging from any connected end or single click
      showToast('Drag from an endpoint of the active line!'); g.fx('click'); return;
    }

    if (crossesRiver(stA.x, stA.y, stB.x, stB.y) && freeBridges <= 0) {
      showToast('No Bridges left! Earn more on Monday or Trim a river track.'); g.fx('click'); return;
    }
    ln.loop = false;
    if (addEnd) ln.stops.push(stB.id);
    else if (addStart) { ln.stops.unshift(stB.id); for (const tr of ln.trains) tr.seg++; }
    if (ln.trains.length === 0) spawnTrainOn(ln);
    g.fx('tap');
  }

  function trimLine(lineIdx) {
    const ln = lines[lineIdx];
    if (ln.loop) { ln.loop = false; g.fx('click'); return; }
    if (ln.stops.length <= 2) { ln.stops = []; ln.trains = []; g.fx('click'); return; }
    ln.stops.pop();
    for (const tr of ln.trains) {
      tr.seg = clamp(tr.seg, 0, Math.max(0, ln.stops.length - 2));
    }
    g.fx('click');
  }

  function clearLine(lineIdx) {
    lines[lineIdx].stops = [];
    lines[lineIdx].loop = false;
    lines[lineIdx].trains = [];
    g.fx('click');
  }

  // Does line `ln` serve `shape`, or can a passenger reach `shape` via a 1-hop transfer on `ln`?
  function lineServesShape(ln, shape, allowTransfer = true) {
    const myStations = ln.stops.map(id => stations.find(s => s.id === id)).filter(Boolean);
    if (myStations.some(s => s.shape === shape)) return true;
    if (!allowTransfer) return false;
    for (const s of myStations) {
      for (const other of lines) {
        if (other === ln || !other.stops.includes(s.id)) continue;
        if (lineServesShape(other, shape, false)) return true;
      }
    }
    return false;
  }

  function openWeeklyDraft() {
    week++;
    if (week === 4) g.medal(1);
    if (week === 7) g.medal(2);
    const pool = [];
    if (unlockedLines < 4) pool.push({ id: 'line', title: `Unlock ${LINE_NAMES[unlockedLines]} Line`, sub: 'New color route + 1 Train' });
    pool.push({ id: 'train', title: '+1 Extra Train', sub: 'Deploys on active line' });
    pool.push({ id: 'carriage', title: '+4 Train Capacity', sub: 'All trains hold more riders' });
    pool.push({ id: 'bridges', title: '+2 River Bridges', sub: 'Cross water anywhere' });
    pendingDraft = shuffle(pool).slice(0, 2);
    if (unlockedLines < 4 && !pendingDraft.some(d => d.id === 'line') && week <= 4) {
      pendingDraft[0] = { id: 'line', title: `Unlock ${LINE_NAMES[unlockedLines]} Line`, sub: 'New color route + 1 Train' };
    }
    g.fx('clear');
    playChord(g, [60, 64, 67, 72], 0.22);
  }

  function applyDraft(idx) {
    if (!pendingDraft || !pendingDraft[idx]) return;
    const ch = pendingDraft[idx];
    if (ch.id === 'line' && unlockedLines < 4) {
      activeLine = unlockedLines;
      unlockedLines++;
      showToast(`${LINE_NAMES[activeLine]} Line unlocked!`);
    } else if (ch.id === 'train') {
      const targetLn = lines[activeLine].stops.length >= 2 ? lines[activeLine] : lines.find(l => l.stops.length >= 2);
      if (targetLn) spawnTrainOn(targetLn);
      showToast('Extra Train deployed!');
    } else if (ch.id === 'carriage') {
      extraCap += 4;
      showToast(`All trains now hold ${6 + extraCap} passengers!`);
    } else if (ch.id === 'bridges') {
      bridges += 2;
      showToast('+2 Bridges added!');
    }
    pendingDraft = null;
    addScore(120);
    g.fx('score');
  }

  function drawShape(shape, x, y, r, fill, stroke, lw = 2.6) {
    c.beginPath();
    if (shape === 0) c.arc(x, y, r, 0, Math.PI * 2);
    else if (shape === 1) {
      c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.1, y + r * 0.9); c.lineTo(x - r * 1.1, y + r * 0.9); c.closePath();
    } else if (shape === 2) {
      c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
    } else {
      c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.15, y); c.lineTo(x, y + r * 1.15); c.lineTo(x - r * 1.15, y); c.closePath();
    }
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  // Initial 3 iconic stations (Circle, Triangle, Square) with starter Red line
  const s0 = addStation(0, 230, 180);
  const s1 = addStation(1, 470, 155);
  const s2 = addStation(2, 650, 360);
  const s3 = addStation(0, 290, 375);
  connectStations(0, s0, s1);
  connectStations(0, s1, s2);

  function stepSim(dt) {
    if (paused || pendingDraft || ended) return;
    weekProg += dt / 26;
    if (weekProg >= 1) {
      weekProg -= 1;
      openWeeklyDraft();
      return;
    }

    spawnStationT -= dt;
    if (spawnStationT <= 0) {
      spawnStationT = mega ? 10 : 12.5;
      spawnRandomStation();
    }

    spawnPaxT -= dt;
    if (spawnPaxT <= 0) {
      spawnPaxT = Math.max(0.7, (mega ? 2.1 : 2.5) - week * 0.22);
      const src = pick(stations);
      const otherShapes = [...new Set(stations.map(s => s.shape).filter(sh => sh !== src.shape))];
      if (otherShapes.length) src.wait.push(pick(otherShapes));
    }

    // Overcrowding clocks
    for (const st of stations) {
      if (st.wait.length > 6) {
        st.crowd += dt / 15;
        if (st.crowd >= 1 && !ended) {
          ended = true;
          g.fx('boom'); g.shake(6);
          g.over('Station Overcrowded!', `Moved ${delivered} passengers through Week ${week}`);
          return;
        }
      } else {
        st.crowd = Math.max(0, st.crowd - dt * 0.22);
      }
    }

    // Move Trains & board/disembark passengers
    const cap = 6 + extraCap;
    for (const ln of lines) {
      const n = ln.stops.length;
      if (n < 2) continue;
      const segCount = ln.loop ? n : n - 1;
      for (const tr of ln.trains) {
        if (tr.dwell > 0) { tr.dwell -= dt; continue; }
        tr.seg = clamp(tr.seg, 0, segCount - 1);
        const aId = ln.stops[tr.seg];
        const bId = ln.stops[(tr.seg + 1) % n];
        const stA = stations.find(s => s.id === aId);
        const stB = stations.find(s => s.id === bId);
        if (!stA || !stB) continue;
        const segLen = Math.max(40, dist(stA.x, stA.y, stB.x, stB.y));
        const spd = 118;
        tr.t += (spd / segLen) * dt * tr.dir;
        let arrivedSt = null;
        if (tr.t >= 1) {
          arrivedSt = stB;
          if (ln.loop) { tr.seg = (tr.seg + 1) % n; tr.t = 0; }
          else if (tr.seg < segCount - 1) { tr.seg++; tr.t = 0; }
          else { tr.t = 1; tr.dir = -1; }
        } else if (tr.t <= 0) {
          arrivedSt = stA;
          if (ln.loop) { tr.seg = (tr.seg - 1 + n) % n; tr.t = 1; }
          else if (tr.seg > 0) { tr.seg--; tr.t = 1; }
          else { tr.t = 0; tr.dir = 1; }
        }
        tr.x = lerp(stA.x, stB.x, tr.t);
        tr.y = lerp(stA.y, stB.y, tr.t);
        tr.ang = Math.atan2((stB.y - stA.y) * tr.dir, (stB.x - stA.x) * tr.dir);

        if (arrivedSt) {
          let changed = false;
          // Disembark matching destination OR transfer
          for (let i = tr.pax.length - 1; i >= 0; i--) {
            const want = tr.pax[i];
            if (want === arrivedSt.shape) {
              tr.pax.splice(i, 1);
              delivered++;
              addScore(15);
              if (delivered === 40) g.medal(0);
              if (delivered === 120) g.medal(1);
              if (delivered === 250) g.medal(2);
              g.burst(arrivedSt.x, arrivedSt.y, ln.col, 4);
              const chimeScale = [60, 62, 64, 67, 69, 72, 74, 76];
              g.note?.(chimeScale[(arrivedSt.shape * 2 + ln.id) % chimeScale.length], 0.16, 'sine', 0.16);
              g.fx('tap');
              changed = true;
            } else if (!lineServesShape(ln, want, false)) {
              // Drop at transfer station if another line serves it!
              const otherServes = lines.some(o => o !== ln && o.stops.includes(arrivedSt.id) && lineServesShape(o, want, false));
              if (otherServes && arrivedSt.wait.length < 9) {
                tr.pax.splice(i, 1);
                arrivedSt.wait.push(want);
                changed = true;
              }
            }
          }
          // Board waiting passengers
          for (let i = arrivedSt.wait.length - 1; i >= 0 && tr.pax.length < cap; i--) {
            const want = arrivedSt.wait[i];
            if (lineServesShape(ln, want, true)) {
              tr.pax.push(want);
              arrivedSt.wait.splice(i, 1);
              changed = true;
            }
          }
          if (changed) tr.dwell = 0.24;
        }
      }
    }
  }

  return {
    update(dt) {
      time += dt;
      if (toastT > 0) toastT -= dt;
      for (let s = 0; s < speed; s++) stepSim(dt);
    },
    draw() {
      // Minimalist Warm Paper Blueprint Canvas
      c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 960, 540);
      c.strokeStyle = 'rgba(30,41,59,0.05)'; c.lineWidth = 1;
      for (let x = 0; x < 960; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke(); }
      for (let y = 0; y < 540; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }

      // Winding River
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      for (let x = -20; x <= 980; x += 20) {
        const y = riverY(x);
        x === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = '#92cbe0'; c.lineWidth = 52; c.stroke();
      c.strokeStyle = '#b4dfee'; c.lineWidth = 42; c.stroke();
      if (mega) {
        c.beginPath();
        for (let y = -20; y <= 560; y += 20) {
          const x = riverX2(y);
          y === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.strokeStyle = '#92cbe0'; c.lineWidth = 42; c.stroke();
        c.strokeStyle = '#b4dfee'; c.lineWidth = 34; c.stroke();
      }
      c.restore();

      // Draw Subway Lines + Bridges
      c.lineCap = 'round'; c.lineJoin = 'round';
      lines.forEach((ln, li) => {
        if (ln.stops.length < 2) return;
        const off = (li - 1.5) * 3.5;
        const pts = ln.stops.map(id => stations.find(s => s.id === id)).filter(Boolean);
        if (ln.loop) pts.push(pts[0]);
        // Bridges highlight first
        for (let i = 0; i < pts.length - 1; i++) {
          if (crossesRiver(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y)) {
            c.strokeStyle = '#ffffff'; c.lineWidth = 14;
            c.beginPath(); c.moveTo(pts[i].x + off, pts[i].y + off); c.lineTo(pts[i + 1].x + off, pts[i + 1].y + off); c.stroke();
          }
        }
        c.strokeStyle = ln.col; c.lineWidth = 7.5;
        c.beginPath();
        pts.forEach((p, idx) => idx ? c.lineTo(p.x + off, p.y + off) : c.moveTo(p.x + off, p.y + off));
        c.stroke();
      });

      // Live Drag / Click-Connect Preview Line
      const fromSt = dragFrom || clickFrom;
      if (fromSt) {
        const freeB = bridges - countBridgesUsed();
        const blocked = crossesRiver(fromSt.x, fromSt.y, mx, my) && freeB <= 0;
        c.save();
        c.strokeStyle = blocked ? '#ef4444' : LINE_COLS[activeLine];
        c.lineWidth = 6; c.setLineDash([10, 8]);
        c.beginPath(); c.moveTo(fromSt.x, fromSt.y); c.lineTo(mx, my); c.stroke();
        c.restore();
      }

      // Draw Trains with seated passenger pips!
      for (const ln of lines) {
        for (const tr of ln.trains) {
          if (!tr.x && !tr.y) continue;
          c.save(); c.translate(tr.x, tr.y); c.rotate(tr.ang);
          rr(c, -19, -9, 38, 18, 5, ln.col, '#ffffff', 2);
          tr.pax.forEach((sh, pi) => {
            const px = -12 + (pi % 4) * 8, py = pi < 4 ? -3 : 4;
            drawShape(sh, px, py, 2.5, '#ffffff', null);
          });
          c.restore();
        }
      }

      // Pulsing halos on active line's extendable endpoints!
      const actLn = lines[activeLine];
      if (actLn && !actLn.loop && actLn.stops.length >= 2) {
        for (const eid of [actLn.stops[0], actLn.stops[actLn.stops.length - 1]]) {
          const est = stations.find(s => s.id === eid);
          if (est) {
            c.strokeStyle = actLn.col; c.lineWidth = 2.2;
            c.beginPath(); c.arc(est.x, est.y, 19 + Math.sin(time * 5) * 2.5, 0, Math.PI * 2); c.stroke();
          }
        }
      }

      // Draw Stations, Overcrowding Rings & Waiting Passengers
      let hoverSt = null;
      for (const st of stations) {
        if (dist(mx, my, st.x, st.y) < 22) hoverSt = st;
        if (st.crowd > 0.01) {
          c.strokeStyle = 'rgba(225,29,72,0.25)'; c.lineWidth = 5;
          c.beginPath(); c.arc(st.x, st.y, 26, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = '#e11d48'; c.lineWidth = 5;
          c.beginPath(); c.arc(st.x, st.y, 26, -Math.PI / 2, -Math.PI / 2 + st.crowd * Math.PI * 2); c.stroke();
        }
        drawShape(st.shape, st.x, st.y, 13, '#ffffff', '#1e293b', 3.4);
        // Waiting passenger icons
        st.wait.forEach((sh, pi) => {
          const px = st.x + 22 + (pi % 5) * 10, py = st.y - 6 + Math.floor(pi / 5) * 11;
          drawShape(sh, px, py, 3.6, '#1e293b', null);
        });
      }
      if (hoverSt && !pendingDraft) {
        const shName = ['Circle Hub', 'Triangle Station', 'Square Downtown', 'Diamond Landmark'][hoverSt.shape];
        const srv = lines.filter(l => l.stops.includes(hoverSt.id)).map(l => LINE_NAMES[l.id]).join(', ') || 'Unconnected';
        drawTooltip(c, mx, my, shName, [
          `Waiting: ${hoverSt.wait.length} riders${hoverSt.crowd > 0.05 ? ` · Crowd ${Math.round(hoverSt.crowd * 100)}%` : ''}`,
          `Lines: ${srv}`
        ], LINE_COLS[activeLine]);
      }

      // Top Minimalist HUD
      rr(c, 16, 10, 928, 44, 10, 'rgba(255,255,255,0.92)', 'rgba(15,23,42,0.14)', 1.4);
      txt(c, `METRO LINES`, 32, 32, 15, '#0f172a', 'left', 900);
      txt(c, `Riders: ${delivered}`, 195, 32, 14, '#2563eb', 'left', 800);
      const freeB = Math.max(0, bridges - countBridgesUsed());
      txt(c, `Bridges: ${freeB}/${bridges}`, 345, 32, 14, freeB > 0 ? '#0f172a' : '#e11d48', 'left', 800);
      txt(c, `Cap: ${6 + extraCap}/train`, 505, 32, 13, '#475569', 'left', 700);
      const dayIdx = clamp(Math.floor(weekProg * 7), 0, 6);
      txt(c, `WK ${week} · ${DAYS[dayIdx]}`, 675, 32, 14, '#0f172a', 'left', 900);
      // Weekly circular clock
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 4;
      c.beginPath(); c.arc(786, 32, 13, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#2563eb'; c.lineWidth = 4;
      c.beginPath(); c.arc(786, 32, 13, -Math.PI / 2, -Math.PI / 2 + weekProg * Math.PI * 2); c.stroke();

      drawBtn(c, 816, 17, 56, 30, paused ? '▶' : '⏸', { active: paused, accent: '#f59e0b', size: 13 });
      drawBtn(c, 878, 17, 56, 30, `${speed}×`, { active: speed === 2, accent: '#2563eb', size: 13 });

      // Bottom Line Selector Bar
      rr(c, 16, 476, 928, 54, 12, 'rgba(255,255,255,0.94)', 'rgba(15,23,42,0.14)', 1.4);
      for (let i = 0; i < 4; i++) {
        const bx = 28 + i * 150, by = 485, bw = 140, bh = 36;
        const locked = i >= unlockedLines;
        const on = activeLine === i;
        rr(c, bx, by, bw, bh, 9, locked ? '#e2e8f0' : on ? LINE_COLS[i] : '#f8fafc', locked ? '#cbd5e1' : LINE_COLS[i], on ? 2.6 : 1.6);
        txt(c, locked ? `🔒 Line ${i + 1}` : `${i + 1} · ${LINE_NAMES[i]} (${lines[i].trains.length}🚆)`, bx + bw / 2, by + bh / 2 + 1, 12, locked ? '#94a3b8' : on ? '#ffffff' : '#0f172a', 'center', 800);
      }
      drawBtn(c, 646, 485, 138, 36, 'Z · Trim End', { accent: '#64748b', hover: inRect(mx, my, 646, 485, 138, 36), size: 12 });
      drawBtn(c, 794, 485, 138, 36, 'C · Clear Line', { accent: '#e11d48', hover: inRect(mx, my, 794, 485, 138, 36), size: 12 });

      if (toastT > 0) {
        c.save(); c.globalAlpha = Math.min(1, toastT);
        rr(c, 220, 62, 520, 32, 9, 'rgba(15,23,42,0.88)', 'rgba(255,255,255,0.18)', 1.2);
        txt(c, toastMsg, 480, 79, 13, '#f8fafc', 'center', 700);
        c.restore();
      }

      // Weekly Upgrade Modal
      if (pendingDraft) {
        c.fillStyle = 'rgba(15,23,42,0.52)'; c.fillRect(0, 0, 960, 540);
        rr(c, 210, 142, 540, 240, 16, '#ffffff', '#0f172a', 2.4);
        txt(c, `WEEK ${week} TRANSIT GRANT`, 480, 182, 22, '#0f172a', 'center', 900);
        txt(c, 'Choose 1 network upgrade to expand your metro:', 480, 210, 13, '#475569', 'center', 700);
        pendingDraft.forEach((opt, i) => {
          const bx = 240 + i * 250, by = 240, bw = 230, bh = 110;
          const hov = inRect(mx, my, bx, by, bw, bh);
          rr(c, bx, by, bw, bh, 12, hov ? '#eff6ff' : '#f8fafc', hov ? '#2563eb' : '#cbd5e1', hov ? 2.6 : 1.6);
          txt(c, `KEY ${i + 1}`, bx + bw / 2, by + 24, 11, '#2563eb', 'center', 900);
          txt(c, opt.title, bx + bw / 2, by + 55, 16, '#0f172a', 'center', 900);
          txt(c, opt.sub, bx + bw / 2, by + 82, 12, '#64748b', 'center', 700);
        });
      }
    },
    key(code) {
      if (ended) return;
      if (pendingDraft) {
        if (code === 'Digit1') applyDraft(0);
        else if (code === 'Digit2') applyDraft(1);
        return;
      }
      if (/^Digit[1-4]$/.test(code)) {
        const idx = Number(code.slice(-1)) - 1;
        if (idx < unlockedLines) { activeLine = idx; g.fx('click'); }
      } else if (code === 'KeyZ') trimLine(activeLine);
      else if (code === 'KeyC') clearLine(activeLine);
      else if (code === 'Space') { paused = !paused; g.fx('click'); }
      else if (code === 'KeyF') { speed = speed === 1 ? 2 : 1; g.fx('click'); }
    },
    pointer(type, x, y, button) {
      mx = x; my = y;
      if (ended) return;
      if (pendingDraft) {
        if (type === 'down') {
          for (let i = 0; i < pendingDraft.length; i++) {
            if (inRect(x, y, 240 + i * 250, 240, 230, 110)) { applyDraft(i); return; }
          }
        }
        return;
      }
      if (type === 'down') {
        if (button === 2) { trimLine(activeLine); dragFrom = null; clickFrom = null; return; }
        // Top speed / pause buttons
        if (inRect(x, y, 816, 17, 56, 30)) { paused = !paused; g.fx('click'); return; }
        if (inRect(x, y, 878, 17, 56, 30)) { speed = speed === 1 ? 2 : 1; g.fx('click'); return; }
        // Bottom line selector & trim/clear
        for (let i = 0; i < 4; i++) {
          if (inRect(x, y, 28 + i * 150, 485, 140, 36)) {
            if (i < unlockedLines) { activeLine = i; clickFrom = null; g.fx('click'); }
            return;
          }
        }
        if (inRect(x, y, 646, 485, 138, 36)) { trimLine(activeLine); clickFrom = null; return; }
        if (inRect(x, y, 794, 485, 138, 36)) { clearLine(activeLine); clickFrom = null; return; }

        const hitSt = stations.find(s => dist(x, y, s.x, s.y) < 26);
        if (hitSt) {
          if (clickFrom && clickFrom !== hitSt) {
            connectStations(activeLine, clickFrom, hitSt);
            clickFrom = null;
            return;
          }
          dragFrom = hitSt; g.fx('click');
        } else {
          clickFrom = null;
        }
      } else if (type === 'up') {
        if (dragFrom) {
          const hitSt = stations.find(s => dist(x, y, s.x, s.y) < 30);
          if (hitSt && hitSt !== dragFrom) {
            connectStations(activeLine, dragFrom, hitSt);
            clickFrom = null;
          } else if (hitSt === dragFrom) {
            clickFrom = dragFrom;
          }
          dragFrom = null;
        }
      }
    }
  };
}

registerGame({
  id: 'metro',
  title: 'Metro Lines',
  cat: 'Strategy',
  counterpart: 'Mini Metro',
  create: createMetro,
  description: 'Design an expanding minimalist subway map across a winding river! Drag colored metro lines between shaped stations before overcrowding strikes.',
  guide: 'Drag station -> station|Connect track,1–4|Select line color,Z / Right-click|Trim end,C|Clear line,Space|Pause,F|2× Speed',
  modes: ['River City', 'Mega Grid'],
  modeDetails: [
    'Classic winding river transit challenge — connect Circle, Triangle, Square, and Diamond hubs.',
    'Mega Grid: twin river channels and faster commuter surges for master transit planners!'
  ],
  mastery: [
    'Alternate station shapes along each line (Circle-Triangle-Square) and close busy lines into loops.',
    'Deliver 40 Passengers',
    'Deliver 120 Passengers or reach Week 4',
    'Deliver 250 Passengers or reach Week 7'
  ],
  playTips: 'Pause with Space anytime to redesign your tracks cleanly! Passengers automatically transfer between intersecting colored lines, so give rare Square and Diamond hubs multi-line access and save River Bridges for key cross-river corridors.',
  aliases: 'metro lines mini metro subway transit train map puzzle strategy bridges loop passengers',
  soundBank: 10,
  controller: ['Space', 'KeyF', 'KeyZ', 'KeyC', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    const { c, rect, path, line, ell, dot, grad, sky, place, float, rr } = h;
    sky('#f4f1ea', '#ede9de', '#e5e0d3');
    // Subtle blueprint grid
    for (let x = 0; x < 600; x += 30) line(x, 0, x, 320, '#0f172a0d', 1);
    for (let y = 0; y < 320; y += 30) line(0, y, 600, y, '#0f172a0d', 1);
    // Sweeping turquoise river
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, 210); c.bezierCurveTo(180, 140, 380, 290, 620, 170);
    c.strokeStyle = '#92cbe0'; c.lineWidth = 64; c.stroke();
    c.strokeStyle = '#bce3f1'; c.lineWidth = 52; c.stroke();
    // Bold metro tracks (Red, Blue, Amber, Green)
    line(70, 96, 220, 96, '#e11d48', 11);
    line(220, 96, 360, 218, '#e11d48', 11);
    line(360, 218, 520, 218, '#e11d48', 11);
    line(110, 260, 285, 165, '#2563eb', 11);
    line(285, 165, 455, 86, '#2563eb', 11);
    line(220, 96, 285, 165, '#d97706', 10);
    line(285, 165, 360, 218, '#d97706', 10);
    // Sleek pill-shaped trains gliding
    place(165 + float * 10, 96, 1, 0, () => { rr(c, -22, -10, 44, 20, 6, '#e11d48', '#fff', 2.4); });
    place(372 - float * 8, 125 + float * 4, 1, -0.42, () => { rr(c, -22, -10, 44, 20, 6, '#2563eb', '#fff', 2.4); });
    // Iconic White/Black geometric stations (Circle, Triangle, Square, Diamond)
    dot(70, 96, 18, '#1e293b'); dot(70, 96, 12, '#ffffff');
    dot(285, 165, 19, '#1e293b'); dot(285, 165, 13, '#ffffff');
    rr(c, 344, 202, 32, 32, 3, '#ffffff', '#1e293b', 5);
    path([220, 74, 240, 110, 200, 110], '#1e293b');
    path([220, 84, 232, 105, 208, 105], '#ffffff');
    path([455, 65, 476, 86, 455, 107, 434, 86], '#1e293b');
    path([455, 73, 468, 86, 455, 99, 442, 86], '#ffffff');
  }
});

// ============================================================================
// 8. tribes — Tribe Empires (Polytopia)
// ============================================================================
function createTribes(g) {
  const c = g.ctx;
  const iso = isoKit(c);
  const blitz = g.mode === 1;
  const N = 8, TW = 70, TH = 35, OX = 356, OY = 118;

  const TRIBE_COLS = ['#2563eb', '#dc2626', '#d97706', '#16a34a'];
  const TRIBE_NAMES = ['Imperius', 'Xin-Xi', 'Oumaji', 'Hoodrick'];

  const TECHS = [
    { id: 'org', name: 'Organization', cost: 5, desc: 'Fruit + Defender' },
    { id: 'hunt', name: 'Hunting', cost: 4, desc: 'Harvest Game' },
    { id: 'ride', name: 'Riding', cost: 5, desc: 'Train Riders (Mv 2)' },
    { id: 'arch', name: 'Archery', cost: 5, desc: 'Train Archers (Rng 2)' },
    { id: 'smith', name: 'Smithing', cost: 7, desc: 'Ore Mine + Swordsman' },
    { id: 'chiv', name: 'Chivalry', cost: 8, desc: 'Train Knights (Persist!)' },
    { id: 'math', name: 'Mathematics', cost: 8, desc: 'Catapult (Rng 3 Siege)' }
  ];

  const UNITS = {
    war:  { name: 'Warrior', cost: 2, hp: 10, atk: 4, def: 2, mv: 1, rng: 1, tech: null, short: 'W' },
    def:  { name: 'Defender', cost: 3, hp: 15, atk: 2, def: 4, mv: 1, rng: 1, tech: 'org', short: 'D' },
    rid:  { name: 'Rider', cost: 3, hp: 10, atk: 4, def: 1, mv: 2, rng: 1, tech: 'ride', short: 'R' },
    arc:  { name: 'Archer', cost: 3, hp: 10, atk: 4, def: 1, mv: 1, rng: 2, tech: 'arch', short: 'A' },
    swd:  { name: 'Swordsman', cost: 5, hp: 15, atk: 6, def: 3, mv: 1, rng: 1, tech: 'smith', short: 'S' },
    kni:  { name: 'Knight', cost: 7, hp: 12, atk: 7, def: 1, mv: 3, rng: 1, tech: 'chiv', persist: true, short: 'K' },
    cat:  { name: 'Catapult', cost: 8, hp: 10, atk: 9, def: 0, mv: 1, rng: 3, tech: 'math', short: 'C' }
  };
  const TRAIN_LIST = ['war', 'def', 'rid', 'arc', 'swd', 'kni', 'cat'];

  let grid = [], cities = [], units = [], stars = [6, 5, 5, 5];
  let unlocked = [new Set(['org']), new Set(['org']), new Set(['org']), new Set(['org'])];
  let turn = 1, maxTurns = blitz ? 15 : 999, ended = false, time = 0;
  let totalScore = 0, selTile = null, selUnit = null, techOpen = false;
  let hover = null, mx = 0, my = 0, msg = 'Explore clouds, harvest Fruit, train troops, and conquer rival capitals!';
  let capitalsTaken = 0, villagesTaken = 0, fxItems = [];

  const gridToIso = (gx, gy) => ({ x: OX + (gx - gy) * (TW / 2), y: OY + (gx + gy) * (TH / 2) });
  function isoToGrid(sx, sy) {
    const dx = sx - OX, dy = sy - OY;
    const gx = Math.floor((dx / (TW / 2) + dy / (TH / 2)) / 2 + 0.5);
    const gy = Math.floor((dy / (TH / 2) - dx / (TW / 2)) / 2 + 0.5);
    return (gx >= 0 && gx < N && gy >= 0 && gy < N) ? { x: gx, y: gy } : null;
  }
  const unitAt = (x, y) => units.find(u => u.hp > 0 && u.x === x && u.y === y);
  const cityAt = (x, y) => cities.find(ct => ct.x === x && ct.y === y);

  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }

  function reveal(cx, cy, rad = 1) {
    let newly = 0;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && nx < N && ny >= 0 && ny < N && !grid[ny][nx].seen) {
        grid[ny][nx].seen = true;
        newly++;
      }
    }
    if (newly) addScore(newly * 12);
  }

  function genMap() {
    grid = [];
    for (let y = 0; y < N; y++) {
      const row = [];
      for (let x = 0; x < N; x++) {
        const r = gameRoll();
        let terrain = 'grass', res = null;
        if (r < 0.28) { terrain = 'forest'; if (gameRoll() < 0.55) res = 'game'; }
        else if (r < 0.44) { terrain = 'mountain'; if (gameRoll() < 0.6) res = 'ore'; }
        else { if (gameRoll() < 0.5) res = 'fruit'; }
        row.push({ terrain, res, seen: false, owner: -1 });
      }
      grid.push(row);
    }

    const capSpots = [[1, 6], [6, 1], [1, 1], [6, 6]];
    cities = []; units = [];
    capSpots.forEach(([cx, cy], ti) => {
      grid[cy][cx].terrain = 'grass'; grid[cy][cx].res = null;
      cities.push({ x: cx, y: cy, owner: ti, level: 1, pop: 0, isCap: true, name: TRIBE_NAMES[ti] });
      // Ensure harvestable fruit near every capital!
      const fx = clamp(cx + (cx < 4 ? 1 : -1), 0, N - 1);
      grid[cy][fx].terrain = 'grass'; grid[cy][fx].res = 'fruit';
      units.push({ id: ti + 1, owner: ti, type: 'war', x: cx, y: cy, hp: 10, maxHp: 10, moved: false, attacked: false });
    });

    // Place 4 neutral Villages in mid-map
    for (const [vx, vy] of [[3, 4], [4, 3], [3, 1], [4, 6]]) {
      grid[vy][vx].terrain = 'grass'; grid[vy][vx].res = null;
      cities.push({ x: vx, y: vy, owner: -1, level: 1, pop: 0, isCap: false, name: 'Village' });
    }
    reveal(1, 6, 2);
  }

  function cityForTile(x, y, owner) {
    return cities.find(ct => ct.owner === owner && Math.max(Math.abs(ct.x - x), Math.abs(ct.y - y)) <= 1);
  }

  function starIncome(owner) {
    return cities.filter(ct => ct.owner === owner).reduce((s, ct) => s + ct.level + (ct.isCap ? 1 : 0), 0);
  }

  function harvestTile(x, y) {
    const tl = grid[y][x];
    const ct = cityForTile(x, y, 0);
    if (!tl.res || !ct) return false;
    const req = tl.res === 'fruit' ? { tech: 'org', cost: 2, pop: 1 }
      : tl.res === 'game' ? { tech: 'hunt', cost: 2, pop: 1 }
      : { tech: 'smith', cost: 4, pop: 2 };
    if (!unlocked[0].has(req.tech)) {
      msg = `Unlock ${TECHS.find(t => t.id === req.tech).name} in Tech Tree (T) first!`;
      g.fx('click'); return false;
    }
    if (stars[0] < req.cost) { msg = `Need ${req.cost}★ to harvest!`; g.fx('click'); return false; }
    stars[0] -= req.cost;
    tl.res = null;
    ct.pop += req.pop;
    const pos = gridToIso(x, y), cpos = gridToIso(ct.x, ct.y);
    for (let k = 0; k < 3; k++) {
      fxItems.push({ type: 'star', x1: pos.x + rand(-8, 8), y1: pos.y - 4, x2: cpos.x, y2: cpos.y - 16, ttl: 0.45 + k * 0.08, max: 0.45 + k * 0.08 });
    }
    g.burst(pos.x, pos.y, '#f5b841', 14);
    g.ring?.(pos.x, pos.y, '#fde047', 28);
    g.popup(pos.x, pos.y - 12, `+${req.pop} Pop ★`, '#fde047');
    playChord(g, [67, 71, 74], 0.16);
    g.fx('score');
    addScore(45);
    if (ct.pop >= ct.level + 1) {
      ct.pop -= (ct.level + 1);
      ct.level++;
      stars[0] += 3;
      g.popup(cpos.x, cpos.y - 24, `CITY LV ${ct.level}! (+3★)`, '#4ade80');
      g.burst(cpos.x, cpos.y, '#4ade80', 22);
      g.ring?.(cpos.x, cpos.y, '#4ade80', 48);
      g.flash?.('#4ade80', 0.14);
      playChord(g, [60, 64, 67, 72], 0.28);
      g.fx('clear');
      addScore(140);
      msg = `${ct.name} leveled up to Lv.${ct.level}! Income +1★/turn & +3★ bonus!`;
    } else {
      msg = `Harvested resource! ${ct.name} pop ${ct.pop}/${ct.level + 1}.`;
    }
    return true;
  }

  function trainUnit(ct, typeKey) {
    const db = UNITS[typeKey];
    if (unitAt(ct.x, ct.y)) { msg = 'Move the unit off this city before training!'; g.fx('click'); return false; }
    if (db.tech && !unlocked[ct.owner].has(db.tech)) return false;
    if (stars[ct.owner] < db.cost) { if (ct.owner === 0) msg = `Need ${db.cost}★!`; g.fx('click'); return false; }
    stars[ct.owner] -= db.cost;
    units.push({
      id: units.length + 1, owner: ct.owner, type: typeKey, x: ct.x, y: ct.y,
      hp: db.hp, maxHp: db.hp, moved: true, attacked: true
    });
    if (ct.owner === 0) {
      const pos = gridToIso(ct.x, ct.y);
      g.burst(pos.x, pos.y, TRIBE_COLS[0], 12);
      g.ring?.(pos.x, pos.y, TRIBE_COLS[0], 30);
      g.fx('score');
      addScore(30);
      msg = `Trained ${db.name} at ${ct.name}!`;
    }
    return true;
  }

  function unlockTech(techId) {
    const t = TECHS.find(x => x.id === techId);
    if (!t || unlocked[0].has(techId)) return;
    if (stars[0] < t.cost) { msg = `Need ${t.cost}★ for ${t.name}!`; g.fx('click'); return; }
    stars[0] -= t.cost;
    unlocked[0].add(techId);
    addScore(110);
    playChord(g, [62, 66, 69, 74], 0.25);
    g.flash?.('#a855f7', 0.12);
    g.fx('clear');
    msg = `Researched ${t.name}! (${t.desc})`;
    if (villagesTaken >= 1 && unlocked[0].size >= 3) g.medal(0);
  }

  function attackUnit(att, def) {
    const adb = UNITS[att.type], ddb = UNITS[def.type];
    const dmg = Math.max(2, Math.round(adb.atk * (0.65 + 0.35 * (att.hp / att.maxHp)) - ddb.def * 0.45 + 1.5));
    def.hp = Math.max(0, def.hp - dmg);
    const apos = gridToIso(att.x, att.y), dpos = gridToIso(def.x, def.y);
    fxItems.push({ type: 'shot', x1: apos.x, y1: apos.y - 12, x2: dpos.x, y2: dpos.y - 12, col: TRIBE_COLS[att.owner], heavy: adb.rng >= 3, ttl: 0.28, max: 0.28 });
    g.burst(dpos.x, dpos.y, TRIBE_COLS[att.owner], 16);
    g.ring?.(dpos.x, dpos.y, TRIBE_COLS[att.owner], adb.rng >= 3 ? 42 : 26);
    g.popup(dpos.x, dpos.y - 16, `-${dmg}`, '#f87171');
    g.hitstop?.(def.hp <= 0 ? 0.03 : 0.015);
    g.fx('hit');
    if (def.hp <= 0) {
      if (att.owner === 0) addScore(80);
      // Melee moves onto conquered square & Knights Persist!
      if (adb.rng === 1) {
        att.x = def.x; att.y = def.y;
        if (att.owner === 0) reveal(att.x, att.y, 1);
        checkCityCapture(att);
      }
      if (adb.persist) {
        att.attacked = false; att.moved = false;
        if (att.owner === 0) { g.popup(dpos.x, dpos.y - 34, 'PERSIST!', '#fde047'); msg = 'Knight Persist! Ready to strike again!'; }
      } else {
        att.attacked = true; att.moved = true;
      }
    } else {
      // Retaliation if adjacent
      const distTiles = Math.max(Math.abs(att.x - def.x), Math.abs(att.y - def.y));
      if (distTiles <= ddb.rng) {
        const rdmg = Math.max(1, Math.round(ddb.def * 1.15 * (def.hp / def.maxHp)));
        att.hp = Math.max(0, att.hp - rdmg);
        const apos = gridToIso(att.x, att.y);
        g.popup(apos.x, apos.y - 16, `-${rdmg}`, '#fb923c');
      }
      att.attacked = true; att.moved = true;
    }
    checkEndConditions();
  }

  function checkCityCapture(u) {
    const ct = cityAt(u.x, u.y);
    if (!ct || ct.owner === u.owner) return;
    const wasCap = ct.isCap && ct.owner !== -1;
    ct.owner = u.owner;
    const pos = gridToIso(ct.x, ct.y);
    g.burst(pos.x, pos.y, TRIBE_COLS[u.owner], 22);
    g.ring?.(pos.x, pos.y, TRIBE_COLS[u.owner], 36);
    if (u.owner === 0) {
      g.fx('medal');
      g.popup(pos.x, pos.y - 22, wasCap ? 'CAPITAL CONQUERED!' : 'VILLAGE CAPTURED!', '#fde047');
      addScore(wasCap ? 450 : 200);
      villagesTaken++;
      if (wasCap) { capitalsTaken++; g.medal(1); }
      if (villagesTaken >= 1 && unlocked[0].size >= 3) g.medal(0);
      msg = `Captured ${ct.name}! Income is now +${starIncome(0)}★/turn!`;
    }
    checkEndConditions();
  }

  function checkEndConditions() {
    if (ended) return;
    const myCities = cities.filter(ct => ct.owner === 0).length;
    if (myCities === 0) {
      ended = true;
      g.over('Empire Fallen', `Lost all cities on Turn ${turn}`);
      return;
    }
    const rivalCaps = cities.filter(ct => ct.isCap && ct.owner !== 0).length;
    if (rivalCaps === 0) {
      ended = true;
      g.medal(0); g.medal(1); g.medal(2);
      addScore(1000 + Math.max(0, 25 - turn) * 40);
      g.fx('medal');
      g.over('Tribe Domination!', `Conquered all 3 rival capitals in ${turn} turns!`);
    }
  }

  function endTurn() {
    if (ended) return;
    selUnit = null; techOpen = false;
    // Run rival AI tribes (1, 2, 3) cleanly
    for (let ti = 1; ti <= 3; ti++) {
      const myCities = cities.filter(ct => ct.owner === ti);
      if (!myCities.length) continue;
      stars[ti] += starIncome(ti);
      if (turn === 4 && stars[ti] >= 5) { stars[ti] -= 5; unlocked[ti].add('arch'); }
      if (turn === 7 && stars[ti] >= 5) { stars[ti] -= 5; unlocked[ti].add('ride'); }
      // Train at empty cities
      for (const ct of myCities) {
        if (!unitAt(ct.x, ct.y) && stars[ti] >= 2) {
          const tp = unlocked[ti].has('arch') && stars[ti] >= 3 && gameRoll() < 0.45 ? 'arc'
            : unlocked[ti].has('ride') && stars[ti] >= 3 && gameRoll() < 0.45 ? 'rid' : 'war';
          trainUnit(ct, tp);
        }
      }
      // Move & attack AI units
      for (const u of units) {
        if (u.hp <= 0 || u.owner !== ti) continue;
        const db = UNITS[u.type];
        // Attack any enemy in range first
        const foe = units.find(f => f.hp > 0 && f.owner !== ti && Math.max(Math.abs(f.x - u.x), Math.abs(f.y - u.y)) <= db.rng);
        if (foe) { attackUnit(u, foe); continue; }
        // Otherwise step toward nearest unowned city or enemy
        const goals = [...cities.filter(ct => ct.owner !== ti), ...units.filter(f => f.hp > 0 && f.owner !== ti)];
        if (goals.length) {
          goals.sort((a, b) => dist(u.x, u.y, a.x, a.y) - dist(u.x, u.y, b.x, b.y));
          const goal = goals[0];
          const nx = clamp(u.x + Math.sign(goal.x - u.x), 0, N - 1);
          const ny = clamp(u.y + Math.sign(goal.y - u.y), 0, N - 1);
          if (!unitAt(nx, ny)) { u.x = nx; u.y = ny; checkCityCapture(u); }
        }
      }
    }

    if (ended) return;
    turn++;
    if (blitz && turn > maxTurns) {
      ended = true;
      const bonus = cities.filter(ct => ct.owner === 0).length * 250 + unlocked[0].size * 150;
      addScore(bonus);
      if (totalScore >= 3000) g.medal(2);
      if (totalScore >= 1800) g.medal(1);
      g.medal(0);
      g.fx('medal');
      g.over('15-Turn Blitz Complete!', `Imperius Empire scored ${totalScore.toLocaleString()} pts`);
      return;
    }
    const inc = starIncome(0);
    stars[0] += inc;
    for (const u of units) {
      if (u.hp > 0 && u.owner === 0) {
        if (!u.moved && !u.attacked && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + 2);
        u.moved = false; u.attacked = false;
      }
    }
    msg = `Turn ${turn}${blitz ? '/' + maxTurns : ''} — Collected +${inc}★ (${stars[0]}★ total)!`;
    g.fx('clear');
  }

  function clickGrid(gx, gy) {
    if (ended || techOpen) return;
    if (!grid[gy][gx].seen) { msg = 'Move a unit nearby to clear the clouds!'; g.fx('click'); return; }
    const occ = unitAt(gx, gy);

    // If a player unit is selected:
    if (selUnit && selUnit.hp > 0) {
      const db = UNITS[selUnit.type];
      const cheb = Math.max(Math.abs(gx - selUnit.x), Math.abs(gy - selUnit.y));
      // Attack enemy in range
      if (!selUnit.attacked && occ && occ.owner !== 0 && cheb <= db.rng) {
        attackUnit(selUnit, occ);
        selUnit = null;
        return;
      }
      // Move to empty reachable tile
      if (!selUnit.moved && !occ && cheb >= 1 && cheb <= db.mv) {
        selUnit.x = gx; selUnit.y = gy; selUnit.moved = true;
        reveal(gx, gy, 1);
        g.fx('tap');
        checkCityCapture(selUnit);
        selTile = { x: gx, y: gy };
        return;
      }
    }

    selTile = { x: gx, y: gy };
    if (occ && occ.owner === 0) {
      selUnit = occ;
      msg = `${UNITS[occ.type].name} (${occ.hp}/${occ.maxHp} HP) — Move ${UNITS[occ.type].mv}, Range ${UNITS[occ.type].rng}.`;
      g.fx('click');
    } else {
      selUnit = null;
      if (grid[gy][gx].res && cityForTile(gx, gy, 0)) {
        harvestTile(gx, gy);
      } else {
        g.fx('click');
      }
    }
  }

  genMap();

  return {
    update(dt) {
      time += dt;
      for (let i = fxItems.length - 1; i >= 0; i--) {
        fxItems[i].ttl -= dt;
        if (fxItems[i].ttl <= 0) fxItems.splice(i, 1);
      }
    },
    draw() {
      // Crisp sky-ocean isometric backdrop
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#0ea5e9'); bg.addColorStop(0.55, '#0369a1'); bg.addColorStop(1, '#0c4a6e');
      c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

      // Top HUD bar
      rr(c, 12, 8, 936, 42, 10, 'rgba(10,18,34,0.92)', 'rgba(255,255,255,0.16)', 1.2);
      txt(c, `TRIBE EMPIRES`, 26, 29, 15, '#f5b841', 'left', 900);
      txt(c, blitz ? `Turn ${turn}/${maxTurns}` : `Turn ${turn}`, 195, 29, 14, '#e2e8f0', 'left', 800);
      txt(c, `★ ${stars[0]} (+${starIncome(0)}/t)`, 315, 29, 15, '#fde047', 'left', 900);
      const myC = cities.filter(ct => ct.owner === 0).length;
      const rivC = cities.filter(ct => ct.isCap && ct.owner !== 0).length;
      txt(c, `Cities: ${myC} · Rival Capitals Left: ${rivC}`, 470, 29, 13, '#bae6fd', 'left', 700);
      txt(c, `Techs: ${unlocked[0].size}/${TECHS.length}`, 775, 29, 13, '#c084fc', 'left', 800);

      // Draw Isometric 8×8 World (back-to-front by x+y)
      for (let sum = 0; sum <= (N - 1) * 2; sum++) {
        for (let x = 0; x < N; x++) {
          const y = sum - x;
          if (y < 0 || y >= N) continue;
          const tl = grid[y][x];
          const p = gridToIso(x, y);
          if (!tl.seen) {
            // Fluffy isometric clouds (Fog of War!)
            iso.isoCube(p.x, p.y - 6, TW, TH, 12, '#f1f5f9', '#cbd5e1', '#94a3b8', 'rgba(255,255,255,0.4)');
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(p.x - 10, p.y - 10, 12, 0, Math.PI * 2); c.arc(p.x + 8, p.y - 12, 13, 0, Math.PI * 2); c.arc(p.x, p.y - 4, 11, 0, Math.PI * 2); c.fill();
            continue;
          }
          const topCol = tl.terrain === 'mountain' ? '#78716c' : tl.terrain === 'forest' ? '#4d7c0f' : '#65a30d';
          const leftCol = '#5c4033', rightCol = '#3f2a20';
          iso.isoCube(p.x, p.y, TW, TH, 13, topCol, leftCol, rightCol, 'rgba(15,23,42,0.22)');

          // Territory border tint if adjacent to an owned city
          const ownCity = cities.find(ct => ct.owner >= 0 && Math.max(Math.abs(ct.x - x), Math.abs(ct.y - y)) <= 1);
          if (ownCity) iso.isoTile(p.x, p.y, TW - 4, TH - 2, null, TRIBE_COLS[ownCity.owner]);

          // Highlight valid moves/attacks for selected unit
          if (selUnit && selUnit.hp > 0) {
            const db = UNITS[selUnit.type];
            const cheb = Math.max(Math.abs(x - selUnit.x), Math.abs(y - selUnit.y));
            const occ = unitAt(x, y);
            if (!selUnit.moved && !occ && cheb >= 1 && cheb <= db.mv) {
              iso.isoTile(p.x, p.y, TW - 6, TH - 3, 'rgba(56,189,248,0.42)', '#bae6fd');
            } else if (!selUnit.attacked && occ && occ.owner !== 0 && cheb <= db.rng) {
              iso.isoTile(p.x, p.y, TW - 6, TH - 3, 'rgba(239,68,68,0.52)', '#fecaca');
            }
          }
          if (hover && hover.x === x && hover.y === y) {
            iso.isoTile(p.x, p.y, TW - 2, TH - 1, 'rgba(255,255,255,0.16)', '#fde047');
          }

          // Terrain props: Forest pines, Mountain peak, Fruit, Game, Ore
          if (tl.terrain === 'forest') {
            c.fillStyle = '#14532d';
            c.beginPath(); c.moveTo(p.x, p.y - 24); c.lineTo(p.x + 12, p.y - 2); c.lineTo(p.x - 12, p.y - 2); c.closePath(); c.fill();
            c.fillStyle = '#16a34a';
            c.beginPath(); c.moveTo(p.x - 10, p.y - 16); c.lineTo(p.x, p.y + 1); c.lineTo(p.x - 18, p.y + 1); c.closePath(); c.fill();
          } else if (tl.terrain === 'mountain') {
            c.fillStyle = '#57534e';
            c.beginPath(); c.moveTo(p.x, p.y - 28); c.lineTo(p.x + 18, p.y + 2); c.lineTo(p.x - 18, p.y + 2); c.closePath(); c.fill();
            c.fillStyle = '#f8fafc';
            c.beginPath(); c.moveTo(p.x, p.y - 28); c.lineTo(p.x + 7, p.y - 16); c.lineTo(p.x - 7, p.y - 16); c.closePath(); c.fill();
          }

          if (tl.res === 'fruit') {
            c.fillStyle = '#ef4444'; c.beginPath(); c.arc(p.x - 6, p.y - 3, 4.5, 0, Math.PI * 2); c.arc(p.x + 5, p.y - 6, 4.5, 0, Math.PI * 2); c.fill();
          } else if (tl.res === 'game') {
            c.fillStyle = '#fcd34d'; c.beginPath(); c.arc(p.x + 10, p.y - 3, 5, 0, Math.PI * 2); c.fill();
          } else if (tl.res === 'ore') {
            c.fillStyle = '#f59e0b'; c.fillRect(p.x - 4, p.y - 10, 8, 8);
          }

          // City / Village Isometric Citadel
          const ct = cityAt(x, y);
          if (ct) {
            const cCol = ct.owner >= 0 ? TRIBE_COLS[ct.owner] : '#e2e8f0';
            const h = 10 + ct.level * 5;
            iso.isoCube(p.x, p.y - h, 26, 13, h, cCol, '#f8fafc', '#cbd5e1', '#1e293b');
            if (ct.isCap) txt(c, '★', p.x, p.y - h - 8, 12, '#fde047', 'center', 900);
          }

          // Unit sprite
          const u = unitAt(x, y);
          if (u) {
            const uCol = TRIBE_COLS[u.owner];
            c.save();
            if (u.owner === 0 && u.moved && u.attacked) c.globalAlpha = 0.65;
            c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(p.x, p.y + 2, 12, 5, 0, 0, Math.PI * 2); c.fill();
            rr(c, p.x - 10, p.y - 22, 20, 22, 6, uCol, u === selUnit ? '#fde047' : '#ffffff', u === selUnit ? 2.6 : 1.5);
            txt(c, UNITS[u.type].short, p.x, p.y - 11, 11, '#ffffff', 'center', 900);
            rr(c, p.x + 6, p.y - 26, 16, 12, 4, '#0f172a', '#ffffffaa', 1);
            txt(c, String(u.hp), p.x + 14, p.y - 20, 9, '#fff', 'center', 900);
            c.restore();
          }
        }
      }

      // Foreground City Level & Population Badges (never clipped by adjacent tiles)
      for (const ct of cities) {
        if (!grid[ct.y][ct.x].seen) continue;
        const p = gridToIso(ct.x, ct.y);
        const cCol = ct.owner >= 0 ? TRIBE_COLS[ct.owner] : '#cbd5e1';
        rr(c, p.x - 25, p.y + 7, 50, 14, 4, 'rgba(15,23,42,0.92)', cCol, 1.3);
        txt(c, `Lv${ct.level} ${ct.pop}/${ct.level + 1}`, p.x, p.y + 14, 9, '#fff', 'center', 800);
      }

      // Glowing Star-Harvest Streams & Combat Projectile Arcs
      for (const fx of fxItems) {
        const t = 1 - fx.ttl / fx.max;
        c.save();
        if (fx.type === 'star') {
          const sx = lerp(fx.x1, fx.x2, t), sy = lerp(fx.y1, fx.y2, t) - Math.sin(t * Math.PI) * 34;
          c.fillStyle = '#fef08a';
          c.beginPath(); c.arc(sx, sy, 4.5, 0, Math.PI * 2); c.fill();
          txt(c, '★', sx, sy, 13, '#f5b841', 'center', 900);
        } else if (fx.type === 'shot') {
          c.globalAlpha = fx.ttl / fx.max;
          c.strokeStyle = fx.col; c.lineWidth = fx.heavy ? 4 : 2.6;
          c.beginPath(); c.moveTo(fx.x1, fx.y1);
          c.quadraticCurveTo((fx.x1 + fx.x2) / 2, Math.min(fx.y1, fx.y2) - (fx.heavy ? 76 : 42), fx.x2, fx.y2); c.stroke();
        }
        c.restore();
      }

      // Right Empire Panel
      rr(c, 704, 58, 244, 444, 12, 'rgba(10,18,34,0.95)', 'rgba(255,255,255,0.16)', 1.3);
      drawBtn(c, 716, 68, 220, 38, techOpen ? 'Close Tech Tree (T)' : 'T · Tech Tree', {
        active: techOpen, accent: '#a855f7', hover: inRect(mx, my, 716, 68, 220, 38), size: 13
      });

      if (techOpen) {
        txt(c, `RESEARCH TECHS (★ ${stars[0]})`, 826, 122, 11, '#e9d5ff', 'center', 800);
        TECHS.forEach((t, i) => {
          const own = unlocked[0].has(t.id);
          const bx = 716, by = 136 + i * 44, bw = 220, bh = 38;
          drawBtn(c, bx, by, bw, bh, own ? `✓ ${t.name}` : `${t.name} (${t.cost}★)`, {
            sub: t.desc, active: own, disabled: !own && stars[0] < t.cost,
            accent: own ? '#22c55e' : '#a855f7', hover: !own && stars[0] >= t.cost && inRect(mx, my, bx, by, bw, bh), size: 11
          });
        });
      } else {
        const sc = selTile ? cityAt(selTile.x, selTile.y) : null;
        if (sc && sc.owner === 0) {
          txt(c, `TRAIN AT ${sc.name.toUpperCase()}`, 826, 124, 12, '#38bdf8', 'center', 900);
          TRAIN_LIST.forEach((tk, i) => {
            const db = UNITS[tk];
            const hasTech = !db.tech || unlocked[0].has(db.tech);
            const can = hasTech && stars[0] >= db.cost && !unitAt(sc.x, sc.y);
            const bx = 716, by = 138 + i * 41, bw = 220, bh = 35;
            drawBtn(c, bx, by, bw, bh, `${i + 1} · ${db.name} (${db.cost}★)`, {
              sub: hasTech ? `HP${db.hp} ATK${db.atk} MV${db.mv} R${db.rng}` : `Requires ${TECHS.find(x => x.id === db.tech).name}`,
              disabled: !can, accent: '#38bdf8', hover: can && inRect(mx, my, bx, by, bw, bh), size: 11
            });
          });
        } else {
          txt(c, 'EMPIRE COMMAND', 826, 130, 13, '#f5b841', 'center', 900);
          txt(c, '• Click your Blue Capital/City', 722, 162, 12, '#cbd5e1', 'left', 700);
          txt(c, '  to train Warriors & Knights!', 722, 180, 12, '#94a3b8', 'left', 600);
          txt(c, '• Click Fruit/Game/Ore next', 722, 212, 12, '#cbd5e1', 'left', 700);
          txt(c, '  to your City to Level Up!', 722, 230, 12, '#94a3b8', 'left', 600);
          txt(c, '• Capture neutral Villages', 722, 262, 12, '#cbd5e1', 'left', 700);
          txt(c, '  to snowball Star income!', 722, 280, 12, '#94a3b8', 'left', 600);
          // Mini tribe standings
          rr(c, 716, 308, 220, 114, 8, 'rgba(15,23,42,0.8)', 'rgba(255,255,255,0.1)', 1);
          txt(c, 'TRIBE STANDINGS', 826, 324, 11, '#94a3b8', 'center', 800);
          for (let ti = 0; ti < 4; ti++) {
            const cnt = cities.filter(ct => ct.owner === ti).length;
            txt(c, TRIBE_NAMES[ti], 730, 346 + ti * 20, 12, TRIBE_COLS[ti], 'left', 800);
            txt(c, cnt ? `${cnt} Cities` : 'Defeated', 924, 346 + ti * 20, 11, cnt ? '#e2e8f0' : '#64748b', 'right', 700);
          }
        }
      }

      drawBtn(c, 716, 440, 220, 52, 'End Turn (E)', {
        sub: `Collect +${starIncome(0)}★ next turn`,
        active: true, accent: '#22c55e', hover: inRect(mx, my, 716, 440, 220, 52), size: 15
      });

      // Bottom ticker
      rr(c, 12, 510, 936, 24, 6, 'rgba(10,18,34,0.92)');
      txt(c, msg, 24, 522, 12, '#e2e8f0', 'left', 700);

      // Isometric Hover Tooltip
      if (hover && grid[hover.y][hover.x].seen && !techOpen) {
        const hu = unitAt(hover.x, hover.y), hc = cityAt(hover.x, hover.y), ht = grid[hover.y][hover.x];
        if (hu) {
          const db = UNITS[hu.type];
          drawTooltip(c, mx, my, `${TRIBE_NAMES[hu.owner]} ${db.name}`, [
            `HP ${hu.hp}/${hu.maxHp} · ATK ${db.atk} · DEF ${db.def}`,
            `Move ${db.mv} · Range ${db.rng}${db.persist ? ' · Persist!' : ''}`
          ], TRIBE_COLS[hu.owner]);
        } else if (hc) {
          drawTooltip(c, mx, my, `${hc.owner >= 0 ? TRIBE_NAMES[hc.owner] + ' ' : ''}${hc.name}${hc.isCap ? ' ★' : ''}`, [
            `Level ${hc.level} · Pop ${hc.pop}/${hc.level + 1}`,
            hc.owner === 0 ? 'Click to train units' : 'Move unit onto city to capture!'
          ], hc.owner >= 0 ? TRIBE_COLS[hc.owner] : '#cbd5e1');
        } else if (ht.res) {
          const rLbl = ht.res === 'fruit' ? 'Fruit (2★ -> +1 Pop)' : ht.res === 'game' ? 'Wild Game (2★ -> +1 Pop)' : 'Ore Vein (4★ -> +2 Pop)';
          drawTooltip(c, mx, my, rLbl, [cityForTile(hover.x, hover.y, 0) ? 'Click to harvest!' : 'Inside rival / neutral territory'], '#f5b841');
        }
      }
    },
    key(code) {
      if (ended) return;
      if (code === 'KeyT') { techOpen = !techOpen; g.fx('click'); }
      else if (code === 'KeyE' || code === 'Space') endTurn();
      else if (!techOpen && selTile && /^Digit[1-7]$/.test(code)) {
        const sc = cityAt(selTile.x, selTile.y);
        if (sc && sc.owner === 0) trainUnit(sc, TRAIN_LIST[Number(code.slice(-1)) - 1]);
      }
    },
    pointer(type, x, y) {
      mx = x; my = y;
      hover = x < 700 && y > 54 ? isoToGrid(x, y) : null;
      if (type !== 'down' || ended) return;
      if (inRect(x, y, 716, 68, 220, 38)) { techOpen = !techOpen; g.fx('click'); return; }
      if (inRect(x, y, 716, 440, 220, 52)) { endTurn(); return; }
      if (techOpen) {
        TECHS.forEach((t, i) => {
          if (inRect(x, y, 716, 136 + i * 44, 220, 38)) unlockTech(t.id);
        });
        return;
      }
      const sc = selTile ? cityAt(selTile.x, selTile.y) : null;
      if (sc && sc.owner === 0 && x >= 704) {
        TRAIN_LIST.forEach((tk, i) => {
          if (inRect(x, y, 716, 138 + i * 41, 220, 35)) trainUnit(sc, tk);
        });
        return;
      }
      if (hover) clickGrid(hover.x, hover.y);
    }
  };
}

registerGame({
  id: 'tribes',
  title: 'Tribe Empires',
  cat: 'Strategy',
  counterpart: 'Polytopia',
  create: createTribes,
  description: 'Expand across a crisp isometric 4X world! Clear clouds, harvest resources to level cities, research a Tech Tree, and conquer rival tribe capitals.',
  guide: 'Click tile|Move, Attack or Harvest,Click City / 1–7|Train units,T|Open Tech Tree,E / Space|End turn',
  modes: ['4-Tribe Map', 'Blitz 15 Turns'],
  modeDetails: [
    'Domination 4X: out-expand 3 rival tribes across the isometric map and conquer all 3 rival capitals.',
    'Blitz 15 Turns: race to build the highest-scoring empire in 15 crisp turns!'
  ],
  mastery: [
    'Harvest Fruit next to your Capital on Turn 1 to level it up fast, then unlock Archers or Knights for decisive pushes.',
    'Capture a Village and research 2 new Techs',
    'Conquer a Rival Capital',
    'Conquer all 3 Rival Capitals (or score 3,000+ in Blitz)'
  ],
  playTips: 'Knights (unlocked via Chivalry) have Persist: whenever a Knight finishes off a wounded foe, it can immediately chain-attack again in the same turn! Archers and Catapults soften up strong Defenders with zero retaliation damage.',
  aliases: 'tribe empires polytopia 4x isometric turn based strategy tech tree stars cities knights catapults fog',
  soundBank: 6,
  controller: ['Space', 'KeyE', 'KeyT', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
  cover(h) {
    const { c, path, dot, grad, sky, glow, place, float, rr, txt } = h;
    sky('#0284c7', '#0ea5e9', '#38bdf8');
    // Isometric floating square island
    const isoTile = (x, y, tw, th, top, l, r, hh = 16) => {
      path([x - tw / 2, y, x, y + th / 2, x, y + th / 2 + hh, x - tw / 2, y + hh], l);
      path([x + tw / 2, y, x, y + th / 2, x, y + th / 2 + hh, x + tw / 2, y + hh], r);
      path([x, y - th / 2, x + tw / 2, y, x, y + th / 2, x - tw / 2, y], top);
    };
    place(300, 128 + float * 3, 1, 0, () => {
      for (let gy = 0; gy < 4; gy++) {
        for (let gx = 0; gx < 4; gx++) {
          const px = (gx - gy) * 44, py = (gx + gy) * 22;
          const top = (gx === 2 && gy === 0) ? '#78716c' : (gx + gy) % 2 ? '#65a30d' : '#74b816';
          isoTile(px, py, 86, 43, top, '#784830', '#4f2d1c', 22);
          if (gx === 1 && gy === 1) {
            // Imperius Azure Citadel
            isoTile(px, py - 24, 38, 19, '#2563eb', '#f8fafc', '#cbd5e1', 26);
            txt(c, '★', px, py - 38, 16, '#fde047', 'center', 900);
          }
          if (gx === 2 && gy === 0) {
            path([px, py - 36, px + 24, py + 4, px - 24, py + 4], '#57534e');
            path([px, py - 36, px + 10, py - 19, px - 10, py - 19], '#f8fafc');
          }
          if (gx === 0 && gy === 2) {
            path([px, py - 32, px + 16, py, px - 16, py], '#15803d');
          }
        }
      }
      // Fluffy Polytopia clouds at corners
      dot(-148, 22, 22, '#ffffff'); dot(-124, 16, 26, '#f1f5f9'); dot(-102, 24, 18, '#ffffff');
      dot(132, 34, 24, '#ffffff'); dot(156, 28, 20, '#f1f5f9');
    });
    glow(110, 62, 54, '#fde04766');
    txt(c, '★ ★ ★', 105, 64, 24, '#fef08a', 'center', 900);
  }
});

// ============================================================================
// 9. colony — Orbit Colony (Space Colony / Dyson Sim)
// ============================================================================
function createColony(g) {
  const c = g.ctx;
  const speedRun = g.mode === 1;

  const MODS = [
    { id: 'solar', name: 'Solar Array', key: '1', col: '#facc15', m: 35, r: 0, e: 0, sc: 1.22, desc: '+7⚡/s' },
    { id: 'drone', name: 'Asteroid Drone', key: '2', col: '#fb923c', m: 45, r: 0, e: 0, sc: 1.24, desc: '+6⚙/s · -2⚡' },
    { id: 'lab',   name: 'Research Lab', key: '3', col: '#38bdf8', m: 65, r: 0, e: 0, sc: 1.26, desc: '+5🔬/s · -3⚡' },
    { id: 'hab',   name: 'Orbital Habitat', key: '4', col: '#4ade80', m: 95, r: 25, e: 0, sc: 1.28, desc: '+10 Pop (+15% all)' },
    { id: 'fus',   name: 'Fusion Core', key: '5', col: '#c084fc', m: 140, r: 55, e: 0, sc: 1.30, desc: '+32⚡/s' },
    { id: 'dyson', name: 'Dyson Segment', key: '6', col: '#f5b841', m: 175, r: 75, e: 80, sc: 1.15, desc: 'Ring +1/12 · +24⚡' }
  ];

  const MILESTONES = [
    { id: 'tether', key: 'Q', name: 'Orbital Tethers', r: 45, desc: 'Drones +60% Metal' },
    { id: 'plasma', key: 'W', name: 'Plasma Drills', r: 85, desc: 'Click Harvest ×3' },
    { id: 'fusion', key: 'E', name: 'Fusion Ignition', r: 135, desc: 'Energy Output +45%' },
    { id: 'quantum', key: 'A', name: 'Quantum Mesh', r: 195, desc: 'Research Labs +75%' },
    { id: 'frame',  key: 'S', name: 'Dyson Blueprint', r: 265, desc: '-25% Dyson Cost +25% All' }
  ];

  let energy = 60, metal = 90, research = 15, colonists = 10;
  let counts = { solar: 2, drone: 1, lab: 0, hab: 1, fus: 0, dyson: 0 };
  let doneMilestones = new Set();
  let totalScore = 0, ended = false, time = 0, timeLeft = speedRun ? 180 : 9999;
  let beams = [], comet = null, cometTimer = 14, mx = 0, my = 0;
  const starBg = Array.from({ length: 85 }, () => ({ x: rand(242, 718), y: rand(60, 530), r: rand(0.7, 2.0), a: rand(0.3, 0.9) }));
  const asteroids = Array.from({ length: 18 }, (_, i) => ({ ang: (i / 18) * Math.PI * 2, dist: rand(152, 186), sz: rand(4, 9), spd: rand(0.08, 0.16) }));

  function addScore(n) { totalScore += Math.round(n); g.score(totalScore); }

  function modCost(m) {
    const n = counts[m.id];
    const disc = (m.id === 'dyson' && doneMilestones.has('frame')) ? 0.75 : 1;
    const f = Math.pow(m.sc, n) * disc;
    return { m: Math.round(m.m * f), r: Math.round(m.r * f), e: Math.round(m.e * f) };
  }

  function calcRates() {
    const popMult = 1 + (colonists - 10) * 0.015;
    const frameMult = doneMilestones.has('frame') ? 1.25 : 1;
    const eMult = (doneMilestones.has('fusion') ? 1.45 : 1) * popMult * frameMult;
    const mMult = (doneMilestones.has('tether') ? 1.6 : 1) * popMult * frameMult;
    const rMult = (doneMilestones.has('quantum') ? 1.75 : 1) * popMult * frameMult;

    const eGen = (counts.solar * 7 + counts.fus * 32 + counts.dyson * 24) * eMult;
    const eUse = counts.drone * 2 + counts.lab * 3 + counts.hab * 4;
    const eNet = eGen - eUse;
    const eff = (eNet < 0 && energy <= 1) ? 0.5 : 1.0;

    return {
      eNet,
      mNet: counts.drone * 6 * mMult * eff,
      rNet: (0.8 + counts.lab * 5) * rMult * eff,
      popMult, eff
    };
  }

  function buyModule(idx) {
    if (ended) return;
    const m = MODS[idx];
    if (!m) return;
    if (m.id === 'dyson' && counts.dyson >= 12) return;
    const cost = modCost(m);
    if (metal < cost.m || research < cost.r || energy < cost.e) {
      g.fx('click'); return;
    }
    metal -= cost.m; research -= cost.r; energy -= cost.e;
    counts[m.id]++;
    if (m.id === 'hab') colonists += 10;
    addScore(m.id === 'dyson' ? 280 : 45 + cost.m * 0.4);
    g.burst(480, 278, m.col, m.id === 'dyson' ? 32 : 14);
    g.ring?.(480, 278, m.col, m.id === 'dyson' ? 115 : 44);
    g.popup(480, 175, m.id === 'dyson' ? `DYSON RING ${counts.dyson}/12!` : `+1 ${m.name}`, m.col);
    g.fx(m.id === 'dyson' ? 'medal' : 'score');

    if (counts.dyson >= 3) g.medal(0);
    if (counts.dyson >= 12) {
      g.medal(0); g.medal(1); g.medal(2);
      addScore(1200 + (speedRun ? Math.round(timeLeft * 12) : 0));
      ended = true;
      g.flash?.('#fde047', 0.45);
      playChord(g, [60, 64, 67, 72, 76], 0.35);
      g.over('Dyson Ring Complete!', `Ignited all 12 Dyson Segments with ${colonists} colonists in ${Math.floor(time)}s!`);
    }
  }

  function buyMilestone(idx) {
    if (ended) return;
    const ms = MILESTONES[idx];
    if (!ms || doneMilestones.has(ms.id)) return;
    if (research < ms.r) { g.fx('click'); return; }
    research -= ms.r;
    doneMilestones.add(ms.id);
    addScore(180);
    g.popup(480, 220, `TECH: ${ms.name}!`, '#38bdf8');
    g.burst(480, 278, '#38bdf8', 22);
    g.fx('clear');
    playChord(g, [64, 67, 71], 0.2);
    if (doneMilestones.size >= MILESTONES.length) g.medal(1);
  }

  function manualHarvest(tx = 480, ty = 278) {
    if (ended) return;
    // Check comet catch first!
    if (comet && dist(tx, ty, comet.x, comet.y) < 38) {
      const m = doneMilestones.has('plasma') ? 3 : 1;
      metal += 55 * m; energy += 45 * m; research += 30 * m;
      addScore(160);
      g.burst(comet.x, comet.y, '#38bdf8', 26);
      g.popup(comet.x, comet.y - 12, `COMET! +${55 * m}⚙ +${30 * m}🔬`, '#7dd3fc');
      g.fx('medal');
      comet = null;
      return;
    }
    const mult = doneMilestones.has('plasma') ? 3 : 1;
    const dm = 6 * mult, de = 5 * mult;
    metal += dm; energy += de;
    addScore(4);
    const px = 480 + Math.cos(time * 0.45) * 112, py = 278 + Math.sin(time * 0.45) * 62;
    beams.push({ x1: px, y1: py, x2: tx, y2: ty, col: '#fde047', ttl: 0.22, max: 0.22 });
    g.burst(tx, ty, '#fde047', 6);
    g.popup(tx, ty - 10, `+${dm}⚙ +${de}⚡`, '#fde047');
    g.fx('tap');
  }

  return {
    update(dt) {
      time += dt;
      if (ended) return;
      const r = calcRates();
      energy = Math.max(0, energy + r.eNet * dt);
      metal += r.mNet * dt;
      research += r.rNet * dt;
      totalScore += (r.mNet + r.rNet + counts.dyson * 4) * 0.08 * dt;
      g.score(totalScore);

      if (speedRun) {
        timeLeft -= dt;
        if (timeLeft <= 0) {
          ended = true;
          if (counts.dyson >= 3) g.medal(0);
          if (counts.dyson >= 7) g.medal(1);
          g.over('Speed Colonize Complete!', `Built ${counts.dyson}/12 Dyson Segments & ${colonists} colonists`);
          return;
        }
      }

      for (const ast of asteroids) ast.ang += ast.spd * dt;

      // Occasional Comet / Supply Probe event
      cometTimer -= dt;
      if (cometTimer <= 0 && !comet) {
        cometTimer = rand(18, 26);
        const fromL = gameRoll() < 0.5;
        comet = { x: fromL ? 248 : 712, y: rand(95, 450), vx: fromL ? 68 : -68, vy: rand(-18, 18) };
      }
      if (comet) {
        comet.x += comet.vx * dt; comet.y += comet.vy * dt;
        if (comet.x < 236 || comet.x > 724 || comet.y < 55 || comet.y > 530) comet = null;
      }

      for (let i = beams.length - 1; i >= 0; i--) {
        beams[i].ttl -= dt;
        if (beams[i].ttl <= 0) beams.splice(i, 1);
      }
    },
    draw() {
      c.fillStyle = '#060914'; c.fillRect(0, 0, 960, 540);
      const r = calcRates();

      // Central Space Viewport
      c.save();
      c.beginPath(); c.rect(242, 60, 476, 470); c.clip();
      const spg = c.createRadialGradient(480, 278, 18, 480, 278, 300);
      spg.addColorStop(0, '#1e1b4b'); spg.addColorStop(0.55, '#0b1024'); spg.addColorStop(1, '#04060d');
      c.fillStyle = spg; c.fillRect(242, 60, 476, 470);
      for (const s of starBg) {
        c.fillStyle = `rgba(226,242,255,${s.a * (0.7 + 0.3 * Math.sin(time * 3 + s.x))})`;
        c.fillRect(s.x, s.y, s.r, s.r);
      }

      const cx = 480, cy = 278;
      // Orbit rings
      c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(cx, cy, 112, 62, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(cx, cy, 174, 102, 0, 0, Math.PI * 2); c.stroke();

      // Asteroid Belt
      for (const ast of asteroids) {
        const ax = cx + Math.cos(ast.ang) * ast.dist;
        const ay = cy + Math.sin(ast.ang) * (ast.dist * 0.6);
        c.fillStyle = '#78716c';
        c.beginPath(); c.arc(ax, ay, ast.sz, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#a8a29e';
        c.beginPath(); c.arc(ax - 1.5, ay - 1.5, ast.sz * 0.45, 0, Math.PI * 2); c.fill();
      }

      // Dyson Ring BACK Arc (segments 6..11)
      const drawDysonSeg = idx => {
        const a0 = (idx / 12) * Math.PI * 2 + time * 0.14;
        const a1 = a0 + (Math.PI * 2 / 12) * 0.78;
        const rx = 68, ry = 36;
        c.strokeStyle = '#f5b841'; c.lineWidth = 9;
        c.beginPath(); c.ellipse(cx, cy, rx, ry, -0.22, a0, a1); c.stroke();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
        c.beginPath(); c.ellipse(cx, cy, rx, ry, -0.22, a0, a1); c.stroke();
      };
      for (let i = 0; i < counts.dyson; i++) {
        const a = (i / 12) * Math.PI * 2 + time * 0.14;
        if (Math.sin(a) < 0) drawDysonSeg(i);
      }

      // Central Golden Star
      const sg = c.createRadialGradient(cx, cy, 6, cx, cy, 58 + counts.dyson * 2);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.32, '#fef08a'); sg.addColorStop(0.65, '#f59e0b'); sg.addColorStop(1, 'rgba(245,158,11,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(cx, cy, 58 + counts.dyson * 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fffbeb'; c.beginPath(); c.arc(cx, cy, 24 + Math.sin(time * 5) * 1.2, 0, Math.PI * 2); c.fill();

      // Dyson Ring FRONT Arc
      for (let i = 0; i < counts.dyson; i++) {
        const a = (i / 12) * Math.PI * 2 + time * 0.14;
        if (Math.sin(a) >= 0) drawDysonSeg(i);
      }

      // Orbiting Habitable Colony Planet + Orbiting Modules!
      const pAng = time * 0.45;
      const px = cx + Math.cos(pAng) * 112, py = cy + Math.sin(pAng) * 62;
      // Planet body
      const pg = c.createRadialGradient(px - 8, py - 8, 4, px, py, 26);
      pg.addColorStop(0, '#38bdf8'); pg.addColorStop(0.55, '#0284c7'); pg.addColorStop(1, '#0f172a');
      c.fillStyle = pg; c.beginPath(); c.arc(px, py, 24, 0, Math.PI * 2); c.fill();
      // Green continents + golden city lights scaling with Habitats!
      c.fillStyle = '#22c55e';
      c.beginPath(); c.arc(px - 6, py - 4, 9, 0, Math.PI * 2); c.arc(px + 7, py + 5, 7, 0, Math.PI * 2); c.fill();
      for (let h = 0; h < Math.min(10, counts.hab * 2); h++) {
        c.fillStyle = '#fef08a';
        c.fillRect(px - 10 + (h * 7) % 20, py - 8 + (h * 5) % 16, 2.5, 2.5);
      }
      // Orbital Habitat ring around planet
      if (counts.hab >= 2) {
        c.strokeStyle = '#4ade80'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(px, py, 34, 12, 0.35, 0, Math.PI * 2); c.stroke();
      }
      // Orbiting Solar Arrays & Research Labs
      for (let i = 0; i < Math.min(8, counts.solar); i++) {
        const sa = time * 1.4 + (i / Math.max(1, Math.min(8, counts.solar))) * Math.PI * 2;
        const sx = px + Math.cos(sa) * 32, sy = py + Math.sin(sa) * 26;
        c.fillStyle = '#facc15'; c.fillRect(sx - 4, sy - 2, 8, 4);
      }
      for (let i = 0; i < Math.min(6, counts.lab); i++) {
        const la = -time * 1.1 + (i / Math.max(1, Math.min(6, counts.lab))) * Math.PI * 2;
        const lx = px + Math.cos(la) * 40, ly = py + Math.sin(la) * 32;
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(lx, ly, 3.5, 0, Math.PI * 2); c.fill();
      }
      // Asteroid Mining Drones firing real lasers at asteroids!
      for (let i = 0; i < Math.min(6, counts.drone); i++) {
        const ast = asteroids[(i * 3) % asteroids.length];
        const ax = cx + Math.cos(ast.ang) * ast.dist, ay = cy + Math.sin(ast.ang) * (ast.dist * 0.6);
        const t = (Math.sin(time * 1.5 + i * 2) + 1) * 0.5;
        const dx = lerp(px, ax, t * 0.85), dy = lerp(py, ay, t * 0.85);
        c.fillStyle = '#fb923c'; c.beginPath(); c.arc(dx, dy, 3.8, 0, Math.PI * 2); c.fill();
        if (t > 0.65) {
          c.strokeStyle = 'rgba(251,146,60,0.75)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(dx, dy); c.lineTo(ax, ay); c.stroke();
        }
      }

      // Comet Event
      if (comet) {
        c.strokeStyle = 'rgba(125,211,252,0.5)'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(comet.x, comet.y); c.lineTo(comet.x - comet.vx * 0.4, comet.y - comet.vy * 0.4); c.stroke();
        c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(comet.x, comet.y, 10, 0, Math.PI * 2); c.fill();
        txt(c, 'CLICK COMET!', comet.x, comet.y - 18, 10, '#7dd3fc', 'center', 900);
      }

      // Manual harvest beams
      for (const b of beams) {
        c.save(); c.globalAlpha = b.ttl / b.max;
        c.strokeStyle = b.col; c.lineWidth = 3;
        c.beginPath(); c.moveTo(b.x1, b.y1); c.lineTo(b.x2, b.y2); c.stroke();
        c.restore();
      }

      // Dyson Progress Footer inside viewport
      rr(c, 260, 474, 440, 44, 10, 'rgba(10,16,30,0.86)', 'rgba(245,184,65,0.45)', 1.5);
      txt(c, `DYSON RING ASSEMBLY: ${counts.dyson} / 12 SEGMENTS`, 480, 489, 12, '#fde047', 'center', 900);
      drawBar(c, 280, 502, 400, 10, counts.dyson / 12, '#f5b841');
      txt(c, 'Click Space / Press SPACE to Pulse-Harvest Star & Asteroids!', 480, 78, 11, '#94a3b8', 'center', 700);
      c.restore();
      rr(c, 242, 60, 476, 470, 12, null, 'rgba(255,255,255,0.16)', 1.5);

      // Top Resource HUD Bar
      rr(c, 10, 8, 940, 44, 10, 'rgba(12,18,34,0.95)', 'rgba(255,255,255,0.15)', 1.2);
      txt(c, `⚡ ${Math.floor(energy)} (${r.eNet >= 0 ? '+' : ''}${r.eNet.toFixed(1)}/s)`, 28, 30, 14, r.eNet < 0 ? '#f87171' : '#fde047', 'left', 900);
      txt(c, `⚙ ${Math.floor(metal)} (+${r.mNet.toFixed(1)}/s)`, 248, 30, 14, '#fb923c', 'left', 900);
      txt(c, `🔬 ${Math.floor(research)} (+${r.rNet.toFixed(1)}/s)`, 460, 30, 14, '#38bdf8', 'left', 900);
      txt(c, `👥 ${colonists} (×${r.popMult.toFixed(2)})`, 665, 30, 14, '#4ade80', 'left', 800);
      if (speedRun) txt(c, `⏱ ${Math.ceil(timeLeft)}s`, 932, 30, 15, timeLeft < 30 ? '#ef4444' : '#f8fafc', 'right', 900);
      else txt(c, r.eff < 1 ? 'LOW POWER!' : 'ORBIT COLONY', 932, 30, 13, r.eff < 1 ? '#ef4444' : '#f5b841', 'right', 900);

      // Left Panel: 6 Orbital Modules
      rr(c, 10, 60, 224, 470, 12, 'rgba(12,18,34,0.95)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, 'ORBITAL MODULES (1–6)', 122, 80, 12, '#f5b841', 'center', 900);
      MODS.forEach((m, i) => {
        const cost = modCost(m);
        const maxed = m.id === 'dyson' && counts.dyson >= 12;
        const can = !maxed && metal >= cost.m && research >= cost.r && energy >= cost.e;
        const bx = 20, by = 96 + i * 71, bw = 204, bh = 63;
        const hov = can && inRect(mx, my, bx, by, bw, bh);
        rr(c, bx, by, bw, bh, 9, can ? (hov ? '#1e293b' : '#131d33') : 'rgba(15,23,42,0.55)', hov ? m.col : can ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)', hov ? 2 : 1.2);
        txt(c, `${m.key} · ${m.name}`, bx + 10, by + 16, 12, can ? m.col : '#64748b', 'left', 800);
        txt(c, `×${counts[m.id]}`, bx + bw - 10, by + 16, 12, '#f8fafc', 'right', 900);
        txt(c, m.desc, bx + 10, by + 34, 10, '#cbd5e1', 'left', 700);
        const cStr = maxed ? 'COMPLETE' : `${cost.m}⚙${cost.r ? ' ' + cost.r + '🔬' : ''}${cost.e ? ' ' + cost.e + '⚡' : ''}`;
        txt(c, cStr, bx + 10, by + 51, 10, can ? '#fde047' : '#f87171', 'left', 800);
      });

      // Right Panel: 5 Tech Milestones
      rr(c, 726, 60, 224, 470, 12, 'rgba(12,18,34,0.95)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, 'TECH MILESTONES', 838, 80, 12, '#38bdf8', 'center', 900);
      MILESTONES.forEach((ms, i) => {
        const done = doneMilestones.has(ms.id);
        const can = !done && research >= ms.r;
        const bx = 736, by = 98 + i * 78, bw = 204, bh = 68;
        const hov = can && inRect(mx, my, bx, by, bw, bh);
        rr(c, bx, by, bw, bh, 9, done ? 'rgba(22,101,52,0.45)' : can ? (hov ? '#1e293b' : '#131d33') : 'rgba(15,23,42,0.55)', done ? '#4ade80' : hov ? '#38bdf8' : 'rgba(255,255,255,0.14)', done || hov ? 1.8 : 1.1);
        txt(c, done ? `✓ ${ms.name}` : `${ms.key} · ${ms.name}`, bx + 10, by + 18, 12, done ? '#86efac' : can ? '#38bdf8' : '#64748b', 'left', 800);
        txt(c, ms.desc, bx + 10, by + 39, 10, '#cbd5e1', 'left', 700);
        txt(c, done ? 'UNLOCKED' : `Cost: ${ms.r} 🔬`, bx + 10, by + 56, 10, done ? '#4ade80' : can ? '#7dd3fc' : '#f87171', 'left', 800);
      });
      txt(c, `Milestones: ${doneMilestones.size}/5`, 838, 508, 12, '#94a3b8', 'center', 800);
    },
    key(code) {
      if (ended) return;
      if (/^Digit[1-6]$/.test(code)) buyModule(Number(code.slice(-1)) - 1);
      else if (code === 'KeyQ') buyMilestone(0);
      else if (code === 'KeyW') buyMilestone(1);
      else if (code === 'KeyE') buyMilestone(2);
      else if (code === 'KeyA') buyMilestone(3);
      else if (code === 'KeyS') buyMilestone(4);
      else if (code === 'Space') manualHarvest(comet ? comet.x : 480, comet ? comet.y : 278);
    },
    pointer(type, x, y) {
      mx = x; my = y;
      if (type !== 'down' || ended) return;
      for (let i = 0; i < MODS.length; i++) {
        if (inRect(x, y, 20, 96 + i * 71, 204, 63)) { buyModule(i); return; }
      }
      for (let i = 0; i < MILESTONES.length; i++) {
        if (inRect(x, y, 736, 98 + i * 78, 204, 68)) { buyMilestone(i); return; }
      }
      if (inRect(x, y, 242, 60, 476, 470)) manualHarvest(x, y);
    }
  };
}

registerGame({
  id: 'colony',
  title: 'Orbit Colony',
  cat: 'Sim',
  counterpart: 'Space Colony / Dyson Sim',
  create: createColony,
  description: 'Build an animated orbital empire around a living star! Balance Energy, Metal, Research & Colonists to visually assemble a 12-segment Dyson Ring.',
  guide: '1–6 / Click left|Build orbital modules,Q W E A S / Click right|Unlock Tech Milestones,Click space / Space|Pulse-harvest & catch Comets',
  modes: ['Dyson Build', 'Speed Colonize'],
  modeDetails: [
    'Build all 12 glowing Dyson Ring segments around your star while growing an orbital civilization.',
    '180-second Speed Colonize sprint — maximize Dyson Ring assembly and score before the timer hits zero!'
  ],
  mastery: [
    'Keep net Energy positive so modules run at 100% efficiency, and grab passing Comets for massive resource bursts.',
    'Assemble 3 Dyson Segments',
    'Unlock all 5 Tech Milestones',
    'Complete the 12-Segment Dyson Ring'
  ],
  playTips: 'Orbital Habitats multiply ALL Energy, Metal, and Research output across your entire colony! Build Research Labs early to unlock Orbital Tethers and Dyson Blueprint, and click passing blue Comets immediately for huge boosts.',
  aliases: 'orbit colony dyson sphere space sim strategy resource management solar fusion asteroid drones megastructure',
  soundBank: 2,
  controller: ['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'],
  cover(h) {
    const { c, ell, dot, grad, sky, glow, place, sparkle, stars, float } = h;
    sky('#030510', '#0c1332', '#171138');
    stars(65, 600, 320);
    // Radiant central star
    glow(350, 152, 155, '#f59e0b88');
    dot(350, 152, 56, grad(310, 110, 390, 195, '#ffffff', '#fef08a', '#f59e0b'));
    // Glowing half-constructed Dyson Ring around the star!
    c.save(); c.translate(350, 152); c.rotate(-0.24);
    for (let i = 0; i < 8; i++) {
      const a0 = i * 0.62 + 0.1, a1 = a0 + 0.48;
      c.strokeStyle = '#f5b841'; c.lineWidth = 14;
      c.beginPath(); c.ellipse(0, 0, 134, 62, 0, a0, a1); c.stroke();
      c.strokeStyle = '#38bdf8'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, 0, 134, 62, 0, a0, a1); c.stroke();
    }
    c.restore();
    // Foreground Habitable Exoplanet with Orbital Habitat Ring
    place(148, 224 + float * 4, 1.15, 0, () => {
      glow(0, 0, 74, '#38bdf855');
      dot(0, 0, 48, grad(-24, -24, 34, 34, '#38bdf8', '#0284c7', '#0f172a'));
      dot(-12, -8, 16, '#22c55e'); dot(14, 10, 13, '#16a34a');
      c.strokeStyle = '#4ade80'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, 0, 72, 22, 0.3, 0, Math.PI * 2); c.stroke();
      dot(56, -8, 6, '#fde047');
    });
    sparkle(492, 86, 14, '#7dd3fc');
    sparkle(226, 72, 10, '#fef08a');
  }
});

// ============================================================================
// 10. frontier — Crown Frontier (Kingdom: Two Crowns)
// ============================================================================
function createFrontier(g) {
  const c = g.ctx;
  const bloodMode = g.mode === 1;
  const WORLD_W = 2400, GY = 418;

  let time = 0, day = 1, dayProg = 0.08, totalScore = 0, ended = false;
  let camX = 1200 - 480;
  let coins = 10, crownDropped = null; // { x, y, vx, vy, timer, carriedBy }
  let invuln = 0, nightSpawned = false, lostWallEver = false, bloodNight = bloodMode;
  let msg = 'Ride (A/D or ←/→) & toss coins (Space/↓) to build Walls, Towers & recruit Archers!';

  const king = { x: 1200, vx: 0, dir: 1, gallop: 0 };

  // Frontier structures
  const sites = [
    { id: 'keep', kind: 'keep', x: 1200, lv: 0, maxLv: 2, costs: [3, 6], names: ['Timber Hall', 'Stone Citadel'], hp: 999, maxHp: 999 },
    { id: 'bow', kind: 'bow', x: 1120, lv: 0, cost: 2, name: 'Buy Bow (Archer)' },
    { id: 'ham', kind: 'ham', x: 1280, lv: 0, cost: 2, name: 'Buy Hammer (Builder)' },
    { id: 'wL1', kind: 'wall', side: -1, x: 985, lv: 0, maxLv: 3, costs: [2, 4, 6], names: ['Timber Wall', 'Stone Wall', 'Iron Bastion'], hp: 0, maxHp: 0, queued: false },
    { id: 'wR1', kind: 'wall', side: 1,  x: 1415, lv: 0, maxLv: 3, costs: [2, 4, 6], names: ['Timber Wall', 'Stone Wall', 'Iron Bastion'], hp: 0, maxHp: 0, queued: false },
    { id: 'tL1', kind: 'tower', side: -1, x: 895, lv: 0, maxLv: 2, costs: [3, 5], names: ['Wood Watchtower', 'Stone Watchtower'], hp: 999, maxHp: 999, queued: false },
    { id: 'tR1', kind: 'tower', side: 1,  x: 1505, lv: 0, maxLv: 2, costs: [3, 5], names: ['Wood Watchtower', 'Stone Watchtower'], hp: 999, maxHp: 999, queued: false },
    { id: 'wL2', kind: 'wall', side: -1, x: 750, lv: 0, maxLv: 3, costs: [2, 4, 6], names: ['Outer Timber', 'Outer Stone', 'Outer Bastion'], hp: 0, maxHp: 0, queued: false },
    { id: 'wR2', kind: 'wall', side: 1,  x: 1650, lv: 0, maxLv: 3, costs: [2, 4, 6], names: ['Outer Timber', 'Outer Stone', 'Outer Bastion'], hp: 0, maxHp: 0, queued: false }
  ];
  const WALL_HP = [0, 80, 175, 310];

  let subjects = [
    { role: 'archer', x: 1140, dir: -1, cd: 0, side: -1 },
    { role: 'builder', x: 1255, dir: 1, cd: 0, side: 1 }
  ];
  let vagrants = [{ x: 520, campX: 520 }, { x: 1880, campX: 1880 }];
  let rabbits = [];
  let groundCoins = [];
  let greeds = [];
  let arrows = [];
  let heldPointerX = null;

  const pines = Array.from({ length: 48 }, (_, i) => ({
    x: 40 + i * 50 + rand(-12, 12), h: rand(56, 118), w: rand(22, 38),
    col: i % 2 ? '#112529' : '#173035'
  }));

  function addScore(n) { totalScore += Math.round(n * (bloodMode ? 1.4 : 1)); g.score(totalScore); }

  function spawnCoin(x, y = GY - 8, vx = rand(-40, 40), vy = -110) {
    groundCoins.push({ x, y, vx, vy, life: 22 });
  }

  function nearestPrompt() {
    // Check vagrants first
    const vag = vagrants.find(v => Math.abs(v.x - king.x) < 46);
    if (vag) return { type: 'vag', obj: vag, cost: 1, label: 'Recruit Vagrant (1g)', x: vag.x };
    // Check sites
    let best = null, bestD = 54;
    for (const s of sites) {
      const d = Math.abs(s.x - king.x);
      if (d < bestD) {
        if (s.kind === 'bow' || s.kind === 'ham') {
          bestD = d; best = { type: 'tool', obj: s, cost: s.cost, label: `${s.name} (${s.cost}g)`, x: s.x };
        } else if (s.lv < s.maxLv && !s.queued) {
          const cost = s.costs[s.lv];
          bestD = d; best = { type: 'site', obj: s, cost, label: `${s.names[s.lv]} (${cost}g)`, x: s.x };
        }
      }
    }
    return best;
  }

  function tossCoin() {
    if (ended) return;
    const pr = nearestPrompt();
    if (!pr) {
      if (coins > 0) {
        coins--;
        spawnCoin(king.x + king.dir * 22, GY - 24, king.dir * 65, -90);
        g.fx('tap');
      }
      return;
    }
    if (coins < pr.cost) {
      g.popup(king.x - camX, GY - 78, `Need ${pr.cost} Gold!`, '#f87171');
      g.fx('click');
      return;
    }
    coins -= pr.cost;
    g.fx('score');
    g.burst(pr.x - camX, GY - 32, '#f5b841', 12);

    if (pr.type === 'vag') {
      vagrants = vagrants.filter(v => v !== pr.obj);
      subjects.push({ role: 'villager', x: pr.obj.x, dir: pr.obj.x < 1200 ? 1 : -1, cd: 0, side: pr.obj.x < 1200 ? -1 : 1 });
      g.popup(pr.x - camX, GY - 60, 'Recruited Villager!', '#4ade80');
      addScore(45);
    } else if (pr.type === 'tool') {
      const idle = subjects.find(sb => sb.role === 'villager');
      const role = pr.obj.kind === 'bow' ? 'archer' : 'builder';
      if (idle) {
        idle.role = role;
        const leftArchers = subjects.filter(s => s.role === 'archer' && s.side === -1).length;
        const rightArchers = subjects.filter(s => s.role === 'archer' && s.side === 1).length;
        idle.side = leftArchers <= rightArchers ? -1 : 1;
        g.popup(pr.x - camX, GY - 60, `+1 ${role === 'archer' ? 'Archer' : 'Builder'}!`, '#38bdf8');
      } else {
        // Auto-hire directly if no villager walking around yet so player never feels stuck!
        const leftA = subjects.filter(s => s.role === 'archer' && s.side === -1).length;
        const rightA = subjects.filter(s => s.role === 'archer' && s.side === 1).length;
        subjects.push({ role, x: pr.obj.x, dir: leftA <= rightA ? -1 : 1, cd: 0, side: leftA <= rightA ? -1 : 1 });
        g.popup(pr.x - camX, GY - 60, `Hired ${role === 'archer' ? 'Archer' : 'Builder'}!`, '#38bdf8');
      }
      addScore(60);
    } else if (pr.type === 'site') {
      const s = pr.obj;
      if (s.kind === 'keep') {
        s.lv++;
        g.popup(s.x - camX, GY - 75, s.names[s.lv - 1] + '!', '#fde047');
        g.fx('clear');
        addScore(140);
      } else {
        s.queued = true;
        s.buildProg = 0;
        g.popup(s.x - camX, GY - 65, 'Building...', '#fde047');
        addScore(75);
      }
    }
    checkMedals();
  }

  function checkMedals() {
    const stoneL = sites.some(s => s.kind === 'wall' && s.side === -1 && s.lv >= 2);
    const stoneR = sites.some(s => s.kind === 'wall' && s.side === 1 && s.lv >= 2);
    if (stoneL && stoneR && subjects.length >= 4) g.medal(0);
  }

  function spawnNightWave() {
    nightSpawned = true;
    bloodNight = bloodMode || day === 5;
    const baseCnt = 3 + day * 2 + (bloodMode ? 2 : 0);
    msg = day === 5 ? 'NIGHT 5 — BLOOD MOON FINAL SIEGE! HOLD THE FRONTIER!' : `Night ${day} falls — Shadow Greed emerge from both portals!`;
    g.fx('boom'); g.shake(4);
    for (let i = 0; i < baseCnt; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = side === -1 ? 130 - i * 26 : 2270 + i * 26;
      const masked = day >= 2 && gameRoll() < 0.35;
      greeds.push({
        kind: masked ? 'mask' : 'imp', side, x: sx,
        hp: masked ? 60 + day * 10 : 28 + day * 5,
        maxHp: masked ? 60 + day * 10 : 28 + day * 5,
        spd: masked ? 52 : 76, dmg: masked ? 12 : 7, cd: 0, hasCrown: false
      });
    }
    if (day === 5 || (bloodMode && day >= 3)) {
      // Giant Crusher Boss!
      for (const side of (day === 5 ? [-1, 1] : [day % 2 ? -1 : 1])) {
        greeds.push({
          kind: 'boss', side, x: side === -1 ? 90 : 2310,
          hp: 220 + day * 35, maxHp: 220 + day * 35,
          spd: 32, dmg: 22, cd: 0, hasCrown: false
        });
      }
    }
  }

  function outerWallX(side) {
    const built = sites.filter(s => s.kind === 'wall' && s.side === side && s.lv > 0 && s.hp > 0);
    if (!built.length) return 1200 + side * 90;
    built.sort((a, b) => Math.abs(b.x - 1200) - Math.abs(a.x - 1200));
    return built[0].x;
  }

  // Spawn initial woodland rabbits
  for (let i = 0; i < 6; i++) rabbits.push({ x: i < 3 ? rand(350, 720) : rand(1680, 2050), vx: rand(-20, 20), t: rand(1, 3) });

  return {
    update(dt) {
      time += dt;
      if (ended) return;
      if (invuln > 0) invuln -= dt;

      // Day/Night cycle progression (46s per day)
      const prevProg = dayProg;
      dayProg += dt / 46;
      const isNight = dayProg >= 0.62 && dayProg < 0.94;
      if (isNight && !nightSpawned) spawnNightWave();

      if (dayProg >= 1.0) {
        dayProg -= 1.0;
        nightSpawned = false;
        // Dawn Victory check after Night 5!
        if (day >= 5) {
          ended = true;
          g.medal(0); g.medal(1); g.medal(2);
          addScore(1200 + coins * 25 + subjects.length * 60);
          g.fx('medal');
          playChord(g, [60, 64, 67, 72], 0.35);
          g.over('Dawn of Victory!', `Held the Crown Frontier through all 5 Nights (${subjects.length} subjects)!`);
          return;
        }
        if (day === 3 && !lostWallEver) g.medal(1);
        day++;
        addScore(220);
        // Dawn Tax Chest + Vagrant & Rabbit respawn
        const keep = sites[0];
        const tax = 3 + keep.lv * 3;
        for (let i = 0; i < tax; i++) spawnCoin(1200 + rand(-42, 42), GY - 22, rand(-50, 50), -110);
        if (vagrants.length < 3) vagrants.push({ x: gameRoll() < 0.5 ? 520 : 1880, campX: 520 });
        for (let i = 0; i < 4; i++) rabbits.push({ x: i % 2 ? rand(360, 710) : rand(1690, 2040), vx: rand(-22, 22), t: rand(1, 3) });
        msg = `Dawn of Day ${day}/5! Collected +${tax} tax coins at your Keep!`;
        g.fx('clear');
      }

      // Monarch movement (WASD / Arrows / Pointer hold left or right!)
      let move = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      if (heldPointerX !== null && move === 0) {
        const worldPtr = heldPointerX + camX;
        if (Math.abs(worldPtr - king.x) > 26) move = Math.sign(worldPtr - king.x);
      }
      const sprint = g.down('ShiftLeft') || g.down('ShiftRight') ? 1.42 : 1;
      const targetVx = move * 215 * sprint;
      king.vx = lerp(king.vx, targetVx, Math.min(1, dt * 11));
      king.x = clamp(king.x + king.vx * dt, 190, WORLD_W - 190);
      if (Math.abs(king.vx) > 12) { king.dir = Math.sign(king.vx); king.gallop += Math.abs(king.vx) * dt * 0.06; }
      camX = lerp(camX, clamp(king.x - 480, 0, WORLD_W - 960), Math.min(1, dt * 8));

      // Ground coins physics & pickup
      for (let i = groundCoins.length - 1; i >= 0; i--) {
        const cn = groundCoins[i];
        cn.vy += 420 * dt;
        cn.x = clamp(cn.x + cn.vx * dt, 160, WORLD_W - 160);
        cn.y += cn.vy * dt;
        if (cn.y >= GY - 6) { cn.y = GY - 6; cn.vy *= -0.35; cn.vx *= 0.72; }
        cn.life -= dt;
        if (Math.abs(cn.x - king.x) < 34 && Math.abs(cn.y - (GY - 10)) < 44) {
          coins++;
          addScore(15);
          g.popup(cn.x - camX, GY - 54, '+1g', '#fde047');
          g.fx('score');
          groundCoins.splice(i, 1);
        } else if (cn.life <= 0) {
          groundCoins.splice(i, 1);
        }
      }

      // Dropped Crown recovery or loss!
      if (crownDropped) {
        if (crownDropped.carriedBy) {
          crownDropped.x = crownDropped.carriedBy.x;
          crownDropped.y = GY - 30;
          if (crownDropped.carriedBy.hp <= 0) {
            crownDropped.carriedBy = null;
            crownDropped.vy = -120;
          } else if (crownDropped.x < 145 || crownDropped.x > WORLD_W - 145) {
            ended = true;
            g.over('The Crown Was Stolen!', `Fell to the Shadow Greed on Night ${day}`);
            return;
          }
        } else {
          crownDropped.vy += 420 * dt;
          crownDropped.x = clamp(crownDropped.x + crownDropped.vx * dt, 180, WORLD_W - 180);
          crownDropped.y = Math.min(GY - 8, crownDropped.y + crownDropped.vy * dt);
          if (crownDropped.y >= GY - 8) crownDropped.vx *= 0.8;
          crownDropped.timer -= dt;
          if (Math.abs(crownDropped.x - king.x) < 34 && invuln <= 0.4) {
            crownDropped = null;
            g.popup(king.x - camX, GY - 75, 'CROWN RECLAIMED!', '#fde047');
            g.fx('medal');
          } else if (crownDropped.timer <= 0) {
            ended = true;
            g.over('Crown Lost in Darkness', `Your reign ended on Night ${day}`);
            return;
          }
        }
      }

      // Rabbits hopping
      for (const rb of rabbits) {
        rb.t -= dt;
        if (rb.t <= 0) { rb.t = rand(1.2, 2.8); rb.vx = rand(-34, 34); }
        rb.x = clamp(rb.x + rb.vx * dt, 240, WORLD_W - 240);
      }

      // Subjects AI (Builders construct & repair; Archers hunt by day & defend walls/towers by night!)
      const activeTowers = sites.filter(s => s.kind === 'tower' && s.lv > 0);
      let towerSlots = new Map();
      for (const t of activeTowers) towerSlots.set(t, t.lv);

      for (const sb of subjects) {
        if (sb.cd > 0) sb.cd -= dt;
        if (sb.role === 'villager') {
          const d = 1200 - sb.x;
          if (Math.abs(d) > 35) { sb.dir = Math.sign(d); sb.x += sb.dir * 82 * dt; }
        } else if (sb.role === 'builder') {
          // Find queued build OR damaged wall
          const job = sites.find(s => s.queued) || sites.find(s => s.kind === 'wall' && s.lv > 0 && s.hp < s.maxHp);
          if (job) {
            const dx = job.x - sb.x;
            if (Math.abs(dx) > 18) { sb.dir = Math.sign(dx); sb.x += sb.dir * 96 * dt; }
            else {
              if (job.queued) {
                job.buildProg += dt;
                if (job.buildProg >= 1.5) {
                  job.queued = false; job.lv++;
                  if (job.kind === 'wall') { job.maxHp = WALL_HP[job.lv]; job.hp = job.maxHp; }
                  g.burst(job.x - camX, GY - 32, '#f5b841', 16);
                  g.fx('clear');
                  checkMedals();
                }
              } else {
                job.hp = Math.min(job.maxHp, job.hp + 26 * dt);
              }
            }
          } else {
            const idleX = 1200 + sb.side * 68;
            if (Math.abs(idleX - sb.x) > 14) { sb.dir = Math.sign(idleX - sb.x); sb.x += sb.dir * 65 * dt; }
          }
        } else if (sb.role === 'archer') {
          sb.onTower = null;
          if (dayProg >= 0.50 || greeds.length > 0) {
            // Defend! Climb tower on your side if slot open, else stand behind outer wall
            const myTower = activeTowers.find(t => t.side === sb.side && (towerSlots.get(t) || 0) > 0);
            if (myTower) {
              towerSlots.set(myTower, towerSlots.get(myTower) - 1);
              if (Math.abs(myTower.x - sb.x) > 14) { sb.dir = Math.sign(myTower.x - sb.x); sb.x += sb.dir * 112 * dt; }
              else { sb.onTower = myTower; sb.dir = myTower.side; }
            } else {
              const wx = outerWallX(sb.side) - sb.side * 24;
              if (Math.abs(wx - sb.x) > 16) { sb.dir = Math.sign(wx - sb.x); sb.x += sb.dir * 110 * dt; }
              else sb.dir = sb.side;
            }
            // Shoot nearest Greed in range
            const rng = sb.onTower ? 310 : 250;
            const foe = greeds.filter(gr => gr.hp > 0 && Math.abs(gr.x - sb.x) < rng)
              .sort((a, b) => Math.abs(a.x - sb.x) - Math.abs(b.x - sb.x))[0];
            if (foe && sb.cd <= 0) {
              sb.cd = sb.onTower ? 0.62 : 0.78;
              sb.dir = Math.sign(foe.x - sb.x) || sb.side;
              const sy = sb.onTower ? GY - 68 : GY - 22;
              const dx = foe.x - sb.x, flight = Math.max(0.28, Math.abs(dx) / 420);
              arrows.push({ x: sb.x, y: sy, vx: dx / flight, vy: (GY - 18 - sy - 0.5 * 360 * flight * flight) / flight, dmg: 18 + sites[0].lv * 4, targetKind: 'greed' });
              g.fx('shoot');
            }
          } else {
            // Daytime hunting! Hunt rabbits outside walls for gold coins
            const huntX = sb.side === -1 ? 610 : 1790;
            const prey = rabbits.filter(rb => Math.abs(rb.x - sb.x) < 230)[0];
            if (prey && sb.cd <= 0) {
              sb.cd = 1.25;
              sb.dir = Math.sign(prey.x - sb.x);
              arrows.push({ x: sb.x, y: GY - 22, vx: sb.dir * 380, vy: -45, dmg: 20, targetKind: 'rabbit' });
            } else if (Math.abs(huntX - sb.x) > 45) {
              sb.dir = Math.sign(huntX - sb.x); sb.x += sb.dir * 86 * dt;
            }
          }
        }
      }

      // Arrows flight & hit
      for (let i = arrows.length - 1; i >= 0; i--) {
        const ar = arrows[i];
        ar.vy += 360 * dt;
        ar.x += ar.vx * dt; ar.y += ar.vy * dt;
        if (ar.y >= GY) { arrows.splice(i, 1); continue; }
        let hit = false;
        if (ar.targetKind === 'greed') {
          for (let j = greeds.length - 1; j >= 0; j--) {
            const gr = greeds[j];
            if (Math.abs(gr.x - ar.x) < (gr.kind === 'boss' ? 28 : 16) && ar.y > GY - (gr.kind === 'boss' ? 62 : 34)) {
              gr.hp -= ar.dmg;
              g.burst(ar.x - camX, ar.y, '#c084fc', 6);
              if (gr.hp <= 0) {
                addScore(gr.kind === 'boss' ? 350 : 45);
                if (gr.kind === 'boss' || gameRoll() < 0.45) spawnCoin(gr.x, GY - 14);
                g.burst(gr.x - camX, GY - 20, '#a855f7', gr.kind === 'boss' ? 30 : 12);
                greeds.splice(j, 1);
              }
              hit = true; break;
            }
          }
        } else {
          for (let j = rabbits.length - 1; j >= 0; j--) {
            if (Math.abs(rabbits[j].x - ar.x) < 16) {
              spawnCoin(rabbits[j].x, GY - 10);
              rabbits.splice(j, 1);
              hit = true; break;
            }
          }
        }
        if (hit) arrows.splice(i, 1);
      }

      // Greed AI: march inward, bash walls, or snatch Coins / Crown!
      for (let i = greeds.length - 1; i >= 0; i--) {
        const gr = greeds[i];
        if (gr.cd > 0) gr.cd -= dt;
        if (gr.hasCrown) {
          gr.x += gr.side * 90 * dt;
          continue;
        }
        // Retreat at bright dawn (if non-boss)
        if (!isNight && dayProg < 0.45 && gr.kind !== 'boss') {
          gr.x += gr.side * 120 * dt;
          if (gr.x < 130 || gr.x > WORLD_W - 130) greeds.splice(i, 1);
          continue;
        }
        // Check wall blocking path
        const dirIn = -gr.side;
        const wall = sites.find(s => s.kind === 'wall' && s.lv > 0 && s.hp > 0 && Math.abs(s.x - gr.x) < 28);
        if (wall) {
          if (gr.cd <= 0) {
            gr.cd = 0.85;
            wall.hp -= gr.dmg;
            g.burst(wall.x - camX, GY - 24, '#f59e0b', 6);
            g.fx('hit');
            if (wall.hp <= 0) {
              wall.hp = 0; wall.lv = 0; lostWallEver = true;
              g.shake(6); g.fx('boom');
              g.popup(wall.x - camX, GY - 60, 'WALL BREACHED!', '#ef4444');
            }
          }
          continue;
        }
        // Grab dropped crown if nearby!
        if (crownDropped && !crownDropped.carriedBy && Math.abs(gr.x - crownDropped.x) < 24) {
          crownDropped.carriedBy = gr; gr.hasCrown = true;
          g.popup(gr.x - camX, GY - 64, 'GREED STOLE THE CROWN!', '#ef4444');
          continue;
        }
        // Hit the Monarch!
        if (Math.abs(gr.x - king.x) < 26 && invuln <= 0) {
          invuln = 1.25;
          g.shake(6); g.fx('hit');
          if (coins > 0) {
            coins--;
            g.popup(king.x - camX, GY - 76, '-1 Coin Stolen!', '#fb923c');
            gr.x -= dirIn * 40;
          } else if (!crownDropped) {
            crownDropped = { x: king.x, y: GY - 48, vx: -king.dir * 85, vy: -145, timer: 4.5, carriedBy: null };
            g.popup(king.x - camX, GY - 80, 'CROWN KNOCKED OFF! GRAB IT!', '#ef4444');
            g.fx('boom');
          }
          continue;
        }
        gr.x += dirIn * gr.spd * dt;
      }
    },
    draw() {
      // Dynamic Day -> Sunset -> Night -> Dawn Sky Gradient!
      const isNight = dayProg >= 0.62 && dayProg < 0.94;
      const isSunset = dayProg >= 0.48 && dayProg < 0.66;
      const skyTop = isNight ? (bloodNight ? '#1f0614' : '#060918') : isSunset ? '#3b1544' : '#1d4ed8';
      const skyMid = isNight ? (bloodNight ? '#450a1f' : '#131b3a') : isSunset ? '#b43b49' : '#38bdf8';
      const skyBot = isNight ? (bloodNight ? '#6b1227' : '#1e2b4d') : isSunset ? '#f59e0b' : '#fde68a';

      const drawScene = (reflect = false) => {
        const sg = c.createLinearGradient(0, 0, 0, GY);
        sg.addColorStop(0, skyTop); sg.addColorStop(0.62, skyMid); sg.addColorStop(1, skyBot);
        c.fillStyle = sg; c.fillRect(0, 0, 960, GY);

        // Sun / Moon / Blood Moon
        const orbX = 480 + Math.cos((dayProg - 0.25) * Math.PI * 2) * 320;
        const orbY = 140 + Math.sin(dayProg * Math.PI) * -40;
        if (isNight) {
          c.fillStyle = bloodNight ? '#dc2626' : '#f1f5f9';
          c.beginPath(); c.arc(720, 118, bloodNight ? 36 : 26, 0, Math.PI * 2); c.fill();
          if (bloodNight) {
            const bg2 = c.createRadialGradient(720, 118, 20, 720, 118, 120);
            bg2.addColorStop(0, 'rgba(220,38,38,0.45)'); bg2.addColorStop(1, 'rgba(220,38,38,0)');
            c.fillStyle = bg2; c.beginPath(); c.arc(720, 118, 120, 0, Math.PI * 2); c.fill();
          }
        } else {
          c.fillStyle = '#fef08a';
          c.beginPath(); c.arc(clamp(orbX, 110, 850), clamp(orbY, 68, 220), 28, 0, Math.PI * 2); c.fill();
        }

        // Parallax Pine Forest
        for (const pn of pines) {
          const px = pn.x - camX * 0.72;
          if (px < -60 || px > 1020) continue;
          c.fillStyle = isNight ? '#0a141c' : pn.col;
          c.beginPath(); c.moveTo(px, GY - pn.h); c.lineTo(px + pn.w, GY); c.lineTo(px - pn.w, GY); c.closePath(); c.fill();
        }

        // Grass Meadow Bank
        c.fillStyle = isNight ? '#152b22' : '#2e6f31';
        c.fillRect(0, GY - 12, 960, 14);

        // Violet Greed Portals at far left & right
        for (const pxW of [130, 2270]) {
          const sx = pxW - camX;
          if (sx < -80 || sx > 1040) continue;
          const pg = c.createRadialGradient(sx, GY - 48, 8, sx, GY - 48, 56);
          pg.addColorStop(0, '#c084fc'); pg.addColorStop(0.6, '#581c87'); pg.addColorStop(1, 'rgba(88,28,135,0)');
          c.fillStyle = pg; c.beginPath(); c.arc(sx, GY - 48, 56, 0, Math.PI * 2); c.fill();
          rr(c, sx - 20, GY - 82, 40, 82, 20, '#2e1065', '#c084fc', 2.4);
        }

        // Structures: Campfire / Keep, Tool Stands, Walls, Watchtowers
        for (const s of sites) {
          const sx = s.x - camX;
          if (sx < -90 || sx > 1050) continue;
          if (s.kind === 'keep') {
            if (s.lv === 0) {
              // Warm flickering Campfire
              const fl = Math.sin(time * 12) * 3;
              const fg = c.createRadialGradient(sx, GY - 18, 4, sx, GY - 18, 74);
              fg.addColorStop(0, 'rgba(251,146,60,0.65)'); fg.addColorStop(1, 'rgba(251,146,60,0)');
              c.fillStyle = fg; c.beginPath(); c.arc(sx, GY - 18, 74, 0, Math.PI * 2); c.fill();
              c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(sx - 12, GY - 4); c.lineTo(sx, GY - 34 + fl); c.lineTo(sx + 12, GY - 4); c.closePath(); c.fill();
              c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(sx - 6, GY - 4); c.lineTo(sx, GY - 22 + fl); c.lineTo(sx + 6, GY - 4); c.closePath(); c.fill();
            } else {
              const h = s.lv === 1 ? 74 : 112;
              rr(c, sx - 44, GY - h, 88, h, 4, s.lv === 1 ? '#78350f' : '#475569', '#0f172a', 2);
              rr(c, sx - 12, GY - 32, 24, 32, 8, '#1e293b');
              c.fillStyle = '#dc2626'; c.fillRect(sx - 2, GY - h - 24, 24, 14);
              c.fillStyle = '#fde047'; c.fillRect(sx - 4, GY - h - 26, 3, 28);
            }
          } else if (s.kind === 'bow' || s.kind === 'ham') {
            rr(c, sx - 16, GY - 34, 32, 34, 4, '#78350f', '#451a03', 1.4);
            txt(c, s.kind === 'bow' ? '🏹' : '🔨', sx, GY - 18, 15, '#fef08a');
          } else if (s.kind === 'wall') {
            if (s.lv === 0) {
              c.fillStyle = '#6b4c35'; c.beginPath(); c.ellipse(sx, GY - 2, 18, 8, 0, Math.PI, 0); c.fill();
            } else {
              const wh = s.lv === 1 ? 42 : s.lv === 2 ? 58 : 72;
              const wc = s.lv === 1 ? '#92400e' : s.lv === 2 ? '#64748b' : '#334155';
              rr(c, sx - 14, GY - wh, 28, wh, 3, wc, '#0f172a', 2);
              c.fillStyle = s.lv === 3 ? '#f5b841' : '#cbd5e1';
              c.fillRect(sx - 14, GY - wh - 6, 8, 6); c.fillRect(sx + 6, GY - wh - 6, 8, 6);
              if (!reflect && s.hp < s.maxHp) drawBar(c, sx - 18, GY - wh - 15, 36, 5, s.hp / s.maxHp, '#22c55e');
            }
          } else if (s.kind === 'tower') {
            if (s.lv === 0) {
              c.fillStyle = '#57534e'; c.fillRect(sx - 14, GY - 8, 28, 8);
            } else {
              const th = s.lv === 1 ? 66 : 86;
              rr(c, sx - 15, GY - th, 30, th, 3, s.lv === 1 ? '#78350f' : '#64748b', '#0f172a', 2);
              rr(c, sx - 20, GY - th - 10, 40, 12, 3, '#475569', '#0f172a', 1.6);
            }
          }
        }

        // Vagrants, Rabbits, Subjects
        for (const v of vagrants) {
          const sx = v.x - camX; if (sx < -30 || sx > 990) continue;
          rr(c, sx - 6, GY - 24, 12, 24, 3, '#94a3b8', '#1e293b', 1.2);
          c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(sx, GY - 29, 5, 0, Math.PI * 2); c.fill();
        }
        for (const rb of rabbits) {
          const sx = rb.x - camX; if (sx < -20 || sx > 980) continue;
          c.fillStyle = '#e7e5e4'; c.beginPath(); c.ellipse(sx, GY - 5, 6, 4.5, 0, 0, Math.PI * 2); c.fill();
        }
        for (const sb of subjects) {
          const sx = sb.x - camX; if (sx < -30 || sx > 990) continue;
          const sy = sb.onTower ? GY - (sb.onTower.lv === 1 ? 74 : 94) : GY;
          const col = sb.role === 'archer' ? '#22c55e' : sb.role === 'builder' ? '#f59e0b' : '#cbd5e1';
          rr(c, sx - 6, sy - 24, 12, 24, 3, col, '#0f172a', 1.2);
          c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(sx, sy - 29, 5.5, 0, Math.PI * 2); c.fill();
          if (sb.role === 'archer') {
            c.strokeStyle = '#fde047'; c.lineWidth = 2;
            c.beginPath(); c.arc(sx + sb.dir * 6, sy - 16, 7, -1, 1); c.stroke();
          }
        }

        // Shadow Greed
        for (const gr of greeds) {
          const sx = gr.x - camX; if (sx < -60 || sx > 1020) continue;
          const h = gr.kind === 'boss' ? 54 : 24, w = gr.kind === 'boss' ? 38 : 16;
          rr(c, sx - w / 2, GY - h, w, h, 7, '#1e0b2e', '#c084fc', 1.8);
          c.fillStyle = '#fef08a'; c.fillRect(sx - 4, GY - h + 8, 3, 3); c.fillRect(sx + 2, GY - h + 8, 3, 3);
          if (gr.kind === 'mask') {
            c.fillStyle = '#e2e8f0'; c.fillRect(sx - 6, GY - h + 4, 12, 8);
          }
          if (!reflect && gr.hp < gr.maxHp) drawBar(c, sx - 18, GY - h - 10, 36, 4, gr.hp / gr.maxHp, '#c084fc');
        }

        // Monarch on Royal White Steed!
        const kx = king.x - camX, bob = Math.abs(Math.sin(king.gallop)) * 4;
        c.save(); c.translate(kx, GY - bob); c.scale(king.dir, 1);
        // Horse legs + white body + head
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 4;
        const leg = Math.sin(king.gallop) * 8;
        c.beginPath(); c.moveTo(-10, -14); c.lineTo(-12 - leg, 0); c.moveTo(10, -14); c.lineTo(12 + leg, 0); c.stroke();
        rr(c, -18, -32, 36, 18, 7, '#f8fafc', '#94a3b8', 1.4);
        rr(c, 12, -46, 14, 18, 5, '#f8fafc', '#94a3b8', 1.4);
        // Royal Crimson Cloak & Golden Crown
        rr(c, -12, -52, 20, 24, 5, '#dc2626', '#7f1d1d', 1.4);
        c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(0, -56, 7, 0, Math.PI * 2); c.fill();
        if (!crownDropped) {
          c.fillStyle = '#facc15';
          c.beginPath(); c.moveTo(-7, -61); c.lineTo(-6, -70); c.lineTo(0, -64); c.lineTo(6, -70); c.lineTo(7, -61); c.closePath(); c.fill();
        }
        c.restore();

        // Dropped Golden Crown
        if (crownDropped) {
          const cx2 = crownDropped.x - camX, cy2 = crownDropped.y;
          c.fillStyle = '#facc15';
          c.beginPath(); c.moveTo(cx2 - 9, cy2); c.lineTo(cx2 - 8, cy2 - 12); c.lineTo(cx2, cy2 - 5); c.lineTo(cx2 + 8, cy2 - 12); c.lineTo(cx2 + 9, cy2); c.closePath(); c.fill();
        }

        // Ground Coins & Arrows
        for (const cn of groundCoins) {
          const sx = cn.x - camX; if (sx < -20 || sx > 980) continue;
          c.fillStyle = '#facc15'; c.beginPath(); c.arc(sx, cn.y, 5.5, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#a16207'; c.lineWidth = 1.2; c.stroke();
        }
        for (const ar of arrows) {
          const sx = ar.x - camX; if (sx < -20 || sx > 980) continue;
          c.strokeStyle = '#fef08a'; c.lineWidth = 2.2;
          c.beginPath(); c.moveTo(sx, ar.y); c.lineTo(sx - ar.vx * 0.03, ar.y - ar.vy * 0.03); c.stroke();
        }
      };

      // 1. Draw main world above water line
      c.save();
      c.beginPath(); c.rect(0, 0, 960, GY); c.clip();
      drawScene(false);
      c.restore();

      // 2. Iconic Kingdom Water Mirror Reflection below GY!
      c.save();
      c.beginPath(); c.rect(0, GY, 960, 540 - GY); c.clip();
      c.translate(0, GY);
      c.scale(1, -0.52);
      c.translate(0, -GY);
      drawScene(true);
      c.restore();
      // Shimmering translucent water glaze & horizontal ripples
      const wg = c.createLinearGradient(0, GY, 0, 540);
      wg.addColorStop(0, 'rgba(8,22,42,0.48)'); wg.addColorStop(1, 'rgba(4,10,24,0.86)');
      c.fillStyle = wg; c.fillRect(0, GY, 960, 540 - GY);
      c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1.4;
      for (let ry = GY + 8; ry < 536; ry += 11) {
        const shift = Math.sin(time * 2.2 + ry * 0.3) * 14;
        c.beginPath(); c.moveTo(40 + shift, ry); c.lineTo(280 + shift, ry);
        c.moveTo(420 - shift, ry); c.lineTo(820 - shift, ry); c.stroke();
      }

      // Floating Coin-Slot Interaction Prompt above nearest structure/vagrant!
      const pr = nearestPrompt();
      if (pr) {
        const px = clamp(pr.x - camX, 130, 830);
        rr(c, px - 122, GY - 126, 244, 34, 10, 'rgba(10,16,30,0.92)', coins >= pr.cost ? '#facc15' : '#ef4444', 1.8);
        txt(c, `SPACE · ${pr.label}`, px, GY - 108, 12, coins >= pr.cost ? '#fef08a' : '#fca5a5', 'center', 800);
      }

      // Crisp Top HUD Bar
      rr(c, 12, 10, 936, 44, 10, 'rgba(10,15,28,0.88)', 'rgba(255,255,255,0.14)', 1.2);
      txt(c, `CROWN FRONTIER`, 28, 32, 15, '#f5b841', 'left', 900);
      const phaseLabel = isNight ? (bloodNight ? 'BLOOD MOON' : 'NIGHT SIEGE') : dayProg > 0.48 ? 'DUSK' : 'DAYLIGHT';
      txt(c, `Day ${day}/5 · ${phaseLabel}`, 215, 32, 14, isNight ? '#f87171' : '#fde047', 'left', 800);
      const archers = subjects.filter(s => s.role === 'archer').length;
      const builders = subjects.filter(s => s.role === 'builder').length;
      txt(c, `🏹 ${archers}  🔨 ${builders}  👤 ${subjects.length}`, 455, 32, 13, '#e2e8f0', 'left', 700);
      // Stacked Gold Coin Pouch display
      rr(c, 742, 16, 194, 32, 8, 'rgba(30,41,59,0.9)', '#facc15', 1.5);
      for (let i = 0; i < Math.min(8, coins); i++) {
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(760 + i * 11, 32, 6, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#92400e'; c.lineWidth = 1; c.stroke();
      }
      txt(c, `${coins}g`, 924, 33, 14, '#fef08a', 'right', 900);

      // Minimap strip at bottom-center showing portals, walls, keep, king & greed!
      rr(c, 260, 496, 440, 32, 8, 'rgba(10,15,28,0.86)', 'rgba(255,255,255,0.16)', 1.2);
      const mxMap = wx => 274 + (wx / WORLD_W) * 412;
      c.fillStyle = '#9333ea'; c.fillRect(mxMap(130) - 3, 504, 6, 16); c.fillRect(mxMap(2270) - 3, 504, 6, 16);
      for (const s of sites) {
        if (s.kind === 'wall' && s.lv > 0) { c.fillStyle = '#94a3b8'; c.fillRect(mxMap(s.x) - 2, 504, 4, 16); }
      }
      c.fillStyle = '#f97316'; c.fillRect(mxMap(1200) - 3, 504, 6, 16);
      for (const gr of greeds) { c.fillStyle = '#ef4444'; c.fillRect(mxMap(gr.x) - 2, 508, 4, 8); }
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(mxMap(king.x), 512, 4.5, 0, Math.PI * 2); c.fill();

      // Context caption
      txt(c, msg, 480, 72, 12, 'rgba(241,245,249,0.88)', 'center', 700);
    },
    key(code) {
      if (ended) return;
      if (code === 'Space' || code === 'ArrowDown' || code === 'KeyS' || code === 'Enter') tossCoin();
    },
    pointer(type, x, y) {
      if (ended) return;
      if (type === 'down') {
        const pr = nearestPrompt();
        if (pr && Math.abs((pr.x - camX) - x) < 96 && y > 260 && y < 440) {
          tossCoin();
          return;
        }
        heldPointerX = x;
      } else if (type === 'move' && heldPointerX !== null) {
        heldPointerX = x;
      } else if (type === 'up') {
        heldPointerX = null;
      }
    }
  };
}

registerGame({
  id: 'frontier',
  title: 'Crown Frontier',
  cat: 'Strategy',
  counterpart: 'Kingdom: Two Crowns',
  create: createFrontier,
  description: 'Ride your royal steed along a twilight frontier with shimmering water reflections! Toss gold to recruit Archers & Builders, fortify walls, and hold back nightly Greed sieges.',
  guide: 'A D / ← → / Hold side|Ride steed,Shift|Gallop,Space / ↓ / Click site|Toss gold coin to build & recruit',
  modes: ['5-Night Siege', 'Blood Moon'],
  modeDetails: [
    'Fortify both flanks across 5 escalating days and survive the Night 5 Blood Moon Crusher Siege!',
    'Blood Moon: every single night brings crimson moon raids and early Crushers (+40% score).'
  ],
  mastery: [
    'Hire Archers early so they hunt woodland rabbits by day for free gold, and fortify BOTH flanks before Night 2.',
    'Build Stone Walls on both flanks with 4+ subjects',
    'Survive Night 3 without losing a single Wall',
    'Survive the Night 5 Final Siege'
  ],
  playTips: 'Upgrade your central Campfire into a Timber Hall and Stone Citadel for larger daily Dawn tax chests and stronger arrows! Keep at least 2–3 coins in your pouch during night raids so Greed cannot knock off your Golden Crown.',
  aliases: 'crown frontier kingdom two crowns monarch steed walls archers builders greed blood moon water reflection',
  soundBank: 7,
  controller: ['Space', 'ArrowDown', 'ShiftLeft'],
  cover(h) {
    const { c, rect, path, line, ell, dot, grad, sky, glow, place, stars, float, rr } = h;
    sky('#1a0b2e', '#6d1d3a', '#d97706');
    stars(30, 600, 120);
    // Giant Crimson-Gold Moon
    glow(450, 86, 110, '#ef444466');
    dot(450, 86, 44, '#fca5a5');
    // Pine treeline silhouette
    for (let x = -10; x < 620; x += 36) {
      path([x, 224, x + 18, 128 + (x % 3) * 14, x + 36, 224], '#0e1824');
    }
    // Stone Watchtower & Fortified Wall
    rr(c, 355, 112, 42, 112, 3, '#475569', '#0f172a', 2);
    rr(c, 348, 102, 56, 16, 3, '#64748b', '#0f172a', 2);
    rr(c, 420, 152, 28, 72, 3, '#64748b', '#0f172a', 2);
    // Fiery arrow streaking right toward violet Greed portal
    glow(540, 178, 54, '#a855f788');
    rr(c, 520, 138, 42, 86, 20, '#3b0764', '#c084fc', 2.4);
    line(396, 100, 506, 148, '#fde047', 3);
    // Campfire warm glow
    glow(100, 206, 68, '#f9731688');
    path([86, 224, 100, 182 + float * 3, 114, 224], '#f97316');
    path([93, 224, 100, 198 + float * 2, 107, 224], '#fef08a');
    // Monarch on White Steed with Golden Crown
    place(236, 224 - Math.abs(float) * 3, 1.4, 0, () => {
      rr(c, -18, -32, 36, 18, 7, '#f8fafc');
      rr(c, 12, -46, 14, 18, 5, '#f8fafc');
      rr(c, -12, -52, 20, 24, 5, '#dc2626');
      dot(0, -56, 7, '#fed7aa');
      path([-7, -61, -6, -71, 0, -64, 6, -71, 7, -61], '#facc15');
    });
    // Iconic shimmering Kingdom water reflection strip along bottom!
    rect(0, 224, 600, 96, grad(0, 224, 0, 320, '#1e1033', '#090d1f'));
    glow(100, 250, 54, '#f9731644');
    glow(450, 272, 72, '#ef444433');
    glow(540, 252, 46, '#a855f744');
    for (let y = 234; y < 316; y += 10) {
      line(30 + (y % 3) * 20, y, 570 - (y % 2) * 30, y, '#ffffff22', 1.8);
    }
  }
});

})();
