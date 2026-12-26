(() => {
'use strict';

// === Shared Micro-Helpers for Batch 12 ===
const TAU = Math.PI * 2;
const pick = arr => arr[Math.floor(gameRoll() * arr.length)];
const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const lerp = (a, b, t) => a + (b - a) * t;
const angleDiff = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
function segCircle(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return dist2(ax, ay, cx, cy) <= r * r;
  const t = clamp(((cx - ax) * dx + (cy - ay) * dy) / len2, 0, 1);
  const px = ax + dx * t, py = ay + dy * t;
  return dist2(px, py, cx, cy) <= r * r;
}
function fmtNum(n) {
  if (n < 1000) return Math.floor(n).toLocaleString();
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e4 ? 2 : 1) + 'K';
  if (n < 1e9) return (n / 1e6).toFixed(2) + 'M';
  if (n < 1e12) return (n / 1e9).toFixed(2) + 'B';
  return (n / 1e12).toFixed(2) + 'T';
}
function makeArp(g) {
  const q = [];
  return {
    play(notes, step = 0.065, dur = 0.14, wave = 'triangle', vol = 0.2) {
      for (let i = 0; i < notes.length; i++) {
        q.push({ t: i * step, m: notes[i], dur, wave, vol });
      }
    },
    tick(dt) {
      for (let i = q.length - 1; i >= 0; i--) {
        if ((q[i].t -= dt) <= 0) {
          const n = q[i];
          q.splice(i, 1);
          if (Array.isArray(n.m)) g.chord?.(n.m, n.dur, n.wave, n.vol);
          else g.note?.(n.m, n.dur, n.wave, n.vol);
        }
      }
    }
  };
}
function drawCrown(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#facc15'; c.strokeStyle = '#78350f'; c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(-11, 5); c.lineTo(-13, -7); c.lineTo(-5, -1); c.lineTo(0, -10);
  c.lineTo(5, -1); c.lineTo(13, -7); c.lineTo(11, 5); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#ef4444'; c.beginPath(); c.arc(0, 1, 2.2, 0, TAU); c.fill();
  c.restore();
}

// ============================================================================
// 1. HORDE SURVIVOR (Counterpart: Vampire Survivors)
// ============================================================================
function createSurvivor(g) {
  const c = g.ctx, hud = hudKit(c);
  const hyper = g.mode === 1;
  const GOAL_TIME = 300; // 5 escalating boss minutes

  const player = {
    x: 0, y: 0, hp: 100, maxHp: 100, speed: hyper ? 172 : 158,
    facing: 1, invuln: 0, walk: 0, xp: 0, nextXp: 10, lvl: 1,
    pickupR: 84, kills: 0, dmgMult: 1
  };
  const wep = { wand: 1, whip: 0, garlic: 0, runes: 0, bolt: 0 };
  const passives = { magnet: 0, boots: 0 };
  const timers = { wand: 0.3, whip: 0.9, garlic: 0.2, bolt: 1.5 };

  const UPGRADE_POOL = [
    { id: 'wand', kind: 'wep', name: 'Magic Wand', col: '#38bdf8', icon: 'wand',
      desc: lv => lv === 0 ? 'Fires arcane bolts at nearest foe' : lv === 1 ? '+1 bolt & faster cast' : lv === 2 ? 'Piercing bolts +25% dmg' : lv === 3 ? '3-bolt salvo & faster fire' : 'Master arcane barrage!' },
    { id: 'whip', kind: 'wep', name: 'Crimson Whip', col: '#f43f5e', icon: 'whip',
      desc: lv => lv === 0 ? 'Lashes horizontally with knockback' : lv === 1 ? 'Strikes both left & right' : lv === 2 ? 'Wider crimson arc +35% dmg' : lv === 3 ? 'Rapid double lash' : 'Cataclysmic twin whip!' },
    { id: 'garlic', kind: 'wep', name: 'Garlic Aura', col: '#34d399', icon: 'garlic',
      desc: lv => lv === 0 ? 'Damaging holy ring repels foes' : lv === 1 ? 'Larger radius & faster pulse' : lv === 2 ? 'Stronger knockback & dmg' : lv === 3 ? 'Wide consecrated field' : 'Blinding silver sanctum!' },
    { id: 'runes', kind: 'wep', name: 'Orbiting Runes', col: '#a78bfa', icon: 'runes',
      desc: lv => lv === 0 ? '2 arcane tomes orbit around you' : lv === 1 ? '3 faster orbiting tomes' : lv === 2 ? '4 tomes & wider orbit' : lv === 3 ? '5 high-speed tomes' : '6 relentless guardian tomes!' },
    { id: 'bolt', kind: 'wep', name: 'Chain Lightning', col: '#facc15', icon: 'bolt',
      desc: lv => lv === 0 ? 'Calls thunderbolts onto hordes' : lv === 1 ? 'Strikes 2 foes per cast' : lv === 2 ? 'Larger shockwave & 3 strikes' : lv === 3 ? '4 strikes & faster cooldown' : '5-strike tempest storm!' },
    { id: 'magnet', kind: 'pas', name: 'Soul Magnet', col: '#60a5fa', icon: 'magnet',
      desc: () => '+42% XP gem pickup radius' },
    { id: 'boots', kind: 'pas', name: 'Phantom Boots', col: '#fbbf24', icon: 'boots',
      desc: () => '+13% move speed & heal +20 HP' }
  ];

  const arp = makeArp(g);
  const enemies = [], proj = [], gems = [], slashes = [], bolts = [], chests = [], floats = [], coinsFx = [];
  const motes = Array.from({ length: 28 }, () => ({ x: rand(0, 960), y: rand(0, 540), s: rand(1.2, 2.8), sp: rand(10, 26), ph: rand(0, TAU) }));
  let elapsed = 0, score = 0, spawnAcc = 0, runeAngle = 0, bossWave = 0;
  let bossKills = 0, m0 = false, m1 = false, m2 = false;
  let choosing = null, choiceIdx = 0, chestT = 0, magnetGlowT = 0;
  let ptrDown = false, ptrX = 480, ptrY = 270;
  let ended = false, bannerT = 2.6, bannerMsg = hyper ? 'HYPER HORDE BEGINS!' : 'SURVIVE 5 MINUTES!';

  function addScore(n) {
    score += n;
    g.score(score);
  }

  function spawnEnemy(type, forcedAngle) {
    const ang = forcedAngle !== undefined ? forcedAngle : rand(0, TAU);
    const dist = rand(530, 620);
    const x = player.x + Math.cos(ang) * dist;
    const y = player.y + Math.sin(ang) * dist;
    const min = elapsed / 60;
    const hpScale = (1 + min * 0.55) * (hyper ? 1.15 : 1);
    const spdScale = (1 + min * 0.08) * (hyper ? 1.16 : 1);
    const cfg = {
      skel:   { hp: 22, spd: 64, r: 14, dmg: 10, xp: 1, pts: 10, col: '#e2e8f0' },
      bat:    { hp: 13, spd: 96, r: 11, dmg: 8,  xp: 1, pts: 8,  col: '#c084fc' },
      ghost:  { hp: 34, spd: 74, r: 15, dmg: 13, xp: 3, pts: 18, col: '#67e8f9' },
      knight: { hp: 72, spd: 58, r: 18, dmg: 18, xp: 5, pts: 30, col: '#fb7185' },
      boss:   { hp: (260 + bossWave * 190) * (hyper ? 1.2 : 1), spd: 68 + bossWave * 5, r: 30, dmg: 24, xp: 30, pts: 250, col: '#f59e0b', boss: true }
    }[type];
    const maxHp = type === 'boss' ? cfg.hp : Math.round(cfg.hp * hpScale);
    enemies.push({
      type, x, y, hp: maxHp, maxHp, spd: cfg.spd * spdScale,
      r: cfg.r, dmg: cfg.dmg, xp: cfg.xp, pts: cfg.pts, col: cfg.col,
      boss: !!cfg.boss, hit: 0, kbX: 0, kbY: 0, runeCd: 0,
      phase: rand(0, TAU), name: type === 'boss' ? ['BONE REAPER', 'VAMPIRE LORD', 'BLOOD GARGOYLE', 'DREAD WARDEN', 'ELDER LICH'][clamp(bossWave - 1, 0, 4)] : ''
    });
  }

  function spawnGem(x, y, val, special = null) {
    if (gems.length > 260 && !special) {
      gems[0].val += val;
      return;
    }
    gems.push({ x, y, val, special, pulled: false, bob: rand(0, TAU) });
  }

  function hitEnemy(e, dmg, kx = 0, ky = 0) {
    if (e.hp <= 0) return;
    const isCrit = gameRoll() < 0.13;
    const actual = Math.round(dmg * player.dmgMult * (isCrit ? 1.65 : 1));
    e.hp -= actual;
    e.hit = 0.12;
    const kbResist = e.boss ? 0.15 : 1;
    e.kbX += kx * kbResist;
    e.kbY += ky * kbResist;
    if (floats.length < 44) {
      floats.push({
        x: e.x + rand(-8, 8), y: e.y - e.r, t: isCrit ? 0.62 : 0.45,
        txt: isCrit ? actual + '!' : String(actual),
        col: isCrit ? '#fde047' : actual >= 32 ? '#38bdf8' : '#fff',
        big: isCrit
      });
    }
    if (e.hp <= 0) {
      player.kills++;
      addScore(e.pts * (hyper ? 1.5 : 1));
      g.burst(e.x - player.x + 480, e.y - player.y + 270, e.col, e.boss ? 34 : 7);
      if (e.boss) {
        bossKills++;
        g.fx('clear');
        g.shake(10);
        g.hitstop?.(0.06);
        g.flash?.('#fde047', 0.28);
        g.ring?.(e.x - player.x + 480, e.y - player.y + 270, '#fbbf24', 120);
        arp.play([60, 64, 67, [72, 76, 79]], 0.07, 0.22, 'triangle', 0.26);
        g.popup(480, 180, e.name + ' SLAIN! +250', '#fde047');
        chests.push({ x: e.x, y: e.y, bob: 0 });
        if (!m1) { m1 = true; g.medal(1); }
      } else {
        const dropRoll = gameRoll();
        if (dropRoll < 0.012) spawnGem(e.x, e.y, 0, 'magnet');
        else if (dropRoll < 0.022) spawnGem(e.x, e.y, 0, 'roast');
        else spawnGem(e.x, e.y, e.xp);
      }
      if (!m2 && player.kills >= 300) { m2 = true; g.medal(2); }
    }
  }

  function buildChoices() {
    const avail = UPGRADE_POOL.filter(u => u.kind === 'wep' ? wep[u.id] < 5 : passives[u.id] < 4);
    const pool = avail.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(gameRoll() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, 3).map(u => {
      const lv = u.kind === 'wep' ? wep[u.id] : passives[u.id];
      return { ...u, lv, nextLv: lv + 1, text: u.desc(lv) };
    });
    while (picked.length < 3) {
      picked.push({
        id: picked.length === 1 ? 'surge' : 'feast', kind: 'bonus',
        name: picked.length === 1 ? 'Arcane Surge' : 'Crimson Roast',
        col: picked.length === 1 ? '#e879f9' : '#fb923c',
        icon: picked.length === 1 ? 'bolt' : 'garlic',
        lv: 0, nextLv: 1,
        text: picked.length === 1 ? '+15% all weapon damage & +150 pts' : 'Restore +45 HP & +150 pts'
      });
    }
    choosing = picked;
    choiceIdx = 0;
    g.fx('clear');
    g.flash?.('#38bdf8', 0.2);
    arp.play([60, 64, 67, 72], 0.055, 0.18, 'triangle', 0.22);
  }

  function applyChoice(idx) {
    if (!choosing || !choosing[idx]) return;
    const ch = choosing[idx];
    if (ch.kind === 'wep') wep[ch.id]++;
    else if (ch.id === 'magnet') { passives.magnet++; player.pickupR = Math.round(player.pickupR * 1.42); }
    else if (ch.id === 'boots') { passives.boots++; player.speed *= 1.13; player.hp = Math.min(player.maxHp, player.hp + 20); }
    else if (ch.id === 'surge') { player.dmgMult += 0.15; addScore(150); }
    else if (ch.id === 'feast') { player.hp = Math.min(player.maxHp, player.hp + 45); addScore(150); }
    choosing = null;
    g.fx('score');
    g.chord?.([64, 68, 71, 76], 0.24, 'triangle', 0.22);
    g.ring?.(480, 270, ch.col, 95);
    g.popup(480, 220, ch.name.toUpperCase() + '!', ch.col);
    const ownedCount = Object.values(wep).filter(v => v > 0).length + Object.values(passives).filter(v => v > 0).length;
    if (!m0 && player.lvl >= 5 && ownedCount >= 3) { m0 = true; g.medal(0); }
  }

  function cardRect(i) {
    return [165 + i * 218, 152, 196, 246];
  }

  function update(dt) {
    arp.tick(dt);
    if (ended) return;
    if (chestT > 0) {
      chestT = Math.max(0, chestT - dt);
      for (let i = coinsFx.length - 1; i >= 0; i--) {
        const cf = coinsFx[i];
        cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.vy += 480 * dt;
        if ((cf.ttl -= dt) <= 0) coinsFx.splice(i, 1);
      }
    }
    if (choosing) return;
    elapsed += dt;
    if (bannerT > 0) bannerT -= dt;
    if (magnetGlowT > 0) magnetGlowT = Math.max(0, magnetGlowT - dt);
    if (player.invuln > 0) player.invuln -= dt;

    // 5-Minute Survival Victory!
    if (elapsed >= GOAL_TIME) {
      ended = true;
      addScore(1000);
      if (!m2) { m2 = true; g.medal(2); }
      g.fx('clear');
      g.chord?.([60, 64, 67, 72, 76], 0.5, 'triangle', 0.28);
      g.over('Dawn Breaks! Victory!', `Survived 5:00 · Lv ${player.lvl} · ${player.kills} KOs`);
      return;
    }

    // Player movement
    let dx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
    let dy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
    if (dx === 0 && dy === 0 && ptrDown) {
      const vx = ptrX - 480, vy = ptrY - 270;
      const d = Math.hypot(vx, vy);
      if (d > 14) { dx = vx / d; dy = vy / d; }
    }
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx /= len; dy /= len;
      player.x += dx * player.speed * dt;
      player.y += dy * player.speed * dt;
      if (Math.abs(dx) > 0.15) player.facing = dx > 0 ? 1 : -1;
      player.walk += dt * 11;
    }

    // Escalating spawns & minute bosses
    const min = elapsed / 60;
    const wantBoss = Math.floor((elapsed + 5) / 60);
    if (wantBoss > bossWave && bossWave < 5 && elapsed >= 55) {
      bossWave++;
      spawnEnemy('boss');
      // Dramatic ring of bats around boss wave!
      const swarm = 8 + bossWave * 3;
      for (let i = 0; i < swarm; i++) spawnEnemy('bat', (i / swarm) * TAU);
      bannerMsg = 'BOSS WAVE ' + bossWave + ': ' + ['BONE REAPER', 'VAMPIRE LORD', 'BLOOD GARGOYLE', 'DREAD WARDEN', 'ELDER LICH'][bossWave - 1] + '!';
      bannerT = 2.6;
      g.fx('boom');
      g.shake(6);
    }

    const rate = (1.6 + min * 1.45) * (hyper ? 1.45 : 1);
    spawnAcc += dt * rate;
    while (spawnAcc >= 1 && enemies.length < (hyper ? 145 : 105)) {
      spawnAcc -= 1;
      const r = gameRoll();
      if (min < 0.8) spawnEnemy(r < 0.65 ? 'skel' : 'bat');
      else if (min < 2.0) spawnEnemy(r < 0.4 ? 'skel' : r < 0.72 ? 'bat' : 'ghost');
      else if (min < 3.4) spawnEnemy(r < 0.28 ? 'skel' : r < 0.56 ? 'bat' : r < 0.82 ? 'ghost' : 'knight');
      else spawnEnemy(r < 0.2 ? 'skel' : r < 0.45 ? 'bat' : r < 0.72 ? 'ghost' : 'knight');
    }

    // --- Weapons ---
    // 1. Magic Wand
    if (wep.wand > 0 && (timers.wand -= dt) <= 0) {
      const lv = wep.wand;
      timers.wand = Math.max(0.28, 0.82 - lv * 0.1);
      const count = lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
      const sorted = enemies.filter(e => e.hp > 0).sort((a, b) => dist2(a.x, a.y, player.x, player.y) - dist2(b.x, b.y, player.x, player.y));
      for (let i = 0; i < Math.min(count, sorted.length); i++) {
        const t = sorted[i];
        const ang = Math.atan2(t.y - player.y, t.x - player.x) + (i > 0 ? rand(-0.08, 0.08) : 0);
        proj.push({
          x: player.x, y: player.y, vx: Math.cos(ang) * 460, vy: Math.sin(ang) * 460,
          dmg: 14 + lv * 5, pierce: lv >= 3 ? 2 : 1, ttl: 1.4, hitIds: new Set()
        });
      }
      if (sorted.length) g.fx('shoot');
    }

    // 2. Crimson Whip
    if (wep.whip > 0 && (timers.whip -= dt) <= 0) {
      const lv = wep.whip;
      timers.whip = Math.max(0.75, 1.55 - lv * 0.16);
      const sides = lv >= 2 ? [player.facing, -player.facing] : [player.facing];
      const reach = 128 + lv * 18;
      const dmg = 20 + lv * 9;
      for (let si = 0; si < sides.length; si++) {
        const dir = sides[si];
        const sy = player.y + (si ? -18 : 0);
        slashes.push({ x: player.x, y: sy, dir, reach, ttl: 0.22, maxTtl: 0.22 });
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          const relX = (e.x - player.x) * dir;
          const relY = e.y - sy;
          if (relX >= -10 && relX <= reach + e.r && Math.abs(relY) <= 38 + e.r) {
            hitEnemy(e, dmg, dir * 160, relY * 1.4);
          }
        }
      }
      g.fx('hit');
    }

    // 3. Garlic Aura
    if (wep.garlic > 0 && (timers.garlic -= dt) <= 0) {
      const lv = wep.garlic;
      timers.garlic = Math.max(0.24, 0.48 - lv * 0.045);
      const rad = 58 + lv * 15;
      const dmg = 6 + lv * 4;
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < rad + e.r) {
          const nx = d > 1 ? (e.x - player.x) / d : 1;
          const ny = d > 1 ? (e.y - player.y) / d : 0;
          hitEnemy(e, dmg, nx * (70 + lv * 22), ny * (70 + lv * 22));
        }
      }
    }

    // 4. Orbiting Runes
    if (wep.runes > 0) {
      const lv = wep.runes;
      const count = 1 + lv;
      const orbitR = 82 + lv * 7;
      runeAngle += dt * (2.5 + lv * 0.45);
      for (let i = 0; i < count; i++) {
        const a = runeAngle + (i / count) * TAU;
        const rx = player.x + Math.cos(a) * orbitR;
        const ry = player.y + Math.sin(a) * orbitR;
        for (const e of enemies) {
          if (e.hp <= 0 || e.runeCd > 0) continue;
          if (dist2(rx, ry, e.x, e.y) <= (16 + e.r) * (16 + e.r)) {
            e.runeCd = 0.28;
            hitEnemy(e, 14 + lv * 5, (e.x - rx) * 4, (e.y - ry) * 4);
          }
        }
      }
    }

    // 5. Chain Lightning
    if (wep.bolt > 0 && (timers.bolt -= dt) <= 0) {
      const lv = wep.bolt;
      timers.bolt = Math.max(1.1, 2.5 - lv * 0.26);
      const vis = enemies.filter(e => e.hp > 0 && Math.abs(e.x - player.x) < 460 && Math.abs(e.y - player.y) < 260);
      if (vis.length) {
        const aoe = 54 + lv * 10;
        const dmg = 26 + lv * 10;
        for (let i = 0; i < Math.min(lv, vis.length); i++) {
          const t = vis[Math.floor(gameRoll() * vis.length)];
          bolts.push({ x: t.x, y: t.y, r: aoe, ttl: 0.24 });
          for (const e of enemies) {
            if (e.hp > 0 && dist2(e.x, e.y, t.x, t.y) <= (aoe + e.r) * (aoe + e.r)) {
              hitEnemy(e, dmg, 0, -40);
            }
          }
        }
        g.fx('shoot');
        g.shake(3);
      }
    }

    // Update projectiles
    for (let i = proj.length - 1; i >= 0; i--) {
      const p = proj[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
      if (p.ttl <= 0) { proj.splice(i, 1); continue; }
      for (const e of enemies) {
        if (e.hp <= 0 || p.hitIds.has(e)) continue;
        if (dist2(p.x, p.y, e.x, e.y) <= (e.r + 7) * (e.r + 7)) {
          p.hitIds.add(e);
          hitEnemy(e, p.dmg, p.vx * 0.2, p.vy * 0.2);
          if (--p.pierce <= 0) { proj.splice(i, 1); break; }
        }
      }
    }

    // Update enemies + gentle separation + player contact
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) { enemies.splice(i, 1); continue; }
      if (e.hit > 0) e.hit -= dt;
      if (e.runeCd > 0) e.runeCd -= dt;
      e.phase += dt * 7;
      const toX = player.x - e.x, toY = player.y - e.y;
      const d = Math.hypot(toX, toY) || 1;
      // Despawn very far non-bosses and recycle ahead
      if (!e.boss && d > 950) { enemies.splice(i, 1); continue; }
      e.x += (toX / d * e.spd + e.kbX) * dt;
      e.y += (toY / d * e.spd + e.kbY) * dt;
      e.kbX *= Math.pow(0.05, dt);
      e.kbY *= Math.pow(0.05, dt);

      // Soft separation against neighbors (sample 4 neighbors for O(N) speed!)
      for (let k = 1; k <= 4; k++) {
        const o = enemies[(i + k) % enemies.length];
        if (!o || o === e) continue;
        const ox = e.x - o.x, oy = e.y - o.y;
        const minD = e.r + o.r;
        const dd = ox * ox + oy * oy;
        if (dd > 0.1 && dd < minD * minD) {
          const dist = Math.sqrt(dd);
          const push = (minD - dist) * 0.35;
          e.x += (ox / dist) * push;
          e.y += (oy / dist) * push;
        }
      }

      if (d < e.r + 13 && player.invuln <= 0) {
        player.hp -= e.dmg;
        player.invuln = 0.48;
        g.fx('hit');
        g.shake(6);
        g.flash?.('#ef4444', 0.26);
        if (player.hp <= 0) {
          player.hp = 0;
          ended = true;
          const mStr = Math.floor(elapsed / 60) + ':' + String(Math.floor(elapsed % 60)).padStart(2, '0');
          g.over('Fallen in the Crypt', `Survived ${mStr} · Lv ${player.lvl} · ${player.kills} KOs`);
          return;
        }
      }
    }

    // Update gems & magnet pickups
    for (let i = gems.length - 1; i >= 0; i--) {
      const m = gems[i];
      m.bob += dt * 5;
      const d = Math.hypot(player.x - m.x, player.y - m.y);
      if (d < player.pickupR) m.pulled = true;
      if (m.pulled) {
        const pullSpd = 460;
        m.x += ((player.x - m.x) / (d || 1)) * pullSpd * dt;
        m.y += ((player.y - m.y) / (d || 1)) * pullSpd * dt;
      }
      if (d < 20) {
        gems.splice(i, 1);
        if (m.special === 'magnet') {
          for (const g2 of gems) if (!g2.special) g2.pulled = true;
          magnetGlowT = 1.1;
          g.fx('clear');
          g.flash?.('#60a5fa', 0.22);
          g.ring?.(480, 270, '#60a5fa', 165);
          arp.play([60, 67, 72, 79, 84], 0.045, 0.14, 'sine', 0.2);
          g.popup(480, 230, 'MAGNET VACUUM!', '#93c5fd');
        } else if (m.special === 'roast') {
          player.hp = Math.min(player.maxHp, player.hp + 35);
          g.fx('score');
          g.chord?.([60, 64, 67], 0.2, 'triangle', 0.2);
          g.ring?.(480, 270, '#fb923c', 75);
          g.popup(480, 230, '+35 HP ROAST!', '#fb923c');
        } else {
          player.xp += m.val;
          addScore(m.val * 3);
          g.note?.(64 + Math.min(18, Math.floor((player.xp / player.nextXp) * 14)), 0.05, 'sine', 0.09);
          if (player.xp >= player.nextXp) {
            player.xp -= player.nextXp;
            player.lvl++;
            player.nextXp = Math.round(10 + player.lvl * 7 + player.lvl * player.lvl * 1.35);
            player.hp = Math.min(player.maxHp, player.hp + 10);
            buildChoices();
            return;
          }
        }
      }
    }

    // Update boss treasure chests (Vampire Survivors Chest Fanfare!)
    for (let i = chests.length - 1; i >= 0; i--) {
      const ch = chests[i];
      ch.bob += dt * 4;
      if (dist2(ch.x, ch.y, player.x, player.y) < 36 * 36) {
        chests.splice(i, 1);
        addScore(350);
        player.hp = Math.min(player.maxHp, player.hp + 35);
        player.xp += player.nextXp * 0.72;
        for (const g2 of gems) if (!g2.special) g2.pulled = true;
        chestT = 1.75;
        for (let k = 0; k < 28; k++) {
          coinsFx.push({ x: 480, y: 270, vx: rand(-260, 260), vy: rand(-340, -110), ttl: rand(0.9, 1.65) });
        }
        g.fx('clear');
        g.hitstop?.(0.05);
        g.flash?.('#fde047', 0.34);
        g.ring?.(480, 270, '#facc15', 180);
        g.burst(480, 270, '#fbbf24', 36);
        arp.play([60, 64, 67, 72, 76, 79, [72, 76, 79, 84]], 0.068, 0.24, 'triangle', 0.26);
        g.popup(480, 200, 'CRYPT TREASURE! +350', '#fde047');
        if (player.xp >= player.nextXp) {
          player.xp -= player.nextXp;
          player.lvl++;
          player.nextXp = Math.round(10 + player.lvl * 7 + player.lvl * player.lvl * 1.35);
          buildChoices();
          return;
        }
      }
    }

    for (let i = slashes.length - 1; i >= 0; i--) if ((slashes[i].ttl -= dt) <= 0) slashes.splice(i, 1);
    for (let i = bolts.length - 1; i >= 0; i--) if ((bolts[i].ttl -= dt) <= 0) bolts.splice(i, 1);
    for (let i = floats.length - 1; i >= 0; i--) { floats[i].y -= 32 * dt; if ((floats[i].t -= dt) <= 0) floats.splice(i, 1); }
  }

  function drawWepIcon(x, y, icon, col) {
    c.save(); c.translate(x, y);
    if (icon === 'wand') {
      c.strokeStyle = '#d97706'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 14); c.lineTo(8, -8); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(10, -10, 7, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(10, -10, 3, 0, TAU); c.fill();
    } else if (icon === 'whip') {
      c.strokeStyle = col; c.lineWidth = 4; c.beginPath();
      c.moveTo(-14, 12); c.bezierCurveTo(-4, -14, 14, -10, 14, 6); c.stroke();
    } else if (icon === 'garlic') {
      c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.stroke();
      c.fillStyle = '#ecfdf5'; c.beginPath(); c.arc(0, 2, 8, 0, TAU); c.fill();
      c.fillStyle = col; c.beginPath(); c.moveTo(-4, -6); c.lineTo(0, -13); c.lineTo(4, -6); c.fill();
    } else if (icon === 'runes') {
      rr(c, -11, -13, 22, 26, 4, '#312e81', col, 2);
      c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -5); c.lineTo(5, 5); c.moveTo(5, -5); c.lineTo(-5, 5); c.stroke();
    } else if (icon === 'bolt') {
      c.fillStyle = col; c.beginPath(); c.moveTo(4, -16); c.lineTo(-9, 1); c.lineTo(0, 1); c.lineTo(-5, 16); c.lineTo(10, -2); c.lineTo(1, -2); c.closePath(); c.fill();
    } else if (icon === 'magnet') {
      c.strokeStyle = '#ef4444'; c.lineWidth = 5; c.beginPath(); c.arc(0, -2, 11, Math.PI, 0, true); c.stroke();
      c.fillStyle = '#e2e8f0'; c.fillRect(-13, -10, 5, 8); c.fillRect(8, -10, 5, 8);
    } else {
      c.fillStyle = col; rr(c, -12, -2, 24, 12, 4, col); rr(c, -12, -13, 12, 14, 4, '#f59e0b');
    }
    c.restore();
  }

  function draw() {
    const camX = player.x - 480, camY = player.y - 270;
    // Scrolling Gothic Crypt Floor
    const T = 64;
    const x0 = Math.floor(camX / T) - 1, y0 = Math.floor(camY / T) - 1;
    c.fillStyle = '#141320';
    c.fillRect(0, 0, 960, 540);
    for (let ty = y0; ty <= y0 + 10; ty++) {
      for (let tx = x0; tx <= x0 + 17; tx++) {
        const sx = tx * T - camX, sy = ty * T - camY;
        const h = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0;
        const shade = (h % 3) * 4;
        c.fillStyle = `rgb(${24 + shade},${22 + shade},${36 + shade})`;
        c.fillRect(sx + 1, sy + 1, T - 2, T - 2);
        if ((h & 31) === 0) {
          // Subtle carved crypt rune
          c.strokeStyle = 'rgba(139,92,246,0.16)'; c.lineWidth = 1.5;
          c.strokeRect(sx + 16, sy + 16, T - 32, T - 32);
        } else if ((h & 63) === 7) {
          // Flickering sconce torch glow
          const fl = 0.85 + Math.sin(elapsed * 9 + h) * 0.15;
          const rg = c.createRadialGradient(sx + 32, sy + 32, 2, sx + 32, sy + 32, 68 * fl);
          rg.addColorStop(0, 'rgba(251,146,60,0.28)'); rg.addColorStop(1, 'rgba(251,146,60,0)');
          c.fillStyle = rg; c.fillRect(sx - 36, sy - 36, 136, 136);
          c.fillStyle = '#57534e'; c.beginPath(); c.arc(sx + 32, sy + 32, 7, 0, TAU); c.fill();
          c.fillStyle = '#fb923c'; c.beginPath(); c.arc(sx + 32, sy + 30, 4 * fl, 0, TAU); c.fill();
        }
      }
    }

    // Garlic Aura
    if (wep.garlic > 0) {
      const rad = 58 + wep.garlic * 15;
      const pulse = 0.88 + Math.sin(elapsed * 8) * 0.12;
      const ag = c.createRadialGradient(480, 270, rad * 0.4, 480, 270, rad * pulse);
      ag.addColorStop(0, 'rgba(52,211,153,0.03)');
      ag.addColorStop(0.85, 'rgba(52,211,153,0.17)');
      ag.addColorStop(1, 'rgba(167,243,208,0.42)');
      c.fillStyle = ag;
      c.beginPath(); c.arc(480, 270, rad * pulse, 0, TAU); c.fill();
    }

    // XP Gems & Pickups
    for (const m of gems) {
      const sx = m.x - camX, sy = m.y - camY + Math.sin(m.bob) * 2.5;
      if (sx < -20 || sx > 980 || sy < -20 || sy > 560) continue;
      if (m.special === 'magnet') {
        c.fillStyle = '#3b82f6'; c.beginPath(); c.arc(sx, sy, 9, 0, TAU); c.fill();
        txt(c, 'U', sx, sy + 1, 11, '#fff', 'center', 900);
      } else if (m.special === 'roast') {
        c.fillStyle = '#f97316'; c.beginPath(); c.ellipse(sx, sy, 9, 6, -0.3, 0, TAU); c.fill();
        c.fillStyle = '#fef3c7'; c.fillRect(sx + 6, sy - 2, 5, 3);
      } else {
        const col = m.val >= 10 ? '#facc15' : m.val >= 3 ? '#34d399' : '#38bdf8';
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(sx, sy - 7); c.lineTo(sx + 5, sy); c.lineTo(sx, sy + 7); c.lineTo(sx - 5, sy);
        c.closePath(); c.fill();
        c.fillStyle = '#ffffffaa'; c.fillRect(sx - 1.5, sy - 3, 2, 3);
      }
    }

    // Boss Treasure Chests
    for (const ch of chests) {
      const sx = ch.x - camX, sy = ch.y - camY + Math.sin(ch.bob) * 3;
      const glow = c.createRadialGradient(sx, sy, 4, sx, sy, 30);
      glow.addColorStop(0, 'rgba(250,204,21,0.55)'); glow.addColorStop(1, 'rgba(250,204,21,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(sx, sy, 30, 0, TAU); c.fill();
      rr(c, sx - 14, sy - 11, 28, 20, 4, '#92400e', '#fbbf24', 2);
      c.fillStyle = '#fde047'; c.fillRect(sx - 3, sy - 3, 6, 6);
    }

    // Enemies
    for (const e of enemies) {
      const sx = e.x - camX, sy = e.y - camY;
      if (sx < -50 || sx > 1010 || sy < -50 || sy > 590) continue;
      c.save(); c.translate(sx, sy);
      // Ground shadow
      c.fillStyle = 'rgba(0,0,0,0.38)';
      c.beginPath(); c.ellipse(0, e.r * 0.85, e.r * 0.8, e.r * 0.35, 0, 0, TAU); c.fill();
      const wob = Math.sin(e.phase) * 2.5;
      const bodyCol = e.hit > 0 ? '#ffffff' : e.col;
      if (e.type === 'bat') {
        const wing = Math.sin(e.phase * 2.2) * 8;
        c.fillStyle = bodyCol;
        c.beginPath();
        c.moveTo(0, -4); c.lineTo(-16, -6 + wing); c.lineTo(-9, 6); c.lineTo(0, 3);
        c.lineTo(9, 6); c.lineTo(16, -6 + wing); c.closePath(); c.fill();
        c.fillStyle = '#ef4444'; c.fillRect(-4, -2, 2.5, 2.5); c.fillRect(1.5, -2, 2.5, 2.5);
      } else if (e.type === 'ghost') {
        c.globalAlpha = 0.82;
        c.fillStyle = bodyCol;
        c.beginPath(); c.arc(0, -4 + wob, e.r * 0.85, Math.PI, 0);
        c.lineTo(e.r * 0.85, e.r * 0.7 + wob);
        c.lineTo(0, e.r * 0.4 + wob); c.lineTo(-e.r * 0.85, e.r * 0.7 + wob); c.closePath(); c.fill();
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-4, -5 + wob, 2.6, 0, TAU); c.arc(4, -5 + wob, 2.6, 0, TAU); c.fill();
      } else if (e.boss) {
        // Horned Gothic Boss
        c.fillStyle = e.hit > 0 ? '#fff' : '#450a0a';
        c.beginPath(); c.arc(0, wob, e.r, 0, TAU); c.fill();
        c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.stroke();
        c.fillStyle = e.hit > 0 ? '#fff' : '#f59e0b';
        c.beginPath(); c.moveTo(-18, -18 + wob); c.lineTo(-30, -34 + wob); c.lineTo(-8, -24 + wob); c.fill();
        c.beginPath(); c.moveTo(18, -18 + wob); c.lineTo(30, -34 + wob); c.lineTo(8, -24 + wob); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(-9, -4 + wob, 5, 0, TAU); c.arc(9, -4 + wob, 5, 0, TAU); c.fill();
        // Boss HP bar
        hud.bar(-32, -e.r - 16, 64, 7, e.hp / e.maxHp, '#f43f5e');
      } else {
        // Skeleton / Knight
        c.fillStyle = e.hit > 0 ? '#fff' : (e.type === 'knight' ? '#881337' : '#334155');
        rr(c, -e.r * 0.65, -2 + wob, e.r * 1.3, e.r * 0.95, 4, c.fillStyle);
        c.fillStyle = bodyCol;
        c.beginPath(); c.arc(0, -e.r * 0.35 + wob, e.r * 0.65, 0, TAU); c.fill();
        c.fillStyle = e.type === 'knight' ? '#fde047' : '#0f172a';
        c.fillRect(-5, -e.r * 0.45 + wob, 3.5, 3.5); c.fillRect(1.5, -e.r * 0.45 + wob, 3.5, 3.5);
      }
      c.restore();
    }

    // Orbiting Runes
    if (wep.runes > 0) {
      const count = 1 + wep.runes, orbitR = 82 + wep.runes * 7;
      for (let i = 0; i < count; i++) {
        const a = runeAngle + (i / count) * TAU;
        const rx = 480 + Math.cos(a) * orbitR, ry = 270 + Math.sin(a) * orbitR;
        c.save(); c.translate(rx, ry); c.rotate(a + Math.PI / 2);
        rr(c, -9, -11, 18, 22, 3, '#312e81', '#a78bfa', 2);
        c.fillStyle = '#fde047'; c.fillRect(-4, -3, 8, 2); c.fillRect(-1, -6, 2, 8);
        c.restore();
      }
    }

    // Player Hunter
    c.save();
    c.translate(480, 270);
    const bob = Math.abs(Math.sin(player.walk)) * 3;
    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.beginPath(); c.ellipse(0, 16, 15, 6, 0, 0, TAU); c.fill();
    if (player.invuln > 0 && Math.floor(elapsed * 20) % 2) c.globalAlpha = 0.5;
    // Crimson Hunter Cloak
    c.fillStyle = '#991b1b';
    c.beginPath(); c.moveTo(-12 * player.facing, 13); c.lineTo(10 * player.facing, 13); c.lineTo(7 * player.facing, -8 - bob); c.lineTo(-9 * player.facing, -8 - bob); c.closePath(); c.fill();
    // Tunic & Head
    rr(c, -8, -8 - bob, 16, 18, 4, '#1e293b', '#94a3b8', 1.2);
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -14 - bob, 8.5, 0, TAU); c.fill();
    // Wide Hunter Hat
    c.fillStyle = '#1e1b4b';
    c.beginPath(); c.ellipse(0, -19 - bob, 15, 4, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-9, -19 - bob); c.lineTo(0, -31 - bob); c.lineTo(9, -19 - bob); c.closePath(); c.fill();
    c.fillStyle = '#38bdf8'; c.fillRect(player.facing > 0 ? 2 : -5, -16 - bob, 3, 3);
    c.restore();

    // Player HP bar directly beneath hero
    hud.bar(452, 292, 56, 7, player.hp / player.maxHp, player.hp > 35 ? '#ef4444' : '#f97316');

    // Whip Slashes
    for (const s of slashes) {
      const p = s.ttl / s.maxTtl;
      const sx = s.x - camX, sy = s.y - camY;
      c.save(); c.globalAlpha = p;
      c.fillStyle = '#f43f5e';
      c.beginPath();
      c.ellipse(sx + s.dir * s.reach * 0.52, sy, s.reach * 0.54, 18 * p + 4, 0, 0, TAU);
      c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3 * p;
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + s.dir * s.reach * 0.55, sy - 14, sx + s.dir * s.reach, sy); c.stroke();
      c.restore();
    }

    // Wand Projectiles
    for (const p of proj) {
      const sx = p.x - camX, sy = p.y - camY;
      c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(sx, sy, 6, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, sy, 3, 0, TAU); c.fill();
    }

    // Chain Lightning Bolts
    for (const b of bolts) {
      const sx = b.x - camX, sy = b.y - camY;
      const a = b.ttl / 0.24;
      c.save(); c.globalAlpha = a;
      c.strokeStyle = '#fde047'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(sx + rand(-18, 18), 0);
      c.lineTo(sx + rand(-14, 14), sy * 0.45);
      c.lineTo(sx + rand(-10, 10), sy * 0.78);
      c.lineTo(sx, sy); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#38bdf8'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(sx, sy, b.r * (1.15 - a * 0.35), 0, TAU); c.stroke();
      c.restore();
    }

    // Damage floats (bold glowing crits!)
    for (const f of floats) {
      c.save(); c.globalAlpha = clamp(f.t * 2.5, 0, 1);
      txt(c, f.txt, f.x - camX, f.y - camY, f.big ? 17 : 13, f.col, 'center', f.big ? 900 : 800);
      c.restore();
    }

    // Floating Crypt Dust Motes & Magnet Aura
    c.fillStyle = 'rgba(196,181,253,0.32)';
    for (const mt of motes) {
      const mx = ((mt.x - camX * 0.35 + elapsed * mt.sp) % 960 + 960) % 960;
      const my = ((mt.y - camY * 0.35 + Math.sin(elapsed * 2 + mt.ph) * 18) % 540 + 540) % 540;
      c.beginPath(); c.arc(mx, my, mt.s, 0, TAU); c.fill();
    }
    if (magnetGlowT > 0) {
      c.save(); c.globalAlpha = magnetGlowT * 0.5;
      c.strokeStyle = '#60a5fa'; c.lineWidth = 4;
      c.beginPath(); c.arc(480, 270, 50 + (1.1 - magnetGlowT) * 180, 0, TAU); c.stroke();
      c.restore();
    }

    // Off-screen Boss Compass Pointer!
    for (const e of enemies) {
      if (!e.boss) continue;
      const sx = e.x - camX, sy = e.y - camY;
      if (sx < 24 || sx > 936 || sy < 56 || sy > 516) {
        const ang = Math.atan2(sy - 270, sx - 480);
        const ix = clamp(480 + Math.cos(ang) * 430, 34, 926);
        const iy = clamp(270 + Math.sin(ang) * 218, 66, 506);
        c.save(); c.translate(ix, iy); c.rotate(ang);
        c.fillStyle = '#f43f5e'; c.strokeStyle = '#fde047'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -9); c.lineTo(-6, 0); c.lineTo(-10, 9); c.closePath();
        c.fill(); c.stroke();
        c.restore();
      }
    }

    // Subtle gothic edge vignette
    const vig = c.createRadialGradient(480, 270, 240, 480, 270, 560);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(6,4,15,0.52)');
    c.fillStyle = vig; c.fillRect(0, 0, 960, 540);

    // Vampire Survivors Golden Chest Fanfare Rays & Coin Fountain!
    if (chestT > 0) {
      c.save();
      c.globalAlpha = Math.min(1, chestT * 1.4);
      c.translate(480, 270); c.rotate(elapsed * 1.8);
      for (let i = 0; i < 12; i++) {
        c.rotate(TAU / 12);
        c.fillStyle = 'rgba(250,204,21,0.16)';
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -460); c.lineTo(22, -460); c.closePath(); c.fill();
      }
      c.restore();
      for (const cf of coinsFx) {
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(cf.x, cf.y, 6, 0, TAU); c.fill();
        c.strokeStyle = '#fef9c3'; c.lineWidth = 1.5; c.stroke();
      }
    }

    // Top XP Bar
    hud.bar(0, 0, 960, 14, player.xp / player.nextXp, '#38bdf8', '#090d1a');

    // HUD Panels
    const rem = Math.max(0, GOAL_TIME - elapsed);
    const tStr = Math.floor(elapsed / 60) + ':' + String(Math.floor(elapsed % 60)).padStart(2, '0');
    hud.pill(420, 22, 120, 32, tStr + ' / 5:00', '#a78bfa');
    hud.pill(16, 22, 110, 30, 'LV ' + player.lvl, '#38bdf8');
    hud.pill(816, 22, 128, 30, 'KOs ' + player.kills, '#f43f5e');

    // Owned weapon slots with level pips
    let slotX = 138;
    for (const u of UPGRADE_POOL) {
      const lv = u.kind === 'wep' ? wep[u.id] : passives[u.id];
      if (!lv) continue;
      rr(c, slotX, 22, 34, 34, 8, 'rgba(10,15,30,0.88)', u.col, 1.5);
      c.save(); c.translate(slotX + 17, 36); c.scale(0.64, 0.64); drawWepIcon(0, 0, u.icon, u.col); c.restore();
      for (let k = 0; k < Math.min(5, lv); k++) {
        c.fillStyle = u.col;
        c.fillRect(slotX + 4 + k * 5.5, 51, 4, 3);
      }
      slotX += 40;
    }

    if (bannerT > 0) hud.banner(bannerMsg, rem < 30 ? 'Hold out until dawn!' : 'Collect gems to evolve weapons', Math.min(1, bannerT), '#fbbf24');

    // Level-Up 3-Card Modal
    if (choosing) {
      c.fillStyle = 'rgba(4,7,16,0.78)';
      c.fillRect(0, 0, 960, 540);
      txt(c, 'LEVEL ' + player.lvl + ' UPGRADE!', 480, 92, 34, '#fde047', 'center', 900);
      txt(c, 'Pick 1 of 3 relics · Press 1–3 or Click', 480, 126, 15, '#cbd5e1', 'center', 600);
      for (let i = 0; i < 3; i++) {
        const ch = choosing[i], [x, y, w, h] = cardRect(i);
        const sel = i === choiceIdx;
        rr(c, x, y, w, h, 16, sel ? '#16203a' : '#0c1324', sel ? ch.col : 'rgba(255,255,255,0.2)', sel ? 3 : 1.5);
        rr(c, x + w / 2 - 30, y + 26, 60, 60, 14, 'rgba(255,255,255,0.06)', ch.col, 1.6);
        drawWepIcon(x + w / 2, y + 56, ch.icon, ch.col);
        txt(c, ch.name, x + w / 2, y + 114, 18, '#f8fafc', 'center', 800);
        const badgeTxt = ch.kind === 'bonus' ? 'BONUS' : ch.lv === 0 ? 'NEW!' : `LV ${ch.lv} → ${ch.nextLv}`;
        hud.pill(x + w / 2 - 44, y + 132, 88, 22, badgeTxt, ch.col);
        // Wrap description cleanly across 2 lines
        const words = ch.text.split(' ');
        let l1 = '', l2 = '';
        for (const wd of words) {
          if ((l1 + ' ' + wd).length <= 22) l1 = (l1 ? l1 + ' ' : '') + wd;
          else l2 = (l2 ? l2 + ' ' : '') + wd;
        }
        txt(c, l1, x + w / 2, y + 180, 13, '#cbd5e1', 'center', 600);
        if (l2) txt(c, l2, x + w / 2, y + 199, 13, '#cbd5e1', 'center', 600);
        txt(c, '[' + (i + 1) + ']', x + w / 2, y + 228, 13, ch.col, 'center', 800);
      }
    }
  }

  return {
    update, draw,
    key(code) {
      if (!choosing) return;
      if (code === 'Digit1' || code === 'Numpad1') applyChoice(0);
      else if (code === 'Digit2' || code === 'Numpad2') applyChoice(1);
      else if (code === 'Digit3' || code === 'Numpad3') applyChoice(2);
      else if (code === 'ArrowLeft' || code === 'KeyA') choiceIdx = (choiceIdx + 2) % 3;
      else if (code === 'ArrowRight' || code === 'KeyD') choiceIdx = (choiceIdx + 1) % 3;
      else if (code === 'Space' || code === 'Enter') applyChoice(choiceIdx);
    },
    pointer(type, x, y) {
      if (choosing) {
        for (let i = 0; i < 3; i++) {
          const [cx, cy, cw, ch] = cardRect(i);
          if (hud.hitRect(x, y, cx, cy, cw, ch)) {
            choiceIdx = i;
            if (type === 'down') applyChoice(i);
          }
        }
        return;
      }
      if (type === 'down') { ptrDown = true; ptrX = x; ptrY = y; }
      else if (type === 'move' && ptrDown) { ptrX = x; ptrY = y; }
      else if (type === 'up') { ptrDown = false; }
    }
  };
}

