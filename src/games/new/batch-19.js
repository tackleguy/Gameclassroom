// New Games Batch 19 — Rhythm, Music, Physics & Sandbox
(() => {
  'use strict';

  // =========================================================================
  // Shared Musical, Visual & Math Utilities (Batch 19 Local Scope)
  // =========================================================================
  const TAU = Math.PI * 2;

  function playNote(g, midi, dur = 0.22, wave = 'triangle', vol = 0.32) {
    if (midi == null || Number.isNaN(midi)) return;
    if (typeof g.note === 'function') {
      g.note(midi, dur, wave, vol);
      return;
    }
    try {
      if (typeof SoundFX !== 'undefined' && SoundFX.ctx && SoundFX.master) {
        const a = SoundFX.ctx;
        if (a.state === 'suspended') a.resume().catch(() => {});
        const now = a.currentTime;
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = wave || 'triangle';
        osc.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(clamp(vol, 0.02, 0.75), now + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.04, dur));
        osc.connect(gain);
        gain.connect(SoundFX.master);
        osc.start(now);
        osc.stop(now + Math.max(0.05, dur + 0.02));
      }
    } catch {}
  }

  function playChord(g, midis, dur = 0.35, wave = 'triangle', vol = 0.24) {
    if (!midis || !midis.length) return;
    if (typeof g.chord === 'function') {
      g.chord(midis, dur, wave, vol);
      return;
    }
    const per = vol / Math.max(1, Math.sqrt(midis.length));
    for (const m of midis) playNote(g, m, dur, wave, per);
  }

  function dist2(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    return dx * dx + dy * dy;
  }

  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawGlow(c, x, y, r, color, alpha = 0.5) {
    c.save();
    c.globalAlpha = clamp(alpha, 0, 1);
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.restore();
  }

  function drawStar(c, x, y, r, fill, stroke = null, rot = 0) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = rot + i * Math.PI / 5 - Math.PI / 2;
      const rad = i % 2 ? r * 0.46 : r;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke(); }
  }

  // =========================================================================
  // GAME 1: guitar — Fret Storm (Guitar Hero / Clone Hero)
  // =========================================================================
  function createGuitar(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const expert = g.mode === 1;
    const bpm = expert ? 148 : 124;
    const beatDur = 60 / bpm;

    const LANE_COLS = ['#22c55e', '#ef4444', '#facc15', '#38bdf8'];
    const LANE_GLOW = ['#86efac', '#fca5a5', '#fef08a', '#bae6fd'];
    const LANE_KEYS = ['D', 'F', 'J', 'K'];
    const LANE_KEY_CODES = [
      ['KeyD', 'ArrowLeft'],
      ['KeyF', 'ArrowDown'],
      ['KeyJ', 'ArrowUp'],
      ['KeyK', 'ArrowRight']
    ];

    // Build an authentic multi-section rock/synthwave note chart
    const notes = [];
    const bassEvents = [];
    const totalMeasures = expert ? 40 : 34;
    const leadIn = 1.35;

    // Chord roots (MIDI) for Am - F - C - G and Dm - Am - E - Am
    const progA = [
      { root: 45, scale: [69, 72, 76, 79] }, // Am
      { root: 41, scale: [65, 69, 72, 77] }, // F
      { root: 48, scale: [67, 72, 76, 79] }, // C
      { root: 43, scale: [67, 71, 74, 79] }  // G
    ];
    const progB = [
      { root: 50, scale: [69, 74, 77, 81] }, // Dm
      { root: 45, scale: [69, 72, 76, 81] }, // Am
      { root: 40, scale: [68, 71, 76, 80] }, // E
      { root: 45, scale: [69, 72, 76, 81] }  // Am
    ];

    // Rhythmic motifs: [beatOffset, lane, holdBeats]
    const introPat = [[0, 0, 0], [0.5, 1, 0], [1, 2, 0], [1.5, 1, 0], [2, 3, 0.7], [3, 2, 0], [3.5, 1, 0]];
    const versePat = [[0, 0, 0.5], [1, 2, 0], [1.5, 1, 0], [2, 3, 0], [2.5, 2, 0], [3, 1, 0.6]];
    const chorusPat = [[0, 0, 0], [0.5, 2, 0], [1, 3, 0.5], [2, 1, 0], [2.5, 2, 0], [3, 3, 0], [3.5, 2, 0]];
    const soloPatMed = [[0, 0, 0], [0.5, 1, 0], [1, 2, 0], [1.5, 3, 0], [2, 2, 0], [2.5, 3, 0], [3, 1, 0.7]];
    const soloPatExp = [
      [0, 0, 0], [0.25, 1, 0], [0.5, 2, 0], [0.75, 3, 0],
      [1, 2, 0], [1.25, 1, 0], [1.5, 2, 0], [1.75, 3, 0],
      [2, 0, 0], [2, 2, 0], [2.5, 1, 0], [2.5, 3, 0],
      [3, 2, 0.7]
    ];
    const chordPatExp = [
      [0, 0, 0], [0, 2, 0], [0.5, 1, 0], [1, 1, 0], [1, 3, 0],
      [1.5, 2, 0], [2, 0, 0.6], [2, 3, 0.6], [3, 1, 0], [3.25, 2, 0], [3.5, 3, 0]
    ];

    let starPhraseId = 0;
    for (let m = 0; m < totalMeasures; m++) {
      const mStart = leadIn + m * 4 * beatDur;
      const inBridge = (m >= 16 && m < 24);
      const inSolo = (m >= 24 && m < totalMeasures - 4);
      const inChorus = (m >= 8 && m < 16) || (m >= totalMeasures - 4);
      const ch = (inBridge ? progB : progA)[m % 4];

      // Bassline & beat pulses
      for (let b = 0; b < 4; b++) {
        bassEvents.push({
          t: mStart + b * beatDur,
          midi: ch.root + (b === 2 ? 7 : 0),
          kick: b === 0 || b === 2,
          snare: b === 1 || b === 3,
          played: false
        });
        if (expert || inChorus || inSolo) {
          bassEvents.push({
            t: mStart + (b + 0.5) * beatDur,
            midi: ch.root + 12,
            kick: false,
            snare: false,
            hat: true,
            played: false
          });
        }
      }

      let pat;
      if (m < 4) pat = introPat;
      else if (m < 8) pat = versePat;
      else if (inChorus) pat = expert ? chordPatExp : chorusPat;
      else if (inBridge) pat = versePat;
      else pat = expert ? soloPatExp : soloPatMed;

      const isStarMeasure = (m === 5 || m === 11 || m === 18 || m === 26 || m === 31);
      if (isStarMeasure) starPhraseId++;

      // Shift lane pattern slightly by measure for musical variety
      const shift = (m % 4 === 3) ? 1 : 0;
      for (let i = 0; i < pat.length; i++) {
        const [bo, rawLane, holdB] = pat[i];
        const lane = (rawLane + shift) % 4;
        const midi = ch.scale[lane] + (inSolo ? 12 : 0);
        notes.push({
          t: mStart + bo * beatDur,
          lane,
          dur: holdB * beatDur,
          midi,
          star: isStarMeasure,
          starPhrase: isStarMeasure ? starPhraseId : 0,
          hit: false,
          missed: false,
          holding: false,
          holdDone: false,
          holdAcc: 0
        });
      }
    }

    const songEnd = leadIn + totalMeasures * 4 * beatDur + 1.8;
    // Count notes per star phrase so clearing a full phrase grants Star Power!
    const phraseTotals = {};
    const phraseHits = {};
    for (const n of notes) {
      if (n.starPhrase) phraseTotals[n.starPhrase] = (phraseTotals[n.starPhrase] || 0) + 1;
    }

    let t = 0;
    let score = 0;
    let streak = 0;
    let maxStreak = 0;
    let rock = 0.58; // 0..1
    let starPower = 0.25; // 0..1
    let overdrive = false;
    let hits = 0;
    let misses = 0;
    let perfects = 0;
    let overdriveUsed = false;
    let finished = false;
    let finishTimer = 0;

    const laneFlash = [0, 0, 0, 0];
    const laneFlame = [0, 0, 0, 0];
    const lanePressed = [false, false, false, false];
    const pointerLane = { down: false, lane: -1 };
    const localEffects = []; // { x, y, r, maxR, col, life }
    let judgeBanner = { text: '', col: '#fff', ttl: 0 };
    let lastSection = -1;

    // Highway perspective geometry
    const TOP_Y = 76;
    const HIT_Y = 452;
    const BOT_Y = 540;
    const LOOK_AHEAD = expert ? 1.42 : 1.75;

    function projectZ(norm) {
      // norm = 0 at horizon (t + LOOK_AHEAD), 1 at HIT_Y (t), >1 past HIT_Y
      const k = 2.6;
      const denom = 1 + k * (1 - norm);
      if (denom <= 0.12) return null;
      const s = 1 / denom; // s=1 at norm=1, s=1/(1+k) at norm=0
      const s0 = 1 / (1 + k);
      const u = (s - s0) / (1 - s0); // 0 at horizon, 1 at HIT_Y
      const y = TOP_Y + u * (HIT_Y - TOP_Y);
      const halfW = lerp(66, 224, u);
      return { y, halfW, scale: lerp(0.32, 1.0, u), u };
    }

    function laneCenterX(lane, halfW) {
      return 480 + (lane - 1.5) * (halfW * 0.5);
    }

    function getMult() {
      const base = streak >= 30 ? 4 : streak >= 20 ? 3 : streak >= 10 ? 2 : 1;
      return overdrive ? base * 2 : base;
    }

    function addScore(pts) {
      score += Math.round(pts);
      g.score(score);
      if (overdriveUsed && score >= 8000) g.medal(1);
      if (score >= 20000) g.medal(2);
    }

    function triggerOverdrive() {
      if (overdrive || starPower < 0.5 || finished) return;
      overdrive = true;
      overdriveUsed = true;
      g.fx('clear');
      g.shake(5);
      g.flash?.('#38bdf8', 0.25);
      g.popup(480, 210, '★ STAR POWER 2×! ★', '#7dd3fc');
      playChord(g, [69, 76, 81, 88], 0.45, 'sawtooth', 0.26);
      if (score >= 8000) g.medal(1);
    }

    function hitLane(lane) {
      if (finished || lane < 0 || lane > 3) return;
      laneFlash[lane] = 1;
      const hitP = projectZ(1);
      const lx = laneCenterX(lane, hitP.halfW);

      // Find closest unhit, unmissed note in this lane within window
      let best = null;
      let bestAbs = 0.165;
      for (const n of notes) {
        if (n.hit || n.missed || n.lane !== lane) continue;
        const dtErr = Math.abs(n.t - t);
        if (dtErr < bestAbs) {
          bestAbs = dtErr;
          best = n;
        }
      }

      if (!best) {
        if (t < leadIn - 0.22) {
          playNote(g, 57 + lane * 4, 0.12, 'triangle', 0.16);
          return;
        }
        // Overstrum
        streak = 0;
        misses++;
        rock = Math.max(0, rock - 0.04);
        g.fx('hit');
        playNote(g, 38, 0.08, 'sawtooth', 0.16);
        judgeBanner = { text: 'MISS', col: '#f87171', ttl: 0.42 };
        if (rock <= 0) failStage();
        return;
      }

      best.hit = true;
      hits++;
      streak++;
      laneFlame[lane] = 1.0;
      if (streak > maxStreak) maxStreak = streak;
      if (streak >= 25) g.medal(0);

      let label, pts, col;
      if (bestAbs <= 0.052) {
        label = 'PERFECT';
        pts = 100;
        col = overdrive ? '#7dd3fc' : '#fde047';
        perfects++;
        rock = Math.min(1, rock + 0.036);
      } else if (bestAbs <= 0.105) {
        label = 'GREAT';
        pts = 75;
        col = '#4ade80';
        rock = Math.min(1, rock + 0.024);
      } else {
        label = 'GOOD';
        pts = 45;
        col = '#e2e8f0';
        rock = Math.min(1, rock + 0.012);
      }

      const mult = getMult();
      addScore(pts * mult);
      const noteDur = Math.max(0.16, best.dur + 0.14);
      playNote(g, best.midi, noteDur, overdrive ? 'sawtooth' : 'triangle', 0.34);
      // Power-chord 5th & octave stadium guitar harmonics on high streaks or Overdrive!
      if (overdrive || streak >= 15) {
        playNote(g, best.midi + 7, noteDur * 0.85, 'sawtooth', overdrive ? 0.16 : 0.10);
      }
      if (overdrive || bestAbs <= 0.052) {
        playNote(g, best.midi + 12, noteDur * 0.55, 'sine', 0.11);
      }
      g.burst(lx, HIT_Y, overdrive ? '#38bdf8' : LANE_COLS[lane], bestAbs <= 0.052 ? 16 : 9);
      g.ring?.(lx, HIT_Y, col, 48);
      localEffects.push({ x: lx, y: HIT_Y, r: 16, maxR: 58, col, life: 0.30 });
      judgeBanner = { text: label + (streak >= 5 ? '  ' + streak + '×' : ''), col, ttl: 0.55 };

      if (best.dur > 0.05) {
        best.holding = true;
      }

      if (best.starPhrase) {
        phraseHits[best.starPhrase] = (phraseHits[best.starPhrase] || 0) + 1;
        if (phraseHits[best.starPhrase] === phraseTotals[best.starPhrase]) {
          starPower = Math.min(1, starPower + 0.32);
          g.popup(lx, HIT_Y - 52, '+STAR POWER!', '#38bdf8');
          playChord(g, [76, 81, 88], 0.32, 'triangle', 0.24);
          g.fx('score');
        }
      }
    }

    function failStage() {
      if (finished) return;
      finished = true;
      g.over('Stage Booed Out', `Max Streak ${maxStreak} · ${hits} notes hit`);
    }

    function finishSong() {
      if (finished) return;
      finished = true;
      const total = Math.max(1, hits + misses);
      const acc = Math.round((hits / total) * 100);
      if (acc >= 90 || score >= 20000) g.medal(2);
      if (overdriveUsed && score >= 8000) g.medal(1);
      g.fx('clear');
      g.over('Encore Complete!', `${acc}% Accuracy · Max Streak ${maxStreak}`);
    }

    function isLaneDown(lane) {
      if (pointerLane.down && pointerLane.lane === lane) return true;
      for (const code of LANE_KEY_CODES[lane]) {
        if (g.down(code)) return true;
      }
      return false;
    }

    return {
      key(code) {
        if (code === 'Space' || code === 'Enter') {
          triggerOverdrive();
          return;
        }
        for (let l = 0; l < 4; l++) {
          if (LANE_KEY_CODES[l].includes(code)) {
            hitLane(l);
            return;
          }
        }
      },
      pointer(type, x, y) {
        if (type === 'down') {
          // Click on Star Power meter on left to trigger overdrive
          if (x < 215 && y > 315 && y < 440) {
            triggerOverdrive();
            return;
          }
          // Determine clicked lane on highway
          if (x >= 210 && x <= 750) {
            const lane = clamp(Math.floor((x - 256) / 112), 0, 3);
            pointerLane.down = true;
            pointerLane.lane = lane;
            hitLane(lane);
          }
        } else if (type === 'move' && pointerLane.down) {
          if (x >= 210 && x <= 750) {
            pointerLane.lane = clamp(Math.floor((x - 256) / 112), 0, 3);
          }
        } else if (type === 'up') {
          pointerLane.down = false;
          pointerLane.lane = -1;
        }
      },
      update(dt) {
        if (finished) return;
        t += dt;

        // Play synchronized backing bass & rhythm pulse
        for (const ev of bassEvents) {
          if (!ev.played && ev.t <= t) {
            ev.played = true;
            playNote(g, ev.midi, beatDur * 0.65, 'sine', 0.17);
            if (ev.kick) playNote(g, 33, 0.09, 'triangle', 0.16);
            if (ev.snare) g.fx('tap');
          }
        }

        // Star Power drain when active
        if (overdrive) {
          starPower -= dt * 0.11;
          if (starPower <= 0) {
            starPower = 0;
            overdrive = false;
          }
        }

        // Section announcement popups as song transitions
        const curMeas = Math.floor((t - leadIn) / (4 * beatDur));
        const secId = curMeas < 4 ? 0 : curMeas < 8 ? 1 : curMeas < 16 ? 2 : curMeas < 24 ? 3 : curMeas < totalMeasures - 4 ? 4 : 5;
        if (curMeas >= 0 && secId !== lastSection) {
          lastSection = secId;
          const secTitles = ['', '★ VERSE ★', '⚡ POWER CHORUS ⚡', '♪ SYNTH BRIDGE ♪', '🔥 GUITAR SOLO 🔥', '★ ENCORE FINALE ★'];
          if (secTitles[secId]) g.popup(480, 146, secTitles[secId], secId === 4 ? '#facc15' : '#7dd3fc');
        }

        for (let l = 0; l < 4; l++) {
          lanePressed[l] = isLaneDown(l);
          laneFlash[l] = Math.max(0, laneFlash[l] - dt * 5.2);
          laneFlame[l] = Math.max(0, laneFlame[l] - dt * 3.4);
        }

        // Update notes: sustains & misses
        const hitP = projectZ(1);
        for (const n of notes) {
          if (n.holding && !n.holdDone) {
            if (isLaneDown(n.lane) && t <= n.t + n.dur) {
              laneFlame[n.lane] = Math.max(laneFlame[n.lane], 0.85);
              n.holdAcc += dt;
              if (n.holdAcc >= 0.08) {
                n.holdAcc -= 0.08;
                addScore(18 * getMult());
                rock = Math.min(1, rock + 0.005);
                const lx = laneCenterX(n.lane, hitP.halfW);
                g.burst(lx, HIT_Y - 4, overdrive ? '#7dd3fc' : LANE_COLS[n.lane], 2);
              }
            } else {
              n.holding = false;
              n.holdDone = true;
            }
          }
          if (!n.hit && !n.missed && t > n.t + 0.165) {
            n.missed = true;
            streak = 0;
            misses++;
            rock = Math.max(0, rock - (expert ? 0.068 : 0.052));
            judgeBanner = { text: 'MISS', col: '#f87171', ttl: 0.42 };
            if (rock <= 0) {
              failStage();
              return;
            }
          }
        }

        if (judgeBanner.ttl > 0) judgeBanner.ttl -= dt;
        for (let i = localEffects.length - 1; i >= 0; i--) {
          const ef = localEffects[i];
          ef.life -= dt;
          ef.r = lerp(ef.maxR, 16, clamp(ef.life / 0.28, 0, 1));
          if (ef.life <= 0) localEffects.splice(i, 1);
        }

        if (t >= songEnd) {
          finishTimer += dt;
          if (finishTimer >= 0.2) finishSong();
        }
      },
      draw() {
        // 1. Concert Stadium Backdrop
        const beatPhase = (t / beatDur) % 1;
        const pulse = Math.pow(1 - beatPhase, 3);

        const bg = c.createLinearGradient(0, 0, 0, 540);
        bg.addColorStop(0, overdrive ? '#041b38' : '#0b0720');
        bg.addColorStop(0.55, overdrive ? '#0a2d5e' : '#1b103f');
        bg.addColorStop(1, '#090916');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // Sweeping beat-reactive concert stage spotlights
        const beamCols = overdrive
          ? ['rgba(56,189,248,0.26)', 'rgba(125,211,252,0.22)', 'rgba(59,130,246,0.26)', 'rgba(250,204,21,0.16)']
          : ['rgba(168,85,247,0.22)', 'rgba(236,72,153,0.18)', 'rgba(56,189,248,0.20)', 'rgba(250,204,21,0.12)'];
        for (let i = 0; i < 4; i++) {
          const sx = 110 + i * 246;
          const sway = Math.sin(t * (1.15 + i * 0.35) + i * 1.9) * 190;
          c.fillStyle = beamCols[i];
          c.beginPath();
          c.moveTo(sx - 12, 0);
          c.lineTo(sx + 12, 0);
          c.lineTo(sx + sway + 145 + pulse * 24, 540);
          c.lineTo(sx + sway - 145 - pulse * 24, 540);
          c.closePath();
          c.fill();
          // Glowing overhead stage light par-can
          drawGlow(c, sx, 10, 26 + pulse * 14, overdrive ? '#7dd3fc' : ['#c084fc', '#f472b6', '#38bdf8', '#fde047'][i], 0.55 + pulse * 0.35);
          c.beginPath(); c.arc(sx, 8, 5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
        }

        // Beat-reactive neon Graphic Equalizer bars flanking the fretboard!
        for (const side of [-1, 1]) {
          for (let b = 0; b < 7; b++) {
            const bx = side < 0 ? 228 + b * 10 : 724 - b * 10;
            const h = 24 + (0.25 + 0.75 * Math.abs(Math.sin(t * (5 + b * 0.7) + b))) * (72 + pulse * 52);
            const eqCol = overdrive ? '#38bdf8' : b % 2 ? '#a855f7' : '#ec4899';
            c.fillStyle = eqCol + '55';
            c.fillRect(bx, 470 - h, 6, h);
            c.fillStyle = '#ffffffaa';
            c.fillRect(bx, 470 - h - 4, 6, 3);
          }
        }

        // Stage speaker stacks (left & right wings)
        for (const side of [-1, 1]) {
          const sx = side < 0 ? 18 : 876;
          rr(c, sx, 160, 66, 260, 8, '#0f1324', 'rgba(255,255,255,0.12)', 1.5);
          for (let sp = 0; sp < 3; sp++) {
            const cy = 204 + sp * 82;
            const r = 22 + pulse * 3.5;
            c.beginPath(); c.arc(sx + 33, cy, 24, 0, TAU); c.fillStyle = '#070a14'; c.fill();
            c.beginPath(); c.arc(sx + 33, cy, r, 0, TAU);
            c.strokeStyle = overdrive ? '#38bdf8' : '#a855f7';
            c.lineWidth = 2.4; c.stroke();
            c.beginPath(); c.arc(sx + 33, cy, 8 + pulse * 1.5, 0, TAU); c.fillStyle = '#334155'; c.fill();
          }
        }

        // Bobbing crowd silhouettes along bottom wings
        c.fillStyle = '#05060f';
        for (let i = 0; i < 16; i++) {
          const cx = i < 8 ? 22 + i * 26 : 746 + (i - 8) * 26;
          const bob = Math.abs(Math.sin(t * Math.PI / beatDur + i * 0.7)) * (8 + (overdrive ? 5 : 0));
          c.beginPath(); c.arc(cx, 502 - bob, 11, 0, TAU); c.fill();
          c.fillRect(cx - 12, 508 - bob, 24, 42);
        }

        // 2. 3D Perspective Guitar Fretboard Highway
        const pTop = projectZ(0);
        const pHit = projectZ(1);
        const pBot = projectZ(1.18) || { y: BOT_Y, halfW: 266 };

        // Highway shadow & glowing rails
        c.beginPath();
        c.moveTo(480 - pTop.halfW - 10, pTop.y);
        c.lineTo(480 + pTop.halfW + 10, pTop.y);
        c.lineTo(480 + pBot.halfW + 16, pBot.y);
        c.lineTo(480 - pBot.halfW - 16, pBot.y);
        c.closePath();
        const railCol = overdrive ? '#38bdf8' : '#7c3aed';
        c.fillStyle = overdrive ? 'rgba(6,24,48,0.92)' : 'rgba(12,14,30,0.94)';
        c.fill();
        c.strokeStyle = railCol;
        c.lineWidth = overdrive ? 4.5 : 3;
        c.stroke();

        // Subtle lane tint bands
        for (let l = 0; l < 4; l++) {
          const f0 = -1 + l * 0.5, f1 = f0 + 0.5;
          c.beginPath();
          c.moveTo(480 + pTop.halfW * f0, pTop.y);
          c.lineTo(480 + pTop.halfW * f1, pTop.y);
          c.lineTo(480 + pBot.halfW * f1, pBot.y);
          c.lineTo(480 + pBot.halfW * f0, pBot.y);
          c.closePath();
          const pressBoost = lanePressed[l] ? 0.14 : 0.04;
          c.fillStyle = l % 2 ? `rgba(255,255,255,${pressBoost * 0.5})` : `rgba(255,255,255,${pressBoost * 0.2})`;
          c.fill();
          if (laneFlash[l] > 0.02) {
            c.fillStyle = overdrive ? `rgba(56,189,248,${laneFlash[l] * 0.28})` : LANE_COLS[l] + Math.round(laneFlash[l] * 64).toString(16).padStart(2, '0');
            c.fill();
          }
        }

        // Scrolling horizontal beat / measure fret bars
        const firstBeat = Math.floor((t - 0.3) / beatDur);
        const lastBeat = Math.ceil((t + LOOK_AHEAD) / beatDur);
        for (let b = firstBeat; b <= lastBeat; b++) {
          const bt = b * beatDur;
          const norm = 1 - (bt - t) / LOOK_AHEAD;
          if (norm < 0 || norm > 1.15) continue;
          const p = projectZ(norm);
          if (!p) continue;
          const isMeasure = (b % 4 === 0);
          c.strokeStyle = isMeasure ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.11)';
          c.lineWidth = isMeasure ? 2.2 : 1.1;
          c.beginPath();
          c.moveTo(480 - p.halfW, p.y);
          c.lineTo(480 + p.halfW, p.y);
          c.stroke();
        }

        // Perspective lane divider strings
        for (let i = 1; i <= 3; i++) {
          const f = -1 + i * 0.5;
          c.strokeStyle = overdrive ? 'rgba(125,211,252,0.34)' : 'rgba(255,255,255,0.18)';
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(480 + pTop.halfW * f, pTop.y);
          c.lineTo(480 + pBot.halfW * f, pBot.y);
          c.stroke();
        }

        // Overdrive electric highway edge & cross-receptor lightning arcs!
        if (overdrive) {
          c.strokeStyle = '#bae6fd';
          c.lineWidth = 2.4;
          for (const side of [-1, 1]) {
            c.beginPath();
            for (let k = 0; k <= 12; k++) {
              const p = projectZ(k / 12);
              const j = (k % 2 ? 1 : -1) * (4 + Math.sin(t * 45 + k * 3.1) * 5);
              const px = 480 + side * (p.halfW + 6) + j;
              if (k === 0) c.moveTo(px, p.y); else c.lineTo(px, p.y);
            }
            c.stroke();
          }
          // Crackling horizontal lightning across the fret receptor bar
          c.strokeStyle = '#ffffff';
          c.lineWidth = 2;
          c.beginPath();
          for (let k = 0; k <= 16; k++) {
            const lx = lerp(480 - pHit.halfW, 480 + pHit.halfW, k / 16);
            const ly = HIT_Y + Math.sin(t * 60 + k * 4.7) * 7;
            if (k === 0) c.moveTo(lx, ly); else c.lineTo(lx, ly);
          }
          c.stroke();
        }

        // 3. Receptor Fret Bar at HIT_Y + Flame Plumes on Hit!
        c.strokeStyle = 'rgba(255,255,255,0.35)';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(480 - pHit.halfW, HIT_Y);
        c.lineTo(480 + pHit.halfW, HIT_Y);
        c.stroke();

        for (let l = 0; l < 4; l++) {
          const rx = laneCenterX(l, pHit.halfW);
          const col = overdrive ? '#38bdf8' : LANE_COLS[l];
          const down = lanePressed[l];
          if (down || laneFlash[l] > 0.05) {
            drawGlow(c, rx, HIT_Y, 48, col, 0.35 + laneFlash[l] * 0.48);
          }
          // Rising Stadium Flame Plume on clean note hits & sustains
          if (laneFlame[l] > 0.04) {
            const fl = laneFlame[l];
            const fh = 56 * fl + Math.sin(t * 36 + l) * 6;
            c.save();
            c.globalAlpha = fl * 0.85;
            const fg = c.createLinearGradient(rx, HIT_Y, rx, HIT_Y - fh);
            fg.addColorStop(0, '#ffffff');
            fg.addColorStop(0.35, overdrive ? '#7dd3fc' : '#fde047');
            fg.addColorStop(0.75, col);
            fg.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = fg;
            c.beginPath();
            c.moveTo(rx - 26 * fl, HIT_Y);
            c.quadraticCurveTo(rx - 14 * fl, HIT_Y - fh * 0.65, rx + Math.sin(t * 28 + l) * 5, HIT_Y - fh);
            c.quadraticCurveTo(rx + 14 * fl, HIT_Y - fh * 0.65, rx + 26 * fl, HIT_Y);
            c.closePath();
            c.fill();
            c.restore();
          }
          c.beginPath();
          c.ellipse(rx, HIT_Y + (down ? 3 : 0), 34, 15, 0, 0, TAU);
          c.fillStyle = down ? col : '#0f172a';
          c.fill();
          c.lineWidth = 3.2;
          c.strokeStyle = down ? '#ffffff' : col;
          c.stroke();
          // Inner metallic ring
          c.beginPath();
          c.ellipse(rx, HIT_Y + (down ? 3 : 0), 19, 8, 0, 0, TAU);
          c.fillStyle = down ? '#ffffff' : 'rgba(255,255,255,0.12)';
          c.fill();
          // Keycap label below receptor
          rr(c, rx - 18, HIT_Y + 26, 36, 26, 7, down ? col : 'rgba(15,23,42,0.9)', col, 1.5);
          txt(c, LANE_KEYS[l], rx, HIT_Y + 40, 14, down ? '#06121f' : '#f8fafc', 'center', 800);
        }

        // 4. Draw Sustain Tails & 3D Gem Notes (far to near)
        for (let i = notes.length - 1; i >= 0; i--) {
          const n = notes[i];
          if (n.missed && t > n.t + 0.35) continue;
          if (n.hit && (!n.holding || n.holdDone)) continue;

          const startT = n.holding ? Math.max(t, n.t) : n.t;
          const endT = n.t + n.dur;
          const normHead = 1 - (startT - t) / LOOK_AHEAD;
          const normTail = 1 - (endT - t) / LOOK_AHEAD;
          if (normTail > 1.15 || normHead < -0.02) continue;

          const col = overdrive ? '#38bdf8' : (n.star ? '#38bdf8' : LANE_COLS[n.lane]);
          const glowCol = overdrive ? '#bae6fd' : (n.star ? '#e0f2fe' : LANE_GLOW[n.lane]);

          // Sustain tail ribbon
          if (n.dur > 0.05 && endT > startT) {
            const pA = projectZ(clamp(normHead, 0, 1.12));
            const pB = projectZ(clamp(normTail, 0, 1.12));
            if (pA && pB) {
              const xA = laneCenterX(n.lane, pA.halfW);
              const xB = laneCenterX(n.lane, pB.halfW);
              const wA = 11 * pA.scale;
              const wB = 11 * pB.scale;
              c.beginPath();
              c.moveTo(xB - wB, pB.y);
              c.lineTo(xB + wB, pB.y);
              c.lineTo(xA + wA, pA.y);
              c.lineTo(xA - wA, pA.y);
              c.closePath();
              c.fillStyle = n.holding ? '#ffffff' : col;
              c.globalAlpha = n.holding ? 0.92 : 0.72;
              c.fill();
              c.globalAlpha = 1;
              c.strokeStyle = glowCol;
              c.lineWidth = 1.6;
              c.stroke();
            }
          }

          // Gem Note Head
          if (!n.hit && normHead >= 0 && normHead <= 1.12) {
            const p = projectZ(normHead);
            if (!p) continue;
            const nx = laneCenterX(n.lane, p.halfW);
            const rx = 31 * p.scale;
            const ry = 14 * p.scale;

            drawGlow(c, nx, p.y, rx * 1.3, col, 0.35);

            // Base rim
            c.beginPath();
            c.ellipse(nx, p.y + 3 * p.scale, rx, ry, 0, 0, TAU);
            c.fillStyle = '#090d1a';
            c.fill();

            // Colored body
            c.beginPath();
            c.ellipse(nx, p.y, rx, ry, 0, 0, TAU);
            c.fillStyle = col;
            c.fill();
            c.lineWidth = 2.2 * p.scale;
            c.strokeStyle = '#ffffff';
            c.stroke();

            if (n.star) {
              drawStar(c, nx, p.y - 1 * p.scale, rx * 0.58, '#ffffff', '#0284c7', t * 2);
            } else {
              // Specular cap
              c.beginPath();
              c.ellipse(nx, p.y - 2 * p.scale, rx * 0.56, ry * 0.45, 0, 0, TAU);
              c.fillStyle = '#ffffff';
              c.fill();
            }
          }
        }

        // Hit shockwave rings
        for (const ef of localEffects) {
          c.save();
          c.globalAlpha = clamp(ef.life / 0.28, 0, 1);
          c.beginPath();
          c.ellipse(ef.x, ef.y, ef.r, ef.r * 0.44, 0, 0, TAU);
          c.strokeStyle = ef.col;
          c.lineWidth = 3.2;
          c.stroke();
          c.restore();
        }

        // Horizon glow mask
        const hGrad = c.createLinearGradient(0, TOP_Y - 12, 0, TOP_Y + 34);
        hGrad.addColorStop(0, '#0b0720');
        hGrad.addColorStop(1, 'rgba(11,7,32,0)');
        c.fillStyle = hGrad;
        c.fillRect(360, TOP_Y - 12, 240, 46);

        // 5. Crisp Left & Right HUD Panels
        // Left: Rock Meter & Star Power
        hud.panel(96, 86, 122, 210, 14);
        txt(c, 'ROCK METER', 157, 108, 12, '#94a3b8', 'center', 800);
        // Vertical gauge
        const gx = 139, gy = 126, gw = 36, gh = 144;
        const rGrad = c.createLinearGradient(0, gy + gh, 0, gy);
        rGrad.addColorStop(0, '#ef4444');
        rGrad.addColorStop(0.45, '#facc15');
        rGrad.addColorStop(1, '#22c55e');
        rr(c, gx, gy, gw, gh, 10, '#090f1d', 'rgba(255,255,255,0.18)', 1.2);
        const fillH = Math.max(4, (gh - 4) * rock);
        rr(c, gx + 2, gy + gh - 2 - fillH, gw - 4, fillH, 8, rGrad);
        // Needle indicator
        const ny = gy + gh - fillH;
        c.fillStyle = '#ffffff';
        c.fillRect(gx - 5, ny - 2, gw + 10, 4);
        txt(c, Math.round(rock * 100) + '%', 157, 282, 13, rock < 0.25 ? '#f87171' : '#e2e8f0', 'center', 700);

        // Star Power Panel
        const spReady = starPower >= 0.5;
        hud.panel(96, 312, 122, 114, 14, overdrive ? 'rgba(14,116,144,0.85)' : 'rgba(10,15,25,0.86)', spReady || overdrive ? '#38bdf8' : 'rgba(255,255,255,0.14)');
        txt(c, 'STAR POWER', 157, 334, 12, '#7dd3fc', 'center', 800);
        hud.bar(110, 352, 94, 16, starPower, overdrive ? '#fde047' : '#38bdf8');
        txt(c, overdrive ? 'ACTIVE 2×!' : spReady ? 'SPACE READY!' : Math.round(starPower * 100) + '%', 157, 396, 12, overdrive ? '#fef08a' : spReady ? '#7dd3fc' : '#94a3b8', 'center', 800);

        // Right: Score, Multiplier, Combo & Accuracy
        const mult = getMult();
        hud.panel(742, 86, 132, 232, 14);
        txt(c, 'MULTIPLIER', 808, 108, 12, '#94a3b8', 'center', 800);
        c.beginPath();
        c.arc(808, 152, 30, 0, TAU);
        c.fillStyle = overdrive ? '#0284c7' : mult >= 4 ? '#7c3aed' : '#1e293b';
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = overdrive ? '#fde047' : '#38bdf8';
        c.stroke();
        txt(c, mult + '×', 808, 154, 24, '#ffffff', 'center', 900);

        txt(c, 'STREAK', 808, 200, 11, '#94a3b8', 'center', 800);
        txt(c, String(streak), 808, 224, 26, streak >= 20 ? '#fde047' : '#f8fafc', 'center', 900);

        const acc = hits + misses ? Math.round((hits / (hits + misses)) * 100) : 100;
        txt(c, 'ACCURACY', 808, 262, 11, '#94a3b8', 'center', 800);
        txt(c, acc + '%', 808, 286, 20, acc >= 90 ? '#4ade80' : '#f8fafc', 'center', 800);

        // Top song title & progress bar
        hud.panel(290, 14, 380, 48, 12);
        txt(c, expert ? 'SHRED SOLO · 148 BPM' : 'NEON ANTHEM · 124 BPM', 480, 30, 13, '#e2e8f0', 'center', 800);
        hud.bar(312, 43, 336, 10, clamp(t / songEnd, 0, 1), overdrive ? '#38bdf8' : '#a855f7');

        // Judgement Banner above center highway
        if (judgeBanner.ttl > 0) {
          c.save();
          c.globalAlpha = clamp(judgeBanner.ttl * 2.5, 0, 1);
          txt(c, judgeBanner.text, 480, 345 - (0.55 - judgeBanner.ttl) * 26, 28, judgeBanner.col, 'center', 900);
          c.restore();
        }
      }
    };
  }

  registerGame({
    id: 'guitar',
    title: 'Fret Storm',
    cat: 'Arcade',
    counterpart: 'Guitar Hero / Clone Hero',
    create: createGuitar,
    description: 'Shred glowing 4-lane note charts in 3D perspective synced to live rock synth riffs, sustain holds and Star Power overdrive.',
    guide: 'D F J K|Hit lanes,← ↓ ↑ →|Hit lanes,Space|Star Power Overdrive,Click or tap lanes directly',
    modes: ['Neon Anthem (Medium)', 'Shred Solo (Expert)'],
    modeDetails: [
      '124 BPM synthwave rock anthem with melodic riffs, holds and Star Power phrases.',
      '148 BPM expert shred chart with rapid 16th runs and dual-note power chords.'
    ],
    mastery: [
      'Hit full cyan Star Phrases to fill Star Power, then press Space at 4× multiplier for 8× overdrive scoring.',
      'Build a 25-note streak without missing',
      'Activate Star Power Overdrive and score 8,000+ points',
      'Finish a song with 90%+ accuracy or reach 20,000+ points'
    ],
    playTips: 'Hold the lane key through glowing sustain ribbons for bonus ticks and rock meter recovery. Save Star Power until your multiplier is 4× so Overdrive doubles it to 8×!',
    aliases: 'guitar hero clone hero rhythm music rock fret highway notes star power shred',
    soundBank: 8,
    controller: ['Space', 'KeyD', 'KeyF', 'KeyJ', 'KeyK'],
    cover(h) {
      const { c, rect, path, line, ell, dot, grad, sky, glow, sparkle, stars, float } = h;
      sky('#09051c', '#1e1047', '#0e0b22');
      stars(55, 640, 220);
      // Sweeping concert stage beams
      path([90, 0, 150, 0, 340, 320, 180, 320], 'rgba(168,85,247,0.22)');
      path([450, 0, 510, 0, 420, 320, 260, 320], 'rgba(56,189,248,0.22)');
      glow(300, 110, 180, '#a855f766');
      // 3D Highway trapezoid
      path([235, 36, 365, 36, 495, 320, 105, 320], grad(300, 36, 300, 320, '#131036', '#0a0f25'));
      line(235, 36, 105, 320, '#38bdf8', 4);
      line(365, 36, 495, 320, '#ec4899', 4);
      for (let i = 1; i < 4; i++) {
        const tx = 235 + i * 32.5, bx = 105 + i * 97.5;
        line(tx, 36, bx, 320, 'rgba(255,255,255,0.22)', 1.5);
      }
      for (let r = 0; r < 6; r++) {
        const u = (r + 1) / 7;
        const y = 36 + u * u * 284;
        const hw = 65 + u * u * 130;
        line(300 - hw, y, 300 + hw, y, 'rgba(255,255,255,0.16)', 1.5);
      }
      // Fret receptor bar
      const cols = ['#22c55e', '#ef4444', '#facc15', '#38bdf8'];
      line(125, 266, 475, 266, 'rgba(255,255,255,0.4)', 3);
      for (let i = 0; i < 4; i++) {
        const rx = 172 + i * 85;
        glow(rx, 266, 36, cols[i] + '88');
        ell(rx, 266, 28, 12, '#0b1120');
        c.beginPath(); c.ellipse(rx, 266, 28, 12, 0, 0, TAU);
        c.strokeStyle = cols[i]; c.lineWidth = 3.5; c.stroke();
      }
      // Cascading neon gems + sustain ribbon
      path([334, 108, 348, 108, 385, 214, 363, 214], '#facc15aa');
      const gems = [
        [244, 125, 0, 0.56], [286, 172, 1, 0.72], [374, 214, 2, 0.86],
        [418, 250 + float * 2, 3, 0.96], [192, 224 - float * 2, 0, 0.88]
      ];
      for (const [gx, gy, li, sc] of gems) {
        glow(gx, gy, 32 * sc, cols[li] + '99');
        ell(gx, gy, 24 * sc, 11 * sc, cols[li]);
        ell(gx, gy - 2 * sc, 13 * sc, 5 * sc, '#ffffff');
      }
      // Star Power lightning sparks
      path([140, 110, 178, 135, 162, 152, 206, 192, 174, 172, 188, 154], '#7dd3fc');
      path([464, 96, 424, 128, 442, 144, 396, 188, 428, 164, 412, 148], '#f472b6');
      sparkle(300, 96 + float * 4, 15, '#ffffff');
      sparkle(420, 238, 12, '#7dd3fc');
      sparkle(182, 212, 11, '#86efac');
    }
  });

  // =========================================================================
  // GAME 2: osu — Beat Circles (osu!)
  // =========================================================================
  function createOsu(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const hyper = g.mode === 1;
    const bpm = hyper ? 144 : 122;
    const beat = 60 / bpm;
    const approachTime = hyper ? 0.78 : 1.02;
    const circleR = hyper ? 34 : 40;

    const COMBO_COLS = ['#38bdf8', '#f472b6', '#facc15', '#34d399', '#a78bfa'];

    // Upbeat C-minor / Eb-major melodic sequence
    const melody = [
      72, 75, 79, 75, 77, 79, 84, 79,
      80, 79, 75, 74, 75, 79, 74, 72,
      75, 79, 82, 79, 80, 79, 77, 75,
      74, 77, 79, 82, 84, 82, 79, 75
    ];
    const bassProg = [48, 44, 51, 46]; // C, Ab, Eb, Bb

    // Generate structured playable beatmap: hit circles, curved sliders, and 2 bonus spinners
    const objs = [];
    let curT = 0.85;
    let comboGroup = 0;
    let comboNum = 0;
    let prevX = 290, prevY = 265;
    let melodyIdx = 0;
    const totalObjects = hyper ? 76 : 56;

    for (let i = 0; i < totalObjects; i++) {
      // Insert Bonus Spinner mid-song and near end
      if (i === Math.floor(totalObjects * 0.48) || i === totalObjects - 1) {
        curT += beat * 1.2;
        objs.push({
          type: 'spinner',
          t: curT,
          dur: 3.1,
          midi: 84,
          spun: 0,
          targetSpins: hyper ? 16 : 12,
          lastAngle: null,
          cleared: false,
          done: false,
          bonusTicks: 0
        });
        curT += 3.1 + beat * 1.4;
        comboGroup = (comboGroup + 1) % COMBO_COLS.length;
        comboNum = 0;
        prevX = 480;
        prevY = 270;
        continue;
      }

      // New combo phrase every 5-6 objects
      if (comboNum >= (hyper ? 6 : 5) || i === 0) {
        comboGroup = (comboGroup + 1) % COMBO_COLS.length;
        comboNum = 1;
      } else {
        comboNum++;
      }

      // Place next circle at natural sweeping arc distance
      const stepDist = hyper ? rand(115, 215) : rand(105, 190);
      let nx = prevX, ny = prevY;
      for (let tries = 0; tries < 14; tries++) {
        const ang = rand(0, TAU);
        const tx = prevX + Math.cos(ang) * stepDist;
        const ty = prevY + Math.sin(ang) * stepDist;
        if (tx >= 145 && tx <= 815 && ty >= 112 && ty <= 448) {
          nx = tx; ny = ty;
          break;
        }
      }
      // Fallback pull toward center if stuck in corner
      if (nx === prevX && ny === prevY) {
        nx = clamp(lerp(prevX, 480, 0.5) + rand(-110, 110), 150, 810);
        ny = clamp(lerp(prevY, 275, 0.5) + rand(-80, 80), 115, 445);
      }

      const midi = melody[melodyIdx++ % melody.length];
      const makeSlider = (comboNum === 3 && i % 2 === 0);

      if (makeSlider) {
        // Curved Bezier slider
        const sAng = Math.atan2(270 - ny, 480 - nx) + rand(-0.7, 0.7);
        const sLen = rand(145, 210);
        const ex = clamp(nx + Math.cos(sAng) * sLen, 145, 815);
        const ey = clamp(ny + Math.sin(sAng) * sLen, 115, 445);
        const perp = sAng + (gameRoll() < 0.5 ? 1.57 : -1.57);
        const cx = clamp((nx + ex) * 0.5 + Math.cos(perp) * 58, 125, 835);
        const cy = clamp((ny + ey) * 0.5 + Math.sin(perp) * 58, 100, 460);
        const sDur = beat * (hyper ? 1.25 : 1.5);
        objs.push({
          type: 'slider',
          t: curT,
          dur: sDur,
          x: nx, y: ny, cx, cy, ex, ey,
          num: comboNum,
          col: COMBO_COLS[comboGroup],
          midi,
          endMidi: melody[melodyIdx % melody.length],
          started: false,
          tracking: false,
          trackGood: 0,
          trackTotal: 0,
          done: false
        });
        prevX = ex; prevY = ey;
        curT += sDur + beat * (hyper ? 0.75 : 1.0);
      } else {
        objs.push({
          type: 'circle',
          t: curT,
          x: nx, y: ny,
          num: comboNum,
          col: COMBO_COLS[comboGroup],
          midi,
          done: false
        });
        prevX = nx; prevY = ny;
        const gapBeats = hyper ? (comboNum >= 4 ? 0.5 : 0.75) : (comboNum === 4 ? 0.75 : 1.0);
        curT += beat * gapBeats;
      }
    }

    const songEnd = curT + 1.5;

    let t = 0;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let hp = 1.0;
    let c300 = 0, c100 = 0, c50 = 0, cMiss = 0;
    let sliderCleared = false;
    let spinnerCleared = false;
    let finished = false;

    let cursorX = 480, cursorY = 270;
    let pointerDown = false;
    const trail = [];
    const popups = []; // { x, y, text, col, ttl }
    const bursts = []; // { x, y, r, col, ttl }
    const beatWaves = []; // { r, col, life }
    const timingTicks = []; // { err, col, life } — authentic osu! unstable-rate timing meter
    let nextBeatPulse = 0;
    let beatIdx = 0;

    function quadPt(o, u) {
      const iu = 1 - u;
      return {
        x: iu * iu * o.x + 2 * iu * u * o.cx + u * u * o.ex,
        y: iu * iu * o.y + 2 * iu * u * o.cy + u * u * o.ey
      };
    }

    function accuracy() {
      const tot = c300 + c100 + c50 + cMiss;
      if (!tot) return 100;
      return ((c300 * 300 + c100 * 100 + c50 * 50) / (tot * 300)) * 100;
    }

    function gradeLetter(acc) {
      if (acc >= 99.5 && cMiss === 0) return 'SS';
      if (acc >= 92) return 'S';
      if (acc >= 83) return 'A';
      if (acc >= 72) return 'B';
      if (acc >= 60) return 'C';
      return 'D';
    }

    function registerHit(x, y, pts, label, col, midi, signedErr = null) {
      if (signedErr !== null) {
        timingTicks.push({ err: clamp(signedErr / 0.22, -1, 1), col, life: 2.2 });
        if (timingTicks.length > 24) timingTicks.shift();
      }
      if (pts > 0) {
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        if (combo >= 20) g.medal(0);
        const mult = 1 + Math.floor(combo / 10) * 0.5;
        score += Math.round(pts * mult);
        g.score(score);
        hp = Math.min(1, hp + (pts >= 300 ? 0.08 : pts >= 100 ? 0.045 : 0.02));
        if (midi) {
          playNote(g, midi, 0.24, 'triangle', 0.32);
          if (pts >= 300) playNote(g, midi + 12, 0.16, 'sine', 0.12);
        }
        g.burst(x, y, col, pts >= 300 ? 16 : 9);
        g.ring?.(x, y, col, circleR * 1.5);
        bursts.push({ x, y, r: circleR, col, ttl: 0.32 });
      } else {
        combo = 0;
        hp = Math.max(0, hp - 0.14);
        g.fx('hit');
        g.shake(4);
      }
      popups.push({ x, y, text: label, col, ttl: 0.65 });
      if (score >= 18000) g.medal(2);
      if (sliderCleared && spinnerCleared) g.medal(1);
    }

    function attemptHit(hx, hy) {
      if (finished) return;

      // Check active spinner mash for keyboard accessibility
      for (const o of objs) {
        if (o.type === 'spinner' && !o.done && t >= o.t && t <= o.t + o.dur) {
          o.spun += 0.65;
          playNote(g, 72 + Math.min(20, Math.floor(o.spun)), 0.08, 'sine', 0.2);
          g.burst(480 + rand(-40, 40), 270 + rand(-40, 40), '#fde047', 4);
          return;
        }
      }

      // Find earliest hit circle or unstarted slider under cursor
      let target = null;
      for (const o of objs) {
        if (o.done || o.type === 'spinner') continue;
        if (o.type === 'slider' && o.started) continue;
        const dtErr = Math.abs(o.t - t);
        if (dtErr > 0.24) continue;
        if (dist(hx, hy, o.x, o.y) <= circleR * 1.38) {
          target = o;
          break;
        }
      }

      if (!target) return;
      const signedErr = t - target.t;
      const err = Math.abs(signedErr);

      if (target.type === 'circle') {
        target.done = true;
        if (err <= 0.075) {
          c300++;
          registerHit(target.x, target.y, 300, '300', '#38bdf8', target.midi, signedErr);
        } else if (err <= 0.145) {
          c100++;
          registerHit(target.x, target.y, 100, '100', '#4ade80', target.midi, signedErr);
        } else {
          c50++;
          registerHit(target.x, target.y, 50, '50', '#facc15', target.midi, signedErr);
        }
      } else if (target.type === 'slider') {
        target.started = true;
        target.tracking = true;
        timingTicks.push({ err: clamp(signedErr / 0.22, -1, 1), col: '#38bdf8', life: 2.2 });
        playNote(g, target.midi, target.dur * 0.9, 'triangle', 0.3);
        playNote(g, target.midi + 7, target.dur * 0.7, 'sine', 0.11);
        g.burst(target.x, target.y, target.col, 10);
        bursts.push({ x: target.x, y: target.y, r: circleR, col: target.col, ttl: 0.28 });
      }
    }

    function completeMap() {
      if (finished) return;
      finished = true;
      const acc = accuracy();
      const rank = gradeLetter(acc);
      if (acc >= 92 || score >= 18000) g.medal(2);
      if (sliderCleared && spinnerCleared) g.medal(1);
      g.fx('clear');
      g.over(`Beatmap Cleared! Rank ${rank}`, `${acc.toFixed(1)}% Acc · Max Combo ${maxCombo}×`);
    }

    return {
      key(code) {
        if (code === 'KeyZ' || code === 'KeyX' || code === 'Space' || code === 'Enter') {
          attemptHit(cursorX, cursorY);
        }
      },
      pointer(type, x, y) {
        cursorX = clamp(x, 12, 948);
        cursorY = clamp(y, 12, 528);
        if (type === 'down') {
          pointerDown = true;
          attemptHit(cursorX, cursorY);
        } else if (type === 'up') {
          pointerDown = false;
        }
      },
      update(dt) {
        if (finished) return;
        t += dt;

        // Keyboard cursor movement support
        const kdx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
        const kdy = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
        if (kdx || kdy) {
          const sp = 560 / Math.hypot(kdx, kdy);
          cursorX = clamp(cursorX + kdx * sp * dt, 24, 936);
          cursorY = clamp(cursorY + kdy * sp * dt, 24, 516);
        }

        // Cursor trail
        trail.push({ x: cursorX, y: cursorY, life: 0.22 });
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= dt;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }

        // Backing beat bass pulse + expanding visualizer shockwaves
        if (t >= nextBeatPulse) {
          nextBeatPulse += beat;
          const root = bassProg[Math.floor(beatIdx / 4) % bassProg.length];
          playNote(g, root + (beatIdx % 2 ? 12 : 0), beat * 0.55, 'sine', 0.14);
          beatWaves.push({ r: 112, col: beatIdx % 2 ? '#38bdf8' : '#f472b6', life: 0.72 });
          beatIdx++;
        }

        for (let i = beatWaves.length - 1; i >= 0; i--) {
          beatWaves[i].r += dt * 210;
          beatWaves[i].life -= dt;
          if (beatWaves[i].life <= 0) beatWaves.splice(i, 1);
        }
        for (let i = timingTicks.length - 1; i >= 0; i--) {
          timingTicks[i].life -= dt;
          if (timingTicks[i].life <= 0) timingTicks.splice(i, 1);
        }

        // Gentle HP drain
        hp = Math.max(0, hp - dt * (hyper ? 0.028 : 0.018));

        const holding = pointerDown || g.down('KeyZ') || g.down('KeyX') || g.down('Space');

        for (const o of objs) {
          if (o.done) continue;
          if (o.type === 'circle') {
            if (t > o.t + 0.23) {
              o.done = true;
              cMiss++;
              registerHit(o.x, o.y, 0, '✕', '#f87171', 0);
            }
          } else if (o.type === 'slider') {
            if (!o.started && t > o.t + 0.23) {
              o.done = true;
              cMiss++;
              registerHit(o.x, o.y, 0, '✕', '#f87171', 0);
            } else if (o.started) {
              const u = clamp((t - o.t) / o.dur, 0, 1);
              const pt = quadPt(o, u);
              o.trackTotal += dt;
              const inFollow = holding && dist(cursorX, cursorY, pt.x, pt.y) <= circleR * 1.75;
              o.tracking = inFollow;
              if (inFollow) {
                o.trackGood += dt;
                score += Math.round(140 * dt);
                g.score(score);
                hp = Math.min(1, hp + dt * 0.06);
              }
              if (t >= o.t + o.dur) {
                o.done = true;
                const ratio = o.trackTotal > 0 ? o.trackGood / o.trackTotal : 0;
                if (ratio >= 0.65) {
                  c300++;
                  sliderCleared = true;
                  registerHit(o.ex, o.ey, 300, '300', '#38bdf8', o.endMidi);
                } else if (ratio >= 0.35) {
                  c100++;
                  sliderCleared = true;
                  registerHit(o.ex, o.ey, 100, '100', '#4ade80', o.endMidi);
                } else {
                  c50++;
                  registerHit(o.ex, o.ey, 50, '50', '#facc15', o.endMidi);
                }
              }
            }
          } else if (o.type === 'spinner') {
            if (t >= o.t && t <= o.t + o.dur) {
              const ang = Math.atan2(cursorY - 270, cursorX - 480);
              if (o.lastAngle !== null && dist(cursorX, cursorY, 480, 270) > 16) {
                let dAng = ang - o.lastAngle;
                while (dAng > Math.PI) dAng -= TAU;
                while (dAng < -Math.PI) dAng += TAU;
                const revs = Math.abs(dAng) / TAU;
                o.spun += revs * 2.2;
              }
              o.lastAngle = ang;
              if (o.spun >= o.targetSpins) {
                if (!o.cleared) {
                  o.cleared = true;
                  spinnerCleared = true;
                  g.fx('clear');
                  g.popup(480, 175, 'SPINNER CLEAR!', '#fde047');
                  if (sliderCleared && spinnerCleared) g.medal(1);
                }
                const extra = Math.floor(o.spun - o.targetSpins);
                if (extra > o.bonusTicks) {
                  o.bonusTicks = extra;
                  score += 500;
                  g.score(score);
                  g.popup(480, 220, '+500 SPIN!', '#7dd3fc');
                  playNote(g, 84 + Math.min(12, extra * 2), 0.12, 'triangle', 0.28);
                  g.burst(480, 270, '#fde047', 12);
                }
              }
            } else if (t > o.t + o.dur) {
              o.done = true;
              if (o.cleared) {
                c300++;
                registerHit(480, 270, 300, '300', '#38bdf8', 84);
              } else if (o.spun >= o.targetSpins * 0.45) {
                c100++;
                registerHit(480, 270, 100, '100', '#4ade80', 79);
              } else {
                c50++;
                registerHit(480, 270, 50, '50', '#facc15', 72);
              }
            }
          }
        }

        for (let i = popups.length - 1; i >= 0; i--) {
          popups[i].ttl -= dt;
          if (popups[i].ttl <= 0) popups.splice(i, 1);
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          bursts[i].ttl -= dt;
          if (bursts[i].ttl <= 0) bursts.splice(i, 1);
        }

        if (hp <= 0) {
          finished = true;
          g.over('Rhythm Lost', `Max Combo ${maxCombo}× · ${accuracy().toFixed(1)}% Acc`);
          return;
        }
        if (t >= songEnd) completeMap();
      },
      draw() {
        const beatPhase = (t / beat) % 1;
        const pulse = Math.pow(1 - beatPhase, 3);

        // Deep rhythmic backdrop
        const bg = c.createRadialGradient(480, 270, 30, 480, 270, 560);
        bg.addColorStop(0, '#1a123d');
        bg.addColorStop(0.65, '#0d0c22');
        bg.addColorStop(1, '#060712');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // Subtle geometric background grid
        c.strokeStyle = 'rgba(148,163,184,0.06)';
        c.lineWidth = 1;
        for (let x = 40; x < 960; x += 64) {
          c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke();
        }
        for (let y = 40; y < 540; y += 64) {
          c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke();
        }

        // Combo-charged ambient stage spotlight + expanding beat pulse waves
        if (combo >= 10) {
          drawGlow(c, 480, 270, 240 + pulse * 40, combo >= 25 ? '#facc15' : '#38bdf8', 0.14 + pulse * 0.08);
        }
        for (const bw of beatWaves) {
          c.save();
          c.globalAlpha = clamp(bw.life / 0.72, 0, 1) * 0.28;
          c.beginPath(); c.arc(480, 270, bw.r, 0, TAU);
          c.strokeStyle = bw.col; c.lineWidth = 2.5; c.stroke();
          c.restore();
        }

        // Central radial audio spectrum visualizer pulsing to BPM
        c.save();
        c.translate(480, 270);
        const bars = 40;
        const baseR = 115 + pulse * 15;
        for (let i = 0; i < bars; i++) {
          const ang = (i / bars) * TAU + t * 0.25;
          const amp = 14 + Math.abs(Math.sin(i * 1.7 + t * 6.5)) * 32 * (0.45 + pulse * 0.8);
          c.strokeStyle = i % 2 ? 'rgba(56,189,248,0.26)' : 'rgba(244,114,182,0.26)';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(Math.cos(ang) * baseR, Math.sin(ang) * baseR);
          c.lineTo(Math.cos(ang) * (baseR + amp), Math.sin(ang) * (baseR + amp));
          c.stroke();
        }
        c.restore();

        // Collect visible hit objects
        const visible = [];
        for (const o of objs) {
          if (o.done) continue;
          const endT = o.type === 'circle' ? o.t + 0.22 : o.t + o.dur;
          if (t >= o.t - approachTime && t <= endT) visible.push(o);
        }

        // Follow-point dotted trails between consecutive visible circles/sliders
        for (let i = 0; i < visible.length - 1; i++) {
          const a = visible[i], b = visible[i + 1];
          if (a.type === 'spinner' || b.type === 'spinner') continue;
          if (b.num <= 1) continue;
          const ax = a.type === 'slider' ? a.ex : a.x;
          const ay = a.type === 'slider' ? a.ey : a.y;
          const d = dist(ax, ay, b.x, b.y);
          const steps = Math.max(3, Math.floor(d / 28));
          for (let s = 1; s < steps; s++) {
            const u = s / steps;
            const px = lerp(ax, b.x, u);
            const py = lerp(ay, b.y, u);
            c.fillStyle = 'rgba(255,255,255,0.34)';
            c.beginPath(); c.arc(px, py, 3, 0, TAU); c.fill();
          }
        }

        // Draw hit objects back-to-front so earliest object is on top!
        for (let i = visible.length - 1; i >= 0; i--) {
          const o = visible[i];

          if (o.type === 'spinner') {
            const prog = clamp((t - o.t) / o.dur, 0, 1);
            const fill = clamp(o.spun / o.targetSpins, 0, 1);
            const fade = t < o.t ? clamp(1 - (o.t - t) / approachTime, 0, 1) : 1;
            c.save();
            c.globalAlpha = fade;
            // Outer shrinking ring
            const outerR = lerp(190, 48, prog);
            drawGlow(c, 480, 270, 195, o.cleared ? '#fde047' : '#38bdf8', 0.22 + fill * 0.25);
            c.beginPath(); c.arc(480, 270, outerR, 0, TAU);
            c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
            // Spinning multi-spoke wheel
            c.save();
            c.translate(480, 270);
            c.rotate(o.spun * 2.4 + t * 2);
            for (let k = 0; k < 8; k++) {
              c.rotate(TAU / 8);
              c.strokeStyle = k % 2 ? '#38bdf8' : '#f472b6';
              c.lineWidth = 5;
              c.beginPath(); c.moveTo(22, 0); c.lineTo(105 + fill * 35, 0); c.stroke();
            }
            c.restore();
            // Progress arc
            c.beginPath();
            c.arc(480, 270, 128, -Math.PI / 2, -Math.PI / 2 + fill * TAU);
            c.strokeStyle = o.cleared ? '#fde047' : '#34d399';
            c.lineWidth = 10;
            c.stroke();
            c.beginPath(); c.arc(480, 270, 26, 0, TAU);
            c.fillStyle = '#0f172a'; c.fill();
            c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
            txt(c, o.cleared ? 'CLEAR!' : 'SPIN!', 480, 271, 14, o.cleared ? '#fde047' : '#ffffff', 'center', 900);
            txt(c, 'CIRCLE MOUSE OR MASH Z/X', 480, 434, 15, '#e2e8f0', 'center', 700);
            c.restore();
            continue;
          }

          const rem = o.t - t;
          const alpha = clamp(1 - Math.max(0, rem - approachTime * 0.72) / (approachTime * 0.28), 0, 1);
          c.save();
          c.globalAlpha = alpha;

          if (o.type === 'slider') {
            // Draw glowing curved slider track
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(o.x, o.y);
            c.quadraticCurveTo(o.cx, o.cy, o.ex, o.ey);
            c.strokeStyle = '#ffffff';
            c.lineWidth = circleR * 2 + 5;
            c.stroke();

            c.beginPath();
            c.moveTo(o.x, o.y);
            c.quadraticCurveTo(o.cx, o.cy, o.ex, o.ey);
            c.strokeStyle = '#111827';
            c.lineWidth = circleR * 2 - 4;
            c.stroke();

            c.beginPath();
            c.moveTo(o.x, o.y);
            c.quadraticCurveTo(o.cx, o.cy, o.ex, o.ey);
            c.strokeStyle = o.col + '55';
            c.lineWidth = circleR * 1.45;
            c.stroke();

            // Tick dots along track
            for (const u of [0.25, 0.5, 0.75]) {
              const tp = quadPt(o, u);
              c.fillStyle = '#ffffff';
              c.beginPath(); c.arc(tp.x, tp.y, 4, 0, TAU); c.fill();
            }

            // End cap circle
            c.beginPath(); c.arc(o.ex, o.ey, circleR * 0.85, 0, TAU);
            c.fillStyle = o.col + '88'; c.fill();
            c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();

            // Start circle if not yet started
            if (!o.started) {
              drawHitCircle(o.x, o.y, o.col, o.num, rem);
            } else {
              // Moving Slider Ball & Follow Halo
              const u = clamp((t - o.t) / o.dur, 0, 1);
              const pt = quadPt(o, u);
              if (o.tracking) {
                c.beginPath(); c.arc(pt.x, pt.y, circleR * 1.65, 0, TAU);
                c.strokeStyle = '#fde047'; c.lineWidth = 3; c.stroke();
                drawGlow(c, pt.x, pt.y, circleR * 1.8, o.col, 0.45);
              }
              c.beginPath(); c.arc(pt.x, pt.y, circleR * 0.92, 0, TAU);
              c.fillStyle = o.col; c.fill();
              c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
              c.beginPath(); c.arc(pt.x, pt.y, circleR * 0.36, 0, TAU);
              c.fillStyle = '#ffffff'; c.fill();
            }
          } else {
            drawHitCircle(o.x, o.y, o.col, o.num, rem);
          }

          c.restore();
        }

        function drawHitCircle(x, y, col, num, rem) {
          drawGlow(c, x, y, circleR * 1.45, col, 0.35);
          // Main glowing circle body
          const cg = c.createRadialGradient(x - 10, y - 10, 4, x, y, circleR);
          cg.addColorStop(0, '#ffffff');
          cg.addColorStop(0.28, col);
          cg.addColorStop(1, '#0f172a');
          c.beginPath(); c.arc(x, y, circleR, 0, TAU);
          c.fillStyle = cg; c.fill();
          c.lineWidth = 4.2;
          c.strokeStyle = '#ffffff';
          c.stroke();
          // Number inside
          txt(c, String(num), x, y + 2, 24, '#ffffff', 'center', 900);
          // Shrinking white Approach Ring!
          if (rem > -0.05) {
            const frac = clamp(rem / approachTime, 0, 1);
            const ar = circleR * (1 + frac * 1.85);
            c.beginPath(); c.arc(x, y, ar, 0, TAU);
            c.strokeStyle = frac < 0.14 ? '#fde047' : 'rgba(255,255,255,0.92)';
            c.lineWidth = 3.2;
            c.stroke();
          }
        }

        // Hit burst rings
        for (const b of bursts) {
          const u = 1 - b.ttl / 0.32;
          c.save();
          c.globalAlpha = clamp(b.ttl / 0.32, 0, 1);
          c.beginPath(); c.arc(b.x, b.y, b.r + u * 36, 0, TAU);
          c.strokeStyle = b.col; c.lineWidth = 4 * (1 - u); c.stroke();
          c.restore();
        }

        // 300 / 100 / 50 / X Judgement popups
        for (const p of popups) {
          const u = 1 - p.ttl / 0.65;
          c.save();
          c.globalAlpha = clamp(p.ttl * 2.2, 0, 1);
          const sc = 1 + Math.sin(Math.min(1, u * 4) * Math.PI) * 0.25;
          c.translate(p.x, p.y - u * 18);
          c.scale(sc, sc);
          txt(c, p.text, 0, 0, 28, p.col, 'center', 900);
          c.restore();
        }

        // Glowing osu! Cursor Trail & Orb
        for (let i = 0; i < trail.length; i++) {
          const tr = trail[i];
          const a = clamp(tr.life / 0.22, 0, 1);
          c.fillStyle = `rgba(244,114,182,${a * 0.55})`;
          c.beginPath(); c.arc(tr.x, tr.y, 11 * a, 0, TAU); c.fill();
        }
        drawGlow(c, cursorX, cursorY, 24, '#38bdf8', 0.65);
        c.beginPath(); c.arc(cursorX, cursorY, 11, 0, TAU);
        c.fillStyle = '#ffffff'; c.fill();
        c.strokeStyle = '#f472b6'; c.lineWidth = 3; c.stroke();

        // HUD Overlay
        // Top-left HP Bar & Progress
        hud.panel(18, 14, 248, 46, 12);
        txt(c, 'HP', 38, 37, 13, '#f472b6', 'center', 900);
        hud.bar(58, 28, 194, 18, hp, hp < 0.3 ? '#ef4444' : '#38bdf8');

        // Top-right Accuracy & Live Grade
        const acc = accuracy();
        const rank = gradeLetter(acc);
        const rankCol = rank === 'SS' || rank === 'S' ? '#fde047' : rank === 'A' ? '#4ade80' : rank === 'B' ? '#38bdf8' : '#f472b6';
        hud.panel(716, 14, 226, 52, 12);
        txt(c, acc.toFixed(1) + '%', 782, 33, 18, '#f8fafc', 'center', 800);
        txt(c, 'ACCURACY', 782, 52, 10, '#94a3b8', 'center', 700);
        rr(c, 882, 20, 48, 40, 10, 'rgba(15,23,42,0.9)', rankCol, 2);
        txt(c, rank, 906, 41, 22, rankCol, 'center', 900);

        // Progress bar centered top
        hud.bar(310, 22, 340, 8, clamp(t / songEnd, 0, 1), '#f472b6');

        // Bottom-left Combo Flame Badge
        hud.panel(18, 464, 146, 58, 14, 'rgba(10,15,25,0.86)', combo >= 15 ? '#fde047' : 'rgba(255,255,255,0.16)');
        if (combo >= 15) drawGlow(c, 91, 493, 56, '#facc15', 0.25);
        txt(c, combo + '×', 91, 487, 28, combo >= 15 ? '#fde047' : '#ffffff', 'center', 900);
        txt(c, 'COMBO', 91, 510, 10, '#94a3b8', 'center', 800);

        // Authentic osu! Hit-Error Timing Meter Bar (Early <-> Perfect <-> Late)
        const mx = 480, my = 514, mw = 240;
        rr(c, mx - mw / 2, my - 5, mw, 10, 5, 'rgba(15,23,42,0.86)');
        c.fillStyle = 'rgba(250,204,21,0.45)'; c.fillRect(mx - mw * 0.45, my - 3, mw * 0.9, 6);
        c.fillStyle = 'rgba(74,222,128,0.65)'; c.fillRect(mx - mw * 0.28, my - 3, mw * 0.56, 6);
        c.fillStyle = 'rgba(56,189,248,0.88)'; c.fillRect(mx - mw * 0.14, my - 3, mw * 0.28, 6);
        c.fillStyle = '#ffffff'; c.fillRect(mx - 1, my - 9, 2, 18);
        for (const tk of timingTicks) {
          c.save();
          c.globalAlpha = clamp(tk.life / 2.2, 0, 1);
          c.fillStyle = tk.col;
          c.fillRect(mx + tk.err * (mw * 0.46) - 1.5, my - 8, 3, 16);
          c.restore();
        }
        txt(c, 'EARLY', mx - mw / 2 - 26, my, 9, '#94a3b8', 'center', 700);
        txt(c, 'LATE', mx + mw / 2 + 24, my, 9, '#94a3b8', 'center', 700);
      }
    };
  }

  registerGame({
    id: 'osu',
    title: 'Beat Circles',
    cat: 'Arcade',
    counterpart: 'osu!',
    create: createOsu,
    description: 'Click numbered glowing hit circles right as their white approach rings close in, trace curved sliders and spin bonus wheels.',
    guide: 'Mouse|Aim & click,Z X|Tap at cursor,Space|Tap / spin,Arrows / WASD|Move cursor',
    modes: ['Pulse Beatmap', 'Hyper Stream'],
    modeDetails: [
      '122 BPM synthpop beatmap with smooth arcs, curved sliders and two bonus spinners.',
      '144 BPM faster streams with smaller circles and tighter approach timing.'
    ],
    mastery: [
      'Click right as the shrinking white ring touches the circle border for 300 points, and hold through curved sliders.',
      'Build a 20× combo streak',
      'Complete both a curved Slider and a Bonus Spinner',
      'Finish the beatmap with S Rank (92%+ accuracy) or 18,000+ points'
    ],
    playTips: 'Follow the white dotted trail between numbered circles. Hovering with the mouse and tapping Z/X lets you chain fast streams smoothly!',
    aliases: 'osu rhythm click circles beatmap approach ring slider spinner music accuracy',
    soundBank: 8,
    controller: ['Space', 'KeyZ', 'KeyX'],
    cover(h) {
      const { c, path, line, ell, dot, grad, sky, glow, sparkle, stars, float, txt } = h;
      sky('#0c0824', '#1d124a', '#0a0b1d');
      stars(45, 620, 320);
      // Equalizer ring in center
      c.strokeStyle = 'rgba(244,114,182,0.22)';
      c.lineWidth = 4;
      c.beginPath(); c.arc(300, 160, 118, 0, TAU); c.stroke();
      // Curved slider track
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(140, 232); c.quadraticCurveTo(240, 290, 345, 224);
      c.strokeStyle = '#ffffff'; c.lineWidth = 54; c.stroke();
      c.beginPath(); c.moveTo(140, 232); c.quadraticCurveTo(240, 290, 345, 224);
      c.strokeStyle = '#14172b'; c.lineWidth = 44; c.stroke();
      c.beginPath(); c.moveTo(140, 232); c.quadraticCurveTo(240, 290, 345, 224);
      c.strokeStyle = 'rgba(244,114,182,0.45)'; c.lineWidth = 34; c.stroke();
      // Follow dots between circles
      for (const [dx, dy] of [[254, 108], [286, 116], [318, 124], [350, 132], [435, 168], [458, 190]]) {
        dot(dx, dy, 4, 'rgba(255,255,255,0.6)');
      }
      // Numbered hit circles
      const circles = [
        [195, 96, 38, '#38bdf8', '1', true],
        [395, 144, 38, '#f472b6', '2', false],
        [484, 226, 36, '#facc15', '3', false]
      ];
      for (const [cx, cy, r, col, num, ring] of circles) {
        glow(cx, cy, r * 1.7, col + '88');
        dot(cx, cy, r, col);
        c.beginPath(); c.arc(cx, cy, r, 0, TAU);
        c.strokeStyle = '#ffffff'; c.lineWidth = 4.5; c.stroke();
        txt(c, num, cx, cy + 2, 28, '#ffffff', 'center', 900);
        if (ring) {
          c.beginPath(); c.arc(cx, cy, r + 24 + float * 5, 0, TAU);
          c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.stroke();
        }
      }
      // Cursor trail swooping in
      path([92, 165, 142, 130, 184, 104], '#f472b6', 5);
      glow(184, 104, 22, '#38bdf8cc');
      dot(184, 104, 9, '#ffffff');
      sparkle(345, 224, 13, '#fde047');
      sparkle(484, 180, 10, '#ffffff');
    }
  });

  // =========================================================================
  // GAME 3: piano — Ivory Tiles (Piano Tiles)
  // =========================================================================
  function createPiano(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const endless = g.mode === 1;

    const BOARD_X = 240;
    const BOARD_W = 480;
    const COL_W = 120;
    const TILE_H = 132;
    const KEY_Y = 472;
    const KEYS_LABEL = ['D', 'F', 'J', 'K'];
    const COL_CODES = [
      ['KeyD', 'Digit1', 'ArrowLeft'],
      ['KeyF', 'Digit2', 'ArrowDown'],
      ['KeyJ', 'Digit3', 'ArrowUp'],
      ['KeyK', 'Digit4', 'ArrowRight']
    ];

    // Authentic beloved classical melodies (exact MIDI sequences + harmonic bass roots)
    const SONGS = [
      {
        name: 'Für Elise — Beethoven',
        bass: [45, 40, 48, 43],
        notes: [
          76, 75, 76, 75, 76, 71, 74, 72, 69,
          60, 64, 69, 71, 64, 68, 71, 72,
          64, 76, 75, 76, 75, 76, 71, 74, 72, 69,
          60, 64, 69, 71, 64, 72, 71, 69
        ]
      },
      {
        name: 'Ode to Joy — Beethoven',
        bass: [48, 43, 45, 41],
        notes: [
          76, 76, 77, 79, 79, 77, 76, 74,
          72, 72, 74, 76, 76, 74, 74,
          76, 76, 77, 79, 79, 77, 76, 74,
          72, 72, 74, 76, 74, 72, 72
        ]
      },
      {
        name: 'Canon in D — Pachelbel',
        bass: [50, 45, 47, 42, 43, 38, 43, 45],
        notes: [
          78, 76, 74, 73, 71, 69, 71, 73,
          74, 73, 71, 69, 67, 66, 67, 64,
          62, 66, 69, 67, 66, 62, 66, 64,
          62, 59, 62, 69, 67, 71, 69, 67
        ]
      },
      {
        name: 'Mozart Variations',
        bass: [48, 41, 48, 43],
        notes: [
          72, 72, 79, 79, 81, 81, 79,
          77, 77, 76, 76, 74, 74, 72,
          79, 79, 77, 77, 76, 76, 74,
          79, 79, 77, 77, 76, 76, 74,
          72, 72, 79, 79, 81, 81, 79,
          77, 77, 76, 76, 74, 74, 72
        ]
      },
      {
        name: 'Hall of the Mountain King — Grieg',
        bass: [47, 42, 47, 40],
        notes: [
          59, 61, 62, 64, 66, 62, 66,
          65, 61, 65, 64, 60, 64,
          59, 61, 62, 64, 66, 62, 66,
          71, 69, 66, 62, 66, 69,
          71, 73, 74, 76, 78, 74, 78
        ]
      }
    ];

    // Queue generator
    let songIdx = endless ? Math.floor(gameRoll() * SONGS.length) : 0;
    let noteIdx = 0;
    let lastCol = -1;
    let spawnedCount = 0;
    let completedSongs = 0;

    const tiles = [];
    let topEdgeY = KEY_Y - TILE_H; // bottom of tile 0 sits nicely above keys!

    function spawnNextTile() {
      const song = SONGS[songIdx];
      const midi = song.notes[noteIdx];
      const bass = song.bass[Math.floor(noteIdx / 4) % song.bass.length];

      // Pick column that tracks pitch direction naturally without repeating same col endlessly
      let col;
      if (spawnedCount === 0) {
        col = 1; // Nice reachable start column
      } else {
        const candidates = [0, 1, 2, 3].filter(k => k !== lastCol);
        col = candidates[Math.floor(gameRoll() * candidates.length)];
      }
      lastCol = col;

      const isGold = spawnedCount > 0 && spawnedCount % 14 === 0;
      const isLong = spawnedCount > 4 && (noteIdx === song.notes.length - 1 || (spawnedCount % 9 === 0));
      const h = isLong ? Math.round(TILE_H * 1.45) : TILE_H;

      const y = tiles.length === 0 ? topEdgeY : tiles[tiles.length - 1].y - h;
      tiles.push({
        id: spawnedCount,
        col,
        y,
        h,
        midi,
        bass,
        songName: song.name,
        isStart: spawnedCount === 0,
        isGold,
        isLong,
        hit: false,
        fade: 1,
        missed: false
      });

      spawnedCount++;
      noteIdx++;
      if (noteIdx >= song.notes.length) {
        noteIdx = 0;
        songIdx = (songIdx + 1) % SONGS.length;
      }
    }

    for (let i = 0; i < 10; i++) spawnNextTile();

    let started = false;
    let speed = endless ? 350 : 255;
    let score = 0;
    let tilesHit = 0;
    let combo = 0;
    let maxCombo = 0;
    let currentSongName = SONGS[0].name;
    let songBannerTimer = 2.6;
    let t = 0;

    let failState = null; // { timer, reason, wrongCol, wrongY }
    const keyFlash = [0, 0, 0, 0];
    const floatNotes = []; // { x, y, vx, vy, ch, col, life }
    const hitRipples = []; // { x, y, r, col, life }
    let hitPulse = 0;

    function nextTargetTile() {
      for (const tile of tiles) {
        if (!tile.hit) return tile;
      }
      return null;
    }

    function playPianoHarmony(midi, bass, isGold) {
      // Concert grand 3-partial voicing: rich fundamental + warm octave + gentle 5th resonance
      playNote(g, midi, 0.38, 'triangle', 0.36);
      playNote(g, midi + 12, 0.18, 'sine', 0.11);
      if (bass) {
        if (tilesHit % 4 === 0) playChord(g, [bass, bass + 7, bass + 12], 0.52, 'sine', 0.15);
        else if (tilesHit % 2 === 0) playNote(g, bass + 7, 0.28, 'sine', 0.09);
      }
      if (isGold) {
        playChord(g, [midi, midi + 4, midi + 7, midi + 12], 0.48, 'triangle', 0.26);
      }
    }

    function triggerFail(reason, wrongCol = -1, wrongY = 360) {
      if (failState) return;
      failState = { timer: 0.58, reason, wrongCol, wrongY };
      g.fx('hit');
      g.shake(7);
      playChord(g, [42, 43, 49], 0.45, 'sawtooth', 0.22);
    }

    function hitColumn(col, clickY = 360) {
      if (failState || col < 0 || col > 3) return;
      const target = nextTargetTile();
      if (!target) return;

      // Before game starts, only hitting the START tile begins scrolling (no accidental death)
      if (!started) {
        if (col !== target.col) {
          g.popup(BOARD_X + target.col * COL_W + COL_W / 2, target.y + target.h / 2, 'TAP START!', '#fde047');
          g.fx('tap');
          return;
        }
        started = true;
      }

      if (col === target.col) {
        target.hit = true;
        keyFlash[col] = 1;
        hitPulse = 1;
        tilesHit++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;

        const pts = (target.isGold ? 30 : 15) + Math.min(25, Math.floor(combo / 8) * 3);
        score += pts;
        g.score(score);

        // Smooth classical melody progression & speed acceleration
        if (target.songName !== currentSongName) {
          currentSongName = target.songName;
          songBannerTimer = 2.6;
          completedSongs++;
          g.popup(480, 120, '♪ ' + currentSongName, '#fde047');
          g.fx('clear');
        }

        const baseSpeed = endless ? 350 : 255;
        const accel = endless ? 2.4 : 1.55;
        speed = Math.min(endless ? 760 : 620, baseSpeed + tilesHit * accel);

        playPianoHarmony(target.midi, target.bass, target.isGold);

        const tx = BOARD_X + col * COL_W + COL_W / 2;
        const ty = clamp(target.y + target.h * 0.5, 90, 440);
        g.burst(tx, ty, target.isGold ? '#fde047' : '#38bdf8', target.isGold ? 18 : 9);
        hitRipples.push({ x: tx, y: KEY_Y - 12, r: 18, col: target.isGold ? '#fde047' : '#38bdf8', life: 0.42 });
        if (target.isGold) g.popup(tx, ty - 24, '★ +' + pts, '#fde047');

        floatNotes.push({
          x: tx + rand(-24, 24),
          y: ty - 10,
          vx: rand(-22, 22),
          vy: -78 - rand(0, 35),
          ch: gameRoll() < 0.5 ? '♪' : '♫',
          col: target.isGold ? '#fde047' : '#7dd3fc',
          life: 0.9
        });

        // Medals
        if (tilesHit >= 35) g.medal(0);
        if (tilesHit >= 100) g.medal(1);
        if (tilesHit >= 200) g.medal(2);

        // Keep pipeline full above viewport
        while (tiles.length < 12) spawnNextTile();
      } else {
        // Tapped a white tile!
        triggerFail('Tapped a white tile!', col, clamp(clickY, 90, KEY_Y - 60));
      }
    }

    return {
      key(code) {
        if (code === 'Space' && !started) {
          const target = nextTargetTile();
          if (target) hitColumn(target.col);
          return;
        }
        for (let col = 0; col < 4; col++) {
          if (COL_CODES[col].includes(code)) {
            hitColumn(col);
            return;
          }
        }
      },
      pointer(type, x, y) {
        if (type !== 'down') return;
        if (x >= BOARD_X && x <= BOARD_X + BOARD_W) {
          const col = clamp(Math.floor((x - BOARD_X) / COL_W), 0, 3);
          hitColumn(col, y);
        }
      },
      update(dt) {
        t += dt;
        if (songBannerTimer > 0) songBannerTimer -= dt;
        hitPulse = Math.max(0, hitPulse - dt * 3.2);
        for (let i = 0; i < 4; i++) keyFlash[i] = Math.max(0, keyFlash[i] - dt * 5.5);

        for (let i = hitRipples.length - 1; i >= 0; i--) {
          hitRipples[i].r += dt * 195;
          hitRipples[i].life -= dt;
          if (hitRipples[i].life <= 0) hitRipples.splice(i, 1);
        }
        for (let i = floatNotes.length - 1; i >= 0; i--) {
          const fn = floatNotes[i];
          fn.x += fn.vx * dt;
          fn.y += fn.vy * dt;
          fn.life -= dt;
          if (fn.life <= 0) floatNotes.splice(i, 1);
        }

        if (failState) {
          failState.timer -= dt;
          if (failState.timer <= 0) {
            g.over('Encore Halted', `${failState.reason} · ${tilesHit} tiles played`);
          }
          return;
        }

        if (started) {
          for (const tile of tiles) {
            tile.y += speed * dt;
            if (tile.hit) tile.fade = Math.max(0, tile.fade - dt * 5.2);
            if (!tile.hit && tile.y > KEY_Y + 8) {
              tile.missed = true;
              triggerFail('Missed a black tile!', tile.col, KEY_Y - 66);
              return;
            }
          }
          // Prune scrolled-out hit tiles
          while (tiles.length && tiles[0].y > 580) tiles.shift();
          while (tiles.length < 12) spawnNextTile();
        }
      },
      draw() {
        // Concert Hall Warm Velvet & Obsidian Backdrop
        const bg = c.createRadialGradient(480, 180, 40, 480, 270, 560);
        bg.addColorStop(0, combo >= 20 ? '#2b1b4a' : '#1e1635');
        bg.addColorStop(0.6, '#0f0c1d');
        bg.addColorStop(1, '#07060f');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // Warm Concert Hall Spotlights pulsing gently with each played note!
        const spAlpha = 0.055 + hitPulse * 0.065;
        c.fillStyle = `rgba(250,204,21,${spAlpha})`;
        c.beginPath(); c.moveTo(480, -20); c.lineTo(110, 540); c.lineTo(850, 540); c.closePath(); c.fill();
        c.fillStyle = `rgba(56,189,248,${0.03 + hitPulse * 0.045})`;
        c.beginPath(); c.moveTo(120, -10); c.lineTo(-40, 540); c.lineTo(310, 540); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(840, -10); c.lineTo(650, 540); c.lineTo(1000, 540); c.closePath(); c.fill();

        // Ambient decorative stave lines + live reactive golden soundwave ribbons in auditorium wings!
        c.strokeStyle = 'rgba(250,204,21,0.12)';
        c.lineWidth = 1;
        for (let s = 0; s < 5; s++) {
          const sy = 216 + s * 16;
          c.beginPath(); c.moveTo(20, sy); c.lineTo(212, sy); c.stroke();
          c.beginPath(); c.moveTo(748, sy); c.lineTo(940, sy); c.stroke();
        }
        const waveAmp = 8 + hitPulse * 24;
        c.strokeStyle = combo >= 20 ? 'rgba(250,204,21,0.52)' : 'rgba(125,211,252,0.42)';
        c.lineWidth = 2.2;
        for (const [x0, x1] of [[24, 208], [752, 936]]) {
          c.beginPath();
          for (let x = x0; x <= x1; x += 6) {
            const u = (x - x0) / (x1 - x0);
            const env = Math.sin(u * Math.PI);
            const wy = 248 + Math.sin(u * 14 + t * 8) * waveAmp * env;
            if (x === x0) c.moveTo(x, wy); else c.lineTo(x, wy);
          }
          c.stroke();
        }

        // Virtuoso golden halo around ebony frame on high combos
        if (combo >= 20 || hitPulse > 0.1) {
          drawGlow(c, 480, 270, 310, '#facc15', (combo >= 20 ? 0.12 : 0) + hitPulse * 0.08);
        }

        // Polished Ebony & Gold Frame around the 4-lane Ivory Cascade
        rr(c, BOARD_X - 14, 0, BOARD_W + 28, 540, 0, '#120e1c', combo >= 20 ? '#fde047' : '#d4a338', 3.2);

        // Gleaming Ivory Background
        const ivGrad = c.createLinearGradient(BOARD_X, 0, BOARD_X + BOARD_W, 0);
        ivGrad.addColorStop(0, '#f8fafc');
        ivGrad.addColorStop(0.5, '#ffffff');
        ivGrad.addColorStop(1, '#f1f5f9');
        c.fillStyle = ivGrad;
        c.fillRect(BOARD_X, 0, BOARD_W, KEY_Y);

        // Expanding golden/cyan acoustic ripples from struck piano keys
        for (const rp of hitRipples) {
          c.save();
          c.globalAlpha = clamp(rp.life / 0.42, 0, 1) * 0.45;
          c.beginPath(); c.arc(rp.x, rp.y, rp.r, Math.PI, TAU);
          c.strokeStyle = rp.col; c.lineWidth = 3; c.stroke();
          c.restore();
        }

        // Subtle column key-press highlight & lane dividers
        for (let col = 0; col < 4; col++) {
          const cx = BOARD_X + col * COL_W;
          if (keyFlash[col] > 0.02) {
            const kg = c.createLinearGradient(0, KEY_Y, 0, KEY_Y - 220);
            kg.addColorStop(0, `rgba(56,189,248,${keyFlash[col] * 0.34})`);
            kg.addColorStop(1, 'rgba(56,189,248,0)');
            c.fillStyle = kg;
            c.fillRect(cx, KEY_Y - 220, COL_W, 220);
          }
          if (col > 0) {
            c.strokeStyle = 'rgba(15,23,42,0.13)';
            c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, KEY_Y); c.stroke();
          }
        }

        // Subtle horizontal strike zone guide
        c.strokeStyle = 'rgba(212,163,56,0.35)';
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(BOARD_X, KEY_Y - 76); c.lineTo(BOARD_X + BOARD_W, KEY_Y - 76); c.stroke();

        // Draw Falling Obsidian / Gold Tiles
        c.save();
        c.beginPath();
        c.rect(BOARD_X, 0, BOARD_W, KEY_Y + 4);
        c.clip();

        for (const tile of tiles) {
          if (tile.y + tile.h < -10 || tile.y > KEY_Y + 20) continue;
          const tx = BOARD_X + tile.col * COL_W + 4;
          const tw = COL_W - 8;
          const ty = tile.y + 2;
          const th = tile.h - 4;

          if (tile.hit) {
            if (tile.fade > 0.01) {
              c.save();
              c.globalAlpha = tile.fade;
              rr(c, tx, ty, tw, th, 8, tile.isGold ? '#fde047' : '#38bdf8');
              c.restore();
            }
            continue;
          }

          if (tile.missed) {
            rr(c, tx, ty, tw, th, 8, '#ef4444', '#ffffff', 2.5);
            continue;
          }

          // Glossy Tile Fill
          const tg = c.createLinearGradient(tx, ty, tx + tw, ty + th);
          if (tile.isGold) {
            tg.addColorStop(0, '#fef08a');
            tg.addColorStop(0.5, '#f59e0b');
            tg.addColorStop(1, '#b45309');
          } else {
            tg.addColorStop(0, '#1e293b');
            tg.addColorStop(0.35, '#0f172a');
            tg.addColorStop(1, '#020617');
          }
          rr(c, tx, ty, tw, th, 8, tg, tile.isStart ? '#facc15' : tile.isGold ? '#ffffff' : '#334155', tile.isStart ? 3 : 1.5);

          // Top glassy sheen
          rr(c, tx + 6, ty + 6, tw - 12, Math.min(24, th * 0.22), 5, 'rgba(255,255,255,0.14)');

          if (tile.isLong && !tile.isStart) {
            // Shimmering center ribbon for long notes
            rr(c, tx + tw / 2 - 4, ty + 20, 8, th - 40, 4, tile.isGold ? '#ffffff' : '#38bdf8');
            c.beginPath(); c.arc(tx + tw / 2, ty + th - 20, 8, 0, TAU);
            c.fillStyle = tile.isGold ? '#ffffff' : '#7dd3fc'; c.fill();
          }

          if (tile.isStart) {
            const pulse = 0.85 + Math.sin(t * 6) * 0.15;
            c.save();
            c.globalAlpha = pulse;
            txt(c, 'START', tx + tw / 2, ty + th / 2 - 4, 22, '#fde047', 'center', 900);
            txt(c, 'TAP OR ' + KEYS_LABEL[tile.col], tx + tw / 2, ty + th / 2 + 20, 12, '#e2e8f0', 'center', 700);
            c.restore();
          } else if (tile.isGold) {
            drawStar(c, tx + tw / 2, ty + th / 2, 18, '#ffffff', '#b45309', t * 2);
          }
        }

        // Flash red box on white-tile misclick
        if (failState && failState.wrongCol >= 0) {
          const wx = BOARD_X + failState.wrongCol * COL_W + 4;
          rr(c, wx, failState.wrongY - 40, COL_W - 8, 80, 8, 'rgba(239,68,68,0.85)', '#ffffff', 3);
          txt(c, '✕', wx + (COL_W - 8) / 2, failState.wrongY, 32, '#ffffff', 'center', 900);
        }

        c.restore();

        // Bottom Concert Grand Piano Key Strip
        c.fillStyle = '#0f172a';
        c.fillRect(BOARD_X, KEY_Y, BOARD_W, 540 - KEY_Y);
        for (let col = 0; col < 4; col++) {
          const kx = BOARD_X + col * COL_W + 3;
          const lit = keyFlash[col] > 0.1;
          const kg = c.createLinearGradient(0, KEY_Y, 0, 536);
          kg.addColorStop(0, lit ? '#bae6fd' : '#ffffff');
          kg.addColorStop(1, lit ? '#38bdf8' : '#cbd5e1');
          rr(c, kx, KEY_Y + 2, COL_W - 6, 62, 6, kg, '#64748b', 1.4);
          txt(c, KEYS_LABEL[col], kx + (COL_W - 6) / 2, KEY_Y + 34, 20, '#0f172a', 'center', 900);
        }
        // Decorative upper piano sharps dividers
        for (let i = 1; i < 4; i++) {
          rr(c, BOARD_X + i * COL_W - 10, KEY_Y, 20, 26, 3, '#020617', '#334155', 1);
        }

        // Floating musical notes
        for (const fn of floatNotes) {
          c.save();
          c.globalAlpha = clamp(fn.life * 1.4, 0, 1);
          txt(c, fn.ch, fn.x, fn.y, 26, fn.col, 'center', 800);
          c.restore();
        }

        // Left & Right Concert HUD Cards
        hud.panel(22, 28, 190, 152, 14, 'rgba(12,10,24,0.88)', 'rgba(212,163,56,0.45)');
        txt(c, 'NOW PLAYING', 117, 52, 11, '#facc15', 'center', 800);
        const parts = currentSongName.split(' — ');
        txt(c, parts[0], 117, 82, 15, '#ffffff', 'center', 800);
        txt(c, parts[1] || 'Classical', 117, 104, 12, '#94a3b8', 'center', 600);
        txt(c, 'TILES: ' + tilesHit, 117, 144, 18, '#7dd3fc', 'center', 900);

        hud.panel(748, 28, 190, 152, 14, 'rgba(12,10,24,0.88)', 'rgba(212,163,56,0.45)');
        txt(c, 'TEMPO', 843, 52, 11, '#facc15', 'center', 800);
        const tps = (speed / TILE_H).toFixed(1);
        txt(c, tps + ' /s', 843, 86, 26, '#ffffff', 'center', 900);
        txt(c, 'STREAK ' + combo + '×', 843, 130, 15, combo >= 30 ? '#fde047' : '#4ade80', 'center', 800);
        txt(c, endless ? 'ALLEGRO MODE' : 'MEDLEY MODE', 843, 156, 11, '#94a3b8', 'center', 700);

        // Piece change toast
        if (songBannerTimer > 0 && started) {
          c.save();
          c.globalAlpha = clamp(songBannerTimer, 0, 1);
          rr(c, 285, 18, 390, 38, 19, 'rgba(10,12,24,0.92)', '#facc15', 1.8);
          txt(c, '♪  ' + currentSongName, 480, 38, 15, '#fef08a', 'center', 800);
          c.restore();
        }
      }
    };
  }

  registerGame({
    id: 'piano',
    title: 'Ivory Tiles',
    cat: 'Arcade',
    counterpart: 'Piano Tiles',
    create: createPiano,
    description: 'Tap descending obsidian and gold piano tiles without touching white to perform classic masterpieces at rising tempo.',
    guide: 'D F J K|Play lanes,1 2 3 4|Play lanes,← ↓ ↑ →|Play lanes,Click or tap black tiles',
    modes: ['Classical Medley', 'Endless Allegro'],
    modeDetails: [
      'Play through Für Elise, Ode to Joy, Canon in D, Mozart Variations and Hall of the Mountain King.',
      'Starts brisk and accelerates rapidly into a virtuoso endless piano sprint.'
    ],
    mastery: [
      'Watch the lowest unhit black tile — every clean hit plays the exact next melody note and builds tempo.',
      'Perform 35 tiles cleanly to complete your first movement',
      'Chain 100 piano tiles without a single misstep',
      'Reach 200+ tiles at concert allegro speed'
    ],
    playTips: 'Use four fingers resting on D, F, J, K (or tap directly on mobile/mouse). Golden Star tiles award double points and resonant chords!',
    aliases: 'piano tiles magic tiles music classical rhythm keyboard melody fur elise ode to joy',
    soundBank: 4,
    controller: ['Space', 'KeyD', 'KeyF', 'KeyJ', 'KeyK'],
    cover(h) {
      const { c, rect, path, line, dot, grad, sky, glow, place, sparkle, float, rr, txt } = h;
      sky('#0c081a', '#1e1538', '#090714');
      glow(300, 150, 220, '#facc1544');
      // Tilted gleaming 4-lane piano tile ribbon
      place(300, 165, 1, -0.14, () => {
        rr(c, -152, -195, 304, 390, 10, '#f8fafc', '#d4a338', 4);
        for (let i = 1; i < 4; i++) line(-148 + i * 74, -190, -148 + i * 74, 190, 'rgba(15,23,42,0.18)', 2);
        const blk = [
          [0, -165, 86, false], [2, -110, 86, false], [1, -30, 86, true],
          [3, 48, 86, false], [0, 122, 86, false]
        ];
        for (const [col, y, hh, gold] of blk) {
          const bx = -144 + col * 74;
          rr(c, bx, y + float * 3, 66, hh - 6, 7, gold ? grad(bx, y, bx, y + hh, '#fef08a', '#f59e0b') : '#0f172a', gold ? '#ffffff' : '#334155', 2);
          if (gold) txt(c, '★', bx + 33, y + hh / 2 + float * 3, 28, '#ffffff', 'center', 900);
        }
        // Bottom piano keys
        for (let i = 0; i < 4; i++) {
          rr(c, -146 + i * 74, 148, 70, 44, 5, '#ffffff', '#64748b', 1.5);
        }
      });
      // Floating golden music notes
      txt(c, '♪', 112, 102 + float * 6, 44, '#fde047', 'center', 900);
      txt(c, '♫', 494, 118 - float * 6, 46, '#7dd3fc', 'center', 900);
      txt(c, '♪', 470, 232 + float * 5, 34, '#f472b6', 'center', 900);
      sparkle(295, 152, 14, '#fde047');
      sparkle(132, 236, 10, '#ffffff');
    }
  });

  // =========================================================================
  // GAME 4: sand — Element Lab (The Powder Toy / Sandspiel)
  // =========================================================================
  function createSand(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const sandboxMode = g.mode === 1;

    // 192 x 108 Cellular Automata Grid upscaled 4x -> 768 x 432
    const GW = 192;
    const GH = 108;
    const SCALE = 4;
    const VX = 16;
    const VY = 66;
    const VW = GW * SCALE;
    const VH = GH * SCALE;

    // Element IDs
    const EMPTY = 0, SAND = 1, WATER = 2, STONE = 3, WOOD = 4, FIRE = 5;
    const OIL = 6, POWDER = 7, ACID = 8, PLANT = 9, ICE = 10, STEAM = 11, SMOKE = 12;

    const ELEMENTS = [
      { id: SAND,   name: 'Sand',      key: '1', col: '#eab308', rgb: [234, 179, 8] },
      { id: WATER,  name: 'Water',     key: '2', col: '#38bdf8', rgb: [56, 189, 248] },
      { id: STONE,  name: 'Stone',     key: '3', col: '#64748b', rgb: [108, 122, 140] },
      { id: WOOD,   name: 'Wood',      key: '4', col: '#a16207', rgb: [152, 92, 34] },
      { id: FIRE,   name: 'Fire',      key: '5', col: '#f97316', rgb: [255, 118, 24] },
      { id: OIL,    name: 'Oil',       key: '6', col: '#78350f', rgb: [110, 56, 22] },
      { id: POWDER, name: 'Powder',    key: '7', col: '#64748b', rgb: [64, 72, 86] },
      { id: ACID,   name: 'Acid',      key: '8', col: '#84cc16', rgb: [142, 238, 28] },
      { id: PLANT,  name: 'Plant',     key: '9', col: '#22c55e', rgb: [38, 198, 92] },
      { id: ICE,    name: 'Ice',       key: '0', col: '#bae6fd', rgb: [176, 232, 255] }
    ];

    const grid = new Uint8Array(GW * GH);
    const life = new Uint8Array(GW * GH);  // shade/lifetime
    const stamp = new Uint8Array(GW * GH); // double-update prevention

    // Offscreen low-res canvas for razor-sharp 60fps ImageData blitting
    const off = document.createElement('canvas');
    off.width = GW;
    off.height = GH;
    const octx = off.getContext('2d');
    const img = octx.createImageData(GW, GH);
    const pix = img.data;

    let selected = SAND;
    let brushSize = 4; // radius in cells (2, 4, 7)
    let simPaused = false;
    let frameTick = 0;
    let stepAcc = 0;

    let pointerDown = false;
    let pointerBtn = 0;
    let cursorX = VX + VW / 2;
    let cursorY = VY + VH / 2;

    // Reaction stats & Alchemy Challenges
    let score = 0;
    let stats = { plantsGrown: 0, steamMade: 0, powderBlasted: 0, acidDissolved: 0, burned: 0 };
    const CHALLENGES = [
      { title: 'Hydroponic Bloom', desc: 'Grow 120 Plant cells (Water + Plant on Sand)', key: 'plantsGrown', goal: 120, reward: 500 },
      { title: 'Steam Engine',     desc: 'Create 120 Steam clouds (Water + Fire)',       key: 'steamMade', goal: 120, reward: 600 },
      { title: 'Demolition Chain', desc: 'Detonate 70 Gunpowder grains with Fire',       key: 'powderBlasted', goal: 70, reward: 700 },
      { title: 'Corrosive Breach', desc: 'Dissolve 90 solid cells using Acid',           key: 'acidDissolved', goal: 90, reward: 800 },
      { title: 'Inferno Catalyst', desc: 'Burn 140 Wood / Oil / Plant cells with Fire',  key: 'burned', goal: 140, reward: 1000 }
    ];
    let challengeIdx = 0;
    let challengesCompleted = 0;
    let presetIdx = 0;
    let finishBanner = 0;

    function idx(x, y) { return y * GW + x; }
    function inBounds(x, y) { return x >= 0 && x < GW && y >= 0 && y < GH; }

    function setCell(x, y, id, lv = -1) {
      if (!inBounds(x, y)) return;
      const i = idx(x, y);
      grid[i] = id;
      if (lv >= 0) life[i] = lv;
      else if (id === FIRE) life[i] = 28 + Math.floor(gameRoll() * 26);
      else if (id === STEAM) life[i] = 95 + Math.floor(gameRoll() * 80);
      else if (id === SMOKE) life[i] = 45 + Math.floor(gameRoll() * 40);
      else life[i] = Math.floor(gameRoll() * 24); // subtle texture variation
    }

    function paintDisc(cx, cy, r, id) {
      const r2 = r * r;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const x = cx + dx, y = cy + dy;
          if (!inBounds(x, y)) continue;
          if (id === EMPTY) {
            setCell(x, y, EMPTY, 0);
          } else {
            // Powders & fire scatter organically; solids fill cleanly
            const scatter = (id === SAND || id === POWDER || id === FIRE || id === WATER || id === OIL || id === ACID) ? 0.72 : 1.0;
            if (gameRoll() <= scatter) {
              if (grid[idx(x, y)] === EMPTY || id === FIRE || id === ACID) {
                setCell(x, y, id);
              }
            }
          }
        }
      }
    }

    const blastWaves = []; // { x, y, r, maxR, life }
    const sparks = []; // { x, y, vx, vy, col, life }
    let soundCool = 0;

    function explodeAt(cx, cy, radius) {
      const r2 = radius * radius;
      let count = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const x = cx + dx, y = cy + dy;
          if (!inBounds(x, y)) continue;
          const id = grid[idx(x, y)];
          if (id === POWDER) count++;
          if (d2 < r2 * 0.52) {
            setCell(x, y, gameRoll() < 0.65 ? FIRE : SMOKE, 34 + Math.floor(gameRoll() * 24));
          } else if (id !== STONE || gameRoll() < 0.35) {
            setCell(x, y, gameRoll() < 0.45 ? FIRE : EMPTY);
          }
        }
      }
      stats.powderBlasted += Math.max(1, count);
      addReactionScore(count * 5);
      const sx = VX + cx * SCALE, sy = VY + cy * SCALE;
      blastWaves.push({ x: sx, y: sy, r: 10, maxR: radius * SCALE * 1.9, life: 0.36 });
      for (let k = 0; k < 14 && sparks.length < 90; k++) {
        const ang = rand(0, TAU), spd = rand(70, 210);
        sparks.push({ x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40, col: k % 2 ? '#fde047' : '#f97316', life: rand(0.32, 0.72) });
      }
      g.fx('boom');
      playNote(g, 34, 0.24, 'sawtooth', 0.22);
      g.shake(7);
      g.flash?.('#f97316', 0.16);
      g.burst(sx, sy, '#fb923c', 22);
    }

    function addReactionScore(pts) {
      if (pts <= 0) return;
      score += pts;
      g.score(score);
      if (soundCool <= 0 && pts >= 3) {
        soundCool = 0.14;
        playNote(g, 74 + (score % 12), 0.08, 'sine', 0.09);
      }
      if (score >= 120) g.medal(0);
      if (score >= 1500) g.medal(1);
      if (score >= 3500) g.medal(2);
    }

    // Build vivid living starter scenes so frame 1 is immediately gorgeous & reactive
    function loadPreset(kind) {
      grid.fill(EMPTY);
      life.fill(0);
      if (kind === 0) {
        // Alchemy Terrarium: stone basin with water, sandy hillside with plants, wood deck, oil & gunpowder vault
        for (let x = 0; x < GW; x++) {
          const floorH = 8 + Math.round(Math.sin(x * 0.06) * 3);
          for (let y = GH - floorH; y < GH; y++) setCell(x, y, STONE);
        }
        // Left stone basin holding shimmering Water
        for (let y = 62; y < GH - 6; y++) { setCell(14, y, STONE); setCell(15, y, STONE); setCell(64, y, STONE); setCell(65, y, STONE); }
        for (let x = 16; x < 64; x++) for (let y = 74; y < GH - 10; y++) setCell(x, y, WATER);
        // Center golden Sand dune with sprouting lush Plants rooted into the mound
        for (let x = 72; x < 126; x++) {
          const mound = Math.round(Math.sin((x - 72) / 54 * Math.PI) * 22);
          for (let y = GH - 10 - mound; y < GH - 10; y++) setCell(x, y, SAND);
        }
        for (const px of [86, 98, 110]) {
          const mound = Math.round(Math.sin((px - 72) / 54 * Math.PI) * 22);
          const base = GH - 10 - mound + 2;
          for (let h = 0; h < 18; h++) {
            setCell(px + ((h % 3) - 1), base - h, PLANT);
            if (h > 4 && h % 4 === 0) setCell(px + (h % 8 === 0 ? 2 : -2), base - h, PLANT);
          }
        }
        // Floating Wood bridge holding glistening Ice cube over water basin
        for (let x = 22; x < 60; x++) { setCell(x, 38, WOOD); setCell(x, 39, WOOD); }
        for (let x = 30; x < 52; x++) for (let y = 26; y < 38; y++) setCell(x, y, ICE);
        // Stone alchemy brazier with crackling Wood & Fire + rising Steam puff
        for (let x = 84; x < 112; x++) { setCell(x, 42, STONE); setCell(x, 43, STONE); }
        for (let x = 88; x < 108; x++) setCell(x, 40, WOOD);
        for (let x = 90; x < 106; x++) for (let y = 33; y < 40; y++) setCell(x, y, FIRE, 35 + Math.floor(gameRoll() * 20));
        // Right Oil & Gunpowder crucible
        for (let y = 68; y < GH - 8; y++) { setCell(134, y, STONE); setCell(176, y, STONE); }
        for (let x = 136; x < 175; x++) for (let y = 82; y < GH - 10; y++) setCell(x, y, OIL);
        for (let x = 148; x < 164; x++) for (let y = 64; y < 74; y++) setCell(x, y, POWDER);
        for (let x = 144; x < 168; x++) { setCell(x, 74, WOOD); setCell(x, 75, WOOD); }
      } else if (kind === 1) {
        // Volcano Caldera
        for (let x = 0; x < GW; x++) {
          const dx = Math.abs(x - 96);
          const ridge = dx < 16 ? 56 : Math.max(8, Math.round(70 - dx * 0.72));
          for (let y = GH - ridge; y < GH; y++) setCell(x, y, STONE);
        }
        for (let x = 82; x < 110; x++) for (let y = 58; y < 72; y++) setCell(x, y, OIL);
        for (let x = 86; x < 106; x++) for (let y = 52; y < 58; y++) setCell(x, y, FIRE);
        for (let x = 12; x < 54; x++) for (let y = 78; y < GH - 10; y++) setCell(x, y, WATER);
        for (let x = 140; x < 180; x++) for (let y = 78; y < GH - 10; y++) setCell(x, y, ACID);
      } else {
        // Fireworks Lab
        for (let x = 20; x < 172; x++) { setCell(x, 96, STONE); setCell(x, 97, STONE); }
        for (let b = 0; b < 4; b++) {
          const bx = 38 + b * 38;
          for (let y = 62; y < 96; y++) { setCell(bx - 10, y, WOOD); setCell(bx + 10, y, WOOD); }
          for (let x = bx - 8; x <= bx + 8; x++) for (let y = 70; y < 95; y++) setCell(x, y, POWDER);
        }
      }
    }

    loadPreset(0);

    function swap(i1, i2) {
      const t = grid[i1]; grid[i1] = grid[i2]; grid[i2] = t;
      const l = life[i1]; life[i1] = life[i2]; life[i2] = l;
      stamp[i1] = frameTick; stamp[i2] = frameTick;
    }

    function stepSimulation() {
      frameTick = (frameTick + 1) & 255;
      const dirFlip = (frameTick & 1) ? 1 : -1;

      // Bottom-to-top for falling elements, alternating horizontal scan direction
      for (let y = GH - 1; y >= 0; y--) {
        for (let xi = 0; xi < GW; xi++) {
          const x = dirFlip > 0 ? xi : (GW - 1 - xi);
          const i = idx(x, y);
          const id = grid[i];
          if (id === EMPTY || id === STONE || stamp[i] === frameTick) continue;

          const below = y + 1 < GH ? idx(x, y + 1) : -1;
          const above = y - 1 >= 0 ? idx(x, y - 1) : -1;

          if (id === SAND || id === POWDER) {
            // Powder falls through empty or liquids
            if (below >= 0) {
              const bId = grid[below];
              if (bId === EMPTY || bId === WATER || bId === OIL || bId === ACID || bId === STEAM) {
                swap(i, below);
                continue;
              }
              const s1 = gameRoll() < 0.5 ? -1 : 1;
              const s2 = -s1;
              if (inBounds(x + s1, y + 1)) {
                const d1 = idx(x + s1, y + 1);
                if (grid[d1] === EMPTY || grid[d1] === WATER || grid[d1] === OIL) { swap(i, d1); continue; }
              }
              if (inBounds(x + s2, y + 1)) {
                const d2 = idx(x + s2, y + 1);
                if (grid[d2] === EMPTY || grid[d2] === WATER || grid[d2] === OIL) { swap(i, d2); continue; }
              }
            }
          } else if (id === WATER || id === OIL || id === ACID) {
            // Chemical reactions with 4-neighbors
            if (id === ACID) {
              const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1]];
              let dissolved = false;
              for (const [dx, dy] of dirs) {
                const nx = x + dx, ny = y + dy;
                if (!inBounds(nx, ny)) continue;
                const ni = idx(nx, ny);
                const nid = grid[ni];
                if (nid === STONE || nid === WOOD || nid === SAND || nid === PLANT || nid === ICE) {
                  if (gameRoll() < (nid === STONE ? 0.05 : 0.16)) {
                    setCell(nx, ny, gameRoll() < 0.35 ? SMOKE : EMPTY);
                    stats.acidDissolved++;
                    if (stats.acidDissolved % 4 === 0) addReactionScore(4);
                    if (gameRoll() < 0.35) { setCell(x, y, EMPTY); dissolved = true; break; }
                  }
                }
              }
              if (dissolved) continue;
            }
            if (id === WATER) {
              // Water extinguishes Fire -> Steam, grows Plant, freezes slowly next to Ice
              for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
                const nx = x + dx, ny = y + dy;
                if (!inBounds(nx, ny)) continue;
                const ni = idx(nx, ny);
                const nid = grid[ni];
                if (nid === FIRE) {
                  setCell(nx, ny, STEAM);
                  setCell(x, y, STEAM);
                  stats.steamMade += 2;
                  addReactionScore(3);
                  break;
                } else if (nid === PLANT && gameRoll() < 0.045) {
                  setCell(x, y, PLANT);
                  stats.plantsGrown++;
                  addReactionScore(4);
                  break;
                } else if (nid === ICE && gameRoll() < 0.004) {
                  setCell(x, y, ICE);
                  break;
                }
              }
              if (grid[i] !== WATER) continue;
            }
            // Liquid gravity & lateral flow
            if (below >= 0) {
              const bId = grid[below];
              if (bId === EMPTY || bId === STEAM || bId === SMOKE || (id === WATER && bId === OIL)) {
                swap(i, below);
                continue;
              }
            }
            const s1 = gameRoll() < 0.5 ? -1 : 1;
            const s2 = -s1;
            if (y + 1 < GH) {
              if (inBounds(x + s1, y + 1) && grid[idx(x + s1, y + 1)] === EMPTY) { swap(i, idx(x + s1, y + 1)); continue; }
              if (inBounds(x + s2, y + 1) && grid[idx(x + s2, y + 1)] === EMPTY) { swap(i, idx(x + s2, y + 1)); continue; }
            }
            const reach = id === OIL ? 2 : 4;
            for (let step = 1; step <= reach; step++) {
              const tx = x + s1 * step;
              if (!inBounds(tx, y)) break;
              const ti = idx(tx, y);
              if (grid[ti] === EMPTY) { swap(i, ti); break; }
              if (grid[ti] !== id) break;
            }
          } else if (id === FIRE) {
            if (life[i] <= 1) {
              setCell(x, y, gameRoll() < 0.25 ? SMOKE : EMPTY);
              continue;
            }
            life[i]--;
            // Ignite flammable neighbors & interact with Water/Ice/Gunpowder
            for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
              const nx = x + dx, ny = y + dy;
              if (!inBounds(nx, ny)) continue;
              const ni = idx(nx, ny);
              const nid = grid[ni];
              if (nid === POWDER) {
                explodeAt(nx, ny, 12);
                break;
              } else if (nid === OIL && gameRoll() < 0.35) {
                setCell(nx, ny, FIRE, 42);
                stats.burned++;
                if (stats.burned % 3 === 0) addReactionScore(3);
              } else if (nid === PLANT && gameRoll() < 0.24) {
                setCell(nx, ny, FIRE, 32);
                stats.burned++;
                if (stats.burned % 3 === 0) addReactionScore(3);
              } else if (nid === WOOD && gameRoll() < 0.045) {
                setCell(nx, ny, FIRE, 52);
                stats.burned++;
                if (stats.burned % 3 === 0) addReactionScore(4);
              } else if (nid === WATER) {
                setCell(nx, ny, STEAM);
                setCell(x, y, STEAM);
                stats.steamMade++;
                addReactionScore(3);
                break;
              } else if (nid === ICE && gameRoll() < 0.22) {
                setCell(nx, ny, WATER);
              }
            }
            if (grid[i] !== FIRE) continue;
            // Flicker upward
            const dx = Math.floor(gameRoll() * 3) - 1;
            const ny = y - 1;
            if (ny >= 0 && inBounds(x + dx, ny)) {
              const ni = idx(x + dx, ny);
              if (grid[ni] === EMPTY || grid[ni] === SMOKE) swap(i, ni);
            }
          } else if (id === PLANT) {
            // Roots grow upward when adjacent to water or wet sand
            if (gameRoll() < 0.025) {
              for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
                const nx = x + dx, ny = y + dy;
                if (inBounds(nx, ny) && grid[idx(nx, ny)] === WATER) {
                  const gx = x + Math.floor(gameRoll() * 3) - 1;
                  const gy = y - (gameRoll() < 0.7 ? 1 : 0);
                  if (inBounds(gx, gy) && grid[idx(gx, gy)] === EMPTY) {
                    setCell(gx, gy, PLANT);
                    setCell(nx, ny, EMPTY);
                    stats.plantsGrown++;
                    addReactionScore(4);
                  }
                  break;
                }
              }
            }
          } else if (id === STEAM || id === SMOKE) {
            if (life[i] <= 1) {
              setCell(x, y, id === STEAM && gameRoll() < 0.4 ? WATER : EMPTY);
              continue;
            }
            life[i]--;
            const dx = Math.floor(gameRoll() * 3) - 1;
            if (above >= 0 && inBounds(x + dx, y - 1)) {
              const ni = idx(x + dx, y - 1);
              if (grid[ni] === EMPTY) swap(i, ni);
              else if (inBounds(x + dx, y) && grid[idx(x + dx, y)] === EMPTY) swap(i, idx(x + dx, y));
            } else if (y === 0 && id === STEAM && gameRoll() < 0.04) {
              setCell(x, y, WATER);
            }
          }
        }
      }

      // Check Alchemy Challenges progression in Mode 0
      if (!sandboxMode && challengeIdx < CHALLENGES.length) {
        const ch = CHALLENGES[challengeIdx];
        if (stats[ch.key] >= ch.goal) {
          challengesCompleted++;
          addReactionScore(ch.reward);
          g.fx('clear');
          playChord(g, [60, 64, 67, 72], 0.45, 'triangle', 0.25);
          g.popup(VX + VW / 2, VY + 70, `✓ ${ch.title}! +${ch.reward}`, '#fde047');
          g.burst(VX + VW / 2, VY + 90, '#fde047', 22);
          challengeIdx++;
          if (challengesCompleted >= 1) g.medal(0);
          if (challengesCompleted >= 3) g.medal(1);
          if (challengesCompleted >= 5) {
            g.medal(2);
            finishBanner = 3.2;
          }
        }
      }
    }

    function renderGridToImage() {
      for (let i = 0; i < GW * GH; i++) {
        const id = grid[i];
        const o = i * 4;
        if (id === EMPTY) {
          pix[o] = 10; pix[o + 1] = 15; pix[o + 2] = 28; pix[o + 3] = 255;
          continue;
        }
        const v = life[i];
        let r = 0, gr = 0, b = 0;
        if (id === SAND) {
          r = 225 + (v & 15); gr = 175 + (v & 15); b = 34 + (v & 7);
        } else if (id === WATER) {
          const x = i % GW, y = (i / GW) | 0;
          const sh = (((x * 3 + y * 7 + (frameTick >> 1)) & 15) === 0) ? 24 : 0;
          r = 28 + sh; gr = 160 + (v & 15) + sh; b = 242;
        } else if (id === STONE) {
          const s = 92 + (v & 23);
          r = s; gr = s + 6; b = s + 16;
        } else if (id === WOOD) {
          r = 136 + (v & 15); gr = 80 + (v & 15); b = 28 + (v & 7);
        } else if (id === FIRE) {
          if (v > 34) { r = 255; gr = 244; b = 140; }
          else if (v > 18) { r = 255; gr = 142; b = 28; }
          else { r = 228; gr = 52; b = 22; }
        } else if (id === OIL) {
          r = 76 + (v & 15); gr = 42 + (v & 7); b = 24 + (v & 15);
        } else if (id === POWDER) {
          const sp = (v & 7) === 0 ? 48 : 0;
          r = 56 + sp; gr = 60 + sp; b = 72 + sp;
        } else if (id === ACID) {
          const x = i % GW, y = (i / GW) | 0;
          const fl = (((x * 5 + y * 3 + frameTick) & 7) === 0) ? 28 : 0;
          r = 128 + fl; gr = 236; b = 26 + fl;
        } else if (id === PLANT) {
          r = 26 + (v & 15); gr = 178 + (v & 31); b = 68 + (v & 15);
        } else if (id === ICE) {
          r = 166 + (v & 15); gr = 224 + (v & 15); b = 255;
        } else if (id === STEAM) {
          r = 212; gr = 228; b = 244;
        } else if (id === SMOKE) {
          r = 95; gr = 104; b = 122;
        }
        pix[o] = r; pix[o + 1] = gr; pix[o + 2] = b; pix[o + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
    }

    function paintAtScreen(sx, sy, btn) {
      if (sx < VX || sx >= VX + VW || sy < VY || sy >= VY + VH) return;
      const gx = Math.floor((sx - VX) / SCALE);
      const gy = Math.floor((sy - VY) / SCALE);
      paintDisc(gx, gy, brushSize, btn === 2 ? EMPTY : selected);
    }

    // Sidebar UI coordinates
    const SB_X = 796;
    const SB_W = 152;

    return {
      key(code) {
        if (code === 'KeyX') { simPaused = !simPaused; g.fx('click'); return; }
        if (code === 'KeyC') { grid.fill(EMPTY); life.fill(0); g.fx('click'); return; }
        if (code === 'KeyE') { selected = EMPTY; g.fx('click'); return; }
        if (code === 'BracketLeft' || code === 'KeyQ') { brushSize = Math.max(1, brushSize - 2); g.fx('click'); return; }
        if (code === 'BracketRight' || code === 'KeyW') { brushSize = Math.min(10, brushSize + 2); g.fx('click'); return; }
        if (code === 'Enter' || code === 'Space') { paintAtScreen(cursorX, cursorY, 0); return; }
        for (const el of ELEMENTS) {
          if (code === 'Digit' + el.key) { selected = el.id; g.fx('click'); return; }
        }
      },
      pointer(type, x, y, button) {
        cursorX = x; cursorY = y;
        if (type === 'down') {
          // Check right sidebar element buttons (2 columns x 5 rows)
          for (let i = 0; i < ELEMENTS.length; i++) {
            const col = i % 2, row = Math.floor(i / 2);
            const bx = SB_X + col * 76;
            const by = 66 + row * 48;
            if (hud.hitRect(x, y, bx, by, 72, 42)) {
              selected = ELEMENTS[i].id;
              g.fx('click');
              return;
            }
          }
          // Eraser button
          if (hud.hitRect(x, y, SB_X, 310, 148, 34)) { selected = EMPTY; g.fx('click'); return; }
          // Brush sizes S / M / L
          const sizes = [2, 4, 7];
          for (let i = 0; i < 3; i++) {
            if (hud.hitRect(x, y, SB_X + i * 50, 354, 46, 32)) { brushSize = sizes[i]; g.fx('click'); return; }
          }
          // Pause / Clear / Preset / Finish buttons
          if (hud.hitRect(x, y, SB_X, 396, 72, 34)) { simPaused = !simPaused; g.fx('click'); return; }
          if (hud.hitRect(x, y, SB_X + 76, 396, 72, 34)) { grid.fill(EMPTY); life.fill(0); g.fx('click'); return; }
          if (hud.hitRect(x, y, SB_X, 438, 148, 34)) {
            presetIdx = (presetIdx + 1) % 3;
            loadPreset(presetIdx);
            g.fx('click');
            return;
          }
          if (hud.hitRect(x, y, SB_X, 480, 148, 34)) {
            g.over('Lab Session Logged', `${challengesCompleted}/5 Alchemy Contracts · Score ${score}`);
            return;
          }
          pointerDown = true;
          pointerBtn = button;
          paintAtScreen(x, y, button);
        } else if (type === 'move' && pointerDown) {
          paintAtScreen(x, y, pointerBtn);
        } else if (type === 'up') {
          pointerDown = false;
        }
      },
      update(dt) {
        if (finishBanner > 0) finishBanner -= dt;

        // Keyboard cursor support
        const kdx = (g.down('ArrowRight') ? 1 : 0) - (g.down('ArrowLeft') ? 1 : 0);
        const kdy = (g.down('ArrowDown') ? 1 : 0) - (g.down('ArrowUp') ? 1 : 0);
        if (kdx || kdy) {
          cursorX = clamp(cursorX + kdx * 360 * dt, VX + 4, VX + VW - 4);
          cursorY = clamp(cursorY + kdy * 360 * dt, VY + 4, VY + VH - 4);
        }
        if (pointerDown || g.down('Enter')) {
          paintAtScreen(cursorX, cursorY, pointerDown ? pointerBtn : 0);
        }

        if (soundCool > 0) soundCool -= dt;
        for (let i = blastWaves.length - 1; i >= 0; i--) {
          const bw = blastWaves[i];
          bw.life -= dt;
          bw.r = lerp(bw.maxR, 12, clamp(bw.life / 0.36, 0, 1));
          if (bw.life <= 0) blastWaves.splice(i, 1);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.vy += 260 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt;
          if (sp.life <= 0) sparks.splice(i, 1);
        }

        // Fixed 60 Hz cellular automata ticks
        if (!simPaused) {
          stepAcc += dt;
          while (stepAcc >= 1 / 60) {
            stepAcc -= 1 / 60;
            stepSimulation();
          }
        }
      },
      draw() {
        // Dark sleek laboratory frame
        c.fillStyle = '#070b14';
        c.fillRect(0, 0, 960, 540);

        // Top Alchemy Header Bar
        hud.panel(16, 10, 768, 48, 12);
        if (!sandboxMode && challengeIdx < CHALLENGES.length) {
          const ch = CHALLENGES[challengeIdx];
          const cur = Math.min(ch.goal, stats[ch.key]);
          txt(c, `CONTRACT ${challengeIdx + 1}/5: ${ch.title.toUpperCase()}`, 32, 26, 13, '#fde047', 'left', 800);
          txt(c, ch.desc, 32, 44, 12, '#cbd5e1', 'left', 600);
          hud.bar(540, 20, 170, 16, cur / ch.goal, '#22c55e');
          txt(c, `${cur}/${ch.goal}`, 746, 28, 13, '#f8fafc', 'center', 800);
        } else {
          txt(c, sandboxMode ? 'ELEMENT LAB — FREE SANDBOX' : 'MASTER ALCHEMIST — ALL 5 CONTRACTS COMPLETE!', 32, 26, 14, '#7dd3fc', 'left', 800);
          txt(c, `Plants: ${stats.plantsGrown}  ·  Steam: ${stats.steamMade}  ·  Blasts: ${stats.powderBlasted}  ·  Dissolved: ${stats.acidDissolved}`, 32, 44, 12, '#94a3b8', 'left', 600);
        }

        // Render Crisp Cellular Automata Tank
        renderGridToImage();
        rr(c, VX - 2, VY - 2, VW + 4, VH + 4, 8, '#0a0f1c', '#38bdf866', 2);
        c.save();
        c.imageSmoothingEnabled = false;
        c.drawImage(off, VX, VY, VW, VH);
        c.restore();

        // Luminous Volumetric Thermal Glow & Acid Bioluminescence Pass!
        c.save();
        c.beginPath(); c.rect(VX, VY, VW, VH); c.clip();
        c.globalCompositeOperation = 'lighter';
        for (let gy = 2; gy < GH; gy += 6) {
          for (let gx = 2; gx < GW; gx += 6) {
            const id = grid[gy * GW + gx];
            if (id === FIRE) {
              drawGlow(c, VX + gx * SCALE, VY + gy * SCALE, 38, '#f97316', 0.22);
            } else if (id === ACID) {
              drawGlow(c, VX + gx * SCALE, VY + gy * SCALE, 28, '#84cc16', 0.16);
            }
          }
        }
        // Expanding Gunpowder Explosion Shockwave Flash Rings
        for (const bw of blastWaves) {
          c.globalAlpha = clamp(bw.life / 0.36, 0, 1);
          c.beginPath(); c.arc(bw.x, bw.y, bw.r, 0, TAU);
          c.strokeStyle = '#fef08a'; c.lineWidth = 4; c.stroke();
          drawGlow(c, bw.x, bw.y, bw.r * 0.9, '#f97316', 0.35);
        }
        // Flying luminous ember sparks
        for (const sp of sparks) {
          c.globalAlpha = clamp(sp.life * 2, 0, 1);
          c.fillStyle = sp.col;
          c.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        }
        c.restore();

        // Subtle glass lab reflection strip
        c.fillStyle = 'rgba(255,255,255,0.03)';
        c.fillRect(VX, VY, VW, 16);

        // Brush Preview Ring inside tank
        if (cursorX >= VX && cursorX <= VX + VW && cursorY >= VY && cursorY <= VY + VH) {
          c.beginPath();
          c.arc(cursorX, cursorY, brushSize * SCALE, 0, TAU);
          c.strokeStyle = selected === EMPTY ? '#f87171' : '#ffffff';
          c.lineWidth = 1.6;
          c.stroke();
        }

        // Right Element Palette & Controls
        txt(c, 'ELEMENTS', SB_X + 74, 34, 13, '#7dd3fc', 'center', 800);
        txt(c, 'L-Click Paint · R-Click Erase', SB_X + 74, 52, 10, '#94a3b8', 'center', 600);

        for (let i = 0; i < ELEMENTS.length; i++) {
          const el = ELEMENTS[i];
          const col = i % 2, row = Math.floor(i / 2);
          const bx = SB_X + col * 76;
          const by = 66 + row * 48;
          const active = selected === el.id;
          rr(c, bx, by, 72, 42, 8, active ? 'rgba(56,189,248,0.22)' : 'rgba(15,23,42,0.92)', active ? '#ffffff' : el.col, active ? 2.2 : 1.2);
          c.beginPath(); c.arc(bx + 14, by + 21, 6, 0, TAU); c.fillStyle = el.col; c.fill();
          txt(c, el.name, bx + 44, by + 17, 10, '#f8fafc', 'center', 700);
          txt(c, '[' + el.key + ']', bx + 44, by + 31, 9, '#94a3b8', 'center', 600);
        }

        hud.button(SB_X, 310, 148, 34, 'ERASER [E]', selected === EMPTY, '#f87171');

        const szLabels = ['S', 'M', 'L'];
        const szVals = [2, 4, 7];
        for (let i = 0; i < 3; i++) {
          hud.button(SB_X + i * 50, 354, 46, 32, szLabels[i], brushSize === szVals[i], '#38bdf8');
        }

        hud.button(SB_X, 396, 72, 34, simPaused ? 'PLAY' : 'HOLD', simPaused, '#facc15');
        hud.button(SB_X + 76, 396, 72, 34, 'CLEAR', false, '#94a3b8');
        const presetNames = ['SCENE: LAB', 'SCENE: VOLCANO', 'SCENE: BLAST'];
        hud.button(SB_X, 438, 148, 34, presetNames[presetIdx], false, '#a78bfa');
        hud.button(SB_X, 480, 148, 34, 'LOG SCORE', false, '#22c55e');

        // Bottom info line
        txt(c, 'Steam condenses at ceiling · Water grows Plants on Sand · Fire detonates Gunpowder · Acid dissolves Stone', 400, 518, 12, '#64748b', 'center', 600);

        if (finishBanner > 0) {
          hud.banner('MASTER ALCHEMIST!', 'All 5 Alchemy Contracts Cleared — Keep Experimenting!', Math.min(1, finishBanner), '#fde047');
        }
      }
    };
  }

  registerGame({
    id: 'sand',
    title: 'Element Lab',
    cat: 'Sim',
    counterpart: 'The Powder Toy / Sandspiel',
    create: createSand,
    description: 'Paint 10 reactive cellular-automata elements — Sand, Water, Fire, Oil, Gunpowder, Acid, Plant, Ice & Steam — in a live 60 FPS sandbox.',
    guide: 'Left Drag|Paint element,Right Drag|Erase,1–9 / 0|Pick element,E|Eraser,Q W|Brush size,X|Pause sim,C|Clear lab',
    modes: ['Alchemy Challenges', 'Free Sandbox'],
    modeDetails: [
      'Complete 5 live chemical reaction contracts (grow plants, boil steam, detonate powder, dissolve stone) for medals.',
      'Open-ended creative sandbox with presets, brush sizes and endless elemental experiments.'
    ],
    mastery: [
      'Combine elements for chain reactions: Water + Fire makes Steam, Water grows Plants, and Fire detonates Gunpowder.',
      'Complete your first Alchemy Contract or trigger chemical reactions',
      'Complete 3 Alchemy Contracts or earn 1,500 reaction points',
      'Complete all 5 Alchemy Contracts or reach 3,500 reaction points'
    ],
    playTips: 'Oil floats on top of Water and ignites violently on contact with Fire! Try layering Gunpowder over Wood chambers for custom chain-reaction fireworks.',
    aliases: 'falling sand powder toy sandspiel alchemy sandbox cellular automata elements physics chemistry',
    soundBank: 3,
    controller: ['Space', 'Enter', 'KeyE', 'KeyC', 'Digit1', 'Digit2', 'Digit5', 'Digit7'],
    cover(h) {
      const { c, rect, path, dot, grad, sky, glow, sparkle, random, float, rr } = h;
      sky('#060b16', '#0e172a', '#070b14');
      // Lab Glass Tank Frame
      rr(c, 58, 28, 484, 264, 14, '#0b1224', '#38bdf8', 3.5);
      // Stone cliff shelves
      path([62, 232, 220, 232, 250, 288, 62, 288], '#475569');
      path([365, 220, 538, 220, 538, 288, 332, 288], '#64748b');
      // Water pool + Acid glow pool
      rect(240, 248, 108, 40, '#0ea5e9');
      rect(400, 198, 134, 24, '#84cc16');
      glow(465, 206, 65, '#84cc1666');
      // Golden pouring Sand stream + pyramid
      path([165, 36, 185, 36, 178, 195, 168, 195], '#eab308');
      path([110, 232, 174, 162, 236, 232], grad(174, 162, 174, 232, '#fde047', '#ca8a04'));
      // Pixel grains for authentic cellular automata feel
      for (let i = 0; i < 90; i++) {
        const px = Math.floor(random(68, 526) / 6) * 6;
        const py = Math.floor(random(44, 276) / 6) * 6;
        const cols = ['#fde047', '#38bdf8', '#22c55e', '#f97316', '#84cc16', '#e2e8f0'];
        rect(px, py, 5, 5, cols[i % cols.length]);
      }
      // Lush climbing pixel Plants on the sand hill
      for (let i = 0; i < 24; i++) {
        rect(198 + (i % 5) * 6, 214 - Math.floor(i / 2) * 6, 6, 6, i % 2 ? '#22c55e' : '#4ade80');
      }
      // Blazing Fire & rising Steam cloud in center
      glow(300, 172, 92, '#f9731699');
      for (let i = 0; i < 26; i++) {
        const fx = 272 + random(0, 56), fy = 152 + random(0, 76) - float * 4;
        rect(Math.floor(fx / 6) * 6, Math.floor(fy / 6) * 6, 7, 7, fy < 185 ? '#fde047' : '#f97316');
      }
      for (let i = 0; i < 16; i++) {
        dot(286 + random(-45, 55), 88 + random(-32, 32) - float * 4, random(8, 18), 'rgba(226,232,240,0.45)');
      }
      sparkle(300, 148, 14, '#fde047');
      sparkle(456, 176, 11, '#bef264');
    }
  });

  // =========================================================================
  // GAME 5: bridge — Span Engineer (Poly Bridge)
  // =========================================================================
  function createBridge(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const convoyMode = g.mode === 1;

    const GRID = 36;
    const GX0 = 120;
    const GY0 = 96;
    const RIVER_Y = 468;

    const MATS = {
      road:  { name: 'Road Deck',   key: '1', cost: 110, maxLen: 124, maxStrain: 0.052, stiff: 0.74, col: '#475569', width: 10 },
      wood:  { name: 'Wood Strut',  key: '2', cost: 65,  maxLen: 124, maxStrain: 0.068, stiff: 0.68, col: '#d97706', width: 6 },
      steel: { name: 'Steel Cable', key: '3', cost: 155, maxLen: 192, maxStrain: 0.115, stiff: 0.86, col: '#38bdf8', width: 4, tensionOnly: true }
    };

    // 8 handcrafted escalating canyon spans (coordinates aligned to GRID=36 from GX0=120, GY0=96)
    // Grid X col k => 120 + k * 36; Grid Y row r => 96 + r * 36 (row 6 => y=312)
    const gx = k => GX0 + k * GRID;
    const gy = r => GY0 + r * GRID;

    const SPANS = [
      {
        name: 'Creek Crossing',
        leftCol: 6, rightCol: 12, leftRow: 6, rightRow: 6,
        budget: 1350,
        anchors: [[6, 6], [12, 6], [6, 8], [12, 8]],
        vehicles: convoyMode ? ['car', 'van'] : ['car'],
        preRoad: true,
        guideTris: [[6, 6, 8, 4], [8, 4, 10, 6], [8, 4, 10, 4], [10, 4, 12, 6], [8, 6, 8, 4], [10, 6, 10, 4]]
      },
      {
        name: 'Timber Gorge',
        leftCol: 5, rightCol: 13, leftRow: 6, rightRow: 6,
        budget: 1950,
        anchors: [[5, 6], [13, 6], [5, 8], [13, 8], [5, 4], [13, 4]],
        vehicles: convoyMode ? ['van', 'van'] : ['car'],
        preRoad: false
      },
      {
        name: 'River Pier',
        leftCol: 4, rightCol: 14, leftRow: 6, rightRow: 6,
        budget: 2450,
        anchors: [[4, 6], [14, 6], [9, 8], [4, 8], [14, 8]],
        piers: [[9, 8]],
        vehicles: convoyMode ? ['van', 'truck'] : ['van'],
        preRoad: false
      },
      {
        name: 'Arch Valley',
        leftCol: 5, rightCol: 14, leftRow: 6, rightRow: 6,
        budget: 2900,
        anchors: [[5, 6], [14, 6], [5, 9], [14, 9]],
        vehicles: convoyMode ? ['truck', 'car'] : ['truck'],
        preRoad: false
      },
      {
        name: 'Suspension Span',
        leftCol: 4, rightCol: 15, leftRow: 6, rightRow: 6,
        budget: 3550,
        anchors: [[4, 6], [15, 6], [4, 2], [15, 2], [4, 8], [15, 8]],
        towers: [[4, 2, 6], [15, 2, 6]],
        vehicles: convoyMode ? ['truck', 'van'] : ['van', 'car'],
        preRoad: false
      },
      {
        name: 'Twin Chasm',
        leftCol: 3, rightCol: 16, leftRow: 6, rightRow: 6,
        budget: 4100,
        anchors: [[3, 6], [16, 6], [8, 8], [12, 8], [3, 8], [16, 8]],
        piers: [[8, 8], [12, 8]],
        vehicles: convoyMode ? ['truck', 'truck'] : ['truck'],
        preRoad: false
      },
      {
        name: 'Canyon Overpass',
        leftCol: 4, rightCol: 15, leftRow: 7, rightRow: 5,
        budget: 3900,
        anchors: [[4, 7], [15, 5], [4, 9], [15, 7], [10, 9]],
        piers: [[10, 9]],
        vehicles: convoyMode ? ['van', 'truck'] : ['van'],
        preRoad: false
      },
      {
        name: 'Grand Viaduct',
        leftCol: 3, rightCol: 17, leftRow: 6, rightRow: 6,
        budget: 5200,
        anchors: [[3, 6], [17, 6], [3, 2], [17, 2], [10, 8], [3, 8], [17, 8]],
        towers: [[3, 2, 6], [17, 2, 6]],
        piers: [[10, 8]],
        vehicles: convoyMode ? ['truck', 'van', 'truck'] : ['car', 'van', 'truck'],
        preRoad: false
      }
    ];

    const VEH_SPECS = {
      car:   { w: 50, h: 24, wb: 32, speed: 122, mass: 1.35, col: '#38bdf8', roof: '#bae6fd', label: 'Sedan' },
      van:   { w: 62, h: 30, wb: 40, speed: 106, mass: 2.15, col: '#facc15', roof: '#fef08a', label: 'Van' },
      truck: { w: 76, h: 36, wb: 50, speed: 90,  mass: 3.35, col: '#ef4444', roof: '#fca5a5', label: 'Dump Truck' }
    };

    let spanIdx = 0;
    let modeState = 'build'; // 'build' | 'test' | 'won' | 'failed'
    let tool = 'wood'; // 'road' | 'wood' | 'steel' | 'erase'
    let score = 0;
    let spansCleared = 0;
    let totalSnaps = 0;

    let nodes = []; // { id, x, y, ix, iy, px, py, vx, vy, pinned }
    let beams = []; // { a, b, mat, restLen, stress, broken, cost }
    let history = [];
    let vehicles = [];
    let splinters = []; // { x, y, vx, vy, rot, vr, col, len, ttl }
    let confetti = [];  // { x, y, vx, vy, rot, vr, col, w, h, ttl }
    let splashes = [];  // { x, y, vx, vy, r, ttl }

    let dragStartNode = null;
    let hoverX = 480, hoverY = 270;
    let spent = 0;
    let maxStress = 0;
    let winTimer = 0;
    let failMsg = '';
    let simTime = 0;
    let waterT = 0;
    let creakCool = 0;

    function curSpan() { return SPANS[spanIdx]; }
    function leftBankX() { return gx(curSpan().leftCol); }
    function rightBankX() { return gx(curSpan().rightCol); }
    function leftDeckY() { return gy(curSpan().leftRow); }
    function rightDeckY() { return gy(curSpan().rightRow); }

    function findNodeNear(x, y, rad = 18) {
      let best = null, bestD = rad;
      for (const n of nodes) {
        const d = dist(n.x, n.y, x, y);
        if (d < bestD) { bestD = d; best = n; }
      }
      return best;
    }

    function snapPoint(x, y) {
      const ex = findNodeNear(x, y, 20);
      if (ex) return { x: ex.x, y: ex.y, node: ex };
      const sx = Math.round((x - GX0) / GRID) * GRID + GX0;
      const sy = Math.round((y - GY0) / GRID) * GRID + GY0;
      return { x: clamp(sx, GX0, GX0 + 20 * GRID), y: clamp(sy, GY0, RIVER_Y - 24), node: null };
    }

    function getOrCreateNode(x, y, pinned = false) {
      const ex = findNodeNear(x, y, 10);
      if (ex) return ex;
      const n = { id: nodes.length, x, y, ix: x, iy: y, px: x, py: y, vx: 0, vy: 0, pinned };
      nodes.push(n);
      return n;
    }

    function recalcBudget() {
      spent = 0;
      for (const b of beams) spent += b.cost;
    }

    function addBeam(n1, n2, matKey, silent = false) {
      if (!n1 || !n2 || n1 === n2) return false;
      const m = MATS[matKey];
      if (!m) return false;
      const len = dist(n1.x, n1.y, n2.x, n2.y);
      if (len < 16 || len > m.maxLen + 2) return false;

      // Check existing beam between same nodes
      const existIdx = beams.findIndex(b => (b.a === n1 && b.b === n2) || (b.a === n2 && b.b === n1));
      const costDelta = existIdx >= 0 ? (m.cost - beams[existIdx].cost) : m.cost;
      if (spent + costDelta > curSpan().budget) {
        if (!silent) {
          g.fx('hit');
          g.popup(480, 120, 'OVER BUDGET!', '#f87171');
        }
        return false;
      }

      if (existIdx >= 0) {
        beams[existIdx].mat = matKey;
        beams[existIdx].cost = m.cost;
        beams[existIdx].restLen = len;
      } else {
        const beam = { a: n1, b: n2, mat: matKey, restLen: len, stress: 0, broken: false, cost: m.cost };
        beams.push(beam);
        history.push(beam);
      }
      recalcBudget();
      if (!silent) g.fx('tap');
      return true;
    }

    function pruneOrphans() {
      const used = new Set();
      for (const b of beams) { used.add(b.a); used.add(b.b); }
      nodes = nodes.filter(n => n.pinned || used.has(n));
    }

    function removeBeamAt(x, y) {
      let bestIdx = -1, bestD = 15;
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        const d = pointSegDist(x, y, b.a.x, b.a.y, b.b.x, b.b.y);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      if (bestIdx >= 0) {
        beams.splice(bestIdx, 1);
        pruneOrphans();
        recalcBudget();
        g.fx('click');
        return true;
      }
      return false;
    }

    function pointSegDist(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1;
      const l2 = dx * dx + dy * dy || 1;
      const u = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
      return dist(px, py, x1 + u * dx, y1 + u * dy);
    }

    function autoLayRoad() {
      const sp = curSpan();
      const segs = Math.ceil((sp.rightCol - sp.leftCol) / 2);
      let prev = findNodeNear(gx(sp.leftCol), gy(sp.leftRow), 12);
      for (let i = 1; i <= segs; i++) {
        const u = i / segs;
        const nx = Math.round(lerp(sp.leftCol, sp.rightCol, u));
        const ny = Math.round(lerp(sp.leftRow, sp.rightRow, u));
        const next = getOrCreateNode(gx(nx), gy(ny), false);
        addBeam(prev, next, 'road', true);
        prev = next;
      }
      recalcBudget();
    }

    function spawnVehicles() {
      const sp = curSpan();
      vehicles = [];
      const ly = leftDeckY();
      const lx = leftBankX();
      sp.vehicles.forEach((type, idx) => {
        const spec = VEH_SPECS[type];
        vehicles.push({
          type,
          spec,
          x: lx - 58 - idx * 104,
          y: ly - spec.h / 2 - 4,
          vx: 0,
          vy: 0,
          angle: 0,
          wheelRot: 0,
          safe: false,
          crashed: false
        });
      });
    }

    function loadSpan(idx) {
      spanIdx = idx;
      modeState = 'build';
      nodes = [];
      beams = [];
      history = [];
      splinters = [];
      dragStartNode = null;
      maxStress = 0;
      failMsg = '';
      winTimer = 0;
      simTime = 0;

      const sp = curSpan();
      for (const [col, row] of sp.anchors) {
        getOrCreateNode(gx(col), gy(row), true);
      }
      if (sp.preRoad) autoLayRoad();
      tool = sp.preRoad ? 'wood' : 'road';
      recalcBudget();
      spawnVehicles();
    }

    function startTest() {
      if (modeState !== 'build') {
        stopTestToEdit();
        return;
      }
      const roadCount = beams.filter(b => b.mat === 'road').length;
      if (roadCount === 0) {
        g.popup(480, 180, 'Lay a Road Deck across the canyon first!', '#fde047');
        g.fx('hit');
        return;
      }
      modeState = 'test';
      maxStress = 0;
      simTime = 0;
      failMsg = '';
      splinters = [];
      for (const n of nodes) {
        n.ix = n.x; n.iy = n.y;
        n.px = n.x; n.py = n.y;
        n.vx = 0; n.vy = 0;
      }
      for (const b of beams) {
        b.restLen = dist(b.a.x, b.a.y, b.b.x, b.b.y);
        b.stress = 0;
        b.broken = false;
      }
      spawnVehicles();
      g.fx('click');
    }

    function stopTestToEdit() {
      modeState = 'build';
      failMsg = '';
      splinters = [];
      for (const n of nodes) {
        n.x = n.ix; n.y = n.iy;
        n.px = n.ix; n.py = n.iy;
        n.vx = 0; n.vy = 0;
      }
      for (const b of beams) {
        b.stress = 0;
        b.broken = false;
      }
      spawnVehicles();
      g.fx('click');
    }

    function sampleDeckHeight(wx, wy) {
      const lx = leftBankX(), rx = rightBankX();
      const ly = leftDeckY(), ry = rightDeckY();
      let bestY = null;
      let hitBeam = null;
      let hitU = 0;

      // Solid left & right cliff banks
      if (wx <= lx + 2 && wy <= ly + 28) {
        bestY = ly;
      }
      if (wx >= rx - 2 && wy <= ry + 28) {
        bestY = ry;
      }

      // Check unbroken Road Deck beams
      for (const b of beams) {
        if (b.broken || b.mat !== 'road') continue;
        const minX = Math.min(b.a.x, b.b.x) - 3;
        const maxX = Math.max(b.a.x, b.b.x) + 3;
        if (wx < minX || wx > maxX) continue;
        const dx = b.b.x - b.a.x;
        if (Math.abs(dx) < 6) continue;
        const u = clamp((wx - b.a.x) / dx, 0, 1);
        const sy = lerp(b.a.y, b.b.y, u);
        if (sy >= wy - 28 && sy <= wy + 40) {
          if (bestY === null || sy < bestY) {
            bestY = sy;
            hitBeam = b;
            hitU = u;
          }
        }
      }
      return { y: bestY, beam: hitBeam, u: hitU };
    }

    function stepPhysics(dt) {
      simTime += dt;
      const SUB = 4;
      const h = dt / SUB;
      const GRAV = 340;
      const ITERS = 7;

      for (let s = 0; s < SUB; s++) {
        // Save previous node positions & apply gravity
        for (const n of nodes) {
          n.px = n.x;
          n.py = n.y;
          if (n.pinned) continue;
          n.vy += GRAV * 0.34 * h; // self-weight of bridge joints
          n.x += n.vx * h;
          n.y += n.vy * h;
        }

        // Apply vehicle gravity & road wheel contact loads onto nodes
        for (const v of vehicles) {
          if (v.safe || v.crashed) continue;
          const sp = v.spec;
          const halfWB = sp.wb * 0.5;
          const wheelY = v.y + sp.h * 0.5 + 4;
          const rHit = sampleDeckHeight(v.x - halfWB, wheelY);
          const fHit = sampleDeckHeight(v.x + halfWB, wheelY);

          if (rHit.y !== null || fHit.y !== null) {
            const y1 = rHit.y !== null ? rHit.y : fHit.y;
            const y2 = fHit.y !== null ? fHit.y : rHit.y;
            const targetY = (y1 + y2) * 0.5 - sp.h * 0.5 - 4;
            const targetAng = Math.atan2(y2 - y1, sp.wb);
            v.angle = lerp(v.angle, clamp(targetAng, -0.58, 0.58), 0.28);
            if (v.y > targetY - 2) {
              v.y = targetY;
              v.vy = Math.min(0, v.vy);
            }
            // Drive forward across deck (slower uphill)
            const drive = sp.speed * clamp(1 - Math.sin(v.angle) * 0.65, 0.45, 1.25);
            v.vx = lerp(v.vx, drive, 0.14);
            v.x += v.vx * h;
            v.wheelRot += v.vx * h * 0.12;

            // Transfer REAL weight onto supporting road deck beam endpoints!
            const wheelLoad = sp.mass * GRAV * 0.52;
            if (rHit.beam && !rHit.beam.broken) {
              if (!rHit.beam.a.pinned) rHit.beam.a.y += wheelLoad * (1 - rHit.u) * h * h * 1.9;
              if (!rHit.beam.b.pinned) rHit.beam.b.y += wheelLoad * rHit.u * h * h * 1.9;
            }
            if (fHit.beam && !fHit.beam.broken) {
              if (!fHit.beam.a.pinned) fHit.beam.a.y += wheelLoad * (1 - fHit.u) * h * h * 1.9;
              if (!fHit.beam.b.pinned) fHit.beam.b.y += wheelLoad * fHit.u * h * h * 1.9;
            }
          } else {
            // Free fall into canyon!
            v.vy += GRAV * h;
            v.x += v.vx * h;
            v.y += v.vy * h;
            v.angle = clamp(v.angle + 1.1 * h, -1.2, 1.3);
          }

          // Check finish line on right cliff!
          if (v.x >= rightBankX() + 48 && v.y < rightDeckY() + 25) {
            v.safe = true;
            g.fx('score');
            playChord(g, [67, 71, 74], 0.25, 'triangle', 0.22);
            g.burst(v.x, v.y, '#4ade80', 18);
            const cCols = ['#fde047', '#38bdf8', '#4ade80', '#f472b6', '#fb923c', '#ffffff'];
            for (let k = 0; k < 28; k++) {
              confetti.push({
                x: rightBankX() + 54 + rand(-22, 22), y: rightDeckY() - 28,
                vx: rand(-140, 140), vy: rand(-290, -110),
                rot: rand(0, TAU), vr: rand(-9, 9),
                col: cCols[k % cCols.length], w: rand(5, 9), h: rand(3, 6), ttl: rand(1.1, 2.0)
              });
            }
          }
          // Check river plunge!
          if (v.y > RIVER_Y - 4) {
            v.crashed = true;
            modeState = 'failed';
            failMsg = `${sp.label} plunged into the river! Press Space to edit.`;
            g.fx('boom');
            playNote(g, 36, 0.3, 'sine', 0.26);
            g.shake(8);
            g.burst(v.x, RIVER_Y, '#38bdf8', 26);
            for (let k = 0; k < 22; k++) {
              splashes.push({
                x: v.x + rand(-24, 24), y: RIVER_Y,
                vx: rand(-130, 130), vy: rand(-260, -85),
                r: rand(3, 6.5), ttl: rand(0.6, 1.1)
              });
            }
          }
        }

        // PBD Truss Constraint Solver (rigid triangles, real stress & snapping!)
        let frameHotStress = 0;
        for (let it = 0; it < ITERS; it++) {
          for (const b of beams) {
            if (b.broken) continue;
            const mat = MATS[b.mat];
            const dx = b.b.x - b.a.x;
            const dy = b.b.y - b.a.y;
            const d = Math.hypot(dx, dy) || 0.0001;
            const diff = d - b.restLen;

            // Steel cables only resist tension
            if (mat.tensionOnly && diff <= 0) continue;

            const wA = b.a.pinned ? 0 : 1;
            const wB = b.b.pinned ? 0 : 1;
            const wSum = wA + wB;
            if (wSum === 0) continue;

            const corr = (diff / d) * mat.stiff / wSum;
            if (wA) { b.a.x += dx * corr * wA; b.a.y += dy * corr * wA; }
            if (wB) { b.b.x -= dx * corr * wB; b.b.y -= dy * corr * wB; }

            if (it === 0) {
              const strain = Math.abs(diff) / (b.restLen * mat.maxStrain);
              b.stress = lerp(b.stress, strain, 0.28);
              if (b.stress > frameHotStress) frameHotStress = b.stress;
              if (b.stress > maxStress) maxStress = b.stress;
              if (b.stress >= 1.0 && simTime > 0.14) {
                b.broken = true;
                totalSnaps++;
                g.fx('boom');
                playNote(g, b.mat === 'steel' ? 52 : 39, 0.18, 'sawtooth', 0.24);
                g.shake(6);
                const mx = (b.a.x + b.b.x) * 0.5, my = (b.a.y + b.b.y) * 0.5;
                g.burst(mx, my, mat.col, 14);
                splinters.push(
                  { x: mx, y: my, vx: rand(-90, -20), vy: rand(-120, -40), rot: Math.atan2(dy, dx), vr: rand(-6, 6), col: mat.col, len: b.restLen * 0.44, ttl: 1.4 },
                  { x: mx, y: my, vx: rand(20, 90), vy: rand(-120, -40), rot: Math.atan2(dy, dx), vr: rand(-6, 6), col: mat.col, len: b.restLen * 0.44, ttl: 1.4 }
                );
              }
            }
          }
        }
        // Live structural stress-creak audio when beams groan under heavy load!
        if (s === 0 && frameHotStress > 0.62 && creakCool <= 0) {
          creakCool = clamp(0.32 - (frameHotStress - 0.62) * 0.45, 0.11, 0.30);
          playNote(g, 42 + Math.round(frameHotStress * 14), 0.11, 'sawtooth', 0.11);
        }

        // Update velocities from PBD displacements with crisp structural damping
        for (const n of nodes) {
          if (n.pinned) { n.vx = 0; n.vy = 0; continue; }
          n.vx = ((n.x - n.px) / h) * 0.965;
          n.vy = ((n.y - n.py) / h) * 0.965;
          if (n.y > RIVER_Y + 30) { n.y = RIVER_Y + 30; n.vy *= -0.2; }
        }
      }

      // Check all vehicles crossed safely!
      if (modeState === 'test' && vehicles.length && vehicles.every(v => v.safe)) {
        modeState = 'won';
        winTimer = 1.8;
        spansCleared++;
        const sp = curSpan();
        const budgetBonus = Math.max(0, Math.round((sp.budget - spent) * 0.5));
        const stressBonus = Math.round(clamp(1 - maxStress, 0, 1) * 400);
        const spanPts = 1000 + budgetBonus + stressBonus;
        score += spanPts;
        g.score(score);
        g.fx('clear');
        playChord(g, [60, 64, 67, 72, 76], 0.55, 'triangle', 0.28);
        g.popup(480, 170, `SPAN CLEARED! +${spanPts}`, '#4ade80');
        g.burst(rightBankX() + 55, rightDeckY() - 28, '#fde047', 30);
        const cCols = ['#fde047', '#38bdf8', '#4ade80', '#f472b6', '#fb923c', '#ffffff'];
        for (let k = 0; k < 44; k++) {
          confetti.push({
            x: 480 + rand(-240, 240), y: 120 + rand(-40, 40),
            vx: rand(-160, 160), vy: rand(-220, -40),
            rot: rand(0, TAU), vr: rand(-10, 10),
            col: cCols[k % cCols.length], w: rand(6, 10), h: rand(3, 6), ttl: rand(1.3, 2.2)
          });
        }

        if (spansCleared >= 1 && beams.every(b => !b.broken)) g.medal(0);
        if (spansCleared >= 4) g.medal(1);
        if (spansCleared >= SPANS.length || (sp.vehicles.includes('truck') && maxStress < 0.65)) g.medal(2);
      }
    }

    function stressColor(s, mat) {
      if (modeState === 'build') return MATS[mat].col;
      if (s < 0.45) return '#22c55e';
      if (s < 0.78) return '#f59e0b';
      return '#ef4444';
    }

    loadSpan(0);

    return {
      key(code) {
        if (code === 'Space' || code === 'Enter') {
          if (modeState === 'won') {
            if (spanIdx + 1 < SPANS.length) loadSpan(spanIdx + 1);
            else g.over('Master Bridge Engineer!', `All ${SPANS.length} Canyon Spans Built · Score ${score}`);
          } else {
            startTest();
          }
          return;
        }
        if (modeState !== 'build') return;
        if (code === 'Digit1') { tool = 'road'; g.fx('click'); }
        else if (code === 'Digit2') { tool = 'wood'; g.fx('click'); }
        else if (code === 'Digit3') { tool = 'steel'; g.fx('click'); }
        else if (code === 'Digit4' || code === 'KeyE') { tool = 'erase'; g.fx('click'); }
        else if (code === 'KeyZ' && beams.length) {
          beams.pop(); pruneOrphans(); recalcBudget(); g.fx('click');
        } else if (code === 'KeyC') {
          beams = []; pruneOrphans(); recalcBudget(); g.fx('click');
        } else if (code === 'KeyH') {
          autoLayRoad(); g.fx('click');
        }
      },
      pointer(type, x, y, button) {
        hoverX = x; hoverY = y;

        // Top toolbar clicks
        if (type === 'down' && y <= 62) {
          if (hud.hitRect(x, y, 16, 12, 114, 38)) { tool = 'road'; g.fx('click'); return; }
          if (hud.hitRect(x, y, 136, 12, 114, 38)) { tool = 'wood'; g.fx('click'); return; }
          if (hud.hitRect(x, y, 256, 12, 114, 38)) { tool = 'steel'; g.fx('click'); return; }
          if (hud.hitRect(x, y, 376, 12, 74, 38)) { tool = 'erase'; g.fx('click'); return; }
          if (hud.hitRect(x, y, 456, 12, 66, 38) && modeState === 'build') {
            if (beams.length) { beams.pop(); pruneOrphans(); recalcBudget(); g.fx('click'); }
            return;
          }
          if (hud.hitRect(x, y, 528, 12, 84, 38) && modeState === 'build') {
            autoLayRoad(); g.fx('click'); return;
          }
          if (hud.hitRect(x, y, 822, 12, 122, 38)) {
            startTest(); return;
          }
          return;
        }

        if (modeState !== 'build') {
          if (type === 'down' && modeState === 'failed') stopTestToEdit();
          return;
        }

        if (type === 'down') {
          if (button === 2 || tool === 'erase') {
            removeBeamAt(x, y);
            return;
          }
          const snapped = snapPoint(x, y);
          // Start dragging from an existing node (or anchor!)
          if (snapped.node) {
            dragStartNode = snapped.node;
          } else {
            // Also allow starting from closest existing node within 24px
            const near = findNodeNear(x, y, 26);
            if (near) dragStartNode = near;
          }
        } else if (type === 'up' && dragStartNode) {
          const m = MATS[tool] || MATS.wood;
          let tx = x, ty = y;
          const d = dist(dragStartNode.x, dragStartNode.y, tx, ty);
          if (d > m.maxLen) {
            const ang = Math.atan2(ty - dragStartNode.y, tx - dragStartNode.x);
            tx = dragStartNode.x + Math.cos(ang) * m.maxLen;
            ty = dragStartNode.y + Math.sin(ang) * m.maxLen;
          }
          const snapped = snapPoint(tx, ty);
          if (dist(dragStartNode.x, dragStartNode.y, snapped.x, snapped.y) >= 18) {
            const endNode = snapped.node || getOrCreateNode(snapped.x, snapped.y, false);
            if (!addBeam(dragStartNode, endNode, tool)) pruneOrphans();
          }
          dragStartNode = null;
        }
      },
      update(dt) {
        waterT += dt;
        if (creakCool > 0) creakCool -= dt;
        for (let i = splinters.length - 1; i >= 0; i--) {
          const sp = splinters[i];
          sp.vy += 420 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.rot += sp.vr * dt;
          sp.ttl -= dt;
          if (sp.ttl <= 0) splinters.splice(i, 1);
        }
        for (let i = confetti.length - 1; i >= 0; i--) {
          const cf = confetti[i];
          cf.vy += 320 * dt;
          cf.vx *= Math.pow(0.45, dt);
          cf.x += cf.vx * dt;
          cf.y += cf.vy * dt;
          cf.rot += cf.vr * dt;
          cf.ttl -= dt;
          if (cf.ttl <= 0) confetti.splice(i, 1);
        }
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sl = splashes[i];
          sl.vy += 520 * dt;
          sl.x += sl.vx * dt;
          sl.y += sl.vy * dt;
          sl.ttl -= dt;
          if (sl.ttl <= 0) splashes.splice(i, 1);
        }
        if (modeState === 'test') {
          stepPhysics(dt);
        } else if (modeState === 'won') {
          winTimer -= dt;
          if (winTimer <= 0) {
            if (spanIdx + 1 < SPANS.length) loadSpan(spanIdx + 1);
            else g.over('Master Bridge Engineer!', `All ${SPANS.length} Canyon Spans Cleared · Score ${score}`);
          }
        }
      },
      draw() {
        const sp = curSpan();
        const lx = leftBankX(), rx = rightBankX();
        const ly = leftDeckY(), ry = rightDeckY();

        // 1. Alpine Canyon Sky & Distant Mountains
        const skyG = c.createLinearGradient(0, 62, 0, RIVER_Y);
        skyG.addColorStop(0, '#0ea5e9');
        skyG.addColorStop(0.55, '#7dd3fc');
        skyG.addColorStop(1, '#fef3c7');
        c.fillStyle = skyG;
        c.fillRect(0, 62, 960, RIVER_Y - 62);

        // Layered alpine peaks & soft drifting clouds
        c.fillStyle = '#3b82f644';
        c.beginPath();
        c.moveTo(0, RIVER_Y);
        for (let x = 0; x <= 960; x += 80) {
          c.lineTo(x, 250 + Math.sin(x * 0.011 + spanIdx) * 54 + Math.cos(x * 0.023) * 28);
        }
        c.lineTo(960, RIVER_Y);
        c.closePath();
        c.fill();

        // Warm drifting alpine clouds
        for (let i = 0; i < 4; i++) {
          const cx2 = ((i * 250 + waterT * 10) % 1080) - 60;
          const cy2 = 96 + (i % 2) * 38;
          rr(c, cx2, cy2, 96, 22, 11, 'rgba(255,255,255,0.58)');
          rr(c, cx2 + 18, cy2 - 12, 54, 20, 10, 'rgba(255,255,255,0.72)');
        }

        // Blueprint grid overlay during Build Mode
        if (modeState === 'build') {
          c.strokeStyle = 'rgba(15,23,42,0.10)';
          c.lineWidth = 1;
          for (let x = GX0; x <= 900; x += GRID) {
            c.beginPath(); c.moveTo(x, GY0); c.lineTo(x, RIVER_Y); c.stroke();
          }
          for (let y = GY0; y <= RIVER_Y; y += GRID) {
            c.beginPath(); c.moveTo(GX0, y); c.lineTo(840, y); c.stroke();
          }
        }

        // Animated Turquoise Canyon River
        const rivG = c.createLinearGradient(0, RIVER_Y, 0, 540);
        rivG.addColorStop(0, '#0284c7');
        rivG.addColorStop(1, '#0c4a6e');
        c.fillStyle = rivG;
        c.fillRect(0, RIVER_Y, 960, 540 - RIVER_Y);
        c.strokeStyle = 'rgba(186,230,253,0.45)';
        c.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const wx = ((i * 94 + waterT * 36) % 1020) - 40;
          const wy = RIVER_Y + 12 + (i % 3) * 18;
          c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 38, wy); c.stroke();
        }

        // Left & Right Sandstone Cliffs + Strata + Pine Trees + Road Approaches
        function drawPine(tx, ty, sc) {
          c.fillStyle = '#713f12';
          c.fillRect(tx - 3 * sc, ty - 10 * sc, 6 * sc, 10 * sc);
          c.fillStyle = '#14532d';
          for (let l = 0; l < 3; l++) {
            const w = (18 - l * 3.5) * sc;
            const y0 = ty - (10 + l * 10) * sc;
            c.beginPath();
            c.moveTo(tx - w, y0); c.lineTo(tx, y0 - 17 * sc); c.lineTo(tx + w, y0);
            c.closePath(); c.fill();
          }
        }
        function drawCliff(x0, x1, topY, isLeft) {
          const cg = c.createLinearGradient(0, topY, 0, 540);
          cg.addColorStop(0, '#a16207');
          cg.addColorStop(0.5, '#78350f');
          cg.addColorStop(1, '#451a03');
          c.fillStyle = cg;
          c.beginPath();
          if (isLeft) {
            c.moveTo(x0, topY); c.lineTo(x1, topY);
            c.lineTo(x1 + 14, topY + 72); c.lineTo(x1 - 8, 540); c.lineTo(x0, 540);
          } else {
            c.moveTo(x0, topY); c.lineTo(x1, topY);
            c.lineTo(x1, 540); c.lineTo(x0 + 8, 540); c.lineTo(x0 - 14, topY + 72);
          }
          c.closePath();
          c.fill();
          // Sandstone strata lines
          c.fillStyle = 'rgba(254,215,170,0.09)';
          for (let sy = topY + 26; sy < 520; sy += 34) {
            c.fillRect(x0, sy, Math.max(0, x1 - x0 - 4), 8);
          }
          // Pine trees on canyon rim
          if (isLeft && x1 > 120) { drawPine(54, topY - 4, 1.05); drawPine(102, topY - 4, 0.8); }
          if (!isLeft && 960 - x0 > 130) { drawPine(906, topY - 4, 1.1); drawPine(852, topY - 4, 0.85); }
          // Green grass lip & asphalt approach road
          c.fillStyle = '#15803d';
          c.fillRect(x0, topY, x1 - x0, 10);
          c.fillStyle = '#334155';
          c.fillRect(x0, topY - 4, x1 - x0, 7);
        }
        drawCliff(0, lx, ly, true);
        drawCliff(rx, 960, ry, false);

        // Central Stone Piers (if span has them)
        if (sp.piers) {
          for (const [pc, pr] of sp.piers) {
            const px = gx(pc), py = gy(pr);
            rr(c, px - 18, py, 36, 540 - py, 4, '#64748b', '#334155', 2);
            rr(c, px - 22, py - 4, 44, 12, 3, '#94a3b8', '#334155', 1.5);
          }
        }
        // Steel Suspension Towers (if span has them)
        if (sp.towers) {
          for (const [tc, trTop, trBot] of sp.towers) {
            const tx = gx(tc), y1 = gy(trTop), y2 = gy(trBot);
            c.strokeStyle = '#334155';
            c.lineWidth = 10;
            c.beginPath(); c.moveTo(tx, y1); c.lineTo(tx, y2); c.stroke();
            c.strokeStyle = '#94a3b8';
            c.lineWidth = 3;
            c.beginPath(); c.moveTo(tx, y1); c.lineTo(tx, y2); c.stroke();
          }
        }

        // Checkered Finish Flag on Right Cliff
        const fx = rx + 54, fy = ry - 4;
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 46); c.stroke();
        rr(c, fx, fy - 46, 30, 18, 2, '#22c55e', '#ffffff', 1.5);
        txt(c, 'END', fx + 15, fy - 37, 9, '#06121f', 'center', 900);

        // Dashed Starter Truss Hint on Span 1
        if (modeState === 'build' && sp.guideTris && beams.length <= 4) {
          c.save();
          c.setLineDash([6, 6]);
          c.strokeStyle = 'rgba(250,204,21,0.72)';
          c.lineWidth = 2.5;
          for (const [c1, r1, c2, r2] of sp.guideTris) {
            c.beginPath(); c.moveTo(gx(c1), gy(r1)); c.lineTo(gx(c2), gy(r2)); c.stroke();
          }
          c.restore();
          txt(c, 'Drag Wood Struts along dashed triangles to brace!', 480, 198, 14, '#0f172a', 'center', 800);
        }

        // 2. Draw Bridge Beams (Wood, Steel, Road) with Live Stress Colors!
        for (const b of beams) {
          if (b.broken) continue;
          const m = MATS[b.mat];
          const col = stressColor(b.stress, b.mat);
          c.lineCap = 'round';
          // Outline
          c.strokeStyle = '#0f172a';
          c.lineWidth = m.width + 3;
          c.beginPath(); c.moveTo(b.a.x, b.a.y); c.lineTo(b.b.x, b.b.y); c.stroke();
          // Main colored beam
          c.strokeStyle = col;
          c.lineWidth = m.width;
          c.beginPath(); c.moveTo(b.a.x, b.a.y); c.lineTo(b.b.x, b.b.y); c.stroke();
          // Yellow road lane stripe
          if (b.mat === 'road') {
            c.save();
            c.setLineDash([7, 7]);
            c.strokeStyle = modeState === 'build' ? '#facc15' : '#ffffffaa';
            c.lineWidth = 1.6;
            c.beginPath(); c.moveTo(b.a.x, b.a.y); c.lineTo(b.b.x, b.b.y); c.stroke();
            c.restore();
          }
        }

        // Flying broken beam splinters, river splash droplets & victory confetti!
        for (const sp2 of splinters) {
          c.save();
          c.translate(sp2.x, sp2.y);
          c.rotate(sp2.rot);
          c.strokeStyle = sp2.col;
          c.lineWidth = 5;
          c.beginPath(); c.moveTo(-sp2.len / 2, 0); c.lineTo(sp2.len / 2, 0); c.stroke();
          c.restore();
        }
        for (const sl of splashes) {
          c.save();
          c.globalAlpha = clamp(sl.ttl * 1.4, 0, 1);
          c.fillStyle = '#bae6fd';
          c.beginPath(); c.arc(sl.x, sl.y, sl.r, 0, TAU); c.fill();
          c.restore();
        }
        for (const cf of confetti) {
          c.save();
          c.globalAlpha = clamp(cf.ttl * 1.4, 0, 1);
          c.translate(cf.x, cf.y);
          c.rotate(cf.rot);
          c.fillStyle = cf.col;
          c.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
          c.restore();
        }
        // Live Poly Bridge style peak-stress % readout over the highest-stressed beam
        if (modeState === 'test') {
          let hotBeam = null;
          for (const b of beams) {
            if (!b.broken && b.stress > 0.35 && (!hotBeam || b.stress > hotBeam.stress)) hotBeam = b;
          }
          if (hotBeam) {
            const hx = (hotBeam.a.x + hotBeam.b.x) * 0.5;
            const hy = (hotBeam.a.y + hotBeam.b.y) * 0.5 - 18;
            const pct = Math.min(99, Math.round(hotBeam.stress * 100));
            const pCol = hotBeam.stress > 0.78 ? '#ef4444' : hotBeam.stress > 0.45 ? '#f59e0b' : '#22c55e';
            rr(c, hx - 22, hy - 10, 44, 18, 6, 'rgba(9,14,26,0.88)', pCol, 1.4);
            txt(c, pct + '%', hx, hy, 10, pCol, 'center', 900);
          }
        }

        // Live Drag Preview Beam during Build Mode
        if (modeState === 'build' && dragStartNode && MATS[tool]) {
          const m = MATS[tool];
          let tx = hoverX, ty = hoverY;
          const d = dist(dragStartNode.x, dragStartNode.y, tx, ty);
          if (d > m.maxLen) {
            const ang = Math.atan2(ty - dragStartNode.y, tx - dragStartNode.x);
            tx = dragStartNode.x + Math.cos(ang) * m.maxLen;
            ty = dragStartNode.y + Math.sin(ang) * m.maxLen;
          }
          const sn = snapPoint(tx, ty);
          const ok = spent + m.cost <= sp.budget;
          c.save();
          c.setLineDash([8, 6]);
          c.strokeStyle = ok ? m.col : '#ef4444';
          c.lineWidth = m.width;
          c.beginPath(); c.moveTo(dragStartNode.x, dragStartNode.y); c.lineTo(sn.x, sn.y); c.stroke();
          c.restore();
          c.beginPath(); c.arc(sn.x, sn.y, 7, 0, TAU);
          c.fillStyle = ok ? '#ffffff' : '#ef4444'; c.fill();
          txt(c, '$' + m.cost, (dragStartNode.x + sn.x) / 2, (dragStartNode.y + sn.y) / 2 - 14, 12, '#0f172a', 'center', 900);
        }

        // 3. Draw Structural Joint Nodes & Bolted Anchor Plates
        for (const n of nodes) {
          const r = n.pinned ? 8.5 : 5.5;
          c.beginPath(); c.arc(n.x, n.y, r, 0, TAU);
          c.fillStyle = n.pinned ? '#facc15' : '#e2e8f0';
          c.fill();
          c.lineWidth = 2.2;
          c.strokeStyle = '#0f172a';
          c.stroke();
          if (n.pinned) {
            c.beginPath(); c.arc(n.x, n.y, 3, 0, TAU); c.fillStyle = '#0f172a'; c.fill();
          }
        }

        // 4. Draw Vehicles (Cars, Vans, Heavy Dump Trucks)
        for (const v of vehicles) {
          const s = v.spec;
          c.save();
          c.translate(v.x, v.y);
          c.rotate(v.angle);
          // Chassis body
          rr(c, -s.w / 2, -s.h / 2, s.w, s.h - 4, 6, s.col, '#0f172a', 2);
          // Cabin window / truck bed
          if (v.type === 'truck') {
            rr(c, -s.w / 2 + 4, -s.h / 2 - 6, s.w * 0.56, s.h * 0.62, 4, '#f59e0b', '#0f172a', 1.8);
            rr(c, s.w * 0.14, -s.h / 2 + 3, s.w * 0.28, 12, 3, '#bae6fd', '#0f172a', 1.2);
          } else {
            rr(c, -s.w * 0.24, -s.h / 2 - 8, s.w * 0.54, 12, 4, s.roof, '#0f172a', 1.5);
          }
          // Wheels
          for (const wx of [-s.wb * 0.5, s.wb * 0.5]) {
            c.beginPath(); c.arc(wx, s.h * 0.5 - 2, 8.5, 0, TAU);
            c.fillStyle = '#0f172a'; c.fill();
            c.beginPath(); c.arc(wx, s.h * 0.5 - 2, 4, 0, TAU);
            c.fillStyle = '#cbd5e1'; c.fill();
          }
          c.restore();
        }

        // 5. Top Architect Toolbar & Budget HUD
        c.fillStyle = '#0b1120';
        c.fillRect(0, 0, 960, 62);
        c.strokeStyle = 'rgba(255,255,255,0.14)';
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(0, 62); c.lineTo(960, 62); c.stroke();

        hud.button(16, 12, 114, 38, '1 ROAD $110', tool === 'road', '#94a3b8');
        hud.button(136, 12, 114, 38, '2 WOOD $65', tool === 'wood', '#f59e0b');
        hud.button(256, 12, 114, 38, '3 STEEL $155', tool === 'steel', '#38bdf8');
        hud.button(376, 12, 74, 38, 'ERASE', tool === 'erase', '#f87171');
        hud.button(456, 12, 66, 38, 'UNDO', false, '#cbd5e1');
        hud.button(528, 12, 84, 38, 'AUTO-RD', false, '#a78bfa');

        // Budget & Span Info Pill
        const rem = sp.budget - spent;
        txt(c, `SPAN ${spanIdx + 1}/${SPANS.length}: ${sp.name}`, 716, 22, 12, '#e2e8f0', 'center', 800);
        txt(c, `BUDGET $${spent} / $${sp.budget}`, 716, 44, 13, rem < 120 ? '#f87171' : '#4ade80', 'center', 800);

        hud.button(822, 12, 122, 38, modeState === 'build' ? 'TEST [SPACE]' : 'EDIT [SPACE]', modeState !== 'build', modeState === 'build' ? '#22c55e' : '#facc15');

        // Live Stress Gauge & Footer
        if (modeState === 'test' || modeState === 'won') {
          hud.panel(18, 486, 264, 40, 10);
          txt(c, 'PEAK STRESS', 76, 507, 11, '#94a3b8', 'center', 800);
          hud.bar(130, 499, 138, 14, clamp(maxStress, 0, 1), maxStress > 0.78 ? '#ef4444' : maxStress > 0.45 ? '#f59e0b' : '#22c55e');
        } else {
          txt(c, 'Drag from any yellow anchor or joint to place beams · Right-click to delete · Build triangles to carry heavy trucks!', 480, 514, 12, '#e0f2fe', 'center', 700);
        }

        if (modeState === 'failed') {
          hud.banner('BRIDGE COLLAPSED!', failMsg, 0.96, '#ef4444');
        } else if (modeState === 'won') {
          hud.banner('SPAN CERTIFIED!', `Peak Stress ${Math.round(maxStress * 100)}% · Loading Next Canyon...`, 0.96, '#4ade80');
        }
      }
    };
  }

  registerGame({
    id: 'bridge',
    title: 'Span Engineer',
    cat: 'Puzzle',
    counterpart: 'Poly Bridge',
    create: createBridge,
    description: 'Design load-bearing truss and suspension bridges within budget, then test cars and heavy dump trucks under live stress physics.',
    guide: 'Drag|Place beam from node,Right-click|Delete beam,1 2 3|Road / Wood / Steel,Z|Undo,H|Auto-Road,Space|Test / Edit',
    modes: ['8 Canyon Spans', 'Heavy Convoy'],
    modeDetails: [
      'Engineer 8 escalating canyons from Creek Crossing to Grand Viaduct with sedans, vans and heavy dump trucks.',
      'Multi-vehicle convoys put extreme simultaneous stress on every truss and steel cable.'
    ],
    mastery: [
      'Triangles distribute load cleanly! Use cheap Wood Struts for compression trusses and Steel Cables for long tension spans.',
      'Complete Span 1 without snapping a single beam',
      'Complete 4 Canyon Spans under budget',
      'Complete all 8 Spans or keep peak stress below 65% under a Dump Truck'
    ],
    playTips: 'Press Space anytime during a test to jump straight back to Edit Mode with your bridge intact — reinforce beams that glow crimson!',
    aliases: 'poly bridge builder physics truss engineering structural canyon truck cable puzzle',
    soundBank: 1,
    controller: ['Space', 'Digit1', 'Digit2', 'Digit3', 'KeyZ', 'KeyH'],
    cover(h) {
      const { c, rect, path, line, dot, grad, sky, glow, rr } = h;
      sky('#0284c7', '#7dd3fc', '#fde68a');
      glow(470, 82, 110, '#fef08aaa');
      // Distant alpine ridges
      path([0, 230, 120, 155, 250, 205, 385, 138, 510, 195, 600, 160, 600, 320, 0, 320], '#3b82f655');
      // River below
      rect(0, 255, 600, 65, grad(0, 255, 0, 320, '#0284c7', '#0c4a6e'));
      // Left & right cliffs
      path([0, 198, 125, 198, 145, 320, 0, 320], '#78350f');
      path([475, 198, 600, 198, 600, 320, 455, 320], '#78350f');
      rect(0, 194, 125, 8, '#16a34a');
      rect(475, 194, 125, 8, '#16a34a');
      // Glowing stressed Truss Bridge across chasm
      const topPts = [[190, 130], [260, 120], [340, 120], [410, 130]];
      const botPts = [[125, 198], [210, 204], [300, 208], [390, 204], [475, 198]];
      // Suspension cables
      line(125, 112, 125, 198, '#334155', 8);
      line(475, 112, 475, 198, '#334155', 8);
      line(125, 112, 260, 120, '#38bdf8', 3);
      line(475, 112, 340, 120, '#38bdf8', 3);
      // Wood struts with stress heatmap colors (green -> amber -> red under truck!)
      const struts = [
        [125, 198, 190, 130, '#22c55e'], [190, 130, 210, 204, '#22c55e'],
        [190, 130, 260, 120, '#f59e0b'], [210, 204, 260, 120, '#f59e0b'],
        [260, 120, 300, 208, '#ef4444'], [260, 120, 340, 120, '#ef4444'],
        [300, 208, 340, 120, '#f59e0b'], [340, 120, 390, 204, '#22c55e'],
        [340, 120, 410, 130, '#22c55e'], [390, 204, 410, 130, '#22c55e'],
        [410, 130, 475, 198, '#22c55e']
      ];
      for (const [x1, y1, x2, y2, col] of struts) line(x1, y1, x2, y2, col, 5.5);
      // Asphalt road deck
      for (let i = 0; i < botPts.length - 1; i++) {
        line(botPts[i][0], botPts[i][1], botPts[i + 1][0], botPts[i + 1][1], '#1e293b', 11);
        line(botPts[i][0], botPts[i][1], botPts[i + 1][0], botPts[i + 1][1], i === 1 || i === 2 ? '#ef4444' : '#64748b', 6);
      }
      // Bolted joint rivets
      for (const [nx, ny] of [...topPts, ...botPts]) {
        dot(nx, ny, 5.5, '#facc15');
        dot(nx, ny, 2.5, '#0f172a');
      }
      // Bright yellow Dump Truck crossing center
      rr(c, 266, 165, 68, 30, 6, '#ef4444', '#0f172a', 2.5);
      rr(c, 270, 155, 38, 20, 4, '#facc15', '#0f172a', 2);
      rr(c, 312, 170, 16, 11, 2, '#bae6fd', '#0f172a', 1.2);
      dot(280, 198, 8.5, '#0f172a'); dot(320, 198, 8.5, '#0f172a');
      dot(280, 198, 3.5, '#cbd5e1'); dot(320, 198, 3.5, '#cbd5e1');
    }
  });

  // =========================================================================
  // GAME 6: marble — Labyrinth Tilt (Wooden Labyrinth Maze)
  // =========================================================================
  function createMarble(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const speedRun = g.mode === 1;

    // Varnished Pine-Wood Playfield inside Mahogany Frame
    const BX = 144, BY = 78, BW = 672, BH = 420;
    const CELL = 42; // 16 cols x 10 rows
    const BALL_R = 11.5;

    const cx = col => BX + (col + 0.5) * CELL;
    const cy = row => BY + (row + 0.5) * CELL;
    // Wall helper: grid rect [c0, r0, cw, rh] in grid units (thin planks = 0.24 units)
    const hWall = (c0, r, len) => ({ x: BX + c0 * CELL, y: BY + r * CELL - 5, w: len * CELL, h: 10 });
    const vWall = (c0, r0, len) => ({ x: BX + c0 * CELL - 5, y: BY + r0 * CELL, w: 10, h: len * CELL });

    // 10 handcrafted authentic wooden labyrinth boards
    const MAZES = [
      {
        name: 'Pinewood Debut',
        start: [1, 1], goal: [14, 8],
        walls: [vWall(4, 0, 7), vWall(8, 3, 7), vWall(12, 0, 7)],
        holes: [[2.5, 5.5], [6, 2], [6, 7.5], [10, 4], [13.5, 3]],
        bumpers: [],
        coins: [[2, 8], [10, 1], [14, 4]],
        trail: [[1,1],[1,8.5],[4.8,8.5],[4.8,2],[7.1,1],[10.8,1],[10.8,8.5],[14,8]]
      },
      {
        name: 'Twin Switchbacks',
        start: [1, 8], goal: [14, 1],
        walls: [hWall(0, 6, 12), hWall(4, 3, 12), vWall(12, 6, 2)],
        holes: [[5, 8], [9, 7.4], [14, 8], [11, 4.5], [6, 4.5], [2, 1.5], [9, 1.4]],
        bumpers: [[13.5, 4.5], [2.5, 4.5]],
        coins: [[13.5, 8.5], [2, 4.5], [10, 1.5]],
        trail: [[1,8],[13.5,8],[13.5,4.5],[2,4.5],[2,1.5],[14,1]]
      },
      {
        name: 'Brass Pinball',
        start: [1, 4.5], goal: [14.5, 4.5],
        walls: [vWall(5, 0, 3), vWall(5, 7, 3), vWall(11, 0, 3), vWall(11, 7, 3), hWall(7, 5, 2)],
        holes: [[3, 2], [3, 8], [8, 2], [8, 8], [13, 2], [13, 8], [8, 3.6], [8, 6.4]],
        bumpers: [[4, 4.5], [6.5, 3], [6.5, 7], [9.5, 3], [9.5, 7], [12, 4.5]],
        coins: [[8, 1], [8, 9], [12, 2]],
        trail: [[1,4.5],[4,3],[8,1.5],[12,3],[14.5,4.5]]
      },
      {
        name: 'Cedar Spiral',
        start: [1, 1], goal: [8, 5],
        walls: [hWall(0, 3, 13), vWall(13, 3, 5), hWall(3, 8, 10), vWall(3, 5, 3), hWall(3, 5, 7)],
        holes: [[5, 1.5], [10, 1.5], [14.5, 5], [10, 9], [5, 9], [1.5, 6.5], [6, 6.5]],
        bumpers: [[14.5, 1.5], [1.5, 8.5]],
        coins: [[14.5, 2], [1.5, 9], [11, 6.5]],
        trail: [[1,1],[14.5,1.5],[14.5,9],[1.5,9],[1.5,4],[11,4],[11,6.5],[8,5]]
      },
      {
        name: 'Hole Gauntlet',
        start: [1, 1], goal: [14.5, 8.5],
        walls: [vWall(3, 0, 8), vWall(6, 2, 8), vWall(9, 0, 8), vWall(12, 2, 8)],
        holes: [[1.5, 4], [1.5, 7], [4.5, 3], [4.5, 6.5], [7.5, 2], [7.5, 5.5], [10.5, 3.5], [10.5, 7.5], [13.5, 4.5]],
        bumpers: [[4.5, 1], [10.5, 1]],
        coins: [[4.5, 8.5], [7.5, 1], [13.5, 1.5]],
        trail: [[1,1],[1.5,9],[4.5,9],[4.5,1],[7.5,1],[7.5,9],[10.5,9],[10.5,1],[14.5,1],[14.5,8.5]]
      },
      {
        name: 'Vault Chambers',
        start: [1, 8.5], goal: [14.5, 1.5],
        walls: [
          vWall(5, 0, 4), vWall(5, 6, 4), vWall(10, 0, 4), vWall(10, 6, 4),
          hWall(5, 4, 3), hWall(7, 6, 3)
        ],
        holes: [[2.5, 6], [2.5, 3], [7.5, 2], [7.5, 8], [12.5, 4], [12.5, 7], [6.2, 5], [8.8, 5]],
        bumpers: [[3.5, 1.5], [11.5, 8.5]],
        coins: [[1.5, 1.5], [7.5, 1], [14.5, 8.5]],
        trail: [[1,8.5],[3.5,5],[11.5,5],[14.5,1.5]]
      },
      {
        name: 'Crossroads Mill',
        start: [1.5, 1.5], goal: [14.5, 8.5],
        walls: [
          hWall(3, 3, 4), hWall(9, 3, 4), hWall(3, 7, 4), hWall(9, 7, 4),
          vWall(8, 2, 2.5), vWall(8, 5.5, 2.5)
        ],
        holes: [[5, 1.5], [11, 1.5], [5, 5], [11, 5], [5, 8.5], [11, 8.5], [2, 5], [14, 5]],
        bumpers: [[8, 1.2], [8, 5], [8, 8.8]],
        coins: [[14.5, 1.5], [8, 5], [1.5, 8.5]],
        trail: [[1.5,1.5],[14.5,1.5],[14.5,5],[8,5],[1.5,5],[1.5,8.5],[14.5,8.5]]
      },
      {
        name: 'Serpent Slalom',
        start: [1, 1], goal: [1, 8.5],
        walls: [
          hWall(0, 2.5, 13.5), hWall(2.5, 5, 13.5), hWall(0, 7.5, 13.5)
        ],
        holes: [[4.5, 1.2], [8.5, 1.3], [12, 1.2], [12, 3.7], [7.5, 3.8], [4, 3.7], [4.5, 6.2], [9, 6.3], [12.5, 6.2], [9, 8.8], [5, 8.7]],
        bumpers: [[14.7, 2.5], [1.3, 5], [14.7, 7.5]],
        coins: [[14.7, 1.2], [1.3, 3.7], [14.7, 6.2]],
        trail: [[1,1],[14.7,1.2],[14.7,3.7],[1.3,3.7],[1.3,6.2],[14.7,6.2],[14.7,8.7],[1,8.5]]
      },
      {
        name: 'Bumper Foundry',
        start: [8, 8.8], goal: [8, 1.2],
        walls: [
          hWall(2, 7, 4), hWall(10, 7, 4),
          hWall(4, 5, 8),
          hWall(2, 3, 4), hWall(10, 3, 4)
        ],
        holes: [[1.5, 8.5], [14.5, 8.5], [6.5, 6], [9.5, 6], [3, 5], [13, 5], [6.5, 4], [9.5, 4], [4, 1.5], [12, 1.5]],
        bumpers: [[8, 6.2], [2, 5], [14, 5], [8, 3.8], [6, 1.8], [10, 1.8]],
        coins: [[1.2, 5], [14.8, 5], [8, 3]],
        trail: [[8,8.8],[1.2,6],[1.2,4],[4,1.2],[8,1.2]]
      },
      {
        name: 'Grand Labyrinth',
        start: [1, 1], goal: [14.5, 8.5],
        walls: [
          vWall(3, 0, 6), hWall(3, 6, 4), vWall(7, 2, 4), hWall(5, 2, 6),
          vWall(11, 2, 6), hWall(9, 8, 4), vWall(13, 0, 5)
        ],
        holes: [
          [1.5, 4], [1.5, 8], [5, 4], [5, 8.5], [9, 4], [9, 6.5],
          [12, 1], [12, 6], [14.5, 3], [14.5, 6]
        ],
        bumpers: [[1.5, 9], [9, 1], [14.5, 1]],
        coins: [[5, 1], [9, 9], [14.5, 1.2]],
        trail: [[1,1],[1.5,7.5],[8.5,7.5],[8.5,3.5],[10,3.5],[10,1],[14.5,1],[14.5,8.5]]
      }
    ];

    let mazeIdx = 0;
    let balls = 5;
    let score = 0;
    let mazesCleared = 0;
    let fallsThisMaze = 0;
    let runTime = 0;

    let bx = 0, by = 0, bvx = 0, bvy = 0;
    let tiltX = 0, tiltY = 0;
    let mouseControl = false;
    let mouseTX = 0, mouseTY = 0;
    let coinsCollected = [];
    let falling = null; // { hx, hy, t }
    let clearing = null; // { t }
    let finished = false;
    let knockCool = 0;
    const bumpRipples = []; // { x, y, r, col, life }
    const rollTrail = [];   // { x, y, life }

    function loadMaze(i) {
      mazeIdx = i;
      const m = MAZES[mazeIdx];
      bx = cx(m.start[0]);
      by = cy(m.start[1]);
      bvx = 0; bvy = 0;
      tiltX = 0; tiltY = 0;
      falling = null;
      clearing = null;
      fallsThisMaze = 0;
      coinsCollected = m.coins.map(() => false);
      bumpRipples.length = 0;
      rollTrail.length = 0;
    }

    function resetBallPos() {
      const m = MAZES[mazeIdx];
      bx = cx(m.start[0]);
      by = cy(m.start[1]);
      bvx = 0; bvy = 0;
      falling = null;
      rollTrail.length = 0;
    }

    function circleRectResolve(rx, ry, rw, rh) {
      const nearestX = clamp(bx, rx, rx + rw);
      const nearestY = clamp(by, ry, ry + rh);
      const dx = bx - nearestX;
      const dy = by - nearestY;
      const d2 = dx * dx + dy * dy;
      if (d2 >= BALL_R * BALL_R || d2 === 0) return;
      const d = Math.sqrt(d2);
      const nx = dx / d, ny = dy / d;
      const overlap = BALL_R - d;
      bx += nx * overlap;
      by += ny * overlap;
      const vn = bvx * nx + bvy * ny;
      if (vn < 0) {
        bvx -= (1.38) * vn * nx;
        bvy -= (1.38) * vn * ny;
        if (Math.abs(vn) > 65 && knockCool <= 0) {
          knockCool = 0.085;
          g.fx('tap');
          const pitch = clamp(50 + Math.round(Math.abs(vn) * 0.05), 50, 66);
          playNote(g, pitch, 0.055, 'triangle', clamp(Math.abs(vn) / 550, 0.08, 0.24));
          bumpRipples.push({ x: nearestX, y: nearestY, r: 5, col: '#fef08a', life: 0.26 });
        }
      }
    }

    loadMaze(0);

    return {
      key(code) {
        if (code === 'Space' && falling) {
          falling.t = 0;
        }
      },
      pointer(type, x, y) {
        if (type === 'down' || type === 'move') {
          const dx = (x - (BX + BW / 2)) / (BW * 0.42);
          const dy = (y - (BY + BH / 2)) / (BH * 0.42);
          if (type === 'down' || mouseControl) {
            mouseControl = true;
            mouseTX = clamp(dx, -1, 1);
            mouseTY = clamp(dy, -1, 1);
          }
        } else if (type === 'up') {
          mouseControl = false;
        }
      },
      update(dt) {
        if (finished) return;
        runTime += dt;
        if (knockCool > 0) knockCool -= dt;
        for (let i = bumpRipples.length - 1; i >= 0; i--) {
          bumpRipples[i].r += dt * 78;
          bumpRipples[i].life -= dt;
          if (bumpRipples[i].life <= 0) bumpRipples.splice(i, 1);
        }
        for (let i = rollTrail.length - 1; i >= 0; i--) {
          rollTrail[i].life -= dt;
          if (rollTrail[i].life <= 0) rollTrail.splice(i, 1);
        }
        const m = MAZES[mazeIdx];

        if (falling) {
          falling.t -= dt;
          bx = lerp(bx, falling.hx, 14 * dt);
          by = lerp(by, falling.hy, 14 * dt);
          if (falling.t <= 0) {
            if (!speedRun) {
              balls--;
              if (balls <= 0) {
                finished = true;
                g.over('Out of Steel Balls', `Cleared ${mazesCleared}/${MAZES.length} Wooden Mazes`);
                return;
              }
            } else {
              runTime += 2.5;
              g.popup(480, 120, '+2.5s PENALTY', '#f87171');
            }
            resetBallPos();
          }
          return;
        }

        if (clearing) {
          clearing.t -= dt;
          bx = lerp(bx, cx(m.goal[0]), 12 * dt);
          by = lerp(by, cy(m.goal[1]), 12 * dt);
          if (clearing.t <= 0) {
            if (mazeIdx + 1 < MAZES.length) {
              loadMaze(mazeIdx + 1);
            } else {
              finished = true;
              const bonus = speedRun ? Math.max(0, Math.round(3000 - runTime * 15)) : balls * 250;
              score += bonus;
              g.score(score);
              g.medal(2);
              g.over('Labyrinth Master!', `All 10 Mazes in ${runTime.toFixed(1)}s`);
            }
          }
          return;
        }

        // Smooth Board Tilt Input (Keyboard overrides mouse when pressed)
        const kx = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
        const ky = (g.down('ArrowDown') || g.down('KeyS') ? 1 : 0) - (g.down('ArrowUp') || g.down('KeyW') ? 1 : 0);
        if (kx || ky) mouseControl = false;
        const targetTX = kx ? kx : (mouseControl ? mouseTX : 0);
        const targetTY = ky ? ky : (mouseControl ? mouseTY : 0);
        tiltX = lerp(tiltX, targetTX, Math.min(1, dt * 8.5));
        tiltY = lerp(tiltY, targetTY, Math.min(1, dt * 8.5));

        // Authentic Rolling Acceleration & Friction
        const ACC = 620;
        bvx += tiltX * ACC * dt;
        bvy += tiltY * ACC * dt;
        const damp = Math.pow(0.24, dt);
        bvx *= damp;
        bvy *= damp;

        // Subtle metallic gleam trail when rolling briskly
        if (Math.hypot(bvx, bvy) > 95 && (rollTrail.length === 0 || dist(bx, by, rollTrail[rollTrail.length - 1].x, rollTrail[rollTrail.length - 1].y) > 7)) {
          rollTrail.push({ x: bx, y: by, life: 0.28 });
        }

        // Subtle rim tug near pitfall holes (classic wooden board dip!)
        for (const [hc, hr] of m.holes) {
          const hx = cx(hc), hy = cy(hr);
          const d = dist(bx, by, hx, hy);
          if (d < 20 && d > 1) {
            const pull = (1 - d / 20) * 190;
            bvx += ((hx - bx) / d) * pull * dt;
            bvy += ((hy - by) / d) * pull * dt;
          }
          if (d < 11.2) {
            falling = { hx, hy, t: 0.45 };
            fallsThisMaze++;
            g.fx('hit');
            playNote(g, 43, 0.25, 'sine', 0.24);
            return;
          }
        }

        bx += bvx * dt;
        by += bvy * dt;

        // Outer Wooden Box Bounds
        if (bx < BX + BALL_R) { bx = BX + BALL_R; bvx = Math.abs(bvx) * 0.45; }
        if (bx > BX + BW - BALL_R) { bx = BX + BW - BALL_R; bvx = -Math.abs(bvx) * 0.45; }
        if (by < BY + BALL_R) { by = BY + BALL_R; bvy = Math.abs(bvy) * 0.45; }
        if (by > BY + BH - BALL_R) { by = BY + BH - BALL_R; bvy = -Math.abs(bvy) * 0.45; }

        // Raised Wooden Maze Walls
        for (const w of m.walls) {
          circleRectResolve(w.x, w.y, w.w, w.h);
        }

        // Brass Spring Bumpers
        for (const [pc, pr] of m.bumpers) {
          const px = cx(pc), py = cy(pr);
          const d = dist(bx, by, px, py);
          const minD = BALL_R + 13;
          if (d < minD && d > 0.01) {
            const nx = (bx - px) / d, ny = (by - py) / d;
            bx = px + nx * minD;
            by = py + ny * minD;
            const sp = Math.max(210, Math.hypot(bvx, bvy) * 1.25);
            bvx = nx * sp;
            bvy = ny * sp;
            g.fx('score');
            g.shake(2.5);
            playChord(g, [76, 83], 0.16, 'triangle', 0.24);
            bumpRipples.push({ x: px, y: py, r: 12, col: '#facc15', life: 0.34 });
            g.burst(px, py, '#fde047', 10);
          }
        }

        // Optional Gold Medallion Coins
        for (let i = 0; i < m.coins.length; i++) {
          if (coinsCollected[i]) continue;
          const kx2 = cx(m.coins[i][0]), ky2 = cy(m.coins[i][1]);
          if (dist(bx, by, kx2, ky2) < BALL_R + 11) {
            coinsCollected[i] = true;
            score += 150;
            g.score(score);
            g.fx('score');
            playNote(g, 81 + i * 2, 0.16, 'triangle', 0.26);
            g.burst(kx2, ky2, '#fde047', 12);
            g.popup(kx2, ky2 - 14, '+150', '#fde047');
          }
        }

        // Check Golden Goal Pocket!
        const gx2 = cx(m.goal[0]), gy2 = cy(m.goal[1]);
        if (dist(bx, by, gx2, gy2) < 15.5) {
          clearing = { t: 0.72 };
          mazesCleared++;
          const cleanBonus = fallsThisMaze === 0 ? 300 : 0;
          const pts = 500 + cleanBonus;
          score += pts;
          g.score(score);
          if (!speedRun && mazesCleared % 3 === 0) {
            balls = Math.min(7, balls + 1);
            g.popup(gx2, gy2 - 42, '+1 BALL!', '#7dd3fc');
          }
          g.fx('clear');
          playChord(g, [64, 68, 71, 76], 0.42, 'triangle', 0.26);
          g.burst(gx2, gy2, '#fde047', 24);
          g.popup(gx2, gy2 - 18, cleanBonus ? 'FLAWLESS! +' + pts : 'GOAL! +' + pts, '#4ade80');
          if (mazesCleared >= 1) g.medal(0);
          if (mazesCleared >= 5 || fallsThisMaze === 0) g.medal(1);
          if (mazesCleared >= MAZES.length) g.medal(2);
        }
      },
      draw() {
        const m = MAZES[mazeIdx];

        // Warm tabletop walnut workshop surface
        const bg = c.createRadialGradient(480, 280, 80, 480, 280, 560);
        bg.addColorStop(0, '#2a1d14');
        bg.addColorStop(1, '#120b07');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // Dynamic tilt shadow underneath the wooden tilt box
        const shX = tiltX * 14, shY = tiltY * 14;
        rr(c, BX - 22 + shX + 6, BY - 22 + shY + 12, BW + 44, BH + 44, 18, 'rgba(0,0,0,0.55)');

        // Outer Mahogany Frame with mitered bevel & 4 brass Phillips screws
        const frameG = c.createLinearGradient(BX - 22, BY - 22, BX + BW + 22, BY + BH + 22);
        frameG.addColorStop(0, '#92400e');
        frameG.addColorStop(0.5, '#78350f');
        frameG.addColorStop(1, '#451a03');
        rr(c, BX - 22, BY - 22, BW + 44, BH + 44, 14, frameG, '#b45309', 2.5);
        for (const [sx, sy] of [[BX - 10, BY - 10], [BX + BW + 10, BY - 10], [BX - 10, BY + BH + 10], [BX + BW + 10, BY + BH + 10]]) {
          c.beginPath(); c.arc(sx, sy, 6, 0, TAU); c.fillStyle = '#eab308'; c.fill();
          c.strokeStyle = '#713f12'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(sx - 3.5, sy); c.lineTo(sx + 3.5, sy); c.moveTo(sx, sy - 3.5); c.lineTo(sx, sy + 3.5); c.stroke();
        }

        // Inner Varnished Pine-Wood Board
        const pineG = c.createLinearGradient(BX, BY, BX + BW, BY + BH);
        pineG.addColorStop(0, '#f6d59c');
        pineG.addColorStop(0.5, '#eab974');
        pineG.addColorStop(1, '#dca156');
        rr(c, BX, BY, BW, BH, 4, pineG, '#78350f', 2);

        // Subtle horizontal pine wood-grain streaks
        c.strokeStyle = 'rgba(120,53,15,0.09)';
        c.lineWidth = 1.5;
        for (let y = BY + 10; y < BY + BH; y += 14) {
          c.beginPath();
          c.moveTo(BX + 2, y);
          c.quadraticCurveTo(BX + BW * 0.5, y + Math.sin(y * 0.1) * 4, BX + BW - 2, y);
          c.stroke();
        }

        // Faint numbered wooden guide trail
        if (m.trail && m.trail.length > 1) {
          c.save();
          c.setLineDash([7, 7]);
          c.strokeStyle = 'rgba(120,53,15,0.32)';
          c.lineWidth = 2.4;
          c.beginPath();
          m.trail.forEach(([tc, tr], i) => {
            if (i === 0) c.moveTo(cx(tc), cy(tr)); else c.lineTo(cx(tc), cy(tr));
          });
          c.stroke();
          c.restore();
          m.trail.forEach(([tc, tr], i) => {
            if (i > 0 && i < m.trail.length - 1) {
              txt(c, String(i), cx(tc), cy(tr), 11, 'rgba(120,53,15,0.45)', 'center', 800);
            }
          });
        }

        // Start Circle Engraving
        c.beginPath(); c.arc(cx(m.start[0]), cy(m.start[1]), 14, 0, TAU);
        c.strokeStyle = 'rgba(120,53,15,0.4)'; c.lineWidth = 2; c.stroke();
        txt(c, 'S', cx(m.start[0]), cy(m.start[1]) + 1, 11, 'rgba(120,53,15,0.55)', 'center', 800);

        // Dark Recessed Pitfall Holes with Beveled Wood Rims
        for (const [hc, hr] of m.holes) {
          const hx = cx(hc), hy = cy(hr);
          c.beginPath(); c.arc(hx, hy, 15.5, 0, TAU); c.fillStyle = '#9a6532'; c.fill();
          c.beginPath(); c.arc(hx, hy, 13.5, 0, TAU); c.fillStyle = '#09070a'; c.fill();
          c.beginPath(); c.arc(hx + 1.5, hy + 1.5, 11.5, 0, TAU); c.fillStyle = '#000000'; c.fill();
        }

        // Golden Goal Pocket
        const gx2 = cx(m.goal[0]), gy2 = cy(m.goal[1]);
        drawGlow(c, gx2, gy2, 28, '#facc15', 0.45);
        c.beginPath(); c.arc(gx2, gy2, 17, 0, TAU); c.fillStyle = '#eab308'; c.fill();
        c.beginPath(); c.arc(gx2, gy2, 13, 0, TAU); c.fillStyle = '#14532d'; c.fill();
        c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.stroke();
        drawStar(c, gx2, gy2, 8, '#fde047', null, runTime * 1.5);

        // Brass Spring Bumpers
        for (const [pc, pr] of m.bumpers) {
          const px = cx(pc), py = cy(pr);
          c.beginPath(); c.arc(px + 2, py + 3, 13, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fill();
          const bg2 = c.createRadialGradient(px - 4, py - 4, 2, px, py, 13);
          bg2.addColorStop(0, '#fef08a'); bg2.addColorStop(0.6, '#ca8a04'); bg2.addColorStop(1, '#713f12');
          c.beginPath(); c.arc(px, py, 13, 0, TAU); c.fillStyle = bg2; c.fill();
          c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.5; c.stroke();
        }

        // Collectible Gold Medallions
        for (let i = 0; i < m.coins.length; i++) {
          if (coinsCollected[i]) continue;
          const kx2 = cx(m.coins[i][0]), ky2 = cy(m.coins[i][1]);
          drawStar(c, kx2, ky2, 10, '#facc15', '#78350f', Math.sin(runTime * 3 + i) * 0.3);
        }

        // Raised 3D Wooden Maze Walls (with tilt-reactive drop shadow!)
        for (const w of m.walls) {
          rr(c, w.x + 2 + tiltX * 4, w.y + 3 + tiltY * 4, w.w, w.h, 3, 'rgba(30,15,5,0.34)');
          rr(c, w.x, w.y, w.w, w.h, 3, '#b45309', '#78350f', 1.4);
          rr(c, w.x + 1.5, w.y + 1.5, Math.max(2, w.w - 3), Math.max(2, w.h - 4), 2, '#d97706');
        }

        // Dynamic Tilt-Reactive Inner Tray Rim Shadow & Specular Sheen
        const sheenG = c.createLinearGradient(
          BX + (0.5 - tiltX * 0.5) * BW, BY + (0.5 - tiltY * 0.5) * BH,
          BX + (0.5 + tiltX * 0.5) * BW, BY + (0.5 + tiltY * 0.5) * BH
        );
        sheenG.addColorStop(0, 'rgba(255,255,240,0.12)');
        sheenG.addColorStop(0.5, 'rgba(255,255,255,0)');
        sheenG.addColorStop(1, 'rgba(30,15,5,0.14)');
        c.fillStyle = sheenG;
        c.fillRect(BX, BY, BW, BH);

        // Bump impact ripple rings & rolling metallic gleam trail
        for (const rp of bumpRipples) {
          c.save();
          c.globalAlpha = clamp(rp.life * 3.2, 0, 1);
          c.beginPath(); c.arc(rp.x, rp.y, rp.r, 0, TAU);
          c.strokeStyle = rp.col; c.lineWidth = 2.4; c.stroke();
          c.restore();
        }
        for (const tr of rollTrail) {
          c.fillStyle = `rgba(255,255,255,${clamp(tr.life / 0.28, 0, 1) * 0.28})`;
          c.beginPath(); c.arc(tr.x, tr.y, 4 * (tr.life / 0.28), 0, TAU); c.fill();
        }

        // Gleaming Chrome Steel Ball Bearing with Tilt-Reactive Studio Reflection!
        const ballScale = falling ? clamp(falling.t / 0.45, 0.2, 1) : clearing ? clamp(clearing.t / 0.72, 0.35, 1) : 1;
        const r = BALL_R * ballScale;
        if (!falling) {
          c.beginPath(); c.arc(bx + 3 + tiltX * 5, by + 4 + tiltY * 5, r, 0, TAU);
          c.fillStyle = 'rgba(0,0,0,0.38)'; c.fill();
        }
        const gxOff = -r * (0.34 + tiltX * 0.14), gyOff = -r * (0.36 + tiltY * 0.14);
        const sg = c.createRadialGradient(bx + gxOff, by + gyOff, r * 0.08, bx, by, r);
        sg.addColorStop(0, '#ffffff');
        sg.addColorStop(0.24, '#f1f5f9');
        sg.addColorStop(0.62, '#64748b');
        sg.addColorStop(0.88, '#1e293b');
        sg.addColorStop(1, '#78350f'); // warm pinewood rim bounce reflection!
        c.beginPath(); c.arc(bx, by, r, 0, TAU);
        c.fillStyle = sg; c.fill();
        c.strokeStyle = 'rgba(15,23,42,0.55)'; c.lineWidth = 1.1; c.stroke();
        // Sharp twin studio specular glints
        c.beginPath(); c.arc(bx + gxOff, by + gyOff, r * 0.25, 0, TAU);
        c.fillStyle = 'rgba(255,255,255,0.95)'; c.fill();
        c.beginPath(); c.arc(bx - gxOff * 0.55, by - gyOff * 0.55, r * 0.12, 0, TAU);
        c.fillStyle = 'rgba(254,240,138,0.45)'; c.fill();

        // Top HUD Strip + Tilt Gimbal Bubble Level
        hud.panel(122, 12, 716, 40, 12, 'rgba(24,16,10,0.9)', 'rgba(234,179,8,0.35)');
        txt(c, `MAZE ${mazeIdx + 1}/10: ${m.name}`, 286, 33, 15, '#fef08a', 'center', 800);
        txt(c, speedRun ? `TIME ${runTime.toFixed(1)}s` : `STEEL BALLS: ${'● '.repeat(balls).trim()}`, 665, 33, 14, '#e2e8f0', 'center', 800);

        // Live 2D Bubble Tilt Gimbal on left margin
        hud.panel(22, 206, 86, 128, 14, 'rgba(24,16,10,0.88)', 'rgba(234,179,8,0.32)');
        txt(c, 'TILT', 65, 226, 11, '#facc15', 'center', 800);
        c.beginPath(); c.arc(65, 276, 30, 0, TAU);
        c.fillStyle = '#0f172a'; c.fill();
        c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.16)';
        c.beginPath(); c.moveTo(35, 276); c.lineTo(95, 276); c.moveTo(65, 246); c.lineTo(65, 306); c.stroke();
        c.beginPath(); c.arc(65 + tiltX * 22, 276 + tiltY * 22, 7, 0, TAU);
        c.fillStyle = '#38bdf8'; c.fill();
      }
    };
  }

  registerGame({
    id: 'marble',
    title: 'Labyrinth Tilt',
    cat: 'Puzzle',
    counterpart: 'Wooden Labyrinth Maze',
    create: createMarble,
    description: 'Tilt a varnished pine-wood labyrinth box to roll a chrome steel marble past dark pitfall holes and brass bumpers into the gold pocket.',
    guide: '← ↑ ↓ → / WASD|Tilt board,Drag or move mouse|Smooth tilt,Space|Quick reset after fall',
    modes: ['10 Wooden Mazes', 'Speed Run'],
    modeDetails: [
      'Master 10 crafted pine-wood labyrinths with 5 steel balls and bonus balls every 3 clears.',
      'Unlimited balls against the clock — beat all 10 mazes as fast as possible (+2.5s per fall).'
    ],
    mastery: [
      'Counter-tilt before sharp turns so the steel marble never builds runaway momentum near dark pitfall rims.',
      'Roll cleanly into the golden goal pocket on Maze 1',
      'Clear 5 Wooden Mazes or complete a maze with zero falls',
      'Conquer all 10 Wooden Mazes'
    ],
    playTips: 'Notice how dark pitfall holes gently tug the marble when you brush their beveled rims. Follow the painted numbered guide trail on tricky rooms!',
    aliases: 'labyrinth wooden maze tilt marble ball bearing brio balance physics puzzle',
    soundBank: 6,
    controller: ['Space'],
    cover(h) {
      const { c, rect, path, line, dot, grad, sky, glow, place, sparkle, float, rr } = h;
      sky('#24170f', '#3a2517', '#170e09');
      place(300, 162 + float * 2, 1, -0.05, () => {
        // Outer Mahogany Tilt Box
        rr(c, -225, -126, 450, 252, 16, '#78350f', '#d97706', 4);
        // Inner Varnished Pine Surface
        rr(c, -200, -104, 400, 208, 6, grad(-200, -104, 200, 104, '#f8dca4', '#e5ad62'), '#78350f', 2);
        // Brass corner screws
        for (const [sx, sy] of [[-212, -114], [212, -114], [-212, 114], [212, 114]]) {
          dot(sx, sy, 6, '#facc15');
        }
        // Dashed wooden guide trail
        c.save(); c.setLineDash([6, 6]);
        path([-155, -60, -155, 65, -20, 65, -20, -60, 130, -60, 130, 55], 'rgba(120,53,15,0.45)', 3);
        c.restore();
        // Raised wooden maze walls
        const walls = [[-110, -104, 14, 145], [22, -45, 14, 149], [92, -104, 14, 125], [-110, -20, 75, 14]];
        for (const [wx, wy, ww, wh] of walls) {
          rr(c, wx + 4, wy + 5, ww, wh, 3, 'rgba(30,15,5,0.32)');
          rr(c, wx, wy, ww, wh, 3, '#b45309', '#78350f', 1.5);
        }
        // Dark pitfall holes
        for (const [hx, hy] of [[-155, 10], [-48, -62], [-64, 58], [62, 14], [148, -28]]) {
          dot(hx, hy, 18, '#9a6532');
          dot(hx, hy, 14, '#050406');
        }
        // Golden goal pocket
        glow(150, 58, 34, '#facc1599');
        dot(150, 58, 20, '#eab308');
        dot(150, 58, 14, '#14532d');
        // Gleaming chrome steel marble!
        dot(-18, 42, 20, 'rgba(0,0,0,0.35)');
        const sg = c.createRadialGradient(-28, 30, 3, -22, 38, 20);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.35, '#e2e8f0'); sg.addColorStop(0.75, '#64748b'); sg.addColorStop(1, '#0f172a');
        dot(-22, 38, 20, sg);
        dot(-29, 31, 5, '#ffffff');
      });
      sparkle(272, 190, 13, '#ffffff');
      sparkle(450, 212, 14, '#fde047');
    }
  });

  // =========================================================================
  // GAME 7: gravity — Portal Chamber (Portal 2D)
  // =========================================================================
  function createGravity(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const speedMode = g.mode === 1;

    const COLS = 30, ROWS = 16, TS = 32, OY = 28;

    // 10 handcrafted Aperture Test Chambers (30 chars x 16 rows)
    // W = Portalable White Panel, # = Dark Steel, X = Toxic Goo, S = Start, E = Exit, B = Red Button, C = Companion Cube
    const CHAMBERS = [
      {
        name: '01 · First Steps',
        hint: 'Left-click (Q) Blue Portal on a WHITE panel · Right-click (E) Orange Portal on the balcony!',
        map: [
          '##############################',
          '#............................#',
          '#............................W',
          '#............................W',
          '#............................W',
          '#.......................E....W',
          '#...................##########',
          '#............................#',
          '#............................#',
          '#............................#',
          'W............................#',
          'W............................#',
          'W..S.........................#',
          '#####WWWW#####################',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '02 · The Acid Gap',
        hint: 'Portal from the left white wall straight across the bubbling Toxic Goo pit!',
        map: [
          '##############################',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          'W............................W',
          'W............................W',
          'W............................W',
          'W..S......................E..W',
          '#######................#######',
          '#######................#######',
          '#######XXXXXXXXXXXXXXXX#######',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '03 · Companion Button',
        hint: 'Portal up to the Companion Cube, pick it up (F) or push it onto the Red Floor Button!',
        map: [
          '##############################',
          '#............................#',
          '#............................#',
          'W.....C......................#',
          'W............................#',
          '#########....................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          'W............................#',
          'W............................#',
          'W..S............B........E...#',
          '######WWWW####################',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '04 · Momentum Fling I',
        hint: 'Speedy thing goes in, speedy thing comes out! Shoot Blue on the pit floor & Orange on the mid wall!',
        map: [
          '##############################',
          '#............................#',
          '#............................#',
          '#............................#',
          '#........#...................#',
          '#........W...................#',
          '#........W...................#',
          '#..S.....#................E..#',
          '#####....#..............######',
          '#####....#..............######',
          '#####....#..............######',
          '#####....#..............######',
          '#####....#..............######',
          '#####WWWW#XXXXXXXXXXXXXX######',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '05 · Ceiling Drop',
        hint: 'Shoot Orange on the white ceiling above the Red Button, then drop the Cube into a floor Blue portal!',
        map: [
          '##############################',
          '#..................WWWW......#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#................#......#....#',
          '#................#......#....#',
          '#................#......#....#',
          '#..S......C......#..B...#.E..#',
          '#######WWWW#######..#####....#',
          '########################.....#',
          '##############################',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '06 · Double Fling',
        hint: 'Chain two gravity flings! Drop into the first pit to reach the center, then fling high to the sky Exit!',
        map: [
          '##############################',
          '#............................#',
          '#............................#',
          '#.........................E..#',
          '#.......................######',
          '#...........W...........######',
          '#...........W................#',
          '#..S........#................#',
          '#####.......#................#',
          '#####.......#.....W..........#',
          '#####.......#.....W..........#',
          '#####.......#.....#..........#',
          '#####.......#.....#..........#',
          '#####WWWW###XWWWWW#XXXXXX#####',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '07 · Abyss Delivery',
        hint: 'Carry the Companion Cube (F) through your portal across the goo to press the Red Button!',
        map: [
          '##############################',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          '#............................#',
          'W............................W',
          'W............................W',
          'W............................W',
          'W..S...C............B....E...W',
          '##########..........##########',
          '##########..........##########',
          '##########XXXXXXXXXX##########',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '08 · Vertical Shaft',
        hint: 'Leapfrog Blue & Orange portals up the white walls to climb to the high Exit balcony!',
        map: [
          '##############################',
          '#.........................E..#',
          '#.......................######',
          '#.......W..........W.........#',
          '#.......W..........W.........#',
          '#.......#..........#.........#',
          '#.......W..........W.........#',
          '#.......W..........W.........#',
          '#.......#..........#.........#',
          '#.......W..........W.........#',
          '#..S....W..........W.........#',
          '#########..........###########',
          '#########..........###########',
          '#########WWWWWWWWWW###########',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '09 · Button & Fling',
        hint: 'Drop the Cube through the ceiling onto the sealed Red Button, then fling across the pit to Exit!',
        map: [
          '##############################',
          '#...............WWWW.........#',
          '#............................#',
          '#............................#',
          '#.......#....................#',
          '#.......W....................#',
          '#.......W....................#',
          '#..S.C..#................E...#',
          '######..#....#....#.....######',
          '######..#....#....#.....######',
          '######..#....#....#.....######',
          '######..#....#.B..#.....######',
          '######..#....######.....######',
          '######WW#XXXX######XXXXX######',
          '##############################',
          '##############################'
        ]
      },
      {
        name: '10 · Aperture Finale',
        hint: 'Deliver the Cube from the upper loft to the Red Button, then fling off the deep shaft to Freedom!',
        map: [
          '##############################',
          '#.................WWWW.......#',
          '#............................#',
          'W....C.......................#',
          'W............................#',
          '#######.....W.............E..#',
          '#...........W...........######',
          '#...........#...........######',
          '#...........#................#',
          '#...........#...#....#.......#',
          'W..S........#...#.B..#.......#',
          '######......#...######.......#',
          '######......#...######.......#',
          '######WWWWWW#XXX######XXXXXXX#',
          '##############################',
          '##############################'
        ]
      }
    ];

    let chIdx = 0;
    let grid = [];
    let startPos = { x: 100, y: 300 };
    let exitPos = { x: 800, y: 300 };
    let buttonPos = null;
    let cubeSpawn = null;

    let player = { x: 100, y: 300, vx: 0, vy: 0, hw: 10, hh: 14, onGround: false, facing: 1, portCool: 0, carrying: false };
    let cube = null; // { x, y, vx, vy, hw: 11, hh: 11, onGround: false, portCool: 0 }
    let portals = [null, null]; // [blue, orange]: { x, y, nx, ny, gx, gy, age }
    let shots = []; // { x, y, vx, vy, id, col }

    let aimX = 600, aimY = 240;
    let score = 0;
    let totalTime = 0;
    let chamberTime = 0;
    let chambersCleared = 0;
    let doorOpen = false;
    let usedBlue = false, usedOrange = false;
    let flingAchieved = false;
    let transition = 0;
    let finished = false;
    let t = 0;

    function cellAt(gx, gy) {
      if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return '#';
      return grid[gy][gx];
    }

    function isSolid(ch) {
      return ch === '#' || ch === 'W';
    }

    function loadChamber(idx) {
      chIdx = idx;
      const ch = CHAMBERS[chIdx];
      grid = ch.map.map(row => row.split(''));
      buttonPos = null;
      cubeSpawn = null;
      cube = null;
      portals = [null, null];
      shots = [];
      doorOpen = false;
      chamberTime = 0;
      transition = 0;

      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const chCell = grid[r][col];
          const wx = (col + 0.5) * TS;
          const wy = OY + (r + 0.5) * TS;
          if (chCell === 'S') { startPos = { x: wx, y: wy }; grid[r][col] = '.'; }
          else if (chCell === 'E') { exitPos = { x: wx, y: wy }; grid[r][col] = '.'; }
          else if (chCell === 'B') { buttonPos = { x: wx, y: OY + (r + 1) * TS - 4 }; grid[r][col] = '.'; }
          else if (chCell === 'C') { cubeSpawn = { x: wx, y: wy }; grid[r][col] = '.'; }
        }
      }
      respawnPlayer(false);
      respawnCube();
      doorOpen = !buttonPos;
    }

    function respawnPlayer(playFx = true) {
      player.x = startPos.x;
      player.y = startPos.y;
      player.vx = 0; player.vy = 0;
      player.onGround = false;
      player.portCool = 0.2;
      player.carrying = false;
      if (playFx) {
        g.fx('hit');
        g.burst(startPos.x, startPos.y, '#38bdf8', 12);
      }
    }

    function respawnCube() {
      if (!cubeSpawn) { cube = null; return; }
      cube = { x: cubeSpawn.x, y: cubeSpawn.y, vx: 0, vy: 0, hw: 11, hh: 11, onGround: false, portCool: 0.2 };
      player.carrying = false;
    }

    function firePortal(portalId) {
      if (finished || transition > 0) return;
      const ox = player.x;
      const oy = player.y - 4;
      const ang = Math.atan2(aimY - oy, aimX - ox);
      const speed = 1350;
      const col = portalId === 0 ? '#0ea5e9' : '#f97316';
      shots.push({ x: ox, y: oy, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, id: portalId, col, life: 1.2 });
      playNote(g, portalId === 0 ? 74 : 69, 0.14, 'sine', 0.24);
      g.fx('shoot');
    }

    function mountPortal(id, gx, gy, nx, ny) {
      const fx = (gx + 0.5 + nx * 0.5) * TS;
      const fy = OY + (gy + 0.5 + ny * 0.5) * TS;
      // Avoid stacking both portals on exact same face
      const other = portals[1 - id];
      if (other && other.gx === gx && other.gy === gy && other.nx === nx && other.ny === ny) {
        portals[1 - id] = null;
      }
      portals[id] = { x: fx, y: fy, nx, ny, gx, gy, age: 0 };
      if (id === 0) usedBlue = true; else usedOrange = true;
      const col = id === 0 ? '#38bdf8' : '#fb923c';
      g.burst(fx + nx * 4, fy + ny * 4, col, 14);
      g.ring?.(fx, fy, col, 28);
      playNote(g, id === 0 ? 81 : 76, 0.16, 'triangle', 0.25);
    }

    function moveAndCollide(body, dt) {
      // Horizontal
      body.x += body.vx * dt;
      let minR = Math.floor((body.y - OY - body.hh + 2) / TS);
      let maxR = Math.floor((body.y - OY + body.hh - 2) / TS);
      if (body.vx > 0) {
        const col = Math.floor((body.x + body.hw) / TS);
        for (let r = minR; r <= maxR; r++) {
          if (isSolid(cellAt(col, r))) {
            body.x = col * TS - body.hw - 0.01;
            body.vx = 0;
            break;
          }
        }
      } else if (body.vx < 0) {
        const col = Math.floor((body.x - body.hw) / TS);
        for (let r = minR; r <= maxR; r++) {
          if (isSolid(cellAt(col, r))) {
            body.x = (col + 1) * TS + body.hw + 0.01;
            body.vx = 0;
            break;
          }
        }
      }

      // Vertical
      body.y += body.vy * dt;
      body.onGround = false;
      let minC = Math.floor((body.x - body.hw + 2) / TS);
      let maxC = Math.floor((body.x + body.hw - 2) / TS);
      if (body.vy > 0) {
        const r = Math.floor((body.y - OY + body.hh) / TS);
        for (let col = minC; col <= maxC; col++) {
          if (isSolid(cellAt(col, r))) {
            body.y = OY + r * TS - body.hh - 0.01;
            body.vy = 0;
            body.onGround = true;
            break;
          }
        }
      } else if (body.vy < 0) {
        const r = Math.floor((body.y - OY - body.hh) / TS);
        for (let col = minC; col <= maxC; col++) {
          if (isSolid(cellAt(col, r))) {
            body.y = OY + (r + 1) * TS + body.hh + 0.01;
            body.vy = 0;
            break;
          }
        }
      }
    }

    function checkPortalTeleport(body, isPlayer, preVx = body.vx, preVy = body.vy) {
      if (!portals[0] || !portals[1] || body.portCool > 0) return;
      for (let i = 0; i < 2; i++) {
        const a = portals[i], b = portals[1 - i];
        // Check overlap with portal opening
        const dx = body.x - a.x;
        const dy = body.y - a.y;
        const along = a.nx === 0 ? Math.abs(dx) : Math.abs(dy);
        const normD = dx * a.nx + dy * a.ny;
        if (along <= 22 && normD >= -14 && normD <= (a.nx === 0 ? body.hh + 7 : body.hw + 7)) {
          const vInto = -(preVx * a.nx + preVy * a.ny);
          if (vInto < -35) continue; // Moving strongly away from portal

          // TRUE Momentum Conservation ("Speedy thing goes in, speedy thing comes out!")
          const rawSpeed = Math.hypot(preVx, preVy);
          let outSpeed = clamp(Math.max(rawSpeed * 1.05, vInto * 1.1, 260), 260, 940);
          if (a.ny === -1 && preVy > 180) outSpeed = clamp(preVy * 1.15, 340, 960);

          body.x = b.x + b.nx * (body.hw + 12);
          body.y = b.y + b.ny * (body.hh + 12);
          body.vx = b.nx * outSpeed;
          body.vy = b.ny * outSpeed;
          if (b.ny === 0) {
            // Walk-throughs step cleanly onto ledges; high-speed flings arc gracefully across chasms!
            body.vy = Math.min(body.vy, outSpeed > 340 ? (-135 - outSpeed * 0.15) : -35);
          } else if (b.ny === -1) {
            body.vy = -Math.max(360, outSpeed);
          }

          body.portCool = 0.24;
          if (isPlayer && outSpeed >= 460) flingAchieved = true;
          g.burst(a.x, a.y, i === 0 ? '#38bdf8' : '#fb923c', 12);
          g.burst(b.x, b.y, i === 0 ? '#fb923c' : '#38bdf8', 14);
          playNote(g, i === 0 ? 79 : 84, 0.18, 'sine', 0.26);
          g.fx('jump');
          return;
        }
      }
    }

    function toggleCarry() {
      if (!cube) return;
      if (player.carrying) {
        player.carrying = false;
        cube.vx = player.vx + player.facing * 140;
        cube.vy = player.vy - 90;
        g.fx('tap');
      } else if (dist(player.x, player.y, cube.x, cube.y) <= 58) {
        player.carrying = true;
        g.fx('click');
      }
    }

    function isInGoo(body) {
      const col = clamp(Math.floor(body.x / TS), 0, COLS - 1);
      const row = clamp(Math.floor((body.y - OY + body.hh - 2) / TS), 0, ROWS - 1);
      return cellAt(col, row) === 'X';
    }

    loadChamber(0);

    return {
      key(code) {
        if (code === 'KeyQ') { firePortal(0); return; }
        if (code === 'KeyE') { firePortal(1); return; }
        if (code === 'KeyF' || code === 'ShiftLeft' || code === 'ShiftRight') { toggleCarry(); return; }
        if (code === 'Backspace' || code === 'KeyC') { loadChamber(chIdx); g.fx('click'); return; }
        if ((code === 'KeyW' || code === 'Space' || code === 'ArrowUp') && player.onGround) {
          player.vy = -375;
          player.onGround = false;
          g.fx('jump');
        }
      },
      pointer(type, x, y, button) {
        aimX = x; aimY = y;
        if (type === 'down') {
          if (y <= 28) {
            if (hud.hitRect(x, y, 838, 3, 110, 22)) { loadChamber(chIdx); g.fx('click'); return; }
            return;
          }
          if (button === 2) firePortal(1);
          else firePortal(0);
        }
      },
      update(dt) {
        if (finished) return;
        t += dt;
        totalTime += dt;
        chamberTime += dt;

        if (transition > 0) {
          transition -= dt;
          if (transition <= 0) {
            if (chIdx + 1 < CHAMBERS.length) loadChamber(chIdx + 1);
            else {
              finished = true;
              const bonus = speedMode ? Math.max(0, Math.round(4000 - totalTime * 22)) : 1200;
              score += bonus;
              g.score(score);
              g.medal(2);
              g.over('Test Subject Freed!', `All 10 Aperture Chambers Cleared in ${totalTime.toFixed(1)}s`);
            }
          }
          return;
        }

        // Update portals age
        for (const p of portals) if (p) p.age += dt;

        // Player movement (keeps horizontal fling momentum cleanly in midair!)
        const move = (g.down('KeyD') || g.down('ArrowRight') ? 1 : 0) - (g.down('KeyA') || g.down('ArrowLeft') ? 1 : 0);
        if (move !== 0) player.facing = move;

        if (player.onGround) {
          player.vx = lerp(player.vx, move * 235, Math.min(1, dt * 16));
        } else {
          // Gentle air steering that NEVER kills a high-speed momentum fling!
          if (move !== 0) {
            const target = move * 240;
            if (Math.sign(player.vx) !== move || Math.abs(player.vx) < 240) {
              player.vx = lerp(player.vx, target, Math.min(1, dt * 5.2));
            }
          }
        }
        player.vy = Math.min(920, player.vy + 940 * dt);
        if (player.portCool > 0) player.portCool -= dt;

        const pPreVx = player.vx, pPreVy = player.vy;
        moveAndCollide(player, dt);
        checkPortalTeleport(player, true, pPreVx, pPreVy);

        if (isInGoo(player)) {
          respawnPlayer(true);
          g.popup(player.x, player.y - 24, 'FIZZLED!', '#4ade80');
        }

        // Update Companion Cube
        if (cube) {
          if (cube.portCool > 0) cube.portCool -= dt;
          if (player.carrying) {
            const tx = player.x + player.facing * 24;
            const ty = player.y - 6;
            cube.x = lerp(cube.x, tx, Math.min(1, dt * 24));
            cube.y = lerp(cube.y, ty, Math.min(1, dt * 24));
            cube.vx = player.vx; cube.vy = player.vy;
            // Ensure carried cube doesn't clip deep into walls
            moveAndCollide(cube, dt * 0.1);
          } else {
            // Player pushing cube gently
            if (Math.abs(player.x - cube.x) < player.hw + cube.hw + 2 && Math.abs(player.y - cube.y) < player.hh + cube.hh) {
              const push = Math.sign(cube.x - player.x) || player.facing;
              cube.vx = push * 130;
            }
            cube.vx *= Math.pow(cube.onGround ? 0.015 : 0.72, dt);
            cube.vy = Math.min(900, cube.vy + 940 * dt);
            const cPreVx = cube.vx, cPreVy = cube.vy;
            moveAndCollide(cube, dt);
            checkPortalTeleport(cube, false, cPreVx, cPreVy);
            if (isInGoo(cube)) {
              g.burst(cube.x, cube.y, '#f472b6', 14);
              g.popup(cube.x, cube.y - 20, 'CUBE RESPAWNED', '#f472b6');
              respawnCube();
            }
          }
        }

        // Check Red Floor Button -> Door State
        if (buttonPos) {
          const cubeOn = cube && !player.carrying && dist(cube.x, cube.y + cube.hh, buttonPos.x, buttonPos.y) < 26;
          const playerOn = dist(player.x, player.y + player.hh, buttonPos.x, buttonPos.y) < 24;
          const nowOpen = !!(cubeOn || playerOn);
          if (nowOpen && !doorOpen) {
            playNote(g, 76, 0.22, 'triangle', 0.25);
            g.fx('score');
          }
          doorOpen = nowOpen;
        } else {
          doorOpen = true;
        }

        // Update Portal Gun Projectile Bolts
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i];
          const steps = 6;
          let hit = false;
          for (let k = 0; k < steps; k++) {
            const px = s.x, py = s.y;
            s.x += s.vx * (dt / steps);
            s.y += s.vy * (dt / steps);
            const gx = Math.floor(s.x / TS);
            const gy = Math.floor((s.y - OY) / TS);
            const tile = cellAt(gx, gy);
            if (isSolid(tile)) {
              const pgx = Math.floor(px / TS);
              const pgy = Math.floor((py - OY) / TS);
              let nx = pgx - gx, ny = pgy - gy;
              if (Math.abs(nx) + Math.abs(ny) !== 1) {
                if (Math.abs(s.vx) > Math.abs(s.vy)) { nx = -Math.sign(s.vx); ny = 0; }
                else { nx = 0; ny = -Math.sign(s.vy); }
              }
              if (tile === 'W') {
                mountPortal(s.id, gx, gy, nx, ny);
              } else {
                g.burst(px, py, '#94a3b8', 7);
                g.fx('hit');
              }
              hit = true;
              break;
            }
          }
          s.life -= dt;
          if (hit || s.life <= 0) shots.splice(i, 1);
        }

        // Check Exit Chamber Door!
        if (doorOpen && dist(player.x, player.y, exitPos.x, exitPos.y) < 26) {
          transition = 0.85;
          chambersCleared++;
          const timeBonus = Math.max(0, Math.round(500 - chamberTime * 12));
          score += 600 + timeBonus;
          g.score(score);
          g.fx('clear');
          playChord(g, [64, 68, 71, 76], 0.45, 'triangle', 0.25);
          g.burst(exitPos.x, exitPos.y, '#38bdf8', 22);
          g.popup(exitPos.x, exitPos.y - 30, `CHAMBER CLEAR! +${600 + timeBonus}`, '#38bdf8');
          if (chambersCleared >= 1 && usedBlue && usedOrange) g.medal(0);
          if (chambersCleared >= 5 || (chambersCleared >= 4 && flingAchieved)) g.medal(1);
          if (chambersCleared >= CHAMBERS.length) g.medal(2);
        }
      },
      draw() {
        const ch = CHAMBERS[chIdx];

        // 1. Sterile Aperture Lab Back Wall
        c.fillStyle = '#0f172a';
        c.fillRect(0, 0, 960, 540);
        const bg = c.createLinearGradient(0, OY, 0, 540);
        bg.addColorStop(0, '#cbd5e1');
        bg.addColorStop(1, '#94a3b8');
        c.fillStyle = bg;
        c.fillRect(0, OY, 960, 540 - OY);

        // Subtle Aperture wall panel seams & ceiling sterile observation light beams
        c.strokeStyle = 'rgba(15,23,42,0.09)';
        c.lineWidth = 1;
        for (let x = 0; x <= 960; x += TS * 2) { c.beginPath(); c.moveTo(x, OY); c.lineTo(x, 540); c.stroke(); }
        for (let y = OY; y <= 540; y += TS * 2) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }
        for (const lx of [192, 480, 768]) {
          const lg = c.createLinearGradient(lx, OY + TS, lx, 340);
          lg.addColorStop(0, 'rgba(255,255,255,0.22)');
          lg.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = lg;
          c.beginPath();
          c.moveTo(lx - 40, OY + TS); c.lineTo(lx + 40, OY + TS);
          c.lineTo(lx + 115, 340); c.lineTo(lx - 115, 340);
          c.closePath(); c.fill();
        }

        // Large Aperture Stencil Lightboard on back wall
        rr(c, 366, 86, 228, 76, 8, 'rgba(255,255,255,0.68)', 'rgba(15,23,42,0.18)', 1.5);
        txt(c, String(chIdx + 1).padStart(2, '0'), 410, 124, 42, '#0f172a', 'center', 900);
        txt(c, ch.name.slice(5).toUpperCase(), 506, 112, 13, '#334155', 'center', 800);
        txt(c, 'APERTURE TEST LAB', 506, 134, 10, '#64748b', 'center', 700);

        // 2. Draw Tiles (Portalable White Panels vs Non-Portalable Steel vs Toxic Goo)
        for (let r = 0; r < ROWS; r++) {
          for (let col = 0; col < COLS; col++) {
            const tile = grid[r][col];
            if (tile === '.') continue;
            const x = col * TS, y = OY + r * TS;
            if (tile === '#') {
              c.fillStyle = '#1e293b';
              c.fillRect(x, y, TS, TS);
              c.strokeStyle = '#334155';
              c.lineWidth = 1;
              c.strokeRect(x + 1, y + 1, TS - 2, TS - 2);
              // Industrial rivet dot
              c.fillStyle = '#475569';
              c.fillRect(x + 4, y + 4, 3, 3);
            } else if (tile === 'W') {
              // Crisp gleaming white portalable panel!
              c.fillStyle = '#f8fafc';
              c.fillRect(x, y, TS, TS);
              c.strokeStyle = '#cbd5e1';
              c.lineWidth = 1.5;
              c.strokeRect(x + 1, y + 1, TS - 2, TS - 2);
              c.fillStyle = '#ffffff';
              c.fillRect(x + 3, y + 3, TS - 6, 4);
            } else if (tile === 'X') {
              // Bubbling Toxic Goo / Fizzler pit
              c.fillStyle = '#15803d';
              c.fillRect(x, y + 4, TS, TS - 4);
              const wave = Math.sin(t * 5 + col * 0.9) * 3;
              c.fillStyle = '#4ade80';
              c.fillRect(x, y + 4 + wave, TS, 5);
              // Rising toxic bubble dots
              const bOff = ((t * 24 + col * 11) % 18);
              c.fillStyle = 'rgba(187,247,208,0.65)';
              c.beginPath(); c.arc(x + 8 + (col % 3) * 7, y + 22 - bOff, 2.2, 0, TAU); c.fill();
            }
          }
        }

        // Indicator wire from Red Floor Button to Exit Door
        if (buttonPos) {
          c.save();
          c.setLineDash([5, 7]);
          c.strokeStyle = doorOpen ? '#38bdf8' : '#f97316';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(buttonPos.x, buttonPos.y);
          c.lineTo(exitPos.x, buttonPos.y);
          c.lineTo(exitPos.x, exitPos.y + 12);
          c.stroke();
          c.restore();

          // Heavy Red Floor Button
          const pressed = doorOpen;
          rr(c, buttonPos.x - 20, buttonPos.y - 4, 40, 8, 3, '#334155', '#0f172a', 1.5);
          rr(c, buttonPos.x - 15, buttonPos.y - (pressed ? 6 : 11), 30, pressed ? 4 : 8, 3, pressed ? '#22c55e' : '#ef4444', '#7f1d1d', 1.4);
        }

        // 3. Exit Chamber Door
        if (doorOpen) drawGlow(c, exitPos.x, exitPos.y - 4, 34, '#38bdf8', 0.42);
        rr(c, exitPos.x - 18, exitPos.y - 24, 36, 40, 14, doorOpen ? '#0ea5e9' : '#334155', '#0f172a', 2.5);
        rr(c, exitPos.x - 12, exitPos.y - 18, 24, 34, 10, doorOpen ? '#e0f2fe' : '#1e293b');
        txt(c, doorOpen ? 'GO' : 'LOCK', exitPos.x, exitPos.y - 2, 9, doorOpen ? '#0284c7' : '#ef4444', 'center', 900);

        // 4. Glowing Electric Blue & Orange Portals with Swirling Shimmer Particles!
        for (let i = 0; i < 2; i++) {
          const p = portals[i];
          if (!p) continue;
          const col = i === 0 ? '#0ea5e9' : '#f97316';
          const hi = i === 0 ? '#bae6fd' : '#fed7aa';
          const horiz = p.nx === 0;
          const rx = horiz ? 21 : 6.5;
          const ry = horiz ? 6.5 : 23;
          // Volumetric portal projection light cone into chamber air
          drawGlow(c, p.x + p.nx * 10, p.y + p.ny * 10, 40, col, 0.52);
          c.beginPath();
          c.ellipse(p.x + p.nx * 2, p.y + p.ny * 2, rx, ry, 0, 0, TAU);
          c.fillStyle = '#090d1a';
          c.fill();
          c.lineWidth = 4.2;
          c.strokeStyle = col;
          c.stroke();
          c.beginPath();
          c.ellipse(p.x + p.nx * 2, p.y + p.ny * 2, rx * 0.65, ry * 0.65, 0, 0, TAU);
          c.strokeStyle = hi;
          c.lineWidth = 1.8;
          c.stroke();
          // Swirling orbiting quantum shimmer motes around the portal rim!
          for (let k = 0; k < 6; k++) {
            const ang = t * (i === 0 ? 4.4 : -4.4) + (k / 6) * TAU;
            const drift = ((t * 28 + k * 7) % 14);
            const px = p.x + p.nx * (3 + drift) + Math.cos(ang) * (rx * 1.15);
            const py = p.y + p.ny * (3 + drift) + Math.sin(ang) * (ry * 1.15);
            c.fillStyle = k % 2 ? '#ffffff' : hi;
            c.globalAlpha = 1 - drift / 14;
            c.beginPath(); c.arc(px, py, 2.2, 0, TAU); c.fill();
          }
          c.globalAlpha = 1;
        }

        // Surgical Raycast Laser Aim Sight (shows exact landing spot & whether surface accepts portals!)
        const gunOx = player.x, gunOy = player.y - 4;
        const rayAng = Math.atan2(aimY - gunOy, aimX - gunOx);
        const rdx = Math.cos(rayAng), rdy = Math.sin(rayAng);
        let hitX = aimX, hitY = aimY, hitTile = '.';
        for (let step = 12; step <= 980; step += 6) {
          const sx = gunOx + rdx * step, sy = gunOy + rdy * step;
          const tile = cellAt(Math.floor(sx / TS), Math.floor((sy - OY) / TS));
          if (isSolid(tile)) { hitX = sx; hitY = sy; hitTile = tile; break; }
        }
        c.save();
        c.setLineDash([4, 6]);
        c.strokeStyle = hitTile === 'W' ? 'rgba(14,165,233,0.62)' : 'rgba(100,116,139,0.34)';
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(gunOx, gunOy);
        c.lineTo(hitX, hitY);
        c.stroke();
        c.restore();
        if (hitTile === 'W') {
          drawGlow(c, hitX, hitY, 14, '#38bdf8', 0.55);
          c.beginPath(); c.arc(hitX, hitY, 5, 0, TAU);
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2; c.stroke();
        } else if (hitTile === '#') {
          c.strokeStyle = 'rgba(148,163,184,0.6)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(hitX - 4, hitY - 4); c.lineTo(hitX + 4, hitY + 4);
          c.moveTo(hitX + 4, hitY - 4); c.lineTo(hitX - 4, hitY + 4); c.stroke();
        }

        // Flying Portal Gun Shots
        for (const s of shots) {
          drawGlow(c, s.x, s.y, 18, s.col, 0.85);
          c.beginPath(); c.arc(s.x, s.y, 5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
        }

        // 5. Weighted Companion Cube (with Pink Heart Emblem!)
        if (cube) {
          const cx2 = cube.x, cy2 = cube.y;
          rr(c, cx2 - 11, cy2 - 11, 22, 22, 4, '#64748b', '#1e293b', 2);
          rr(c, cx2 - 7, cy2 - 7, 14, 14, 3, '#cbd5e1');
          c.beginPath(); c.arc(cx2, cy2, 4.5, 0, TAU); c.fillStyle = '#ec4899'; c.fill();
        }

        // High-Speed Momentum Fling Afterimage Trail!
        const pSpeed = Math.hypot(player.vx, player.vy);
        if (pSpeed > 320) {
          for (let k = 1; k <= 3; k++) {
            c.save();
            c.globalAlpha = 0.24 / k;
            const tx = player.x - player.vx * 0.018 * k;
            const ty = player.y - player.vy * 0.018 * k;
            rr(c, tx - 8, ty - 4, 16, 17, 4, k % 2 ? '#38bdf8' : '#fb923c');
            c.restore();
          }
        }

        // 6. Test Subject Character & White Portal Gun
        c.save();
        c.translate(player.x, player.y);
        // Orange Aperture Jumpsuit
        rr(c, -8, -4, 16, 17, 4, '#f97316', '#0f172a', 1.8);
        // Head
        c.beginPath(); c.arc(0, -10, 7, 0, TAU);
        c.fillStyle = '#fde68a'; c.fill();
        c.strokeStyle = '#0f172a'; c.lineWidth = 1.6; c.stroke();
        // Aiming Aperture Portal Gun
        const gunAng = Math.atan2(aimY - (player.y - 4), aimX - player.x);
        c.rotate(gunAng);
        rr(c, 2, -5, 16, 7, 3, '#ffffff', '#0f172a', 1.5);
        c.fillStyle = '#0ea5e9';
        c.fillRect(9, -3.5, 5, 3);
        c.restore();

        // Crosshair at mouse cursor (shows Blue / Orange portal status arcs!)
        c.save();
        c.translate(aimX, aimY);
        c.beginPath(); c.arc(0, 0, 10, Math.PI * 0.6, Math.PI * 1.4);
        c.strokeStyle = portals[0] ? '#0ea5e9' : 'rgba(14,165,233,0.45)'; c.lineWidth = 3; c.stroke();
        c.beginPath(); c.arc(0, 0, 10, -Math.PI * 0.4, Math.PI * 0.4);
        c.strokeStyle = portals[1] ? '#f97316' : 'rgba(249,115,22,0.45)'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill();
        c.restore();

        // 7. Sleek Top Aperture HUD Strip
        c.fillStyle = '#0b1120';
        c.fillRect(0, 0, 960, OY);
        txt(c, `CHAMBER ${ch.name}`, 16, 14, 12, '#38bdf8', 'left', 800);
        txt(c, ch.hint, 480, 14, 11, '#e2e8f0', 'center', 600);
        hud.button(838, 3, 110, 22, 'RESET [C]', false, '#f97316');

        if (transition > 0) {
          hud.banner('TEST CHAMBER COMPLETE!', 'Proceeding to Next Chamber...', Math.min(1, transition * 1.6), '#38bdf8');
        }
      }
    };
  }

  registerGame({
    id: 'gravity',
    title: 'Portal Chamber',
    cat: 'Puzzle',
    counterpart: 'Portal 2D',
    create: createGravity,
    description: 'Fire linked Blue and Orange portals onto white Aperture panels to conserve momentum, fling across toxic pits and drop Companion Cubes onto switches.',
    guide: 'A D / ← →|Move,W / Space|Jump,Left Click / Q|Blue Portal,Right Click / E|Orange Portal,F|Carry / Drop Cube,C|Reset chamber',
    modes: ['10 Test Chambers', 'Speed Chambers'],
    modeDetails: [
      'Solve all 10 Aperture physics chambers with portals, Companion Cubes, buttons and gravity flings.',
      'Time-attack through all 10 chambers — faster total completion awards a huge speedrun bonus.'
    ],
    mastery: [
      'Fall from height into a floor portal to launch horizontally out of a wall portal at conserved speed!',
      'Complete Chamber 1 using both Blue and Orange portals',
      'Clear 5 Test Chambers including a high-speed momentum fling',
      'Complete all 10 Aperture Test Chambers'
    ],
    playTips: 'Only bright white panels accept portals — dark industrial steel deflects portal shots. Press F near a Companion Cube to pick it up or drop it onto a Red Floor Button!',
    aliases: 'portal 2d aperture science physics momentum fling blue orange cube chamber puzzle',
    soundBank: 2,
    controller: ['Space', 'KeyQ', 'KeyE', 'KeyF', 'KeyC'],
    cover(h) {
      const { c, rect, path, line, ell, dot, grad, sky, glow, sparkle, rr, txt } = h;
      sky('#cbd5e1', '#94a3b8', '#64748b');
      // Sterile Aperture tile grid
      for (let x = 0; x <= 600; x += 48) line(x, 0, x, 320, 'rgba(15,23,42,0.12)', 1);
      for (let y = 0; y <= 320; y += 48) line(0, y, 600, y, 'rgba(15,23,42,0.12)', 1);
      // Dark steel ledges + white portalable surfaces
      rect(0, 240, 210, 80, '#1e293b');
      rect(390, 175, 210, 145, '#1e293b');
      rect(210, 278, 180, 42, '#16a34a'); // toxic goo pit
      rect(0, 56, 36, 184, '#f8fafc');    // left white wall
      rect(564, 30, 36, 145, '#f8fafc');  // right white wall
      // Glowing Electric Blue Portal (left) & Orange Portal (right)
      glow(40, 152, 68, '#0ea5e9aa');
      ell(38, 152, 12, 46, '#090d1a');
      c.beginPath(); c.ellipse(38, 152, 12, 46, 0, 0, TAU); c.strokeStyle = '#38bdf8'; c.lineWidth = 6; c.stroke();
      glow(560, 108, 68, '#f97316aa');
      ell(562, 108, 12, 46, '#090d1a');
      c.beginPath(); c.ellipse(562, 108, 12, 46, 0, 0, TAU); c.strokeStyle = '#fb923c'; c.lineWidth = 6; c.stroke();
      // Mid-air fling arc connecting the portals!
      c.save(); c.setLineDash([8, 8]);
      c.beginPath(); c.moveTo(52, 152); c.quadraticCurveTo(300, 42, 548, 108);
      c.strokeStyle = '#38bdf8'; c.lineWidth = 4; c.stroke();
      c.restore();
      // Flying Test Subject silhouette in orange jumpsuit
      rr(c, 282, 84, 24, 28, 6, '#f97316', '#0f172a', 2.5);
      dot(294, 72, 11, '#fde68a');
      rr(c, 300, 88, 24, 9, 4, '#ffffff', '#0f172a', 2);
      // Companion Cube with pink heart on red floor button
      rr(c, 456, 165, 52, 10, 4, '#ef4444', '#7f1d1d', 2);
      rr(c, 464, 125, 38, 38, 5, '#64748b', '#0f172a', 2.5);
      rr(c, 471, 132, 24, 24, 4, '#e2e8f0');
      dot(483, 144, 7, '#ec4899');
      sparkle(56, 134, 13, '#bae6fd');
      sparkle(544, 92, 13, '#fed7aa');
    }
  });

  // =========================================================================
  // GAME 8: stacker — Tower Drop (Stack / Tower Bloxx)
  // =========================================================================
  function createStacker(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const iso = isoKit(c);
    const speedTower = g.mode === 1;

    const INIT_SIZE = 168;
    const SLAB_H = 22;
    const PERFECT_TOL = speedTower ? 5.8 : 8.2;
    const PENTATONIC = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 96];

    // Isometric projection helper: maps 3D slab coords (x, z, level) -> screen (sx, sy)
    const COS30 = 0.866;
    const SIN30 = 0.5;
    let camY = 0;

    function proj(x, z, level) {
      return [
        480 + (x - z) * COS30,
        408 + (x + z) * SIN30 - level * SLAB_H + camY
      ];
    }

    function slabColors(hue) {
      const h = ((hue % 360) + 360) % 360;
      return {
        top: `hsl(${h}, 84%, 68%)`,
        left: `hsl(${h}, 76%, 48%)`,
        right: `hsl(${h}, 78%, 36%)`,
        edge: `hsl(${h}, 92%, 86%)`
      };
    }

    function drawIsoSlab(x, z, w, d, level, hue, alpha = 1, glowFlash = 0) {
      const cols = slabColors(hue);
      const x0 = x - w / 2, x1 = x + w / 2;
      const z0 = z - d / 2, z1 = z + d / 2;

      const p00 = proj(x0, z0, level); // back
      const p10 = proj(x1, z0, level); // right
      const p11 = proj(x1, z1, level); // front
      const p01 = proj(x0, z1, level); // left

      c.save();
      c.globalAlpha = clamp(alpha, 0, 1);

      // Left face (p01 -> p11 down by SLAB_H)
      c.beginPath();
      c.moveTo(p01[0], p01[1]);
      c.lineTo(p11[0], p11[1]);
      c.lineTo(p11[0], p11[1] + SLAB_H);
      c.lineTo(p01[0], p01[1] + SLAB_H);
      c.closePath();
      c.fillStyle = cols.left;
      c.fill();

      // Right face (p10 -> p11 down by SLAB_H)
      c.beginPath();
      c.moveTo(p10[0], p10[1]);
      c.lineTo(p11[0], p11[1]);
      c.lineTo(p11[0], p11[1] + SLAB_H);
      c.lineTo(p10[0], p10[1] + SLAB_H);
      c.closePath();
      c.fillStyle = cols.right;
      c.fill();

      // Top diamond face
      c.beginPath();
      c.moveTo(p00[0], p00[1]);
      c.lineTo(p10[0], p10[1]);
      c.lineTo(p11[0], p11[1]);
      c.lineTo(p01[0], p01[1]);
      c.closePath();
      c.fillStyle = glowFlash > 0 ? '#ffffff' : cols.top;
      c.fill();
      c.strokeStyle = cols.edge;
      c.lineWidth = 1.1;
      c.stroke();

      c.restore();
    }

    // Build initial stately rainbow pedestal (floors -4..0)
    const startHue = Math.floor(rand(0, 360));
    const stack = [];
    for (let lv = -4; lv <= 0; lv++) {
      stack.push({ x: 0, z: 0, w: INIT_SIZE, d: INIT_SIZE, level: lv, hue: startHue + (lv + 4) * 11, flash: 0 });
    }

    let floor = 0;
    let score = 0;
    let perfectChain = 0;
    let maxPerfectChain = 0;
    let mover = null;
    const debris = []; // { x, z, w, d, level, vx, vz, vy, hue, alpha }
    const halos = [];  // { x, z, w, d, level, grow, life }
    const clouds = Array.from({ length: 14 }, () => ({
      x: rand(40, 920),
      y: rand(40, 420),
      w: rand(55, 130),
      spd: rand(6, 18)
    }));
    const stars = Array.from({ length: 65 }, () => ({
      x: rand(10, 950),
      y: rand(10, 480),
      r: rand(0.9, 2.3),
      tw: rand(0, TAU)
    }));

    let t = 0;
    let overTimer = 0;
    let ended = false;

    function spawnMover() {
      const top = stack[stack.length - 1];
      const nextLv = top.level + 1;
      const axis = nextLv % 2 === 1 ? 'x' : 'z';
      const swing = 185;
      const spd = (speedTower ? 225 : 158) + Math.min(220, floor * (speedTower ? 6.2 : 3.8));
      mover = {
        x: axis === 'x' ? top.x - swing : top.x,
        z: axis === 'z' ? top.z - swing : top.z,
        w: top.w,
        d: top.d,
        level: nextLv,
        axis,
        dir: 1,
        swing,
        speed: spd,
        hue: top.hue + 11
      };
    }

    spawnMover();

    function dropSlab() {
      if (ended || !mover) return;
      const top = stack[stack.length - 1];
      const m = mover;
      const isX = m.axis === 'x';
      const delta = isX ? (m.x - top.x) : (m.z - top.z);
      const size = isX ? m.w : m.d;
      const absD = Math.abs(delta);

      // Total Miss -> tumble whole slab into the abyss
      if (absD >= size) {
        debris.push({
          x: m.x, z: m.z, w: m.w, d: m.d, level: m.level,
          vx: isX ? Math.sign(delta) * 55 : 0,
          vz: isX ? 0 : Math.sign(delta) * 55,
          vy: -2.2, hue: m.hue, alpha: 1
        });
        mover = null;
        ended = true;
        overTimer = 0.72;
        g.fx('boom');
        g.shake(7);
        playChord(g, [48, 47, 43], 0.45, 'sawtooth', 0.2);
        return;
      }

      let newX = m.x, newZ = m.z, newW = m.w, newD = m.d;
      let isPerfect = absD <= PERFECT_TOL;

      if (isPerfect) {
        // Perfect Snap!
        newX = top.x;
        newZ = top.z;
        perfectChain++;
        if (perfectChain > maxPerfectChain) maxPerfectChain = perfectChain;

        const pitch = PENTATONIC[Math.min(PENTATONIC.length - 1, perfectChain - 1)];
        playNote(g, pitch, 0.34, 'triangle', 0.34);
        playNote(g, pitch + 12, 0.2, 'sine', 0.14);

        halos.push({ x: newX, z: newZ, w: newW, d: newD, level: m.level, grow: 0, life: 0.55 });
        const [sx, sy] = proj(newX, newZ, m.level);
        g.burst(sx, sy, '#ffffff', 16);

        // Expand back toward INIT_SIZE after 5+ Perfects in a row!
        if (perfectChain >= 5) {
          g.medal(1);
          const beforeW = newW, beforeD = newD;
          newW = Math.min(INIT_SIZE, newW + 16);
          newD = Math.min(INIT_SIZE, newD + 16);
          const expanded = newW > beforeW || newD > beforeD;
          g.popup(sx, sy - 38, expanded ? `★ PERFECT ${perfectChain}× · EXPAND! ★` : `★ PERFECT ${perfectChain}×! ★`, '#fde047');
          playChord(g, [pitch, pitch + 4, pitch + 7], 0.36, 'triangle', 0.25);
        } else {
          g.popup(sx, sy - 32, `PERFECT! ${perfectChain}×`, '#fde047');
        }
      } else {
        // Clean Slice & Tumbling Overhang!
        perfectChain = 0;
        const overlap = size - absD;
        const cutSize = absD;
        if (isX) {
          newW = overlap;
          newX = top.x + delta * 0.5;
          const cutX = delta > 0 ? (newX + overlap * 0.5 + cutSize * 0.5) : (newX - overlap * 0.5 - cutSize * 0.5);
          debris.push({
            x: cutX, z: newZ, w: cutSize, d: newD, level: m.level,
            vx: Math.sign(delta) * 75, vz: 0, vy: -1.8, hue: m.hue, alpha: 1
          });
        } else {
          newD = overlap;
          newZ = top.z + delta * 0.5;
          const cutZ = delta > 0 ? (newZ + overlap * 0.5 + cutSize * 0.5) : (newZ - overlap * 0.5 - cutSize * 0.5);
          debris.push({
            x: newX, z: cutZ, w: newW, d: cutSize, level: m.level,
            vx: 0, vz: Math.sign(delta) * 75, vy: -1.8, hue: m.hue, alpha: 1
          });
        }
        playNote(g, 55 + (floor % 12), 0.16, 'triangle', 0.26);
        g.fx('tap');
      }

      floor++;
      const pts = (speedTower ? 150 : 100) + (isPerfect ? 60 * perfectChain : 0);
      score += pts;
      g.score(score);

      stack.push({ x: newX, z: newZ, w: newW, d: newD, level: m.level, hue: m.hue, flash: isPerfect ? 1 : 0 });
      if (stack.length > 34) stack.shift();

      if (floor >= 15) g.medal(0);
      if (floor >= 35) g.medal(2);

      spawnMover();
    }

    return {
      key(code) {
        if (code === 'Space' || code === 'Enter' || code === 'ArrowDown') {
          dropSlab();
        }
      },
      pointer(type) {
        if (type === 'down') dropSlab();
      },
      update(dt) {
        t += dt;

        // Smooth camera ascent
        const targetCamY = Math.max(0, (floor - 2) * SLAB_H);
        camY = lerp(camY, targetCamY, Math.min(1, dt * 6.5));

        for (const cl of clouds) {
          cl.x += cl.spd * dt;
          if (cl.x - cl.w > 980) cl.x = -cl.w;
        }

        if (mover) {
          const top = stack[stack.length - 1];
          if (mover.axis === 'x') {
            mover.x += mover.dir * mover.speed * dt;
            if (mover.x > top.x + mover.swing) { mover.x = top.x + mover.swing; mover.dir = -1; }
            if (mover.x < top.x - mover.swing) { mover.x = top.x - mover.swing; mover.dir = 1; }
          } else {
            mover.z += mover.dir * mover.speed * dt;
            if (mover.z > top.z + mover.swing) { mover.z = top.z + mover.swing; mover.dir = -1; }
            if (mover.z < top.z - mover.swing) { mover.z = top.z - mover.swing; mover.dir = 1; }
          }
        }

        for (const s of stack) if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 3.8);

        for (let i = debris.length - 1; i >= 0; i--) {
          const d = debris[i];
          d.x += d.vx * dt;
          d.z += d.vz * dt;
          d.vy -= 18 * dt;
          d.level += d.vy * dt;
          d.alpha -= dt * 0.95;
          if (d.alpha <= 0) debris.splice(i, 1);
        }

        for (let i = halos.length - 1; i >= 0; i--) {
          const h = halos[i];
          h.grow += dt * 78;
          h.life -= dt;
          if (h.life <= 0) halos.splice(i, 1);
        }

        if (ended) {
          overTimer -= dt;
          if (overTimer <= 0) {
            g.over('Tower Complete!', `Height: Floor ${floor} · Best Streak: ${maxPerfectChain}× Perfect`);
          }
        }
      },
      draw() {
        // Atmospheric Altitude Sky Gradient (Sunset -> Cerulean -> Cosmic Stratosphere!)
        const alt = clamp(floor / 35, 0, 1);
        const sky = c.createLinearGradient(0, 0, 0, 540);
        if (alt < 0.35) {
          sky.addColorStop(0, '#312e81');
          sky.addColorStop(0.55, '#db2777');
          sky.addColorStop(1, '#fdba74');
        } else if (alt < 0.72) {
          sky.addColorStop(0, '#0f172a');
          sky.addColorStop(0.55, '#1d4ed8');
          sky.addColorStop(1, '#38bdf8');
        } else {
          sky.addColorStop(0, '#040615');
          sky.addColorStop(0.55, '#3b0764');
          sky.addColorStop(1, '#0284c7');
        }
        c.fillStyle = sky;
        c.fillRect(0, 0, 960, 540);

        // Twinkling Stars (brighten with altitude!)
        const starAlpha = clamp(0.18 + alt * 0.85, 0.18, 1);
        for (const st of stars) {
          c.fillStyle = `rgba(255,255,255,${starAlpha * (0.45 + 0.55 * Math.sin(t * 2.5 + st.tw))})`;
          c.beginPath(); c.arc(st.x, st.y, st.r, 0, TAU); c.fill();
        }

        // Drifting Pastel Clouds (fade gently in upper atmosphere)
        if (alt < 0.82) {
          c.fillStyle = `rgba(255,255,255,${(1 - alt) * 0.22})`;
          for (const cl of clouds) {
            rr(c, cl.x, cl.y, cl.w, 18, 9, `rgba(255,255,255,${(1 - alt) * 0.20})`);
          }
        }

        // Decorative floating isometric crystals in the sky wings (isoKit)
        iso.isoCube(110, 170 + Math.sin(t * 1.6) * 8, 34, 18, 22, '#bae6fd44', '#38bdf833', '#0284c733');
        iso.isoCube(850, 210 + Math.cos(t * 1.4) * 8, 30, 16, 20, '#fbcfe844', '#f472b633', '#db277733');

        // Draw Stacked Rainbow Isometric Tower (bottom to top)
        for (const s of stack) {
          drawIsoSlab(s.x, s.z, s.w, s.d, s.level, s.hue, 1, s.flash);
        }

        // Expanding White Isometric Halo Rings on Perfect Drops!
        for (const h of halos) {
          const hw = (h.w + h.grow) / 2, hd = (h.d + h.grow) / 2;
          const p00 = proj(h.x - hw, h.z - hd, h.level);
          const p10 = proj(h.x + hw, h.z - hd, h.level);
          const p11 = proj(h.x + hw, h.z + hd, h.level);
          const p01 = proj(h.x - hw, h.z + hd, h.level);
          c.save();
          c.globalAlpha = clamp(h.life / 0.55, 0, 1);
          c.strokeStyle = '#ffffff';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(p00[0], p00[1]); c.lineTo(p10[0], p10[1]);
          c.lineTo(p11[0], p11[1]); c.lineTo(p01[0], p01[1]);
          c.closePath();
          c.stroke();
          c.restore();
        }

        // Tumbling Sliced Overhang Debris
        for (const d of debris) {
          drawIsoSlab(d.x, d.z, d.w, d.d, d.level, d.hue, d.alpha, 0);
        }

        // Active Gliding Slab
        if (mover) {
          drawIsoSlab(mover.x, mover.z, mover.w, mover.d, mover.level, mover.hue, 1, 0);
        }

        // Minimalist Floating Altitude HUD
        txt(c, String(floor), 480, 68, 66, 'rgba(255,255,255,0.92)', 'center', 900);
        txt(c, speedTower ? 'SPEED TOWER' : 'ZEN RAINBOW', 480, 114, 12, 'rgba(255,255,255,0.75)', 'center', 800);

        if (perfectChain >= 2) {
          hud.pill(386, 488, 188, 34, `★ PERFECT CHAIN ${perfectChain}×`, '#fde047');
        } else {
          txt(c, 'SPACE OR CLICK TO DROP SLAB · 5 PERFECTS EXPAND WIDTH!', 480, 514, 12, 'rgba(255,255,255,0.78)', 'center', 700);
        }
      }
    };
  }

  registerGame({
    id: 'stacker',
    title: 'Tower Drop',
    cat: 'Arcade',
    counterpart: 'Stack / Tower Bloxx',
    create: createStacker,
    description: 'Drop gliding isometric rainbow slabs cleanly atop your soaring sky tower. Overhangs slice off while 5 Perfects in a row expand your slab!',
    guide: 'Space / Enter|Drop slab,Click or tap anywhere|Drop slab',
    modes: ['Zen Rainbow', 'Speed Tower'],
    modeDetails: [
      'Relaxed rainbow climb from sunset clouds into the cosmic stratosphere with generous Perfect snaps.',
      'Faster oscillation speed, tighter precision tolerances and 1.5× score per floor.'
    ],
    mastery: [
      'Listen to the rising pentatonic chimes — chain 5 Perfect drops in a row to expand a narrow slab back out!',
      'Stack your isometric tower to Floor 15',
      'Land 5 Perfect drops in a row to trigger Slab Expansion',
      'Climb into the golden stratosphere at Floor 35+'
    ],
    playTips: 'Watch the leading diagonal edge of the gliding slab align with the corner right underneath it — tap cleanly on rhythm!',
    aliases: 'stack tower bloxx isometric drop blocks timing rainbow zen arcade precision',
    soundBank: 4,
    controller: ['Space'],
    cover(h) {
      const { c, path, grad, sky, glow, sparkle, stars, float } = h;
      sky('#1e1b4b', '#9d174d', '#fb923c');
      stars(45, 620, 175);
      glow(300, 130, 170, '#fde04755');
      // Towering Isometric Rainbow Stack!
      function isoSlab(cx, cy, w, hh, hue) {
        const q = w * 0.48;
        path([cx - w, cy, cx, cy + q, cx, cy + q + hh, cx - w, cy + hh], `hsl(${hue},76%,48%)`);
        path([cx + w, cy, cx, cy + q, cx, cy + q + hh, cx + w, cy + hh], `hsl(${hue},78%,36%)`);
        path([cx - w, cy, cx, cy - q, cx + w, cy, cx, cy + q], `hsl(${hue},86%,68%)`);
      }
      for (let i = 0; i < 8; i++) {
        const w = 104 - i * 4;
        isoSlab(300, 290 - i * 24, w, 24, 195 + i * 24);
      }
      // Radiant white perfect halo ring around top stacked slab
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(300, 122 - 42); c.lineTo(392, 122); c.lineTo(300, 122 + 42); c.lineTo(208, 122); c.closePath();
      c.stroke();
      // Gliding top slab approaching from upper right!
      isoSlab(352 + float * 8, 92 - float * 2, 74, 24, 38);
      sparkle(300, 74, 15, '#ffffff');
      sparkle(216, 132, 11, '#fde047');
    }
  });

  // =========================================================================
  // GAME 9: claw — Arcade Claw (UFO Catcher / Claw Machine)
  // =========================================================================
  function createClaw(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const blitz = g.mode === 1;

    // Glass Arcade Cabinet Geometry
    const CAB_X = 96, CAB_Y = 74, CAB_W = 636, CAB_H = 420;
    const CHUTE_X = 104, CHUTE_W = 122;
    const PIT_L = 242, PIT_R = 716, PIT_FLOOR = 472;
    const RAIL_Y = 108;

    const PRIZE_TYPES = [
      { id: 'bear',    name: 'Teddy Bear',     pts: 150, r: 22, weight: 0.55, col: '#b45309', accent: '#fde68a' },
      { id: 'cat',     name: 'Space Cat',      pts: 200, r: 21, weight: 0.62, col: '#a855f7', accent: '#e9d5ff' },
      { id: 'dino',    name: 'Mint Dino',      pts: 220, r: 23, weight: 0.68, col: '#10b981', accent: '#fef08a' },
      { id: 'capsule', name: 'Mystery Capsule',pts: 250, r: 19, weight: 0.45, col: '#ef4444', accent: '#ffffff', bonus: true },
      { id: 'star',    name: 'Gold Star',      pts: 350, r: 22, weight: 0.72, col: '#f59e0b', accent: '#fef08a' },
      { id: 'diamond', name: 'Diamond Trophy', pts: 750, r: 21, weight: 0.85, col: '#38bdf8', accent: '#e0f2fe', rare: true }
    ];

    let prizes = [];
    let shelf = [];
    let nextPrizeId = 1;

    function spawnWave(count = 14) {
      // Ensure at least 2 rare Diamond Trophies & 2 Mystery Capsules in pit
      const guaranteed = ['diamond', 'diamond', 'star', 'capsule', 'capsule'];
      for (let i = 0; i < count; i++) {
        let spec;
        if (i < guaranteed.length && prizes.filter(p => p.spec.id === guaranteed[i]).length < 2) {
          spec = PRIZE_TYPES.find(t => t.id === guaranteed[i]);
        } else {
          spec = PRIZE_TYPES[Math.floor(gameRoll() * 5)];
        }
        const row = i < 7 ? 0 : (i < 12 ? 1 : 2);
        const px = PIT_L + 34 + ((i * 73 + Math.floor(rand(0, 32))) % (PIT_R - PIT_L - 68));
        const py = PIT_FLOOR - spec.r - row * 34 - rand(0, 12);
        prizes.push({
          uid: nextPrizeId++,
          spec,
          x: clamp(px, PIT_L + spec.r + 6, PIT_R - spec.r - 6),
          y: py,
          vx: 0, vy: 0,
          rot: rand(-0.22, 0.22),
          grabbed: false,
          fallingInChute: false
        });
      }
      settlePit(16);
    }

    function settlePit(iters = 4) {
      for (let it = 0; it < iters; it++) {
        for (const p of prizes) {
          if (p.grabbed || p.fallingInChute) continue;
          p.y = Math.min(PIT_FLOOR - p.spec.r, p.y + 4);
          p.x = clamp(p.x, PIT_L + p.spec.r + 4, PIT_R - p.spec.r - 4);
        }
        for (let i = 0; i < prizes.length; i++) {
          const a = prizes[i];
          if (a.grabbed || a.fallingInChute) continue;
          for (let j = i + 1; j < prizes.length; j++) {
            const b = prizes[j];
            if (b.grabbed || b.fallingInChute) continue;
            const dx = b.x - a.x, dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const minD = a.spec.r + b.spec.r - 2;
            if (d < minD) {
              const push = (minD - d) * 0.5;
              const nx = dx / d, ny = dy / d;
              a.x -= nx * push; a.y -= ny * push;
              b.x += nx * push; b.y += ny * push;
            }
          }
        }
      }
    }

    spawnWave(15);

    // Claw & Trolley Mechanics
    let trolleyX = 460;
    let trolleyVX = 0;
    let ropeLen = 42;
    let sway = 0;
    let swayVel = 0;
    let prongOpen = 0.25; // 0 = closed, 1 = wide open
    let state = 'aim'; // 'aim' | 'drop' | 'grab' | 'lift' | 'return' | 'release'
    let stateTimer = 0;
    let heldPrize = null;
    let gripRisk = 0; // chance to slip during lift
    let slipTimer = 0;
    let wobbleAmt = 0;

    let tokens = 8;
    let timeLeft = 60.0;
    let score = 0;
    let streak = 0;
    let caughtCount = 0;
    let caughtDiamond = false;
    let dragging = false;
    let dragTargetX = 460;
    let finished = false;
    let t = 0;

    function clawTip() {
      const len = ropeLen + 26;
      return {
        x: trolleyX + Math.sin(sway) * len,
        y: RAIL_Y + Math.cos(sway) * len
      };
    }

    function startDrop() {
      if (finished || state !== 'aim') return;
      if (!blitz && tokens <= 0) return;
      if (!blitz) tokens--;
      state = 'drop';
      stateTimer = 0;
      heldPrize = null;
      g.fx('click');
      playNote(g, 64, 0.12, 'triangle', 0.22);
    }

    function finishRun() {
      if (finished) return;
      finished = true;
      g.over(blitz ? 'Time’s Up!' : 'Out of Tokens!', `Prizes Won: ${caughtCount} · Score ${score}`);
    }

    function drawPrizeSprite(x, y, spec, rot = 0, scale = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(scale, scale);
      const r = spec.r;

      if (spec.id === 'bear') {
        // Cute Teddy Bear Plush
        c.fillStyle = spec.col;
        c.beginPath(); c.arc(-r * 0.58, -r * 0.58, r * 0.34, 0, TAU); c.fill();
        c.beginPath(); c.arc(r * 0.58, -r * 0.58, r * 0.34, 0, TAU); c.fill();
        c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.fill();
        c.strokeStyle = '#451a03'; c.lineWidth = 2; c.stroke();
        c.fillStyle = spec.accent;
        c.beginPath(); c.ellipse(0, r * 0.18, r * 0.44, r * 0.32, 0, 0, TAU); c.fill();
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-r * 0.28, -r * 0.14, 2.6, 0, TAU); c.arc(r * 0.28, -r * 0.14, 2.6, 0, TAU); c.arc(0, r * 0.08, 3, 0, TAU); c.fill();
      } else if (spec.id === 'cat') {
        // Space Cat Plush
        c.fillStyle = spec.col;
        c.beginPath(); c.moveTo(-r * 0.72, -r * 0.2); c.lineTo(-r * 0.62, -r * 0.95); c.lineTo(-r * 0.12, -r * 0.62); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(r * 0.72, -r * 0.2); c.lineTo(r * 0.62, -r * 0.95); c.lineTo(r * 0.12, -r * 0.62); c.closePath(); c.fill();
        c.beginPath(); c.arc(0, 0, r * 0.86, 0, TAU); c.fill();
        c.strokeStyle = '#3b0764'; c.lineWidth = 2; c.stroke();
        rr(c, -r * 0.58, -r * 0.32, r * 1.16, r * 0.48, 6, '#38bdf8', '#ffffff', 1.4);
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-r * 0.24, -r * 0.08, 2.4, 0, TAU); c.arc(r * 0.24, -r * 0.08, 2.4, 0, TAU); c.fill();
      } else if (spec.id === 'dino') {
        // Mint Dino Plush
        c.fillStyle = spec.accent;
        for (let k = -1; k <= 1; k++) {
          c.beginPath(); c.moveTo(k * 7 - 4, -r * 0.75); c.lineTo(k * 7, -r * 1.08); c.lineTo(k * 7 + 4, -r * 0.75); c.closePath(); c.fill();
        }
        c.fillStyle = spec.col;
        c.beginPath(); c.ellipse(0, 2, r * 0.92, r * 0.82, 0, 0, TAU); c.fill();
        c.strokeStyle = '#064e3b'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#a7f3d0';
        c.beginPath(); c.ellipse(0, r * 0.28, r * 0.55, r * 0.34, 0, 0, TAU); c.fill();
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-r * 0.3, -r * 0.16, 2.6, 0, TAU); c.arc(r * 0.3, -r * 0.16, 2.6, 0, TAU); c.fill();
      } else if (spec.id === 'capsule') {
        // Gachapon Mystery Capsule
        c.beginPath(); c.arc(0, 0, r * 0.92, Math.PI, 0); c.fillStyle = '#ef4444'; c.fill();
        c.beginPath(); c.arc(0, 0, r * 0.92, 0, Math.PI); c.fillStyle = '#f8fafc'; c.fill();
        c.beginPath(); c.arc(0, 0, r * 0.92, 0, TAU); c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#0f172a'; c.fillRect(-r * 0.9, -2, r * 1.8, 4);
        c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fillStyle = '#fde047'; c.fill(); c.stroke();
      } else if (spec.id === 'star') {
        // Golden Star Plush
        drawStar(c, 0, 0, r * 1.05, '#facc15', '#b45309', 0);
        c.fillStyle = '#0f172a';
        c.beginPath(); c.arc(-5, -2, 2.2, 0, TAU); c.arc(5, -2, 2.2, 0, TAU); c.fill();
      } else {
        // Rare Diamond Trophy!
        drawGlow(c, 0, 0, r * 1.45, '#38bdf8', 0.45);
        c.beginPath();
        c.moveTo(0, -r * 1.05); c.lineTo(r * 0.88, -r * 0.15);
        c.lineTo(0, r * 1.05); c.lineTo(-r * 0.88, -r * 0.15);
        c.closePath();
        c.fillStyle = '#38bdf8'; c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.stroke();
        c.beginPath();
        c.moveTo(0, -r * 1.05); c.lineTo(r * 0.35, -r * 0.15); c.lineTo(0, r * 1.05); c.lineTo(-r * 0.35, -r * 0.15); c.closePath();
        c.fillStyle = '#bae6fd'; c.fill();
      }
      c.restore();
    }

    return {
      key(code) {
        if (code === 'Space' || code === 'Enter' || code === 'ArrowDown' || code === 'KeyS') {
          startDrop();
        }
      },
      pointer(type, x, y) {
        if (type === 'down') {
          // Clicking big red DROP button on cabinet console
          if (hud.hitRect(x, y, 422, 496, 176, 36)) { startDrop(); return; }
          if (state === 'aim' && x >= PIT_L - 10 && x <= PIT_R + 10 && y >= CAB_Y && y <= PIT_FLOOR) {
            dragging = true;
            dragTargetX = clamp(x, PIT_L + 22, PIT_R - 22);
          }
        } else if (type === 'move' && dragging && state === 'aim') {
          dragTargetX = clamp(x, PIT_L + 22, PIT_R - 22);
        } else if (type === 'up') {
          if (dragging && state === 'aim') {
            dragging = false;
            startDrop();
          }
          dragging = false;
        }
      },
      update(dt) {
        if (finished) return;
        t += dt;

        if (blitz) {
          timeLeft -= dt;
          if (timeLeft <= 0) {
            timeLeft = 0;
            finishRun();
            return;
          }
        }

        // Update tumbling prizes falling into Drop Chute or settling
        for (let i = prizes.length - 1; i >= 0; i--) {
          const p = prizes[i];
          if (p.grabbed) continue;
          if (p.fallingInChute) {
            p.vy += 680 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += 4 * dt;
            if (p.y >= 488) {
              // Prize delivered cleanly into Drop Chute!
              prizes.splice(i, 1);
              caughtCount++;
              streak++;
              const mult = Math.min(3, 1 + Math.floor((streak - 1) / 2) * 0.5);
              const pts = Math.round(p.spec.pts * mult);
              score += pts;
              g.score(score);
              shelf.push(p.spec);

              g.fx('clear');
              playChord(g, p.spec.rare ? [64, 68, 71, 76, 83] : [60, 64, 67, 72], 0.42, 'triangle', 0.28);
              g.burst(CHUTE_X + CHUTE_W / 2, 456, p.spec.rare ? '#38bdf8' : '#fde047', p.spec.rare ? 26 : 16);
              g.popup(CHUTE_X + CHUTE_W / 2, 420, `+${pts} ${p.spec.name}!`, p.spec.rare ? '#7dd3fc' : '#fde047');

              if (p.spec.bonus) {
                if (blitz) { timeLeft += 5; g.popup(CHUTE_X + CHUTE_W / 2, 386, '+5s BONUS!', '#4ade80'); }
                else { tokens++; g.popup(CHUTE_X + CHUTE_W / 2, 386, '+1 FREE TOKEN!', '#4ade80'); }
              }
              if (p.spec.rare) caughtDiamond = true;
              if (caughtCount >= 2) g.medal(0);
              if (caughtDiamond || streak >= 3) g.medal(1);
              if (score >= 2200) g.medal(2);
            }
          } else {
            // Simple gravity back to pit if slipped
            if (p.y < PIT_FLOOR - p.spec.r) {
              p.vy += 620 * dt;
              p.y += p.vy * dt;
              if (p.y >= PIT_FLOOR - p.spec.r) { p.y = PIT_FLOOR - p.spec.r; p.vy = 0; }
            }
          }
        }
        settlePit(1);
        if (prizes.filter(p => !p.grabbed && !p.fallingInChute).length < 7) {
          spawnWave(8);
          g.popup(480, 180, 'PRIZE REFILL!', '#f472b6');
        }

        const prevVX = trolleyVX;
        const speedMult = blitz ? 1.42 : 1.0;

        if (state === 'aim') {
          const dir = (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0) - (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0);
          if (dir !== 0) {
            dragging = false;
            trolleyVX = lerp(trolleyVX, dir * 270 * speedMult, Math.min(1, dt * 12));
          } else if (dragging) {
            trolleyVX = clamp((dragTargetX - trolleyX) * 9, -320, 320);
          } else {
            trolleyVX *= Math.pow(0.002, dt);
          }
          trolleyX = clamp(trolleyX + trolleyVX * dt, PIT_L + 22, PIT_R - 22);
          prongOpen = lerp(prongOpen, 0.28, dt * 7);
          ropeLen = lerp(ropeLen, 42, dt * 8);
        } else if (state === 'drop') {
          trolleyVX *= Math.pow(0.01, dt);
          prongOpen = lerp(prongOpen, 1.0, dt * 11);
          ropeLen += 245 * speedMult * dt;
          const tip = clawTip();
          // Stop when hitting pit floor OR directly touching a prize!
          let hitPrize = null;
          for (const p of prizes) {
            if (p.grabbed || p.fallingInChute) continue;
            if (dist(tip.x, tip.y + 8, p.x, p.y) <= p.spec.r + 12) {
              hitPrize = p;
              break;
            }
          }
          if (hitPrize || tip.y >= PIT_FLOOR - 14) {
            state = 'grab';
            stateTimer = 0.28;
            g.fx('tap');
          }
        } else if (state === 'grab') {
          prongOpen = lerp(prongOpen, 0.08, dt * 14);
          stateTimer -= dt;
          if (stateTimer <= 0) {
            // Evaluate grip catch!
            const tip = clawTip();
            let best = null, bestD = 36;
            for (const p of prizes) {
              if (p.grabbed || p.fallingInChute) continue;
              const d = dist(tip.x, tip.y + 10, p.x, p.y);
              if (d < bestD && Math.abs(tip.x - p.x) <= p.spec.r * 1.18) {
                bestD = d;
                best = p;
              }
            }
            if (best) {
              best.grabbed = true;
              heldPrize = best;
              const err = Math.abs(tip.x - best.x);
              // Dead-center grabs (<10px) hold solid; off-center grabs carry slip tension!
              gripRisk = err <= 10 ? 0.03 : clamp((err - 9) / 22, 0.1, 0.58) * best.spec.weight;
              slipTimer = 0.35 + gameRoll() * 0.55;
              wobbleAmt = gripRisk;
              playNote(g, 72, 0.18, 'triangle', 0.25);
              g.popup(tip.x, tip.y - 26, err <= 10 ? 'LOCKED GRIP!' : 'SNAGGED!', err <= 10 ? '#4ade80' : '#fde047');
            } else {
              streak = 0;
              g.fx('hit');
            }
            state = 'lift';
          }
        } else if (state === 'lift') {
          ropeLen -= 195 * speedMult * dt;
          if (heldPrize && gripRisk > 0.12) {
            slipTimer -= dt;
            if (slipTimer <= 0) {
              slipTimer = 99;
              if (gameRoll() < gripRisk) {
                // Realistic off-center slip back into pit!
                heldPrize.grabbed = false;
                heldPrize.vy = 20;
                heldPrize = null;
                streak = 0;
                wobbleAmt = 0;
                g.fx('hit');
                g.popup(trolleyX, RAIL_Y + ropeLen, 'SLIPPED!', '#f87171');
              }
            }
          }
          if (ropeLen <= 44) {
            ropeLen = 44;
            state = heldPrize ? 'return' : 'aim';
            if (!heldPrize && !blitz && tokens <= 0) finishRun();
          }
        } else if (state === 'return') {
          const targetX = CHUTE_X + CHUTE_W / 2;
          const dx = targetX - trolleyX;
          trolleyVX = clamp(dx * 5, -240 * speedMult, 240 * speedMult);
          trolleyX += trolleyVX * dt;
          if (Math.abs(dx) < 5) {
            trolleyX = targetX;
            trolleyVX = 0;
            state = 'release';
            stateTimer = 0.36;
            if (heldPrize) {
              heldPrize.grabbed = false;
              heldPrize.fallingInChute = true;
              heldPrize.vx = 0;
              heldPrize.vy = 40;
              heldPrize = null;
              wobbleAmt = 0;
              g.fx('tap');
            }
          }
        } else if (state === 'release') {
          prongOpen = lerp(prongOpen, 1.0, dt * 12);
          stateTimer -= dt;
          if (stateTimer <= 0) {
            trolleyX = lerp(trolleyX, 440, 0.35);
            state = 'aim';
            if (!blitz && tokens <= 0) {
              // Wait until prize finishes dropping into chute
              if (!prizes.some(p => p.fallingInChute)) finishRun();
            }
          }
        }

        // Pendulum sway physics driven by trolley horizontal acceleration!
        const accel = (trolleyVX - prevVX) / Math.max(0.004, dt);
        swayVel += (-accel * 0.00028 - sway * 18 - swayVel * 3.1) * dt;
        sway = clamp(sway + swayVel * dt, -0.34, 0.34);

        if (heldPrize) {
          const tip = clawTip();
          heldPrize.x = tip.x + (wobbleAmt > 0.15 ? Math.sin(t * 36) * 2.5 : 0);
          heldPrize.y = tip.y + 16;
          heldPrize.rot = sway * 1.1;
        }
      },
      draw() {
        // Arcade Floor Backdrop
        const bg = c.createRadialGradient(420, 260, 40, 420, 260, 560);
        bg.addColorStop(0, '#27124a');
        bg.addColorStop(1, '#0a0717');
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);

        // 1. Illuminated Arcade Cabinet Body & Marquee Header
        rr(c, CAB_X - 10, 12, CAB_W + 20, 520, 18, '#ec4899', '#fbcfe8', 3);
        rr(c, CAB_X - 2, 18, CAB_W + 4, 52, 12, '#0f172a', '#38bdf8', 2.5);
        // Chasing neon marquee bulbs
        for (let i = 0; i < 18; i++) {
          const bx = CAB_X + 18 + i * 35;
          const lit = ((Math.floor(t * 6) + i) % 3) === 0;
          c.beginPath(); c.arc(bx, 24, 3.5, 0, TAU);
          c.fillStyle = lit ? '#fde047' : '#334155'; c.fill();
          c.beginPath(); c.arc(bx, 64, 3.5, 0, TAU);
          c.fillStyle = lit ? '#38bdf8' : '#334155'; c.fill();
        }
        txt(c, '★  UFO PRIZE CATCHER  ★', CAB_X + CAB_W / 2, 45, 22, '#fef08a', 'center', 900);

        // Interior Illuminated Showcase Glass Box
        const cabBg = c.createLinearGradient(0, CAB_Y, 0, CAB_Y + CAB_H);
        cabBg.addColorStop(0, '#131d3b');
        cabBg.addColorStop(0.65, '#1e2952');
        cabBg.addColorStop(1, '#0f172a');
        rr(c, CAB_X, CAB_Y, CAB_W, CAB_H, 10, cabBg, '#7dd3fc', 2.5);

        // LED interior vertical corner light strips
        c.fillStyle = 'rgba(56,189,248,0.22)';
        c.fillRect(CAB_X + 4, CAB_Y + 4, 6, CAB_H - 8);
        c.fillRect(CAB_X + CAB_W - 10, CAB_Y + 4, 6, CAB_H - 8);

        // Overhead Chrome Gantry Rail
        rr(c, CAB_X + 10, RAIL_Y - 10, CAB_W - 20, 12, 4, '#94a3b8', '#334155', 1.5);
        rr(c, CAB_X + 10, RAIL_Y - 8, CAB_W - 20, 4, 2, '#f8fafc');

        // Acrylic Divider Wall & Glowing Green Prize Drop Chute (Left)
        rr(c, CHUTE_X, 344, CHUTE_W, 142, 8, 'rgba(15,23,42,0.88)', '#22c55e', 2.2);
        txt(c, 'PRIZE', CHUTE_X + CHUTE_W / 2, 384, 15, '#4ade80', 'center', 900);
        txt(c, 'CHUTE', CHUTE_X + CHUTE_W / 2, 404, 15, '#4ade80', 'center', 900);
        txt(c, '▼ ▼ ▼', CHUTE_X + CHUTE_W / 2, 434, 16, '#86efac', 'center', 900);
        // Clear acrylic baffle wall separating chute from prize pit
        rr(c, PIT_L - 8, 336, 8, 150, 3, 'rgba(186,230,253,0.45)', '#ffffff88', 1.2);

        // Prize Pit Floor Cushion
        rr(c, PIT_L, PIT_FLOOR, PIT_R - PIT_L + 8, 18, 4, '#312e81', '#6366f1', 1.5);

        // Aim Drop Laser Guide when aiming
        if (state === 'aim') {
          c.save();
          c.setLineDash([5, 6]);
          c.strokeStyle = 'rgba(250,204,21,0.34)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(trolleyX, RAIL_Y + ropeLen + 26);
          c.lineTo(trolleyX, PIT_FLOOR);
          c.stroke();
          c.restore();
        }

        // 2. Draw All Layered Plushies & Treasures
        for (const p of prizes) {
          drawPrizeSprite(p.x, p.y, p.spec, p.rot, 1);
        }

        // 3. Draw Chrome Mechanical Trolley, Steel Cable & 2-Prong Claw
        // Trolley Carriage
        rr(c, trolleyX - 24, RAIL_Y - 14, 48, 22, 6, '#e2e8f0', '#0f172a', 2);
        rr(c, trolleyX - 10, RAIL_Y - 9, 20, 10, 3, '#38bdf8');

        // Cable & Swinging Claw Assembly
        const tip = clawTip();
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(trolleyX, RAIL_Y + 8);
        c.lineTo(tip.x - Math.sin(sway) * 24, tip.y - Math.cos(sway) * 24);
        c.stroke();

        c.save();
        c.translate(tip.x - Math.sin(sway) * 24, tip.y - Math.cos(sway) * 24);
        c.rotate(-sway);
        // Claw hub
        rr(c, -15, -4, 30, 16, 6, '#f1f5f9', '#0f172a', 2);
        c.beginPath(); c.arc(0, 4, 4, 0, TAU); c.fillStyle = '#ec4899'; c.fill();
        // Dual articulated chrome prongs!
        const spread = 0.24 + prongOpen * 0.72;
        for (const side of [-1, 1]) {
          c.save();
          c.translate(side * 11, 10);
          c.rotate(side * -spread);
          c.strokeStyle = '#0f172a';
          c.lineWidth = 7;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(0, 0); c.lineTo(side * 16, 18); c.lineTo(side * 4, 34); c.stroke();
          c.strokeStyle = '#e2e8f0';
          c.lineWidth = 4;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(side * 16, 18); c.lineTo(side * 4, 34); c.stroke();
          c.restore();
        }
        c.restore();

        // Diagonal Cabinet Glass Specular Glare
        c.fillStyle = 'rgba(255,255,255,0.04)';
        c.beginPath();
        c.moveTo(CAB_X + 60, CAB_Y); c.lineTo(CAB_X + 180, CAB_Y);
        c.lineTo(CAB_X + 40, CAB_Y + CAB_H); c.lineTo(CAB_X, CAB_Y + CAB_H);
        c.closePath(); c.fill();

        // Bottom Arcade Control Deck
        const btnLabel = { aim: 'DROP CLAW [SPACE]', drop: 'DROPPING...', grab: 'GRABBING...', lift: 'LIFTING...', return: 'RETURNING...', release: 'DROPPING PRIZE!' }[state] || 'WORKING...';
        hud.button(422, 496, 176, 36, btnLabel, state === 'aim', '#fde047');
        txt(c, '← → OR DRAG TO POSITION', 248, 514, 12, '#ffffff', 'center', 800);

        // 4. Right Prize Shelf & Token / Timer Console
        hud.panel(748, 16, 196, 508, 16, 'rgba(12,15,32,0.92)', '#ec489988');
        txt(c, blitz ? 'BLITZ CLOCK' : 'TOKENS LEFT', 846, 42, 12, '#f472b6', 'center', 800);
        txt(c, blitz ? timeLeft.toFixed(1) + 's' : String(tokens), 846, 78, 34, blitz && timeLeft < 10 ? '#ef4444' : '#fde047', 'center', 900);

        const mult = Math.min(3, 1 + Math.floor(Math.max(0, streak - 1) / 2) * 0.5);
        txt(c, `STREAK ${streak}×  (${mult.toFixed(1)}× PTS)`, 846, 114, 12, streak >= 2 ? '#4ade80' : '#94a3b8', 'center', 800);

        // Prize Values Legend
        rr(c, 760, 134, 172, 108, 10, 'rgba(15,23,42,0.85)', 'rgba(255,255,255,0.12)', 1);
        txt(c, 'PRIZE VALUES', 846, 150, 10, '#7dd3fc', 'center', 800);
        txt(c, 'Diamond Trophy · 750', 846, 170, 11, '#7dd3fc', 'center', 700);
        txt(c, 'Gold Star Plush · 350', 846, 188, 11, '#fde047', 'center', 700);
        txt(c, 'Capsule · 250 + Bonus', 846, 206, 11, '#fca5a5', 'center', 700);
        txt(c, 'Plushies · 150 – 220', 846, 224, 11, '#cbd5e1', 'center', 700);

        // Collected Prize Shelf Display
        txt(c, `PRIZE SHELF (${shelf.length})`, 846, 266, 12, '#e2e8f0', 'center', 800);
        for (let r = 0; r < 4; r++) {
          rr(c, 762, 314 + r * 54, 168, 6, 3, '#475569');
        }
        const recent = shelf.slice(-12);
        recent.forEach((spec, idx) => {
          const col = idx % 3, row = Math.floor(idx / 3);
          drawPrizeSprite(790 + col * 56, 298 + row * 54, spec, 0, 0.72);
        });
      }
    };
  }

  registerGame({
    id: 'claw',
    title: 'Arcade Claw',
    cat: 'Arcade',
    counterpart: 'UFO Catcher / Claw Machine',
    create: createClaw,
    description: 'Position a swinging chrome dual-prong claw over plushies, Mystery Capsules and rare Diamond Trophies and haul them into the drop chute.',
    guide: '← → / A D|Move trolley,Drag glass|Aim & release to drop,Space / Enter|Drop claw',
    modes: ['Prize Cabinet', '60s Grab Blitz'],
    modeDetails: [
      '8 arcade tokens to haul rare plushies and trophies — Mystery Capsules award +1 Free Token!',
      '60-second high-speed grab frenzy with unlimited fast-reel drops and +5s bonus capsules.'
    ],
    mastery: [
      'Center the claw directly over a prize to lock grip tight — off-center catches can wobble and slip on lift!',
      'Deliver your first 2 prizes cleanly into the drop chute',
      'Catch a rare Diamond Trophy or chain 3 prizes in a row',
      'Score 2,200+ points in a single arcade session'
    ],
    playTips: 'Wait half a beat for pendulum sway to settle before dropping! Aim for Mystery Capsules early to earn extra tokens or blitz time.',
    aliases: 'claw machine ufo catcher crane arcade plushies prizes gachapon grabber diamond',
    soundBank: 10,
    controller: ['Space'],
    cover(h) {
      const { c, rect, path, line, dot, grad, sky, glow, sparkle, float, rr, txt } = h;
      sky('#1c0b36', '#33125e', '#100821');
      // Illuminated Pink-Cyan Arcade Cabinet
      rr(c, 82, 16, 436, 288, 16, '#ec4899', '#fbcfe8', 3.5);
      rr(c, 92, 24, 416, 42, 10, '#0f172a', '#38bdf8', 2);
      txt(c, '★ ARCADE CLAW ★', 300, 46, 20, '#fef08a', 'center', 900);
      rr(c, 96, 72, 408, 222, 8, grad(0, 72, 0, 294, '#131d3b', '#0f172a'), '#7dd3fc', 2);
      // Gantry & steel cable
      rect(104, 86, 392, 8, '#cbd5e1');
      rr(c, 276, 80, 48, 18, 5, '#f8fafc', '#0f172a', 2);
      line(300, 98, 300, 146 + float * 5, '#cbd5e1', 3);
      // Dual chrome claw prongs gripping glowing Diamond Trophy!
      const cy = 148 + float * 5;
      rr(c, 284, cy - 4, 32, 14, 5, '#f1f5f9', '#0f172a', 2);
      path([290, cy + 8, 268, cy + 32, 284, cy + 54], '#e2e8f0', 5);
      path([310, cy + 8, 332, cy + 32, 316, cy + 54], '#e2e8f0', 5);
      glow(300, cy + 38, 42, '#38bdf899');
      path([300, cy + 16, 322, cy + 36, 300, cy + 58, 278, cy + 36], '#38bdf8');
      path([300, cy + 16, 309, cy + 36, 300, cy + 58, 291, cy + 36], '#bae6fd');
      // Colorful pile of plushies at bottom
      const pit = [
        [205, 264, 24, '#b45309'], [255, 266, 23, '#a855f7'], [312, 268, 25, '#10b981'],
        [368, 264, 23, '#facc15'], [422, 266, 24, '#ef4444'], [466, 266, 22, '#f472b6']
      ];
      for (const [px, py, pr, col] of pit) {
        dot(px, py, pr, col);
        dot(px - 6, py - 5, 3, '#0f172a');
        dot(px + 6, py - 5, 3, '#0f172a');
      }
      // Green drop chute on left
      rr(c, 102, 212, 72, 76, 6, '#0f172a', '#22c55e', 2.5);
      txt(c, 'PRIZE', 138, 244, 12, '#4ade80', 'center', 900);
      txt(c, '▼', 138, 266, 15, '#86efac', 'center', 900);
      sparkle(300, cy + 20, 14, '#ffffff');
      sparkle(368, 236, 11, '#fde047');
    }
  });

  // =========================================================================
  // GAME 10: pachinko — Peg Cascade (Peggle)
  // =========================================================================
  function createPachinko(g) {
    const c = g.ctx;
    const hud = hudKit(c);
    const feverChal = g.mode === 1;

    // Ornate Peggle Stage Bounds
    const AX = 114, AY = 24, AW = 732, AH = 502;
    const CANNON_X = 480, CANNON_Y = 58;
    const PEG_R = 10.5;
    const BALL_R = 8;
    const GRAV = 450;

    // Ascending harmonic Lydian/Major pitch sequence for consecutive peg hits!
    const PEG_SCALE = [60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 81, 83, 84, 86, 88, 90, 91, 93, 96];
    const ODE_TO_JOY = [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74];

    const POWERS = ['Multiball', 'Super Blast', 'Aim Guide'];

    // 6 handcrafted ornate peg stages
    function buildStageLayout(idx) {
      const pts = [];
      const add = (x, y) => {
        if (x < AX + 36 || x > AX + AW - 36 || y < 126 || y > 456) return;
        for (const p of pts) if (dist(p.x, p.y, x, y) < 28) return;
        pts.push({ x, y });
      };

      if (idx === 0) {
        // Stage 1: Sunburst Arch
        for (let ring = 0; ring < 3; ring++) {
          const rad = 115 + ring * 68;
          const cnt = 11 + ring * 4;
          for (let i = 0; i < cnt; i++) {
            const ang = lerp(0.18, Math.PI - 0.18, i / (cnt - 1));
            add(480 + Math.cos(ang) * rad * 1.18, 128 + Math.sin(ang) * rad * 0.92);
          }
        }
        for (let i = -2; i <= 2; i++) add(480 + i * 44, 198 + Math.abs(i) * 16);
      } else if (idx === 1) {
        // Stage 2: Twin Spirals
        for (const cx of [315, 645]) {
          for (let i = 0; i < 20; i++) {
            const ang = i * 0.56;
            const rad = 28 + i * 6.4;
            add(cx + Math.cos(ang) * rad, 285 + Math.sin(ang) * rad * 0.92);
          }
        }
        for (let r = 0; r < 5; r++) add(480, 165 + r * 54);
      } else if (idx === 2) {
        // Stage 3: Cathedral Rose Mandala
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * TAU;
          add(480 + Math.cos(ang) * 76, 285 + Math.sin(ang) * 68);
        }
        for (let k = 0; k < 16; k++) {
          const ang = (k / 16) * TAU;
          add(480 + Math.cos(ang) * 155, 285 + Math.sin(ang) * 128);
        }
        for (let k = 0; k < 20; k++) {
          const ang = (k / 20) * TAU;
          add(480 + Math.cos(ang) * 245, 285 + Math.sin(ang) * 162);
        }
      } else if (idx === 3) {
        // Stage 4: Cascade Waves
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 10; col++) {
            const x = AX + 62 + col * 68 + (row % 2 ? 26 : 0);
            const y = 152 + row * 62 + Math.sin(col * 0.85 + row) * 22;
            add(x, y);
          }
        }
      } else if (idx === 4) {
        // Stage 5: Pyramid Vault
        for (let row = 0; row < 7; row++) {
          const cnt = row + 3;
          for (let i = 0; i < cnt; i++) {
            const x = 480 + (i - (cnt - 1) / 2) * 58;
            const y = 148 + row * 48;
            add(x, y);
          }
        }
      } else {
        // Stage 6: Grand Symphony Finale
        for (let row = 0; row < 6; row++) {
          for (let col = 0; col < 11; col++) {
            const x = AX + 52 + col * 63;
            const y = 146 + row * 54 + ((col + row) % 2 ? 12 : -12);
            if (dist(x, y, 480, 290) > 62) add(x, y);
          }
        }
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          add(480 + Math.cos(a) * 44, 290 + Math.sin(a) * 44);
        }
      }

      // Shuffle indices cleanly via gameRoll to pick 16-18 Orange, 2 Green Power, 1 Purple Bonus
      const order = pts.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(gameRoll() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const orangeGoal = Math.min(feverChal ? 20 : 16, Math.floor(pts.length * 0.4));
      return pts.map((pt, i) => {
        const rank = order.indexOf(i);
        let type = 'blue';
        if (rank < orangeGoal) type = 'orange';
        else if (rank < orangeGoal + 2) type = 'green';
        else if (rank === orangeGoal + 2) type = 'purple';
        return {
          x: pt.x, y: pt.y,
          type,
          hit: false,
          cleared: false,
          glow: 0,
          power: POWERS[(idx + rank) % POWERS.length]
        };
      });
    }

    const STAGE_NAMES = ['Sunburst Arch', 'Twin Spirals', 'Cathedral Rose', 'Cascade Waves', 'Pyramid Vault', 'Grand Symphony'];
    const STAGE_TINTS = [
      ['#1e3a8a', '#312e81', '#0f172a'],
      ['#065f46', '#1e3a8a', '#09152b'],
      ['#581c87', '#312e81', '#0d0924'],
      ['#0c4a6e', '#1e1b4b', '#071126'],
      ['#78350f', '#451a03', '#140c0a'],
      ['#831843', '#312e81', '#09091a']
    ];

    let stageIdx = 0;
    let pegs = [];
    let totalOrange = 16;
    let ballsLeft = feverChal ? 8 : 10;
    let balls = []; // active chrome balls: { x, y, vx, vy, stuckT, trail }
    let score = 0;
    let turnScore = 0;
    let turnHits = 0;
    let turnChain = 0;
    let aimAngle = Math.PI * 0.5;
    let aimGuideShots = 0;

    let bucketX = 480;
    let bucketDir = 1;
    let feverMode = false;
    let feverTimer = 0;
    let feverMelodyIdx = 0;
    let feverNoteAcc = 0;
    let slowMo = false;
    let freeBallEarned = false;
    let powerTriggered = false;
    let stageBanner = 0;
    let finished = false;
    let t = 0;

    function loadStage(idx) {
      stageIdx = idx;
      pegs = buildStageLayout(idx);
      totalOrange = pegs.filter(p => p.type === 'orange').length;
      balls = [];
      ballsLeft = Math.max(ballsLeft, feverChal ? 8 : 10);
      feverMode = false;
      feverTimer = 0;
      slowMo = false;
      turnScore = 0;
      turnHits = 0;
      turnChain = 0;
      stageBanner = 2.0;
    }

    function orangeRemaining() {
      let n = 0;
      for (const p of pegs) if (p.type === 'orange' && !p.hit && !p.cleared) n++;
      return n;
    }

    function feverMultiplier() {
      const cleared = totalOrange - orangeRemaining();
      const frac = cleared / Math.max(1, totalOrange);
      if (orangeRemaining() === 0) return 10;
      if (frac >= 0.78) return 5;
      if (frac >= 0.52) return 3;
      if (frac >= 0.28) return 2;
      return 1;
    }

    function rotatePurplePeg() {
      for (const p of pegs) if (p.type === 'purple' && !p.hit && !p.cleared) p.type = 'blue';
      const blues = pegs.filter(p => p.type === 'blue' && !p.hit && !p.cleared);
      if (blues.length) blues[Math.floor(gameRoll() * blues.length)].type = 'purple';
    }

    function fireBall() {
      if (finished || balls.length > 0 || feverMode || ballsLeft <= 0) return;
      stageBanner = 0;
      ballsLeft--;
      turnScore = 0;
      turnHits = 0;
      turnChain = 0;
      const spd = 560;
      balls.push({
        x: CANNON_X + Math.cos(aimAngle) * 32,
        y: CANNON_Y + Math.sin(aimAngle) * 32,
        vx: Math.cos(aimAngle) * spd,
        vy: Math.sin(aimAngle) * spd,
        stuckT: 0,
        trail: []
      });
      if (aimGuideShots > 0) aimGuideShots--;
      g.fx('shoot');
      playNote(g, 55, 0.12, 'triangle', 0.22);
    }

    function hitPeg(p, ball) {
      if (p.cleared) return;
      if (!p.hit) {
        p.hit = true;
        p.glow = 1;
        turnHits++;
        turnChain++;
        const base = p.type === 'purple' ? 500 : p.type === 'orange' ? 100 : p.type === 'green' ? 150 : 10;
        const mult = feverMultiplier();
        const pts = base * mult;
        turnScore += pts;
        score += pts;
        g.score(score);

        // Ascending musical pitch scale per consecutive hit!
        const midi = PEG_SCALE[Math.min(PEG_SCALE.length - 1, turnChain - 1)];
        playNote(g, midi, 0.24, p.type === 'orange' ? 'triangle' : 'sine', 0.30);

        const col = p.type === 'orange' ? '#fb923c' : p.type === 'purple' ? '#c084fc' : p.type === 'green' ? '#4ade80' : '#38bdf8';
        g.burst(p.x, p.y, col, p.type === 'orange' ? 12 : 6);
        if (base >= 100) g.popup(p.x, p.y - 14, '+' + pts, col);

        // Green Power Peg Specials!
        if (p.type === 'green') {
          powerTriggered = true;
          g.fx('clear');
          if (freeBallEarned && powerTriggered) g.medal(1);
          if (p.power === 'Multiball') {
            balls.push({
              x: ball.x, y: ball.y,
              vx: -ball.vx * 0.92 + rand(-40, 40),
              vy: Math.min(-140, ball.vy - 80),
              stuckT: 0, trail: []
            });
            g.popup(p.x, p.y - 34, '★ MULTIBALL! ★', '#4ade80');
          } else if (p.power === 'Super Blast') {
            g.shake(7);
            g.burst(p.x, p.y, '#4ade80', 26);
            g.popup(p.x, p.y - 34, '★ SUPER BLAST! ★', '#4ade80');
            for (const q of pegs) {
              if (!q.hit && !q.cleared && dist(p.x, p.y, q.x, q.y) <= 82) hitPeg(q, ball);
            }
          } else {
            aimGuideShots += 2;
            g.popup(p.x, p.y - 34, '★ AIM GUIDE ×2! ★', '#4ade80');
          }
        }

        // Check EXTREME FEVER (last Orange Peg cleared!)
        if (p.type === 'orange' && orangeRemaining() === 0 && !feverMode) {
          feverMode = true;
          feverTimer = 4.4;
          feverMelodyIdx = 0;
          feverNoteAcc = 0;
          slowMo = false;
          g.fx('clear');
          g.shake(8);
          g.flash?.('#fde047', 0.25);
          g.burst(p.x, p.y, '#fde047', 34);
          g.popup(480, 180, '★ EXTREME FEVER!! ★', '#fde047');
          if (stageIdx === 0) g.medal(0);
        }
      } else {
        // Re-bouncing off an already-lit peg plays crisp quiet bell tap
        p.glow = 1;
        playNote(g, 72 + (turnChain % 8), 0.10, 'sine', 0.14);
      }
      if (score >= 150000) g.medal(2);
    }

    function endTurn() {
      // Clear all hit pegs cleanly
      let bonus = 0;
      for (const p of pegs) {
        if (p.hit && !p.cleared) {
          p.cleared = true;
          bonus += 25;
        }
      }
      if (turnHits >= 12) {
        const styleBonus = turnHits * 100;
        score += styleBonus;
        g.score(score);
        g.popup(480, 240, `STYLE BONUS +${styleBonus}!`, '#fde047');
      }
      rotatePurplePeg();

      if (feverMode) {
        // Advance stage once fever finishes!
        return;
      }
      if (ballsLeft <= 0 && orangeRemaining() > 0) {
        finished = true;
        g.over('Stage Incomplete', `Cleared ${stageIdx} of ${STAGE_NAMES.length} Grand Stages`);
      }
    }

    function advanceAfterFever() {
      // Unused balls bonus (+10,000 each!)
      const ballBonus = ballsLeft * 10000;
      score += ballBonus;
      g.score(score);
      if (score >= 150000) g.medal(2);
      if (stageIdx + 1 < STAGE_NAMES.length) {
        ballsLeft = Math.min(12, ballsLeft + 4);
        loadStage(stageIdx + 1);
      } else {
        finished = true;
        g.medal(2);
        g.over('Grand Peggle Master!', `All 6 Stages Cleared · Score ${score.toLocaleString()}`);
      }
    }

    loadStage(0);

    return {
      key(code) {
        if (code === 'Space' || code === 'Enter') fireBall();
      },
      pointer(type, x, y) {
        if (type === 'move' || type === 'down') {
          const ang = Math.atan2(Math.max(18, y - CANNON_Y), x - CANNON_X);
          aimAngle = clamp(ang, 0.18, Math.PI - 0.18);
        }
        if (type === 'down') fireBall();
      },
      update(dt) {
        if (finished) return;
        t += dt;
        if (stageBanner > 0) stageBanner -= dt;

        // Keyboard fine cannon aim
        const aimDir = (g.down('ArrowLeft') || g.down('KeyA') ? 1 : 0) - (g.down('ArrowRight') || g.down('KeyD') ? 1 : 0);
        if (aimDir !== 0) {
          const spd = g.down('ShiftLeft') || g.down('ShiftRight') ? 0.42 : 1.35;
          aimAngle = clamp(aimAngle + aimDir * spd * dt, 0.18, Math.PI - 0.18);
        }

        // Slide Free-Ball Catcher Bucket smoothly
        const bSpd = feverMode ? 0 : 148;
        bucketX += bucketDir * bSpd * dt;
        if (bucketX > AX + AW - 78) { bucketX = AX + AW - 78; bucketDir = -1; }
        if (bucketX < AX + 78) { bucketX = AX + 78; bucketDir = 1; }

        // Decay peg hit glow
        for (const p of pegs) if (p.glow > 0) p.glow = Math.max(0, p.glow - dt * 2.5);

        // EXTREME FEVER Ode-to-Joy Celebration & Fireworks!
        if (feverMode) {
          feverTimer -= dt;
          feverNoteAcc += dt;
          if (feverMelodyIdx < ODE_TO_JOY.length && feverNoteAcc >= 0.24) {
            feverNoteAcc -= 0.24;
            playNote(g, ODE_TO_JOY[feverMelodyIdx], 0.26, 'triangle', 0.34);
            if (feverMelodyIdx % 3 === 0) {
              g.burst(rand(AX + 80, AX + AW - 80), rand(110, 320), ['#fde047', '#38bdf8', '#f472b6', '#4ade80'][feverMelodyIdx % 4], 16);
            }
            feverMelodyIdx++;
          }
          if (feverTimer <= 0 && balls.length === 0) {
            advanceAfterFever();
            return;
          }
        }

        // Detect Dramatic Last-Orange-Peg Slow-Mo Zoom!
        slowMo = false;
        if (!feverMode && orangeRemaining() === 1 && balls.length === 1) {
          const lastO = pegs.find(p => p.type === 'orange' && !p.hit && !p.cleared);
          const b = balls[0];
          if (lastO && dist(b.x, b.y, lastO.x, lastO.y) < 92) {
            const dot = (lastO.x - b.x) * b.vx + (lastO.y - b.y) * b.vy;
            if (dot > 0) slowMo = true;
          }
        }

        const simDt = slowMo ? dt * 0.28 : dt;
        const SUB = 4;
        const h = simDt / SUB;

        // Substepped Elastic Peg Physics
        for (let bi = balls.length - 1; bi >= 0; bi--) {
          const b = balls[bi];
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 14) b.trail.shift();

          for (let s = 0; s < SUB; s++) {
            b.vy += GRAV * h;
            b.x += b.vx * h;
            b.y += b.vy * h;

            // Ornate Side Walls & Ceiling Ricochets
            if (b.x < AX + BALL_R + 6) { b.x = AX + BALL_R + 6; b.vx = Math.abs(b.vx) * 0.85; }
            if (b.x > AX + AW - BALL_R - 6) { b.x = AX + AW - BALL_R - 6; b.vx = -Math.abs(b.vx) * 0.85; }
            if (b.y < AY + BALL_R + 6) { b.y = AY + BALL_R + 6; b.vy = Math.abs(b.vy) * 0.85; }

            // Circle-vs-Circle Peg Collisions
            for (const p of pegs) {
              if (p.cleared) continue;
              const dx = b.x - p.x, dy = b.y - p.y;
              const d2 = dx * dx + dy * dy;
              const minD = BALL_R + PEG_R;
              if (d2 < minD * minD && d2 > 0.0001) {
                const d = Math.sqrt(d2);
                const nx = dx / d, ny = dy / d;
                b.x = p.x + nx * (minD + 0.5);
                b.y = p.y + ny * (minD + 0.5);
                const vn = b.vx * nx + b.vy * ny;
                if (vn < 0) {
                  b.vx -= 1.82 * vn * nx;
                  b.vy -= 1.82 * vn * ny;
                  // Ensure lively bounce speed
                  const sp = Math.hypot(b.vx, b.vy);
                  if (sp < 130) { b.vx += nx * 70; b.vy += ny * 70; }
                }
                hitPeg(p, b);
              }
            }
          }

          // Anti-stuck safeguard (pop blocking peg if ball gets pinned)
          if (Math.hypot(b.vx, b.vy) < 28) {
            b.stuckT += dt;
            if (b.stuckT > 0.45) {
              b.stuckT = 0;
              for (const p of pegs) {
                if (!p.cleared && dist(b.x, b.y, p.x, p.y) < BALL_R + PEG_R + 10) {
                  p.cleared = true;
                  g.burst(p.x, p.y, '#ffffff', 8);
                }
              }
              b.vy += 90;
            }
          } else {
            b.stuckT = 0;
          }

          // Bottom Catcher Bucket OR 5 Extreme Fever Jackpot Buckets!
          if (b.y >= 500) {
            if (feverMode) {
              const slot = clamp(Math.floor((b.x - AX) / (AW / 5)), 0, 4);
              const prizes = [10000, 50000, 100000, 50000, 10000];
              const bonus = prizes[slot];
              score += bonus;
              g.score(score);
              g.fx('clear');
              g.burst(b.x, 502, '#fde047', 30);
              g.popup(b.x, 456, `FEVER +${bonus.toLocaleString()}!`, '#fde047');
              if (score >= 150000) g.medal(2);
              balls.splice(bi, 1);
            } else if (Math.abs(b.x - bucketX) <= 56) {
              // Caught in Sliding Free-Ball Bucket!
              ballsLeft++;
              freeBallEarned = true;
              if (freeBallEarned && powerTriggered) g.medal(1);
              g.fx('clear');
              playChord(g, [60, 64, 67, 72], 0.36, 'triangle', 0.28);
              g.burst(bucketX, 504, '#4ade80', 22);
              g.popup(bucketX, 464, '★ FREE BALL! ★', '#4ade80');
              balls.splice(bi, 1);
            } else if (b.y > 532) {
              balls.splice(bi, 1);
            }
            if (balls.length === 0) {
              if (feverMode) feverTimer = Math.min(feverTimer, 1.4);
              else endTurn();
            }
          }
        }
      },
      draw() {
        const tint = STAGE_TINTS[stageIdx % STAGE_TINTS.length];

        // Theater Velvet Outer Frame
        c.fillStyle = '#090714';
        c.fillRect(0, 0, 960, 540);

        // Ornate Stage Backdrop with Radial Sunburst
        const stG = c.createRadialGradient(480, 260, 40, 480, 280, 460);
        stG.addColorStop(0, feverMode ? '#4c1d95' : tint[0]);
        stG.addColorStop(0.65, tint[1]);
        stG.addColorStop(1, tint[2]);
        rr(c, AX, AY, AW, AH, 18, stG, '#eab308', 3.5);

        // Subtle sunburst rays (burst into vibrant rainbow during EXTREME FEVER!)
        c.save();
        c.beginPath(); c.roundRect(AX + 2, AY + 2, AW - 4, AH - 4, 16); c.clip();
        c.translate(480, 270);
        c.rotate(t * (feverMode ? 0.55 : 0.08));
        const rayCount = 16;
        for (let i = 0; i < rayCount; i++) {
          c.rotate(TAU / rayCount);
          c.fillStyle = feverMode
            ? `hsla(${(i * 28 + t * 140) % 360}, 90%, 60%, 0.16)`
            : 'rgba(255,255,255,0.035)';
          c.beginPath(); c.moveTo(0, 0); c.lineTo(440, -24); c.lineTo(440, 24); c.closePath(); c.fill();
        }
        c.restore();

        // Dramatic Spotlight Dim during Last-Orange-Peg Slow-Mo!
        if (slowMo && balls.length) {
          c.fillStyle = 'rgba(4,6,18,0.45)';
          c.fillRect(AX, AY, AW, AH);
          drawGlow(c, balls[0].x, balls[0].y, 120, '#fde047', 0.32);
        }

        // Dotted Ballistic Cannon Aim Trajectory Preview
        if (balls.length === 0 && !feverMode && ballsLeft > 0) {
          let sx = CANNON_X + Math.cos(aimAngle) * 32;
          let sy = CANNON_Y + Math.sin(aimAngle) * 32;
          let svx = Math.cos(aimAngle) * 560;
          let svy = Math.sin(aimAngle) * 560;
          const dots = aimGuideShots > 0 ? 34 : 18;
          let bounced = false;
          for (let i = 0; i < dots; i++) {
            const stepT = 0.025;
            svy += GRAV * stepT;
            sx += svx * stepT;
            sy += svy * stepT;
            if (sx < AX + 14) { sx = AX + 14; svx = Math.abs(svx) * 0.85; }
            if (sx > AX + AW - 14) { sx = AX + AW - 14; svx = -Math.abs(svx) * 0.85; }
            // Preview first peg bounce when Aim Guide is active!
            if (aimGuideShots > 0 && !bounced) {
              for (const p of pegs) {
                if (!p.cleared && dist(sx, sy, p.x, p.y) < BALL_R + PEG_R) {
                  const nx = (sx - p.x) / (dist(sx, sy, p.x, p.y) || 1);
                  const ny = (sy - p.y) / (dist(sx, sy, p.x, p.y) || 1);
                  const vn = svx * nx + svy * ny;
                  svx -= 1.82 * vn * nx; svy -= 1.82 * vn * ny;
                  bounced = true;
                  break;
                }
              }
            }
            c.fillStyle = aimGuideShots > 0 ? `rgba(74,222,128,${1 - i / dots})` : `rgba(255,255,255,${0.85 * (1 - i / dots)})`;
            c.beginPath(); c.arc(sx, sy, aimGuideShots > 0 ? 3.5 : 2.8, 0, TAU); c.fill();
          }
        }

        // Draw Glowing Pegs!
        for (const p of pegs) {
          if (p.cleared) continue;
          const baseCol = p.type === 'orange' ? '#f97316' : p.type === 'purple' ? '#a855f7' : p.type === 'green' ? '#22c55e' : '#0ea5e9';
          const litCol  = p.type === 'orange' ? '#fef08a' : p.type === 'purple' ? '#f5d0fe' : p.type === 'green' ? '#bbf7d0' : '#bae6fd';
          if (p.hit || p.type === 'orange' || p.type === 'purple' || p.type === 'green') {
            drawGlow(c, p.x, p.y, p.hit ? 24 : 18, baseCol, p.hit ? 0.65 : 0.32);
          }
          c.beginPath(); c.arc(p.x, p.y, PEG_R, 0, TAU);
          c.fillStyle = p.hit ? litCol : baseCol;
          c.fill();
          c.lineWidth = p.hit ? 2.6 : 1.8;
          c.strokeStyle = p.hit ? '#ffffff' : '#0f172a';
          c.stroke();
          // Glossy jewel highlight
          c.beginPath(); c.arc(p.x - 3.2, p.y - 3.2, 3.2, 0, TAU);
          c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
        }

        // Top Silver Ornate Cannon
        c.save();
        c.translate(CANNON_X, CANNON_Y);
        c.rotate(aimAngle - Math.PI / 2);
        rr(c, -11, 0, 22, 34, 6, '#e2e8f0', '#0f172a', 2);
        rr(c, -14, 24, 28, 8, 3, '#facc15', '#713f12', 1.5);
        c.restore();
        c.beginPath(); c.arc(CANNON_X, CANNON_Y, 22, 0, TAU);
        c.fillStyle = '#334155'; c.fill();
        c.strokeStyle = '#eab308'; c.lineWidth = 3; c.stroke();
        c.beginPath(); c.arc(CANNON_X, CANNON_Y, 12, 0, TAU);
        c.fillStyle = '#e2e8f0'; c.fill();

        // Bottom Sliding Free-Ball Bucket OR 5 Extreme Fever Jackpot Buckets
        if (feverMode) {
          const labels = ['10K', '50K', '100K', '50K', '10K'];
          const cols = ['#38bdf8', '#a855f7', '#fde047', '#a855f7', '#38bdf8'];
          const sw = AW / 5;
          for (let i = 0; i < 5; i++) {
            const sx = AX + i * sw + 4;
            rr(c, sx, 496, sw - 8, 28, 8, cols[i], '#ffffff', 2);
            txt(c, labels[i], sx + (sw - 8) / 2, 511, 15, '#06121f', 'center', 900);
          }
        } else {
          rr(c, bucketX - 54, 496, 108, 24, 9, '#0f172a', '#4ade80', 2.5);
          rr(c, bucketX - 46, 501, 92, 14, 6, '#22c55e');
          txt(c, 'FREE BALL', bucketX, 509, 10, '#052e16', 'center', 900);
        }

        // Active Gleaming Chrome Balls & Trails
        for (const b of balls) {
          for (let i = 0; i < b.trail.length; i++) {
            const tp = b.trail[i];
            const a = (i + 1) / b.trail.length;
            c.fillStyle = feverMode ? `hsla(${(t * 240 + i * 24) % 360},90%,65%,${a * 0.5})` : `rgba(186,230,253,${a * 0.45})`;
            c.beginPath(); c.arc(tp.x, tp.y, BALL_R * a * 0.85, 0, TAU); c.fill();
          }
          const bg = c.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, BALL_R);
          bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.5, '#cbd5e1'); bg.addColorStop(1, '#334155');
          c.beginPath(); c.arc(b.x, b.y, BALL_R, 0, TAU); c.fillStyle = bg; c.fill();
          c.strokeStyle = '#0f172a'; c.lineWidth = 1.4; c.stroke();
        }

        // Left Glass Ball Tube HUD
        hud.panel(18, 28, 82, 490, 16, 'rgba(12,16,32,0.9)', '#eab30888');
        txt(c, 'BALLS', 59, 54, 12, '#fde047', 'center', 800);
        txt(c, String(ballsLeft), 59, 82, 26, '#ffffff', 'center', 900);
        rr(c, 39, 104, 40, 344, 20, 'rgba(2,6,23,0.85)', '#38bdf866', 2);
        const visBalls = Math.min(12, ballsLeft);
        for (let i = 0; i < visBalls; i++) {
          const by = 432 - i * 26;
          const bg = c.createRadialGradient(55, by - 3, 2, 59, by, 10);
          bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#cbd5e1'); bg.addColorStop(1, '#475569');
          c.beginPath(); c.arc(59, by, 10, 0, TAU); c.fillStyle = bg; c.fill();
        }
        txt(c, `STAGE ${stageIdx + 1}/6`, 59, 474, 11, '#94a3b8', 'center', 800);
        txt(c, STAGE_NAMES[stageIdx].split(' ')[0], 59, 494, 10, '#e2e8f0', 'center', 700);

        // Right Fever Thermometer HUD
        const remO = orangeRemaining();
        const mult = feverMultiplier();
        const feverFrac = clamp((totalOrange - remO) / Math.max(1, totalOrange), 0, 1);
        hud.panel(860, 28, 82, 490, 16, 'rgba(12,16,32,0.9)', feverMode ? '#fde047' : '#f9731688');
        txt(c, 'FEVER', 901, 54, 12, '#fb923c', 'center', 800);
        txt(c, mult + '×', 901, 84, 26, feverMode ? '#fde047' : '#fb923c', 'center', 900);
        // Thermometer column
        rr(c, 883, 110, 36, 300, 18, '#090d1a', 'rgba(255,255,255,0.18)', 1.5);
        const fH = Math.max(8, 294 * feverFrac);
        const fg = c.createLinearGradient(0, 410, 0, 110);
        fg.addColorStop(0, '#f97316'); fg.addColorStop(0.6, '#facc15'); fg.addColorStop(1, '#ef4444');
        rr(c, 886, 407 - fH, 30, fH, 15, fg);
        txt(c, 'ORANGE', 901, 438, 10, '#fb923c', 'center', 800);
        txt(c, `${remO} LEFT`, 901, 460, 14, '#ffffff', 'center', 900);
        if (aimGuideShots > 0) txt(c, 'GUIDE ×' + aimGuideShots, 901, 492, 10, '#4ade80', 'center', 800);

        if (stageBanner > 0) {
          hud.banner(`STAGE ${stageIdx + 1}: ${STAGE_NAMES[stageIdx]}`, `Clear all ${totalOrange} glowing Orange Fever Pegs!`, Math.min(1, stageBanner), '#fde047');
        }
      }
    };
  }

  registerGame({
    id: 'pachinko',
    title: 'Peg Cascade',
    cat: 'Arcade',
    counterpart: 'Peggle',
    create: createPachinko,
    description: 'Aim the silver top cannon and clear every glowing Orange Fever Peg with musical cascading bounces, Green Power Pegs and Extreme Fever!',
    guide: 'Mouse|Aim cannon,Click / Space|Fire steel ball,← → / A D|Fine aim,Shift|Precision aim',
    modes: ['6 Grand Stages', 'Fever Challenge'],
    modeDetails: [
      'Conquer 6 ornate theatrical peg stages with 10 chrome balls, Free-Ball bucket catches and Extreme Fever jackpots.',
      'High-stakes Fever Challenge with 8 balls and 20 Orange Fever Pegs per stage.'
    ],
    mastery: [
      'Hit Green Power Pegs early for Multiball, Super Blast or Aim Guide, and time shots to drop into the sliding Free-Ball bucket!',
      'Clear every Orange Peg on Stage 1 to trigger Extreme Fever',
      'Catch a Free Ball in the bottom bucket and trigger a Green Power Peg',
      'Conquer all 6 Grand Stages or score 150,000+ points'
    ],
    playTips: 'Watch the Purple 2× Bonus Peg move each turn — hitting it late at 5× Fever Multiplier yields massive score bursts!',
    aliases: 'peggle pachinko pegs fever orange cannon bounce arcade multiball ode to joy',
    soundBank: 4,
    controller: ['Space'],
    cover(h) {
      const { c, path, line, dot, grad, sky, glow, sparkle, float, rr } = h;
      sky('#1e3a8a', '#312e81', '#0d0924');
      // Rainbow Extreme Fever Sunburst
      glow(300, 160, 210, '#fde04755');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        path([300, 160, 300 + Math.cos(a) * 340, 160 + Math.sin(a) * 340, 300 + Math.cos(a + 0.24) * 340, 160 + Math.sin(a + 0.24) * 340], `hsla(${i * 30},90%,60%,0.14)`);
      }
      // Gold Ornate Theater Frame
      rr(c, 34, 14, 532, 292, 18, null, '#eab308', 4.5);
      // Silver Top Cannon
      dot(300, 34, 24, '#334155');
      path([292, 34, 308, 34, 318, 70, 286, 70], '#e2e8f0');
      // Dotted rainbow bounce trajectory
      c.save(); c.setLineDash([6, 6]);
      path([302, 72, 218, 165, 368, 186, 300, 288], '#fde047', 4);
      c.restore();
      // Glowing Peg Constellation (Blue, Orange Fever, Green Power, Purple Bonus)
      const pegs = [
        [152, 130, '#0ea5e9'], [218, 165, '#f97316'], [280, 128, '#0ea5e9'], [342, 134, '#22c55e'],
        [404, 130, '#0ea5e9'], [456, 164, '#f97316'], [172, 212, '#f97316'], [246, 224, '#0ea5e9'],
        [314, 214, '#a855f7'], [368, 186, '#f97316'], [432, 224, '#0ea5e9'], [212, 266, '#0ea5e9'],
        [390, 262, '#22c55e'], [478, 228, '#f97316'], [128, 186, '#0ea5e9']
      ];
      for (const [px, py, col] of pegs) {
        glow(px, py, 22, col + '88');
        dot(px, py, 11, col);
        dot(px - 3, py - 3, 3.5, '#ffffff');
      }
      // Gleaming Chrome Ball ricocheting mid-air!
      const bx = 368, by = 186 + float * 3;
      glow(bx, by, 28, '#ffffffcc');
      dot(bx, by, 10, '#e2e8f0');
      dot(bx - 3, by - 3, 3.5, '#ffffff');
      // Free-ball green bucket at bottom
      rr(c, 244, 280, 112, 22, 8, '#0f172a', '#4ade80', 3);
      rr(c, 254, 285, 92, 10, 4, '#22c55e');
      sparkle(218, 165, 16, '#fde047');
      sparkle(368, 186, 18, '#ffffff');
      sparkle(314, 214, 12, '#f5d0fe');
    }
  });
})();
