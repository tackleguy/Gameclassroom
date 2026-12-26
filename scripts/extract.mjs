#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const lines = html.split('\n');

const mkdir = p => fs.mkdirSync(path.join(ROOT, p), { recursive: true });
const write = (p, content) => {
  mkdir(path.dirname(p));
  fs.writeFileSync(path.join(ROOT, p), content, 'utf8');
};

// Helper: slice 1-indexed inclusive line range
const slice = (s, e) => lines.slice(s - 1, e).join('\n');

// Find exact start line of a top-level function or const declaration
function findLine(pattern, from = 1) {
  const re = typeof pattern === 'string' ? new RegExp('^' + pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) : pattern;
  for (let i = from - 1; i < lines.length; i++) {
    if (re.test(lines[i])) return i + 1;
  }
  throw new Error('Could not find line matching: ' + pattern);
}

// Find end of a top-level brace-delimited function starting at line `startLine`
function findBlockEnd(startLine) {
  let depth = 0;
  let started = false;
  let inStr = null;
  let inTpl = false;
  let inLineCmt = false;
  let inBlockCmt = false;
  for (let i = startLine - 1; i < lines.length; i++) {
    const line = lines[i];
    inLineCmt = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      const next = line[j + 1];
      if (inLineCmt) break;
      if (inBlockCmt) {
        if (ch === '*' && next === '/') { inBlockCmt = false; j++; }
        continue;
      }
      if (inStr) {
        if (ch === '\\') { j++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (inTpl) {
        if (ch === '\\') { j++; continue; }
        if (ch === '`') inTpl = false;
        continue;
      }
      if (ch === '/' && next === '/') { inLineCmt = true; break; }
      if (ch === '/' && next === '*') { inBlockCmt = true; j++; continue; }
      if (ch === "'" || ch === '"') { inStr = ch; continue; }
      if (ch === '`') { inTpl = true; continue; }
      if (ch === '{') { depth++; started = true; }
      else if (ch === '}') {
        depth--;
        if (started && depth === 0) return i + 1;
      }
    }
  }
  throw new Error('Unclosed block starting at line ' + startLine);
}

// Find end of a top-level bracket/paren/brace statement ending in `;`
function findStmtEnd(startLine) {
  let depth = 0;
  let started = false;
  let inStr = null;
  let inTpl = false;
  let inBlockCmt = false;
  for (let i = startLine - 1; i < lines.length; i++) {
    const line = lines[i];
    let inLineCmt = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      const next = line[j + 1];
      if (inLineCmt) break;
      if (inBlockCmt) {
        if (ch === '*' && next === '/') { inBlockCmt = false; j++; }
        continue;
      }
      if (inStr) {
        if (ch === '\\') { j++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (inTpl) {
        if (ch === '\\') { j++; continue; }
        if (ch === '`') inTpl = false;
        continue;
      }
      if (ch === '/' && next === '/') { inLineCmt = true; break; }
      if (ch === '/' && next === '*') { inBlockCmt = true; j++; continue; }
      if (ch === "'" || ch === '"') { inStr = ch; continue; }
      if (ch === '`') { inTpl = true; continue; }
      if (ch === '{' || ch === '[' || ch === '(') { depth++; started = true; }
      else if (ch === '}' || ch === ']' || ch === ')') depth--;
      else if (ch === ';' && started && depth === 0) return i + 1;
    }
  }
  throw new Error('Unclosed statement starting at line ' + startLine);
}

function extractFn(name) {
  const s = findLine(new RegExp(`^function ${name}\\(`));
  const e = findBlockEnd(s);
  return slice(s, e);
}

function extractStmt(prefix) {
  const s = findLine(prefix);
  const e = findStmtEnd(s);
  return slice(s, e);
}

// 1. HTML template & CSS
const styleStart = findLine('<style>');
const styleEnd = findLine('</style>');
const scriptStart = findLine('<script>');
const scriptEnd = findLine('</script>');

const headBeforeStyle = slice(1, styleStart - 1);
const bodyBetween = slice(styleEnd + 1, scriptStart - 1);
const tailAfterScript = slice(scriptEnd + 1, lines.length);

write('src/shell/styles.css', slice(styleStart + 1, styleEnd - 1) + '\n');
write('src/shell/template.html', `${headBeforeStyle}\n<style>\n/*__STYLES__*/\n</style>\n${bodyBetween}\n<script>\n'use strict';\n/*__SCRIPT__*/\n</script>\n${tailAfterScript}\n`);

// 2. Core utils + shared helpers
const coreHeadStart = scriptStart + 2; // after 'use strict';
const illustrateStart = findLine('function illustrate(');
const illustrateEnd = findBlockEnd(illustrateStart);

const sharedHelpers = [
  slice(coreHeadStart, illustrateStart - 1),
  '',
  '// Shared game rendering & tool kits',
  extractFn('motionArt'),
  extractFn('acPoly'),
  extractFn('acDisc'),
  extractFn('acFade'),
  extractFn('acGlow'),
  lines[findLine('function acMod(') - 1],
  extractFn('boardArt'),
  extractFn('a50'),
  extractFn('logicKit'),
  extractFn('spTools'),
  extractFn('tacticsArt'),
  lines[findLine('const tile8=') - 1],
  lines[findLine('const xy8=') - 1],
  lines[findLine('const hit8=') - 1],
  extractFn('xDirtBike'),
  extractFn('xSki'),
  extractFn('xExplorer'),
].join('\n\n') + '\n';

write('src/shell/core-utils.js', sharedHelpers);

// 3. Illustrate (with CUSTOM_COVERS hook!)
const illustrateBody = slice(illustrateStart, illustrateEnd);
const hookedIllustrate = illustrateBody.replace(
  " if(id==='voxel'){",
  ` if(CUSTOM_COVERS[id]){
  CUSTOM_COVERS[id]({c,rect,path,line,ell,dot,grad,sky,glow,place,sparkle,stars,random,float,tilt,wide,mobile,ratio,time,rr,txt});
 }else if(id==='voxel'){`
);
write('src/art/illustrate.js', hookedIllustrate + '\n');

// 4. Split all 100 existing game functions into 10 clean batches of 10!
const oldBatches = [
  ['batch-01', ['slope','pulse','snake','aero','sprint','drift','prism','stack','merge','sweep']],
  ['batch-02', ['chess','penalty','stadiumFootball','stadiumTennis','stadiumBoxing','tablePinball','tableCurl','tableLinks','xMoto','xBay']],
  ['batch-03', ['xVault','gridironRush','a50Nova','a50Abyss','a50Sky','a50Maze','a50Tether','a50Rail','a50Rescue','a50Ronin']],
  ['batch-04', ['a50Bastion','a50Orbit','solarSudoku','pixelClues','cargoShift','circuitBloom','echoPairs','colorTide','tileTransit','wordForge']],
  ['batch-05', ['nightGrid','gemCascade','spHoops','spPutt','spPool','spBowl','spHockey','spArchery','spSki','spRace']],
  ['batch-06', ['spBat','spVolley','fourInLine','hiddenFleet','crownCheckers','flipstone','keepwatch','summitSolitaire','duneDuel','tinyHaven']],
  ['batch-07', ['playvoxel','playhighway','playphoton','playroyale','playdunk','playjets','playbrawl','playorchard','playcafe','playminer']],
  ['batch-08', ['playshadow','playturbo','playink','playslingshot','playlegion','playbeasts','playairport','playskater','playpirate','playflock']],
  ['batch-09', ['playwordcode','playcruise','playalpine','playstars','playescape','playstealth','playterritory','playdart','playblocks','playgoalie']],
  ['batch-10', ['playsummit','playtank','playriver','playfactory','playdice','playshooter','playmatch','playdriftway','playlab','playforge']],
];

for (const [batchName, fns] of oldBatches) {
  const code = fns.map(fn => `// === ${fn} ===\n` + extractFn(fn)).join('\n\n') + '\n';
  write(`src/games/old/${batchName}.js`, code);
  console.log(`Extracted ${batchName}: ${fns.length} games (${code.split('\n').length} lines)`);
}

// 5. Extract all original catalog metadata arrays into src/meta/catalog-old.js
const metaParts = [
  extractStmt('const action50=['),
  extractStmt('const logic50=['),
  extractStmt('const sport50=['),
  extractStmt('const tactics50=['),
  extractStmt('const originals=['),
  extractStmt('sport50.push('),
  extractStmt('tactics50.push('),
  extractStmt('action50.push('),
  extractStmt('sport50.push(['),
  extractStmt('const centuryGames=['),
];
write('src/meta/catalog-old.js', metaParts.join('\n\n') + '\n');

// 6. Extract the runtime (from `const centuryIds=` to just before `</script>`)
const runtimeStart = findLine('const centuryIds=');
const runtimeCode = slice(runtimeStart, scriptEnd - 1);
write('src/shell/runtime.js', runtimeCode + '\n');

// 7. Create empty placeholder new game batch files (batch-11 .. batch-20)
for (let b = 11; b <= 20; b++) {
  write(`src/games/new/batch-${b}.js`, `// New Games Batch ${b}\n`);
}

console.log('Extraction complete!');