registerGame({
  id: 'survivor',
  title: 'Horde Survivor',
  cat: 'Action',
  counterpart: 'Vampire Survivors',
  create: createSurvivor,
  description: 'Outlast 5 escalating gothic minutes! Auto-cast arcane weapons, vacuum XP gems, and evolve lethal relic synergies against endless hordes & crypt bosses.',
  guide: 'WASD / Arrows|Move,1 2 3|Pick upgrade,Drag anywhere to move · Click cards to level up',
  modes: ['Crypt Survival', 'Hyper Horde'],
  modeDetails: [
    'Survive 5 escalating minutes in the haunted crypt and defeat minute-mark bosses.',
    'Faster relentless monster swarms, stronger bosses, and 1.5× score multiplier!'
  ],
  mastery: [
    'Pair Garlic Aura or Orbiting Runes with Magic Wand early to carve safe XP corridors.',
    'Reach Level 5 with 3 different relics equipped',
    'Defeat a Crypt Boss and claim its treasure',
    'Survive all 5 minutes or reach 300 KOs in one run'
  ],
  playTips: 'Keep moving in wide loops so dropped XP gems cluster together. When a blue Magnet orb drops, save it briefly until a boss wave fills the floor with gems, then vacuum the entire map for multiple instant level-ups!',
  aliases: 'vampire survivors horde roguelike bullet heaven survival crypt skeletons bats autofire xp upgrades',
  soundBank: 7,
  controller: ['Digit1', 'Digit2', 'Digit3', 'Space'],
  cover(h) {
    const { c, rect, path, line, dot, grad, sky, glow, place, sparkle, stars, random, float, tilt, rr } = h;
    sky('#090517', '#1d0d36', '#2a1038', '#12081c');
    stars(42, 650, 175);
    // Blood moon
    glow(475, 74, 92, '#f43f5e77');
    dot(475, 74, 34, '#ffe4e6');
    dot(466, 68, 8, '#fda4af66');
    // Distant gothic silhouettes
    path([-100, 220, 40, 168, 55, 130, 72, 168, 170, 178, 220, 122, 240, 178, 390, 190, 450, 145, 510, 188, 700, 170, 700, 330, -100, 330], '#120923');
    // Crypt floor perspective grid
    rect(-200, 212, 1000, 120, grad(0, 212, 0, 320, '#1e1635', '#0e0a1a'));
    for (let i = -3; i < 14; i++) line(i * 60 - 60, 212, i * 85 - 160, 320, '#6d28d933', 1.4);
    for (let y = 228; y < 320; y += 22) line(-100, y, 700, y, '#6d28d92b', 1.2);
    // Glowing XP Gems
    for (let i = 0; i < 18; i++) {
      const gx = random(35, 565), gy = random(224, 304);
      const col = i % 4 === 0 ? '#facc15' : i % 3 === 0 ? '#34d399' : '#38bdf8';
      path([gx, gy - 7, gx + 5, gy, gx, gy + 7, gx - 5, gy], col);
    }
    // Approaching Bats & Skeletons
    for (const [bx, by, sc] of [[92, 118, 1.1], [156, 86, 0.9], [435, 130, 1.05], [520, 96, 0.85]]) {
      place(bx, by + float * 5, sc, tilt * 0.12, () => {
        path([0, -4, -22, -12, -13, 8, 0, 3, 13, 8, 22, -12], '#7e22ce');
        dot(-4, -1, 2.2, '#fb7185'); dot(4, -1, 2.2, '#fb7185');
      });
    }
    for (const [sx, sy, sc] of [[104, 245, 1.05], [166, 266, 0.95], [456, 250, 1.15], [528, 272, 1]]) {
      place(sx, sy, sc, 0, () => {
        rr(c, -11, -6, 22, 26, 4, '#334155');
        dot(0, -14, 12, '#e2e8f0');
        dot(-4, -15, 2.5, '#ef4444'); dot(4, -15, 2.5, '#ef4444');
      });
    }
    // Garlic aura & Orbiting Runes around Hero
    glow(295, 212, 95, '#34d39944');
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + tilt * 0.5;
      place(295 + Math.cos(a) * 86, 206 + Math.sin(a) * 32, 1, a * 0.3, () => {
        rr(c, -10, -13, 20, 26, 3, '#312e81', '#a78bfa', 2);
        sparkle(0, 0, 7, '#fde047');
      });
    }
    // Lightning bolt striking right horde
    path([462, 0, 444, 108, 466, 114, 446, 232, 480, 104, 458, 98, 482, 0], '#fde047');
    glow(456, 234, 48, '#38bdf8aa');
    // Whip Slash Arc
    c.strokeStyle = '#f43f5e'; c.lineWidth = 7; c.beginPath(); c.moveTo(295, 204); c.quadraticCurveTo(195, 168, 115, 226); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    // Hero Vampire Hunter center
    place(295, 208 + float * 3, 1.35, 0, () => {
      path([-16, 24, 16, 24, 10, -12, -10, -12], '#b91c1c');
      rr(c, -10, -12, 20, 26, 5, '#1e293b', '#94a3b8', 1.5);
      dot(0, -21, 10, '#fde68a');
      path([-20, -26, 20, -26, 10, -30, 0, -45, -10, -30], '#1e1b4b');
      dot(4, -22, 2.2, '#38bdf8');
    });
    sparkle(200, 128, 12, '#38bdf8');
    sparkle(386, 152, 9, '#fde047');
  }
});

