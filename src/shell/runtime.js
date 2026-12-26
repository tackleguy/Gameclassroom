const CATEGORIES=['Action','Arcade','Puzzle','Strategy','Sports','Cards','Sim'];
const CAT_MAP=Object.fromEntries(CATEGORIES.map(c=>[c.toLowerCase(),c]));
const CATEGORY_COLORS={Action:'#fb7185',Arcade:'#38bdf8',Puzzle:'#2dd4bf',Strategy:'#34d399',Sports:'#f5b841',Cards:'#fb923c',Sim:'#818cf8'};
function normalizeCat(cat){
 if(!cat||typeof cat!=='string')return 'Arcade';
 const key=cat.trim().toLowerCase();
 if(CAT_MAP[key])return CAT_MAP[key];
 if(key.startsWith('card'))return 'Cards';
 if(key.startsWith('sim')||key==='sandbox'||key==='tycoon')return 'Sim';
 if(key.startsWith('sport')||key==='racing')return 'Sports';
 if(key.startsWith('strat')||key==='board'||key==='rpg'||key==='tactics')return 'Strategy';
 if(key.startsWith('puz')||key==='logic'||key==='word')return 'Puzzle';
 if(key.startsWith('act')||key==='shooter'||key==='fighting')return 'Action';
 return 'Arcade';
}

const centuryIds=new Set(centuryGames.map(game=>game[0]));
const newGameIds=new Set(NEW_GAMES.filter(g=>g&&g.id).map(g=>g.id));
const entries=[...centuryGames,...originals,...action50,...logic50,...sport50,...tactics50];
const listing=`voxel gridiron photon orchard
slope royale dunk pulse
highway shadow ink snake
cafe turbo gems strikers
jets brawl aero pinball
miner four bike legion
penalty slingshot stack rally
beasts airport vault surf
skater merge boxer pirate
hoops flock nova wordcode
cruise links alpine sprint
stars abyss escape curling
crown stealth putt pixel
territory drift sweep dart
prism blocks chess goalie
summit tether pool tank
cargo river haven skybound
factory lights dice fleet
race shooter sudoku rescue
match volley driftway flip
archery rail lab peaks
pairs forge orbit bowl
pipes artillery ronin word
hockey keep slide lantern
ski flood bastion bat`.trim().split(/\s+/);

const allDefsById=new Map();
for(const [id,patch] of Object.entries(GAME_PATCHES))if(patch)allDefsById.set(id,{...patch});
for(const def of NEW_GAMES){
 if(!def||!def.id)continue;
 allDefsById.set(def.id,allDefsById.has(def.id)?Object.assign({},allDefsById.get(def.id),def):{...def});
}

const catalog=[];
const byId=Object.create(null);
function applyCorePatch(game,def){
 if(!def)return;
 if(def.title)game.title=def.title;
 if(def.cat)game.cat=normalizeCat(def.cat);
 if(def.create)game.create=def.create;
 if(def.description!==undefined)game.description=def.description;
 if(def.guide!==undefined)game.guide=def.guide;
 if(def.modes!==undefined)game.modes=Array.isArray(def.modes)?[...def.modes]:def.modes;
 if(def.counterpart!==undefined)game.counterpart=def.counterpart;
}

const seenOld=new Set();
for(const code of listing){
 const row=entries.find(game=>game[0]===code);
 if(!row||seenOld.has(row[0]))continue;
 seenOld.add(row[0]);
 const [id,title,cat,create,description,guide,modes]=row;
 const game={id,title,cat:normalizeCat(cat),create,description,guide,modes:modes?[...modes]:undefined,counterpart:OLD_COUNTERPARTS[id]||''};
 applyCorePatch(game,GAME_PATCHES[id]);
 game.counterpart=game.counterpart||OLD_COUNTERPARTS[id]||'';
 catalog.push(game);byId[id]=game;
}
for(const row of entries){
 if(!row||seenOld.has(row[0]))continue;
 seenOld.add(row[0]);
 const [id,title,cat,create,description,guide,modes]=row;
 const game={id,title,cat:normalizeCat(cat),create,description,guide,modes:modes?[...modes]:undefined,counterpart:OLD_COUNTERPARTS[id]||''};
 applyCorePatch(game,GAME_PATCHES[id]);
 game.counterpart=game.counterpart||OLD_COUNTERPARTS[id]||'';
 catalog.push(game);byId[id]=game;
}
for(const def of NEW_GAMES){
 if(!def||!def.id)continue;
 if(byId[def.id]){
  applyCorePatch(byId[def.id],def);
  continue;
 }
 const game={
  id:def.id,
  title:def.title||def.id,
  cat:normalizeCat(def.cat),
  create:def.create,
  description:def.description||'',
  guide:def.guide||'Arrows / WASD|Move,Space|Action',
  modes:Array.isArray(def.modes)?[...def.modes]:undefined,
  counterpart:def.counterpart||OLD_COUNTERPARTS[def.id]||''
 };
 applyCorePatch(game,GAME_PATCHES[def.id]);
 catalog.push(game);byId[def.id]=game;
}

const legacyAdditions=["voxel","highway","photon","royale","dunk","jets","brawl","orchard","cafe","miner","shadow","turbo","ink","slingshot","legion","beasts","airport","skater","pirate","flock","wordcode","cruise","alpine","stars","escape","stealth","territory","dart","blocks","goalie","summit","tank","river","factory","dice","shooter","match","driftway","lab","forge"];
const additions=NEW_GAMES.length?[...new Set(NEW_GAMES.filter(g=>g&&g.id&&byId[g.id]).map(g=>g.id))]:legacyAdditions;
const additionSet=new Set(additions);
const revised=["gridiron","slope","pulse","bike","strikers","pinball","snake","aero","rally","vault","surf","boxer","hoops","nova","gems","four","penalty","stack","curling","links","sprint","merge","abyss","crown","putt","pixel","drift","sweep","prism","chess","tether","pool","cargo","haven","skybound","lights","fleet","race","sudoku","rescue","volley","flip","archery","rail","peaks","pairs","orbit","bowl","pipes","artillery","ronin","word","hockey","keep","slide","lantern","ski","flood","bastion","bat"];
const revisedSet=new Set([...revised,...Object.keys(GAME_PATCHES)]);

const heroBlurbs={
 voxel:'Mine, craft, and glide across floating sky islands in search of four golden wings.',
 gridiron:'Call plays, thread tight passes, pitch to trailing backs, and win the league title.',
 doom:'Blast through retro 3D corridors, hunt keycards, and survive relentless waves.',
 highway:'Launch off sunset ramps, thread three sky rings, and blaze through traffic.',
 poker:'Read the table, manage your stack, and bluff your way to the championship.',
 guitar:'Nail blazing note streaks, trigger overdrive multipliers, and rock every stage.',
 survivor:'Outlast massive swarms, evolve devastating weapon builds, and claim arena relics.',
 slope:'Carve neon descents at breakneck speed, vault red barriers, and slam energy prisms.',
 chess:'Outthink the engine in full matches, solve Tactics puzzles, or play 2P pass-and-play.',
 photon:'Chain arc lightning across neon corridors and out-duel cybernetic bots in 3D combat.'
};
const feature=['voxel','gridiron','doom','highway','poker','guitar','survivor','slope','chess','photon'].filter(id=>Object.hasOwn(byId,id)).slice(0,7);
if(!feature.length&&catalog.length)feature.push(catalog[0].id);
const aliases={
 ...{
 "voxel": "3d crafting builder sandbox voxels blocks adventure sky islands survival creative exploration mining",
 "highway": "car cars racing highway speed drift driving turbo traffic outrun vehicle road chase sunset",
 "photon": "fps laser tag neon robots raycaster arena shooter cyberpunk first person 3d blaster",
 "royale": "battle royale island survival storm last man standing shooter arena bots",
 "dunk": "basketball hoops dunk jump shots sports bots local multiplayer",
 "jets": "plane jets air racing flight canyon boost rings aircraft fly 3d",
 "brawl": "platform fighter brawl robot arena knockout punch fight battle versus local multiplayer",
 "orchard": "greenhouse garden merge fruits orchard physics drop match bounce watermelon",
 "cafe": "diner fast food coffee cafe kitchen cook breakfast pancakes eggs restaurant time management rush orders",
 "miner": "dig mining adventure miner treasure dirt diamond gold tunnel ore excavation cave",
 "shadow": "ninja stealth parkour chase platformer rooftops shuriken jump shadow",
 "turbo": "car football soccer jet rocket boost ball aerial local multiplayer",
 "ink": "ink draw line physics rolling marble ball gravity stars ramps puzzle sketch",
 "slingshot": "slingshot catapult ballista physics castle demolition cannon fortress blast rubble projectiles",
 "legion": "war castle siege strategy battle army lane tower defense troops rts medieval knights",
 "beasts": "creature trainer monster taming evolution elemental battle adventure pets duel rpg fantasy collect turn based",
 "airport": "airport air traffic control flight controller airplanes planes airfield runway landing tower",
 "skater": "skateboard skateboarding skater skate park ollie kickflip grind runner tricks",
 "pirate": "pirate sea sailing ship boat ocean exploration naval cannons kraken sea monsters treasure islands quest upgrades ports action adventure",
 "flock": "nature ocean sea grow fish coral reef aquarium evolution predator underwater feeding",
 "wordcode": "word puzzle hidden guess deduction letters vocabulary spelling pirate treasure clues",
 "cruise": "parking car driving parallel park slalom simulation auto reverse backing",
 "alpine": "alpine snowboarding snowboard freestyle mountain halfpipe winter downhill big air tricks",
 "stars": "moon post lunar lander gravity stars spaceship space ship pilot fuel cargo thrust physics caves landing",
 "escape": "escape room mystery puzzle inventory point click locked doors tower code hidden objects",
 "stealth": "stealth spy cat sneak thief heist rob museum infiltration escape security diamonds",
 "territory": "territory area capture loops squid ink octopus water ocean paint trail conquest",
 "dart": "dartboard darts tournament 201 301 doubles target aim bullseye pub",
 "blocks": "packing polyominoes block puzzle line clear blocks gems jewel crystal stars grid tile",
 "goalie": "goalie hockey ice puck rink goal goalkeeper save block career shot glove stick",
 "summit": "rock climbing cliff stamina bouldering mountain summit swinging grip heights",
 "tank": "tank battle tanks combat ricochet maze duel cannon armor armour desert bank shots shooter",
 "river": "river fishing rod hook lure fly trout travel catch collection sim",
 "factory": "automation conveyor belts factory assembly build industrial production gears",
 "dice": "dice dungeon tactical fantasy dragons rpg turn based battle reroll",
 "shooter": "bubble shooter pop match three splash pearl color ricochet chain",
 "match": "mahjong solitaire stacked tiles fruit pairs match garden",
 "driftway": "drift racing drifting car gymkhana parking lot powerslide handbrake stunt cars",
 "lab": "lab escape maze 3d first person flashlight battery key survival drone radar adventure",
 "forge": "blacksmith sword craft forge workshop smithing medieval timing hammer shop upgrades"
},
 gridiron:'american football quarterback league touchdown sports retro bowl retrobowl passing nfl season',
 bike:'stunt racing dirtbike motocross motorcycle mx flips',surf:'waves water jetski jet ski surf speedboat racing',vault:'jump adventure wall jump temple platformer',
 pinball:'flippers pin ball bumpers',curling:'ice winter stone sweep',links:'untangle constellations crossing network puzzle',
 strikers:'soccer football cup sports team',rally:'tennis racket court',boxer:'boxing fighting punch gloves',
 four:'connect discs line',crown:'draughts kings',peaks:'card cards tripeaks',flip:'reversi',
 keep:'tower defense defence',haven:'city builder town management',artillery:'tank tanks',fleet:'naval ships battles sea',
 nova:'space shooter',abyss:'submarine ocean treasure',skybound:'bunny rabbit platform jump',
 lantern:'ghost maze',tether:'hook grapple swing',rail:'minecart',rescue:'helicopter fire',ronin:'sword samurai duel',
 bastion:'shooting twin stick',orbit:'planets space',pixel:'nonogram',cargo:'box push crates',
 pipes:'pipe connect',pairs:'memory match',flood:'color flood',slide:'sliding number puzzle',
 word:'anagram spelling letters',lights:'light bulbs',gems:'match three jewels',
 hoops:'basketball',putt:'mini golf',pool:'pool',bowl:'bowling',hockey:'air hockey',
 archery:'archery bow arrow',ski:'skiing',race:'car racing',bat:'baseball',volley:'volleyball',
 penalty:'football soccer',merge:'tiles',drift:'space asteroids',sweep:'mines minesweeper',
 sprint:'dinosaur runner',pulse:'platform rhythm',aero:'flight',prism:'brick breaker',stack:'falling blocks'
};
// Same-device play shares the theater. Local records are kept separate from solo scores.
const couch={
 ...{
 "dunk": [
  "First to 11. Tap shoot to cross or steal. Hold and release in green. Jump and shoot near the rim to dunk.",
  "A D W F|Blue move · jump · shoot,← → ↑ Enter|Pink move · jump · shoot,Use your half of the buttons on touch"
 ],
 "brawl": [
  "Three lives each. Press down on the roof to parry, then punch to counter. Slam through a parry with down in the air.",
  "A D W S F|P1 move · jump · down · punch,← → ↑ ↓ Enter|P2,Hold punch to charge · use your half on touch"
 ],
 "turbo": [
  "First to three wins. Hold jump to fly. Tap again in midair to flip toward the net you face.",
  "A D W|Blue drive · jump,← → ↑|Orange drive · jump,Hold jump to fly · use your side on touch"
 ],
 "dart": [
  "Pass after three darts. Race from 301 to exactly zero. Overshooting cancels your turn.",
  "Arrows|Aim,Space|Throw,X|Focus,Tap board to aim then tap Throw"
 ],
 "tank": [
  "First to three wins. Tap fire on gold-ringed shots to counter. Returned shots cannot be blocked.",
  "P1 WASD + Space|Move and fire,P2 arrows + Enter|Move and fire,Drag on your half to drive and auto-fire"
 ]
},
 curling:['Take turns over two ends. Each stone closer to center than the other side’s best scores one point.','← →|Distance,↑ ↓|Aim,Z|Lane,Q E|Curl,Space|Throw,X|Sweep,Tap a lane • Drag and release • Hold ice to sweep'],
 chess:['Take turns on one board. White starts. Win by checkmate.','Tap or drag a piece,← ↑ ↓ →|Cursor,Enter|Select or move,U|Undo move'],
 four:['Line up four. Once each, tap Pop then a column to eject your own bottom disc. The mover wins simultaneous lines.','← →|Aim,Space|Drop,1–7|Column,X|Pop,Tap a column'],
 crown:['Take turns moving diagonally. Amber goes first. Make every available jump.','Tap a piece then its destination,Arrows|Aim,Space|Select'],
 flip:['Jade starts. Trap lines to flip stones. Gold shrines stay yours. End a capture at one to flip extra lines.','Tap a dot,← →|Cycle,Enter|Play'],
 fleet:['Each captain gets two private sonar scans. On a miss, wait for the pass screen before switching.','Tap radar to fire,Arrows|Aim,Enter|Confirm,S|Sonar,T|Torpedo,V|View'],
 hockey:['First to five. Block behind your line to trap once per point. Aim up or down, then drive forward.','W A S D|Blue,← ↑ ↓ →|Red,Drag on your own half'],
 volley:['First to seven wins. Tap Set before a low return. Hold jump at the gold cue to spike or pull back to drop.','A D W|Left,S|Set left,← → ↑|Right,↓|Set right,Drag on your side · Swipe up to jump'],
 pool:['Keep shooting after a pot. Scratches give your pots to the rival. Black breaks a tie.','← →|Aim,Shift|Fine aim,↑ ↓|Power,X|Cycle spin,Space|Shoot,Drag to aim and release'],
 bowl:['Pass the ball after each frame. Highest total after ten frames wins.','← →|Position,↑ ↓|Hook,Q E|Speed,Space|Roll / boost,Drag sideways and release. Tap again at blue'],
 archery:['Six rounds with identical targets and wind. Hold to focus. Bullseyes break ties.','← ↑ ↓ →|Aim,Space|Hold to focus • release to shoot,Drag and release']
};
for(const [id,def] of allDefsById){
 if(def.aliases)aliases[id]=aliases[id]&&!newGameIds.has(id)?aliases[id]+' '+def.aliases:def.aliases;
 if(def.couch)couch[id]=def.couch;
}
for(const game of catalog)if(couch[game.id]){
 if(game.modes&&game.modes.includes('2 Players')){
  game.localIndex=game.modes.indexOf('2 Players');
 }else{
  game.modes=[...(game.modes||[['pool','archery','bowl'].includes(game.id)?'Solo':'vs CPU']),'2 Players'];
  game.localIndex=game.modes.length-1;
 }
}
function localMatch(){return active?.localIndex===mode}
function currentRecord(){return (localMatch()?saved.duo:saved.scores)[active.id]||0}

Object.assign(icons,{
 users:'<circle cx="9" cy="8" r="3.75"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4.8a3.5 3.5 0 0 1 0 6.6m2 2.2a5 5 0 0 1 4 5V20"/>',
 timer:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l4 2"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".75"/>',
 shuffle:'<path d="M3 6h2c5 0 8 12 14 12h2M3 18h2c2 0 3-1 5-3.5M14 9c2-3 3-3 5-3h2M18 3l3 3-3 3m0 6 3 3-3 3"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 medals:'<path d="m5 3 4.5 8m9.5-8-4.5 8M10 3l2 4 2-4"/><circle cx="12" cy="16" r="6"/><path d="M12 14v4m-2-2h4"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 2v4"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
 load:'<path d="M12 15V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
 progress:'<path d="M4 19v-5m5 5V9m6 10V5m5 14V2"/>',
 filter:'<path d="M3 6h12m4 0h2M3 12h2m4 0h12M3 18h8m4 0h6"/><circle cx="17" cy="6" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
 cards:'<rect x="4" y="3" width="12" height="17" rx="2"/><path d="M16 6h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-1"/><path d="M10 9.2 12.2 11.5 10 13.8 7.8 11.5Z"/>',
 sim:'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
 shelves:'<rect x="3" y="4" width="18" height="4" rx="1.2"/><rect x="3" y="10" width="18" height="4" rx="1.2"/><rect x="3" y="16" width="18" height="4" rx="1.2"/>'
});
// Each player portrait is drawn on a sixteen-pixel grid.
const pilots=[
 ['Orbit','#6adfff','#2d87ec','#173665'],
 ['Orchid','#e5aaff','#9962ef','#442979'],
 ['Citrus','#ffdb6a','#f28129','#733b22'],
 ['Sprout','#a1ff9b','#2fca9c','#0d5539'],
 ['Ember','#ff9381','#f34e77','#742641'],
 ['Glacier','#edfaff','#819fd8','#223663'],
 ['Scout','#ffcd59','#ec6342','#41203f'],
 ['Rio','#9bf74f','#27ba93','#173b53'],
 ['Blaze','#fff091','#ff5837','#482142'],
 ['Wisp','#c4ceff','#7561e5','#342361'],
 ['Regal','#ffed78','#eda01a','#53213b'],
 ['Nova','#79ffeb','#10aedf','#14326a'],
 ["Miso", "#ffcf9b", "#f0875d", "#542847", "#ff88af"],
 ["Pip", "#6bffce", "#1bc5ba", "#124360", "#ff8298"],
 ["Rook", "#fff7ed", "#6278a4", "#232645", "#ffa842"],
 ["Luna", "#c4affe", "#8955ff", "#3a1b64", "#4effe3"],
 ["Flare", "#ffdb61", "#f65834", "#412338", "#fffb92"],
 ["Ace", "#fff48a", "#f6972c", "#4d265f", "#6ffffc"],
 ["Apex", "#ffe680", "#f5a623", "#181e30", "#38bdf8"]
];
// Rewards for players exploring the larger library. Mirror half of each portrait.
const mascots=[
 ['........','..h.....','..lh....','..llh..h','..lllhhh','..lhhhll','..hhllld','.hhllwww','.hllwdww','.hllwdww','..hllwww','..lhhllh','...llhhh','....llll','..dhlldd','.ddhhlll'],
 ['........','........','..h..hh.','.hlh.hlh','.hllhlhl','..lhhhhl','...hhlll','..hhllll','..hllwwd','.hllwwdd','.hlldddd','..hllwdd','..lhhlww','...llhhh','..dhllll','.ddhhlld'],
 ['........','.....hh.','.....hlh','..h.hllh','..lhlllh','..hlllll','.hhlllhh','.hlllhww','hlllhwdw','hlhlhwdd','.hhllhww','.dhllddd','..dhlllh','...dhlld','..hlhhll','.hlllhlh'],
 ['........','...h....','...hh...','...hlh..','..hlllhh','..hlhllh','..hhhhll','.hhlllll','.hllwwld','.hlwddww','.hlwdwww','..hllhhh','...hhlld','....hlld','...hwhhl','..hllwlh'],
 ['........','..w.....','..h..w..','..lh.h.h','..hlhlhl','..hlllhh','..hhwhhh','...hhlll','..lhllll','..hllwhd','.hhllwhd','.hhllddd','..hlllld','..dhhllh','..hllhhl','.lhllldh'],
 ['....ww..','...whhw.','..whllhw','..whlhll','..whlllh','...hhlhh','..hhhlll','.hhlllll','.hllhddd','hhllhdww','hlllhddw','.hlllhdd','..hhlllh','...lhhlh','..whlhhl','.whlllhl'],
 ["..h.....", "..hh....", "..hlh...", "..hxlh.h", "..hlhhhh", "..hhhhhh", ".hhhhhhl", ".hhhddhh", ".hhhdwhh", ".hxxdhww", "lhhhhhwd", ".hlwwwdw", "..hlwwww", "...hlllh", "...hlxdx", "..hhlxxx"],
 ["........", "...hhhh.", "..hwwwhh", "..hwdwlh", ".hlwdwlh", ".hhlllhh", ".hhhhhhh", "hhhhhhhh", "hhxxhhhh", "hhxxhddd", ".hhhhhhh", "..lhwwww", "...lwwww", "...hlwww", "..hhlwww", "..hllddd"],
 [".....dd.", "....dlll", "...dllhl", "..dllddd", "..dldwwd", ".dldwwww", ".ddwwwww", ".ddwwddw", ".ddwwddx", ".ddwwwxx", "dldwwwwx", "dlldwwww", ".ddldwww", "...dldxx", "...ddxxx", "..xxxdll"],
 ["........", "....h...", "..h.h.h.", "..hhhlhh", "..lhhhhl", "...lhllh", ".hhdllll", ".hhllddd", ".hlldxxx", "hhllxxdx", ".hllxxdx", ".hhldxxx", "..hhllld", "...dxhhl", "..hhdxhh", ".hlhhddx"],
 [".......w", ".......h", "..h...hh", "..hh..hl", "..hlhhhh", "..hllhlh", ".hhlllhh", ".hlldlll", "hhldxxdl", "hllldxxd", ".hhllldl", "..hhllhh", ".hhwlhhw", "..hhllhh", "...hlldx", "..hhlldx"],
 [".......x", "...w...h", "...hw.hx", "...hlhhl", "...hllhl", "..whhxhh", "..lhhhlh", ".hhddddd", ".hldwwxx", ".hldwxxd", ".hldxxdd", ".hhllddl", "..lhhlhh", "...xxlhl", "..hhlxxl", ".hhllxxh"],
 ["..h..h..", "..h.hh..", "..hhhh..", "..hxhh..", ".hhhhhh.", ".hllllh.", "hllwwllh", "hlwddwlh", "hlwddwlh", ".hllllh.", ".hllxll.", "..hllh..", "..hxhx..", ".hllllh.", ".hlddlh.", "..hhll.."]
];
function mascot(index,size){
 const [name,h,l,bg]=pilots[index],palette={h,l,d:'#10132e',w:'#fbffff',x:pilots[index][4]||h};
 let paths={h:'',l:'',d:'',w:'',x:''};
 mascots[index-6].forEach((row,y)=>{
  for(let x=0;x<8;x++)if(palette[row[x]])paths[row[x]]+='M'+x+' '+y+'h1v1h-1zM'+(15-x)+' '+y+'h1v1h-1z'
 });
 return '<svg aria-hidden="true" viewBox="0 0 16 16" width="'+size+'" height="'+size+'" shape-rendering="crispEdges"><rect width="16" height="16" fill="'+bg+'"/>'+Object.keys(paths).map(k=>'<path d="'+paths[k]+'" fill="'+palette[k]+'"/>').join('')+'</svg>'
}

