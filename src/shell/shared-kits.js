// === Studio Shared Kits & Unified Game Registration ===
const CUSTOM_COVERS = Object.create(null);
const NEW_GAMES = [];
const GAME_PATCHES = Object.create(null);

function registerGame(def) {
 if (!def || !def.id) throw new Error('registerGame requires an id');
 if (def.cover) CUSTOM_COVERS[def.id] = def.cover;
 NEW_GAMES.push(def);
}

function patchGame(id, patch) {
 if (!id || !patch) return;
 if (patch.cover) CUSTOM_COVERS[id] = patch.cover;
 GAME_PATCHES[id] = Object.assign(GAME_PATCHES[id] || {}, patch);
}

// Real-world counterpart metadata for the returning 100 classics
const OLD_COUNTERPARTS = {
 slope:'Slope', pulse:'Geometry Dash', snake:'Classic Snake', aero:'Flappy Bird',
 sprint:'Chrome Dino', drift:'Asteroids', prism:'Arkanoid', stack:'Tetris',
 merge:'2048', sweep:'Minesweeper', chess:'Chess', penalty:'Penalty Kick',
 strikers:'Arcade Soccer', rally:'Arcade Tennis', boxer:'Punch-Out!!', pinball:'Space Cadet Pinball',
 curling:'Olympic Curling', links:'Planarity', bike:'Moto X3M', surf:'Wave Race',
 vault:'Temple Platformer', gridiron:'Retro Bowl', nova:'Galaga', abyss:'Submarine Diver',
 skybound:'Doodle Jump', lantern:'Pac-Man', tether:'Stickman Hook', rail:'Minecart Runner',
 rescue:'Choplifter Rescue', ronin:'Samurai Duel', bastion:'Geometry Wars', orbit:'Orbital Gravity',
 sudoku:'Sudoku', pixel:'Picross / Nonogram', cargo:'Sokoban', pipes:'Pipe Mania',
 pairs:'Memory Match', flood:'Flood-It', slide:'15-Puzzle', word:'Wordscapes',
 lights:'Lights Out', gems:'Bejeweled', hoops:'Arcade Pop-A-Shot', putt:'Mini Golf',
 pool:'8-Ball Pool', bowl:'Ten-Pin Bowling', hockey:'Air Hockey', archery:'Olympic Archery',
 ski:'Alpine Slalom', race:'Top-Down F1', bat:'Home Run Derby', volley:'Beach Volleyball',
 four:'Connect 4', fleet:'Battleship', crown:'Checkers', flip:'Othello / Reversi',
 keep:'Kingdom Rush TD', peaks:'TriPeaks Solitaire', artillery:'Scorched Earth', haven:'Town Builder',
 voxel:'Minecraft', highway:'OutRun', photon:'Arena FPS', royale:'Battle Royale',
 dunk:'NBA Jam 1v1', jets:'Star Fox Racing', brawl:'Super Smash Bros.', orchard:'Suika Game',
 cafe:'Diner Dash', miner:'Motherload', shadow:'Ninja Parkour', turbo:'Rocket League',
 ink:'Line Rider', slingshot:'Angry Birds', legion:'Clash Royale', beasts:'Pokemon',
 airport:'Flight Control', skater:'Tony Hawk', pirate:'Pirates! Naval', flock:'Feeding Frenzy',
 wordcode:'Wordle', cruise:'Car Parking Sim', alpine:'Alto Snowboard', stars:'Lunar Lander',
 escape:'Escape Room', stealth:'Heist Stealth', territory:'Paper.io', dart:'501 Darts',
 blocks:'Block Blast', goalie:'NHL Goalie', summit:'Peak Climbing', tank:'Wii Play Tanks',
 river:'Fishing Sim', factory:'Factorio', dice:'Dicey Dungeons', shooter:'Puzzle Bobble',
 match:'Mahjong Solitaire', driftway:'Drift Gymkhana', lab:'3D Maze Horror', forge:'Jacksmith'
};

