// New Games Batch 11 — Golden Age Arcade Legends (10 Iconic Real-Counterpart Classics)
(() => {
'use strict';

// ============================================================================
// Shared Retro Arcade Helpers (scoped privately inside batch-11 IIFE)
// ============================================================================
const TAU = Math.PI * 2;
const randInt = (lo, hi) => Math.floor(rand(lo, hi + 1));
const pick = arr => arr[Math.floor(gameRoll() * arr.length)];
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

function drawPxSprite(c, rows, cx, cy, px, col, glowCol = null) {
  const h = rows.length;
  const w = rows[0].length;
  const ox = cx - (w * px) / 2;
  const oy = cy - (h * px) / 2;
  c.save();
  if (glowCol) {
    c.shadowColor = glowCol;
    c.shadowBlur = 10;
  }
  c.fillStyle = col;
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let colIdx = 0; colIdx < w; colIdx++) {
      if (row[colIdx] === '#') {
        c.fillRect(ox + colIdx * px, oy + r * px, px + 0.35, px + 0.35);
      }
    }
  }
  c.restore();
}

function drawHeart(c, x, y, s, col = '#fb7185', empty = false) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, s * 0.45);
  c.bezierCurveTo(-s * 1.15, -s * 0.35, -s * 0.65, -s * 1.15, 0, -s * 0.45);
  c.bezierCurveTo(s * 0.65, -s * 1.15, s * 1.15, -s * 0.35, 0, s * 0.45);
  c.closePath();
  if (empty) {
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 1.2;
    c.stroke();
  } else {
    c.fillStyle = col;
    c.fill();
  }
  c.restore();
}

// Crisp 7-segment retro LCD digit renderer (great for Pong / arcade scoreboards)
const SEG_MAP = [
  [1,1,1,1,1,1,0], // 0
  [0,1,1,0,0,0,0], // 1
  [1,1,0,1,1,0,1], // 2
  [1,1,1,1,0,0,1], // 3
  [0,1,1,0,0,1,1], // 4
  [1,0,1,1,0,1,1], // 5
  [1,0,1,1,1,1,1], // 6
  [1,1,1,0,0,0,0], // 7
  [1,1,1,1,1,1,1], // 8
  [1,1,1,1,0,1,1]  // 9
];
function drawLCDDigit(c, d, x, y, w, h, onCol, offCol = 'rgba(255,255,255,0.04)') {
  const segs = SEG_MAP[clamp(d | 0, 0, 9)];
  const t = Math.max(3, w * 0.18);
  const hh = h / 2;
  const rects = [
    [x + t, y, w - t * 2, t],               // a top
    [x + w - t, y + t, t, hh - t * 1.4],    // b top-right
    [x + w - t, y + hh + t * 0.4, t, hh - t * 1.4], // c bot-right
    [x + t, y + h - t, w - t * 2, t],       // d bottom
    [x, y + hh + t * 0.4, t, hh - t * 1.4], // e bot-left
    [x, y + t, t, hh - t * 1.4],            // f top-left
    [x + t, y + hh - t / 2, w - t * 2, t]   // g middle
  ];
  for (let i = 0; i < 7; i++) {
    const [rx, ry, rw, rh] = rects[i];
    rr(c, rx, ry, rw, rh, t * 0.4, segs[i] ? onCol : offCol);
  }
}

function drawScanlines(c, alpha = 0.05) {
  c.save();
  c.fillStyle = `rgba(0,0,0,${alpha})`;
  for (let y = 0; y < 540; y += 4) c.fillRect(0, y, 960, 1.5);
  c.restore();
}

function makeJingle(g) {
  const q = [];
  return {
    play(seq, wave = 'square', vol = 0.16) {
      let acc = 0;
      for (const [delay, m, dur = 0.11] of seq) {
        acc += delay;
        q.push({ t: acc, m, dur, wave, vol });
      }
    },
    tick(dt) {
      for (let i = q.length - 1; i >= 0; i--) {
        q[i].t -= dt;
        if (q[i].t <= 0) {
          const ev = q.splice(i, 1)[0];
          if (Array.isArray(ev.m)) g.chord?.(ev.m, ev.dur, ev.wave, ev.vol);
          else g.note?.(ev.m, ev.dur, ev.wave, ev.vol);
        }
      }
    }
  };
}

function drawIntroTag(c, title, sub, timer, dur, accent = '#38bdf8', y = 248) {
  if (timer <= 0) return;
  const p = clamp(timer / dur, 0, 1);
  const alpha = p > 0.8 ? (1 - p) / 0.2 : Math.min(1, p * 3.2);
  c.save();
  c.globalAlpha = clamp(alpha, 0, 0.94);
  rr(c, 260, y - 34, 440, sub ? 70 : 50, 14, 'rgba(6,10,20,0.88)', accent, 2);
  txt(c, title, 480, sub ? y - 10 : y - 9, 24, accent, 'center', 900);
  if (sub) txt(c, sub, 480, y + 17, 13, '#e2e8f0', 'center', 700);
  c.restore();
}

function drawMiniCannon(c, x, y, col = '#38bdf8', empty = false) {
  c.save();
  c.translate(x, y);
  c.globalAlpha = empty ? 0.22 : 1;
  rr(c, -10, 0, 20, 7, 2, col);
  rr(c, -6, -4, 12, 4, 2, col);
  rr(c, -2, -8, 4, 5, 1, '#e0f2fe');
  c.restore();
}

// ============================================================================
// 1. STAR INVADERS (Space Invaders)
// ============================================================================
const INV_SPRITES = {
  squid: [
    ['...##...','..####..','.######.','##.##.##','########','..#..#..','.#.##.#.','#.#..#.#'],
    ['...##...','..####..','.######.','##.##.##','########','.#.##.#.','#......#','.#....#.']
  ],
  crab: [
    ['..#.....#..','...#...#...','..#######..','.###.###.##','###########','#.#######.#','#.#.....#.#','...##.##...'],
    ['..#.....#..','#..#...#..#','# ####### #','###.###.###','###########','.#########.', '..#.....#..','.#.......#.']
  ],
  octo: [
    ['....####....','.##########.','############','###..##..###','############','...##..##...','..##.##.##..','##........##'],
    ['....####....','.##########.','############','###..##..###','############','..###..###..','.###.##.###.','..##....##..']
  ],
  ufo: [
    ['.....######.....','...##########...','..############..','.###.##.##.#####','################','..###..##..###..','...#........#...']
  ]
};

function createInvaders(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const hyper = g.mode === 1;
  const GROUND_Y = 496;
  const PLAYER_Y = 468;

  const stars = Array.from({ length: 95 }, () => ({
    x: rand(0, 960), y: rand(0, 490), r: rand(0.7, 2.1), p: rand(0, TAU), s: rand(1.2, 3.8)
  }));

  let score = 0, lives = 3, wave = 1, extraLifeAwarded = false;
  let over = false, wavePause = 0, respawnTimer = 0, invuln = 0, introT = 1.3;
  let time = 0, shotsFired = 0, ufoKilled = false;
  const jingle = makeJingle(g);

  const player = { x: 480, vx: 0, w: 42, h: 20, cd: 0, twinTimer: 0, muzzleT: 0, fireBuf: 0 };
  let ptrActive = false, ptrX = 480;

  let aliens = [];
  let alienDir = 1, alienFrame = 0, marchTimer = 0, marchBeat = 0;
  let enemyFireTimer = 0.9, diverTimer = 4.2;

  let pShots = [], eShots = [], divers = [], blasts = [];
  let ufo = null, ufoTimer = rand(12, 18);

  // 4 destructible pixel-block bunker shields (14x9 grid of 5px blocks)
  const BW = 14, BH = 9, BS = 5;
  let bunkers = [];

  function makeBunkerGrid() {
    const grid = [];
    for (let r = 0; r < BH; r++) {
      const row = new Uint8Array(BW);
      for (let col = 0; col < BW; col++) {
        let on = 1;
        if (r === 0 && (col < 3 || col > BW - 4)) on = 0;
        if (r === 1 && (col < 2 || col > BW - 3)) on = 0;
        if (r === 2 && (col < 1 || col > BW - 2)) on = 0;
        if (r >= 6 && col >= 4 && col <= BW - 5) on = 0;
        if (r === 5 && col >= 5 && col <= BW - 6) on = 0;
        row[col] = on;
      }
      grid.push(row);
    }
    return grid;
  }

  function initBunkers(repairOnly = false) {
    const xs = [180, 380, 580, 780];
    if (!repairOnly || bunkers.length === 0) {
      bunkers = xs.map(cx => ({ x: cx - (BW * BS) / 2, y: 404, grid: makeBunkerGrid() }));
      return;
    }
    const fresh = makeBunkerGrid();
    for (const b of bunkers) {
      for (let r = 0; r < BH; r++) {
        for (let col = 0; col < BW; col++) {
          if (fresh[r][col] && !b.grid[r][col] && (wave % 2 === 1 || gameRoll() < 0.45)) {
            b.grid[r][col] = 1;
          }
        }
      }
    }
  }

  function spawnWave() {
    aliens = [];
    divers = [];
    eShots = [];
    pShots = [];
    alienDir = 1;
    alienFrame = 0;
    marchTimer = 0.55;
    introT = 1.35;
    const startY = Math.min(182, 86 + (wave - 1) * 14);
    for (let r = 0; r < 5; r++) {
      const type = r === 0 ? 'squid' : r <= 2 ? 'crab' : 'octo';
      const pts = r === 0 ? 30 : r <= 2 ? 20 : 10;
      const col = r === 0 ? '#f472b6' : r <= 2 ? '#38bdf8' : '#4ade80';
      for (let colIdx = 0; colIdx < 11; colIdx++) {
        aliens.push({
          row: r, col: colIdx, type, pts, color: col,
          x: 190 + colIdx * 58,
          y: startY + r * 42,
          alive: true, diving: false
        });
      }
    }
    initBunkers(wave > 1);
    jingle.play([[0, 52, 0.09], [0.09, 59, 0.09], [0.09, 64, 0.14], [0.1, [64, 71, 76], 0.24]], 'square', 0.15);
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (!extraLifeAwarded && score >= 1500) {
      extraLifeAwarded = true;
      lives = Math.min(5, lives + 1);
      g.fx('clear');
      g.popup(player.x, PLAYER_Y - 34, '1UP!', '#4ade80');
      jingle.play([[0, 64, 0.08], [0.08, 67, 0.08], [0.08, 76, 0.08], [0.08, 72, 0.08], [0.08, 74, 0.08], [0.08, 79, 0.2]], 'square', 0.18);
    }
    if (score >= 3000) g.medal(2);
  }

  function carveBunker(b, wx, wy, rad) {
    for (let r = 0; r < BH; r++) {
      for (let col = 0; col < BW; col++) {
        if (!b.grid[r][col]) continue;
        const bx = b.x + col * BS + BS / 2;
        const by = b.y + r * BS + BS / 2;
        const d = Math.hypot(bx - wx, by - wy);
        if (d <= rad || (d <= rad + 4 && gameRoll() < 0.45)) {
          b.grid[r][col] = 0;
        }
      }
    }
  }

  function hitBunker(wx, wy, rad) {
    for (const b of bunkers) {
      if (wx < b.x - 4 || wx > b.x + BW * BS + 4 || wy < b.y - 4 || wy > b.y + BH * BS + 4) continue;
      const c0 = clamp(Math.floor((wx - b.x) / BS), 0, BW - 1);
      const r0 = clamp(Math.floor((wy - b.y) / BS), 0, BH - 1);
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rrIdx = r0 + dr, ccIdx = c0 + dc;
          if (rrIdx >= 0 && rrIdx < BH && ccIdx >= 0 && ccIdx < BW && b.grid[rrIdx][ccIdx]) {
            carveBunker(b, wx, wy, rad);
            g.burst(wx, wy, '#4ade80', 6);
            return true;
          }
        }
      }
    }
    return false;
  }

  function firePlayer() {
    if (over || respawnTimer > 0) return;
    if (player.cd > 0) { player.fireBuf = 0.09; return; }
    const maxShots = hyper ? (player.twinTimer > 0 ? 4 : 3) : 2;
    if (pShots.length >= maxShots) return;
    shotsFired++;
    player.muzzleT = 0.08;
    player.fireBuf = 0;
    if (player.twinTimer > 0) {
      pShots.push({ x: player.x - 12, y: PLAYER_Y - 14, vy: -660 });
      pShots.push({ x: player.x + 12, y: PLAYER_Y - 14, vy: -660 });
      player.cd = 0.19;
    } else {
      pShots.push({ x: player.x, y: PLAYER_Y - 14, vy: -680 });
      player.cd = hyper ? 0.18 : 0.23;
    }
    g.fx('shoot');
    g.note?.(82, 0.045, 'square', 0.11);
  }

  function killPlayer() {
    if (invuln > 0 || respawnTimer > 0 || over) return;
    lives--;
    g.fx('boom');
    g.shake(10);
    g.flash?.('#f43f5e', 0.34);
    g.hitstop?.(0.065);
    g.burst(player.x, PLAYER_Y, '#38bdf8', 26);
    g.burst(player.x, PLAYER_Y, '#f97316', 18);
    g.ring?.(player.x, PLAYER_Y, '#f43f5e', 62);
    jingle.play([[0, 52, 0.1], [0.09, 45, 0.12], [0.1, 38, 0.22]], 'sawtooth', 0.18);
    eShots = [];
    if (lives <= 0) {
      over = true;
      g.over('DEFENSE BREACHED', `Wave ${wave} · ${ufoKilled ? 'UFO Hunter' : 'Fleet Overrun'}`);
    } else {
      respawnTimer = 1.25;
      invuln = 2.6;
      player.x = 480;
    }
  }

  spawnWave();

  return {
    key(code) {
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') firePlayer();
    },
    pointer(type, x, y) {
      if (type === 'down') {
        ptrActive = true;
        ptrX = x;
        firePlayer();
      } else if (type === 'move') {
        ptrX = x;
      } else if (type === 'up') {
        ptrActive = false;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;
      jingle.tick(dt);
      if (introT > 0) introT -= dt;
      if (player.muzzleT > 0) player.muzzleT -= dt;

      if (wavePause > 0) {
        wavePause -= dt;
        if (wavePause <= 0) {
          wave++;
          spawnWave();
        }
        return;
      }

      if (respawnTimer > 0) {
        respawnTimer -= dt;
      } else {
        if (invuln > 0) invuln -= dt;
        if (player.cd > 0) player.cd -= dt;
        if (player.twinTimer > 0) player.twinTimer -= dt;
        if (player.fireBuf > 0) {
          player.fireBuf -= dt;
          if (player.cd <= 0) firePlayer();
        }

        const dir = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
        if (dir !== 0) {
          player.vx = dir * (hyper ? 400 : 350);
          player.x += player.vx * dt;
        } else if (ptrActive) {
          const dx = ptrX - player.x;
          player.x += clamp(dx * 15, -450, 450) * dt;
        }
        player.x = clamp(player.x, 54, 906);

        if (g.down('Space') || g.down('ArrowUp') || g.down('KeyW') || ptrActive) {
          firePlayer();
        }
      }

      // Mystery UFO
      if (!ufo) {
        ufoTimer -= dt;
        if (ufoTimer <= 0) {
          const left = gameRoll() < 0.5;
          ufo = { x: left ? -45 : 1005, y: 66, vx: left ? 168 : -168, pulse: 0 };
          ufoTimer = rand(15, 22);
          g.note?.(69, 0.14, 'triangle', 0.16);
        }
      } else {
        ufo.x += ufo.vx * dt;
        ufo.pulse += dt;
        if (Math.floor((ufo.pulse - dt) * 6) !== Math.floor(ufo.pulse * 6)) {
          g.note?.(ufo.pulse % 0.34 < 0.17 ? 74 : 78, 0.05, 'sine', 0.08);
        }
        if (ufo.x < -60 || ufo.x > 1020) ufo = null;
      }

      // Active formation count & dynamic march tempo
      const aliveList = aliens.filter(a => a.alive && !a.diving);
      const totalAlive = aliens.filter(a => a.alive).length + divers.length;

      if (totalAlive === 0) {
        if (wave === 1) g.medal(1);
        if (wave >= 3) g.medal(2);
        addScore(250 + wave * 100, 480, 230, '#38bdf8');
        g.fx('clear');
        g.flash?.('#38bdf8', 0.22);
        g.ring?.(480, 270, '#38bdf8', 165);
        jingle.play([[0, 60, 0.09], [0.09, 64, 0.09], [0.09, 67, 0.09], [0.09, [72, 76, 79], 0.28]], 'square', 0.18);
        wavePause = 1.45;
        return;
      }

      // March cadence (authentic speedup curve as aliens vanish!)
      if (aliveList.length > 0) {
        const ratio = aliveList.length / 55;
        const waveFactor = Math.max(0.42, 1 - (wave - 1) * 0.1);
        const modeFactor = hyper ? 0.78 : 1;
        const interval = (0.042 + 0.54 * Math.pow(ratio, 1.35)) * waveFactor * modeFactor;
        marchTimer -= dt;
        if (marchTimer <= 0) {
          marchTimer = interval;
          alienFrame ^= 1;
          const stepX = (aliveList.length <= 4 ? 19 : 13) * alienDir;
          let hitWall = false;
          for (const a of aliveList) {
            if (a.x + stepX < 52 || a.x + stepX > 908) { hitWall = true; break; }
          }
          if (hitWall) {
            alienDir = -alienDir;
            for (const a of aliveList) {
              a.y += hyper ? 20 : 17;
              // Chew bunkers on overlap
              if (a.y + 14 >= 404) {
                for (const b of bunkers) {
                  if (a.x + 18 >= b.x && a.x - 18 <= b.x + BW * BS) {
                    carveBunker(b, a.x, a.y + 12, 18);
                  }
                }
              }
              if (a.y >= PLAYER_Y - 12) {
                over = true;
                g.fx('boom');
                g.shake(12);
                g.over('INVADERS LANDED', `Reached Wave ${wave}`);
                return;
              }
            }
          } else {
            for (const a of aliveList) a.x += stepX;
          }
          const bassNotes = [45, 43, 41, 39];
          g.note?.(bassNotes[marchBeat++ & 3], Math.min(0.09, interval * 0.7), 'sawtooth', 0.11);
        }
      }

      // Hyper Assault dive bombers
      if (hyper && aliveList.length > 3) {
        diverTimer -= dt;
        if (diverTimer <= 0) {
          diverTimer = Math.max(2.1, 4.6 - wave * 0.35);
          const topPool = aliveList.filter(a => a.row <= 2);
          const chosen = pick(topPool.length ? topPool : aliveList);
          chosen.diving = true;
          divers.push({
            ref: chosen, x: chosen.x, y: chosen.y,
            vx: (player.x - chosen.x) * 0.65, vy: 110,
            t: 0, fired: false, type: chosen.type, color: '#fb923c', pts: chosen.pts * 2
          });
          g.note?.(76, 0.12, 'sawtooth', 0.12);
        }
      }

      for (let i = divers.length - 1; i >= 0; i--) {
        const d = divers[i];
        d.t += dt;
        d.x += (Math.sin(d.t * 4.5) * 185 + d.vx * 0.35) * dt;
        d.y += (175 + d.t * 55) * dt;
        d.x = clamp(d.x, 42, 918);
        if (!d.fired && d.y > 220) {
          d.fired = true;
          const ang = Math.atan2(PLAYER_Y - d.y, player.x - d.x);
          eShots.push({ x: d.x, y: d.y + 10, vx: Math.cos(ang) * 240, vy: Math.sin(ang) * 240, kind: 'zig' });
        }
        if (respawnTimer <= 0 && Math.abs(d.x - player.x) < 26 && Math.abs(d.y - PLAYER_Y) < 20) {
          d.ref.alive = false;
          divers.splice(i, 1);
          killPlayer();
          continue;
        }
        if (d.y > GROUND_Y + 20) {
          d.ref.diving = false;
          divers.splice(i, 1);
        }
      }

      // Enemy formation firing (bottom-most alien in each column)
      enemyFireTimer -= dt;
      if (enemyFireTimer <= 0 && aliveList.length > 0) {
        const cols = new Map();
        for (const a of aliveList) {
          const prev = cols.get(a.col);
          if (!prev || a.row > prev.row) cols.set(a.col, a);
        }
        const shooters = [...cols.values()];
        // Bias toward column near player occasionally
        let s = pick(shooters);
        if (gameRoll() < 0.35) {
          s = shooters.reduce((best, cur) => Math.abs(cur.x - player.x) < Math.abs(best.x - player.x) ? cur : best, s);
        }
        const speed = (hyper ? 265 : 225) + Math.min(110, wave * 18);
        eShots.push({ x: s.x, y: s.y + 14, vx: 0, vy: speed, kind: gameRoll() < 0.45 ? 'zig' : 'bolt' });
        enemyFireTimer = Math.max(0.28, (hyper ? 0.68 : 0.96) - wave * 0.08 - (1 - aliveList.length / 55) * 0.25);
      }

      // Update player shots
      for (let i = pShots.length - 1; i >= 0; i--) {
        const s = pShots[i];
        s.y += s.vy * dt;
        if (s.y < 36) { pShots.splice(i, 1); continue; }
        if (hitBunker(s.x, s.y, 7)) { pShots.splice(i, 1); continue; }

        // Hit UFO?
        if (ufo && Math.abs(s.x - ufo.x) < 28 && Math.abs(s.y - ufo.y) < 16) {
          const table = [100, 50, 150, 100, 300, 100, 150, 200];
          const bonus = shotsFired % 15 === 0 ? 300 : table[shotsFired % table.length];
          addScore(bonus, ufo.x, ufo.y, '#fb7185');
          g.fx('clear');
          g.burst(ufo.x, ufo.y, '#f43f5e', 24);
          g.ring?.(ufo.x, ufo.y, '#fde047', 60);
          g.shake(6);
          ufoKilled = true;
          g.medal(0);
          if (hyper) {
            player.twinTimer = 8.0;
            g.popup(ufo.x, ufo.y + 24, 'TWIN LASER!', '#38bdf8');
          }
          ufo = null;
          pShots.splice(i, 1);
          continue;
        }

        // Hit enemy shot mid-air?
        let cancelled = false;
        for (let j = eShots.length - 1; j >= 0; j--) {
          if (Math.abs(s.x - eShots[j].x) < 9 && Math.abs(s.y - eShots[j].y) < 12) {
            g.burst(s.x, s.y, '#fde047', 8);
            eShots.splice(j, 1);
            pShots.splice(i, 1);
            cancelled = true;
            break;
          }
        }
        if (cancelled) continue;

        // Hit diver?
        let hitSomething = false;
        for (let j = divers.length - 1; j >= 0; j--) {
          const d = divers[j];
          if (Math.abs(s.x - d.x) < 20 && Math.abs(s.y - d.y) < 16) {
            d.ref.alive = false;
            addScore(d.pts, d.x, d.y, '#fb923c');
            g.fx('hit');
            g.burst(d.x, d.y, '#fb923c', 16);
            blasts.push({ x: d.x, y: d.y, t: 0.18, col: '#fb923c' });
            divers.splice(j, 1);
            pShots.splice(i, 1);
            hitSomething = true;
            break;
          }
        }
        if (hitSomething) continue;

        // Hit formation alien?
        for (const a of aliens) {
          if (!a.alive || a.diving) continue;
          if (Math.abs(s.x - a.x) < 19 && Math.abs(s.y - a.y) < 14) {
            a.alive = false;
            addScore(a.pts, a.x, a.y, a.color);
            g.fx('hit');
            g.burst(a.x, a.y, a.color, 12);
            blasts.push({ x: a.x, y: a.y, t: 0.16, col: a.color });
            pShots.splice(i, 1);
            break;
          }
        }
      }

      // Update enemy shots
      for (let i = eShots.length - 1; i >= 0; i--) {
        const s = eShots[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y >= GROUND_Y) {
          g.burst(s.x, GROUND_Y, '#4ade80', 5);
          eShots.splice(i, 1);
          continue;
        }
        if (hitBunker(s.x, s.y, 9)) {
          eShots.splice(i, 1);
          continue;
        }
        if (respawnTimer <= 0 && Math.abs(s.x - player.x) < 21 && Math.abs(s.y - PLAYER_Y) < 13) {
          eShots.splice(i, 1);
          killPlayer();
        }
      }

      for (let i = blasts.length - 1; i >= 0; i--) {
        blasts[i].t -= dt;
        if (blasts[i].t <= 0) blasts.splice(i, 1);
      }
    },
    draw() {
      // Deep space backdrop with subtle cosmic gradient
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#030510');
      bg.addColorStop(0.65, '#080e24');
      bg.addColorStop(1, '#061620');
      c.fillStyle = bg;
      c.fillRect(0, 0, 960, 540);

      // Nebula wash + distant ringed planet silhouette
      const neb = c.createRadialGradient(480, 210, 20, 480, 210, 460);
      neb.addColorStop(0, hyper ? 'rgba(244,63,94,0.14)' : 'rgba(56,189,248,0.11)');
      neb.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = neb;
      c.fillRect(0, 0, 960, 540);

      // Ringed planet in upper-right space
      c.save();
      c.globalAlpha = 0.22;
      const pg = c.createRadialGradient(805, 130, 8, 822, 146, 56);
      pg.addColorStop(0, '#38bdf8');
      pg.addColorStop(1, '#1e1b4b');
      c.fillStyle = pg;
      c.beginPath(); c.arc(822, 146, 46, 0, TAU); c.fill();
      c.strokeStyle = '#7dd3fc';
      c.lineWidth = 4;
      c.beginPath(); c.ellipse(822, 146, 86, 15, -0.24, 0, TAU); c.stroke();
      c.restore();

      for (const st of stars) {
        const a = 0.32 + 0.6 * (0.5 + 0.5 * Math.sin(time * st.s + st.p));
        c.fillStyle = `rgba(224,242,254,${a.toFixed(2)})`;
        c.fillRect(st.x, st.y, st.r, st.r);
      }

      // Subtle lunar horizon crater silhouette above ground phosphor line
      c.fillStyle = 'rgba(15,23,42,0.72)';
      c.beginPath();
      c.moveTo(0, GROUND_Y);
      c.lineTo(0, GROUND_Y - 18); c.lineTo(110, GROUND_Y - 34); c.lineTo(225, GROUND_Y - 14);
      c.lineTo(355, GROUND_Y - 28); c.lineTo(500, GROUND_Y - 12); c.lineTo(660, GROUND_Y - 36);
      c.lineTo(790, GROUND_Y - 18); c.lineTo(960, GROUND_Y - 26); c.lineTo(960, GROUND_Y);
      c.closePath();
      c.fill();

      // Ground phosphor line + glow
      c.fillStyle = '#22c55e';
      c.fillRect(36, GROUND_Y, 888, 3);
      c.fillStyle = 'rgba(34,197,94,0.2)';
      c.fillRect(36, GROUND_Y + 3, 888, 9);

      // Bunkers (beveled phosphor blocks)
      for (const b of bunkers) {
        for (let r = 0; r < BH; r++) {
          for (let col = 0; col < BW; col++) {
            if (!b.grid[r][col]) continue;
            c.fillStyle = r < 2 ? '#86efac' : r < 5 ? '#22c55e' : '#16a34a';
            c.fillRect(b.x + col * BS, b.y + r * BS, BS - 0.35, BS - 0.35);
          }
        }
      }

      // Mystery UFO with pulsing tractor beam shimmer
      if (ufo) {
        const ug = c.createRadialGradient(ufo.x, ufo.y, 6, ufo.x, ufo.y, 44);
        ug.addColorStop(0, 'rgba(244,63,94,0.34)');
        ug.addColorStop(1, 'rgba(244,63,94,0)');
        c.fillStyle = ug;
        c.beginPath(); c.arc(ufo.x, ufo.y, 44, 0, TAU); c.fill();
        drawPxSprite(c, INV_SPRITES.ufo[0], ufo.x, ufo.y, 2.8, '#f43f5e', '#f43f5e');
        for (let k = -2; k <= 2; k++) {
          const lit = (Math.floor(time * 10) + k + 5) % 3 === 0;
          c.fillStyle = lit ? '#fde047' : '#fda4af';
          c.fillRect(ufo.x + k * 9 - 2, ufo.y - 1, 4, 4);
        }
      }

      // Alien formation
      for (const a of aliens) {
        if (!a.alive || a.diving) continue;
        drawPxSprite(c, INV_SPRITES[a.type][alienFrame], a.x, a.y, 2.7, a.color, a.color);
      }

      // Dive bombers with glowing ember trail
      for (const d of divers) {
        c.save();
        c.translate(d.x, d.y);
        c.rotate(Math.sin(d.t * 7) * 0.25);
        c.strokeStyle = 'rgba(251,146,60,0.45)';
        c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.stroke();
        drawPxSprite(c, INV_SPRITES[d.type][Math.floor(time * 12) & 1], 0, 0, 2.9, '#fb923c', '#f43f5e');
        c.restore();
      }

      // Crisp retro star-bursts on kill
      for (const bl of blasts) {
        c.save();
        c.strokeStyle = bl.col;
        c.lineWidth = 2.4;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * TAU;
          const r1 = 5, r2 = 18 * (1 - bl.t / 0.18) + 8;
          c.beginPath();
          c.moveTo(bl.x + Math.cos(ang) * r1, bl.y + Math.sin(ang) * r1);
          c.lineTo(bl.x + Math.cos(ang) * r2, bl.y + Math.sin(ang) * r2);
          c.stroke();
        }
        c.restore();
      }

      // Player laser cannon + muzzle flash
      if (respawnTimer <= 0 && (invuln <= 0 || Math.floor(time * 16) % 2 === 0)) {
        const px = player.x, py = PLAYER_Y;
        const glow = player.twinTimer > 0 ? '#fde047' : '#38bdf8';
        c.save();
        c.shadowColor = glow;
        c.shadowBlur = 14;
        rr(c, px - 22, py - 2, 44, 14, 4, '#0284c7', '#7dd3fc', 1.6);
        rr(c, px - 13, py - 9, 26, 9, 3, '#38bdf8');
        c.fillStyle = '#0f172a';
        c.fillRect(px - 7, py + 2, 14, 5);
        if (player.twinTimer > 0) {
          rr(c, px - 15, py - 16, 5, 11, 2, '#fde047');
          rr(c, px + 10, py - 16, 5, 11, 2, '#fde047');
        } else {
          rr(c, px - 3, py - 18, 6, 13, 2, '#e0f2fe');
        }
        if (player.muzzleT > 0) {
          c.fillStyle = '#fef08a';
          c.beginPath(); c.arc(px, py - 20, 7 * (player.muzzleT / 0.08), 0, TAU); c.fill();
        }
        c.restore();
      }

      // Player shots with glowing ion wakes
      c.save();
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 12;
      for (const s of pShots) {
        const lg = c.createLinearGradient(s.x, s.y - 12, s.x, s.y + 16);
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.5, '#38bdf8');
        lg.addColorStop(1, 'rgba(56,189,248,0)');
        c.fillStyle = lg;
        c.fillRect(s.x - 2.5, s.y - 12, 5, 28);
      }
      c.restore();

      // Enemy plasma bolts
      for (const s of eShots) {
        c.save();
        c.shadowColor = s.kind === 'zig' ? '#fde047' : '#fb7185';
        c.shadowBlur = 8;
        c.strokeStyle = s.kind === 'zig' ? '#fde047' : '#fb7185';
        c.lineWidth = 2.6;
        c.beginPath();
        if (s.kind === 'zig') {
          const z = Math.sin(time * 40 + s.y * 0.2) * 4;
          c.moveTo(s.x - z, s.y - 8);
          c.lineTo(s.x + z, s.y - 2);
          c.lineTo(s.x - z, s.y + 4);
          c.lineTo(s.x + z, s.y + 10);
        } else {
          c.moveTo(s.x, s.y - 8);
          c.lineTo(s.x, s.y + 8);
          c.moveTo(s.x - 4, s.y);
          c.lineTo(s.x + 4, s.y);
        }
        c.stroke();
        c.restore();
      }

      // Top Arcade Marquee Bar
      c.fillStyle = 'rgba(4,7,18,0.82)';
      c.fillRect(0, 0, 960, 48);
      c.fillStyle = 'rgba(56,189,248,0.22)';
      c.fillRect(0, 47, 960, 1.5);

      const aliveLeft = aliens.filter(a => a.alive).length + divers.length;
      hud.pill(18, 9, 128, 30, `WAVE ${wave}`, '#38bdf8');
      hud.pill(158, 9, 162, 30, hyper ? 'HYPER ASSAULT' : 'CLASSIC WAVES', hyper ? '#f43f5e' : '#4ade80');
      hud.pill(332, 9, 144, 30, `FLEET ${aliveLeft}/55`, aliveLeft <= 8 ? '#facc15' : '#94a3b8');
      if (player.twinTimer > 0) {
        hud.pill(488, 9, 146, 30, `TWIN ${player.twinTimer.toFixed(1)}s`, '#fde047');
      }
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawMiniCannon(c, 922 - i * 32, 26, '#38bdf8', i >= lives);
      }

      drawIntroTag(c, `WAVE ${wave}`, hyper ? 'HYPER ASSAULT · WATCH FOR DIVE BOMBERS!' : 'DEFEND EARTH · SNIPE THE RED UFO!', introT, 1.35, hyper ? '#f43f5e' : '#38bdf8', 354);
      if (wavePause > 0) {
        hud.banner(`WAVE ${wave} CLEARED!`, `Preparing Wave ${wave + 1} · Shields Repaired`, Math.min(1, wavePause * 2), '#4ade80');
      }
      drawScanlines(c, 0.04);
    }
  };
}

registerGame({
  id: 'invaders',
  title: 'Star Invaders',
  cat: 'Arcade',
  counterpart: 'Space Invaders',
  create: createInvaders,
  description: 'Defend Earth against a 55-alien marching fleet that speeds up as you thin its ranks. Carve cover through 4 bunkers and snipe the Mystery UFO.',
  guide: '← → / A D|Move cannon,Space / ↑|Fire laser,Drag / Click|Move & auto-fire',
  modes: ['Classic Waves', 'Hyper Assault'],
  modeDetails: [
    'Authentic 5×11 alien formation, 4 destructible bunkers, and Mystery Red UFO bonuses.',
    'Faster fleet with swooping dive bombers — shoot the UFO for temporary Twin Lasers!'
  ],
  mastery: [
    'The final few invaders march at blinding speed — clear outer columns first to buy drop time, and count shots to hit the 300-point UFO!',
    'Shoot down a Mystery Red UFO',
    'Clear Wave 1 (all 55 invaders)',
    'Score 3,000 points or clear Wave 3'
  ],
  playTips: 'Carve narrow firing slits through your own bunkers so you can snipe aliens safely while staying shielded. Eliminating outer columns delays wall drops. Every 15th laser shot that hits the Mystery UFO awards the maximum 300-point jackpot!',
  aliases: 'space invaders alien shooter laser bunker ufo retro arcade classic 1978',
  soundBank: 2,
  controller: ['Space'],
  cover(h) {
    h.sky('#040615', '#0b1030', '#061c24');
    h.stars(95);
    h.glow(300, 62, 110, '#f43f5e66');
    // Mystery UFO
    drawPxSprite(h.c, INV_SPRITES.ufo[0], 300 + h.tilt * 22, 56 + h.float * 3, 4.2, '#f43f5e', '#f43f5e');
    // Alien formation rows
    const rows = [
      { s: INV_SPRITES.squid[0], y: 112, col: '#f472b6' },
      { s: INV_SPRITES.crab[1], y: 158, col: '#38bdf8' },
      { s: INV_SPRITES.octo[0], y: 204, col: '#4ade80' }
    ];
    for (let r = 0; r < rows.length; r++) {
      for (let i = -2; i <= 2; i++) {
        drawPxSprite(h.c, rows[r].s, 300 + i * 82 + h.tilt * (r % 2 ? 6 : -6), rows[r].y, 3.3, rows[r].col, rows[r].col);
      }
    }
    // Pixel bunkers
    for (const bx of [135, 300, 465]) {
      h.rect(bx - 34, 248, 68, 26, '#22c55e');
      h.rect(bx - 14, 264, 28, 12, '#061c24');
      h.dot(bx + 8, 254, 7, '#061c24');
    }
    // Glowing laser beam & player cannon
    h.glow(300, 294, 52, '#38bdf888');
    h.rect(297, 82, 6, 206, '#e0f2fe');
    h.rect(294, 82, 12, 206, '#38bdf844');
    h.rr(h.c, 274, 284, 52, 18, 5, '#0284c7', '#7dd3fc', 2);
    h.rr(h.c, 295, 270, 10, 16, 3, '#e0f2fe');
    h.rect(0, 308, 600, 4, '#22c55e');
  }
});