function pilot(index,size=40){
 if(index>=6)return mascot(index,size);
 const [name,hi,lo,bg]=pilots[index];
 const trim=['M7 2h2v2H7z','M3 2h2v2h1v1H3zm8 0h2v3h-3V4h1z','M4 2h2v1h1v1h2V3h1V2h2v3H4z','M8 4V2H5V1H3v2h2v1zm1 0V2h2V1h2v2h-2v1z','M3 1h2v2h2v2H3zm8 0h2v4H9V3h2z','M7 0h2v1h2v2H9v1H7V3H5V1h2z'][index];
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="'+bg+'"/><path fill="'+hi+'" d="'+trim+'"/><path fill="'+lo+'" d="M4 4h8v1h2v2h1v4h-2v2h-2v1h2v2H3v-2h2v-1H3v-2H1V7h1V5h2z"/><path fill="'+hi+'" d="M4 4h8v1h1v5h-1v2H4v-2H3V5h1zM4 14h3v2H4zm5 0h3v2H9z"/><path fill="#111633" d="M4 6h8v1h1v3h-1v1H4v-1H3V7h1zM6 13h4v1H6z"/><path fill="#ebffff" d="M5 7h2v3H5zm4 0h2v3H9zM5 4h4v1H5z"/><path fill="'+hi+'" d="M5 9h2v1H5zm4 0h2v1H9z"/></svg>'
}
const mastery={
 "voxel": [
  "Jump from gold blocks and hold Jump to glide to four hidden wing shrines. Creative adds build stamps with B.",
  "Launch from a Sunblock in Expedition or Tempest",
  "Find a gold wing on a floating shrine",
  "Enter the arch with all four gold wings"
 ],
 "gridiron": [
  "Press 4 at kickoff to return behind blockers, then 1 during any run to pitch to your trailing teammate.",
  "Beat the 30 on a kickoff return",
  "Run 10 yards after taking a pitch",
  "Score a touchdown on a play with a pass and a pitch"
 ],
 "photon": [
  "Press X or tap ARC to chain lightning between bots and erase nearby bolts. Strafe out of sniper sights.",
  "Tag a bot with lightning",
  "Stop an incoming bolt with ARC",
  "Tag 3 bots with one ARC in Tag Rush"
 ],
 "orchard": [
  "Swap with Next, or aim the bee to grow an exposed fruit by one size. Five merges recharge it.",
  "Fill an order with the bee",
  "Grow the same fruit twice in a single chain",
  "Merge two Pears into a Melon"
 ],
 "slope": [
  "Press Space or tap Vault on the mint stripes to grab a prism above a block, then tap again to slam for a boost.",
  "Vault through a prism above a red block",
  "Slam a prism from a moving block",
  "Slam three prisms in a row without a shield save"
 ],
 "royale": [
  "Dash into shots to return fire, ram rivals and smash shield crates to dash again.",
  "Break a shield crate with a dash",
  "Hit a rival with a reflected shot",
  "Win with at least 2 KOs"
 ],
 "dunk": [
  "Tap shoot to dodge a steal, hold away for a step-back, or jump during a drive and tap shoot again for a windmill.",
  "Dodge a steal with a crossover",
  "Sink a three within 1.5s of a step-back",
  "Dodge a steal and dunk on the same possession"
 ],
 "pulse": [
  "Tap again in a pink ring to flip onto the ceiling. Jump down at the arrows to collect bonus signals.",
  "Collect a signal while upside down",
  "Catch every ceiling signal on one pink route",
  "Ride all four pink routes in one circuit"
 ],
 "highway": [
  "Aim for gold ramps, then steer through all three sky rings to land with three seconds of free nitro.",
  "Launch from a gold ramp",
  "Fly through all 3 rings in one jump",
  "Smash 2 cars during one free landing boost"
 ],
 "shadow": [
  "Tap C to zip between glowing kites for wind crests, then press Slide in midair to slam sentries.",
  "Chain 2 kites without landing",
  "Knock out a sentry with a diving slam",
  "Escape with 3 or more wind crests"
 ],
 "ink": [
  "Draw one Boost and one Spring per page. Follow the flight preview to chain them across three new sky puzzles.",
  "Reach the portal with all 3 stars",
  "Finish with a Boost and half your ink left",
  "Fire both special ramps on a 3-star finish"
 ],
 "snake": [
  "Circle the diamond and cross your dotted trail to earn a shield. On impact, shed your tail and slip into slow motion.",
  "Eat 3 apples in one combo",
  "Loop a diamond and survive a crash",
  "Loop 2 diamonds and eat 5 apples in one run"
 ],
 "cafe": [
  "Tap a ticket or press Q/W/E to prep its next dish. Serve the whole tray fresh to send spare portions to other orders.",
  "Serve two or more dishes in one tray",
  "Finish two orders with one fresh tray",
  "Serve 3 fresh three-dish trays in one shift"
 ],
 "turbo": [
  "Tap jump again in midair to flip toward the net. Strike during a flip to regain fuel and earn another flip.",
  "Strike the ball during a flip",
  "Score a goal with a flip shot",
  "Win a match 3–0"
 ],
 "gems": [
  "Make a 2×2 square and swap the resulting prism to clear a color or copy a power up to three times.",
  "Forge a prism with a 2×2 square",
  "Trigger a cascade of 3 or more waves",
  "Clear 24 gems in one move, including cascades"
 ],
 "strikers": [
  "Tap Pass twice for a give-and-go, then Shoot for a first-time finish. Hold Shoot and release on green to curl it.",
  "Complete a give-and-go with two passes",
  "Score with a curling shot",
  "Score first-time from a give-and-go"
 ],
 "jets": [
  "Take the low blue fork and bank through its second arch for a blast of afterburner.",
  "Hit two perfect rings in a row",
  "Fly through both arches of one blue tunnel",
  "Win a race with three complete blue tunnels"
 ],
 "brawl": [
  "Tap down in midair to slam, or on the main roof to parry a punch and tap punch for a charged counter.",
  "Hit a rival with a slam shockwave",
  "Parry a punch on the main roof",
  "Ring out a rival with a parry counter"
 ],
 "aero": [
  "Hold to glide into a boost ring, then tap as you cross the gate to barrel roll for an extra star.",
  "Ride a boost ring through a gate",
  "Barrel roll through a gate on a boost",
  "Roll through three consecutive gates"
 ],
 "pinball": [
  "Tap a flipper to shift lit stars. Fill all three to arm a magnetic save, then tap either side to aim the return.",
  "Light two stars at once",
  "Use a flipper to fire a magnetic return",
  "Hit three gold bumpers in one multiball"
 ],
 "miner": [
  "Fire X to freeze lava into gems and blast through blue relays. Drill three gems to recharge.",
  "Freeze lava with a cryo blast",
  "Trigger 3 relays in one chain",
  "Recover all 3 sun cores with a full hull"
 ],
 "four": [
  "Tap Pop once per match to eject your own bottom disc and slide the stack down, even into a winning line.",
  "Block Gold’s winning drop",
  "Create two winning drops in one turn",
  "Win by popping out a bottom disc"
 ],
 "bike": [
  "Hold trick on the ramp, release on mint to launch, then match the sky ring pose. Bank two rings to repair a life.",
  "Launch from a mint strip",
  "Stretch through a sky ring and land",
  "Flip through an invert ring and land cleanly"
 ],
 "legion": [
  "Seize flags for forward deployments. Tap Rally or press Space to shield and speed up one lane for five seconds.",
  "Deploy from a captured flag",
  "Control both flags at the same time",
  "Destroy a keep with a rallied siege engine"
 ],
 "penalty": [
  "Bend through mint rings for bonuses. On a rebound, tap the open side or press ←/→ when the ball enters the green zone.",
  "Bend through a ring and score",
  "Score a rebound volley",
  "Score 3 ring shots that hit the target in one run"
 ],
 "slingshot": [
  "Tap again in flight to split a stone, level a bolt or burst a bomb. Ignite powder kegs to blow out lower floors.",
  "Detonate a powder keg",
  "Shatter 2 rubies with one midair bomb blast",
  "Break rubies in 2 towers with one leveled bolt"
 ],
 "stack": [
  "Line up diamonds across a row or column to fill gaps with glass. Watch the ghost and rotate even the square to aim.",
  "Bridge a gap between two diamonds",
  "Fill 5 or more gaps with glass on one drop",
  "Clear 2 or more rows on a drop that makes glass"
 ],
 "rally": [
  "Read Coral’s position. Lob over a net rush with ↑ or drop short with ↓ against a deep defender. Swipe up or down on touch.",
  "Win a point with a drop shot",
  "Lob over a net rush for a winner",
  "Win a match with lob, drop and drive winners"
 ],
 "beasts": [
  "Draft relics after duels 1, 3 and 5. Swap companions to make Surge scorch, heal the pack or stop a counterattack.",
  "Tame your first wild companion",
  "Use all three elemental Surges in one run",
  "Win the throne without an ally falling"
 ],
 "airport": [
  "Use H to fly over storms and traffic. Fly low through an SOS flare and land at the matching runway to bring survivors home.",
  "Pick up survivors from an SOS raft",
  "Fly over a storm or low jet, then land",
  "Make 3 matching SOS deliveries without losing a jet"
 ],
 "vault": [
  "Catch blue wings and jump again in midair. Chain flights to snatch an optional crown in each temple room.",
  "Spend a wing on a midair jump",
  "Use two wings before landing",
  "Collect a crown and exit its room without falling"
 ],
 "surf": [
  "Hold Space or DIVE to duck under buoys. Take a violet pearl beside a ramp to rocket up through the rings.",
  "Dive under a red buoy",
  "Catch a sky ring from a pearl launch",
  "Win with 3 or more pearl launches"
 ],
 "skater": [
  "Flip inside street and ramp frames, then jump between paired rails. Collect all three shots to earn a life.",
  "Land a kickflip caught in a street frame",
  "Jump from a mint rail onto its gold partner",
  "Fill one roll with street, rail and ramp shots"
 ],
 "merge": [
  "Five merges fuel Cascade. Tap it or press Space to chain merges in one slide, then use Z to rewind up to 12 moves.",
  "Merge two pairs in the first wave of a slide",
  "Trigger a Cascade",
  "Make three waves of merges in one Cascade"
 ],
 "boxer": [
  "Land the shown jab and heavy sequence to pin a rival on the ropes, then release a charged Heavy in the gold zone.",
  "Pin a rival on the ropes",
  "Land a gold uppercut while a rival is pinned",
  "Pin all three rivals in one run"
 ],
 "pirate": [
  "Sail alongside a foe to fire a broadside. Turn to use your other guns while the first side reloads.",
  "Fire a broadside under sail",
  "Sink a red guardian with a broadside",
  "Defeat the Kraken"
 ],
 "hoops": [
  "Bank off the gold panel for +175 or rescue a near miss by tapping as the rebound hits the mint ring.",
  "Make a clean swish",
  "Time a rebound for a putback basket",
  "Star Tour · Bank off gold with both stars"
 ],
 "flock": [
  "Carry a shell’s pearl to the green pool to stir a whirlpool, then chase down the stunned predators.",
  "Bring a pearl to the green pool",
  "Eat a stunned predator",
  "Eat 3 stunned predators in one whirlpool"
 ],
 "nova": [
  "Switch weapons just before impact to reflect shots. Let a purple sniper lock on and send its dart straight back.",
  "Parry an incoming shot by switching weapons",
  "Destroy a purple sniper with its own dart",
  "Reflect 3 shots with a single switch"
 ],
 "wordcode": [
  "Tap a fresh letter or use ← → to dive. Earn pearls on hits and spend two on sonar to list possible words.",
  "Earn two pearls with one exact dive",
  "Open a chest after unlocking its sonar",
  "Open all three without Space clues or slot hints"
 ],
 "cruise": [
  "Grab gold tickets on the way to each bay or try Tow School, where the boat has to park and the car can stay outside.",
  "Collect a ticket and park without a bump",
  "Earn a clean bullseye at Beach café",
  "Park the boat cleanly at Hairpin Bay in Tow School"
 ],
 "links": [
  "Guide the orange sun through glowing rings before the last crossing clears. Drag to preview the result and aim for par.",
  "Light a ring and clear the sky",
  "Finish a 2-ring route and solve within par",
  "Sky 8+, solve with all rings within par and no hints"
 ],
 "alpine": [
  "Hold Jump in the air to grab. Catch both hoops in a grab, then release before landing to earn a shield.",
  "Land a board grab lasting at least 0.25 s",
  "Grab through both ramp hoops and land cleanly",
  "Land a 360° or bigger grab off a rail"
 ],
 "sprint": [
  "Jump onto the rails and leap from the gold arrows through all three sun rings to blaze through hazards.",
  "Land on a sun rail",
  "Leap from a rail through a sun ring",
  "Catch all three rings in one rail section"
 ],
 "stars": [
  "Press ↓ or tap POST when the dotted arc turns pink to send a parcel to an outpost and refuel in flight.",
  "Deliver an airborne parcel to an outpost",
  "Serve every outpost on one moon and land",
  "Serve 3 outposts and land precisely on one moon"
 ],
 "abyss": [
  "Press Space or tap Sonar to stun jellies and crack mines. Surface with two pearls to repair your hull.",
  "Disarm a mine with sonar",
  "Stun two jellies with one pulse",
  "Surface with a chest and two pearls in one dive"
 ],
 "escape": [
  "Read the keeper’s torn pages in order, then tilt the wall safe’s mirrors to light both stars and the crescent.",
  "Decode the journal and open the star chest",
  "Light both stars and the moon in the wall safe",
  "Escape hint-free in under 4 taps per gate wheel"
 ],
 "curling": [
  "Switch launch lanes with Z or tap a start spot. Use the gold paths to plan raises and takeouts around the opening rocks.",
  "Draw onto the white center without a hit",
  "Knock a rival out of the house and stay in it",
  "Score at least two stones in one end"
 ],
 "crown": [
  "Tap Puzzles to solve eight endgames in one to four turns, then return to your match with the same button.",
  "Jump two pieces in one turn",
  "Crown a king by jumping",
  "Solve all eight endgame puzzles"
 ],
 "stealth": [
  "Swipe a blue pass trailing a guard, then raid the crown case to freeze guards and cut laser power for a few seconds.",
  "Swipe a blue pass from behind a guard",
  "Clear a gallery with its crown and no alarms",
  "Steal 3 crowns in one run"
 ],
 "putt": [
  "Tap Chip or press C to loft over wood and water. Roll through a gold gem to earn another chip and a bonus.",
  "Collect a gold gem and sink the ball",
  "Chip over wood or water and sink it in one shot",
  "Sink four holes with gems in one round"
 ],
 "pixel": [
  "Solve six Duet pictures with two inks. Different colors can touch. Sweep crosses out blanks on completed lines.",
  "Cross out 5 or more blanks in one Sweep",
  "Reveal a picture without Hint or Check",
  "Reveal three Duet pictures in one run"
 ],
 "territory": [
  "Tap ZIP or press X to close the gold route and slice rival trails. Bank a pearl or 60 regular tiles to recharge.",
  "Claim 15 tiles in one zip",
  "Bank 2 pearls in a single loop",
  "Win Riptide with all 3 hearts"
 ],
 "drift": [
  "Aim the mint chevrons and press Z to dash through whole rocks or send boss fire back. A double cut refunds a dash.",
  "Dash through an asteroid",
  "Cut two asteroids in one dash",
  "Hit a boss with a bolt reflected by your dash"
 ],
 "sweep": [
  "Use Pulse to sweep a cross safely. Clear neighbors from three numbered tiles to recharge it.",
  "Catch a mine with Pulse",
  "Recharge Pulse with three number clears",
  "Clear a field without hints or Pulse"
 ],
 "dart": [
  "Hit the gold target to bank Focus, then press X or tap Focus to slow the meter and widen the green zone for one dart.",
  "Hit a gold route target",
  "Use Focus to hit a double ring",
  "Check out 100 or more in one turn"
 ],
 "prism": [
  "Catch the ball on the gold paddle gem to aim, then bank it off a side wall to blast a whole row.",
  "Catch a return on the gold gem",
  "Hit a brick with a banked gem shot",
  "Land three banked gem shots on one wall"
 ],
 "blocks": [
  "Pick the prism with 4 or tap it. Clear its line to fire a beam across the other axis and free distant stars.",
  "Fire a prism beam",
  "Free a star outside a full line with a beam",
  "Free two stars in a single move"
 ],
 "chess": [
  "Tap Tactics to try 12 checkmates and see how Black escapes. In matches, amber marks moves that risk capture.",
  "Castle against the computer",
  "Solve a mate in two without a hint in Tactics",
  "Checkmate the computer"
 ],
 "goalie": [
  "On rush saves, move to the green teammate for an outlet pass or wait and face a rebound for more points.",
  "Pass to the green teammate after a rush save",
  "Stop a rebound after skipping the pass",
  "Shut out a league with a pass and a rebound save"
 ],
 "summit": [
  "Earn two charges from stars or perfect grips. Hold ↑ or DYNO and release on green to leap two holds.",
  "Land a perfect grip on a gold star",
  "Leap to a summit with a dyno",
  "Land two perfect dynos on one cliff"
 ],
 "tether": [
  "Release in the cyan arc to ride an express rail. Press again on its green strip to catch the second star.",
  "Flip through a gold star",
  "Catch both stars on one express rail",
  "Complete 3 express rails in one run"
 ],
 "pool": [
  "Tap Draw, Stun or Follow (X) to shape your next shot. The violet line predicts where the cue ball will roll.",
  "Pot a ball using Draw or Follow without scratching",
  "Bank a color into a pocket without scratching",
  "Pot on 3 shots in a row without scratching"
 ],
 "tank": [
  "Tap fire as shells enter your gold ring to send them back as double-damage rounds that tear through bricks.",
  "Hit a tank with a bank shot",
  "Return a shell with a timed fire tap",
  "Win a fort with a counter and no damage taken"
 ],
 "cargo": [
  "Hold the purple switch with a crate to open Relay gates. In any room, tap a distant crate then an arrow to push.",
  "Dock a crate in exactly 2 moves",
  "Send a crate through a Relay gate",
  "Beat the first 3 Relay rooms at par in one run"
 ],
 "river": [
  "Cast into a gold ring and match the arrow with Left, Right or a swipe to ease tension and land a trophy.",
  "Cast into a gold ring",
  "Turn a fish twice in one fight",
  "Land a trophy fish at each of the three lakes"
 ],
 "haven": [
  "Build touching plots from the lighthouse to corner ports for supplies. Reach the flagged port each season for 250 points.",
  "Link a corner port to the lighthouse",
  "Connect 2 ports by the end of summer",
  "Meet all 4 port deadlines and finish with 24 residents"
 ],
 "skybound": [
  "Steer through three winged rings in order to ride a shortcut and refill your jet.",
  "Catch a winged ring",
  "Complete a three-ring trail",
  "Clear two trails in a row without firing the jet"
 ],
 "factory": [
  "Tap a belt with Split (6) to alternate loads between two exits and fill purple bonus docks for cash and time.",
  "Ship a product through a splitter",
  "Fill a purple bonus dock",
  "Fill all three docks on one board"
 ],
 "lights": [
  "Plan previews several moves before you apply them. In Relay, matching letters fire both switches at once.",
  "Turn on 3 dark bulbs with one switch",
  "Solve a grid in one plan from the start",
  "Clear all three Relay grids without hints"
 ],
 "dice": [
  "Match two dice to the seal’s moves and sum to stun, using F to flip a die once per wyrm.",
  "Break a wyrm’s seal",
  "Use a flipped die in a broken seal",
  "Break seals on three consecutive turns"
 ],
 "fleet": [
  "Tap Torpedo for rows, twice for columns. Aim from either half to hit the first intact square. Each sink reloads one.",
  "Hit a ship with a torpedo",
  "Sink a ship with a torpedo",
  "Sink two ships in one turn and win the battle"
 ],
 "race": [
  "Hold right on gold stripes to drift, then release right in the green zone for a turbo exit. On touch, aim right and lift.",
  "Release a drift in the green zone",
  "Nail both drift exits on the same lap",
  "Win Midnight Bend with 3 or more green exits"
 ],
 "shooter": [
  "Pop bolt bubbles to earn a piercing beam. Tap Beam or press C, then bank the ray to slice through whole rows.",
  "Clear a bolt bubble",
  "Pierce 5 bubbles with one banked beam",
  "Clear the first three reefs"
 ],
 "sudoku": [
  "In Binary stars, linked cells add to their badge. Use Lock on any board to pick a digit and stamp it into several cells.",
  "Use Lock to place the ninth copy of a digit",
  "Solve any board without hints",
  "Solve Binary stars with no hints or wrong entries"
 ],
 "rescue": [
  "Catch flying embers before they spread, or tap FOAM (Space) to blanket a swath of forest and dip into the lake to reload.",
  "Douse a fire with a foam drop",
  "Fly into an airborne ember to stop it",
  "Douse three fires with one foam drop"
 ],
 "match": [
  "Start pairs on flowers to fill the hive. Your bee lands on the second tile. Three flowers open every top tile for one pair.",
  "Start a pair on a flower",
  "Use a bloom to match a tile blocked on both sides",
  "Clear the orchard after using three blooms"
 ],
 "volley": [
  "Tap Set before a low return to dive and toss the ball up, then hold jump at the ring for a smash or pull back to drop.",
  "Make a set from the sand",
  "Spike your own set",
  "Score off both a set spike and a set drop in one match"
 ],
 "driftway": [
  "Hold X or HOOK near a post to swing. After a quarter turn, release as the aim line turns gold to launch into a ring.",
  "Swing 90° around a post",
  "Launch from a post through a ring",
  "Launch through 3 rings in one lot"
 ],
 "flip": [
  "Claim gold shrines for permanent stones. Close a line against your shrine to flip extra lines from it.",
  "Claim a gold shrine",
  "Flip an extra stone with a shrine pulse",
  "Win while holding at least two shrines"
 ],
 "archery": [
  "Break the blue lantern to freeze the target and earn a free shot. Hold to see the flight preview.",
  "Shatter a frost lantern",
  "Hit a frozen bullseye",
  "Hit a moving bullseye on Wave or Figure 8"
 ],
 "rail": [
  "Jump over spikes for blue gems. Green forks bank your cargo, stars double it, and a crash spills it all.",
  "Take a blue gem above a spike",
  "Bank at least 2 gems at a green fork",
  "Bank 1,000 points of gems at one fork"
 ],
 "lab": [
  "Press X to lure drones and light a route to the nearest objective, then press X again to stun drones in the orange ring.",
  "Stun a drone with a beacon pulse",
  "Pick up two keys or switches during one lure",
  "Escape Lockdown with all three shields"
 ],
 "peaks": [
  "Tap Camp to park an exposed card and uncover its neighbors, then play it back when the ranks line up.",
  "Play a card back from Camp",
  "Uncover two cards with one move to Camp",
  "Clear all peaks and Camp with 9 or more draws left"
 ],
 "pairs": [
  "Match ↔ and ↕ twins to reveal the last card’s row or column, or match three pairs in a row to see both.",
  "Reveal 3 or more cards with a single echo",
  "Match 3 pairs in a row for a cross echo",
  "Clear Switch in 14 turns or fewer"
 ],
 "forge": [
  "After polishing, trace each rune line once for +8 quality. Finish without undoing a line for an extra gold piece.",
  "Engrave your first rune",
  "Forge a 100% blade with no rune undos",
  "Deliver Queen Sol’s Crownblade with its rune"
 ],
 "orbit": [
  "Launch on pink to pick up a pilot, then tap again on mint or gold to fly them home and restore your shield.",
  "Pick up a stranded pilot",
  "Land a pilot in a gold arc",
  "Rescue all five pilots on one route"
 ],
 "bowl": [
  "Press Space or tap again at the oil line to boost pin carry. Aim the pin’s arrow for a rebound off the side rails.",
  "Time a boost on the oil line",
  "Pick up a spare with at least two pins left",
  "Bowl two boosted strikes in a row"
 ],
 "pipes": [
  "Feed either numbered flower to power its twin across the board. Use Reverse to finish at par.",
  "Wake a flower pair with a manual turn",
  "Power a whole grid without hints",
  "Solve Twin gears at par or better without hints"
 ],
 "artillery": [
  "Fire a Shell, then fire again to dive straight down. Thread the gold hoop first to boost the hit to 62 damage.",
  "Hit the rival with a diving Shell",
  "Deal 62 damage with a gold hoop dive",
  "Win a duel in two shots"
 ],
 "ronin": [
  "At COUNTER, press ↑ to start a flurry and copy the cuts for extra damage, or ↓ to spend two focus and heal.",
  "Complete a flurry",
  "Mend a wound with two focus",
  "Finish a masked boss with a flurry"
 ],
 "word": [
  "Tap the mini clue or press Space before each solve. Spell the short word in one try to bank a free hint.",
  "Forge a mini word",
  "Solve both minis and the blind word on one Recast rack",
  "Forge all eight minis in one run"
 ],
 "hockey": [
  "Block in your end to trap once per face-off. Aim up or down, then push forward. Mint rails turbocharge banks.",
  "Trap a puck behind your blue line",
  "Hit a mint rail from a trap",
  "Score a goal off a mint rail"
 ],
 "keep": [
  "Tap the road to deploy the Warden. Bash trapped foes with W, or cast a Sun Seal on his shield for a stronger blast.",
  "Bash at least 3 foes at once",
  "Hit a captain with a Sun Seal-powered bash",
  "Finish Frost Pass with at least 8 hearts"
 ],
 "slide": [
  "Tap Express and pick three tiles to move the first to the second, the second to the third and the third back to the first.",
  "Send a tile home with Express",
  "Put two tiles in place in one normal slide",
  "Solve a 4 × 4 or 5 × 5 without Guide"
 ],
 "lantern": [
  "Drop a lure and walk to weave a ghost trap. Press again to blink back and banish your catch for nine seconds.",
  "Catch a ghost on your lure or trail",
  "Banish two ghosts with one recall",
  "Escape room 3 without taking a hit in that room"
 ],
 "ski": [
  "Carve onto violet ramps, catch a star in midair and land between the violet marks to earn a shield.",
  "Catch a star off a ramp",
  "Take two gold gates in one run",
  "Finish the Cup with 3 star landings and no misses"
 ],
 "flood": [
  "Collect gold pearls to charge Dive, then tap a distant tile to flood its island and grow from two shores.",
  "Collect a gold pearl",
  "Dive onto a pearl and gain 6+ cells that turn",
  "Clear Large with at least 4 turns left"
 ],
 "bastion": [
  "Drive over a gold relay to drag a live wire, then reach another to lock a fence that zaps drones and reflects fire.",
  "Zap a drone with a live wire",
  "Link two diagonally opposite relays",
  "Destroy a Warden without losing hull that wave"
 ],
 "bat": [
  "Beat the throw after a hit! Press X or tap Slide in green for another base, or keep your hit with Contact.",
  "Hit the blue gap with Contact",
  "Slide a grounder into a single",
  "Slide home for an inside-the-park home run"
 ]
};
for(const [id,def] of allDefsById){
 if(Array.isArray(def.mastery)&&def.mastery.length>=4)mastery[id]=def.mastery;
}
const maxMedals=()=>catalog.filter(g=>mastery[g.id]).length*3||catalog.length*3;
const storeKey='nexus.arcade.v1';
const saved={volume:75,calm:false,medals:{},isles:{},modeScores:{},season:null,sound:true,stars:[],recent:[],scores:{},plays:{},time:0,modes:{},duo:{},duoPlays:{},gameTime:{},avatar:0,quests:0,days:0,daily:null};
const freshSave=JSON.stringify(saved);
const safeCount=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12?n:0;
const ids=list=>Array.isArray(list)?[...new Set(list.filter(x=>typeof x==='string'&&Object.hasOwn(byId,x)))]:[];
function cleanData(raw){
 const data=JSON.parse(freshSave);
 if(!raw||typeof raw!=='object')return data;
 for(const key of ['recent','stars'])data[key]=ids(raw[key]);
 for(const key of ['scores','plays','modes','duo','duoPlays','gameTime']){
  for(const game of catalog){
   const v=raw[key]?.[game.id];
   if(Number.isFinite(v)&&v>=0&&v<1e12)data[key][game.id]=key==='gameTime'?v:safeCount(v)
  }
 }
 for(const {id} of catalog){
  const mask=raw.medals?.[id];
  if(Number.isInteger(mask)&&mask>0&&mask<=7)data.medals[id]=mask
 }
 if(Number.isInteger(raw.volume)&&raw.volume>=5&&raw.volume<=100)data.volume=raw.volume;
 data.calm=raw.calm===true;
 if(typeof raw.sound==='boolean')data.sound=raw.sound;
 if(Number.isFinite(raw.time)&&raw.time>=0&&raw.time<1e12)data.time=raw.time;
 if(raw.isles&&typeof raw.isles==='object'&&!Array.isArray(raw.isles)){
  for(const [key,n] of Object.entries(raw.isles)){
   if(!/^\d{1,6}$/.test(key)||!Number.isInteger(n)||n<0||n>6)continue;
   const i=Number(key);
   if(i>=72*72*2&&i<72*72*32&&Math.abs(i%72-36)<=33&&Math.abs(Math.floor(i/72)%72-36)<=33)data.isles[i]=n
  }
 }
 // A game record can predate mode tracking. Keep the old best without guessing its mode.
 for(const game of catalog)if(game.modes){
  const highs=raw.modeScores?.[game.id];
  if(Array.isArray(highs))data.modeScores[game.id]=game.modes.map((_,m)=>safeCount(highs[m]))
 }
 const season=raw.season;
 if(season&&Number.isInteger(season.week)&&season.week>0&&season.week<=3&&
    Number.isInteger(season.wins)&&season.wins>=0&&season.wins<=season.week&&
    Array.isArray(season.levels)&&season.levels.length===3&&season.levels.every(n=>Number.isInteger(n)&&n>=0)&&
    season.levels.reduce((a,b)=>a+b,0)===season.week){
  data.season={week:season.week,wins:season.wins,levels:[...season.levels],total:safeCount(season.total)}
 }
 data.avatar=Math.min(pilots.length-1,safeCount(raw.avatar));
 data.quests=safeCount(raw.quests);data.days=safeCount(raw.days);
 const d=raw.daily;
 if(d&&Number.isInteger(d.day))data.daily={day:d.day,target:typeof d.target==='string'&&Object.hasOwn(byId,d.target)?d.target:null,played:ids(d.played),best:safeCount(d.best),seconds:Math.min(86400,Math.max(0,Number(d.seconds)||0)),paid:safeCount(d.paid)&7};
 return data
}
function readData(){
 try{Object.assign(saved,cleanData(JSON.parse(localStorage.getItem(storeKey))))}
 catch{$('#storage').textContent='Session only'}
}
let changed=false;
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(saved));changed=false}
 catch{$('#storage').textContent='Session only'}
}
readData();
const targets=[
 ['slope',150],['prism',180],['drift',300],['snake',30],['stack',200],['sprint',100],['aero',5],['merge',512],['penalty',300],['pulse',160],
 ['voxel',300],['highway',1200],['photon',400],['royale',150],['dunk',5],['jets',500],
 ['brawl',650],['orchard',400],['cafe',120],['miner',140],['shadow',620],['turbo',100],
 ['gridiron',700],['pinball',400],['gems',600],['bat',250],['hoops',200],['nova',750],
 ['ski',200],['vault',300],['bowl',55],['archery',250],
 ['doom',500],['poker',1500],['guitar',800],['survivor',500],['blackjack',1000],['klondike',500],
 ['invaders',600],['frogger',300],['bomber',400],['kong',400],['digdug',500],['joust',500],
 ['defender',600],['centipede',600],['missile',500],['qbert',400],['typing',300],['hangman',200],
 ['spider',500],['freecell',500],['uno',300],['hearts',200],['spades',250],['gin',250],
 ['yahtzee',200],['pong',5]
].filter(([id])=>Object.hasOwn(byId,id));
function dayNumber(now=new Date()){return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)}
function today(){
 const day=dayNumber();
 if(saved.daily?.day===day)return false;
 saved.daily={day,target:targets[day%targets.length][0],played:[],best:0,seconds:0,paid:0};changed=true;return true
}
today();
const goal=()=>targets.find(a=>a[0]===saved.daily.target)||targets[saved.daily.day%targets.length];
function challenges(){
 const d=saved.daily,[id,n]=goal();
 const count=3+d.day%2,duration=4+d.day%3;
 return [
  ['Play '+count+' different games',d.played.length,count,'pad','#38bdf8'],
  ['Score '+n+' in '+byId[id].title,d.best,n,'target','#f5b841'],
  ['Play for '+duration+' minutes',Math.floor(d.seconds/60),duration,'timer','#34d399']
 ]
}
function grant(){
 const d=saved.daily;
 if(d.paid===7)return;
 for(const [index,[name,value,target]] of challenges().entries()){
  if(value<target||d.paid&(1<<index))continue;
  d.paid|=1<<index;saved.quests++;if(d.paid===7)saved.days++;
  toast('✓  '+name+'   ·   +50 XP');fx('clear');save()
 }
}
function countGames(){return catalog.filter(game=>saved.plays[game.id]>0).length}
function total(data){return Object.values(data).reduce((n,x)=>n+x,0)}
function points(){
 return medalXP()+25*countGames()+50*saved.quests+5*Math.floor(saved.time/60)
}
const levelNow=()=>1+Math.floor(points()/150);
function formatTime(s){
 const m=Math.floor(s/60);
 return m>=60?Math.floor(m/60)+'h '+m%60+'m':m>0?m+'m '+Math.floor(s%60)+'s':Math.floor(s)+'s'
}
const medalUnlocks=[1,10,30,75,180,400,600];
function earned(i){
 if(!Number.isInteger(i)||i<0||i>=pilots.length)return false;
 return i<12?levelNow()>=i+1:total(medalTotals())>=medalUnlocks[i-12]
}
function avatarPicker(offset,count,extraClass=''){
 return '<div class="avatars'+(extraClass?' '+extraClass:'')+'">'+pilots.slice(offset,offset+count).map(([name],index)=>{
  const i=index+offset,open=earned(i),n=medalUnlocks[i-12];
  const need=i<12?'Level '+(i+1):n+' medal'+(n===1?'':'s');
  const label=open?name:name+' · '+need;
  return '<button data-avatar="'+i+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(i===saved.avatar)+'" '+(open?'':'disabled')+'><span>'+pilot(i,49)+'</span><small>'+(open?name:icon('lock',12)+' '+(i<12?'Lv. '+(i+1):n))+'</small></button>'
 }).join('')+'</div>'
}
function userDisplay(){
 if(!earned(saved.avatar))saved.avatar=0;
 const xp=points();
 $('#account').innerHTML='<span class="avatar">'+pilot(saved.avatar)+'</span><span class="account-level">Level '+levelNow()+'<span class="meter"><i style="width:'+100*(xp%150)/150+'%"></i></span></span>'+icon('down',15);
 $('#account').title='Player profile · '+xp.toLocaleString()+' XP';
 $('#time').textContent=formatTime(saved.time)+' played';
 renderDaily()
}
function renderDaily(){
 const d=saved.daily,goals=challenges();
 const html=goals.map(([label,v,n,symbol,color],i)=>{
  const complete=!!(d.paid&(1<<i));
  const pct=Math.min(100,100*(i===2?d.seconds/60:v)/n);
  return '<button class="mission" data-challenge="'+i+'" style="--tone:'+color+'" '+(complete?'disabled':'')+'><span class="mission-art">'+icon(complete?'check':symbol,19)+'</span><span class="mission-body"><span class="mission-label">'+label+'</span><span class="meter"><i style="width:'+pct+'%"></i></span></span><span class="mission-count">'+(complete?'Done':Math.min(n,v)+' / '+n)+'</span></button>'
 }).join('');
 for(const panel of $$('.goal-list'))panel.innerHTML=html;
 $('#mobileDaily span').textContent=goals.filter((_,i)=>d.paid&(1<<i)).length+' / 3';
 const dm=$('#dailyMedals');
 if(dm){
  const won=total(medalTotals()),cap=maxMedals();
  dm.innerHTML='<span class="dm-left">'+icon('medals',16)+'<b>'+won+' / '+cap+'</b><span>solo medals</span></span><span class="dm-bar"><i style="width:'+Math.min(100,won*100/Math.max(1,cap))+'%"></i></span>';
 }
 renderTimer()
}
function renderTimer(){
 const now=new Date(),end=new Date(now);end.setHours(24,0,0,0);
 const seconds=Math.ceil((end-now)/1000);
 const clock=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
 for(const el of $$('.reset-clock'))el.textContent=clock
}
setInterval(()=>{
 if(document.hidden||cloaked)return;
 if(today())renderDaily();else if(!active&&(panel.open||!$('.spotlight').hidden))renderTimer()
},1000);
const chooseOne=list=>list[Math.floor(Math.random()*list.length)];
function challengeGame(i){
 if(i===1)return byId[goal()[0]];
 if(i===2)return byId[saved.recent[0]]||byId[feature[featured]];
 return chooseOne(catalog.filter(game=>!saved.daily.played.includes(game.id)))||chooseOne(catalog)
}
function dailyClick(e){
 const b=e.target.closest('[data-challenge]');
 if(!b||b.disabled)return;
 const game=challengeGame(+b.dataset.challenge);
 closePanel();openGame(game,'solo')
}
function journey(){
 const visited=countGames(),played=total(saved.plays),medalsWon=total(medalTotals()),cap=maxMedals();
 const activeCats=new Set(catalog.map(g=>g.cat)).size;
 const newTried=additions.filter(id=>saved.plays[id]).length;
 return [
  ['First launch','Start a game','play',played,1],
  ['Genre hopper','Try every genre','grid',new Set(catalog.filter(g=>saved.plays[g.id]).map(g=>g.cat)).size,activeCats],
  ['Side by side','Play local matches','users',total(saved.duoPlays),5],
  ['All in a day','Finish a full daily set','bolt',saved.days,1],
  ['Collector','Favorite five games','star',saved.stars.length,5],
  ['Explorer','Try 25 games','pad',visited,25],
  ['Marathon','Play for an hour','timer',Math.floor(saved.time/60),60],
  ['Arcade regular','Start 100 games','medals',played,100],
  ['All-star','Play 50 games','trophy',visited,50],
  ['Kickoff','Score 700 in Gridiron Rush','sports',saved.scores.gridiron||0,700],
  ['Fresh picks','Try 10 new releases','spark',newTried,Math.min(10,additions.length||10)],
  ['Trailblazer','Try 50 new releases','bolt',newTried,Math.min(50,additions.length||50)],
  ['Specialist','Score in 15 modes','grid',Object.values(saved.modeScores).reduce((n,a)=>n+a.filter(Boolean).length,0),15],
  ['Century club','Try 100 games','grid',visited,Math.min(100,catalog.length)],
  ['Scoreboard','Set 75 personal bests','trophy',Object.values(saved.scores).filter(Boolean).length,Math.min(75,catalog.length)],
  ['Team player','Try 10 local games','users',Object.keys(saved.duoPlays).filter(id=>saved.duoPlays[id]).length,10],
  ['Dedicated','Complete 30 challenges','bolt',saved.quests,30],
  ['Grand tour','Try 150 games','pad',visited,Math.min(150,catalog.length)],
  ['Full season','Play for five hours','timer',Math.floor(saved.time/3600),5],
  ['Hat trick','Earn all 3 medals in a game','trophy',Object.values(saved.medals).filter(n=>n===7).length,1],
  ['Going for gold','Earn 25 gold medals','crown',medalTotals()[2],25],
  ['Medal hunter','Earn 100 solo medals','medals',medalsWon,100],
  ['Clean sweep','Earn all '+cap+' medals','spark',medalsWon,cap],
  ['Complete collection','Play all '+catalog.length+' games','trophy',visited,catalog.length]
 ]
}
function breakdown(id){
 const game=byId[id];
 if(!game.modes||game.modes.length-(couch[id]?1:0)<2)return '';
 const entries=game.modes.flatMap((name,i)=>{
  const n=saved.modeScores[id]?.[i];
  return n&&i!==game.localIndex?[name+' '+n.toLocaleString()]:[]
 });
 return entries.length?'<small class="breakdown">'+entries.join(' · ')+'</small>':''
}
// A compact collection index. Only build details for the selected game.
function collection(body){
 const counts=medalTotals(),won=total(counts),complete=Object.values(saved.medals).filter(n=>n===7).length;
 body.innerHTML='<div class="collection-summary"><div><h3>'+won+' / '+maxMedals()+' medals</h3><small>'+complete+(complete===1?' game':' games')+' mastered · '+medalXP().toLocaleString()+' XP</small></div>'+
  counts.map((n,i)=>'<div title="'+ranks[i]+'">'+insignia(i,true)+n+'</div>').join('')+'</div>'+
  '<p class="hint">Choose a game to see tips and how to earn its solo medals. You can earn them in any order.</p>'+
  '<div class="collection-tools"><input id="findMedals" aria-label="Find a game" placeholder="Find a game or classic…" type="search" autocomplete="off"><select id="medalFilter" aria-label="Filter medals">'+
  ['All games','In progress','Mastered','Unstarted'].map(s=>'<option>'+s+'</option>').join('')+'</select></div><div id="medalGames"></div>';
 const input=$('#findMedals'),filter=$('#medalFilter'),list=$('#medalGames');
 function refresh(){
  const q=input.value.trim().toLowerCase(),category=filter.selectedIndex;
  const games=catalog.filter(({id,title,counterpart})=>{
   const n=medalCount(saved.medals[id]);
   return mastery[id]&&[true,n>0&&n<3,n===3,n===0][category]&&(title+' '+(counterpart||'')).toLowerCase().includes(q)
  });
  list.innerHTML=games.map(({id,title,counterpart})=>{
   const mask=saved.medals[id]||0;
   return '<details name="solo" data-id="'+id+'"><summary><span>'+title+(counterpart?'<small class="mg-aka">'+counterpart+'</small>':'')+'</span><span aria-label="'+medalCount(mask)+' of 3 medals">'+medalIcons(mask)+'</span>'+icon('down',15)+'</summary></details>'
  }).join('')||'<p class="hint">No games match these filters.</p>'
 }
 list.addEventListener('toggle',e=>{
  const row=e.target,id=row.dataset.id;
  if(!row.open||!id||!mastery[id])return;
  if(!row.querySelector('button')){
   row.insertAdjacentHTML('beforeend','<p>'+mastery[id][0]+'</p>'+goalList(id)+'<button class="primary" data-solo="'+id+'">'+icon('play',15)+'Play '+byId[id].title+'</button>')
  }
  row.scrollIntoView({block:'nearest'})
 },true);
 input.oninput=filter.onchange=refresh;refresh()
}
function updateBadge(card,game){
 const mask=saved.medals[game.id]||0,prev=card.querySelector('.earned-badge');
 if(!mask){prev?.remove();return}
 if(Number(prev?.dataset.mask)===mask)return;
 const badge=prev||document.createElement('span');
 badge.className='earned-badge';badge.dataset.mask=mask;
 badge.title=medalCount(mask)+' of 3 solo medals';
 badge.innerHTML=ranks.map((_,i)=>mask&(1<<i)?insignia(i,true):'').join('');
 if(!prev)card.querySelector('.cover').append(badge)
}