// ============================================================================
// 2. BLADE SPIRE (Counterpart: Celeste / Hollow Knight)
// ============================================================================
function createHollow(g) {
  const c = g.ctx, hud = hudKit(c);
  const speedrun = g.mode === 1;
  const T = 30; // 32x18 = 960x540 exact!

  // 10 handcrafted precision spire chambers (each 18 rows × 32 chars)
  // # solid, ^v<> spikes, C crumble, S spring, D dash-crystal, B winged gem, H/V moving plat, P start, E exit
  const CHAMBERS = [
    // 1. Moonlit Threshold
    [
      '################################',
      '#..............................#',
      '#........................B.....#',
      '#.......................###....#',
      '#..............................#',
      '#..........................E...#',
      '#........................#####.#',
      '#...................D..........#',
      '#..............................#',
      '#.............####.............#',
      '#..............................#',
      '#.......####...................#',
      '#..............................#',
      '#..P...........................#',
      '######..^^^....^^^^^.....#######',
      '################################',
      '################################',
      '################################'
    ],
    // 2. Wall-Kick Shaft
    [
      '################################',
      '#...................#.....E....#',
      '#....B..............#...######.#',
      '#...###.............#..........#',
      '#..........#........#..D.......#',
      '#..........#...................#',
      '#..........#.......###.........#',
      '#..........#...................#',
      '#..........#......#............#',
      '#.....##...#......#............#',
      '#..........#......#............#',
      '#..........#......#...##.......#',
      '#..P.......#......#............#',
      '######.....#......#............#',
      '######^^^^^#^^^^^^#^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 3. Crystal Chasm
    [
      '################################',
      '#..............................#',
      '#................B.............#',
      '#..............................#',
      '#..........................E...#',
      '#.........................####.#',
      '#....................D.........#',
      '#..............................#',
      '#................D.............#',
      '#............D.................#',
      '#........D.....................#',
      '#..............................#',
      '#..P...........................#',
      '#####..........................#',
      '#####^^^^^^^^^^^^^^^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 4. Crumble Bridge
    [
      '################################',
      '#..............................#',
      '#..................B...........#',
      '#..............................#',
      '#..........................E...#',
      '#.........................####.#',
      '#..............................#',
      '#....................CC........#',
      '#..............D...............#',
      '#..............................#',
      '#.........CC...................#',
      '#..............................#',
      '#..P..CC.......................#',
      '#####..........................#',
      '#####^^^^^^^^^^^^^^^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 5. Spring Belfry
    [
      '################################',
      '#..............................#',
      '#.......B......................#',
      '#......###.....................#',
      '#..........................E...#',
      '#........................#####.#',
      '#..................D...........#',
      '#..............................#',
      '#............###...............#',
      '#............#.................#',
      '#............#.....S...........#',
      '#............#....###..........#',
      '#..P....S....#.................#',
      '#####..###...#.................#',
      '#####^^###^^^#^^^^^^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 6. Moving Shuttles
    [
      '################################',
      '#..............................#',
      '#..............B...............#',
      '#..............................#',
      '#..........................E...#',
      '#.........................####.#',
      '#..............................#',
      '#...................V..........#',
      '#..............................#',
      '#............H.................#',
      '#..............................#',
      '#......D.......................#',
      '#..P...........................#',
      '#####..........................#',
      '#####^^^^^^^^^^^^^^^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 7. Twin Chimneys
    [
      '################################',
      '#.......................#...E..#',
      '#............B..........#..###.#',
      '#...........###.........#......#',
      '#......#..........#........D...#',
      '#......#..........#............#',
      '#......#....D.....#............#',
      '#......#..........#....#.......#',
      '#......#..........#....#.......#',
      '#.##...#..........#....#.......#',
      '#......#..........#....#.......#',
      '#......#....S.....#....#.......#',
      '#..P...#...###....#....#.......#',
      '#####..#...###....#....#.......#',
      '#####^^#^^^###^^^^#^^^^#^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 8. Skyline Gauntlet
    [
      '################################',
      '#..............................#',
      '#.......................B......#',
      '#..............................#',
      '#..........................E...#',
      '#.........................####.#',
      '#...................D..........#',
      '#..............................#',
      '#..............CC..............#',
      '#..............................#',
      '#.........D...........S........#',
      '#....................###.......#',
      '#..P...S.......................#',
      '#####.###......................#',
      '#####^###^^^^^^^^^^^^^^^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 9. Obsidian Spire
    [
      '################################',
      '#...E..........................#',
      '#.#####........................#',
      '#.......D............B.........#',
      '#..............................#',
      '#.........CC.........###.......#',
      '#..............................#',
      '#................V.............#',
      '#..............................#',
      '#..........H...................#',
      '#..............................#',
      '#.......................S......#',
      '#..P........D..........###.....#',
      '#####..................###.....#',
      '#####^^^^^^^^^^^^^^^^^^###^^^^^#',
      '################################',
      '################################',
      '################################'
    ],
    // 10. Summit Crown
    [
      '################################',
      '#..............E...............#',
      '#.............###..............#',
      '#..............................#',
      '#........D...........D.........#',
      '#..............................#',
      '#....B...................CC....#',
      '#...###........................#',
      '#..............H...............#',
      '#..............................#',
      '#........CC...........D........#',
      '#..............................#',
      '#..P..S..............S.........#',
      '########............###........#',
      '########^^^^^^^^^^^^###^^^^^^^^#',
      '################################',
      '################################',
      '################################'
    ]
  ];

  const CHAMBER_NAMES = [
    'MOONLIT THRESHOLD', 'WALL-KICK SHAFT', 'CRYSTAL CHASM', 'CRUMBLE BRIDGE', 'SPRING BELFRY',
    'MOVING SHUTTLES', 'TWIN CHIMNEYS', 'SKYLINE GAUNTLET', 'OBSIDIAN SPIRE', 'SUMMIT CROWN'
  ];
  const arp = makeArp(g);
  const snow = Array.from({ length: 34 }, () => ({ x: rand(0, 960), y: rand(0, 540), vx: rand(-38, -14), vy: rand(18, 44), r: rand(1.2, 2.7) }));
  let roomIdx = 0, elapsed = 0, score = 0, deaths = 0, gemsGot = 0;
  let solid = [], spikes = [], crumbles = [], springs = [], crystals = [], movers = [];
  let spawn = { x: 90, y: 360 }, exit = { x: 840, y: 150 }, berry = null;
  let collectedRooms = new Set();
  let m0 = false, m1 = false, m2 = false, ended = false;
  let hitstopT = 0, respawnT = 0, wipeT = 0;
  const ghosts = [], dust = [];

  const p = {
    x: 90, y: 360, w: 18, h: 24, vx: 0, vy: 0,
    facing: 1, grounded: false, wallDir: 0,
    coyote: 0, wallCoyote: 0, lastWall: 0, jumpBuf: 0,
    canDash: true, dashT: 0, dashVx: 0, dashVy: 0,
    scarf: Array.from({ length: 6 }, () => ({ x: 90, y: 360 }))
  };

  // Virtual touch controls state
  const touch = { left: false, right: false, jump: false, dash: false };

  function loadRoom(idx) {
    roomIdx = idx;
    const map = CHAMBERS[idx];
    solid = []; spikes = []; crumbles = []; springs = []; crystals = []; movers = [];
    berry = null;
    for (let r = 0; r < 18; r++) {
      for (let col = 0; col < 32; col++) {
        const ch = map[r][col];
        const x = col * T, y = r * T;
        if (ch === '#') solid.push({ x, y, w: T, h: T, col, r });
        else if (ch === '^' || ch === 'v' || ch === '<' || ch === '>') spikes.push({ x, y, dir: ch });
        else if (ch === 'C') crumbles.push({ x, y, w: T, h: T, state: 0, t: 0 });
        else if (ch === 'S') springs.push({ x, y: y + 18, w: T, h: 12, anim: 0 });
        else if (ch === 'D') crystals.push({ x: x + 15, y: y + 15, cd: 0, bob: rand(0, TAU) });
        else if (ch === 'H') movers.push({ x, y, w: T * 2.4, h: 16, ox: x, oy: y, axis: 'x', amp: 95, spd: 1.85, ph: 0, dx: 0, dy: 0 });
        else if (ch === 'V') movers.push({ x, y, w: T * 2.2, h: 16, ox: x, oy: y, axis: 'y', amp: 76, spd: 1.95, ph: 0, dx: 0, dy: 0 });
        else if (ch === 'P') spawn = { x: x + 6, y: y + 4 };
        else if (ch === 'E') exit = { x: x + 15, y: y + 15 };
        else if (ch === 'B' && !collectedRooms.has(idx)) berry = { x: x + 15, y: y + 15, bob: 0 };
      }
    }
    resetPlayer();
    wipeT = 0.42;
  }

  function resetPlayer() {
    p.x = spawn.x; p.y = spawn.y; p.vx = 0; p.vy = 0;
    p.facing = 1; p.grounded = false; p.wallDir = 0;
    p.coyote = 0; p.wallCoyote = 0; p.jumpBuf = 0;
    p.canDash = true; p.dashT = 0;
    for (const s of p.scarf) { s.x = p.x + 9; s.y = p.y + 8; }
    for (const cr of crumbles) { cr.state = 0; cr.t = 0; }
    for (const d of crystals) d.cd = 0;
  }

  function die() {
    if (respawnT > 0) return;
    deaths++;
    respawnT = speedrun ? 0.24 : 0.36;
    g.fx('hit');
    g.note?.(45, 0.14, 'sawtooth', 0.18);
    g.flash?.('#f43f5e', 0.24);
    g.ring?.(p.x + 9, p.y + 12, '#ff4d8d', 64);
    g.shake(7);
    g.burst(p.x + 9, p.y + 12, '#ff4d8d', 24);
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function getSolids() {
    const out = solid.slice();
    for (const cr of crumbles) if (cr.state < 2) out.push(cr);
    for (const mv of movers) out.push(mv);
    return out;
  }

  function startDash() {
    if (!p.canDash || p.dashT > 0 || respawnT > 0) return;
    let dx = (g.down('ArrowRight') || g.down('KeyD') || touch.right ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') || touch.left ? 1 : 0);
    let dy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
    if (dx === 0 && dy === 0) dx = p.facing;
    const len = Math.hypot(dx, dy) || 1;
    p.canDash = false;
    p.dashT = 0.165;
    p.dashVx = (dx / len) * 575;
    p.dashVy = (dy / len) * 575;
    p.vx = p.dashVx;
    p.vy = p.dashVy;
    if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
    hitstopT = 0.032;
    g.hitstop?.(0.03);
    g.flash?.('#38bdf8', 0.14);
    g.fx('jump');
    g.chord?.([71, 76], 0.11, 'triangle', 0.18);
    g.ring?.(p.x + 9, p.y + 12, '#ffffff', 54);
    g.ring?.(p.x + 9, p.y + 12, '#38bdf8', 36);
    g.shake(4);
  }

  function update(dt) {
    arp.tick(dt);
    if (ended) return;
    elapsed += dt;
    for (const sf of snow) {
      sf.x = (sf.x + sf.vx * dt + 960) % 960;
      sf.y = (sf.y + sf.vy * dt + 540) % 540;
    }
    if (wipeT > 0) wipeT = Math.max(0, wipeT - dt);
    if (hitstopT > 0) { hitstopT -= dt; return; }
    if (respawnT > 0) {
      respawnT -= dt;
      if (respawnT <= 0) resetPlayer();
      return;
    }

    // Update moving platforms
    for (const mv of movers) {
      const prevX = mv.x, prevY = mv.y;
      mv.ph += dt * mv.spd;
      if (mv.axis === 'x') mv.x = mv.ox + Math.sin(mv.ph) * mv.amp;
      else mv.y = mv.oy + Math.sin(mv.ph) * mv.amp;
      mv.dx = mv.x - prevX; mv.dy = mv.y - prevY;
      // Carry player if standing on top
      if (p.grounded && overlap(p.x, p.y + p.h, p.w, 3, prevX, prevY, mv.w, 6)) {
        p.x += mv.dx; p.y += mv.dy;
      }
    }

    // Update crumbling blocks & crystals & springs
    for (const cr of crumbles) {
      if (cr.state === 1) {
        if ((cr.t -= dt) <= 0) {
          cr.state = 2; cr.t = 2.5;
          g.burst(cr.x + 15, cr.y + 15, '#94a3b8', 10);
          g.fx('tap');
        }
      } else if (cr.state === 2) {
        if ((cr.t -= dt) <= 0) cr.state = 0;
      }
    }
    for (const d of crystals) { d.bob += dt * 4; if (d.cd > 0) d.cd -= dt; }
    for (const s of springs) if (s.anim > 0) s.anim = Math.max(0, s.anim - dt * 5);
    if (berry) berry.bob += dt * 5;

    const moveX = (g.down('ArrowRight') || g.down('KeyD') || touch.right ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') || touch.left ? 1 : 0);
    const jumpHeld = g.down('Space') || g.down('KeyZ') || g.down('ArrowUp') || g.down('KeyW') || touch.jump;
    if (p.jumpBuf > 0) p.jumpBuf -= dt;
    if (p.coyote > 0) p.coyote -= dt;
    if (p.wallCoyote > 0) p.wallCoyote -= dt;

    // Movement & Air Dash
    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.dashVx; p.vy = p.dashVy;
      if (Math.floor(elapsed * 90) % 2 === 0) ghosts.push({ x: p.x, y: p.y, col: '#38bdf8', ttl: 0.22 });
      if (p.dashT <= 0) { p.vx *= 0.45; p.vy *= 0.45; }
    } else {
      const maxSpd = 240;
      const accel = p.grounded ? 2100 : 1450;
      if (moveX !== 0) {
        p.facing = moveX;
        p.vx = clamp(p.vx + moveX * accel * dt, -maxSpd, maxSpd);
      } else {
        const fric = p.grounded ? 1900 : 750;
        if (Math.abs(p.vx) <= fric * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * fric * dt;
      }
      const maxFall = (p.wallDir !== 0 && p.vy > 0 && moveX === p.wallDir) ? 125 : 495;
      p.vy = Math.min(maxFall, p.vy + 1220 * dt);
      if (!jumpHeld && p.vy < -170) p.vy *= Math.pow(0.08, dt);
    }

    // Jump / Wall-Jump execution
    if (p.jumpBuf > 0) {
      if (p.coyote > 0) {
        p.vy = -448;
        p.grounded = false; p.coyote = 0; p.jumpBuf = 0; p.dashT = 0;
        g.fx('jump');
        for (let i = 0; i < 5; i++) dust.push({ x: p.x + 9, y: p.y + p.h, vx: rand(-60, 60), vy: rand(-30, 0), ttl: 0.25 });
      } else if (p.wallCoyote > 0) {
        p.vx = -p.lastWall * 270;
        p.vy = -435;
        p.facing = -p.lastWall;
        p.wallCoyote = 0; p.jumpBuf = 0; p.dashT = 0;
        g.fx('jump');
        g.note?.(69, 0.06, 'triangle', 0.14);
        for (let i = 0; i < 6; i++) dust.push({ x: p.x + (p.lastWall > 0 ? p.w : 0), y: p.y + 12, vx: -p.lastWall * rand(40, 110), vy: rand(-60, 20), ttl: 0.25 });
      }
    }

    // Collisions X
    const allSolids = getSolids();
    p.x += p.vx * dt;
    p.wallDir = 0;
    for (const b of allSolids) {
      if (overlap(p.x, p.y, p.w, p.h, b.x, b.y, b.w, b.h)) {
        if (p.vx > 0) { p.x = b.x - p.w; p.wallDir = 1; }
        else if (p.vx < 0) { p.x = b.x + b.w; p.wallDir = -1; }
        p.vx = 0;
      }
    }
    // Check adjacent wall even when vx === 0 for crisp wall-slide/wall-jump
    if (p.wallDir === 0 && !p.grounded) {
      for (const b of allSolids) {
        if (overlap(p.x + 2, p.y + 3, p.w, p.h - 6, b.x, b.y, b.w, b.h)) { p.wallDir = 1; break; }
        if (overlap(p.x - 2, p.y + 3, p.w, p.h - 6, b.x, b.y, b.w, b.h)) { p.wallDir = -1; break; }
      }
    }
    if (p.wallDir !== 0 && !p.grounded) { p.wallCoyote = 0.095; p.lastWall = p.wallDir; }

    // Collisions Y
    p.y += p.vy * dt;
    const wasGrounded = p.grounded;
    p.grounded = false;
    for (const b of allSolids) {
      if (overlap(p.x, p.y, p.w, p.h, b.x, b.y, b.w, b.h)) {
        if (p.vy >= 0) {
          p.y = b.y - p.h;
          p.vy = 0;
          p.grounded = true;
          p.coyote = 0.1;
          p.canDash = true;
          if (b.state === 0) { b.state = 1; b.t = 0.48; }
        } else {
          p.y = b.y + b.h;
          p.vy = 0;
        }
      }
    }
    if (p.grounded && !wasGrounded) {
      for (let i = 0; i < 4; i++) dust.push({ x: p.x + 9, y: p.y + p.h, vx: rand(-55, 55), vy: rand(-25, 0), ttl: 0.2 });
    }

    // Springs
    for (const s of springs) {
      if (overlap(p.x, p.y, p.w, p.h, s.x + 2, s.y, s.w - 4, s.h)) {
        p.vy = -612;
        p.grounded = false;
        p.canDash = true;
        p.dashT = 0;
        s.anim = 1;
        g.fx('jump');
        g.note?.(79, 0.11, 'sine', 0.18);
        g.ring?.(s.x + 15, s.y, '#fde047', 34);
      }
    }

    // Dash Crystals
    for (const d of crystals) {
      if (d.cd <= 0 && dist2(p.x + 9, p.y + 12, d.x, d.y) < 23 * 23) {
        d.cd = 2.2;
        p.canDash = true;
        hitstopT = 0.025;
        g.hitstop?.(0.025);
        g.fx('score');
        g.chord?.([76, 83, 88], 0.14, 'triangle', 0.18);
        g.burst(d.x, d.y, '#34d399', 16);
        g.ring?.(d.x, d.y, '#34d399', 48);
      }
    }

    // Winged Gem / Strawberry
    if (berry && dist2(p.x + 9, p.y + 12, berry.x, berry.y) < 24 * 24) {
      collectedRooms.add(roomIdx);
      gemsGot++;
      score += 500;
      g.score(score);
      g.fx('clear');
      g.hitstop?.(0.04);
      g.flash?.('#ff4d8d', 0.22);
      g.ring?.(berry.x, berry.y, '#ff4d8d', 74);
      arp.play([69, 73, 76, 81], 0.055, 0.18, 'triangle', 0.22);
      g.burst(berry.x, berry.y, '#ff4d8d', 26);
      g.popup(berry.x, berry.y - 16, 'WINGED GEM! +500', '#ff4d8d');
      berry = null;
      if (!m1 && gemsGot >= 5) { m1 = true; g.medal(1); }
    }

    // Spikes (forgiving inset hitbox)
    for (const sp of spikes) {
      if (overlap(p.x + 3, p.y + 4, p.w - 6, p.h - 6, sp.x + 5, sp.y + 8, T - 10, T - 10)) {
        die();
        return;
      }
    }
    if (p.y > 560) { die(); return; }

    // Exit Gate
    if (dist2(p.x + 9, p.y + 12, exit.x, exit.y) < 28 * 28) {
      score += 300;
      g.score(score);
      g.fx('clear');
      g.flash?.('#fde047', 0.2);
      g.ring?.(exit.x, exit.y, '#fde047', 85);
      g.burst(exit.x, exit.y, '#fde047', 24);
      if (!m0 && roomIdx >= 3) { m0 = true; g.medal(0); }
      if (roomIdx < CHAMBERS.length - 1) {
        arp.play([64, 68, 71, 76], 0.055, 0.18, 'triangle', 0.2);
        g.popup(480, 120, `CHAMBER ${roomIdx + 1} CLEARED!`, '#fde047');
        loadRoom(roomIdx + 1);
      } else {
        const timeBonus = Math.max(0, Math.round((180 - elapsed) * (speedrun ? 18 : 10)));
        const deathBonus = Math.max(0, 1000 - deaths * 80);
        score += 1000 + timeBonus + deathBonus;
        g.score(score);
        if (!m2 && (deaths <= 8 || (speedrun && elapsed < 95))) { m2 = true; g.medal(2); }
        ended = true;
        arp.play([60, 64, 67, 72, [72, 76, 79, 84]], 0.07, 0.34, 'triangle', 0.28);
        const ts = elapsed.toFixed(1) + 's';
        g.over('Spire Summit Reached!', `10 Chambers · ${gemsGot}/10 Gems · ${deaths} Deaths · ${ts}`);
      }
      return;
    }

    // Update scarf ribbon
    p.scarf[0].x = p.x + 9 - p.facing * 4;
    p.scarf[0].y = p.y + 8;
    for (let i = 1; i < p.scarf.length; i++) {
      const prev = p.scarf[i - 1], cur = p.scarf[i];
      cur.x = lerp(cur.x, prev.x - p.facing * 5.5, clamp(dt * 24, 0, 1));
      cur.y = lerp(cur.y, prev.y + 1.4, clamp(dt * 24, 0, 1));
    }

    for (let i = ghosts.length - 1; i >= 0; i--) if ((ghosts[i].ttl -= dt) <= 0) ghosts.splice(i, 1);
    for (let i = dust.length - 1; i >= 0; i--) {
      dust[i].x += dust[i].vx * dt; dust[i].y += dust[i].vy * dt;
      if ((dust[i].ttl -= dt) <= 0) dust.splice(i, 1);
    }
  }

  function draw() {
    // Twilight Spire Backdrop with Aurora & Layered Mountain Peaks
    const bg = c.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, '#07061a'); bg.addColorStop(0.55, '#19133c'); bg.addColorStop(1, '#2b1b4d');
    c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

    // Subtle Shimmering Aurora Ribbon
    c.save();
    const aur = c.createLinearGradient(0, 50, 960, 210);
    aur.addColorStop(0, 'rgba(56,189,248,0)');
    aur.addColorStop(0.35, 'rgba(52,211,153,0.14)');
    aur.addColorStop(0.65, 'rgba(167,139,250,0.16)');
    aur.addColorStop(1, 'rgba(244,63,94,0)');
    c.fillStyle = aur;
    c.beginPath(); c.moveTo(0, 125);
    for (let x = 0; x <= 960; x += 60) c.lineTo(x, 110 + Math.sin(x * 0.008 + elapsed * 1.1 + roomIdx) * 26);
    for (let x = 960; x >= 0; x -= 60) c.lineTo(x, 175 + Math.sin(x * 0.008 + elapsed * 0.9 + roomIdx + 1) * 22);
    c.closePath(); c.fill();
    c.restore();

    // Parallax stars & distant snow-capped mountain silhouette
    c.fillStyle = 'rgba(226,232,240,0.52)';
    for (let i = 0; i < 48; i++) {
      const sx = (i * 197 + roomIdx * 83) % 940 + 10;
      const sy = (i * 113 + roomIdx * 47) % 340 + 28;
      const tw = 0.55 + Math.sin(elapsed * 3.5 + i) * 0.45;
      c.globalAlpha = tw;
      c.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
    }
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(18,14,44,0.72)';
    c.beginPath(); c.moveTo(0, 540);
    for (let i = 0; i <= 8; i++) {
      const mx = i * 120;
      const my = 290 + ((i * 67 + roomIdx * 31) % 90) - (i % 2 ? 75 : 0);
      c.lineTo(mx, my);
    }
    c.lineTo(960, 540); c.closePath(); c.fill();
    c.fillStyle = 'rgba(13,10,32,0.55)';
    for (let i = 0; i < 6; i++) {
      c.fillRect(85 + i * 165, 60, 38, 450);
    }
    // Falling mountain snow particles
    c.fillStyle = 'rgba(241,245,249,0.5)';
    for (const sf of snow) { c.beginPath(); c.arc(sf.x, sf.y, sf.r, 0, TAU); c.fill(); }

    // Moving Platform tracks + platforms
    for (const mv of movers) {
      c.strokeStyle = 'rgba(148,163,184,0.28)'; c.lineWidth = 3; c.setLineDash([6, 6]);
      c.beginPath();
      if (mv.axis === 'x') { c.moveTo(mv.ox - mv.amp + mv.w / 2, mv.oy + 8); c.lineTo(mv.ox + mv.amp + mv.w / 2, mv.oy + 8); }
      else { c.moveTo(mv.ox + mv.w / 2, mv.oy - mv.amp + 8); c.lineTo(mv.ox + mv.w / 2, mv.oy + mv.amp + 8); }
      c.stroke(); c.setLineDash([]);
      rr(c, mv.x, mv.y, mv.w, mv.h, 5, '#3b82f6', '#93c5fd', 2);
      c.fillStyle = '#fde047'; c.fillRect(mv.x + mv.w / 2 - 6, mv.y + 5, 12, 5);
    }

    // Solid Spire Tiles
    for (const b of solid) {
      c.fillStyle = '#252145';
      c.fillRect(b.x, b.y, b.w, b.h);
      c.fillStyle = '#383268';
      c.fillRect(b.x, b.y, b.w, 4);
      c.strokeStyle = 'rgba(139,92,246,0.22)'; c.lineWidth = 1;
      c.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    }

    // Crumbling Blocks
    for (const cr of crumbles) {
      if (cr.state === 2) {
        c.strokeStyle = 'rgba(148,163,184,0.28)'; c.setLineDash([4, 4]);
        c.strokeRect(cr.x + 3, cr.y + 3, cr.w - 6, cr.h - 6); c.setLineDash([]);
      } else {
        const jx = cr.state === 1 ? Math.sin(elapsed * 65) * 2.5 : 0;
        rr(c, cr.x + jx, cr.y, cr.w, cr.h, 4, '#64748b', '#cbd5e1', 1.6);
        c.strokeStyle = '#1e293b'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(cr.x + 6 + jx, cr.y + 6); c.lineTo(cr.x + 16 + jx, cr.y + 18); c.lineTo(cr.x + 24 + jx, cr.y + 12); c.stroke();
      }
    }

    // Spikes
    for (const sp of spikes) {
      c.fillStyle = '#f43f5e';
      c.strokeStyle = '#ffe4e6'; c.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const sx = sp.x + i * 10;
        c.beginPath();
        c.moveTo(sx + 1, sp.y + T); c.lineTo(sx + 5, sp.y + 12); c.lineTo(sx + 9, sp.y + T);
        c.closePath(); c.fill(); c.stroke();
      }
    }

    // Springs
    for (const s of springs) {
      const lift = s.anim * 7;
      c.fillStyle = '#475569'; c.fillRect(s.x + 4, s.y + 6, s.w - 8, 6);
      rr(c, s.x + 2, s.y - lift, s.w - 4, 7, 3, '#facc15', '#fef9c3', 1.5);
    }

    // Dash Crystals
    for (const d of crystals) {
      const y = d.y + Math.sin(d.bob) * 4;
      if (d.cd > 0) {
        c.strokeStyle = 'rgba(52,211,153,0.35)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(d.x, y - 10); c.lineTo(d.x + 8, y); c.lineTo(d.x, y + 10); c.lineTo(d.x - 8, y); c.closePath(); c.stroke();
      } else {
        const cg = c.createRadialGradient(d.x, y, 2, d.x, y, 22);
        cg.addColorStop(0, 'rgba(52,211,153,0.55)'); cg.addColorStop(1, 'rgba(52,211,153,0)');
        c.fillStyle = cg; c.beginPath(); c.arc(d.x, y, 22, 0, TAU); c.fill();
        c.fillStyle = '#34d399';
        c.beginPath(); c.moveTo(d.x, y - 11); c.lineTo(d.x + 9, y); c.lineTo(d.x, y + 11); c.lineTo(d.x - 9, y); c.closePath(); c.fill();
        c.fillStyle = '#ecfdf5';
        c.beginPath(); c.moveTo(d.x, y - 6); c.lineTo(d.x + 4, y); c.lineTo(d.x, y + 6); c.lineTo(d.x - 4, y); c.closePath(); c.fill();
      }
    }

    // Winged Gem / Strawberry
    if (berry) {
      const bx = berry.x, by = berry.y + Math.sin(berry.bob) * 5;
      const flap = Math.sin(berry.bob * 2.5) * 6;
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 20, by - 9 + flap); c.lineTo(bx - 14, by + 5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(bx + 6, by); c.lineTo(bx + 20, by - 9 + flap); c.lineTo(bx + 14, by + 5); c.closePath(); c.fill();
      c.fillStyle = '#ff4d8d';
      c.beginPath(); c.arc(bx, by, 9, 0, TAU); c.fill();
      c.fillStyle = '#4ade80'; c.fillRect(bx - 4, by - 12, 8, 4);
      c.fillStyle = '#fef08a'; c.fillRect(bx - 3, by - 2, 2, 2); c.fillRect(bx + 2, by + 2, 2, 2);
    }

    // Exit Archway
    const eg = c.createRadialGradient(exit.x, exit.y, 4, exit.x, exit.y, 34);
    eg.addColorStop(0, 'rgba(250,204,21,0.6)'); eg.addColorStop(1, 'rgba(139,92,246,0)');
    c.fillStyle = eg; c.beginPath(); c.arc(exit.x, exit.y, 34, 0, TAU); c.fill();
    rr(c, exit.x - 14, exit.y - 20, 28, 36, 14, '#1e1b4b', '#fde047', 2.5);
    rr(c, exit.x - 8, exit.y - 13, 16, 26, 8, '#fde04766');

    // Dash Ghosts & Dust
    for (const gh of ghosts) {
      c.save(); c.globalAlpha = gh.ttl * 2.5;
      rr(c, gh.x, gh.y, p.w, p.h, 5, gh.col);
      c.restore();
    }
    for (const d of dust) {
      c.fillStyle = `rgba(226,232,240,${d.ttl * 3})`;
      c.fillRect(d.x - 2, d.y - 2, 4, 4);
    }

    // Climber Hero + Hair/Scarf (Pink = Dash Ready, Cyan = Dash Spent!)
    if (respawnT <= 0) {
      const scarfCol = p.canDash ? '#ff4d8d' : '#38bdf8';
      for (let i = p.scarf.length - 1; i >= 0; i--) {
        const s = p.scarf[i];
        c.fillStyle = scarfCol;
        c.beginPath(); c.arc(s.x, s.y, 5.8 - i * 0.65, 0, TAU); c.fill();
      }
      // Body & Cloak
      rr(c, p.x + 1, p.y + 8, p.w - 2, p.h - 8, 4, '#312e81', '#e2e8f0', 1.3);
      // Head
      c.fillStyle = '#fff7ed';
      c.beginPath(); c.arc(p.x + 9, p.y + 7, 7, 0, TAU); c.fill();
      // Hair Cap reflecting dash state!
      c.fillStyle = scarfCol;
      c.beginPath(); c.arc(p.x + 9 - p.facing * 1.5, p.y + 5.5, 7.2, Math.PI * 0.95, Math.PI * 2.1); c.fill();
      // Eyes
      c.fillStyle = '#0f172a';
      c.fillRect(p.x + (p.facing > 0 ? 11 : 4), p.y + 5, 2.5, 3);
    }

    // Celeste Sweeping Diagonal Room Wipe
    if (wipeT > 0) {
      const f = clamp(wipeT / 0.42, 0, 1);
      const cutX = (1 - f) * 1240;
      c.fillStyle = '#07061a';
      c.beginPath();
      c.moveTo(cutX, 0); c.lineTo(1240, 0); c.lineTo(1240, 540); c.lineTo(cutX - 240, 540);
      c.closePath(); c.fill();
      c.strokeStyle = '#ff4d8d'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(cutX, 0); c.lineTo(cutX - 240, 540); c.stroke();
    }

    // Crisp HUD seated cleanly inside the 30px top spire border (zero playfield overlap!)
    hud.pill(14, 3, 250, 24, `${roomIdx + 1}/10 · ${CHAMBER_NAMES[roomIdx]}`, '#a78bfa');
    hud.pill(274, 3, 102, 24, `GEMS ${gemsGot}/10`, '#ff4d8d');
    hud.pill(716, 3, 118, 24, p.canDash ? 'DASH READY' : 'RECHARGING', p.canDash ? '#ff4d8d' : '#38bdf8');
    hud.pill(842, 3, 104, 24, speedrun ? elapsed.toFixed(2) + 's' : `DEATHS ${deaths}`, '#38bdf8');

    // Subtle On-Screen Touch/Click Controls (bottom corners)
    c.save(); c.globalAlpha = 0.55;
    hud.button(18, 482, 54, 42, '◀', touch.left, '#38bdf8');
    hud.button(80, 482, 54, 42, '▶', touch.right, '#38bdf8');
    hud.button(818, 482, 62, 42, 'JMP', touch.jump, '#a78bfa');
    hud.button(886, 482, 58, 42, 'DSH', p.canDash, '#ff4d8d');
    c.restore();
  }

  loadRoom(0);

  return {
    update, draw,
    key(code) {
      if (code === 'Space' || code === 'KeyZ' || code === 'ArrowUp' || code === 'KeyW') p.jumpBuf = 0.13;
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyC' || code === 'KeyJ') startDash();
    },
    pointer(type, x, y) {
      if (type === 'up') { touch.left = touch.right = touch.jump = touch.dash = false; return; }
      if (type === 'down') {
        if (hud.hitRect(x, y, 18, 482, 54, 42)) touch.left = true;
        else if (hud.hitRect(x, y, 80, 482, 54, 42)) touch.right = true;
        else if (hud.hitRect(x, y, 818, 482, 62, 42)) { touch.jump = true; p.jumpBuf = 0.13; }
        else if (hud.hitRect(x, y, 886, 482, 58, 42)) { touch.dash = true; startDash(); }
        else if (y < 470) {
          // Click anywhere in playfield aims an instant 8-way Air Dash!
          if (p.canDash) {
            const dx = x - (p.x + 9), dy = y - (p.y + 12);
            const len = Math.hypot(dx, dy) || 1;
            p.canDash = false; p.dashT = 0.165;
            p.dashVx = (dx / len) * 575; p.dashVy = (dy / len) * 575;
            p.vx = p.dashVx; p.vy = p.dashVy;
            if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
            hitstopT = 0.032; g.fx('jump'); g.ring?.(p.x + 9, p.y + 12, '#38bdf8', 42);
          } else {
            p.jumpBuf = 0.13;
          }
        }
      }
    }
  };
}

registerGame({
  id: 'hollow',
  title: 'Blade Spire',
  cat: 'Action',
  counterpart: 'Celeste / Hollow Knight',
  create: createHollow,
  description: 'Ascend 10 handcrafted moon-spire chambers with coyote jumps, wall-kicks, and an 8-directional crystal Air Dash! Collect hidden winged gems along the climb.',
  guide: 'WASD / Arrows|Move & Aim,Space / Z|Jump & Wall-Kick,Shift / X|8-Way Air Dash,Click playfield to aim dash or use corner pads',
  modes: ['Summit Ascent', 'Speedrun'],
  modeDetails: [
    'Scale all 10 handcrafted precision chambers and hunt hidden winged gems with zero-stress instant respawns.',
    'Race the live split clock with ultra-fast respawns for a Summit Speedrun record!'
  ],
  mastery: [
    'Your scarf glows pink when Air Dash is ready and turns cyan when spent. Touch ground, springs, or green crystals to recharge mid-flight!',
    'Clear Chamber 4 of the Blade Spire',
    'Collect 5 hidden Winged Gems in a single climb',
    'Reach the Summit with 8 or fewer deaths (or under 95s in Speedrun)'
  ],
  playTips: 'Hold Jump longer for full height or tap lightly for tight hops. You can jump right off vertical walls even without holding into them, and hitting a floating green Dash Crystal immediately gives you a fresh Air Dash mid-jump!',
  aliases: 'celeste hollow knight precision platformer air dash wall jump spikes indie summit speedrun',
  soundBank: 8,
  controller: ['Space', 'KeyX', 'ShiftLeft'],
  cover(h) {
    const { c, rect, path, line, dot, grad, sky, glow, place, sparkle, stars, float, tilt, rr } = h;
    sky('#070618', '#1b1140', '#311a5c', '#181034');
    stars(55, 680, 220);
    // Crescent moon
    glow(110, 74, 80, '#a78bfa88');
    dot(110, 74, 30, '#f5f3ff');
    dot(122, 66, 26, '#170f38');
    // Spire cliffs left & right
    path([-120, 320, -120, 150, 145, 162, 165, 320], '#1e193d');
    path([445, 320, 460, 118, 690, 108, 690, 320], '#251e4a');
    rect(-120, 150, 265, 8, '#6d28d9');
    rect(460, 118, 230, 8, '#7c3aed');
    // Jagged crimson spikes below chasm
    for (let x = 165; x < 445; x += 20) path([x, 320, x + 10, 266, x + 20, 320], '#f43f5e');
    // Floating green Dash Crystal mid-chasm
    place(362, 178 + float * 5, 1.35, tilt * 0.08, () => {
      glow(0, 0, 42, '#34d399aa');
      path([0, -18, 14, 0, 0, 18, -14, 0], '#34d399');
      path([0, -10, 7, 0, 0, 10, -7, 0], '#ecfdf5');
    });
    // Winged Gem on high right cliff
    place(515, 76 - float * 4, 1.25, 0, () => {
      path([-8, 0, -28, -14, -18, 8], '#f8fafc');
      path([8, 0, 28, -14, 18, 8], '#f8fafc');
      glow(0, 0, 26, '#ff4d8d88');
      dot(0, 0, 12, '#ff4d8d');
      rect(-5, -16, 10, 5, '#4ade80');
    });
    // Cyan-Pink Dash Afterimage Trail
    for (let i = 0; i < 4; i++) {
      c.globalAlpha = 0.16 + i * 0.14;
      rr(c, 168 + i * 32, 206 - i * 16, 22, 30, 6, i < 2 ? '#38bdf8' : '#ff4d8d');
    }
    c.globalAlpha = 1;
    // Hero mid-air dashing
    place(298, 148 + float * 3, 1.3, -0.22, () => {
      // Flowing vibrant pink scarf
      path([-6, 0, -34, 8, -56, 22, -48, 29, -24, 18, -4, 8], '#ff4d8d');
      rr(c, -10, -2, 20, 22, 5, '#312e81', '#e2e8f0', 1.6);
      dot(0, -10, 10, '#fff7ed');
      path([-12, -12, 8, -22, 12, -10, -10, -6], '#ff4d8d');
      dot(4, -11, 2, '#0f172a');
    });
    sparkle(250, 96, 10, '#38bdf8');
    sparkle(420, 134, 12, '#fde047');
  }
});

// ============================================================================
// 3. KATANA SLICE (Counterpart: Fruit Ninja)
// ============================================================================
function createFruit(g) {
  const c = g.ctx, hud = hudKit(c);
  const zen = g.mode === 1;

  const FRUITS = [
    { id: 'melon',  r: 36, rind: '#166534', stripe: '#4ade80', flesh: '#ef4444', juice: '#ef4444', pts: 12 },
    { id: 'orange', r: 28, rind: '#ea580c', stripe: '#fb923c', flesh: '#fb923c', juice: '#f97316', pts: 10 },
    { id: 'apple',  r: 27, rind: '#dc2626', stripe: '#f87171', flesh: '#fef3c7', juice: '#fca5a5', pts: 10 },
    { id: 'kiwi',   r: 25, rind: '#78350f', stripe: '#92400e', flesh: '#84cc16', juice: '#84cc16', pts: 12 },
    { id: 'pine',   r: 33, rind: '#ca8a04', stripe: '#fde047', flesh: '#fef08a', juice: '#facc15', pts: 15 },
    { id: 'dragon', r: 30, rind: '#db2777', stripe: '#a3e635', flesh: '#f8fafc', juice: '#ec4899', pts: 16 }
  ];

  const arp = makeArp(g);
  const items = [], halves = [], splats = [], trail = [], sparks = [], ribbons = [];
  const petals = Array.from({ length: 18 }, () => ({ x: rand(0, 960), y: rand(0, 540), vx: rand(-26, -10), vy: rand(16, 36), ph: rand(0, TAU), r: rand(3, 5.5) }));
  let elapsed = 0, zenLeft = 90, score = 0, misses = 0, slicedTotal = 0;
  let waveCd = 0.7, freezeT = 0, frenzyT = 0, frenzyCd = 0;
  let comboCount = 0, comboT = 0, comboX = 480, comboY = 240;
  let slicing = false, px = 480, py = 270, prevX = 480, prevY = 270;
  let kbMode = false, kbX = 480, kbY = 270, kbSlashT = 0;
  let m0 = false, m1 = false, m2 = false, ended = false, bombFlash = 0;

  function launchItem(fromSide = false) {
    const isSpecial = gameRoll() < (zen ? 0.08 : 0.075);
    const isBomb = !zen && !fromSide && frenzyT <= 0 && gameRoll() < Math.min(0.22, 0.1 + elapsed * 0.0014);
    let x, y, vx, vy;
    if (fromSide) {
      const left = gameRoll() < 0.5;
      x = left ? -24 : 984;
      y = rand(210, 420);
      vx = left ? rand(330, 520) : -rand(330, 520);
      vy = -rand(260, 440);
    } else {
      x = rand(150, 810);
      y = 576;
      const aimX = rand(260, 700);
      vy = -rand(655, 790);
      const flightT = -2 * vy / 580;
      vx = clamp((aimX - x) / flightT, -260, 260);
    }
    if (isBomb) {
      items.push({ kind: 'bomb', x, y, vx, vy, r: 29, ang: rand(0, TAU), spin: rand(-3.5, 3.5), peaked: false });
      g.chord?.([45, 48], 0.16, 'sawtooth', 0.1);
    } else if (isSpecial) {
      const sp = gameRoll() < 0.5 ? 'freeze' : 'frenzy';
      items.push({ kind: sp, x, y, vx, vy, r: 30, ang: rand(-0.6, 0.6), spin: rand(-3, 3), peaked: false });
    } else {
      const f = pick(FRUITS);
      items.push({ kind: 'fruit', f, x, y, vx, vy, r: f.r, ang: rand(0, TAU), spin: rand(-4, 4), peaked: false });
    }
  }

  function addSplat(x, y, col, r) {
    const blobs = Array.from({ length: 7 }, () => ({
      dx: rand(-r * 1.1, r * 1.1), dy: rand(-r * 1.1, r * 1.1), br: rand(4, r * 0.55)
    }));
    splats.push({ x, y, col, r, blobs, alpha: 0.72 });
    if (splats.length > 42) splats.shift();
  }

  function sliceItem(idx, cutAng) {
    const it = items[idx];
    items.splice(idx, 1);

    if (it.kind === 'bomb') {
      bombFlash = 1;
      ended = true;
      g.fx('boom');
      g.hitstop?.(0.08);
      g.shake(14);
      g.flash?.('#fff', 0.85);
      g.burst(it.x, it.y, '#f97316', 48);
      g.over('Bomb Detonated!', `Sliced ${slicedTotal} fruits before hitting a bomb`);
      return;
    }

    if (it.kind === 'freeze') {
      freezeT = 5.5;
      score += 20; g.score(score);
      g.fx('clear');
      g.flash?.('#38bdf8', 0.25);
      g.ring?.(it.x, it.y, '#38bdf8', 110);
      arp.play([76, 81, 83, 88], 0.055, 0.22, 'sine', 0.2);
      g.popup(it.x, it.y, 'FREEZE BANANA!', '#7dd3fc');
      addSplat(it.x, it.y, '#38bdf8', 32);
      return;
    }

    if (it.kind === 'frenzy') {
      frenzyT = 5.5; frenzyCd = 0;
      score += 20; g.score(score);
      g.fx('clear');
      g.flash?.('#facc15', 0.26);
      g.ring?.(it.x, it.y, '#fbbf24', 115);
      arp.play([67, 71, 74, [79, 83]], 0.05, 0.22, 'triangle', 0.22);
      g.popup(it.x, it.y, 'FRENZY BANANA!', '#fde047');
      addSplat(it.x, it.y, '#facc15', 34);
      return;
    }

    // Fruit sliced cleanly into 2 rotating halves!
    const f = it.f;
    slicedTotal++;
    const crit = gameRoll() < 0.1;
    const pts = f.pts + (crit ? 25 : 0);
    score += pts;
    g.score(score);
    if (crit) {
      g.fx('clear');
      g.popup(it.x, it.y - 20, 'CRITICAL +25!', '#38bdf8');
      g.ring?.(it.x, it.y, '#38bdf8', 58);
      g.hitstop?.(0.03);
    } else {
      g.fx('hit');
      g.note?.(64 + (slicedTotal % 10) * 2, 0.06, 'triangle', 0.12);
    }

    // Split halves perpendicular to cut angle
    const nx = -Math.sin(cutAng), ny = Math.cos(cutAng);
    for (const side of [-1, 1]) {
      halves.push({
        f, side, x: it.x + nx * side * 6, y: it.y + ny * side * 6,
        vx: it.vx + nx * side * 125, vy: it.vy + ny * side * 80 - 40,
        ang: cutAng, spin: side * rand(3.5, 6.5)
      });
    }
    addSplat(it.x, it.y, f.juice, f.r);
    g.burst(it.x, it.y, f.juice, 14);
    for (let i = 0; i < 6; i++) {
      sparks.push({ x: it.x, y: it.y, vx: Math.cos(cutAng) * rand(-260, 260), vy: Math.sin(cutAng) * rand(-260, 260), ttl: 0.24, col: '#fff' });
    }

    // Track single-swipe combo
    comboCount++;
    comboT = 0.18;
    comboX = it.x; comboY = it.y;

    if (!m0 && score >= 150) { m0 = true; g.medal(0); }
    if (!m2 && score >= 500) { m2 = true; g.medal(2); }
  }

  function cutSegment(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay);
    if (d < 4) return;
    const ang = Math.atan2(by - ay, bx - ax);
    for (let i = items.length - 1; i >= 0; i--) {
      if (segCircle(ax, ay, bx, by, items[i].x, items[i].y, items[i].r + 7)) {
        sliceItem(i, ang);
        if (ended) return;
      }
    }
  }

  function update(dt) {
    arp.tick(dt);
    if (ended) return;
    elapsed += dt;
    if (freezeT > 0) freezeT = Math.max(0, freezeT - dt);
    if (frenzyT > 0) frenzyT = Math.max(0, frenzyT - dt);
    if (bombFlash > 0) bombFlash = Math.max(0, bombFlash - dt * 2.5);

    for (const pt of petals) {
      const m = freezeT > 0 ? 0.55 : frenzyT > 0 ? 1.8 : 1;
      pt.x = (pt.x + pt.vx * m * dt + 960) % 960;
      pt.y = (pt.y + pt.vy * m * dt + 540) % 540;
      pt.ph += dt * 3;
    }
    for (let i = ribbons.length - 1; i >= 0; i--) {
      ribbons[i].y -= 28 * dt;
      if ((ribbons[i].ttl -= dt) <= 0) ribbons.splice(i, 1);
    }

    if (zen) {
      zenLeft -= dt;
      if (zenLeft <= 0) {
        zenLeft = 0;
        ended = true;
        g.chord?.([62, 69, 74, 78], 0.45, 'triangle', 0.24);
        g.over('Zen Session Complete!', `Sliced ${slicedTotal} fruits in 90 seconds`);
        return;
      }
    }

    const timeScale = freezeT > 0 ? 0.45 : 1;
    const sdt = dt * timeScale;

    // Keyboard blade cursor & sweeping slash
    const kx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
    const ky = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
    if (kx !== 0 || ky !== 0) {
      kbMode = true;
      const ox = kbX, oy = kbY;
      kbX = clamp(kbX + kx * 640 * dt, 30, 930);
      kbY = clamp(kbY + ky * 640 * dt, 30, 510);
      if (g.down('Space')) {
        trail.push({ x: kbX, y: kbY, life: 0.17 });
        cutSegment(ox, oy, kbX, kbY);
      }
    }
    if (kbSlashT > 0) {
      const prevA = (1 - kbSlashT / 0.16) * Math.PI - Math.PI * 0.5;
      kbSlashT = Math.max(0, kbSlashT - dt);
      const nextA = (1 - kbSlashT / 0.16) * Math.PI - Math.PI * 0.5;
      const rad = 115;
      const sx1 = kbX + Math.cos(prevA) * rad, sy1 = kbY + Math.sin(prevA) * rad * 0.65;
      const sx2 = kbX + Math.cos(nextA) * rad, sy2 = kbY + Math.sin(nextA) * rad * 0.65;
      trail.push({ x: sx2, y: sy2, life: 0.17 });
      cutSegment(sx1, sy1, sx2, sy2);
    }

    // Wave spawner
    if (frenzyT > 0) {
      if ((frenzyCd -= dt) <= 0) {
        frenzyCd = 0.28;
        launchItem(true);
      }
    } else if ((waveCd -= sdt) <= 0) {
      const count = Math.min(7, 2 + Math.floor(elapsed / 16) + Math.floor(gameRoll() * 3));
      for (let i = 0; i < count; i++) launchItem(false);
      waveCd = Math.max(1.25, 2.55 - elapsed * 0.012);
    }

    // Combo settlement with calligraphy ribbon + pentatonic koto fanfare!
    if (comboT > 0) {
      comboT -= dt;
      if (comboT <= 0) {
        if (comboCount >= 3) {
          const bonus = comboCount * 10;
          score += bonus; g.score(score);
          const rank = comboCount >= 5 ? 'LEGEND!' : comboCount === 4 ? 'SHOGUN!' : 'BLITZ!';
          ribbons.push({ x: clamp(comboX, 150, 810), y: clamp(comboY, 110, 420), count: comboCount, bonus, rank, ttl: 1.15 });
          g.fx('clear');
          g.hitstop?.(0.035);
          g.flash?.('#fde047', 0.18);
          g.ring?.(comboX, comboY, '#fde047', 90);
          arp.play([62, 64, 69, 71, 74, 76].slice(0, Math.min(6, comboCount + 1)), 0.045, 0.18, 'triangle', 0.22);
          if (!m1 && comboCount >= 4) { m1 = true; g.medal(1); }
        }
        comboCount = 0;
      }
    }

    // Update items
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.x += it.vx * sdt;
      it.y += it.vy * sdt;
      it.vy += 580 * sdt;
      it.ang += it.spin * sdt;
      if (it.vy > 0) it.peaked = true;
      if (it.kind === 'bomb' && gameRoll() < 0.35) {
        sparks.push({ x: it.x + Math.cos(it.ang - 1.2) * 30, y: it.y + Math.sin(it.ang - 1.2) * 30, vx: rand(-60, 60), vy: rand(-90, -20), ttl: 0.25, col: gameRoll() < 0.5 ? '#fde047' : '#f97316' });
      }
      if (it.peaked && it.y > 605) {
        items.splice(i, 1);
        if (!zen && it.kind === 'fruit' && frenzyT <= 0) {
          misses++;
          g.fx('hit');
          g.shake(5);
          g.popup(clamp(it.x, 80, 880), 495, 'MISS!', '#ef4444');
          if (misses >= 3) {
            ended = true;
            g.over('Three Fruits Dropped!', `Sliced ${slicedTotal} fruits in Classic Dojo`);
            return;
          }
        }
      }
    }

    // Update halves, splats, trail, sparks
    for (let i = halves.length - 1; i >= 0; i--) {
      const h = halves[i];
      h.x += h.vx * sdt; h.y += h.vy * sdt; h.vy += 650 * sdt; h.ang += h.spin * sdt;
      if (h.y > 620) halves.splice(i, 1);
    }
    for (let i = splats.length - 1; i >= 0; i--) {
      splats[i].alpha -= dt * 0.065;
      if (splats[i].alpha <= 0.02) splats.splice(i, 1);
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      if ((trail[i].life -= dt) <= 0) trail.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].x += sparks[i].vx * dt; sparks[i].y += sparks[i].vy * dt;
      if ((sparks[i].ttl -= dt) <= 0) sparks.splice(i, 1);
    }
  }

  function drawFruitShape(f) {
    // Rind
    c.fillStyle = f.rind;
    c.beginPath(); c.arc(0, 0, f.r, 0, TAU); c.fill();
    // Flesh inner circle
    c.fillStyle = f.flesh;
    c.beginPath(); c.arc(0, 0, f.r * 0.82, 0, TAU); c.fill();
    if (f.id === 'melon') {
      c.fillStyle = '#0f172a';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        c.beginPath(); c.ellipse(Math.cos(a) * f.r * 0.48, Math.sin(a) * f.r * 0.48, 3, 1.8, a, 0, TAU); c.fill();
      }
    } else if (f.id === 'orange') {
      c.strokeStyle = '#fff7ed'; c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        c.beginPath(); c.moveTo(-Math.cos(a) * f.r * 0.78, -Math.sin(a) * f.r * 0.78);
        c.lineTo(Math.cos(a) * f.r * 0.78, Math.sin(a) * f.r * 0.78); c.stroke();
      }
    } else if (f.id === 'kiwi') {
      c.fillStyle = '#ecfccb'; c.beginPath(); c.arc(0, 0, f.r * 0.28, 0, TAU); c.fill();
      c.fillStyle = '#0f172a';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        c.fillRect(Math.cos(a) * f.r * 0.44 - 1, Math.sin(a) * f.r * 0.44 - 1, 2.2, 2.2);
      }
    } else if (f.id === 'dragon') {
      c.fillStyle = '#1e293b';
      for (let i = 0; i < 12; i++) {
        const a = i * 2.3;
        c.fillRect(Math.cos(a) * (f.r * 0.18 + (i % 3) * 5) - 1, Math.sin(a) * (f.r * 0.18 + (i % 3) * 5) - 1, 2.2, 2.2);
      }
    } else if (f.id === 'pine') {
      c.fillStyle = '#16a34a';
      c.beginPath(); c.moveTo(-10, -f.r + 3); c.lineTo(0, -f.r - 16); c.lineTo(10, -f.r + 3); c.closePath(); c.fill();
      c.strokeStyle = '#ca8a0466'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, 14); c.moveTo(14, -14); c.lineTo(-14, 14); c.stroke();
    } else if (f.id === 'apple') {
      c.fillStyle = '#4ade80'; c.beginPath(); c.ellipse(7, -f.r - 3, 7, 3.5, -0.4, 0, TAU); c.fill();
      c.fillStyle = '#78350f'; c.fillRect(-1.5, -f.r - 8, 3, 9);
    }
    // Glossy specular sheen
    c.fillStyle = 'rgba(255,255,255,0.24)';
    c.beginPath(); c.ellipse(-f.r * 0.32, -f.r * 0.32, f.r * 0.28, f.r * 0.14, -0.6, 0, TAU); c.fill();
  }

  function draw() {
    // Crisp Wooden Dojo Wall
    const plankH = 60;
    for (let i = 0; i < 9; i++) {
      const y = i * plankH;
      const gPlank = c.createLinearGradient(0, y, 0, y + plankH);
      const tone = i % 2 === 0 ? ['#6b3e22', '#522e18'] : ['#5d351d', '#472714'];
      gPlank.addColorStop(0, tone[0]); gPlank.addColorStop(1, tone[1]);
      c.fillStyle = gPlank; c.fillRect(0, y, 960, plankH);
      c.fillStyle = '#2e170b'; c.fillRect(0, y + plankH - 2, 960, 2);
      // Subtle wood grain & iron nail studs
      c.fillStyle = 'rgba(255,220,180,0.04)';
      c.fillRect(0, y + 14 + (i * 11) % 24, 960, 4);
      c.fillStyle = '#241208';
      c.beginPath(); c.arc(24, y + 30, 3.5, 0, TAU); c.arc(936, y + 30, 3.5, 0, TAU); c.fill();
    }
    // Dojo wall emblem watermark
    c.save(); c.globalAlpha = 0.08;
    c.strokeStyle = '#fde68a'; c.lineWidth = 8;
    c.beginPath(); c.arc(480, 270, 128, 0, TAU); c.stroke();
    txt(c, '刀', 480, 274, 130, '#fde68a', 'center', 900);
    c.restore();

    // Persistent Juice Splatters on Dojo Wall
    for (const sp of splats) {
      c.save(); c.globalAlpha = sp.alpha; c.fillStyle = sp.col;
      c.beginPath(); c.arc(sp.x, sp.y, sp.r * 0.65, 0, TAU); c.fill();
      for (const b of sp.blobs) {
        c.beginPath(); c.arc(sp.x + b.dx, sp.y + b.dy, b.br, 0, TAU); c.fill();
      }
      c.restore();
    }

    // Sliced Fruit Halves
    for (const h of halves) {
      c.save(); c.translate(h.x, h.y); c.rotate(h.ang);
      c.beginPath();
      if (h.side < 0) c.rect(-60, -60, 120, 60);
      else c.rect(-60, 0, 120, 60);
      c.clip();
      drawFruitShape(h.f);
      c.restore();
    }

    // Whole Flying Fruits, Bananas & Bombs
    for (const it of items) {
      c.save(); c.translate(it.x, it.y); c.rotate(it.ang);
      if (it.kind === 'bomb') {
        c.fillStyle = '#18181b'; c.beginPath(); c.arc(0, 0, it.r, 0, TAU); c.fill();
        c.strokeStyle = '#ef4444'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = '#3f3f46'; c.fillRect(-7, -it.r - 5, 14, 8);
        c.strokeStyle = '#fde047'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, -it.r - 5); c.quadraticCurveTo(10, -it.r - 18, 18, -it.r - 10); c.stroke();
        txt(c, '✕', 0, 2, 26, '#ef4444', 'center', 900);
      } else if (it.kind === 'freeze' || it.kind === 'frenzy') {
        const col = it.kind === 'freeze' ? '#38bdf8' : '#facc15';
        const rim = it.kind === 'freeze' ? '#e0f2fe' : '#f97316';
        c.strokeStyle = col; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.arc(0, 12, 26, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
        c.strokeStyle = rim; c.lineWidth = 4; c.stroke();
        txt(c, it.kind === 'freeze' ? '❄' : '⚡', 0, -14, 15, '#fff', 'center', 900);
      } else {
        drawFruitShape(it.f);
      }
      c.restore();
    }

    // Ambient Sakura Petals / Freeze Snowflakes / Frenzy Embers
    for (const pt of petals) {
      c.save(); c.translate(pt.x, pt.y); c.rotate(pt.ph);
      if (freezeT > 0) {
        c.fillStyle = 'rgba(224,242,254,0.75)';
        c.beginPath(); c.arc(0, 0, pt.r * 0.8, 0, TAU); c.fill();
      } else if (frenzyT > 0) {
        c.fillStyle = 'rgba(250,204,21,0.75)';
        c.fillRect(-pt.r * 0.6, -pt.r * 0.6, pt.r * 1.2, pt.r * 1.2);
      } else {
        c.fillStyle = 'rgba(251,207,232,0.34)';
        c.beginPath(); c.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, TAU); c.fill();
      }
      c.restore();
    }

    // Sparks
    for (const s of sparks) {
      c.fillStyle = s.col; c.fillRect(s.x - 2, s.y - 2, 4, 4);
    }

    // Gleaming Katana Ribbon Trail + Specular Star-Glint Tip!
    if (trail.length >= 2) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const w = clamp(b.life / 0.17, 0, 1);
        c.strokeStyle = freezeT > 0 ? `rgba(125,211,252,${w * 0.72})` : frenzyT > 0 ? `rgba(250,204,21,${w * 0.78})` : `rgba(56,189,248,${w * 0.75})`;
        c.lineWidth = 15 * w;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        c.strokeStyle = `rgba(255,255,255,${w})`;
        c.lineWidth = 5.5 * w;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
      // Razor tip specular glint
      const tip = trail[trail.length - 1];
      if (tip && tip.life > 0.08) {
        const gl = 14 * (tip.life / 0.17);
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(tip.x - gl, tip.y); c.lineTo(tip.x - 2, tip.y - 2); c.lineTo(tip.x, tip.y - gl);
        c.lineTo(tip.x + 2, tip.y - 2); c.lineTo(tip.x + gl, tip.y); c.lineTo(tip.x + 2, tip.y + 2);
        c.lineTo(tip.x, tip.y + gl); c.lineTo(tip.x - 2, tip.y + 2); c.closePath(); c.fill();
      }
      c.restore();
    }

    // Calligraphy Combo Ribbons!
    for (const rb of ribbons) {
      const a = clamp(rb.ttl * 1.4, 0, 1);
      c.save(); c.globalAlpha = a; c.translate(rb.x, rb.y); c.rotate(-0.07);
      rr(c, -104, -28, 208, 56, 14, 'rgba(15,10,6,0.88)', '#fde047', 2.5);
      txt(c, `${rb.count}× ${rb.rank}`, 0, -7, 22, '#fde047', 'center', 900);
      txt(c, `COMBO BONUS +${rb.bonus}`, 0, 16, 12, '#fef3c7', 'center', 800);
      c.restore();
    }

    // Warm overhead dojo lantern spotlight vignette & dark mahogany trim
    const spot = c.createRadialGradient(480, 210, 180, 480, 270, 580);
    spot.addColorStop(0, 'rgba(254,240,138,0.06)'); spot.addColorStop(1, 'rgba(18,8,3,0.46)');
    c.fillStyle = spot; c.fillRect(0, 0, 960, 540);
    c.strokeStyle = '#291308'; c.lineWidth = 10; c.strokeRect(5, 5, 950, 530);

    // Keyboard Katana Reticle (when using keyboard)
    if (kbMode) {
      c.strokeStyle = '#ffffffaa'; c.lineWidth = 2;
      c.beginPath(); c.arc(kbX, kbY, 14, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(kbX - 20, kbY); c.lineTo(kbX + 20, kbY); c.moveTo(kbX, kbY - 20); c.lineTo(kbX, kbY + 20); c.stroke();
    }

    // Freeze / Frenzy Screen Rim Glow
    if (freezeT > 0) {
      rr(c, 4, 4, 952, 532, 12, null, 'rgba(125,211,252,0.75)', 10);
      hud.pill(390, 18, 180, 30, `❄ FREEZE ${freezeT.toFixed(1)}s`, '#38bdf8');
    } else if (frenzyT > 0) {
      rr(c, 4, 4, 952, 532, 12, null, 'rgba(250,204,21,0.8)', 10);
      hud.pill(390, 18, 180, 30, `⚡ FRENZY ${frenzyT.toFixed(1)}s`, '#facc15');
    }

    // Top HUD
    hud.pill(18, 18, 138, 32, 'SLICED ' + slicedTotal, '#fb923c');
    if (zen) {
      const m = Math.floor(zenLeft / 60), s = String(Math.floor(zenLeft % 60)).padStart(2, '0');
      hud.pill(816, 18, 126, 32, `ZEN ${m}:${s}`, '#4ade80');
    } else {
      for (let i = 0; i < 3; i++) {
        const lost = i < misses;
        rr(c, 816 + i * 42, 16, 34, 34, 9, lost ? 'rgba(239,68,68,0.28)' : 'rgba(15,23,42,0.75)', lost ? '#ef4444' : 'rgba(255,255,255,0.2)', 2);
        txt(c, '✕', 833 + i * 42, 34, 22, lost ? '#ef4444' : '#64748b', 'center', 900);
      }
    }
  }

  return {
    update, draw,
    key(code) {
      if (code === 'Space' || code === 'Enter') {
        kbMode = true;
        kbSlashT = 0.16;
        g.fx('shoot');
      }
    },
    pointer(type, x, y) {
      kbMode = false;
      if (type === 'down') {
        slicing = true; px = prevX = x; py = prevY = y;
        trail.push({ x, y, life: 0.17 });
      } else if (type === 'move' && slicing) {
        prevX = px; prevY = py; px = x; py = y;
        trail.push({ x, y, life: 0.17 });
        cutSegment(prevX, prevY, px, py);
      } else if (type === 'up') {
        slicing = false;
      }
    }
  };
}