// ============================================================================
// 2. RIVER HOPPER (Frogger)
// ============================================================================
function createFrogger(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const rush = g.mode === 1;

  const LEFT = 120, RIGHT = 840, WIDTH = 720;
  const COLS = 15, TILE = WIDTH / COLS; // 48px
  const TOP = 46, ROW_H = 36; // 13 rows (0..12) -> 46..514
  const rowY = r => TOP + r * ROW_H + ROW_H / 2;

  const BAY_COLS = [1, 4, 7, 10, 13];
  const BAY_XS = BAY_COLS.map(col => LEFT + (col + 0.5) * TILE);

  let score = 0, lives = 3, stage = 1, over = false, stageClearTimer = 0;
  let extraLife = false, baysFilledTotal = 0, bonusRescued = false;
  let time = 0, timeMax = rush ? 32 : 40, timeLeft = timeMax, introT = 1.25;
  let filled = [false, false, false, false, false];
  let bestRow = 12, queuedHop = null;
  const jingle = makeJingle(g);

  const frog = {
    x: LEFT + 7.5 * TILE, y: rowY(12), row: 12,
    sx: LEFT + 7.5 * TILE, sy: rowY(12), tx: LEFT + 7.5 * TILE, ty: rowY(12),
    hopT: 0, hopDur: 0.095, dir: 0, // 0=up,1=right,2=down,3=left
    deadTimer: 0, carryingLady: false
  };

  let bayBonus = null; // { bay, kind: 'fly'|'gator', t }
  let bayBonusCd = 3.5;
  let ladyFrog = null; // { laneIdx, objIdx, offset, alive }
  let lanes = [];

  function buildLanes() {
    const spd = (1 + (stage - 1) * 0.16) * (rush ? 1.24 : 1);
    lanes = [];
    // River rows 1..5
    lanes[1] = {
      type: 'river', dir: 1, speed: 78 * spd,
      items: [0, 260, 520].map((x, i) => ({
        x: LEFT + x, w: 162, kind: i === 1 && stage >= 1 ? 'gator' : 'log', snap: 0
      }))
    };
    lanes[2] = {
      type: 'river', dir: -1, speed: 94 * spd,
      items: [40, 240, 440, 620].map((x, i) => ({
        x: LEFT + x, w: 118, kind: 'turtle', count: 3, diver: i % 2 === 0,
        phase: i * 1.7, subState: 0 // 0=up, 1=warn, 2=submerged
      }))
    };
    lanes[3] = {
      type: 'river', dir: 1, speed: 112 * spd,
      items: [20, 380].map(x => ({ x: LEFT + x, w: 205, kind: 'log' }))
    };
    lanes[4] = {
      type: 'river', dir: -1, speed: 126 * spd,
      items: [30, 270, 510].map(x => ({ x: LEFT + x, w: 118, kind: 'log' }))
    };
    lanes[5] = {
      type: 'river', dir: 1, speed: 82 * spd,
      items: [0, 200, 400, 600].map((x, i) => ({
        x: LEFT + x, w: 84, kind: 'turtle', count: 2, diver: i === 1 || i === 3,
        phase: i * 1.3 + 0.6, subState: 0
      }))
    };
    // Highway rows 7..11
    lanes[7] = {
      type: 'road', dir: -1, speed: 88 * spd,
      items: [60, 340, 600].map(x => ({ x: LEFT + x, w: 112, kind: 'semi', col: '#e2e8f0' }))
    };
    lanes[8] = {
      type: 'road', dir: 1, speed: (rush ? 225 : 185) * spd,
      items: [90, 460].map(x => ({ x: LEFT + x, w: 56, kind: 'racer', col: '#ef4444' }))
    };
    lanes[9] = {
      type: 'road', dir: -1, speed: 115 * spd,
      items: [30, 240, 450, 650].map(x => ({ x: LEFT + x, w: 54, kind: 'sedan', col: '#38bdf8' }))
    };
    lanes[10] = {
      type: 'road', dir: 1, speed: 74 * spd,
      items: [80, 310, 540].map(x => ({ x: LEFT + x, w: 62, kind: 'dozer', col: '#facc15' }))
    };
    lanes[11] = {
      type: 'road', dir: -1, speed: 102 * spd,
      items: [40, 260, 480, 660].map(x => ({ x: LEFT + x, w: 50, kind: 'coupe', col: '#f472b6' }))
    };

    // Place pink lady frog on the giant row 3 log
    ladyFrog = { objIdx: 0, offX: 24, active: true };
    introT = 1.25;
    jingle.play([[0, 64, 0.08], [0.08, 67, 0.08], [0.08, 69, 0.08], [0.08, 72, 0.1], [0.1, [67, 71, 76], 0.22]], 'triangle', 0.18);
  }

  function resetFrog() {
    frog.row = 12;
    frog.x = frog.sx = frog.tx = LEFT + 7.5 * TILE;
    frog.y = frog.sy = frog.ty = rowY(12);
    frog.hopT = 0;
    frog.dir = 0;
    frog.carryingLady = false;
    queuedHop = null;
    bestRow = 12;
    timeMax = rush ? 32 : 40;
    timeLeft = timeMax;
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (!extraLife && score >= 3000) {
      extraLife = true;
      lives = Math.min(5, lives + 1);
      g.fx('clear');
      g.popup(480, 260, '1UP!', '#4ade80');
      jingle.play([[0, 67, 0.08], [0.08, 72, 0.08], [0.08, 76, 0.08], [0.08, 79, 0.18]], 'square', 0.17);
    }
  }

  function killFrog(reason, splash = false) {
    if (frog.deadTimer > 0 || over) return;
    lives--;
    frog.deadTimer = 0.95;
    frog.carryingLady = false;
    queuedHop = null;
    g.fx(splash ? 'hit' : 'boom');
    g.shake(8);
    g.hitstop?.(0.05);
    g.flash?.(splash ? '#38bdf8' : '#f43f5e', 0.26);
    g.ring?.(frog.x, frog.y, splash ? '#7dd3fc' : '#f43f5e', 46);
    g.burst(frog.x, frog.y, splash ? '#38bdf8' : '#f43f5e', 20);
    g.popup(frog.x, frog.y - 12, reason, splash ? '#7dd3fc' : '#fda4af');
    jingle.play([[0, 58, 0.09], [0.08, 52, 0.09], [0.08, 45, 0.18]], 'sawtooth', 0.14);
    if (lives <= 0) {
      over = true;
      g.over('ROAD ENDED', `Stage ${stage} · ${baysFilledTotal} Home Bays Reached`);
    }
  }

  function tryHop(dc, dr) {
    if (over || frog.deadTimer > 0 || stageClearTimer > 0) return;
    if (frog.hopT > 0) {
      if (frog.hopT < frog.hopDur * 0.6) queuedHop = [dc, dr];
      return;
    }
    const nr = frog.row + dr;
    if (nr < 0 || nr > 12) return;
    const nx = frog.x + dc * TILE;
    if (nx < LEFT + 18 || nx > RIGHT - 18) return;

    frog.dir = dr < 0 ? 0 : dc > 0 ? 1 : dr > 0 ? 2 : 3;
    frog.sx = frog.x;
    frog.sy = frog.y;
    frog.tx = nx;
    frog.ty = rowY(nr);
    frog.row = nr;
    frog.hopT = frog.hopDur;
    g.fx('jump');
    g.note?.(64 + (12 - nr) * 1.4, 0.055, 'triangle', 0.14);

    if (nr < bestRow && nr > 0) {
      bestRow = nr;
      addScore(10);
    }
  }

  function checkBayArrival() {
    let hitBay = -1;
    for (let i = 0; i < 5; i++) {
      if (Math.abs(frog.x - BAY_XS[i]) < 26) { hitBay = i; break; }
    }
    if (hitBay === -1 || filled[hitBay]) {
      killFrog('BLOCKED!', true);
      return;
    }
    if (bayBonus && bayBonus.bay === hitBay && bayBonus.kind === 'gator') {
      killFrog('CHOMPED!', true);
      return;
    }
    filled[hitBay] = true;
    baysFilledTotal++;
    if (baysFilledTotal >= 2) g.medal(0);

    let pts = 50 + Math.floor(timeLeft) * 10;
    if (bayBonus && bayBonus.bay === hitBay && bayBonus.kind === 'fly') {
      pts += 200;
      bonusRescued = true;
      g.medal(1);
      g.popup(BAY_XS[hitBay], rowY(0) + 18, 'FLY +200!', '#fde047');
      bayBonus = null;
    }
    if (frog.carryingLady) {
      pts += 200;
      bonusRescued = true;
      g.medal(1);
      g.popup(BAY_XS[hitBay], rowY(0) + 34, 'LADY FROG +200!', '#f472b6');
    }
    addScore(pts, BAY_XS[hitBay], rowY(0), '#4ade80');
    g.fx('score');
    g.burst(BAY_XS[hitBay], rowY(0), '#4ade80', 18);
    g.ring?.(BAY_XS[hitBay], rowY(0), '#4ade80', 48);
    jingle.play([[0, 72, 0.07], [0.07, 76, 0.07], [0.07, [79, 84], 0.18]], 'square', 0.16);

    if (filled.every(Boolean)) {
      g.medal(2);
      addScore(1000, 480, 240, '#fde047');
      g.fx('clear');
      g.flash?.('#4ade80', 0.24);
      g.ring?.(480, 270, '#fde047', 165);
      jingle.play([[0, 64, 0.08], [0.08, 69, 0.08], [0.08, 72, 0.08], [0.08, 76, 0.09], [0.1, [72, 76, 79, 84], 0.3]], 'triangle', 0.22);
      stageClearTimer = 1.6;
    } else {
      resetFrog();
      if (ladyFrog && !ladyFrog.active && gameRoll() < 0.55) {
        ladyFrog.active = true;
      }
    }
  }

  buildLanes();
  resetFrog();

  let dragStart = null;

  return {
    key(code) {
      if (code === 'ArrowUp' || code === 'KeyW') tryHop(0, -1);
      else if (code === 'ArrowDown' || code === 'KeyS') tryHop(0, 1);
      else if (code === 'ArrowLeft' || code === 'KeyA') tryHop(-1, 0);
      else if (code === 'ArrowRight' || code === 'KeyD') tryHop(1, 0);
    },
    pointer(type, x, y) {
      if (type === 'down') {
        dragStart = { x, y };
      } else if (type === 'up' && dragStart) {
        const dx = x - dragStart.x;
        const dy = y - dragStart.y;
        if (Math.hypot(dx, dy) > 22) {
          if (Math.abs(dx) > Math.abs(dy)) tryHop(dx > 0 ? 1 : -1, 0);
          else tryHop(0, dy > 0 ? 1 : -1);
        } else {
          // Click toward direction relative to frog
          const rx = x - frog.x, ry = y - frog.y;
          if (Math.abs(rx) > Math.abs(ry) * 1.15) tryHop(rx > 0 ? 1 : -1, 0);
          else tryHop(0, ry > 0 ? 1 : -1);
        }
        dragStart = null;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;
      jingle.tick(dt);
      if (introT > 0) introT -= dt;

      if (stageClearTimer > 0) {
        stageClearTimer -= dt;
        if (stageClearTimer <= 0) {
          stage++;
          filled = [false, false, false, false, false];
          buildLanes();
          resetFrog();
        }
        return;
      }

      // Move all lane entities
      const wrapSpan = WIDTH + 240;
      for (let r = 1; r <= 11; r++) {
        const lane = lanes[r];
        if (!lane) continue;
        for (const it of lane.items) {
          it.x += lane.dir * lane.speed * dt;
          if (lane.dir > 0 && it.x - it.w / 2 > RIGHT + 120) it.x -= wrapSpan;
          if (lane.dir < 0 && it.x + it.w / 2 < LEFT - 120) it.x += wrapSpan;

          if (it.kind === 'turtle' && it.diver) {
            const cyc = (time + it.phase) % 6.2;
            it.subState = cyc < 3.4 ? 0 : cyc < 4.6 ? 1 : 2;
          }
          if (it.kind === 'gator') {
            it.snap = Math.sin(time * 2.4) > 0.35 ? 1 : 0;
          }
        }
      }

      // Bay bonus fly / gator timer
      if (bayBonus) {
        bayBonus.t -= dt;
        if (bayBonus.t <= 0) bayBonus = null;
      } else {
        bayBonusCd -= dt;
        if (bayBonusCd <= 0) {
          bayBonusCd = rand(4.5, 7.5);
          const openBays = [0, 1, 2, 3, 4].filter(i => !filled[i]);
          if (openBays.length) {
            bayBonus = {
              bay: pick(openBays),
              kind: gameRoll() < 0.72 ? 'fly' : 'gator',
              t: 5.5
            };
          }
        }
      }

      if (frog.deadTimer > 0) {
        frog.deadTimer -= dt;
        if (frog.deadTimer <= 0) resetFrog();
        return;
      }

      // Timer countdown
      timeLeft -= dt;
      if (timeLeft <= 0) {
        killFrog('TIME UP!', false);
        return;
      }

      // Hop interpolation
      if (frog.hopT > 0) {
        frog.hopT = Math.max(0, frog.hopT - dt);
        const p = 1 - frog.hopT / frog.hopDur;
        frog.x = frog.sx + (frog.tx - frog.sx) * p;
        frog.y = frog.sy + (frog.ty - frog.sy) * p;
        if (frog.hopT === 0) {
          if (frog.row === 0) { checkBayArrival(); return; }
          if (queuedHop) {
            const [qdc, qdr] = queuedHop;
            queuedHop = null;
            tryHop(qdc, qdr);
          }
        }
        return;
      }

      // Row interactions when landed
      const lane = lanes[frog.row];
      if (!lane) return;

      if (lane.type === 'road') {
        for (const v of lane.items) {
          if (Math.abs(frog.x - v.x) < v.w / 2 + 12) {
            killFrog('SPLAT!', false);
            return;
          }
        }
      } else if (lane.type === 'river') {
        let onFloat = null;
        for (const it of lane.items) {
          if (Math.abs(frog.x - it.x) < it.w / 2 - 4) {
            if (it.kind === 'turtle' && it.subState === 2) continue;
            if (it.kind === 'gator' && it.snap && frog.x > it.x + it.w * 0.16) {
              killFrog('SNAPPED!', true);
              return;
            }
            onFloat = it;
            break;
          }
        }
        if (!onFloat) {
          killFrog('SPLASH!', true);
          return;
        }
        // Carry frog with log/turtle
        frog.x += lane.dir * lane.speed * dt;
        // Check lady frog pickup on row 3
        if (frog.row === 3 && ladyFrog && ladyFrog.active && !frog.carryingLady) {
          const host = lanes[3].items[ladyFrog.objIdx];
          const lx = host.x + ladyFrog.offX;
          if (Math.abs(frog.x - lx) < 28) {
            ladyFrog.active = false;
            frog.carryingLady = true;
            g.fx('score');
            g.burst(lx, frog.y, '#f472b6', 14);
            g.popup(lx, frog.y - 18, 'ESCORT HOME!', '#f472b6');
          }
        }
        if (frog.x < LEFT + 10 || frog.x > RIGHT - 10) {
          killFrog('DRIFTED!', true);
        }
      }
    },
    draw() {
      // Cabinet sidebars
      c.fillStyle = '#070b14';
      c.fillRect(0, 0, 960, 540);

      // Clip playfield
      c.save();
      c.beginPath();
      c.rect(LEFT, TOP, WIDTH, ROW_H * 13);
      c.clip();

      // River backdrop (rows 0..5)
      const water = c.createLinearGradient(0, TOP, 0, TOP + ROW_H * 6);
      water.addColorStop(0, '#072a52');
      water.addColorStop(1, '#0c4a6e');
      c.fillStyle = water;
      c.fillRect(LEFT, TOP, WIDTH, ROW_H * 6);

      // Animated water shimmer lines
      c.fillStyle = 'rgba(125,211,252,0.12)';
      for (let r = 1; r <= 5; r++) {
        const y = TOP + r * ROW_H + 14;
        const dir = lanes[r]?.dir || 1;
        for (let k = 0; k < 8; k++) {
          const sx = LEFT + acMod(k * 102 + time * 26 * dir + r * 37, WIDTH + 40) - 20;
          c.fillRect(sx, y, 26, 2);
        }
      }

      // Mossy riverbank & 5 home bays (row 0)
      c.fillStyle = '#14532d';
      c.fillRect(LEFT, TOP, WIDTH, ROW_H);
      c.fillStyle = '#166534';
      for (let x = LEFT; x < RIGHT; x += 24) {
        c.beginPath();
        c.arc(x + 12, TOP + ROW_H, 14, Math.PI, 0);
        c.fill();
      }
      for (let i = 0; i < 5; i++) {
        const bx = BAY_XS[i], by = rowY(0);
        rr(c, bx - 25, TOP + 3, 50, ROW_H - 4, 8, '#082f49', '#22c55e', 2);
        // Lily pad
        c.beginPath();
        c.arc(bx, by + 2, 14, 0.25, TAU - 0.25);
        c.lineTo(bx, by + 2);
        c.fillStyle = filled[i] ? '#15803d' : '#16a34a';
        c.fill();
        if (filled[i]) {
          drawFrogSprite(c, bx, by + 1, 0, 0.85, '#4ade80', '#fde047');
        } else if (bayBonus && bayBonus.bay === i) {
          if (bayBonus.kind === 'fly') {
            const fx = bx + Math.sin(time * 16) * 4;
            const fy = by + Math.cos(time * 13) * 3;
            c.fillStyle = '#e0f2fe';
            c.beginPath(); c.ellipse(fx - 5, fy - 3, 5, 3, -0.4, 0, TAU); c.fill();
            c.beginPath(); c.ellipse(fx + 5, fy - 3, 5, 3, 0.4, 0, TAU); c.fill();
            c.fillStyle = '#fde047';
            c.beginPath(); c.arc(fx, fy, 4.5, 0, TAU); c.fill();
          } else {
            // Bay gator head
            rr(c, bx - 14, by - 7, 28, 16, 6, '#15803d', '#86efac', 1.2);
            c.fillStyle = '#ef4444';
            c.fillRect(bx - 6, by - 4, 4, 4);
            c.fillRect(bx + 2, by - 4, 4, 4);
          }
        }
      }

      // Safe Purple Median (row 6) & Start Curb (row 12)
      for (const safeR of [6, 12]) {
        const sy = TOP + safeR * ROW_H;
        const sg = c.createLinearGradient(0, sy, 0, sy + ROW_H);
        sg.addColorStop(0, '#581c87');
        sg.addColorStop(1, '#3b0764');
        c.fillStyle = sg;
        c.fillRect(LEFT, sy, WIDTH, ROW_H);
        c.strokeStyle = 'rgba(216,180,254,0.22)';
        c.lineWidth = 1;
        for (let x = LEFT; x < RIGHT; x += TILE) {
          c.strokeRect(x + 2, sy + 4, TILE - 4, ROW_H - 8);
        }
      }

      // 5-Lane Highway (rows 7..11)
      c.fillStyle = '#111827';
      c.fillRect(LEFT, TOP + 7 * ROW_H, WIDTH, ROW_H * 5);
      c.strokeStyle = 'rgba(250,204,21,0.35)';
      c.lineWidth = 2;
      c.setLineDash([16, 16]);
      for (let r = 8; r <= 11; r++) {
        c.beginPath();
        c.moveTo(LEFT, TOP + r * ROW_H);
        c.lineTo(RIGHT, TOP + r * ROW_H);
        c.stroke();
      }
      c.setLineDash([]);

      // Draw River Objects
      for (let r = 1; r <= 5; r++) {
        const lane = lanes[r];
        const cy = rowY(r);
        for (const it of lane.items) {
          if (it.kind === 'log') {
            rr(c, it.x - it.w / 2, cy - 13, it.w, 26, 11, '#78350f', '#b45309', 2);
            c.fillStyle = '#92400e';
            c.fillRect(it.x - it.w / 2 + 12, cy - 7, it.w - 24, 5);
            c.fillStyle = '#d97706';
            c.beginPath(); c.ellipse(it.x - it.w / 2 + 7, cy, 4, 9, 0, 0, TAU); c.fill();
            c.beginPath(); c.ellipse(it.x + it.w / 2 - 7, cy, 4, 9, 0, 0, TAU); c.fill();
          } else if (it.kind === 'gator') {
            const x0 = it.x - it.w / 2;
            // Tail & ridged scaly back
            rr(c, x0, cy - 11, it.w - 30, 22, 8, '#166534', '#4ade80', 1.5);
            for (let k = 0; k < 5; k++) {
              c.fillStyle = '#22c55e';
              c.fillRect(x0 + 16 + k * 20, cy - 6, 11, 12);
            }
            // Head & jaws at right end (dir = +1)
            const hx = it.x + it.w / 2 - 32;
            rr(c, hx, cy - 12, 32, 24, 6, '#15803d', '#86efac', 1.5);
            if (it.snap) {
              c.fillStyle = '#ef4444';
              c.fillRect(hx + 16, cy - 5, 16, 10);
              c.fillStyle = '#fff';
              for (let t = 0; t < 3; t++) {
                c.fillRect(hx + 18 + t * 5, cy - 5, 3, 3);
                c.fillRect(hx + 18 + t * 5, cy + 2, 3, 3);
              }
            }
            c.fillStyle = '#fde047';
            c.fillRect(hx + 7, cy - 8, 4, 4);
            c.fillRect(hx + 7, cy + 4, 4, 4);
          } else if (it.kind === 'turtle') {
            if (it.subState === 2) {
              // Underwater bubbles
              c.strokeStyle = 'rgba(186,230,253,0.45)';
              c.lineWidth = 1.5;
              for (let k = 0; k < it.count; k++) {
                const tx = it.x + (k - (it.count - 1) / 2) * 38;
                c.beginPath(); c.arc(tx, cy, 7 + Math.sin(time * 9 + k) * 2, 0, TAU); c.stroke();
              }
              continue;
            }
            const flash = it.subState === 1 && Math.floor(time * 12) % 2 === 0;
            const shellCol = flash ? '#fde047' : '#ef4444';
            const rimCol = flash ? '#fff' : '#fca5a5';
            for (let k = 0; k < it.count; k++) {
              const tx = it.x + (k - (it.count - 1) / 2) * 38;
              const swim = Math.sin(time * 9 + k) * 2;
              c.fillStyle = '#22c55e';
              c.beginPath(); c.ellipse(tx + lane.dir * 13, cy, 6, 4.5, 0, 0, TAU); c.fill();
              c.fillRect(tx - 8, cy - 13 + swim, 5, 5);
              c.fillRect(tx + 3, cy - 13 - swim, 5, 5);
              c.fillRect(tx - 8, cy + 8 - swim, 5, 5);
              c.fillRect(tx + 3, cy + 8 + swim, 5, 5);
              c.beginPath(); c.ellipse(tx, cy, 12, 10, 0, 0, TAU);
              c.fillStyle = shellCol; c.fill();
              c.strokeStyle = rimCol; c.lineWidth = 1.6; c.stroke();
            }
          }
        }
      }

      // Draw Pink Lady Frog on Row 3 log
      if (ladyFrog && ladyFrog.active) {
        const host = lanes[3].items[ladyFrog.objIdx];
        drawFrogSprite(c, host.x + ladyFrog.offX, rowY(3) + Math.sin(time * 6) * 2, 2, 0.9, '#f472b6', '#fbcfe8');
      }

      // Draw Highway Vehicles with glowing headlights
      for (let r = 7; r <= 11; r++) {
        const lane = lanes[r];
        const cy = rowY(r);
        for (const v of lane.items) {
          const x0 = v.x - v.w / 2;
          const frontX = lane.dir > 0 ? x0 + v.w : x0;
          // Headlight cones
          const hg = c.createLinearGradient(frontX, cy, frontX + lane.dir * 42, cy);
          hg.addColorStop(0, 'rgba(254,240,138,0.48)');
          hg.addColorStop(1, 'rgba(254,240,138,0)');
          c.fillStyle = hg;
          c.beginPath();
          c.moveTo(frontX, cy - 8);
          c.lineTo(frontX + lane.dir * 42, cy - 16);
          c.lineTo(frontX + lane.dir * 42, cy + 16);
          c.lineTo(frontX, cy + 8);
          c.closePath();
          c.fill();

          if (v.kind === 'semi') {
            const cabX = lane.dir < 0 ? x0 : x0 + v.w - 26;
            const trX = lane.dir < 0 ? x0 + 28 : x0;
            rr(c, trX, cy - 13, v.w - 28, 26, 4, '#cbd5e1', '#64748b', 1.5);
            rr(c, cabX, cy - 12, 26, 24, 5, '#3b82f6', '#93c5fd', 1.5);
            c.fillStyle = '#0f172a';
            c.fillRect(cabX + (lane.dir < 0 ? 4 : 14), cy - 8, 8, 16);
          } else if (v.kind === 'racer') {
            rr(c, x0, cy - 10, v.w, 20, 8, v.col, '#fde047', 1.6);
            c.fillStyle = '#fff';
            c.fillRect(x0 + 8, cy - 2, v.w - 16, 4);
            c.fillStyle = '#0f172a';
            c.fillRect(v.x - 6, cy - 6, 12, 12);
          } else if (v.kind === 'dozer') {
            rr(c, x0 + 4, cy - 13, v.w - 12, 26, 4, '#eab308', '#fef08a', 1.5);
            rr(c, x0 + v.w - 10, cy - 14, 10, 28, 3, '#94a3b8');
            c.fillStyle = '#1e293b';
            c.fillRect(x0 + 8, cy - 15, v.w - 22, 4);
            c.fillRect(x0 + 8, cy + 11, v.w - 22, 4);
          } else {
            rr(c, x0, cy - 11, v.w, 22, 7, v.col, 'rgba(255,255,255,0.45)', 1.3);
            rr(c, v.x - 10, cy - 8, 20, 16, 4, '#0f172a');
          }
          // Wheels
          c.fillStyle = '#020617';
          c.fillRect(x0 + 7, cy - 14, 10, 3);
          c.fillRect(x0 + 7, cy + 11, 10, 3);
          c.fillRect(x0 + v.w - 17, cy - 14, 10, 3);
          c.fillRect(x0 + v.w - 17, cy + 11, 10, 3);
          // Red brake / tail lights
          const rearX = lane.dir > 0 ? x0 : x0 + v.w - 3;
          c.fillStyle = '#ef4444';
          c.fillRect(rearX, cy - 8, 3, 4);
          c.fillRect(rearX, cy + 4, 3, 4);
        }
      }

      // Draw Player Frog
      if (frog.deadTimer <= 0) {
        const hopP = frog.hopT > 0 ? Math.sin((1 - frog.hopT / frog.hopDur) * Math.PI) : 0;
        const sc = 1 + hopP * 0.34;
        if (hopP > 0.05) {
          c.fillStyle = 'rgba(0,0,0,0.28)';
          c.beginPath(); c.ellipse(frog.x, frog.y + 4, 11, 8, 0, 0, TAU); c.fill();
        }
        drawFrogSprite(c, frog.x, frog.y - hopP * 9, frog.dir, sc, '#4ade80', frog.carryingLady ? '#f472b6' : '#fef08a');
        if (frog.carryingLady) {
          drawFrogSprite(c, frog.x, frog.y - hopP * 9 - 8, frog.dir, 0.52, '#f472b6', '#fff');
        }
      } else {
        // Skull/splat ring
        c.strokeStyle = '#f43f5e';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(frog.x - 11, frog.y - 11); c.lineTo(frog.x + 11, frog.y + 11);
        c.moveTo(frog.x + 11, frog.y - 11); c.lineTo(frog.x - 11, frog.y + 11);
        c.stroke();
      }
      c.restore();

      // Playfield neon border
      rr(c, LEFT, TOP, WIDTH, ROW_H * 13, 6, null, 'rgba(56,189,248,0.42)', 2.2);

      // Left & Right Arcade Cabinet Bezel Panels
      hud.panel(10, 48, 100, 214, 12, 'rgba(8,24,44,0.88)', 'rgba(56,189,248,0.26)');
      txt(c, 'RIVER', 60, 72, 12, '#38bdf8', 'center', 800);
      txt(c, 'BONUSES', 60, 88, 11, '#94a3b8', 'center', 700);
      txt(c, 'FLY', 60, 120, 12, '#fde047', 'center', 800);
      txt(c, '+200 PTS', 60, 136, 11, '#e2e8f0', 'center', 700);
      txt(c, 'LADY FROG', 60, 168, 11, '#f472b6', 'center', 800);
      txt(c, frog.carryingLady ? 'ESCORTING!' : '+200 PTS', 60, 184, 11, frog.carryingLady ? '#4ade80' : '#e2e8f0', 'center', 800);
      txt(c, 'TURTLES', 60, 218, 11, '#ef4444', 'center', 800);
      txt(c, 'FLASH=DIVE', 60, 234, 10, '#fca5a5', 'center', 700);

      hud.panel(850, 48, 100, 214, 12, 'rgba(18,12,34,0.88)', 'rgba(74,222,128,0.26)');
      txt(c, 'HOME', 900, 72, 12, '#4ade80', 'center', 800);
      txt(c, 'BAYS', 900, 88, 11, '#94a3b8', 'center', 700);
      for (let i = 0; i < 5; i++) {
        const py = 116 + i * 26;
        rr(c, 868, py - 9, 64, 18, 9, filled[i] ? 'rgba(34,197,94,0.25)' : 'rgba(15,23,42,0.75)', filled[i] ? '#4ade80' : 'rgba(255,255,255,0.14)', 1.4);
        txt(c, filled[i] ? `BAY ${i + 1} ✓` : `BAY ${i + 1}`, 900, py + 1, 10, filled[i] ? '#4ade80' : '#64748b', 'center', 800);
      }

      // Top HUD
      hud.pill(120, 10, 130, 28, `STAGE ${stage}`, '#4ade80');
      hud.pill(264, 10, 160, 28, rush ? 'RUSH HOUR' : 'CLASSIC', rush ? '#f43f5e' : '#38bdf8');
      hud.pill(438, 10, 150, 28, `BAYS ${filled.filter(Boolean).length}/5`, '#fde047');
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawHeart(c, 825 - i * 24, 24, 8.5, '#4ade80', i >= lives);
      }

      // Bottom Timer Bar
      const pct = timeLeft / timeMax;
      txt(c, 'TIME', 152, 527, 13, '#94a3b8', 'right', 800);
      hud.bar(164, 520, 666, 14, pct, pct < 0.25 ? '#f43f5e' : pct < 0.5 ? '#facc15' : '#4ade80');

      drawIntroTag(c, `STAGE ${stage}`, rush ? 'RUSH HOUR · FAST TRAFFIC!' : 'CROSS THE HIGHWAY & RIVER!', introT, 1.25, '#4ade80', 278);
      if (stageClearTimer > 0) {
        hud.banner(`STAGE ${stage} CLEARED!`, '+1,000 Bonus · Traffic Speeds Up!', Math.min(1, stageClearTimer * 1.6), '#4ade80');
      }
      drawScanlines(c, 0.035);
    }
  };
}