const panel=$('#profile');
function closePanel(){if(panel.open)panel.close()}
function profile(tab='overview'){
 if(active||cloaked)return;
 if(!panel.open){endPreview();panel.showModal();fx('click')}
 const xp=points(),body=$('#panelBody');
 for(const btn of $$('#tabs button'))btn.setAttribute('aria-pressed',btn.dataset.tab===tab);
 const avatar='<span class="avatar">'+pilot(saved.avatar,66)+'</span>';
 const name=pilots[saved.avatar][0];
 if(tab==='overview'){
  const medals=journey(),doneCount=medals.filter(m=>m[3]>=m[4]).length;
  body.innerHTML='<div class="xp-block">'+avatar+'<div><div class="xp-line"><b>'+name+' · Level '+levelNow()+'</b><small>'+xp%150+' / 150 XP</small></div><span class="meter"><i style="width:'+100*(xp%150)/150+'%"></i></span></div></div>'+
   '<p class="hint">Earn 25 XP for each new game, 5 XP per minute and 50 XP per daily challenge. Solo medals add 10, 20 or 30 XP each.</p>'+
   '<div class="stat-cards">'+[[countGames()+' / '+catalog.length,'Games tried'],[total(saved.plays).toLocaleString(),'Plays'],[formatTime(saved.time),'Playtime']].map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div>'+
   '<h3>Choose your avatar</h3>'+avatarPicker(0,12)+
   '<h3>Medal unlocks <small>'+total(medalTotals())+' / '+maxMedals()+'</small></h3>'+avatarPicker(12,7,'medal-avatars')+
   '<h3>Effects</h3><div id="preferences"><label>Volume <input id="volume" type="range" min="5" max="100" step="5" value="'+saved.volume+'"><output id="loudness">'+saved.volume+'%</output></label><label><input id="calm" type="checkbox" '+(saved.calm?'checked':'')+'> Reduce particles, flash and shake</label></div>'+
   '<h3>Achievements <small>'+doneCount+' / '+medals.length+'</small></h3><div class="medal-list">'+medals.map(([title,desc,sym,v,n])=>'<div class="medal '+(v>=n?'won':'')+'"><span>'+icon(sym,18)+'</span><div><b>'+title+'</b><small>'+desc+'</small></div><small>'+(v>=n?icon('check',18):Math.min(n,v)+' / '+n)+'</small></div>').join('')+'</div>';
  $('#volume').oninput=e=>{
   saved.volume=e.target.valueAsNumber;$('#loudness').value=saved.volume+'%';
   SoundFX.sync();fx('score');save()
  };
  $('#calm').onchange=e=>{saved.calm=e.target.checked;save()};
 }else if(tab==='medals'){
  collection(body)
 }else if(tab==='daily'){
  body.innerHTML='<div class="dailyTitle"><h3>Daily challenges</h3><span class="clock">'+icon('timer',14)+'<span class="reset-clock"></span></span></div><div class="goal-list"></div><p class="hint">Choose a challenge to launch a game. Earn 50 XP for each goal before local midnight. Score targets are for solo play.</p><div class="stat-cards"><div><strong>'+saved.quests+'</strong>Completed</div><div><strong>'+saved.days+'</strong>Full sets</div><div><strong>'+saved.quests*50+'</strong>XP earned</div></div>';
  renderDaily()
 }else{
  const rows=catalog.filter(g=>saved.plays[g.id]).sort((a,b)=>saved.plays[b.id]-saved.plays[a.id]);
  body.innerHTML='<div class="backups"><button class="secondary" data-save>'+icon('save',16)+'Backup</button><button class="secondary" data-restore>'+icon('load',16)+'Restore</button></div><p class="hint" id="fileMessage">Save a copy of your scores, favorites and progress to move between browsers.</p>'+
  (rows.length?'<div class="ledger"><span><b>Game</b><b>Plays</b><b>Solo best</b><b>2P best</b></span>'+rows.map(({title,id})=>'<button data-game="'+id+'"><b>'+title+(saved.gameTime[id]?'<small>'+formatTime(saved.gameTime[id])+'</small>':'')+'</b><span>'+saved.plays[id]+'</span><span>'+(saved.scores[id]||0).toLocaleString()+'</span><span>'+(couch[id]?(saved.duo[id]||0).toLocaleString():'—')+'</span>'+breakdown(id)+'</button>').join('')+'</div>':'<p class="no-records">Your records appear here after you play.</p>')
 }
 body.scrollTop=0
}
function backup(){
 const blob=new Blob([JSON.stringify({arcade:'nexus-v1',profile:saved},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='nexus-arcade-progress.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let restoreData=null;
$('#restoreFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const msg=$('#fileMessage');if(!msg)return;
 restoreData=null;
 try{
  // A densely built Creative island can exceed a megabyte.
  if(file.size>4*1024*1024)throw Error();
  const o=JSON.parse(await file.text());
  const raw=o?.profile;
  if(o?.arcade!=='nexus-v1'||!raw||!Array.isArray(raw.stars)||!Array.isArray(raw.recent)||
     !Number.isFinite(raw.time)||raw.time<0||typeof raw.sound!=='boolean')throw Error();
  for(const field of ['plays','scores','modes','duo','duoPlays']){
   const values=raw[field];
   if(!values||typeof values!=='object'||Array.isArray(values)||
     Object.values(values).some(n=>safeCount(n)!==n))throw Error()
  }
  restoreData=cleanData(o.profile);
  msg.innerHTML='Replace this device’s progress with '+total(restoreData.plays)+' plays and '+restoreData.stars.length+' favorites? <button data-confirm>Restore backup</button> <button data-cancel>Cancel</button>'
 }catch{msg.textContent='Choose a valid Nexus Arcade JSON backup.'}
};
panel.onclick=e=>{
 const b=e.target.closest('button');
 if(e.target===panel||b?.id==='panelClose'){closePanel();return}
 if(!b)return;
 const d=b.dataset;
 if(d.tab)profile(d.tab);
 if(d.solo){closePanel();openGame(byId[d.solo],'solo')}
 if(d.avatar!==undefined&&earned(+d.avatar)){
  saved.avatar=+d.avatar;save();userDisplay();profile();fx('click')
 }
 if(d.game){closePanel();openGame(byId[d.game])}
 if('challenge' in d)dailyClick(e);
 if('save' in d)backup();
 if('restore' in d)$('#restoreFile').click();
 if('confirm' in d&&restoreData){
  waiting.clear();Object.assign(saved,restoreData);restoreData=null;today();save();soundButtons();renderLibrary();rotate(featured);profile()
 }
 if('cancel' in d){restoreData=null;profile('records')}
};
panel.addEventListener('close',()=>{restoreData=null});
$('#account').onclick=()=>profile();
$('#mobileDaily').onclick=()=>profile('daily');
$('.dailies').onclick=e=>{
 if(e.target.closest('#dailyMedals')){profile('medals');return}
 dailyClick(e)
};

// Short synthesized actions, with distinct transients for different materials.
// Buffers are generated on first use and reused. All voices share a mute switch.
const soundBanks=[
 // Games, pitch, duration, noise, brightness, inharmonic partial, decay
 ['gridiron dunk strikers brawl boxer penalty goalie volley keep bat', .76,1.08,.46,.38,1.52,5.3],
 ['voxel miner forge blocks stack factory cargo',.89,.93,.32,.51,2.58,5.4],
 ['photon jets nova stars drift shooter tank bastion',1.13,1.18,.13,.48,2.17,3.6],
 ['orchard cafe beasts flock abyss aero surf river',1.21,.85,.052,.36,2.04,4.5],
 ['pinball gems prism lights links match merge orbit',1.29,1.21,.025,.81,3.76,3.8],
 ['slope highway turbo bike skater cruise race driftway alpine ski',.8,1.18,.38,.16,1.77,4.6],
 ['chess four crown dice pool bowl hockey fleet curling rally putt',.92,.7,.22,.65,3.18,7.2],
 ['shadow royale legion vault pirate stealth ronin archery slingshot',.68,1.12,.45,.66,1.61,6.2],
 ['pulse snake ink sprint pixel territory summit tether skybound',1.05,.83,.06,.44,2.94,4.2],
 ['wordcode escape sweep sudoku flip lab peaks pairs pipes word slide flood',1.02,.82,.085,.5,2.81,5.5],
 ['airport hoops dart haven rescue rail artillery lantern',.9,1.08,.25,.43,1.68,5.1],
 ['',1,1,.08,.46,2.2,4.5]
];
const bankFor=Object.fromEntries(soundBanks.flatMap((bank,i)=>bank[0].split(' ').filter(Boolean).map(id=>[id,i])));
for(const [id,def] of allDefsById){
 if(def.soundBank!==undefined||newGameIds.has(id)){
  bankFor[id]=clamp((def.soundBank??0)|0,0,soundBanks.length-1);
 }
}
const soundShapes={
 // Start and end frequency, lifetime, peak, noise weight, harmonic weight
 jump:[240,720,.15,.82,.17,.44],clear:[390,1640,.28,.76,.14,.68],
 score:[730,1120,.135,.72,.11,.62],boom:[165,32,.41,.97,1.6,.39],
 over:[270,50,.46,.78,.12,.4],hit:[196,55,.146,.96,1,.6],
 click:[820,420,.061,.66,.25,.62],shoot:[1030,112,.137,.68,.7,.52],
 medal:[560,2140,.38,.74,.034,.64],tap:[510,380,.063,.72,.16,.45]
};
const SoundFX={
 cache:new Map(),last:new Map(),voices:new Set(),
 ensure(){
  if(!saved.sound||!saved.volume||cloaked||document.hidden)return null;
  if(!this.ctx){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return null;
   this.ctx=new Context();
   this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);this.sync()
  }
  const a=this.ctx;if(a.state==='suspended')a.resume().catch(()=>{});
  return a
 },
 make(type,bank){
  const [,pitch,length,grit,brightness,partial,decay]=soundBanks[bank];
  const [from,to,dur,peak,noisy,rich]=soundShapes[type];
  const hz=24000,n=Math.ceil(hz*dur*length),buffer=this.ctx.createBuffer(1,n,hz),samples=buffer.getChannelData(0);
  const slope=Math.pow(to/from,1/n),low=type==='boom',crack=type==='hit'||type==='shoot';
  const hiss=low?.68:Math.min(.82,grit*noisy);
  let phase=0,f=from*pitch,noise=0,seed=(bank+5)*137;
  for(let i=0;i<n;i++){
   const t=i/n;
   phase+=Math.PI*2*f/hz;f*=slope;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   noise+=(seed/2147483648-1-noise)*(low?.13:brightness);
   const transient=Math.exp(-t*(crack?9:5));
   const voice=Math.sin(phase)+rich*transient*Math.sin(partial*phase);
   const env=Math.min(1,i/(crack?18:60),(n-i)/120)*Math.exp(-t*(crack?decay:3.4));
   samples[i]=Math.tanh(peak*env*((1-hiss*.83)*voice*.76+hiss*noise*(low?3:1.8)))
  }
  return buffer
 },
 play(type){
  if(!Object.hasOwn(soundShapes,type))type='click';
  try{
   const a=this.ensure();if(!a)return;
   if(a.currentTime-(this.last.get(type)??-1)<.031||this.voices.size>=16)return;
   this.last.set(type,a.currentTime);
   const id=active?.id,bank=type==='medal'||!id?soundBanks.length-1:bankFor[id]??0;
   const key=type+':'+bank;
   if(!this.cache.has(key))this.cache.set(key,this.make(type,bank));
   const src=a.createBufferSource();src.buffer=this.cache.get(key);
   src.playbackRate.value=id&&type!=='medal'?.95+((id.charCodeAt(0)*3+id.length)%12)*.01:1;
   src.connect(this.master);this.voices.add(src);
   src.onended=()=>{this.voices.delete(src);src.disconnect()};
   src.start()
  }catch{}
 },
 note(midi=60,dur=0.22,wave='triangle',vol=0.35){
  try{
   const a=this.ensure();if(!a||this.voices.size>=16)return;
   const d=clamp(Number(dur)||0.22,0.03,4);
   const v=clamp(Number(vol)||0.35,0.01,1);
   const w=['sine','triangle','square','sawtooth'].includes(wave)?wave:'triangle';
   const freq=clamp(440*Math.pow(2,((Number(midi)||60)-69)/12),27.5,8000);
   const now=a.currentTime,att=Math.min(0.014,d*0.2);
   const osc=a.createOscillator(),g=a.createGain();
   osc.type=w;osc.frequency.setValueAtTime(freq,now);
   g.gain.setValueAtTime(0.0001,now);
   g.gain.linearRampToValueAtTime(v,now+att);
   g.gain.exponentialRampToValueAtTime(0.0001,now+d);
   osc.connect(g);g.connect(this.master);
   this.voices.add(osc);
   osc.onended=()=>{this.voices.delete(osc);try{osc.disconnect();g.disconnect()}catch{}};
   osc.start(now);osc.stop(now+d+0.025)
  }catch{}
 },
 chord(midis,dur=0.32,wave='triangle',vol=0.28){
  if(!Array.isArray(midis)||!midis.length)return;
  const list=midis.slice(0,6);
  const perVol=(Number(vol)||0.28)/Math.max(1,Math.sqrt(list.length));
  for(const m of list)this.note(m,dur,wave,perVol)
 },
 sync(){
  if(!this.master)return;
  const live=saved.sound&&!cloaked&&!document.hidden&&saved.volume>0;
  this.master.gain.value=live?.29*saved.volume/100:0;
  if(!live)for(const voice of this.voices){try{voice.stop()}catch{}}
 }
};
const fx=type=>SoundFX.play(type);
let featured=0,filter='All Games',cloaked=false,active=null,mode=0,session=null,state='hub',score=0;
let viewMode='grid';
try{if(localStorage.getItem('nexus.view')==='shelves')viewMode='shelves'}catch{}
const hub=$('#hub'),theater=$('#theater'),screenEl=$('#screen'),shade=$('.shade'),search=$('#query'),ctx=screenEl.getContext('2d',{alpha:false});
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const canLetter=str=>[...str].every(ch=>ch===' '||Object.hasOwn(letters,ch));
$('#mobileDaily').insertAdjacentHTML('afterbegin',icon('bolt',17));
$('.dailyTitle h2').insertAdjacentHTML('afterbegin',icon('bolt',18));
$('.dailyTitle .clock').insertAdjacentHTML('afterbegin',icon('timer',14));
$('#home').innerHTML=lettering('NEXUS ARCADE',true)+'<span class="brand-pill">200</span>';
$$('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
$$('[data-cloak]').forEach(b=>{
 b.insertAdjacentHTML('afterbegin',icon('eye',18));b.setAttribute('aria-label','Cloak');b.onclick=toggleCloak
});
$('.search span').outerHTML=icon('search',17);
$('#play').insertAdjacentHTML('afterbegin',icon('play',17));
$('#back').insertAdjacentHTML('afterbegin',icon('back',17));
$('#featured').insertAdjacentHTML('afterbegin',icon('spark',15));
function soundButtons(){
 SoundFX.sync();
 for(const b of $$('.audio')){
  b.title=saved.sound?'Mute sound':'Enable sound';b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-pressed',saved.sound);b.innerHTML=icon(saved.sound?'sound':'muted',20)
 }
}
soundButtons();
$$('.audio').forEach(b=>b.onclick=()=>{saved.sound=!saved.sound;save();soundButtons();fx('click');if(active)screenEl.focus()});
function starProps(b,game){
 const star=saved.stars.includes(game.id);
 b.setAttribute('aria-pressed',star);
 b.title=star?'Remove '+game.title+' from favorites':'Add '+game.title+' to favorites';
 b.setAttribute('aria-label',b.title)
}
function star(game){
 const i=saved.stars.indexOf(game.id);
 if(i<0)saved.stars.push(game.id);else saved.stars.splice(i,1);
 save();fx('click');starProps($('#favorite'),byId[feature[featured]]);
 if(filter==='Favorites')renderLibrary();else {
  for(const b of $$('[data-star-id="'+game.id+'"]'))starProps(b,game);
 }
}
function rotate(n){
 featured=(n+feature.length)%feature.length;
 const game=byId[feature[featured]];
 const upper=game.title.toUpperCase();
 if(canLetter(upper)&&upper.length<=16)$('#htitle').innerHTML=lettering(upper);
 else $('#htitle').textContent=game.title;
 $('.hero').classList.toggle('isles',game.id==='voxel');
 $('.hero').classList.toggle('sunset',game.id==='highway');
 $('.hero').classList.toggle('football',game.id==='gridiron');
 $('#featured').innerHTML=icon('spark',15)+'<span>FEATURED · '+game.cat.toUpperCase()+'</span>'+(game.counterpart?'<span class="hero-cp">'+game.counterpart+'</span>':'');
 $('#summary').textContent=heroBlurbs[game.id]||game.description;
 starProps($('#favorite'),game);
 $$('#dots button').forEach((b,i)=>b.setAttribute('aria-pressed',i===featured));
 paintHub()
}
feature.forEach((id,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label','Feature '+byId[id].title);
 b.onclick=()=>{fx('click');rotate(i)};$('#dots').append(b)
});
$('#next').onclick=()=>{fx('click');rotate(featured+1)};
$('#prev').onclick=()=>{fx('click');rotate(featured-1)};
$('#play').onclick=()=>openGame(byId[feature[featured]]);
$('#favorite').onclick=()=>star(byId[feature[featured]]);

function categoryCount(label){
 if(label==='All Games')return catalog.length;
 if(label==='New')return additions.length;
 if(label==='2 Players')return catalog.filter(g=>couch[g.id]).length;
 return catalog.filter(g=>g.cat===label).length
}
for(const [label,symbol,personal] of [
 ['All Games','grid'],['New','spark'],['2 Players','users'],
 ['Action','bolt'],['Arcade','pad'],['Puzzle','puzzle'],['Strategy','crown'],['Sports','sports'],['Cards','cards'],['Sim','sim'],
 ['Favorites','star',1],['Recent','recent',1]
]){
 const b=document.createElement('button');
 b.className='filter';b.dataset.group=label;b.setAttribute('aria-label',label);b.title=label;
 const badge=personal?'':'<span class="cat-count">'+categoryCount(label)+'</span>';
 b.innerHTML=icon(symbol,16)+'<span>'+label+'</span>'+badge;
 b.onclick=()=>{
  filter=label===filter?'All Games':label;fx('click');renderLibrary();window.scrollTo(0,0);
  if(filter==='All Games')$('.categories').scrollLeft=0
 };
 $(personal?'.collections':'.categories').append(b)
}
$('[data-group="2 Players"]').insertAdjacentHTML('beforebegin','<button id="cupLaunch" title="Local Cup · 2–4 players" aria-haspopup="dialog">'+icon('trophy',15)+'Cup</button>');
const viewToggle=document.createElement('button');
viewToggle.id='viewToggle';
const mix=document.createElement('button');
mix.id='mix';mix.title='Random game';mix.setAttribute('aria-label',mix.title);mix.innerHTML=icon('shuffle',17);
const shortcuts=$('.collections'),narrowScreen=matchMedia('(max-width:690px)');
shortcuts.append(viewToggle,mix);
const tinyScreen=matchMedia('(max-width:360px)');
tinyScreen.addEventListener('change',placeShortcuts);
function placeShortcuts(){
 $(narrowScreen.matches?'.top .wrap':'.filterbar').append(shortcuts);
 search.placeholder=tinyScreen.matches?'Search games':narrowScreen.matches?'Search '+catalog.length+' games...':'Search '+catalog.length+' games, genres, or classics like Tetris, Poker, DOOM...'
}
placeShortcuts();
narrowScreen.addEventListener('change',placeShortcuts);

function syncViewControls(){
 const isShelves=viewMode==='shelves';
 viewToggle.setAttribute('aria-pressed',isShelves);
 viewToggle.innerHTML=icon(isShelves?'grid':'shelves',17);
 viewToggle.title=isShelves?'Switch to Grid view':'Switch to Curated Shelves view';
 viewToggle.setAttribute('aria-label',viewToggle.title);
 $$('#explore [data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===viewMode));
}
function setViewMode(next){
 viewMode=next==='shelves'?'shelves':'grid';
 try{localStorage.setItem('nexus.view',viewMode)}catch{}
 if(viewMode==='shelves'){
  filter='All Games';search.value='';fresh.checked=false;order.value='curated';
 }
 syncViewControls();renderLibrary();fx('click');window.scrollTo(0,0);
}
viewToggle.onclick=()=>setViewMode(viewMode==='shelves'?'grid':'shelves');
$$('#explore [data-view]').forEach(btn=>{
 btn.insertAdjacentHTML('afterbegin',icon(btn.dataset.view==='shelves'?'shelves':'grid',15));
 btn.onclick=()=>{setViewMode(btn.dataset.view);hideExplore()}
});
syncViewControls();

let visibleGames=[];
function wantsLocal(){
 return filter==='2 Players'||/\b(2p|2 players|two players|multiplayer)\b/i.test(search.value)
}
function randomGame(){
 const local=localMatch();
 const options=local?visibleGames.filter(g=>couch[g.id]):visibleGames;
 if(!options.length)return;
 const other=options.filter(game=>game.id!==(active?.id||saved.recent[0]));
 const next=chooseOne(other.length?other:options);
 if(active)back();
 openGame(next,local?'local':undefined)
}
mix.onclick=$('#nextGame').onclick=randomGame;
let swipeStart=null;
$('.hero').addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!e.target.closest('button'))swipeStart=[e.clientX,e.clientY];
});
$('.hero').addEventListener('pointerup',e=>{
 if(!swipeStart)return;
 const [x,y]=swipeStart;swipeStart=null;
 if(Math.abs(e.clientX-x)>55&&Math.abs(e.clientY-y)<40)rotate(featured+(e.clientX<x?1:-1))
});
$('.hero').addEventListener('pointercancel',()=>swipeStart=null);
// Animate just the focused cabinet and release its frame when focus leaves the library.
let previewFrame=0,preview=null;
function endPreview(reset=true){
 cancelAnimationFrame(previewFrame);previewFrame=0;
 if(reset&&preview&&!active&&!cloaked)illustrate(preview,preview.dataset.game);
 preview=null
}
function showPreview(canvas){
 if(saved.calm||reduced.matches||active||cloaked||preview===canvas)return;
 endPreview();preview=canvas;
 const start=performance.now();let previous=0;
 function advance(t){
  if(active||cloaked||panel.open||document.hidden||preview!==canvas){endPreview(false);return}
  if(t-previous>=30){illustrate(canvas,canvas.dataset.game,false,(t-start)/1000);previous=t}
  previewFrame=requestAnimationFrame(advance)
 }
 previewFrame=requestAnimationFrame(advance)
}
// Sort and filter over real local records. Compact layout is a per-device preference.
const order=$('#order'),fresh=$('#fresh'),dense=$('#dense'),explore=$('#explore'),browse=$('#browse');
try{dense.checked=localStorage.getItem('nexus.compact')==='yes'}catch{}
function hideExplore(){
 explore.hidden=true;browse.setAttribute('aria-expanded','false')
}
browse.onclick=()=>{
 if(!explore.hidden){hideExplore();return}
 explore.hidden=false;browse.setAttribute('aria-expanded','true');fx('click')
};
document.addEventListener('pointerdown',e=>{if(!explore.hidden&&!explore.contains(e.target)&&!browse.contains(e.target))hideExplore()});
document.addEventListener('focusin',e=>{if(!explore.hidden&&!explore.contains(e.target)&&e.target!==browse)hideExplore()});
function updateOrder(){
 try{localStorage.setItem('nexus.compact',dense.checked?'yes':'no')}catch{}
 renderLibrary();fx('click');window.scrollTo(0,0)
}
for(const el of [order,fresh,dense])el.onchange=updateOrder;
$('#resetSort').onclick=()=>{order.value='curated';fresh.checked=dense.checked=false;viewMode='grid';try{localStorage.setItem('nexus.view','grid')}catch{};syncViewControls();updateOrder()};
$('#games').addEventListener('keydown',e=>{
 const b=e.target.closest('.open');
 if(!b||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const shelfTrack=b.closest('.shelf-track');
 if(shelfTrack){
  const rowCards=[...shelfTrack.querySelectorAll('.open')],pos=rowCards.indexOf(b);
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();
   const t=rowCards[clamp(pos+(e.code==='ArrowRight'?1:-1),0,rowCards.length-1)];
   t?.focus({preventScroll:true});t?.scrollIntoView({block:'nearest',inline:'nearest'});return
  }
  if(e.code==='ArrowUp'||e.code==='ArrowDown'){
   e.preventDefault();
   const tracks=$$('.shelf-track'),ti=tracks.indexOf(shelfTrack);
   const nextTrack=tracks[clamp(ti+(e.code==='ArrowDown'?1:-1),0,tracks.length-1)];
   const t=nextTrack?.querySelectorAll('.open')[Math.min(pos,(nextTrack?.querySelectorAll('.open').length||1)-1)];
   t?.focus({preventScroll:true});t?.scrollIntoView({block:'nearest',inline:'nearest'});return
  }
  return
 }
 const row=getComputedStyle($('#games')).gridTemplateColumns.split(' ').length;
 const cards=$$('#games .open'),pos=cards.indexOf(b);
 const next={ArrowUp:pos-row,ArrowDown:pos+row,ArrowLeft:pos-1,ArrowRight:pos+1,Home:0,End:cards.length-1}[e.code];
 if(next===undefined)return;
 e.preventDefault();
 const target=cards[clamp(next,0,cards.length-1)];target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
});

const shelvesActive=()=>viewMode==='shelves'&&filter==='All Games'&&!search.value.trim()&&!fresh.checked&&order.value==='curated';

// Lazy cover rasterization: only paint visible covers + 350px lookahead buffer.
let coverStamp='',coverRaf=0;
const observedCovers=new WeakSet();
const pendingCovers=new Set();
function flushCovers(){
 coverRaf=0;
 if(active||cloaked||!pendingCovers.size)return;
 const batch=[];
 for(const c of pendingCovers){
  pendingCovers.delete(c);
  if(c.isConnected&&c.dataset.size!==coverStamp)batch.push(c);
  if(batch.length>=14)break;
 }
 if(batch.length){
  const rects=batch.map(c=>c.getBoundingClientRect());
  batch.forEach((c,i)=>{
   if(rects[i].width>0&&rects[i].height>0){
    illustrate(c,c.dataset.game,false,0,rects[i]);
    c.dataset.size=coverStamp;
   }
  });
 }
 if(pendingCovers.size)coverRaf=requestAnimationFrame(flushCovers);
}
function queueCover(c){
 if(!c||c.dataset.size===coverStamp)return;
 pendingCovers.add(c);
 if(!coverRaf)coverRaf=requestAnimationFrame(flushCovers);
}
const coverObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 if(active||cloaked)return;
 for(const entry of entries){
  if(entry.isIntersecting)queueCover(entry.target);
 }
},{rootMargin:'350px 250px'}):null;