// --- Playing Card & Casino Rendering Kit ---
function cardKit(c) {
 const SUITS = ['♠', '♥', '♦', '♣'];
 const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
 const isRed = s => s === 1 || s === 2;
 function makeDeck(decks = 1) {
  const d = [];
  for (let n = 0; n < decks; n++)
   for (let s = 0; s < 4; s++)
    for (let r = 1; r <= 13; r++) d.push({ r, s, up: false });
  return d;
 }
 function shuffleDeck(d) {
  for (let i = d.length - 1; i > 0; i--) {
   const j = Math.floor(gameRoll() * (i + 1));
   const t = d[i]; d[i] = d[j]; d[j] = t;
  }
  return d;
 }
 function feltBg(accent = '#0d4a34', dark = '#06261b') {
  const g = c.createRadialGradient(480, 250, 40, 480, 270, 560);
  g.addColorStop(0, accent);
  g.addColorStop(1, dark);
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 540);
  c.strokeStyle = 'rgba(245,196,81,0.16)';
  c.lineWidth = 2;
  rr(c, 18, 18, 924, 504, 18, null, 'rgba(245,196,81,0.16)', 2);
 }
 function drawCard(x, y, w, h, r, s, up = true, sel = false, hl = false) {
  c.save();
  // Drop shadow
  c.fillStyle = 'rgba(0,0,0,0.34)';
  rr(c, x + 2, y + 4, w, h, Math.max(5, w * 0.1), 'rgba(0,0,0,0.34)');
  const rad = Math.max(5, w * 0.1);
  if (!up) {
   const bg = c.createLinearGradient(x, y, x + w, y + h);
   bg.addColorStop(0, '#1e3a6e');
   bg.addColorStop(1, '#102246');
   rr(c, x, y, w, h, rad, bg, sel ? '#f5b841' : '#8ab4f8', sel ? 2.5 : 1.3);
   rr(c, x + 4, y + 4, w - 8, h - 8, Math.max(3, rad - 2), null, 'rgba(138,180,248,0.38)', 1);
   // Subtle diamond lattice on card back
   c.strokeStyle = 'rgba(147,197,253,0.18)';
   c.lineWidth = 1;
   c.beginPath();
   c.moveTo(x + w / 2, y + 8);
   c.lineTo(x + w - 8, y + h / 2);
   c.lineTo(x + w / 2, y + h - 8);
   c.lineTo(x + 8, y + h / 2);
   c.closePath();
   c.stroke();
   c.restore();
   return;
  }
  const face = c.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#ffffff');
  face.addColorStop(1, '#eef2f7');
  rr(c, x, y, w, h, rad, face, sel ? '#f5b841' : hl ? '#38bdf8' : '#cbd5e1', sel || hl ? 2.8 : 1.2);
  const col = isRed(s) ? '#dc2626' : '#0f172a';
  const rk = RANKS[r] || String(r);
  const sy = SUITS[s] || '';
  const fs = Math.max(11, Math.round(w * 0.23));
  txt(c, rk, x + w * 0.2, y + fs * 0.85, fs, col, 'center', 800);
  txt(c, sy, x + w * 0.2, y + fs * 1.75, Math.round(fs * 0.88), col, 'center', 700);
  // Center emblem
  if (r >= 11) {
   rr(c, x + w * 0.22, y + h * 0.24, w * 0.56, h * 0.52, 4, isRed(s) ? 'rgba(220,38,38,0.08)' : 'rgba(15,23,42,0.07)', isRed(s) ? 'rgba(220,38,38,0.28)' : 'rgba(15,23,42,0.22)', 1);
   txt(c, rk, x + w * 0.5, y + h * 0.48, Math.round(w * 0.36), col, 'center', 900);
   txt(c, sy, x + w * 0.5, y + h * 0.72, Math.round(w * 0.28), col, 'center', 700);
  } else {
   txt(c, sy, x + w * 0.5, y + h * 0.57, Math.round(w * 0.44), col, 'center', 700);
  }
  c.restore();
 }
 function drawChip(x, y, r, val, col = '#ef4444') {
  c.save();
  c.beginPath(); c.arc(x, y + 2, r, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  c.lineWidth = 3; c.setLineDash([5, 5]); c.strokeStyle = '#ffffff'; c.stroke(); c.setLineDash([]);
  c.beginPath(); c.arc(x, y, r * 0.72, 0, Math.PI * 2); c.fillStyle = '#0f172a'; c.fill();
  txt(c, String(val), x, y + 1, Math.max(10, Math.round(r * 0.58)), '#fff', 'center', 800);
  c.restore();
 }
 return { SUITS, RANKS, isRed, makeDeck, shuffleDeck, feltBg, drawCard, drawChip };
}