function drawFrogSprite(c, x, y, dir, scale, bodyCol, eyeCol) {
  c.save();
  c.translate(x, y);
  c.rotate(dir * Math.PI / 2);
  c.scale(scale, scale);
  // Hind & front legs
  c.fillStyle = '#15803d';
  c.beginPath(); c.ellipse(-11, 7, 5, 7, 0.35, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(11, 7, 5, 7, -0.35, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-10, -7, 4, 6, -0.45, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(10, -7, 4, 6, 0.45, 0, TAU); c.fill();
  // Torso
  c.beginPath(); c.ellipse(0, 0, 10, 12, 0, 0, TAU);
  c.fillStyle = bodyCol; c.fill();
  c.strokeStyle = '#052e16'; c.lineWidth = 1.4; c.stroke();
  // Eyes
  c.fillStyle = eyeCol;
  c.beginPath(); c.arc(-5, -8, 3.8, 0, TAU); c.arc(5, -8, 3.8, 0, TAU); c.fill();
  c.fillStyle = '#020617';
  c.beginPath(); c.arc(-5, -9, 1.8, 0, TAU); c.arc(5, -9, 1.8, 0, TAU); c.fill();
  c.restore();
}

registerGame({
  id: 'frogger',
  title: 'River Hopper',
  cat: 'Arcade',
  counterpart: 'Frogger',
  create: createFrogger,
  description: 'Cross a 5-lane highway and a roaring 5-lane river to fill all 5 lily-pad home bays before the timer runs out.',
  guide: '← ↑ ↓ → / W A S D|Hop one lane,Tap / Swipe|Hop toward tap or swipe',
  modes: ['Classic Crossing', 'Rush Hour'],
  modeDetails: [
    'Classic 5-lane traffic & river with diving turtles, snapping gators, bonus flies & pink lady frog.',
    'Faster highway speedsters, brisk currents, and a tighter crossing timer!'
  ],
  mastery: [
    'Watch diving turtles flash golden before submerging, avoid open alligator jaws, and escort the Pink Lady Frog home for +200!',
    'Safely reach 2 lily-pad home bays',
    'Score a Bonus Fly or escort the Pink Lady Frog into a home bay',
    'Fill all 5 lily-pad bays to clear a full stage'
  ],
  playTips: 'Use the purple median strip to time your jump onto the first turtle pod. Never linger on flashing turtles! On the alligator lane, the scaly back is safe — only the snapping red jaws at the front are deadly.',
  aliases: 'frogger frog river road traffic crossing hopper logs turtles arcade classic',
  soundBank: 3,
  controller: [],
  cover(h) {
    h.sky('#06294f', '#0d4e7a', '#101828');
    // River top half with shimmering currents
    h.rect(0, 0, 600, 168, h.grad(0, 0, 0, 168, '#072a4c', '#0ea5e9'));
    for (let i = 0; i < 14; i++) h.rect(h.random(10, 540), h.random(58, 160), h.random(28, 60), 2.5, '#bae6fd44');
    // Mossy top bank & notched lily pads + lotus blossoms
    h.rect(0, 0, 600, 52, '#14532d');
    for (const bx of [110, 235, 365, 490]) {
      h.rr(h.c, bx - 34, 6, 68, 44, 12, '#082f49', '#22c55e', 2);
      h.dot(bx, 30, 18, '#16a34a');
      h.dot(bx + 10, 22, 6, '#f472b6');
    }
    // Floating timber logs with wood grain & diving turtles
    const lx1 = 42 + h.tilt * 10, lx2 = 342 - h.tilt * 10;
    h.rr(h.c, lx1, 74, 188, 34, 14, '#78350f', '#d97706', 2.2);
    h.rect(lx1 + 18, 84, 150, 6, '#92400e');
    h.rr(h.c, lx2, 118, 198, 34, 14, '#92400e', '#f59e0b', 2.2);
    h.rect(lx2 + 18, 128, 160, 6, '#78350f');
    for (let i = 0; i < 3; i++) {
      const tx = 132 + i * 48;
      h.ell(tx + 14, 134, 7, 5, '#22c55e');
      h.ell(tx, 134, 17, 13, '#ef4444');
      h.ell(tx, 134, 9, 7, '#fca5a555');
    }
    // Purple brick median
    h.rect(0, 168, 600, 28, '#581c87');
    for (let x = 0; x < 600; x += 48) h.rr(h.c, x + 2, 171, 44, 22, 3, '#6b21a8', '#a855f755', 1);
    // Midnight highway with dashed yellow divider
    h.rect(0, 196, 600, 124, '#0f172a');
    for (let x = 10; x < 600; x += 44) h.rect(x, 255, 22, 4, '#facc15aa');
    // Turbo Race Car + Headlight cone
    h.glow(210, 224, 62, '#fef08a66');
    h.rr(h.c, 82, 208, 94, 32, 11, '#ef4444', '#fde047', 2);
    h.rect(94, 221, 70, 6, '#ffffff');
    h.rr(h.c, 118, 214, 22, 20, 4, '#0f172a');
    // Semi-truck rig + Headlight cone
    h.glow(365, 286, 68, '#fef08a55');
    h.rr(h.c, 376, 268, 36, 36, 7, '#3b82f6', '#93c5fd', 2);
    h.rr(h.c, 416, 267, 128, 38, 6, '#e2e8f0', '#64748b', 2);
    // Hero Frog mid-leap!
    h.glow(300, 170 + h.float * 8, 70, '#4ade8077');
    drawFrogSprite(h.c, 300, 168 + h.float * 8, 0, 2.45, '#4ade80', '#fef08a');
  }
});

// ============================================================================
// 3. GLOWPEDE (Centipede)
// ============================================================================
function createCentipede(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const swarm = g.mode === 1;

  const COLS = 30, ROWS = 20, CELL = 24;
  const OX = 120, OY = 44; // 720x480 garden
  const PZ_TOP_ROW = 16; // player zone rows 16..19
  const PZ_MIN_Y = OY + PZ_TOP_ROW * CELL + 12;
  const PZ_MAX_Y = OY + ROWS * CELL - 12;

  const PALETTES = [
    { head: '#fde047', body: '#4ade80', mush: '#f472b6', stem: '#fbcfe8', accent: '#38bdf8' },
    { head: '#fb923c', body: '#38bdf8', mush: '#a78bfa', stem: '#ddd6fe', accent: '#4ade80' },
    { head: '#f43f5e', body: '#facc15', mush: '#2dd4bf', stem: '#99f6e4', accent: '#f472b6' },
    { head: '#e879f9', body: '#fb7185', mush: '#60a5fa', stem: '#bfdbfe', accent: '#fde047' }
  ];

  let score = 0, lives = 3, wave = 1, over = false, time = 0, introT = 1.25;
  let invuln = 0, respawnTimer = 0, extraLife = false;
  let splitDone = false, bonusHunter = false;
  const jingle = makeJingle(g);
  const fireflies = Array.from({ length: 24 }, () => ({
    x: rand(OX + 12, OX + COLS * CELL - 12), y: rand(OY + 12, OY + ROWS * CELL - 12),
    p: rand(0, TAU), s: rand(1.4, 3.2)
  }));

  const player = { x: 480, y: PZ_MAX_Y - 10, cd: 0, muzzleT: 0 };
  let ptrDown = false, ptrPos = null;

  // Mushrooms: 2D array [r][c] => null | { hp: 1..4, poison: false }
  const mush = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let shots = [];
  let segments = []; // each segment: { col, row, x, y, tCol, tRow, prog, dir, vDir, isHead, poisoned, trainId, idx }
  let spider = null, spiderTimer = 5;
  let flea = null, fleaTimer = 3.5;
  let scorpion = null, scorpTimer = 9;

  const cellX = col => OX + (col + 0.5) * CELL;
  const cellY = row => OY + (row + 0.5) * CELL;

  function initMushrooms() {
    for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) mush[r][col] = null;
    let placed = 0;
    while (placed < 44) {
      const r = randInt(1, ROWS - 2);
      const col = randInt(0, COLS - 1);
      if (r >= PZ_TOP_ROW && Math.abs(col - 15) <= 2) continue;
      if (!mush[r][col]) {
        mush[r][col] = { hp: 4, poison: false };
        placed++;
      }
    }
  }

  function spawnCentipede() {
    segments = [];
    introT = 1.25;
    const len = Math.max(6, (swarm ? 14 : 12) - Math.min(5, wave - 1));
    const extraHeads = (swarm ? 2 : 0) + Math.min(4, wave - 1);
    const startCol = Math.floor(COLS / 2);
    for (let i = 0; i < len; i++) {
      const col = startCol - i;
      segments.push({
        col, row: 0, tCol: col + 1, tRow: 0,
        x: cellX(col), y: cellY(0),
        prog: 0, dir: 1, vDir: 1,
        isHead: i === 0, poisoned: false,
        speed: (swarm ? 9.8 : 8.2) + wave * 0.75
      });
    }
    for (let k = 0; k < extraHeads; k++) {
      const c0 = k % 2 === 0 ? 1 : COLS - 2;
      const d0 = k % 2 === 0 ? 1 : -1;
      segments.push({
        col: c0, row: 0, tCol: c0 + d0, tRow: 0,
        x: cellX(c0), y: cellY(0),
        prog: rand(0, 0.5), dir: d0, vDir: 1,
        isHead: true, poisoned: false,
        speed: (swarm ? 11.4 : 9.8) + wave * 0.85
      });
    }
    jingle.play([[0, 62, 0.07], [0.07, 67, 0.07], [0.07, 71, 0.07], [0.07, [74, 79], 0.2]], 'triangle', 0.17);
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (!extraLife && score >= 6000) {
      extraLife = true;
      lives = Math.min(5, lives + 1);
      g.fx('clear');
      g.popup(player.x, player.y - 26, '1UP!', '#4ade80');
      jingle.play([[0, 67, 0.08], [0.08, 72, 0.08], [0.08, 76, 0.08], [0.08, 79, 0.2]], 'square', 0.16);
    }
    if (score >= 5000) g.medal(2);
  }

  function fireShot() {
    if (over || respawnTimer > 0 || player.cd > 0 || shots.length >= 3) return;
    shots.push({ x: player.x, y: player.y - 12, vy: -780 });
    player.cd = 0.125;
    player.muzzleT = 0.06;
    g.fx('shoot');
    g.note?.(86, 0.035, 'square', 0.09);
  }

  function damagePlayer() {
    if (invuln > 0 || respawnTimer > 0 || over) return;
    lives--;
    g.fx('boom');
    g.shake(9);
    g.flash?.('#f43f5e', 0.3);
    g.burst(player.x, player.y, '#38bdf8', 24);
    spider = null; flea = null; scorpion = null;
    // Heal damaged mushrooms for +5 pts each (classic Centipede feature!)
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        if (mush[r][col] && (mush[r][col].hp < 4 || mush[r][col].poison)) {
          mush[r][col].hp = 4;
          mush[r][col].poison = false;
          addScore(5);
        }
      }
    }
    if (lives <= 0) {
      over = true;
      g.over('GARDEN OVERRUN', `Reached Wave ${wave}`);
    } else {
      respawnTimer = 1.05;
      invuln = 2.4;
      player.x = 480;
      player.y = PZ_MAX_Y - 10;
      // Push any centipede segments back out of immediate spawn
      for (const s of segments) {
        if (s.row >= PZ_TOP_ROW) {
          s.row = 1; s.tRow = 1; s.y = cellY(1); s.poisoned = false;
        }
      }
    }
  }

  function nextStepFor(s) {
    s.col = s.tCol;
    s.row = s.tRow;
    if (s.poisoned) {
      if (s.row < ROWS - 1) {
        s.tCol = s.col;
        s.tRow = s.row + 1;
        return;
      } else {
        s.poisoned = false;
        s.vDir = -1;
      }
    }
    const nc = s.col + s.dir;
    const hitEdge = nc < 0 || nc >= COLS;
    const hitMush = !hitEdge && mush[s.row] && mush[s.row][nc];
    if (hitMush && mush[s.row][nc].poison) {
      s.poisoned = true;
      s.tCol = s.col;
      s.tRow = Math.min(ROWS - 1, s.row + 1);
      return;
    }
    if (hitEdge || hitMush) {
      s.dir = -s.dir;
      let nr = s.row + s.vDir;
      if (nr >= ROWS) { s.vDir = -1; nr = ROWS - 2; }
      else if (s.vDir < 0 && nr < PZ_TOP_ROW) { s.vDir = 1; nr = PZ_TOP_ROW + 1; }
      s.tCol = s.col;
      s.tRow = nr;
    } else {
      s.tCol = nc;
      s.tRow = s.row;
    }
  }

  initMushrooms();
  spawnCentipede();

  return {
    key(code) {
      if (code === 'Space' || code === 'Enter') fireShot();
    },
    pointer(type, x, y) {
      if (type === 'down') {
        ptrDown = true;
        ptrPos = { x, y };
        fireShot();
      } else if (type === 'move') {
        ptrPos = { x, y };
      } else if (type === 'up') {
        ptrDown = false;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;
      jingle.tick(dt);
      if (introT > 0) introT -= dt;
      if (player.muzzleT > 0) player.muzzleT -= dt;
      if (respawnTimer > 0) { respawnTimer -= dt; return; }
      if (invuln > 0) invuln -= dt;
      if (player.cd > 0) player.cd -= dt;

      // Player movement in bottom zone
      const mx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      const my = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      let nx = player.x, ny = player.y;
      if (mx || my) {
        const len = Math.hypot(mx, my) || 1;
        nx += (mx / len) * 320 * dt;
        ny += (my / len) * 320 * dt;
      } else if (ptrPos) {
        const tx = clamp(ptrPos.x, OX + 12, OX + COLS * CELL - 12);
        const ty = clamp(ptrPos.y, PZ_MIN_Y, PZ_MAX_Y);
        nx += clamp((tx - player.x) * 16, -440, 440) * dt;
        ny += clamp((ty - player.y) * 16, -440, 440) * dt;
      }
      nx = clamp(nx, OX + 12, OX + COLS * CELL - 12);
      ny = clamp(ny, PZ_MIN_Y, PZ_MAX_Y);

      // Don't walk through mushrooms
      const pc = clamp(Math.floor((nx - OX) / CELL), 0, COLS - 1);
      const pr = clamp(Math.floor((ny - OY) / CELL), 0, ROWS - 1);
      if (!mush[pr][pc]) {
        player.x = nx; player.y = ny;
      } else {
        const pcX = clamp(Math.floor((nx - OX) / CELL), 0, COLS - 1);
        const prOld = clamp(Math.floor((player.y - OY) / CELL), 0, ROWS - 1);
        if (!mush[prOld][pcX]) player.x = nx;
        const pcOld = clamp(Math.floor((player.x - OX) / CELL), 0, COLS - 1);
        const prY = clamp(Math.floor((ny - OY) / CELL), 0, ROWS - 1);
        if (!mush[prY][pcOld]) player.y = ny;
      }

      if (g.down('Space') || ptrDown) fireShot();

      // Update Centipede segments
      for (const s of segments) {
        s.prog += s.speed * dt;
        while (s.prog >= 1) {
          s.prog -= 1;
          nextStepFor(s);
        }
        s.x = cellX(s.col) + (cellX(s.tCol) - cellX(s.col)) * s.prog;
        s.y = cellY(s.row) + (cellY(s.tRow) - cellY(s.row)) * s.prog;
        if (dist(s.x, s.y, player.x, player.y) < 19) {
          damagePlayer();
          return;
        }
      }

      // Wave cleared?
      if (segments.length === 0) {
        if (splitDone) g.medal(0);
        if (wave >= 3) g.medal(2);
        wave++;
        addScore(200 + wave * 50, 480, 240, '#4ade80');
        g.fx('clear');
        g.ring?.(480, 260, '#4ade80', 130);
        spawnCentipede();
      }

      // Spider in player zone
      if (!spider) {
        spiderTimer -= dt;
        if (spiderTimer <= 0) {
          const left = gameRoll() < 0.5;
          spider = {
            x: left ? OX - 14 : OX + COLS * CELL + 14,
            y: rand(PZ_MIN_Y - 30, PZ_MAX_Y - 20),
            dir: left ? 1 : -1,
            vy: 120,
            modeT: 0.65, diag: true
          };
          spiderTimer = rand(6, 11);
        }
      } else {
        spider.modeT -= dt;
        if (spider.modeT <= 0) {
          spider.modeT = rand(0.35, 0.85);
          spider.diag = gameRoll() < 0.65;
          spider.vy = (spider.y > PZ_MAX_Y - 35 ? -1 : spider.y < PZ_MIN_Y - 40 ? 1 : (gameRoll() < 0.5 ? 1 : -1)) * rand(130, 195);
        }
        if (spider.diag) spider.x += spider.dir * (105 + wave * 10) * dt;
        spider.y += spider.vy * dt;
        if (spider.y < PZ_MIN_Y - 56) { spider.y = PZ_MIN_Y - 56; spider.vy = Math.abs(spider.vy); }
        if (spider.y > PZ_MAX_Y) { spider.y = PZ_MAX_Y; spider.vy = -Math.abs(spider.vy); }
        // Spider eats mushrooms randomly
        const sc = Math.floor((spider.x - OX) / CELL);
        const sr = Math.floor((spider.y - OY) / CELL);
        if (sr >= 0 && sr < ROWS && sc >= 0 && sc < COLS && mush[sr][sc] && gameRoll() < 0.12) {
          mush[sr][sc] = null;
        }
        if (dist(spider.x, spider.y, player.x, player.y) < 20) {
          damagePlayer();
          return;
        }
        if (spider.x < OX - 30 || spider.x > OX + COLS * CELL + 30) spider = null;
      }

      // Flea drops when few mushrooms remain in player zone
      if (!flea) {
        fleaTimer -= dt;
        if (fleaTimer <= 0) {
          let pzCount = 0;
          for (let r = PZ_TOP_ROW; r < ROWS; r++) for (let col = 0; col < COLS; col++) if (mush[r][col]) pzCount++;
          if (pzCount < 6 || (swarm && gameRoll() < 0.35)) {
            const col = randInt(1, COLS - 2);
            flea = { col, x: cellX(col), y: OY - 10, vy: 220, hp: 2, lastRow: -1 };
            g.note?.(78, 0.14, 'sawtooth', 0.1);
          }
          fleaTimer = rand(4, 7.5);
        }
      } else {
        flea.y += flea.vy * dt;
        const fr = Math.floor((flea.y - OY) / CELL);
        if (fr !== flea.lastRow && fr >= 1 && fr < ROWS - 1) {
          flea.lastRow = fr;
          if (!mush[fr][flea.col] && gameRoll() < 0.34) {
            mush[fr][flea.col] = { hp: 4, poison: false };
          }
        }
        if (dist(flea.x, flea.y, player.x, player.y) < 19) {
          damagePlayer();
          return;
        }
        if (flea.y > OY + ROWS * CELL + 18) flea = null;
      }

      // Scorpion poisons mushrooms across upper/mid rows
      if (!scorpion) {
        scorpTimer -= dt;
        if (scorpTimer <= 0) {
          const left = gameRoll() < 0.5;
          const row = randInt(2, 11);
          scorpion = {
            row, x: left ? OX - 18 : OX + COLS * CELL + 18, y: cellY(row),
            vx: (left ? 1 : -1) * (135 + wave * 12)
          };
          scorpTimer = rand(11, 17);
        }
      } else {
        scorpion.x += scorpion.vx * dt;
        const sc = Math.floor((scorpion.x - OX) / CELL);
        if (sc >= 0 && sc < COLS && mush[scorpion.row][sc]) {
          mush[scorpion.row][sc].poison = true;
        }
        if (scorpion.x < OX - 34 || scorpion.x > OX + COLS * CELL + 34) scorpion = null;
      }

      // Update Shots & Collisions
      for (let i = shots.length - 1; i >= 0; i--) {
        const b = shots[i];
        b.y += b.vy * dt;
        if (b.y < OY) { shots.splice(i, 1); continue; }

        // Hit Scorpion?
        if (scorpion && Math.abs(b.x - scorpion.x) < 20 && Math.abs(b.y - scorpion.y) < 14) {
          addScore(1000, scorpion.x, scorpion.y, '#e879f9');
          g.fx('clear');
          g.burst(scorpion.x, scorpion.y, '#e879f9', 20);
          g.ring?.(scorpion.x, scorpion.y, '#e879f9', 50);
          bonusHunter = true;
          g.medal(1);
          scorpion = null;
          shots.splice(i, 1);
          continue;
        }

        // Hit Spider?
        if (spider && Math.abs(b.x - spider.x) < 18 && Math.abs(b.y - spider.y) < 15) {
          const d = dist(spider.x, spider.y, player.x, player.y);
          const pts = d < 64 ? 900 : d < 125 ? 600 : 300;
          addScore(pts, spider.x, spider.y, '#fde047');
          g.fx('score');
          g.burst(spider.x, spider.y, '#fb7185', 18);
          if (pts >= 600) { bonusHunter = true; g.medal(1); }
          spider = null;
          shots.splice(i, 1);
          continue;
        }

        // Hit Flea?
        if (flea && Math.abs(b.x - flea.x) < 15 && Math.abs(b.y - flea.y) < 14) {
          flea.hp--;
          shots.splice(i, 1);
          if (flea.hp <= 0) {
            addScore(200, flea.x, flea.y, '#38bdf8');
            g.fx('hit');
            g.burst(flea.x, flea.y, '#38bdf8', 14);
            flea = null;
          } else {
            flea.vy = 420;
            g.fx('tap');
          }
          continue;
        }

        // Hit Centipede segment?
        let hitSeg = -1;
        for (let j = 0; j < segments.length; j++) {
          if (dist(b.x, b.y, segments[j].x, segments[j].y) < 14) { hitSeg = j; break; }
        }
        if (hitSeg >= 0) {
          const seg = segments[hitSeg];
          const pts = seg.isHead ? 100 : 10;
          addScore(pts, seg.x, seg.y, seg.isHead ? '#fde047' : '#4ade80');
          g.fx('hit');
          g.burst(seg.x, seg.y, seg.isHead ? '#fde047' : '#4ade80', 12);

          // Drop mushroom at hit cell
          const mc = clamp(Math.floor((seg.x - OX) / CELL), 0, COLS - 1);
          const mr = clamp(Math.floor((seg.y - OY) / CELL), 0, ROWS - 1);
          if (!mush[mr][mc]) mush[mr][mc] = { hp: 4, poison: false };

          // Promote trailing segment to a new independent Head!
          if (hitSeg + 1 < segments.length && !segments[hitSeg + 1].isHead) {
            segments[hitSeg + 1].isHead = true;
            splitDone = true;
          }
          segments.splice(hitSeg, 1);
          shots.splice(i, 1);
          continue;
        }

        // Hit Mushroom?
        const mc = Math.floor((b.x - OX) / CELL);
        const mr = Math.floor((b.y - OY) / CELL);
        if (mr >= 0 && mr < ROWS && mc >= 0 && mc < COLS && mush[mr][mc]) {
          mush[mr][mc].hp--;
          g.fx('tap');
          g.burst(cellX(mc), cellY(mr), mush[mr][mc].poison ? '#a3e635' : '#f472b6', 4);
          if (mush[mr][mc].hp <= 0) {
            mush[mr][mc] = null;
            addScore(1);
          }
          shots.splice(i, 1);
        }
      }
    },
    draw() {
      const pal = PALETTES[(wave - 1) % PALETTES.length];
      c.fillStyle = '#050811';
      c.fillRect(0, 0, 960, 540);

      // Garden arena floor
      const ag = c.createLinearGradient(0, OY, 0, OY + ROWS * CELL);
      ag.addColorStop(0, '#07101f');
      ag.addColorStop(0.78, '#0b162a');
      ag.addColorStop(1, '#12122e');
      c.fillStyle = ag;
      c.fillRect(OX, OY, COLS * CELL, ROWS * CELL);

      // Subtle player zone boundary
      c.fillStyle = 'rgba(56,189,248,0.05)';
      c.fillRect(OX, OY + PZ_TOP_ROW * CELL, COLS * CELL, (ROWS - PZ_TOP_ROW) * CELL);
      c.strokeStyle = 'rgba(56,189,248,0.22)';
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(OX, OY + PZ_TOP_ROW * CELL);
      c.lineTo(OX + COLS * CELL, OY + PZ_TOP_ROW * CELL);
      c.stroke();
      c.setLineDash([]);

      // Mushrooms
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const m = mush[r][col];
          if (!m) continue;
          const mx = cellX(col), my = cellY(r);
          const capCol = m.poison ? '#a3e635' : pal.mush;
          const capH = 4 + m.hp * 2.4;
          if (m.poison) {
            c.fillStyle = `rgba(163,230,53,${0.18 + 0.12 * Math.sin(time * 9)})`;
            c.beginPath(); c.arc(mx, my, 12, 0, TAU); c.fill();
          }
          // Stem
          rr(c, mx - 4, my + 1, 8, 8, 2, m.poison ? '#d9f99d' : pal.stem);
          // Cap
          c.beginPath();
          c.ellipse(mx, my + 2 - capH * 0.35, 10.5, capH * 0.65, 0, Math.PI, 0);
          c.closePath();
          c.fillStyle = capCol;
          c.fill();
          // Spots
          if (m.hp >= 2) {
            c.fillStyle = 'rgba(255,255,255,0.65)';
            c.beginPath(); c.arc(mx - 4, my - 2, 1.8, 0, TAU); c.arc(mx + 3, my - 3, 1.5, 0, TAU); c.fill();
          }
        }
      }

      // Centipede segments
      for (let i = segments.length - 1; i >= 0; i--) {
        const s = segments[i];
        const wig = Math.sin(time * 18 + i * 0.9) * 3;
        c.save();
        c.translate(s.x, s.y);
        // Tiny glowing legs
        c.strokeStyle = s.poisoned ? '#a3e635' : pal.accent;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-7, -8 + wig * 0.4); c.lineTo(7, -8 - wig * 0.4);
        c.moveTo(-7, 8 - wig * 0.4); c.lineTo(7, 8 + wig * 0.4);
        c.stroke();

        c.shadowColor = s.isHead ? pal.head : pal.body;
        c.shadowBlur = 9;
        c.beginPath();
        c.arc(0, 0, s.isHead ? 10.5 : 9.2, 0, TAU);
        c.fillStyle = s.poisoned ? '#a3e635' : (s.isHead ? pal.head : pal.body);
        c.fill();
        if (s.isHead) {
          c.fillStyle = '#0f172a';
          c.beginPath(); c.arc(s.dir * 4, -3.5, 2.2, 0, TAU); c.arc(s.dir * 4, 3.5, 2.2, 0, TAU); c.fill();
          c.strokeStyle = '#ef4444';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(s.dir * 8, -4); c.lineTo(s.dir * 13, -7);
          c.moveTo(s.dir * 8, 4); c.lineTo(s.dir * 13, 7);
          c.stroke();
        }
        c.restore();
      }

      // Spider
      if (spider) {
        c.save();
        c.translate(spider.x, spider.y);
        c.strokeStyle = '#fb7185';
        c.lineWidth = 2;
        for (let k = -1; k <= 1; k++) {
          const swing = Math.sin(time * 22 + k) * 4;
          c.beginPath();
          c.moveTo(-6, k * 3); c.lineTo(-17, k * 7 + swing);
          c.moveTo(6, k * 3); c.lineTo(17, k * 7 - swing);
          c.stroke();
        }
        c.beginPath(); c.ellipse(0, 0, 10, 8, 0, 0, TAU); c.fillStyle = '#f43f5e'; c.fill();
        c.fillStyle = '#fde047';
        c.fillRect(-5, -3, 3, 3); c.fillRect(2, -3, 3, 3);
        c.restore();
      }

      // Flea
      if (flea) {
        c.save();
        c.translate(flea.x, flea.y);
        c.beginPath(); c.ellipse(0, 0, 9, 11, 0, 0, TAU); c.fillStyle = '#38bdf8'; c.fill();
        c.fillStyle = '#fde047'; c.fillRect(-5, -5, 4, 4); c.fillRect(1, -5, 4, 4);
        c.strokeStyle = '#bae6fd'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-8, 6); c.lineTo(-13, 12); c.moveTo(8, 6); c.lineTo(13, 12); c.stroke();
        c.restore();
      }

      // Scorpion
      if (scorpion) {
        const d = Math.sign(scorpion.vx);
        c.save();
        c.translate(scorpion.x, scorpion.y);
        c.scale(d, 1);
        rr(c, -14, -6, 26, 12, 5, '#c026d3', '#f5d0fe', 1.4);
        c.strokeStyle = '#a3e635'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(-12, -2); c.quadraticCurveTo(-22, -16, -6, -15); c.stroke();
        c.fillStyle = '#fde047'; c.fillRect(7, -3, 3, 3);
        c.restore();
      }

      // Ambient bioluminescent fireflies
      for (const ff of fireflies) {
        const fx = ff.x + Math.sin(time * 0.9 + ff.p) * 10;
        const fy = ff.y + Math.cos(time * 1.1 + ff.p) * 8;
        const a = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(time * ff.s + ff.p));
        c.fillStyle = `rgba(167,243,208,${a.toFixed(2)})`;
        c.beginPath(); c.arc(fx, fy, 1.8, 0, TAU); c.fill();
      }

      // Player Glow Blaster + muzzle flash
      if (respawnTimer <= 0 && (invuln <= 0 || Math.floor(time * 16) % 2 === 0)) {
        c.save();
        c.translate(player.x, player.y);
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 14;
        c.beginPath();
        c.moveTo(0, -13);
        c.lineTo(11, 8);
        c.lineTo(4, 5);
        c.lineTo(0, 11);
        c.lineTo(-4, 5);
        c.lineTo(-11, 8);
        c.closePath();
        c.fillStyle = '#e0f2fe';
        c.fill();
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 2;
        c.stroke();
        if (player.muzzleT > 0) {
          c.fillStyle = '#fef08a';
          c.beginPath(); c.arc(0, -15, 5.5, 0, TAU); c.fill();
        }
        c.restore();
      }

      // Neon darts with glowing ion tails
      c.save();
      c.shadowColor = '#fde047';
      c.shadowBlur = 10;
      for (const b of shots) {
        const dg = c.createLinearGradient(b.x, b.y - 10, b.x, b.y + 14);
        dg.addColorStop(0, '#ffffff');
        dg.addColorStop(0.45, '#fde047');
        dg.addColorStop(1, 'rgba(253,224,71,0)');
        c.fillStyle = dg;
        c.fillRect(b.x - 2, b.y - 10, 4, 24);
      }
      c.restore();

      // Frame & HUD
      rr(c, OX, OY, COLS * CELL, ROWS * CELL, 8, null, pal.body + '66', 2.2);
      hud.pill(120, 8, 134, 28, `WAVE ${wave}`, pal.body);
      hud.pill(266, 8, 150, 28, swarm ? 'SWARM MODE' : 'GARDEN NIGHT', pal.mush);
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawHeart(c, 825 - i * 24, 22, 8.5, '#fb7185', i >= lives);
      }

      // Left Wing: Target Score Legend
      hud.panel(12, 84, 96, 174, 12, 'rgba(10,16,30,0.88)', 'rgba(74,222,128,0.24)');
      txt(c, 'TARGETS', 60, 104, 12, '#94a3b8', 'center', 800);
      txt(c, 'HEAD 100', 60, 132, 12, '#fde047', 'center', 700);
      txt(c, 'FLEA 200', 60, 158, 12, '#38bdf8', 'center', 700);
      txt(c, 'SPIDER 900', 60, 184, 12, '#fb7185', 'center', 700);
      txt(c, 'SCORP 1K', 60, 210, 12, '#e879f9', 'center', 700);
      txt(c, 'POISON!', 60, 236, 11, '#a3e635', 'center', 800);

      // Right Wing: Live Garden Radar
      let poisonCnt = 0;
      for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) if (mush[r][col]?.poison) poisonCnt++;
      const headsCnt = segments.filter(s => s.isHead).length;
      hud.panel(852, 84, 96, 174, 12, 'rgba(10,16,30,0.88)', 'rgba(244,114,182,0.24)');
      txt(c, 'RADAR', 900, 104, 12, '#94a3b8', 'center', 800);
      txt(c, `SEGS ${segments.length}`, 900, 134, 12, pal.body, 'center', 800);
      txt(c, `HEADS ${headsCnt}`, 900, 160, 12, pal.head, 'center', 800);
      txt(c, `POISON ${poisonCnt}`, 900, 186, 11, poisonCnt > 0 ? '#a3e635' : '#64748b', 'center', 800);
      const alertTxt = scorpion ? 'SCORPION!' : spider ? 'SPIDER!' : flea ? 'FLEA!' : 'CLEAR';
      const alertCol = scorpion ? '#e879f9' : spider ? '#fb7185' : flea ? '#38bdf8' : '#4ade80';
      txt(c, alertTxt, 900, 224, 11, alertCol, 'center', 900);

      drawIntroTag(c, `WAVE ${wave}`, swarm ? 'SWARM · MULTI-HEAD INVASION!' : 'BLAST THE GLOWPEDE · WATCH FOR POISON!', introT, 1.25, pal.body, 260);
      drawScanlines(c, 0.04);
    }
  };
}

registerGame({
  id: 'centipede',
  title: 'Glowpede',
  cat: 'Arcade',
  counterpart: 'Centipede',
  create: createCentipede,
  description: 'Blast segmented glowing centipedes winding through a neon mushroom field. Split trains carefully while dodging Spiders, Fleas, and poison Scorpions.',
  guide: 'Mouse / Arrows / WASD|Move in lower zone,Click / Space|Rapid fire',
  modes: ['Garden Night', 'Swarm'],
  modeDetails: [
    'Classic mushroom garden with splitting centipedes, bouncing Spiders, Fleas & poison Scorpions.',
    'Longer trains plus extra independent heads diving down from Wave 1!'
  ],
  mastery: [
    'Shooting a Scorpion nets 1,000 points and stops poison dives. Snipe the Spider at close range for up to 900 points!',
    'Split a centipede and clear Wave 1',
    'Score a close-range Spider kill (600+) or shoot a Scorpion',
    'Reach 5,000 points or clear Wave 3'
  ],
  playTips: 'Keep at least 5 mushrooms in the lower zone so Fleas stay away, and carve clean vertical shooting lanes up the center. If a Scorpion poisons a mushroom, destroy it fast before a head touches it and dives straight at you!',
  aliases: 'centipede millipede mushroom spider flea scorpion blaster neon garden arcade',
  soundBank: 8,
  controller: ['Space'],
  cover(h) {
    h.sky('#050918', '#0d1530', '#160d2d');
    h.stars(55);
    // Glowing mushrooms
    const ms = [[110,85,'#f472b6'],[210,130,'#a78bfa'],[430,90,'#f472b6'],[490,170,'#a3e635'],[150,210,'#38bdf8'],[385,225,'#f472b6']];
    for (const [mx, my, col] of ms) {
      h.glow(mx, my, 36, col + '44');
      h.rr(h.c, mx - 8, my, 16, 18, 4, '#f8fafc');
      h.ell(mx, my - 2, 22, 14, col);
      h.dot(mx - 8, my - 5, 4, '#ffffffaa');
      h.dot(mx + 6, my - 7, 3, '#ffffffaa');
    }
    // Winding glowing centipede
    for (let i = 7; i >= 0; i--) {
      const ang = i * 0.42 + h.tilt * 0.15;
      const sx = 175 + i * 34;
      const sy = 148 + Math.sin(ang) * 44 + h.float * 4;
      const isHead = i === 7;
      h.glow(sx, sy, isHead ? 36 : 26, (isHead ? '#fde047' : '#4ade80') + '55');
      h.dot(sx, sy, isHead ? 21 : 17, isHead ? '#fde047' : '#4ade80');
      if (isHead) {
        h.dot(sx + 7, sy - 6, 4.5, '#0f172a');
        h.dot(sx + 7, sy + 6, 4.5, '#0f172a');
      }
    }
    // Neon Spider on right
    h.glow(495, 250, 38, '#f43f5e55');
    h.ell(495, 250, 18, 14, '#f43f5e');
    // Crystal blaster & laser bolt
    h.rect(297, 172, 6, 108, '#fef08a');
    h.path([300, 266, 322, 304, 300, 294, 278, 304], '#e0f2fe');
    h.glow(300, 286, 44, '#38bdf866');
  }
});