registerGame({
  id: 'fruit',
  title: 'Katana Slice',
  cat: 'Arcade',
  counterpart: 'Fruit Ninja',
  create: createFruit,
  description: 'Sweep a gleaming katana blade across flying watermelons, kiwis, dragonfruits & pineapples on the wooden dojo wall! Chain 3+ combos and dodge sparking bombs.',
  guide: 'Drag|Slice with Katana,WASD / Arrows|Move Blade,Space|Sweep Slash',
  modes: ['Classic 3-Miss', 'Zen 90s'],
  modeDetails: [
    'Slice every fruit before it falls — 3 missed fruits or 1 sliced bomb ends the run!',
    'Pure 90-second dojo flow with zero bombs and no drop penalties. Chain massive combos!'
  ],
  mastery: [
    'Wait for fruit arcs to peak together, then sweep through 3–5 fruits in one clean cut for massive combo bonuses!',
    'Score 150 points in the dojo',
    'Land a 4+ Fruit single-swipe Combo',
    'Score 500 points in a single run'
  ],
  playTips: 'Watch for icy Freeze Bananas to slow the screen for precision cuts and golden Frenzy Bananas that fire bomb-free fruit volleys from both sides. Never slash blindly near the bottom when bombs launch!',
  aliases: 'fruit ninja katana slice dojo watermelon combo swipe slash arcade banana',
  soundBank: 7,
  controller: ['Space'],
  cover(h) {
    const { c, rect, path, line, dot, grad, glow, place, sparkle, float, tilt } = h;
    // Wooden dojo planks
    for (let i = 0; i < 6; i++) {
      rect(-150, i * 56, 900, 54, grad(0, i * 56, 0, i * 56 + 54, i % 2 ? '#6e3f23' : '#5e351c', '#452412'));
      rect(-150, i * 56 + 54, 900, 2, '#291308');
    }
    // Juice splatters on planks
    dot(220, 152, 46, '#ef444466'); dot(252, 128, 18, '#ef444477');
    dot(415, 198, 42, '#84cc1666'); dot(450, 224, 16, '#84cc1677');
    dot(150, 220, 34, '#f9731666');
    // Split Watermelon (left-center)
    place(206, 146 + float * 5, 1.15, -0.35 + tilt * 0.05, () => {
      c.save(); c.beginPath(); c.rect(-60, -60, 120, 56); c.clip();
      dot(0, 0, 44, '#166534'); dot(0, 0, 36, '#ef4444');
      dot(-14, -14, 3, '#0f172a'); dot(0, -18, 3, '#0f172a'); dot(14, -14, 3, '#0f172a');
      c.restore();
      c.save(); c.translate(8, 14); c.beginPath(); c.rect(-60, 0, 120, 60); c.clip();
      dot(0, 0, 44, '#166534'); dot(0, 0, 36, '#ef4444');
      dot(-12, 16, 3, '#0f172a'); dot(12, 16, 3, '#0f172a');
      c.restore();
    });
    // Kiwi & Dragonfruit (right-center)
    place(392, 185 - float * 4, 1.1, 0.25, () => {
      dot(0, 0, 34, '#78350f'); dot(0, 0, 28, '#84cc16'); dot(0, 0, 10, '#ecfccb');
    });
    place(324, 92 + float * 4, 1.0, -0.2, () => {
      dot(0, 0, 30, '#db2777'); dot(0, 0, 23, '#f8fafc');
      dot(-7, -5, 2, '#0f172a'); dot(6, 4, 2, '#0f172a'); dot(0, 9, 2, '#0f172a');
    });
    // Sparking Iron Bomb below
    place(496, 238 + float * 3, 1.0, 0.18, () => {
      dot(0, 0, 28, '#18181b');
      c.strokeStyle = '#ef4444'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.stroke();
      line(-10, -10, 10, 10, '#ef4444', 4); line(10, -10, -10, 10, '#ef4444', 4);
      glow(18, -34, 24, '#fbbf24cc');
      sparkle(18, -34, 14, '#fde047');
    });
    // Gleaming Diagonal Katana Ribbon Slash!
    path([48, 256, 286, 146, 538, 42, 304, 166], '#38bdf8bb');
    path([68, 246, 294, 152, 526, 48, 298, 160], '#ffffff');
    sparkle(294, 152, 16, '#ffffff');
    sparkle(418, 96, 10, '#7dd3fc');
  }
});

// ============================================================================
// 4. BLOCKY ROAD (Counterpart: Crossy Road)
// ============================================================================
function createCrossy(g) {
  const c = g.ctx, iso = isoKit(c), hud = hudKit(c);
  const turbo = g.mode === 1;
  const TW = 56, TH = 30;
  const MIN_COL = -6, MAX_COL = 6;

  const lanes = new Map();
  let maxGenRow = -12;
  let score = 0, bestRow = 0, coinsGot = 0, elapsed = 0;
  let camRow = 1.5, camCol = 0;
  let m0 = false, m1 = false, m2 = false, ended = false;
  let eagleT = 0, eagleActive = false, splashT = 0, splashX = 0, splashY = 0;
  let swipeStart = null;

  const p = {
    col: 0, row: 0, visCol: 0, visRow: 0,
    fromCol: 0, fromRow: 0, toCol: 0, toRow: 0,
    hopT: 0, hopDur: 0.105, facing: 0, // 0:fwd, 1:right, 2:back, 3:left
    dead: false, squashed: false
  };

  function toScreen(col, row) {
    const dc = col - camCol;
    const dr = row - camRow;
    return [480 + (dc + dr) * (TW / 2), 340 + (dc - dr) * (TH / 2)];
  }

  let biomeType = 'grass', biomeLeft = 3, lastDir = 1;
  function makeLane(r) {
    if (r <= 1) {
      const trees = new Set();
      if (r < 0) {
        for (let col = MIN_COL; col <= MAX_COL; col++) if (Math.abs(col) > 2 && gameRoll() < 0.35) trees.add(col);
      }
      return { r, type: 'grass', trees, coins: [], cars: [], logs: [], dir: 1, spd: 0, train: null };
    }
    if (biomeLeft <= 0) {
      const roll = gameRoll();
      if (biomeType === 'grass') {
        if (roll < (turbo ? 0.42 : 0.16)) { biomeType = 'rail'; biomeLeft = turbo ? 2 : 1; }
        else if (roll < 0.65) { biomeType = 'road'; biomeLeft = 2 + Math.floor(gameRoll() * 3); }
        else { biomeType = 'river'; biomeLeft = 1 + Math.floor(gameRoll() * 3); }
      } else {
        if (roll < 0.45) { biomeType = 'grass'; biomeLeft = 1 + Math.floor(gameRoll() * 2); }
        else if (roll < (turbo ? 0.78 : 0.6)) { biomeType = 'rail'; biomeLeft = 1; }
        else if (roll < 0.85) { biomeType = 'road'; biomeLeft = 2 + Math.floor(gameRoll() * 2); }
        else { biomeType = 'river'; biomeLeft = 1 + Math.floor(gameRoll() * 2); }
      }
    }
    biomeLeft--;
    lastDir = -lastDir;
    const dir = gameRoll() < 0.75 ? lastDir : -lastDir;
    const diff = 1 + Math.min(0.85, r * 0.008) + (turbo ? 0.25 : 0);

    if (biomeType === 'grass') {
      const trees = new Set();
      for (let col = MIN_COL; col <= MAX_COL; col++) {
        if (gameRoll() < 0.28) trees.add(col);
      }
      // Guarantee open corridors so player is never walled off
      trees.delete(Math.floor(rand(-3, 4)));
      trees.delete(Math.floor(rand(-4, 5)));
      const coins = gameRoll() < 0.18 ? [{ col: Math.floor(rand(-4, 5)), taken: false }] : [];
      for (const cn of coins) trees.delete(cn.col);
      return { r, type: 'grass', trees, coins, cars: [], logs: [], dir: 1, spd: 0, train: null };
    }

    if (biomeType === 'road') {
      const spd = rand(2.2, 4.4) * diff;
      const isTruckLane = gameRoll() < 0.32;
      const len = isTruckLane ? 2.4 : 1.35;
      const gap = isTruckLane ? rand(5.5, 8.2) : rand(4.0, 6.4);
      const colPal = isTruckLane ? ['#ef4444', '#3b82f6', '#f97316', '#8b5cf6'] : ['#facc15', '#38bdf8', '#f43f5e', '#4ade80', '#fb923c'];
      const cars = [];
      for (let x = -13; x < 13; x += gap + len) {
        cars.push({ x: x + rand(0, 1.1), len, truck: isTruckLane, col: pick(colPal) });
      }
      const coins = gameRoll() < 0.25 ? [{ col: Math.floor(rand(-4, 5)), taken: false }] : [];
      return { r, type: 'road', trees: new Set(), coins, cars, logs: [], dir, spd, train: null };
    }

    if (biomeType === 'rail') {
      const period = turbo ? rand(2.9, 4.4) : rand(4.2, 6.4);
      const coins = gameRoll() < 0.35 ? [{ col: Math.floor(rand(-4, 5)), taken: false }] : [];
      return {
        r, type: 'rail', trees: new Set(), coins, cars: [], logs: [], dir,
        spd: turbo ? 34 : 26,
        train: { timer: rand(1.0, period), period, warn: 0, active: false, x: -24, len: 10 }
      };
    }

    // River
    const spd = rand(1.45, 2.75) * Math.min(1.45, diff);
    const len = rand(2.2, 3.5);
    const gap = rand(2.2, 3.6);
    const logs = [];
    for (let x = -13; x < 13; x += len + gap) {
      logs.push({ x: x + rand(0, 0.5), len });
    }
    const coins = gameRoll() < 0.22 ? [{ col: Math.floor(rand(-4, 5)), taken: false }] : [];
    return { r, type: 'river', trees: new Set(), coins, cars: [], logs, dir, spd, train: null };
  }

  function getLane(r) {
    while (maxGenRow < r + 20) {
      maxGenRow++;
      lanes.set(maxGenRow, makeLane(maxGenRow));
    }
    if (!lanes.has(r)) lanes.set(r, makeLane(r));
    return lanes.get(r);
  }

  for (let r = -12; r <= 24; r++) getLane(r);

  function tryHop(dc, dr) {
    if (ended || p.dead || p.hopT > 0) return;
    if (dr > 0) p.facing = 0;
    else if (dc > 0) p.facing = 1;
    else if (dr < 0) p.facing = 2;
    else if (dc < 0) p.facing = 3;

    const baseCol = getLane(p.row).type === 'river' && dr !== 0 ? Math.round(p.col) : p.col;
    const nc = Math.round(baseCol + dc);
    const nr = p.row + dr;
    if (nc < MIN_COL || nc > MAX_COL) return;
    if (nr < Math.floor(camRow) - 5) return;
    const dest = getLane(nr);
    if (dest.type === 'grass' && dest.trees.has(nc)) {
      g.fx('tap');
      return;
    }

    p.fromCol = p.col; p.fromRow = p.row;
    p.toCol = nc; p.toRow = nr;
    p.col = nc; p.row = nr;
    p.hopT = p.hopDur;
    g.fx('jump');
    g.note?.(66 + (nr % 5) * 2, 0.04, 'triangle', 0.1);

    if (nr > bestRow) {
      bestRow = nr;
      score = bestRow * 10 + coinsGot * 25;
      g.score(score);
      if (!m0 && bestRow >= 25) { m0 = true; g.medal(0); }
      if (!m2 && bestRow >= (turbo ? 55 : 75)) { m2 = true; g.medal(2); }
    }
  }

  function killPlayer(reason, squash = false) {
    if (p.dead || ended) return;
    p.dead = true;
    p.squashed = squash;
    ended = true;
    g.fx('boom');
    g.shake(8);
    const [sx, sy] = toScreen(p.visCol, p.visRow);
    g.burst(sx, sy - 8, squash ? '#f8fafc' : '#38bdf8', 22);
    g.over(reason, `Crossed ${bestRow} lanes · ${coinsGot} coins`);
  }

  function update(dt) {
    if (ended) {
      if (eagleActive) eagleT += dt;
      return;
    }
    elapsed += dt;

    // Camera scroll (steady pressure + smooth leap ahead)
    const minCam = camRow + (turbo ? 0.82 : 0.56) * dt;
    const targetCam = Math.max(minCam, p.row - 1.2);
    camRow = lerp(camRow, targetCam, clamp(dt * 5.2, 0, 1));
    camCol = lerp(camCol, clamp(p.visCol * 0.5, -3.5, 3.5), clamp(dt * 4.5, 0, 1));

    // Prune far-behind lanes
    for (const k of lanes.keys()) {
      if (k < camRow - 14) lanes.delete(k);
    }

    // Update visible lanes traffic, logs, trains
    const minR = Math.floor(camRow) - 9, maxR = Math.ceil(camRow) + 16;
    for (let r = minR; r <= maxR; r++) {
      const ln = getLane(r);
      if (ln.type === 'road') {
        for (const car of ln.cars) {
          car.x += ln.dir * ln.spd * dt;
          if (ln.dir > 0 && car.x > 16) car.x -= 31;
          if (ln.dir < 0 && car.x < -16) car.x += 31;
        }
      } else if (ln.type === 'river') {
        for (const lg of ln.logs) {
          lg.x += ln.dir * ln.spd * dt;
          if (ln.dir > 0 && lg.x > 16) lg.x -= 30;
          if (ln.dir < 0 && lg.x < -16) lg.x += 30;
        }
      } else if (ln.type === 'rail' && ln.train) {
        const tr = ln.train;
        if (tr.active) {
          tr.x += ln.dir * ln.spd * dt;
          if ((ln.dir > 0 && tr.x > 19) || (ln.dir < 0 && tr.x + tr.len < -19)) {
            tr.active = false;
            tr.timer = tr.period;
          }
        } else if (tr.warn > 0) {
          tr.warn -= dt;
          if (tr.warn <= 0) {
            tr.active = true;
            tr.x = ln.dir > 0 ? -18 - tr.len : 18;
            if (Math.abs(r - p.row) < 6) {
              g.fx('shoot');
              g.chord?.([48, 52, 55], 0.35, 'sawtooth', 0.16);
              g.shake(3.2);
            }
          }
        } else {
          tr.timer -= dt;
          if (tr.timer <= 0) {
            tr.warn = turbo ? 1.05 : 1.35;
            if (Math.abs(r - p.row) < 7) g.chord?.([86, 91], 0.1, 'square', 0.08);
          }
        }
      }
    }

    // Update player hop interpolation
    if (p.hopT > 0) {
      p.hopT = Math.max(0, p.hopT - dt);
      const t = 1 - p.hopT / p.hopDur;
      p.visCol = lerp(p.fromCol, p.toCol, t);
      p.visRow = lerp(p.fromRow, p.toRow, t);
    } else {
      p.visCol = p.col;
      p.visRow = p.row;
    }

    // Standing lane interactions (only once landed or mid-lane)
    const curLane = getLane(p.row);
    // Collect coins
    for (const cn of curLane.coins) {
      if (!cn.taken && Math.abs(p.visCol - cn.col) < 0.72 && Math.abs(p.visRow - p.row) < 0.45) {
        cn.taken = true;
        coinsGot++;
        score = bestRow * 10 + coinsGot * 25;
        g.score(score);
        g.fx('score');
        g.chord?.([76, 83], 0.12, 'triangle', 0.16);
        const [sx, sy] = toScreen(cn.col, p.row);
        g.ring?.(sx, sy - 10, '#fde047', 44);
        g.popup(sx, sy - 20, '+25', '#fde047');
        g.burst(sx, sy - 10, '#fde047', 12);
        if (!m1 && coinsGot >= 8) { m1 = true; g.medal(1); }
      }
    }

    // Road car collision + Close Call bonus!
    if (curLane.type === 'road') {
      for (const car of curLane.cars) {
        if (p.visCol + 0.34 > car.x && p.visCol - 0.34 < car.x + car.len && Math.abs(p.visRow - p.row) < 0.42) {
          killPlayer('Flattened by Traffic!', true);
          return;
        }
        const nearFront = curLane.dir > 0 ? (p.visCol - (car.x + car.len)) : (car.x - p.visCol);
        if (!car.grazed && nearFront > 0.34 && nearFront < 0.85 && Math.abs(p.visRow - p.row) < 0.35) {
          car.grazed = true;
          score += 15; g.score(score);
          const [sx, sy] = toScreen(p.visCol, p.visRow);
          g.chord?.([72, 76, 79], 0.11, 'sine', 0.14);
          g.ring?.(sx, sy - 12, '#38bdf8', 38);
          g.popup(sx, sy - 28, 'CLOSE CALL! +15', '#38bdf8');
        }
      }
    }

    // Express Train collision
    if (curLane.type === 'rail' && curLane.train?.active) {
      const tr = curLane.train;
      if (p.visCol + 0.35 > tr.x && p.visCol - 0.35 < tr.x + tr.len && Math.abs(p.visRow - p.row) < 0.45) {
        killPlayer('Clipped by Express Train!', true);
        return;
      }
    }

    // River log riding / drowning
    if (curLane.type === 'river' && p.hopT <= 0) {
      let onLog = null;
      for (const lg of curLane.logs) {
        if (p.col >= lg.x - 0.5 && p.col <= lg.x + lg.len + 0.5) { onLog = lg; break; }
      }
      if (onLog) {
        p.col += curLane.dir * curLane.spd * dt;
        p.visCol = p.col;
        if (p.col < MIN_COL - 1.2 || p.col > MAX_COL + 1.2) {
          killPlayer('Swept Downriver!', false);
          return;
        }
      } else {
        const [sx, sy] = toScreen(p.col, p.row);
        splashX = sx; splashY = sy; splashT = 0.5;
        killPlayer('Splash! Fell in the River', false);
        return;
      }
    }

    // Eagle snatch if left behind camera!
    if (p.row < camRow - 4.4) {
      eagleActive = true;
      killPlayer('Snatched by the Eagle!', false);
    }
  }

  function drawVoxelTree(x, y) {
    iso.isoCube(x, y - 10, 18, 10, 14, '#92400e', '#78350f', '#451a03');
    iso.isoCube(x, y - 28, 42, 22, 18, '#4ade80', '#22c55e', '#15803d');
    iso.isoCube(x, y - 42, 30, 16, 14, '#86efac', '#4ade80', '#16a34a');
  }

  function drawVoxelVehicle(x, y, car, dir) {
    const shade = car.col;
    const dark = '#1e293b';
    // Glowing headlight beam projected onto asphalt ahead of car!
    const hx = x + dir * (car.truck ? 38 : 26), hy = y + dir * (car.truck ? 20 : 14);
    c.save();
    c.fillStyle = 'rgba(254,240,138,0.18)';
    c.beginPath();
    c.moveTo(hx, hy - 4);
    c.lineTo(hx + dir * 32 - 8, hy + dir * 16 + 10);
    c.lineTo(hx + dir * 32 + 10, hy + dir * 16 - 8);
    c.closePath(); c.fill();
    c.restore();

    const segs = car.truck ? 3 : 2;
    for (let s = 0; s < segs; s++) {
      const off = (s - (segs - 1) * 0.5) * 0.72;
      const vx = x + off * (TW / 2), vy = y + off * (TH / 2);
      const isCab = car.truck && ((dir > 0 && s === segs - 1) || (dir < 0 && s === 0));
      if (car.truck && !isCab) {
        iso.isoCube(vx, vy - 24, 40, 22, 24, '#f8fafc', '#e2e8f0', '#94a3b8');
      } else {
        iso.isoCube(vx, vy - 14, 38, 21, 14, shade, shade, dark);
        iso.isoCube(vx, vy - 23, 26, 14, 9, '#e0f2fe', '#93c5fd', '#334155');
      }
    }
  }

  function drawChicken(x, y) {
    const hopZ = p.hopT > 0 ? Math.sin((1 - p.hopT / p.hopDur) * Math.PI) * 24 : 0;
    const cy = y - hopZ;
    // Looming Eagle warning shadow if lagging near camera edge!
    const lag = camRow - p.row;
    if (lag > 2.2) {
      const es = clamp((lag - 2.2) / 2.2, 0.2, 1.4);
      c.fillStyle = `rgba(0,0,0,${0.25 * es})`;
      c.beginPath(); c.ellipse(x, y + 2, 34 * es, 16 * es, -0.4, 0, TAU); c.fill();
    }
    // Shadow on ground
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.beginPath(); c.ellipse(x, y + 3, 14, 7, 0, 0, TAU); c.fill();
    if (p.squashed) {
      iso.isoTile(x, y + 2, 34, 18, '#f8fafc', '#cbd5e1');
      c.fillStyle = '#ef4444'; c.fillRect(x - 4, y - 1, 8, 4);
      return;
    }
    iso.isoCube(x, cy - 15, 24, 13, 15, '#ffffff', '#e2e8f0', '#cbd5e1');
    iso.isoCube(x + 2, cy - 27, 17, 9, 12, '#ffffff', '#f1f5f9', '#cbd5e1');
    iso.isoCube(x + 2, cy - 33, 8, 5, 6, '#ef4444', '#dc2626', '#991b1b');
    const bx = p.facing === 3 ? -8 : 10;
    iso.isoCube(x + bx, cy - 23, 8, 5, 5, '#fb923c', '#ea580c', '#c2410c');
    c.fillStyle = '#0f172a';
    c.fillRect(x + (p.facing === 3 ? -5 : 4), cy - 25, 2.8, 2.8);
  }

  function draw() {
    c.fillStyle = '#0c1622';
    c.fillRect(0, 0, 960, 540);

    const minR = Math.floor(camRow) - 9, maxR = Math.ceil(camRow) + 15;
    const playerSortRow = Math.round(p.visRow);

    // Back-to-front painter's order: high row -> low row
    for (let r = maxR; r >= minR; r--) {
      const ln = getLane(r);
      const isAlt = (r & 1) === 0;

      // 1. Ground tiles across entire viewport strip (-14..+14)
      for (let col = -14; col <= 14; col++) {
        const [sx, sy] = toScreen(col, r);
        if (sx < -60 || sx > 1020 || sy < -60 || sy > 600) continue;
        const outBounds = col < MIN_COL || col > MAX_COL;
        if (ln.type === 'grass') {
          const fill = outBounds ? (isAlt ? '#2d6a3e' : '#265c35') : (isAlt ? '#74d655' : '#65c449');
          iso.isoTile(sx, sy, TW + 1, TH + 1, fill);
        } else if (ln.type === 'road') {
          iso.isoTile(sx, sy, TW + 1, TH + 1, outBounds ? '#29303d' : '#3b4252');
          if (col % 2 === 0 && !outBounds) {
            c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(sx - 8, sy - 4); c.lineTo(sx + 8, sy + 4); c.stroke();
          }
        } else if (ln.type === 'rail') {
          iso.isoTile(sx, sy, TW + 1, TH + 1, '#57534e');
          // Wooden ties & steel rails
          c.strokeStyle = '#78350f'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(sx - 9, sy + 5); c.lineTo(sx + 9, sy - 5); c.stroke();
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 2;
          c.beginPath();
          c.moveTo(sx - TW / 2, sy - TH / 2 - 4); c.lineTo(sx + TW / 2, sy + TH / 2 - 4);
          c.moveTo(sx - TW / 2, sy - TH / 2 + 4); c.lineTo(sx + TW / 2, sy + TH / 2 + 4);
          c.stroke();
        } else {
          // River water
          const wave = Math.sin(elapsed * 4 + col * 0.9 + r) * 2;
          iso.isoTile(sx, sy + 4, TW + 1, TH + 1, outBounds ? '#1d4ed8' : '#38bdf8');
          if ((col + r) % 3 === 0) {
            c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(sx - 9, sy + 4 + wave); c.lineTo(sx + 9, sy + 4 + wave); c.stroke();
          }
        }
      }

      // 2. River Logs first so chicken renders cleanly on top!
      if (ln.type === 'river') {
        for (const lg of ln.logs) {
          const segs = Math.max(2, Math.round(lg.len));
          for (let s = 0; s < segs; s++) {
            const [lx, ly] = toScreen(lg.x + (s + 0.5) * (lg.len / segs), r);
            if (lx < -70 || lx > 1030) continue;
            iso.isoCube(lx, ly - 3, 44, 22, 8, '#a16207', '#713f12', '#451a03');
          }
        }
      }

      // 3. Draw lane entities sorted by col ascending
      const ents = [];
      if (ln.type === 'grass') {
        for (let col = -10; col <= 10; col++) {
          if (col < MIN_COL || col > MAX_COL || ln.trees.has(col)) ents.push({ col, kind: 'tree' });
        }
      }
      if (ln.type === 'road') {
        for (const car of ln.cars) ents.push({ col: car.x + car.len * 0.5, kind: 'car', car });
      }
      if (ln.type === 'rail') {
        ents.push({ col: MIN_COL - 0.8, kind: 'signal', warn: ln.train.warn > 0 || ln.train.active });
        if (ln.train.active) {
          for (let s = 0; s < ln.train.len; s++) ents.push({ col: ln.train.x + s + 0.5, kind: 'trainCar', head: (ln.dir > 0 && s === ln.train.len - 1) || (ln.dir < 0 && s === 0) });
        }
      }
      for (const cn of ln.coins) if (!cn.taken) ents.push({ col: cn.col, kind: 'coin' });
      if (playerSortRow === r) ents.push({ col: p.visCol, kind: 'player' });

      ents.sort((a, b) => a.col - b.col);
      for (const e of ents) {
        const [ex, ey] = toScreen(e.col, r);
        if (ex < -90 || ex > 1050 || ey < -90 || ey > 630) continue;
        if (e.kind === 'tree') drawVoxelTree(ex, ey);
        else if (e.kind === 'car') drawVoxelVehicle(ex, ey, e.car, ln.dir);
        else if (e.kind === 'trainCar') {
          iso.isoCube(ex, ey - 28, 48, 25, 28, e.head ? '#facc15' : '#ef4444', '#dc2626', '#7f1d1d');
          iso.isoCube(ex, ey - 32, 34, 17, 5, '#cbd5e1', '#94a3b8', '#64748b');
        } else if (e.kind === 'signal') {
          c.fillStyle = '#334155'; c.fillRect(ex - 2.5, ey - 36, 5, 36);
          rr(c, ex - 12, ey - 42, 24, 12, 3, '#1e293b', '#94a3b8', 1.2);
          const blink = Math.floor(elapsed * 14) % 2;
          c.fillStyle = e.warn && blink === 0 ? '#ef4444' : '#450a0a';
          c.beginPath(); c.arc(ex - 5, ey - 36, 4, 0, TAU); c.fill();
          c.fillStyle = e.warn && blink === 1 ? '#ef4444' : '#450a0a';
          c.beginPath(); c.arc(ex + 5, ey - 36, 4, 0, TAU); c.fill();
          if (e.warn) {
            const wg = c.createRadialGradient(ex, ey - 36, 2, ex, ey - 36, 26);
            wg.addColorStop(0, 'rgba(239,68,68,0.6)'); wg.addColorStop(1, 'rgba(239,68,68,0)');
            c.fillStyle = wg; c.beginPath(); c.arc(ex, ey - 36, 26, 0, TAU); c.fill();
          }
        } else if (e.kind === 'coin') {
          const bob = Math.sin(elapsed * 6 + e.col) * 4;
          c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(ex, ey - 14 + bob, 9, 9, 0, 0, TAU); c.fill();
          c.strokeStyle = '#ca8a04'; c.lineWidth = 2; c.stroke();
          txt(c, 'C', ex, ey - 13 + bob, 11, '#78350f', 'center', 900);
        } else if (e.kind === 'player') {
          const [px, py] = toScreen(p.visCol, p.visRow);
          drawChicken(px, py);
        }
      }
    }

    // HUD
    hud.pill(18, 16, 134, 34, `STEPS ${bestRow}`, '#4ade80');
    hud.pill(162, 16, 118, 34, `COINS ${coinsGot}`, '#facc15');
    if (turbo) hud.pill(788, 16, 154, 34, 'TURBO RAILS', '#f43f5e');
  }

  return {
    update, draw,
    key(code) {
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') tryHop(0, 1);
      else if (code === 'ArrowDown' || code === 'KeyS') tryHop(0, -1);
      else if (code === 'ArrowLeft' || code === 'KeyA') tryHop(-1, 0);
      else if (code === 'ArrowRight' || code === 'KeyD') tryHop(1, 0);
    },
    pointer(type, x, y) {
      if (type === 'down') swipeStart = { x, y };
      else if (type === 'up' && swipeStart) {
        const dx = x - swipeStart.x, dy = y - swipeStart.y;
        swipeStart = null;
        if (Math.hypot(dx, dy) < 24) tryHop(0, 1);
        else if (Math.abs(dx) > Math.abs(dy)) tryHop(dx > 0 ? 1 : -1, 0);
        else tryHop(0, dy < 0 ? 1 : -1);
      }
    }
  };
}

registerGame({
  id: 'crossy',
  title: 'Blocky Road',
  cat: 'Arcade',
  counterpart: 'Crossy Road',
  create: createCrossy,
  description: 'Hop an isometric voxel chicken across endless busy highways, roaring railway crossings, and rushing timber-log rivers! Watch the flashing crossing lights.',
  guide: 'WASD / Arrows|Hop 4 ways,Space / Tap|Hop forward,Swipe in any direction on touch',
  modes: ['Endless Crossing', 'Turbo Rails'],
  modeDetails: [
    'Hop endlessly across grass meadows, busy roads, express railways, and log-filled rivers.',
    'Double railway crossings, blistering bullet trains, and faster camera pressure!'
  ],
  mastery: [
    'Never linger on a flashing red railway crossing! Plan your river log hops one lane ahead so you never drift off the bank.',
    'Cross 25 lanes in one run',
    'Collect 8 golden coins in a single crossing',
    'Cross 75 lanes (or 55 lanes in Turbo Rails)'
  ],
  playTips: 'Watch the twin red railway signal poles on the left bank — you get a short flashing warning right before an express train rockets through. You can hop sideways along a log to line up with openings in the trees ahead!',
  aliases: 'crossy road frogger voxel chicken isometric road crossing train logs arcade hopper',
  soundBank: 1,
  controller: ['Space'],
  cover(h) {
    const { c, rect, path, dot, sky, glow, place, float } = h;
    const iso = isoKit(c);
    sky('#1e3a5f', '#2563eb', '#60a5fa');
    // Isometric voxel strips diagonally across the 600x320 card
    const TW = 68, TH = 36;
    const pt = (col, row) => [280 + (col + row) * 34, 210 + (col - row) * 18];
    const rowTypes = ['grass', 'road', 'road', 'rail', 'river', 'grass'];
    for (let r = 5; r >= -2; r--) {
      const t = rowTypes[((r + 2) % rowTypes.length + rowTypes.length) % rowTypes.length];
      for (let col = -6; col <= 7; col++) {
        const [x, y] = pt(col, r);
        const fill = t === 'grass' ? (r % 2 ? '#74d655' : '#65c449') : t === 'road' ? '#3b4252' : t === 'rail' ? '#57534e' : '#38bdf8';
        iso.isoTile(x, y, TW + 1, TH + 1, fill);
      }
      if (t === 'river') {
        for (let s = -2; s <= 1; s++) {
          const [x, y] = pt(s, r);
          iso.isoCube(x, y - 4, 52, 26, 9, '#a16207', '#713f12', '#451a03');
        }
      }
      if (t === 'road' && r === -1) {
        const [cx, cy] = pt(-1.6, r);
        iso.isoCube(cx, cy - 16, 48, 25, 16, '#ef4444', '#dc2626', '#991b1b');
        iso.isoCube(cx, cy - 26, 32, 17, 10, '#e0f2fe', '#93c5fd', '#334155');
        const [tx, ty] = pt(2.2, r);
        iso.isoCube(tx, ty - 16, 48, 25, 16, '#facc15', '#eab308', '#a16207');
        iso.isoCube(tx, ty - 26, 32, 17, 10, '#e0f2fe', '#93c5fd', '#334155');
      }
      if (t === 'rail') {
        for (let s = 1; s <= 4; s++) {
          const [tx, ty] = pt(s, r);
          iso.isoCube(tx, ty - 30, 56, 28, 30, s === 1 ? '#facc15' : '#3b82f6', '#2563eb', '#1e3a8a');
        }
        const [sx, sy] = pt(-2.2, r);
        rect(sx - 3, sy - 42, 6, 42, '#334155');
        glow(sx, sy - 42, 24, '#ef4444bb');
        dot(sx - 5, sy - 42, 5, '#ef4444'); dot(sx + 5, sy - 42, 5, '#ef4444');
      }
      if (t === 'grass' && r === 3) {
        for (const col of [-2, 3]) {
          const [tx, ty] = pt(col, r);
          iso.isoCube(tx, ty - 12, 20, 11, 14, '#92400e', '#78350f', '#451a03');
          iso.isoCube(tx, ty - 34, 48, 26, 22, '#4ade80', '#22c55e', '#15803d');
        }
      }
    }
    // Iconic Voxel Chicken hopping right in center!
    const [px, py] = pt(0.2, -0.3);
    place(px, py - 10 + float * 6, 1.35, 0, () => {
      iso.isoCube(0, -16, 28, 15, 16, '#ffffff', '#e2e8f0', '#cbd5e1');
      iso.isoCube(3, -30, 20, 11, 13, '#ffffff', '#f1f5f9', '#cbd5e1');
      iso.isoCube(3, -37, 9, 5, 7, '#ef4444', '#dc2626', '#991b1b');
      iso.isoCube(12, -26, 9, 5, 5, '#fb923c', '#ea580c', '#c2410c');
      rect(5, -28, 3, 3, '#0f172a');
    });
  }
});