function buildCardElement(game,party,primaryId=true){
 const {id,title,cat,counterpart}=game;
 const plays=(party?saved.duoPlays:saved.plays)[id]||0,best=(party?saved.duo:saved.scores)[id]||0;
 const record=icon('trophy',14)+(best?best.toLocaleString():'<span class="best-none">—</span>');
 const card=document.createElement('article');card.className='card';
 if(primaryId)card.id='card-'+id;
 card.style.setProperty('--category',CATEGORY_COLORS[cat]||'#38bdf8');
 const tag=(additionSet.has(id)?'<span class="new-game">NEW</span>':'')+(couch[id]?'<span class="coop" title="Local multiplayer">'+icon('users',13)+'2P</span>':'');
 const badges=tag?'<span class="flags">'+tag+'</span>':'';
 const cpHtml=counterpart?'<i></i><span class="aka">'+counterpart+'</span>':'';
 const playsText=plays?plays+(plays===1?' play':' plays'):'';
 card.innerHTML='<button class="open" aria-label="Play '+title+'"><span class="cover"><canvas aria-hidden="true"></canvas>'+badges+'<span class="quick-play">'+icon('play',21)+'</span></span><span class="info"><span class="info-main"><b>'+title+'</b><span class="meta"><em>'+cat+'</em>'+cpHtml+'</span></span><span class="info-right"><span title="High score" class="record">'+record+'</span><span class="plays-stat">'+playsText+'</span></span></span></button><button class="star cardstar" data-star-id="'+id+'">'+icon('star',17)+'</button>';
 const b=card.lastElementChild;starProps(b,game);
 b.onclick=()=>star(game);card.firstElementChild.onclick=()=>openGame(game);
 const canvas=card.querySelector('canvas');canvas.dataset.game=id;
 card.onpointerenter=e=>{if(e.pointerType==='mouse')showPreview(canvas)};
 card.onpointerleave=()=>{if(preview===canvas)endPreview()};
 card.onfocusin=()=>showPreview(canvas);
 card.onfocusout=()=>{if(preview===canvas)endPreview()};
 card.dataset.best=best;card.dataset.plays=plays;
 updateBadge(card,game);
 return card
}