// --- 3D Beveled Dice Kit ---
function diceKit(c) {
 const PIPS = {
  1: [[0,0]],
  2: [[-.27,-.27],[.27,.27]],
  3: [[-.27,-.27],[0,0],[.27,.27]],
  4: [[-.27,-.27],[.27,-.27],[-.27,.27],[.27,.27]],
  5: [[-.27,-.27],[.27,-.27],[0,0],[-.27,.27],[.27,.27]],
  6: [[-.27,-.28],[.27,-.28],[-.27,0],[.27,0],[-.27,.28],[.27,.28]]
 };
 function drawDie(x, y, size, val, held = false, accent = '#f5b841', angle = 0) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  const hs = size / 2, rad = size * 0.2;
  rr(c, -hs + 2, -hs + 4, size, size, rad, 'rgba(0,0,0,0.36)');
  const g = c.createLinearGradient(-hs, -hs, hs, hs);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#dbe4f0');
  rr(c, -hs, -hs, size, size, rad, g, held ? accent : '#94a3b8', held ? 3.2 : 1.5);
  const pts = PIPS[clamp(val | 0, 1, 6)] || PIPS[1];
  for (const [px, py] of pts) {
   c.beginPath();
   c.arc(px * size, py * size, size * 0.095, 0, Math.PI * 2);
   c.fillStyle = val === 1 ? '#dc2626' : '#0f172a';
   c.fill();
  }
  c.restore();
 }
 return { drawDie };
}

// --- Isometric Projection Kit ---
function isoKit(c) {
 function isoTile(x, y, tw, th, fill, stroke = null) {
  c.beginPath();
  c.moveTo(x, y - th / 2);
  c.lineTo(x + tw / 2, y);
  c.lineTo(x, y + th / 2);
  c.lineTo(x - tw / 2, y);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); }
 }
 function isoCube(x, y, tw, th, h, topCol, leftCol, rightCol, stroke = null) {
  // Left face
  c.beginPath();
  c.moveTo(x - tw / 2, y);
  c.lineTo(x, y + th / 2);
  c.lineTo(x, y + th / 2 + h);
  c.lineTo(x - tw / 2, y + h);
  c.closePath();
  c.fillStyle = leftCol; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
  // Right face
  c.beginPath();
  c.moveTo(x + tw / 2, y);
  c.lineTo(x, y + th / 2);
  c.lineTo(x, y + th / 2 + h);
  c.lineTo(x + tw / 2, y + h);
  c.closePath();
  c.fillStyle = rightCol; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
  // Top face
  isoTile(x, y, tw, th, topCol, stroke);
 }
 return { isoTile, isoCube };
}

// --- Crisp Arcade HUD Kit ---
function hudKit(c) {
 function panel(x, y, w, h, r = 12, fill = 'rgba(10,15,25,0.84)', stroke = 'rgba(255,255,255,0.14)') {
  rr(c, x, y, w, h, r, fill, stroke, 1.4);
 }
 function bar(x, y, w, h, pct, col = '#38bdf8', bg = 'rgba(15,23,42,0.85)') {
  const p = clamp(pct, 0, 1);
  rr(c, x, y, w, h, h / 2, bg, 'rgba(255,255,255,0.12)', 1);
  if (p > 0.005) rr(c, x + 1, y + 1, Math.max(h - 2, (w - 2) * p), h - 2, (h - 2) / 2, col);
 }
 function button(x, y, w, h, label, active = false, accent = '#38bdf8') {
  rr(c, x, y, w, h, 10, active ? accent : 'rgba(15,23,42,0.9)', active ? '#ffffff' : 'rgba(255,255,255,0.2)', active ? 2 : 1.2);
  txt(c, label, x + w / 2, y + h / 2 + 1, Math.min(16, Math.round(h * 0.44)), active ? '#06121f' : '#f1f5f9', 'center', 700);
 }
 function pill(x, y, w, h, label, accent = '#38bdf8') {
  rr(c, x, y, w, h, h / 2, 'rgba(10,16,28,0.86)', accent, 1.5);
  txt(c, label, x + w / 2, y + h / 2 + 1, Math.min(14, Math.round(h * 0.48)), '#f8fafc', 'center', 700);
 }
 function hitRect(mx, my, x, y, w, h) {
  return mx >= x && mx <= x + w && my >= y && my <= y + h;
 }
 function banner(text, sub = '', alpha = 1, accent = '#f5b841') {
  if (alpha <= 0.01) return;
  c.save();
  c.globalAlpha = clamp(alpha, 0, 1);
  rr(c, 220, 210, 520, sub ? 114 : 84, 18, 'rgba(7,11,20,0.92)', accent, 2.5);
  txt(c, text, 480, sub ? 252 : 254, 34, accent, 'center', 900);
  if (sub) txt(c, sub, 480, 294, 17, '#e2e8f0', 'center', 600);
  c.restore();
 }
 return { panel, bar, button, pill, hitRect, banner };
}