// ============================================================================
// 5. METRO DASH (Counterpart: Subway Surfers)
// ============================================================================
function createSubway(g) {
  const c = g.ctx, hud = hudKit(c);
  const blitz = g.mode === 1;

  const HORIZ = 152, GROUND = 492, FOCAL = 250;
  const LANES = [-158, 0, 158];
  const TRAIN_H = 104;

  function proj(wx, wy, wz) {
    const s = FOCAL / Math.max(30, wz + FOCAL);
    return [480 + wx * s, HORIZ + (GROUND - HORIZ) * s - wy * s, s];
  }

  const p = {
    lane: 1, prevLane: 1, wx: 0, wy: 0, vy: 0,
    rollT: 0, onTrain: false, runPh: 0,
    boards: blitz ? 99 : 3, boardT: blitz ? 12 : 0, boardCd: 0,
    magT: 0, jetT: 0, invulnT: 0, stumbleT: 0,
    usedJet: false, usedBoard: blitz
  };

  const obs = [], coins = [], pups = [];
  let speed = blitz ? 640 : 540, dist = 0, coinsGot = 0, score = 0, elapsed = 0;
  let spawnDist = 260, jetCoinAcc = 0;
  let m0 = false, m1 = false, m2 = false, ended = false;
  let swipeStart = null, lastTapT = 0;

  const TRAIN_PAL = [
    { main: '#2563eb', dark: '#1e3a8a', roof: '#93c5fd', stripe: '#facc15' },
    { main: '#dc2626', dark: '#7f1d1d', roof: '#fca5a5', stripe: '#fef08a' },
    { main: '#059669', dark: '#064e3b', roof: '#6ee7b7', stripe: '#f43f5e' },
    { main: '#d97706', dark: '#78350f', roof: '#fde68a', stripe: '#38bdf8' }
  ];

  function spawnCoinLine(lane, zStart, count, stepZ, y = 26) {
    for (let i = 0; i < count; i++) {
      coins.push({ lane, wx: LANES[lane], wy: y, z: zStart + i * stepZ, taken: false });
    }
  }

  function spawnChunk(z0) {
    // Always keep at least 1 lane navigable without requiring power-ups!
    const openLane = Math.floor(gameRoll() * 3);
    for (let ln = 0; ln < 3; ln++) {
      if (ln === openLane) {
        const roll = gameRoll();
        if (roll < 0.35) {
          obs.push({ kind: 'low', lane: ln, z: z0 + 60, len: 24, h: 46 });
          // Coin jump arc over low barrier
          for (let i = 0; i < 5; i++) {
            coins.push({ lane: ln, wx: LANES[ln], wy: 26 + Math.sin((i / 4) * Math.PI) * 72, z: z0 - 40 + i * 50, taken: false });
          }
        } else if (roll < 0.65) {
          obs.push({ kind: 'high', lane: ln, z: z0 + 60, len: 26, h: 122, clearH: 46 });
          spawnCoinLine(ln, z0 - 30, 5, 55, 22);
        } else {
          spawnCoinLine(ln, z0, 6, 58, 26);
        }
        // Occasional powerup in open lane
        if (gameRoll() < 0.22) {
          const pk = pick(['magnet', 'jetpack', 'board']);
          pups.push({ kind: pk, lane: ln, wx: LANES[ln], wy: 38, z: z0 + 230, taken: false });
        }
      } else {
        const r = gameRoll();
        if (r < 0.72) {
          const len = rand(320, 480);
          const hasRamp = gameRoll() < 0.36;
          const moving = !hasRamp && gameRoll() < 0.38;
          obs.push({
            kind: 'train', lane: ln, z: z0, len, h: TRAIN_H,
            moving, hasRamp, rampLen: hasRamp ? 165 : 0, pal: pick(TRAIN_PAL)
          });
          if (hasRamp || gameRoll() < 0.45) spawnCoinLine(ln, z0 + 30, 5, 65, TRAIN_H + 26);
        } else if (r < 0.86) {
          obs.push({ kind: 'low', lane: ln, z: z0 + 90, len: 24, h: 46 });
        } else {
          obs.push({ kind: 'high', lane: ln, z: z0 + 90, len: 26, h: 122, clearH: 46 });
        }
      }
    }
  }

  for (let z = 620; z <= 1850; z += 560) spawnChunk(z);

  function activateBoard() {
    if (p.boardT > 0 || p.jetT > 0 || (p.boards <= 0 && !blitz) || p.boardCd > 0) return;
    if (!blitz) p.boards--;
    p.boardT = 10;
    p.usedBoard = true;
    g.fx('clear');
    g.flash?.('#38bdf8', 0.22);
    g.chord?.([64, 68, 71, 76], 0.24, 'triangle', 0.22);
    g.ring?.(proj(p.wx, p.wy + 20, 0)[0], proj(p.wx, p.wy + 20, 0)[1], '#38bdf8', 84);
    g.popup(480, 320, 'HOVERBOARD ON!', '#38bdf8');
  }

  function switchLane(dir) {
    if (ended) return;
    const nl = clamp(p.lane + dir, 0, 2);
    if (nl === p.lane) return;
    if (p.jetT <= 0 && p.invulnT <= 0) {
      for (const o of obs) {
        if (o.kind === 'train' && o.lane === nl && o.z < 36 && o.z + o.len > -25 && p.wy < TRAIN_H - 18) {
          if (p.stumbleT > 0) {
            handleCrash('Caught by the Inspector!');
            return;
          }
          p.stumbleT = 5.0;
          g.fx('hit');
          g.flash?.('#fb923c', 0.2);
          g.shake(6);
          g.popup(480, 340, 'STUMBLE!', '#fb923c');
          return;
        }
      }
    }
    p.prevLane = p.lane;
    p.lane = nl;
    g.fx('tap');
    g.note?.(64 + nl * 3, 0.04, 'triangle', 0.08);
  }

  function doJump() {
    if (ended || p.jetT > 0) return;
    if (p.wy <= 2 || p.onTrain) {
      p.vy = 695;
      p.onTrain = false;
      p.rollT = 0;
      g.fx('jump');
    }
  }

  function doRoll() {
    if (ended || p.jetT > 0) return;
    p.rollT = 0.65;
    if (p.wy > 4 && !p.onTrain) p.vy = -1250;
    g.fx('tap');
  }

  function handleCrash(msg) {
    if (p.invulnT > 0) return;
    if (p.boardT > 0) {
      p.boardT = 0;
      p.boardCd = 2.0;
      p.invulnT = 1.6;
      for (let i = obs.length - 1; i >= 0; i--) {
        if (obs[i].z < 420 && obs[i].z + obs[i].len > -120) obs.splice(i, 1);
      }
      g.fx('boom');
      g.hitstop?.(0.055);
      g.shake(11);
      g.flash?.('#38bdf8', 0.42);
      g.ring?.(480, 400, '#38bdf8', 175);
      g.chord?.([55, 62, 67, 74], 0.28, 'sawtooth', 0.2);
      g.popup(480, 260, 'HOVERBOARD SAVE!', '#38bdf8');
      return;
    }
    ended = true;
    g.fx('boom');
    g.shake(11);
    g.over(msg, `${Math.floor(dist / 10)}m · ${coinsGot} coins`);
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;
    speed = Math.min(1040, (blitz ? 640 : 540) + elapsed * 7.5);
    const curSpd = p.jetT > 0 ? speed * 1.38 : speed;
    dist += curSpd * dt;
    p.runPh += dt * (curSpd * 0.028);

    if (p.rollT > 0) p.rollT = Math.max(0, p.rollT - dt);
    if (p.invulnT > 0) p.invulnT = Math.max(0, p.invulnT - dt);
    if (p.stumbleT > 0) p.stumbleT = Math.max(0, p.stumbleT - dt);
    if (p.magT > 0) p.magT = Math.max(0, p.magT - dt);
    if (p.boardCd > 0) p.boardCd = Math.max(0, p.boardCd - dt);
    if (p.boardT > 0) {
      p.boardT = Math.max(0, p.boardT - dt);
      if (blitz && p.boardT === 0) p.boardT = 0;
    }

    // Smooth lane glide
    p.wx = lerp(p.wx, LANES[p.lane], clamp(dt * 16, 0, 1));

    // Spawn upcoming chunks
    spawnDist -= curSpd * dt;
    if (spawnDist <= 0) {
      spawnChunk(1820);
      spawnDist = 540 + rand(0, 110);
    }

    // Jetpack flight & sky coin ribbons
    if (p.jetT > 0) {
      p.jetT = Math.max(0, p.jetT - dt);
      p.wy = lerp(p.wy, 240, clamp(dt * 7, 0, 1));
      p.vy = 0;
      p.onTrain = false;
      jetCoinAcc += curSpd * dt;
      if (jetCoinAcc > 70) {
        jetCoinAcc = 0;
        const cl = Math.floor(elapsed * 1.4) % 3;
        coins.push({ lane: cl, wx: LANES[cl], wy: 240, z: 1200, taken: false });
      }
    } else {
      // Check roof/ramp support under player
      let floorH = 0;
      for (const o of obs) {
        if (o.kind !== 'train' || o.lane !== p.lane) continue;
        if (o.hasRamp && o.z - o.rampLen <= 18 && o.z >= -10) {
          const frac = clamp((18 - (o.z - o.rampLen)) / o.rampLen, 0, 1);
          const rh = frac * o.h;
          if (p.wy <= rh + 32) floorH = Math.max(floorH, rh);
        }
        if (o.z <= 22 && o.z + o.len >= -18 && p.wy >= o.h - 26) {
          floorH = Math.max(floorH, o.h);
        }
      }
      p.vy -= 1980 * dt;
      p.wy += p.vy * dt;
      if (p.wy <= floorH) {
        p.wy = floorH;
        p.vy = 0;
        p.onTrain = floorH > 10;
      } else {
        p.onTrain = false;
      }
    }

    // Move & collide obstacles
    for (let i = obs.length - 1; i >= 0; i--) {
      const o = obs[i];
      o.z -= (curSpd + (o.moving ? speed * 0.42 : 0)) * dt;
      if (o.z + o.len < -220) { obs.splice(i, 1); continue; }
      if (p.jetT > 0 || p.invulnT > 0) continue;
      if (o.lane !== p.lane) continue;

      if (o.kind === 'train') {
        if (o.z <= 20 && o.z + o.len >= -14 && p.wy < o.h - 24) {
          // If ramp exists and player is near front, ramp already lifted player!
          if (!(o.hasRamp && o.z > -45)) {
            handleCrash('Smashed into a Subway Train!');
            return;
          }
        }
      } else if (o.kind === 'low') {
        if (o.z <= 18 && o.z + o.len >= -12 && p.wy < o.h - 8) {
          handleCrash('Tripped on a Track Barrier!');
          return;
        }
      } else if (o.kind === 'high') {
        if (o.z <= 18 && o.z + o.len >= -12 && p.rollT <= 0 && p.wy < o.h - 14) {
          handleCrash('Clotheslined by Signal Gate!');
          return;
        }
      }
    }

    // Move & collect coins (with Magnet pull across ALL 3 lanes!)
    for (let i = coins.length - 1; i >= 0; i--) {
      const cn = coins[i];
      cn.z -= curSpd * dt;
      if (cn.z < -80) { coins.splice(i, 1); continue; }
      if (p.magT > 0 && cn.z < 340 && cn.z > -30) {
        cn.wx = lerp(cn.wx, p.wx, clamp(dt * 14, 0, 1));
        cn.wy = lerp(cn.wy, p.wy + 28, clamp(dt * 14, 0, 1));
      }
      if (Math.abs(cn.z) < 36 && Math.abs(cn.wx - p.wx) < 58 && Math.abs(cn.wy - (p.wy + 26)) < 58) {
        coins.splice(i, 1);
        coinsGot++;
        const scale = [72, 74, 76, 79, 81, 84, 86, 88];
        g.note?.(scale[coinsGot % scale.length], 0.055, 'sine', 0.12);
        if (!m1 && coinsGot >= 60) { m1 = true; g.medal(1); }
      }
    }

    // Move & collect powerups
    for (let i = pups.length - 1; i >= 0; i--) {
      const pk = pups[i];
      pk.z -= curSpd * dt;
      if (pk.z < -80) { pups.splice(i, 1); continue; }
      if (Math.abs(pk.z) < 40 && Math.abs(pk.wx - p.wx) < 62 && Math.abs(pk.wy - (p.wy + 30)) < 68) {
        pups.splice(i, 1);
        g.fx('clear');
        if (pk.kind === 'magnet') {
          p.magT = 9.0;
          g.flash?.('#f43f5e', 0.22);
          g.ring?.(480, 380, '#f43f5e', 95);
          g.chord?.([60, 67, 72, 76], 0.25, 'triangle', 0.22);
          g.popup(480, 260, 'COIN MAGNET!', '#f43f5e');
        } else if (pk.kind === 'jetpack') {
          p.jetT = 6.5; p.usedJet = true;
          g.hitstop?.(0.04);
          g.flash?.('#fb923c', 0.3);
          g.ring?.(480, 340, '#fb923c', 120);
          g.chord?.([62, 69, 74, 81], 0.3, 'sawtooth', 0.2);
          g.popup(480, 220, 'JETPACK SKY BOOST!', '#fb923c');
        } else {
          p.boards++;
          g.chord?.([67, 71, 74], 0.2, 'triangle', 0.18);
          g.popup(480, 260, '+1 HOVERBOARD!', '#38bdf8');
        }
      }
    }

    score = Math.floor(dist * 0.12) + coinsGot * 20;
    g.score(score);
    if (!m0 && score >= 1500) { m0 = true; g.medal(0); }
    if (!m2 && (score >= 4500 || (score >= 3000 && p.usedJet && p.usedBoard))) { m2 = true; g.medal(2); }
  }

  function drawTrain(o) {
    const z1 = Math.max(-180, o.z), z2 = o.z + o.len;
    if (z2 < -150) return;
    const hw = 64, wx = LANES[o.lane];
    const [flx, fly] = proj(wx - hw, 0, z1), [frx, fry] = proj(wx + hw, 0, z1);
    const [ftlx, ftly] = proj(wx - hw, o.h, z1), [ftrx, ftry] = proj(wx + hw, o.h, z1);
    const [blx, bly] = proj(wx - hw, 0, z2), [brx, bry] = proj(wx + hw, 0, z2);
    const [btlx, btly] = proj(wx - hw, o.h, z2), [btrx, btry] = proj(wx + hw, o.h, z2);

    // Side face facing center camera
    if (o.lane === 0) {
      c.fillStyle = o.pal.dark;
      c.beginPath(); c.moveTo(frx, fry); c.lineTo(brx, bry); c.lineTo(btrx, btry); c.lineTo(ftrx, ftry); c.closePath(); c.fill();
    } else if (o.lane === 2) {
      c.fillStyle = o.pal.dark;
      c.beginPath(); c.moveTo(flx, fly); c.lineTo(blx, bly); c.lineTo(btlx, btly); c.lineTo(ftlx, ftly); c.closePath(); c.fill();
    }
    // Roof face (playable surface!)
    c.fillStyle = o.pal.roof;
    c.beginPath(); c.moveTo(ftlx, ftly); c.lineTo(ftrx, ftry); c.lineTo(btrx, btry); c.lineTo(btlx, btly); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.2; c.stroke();

    // Front face
    if (o.z > -160) {
      c.fillStyle = o.pal.main;
      c.beginPath(); c.moveTo(flx, fly); c.lineTo(frx, fry); c.lineTo(ftrx, ftry); c.lineTo(ftlx, ftly); c.closePath(); c.fill();
      c.strokeStyle = '#0f172a'; c.lineWidth = 1.5; c.stroke();
      // Windshield
      const w = frx - flx, h = fly - ftly;
      if (w > 12) {
        c.fillStyle = '#0f172a';
        c.fillRect(flx + w * 0.14, ftly + h * 0.16, w * 0.72, h * 0.34);
        c.fillStyle = o.pal.stripe;
        c.fillRect(flx + w * 0.06, ftly + h * 0.56, w * 0.88, h * 0.11);
        // Twin Headlights (blazing yellow if oncoming!)
        c.fillStyle = o.moving ? '#fef08a' : '#e2e8f0';
        const lr = Math.max(2, w * 0.08);
        c.beginPath();
        c.arc(flx + w * 0.22, ftly + h * 0.78, lr, 0, TAU);
        c.arc(flx + w * 0.78, ftly + h * 0.78, lr, 0, TAU);
        c.fill();
      }
    }

    // Boarding Ramp attached to front!
    if (o.hasRamp && o.z > -180) {
      const rz = Math.max(-160, o.z - o.rampLen);
      const [rlx, rly] = proj(wx - hw * 0.92, 0, rz), [rrx, rry] = proj(wx + hw * 0.92, 0, rz);
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.moveTo(rlx, rly); c.lineTo(rrx, rry); c.lineTo(ftrx, ftry); c.lineTo(ftlx, ftly); c.closePath(); c.fill();
      c.strokeStyle = '#fef3c7'; c.lineWidth = 2; c.stroke();
    }
  }

  function draw() {
    // Sunset Metropolis Sky
    const sky = c.createLinearGradient(0, 0, 0, HORIZ + 20);
    sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.55, '#7c2d6e'); sky.addColorStop(1, '#fb923c');
    c.fillStyle = sky; c.fillRect(0, 0, 960, HORIZ + 20);
    // Glowing Sunset Sun
    const sunG = c.createRadialGradient(480, HORIZ - 8, 8, 480, HORIZ - 8, 95);
    sunG.addColorStop(0, '#fef08a'); sunG.addColorStop(0.45, '#fb923c88'); sunG.addColorStop(1, 'rgba(251,146,60,0)');
    c.fillStyle = sunG; c.beginPath(); c.arc(480, HORIZ - 8, 95, 0, TAU); c.fill();
    // Stylized City Skyline Silhouettes
    c.fillStyle = '#1e163b';
    const bld = [45, 72, 38, 92, 56, 40, 84, 62, 108, 52, 46, 88, 66, 94, 48, 70, 54, 80, 44, 60];
    for (let i = 0; i < bld.length; i++) {
      c.fillRect(i * 50 - 10, HORIZ - bld[i], 44, bld[i] + 6);
    }

    // Railbed Ground & Perspective 3-Lane Tracks
    const grd = c.createLinearGradient(0, HORIZ, 0, 540);
    grd.addColorStop(0, '#334155'); grd.addColorStop(1, '#1e293b');
    c.fillStyle = grd; c.fillRect(0, HORIZ, 960, 540 - HORIZ);

    // Track ballast & wooden sleepers scrolling rapidly!
    const tieOff = dist % 70;
    for (let z = 1750 - tieOff; z >= -80; z -= 70) {
      const [lx, ly, s] = proj(-245, 0, z), [rx] = proj(245, 0, z);
      c.fillStyle = '#475569';
      c.fillRect(lx, ly - Math.max(1, 3 * s), rx - lx, Math.max(1.5, 5 * s));
    }
    // 3 pairs of gleaming steel rails
    for (const wx of LANES) {
      for (const off of [-48, 48]) {
        const [x1, y1] = proj(wx + off, 0, 1800), [x2, y2] = proj(wx + off, 0, -90);
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
    }
    // Overhead 3D perspective steel signal gantries rushing past!
    const gantOff = dist % 520;
    for (let z = 1600 - gantOff; z >= 20; z -= 520) {
      const [lx, ly, s] = proj(-265, 0, z), [rx] = proj(265, 0, z);
      const [, topY] = proj(-265, 225, z);
      c.strokeStyle = `rgba(148,163,184,${clamp(s * 0.8, 0.14, 0.6)})`;
      c.lineWidth = Math.max(1.5, 6 * s);
      c.beginPath();
      c.moveTo(lx, ly); c.lineTo(lx, topY); c.lineTo(rx, topY); c.lineTo(rx, ly);
      c.stroke();
      // Glowing green/amber gantry signal lamps
      c.fillStyle = z % 1040 < 520 ? '#4ade80' : '#facc15';
      c.beginPath(); c.arc((lx + rx) / 2, topY + 6 * s, Math.max(2, 4.5 * s), 0, TAU); c.fill();
    }
    // High-speed radial wind streaks (intensifying on Jetpack / Hoverboard!)
    const windAlpha = p.jetT > 0 ? 0.35 : p.boardT > 0 ? 0.24 : clamp((speed - 580) / 1400, 0.06, 0.2);
    c.strokeStyle = p.jetT > 0 ? `rgba(253,224,71,${windAlpha})` : `rgba(224,242,254,${windAlpha})`;
    c.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU + (i % 2) * 0.12;
      const r0 = ((elapsed * 700 + i * 97) % 340) + 120;
      c.beginPath();
      c.moveTo(480 + Math.cos(ang) * r0, HORIZ + Math.sin(ang) * r0 * 0.65);
      c.lineTo(480 + Math.cos(ang) * (r0 + 55), HORIZ + Math.sin(ang) * (r0 + 55) * 0.65);
      c.stroke();
    }

    // Collect renderables sorted far-to-near
    const drawList = [];
    for (const o of obs) drawList.push({ z: o.z + (o.kind === 'train' ? o.len * 0.45 : 0), kind: 'obs', o });
    for (const cn of coins) drawList.push({ z: cn.z, kind: 'coin', cn });
    for (const pk of pups) drawList.push({ z: pk.z, kind: 'pup', pk });
    drawList.sort((a, b) => b.z - a.z);

    for (const item of drawList) {
      if (item.kind === 'obs') {
        const o = item.o;
        if (o.kind === 'train') drawTrain(o);
        else if (o.kind === 'low') {
          const [lx, ly, s] = proj(LANES[o.lane] - 62, 0, o.z), [rx] = proj(LANES[o.lane] + 62, 0, o.z);
          const h = o.h * s;
          c.fillStyle = '#facc15'; c.fillRect(lx, ly - h, rx - lx, h * 0.55);
          c.fillStyle = '#0f172a';
          for (let k = 0; k < 4; k++) c.fillRect(lx + (rx - lx) * (k * 0.25 + 0.04), ly - h, (rx - lx) * 0.1, h * 0.55);
          c.fillStyle = '#94a3b8'; c.fillRect(lx + 4 * s, ly - h * 0.45, 7 * s, h * 0.45); c.fillRect(rx - 11 * s, ly - h * 0.45, 7 * s, h * 0.45);
        } else if (o.kind === 'high') {
          const [lx, ly, s] = proj(LANES[o.lane] - 66, 0, o.z), [rx] = proj(LANES[o.lane] + 66, 0, o.z);
          const topY = ly - o.h * s, barBot = ly - o.clearH * s;
          c.fillStyle = '#64748b';
          c.fillRect(lx, topY, 9 * s, ly - topY);
          c.fillRect(rx - 9 * s, topY, 9 * s, ly - topY);
          c.fillStyle = '#ef4444';
          c.fillRect(lx, topY, rx - lx, barBot - topY);
          c.fillStyle = '#ffffff';
          if (rx - lx > 32) txt(c, 'DUCK', (lx + rx) / 2, (topY + barBot) / 2 + 1, Math.max(9, Math.round(14 * s)), '#fff', 'center', 900);
        }
      } else if (item.kind === 'coin') {
        const cn = item.cn;
        const [cx, cy, s] = proj(cn.wx, cn.wy + Math.sin(elapsed * 7 + cn.z * 0.02) * 5, cn.z);
        const r = Math.max(2.5, 15 * s);
        c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(cx, cy, r * (0.65 + Math.abs(Math.sin(elapsed * 5 + cn.z * 0.01)) * 0.35), r, 0, 0, TAU); c.fill();
        c.strokeStyle = '#ca8a04'; c.lineWidth = Math.max(1, 2 * s); c.stroke();
      } else if (item.kind === 'pup') {
        const pk = item.pk;
        const [cx, cy, s] = proj(pk.wx, pk.wy + Math.sin(elapsed * 6) * 8, pk.z);
        const r = Math.max(4, 21 * s);
        const col = pk.kind === 'magnet' ? '#ef4444' : pk.kind === 'jetpack' ? '#f97316' : '#38bdf8';
        c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 2 * s; c.stroke();
        txt(c, pk.kind === 'magnet' ? 'U' : pk.kind === 'jetpack' ? '▲' : 'B', cx, cy + 1, Math.max(9, Math.round(16 * s)), '#fff', 'center', 900);
      }
    }

    // Runner Character at wz = 0!
    const [px, py] = proj(p.wx, p.wy, 0);
    const [shx, shy] = proj(p.wx, p.onTrain ? TRAIN_H : 0, 0);
    c.fillStyle = 'rgba(0,0,0,0.42)';
    c.beginPath(); c.ellipse(shx, shy + 4, 26, 9, 0, 0, TAU); c.fill();

    c.save(); c.translate(px, py);
    if (p.invulnT > 0 && Math.floor(elapsed * 20) % 2) c.globalAlpha = 0.55;
    // Hoverboard underneath feet
    if (p.boardT > 0) {
      rr(c, -26, -6, 52, 13, 6, '#38bdf8', '#e0f2fe', 2);
      c.fillStyle = '#f43f5e'; c.fillRect(-14, -3, 28, 6);
    }
    // Jetpack flames
    if (p.jetT > 0) {
      c.fillStyle = '#fb923c';
      c.beginPath(); c.moveTo(-14, -18); c.lineTo(-9, 14 + rand(0, 14)); c.lineTo(-4, -18); c.fill();
      c.beginPath(); c.moveTo(4, -18); c.lineTo(9, 14 + rand(0, 14)); c.lineTo(14, -18); c.fill();
      rr(c, -17, -56, 34, 34, 6, '#475569', '#fde047', 2);
    }
    if (p.rollT > 0) {
      // Rolling tuck ball
      c.fillStyle = '#0ea5e9'; c.beginPath(); c.arc(0, -18, 19, 0, TAU); c.fill();
      c.strokeStyle = '#fde047'; c.lineWidth = 3; c.stroke();
    } else {
      const stride = Math.sin(p.runPh) * 10;
      // Legs
      c.strokeStyle = '#1d4ed8'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-7, -26); c.lineTo(-9, -4 + stride); c.moveTo(7, -26); c.lineTo(9, -4 - stride); c.stroke();
      // Hoodie torso
      rr(c, -15, -62, 30, 38, 9, '#0ea5e9', '#e0f2fe', 2);
      // Backpack
      rr(c, -11, -56, 22, 24, 5, '#f43f5e');
      // Cap & head
      c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -72, 13, 0, TAU); c.fill();
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(0, -75, 14, Math.PI, TAU); c.fill();
    }
    // Magnet Halo
    if (p.magT > 0) {
      c.strokeStyle = '#f43f5e'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, -45, 42 + Math.sin(elapsed * 12) * 4, 0, TAU); c.stroke();
    }
    c.restore();

    // Angry Inspector shadow at bottom when Stumbled!
    if (p.stumbleT > 0) {
      txt(c, 'INSPECTOR RIGHT BEHIND YOU!', 480, 520, 14, '#fb923c', 'center', 900);
    }

    // Crisp HUD
    hud.pill(16, 16, 126, 32, `${Math.floor(dist / 10)} m`, '#38bdf8');
    hud.pill(152, 16, 118, 32, `COINS ${coinsGot}`, '#facc15');
    hud.button(794, 14, 150, 36, p.boardT > 0 ? `BOARD ${p.boardT.toFixed(1)}s` : `BOARD ×${blitz ? '∞' : p.boards} [Spc]`, p.boardT > 0, '#38bdf8');
    if (p.magT > 0) hud.pill(355, 16, 120, 30, `MAGNET ${p.magT.toFixed(1)}s`, '#f43f5e');
    if (p.jetT > 0) hud.pill(485, 16, 128, 30, `JETPACK ${p.jetT.toFixed(1)}s`, '#fb923c');
  }

  return {
    update, draw,
    key(code) {
      if (code === 'ArrowLeft' || code === 'KeyA') switchLane(-1);
      else if (code === 'ArrowRight' || code === 'KeyD') switchLane(1);
      else if (code === 'ArrowUp' || code === 'KeyW') doJump();
      else if (code === 'ArrowDown' || code === 'KeyS') doRoll();
      else if (code === 'Space') activateBoard();
    },
    pointer(type, x, y) {
      if (type === 'down') {
        if (hud.hitRect(x, y, 794, 14, 150, 36)) { activateBoard(); return; }
        if (elapsed - lastTapT < 0.28) activateBoard();
        lastTapT = elapsed;
        swipeStart = { x, y };
      } else if (type === 'up' && swipeStart) {
        const dx = x - swipeStart.x, dy = y - swipeStart.y;
        swipeStart = null;
        if (Math.hypot(dx, dy) < 24) {
          if (x < 320) switchLane(-1);
          else if (x > 640) switchLane(1);
          else if (y < 290) doJump();
          else doRoll();
        } else if (Math.abs(dx) > Math.abs(dy)) switchLane(dx > 0 ? 1 : -1);
        else if (dy < 0) doJump();
        else doRoll();
      }
    }
  };
}

registerGame({
  id: 'subway',
  title: 'Metro Dash',
  cat: 'Action',
  counterpart: 'Subway Surfers',
  create: createSubway,
  description: 'Sprint down 3-lane perspective metro tracks! Dodge oncoming graffiti trains, climb boarding ramps onto rooftops, roll under signal gates, and ride Jetpacks & Hoverboards.',
  guide: '← → / A D|Switch Lanes,↑ / W|Jump,↓ / S|Roll & Fast-Drop,Space / Double-Tap|Hoverboard Shield,Swipe 4 ways on touch',
  modes: ['Endless Express', 'Hoverboard Blitz'],
  modeDetails: [
    'Classic 3-lane metro sprint with 3 emergency Hoverboards, Coin Magnets, and Sky Jetpacks.',
    'Faster express speed with unlimited regenerating Hoverboards for fearless rooftop combos!'
  ],
  mastery: [
    'Press Down mid-air for an instant fast-drop roll! Activate Space Hoverboard right before a tight oncoming train cluster for an explosive shield save.',
    'Reach 1,500 points down the metro',
    'Collect 60 golden coins in a single run',
    'Score 4,500 points (or 3,000+ after using both Jetpack and Hoverboard)'
  ],
  playTips: 'Take bright yellow boarding ramps onto train roofs whenever you spot them — running along train rooftops gives you a clear view of oncoming express cars and easy jumps onto adjacent trains!',
  aliases: 'subway surfers endless runner 3 lane trains hoverboard jetpack magnet rails metro dash',
  soundBank: 5,
  controller: ['Space', 'ArrowDown'],
  cover(h) {
    const { c, path, line, dot, grad, sky, glow, place, sparkle, float, rr } = h;
    sky('#1e1b4b', '#7c2d6e', '#fb923c', '#334155');
    glow(300, 118, 95, '#fef08a99');
    // City skyline
    path([-80, 128, 20, 128, 20, 74, 72, 74, 72, 112, 130, 112, 130, 56, 185, 56, 185, 118, 415, 118, 415, 64, 476, 64, 476, 98, 535, 98, 535, 58, 690, 58, 690, 132, -80, 132], '#181036');
    // Ground & 3-lane rails converging at (300, 126)
    path([-150, 320, 750, 320, 750, 126, -150, 126], grad(0, 126, 0, 320, '#334155', '#0f172a'));
    for (const bx of [20, 120, 240, 360, 480, 580]) line(300 + (bx - 300) * 0.12, 126, bx, 320, '#cbd5e199', 2.4);
    // Left Blue Train
    path([44, 290, 182, 290, 232, 168, 174, 168], '#1e3a8a');
    path([44, 290, 182, 290, 182, 180, 44, 180], '#2563eb');
    path([44, 180, 182, 180, 232, 146, 168, 146], '#93c5fd');
    rr(c, 62, 198, 100, 42, 6, '#0f172a');
    dot(76, 266, 9, '#fef08a'); dot(150, 266, 9, '#fef08a');
    // Right Red Express Train
    path([418, 290, 556, 290, 556, 180, 418, 180], '#dc2626');
    path([418, 180, 556, 180, 434, 146, 368, 146], '#fca5a5');
    rr(c, 438, 198, 100, 42, 6, '#0f172a');
    dot(450, 266, 9, '#fef08a'); dot(524, 266, 9, '#fef08a');
    // Glowing golden coin arc in center lane
    for (let i = 0; i < 6; i++) {
      const cy = 264 - i * 24;
      dot(300, cy, 10 - i * 1.1, '#facc15');
    }
    // Runner surfing Neon Cyan Hoverboard!
    place(298, 212 + float * 6, 1.2, -0.06, () => {
      glow(0, 24, 48, '#38bdf888');
      rr(c, -36, 14, 72, 14, 7, '#38bdf8', '#e0f2fe', 2);
      rr(c, -14, -26, 28, 38, 8, '#0ea5e9', '#fff', 2);
      rr(c, -10, -20, 20, 22, 5, '#f43f5e');
      dot(0, -37, 13, '#fde68a');
      path([-15, -40, 16, -40, 10, -51, -12, -49], '#facc15');
    });
    sparkle(250, 162, 11, '#fde047');
    sparkle(360, 144, 9, '#38bdf8');
  }
});

// ============================================================================
// 6. THRUSTER RUN (Counterpart: Jetpack Joyride)
// ============================================================================
function createJetpack(g) {
  const c = g.ctx, hud = hudKit(c);
  const mechFrenzy = g.mode === 1;
  const CEIL = 54, FLOOR = 486;

  const p = {
    x: 196, y: FLOOR - 22, vy: 0, r: 16,
    thrusting: false, runPh: 0,
    suit: false, gravDir: 1, invuln: 0,
    usedSuit: false
  };

  const zappers = [], lasers = [], missiles = [], coins = [], bullets = [], shells = [], scientists = [], smokes = [], capsules = [];
  let speed = 330, dist = 0, coinsGot = 0, score = 0, elapsed = 0;
  let zapCd = 1.4, laserCd = 6.5, misCd = 4.2, coinCd = 1.2, capCd = mechFrenzy ? 4.5 : 13.0, fireCd = 0;
  let ptrHold = false, ended = false, m0 = false, m1 = false, m2 = false;

  // Populate waving tiny lab scientists along the floor!
  for (let i = 0; i < 6; i++) {
    scientists.push({ x: rand(120, 960), dir: gameRoll() < 0.5 ? -1 : 1, panic: 0, ph: rand(0, TAU) });
  }

  function spawnZapper() {
    const mode = pick(['horiz', 'vert', 'diag', 'spin']);
    const hl = rand(46, 82);
    const y = clamp(rand(CEIL + hl + 18, FLOOR - hl - 18), CEIL + 70, FLOOR - 70);
    const ang = mode === 'horiz' ? 0 : mode === 'vert' ? Math.PI / 2 : rand(-1.1, 1.1);
    const rot = mode === 'spin' ? (gameRoll() < 0.5 ? 1.45 : -1.45) : 0;
    zappers.push({ x: 1030, y, hl, ang, rot });
  }

  function spawnLaser() {
    const count = elapsed > 22 && gameRoll() < 0.45 ? 2 : 1;
    const baseY = rand(120, 415);
    for (let i = 0; i < count; i++) {
      const ly = i === 0 ? baseY : (baseY > 270 ? baseY - 145 : baseY + 145);
      lasers.push({ y: clamp(ly, CEIL + 42, FLOOR - 42), warn: 1.25, fire: 0.85, state: 0 });
    }
  }

  function spawnMissile() {
    missiles.push({ state: 0, t: 0.95, lockT: 0.45, y: p.y, x: 1000, spd: 760 + Math.min(260, elapsed * 5) });
    g.note?.(82, 0.08, 'square', 0.1);
  }

  function spawnCoinPattern() {
    const pat = pick(['arc', 'wave', 'arrow', 'box']);
    const cy = rand(135, 390);
    if (pat === 'arc') {
      for (let i = 0; i < 9; i++) {
        coins.push({ x: 1010 + i * 32, y: cy - Math.sin((i / 8) * Math.PI) * 90 });
      }
    } else if (pat === 'wave') {
      for (let i = 0; i < 10; i++) {
        coins.push({ x: 1010 + i * 32, y: clamp(cy + Math.sin(i * 0.75) * 65, CEIL + 30, FLOOR - 30) });
      }
    } else if (pat === 'arrow') {
      const pts = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [3, -1], [3, 1], [2, -2], [2, 2]];
      for (const [gx, gy] of pts) coins.push({ x: 1010 + gx * 30, y: clamp(cy + gy * 28, CEIL + 30, FLOOR - 30) });
    } else {
      for (let r = -1; r <= 1; r++) for (let cl = 0; cl < 4; cl++) {
        coins.push({ x: 1010 + cl * 30, y: clamp(cy + r * 30, CEIL + 30, FLOOR - 30) });
      }
    }
  }

  function hitHazard(msg) {
    if (p.invuln > 0) return;
    if (p.suit) {
      // Gravity-Flip Suit absorbs hit & ejects cleanly!
      p.suit = false;
      p.gravDir = 1;
      p.invuln = 1.6;
      g.fx('boom');
      g.shake(9);
      g.flash?.('#38bdf8', 0.35);
      g.burst(p.x, p.y, '#38bdf8', 26);
      g.popup(p.x + 20, p.y - 30, 'SUIT EJECTED!', '#38bdf8');
      return;
    }
    ended = true;
    g.fx('boom');
    g.shake(11);
    g.burst(p.x, p.y, '#f97316', 32);
    g.over(msg, `${Math.floor(dist)}m · ${coinsGot} coins`);
  }

  function flipGravity() {
    if (!p.suit || ended) return;
    p.gravDir = -p.gravDir;
    p.vy = p.gravDir * 220;
    g.fx('jump');
    g.note?.(p.gravDir < 0 ? 78 : 62, 0.08, 'sawtooth', 0.14);
    g.ring?.(p.x, p.y, '#a78bfa', 44);
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;
    speed = Math.min(640, (mechFrenzy ? 370 : 325) + elapsed * 5.2);
    dist += speed * dt * 0.095;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

    const hold = g.down('Space') || g.down('ArrowUp') || g.down('KeyW') || ptrHold;
    p.thrusting = !p.suit && hold;

    if (p.suit) {
      p.vy = clamp(p.vy + p.gravDir * 1950 * dt, -680, 680);
      p.y += p.vy * dt;
      if (p.y > FLOOR - 22) { p.y = FLOOR - 22; p.vy = 0; p.runPh += dt * 16; }
      if (p.y < CEIL + 22) { p.y = CEIL + 22; p.vy = 0; p.runPh += dt * 16; }
    } else {
      const ay = p.thrusting ? -1520 : 1060;
      p.vy = clamp(p.vy + ay * dt, -395, 435);
      p.y += p.vy * dt;
      if (p.y > FLOOR - 22) { p.y = FLOOR - 22; p.vy = 0; p.runPh += dt * 15; }
      if (p.y < CEIL + 22) { p.y = CEIL + 22; p.vy = Math.max(0, p.vy); }
    }

    // Machine-Gun Jetpack bullets & brass casings!
    if (p.thrusting && (fireCd -= dt) <= 0) {
      fireCd = 0.044;
      bullets.push({ x: p.x - 10 + rand(-4, 4), y: p.y + 12, vx: rand(-45, 35), vy: rand(680, 820) });
      shells.push({ x: p.x - 14, y: p.y + 4, vx: -rand(90, 175), vy: -rand(50, 140), ttl: 0.7 });
      if (gameRoll() < 0.35) g.note?.(42 + rand(0, 6), 0.03, 'square', 0.06);
    }

    // Update bullets & floor sparks & panicking scientists
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= FLOOR) {
        bullets.splice(i, 1);
        g.burst(b.x, FLOOR - 2, '#fde047', 2);
        for (const sc of scientists) if (Math.abs(sc.x - b.x) < 95) sc.panic = 1.4;
      }
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 650 * dt;
      if (s.y > FLOOR - 3) { s.y = FLOOR - 3; s.vy *= -0.4; }
      if ((s.ttl -= dt) <= 0) shells.splice(i, 1);
    }
    for (const sc of scientists) {
      sc.ph += dt * (sc.panic > 0 ? 18 : 8);
      if (sc.panic > 0) sc.panic -= dt;
      sc.x -= (speed * 0.65 - sc.dir * (sc.panic > 0 ? 140 : 40)) * dt;
      if (sc.x < -30) { sc.x = 1000 + rand(0, 180); sc.panic = 0; }
    }

    // Spawners
    if ((zapCd -= dt) <= 0) { spawnZapper(); zapCd = Math.max(0.85, 2.05 - elapsed * 0.015); }
    if ((laserCd -= dt) <= 0) { spawnLaser(); laserCd = Math.max(4.5, 8.2 - elapsed * 0.04); }
    if ((misCd -= dt) <= 0) { spawnMissile(); misCd = Math.max(2.3, 5.2 - elapsed * 0.03); }
    if ((coinCd -= dt) <= 0) { spawnCoinPattern(); coinCd = rand(2.1, 3.2); }
    if (!p.suit && (capCd -= dt) <= 0) {
      capsules.push({ x: 1010, y: rand(150, 390), bob: 0 });
      capCd = mechFrenzy ? 9.5 : 19.0;
    }

    // Update Zappers (+ Near-Miss Skim Bonus!)
    for (let i = zappers.length - 1; i >= 0; i--) {
      const z = zappers[i];
      z.x -= speed * dt;
      z.ang += z.rot * dt;
      if (z.x < -120) { zappers.splice(i, 1); continue; }
      const dx = Math.cos(z.ang) * z.hl, dy = Math.sin(z.ang) * z.hl;
      if (segCircle(z.x - dx, z.y - dy, z.x + dx, z.y + dy, p.x, p.y, p.r + 6)) {
        hitHazard('Zapped by High Voltage!');
        if (ended) return;
      } else if (!z.grazed && z.x < p.x + 8 && segCircle(z.x - dx, z.y - dy, z.x + dx, z.y + dy, p.x, p.y, p.r + 28)) {
        z.grazed = true;
        coinsGot += 2;
        g.chord?.([74, 81], 0.1, 'sine', 0.12);
        g.ring?.(p.x, p.y, '#fde047', 42);
        g.popup(p.x + 22, p.y - 24, 'NEAR MISS! +30', '#fde047');
      }
    }

    // Update Lasers
    for (let i = lasers.length - 1; i >= 0; i--) {
      const ls = lasers[i];
      if (ls.state === 0) {
        if ((ls.warn -= dt) <= 0) { ls.state = 1; g.fx('shoot'); g.flash?.('#ef4444', 0.16); g.shake(4); }
      } else {
        if (Math.abs(p.y - ls.y) < p.r + 10) {
          hitHazard('Vaporized by Lab Laser!');
          if (ended) return;
        }
        if ((ls.fire -= dt) <= 0) lasers.splice(i, 1);
      }
    }

    // Update Missiles
    for (let i = missiles.length - 1; i >= 0; i--) {
      const m = missiles[i];
      if (m.state === 0) {
        m.y = lerp(m.y, p.y, clamp(dt * 4.5, 0, 1));
        if ((m.t -= dt) <= 0) { m.state = 1; g.chord?.([81, 86], 0.08, 'square', 0.1); }
      } else if (m.state === 1) {
        if ((m.lockT -= dt) <= 0) { m.state = 2; m.x = 995; g.fx('shoot'); }
      } else {
        m.x -= m.spd * dt;
        if (gameRoll() < 0.6) smokes.push({ x: m.x + 22, y: m.y + rand(-4, 4), r: rand(5, 11), ttl: 0.35 });
        if (dist2(m.x, m.y, p.x, p.y) < (p.r + 14) * (p.r + 14)) {
          missiles.splice(i, 1);
          hitHazard('Blasted by Homing Missile!');
          if (ended) return;
          continue;
        }
        if (m.x < -70) missiles.splice(i, 1);
      }
    }

    // Update Coins & Capsules & Smoke
    const coinScale = [72, 74, 76, 79, 81, 84, 86, 88];
    for (let i = coins.length - 1; i >= 0; i--) {
      const cn = coins[i];
      cn.x -= speed * dt;
      if (cn.x < -30) { coins.splice(i, 1); continue; }
      if (dist2(cn.x, cn.y, p.x, p.y) < 30 * 30) {
        coins.splice(i, 1);
        coinsGot++;
        g.note?.(coinScale[coinsGot % coinScale.length], 0.05, 'triangle', 0.11);
        if (!m1 && p.usedSuit && coinsGot >= 75) { m1 = true; g.medal(1); }
      }
    }
    for (let i = capsules.length - 1; i >= 0; i--) {
      const cp = capsules[i];
      cp.x -= speed * 0.72 * dt;
      cp.bob += dt * 5;
      const cy = cp.y + Math.sin(cp.bob) * 14;
      if (cp.x < -40) { capsules.splice(i, 1); continue; }
      if (dist2(cp.x, cy, p.x, p.y) < 38 * 38) {
        capsules.splice(i, 1);
        p.suit = true; p.usedSuit = true; p.gravDir = 1;
        g.fx('clear');
        g.hitstop?.(0.05);
        g.flash?.('#c084fc', 0.3);
        g.chord?.([55, 62, 67, 74], 0.3, 'triangle', 0.24);
        g.ring?.(p.x, p.y, '#a78bfa', 105);
        g.popup(p.x + 30, p.y - 24, 'GRAVITY-FLIP SUIT!', '#c084fc');
        if (!m1 && coinsGot >= 75) { m1 = true; g.medal(1); }
      }
    }
    for (let i = smokes.length - 1; i >= 0; i--) {
      smokes[i].x -= speed * 0.3 * dt; smokes[i].r += 16 * dt;
      if ((smokes[i].ttl -= dt) <= 0) smokes.splice(i, 1);
    }

    score = Math.floor(dist * 3) + coinsGot * 15;
    g.score(score);
    if (!m0 && dist >= 600) { m0 = true; g.medal(0); }
    if (!m2 && dist >= (mechFrenzy ? 1500 : 1800)) { m2 = true; g.medal(2); }
  }

  function draw() {
    // Dual-Layer High-Speed Science Facility Parallax
    c.fillStyle = '#0f172a'; c.fillRect(0, 0, 960, 540);
    // Deep slow reactor struts
    const farScroll = (dist * 5.5) % 320;
    c.fillStyle = '#152035';
    for (let x = -farScroll; x < 1200; x += 320) {
      c.fillRect(x + 40, CEIL, 24, FLOOR - CEIL);
      c.fillStyle = 'rgba(56,189,248,0.08)';
      c.beginPath(); c.arc(x + 170, 260, 58, 0, TAU); c.fill();
      c.fillStyle = '#152035';
    }
    // Mid-ground steel wall panels & glowing containment windows
    const scroll1 = (dist * 12) % 240;
    const alarmOn = lasers.length > 0 || missiles.some(m => m.state < 2);
    const alarmPulse = alarmOn ? 0.35 + Math.abs(Math.sin(elapsed * 12)) * 0.65 : 0;
    for (let x = -scroll1; x < 1100; x += 240) {
      c.fillStyle = '#1e2b42'; c.fillRect(x, CEIL, 232, FLOOR - CEIL);
      c.strokeStyle = '#334155'; c.lineWidth = 3; c.strokeRect(x + 2, CEIL, 228, FLOOR - CEIL);
      rr(c, x + 28, 120, 176, 118, 10, '#09101f', '#475569', 2);
      c.fillStyle = '#0ea5e922'; c.fillRect(x + 56, 134, 34, 90); c.fillRect(x + 140, 134, 34, 90);
      c.fillStyle = '#38bdf866'; c.fillRect(x + 64, 152, 18, 70); c.fillRect(x + 148, 144, 18, 78);
      // Sector stencil number & ceiling alarm beacon
      txt(c, 'LAB-' + String(((Math.floor(dist / 20) % 9) + 1)).padStart(2, '0'), x + 116, 266, 11, 'rgba(148,163,184,0.38)', 'center', 800);
      if (alarmOn) {
        const bg = c.createRadialGradient(x + 116, CEIL + 8, 2, x + 116, CEIL + 8, 76);
        bg.addColorStop(0, `rgba(239,68,68,${0.36 * alarmPulse})`); bg.addColorStop(1, 'rgba(239,68,68,0)');
        c.fillStyle = bg; c.fillRect(x + 40, CEIL, 152, 92);
      }
      c.fillStyle = alarmOn ? `rgba(239,68,68,${alarmPulse})` : '#334155';
      c.beginPath(); c.arc(x + 116, CEIL + 6, 6, 0, Math.PI); c.fill();
    }

    // Ceiling & Reinforced Hazard Floor
    c.fillStyle = '#0f172a'; c.fillRect(0, 0, 960, CEIL); c.fillRect(0, FLOOR, 960, 540 - FLOOR);
    const hazOff = (dist * 24) % 40;
    for (let x = -hazOff; x < 1000; x += 40) {
      c.fillStyle = '#eab308'; c.fillRect(x, FLOOR, 20, 8);
      c.fillStyle = '#1e293b'; c.fillRect(x + 20, FLOOR, 20, 8);
      c.fillStyle = '#475569'; c.fillRect(x, CEIL - 6, 22, 6);
    }

    // Tiny Waving Lab Scientists on Floor!
    for (const sc of scientists) {
      const y = FLOOR - 1;
      const step = Math.sin(sc.ph) * 4;
      c.fillStyle = '#e2e8f0'; c.fillRect(sc.x - 4, y - 18, 8, 12); // Lab coat
      c.fillStyle = '#fde68a'; c.beginPath(); c.arc(sc.x, y - 22, 4, 0, TAU); c.fill();
      c.strokeStyle = '#0f172a'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sc.x - 2, y - 6); c.lineTo(sc.x - 2 + step, y); c.moveTo(sc.x + 2, y - 6); c.lineTo(sc.x + 2 - step, y); c.stroke();
      if (sc.panic > 0) {
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(sc.x - 4, y - 16); c.lineTo(sc.x - 10, y - 24); c.moveTo(sc.x + 4, y - 16); c.lineTo(sc.x + 10, y - 24); c.stroke();
      }
    }

    // Coins
    for (const cn of coins) {
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(cn.x, cn.y, 10, 0, TAU); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.stroke();
    }

    // Gravity-Flip Suit Capsules
    for (const cp of capsules) {
      const cy = cp.y + Math.sin(cp.bob) * 14;
      const cg = c.createRadialGradient(cp.x, cy, 4, cp.x, cy, 34);
      cg.addColorStop(0, 'rgba(167,139,250,0.65)'); cg.addColorStop(1, 'rgba(167,139,250,0)');
      c.fillStyle = cg; c.beginPath(); c.arc(cp.x, cy, 34, 0, TAU); c.fill();
      rr(c, cp.x - 18, cy - 18, 36, 36, 9, '#1e1b4b', '#c084fc', 2.5);
      txt(c, '⇅', cp.x, cy + 1, 22, '#e9d5ff', 'center', 900);
    }

    // Electric Zappers
    for (const z of zappers) {
      const dx = Math.cos(z.ang) * z.hl, dy = Math.sin(z.ang) * z.hl;
      const x1 = z.x - dx, y1 = z.y - dy, x2 = z.x + dx, y2 = z.y + dy;
      c.strokeStyle = '#f59e0b'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      // Jagged lightning core
      c.strokeStyle = '#fef9c3'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x1, y1);
      for (let s = 1; s < 5; s++) {
        const f = s / 5;
        c.lineTo(lerp(x1, x2, f) + rand(-6, 6), lerp(y1, y2, f) + rand(-6, 6));
      }
      c.lineTo(x2, y2); c.stroke();
      for (const [ox, oy] of [[x1, y1], [x2, y2]]) {
        c.fillStyle = '#475569'; c.beginPath(); c.arc(ox, oy, 11, 0, TAU); c.fill();
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(ox, oy, 5, 0, TAU); c.fill();
      }
    }

    // Laser Arrays
    for (const ls of lasers) {
      rr(c, 8, ls.y - 12, 22, 24, 5, '#334155', '#ef4444', 2);
      rr(c, 930, ls.y - 12, 22, 24, 5, '#334155', '#ef4444', 2);
      if (ls.state === 0) {
        c.strokeStyle = Math.floor(elapsed * 18) % 2 ? 'rgba(239,68,68,0.85)' : 'rgba(239,68,68,0.28)';
        c.lineWidth = 2; c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(30, ls.y); c.lineTo(930, ls.y); c.stroke(); c.setLineDash([]);
      } else {
        c.fillStyle = 'rgba(239,68,68,0.42)'; c.fillRect(30, ls.y - 14, 900, 28);
        c.fillStyle = '#ef4444'; c.fillRect(30, ls.y - 7, 900, 14);
        c.fillStyle = '#ffffff'; c.fillRect(30, ls.y - 2.5, 900, 5);
      }
    }

    // Smoke & Missiles + Warning Indicators
    for (const sm of smokes) {
      c.fillStyle = `rgba(226,232,240,${sm.ttl * 1.4})`;
      c.beginPath(); c.arc(sm.x, sm.y, sm.r, 0, TAU); c.fill();
    }
    for (const m of missiles) {
      if (m.state < 2) {
        const fast = m.state === 1;
        const flash = Math.floor(elapsed * (fast ? 24 : 10)) % 2;
        rr(c, 904, m.y - 20, 40, 40, 10, flash ? '#ef4444' : '#450a0a', '#fde047', 2.5);
        txt(c, fast ? '!!' : '!', 924, m.y + 1, 22, '#fff', 'center', 900);
      } else {
        c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(m.x + 18, m.y - 6); c.lineTo(m.x + 38 + rand(0, 10), m.y); c.lineTo(m.x + 18, m.y + 6); c.fill();
        rr(c, m.x - 18, m.y - 9, 36, 18, 6, '#dc2626', '#fecaca', 1.5);
        c.fillStyle = '#facc15'; c.fillRect(m.x - 18, m.y - 4, 9, 8);
      }
    }

    // Machine-Gun Bullet Streams & Brass Shell Casings
    c.strokeStyle = '#fde047'; c.lineWidth = 3.5;
    for (const b of bullets) {
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.028, b.y - 22); c.stroke();
    }
    c.fillStyle = '#fbbf24';
    for (const s of shells) c.fillRect(s.x, s.y, 4, 2.5);

    // Hero / Gravity-Flip Suit
    c.save(); c.translate(p.x, p.y);
    if (p.suit && p.gravDir < 0) c.scale(1, -1);
    if (p.invuln > 0 && Math.floor(elapsed * 22) % 2) c.globalAlpha = 0.5;
    if (p.suit) {
      // Armored Gravity-Flip Suit
      rr(c, -18, -22, 36, 42, 9, '#4c1d95', '#c084fc', 2.5);
      rr(c, -6, -15, 20, 12, 4, '#38bdf8');
      c.fillStyle = '#fde047'; c.fillRect(-12, 16, 10, 6); c.fillRect(4, 16, 10, 6);
    } else {
      // Twin-Barrel Machine-Gun Jetpack
      rr(c, -21, -14, 13, 24, 4, '#64748b', '#cbd5e1', 1.5);
      if (p.thrusting) {
        c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(-19, 10); c.lineTo(-14, 26 + rand(0, 10)); c.lineTo(-9, 10); c.fill();
      }
      // Runner Body & Visor
      const leg = p.y >= FLOOR - 23 ? Math.sin(p.runPh) * 9 : 4;
      c.strokeStyle = '#1e293b'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-3, 8); c.lineTo(-4 + leg, 21); c.moveTo(4, 8); c.lineTo(5 - leg, 21); c.stroke();
      rr(c, -9, -12, 20, 22, 5, '#0ea5e9', '#e0f2fe', 1.5);
      c.fillStyle = '#fde68a'; c.beginPath(); c.arc(2, -19, 9, 0, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.fillRect(4, -22, 7, 5);
    }
    c.restore();

    // HUD
    hud.pill(16, 12, 124, 30, `${Math.floor(dist)} m`, '#38bdf8');
    hud.pill(150, 12, 122, 30, `COINS ${coinsGot}`, '#facc15');
    if (p.suit) hud.pill(380, 12, 200, 30, '⇅ GRAVITY SUIT ACTIVE', '#c084fc');
    else if (mechFrenzy) hud.pill(800, 12, 144, 30, 'MECH FRENZY', '#c084fc');
  }

  return {
    update, draw,
    key(code) {
      if (p.suit && (code === 'Space' || code === 'ArrowUp' || code === 'KeyW')) flipGravity();
    },
    pointer(type) {
      if (type === 'down') {
        ptrHold = true;
        if (p.suit) flipGravity();
      } else if (type === 'up') {
        ptrHold = false;
      }
    }
  };
}