function curatedShelves(){
 const pick=ids=>ids.map(id=>byId[id]).filter(Boolean);
 const dedupe=arr=>{const s=new Set();return arr.filter(g=>g&&!s.has(g.id)&&(s.add(g.id),true))};
 const flagship=dedupe([...pick(['voxel','gridiron','doom','highway','photon','royale','survivor','slope','poker','guitar','jets','tank','brawl','pirate','shadow','bastion','lab','slingshot']),...catalog.filter(g=>g.cat==='Action')]).slice(0,18);
 const newRel=dedupe(pick(additions)).slice(0,24);
 const arcade=catalog.filter(g=>g.cat==='Arcade').slice(0,24);
 const parlor=dedupe([...catalog.filter(g=>g.cat==='Cards'),...pick(['chess','crown','flip','four','fleet','peaks','dice','match','sudoku','pairs'])]).slice(0,24);
 const sports=catalog.filter(g=>g.cat==='Sports').slice(0,24);
 const puzzle=catalog.filter(g=>g.cat==='Puzzle').slice(0,24);
 const simStrat=catalog.filter(g=>g.cat==='Sim'||g.cat==='Strategy').slice(0,24);
 const duo=catalog.filter(g=>couch[g.id]).slice(0,24);
 return [
  ['Flagship 3D & Action',flagship,'Action'],
  ['New Releases',newRel,'New'],
  ['Golden Age Arcade',arcade,'Arcade'],
  ['Card & Board Parlor',parlor,catalog.some(g=>g.cat==='Cards')?'Cards':'Strategy'],
  ['Sports Stadium',sports,'Sports'],
  ['Brain & Logic',puzzle,'Puzzle'],
  ['Sandbox, Strategy & Sim',simStrat,catalog.some(g=>g.cat==='Sim')?'Sim':'Strategy'],
  ['Local 2-Player Arena',duo,'2 Players']
 ].filter(([,items])=>items.length>0);
}

const cardCache=new Map();
let lastRenderedMode='';
function renderLibrary(){
 endPreview(false);
 const grid=$('#games');
 $$('.filter').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===filter));
 const q=search.value.trim().toLowerCase();
 $('#clear').hidden=!search.value;$('.search kbd').hidden=!!search.value;
 $('.spotlight').hidden=!!q||filter!=='All Games';
 const list=(filter==='Recent'?saved.recent.map(id=>byId[id]).filter(Boolean):catalog).filter(game=>{
  if(filter==='Favorites'&&!saved.stars.includes(game.id))return false;
  if(fresh.checked&&(wantsLocal()?saved.duoPlays:saved.plays)[game.id])return false;
  if(filter==='New'&&!additionSet.has(game.id))return false;
  if(!['All Games','Recent','Favorites','New',game.cat].includes(filter)&&!(filter==='2 Players'&&couch[game.id]))return false;
  if(!q)return true;
  const text=(game.id+' '+game.title+' '+game.cat+' '+(game.counterpart||'')+(additionSet.has(game.id)?' new':'')+(revisedSet.has(game.id)?' updated':'')+' '+(aliases[game.id]||'')+(couch[game.id]?' 2p multiplayer two players 2 players':'')).toLowerCase();
  return q.split(/\s+/).every(word=>text.includes(word))
 });
 const scores=wantsLocal()?saved.duo:saved.scores,counts=wantsLocal()?saved.duoPlays:saved.plays;
 const sortValues={record:scores,plays:counts,time:saved.gameTime}[order.value];
 if(order.value==='title')list.sort((a,b)=>a.title.localeCompare(b.title));
 else if(order.value==='medals')list.sort((a,b)=>medalCount(saved.medals[b.id])-medalCount(saved.medals[a.id]));
 else if(sortValues)list.sort((a,b)=>(sortValues[b.id]||0)-(sortValues[a.id]||0));

 const useShelves=shelvesActive();
 grid.classList.toggle('shelves-mode',useShelves);
 grid.classList.toggle('compact',!useShelves&&dense.checked);
 $('#browse').classList.toggle('applied',fresh.checked||order.value!=='curated'||dense.checked||viewMode==='shelves');
 $('#sortCount').textContent='Showing '+list.length+' of '+catalog.length+' games';
 const matchEl=$('#searchMatch');
 if(matchEl){
  matchEl.hidden=!q;
  if(q)matchEl.textContent=list.length+(list.length===1?' match':' matches');
 }

 visibleGames=list;mix.disabled=!list.length;
 $('#resultCount').textContent=list.length+(list.length===1?' game':' games');
 const party=wantsLocal();

 if(useShelves){
  lastRenderedMode='shelves';
  const frag=document.createDocumentFragment();
  const claimedIds=new Set();
  for(const [heading,items,targetFilter] of curatedShelves()){
   const sec=document.createElement('section');sec.className='shelf';
   const head=document.createElement('div');head.className='shelf-head';
   head.innerHTML='<div class="shelf-title-wrap"><h2>'+heading+'</h2><span class="shelf-badge">'+items.length+'</span></div><div class="shelf-nav"><button class="shelf-more" type="button">See all</button><button class="shelf-arrow" data-dir="-1" type="button" aria-label="Scroll '+heading+' left">'+icon('left',16)+'</button><button class="shelf-arrow" data-dir="1" type="button" aria-label="Scroll '+heading+' right">'+icon('right',16)+'</button></div>';
   const track=document.createElement('div');track.className='shelf-track';
   for(const game of items){
    const primary=!claimedIds.has(game.id);
    if(primary)claimedIds.add(game.id);
    track.append(buildCardElement(game,party,primary));
   }
   head.querySelector('.shelf-more').onclick=()=>{filter=targetFilter;fx('click');renderLibrary();window.scrollTo(0,0)};
   head.querySelectorAll('.shelf-arrow').forEach(btn=>{
    btn.onclick=()=>track.scrollBy({left:+btn.dataset.dir*Math.max(300,track.clientWidth*.78),behavior:'smooth'})
   });
   sec.append(head,track);frag.append(sec);
  }
  grid.replaceChildren(frag);
 }else{
  const modeSwitched=lastRenderedMode!=='grid';
  lastRenderedMode='grid';
  const reordered=modeSwitched||grid.children.length!==list.length||list.some((game,i)=>grid.children[i]?.id!=='card-'+game.id);
  const batch=reordered?document.createDocumentFragment():null;
  for(const game of list){
   const {id}=game,plays=(party?saved.duoPlays:saved.plays)[id]||0,best=(party?saved.duo:saved.scores)[id]||0;
   const record=icon('trophy',14)+(best?best.toLocaleString():'<span class="best-none">—</span>');
   const cached=cardCache.get(id);
   if(cached){
    if(cached.dataset.best!==String(best)){
     cached.querySelector('.record').innerHTML=record;
     cached.dataset.best=best
    }
    if(cached.dataset.plays!==String(plays)){
     const ps=cached.querySelector('.plays-stat');
     if(ps)ps.textContent=plays?plays+(plays===1?' play':' plays'):'';
     cached.dataset.plays=plays
    }
    if(cached.lastElementChild.getAttribute('aria-pressed')!==String(saved.stars.includes(id)))starProps(cached.lastElementChild,game);
    updateBadge(cached,game);batch?.append(cached);continue
   }
   const card=buildCardElement(game,party,true);
   cardCache.set(id,card);batch.append(card)
  }
  if(batch)grid.replaceChildren(batch);
 }
 $('#empty').hidden=list.length!==0;
 const empty=fresh.checked?['No unplayed games here','Reset your filters to see the whole library.']:q?['No games found','Try a different title, genre, or classic name.']:filter==='Favorites'?['No favorites yet','Select the star on a game to save it here.']:['No recent games','Start a game and it will appear here.'];
 $('#empty h2').textContent=empty[0];$('#empty p').textContent=empty[1];
 today();userDisplay();resumeTray();
 paintHub()
}
function paintHub(){
 if(active||cloaked)return;
 if(!$('.spotlight').hidden){
  const banner=$('#banner'),size=[banner.clientWidth,banner.clientHeight,devicePixelRatio,featured].join('/');
  if(banner.dataset.size!==size){illustrate(banner,feature[featured],true);banner.dataset.size=size}
 }
 const covers=$$('.cover canvas');
 if(!covers.length)return;
 const nextStamp=[innerWidth,devicePixelRatio,dense.checked?1:0,shelvesActive()?'s':'g'].join('/');
 coverStamp=nextStamp;
 const vh=innerHeight,vw=innerWidth;
 for(const c of covers){
  if(coverObserver&&!observedCovers.has(c)){
   observedCovers.add(c);coverObserver.observe(c)
  }
  if(c.dataset.size!==coverStamp){
   if(!coverObserver){queueCover(c);continue}
   const r=c.getBoundingClientRect();
   if(r.width>0&&r.height>0&&r.bottom>=-350&&r.top<=vh+350&&r.right>=-250&&r.left<=vw+250)queueCover(c)
  }
 }
}
function resetFilter(){order.value='curated';fresh.checked=false;hideExplore();filter='All Games';search.value='';renderLibrary();$('.categories').scrollLeft=0;window.scrollTo(0,0)}
search.oninput=()=>{hideExplore();renderLibrary();window.scrollTo(0,0)};
$('#home').onclick=$('#empty button').onclick=resetFilter;
$('#clear').onclick=()=>{search.value='';renderLibrary();search.focus()};
let toastTimeout;
function toast(text){
 clearTimeout(toastTimeout);$('#toast').textContent=text;$('#toast').hidden=false;
 toastTimeout=setTimeout(()=>$('#toast').hidden=true,3500)
}
const favicon=$('#favicon').getAttribute('href'),appTitle=document.title;
function setIdentity(){
 const title=cloaked?'World History Study Guide':appTitle;
 const href=cloaked?'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Crect width="25" x="3" height="32" rx="3" fill="%234285ed"/%3E%3Cpath stroke="white" stroke-width="2" d="M9 12H22M9 17H22M9 22H18"/%3E%3C/svg%3E':favicon;
 document.title=title;$('#favicon').href=href;
 if(parent!==window)try{
  if(parent.location.href==='about:blank'){
   parent.document.title=title;
   const f=parent.document.querySelector('link[rel=icon]');if(f)f.href=href
  }
 }catch{}
}
$('#launch').onclick=()=>{
 const w=window.open('about:blank','_blank');
 if(!w){toast('Allow pop-ups to open the arcade in a blank tab.');return}
 const d=w.document;d.title=appTitle;
 const link=d.createElement('link');link.rel='icon';link.href=favicon;d.head.append(link);
 const frame=d.createElement('iframe');frame.allowFullscreen=true;frame.title=appTitle;
 frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:none;background:#06090f';
 frame.srcdoc=sourceHTML;
 d.body.append(frame);frame.focus();w.opener=null
};

// One-device, pass-and-play events. Only the top score of a timed turn counts.
// Every participant gets the same initial game seed and the same default mode.
const cupMenu=$('#cupMenu'),cupLaunch=$('#cupLaunch');
function resolveCup(preferred,fallback){
 const out=[];
 for(const id of [...preferred,...fallback]){
  if(Object.hasOwn(byId,id)&&!out.includes(id))out.push(id);
  if(out.length===3)break
 }
 return out
}
const cupSets={
 'Quick play':resolveCup(['slope','penalty','aero'],['sprint','snake','prism']),
 'Stadium':resolveCup(['gridiron','dunk','strikers'],['hoops','bat','volley']),
 'Speedway':resolveCup(['highway','bike','driftway'],['race','turbo','jets']),
 'Brain teasers':resolveCup(['links','merge','orchard'],['blocks','gems','sudoku']),
 'Outer space':resolveCup(['drift','nova','photon'],['invaders','stars','orbit']),
 'Action arena':resolveCup(['doom','survivor','royale'],['brawl','tank','bastion']),
 'Retro classics':resolveCup(['invaders','frogger','kong'],['centipede','lantern','stack','pinball']),
 'Card & parlor':resolveCup(['poker','blackjack','klondike'],['yahtzee','peaks','dice','match']),
 'Rhythm & reflex':resolveCup(['guitar','pulse','skater'],['joust','ronin','sprint','tether']),
 'Tactical command':resolveCup(['chess','legion','keep'],['fleet','four','artillery'])
};
const cupColors=['#38bdf8','#f5b841','#34d399','#fb7185'];
let cup=null;
const cupPilot=p=>[0,4,3,1][p];
const playerName=p=>'Player '+(p+1);
function cupBadge(p){
 return '<span class="cupPlayer" style="--team:'+cupColors[p]+'">'+pilot(cupPilot(p),32)+playerName(p)+'</span>'
}
function cupSetup(group='Quick play',people=2,seconds=60){
 const field=$('#cupContent');
 const select=(id,items,chosen)=>'<select id="'+id+'">'+items.map(([n,t])=>'<option value="'+n+'"'+(n===chosen?' selected':'')+'>'+t+'</option>').join('')+'</select>';
 field.innerHTML='<p>Pass one device between turns. Play three games and earn 2 points for each rival you beat in a round, or 1 for a tie.</p>'+
  '<div class="cupFields"><label>Players'+select('cupPeople',[2,3,4].map(p=>[p,p+' players']),people)+'</label><label>Time per turn'+select('cupSeconds',[[30,'30 sec'],[60,'1 min'],[120,'2 min'],[180,'3 min']],seconds)+'</label></div>'+
  '<div class="cupFields"><label>Lineup'+select('cupSet',[...Object.keys(cupSets),'Custom'].map(n=>[n,n]),group)+'</label><button class="secondary" id="cupRoll">'+icon('shuffle',15)+'Shuffle</button></div><div id="cupList"></div>'+
  '<p class="cupNote">Retry until time runs out. Your best run counts. Cup scores stay separate from solo records and medals.</p><button id="cupStart" class="primary">'+icon('play',16)+'Start cup</button>';
 const pool=[...catalog].sort((a,b)=>a.title.localeCompare(b.title)).map(g=>[g.id,g.title]);
 function picks(){return $$('#cupList select').map(s=>s.value)}
 function lineup(ids){
  $('#cupList').innerHTML=ids.map((id,i)=>'<label><canvas aria-hidden="true"></canvas><span>Round '+(i+1)+select('match'+i,pool,id)+'</span></label>').join('');
  const render=(id,i)=>illustrate($$('#cupList canvas')[i],id);
  ids.forEach(render);
  $$('#cupList select').forEach((item,i)=>{
   item.onchange=()=>{
    const others=picks();
    for(let j=0;j<3;j++)if(j!==i&&others[j]===item.value){
     $('#match'+j).value=ids[i];render(ids[i],j)
    }
    ids=picks();render(item.value,i);$('#cupSet').value='Custom'
   }
  })
 }
 lineup(group==='Custom'?cup.ids:cupSets[group]||cupSets['Quick play']);
 $('#cupRoll').onclick=()=>{
  const copy=catalog.slice();
  lineup(Array.from({length:3},()=>copy.splice(Math.floor(Math.random()*copy.length),1)[0].id));
  $('#cupSet').value='Custom';fx('click')
 };
 $('#cupSet').onchange=e=>{if(cupSets[e.target.value])lineup(cupSets[e.target.value])};
 $('#cupStart').onclick=()=>{
  const count=+$('#cupPeople').value;
  cup={ids:picks(),people:count,seconds:+$('#cupSeconds').value,round:0,index:0,
   seeds:Array.from({length:3},()=>1+Math.floor(Math.random()*4294967294)),
   points:Array(count).fill(0),scores:[[],[],[]]};
  startTurn()
 }
}
function standings(){
 const {people,ids,scores,points,round,index,seconds}=cup;
 const done=round===ids.length;
 const players=points.map((_,p)=>p).sort((a,b)=>points[b]-points[a]);
 const leaders=players.filter(p=>points[p]===points[players[0]]);
 const current=(index+round)%people;
 const board=players.map(p=>'<div>'+cupBadge(p)+scores.map(turns=>'<span>'+ (turns[p]?.toLocaleString()??'–')+'</span>').join('')+'<strong>'+points[p]+'</strong></div>').join('');
 const title=done?(leaders.length===1?playerName(leaders[0])+' wins!':'Shared victory!'):'Pass to '+playerName(current);
 $('#cupContent').innerHTML='<div class="cupHeadline">'+icon(done?'trophy':'users',23)+title+'</div>'+
  '<div class="cupSheet"><div><span>Player</span><span>R1</span><span>R2</span><span>R3</span><span>PTS</span></div>'+board+'</div>'+
  '<ol class="cupLineup">'+ids.map((id,i)=>'<li'+(i===round?' class="nextEvent"':'')+'>'+byId[id].title+(i<round?icon('check',15):'')+'</li>').join('')+'</ol>'+
  (done?'<p>All three rounds complete. Each win over a rival earns 2 points and each tie earns 1.</p><button id="cupRematch" class="primary">'+icon('restart',16)+'Rematch</button>':
    '<p>Round '+(round+1)+' of 3 · '+seconds+' seconds · '+byId[ids[round]].title+'</p><button id="cupNext" class="primary">'+icon('play',16)+'Ready for '+playerName(current)+'</button>')+
  '<button id="cupEnd">'+(done?'New cup':'End cup')+'</button>';
 if(done){
  $('#cupRematch').onclick=()=>{cupSetup('Custom',people,seconds);$('#cupStart').click()}
 }else $('#cupNext').onclick=startTurn;
 $('#cupEnd').onclick=()=>{
  if(!done&&$('#cupEnd').textContent==='End cup'){$('#cupEnd').textContent='Confirm end cup';return}
  cup=null;cupLaunch.classList.remove('live');cupSetup()
 }
}
function showCup(){
 if(cloaked||active||cupMenu.open)return;
 hideExplore();endPreview();cupMenu.showModal();
 if(cup)standings();else cupSetup();
 cupMenu.scrollTop=0;fx('click')
}
function startTurn(){
 const {people,round,index,seconds,ids,seeds}=cup;
 cupTurn={p:(round+index)%people,ticks:seconds*120,top:0,started:false,seed:seeds[round],rng:seeds[round]};
 cupMenu.close();cupLaunch.classList.add('live');
 theater.classList.add('cupPlay');
 $('#best').previousElementSibling.textContent='TIME';
 openGame(byId[ids[round]],'solo')
}
function bankTurn(){
 const {started,p,top}=cupTurn;
 cupTurn=null;
 theater.classList.remove('cupPlay');
 $('#best').previousElementSibling.textContent='BEST';
 $('#back').innerHTML=icon('back',18)+'Back to Hub';
 $('#back').setAttribute('aria-label','Back to Hub');$('#back').title='Back to Hub';
 if(!started)return;
 const scores=cup.scores[cup.round];
 scores[p]=top;
 if(++cup.index<cup.people)return;
 scores.forEach((n,i)=>{
  for(let j=0;j<cup.people;j++)if(j!==i)cup.points[i]+=1+Math.sign(n-scores[j])
 });
 cup.index=0;cup.round++;
 if(cup.round===3)fx('medal')
}
function turnClock(){
 const time=Math.ceil(cupTurn.ticks/120);
 $('#best').value=Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
 $('#best').classList.toggle('urgent',time<=10)
}
function cupOverlay(){
 const {p,ticks,top}=cupTurn;
 const type=$('#playType');
 type.className='mode-label';type.style.color=cupColors[p];
 type.innerHTML=icon('trophy',16)+playerName(p)+' · Round '+(1+cup.round);
 $('#nextGame').hidden=$('#restoreRound').hidden=$('#options').hidden=true;
 if(!ticks){
  $('#message').textContent='Time’s up';
  $('#begin').innerHTML=icon('right',16)+'Standings'
 }else if(state==='over')$('#begin').innerHTML=icon('restart',16)+'Try again';
 if(state!=='ready')$('#detail').textContent='Best this turn · '+top.toLocaleString()+(ticks?' · '+Math.ceil(ticks/120)+'s left':'');
 turnClock()
}
cupLaunch.onclick=showCup;
$('#cupClose').onclick=()=>cupMenu.close();
cupMenu.onclick=e=>{
 if(e.target!==cupMenu)return;
 const box=cupMenu.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)cupMenu.close()
};

// Training runs have their own seeded layout and never touch saved records.
// Replay input at simulation ticks, independent of rendering and playback rate.
let rebuilding=null;
const paces=[.5,.75,1,1.25,1.5];
const trainBtn=$('#train'),speedBtn=$('#pace');
function changePace(){
 speedBtn.innerHTML='<span>PACE</span><strong>'+paces[practice.pace]+'×</strong>';
 speedBtn.title='Change practice speed · '+paces[practice.pace]*100+'%'
}
speedBtn.onclick=()=>{
 if(!practice)return;
 practice.pace=(practice.pace+1)%paces.length;changePace();
 (state==='running'?screenEl:$('#begin')).focus({preventScroll:true});fx('click')
};
function trainingSession(api){
 const tape=practice;
 tape.api=api;tape.steps=0;tape.log=[];tape.held=null;tape.rng=tape.seed;tape.valid=true;
 function remember(action,args){
  if(!tape.valid)return;
  if(tape.log.length>=80000){
   tape.valid=false;tape.log=[];return
  }
  tape.log.push([tape.steps,action,args])
 }
 function captureKeys(){
  if(tape.held){
   let n=keys.size;
   for(const key of gamepadKeys)if(!keys.has(key))n++;
   let same=tape.held.size===n;
   for(const key of keys)if(!tape.held.has(key))same=false;
   for(const key of gamepadKeys)if(!tape.held.has(key))same=false;
   if(same)return
  }
  tape.held=new Set([...keys,...gamepadKeys]);
  remember('held',Array.from(tape.held))
 }
 tape.live=active.create(api);
 const wrapped={
  draw(){tape.live.draw()},
  update(dt){
   captureKeys();tape.live.update(dt);tape.steps++
  }
 };
 for(const method of ['key','pointer','touch','cancel']){
  if(!tape.live[method])continue;
  wrapped[method]=(...args)=>{
   captureKeys();remember(method,args);tape.live[method](...args)
  }
 }
 return wrapped
}
function practiceOverlay(){
 trainBtn.hidden=true;
 if(practice){
  $('#playType').innerHTML=icon('timer',16)+'Practice · '+paces[practice.pace]+'×';
  $('#playType').className='mode-label';
  $('#nextGame').hidden=$('#restoreRound').hidden=$('#options').hidden=true;
  trainBtn.hidden=!practice.steps||!practice.valid;
  trainBtn.innerHTML=icon('recent',16)+'Rewind';
  trainBtn.title='Go back up to 5 seconds';
  if(state==='paused'){
   const hint=!practice.valid?'Retry to enable rewind again.':!practice.steps?'Use Pace to change speed.':'Change pace or rewind up to 5 seconds.';
   $('#detail').textContent=hint+' Practice leaves records and medals unchanged.'
  }
  if(state==='over')$('#begin').innerHTML=icon('restart',16)+'Retry'
 }else if(!cupTurn&&state==='ready'&&!localMatch()&&
          !(mode===1&&['gridiron','voxel'].includes(active.id))){
  trainBtn.hidden=!$('#restoreRound').hidden;
  trainBtn.innerHTML=icon('timer',16)+'Practice';
  trainBtn.title='Practice this layout at your own pace. Pause to rewind. No records or medals.'
 }
}
function changeTraining(on){
 rebuilding=null;trainBtn.disabled=false;
 practice=on?{seed:1+Math.floor(Math.random()*4294967294),pace:1}:null;
 theater.classList.toggle('training',on);
 speedBtn.hidden=!on;$('#best').parentNode.hidden=on;
 const label=on?'End practice':'Back to Hub';
 $('#back').innerHTML=icon('back',18)+label;
 $('#back').setAttribute('aria-label',label);$('#back').title=label;
 if(on)changePace()
}
function rewind(){
 const tape=practice;
 if(rebuilding||!tape?.valid||!tape.steps)return;
 const target=Math.max(0,tape.steps-600),job={};
 let stepAt=0,readAt=0,points=0,held=new Set(),replaying=true,ended=false;
 const api=tape.api,sim=Object.create(api);
 sim.down=k=>replaying?held.has(k):api.down(k);
 for(const method of ['score','fx','note','chord','popup','burst','shake','hitstop','flash','ring','over']){
  sim[method]=(...args)=>{
   if(!replaying)return api[method](...args);
   if(method==='score')points=Math.max(0,Math.round(args[0]));
   if(method==='over')ended=true
  }
 }
 // Keep the current session intact until the restored one is ready.
 const before=tape.rng;
 tape.rng=tape.seed;
 const replacement=active.create(sim);
 let rng=tape.rng;tape.rng=before;
 rebuilding=job;trainBtn.disabled=true;
 const advance=()=>{
  if(rebuilding!==job||practice!==tape||!active)return;
  const deadline=performance.now()+10;
  tape.rng=rng;
  while(stepAt<target&&!ended){
   while(readAt<tape.log.length&&tape.log[readAt][0]===stepAt){
    const [,action,args]=tape.log[readAt++];
    if(action==='held')held=new Set(args);else replacement[action](...args)
   }
   replacement.update(step);stepAt++;
   if((stepAt&31)===0&&performance.now()>deadline)break
  }
  if(!ended&&stepAt<target){
   rng=tape.rng;tape.rng=before;
   trainBtn.textContent=Math.floor(stepAt*100/target)+'%';
   requestAnimationFrame(advance);return
  }
  trainBtn.disabled=false;rebuilding=null;
  if(ended){
   tape.rng=before;tape.valid=false;trainBtn.hidden=true;
   $('#detail').textContent='Couldn’t restore this moment. Retry to start a fresh practice run.';return
  }
  replaying=false;
  tape.log.length=readAt;tape.held=null;tape.steps=stepAt;tape.live=replacement;
  session.cancel?.();
  particles=[];labels=[];rings=[];flashState=null;hitstopTime=0;shake=0;score=points;$('#score').value=score.toLocaleString();
  state='paused';draw();overlay('Rewound','', 'Resume');
  if(!cloaked&&!manual.open)$('#begin').focus({preventScroll:true})
 };
 advance()
}
trainBtn.onclick=()=>{
 if(!active||cloaked||cupTurn||localMatch()||trainBtn.hidden)return;
 if(practice){rewind();return}
 if(state!=='ready')return;
 changeTraining(true);begin(true)
};