// ============================================================================
// 4. GIRDER CLIMB (Donkey Kong)
// ============================================================================
function createKong(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const endless = g.mode === 1;

  let score = 0, lives = 3, stageNum = 1, over = false, time = 0, introT = 1.4;
  let bonus = 5000, bonusTick = 0, clearTimer = 0, deadTimer = 0;
  let stageJumpOvers = 0, hammerSmashes = 0;
  const clearedLayouts = new Set();
  const jingle = makeJingle(g);

  // Stage geometry
  let girders = [];   // { x1, y1, x2, y2, conveyor?: -1|0|1 }
  let ladders = [];   // { x, topY, botY, broken? }
  let hammers = [];   // { x, y, taken }
  let rivets = [];    // { x, y, pulled, gIdx }
  let barrels = [];   // { x, y, vx, vy, r, kind:'oak'|'blue'|'fire'|'pan', onLad, ladX, ladBot, jumped, ang }
  let goal = { x: 480, y: 74 };
  let ape = { x: 185, y: 112, throwT: 1.6, anim: 0, falling: false, vy: 0 };
  let oilDrum = { x: 118, y: 486 };
  let convDir = 1, convTimer = 5;

  const hero = {
    x: 170, y: 492, vx: 0, vy: 0, dir: 1,
    onGround: false, climbing: false, curLadder: null,
    coyote: 0, jumpBuf: 0, hammerT: 0, walkAnim: 0
  };

  let ptrDown = false, ptrX = 480, ptrY = 480;

  function girderYAt(gd, x) {
    const t = clamp((x - gd.x1) / Math.max(1, gd.x2 - gd.x1), 0, 1);
    return gd.y1 + (gd.y2 - gd.y1) * t;
  }

  function layoutIndex() {
    return (stageNum - 1) % 3;
  }

  function buildStage() {
    const lay = layoutIndex();
    girders = [];
    ladders = [];
    hammers = [];
    rivets = [];
    barrels = [];
    bonus = 5000;
    bonusTick = 0;
    stageJumpOvers = 0;
    ape.falling = false;
    ape.vy = 0;
    ape.throwT = 1.4;
    introT = 1.4;
    jingle.play([[0, 50, 0.09], [0.1, 53, 0.09], [0.1, 57, 0.09], [0.1, [62, 66, 69], 0.26]], 'square', 0.16);

    if (lay === 0) {
      // LAYOUT 0: Classic 6-Tier Slanted Barrels Tower (exact alternating R->L->R->L->R->L flow!)
      girders = [
        { x1: 80, y1: 506, x2: 880, y2: 494 },  // floor 0 (slopes down-left into oil drum)
        { x1: 80, y1: 416, x2: 830, y2: 432 },  // floor 1 (slopes down-right -> drops at 830)
        { x1: 130, y1: 354, x2: 880, y2: 336 }, // floor 2 (slopes down-left -> drops at 130)
        { x1: 80, y1: 258, x2: 830, y2: 276 },  // floor 3 (slopes down-right -> drops at 830)
        { x1: 130, y1: 196, x2: 880, y2: 178 }, // floor 4 (slopes down-left -> drops at 130)
        { x1: 80, y1: 118, x2: 825, y2: 132 },  // floor 5 (ape deck: slopes down-right -> drops at 825)
        { x1: 380, y1: 68, x2: 580, y2: 68 }    // summit rescue deck
      ];
      const lad = (x, upperIdx, lowerIdx, broken = false) => ({
        x, topY: girderYAt(girders[upperIdx], x), botY: girderYAt(girders[lowerIdx], x), broken
      });
      ladders = [
        lad(755, 1, 0),
        lad(390, 1, 0, true),
        lad(200, 2, 1),
        lad(515, 2, 1),
        lad(760, 3, 2),
        lad(440, 3, 2, true),
        lad(210, 4, 3),
        lad(610, 4, 3),
        lad(750, 5, 4),
        lad(535, 6, 5)
      ];
      hammers = [
        { x: 345, y: 382, taken: false },
        { x: 695, y: 230, taken: false }
      ];
      ape.x = 185; ape.y = girderYAt(girders[5], 185) - 6;
      goal = { x: 480, y: 52 };
      oilDrum = { x: 112, y: 492 };
      hero.x = 195; hero.y = girderYAt(girders[0], 195);
    } else if (lay === 1) {
      // LAYOUT 1: Industrial Conveyor Beams
      girders = [
        { x1: 80, y1: 502, x2: 880, y2: 502, conveyor: 0 },
        { x1: 90, y1: 404, x2: 870, y2: 404, conveyor: 1 },
        { x1: 90, y1: 306, x2: 870, y2: 306, conveyor: -1 },
        { x1: 90, y1: 208, x2: 870, y2: 208, conveyor: 1 },
        { x1: 350, y1: 108, x2: 610, y2: 108, conveyor: 0 }
      ];
      ladders = [
        { x: 170, topY: 404, botY: 502 },
        { x: 790, topY: 404, botY: 502 },
        { x: 330, topY: 306, botY: 404 },
        { x: 630, topY: 306, botY: 404 },
        { x: 180, topY: 208, botY: 306 },
        { x: 480, topY: 208, botY: 306 },
        { x: 780, topY: 208, botY: 306 },
        { x: 560, topY: 108, botY: 208 }
      ];
      hammers = [
        { x: 480, y: 368, taken: false },
        { x: 260, y: 172, taken: false }
      ];
      ape.x = 480; ape.y = 188;
      goal = { x: 440, y: 90 };
      oilDrum = { x: 480, y: 290 };
      hero.x = 135; hero.y = 488;
      // Seed conveyor hot pans
      for (let i = 0; i < 3; i++) {
        barrels.push({ x: 220 + i * 240, y: 392, vx: 95, vy: 0, r: 12, kind: 'pan', jumped: false, ang: 0 });
      }
    } else {
      // LAYOUT 2: Symmetrical 8-Rivet Collapse Tower
      girders = [
        { x1: 90, y1: 502, x2: 870, y2: 502 },
        { x1: 110, y1: 406, x2: 850, y2: 406 },
        { x1: 130, y1: 310, x2: 830, y2: 310 },
        { x1: 150, y1: 214, x2: 810, y2: 214 },
        { x1: 350, y1: 116, x2: 610, y2: 116 }
      ];
      ladders = [
        { x: 160, topY: 406, botY: 502 },
        { x: 800, topY: 406, botY: 502 },
        { x: 480, topY: 406, botY: 502 },
        { x: 210, topY: 310, botY: 406 },
        { x: 750, topY: 310, botY: 406 },
        { x: 260, topY: 214, botY: 310 },
        { x: 700, topY: 214, botY: 310 },
        { x: 480, topY: 214, botY: 310 }
      ];
      // 8 golden rivets (2 on each of floors 0..3)
      const rxs = [[295, 665], [320, 640], [345, 615], [360, 600]];
      for (let i = 0; i < 4; i++) {
        for (const rx of rxs[i]) {
          rivets.push({ x: rx, y: girders[i].y1, pulled: false, gIdx: i });
        }
      }
      hammers = [
        { x: 480, y: 370, taken: false },
        { x: 480, y: 178, taken: false }
      ];
      ape.x = 480; ape.y = 194;
      goal = { x: 480, y: 98 };
      oilDrum = { x: -100, y: -100 };
      hero.x = 140; hero.y = 488;
      // 3 patrol fire spirits
      barrels.push(
        { x: 700, y: 394, vx: -88, vy: 0, r: 12, kind: 'fire', jumped: false, ang: 0 },
        { x: 240, y: 298, vx: 92, vy: 0, r: 12, kind: 'fire', jumped: false, ang: 0 },
        { x: 640, y: 202, vx: -95, vy: 0, r: 12, kind: 'fire', jumped: false, ang: 0 }
      );
    }

    hero.vx = 0; hero.vy = 0; hero.climbing = false; hero.curLadder = null;
    hero.hammerT = 0; hero.onGround = false; hero.coyote = 0; hero.jumpBuf = 0;
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
  }

  function triggerStageClear() {
    if (clearTimer > 0) return;
    clearedLayouts.add(layoutIndex());
    if (clearedLayouts.size >= 3) g.medal(2);
    addScore(bonus, 480, 210, '#fde047');
    g.fx('clear');
    g.flash?.('#fde047', 0.25);
    g.ring?.(480, 220, '#fde047', 165);
    jingle.play([[0, 64, 0.08], [0.08, 67, 0.08], [0.08, 72, 0.08], [0.09, 76, 0.09], [0.1, [72, 76, 79], 0.3]], 'square', 0.19);
    clearTimer = 1.75;
    if (layoutIndex() === 2) ape.falling = true;
  }

  function killHero() {
    if (deadTimer > 0 || clearTimer > 0 || over) return;
    lives--;
    deadTimer = 1.15;
    g.fx('boom');
    g.shake(9);
    g.hitstop?.(0.06);
    g.flash?.('#f43f5e', 0.32);
    g.ring?.(hero.x, hero.y - 12, '#f43f5e', 48);
    g.burst(hero.x, hero.y - 10, '#ef4444', 24);
    jingle.play([[0, 60, 0.08], [0.08, 55, 0.08], [0.08, 50, 0.1], [0.1, 43, 0.22]], 'sawtooth', 0.16);
    if (lives <= 0) {
      over = true;
      g.over('TOWER FALL', `Stage ${stageNum} · ${clearedLayouts.size}/3 Layouts Cleared`);
    }
  }

  function findNearbyLadder(x, y, dirY) {
    for (const l of ladders) {
      if (l.broken) continue;
      if (Math.abs(x - l.x) > 17) continue;
      if (dirY < 0 && y > l.topY + 3 && y <= l.botY + 12) return l;
      if (dirY > 0 && y >= l.topY - 12 && y < l.botY - 3) return l;
    }
    return null;
  }

  function overPulledRivet(x, gIdx) {
    for (const rv of rivets) {
      if (rv.pulled && rv.gIdx === gIdx && Math.abs(x - rv.x) < 15) return true;
    }
    return false;
  }

  buildStage();

  return {
    key(code) {
      if (code === 'Space') hero.jumpBuf = 0.15;
    },
    pointer(type, x, y, btn) {
      if (type === 'down') {
        ptrDown = true;
        ptrX = x; ptrY = y;
        if (btn === 2 || (y < hero.y - 42 && !findNearbyLadder(hero.x, hero.y, -1))) {
          hero.jumpBuf = 0.15;
        }
      } else if (type === 'move') {
        ptrX = x; ptrY = y;
      } else if (type === 'up') {
        ptrDown = false;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;
      jingle.tick(dt);
      if (introT > 0) introT -= dt;

      if (clearTimer > 0) {
        if (ape.falling) { ape.vy += 680 * dt; ape.y += ape.vy * dt; }
        clearTimer -= dt;
        if (clearTimer <= 0) {
          if (!endless && stageNum >= 4) {
            over = true;
            g.over('TOWER CONQUERED!', `All 4 Arcade Stages Cleared`);
            return;
          }
          stageNum++;
          buildStage();
        }
        return;
      }

      if (deadTimer > 0) {
        deadTimer -= dt;
        if (deadTimer <= 0) buildStage();
        return;
      }

      // Bonus timer tick
      bonusTick += dt;
      if (bonusTick >= 1.5 && bonus > 100) {
        bonusTick = 0;
        bonus = Math.max(100, bonus - 100);
      }

      const lay = layoutIndex();
      if (lay === 1) {
        convTimer -= dt;
        if (convTimer <= 0) { convTimer = 5.2; convDir = -convDir; }
      }

      // Controls
      let ix = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      let iy = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (ptrDown && !ix && !iy) {
        const dx = ptrX - hero.x, dy = ptrY - hero.y;
        if (Math.abs(dx) > 18) ix = Math.sign(dx);
        if (Math.abs(dy) > 26 && findNearbyLadder(hero.x, hero.y, Math.sign(dy))) iy = Math.sign(dy);
      }

      if (hero.hammerT > 0) {
        hero.hammerT = Math.max(0, hero.hammerT - dt);
        if (Math.floor((time - dt) * 6) !== Math.floor(time * 6)) {
          g.note?.(Math.floor(time * 6) % 2 ? 60 : 67, 0.045, 'square', 0.08);
        }
      }
      if (hero.jumpBuf > 0) hero.jumpBuf -= dt;
      if (hero.coyote > 0) hero.coyote -= dt;

      // Ladder engage
      if (!hero.climbing && hero.hammerT <= 0 && iy !== 0) {
        const lad = findNearbyLadder(hero.x, hero.y, iy);
        if (lad && (hero.onGround || Math.abs(hero.vy) < 120)) {
          hero.climbing = true;
          hero.curLadder = lad;
          hero.x = lad.x;
          hero.vx = 0; hero.vy = 0;
        }
      }

      if (hero.climbing) {
        const lad = hero.curLadder;
        hero.x = lad.x;
        hero.y += iy * 136 * dt;
        hero.walkAnim += Math.abs(iy) * dt * 10;
        if (hero.y <= lad.topY) {
          hero.y = lad.topY;
          hero.climbing = false;
          hero.curLadder = null;
          hero.onGround = true;
        } else if (hero.y >= lad.botY) {
          hero.y = lad.botY;
          hero.climbing = false;
          hero.curLadder = null;
          hero.onGround = true;
        } else if (ix !== 0 && Math.abs(hero.y - lad.botY) < 12) {
          hero.climbing = false;
          hero.curLadder = null;
        }
      } else {
        if (ix !== 0) {
          hero.dir = ix;
          hero.walkAnim += dt * 12;
        }
        let convPush = 0;
        if (hero.onGround && lay === 1) {
          for (const gd of girders) {
            if (gd.conveyor && hero.x >= gd.x1 && hero.x <= gd.x2 && Math.abs(hero.y - girderYAt(gd, hero.x)) < 10) {
              convPush = gd.conveyor * convDir * 64;
            }
          }
        }
        hero.vx = ix * 172 + convPush;
        hero.x = clamp(hero.x + hero.vx * dt, 92, 868);

        if (hero.jumpBuf > 0 && hero.coyote > 0 && hero.hammerT <= 0) {
          hero.vy = -345;
          hero.onGround = false;
          hero.coyote = 0;
          hero.jumpBuf = 0;
          g.fx('jump');
          g.note?.(65, 0.07, 'triangle', 0.14);
        }

        const prevY = hero.y;
        hero.vy = Math.min(540, hero.vy + 980 * dt);
        hero.y += hero.vy * dt;
        hero.onGround = false;

        for (let gi = 0; gi < girders.length; gi++) {
          const gd = girders[gi];
          if (hero.x < gd.x1 - 4 || hero.x > gd.x2 + 4) continue;
          if (overPulledRivet(hero.x, gi)) continue;
          const gy = girderYAt(gd, hero.x);
          if (hero.vy >= 0 && prevY <= gy + 11 && hero.y >= gy - 2) {
            hero.y = gy;
            hero.vy = 0;
            hero.onGround = true;
            hero.coyote = 0.1;
            break;
          }
        }

        if (hero.y > 555) { killHero(); return; }
      }

      // Grab Hammers
      for (const hm of hammers) {
        if (!hm.taken && dist(hero.x, hero.y - 14, hm.x, hm.y) < 24) {
          hm.taken = true;
          hero.hammerT = 7.6;
          g.fx('score');
          g.burst(hm.x, hm.y, '#fde047', 16);
          g.popup(hm.x, hm.y - 12, 'SMASH HAMMER!', '#fde047');
        }
      }

      // Pull Rivets (Layout 2)
      if (lay === 2) {
        for (const rv of rivets) {
          if (!rv.pulled && Math.abs(hero.x - rv.x) < 16 && Math.abs(hero.y - rv.y) < 28) {
            rv.pulled = true;
            addScore(200, rv.x, rv.y - 16, '#fde047');
            g.fx('score');
            g.burst(rv.x, rv.y, '#fde047', 12);
          }
        }
        if (rivets.length > 0 && rivets.every(r => r.pulled)) {
          triggerStageClear();
          return;
        }
      } else {
        // Reach Summit Goal (Layouts 0 & 1)
        if (dist(hero.x, hero.y - 12, goal.x, goal.y) < 36) {
          triggerStageClear();
          return;
        }
      }

      // Boss Ape throws barrels / spawns flames
      ape.throwT -= dt;
      ape.anim = Math.max(0, ape.anim - dt);
      if (ape.throwT <= 0) {
        const pace = Math.max(1.25, 2.55 - stageNum * 0.22);
        ape.throwT = pace + rand(0, 0.55);
        ape.anim = 0.45;
        if (lay === 0) {
          const isBlue = gameRoll() < 0.26;
          barrels.push({
            x: ape.x + 36, y: ape.y + 4,
            vx: isBlue ? 185 : 152 + stageNum * 10, vy: 0,
            r: 12, kind: isBlue ? 'blue' : 'oak',
            onLad: false, ladBot: 0, jumped: false, ang: 0
          });
          g.note?.(48, 0.08, 'sawtooth', 0.12);
        } else if (lay === 1 && barrels.length < 7) {
          barrels.push({
            x: gameRoll() < 0.5 ? 110 : 850, y: pick([392, 294, 196]),
            vx: 110 + stageNum * 12, vy: 0, r: 12, kind: 'pan', jumped: false, ang: 0
          });
        } else if (lay === 2 && barrels.length < 5) {
          barrels.push({
            x: ape.x, y: 202, vx: (gameRoll() < 0.5 ? -1 : 1) * (96 + stageNum * 8),
            vy: 0, r: 12, kind: 'fire', jumped: false, ang: 0
          });
        }
      }

      // Update Barrels / Hazards
      const swingDown = hero.hammerT > 0 && Math.sin(time * 20) > 0;
      const hx = hero.x + (swingDown ? hero.dir * 26 : 0);
      const hy = hero.y - (swingDown ? 12 : 34);

      let jumpedThisFrame = 0;
      for (let i = barrels.length - 1; i >= 0; i--) {
        const b = barrels[i];
        b.ang += b.vx * dt * 0.08;

        if (b.kind === 'oak' || b.kind === 'blue') {
          if (b.onLad) {
            b.y += 165 * dt;
            if (b.y >= b.ladBot - b.r) {
              b.onLad = false;
              b.vx = -b.vx;
            }
          } else {
            b.vy = Math.min(480, b.vy + 900 * dt);
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            // Land on girders & roll down slope
            for (const gd of girders) {
              if (b.x < gd.x1 || b.x > gd.x2) continue;
              const gy = girderYAt(gd, b.x) - b.r;
              if (b.vy >= 0 && b.y >= gy - 4 && b.y <= gy + 16) {
                b.y = gy;
                b.vy = 0;
                const slopeDir = Math.sign(gd.y2 - gd.y1);
                if (slopeDir !== 0) b.vx = slopeDir * Math.abs(b.vx);
                // Chance to drop down a ladder!
                if (gameRoll() < (b.kind === 'blue' ? 0.035 : 0.018)) {
                  for (const l of ladders) {
                    if (Math.abs(b.x - l.x) < 8 && Math.abs(gy + b.r - l.topY) < 12) {
                      b.onLad = true; b.x = l.x; b.ladBot = l.botY; b.vy = 0;
                      break;
                    }
                  }
                }
                break;
              }
            }
            // Hit oil drum -> spark Fireball Spirit!
            if (dist(b.x, b.y, oilDrum.x, oilDrum.y) < 26) {
              if (b.kind === 'blue' || barrels.filter(x => x.kind === 'fire').length < 2) {
                barrels.push({ x: oilDrum.x + 18, y: 492, vx: 90, vy: 0, r: 11, kind: 'fire', jumped: false, ang: 0 });
                g.burst(oilDrum.x, oilDrum.y - 12, '#38bdf8', 12);
              }
              barrels.splice(i, 1);
              continue;
            }
            if (b.x < 70 || b.x > 890 || b.y > 545) { barrels.splice(i, 1); continue; }
          }
        } else if (b.kind === 'pan') {
          // Conveyor pie pan / spark
          let gdHit = null;
          for (const gd of girders) {
            if (Math.abs(b.y + b.r - gd.y1) < 14) { gdHit = gd; break; }
          }
          const dir = gdHit && gdHit.conveyor ? gdHit.conveyor * convDir : 1;
          b.x += dir * (105 + stageNum * 10) * dt;
          if (b.x < 96) b.x = 864;
          if (b.x > 864) b.x = 96;
        } else if (b.kind === 'fire') {
          // Roaming flame spirit bounces along girders & climbs ladders occasionally
          b.x += b.vx * dt;
          let onGd = null;
          for (let gi = 0; gi < girders.length; gi++) {
            const gd = girders[gi];
            if (b.x >= gd.x1 + 12 && b.x <= gd.x2 - 12 && Math.abs(b.y + b.r - girderYAt(gd, b.x)) < 18) {
              onGd = gd;
              b.y = girderYAt(gd, b.x) - b.r;
              if (overPulledRivet(b.x, gi)) b.vx = -b.vx;
              break;
            }
          }
          if (!onGd || b.x < 105 || b.x > 855) b.vx = -b.vx;
        }

        // Hammer Smash Check!
        if (hero.hammerT > 0 && dist(hx, hy, b.x, b.y) < 34) {
          const pts = b.kind === 'blue' || b.kind === 'fire' ? 500 : 300;
          addScore(pts, b.x, b.y - 10, '#fde047');
          g.fx('hit');
          g.shake(5);
          g.hitstop?.(0.03);
          g.burst(b.x, b.y, '#fde047', 16);
          g.ring?.(b.x, b.y, '#fb923c', 36);
          hammerSmashes++;
          if (hammerSmashes >= 2) g.medal(1);
          barrels.splice(i, 1);
          continue;
        }

        // Jump-Over-Barrel Bonus!
        if (!hero.onGround && !hero.climbing && !b.jumped &&
            Math.abs(hero.x - b.x) < 20 && b.y > hero.y - 2 && b.y < hero.y + 62) {
          b.jumped = true;
          jumpedThisFrame++;
          stageJumpOvers++;
          if (stageJumpOvers >= 3) g.medal(0);
        }

        // Hero Damage Check
        if (dist(hero.x, hero.y - 14, b.x, b.y) < 18) {
          killHero();
          return;
        }
      }

      if (jumpedThisFrame > 0) {
        const pts = jumpedThisFrame >= 2 ? 300 : 100;
        addScore(pts, hero.x, hero.y - 36, '#38bdf8');
        g.fx('score');
        g.note?.(76, 0.06, 'square', 0.14);
      }
    },
    draw() {
      // Midnight industrial steel backdrop
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#070b18');
      bg.addColorStop(1, '#120b1d');
      c.fillStyle = bg;
      c.fillRect(0, 0, 960, 540);

      // Distant twilight city skyline & vertical steel scaffolding beams
      c.fillStyle = 'rgba(30,27,54,0.52)';
      const skyTowers = [[22,120,44],[78,185,52],[146,95,38],[776,140,48],[838,195,54],[902,110,44]];
      for (const [tx, th, tw] of skyTowers) {
        c.fillRect(tx, 540 - th, tw, th);
        c.fillStyle = 'rgba(253,224,71,0.12)';
        for (let wy = 14; wy < th - 14; wy += 18) {
          c.fillRect(tx + 8, 540 - th + wy, 6, 8);
          c.fillRect(tx + tw - 14, 540 - th + wy, 6, 8);
        }
        c.fillStyle = 'rgba(30,27,54,0.52)';
      }
      // Subtle vertical steel truss columns
      for (const cx of [92, 480, 868]) {
        c.fillStyle = 'rgba(255,255,255,0.03)';
        c.fillRect(cx - 8, 56, 16, 464);
        c.strokeStyle = 'rgba(225,29,72,0.09)';
        c.lineWidth = 1.4;
        c.strokeRect(cx - 8, 56, 16, 464);
      }

      const lay = layoutIndex();

      // Ladders
      for (const l of ladders) {
        c.strokeStyle = l.broken ? 'rgba(56,189,248,0.32)' : '#38bdf8';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(l.x - 10, l.topY); c.lineTo(l.x - 10, l.botY);
        c.moveTo(l.x + 10, l.topY); c.lineTo(l.x + 10, l.botY);
        c.stroke();
        for (let y = l.topY + 10; y < l.botY - 4; y += 13) {
          if (l.broken && Math.abs(y - (l.topY + l.botY) / 2) < 16) continue;
          c.beginPath(); c.moveTo(l.x - 10, y); c.lineTo(l.x + 10, y); c.stroke();
        }
      }

      // Red Riveted Steel I-Beam Girders
      for (let gi = 0; gi < girders.length; gi++) {
        const gd = girders[gi];
        c.save();
        c.strokeStyle = gd.conveyor ? '#7c3aed' : '#e11d48';
        c.lineWidth = 14;
        c.lineCap = 'butt';
        c.beginPath();
        c.moveTo(gd.x1, gd.y1 + 7);
        c.lineTo(gd.x2, gd.y2 + 7);
        c.stroke();

        // Top & bottom metallic flange highlight
        c.strokeStyle = gd.conveyor ? '#c4b5fd' : '#fda4af';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(gd.x1, gd.y1 + 1); c.lineTo(gd.x2, gd.y2 + 1);
        c.moveTo(gd.x1, gd.y1 + 13); c.lineTo(gd.x2, gd.y2 + 13);
        c.stroke();

        // Truss zig-zag & conveyor chevrons
        const steps = Math.floor((gd.x2 - gd.x1) / 24);
        c.strokeStyle = gd.conveyor ? '#fde047' : '#881337';
        c.lineWidth = 2;
        c.beginPath();
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps, t1 = (s + 1) / steps;
          const x0 = gd.x1 + (gd.x2 - gd.x1) * t0, y0 = gd.y1 + (gd.y2 - gd.y1) * t0;
          const x1 = gd.x1 + (gd.x2 - gd.x1) * t1, y1 = gd.y1 + (gd.y2 - gd.y1) * t1;
          c.moveTo(x0, y0 + 2); c.lineTo(x1, y1 + 12);
        }
        c.stroke();
        if (gd.conveyor) {
          const dir = gd.conveyor * convDir;
          c.fillStyle = '#fde047';
          for (let k = 0; k < 10; k++) {
            const cx = gd.x1 + acMod(k * 78 + time * 64 * dir, gd.x2 - gd.x1);
            c.fillRect(cx, gd.y1 + 5, 10, 4);
          }
        }
        c.restore();
      }

      // Rivets (Layout 2) — cover pulled gaps dark, glow remaining golden rivets
      for (const rv of rivets) {
        if (rv.pulled) {
          c.fillStyle = '#070b18';
          c.fillRect(rv.x - 16, rv.y - 1, 32, 16);
        } else {
          rr(c, rv.x - 13, rv.y - 2, 26, 16, 4, '#facc15', '#fef9c3', 2);
          c.fillStyle = '#854d0e';
          c.fillRect(rv.x - 5, rv.y + 4, 10, 4);
        }
      }

      // Oil Drum with animated flickering plasma fire
      if (oilDrum.x > 0) {
        const og = c.createRadialGradient(oilDrum.x, oilDrum.y - 20, 4, oilDrum.x, oilDrum.y - 20, 38);
        og.addColorStop(0, 'rgba(56,189,248,0.42)');
        og.addColorStop(1, 'rgba(56,189,248,0)');
        c.fillStyle = og;
        c.beginPath(); c.arc(oilDrum.x, oilDrum.y - 20, 38, 0, TAU); c.fill();
        rr(c, oilDrum.x - 16, oilDrum.y - 14, 32, 30, 4, '#1d4ed8', '#93c5fd', 1.6);
        txt(c, 'OIL', oilDrum.x, oilDrum.y + 2, 10, '#e0f2fe', 'center', 800);
        const fh = 14 + Math.sin(time * 18) * 5;
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.moveTo(oilDrum.x - 11, oilDrum.y - 14);
        c.quadraticCurveTo(oilDrum.x, oilDrum.y - 18 - fh, oilDrum.x + 11, oilDrum.y - 14);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.moveTo(oilDrum.x - 5, oilDrum.y - 14);
        c.quadraticCurveTo(oilDrum.x, oilDrum.y - 14 - fh * 0.65, oilDrum.x + 5, oilDrum.y - 14);
        c.fill();
      }

      // Hanging Golden Smash Hammers
      for (const hm of hammers) {
        if (hm.taken) continue;
        const bob = Math.sin(time * 5) * 3;
        c.save();
        c.translate(hm.x, hm.y + bob);
        c.shadowColor = '#fde047'; c.shadowBlur = 12;
        rr(c, -3, -2, 6, 20, 2, '#d97706');
        rr(c, -13, -12, 26, 12, 4, '#facc15', '#fef9c3', 1.8);
        c.restore();
      }

      // Rescue Princess / Pauline at summit with pulsing HELP! callout
      c.save();
      c.translate(goal.x, goal.y);
      const waveArm = Math.sin(time * 9) * 3;
      // Pink gown & golden flowing hair
      c.fillStyle = '#facc15';
      c.beginPath(); c.arc(0, -14, 10, 0, TAU); c.fill();
      c.fillRect(-10, -14, 20, 12);
      c.fillStyle = '#ec4899';
      c.beginPath(); c.moveTo(-11, 16); c.lineTo(11, 16); c.lineTo(7, -4); c.lineTo(-7, -4); c.closePath(); c.fill();
      c.strokeStyle = '#fbcfe8'; c.lineWidth = 1.4; c.stroke();
      // Face & crown
      c.beginPath(); c.arc(0, -12, 7, 0, TAU); c.fillStyle = '#fed7aa'; c.fill();
      c.fillStyle = '#0f172a'; c.fillRect(-3, -13, 2, 2.5); c.fillRect(1.5, -13, 2, 2.5);
      c.fillStyle = '#fde047';
      c.beginPath(); c.moveTo(-6, -19); c.lineTo(-4, -25); c.lineTo(0, -21); c.lineTo(4, -25); c.lineTo(6, -19); c.closePath(); c.fill();
      // Clean side HELP! speech bubble (zero top edge clip!)
      rr(c, 16, -24 + waveArm * 0.4, 52, 18, 6, 'rgba(236,72,153,0.9)', '#fbcfe8', 1.2);
      txt(c, 'HELP!', 42, -14 + waveArm * 0.4, 10, '#fff', 'center', 900);
      c.restore();

      // Expressive Boss Ape
      c.save();
      c.translate(ape.x, ape.y);
      const beat = Math.sin(time * 7.5) * 5;
      // Broad shoulders, muscular chest & fur rim
      rr(c, -35, -38, 70, 44, 16, '#7c2d12', '#c2410c', 2.2);
      rr(c, -22, -26, 44, 25, 10, '#fed7aa');
      c.strokeStyle = '#c2410c'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-14, -15); c.quadraticCurveTo(0, -10, 14, -15); c.stroke();
      // Muscular arms & fists (raised when hurling barrels!)
      const lArmY = ape.anim > 0 ? -44 : -24 + beat;
      const rArmY = ape.anim > 0 ? -44 : -24 - beat;
      rr(c, -48, lArmY, 17, 32, 8, '#7c2d12', '#9a3412', 1.5);
      rr(c, 31, rArmY, 17, 32, 8, '#7c2d12', '#9a3412', 1.5);
      c.beginPath(); c.arc(-40, lArmY + 30, 8, 0, TAU); c.arc(40, rArmY + 30, 8, 0, TAU); c.fillStyle = '#fed7aa'; c.fill();
      // Head, tufted crown, bushy brow, fierce eyes & roaring mouth
      c.beginPath(); c.arc(0, -45, 20, 0, TAU); c.fillStyle = '#7c2d12'; c.fill();
      c.beginPath(); c.ellipse(0, -39, 15, 11, 0, 0, TAU); c.fillStyle = '#fed7aa'; c.fill();
      // Brow ridge & red eyes
      rr(c, -13, -53, 26, 6, 3, '#431407');
      c.fillStyle = '#fff'; c.fillRect(-9, -49, 6, 5); c.fillRect(3, -49, 6, 5);
      c.fillStyle = '#ef4444'; c.fillRect(-7, -48, 3, 3); c.fillRect(5, -48, 3, 3);
      // Mouth (roars when throwing!)
      rr(c, -8, -37, 16, ape.anim > 0 ? 7 : 4, 2, '#431407');
      if (ape.anim > 0) {
        c.fillStyle = '#fff';
        c.fillRect(-6, -37, 3, 2.5); c.fillRect(3, -37, 3, 2.5);
      }
      // Barrel stack beside ape on Layout 0
      if (lay === 0) {
        for (let k = 0; k < 2; k++) {
          rr(c, -76, -22 - k * 24, 26, 22, 5, '#b45309', '#fbbf24', 1.5);
          c.fillStyle = '#78350f';
          c.fillRect(-74, -14 - k * 24, 22, 3);
        }
      }
      c.restore();

      // Barrels & Hazards
      for (const b of barrels) {
        c.save();
        c.translate(b.x, b.y);
        if (b.kind === 'oak' || b.kind === 'blue') {
          c.rotate(b.ang);
          const col = b.kind === 'blue' ? '#2563eb' : '#b45309';
          const band = b.kind === 'blue' ? '#7dd3fc' : '#facc15';
          c.beginPath(); c.arc(0, 0, b.r, 0, TAU);
          c.fillStyle = col; c.fill();
          c.strokeStyle = band; c.lineWidth = 2.4; c.stroke();
          c.beginPath(); c.moveTo(-b.r + 3, 0); c.lineTo(b.r - 3, 0); c.moveTo(0, -b.r + 3); c.lineTo(0, b.r - 3); c.stroke();
        } else if (b.kind === 'pan') {
          rr(c, -15, -7, 30, 14, 4, '#94a3b8', '#f8fafc', 1.4);
          c.fillStyle = '#fb923c'; c.fillRect(-10, -11, 20, 5);
        } else if (b.kind === 'fire') {
          const fl = Math.sin(time * 22 + b.x) * 3;
          c.shadowColor = '#38bdf8'; c.shadowBlur = 10;
          c.fillStyle = '#fb923c';
          c.beginPath(); c.arc(0, 2, 11, 0, TAU); c.fill();
          c.fillStyle = '#fde047';
          c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, -14 + fl); c.lineTo(9, 0); c.fill();
          c.fillStyle = '#0f172a'; c.fillRect(-5, -1, 3, 4); c.fillRect(2, -1, 3, 4);
        }
        c.restore();
      }

      // Jumper Hero
      if (deadTimer <= 0 || Math.floor(time * 16) % 2 === 0) {
        c.save();
        c.translate(hero.x, hero.y);
        const leg = hero.onGround || hero.climbing ? Math.sin(hero.walkAnim) * 4 : 5;
        // Boots & Overalls
        c.fillStyle = '#78350f';
        c.fillRect(-8 + leg * 0.5, -6, 7, 6);
        c.fillRect(1 - leg * 0.5, -6, 7, 6);
        rr(c, -9, -20, 18, 15, 4, '#2563eb', '#93c5fd', 1.2);
        // Gold overall buttons
        c.fillStyle = '#fde047'; c.fillRect(-5, -17, 2.5, 2.5); c.fillRect(2.5, -17, 2.5, 2.5);
        // Red shirt & cap
        rr(c, -10, -25, 20, 8, 3, '#ef4444');
        c.beginPath(); c.arc(0, -30, 8, 0, TAU); c.fillStyle = '#fed7aa'; c.fill();
        rr(c, -9, -39, 18, 7, 3, '#ef4444');
        c.fillStyle = '#ef4444'; c.fillRect(hero.dir > 0 ? 4 : -13, -35, 9, 3);
        c.fillStyle = '#0f172a'; c.fillRect(hero.dir > 0 ? 2 : -5, -32, 3, 3);
        // Iconic mustache!
        c.fillStyle = '#431407'; c.fillRect(hero.dir > 0 ? 1 : -7, -28, 6, 2.5);

        // Swinging Smash Hammer
        if (hero.hammerT > 0) {
          const swingDown = Math.sin(time * 20) > 0;
          c.save();
          c.shadowColor = '#fde047'; c.shadowBlur = 14;
          if (swingDown) {
            rr(c, hero.dir > 0 ? 6 : -26, -17, 20, 5, 2, '#d97706');
            rr(c, hero.dir > 0 ? 20 : -34, -26, 14, 24, 4, '#facc15', '#fef9c3', 1.8);
          } else {
            rr(c, -2.5, -52, 5, 22, 2, '#d97706');
            rr(c, -14, -62, 28, 14, 4, '#facc15', '#fef9c3', 1.8);
          }
          c.restore();
        }
        c.restore();
      }

      // Top Arcade HUD
      const layoutNames = ['BARRELS', 'CONVEYORS', 'RIVETS'];
      const heightTags = ['25m', '50m', '100m'];
      hud.pill(18, 10, 210, 28, `${heightTags[lay]} · STAGE ${stageNum} ${layoutNames[lay]}`, '#e11d48');
      hud.pill(240, 10, 148, 28, `BONUS ${bonus}`, '#fde047');
      if (hero.hammerT > 0) {
        hud.pill(400, 10, 160, 28, `HAMMER ${hero.hammerT.toFixed(1)}s`, '#facc15');
      } else if (lay === 2) {
        const left = rivets.filter(r => !r.pulled).length;
        hud.pill(400, 10, 148, 28, `RIVETS LEFT ${left}`, '#38bdf8');
      }
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawHeart(c, 922 - i * 26, 24, 9, '#fb7185', i >= lives);
      }

      drawIntroTag(c, `${heightTags[lay]} · ${layoutNames[lay]}`, lay === 2 ? 'PULL ALL 8 GOLDEN RIVETS!' : 'HOW HIGH CAN YOU GET?', introT, 1.4, '#e11d48', 292);
      if (clearTimer > 0) {
        hud.banner(`STAGE ${stageNum} CLEARED!`, `+${bonus} Bonus Points!`, Math.min(1, clearTimer * 1.5), '#fde047');
      }
      drawScanlines(c, 0.035);
    }
  };
}

registerGame({
  id: 'kong',
  title: 'Girder Climb',
  cat: 'Arcade',
  counterpart: 'Donkey Kong',
  create: createKong,
  description: 'Scale slanted red steel girders, climb ladders, leap rolling barrels, grab the Smash Hammer, and conquer 3 rotating arcade tower layouts.',
  guide: '← → / A D|Run,↑ ↓ / W S|Climb ladders,Space|Jump,Drag / Click|Steer, climb & jump',
  modes: ['4-Stage Arcade', 'Endless Tower'],
  modeDetails: [
    'Beat Barrels, Conveyor Beams, Rivets, and the Turbo Summit to conquer the 4-stage arcade run.',
    'Loop endlessly through all 3 tower layouts with escalating speed and hazards!'
  ],
  mastery: [
    'Jump over barrels for +100 bonuses (+300 for doubles), grab the Smash Hammer to clear flames, and watch out for pulled rivet gaps!',
    'Jump cleanly over 3 barrels in one stage',
    'Smash 2 hazards with the Smash Hammer',
    'Clear all 3 distinct tower layouts (Barrels, Conveyors & Rivets)'
  ],
  playTips: 'Blue barrels are far more likely to drop straight down ladders, so never linger directly underneath a ladder when one rolls overhead. In the Rivets layout, pulling a rivet opens a gap that also blocks patrol flames!',
  aliases: 'donkey kong barrels girder ladder hammer jumper gorilla arcade classic 1981',
  soundBank: 10,
  controller: ['Space'],
  cover(h) {
    h.sky('#090b1a', '#160d26', '#210c1b');
    // Slanted riveted crimson girders with steel zig-zag trusses
    for (const [x1, y1, x2, y2] of [[20,285,580,268],[20,192,550,214],[60,118,580,98]]) {
      h.line(x1, y1, x2, y2, '#e11d48', 18);
      h.line(x1, y1 - 8, x2, y2 - 8, '#fda4af', 2);
      h.line(x1, y1 + 8, x2, y2 + 8, '#fda4af', 2);
    }
    // Cyan ladders
    for (const [lx, y1, y2] of [[475,204,274],[145,114,198],[420,25,104]]) {
      h.line(lx - 12, y1, lx - 12, y2, '#38bdf8', 4);
      h.line(lx + 12, y1, lx + 12, y2, '#38bdf8', 4);
      for (let y = y1 + 14; y < y2; y += 16) h.line(lx - 12, y, lx + 12, y, '#38bdf8', 3);
    }
    // Expressive Boss Ape hoisting a barrel at top-left
    h.glow(165, 72, 92, '#f9731644');
    h.rr(h.c, 118, 46, 94, 58, 22, '#7c2d12', '#ea580c', 2.5);
    h.rr(h.c, 134, 62, 62, 32, 12, '#fed7aa');
    h.rr(h.c, 96, 52 + h.float * 5, 22, 42, 9, '#7c2d12');
    h.rr(h.c, 212, 32 - h.float * 5, 22, 42, 9, '#7c2d12');
    h.dot(165, 34, 26, '#7c2d12');
    h.ell(165, 42, 18, 12, '#fed7aa');
    h.rr(h.c, 148, 22, 34, 7, 3, '#431407');
    h.dot(156, 31, 4, '#ef4444'); h.dot(174, 31, 4, '#ef4444');
    // Rolling & blue flame barrels
    for (const [bx, by, col] of [[285,104,'#b45309'],[385,198,'#2563eb'],[240,264,'#b45309']]) {
      h.dot(bx, by, 18, col);
      h.dot(bx, by, 12, col === '#2563eb' ? '#60a5fa' : '#f59e0b');
      h.line(bx - 13, by, bx + 13, by, '#fef08a', 2.5);
    }
    // Golden Smash Hammer glow
    h.glow(470, 146 + h.float * 5, 48, '#fde04777');
    h.rr(h.c, 466, 146 + h.float * 5, 8, 28, 3, '#b45309');
    h.rr(h.c, 450, 130 + h.float * 5, 40, 18, 5, '#facc15', '#fef9c3', 2);
    // Hero mid-leap
    h.glow(300, 232 + h.float * 6, 48, '#38bdf855');
    h.rr(h.c, 286, 222 + h.float * 6, 28, 26, 6, '#2563eb', '#93c5fd', 1.8);
    h.dot(300, 212 + h.float * 6, 12, '#fed7aa');
    h.rr(h.c, 286, 198 + h.float * 6, 28, 10, 4, '#ef4444');
    h.rect(296, 215 + h.float * 6, 10, 4, '#431407');
  }
});

