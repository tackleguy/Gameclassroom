// Classic Card & Casino Tables — Nexus Arcade 200 (Batch 13)
(() => {
  'use strict';

  const SUITS = ['♠', '♥', '♦', '♣'];
  const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const isRed = s => s === 1 || s === 2;

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function cloneCard(card) {
    return card ? { r: card.r, s: card.s, up: !!card.up } : null;
  }

  function clonePile(arr) {
    return arr.map(cloneCard);
  }

  function drawSlot(c, x, y, w, h, label = '', accent = 'rgba(245,196,81,0.34)', fill = 'rgba(0,0,0,0.22)') {
    const rad = Math.max(6, w * 0.1);
    c.save();
    rr(c, x, y, w, h, rad, fill, accent, 1.6);
    if (label) {
      const sz = label.length <= 2 ? Math.round(w * 0.38) : Math.max(11, Math.round(w * 0.17));
      txt(c, label, x + w / 2, y + h / 2 + 1, sz, accent, 'center', 800);
    }
    c.restore();
  }

  function drawStackCard(c, ck, x, y, w, h, card, sel = false, hl = false, topStrip = false) {
    ck.drawCard(x, y, w, h, card.r, card.s, card.up, sel, hl);
    if (card.up && topStrip) {
      const col = isRed(card.s) ? '#dc2626' : '#0f172a';
      const fs = Math.max(11, Math.round(w * 0.22));
      txt(c, SUITS[card.s], x + w - w * 0.19, y + fs * 0.85, Math.round(fs * 0.92), col, 'center', 700);
    }
    if (sel) {
      c.save();
      rr(c, x - 1.5, y - 1.5, w + 3, h + 3, Math.max(6, w * 0.1), null, 'rgba(245,184,65,0.85)', 2.4);
      c.restore();
    } else if (hl) {
      c.save();
      rr(c, x - 1.5, y - 1.5, w + 3, h + 3, Math.max(6, w * 0.1), null, 'rgba(56,189,248,0.88)', 2.4);
      c.restore();
    }
  }

  function drawParlorTable(c, ck, accent = '#0d4a34', dark = '#06261b', brass = '#f5c451') {
    ck.feltBg(accent, dark);
    c.save();
    // Overhead warm chandelier spotlight sheen
    const lamp = c.createRadialGradient(480, 140, 20, 480, 210, 440);
    lamp.addColorStop(0, 'rgba(255,244,204,0.10)');
    lamp.addColorStop(0.55, 'rgba(255,236,179,0.03)');
    lamp.addColorStop(1, 'rgba(0,0,0,0.22)');
    c.fillStyle = lamp;
    c.fillRect(0, 0, 960, 540);

    // Fine baize felt cross-grain texture
    c.strokeStyle = 'rgba(255,255,255,0.022)';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = -540; x < 960; x += 28) {
      c.moveTo(x, 0);
      c.lineTo(x + 540, 540);
    }
    c.stroke();

    // Inner brass inlay double rail & corner filigree brackets
    rr(c, 14, 14, 932, 512, 20, null, 'rgba(245,196,81,0.28)', 1.8);
    rr(c, 22, 22, 916, 496, 15, null, 'rgba(245,196,81,0.10)', 1);
    const corners = [[24, 24, 1, 1], [936, 24, -1, 1], [24, 516, 1, -1], [936, 516, -1, -1]];
    c.strokeStyle = brass;
    c.globalAlpha = 0.45;
    c.lineWidth = 2.2;
    for (const [cx, cy, sx, sy] of corners) {
      c.beginPath();
      c.moveTo(cx, cy + sy * 22);
      c.lineTo(cx, cy);
      c.lineTo(cx + sx * 22, cy);
      c.stroke();
      c.beginPath();
      c.arc(cx + sx * 7, cy + sy * 7, 2.2, 0, Math.PI * 2);
      c.fillStyle = brass;
      c.fill();
    }
    c.restore();
  }

  function drawSpotlight(c, x, y, r, color = '#f5c451', t = 0) {
    c.save();
    const pulse = 0.88 + 0.12 * Math.sin(t * 4.5);
    const rad = r * pulse;
    const g = c.createRadialGradient(x, y, rad * 0.08, x, y, rad);
    g.addColorStop(0, color + '3d');
    g.addColorStop(0.55, color + '18');
    g.addColorStop(1, color + '00');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawCallout(c, text, x, y, alpha, accent = '#fde68a') {
    if (!text || alpha <= 0.02) return;
    c.save();
    c.globalAlpha = clamp(alpha, 0, 1);
    const w = Math.max(180, Math.min(440, text.length * 9.5 + 42));
    rr(c, x - w / 2, y - 18, w, 36, 18, 'rgba(6,12,24,0.92)', accent, 1.8);
    txt(c, text, x, y + 0.5, 14, accent, 'center', 900);
    c.restore();
  }

  function parlorAudio(g) {
    return {
      cardSlide() { g.note?.(50 + Math.floor(gameRoll() * 5), 0.055, 'triangle', 0.09); },
      chipClink() {
        const base = 84 + Math.floor(gameRoll() * 5);
        g.note?.(base, 0.045, 'sine', 0.13);
        g.note?.(base + 12, 0.032, 'triangle', 0.06);
      },
      foundationClimb(rank) { g.note?.(57 + clamp(rank, 1, 13) * 2, 0.14, 'triangle', 0.17); },
      fanfareWin() {
        g.chord?.([60, 64, 67, 71, 74], 0.52, 'triangle', 0.28);
        g.flash?.('#fde68a', 0.18);
      },
      blackjackFanfare(x = 480, y = 300) {
        g.chord?.([64, 68, 71, 76], 0.48, 'triangle', 0.30);
        g.ring?.(x, y, '#f5b841', 150);
        g.flash?.('#fde047', 0.20);
      },
      pokerShowdown(cat, x = 480, y = 240) {
        if (cat >= 5) {
          g.chord?.([57, 61, 64, 69, 73], 0.55, 'triangle', 0.30);
          g.ring?.(x, y, '#f5b841', 165);
          g.flash?.('#fde68a', 0.20);
        } else {
          g.chord?.([60, 64, 67], 0.34, 'triangle', 0.22);
          g.ring?.(x, y, '#4ade80', 110);
        }
      },
      unoShout(x = 775, y = 349) {
        g.chord?.([67, 71, 74, 79], 0.38, 'triangle', 0.28);
        g.ring?.(x, y, '#fde047', 120);
        g.flash?.('#facc15', 0.14);
      },
      moonShot() {
        g.chord?.([62, 66, 69, 74, 78], 0.58, 'sine', 0.30);
        g.ring?.(480, 240, '#fb7185', 190);
        g.flash?.('#fb7185', 0.22);
      },
      queenSting(x = 480, y = 240) {
        g.chord?.([45, 48, 51], 0.34, 'sawtooth', 0.15);
        g.ring?.(x, y, '#ef4444', 115);
      },
      trumpChord(x = 480, y = 240) {
        g.chord?.([57, 64, 69], 0.30, 'triangle', 0.20);
        g.ring?.(x, y, '#7dd3fc', 110);
      },
      ginChime(isGin = true) {
        g.chord?.(isGin ? [65, 69, 72, 77, 81] : [60, 64, 67, 72], 0.48, 'triangle', 0.28);
        g.ring?.(480, 250, isGin ? '#f5b841' : '#4ade80', isGin ? 175 : 125);
        g.flash?.(isGin ? '#fde047' : '#4ade80', 0.18);
      },
      yahtzeeFanfare(x = 245, y = 210) {
        g.chord?.([60, 67, 72, 76, 79], 0.60, 'triangle', 0.32);
        g.ring?.(x, y, '#f5b841', 180);
        g.flash?.('#fde047', 0.24);
      },
      diceRattle() { g.note?.(64 + Math.floor(gameRoll() * 14), 0.032, 'triangle', 0.08); }
    };
  }

  function createFlyer() {
    const list = [];
    return {
      add(card, x0, y0, x1, y1, w, h, dur = 0.24, delay = 0, rot0 = 0, rot1 = 0) {
        list.push({ card: cloneCard(card), x0, y0, x1, y1, w, h, dur, delay, t: 0, rot0, rot1 });
      },
      clear() { list.length = 0; },
      busy() { return list.length > 0; },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const f = list[i];
          if (f.delay > 0) { f.delay -= dt; continue; }
          f.t += dt;
          if (f.t >= f.dur) list.splice(i, 1);
        }
      },
      draw(c, ck) {
        for (const f of list) {
          if (f.delay > 0) continue;
          const p = clamp(f.t / f.dur, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          const lift = Math.sin(p * Math.PI);
          const arc = lift * 20;
          const sc = 1 + lift * 0.06;
          const x = f.x0 + (f.x1 - f.x0) * e;
          const y = f.y0 + (f.y1 - f.y0) * e - arc;
          const rot = f.rot0 + (f.rot1 - f.rot0) * e;
          c.save();
          // Grounded elevated shadow beneath gliding card
          rr(c, x + 5 + lift * 8, y + arc + 8 + lift * 6, f.w, f.h, Math.max(5, f.w * 0.1), 'rgba(0,0,0,0.22)');
          c.translate(x + f.w / 2, y + f.h / 2);
          if (rot) c.rotate(rot);
          c.scale(sc, sc);
          ck.drawCard(-f.w / 2, -f.h / 2, f.w, f.h, f.card.r, f.card.s, f.card.up, false, false);
          c.restore();
        }
      }
    };
  }

  function createCascade() {
    let active = false, queue = [], flying = [], trails = [], spawnT = 0;
    return {
      start(cardsWithOrigins, w = 76, h = 104) {
        active = true;
        queue = cardsWithOrigins.map(o => ({ card: cloneCard(o.card), x: o.x, y: o.y, w, h }));
        flying = [];
        trails = [];
        spawnT = 0;
      },
      clear() { active = false; queue = []; flying = []; trails = []; },
      isActive() { return active; },
      update(dt) {
        if (!active) return;
        spawnT -= dt;
        if (spawnT <= 0 && queue.length) {
          spawnT = 0.095;
          const next = queue.pop();
          const dir = gameRoll() < 0.5 ? -1 : 1;
          flying.push({
            card: next.card, x: next.x, y: next.y, w: next.w, h: next.h,
            vx: dir * (135 + gameRoll() * 220),
            vy: -(110 + gameRoll() * 190),
            snapT: 0
          });
        }
        for (let i = flying.length - 1; i >= 0; i--) {
          const b = flying[i];
          b.vy += 980 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.y + b.h > 532) {
            b.y = 532 - b.h;
            b.vy = -Math.abs(b.vy) * 0.78;
          }
          b.snapT -= dt;
          if (b.snapT <= 0) {
            b.snapT = 0.042;
            trails.push({ card: b.card, x: b.x, y: b.y, w: b.w, h: b.h });
            if (trails.length > 72) trails.shift();
          }
          if (b.x < -b.w - 30 || b.x > 990) flying.splice(i, 1);
        }
      },
      draw(c, ck) {
        if (!active) return;
        for (const t of trails) ck.drawCard(t.x, t.y, t.w, t.h, t.card.r, t.card.s, true, false, false);
        for (const b of flying) ck.drawCard(b.x, b.y, b.w, b.h, b.card.r, b.card.s, true, true, false);
      }
    };
  }

  function createChipToss() {
    const list = [];
    return {
      toss(x0, y0, x1, y1, val, col = '#ef4444', r = 18, dur = 0.32, delay = 0) {
        list.push({ x0, y0, x1, y1, val, col, r, dur, delay, t: 0, spin: (gameRoll() - 0.5) * 4 });
      },
      clear() { list.length = 0; },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const f = list[i];
          if (f.delay > 0) { f.delay -= dt; continue; }
          f.t += dt;
          if (f.t >= f.dur) list.splice(i, 1);
        }
      },
      draw(c, ck) {
        for (const f of list) {
          if (f.delay > 0) continue;
          const p = clamp(f.t / f.dur, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          const arc = Math.sin(p * Math.PI) * 34;
          const x = f.x0 + (f.x1 - f.x0) * e;
          const y = f.y0 + (f.y1 - f.y0) * e - arc;
          const sc = 1 + Math.sin(p * Math.PI) * 0.16;
          c.save();
          c.translate(x, y);
          c.scale(sc, sc);
          c.rotate(f.spin * p);
          ck.drawChip(0, 0, f.r, f.val, f.col);
          c.restore();
        }
      }
    };
  }

  function createUnoFlyer() {
    const list = [];
    return {
      add(card, x0, y0, x1, y1, w, h, up = true, dur = 0.24, delay = 0) {
        list.push({ card: { col: card.col, val: card.val }, x0, y0, x1, y1, w, h, up, dur, delay, t: 0, rot: (gameRoll() - 0.5) * 0.4 });
      },
      clear() { list.length = 0; },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const f = list[i];
          if (f.delay > 0) { f.delay -= dt; continue; }
          f.t += dt;
          if (f.t >= f.dur) list.splice(i, 1);
        }
      },
      draw(c) {
        for (const f of list) {
          if (f.delay > 0) continue;
          const p = clamp(f.t / f.dur, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          const arc = Math.sin(p * Math.PI) * 24;
          const x = f.x0 + (f.x1 - f.x0) * e;
          const y = f.y0 + (f.y1 - f.y0) * e - arc;
          c.save();
          c.translate(x + f.w / 2, y + f.h / 2);
          c.rotate(f.rot * (1 - e));
          drawUnoCard(c, -f.w / 2, -f.h / 2, f.w, f.h, f.card, f.up, false, false);
          c.restore();
        }
      }
    };
  }

  function drawHudBar(c, hk, pills, buttons, mx, my) {
    rr(c, 22, 6, 916, 38, 12, 'rgba(6,12,20,0.88)', 'rgba(245,196,81,0.32)', 1.3);
    let px = 34;
    for (const p of pills) {
      const pw = p.w || 110;
      rr(c, px, 12, pw, 26, 8, 'rgba(15,23,42,0.78)', p.accent || 'rgba(255,255,255,0.14)', 1);
      txt(c, p.text, px + pw / 2, 25.5, 13, p.color || '#f8fafc', 'center', 700);
      px += pw + 8;
    }
    for (const b of buttons) {
      const hov = !b.disabled && hk.hitRect(mx, my, b.x, b.y, b.w, b.h);
      const active = b.active || hov;
      rr(c, b.x, b.y, b.w, b.h, 8,
        b.disabled ? 'rgba(15,23,42,0.45)' : b.accent && active ? b.accent : hov ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.88)',
        b.disabled ? 'rgba(255,255,255,0.08)' : b.accent || (hov ? '#f5b841' : 'rgba(255,255,255,0.2)'),
        active ? 1.8 : 1.1);
      txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, 12.5,
        b.disabled ? '#64748b' : (b.accent && active ? '#06121f' : '#f8fafc'), 'center', 800);
    }
  }

  // --- Shared Cover Art Helpers (600x320 design space) ---
  function coverBackdrop(h, c1, c2, c3, glowCol = '#f5c45144') {
    h.sky(c1, c2, c3);
    h.glow(300, 155, 250, glowCol);
    h.rr(h.c, 22, 18, 556, 284, 24, null, 'rgba(245,196,81,0.22)', 2);
    h.rr(h.c, 30, 26, 540, 268, 18, null, 'rgba(245,196,81,0.09)', 1);
    for (let i = 0; i < 16; i++) {
      const x = h.random(40, 560), y = h.random(30, 290), r = h.random(1.2, 3.2);
      h.c.globalAlpha = h.random(0.14, 0.45);
      h.sparkle(x, y, r, '#fde68a');
    }
    h.c.globalAlpha = 1;
  }

  function coverCard(h, x, y, w, ht, rank, suit, rot = 0, up = true, glowGold = false) {
    const { c } = h;
    h.place(x, y, 1, rot, () => {
      const hw = w / 2, hh = ht / 2, rad = Math.max(6, w * 0.11);
      h.rr(c, -hw + 4, -hh + 7, w, ht, rad, 'rgba(0,0,0,0.42)');
      if (!up) {
        const bg = h.grad(-hw, -hh, hw, hh, '#1e3a8a', '#0f172a');
        h.rr(c, -hw, -hh, w, ht, rad, bg, '#93c5fd', 1.8);
        h.rr(c, -hw + 6, -hh + 6, w - 12, ht - 12, Math.max(4, rad - 3), null, 'rgba(245,196,81,0.45)', 1.2);
        h.sparkle(0, 0, w * 0.18, 'rgba(245,196,81,0.55)');
        return;
      }
      const face = h.grad(0, -hh, 0, hh, '#ffffff', '#e2e8f0');
      h.rr(c, -hw, -hh, w, ht, rad, face, glowGold ? '#f5b841' : '#cbd5e1', glowGold ? 3 : 1.5);
      const red = suit === '♥' || suit === '♦';
      const col = red ? '#dc2626' : '#0f172a';
      h.txt(c, rank, -hw + w * 0.22, -hh + ht * 0.18, Math.round(w * 0.24), col, 'center', 900);
      h.txt(c, suit, -hw + w * 0.22, -hh + ht * 0.34, Math.round(w * 0.21), col, 'center', 700);
      h.txt(c, suit, 0, ht * 0.06, Math.round(w * 0.46), col, 'center', 700);
    });
  }

  function coverChip(h, x, y, r, col, val) {
    const { c } = h;
    h.dot(x + 2, y + 4, r, 'rgba(0,0,0,0.42)');
    h.dot(x, y, r, col);
    c.save();
    c.beginPath(); c.arc(x, y, r - 2, 0, Math.PI * 2);
    c.lineWidth = 3.5; c.setLineDash([6, 6]); c.strokeStyle = '#ffffff'; c.stroke();
    c.setLineDash([]);
    c.restore();
    h.dot(x, y, r * 0.68, '#0f172a');
    h.txt(c, String(val), x, y + 1, Math.round(r * 0.56), '#f8fafc', 'center', 900);
  }

  function coverUnoCard(h, x, y, w, ht, col, label, rot = 0) {
    const { c } = h;
    h.place(x, y, 1, rot, () => {
      const hw = w / 2, hh = ht / 2, rad = Math.max(8, w * 0.13);
      h.rr(c, -hw + 4, -hh + 6, w, ht, rad, 'rgba(0,0,0,0.4)');
      h.rr(c, -hw, -hh, w, ht, rad, '#ffffff', '#e2e8f0', 1.4);
      h.rr(c, -hw + 5, -hh + 5, w - 10, ht - 10, Math.max(5, rad - 3), col);
      c.save();
      c.rotate(-0.36);
      h.ell(0, 0, w * 0.36, ht * 0.24, 'rgba(255,255,255,0.92)');
      c.restore();
      h.txt(c, label, 0, 2, Math.round(w * 0.38), col === '#0f172a' ? '#f59e0b' : col, 'center', 900);
      h.txt(c, label, -hw + 14, -hh + 16, Math.round(w * 0.18), '#ffffff', 'center', 900);
    });
  }

  function coverDie(h, x, y, size, val, rot = 0, gold = false) {
    const { c } = h;
    const pips = {
      1: [[0,0]], 2: [[-.26,-.26],[.26,.26]], 3: [[-.26,-.26],[0,0],[.26,.26]],
      4: [[-.26,-.26],[.26,-.26],[-.26,.26],[.26,.26]],
      5: [[-.26,-.26],[.26,-.26],[0,0],[-.26,.26],[.26,.26]],
      6: [[-.26,-.28],[.26,-.28],[-.26,0],[.26,0],[-.26,.28],[.26,.28]]
    }[val] || [[0,0]];
    h.place(x, y, 1, rot, () => {
      const hs = size / 2, rad = size * 0.2;
      h.rr(c, -hs + 4, -hs + 6, size, size, rad, 'rgba(0,0,0,0.42)');
      h.rr(c, -hs, -hs, size, size, rad, h.grad(-hs, -hs, hs, hs, '#ffffff', '#dbe4f0'), gold ? '#f5b841' : '#94a3b8', gold ? 3 : 1.6);
      for (const [px, py] of pips) h.dot(px * size, py * size, size * 0.095, val === 1 ? '#dc2626' : '#0f172a');
    });
  }

  // =========================================================================
  // GAME 1: klondike — Royal Solitaire (Klondike Solitaire)
  // =========================================================================
  function createKlondike(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), cascade = createCascade(), sfx = parlorAudio(g);
    const drawThree = g.mode === 1;
    const CW = 76, CH = 106;
    const colX = i => 82 + i * 120;
    const topY = 54, tabY = 178;

    let stock = [], waste = [], found = [[], [], [], []], tab = [[], [], [], [], [], [], []];
    let undoStack = [], score = 0, moves = 0, elapsed = 0;
    let sel = null, drag = null, hint = null, hintTimer = 0;
    let autoRun = false, autoTimer = 0, won = false, winTimer = 0;
    let mx = -1, my = -1, lastClick = { t: 0, key: '' };
    let cursor = { area: 'tab', col: 0, idx: 0 };
    let medalBronze = false;

    function deal() {
      const deck = ck.shuffleDeck(ck.makeDeck(1));
      tab = [[], [], [], [], [], [], []];
      found = [[], [], [], []];
      waste = [];
      fly.clear(); cascade.clear();
      let p = 0;
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j <= i; j++) {
          const card = deck[p++];
          card.up = j === i;
          tab[i].push(card);
        }
      }
      for (let i = 0; i < 7; i++) {
        const topCard = tab[i][tab[i].length - 1];
        fly.add(topCard, colX(0), topY, colX(i), colCardY(i, tab[i].length - 1), CW, CH, 0.24, i * 0.035);
      }
      stock = deck.slice(p).map(x => ({ r: x.r, s: x.s, up: false }));
      undoStack = [];
      score = 0; moves = 0; elapsed = 0;
      sel = null; drag = null; hint = null; hintTimer = 0;
      autoRun = false; won = false; winTimer = 0;
      g.score(0);
      sfx.cardSlide();
    }

    function pushUndo() {
      undoStack.push({
        stock: clonePile(stock),
        waste: clonePile(waste),
        found: found.map(clonePile),
        tab: tab.map(clonePile),
        score, moves
      });
      if (undoStack.length > 120) undoStack.shift();
    }

    function doUndo() {
      if (!undoStack.length || won) return;
      autoRun = false;
      const st = undoStack.pop();
      stock = st.stock; waste = st.waste; found = st.found; tab = st.tab;
      score = st.score; moves = st.moves;
      sel = null; drag = null; hint = null;
      g.score(score);
      g.fx('tap');
    }

    function colCardY(colIdx, cardIdx) {
      const col = tab[colIdx];
      let downCount = 0, upCount = 0;
      for (let i = 0; i < col.length - 1; i++) {
        if (col[i].up) upCount++; else downCount++;
      }
      const maxSpan = 524 - CH - tabY;
      let dStep = 13, uStep = 26;
      const needed = downCount * dStep + upCount * uStep;
      if (needed > maxSpan && needed > 0) {
        const sc = maxSpan / needed;
        dStep = Math.max(7, dStep * sc);
        uStep = Math.max(15, uStep * sc);
      }
      let y = tabY;
      for (let i = 0; i < cardIdx; i++) y += col[i].up ? uStep : dStep;
      return y;
    }

    function canPlaceOnFound(card, fIdx) {
      const pile = found[fIdx];
      if (!pile.length) return card.r === 1;
      const top = pile[pile.length - 1];
      return top.s === card.s && card.r === top.r + 1;
    }

    function canPlaceOnTab(card, colIdx) {
      const col = tab[colIdx];
      if (!col.length) return card.r === 13;
      const top = col[col.length - 1];
      return top.up && isRed(card.s) !== isRed(top.s) && card.r === top.r - 1;
    }

    function canAutoComplete() {
      if (won || stock.length > 0 || waste.length > 1) return false;
      for (let i = 0; i < 7; i++) {
        for (const card of tab[i]) if (!card.up) return false;
      }
      return foundCount() < 52;
    }

    function foundCount() {
      return found[0].length + found[1].length + found[2].length + found[3].length;
    }

    function checkWin() {
      const fc = foundCount();
      if (fc >= 12 && !medalBronze) { medalBronze = true; g.medal(0); }
      if (fc === 52 && !won) {
        won = true; autoRun = false; winTimer = 2.85;
        const bonus = 500 + Math.max(0, 300 - Math.floor(elapsed));
        score += bonus;
        g.score(score);
        g.fx('clear');
        sfx.fanfareWin();
        g.medal(1);
        if (moves <= 120 || drawThree) g.medal(2);
        const launch = [];
        for (let r = 0; r < 13; r++) {
          for (let f = 0; f < 4; f++) {
            if (found[f][r]) launch.push({ card: found[f][r], x: colX(3 + f), y: topY });
          }
        }
        cascade.start(launch, CW, CH);
        for (let i = 0; i < 4; i++) {
          g.burst(colX(3 + i) + CW / 2, topY + CH / 2, '#f5b841', 22);
          g.ring?.(colX(3 + i) + CW / 2, topY + CH / 2, '#f5b841', 90);
        }
        g.popup(480, 230, 'ROYAL VICTORY! +' + bonus, '#f5b841');
      }
    }

    function addScore(delta, px, py) {
      score = Math.max(0, score + delta);
      g.score(score);
      if (delta > 0 && px != null) g.popup(px, py, '+' + delta, '#fde047');
    }

    function revealTop(colIdx) {
      const col = tab[colIdx];
      if (col.length && !col[col.length - 1].up) {
        col[col.length - 1].up = true;
        addScore(5, colX(colIdx) + CW / 2, colCardY(colIdx, col.length - 1));
        g.fx('tap');
        sfx.cardSlide();
      }
    }

    function executeMove(src, dst) {
      let moving = [];
      let sx = 0, sy = 0;
      if (src.area === 'waste') {
        if (!waste.length) return false;
        moving = [waste[waste.length - 1]];
        sx = wasteCardX(waste.length - 1); sy = topY;
      } else if (src.area === 'tab') {
        const col = tab[src.col];
        if (!col.length || src.idx < 0 || src.idx >= col.length || !col[src.idx].up) return false;
        moving = col.slice(src.idx);
        sx = colX(src.col); sy = colCardY(src.col, src.idx);
      } else if (src.area === 'found') {
        const pile = found[src.col];
        if (!pile.length) return false;
        moving = [pile[pile.length - 1]];
        sx = colX(3 + src.col); sy = topY;
      }
      if (!moving.length) return false;

      if (dst.area === 'found') {
        if (moving.length !== 1 || !canPlaceOnFound(moving[0], dst.col)) return false;
        pushUndo();
        if (src.area === 'waste') waste.pop();
        else if (src.area === 'tab') { tab[src.col].pop(); revealTop(src.col); }
        else found[src.col].pop();
        found[dst.col].push(moving[0]);
        moves++;
        const dx = colX(3 + dst.col), dy = topY;
        fly.add(moving[0], sx, sy, dx, dy, CW, CH, 0.18);
        addScore(10, dx + CW / 2, dy + 20);
        g.fx('score');
        sfx.foundationClimb(moving[0].r);
        g.ring?.(dx + CW / 2, dy + CH / 2, '#f5b841', 64);
        g.burst(dx + CW / 2, dy + CH / 2, isRed(moving[0].s) ? '#f87171' : '#38bdf8', 10);
        sel = null; hint = null;
        checkWin();
        return true;
      }

      if (dst.area === 'tab') {
        if (src.area === 'tab' && src.col === dst.col) return false;
        if (!canPlaceOnTab(moving[0], dst.col)) return false;
        pushUndo();
        const destY = colCardY(dst.col, tab[dst.col].length);
        if (src.area === 'waste') {
          waste.pop();
          addScore(5, colX(dst.col) + CW / 2, destY);
        } else if (src.area === 'tab') {
          tab[src.col].splice(src.idx);
          revealTop(src.col);
        } else if (src.area === 'found') {
          found[src.col].pop();
          addScore(-15);
        }
        for (const card of moving) tab[dst.col].push(card);
        moves++;
        fly.add(moving[0], sx, sy, colX(dst.col), destY, CW, CH, 0.16);
        g.fx('click');
        sel = null; hint = null;
        return true;
      }
      return false;
    }

    function sendToFoundation(src) {
      let card = null;
      if (src.area === 'waste' && waste.length) card = waste[waste.length - 1];
      else if (src.area === 'tab') {
        const col = tab[src.col];
        if (col.length && src.idx === col.length - 1 && col[src.idx].up) card = col[src.idx];
      }
      if (!card) return false;
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFound(card, f)) return executeMove(src, { area: 'found', col: f });
      }
      return false;
    }

    function drawFromStock() {
      if (won) return;
      autoRun = false;
      sel = null; hint = null;
      if (stock.length > 0) {
        pushUndo();
        const n = drawThree ? Math.min(3, stock.length) : 1;
        for (let i = 0; i < n; i++) {
          const card = stock.pop();
          card.up = true;
          waste.push(card);
          fly.add(card, colX(0), topY, wasteCardX(waste.length - 1), topY, CW, CH, 0.17, i * 0.04);
        }
        moves++;
        g.fx('tap');
      } else if (waste.length > 0) {
        pushUndo();
        while (waste.length) {
          const card = waste.pop();
          card.up = false;
          stock.push(card);
        }
        moves++;
        g.fx('click');
      }
    }

    function wasteCardX(idx) {
      if (!drawThree) return colX(1);
      const visStart = Math.max(0, waste.length - 3);
      return colX(1) + Math.max(0, idx - visStart) * 22;
    }

    function findHint() {
      // 1. Any card to foundation
      if (waste.length) {
        const w = waste[waste.length - 1];
        for (let f = 0; f < 4; f++) if (canPlaceOnFound(w, f)) return { src: { area: 'waste' }, dst: { area: 'found', col: f } };
      }
      for (let i = 0; i < 7; i++) {
        const col = tab[i];
        if (!col.length) continue;
        const top = col[col.length - 1];
        for (let f = 0; f < 4; f++) if (canPlaceOnFound(top, f)) return { src: { area: 'tab', col: i, idx: col.length - 1 }, dst: { area: 'found', col: f } };
      }
      // 2. Tableau move that reveals a hidden card or frees an empty column for a King
      for (let i = 0; i < 7; i++) {
        const col = tab[i];
        const firstUp = col.findIndex(x => x.up);
        if (firstUp < 0) continue;
        const card = col[firstUp];
        for (let j = 0; j < 7; j++) {
          if (i === j || !canPlaceOnTab(card, j)) continue;
          if (firstUp === 0 && tab[j].length === 0) continue; // pointless K->empty
          return { src: { area: 'tab', col: i, idx: firstUp }, dst: { area: 'tab', col: j } };
        }
      }
      // 3. Waste to tableau
      if (waste.length) {
        const w = waste[waste.length - 1];
        for (let j = 0; j < 7; j++) if (canPlaceOnTab(w, j)) return { src: { area: 'waste' }, dst: { area: 'tab', col: j } };
      }
      // 4. Stock draw/recycle
      if (stock.length || waste.length) return { src: { area: 'stock' }, dst: { area: 'stock' } };
      return null;
    }

    function triggerHint() {
      hint = findHint();
      hintTimer = 2.4;
      if (hint) g.fx('tap');
      else g.popup(480, 260, 'No moves left — Undo or Restart', '#fb7185');
    }

    function stepAutoComplete() {
      if (waste.length) {
        if (sendToFoundation({ area: 'waste' })) return;
      }
      for (let i = 0; i < 7; i++) {
        if (tab[i].length && sendToFoundation({ area: 'tab', col: i, idx: tab[i].length - 1 })) return;
      }
      autoRun = false;
    }

    function getButtons() {
      const btns = [
        { id: 'undo', x: 758, y: 12, w: 80, h: 26, label: 'Undo (U)', disabled: !undoStack.length },
        { id: 'hint', x: 846, y: 12, w: 82, h: 26, label: 'Hint (H)', accent: '#38bdf8' }
      ];
      if (canAutoComplete() || autoRun) {
        btns.unshift({ id: 'auto', x: 632, y: 12, w: 118, h: 26, label: autoRun ? 'Completing…' : 'Auto Finish (A)', active: true, accent: '#f5b841' });
      }
      return btns;
    }

    function hitTest(x, y) {
      if (hk.hitRect(x, y, colX(0), topY, CW, CH)) return { area: 'stock' };
      if (waste.length) {
        const wx = wasteCardX(waste.length - 1);
        if (hk.hitRect(x, y, wx, topY, CW, CH)) return { area: 'waste' };
      }
      for (let f = 0; f < 4; f++) {
        if (hk.hitRect(x, y, colX(3 + f), topY, CW, CH)) return { area: 'found', col: f };
      }
      for (let i = 0; i < 7; i++) {
        const cx = colX(i), col = tab[i];
        if (!col.length) {
          if (hk.hitRect(x, y, cx, tabY, CW, CH)) return { area: 'tab', col: i, idx: -1 };
        } else {
          for (let j = col.length - 1; j >= 0; j--) {
            const cy = colCardY(i, j);
            const hHit = j === col.length - 1 ? CH : Math.max(14, colCardY(i, j + 1) - cy);
            if (hk.hitRect(x, y, cx, cy, CW, hHit)) return { area: 'tab', col: i, idx: j };
          }
        }
      }
      return null;
    }

    function handleDrop(d) {
      const bx = d.curX - d.offX, by = d.curY - d.offY;
      let best = null, bestArea = 0;
      const overlap = (ax, ay, aw, ah) => {
        const ox = Math.max(0, Math.min(bx + CW, ax + aw) - Math.max(bx, ax));
        const oy = Math.max(0, Math.min(by + CH, ay + ah) - Math.max(by, ay));
        return ox * oy;
      };
      if (d.cards.length === 1) {
        for (let f = 0; f < 4; f++) {
          const area = overlap(colX(3 + f), topY, CW, CH);
          if (area > bestArea && canPlaceOnFound(d.cards[0], f)) { bestArea = area; best = { area: 'found', col: f }; }
        }
      }
      for (let i = 0; i < 7; i++) {
        if (d.src.area === 'tab' && d.src.col === i) continue;
        const ty = tab[i].length ? colCardY(i, tab[i].length - 1) : tabY;
        const area = overlap(colX(i), ty, CW, CH + 26);
        if (area > bestArea && canPlaceOnTab(d.cards[0], i)) { bestArea = area; best = { area: 'tab', col: i }; }
      }
      if (best) return executeMove(d.src, best);
      return false;
    }

    function handleClick(hit, button) {
      if (!hit) { sel = null; return; }
      if (hit.area === 'stock') { drawFromStock(); return; }
      if (button === 2) {
        if (hit.area === 'waste' || hit.area === 'tab') sendToFoundation(hit);
        return;
      }
      const key = hit.area + ':' + (hit.col ?? '') + ':' + (hit.idx ?? '');
      const now = elapsed;
      const isDbl = lastClick.key === key && (now - lastClick.t) < 0.36;
      lastClick = { t: now, key };

      if (isDbl && (hit.area === 'waste' || hit.area === 'tab')) {
        if (sendToFoundation(hit)) { sel = null; return; }
      }

      if (sel) {
        if (sel.area === hit.area && sel.col === hit.col && sel.idx === hit.idx) {
          if (!sendToFoundation(sel)) sel = null;
          return;
        }
        if (executeMove(sel, hit)) return;
      }

      if (hit.area === 'waste' && waste.length) {
        sel = { area: 'waste' }; g.fx('tap');
      } else if (hit.area === 'tab' && hit.idx >= 0 && tab[hit.col][hit.idx].up) {
        sel = { area: 'tab', col: hit.col, idx: hit.idx }; g.fx('tap');
      } else if (hit.area === 'found' && found[hit.col].length) {
        sel = { area: 'found', col: hit.col }; g.fx('tap');
      } else {
        sel = null;
      }
    }

    deal();

    return {
      update(dt) {
        if (!won) elapsed += dt;
        fly.update(dt);
        cascade.update(dt);
        if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hint = null; }
        if (autoRun && !won) {
          autoTimer -= dt;
          if (autoTimer <= 0) { autoTimer = 0.085; stepAutoComplete(); }
        }
        if (won && winTimer > 0) {
          winTimer -= dt;
          if (winTimer <= 0) g.over('Royal Solitaire Cleared!', `${moves} moves · ${fmtTime(elapsed)}`);
        }
      },
      pointer(type, x, y, button) {
        mx = x; my = y;
        if (won) return;
        if (type === 'down') {
          for (const b of getButtons()) {
            if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
              if (b.id === 'undo') doUndo();
              else if (b.id === 'hint') triggerHint();
              else if (b.id === 'auto') { autoRun = true; autoTimer = 0.02; }
              return;
            }
          }
          const hit = hitTest(x, y);
          if (button === 2) { handleClick(hit, 2); return; }
          if (hit && hit.area !== 'stock') {
            let cards = null, sx = 0, sy = 0;
            if (hit.area === 'waste' && waste.length) {
              cards = [waste[waste.length - 1]]; sx = wasteCardX(waste.length - 1); sy = topY;
            } else if (hit.area === 'tab' && hit.idx >= 0 && tab[hit.col][hit.idx].up) {
              cards = tab[hit.col].slice(hit.idx); sx = colX(hit.col); sy = colCardY(hit.col, hit.idx);
            } else if (hit.area === 'found' && found[hit.col].length) {
              cards = [found[hit.col][found[hit.col].length - 1]]; sx = colX(3 + hit.col); sy = topY;
            }
            if (cards) {
              drag = { src: hit, cards, startX: x, startY: y, curX: x, curY: y, offX: x - sx, offY: y - sy, moved: false };
              return;
            }
          }
          handleClick(hit, button);
        } else if (type === 'move') {
          if (drag) {
            drag.curX = x; drag.curY = y;
            if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) > 7) { drag.moved = true; sel = null; }
          }
        } else if (type === 'up') {
          if (drag) {
            const d = drag; drag = null;
            if (d.moved) { if (!handleDrop(d)) g.fx('tap'); }
            else handleClick(d.src, 0);
          }
        }
      },
      cancel() { drag = null; },
      key(code) {
        if (won) return;
        if (code === 'KeyU' || code === 'KeyZ') { doUndo(); return; }
        if (code === 'KeyH') { triggerHint(); return; }
        if (code === 'KeyD') { drawFromStock(); return; }
        if (code === 'KeyA' && canAutoComplete()) { autoRun = true; autoTimer = 0.02; return; }
        if (code === 'KeyF') {
          if (sel) { sendToFoundation(sel); return; }
          if (cursor.area === 'tab' && tab[cursor.col].length) sendToFoundation({ area: 'tab', col: cursor.col, idx: tab[cursor.col].length - 1 });
          else if (waste.length) sendToFoundation({ area: 'waste' });
          return;
        }
        if (code >= 'Digit1' && code <= 'Digit7') {
          const ci = Number(code[5]) - 1;
          cursor = { area: 'tab', col: ci, idx: Math.max(0, tab[ci].length - 1) };
          if (sel) {
            if (!executeMove(sel, { area: 'tab', col: ci })) {
              const firstUp = tab[ci].findIndex(x => x.up);
              sel = firstUp >= 0 ? { area: 'tab', col: ci, idx: firstUp } : null;
            }
          } else {
            const firstUp = tab[ci].findIndex(x => x.up);
            if (firstUp >= 0) { sel = { area: 'tab', col: ci, idx: firstUp }; g.fx('tap'); }
          }
          return;
        }
        if (code === 'Digit8' || code === 'KeyW') {
          if (waste.length) { sel = { area: 'waste' }; g.fx('tap'); }
          return;
        }
        if (code === 'ArrowLeft') { cursor.col = (cursor.col + 6) % 7; cursor.idx = Math.max(0, tab[cursor.col].length - 1); g.fx('tap'); }
        else if (code === 'ArrowRight') { cursor.col = (cursor.col + 1) % 7; cursor.idx = Math.max(0, tab[cursor.col].length - 1); g.fx('tap'); }
        else if (code === 'ArrowUp' && cursor.area === 'tab') {
          const col = tab[cursor.col];
          if (cursor.idx > 0 && col[cursor.idx - 1]?.up) { cursor.idx--; g.fx('tap'); }
        } else if (code === 'ArrowDown' && cursor.area === 'tab') {
          const col = tab[cursor.col];
          if (cursor.idx < col.length - 1) { cursor.idx++; g.fx('tap'); }
        } else if (code === 'Space' || code === 'Enter') {
          const ci = cursor.col;
          if (sel) {
            if (sel.area === 'tab' && sel.col === ci && sel.idx === cursor.idx) sendToFoundation(sel);
            else if (!executeMove(sel, { area: 'tab', col: ci })) sel = null;
          } else if (tab[ci].length && tab[ci][cursor.idx]?.up) {
            sel = { area: 'tab', col: ci, idx: cursor.idx }; g.fx('tap');
          } else {
            drawFromStock();
          }
        }
      },
      draw() {
        drawParlorTable(c, ck, '#0f5138', '#06261a', '#f5c451');
        drawHudBar(c, hk, [
          { text: drawThree ? 'Draw 3' : 'Draw 1', w: 78, accent: '#f5b841', color: '#fde68a' },
          { text: 'Score ' + score, w: 108 },
          { text: 'Moves ' + moves, w: 94 },
          { text: fmtTime(elapsed), w: 74 },
          { text: 'Found ' + foundCount() + '/52', w: 104, color: '#86efac' }
        ], getButtons(), mx, my);

        const hovHit = !drag && !won && mx >= 0 ? hitTest(mx, my) : null;
        const isHintSrc = (a, col, idx) => hint && hint.src.area === a && (col == null || hint.src.col === col) && (idx == null || hint.src.idx === idx);
        const isHintDst = (a, col) => hint && hint.dst.area === a && (col == null || hint.dst.col === col);

        // Stock
        if (stock.length) {
          const hl = isHintSrc('stock') || (hovHit && hovHit.area === 'stock');
          for (let k = Math.min(2, stock.length - 1); k >= 1; k--) {
            ck.drawCard(colX(0) - k * 2, topY - k * 1.5, CW, CH, 1, 0, false, false, false);
          }
          ck.drawCard(colX(0), topY - (hovHit && hovHit.area === 'stock' ? 2 : 0), CW, CH, 1, 0, false, false, hl);
          rr(c, colX(0) + CW - 26, topY + CH - 22, 24, 18, 6, 'rgba(6,12,22,0.88)', 'rgba(245,196,81,0.5)', 1);
          txt(c, String(stock.length), colX(0) + CW - 14, topY + CH - 13, 11, '#fde68a', 'center', 800);
        } else {
          drawSlot(c, colX(0), topY, CW, CH, '↻', isHintSrc('stock') ? '#38bdf8' : 'rgba(245,196,81,0.4)');
        }

        // Waste
        drawSlot(c, colX(1), topY, CW, CH, '', 'rgba(255,255,255,0.12)', 'rgba(0,0,0,0.14)');
        const visStart = drawThree ? Math.max(0, waste.length - 3) : Math.max(0, waste.length - 1);
        for (let i = visStart; i < waste.length; i++) {
          if (drag && drag.moved && drag.src.area === 'waste' && i === waste.length - 1) continue;
          const isTop = i === waste.length - 1;
          const isSel = isTop && sel && sel.area === 'waste';
          const isHov = isTop && hovHit && hovHit.area === 'waste';
          const isHl = isTop && isHintSrc('waste');
          drawStackCard(c, ck, wasteCardX(i), topY - (isHov ? 4 : 0), CW, CH, waste[i], isSel, isHl || isHov, false);
        }

        // 4 Foundations
        for (let f = 0; f < 4; f++) {
          const fx = colX(3 + f), pile = found[f];
          const hlDst = isHintDst('found', f);
          drawSlot(c, fx, topY, CW, CH, 'A', hlDst ? '#38bdf8' : 'rgba(245,196,81,0.34)');
          if (pile.length) {
            const hideTop = drag && drag.moved && drag.src.area === 'found' && drag.src.col === f;
            const showIdx = hideTop ? pile.length - 2 : pile.length - 1;
            if (showIdx >= 0) {
              const isSel = !hideTop && sel && sel.area === 'found' && sel.col === f;
              drawStackCard(c, ck, fx, topY, CW, CH, pile[showIdx], isSel, hlDst, false);
            }
          }
        }

        // 7 Tableau columns
        for (let i = 0; i < 7; i++) {
          const cx = colX(i), col = tab[i];
          const hlDst = isHintDst('tab', i);
          drawSlot(c, cx, tabY, CW, CH, 'K', hlDst ? '#38bdf8' : 'rgba(245,196,81,0.22)', 'rgba(0,0,0,0.14)');
          for (let j = 0; j < col.length; j++) {
            if (drag && drag.moved && drag.src.area === 'tab' && drag.src.col === i && j >= drag.src.idx) break;
            const isHov = hovHit && hovHit.area === 'tab' && hovHit.col === i && hovHit.idx >= 0 && j >= hovHit.idx && col[hovHit.idx].up;
            const cy = colCardY(i, j) - (isHov ? 3 : 0);
            const isSel = sel && sel.area === 'tab' && sel.col === i && j >= sel.idx;
            const isHl = (isHintSrc('tab', i, j)) || (hlDst && j === col.length - 1);
            drawStackCard(c, ck, cx, cy, CW, CH, col[j], isSel, isHl || isHov, j < col.length - 1);
          }
          if (cursor.area === 'tab' && cursor.col === i) {
            const cy = col.length ? colCardY(i, clamp(cursor.idx, 0, col.length - 1)) : tabY;
            rr(c, cx - 3, cy - 3, CW + 6, CH + 6, 9, null, 'rgba(245,196,81,0.35)', 1.5);
          }
        }

        fly.draw(c, ck);
        cascade.draw(c, ck);

        // Dragging stack on top
        if (drag && drag.moved) {
          const bx = drag.curX - drag.offX, by = drag.curY - drag.offY;
          for (let k = 0; k < drag.cards.length; k++) {
            drawStackCard(c, ck, bx, by + k * 24, CW, CH, drag.cards[k], true, false, k < drag.cards.length - 1);
          }
        }

        if (won) hk.banner('ROYAL SOLITAIRE CLEARED!', `${moves} moves · ${fmtTime(elapsed)} · Score ${score}`, 1, '#f5b841');
      }
    };
  }

  registerGame({
    id: 'klondike',
    title: 'Royal Solitaire',
    cat: 'Cards',
    counterpart: 'Klondike Solitaire',
    create: createKlondike,
    description: 'Build four ascending suit foundations from Ace to King across seven velvet tableau columns with full Undo, Hint, and Auto-Finish.',
    guide: 'Click or drag|Move cards,Double-click / F|Send to foundation,D|Draw stock,1–7|Select column,Arrows + Space|Play by keyboard,U / Z|Undo,H|Hint,A|Auto-Finish',
    modes: ['Draw 1', 'Draw 3'],
    modeDetails: [
      'Turn one card at a time from the stock pile with unlimited passes through the deck.',
      'Classic casino challenge: deal three cards at a time from stock — only the topmost waste card is playable.'
    ],
    mastery: [
      'Double-click or press F on exposed cards to snap them onto foundations, and uncover hidden cards early.',
      'Build 12 cards onto the foundations in a single deal',
      'Clear all 52 cards to win Royal Solitaire',
      'Win in under 120 moves or conquer Draw 3 mode'
    ],
    playTips: 'Prioritize moves that flip face-down tableau cards over playing from the waste. Keep empty columns reserved for Kings that unlock buried cards.',
    aliases: 'solitaire klondike patience cards deck classic microsoft solitaire',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'KeyD', 'KeyU', 'KeyH', 'KeyF', 'KeyA'],
    cover(h) {
      coverBackdrop(h, '#093827', '#0e5239', '#041b12', '#f5c45144');
      coverCard(h, 175, 178 + h.float * 3, 94, 132, 'K', '♠', -0.22 + h.tilt * 0.03, true);
      coverCard(h, 252, 158 - h.float * 3, 94, 132, 'Q', '♥', -0.07 + h.tilt * 0.02, true);
      coverCard(h, 336, 158 + h.float * 2, 94, 132, 'J', '♣', 0.09 + h.tilt * 0.02, true);
      coverCard(h, 420, 176 - h.float * 3, 98, 136, 'A', '♦', 0.24 + h.tilt * 0.03, true, true);
      h.txt(h.c, 'ROYAL SOLITAIRE', 300, 274, 22, '#fde68a', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 2: spider — Spider Solitaire
  // =========================================================================
  function createSpider(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), cascade = createCascade(), sfx = parlorAudio(g);
    const CW = 76, CH = 102;
    const colX = i => 46 + i * 88;
    const topY = 52, tabY = 148;

    let tab = [], stock = [], completed = [];
    let undoStack = [], score = 500, moves = 0, elapsed = 0;
    let sel = null, drag = null, hint = null, hintTimer = 0;
    let warnText = '', warnTimer = 0, won = false, winTimer = 0;
    let mx = -1, my = -1, cursorCol = 0;
    let medalBronze = false;

    function deal() {
      const suitList = g.mode === 0 ? [0, 0, 0, 0, 0, 0, 0, 0]
        : g.mode === 1 ? [0, 0, 0, 0, 1, 1, 1, 1]
          : [0, 0, 1, 1, 2, 2, 3, 3];
      const deck = [];
      for (const s of suitList) for (let r = 1; r <= 13; r++) deck.push({ r, s, up: false });
      ck.shuffleDeck(deck);

      tab = Array.from({ length: 10 }, () => []);
      fly.clear(); cascade.clear();
      let p = 0;
      for (let i = 0; i < 10; i++) {
        const count = i < 4 ? 6 : 5;
        for (let j = 0; j < count; j++) {
          const card = deck[p++];
          card.up = j === count - 1;
          tab[i].push(card);
        }
      }
      for (let i = 0; i < 10; i++) {
        const topCard = tab[i][tab[i].length - 1];
        fly.add(topCard, 66, topY, colX(i), colCardY(i, tab[i].length - 1), CW, CH, 0.24, i * 0.025);
      }
      stock = deck.slice(p).map(x => ({ r: x.r, s: x.s, up: false }));
      completed = [];
      undoStack = [];
      score = 500; moves = 0; elapsed = 0;
      sel = null; drag = null; hint = null; hintTimer = 0;
      warnText = ''; warnTimer = 0; won = false; winTimer = 0;
      g.score(score);
      sfx.cardSlide();
    }

    function pushUndo() {
      undoStack.push({
        tab: tab.map(clonePile),
        stock: clonePile(stock),
        completed: completed.slice(),
        score, moves
      });
      if (undoStack.length > 100) undoStack.shift();
    }

    function doUndo() {
      if (!undoStack.length || won) return;
      const st = undoStack.pop();
      tab = st.tab; stock = st.stock; completed = st.completed;
      score = st.score; moves = st.moves;
      sel = null; drag = null; hint = null;
      g.score(score);
      g.fx('tap');
    }

    function colCardY(colIdx, cardIdx) {
      const col = tab[colIdx];
      let downN = 0, upN = 0;
      for (let i = 0; i < col.length - 1; i++) { if (col[i].up) upN++; else downN++; }
      const maxSpan = 528 - CH - tabY;
      let dStep = 10, uStep = 24;
      const need = downN * dStep + upN * uStep;
      if (need > maxSpan && need > 0) {
        const sc = maxSpan / need;
        dStep = Math.max(6, dStep * sc);
        uStep = Math.max(13, uStep * sc);
      }
      let y = tabY;
      for (let i = 0; i < cardIdx; i++) y += col[i].up ? uStep : dStep;
      return y;
    }

    function isMovableRun(colIdx, idx) {
      const col = tab[colIdx];
      if (idx < 0 || idx >= col.length || !col[idx].up) return false;
      for (let i = idx; i < col.length - 1; i++) {
        if (!col[i].up || !col[i + 1].up || col[i].s !== col[i + 1].s || col[i].r !== col[i + 1].r + 1) return false;
      }
      return true;
    }

    function canDrop(card, destCol) {
      const col = tab[destCol];
      if (!col.length) return true;
      return col[col.length - 1].r === card.r + 1;
    }

    function checkCompletedRuns() {
      let clearedAny = false;
      for (let i = 0; i < 10; i++) {
        const col = tab[i];
        while (col.length >= 13) {
          const start = col.length - 13;
          const suit = col[start].s;
          let ok = true;
          for (let k = 0; k < 13; k++) {
            const card = col[start + k];
            if (!card.up || card.s !== suit || card.r !== 13 - k) { ok = false; break; }
          }
          if (!ok) break;
          clearedAny = true;
          const slotIdx = completed.length;
          const slotX = 296 + slotIdx * 78;
          const runCards = col.splice(start, 13);
          completed.push(suit);
          for (let k = 12; k >= 0; k--) {
            fly.add(runCards[k], colX(i), colCardY(i, Math.min(start + k, col.length)), slotX, topY, 58, 80, 0.34, (12 - k) * 0.032);
          }
          if (col.length && !col[col.length - 1].up) col[col.length - 1].up = true;
          score += 100;
          g.score(score);
          g.fx('clear');
          g.chord?.([60 + slotIdx, 64 + slotIdx, 67 + slotIdx, 72 + slotIdx], 0.36, 'triangle', 0.24);
          g.ring?.(slotX + 29, topY + 40, '#f5b841', 88);
          g.burst(slotX + 29, topY + 40, '#f5b841', 26);
          g.popup(slotX + 29, topY + 55, 'RUN CLEARED! +100', '#fde047');
          if (completed.length >= 2 && !medalBronze) { medalBronze = true; g.medal(0); }
        }
      }
      if (completed.length === 8 && !won) {
        won = true; winTimer = 2.85;
        const modeBonus = g.mode === 0 ? 300 : g.mode === 1 ? 500 : 800;
        score += modeBonus;
        g.score(score);
        sfx.fanfareWin();
        g.medal(1);
        if (g.mode >= 1) g.medal(2);
        const launch = [];
        for (let r = 1; r <= 13; r++) {
          for (let s = 0; s < 8; s++) launch.push({ card: { r, s: completed[s], up: true }, x: 296 + s * 78, y: topY });
        }
        cascade.start(launch.slice(0, 52), CW, CH);
        for (let k = 0; k < 5; k++) g.burst(180 + k * 150, 220, '#f5b841', 24);
        g.popup(480, 210, 'SPIDER MASTER! +' + modeBonus, '#f5b841');
      }
      return clearedAny;
    }

    function moveStack(fromCol, fromIdx, toCol) {
      if (fromCol === toCol || !isMovableRun(fromCol, fromIdx)) return false;
      const moving = tab[fromCol].slice(fromIdx);
      if (!canDrop(moving[0], toCol)) return false;
      pushUndo();
      const sx = colX(fromCol), sy = colCardY(fromCol, fromIdx);
      const dy = colCardY(toCol, tab[toCol].length);
      tab[fromCol].splice(fromIdx);
      if (tab[fromCol].length && !tab[fromCol][tab[fromCol].length - 1].up) {
        tab[fromCol][tab[fromCol].length - 1].up = true;
      }
      for (const card of moving) tab[toCol].push(card);
      moves++;
      score = Math.max(0, score - 1);
      g.score(score);
      fly.add(moving[0], sx, sy, colX(toCol), dy, CW, CH, 0.16);
      g.fx('click');
      sel = null; hint = null;
      checkCompletedRuns();
      return true;
    }

    function dealRow() {
      if (won || stock.length < 10) return;
      const totalTab = tab.reduce((a, col) => a + col.length, 0);
      const hasEmpty = tab.some(col => col.length === 0);
      if (hasEmpty && totalTab >= 10) {
        warnText = 'Fill every empty column before dealing a new row!';
        warnTimer = 2.0;
        g.fx('hit');
        return;
      }
      pushUndo();
      for (let i = 0; i < 10; i++) {
        const card = stock.pop();
        card.up = true;
        const dy = colCardY(i, tab[i].length);
        tab[i].push(card);
        fly.add(card, 38 + Math.floor(stock.length / 10) * 14, topY, colX(i), dy, CW, CH, 0.24, i * 0.025);
      }
      moves++;
      sel = null; hint = null;
      g.fx('tap');
      checkCompletedRuns();
    }

    function findHint() {
      let best = null, bestPri = -1;
      for (let i = 0; i < 10; i++) {
        const col = tab[i];
        if (!col.length) continue;
        // Find top of deepest movable same-suit run at bottom of col i
        let start = col.length - 1;
        while (start > 0 && col[start - 1].up && col[start - 1].s === col[start].s && col[start - 1].r === col[start].r + 1) start--;
        const card = col[start];
        const parentSameSuit = start > 0 && col[start - 1].up && col[start - 1].s === card.s && col[start - 1].r === card.r + 1;
        for (let j = 0; j < 10; j++) {
          if (i === j || !canDrop(card, j)) continue;
          const dest = tab[j];
          if (dest.length === 0 && start === 0) continue; // pointless move to empty
          const sameSuitDest = dest.length > 0 && dest[dest.length - 1].s === card.s;
          let pri = 1;
          if (sameSuitDest) pri += 10;
          if (start > 0 && !col[start - 1].up) pri += 5;
          if (dest.length === 0) pri += 2;
          if (parentSameSuit && !sameSuitDest) pri = 0;
          if (pri > bestPri) { bestPri = pri; best = { fromCol: i, fromIdx: start, toCol: j }; }
        }
      }
      if (!best && stock.length >= 10) return { deal: true };
      return best;
    }

    function hitTest(x, y) {
      const dealsLeft = Math.floor(stock.length / 10);
      if (dealsLeft > 0 && hk.hitRect(x, y, 34, topY, 64 + dealsLeft * 14, 82)) return { area: 'stock' };
      for (let i = 0; i < 10; i++) {
        const cx = colX(i), col = tab[i];
        if (!col.length) {
          if (hk.hitRect(x, y, cx, tabY, CW, CH)) return { area: 'tab', col: i, idx: -1 };
        } else {
          for (let j = col.length - 1; j >= 0; j--) {
            const cy = colCardY(i, j);
            const hh = j === col.length - 1 ? CH : Math.max(12, colCardY(i, j + 1) - cy);
            if (hk.hitRect(x, y, cx, cy, CW, hh)) return { area: 'tab', col: i, idx: j };
          }
        }
      }
      return null;
    }

    function handleDrop(d) {
      const bx = d.curX - d.offX, by = d.curY - d.offY;
      let bestCol = -1, bestArea = 0;
      for (let i = 0; i < 10; i++) {
        if (i === d.col) continue;
        const ty = tab[i].length ? colCardY(i, tab[i].length - 1) : tabY;
        const ox = Math.max(0, Math.min(bx + CW, colX(i) + CW) - Math.max(bx, colX(i)));
        const oy = Math.max(0, Math.min(by + CH, ty + CH + 26) - Math.max(by, ty));
        const area = ox * oy;
        if (area > bestArea && canDrop(d.cards[0], i)) { bestArea = area; bestCol = i; }
      }
      if (bestCol >= 0) return moveStack(d.col, d.idx, bestCol);
      return false;
    }

    function getButtons() {
      return [
        { id: 'deal', x: 646, y: 12, w: 102, h: 26, label: `Deal (${Math.floor(stock.length / 10)})`, disabled: stock.length < 10, accent: '#f5b841' },
        { id: 'undo', x: 756, y: 12, w: 80, h: 26, label: 'Undo (U)', disabled: !undoStack.length },
        { id: 'hint', x: 844, y: 12, w: 84, h: 26, label: 'Hint (H)', accent: '#38bdf8' }
      ];
    }

    deal();

    return {
      update(dt) {
        if (!won) elapsed += dt;
        fly.update(dt);
        cascade.update(dt);
        if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hint = null; }
        if (warnTimer > 0) warnTimer -= dt;
        if (won && winTimer > 0) {
          winTimer -= dt;
          if (winTimer <= 0) g.over('Spider Cleared!', `8 Runs · ${moves} moves · ${fmtTime(elapsed)}`);
        }
      },
      pointer(type, x, y, button) {
        mx = x; my = y;
        if (won) return;
        if (type === 'down') {
          for (const b of getButtons()) {
            if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
              if (b.id === 'deal') dealRow();
              else if (b.id === 'undo') doUndo();
              else if (b.id === 'hint') { hint = findHint(); hintTimer = 2.4; g.fx(hint ? 'tap' : 'hit'); }
              return;
            }
          }
          const hit = hitTest(x, y);
          if (!hit) { sel = null; return; }
          if (hit.area === 'stock') { dealRow(); return; }
          if (hit.area === 'tab' && hit.idx >= 0 && isMovableRun(hit.col, hit.idx) && button === 0) {
            drag = {
              col: hit.col, idx: hit.idx, cards: tab[hit.col].slice(hit.idx),
              startX: x, startY: y, curX: x, curY: y,
              offX: x - colX(hit.col), offY: y - colCardY(hit.col, hit.idx), moved: false
            };
            return;
          }
          if (sel && hit.area === 'tab') {
            if (!moveStack(sel.col, sel.idx, hit.col)) sel = null;
          } else sel = null;
        } else if (type === 'move') {
          if (drag) {
            drag.curX = x; drag.curY = y;
            if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) > 7) { drag.moved = true; sel = null; }
          }
        } else if (type === 'up') {
          if (drag) {
            const d = drag; drag = null;
            if (d.moved) { if (!handleDrop(d)) g.fx('tap'); }
            else {
              if (sel) {
                if (sel.col === d.col && sel.idx === d.idx) sel = null;
                else if (!moveStack(sel.col, sel.idx, d.col)) { sel = { col: d.col, idx: d.idx }; g.fx('tap'); }
              } else { sel = { col: d.col, idx: d.idx }; g.fx('tap'); }
            }
          }
        }
      },
      cancel() { drag = null; },
      key(code) {
        if (won) return;
        if (code === 'KeyU' || code === 'KeyZ') { doUndo(); return; }
        if (code === 'KeyH') { hint = findHint(); hintTimer = 2.4; g.fx(hint ? 'tap' : 'hit'); return; }
        if (code === 'KeyD') { dealRow(); return; }
        let ci = -1;
        if (code >= 'Digit1' && code <= 'Digit9') ci = Number(code[5]) - 1;
        else if (code === 'Digit0') ci = 9;
        if (ci >= 0) {
          cursorCol = ci;
          if (sel) {
            if (!moveStack(sel.col, sel.idx, ci)) {
              const col = tab[ci];
              if (col.length) {
                let st = col.length - 1;
                while (st > 0 && isMovableRun(ci, st - 1)) st--;
                sel = { col: ci, idx: st }; g.fx('tap');
              } else sel = null;
            }
          } else {
            const col = tab[ci];
            if (col.length) {
              let st = col.length - 1;
              while (st > 0 && isMovableRun(ci, st - 1)) st--;
              sel = { col: ci, idx: st }; g.fx('tap');
            }
          }
          return;
        }
        if (code === 'ArrowLeft') { cursorCol = (cursorCol + 9) % 10; g.fx('tap'); }
        else if (code === 'ArrowRight') { cursorCol = (cursorCol + 1) % 10; g.fx('tap'); }
        else if (code === 'Space' || code === 'Enter') {
          if (sel) {
            if (sel.col === cursorCol) sel = null;
            else if (!moveStack(sel.col, sel.idx, cursorCol)) sel = null;
          } else if (tab[cursorCol].length) {
            let st = tab[cursorCol].length - 1;
            while (st > 0 && isMovableRun(cursorCol, st - 1)) st--;
            sel = { col: cursorCol, idx: st }; g.fx('tap');
          }
        }
      },
      draw() {
        drawParlorTable(c, ck, '#0d443c', '#051d1c', '#38bdf8');
        const modeName = ['1 Suit', '2 Suits', '4 Suits'][g.mode] || '1 Suit';
        drawHudBar(c, hk, [
          { text: modeName, w: 72, accent: '#f5b841', color: '#fde68a' },
          { text: 'Score ' + score, w: 102 },
          { text: 'Moves ' + moves, w: 94 },
          { text: 'Runs ' + completed.length + '/8', w: 92, color: '#86efac' },
          { text: fmtTime(elapsed), w: 70 }
        ], getButtons(), mx, my);

        const hovHit = !drag && !won && mx >= 0 ? hitTest(mx, my) : null;

        // Top Left: Stock deals
        const dealsLeft = Math.floor(stock.length / 10);
        if (dealsLeft > 0) {
          const stockHov = hovHit && hovHit.area === 'stock';
          for (let d = 0; d < dealsLeft; d++) {
            ck.drawCard(38 + d * 18, topY - (stockHov && d === dealsLeft - 1 ? 3 : 0), 58, 80, 1, 0, false, false, !!(hint && hint.deal && d === dealsLeft - 1) || (stockHov && d === dealsLeft - 1));
          }
          txt(c, dealsLeft + ' deals', 38 + (dealsLeft - 1) * 9 + 29, topY + 90, 11, '#cbd5e1', 'center', 700);
        } else {
          drawSlot(c, 38, topY, 58, 80, '0', 'rgba(255,255,255,0.16)');
        }

        // Top Right: 8 Completed K->A slots
        for (let i = 0; i < 8; i++) {
          const sx = 296 + i * 78;
          if (i < completed.length) {
            ck.drawCard(sx, topY, 58, 80, 13, completed[i], true, true, false);
          } else {
            drawSlot(c, sx, topY, 58, 80, 'K–A', 'rgba(245,196,81,0.22)');
          }
        }

        // 10 Tableau columns
        for (let i = 0; i < 10; i++) {
          const cx = colX(i), col = tab[i];
          const emptyWarn = warnTimer > 0 && col.length === 0;
          const isHintDst = hint && !hint.deal && hint.toCol === i;
          drawSlot(c, cx, tabY, CW, CH, String((i + 1) % 10),
            emptyWarn ? '#f59e0b' : isHintDst ? '#38bdf8' : 'rgba(245,196,81,0.2)',
            emptyWarn ? 'rgba(245,158,11,0.18)' : 'rgba(0,0,0,0.14)');
          for (let j = 0; j < col.length; j++) {
            if (drag && drag.moved && drag.col === i && j >= drag.idx) break;
            const isHov = hovHit && hovHit.area === 'tab' && hovHit.col === i && hovHit.idx >= 0 && j >= hovHit.idx && isMovableRun(i, hovHit.idx);
            const cy = colCardY(i, j) - (isHov ? 3 : 0);
            const isSel = sel && sel.col === i && j >= sel.idx;
            const isHl = (hint && !hint.deal && hint.fromCol === i && j >= hint.fromIdx) || (isHintDst && j === col.length - 1);
            drawStackCard(c, ck, cx, cy, CW, CH, col[j], isSel, isHl || isHov, j < col.length - 1);
          }
          if (cursorCol === i) {
            const cy = col.length ? colCardY(i, col.length - 1) : tabY;
            rr(c, cx - 3, cy - 3, CW + 6, CH + 6, 9, null, 'rgba(245,196,81,0.34)', 1.4);
          }
        }

        fly.draw(c, ck);
        cascade.draw(c, ck);

        if (drag && drag.moved) {
          const bx = drag.curX - drag.offX, by = drag.curY - drag.offY;
          for (let k = 0; k < drag.cards.length; k++) {
            drawStackCard(c, ck, bx, by + k * 21, CW, CH, drag.cards[k], true, false, k < drag.cards.length - 1);
          }
        }

        if (warnTimer > 0) {
          c.save();
          c.globalAlpha = Math.min(1, warnTimer * 2);
          rr(c, 250, 486, 460, 36, 10, 'rgba(120,53,15,0.94)', '#f59e0b', 1.8);
          txt(c, warnText, 480, 504, 14, '#fef3c7', 'center', 800);
          c.restore();
        }

        if (won) hk.banner('SPIDER SOLITAIRE CLEARED!', `All 8 K–A runs completed · ${moves} moves`, 1, '#f5b841');
      }
    };
  }

  registerGame({
    id: 'spider',
    title: 'Spider Solitaire',
    cat: 'Cards',
    counterpart: 'Spider Solitaire',
    create: createSpider,
    description: 'Assemble eight complete King-to-Ace same-suit runs across ten columns of two full decks with 1, 2, or 4-Suit difficulty.',
    guide: 'Click or drag|Move same-suit runs,D|Deal 10 new cards,1–9 / 0|Select columns 1–10,Arrows + Space|Keyboard play,U / Z|Undo,H|Hint',
    modes: ['1 Suit', '2 Suits', '4 Suits'],
    modeDetails: [
      'All 104 cards are Spades — ideal for mastering deep runs and empty-column strategy.',
      'Spades and Hearts alternate — mix suits to uncover hidden cards, then assemble pure runs.',
      'True master Spider with all four suits — plan every empty column before dealing!'
    ],
    mastery: [
      'Create an empty column as soon as possible — it acts as a temporary staging area to untangle mixed suits.',
      'Sweep 2 full King-to-Ace runs in one game',
      'Clear all 8 runs to win Spider Solitaire',
      'Win a full game in 2 Suits or 4 Suits mode'
    ],
    playTips: 'Any card can rest on the next higher rank regardless of suit, but only same-suit runs move together. Fill every empty column before clicking Deal.',
    aliases: 'spider solitaire two decks cards 104 patience',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'KeyD', 'KeyU', 'KeyH'],
    cover(h) {
      coverBackdrop(h, '#072a2a', '#0f4c46', '#041618', '#38bdf840');
      const ranks = ['K', 'Q', 'J', '10', '9', 'A'];
      for (let i = 0; i < ranks.length; i++) {
        coverCard(h, 130 + i * 68, 152 + Math.sin(i * 0.7 + h.time * 1.4) * 10 + h.float * 2, 82, 114, ranks[i], i === 4 ? '♥' : '♠', -0.18 + i * 0.072, true, i === 0 || i === 5);
      }
      h.txt(h.c, 'SPIDER SOLITAIRE', 300, 276, 22, '#7dd3fc', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 3: freecell — FreeCell (FreeCell Solitaire)
  // =========================================================================
  function createFreecell(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), cascade = createCascade(), sfx = parlorAudio(g);
    const CW = 78, CH = 104;
    const freeX = i => 46 + i * 90;
    const foundX = i => 566 + i * 90;
    const colX = i => 70 + i * 106;
    const topY = 52, tabY = 176;

    let free = [null, null, null, null], found = [[], [], [], []], tab = [];
    let undoStack = [], score = 0, moves = 0, elapsed = 0;
    let sel = null, drag = null, hint = null, hintTimer = 0;
    let autoTimer = 0, won = false, winTimer = 0;
    let mx = -1, my = -1, lastClick = { t: 0, key: '' }, cursorCol = 0;
    let medalBronze = false;

    function deal() {
      const deck = ck.shuffleDeck(ck.makeDeck(1));
      if (g.mode === 1) {
        const low = deck.filter(x => x.r <= 2);
        const rest = deck.filter(x => x.r > 2);
        deck.length = 0;
        deck.push(...rest.slice(0, 32), ...ck.shuffleDeck([...rest.slice(32), ...low]));
      }
      tab = Array.from({ length: 8 }, () => []);
      free = [null, null, null, null];
      found = [[], [], [], []];
      fly.clear(); cascade.clear();
      let p = 0;
      for (let i = 0; i < 8; i++) {
        const n = i < 4 ? 7 : 6;
        for (let j = 0; j < n; j++) {
          const card = deck[p++];
          card.up = true;
          tab[i].push(card);
        }
      }
      for (let i = 0; i < 8; i++) {
        const topCard = tab[i][tab[i].length - 1];
        fly.add(topCard, 441, topY, colX(i), colCardY(i, tab[i].length - 1), CW, CH, 0.24, i * 0.028);
      }
      undoStack = [];
      score = 0; moves = 0; elapsed = 0;
      sel = null; drag = null; hint = null; hintTimer = 0;
      won = false; winTimer = 0; autoTimer = 0.25;
      g.score(0);
      sfx.cardSlide();
    }

    function pushUndo() {
      undoStack.push({
        free: free.map(cloneCard),
        found: found.map(clonePile),
        tab: tab.map(clonePile),
        score, moves
      });
      if (undoStack.length > 120) undoStack.shift();
    }

    function doUndo() {
      if (!undoStack.length || won) return;
      const st = undoStack.pop();
      free = st.free; found = st.found; tab = st.tab;
      score = st.score; moves = st.moves;
      sel = null; drag = null; hint = null;
      autoTimer = 999; // pause auto-promote until next user move
      g.score(score);
      g.fx('tap');
    }

    function colCardY(colIdx, cardIdx) {
      const col = tab[colIdx];
      const maxSpan = 526 - CH - tabY;
      const step = col.length > 1 ? Math.min(27, maxSpan / (col.length - 1)) : 27;
      return tabY + cardIdx * Math.max(15, step);
    }

    function emptyFreeCount() {
      let n = 0;
      for (let i = 0; i < 4; i++) if (!free[i]) n++;
      return n;
    }

    function emptyColCount() {
      let n = 0;
      for (let i = 0; i < 8; i++) if (!tab[i].length) n++;
      return n;
    }

    function maxSupermove(destIsEmpty) {
      const ef = emptyFreeCount();
      let ec = emptyColCount();
      if (destIsEmpty) ec = Math.max(0, ec - 1);
      return (1 + ef) * (1 << ec);
    }

    function isValidRun(colIdx, idx) {
      const col = tab[colIdx];
      if (idx < 0 || idx >= col.length) return false;
      for (let i = idx; i < col.length - 1; i++) {
        if (isRed(col[i].s) === isRed(col[i + 1].s) || col[i].r !== col[i + 1].r + 1) return false;
      }
      return true;
    }

    function canPlaceOnTab(card, destCol) {
      const col = tab[destCol];
      if (!col.length) return true;
      const top = col[col.length - 1];
      return isRed(card.s) !== isRed(top.s) && card.r === top.r - 1;
    }

    function canPlaceOnFound(card, fIdx) {
      if (card.s !== fIdx) return false;
      return card.r === found[fIdx].length + 1;
    }

    function isSafeAuto(card) {
      if (!canPlaceOnFound(card, card.s)) return false;
      if (card.r <= 2) return true;
      const oppSuits = isRed(card.s) ? [0, 3] : [1, 2];
      return found[oppSuits[0]].length >= card.r - 1 && found[oppSuits[1]].length >= card.r - 1;
    }

    function foundCount() {
      return found[0].length + found[1].length + found[2].length + found[3].length;
    }

    function updateScore() {
      const fc = foundCount();
      if (fc >= 20 && !medalBronze) { medalBronze = true; g.medal(0); }
      score = fc * 15 + (won ? Math.max(100, 600 - moves * 4) : 0);
      g.score(score);
      if (fc === 52 && !won) {
        won = true; winTimer = 2.85;
        score = 52 * 15 + Math.max(100, 600 - moves * 4);
        g.score(score);
        g.fx('clear');
        sfx.fanfareWin();
        g.medal(1);
        if (moves <= 85) g.medal(2);
        const launch = [];
        for (let r = 0; r < 13; r++) {
          for (let f = 0; f < 4; f++) if (found[f][r]) launch.push({ card: found[f][r], x: foundX(f), y: topY });
        }
        cascade.start(launch, CW, CH);
        for (let i = 0; i < 4; i++) {
          g.burst(foundX(i) + CW / 2, topY + CH / 2, '#f5b841', 24);
          g.ring?.(foundX(i) + CW / 2, topY + CH / 2, '#f5b841', 90);
        }
        g.popup(480, 220, 'FREECELL SOLVED!', '#f5b841');
      }
    }

    function stepSafeAuto() {
      if (won) return;
      for (let i = 0; i < 4; i++) {
        if (free[i] && isSafeAuto(free[i])) {
          const card = free[i]; free[i] = null;
          found[card.s].push(card);
          fly.add(card, freeX(i), topY, foundX(card.s), topY, CW, CH, 0.16);
          g.fx('score');
          sfx.foundationClimb(card.r);
          g.ring?.(foundX(card.s) + CW / 2, topY + CH / 2, '#34d399', 62);
          updateScore();
          autoTimer = 0.10;
          return;
        }
      }
      for (let i = 0; i < 8; i++) {
        const col = tab[i];
        if (!col.length) continue;
        const card = col[col.length - 1];
        if (isSafeAuto(card)) {
          const sy = colCardY(i, col.length - 1);
          col.pop();
          found[card.s].push(card);
          fly.add(card, colX(i), sy, foundX(card.s), topY, CW, CH, 0.16);
          g.fx('score');
          sfx.foundationClimb(card.r);
          g.ring?.(foundX(card.s) + CW / 2, topY + CH / 2, '#34d399', 62);
          updateScore();
          autoTimer = 0.10;
          return;
        }
      }
      autoTimer = 999;
    }

    function executeMove(src, dst) {
      let moving = [], sx = 0, sy = 0;
      if (src.area === 'free') {
        if (!free[src.col]) return false;
        moving = [free[src.col]]; sx = freeX(src.col); sy = topY;
      } else if (src.area === 'tab') {
        if (!isValidRun(src.col, src.idx)) return false;
        moving = tab[src.col].slice(src.idx);
        sx = colX(src.col); sy = colCardY(src.col, src.idx);
      }
      if (!moving.length) return false;

      if (dst.area === 'found') {
        if (moving.length !== 1 || !canPlaceOnFound(moving[0], dst.col)) return false;
        pushUndo();
        if (src.area === 'free') free[src.col] = null;
        else tab[src.col].pop();
        found[dst.col].push(moving[0]);
        moves++;
        fly.add(moving[0], sx, sy, foundX(dst.col), topY, CW, CH, 0.16);
        g.fx('score');
        g.note?.(58 + moving[0].r * 2, 0.11, 'triangle', 0.15);
        sel = null; hint = null;
        updateScore();
        autoTimer = 0.14;
        return true;
      }

      if (dst.area === 'free') {
        if (moving.length !== 1 || free[dst.col]) return false;
        pushUndo();
        if (src.area === 'free') free[src.col] = null;
        else tab[src.col].pop();
        free[dst.col] = moving[0];
        moves++;
        fly.add(moving[0], sx, sy, freeX(dst.col), topY, CW, CH, 0.14);
        g.fx('click');
        sel = null; hint = null;
        autoTimer = 0.14;
        return true;
      }

      if (dst.area === 'tab') {
        if (src.area === 'tab' && src.col === dst.col) return false;
        const destEmpty = tab[dst.col].length === 0;
        const limit = maxSupermove(destEmpty);
        if (moving.length > limit) {
          g.popup(colX(dst.col) + CW / 2, tabY + 30, `Max move: ${limit} cards`, '#fb7185');
          g.fx('hit');
          return false;
        }
        if (!canPlaceOnTab(moving[0], dst.col)) return false;
        pushUndo();
        const dy = colCardY(dst.col, tab[dst.col].length);
        if (src.area === 'free') free[src.col] = null;
        else tab[src.col].splice(src.idx);
        for (const card of moving) tab[dst.col].push(card);
        moves++;
        fly.add(moving[0], sx, sy, colX(dst.col), dy, CW, CH, 0.15);
        g.fx('click');
        sel = null; hint = null;
        autoTimer = 0.14;
        return true;
      }
      return false;
    }

    function quickSend(src) {
      let card = null;
      if (src.area === 'free') card = free[src.col];
      else if (src.area === 'tab') {
        const col = tab[src.col];
        if (col.length && src.idx === col.length - 1) card = col[col.length - 1];
      }
      if (!card) return false;
      if (canPlaceOnFound(card, card.s)) return executeMove(src, { area: 'found', col: card.s });
      if (src.area === 'tab') {
        const emptyF = free.findIndex(x => !x);
        if (emptyF >= 0) return executeMove(src, { area: 'free', col: emptyF });
      }
      return false;
    }

    function findHint() {
      // 1. Any card to foundation
      for (let i = 0; i < 4; i++) if (free[i] && canPlaceOnFound(free[i], free[i].s)) return { src: { area: 'free', col: i }, dst: { area: 'found', col: free[i].s } };
      for (let i = 0; i < 8; i++) {
        const col = tab[i];
        if (col.length) {
          const top = col[col.length - 1];
          if (canPlaceOnFound(top, top.s)) return { src: { area: 'tab', col: i, idx: col.length - 1 }, dst: { area: 'found', col: top.s } };
        }
      }
      // 2. Free cell to non-empty tableau
      for (let i = 0; i < 4; i++) {
        if (!free[i]) continue;
        for (let j = 0; j < 8; j++) if (tab[j].length && canPlaceOnTab(free[i], j)) return { src: { area: 'free', col: i }, dst: { area: 'tab', col: j } };
      }
      // 3. Tableau run onto non-empty tableau
      for (let i = 0; i < 8; i++) {
        const col = tab[i];
        if (!col.length) continue;
        let st = col.length - 1;
        while (st > 0 && isValidRun(i, st - 1)) st--;
        const len = col.length - st;
        if (len <= maxSupermove(false)) {
          for (let j = 0; j < 8; j++) {
            if (i !== j && tab[j].length && canPlaceOnTab(col[st], j)) {
              return { src: { area: 'tab', col: i, idx: st }, dst: { area: 'tab', col: j } };
            }
          }
        }
      }
      // 4. Move blocking card to empty col or free cell
      const ef = free.findIndex(x => !x);
      if (ef >= 0) {
        for (let i = 0; i < 8; i++) if (tab[i].length > 1) return { src: { area: 'tab', col: i, idx: tab[i].length - 1 }, dst: { area: 'free', col: ef } };
      }
      return null;
    }

    function hitTest(x, y) {
      for (let i = 0; i < 4; i++) if (hk.hitRect(x, y, freeX(i), topY, CW, CH)) return { area: 'free', col: i };
      for (let i = 0; i < 4; i++) if (hk.hitRect(x, y, foundX(i), topY, CW, CH)) return { area: 'found', col: i };
      for (let i = 0; i < 8; i++) {
        const cx = colX(i), col = tab[i];
        if (!col.length) {
          if (hk.hitRect(x, y, cx, tabY, CW, CH)) return { area: 'tab', col: i, idx: -1 };
        } else {
          for (let j = col.length - 1; j >= 0; j--) {
            const cy = colCardY(i, j);
            const hh = j === col.length - 1 ? CH : Math.max(14, colCardY(i, j + 1) - cy);
            if (hk.hitRect(x, y, cx, cy, CW, hh)) return { area: 'tab', col: i, idx: j };
          }
        }
      }
      return null;
    }

    function handleDrop(d) {
      const bx = d.curX - d.offX, by = d.curY - d.offY;
      let best = null, bestArea = 0;
      const ov = (ax, ay, aw, ah) => Math.max(0, Math.min(bx + CW, ax + aw) - Math.max(bx, ax)) * Math.max(0, Math.min(by + CH, ay + ah) - Math.max(by, ay));
      if (d.cards.length === 1) {
        for (let i = 0; i < 4; i++) {
          const a = ov(foundX(i), topY, CW, CH);
          if (a > bestArea && canPlaceOnFound(d.cards[0], i)) { bestArea = a; best = { area: 'found', col: i }; }
          const fa = ov(freeX(i), topY, CW, CH);
          if (fa > bestArea && !free[i]) { bestArea = fa; best = { area: 'free', col: i }; }
        }
      }
      for (let i = 0; i < 8; i++) {
        if (d.src.area === 'tab' && d.src.col === i) continue;
        const ty = tab[i].length ? colCardY(i, tab[i].length - 1) : tabY;
        const a = ov(colX(i), ty, CW, CH + 26);
        if (a > bestArea && canPlaceOnTab(d.cards[0], i)) { bestArea = a; best = { area: 'tab', col: i }; }
      }
      if (best) return executeMove(d.src, best);
      return false;
    }

    function handleClick(hit, button) {
      if (!hit) { sel = null; return; }
      if (button === 2) { quickSend(hit); return; }
      const key = hit.area + ':' + hit.col + ':' + (hit.idx ?? '');
      const isDbl = lastClick.key === key && (elapsed - lastClick.t) < 0.36;
      lastClick = { t: elapsed, key };
      if (isDbl && (hit.area === 'free' || hit.area === 'tab')) {
        if (quickSend(hit)) { sel = null; return; }
      }
      if (sel) {
        if (sel.area === hit.area && sel.col === hit.col && sel.idx === hit.idx) {
          if (!quickSend(sel)) sel = null;
          return;
        }
        if (executeMove(sel, hit)) return;
      }
      if (hit.area === 'free' && free[hit.col]) { sel = { area: 'free', col: hit.col }; g.fx('tap'); }
      else if (hit.area === 'tab' && hit.idx >= 0 && isValidRun(hit.col, hit.idx)) { sel = { area: 'tab', col: hit.col, idx: hit.idx }; g.fx('tap'); }
      else sel = null;
    }

    function getButtons() {
      return [
        { id: 'undo', x: 756, y: 12, w: 80, h: 26, label: 'Undo (U)', disabled: !undoStack.length },
        { id: 'hint', x: 844, y: 12, w: 84, h: 26, label: 'Hint (H)', accent: '#38bdf8' }
      ];
    }

    deal();

    return {
      update(dt) {
        if (!won) elapsed += dt;
        fly.update(dt);
        cascade.update(dt);
        if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hint = null; }
        if (!won && autoTimer < 100) {
          autoTimer -= dt;
          if (autoTimer <= 0) stepSafeAuto();
        }
        if (won && winTimer > 0) {
          winTimer -= dt;
          if (winTimer <= 0) g.over('FreeCell Solved!', `${moves} moves · ${fmtTime(elapsed)}`);
        }
      },
      pointer(type, x, y, button) {
        mx = x; my = y;
        if (won) return;
        if (type === 'down') {
          for (const b of getButtons()) {
            if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
              if (b.id === 'undo') doUndo();
              else if (b.id === 'hint') { hint = findHint(); hintTimer = 2.4; g.fx(hint ? 'tap' : 'hit'); }
              return;
            }
          }
          const hit = hitTest(x, y);
          if (button === 2) { handleClick(hit, 2); return; }
          if (hit) {
            let cards = null, sx = 0, sy = 0;
            if (hit.area === 'free' && free[hit.col]) { cards = [free[hit.col]]; sx = freeX(hit.col); sy = topY; }
            else if (hit.area === 'tab' && hit.idx >= 0 && isValidRun(hit.col, hit.idx)) {
              cards = tab[hit.col].slice(hit.idx); sx = colX(hit.col); sy = colCardY(hit.col, hit.idx);
            }
            if (cards) {
              drag = { src: hit, cards, startX: x, startY: y, curX: x, curY: y, offX: x - sx, offY: y - sy, moved: false };
              return;
            }
          }
          handleClick(hit, button);
        } else if (type === 'move') {
          if (drag) {
            drag.curX = x; drag.curY = y;
            if (!drag.moved && Math.hypot(x - drag.startX, y - drag.startY) > 7) { drag.moved = true; sel = null; }
          }
        } else if (type === 'up') {
          if (drag) {
            const d = drag; drag = null;
            if (d.moved) { if (!handleDrop(d)) g.fx('tap'); }
            else handleClick(d.src, 0);
          }
        }
      },
      cancel() { drag = null; },
      key(code) {
        if (won) return;
        if (code === 'KeyU' || code === 'KeyZ') { doUndo(); return; }
        if (code === 'KeyH') { hint = findHint(); hintTimer = 2.4; g.fx(hint ? 'tap' : 'hit'); return; }
        if (code === 'KeyF') {
          if (sel) quickSend(sel);
          else if (tab[cursorCol].length) quickSend({ area: 'tab', col: cursorCol, idx: tab[cursorCol].length - 1 });
          return;
        }
        const freeKeys = ['KeyQ', 'KeyW', 'KeyE', 'KeyT'];
        const fi = freeKeys.indexOf(code);
        if (fi >= 0) {
          if (sel) {
            if (!executeMove(sel, { area: 'free', col: fi }) && free[fi]) { sel = { area: 'free', col: fi }; g.fx('tap'); }
          } else if (free[fi]) { sel = { area: 'free', col: fi }; g.fx('tap'); }
          return;
        }
        if (code >= 'Digit1' && code <= 'Digit8') {
          const ci = Number(code[5]) - 1;
          cursorCol = ci;
          if (sel) {
            if (!executeMove(sel, { area: 'tab', col: ci }) && tab[ci].length) {
              sel = { area: 'tab', col: ci, idx: tab[ci].length - 1 }; g.fx('tap');
            }
          } else if (tab[ci].length) {
            sel = { area: 'tab', col: ci, idx: tab[ci].length - 1 }; g.fx('tap');
          }
          return;
        }
        if (code === 'ArrowLeft') { cursorCol = (cursorCol + 7) % 8; g.fx('tap'); }
        else if (code === 'ArrowRight') { cursorCol = (cursorCol + 1) % 8; g.fx('tap'); }
        else if (code === 'Space' || code === 'Enter') {
          if (sel) {
            if (sel.area === 'tab' && sel.col === cursorCol) quickSend(sel);
            else if (!executeMove(sel, { area: 'tab', col: cursorCol })) sel = null;
          } else if (tab[cursorCol].length) {
            sel = { area: 'tab', col: cursorCol, idx: tab[cursorCol].length - 1 }; g.fx('tap');
          }
        }
      },
      draw() {
        drawParlorTable(c, ck, '#0d4a40', '#062022', '#34d399');
        drawHudBar(c, hk, [
          { text: g.mode === 1 ? 'Quick Deal' : 'Classic Deal', w: 98, accent: '#f5b841', color: '#fde68a' },
          { text: 'Moves ' + moves, w: 94 },
          { text: 'Found ' + foundCount() + '/52', w: 102, color: '#86efac' },
          { text: 'Supermove: ' + maxSupermove(false), w: 112, color: '#7dd3fc' },
          { text: fmtTime(elapsed), w: 72 }
        ], getButtons(), mx, my);

        const hovHit = !drag && !won && mx >= 0 ? hitTest(mx, my) : null;
        const isHS = (a, col, idx) => hint && hint.src.area === a && hint.src.col === col && (idx == null || hint.src.idx === idx);
        const isHD = (a, col) => hint && hint.dst.area === a && hint.dst.col === col;

        // 4 Free Cells
        const fLabels = ['Q', 'W', 'E', 'T'];
        for (let i = 0; i < 4; i++) {
          const x = freeX(i);
          drawSlot(c, x, topY, CW, CH, 'FREE ' + fLabels[i], isHD('free', i) ? '#38bdf8' : 'rgba(148,163,184,0.34)');
          if (free[i] && !(drag && drag.moved && drag.src.area === 'free' && drag.src.col === i)) {
            const isHov = hovHit && hovHit.area === 'free' && hovHit.col === i;
            drawStackCard(c, ck, x, topY - (isHov ? 4 : 0), CW, CH, free[i], sel && sel.area === 'free' && sel.col === i, isHS('free', i) || isHov, false);
          }
        }

        // Center crest
        rr(c, 422, topY + 14, 116, 76, 14, 'rgba(6,12,24,0.68)', 'rgba(245,196,81,0.36)', 1.3);
        txt(c, 'MAX STACK', 480, topY + 34, 11, '#94a3b8', 'center', 700);
        txt(c, String(maxSupermove(false)), 480, topY + 60, 28, '#fde68a', 'center', 900);
        txt(c, 'Auto-Safe ON', 480, topY + 81, 10, '#86efac', 'center', 700);

        // 4 Foundations
        for (let i = 0; i < 4; i++) {
          const x = foundX(i), pile = found[i];
          drawSlot(c, x, topY, CW, CH, SUITS[i], isHD('found', i) ? '#38bdf8' : (isRed(i) ? 'rgba(248,113,113,0.42)' : 'rgba(226,232,240,0.36)'));
          if (pile.length) {
            drawStackCard(c, ck, x, topY, CW, CH, pile[pile.length - 1], false, isHD('found', i), false);
          }
        }

        // 8 Tableau columns
        for (let i = 0; i < 8; i++) {
          const cx = colX(i), col = tab[i];
          const hlDst = isHD('tab', i);
          drawSlot(c, cx, tabY, CW, CH, String(i + 1), hlDst ? '#38bdf8' : 'rgba(245,196,81,0.2)', 'rgba(0,0,0,0.14)');
          for (let j = 0; j < col.length; j++) {
            if (drag && drag.moved && drag.src.area === 'tab' && drag.src.col === i && j >= drag.src.idx) break;
            const isHov = hovHit && hovHit.area === 'tab' && hovHit.col === i && hovHit.idx >= 0 && j >= hovHit.idx && isValidRun(i, hovHit.idx);
            const cy = colCardY(i, j) - (isHov ? 3 : 0);
            const isSel = sel && sel.area === 'tab' && sel.col === i && j >= sel.idx;
            const isHl = isHS('tab', i, j) || (hlDst && j === col.length - 1);
            drawStackCard(c, ck, cx, cy, CW, CH, col[j], isSel, isHl || isHov, j < col.length - 1);
          }
          if (cursorCol === i) {
            const cy = col.length ? colCardY(i, col.length - 1) : tabY;
            rr(c, cx - 3, cy - 3, CW + 6, CH + 6, 9, null, 'rgba(245,196,81,0.34)', 1.4);
          }
        }

        fly.draw(c, ck);
        cascade.draw(c, ck);

        if (drag && drag.moved) {
          const bx = drag.curX - drag.offX, by = drag.curY - drag.offY;
          for (let k = 0; k < drag.cards.length; k++) {
            drawStackCard(c, ck, bx, by + k * 23, CW, CH, drag.cards[k], true, false, k < drag.cards.length - 1);
          }
        }

        if (won) hk.banner('FREECELL SOLVED!', `${moves} moves · ${fmtTime(elapsed)} · Score ${score}`, 1, '#f5b841');
      }
    };
  }

  registerGame({
    id: 'freecell',
    title: 'FreeCell',
    cat: 'Cards',
    counterpart: 'FreeCell Solitaire',
    create: createFreecell,
    description: 'Pure open-information Solitaire! Use four Free Cells, real supermove math, and safe auto-promotion to build all four suits Ace to King.',
    guide: 'Click or drag|Move cards / supermoves,Double-click / F|Send to foundation or Free Cell,1–8|Tableau columns,Q W E T|Free Cells 1–4,U / Z|Undo,H|Hint',
    modes: ['Classic Deal', 'Quick Deal'],
    modeDetails: [
      'True random 52-card all-face-up deal — almost every single FreeCell layout is solvable!',
      'Aces and 2s start nearer the front of the columns for rapid combos and blazing-fast clears.'
    ],
    mastery: [
      'Keep Free Cells open as long as possible — every empty Free Cell and empty column multiplies your supermove capacity.',
      'Promote 20 cards to the suit foundations',
      'Solve a complete FreeCell deal',
      'Clear FreeCell in 85 moves or fewer'
    ],
    playTips: 'Your supermove size equals (1 + empty Free Cells) × 2^(empty columns). Double-click any top card to promote it or park it in an open Free Cell.',
    aliases: 'freecell free cell solitaire cards strategy open deck',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'KeyF', 'KeyU', 'KeyH'],
    cover(h) {
      coverBackdrop(h, '#062c30', '#0d4f49', '#04171a', '#34d39944');
      for (let i = 0; i < 4; i++) {
        h.rr(h.c, 74 + i * 54, 48, 44, 62, 7, 'rgba(0,0,0,0.28)', 'rgba(125,211,252,0.55)', 1.6);
        h.rr(h.c, 326 + i * 54, 48, 44, 62, 7, 'rgba(0,0,0,0.28)', 'rgba(245,196,81,0.55)', 1.6);
        h.txt(h.c, SUITS[i], 348 + i * 54, 80, 22, isRed(i) ? '#f87171' : '#e2e8f0', 'center', 800);
      }
      coverCard(h, 210, 194 + h.float * 3, 88, 122, 'A', '♠', -0.14 + h.tilt * 0.02, true, true);
      coverCard(h, 300, 182 - h.float * 3, 88, 122, '2', '♥', 0, true);
      coverCard(h, 390, 194 + h.float * 3, 88, 122, '3', '♣', 0.14 + h.tilt * 0.02, true);
      h.txt(h.c, 'FREECELL', 300, 282, 24, '#6ee7b7', 'center', 900);
    }
  });


  // =========================================================================
  // GAME 4: blackjack — Velvet Blackjack (Blackjack 21)
  // =========================================================================
  function createBlackjack(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), chipToss = createChipToss(), sfx = parlorAudio(g);
    const highRoller = g.mode === 1;
    const startBank = highRoller ? 5000 : 1000;
    const minBet = highRoller ? 50 : 10;
    const maxBet = highRoller ? 2500 : 500;
    const chips = highRoller
      ? [{ v: 50, col: '#ef4444' }, { v: 100, col: '#1e293b' }, { v: 250, col: '#8b5cf6' }, { v: 500, col: '#d97706' }]
      : [{ v: 10, col: '#3b82f6' }, { v: 25, col: '#16a34a' }, { v: 50, col: '#ef4444' }, { v: 100, col: '#1e293b' }];
    const CW = 82, CH = 114;

    let shoe = [], bankroll = startBank, bet = minBet, lastBet = minBet;
    let phase = 'bet'; // 'bet' | 'play' | 'dealer' | 'result' | 'ended'
    let dealer = [], dealerHidden = true;
    let hands = [], activeHand = 0;
    let dealerTimer = 0, shoeToast = 0, endedTimer = 0, animT = 0;
    let score = 0, handsWon = 0, handsPlayed = 0, streak = 0;
    let summaryText = '', summarySub = '', summaryCol = '#f5b841';
    let mx = -1, my = -1;
    let medal0 = false, medal1 = false, medal2 = false;

    function buildShoe(announce = false) {
      shoe = ck.shuffleDeck(ck.makeDeck(6));
      if (announce) { shoeToast = 2.4; g.fx('tap'); sfx.cardSlide(); }
    }

    function drawCardFromShoe(up = true) {
      if (shoe.length < 15) buildShoe(true);
      const card = shoe.pop();
      card.up = up;
      return card;
    }

    function bjVal(card) {
      return card.r === 1 ? 11 : Math.min(10, card.r);
    }

    function evalBJ(cards) {
      let total = 0, aces = 0;
      for (const card of cards) {
        if (card.r === 1) { total += 11; aces++; }
        else total += Math.min(10, card.r);
      }
      while (total > 21 && aces > 0) { total -= 10; aces--; }
      return {
        total,
        soft: aces > 0 && total <= 21,
        bj: cards.length === 2 && total === 21,
        bust: total > 21
      };
    }

    function handAnchorX(idx) {
      if (hands.length === 1) return 480;
      return idx === 0 ? 295 : 665;
    }

    function dealerCardPos(idx) {
      const start = 480 - ((dealer.length - 1) * 34 + CW) / 2;
      return [start + idx * 34, 60];
    }

    function playerCardPos(hIdx, cIdx) {
      const h = hands[hIdx];
      const cx = handAnchorX(hIdx);
      const spread = hands.length === 2 ? 26 : 32;
      const start = cx - ((h.cards.length - 1) * spread + CW) / 2;
      return [start + cIdx * spread, 272];
    }

    function addScorePoints(pts) {
      if (pts <= 0) return;
      score += Math.round(pts);
      g.score(score);
    }

    function checkBankrollMedals() {
      if (handsWon >= 3 && !medal0) { medal0 = true; g.medal(0); }
      if (bankroll >= startBank * 2 && !medal2) { medal2 = true; g.medal(2); }
    }

    function startDeal() {
      if (phase !== 'bet' || bet < minBet || bet > bankroll) return;
      if (shoe.length < 60) buildShoe(true);
      bankroll -= bet;
      lastBet = bet;
      handsPlayed++;
      dealer = [];
      dealerHidden = true;
      hands = [{ cards: [], bet, split: false, doubled: false, done: false, outcome: '', delta: 0 }];
      activeHand = 0;
      summaryText = ''; summarySub = '';

      const p1 = drawCardFromShoe(true);
      const d1 = drawCardFromShoe(true);
      const p2 = drawCardFromShoe(true);
      const d2 = drawCardFromShoe(false);
      hands[0].cards.push(p1, p2);
      dealer.push(d1, d2);

      const [px1, py1] = playerCardPos(0, 0);
      const [px2, py2] = playerCardPos(0, 1);
      const [dx1, dy1] = dealerCardPos(0);
      const [dx2, dy2] = dealerCardPos(1);
      fly.add(p1, 830, 55, px1, py1, CW, CH, 0.22, 0.0);
      fly.add(d1, 830, 55, dx1, dy1, CW, CH, 0.22, 0.08);
      fly.add(p2, 830, 55, px2, py2, CW, CH, 0.22, 0.16);
      fly.add(d2, 830, 55, dx2, dy2, CW, CH, 0.22, 0.24);
      g.fx('tap');

      const pe = evalBJ(hands[0].cards);
      const de = evalBJ(dealer);
      if (pe.bj || de.bj) {
        dealerHidden = false;
        dealer[1].up = true;
        resolveRound(true);
      } else {
        phase = 'play';
      }
    }

    function canDouble() {
      if (phase !== 'play') return false;
      const h = hands[activeHand];
      return h && h.cards.length === 2 && bankroll >= h.bet;
    }

    function canSplit() {
      if (phase !== 'play' || hands.length !== 1) return false;
      const h = hands[0];
      return h.cards.length === 2 && !h.split && bankroll >= h.bet && bjVal(h.cards[0]) === bjVal(h.cards[1]);
    }

    function advanceHand() {
      activeHand++;
      if (activeHand >= hands.length) {
        phase = 'dealer';
        dealerHidden = false;
        dealer[1].up = true;
        const anyLive = hands.some(h => !evalBJ(h.cards).bust);
        dealerTimer = anyLive ? 0.50 : 0.35;
        g.fx('tap');
      } else {
        const h = hands[activeHand];
        if (evalBJ(h.cards).total === 21) { h.done = true; advanceHand(); }
      }
    }

    function doHit() {
      if (phase !== 'play') return;
      const h = hands[activeHand];
      const card = drawCardFromShoe(true);
      h.cards.push(card);
      const [px, py] = playerCardPos(activeHand, h.cards.length - 1);
      fly.add(card, 830, 55, px, py, CW, CH, 0.20);
      g.fx('click');
      const ev = evalBJ(h.cards);
      if (ev.bust) {
        h.done = true;
        g.fx('hit');
        g.shake(4);
        g.popup(handAnchorX(activeHand), 255, 'BUST!', '#fb7185');
        advanceHand();
      } else if (ev.total === 21) {
        h.done = true;
        g.fx('score');
        g.popup(handAnchorX(activeHand), 255, '21!', '#fde047');
        advanceHand();
      }
    }

    function doStand() {
      if (phase !== 'play') return;
      hands[activeHand].done = true;
      g.fx('tap');
      advanceHand();
    }

    function doDouble() {
      if (!canDouble()) return;
      const h = hands[activeHand];
      bankroll -= h.bet;
      chipToss.toss(480, 490, handAnchorX(activeHand), 392, '$' + h.bet, '#38bdf8', 20, 0.30);
      sfx.chipClink();
      h.bet *= 2;
      h.doubled = true;
      const card = drawCardFromShoe(true);
      h.cards.push(card);
      const [px, py] = playerCardPos(activeHand, h.cards.length - 1);
      fly.add(card, 830, 55, px, py, CW, CH, 0.22);
      g.fx('score');
      g.ring?.(handAnchorX(activeHand), 330, '#38bdf8', 95);
      g.popup(handAnchorX(activeHand), 252, 'DOUBLE DOWN!', '#38bdf8');
      h.done = true;
      if (evalBJ(h.cards).bust) { g.fx('hit'); g.shake(4); }
      advanceHand();
    }

    function doSplit() {
      if (!canSplit()) return;
      const h0 = hands[0];
      bankroll -= h0.bet;
      chipToss.toss(480, 490, 665, 392, '$' + h0.bet, '#c084fc', 20, 0.32);
      sfx.chipClink();
      const cA = h0.cards[0], cB = h0.cards[1];
      const dA = drawCardFromShoe(true), dB = drawCardFromShoe(true);
      hands = [
        { cards: [cA, dA], bet: h0.bet, split: true, doubled: false, done: false, outcome: '', delta: 0 },
        { cards: [cB, dB], bet: h0.bet, split: true, doubled: false, done: false, outcome: '', delta: 0 }
      ];
      activeHand = 0;
      const [x0, y0] = playerCardPos(0, 1);
      const [x1, y1] = playerCardPos(1, 1);
      fly.add(dA, 830, 55, x0, y0, CW, CH, 0.22, 0.0);
      fly.add(dB, 830, 55, x1, y1, CW, CH, 0.22, 0.10);
      g.fx('score');
      g.chord?.([62, 66, 69], 0.25, 'triangle', 0.18);
      g.popup(480, 240, 'SPLIT PAIR!', '#f5b841');
      if (evalBJ(hands[0].cards).total === 21) { hands[0].done = true; advanceHand(); }
    }

    function resolveRound(naturalCheck = false) {
      phase = 'result';
      const de = evalBJ(dealer);
      let netProfit = 0, winsHere = 0, lossesHere = 0, gotBJ = false;
      const scale = highRoller ? 0.2 : 1;

      for (let i = 0; i < hands.length; i++) {
        const h = hands[i];
        const pe = evalBJ(h.cards);
        const isNatBJ = naturalCheck && !h.split && pe.bj;
        if (pe.bust) {
          h.outcome = 'BUST'; h.delta = -h.bet; lossesHere++;
        } else if (isNatBJ && !de.bj) {
          const winAmt = Math.floor(h.bet * 1.5);
          bankroll += h.bet + winAmt;
          h.outcome = `BLACKJACK +$${winAmt}`; h.delta = winAmt;
          netProfit += winAmt; winsHere++; gotBJ = true;
          addScorePoints(winAmt * scale + 150);
          if (!medal1) { medal1 = true; g.medal(1); }
          g.burst(handAnchorX(i), 300, '#f5b841', 28);
          for (let k = 0; k < 3; k++) chipToss.toss(480, 110, handAnchorX(i) + (k - 1) * 18, 392, 'BJ', '#d97706', 18, 0.36, k * 0.06);
        } else if (de.bj && !isNatBJ) {
          h.outcome = 'DEALER BJ'; h.delta = -h.bet; lossesHere++;
        } else if (de.bust || pe.total > de.total) {
          bankroll += h.bet * 2;
          h.outcome = `WIN +$${h.bet}`; h.delta = h.bet;
          netProfit += h.bet; winsHere++;
          addScorePoints(h.bet * scale + 25 * Math.min(streak + 1, 5));
          if ((h.doubled || h.split) && !medal1) { medal1 = true; g.medal(1); }
          g.burst(handAnchorX(i), 300, '#4ade80', 16);
          chipToss.toss(480, 110, handAnchorX(i), 392, '$' + h.bet, '#16a34a', 18, 0.34);
        } else if (pe.total === de.total) {
          bankroll += h.bet;
          h.outcome = 'PUSH'; h.delta = 0;
        } else {
          h.outcome = 'LOSE'; h.delta = -h.bet; lossesHere++;
        }
      }

      if (winsHere > 0 && lossesHere === 0) {
        handsWon += winsHere;
        streak++;
        g.fx('clear');
        if (gotBJ) sfx.blackjackFanfare(480, 310);
        else { sfx.fanfareWin(); sfx.chipClink(); }
        summaryText = gotBJ ? 'BLACKJACK! 3:2 PAYOUT' : `YOU WIN +$${netProfit}`;
        summaryCol = '#f5b841';
      } else if (winsHere > 0 && lossesHere > 0) {
        handsWon += winsHere;
        summaryText = netProfit >= 0 ? `SPLIT RESULT +$${netProfit}` : `SPLIT RESULT -$${Math.abs(netProfit)}`;
        summaryCol = '#38bdf8';
        g.fx('score'); sfx.chipClink();
      } else if (lossesHere === 0) {
        summaryText = 'PUSH — BET RETURNED';
        summaryCol = '#cbd5e1';
        g.fx('tap');
      } else {
        streak = 0;
        summaryText = de.bj ? 'DEALER BLACKJACK' : de.bust ? 'BUST' : 'DEALER WINS';
        summaryCol = '#fb7185';
        g.fx('hit');
      }
      summarySub = `Dealer ${de.bust ? 'Bust (' + de.total + ')' : de.total} · Bankroll $${bankroll.toLocaleString()}`;
      checkBankrollMedals();

      if (bankroll < minBet) {
        phase = 'ended';
        endedTimer = 1.65;
        summaryText = 'BANKROLL DEPLETED';
        summarySub = `Finished after ${handsPlayed} hands · ${handsWon} won`;
      }
    }

    function nextHand() {
      if (phase !== 'result') return;
      phase = 'bet';
      bet = clamp(lastBet, minBet, Math.min(maxBet, bankroll));
      dealer = [];
      hands = [];
      g.fx('tap');
    }

    function cashOut() {
      if (phase !== 'bet' || handsPlayed === 0) return;
      phase = 'ended';
      endedTimer = 0.2;
      const profit = bankroll - startBank;
      if (profit > 0) addScorePoints(profit * (highRoller ? 0.2 : 1));
      g.over('Cashed Out!', `Final Bankroll $${bankroll.toLocaleString()} · ${handsWon} hands won`);
    }

    function getBetButtons() {
      return [
        { id: 'clear', x: 112, y: 472, w: 84, h: 38, label: 'Clear', disabled: bet <= 0 },
        { id: 'rebet', x: 204, y: 472, w: 94, h: 38, label: 'Rebet', disabled: lastBet > bankroll },
        { id: 'max', x: 634, y: 472, w: 96, h: 38, label: 'Max Bet', disabled: bankroll < minBet },
        { id: 'deal', x: 740, y: 468, w: 170, h: 46, label: 'DEAL (Space)', active: true, accent: '#f5b841', disabled: bet < minBet || bet > bankroll }
      ];
    }

    function getPlayButtons() {
      return [
        { id: 'hit', x: 202, y: 470, w: 130, h: 44, label: 'HIT (H)', active: true, accent: '#22c55e' },
        { id: 'stand', x: 346, y: 470, w: 130, h: 44, label: 'STAND (S)', active: true, accent: '#f5b841' },
        { id: 'double', x: 490, y: 470, w: 134, h: 44, label: 'DOUBLE (D)', accent: '#38bdf8', disabled: !canDouble() },
        { id: 'split', x: 638, y: 470, w: 120, h: 44, label: 'SPLIT (X)', accent: '#c084fc', disabled: !canSplit() }
      ];
    }

    buildShoe(false);

    return {
      update(dt) {
        animT += dt;
        fly.update(dt);
        chipToss.update(dt);
        if (shoeToast > 0) shoeToast -= dt;
        if (phase === 'dealer') {
          dealerTimer -= dt;
          if (dealerTimer <= 0) {
            const anyLive = hands.some(h => !evalBJ(h.cards).bust);
            const de = evalBJ(dealer);
            if (anyLive && de.total < 17) {
              const card = drawCardFromShoe(true);
              dealer.push(card);
              const [dx, dy] = dealerCardPos(dealer.length - 1);
              fly.add(card, 830, 55, dx, dy, CW, CH, 0.22);
              g.fx('click'); sfx.cardSlide();
              dealerTimer = 0.48;
            } else {
              resolveRound(false);
            }
          }
        } else if (phase === 'ended' && endedTimer > 0) {
          endedTimer -= dt;
          if (endedTimer <= 0) g.over('Table Session Over', `${handsWon} wins in ${handsPlayed} hands`);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down') return;
        if (phase === 'bet') {
          if (handsPlayed > 0 && hk.hitRect(x, y, 814, 12, 114, 26)) { cashOut(); return; }
          for (let i = 0; i < chips.length; i++) {
            const cx = 356 + i * 74, cy = 491;
            if (Math.hypot(x - cx, y - cy) <= 28) {
              const lim = Math.min(maxBet, bankroll);
              if (bet < lim) {
                bet = Math.min(lim, bet + chips[i].v);
                chipToss.toss(cx, cy, 480, 400, chips[i].v, chips[i].col, 22, 0.28);
                sfx.chipClink();
                g.fx('tap');
              }
              return;
            }
          }
          for (const b of getBetButtons()) {
            if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
              if (b.id === 'clear') { bet = 0; g.fx('tap'); }
              else if (b.id === 'rebet') { bet = clamp(lastBet, minBet, Math.min(maxBet, bankroll)); sfx.chipClink(); g.fx('tap'); }
              else if (b.id === 'max') { bet = Math.min(maxBet, bankroll); sfx.chipClink(); g.fx('tap'); }
              else if (b.id === 'deal') startDeal();
              return;
            }
          }
        } else if (phase === 'play') {
          for (const b of getPlayButtons()) {
            if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
              if (b.id === 'hit') doHit();
              else if (b.id === 'stand') doStand();
              else if (b.id === 'double') doDouble();
              else if (b.id === 'split') doSplit();
              return;
            }
          }
        } else if (phase === 'result') {
          if (hk.hitRect(x, y, 365, 466, 230, 48)) nextHand();
        }
      },
      key(code) {
        if (phase === 'bet') {
          if (code === 'Space' || code === 'Enter') { if (bet < minBet) bet = Math.min(minBet, bankroll); startDeal(); }
          else if (code >= 'Digit1' && code <= 'Digit4') {
            const idx = Number(code[5]) - 1, ch = chips[idx];
            bet = Math.min(Math.min(maxBet, bankroll), bet + ch.v);
            chipToss.toss(356 + idx * 74, 491, 480, 400, ch.v, ch.col, 22, 0.28);
            sfx.chipClink(); g.fx('tap');
          } else if (code === 'Backspace' || code === 'KeyC') { bet = 0; g.fx('tap'); }
          else if (code === 'KeyM') { bet = Math.min(maxBet, bankroll); sfx.chipClink(); g.fx('tap'); }
          else if (code === 'KeyQ' && handsPlayed > 0) cashOut();
        } else if (phase === 'play') {
          if (code === 'KeyH' || code === 'Space') doHit();
          else if (code === 'KeyS' || code === 'Enter') doStand();
          else if (code === 'KeyD') doDouble();
          else if (code === 'KeyX') doSplit();
        } else if (phase === 'result') {
          if (code === 'Space' || code === 'Enter') nextHand();
        }
      },
      draw() {
        drawParlorTable(c, ck, highRoller ? '#3a1020' : '#0b4a33', highRoller ? '#17060d' : '#041f16', '#f5c451');
        // Curved casino table arc
        c.save();
        c.beginPath();
        c.arc(480, -105, 470, 0.28 * Math.PI, 0.72 * Math.PI);
        c.strokeStyle = 'rgba(245,196,81,0.24)'; c.lineWidth = 2.5; c.stroke();
        c.beginPath();
        c.arc(480, -105, 444, 0.29 * Math.PI, 0.71 * Math.PI);
        c.strokeStyle = 'rgba(245,196,81,0.12)'; c.lineWidth = 1.2; c.stroke();
        txt(c, 'BLACKJACK PAYS 3 TO 2  ·  DEALER STANDS ON ALL 17s', 480, 226, 13, 'rgba(245,196,81,0.46)', 'center', 800);
        c.restore();

        // 6-deck shoe graphic top-right
        rr(c, 818, 56, 98, 66, 10, 'rgba(10,16,28,0.82)', 'rgba(245,196,81,0.38)', 1.4);
        for (let k = 0; k < 3; k++) rr(c, 828 + k * 2, 62 + k, 20, 26, 3, '#1e3a6e', '#93c5fd', 0.8);
        txt(c, 'SHOE', 882, 72, 10, '#94a3b8', 'center', 800);
        txt(c, String(shoe.length), 882, 90, 16, '#fde68a', 'center', 900);
        txt(c, 'cards left', 868, 111, 9.5, '#cbd5e1', 'center', 700);

        const hudBtns = phase === 'bet' && handsPlayed > 0
          ? [{ id: 'cash', x: 814, y: 12, w: 114, h: 26, label: 'Cash Out (Q)', accent: '#4ade80' }]
          : [];
        drawHudBar(c, hk, [
          { text: highRoller ? 'High Roller' : 'Casino Table', w: 108, accent: '#f5b841', color: '#fde68a' },
          { text: 'Bank $' + bankroll.toLocaleString(), w: 132, color: '#86efac' },
          { text: 'Wins ' + handsWon, w: 84 },
          { text: 'Streak ' + streak, w: 88, color: streak >= 3 ? '#fde047' : '#e2e8f0' }
        ], hudBtns, mx, my);

        // Dealer hand
        if (dealer.length) {
          if (phase === 'dealer') drawSpotlight(c, 480, 118, 150, '#f5c451', animT);
          for (let i = 0; i < dealer.length; i++) {
            const [dx, dy] = dealerCardPos(i);
            const show = !(i === 1 && dealerHidden);
            ck.drawCard(dx, dy, CW, CH, dealer[i].r, dealer[i].s, show, false, false);
          }
          const dv = dealerHidden ? bjVal(dealer[0]) + ' + ?' : (() => {
            const e = evalBJ(dealer);
            return e.bust ? `BUST (${e.total})` : (e.soft ? `Soft ${e.total}` : String(e.total));
          })();
          hk.pill(414, 180, 132, 24, 'DEALER: ' + dv, '#f5b841');
        } else {
          drawSpotlight(c, 480, 400, 110, '#f5c451', animT);
          drawSlot(c, 439, 60, CW, CH, '21', 'rgba(245,196,81,0.24)');
          txt(c, 'PLACE YOUR WAGER', 480, 304, 22, '#fde68a', 'center', 900);
          txt(c, `Min $${minBet}  ·  Max $${maxBet.toLocaleString()}`, 480, 333, 14, '#cbd5e1', 'center', 600);
          c.save();
          c.beginPath(); c.arc(480, 400, 42, 0, Math.PI * 2);
          c.fillStyle = 'rgba(0,0,0,0.26)'; c.fill();
          c.lineWidth = 2.2; c.strokeStyle = 'rgba(245,196,81,0.6)'; c.stroke();
          c.restore();
          if (bet > 0) ck.drawChip(480, 400, 28, '$' + bet, '#d97706');
          else txt(c, 'BET', 480, 400, 13, 'rgba(245,196,81,0.55)', 'center', 800);
        }

        // Player hands
        for (let hi = 0; hi < hands.length; hi++) {
          const h = hands[hi], cx = handAnchorX(hi);
          const isAct = phase === 'play' && hi === activeHand;
          if (isAct) {
            drawSpotlight(c, cx, 334, 155, '#f5c451', animT);
            rr(c, cx - 148, 264, 296, 178, 16, 'rgba(245,196,81,0.08)', 'rgba(245,196,81,0.78)', 2);
          }
          for (let ci = 0; ci < h.cards.length; ci++) {
            const [px, py] = playerCardPos(hi, ci);
            ck.drawCard(px, py, CW, CH, h.cards[ci].r, h.cards[ci].s, true, isAct && ci === h.cards.length - 1, false);
          }
          const ev = evalBJ(h.cards);
          const lbl = ev.bust ? `BUST (${ev.total})` : (ev.bj && !h.split ? 'BLACKJACK!' : (ev.soft ? `Soft ${ev.total}` : String(ev.total)));
          const badgeCol = ev.bust ? '#ef4444' : ev.total === 21 ? '#f5b841' : '#38bdf8';
          hk.pill(cx - 72, 394, 144, 24, lbl + '  ·  $' + h.bet, badgeCol);
          if (h.outcome) {
            const oc = h.delta > 0 ? '#4ade80' : h.delta < 0 ? '#fb7185' : '#cbd5e1';
            rr(c, cx - 86, 424, 172, 24, 8, 'rgba(6,12,24,0.9)', oc, 1.4);
            txt(c, h.outcome, cx, 436.5, 13, oc, 'center', 900);
          }
        }

        // Bottom controls
        rr(c, 22, 456, 916, 68, 14, 'rgba(6,10,18,0.88)', 'rgba(245,196,81,0.26)', 1.3);
        if (phase === 'bet') {
          for (let i = 0; i < chips.length; i++) {
            const ch = chips[i], cx = 356 + i * 74, cy = 491;
            const hov = Math.hypot(mx - cx, my - cy) <= 28;
            ck.drawChip(cx, cy - (hov ? 5 : 0), 25, ch.v, ch.col);
            txt(c, String(i + 1), cx + 19, cy - 19, 10, '#94a3b8', 'center', 800);
          }
          for (const b of getBetButtons()) {
            const hov = !b.disabled && hk.hitRect(mx, my, b.x, b.y, b.w, b.h);
            hk.button(b.x, b.y, b.w, b.h, b.label, !b.disabled && (b.active || hov), b.accent || '#38bdf8');
          }
        } else if (phase === 'play') {
          for (const b of getPlayButtons()) {
            const hov = !b.disabled && hk.hitRect(mx, my, b.x, b.y, b.w, b.h);
            rr(c, b.x, b.y, b.w, b.h, 10,
              b.disabled ? 'rgba(15,23,42,0.45)' : (b.active || hov ? b.accent : 'rgba(15,23,42,0.92)'),
              b.disabled ? 'rgba(255,255,255,0.08)' : (b.accent || '#fff'), b.active || hov ? 2 : 1.3);
            txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 14,
              b.disabled ? '#475569' : (b.active || hov ? '#06121f' : '#f8fafc'), 'center', 800);
          }
        } else if (phase === 'dealer') {
          txt(c, 'Dealer drawing…', 480, 491, 16, '#fde68a', 'center', 800);
        } else if (phase === 'result') {
          const hov = hk.hitRect(mx, my, 365, 466, 230, 48);
          hk.button(365, 466, 230, 48, 'NEXT HAND (Space)', true, hov ? '#fde047' : '#f5b841');
        }

        if (summaryText && (phase === 'result' || phase === 'ended')) {
          rr(c, 250, 209, 460, 50, 12, 'rgba(6,11,20,0.94)', summaryCol, 2);
          txt(c, summaryText, 480, 226, 18, summaryCol, 'center', 900);
          txt(c, summarySub, 480, 246, 12, '#e2e8f0', 'center', 600);
        }

        if (shoeToast > 0) {
          rr(c, 340, 52, 280, 28, 8, 'rgba(15,23,42,0.92)', '#38bdf8', 1.4);
          txt(c, 'Fresh 6-Deck Shoe Shuffled!', 480, 66.5, 13, '#bae6fd', 'center', 800);
        }

        fly.draw(c, ck);
        chipToss.draw(c, ck);
      }
    };
  }

  registerGame({
    id: 'blackjack',
    title: 'Velvet Blackjack',
    cat: 'Cards',
    counterpart: 'Blackjack 21',
    create: createBlackjack,
    description: 'Step up to the velvet 21 table! Wager casino chips against a 6-deck shoe with Hit, Stand, Double Down, Split pairs, and 3:2 natural Blackjacks.',
    guide: 'Click chips / 1–4|Build wager,Space / Enter|Deal / Hit / Stand,H|Hit,S|Stand,D|Double Down,X|Split pair,Q|Cash Out',
    modes: ['Casino Table', 'High Roller'],
    modeDetails: [
      'Start with $1,000 bankroll and $10–$500 table limits on emerald casino velvet.',
      'VIP crimson salon with $5,000 bankroll and high-stakes $50–$2,500 limits!'
    ],
    mastery: [
      'Double Down on 10 or 11 against weak dealer upcards (2–6), and always Split Aces and 8s.',
      'Win 3 hands at the Blackjack table',
      'Land a 3:2 Natural Blackjack or win a Doubled / Split hand',
      'Double your starting bankroll ($2,000 Casino / $10,000 High Roller)'
    ],
    playTips: 'Dealer stands on all 17s. Watch Soft totals when holding an Ace — hitting a Soft 17 or lower can never bust!',
    aliases: 'blackjack 21 casino twenty one cards gambling hit stand split double',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'Enter', 'KeyH', 'KeyS', 'KeyD', 'KeyX'],
    cover(h) {
      coverBackdrop(h, '#052b1e', '#0c4e36', '#03150f', '#f5c45148');
      coverCard(h, 250, 148 + h.float * 3, 108, 150, 'A', '♠', -0.18 + h.tilt * 0.03, true, true);
      coverCard(h, 342, 144 - h.float * 3, 108, 150, 'J', '♥', 0.14 + h.tilt * 0.03, true, true);
      coverChip(h, 148, 224, 30, '#ef4444', 50);
      coverChip(h, 186, 238, 30, '#1e293b', 100);
      coverChip(h, 452, 230, 30, '#16a34a', 25);
      h.txt(h.c, 'BLACKJACK 21', 300, 280, 24, '#fde68a', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 5: poker — Hold'em Club (Texas Hold'em Poker)
  // =========================================================================
  const POKER_NAMES = ['High Card', 'One Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush', 'Royal Flush'];
  const POKER_RV = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  function eval5Poker(five) {
    const vals = five.map(x => (x.r === 1 ? 14 : x.r)).sort((a, b) => b - a);
    const flush = five[0].s === five[1].s && five[1].s === five[2].s && five[2].s === five[3].s && five[3].s === five[4].s;
    let straightHigh = 0;
    if (vals[0] - vals[1] === 1 && vals[1] - vals[2] === 1 && vals[2] - vals[3] === 1 && vals[3] - vals[4] === 1) {
      straightHigh = vals[0];
    } else if (vals[0] === 14 && vals[1] === 5 && vals[2] === 4 && vals[3] === 3 && vals[4] === 2) {
      straightHigh = 5;
    }
    const freq = new Map();
    for (const v of vals) freq.set(v, (freq.get(v) || 0) + 1);
    const groups = [...freq.entries()].sort((a, b) => (b[1] - a[1]) || (b[0] - a[0]));

    let cat = 0, t = [0, 0, 0, 0, 0], detail = '';
    if (straightHigh && flush) {
      cat = straightHigh === 14 ? 9 : 8;
      t = [straightHigh, 0, 0, 0, 0];
      detail = cat === 9 ? 'Royal Flush' : `Straight Flush (${POKER_RV[straightHigh]} High)`;
    } else if (groups[0][1] === 4) {
      cat = 7; t = [groups[0][0], groups[1][0], 0, 0, 0];
      detail = `Four ${POKER_RV[groups[0][0]]}s`;
    } else if (groups[0][1] === 3 && groups[1][1] === 2) {
      cat = 6; t = [groups[0][0], groups[1][0], 0, 0, 0];
      detail = `Full House (${POKER_RV[groups[0][0]]}s over ${POKER_RV[groups[1][0]]}s)`;
    } else if (flush) {
      cat = 5; t = vals.slice();
      detail = `Flush (${POKER_RV[vals[0]]} High)`;
    } else if (straightHigh) {
      cat = 4; t = [straightHigh, 0, 0, 0, 0];
      detail = `Straight (${POKER_RV[straightHigh]} High)`;
    } else if (groups[0][1] === 3) {
      cat = 3; t = [groups[0][0], groups[1][0], groups[2][0], 0, 0];
      detail = `Trips (${POKER_RV[groups[0][0]]}s)`;
    } else if (groups[0][1] === 2 && groups[1][1] === 2) {
      cat = 2; t = [groups[0][0], groups[1][0], groups[2][0], 0, 0];
      detail = `Two Pair (${POKER_RV[groups[0][0]]} & ${POKER_RV[groups[1][0]]})`;
    } else if (groups[0][1] === 2) {
      cat = 1; t = [groups[0][0], groups[1][0], groups[2][0], groups[3][0], 0];
      detail = `Pair of ${POKER_RV[groups[0][0]]}s`;
    } else {
      cat = 0; t = vals.slice();
      detail = `${POKER_RV[vals[0]]} High`;
    }
    const rankVal = (((((cat * 16 + t[0]) * 16 + t[1]) * 16 + t[2]) * 16 + t[3]) * 16 + t[4]);
    return { rankVal, cat, name: POKER_NAMES[cat], detail, best5: five };
  }

  function evalBestPoker(cards) {
    if (cards.length < 5) return null;
    if (cards.length === 5) return eval5Poker(cards);
    let best = null;
    const n = cards.length;
    for (let a = 0; a < n - 4; a++)
      for (let b = a + 1; b < n - 3; b++)
        for (let c = b + 1; c < n - 2; c++)
          for (let d = c + 1; d < n - 1; d++)
            for (let e = d + 1; e < n; e++) {
              const res = eval5Poker([cards[a], cards[b], cards[c], cards[d], cards[e]]);
              if (!best || res.rankVal > best.rankVal) best = res;
            }
    return best;
  }

  function preflopLabel(hand) {
    if (hand.length < 2) return '';
    const v1 = hand[0].r === 1 ? 14 : hand[0].r, v2 = hand[1].r === 1 ? 14 : hand[1].r;
    const hi = Math.max(v1, v2), lo = Math.min(v1, v2);
    if (hi === lo) return `Pocket ${POKER_RV[hi]}s`;
    const suited = hand[0].s === hand[1].s;
    if (hi - lo === 1 && suited) return `Suited Connectors (${POKER_RV[hi]}-${POKER_RV[lo]})`;
    return `${POKER_RV[hi]}-${POKER_RV[lo]} ${suited ? 'Suited' : 'Offsuit'}`;
  }

  function preflopStrength(hand) {
    const v1 = hand[0].r === 1 ? 14 : hand[0].r, v2 = hand[1].r === 1 ? 14 : hand[1].r;
    const hi = Math.max(v1, v2), lo = Math.min(v1, v2);
    let s = (hi + lo) / 28;
    if (hi === lo) s += 0.38 + (hi / 14) * 0.25;
    if (hand[0].s === hand[1].s) s += 0.08;
    if (hi - lo <= 2 && hi !== lo) s += 0.06;
    if (hi === 14 && lo >= 10) s += 0.16;
    return clamp(s, 0.1, 1);
  }

  function createPoker(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), chipToss = createChipToss(), sfx = parlorAudio(g);
    const headsUp = g.mode === 1;
    const BLIND_LEVELS = [[10, 20], [15, 30], [25, 50], [40, 80], [60, 120], [100, 200]];

    const seatDefs = headsUp
      ? [
          { name: 'You', style: 'Human', x: 480, y: 405 },
          { name: 'Chloe', style: 'Shark', x: 480, y: 92 }
        ]
      : [
          { name: 'You', style: 'Human', x: 480, y: 405 },
          { name: 'Elena', style: 'Tight', x: 118, y: 312 },
          { name: 'Marcus', style: 'Aggro', x: 145, y: 122 },
          { name: 'Sora', style: 'Balanced', x: 480, y: 84 },
          { name: 'Viktor', style: 'Loose', x: 815, y: 122 },
          { name: 'Chloe', style: 'Shark', x: 842, y: 312 }
        ];

    const players = seatDefs.map((d, id) => ({
      id, name: d.name, style: d.style, x: d.x, y: d.y,
      chips: 1500, hand: [], bet: 0, committed: 0,
      folded: false, allIn: false, acted: false, out: false, lastAction: '', evalRes: null
    }));

    let deck = [], board = [], pot = 0, handNum = 0, dealerIdx = -1;
    let street = 0; // 0:PREFLOP, 1:FLOP, 2:TURN, 3:RIVER, 4:SHOWDOWN
    let currentBet = 0, minRaise = 20, turnIdx = -1, raiseAmt = 40;
    let aiTimer = 0, runoutTimer = 0, runningOut = false, animT = 0;
    let winnerIds = new Set(), winCards = new Set(), bannerTitle = '', bannerSub = '';
    let matchOver = false, overTimer = 0, score = 0;
    let mx = -1, my = -1;
    let medal0 = false, medal1 = false;

    const getBlinds = () => BLIND_LEVELS[Math.min(BLIND_LEVELS.length - 1, Math.floor(Math.max(0, handNum - 1) / 5))];

    function alivePlayers() { return players.filter(p => !p.out); }
    function nonFolded() { return players.filter(p => !p.out && !p.folded); }

    function nextIdx(from, pred) {
      const n = players.length;
      for (let step = 1; step <= n; step++) {
        const i = (from + step) % n;
        if (pred(players[i])) return i;
      }
      return -1;
    }

    function putChips(p, amount) {
      const actual = Math.min(p.chips, Math.max(0, Math.round(amount)));
      p.chips -= actual;
      p.bet += actual;
      p.committed += actual;
      pot += actual;
      if (actual > 0) {
        const col = actual >= 200 ? '#d97706' : actual >= 80 ? '#ef4444' : '#3b82f6';
        chipToss.toss(p.x, p.y, 480, 165, actual, col, 14, 0.30);
        sfx.chipClink();
      }
      if (p.chips === 0) p.allIn = true;
      return actual;
    }

    function syncRaiseDefault() {
      const me = players[0];
      const minTo = currentBet === 0 ? getBlinds()[1] : currentBet + minRaise;
      const maxTo = me.bet + me.chips;
      raiseAmt = clamp(Math.max(minTo, currentBet + getBlinds()[1]), Math.min(minTo, maxTo), maxTo);
    }

    function updateArcadeScore(bonus = 0) {
      const target = Math.max(score, Math.max(0, players[0].chips - 1500) + bonus);
      score = Math.max(score + bonus, target);
      g.score(score);
    }

    function startHand() {
      for (const p of players) if (p.chips <= 0) { p.out = true; p.folded = true; p.hand = []; p.lastAction = 'OUT'; }
      const alive = alivePlayers();
      if (players[0].out) {
        matchOver = true; overTimer = 1.6;
        bannerTitle = 'ELIMINATED'; bannerSub = `Finished after ${handNum} hands`;
        g.fx('over');
        return;
      }
      if (alive.length === 1 && !players[0].out) {
        matchOver = true; overTimer = 1.8;
        bannerTitle = 'TABLE CHAMPION!'; bannerSub = `Won all ${players[0].chips.toLocaleString()} chips in ${handNum} hands!`;
        updateArcadeScore(1200);
        g.medal(2);
        g.fx('clear');
        g.burst(480, 260, '#f5b841', 36);
        return;
      }

      handNum++;
      deck = ck.shuffleDeck(ck.makeDeck(1));
      board = []; pot = 0; street = 0; runningOut = false;
      winnerIds.clear(); winCards.clear();
      bannerTitle = ''; bannerSub = '';

      dealerIdx = dealerIdx < 0 ? 0 : nextIdx(dealerIdx, p => !p.out);
      for (const p of players) {
        p.hand = []; p.bet = 0; p.committed = 0;
        p.folded = p.out; p.allIn = false; p.acted = false; p.evalRes = null;
        p.lastAction = p.out ? 'OUT' : '';
      }

      const [sb, bb] = getBlinds();
      let sbIdx, bbIdx, firstPre;
      if (alive.length === 2) {
        sbIdx = dealerIdx;
        bbIdx = nextIdx(dealerIdx, p => !p.out);
        firstPre = sbIdx;
      } else {
        sbIdx = nextIdx(dealerIdx, p => !p.out);
        bbIdx = nextIdx(sbIdx, p => !p.out);
        firstPre = nextIdx(bbIdx, p => !p.out);
      }

      const sbAmt = putChips(players[sbIdx], sb);
      players[sbIdx].lastAction = 'SB ' + sbAmt;
      const bbAmt = putChips(players[bbIdx], bb);
      players[bbIdx].lastAction = 'BB ' + bbAmt;
      currentBet = Math.max(sbAmt, bbAmt);
      minRaise = bb;

      let dIdx = 0;
      for (const p of players) {
        if (p.out) continue;
        const c1 = deck.pop(), c2 = deck.pop();
        c1.up = p.id === 0; c2.up = p.id === 0;
        p.hand.push(c1, c2);
        fly.add(c1, 480, 230, p.x - 24, p.y - 20, 52, 72, 0.2, dIdx * 0.03);
        fly.add(c2, 480, 230, p.x + 12, p.y - 20, 52, 72, 0.2, dIdx * 0.03 + 0.06);
        dIdx++;
      }
      g.fx('tap');

      turnIdx = players[firstPre].allIn ? nextIdx(firstPre, p => !p.out && !p.folded && !p.allIn) : firstPre;
      checkStreetCompletion();
      if (turnIdx === 0) syncRaiseDefault();
      else if (turnIdx > 0) aiTimer = 0.52;
    }

    function checkStreetCompletion() {
      const rem = nonFolded();
      if (rem.length === 1) {
        awardUncontested(rem[0]);
        return true;
      }
      const actors = rem.filter(p => !p.allIn);
      const needsCall = actors.some(p => p.bet < currentBet);
      if (actors.length === 0 || (actors.length === 1 && !needsCall)) {
        // All-in runout!
        if (street < 3) { runningOut = true; runoutTimer = 0.62; turnIdx = -1; return true; }
        resolveShowdown();
        return true;
      }
      const allDone = actors.every(p => p.acted && p.bet === currentBet);
      if (allDone) {
        advanceStreet();
        return true;
      }
      return false;
    }

    function advanceStreet() {
      street++;
      for (const p of players) {
        p.bet = 0; p.acted = false;
        if (!p.out && !p.folded && !p.allIn) p.lastAction = '';
      }
      currentBet = 0;
      minRaise = getBlinds()[1];

      if (street === 1) {
        for (let i = 0; i < 3; i++) {
          const card = deck.pop(); card.up = true; board.push(card);
          fly.add(card, 480, 140, 294 + i * 76, 188, 68, 96, 0.22, i * 0.06);
        }
        g.fx('tap'); sfx.cardSlide();
      } else if (street === 2 || street === 3) {
        const card = deck.pop(); card.up = true; board.push(card);
        fly.add(card, 480, 140, 294 + (board.length - 1) * 76, 188, 68, 96, 0.22);
        g.fx('tap'); sfx.cardSlide();
      } else {
        resolveShowdown();
        return;
      }

      const actors = nonFolded().filter(p => !p.allIn);
      if (actors.length < 2) {
        runningOut = true; runoutTimer = 0.65; turnIdx = -1;
        return;
      }
      turnIdx = nextIdx(dealerIdx, p => !p.out && !p.folded && !p.allIn);
      if (turnIdx === 0) syncRaiseDefault();
      else aiTimer = 0.55;
    }

    function awardUncontested(winner) {
      street = 4; turnIdx = -1; runningOut = false;
      winner.chips += pot;
      winnerIds.add(winner.id);
      for (let k = 0; k < 3; k++) chipToss.toss(480, 165, winner.x, winner.y, '', '#d97706', 14, 0.36, k * 0.05);
      bannerTitle = winner.id === 0 ? `YOU TAKE THE POT (+${pot})` : `${winner.name.toUpperCase()} WINS POT (${pot})`;
      bannerSub = 'All other seats folded';
      if (winner.id === 0) {
        updateArcadeScore(Math.round(pot * 0.5));
        g.fx('score'); sfx.pokerShowdown(1, 480, 380);
        g.burst(480, 380, '#4ade80', 18);
      } else g.fx('tap');
    }

    function resolveShowdown() {
      street = 4; turnIdx = -1; runningOut = false;
      const contenders = nonFolded();
      for (const p of contenders) {
        for (const card of p.hand) card.up = true;
        p.evalRes = evalBestPoker([...p.hand, ...board]);
      }

      // Exact side-pot distribution
      const levels = [...new Set(players.filter(p => p.committed > 0).map(p => p.committed))].sort((a, b) => a - b);
      const wonMap = new Map();
      let prev = 0;
      for (const lv of levels) {
        let slice = 0;
        for (const p of players) slice += clamp(p.committed - prev, 0, lv - prev);
        prev = lv;
        if (slice <= 0) continue;
        const elig = contenders.filter(p => p.committed >= lv);
        if (!elig.length) continue;
        let bestRv = -1;
        for (const p of elig) if (p.evalRes.rankVal > bestRv) bestRv = p.evalRes.rankVal;
        const winners = elig.filter(p => p.evalRes.rankVal === bestRv);
        const share = Math.floor(slice / winners.length);
        let rem = slice - share * winners.length;
        for (const w of winners) {
          const bonus = rem > 0 ? 1 : 0; if (rem > 0) rem--;
          w.chips += share + bonus;
          wonMap.set(w.id, (wonMap.get(w.id) || 0) + share + bonus);
          winnerIds.add(w.id);
        }
      }

      const topWinners = [...winnerIds].map(id => players[id]);
      for (const w of topWinners) {
        for (let k = 0; k < 4; k++) chipToss.toss(480, 165, w.x, w.y, '', '#f59e0b', 14, 0.38, k * 0.05);
      }
      if (topWinners.length && topWinners[0].evalRes) {
        for (const card of topWinners[0].evalRes.best5) winCards.add(card);
      }
      const meWon = wonMap.get(0) || 0;
      if (meWon > 0) {
        if (!medal0) { medal0 = true; g.medal(0); }
        const cat = players[0].evalRes ? players[0].evalRes.cat : 0;
        if (cat >= 5 && !medal1) { medal1 = true; g.medal(1); }
        updateArcadeScore(Math.round(meWon * 0.6));
        bannerTitle = topWinners.length > 1 ? `SPLIT POT! (+${meWon})` : `YOU WIN +${meWon}!`;
        bannerSub = players[0].evalRes.detail;
        g.fx('clear');
        sfx.pokerShowdown(cat, 480, 240);
        g.burst(480, 260, '#f5b841', 28);
      } else {
        const w0 = topWinners[0];
        bannerTitle = w0 ? `${w0.name.toUpperCase()} WINS (${wonMap.get(w0.id) || pot})` : 'SHOWDOWN';
        bannerSub = w0?.evalRes ? w0.evalRes.detail : '';
        g.fx('hit');
      }
    }

    function applyAction(p, act, amount = 0) {
      const toCall = Math.max(0, currentBet - p.bet);
      if (act === 'fold') {
        p.folded = true; p.acted = true; p.lastAction = 'FOLD';
        g.fx('tap');
      } else if (act === 'check') {
        p.acted = true; p.lastAction = 'CHECK';
        g.fx('tap');
      } else if (act === 'call') {
        const paid = putChips(p, toCall);
        p.acted = true; p.lastAction = p.allIn ? 'ALL-IN ' + p.bet : 'CALL ' + paid;
        g.fx('click');
      } else if (act === 'raise') {
        const targetBet = Math.min(p.bet + p.chips, Math.max(currentBet + minRaise, Math.round(amount)));
        const delta = targetBet - p.bet;
        const oldBet = currentBet;
        putChips(p, delta);
        if (p.bet > currentBet) {
          minRaise = Math.max(minRaise, p.bet - oldBet);
          currentBet = p.bet;
          for (const other of players) if (other.id !== p.id && !other.folded && !other.allIn) other.acted = false;
        }
        p.acted = true;
        p.lastAction = p.allIn ? 'ALL-IN ' + p.bet : (oldBet === 0 ? 'BET ' + p.bet : 'RAISE ' + p.bet);
        g.fx('score');
      } else if (act === 'allin') {
        const oldBet = currentBet;
        putChips(p, p.chips);
        if (p.bet > currentBet) {
          minRaise = Math.max(minRaise, p.bet - oldBet);
          currentBet = p.bet;
          for (const other of players) if (other.id !== p.id && !other.folded && !other.allIn) other.acted = false;
        }
        p.acted = true; p.lastAction = 'ALL-IN ' + p.bet;
        g.fx('score'); g.shake(3);
      }

      if (checkStreetCompletion()) return;
      turnIdx = nextIdx(p.id, x => !x.out && !x.folded && !x.allIn);
      if (turnIdx === 0) syncRaiseDefault();
      else if (turnIdx > 0) aiTimer = 0.44;
    }

    function runAI(p) {
      const toCall = Math.max(0, currentBet - p.bet);
      const bb = getBlinds()[1];
      let strength = 0.35;
      if (street === 0) {
        strength = preflopStrength(p.hand);
      } else {
        const ev = evalBestPoker([...p.hand, ...board]);
        // Scale category 0..9 to strength 0..1
        strength = clamp(0.18 + ev.cat * 0.14 + ((ev.rankVal >> 16) & 15) * 0.01, 0.15, 0.99);
        // Check flush/straight draw on flop/turn
        if (street < 3 && ev.cat < 4) {
          const all = [...p.hand, ...board];
          for (let s = 0; s < 4; s++) if (all.filter(x => x.s === s).length === 4) strength = Math.max(strength, 0.56);
        }
      }

      const styleBias = p.style === 'Tight' ? -0.10 : p.style === 'Loose' ? 0.11 : p.style === 'Aggro' ? 0.09 : p.style === 'Shark' ? 0.03 : 0;
      const bluff = gameRoll() < (p.style === 'Aggro' ? 0.17 : p.style === 'Shark' ? 0.11 : 0.05);
      const eff = clamp(strength + styleBias + (gameRoll() - 0.5) * 0.14, 0, 1);
      const potOdds = toCall > 0 ? toCall / Math.max(1, pot + toCall) : 0;

      if (toCall === 0) {
        if ((eff > 0.64 || bluff) && p.chips > bb) {
          const mult = eff > 0.85 ? 3 : 2;
          const sz = Math.min(p.chips, Math.max(bb, Math.round((pot * 0.55 + bb * mult) / 10) * 10));
          applyAction(p, 'raise', sz);
        } else {
          applyAction(p, 'check');
        }
      } else {
        if (eff > 0.80 && p.chips > toCall + minRaise && gameRoll() < 0.65) {
          const sz = Math.min(p.bet + p.chips, currentBet + Math.max(minRaise, Math.round((pot * 0.6) / 10) * 10));
          applyAction(p, 'raise', sz);
        } else if (eff >= potOdds + 0.14 || toCall <= bb * 0.5 || (eff > 0.52 && toCall <= p.chips * 0.35)) {
          applyAction(p, 'call');
        } else if (bluff && toCall <= bb * 2 && p.chips > toCall + minRaise) {
          applyAction(p, 'raise', currentBet + minRaise);
        } else {
          applyAction(p, 'fold');
        }
      }
    }

    function getMyButtons() {
      const me = players[0];
      const toCall = Math.max(0, currentBet - me.bet);
      const canRaise = me.chips > toCall;
      return [
        { id: 'fold', x: 162, y: 476, w: 104, h: 42, label: 'FOLD (F)', accent: '#ef4444' },
        { id: 'call', x: 276, y: 476, w: 146, h: 42, label: toCall === 0 ? 'CHECK (C)' : `CALL ${Math.min(toCall, me.chips)}`, active: true, accent: '#22c55e' },
        { id: 'rminus', x: 434, y: 476, w: 38, h: 42, label: '−', disabled: !canRaise },
        { id: 'raise', x: 476, y: 476, w: 158, h: 42, label: (currentBet === 0 ? 'BET ' : 'RAISE ') + raiseAmt, accent: '#f5b841', disabled: !canRaise },
        { id: 'rplus', x: 638, y: 476, w: 38, h: 42, label: '+', disabled: !canRaise },
        { id: 'allin', x: 688, y: 476, w: 112, h: 42, label: 'ALL-IN (A)', accent: '#c084fc', disabled: me.chips <= 0 }
      ];
    }

    startHand();

    return {
      update(dt) {
        animT += dt;
        fly.update(dt);
        chipToss.update(dt);
        if (matchOver) {
          if (overTimer > 0) {
            overTimer -= dt;
            if (overTimer <= 0) g.over(players[0].out ? 'Busted Out' : 'Hold\'em Champion!', `Hand #${handNum} · Chips ${players[0].chips.toLocaleString()}`);
          }
          return;
        }
        if (runningOut) {
          runoutTimer -= dt;
          if (runoutTimer <= 0) {
            runningOut = false;
            advanceStreet();
          }
          return;
        }
        if (turnIdx > 0 && street < 4) {
          aiTimer -= dt;
          if (aiTimer <= 0) runAI(players[turnIdx]);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down' || matchOver) return;
        if (street === 4) {
          if (hk.hitRect(x, y, 368, 474, 224, 44)) startHand();
          return;
        }
        if (turnIdx !== 0) return;
        const me = players[0], bb = getBlinds()[1];
        const minTo = Math.min(me.bet + me.chips, currentBet === 0 ? bb : currentBet + minRaise);
        const maxTo = me.bet + me.chips;
        for (const b of getMyButtons()) {
          if (!b.disabled && hk.hitRect(x, y, b.x, b.y, b.w, b.h)) {
            if (b.id === 'fold') applyAction(me, 'fold');
            else if (b.id === 'call') applyAction(me, currentBet - me.bet === 0 ? 'check' : 'call');
            else if (b.id === 'rminus') { raiseAmt = clamp(raiseAmt - bb, minTo, maxTo); g.fx('tap'); }
            else if (b.id === 'rplus') { raiseAmt = clamp(raiseAmt + bb, minTo, maxTo); g.fx('tap'); }
            else if (b.id === 'raise') applyAction(me, 'raise', raiseAmt);
            else if (b.id === 'allin') applyAction(me, 'allin');
            return;
          }
        }
      },
      key(code) {
        if (matchOver) return;
        if (street === 4) {
          if (code === 'Space' || code === 'Enter') startHand();
          return;
        }
        if (turnIdx !== 0) return;
        const me = players[0], bb = getBlinds()[1];
        const toCall = Math.max(0, currentBet - me.bet);
        const minTo = Math.min(me.bet + me.chips, currentBet === 0 ? bb : currentBet + minRaise);
        const maxTo = me.bet + me.chips;
        if (code === 'KeyF' || code === 'Digit1') applyAction(me, 'fold');
        else if (code === 'KeyC' || code === 'Space' || code === 'Digit2') applyAction(me, toCall === 0 ? 'check' : 'call');
        else if (code === 'ArrowUp' || code === 'ArrowRight') { raiseAmt = clamp(raiseAmt + bb, minTo, maxTo); g.fx('tap'); }
        else if (code === 'ArrowDown' || code === 'ArrowLeft') { raiseAmt = clamp(raiseAmt - bb, minTo, maxTo); g.fx('tap'); }
        else if (code === 'KeyX' || code === 'Enter' || code === 'Digit3') { if (me.chips > toCall) applyAction(me, 'raise', raiseAmt); else applyAction(me, toCall === 0 ? 'check' : 'call'); }
        else if ((code === 'KeyA' || code === 'Digit4') && me.chips > 0) applyAction(me, 'allin');
      },
      draw() {
        drawParlorTable(c, ck, '#092c24', '#041210', '#f5c451');
        // Oval mahogany-rimmed poker table with brass studs
        c.save();
        c.beginPath(); c.ellipse(480, 255, 422, 184, 0, 0, Math.PI * 2);
        const rail = c.createLinearGradient(0, 72, 0, 440);
        rail.addColorStop(0, '#542a18'); rail.addColorStop(0.5, '#3b1d12'); rail.addColorStop(1, '#26110a');
        c.fillStyle = rail; c.fill();
        c.lineWidth = 4; c.strokeStyle = 'rgba(245,196,81,0.48)'; c.stroke();
        c.beginPath(); c.ellipse(480, 255, 396, 160, 0, 0, Math.PI * 2);
        const tg = c.createRadialGradient(480, 232, 20, 480, 255, 390);
        tg.addColorStop(0, '#166b4c'); tg.addColorStop(1, '#072f21');
        c.fillStyle = tg; c.fill();
        c.lineWidth = 1.6; c.strokeStyle = 'rgba(245,196,81,0.32)'; c.stroke();
        c.restore();

        const [sb, bb] = getBlinds();
        const streetLabel = ['PRE-FLOP', 'FLOP', 'TURN', 'RIVER', 'SHOWDOWN'][street];
        drawHudBar(c, hk, [
          { text: headsUp ? 'Heads-Up' : '6-Seat Club', w: 98, accent: '#f5b841', color: '#fde68a' },
          { text: 'Hand #' + handNum, w: 82 },
          { text: `Blinds ${sb}/${bb}`, w: 108, color: '#cbd5e1' },
          { text: streetLabel, w: 96, color: '#7dd3fc' },
          { text: 'Your Chips ' + players[0].chips.toLocaleString(), w: 148, color: '#86efac' }
        ], [], mx, my);

        // Active seat spotlight
        if (turnIdx >= 0 && street < 4) {
          const ap = players[turnIdx];
          drawSpotlight(c, ap.x, ap.y, turnIdx === 0 ? 128 : 96, '#f5c451', animT);
        }

        // Pot display
        rr(c, 404, 148, 152, 32, 16, 'rgba(6,12,20,0.88)', '#f5b841', 1.6);
        ck.drawChip(424, 164, 10, '', '#d97706');
        txt(c, 'POT  ' + pot.toLocaleString(), 492, 164.5, 14, '#fde68a', 'center', 900);

        // 5 Community Cards
        for (let i = 0; i < 5; i++) {
          const bx = 294 + i * 76, by = 188;
          if (i < board.length) {
            const hl = winCards.has(board[i]);
            ck.drawCard(bx, by, 68, 96, board[i].r, board[i].s, true, hl, false);
          } else {
            drawSlot(c, bx, by, 68, 96, '', 'rgba(245,196,81,0.18)', 'rgba(0,0,0,0.16)');
          }
        }

        // AI Seats
        for (let i = 1; i < players.length; i++) {
          const p = players[i];
          const isTurn = turnIdx === i && street < 4;
          const isWin = winnerIds.has(i);
          c.save();
          if (p.folded || p.out) c.globalAlpha = 0.52;
          rr(c, p.x - 78, p.y - 30, 156, 58, 12,
            isWin ? 'rgba(20,83,45,0.92)' : 'rgba(8,14,24,0.92)',
            isWin ? '#4ade80' : isTurn ? '#f5b841' : 'rgba(255,255,255,0.18)',
            isTurn || isWin ? 2.4 : 1.2);
          txt(c, p.name, p.x - 16, p.y - 14, 13, '#f8fafc', 'center', 800);
          txt(c, p.style, p.x + 42, p.y - 14, 10, '#94a3b8', 'center', 700);
          txt(c, p.out ? 'OUT' : '$' + p.chips.toLocaleString(), p.x - 16, p.y + 8, 13, '#fde68a', 'center', 800);
          if (p.hand.length === 2 && !p.out) {
            for (let k = 0; k < 2; k++) {
              const cw = 36, ch = 50;
              const cx = p.x + 20 + k * 22, cy = p.y - 22;
              ck.drawCard(cx, cy, cw, ch, p.hand[k].r, p.hand[k].s, p.hand[k].up, winCards.has(p.hand[k]), false);
            }
          }
          c.restore();
          if (dealerIdx === i) {
            c.save();
            c.beginPath(); c.arc(p.x - 68, p.y - 22, 11, 0, Math.PI * 2);
            c.fillStyle = '#fde68a'; c.fill(); c.strokeStyle = '#0f172a'; c.lineWidth = 1.5; c.stroke();
            txt(c, 'D', p.x - 68, p.y - 21.5, 11, '#0f172a', 'center', 900);
            c.restore();
          }
          if (p.lastAction && !p.out) {
            const ac = p.lastAction.startsWith('RAISE') || p.lastAction.startsWith('ALL-IN') ? '#f5b841' : p.lastAction === 'FOLD' ? '#64748b' : '#38bdf8';
            rr(c, p.x - 54, p.y + 32, 108, 20, 10, 'rgba(6,12,24,0.9)', ac, 1.2);
            txt(c, p.lastAction, p.x, p.y + 42.5, 10.5, '#f8fafc', 'center', 800);
          }
        }

        // Player Seat (Bottom Center)
        const me = players[0];
        if (me.hand.length === 2) {
          for (let k = 0; k < 2; k++) {
            const hx = 404 + k * 82, hy = 346;
            c.save();
            if (me.folded) c.globalAlpha = 0.45;
            ck.drawCard(hx, hy, 74, 104, me.hand[k].r, me.hand[k].s, true, winCards.has(me.hand[k]) || turnIdx === 0, false);
            c.restore();
          }
        }
        if (dealerIdx === 0) {
          c.beginPath(); c.arc(384, 362, 12, 0, Math.PI * 2);
          c.fillStyle = '#fde68a'; c.fill(); c.strokeStyle = '#0f172a'; c.lineWidth = 1.5; c.stroke();
          txt(c, 'D', 384, 362.5, 12, '#0f172a', 'center', 900);
        }
        if (me.hand.length === 2 && !me.folded) {
          const liveEval = board.length >= 3 ? evalBestPoker([...me.hand, ...board]) : null;
          const hText = liveEval ? liveEval.detail : preflopLabel(me.hand);
          rr(c, 574, 366, 212, 54, 12, 'rgba(6,12,24,0.88)', turnIdx === 0 ? '#f5b841' : 'rgba(56,189,248,0.45)', 1.5);
          txt(c, 'YOUR BEST HAND', 680, 383, 10, '#94a3b8', 'center', 800);
          txt(c, hText, 680, 403, 13, '#fde68a', 'center', 900);
        }
        if (me.bet > 0) {
          hk.pill(256, 380, 114, 26, 'BET: ' + me.bet, '#f5b841');
        }

        // Showdown / Winner banner (cleanly between board y=284 and hole cards y=346!)
        if (bannerTitle) {
          rr(c, 260, 292, 440, 46, 12, 'rgba(6,12,24,0.95)', winnerIds.has(0) ? '#4ade80' : '#f5b841', 2);
          txt(c, bannerTitle, 480, 308, 16.5, winnerIds.has(0) ? '#86efac' : '#fde68a', 'center', 900);
          txt(c, bannerSub, 480, 326, 11.5, '#e2e8f0', 'center', 600);
        }

        // Bottom Controls
        rr(c, 22, 466, 916, 62, 14, 'rgba(6,10,18,0.88)', 'rgba(245,196,81,0.26)', 1.3);
        if (street === 4 && !matchOver) {
          const hov = hk.hitRect(mx, my, 368, 474, 224, 44);
          hk.button(368, 474, 224, 44, 'NEXT HAND (Space)', true, hov ? '#fde047' : '#f5b841');
        } else if (turnIdx === 0) {
          for (const b of getMyButtons()) {
            const hov = !b.disabled && hk.hitRect(mx, my, b.x, b.y, b.w, b.h);
            rr(c, b.x, b.y, b.w, b.h, 10,
              b.disabled ? 'rgba(15,23,42,0.45)' : (b.active || hov ? (b.accent || '#38bdf8') : 'rgba(15,23,42,0.92)'),
              b.disabled ? 'rgba(255,255,255,0.08)' : (b.accent || 'rgba(255,255,255,0.25)'),
              b.active || hov ? 2 : 1.2);
            txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 13.5,
              b.disabled ? '#475569' : (b.active || hov ? '#06121f' : '#f8fafc'), 'center', 800);
          }
        } else if (!matchOver) {
          const actName = turnIdx > 0 ? players[turnIdx].name + ' is thinking…' : 'Dealing community cards…';
          txt(c, actName, 480, 497, 15, '#cbd5e1', 'center', 700);
        }

        fly.draw(c, ck);
        chipToss.draw(c, ck);
      }
    };
  }

  registerGame({
    id: 'poker',
    title: 'Hold\'em Club',
    cat: 'Cards',
    counterpart: 'Texas Hold\'em Poker',
    create: createPoker,
    description: 'Outplay distinct AI personalities across Pre-Flop, Flop, Turn, and River with an exact 7-card hand evaluator, live hand readout, and full side-pot math.',
    guide: 'F|Fold,C / Space|Check or Call,↑ ↓|Adjust Raise size,X / Enter|Bet or Raise,A|All-In',
    modes: ['6-Seat Tournament', 'Heads-Up'],
    modeDetails: [
      'Six-player No-Limit Hold\'em table against Tight, Aggressive, Balanced, Loose, and Shark rivals.',
      'Intense one-on-one Heads-Up duel against Chloe the Shark with rapid blind pressure!'
    ],
    mastery: [
      'Read opponent tags — call down Loose & Aggressive bluffs with solid pairs, and respect big raises from Tight players.',
      'Win a pot at Showdown',
      'Win a pot holding a Flush, Full House, or better',
      'Eliminate every opponent to become Table Champion'
    ],
    playTips: 'Your live best 5-card hand is calculated automatically after the Flop. Blinds step up every 5 hands, so steal pots aggressively when short-stacked!',
    aliases: 'poker texas holdem hold em cards casino flop turn river royal flush',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'KeyF', 'KeyX', 'KeyA'],
    cover(h) {
      coverBackdrop(h, '#051f18', '#0d4a34', '#03110d', '#f5c45144');
      coverCard(h, 198, 146 + h.float * 3, 86, 120, 'A', '♠', -0.22 + h.tilt * 0.02, true, true);
      coverCard(h, 252, 134 - h.float * 2, 86, 120, 'K', '♠', -0.10, true, true);
      coverCard(h, 306, 128 + h.float * 2, 86, 120, 'Q', '♠', 0.0, true, true);
      coverCard(h, 360, 134 - h.float * 2, 86, 120, 'J', '♠', 0.10, true, true);
      coverCard(h, 414, 146 + h.float * 3, 86, 120, '10', '♠', 0.22 + h.tilt * 0.02, true, true);
      coverChip(h, 232, 224, 24, '#ef4444', 50);
      coverChip(h, 274, 232, 24, '#3b82f6', 100);
      coverChip(h, 326, 232, 24, '#f59e0b', 500);
      coverChip(h, 368, 224, 24, '#16a34a', 25);
      h.txt(h.c, 'HOLD\'EM CLUB', 300, 282, 24, '#fde68a', 'center', 900);
    }
  });


  // =========================================================================
  // GAME 6: uno — Color Uno (UNO)
  // =========================================================================
  const UNO_COLS = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04'];
  const UNO_BRIGHT = ['#f87171', '#60a5fa', '#4ade80', '#facc15'];
  const UNO_NAMES = ['RED', 'BLUE', 'GREEN', 'YELLOW'];

  function drawUnoCard(c, x, y, w, h, card, up = true, sel = false, lift = false) {
    c.save();
    const rad = Math.max(7, w * 0.13);
    rr(c, x + 2, y + 4, w, h, rad, 'rgba(0,0,0,0.38)');
    if (!up) {
      rr(c, x, y, w, h, rad, '#0f172a', '#e2e8f0', 1.4);
      rr(c, x + 4, y + 4, w - 8, h - 8, Math.max(4, rad - 2), '#1e293b', '#f59e0b', 1);
      c.save();
      c.translate(x + w / 2, y + h / 2);
      c.rotate(-0.38);
      c.beginPath(); c.ellipse(0, 0, w * 0.36, h * 0.22, 0, 0, Math.PI * 2);
      c.fillStyle = '#dc2626'; c.fill();
      c.restore();
      txt(c, 'UNO', x + w / 2, y + h / 2 + 1, Math.max(10, Math.round(w * 0.26)), '#fde047', 'center', 900);
      c.restore();
      return;
    }

    const isWild = card.col < 0;
    const baseCol = isWild ? '#0f172a' : UNO_COLS[card.col];
    const borderCol = sel ? '#fde047' : lift ? '#38bdf8' : '#ffffff';
    rr(c, x, y, w, h, rad, '#ffffff', borderCol, sel ? 3 : lift ? 2.4 : 1.4);
    rr(c, x + 4, y + 4, w - 8, h - 8, Math.max(4, rad - 2), baseCol);

    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(-0.34);
    if (isWild) {
      const rx = w * 0.36, ry = h * 0.25;
      for (let q = 0; q < 4; q++) {
        c.beginPath();
        c.moveTo(0, 0);
        c.ellipse(0, 0, rx, ry, 0, q * Math.PI / 2, (q + 1) * Math.PI / 2);
        c.closePath();
        c.fillStyle = UNO_COLS[q]; c.fill();
      }
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke();
    } else {
      c.beginPath(); c.ellipse(0, 0, w * 0.37, h * 0.26, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,0.94)'; c.fill();
    }
    c.restore();

    const sym = card.val === 'skip' ? '⊘' : card.val === 'rev' ? '⇄' : card.val === 'd2' ? '+2'
      : card.val === 'wild' ? 'W' : card.val === 'w4' ? '+4' : String(card.val);
    const centerCol = isWild ? '#ffffff' : baseCol;
    const cSize = sym.length >= 2 ? Math.round(w * 0.34) : Math.round(w * 0.42);
    if (isWild) {
      c.save(); c.shadowColor = '#000'; c.shadowBlur = 5;
      txt(c, sym, x + w / 2, y + h / 2 + 1, cSize, '#ffffff', 'center', 900);
      c.restore();
    } else {
      txt(c, sym, x + w / 2, y + h / 2 + 1, cSize, centerCol, 'center', 900);
    }
    const cs = Math.max(10, Math.round(w * 0.2));
    txt(c, sym, x + 13, y + 15, cs, '#ffffff', 'center', 900);
    txt(c, sym, x + w - 13, y + h - 14, cs, '#ffffff', 'center', 900);
    c.restore();
  }

  function createUno(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), uFly = createUnoFlyer(), sfx = parlorAudio(g);
    const chaos = g.mode === 1;
    const GOAL = 250;
    const seatNames = ['You', 'Nova', 'Kai', 'Mia'];

    let deck = [], discard = [], hands = [[], [], [], []], scores = [0, 0, 0, 0];
    let turn = 0, dir = 1, activeColor = 0, pendingDraw = 0;
    let phase = 'play'; // 'play' | 'wild' | 'roundOver' | 'matchOver'
    let pendingWildCard = null, drewPlayable = false;
    let unoCalled = false, unoGrace = 0;
    let aiTimer = 0, ringAngle = 0, animT = 0, roundNum = 0, overTimer = 0;
    let selIdx = 0, mx = -1, my = -1;
    let statusMsg = '', roundTitle = '', roundSub = '';
    let arcadeScore = 0, medal0 = false, medal1 = false;

    function makeUnoDeck() {
      const d = [];
      for (let col = 0; col < 4; col++) {
        d.push({ col, val: '0' });
        for (let n = 1; n <= 9; n++) { d.push({ col, val: String(n) }); d.push({ col, val: String(n) }); }
        for (const sp of ['skip', 'rev', 'd2']) { d.push({ col, val: sp }); d.push({ col, val: sp }); }
      }
      for (let i = 0; i < 4; i++) { d.push({ col: -1, val: 'wild' }); d.push({ col: -1, val: 'w4' }); }
      return ck.shuffleDeck(d);
    }

    function drawOne() {
      if (!deck.length) {
        if (discard.length <= 1) return null;
        const top = discard.pop();
        deck = ck.shuffleDeck(discard);
        discard = [top];
      }
      return deck.pop();
    }

    function cardPoints(card) {
      if (card.col < 0) return 50;
      if (card.val === 'skip' || card.val === 'rev' || card.val === 'd2') return 20;
      return Number(card.val) || 0;
    }

    function canPlay(card) {
      const top = discard[discard.length - 1];
      if (!top) return true;
      if (pendingDraw > 0) {
        if (!chaos) return false;
        if (top.val === 'd2') return card.val === 'd2' || card.val === 'w4';
        if (top.val === 'w4') return card.val === 'w4';
        return false;
      }
      if (card.col < 0) return true;
      return card.col === activeColor || card.val === top.val;
    }

    function startRound() {
      roundNum++;
      uFly.clear();
      deck = makeUnoDeck();
      hands = [[], [], [], []];
      for (let i = 0; i < 7; i++) for (let p = 0; p < 4; p++) hands[p].push(drawOne());
      let first = drawOne();
      while (first && first.col < 0) { deck.unshift(first); first = drawOne(); }
      discard = [first];
      uFly.add(first, 384, 198, 498, 198, 78, 112, true, 0.28);
      activeColor = first.col;
      dir = 1; pendingDraw = 0; turn = (roundNum - 1) % 4;
      phase = 'play'; drewPlayable = false; unoCalled = false; unoGrace = 0;
      selIdx = 0; statusMsg = `Round ${roundNum} — ${seatNames[turn]}'s turn`;
      if (turn !== 0) aiTimer = 0.72;
      g.fx('tap'); sfx.cardSlide();
    }

    function advanceTurn(steps = 1) {
      turn = ((turn + dir * steps) % 4 + 4) % 4;
      drewPlayable = false;
      if (turn !== 0) aiTimer = 0.65;
    }

    function finishRound(winnerIdx) {
      let pts = 0;
      for (let p = 0; p < 4; p++) {
        if (p === winnerIdx) continue;
        for (const card of hands[p]) pts += cardPoints(card);
      }
      scores[winnerIdx] += pts;
      roundTitle = winnerIdx === 0 ? `YOU WIN ROUND ${roundNum}! (+${pts})` : `${seatNames[winnerIdx].toUpperCase()} WINS ROUND ${roundNum} (+${pts})`;
      roundSub = `Standings: You ${scores[0]} · Nova ${scores[1]} · Kai ${scores[2]} · Mia ${scores[3]}`;
      if (winnerIdx === 0) {
        arcadeScore += pts + 50;
        g.score(arcadeScore);
        g.fx('clear');
        sfx.fanfareWin();
        g.burst(480, 260, '#facc15', 30);
        if (unoCalled && !medal0) { medal0 = true; g.medal(0); }
      } else {
        g.fx('hit');
      }
      if (scores[winnerIdx] >= GOAL) {
        phase = 'matchOver';
        overTimer = 1.75;
        if (winnerIdx === 0) {
          arcadeScore += 300;
          g.score(arcadeScore);
          g.medal(2);
          roundTitle = 'UNO MATCH CHAMPION!';
        } else {
          roundTitle = `${seatNames[winnerIdx].toUpperCase()} WINS THE MATCH`;
        }
      } else {
        phase = 'roundOver';
      }
    }

    function playCard(pIdx, cardIdx, chosenColor = -1) {
      const hand = hands[pIdx];
      const card = hand[cardIdx];
      if (!card || !canPlay(card)) return false;
      let sx, sy;
      if (pIdx === 0) {
        const lay = handCardLayout();
        sx = lay.startX + cardIdx * lay.step;
        sy = lay.baseY - 16;
      } else {
        const [px, py] = seatPos(pIdx);
        sx = px - 36; sy = py - 50;
      }
      hand.splice(cardIdx, 1);
      discard.push(card);
      uFly.add(card, sx, sy, 498, 198, 78, 112, true, 0.24);
      drewPlayable = false;

      if (card.col >= 0) {
        activeColor = card.col;
      } else {
        if (pIdx === 0 && chosenColor < 0 && hand.length > 0) {
          pendingWildCard = card;
          phase = 'wild';
          g.fx('tap');
          return true;
        }
        activeColor = chosenColor >= 0 ? chosenColor : pickBestColor(pIdx);
      }

      return resolvePlayedCard(pIdx, card);
    }

    function pickBestColor(pIdx) {
      const cnt = [0, 0, 0, 0];
      for (const card of hands[pIdx]) if (card.col >= 0) cnt[card.col]++;
      let best = 0;
      for (let i = 1; i < 4; i++) if (cnt[i] > cnt[best]) best = i;
      return best;
    }

    function resolvePlayedCard(pIdx, card) {
      g.fx('click');
      sfx.cardSlide();
      if (pIdx === 0) {
        if (hands[0].length === 1 && !unoCalled) {
          unoGrace = 1.8;
        } else if (hands[0].length !== 1) {
          unoCalled = false; unoGrace = 0;
        }
        selIdx = clamp(selIdx, 0, Math.max(0, hands[0].length - 1));
      } else if (hands[pIdx].length === 1) {
        const [sx, sy] = seatPos(pIdx);
        g.popup(sx, sy, seatNames[pIdx] + ': UNO!', '#fde047');
        sfx.unoShout(sx, sy);
        g.fx('score');
      }

      if (hands[pIdx].length === 0) {
        finishRound(pIdx);
        return true;
      }

      if (card.val === 'rev') {
        dir *= -1;
        statusMsg = `${seatNames[pIdx]} reversed direction!`;
        g.popup(480, 220, 'REVERSE ⇄', UNO_BRIGHT[activeColor]);
        g.ring?.(480, 254, UNO_BRIGHT[activeColor], 140);
        g.chord?.([64, 67, 71], 0.22, 'triangle', 0.20);
        advanceTurn(1);
      } else if (card.val === 'skip') {
        const skipped = ((pIdx + dir) % 4 + 4) % 4;
        statusMsg = `${seatNames[skipped]} was skipped!`;
        g.popup(seatPos(skipped)[0], seatPos(skipped)[1], 'SKIPPED ⊘', '#fb7185');
        g.ring?.(seatPos(skipped)[0], seatPos(skipped)[1], '#fb7185', 90);
        g.note?.(55, 0.16, 'triangle', 0.18);
        advanceTurn(2);
      } else if (card.val === 'd2') {
        if (chaos) {
          pendingDraw += 2;
          statusMsg = `Draw stack is +${pendingDraw}! Stack or Draw!`;
          g.popup(480, 215, `STACK +${pendingDraw}!`, '#fb7185');
          g.ring?.(480, 254, '#fb7185', 135);
          g.chord?.([58, 62, 65], 0.25, 'triangle', 0.22);
          if (pIdx === 0 && pendingDraw >= 4 && !medal1) { medal1 = true; g.medal(1); }
          advanceTurn(1);
        } else {
          const victim = ((pIdx + dir) % 4 + 4) % 4;
          const [vx, vy] = seatPos(victim);
          for (let k = 0; k < 2; k++) {
            const dc = drawOne();
            if (dc) { hands[victim].push(dc); uFly.add(dc, 384, 198, vx - 30, vy - 40, 62, 88, victim === 0, 0.24, k * 0.06); }
          }
          statusMsg = `${seatNames[victim]} draws +2!`;
          g.popup(vx, vy, '+2 CARDS!', '#fb7185');
          g.ring?.(vx, vy, '#fb7185', 95);
          advanceTurn(2);
        }
      } else if (card.val === 'w4') {
        if (pIdx === 0 && !medal1) { medal1 = true; g.medal(1); }
        g.chord?.([53, 57, 60, 65], 0.36, 'triangle', 0.26);
        g.flash?.(UNO_BRIGHT[activeColor], 0.16);
        if (chaos) {
          pendingDraw += 4;
          statusMsg = `${UNO_NAMES[activeColor]}! Stack is +${pendingDraw}!`;
          g.popup(480, 215, `WILD STACK +${pendingDraw}!`, UNO_BRIGHT[activeColor]);
          g.ring?.(480, 254, UNO_BRIGHT[activeColor], 165);
          advanceTurn(1);
        } else {
          const victim = ((pIdx + dir) % 4 + 4) % 4;
          const [vx, vy] = seatPos(victim);
          for (let k = 0; k < 4; k++) {
            const dc = drawOne();
            if (dc) { hands[victim].push(dc); uFly.add(dc, 384, 198, vx - 30, vy - 40, 62, 88, victim === 0, 0.24, k * 0.05); }
          }
          statusMsg = `${UNO_NAMES[activeColor]} · ${seatNames[victim]} draws +4!`;
          g.popup(vx, vy, '+4 CARDS!', '#fb7185');
          g.ring?.(vx, vy, '#ef4444', 115);
          g.shake(4);
          advanceTurn(2);
        }
      } else if (card.val === 'wild') {
        statusMsg = `${seatNames[pIdx]} chose ${UNO_NAMES[activeColor]}`;
        g.popup(480, 215, UNO_NAMES[activeColor] + '!', UNO_BRIGHT[activeColor]);
        g.ring?.(480, 254, UNO_BRIGHT[activeColor], 130);
        g.chord?.([60, 64, 67], 0.24, 'triangle', 0.18);
        advanceTurn(1);
      } else {
        statusMsg = `${seatNames[pIdx]} played ${UNO_NAMES[activeColor]} ${card.val}`;
        advanceTurn(1);
      }
      return true;
    }

    function doDrawAction(pIdx) {
      const [sx, sy] = seatPos(pIdx);
      if (pendingDraw > 0) {
        const amt = pendingDraw;
        for (let k = 0; k < amt; k++) {
          const dc = drawOne();
          if (dc) { hands[pIdx].push(dc); uFly.add(dc, 384, 198, sx - 30, sy - 40, 62, 88, pIdx === 0, 0.22, k * 0.04); }
        }
        pendingDraw = 0;
        statusMsg = `${seatNames[pIdx]} absorbed +${amt} cards!`;
        g.popup(sx, sy, `DREW +${amt}`, '#fb7185');
        g.fx('hit');
        advanceTurn(1);
        return;
      }
      const dc = drawOne();
      if (dc) {
        hands[pIdx].push(dc);
        uFly.add(dc, 384, 198, sx - 32, sy - 44, 68, 96, pIdx === 0, 0.22);
      }
      g.fx('tap'); sfx.cardSlide();
      if (pIdx === 0) {
        unoCalled = false; unoGrace = 0;
        if (dc && canPlay(dc)) {
          drewPlayable = true;
          selIdx = hands[0].length - 1;
          statusMsg = 'Drawn card is playable — Play it or Pass!';
        } else {
          statusMsg = 'No match — turn passes';
          advanceTurn(1);
        }
      } else {
        if (dc && canPlay(dc)) {
          playCard(pIdx, hands[pIdx].length - 1);
        } else {
          statusMsg = `${seatNames[pIdx]} drew a card`;
          advanceTurn(1);
        }
      }
    }

    function runAI(pIdx) {
      const hand = hands[pIdx];
      const legal = [];
      for (let i = 0; i < hand.length; i++) if (canPlay(hand[i])) legal.push(i);
      if (!legal.length) { doDrawAction(pIdx); return; }
      legal.sort((a, b) => {
        const ca = hand[a], cb = hand[b];
        const wa = ca.col < 0 ? 1 : 0, wb = cb.col < 0 ? 1 : 0;
        if (wa !== wb) return wa - wb;
        return cardPoints(cb) - cardPoints(ca);
      });
      playCard(pIdx, legal[0]);
    }

    function shoutUno() {
      if (phase !== 'play') return;
      if (hands[0].length <= 2 && !unoCalled) {
        unoCalled = true; unoGrace = 0;
        g.fx('clear');
        sfx.unoShout(775, 349);
        g.burst(775, 349, '#fde047', 24);
        g.popup(480, 340, 'UNO!!', '#fde047');
      }
    }

    function seatPos(pIdx) {
      return [[480, 445], [108, 250], [480, 96], [852, 250]][pIdx];
    }

    function handCardLayout() {
      const hand = hands[0], n = hand.length;
      const cw = 72, ch = 104;
      const maxW = 760;
      const step = n > 1 ? Math.min(58, (maxW - cw) / (n - 1)) : 0;
      const totalW = cw + step * Math.max(0, n - 1);
      const startX = 480 - totalW / 2;
      return { cw, ch, step, startX, baseY: 406 };
    }

    function hoveredHandIdx() {
      if (phase !== 'play' || turn !== 0 || mx < 0) return -1;
      const { cw, ch, step, startX, baseY } = handCardLayout();
      for (let i = hands[0].length - 1; i >= 0; i--) {
        const cx = startX + i * step;
        const ok = canPlay(hands[0][i]);
        const cy = baseY - (ok ? 16 : 0);
        const hw = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
        if (hk.hitRect(mx, my, cx, cy, hw, ch)) return i;
      }
      return -1;
    }

    startRound();

    return {
      update(dt) {
        animT += dt;
        ringAngle += dt * dir * 0.9;
        uFly.update(dt);
        if (phase === 'matchOver') {
          if (overTimer > 0) {
            overTimer -= dt;
            if (overTimer <= 0) g.over(scores[0] >= GOAL ? 'UNO Match Champion!' : 'UNO Match Over', `Your Score ${scores[0]} · Goal ${GOAL}`);
          }
          return;
        }
        if (unoGrace > 0 && phase === 'play') {
          unoGrace -= dt;
          if (unoGrace <= 0 && hands[0].length === 1 && !unoCalled) {
            for (let k = 0; k < 2; k++) { const dc = drawOne(); if (dc) hands[0].push(dc); }
            statusMsg = 'Forgot UNO! Caught for +2 penalty!';
            g.popup(480, 355, 'CAUGHT! +2 PENALTY', '#ef4444');
            g.fx('hit'); g.shake(4);
          }
        }
        if (phase === 'play' && turn !== 0) {
          aiTimer -= dt;
          if (aiTimer <= 0) runAI(turn);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down') return;
        if (phase === 'roundOver') {
          if (hk.hitRect(x, y, 365, 360, 230, 46)) startRound();
          return;
        }
        if (phase === 'wild') {
          for (let q = 0; q < 4; q++) {
            const bx = 304 + q * 92, by = 248;
            if (hk.hitRect(x, y, bx, by, 80, 64)) {
              activeColor = q;
              phase = 'play';
              const wc = pendingWildCard; pendingWildCard = null;
              resolvePlayedCard(0, wc);
              return;
            }
          }
          return;
        }
        if (phase !== 'play') return;
        if (hands[0].length <= 2 && !unoCalled && hk.hitRect(x, y, 718, 326, 114, 46)) {
          shoutUno(); return;
        }
        if (turn !== 0) return;
        if (hk.hitRect(x, y, 384, 198, 78, 112)) {
          if (drewPlayable) { statusMsg = 'Passed after draw'; advanceTurn(1); g.fx('tap'); }
          else doDrawAction(0);
          return;
        }
        if (drewPlayable && hk.hitRect(x, y, 252, 332, 110, 38)) {
          statusMsg = 'Passed turn'; advanceTurn(1); g.fx('tap'); return;
        }
        const { cw, ch, step, startX, baseY } = handCardLayout();
        for (let i = hands[0].length - 1; i >= 0; i--) {
          const cx = startX + i * step;
          const ok = canPlay(hands[0][i]);
          const cy = baseY - (ok ? 16 : 0);
          const hitW = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
          if (hk.hitRect(x, y, cx, cy, hitW, ch)) {
            selIdx = i;
            if (ok) playCard(0, i);
            else { g.fx('hit'); g.popup(cx + cw / 2, cy - 10, 'Cannot play', '#fb7185'); }
            return;
          }
        }
      },
      key(code) {
        if (phase === 'roundOver') { if (code === 'Space' || code === 'Enter') startRound(); return; }
        if (phase === 'wild') {
          if (code >= 'Digit1' && code <= 'Digit4') {
            activeColor = Number(code[5]) - 1; phase = 'play';
            const wc = pendingWildCard; pendingWildCard = null;
            resolvePlayedCard(0, wc);
          }
          return;
        }
        if (phase !== 'play') return;
        if (code === 'KeyU') { shoutUno(); return; }
        if (turn !== 0) return;
        const n = hands[0].length;
        if (code >= 'Digit1' && code <= 'Digit9') {
          const idx = Number(code[5]) - 1;
          if (idx < n) {
            selIdx = idx;
            if (canPlay(hands[0][idx])) playCard(0, idx);
            else g.fx('tap');
          }
          return;
        }
        if (code === 'ArrowLeft' && n) { selIdx = (selIdx + n - 1) % n; g.fx('tap'); }
        else if (code === 'ArrowRight' && n) { selIdx = (selIdx + 1) % n; g.fx('tap'); }
        else if (code === 'KeyD') {
          if (drewPlayable) { advanceTurn(1); g.fx('tap'); }
          else doDrawAction(0);
        } else if (code === 'Space' || code === 'Enter') {
          if (n && canPlay(hands[0][selIdx])) playCard(0, selIdx);
          else if (drewPlayable) { advanceTurn(1); g.fx('tap'); }
          else doDrawAction(0);
        }
      },
      draw() {
        drawParlorTable(c, ck, '#132445', '#070e1f', UNO_BRIGHT[activeColor]);
        drawHudBar(c, hk, [
          { text: chaos ? 'Stacking Chaos' : 'Classic UNO', w: 112, accent: '#f5b841', color: '#fde68a' },
          { text: `You: ${scores[0]}/${GOAL}`, w: 110, color: '#86efac' },
          { text: `Nova ${scores[1]} · Kai ${scores[2]} · Mia ${scores[3]}`, w: 236, color: '#cbd5e1' },
          { text: 'Color: ' + UNO_NAMES[activeColor], w: 112, accent: UNO_BRIGHT[activeColor], color: UNO_BRIGHT[activeColor] }
        ], [], mx, my);

        // Glowing spotlight on active seat
        if (phase === 'play') {
          const [ax, ay] = seatPos(turn);
          drawSpotlight(c, ax, ay, turn === 0 ? 155 : 108, UNO_BRIGHT[activeColor], animT);
        }

        // Animated Direction Ring in center
        c.save();
        c.translate(480, 254);
        c.rotate(ringAngle);
        c.beginPath(); c.arc(0, 0, 122, 0, Math.PI * 2);
        c.strokeStyle = UNO_BRIGHT[activeColor] + '66';
        c.lineWidth = 4; c.setLineDash([18, 14]); c.stroke(); c.setLineDash([]);
        for (let a = 0; a < 4; a++) {
          const ang = a * Math.PI / 2;
          c.save();
          c.rotate(ang);
          c.translate(122, 0);
          c.fillStyle = UNO_BRIGHT[activeColor];
          c.beginPath();
          c.moveTo(0, dir * 10); c.lineTo(-7, -dir * 6); c.lineTo(7, -dir * 6);
          c.closePath(); c.fill();
          c.restore();
        }
        c.restore();

        // Draw pile & Discard pile
        const drawHl = phase === 'play' && turn === 0 && (pendingDraw > 0 || !hands[0].some(canPlay));
        const drawHov = phase === 'play' && turn === 0 && hk.hitRect(mx, my, 384, 198, 78, 112);
        drawUnoCard(c, 384, 198 - (drawHov ? 4 : 0), 78, 112, { col: 0, val: '0' }, false, drawHl || drawHov, false);
        txt(c, pendingDraw > 0 ? `DRAW +${pendingDraw}` : `DRAW (${deck.length})`, 423, 323, 11.5, drawHl ? '#fde047' : '#94a3b8', 'center', 800);

        const top = discard[discard.length - 1];
        if (top) drawUnoCard(c, 498, 198, 78, 112, top, true, false, false);
        c.beginPath(); c.arc(537, 324, 9, 0, Math.PI * 2);
        c.fillStyle = UNO_COLS[activeColor]; c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
        txt(c, UNO_NAMES[activeColor], 556, 324.5, 11.5, UNO_BRIGHT[activeColor], 'left', 900);

        // Opponent seats (1:Left, 2:Top, 3:Right)
        for (let p = 1; p < 4; p++) {
          const [sx, sy] = seatPos(p);
          const isT = phase === 'play' && turn === p;
          rr(c, sx - 68, sy - 34, 136, 68, 12, 'rgba(8,14,26,0.92)', isT ? '#fde047' : 'rgba(255,255,255,0.16)', isT ? 2.4 : 1.2);
          txt(c, seatNames[p], sx, sy - 16, 13, '#f8fafc', 'center', 800);
          const cnt = hands[p].length;
          txt(c, cnt + (cnt === 1 ? ' CARD — UNO!' : ' cards'), sx, sy + 6, 12.5, cnt === 1 ? '#fde047' : '#94a3b8', 'center', 800);
          const show = Math.min(cnt, 6);
          for (let k = 0; k < show; k++) {
            rr(c, sx - (show - 1) * 6 - 7 + k * 12, sy + 18, 14, 20, 3, '#1e293b', '#f59e0b', 1);
          }
        }

        // Status pill
        txt(c, statusMsg, 480, 174, 13, '#e2e8f0', 'center', 700);

        // UNO! Shout button
        if (phase === 'play' && hands[0].length <= 2) {
          const pulse = 0.5 + 0.5 * Math.sin(animT * 8);
          const col = unoCalled ? '#22c55e' : (unoGrace > 0 ? '#ef4444' : '#f59e0b');
          rr(c, 718, 326, 114, 46, 23, col, '#ffffff', 2 + pulse * 1.5);
          txt(c, unoCalled ? 'UNO SAFE!' : 'UNO! (U)', 775, 349.5, 16, unoCalled ? '#06121f' : '#ffffff', 'center', 900);
        }

        if (drewPlayable && turn === 0 && phase === 'play') {
          hk.button(252, 332, 110, 38, 'PASS (D)', hk.hitRect(mx, my, 252, 332, 110, 38), '#94a3b8');
        }

        // Player hand with smooth hover lift
        const { cw, ch, step, startX, baseY } = handCardLayout();
        const hovIdx = hoveredHandIdx();
        for (let i = 0; i < hands[0].length; i++) {
          const card = hands[0][i];
          const ok = phase === 'play' && turn === 0 && canPlay(card);
          const isHov = i === hovIdx && ok;
          const isSel = (i === selIdx && turn === 0) || isHov;
          const cx = startX + i * step;
          const cy = baseY - (ok ? 16 : 0) - (isHov ? 12 : (i === selIdx && turn === 0 ? 7 : 0));
          c.save();
          if (phase === 'play' && turn === 0 && !ok) c.globalAlpha = 0.65;
          drawUnoCard(c, cx, cy, cw, ch, card, true, isSel, ok);
          c.restore();
        }

        uFly.draw(c);

        // Wild color picker modal
        if (phase === 'wild') {
          rr(c, 272, 198, 416, 140, 16, 'rgba(6,12,24,0.95)', '#f5b841', 2.2);
          txt(c, 'CHOOSE WILD COLOR (1–4)', 480, 224, 16, '#fde68a', 'center', 900);
          for (let q = 0; q < 4; q++) {
            const bx = 304 + q * 92, by = 248;
            const hov = hk.hitRect(mx, my, bx, by, 80, 64);
            rr(c, bx, by, 80, 64, 12, UNO_COLS[q], hov ? '#ffffff' : 'rgba(255,255,255,0.45)', hov ? 3 : 1.5);
            txt(c, UNO_NAMES[q], bx + 40, by + 26, 12.5, '#ffffff', 'center', 900);
            txt(c, '[' + (q + 1) + ']', bx + 40, by + 46, 11, 'rgba(255,255,255,0.85)', 'center', 700);
          }
        }

        if (phase === 'roundOver' || phase === 'matchOver') {
          hk.banner(roundTitle, roundSub, 1, '#facc15');
          if (phase === 'roundOver') {
            hk.button(365, 360, 230, 46, 'NEXT ROUND (Space)', true, '#facc15');
          }
        }
      }
    };
  }

  registerGame({
    id: 'uno',
    title: 'Color Uno',
    cat: 'Cards',
    counterpart: 'UNO',
    create: createUno,
    description: 'Match colors and numbers, trigger Skips, Reverses, and Wild +4s around a glowing 4-seat table — and never forget to shout UNO!',
    guide: 'Click card / ← → + Space|Play card,Click Deck / D|Draw or Pass,U|Shout UNO!,1–4|Choose Wild color',
    modes: ['4-Player Classic', 'Stacking Chaos'],
    modeDetails: [
      'Official 108-card UNO match to 250 points with Skip, Reverse, +2, Wild, and Wild +4.',
      'Chain +2 on +2 and +4 on +4 to build brutal draw stacks and pass the penalty onward!'
    ],
    mastery: [
      'Press U (or tap UNO!) when down to 2 cards so you never take a +2 catch penalty!',
      'Shout UNO! and win a round',
      'Land a Wild +4 or a stacked draw penalty on a rival',
      'Reach 250 points to win the Color Uno Match'
    ],
    playTips: 'Playable cards automatically lift up on your turn. Hold Wild cards for late-game color locks and watch the glowing turn ring after every Reverse!',
    aliases: 'uno color cards skip reverse wild draw four party family',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'KeyD', 'KeyU', 'Digit1', 'Digit2', 'Digit3', 'Digit4'],
    cover(h) {
      coverBackdrop(h, '#0d1633', '#1d2d5c', '#070b1a', '#facc1540');
      coverUnoCard(h, 186, 166 + h.float * 3, 92, 134, '#dc2626', '+2', -0.24 + h.tilt * 0.03);
      coverUnoCard(h, 260, 148 - h.float * 2, 92, 134, '#2563eb', '⇄', -0.09, );
      coverUnoCard(h, 336, 148 + h.float * 2, 92, 134, '#16a34a', '⊘', 0.09);
      coverUnoCard(h, 412, 166 - h.float * 3, 96, 138, '#0f172a', '+4', 0.24 + h.tilt * 0.03);
      h.txt(h.c, 'COLOR UNO', 300, 278, 25, '#fde047', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 7: hearts — Queen of Spades (Hearts)
  // =========================================================================
  const HI_RANK = r => (r === 1 ? 14 : r);
  const SORT_SUIT_ORDER = [2, 3, 1, 0]; // ♣(3)->0, ♦(2)->1, ♠(0)->2, ♥(1)->3

  function sortTrickHand(hand) {
    hand.sort((a, b) => (SORT_SUIT_ORDER[a.s] - SORT_SUIT_ORDER[b.s]) || (HI_RANK(a.r) - HI_RANK(b.r)));
  }

  function createHearts(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), sfx = parlorAudio(g);
    const TARGET = g.mode === 1 ? 50 : 100;
    const names = ['You', 'West', 'North', 'East'];
    const PASS_LABELS = ['Pass 3 Left ←', 'Pass 3 Right →', 'Pass 3 Across ↑', 'Hold Hand (No Pass)'];

    let hands = [[], [], [], []], totalPts = [0, 0, 0, 0], handPts = [0, 0, 0, 0];
    let phase = 'pass'; // 'pass' | 'play' | 'trickPause' | 'handOver' | 'matchOver'
    let handNum = 0, trickNum = 0, turn = 0, leadSuit = -1, heartsBroken = false;
    let trick = []; // [{ seat, card }]
    let passSel = new Set(), receivedSet = new Set();
    let aiTimer = 0, pauseTimer = 0, overTimer = 0, animT = 0, trickWinner = -1;
    let cursorIdx = 0, mx = -1, my = -1;
    let bannerTitle = '', bannerSub = '', statusMsg = '';
    let arcadeScore = 0, medal0 = false;

    function isPenalty(card) { return card.s === 1 || (card.s === 0 && card.r === 12); }

    function cardPenalty(card) { return card.s === 1 ? 1 : (card.s === 0 && card.r === 12 ? 13 : 0); }

    function dealHand() {
      handNum++;
      fly.clear();
      const deck = ck.shuffleDeck(ck.makeDeck(1));
      hands = [[], [], [], []];
      handPts = [0, 0, 0, 0];
      trick = []; trickNum = 0; leadSuit = -1; heartsBroken = false;
      passSel.clear(); receivedSet.clear();
      for (let i = 0; i < 52; i++) {
        deck[i].up = true;
        hands[i % 4].push(deck[i]);
      }
      for (let p = 0; p < 4; p++) sortTrickHand(hands[p]);
      cursorIdx = 0;

      const passMode = (handNum - 1) % 4;
      if (passMode === 3) {
        beginPlay();
      } else {
        phase = 'pass';
        statusMsg = `Select 3 cards to ${PASS_LABELS[passMode].toLowerCase()}`;
      }
      g.fx('tap'); sfx.cardSlide();
    }

    function pickAiPass(hand) {
      const scored = hand.map((card, i) => {
        let sc = HI_RANK(card.r);
        if (card.s === 0 && card.r === 12) sc += 50;
        else if (card.s === 0 && (card.r === 1 || card.r === 13)) sc += 32;
        else if (card.s === 1 && HI_RANK(card.r) >= 10) sc += 18;
        return { i, sc };
      }).sort((a, b) => b.sc - a.sc);
      return scored.slice(0, 3).map(x => x.i).sort((a, b) => b - a);
    }

    function executePass() {
      if (passSel.size !== 3) return;
      const passMode = (handNum - 1) % 4;
      const offset = passMode === 0 ? 1 : passMode === 1 ? 3 : 2;
      const outgoing = [[], [], [], []];

      const myIdxs = [...passSel].sort((a, b) => b - a);
      for (const idx of myIdxs) outgoing[0].push(hands[0].splice(idx, 1)[0]);
      for (let p = 1; p < 4; p++) {
        const idxs = pickAiPass(hands[p]);
        for (const idx of idxs) outgoing[p].push(hands[p].splice(idx, 1)[0]);
      }
      receivedSet.clear();
      for (let p = 0; p < 4; p++) {
        const dst = (p + offset) % 4;
        for (const card of outgoing[p]) {
          hands[dst].push(card);
          if (dst === 0) receivedSet.add(card);
        }
      }
      for (let p = 0; p < 4; p++) sortTrickHand(hands[p]);
      passSel.clear();
      g.fx('score'); sfx.cardSlide();
      beginPlay();
    }

    function beginPlay() {
      phase = 'play';
      trickNum = 1;
      trick = []; leadSuit = -1;
      turn = 0;
      for (let p = 0; p < 4; p++) {
        if (hands[p].some(x => x.s === 3 && x.r === 2)) { turn = p; break; }
      }
      statusMsg = `${names[turn]} leads the 2♣`;
      if (turn !== 0) aiTimer = 0.65;
    }

    function getLegalIndices(pIdx) {
      const hand = hands[pIdx];
      if (!hand.length) return [];
      if (trick.length === 0) {
        if (trickNum === 1) {
          const twoC = hand.findIndex(x => x.s === 3 && x.r === 2);
          if (twoC >= 0) return [twoC];
        }
        if (!heartsBroken) {
          const nonH = [];
          for (let i = 0; i < hand.length; i++) if (hand[i].s !== 1) nonH.push(i);
          if (nonH.length) return nonH;
        }
        return hand.map((_, i) => i);
      }
      const same = [];
      for (let i = 0; i < hand.length; i++) if (hand[i].s === leadSuit) same.push(i);
      if (same.length) return same;
      if (trickNum === 1) {
        const safe = [];
        for (let i = 0; i < hand.length; i++) if (!isPenalty(hand[i])) safe.push(i);
        if (safe.length) return safe;
      }
      return hand.map((_, i) => i);
    }

    function playCard(pIdx, idx) {
      const legal = getLegalIndices(pIdx);
      if (!legal.includes(idx)) return false;
      const [sx, sy] = pIdx === 0 ? (() => { const l = handLayout(); return [l.startX + idx * l.step, l.baseY - 12]; })() : seatPos(pIdx);
      const card = hands[pIdx].splice(idx, 1)[0];
      if (pIdx === 0) {
        receivedSet.clear();
        cursorIdx = clamp(cursorIdx, 0, Math.max(0, hands[0].length - 1));
      }
      if (trick.length === 0) leadSuit = card.s;
      const [tx, ty] = trickPos(pIdx);
      fly.add(card, sx - (pIdx === 0 ? 0 : 34), sy - (pIdx === 0 ? 0 : 48), tx, ty, 74, 102, 0.20);
      if (card.s === 0 && card.r === 12) {
        sfx.queenSting(tx + 37, ty + 51);
        g.shake(4);
        g.popup(tx + 37, ty + 20, 'QUEEN OF SPADES!', '#ef4444');
      } else if (card.s === 1 && !heartsBroken) {
        heartsBroken = true;
        g.ring?.(480, 236, '#fb7185', 130);
        g.chord?.([57, 60, 64], 0.28, 'triangle', 0.20);
        g.popup(480, 175, '♥ HEARTS BROKEN!', '#fb7185');
      } else {
        sfx.cardSlide();
      }
      trick.push({ seat: pIdx, card });
      g.fx('click');

      if (trick.length === 4) {
        let win = trick[0];
        for (let i = 1; i < 4; i++) {
          if (trick[i].card.s === leadSuit && HI_RANK(trick[i].card.r) > HI_RANK(win.card.r)) win = trick[i];
        }
        trickWinner = win.seat;
        phase = 'trickPause';
        pauseTimer = 0.85;
        statusMsg = `${names[trickWinner]} takes the trick`;
      } else {
        turn = (turn + 1) % 4;
        if (turn !== 0) aiTimer = 0.45;
        else statusMsg = 'Your turn — follow ' + SUITS[leadSuit];
      }
      return true;
    }

    function collectTrick() {
      let pts = 0;
      const [wx, wy] = seatPos(trickWinner);
      for (let i = 0; i < trick.length; i++) {
        const t = trick[i];
        pts += cardPenalty(t.card);
        const [tx, ty] = trickPos(t.seat);
        fly.add(t.card, tx, ty, wx - 36, wy - 48, 70, 96, 0.26, i * 0.025);
      }
      handPts[trickWinner] += pts;
      if (pts > 0) {
        g.popup(wx, wy, `+${pts} pts`, '#fb7185');
        g.fx(trickWinner === 0 ? 'hit' : 'tap');
      }
      trick = []; leadSuit = -1;
      if (hands[0].length === 0) {
        endHand();
        return;
      }
      trickNum++;
      turn = trickWinner;
      phase = 'play';
      statusMsg = turn === 0 ? 'Your lead!' : `${names[turn]} leads`;
      if (turn !== 0) aiTimer = 0.55;
    }

    function endHand() {
      const moon = handPts.findIndex(x => x === 26);
      if (moon >= 0) {
        for (let p = 0; p < 4; p++) handPts[p] = p === moon ? 0 : 26;
        bannerTitle = moon === 0 ? 'YOU SHOT THE MOON!!' : `${names[moon].toUpperCase()} SHOT THE MOON!`;
        bannerSub = 'All opponents receive +26 points!';
        sfx.moonShot();
        if (moon === 0) { arcadeScore += 500; g.medal(2); g.burst(480, 240, '#f5b841', 34); }
        g.fx('clear');
      } else {
        bannerTitle = `HAND ${handNum} COMPLETE`;
        bannerSub = `You took ${handPts[0]} pts · Total ${totalPts[0] + handPts[0]}`;
        if (handPts[0] === 0) sfx.fanfareWin();
      }
      for (let p = 0; p < 4; p++) totalPts[p] += handPts[p];
      if (handPts[0] === 0 && !medal0) { medal0 = true; g.medal(0); }
      arcadeScore += Math.max(0, 26 - handPts[0]) * 15 + (handPts[0] === 0 ? 100 : 0);
      g.score(arcadeScore);

      if (Math.max(...totalPts) >= TARGET) {
        phase = 'matchOver';
        overTimer = 1.85;
        const minPts = Math.min(...totalPts);
        const won = totalPts[0] === minPts;
        if (won) {
          arcadeScore += 450;
          g.score(arcadeScore);
          g.medal(1);
          if (totalPts[0] < 15) g.medal(2);
          bannerTitle = 'HEARTS CHAMPION!';
          bannerSub = `Lowest score: ${totalPts[0]} pts!`;
          sfx.fanfareWin();
          g.fx('clear');
        } else {
          const wIdx = totalPts.indexOf(minPts);
          bannerTitle = `${names[wIdx].toUpperCase()} WINS THE MATCH`;
          bannerSub = `You finished with ${totalPts[0]} pts (Winner: ${minPts})`;
          g.fx('over');
        }
      } else {
        phase = 'handOver';
      }
    }

    function runAI(pIdx) {
      const hand = hands[pIdx];
      const legal = getLegalIndices(pIdx);
      if (trick.length === 0) {
        legal.sort((a, b) => {
          const ca = hand[a], cb = hand[b];
          const pa = (ca.s === 0 && HI_RANK(ca.r) >= 12 ? 30 : 0) + HI_RANK(ca.r);
          const pb = (cb.s === 0 && HI_RANK(cb.r) >= 12 ? 30 : 0) + HI_RANK(cb.r);
          return pa - pb;
        });
        playCard(pIdx, legal[0]);
        return;
      }
      const following = hand[legal[0]].s === leadSuit;
      if (following) {
        let highestLed = 0, trickHasPts = false;
        for (const t of trick) {
          if (t.card.s === leadSuit) highestLed = Math.max(highestLed, HI_RANK(t.card.r));
          if (isPenalty(t.card)) trickHasPts = true;
        }
        const under = legal.filter(i => HI_RANK(hand[i].r) < highestLed);
        if (under.length) {
          under.sort((a, b) => HI_RANK(hand[b].r) - HI_RANK(hand[a].r));
          playCard(pIdx, under[0]);
        } else if (trick.length === 3 && !trickHasPts) {
          legal.sort((a, b) => (hand[a].s === 0 && hand[a].r === 12 ? 1 : 0) - (hand[b].s === 0 && hand[b].r === 12 ? 1 : 0) || HI_RANK(hand[b].r) - HI_RANK(hand[a].r));
          playCard(pIdx, legal[0]);
        } else {
          legal.sort((a, b) => HI_RANK(hand[a].r) - HI_RANK(hand[b].r));
          playCard(pIdx, legal[0]);
        }
      } else {
        legal.sort((a, b) => {
          const scoreDump = card => (card.s === 0 && card.r === 12 ? 200 : card.s === 0 && card.r === 1 ? 150 : card.s === 0 && card.r === 13 ? 140 : card.s === 1 ? 60 + HI_RANK(card.r) : HI_RANK(card.r));
          return scoreDump(hand[b]) - scoreDump(hand[a]);
        });
        playCard(pIdx, legal[0]);
      }
    }

    function seatPos(s) { return [[480, 445], [122, 236], [480, 92], [838, 236]][s]; }
    function trickPos(s) { return [[442, 250], [358, 194], [442, 138], [526, 194]][s]; }

    function handLayout() {
      const n = hands[0].length, cw = 72, ch = 104;
      const step = n > 1 ? Math.min(54, (740 - cw) / (n - 1)) : 0;
      const startX = 480 - (cw + step * Math.max(0, n - 1)) / 2;
      return { cw, ch, step, startX, baseY: 410 };
    }

    function hoveredCard() {
      if ((phase !== 'pass' && !(phase === 'play' && turn === 0)) || mx < 0) return -1;
      const { cw, ch, step, startX, baseY } = handLayout();
      const legal = phase === 'play' ? new Set(getLegalIndices(0)) : null;
      for (let i = hands[0].length - 1; i >= 0; i--) {
        const cx = startX + i * step;
        const lifted = (phase === 'pass' && passSel.has(i)) || (phase === 'play' && legal.has(i));
        const cy = baseY - (lifted ? 16 : 0);
        const hw = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
        if (hk.hitRect(mx, my, cx, cy, hw, ch)) return i;
      }
      return -1;
    }

    dealHand();

    return {
      update(dt) {
        animT += dt;
        fly.update(dt);
        if (phase === 'matchOver') {
          if (overTimer > 0) {
            overTimer -= dt;
            if (overTimer <= 0) g.over(totalPts[0] === Math.min(...totalPts) ? 'Hearts Champion!' : 'Hearts Match Over', `Final Penalty Score: ${totalPts[0]} pts`);
          }
          return;
        }
        if (phase === 'trickPause') {
          pauseTimer -= dt;
          if (pauseTimer <= 0) collectTrick();
          return;
        }
        if (phase === 'play' && turn !== 0) {
          aiTimer -= dt;
          if (aiTimer <= 0) runAI(turn);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down') return;
        if (phase === 'handOver') {
          if (hk.hitRect(x, y, 365, 360, 230, 46)) dealHand();
          return;
        }
        if (phase === 'pass' && passSel.size === 3 && hk.hitRect(x, y, 365, 336, 230, 44)) {
          executePass(); return;
        }
        if (phase !== 'pass' && !(phase === 'play' && turn === 0)) return;
        const { cw, ch, step, startX, baseY } = handLayout();
        const legal = phase === 'play' ? new Set(getLegalIndices(0)) : null;
        for (let i = hands[0].length - 1; i >= 0; i--) {
          const cx = startX + i * step;
          const lifted = (phase === 'pass' && passSel.has(i)) || (phase === 'play' && legal.has(i));
          const cy = baseY - (lifted ? 16 : 0);
          const hw = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
          if (hk.hitRect(x, y, cx, cy, hw, ch)) {
            cursorIdx = i;
            if (phase === 'pass') {
              if (passSel.has(i)) { passSel.delete(i); g.fx('tap'); }
              else if (passSel.size < 3) { passSel.add(i); g.fx('tap'); }
            } else {
              if (!playCard(0, i)) { g.fx('hit'); g.popup(cx + cw / 2, cy - 10, 'Must follow rules', '#fb7185'); }
            }
            return;
          }
        }
      },
      key(code) {
        if (phase === 'handOver') { if (code === 'Space' || code === 'Enter') dealHand(); return; }
        const n = hands[0].length;
        if (code >= 'Digit1' && code <= 'Digit9') {
          const idx = Number(code[5]) - 1;
          if (idx < n) {
            cursorIdx = idx;
            if (phase === 'pass') {
              if (passSel.has(idx)) passSel.delete(idx);
              else if (passSel.size < 3) passSel.add(idx);
              g.fx('tap');
            } else if (phase === 'play' && turn === 0) {
              playCard(0, idx);
            }
          }
          return;
        }
        if (code === 'ArrowLeft' && n) { cursorIdx = (cursorIdx + n - 1) % n; g.fx('tap'); }
        else if (code === 'ArrowRight' && n) { cursorIdx = (cursorIdx + 1) % n; g.fx('tap'); }
        else if (code === 'Enter' && phase === 'pass' && passSel.size === 3) { executePass(); }
        else if (code === 'Space' || code === 'Enter') {
          if (phase === 'pass' && n) {
            if (passSel.has(cursorIdx)) passSel.delete(cursorIdx);
            else if (passSel.size < 3) passSel.add(cursorIdx);
            g.fx('tap');
          } else if (phase === 'play' && turn === 0) {
            playCard(0, cursorIdx);
          }
        }
      },
      draw() {
        drawParlorTable(c, ck, '#38142a', '#160711', '#fb7185');
        const passMode = (handNum - 1) % 4;
        drawHudBar(c, hk, [
          { text: g.mode === 1 ? 'Quick 50' : 'Standard 100', w: 102, accent: '#f5b841', color: '#fde68a' },
          { text: 'Hand ' + handNum, w: 76 },
          { text: PASS_LABELS[passMode], w: 144, color: '#7dd3fc' },
          { text: heartsBroken ? '♥ Broken' : '♥ Locked', w: 94, color: heartsBroken ? '#fb7185' : '#94a3b8' },
          { text: `Your Total: ${totalPts[0]}/${TARGET}`, w: 132, color: '#86efac' }
        ], [], mx, my);

        if (phase === 'play') {
          const [ax, ay] = seatPos(turn);
          drawSpotlight(c, ax, ay, turn === 0 ? 150 : 100, '#f5c451', animT);
        }

        // Compact Scorecard top-right
        rr(c, 742, 54, 194, 114, 12, 'rgba(8,10,18,0.88)', 'rgba(245,196,81,0.34)', 1.3);
        txt(c, 'SCOREBOARD (Low Wins)', 839, 70, 10.5, '#fde68a', 'center', 800);
        for (let p = 0; p < 4; p++) {
          const ry = 90 + p * 20;
          txt(c, names[p], 758, ry, 12, p === 0 ? '#86efac' : '#e2e8f0', 'left', 700);
          txt(c, `+${handPts[p]}`, 864, ry, 12, handPts[p] > 0 ? '#fb7185' : '#94a3b8', 'right', 700);
          txt(c, String(totalPts[p]), 922, ry, 13, '#f8fafc', 'right', 900);
        }

        // Seat badges
        for (let p = 1; p < 4; p++) {
          const [sx, sy] = seatPos(p);
          const isT = phase === 'play' && turn === p;
          rr(c, sx - 64, sy - 26, 128, 52, 12, 'rgba(8,12,20,0.88)', isT ? '#f5b841' : 'rgba(255,255,255,0.16)', isT ? 2.2 : 1.2);
          txt(c, names[p], sx, sy - 9, 13, '#f8fafc', 'center', 800);
          txt(c, `${hands[p].length} cards · +${handPts[p]}`, sx, sy + 11, 11.5, handPts[p] > 0 ? '#fda4af' : '#94a3b8', 'center', 700);
        }

        // Center Trick Arena
        c.save();
        c.beginPath(); c.arc(480, 238, 118, 0, Math.PI * 2);
        c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
        c.strokeStyle = 'rgba(245,196,81,0.24)'; c.lineWidth = 1.6; c.stroke();
        c.restore();

        for (const t of trick) {
          const [tx, ty] = trickPos(t.seat);
          const isWin = phase === 'trickPause' && t.seat === trickWinner;
          ck.drawCard(tx, ty, 74, 102, t.card.r, t.card.s, true, isWin, false);
        }

        txt(c, statusMsg, 480, 384, 13, '#fde68a', 'center', 700);

        if (phase === 'pass') {
          const ready = passSel.size === 3;
          hk.button(365, 336, 230, 44, ready ? `${PASS_LABELS[passMode]} (Enter)` : `Pick ${3 - passSel.size} more card(s)`, ready, '#f5b841');
        }

        // Player hand with hover lift
        const { cw, ch, step, startX, baseY } = handLayout();
        const legal = phase === 'play' && turn === 0 ? new Set(getLegalIndices(0)) : null;
        const hov = hoveredCard();
        for (let i = 0; i < hands[0].length; i++) {
          const card = hands[0][i];
          const isLegal = legal ? legal.has(i) : true;
          const isHov = i === hov && isLegal;
          const isSel = (phase === 'pass' && passSel.has(i)) || i === cursorIdx || isHov;
          const isRec = receivedSet.has(card);
          const cx = startX + i * step;
          const cy = baseY - (phase === 'pass' && passSel.has(i) ? 22 : (legal && isLegal ? 12 : 0)) - (isHov ? 10 : (i === cursorIdx ? 5 : 0));
          c.save();
          if (legal && !isLegal) c.globalAlpha = 0.55;
          drawStackCard(c, ck, cx, cy, cw, ch, card, isSel, isRec, false);
          c.restore();
        }

        fly.draw(c, ck);

        if (phase === 'handOver' || phase === 'matchOver') {
          hk.banner(bannerTitle, bannerSub, 1, '#f5b841');
          if (phase === 'handOver') hk.button(365, 360, 230, 46, 'NEXT HAND (Space)', true, '#f5b841');
        }
      }
    };
  }

  registerGame({
    id: 'hearts',
    title: 'Queen of Spades',
    cat: 'Cards',
    counterpart: 'Hearts',
    create: createHearts,
    description: 'Authentic 4-player Hearts with rotating 3-card Pass, 2♣ opening lead, Hearts-broken enforcement, and full Shoot-the-Moon comebacks!',
    guide: 'Click card / ← → + Space|Select or play card,Enter|Confirm 3-card Pass',
    modes: ['Standard 100', 'Quick 50'],
    modeDetails: [
      'Full parlor Hearts match ending at 100 penalty points — lowest score takes the crown!',
      'Brisk 50-point match where dodging a single Queen of Spades can seal victory.'
    ],
    mastery: [
      'Pass away high Spades (A♠, K♠, Q♠) or void a short suit early so you can safely dump Hearts!',
      'Finish an entire hand with 0 penalty points',
      'Win a Hearts match with the lowest total score',
      'Shoot the Moon (all 13 Hearts + Q♠) or win under 15 total points'
    ],
    playTips: 'Every Heart counts 1 point and the Queen of Spades counts 13. Capturing ALL 26 penalty points in one hand Shoots the Moon — giving +26 to every rival!',
    aliases: 'hearts queen of spades trick taking cards shoot the moon parlor',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'Enter'],
    cover(h) {
      coverBackdrop(h, '#280d1e', '#4c1836', '#14060f', '#fb718544');
      coverCard(h, 206, 168 + h.float * 3, 94, 132, 'A', '♥', -0.20 + h.tilt * 0.03, true);
      coverCard(h, 300, 146 - h.float * 3, 104, 146, 'Q', '♠', 0, true, true);
      coverCard(h, 394, 168 + h.float * 3, 94, 132, 'K', '♥', 0.20 + h.tilt * 0.03, true);
      h.txt(h.c, 'QUEEN OF SPADES', 300, 278, 22, '#fda4af', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 8: spades — Spades Table (Spades)
  // =========================================================================
  function createSpades(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer(), sfx = parlorAudio(g);
    const TARGET = g.mode === 1 ? 250 : 500;
    const names = ['You', 'Rex', 'Clara (Partner)', 'Vera'];

    let hands = [[], [], [], []], teamScore = [0, 0], teamBags = [0, 0];
    let bids = [-1, -1, -1, -1], tricks = [0, 0, 0, 0];
    let phase = 'bid'; // 'bid' | 'play' | 'trickPause' | 'handOver' | 'matchOver'
    let handNum = 0, dealerIdx = 3, turn = 0, leadSuit = -1, spadesBroken = false;
    let trick = [], trickWinner = -1;
    let aiTimer = 0, pauseTimer = 0, overTimer = 0, animT = 0;
    let suggestedBid = 3, bidChoice = 3, cursorIdx = 0;
    let bannerTitle = '', bannerSub = '', statusMsg = '';
    let mx = -1, my = -1, arcadeScore = 0, medal0 = false, medal1 = false;

    function calcAiBid(hand) {
      const spades = hand.filter(x => x.s === 0);
      let est = 0;
      for (const card of spades) {
        const v = HI_RANK(card.r);
        if (v === 14) est += 1.0;
        else if (v === 13 && spades.length >= 2) est += 0.85;
        else if (v === 12 && spades.length >= 3) est += 0.65;
      }
      if (spades.length >= 4) est += (spades.length - 3) * 0.65;
      for (let s = 1; s < 4; s++) {
        const sc = hand.filter(x => x.s === s);
        if (sc.some(x => x.r === 1)) est += 0.9;
        if (sc.some(x => x.r === 13) && sc.length >= 2) est += 0.55;
        if (sc.length === 0 && spades.length >= 2) est += 0.45;
      }
      const rounded = Math.round(est);
      const maxSpade = spades.reduce((m, x) => Math.max(m, HI_RANK(x.r)), 0);
      const hasAce = hand.some(x => x.r === 1);
      if (rounded <= 0 && maxSpade <= 10 && !hasAce && spades.length <= 2) return 0;
      return clamp(Math.max(1, rounded), 1, 9);
    }

    function dealHand() {
      handNum++;
      fly.clear();
      dealerIdx = (dealerIdx + 1) % 4;
      const deck = ck.shuffleDeck(ck.makeDeck(1));
      hands = [[], [], [], []];
      bids = [-1, -1, -1, -1];
      tricks = [0, 0, 0, 0];
      trick = []; leadSuit = -1; spadesBroken = false;
      for (let i = 0; i < 52; i++) { deck[i].up = true; hands[i % 4].push(deck[i]); }
      for (let p = 0; p < 4; p++) sortTrickHand(hands[p]);
      cursorIdx = 0;

      const firstBid = (dealerIdx + 1) % 4;
      let p = firstBid;
      while (p !== 0) {
        bids[p] = calcAiBid(hands[p]);
        p = (p + 1) % 4;
      }
      suggestedBid = calcAiBid(hands[0]);
      bidChoice = suggestedBid;
      phase = 'bid';
      statusMsg = 'Choose your bid (0 = NIL for ±100 bonus)';
      g.fx('tap'); sfx.cardSlide();
    }

    function submitMyBid(b) {
      bids[0] = clamp(b, 0, 13);
      for (let p = 1; p < 4; p++) if (bids[p] < 0) bids[p] = calcAiBid(hands[p]);
      phase = 'play';
      turn = (dealerIdx + 1) % 4;
      statusMsg = `${names[turn]} leads Trick 1`;
      g.fx('score');
      g.chord?.([57, 61, 64], 0.25, 'triangle', 0.18);
      if (turn !== 0) aiTimer = 0.6;
    }

    function getLegalIndices(pIdx) {
      const hand = hands[pIdx];
      if (!hand.length) return [];
      if (trick.length === 0) {
        if (!spadesBroken) {
          const nonS = [];
          for (let i = 0; i < hand.length; i++) if (hand[i].s !== 0) nonS.push(i);
          if (nonS.length) return nonS;
        }
        return hand.map((_, i) => i);
      }
      const same = [];
      for (let i = 0; i < hand.length; i++) if (hand[i].s === leadSuit) same.push(i);
      if (same.length) return same;
      return hand.map((_, i) => i);
    }

    function currentTrickWinner() {
      let best = trick[0];
      for (let i = 1; i < trick.length; i++) {
        const cur = trick[i].card, b = best.card;
        if (cur.s === 0 && b.s !== 0) best = trick[i];
        else if (cur.s === b.s && HI_RANK(cur.r) > HI_RANK(b.r)) best = trick[i];
      }
      return best;
    }

    function playCard(pIdx, idx) {
      const legal = getLegalIndices(pIdx);
      if (!legal.includes(idx)) return false;
      const [sx, sy] = pIdx === 0 ? (() => { const l = handLayout(); return [l.startX + idx * l.step, l.baseY - 12]; })() : seatPos(pIdx);
      const card = hands[pIdx].splice(idx, 1)[0];
      if (pIdx === 0) cursorIdx = clamp(cursorIdx, 0, Math.max(0, hands[0].length - 1));
      if (trick.length === 0) leadSuit = card.s;
      const [tx, ty] = trickPos(pIdx);
      fly.add(card, sx - (pIdx === 0 ? 0 : 34), sy - (pIdx === 0 ? 0 : 48), tx, ty, 74, 102, 0.20);
      if (card.s === 0 && !spadesBroken) {
        spadesBroken = true;
        sfx.trumpChord(tx + 37, ty + 51);
        g.popup(480, 175, '♠ SPADES BROKEN!', '#7dd3fc');
      } else if (card.s === 0 && leadSuit !== 0) {
        sfx.trumpChord(tx + 37, ty + 51);
      } else {
        sfx.cardSlide();
      }
      trick.push({ seat: pIdx, card });
      g.fx('click');

      if (trick.length === 4) {
        trickWinner = currentTrickWinner().seat;
        phase = 'trickPause';
        pauseTimer = 0.85;
        statusMsg = `${names[trickWinner]} wins the trick`;
      } else {
        turn = (turn + 1) % 4;
        if (turn !== 0) aiTimer = 0.45;
        else statusMsg = 'Your turn — follow ' + SUITS[leadSuit];
      }
      return true;
    }

    function collectTrick() {
      tricks[trickWinner]++;
      const team = trickWinner % 2;
      const [wx, wy] = seatPos(trickWinner);
      for (let i = 0; i < trick.length; i++) {
        const [tx, ty] = trickPos(trick[i].seat);
        fly.add(trick[i].card, tx, ty, wx - 36, wy - 48, 70, 96, 0.26, i * 0.025);
      }
      g.popup(wx, wy, 'TRICK!', team === 0 ? '#60a5fa' : '#f87171');
      trick = []; leadSuit = -1;
      if (hands[0].length === 0) {
        endHand();
        return;
      }
      turn = trickWinner;
      phase = 'play';
      statusMsg = turn === 0 ? 'Your lead!' : `${names[turn]} leads`;
      if (turn !== 0) aiTimer = 0.55;
    }

    function scoreTeam(t) {
      const s1 = t, s2 = t + 2;
      let delta = 0, notes = [];
      let contractBid = 0, contractTricks = 0;
      for (const s of [s1, s2]) {
        if (bids[s] === 0) {
          if (tricks[s] === 0) {
            delta += 100; notes.push(`${names[s]} NIL +100!`);
            if (s === 0 && !medal1) { medal1 = true; g.medal(1); }
          } else {
            delta -= 100; notes.push(`${names[s]} NIL BUST -100`);
          }
        } else {
          contractBid += bids[s];
          contractTricks += tricks[s];
        }
      }
      let setTeam = false;
      if (contractBid > 0) {
        if (contractTricks >= contractBid) {
          const over = contractTricks - contractBid;
          delta += contractBid * 10 + over;
          teamBags[t] += over;
          if (t === 0 && !medal0) { medal0 = true; g.medal(0); }
        } else {
          delta -= contractBid * 10;
          setTeam = true;
          notes.push('SET!');
        }
      }
      while (teamBags[t] >= 10) {
        teamBags[t] -= 10;
        delta -= 100;
        notes.push('10 BAGS -100!');
      }
      teamScore[t] += delta;
      return { delta, setTeam, notes };
    }

    function endHand() {
      const us = scoreTeam(0);
      const them = scoreTeam(1);
      if (them.setTeam && !medal1) { medal1 = true; g.medal(1); }
      if (us.delta > 0) {
        arcadeScore += us.delta;
        g.score(arcadeScore);
      }
      bannerTitle = `HAND ${handNum}: US ${us.delta >= 0 ? '+' : ''}${us.delta}  ·  THEM ${them.delta >= 0 ? '+' : ''}${them.delta}`;
      bannerSub = [...us.notes, ...them.notes].join(' · ') || `Score: US ${teamScore[0]} vs THEM ${teamScore[1]}`;
      if (us.delta >= them.delta) { g.fx('score'); g.chord?.([60, 64, 67, 72], 0.36, 'triangle', 0.24); }
      else g.fx('hit');

      const hi = Math.max(teamScore[0], teamScore[1]);
      if (hi >= TARGET && teamScore[0] !== teamScore[1]) {
        phase = 'matchOver';
        overTimer = 1.85;
        if (teamScore[0] > teamScore[1]) {
          arcadeScore += 400;
          g.score(arcadeScore);
          g.medal(2);
          bannerTitle = 'SPADES MATCH VICTORY!';
          bannerSub = `US ${teamScore[0]} — THEM ${teamScore[1]}`;
          sfx.fanfareWin();
          g.fx('clear');
          g.burst(480, 250, '#38bdf8', 32);
        } else {
          bannerTitle = 'OPPONENTS WIN MATCH';
          bannerSub = `US ${teamScore[0]} — THEM ${teamScore[1]}`;
          g.fx('over');
        }
      } else {
        phase = 'handOver';
      }
    }

    function runAI(pIdx) {
      const hand = hands[pIdx], legal = getLegalIndices(pIdx);
      const isNil = bids[pIdx] === 0;
      const partner = (pIdx + 2) % 4;
      const partnerNil = bids[partner] === 0;

      if (isNil) {
        legal.sort((a, b) => (hand[a].s === 0 ? 1 : 0) - (hand[b].s === 0 ? 1 : 0) || HI_RANK(hand[a].r) - HI_RANK(hand[b].r));
        playCard(pIdx, legal[0]);
        return;
      }

      if (trick.length === 0) {
        legal.sort((a, b) => {
          const va = HI_RANK(hand[a].r) + (hand[a].s === 0 ? -4 : 0);
          const vb = HI_RANK(hand[b].r) + (hand[b].s === 0 ? -4 : 0);
          return partnerNil ? vb - va : vb - va;
        });
        playCard(pIdx, legal[0]);
        return;
      }

      const curWin = currentTrickWinner();
      const partnerWinning = curWin.seat === partner;
      const beatsCurrent = idx => {
        const card = hand[idx], b = curWin.card;
        if (card.s === 0 && b.s !== 0) return true;
        return card.s === b.s && HI_RANK(card.r) > HI_RANK(b.r);
      };

      if (partnerWinning && !partnerNil) {
        legal.sort((a, b) => (hand[a].s === 0 ? 20 : 0) + HI_RANK(hand[a].r) - ((hand[b].s === 0 ? 20 : 0) + HI_RANK(hand[b].r)));
        playCard(pIdx, legal[0]);
        return;
      }
      const winners = legal.filter(beatsCurrent);
      if (winners.length) {
        winners.sort((a, b) => (hand[a].s === 0 ? 15 : 0) + HI_RANK(hand[a].r) - ((hand[b].s === 0 ? 15 : 0) + HI_RANK(hand[b].r)));
        playCard(pIdx, winners[0]);
      } else {
        legal.sort((a, b) => (hand[a].s === 0 ? 20 : 0) + HI_RANK(hand[a].r) - ((hand[b].s === 0 ? 20 : 0) + HI_RANK(hand[b].r)));
        playCard(pIdx, legal[0]);
      }
    }

    function seatPos(s) { return [[480, 445], [118, 236], [480, 92], [842, 236]][s]; }
    function trickPos(s) { return [[442, 250], [358, 194], [442, 138], [526, 194]][s]; }
    function handLayout() {
      const n = hands[0].length, cw = 72, ch = 104;
      const step = n > 1 ? Math.min(54, (740 - cw) / (n - 1)) : 0;
      const startX = 480 - (cw + step * Math.max(0, n - 1)) / 2;
      return { cw, ch, step, startX, baseY: 410 };
    }

    function hoveredCard() {
      if (phase !== 'play' || turn !== 0 || mx < 0) return -1;
      const { cw, ch, step, startX, baseY } = handLayout();
      const legal = new Set(getLegalIndices(0));
      for (let i = hands[0].length - 1; i >= 0; i--) {
        const cx = startX + i * step;
        const cy = baseY - (legal.has(i) ? 14 : 0);
        const hw = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
        if (hk.hitRect(mx, my, cx, cy, hw, ch)) return i;
      }
      return -1;
    }

    dealHand();

    return {
      update(dt) {
        animT += dt;
        fly.update(dt);
        if (phase === 'matchOver') {
          if (overTimer > 0) {
            overTimer -= dt;
            if (overTimer <= 0) g.over(teamScore[0] > teamScore[1] ? 'Spades Champions!' : 'Spades Match Over', `US ${teamScore[0]} — THEM ${teamScore[1]}`);
          }
          return;
        }
        if (phase === 'trickPause') {
          pauseTimer -= dt;
          if (pauseTimer <= 0) collectTrick();
          return;
        }
        if (phase === 'play' && turn !== 0) {
          aiTimer -= dt;
          if (aiTimer <= 0) runAI(turn);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down') return;
        if (phase === 'handOver') {
          if (hk.hitRect(x, y, 365, 360, 230, 46)) dealHand();
          return;
        }
        if (phase === 'bid') {
          for (let b = 0; b <= 13; b++) {
            const row = b < 7 ? 0 : 1, col = b % 7;
            const bx = 252 + col * 66, by = 228 + row * 44;
            if (hk.hitRect(x, y, bx, by, 58, 36)) {
              bidChoice = b;
              submitMyBid(b);
              return;
            }
          }
          return;
        }
        if (phase !== 'play' || turn !== 0) return;
        const { cw, ch, step, startX, baseY } = handLayout();
        const legal = new Set(getLegalIndices(0));
        for (let i = hands[0].length - 1; i >= 0; i--) {
          const cx = startX + i * step;
          const cy = baseY - (legal.has(i) ? 14 : 0);
          const hw = i === hands[0].length - 1 ? cw : Math.min(cw, step + 6);
          if (hk.hitRect(x, y, cx, cy, hw, ch)) {
            cursorIdx = i;
            if (!playCard(0, i)) { g.fx('hit'); g.popup(cx + cw / 2, cy - 10, 'Must follow suit', '#fb7185'); }
            return;
          }
        }
      },
      key(code) {
        if (phase === 'handOver') { if (code === 'Space' || code === 'Enter') dealHand(); return; }
        if (phase === 'bid') {
          if (code === 'ArrowLeft') { bidChoice = Math.max(0, bidChoice - 1); g.fx('tap'); }
          else if (code === 'ArrowRight') { bidChoice = Math.min(13, bidChoice + 1); g.fx('tap'); }
          else if (code >= 'Digit0' && code <= 'Digit9') { submitMyBid(Number(code[5])); }
          else if (code === 'Space' || code === 'Enter') { submitMyBid(bidChoice); }
          return;
        }
        const n = hands[0].length;
        if (code >= 'Digit1' && code <= 'Digit9') {
          const idx = Number(code[5]) - 1;
          if (idx < n) {
            cursorIdx = idx;
            if (phase === 'play' && turn === 0) playCard(0, idx);
          }
          return;
        }
        if (code === 'ArrowLeft' && n) { cursorIdx = (cursorIdx + n - 1) % n; g.fx('tap'); }
        else if (code === 'ArrowRight' && n) { cursorIdx = (cursorIdx + 1) % n; g.fx('tap'); }
        else if ((code === 'Space' || code === 'Enter') && phase === 'play' && turn === 0) playCard(0, cursorIdx);
      },
      draw() {
        drawParlorTable(c, ck, '#0c334a', '#051521', '#38bdf8');
        drawHudBar(c, hk, [
          { text: g.mode === 1 ? 'Quick 250' : '2v2 Match 500', w: 112, accent: '#38bdf8', color: '#bae6fd' },
          { text: `US: ${teamScore[0]} (${teamBags[0]} bags)`, w: 148, accent: '#60a5fa', color: '#93c5fd' },
          { text: `THEM: ${teamScore[1]} (${teamBags[1]} bags)`, w: 162, accent: '#f87171', color: '#fca5a5' },
          { text: spadesBroken ? '♠ Trump Broken' : '♠ Trump Locked', w: 124, color: spadesBroken ? '#fde047' : '#94a3b8' }
        ], [], mx, my);

        if (phase === 'play') {
          const [ax, ay] = seatPos(turn);
          drawSpotlight(c, ax, ay, turn === 0 ? 150 : 102, turn % 2 === 0 ? '#60a5fa' : '#f87171', animT);
        }

        // Seat cards / Bid & Tricks badges
        for (let p = 1; p < 4; p++) {
          const [sx, sy] = seatPos(p);
          const isUs = p % 2 === 0;
          const isT = phase === 'play' && turn === p;
          rr(c, sx - 76, sy - 28, 152, 56, 12, 'rgba(6,12,24,0.9)',
            isT ? '#f5b841' : (isUs ? 'rgba(96,165,250,0.45)' : 'rgba(248,113,113,0.45)'), isT ? 2.4 : 1.4);
          txt(c, names[p], sx, sy - 10, 12.5, isUs ? '#93c5fd' : '#fca5a5', 'center', 800);
          const bidStr = bids[p] < 0 ? '…' : (bids[p] === 0 ? 'NIL' : String(bids[p]));
          txt(c, `Tricks ${tricks[p]} / Bid ${bidStr}`, sx, sy + 11, 12, '#f8fafc', 'center', 700);
        }

        // Player's own bid/tricks pill bottom-left
        const myBidStr = bids[0] < 0 ? '?' : (bids[0] === 0 ? 'NIL' : String(bids[0]));
        hk.pill(36, 368, 146, 28, `You: ${tricks[0]} / Bid ${myBidStr}`, '#60a5fa');

        // Center Trick Zone
        c.save();
        c.beginPath(); c.arc(480, 238, 118, 0, Math.PI * 2);
        c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
        c.strokeStyle = 'rgba(125,211,252,0.24)'; c.lineWidth = 1.6; c.stroke();
        c.restore();

        for (const t of trick) {
          const [tx, ty] = trickPos(t.seat);
          ck.drawCard(tx, ty, 74, 102, t.card.r, t.card.s, true, phase === 'trickPause' && t.seat === trickWinner, false);
        }

        txt(c, statusMsg, 480, 384, 13, '#fde68a', 'center', 700);

        // Bid Overlay
        if (phase === 'bid') {
          rr(c, 224, 162, 512, 174, 16, 'rgba(6,12,24,0.94)', '#38bdf8', 2);
          txt(c, 'SELECT YOUR BID', 480, 186, 18, '#fde68a', 'center', 900);
          txt(c, `Partner Clara: ${bids[2] < 0 ? 'waiting' : (bids[2] === 0 ? 'NIL' : bids[2])}  ·  Suggested: ${suggestedBid === 0 ? 'NIL' : suggestedBid}`, 480, 208, 12.5, '#bae6fd', 'center', 700);
          for (let b = 0; b <= 13; b++) {
            const row = b < 7 ? 0 : 1, col = b % 7;
            const bx = 252 + col * 66, by = 228 + row * 44;
            const hov = hk.hitRect(mx, my, bx, by, 58, 36);
            const isSug = b === suggestedBid;
            const isCur = b === bidChoice;
            rr(c, bx, by, 58, 36, 8,
              hov || isCur ? '#38bdf8' : isSug ? 'rgba(245,184,65,0.26)' : 'rgba(15,23,42,0.9)',
              isSug ? '#f5b841' : (hov ? '#ffffff' : 'rgba(255,255,255,0.2)'), hov || isSug ? 2 : 1.2);
            txt(c, b === 0 ? 'NIL' : String(b), bx + 29, by + 18.5, 13.5, hov || isCur ? '#06121f' : '#f8fafc', 'center', 900);
          }
        }

        // Player hand with hover lift
        const { cw, ch, step, startX, baseY } = handLayout();
        const legal = phase === 'play' && turn === 0 ? new Set(getLegalIndices(0)) : null;
        const hov = hoveredCard();
        for (let i = 0; i < hands[0].length; i++) {
          const card = hands[0][i];
          const ok = legal ? legal.has(i) : true;
          const isHov = i === hov && ok;
          const cx = startX + i * step;
          const cy = baseY - (legal && ok ? 14 : 0) - (isHov ? 10 : (i === cursorIdx && phase === 'play' ? 5 : 0));
          c.save();
          if (legal && !ok) c.globalAlpha = 0.55;
          drawStackCard(c, ck, cx, cy, cw, ch, card, (i === cursorIdx && phase === 'play' && turn === 0) || isHov, false, false);
          c.restore();
        }

        fly.draw(c, ck);

        if (phase === 'handOver' || phase === 'matchOver') {
          hk.banner(bannerTitle, bannerSub, 1, '#38bdf8');
          if (phase === 'handOver') hk.button(365, 360, 230, 46, 'NEXT HAND (Space)', true, '#38bdf8');
        }
      }
    };
  }

  registerGame({
    id: 'spades',
    title: 'Spades Table',
    cat: 'Cards',
    counterpart: 'Spades',
    create: createSpades,
    description: 'Team up with Partner Clara in authentic 2v2 Partnership Spades! Bid contracts or daring Nils, manage Trump, and dodge the 10-Bag penalty.',
    guide: 'Click / 0–9 / Arrows + Enter|Choose Bid,Click card / ← → + Space|Play trick',
    modes: ['2v2 Match', 'Quick 250'],
    modeDetails: [
      'Full 500-point partnership Spades with Nil bonuses (+100/-100) and 10-Bag sandbag penalties.',
      'Fast 250-point table where every bid and trump cut counts!'
    ],
    mastery: [
      'Watch your partner\'s bid! Cover Clara when she bids Nil, and avoid taking excessive overtricks that trigger the 10-Bag (-100) penalty.',
      'Make your team\'s bid on a hand',
      'Land a successful Nil (+100) or Set the opponents\' contract',
      'Win a full 2v2 Spades match'
    ],
    playTips: 'Spades are always trump, but cannot be led until broken. Taking 10 cumulative overtricks (bags) costs your team 100 points!',
    aliases: 'spades partnership trick taking trump nil bags 2v2 cards',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'Enter'],
    cover(h) {
      coverBackdrop(h, '#061a2a', '#0f3c5c', '#040e18', '#38bdf844');
      coverCard(h, 210, 166 + h.float * 3, 94, 132, 'K', '♠', -0.20 + h.tilt * 0.03, true);
      coverCard(h, 300, 144 - h.float * 3, 106, 148, 'A', '♠', 0, true, true);
      coverCard(h, 390, 166 + h.float * 3, 94, 132, 'Q', '♠', 0.20 + h.tilt * 0.03, true);
      h.txt(h.c, 'SPADES TABLE', 300, 278, 24, '#7dd3fc', 'center', 900);
    }
  });


  // =========================================================================
  // GAME 9: gin — Gin Rummy (Gin Rummy)
  // =========================================================================
  const ginVal = card => Math.min(10, card.r);

  function solveGinMelds(cards) {
    const n = cards.length;
    const totalPts = cards.reduce((s, x) => s + ginVal(x), 0);
    const cands = [];

    // 1. Sets (3 or 4 of same rank)
    for (let r = 1; r <= 13; r++) {
      const idxs = [];
      for (let i = 0; i < n; i++) if (cards[i].r === r) idxs.push(i);
      idxs.sort((a, b) => cards[a].s - cards[b].s);
      if (idxs.length >= 3) {
        if (idxs.length === 3) {
          const mask = (1 << idxs[0]) | (1 << idxs[1]) | (1 << idxs[2]);
          cands.push({ type: 'set', mask, idxs: idxs.slice(), pts: ginVal(cards[idxs[0]]) * 3 });
        } else {
          // 4-card set + all 4 three-card subsets
          let fullMask = 0;
          for (const i of idxs) fullMask |= (1 << i);
          cands.push({ type: 'set', mask: fullMask, idxs: idxs.slice(), pts: ginVal(cards[idxs[0]]) * 4 });
          for (let skip = 0; skip < 4; skip++) {
            const sub = idxs.filter((_, k) => k !== skip);
            const m = (1 << sub[0]) | (1 << sub[1]) | (1 << sub[2]);
            cands.push({ type: 'set', mask: m, idxs: sub, pts: ginVal(cards[sub[0]]) * 3 });
          }
        }
      }
    }

    // 2. Runs (3+ consecutive same suit, Ace low)
    for (let s = 0; s < 4; s++) {
      const suited = [];
      for (let i = 0; i < n; i++) if (cards[i].s === s) suited.push({ i, r: cards[i].r });
      suited.sort((a, b) => a.r - b.r);
      let start = 0;
      while (start < suited.length) {
        let end = start;
        while (end + 1 < suited.length && suited[end + 1].r === suited[end].r + 1) end++;
        const len = end - start + 1;
        if (len >= 3) {
          for (let a = start; a <= end - 2; a++) {
            for (let b = a + 2; b <= end; b++) {
              let mask = 0, pts = 0;
              const idxs = [];
              for (let k = a; k <= b; k++) {
                mask |= (1 << suited[k].i);
                idxs.push(suited[k].i);
                pts += ginVal(cards[suited[k].i]);
              }
              cands.push({ type: 'run', mask, idxs, pts });
            }
          }
        }
        start = end + 1;
      }
    }

    // Exact DFS maximizing melded points
    let bestPts = 0, bestPick = [];
    const cur = [];
    function dfs(idx, usedMask, pts) {
      if (pts > bestPts) { bestPts = pts; bestPick = cur.slice(); }
      for (let i = idx; i < cands.length; i++) {
        const cm = cands[i];
        if ((usedMask & cm.mask) === 0) {
          cur.push(cm);
          dfs(i + 1, usedMask | cm.mask, pts + cm.pts);
          cur.pop();
        }
      }
    }
    dfs(0, 0, 0);

    let usedMask = 0;
    const melds = bestPick.map(m => {
      usedMask |= m.mask;
      const mc = m.idxs.map(i => cards[i]);
      if (m.type === 'run') mc.sort((a, b) => a.r - b.r);
      else mc.sort((a, b) => a.s - b.s);
      return { type: m.type, cards: mc };
    });
    const deadwoodCards = [];
    for (let i = 0; i < n; i++) if ((usedMask & (1 << i)) === 0) deadwoodCards.push(cards[i]);
    deadwoodCards.sort((a, b) => a.r - b.r || a.s - b.s);
    return { melds, deadwoodCards, deadwood: totalPts - bestPts };
  }

  function applyGinLayoffs(knockerMelds, defDeadwood) {
    const melds = knockerMelds.map(m => ({ type: m.type, cards: m.cards.slice() }));
    const rem = defDeadwood.slice();
    const laidOff = [];
    let progress = true;
    while (progress) {
      progress = false;
      for (let i = rem.length - 1; i >= 0; i--) {
        const card = rem[i];
        let placed = false;
        for (const m of melds) {
          if (m.type === 'set' && m.cards.length < 4 && m.cards[0].r === card.r) {
            m.cards.push(card); placed = true; break;
          }
          if (m.type === 'run' && m.cards[0].s === card.s) {
            const minR = m.cards[0].r, maxR = m.cards[m.cards.length - 1].r;
            if (card.r === minR - 1) { m.cards.unshift(card); placed = true; break; }
            if (card.r === maxR + 1) { m.cards.push(card); placed = true; break; }
          }
        }
        if (placed) {
          laidOff.push(card);
          rem.splice(i, 1);
          progress = true;
        }
      }
    }
    return { laidOff, remaining: rem, remainingPts: rem.reduce((s, x) => s + ginVal(x), 0) };
  }

  function createGin(g) {
    const c = g.ctx, ck = cardKit(c), hk = hudKit(c), fly = createFlyer();
    const singleHand = g.mode === 1;
    const TARGET = singleHand ? 1 : 100;
    const CW = 70, CH = 98;

    let stock = [], discard = [], myHand = [], aiHand = [];
    let myScore = 0, aiScore = 0, handNum = 0;
    let phase = 'draw'; // 'draw' | 'discard' | 'aiTurn' | 'showdown' | 'matchOver'
    let forbiddenCard = null, sortMode = 0; // 0:Melds, 1:Rank, 2:Suit
    let selIdx = -1, aiTimer = 0, overTimer = 0;
    let showInfo = null, statusMsg = '';
    let mx = -1, my = -1, lastClick = { t: 0, idx: -1 }, elapsed = 0;
    let medal0 = false, medal1 = false, medal2 = false;

    function sortMyHand() {
      if (sortMode === 0) {
        const sol = solveGinMelds(myHand);
        const ordered = [];
        for (const m of sol.melds) for (const card of m.cards) ordered.push(card);
        for (const card of sol.deadwoodCards) ordered.push(card);
        myHand = ordered;
      } else if (sortMode === 1) {
        myHand.sort((a, b) => a.r - b.r || a.s - b.s);
      } else {
        myHand.sort((a, b) => a.s - b.s || a.r - b.r);
      }
    }

    function dealHand() {
      handNum++;
      const deck = ck.shuffleDeck(ck.makeDeck(1));
      myHand = []; aiHand = [];
      for (let i = 0; i < 10; i++) {
        const mc = deck.pop(); mc.up = true; myHand.push(mc);
        const ac = deck.pop(); ac.up = false; aiHand.push(ac);
      }
      const firstUp = deck.pop(); firstUp.up = true;
      discard = [firstUp];
      stock = deck;
      forbiddenCard = null; selIdx = -1; showInfo = null;
      sortMyHand();
      phase = 'draw';
      statusMsg = 'Draw from Stock (D) or take the Discard (E)';
      g.fx('tap');
    }

    function bestDiscardOption(hand11, forbid) {
      let bestIdx = -1, bestSol = null;
      for (let i = 0; i < hand11.length; i++) {
        if (hand11[i] === forbid) continue;
        const sub = hand11.filter((_, k) => k !== i);
        const sol = solveGinMelds(sub);
        if (!bestSol || sol.deadwood < bestSol.deadwood ||
          (sol.deadwood === bestSol.deadwood && ginVal(hand11[i]) > ginVal(hand11[bestIdx]))) {
          bestIdx = i; bestSol = sol;
        }
      }
      return { idx: bestIdx, sol: bestSol };
    }

    function playerDraw(fromDiscard) {
      if (phase !== 'draw') return;
      let card = null;
      if (fromDiscard && discard.length) {
        card = discard.pop(); card.up = true;
        forbiddenCard = card;
        fly.add(card, 514, 198, 460, 385, CW, CH, 0.2);
      } else if (!fromDiscard && stock.length) {
        card = stock.pop(); card.up = true;
        forbiddenCard = null;
        fly.add(card, 382, 198, 460, 385, CW, CH, 0.2);
      } else return;
      myHand.push(card);
      sortMyHand();
      selIdx = myHand.indexOf(card);
      phase = 'discard';
      statusMsg = 'Select a card to discard — or Knock / Gin!';
      g.fx('click');
    }

    function playerDiscard(idx) {
      if (phase !== 'discard' || idx < 0 || idx >= myHand.length) return;
      if (myHand[idx] === forbiddenCard) {
        g.popup(480, 340, 'Cannot discard the card you just drew!', '#fb7185');
        g.fx('hit');
        return;
      }
      const card = myHand.splice(idx, 1)[0];
      card.up = true;
      discard.push(card);
      fly.add(card, 460, 385, 514, 198, CW, CH, 0.18);
      forbiddenCard = null; selIdx = -1;
      sortMyHand();
      g.fx('tap');
      if (stock.length <= 2) {
        resolveWallDraw();
        return;
      }
      phase = 'aiTurn';
      aiTimer = 0.72;
      statusMsg = 'Opponent is thinking…';
    }

    function resolveWallDraw() {
      for (const card of aiHand) card.up = true;
      showInfo = {
        title: 'STOCK EXHAUSTED — WALL DRAW',
        sub: '0 points awarded · Dealing fresh hand',
        mySol: solveGinMelds(myHand),
        aiSol: solveGinMelds(aiHand),
        laidOff: [],
        accent: '#cbd5e1'
      };
      phase = 'showdown';
      g.fx('tap');
    }

    function resolveKnock(knockerIsMe, discardIdx) {
      let knockerHand, defHand;
      if (knockerIsMe) {
        const card = myHand.splice(discardIdx, 1)[0];
        card.up = true; discard.push(card);
        knockerHand = myHand; defHand = aiHand;
      } else {
        const card = aiHand.splice(discardIdx, 1)[0];
        card.up = true; discard.push(card);
        knockerHand = aiHand; defHand = myHand;
      }
      for (const card of aiHand) card.up = true;
      const kSol = solveGinMelds(knockerHand);
      const dSol = solveGinMelds(defHand);
      const isGin = kSol.deadwood === 0;
      const layoff = isGin ? { laidOff: [], remaining: dSol.deadwoodCards, remainingPts: dSol.deadwood }
        : applyGinLayoffs(kSol.melds, dSol.deadwoodCards);

      let title = '', sub = '', accent = '#f5b841', pts = 0, winnerIsMe = false;
      if (isGin) {
        pts = 25 + dSol.deadwood;
        winnerIsMe = knockerIsMe;
        title = knockerIsMe ? `GIN!! YOU SCORE +${pts}` : `OPPONENT GIN! (+${pts})`;
        sub = `0 Deadwood (+25 Gin bonus + ${dSol.deadwood} opponent deadwood)`;
        accent = knockerIsMe ? '#f5b841' : '#fb7185';
        if (knockerIsMe && !medal2) { medal2 = true; g.medal(2); }
      } else if (kSol.deadwood < layoff.remainingPts) {
        pts = layoff.remainingPts - kSol.deadwood;
        winnerIsMe = knockerIsMe;
        title = knockerIsMe ? `KNOCK WINS +${pts}!` : `OPPONENT KNOCKS (+${pts})`;
        sub = `Deadwood ${kSol.deadwood} vs ${layoff.remainingPts}` + (layoff.laidOff.length ? ` (${layoff.laidOff.length} laid off)` : '');
        accent = knockerIsMe ? '#4ade80' : '#fb7185';
        if (knockerIsMe) {
          if (!medal0) { medal0 = true; g.medal(0); }
          if (kSol.deadwood <= 3 && !medal1) { medal1 = true; g.medal(1); }
        }
      } else {
        // Undercut!
        pts = 25 + (kSol.deadwood - layoff.remainingPts);
        winnerIsMe = !knockerIsMe;
        title = winnerIsMe ? `UNDERCUT!! YOU SCORE +${pts}` : `UNDERCUT! OPPONENT +${pts}`;
        sub = `Defender beat ${kSol.deadwood} with ${layoff.remainingPts} (+25 Undercut bonus!)`;
        accent = winnerIsMe ? '#38bdf8' : '#fb7185';
        if (winnerIsMe && !medal1) { medal1 = true; g.medal(1); }
      }

      if (winnerIsMe) {
        myScore += pts;
        g.score(myScore);
        g.fx('clear');
        g.burst(480, 260, accent, 26);
      } else {
        aiScore += pts;
        g.fx('hit');
      }

      showInfo = {
        title, sub, accent,
        mySol: knockerIsMe ? kSol : dSol,
        aiSol: knockerIsMe ? dSol : kSol,
        laidOff: layoff.laidOff
      };

      if (singleHand || myScore >= TARGET || aiScore >= TARGET) {
        phase = 'matchOver';
        overTimer = 2.0;
        if (myScore > aiScore) {
          if (!singleHand) { myScore += 50; g.score(myScore); if (!medal2) { medal2 = true; g.medal(2); } }
          showInfo.title = singleHand ? title : 'GIN RUMMY CHAMPION!';
        }
      } else {
        phase = 'showdown';
      }
    }

    function playerKnock() {
      if (phase !== 'discard') return;
      // If selected card is valid & gives <= 10 deadwood, use it; else use optimal!
      if (selIdx >= 0 && selIdx < myHand.length && myHand[selIdx] !== forbiddenCard) {
        const sub = myHand.filter((_, k) => k !== selIdx);
        const sol = solveGinMelds(sub);
        if (sol.deadwood <= 10) { resolveKnock(true, selIdx); return; }
      }
      const best = bestDiscardOption(myHand, forbiddenCard);
      if (best.sol && best.sol.deadwood <= 10) resolveKnock(true, best.idx);
    }

    function runAI() {
      const curSol = solveGinMelds(aiHand);
      const topDisc = discard[discard.length - 1];
      let tookDiscard = false;
      if (topDisc) {
        const test = [...aiHand, topDisc];
        const opt = bestDiscardOption(test, topDisc);
        if (opt.sol && opt.sol.deadwood <= curSol.deadwood - 3) {
          aiHand.push(discard.pop());
          tookDiscard = true;
        }
      }
      const forbid = tookDiscard ? aiHand[aiHand.length - 1] : null;
      if (!tookDiscard && stock.length) aiHand.push(stock.pop());

      const opt = bestDiscardOption(aiHand, forbid);
      if (opt.sol && (opt.sol.deadwood === 0 || (opt.sol.deadwood <= 8 && stock.length < 28) || opt.sol.deadwood <= 5)) {
        resolveKnock(false, opt.idx);
        return;
      }
      const drop = aiHand.splice(opt.idx, 1)[0];
      drop.up = true;
      discard.push(drop);
      fly.add(drop, 460, 88, 514, 198, CW, CH, 0.22);
      g.fx('tap');
      if (stock.length <= 2) { resolveWallDraw(); return; }
      phase = 'draw';
      statusMsg = (tookDiscard ? 'Opponent took your discard · ' : 'Opponent drew Stock · ') + 'Your turn to draw!';
    }

    function getMyCardPositions() {
      const n = myHand.length;
      const sol = solveGinMelds(myHand);
      const meldSet = new Set();
      for (const m of sol.melds) for (const card of m.cards) meldSet.add(card);
      const step = n > 1 ? Math.min(64, (780 - CW) / (n - 1)) : 0;
      const startX = 480 - (CW + step * Math.max(0, n - 1)) / 2;
      return myHand.map((card, i) => ({
        card, i, x: startX + i * step, y: 368 - (i === selIdx ? 18 : 0), inMeld: meldSet.has(card)
      }));
    }

    dealHand();

    return {
      update(dt) {
        elapsed += dt;
        fly.update(dt);
        if (phase === 'matchOver') {
          if (overTimer > 0) {
            overTimer -= dt;
            if (overTimer <= 0) g.over(myScore >= aiScore ? 'Gin Rummy Winner!' : 'Gin Rummy Over', `You ${myScore} — Opponent ${aiScore}`);
          }
          return;
        }
        if (phase === 'aiTurn') {
          aiTimer -= dt;
          if (aiTimer <= 0) runAI();
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down') return;
        if (phase === 'showdown') {
          if (hk.hitRect(x, y, 365, 476, 230, 44)) dealHand();
          return;
        }
        // Sort button
        if (hk.hitRect(x, y, 816, 12, 110, 26)) {
          sortMode = (sortMode + 1) % 3; sortMyHand(); selIdx = -1; g.fx('tap'); return;
        }
        if (phase === 'draw') {
          if (hk.hitRect(x, y, 382, 198, CW, CH) || hk.hitRect(x, y, 240, 476, 174, 42)) { playerDraw(false); return; }
          if (hk.hitRect(x, y, 514, 198, CW, CH) || hk.hitRect(x, y, 426, 476, 184, 42)) { playerDraw(true); return; }
        }
        if (phase === 'discard') {
          const best = bestDiscardOption(myHand, forbiddenCard);
          const canKnock = best.sol && best.sol.deadwood <= 10;
          if (selIdx >= 0 && hk.hitRect(x, y, 250, 476, 180, 42)) { playerDiscard(selIdx); return; }
          if (canKnock && hk.hitRect(x, y, 444, 476, 176, 42)) { playerKnock(); return; }
        }
        // Clicking cards in hand
        if (phase === 'draw' || phase === 'discard') {
          const pos = getMyCardPositions();
          for (let i = pos.length - 1; i >= 0; i--) {
            const p = pos[i];
            const hw = i === pos.length - 1 ? CW : Math.min(CW, (pos[i + 1]?.x - p.x) + 4);
            if (hk.hitRect(x, y, p.x, p.y, hw, CH)) {
              const isDbl = lastClick.idx === i && (elapsed - lastClick.t) < 0.36;
              lastClick = { t: elapsed, idx: i };
              if (phase === 'discard' && (isDbl || selIdx === i)) {
                playerDiscard(i);
              } else {
                selIdx = i; g.fx('tap');
              }
              return;
            }
          }
        }
      },
      key(code) {
        if (phase === 'showdown') { if (code === 'Space' || code === 'Enter') dealHand(); return; }
        if (code === 'KeyS') { sortMode = (sortMode + 1) % 3; sortMyHand(); selIdx = -1; g.fx('tap'); return; }
        if (phase === 'draw') {
          if (code === 'KeyD' || code === 'Digit1' || code === 'Space') playerDraw(false);
          else if (code === 'KeyE' || code === 'Digit2' || code === 'Enter') playerDraw(true);
          return;
        }
        if (phase === 'discard') {
          const n = myHand.length;
          if (code >= 'Digit1' && code <= 'Digit9') {
            const idx = Number(code[5]) - 1;
            if (idx < n) { selIdx = idx; g.fx('tap'); }
            return;
          }
          if (code === 'ArrowLeft') { selIdx = selIdx <= 0 ? n - 1 : selIdx - 1; g.fx('tap'); }
          else if (code === 'ArrowRight') { selIdx = (selIdx + 1) % n; g.fx('tap'); }
          else if (code === 'KeyK' || code === 'KeyG') playerKnock();
          else if (code === 'Space' || code === 'Enter') { if (selIdx >= 0) playerDiscard(selIdx); }
        }
      },
      draw() {
        ck.feltBg('#0e4a38', '#051f18');
        const sortLbl = ['Melds', 'Rank', 'Suit'][sortMode];
        drawHudBar(c, hk, [
          { text: singleHand ? 'Single Hand' : 'Match to 100', w: 108, accent: '#f5b841', color: '#fde68a' },
          { text: `You: ${myScore}`, w: 88, color: '#86efac' },
          { text: `Rival: ${aiScore}`, w: 94, color: '#fca5a5' },
          { text: `Hand #${handNum}`, w: 82 },
          { text: `Stock: ${stock.length}`, w: 88, color: '#cbd5e1' }
        ], [{ id: 'sort', x: 816, y: 12, w: 110, h: 26, label: 'Sort: ' + sortLbl, accent: '#38bdf8' }], mx, my);

        // Opponent hand (top)
        const aiStep = aiHand.length > 1 ? Math.min(54, 540 / (aiHand.length - 1)) : 0;
        const aiStartX = 480 - (58 + aiStep * Math.max(0, aiHand.length - 1)) / 2;
        for (let i = 0; i < aiHand.length; i++) {
          ck.drawCard(aiStartX + i * aiStep, 56, 58, 82, aiHand[i].r, aiHand[i].s, aiHand[i].up, false, false);
        }
        if (showInfo) {
          hk.pill(748, 84, 166, 26, `Rival Deadwood: ${showInfo.aiSol.deadwood}`, '#fb7185');
        }

        // Center Stock & Discard piles
        const drawGlow = phase === 'draw';
        if (stock.length) {
          ck.drawCard(382, 198, CW, CH, 1, 0, false, drawGlow, false);
          txt(c, `STOCK (${stock.length})`, 417, 308, 11.5, drawGlow ? '#fde047' : '#94a3b8', 'center', 800);
        } else {
          drawSlot(c, 382, 198, CW, CH, 'WALL');
        }
        if (discard.length) {
          const topD = discard[discard.length - 1];
          ck.drawCard(514, 198, CW, CH, topD.r, topD.s, true, false, drawGlow);
          txt(c, 'DISCARD', 549, 308, 11.5, drawGlow ? '#7dd3fc' : '#94a3b8', 'center', 800);
        } else {
          drawSlot(c, 514, 198, CW, CH, 'DISC');
        }

        // Optimal Meld summary for player
        const mySol = solveGinMelds(myHand);
        const bestOpt = phase === 'discard' ? bestDiscardOption(myHand, forbiddenCard) : null;
        const dwDisplay = bestOpt?.sol ? bestOpt.sol.deadwood : mySol.deadwood;
        rr(c, 646, 198, 252, 98, 12, 'rgba(6,12,24,0.86)', dwDisplay === 0 ? '#f5b841' : dwDisplay <= 10 ? '#4ade80' : 'rgba(255,255,255,0.16)', 1.6);
        txt(c, phase === 'discard' ? 'BEST AFTER DISCARD' : 'LIVE MELD SOLVER', 772, 217, 11, '#94a3b8', 'center', 800);
        txt(c, `Deadwood: ${dwDisplay}`, 772, 244, 21, dwDisplay === 0 ? '#fde047' : dwDisplay <= 10 ? '#4ade80' : '#f8fafc', 'center', 900);
        const meldDesc = mySol.melds.length
          ? mySol.melds.map(m => `${m.type.toUpperCase()}(${m.cards.length})`).join(' · ')
          : 'No complete melds yet';
        txt(c, meldDesc, 772, 274, 12, '#bae6fd', 'center', 700);

        txt(c, statusMsg, 480, 336, 13, '#fde68a', 'center', 700);

        // Player hand + Meld group underlines (in Melds sort mode)
        const pos = getMyCardPositions();
        if (sortMode === 0 && mySol.melds.length) {
          for (const m of mySol.melds) {
            let minX = Infinity, maxX = -Infinity;
            for (const mc of m.cards) {
              const p = pos.find(q => q.card === mc);
              if (p) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x + CW); }
            }
            if (minX < maxX) {
              const col = m.type === 'set' ? '#4ade80' : '#f5b841';
              rr(c, minX - 4, 360, (maxX - minX) + 8, CH + 12, 10, col + '1c', col, 1.8);
              txt(c, m.type.toUpperCase(), (minX + maxX) / 2, 351, 10.5, col, 'center', 900);
            }
          }
        }
        for (const p of pos) {
          const isForb = phase === 'discard' && p.card === forbiddenCard;
          drawStackCard(c, ck, p.x, p.y, CW, CH, p.card, p.i === selIdx, p.inMeld && sortMode !== 0, false);
          if (isForb) {
            rr(c, p.x + 6, p.y + CH - 20, CW - 12, 16, 5, 'rgba(15,23,42,0.9)', '#38bdf8', 1);
            txt(c, 'NEW', p.x + CW / 2, p.y + CH - 12, 9.5, '#7dd3fc', 'center', 900);
          }
        }

        // Bottom Controls
        rr(c, 22, 470, 916, 56, 14, 'rgba(6,10,18,0.88)', 'rgba(245,196,81,0.2)', 1.2);
        if (phase === 'draw') {
          hk.button(240, 476, 174, 42, 'DRAW STOCK (D)', hk.hitRect(mx, my, 240, 476, 174, 42), '#f5b841');
          hk.button(426, 476, 184, 42, 'TAKE DISCARD (E)', hk.hitRect(mx, my, 426, 476, 184, 42), '#38bdf8');
          txt(c, 'or click either pile', 715, 497, 13, '#94a3b8', 'center', 700);
        } else if (phase === 'discard') {
          const canKnock = bestOpt?.sol && bestOpt.sol.deadwood <= 10;
          const isGin = bestOpt?.sol && bestOpt.sol.deadwood === 0;
          const canDropSel = selIdx >= 0 && myHand[selIdx] !== forbiddenCard;
          hk.button(250, 476, 180, 42, 'DISCARD (Space)', canDropSel, '#38bdf8');
          if (canKnock) {
            hk.button(444, 476, 176, 42, isGin ? 'DECLARE GIN! (G)' : `KNOCK DW ${bestOpt.sol.deadwood} (K)`, true, isGin ? '#f5b841' : '#4ade80');
          } else {
            txt(c, 'Double-click any card to discard quickly', 625, 497, 13, '#94a3b8', 'center', 700);
          }
        } else if (phase === 'showdown') {
          hk.button(365, 476, 230, 44, 'NEXT HAND (Space)', true, '#f5b841');
        } else if (phase === 'aiTurn') {
          txt(c, 'Opponent drawing & discarding…', 480, 497, 14, '#cbd5e1', 'center', 700);
        }

        if (showInfo && (phase === 'showdown' || phase === 'matchOver')) {
          rr(c, 190, 174, 580, 128, 16, 'rgba(6,11,20,0.94)', showInfo.accent, 2.2);
          txt(c, showInfo.title, 480, 208, 24, showInfo.accent, 'center', 900);
          txt(c, showInfo.sub, 480, 242, 13.5, '#e2e8f0', 'center', 600);
          txt(c, `Match Score — You: ${myScore}  |  Opponent: ${aiScore}`, 480, 274, 14, '#fde68a', 'center', 800);
        }

        fly.draw(c, ck);
      }
    };
  }

  registerGame({
    id: 'gin',
    title: 'Gin Rummy',
    cat: 'Cards',
    counterpart: 'Gin Rummy',
    create: createGin,
    description: 'Form Sets and Runs with an automatic optimal Meld Solver & live Deadwood counter! Knock at ≤10 Deadwood, score Undercuts, or hit 0 for GIN!',
    guide: 'D / E|Draw Stock or Discard,Click / ← → + Space|Select & discard card,K / G|Knock or Declare GIN,S|Cycle Sort (Melds/Rank/Suit)',
    modes: ['Match to 100', 'Single Hand'],
    modeDetails: [
      'Classic parlor Gin Rummy match to 100 points with automatic layoffs, +25 Gin bonus, and +25 Undercuts.',
      'Quick single-hand Gin Rummy duel — make every draw and discard count!'
    ],
    mastery: [
      'Watch what your opponent discards and keep middle cards (4–7) that link into both Sets and Runs.',
      'Win a hand by Knocking',
      'Land an Undercut (+25 bonus) or Knock with 3 or less Deadwood',
      'Declare GIN (0 Deadwood) or win a 100-point Match'
    ],
    playTips: 'Your optimal Set and Run grouping is highlighted automatically. Aces count 1 point and only run low (A-2-3), while face cards count 10 deadwood.',
    aliases: 'gin rummy melds sets runs knock undercut deadwood cards two player',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'Enter', 'KeyD', 'KeyE', 'KeyK', 'KeyS'],
    cover(h) {
      coverBackdrop(h, '#062c22', '#0f513d', '#031510', '#4ade8044');
      coverCard(h, 172, 162 + h.float * 3, 86, 120, '7', '♥', -0.18, true, true);
      coverCard(h, 232, 152 - h.float * 2, 86, 120, '8', '♥', -0.08, true, true);
      coverCard(h, 292, 152 + h.float * 2, 86, 120, '9', '♥', 0.04, true, true);
      coverCard(h, 376, 162 - h.float * 3, 86, 120, 'K', '♠', 0.14, true);
      coverCard(h, 434, 174 + h.float * 3, 86, 120, 'K', '♦', 0.24, true);
      h.txt(h.c, 'GIN RUMMY', 300, 278, 25, '#86efac', 'center', 900);
    }
  });

  // =========================================================================
  // GAME 10: yahtzee — Yacht Club (Yahtzee)
  // =========================================================================
  const YAHTZEE_CATS = [
    { name: 'Ones', upper: true },
    { name: 'Twos', upper: true },
    { name: 'Threes', upper: true },
    { name: 'Fours', upper: true },
    { name: 'Fives', upper: true },
    { name: 'Sixes', upper: true },
    { name: '3 of a Kind', upper: false },
    { name: '4 of a Kind', upper: false },
    { name: 'Full House', upper: false },
    { name: 'Sm Straight', upper: false },
    { name: 'Lg Straight', upper: false },
    { name: 'YAHTZEE', upper: false },
    { name: 'Chance', upper: false }
  ];

  function createYahtzee(g) {
    const c = g.ctx, ck = cardKit(c), dk = diceKit(c), hk = hudKit(c);
    const tripleBonus = g.mode === 1;
    const UPPER_BONUS = tripleBonus ? 50 : 35;

    let dice = [1, 2, 3, 4, 5], dispDice = [1, 2, 3, 4, 5], held = [false, false, false, false, false];
    let angles = [0, 0, 0, 0, 0], bounces = [0, 0, 0, 0, 0];
    let scores = new Array(13).fill(null);
    let yahtzeeBonuses = 0, styleBonuses = 0;
    let turn = 1, rollsUsed = 0, rollTimer = 0, rattleTimer = 0;
    let cursorRow = 0, finished = false, overTimer = 0;
    let callout = '', calloutTimer = 0;
    let mx = -1, my = -1;
    let medal0 = false, medal1 = false, medal2 = false;

    function countsOf(arr) {
      const cnt = [0, 0, 0, 0, 0, 0, 0];
      for (const v of arr) cnt[v]++;
      return cnt;
    }

    function isYahtzee(arr) {
      return arr[0] === arr[1] && arr[1] === arr[2] && arr[2] === arr[3] && arr[3] === arr[4];
    }

    function evalCategory(catIdx, arr) {
      const cnt = countsOf(arr);
      const sum = arr[0] + arr[1] + arr[2] + arr[3] + arr[4];
      const maxC = Math.max(...cnt);
      const yah = maxC === 5;
      const joker = yah && scores[11] === 50 && scores[arr[0] - 1] !== null;

      if (catIdx < 6) return cnt[catIdx + 1] * (catIdx + 1);
      if (catIdx === 6) return maxC >= 3 ? sum : 0;
      if (catIdx === 7) return maxC >= 4 ? sum : 0;
      if (catIdx === 8) {
        const has3 = cnt.includes(3), has2 = cnt.includes(2);
        return (has3 && has2) || joker ? 25 : 0;
      }
      if (catIdx === 9) {
        const u = (cnt[1] ? 1 : 0) + (cnt[2] ? 2 : 0) + (cnt[3] ? 4 : 0) + (cnt[4] ? 8 : 0) + (cnt[5] ? 16 : 0) + (cnt[6] ? 32 : 0);
        const sm = (u & 15) === 15 || (u & 30) === 30 || (u & 60) === 60;
        return sm || joker ? 30 : 0;
      }
      if (catIdx === 10) {
        const u = (cnt[1] ? 1 : 0) + (cnt[2] ? 2 : 0) + (cnt[3] ? 4 : 0) + (cnt[4] ? 8 : 0) + (cnt[5] ? 16 : 0) + (cnt[6] ? 32 : 0);
        const lg = u === 31 || u === 62;
        return lg || joker ? 40 : 0;
      }
      if (catIdx === 11) return yah ? 50 : 0;
      return sum;
    }

    function upperSum() {
      let s = 0;
      for (let i = 0; i < 6; i++) if (scores[i] !== null) s += scores[i];
      return s;
    }

    function totalScore() {
      let s = 0;
      for (let i = 0; i < 13; i++) if (scores[i] !== null) s += scores[i];
      if (upperSum() >= 63) s += UPPER_BONUS;
      s += yahtzeeBonuses * 100 + styleBonuses;
      return s;
    }

    function startRoll() {
      if (finished || rollTimer > 0 || rollsUsed >= 3) return;
      if (rollsUsed > 0 && held.every(Boolean)) {
        g.popup(245, 290, 'Unlock at least 1 die to roll!', '#fb7185');
        g.fx('hit');
        return;
      }
      rollsUsed++;
      rollTimer = 0.42;
      rattleTimer = 0.05;
      for (let i = 0; i < 5; i++) {
        if (!held[i]) dice[i] = 1 + Math.floor(gameRoll() * 6);
      }
      g.fx('tap');
    }

    function onRollLanded() {
      for (let i = 0; i < 5; i++) { dispDice[i] = dice[i]; angles[i] = 0; bounces[i] = 0; }
      const cnt = countsOf(dice);
      const maxC = Math.max(...cnt);
      const u = (cnt[1] ? 1 : 0) + (cnt[2] ? 2 : 0) + (cnt[3] ? 4 : 0) + (cnt[4] ? 8 : 0) + (cnt[5] ? 16 : 0) + (cnt[6] ? 32 : 0);
      if (maxC === 5) {
        callout = 'YAHTZEE!!'; calloutTimer = 2.0;
        g.fx('clear'); g.burst(245, 210, '#f5b841', 30); g.note?.(76, 0.25, 'triangle', 0.22);
      } else if (u === 31 || u === 62) {
        callout = 'LARGE STRAIGHT!'; calloutTimer = 1.6;
        g.fx('score'); g.burst(245, 210, '#38bdf8', 18);
      } else if (cnt.includes(3) && cnt.includes(2)) {
        callout = 'FULL HOUSE!'; calloutTimer = 1.5;
        g.fx('score');
      } else if (maxC === 4) {
        callout = '4 OF A KIND!'; calloutTimer = 1.4;
        g.fx('score');
      } else {
        g.fx('click');
      }
    }

    function toggleHold(idx) {
      if (finished || rollTimer > 0 || rollsUsed === 0) return;
      held[idx] = !held[idx];
      g.fx('tap');
    }

    function commitCategory(catIdx) {
      if (finished || rollTimer > 0 || rollsUsed === 0 || scores[catIdx] !== null) return;
      const pts = evalCategory(catIdx, dice);
      const extraYah = isYahtzee(dice) && scores[11] === 50;
      scores[catIdx] = pts;

      if (extraYah) {
        yahtzeeBonuses++;
        g.popup(700, 120, 'YAHTZEE BONUS +100!', '#fde047');
        g.burst(700, 120, '#f5b841', 26);
      }
      if (tripleBonus && rollsUsed === 1 && ((catIdx === 8 && pts === 25) || (catIdx === 10 && pts === 40) || (catIdx === 11 && pts === 50))) {
        styleBonuses += 15;
        g.popup(245, 340, 'FIRST-ROLL STYLE +15!', '#38bdf8');
      }

      if (catIdx === 11 && pts === 50 && !medal1) { medal1 = true; g.medal(1); }
      if (upperSum() >= 63 && !medal1) { medal1 = true; g.medal(1); }

      const tot = totalScore();
      g.score(tot);
      if (tot >= 175 && !medal0) { medal0 = true; g.medal(0); }
      if (tot >= 250 && !medal2) { medal2 = true; g.medal(2); }

      const rc = rowRect(catIdx);
      g.popup(rc.x + rc.w - 30, rc.y + rc.h / 2, pts > 0 ? '+' + pts : '0', pts > 0 ? '#86efac' : '#94a3b8');
      g.fx(pts > 0 ? 'score' : 'tap');

      if (turn >= 13) {
        finished = true; overTimer = 1.65;
        g.fx('clear');
        g.burst(480, 250, '#f5b841', 34);
        return;
      }

      turn++;
      rollsUsed = 0;
      held = [false, false, false, false, false];
      // Move cursor to next open row
      const nextOpen = scores.findIndex(x => x === null);
      if (nextOpen >= 0) cursorRow = nextOpen;
    }

    function diePos(i) {
      return [94 + i * 76, held[i] ? 168 : 226 - bounces[i]];
    }

    function rowRect(catIdx) {
      if (catIdx < 6) {
        return { x: 492, y: 92 + catIdx * 48, w: 206, h: 42 };
      }
      return { x: 710, y: 92 + (catIdx - 6) * 48, w: 208, h: 42 };
    }

    // Start Turn 1 ready to roll
    startRoll();

    return {
      update(dt) {
        if (calloutTimer > 0) calloutTimer -= dt;
        if (rollTimer > 0) {
          rollTimer -= dt;
          rattleTimer -= dt;
          const p = clamp(rollTimer / 0.42, 0, 1);
          for (let i = 0; i < 5; i++) {
            if (!held[i]) {
              angles[i] = Math.sin(rollTimer * 34 + i * 1.4) * 0.45 * p;
              bounces[i] = Math.abs(Math.sin(rollTimer * 18 + i)) * 22 * p;
            }
          }
          if (rattleTimer <= 0) {
            rattleTimer = 0.065;
            for (let i = 0; i < 5; i++) if (!held[i]) dispDice[i] = 1 + Math.floor(gameRoll() * 6);
          }
          if (rollTimer <= 0) onRollLanded();
        }
        if (finished && overTimer > 0) {
          overTimer -= dt;
          if (overTimer <= 0) g.over('Yacht Club Complete!', `Final Score: ${totalScore()} pts · Upper ${upperSum()}/63`);
        }
      },
      pointer(type, x, y) {
        mx = x; my = y;
        if (type !== 'down' || finished) return;
        // Roll button
        if (hk.hitRect(x, y, 108, 326, 274, 54)) { startRoll(); return; }
        // Click 5 dice to toggle hold
        for (let i = 0; i < 5; i++) {
          const [dx, dy] = diePos(i);
          if (hk.hitRect(x, y, dx - 36, dy - 36, 72, 72)) { toggleHold(i); return; }
        }
        // Click any open scorecard row
        for (let r = 0; r < 13; r++) {
          const rc = rowRect(r);
          if (hk.hitRect(x, y, rc.x, rc.y, rc.w, rc.h)) {
            cursorRow = r;
            commitCategory(r);
            return;
          }
        }
      },
      key(code) {
        if (finished) return;
        if (code === 'Space') { startRoll(); return; }
        if (code >= 'Digit1' && code <= 'Digit5') { toggleHold(Number(code[5]) - 1); return; }
        if (code === 'ArrowDown') { cursorRow = (cursorRow + 1) % 13; g.fx('tap'); }
        else if (code === 'ArrowUp') { cursorRow = (cursorRow + 12) % 13; g.fx('tap'); }
        else if (code === 'ArrowLeft' || code === 'ArrowRight') {
          cursorRow = cursorRow < 6 ? Math.min(12, cursorRow + 6) : Math.max(0, cursorRow - 6);
          g.fx('tap');
        } else if (code === 'Enter') { commitCategory(cursorRow); }
      },
      draw() {
        ck.feltBg('#0e4733', '#051f16');
        drawHudBar(c, hk, [
          { text: tripleBonus ? 'Triple Bonus' : 'Classic 13-Turn', w: 118, accent: '#f5b841', color: '#fde68a' },
          { text: `Turn ${turn}/13`, w: 86 },
          { text: `Rolls Left: ${3 - rollsUsed}`, w: 114, color: rollsUsed < 3 ? '#7dd3fc' : '#fb7185' },
          { text: `Total: ${totalScore()}`, w: 112, color: '#86efac' }
        ], [], mx, my);

        // Left: Mahogany & Velvet Dice Tray
        rr(c, 34, 56, 422, 464, 18, '#2d150c', 'rgba(245,196,81,0.45)', 2.4);
        rr(c, 46, 68, 398, 440, 14, '#0c4430', 'rgba(245,196,81,0.2)', 1.2);
        txt(c, 'YACHT CLUB DICE TRAY', 245, 92, 14, '#fde68a', 'center', 900);
        txt(c, rollsUsed === 0 ? 'Press Space or Click ROLL to start turn' : 'Click dice or press 1–5 to HOLD / LOCK', 245, 114, 12, '#cbd5e1', 'center', 600);

        // Held rail backdrop
        rr(c, 58, 130, 374, 72, 12, 'rgba(0,0,0,0.22)', 'rgba(245,184,65,0.22)', 1);
        txt(c, 'LOCKED RAIL', 245, 142, 9.5, 'rgba(245,196,81,0.55)', 'center', 800);

        // Draw 5 3D Beveled Dice
        for (let i = 0; i < 5; i++) {
          const [dx, dy] = diePos(i);
          c.save();
          if (rollsUsed === 0 && !finished) c.globalAlpha = 0.52;
          dk.drawDie(dx, dy, 64, dispDice[i], held[i], '#f5b841', angles[i]);
          c.restore();
          if (held[i]) {
            rr(c, dx - 24, dy + 36, 48, 17, 6, '#f5b841');
            txt(c, 'HELD', dx, dy + 44.5, 10, '#06121f', 'center', 900);
          } else {
            txt(c, '[' + (i + 1) + ']', dx, dy + 44, 11, '#94a3b8', 'center', 700);
          }
        }

        // Roll pips indicator
        for (let r = 0; r < 3; r++) {
          const left = r < (3 - rollsUsed);
          c.beginPath(); c.arc(217 + r * 28, 304, 7, 0, Math.PI * 2);
          c.fillStyle = left ? '#38bdf8' : 'rgba(255,255,255,0.12)'; c.fill();
          c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.2; c.stroke();
        }

        // Roll Dice Button
        const canRoll = !finished && rollTimer <= 0 && rollsUsed < 3;
        const rollHov = canRoll && hk.hitRect(mx, my, 108, 326, 274, 54);
        rr(c, 108, 326, 274, 54, 14,
          canRoll ? (rollHov ? '#fde047' : '#f5b841') : 'rgba(15,23,42,0.7)',
          canRoll ? '#ffffff' : 'rgba(255,255,255,0.14)', canRoll ? 2 : 1.2);
        txt(c, rollsUsed >= 3 ? 'PICK A CATEGORY →' : (rollsUsed === 0 ? 'ROLL DICE (Space)' : `ROLL AGAIN (${3 - rollsUsed} left)`),
          245, 353.5, 16, canRoll ? '#06121f' : '#94a3b8', 'center', 900);

        // Combo callout / Triple Bonus info
        if (calloutTimer > 0) {
          rr(c, 88, 400, 314, 42, 12, 'rgba(6,12,24,0.9)', '#f5b841', 1.8);
          txt(c, callout, 245, 421.5, 20, '#fde047', 'center', 900);
        } else {
          rr(c, 68, 400, 354, 86, 12, 'rgba(6,12,24,0.58)', 'rgba(255,255,255,0.12)', 1);
          txt(c, 'BONUSES TRACKER', 245, 419, 11, '#94a3b8', 'center', 800);
          txt(c, `YAHTZEE Bonuses: ${yahtzeeBonuses} (+${yahtzeeBonuses * 100})`, 245, 444, 13, yahtzeeBonuses ? '#fde047' : '#cbd5e1', 'center', 700);
          txt(c, tripleBonus ? `First-Roll Style Bonus: +${styleBonuses}` : `Upper 63+ Bonus: ${upperSum() >= 63 ? '+35 EARNED!' : (63 - upperSum()) + ' pts to go'}`, 245, 468, 12.5, upperSum() >= 63 ? '#4ade80' : '#7dd3fc', 'center', 700);
        }

        // Right: Interactive 13-Row Scorecard
        rr(c, 476, 56, 456, 464, 16, 'rgba(8,14,24,0.92)', 'rgba(245,196,81,0.34)', 1.8);
        txt(c, 'UPPER SECTION', 595, 76, 12, '#fde68a', 'center', 900);
        txt(c, 'LOWER SECTION', 814, 76, 12, '#7dd3fc', 'center', 900);

        const showPreview = rollsUsed > 0 && rollTimer <= 0 && !finished;
        for (let r = 0; r < 13; r++) {
          const rc = rowRect(r);
          const locked = scores[r] !== null;
          const prev = showPreview && !locked ? evalCategory(r, dice) : null;
          const hov = !locked && showPreview && (hk.hitRect(mx, my, rc.x, rc.y, rc.w, rc.h) || cursorRow === r);
          rr(c, rc.x, rc.y, rc.w, rc.h, 9,
            locked ? 'rgba(15,23,42,0.55)' : hov ? 'rgba(56,189,248,0.22)' : 'rgba(15,23,42,0.92)',
            locked ? 'rgba(255,255,255,0.08)' : hov ? '#38bdf8' : (prev > 0 ? 'rgba(245,196,81,0.38)' : 'rgba(255,255,255,0.14)'),
            hov ? 2 : 1.1);
          txt(c, YAHTZEE_CATS[r].name, rc.x + 12, rc.y + rc.h / 2 + 1, 13.5, locked ? '#64748b' : '#f8fafc', 'left', 700);
          if (locked) {
            txt(c, String(scores[r]), rc.x + rc.w - 14, rc.y + rc.h / 2 + 1, 16, '#86efac', 'right', 900);
          } else if (prev !== null) {
            txt(c, prev > 0 ? '+' + prev : '0', rc.x + rc.w - 14, rc.y + rc.h / 2 + 1, 15, prev > 0 ? '#fde047' : '#64748b', 'right', 900);
          } else {
            txt(c, '—', rc.x + rc.w - 14, rc.y + rc.h / 2 + 1, 14, '#475569', 'right', 700);
          }
        }

        // Upper Section 63-pt Bonus Progress Bar (below Sixes on left column)
        const uSum = upperSum();
        rr(c, 492, 384, 206, 74, 10, 'rgba(15,23,42,0.9)', uSum >= 63 ? '#4ade80' : 'rgba(245,196,81,0.3)', 1.4);
        txt(c, `UPPER BONUS (+${UPPER_BONUS})`, 595, 402, 11.5, uSum >= 63 ? '#4ade80' : '#fde68a', 'center', 900);
        hk.bar(506, 416, 178, 12, uSum / 63, uSum >= 63 ? '#4ade80' : '#f5b841');
        txt(c, `${uSum} / 63` + (uSum >= 63 ? '  UNLOCKED!' : ''), 595, 444, 12, '#e2e8f0', 'center', 800);

        // Grand Total Pill bottom-right
        rr(c, 492, 468, 426, 40, 10, 'rgba(245,184,65,0.16)', '#f5b841', 1.6);
        txt(c, 'GRAND TOTAL', 514, 488.5, 14, '#fde68a', 'left', 900);
        txt(c, String(totalScore()), 898, 488.5, 22, '#ffffff', 'right', 900);

        if (finished) hk.banner('YACHT CLUB COMPLETE!', `Final Score: ${totalScore()} pts · Upper ${uSum}/63`, 1, '#f5b841');
      }
    };
  }

  registerGame({
    id: 'yahtzee',
    title: 'Yacht Club',
    cat: 'Cards',
    counterpart: 'Yahtzee',
    create: createYahtzee,
    description: 'Roll five 3D beveled dice up to three times per turn, lock keepers on the rail, and fill all 13 scorecard categories with live previews and Yahtzee bonuses!',
    guide: 'Space / Click Roll|Roll unlocked dice,Click Die / 1–5|Hold / Release die,Click Row / Arrows + Enter|Score category',
    modes: ['Classic 13-Turn', 'Triple Bonus'],
    modeDetails: [
      'Official 13-turn Yahtzee with 63-point +35 Upper Bonus, Joker rules, and +100 extra Yahtzee bonuses.',
      'Boosted +50 Upper Bonus and +15 First-Roll Style Bonuses for instant Full Houses, Large Straights, and Yahtzees!'
    ],
    mastery: [
      'Target 3-of-a-kind or better in Fours, Fives, and Sixes to lock in the 63-point Upper Bonus!',
      'Finish a game with 175+ total points',
      'Unlock the Upper 63-pt Bonus or roll a 50-point YAHTZEE',
      'Finish a full game with 250+ points'
    ],
    playTips: 'Every open scorecard row previews its exact score after each roll. Additional Yahtzees after scoring 50 earn +100 bonus points AND unlock Joker scoring!',
    aliases: 'yahtzee yacht dice five dice scorecard full house straight tabletop casino',
    soundBank: 6,
    boardGame: true,
    controller: ['Space', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
    cover(h) {
      coverBackdrop(h, '#06261a', '#0e4d36', '#04140e', '#f5c45148');
      coverDie(h, 152, 166 + h.float * 3, 66, 6, -0.22 + h.tilt * 0.04, true);
      coverDie(h, 226, 146 - h.float * 3, 66, 6, -0.10, true);
      coverDie(h, 300, 138 + h.float * 2, 72, 6, 0.02, true);
      coverDie(h, 374, 146 - h.float * 3, 66, 6, 0.12, true);
      coverDie(h, 448, 166 + h.float * 3, 66, 6, 0.24 + h.tilt * 0.04, true);
      h.txt(h.c, 'YACHT CLUB · 50 PTS', 300, 274, 22, '#fde68a', 'center', 900);
    }
  });
})();