// One fixed-step simulation and one set of input handlers for the entire arcade.
const portrait=window.matchMedia('(max-width:690px) and (orientation:portrait)');
const step=1/120,keys=new Set();
// Let portrait-locked phones use their long edge. Input stays in logical field coordinates.
const turn=$('#turn');
function turnGame(rotate){
 theater.classList.toggle('sideways',rotate);
 turn.setAttribute('aria-pressed',rotate);
 turn.setAttribute('aria-label',rotate?'Return to portrait':'Play sideways');
 turn.querySelector('span').textContent=rotate?'Turn back':'Play sideways'
}
function sideways(){
 return portrait.matches&&theater.classList.contains('sideways')
}
turn.onclick=()=>{
 if(!active||cloaked)return;
 release();turnGame(!sideways());resizeGame();screenEl.focus({preventScroll:true})
};
portrait.addEventListener('change',()=>{if(!portrait.matches)turnGame(false)});

const boardGames=new Set(['wordcode','blocks','match','merge','chess','stack','crown','flip','four','fleet','haven','pinball','links',...logic50.map(game=>game[0])]);
for(const [id,def] of allDefsById){
 if(def.boardGame===true)boardGames.add(id);
 else if(def.boardGame===false)boardGames.delete(id);
}
function mobileControls(){
 const id=active.id,board=boardGames.has(id)||(id==='sweep'&&mode<2);
 $('#stage').classList.toggle('board',board);
 if(board)turnGame(false);
 turn.hidden=board;
 const pad=$('#pad');pad.replaceChildren();
 const buttons={
  stack:[['Hold','KeyC'],['↶','KeyZ'],['↷','KeyX'],['Surge','KeyV'],['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight'],['Drop','Space']],
  merge:[['←','ArrowLeft'],['↑','ArrowUp'],['↓','ArrowDown'],['→','ArrowRight'],['Undo','KeyZ']]
 };
 for(const [label,k] of buttons[id]||[]){
  const b=document.createElement('button');b.textContent=label;pad.append(b);
  b.onpointerdown=e=>{
   if(state!=='running')return;
   e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);session.key(k)
  };
  b.onlostpointercapture=()=>keys.delete(k);
  b.onclick=e=>{if(e.detail===0&&state==='running')session.key(k)}
 }
}
// Keep only stopped simulations, without timers or input state. Reloading clears these slots.
const waiting=new Map();
const slotKey=()=>active.id+'-'+mode;
function suspendRound(){
 if(state!=='running'&&state!=='paused')return;
 const key=slotKey();
 waiting.delete(key);
 waiting.set(key,{game:active,mode,runMedals,score,entryRecord,entryModeBest,session,playSeconds});
 if(waiting.size>3)waiting.delete(waiting.keys().next().value)
}
function resumeRound(key){
 const round=waiting.get(key);if(!round||cloaked)return;
 if(!active)openGame(round.game,'solo');
 if(active!==round.game||state!=='ready')return;
 release();waiting.delete(key);
 mode=round.mode;session=round.session;runMedals=round.runMedals;entryRecord=round.entryRecord;entryModeBest=round.entryModeBest;playSeconds=round.playSeconds;
 particles=[];labels=[];rings=[];flashState=null;hitstopTime=0;shake=0;score=round.score;
 $('#score').value=score.toLocaleString();$('#best').value=currentRecord().toLocaleString();
 mobileControls();renderGuide();updateStageMedals();state='paused';
 saved.recent=[active.id,...saved.recent.filter(id=>id!==active.id)];
 save();resizeGame();begin()
}
function resumeTray(){
 const row=$('#rounds');
 row.hidden=waiting.size===0||$('.spotlight').hidden;
 if(row.hidden)return;
 row.innerHTML='<span class="slots-title" title="The last three games stay paused until this tab reloads.">'+icon('recent',16)+' Quick resume</span>';
 for(const [key,r] of [...waiting].reverse()){
  const entry=document.createElement('span');entry.className='slot';
  const caption=r.game.title+(r.game.modes?' · '+r.game.modes[r.mode]:'');
  entry.innerHTML='<button class="carry">'+icon('play',12)+'<span>'+caption+'</span></button><button class="quit">'+icon('x',14)+'</button>';
  const go=entry.firstElementChild,forget=entry.lastElementChild;
  go.title='Resume '+caption+' · Score '+r.score.toLocaleString()+' · This tab only';
  go.setAttribute('aria-label',go.title);go.onclick=()=>resumeRound(key);
  forget.title='Dismiss '+caption;forget.setAttribute('aria-label',forget.title);
  forget.onclick=()=>{waiting.delete(key);resumeTray();fx('click')};
  row.append(entry)
 }
}
$('#restoreRound').onclick=()=>resumeRound(slotKey());

const touches=new Set();
let entryRecord=0,entryModeBest=0,playSeconds=0;
let pointer=null,anim=0,last=0,acc=0,meter=0,frames=0,shake=0,hitstopTime=0,flashState=null,rings=[],particles=[],labels=[],saveAt=0,hubScroll=0,previousFocus=null;
function release(){
 keys.clear();gamepadKeys.clear();resetAim();
 if(touches.size){
  session?.cancel?.();
  for(const id of touches)if(screenEl.hasPointerCapture(id))screenEl.releasePointerCapture(id);
  touches.clear()
 }
 if(pointer){
  const {id,x,y,b}=pointer;pointer=null;
  if(screenEl.hasPointerCapture(id))screenEl.releasePointerCapture(id);
  if(session&&state==='running'){if(session.cancel)session.cancel();else session.pointer?.('up',x,y,b)}
 }
}
function resizeGame(){
 if(!active||cloaked)return;
 const r=screenEl.getBoundingClientRect();
 const scale=clamp((sideways()?r.height:r.width)*devicePixelRatio/960,1,3);
 screenEl.width=Math.round(960*scale);screenEl.height=Math.round(540*scale);
 ctx.setTransform(screenEl.width/960,0,0,screenEl.height/540,0,0);draw()
}
function setScore(n){
 const next=Math.max(0,Math.round(n));
 if(score===next)return;
 score=next;$('#score').value=score.toLocaleString();
 if(practice)return;
 if(cupTurn){cupTurn.top=Math.max(cupTurn.top,score);return}
 if(!localMatch()&&active.id===goal()[0]&&score>saved.daily.best){
  saved.daily.best=score;
  if(!(saved.daily.paid&2)&&score>=goal()[1])grant()
 }
 if(active.modes){
  const highs=saved.modeScores[active.id]??=[];
  if(score>(highs[mode]||0)){highs[mode]=score;changed=true}
 }
 if(score>currentRecord()){
  const records=localMatch()?saved.duo:saved.scores;
  records[active.id]=score;$('#best').value=score.toLocaleString();changed=true
 }
}
// Each bit represents an independent solo feat. Keep the XP derived so earning
// the same medal twice or importing a backup never adds duplicate rewards.
const ranks=['Bronze','Silver','Gold'];
const rankXP=[10,20,30];
const medalCount=mask=>[0,1,1,2,1,2,2,3][mask||0];
function medalTotals(){
 const totals=[0,0,0];
 for(const mask of Object.values(saved.medals)){
  for(let i=0;i<3;i++)if(mask&(1<<i))totals[i]++
 }
 return totals
}
function medalXP(){
 const [b,s,g]=medalTotals();
 return b*rankXP[0]+s*rankXP[1]+g*rankXP[2]
}
function insignia(i,won){
 const [color,light,edge]=[
  ['#df8757','#ffd7ab','#773529'],['#9aadc7','#f5fbff','#3f5071'],['#ffbf2e','#fff5aa','#a45718']
 ][i];
 return '<svg class="insignia tier-'+i+(won?' won':'')+'" viewBox="0 0 32 36" aria-hidden="true">'+
  '<path fill="'+(won?'#3665bb':'#30364a')+'" d="M3 1h10l10 16H13z"/><path fill="'+(won?'#78daff':'#455065')+'" d="M29 1H19L9 17h10z"/>'+
  '<circle cx="16" cy="22" r="13" fill="'+(won?edge:'#566075')+'"/><circle cx="16" cy="21" r="12" fill="'+(won?color:'#252838')+'"/>'+
  '<path fill="'+(won?light:'#7a859b')+'" d="M4 21a12 12 0 0 1 24 0 12.2 12.2 0 0 0-24 0Z"/>'+
  '<circle cx="16" cy="21" r="9" fill="none" stroke="'+(won?edge:'#48536c')+'" opacity=".75"/>'+
  '<path fill="'+(won?light:'#687186')+'" d="m16 13.5 2.3 4.8 5.2.7-3.8 3.7.9 5.1-4.6-2.4-4.6 2.4.9-5.1L8.5 19l5.2-.7z"/></svg>'
}
function medalIcons(mask){
 return ranks.map((_,i)=>insignia(i,mask&(1<<i))).join('')
}
function goalList(id){
 const mask=saved.medals[id]||0,goals=mastery[id];
 if(!goals)return '';
 return '<ol class="feats">'+ranks.map((rank,i)=>{
  const won=mask&(1<<i);
  return '<li class="'+(won?'earned':'')+'">'+insignia(i,true)+'<div><strong>'+rank+'</strong><span>'+goals[i+1]+'</span></div><b>'+(won?icon('check',17)+' Earned':'+'+rankXP[i]+' XP')+'</b></li>'
 }).join('')+'</ol>'
}
function updateStageMedals(){
 const sm=$('#stageMedals');
 if(!sm||!active)return;
 const hide=!!(cupTurn||practice)||localMatch()||!mastery[active.id];
 sm.hidden=hide;
 if(hide)return;
 const mask=saved.medals[active.id]||0;
 sm.innerHTML=medalIcons(mask);
 sm.title='Solo medals · '+medalCount(mask)+' of 3';
}
let runMedals=0;
function awardMedal(i){
 if(practice||cupTurn||state!=='running'||localMatch()||!Number.isInteger(i)||i<0||i>2)return;
 const id=active.id,bit=1<<i;
 if(saved.medals[id]&bit)return;
 saved.medals[id]=(saved.medals[id]||0)|bit;
 runMedals|=bit;
 save();fx('medal');updateStageMedals();
 const notice=$('#medalNotice');
 const desc=mastery[id]?.[i+1]||'Solo medal unlocked';
 notice.innerHTML=insignia(i,true)+'<div><b>'+ranks[i]+' earned · +'+rankXP[i]+' XP</b><span>'+desc+'</span></div>';
 notice.hidden=false;
 for(const anim of notice.getAnimations())anim.currentTime=0
}
function showFanfare(){
 const btn=$('#viewMedals'),cl=$('#shadeChecklist'),id=active.id,mask=saved.medals[id]||0;
 const hide=!!(cupTurn||practice)||localMatch()||!mastery[id];
 btn.hidden=hide;
 if(cl){
  cl.hidden=hide||state==='paused';
  if(!cl.hidden){
   cl.innerHTML=ranks.map((rank,i)=>{
    const won=!!(mask&(1<<i));
    return '<div class="sc-tier t'+i+(won?' won':'')+'">'+insignia(i,won)+'<div><strong>'+rank+(won?' ✓':'')+'</strong><span>'+mastery[id][i+1]+'</span></div></div>'
   }).join('');
  }
 }
 updateStageMedals();
 if(btn.hidden)return;
 const next=ranks.findIndex((_,i)=>!(mask&1<<i));
 const earned=ranks.filter((_,i)=>runMedals&(1<<i));
 const title=earned.length?earned.join(' + ')+' earned':mask===7?'All medals earned':'Solo medals · '+medalCount(mask)+'/3';
 const text=earned.length===1?mastery[id][ranks.indexOf(earned[0])+1]:next>=0?mastery[id][next+1]:'View your achievements';
 btn.innerHTML='<span>'+medalIcons(mask)+'</span><span><b>'+title+'</b><span>'+text+'</span></span>'+icon('right',16)
}
$('#viewMedals').onclick=()=>{
 showManual();
 $('#howReturn').scrollIntoView({block:'end'})
};
$('#medalNotice').onanimationend=e=>{if(e.animationName==='medalNotice')e.currentTarget.hidden=true};