// ============================================================================
// 5. TUNNEL PUMP (Dig Dug)
// ============================================================================
function createDigDug(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const deepCore = g.mode === 1;

  const COLS = 18, ROWS = 12, CELL = 40;
  const OX = 120, OY = 50; // 720x480 underground

  const STRATA = [
    { top: '#d97706', base: '#b45309', speck: '#fbbf24' }, // 0..2 Amber
    { top: '#c2410c', base: '#9a3412', speck: '#fb923c' }, // 3..5 Rust
    { top: '#991b1b', base: '#7f1d1d', speck: '#f87171' }, // 6..8 Crimson
    { top: '#312e81', base: '#1e1b4b', speck: '#818cf8' }  // 9..11 Obsidian
  ];

  const cxOf = col => OX + (col + 0.5) * CELL;
  const cyOf = row => OY + (row + 0.5) * CELL;

  let score = 0, lives = 3, stage = 1, over = false, time = 0;
  let clearTimer = 0, deadTimer = 0, invuln = 0;
  let totalPopped = 0, bouldersDropped = 0;

  let soil = [];
  let rocks = [];
  let foes = [];
  let veg = null;
  let flames = [];

  const hero = {
    x: cxOf(8), y: cyOf(5), dirX: 1, dirY: 0,
    pumpLen: 0, pumpHook: null, pumpHoldT: 0, walkAnim: 0
  };

  let ptrDown = false, ptrX = 480, ptrY = 270;

  function carve(col, row, awardPts = false) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
    if (soil[row][col] === 1) {
      soil[row][col] = 0;
      if (awardPts) addScore(10);
      return true;
    }
    return false;
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
  }

  function buildStage() {
    soil = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
    rocks = [];
    foes = [];
    flames = [];
    veg = null;
    bouldersDropped = 0;

    // Carve surface shaft down to hero center chamber
    for (let r = 0; r <= 5; r++) soil[r][8] = 0;
    soil[5][7] = 0; soil[5][8] = 0; soil[5][9] = 0;

    // Carve enemy pockets & spawn Pookas + Fygars
    const pockets = [
      { c0: 2, c1: 5, r0: 2, r1: 2, kind: 'pooka' },
      { c0: 12, c1: 15, r0: 2, r1: 2, kind: 'fygar' },
      { c0: 2, c1: 2, r0: 7, r1: 10, kind: 'pooka' },
      { c0: 12, c1: 15, r0: 8, r1: 8, kind: 'fygar' },
      { c0: 6, c1: 10, r0: 10, r1: 10, kind: deepCore || stage >= 2 ? 'fygar' : 'pooka' }
    ];
    const numPockets = Math.min(pockets.length, (deepCore ? 4 : 3) + Math.floor(stage / 2));
    for (let i = 0; i < numPockets; i++) {
      const p = pockets[i];
      for (let r = p.r0; r <= p.r1; r++) for (let col = p.c0; col <= p.c1; col++) soil[r][col] = 0;
      const sc = Math.floor((p.c0 + p.c1) / 2);
      const sr = Math.floor((p.r0 + p.r1) / 2);
      foes.push({
        kind: p.kind, x: cxOf(sc), y: cyOf(sr),
        dirX: p.c1 > p.c0 ? 1 : 0, dirY: p.r1 > p.r0 ? 1 : 0,
        inflate: 0, deflateT: 0, ghost: false, ghostT: rand(4, 8),
        fireT: rand(2.5, 5.5), charging: 0, alive: true, crushed: false,
        speed: (deepCore ? 98 : 82) + stage * 8
      });
    }

    // Place 4 undermined boulders in solid dirt above chambers
    const rockCoords = [[3, 1], [13, 1], [5, 6], [14, 5]];
    for (const [rc, rrIdx] of rockCoords) {
      if (soil[rrIdx][rc] === 1 && soil[rrIdx + 1]?.[rc] === 1) {
        rocks.push({
          col: rc, row: rrIdx, x: cxOf(rc), y: cyOf(rrIdx),
          state: 'idle', timer: 0, vy: 0, startY: cyOf(rrIdx), kills: 0
        });
      }
    }

    hero.x = cxOf(8); hero.y = cyOf(5);
    hero.dirX = 1; hero.dirY = 0;
    hero.pumpLen = 0; hero.pumpHook = null;
    invuln = 1.4;
  }

  function triggerPump() {
    if (over || deadTimer > 0 || clearTimer > 0) return;
    if (hero.pumpHook && hero.pumpHook.alive) {
      pumpTarget(hero.pumpHook);
      return;
    }
    hero.pumpLen = 108;
    hero.pumpHoldT = 0.22;
    g.fx('shoot');
    g.note?.(62, 0.05, 'triangle', 0.14);
  }

  function pumpTarget(f) {
    f.inflate++;
    f.deflateT = 0.92;
    f.ghost = false;
    f.charging = 0;
    g.fx('tap');
    g.note?.(58 + f.inflate * 6, 0.06, 'square', 0.16);
    if (f.inflate >= 4) {
      f.alive = false;
      hero.pumpHook = null;
      hero.pumpLen = 0;
      const depthBand = Math.min(3, Math.floor((f.y - OY) / (3 * CELL)));
      let pts = [200, 300, 400, 500][depthBand];
      if (f.kind === 'fygar' && hero.dirX !== 0) pts *= 2; // Authentic horizontal Fygar bonus!
      addScore(pts, f.x, f.y, f.kind === 'fygar' ? '#4ade80' : '#fb7185');
      g.fx('boom');
      g.shake(5);
      g.burst(f.x, f.y, f.kind === 'fygar' ? '#4ade80' : '#ef4444', 20);
      g.ring?.(f.x, f.y, '#fde047', 42);
      totalPopped++;
      if (totalPopped >= 3) g.medal(0);
    }
  }

  function killHero() {
    if (invuln > 0 || deadTimer > 0 || clearTimer > 0 || over) return;
    lives--;
    deadTimer = 1.1;
    hero.pumpHook = null;
    hero.pumpLen = 0;
    g.fx('boom');
    g.shake(9);
    g.flash?.('#f43f5e', 0.3);
    g.burst(hero.x, hero.y, '#38bdf8', 24);
    if (lives <= 0) {
      over = true;
      g.over('CAVE COLLAPSE', `Stage ${stage} · ${totalPopped} Foes Popped`);
    }
  }

  function tileFreeForFoe(col, row) {
    return col >= 0 && col < COLS && row >= 0 && row < ROWS && soil[row][col] === 0;
  }

  buildStage();

  return {
    key(code) {
      if (code === 'Space' || code === 'Enter' || code === 'KeyZ') triggerPump();
    },
    pointer(type, x, y, btn) {
      if (type === 'down') {
        ptrDown = true; ptrX = x; ptrY = y;
        // Click near an enemy or right-click triggers pump immediately
        const hitFoe = foes.find(f => f.alive && dist(x, y, f.x, f.y) < 38);
        if (btn === 2 || hitFoe || dist(x, y, hero.x, hero.y) < 34) {
          if (hitFoe) {
            const dx = hitFoe.x - hero.x, dy = hitFoe.y - hero.y;
            if (Math.abs(dx) > Math.abs(dy)) { hero.dirX = Math.sign(dx); hero.dirY = 0; }
            else { hero.dirX = 0; hero.dirY = Math.sign(dy); }
          }
          triggerPump();
        }
      } else if (type === 'move') {
        ptrX = x; ptrY = y;
      } else if (type === 'up') {
        ptrDown = false;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;

      if (clearTimer > 0) {
        clearTimer -= dt;
        if (clearTimer <= 0) {
          if (stage >= 3) g.medal(2);
          stage++;
          buildStage();
        }
        return;
      }
      if (deadTimer > 0) {
        deadTimer -= dt;
        if (deadTimer <= 0) {
          hero.x = cxOf(8); hero.y = cyOf(5); invuln = 2.0;
          flames = [];
        }
        return;
      }
      if (invuln > 0) invuln -= dt;

      // Movement Input
      let ix = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      let iy = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (ptrDown && !ix && !iy) {
        const dx = ptrX - hero.x, dy = ptrY - hero.y;
        if (Math.hypot(dx, dy) > 16) {
          if (Math.abs(dx) > Math.abs(dy)) ix = Math.sign(dx);
          else iy = Math.sign(dy);
        }
      }
      if (ix !== 0 && iy !== 0) iy = 0; // crisp 4-way tunnel digging

      // Auto-pump if holding Space while hooked
      if (hero.pumpHook && hero.pumpHook.alive) {
        if (ix !== 0 || iy !== 0) {
          hero.pumpHook = null;
          hero.pumpLen = 0;
        } else if (g.down('Space') || ptrDown) {
          hero.pumpHoldT -= dt;
          if (hero.pumpHoldT <= 0) {
            hero.pumpHoldT = 0.24;
            pumpTarget(hero.pumpHook);
          }
        }
      } else if (hero.pumpLen > 0) {
        hero.pumpHoldT -= dt;
        if (hero.pumpHoldT <= 0) hero.pumpLen = 0;
      }

      // Move Hero with smooth lane alignment
      if ((ix !== 0 || iy !== 0) && hero.pumpLen <= 0) {
        hero.dirX = ix; hero.dirY = iy;
        hero.walkAnim += dt * 13;
        const spd = 148;
        let nx = hero.x + ix * spd * dt;
        let ny = hero.y + iy * spd * dt;
        // Corner assist toward nearest cell centerline on perpendicular axis
        if (ix !== 0) {
          const nearRow = clamp(Math.round((hero.y - OY) / CELL - 0.5), 0, ROWS - 1);
          const targetY = cyOf(nearRow);
          ny += clamp((targetY - ny) * 14, -180, 180) * dt;
        } else {
          const nearCol = clamp(Math.round((hero.x - OX) / CELL - 0.5), 0, COLS - 1);
          const targetX = cxOf(nearCol);
          nx += clamp((targetX - nx) * 14, -180, 180) * dt;
        }
        nx = clamp(nx, OX + 20, OX + COLS * CELL - 20);
        ny = clamp(ny, OY + 20, OY + ROWS * CELL - 20);

        // Don't walk straight into idle/wobbling boulders
        let blocked = false;
        for (const rk of rocks) {
          if (rk.state !== 'broken' && dist(nx, ny, rk.x, rk.y) < 30) { blocked = true; break; }
        }
        if (!blocked) {
          hero.x = nx; hero.y = ny;
          const hc = clamp(Math.floor((hero.x - OX) / CELL), 0, COLS - 1);
          const hr = clamp(Math.floor((hero.y - OY) / CELL), 0, ROWS - 1);
          if (carve(hc, hr, true)) {
            g.burst(hero.x, hero.y, '#d97706', 3);
          }
        }
      }

      // Check Harpoon Hose Hit
      if (hero.pumpLen > 0 && !hero.pumpHook) {
        for (let step = 18; step <= hero.pumpLen; step += 12) {
          const px = hero.x + hero.dirX * step;
          const py = hero.y + hero.dirY * step;
          const pc = Math.floor((px - OX) / CELL), pr = Math.floor((py - OY) / CELL);
          if (pc < 0 || pc >= COLS || pr < 0 || pr >= ROWS) { hero.pumpLen = step; break; }
          let hit = null;
          for (const f of foes) {
            if (f.alive && dist(px, py, f.x, f.y) < 22) { hit = f; break; }
          }
          if (hit) {
            hero.pumpHook = hit;
            hero.pumpLen = step;
            hero.pumpHoldT = 0.25;
            pumpTarget(hit);
            break;
          }
          if (soil[pr][pc] === 1 && step > 36) { hero.pumpLen = step; break; }
        }
      }

      // Bonus Vegetable pickup
      if (veg) {
        veg.t -= dt;
        if (dist(hero.x, hero.y, veg.x, veg.y) < 26) {
          addScore(veg.pts, veg.x, veg.y, '#4ade80');
          g.fx('clear');
          g.burst(veg.x, veg.y, '#4ade80', 18);
          veg = null;
        } else if (veg.t <= 0) veg = null;
      }

      // Update Boulders (undermine -> wobble -> fall -> multi-crush!)
      for (const rk of rocks) {
        if (rk.state === 'broken') continue;
        if (rk.state === 'idle') {
          if (rk.row + 1 < ROWS && soil[rk.row + 1][rk.col] === 0) {
            rk.state = 'wobble';
            rk.timer = 0.68;
            g.note?.(44, 0.1, 'sawtooth', 0.12);
          }
        } else if (rk.state === 'wobble') {
          rk.timer -= dt;
          if (rk.timer <= 0) {
            rk.state = 'fall';
            rk.vy = 120;
            soil[rk.row][rk.col] = 0;
          }
        } else if (rk.state === 'fall') {
          rk.vy = Math.min(480, rk.vy + 780 * dt);
          rk.y += rk.vy * dt;
          const rCur = clamp(Math.floor((rk.y - OY) / CELL), 0, ROWS - 1);
          soil[rCur][rk.col] = 0;

          // Crush enemies in boulder column!
          for (const f of foes) {
            if (f.alive && !f.crushed && Math.abs(f.x - rk.x) < 24 && Math.abs(f.y - rk.y) < 24) {
              f.crushed = true;
              f.alive = false;
              rk.kills++;
              g.fx('hit');
              g.burst(f.x, f.y, '#fbbf24', 16);
            }
          }
          // Crush careless player
          if (dist(hero.x, hero.y, rk.x, rk.y) < 22) killHero();

          // Land on solid dirt below after falling > 1 tile, or bottom
          const nextRow = Math.floor((rk.y + 20 - OY) / CELL);
          if (nextRow >= ROWS || (rk.y > rk.startY + CELL * 1.15 && soil[nextRow][rk.col] === 1)) {
            rk.state = 'broken';
            bouldersDropped++;
            g.fx('boom');
            g.shake(8);
            g.burst(rk.x, rk.y, '#94a3b8', 22);
            if (rk.kills > 0) {
              const table = [0, 1000, 2500, 4000, 6000];
              const bonusPts = table[Math.min(4, rk.kills)];
              addScore(bonusPts, rk.x, rk.y - 14, '#fde047');
              g.ring?.(rk.x, rk.y, '#fde047', 60);
              g.medal(1);
              if (rk.kills >= 2) g.medal(2);
            }
            if (bouldersDropped === 2 && !veg) {
              const names = ['CARROT', 'TURNIP', 'EGGPLANT', 'PINEAPPLE'];
              veg = {
                x: cxOf(8), y: cyOf(5),
                name: names[(stage - 1) % names.length],
                pts: 400 + stage * 200,
                t: 11
              };
              g.popup(veg.x, veg.y - 20, `${veg.name}!`, '#4ade80');
            }
          }
        }
      }

      // Update Flames
      for (let i = flames.length - 1; i >= 0; i--) {
        const fl = flames[i];
        fl.t -= dt;
        if (fl.t <= 0) { flames.splice(i, 1); continue; }
        const reach = fl.len * Math.min(1, (0.55 - fl.t) * 6);
        const minX = Math.min(fl.x, fl.x + fl.dir * reach);
        const maxX = Math.max(fl.x, fl.x + fl.dir * reach);
        if (hero.x >= minX - 10 && hero.x <= maxX + 10 && Math.abs(hero.y - fl.y) < 18) {
          killHero();
        }
      }

      // Update Foes
      const aliveFoes = foes.filter(f => f.alive);
      if (aliveFoes.length === 0) {
        addScore(300 + stage * 100, 480, 240, '#fde047');
        g.fx('clear');
        g.ring?.(480, 270, '#fde047', 140);
        clearTimer = 1.45;
        return;
      }

      for (const f of aliveFoes) {
        if (f.inflate > 0) {
          f.deflateT -= dt;
          if (f.deflateT <= 0) {
            f.inflate--;
            f.deflateT = 0.85;
            if (f.inflate === 0 && hero.pumpHook === f) { hero.pumpHook = null; hero.pumpLen = 0; }
          }
          continue;
        }

        // Fygar fire breath
        if (f.kind === 'fygar' && !f.ghost) {
          if (f.charging > 0) {
            f.charging -= dt;
            if (f.charging <= 0) {
              const fdir = hero.x >= f.x ? 1 : -1;
              flames.push({ x: f.x + fdir * 16, y: f.y, dir: fdir, len: 96, t: 0.55 });
              g.fx('shoot');
            }
            continue;
          }
          f.fireT -= dt;
          if (f.fireT <= 0 && Math.abs(f.y - hero.y) < 42 && Math.abs(f.x - hero.x) < 170) {
            f.charging = 0.55;
            f.fireT = rand(3.5, 6.2);
            continue;
          }
        }

        // Ghost phase through dirt timer
        f.ghostT -= dt;
        if (!f.ghost && f.ghostT <= 0) {
          f.ghost = true;
          f.ghostT = rand(3.2, 5.2);
        }

        if (f.ghost) {
          const ang = Math.atan2(hero.y - f.y, hero.x - f.x);
          f.x += Math.cos(ang) * f.speed * 0.72 * dt;
          f.y += Math.sin(ang) * f.speed * 0.72 * dt;
          const fc = clamp(Math.floor((f.x - OX) / CELL), 0, COLS - 1);
          const fr = clamp(Math.floor((f.y - OY) / CELL), 0, ROWS - 1);
          if (f.ghostT <= 0 && soil[fr][fc] === 0 && dist(f.x, f.y, cxOf(fc), cyOf(fr)) < 10) {
            f.ghost = false;
            f.ghostT = rand(5, 9);
            f.x = cxOf(fc); f.y = cyOf(fr);
          }
        } else {
          // Tunnel patrol / chase toward hero at cell intersections
          const fc = clamp(Math.floor((f.x - OX) / CELL), 0, COLS - 1);
          const fr = clamp(Math.floor((f.y - OY) / CELL), 0, ROWS - 1);
          const atCenter = dist(f.x, f.y, cxOf(fc), cyOf(fr)) < 4;
          if (atCenter) {
            const dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => tileFreeForFoe(fc + dx, fr + dy));
            if (dirs.length) {
              const noRev = dirs.filter(([dx, dy]) => !(dx === -f.dirX && dy === -f.dirY));
              const pool = noRev.length ? noRev : dirs;
              // Chase hero 65% of intersections
              if (gameRoll() < 0.65) {
                pool.sort((a, b) => dist(cxOf(fc + a[0]), cyOf(fr + a[1]), hero.x, hero.y) - dist(cxOf(fc + b[0]), cyOf(fr + b[1]), hero.x, hero.y));
                f.dirX = pool[0][0]; f.dirY = pool[0][1];
              } else {
                const chosen = pick(pool);
                f.dirX = chosen[0]; f.dirY = chosen[1];
              }
            }
          }
          const nx = f.x + f.dirX * f.speed * dt;
          const ny = f.y + f.dirY * f.speed * dt;
          const nc = clamp(Math.floor((nx + f.dirX * 16 - OX) / CELL), 0, COLS - 1);
          const nr = clamp(Math.floor((ny + f.dirY * 16 - OY) / CELL), 0, ROWS - 1);
          if (tileFreeForFoe(nc, nr)) {
            f.x = nx; f.y = ny;
          } else {
            f.dirX = -f.dirX; f.dirY = -f.dirY;
          }
        }

        if (dist(f.x, f.y, hero.x, hero.y) < 21) {
          killHero();
          return;
        }
      }
    },
    draw() {
      // Cabinet frame & bright arcade surface sky
      c.fillStyle = '#090b12';
      c.fillRect(0, 0, 960, 540);

      const skyG = c.createLinearGradient(0, 0, 0, OY);
      skyG.addColorStop(0, '#0284c7');
      skyG.addColorStop(1, '#38bdf8');
      c.fillStyle = skyG;
      c.fillRect(OX, 0, COLS * CELL, OY);
      // Grass trim
      c.fillStyle = '#22c55e';
      c.fillRect(OX, OY - 7, COLS * CELL, 7);

      // Dark excavated cavern background
      c.fillStyle = '#0b0a10';
      c.fillRect(OX, OY, COLS * CELL, ROWS * CELL);

      // Layered Soil Strata (Amber -> Rust -> Crimson -> Obsidian)
      for (let r = 0; r < ROWS; r++) {
        const band = STRATA[Math.floor(r / 3)];
        for (let col = 0; col < COLS; col++) {
          if (!soil[r][col]) continue;
          const tx = OX + col * CELL, ty = OY + r * CELL;
          c.fillStyle = r % 3 === 0 ? band.top : band.base;
          c.fillRect(tx, ty, CELL + 0.4, CELL + 0.4);
          // Mineral pebbles deterministic per cell
          c.fillStyle = band.speck + '44';
          const seed = (r * 31 + col * 17) % 11;
          c.fillRect(tx + 5 + seed * 2, ty + 8 + (seed % 4) * 5, 5, 4);
          c.fillRect(tx + 24 - seed, ty + 26 - (seed % 3) * 4, 4, 3);
        }
      }

      // Bonus Vegetable
      if (veg) {
        c.save();
        c.translate(veg.x, veg.y + Math.sin(time * 7) * 3);
        c.shadowColor = '#4ade80'; c.shadowBlur = 12;
        c.fillStyle = '#22c55e'; c.fillRect(-5, -14, 10, 7);
        c.beginPath(); c.moveTo(-9, -7); c.lineTo(9, -7); c.lineTo(0, 14); c.closePath();
        c.fillStyle = '#fb923c'; c.fill();
        c.restore();
      }

      // Boulders
      for (const rk of rocks) {
        if (rk.state === 'broken') continue;
        const wob = rk.state === 'wobble' ? Math.sin(time * 48) * 3.5 : 0;
        c.save();
        c.translate(rk.x + wob, rk.y);
        c.beginPath(); c.arc(0, 0, 17, 0, TAU);
        c.fillStyle = '#64748b'; c.fill();
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.stroke();
        // Cracks
        c.strokeStyle = '#1e293b'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-7, -8); c.lineTo(1, 0); c.lineTo(8, -4); c.moveTo(1, 0); c.lineTo(-4, 9); c.stroke();
        c.restore();
      }

      // Fygar Fire Jets
      for (const fl of flames) {
        const reach = fl.len * Math.min(1, (0.55 - fl.t) * 6);
        const fg = c.createLinearGradient(fl.x, fl.y, fl.x + fl.dir * reach, fl.y);
        fg.addColorStop(0, '#fef08a');
        fg.addColorStop(0.5, '#f97316');
        fg.addColorStop(1, '#ef4444');
        c.fillStyle = fg;
        c.beginPath();
        c.ellipse(fl.x + fl.dir * reach / 2, fl.y, Math.max(8, reach / 2), 11 + Math.sin(time * 40) * 3, 0, 0, TAU);
        c.fill();
      }

      // Harpoon Pump Cable
      if (hero.pumpLen > 0) {
        c.save();
        c.strokeStyle = '#e0f2fe';
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(hero.x, hero.y);
        const ex = hero.pumpHook ? hero.pumpHook.x : hero.x + hero.dirX * hero.pumpLen;
        const ey = hero.pumpHook ? hero.pumpHook.y : hero.y + hero.dirY * hero.pumpLen;
        c.lineTo(ex, ey);
        c.stroke();
        c.fillStyle = '#fde047';
        c.beginPath(); c.arc(ex, ey, 5, 0, TAU); c.fill();
        c.restore();
      }

      // Foes (Pookas & Fygars with inflation!)
      for (const f of foes) {
        if (!f.alive) continue;
        c.save();
        c.translate(f.x, f.y);
        const sc = 1 + f.inflate * 0.24;
        c.scale(sc, sc);
        if (f.ghost) {
          c.globalAlpha = 0.62;
          c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = '#e2e8f0'; c.fill();
          c.fillStyle = '#0f172a'; c.fillRect(-6, -4, 4, 5); c.fillRect(2, -4, 4, 5);
        } else if (f.kind === 'pooka') {
          c.beginPath(); c.arc(0, 0, 14, 0, TAU);
          c.fillStyle = f.inflate >= 3 ? '#f43f5e' : '#ef4444'; c.fill();
          // Iconic yellow goggles
          rr(c, -11, -7, 22, 9, 4, '#facc15', '#854d0e', 1.2);
          c.fillStyle = '#0f172a'; c.fillRect(-7, -5, 5, 5); c.fillRect(2, -5, 5, 5);
        } else {
          // Armored green Fygar dragon
          const blink = f.charging > 0 && Math.floor(time * 18) % 2 === 0;
          c.beginPath(); c.ellipse(0, 1, 15, 13, 0, 0, TAU);
          c.fillStyle = blink ? '#f97316' : (f.inflate >= 3 ? '#ef4444' : '#22c55e'); c.fill();
          // Wings & snout
          c.fillStyle = '#ef4444';
          c.beginPath(); c.moveTo(-4, -10); c.lineTo(-14, -17); c.lineTo(-10, -4); c.fill();
          c.fillStyle = '#fde047'; c.fillRect(3, -6, 5, 5);
          c.fillStyle = '#0f172a'; c.fillRect(5, -5, 2.5, 3);
        }
        c.restore();
      }

      // Hero Digger
      if (deadTimer <= 0 && (invuln <= 0 || Math.floor(time * 16) % 2 === 0)) {
        c.save();
        c.translate(hero.x, hero.y);
        c.beginPath(); c.arc(0, 0, 14, 0, TAU);
        c.fillStyle = '#f8fafc'; c.fill();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 2.4; c.stroke();
        // Blue helmet visor facing travel direction
        const vx = hero.dirX * 5, vy = hero.dirY * 5;
        rr(c, vx - 7, vy - 5, 14, 10, 4, '#0284c7', '#7dd3fc', 1.2);
        c.fillStyle = '#fde047';
        c.fillRect(vx - 3, vy - 2, 6, 4);
        c.restore();
      }

      rr(c, OX, 0, COLS * CELL, OY + ROWS * CELL, 4, null, 'rgba(251,191,36,0.35)', 2);

      // Top HUD on Sky Strip
      hud.pill(132, 9, 134, 28, `STAGE ${stage}`, '#fde047');
      hud.pill(278, 9, 154, 28, deepCore ? 'DEEP CORE' : 'SUBTERRANEAN', '#fb923c');
      hud.pill(444, 9, 148, 28, `FOES ${foes.filter(f => f.alive).length}`, '#4ade80');
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawHeart(c, 824 - i * 24, 23, 8.5, '#fb7185', i >= lives);
      }

      if (clearTimer > 0) {
        hud.banner(`STAGE ${stage} CLEARED!`, 'Digging Deeper Underground...', Math.min(1, clearTimer * 1.6), '#fde047');
      }
    }
  };
}

registerGame({
  id: 'digdug',
  title: 'Tunnel Pump',
  cat: 'Arcade',
  counterpart: 'Dig Dug',
  create: createDigDug,
  description: 'Carve custom tunnels through 4 subterranean soil strata. Inflate Pookas and fire-breathing Fygars with your air pump or crush them under falling boulders!',
  guide: '← ↑ ↓ → / W A S D|Dig & move,Space / Click|Fire & pump harpoon,Drag|Steer & carve tunnels',
  modes: ['Subterranean', 'Deep Core'],
  modeDetails: [
    'Carve through Amber, Rust, Crimson & Obsidian strata. Drop 2 boulders to spawn a bonus vegetable!',
    'Extra fire-breathing Fygars and quicker ghost phasing right from Stage 1!'
  ],
  mastery: [
    'Pump an enemy 4 times to pop it — or lure pursuing foes beneath a wobbling boulder for massive 1,000–6,000 multi-crush combos!',
    'Inflate and pop 3 subterranean foes',
    'Crush an enemy with a falling undermined boulder',
    'Crush 2+ enemies with one boulder or clear Stage 3'
  ],
  playTips: 'Pumping a Fygar horizontally from the left or right awards DOUBLE points! Always step aside as soon as you dig directly under a boulder — it wobbles for 0.68s before plummeting straight down your tunnel.',
  aliases: 'dig dug digdug tunnel pump pooka fygar boulder underground mining arcade 1982',
  soundBank: 1,
  controller: ['Space'],
  cover(h) {
    h.sky('#0284c7', '#b45309', '#7f1d1d', '#1e1b4b');
    // 4 soil strata bands
    h.rect(0, 0, 600, 48, '#0ea5e9');
    h.rect(0, 44, 600, 10, '#22c55e');
    h.rect(0, 54, 600, 66, '#d97706');
    h.rect(0, 120, 600, 66, '#c2410c');
    h.rect(0, 186, 600, 66, '#991b1b');
    h.rect(0, 252, 600, 68, '#312e81');
    // Carved dark tunnels
    h.rr(h.c, 268, 46, 56, 152, 22, '#0b0a10');
    h.rr(h.c, 130, 148, 340, 56, 24, '#0b0a10');
    h.rr(h.c, 170, 240, 270, 50, 22, '#0b0a10');
    // Wobbling boulder poised at top left
    h.dot(180 + h.tilt * 4, 100, 26, '#64748b');
    h.line(168, 92, 184, 104, '#1e293b', 3);
    // Digger pumping Pooka!
    h.line(225, 176, 375, 176, '#e0f2fe', 5);
    h.glow(215, 176, 40, '#38bdf866');
    h.dot(215, 176, 24, '#f8fafc');
    h.rr(h.c, 212, 166, 22, 18, 6, '#0284c7', '#7dd3fc', 2);
    // Inflating Pooka with yellow goggles
    h.glow(392, 176, 54, '#f43f5e66');
    h.dot(392, 176, 30 + h.float * 3, '#ef4444');
    h.rr(h.c, 370, 162, 44, 18, 7, '#facc15', '#854d0e', 2);
    h.dot(381, 171, 5, '#0f172a'); h.dot(403, 171, 5, '#0f172a');
    // Fire-breathing Fygar below
    h.ell(355, 265, 24, 20, '#22c55e');
    h.ell(255, 265, 58, 15, '#f97316');
    h.ell(268, 265, 36, 9, '#fef08a');
  }
});

// ============================================================================
// 6. PRISM HOP (Q*bert)
// ============================================================================
function createQBert(g) {
  const c = g.ctx;
  const iso = isoKit(c);
  const hud = hudKit(c);
  const multiMode = g.mode === 1;

  const ROWS = 7; // 28 cubes
  const TW = 74, TH = 38, CH = 36;
  const cubeX = (r, col) => 480 + (col - r / 2) * TW;
  const cubeY = (r, col) => 104 + r * (TH / 2 + CH);

  const PALETTES = [
    { cols: ['#3b82f6', '#facc15', '#ec4899'], left: '#1d4ed8', right: '#1e3a8a', name: 'SOLAR GOLD' },
    { cols: ['#6366f1', '#2dd4bf', '#fde047'], left: '#4338ca', right: '#312e81', name: 'PRISM MINT' },
    { cols: ['#0ea5e9', '#fb7185', '#a3e635'], left: '#0369a1', right: '#0c4a6e', name: 'NEON LIME' },
    { cols: ['#a855f7', '#38bdf8', '#fbbf24'], left: '#7e22ce', right: '#581c87', name: 'CYBER AMBER' }
  ];

  const stars = Array.from({ length: 85 }, () => ({
    x: rand(0, 960), y: rand(0, 540), r: rand(0.8, 2.2), p: rand(0, TAU)
  }));

  let score = 0, lives = 3, level = 1, over = false, time = 0;
  let freezeT = 0, clearTimer = 0, deadTimer = 0, swearT = 0;
  let invuln = 0, spawnT = 1.4, coilyTimer = 4.2;

  // Cubes grid: cubes[r][c] = state 0..targetState
  let cubes = [];
  let targetState = 1, revertMode = false;
  let discs = []; // { r, c, side:-1|1, active:true }
  let orbs = [];  // { kind:'red'|'green'|'coilyEgg'|'coily'|'gremlin', r, c, sr, sc, tr, tc, hopT, hopDur, waitT, falling, fx, fy, fvy }

  const qb = {
    r: 0, c: 0, sr: 0, sc: 0, tr: 0, tc: 0,
    hopT: 0, hopDur: 0.21, facing: 1,
    falling: false, fx: 480, fy: 104, fvy: 0,
    riding: null // { sx, sy, t }
  };

  function inBounds(r, col) {
    return r >= 0 && r < ROWS && col >= 0 && col <= r;
  }

  function setupLevel() {
    const effLvl = multiMode ? level + 1 : level;
    targetState = effLvl === 1 ? 1 : effLvl === 2 ? 2 : effLvl === 3 ? 1 : 2;
    revertMode = effLvl >= 3;
    cubes = [];
    for (let r = 0; r < ROWS; r++) cubes.push(Array(r + 1).fill(0));
    discs = [
      { r: 3, c: -1, side: -1, active: true },
      { r: 3, c: 4, side: 1, active: true }
    ];
    if (level >= 2) {
      discs.push({ r: 5, c: -1, side: -1, active: true });
      discs.push({ r: 5, c: 6, side: 1, active: true });
    }
    orbs = [];
    freezeT = 0;
    spawnT = 1.2;
    coilyTimer = 3.8;
    resetQB(true);
  }

  function resetQB(toApex = false) {
    if (toApex) { qb.r = 0; qb.c = 0; }
    qb.sr = qb.tr = qb.r;
    qb.sc = qb.tc = qb.c;
    qb.hopT = 0;
    qb.falling = false;
    qb.riding = null;
    invuln = 1.5;
  }

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (score >= 4500) g.medal(2);
  }

  function countDone() {
    let n = 0;
    for (let r = 0; r < ROWS; r++) for (let col = 0; col <= r; col++) if (cubes[r][col] === targetState) n++;
    return n;
  }

  function hopQB(dr, dc) {
    if (over || deadTimer > 0 || clearTimer > 0 || qb.hopT > 0 || qb.falling || qb.riding) return;
    const nr = qb.r + dr, nc = qb.c + dc;
    qb.facing = (dc > 0 || (dr < 0 && dc === 0)) ? 1 : -1;
    qb.sr = qb.r; qb.sc = qb.c;
    qb.tr = nr; qb.tc = nc;
    qb.hopT = qb.hopDur;
    g.fx('jump');
    g.note?.(64 + (dr < 0 ? 5 : -3), 0.08, 'sine', 0.16);
  }

  function killQB(fell = false) {
    if (deadTimer > 0 || clearTimer > 0 || over) return;
    lives--;
    deadTimer = 1.2;
    swearT = 1.1;
    orbs = [];
    g.fx('boom');
    g.shake(8);
    g.popup(qb.falling ? qb.fx : cubeX(qb.r, qb.c), (qb.falling ? qb.fy : cubeY(qb.r, qb.c)) - 26, '@!#?@!', '#fde047');
    if (lives <= 0) {
      over = true;
      g.over('PYRAMID FALL', `Level ${level} · ${countDone()}/28 Cubes Flipped`);
    }
  }

  function landQB() {
    qb.r = qb.tr; qb.c = qb.tc;
    if (inBounds(qb.r, qb.c)) {
      const cur = cubes[qb.r][qb.c];
      if (cur < targetState) {
        cubes[qb.r][qb.c] = cur + 1;
        addScore(25, cubeX(qb.r, qb.c), cubeY(qb.r, qb.c) - 18, '#fde047');
        g.burst(cubeX(qb.r, qb.c), cubeY(qb.r, qb.c), '#fde047', 7);
        g.note?.(70 + cubes[qb.r][qb.c] * 5, 0.06, 'triangle', 0.14);
      } else if (revertMode) {
        cubes[qb.r][qb.c] = Math.max(0, cur - 1);
        g.fx('tap');
      }

      if (countDone() === 28) {
        if (level === 1) g.medal(0);
        if (level >= 3) g.medal(2);
        const discBonus = discs.filter(d => d.active).length * 50;
        addScore(1000 + level * 250 + discBonus, 480, 220, '#4ade80');
        g.fx('clear');
        g.ring?.(480, 270, '#fde047', 160);
        clearTimer = 1.7;
      }
      return;
    }

    // Check rainbow transport disc!
    const disc = discs.find(d => d.active && d.r === qb.r && d.c === qb.c);
    if (disc) {
      disc.active = false;
      qb.riding = { sx: cubeX(disc.r, disc.c), sy: cubeY(disc.r, disc.c), t: 0 };
      g.fx('clear');
      g.ring?.(qb.riding.sx, qb.riding.sy, '#38bdf8', 50);
      g.note?.(72, 0.1, 'triangle', 0.18);
      g.note?.(79, 0.14, 'triangle', 0.18);

      // Lure hatched Coily off the edge!
      for (const o of orbs) {
        if (o.kind === 'coily' && !o.falling) {
          o.falling = true;
          o.fx = cubeX(o.r, o.c);
          o.fy = cubeY(o.r, o.c);
          o.fvy = -180;
          o.fvx = disc.side * 120;
          addScore(500, o.fx, o.fy - 24, '#e879f9');
          g.popup(o.fx, o.fy - 48, 'COILY LURED!', '#4ade80');
          g.medal(1);
          // Clear other falling balls like authentic Q*bert!
          orbs = orbs.filter(x => x === o);
          break;
        }
      }
      return;
    }

    // Fell off the pyramid!
    qb.falling = true;
    qb.fx = cubeX(qb.sr, qb.sc) + (cubeX(qb.tr, qb.tc) - cubeX(qb.sr, qb.sc)) * 0.9;
    qb.fy = cubeY(qb.sr, qb.sc) + (cubeY(qb.tr, qb.tc) - cubeY(qb.sr, qb.sc)) * 0.9;
    qb.fvy = -80;
    g.note?.(52, 0.18, 'sawtooth', 0.18);
  }

  function qbPos() {
    if (qb.riding) {
      const p = clamp(qb.riding.t / 0.9, 0, 1);
      const ax = cubeX(0, 0), ay = cubeY(0, 0) - 24;
      const x = qb.riding.sx + (ax - qb.riding.sx) * p;
      const y = qb.riding.sy + (ay - qb.riding.sy) * p - Math.sin(p * Math.PI) * 58;
      return { x, y, sortR: -1 };
    }
    if (qb.falling) return { x: qb.fx, y: qb.fy, sortR: qb.tr < 0 || qb.tc < 0 || qb.tc > qb.tr ? -2 : 9 };
    if (qb.hopT > 0) {
      const p = 1 - qb.hopT / qb.hopDur;
      const x = cubeX(qb.sr, qb.sc) + (cubeX(qb.tr, qb.tc) - cubeX(qb.sr, qb.sc)) * p;
      const y = cubeY(qb.sr, qb.sc) + (cubeY(qb.tr, qb.tc) - cubeY(qb.sr, qb.sc)) * p - Math.sin(p * Math.PI) * 34;
      return { x, y, sortR: Math.max(qb.sr, qb.tr) };
    }
    return { x: cubeX(qb.r, qb.c), y: cubeY(qb.r, qb.c), sortR: qb.r };
  }

  function orbPos(o) {
    if (o.falling) return { x: o.fx, y: o.fy };
    if (o.hopT > 0) {
      const p = 1 - o.hopT / o.hopDur;
      return {
        x: cubeX(o.sr, o.sc) + (cubeX(o.tr, o.tc) - cubeX(o.sr, o.sc)) * p,
        y: cubeY(o.sr, o.sc) + (cubeY(o.tr, o.tc) - cubeY(o.sr, o.sc)) * p - Math.sin(p * Math.PI) * 32
      };
    }
    return { x: cubeX(o.r, o.c), y: cubeY(o.r, o.c) };
  }

  setupLevel();

  return {
    key(code) {
      // Classic Q/E/A/D diagonal keys + ergonomic rotated Arrow keys
      if (code === 'KeyQ' || code === 'ArrowLeft' || code === 'Digit7') hopQB(-1, -1);       // Up-Left
      else if (code === 'KeyE' || code === 'ArrowUp' || code === 'KeyW' || code === 'Digit9') hopQB(-1, 0); // Up-Right
      else if (code === 'KeyA' || code === 'ArrowDown' || code === 'KeyZ' || code === 'Digit1') hopQB(1, 0); // Down-Left
      else if (code === 'KeyD' || code === 'ArrowRight' || code === 'KeyS' || code === 'KeyC' || code === 'Digit3') hopQB(1, 1); // Down-Right
    },
    pointer(type, x, y) {
      if (type !== 'down') return;
      const qp = qbPos();
      const dx = x - qp.x, dy = y - (qp.y - 12);
      if (dx < 0 && dy < 0) hopQB(-1, -1);
      else if (dx >= 0 && dy < 0) hopQB(-1, 0);
      else if (dx < 0 && dy >= 0) hopQB(1, 0);
      else hopQB(1, 1);
    },
    update(dt) {
      if (over) return;
      time += dt;

      if (clearTimer > 0) {
        clearTimer -= dt;
        if (clearTimer <= 0) { level++; setupLevel(); }
        return;
      }
      if (deadTimer > 0) {
        deadTimer -= dt;
        if (deadTimer <= 0) resetQB(qb.falling || !inBounds(qb.r, qb.c));
        return;
      }
      if (invuln > 0) invuln -= dt;
      if (freezeT > 0) freezeT -= dt;
      if (swearT > 0) swearT -= dt;

      // Player ride / fall / hop
      if (qb.riding) {
        qb.riding.t += dt;
        if (qb.riding.t >= 0.9) {
          qb.riding = null;
          qb.r = 0; qb.c = 0; qb.sr = 0; qb.sc = 0; qb.tr = 0; qb.tc = 0;
          landQB();
        }
      } else if (qb.falling) {
        qb.fvy += 760 * dt;
        qb.fy += qb.fvy * dt;
        if (qb.fy > 565) killQB(true);
        return;
      } else if (qb.hopT > 0) {
        qb.hopT = Math.max(0, qb.hopT - dt);
        if (qb.hopT === 0) landQB();
      }

      // Enemy spawning (paused during green freeze!)
      if (freezeT <= 0) {
        spawnT -= dt;
        if (spawnT <= 0 && orbs.length < 4 + level) {
          spawnT = Math.max(1.2, 2.7 - level * 0.22);
          const roll = gameRoll();
          const kind = roll < 0.2 ? 'green' : (roll < 0.36 && level >= 2 ? 'gremlin' : 'red');
          const sc = gameRoll() < 0.5 ? 0 : 1;
          orbs.push({
            kind, r: 1, c: sc, sr: 1, sc, tr: 1, tc: sc,
            hopT: 0, hopDur: 0.26, waitT: 0.5, falling: false, fx: 0, fy: 0, fvx: 0, fvy: 0
          });
        }
        const hasCoily = orbs.some(o => o.kind === 'coily' || o.kind === 'coilyEgg');
        if (!hasCoily) {
          coilyTimer -= dt;
          if (coilyTimer <= 0) {
            coilyTimer = rand(5.5, 8.5);
            const sc = gameRoll() < 0.5 ? 0 : 1;
            orbs.push({
              kind: 'coilyEgg', r: 1, c: sc, sr: 1, sc, tr: 1, tc: sc,
              hopT: 0, hopDur: 0.26, waitT: 0.55, falling: false, fx: 0, fy: 0, fvx: 0, fvy: 0
            });
          }
        }
      }

      // Update orbs & Coily
      const qp = qbPos();
      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        if (o.falling) {
          o.fvy += 760 * dt;
          o.fx += (o.fvx || 0) * dt;
          o.fy += o.fvy * dt;
          if (o.fy > 580) orbs.splice(i, 1);
          continue;
        }
        if (freezeT <= 0) {
          if (o.hopT > 0) {
            o.hopT = Math.max(0, o.hopT - dt);
            if (o.hopT === 0) {
              o.r = o.tr; o.c = o.tc;
              if (!inBounds(o.r, o.c)) {
                o.falling = true;
                o.fx = cubeX(o.r, o.c); o.fy = cubeY(o.r, o.c); o.fvy = -60;
                continue;
              }
              if (o.kind === 'coilyEgg' && o.r === ROWS - 1) {
                o.kind = 'coily';
                o.waitT = 0.65;
                g.burst(cubeX(o.r, o.c), cubeY(o.r, o.c), '#a855f7', 12);
                g.note?.(50, 0.12, 'sawtooth', 0.14);
              }
              if (o.kind === 'gremlin' && cubes[o.r][o.c] > 0) {
                cubes[o.r][o.c]--;
              }
            }
          } else {
            o.waitT -= dt;
            if (o.waitT <= 0) {
              o.sr = o.r; o.sc = o.c;
              if (o.kind === 'coily') {
                // Chase Q*bert along valid diagonal step!
                const cands = [[-1,-1],[-1,0],[1,0],[1,1]]
                  .map(([dr, dc]) => ({ r: o.r + dr, c: o.c + dc }))
                  .filter(p => inBounds(p.r, p.c));
                cands.sort((a, b) => dist(cubeX(a.r, a.c), cubeY(a.r, a.c), qp.x, qp.y) - dist(cubeX(b.r, b.c), cubeY(b.r, b.c), qp.x, qp.y));
                const pickC = cands[0];
                o.tr = pickC.r; o.tc = pickC.c;
                o.hopT = o.hopDur;
                o.waitT = Math.max(0.24, (multiMode ? 0.42 : 0.56) - level * 0.04);
              } else {
                const goRight = gameRoll() < 0.5 ? 1 : 0;
                o.tr = o.r + 1; o.tc = o.c + goRight;
                o.hopT = o.hopDur;
                o.waitT = Math.max(0.26, 0.48 - level * 0.03);
              }
            }
          }
        }

        // Collision with Q*bert
        if (!qb.riding && !qb.falling) {
          const op = orbPos(o);
          if (dist(qp.x, qp.y, op.x, op.y) < 24) {
            if (o.kind === 'green') {
              freezeT = 5.0;
              addScore(100, op.x, op.y - 18, '#4ade80');
              g.fx('score');
              g.ring?.(op.x, op.y, '#4ade80', 60);
              g.popup(op.x, op.y - 36, 'FREEZE 5s!', '#4ade80');
              orbs.splice(i, 1);
            } else if (o.kind === 'gremlin') {
              addScore(300, op.x, op.y - 18, '#2dd4bf');
              g.fx('score');
              g.burst(op.x, op.y, '#2dd4bf', 14);
              orbs.splice(i, 1);
            } else if (invuln <= 0) {
              killQB(false);
              return;
            }
          }
        }
      }
    },
    draw() {
      const pal = PALETTES[(level - 1) % PALETTES.length];
      // Deep cosmic background
      const bg = c.createRadialGradient(480, 260, 40, 480, 270, 560);
      bg.addColorStop(0, freezeT > 0 ? '#0c2944' : '#121030');
      bg.addColorStop(1, '#04050e');
      c.fillStyle = bg;
      c.fillRect(0, 0, 960, 540);

      for (const st of stars) {
        c.fillStyle = `rgba(224,242,254,${(0.35 + 0.55 * Math.sin(time * 2 + st.p)).toFixed(2)})`;
        c.fillRect(st.x, st.y, st.r, st.r);
      }

      const qp = qbPos();

      // Draw Q*bert behind pyramid if falling off upper edges
      if (qb.falling && qp.sortR < 0) drawQBertChar(c, qp.x, qp.y - 14, qb.facing, time);

      // Spinning Rainbow Transport Discs
      for (const d of discs) {
        if (!d.active) continue;
        const dx = cubeX(d.r, d.c), dy = cubeY(d.r, d.c) + Math.sin(time * 4 + d.r) * 3;
        const hues = ['#f43f5e', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];
        const shift = Math.floor(time * 10);
        for (let k = 3; k >= 0; k--) {
          c.beginPath();
          c.ellipse(dx, dy, 22 - k * 4.5, 11 - k * 2.2, 0, 0, TAU);
          c.fillStyle = hues[(k + shift) % hues.length];
          c.fill();
        }
      }

      // 7-Row Isometric 3D Pyramid using isoKit(c)
      const flashWin = clearTimer > 0 && Math.floor(time * 14) % 2 === 0;
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col <= r; col++) {
          const x = cubeX(r, col), y = cubeY(r, col);
          const st = cubes[r][col];
          const topCol = flashWin ? '#ffffff' : (st === targetState ? pal.cols[2] : pal.cols[st]);
          iso.isoCube(x, y, TW, TH, CH, topCol, pal.left, pal.right, 'rgba(255,255,255,0.16)');
          if (st === targetState) {
            iso.isoTile(x, y, TW * 0.56, TH * 0.56, 'rgba(255,255,255,0.22)');
          }
        }
      }

      // Draw Orbs & Coily
      for (const o of orbs) {
        const op = orbPos(o);
        c.save();
        c.translate(op.x, op.y - 14);
        if (o.kind === 'red') {
          c.shadowColor = '#ef4444'; c.shadowBlur = 10;
          c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = '#ef4444'; c.fill();
          c.beginPath(); c.arc(-4, -4, 4, 0, TAU); c.fillStyle = '#fca5a5'; c.fill();
        } else if (o.kind === 'green') {
          c.shadowColor = '#4ade80'; c.shadowBlur = 12;
          c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = '#22c55e'; c.fill();
          c.beginPath(); c.arc(-3, -4, 4, 0, TAU); c.fillStyle = '#bbf7d0'; c.fill();
        } else if (o.kind === 'coilyEgg') {
          c.beginPath(); c.ellipse(0, 0, 11, 14, 0, 0, TAU); c.fillStyle = '#a855f7'; c.fill();
          c.strokeStyle = '#e9d5ff'; c.lineWidth = 1.6; c.stroke();
        } else if (o.kind === 'coily') {
          // Iconic coiled purple spring snake!
          c.strokeStyle = '#9333ea'; c.lineWidth = 5;
          c.beginPath();
          for (let k = 0; k <= 12; k++) {
            const sy = 10 - k * 2.4;
            const sx = Math.sin(k * 1.45) * 9;
            if (k === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
          }
          c.stroke();
          c.beginPath(); c.arc(0, -21, 11, 0, TAU); c.fillStyle = '#a855f7'; c.fill();
          c.fillStyle = '#fff'; c.beginPath(); c.arc(-4, -23, 3.5, 0, TAU); c.arc(4, -23, 3.5, 0, TAU); c.fill();
          c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-4, -23, 1.8, 0, TAU); c.arc(4, -23, 1.8, 0, TAU); c.fill();
        } else if (o.kind === 'gremlin') {
          c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fillStyle = '#2dd4bf'; c.fill();
          rr(c, -9, -5, 18, 5, 2, '#0f172a');
        }
        c.restore();
      }

      // Draw Q*bert in front of pyramid
      if (!qb.falling || qp.sortR >= 0) {
        if (deadTimer <= 0 && (invuln <= 0 || Math.floor(time * 16) % 2 === 0)) {
          drawQBertChar(c, qp.x, qp.y - 16, qb.facing, time);
        }
      }

      // Diagonal compass hint badges
      hud.panel(18, 424, 178, 98, 12);
      txt(c, 'DIAGONAL HOP', 107, 444, 12, '#94a3b8', 'center', 800);
      txt(c, '↖ Q/←    E/↑ ↗', 107, 472, 13, '#e2e8f0', 'center', 700);
      txt(c, '↙ A/↓    D/→ ↘', 107, 498, 13, '#e2e8f0', 'center', 700);

      // Target Color swatch card on top-left
      hud.panel(18, 14, 198, 62, 12);
      txt(c, `LEVEL ${level} · TARGET`, 122, 32, 12, '#94a3b8', 'center', 800);
      txt(c, revertMode ? 'REVERT ON RE-HOP!' : `${targetState}-HOP FLIP`, 122, 54, 13, pal.cols[2], 'center', 800);
      iso.isoTile(46, 45, 36, 18, pal.cols[2], '#fff');

      hud.pill(732, 14, 210, 30, `CUBES ${countDone()} / 28`, pal.cols[2]);
      if (freezeT > 0) hud.pill(380, 14, 200, 30, `FROZEN ${freezeT.toFixed(1)}s`, '#4ade80');
      for (let i = 0; i < Math.max(3, lives); i++) {
        drawHeart(c, 922 - i * 26, 62, 9, '#fb7185', i >= lives);
      }

      if (clearTimer > 0) {
        hud.banner(`PYRAMID COMPLETE!`, `Advancing to Level ${level + 1}`, Math.min(1, clearTimer * 1.5), pal.cols[2]);
      }
    }
  };
}