registerGame({
  id: 'jetpack',
  title: 'Thruster Run',
  cat: 'Arcade',
  counterpart: 'Jetpack Joyride',
  create: createJetpack,
  description: 'Blast out of a secret lab with a bullet-firing machine-gun jetpack! Dodge rotating electric zappers, laser arrays & homing missiles, and pilot the Gravity-Flip Suit.',
  guide: 'Hold Space / ↑ / Click|Fire Jetpack,Tap in Suit|Flip Gravity',
  modes: ['Lab Breakout', 'Mech Frenzy'],
  modeDetails: [
    'Escape the high-security research lab across escalating zappers, laser arrays, and homing missiles.',
    'Faster lab speed with frequent Gravity-Flip Suit capsules for high-speed armored flips!'
  ],
  mastery: [
    'Feather your jetpack in short rhythmic pulses to glide smoothly through the center lane. Grab purple ⇅ capsules for an armored Gravity-Flip Suit!',
    'Fly past 600 meters in the lab',
    'Pilot the Gravity-Flip Suit and collect 75 coins in one run',
    'Reach 1,800 meters in Lab Breakout (or 1,500m in Mech Frenzy)'
  ],
  playTips: 'When a red ! missile warning locks on the right edge, wait until it flashes !! then immediately drop or climb out of its locked altitude. The Gravity-Flip Suit absorbs one fatal hit and ejects you safely!',
  aliases: 'jetpack joyride thruster run lab breakout machine gun jetpack zappers laser missile gravity suit',
  soundBank: 2,
  controller: ['Space'],
  cover(h) {
    const { c, rect, path, line, dot, grad, sky, glow, place, sparkle, float, rr } = h;
    sky('#0f172a', '#1e293b', '#172236');
    // Lab windows & hazard strip
    for (let x = 24; x < 580; x += 190) {
      rr(c, x, 58, 145, 96, 10, '#09101f', '#475569', 2);
      rect(x + 26, 72, 26, 70, '#38bdf833'); rect(x + 92, 68, 26, 74, '#38bdf844');
    }
    rect(-120, 272, 840, 56, '#0b1120');
    for (let x = -80; x < 680; x += 40) rect(x, 272, 20, 9, '#eab308');
    // Coin arc
    for (let i = 0; i < 6; i++) dot(285 + i * 32, 130 - Math.sin(i * 0.65) * 44, 10, '#facc15');
    // Rotating electric zapper
    glow(452, 214, 58, '#f59e0b66');
    line(402, 246, 502, 182, '#f59e0b', 11);
    line(402, 246, 502, 182, '#fef9c3', 3.5);
    dot(402, 246, 12, '#64748b'); dot(502, 182, 12, '#64748b');
    // Homing missile right edge
    place(490, 92, 1.15, 0, () => {
      path([20, -7, 50, 0, 20, 7], '#fb923c');
      rr(c, -22, -10, 44, 20, 7, '#dc2626', '#fecaca', 2);
      rect(-22, -5, 11, 10, '#facc15');
    });
    // Machine-gun tracer bullets spraying downward!
    for (let i = 0; i < 7; i++) {
      line(174 + (i % 3) * 8 - 8, 178 + i * 16, 172 + (i % 3) * 8 - 8, 196 + i * 16, '#fde047', 4);
    }
    glow(178, 270, 36, '#fde04777');
    // Hero on Jetpack
    place(196, 146 + float * 7, 1.35, 0.08, () => {
      rr(c, -24, -14, 14, 26, 4, '#64748b', '#cbd5e1', 1.6);
      path([-22, 12, -16, 34, -11, 12], '#fef08a');
      rr(c, -10, -14, 22, 25, 6, '#0ea5e9', '#e0f2fe', 1.8);
      dot(2, -22, 10, '#fde68a');
      rect(4, -25, 8, 5, '#0f172a');
    });
    // Tiny panicking scientist below
    place(316, 268, 1, 0, () => {
      rect(-5, -20, 10, 14, '#e2e8f0'); dot(0, -25, 5, '#fde68a');
      line(-5, -16, -12, -26, '#e2e8f0', 2.5); line(5, -16, 12, -26, '#e2e8f0', 2.5);
    });
    sparkle(360, 98, 11, '#fff');
  }
});

// ============================================================================
// 7. STAR BAKERY (Counterpart: Cookie Clicker)
// ============================================================================
function createCookie(g) {
  const c = g.ctx, hud = hudKit(c);
  const bakeoff = g.mode === 1;

  const GENS = [
    { id: 'cursor',  name: 'Auto-Cursor',    base: 15,     cps: 0.5,   qty: 0, mult: 1, col: '#38bdf8', sym: '➤' },
    { id: 'grandma', name: 'Cosmic Grandma', base: 100,    cps: 4,     qty: 0, mult: 1, col: '#f472b6', sym: '★' },
    { id: 'farm',    name: 'Sugar Farm',     base: 650,    cps: 22,    qty: 0, mult: 1, col: '#4ade80', sym: '♣' },
    { id: 'factory', name: 'Oven Factory',   base: 3500,   cps: 110,   qty: 0, mult: 1, col: '#fb923c', sym: '⚙' },
    { id: 'mine',    name: 'Star Mine',      base: 18000,  cps: 520,   qty: 0, mult: 1, col: '#a78bfa', sym: '◆' },
    { id: 'portal',  name: 'Quantum Portal', base: 95000,  cps: 2600,  qty: 0, mult: 1, col: '#22d3ee', sym: '◎' },
    { id: 'temple',  name: 'Galaxy Temple',  base: 500000, cps: 14000, qty: 0, mult: 1, col: '#facc15', sym: '▲' }
  ];

  const UPGRADES = [
    { id: 'u1', name: 'Star Gloves',    cost: 50,     desc: '2× Clicks',       bought: false, req: () => totalBaked >= 15,   apply: () => { clickMult *= 2; } },
    { id: 'u2', name: 'Turbo Cursors',  cost: 240,    desc: '2× Cursors',      bought: false, req: () => GENS[0].qty >= 3,   apply: () => { GENS[0].mult *= 2; } },
    { id: 'u3', name: 'Nebula Aprons',  cost: 950,    desc: '2× Grandmas',     bought: false, req: () => GENS[1].qty >= 2,   apply: () => { GENS[1].mult *= 2; } },
    { id: 'u4', name: 'Comet Seeds',    cost: 4200,   desc: '2× Farms',        bought: false, req: () => GENS[2].qty >= 2,   apply: () => { GENS[2].mult *= 2; } },
    { id: 'u5', name: 'Hyperclick',     cost: 6800,   desc: '+5% CPS Click',   bought: false, req: () => totalBaked >= 1200, apply: () => { cpsClickPct += 0.05; } },
    { id: 'u6', name: 'Solar Ovens',    cost: 24000,  desc: '2× Factories',    bought: false, req: () => GENS[3].qty >= 2,   apply: () => { GENS[3].mult *= 2; } },
    { id: 'u7', name: 'Pulsar Drills',  cost: 110000, desc: '2× Star Mines',   bought: false, req: () => GENS[4].qty >= 2,   apply: () => { GENS[4].mult *= 2; } },
    { id: 'u8', name: 'Cosmic Milk',    cost: 280000, desc: '+50% All CPS',    bought: false, req: () => totalBaked >= 50000, apply: () => { globalMult *= 1.5; } }
  ];

  let cookies = 0, totalBaked = 0, clickCount = 0, elapsed = 0, timeLeft = 300;
  let clickMult = 1, cpsClickPct = 0, globalMult = 1, buyBulk = 1;
  let frenzyT = 0, clickFrenzyT = 0, goldenCd = bakeoff ? 14 : 20, golden = null, goldenClicks = 0;
  let cScale = 1, cScaleV = 0, sunAng = 0, cursorAng = 0;
  let m0 = false, m1 = false, m2 = false, ended = false;
  const crumbs = [], floats = [];

  const CHIPS = [
    [-44, -36, 12], [18, -56, 10], [54, -18, 13], [-58, 14, 11],
    [-12, -10, 14], [28, 22, 11], [-26, 48, 12], [44, 52, 9],
    [-64, -12, 8], [10, 62, 10], [42, -50, 9]
  ];

  function getBaseCPS() {
    let sum = 0;
    for (const gen of GENS) sum += gen.qty * gen.cps * gen.mult;
    return sum * globalMult;
  }
  function getCPS() {
    return getBaseCPS() * (frenzyT > 0 ? 7 : 1);
  }
  function getClickPower() {
    const base = (1 * clickMult) + getBaseCPS() * cpsClickPct;
    return base * (frenzyT > 0 ? 7 : 1) * (clickFrenzyT > 0 ? 25 : 1);
  }
  function genCost(gen, count = 1) {
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.ceil(gen.base * Math.pow(1.15, gen.qty + i));
    return total;
  }

  function clickCookie(x = 183, y = 290) {
    if (ended) return;
    const gain = getClickPower();
    cookies += gain;
    totalBaked += gain;
    clickCount++;
    cScale = 0.87; cScaleV = 2.6;
    g.fx('tap');
    g.note?.(64 + (clickCount % 7) * 2, 0.04, 'triangle', 0.09);
    floats.push({ x: x + rand(-28, 28), y: y - 22, txt: '+' + fmtNum(Math.max(1, Math.round(gain))), col: clickFrenzyT > 0 ? '#fde047' : '#fff', ttl: 0.85 });
    for (let i = 0; i < 6; i++) {
      crumbs.push({ x, y, vx: rand(-150, 150), vy: rand(-210, -40), r: rand(3, 6), col: gameRoll() < 0.45 ? '#451a03' : '#d97706', ttl: 0.65 });
    }
    checkMilestones();
  }

  const arp = makeArp(g);
  const bgStars = Array.from({ length: 30 }, () => ({ x: rand(18, 354), y: rand(118, 490), r: rand(0.9, 2.2), ph: rand(0, TAU) }));
  const NEWS = [
    'Local bakery smells like stardust...',
    'Cosmic Grandmas discover zero-G baking!',
    'Sugar Farms report record comet harvest!',
    'Star Cookies named official galactic currency!',
    'Quantum Portals overflowing with warm chips!',
    'Galaxy Temples align in golden cookie eclipse!'
  ];

  function buyGen(idx) {
    if (ended || idx < 0 || idx >= GENS.length) return;
    const gen = GENS[idx];
    const cost = genCost(gen, buyBulk);
    if (cookies < cost) { g.fx('click'); return; }
    cookies -= cost;
    gen.qty += buyBulk;
    g.fx('score');
    const root = 58 + idx * 3;
    g.chord?.([root, root + 4, root + 7], 0.16, 'triangle', 0.16);
    g.ring?.(770, 92 + idx * 66, gen.col, 46);
    g.burst(770, 92 + idx * 66, gen.col, 16);
    if (!m2 && gen.id === 'portal') { m2 = true; g.medal(2); }
    checkMilestones();
  }

  function buyUpgrade(u) {
    if (ended || u.bought || cookies < u.cost) return;
    cookies -= u.cost;
    u.bought = true;
    u.apply();
    g.fx('clear');
    g.flash?.('#38bdf8', 0.18);
    arp.play([64, 68, 71, 76], 0.05, 0.16, 'triangle', 0.2);
    g.popup(480, 140, u.name.toUpperCase() + '!', '#fde047');
    checkMilestones();
  }

  function clickGolden() {
    if (!golden || ended) return;
    const gx = golden.x, gy = golden.y;
    golden = null;
    goldenClicks++;
    g.fx('clear');
    g.hitstop?.(0.03);
    g.flash?.('#fde047', 0.28);
    g.burst(gx, gy, '#facc15', 36);
    g.ring?.(gx, gy, '#fde047', 120);
    arp.play([72, 76, 79, 84, [84, 88, 91]], 0.055, 0.24, 'sine', 0.24);
    const roll = gameRoll();
    if (roll < 0.45) {
      frenzyT = 15;
      g.popup(gx, gy - 16, '7× FRENZY! 15s', '#fde047');
    } else if (roll < 0.78) {
      clickFrenzyT = 10;
      g.popup(gx, gy - 16, '25× CLICK FRENZY!', '#38bdf8');
    } else {
      const bonus = Math.max(77, Math.floor(Math.max(cookies * 0.22, getBaseCPS() * 45)));
      cookies += bonus; totalBaked += bonus;
      g.popup(gx, gy - 16, 'LUCKY +' + fmtNum(bonus) + '!', '#4ade80');
    }
    checkMilestones();
  }

  function checkMilestones() {
    g.score(Math.floor(totalBaked));
    if (!m0 && totalBaked >= 1000) { m0 = true; g.medal(0); }
    if (!m1 && goldenClicks >= 1 && getBaseCPS() >= 100) { m1 = true; g.medal(1); }
    if (!m2 && totalBaked >= 100000) { m2 = true; g.medal(2); }
  }

  function update(dt) {
    arp.tick(dt);
    if (ended) return;
    elapsed += dt;
    sunAng += dt * (frenzyT > 0 ? 1.15 : 0.35);
    cursorAng += dt * (frenzyT > 0 ? 1.4 : 0.65);

    if (frenzyT > 0) frenzyT = Math.max(0, frenzyT - dt);
    if (clickFrenzyT > 0) clickFrenzyT = Math.max(0, clickFrenzyT - dt);

    // Passive cookie income
    const cps = getCPS();
    if (cps > 0) {
      cookies += cps * dt;
      totalBaked += cps * dt;
      checkMilestones();
    }

    // Spring squash/bounce for giant cookie
    cScaleV += (1 - cScale) * 140 * dt;
    cScaleV *= Math.pow(0.015, dt);
    cScale = clamp(cScale + cScaleV * dt, 0.78, 1.15);

    // Floating Golden Cookie lifecycle
    if (golden) {
      golden.ttl -= dt;
      golden.bob += dt * 4;
      if (golden.ttl <= 0) golden = null;
    } else if ((goldenCd -= dt) <= 0) {
      golden = { x: rand(95, 545), y: rand(120, 440), ttl: 10.5, bob: 0 };
      goldenCd = bakeoff ? rand(15, 23) : rand(20, 32);
      g.chord?.([84, 88, 91], 0.18, 'sine', 0.16);
    }

    // 5-Min Bakeoff countdown
    if (bakeoff) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        ended = true;
        g.fx('clear');
        g.chord?.([60, 64, 67, 72, 76], 0.45, 'triangle', 0.25);
        g.over('Bakeoff Complete!', `Baked ${fmtNum(totalBaked)} cookies · ${fmtNum(getBaseCPS())} CPS`);
        return;
      }
    }

    for (let i = crumbs.length - 1; i >= 0; i--) {
      const cr = crumbs[i];
      cr.x += cr.vx * dt; cr.y += cr.vy * dt; cr.vy += 520 * dt;
      if ((cr.ttl -= dt) <= 0) crumbs.splice(i, 1);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].y -= 52 * dt;
      if ((floats[i].ttl -= dt) <= 0) floats.splice(i, 1);
    }
  }

  function upgRect(i) {
    const col = i % 2, row = Math.floor(i / 2);
    return [378 + col * 108, 48 + row * 52, 102, 46];
  }
  function genRect(i) {
    return [606, 62 + i * 66, 340, 60];
  }

  function draw() {
    // Rich Starry Bakery Backdrop
    const bg = c.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, frenzyT > 0 ? '#1b1407' : '#0b1024'); bg.addColorStop(1, '#171230');
    c.fillStyle = bg; c.fillRect(0, 0, 960, 540);

    // Subtle divider borders for 3-column bakery layout
    rr(c, 10, 10, 354, 520, 16, 'rgba(15,23,42,0.58)', frenzyT > 0 ? '#facc15' : clickFrenzyT > 0 ? '#38bdf8' : 'rgba(255,255,255,0.12)', frenzyT > 0 || clickFrenzyT > 0 ? 2.5 : 1.5);
    rr(c, 370, 10, 224, 520, 16, 'rgba(12,18,34,0.68)', 'rgba(255,255,255,0.12)', 1.2);
    rr(c, 600, 10, 350, 520, 16, 'rgba(12,18,34,0.75)', 'rgba(255,255,255,0.14)', 1.2);

    // Twinkling stars & Frenzy golden shimmer rain in cookie chamber
    for (const st of bgStars) {
      const tw = 0.35 + Math.abs(Math.sin(elapsed * 2.5 + st.ph)) * 0.65;
      c.fillStyle = frenzyT > 0 ? `rgba(253,224,71,${tw})` : `rgba(226,232,240,${tw * 0.65})`;
      const sy = frenzyT > 0 ? ((st.y + elapsed * 75) % 410) + 110 : st.y;
      c.beginPath(); c.arc(st.x, sy, frenzyT > 0 ? st.r * 1.4 : st.r, 0, TAU); c.fill();
    }

    // === LEFT COLUMN: GIANT STAR COOKIE & RISING MILK ===
    const cx = 187, cy = 290;
    // Ambient radial halo & rotating golden sunbeams
    const halo = c.createRadialGradient(cx, cy, 40, cx, cy, 165);
    halo.addColorStop(0, frenzyT > 0 ? 'rgba(250,204,21,0.34)' : 'rgba(251,191,36,0.14)');
    halo.addColorStop(1, 'rgba(251,191,36,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, 165, 0, TAU); c.fill();
    c.save(); c.translate(cx, cy); c.rotate(sunAng);
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      c.fillStyle = frenzyT > 0 ? 'rgba(250,204,21,0.2)' : 'rgba(251,191,36,0.08)';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -152); c.lineTo(14, -152); c.closePath(); c.fill();
    }
    c.restore();

    // News Ticker pill at bottom of cookie chamber
    const newsIdx = Math.min(NEWS.length - 1, Math.floor(Math.log10(Math.max(10, totalBaked))));
    txt(c, '★ ' + NEWS[newsIdx], cx, 514, 11, '#fde68a', 'center', 700);

    // Orbiting Auto-Cursors around cookie
    const visCursors = Math.min(24, GENS[0].qty);
    for (let i = 0; i < visCursors; i++) {
      const a = cursorAng + (i / Math.max(1, visCursors)) * TAU;
      const jab = Math.max(0, Math.sin(elapsed * 5 + i * 1.3)) * 10;
      const r = 128 - jab;
      c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a + Math.PI);
      c.fillStyle = '#e0f2fe'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(10, 0); c.lineTo(-7, -6); c.lineTo(-4, 0); c.lineTo(-7, 6); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }

    // Giant Tactile Star Cookie!
    c.save(); c.translate(cx, cy); c.scale(cScale, cScale);
    const cg = c.createRadialGradient(-24, -26, 12, 0, 0, 108);
    cg.addColorStop(0, '#fde68a'); cg.addColorStop(0.55, '#d97706'); cg.addColorStop(1, '#78350f');
    c.fillStyle = cg; c.beginPath(); c.arc(0, 0, 102, 0, TAU); c.fill();
    c.strokeStyle = frenzyT > 0 ? '#fef08a' : '#92400e'; c.lineWidth = 4; c.stroke();
    // Chocolate Chips
    for (const [hx, hy, hr] of CHIPS) {
      c.fillStyle = '#451a03'; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(hx - hr * 0.25, hy - hr * 0.25, hr * 0.32, 0, TAU); c.fill();
    }
    c.restore();

    // Rising Wavy Milk Level at Bottom of Cookie Chamber!
    const milkLvl = clamp(Math.log10(Math.max(1, totalBaked)) / 6.2, 0.08, 0.92);
    const milkTop = 515 - milkLvl * 115;
    const milkCol = totalBaked >= 100000 ? 'rgba(196,181,253,0.45)' : totalBaked >= 10000 ? 'rgba(251,182,206,0.42)' : 'rgba(248,250,252,0.36)';
    c.save();
    c.beginPath(); c.roundRect(12, 12, 350, 516, 14); c.clip();
    c.fillStyle = milkCol;
    c.beginPath(); c.moveTo(10, 532);
    for (let x = 10; x <= 366; x += 18) {
      c.lineTo(x, milkTop + Math.sin(x * 0.04 + elapsed * 3.5) * 6);
    }
    c.lineTo(366, 532); c.closePath(); c.fill();
    c.restore();

    // Top Cookie Stats Banner
    rr(c, 22, 22, 330, 86, 12, 'rgba(7,11,22,0.82)', 'rgba(250,204,21,0.35)', 1.5);
    txt(c, fmtNum(cookies) + ' Cookies', cx, 49, 26, '#fde047', 'center', 900);
    txt(c, `${fmtNum(getCPS())} / sec  ·  +${fmtNum(Math.max(1, Math.round(getClickPower())))} / click`, cx, 82, 13, '#cbd5e1', 'center', 700);
    if (bakeoff) {
      const m = Math.floor(timeLeft / 60), s = String(Math.floor(timeLeft % 60)).padStart(2, '0');
      hud.pill(122, 116, 130, 26, `BAKEOFF ${m}:${s}`, '#f43f5e');
    }
    if (frenzyT > 0) hud.pill(94, 424, 186, 28, `★ 7× FRENZY ${frenzyT.toFixed(1)}s`, '#facc15');
    else if (clickFrenzyT > 0) hud.pill(84, 424, 206, 28, `⚡ 25× CLICKS ${clickFrenzyT.toFixed(1)}s`, '#38bdf8');

    // === MIDDLE COLUMN: UPGRADES & BAKERY STAGE ===
    txt(c, 'UPGRADES', 482, 30, 14, '#fde047', 'center', 800);
    for (let i = 0; i < UPGRADES.length; i++) {
      const u = UPGRADES[i], [ux, uy, uw, uh] = upgRect(i);
      const unlocked = u.bought || u.req();
      const canBuy = !u.bought && unlocked && cookies >= u.cost;
      rr(c, ux, uy, uw, uh, 8,
        u.bought ? 'rgba(34,197,94,0.22)' : canBuy ? 'rgba(56,189,248,0.24)' : 'rgba(15,23,42,0.75)',
        u.bought ? '#4ade80' : canBuy ? '#38bdf8' : 'rgba(255,255,255,0.12)', canBuy ? 2 : 1);
      if (!unlocked) {
        txt(c, '???', ux + uw / 2, uy + uh / 2, 13, '#475569', 'center', 700);
      } else {
        txt(c, u.name, ux + uw / 2, uy + 14, 11, u.bought ? '#86efac' : '#f8fafc', 'center', 800);
        txt(c, u.bought ? 'OWNED' : u.desc + ' · ' + fmtNum(u.cost), ux + uw / 2, uy + 32, 10, u.bought ? '#4ade80' : canBuy ? '#fde047' : '#94a3b8', 'center', 700);
      }
    }

    // Mini Animated Bakery Showcase Rows
    txt(c, 'STAR BAKERY FLOOR', 482, 274, 12, '#94a3b8', 'center', 800);
    for (let i = 1; i < GENS.length; i++) {
      const gen = GENS[i], ry = 290 + (i - 1) * 38;
      rr(c, 380, ry, 204, 32, 7, 'rgba(7,12,24,0.72)', 'rgba(255,255,255,0.08)', 1);
      const count = Math.min(9, gen.qty);
      if (count === 0) {
        txt(c, gen.name + ' (0)', 482, ry + 17, 11, '#475569', 'center', 600);
      } else {
        for (let k = 0; k < count; k++) {
          const bx = 396 + k * 21, by = ry + 17 + Math.sin(elapsed * 4 + k + i) * 2.5;
          txt(c, gen.sym, bx, by, 14, gen.col, 'center', 900);
        }
      }
    }

    // === RIGHT COLUMN: 7 GENERATORS SHOP ===
    txt(c, 'BAKERY SHOP [1–7]', 704, 34, 15, '#f8fafc', 'center', 800);
    hud.button(848, 20, 92, 28, `BUY ×${buyBulk} [B]`, buyBulk === 10, '#facc15');
    for (let i = 0; i < GENS.length; i++) {
      const gen = GENS[i], [gx, gy, gw, gh] = genRect(i);
      const cost = genCost(gen, buyBulk);
      const ok = cookies >= cost;
      rr(c, gx, gy, gw, gh, 10, ok ? 'rgba(22,38,68,0.92)' : 'rgba(12,18,32,0.82)', ok ? gen.col : 'rgba(255,255,255,0.1)', ok ? 2 : 1);
      rr(c, gx + 8, gy + 10, 40, 40, 9, 'rgba(255,255,255,0.06)', gen.col, 1.4);
      txt(c, gen.sym, gx + 28, gy + 31, 20, gen.col, 'center', 900);
      txt(c, gen.name, gx + 58, gy + 21, 15, ok ? '#f8fafc' : '#94a3b8', 'left', 800);
      txt(c, `${fmtNum(gen.cps * gen.mult * globalMult)}/s · Cost ${fmtNum(cost)}`, gx + 58, gy + 43, 12, ok ? '#4ade80' : '#f87171', 'left', 700);
      txt(c, String(gen.qty), gx + gw - 24, gy + 30, 22, gen.col, 'center', 900);
    }

    // Floating Golden Cookie!
    if (golden) {
      const gy = golden.y + Math.sin(golden.bob) * 8;
      const gg = c.createRadialGradient(golden.x, gy, 6, golden.x, gy, 44);
      gg.addColorStop(0, 'rgba(254,240,138,0.85)'); gg.addColorStop(1, 'rgba(250,204,21,0)');
      c.fillStyle = gg; c.beginPath(); c.arc(golden.x, gy, 44, 0, TAU); c.fill();
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(golden.x, gy, 26, 0, TAU); c.fill();
      c.strokeStyle = '#fef9c3'; c.lineWidth = 3; c.stroke();
      txt(c, '★', golden.x, gy + 1, 24, '#78350f', 'center', 900);
      txt(c, '[G] CLICK!', golden.x, gy + 36, 11, '#fde047', 'center', 900);
    }

    // Crumbs & Click Popups
    for (const cr of crumbs) {
      c.fillStyle = cr.col; c.beginPath(); c.arc(cr.x, cr.y, cr.r, 0, TAU); c.fill();
    }
    for (const f of floats) {
      c.save(); c.globalAlpha = clamp(f.ttl * 2, 0, 1);
      txt(c, f.txt, f.x, f.y, 18, f.col, 'center', 900);
      c.restore();
    }
  }

  return {
    update, draw,
    key(code) {
      if (code === 'Space' || code === 'Enter') clickCookie();
      else if (code === 'KeyG' && golden) clickGolden();
      else if (code === 'KeyB') { buyBulk = buyBulk === 1 ? 10 : 1; g.fx('click'); }
      else if (/^Digit[1-7]$/.test(code)) buyGen(Number(code.slice(-1)) - 1);
    },
    pointer(type, x, y) {
      if (type !== 'down') return;
      if (golden && dist2(x, y, golden.x, golden.y + Math.sin(golden.bob) * 8) <= 36 * 36) { clickGolden(); return; }
      if (dist2(x, y, 187, 294) <= 112 * 112) { clickCookie(x, y); return; }
      if (hud.hitRect(x, y, 848, 20, 92, 28)) { buyBulk = buyBulk === 1 ? 10 : 1; g.fx('click'); return; }
      for (let i = 0; i < UPGRADES.length; i++) {
        const [ux, uy, uw, uh] = upgRect(i);
        if (hud.hitRect(x, y, ux, uy, uw, uh)) { buyUpgrade(UPGRADES[i]); return; }
      }
      for (let i = 0; i < GENS.length; i++) {
        const [gx, gy, gw, gh] = genRect(i);
        if (hud.hitRect(x, y, gx, gy, gw, gh)) { buyGen(i); return; }
      }
    }
  };
}

registerGame({
  id: 'cookie',
  title: 'Star Bakery',
  cat: 'Sim',
  counterpart: 'Cookie Clicker',
  create: createCookie,
  description: 'Click the giant glowing chocolate-chip Star Cookie, hire 7 cosmic generators from Auto-Cursors to Galaxy Temples, buy multiplier upgrades, and catch shimmering Golden Cookies!',
  guide: 'Click Cookie / Space|Bake Cookies,1–7|Buy Generators,B|Toggle ×1 / ×10,G / Click|Catch Golden Cookie',
  modes: ['Endless Bakery', '5-Min Bakeoff'],
  modeDetails: [
    'Build a galactic cookie empire at your own pace with rising cosmic milk and endless exponential growth.',
    'Fast 5-minute sprint with extra Golden Cookies! Maximize your total baked cookies before the buzzer.'
  ],
  mastery: [
    'Buy Hyperclick early so every manual click scales with your CPS — then click furiously during a 7× or 25× Golden Cookie Frenzy!',
    'Bake 1,000 total cookies',
    'Catch a Golden Cookie and reach 100 CPS',
    'Bake 100,000 total cookies (or buy a Quantum Portal)'
  ],
  playTips: 'Always grab multiplier upgrades as soon as they light up cyan — doubling Grandmas or Farms immediately skyrockets your passive income. Never miss a floating Golden Cookie!',
  aliases: 'cookie clicker idle clicker incremental bakery upgrades golden cookie cps sim',
  soundBank: 3,
  controller: ['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
  cover(h) {
    const { c, path, dot, grad, sky, glow, place, sparkle, stars, float, tilt, txt } = h;
    sky('#0a0d24', '#1b1442', '#2b194f');
    stars(48, 660, 250);
    // Sunbeams behind giant cookie
    place(290, 152, 1, tilt * 0.2, () => {
      glow(0, 0, 145, '#fbbf2466');
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        path([0, 0, Math.cos(a - 0.12) * 185, Math.sin(a - 0.12) * 185, Math.cos(a + 0.12) * 185, Math.sin(a + 0.12) * 185], '#fde0471f');
      }
    });
    // Giant Chocolate-Chip Cookie
    place(290, 154 + float * 5, 1.12, 0, () => {
      dot(0, 0, 92, grad(-28, -32, 70, 74, '#fde68a', '#d97706', '#78350f'));
      for (const [cx, cy, cr] of [[-38, -30, 11], [22, -48, 10], [46, -10, 12], [-48, 18, 10], [-8, -6, 13], [24, 24, 11], [-20, 44, 10], [36, 42, 8]]) {
        dot(cx, cy, cr, '#451a03');
        dot(cx - 3, cy - 3, cr * 0.3, '#ffffff44');
      }
    });
    // Orbiting Auto-Cursors
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + tilt * 0.3;
      place(290 + Math.cos(a) * 126, 154 + Math.sin(a) * 116, 1.15, a + Math.PI, () => {
        path([12, 0, -8, -7, -4, 0, -8, 7], '#e0f2fe');
      });
    }
    // Floating Golden Cookie on right
    place(488, 96 - float * 5, 1.1, 0, () => {
      glow(0, 0, 48, '#fde047aa');
      dot(0, 0, 26, '#facc15');
      sparkle(0, 0, 16, '#fef9c3');
    });
    // Creamy Milk Waves at Bottom
    path([-120, 320, -120, 268, 80, 250, 220, 274, 390, 246, 540, 272, 700, 252, 700, 320], '#f8fafccc');
    txt(c, '+777', 142, 92 + float * 4, 26, '#fde047', 'center', 900);
    sparkle(168, 134, 11, '#fff');
    sparkle(426, 198, 10, '#38bdf8');
  }
});