function buildSession(){
 runMedals=0;
 if(cupTurn)cupTurn.rng=cupTurn.seed;
 $('#medalNotice').hidden=true;
 release();particles=[];labels=[];rings=[];flashState=null;hitstopTime=0;shake=0;score=0;$('#score').value='0';entryModeBest=saved.modeScores[active.id]?.[mode]||0;entryRecord=currentRecord();$('#best').value=entryRecord.toLocaleString();
 mobileControls();updateStageMedals();
 const api={
  get compact(){return portrait.matches&&$('#stage').classList.contains('board')},
  medal:awardMedal,ctx,mode,down:k=>keys.has(k)||gamepadKeys.has(k),score:setScore,fx,
  note:(midi,dur,wave,vol)=>SoundFX.note(midi,dur,wave,vol),
  chord:(midis,dur,wave,vol)=>SoundFX.chord(midis,dur,wave,vol),
  hitstop(sec=0.05){
   if(Number.isFinite(sec)&&sec>0)hitstopTime=Math.max(hitstopTime,Math.min(0.14,sec))
  },
  flash(color='#ffffff',alpha=0.32){
   if(saved.calm||reduced.matches)return;
   const a=clamp(Number(alpha)||0.32,0.02,0.75);
   flashState={color:color||'#ffffff',alpha:a,maxAlpha:a}
  },
  ring(x,y,color='#38bdf8',r=64){
   if(saved.calm||reduced.matches)return;
   if(rings.length>=24)rings.shift();
   const maxR=clamp(Number(r)||64,14,340);
   rings.push({x,y,color:color||'#38bdf8',r:Math.max(6,maxR*0.14),maxR,ttl:0.34,maxTtl:0.34})
  },
  burst(x,y,color,count=12){
   if(saved.calm||reduced.matches)count=Math.min(4,Math.ceil(count*.22));
   for(let i=0;i<count&&particles.length<230;i++){
    const a=Math.PI*(2*Math.random()-1),s=42+198*Math.random();
    particles.push({x,y,color,vx:Math.cos(a)*s,vy:Math.sin(a)*s-38,r:1.4+Math.random()*2.7,ttl:.21+Math.random()*.36})
   }
  },
  popup(x,y,text,color='#fff'){labels.push({x:clamp(x,65,895),y:Math.max(y,54),text,color,ttl:.78})},
  shake(v){if(!saved.calm&&!reduced.matches)shake=Math.max(shake,v)},
  over(title,detail){
   if(state!=='running')return;
   state='over';release();save();fx('over');overlay(title,(detail?detail+' · ':'')+'Score '+score.toLocaleString(),'Play again')
  }
 };
 session=practice?trainingSession(api):active.create(api)
}
function draw(){
 if(!session||cloaked)return;
 ctx.save();
 drawingGame=true;
 if(shake>.1){ctx.fillStyle='#06090f';ctx.fillRect(0,0,960,540);ctx.translate(rand(-shake,shake),rand(-shake,shake))}
 try{session.draw()}finally{drawingGame=false;ctx.restore()}
 ctx.save();
 for(const rg of rings){
  const ratio=rg.ttl/rg.maxTtl;
  ctx.globalAlpha=clamp(ratio*.85,0,1);
  ctx.strokeStyle=rg.color;
  ctx.lineWidth=Math.max(1.5,4.5*ratio);
  ctx.beginPath();ctx.arc(rg.x,rg.y,rg.r,0,Math.PI*2);ctx.stroke()
 }
 for(const p of particles){
  ctx.globalAlpha=Math.min(1,p.ttl*4);ctx.fillStyle=p.color;
  ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)
 }
 ctx.shadowBlur=6;ctx.shadowColor='#000';
 for(const p of labels){
  ctx.globalAlpha=Math.min(1,p.ttl*4);txt(ctx,p.text,p.x,p.y,21,p.color)
 }
 ctx.shadowBlur=0;
 if(flashState){
  ctx.globalAlpha=clamp(flashState.alpha,0,0.75);
  ctx.fillStyle=flashState.color;
  ctx.fillRect(0,0,960,540)
 }
 ctx.restore();drawAim()
}
function tick(dt){
 if(!cupTurn&&!practice)countTime(dt);
 if(hitstopTime>0){
  hitstopTime=Math.max(0,hitstopTime-dt);
 }else{
  session.update(dt);
 }
 if(cupTurn){
  if(--cupTurn.ticks%120===0)turnClock();
  if(cupTurn.ticks===0){
   state='over';release();fx('over');overlay('Time’s up','','Standings')
  }
 }
 shake*=.91;
 for(let i=rings.length-1;i>=0;i--){
  const rg=rings[i];
  if((rg.ttl-=dt)<=0){rings.splice(i,1);continue}
  const p=1-rg.ttl/rg.maxTtl;
  rg.r=rg.maxR*(0.14+0.86*(1-Math.pow(1-p,3)))
 }
 if(flashState){
  flashState.alpha-=dt*Math.max(1.8,flashState.maxAlpha*5.2);
  if(flashState.alpha<=0.005)flashState=null
 }
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=410*dt;
  if((p.ttl-=dt)<=0)particles.splice(i,1)
 }
 for(let i=labels.length-1;i>=0;i--){
  const p=labels[i];p.y-=58*dt;
  if((p.ttl-=dt)<=0)labels.splice(i,1)
 }
}
function countTime(dt){
 saved.gameTime[active.id]=(saved.gameTime[active.id]||0)+dt;
 saved.time+=dt;saved.daily.seconds+=dt;changed=true;playSeconds+=dt;
 if(playSeconds>=1){
  playSeconds-=1;
  if(!saved.daily.played.includes(active.id))saved.daily.played.push(active.id);
  if(!(saved.daily.paid&4))grant()
 }
}
function stopFrame(){
 cancelAnimationFrame(anim);anim=0;last=0;acc=0;meter=0;frames=0
}
function frame(now){
 anim=0;
 if(cloaked||!active||document.hidden||state!=='running')return;
 let delta=last?Math.max(0,(now-last)/1000):0;last=now;
 acc+=Math.min(.1,delta)*(practice?paces[practice.pace]:1);
 while(acc+1e-10>=step&&state==='running'){acc=Math.max(0,acc-step);tick(step)}
 draw();
 meter+=delta;if(delta)frames++;
 if(meter>=.5){$('#fps').value=Math.round(frames/meter);meter=0;frames=0}
 if(changed&&now-saveAt>=3500){save();saveAt=now}
 if(state==='running')anim=requestAnimationFrame(frame)
}
const modeDetails={
 "cruise":[null,"Tow a boat through five docks. Park the pink boat in the bay. Pull forward to straighten the hitch before reversing."],
 "voxel": [
  null,
  "Fly, mine and build freely. This browser saves your island. Use Z or tap Undo to reverse an edit.",
  "Collect six crystals in 100 seconds. Mine tree trunks for planks and hold Bridge to cross gaps."
 ],
 "highway": [
  null,
  "Weave through traffic with three lives. Jump from gold ramps and aim for all 3 rings for free nitro."
 ],
 "royale": [
  null,
  "Outlast 11 other pilots in a fast storm. Get moving early and use rocks to block incoming shots."
 ],
 "photon": [
  "Tag 16 bots in 90 seconds. Dodge red bolts and grab gold for rapid fire.",
  "Stay alive through endless waves. Strafe around corners and watch for gold rapid-fire pickups."
 ],
 "jets": [
  null,
  "Race through 30 tighter rings. The blue tunnels have narrower exits and sharper turns."
 ],
 "chess": [
  "Play White. Aim for checkmate and watch the highlighted reply before you move again.",
  null,
  null
 ]
};
const playTips={
 "abyss": "Sonar costs 18% air. Inside the dotted circle it stuns jellies and opens mines. Each pearl restores 12% air. Surface with two to repair a hit or gain a shield at full health. Ride mint lifts for air and deliver three chests to choose gear.",
 "aero": "Hold after a flap to glide down gently. Fly into a cyan ring to ride its curve. Tap as the plane crosses the lit gate to roll for an extra star. Three stars break a pipe on impact. In Sky Rally, choose the blue shield or the purple clock to slow two gates.",
 "airport": "Select a plane and tap Climb to cross low traffic or storms. High jets burn fuel 1.5× faster and descend at the blue arrow. Fly low over SOS for fuel, then match the runway for 180 extra points.",
 "alpine": "Orange ramps and steep banks launch you. Hold Jump in the air for at least a quarter second to grab and steer harder. Follow the chevrons through both hoops while grabbing to block one wipeout. Release Jump and your turn before touchdown. Blue rails grind automatically. Jump off early to spin.",
 "archery": "Hold Space or drag to focus. Match the mint landing diamond to the white ring showing where the target will be at impact. Aim near a lantern to preview its path instead. Break one to regain your arrow and freeze the target. Release before it thaws.",
 "artillery": "Fire a Shell and press Space again or tap anywhere to dive when the sight turns green. A dive trades power for precision (27 damage). Thread the gold hoop once per duel for 62 damage even on a dive. A Roller travels up to 165 pixels along the ground. Save Burst for a well-lined shot. It splits at the apex and all three shells can hit. Both specials refill each duel.",
 "bastion": "Drive through a gold relay to sweep a live wire across enemies. Reach another within six seconds to lock a stronger fence for seven seconds. Both reflect incoming shots. Dodge red lanes and grab violet cells for triple fire.",
 "bat": "Follow the white marker. Swing for contact in the blue strip to find the gap for 175 extra points and an extra base. Use Power at the gold center for a longer drive. On the throw, press X or tap Slide in green to add a base. Miss and you’re out. Contact or waiting keeps your hit. Slide to rescue a grounder!",
 "beasts": "Guard a Crush to build sparks. Swap freely before a Surge. Ember hits harder, Leaf heals every living ally and Tide cancels the hit. Draft permanent relics after odd duels.",
 "bike": "Hold Space or center, then release on mint. At the ring, hold again to stretch, tilt upside down to invert or stay level. Tuck and match the slope for double trick points. Land two rings to repair a life.",
 "blocks": "Tap the board where the white ring should go. Place a prism in line with a star. Finish its row to blast its column or vice versa. Beams trigger more prisms. Two full lines recharge the prism. Clear every other move to keep your streak.",
 "bowl": "Aim at either gold pocket. The arrow shows where the first pin will fly. Q/E or tap a speed to adjust the bend. Roll, then tap or press Space again in the blue band to send pins flying farther. Bank pins off the lit side rails to clean up splits.",
 "boxer": "Follow the rope combo from left to right. Tap Heavy for speed. When a glove winds up, slip toward the arrow in blue or gold. Getting hit breaks the combo. Once your rival is pinned, hold Heavy and release in gold for a devastating uppercut.",
 "brawl": "Tap down just before a punch lands on the main roof. When PUNCH appears, tap punch for a full counter. Air slams break guards and launch rivals for a follow-up hit. Jump to dodge a shockwave.",
 "cafe": "Try Q to start pancakes. When the left ticket says Start Coffee, press Q again. Press Q on gold to serve everything fresh together. Each extra dish goes to the oldest other order that needs it.",
 "cargo": "In Ice Docks, use one crate to stop another mid-lane. Check the arrows before pushing. A red X marks a spot where a crate can never reach a pad, so undo that push with Z.",
 "chess": "Use Hint to preview a move and a likely reply. Check what Black could take before following the arrow. Undo rewinds both moves in solo play, or just the last move in a local game.",
 "crown": "Select a piece to preview jumps. A red ! warns of an immediate reply and + means another jump. Press X to practice eight endgames or resume your match. Trap or capture every opponent within the turn limit. Use Coach for hints or Undo to rewind both sides.",
 "cruise": "Gold dots track your rear axle. The mint outline predicts your stop. Center the vehicle within 9 pixels and face the arrows squarely for a bullseye. In Tow School, watch the pink dots and use tiny steering taps when reversing.",
 "curling": "The first team starts with a guard and the other with a stone inside the rings. Switch lanes with Z or tap a launch spot. Blue dots predict your path, gold dots show displaced stones. Hold X or the ice to sweep farther and straighten a curl.",
 "dart": "The gold target suggests a route to zero. Hit it without Focus to bank a charge, up to two. Tap Focus or press X before a throw to slow the meter and widen green. T triples, D doubles. Busting cancels your turn. Pro requires a double or red bull finish and forbids leaving 1.",
 "dice": "For Attack + Shield = 7, try 2 on Attack and 5 on Shield. Only the dots count. Flip one selected die per wyrm to its opposite face (1 ↔ 6, 2 ↔ 5, 3 ↔ 4). Assign moves to lock dice before rerolling. Stuns and killing blows prevent all incoming damage.",
 "drift": "Turn until a rock glows mint. Press Z or tap DASH to cut straight through it without leaving fragments. Cut two in one pass to restore a charge. Dash into boss bolts to send them back. Warp with X to escape.",
 "driftway": "Turn just before a gold ring and tap DRIFT. Or hold X or HOOK inside a post’s dashed circle. Swing 90°, then release when the line turns gold. Coast straight through the ring to gain two seconds. Link rings within four seconds and avoid collisions.",
 "dunk": "Tap shoot when the gold warning appears to dodge a steal. Hold away as you tap for a step-back three, or drive forward, jump and shoot again for a windmill. Jump early under the rim to deny a dunk.",
 "escape": "Your satchel uses items automatically. Hints cost 45 bonus points each. Set seals in page order. Match each clock symbol to its star count. Turn mirrors in the safe to send one beam through both stars to the crescent. Work from left to right at the gate because each wheel also turns its right neighbor.",
 "factory": "Drag from the ore mine to lay a whole route, then tap belts with the machines shown in the recipes. Split sends alternating loads straight and clockwise. Tap again to rotate both exits. Ship two matching items to the purple dock before the main orders finish for $4 and 8 extra seconds. Closed branches are skipped. Upgrades carry across orders.",
 "fleet": "Sonar counts intact squares. Dashes mark clear water. Tap Torpedo once for rows, twice for columns, again to cancel. Select a square to launch from that half’s edge. It passes damaged squares and strikes the first intact one. Sink a ship to reload.",
 "flip": "Play on a gold square to claim a permanent shrine. When a line you flip ends at your shrine, it also flips any other lines trapped between it and your stones. A gold rim marks these moves. Each shrine counts as one stone. Coach suggests a move in solo play.",
 "flock": "Grab a pearl and follow the arrow to the green pool. Predators sense the pearl from farther away. Dash through them to keep it safe. The pool protects you and recharges dash. Bring a pearl there to pull in nearby fish and eat purple predators for 5.5 seconds. Each evolution heals a heart and turns small red fins into food. In Endless, survive faster predators after every surge.",
 "flood": "Each gold pearl adds a Dive. Activate Dive and tap a distant tile to flood its island plus the usual edge gain in one turn. Number keys and palette buttons target the outlined island of that color, favoring pearls, then size. In Portals, letters link both shores.",
 "forge": "Release the bellows and the water bath just as the white line reaches the middle of the gold band. After polishing, follow each copper line once from the gold dot for up to 8 extra quality points. Leave dead ends for last. Undo as often as needed or earn an extra gold piece for a clean trace on a sale.",
 "four": "Use Hint for forks and winning pops. Pop shifts the whole column down and can give Gold a line. If both players connect four at once, the mover wins.",
 "gems": "Four in a row makes a ray. Five or a bend makes a nova. A 2×2 square makes a prism. Swap it with a power to copy its blast up to three times. Two prisms clear the board.",
 "goalie": "Blue shows the windup. Cover the gold ring at impact. On a rush, move to the green teammate to pass for 100 points, or wait and save a second shot for 250. Move in the last quarter second for a clutch bonus. Finish a league to recover one life.",
 "gridiron": "Pick a play to take the 30, or press 4 to return. Choose a gap and follow your blockers. Pitch once per run with 1 when #23 is green. On defense, track the gold ring. Dive through a pass as it lands for a pick, or tackle outside the 12 to deny a field goal. On offense, check the colored landing marks before you throw. Cyan means open.",
 "haven": "Connect buildings side to side from the lighthouse to each corner. Early links count. Frost adds 2 food per farm in winter. Sell 10 spare food for gold and build parks beside homes for extra beds.",
 "highway": "Boost to smash through cars. On gold ramps, steer in the air to keep the white dot inside each gold bar. Catch all three rings to land with three seconds of free nitro.",
 "hockey": "Once per face-off, stay still or retreat behind your line to trap a normal shot. Aim up or down with keys or a drag. Push toward center or lift to shoot before the timer runs out. Mint rails turbocharge banks. Two returns or one bank charge a gold strike. Drive forward on gold to fire.",
 "hoops": "Lead the rim using the mint line. Bank off gold for +175. On a near miss, tap or press Space as the rebound enters the ring. In Star Tour, sink both stars for +250 or +400 on a bank.",
 "ink": "Draw a Boost toward the portal. Catch the dotted path on a flat Spring to vault over blades. Rings show which stars you’ll catch. Undo a special ramp to redraw it.",
 "jets": "A blue arch counts as a ring. Fly below 14 m and bank in the direction of its arrows to clear the exit. Skim the river at 2–6 m for extra speed.",
 "keep": "Press Space mid-wave to slow time and aim a Sun Seal. Cast it ahead of a crowned captain to strip armor and silence its speed aura while it stays in the circle. Tap the road or aim with W to post a Warden for three seconds. His shield holds enemies in place. Drop a Sun Seal on him to double his bash damage and widen the blast. Tap the shield or press W again to bash early.",
 "lab": "Aim and press X to throw a lure. Follow orange arrows for 12 seconds or press X again to stun drones in the ring early. Switches refill lures. Hold your beam on a drone to stun it. Green cells restore lamp power.",
 "lantern": "Drop a lure, then walk to lay a violet trap for four seconds. Recall before time runs out to warp back and banish trapped ghosts for nine seconds. Catch two in one recall to heal. Flames pause the trap timer, freeze ghosts, restore a lure and unlock numbered doors.",
 "legion": "Send guards ahead of archers. Hold the gold zone uncontested to move your spawn forward. Tap Rally when your siege engines reach the keep. Both lanes share a 19s cooldown.",
 "lights": "In Plan, tap switches to preview their combined effect. Tap again to remove a move. Apply commits the batch. Reset clears the preview first. A blue dot marks an odd number of presses. In Relay, either A fires both A switches for one move. Crosswire and Relay each have three grids.",
 "links": "Swap two stars in Classic. In Arc Flip, reverse all free stars clockwise between your picks. Drag to preview crossings. For a perfect route, light every ring with the sun and clear all crossings within par.",
 "match": "Your bee lands on the second tile and grows flowers within two steps. Plan that landing near your next pair. During a bloom, gold edges mark blocked fruit worth an extra 150 points.",
 "merge": "Five merges fill Cascade. Tap it or press Space to arm or cancel. Arrows on the meter show which slides chain. Try sliding 8, 4, 2, 2 left to make 16 in three waves. Charge is spent only on a chain. The marked square pays double. In Turntable the center pays double, then spins once. Z rewinds up to 12 moves.",
 "miner": "Fire the glowing cross to harvest gems and freeze lava into blue gems. Hit or drill a blue relay to extend the blast. Drill three gems by hand to reload. Warp twice to sell and return with full power.",
 "nova": "When PARRY lights up, switch weapons just before impact to return shots. Purple snipers lock their aim when the dotted line brightens. Reflect a dart to destroy its shooter. Fan sweeps wide, Lance pierces and Pulse clears the screen.",
 "orbit": "Pink dots lead to a pilot. At the beacon, wait for the swinging aim to turn mint or gold, then launch again. Each delivery earns 250 extra points and restores your shield. A direct gold landing also restores it.",
 "orchard": "Aim the bee at a Cherry to grow a Lime for the first order. Look for a green ring to line up a direct match, or swap with Next.",
 "pairs": "Use Scan row once per deal, then pick a card to preview its row for free. A gold diamond marks a card you’ve seen. In Switch, mismatched cards trade places, so remember where each one lands.",
 "peaks": "Tap Camp, then any exposed card to set it aside without breaking your streak. Arrows show how many cards it uncovers. Tap the stored card to play it when it matches, or use a Wild. Empty Camp to win. Chain four matches to bank a Wild. Twin Peaks lets you see covered ranks.",
 "penalty": "Bend toward the target and line up the dots through the mint ring until it turns gold. Dots include wind. After a save, tap the open side or press left or right when the marker enters green. In Cup, dive when a lane flashes gold. Down dives centrally.",
 "photon": "Aim at a numbered bot and tap ARC to stun up to four linked bots. The first takes double damage. ARC catches nearby bolts for half a second. Land regular hits to recharge faster. Sidestep yellow sniper lines.",
 "pinball": "Tap a flipper to shift lit stars away from an incoming shot. Light all three for 1,000 points, five seconds of ball save and a magnet. When it catches a drain, tap either flipper to fire at that star. Four bumper hits start multiball. Chase the gold ring while both balls stay up.",
 "pipes": "Power either numbered flower to feed its twin, even across a gap. Each orange cap needs a connection. Par counts the shortest turns to the original solution, including reverse turns. In Twin gears, matching letters rotate in opposite directions.",
 "pirate": "Sail past enemies to hold them in a side arc. A broadside hits the whole arc and clears ink. Turn to use the other side while reloading. Sink red guardians, collect their keys and visit blue ports to upgrade. Blast clears nearby ink. Steer clear of the Kraken’s whirlpools.",
 "pixel": "Sweep marks the gaps in all green lines. Red clues conflict with your marks. Hint shows forced marks on a line. In Duet, choose pink or blue before filling. Read runs left to right or top to bottom. A pink 3 and blue 5 fill a whole row.",
 "pool": "Tap Draw to pull the cue ball back after impact or Follow to roll forward. Stun keeps a straight hit short. Violet tracks the cue, mint tracks the color and red warns of a scratch. Spin resets each shot. In Solo the gold pocket moves clockwise after each shot. Sink a color there without scratching for +100 and an extra shot. Bounce the cue off a rail before contact for a kick, or bounce the color for a bank. Both bonuses stack.",
 "prism": "Line up the gold gem with the landing marker to freeze play. Aim with arrows and fire with Space, or swipe sideways and release. The gem shot breaks three adjacent bricks. Bank off a side wall to clear the whole row. Double arrows fire through a column. A star blasts the eight surrounding spaces, so try linking the two. Catch PIERCE to drill through even armored diamonds for five seconds.",
 "pulse": "Tap once at a cyan arrow, then again in the pink ring to flip. Tap at ceiling arrows to dive for double points. Gravity resets at DROP. On Skyrail, ride violet lifts up before jumping at the arrow.",
 "putt": "Tap Chip or press C once per hole to fly over wood and water. Stone walls block chips. The gold cross marks landing, then the ball rolls. Roll through a gem for another chip and sink the hole for +350. Ease off at an orange cup. Matching portals preserve speed and direction.",
 "race": "At speed, hold right on gold stripes to drift. Release right in green for turbo. On touch, aim into the turn, hold still and lift in green. Go early to steer manually or risk slowing down if late. Draft behind rivals and chase cyan pads for extra speed.",
 "rail": "Jump for blue gems worth 125 each. Carry up to five. Green banks them and repairs a heart. Stars double their value up to 500 each and double tunnel gold. A hit spills all gems. Collect six nuggets and swipe down to smash through spikes, scoop gems and cross gaps.",
 "rally": "Serve with Space or a tap. Reach the yellow ring and swing on green. Press ↑ to lob a net rush or ↓ to drop short against deep cover. On touch, swipe up or down, or tap the shot buttons. For a drive, hold a direction with Space or flick sideways on release. Chain gold lanes for pace.",
 "rescue": "Fly into embers to stop them. Tap Foam or press Space over the forest to cover the blue strip for six seconds. Dip into the lake to reload. Return SOS survivors to base to recover a life. Deliver pumps to spray the valley.",
 "river": "Aim for the moving gold ring ahead of a fish. Twitch a stray fly closer, then strike when prompted. During the fight, match the gold arrow with Left or Right, a tap on the arrow or a swipe. Each turn eases tension. Land a gold cast with at least one turn to earn a trophy and recover your fly.",
 "ronin": "On gold, guard High or Low or Strike a thrust. At COUNTER, Strike for a safe hit or press ↑ and copy the arrows, then Strike for a flurry. Late parries earn focus. Spend two on ↓ to heal or save three for an extra cut.",
 "royale": "When a red line appears, dash into the shot to fire it back. Ram a pilot to stun them. Each crate gives 25 shield and instantly resets your dash. Shields cannot stop the storm.",
 "shadow": "Hold Sprint and tap Hook when a kite turns green. Keep linking kites until the last diamond lights up. Tap Slide in midair to slam nearby sentries on landing. Save your second jump to clear wide gaps.",
 "shooter": "White rings show pops and arrows show drops. Clear bolt bubbles to earn beams. Press C or tap Beam, then fire through a row or bank off the walls. Your pearl stays loaded. Clear 15 with ordinary shots for a star blast. Banks charge twice as fast.",
 "skater": "Flip in street frames and off ramps, then land to save each photo. Grind a mint rail and jump from its gold tip to the high rail for a transfer photo. All three earn a life and 1,000 points.",
 "ski": "Steer through a violet ramp, the floating star and the violet landing strip to shield one miss or crash. Repeat for bonus points. Jumps skip slippery ice. Every second gold gate restores a chance or adds 200 at full health. Three unshielded misses or crashes end the run.",
 "skybound": "Follow the dotted trail from ring 1 to 3 for three boosts and a full jet. Turn back toward the islands as you hit 2. Gold platforms launch you higher. Three stars also fill the jet. Fire at the apex or let it catch a fall.",
 "slide": "Match the stripe to the row and the large dot to the column. Tap in line with the gap to shift a whole run. Tap Express and select three tiles. Each moves to the next spot, with the last going to the first. Refill by completing a new row. Guide costs the unaided bonus.",
 "slingshot": "Tap or press Space again in flight to split a stone, lock a bolt horizontally or blast a wider area. Hit a powder keg to collapse the floor beneath it.",
 "slope": "Press Space or tap Vault while the white dot crosses green. Steer through the prism and press again when Slam lights up. Mint stripes predict where moving blocks will cross. Launch and land on gold ramps for a boost. Two rings save a hit or a missed edge.",
 "snake": "Queue two turns to hook around an apple. Circle the cyan diamond and cross the dotted trail behind your tail for 100 points and a shield. Avoid the solid body. Crashing with a shield sheds the tail, reverses you and slows time. Eat two more apples for another diamond. In Garden, take gold flowers for two extra combo levels or blue flowers for six slower seconds. Each new apple replaces the flower and every fourth apple shifts the hedges.",
 "sprint": "Jump on turquoise ground stripes to grind a rail or bounce along a beetle row. Leap again on the gold arrows to catch a sun ring. Get all three in a section for a fiery dash through hazards.",
 "stack": "Rotate even the square to aim the hollow diamond. Line it up with another diamond to fill gaps between them with glass, even under solid blocks. White side lights mark rows ready to clear. Surge erases the top row or the first gold row. In Core Dig, fit the square in the opening gap for two rows worth five seconds each.",
 "stars": "Your momentum curves the dotted path. Press ↓ or tap POST when it turns pink. Each outpost refills 14 fuel and earns 250 points on landing. Batteries give 18 fuel. For precision, land in the middle 40% below 65% of both speed limits. Express tightens the limits and doubles points.",
 "stealth": "Tap the cat to stop. Cloak past guards and grab a blue pass behind one. Visit the optional crown case to shut down security briefly. Active lasers pierce cloaks. Cross on dots before the ring empties.",
 "strikers": "Tap Pass twice to send the passer on a run and play the return. Tap Shoot during the return for a first-time strike. Lob over a defender and tap Shoot to volley. For a curling shot, hold Shoot while dribbling and release on green. Aim up or down to pick a corner.",
 "sudoku": "Select a badge in Binary stars to see which digit pairs fit. Auto filters both partners. Turn on Lock, pick a number, then tap open cells or press Space to stamp. Tap a filled cell to switch digits. Hint explains a move before you apply it.",
 "summit": "Stars and perfect grips on the white line each earn one diamond. Fill both, then hold ↑ or DYNO and release on green to climb two holds and regain grip. A miss costs one diamond and grip. Green pluses restore grip. Leave red holds before they crack.",
 "surf": "Follow the gold ramp lane or hold Space or the bottom strip and line up with violet. Diving through a pearl launches you with sharper steering. Release to refill air. Aim the orange dot at each ring for turbo. Big air has two per jump.",
 "sweep": "After your first reveal, choose Pulse and tap a tile to safely sweep a cross. Tap a number when its flags match to clear the rest. A wrong flag can cost the game. Three successful clears recharge Pulse. Hint cycles proven moves. If none remain, Pulse is free.",
 "tank": "Your sight finds bank shots off steel. Tap fire or the field as a shell turns gold to return the volley. Counters deal two damage and pierce brick. The ring refills in 2.6 seconds. Green kits repair two armor and gold bolts give six seconds of rapid fire.",
 "territory": "Return to cyan to paint a loop. Red marks warn of rivals near your trail. Press X or tap ZIP to cut through rivals’ trails along a gold route of up to 13 steps and stop at home. Claim 60 tiles without zipping to recharge. A pearl refills ZIP immediately and paints extra water. In Riptide, race three faster squid against the clock.",
 "tether": "Release in gold for one star. For two, release in cyan to fly through a lightning gate. Wait until you reach the green rail, then press and hold to lock the second star and grab the next hook.",
 "turbo": "Jump, release, then tap jump again to dash in the direction you face. Hit the ball with the front of your spinning car to fire toward that net and recharge a flip. Land to refill your jets.",
 "vault": "Catch blue wings to store one extra jump. Jump in midair to spend it before catching the next pair. Wings refresh on landing. Jump against a wall to kick away for free. Take the optional crown for 250 points and use the turquoise springs from room 7.",
 "volley": "Tap Set before contact and stay grounded. Catch inside the mint bar to toss, once per crossing. Move to the ring and hold jump when it turns gold. Run forward to spike deep or pull back at contact to drop short.",
 "voxel": "Hold Q or Bridge to cross gaps. Place a Sunblock (5) for a launch pad. Steer while holding Jump, then release to land on the gold map markers. Each wing speeds up your glide and grants two Sunblocks.",
 "word": "Tap the blue clue or press Space to switch words. Before each main solve you get one try at a mini for 80 points and a free hint. Free hints protect heat. In Recast, solve the second word without opening its clue or using a hint for 100 extra points.",
 "wordcode": "Solve in four guesses without clues to boost the next chest’s multiplier. Gold letters belong elsewhere. A gray copy beside a colored one means you found all copies of that letter."
};
// Standard gamepads share the same simulation inputs as keyboard and touch.
// Button order is south, east, west, north, shoulders, triggers.
const gamepadKeys=new Set();
// A cursor lets board and word games keep their own hit testing and drag rules.
const cursorGames=new Set(['sudoku','word','wordcode']);
const reticle={x:480,y:270,button:-1,show:false,at:0};
function resetAim(){
 if(reticle.button>=0){
  reticle.button=-1;
  session?.cancel?.()
 }
 reticle.show=false;reticle.at=0
}
function drawAim(){
 if(!reticle.show||state!=='running')return;
 const {x,y,button}=reticle;
 ctx.save();
 ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);
 ctx.moveTo(x,y-5);ctx.lineTo(x,y-13);ctx.moveTo(x,y+5);ctx.lineTo(x,y+13);
 ctx.moveTo(x-5,y);ctx.lineTo(x-13,y);ctx.moveTo(x+5,y);ctx.lineTo(x+13,y);
 ctx.lineWidth=4;ctx.strokeStyle='#080919';ctx.stroke();
 ctx.lineWidth=2;ctx.strokeStyle=button>=0?'#ffe575':'#ffffff';ctx.stroke();
 ctx.restore()
}
function controllerCursor(pad,old,now){
 if(pointer||touches.size||!session?.pointer){resetAim();return}
 const r=reticle,t=performance.now(),dt=r.at?Math.min(.04,(t-r.at)/1000):1/60;
 r.at=t;
 const on=i=>!!pad.buttons[i]?.pressed;
 const curve=n=>Math.abs(n)>.2?Math.sign(n)*Math.pow((Math.abs(n)-.2)/.8,1.6):0;
 const x=curve(pad.axes[0])+(+on(15)-on(14)),y=curve(pad.axes[1])+(+on(13)-on(12));
 const move=x||y,margin=portrait.matches&&$('#stage').classList.contains('board')?210:0;
 const d=(on(4)?98:440)*dt/Math.max(1,Math.hypot(x,y));
 r.x=clamp(r.x+x*d,margin+1,959-margin);r.y=clamp(r.y+y*d,1,539);
 const button=on(0)?0:on(1)?2:-1;
 if(button!==-1)now.add('click');
 if(move||button!==-1)r.show=true;
 if(r.button!==-1&&button!==r.button){
  const up=r.button;r.button=-1;session.pointer('up',r.x,r.y,up)
 }else if(r.button===-1&&button!==-1&&old&&!old.has('click')&&!old.has(0)){
  r.button=button;session.pointer('down',r.x,r.y,button)
 }else if(move)session.pointer('move',r.x,r.y,r.button)
}