function drawQBertChar(c, x, y, facing, time) {
  c.save();
  c.translate(x, y);
  // Two stubby feet
  c.fillStyle = '#ea580c';
  c.fillRect(-7, 9, 5, 8);
  c.fillRect(2, 9, 5, 8);
  c.fillRect(-9, 15, 8, 3);
  c.fillRect(1, 15, 8, 3);
  // Round vibrant orange body
  c.shadowColor = '#fb923c';
  c.shadowBlur = 10;
  c.beginPath(); c.arc(0, 0, 14, 0, TAU);
  c.fillStyle = '#f97316'; c.fill();
  c.strokeStyle = '#fed7aa'; c.lineWidth = 1.4; c.stroke();
  // Iconic trumpet snout
  c.beginPath();
  c.ellipse(facing * 12, 3, 8, 5.5, facing * 0.25, 0, TAU);
  c.fillStyle = '#ea580c'; c.fill();
  c.beginPath();
  c.ellipse(facing * 17, 4, 3.2, 4.2, 0, 0, TAU);
  c.fillStyle = '#431407'; c.fill();
  // Expressive eyes
  c.fillStyle = '#fff';
  c.beginPath(); c.ellipse(facing * 2 - 4, -5, 3.6, 4.4, 0, 0, TAU); c.ellipse(facing * 2 + 4, -5, 3.6, 4.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#0f172a';
  c.beginPath(); c.arc(facing * 3 - 4, -5, 1.8, 0, TAU); c.arc(facing * 3 + 4, -5, 1.8, 0, TAU); c.fill();
  c.restore();
}

registerGame({
  id: 'qbert',
  title: 'Prism Hop',
  cat: 'Arcade',
  counterpart: 'Q*bert',
  create: createQBert,
  description: 'Hop diagonally across a floating 3D isometric 28-cube pyramid to flip every tile to the target color while dodging red orbs and Coily the chasing snake.',
  guide: 'Q / E / A / D|Hop diagonally (↖ ↗ ↙ ↘),← ↑ ↓ →|Rotated diagonal hops,Click|Hop toward quadrant',
  modes: ['Classic Pyramid', 'Multi-Flip'],
  modeDetails: [
    'Start with 1-hop flips and advance into 2-hop and revert pyramids as Coily hunts you down.',
    'Jump straight into 2-hop & revert rules with faster Coily and color-undoing gremlins!'
  ],
  mastery: [
    'Wait for Coily to chase you right to the pyramid flank, then leap onto a spinning rainbow disc to send Coily tumbling into the void for +500!',
    'Complete Level 1 (flip all 28 pyramid cubes)',
    'Lure Coily off the pyramid edge using a rainbow transport disc',
    'Clear Level 3 or reach 4,500 points'
  ],
  playTips: 'Catch glowing Green Orbs to freeze every enemy on the pyramid for 5 seconds so you can safely finish hard bottom corners. Save at least one rainbow disc for Coily — luring him off also wipes all other falling balls!',
  aliases: 'qbert q*bert isometric pyramid cube hop coily snake disc retro arcade 1982',
  soundBank: 4,
  controller: [],
  cover(h) {
    h.sky('#060718', '#151038', '#090920');
    h.stars(90);
    const iso = isoKit(h.c);
    // 5-row glowing isometric pyramid preview
    const topCols = ['#3b82f6', '#ec4899', '#facc15'];
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col <= r; col++) {
        const x = 300 + (col - r / 2) * 66;
        const y = 78 + r * 48;
        const done = (r + col) % 2 === 0;
        iso.isoCube(x, y, 66, 34, 30, done ? '#ec4899' : (r < 2 ? '#facc15' : '#3b82f6'), '#1d4ed8', '#1e3a8a', '#ffffff28');
      }
    }
    // Rainbow transport discs on flanks
    for (const [dx, dy] of [[126, 200], [474, 200]]) {
      h.glow(dx, dy, 40, '#38bdf866');
      h.ell(dx, dy, 28, 13, '#f43f5e');
      h.ell(dx, dy, 20, 9, '#facc15');
      h.ell(dx, dy, 12, 5, '#38bdf8');
    }
    // Q*bert hopping near apex
    h.glow(300, 102 + h.float * 8, 48, '#f9731666');
    drawQBertChar(h.c, 300, 102 + h.float * 8, 1, h.time || 0);
    // Coily snake springing up below
    h.glow(366, 212, 42, '#a855f766');
    h.dot(366, 202, 16, '#a855f7');
    h.dot(360, 198, 4, '#fff'); h.dot(372, 198, 4, '#fff');
  }
});

// ============================================================================
// 7. NEON PONG (Pong) — + Local 2P Couch Mode!
// ============================================================================
function createPong(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const powerMode = g.mode === 1;
  const duo = g.mode === 2;
  const WIN_PTS = 11;

  const L = 40, R = 920, T = 44, B = 516;
  const MID_X = (L + R) / 2, MID_Y = (T + B) / 2;

  let p1Score = 0, p2Score = 0, soloScore = 0;
  let over = false, time = 0, serveT = 0.85, serveDir = 1;
  let rally = 0, maxRally = 0, lastHitSpin = 0;

  const p1 = { x: L + 26, y: MID_Y, vy: 0, h: 92, baseH: 92, boostT: 0, flash: 0 };
  const p2 = { x: R - 26, y: MID_Y, vy: 0, h: 92, baseH: 92, boostT: 0, flash: 0 };
  const ball = { x: MID_X, y: MID_Y, vx: 0, vy: 0, r: 9, spd: 420, spin: 0, trail: [], lastBy: 0 };

  // Power Arena bumpers & orbs
  const bumpers = powerMode ? [
    { x: MID_X, y: T + 122, r: 22, flash: 0 },
    { x: MID_X, y: B - 122, r: 22, flash: 0 }
  ] : [];
  let powerOrbs = [], orbCd = 4.0;

  // Pointer & Multi-Touch state
  let ptrY = null;
  const touchMap = new Map(); // id -> { side: 1|2, y }

  function addSoloScore(pts) {
    if (duo) return;
    soloScore += pts;
    g.score(soloScore);
  }

  function resetServe(dir) {
    ball.x = MID_X; ball.y = MID_Y + rand(-55, 55);
    ball.vx = 0; ball.vy = 0; ball.spin = 0; ball.trail = [];
    ball.spd = 435;
    rally = 0;
    lastHitSpin = 0;
    serveDir = dir;
    serveT = 0.72;
  }

  function launchBall() {
    const ang = rand(-0.34, 0.34);
    ball.vx = Math.cos(ang) * ball.spd * serveDir;
    ball.vy = Math.sin(ang) * ball.spd;
    serveT = 0;
    g.fx('tap');
    g.note?.(68, 0.05, 'square', 0.14);
  }

  function awardPoint(scorer) {
    if (scorer === 1) {
      p1Score++;
      addSoloScore(150 + rally * 15);
      if (rally >= 8) g.medal(0);
      if (Math.abs(lastHitSpin) >= 0.75 || rally === 1) g.medal(1);
    } else {
      p2Score++;
      if (duo) g.score(Math.max(p1Score, p2Score) * 100);
    }
    g.fx('score');
    g.shake(6);
    g.burst(scorer === 1 ? R - 10 : L + 10, ball.y, scorer === 1 ? '#38bdf8' : '#f472b6', 24);
    g.ring?.(scorer === 1 ? R - 18 : L + 18, ball.y, scorer === 1 ? '#38bdf8' : '#f472b6', 64);
    g.note?.(scorer === 1 ? 74 : 52, 0.14, 'square', 0.18);

    if (p1Score >= WIN_PTS || p2Score >= WIN_PTS) {
      over = true;
      if (duo) {
        g.over(p1Score > p2Score ? 'PLAYER 1 WINS!' : 'PLAYER 2 WINS!', `Final ${p1Score} – ${p2Score} · Best Rally ${maxRally}`);
      } else if (p1Score >= WIN_PTS) {
        addSoloScore(500 + (p1Score - p2Score) * 60);
        g.medal(2);
        g.over('MATCH VICTORY!', `Beat CPU ${p1Score} – ${p2Score} · Best Rally ${maxRally}`);
      } else {
        g.over('CPU WINS MATCH', `Final ${p1Score} – ${p2Score} · Best Rally ${maxRally}`);
      }
      return;
    }
    resetServe(scorer === 1 ? -1 : 1);
  }

  function bouncePaddle(p, side) {
    const rel = clamp((ball.y - p.y) / (p.h / 2), -1, 1);
    const maxAng = 1.02; // ~58 deg
    const ang = rel * maxAng;
    rally++;
    maxRally = Math.max(maxRally, rally);
    if (rally >= 8 && !duo) g.medal(0);

    ball.spd = Math.min(880, ball.spd * 1.055 + 10);
    ball.vx = Math.cos(ang) * ball.spd * side;
    ball.vy = Math.sin(ang) * ball.spd;
    // Authentic paddle-velocity Magnus spin curve!
    ball.spin = clamp(p.vy * 0.0024 + rel * 0.25, -1.75, 1.75);
    ball.lastBy = side > 0 ? 1 : 2;
    if (side > 0) {
      lastHitSpin = ball.spin;
      addSoloScore(15);
    }
    p.flash = 0.2;
    ball.x = p.x + side * (12 + ball.r);

    g.fx('hit');
    g.shake(Math.min(6, 2 + rally * 0.35));
    g.burst(ball.x, ball.y, side > 0 ? '#38bdf8' : '#f472b6', 10 + Math.min(12, rally));
    g.note?.(58 + Math.min(24, rally * 1.6), 0.045, 'square', 0.16);
  }

  resetServe(1);

  return {
    key(code) {
      if ((code === 'Space' || code === 'Enter') && serveT > 0) launchBall();
    },
    pointer(type, x, y) {
      if (type === 'down') {
        if (serveT > 0) launchBall();
        ptrY = y;
      } else if (type === 'move') {
        ptrY = y;
      } else if (type === 'up') {
        ptrY = null;
      }
    },
    touch(type, x, y, id) {
      if (type === 'down') {
        if (serveT > 0) launchBall();
        touchMap.set(id, { side: x < MID_X ? 1 : 2, y });
      } else if (type === 'move') {
        const cur = touchMap.get(id);
        if (cur) cur.y = y;
      } else {
        touchMap.delete(id);
      }
    },
    update(dt) {
      if (over) return;
      time += dt;

      // Update paddle heights & flash
      for (const p of [p1, p2]) {
        if (p.flash > 0) p.flash -= dt;
        if (p.boostT > 0) {
          p.boostT -= dt;
          p.h = p.baseH + 42;
        } else if (p.boostT < 0) {
          p.boostT = Math.min(0, p.boostT + dt);
          p.h = p.baseH - 26;
        } else {
          p.h = p.baseH;
        }
      }

      // Player 1 movement
      const p1Up = g.down('KeyW') || (!duo && g.down('ArrowUp'));
      const p1Dn = g.down('KeyS') || (!duo && g.down('ArrowDown'));
      const prev1 = p1.y;
      let t1Y = null;
      for (const t of touchMap.values()) if (t.side === 1) t1Y = t.y;
      if (p1Up || p1Dn) {
        p1.y += (Number(p1Dn) - Number(p1Up)) * 490 * dt;
      } else if (t1Y !== null) {
        p1.y += clamp((t1Y - p1.y) * 18, -620, 620) * dt;
      } else if (!duo && ptrY !== null) {
        p1.y += clamp((ptrY - p1.y) * 18, -620, 620) * dt;
      }
      p1.y = clamp(p1.y, T + p1.h / 2 + 4, B - p1.h / 2 - 4);
      p1.vy = (p1.y - prev1) / dt;

      // Player 2 movement (Local 2P or Adaptive CPU)
      const prev2 = p2.y;
      if (duo) {
        const p2Up = g.down('ArrowUp'), p2Dn = g.down('ArrowDown');
        let t2Y = null;
        for (const t of touchMap.values()) if (t.side === 2) t2Y = t.y;
        if (p2Up || p2Dn) {
          p2.y += (Number(p2Dn) - Number(p2Up)) * 490 * dt;
        } else if (t2Y !== null) {
          p2.y += clamp((t2Y - p2.y) * 18, -620, 620) * dt;
        }
      } else {
        // Smart but beatable CPU (scales slightly with player score, reacts subtly to spin!)
        const skill = 0.72 + Math.min(0.22, p1Score * 0.02);
        const aiMaxSpd = (powerMode ? 430 : 395) * skill;
        const targetY = ball.vx > 0
          ? ball.y + Math.sin(time * 2.1) * (24 - p1Score)
          : MID_Y + Math.sin(time * 1.4) * 32;
        const dy = targetY - p2.y;
        if (Math.abs(dy) > 8) p2.y += clamp(dy * 9, -aiMaxSpd, aiMaxSpd) * dt;
      }
      p2.y = clamp(p2.y, T + p2.h / 2 + 4, B - p2.h / 2 - 4);
      p2.vy = (p2.y - prev2) / dt;

      // Power Arena orbs
      if (powerMode) {
        for (const bp of bumpers) if (bp.flash > 0) bp.flash -= dt;
        orbCd -= dt;
        if (orbCd <= 0 && powerOrbs.length < 2) {
          orbCd = rand(4.5, 7.5);
          const kinds = [
            { kind: 'big', label: 'GIANT', col: '#4ade80' },
            { kind: 'smash', label: 'TURBO', col: '#fde047' },
            { kind: 'shrink', label: 'SHRINK', col: '#f43f5e' }
          ];
          const k = pick(kinds);
          powerOrbs.push({ x: rand(MID_X - 150, MID_X + 150), y: rand(T + 80, B - 80), r: 17, ...k, ttl: 10 });
        }
        for (let i = powerOrbs.length - 1; i >= 0; i--) {
          powerOrbs[i].ttl -= dt;
          if (powerOrbs[i].ttl <= 0) powerOrbs.splice(i, 1);
        }
      }

      if (serveT > 0) {
        serveT -= dt;
        if (serveT <= 0) launchBall();
        return;
      }

      // Sub-stepped Ball Physics (prevents tunneling even at 880 px/s!)
      const SUBS = 4;
      const sdt = dt / SUBS;
      for (let s = 0; s < SUBS; s++) {
        // Apply Magnus curve from spin
        ball.vy += ball.spin * 260 * sdt;
        ball.spin *= Math.pow(0.86, sdt);
        const curSpd = Math.hypot(ball.vx, ball.vy) || 1;
        ball.vx = (ball.vx / curSpd) * ball.spd;
        ball.vy = (ball.vy / curSpd) * ball.spd;

        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;

        // Top / Bottom neon rails
        if (ball.y - ball.r < T) {
          ball.y = T + ball.r;
          ball.vy = Math.abs(ball.vy);
          g.fx('tap');
          g.burst(ball.x, T, '#7dd3fc', 5);
          g.note?.(54, 0.035, 'triangle', 0.1);
        } else if (ball.y + ball.r > B) {
          ball.y = B - ball.r;
          ball.vy = -Math.abs(ball.vy);
          g.fx('tap');
          g.burst(ball.x, B, '#7dd3fc', 5);
          g.note?.(54, 0.035, 'triangle', 0.1);
        }

        // Paddle 1 collision
        if (ball.vx < 0 && ball.x - ball.r <= p1.x + 8 && ball.x + ball.r >= p1.x - 10 &&
            Math.abs(ball.y - p1.y) <= p1.h / 2 + ball.r) {
          bouncePaddle(p1, 1);
        }
        // Paddle 2 collision
        if (ball.vx > 0 && ball.x + ball.r >= p2.x - 8 && ball.x - ball.r <= p2.x + 10 &&
            Math.abs(ball.y - p2.y) <= p2.h / 2 + ball.r) {
          bouncePaddle(p2, -1);
        }

        // Power Arena bumpers
        for (const bp of bumpers) {
          const d = dist(ball.x, ball.y, bp.x, bp.y);
          if (d < ball.r + bp.r) {
            const nx = (ball.x - bp.x) / (d || 1), ny = (ball.y - bp.y) / (d || 1);
            ball.x = bp.x + nx * (ball.r + bp.r + 1);
            ball.y = bp.y + ny * (ball.r + bp.r + 1);
            ball.spd = Math.min(900, ball.spd + 35);
            ball.vx = nx * ball.spd;
            ball.vy = ny * ball.spd;
            bp.flash = 0.25;
            g.fx('click');
            g.burst(bp.x, bp.y, '#fde047', 12);
            g.ring?.(bp.x, bp.y, '#fde047', 40);
          }
        }

        // Power Orbs pickup
        for (let i = powerOrbs.length - 1; i >= 0; i--) {
          const o = powerOrbs[i];
          if (dist(ball.x, ball.y, o.x, o.y) < ball.r + o.r) {
            const owner = ball.lastBy === 2 ? p2 : p1;
            const rival = ball.lastBy === 2 ? p1 : p2;
            if (o.kind === 'big') owner.boostT = 7.5;
            else if (o.kind === 'shrink') rival.boostT = -6.0;
            else if (o.kind === 'smash') { ball.spd = Math.min(900, ball.spd + 160); ball.spin += (gameRoll() < 0.5 ? -1 : 1) * 1.1; }
            g.fx('score');
            g.burst(o.x, o.y, o.col, 16);
            g.popup(o.x, o.y - 10, o.label + '!', o.col);
            powerOrbs.splice(i, 1);
          }
        }

        // Scoring out of bounds
        if (ball.x < L - 14) { awardPoint(2); return; }
        if (ball.x > R + 14) { awardPoint(1); return; }
      }

      // Record glowing comet trail
      ball.trail.unshift({ x: ball.x, y: ball.y, spin: Math.abs(ball.spin) });
      if (ball.trail.length > 18) ball.trail.pop();
    },
    draw() {
      // Deep synthwave court backdrop
      const bg = c.createRadialGradient(MID_X, MID_Y, 40, MID_X, MID_Y, 560);
      bg.addColorStop(0, '#0c162d');
      bg.addColorStop(1, '#040710');
      c.fillStyle = bg;
      c.fillRect(0, 0, 960, 540);

      // Court border & neon rails
      rr(c, L, T, R - L, B - T, 10, 'rgba(6,11,22,0.72)', 'rgba(56,189,248,0.35)', 2.5);
      c.fillStyle = '#38bdf8';
      c.fillRect(L + 8, T - 2, R - L - 16, 4);
      c.fillRect(L + 8, B - 2, R - L - 16, 4);

      // Crisp segmented retro center net
      c.fillStyle = 'rgba(148,163,184,0.36)';
      for (let y = T + 12; y < B - 12; y += 22) {
        rr(c, MID_X - 3, y, 6, 13, 2, 'rgba(148,163,184,0.38)');
      }

      // Giant Retro 7-Segment LCD Scoreboard
      const p1D0 = Math.floor(p1Score / 10), p1D1 = p1Score % 10;
      const p2D0 = Math.floor(p2Score / 10), p2D1 = p2Score % 10;
      if (p1D0 > 0) drawLCDDigit(c, p1D0, MID_X - 134, 72, 42, 74, '#38bdf8');
      drawLCDDigit(c, p1D1, MID_X - 82, 72, 42, 74, '#38bdf8');
      if (p2D0 > 0) drawLCDDigit(c, p2D0, MID_X + 40, 72, 42, 74, '#f472b6');
      drawLCDDigit(c, p2D1, MID_X + (p2D0 > 0 ? 92 : 42), 72, 42, 74, '#f472b6');

      // Power Arena hexagonal bumpers
      for (const bp of bumpers) {
        c.save();
        c.translate(bp.x, bp.y);
        c.rotate(time * 0.8);
        c.shadowColor = '#fde047'; c.shadowBlur = bp.flash > 0 ? 22 : 10;
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          const x = Math.cos(a) * bp.r, y = Math.sin(a) * bp.r;
          if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.closePath();
        c.fillStyle = bp.flash > 0 ? '#fef08a' : '#1e293b';
        c.fill();
        c.strokeStyle = '#fde047'; c.lineWidth = 2.6; c.stroke();
        c.restore();
      }

      // Power Orbs
      for (const o of powerOrbs) {
        c.save();
        c.shadowColor = o.col; c.shadowBlur = 14;
        c.beginPath(); c.arc(o.x, o.y, o.r + Math.sin(time * 8) * 2, 0, TAU);
        c.fillStyle = o.col + '33'; c.fill();
        c.strokeStyle = o.col; c.lineWidth = 2.2; c.stroke();
        txt(c, o.label[0], o.x, o.y + 1, 13, '#fff', 'center', 900);
        c.restore();
      }

      // Blazing Ball Comet Trail
      const hot = rally >= 6 || Math.abs(ball.spin) > 0.7;
      for (let i = ball.trail.length - 1; i >= 0; i--) {
        const tr = ball.trail[i];
        const a = (1 - i / ball.trail.length) * 0.55;
        const r = ball.r * (1 - i / ball.trail.length * 0.72);
        c.fillStyle = hot ? `rgba(253,224,71,${a.toFixed(2)})` : `rgba(56,189,248,${a.toFixed(2)})`;
        c.beginPath(); c.arc(tr.x, tr.y, r, 0, TAU); c.fill();
      }

      // Glowing Energy Ball
      c.save();
      c.shadowColor = hot ? '#fde047' : '#e0f2fe';
      c.shadowBlur = 16;
      c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, TAU);
      c.fillStyle = '#ffffff'; c.fill();
      c.restore();

      // Glowing Neon Paddles
      for (const [p, col, hi] of [[p1, '#38bdf8', '#e0f2fe'], [p2, '#f472b6', '#fce7f3']]) {
        c.save();
        c.shadowColor = col;
        c.shadowBlur = p.flash > 0 ? 22 : 12;
        rr(c, p.x - 8, p.y - p.h / 2, 16, p.h, 8, p.flash > 0 ? '#fff' : col, hi, 2);
        c.restore();
      }

      // Top HUD bar
      hud.pill(40, 8, 172, 28, duo ? 'P1 (W/S)' : 'YOU', '#38bdf8');
      hud.pill(MID_X - 96, 8, 192, 28, rally > 0 ? `RALLY ×${rally}` : (powerMode ? 'POWER ARENA' : 'FIRST TO 11'), rally >= 6 ? '#fde047' : '#94a3b8');
      hud.pill(R - 172, 8, 172, 28, duo ? 'P2 (↑/↓)' : 'CPU', '#f472b6');
      drawScanlines(c, 0.04);
    }
  };
}

registerGame({
  id: 'pong',
  title: 'Neon Pong',
  cat: 'Arcade',
  counterpart: 'Pong',
  create: createPong,
  description: 'Razor-sharp arcade paddle showdown with angle control, paddle-velocity Magnus spin curves, blazing rally speed-ups, Power Arena bumpers, and Local 2P!',
  guide: 'W S / ↑ ↓ / Mouse|Move paddle,Space / Click|Serve immediately',
  modes: ['Classic 11', 'Power Arena'],
  modeDetails: [
    'Pure first-to-11 paddle duel — slice with paddle motion to curve spin shots past the CPU.',
    'Neon hexagonal bumpers and arena power orbs (Giant Paddle, Turbo Smash & Rival Shrink)!'
  ],
  couch: [
    'First to 11 wins! Slice the ball while moving your paddle to impart curve spin and break through.',
    'W S|P1 Cyan paddle,↑ ↓|P2 Pink paddle,Drag on your half on touch'
  ],
  splitControls: [[], []],
  mastery: [
    'Strike the ball while actively moving your paddle to curve it with Magnus spin, and use paddle edges for sharp 58° cross-court winners!',
    'Win a rally of 8+ returns',
    'Score a curve-spin winner or clean ace',
    'Win a full match to 11 against the CPU'
  ],
  playTips: 'Hitting near the paddle tips sends the ball at steep angles that force long sprints. Combine a tip strike with opposite paddle movement to curve a wicked hook shot right past the defense!',
  aliases: 'pong table tennis paddle retro neon 1972 arcade two player 2p versus',
  soundBank: 6,
  controller: ['Space'],
  cover(h) {
    h.sky('#040713', '#0b1530', '#160928');
    // Segmented net
    for (let y = 18; y < 306; y += 26) h.rr(h.c, 297, y, 6, 15, 2, '#94a3b844');
    // Glowing neon rails
    h.rect(24, 16, 552, 5, '#38bdf8');
    h.rect(24, 299, 552, 5, '#f472b6');
    // Retro LCD 09 : 07
    drawLCDDigit(h.c, 9, 206, 36, 36, 62, '#38bdf855', '#ffffff08');
    drawLCDDigit(h.c, 7, 356, 36, 36, 62, '#f472b655', '#ffffff08');
    // Hex bumpers
    h.glow(300, 96, 34, '#fde04755');
    h.dot(300, 96, 18, '#fde047');
    h.dot(300, 96, 12, '#1e293b');
    // Curved blazing ball trail
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const bx = 110 + t * 340;
      const by = 225 - Math.sin(t * Math.PI) * 95 + h.float * 8;
      h.dot(bx, by, 5 + t * 9, i === 13 ? '#ffffff' : '#fde04744');
    }
    h.glow(450, 225 + h.float * 8, 52, '#fde04788');
    // Glowing paddles
    h.glow(68, 195 + h.tilt * 18, 58, '#38bdf866');
    h.rr(h.c, 58, 145 + h.tilt * 18, 20, 100, 10, '#38bdf8', '#e0f2fe', 2.5);
    h.glow(532, 130 - h.tilt * 18, 58, '#f472b666');
    h.rr(h.c, 522, 80 - h.tilt * 18, 20, 100, 10, '#f472b6', '#fce7f3', 2.5);
  }
});

// ============================================================================
// 8. SKY SHIELD (Missile Command)
// ============================================================================
function createMissile(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const mirvStorm = g.mode === 1;
  const GROUND_Y = 486;

  const stars = Array.from({ length: 85 }, () => ({
    x: rand(0, 960), y: rand(0, 420), r: rand(0.7, 2.0), p: rand(0, TAU)
  }));

  const CITY_XS = [176, 256, 336, 624, 704, 784];
  const SILO_XS = [76, 480, 884];

  let score = 0, nextRebuild = 5000, wave = 1, over = false, time = 0;
  let tallyTimer = 0, tallySummary = '';
  let nextChainId = 1;
  const chainCounts = new Map();

  let cities = CITY_XS.map(x => ({ x, y: GROUND_Y, alive: true }));
  let silos = SILO_XS.map((x, i) => ({ x, y: GROUND_Y - 12, ammo: 10, alive: true, speed: i === 1 ? 680 : 560 }));

  const cross = { x: 480, y: 240 };
  let pMissiles = []; // { sx, sy, x, y, tx, ty, vx, vy }
  let eMissiles = []; // { sx, sy, x, y, vx, vy, tx, ty, canSplit, splitY, smart, col }
  let blasts = [];    // { x, y, r, maxR, t, dur, chainId, friendly }
  let bomber = null;  // { x, y, vx, dropT }

  let waveBudget = 0, spawnCd = 0;

  function addScore(n, x, y, col = '#fde047') {
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (score >= 8000) g.medal(2);
    if (score >= nextRebuild) {
      nextRebuild += 5000;
      const dead = cities.find(ct => !ct.alive);
      if (dead) {
        dead.alive = true;
        g.fx('clear');
        g.popup(dead.x, dead.y - 34, 'CITY REBUILT!', '#4ade80');
        g.ring?.(dead.x, dead.y - 10, '#4ade80', 46);
      }
    }
  }

  function startWave() {
    for (const s of silos) { s.alive = true; s.ammo = 10; }
    pMissiles = [];
    eMissiles = [];
    blasts = [];
    bomber = null;
    waveBudget = (mirvStorm ? 14 : 11) + wave * 4;
    spawnCd = 0.6;
  }

  function spawnEnemySalvo() {
    const targets = [
      ...cities.filter(ct => ct.alive),
      ...silos.filter(s => s.alive)
    ];
    if (targets.length === 0) return;
    const count = Math.min(waveBudget, randInt(1, mirvStorm ? 3 : 2));
    const spd = (mirvStorm ? 68 : 54) + wave * 9;

    for (let k = 0; k < count; k++) {
      waveBudget--;
      const sx = rand(56, 904);
      const tgt = pick(targets);
      const dx = tgt.x - sx, dy = tgt.y - 24;
      const len = Math.hypot(dx, dy) || 1;
      const isSmart = wave >= 3 && gameRoll() < (mirvStorm ? 0.22 : 0.14);
      const canSplit = !isSmart && gameRoll() < (mirvStorm ? 0.48 : 0.24 + wave * 0.04);
      eMissiles.push({
        sx, sy: 24, x: sx, y: 24,
        vx: (dx / len) * spd, vy: (dy / len) * spd,
        tx: tgt.x, ty: tgt.y,
        canSplit, splitY: rand(120, 255),
        smart: isSmart,
        col: isSmart ? '#facc15' : (canSplit ? '#e879f9' : '#fb7185')
      });
    }

    // Spawn Cruise Bomber on Wave 2+
    if (!bomber && wave >= 2 && gameRoll() < 0.24) {
      const left = gameRoll() < 0.5;
      bomber = {
        x: left ? -28 : 988,
        y: rand(105, 195),
        vx: (left ? 1 : -1) * (88 + wave * 8),
        dropT: 1.5
      };
    }
  }

  function fireInterceptor(tx, ty, forcedIdx = -1) {
    if (over || tallyTimer > 0) return;
    const clampedY = clamp(ty, 40, GROUND_Y - 34);
    const clampedX = clamp(tx, 24, 936);

    let chosen = null;
    if (forcedIdx >= 0 && forcedIdx < 3) {
      const s = silos[forcedIdx];
      if (s.alive && s.ammo > 0) chosen = s;
    }
    if (!chosen) {
      let bestDist = Infinity;
      for (const s of silos) {
        if (!s.alive || s.ammo <= 0) continue;
        const d = dist(s.x, s.y, clampedX, clampedY);
        if (d < bestDist) { bestDist = d; chosen = s; }
      }
    }
    if (!chosen) {
      g.fx('tap');
      return;
    }

    chosen.ammo--;
    const dx = clampedX - chosen.x, dy = clampedY - chosen.y;
    const len = Math.hypot(dx, dy) || 1;
    pMissiles.push({
      sx: chosen.x, sy: chosen.y - 10,
      x: chosen.x, y: chosen.y - 10,
      tx: clampedX, ty: clampedY,
      vx: (dx / len) * chosen.speed,
      vy: (dy / len) * chosen.speed
    });
    g.fx('shoot');
    g.note?.(74, 0.05, 'triangle', 0.12);
  }

  function spawnBlast(x, y, maxR, chainId = null, friendly = true) {
    const cid = chainId ?? nextChainId++;
    if (!chainCounts.has(cid)) chainCounts.set(cid, 0);
    blasts.push({ x, y, r: 6, maxR, t: 0, dur: 1.12, chainId: cid, friendly });
    g.fx('boom');
    g.shake(friendly ? 3.5 : 8);
    g.burst(x, y, friendly ? '#38bdf8' : '#f97316', friendly ? 10 : 22);
  }

  function finishWave() {
    const aliveCities = cities.filter(ct => ct.alive).length;
    if (aliveCities === 0) {
      over = true;
      g.over('SKYLINE FALLEN', `Survived to Wave ${wave}`);
      return;
    }
    if (wave >= 2 && aliveCities >= 4) g.medal(1);
    if (wave >= 5) g.medal(2);

    const mult = Math.min(6, Math.ceil(wave / 2));
    const remAmmo = silos.reduce((a, s) => a + (s.alive ? s.ammo : 0), 0);
    const cityBonus = aliveCities * 100 * mult;
    const ammoBonus = remAmmo * 10 * mult;
    addScore(cityBonus + ammoBonus, 480, 210, '#4ade80');
    g.fx('clear');
    g.ring?.(480, 260, '#38bdf8', 150);
    tallySummary = `${aliveCities} Cities (+${cityBonus}) · ${remAmmo} Missiles (+${ammoBonus})`;
    tallyTimer = 2.05;
  }

  startWave();

  return {
    key(code) {
      if (code === 'Space' || code === 'Enter') fireInterceptor(cross.x, cross.y);
      else if (code === 'Digit1' || code === 'KeyZ') fireInterceptor(cross.x, cross.y, 0);
      else if (code === 'Digit2' || code === 'KeyX') fireInterceptor(cross.x, cross.y, 1);
      else if (code === 'Digit3' || code === 'KeyC') fireInterceptor(cross.x, cross.y, 2);
    },
    pointer(type, x, y) {
      cross.x = clamp(x, 24, 936);
      cross.y = clamp(y, 40, GROUND_Y - 34);
      if (type === 'down') fireInterceptor(cross.x, cross.y);
    },
    update(dt) {
      if (over) return;
      time += dt;

      if (tallyTimer > 0) {
        tallyTimer -= dt;
        if (tallyTimer <= 0) { wave++; startWave(); }
        return;
      }

      // Keyboard crosshair steering
      const kx = Number(g.down('ArrowRight') || g.down('KeyD')) - Number(g.down('ArrowLeft') || g.down('KeyA'));
      const ky = Number(g.down('ArrowDown') || g.down('KeyS')) - Number(g.down('ArrowUp') || g.down('KeyW'));
      if (kx || ky) {
        const len = Math.hypot(kx, ky) || 1;
        cross.x = clamp(cross.x + (kx / len) * 440 * dt, 24, 936);
        cross.y = clamp(cross.y + (ky / len) * 440 * dt, 40, GROUND_Y - 34);
      }

      // Enemy salvo spawning
      if (waveBudget > 0) {
        spawnCd -= dt;
        if (spawnCd <= 0) {
          spawnEnemySalvo();
          spawnCd = Math.max(0.85, (mirvStorm ? 1.85 : 2.35) - wave * 0.14);
        }
      }

      // Update Cruise Bomber
      if (bomber) {
        bomber.x += bomber.vx * dt;
        bomber.dropT -= dt;
        if (bomber.dropT <= 0 && bomber.x > 100 && bomber.x < 860) {
          bomber.dropT = mirvStorm ? 1.5 : 2.2;
          const liveTargets = [...cities.filter(ct => ct.alive), ...silos.filter(s => s.alive)];
          if (liveTargets.length) {
            const tgt = pick(liveTargets);
            const dx = tgt.x - bomber.x, dy = tgt.y - bomber.y;
            const len = Math.hypot(dx, dy) || 1;
            const spd = 72 + wave * 8;
            eMissiles.push({
              sx: bomber.x, sy: bomber.y, x: bomber.x, y: bomber.y,
              vx: (dx / len) * spd, vy: (dy / len) * spd,
              tx: tgt.x, ty: tgt.y, canSplit: false, smart: false, col: '#fb923c'
            });
          }
        }
        // Check bomber hit by blast dome
        for (const bl of blasts) {
          if (dist(bomber.x, bomber.y, bl.x, bl.y) < bl.r + 14) {
            addScore(150 * Math.min(6, Math.ceil(wave / 2)), bomber.x, bomber.y, '#fde047');
            spawnBlast(bomber.x, bomber.y, 50, bl.chainId, true);
            bomber = null;
            break;
          }
        }
        if (bomber && (bomber.x < -50 || bomber.x > 1010)) bomber = null;
      }

      // Update Player Counter-Missiles
      for (let i = pMissiles.length - 1; i >= 0; i--) {
        const m = pMissiles[i];
        const prevD = dist(m.x, m.y, m.tx, m.ty);
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const newD = dist(m.x, m.y, m.tx, m.ty);
        if (newD < 12 || newD > prevD) {
          spawnBlast(m.tx, m.ty, 58, null, true);
          pMissiles.splice(i, 1);
        }
      }

      // Update Expanding/Contracting Plasma Blast Domes
      for (let i = blasts.length - 1; i >= 0; i--) {
        const bl = blasts[i];
        bl.t += dt;
        if (bl.t >= bl.dur) { blasts.splice(i, 1); continue; }
        const p = bl.t / bl.dur;
        bl.r = p < 0.5 ? bl.maxR * (p / 0.5) : p < 0.65 ? bl.maxR : bl.maxR * (1 - (p - 0.65) / 0.35);
      }

      // Update Enemy ICBMs / MIRVs / Smart Bombs
      const mult = Math.min(6, Math.ceil(wave / 2));
      for (let i = eMissiles.length - 1; i >= 0; i--) {
        const e = eMissiles[i];
        // Smart bomb dodges nearby blast domes slightly!
        if (e.smart) {
          for (const bl of blasts) {
            const d = dist(e.x, e.y, bl.x, bl.y);
            if (d < bl.r + 48 && d > bl.r) {
              e.x += Math.sign(e.x - bl.x || 1) * 75 * dt;
            }
          }
        }
        e.x += e.vx * dt;
        e.y += e.vy * dt;

        // MIRV mid-air split!
        if (e.canSplit && e.y >= e.splitY) {
          e.canSplit = false;
          const liveTargets = [...cities.filter(ct => ct.alive), ...silos.filter(s => s.alive)];
          const kids = mirvStorm ? 2 : (gameRoll() < 0.45 ? 2 : 1);
          const spd = Math.hypot(e.vx, e.vy);
          for (let k = 0; k < kids && liveTargets.length; k++) {
            const tgt = pick(liveTargets);
            const dx = tgt.x - e.x, dy = tgt.y - e.y;
            const len = Math.hypot(dx, dy) || 1;
            eMissiles.push({
              sx: e.x, sy: e.y, x: e.x, y: e.y,
              vx: (dx / len) * spd, vy: (dy / len) * spd,
              tx: tgt.x, ty: tgt.y, canSplit: false, smart: false, col: '#f472b6'
            });
          }
          g.burst(e.x, e.y, '#e879f9', 8);
        }

        // Caught inside a plasma blast dome -> CHAIN REACTION!
        let intercepted = false;
        for (const bl of blasts) {
          if (dist(e.x, e.y, bl.x, bl.y) <= bl.r + 4) {
            const pts = (e.smart ? 125 : 25) * mult;
            const cnt = (chainCounts.get(bl.chainId) || 0) + 1;
            chainCounts.set(bl.chainId, cnt);
            addScore(pts, e.x, e.y - 8, cnt >= 3 ? '#4ade80' : '#fde047');
            if (cnt === 3) {
              g.popup(e.x, e.y - 30, 'CHAIN ×3!', '#38bdf8');
              g.medal(0);
            } else if (cnt > 3) {
              g.popup(e.x, e.y - 30, `CHAIN ×${cnt}!`, '#fde047');
            }
            spawnBlast(e.x, e.y, 48, bl.chainId, true);
            eMissiles.splice(i, 1);
            intercepted = true;
            break;
          }
        }
        if (intercepted) continue;

        // Ground / City / Silo impact!
        if (e.y >= GROUND_Y - 6) {
          spawnBlast(e.x, GROUND_Y - 6, 44, null, false);
          g.flash?.('#ef4444', 0.22);
          for (const ct of cities) {
            if (ct.alive && Math.abs(ct.x - e.x) < 34) {
              ct.alive = false;
              g.burst(ct.x, ct.y - 10, '#ef4444', 28);
            }
          }
          for (const s of silos) {
            if (s.alive && Math.abs(s.x - e.x) < 34) {
              s.alive = false;
              s.ammo = 0;
              g.burst(s.x, s.y - 6, '#f97316', 24);
            }
          }
          eMissiles.splice(i, 1);
        }
      }

      // Check immediate defeat or wave clear
      if (cities.every(ct => !ct.alive) && blasts.length === 0) {
        over = true;
        g.over('ALL CITIES DESTROYED', `Defended through Wave ${wave}`);
        return;
      }
      if (waveBudget <= 0 && eMissiles.length === 0 && !bomber && pMissiles.length === 0 && blasts.length === 0) {
        finishWave();
      }
    },
    draw() {
      // Twilight-to-midnight horizon sky
      const sky = c.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, '#040615');
      sky.addColorStop(0.68, '#10102f');
      sky.addColorStop(1, '#261336');
      c.fillStyle = sky;
      c.fillRect(0, 0, 960, 540);

      for (const st of stars) {
        c.fillStyle = `rgba(224,242,254,${(0.3 + 0.55 * Math.sin(time * 2.2 + st.p)).toFixed(2)})`;
        c.fillRect(st.x, st.y, st.r, st.r);
      }

      // Incoming ICBM & MIRV contrails
      for (const e of eMissiles) {
        c.save();
        c.strokeStyle = e.col + 'cc';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(e.sx, e.sy);
        c.lineTo(e.x, e.y);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.shadowColor = e.col; c.shadowBlur = 10;
        c.beginPath(); c.arc(e.x, e.y, e.smart ? 5 : 3.5, 0, TAU); c.fill();
        c.restore();
      }

      // Cruise Bomber
      if (bomber) {
        c.save();
        c.translate(bomber.x, bomber.y);
        c.scale(Math.sign(bomber.vx), 1);
        c.fillStyle = '#e879f9';
        c.beginPath();
        c.moveTo(18, 0); c.lineTo(-14, -10); c.lineTo(-8, 0); c.lineTo(-14, 10); c.closePath();
        c.fill();
        c.fillStyle = '#fde047'; c.fillRect(4, -3, 6, 6);
        c.restore();
      }

      // Counter-Missile trails & locked target Xs
      for (const m of pMissiles) {
        c.strokeStyle = 'rgba(56,189,248,0.85)';
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(m.sx, m.sy); c.lineTo(m.x, m.y); c.stroke();
        c.fillStyle = '#e0f2fe';
        c.beginPath(); c.arc(m.x, m.y, 3, 0, TAU); c.fill();
        // Target lock marker
        c.strokeStyle = '#fde047';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(m.tx - 6, m.ty - 6); c.lineTo(m.tx + 6, m.ty + 6);
        c.moveTo(m.tx + 6, m.ty - 6); c.lineTo(m.tx - 6, m.ty + 6);
        c.stroke();
      }

      // Fortified Terrain & Hills
      c.fillStyle = '#422006';
      c.beginPath();
      c.moveTo(0, 540);
      c.lineTo(0, GROUND_Y);
      c.lineTo(36, GROUND_Y); c.lineTo(54, GROUND_Y - 22); c.lineTo(98, GROUND_Y - 22); c.lineTo(118, GROUND_Y);
      c.lineTo(440, GROUND_Y); c.lineTo(458, GROUND_Y - 22); c.lineTo(502, GROUND_Y - 22); c.lineTo(520, GROUND_Y);
      c.lineTo(842, GROUND_Y); c.lineTo(862, GROUND_Y - 22); c.lineTo(906, GROUND_Y - 22); c.lineTo(924, GROUND_Y);
      c.lineTo(960, GROUND_Y);
      c.lineTo(960, 540);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ca8a04';
      c.lineWidth = 2;
      c.stroke();

      // 6 Glowing Domed Skyline Cities
      for (const ct of cities) {
        if (!ct.alive) {
          c.fillStyle = '#1e293b';
          c.fillRect(ct.x - 22, ct.y - 5, 44, 6);
          continue;
        }
        // Protective faint dome arc
        c.beginPath();
        c.arc(ct.x, ct.y, 26, Math.PI, 0);
        c.fillStyle = 'rgba(56,189,248,0.14)'; c.fill();
        c.strokeStyle = 'rgba(125,211,252,0.45)'; c.lineWidth = 1.4; c.stroke();
        // Skyline towers
        const towers = [[-18,16,8],[-9,24,9],[1,20,8],[10,14,8]];
        for (const [ox, h, w] of towers) {
          c.fillStyle = '#0284c7';
          c.fillRect(ct.x + ox, ct.y - h, w, h);
          c.fillStyle = '#fde047';
          for (let wy = 4; wy < h - 3; wy += 5) {
            c.fillRect(ct.x + ox + 2, ct.y - h + wy, 2, 2);
            c.fillRect(ct.x + ox + 5, ct.y - h + wy, 2, 2);
          }
        }
      }

      // 3 Missile Silos with 10-missile pyramid counters
      for (const s of silos) {
        if (!s.alive) {
          txt(c, 'OUT', s.x, s.y + 18, 11, '#ef4444', 'center', 800);
          continue;
        }
        // Draw ammo pyramid (1 + 2 + 3 + 4 = 10)
        let drawn = 0;
        const rows = [1, 2, 3, 4];
        for (let r = 0; r < rows.length; r++) {
          for (let k = 0; k < rows[r]; k++) {
            if (drawn >= s.ammo) break;
            const mx = s.x + (k - (rows[r] - 1) / 2) * 9;
            const my = s.y - 4 + r * 8;
            c.fillStyle = '#38bdf8';
            c.fillRect(mx - 2, my - 4, 4, 7);
            c.fillStyle = '#fef08a';
            c.fillRect(mx - 1.5, my - 6, 3, 2);
            drawn++;
          }
        }
        if (s.ammo === 0) txt(c, 'EMPTY', s.x, s.y + 18, 10, '#f59e0b', 'center', 800);
      }

      // Expanding Glowing Plasma Blast Domes
      for (const bl of blasts) {
        const gRad = c.createRadialGradient(bl.x, bl.y, 2, bl.x, bl.y, Math.max(4, bl.r));
        if (bl.friendly) {
          gRad.addColorStop(0, '#ffffff');
          gRad.addColorStop(0.45, '#fde047cc');
          gRad.addColorStop(0.8, '#38bdf8aa');
          gRad.addColorStop(1, '#38bdf800');
        } else {
          gRad.addColorStop(0, '#fff7ed');
          gRad.addColorStop(0.5, '#f97316dd');
          gRad.addColorStop(1, '#ef444400');
        }
        c.fillStyle = gRad;
        c.beginPath(); c.arc(bl.x, bl.y, Math.max(2, bl.r), 0, TAU); c.fill();
      }

      // Crisp Targeting Crosshair
      c.save();
      c.translate(cross.x, cross.y);
      c.strokeStyle = '#4ade80';
      c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.stroke();
      c.beginPath();
      c.moveTo(-18, 0); c.lineTo(-6, 0); c.moveTo(6, 0); c.lineTo(18, 0);
      c.moveTo(0, -18); c.lineTo(0, -6); c.moveTo(0, 6); c.lineTo(0, 18);
      c.stroke();
      c.restore();

      // Top HUD
      const liveCities = cities.filter(ct => ct.alive).length;
      const totalAmmo = silos.reduce((a, s) => a + (s.alive ? s.ammo : 0), 0);
      hud.pill(18, 10, 134, 28, `WAVE ${wave}`, '#38bdf8');
      hud.pill(164, 10, 166, 28, mirvStorm ? 'MIRV STORM' : 'CITY DEFENSE', mirvStorm ? '#e879f9' : '#4ade80');
      hud.pill(342, 10, 152, 28, `CITIES ${liveCities}/6`, liveCities <= 2 ? '#f43f5e' : '#fde047');
      hud.pill(506, 10, 148, 28, `AMMO ${totalAmmo}`, totalAmmo <= 5 ? '#fb923c' : '#7dd3fc');

      if (tallyTimer > 0) {
        hud.banner(`WAVE ${wave} DEFENDED!`, tallySummary, Math.min(1, tallyTimer * 1.4), '#4ade80');
      }
      drawScanlines(c, 0.04);
    }
  };
}