// ============================================================================
// 8. CELL ARENA (Counterpart: Agar.io)
// ============================================================================
function createAgar(g) {
  const c = g.ctx, hud = hudKit(c);
  const virusChaos = g.mode === 1;
  const WORLD = 2500;
  const massToR = m => Math.sqrt(Math.max(8, m)) * 4.45;
  const massToSpd = m => 270 / Math.pow(Math.max(18, m) / 20, 0.27);

  const BOT_NAMES = ['NOVA', 'BLOB', 'APEX', 'CELLX', 'ORBIT', 'MITO', 'JELLY', 'HYDRA', 'PLASMA', 'NEON', 'QUARK', 'ZETA', 'SPORE', 'TITAN'];
  const PAL = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#818cf8', '#e879f9', '#2dd4bf'];

  let nextId = 1;
  const pellets = [], ejected = [], viruses = [], bots = [];
  let pCells = [{ id: nextId++, x: WORLD / 2, y: WORLD / 2, vx: 0, vy: 0, mass: 26, mergeT: 0, col: '#06b6d4' }];
  let camX = WORLD / 2, camY = WORLD / 2, zoom = 1.0;
  let aimX = 480, aimY = 270, ptrActive = false;
  let elapsed = 0, eatenRivals = 0, peakMass = 26, score = 26, ended = false;
  let m0 = false, m1 = false, m2 = false;

  function spawnPellet() {
    pellets.push({ x: rand(40, WORLD - 40), y: rand(40, WORLD - 40), col: pick(PAL), r: rand(5.5, 7.5) });
  }
  function spawnVirus(x, y, vx = 0, vy = 0) {
    viruses.push({ x: x ?? rand(140, WORLD - 140), y: y ?? rand(140, WORLD - 140), vx, vy, mass: 100, fed: 0 });
  }
  function spawnBot(idx) {
    bots.push({
      id: nextId++, name: BOT_NAMES[idx % BOT_NAMES.length],
      x: rand(160, WORLD - 160), y: rand(160, WORLD - 160),
      vx: 0, vy: 0, ang: rand(0, TAU),
      mass: rand(20, idx < 3 ? 110 : 52), col: PAL[idx % PAL.length]
    });
  }

  for (let i = 0; i < 310; i++) spawnPellet();
  for (let i = 0; i < (virusChaos ? 22 : 11); i++) spawnVirus();
  for (let i = 0; i < 14; i++) spawnBot(i);

  function getAimAngle(cell) {
    const kx = (g.down('ArrowRight') ? 1 : 0) - (g.down('ArrowLeft') ? 1 : 0);
    const ky = (g.down('ArrowDown') ? 1 : 0) - (g.down('ArrowUp') ? 1 : 0);
    if (kx !== 0 || ky !== 0) return Math.atan2(ky, kx);
    const wx = camX + (aimX - 480) / zoom;
    const wy = camY + (aimY - 270) / zoom;
    return Math.atan2(wy - cell.y, wx - cell.x);
  }

  function splitPlayer() {
    if (ended) return;
    const added = [];
    for (const cell of pCells) {
      if (cell.mass >= 36 && pCells.length + added.length < 12) {
        const half = cell.mass * 0.5;
        cell.mass = half;
        cell.mergeT = 10 + half * 0.025;
        const a = getAimAngle(cell);
        const r = massToR(half);
        added.push({
          id: nextId++, x: clamp(cell.x + Math.cos(a) * r, 30, WORLD - 30), y: clamp(cell.y + Math.sin(a) * r, 30, WORLD - 30),
          vx: Math.cos(a) * 580, vy: Math.sin(a) * 580,
          mass: half, mergeT: 10 + half * 0.025, col: cell.col
        });
      }
    }
    if (added.length) {
      pCells.push(...added);
      g.fx('jump');
      g.note?.(70, 0.07, 'sine', 0.14);
    }
  }

  function ejectMass() {
    if (ended) return;
    let fired = false;
    for (const cell of pCells) {
      if (cell.mass >= 34) {
        cell.mass -= 14;
        const a = getAimAngle(cell);
        const r = massToR(cell.mass);
        ejected.push({
          x: cell.x + Math.cos(a) * (r + 12), y: cell.y + Math.sin(a) * (r + 12),
          vx: Math.cos(a) * 540, vy: Math.sin(a) * 540,
          mass: 12, col: cell.col, owner: 'player', ttl: 14
        });
        fired = true;
      }
    }
    if (fired) g.fx('tap');
  }

  function popPlayerCell(idx) {
    const cell = pCells[idx];
    const pieces = Math.min(6, 12 - pCells.length);
    if (pieces <= 0) { cell.mass *= 0.85; return; }
    const share = cell.mass / (pieces + 1);
    cell.mass = share;
    cell.mergeT = 12;
    for (let k = 0; k < pieces; k++) {
      const a = (k / pieces) * TAU + rand(-0.2, 0.2);
      pCells.push({
        id: nextId++, x: cell.x + Math.cos(a) * 20, y: cell.y + Math.sin(a) * 20,
        vx: Math.cos(a) * 340, vy: Math.sin(a) * 340,
        mass: share, mergeT: 12, col: cell.col
      });
    }
    g.fx('boom');
    g.shake(8);
    g.popup(480, 220, 'VIRUS POP!', '#4ade80');
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;

    // Replenish pellets & viruses
    while (pellets.length < 310) spawnPellet();
    const targetV = virusChaos ? 22 : 11;
    if (viruses.length < targetV && gameRoll() < dt * 0.4) spawnVirus();

    // Keyboard override check (Arrow keys so W cleanly ejects mass!)
    const kx = (g.down('ArrowRight') ? 1 : 0) - (g.down('ArrowLeft') ? 1 : 0);
    const ky = (g.down('ArrowDown') ? 1 : 0) - (g.down('ArrowUp') ? 1 : 0);
    const worldTargetX = camX + (aimX - 480) / zoom;
    const worldTargetY = camY + (aimY - 270) / zoom;

    // Move Player Cells
    for (const cell of pCells) {
      if (cell.mergeT > 0) cell.mergeT = Math.max(0, cell.mergeT - dt);
      const spd = massToSpd(cell.mass);
      let dx = 0, dy = 0;
      if (kx !== 0 || ky !== 0) {
        const l = Math.hypot(kx, ky); dx = kx / l; dy = ky / l;
      } else if (ptrActive) {
        const tx = worldTargetX - cell.x, ty = worldTargetY - cell.y;
        const d = Math.hypot(tx, ty);
        if (d > 8) { const f = clamp(d / 65, 0.15, 1); dx = (tx / d) * f; dy = (ty / d) * f; }
      }
      cell.x = clamp(cell.x + (dx * spd + cell.vx) * dt, 24, WORLD - 24);
      cell.y = clamp(cell.y + (dy * spd + cell.vy) * dt, 24, WORLD - 24);
      cell.vx *= Math.pow(0.02, dt); cell.vy *= Math.pow(0.02, dt);
      if (cell.mass > 120) cell.mass -= cell.mass * 0.0022 * dt; // Gentle giant decay
    }

    // Player self-separation & re-merge!
    for (let i = 0; i < pCells.length; i++) {
      for (let j = i + 1; j < pCells.length; j++) {
        const a = pCells[i], b = pCells[j];
        const ra = massToR(a.mass), rb = massToR(b.mass);
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.1;
        if (a.mergeT <= 0 && b.mergeT <= 0) {
          // Pull gently together and fuse!
          if (d < (ra + rb) * 0.6) {
            a.mass += b.mass;
            pCells.splice(j, 1); j--;
            g.note?.(76, 0.06, 'sine', 0.1);
            continue;
          }
          a.x += (dx / d) * 45 * dt; a.y += (dy / d) * 45 * dt;
          b.x -= (dx / d) * 45 * dt; b.y -= (dy / d) * 45 * dt;
        } else if (d < ra + rb) {
          const push = (ra + rb - d) * 0.45;
          a.x -= (dx / d) * push; a.y -= (dy / d) * push;
          b.x += (dx / d) * push; b.y += (dy / d) * push;
        }
      }
    }

    // Update Ejected Mass & Virus Feeding!
    for (let i = ejected.length - 1; i >= 0; i--) {
      const ej = ejected[i];
      ej.x = clamp(ej.x + ej.vx * dt, 18, WORLD - 18);
      ej.y = clamp(ej.y + ej.vy * dt, 18, WORLD - 18);
      ej.vx *= Math.pow(0.04, dt); ej.vy *= Math.pow(0.04, dt);
      if ((ej.ttl -= dt) <= 0) { ejected.splice(i, 1); continue; }
      let consumed = false;
      for (const v of viruses) {
        if (dist2(ej.x, ej.y, v.x, v.y) < 48 * 48) {
          v.fed++;
          consumed = true;
          if (v.fed >= 5) {
            v.fed = 0;
            const ang = Math.atan2(ej.vy, ej.vx);
            spawnVirus(v.x + Math.cos(ang) * 48, v.y + Math.sin(ang) * 48, Math.cos(ang) * 440, Math.sin(ang) * 440);
            g.fx('shoot');
          }
          break;
        }
      }
      if (consumed) { ejected.splice(i, 1); continue; }
    }

    // Update Viruses
    for (const v of viruses) {
      v.x = clamp(v.x + v.vx * dt, 50, WORLD - 50);
      v.y = clamp(v.y + v.vy * dt, 50, WORLD - 50);
      v.vx *= Math.pow(0.08, dt); v.vy *= Math.pow(0.08, dt);
    }

    // Update AI Bots
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i];
      const br = massToR(b.mass), spd = massToSpd(b.mass) * 0.9;
      let goalX = null, goalY = null, threat = false;
      // Flee bigger predators or chase smaller prey
      const allTargets = [...pCells, ...bots];
      let bestDist = 420 * 420;
      for (const t of allTargets) {
        if (t === b) continue;
        const dd = dist2(b.x, b.y, t.x, t.y);
        if (dd < bestDist) {
          if (t.mass > b.mass * 1.18) {
            threat = true; bestDist = dd; goalX = b.x - (t.x - b.x); goalY = b.y - (t.y - b.y);
          } else if (!threat && b.mass > t.mass * 1.22) {
            bestDist = dd; goalX = t.x; goalY = t.y;
          }
        }
      }
      if (goalX === null) {
        // Seek nearest pellet
        let pd = 360 * 360;
        for (let k = 0; k < pellets.length; k += 3) {
          const pl = pellets[k];
          const dd = dist2(b.x, b.y, pl.x, pl.y);
          if (dd < pd) { pd = dd; goalX = pl.x; goalY = pl.y; }
        }
      }
      // Avoid Viruses when giant!
      if (b.mass > 120) {
        for (const v of viruses) {
          if (dist2(b.x, b.y, v.x, v.y) < (br + 75) * (br + 75)) {
            goalX = b.x + (b.x - v.x) * 2; goalY = b.y + (b.y - v.y) * 2;
          }
        }
      }
      if (goalX !== null) b.ang += angleDiff(b.ang, Math.atan2(goalY - b.y, goalX - b.x)) * clamp(dt * 6, 0, 1);
      b.x = clamp(b.x + Math.cos(b.ang) * spd * dt, 30, WORLD - 30);
      b.y = clamp(b.y + Math.sin(b.ang) * spd * dt, 30, WORLD - 30);
      if (b.mass > 140) b.mass -= b.mass * 0.002 * dt;
    }

    // Eating Pellets & Ejected Mass
    const eaters = [...pCells, ...bots];
    for (const cell of eaters) {
      const r = massToR(cell.mass);
      const r2 = r * r;
      for (let i = pellets.length - 1; i >= 0; i--) {
        if (dist2(cell.x, cell.y, pellets[i].x, pellets[i].y) < r2) {
          cell.mass += 1.4;
          pellets.splice(i, 1);
          if (pCells.includes(cell)) g.note?.(70 + (Math.floor(cell.mass) % 10), 0.03, 'sine', 0.05);
        }
      }
      for (let i = ejected.length - 1; i >= 0; i--) {
        const ej = ejected[i];
        if (ej.ttl > 13.5 && pCells.includes(cell) && ej.owner === 'player') continue;
        if (dist2(cell.x, cell.y, ej.x, ej.y) < r2) {
          cell.mass += ej.mass;
          ejected.splice(i, 1);
        }
      }
    }

    // Virus Pops (Player & AI)
    for (let vi = viruses.length - 1; vi >= 0; vi--) {
      const v = viruses[vi];
      let popped = false;
      for (let pi = 0; pi < pCells.length; pi++) {
        const c1 = pCells[pi];
        if (c1.mass >= 125 && dist2(c1.x, c1.y, v.x, v.y) < massToR(c1.mass) * massToR(c1.mass)) {
          popPlayerCell(pi);
          viruses.splice(vi, 1);
          popped = true; break;
        }
      }
      if (popped) continue;
      for (const b of bots) {
        if (b.mass >= 125 && dist2(b.x, b.y, v.x, v.y) < massToR(b.mass) * massToR(b.mass)) {
          b.mass *= 0.45;
          viruses.splice(vi, 1);
          if (dist2(b.x, b.y, camX, camY) < 600 * 600) {
            g.fx('boom');
            if (!m1) { m1 = true; g.medal(1); }
          }
          break;
        }
      }
    }

    // Cell-vs-Cell Engulfing (Player vs Bots, Bots vs Bots)
    for (let bi = bots.length - 1; bi >= 0; bi--) {
      const b = bots[bi];
      const br = massToR(b.mass);
      let botDead = false;
      for (let pi = pCells.length - 1; pi >= 0; pi--) {
        const pc = pCells[pi];
        const pr = massToR(pc.mass);
        const d = Math.hypot(pc.x - b.x, pc.y - b.y);
        if (pc.mass >= b.mass * 1.18 && d < pr - br * 0.28) {
          pc.mass += b.mass * 0.85;
          eatenRivals++;
          botDead = true;
          const sx = 480 + (b.x - camX) * zoom, sy = 270 + (b.y - camY) * zoom;
          g.fx('clear');
          g.hitstop?.(0.04);
          g.flash?.('#38bdf8', 0.16);
          g.ring?.(sx, sy, b.col, Math.max(48, pr * zoom * 1.4));
          g.chord?.([64, 68, 71, 76], 0.22, 'triangle', 0.2);
          g.burst(sx, sy, b.col, 22);
          g.popup(sx, sy, 'ENGULFED ' + b.name + '!', '#fde047');
          if (!m1 && eatenRivals >= 3) { m1 = true; g.medal(1); }
          break;
        } else if (b.mass >= pc.mass * 1.18 && d < br - pr * 0.28) {
          b.mass += pc.mass * 0.85;
          pCells.splice(pi, 1);
          g.fx('hit');
          g.flash?.('#ef4444', 0.24);
          g.shake(7);
        }
      }
      if (botDead) { bots.splice(bi, 1); spawnBot(Math.floor(gameRoll() * 14)); }
    }
    // Bot vs Bot
    for (let i = bots.length - 1; i >= 0; i--) {
      for (let j = i - 1; j >= 0; j--) {
        const a = bots[i], b = bots[j];
        if (!a || !b) continue;
        const ra = massToR(a.mass), rb = massToR(b.mass);
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (a.mass >= b.mass * 1.2 && d < ra - rb * 0.3) {
          a.mass += b.mass * 0.8; bots.splice(j, 1); spawnBot(j); i--;
        } else if (b.mass >= a.mass * 1.2 && d < rb - ra * 0.3) {
          b.mass += a.mass * 0.8; bots.splice(i, 1); spawnBot(i); break;
        }
      }
    }

    if (pCells.length === 0) {
      ended = true;
      g.over('Engulfed in the Arena!', `Peak Mass ${Math.round(peakMass)} · ${eatenRivals} rivals eaten`);
      return;
    }

    // Camera centroid & dynamic zoom!
    let sumX = 0, sumY = 0, totalMass = 0;
    for (const pc of pCells) { sumX += pc.x * pc.mass; sumY += pc.y * pc.mass; totalMass += pc.mass; }
    camX = lerp(camX, sumX / totalMass, clamp(dt * 8, 0, 1));
    camY = lerp(camY, sumY / totalMass, clamp(dt * 8, 0, 1));
    const targetZoom = clamp(Math.pow(42 / massToR(totalMass), 0.44), 0.35, 1.15);
    zoom = lerp(zoom, targetZoom, clamp(dt * 3.5, 0, 1));

    peakMass = Math.max(peakMass, totalMass);
    score = Math.round(peakMass * 3 + eatenRivals * 150);
    g.score(score);

    const rank = 1 + bots.filter(b => b.mass > totalMass).length;
    if (!m0 && totalMass >= 200) { m0 = true; g.medal(0); }
    if (!m2 && rank === 1 && totalMass >= 700) { m2 = true; g.medal(2); }
  }

  function drawVirus(x, y) {
    c.save(); c.translate(x, y); c.rotate(elapsed * 0.25);
    c.fillStyle = 'rgba(34,197,94,0.84)'; c.strokeStyle = '#15803d'; c.lineWidth = 3;
    c.beginPath();
    const spikes = 20;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * TAU;
      const r = i % 2 === 0 ? 48 : 39;
      if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(187,247,208,0.22)'; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill();
    c.restore();
  }

  function draw() {
    // Crisp Dark Lab Petri Grid
    c.fillStyle = '#0b1120'; c.fillRect(0, 0, 960, 540);
    c.save();
    c.translate(480, 270); c.scale(zoom, zoom); c.translate(-camX, -camY);

    // Arena floor & grid lines
    c.fillStyle = '#0f172a'; c.fillRect(0, 0, WORLD, WORLD);
    const step = 64;
    const gx0 = Math.max(0, Math.floor((camX - 520 / zoom) / step) * step);
    const gx1 = Math.min(WORLD, camX + 520 / zoom);
    const gy0 = Math.max(0, Math.floor((camY - 300 / zoom) / step) * step);
    const gy1 = Math.min(WORLD, camY + 300 / zoom);
    c.strokeStyle = 'rgba(148,163,184,0.12)'; c.lineWidth = 1.5;
    c.beginPath();
    for (let x = gx0; x <= gx1; x += step) { c.moveTo(x, gy0); c.lineTo(x, gy1); }
    for (let y = gy0; y <= gy1; y += step) { c.moveTo(gx0, y); c.lineTo(gx1, y); }
    c.stroke();
    c.strokeStyle = '#38bdf8'; c.lineWidth = 6; c.strokeRect(0, 0, WORLD, WORLD);

    // Nutrient Pellets & Ejected Mass
    for (const pl of pellets) {
      if (Math.abs(pl.x - camX) > 520 / zoom || Math.abs(pl.y - camY) > 310 / zoom) continue;
      c.fillStyle = pl.col; c.beginPath(); c.arc(pl.x, pl.y, pl.r, 0, TAU); c.fill();
    }
    for (const ej of ejected) {
      c.fillStyle = ej.col; c.beginPath(); c.arc(ej.x, ej.y, 13, 0, TAU); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    }

    // Determine #1 Leader Cell for Gold Crown!
    const playerTot = pCells.reduce((s, pc) => s + pc.mass, 0);
    const topBot = bots.reduce((best, b) => (!best || b.mass > best.mass) ? b : best, null);
    const leaderId = (!topBot || playerTot >= topBot.mass) ? pCells[0]?.id : topBot.id;

    // Cells sorted smallest -> largest with organic soft-body wobble & distinct skins!
    const allCells = [
      ...bots.map(b => ({ ...b, isPlayer: false })),
      ...pCells.map(pc => ({ ...pc, name: 'YOU', isPlayer: true }))
    ].sort((a, b) => a.mass - b.mass);

    for (const cell of allCells) {
      const r = massToR(cell.mass);
      if (Math.abs(cell.x - camX) > 540 / zoom + r || Math.abs(cell.y - camY) > 330 / zoom + r) continue;
      // Soft organic membrane contour
      const pts = 24;
      c.beginPath();
      for (let k = 0; k < pts; k++) {
        const a = (k / pts) * TAU;
        const wob = 1 + Math.sin(a * 4 + elapsed * 4 + cell.id) * 0.025 + Math.cos(a * 6 - elapsed * 3) * 0.015;
        const vx = cell.x + Math.cos(a) * r * wob, vy = cell.y + Math.sin(a) * r * wob;
        if (k === 0) c.moveTo(vx, vy); else c.lineTo(vx, vy);
      }
      c.closePath();
      c.fillStyle = cell.col; c.fill();
      c.strokeStyle = cell.isPlayer ? '#e0f2fe' : 'rgba(255,255,255,0.48)';
      c.lineWidth = Math.max(3, r * 0.08); c.stroke();
      // Signature interior skin pattern
      const skinKind = cell.isPlayer ? 0 : (cell.id % 3) + 1;
      c.save(); c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = Math.max(2, r * 0.05);
      if (skinKind === 0) {
        c.beginPath(); c.arc(cell.x, cell.y, r * 0.68, elapsed, elapsed + 4.4); c.stroke();
      } else if (skinKind === 1) {
        c.beginPath(); c.arc(cell.x, cell.y, r * 0.52, 0, TAU); c.stroke();
      } else if (skinKind === 2) {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU + elapsed * 0.6;
          c.beginPath(); c.arc(cell.x + Math.cos(a) * r * 0.48, cell.y + Math.sin(a) * r * 0.48, r * 0.14, 0, TAU); c.stroke();
        }
      }
      c.restore();
      // Glossy translucent membrane highlight
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath(); c.ellipse(cell.x - r * 0.28, cell.y - r * 0.3, r * 0.32, r * 0.16, -0.6, 0, TAU); c.fill();
      if (cell.id === leaderId) drawCrown(c, cell.x, cell.y - r - 14, clamp(r / 36, 0.9, 1.8));
      txt(c, cell.name, cell.x, cell.y - (r > 26 ? 6 : 0), Math.max(12, Math.round(r * 0.36)), '#fff', 'center', 900);
      if (r > 26) txt(c, String(Math.round(cell.mass)), cell.x, cell.y + r * 0.34, Math.max(10, Math.round(r * 0.25)), '#e2e8f0', 'center', 700);
    }

    // Spiky Green Viruses drawn ABOVE small cells (so small cells hide under them!)
    for (const v of viruses) {
      if (Math.abs(v.x - camX) > 540 / zoom + 60 || Math.abs(v.y - camY) > 330 / zoom + 60) continue;
      drawVirus(v.x, v.y);
    }
    c.restore();

    // === LIVE HUD ===
    const totalMass = pCells.reduce((s, pc) => s + pc.mass, 0);
    const board = [
      { name: 'YOU', mass: totalMass, me: true },
      ...bots.map(b => ({ name: b.name, mass: b.mass, me: false }))
    ].sort((a, b) => b.mass - a.mass);
    const myRank = board.findIndex(r => r.me) + 1;

    hud.pill(16, 16, 134, 30, `MASS ${Math.round(totalMass)}`, '#06b6d4');
    hud.pill(158, 16, 108, 30, `RANK #${myRank}`, myRank === 1 ? '#facc15' : '#94a3b8');

    // Top-8 Leaderboard (top-right)
    hud.panel(784, 14, 162, 198, 12);
    txt(c, 'LEADERBOARD', 865, 30, 12, '#38bdf8', 'center', 800);
    for (let i = 0; i < Math.min(8, board.length); i++) {
      const row = board[i], y = 50 + i * 20;
      txt(c, `${i + 1}. ${row.name}`, 796, y, 12, row.me ? '#fde047' : '#e2e8f0', 'left', row.me ? 900 : 600);
      txt(c, String(Math.round(row.mass)), 936, y, 12, row.me ? '#fde047' : '#94a3b8', 'right', 700);
    }

    // Lab Minimap (bottom-left)
    const mm = 96, mx = 16, my = 428;
    rr(c, mx, my, mm, mm, 8, 'rgba(8,13,26,0.82)', 'rgba(56,189,248,0.4)', 1.4);
    for (const v of viruses) {
      c.fillStyle = '#22c55e88'; c.fillRect(mx + (v.x / WORLD) * mm - 1.5, my + (v.y / WORLD) * mm - 1.5, 3, 3);
    }
    const leader = bots.reduce((best, b) => (!best || b.mass > best.mass) ? b : best, null);
    if (leader) {
      c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(mx + (leader.x / WORLD) * mm, my + (leader.y / WORLD) * mm, 3.2, 0, TAU); c.fill();
    }
    c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(mx + (camX / WORLD) * mm, my + (camY / WORLD) * mm, 4, 0, TAU); c.fill();

    // Action Buttons (bottom-right)
    hud.button(738, 484, 102, 40, 'SPLIT [Spc]', false, '#06b6d4');
    hud.button(848, 484, 98, 40, 'EJECT [W]', false, '#a78bfa');
  }

  return {
    update, draw,
    key(code) {
      if (code === 'Space') splitPlayer();
      else if (code === 'KeyW' || code === 'KeyE') ejectMass();
    },
    pointer(type, x, y, button) {
      aimX = x; aimY = y;
      if (type === 'move') ptrActive = true;
      else if (type === 'down') {
        ptrActive = true;
        if (button === 2) { ejectMass(); return; }
        if (hud.hitRect(x, y, 738, 484, 102, 40)) { splitPlayer(); return; }
        if (hud.hitRect(x, y, 848, 484, 98, 40)) { ejectMass(); return; }
      }
    }
  };
}

registerGame({
  id: 'agar',
  title: 'Cell Arena',
  cat: 'Arcade',
  counterpart: 'Agar.io',
  create: createAgar,
  description: 'Absorb nutrient pellets and engulf smaller rival cells across a smoothly zooming lab grid! Press Space to split-launch captures, W to eject mass & shoot spiky Viruses.',
  guide: 'Mouse / Arrows|Steer Cell,Space|Split-Launch,W / Right-Click|Eject Mass,Tap SPLIT or EJECT buttons on touch',
  modes: ['Classic FFA', 'Virus Chaos'],
  modeDetails: [
    'Classic lab petri arena against 14 smart AI cells — split-hunt prey, dodge green Viruses, and claim #1!',
    'Double the spiky green Viruses! Feed 5 mass pellets into a Virus to fire a giant-popping cannonball!'
  ],
  mastery: [
    'Wait until a rival is just under half your mass, aim directly at them, and press Space to split-launch half your cell straight over them!',
    'Reach 200 total cell mass',
    'Engulf 3 rival cells (or pop a giant rival with a Virus)',
    'Reach #1 on the Leaderboard with 700+ mass'
  ],
  playTips: 'Small cells can shelter right underneath spiky green Viruses! Once you exceed 125 mass, stay wide of Viruses or shoot 5 W-pellets into one to launch a brand-new Virus into a rival leader.',
  aliases: 'agar agario cell arena petri dish blob split virus mass multiplayer io game',
  soundBank: 4,
  controller: ['Space', 'KeyW'],
  cover(h) {
    const { c, line, dot, sky, glow, place, sparkle, random, float, txt } = h;
    sky('#0a1020', '#0f172a', '#0c162b');
    for (let x = -40; x < 640; x += 38) line(x, 0, x, 320, '#94a3b81f', 1.2);
    for (let y = 0; y < 320; y += 38) line(-60, y, 660, y, '#94a3b81f', 1.2);
    // Colorful nutrient pellets
    const cols = ['#f43f5e', '#facc15', '#4ade80', '#38bdf8', '#e879f9', '#fb923c'];
    for (let i = 0; i < 36; i++) dot(random(20, 580), random(20, 300), random(4, 7), cols[i % cols.length]);
    // Spiky Green Virus (top-right)
    place(496, 86 + float * 3, 1.05, 0, () => {
      glow(0, 0, 58, '#22c55e66');
      c.fillStyle = '#22c55ecc'; c.strokeStyle = '#15803d'; c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU, r = i % 2 ? 34 : 44;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath(); c.fill(); c.stroke();
    });
    // Smaller Fleeing Rival Cells
    place(442, 212 - float * 4, 1, 0, () => {
      dot(0, 0, 38, '#f43f5e'); c.strokeStyle = '#fda4af'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.stroke();
      txt(c, 'APEX', 0, 2, 16, '#fff', 'center', 900);
    });
    place(108, 92 + float * 4, 1, 0, () => {
      dot(0, 0, 34, '#a855f7'); c.strokeStyle = '#d8b4fe'; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.stroke();
      txt(c, 'NOVA', 0, 2, 14, '#fff', 'center', 900);
    });
    // Giant Glowing Cyan Player Cell splitting forward!
    place(244, 174 + float * 4, 1, 0, () => {
      glow(0, 0, 108, '#06b6d466');
      dot(0, 0, 74, '#06b6d4');
      c.strokeStyle = '#e0f2fe'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.stroke();
      dot(-22, -24, 16, '#ffffff38');
      txt(c, 'YOU', 0, -6, 26, '#fff', 'center', 900);
      txt(c, '420', 0, 22, 16, '#cffafe', 'center', 800);
    });
    sparkle(360, 174, 14, '#7dd3fc');
  }
});