const controllerLayout={
 fleet:['Enter','KeyS','KeyV','KeyT'],
 haven:['Enter','Space','KeyB','KeyS','Digit1','Digit2','Digit3','Digit4'],
 sudoku:['','','KeyL','KeyN','','KeyZ','KeyA','KeyH'],
 word:['','','Space','Backspace','','KeyC','','KeyH'],
 wordcode:['','','Enter','Backspace','','Space','ArrowLeft','ArrowRight'],
 peaks:['Enter','Space','KeyZ','KeyW','KeyC'],
 flip:['Enter','KeyZ','KeyH'],
 chess:['Space','KeyU','KeyH','KeyT','Digit1','Digit2','Digit3','Digit4','KeyN'],
 sweep:['Space','KeyX','KeyH','KeyF','KeyS'],
 crown:['Space','KeyZ','KeyH','KeyX'],
 pixel:['Space','KeyX','KeyZ','KeyF','KeyH','Digit1','Digit2','KeyC'],
 orchard:['Space','KeyX','KeyZ','KeyC'],
 ink:['Space','Enter','KeyZ','KeyC','ShiftLeft','KeyB'],
 gems:['Space'],
 legion:['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Space'],
 stack:['Space','KeyZ','KeyX','KeyC','KeyV','KeyC'],
 beasts:['Space','Digit5','Digit2','Digit3','Digit1','Digit4'],
 airport:['Space','KeyB','KeyA','KeyX','KeyH'],
 merge:['KeyZ','Space'],
 links:['Space','KeyZ','KeyH'],
 cargo:['KeyZ','KeyX'],
 lights:['Space','KeyZ','KeyH','Backspace','KeyC'],
 pairs:['Space','KeyH'],
 pipes:['Space','KeyQ','KeyZ','KeyH'],
 artillery:['Space','Digit2','Digit3','Digit1'],
 keep:['Enter','Space','KeyF','KeyW','Digit1','Digit2','Digit3','Digit4'],
 slide:['KeyZ','KeyH','Space'],
 flood:['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','KeyZ','Space'],
 voxel:['Space','KeyQ','KeyB','ShiftLeft','prev','next','KeyE','KeyF'],
 photon:['Space','KeyX','','','','','','Space'],
 gridiron:['Space','Digit2','Digit1','Digit3','Digit4','Digit2','Digit3','Digit1'],
 slope:['Space'],
 royale:['Space'],
 dunk:['ArrowUp','Space','Space'],
 pulse:['Space'],
 highway:['Space','ArrowDown','','','','','ArrowDown','Space'],
 shadow:['Space','ArrowDown','KeyX','KeyC','','','','ArrowRight'],
 snake:[],
 cafe:['Digit1','Digit2','Digit3','KeyQ','KeyW','KeyE'],
 turbo:['Space'],
 strikers:['Space','KeyX','KeyC'],
 jets:[],
 brawl:['ArrowUp','ArrowDown','Space'],
 aero:['Space'],
 pinball:['Space','','','','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'],
 miner:['Space','KeyX'],
 bike:['Space'],
 penalty:['Space','','','','KeyQ','KeyE'],
 slingshot:['Space','Digit2','Digit1','Digit3'],
 rally:['Space'],
 vault:['Space'],
 surf:['Space'],
 skater:['Space','ArrowDown'],
 boxer:['Space','ArrowDown','KeyX'],
 hoops:['Space'],
 nova:['Space','KeyF'],
 sprint:['Space','ArrowDown'],
 abyss:['Digit1','Digit2','Digit3','Space'],
 curling:['Space','KeyX','KeyZ','','KeyQ','KeyE'],
 putt:['Space','KeyC'],
 drift:['Space','KeyX','Enter','KeyZ','Digit1','Digit2','Digit3','ArrowUp'],
 prism:['Space'],
 tether:['Space'],
 pool:['Space','KeyX','','','ShiftLeft'],
 skybound:['Space'],
 race:['ArrowUp','ArrowDown','','','','','ArrowDown','ArrowUp'],
 rescue:['Space'],
 volley:['ArrowUp'],
 archery:['Space'],
 rail:['Space','KeyX'],
 orbit:['Space'],
 bowl:['Space','','','','KeyQ','KeyE'],
 ronin:['Space'],
 hockey:[],
 lantern:['Space'],
 ski:[],
 bastion:['Digit1','Digit2','Digit3'],
 bat:['Space','KeyX'],
 forge:['Space','Enter','Digit1','Digit2','Digit3','Backspace'],
 lab:['Space','KeyX'],
 shooter:['Space','KeyX','KeyC'],
 match:['Space','KeyU','KeyH','KeyS'],
 driftway:['Space','ArrowDown','KeyX','','','','ArrowDown','ArrowUp'],
 dice:['Enter','Space','KeyA','KeyD','Digit1','Digit2','Digit3','KeyS','KeyF'],
 river:['Space','KeyJ'],
 factory:['Space','KeyQ','KeyU','Digit5','Digit1','Digit2','Digit3','Digit4','Digit6'],
 goalie:[],
 summit:[],
 tank:['Space'],
 blocks:['Space','KeyX','Digit1','Digit2','Digit3','Digit4'],
 territory:['Space','KeyX'],
 dart:['Space','KeyX'],
 stars:['Space','ArrowDown'],
 escape:["Enter","KeyB","KeyH"],
 stealth:["Space"],
 alpine:['Space'],
 cruise:['Enter','KeyC','','','','','ArrowDown','ArrowUp'],
 pirate:['Space','Digit2','Digit1','Digit3'],
 flock:['Space'],
 four:['Space','KeyZ','KeyH','KeyX']
};
const leftUsesLetters=new Set(['voxel','photon','strikers','nova','bastion','pirate']);
const splitControls={
 hockey:[[],[]],tank:[['Space'],['Enter']],
 volley:[['KeyW'],['ArrowUp']],
 turbo:[['KeyW'],['ArrowUp']],
 dunk:[['KeyW','KeyF','KeyF'],['ArrowUp','Enter','Enter']],
 brawl:[['KeyW','KeyS','KeyF'],['ArrowUp','ArrowDown','Enter']]
};
const typingGames=new Set(['wordcode','typing','hangman','word']);
for(const [id,def] of allDefsById){
 if(def.modeDetails)modeDetails[id]=def.modeDetails;
 if(def.playTips)playTips[id]=def.playTips;
 if(def.controller!==undefined)controllerLayout[id]=def.controller;
 else if(newGameIds.has(id)&&!controllerLayout[id])controllerLayout[id]=['Space','KeyX','KeyZ','KeyC'];
 if(def.splitControls)splitControls[id]=def.splitControls;
 if(def.cursorGame===true)cursorGames.add(id);
 else if(def.cursorGame===false)cursorGames.delete(id);
 if(def.leftUsesLetters===true)leftUsesLetters.add(id);
 else if(def.leftUsesLetters===false)leftUsesLetters.delete(id);
 if(def.typingGame===true)typingGames.add(id);
 else if(def.typingGame===false)typingGames.delete(id);
}
const padDirections=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],padLetters=['KeyA','KeyD','KeyW','KeyS'];
let padFrame=0,padSeen=new Map(),padSlot=3,padConnected=false;
function standardPads(){
 try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected&&p.mapping==='standard').slice(0,2)}
 catch{return []}
}
function haltControllers(){
 cancelAnimationFrame(padFrame);padFrame=0;resetAim();
 padSeen.clear();gamepadKeys.clear();padConnected=false
}
function controllerHelp(){
 const body=$('#howPad');
 const id=active.id,duo=localMatch()&&splitControls[id],buttons=duo?.[0]||controllerLayout[id];
 body.hidden=!buttons||!padConnected;
 if(body.hidden)return;
 if(cursorGames.has(id)){
  const shortcuts={
   sudoku:'X locks a digit. Y toggles notes. RB undoes. LT shows candidates and RT gives a hint.',
   word:'X switches puzzles. Y removes a tile. RB opens the clue and RT gives a hint.',
   wordcode:'X submits. Y erases. RB gives a clue. Use LT or RT to move the pearl.'
  };
  body.querySelector('p').textContent='Use the left stick or D-pad to aim. Hold LB for precision. Press A to click or drag. B is right-click. '+(shortcuts[id]?shortcuts[id]+' ':'')+'Start pauses. Select opens help.';
  return
 }
 const names=['A','B','X','Y','LB','RB','LT','RT','L3','R3'];
 const codes={ShiftLeft:'Shift',Space:'Space',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',prev:'Previous block',next:'Next block'};
 const mappings=buttons.flatMap((code,i)=>code?[names[i]+' = '+(codes[code]||code.replace(/^(Key|Digit)/,''))]:[]);
 const sticks=['voxel','photon','bastion'].includes(id)?'Left stick to move, right stick to aim.':'Use the left stick or D-pad.';
 body.querySelector('p').textContent=sticks+' '+(mappings.length?mappings.join('  ·  ')+'. ':'')+'Start pauses. Select opens help.'+(duo?' Each player can use a separate controller.':'')
}
function useControllers(){
 if(padFrame||!active||cloaked||document.hidden||!controllerLayout[active.id]||!standardPads().length)return;
 padConnected=true;
 if(manual.open)controllerHelp();
 padFrame=requestAnimationFrame(pollControllers)
}
function pollControllers(){
 padFrame=0;
 const pads=standardPads();
 if(!pads.length||!active||cloaked||document.hidden){haltControllers();return}
 const id=active.id,duo=localMatch()&&splitControls[id];
 const after=new Set(),fresh=[],wasRunning=state==='running'&&!manual.open;
 let action='';
 pads.forEach((pad,i)=>{
  if(i&&!duo)return;
  const map=duo?.[i]||controllerLayout[id],old=padSeen.get(pad.index),now=new Set();
  const left=duo?(i?padDirections:padLetters):leftUsesLetters.has(id)?padLetters:padDirections;
  const on=j=>pad.buttons[j]?.pressed;
  const press=k=>{
   if(!k)return;
   now.add(k);
   if(old&&!old.has(k))fresh.push(k);
   if(wasRunning)after.add(k)
  };
  const stick=(base,keys,hat)=>{
   const x=pad.axes[base]||0,y=pad.axes[base+1]||0;
   if(x<-.39||hat&&on(14))press(keys[0]);
   if(x>.39||hat&&on(15))press(keys[1]);
   if(y<-.39||hat&&on(12))press(keys[2]);
   if(y>.39||hat&&on(13))press(keys[3])
  };
  if(cursorGames.has(id)&&wasRunning){controllerCursor(pad,old,now)}else stick(0,left,true);
  if(['voxel','photon','bastion'].includes(id))stick(2,padDirections,false);
  // Indexes 8 and 9 belong to Select and Start. Extra actions use stick clicks.
  map.forEach((code,j)=>{if(on(j<8?j:j+2))press(code)});
  for(const k of [0,8,9])if(on(k)){
   now.add(k);
   if(old&&!old.has(k)&&(k!==0||!wasRunning))action=k===9?'start':k===8?'help':'accept'
  }
  padSeen.set(pad.index,now)
 });
 gamepadKeys.clear();
 if(manual.open){
  if(action)hideManual()
 }else if(action==='help')showManual();
 else if(action==='start'||action==='accept')pause();
 else if(wasRunning){
  for(const k of after)gamepadKeys.add(k);
  for(let k of new Set(fresh)){
   if(state!=='running')break;
   if(k==='prev'||k==='next'){
    padSlot=1+(padSlot+(k==='prev'?4:6))%6;k='Digit'+padSlot
   }
   session.key?.(k)
  }
 }else if(!cupTurn&&state==='ready'&&active.modes){
  const d=fresh.some(k=>k==='ArrowRight'||k==='KeyD')?1:fresh.some(k=>k==='ArrowLeft'||k==='KeyA')?-1:0;
  if(d)$$('#options button')[(mode+d+active.modes.length)%active.modes.length]?.click()
 }
 if(active&&!cloaked&&!document.hidden&&!padFrame)padFrame=requestAnimationFrame(pollControllers)
}
window.addEventListener('gamepadconnected',useControllers);
window.addEventListener('gamepaddisconnected',()=>{
 if(padConnected){
  if(state==='running'&&!cloaked)pause();
  haltControllers();useControllers()
 }
});
window.addEventListener('focus',useControllers);

const manual=$('#manual');
let continueOnClose=false;
function showManual(){
 if(!active||cloaked||manual.open)return;
 continueOnClose=state==='running';
 if(continueOnClose)pause();
 const name=active.modes?.[mode];
 $('#howTitle').textContent=active.title;
 $('#howMode').textContent=active.cat+(name?'  ·  '+name:'')+(active.counterpart?'  ·  '+active.counterpart:'');
 $('#howDetails').textContent=localMatch()?couch[active.id][0]:modeDetails[active.id]?.[mode]||active.description;
 $('#howInputs').innerHTML=$('#guide').innerHTML;
 $('#howTips').textContent=active.id==='voxel'&&mode===1
  ?'Space flies up and Shift flies down. Tap the stamp button or B for walls, arches and decks. Build places a stamp and Undo removes it in one step. Reset takes two taps and can be undone during this round. Export your island with your player profile.'
  :playTips[active.id]||'';
 $('#howTips').parentElement.hidden=!playTips[active.id];
 const id=active.id;
 $('#howNews').hidden=localMatch()||!mastery[id];
 $('#howGoals').hidden=!!(cupTurn||practice)||$('#howNews').hidden;
 if(!$('#howNews').hidden){
  $('#howNews').textContent=mastery[id][0];
  $('#howGoals').innerHTML='<h3>Solo medals · '+medalCount(saved.medals[id])+' of 3</h3>'+goalList(id)
 }
 $('#howReturn').textContent=continueOnClose?'Resume game':'Got it';
 controllerHelp();manual.showModal();
 manual.scrollTop=0
}
function hideManual(){
 if(!manual.open)return;
 manual.close();
 if(continueOnClose&&active&&state==='paused'&&!cloaked&&!document.hidden)begin();
 else if(active&&!cloaked)(state==='running'?screenEl:$('#begin')).focus({preventScroll:true});
 continueOnClose=false
}
$('#how').onclick=showManual;
$('#howClose').onclick=$('#howReturn').onclick=hideManual;
manual.oncancel=e=>{e.preventDefault();hideManual()};
manual.onclick=e=>{
 if(e.target!==manual)return;
 const r=manual.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideManual()
};

function syncPause(){
 const running=state==='running',b=$('#pause'),shift=typingGames.has(active.id)&&running?'Shift + ':'';
 b.innerHTML=icon(running?'pause':'play',18);b.title=running?'Pause ('+shift+'P)':state==='paused'?'Resume (P)':'Play';
 b.setAttribute('aria-label',b.title.split(' (')[0]);$('#restart').title='Restart ('+shift+'R)';$('#resetKey').innerHTML='<kbd>'+shift+'R</kbd> Restart';$('#pauseKey').innerHTML='<kbd>'+shift+'P</kbd> '+(running?'Pause':state==='paused'?'Resume':'Play')
}
function overlay(title,detail,label){
 $('#playType').style.color='';
 stopFrame();shade.hidden=false;shade.dataset.screen=state;
 $('#medalNotice').hidden=true;showFanfare();
 const isLocal=localMatch(),high=state==='over'&&currentRecord()>entryRecord;
 const type=$('#playType');
 type.className='mode-label'+(high?' recorded':isLocal?' match':'');
 type.innerHTML=high?icon('trophy',16)+'New best · '+currentRecord().toLocaleString():isLocal?icon('users',16)+'Local multiplayer':icon('pad',16)+active.cat;
 const modeHigh=saved.modeScores[active.id]?.[mode]||0;
 if(!high&&modeHigh&&!isLocal&&active.modes?.length>1&&state!=='paused'){
  const newHigh=state==='over'&&modeHigh>entryModeBest;
  if(newHigh)type.className='mode-label recorded';
  type.innerHTML=icon('trophy',16)+(newHigh?'New ':'')+active.modes[mode]+' best · '+modeHigh.toLocaleString()
 }
 $('#nextGame').hidden=state!=='over'||visibleGames.filter(g=>g!==active&&(!isLocal||couch[g.id])).length===0;
 const suspended=state==='ready'&&waiting.get(slotKey());
 $('#restoreRound').hidden=!suspended;
 if(suspended){
  $('#restoreRound').title='Resume at '+suspended.score.toLocaleString()+' points';
  label='Start over'
 }
 $('#message').textContent=title;$('#detail').textContent=detail;
 $('#begin').innerHTML=icon('play',16)+label;syncPause();
 const group=$('#options');group.replaceChildren();group.hidden=!active.modes||state==='paused';
 if(active.modes)active.modes.forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',mode===i);
  const best=saved.modeScores[active.id]?.[i];
  if(best)b.title=name+' best · '+best.toLocaleString();
  if(i===active.localIndex){b.dataset.local='';b.insertAdjacentHTML('afterbegin',icon('users',15))}
  b.onclick=()=>{
   if(i===mode)return;
   mode=i;if(!localMatch())saved.modes[active.id]=i;save();fx('click');
   ready();resizeGame();$('#begin').focus({preventScroll:true})
  };
  group.append(b)
 })
 if(cupTurn)cupOverlay();
 practiceOverlay()
}
function renderGuide(){
 const game=active,person=localMatch();
 const raw=(person?couch[game.id]?.[1]:game.guide)||'';
 $('#guide').innerHTML=raw.split(',').filter(Boolean).map(chunk=>{
  const [key,action]=chunk.split('|');
  return action?'<span>'+key.split(' ').map(k=>k==='/'?'<i aria-hidden="true">/</i>':'<kbd>'+k+'</kbd>').join('')+action+'</span>':'<b>'+key+'</b>'
 }).join('');
}
function ready(){
 state='ready';padSlot=3;reticle.x=480;reticle.y=270;buildSession();useControllers();
 const game=active,person=localMatch();
 renderGuide();
 const league=game.id==='gridiron'&&mode===1,week=saved.season?.week;
 const prompt=modeDetails[game.id]?.[mode]|| (league?week?'Comets · '+saved.season.wins+' wins · '+(week===3?'Championship final':'Week '+(week+1)+' of 3'):'Train your team and win two of three games to reach the final.':person?couch[game.id][0]:game.description);
 overlay(game.title,prompt,league&&week?'Continue season':person?'Start match':'Play')
}
function openGame(game,preference){
 if(active)return;
 hideExplore();endPreview(false);previousFocus=document.activeElement;hubScroll=window.scrollY;
 active=game;
 const maxMode=game.localIndex!==undefined?game.localIndex-1:(game.modes?.length||1)-1;
 const preferLocal=preference==='local'||(!preference&&wantsLocal());
 mode=cupTurn?0:preferLocal&&couch[game.id]?game.localIndex:clamp(saved.modes[game.id]||0,0,maxMode);
 $('#name').textContent=game.title;screenEl.setAttribute('aria-label',game.title);$('#fps').value='0';
 const cpTag=$('#counterpartTag');
 if(cpTag){cpTag.hidden=!game.counterpart;cpTag.textContent=game.counterpart||''}
 hub.hidden=true;theater.hidden=false;window.scrollTo(0,0);fx('click');
 ready();resizeGame();$('#begin').focus({preventScroll:true})
}
function begin(reset=false){
 if(!active||cloaked)return;
 if(rebuilding)return;
 if(cupTurn&&!cupTurn.ticks){back();return}
 stopFrame();release();
 if(reset||state==='over')buildSession();
 if(cupTurn){
  cupTurn.started=true;turnClock();padSlot=3;
  $('#back').innerHTML=icon('check',18)+'Bank score';
  $('#back').setAttribute('aria-label','Bank score and finish turn');$('#back').title='Bank score and finish turn'
 }else if(!practice&&(state!=='paused'||reset)){
  const id=active.id;
  padSlot=3;waiting.delete(slotKey());today();playSeconds=0;
  if(localMatch())saved.duoPlays[id]=(saved.duoPlays[id]||0)+1;
  saved.plays[id]=(saved.plays[id]||0)+1;
  if(!saved.daily.played.includes(id))saved.daily.played.push(id);
  grant();
  saved.recent=[id,...saved.recent.filter(k=>k!==id)].slice(0,catalog.length);save()
 }
 shade.hidden=true;state='running';syncPause();fx('click');screenEl.focus({preventScroll:true});
 anim=requestAnimationFrame(frame)
}
function pause(){
 if(!active||cloaked)return;
 if(state==='running'){
  release();state='paused';save();overlay('Paused',active.title+(active.modes?' · '+active.modes[mode]:''),'Resume')
 }else begin()
}
function back(){
 if(!active)return;
 if(practice){
  stopFrame();state='ready';release();changeTraining(false);
  ready();resizeGame();$('#begin').focus({preventScroll:true});return
 }
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 haltControllers();stopFrame();release();
 const playedCup=!!cupTurn;
 if(playedCup){bankTurn();$('#best').classList.remove('urgent')}else suspendRound();
 save();
 const id=active.id;
 turnGame(false);state='hub';session=null;active=null;particles=[];labels=[];rings=[];flashState=null;hitstopTime=0;theater.hidden=true;hub.hidden=false;
 renderLibrary();window.scrollTo(0,hubScroll);
 const focus=previousFocus===document.getElementById('play')?previousFocus:$('#card-'+id+' .open');
 focus?.focus({preventScroll:true});endPreview();fx('click');
 if(playedCup)showCup()
}
$('#begin').onclick=()=>begin();
$('#pause').onclick=$('#pauseKey').onclick=pause;
$('#restart').onclick=$('#resetKey').onclick=()=>begin(true);
$('#back').onclick=back;
$('#full').onclick=async()=>{
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
  else await document.exitFullscreen()
 }catch{toast('Fullscreen is unavailable in this browser.')}
};
document.addEventListener('fullscreenchange',()=>{
 const b=$('#full'),full=!!document.fullscreenElement;
 b.innerHTML=icon(full?'shrink':'full');b.title=full?'Exit fullscreen':'Fullscreen';b.setAttribute('aria-label',b.title);
 if(active){resizeGame();if(!cloaked)screenEl.focus({preventScroll:true})}
});
let cloakScroll=0;
$('#return').onclick=toggleCloak;
function toggleCloak(){
 if(!cloaked){
  hideManual();haltControllers();closePanel();if(cupMenu.open)cupMenu.close();hideExplore();endPreview(false);cloakScroll=window.scrollY;release();stopFrame();if(changed)save();
  cloaked=true;document.activeElement?.blur();$('#toast').hidden=true
 }else cloaked=false;
 hub.hidden=cloaked||!!active;theater.hidden=cloaked||!active;$('#study').hidden=!cloaked;
 setIdentity();SoundFX.sync();
 if(!cloaked){
  if(active){
   resizeGame();useControllers();screenEl.focus({preventScroll:true});
   if(state==='running')anim=requestAnimationFrame(frame)
  }else paintHub();
  window.scrollTo(0,cloakScroll)
 }
}
window.addEventListener('keydown',e=>{
 const k=e.code;
 if(k==='Escape'||k==='Backquote'||e.key==='~'){
  e.preventDefault();if(!e.repeat)toggleCloak();return
 }
 if(cloaked||panel.open||cupMenu.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(!active){
  if(k==='Slash'&&e.target!==search){e.preventDefault();search.focus()}
  if(k==='Enter'&&e.target===search&&visibleGames.length===1){e.preventDefault();$('.open')?.click()}
  return
 }
 if(k==='Slash'||e.key==='?'){
  e.preventDefault();if(!e.repeat)manual.open?hideManual():showManual();
  return
 }
 if(manual.open||k==='Tab')return;
 if((k==='Enter'||k==='Space')&&e.target instanceof HTMLButtonElement&&e.target.id!=='begin'&&e.target.matches(':focus-visible'))return;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','KeyP','KeyR','Backspace'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(typingGames.has(active.id)&&state==='running'&&(k==='KeyP'||k==='KeyR')&&!e.shiftKey){
  keys.add(k);session.key?.(k);return
 }
 if(k==='KeyP'){pause();return}
 if(k==='KeyR'){begin(true);return}
 if(state!=='running'){
  if(k==='Space'||k==='Enter')begin();
  return
 }
 keys.add(k);session.key?.(k)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
screenEl.oncontextmenu=e=>e.preventDefault();
function input(e){
 if(cloaked||!session||state!=='running'||(pointer&&pointer.id!==e.pointerId))return;
 e.preventDefault();
 const r=screenEl.getBoundingClientRect();
 const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height,rotated=sideways();
 const x=(rotated?v:u)*960,y=(rotated?1-u:v)*540;
 let type=e.type.slice(7);
 if(session.touch&&(localMatch()||active.id==='pinball'||((centuryIds.has(active.id)||newGameIds.has(active.id))&&(e.pointerType==='touch'||!session.pointer)))){
  if(type==='down'){
   screenEl.focus({preventScroll:true});screenEl.setPointerCapture(e.pointerId);
   touches.add(e.pointerId)
  }
  if(!touches.has(e.pointerId))return;
  if(type==='up'||type==='cancel')touches.delete(e.pointerId);
  session.touch(type,x,y,e.pointerId,e.button);return
 }
 if(type==='down'){
  screenEl.focus({preventScroll:true});screenEl.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x,y,b:e.button}
 }
 if(pointer){pointer.x=x;pointer.y=y}
 const button=pointer?.b??e.button;
 if(type==='up'||type==='cancel'){if(!pointer)return;pointer=null;if(type==='cancel'&&session.cancel){session.cancel();return}type='up'}
 session.pointer?.(type,x,y,button)
}
for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])screenEl.addEventListener(t,input);
function leave(){
 haltControllers();
 if(manual.open){continueOnClose=false;$('#howReturn').textContent='Got it'}
 if(state==='running'&&!cloaked)pause();
 if(changed)save()
}
window.addEventListener('blur',leave);
window.addEventListener('pagehide',leave);
document.addEventListener('visibilitychange',()=>{
 SoundFX.sync();
 if(!document.hidden){useControllers();if(today())renderDaily()}
 if(document.hidden)leave();
 else if(!cloaked&&state==='running'&&!anim)anim=requestAnimationFrame(frame)
});
window.addEventListener('storage',event=>{
 if(event.key!==storeKey)return;
 readData();today();
 if(active&&!cupTurn)$('#best').value=currentRecord().toLocaleString();
 soundButtons();
 if(!active&&!cloaked){
  renderLibrary();starProps($('#favorite'),byId[feature[featured]]);
  if(panel.open&&!restoreData)profile($('#tabs [aria-pressed=true]').dataset.tab)
 }
});
let resizeFrame;
window.addEventListener('resize',()=>{
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>active?resizeGame():paintHub())
});
rotate(0);renderLibrary();