registerGame({
  id: 'missile',
  title: 'Sky Shield',
  cat: 'Arcade',
  counterpart: 'Missile Command',
  create: createMissile,
  description: 'Defend 6 glowing domed skyline cities from incoming ICBMs, splitting MIRVs, and bombers using 3 missile silo batteries and chain-reacting plasma blast domes!',
  guide: 'Mouse / Arrows|Aim crosshair,Click / Space|Fire nearest silo,1 2 3 / Z X C|Fire Left / Center / Right silo',
  modes: ['City Defense', 'MIRV Storm'],
  modeDetails: [
    'Classic escalating missile defense with 10 ammo per silo, wave bonuses, and city rebuilds every 5,000 pts.',
    'Heavy splitting MIRV waves and aggressive bombers — chain-detonate plasma domes to survive!'
  ],
  mastery: [
    'Lead your interceptor shots slightly ahead of incoming ICBMs so the expanding blast dome catches multiple warheads in a chain reaction!',
    'Catch 3+ incoming missiles in a single chain blast',
    'Survive Wave 2 with at least 4 cities intact',
    'Reach Wave 5 or score 8,000+ points'
  ],
  playTips: 'The Center Silo launches faster interceptors than the Left and Right batteries — save it for emergency low-altitude threats! Shooting a MIRV before it splits prevents 2–3 extra warheads from flooding your airspace.',
  aliases: 'missile command icbm mirv defense cities silo blast crosshair retro arcade 1980',
  soundBank: 2,
  controller: ['Space', 'Digit1', 'Digit2', 'Digit3'],
  cover(h) {
    h.sky('#040717', '#131034', '#2a1238');
    h.stars(70);
    // Incoming red/magenta ICBM & MIRV contrails
    h.line(95, 0, 240, 145, '#fb7185', 3);
    h.line(240, 145, 195, 225, '#f472b6', 2.5);
    h.line(240, 145, 295, 210, '#f472b6', 2.5);
    h.line(485, 0, 390, 158, '#e879f9', 3);
    h.line(350, 0, 325, 130, '#fb7185', 3);
    // Counter-missile trails from silos
    h.line(58, 266, 232, 135, '#38bdf8', 2.5);
    h.line(300, 266, 392, 152, '#38bdf8', 2.5);
    // Radiant plasma blast domes
    h.glow(232, 135, 76, '#fde047cc');
    h.dot(232, 135, 42 + h.float * 4, '#38bdf888');
    h.dot(232, 135, 26, '#fef08a');
    h.glow(392, 152, 68, '#38bdf8cc');
    h.dot(392, 152, 34 - h.float * 3, '#fde047aa');
    h.dot(392, 152, 18, '#ffffff');
    // Ground & hills
    h.path([0,320, 0,282, 34,282, 50,260, 74,260, 92,282, 272,282, 288,260, 312,260, 328,282, 508,282, 524,260, 548,260, 566,282, 600,282, 600,320], '#451a03');
    // Glowing domed skyline cities
    for (const cx of [145, 218, 382, 455]) {
      h.glow(cx, 276, 36, '#38bdf855');
      h.rect(cx - 16, 264, 10, 18, '#0284c7');
      h.rect(cx - 4, 254, 11, 28, '#38bdf8');
      h.rect(cx + 9, 266, 9, 16, '#0284c7');
    }
  }
});

// ============================================================================
// 9. BLAST GRID (Bomberman) — + Local 2P Couch Mode!
// ============================================================================
function createBomber(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const dungeon = g.mode === 1;
  const duo = g.mode === 2;

  const COLS = 13, ROWS = 11, CELL = 44;
  const OX = 194, OY = 28; // 572x484 fortress centered
  const cxOf = col => OX + (col + 0.5) * CELL;
  const cyOf = row => OY + (row + 0.5) * CELL;

  let score = 0, round = 1, over = false, time = 0;
  let roundTimer = 0, roundMsg = '', p1Wins = 0, p2Wins = 0;
  let powerupsCollected = 0;

  let grid = [];      // 0=empty, 1=steel, 2=brick
  let hidden = [];    // null | { kind:'flame'|'bomb'|'speed'|'shield'|'exit' }
  let pickups = [];   // { col, row, kind }
  let bombs = [];     // { col, row, ownerId, fuse, range, passIds:Set, chainId }
  let flames = [];    // { col, row, t, dur, center }
  let players = [];   // { id, x, y, col, row, alive, isBot, color, visor, maxBombs, range, speed, shield, aiCd, walk }
  let monsters = [];  // Dungeon Clear enemies: { kind:'balloom'|'oneal', x, y, dirX, dirY, speed, alive }
  let exitTile = null;
  let nextChain = 1;
  const chainTotals = new Map();

  let ptrDown = false, ptrX = 480, ptrY = 270;
  const BOMB_BTN = { x: 786, y: 408, w: 156, h: 74 };

  function addScore(n, x, y, col = '#fde047') {
    if (duo) return;
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
  }

  function makePlayer(id, col, row, isBot, color, visor) {
    return {
      id, x: cxOf(col), y: cyOf(row), col, row, alive: true, isBot,
      color, visor, maxBombs: 1, range: 2, speed: 156, shield: false,
      aiCd: rand(0.1, 0.35), walk: 0, invuln: 0
    };
  }

  function buildArena() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    hidden = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    pickups = [];
    bombs = [];
    flames = [];
    monsters = [];
    exitTile = null;

    const safe = new Set([
      '1,1','2,1','1,2',
      '11,1','10,1','11,2',
      '1,9','2,9','1,8',
      '11,9','10,9','11,8'
    ]);

    const brickCoords = [];
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        if (r === 0 || r === ROWS - 1 || col === 0 || col === COLS - 1 || (r % 2 === 0 && col % 2 === 0)) {
          grid[r][col] = 1; // Steel pillar
        } else if (!safe.has(`${col},${r}`) && gameRoll() < 0.62) {
          grid[r][col] = 2; // Destructible brick
          brickCoords.push([col, r]);
        }
      }
    }

    // Hide power-ups under bricks
    for (let i = brickCoords.length - 1; i > 0; i--) {
      const j = Math.floor(gameRoll() * (i + 1));
      [brickCoords[i], brickCoords[j]] = [brickCoords[j], brickCoords[i]];
    }
    const powerPool = ['flame', 'bomb', 'speed', 'flame', 'bomb', 'speed', 'flame', 'bomb', 'shield'];
    let idx = 0;
    if (dungeon && brickCoords.length) {
      const [ec, er] = brickCoords[idx++];
      hidden[er][ec] = { kind: 'exit' };
    }
    for (const kind of powerPool) {
      if (idx >= brickCoords.length) break;
      const [bc, br] = brickCoords[idx++];
      hidden[br][bc] = { kind };
    }

    if (duo) {
      players = [
        makePlayer(1, 1, 1, false, '#38bdf8', '#fde047'),
        makePlayer(2, 11, 9, false, '#f472b6', '#fef08a')
      ];
    } else if (dungeon) {
      const prev = players[0];
      const p1 = makePlayer(1, 1, 1, false, '#38bdf8', '#fde047');
      if (prev && round > 1) {
        p1.maxBombs = prev.maxBombs;
        p1.range = prev.range;
        p1.speed = prev.speed;
        p1.shield = prev.shield;
      }
      players = [p1];
      // Spawn wandering Ballooms & chasing O'Neals on open cells far from P1
      const openFar = [];
      for (let r = 1; r < ROWS - 1; r++) {
        for (let col = 1; col < COLS - 1; col++) {
          if (grid[r][col] === 0 && col + r >= 6) openFar.push([col, r]);
        }
      }
      const mCount = Math.min(openFar.length, 4 + round);
      for (let i = 0; i < mCount; i++) {
        const pickIdx = Math.floor(gameRoll() * openFar.length);
        const [mc, mr] = openFar.splice(pickIdx, 1)[0];
        const kind = i >= 2 && (round >= 2 || i % 2 === 1) ? 'oneal' : 'balloom';
        monsters.push({
          kind, x: cxOf(mc), y: cyOf(mr),
          dirX: gameRoll() < 0.5 ? 1 : -1, dirY: 0,
          speed: (kind === 'oneal' ? 105 : 82) + round * 8,
          alive: true
        });
      }
    } else {
      // Arena Brawl: P1 vs 3 Smart AI Bomber Bots!
      players = [
        makePlayer(1, 1, 1, false, '#38bdf8', '#fde047'),
        makePlayer(2, 11, 1, true, '#f43f5e', '#fef08a'),
        makePlayer(3, 1, 9, true, '#4ade80', '#fef08a'),
        makePlayer(4, 11, 9, true, '#a855f7', '#fef08a')
      ];
    }
  }

  function bombAt(col, row) {
    return bombs.find(b => b.col === col && b.row === row);
  }

  function placeBomb(p) {
    if (!p.alive || over || roundTimer > 0) return false;
    const activeOwned = bombs.filter(b => b.ownerId === p.id).length;
    if (activeOwned >= p.maxBombs) return false;
    const bc = clamp(Math.floor((p.x - OX) / CELL), 1, COLS - 2);
    const br = clamp(Math.floor((p.y - OY) / CELL), 1, ROWS - 2);
    if (grid[br][bc] !== 0 || bombAt(bc, br)) return false;

    const passIds = new Set();
    for (const pl of players) {
      if (pl.alive && Math.abs(pl.x - cxOf(bc)) < CELL * 0.72 && Math.abs(pl.y - cyOf(br)) < CELL * 0.72) {
        passIds.add(pl.id);
      }
    }
    bombs.push({ col: bc, row: br, ownerId: p.id, fuse: 2.35, range: p.range, passIds, chainId: null });
    g.fx('tap');
    g.note?.(48, 0.05, 'triangle', 0.14);
    return true;
  }

  function detonateBomb(b, inheritChain = null) {
    const idx = bombs.indexOf(b);
    if (idx >= 0) bombs.splice(idx, 1);

    const cid = inheritChain ?? nextChain++;
    const cnt = (chainTotals.get(cid) || 0) + 1;
    chainTotals.set(cid, cnt);
    if (cnt >= 2 && !duo) {
      g.medal(0);
      g.popup(cxOf(b.col), cyOf(b.row) - 18, `CHAIN ×${cnt}!`, '#fde047');
    }

    g.fx('boom');
    g.shake(6);
    g.burst(cxOf(b.col), cyOf(b.row), '#fb923c', 18);
    g.ring?.(cxOf(b.col), cyOf(b.row), '#fde047', 42);

    const addFlame = (col, row, center = false) => {
      flames.push({ col, row, t: 0.42, dur: 0.42, center });
      // Chain detonate any bomb touched by flame!
      const other = bombAt(col, row);
      if (other) detonateBomb(other, cid);
    };

    addFlame(b.col, b.row, true);
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dx, dy] of dirs) {
      for (let step = 1; step <= b.range; step++) {
        const nc = b.col + dx * step, nr = b.row + dy * step;
        if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) break;
        if (grid[nr][nc] === 1) break; // Steel blocks flame
        if (grid[nr][nc] === 2) {
          grid[nr][nc] = 0;
          addFlame(nc, nr, false);
          if (b.ownerId === 1) addScore(20);
          g.burst(cxOf(nc), cyOf(nr), '#ea580c', 10);
          const hid = hidden[nr][nc];
          if (hid) {
            hidden[nr][nc] = null;
            if (hid.kind === 'exit') exitTile = { col: nc, row: nr };
            else pickups.push({ col: nc, row: nr, kind: hid.kind });
          }
          break; // Brick absorbs rest of beam
        }
        addFlame(nc, nr, false);
      }
    }
  }

  // Danger map for smart AI bomber bots
  function buildDangerMap() {
    const d = Array.from({ length: ROWS }, () => Uint8Array.from({ length: COLS }));
    for (const fl of flames) d[fl.row][fl.col] = 2;
    for (const b of bombs) {
      d[b.row][b.col] = 1;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        for (let s = 1; s <= b.range; s++) {
          const nc = b.col + dx * s, nr = b.row + dy * s;
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS || grid[nr][nc] !== 0) break;
          d[nr][nc] = Math.max(d[nr][nc], 1);
        }
      }
    }
    return d;
  }

  function cellBlocked(col, row, playerId) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
    if (grid[row][col] !== 0) return true;
    const b = bombAt(col, row);
    if (b && !b.passIds.has(playerId)) return true;
    return false;
  }

  function moveCharacter(p, ix, iy, dt) {
    if (!ix && !iy) return;
    p.walk += dt * 13;
    const spd = p.speed;
    let nx = p.x + ix * spd * dt;
    let ny = p.y + iy * spd * dt;
    const curC = clamp(Math.floor((p.x - OX) / CELL), 1, COLS - 2);
    const curR = clamp(Math.floor((p.y - OY) / CELL), 1, ROWS - 2);

    // Smooth corner-slide assist around steel pillars!
    if (ix !== 0) {
      const targetY = cyOf(curR);
      if (Math.abs(p.y - targetY) < 16) ny += clamp((targetY - ny) * 14, -180, 180) * dt;
    } else if (iy !== 0) {
      const targetX = cxOf(curC);
      if (Math.abs(p.x - targetX) < 16) nx += clamp((targetX - nx) * 14, -180, 180) * dt;
    }

    const r = 14;
    // Try X axis
    const testColX = Math.floor((nx + Math.sign(ix) * r - OX) / CELL);
    const topR = Math.floor((p.y - r * 0.7 - OY) / CELL);
    const botR = Math.floor((p.y + r * 0.7 - OY) / CELL);
    if (ix !== 0 && !cellBlocked(testColX, topR, p.id) && !cellBlocked(testColX, botR, p.id)) {
      p.x = nx;
    }
    // Try Y axis
    const testRowY = Math.floor((ny + Math.sign(iy) * r - OY) / CELL);
    const leftC = Math.floor((p.x - r * 0.7 - OX) / CELL);
    const rightC = Math.floor((p.x + r * 0.7 - OX) / CELL);
    if (iy !== 0 && !cellBlocked(leftC, testRowY, p.id) && !cellBlocked(rightC, testRowY, p.id)) {
      p.y = ny;
    }
    p.col = clamp(Math.floor((p.x - OX) / CELL), 1, COLS - 2);
    p.row = clamp(Math.floor((p.y - OY) / CELL), 1, ROWS - 2);
  }

  function stepBotAI(bot, danger, dt) {
    bot.aiCd -= dt;
    const bc = bot.col, br = bot.row;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];

    // BFS to find nearest safe tile if in danger
    if (danger[br][bc] > 0) {
      const q = [[bc, br, null]];
      const seen = new Set([`${bc},${br}`]);
      let escapeDir = null;
      while (q.length) {
        const [cc, cr, firstD] = q.shift();
        if (danger[cr][cc] === 0 && firstD) { escapeDir = firstD; break; }
        for (const [dx, dy] of dirs) {
          const nc = cc + dx, nr = cr + dy, key = `${nc},${nr}`;
          if (seen.has(key) || cellBlocked(nc, nr, bot.id) || danger[nr][nc] === 2) continue;
          seen.add(key);
          q.push([nc, nr, firstD || [dx, dy]]);
        }
      }
      if (escapeDir) {
        moveCharacter(bot, escapeDir[0], escapeDir[1], dt);
        return;
      }
    }

    // Move toward pickup, rival, or brick
    if (bot.aiCd <= 0) {
      bot.aiCd = rand(0.28, 0.55);
      const valid = dirs.filter(([dx, dy]) => !cellBlocked(bc + dx, br + dy, bot.id) && danger[br + dy][bc + dx] === 0);
      if (valid.length) {
        // Check if adjacent to a brick or rival -> plant bomb if escape exists!
        const adjTarget = dirs.some(([dx, dy]) => {
          const nc = bc + dx, nr = br + dy;
          if (grid[nr]?.[nc] === 2) return true;
          return players.some(o => o.alive && o.id !== bot.id && dist(o.x, o.y, bot.x, bot.y) < CELL * 1.8);
        });
        if (adjTarget && valid.length >= 1 && gameRoll() < 0.65) {
          // Verify at least 1 two-step escape tile off our cross axis
          const hasEscape = valid.some(([dx, dy]) => {
            const nc = bc + dx, nr = br + dy;
            return dirs.some(([ex, ey]) => !(ex === -dx && ey === -dy) && !cellBlocked(nc + ex, nr + ey, bot.id) && danger[nr + ey][nc + ex] === 0);
          });
          if (hasEscape) placeBomb(bot);
        }
        // Bias toward nearest pickup or enemy
        let goalX = players[0].x, goalY = players[0].y;
        if (pickups.length) { goalX = cxOf(pickups[0].col); goalY = cyOf(pickups[0].row); }
        valid.sort((a, b) => dist(cxOf(bc + a[0]), cyOf(br + a[1]), goalX, goalY) - dist(cxOf(bc + b[0]), cyOf(br + b[1]), goalX, goalY));
        bot.aiDir = gameRoll() < 0.72 ? valid[0] : pick(valid);
      } else {
        bot.aiDir = [0, 0];
      }
    }
    if (bot.aiDir) moveCharacter(bot, bot.aiDir[0], bot.aiDir[1], dt);
  }

  function hitPlayer(p) {
    if (!p.alive || p.invuln > 0) return;
    if (p.shield) {
      p.shield = false;
      p.invuln = 1.6;
      g.fx('click');
      g.ring?.(p.x, p.y, '#38bdf8', 36);
      g.popup(p.x, p.y - 16, 'SHIELD SAVED!', '#38bdf8');
      return;
    }
    p.alive = false;
    g.fx('boom');
    g.shake(8);
    g.burst(p.x, p.y, p.color, 26);
  }

  buildArena();

  return {
    key(code) {
      if (code === 'Space') placeBomb(players[0]);
      if (duo && (code === 'Enter' || code === 'ShiftRight')) placeBomb(players[1]);
    },
    pointer(type, x, y, btn) {
      if (duo) return;
      if (type === 'down') {
        if (hud.hitRect(x, y, BOMB_BTN.x, BOMB_BTN.y, BOMB_BTN.w, BOMB_BTN.h) || btn === 2 || dist(x, y, players[0].x, players[0].y) < 30) {
          placeBomb(players[0]);
          return;
        }
        ptrDown = true; ptrX = x; ptrY = y;
      } else if (type === 'move') {
        ptrX = x; ptrY = y;
      } else if (type === 'up') {
        ptrDown = false;
      }
    },
    update(dt) {
      if (over) return;
      time += dt;

      if (roundTimer > 0) {
        roundTimer -= dt;
        if (roundTimer <= 0) {
          if (duo && (p1Wins >= 2 || p2Wins >= 2)) {
            over = true;
            g.over(p1Wins > p2Wins ? 'PLAYER 1 WINS!' : 'PLAYER 2 WINS!', `Match ${p1Wins} – ${p2Wins}`);
            return;
          }
          round++;
          buildArena();
        }
        return;
      }

      // Release bomb pass-through once player walks off placed bomb
      for (const b of bombs) {
        for (const pid of [...b.passIds]) {
          const pl = players.find(x => x.id === pid);
          if (!pl || Math.abs(pl.x - cxOf(b.col)) > CELL * 0.78 || Math.abs(pl.y - cyOf(b.row)) > CELL * 0.78) {
            b.passIds.delete(pid);
          }
        }
      }

      // Player 1 Input
      const p1 = players[0];
      if (p1.alive) {
        if (p1.invuln > 0) p1.invuln -= dt;
        let ix = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
        let iy = Number(g.down('KeyS') || (!duo && g.down('ArrowDown'))) - Number(g.down('KeyW') || (!duo && g.down('ArrowUp')));
        if (!duo && ptrDown && !ix && !iy) {
          const dx = ptrX - p1.x, dy = ptrY - p1.y;
          if (Math.hypot(dx, dy) > 14) {
            if (Math.abs(dx) > Math.abs(dy)) ix = Math.sign(dx); else iy = Math.sign(dy);
          }
        }
        moveCharacter(p1, ix, iy, dt);
      }

      // Player 2 (Local 2P)
      if (duo && players[1]?.alive) {
        const p2 = players[1];
        if (p2.invuln > 0) p2.invuln -= dt;
        const ix = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
        const iy = Number(g.down('ArrowDown')) - Number(g.down('ArrowUp'));
        moveCharacter(p2, ix, iy, dt);
      }

      // AI Bomber Bots
      const danger = buildDangerMap();
      for (const pl of players) {
        if (pl.alive && pl.isBot) {
          if (pl.invuln > 0) pl.invuln -= dt;
          stepBotAI(pl, danger, dt);
        }
      }

      // Pickups collection
      for (const pl of players) {
        if (!pl.alive) continue;
        for (let i = pickups.length - 1; i >= 0; i--) {
          const pk = pickups[i];
          if (pk.col === pl.col && pk.row === pl.row) {
            if (pk.kind === 'flame') pl.range = Math.min(6, pl.range + 1);
            else if (pk.kind === 'bomb') pl.maxBombs = Math.min(6, pl.maxBombs + 1);
            else if (pk.kind === 'speed') pl.speed = Math.min(235, pl.speed + 24);
            else if (pk.kind === 'shield') pl.shield = true;
            g.fx('score');
            g.burst(cxOf(pk.col), cyOf(pk.row), '#fde047', 12);
            const lbl = { flame: 'FLAME +', bomb: 'BOMB +', speed: 'SPEED +', shield: 'SHIELD!' }[pk.kind];
            g.popup(pl.x, pl.y - 18, lbl, '#fde047');
            if (pl.id === 1) {
              addScore(100);
              powerupsCollected++;
              if (powerupsCollected >= 3) g.medal(1);
            }
            pickups.splice(i, 1);
          }
        }
      }

      // Update Bombs Fuse
      for (let i = bombs.length - 1; i >= 0; i--) {
        bombs[i].fuse -= dt;
        if (bombs[i].fuse <= 0) detonateBomb(bombs[i]);
      }

      // Update Flames & Harm Check
      for (let i = flames.length - 1; i >= 0; i--) {
        const fl = flames[i];
        fl.t -= dt;
        for (const pl of players) {
          if (pl.alive && pl.col === fl.col && pl.row === fl.row) hitPlayer(pl);
        }
        for (const m of monsters) {
          if (m.alive && Math.floor((m.x - OX) / CELL) === fl.col && Math.floor((m.y - OY) / CELL) === fl.row) {
            m.alive = false;
            addScore(m.kind === 'oneal' ? 200 : 100, m.x, m.y, '#4ade80');
            g.fx('hit');
            g.burst(m.x, m.y, m.kind === 'oneal' ? '#38bdf8' : '#fb923c', 16);
          }
        }
        if (fl.t <= 0) flames.splice(i, 1);
      }

      // Update Dungeon Monsters
      for (const m of monsters) {
        if (!m.alive) continue;
        const mc = clamp(Math.floor((m.x - OX) / CELL), 1, COLS - 2);
        const mr = clamp(Math.floor((m.y - OY) / CELL), 1, ROWS - 2);
        if (dist(m.x, m.y, cxOf(mc), cyOf(mr)) < 4) {
          const valid = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx, dy]) => grid[mr + dy][mc + dx] === 0 && !bombAt(mc + dx, mr + dy));
          if (valid.length) {
            if (m.kind === 'oneal' && gameRoll() < 0.72) {
              valid.sort((a, b) => dist(cxOf(mc + a[0]), cyOf(mr + a[1]), p1.x, p1.y) - dist(cxOf(mc + b[0]), cyOf(mr + b[1]), p1.x, p1.y));
              m.dirX = valid[0][0]; m.dirY = valid[0][1];
            } else {
              const noRev = valid.filter(([dx, dy]) => !(dx === -m.dirX && dy === -m.dirY));
              const chosen = pick(noRev.length ? noRev : valid);
              m.dirX = chosen[0]; m.dirY = chosen[1];
            }
          }
        }
        const nx = m.x + m.dirX * m.speed * dt;
        const ny = m.y + m.dirY * m.speed * dt;
        const nc = Math.floor((nx + m.dirX * 15 - OX) / CELL);
        const nr = Math.floor((ny + m.dirY * 15 - OY) / CELL);
        if (grid[nr]?.[nc] === 0 && !bombAt(nc, nr)) { m.x = nx; m.y = ny; }
        else { m.dirX = -m.dirX; m.dirY = -m.dirY; }

        if (p1.alive && dist(m.x, m.y, p1.x, p1.y) < 24) hitPlayer(p1);
      }

      // Win / Loss Checks per Mode
      if (duo) {
        const a1 = players[0].alive, a2 = players[1].alive;
        if (!a1 || !a2) {
          if (a1 && !a2) { p1Wins++; roundMsg = 'PLAYER 1 TAKES THE ROUND!'; }
          else if (a2 && !a1) { p2Wins++; roundMsg = 'PLAYER 2 TAKES THE ROUND!'; }
          else roundMsg = 'DOUBLE KO — DRAW ROUND!';
          g.score(Math.max(p1Wins, p2Wins) * 500);
          g.fx('clear');
          roundTimer = 1.65;
        }
      } else if (dungeon) {
        if (!p1.alive) {
          over = true;
          g.over('BLASTED IN DUNGEON', `Cleared ${round - 1} Stage${round === 2 ? '' : 's'}`);
          return;
        }
        const foesLeft = monsters.filter(m => m.alive).length;
        if (foesLeft === 0 && exitTile && p1.col === exitTile.col && p1.row === exitTile.row) {
          addScore(500 + round * 150, p1.x, p1.y - 20, '#4ade80');
          if (round >= 2) g.medal(2);
          g.fx('clear');
          roundMsg = `STAGE ${round} CLEARED!`;
          roundTimer = 1.5;
        }
      } else {
        // Arena Brawl
        const aliveBots = players.slice(1).filter(b => b.alive).length;
        if (!p1.alive) {
          over = true;
          g.over('ARENA KNOCKOUT', `Survived to Round ${round}`);
        } else if (aliveBots === 0) {
          addScore(600 + round * 200, p1.x, p1.y - 20, '#4ade80');
          g.medal(2);
          g.fx('clear');
          roundMsg = `ROUND ${round} CHAMPION!`;
          roundTimer = 1.65;
        }
      }
    },
    draw() {
      c.fillStyle = '#070a13';
      c.fillRect(0, 0, 960, 540);

      // Arena grass/stone floor
      c.fillStyle = '#14532d';
      c.fillRect(OX, OY, COLS * CELL, ROWS * CELL);
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const x = OX + col * CELL, y = OY + r * CELL;
          if ((r + col) % 2 === 0) {
            c.fillStyle = 'rgba(255,255,255,0.035)';
            c.fillRect(x, y, CELL, CELL);
          }
          if (grid[r][col] === 1) {
            // Indestructible Beveled Steel Pillar
            rr(c, x + 1, y + 1, CELL - 2, CELL - 2, 5, '#475569', '#94a3b8', 1.5);
            rr(c, x + 6, y + 6, CELL - 12, CELL - 12, 3, '#334155');
            c.fillStyle = '#cbd5e1';
            c.fillRect(x + 5, y + 5, 3, 3); c.fillRect(x + CELL - 8, y + 5, 3, 3);
            c.fillRect(x + 5, y + CELL - 8, 3, 3); c.fillRect(x + CELL - 8, y + CELL - 8, 3, 3);
          } else if (grid[r][col] === 2) {
            // Destructible Terracotta Brick Wall
            rr(c, x + 1, y + 1, CELL - 2, CELL - 2, 4, '#c2410c', '#fb923c', 1.2);
            c.fillStyle = '#7c2d12';
            c.fillRect(x + 2, y + 14, CELL - 4, 2);
            c.fillRect(x + 2, y + 29, CELL - 4, 2);
            c.fillRect(x + 20, y + 2, 2, 12);
            c.fillRect(x + 11, y + 16, 2, 13);
            c.fillRect(x + 31, y + 16, 2, 13);
            c.fillRect(x + 22, y + 31, 2, 11);
          }
        }
      }

      // Dungeon Exit Portal
      if (exitTile) {
        const ex = cxOf(exitTile.col), ey = cyOf(exitTile.row);
        const open = monsters.every(m => !m.alive);
        c.save();
        c.shadowColor = open ? '#4ade80' : '#94a3b8'; c.shadowBlur = open ? 16 : 4;
        rr(c, ex - 16, ey - 16, 32, 32, 8, open ? '#15803d' : '#1e293b', open ? '#86efac' : '#64748b', 2.4);
        txt(c, 'EXIT', ex, ey + 1, 10, open ? '#fef08a' : '#94a3b8', 'center', 900);
        c.restore();
      }

      // Power-Up Pickups
      for (const pk of pickups) {
        const px = cxOf(pk.col), py = cyOf(pk.row);
        const meta = {
          flame: ['#ef4444', 'F+'], bomb: ['#38bdf8', 'B+'],
          speed: ['#fde047', 'S+'], shield: ['#4ade80', 'SH']
        }[pk.kind];
        const bob = Math.sin(time * 7 + pk.col) * 2;
        rr(c, px - 14, py - 14 + bob, 28, 28, 7, '#0f172a', meta[0], 2.2);
        txt(c, meta[1], px, py + 1 + bob, 12, meta[0], 'center', 900);
      }

      // Pulsing Timed Bombs
      for (const b of bombs) {
        const bx = cxOf(b.col), by = cyOf(b.row);
        const pulse = 1 + Math.sin(time * (b.fuse < 0.8 ? 28 : 12)) * 0.12;
        c.save();
        c.translate(bx, by);
        c.scale(pulse, pulse);
        c.beginPath(); c.arc(0, 2, 15, 0, TAU);
        c.fillStyle = b.fuse < 0.7 && Math.floor(time * 16) % 2 ? '#ef4444' : '#0f172a';
        c.fill();
        c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
        // Specular shine & sparking wick
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.beginPath(); c.arc(-5, -3, 3.5, 0, TAU); c.fill();
        c.strokeStyle = '#fde047'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(4, -12); c.quadraticCurveTo(10, -20, 14, -15); c.stroke();
        c.fillStyle = Math.floor(time * 24) % 2 ? '#fef08a' : '#f97316';
        c.beginPath(); c.arc(14, -15, 4, 0, TAU); c.fill();
        c.restore();
      }

      // Cross-Shaped Fiery Plasma Flames
      for (const fl of flames) {
        const fx = cxOf(fl.col), fy = cyOf(fl.row);
        const a = clamp(fl.t / fl.dur, 0, 1);
        const sz = (CELL - 4) * (0.65 + 0.35 * a);
        c.save();
        c.globalAlpha = Math.min(1, a * 1.6);
        c.shadowColor = '#f97316'; c.shadowBlur = 14;
        rr(c, fx - sz / 2, fy - sz / 2, sz, sz, 9, '#f97316');
        rr(c, fx - sz * 0.32, fy - sz * 0.32, sz * 0.64, sz * 0.64, 6, '#fef08a');
        c.restore();
      }

      // Dungeon Monsters
      for (const m of monsters) {
        if (!m.alive) continue;
        const bob = Math.sin(time * 9 + m.x) * 2.5;
        c.save();
        c.translate(m.x, m.y + bob);
        c.beginPath(); c.arc(0, 0, 15, 0, TAU);
        c.fillStyle = m.kind === 'oneal' ? '#38bdf8' : '#fb923c'; c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = '#0f172a';
        c.fillRect(-7, -5, 4, 6); c.fillRect(3, -5, 4, 6);
        c.fillRect(-5, 5, 10, 3);
        c.restore();
      }

      // Players & AI Bomber Bots
      for (const pl of players) {
        if (!pl.alive) continue;
        if (pl.invuln > 0 && Math.floor(time * 16) % 2) continue;
        c.save();
        c.translate(pl.x, pl.y);
        if (pl.shield) {
          c.strokeStyle = '#4ade80'; c.lineWidth = 2.4;
          c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.stroke();
        }
        // Body
        rr(c, -12, -4, 24, 18, 7, pl.color, '#fff', 1.4);
        // Helmet head
        c.beginPath(); c.arc(0, -8, 12, 0, TAU);
        c.fillStyle = '#f8fafc'; c.fill();
        c.strokeStyle = pl.color; c.lineWidth = 2; c.stroke();
        // Visor + eyes
        rr(c, -8, -12, 16, 8, 3, '#0f172a');
        c.fillStyle = pl.visor;
        c.fillRect(-5, -10, 3, 4); c.fillRect(2, -10, 3, 4);
        // Pom-pom antenna
        c.fillStyle = pl.color;
        c.beginPath(); c.arc(0, -21, 3.5, 0, TAU); c.fill();
        c.restore();
      }

      rr(c, OX, OY, COLS * CELL, ROWS * CELL, 8, null, 'rgba(251,146,60,0.4)', 2.4);

      // Left HUD Wing (Stats & Gear)
      const p1 = players[0];
      hud.panel(16, 28, 162, 224, 14);
      txt(c, duo ? 'P1 CYAN' : 'BOMBER STATS', 97, 52, 13, '#38bdf8', 'center', 800);
      txt(c, `ROUND ${round}`, 97, 82, 18, '#fde047', 'center', 900);
      txt(c, `BOMBS: ${p1.maxBombs}`, 97, 118, 14, '#e2e8f0', 'center', 700);
      txt(c, `FLAME: ${p1.range}`, 97, 146, 14, '#fb923c', 'center', 700);
      txt(c, `SPEED: ${Math.round(p1.speed)}`, 97, 174, 14, '#4ade80', 'center', 700);
      if (duo) txt(c, `WINS: ${p1Wins}/2`, 97, 212, 16, '#38bdf8', 'center', 900);
      else if (dungeon) txt(c, `FOES: ${monsters.filter(m => m.alive).length}`, 97, 212, 15, '#fb7185', 'center', 800);
      else txt(c, `RIVALS: ${players.slice(1).filter(b => b.alive).length}`, 97, 212, 15, '#fb7185', 'center', 800);

      // Right HUD Wing (P2 Stats or Touch BOMB button)
      if (duo) {
        const p2 = players[1];
        hud.panel(782, 28, 162, 224, 14);
        txt(c, 'P2 PINK', 863, 52, 13, '#f472b6', 'center', 800);
        txt(c, `WINS: ${p2Wins}/2`, 863, 86, 18, '#f472b6', 'center', 900);
        txt(c, `BOMBS: ${p2.maxBombs}`, 863, 122, 14, '#e2e8f0', 'center', 700);
        txt(c, `FLAME: ${p2.range}`, 863, 150, 14, '#fb923c', 'center', 700);
        txt(c, `SPEED: ${Math.round(p2.speed)}`, 863, 178, 14, '#4ade80', 'center', 700);
      } else {
        hud.panel(782, 28, 162, 190, 14);
        txt(c, 'POWER-UPS', 863, 52, 13, '#94a3b8', 'center', 800);
        txt(c, 'F+  Flame Range', 863, 86, 13, '#ef4444', 'center', 700);
        txt(c, 'B+  Extra Bomb', 863, 114, 13, '#38bdf8', 'center', 700);
        txt(c, 'S+  Speed Skate', 863, 142, 13, '#fde047', 'center', 700);
        txt(c, 'SH  Blast Shield', 863, 170, 13, '#4ade80', 'center', 700);
        hud.button(BOMB_BTN.x, BOMB_BTN.y, BOMB_BTN.w, BOMB_BTN.h, 'DROP BOMB', false, '#f97316');
      }

      if (roundTimer > 0) {
        hud.banner(roundMsg, 'Next Arena Loading...', Math.min(1, roundTimer * 1.5), '#fde047');
      }
    }
  };
}