// ============================================================================
// 9. GLOW WORM (Counterpart: Slither.io)
// ============================================================================
function createSlither(g) {
  const c = g.ctx, hud = hudKit(c);
  const hyperBoost = g.mode === 1;
  const ARENA_R = 1520;

  const SKINS = [
    ['#38bdf8', '#818cf8', '#22d3ee'],
    ['#f43f5e', '#fb923c', '#facc15'],
    ['#4ade80', '#10b981', '#a3e635'],
    ['#e879f9', '#a855f7', '#f472b6'],
    ['#facc15', '#f59e0b', '#fef08a'],
    ['#2dd4bf', '#06b6d4', '#67e8f9'],
    ['#fb7185', '#e11d48', '#fda4af']
  ];
  const NAMES = ['VIPER', 'NEON', 'COBRA', 'GLOW', 'PULSE', 'PYTHON', 'LUMEN', 'FANG', 'SOLAR', 'COMET', 'HYDRA', 'ORION', 'RAY', 'SPARK'];

  const orbs = [], bots = [];
  let elapsed = 0, kills = 0, score = 0, ended = false;
  let camX = 0, camY = 0, zoom = 0.92;
  let aimX = 480, aimY = 270, ptrDown = false, ptrSteer = false;
  let m0 = false, m1 = false, m2 = false;

  function makeWorm(name, x, y, mass, skin, isPlayer = false) {
    const ang = rand(0, TAU);
    const path = [];
    for (let i = 0; i < 65; i++) path.push({ x: x - Math.cos(ang) * i * 6, y: y - Math.sin(ang) * i * 6 });
    return {
      name, x, y, ang, mass, skin, isPlayer,
      boost: false, dropAcc: 0, path, segs: [], alive: true, aiT: 0
    };
  }

  let player = makeWorm('YOU', 0, 0, 26, SKINS[0], true);

  function spawnOrb(x, y, val = 1, col = null) {
    if (x === undefined) {
      const a = rand(0, TAU), r = Math.sqrt(gameRoll()) * (ARENA_R - 70);
      x = Math.cos(a) * r; y = Math.sin(a) * r;
    }
    orbs.push({
      x, y, val, r: val >= 4 ? 9.5 : val >= 2 ? 6.8 : 4.8,
      col: col || pick(['#38bdf8', '#f43f5e', '#facc15', '#4ade80', '#e879f9', '#fb923c']),
      bob: rand(0, TAU)
    });
  }

  function spawnBot(i) {
    const a = rand(0, TAU), r = rand(260, ARENA_R - 220);
    bots.push(makeWorm(NAMES[i % NAMES.length], Math.cos(a) * r, Math.sin(a) * r, rand(22, i < 3 ? 95 : 54), SKINS[(i + 1) % SKINS.length], false));
  }

  for (let i = 0; i < 340; i++) spawnOrb();
  for (let i = 0; i < 14; i++) spawnBot(i);

  function wormRadius(w) { return clamp(10 + Math.sqrt(w.mass) * 0.72, 11, 24); }
  function wormSegCount(w) { return clamp(Math.floor(w.mass * 0.72), 12, 130); }

  function stepWorm(w, dt, targetAng, wantBoost) {
    const canBoost = wantBoost && w.mass > 18;
    w.boost = canBoost;
    const baseSpd = 175;
    const spd = canBoost ? baseSpd * (hyperBoost ? 2.22 : 1.88) : baseSpd;
    const turnRate = canBoost ? 4.8 : 3.9;
    w.ang += clamp(angleDiff(w.ang, targetAng), -turnRate * dt, turnRate * dt);
    w.x += Math.cos(w.ang) * spd * dt;
    w.y += Math.sin(w.ang) * spd * dt;

    // Shed glowing trail orbs when turbo boosting!
    if (canBoost) {
      const drain = (hyperBoost ? 3.2 : 5.2) * dt;
      w.mass = Math.max(16, w.mass - drain);
      w.dropAcc += drain;
      if (w.dropAcc >= 1.5 && w.segs.length) {
        w.dropAcc = 0;
        const tail = w.segs[w.segs.length - 1];
        spawnOrb(tail.x + rand(-5, 5), tail.y + rand(-5, 5), 1.5, w.skin[0]);
      }
    }

    // Push head to dense arc-length spine path
    const head = w.path[0];
    if (!head || dist2(w.x, w.y, head.x, head.y) >= 25) {
      w.path.unshift({ x: w.x, y: w.y });
    } else {
      head.x = w.x; head.y = w.y;
    }

    // Reconstruct exact evenly-spaced body segments along path (non-mutating cursor!)
    const segCount = wormSegCount(w);
    const r = wormRadius(w);
    const space = r * 0.86;
    const segs = [{ x: w.x, y: w.y }];
    let acc = 0, pi = 0;
    let ax = w.path[0].x, ay = w.path[0].y;
    while (segs.length < segCount && pi < w.path.length - 1) {
      const b = w.path[pi + 1];
      const segLen = Math.hypot(b.x - ax, b.y - ay);
      if (segLen < 0.01) { pi++; ax = b.x; ay = b.y; continue; }
      if (acc + segLen >= space) {
        const need = space - acc;
        const t = need / segLen;
        ax = lerp(ax, b.x, t);
        ay = lerp(ay, b.y, t);
        segs.push({ x: ax, y: ay });
        acc = 0;
      } else {
        acc += segLen;
        pi++;
        ax = b.x; ay = b.y;
      }
    }
    // Trim excess spine tail beyond last sampled segment
    if (w.path.length > pi + 24) w.path.length = pi + 24;
    w.segs = segs;
  }

  function explodeWorm(w, killerIsPlayer = false) {
    w.alive = false;
    // Burst into rich glowing feast orb trail along entire spine!
    for (let i = 0; i < w.segs.length; i += 2) {
      const s = w.segs[i];
      spawnOrb(s.x + rand(-10, 10), s.y + rand(-10, 10), 4.5, w.skin[i % w.skin.length]);
    }
    if (killerIsPlayer) {
      kills++;
      g.fx('clear');
      g.hitstop?.(0.04);
      g.flash?.('#fde047', 0.18);
      g.shake(8);
      g.chord?.([67, 71, 74, 79], 0.28, 'triangle', 0.24);
      const sx = 480 + (w.x - camX) * zoom, sy = 270 + (w.y - camY) * zoom;
      g.ring?.(sx, sy, w.skin[0], 110);
      g.burst(sx, sy, w.skin[0], 30);
      g.popup(clamp(sx, 120, 840), clamp(sy, 90, 460), 'CUTOFF ' + w.name + '! +200', '#fde047');
      if (!m1 && kills >= 3) { m1 = true; g.medal(1); }
    }
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;
    while (orbs.length < 320) spawnOrb();

    // Player Steering (Mouse/Touch OR Smooth Keyboard!)
    let pTarget = player.ang;
    const turnK = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
    const vertK = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
    if (turnK !== 0 || vertK !== 0) {
      ptrSteer = false;
      pTarget = Math.atan2(vertK, turnK);
    } else if (ptrSteer) {
      const wx = camX + (aimX - 480) / zoom, wy = camY + (aimY - 270) / zoom;
      if (dist2(wx, wy, player.x, player.y) > 100) pTarget = Math.atan2(wy - player.y, wx - player.x);
    }
    const wantBoost = g.down('Space') || g.down('ShiftLeft') || g.down('ShiftRight') || ptrDown;
    stepWorm(player, dt, pTarget, wantBoost);

    // AI Bot Steering
    const allWorms = [player, ...bots];
    for (const b of bots) {
      let target = b.ang, boost = false;
      // Avoid boundary wall strongly!
      const distCenter = Math.hypot(b.x, b.y);
      if (distCenter > ARENA_R - 170) {
        target = Math.atan2(-b.y, -b.x);
      } else {
        // Check immediate collision danger ahead from any other worm
        let danger = false;
        const lookX = b.x + Math.cos(b.ang) * 95, lookY = b.y + Math.sin(b.ang) * 95;
        for (const o of allWorms) {
          if (o === b || !o.alive) continue;
          for (let k = 0; k < o.segs.length; k += 2) {
            if (dist2(lookX, lookY, o.segs[k].x, o.segs[k].y) < 95 * 95) {
              target = Math.atan2(b.y - o.segs[k].y, b.x - o.segs[k].x);
              danger = true; break;
            }
          }
          if (danger) break;
        }
        if (!danger) {
          // Forage highest-value nearby orb (loves death feast trails!)
          let bestVal = 0, gx = null, gy = null;
          for (let k = 0; k < orbs.length; k += 2) {
            const ob = orbs[k];
            const dd = dist2(b.x, b.y, ob.x, ob.y);
            if (dd < 340 * 340) {
              const prio = ob.val * 80000 / (dd + 4000);
              if (prio > bestVal) { bestVal = prio; gx = ob.x; gy = ob.y; }
            }
          }
          if (gx !== null) {
            target = Math.atan2(gy - b.y, gx - b.x);
            if (bestVal > 12 && b.mass > 35) boost = true;
          }
        }
      }
      stepWorm(b, dt, target, boost);
    }

    // Collect Orbs (with smooth magnetic suction near head!)
    for (const w of allWorms) {
      const hr = wormRadius(w);
      const pullR2 = (hr + 38) * (hr + 38);
      const eatR2 = (hr + 12) * (hr + 12);
      for (let i = orbs.length - 1; i >= 0; i--) {
        const ob = orbs[i];
        const dd = dist2(w.x, w.y, ob.x, ob.y);
        if (dd < eatR2) {
          w.mass += ob.val * 0.85;
          orbs.splice(i, 1);
          if (w.isPlayer) g.note?.(68 + (Math.floor(w.mass) % 12), 0.035, 'sine', 0.06);
        } else if (dd < pullR2) {
          ob.x = lerp(ob.x, w.x, clamp(dt * 12, 0, 1));
          ob.y = lerp(ob.y, w.y, clamp(dt * 12, 0, 1));
        }
      }
    }

    // Boundary & Head-to-Other-Body Collisions!
    for (let wi = 0; wi < allWorms.length; wi++) {
      const w = allWorms[wi];
      if (!w.alive) continue;
      const hr = wormRadius(w);
      if (Math.hypot(w.x, w.y) > ARENA_R - hr * 0.6) {
        if (w.isPlayer) {
          ended = true;
          g.fx('boom'); g.shake(10);
          g.over('Arena Wall Impact!', `Length ${Math.round(player.mass)} · ${kills} cutoffs`);
          return;
        } else {
          explodeWorm(w, false);
          continue;
        }
      }
      for (let oi = 0; oi < allWorms.length; oi++) {
        if (wi === oi) continue;
        const o = allWorms[oi];
        if (!o.alive) continue;
        const or = wormRadius(o);
        const hitR2 = (hr + or * 0.78) * (hr + or * 0.78);
        for (let s = 0; s < o.segs.length; s++) {
          if (dist2(w.x, w.y, o.segs[s].x, o.segs[s].y) < hitR2) {
            if (w.isPlayer) {
              ended = true;
              g.fx('boom'); g.shake(11);
              g.over('Crashed into ' + o.name + '!', `Length ${Math.round(player.mass)} · ${kills} cutoffs`);
              return;
            } else {
              explodeWorm(w, o.isPlayer);
              break;
            }
          }
        }
        if (!w.alive) break;
      }
    }

    // Respawn dead bots
    for (let i = bots.length - 1; i >= 0; i--) {
      if (!bots[i].alive) { bots.splice(i, 1); spawnBot(Math.floor(gameRoll() * 14)); }
    }

    // Smooth camera & zoom
    camX = lerp(camX, player.x, clamp(dt * 9, 0, 1));
    camY = lerp(camY, player.y, clamp(dt * 9, 0, 1));
    zoom = lerp(zoom, clamp(0.98 - Math.sqrt(player.mass) * 0.022, 0.56, 0.96), clamp(dt * 2.5, 0, 1));

    const length = Math.round(player.mass);
    score = Math.max(score, length * 10 + kills * 200);
    g.score(score);

    const rank = 1 + bots.filter(b => b.mass > player.mass).length;
    if (!m0 && length >= 60) { m0 = true; g.medal(0); }
    if (!m2 && rank === 1 && length >= 180) { m2 = true; g.medal(2); }
  }

  function drawWorm(w, isLeader = false) {
    const r = wormRadius(w);
    // Draw from tail to head so overlapping scales stack naturally
    for (let i = w.segs.length - 1; i >= 0; i--) {
      const s = w.segs[i];
      if (Math.abs(s.x - camX) > 540 / zoom + r || Math.abs(s.y - camY) > 320 / zoom + r) continue;
      const taper = i > w.segs.length - 6 ? (w.segs.length - i) / 6 : 1;
      const sr = Math.max(4, r * (0.65 + 0.35 * taper));
      const segCol = w.skin[Math.floor(i / 2) % w.skin.length];
      if (w.boost && i % 2 === 0) {
        c.fillStyle = 'rgba(255,255,255,0.3)';
        c.beginPath(); c.arc(s.x, s.y, sr * 1.55, 0, TAU); c.fill();
      } else if (i % 3 === 0) {
        c.fillStyle = segCol + '28';
        c.beginPath(); c.arc(s.x, s.y, sr * 1.38, 0, TAU); c.fill();
      }
      c.fillStyle = segCol;
      c.beginPath(); c.arc(s.x, s.y, sr, 0, TAU); c.fill();
      // Subtle iridescent dorsal scale ring
      if (i % 2 === 0) {
        c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(s.x, s.y, sr * 0.65, 0, TAU); c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,0.24)';
      c.beginPath(); c.arc(s.x - sr * 0.25, s.y - sr * 0.25, sr * 0.32, 0, TAU); c.fill();
    }
    // Expressive Dual Eyes on Head looking along heading!
    const ex = w.x + Math.cos(w.ang) * (r * 0.38), ey = w.y + Math.sin(w.ang) * (r * 0.38);
    const px = -Math.sin(w.ang) * (r * 0.44), py = Math.cos(w.ang) * (r * 0.44);
    for (const side of [-1, 1]) {
      const x = ex + px * side, y = ey + py * side;
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.36, 0, TAU); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(x + Math.cos(w.ang) * r * 0.14, y + Math.sin(w.ang) * r * 0.14, r * 0.19, 0, TAU); c.fill();
    }
    if (isLeader) drawCrown(c, w.x, w.y - r - 18, 1.05);
    if (!w.isPlayer && Math.abs(w.x - camX) < 520 / zoom && Math.abs(w.y - camY) < 310 / zoom) {
      txt(c, w.name, w.x, w.y - r - (isLeader ? 30 : 12), 12, '#cbd5e1', 'center', 700);
    }
  }

  function draw() {
    // Deep Obsidian Hex-Grid Arena!
    c.fillStyle = '#070b14'; c.fillRect(0, 0, 960, 540);
    c.save();
    c.translate(480, 270); c.scale(zoom, zoom); c.translate(-camX, -camY);

    // Hex-grid pattern in visible bounds
    const hexR = 46, dx = hexR * 1.5, dy = hexR * Math.sqrt(3);
    const c0 = Math.floor((camX - 540 / zoom) / dx) - 1, c1 = Math.ceil((camX + 540 / zoom) / dx) + 1;
    const r0 = Math.floor((camY - 320 / zoom) / dy) - 1, r1 = Math.ceil((camY + 320 / zoom) / dy) + 1;
    c.strokeStyle = 'rgba(56,189,248,0.09)'; c.lineWidth = 1.5;
    c.beginPath();
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        const hx = col * dx, hy = row * dy + (col & 1 ? dy * 0.5 : 0);
        if (hx * hx + hy * hy > (ARENA_R + 70) * (ARENA_R + 70)) continue;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          const vx = hx + Math.cos(a) * (hexR - 4), vy = hy + Math.sin(a) * (hexR - 4);
          if (k === 0) c.moveTo(vx, vy); else c.lineTo(vx, vy);
        }
        c.closePath();
      }
    }
    c.stroke();

    // Pulsing Crimson Energy Boundary Wall
    c.strokeStyle = '#ef4444'; c.lineWidth = 12;
    c.beginPath(); c.arc(0, 0, ARENA_R, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(239,68,68,0.25)'; c.lineWidth = 34; c.stroke();

    // Glowing Energy & Feast Orbs
    for (const ob of orbs) {
      if (Math.abs(ob.x - camX) > 520 / zoom || Math.abs(ob.y - camY) > 310 / zoom) continue;
      const pulse = 1 + Math.sin(elapsed * 6 + ob.bob) * 0.16;
      c.fillStyle = ob.col + '44';
      c.beginPath(); c.arc(ob.x, ob.y, ob.r * 1.9 * pulse, 0, TAU); c.fill();
      c.fillStyle = ob.col;
      c.beginPath(); c.arc(ob.x, ob.y, ob.r * pulse, 0, TAU); c.fill();
      c.fillStyle = '#ffffffcc';
      c.beginPath(); c.arc(ob.x, ob.y, ob.r * 0.42, 0, TAU); c.fill();
    }

    // Determine #1 Leader Worm for Gold Crown
    const topW = [player, ...bots].reduce((best, w) => (!best || w.mass > best.mass) ? w : best, null);
    for (const b of bots) drawWorm(b, b === topW);
    drawWorm(player, player === topW);
    c.restore();

    if (player.boost) {
      c.save();
      c.strokeStyle = 'rgba(125,211,252,0.22)'; c.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + elapsed * 0.4;
        c.beginPath();
        c.moveTo(480 + Math.cos(a) * 320, 270 + Math.sin(a) * 210);
        c.lineTo(480 + Math.cos(a) * 460, 270 + Math.sin(a) * 280);
        c.stroke();
      }
      c.restore();
    }

    // === HUD ===
    const board = [
      { name: 'YOU', len: Math.round(player.mass), me: true },
      ...bots.map(b => ({ name: b.name, len: Math.round(b.mass), me: false }))
    ].sort((a, b) => b.len - a.len);
    const myRank = board.findIndex(r => r.me) + 1;

    hud.pill(16, 16, 134, 30, `LENGTH ${Math.round(player.mass)}`, '#38bdf8');
    hud.pill(158, 16, 114, 30, `CUTOFFS ${kills}`, '#facc15');
    hud.pill(280, 16, 98, 30, `RANK #${myRank}`, myRank === 1 ? '#facc15' : '#94a3b8');

    // Top-8 Leaderboard (top-right)
    hud.panel(784, 14, 162, 196, 12);
    txt(c, 'TOP WORMS', 865, 30, 12, '#38bdf8', 'center', 800);
    for (let i = 0; i < Math.min(8, board.length); i++) {
      const r = board[i], y = 49 + i * 20;
      txt(c, `${i + 1}. ${r.name}`, 796, y, 12, r.me ? '#fde047' : '#e2e8f0', 'left', r.me ? 900 : 600);
      txt(c, String(r.len), 936, y, 12, r.me ? '#fde047' : '#94a3b8', 'right', 700);
    }

    // Circular Radar Minimap (bottom-right)
    const mr = 46, mx = 898, my = 478;
    c.fillStyle = 'rgba(8,13,26,0.84)'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(239,68,68,0.6)'; c.lineWidth = 2; c.stroke();
    for (const b of bots) {
      c.fillStyle = b.mass > 110 ? '#facc15' : '#94a3b866';
      c.beginPath(); c.arc(mx + (b.x / ARENA_R) * (mr - 4), my + (b.y / ARENA_R) * (mr - 4), b.mass > 110 ? 2.6 : 1.7, 0, TAU); c.fill();
    }
    c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(mx + (player.x / ARENA_R) * (mr - 4), my + (player.y / ARENA_R) * (mr - 4), 3.6, 0, TAU); c.fill();

    // Boost indicator pill (bottom-left)
    hud.pill(16, 492, 178, 32, player.boost ? '⚡ TURBO BOOSTING!' : 'HOLD SPACE / CLICK: BOOST', player.boost ? '#fde047' : '#38bdf8');
  }

  return {
    update, draw,
    pointer(type, x, y) {
      aimX = x; aimY = y;
      ptrSteer = true;
      if (type === 'down') ptrDown = true;
      else if (type === 'up') ptrDown = false;
    }
  };
}

registerGame({
  id: 'slither',
  title: 'Glow Worm',
  cat: 'Arcade',
  counterpart: 'Slither.io',
  create: createSlither,
  description: 'Glide a luminous segmented neon worm across a massive hex-grid arena! Hold Boost to cut across rival worms so they explode into rich sparkling feast orb trails.',
  guide: 'Mouse / WASD|Steer Worm,Hold Space / Click|Turbo Boost',
  modes: ['Neon Arena', 'Hyper Boost'],
  modeDetails: [
    'Glide through the dark neon hex-grid, out-turn 14 rival AI worms, and feast on massive cutoff trails!',
    'Blistering 2.2× turbo speed with 40% lower boost drain for non-stop high-speed duels!'
  ],
  mastery: [
    'Your own tail never hurts you! Coil in circles to guard feast trails, and hold Boost only when slicing sharply across a rival head.',
    'Grow your glow worm to Length 60',
    'Eliminate 3 rival worms by cutting them off',
    'Reach #1 on the Leaderboard with Length 180+'
  ],
  playTips: 'Watch for giant rival worms clashing near the center — rush in as soon as one pops to devour its glowing feast trail, then coil tightly around yourself if rivals swarm you!',
  aliases: 'slither slitherio glow worm neon snake io arena boost cutoff orbs hex grid',
  soundBank: 8,
  controller: ['Space'],
  cover(h) {
    const { c, dot, sky, glow, sparkle, random, float, tilt } = h;
    sky('#060914', '#0b1124', '#090e1c');
    // Subtle dark hex grid
    c.strokeStyle = '#38bdf81c'; c.lineWidth = 1.4;
    for (let col = -1; col < 11; col++) {
      for (let row = -1; row < 6; row++) {
        const hx = col * 66, hy = row * 76 + (col & 1 ? 38 : 0);
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          if (k === 0) c.moveTo(hx + Math.cos(a) * 38, hy + Math.sin(a) * 38);
          else c.lineTo(hx + Math.cos(a) * 38, hy + Math.sin(a) * 38);
        }
        c.closePath(); c.stroke();
      }
    }
    // Exploding crimson rival feast orbs right side!
    const feastCols = ['#f43f5e', '#fb923c', '#facc15', '#e879f9'];
    for (let i = 0; i < 24; i++) {
      const fx = 345 + i * 9 + random(-18, 18), fy = 225 - Math.sin(i * 0.35) * 65 + random(-14, 14);
      const col = feastCols[i % feastCols.length];
      glow(fx, fy, 16, col + '77');
      dot(fx, fy, random(5, 9), col);
      dot(fx, fy, 2.5, '#ffffff');
    }
    // Glowing Cyan-Violet Segmented Player Worm coiling dramatically!
    const segs = 28;
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const wx = 85 + t * 245 + Math.sin(t * 5.2) * 36;
      const wy = 248 - t * 142 + Math.cos(t * 4.5 + tilt * 0.2) * 44 + float * 3;
      const r = 13 + (1 - t) * 11;
      const col = i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#818cf8' : '#22d3ee';
      if (i % 3 === 0) glow(wx, wy, r * 1.9, col + '55');
      dot(wx, wy, r, col);
      dot(wx - r * 0.25, wy - r * 0.25, r * 0.32, '#ffffff44');
      if (i === 0) {
        // Expressive Eyes on head!
        dot(wx + 8, wy - 7, 7, '#ffffff'); dot(wx + 10, wy - 8, 3.6, '#0f172a');
        dot(wx + 2, wy + 8, 7, '#ffffff'); dot(wx + 4, wy + 7, 3.6, '#0f172a');
      }
    }
    sparkle(360, 128, 14, '#fde047');
    sparkle(492, 164, 10, '#38bdf8');
  }
});

// ============================================================================
// 10. SINKHOLE CITY (Counterpart: Hole.io)
// ============================================================================
function createHole(g) {
  const c = g.ctx, hud = hudKit(c);
  const solo = g.mode === 1;
  const WORLD = 2000;
  const BLK = 500; // 4×4 city avenues
  const MATCH_TIME = 120;

  const TIERS = ['MANHOLE', 'POTHOLE', 'CRATER', 'CHASM', 'ABYSS', 'DEVOURER', 'LEVIATHAN'];

  const props = [], falling = [];
  let totalProps = 0, swallowedProps = 0, elapsed = 0, timeLeft = MATCH_TIME;
  let score = 0, ended = false, m0 = false, m1 = false, m2 = false;
  let camX = 750, camY = 750, zoom = 1.05;
  let aimX = 480, aimY = 270, ptrSteer = false;

  const holes = [{
    name: 'YOU', isPlayer: true, x: 750, y: 750, mass: 12, r: 22,
    col: '#38bdf8', alive: true, respT: 0, pulseT: 0, pulseCd: 0, ang: 0
  }];

  if (!solo) {
    const rivals = [
      ['VORTEX', '#f43f5e', 250, 250],
      ['CHOMP',  '#facc15', 1750, 250],
      ['CRATER', '#a855f7', 250, 1750],
      ['ABYSS',  '#4ade80', 1750, 1750]
    ];
    for (const [name, col, rx, ry] of rivals) {
      holes.push({ name, isPlayer: false, x: rx, y: ry, mass: 12, r: 22, col, alive: true, respT: 0, pulseT: 0, pulseCd: 0, ang: rand(0, TAU) });
    }
  }

  function addProp(kind, x, y, w, d, h, size, val, col, roof, tier) {
    props.push({
      kind, x, y, w, d, h, size, val, col, roof, tier,
      walk: kind === 'ped', ang: rand(0, TAU), dead: false
    });
    totalProps++;
  }

  // Generate vibrant 4×4 city blocks with avenues, parks, cars, trees, homes & skyscrapers!
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const bx = gx * BLK + 58, by = gy * BLK + 58, bw = BLK - 116, bh = BLK - 116;
      const isPark = (gx === 1 && gy === 1) || (gx === 2 && gy === 2);

      // Street items along block perimeter (cones, hydrants, pedestrians, lamps, parked cars)
      for (let k = 0; k < 4; k++) {
        const px = bx + rand(12, bw - 12), py = by - 14;
        if (k % 2 === 0) addProp('cone', px, py, 10, 10, 12, 10, 2, '#f97316', '#fde047', 1);
        else addProp('hydrant', px, by + bh + 14, 11, 11, 14, 11, 2.4, '#ef4444', '#fca5a5', 1);
      }
      for (let k = 0; k < 4; k++) {
        addProp('ped', bx + rand(15, bw - 15), by + (k < 2 ? -8 : bh + 8), 9, 9, 14, 10, 2.5, pick(['#38bdf8', '#f43f5e', '#facc15', '#4ade80']), '#fde68a', 1);
      }
      addProp('lamp', bx + 8, by + 8, 12, 12, 26, 17, 5, '#64748b', '#fef08a', 2);
      addProp('lamp', bx + bw - 8, by + bh - 8, 12, 12, 26, 17, 5, '#64748b', '#fef08a', 2);

      // Parked cars & trucks along avenues
      for (let k = 0; k < 2; k++) {
        const cx = bx + 65 + k * 210, cy = by - 36;
        const isBus = gameRoll() < 0.28;
        if (isBus) addProp('car', cx, cy, 56, 26, 24, 38, 24, '#f59e0b', '#fef08a', 4);
        else addProp('car', cx, cy, 38, 22, 16, 26, 11, pick(['#ef4444', '#3b82f6', '#eab308', '#10b981', '#e2e8f0']), '#93c5fd', 3);
      }

      if (isPark) {
        // Lush City Park with benches, bushes, trees & central fountain
        for (let t = 0; t < 7; t++) {
          addProp('tree', bx + rand(34, bw - 34), by + rand(34, bh - 34), 30, 30, 34, 27, 12, '#16a34a', '#4ade80', 3);
        }
        for (let b = 0; b < 5; b++) {
          addProp('bench', bx + rand(40, bw - 40), by + rand(40, bh - 40), 24, 12, 10, 17, 5, '#92400e', '#d97706', 2);
        }
        addProp('fountain', bx + bw / 2, by + bh / 2, 46, 46, 18, 38, 28, '#94a3b8', '#38bdf8', 4);
      } else {
        // City Buildings: mix of homes, townhouses, office mid-rises & towering skyscrapers!
        const isDowntown = (gx === 1 || gx === 2) && (gy === 1 || gy === 2) || (gx === 2 && gy === 1) || (gx === 1 && gy === 2);
        const slots = [[bx + 88, by + 88], [bx + bw - 88, by + 88], [bx + 88, by + bh - 88], [bx + bw - 88, by + bh - 88]];
        for (let si = 0; si < slots.length; si++) {
          const [sx, sy] = slots[si];
          const r = gameRoll();
          if (isDowntown && si === 0) {
            addProp('tower', sx, sy, 104, 104, 125, 104, 260, '#1e3a8a', '#60a5fa', 7);
          } else if (r < 0.22) {
            addProp('tower', sx, sy, 96, 96, 112, 98, 220, pick(['#334155', '#1d4ed8', '#312e81']), '#93c5fd', 7);
          } else if (r < 0.48) {
            addProp('office', sx, sy, 78, 74, 72, 76, 125, pick(['#475569', '#0f766e', '#6d28d9']), '#cbd5e1', 6);
          } else if (r < 0.76) {
            addProp('apt', sx, sy, 62, 58, 48, 56, 58, pick(['#b45309', '#be123c', '#0369a1', '#4d7c0f']), '#fde68a', 5);
          } else {
            addProp('house', sx, sy, 48, 44, 30, 40, 26, pick(['#f97316', '#ec4899', '#14b8a6']), '#7f1d1d', 4);
          }
        }
      }
    }
  }

  function updateHoleRadius(h) {
    h.r = clamp(18 + Math.sqrt(Math.max(4, h.mass)) * 3.15, 20, 192);
  }
  function getTierIdx(r) {
    if (r < 30) return 0;
    if (r < 42) return 1;
    if (r < 60) return 2;
    if (r < 84) return 3;
    if (r < 115) return 4;
    if (r < 150) return 5;
    return 6;
  }

  function triggerPulse() {
    const ph = holes[0];
    if (!ph.alive || ph.pulseCd > 0 || ended) return;
    ph.pulseT = 0.65;
    ph.pulseCd = 3.5;
    g.fx('jump');
    g.ring?.(480, 270, '#38bdf8', ph.r * zoom * 1.4);
  }

  function update(dt) {
    if (ended) return;
    elapsed += dt;
    timeLeft -= dt;

    if (timeLeft <= 0) {
      timeLeft = 0;
      ended = true;
      const ph = holes[0];
      const rank = 1 + holes.filter(h => !h.isPlayer && h.mass > ph.mass).length;
      if (!solo && rank === 1) {
        score += 1500;
        g.score(score);
        if (!m2 && score >= 2500) { m2 = true; g.medal(2); }
      }
      const pct = Math.round((swallowedProps / Math.max(1, totalProps)) * 100);
      if (solo && pct >= 65 && !m2) { m2 = true; g.medal(2); }
      g.fx('clear');
      g.over(
        solo ? 'Demolition Complete!' : (rank === 1 ? '1st Place! City Devoured!' : `Finished #${rank}!`),
        solo ? `Swallowed ${pct}% of Sinkhole City` : `Final Diameter ${Math.round(ph.r * 2)}m · Rank #${rank}`
      );
      return;
    }

    // Update pedestrians strolling gently
    for (const pr of props) {
      if (pr.dead || !pr.walk) continue;
      pr.x = clamp(pr.x + Math.cos(pr.ang) * 26 * dt, 24, WORLD - 24);
      pr.y = clamp(pr.y + Math.sin(pr.ang) * 26 * dt, 24, WORLD - 24);
      if (gameRoll() < dt * 0.4) pr.ang += rand(-1.5, 1.5);
    }

    // Move Player Hole & AI Rival Holes
    const ph = holes[0];
    if (ph.pulseT > 0) ph.pulseT = Math.max(0, ph.pulseT - dt);
    if (ph.pulseCd > 0) ph.pulseCd = Math.max(0, ph.pulseCd - dt);

    for (const h of holes) {
      if (!h.alive) {
        if ((h.respT -= dt) <= 0) {
          h.alive = true;
          h.mass = Math.max(12, h.mass * 0.72);
          updateHoleRadius(h);
          h.x = rand(180, WORLD - 180); h.y = rand(180, WORLD - 180);
        }
        continue;
      }
      const baseSpd = 225 + Math.min(85, h.r * 0.48);
      const spd = baseSpd * (h.pulseT > 0 ? 1.48 : 1);
      if (h.isPlayer) {
        let dx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
        let dy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
        if (dx !== 0 || dy !== 0) {
          ptrSteer = false;
          const l = Math.hypot(dx, dy); dx /= l; dy /= l;
        } else if (ptrSteer) {
          const wx = camX + (aimX - 480) / zoom, wy = camY + (aimY - 270) / zoom;
          const d = Math.hypot(wx - h.x, wy - h.y);
          if (d > 10) { const f = clamp(d / 75, 0.18, 1); dx = ((wx - h.x) / d) * f; dy = ((wy - h.y) / d) * f; }
        }
        h.x = clamp(h.x + dx * spd * dt, h.r * 0.5, WORLD - h.r * 0.5);
        h.y = clamp(h.y + dy * spd * dt, h.r * 0.5, WORLD - h.r * 0.5);
      } else {
        // AI seeks largest edible prop nearby or flees larger hole!
        let gx = null, gy = null, bestScore = 0;
        for (const oh of holes) {
          if (oh === h || !oh.alive) continue;
          const dd = dist2(h.x, h.y, oh.x, oh.y);
          if (oh.r > h.r * 1.18 && dd < (oh.r + 220) * (oh.r + 220)) {
            gx = h.x + (h.x - oh.x) * 2; gy = h.y + (h.y - oh.y) * 2; bestScore = 9e9;
          }
        }
        if (gx === null) {
          for (let k = 0; k < props.length; k += 2) {
            const pr = props[k];
            if (pr.dead || pr.size >= h.r * 0.86) continue;
            const dd = dist2(h.x, h.y, pr.x, pr.y);
            const sc = (pr.val * 50000) / (dd + 6000);
            if (sc > bestScore) { bestScore = sc; gx = pr.x; gy = pr.y; }
          }
        }
        if (gx !== null) h.ang += angleDiff(h.ang, Math.atan2(gy - h.y, gx - h.x)) * clamp(dt * 5.5, 0, 1);
        h.x = clamp(h.x + Math.cos(h.ang) * spd * 0.86 * dt, h.r * 0.5, WORLD - h.r * 0.5);
        h.y = clamp(h.y + Math.sin(h.ang) * spd * 0.86 * dt, h.r * 0.5, WORLD - h.r * 0.5);
      }

      // Swallow edible props into tumbling abyss!
      const pullR = h.r * (h.pulseT > 0 ? 1.18 : 0.94);
      const maxSize = h.r * 0.9;
      for (const pr of props) {
        if (pr.dead || pr.size > maxSize) continue;
        if (dist2(h.x, h.y, pr.x, pr.y) < pullR * pullR) {
          pr.dead = true;
          swallowedProps++;
          h.mass += pr.val;
          updateHoleRadius(h);
          falling.push({ pr, hole: h, t: 0, sx: pr.x, sy: pr.y, rot: rand(-2.5, 2.5) });
          if (h.isPlayer) {
            score += Math.round(pr.val * 12);
            g.score(score);
            g.note?.(clamp(78 - pr.tier * 6, 38, 82), 0.06, 'triangle', 0.11);
            if (pr.tier >= 5) { g.shake(pr.tier >= 7 ? 7 : 4); g.fx('boom'); }
            if (!m0 && h.r >= 42) { m0 = true; g.medal(0); }
            if (!m1 && pr.tier >= 7) { m1 = true; g.medal(1); g.popup(480, 210, 'SKYSCRAPER DEVOURED!', '#fde047'); }
          }
        }
      }
    }

    // Hole-vs-Hole Swallowing!
    if (!solo) {
      for (let i = 0; i < holes.length; i++) {
        for (let j = i + 1; j < holes.length; j++) {
          const a = holes[i], b = holes[j];
          if (!a.alive || !b.alive) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (a.r >= b.r * 1.2 && d < a.r * 0.72) {
            a.mass += b.mass * 0.35; updateHoleRadius(a);
            b.alive = false; b.respT = 3.0;
            if (a.isPlayer) {
              score += 500; g.score(score);
              g.fx('clear'); g.shake(8);
              g.popup(480, 220, 'SWALLOWED ' + b.name + '! +500', '#fde047');
              if (!m1) { m1 = true; g.medal(1); }
            }
          } else if (b.r >= a.r * 1.2 && d < b.r * 0.72) {
            b.mass += a.mass * 0.35; updateHoleRadius(b);
            a.alive = false; a.respT = 2.6;
            if (a.isPlayer) {
              g.fx('hit'); g.shake(9);
              g.popup(480, 220, 'SWALLOWED BY ' + b.name + '! RESPAWNING...', '#f43f5e');
            }
          }
        }
      }
    }

    // Solo Clear early 90% Victory!
    if (solo && swallowedProps / Math.max(1, totalProps) >= 0.9) {
      ended = true;
      score += Math.round(timeLeft * 25);
      g.score(score);
      if (!m2) { m2 = true; g.medal(2); }
      g.fx('clear');
      g.over('City Completely Devoured!', `Cleared 90%+ with ${timeLeft.toFixed(1)}s left!`);
      return;
    }

    // Update tumbling props
    for (let i = falling.length - 1; i >= 0; i--) {
      falling[i].t += dt * 3.1;
      if (falling[i].t >= 1) falling.splice(i, 1);
    }

    // Smooth camera & zoom tracking player hole
    camX = lerp(camX, ph.x, clamp(dt * 8, 0, 1));
    camY = lerp(camY, ph.y, clamp(dt * 8, 0, 1));
    const tz = clamp(Math.pow(34 / ph.r, 0.56), 0.36, 1.16);
    zoom = lerp(zoom, tz, clamp(dt * 3.5, 0, 1));
  }

  function drawProp(pr, x, y, sc = 1, rot = 0) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sc, sc);
    const hw = pr.w / 2, hd = pr.d / 2;
    // Soft overhead ground shadow
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillRect(-hw + 4, -hd + 5, pr.w, pr.d);
    if (pr.kind === 'tree' || pr.kind === 'fountain' || pr.kind === 'cone' || pr.kind === 'hydrant' || pr.kind === 'ped') {
      c.fillStyle = pr.col; c.beginPath(); c.arc(0, 0, hw, 0, TAU); c.fill();
      c.fillStyle = pr.roof; c.beginPath(); c.arc(-hw * 0.15, -hd * 0.18, hw * 0.65, 0, TAU); c.fill();
    } else if (pr.kind === 'car') {
      rr(c, -hw, -hd, pr.w, pr.d, 5, pr.col, '#0f172a', 1.5);
      rr(c, -hw * 0.55, -hd * 0.72, pr.w * 0.55, pr.d * 1.44 * 0.5, 3, pr.roof);
    } else {
      // 2.5D Extruded Building (wall + raised roof shifted slightly upward!)
      const lift = Math.min(28, pr.h * 0.26);
      c.fillStyle = '#0f172a'; c.fillRect(-hw, -hd, pr.w, pr.d);
      c.fillStyle = pr.col; c.fillRect(-hw, -hd - lift, pr.w, pr.d + lift);
      c.fillStyle = pr.roof; c.fillRect(-hw + 3, -hd - lift + 3, pr.w - 6, pr.d - 6);
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.5; c.strokeRect(-hw, -hd - lift, pr.w, pr.d);
      if (pr.tier >= 6) {
        // Rooftop helipad / AC detail
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.arc(0, -lift, hw * 0.45, 0, TAU); c.stroke();
      }
    }
    c.restore();
  }

  function draw() {
    c.fillStyle = '#1e293b'; c.fillRect(0, 0, 960, 540);
    c.save();
    c.translate(480, 270); c.scale(zoom, zoom); c.translate(-camX, -camY);

    // Asphalt Streets & City Blocks
    c.fillStyle = '#334155'; c.fillRect(0, 0, WORLD, WORLD);
    // Dashed Yellow Road Centerlines
    c.strokeStyle = '#facc1566'; c.lineWidth = 4; c.setLineDash([22, 18]);
    for (let i = 0; i <= 4; i++) {
      const p = i * BLK;
      c.beginPath(); c.moveTo(0, p); c.lineTo(WORLD, p); c.moveTo(p, 0); c.lineTo(p, WORLD); c.stroke();
    }
    c.setLineDash([]);
    // Concrete Sidewalks & Park Lawns
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const bx = gx * BLK + 46, by = gy * BLK + 46, bw = BLK - 92, bh = BLK - 92;
        const isPark = (gx === 1 && gy === 1) || (gx === 2 && gy === 2);
        rr(c, bx, by, bw, bh, 14, '#cbd5e1', '#94a3b8', 3);
        rr(c, bx + 14, by + 14, bw - 28, bh - 28, 10, isPark ? '#4ade80' : '#94a3b8');
      }
    }

    // Draw Holes (Dark Swirling Gravitational Vortices!)
    for (const h of holes) {
      if (!h.alive) continue;
      // Glowing Outer Rim
      c.fillStyle = h.col; c.beginPath(); c.arc(h.x, h.y, h.r + 4.5, 0, TAU); c.fill();
      // Deep Stratified Pit
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.fill();
      c.fillStyle = '#090d16'; c.beginPath(); c.arc(h.x, h.y + h.r * 0.08, h.r * 0.88, 0, TAU); c.fill();
      c.fillStyle = '#02040a'; c.beginPath(); c.arc(h.x, h.y + h.r * 0.14, h.r * 0.72, 0, TAU); c.fill();
      // Swirling vortex lines inside pit
      c.strokeStyle = h.col + '55'; c.lineWidth = 2;
      c.beginPath(); c.arc(h.x, h.y, h.r * 0.52, elapsed * 4, elapsed * 4 + 2.2); c.stroke();
      txt(c, h.name, h.x, h.y - h.r - 12, Math.max(12, Math.round(14 / Math.sqrt(zoom))), h.isPlayer ? '#fde047' : '#fff', 'center', 900);
    }

    // Tumbling Props spiraling into Abyss!
    for (const f of falling) {
      const tx = lerp(f.sx, f.hole.x, f.t * f.t);
      const ty = lerp(f.sy, f.hole.y, f.t * f.t);
      drawProp(f.pr, tx, ty, Math.max(0.05, 1 - f.t * 0.92), f.rot * f.t);
    }

    // Remaining Standing City Props (culled cleanly to viewport!)
    for (const pr of props) {
      if (pr.dead) continue;
      if (Math.abs(pr.x - camX) > 560 / zoom + pr.w || Math.abs(pr.y - camY) > 350 / zoom + pr.d) continue;
      drawProp(pr, pr.x, pr.y);
    }
    c.restore();

    // === HUD ===
    const ph = holes[0];
    const m = Math.floor(timeLeft / 60), s = String(Math.floor(timeLeft % 60)).padStart(2, '0');
    hud.pill(424, 14, 112, 34, `${m}:${s}`, timeLeft < 15 ? '#ef4444' : '#fde047');
    hud.pill(16, 16, 152, 30, TIERS[getTierIdx(ph.r)] + ` · ${Math.round(ph.r * 2)}m`, '#38bdf8');
    if (solo) {
      const pct = Math.round((swallowedProps / Math.max(1, totalProps)) * 100);
      hud.pill(782, 16, 162, 32, `CLEARED ${pct}%`, '#4ade80');
    } else {
      const board = holes.slice().sort((a, b) => b.mass - a.mass);
      hud.panel(784, 14, 162, 134, 12);
      txt(c, 'SIZE LEADERBOARD', 865, 30, 11, '#38bdf8', 'center', 800);
      for (let i = 0; i < board.length; i++) {
        const b = board[i], y = 49 + i * 20;
        txt(c, `${i + 1}. ${b.name}`, 796, y, 12, b.isPlayer ? '#fde047' : '#e2e8f0', 'left', b.isPlayer ? 900 : 600);
        txt(c, Math.round(b.r * 2) + 'm', 936, y, 12, b.col, 'right', 800);
      }
    }

    // Minimap (bottom-left)
    const mm = 94, mx = 16, my = 430;
    rr(c, mx, my, mm, mm, 8, 'rgba(8,13,26,0.84)', 'rgba(56,189,248,0.45)', 1.4);
    for (const h of holes) {
      if (!h.alive) continue;
      c.fillStyle = h.col;
      c.beginPath(); c.arc(mx + (h.x / WORLD) * mm, my + (h.y / WORLD) * mm, h.isPlayer ? 4.5 : 3.2, 0, TAU); c.fill();
    }

    // Pulse button (bottom-right)
    hud.button(812, 484, 134, 40, ph.pulseCd > 0 ? `PULSE ${ph.pulseCd.toFixed(1)}s` : 'PULSE [Spc]', ph.pulseT > 0, '#38bdf8');
  }

  return {
    update, draw,
    key(code) {
      if (code === 'Space') triggerPulse();
    },
    pointer(type, x, y) {
      aimX = x; aimY = y;
      ptrSteer = true;
      if (type === 'down' && hud.hitRect(x, y, 812, 484, 134, 40)) triggerPulse();
    }
  };
}

registerGame({
  id: 'hole',
  title: 'Sinkhole City',
  cat: 'Arcade',
  counterpart: 'Hole.io',
  create: createHole,
  description: 'Glide a growing black-hole vortex across a bustling city! Swallow cones, cars, trees, houses & skyscrapers as they tumble into the abyss — outgrow 4 rival holes in 2 minutes!',
  guide: 'Mouse / WASD|Glide Vortex,Space / Tap PULSE|Suction Surge',
  modes: ['2-Min Rampage', 'Solo Clear'],
  modeDetails: [
    '2-minute city rampage against 4 rival AI sinkholes — grow huge and swallow rivals whole to finish #1!',
    '2-minute solo demolition challenge — devour 90% of Sinkhole City before the clock expires!'
  ],
  mastery: [
    'Sweep parks and street corners first to swallow cones, pedestrians, and trees rapidly — then jump straight to parked cars and entire skyscrapers!',
    'Grow big enough to swallow cars & trees (Tier 3)',
    'Swallow a towering skyscraper (or engulf a rival hole)',
    'Finish 1st Place with 2,500+ points (or clear 65%+ in Solo Clear)'
  ],
  playTips: 'Press Space for a Suction Surge whenever passing through a tight line of cars or park trees. Once your diameter exceeds 200m, hunt down giant skyscrapers downtown and corner smaller rival holes!',
  aliases: 'hole holeio sinkhole city vortex swallow skyscrapers cars rampage io arcade',
  soundBank: 0,
  controller: ['Space'],
  cover(h) {
    const { c, rect, dot, sky, glow, place, sparkle, float, rr } = h;
    sky('#334155', '#475569', '#1e293b');
    // Sunlit Overhead City Crossroads & Sidewalks
    rr(c, -20, -20, 210, 145, 14, '#cbd5e1', '#94a3b8', 3);
    rr(c, 410, -20, 210, 145, 14, '#cbd5e1', '#94a3b8', 3);
    rr(c, -20, 198, 210, 145, 14, '#cbd5e1', '#94a3b8', 3);
    rr(c, 410, 198, 210, 145, 14, '#4ade80', '#cbd5e1', 8);
    // Yellow road stripes
    for (let x = 20; x < 580; x += 48) rect(x, 158, 24, 5, '#facc15aa');
    // Colorful city blocks & park trees
    rr(c, 18, 12, 82, 74, 6, '#1d4ed8', '#93c5fd', 3);
    rr(c, 446, 18, 92, 82, 6, '#b45309', '#fde68a', 3);
    dot(472, 248, 24, '#16a34a'); dot(468, 244, 15, '#4ade80');
    dot(536, 266, 22, '#16a34a'); dot(532, 262, 14, '#4ade80');
    // Massive Glowing-Cyan Black-Hole Vortex in Crossroads!
    place(300, 168, 1, 0, () => {
      glow(0, 0, 118, '#38bdf877');
      dot(0, 0, 88, '#38bdf8');
      dot(0, 0, 82, '#1e293b');
      dot(0, 6, 70, '#090d16');
      dot(0, 12, 54, '#02040a');
    });
    // Tilting Skyscraper, Yellow Taxi & Tree Tumbling into the Abyss!
    place(236, 112 + float * 5, 0.95, 0.42, () => {
      rr(c, -26, -34, 52, 68, 5, '#334155', '#93c5fd', 2.5);
      rect(-14, -22, 10, 10, '#60a5fa'); rect(4, -22, 10, 10, '#60a5fa');
      rect(-14, -4, 10, 10, '#60a5fa'); rect(4, -4, 10, 10, '#60a5fa');
    });
    place(362, 144 - float * 4, 1.05, -0.55, () => {
      rr(c, -24, -12, 48, 24, 6, '#facc15', '#0f172a', 2);
      rr(c, -10, -9, 20, 18, 3, '#93c5fd');
    });
    place(342, 214 + float * 4, 0.9, 0.35, () => {
      dot(0, 0, 18, '#16a34a'); dot(-4, -4, 11, '#4ade80');
    });
    sparkle(216, 198, 12, '#38bdf8');
    sparkle(386, 108, 10, '#fde047');
  }
});

})();