registerGame({
  id: 'bomber',
  title: 'Blast Grid',
  cat: 'Action',
  counterpart: 'Bomberman',
  create: createBomber,
  description: 'Navigate a 13×11 grid of steel pillars and destructible bricks. Plant pulsing bombs for chain-detonating flame corridors, grab hidden Flame+/Bomb+/Speed+ power-ups, and outblast smart bots or a friend in Local 2P!',
  guide: 'W A S D / Arrows|Move,Space|Drop bomb,Drag / Tap DROP BOMB|Steer & plant bombs',
  modes: ['Arena Brawl', 'Dungeon Clear'],
  modeDetails: [
    'Outsmart 3 intelligent AI bomber bots across destructible brick arenas!',
    'Blast wandering Ballooms & O’Neals, uncover the hidden Exit Portal, and clear deeper stages!'
  ],
  couch: [
    'Best of 3 rounds! Blast bricks for Flame+, Bomb+, Speed+ and Shield power-ups, then trap your rival in a crossfire.',
    'W A S D + Space|P1 Cyan move & bomb,← ↑ ↓ → + Enter|P2 Pink move & bomb'
  ],
  splitControls: [['Space'], ['Enter']],
  mastery: [
    'Overlap bomb cross-lanes to trigger instant chain detonations that catch fleeing rivals off guard!',
    'Trigger a chain detonation of 2+ bombs',
    'Collect 3 power-ups in a single match or stage',
    'Win an Arena Brawl round or clear Stage 2 in Dungeon Clear'
  ],
  playTips: 'Always duck behind an indestructible steel pillar before your fuse hits zero! Placing a second bomb in the blast corridor of a ticking bomb forces an instant surprise chain blast that denies your opponent time to dodge.',
  aliases: 'bomberman bomb blast grid arena bricks chain detonation powerup local 2p action',
  soundBank: 10,
  controller: ['Space'],
  cover(h) {
    h.sky('#0a0f1d', '#14231e', '#1a0f12');
    // Top-down stone grid floor & pillars
    h.rect(36, 20, 528, 280, '#14532d');
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 9; col++) {
        const x = 56 + col * 54, y = 36 + r * 52;
        if (r % 2 === 1 && col % 2 === 1) {
          h.rr(h.c, x, y, 48, 46, 7, '#475569', '#94a3b8', 2);
        } else if ((r + col) % 3 === 0 && !(r === 2 && col >= 2 && col <= 6)) {
          h.rr(h.c, x, y, 48, 46, 6, '#c2410c', '#fb923c', 1.8);
        }
      }
    }
    // Cross-shaped glowing plasma blast corridor!
    h.glow(300, 162, 130, '#f9731699');
    h.rr(h.c, 130, 140, 340, 44, 18, '#f97316');
    h.rr(h.c, 278, 36, 44, 248, 18, '#f97316');
    h.rr(h.c, 146, 150, 308, 24, 12, '#fef08a');
    h.rr(h.c, 288, 50, 24, 220, 12, '#fef08a');
    // Ticking cartoon bomb
    h.dot(230, 220, 24, '#0f172a');
    h.dot(222, 212, 6, '#ffffff66');
    h.sparkle(250, 195 + h.float * 4, 14, '#fde047');
    // Hero cyan visor bomber sprinting clear
    h.glow(428, 212 + h.float * 5, 48, '#38bdf866');
    h.rr(h.c, 408, 208 + h.float * 5, 40, 32, 10, '#38bdf8', '#e0f2fe', 2);
    h.dot(428, 194 + h.float * 5, 22, '#f8fafc');
    h.rr(h.c, 412, 186 + h.float * 5, 32, 14, 5, '#0f172a');
    h.rect(418, 190 + h.float * 5, 6, 7, '#fde047');
    h.rect(432, 190 + h.float * 5, 6, 7, '#fde047');
  }
});

// ============================================================================
// 10. SKY JOUST (Joust) — + Local 2P Couch Mode!
// ============================================================================
function createJoust(g) {
  const c = g.ctx;
  const hud = hudKit(c);
  const knightWaves = g.mode === 1;
  const duo = g.mode === 2;
  const LAVA_Y = 492;
  const WIN_KO = 5;

  const embers = Array.from({ length: 42 }, () => ({
    x: rand(0, 960), y: rand(0, 520), vy: rand(24, 65), r: rand(1.2, 2.8)
  }));

  let score = 0, lives = 3, wave = 1, over = false, time = 0;
  let waveTimer = 0, waveClearT = 0, joustWins = 0;
  let eggCombo = 0;
  let p1KOs = 0, p2KOs = 0;

  // Floating stone platforms (bottom bridge narrows on Wave 3+!)
  let platforms = [];
  function buildPlatforms() {
    const narrow = !duo && wave >= 3 ? 65 : 0;
    platforms = [
      { x: 185 + narrow, y: 446, w: 590 - narrow * 2, h: 18, bridge: true },
      { x: -10, y: 314, w: 235, h: 16 },
      { x: 735, y: 314, w: 235, h: 16 },
      { x: 325, y: 264, w: 310, h: 16 },
      { x: 45, y: 146, w: 200, h: 16 },
      { x: 715, y: 146, w: 200, h: 16 }
    ];
  }

  // Riders: players + buzzard knights
  function makeRider(opts) {
    return Object.assign({
      x: 480, y: 416, vx: 0, vy: 0, dir: 1,
      onGround: false, wingT: 0, walkT: 0,
      alive: true, invuln: 1.8, respawnT: 0,
      grabbedByTroll: false, isPlayer: false, pid: 0,
      tier: 0, aiFlapT: 0.25, aiDirT: 1.2
    }, opts);
  }

  let riders = [];
  let eggs = [];   // { x, y, vx, vy, tier, bounced, hatchT, col }
  let troll = { active: false, x: 100, y: LAVA_Y + 40, target: null, grabPower: 0 };
  let ptero = null; // { x, y, vx, vy }

  let ptrDown = false, ptrX = 480, ptrY = 260, ptrFlapCd = 0;
  const touchMap = new Map();

  function addScore(n, x, y, col = '#fde047') {
    if (duo) return;
    score += n;
    g.score(score);
    if (x != null) g.popup(x, y, '+' + n, col);
    if (score >= 4000) g.medal(2);
  }

  function wrapDx(ax, bx) {
    let dx = bx - ax;
    if (dx > 480) dx -= 960;
    if (dx < -480) dx += 960;
    return dx;
  }

  function flap(r) {
    if (!r.alive || r.respawnT > 0) return;
    if (r.grabbedByTroll) {
      troll.grabPower -= 0.45;
      r.vy = -140;
      if (troll.grabPower <= 0) {
        r.grabbedByTroll = false;
        troll.active = false;
        troll.target = null;
        r.vy = -260;
        g.popup(r.x, r.y - 24, 'BROKE FREE!', '#4ade80');
      }
      r.wingT = 0.22;
      g.fx('jump');
      return;
    }
    r.vy = clamp(r.vy - 210, -325, 110);
    r.onGround = false;
    r.wingT = 0.22;
    g.fx('jump');
    g.note?.(r.pid === 2 ? 64 : 58, 0.045, 'triangle', 0.11);
    g.burst(r.x, r.y + 10, r.isPlayer ? '#fde047' : '#94a3b8', 3);
  }

  function spawnWave() {
    buildPlatforms();
    eggs = [];
    ptero = null;
    waveTimer = 0;
    eggCombo = 0;
    troll.active = false; troll.target = null;

    if (duo) {
      riders = [
        makeRider({ x: 300, y: 418, dir: 1, isPlayer: true, pid: 1, mountCol: '#facc15', armorCol: '#38bdf8' }),
        makeRider({ x: 660, y: 418, dir: -1, isPlayer: true, pid: 2, mountCol: '#38bdf8', armorCol: '#f472b6' }),
        // 2 neutral buzzards for aerial chaos!
        makeRider({ x: 145, y: 118, dir: 1, tier: 0 }),
        makeRider({ x: 815, y: 118, dir: -1, tier: 0 })
      ];
      return;
    }

    const p1 = riders.find(r => r.pid === 1) || makeRider({
      x: 480, y: 416, dir: 1, isPlayer: true, pid: 1, mountCol: '#facc15', armorCol: '#38bdf8'
    });
    p1.invuln = 1.8;
    p1.grabbedByTroll = false;
    riders = [p1];

    const spawns = [[145, 118], [815, 118], [120, 286], [840, 286], [480, 236]];
    const count = Math.min(8, (knightWaves ? 4 : 3) + wave);
    for (let i = 0; i < count; i++) {
      const [sx, sy] = spawns[i % spawns.length];
      let tier = 0;
      if (wave >= 3 || (knightWaves && wave >= 2)) tier = i % 3 === 0 ? 2 : 1;
      else if (wave === 2 || knightWaves) tier = i % 2 === 0 ? 1 : 0;
      riders.push(makeRider({
        x: sx + rand(-25, 25), y: sy,
        dir: gameRoll() < 0.5 ? 1 : -1,
        vx: (gameRoll() < 0.5 ? 1 : -1) * 90,
        tier, invuln: 0.9
      }));
    }
  }

  function respawnPlayer(r) {
    const pad = pick([[480, 234], [480, 416], [145, 116], [815, 116]]);
    r.x = pad[0]; r.y = pad[1];
    r.vx = 0; r.vy = 0;
    r.alive = true;
    r.grabbedByTroll = false;
    r.invuln = 2.2;
    g.ring?.(r.x, r.y, '#38bdf8', 46);
  }

  function defeatRider(loser, winner) {
    if (loser.isPlayer) {
      if (duo) {
        if (winner?.pid === 1) p1KOs++;
        else if (winner?.pid === 2) p2KOs++;
        g.score(Math.max(p1KOs, p2KOs) * 200);
        g.fx('boom');
        g.shake(8);
        g.burst(loser.x, loser.y, loser.armorCol, 24);
        g.ring?.(loser.x, loser.y, '#fde047', 52);
        if (p1KOs >= WIN_KO || p2KOs >= WIN_KO) {
          over = true;
          g.over(p1KOs > p2KOs ? 'PLAYER 1 WINS!' : 'PLAYER 2 WINS!', `Joust KOs ${p1KOs} – ${p2KOs}`);
          return;
        }
        loser.respawnT = 1.25;
        loser.alive = false;
        return;
      }
      lives--;
      g.fx('boom');
      g.shake(10);
      g.flash?.('#f43f5e', 0.3);
      g.burst(loser.x, loser.y, '#facc15', 26);
      if (lives <= 0) {
        over = true;
        g.over('UNSEATED!', `Wave ${wave} · ${joustWins} Aerial Joust Wins`);
      } else {
        loser.respawnT = 1.2;
        loser.alive = false;
      }
    } else {
      // Enemy buzzard unseated -> Drop bouncing glowing Egg!
      const tierPts = [500, 750, 1500][loser.tier];
      addScore(tierPts, loser.x, loser.y - 16, '#fde047');
      g.fx('hit');
      g.shake(5);
      g.hitstop?.(0.03);
      g.burst(loser.x, loser.y, ['#ef4444', '#cbd5e1', '#a855f7'][loser.tier], 20);
      g.ring?.(loser.x, loser.y, '#fde047', 42);
      if (winner?.pid === 1) {
        joustWins++;
        if (joustWins >= 3) g.medal(0);
      }
      eggs.push({
        x: loser.x, y: loser.y,
        vx: loser.vx * 0.75 + rand(-55, 55),
        vy: -135,
        tier: Math.min(2, loser.tier + 1),
        bounced: false,
        hatchT: 6.5,
        col: ['#fde047', '#7dd3fc', '#e879f9'][loser.tier]
      });
      const idx = riders.indexOf(loser);
      if (idx >= 0) riders.splice(idx, 1);
    }
  }

  function stepPhysics(r, dt) {
    r.vy = Math.min(390, r.vy + 540 * dt);
    const prevY = r.y;
    r.x = acMod(r.x + r.vx * dt, 960);
    r.y += r.vy * dt;

    // Ceiling bounce
    if (r.y < 36) { r.y = 36; r.vy = Math.abs(r.vy) * 0.45; }

    // Platform collisions (top land + underside bonk)
    r.onGround = false;
    for (const pf of platforms) {
      if (r.x + 15 > pf.x && r.x - 15 < pf.x + pf.w) {
        if (r.vy >= 0 && prevY + 18 <= pf.y + 8 && r.y + 18 >= pf.y) {
          r.y = pf.y - 18;
          r.vy = 0;
          r.onGround = true;
          break;
        } else if (r.vy < 0 && prevY - 16 >= pf.y + pf.h - 6 && r.y - 16 <= pf.y + pf.h) {
          r.y = pf.y + pf.h + 16;
          r.vy = Math.abs(r.vy) * 0.5;
        }
      }
    }

    if (r.onGround) {
      r.vx *= Math.pow(0.06, dt);
      r.walkT += Math.abs(r.vx) * dt * 0.08;
    } else {
      r.vx *= Math.pow(0.75, dt);
    }
    if (r.wingT > 0) r.wingT -= dt;

    // Lava pit plunge!
    if (r.y + 16 >= LAVA_Y) {
      g.burst(r.x, LAVA_Y - 4, '#f97316', 24);
      defeatRider(r, null);
    }
  }

  spawnWave();

  return {
    key(code) {
      const p1 = riders.find(r => r.pid === 1);
      const p2 = riders.find(r => r.pid === 2);
      if (code === 'Space' || code === 'KeyW' || (!duo && code === 'ArrowUp')) {
        if (p1) flap(p1);
      }
      if (duo && (code === 'ArrowUp' || code === 'Enter')) {
        if (p2) flap(p2);
      }
    },
    pointer(type, x, y) {
      if (duo) return;
      const p1 = riders.find(r => r.pid === 1);
      if (type === 'down') {
        ptrDown = true; ptrX = x; ptrY = y;
        if (p1) flap(p1);
        ptrFlapCd = 0.22;
      } else if (type === 'move') {
        ptrX = x; ptrY = y;
      } else if (type === 'up') {
        ptrDown = false;
      }
    },
    touch(type, x, y, id) {
      if (type === 'down') {
        const side = x < 480 ? 1 : 2;
        touchMap.set(id, { side, x, y });
        const target = riders.find(r => r.pid === (duo ? side : 1));
        if (target) flap(target);
      } else if (type === 'move') {
        const t = touchMap.get(id);
        if (t) { t.x = x; t.y = y; }
      } else {
        touchMap.delete(id);
      }
    },
    update(dt) {
      if (over) return;
      time += dt;

      // Floating embers
      for (const em of embers) {
        em.y -= em.vy * dt;
        if (em.y < -10) { em.y = LAVA_Y; em.x = rand(0, 960); }
      }

      if (waveClearT > 0) {
        waveClearT -= dt;
        if (waveClearT <= 0) {
          if (wave >= 3) g.medal(2);
          wave++;
          spawnWave();
        }
        return;
      }

      waveTimer += dt;

      // Pterodactyl spawns if wave drags past 26s in solo
      if (!duo && !ptero && waveTimer > (knightWaves ? 22 : 30)) {
        ptero = { x: -30, y: 180, vx: 250 + wave * 14, vy: 0 };
        g.popup(480, 120, 'BEWARE THE PTERODACTYL!', '#fde047');
        g.note?.(78, 0.22, 'sawtooth', 0.16);
      }

      // Update Riders (Players + Buzzard AI)
      const p1 = riders.find(r => r.pid === 1);
      for (const r of [...riders]) {
        if (!r.alive) {
          if (r.respawnT > 0) {
            r.respawnT -= dt;
            if (r.respawnT <= 0) respawnPlayer(r);
          }
          continue;
        }
        if (r.invuln > 0) r.invuln -= dt;

        if (r.isPlayer) {
          let ax = 0;
          if (r.pid === 1) {
            ax = Number(g.down('KeyD') || (!duo && g.down('ArrowRight'))) - Number(g.down('KeyA') || (!duo && g.down('ArrowLeft')));
            if (!duo && ptrDown && !ax) {
              const dx = ptrX - r.x;
              if (Math.abs(dx) > 18) ax = Math.sign(dx);
              ptrFlapCd -= dt;
              if (ptrY < r.y - 16 && ptrFlapCd <= 0) { flap(r); ptrFlapCd = 0.2; }
            }
            if (duo && !ax) {
              for (const t of touchMap.values()) {
                if (t.side === 1 && Math.abs(t.x - 240) > 28) ax = Math.sign(t.x - 240);
              }
            }
          } else if (r.pid === 2) {
            ax = Number(g.down('ArrowRight')) - Number(g.down('ArrowLeft'));
            if (duo && !ax) {
              for (const t of touchMap.values()) {
                if (t.side === 2 && Math.abs(t.x - 720) > 28) ax = Math.sign(t.x - 720);
              }
            }
          }
          if (ax !== 0) {
            r.dir = ax;
            r.vx = clamp(r.vx + ax * (r.onGround ? 620 : 410) * dt, -275, 275);
          }
        } else {
          // Buzzard Knight AI (Bounder -> Hunter -> Shadow Lord!)
          const topSpd = [148, 195, 245][r.tier];
          r.aiFlapT -= dt;
          r.aiDirT -= dt;
          if (r.aiDirT <= 0) {
            r.aiDirT = rand(0.6, 1.8);
            if (p1 && p1.alive && r.tier >= 1) {
              r.dir = Math.sign(wrapDx(r.x, p1.x)) || 1;
            } else if (gameRoll() < 0.35) {
              r.dir = -r.dir;
            }
          }
          r.vx = clamp(r.vx + r.dir * 310 * dt, -topSpd, topSpd);
          if (r.aiFlapT <= 0) {
            const wantY = (p1 && p1.alive && r.tier >= 1)
              ? Math.max(70, p1.y - (r.tier === 2 ? 48 : 24))
              : rand(120, 390);
            if (r.y > wantY || r.y > 410) flap(r);
            r.aiFlapT = [0.34, 0.24, 0.17][r.tier] + rand(0, 0.12);
          }
        }

        // Lava Troll pull
        if (r.grabbedByTroll) {
          r.vx *= 0.9;
          r.vy = Math.max(r.vy, 55);
          troll.x = r.x;
          troll.y = r.y + 18;
        }
        stepPhysics(r, dt);
      }

      // Rising Lava Troll Hand grabs low flyers over open magma!
      const bridge = platforms[0];
      if (!troll.active) {
        for (const r of riders) {
          if (!r.alive || r.invuln > 0) continue;
          const overOpenLava = r.x < bridge.x - 6 || r.x > bridge.x + bridge.w + 6;
          if (overOpenLava && r.y > 436) {
            troll.active = true;
            troll.target = r;
            troll.x = r.x;
            troll.y = LAVA_Y;
            troll.grabPower = 1.3;
            r.grabbedByTroll = true;
            g.fx('hit');
            g.popup(r.x, 422, 'LAVA TROLL! FLAP!', '#f97316');
            break;
          }
        }
      } else if (!troll.target || !troll.target.alive) {
        troll.active = false; troll.target = null;
      }

      // Lance Clash Resolution between all live riders
      for (let i = 0; i < riders.length; i++) {
        const a = riders[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < riders.length; j++) {
          const b = riders[j];
          if (!b.alive) continue;
          // In solo, enemy buzzards simply bounce off each other
          const dx = wrapDx(a.x, b.x), dy = b.y - a.y;
          if (Math.abs(dx) < 34 && Math.abs(dy) < 26) {
            if ((!a.isPlayer && !b.isPlayer) || a.invuln > 0 || b.invuln > 0 || Math.abs(dy) <= 6) {
              // Lance Clang bounce!
              const push = dx >= 0 ? -1 : 1;
              a.vx = push * 185; b.vx = -push * 185;
              a.vy = -80; b.vy = -80;
              g.fx('click');
              g.burst((a.x + b.x) / 2, (a.y + b.y) / 2, '#fde047', 10);
            } else if (a.y < b.y - 6) {
              a.vy = -150;
              defeatRider(b, a);
            } else {
              b.vy = -150;
              defeatRider(a, b);
            }
          }
        }
      }

      // Update Pterodactyl
      if (ptero && p1 && p1.alive) {
        ptero.x = acMod(ptero.x + ptero.vx * dt, 960);
        ptero.y += clamp((p1.y - ptero.y) * 1.6, -110, 110) * dt;
        if (Math.abs(wrapDx(ptero.x, p1.x)) < 34 && Math.abs(ptero.y - p1.y) < 22) {
          if (Math.abs(p1.y - ptero.y) < 10 && p1.dir !== Math.sign(ptero.vx)) {
            addScore(1000, ptero.x, ptero.y - 16, '#fde047');
            g.fx('clear');
            g.burst(ptero.x, ptero.y, '#fde047', 26);
            ptero = null;
          } else if (p1.invuln <= 0) {
            defeatRider(p1, null);
          }
        }
      }

      // Update Bouncing Glowing Eggs
      for (let i = eggs.length - 1; i >= 0; i--) {
        const eg = eggs[i];
        eg.vy = Math.min(360, eg.vy + 520 * dt);
        const prevY = eg.y;
        eg.x = acMod(eg.x + eg.vx * dt, 960);
        eg.y += eg.vy * dt;

        for (const pf of platforms) {
          if (eg.x + 8 > pf.x && eg.x - 8 < pf.x + pf.w && eg.vy >= 0 && prevY + 9 <= pf.y + 8 && eg.y + 9 >= pf.y) {
            eg.y = pf.y - 9;
            eg.vy = Math.abs(eg.vy) > 65 ? -eg.vy * 0.55 : 0;
            eg.vx *= 0.72;
            eg.bounced = true;
            break;
          }
        }
        if (eg.y >= LAVA_Y) { eggs.splice(i, 1); continue; }

        // Player catches egg!
        let caught = false;
        for (const pl of riders) {
          if (!pl.isPlayer || !pl.alive) continue;
          if (Math.abs(wrapDx(pl.x, eg.x)) < 26 && Math.abs(pl.y - eg.y) < 26) {
            eggCombo++;
            const base = [250, 500, 750, 1000][Math.min(3, eggCombo - 1)];
            const midAir = !eg.bounced ? 500 : 0;
            addScore(base + midAir, eg.x, eg.y - 14, midAir ? '#4ade80' : '#fde047');
            if (midAir) {
              g.popup(eg.x, eg.y - 36, 'MID-AIR +500!', '#4ade80');
              if (!duo) g.medal(1);
            }
            g.fx('score');
            g.burst(eg.x, eg.y, eg.col, 14);
            g.note?.(74 + eggCombo * 3, 0.08, 'triangle', 0.16);
            eggs.splice(i, 1);
            caught = true;
            break;
          }
        }
        if (caught) continue;

        // Hatch into upgraded faster knight!
        eg.hatchT -= dt;
        if (eg.hatchT <= 0) {
          riders.push(makeRider({
            x: eg.x, y: eg.y - 12,
            dir: gameRoll() < 0.5 ? 1 : -1,
            tier: eg.tier, invuln: 0.6
          }));
          g.burst(eg.x, eg.y, '#e879f9', 12);
          g.popup(eg.x, eg.y - 18, 'HATCHED!', '#fb7185');
          eggs.splice(i, 1);
        }
      }

      // Check Solo Wave Clear
      if (!duo) {
        const enemyCount = riders.filter(r => !r.isPlayer).length;
        if (enemyCount === 0 && eggs.length === 0) {
          addScore(500 + wave * 250, 480, 220, '#4ade80');
          g.fx('clear');
          g.ring?.(480, 260, '#fde047', 150);
          waveClearT = 1.65;
        }
      }
    },
    draw() {
      // Volcanic Cavern Backdrop
      const bg = c.createLinearGradient(0, 0, 0, 540);
      bg.addColorStop(0, '#0a0714');
      bg.addColorStop(0.65, '#1c0c1b');
      bg.addColorStop(1, '#431407');
      c.fillStyle = bg;
      c.fillRect(0, 0, 960, 540);

      // Distant cavern stalactites
      c.fillStyle = '#120a1c';
      for (let x = 20; x < 960; x += 95) {
        c.beginPath(); c.moveTo(x - 32, 0); c.lineTo(x, 42 + (x % 38)); c.lineTo(x + 32, 0); c.fill();
      }

      // Rising glow embers
      for (const em of embers) {
        c.fillStyle = 'rgba(251,146,60,0.55)';
        c.fillRect(em.x, em.y, em.r, em.r);
      }

      // Floating Carved Stone Platforms
      for (const pf of platforms) {
        rr(c, pf.x, pf.y, pf.w, pf.h, 6, '#57534e', '#a8a29e', 1.8);
        c.fillStyle = '#292524';
        c.fillRect(pf.x + 4, pf.y + pf.h - 6, pf.w - 8, 5);
        if (pf.bridge) {
          // Glowing magma glow under bridge ends
          c.fillStyle = '#f97316';
          c.fillRect(pf.x, pf.y + 2, 6, pf.h - 4);
          c.fillRect(pf.x + pf.w - 6, pf.y + 2, 6, pf.h - 4);
        }
      }

      // Rising Lava Troll Hand
      if (troll.active) {
        c.save();
        c.shadowColor = '#f97316'; c.shadowBlur = 16;
        c.strokeStyle = '#ea580c'; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(troll.x, LAVA_Y + 8); c.lineTo(troll.x, troll.y); c.stroke();
        // Fiery claw fingers
        c.strokeStyle = '#fde047'; c.lineWidth = 4;
        for (const ox of [-10, 0, 10]) {
          c.beginPath(); c.moveTo(troll.x + ox * 0.5, troll.y); c.lineTo(troll.x + ox, troll.y - 14); c.stroke();
        }
        c.restore();
      }

      // Bubbling Molten Lava Pit
      const lavaG = c.createLinearGradient(0, LAVA_Y, 0, 540);
      lavaG.addColorStop(0, '#fde047');
      lavaG.addColorStop(0.25, '#f97316');
      lavaG.addColorStop(1, '#991b1b');
      c.fillStyle = lavaG;
      c.beginPath();
      c.moveTo(0, 540);
      for (let x = 0; x <= 960; x += 24) {
        const wy = LAVA_Y + Math.sin(time * 5 + x * 0.04) * 4;
        c.lineTo(x, wy);
      }
      c.lineTo(960, 540);
      c.closePath();
      c.fill();

      // Glowing Bouncing Eggs
      for (const eg of eggs) {
        const shake = eg.hatchT < 1.8 ? Math.sin(time * 36) * 2.5 : 0;
        c.save();
        c.translate(eg.x + shake, eg.y);
        c.shadowColor = eg.col; c.shadowBlur = 10;
        c.beginPath(); c.ellipse(0, 0, 8, 10, 0, 0, TAU);
        c.fillStyle = eg.col; c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.stroke();
        c.restore();
      }

      // Pterodactyl
      if (ptero) {
        c.save();
        c.translate(ptero.x, ptero.y);
        c.scale(Math.sign(ptero.vx), 1);
        const flapY = Math.sin(time * 18) * 14;
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(22, 0); c.lineTo(-18, -8); c.lineTo(-12, 8); c.closePath(); c.fill();
        c.fillStyle = '#ca8a04';
        c.beginPath(); c.moveTo(-4, 0); c.lineTo(-16, -20 + flapY); c.lineTo(8, -2); c.fill();
        c.fillStyle = '#ef4444'; c.fillRect(10, -4, 4, 4);
        c.restore();
      }

      // Draw All Riders (with seamless horizontal wraparound edge ghosts!)
      const drawRiderAt = (r, ox) => {
        c.save();
        c.translate(r.x + ox, r.y);
        if (r.invuln > 0) {
          c.strokeStyle = 'rgba(125,211,252,0.55)'; c.lineWidth = 2;
          c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke();
        }
        c.scale(r.dir, 1);

        const mountCol = r.isPlayer ? r.mountCol : ['#16a34a', '#0ea5e9', '#9333ea'][r.tier];
        const armorCol = r.isPlayer ? r.armorCol : ['#ef4444', '#cbd5e1', '#e879f9'][r.tier];
        const wingAng = r.wingT > 0 ? -0.9 : 0.35;

        // Running legs
        const stride = r.onGround ? Math.sin(r.walkT) * 6 : 4;
        c.strokeStyle = '#fde047'; c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-4, 8); c.lineTo(-4 + stride, 18);
        c.moveTo(4, 8); c.lineTo(4 - stride, 18);
        c.stroke();

        // Mount body (Ostrich / Buzzard)
        c.beginPath(); c.ellipse(0, 4, 15, 10, 0, 0, TAU);
        c.fillStyle = mountCol; c.fill();
        // Neck & Beak
        c.strokeStyle = mountCol; c.lineWidth = 5;
        c.beginPath(); c.moveTo(10, 0); c.lineTo(17, -11); c.stroke();
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(18, -14); c.lineTo(26, -10); c.lineTo(18, -7); c.closePath(); c.fill();
        // Flapping Wing
        c.save();
        c.translate(-2, 1);
        c.rotate(wingAng);
        c.fillStyle = '#f8fafc';
        c.beginPath(); c.ellipse(-6, -4, 11, 5, -0.3, 0, TAU); c.fill();
        c.restore();

        // Knight Torso, Helmet & Jousting Lance!
        rr(c, -8, -14, 15, 14, 4, armorCol, '#fff', 1.2);
        c.beginPath(); c.arc(0, -19, 7, 0, TAU); c.fillStyle = armorCol; c.fill();
        c.fillStyle = '#0f172a'; c.fillRect(1, -21, 6, 3);
        // Gleaming Lance pointing forward
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(-4, -8); c.lineTo(29, -8); c.stroke();
        c.fillStyle = '#fde047';
        c.beginPath(); c.moveTo(29, -11); c.lineTo(35, -8); c.lineTo(29, -5); c.closePath(); c.fill();
        c.restore();
      };

      for (const r of riders) {
        if (!r.alive) continue;
        drawRiderAt(r, 0);
        if (r.x < 45) drawRiderAt(r, 960);
        else if (r.x > 915) drawRiderAt(r, -960);
      }

      // Top HUD
      if (duo) {
        hud.pill(18, 10, 176, 30, `P1 KOs: ${p1KOs}/${WIN_KO}`, '#38bdf8');
        hud.pill(386, 10, 188, 30, 'SKY JOUST 2P', '#fde047');
        hud.pill(766, 10, 176, 30, `P2 KOs: ${p2KOs}/${WIN_KO}`, '#f472b6');
      } else {
        hud.pill(18, 10, 134, 30, `WAVE ${wave}`, '#fde047');
        hud.pill(164, 10, 168, 30, knightWaves ? 'KNIGHT WAVES' : 'LAVA ARENA', '#fb923c');
        hud.pill(344, 10, 156, 30, `KNIGHTS ${riders.filter(r => !r.isPlayer).length}`, '#a855f7');
        for (let i = 0; i < Math.max(3, lives); i++) {
          drawHeart(c, 922 - i * 26, 25, 9, '#fb7185', i >= lives);
        }
      }

      if (waveClearT > 0) {
        hud.banner(`WAVE ${wave} CLEARED!`, 'Faster Knights Approach!', Math.min(1, waveClearT * 1.5), '#fde047');
      }
    }
  };
}

registerGame({
  id: 'joust',
  title: 'Sky Joust',
  cat: 'Arcade',
  counterpart: 'Joust',
  create: createJoust,
  description: 'Master flap-flight momentum over floating volcanic ledges above bubbling lava. Win aerial lance clashes by flying higher than rival buzzard knights and catch bouncing eggs mid-air before they hatch!',
  guide: '← → / A D|Steer glide,Space / ↑ / W|Flap wings,Click / Hold|Flap & steer toward pointer',
  modes: ['Lava Arena', 'Knight Waves'],
  modeDetails: [
    'Classic volcanic arena waves with Bounders, Hunters, Shadow Lords, burning bridge ends, and the Lava Troll!',
    'Relentless high-speed Knight Waves plus the swooping Pterodactyl if you stall!'
  ],
  couch: [
    'First to 5 aerial Joust KOs wins! Stay higher than your rival on lance clashes and dodge the Lava Troll.',
    'A D + W|P1 Gold Ostrich steer & flap,← → + ↑|P2 Cyan Stork steer & flap,Tap your half on touch'
  ],
  splitControls: [['KeyW'], ['ArrowUp']],
  mastery: [
    'Always stay slightly above a rival’s lance on impact — and snatch dropped eggs mid-air before they touch a stone platform for +500 bonus points!',
    'Win 3 aerial lance clashes',
    'Catch a dropped egg mid-air before it hits a platform',
    'Clear Wave 3 or reach 4,000 points'
  ],
  playTips: 'Use left/right screen wraparound to ambush high-flying Shadow Lords from behind! If the Lava Troll grabs your mount over open magma, mash Flap rapidly to tear free before you get pulled under.',
  aliases: 'joust ostrich buzzard knight lance flap flight lava egg arcade 1982 2p versus',
  soundBank: 7,
  controller: ['Space'],
  cover(h) {
    h.sky('#0b0717', '#240c1f', '#5a1608');
    // Bubbling molten lava base
    h.rect(0, 272, 600, 48, h.grad(0, 272, 0, 320, '#fde047', '#f97316', '#991b1b'));
    // Rising Lava Troll claw on left
    h.glow(110, 260, 46, '#f9731688');
    h.line(110, 290, 110, 232 + h.float * 5, '#ea580c', 14);
    h.line(110, 234 + h.float * 5, 96, 214 + h.float * 5, '#fde047', 5);
    h.line(110, 234 + h.float * 5, 110, 210 + h.float * 5, '#fde047', 5);
    h.line(110, 234 + h.float * 5, 124, 214 + h.float * 5, '#fde047', 5);
    // Floating stone ledges
    h.rr(h.c, 165, 240, 270, 18, 6, '#57534e', '#a8a29e', 2);
    h.rr(h.c, 22, 165, 145, 15, 5, '#57534e', '#a8a29e', 2);
    h.rr(h.c, 435, 165, 145, 15, 5, '#57534e', '#a8a29e', 2);
    // Golden Hero Ostrich Knight swooping HIGH from left
    h.glow(235, 122 + h.float * 6, 62, '#fde04766');
    h.ell(225, 128 + h.float * 6, 28, 17, '#facc15');
    h.rr(h.c, 212, 98 + h.float * 6, 24, 22, 6, '#38bdf8', '#e0f2fe', 2);
    h.line(225, 110 + h.float * 6, 296, 114 + h.float * 6, '#ffffff', 5);
    // Rival Crimson Buzzard Knight slightly lower on right
    h.glow(365, 154 - h.float * 6, 56, '#ef444466');
    h.ell(372, 160 - h.float * 6, 28, 17, '#9333ea');
    h.rr(h.c, 358, 130 - h.float * 6, 24, 22, 6, '#ef4444', '#fca5a5', 2);
    h.line(370, 142 - h.float * 6, 304, 138 - h.float * 6, '#e2e8f0', 5);
    // Fiery lance clash spark burst in center!
    h.glow(300, 126, 48, '#fde047cc');
    h.sparkle(300, 126, 26, '#ffffff');
    // Glowing tumbling egg
    h.glow(340, 214, 28, '#fde04788');
    h.ell(340, 214, 11, 14, '#fde047');
  }
});

})();
