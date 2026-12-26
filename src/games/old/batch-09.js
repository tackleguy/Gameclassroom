// === playwordcode ===
function playwordcode(g){
 const {c,R,D,L,P,G,T,at}=spTools(g);
 const secrets=`acorn|An oak in waiting
actor|On stage or screen
adult|All grown up
alarm|A noisy reminder
album|A set of songs
alien|From another world
angel|Wings and a halo
apple|A fruit with a core
apron|A chef wears one
arrow|A bow sends it flying
atlas|A world in pages
bacon|Crispy breakfast strip
badge|A sheriff wears one
beach|Sand meets water
beard|Chin cover
bench|A seat in the park
berry|Small juicy fruit
blade|The sharp part
bloom|What flowers do
board|A plank of wood
brain|Where ideas form
bread|A sliced loaf
brick|A block in a wall
brush|For hair or paint
cabin|A hut made of logs
camel|A desert traveler
candy|A sugary treat
chess|Kings on squares
chest|A box for treasure
chick|A baby hen
chime|A bell sound
clock|Hands without arms
cloud|It can hold rain
clown|A circus comic
coast|Edge of the sea
comet|A tail in the sky
coral|It builds a reef
couch|Living room seat
crown|Royal headwear
dance|Move to a beat
diary|Private pages
dough|Bread before baking
dream|A sleeping story
dress|A one-piece outfit
drill|A tool for holes
eagle|A bird of prey
earth|Our home planet
elbow|An arm bends here
flame|A flicker of fire
flute|Blow across it
frost|Ice on a window
fruit|An apple is one
ghost|A spooky spirit
giant|A very tall being
glass|A window material
glove|A hand cover
grape|A fruit on a vine
grass|A green carpet
heart|It beats inside
honey|Made by bees
horse|Ridden in a derby
house|A place to live
jelly|A wobbly spread
juice|Squeezed drink
knife|A tool for slicing
lemon|Sour yellow fruit
light|Darkness fades in it
lunch|A midday meal
magic|A wizard casts it
mango|Tropical stone fruit
maple|A tree with syrup
metal|Iron is one
money|It pays the bills
mouse|A cat might chase it
music|Melody and rhythm
night|When stars shine
ocean|Vast salty water
olive|A fruit pressed for oil
onion|Layers bring tears
otter|A furry swimmer
paint|Color from a can
panda|A bamboo eater
paper|It fills a notebook
peach|A fuzzy fruit
pearl|Found in an oyster
piano|Keys and pedals
pilot|Flies a plane
pizza|A slice with cheese
plane|It has a cockpit
plant|Roots and leaves
plate|Dinner sits on it
queen|A royal ruler
radio|Tune in to listen
river|Water with banks
robot|A machine helper
salad|A bowl of greens
scale|Weigh things here
shark|A fin in the water
sheep|A source of wool
shell|A snail carries it
shirt|Collar and sleeves
skull|Bone around a brain
smile|A happy curve
smoke|It rises from fire
snake|A slithering reptile
spoon|A tool for soup
stamp|Postage on a letter
stone|A small rock
storm|Thunder and rain
sugar|Sweet crystals
sword|A long blade
table|A meal goes on it
tiger|A striped cat
toast|Bread with a crunch
tooth|One of many in a bite
torch|A portable light
tower|A tall structure
train|It rides on rails
truck|A road cargo hauler
tulip|A cup-shaped flower
water|A clear drink
whale|A giant of the deep
wheel|It rolls on a road
witch|A broomstick rider
wrist|Where a watch sits
zebra|Stripes on the plains`.split('\n').map(s=>{const [word,hint]=s.split('|');return [word.toUpperCase(),hint]});
 const words=[...new Set([...secrets.map(s=>s[0]),...`abide abode about above abuse abyss aches acres acted acute adapt added admit adopt adore after again agent agile agree ahead aimed aisle alert algae alias align alike alive alley allow alloy alone along aloud alpha alter amend amiss among ample amuse anger angle angry anime ankle annoy apart apply arena argue arise armed armor aroma ashes aside asked asset attic audio audit avian avoid await awake award aware awful awoke axles badly bagel baker bands banks barge basic basil basin basis batch baths baton bayou beads beady beans bears beast beats beech beers began begin begun being bells below belts bends bible bingo birds birth bites black blame blank blast blaze bleed blind block blood blown blues bluff blunt blush boats boggy bones bonus books boost booth boots bored bound bowel boxer boxes braid brake brand brass brave bravo break breed bride brief bring broad broil broke broom broth brown brute buddy build built bulky bunch bunny burns burnt burst buyer cable cacao cakes calls canal canoe canto caper cards cargo carol carry carve catch cause cedar chain chair chalk chant chaos charm chart chase cheap cheat check cheek chief child chili chill chips chirp choir chose cider civil claim class clean clear click cliff climb cloak clone close cloth clubs clump coach cobra cocoa coins color comes comic cones cords cough could count court cover crack craft crane crash crawl craze crazy cream creek crept crest cried crime crisp crops cross crowd cruel crumb crush cubic curse curve cycle daily dairy daisy deals dealt death delay denim dense depth devil digit diner dirty disco ditch diver dizzy dodge donor doubt dozen draft drama drawn drift drink drive drone drops drove drown drugs drums drunk dryer dusty dwarf dying eager early earns easel eaten eight elite email empty enemy enjoy enter equal equip error essay ether event every exact exile exist exits extra fable faces facts faint fairy faith false farms fault favor fears feels fence ferry fever field fiery fifth fifty fight filet films final finds first flair flash flask fleet flesh flies flood floor flour fluid focus force forge forms forth forty forum found frail frame fresh fries frogs front fully funny fuzzy gamer games gates gecko genie genre gifts given gives glare glide globe gloom glory goals going goods goose grace grain grant grave gravy great greed green grief grill grind gross group grove grown guard guess guest guide guilt habit hairs hands handy happy harsh haste haven hazel heard heavy hello helps hence heron hills hobby holds honor hopes horns hotel hours hover human humor hurry hurts icing ideal igloo image index indie inner input issue items ivory jeans jewel joint joker judge juicy jumps kayak keeps kinds kings kitty kneel knock known knows label labor lands large laser latch later laugh layer leafy learn lease leash least leave ledge legal level limit linen lives loans local locks lodge looks loose lotus loved lover loves lower loyal lucky lunar madam major maker makes march marry match maybe meant medal media meter metro might mimic mince minor model moist month moral motel motor mount mouth moved movie muddy mural naive needs nerve never newly ninja noble noise noisy north notes novel nurse often older orbit order organ other ought ounce outer ovens owner oxide pages pains pairs panel parks parts party paste paths pause peace pedal penny phase phone photo picks piece pinch pitch pixel place plain plank plans plaza plead plump plush poems point poker polar pound power press price pride prime prior prize proof proud pulse pupil puppy purse quack quake quest quick quiet quilt quite quote races radar rainy raise rally ranch range rapid reach reads ready realm rebel reeds relax reply right rings rinse risen roads roast rocky rogue rolls rooms ropes roses rough round route royal rugby ruins rules sadly saint sales sauce saved scare scarf scene scent scoop score scout scrap screw seals seats seeds seize sense serve seven shade shake shame shape share sharp sheet shelf shift shine shiny ships shock shoot shore short shout shown shows sides sight signs silly since sixth skate skill slate sleep slice slide slope sloth small smart smell snack solar solid solve songs sorry sound south space spare spark speak spear speed spell spend spent spice spike spine split sport spray staff stage stand stare stars start state stays steam steel steep steps stick still sting stock stood store story straw strip stuck study style suite sunny swamp sweep sweet swing taken takes tales taste tasty teach tears teeth terms tests their there these thick thief thing think third those three throw tight timer times tired title today token tools topic total touch towel towns track trade trail treat trees trick tried troop trust truth tubes twist uncle under union unity until upper upset urban usage usual vague valid value vault video visit voice wagon walks walls wants waste watch waves weeds weeks weird where which while white whole whose winds wings wiped wired woman women woods words works world worse worst worth would wound woven write wrong wrote yards years yeast yield young youth`.toUpperCase().split(/\s+/)])].sort();
 const pool=secrets.slice(),deck=Array.from({length:3},()=>pool.splice(Math.floor(gameRoll()*pool.length),1)[0]);
 const ink='#07213b',mint='#61ffdb',gold='#ffcf57',ice='#c3eaf6',coral='#ff8c86';
 const wGreen='#538d4e',wGreenHi='#6aaa64',wGold='#b59f3b',wGoldHi='#cfb64c',wSlate='#2c3b4d',wSlateHi='#394b61';
 let level=0,score=0,mult=1,guess='',history=[],known={},kbKnown={},clue=0,pin=-1,log=null,sel=0,t=0,shake=0,msg='',timer=0,pulse='',lit=0,finish='',wait=0;
 let badWord='';
 const typePop=[0,0,0,0,0];
 const target=()=>deck[level][0],value=()=> (400-40*history.length-70*clue)*mult;
 function error(s){msg=s;timer=1.8;shake=.42;g.fx('hit');g.note?.(44,.14,'sawtooth',.18)}
 // Each chest has its own sonar chart. Pearls travel to the next reef.
 let dive=0,chosen=false,pearls=0,chart=null,reading=false,clean=true;
 const fresh=i=>guess[i]!==undefined&&known[guess[i]]===undefined;
 function diveAt(i){
  chosen=true;dive=i;g.fx('click')
 }
 // Consume exact copies first, so a gray duplicate rules out extra copies.
 function compare(word,answer){
  let rest=[...answer],marks=[0,0,0,0,0];
  for(let i=0;i<5;i++)if(word[i]===rest[i]){marks[i]=2;rest[i]=''}
  for(let i=0;i<5;i++)if(!marks[i]){
   const j=rest.indexOf(word[i]);
   if(j>=0){marks[i]=1;rest[j]=''}
  }
  return marks
 }
 function scan(){
  chart=words.filter(word=>(pin<0||word[pin]===target()[pin])&&
   history.every(h=>compare(h.word,word).join('')===h.code))
 }
 function sonar(){
  if(!chart){
   if(pearls<2){msg='Need '+(2-pearls)+' more pearl'+(pearls?'':'s');timer=1.8;g.fx('click');return}
   pearls-=2;scan();g.fx('clear');g.note?.(72,.18,'triangle',.24)
  }
  log=chart;reading=true;sel=0
 }
 function submit(){
  if(guess.length===5&&!words.includes(guess)){
   if(badWord!==guess){
    badWord=guess;error('Not in word list');return
   }
   badWord='';reading=false;let prefix=guess;
   do{log=words.filter(w=>w.startsWith(prefix));prefix=prefix.slice(0,-1)}while(!log.length);
   sel=0;return
  }
  if(guess.length<5){
   reading=false;let prefix=guess;
   do{log=words.filter(w=>w.startsWith(prefix));prefix=prefix.slice(0,-1)}while(!log.length);
   sel=0;return
  }
  if(history.some(h=>h.word===guess)){error('Already tried');return}
  badWord='';
  const marks=compare(guess,target()),loot=fresh(dive)?marks[dive]:0;
  if(loot){
   pearls+=loot;
   if(loot===2)g.medal(0)
  }
  for(let i=0;i<5;i++)known[guess[i]]=Math.max(known[guess[i]]??0,marks[i]);
  const hit=guess===target();
  if(hit){
   if(chart)g.medal(1);
   if(level===2&&clean)g.medal(2);
   const points=value();
   score+=points;g.score(score);g.fx('clear');
   g.burst(g.compact?605:708,66,gold,28);
   finish='Opened!  +'+points;wait=2.35;
  }else if(history.length===5){finish=target();wait=2.05;g.fx('hit')}
  else g.fx('shoot');
  history.push({word:guess,marks,code:marks.join(''),start:t,dive,loot,win:hit,flipped:[false,false,false,false,false],bounced:[false,false,false,false,false]});
  if(chart&&!finish)scan();
  guess='';chosen=false;dive=0;typePop.fill(0);
  if(!finish&&loot){msg='+'+loot+(loot===1?' pearl':' pearls');timer=1.5}
 }
 function key(k){
  if(finish)return;
  timer=shake=0;lit=.13;pulse=k;
  if(log){
   if(k==='Backspace'||k==='Space'){log=null;return}
   if(k==='Enter'){guess=log[sel];badWord='';log=null;for(let i=0;i<5;i++)typePop[i]=.13;suggest();g.fx('click');return}
   if(k.startsWith('Arrow')){
    let next=sel+({ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4}[k]||0);
    sel=clamp(next,0,log.length-1);return
   }
   return
  }
  if(k==='ArrowLeft'||k==='ArrowRight'){diveAt((dive+(k==='ArrowLeft'?4:1))%5);return}
  if(k==='ArrowDown'){sonar();return}
  if(k==='Backspace'){guess=guess.slice(0,-1);badWord=''}
  else if(k==='Enter'){submit();return}
  else if(k==='Space'){
   clean=false;
   if(!clue)clue++;
   else if(clue===1){
    pin=[0,1,2,3,4].find(i=>!history.some(h=>h.marks[i]===2))??-1;
    if(pin<0){error('All slots known');return}
    known[target()[pin]]=2;kbKnown[target()[pin]]=2;clue++;if(chart)scan()
   }else return
  }
  else if(/^Key[A-Z]$/.test(k)&&guess.length<5){
   guess+=k.slice(3);badWord='';
   const idx=guess.length-1;
   typePop[idx]=.14;
   g.note?.(60+idx*2,.06,'sine',.14)
  }
  else return
  suggest();g.fx('click')
 }
 // Suggest the first untested letter until the player moves the pearl.
 function suggest(){
  if(!chosen)dive=Math.max(0,[...guess].findIndex((ch,i)=>fresh(i)))
 }
 function update(dt){
  t+=dt;timer-=dt;shake=Math.max(0,shake-dt);lit-=dt;
  for(let i=0;i<5;i++)if(typePop[i]>0)typePop[i]=Math.max(0,typePop[i]-dt);
  const sm=g.compact,dx=sm?55:84,bx=sm?355:255;
  const winNotes=[60,64,67,72,76];
  for(let j=0;j<history.length;j++){
   const h=history[j];
   for(let i=0;i<5;i++){
    const age=t-h.start-i*.11;
    if(age>=.18&&!h.flipped[i]){
     h.flipped[i]=true;
     const ch=h.word[i],rk=h.marks[i];
     kbKnown[ch]=Math.max(kbKnown[ch]??0,rk);
     const tx=bx+(i-2)*dx,ty=33+j*51;
     if(rk===2){g.note?.(64+i*2,.14,'triangle',.24);g.ring?.(tx,ty,wGreenHi,36)}
     else if(rk===1)g.note?.(57+i,.12,'triangle',.18);
     else g.note?.(48,.08,'sine',.11);
    }
    if(h.win){
     const bAge=t-h.start-.80-i*.095;
     if(bAge>=0&&!h.bounced[i]){
      h.bounced[i]=true;
      const tx=bx+(i-2)*dx,ty=33+j*51;
      g.note?.(winNotes[i],.28,'triangle',.32);
      g.ring?.(tx,ty,'#86efac',48);
      if(i===4){g.flash?.(wGreenHi,.16);g.burst(tx,ty,gold,22)}
     }
    }
   }
  }
  if(wait>0&&(wait-=dt)<=0){
   if(finish===target())g.over('The lock held','The word was '+target()+' · '+level+' opened');
   else if(level===2)g.over('Cove cleared!','All three chests opened');
   else{
    mult=!clue&&history.length<=4?mult+1:1;
    level++;chart=null;clue=0;pin=-1;finish='';known={};kbKnown={};history=[];badWord='';typePop.fill(0)
   }
  }
 }
 function keyboard(cb){
  const dx=g.compact?53:89;
  ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>{
   [...row].forEach((ch,i)=>cb(480+(i-(row.length-1)/2)*dx,364+j*67,dx,'Key'+ch,ch));
  });
  cb(480-4.25*dx,498,1.5*dx,'Backspace','⌫');
  cb(480+4.25*dx,498,1.5*dx,'Enter',guess.length===5&&words.includes(guess)?'Guess':badWord===guess&&guess.length===5?'Log?':guess.length===5?'Guess':'Log')
 }
 const panel=()=>g.compact?624:705;
 const cell=(i,fn)=>fn(480+(i%4-1.5)*(g.compact?128:210),121+Math.floor(i/4)*69,g.compact?120:200);
 function pointer(type,x,y){
  if(type!=='down'||finish)return;
  if(log){
   if(y>443&&Math.abs(x-480)<250){
    if(Math.abs(x-480)<80)key('Backspace');
    else sel=clamp((Math.floor(sel/20)+(x<480?-1:1))*20,0,log.length-1)
   }else for(let i=0;log&&i<20;i++)cell(i,(a,b,w)=>{
    let n=Math.floor(sel/20)*20+i;
    if(n<log.length&&Math.abs(x-a)<w/2&&Math.abs(y-b)<32){sel=n;key('Enter')}
   });
   return
  }
  const col=Math.round((x-(g.compact?355:255))/(g.compact?55:84))+2;
  if(col>=0&&col<5&&Math.abs(y-33-history.length*51)<=25){
   timer=shake=0;diveAt(col);return
  }
  if(y>=117&&y<182&&Math.abs(x-panel())<(g.compact?112:188))key('ArrowDown');
  else if(y>=182&&y<249&&Math.abs(x-panel())<(g.compact?112:188))key('Space');
  else keyboard((a,b,w,k)=>{if(Math.abs(x-a)<w/2&&Math.abs(y-b)<33)key(k)})
 }
 function pearl(x,y,r){
  D(x,y,r+2,'#352663');
  D(x,y,r,G(y-r,y+r,'#ffecff','#be9aff','#794bce'),r,'#feeaff',1);
  D(x-r*.32,y-r*.34,r*.29,'#fff')
 }
 function chest(x,y,s,open){
  at(x,y,0,()=>{
   c.scale(s,s);
   D(0,29,48,'#01183680',7);
   rr(c,-40,-28,80,52,13,'#6c3023',gold,4);
   if(open){
    rr(c,-40,-43,80,32,9,'#742843',gold,3);
    for(let i=-3;i<=3;i++){
     const y=-12-6*Math.cos(i*2+t*4);
     D(i*10,y,9,gold);D(i*10,y-3,6,'#fff5a4')
    }
    pearl(0,-22,11)
   }else rr(c,-40,-27,80,25,10,G(-27,-2,'#ffbd5c','#c54e23'),gold,3);
   R(-41,-6,82,6,open?wGreenHi:gold);
   for(let u of [-31,24])R(u,-27,7,51,gold);
   rr(c,-12,-11,24,23,5,open?wGreenHi:gold,ink,2);
   D(0,-3,4,ink);R(-2,-3,4,10,ink)
  })
 }
 function draw(){
  const sm=g.compact,mid=panel(),w=sm?228:388,dx=sm?55:84,bx=sm?355:255;
  const box=(x,y,a,b,r,col,line,lw)=>rr(c,x-a/2,y-b/2,a,b,r,col,line,lw);
  R(0,0,960,540,G(0,540,'#0e5c72','#072d44','#061328'));
  for(let i=0;i<9;i++)P('#9ffff909',i*132,0,i*132+65,0,i*132-87+10*Math.sin(t+i),344,i*132-165,344);
  for(let i=0;i<37;i++)D(i*157%960+4*Math.sin(t+i),540-(i*61+t*13)%558,2+i%6,null,2+i%6,'#8dfdfb35',1.5);
  box(bx,161,dx*5+8,318,19,'#051d33d4','#51effe44',1.6);
  for(let j=0;j<6;j++){
   const h=history[j],on=j===history.length&&!finish;
   const rowShake=on&&shake>0?Math.sin(shake*58)*(shake/.42)*15:0;
   for(let i=0;i<5;i++){
    let x=bx+(i-2)*dx+rowShake,y=33+j*51;
    const ch=h?h.word[i]:on?guess[i]:'';
    const flipAge=h?t-h.start-i*.11:-1;
    const flipU=h?clamp(flipAge/.36,0,1):0;
    const revealed=h&&flipU>=.5;
    const rank=revealed?h.marks[i]:-1;
    const selected=on&&guess.length===i;
    // 3D vertical flip foreshortening + subtle tilt
    let sy=1,sx=1,vyOff=0,glowWin=0;
    if(h&&flipAge>=0&&flipU<1){
     sy=Math.max(.04,Math.abs(Math.cos(flipU*Math.PI)));
     sx=1+.045*Math.sin(flipU*Math.PI);
    }
    if(on&&typePop[i]>0){
     const p=typePop[i]/.14;
     const sc=1+.15*Math.sin(p*Math.PI);
     sx=sc;sy=sc
    }
    if(h&&h.win){
     const bu=(t-h.start-.80-i*.095)/.42;
     if(bu>0&&bu<1){
      vyOff=-18*Math.sin(bu*Math.PI);
      const bsc=1+.08*Math.sin(bu*Math.PI);
      sx*=bsc;sy*=bsc;glowWin=Math.sin(bu*Math.PI)
     }
    }
    const tw=dx-7,th=43;
    c.save();
    c.translate(x,y+vyOff);
    c.scale(sx,sy);
    // Tile base shadow
    rr(c,-tw/2,-th/2+3,tw,th,10,'#020e1e99');
    let fill,edge,ew=1.5;
    if(rank===2){fill=G(-th/2,th/2,wGreenHi,wGreen);edge='#9cf596';ew=1.8}
    else if(rank===1){fill=G(-th/2,th/2,wGoldHi,wGold);edge='#fde68a';ew=1.8}
    else if(rank===0){fill=G(-th/2,th/2,wSlateHi,wSlate);edge='#556a84';ew=1.2}
    else if(on&&ch){fill=G(-th/2,th/2,'#194d6f','#103652');edge=shake>0?coral:'#8fe8ff';ew=2.2}
    else if(on){fill='#0f3652';edge=selected?'#ffffff':'#4bb7d4';ew=selected?2.6:1.4}
    else if(h){fill='#143a56';edge='#589cb8';ew=1.4}
    else{fill='#09233a';edge='#b8eaff24';ew=1.1}
    if(glowWin>0){c.shadowColor='#86efac';c.shadowBlur=16*glowWin}
    rr(c,-tw/2,-th/2,tw,th,10,fill,edge,ew);
    c.shadowBlur=0;
    // Subtle crisp top gloss strip for high-contrast Wordle bevel
    if(rank>=0||ch)rr(c,-tw/2+3,-th/2+2,tw-6,8,4,'rgba(255,255,255,'+(rank===0?.07:.16)+')');
    if(ch){
     T(ch,0,2,28,rank>=0?'#05111f88':'#04101d66');
     T(ch,0,1,28,'#ffffff')
    }
    if(rank===2)D(tw/2-7,-th/2+8,3,'#eaffea');
    if(rank===1)L('#fff8dc',2,tw/2-10,-th/2+5,tw/2-6,-th/2+8,tw/2-10,-th/2+11);
    if(selected&&!ch)R(-9,11,18,3,'#ffffffcc');
    if(on&&dive===i){
     rr(c,-tw/2,-th/2,tw,th,10,'#c4a3ff1c','#e0bcff',2.6);
     pearl(-tw/2+7,-th/2+8,7+Math.sin(t*5)*.7)
    }else if(h&&h.dive===i&&revealed&&h.loot){
     for(let n=0;n<h.loot;n++)pearl(-tw/2+6,-th/2+10+n*12,5)
    }
    c.restore()
   }
  }
  box(mid,161,w,318,19,'#061c33e6','#58e8da6b',1.6);
  chest(mid-w*.31,43+Math.sin(t*2)*2,sm?.71:.85,!!finish&&finish!==target());
  T('Chest '+(level+1)+' / 3',mid+w*.12,26,sm?21:26);
  T('×'+mult+'  •  '+(finish?'Haul':value()+' pts'),mid+w*.12,54,sm?18:21,gold);
  ['Exact +2','Move +1','Out'].forEach((s,i)=>{
   const x=mid+(i-1)*w*.316;
   box(x,95,w*.30,32,8,[wGreenHi,wGoldHi,wSlateHi][i],['#9cf596','#fde68a','#556a84'][i],1.2);
   T(s,x,96,sm?15:19,'#ffffff')
  });
  const ready=chart||pearls>=2;
  box(mid,149,w-16,59,12,ready?G(120,177,'#a872eb','#6633b3'):'#382f68',ready?'#fff2fe':'#a484e2',1.6);
  const px=mid-w*.345;
  pearl(px,139,11);
  T(pearls,px,165,18);
  T(chart?'↓ '+chart.length+(chart.length===1?' match':' matches'):'↓ Sonar',mid+w*.073,137,sm?20:23);
  T(chart?'View possible words':'2 pearls • Filter log',mid+w*.073,162,sm?16:19,'#f4e9ff');
  box(mid,216,w-16,60,12,clue===2?'#1a5163':G(185,246,'#fff0c6','#ffca78'));
  T(clue?deck[level][1]:'Unroll a clue',mid,205,sm?16:21,clue===2?'#fff':ink);
  T(clue===2?target()[pin]+' in slot '+(pin+1):(clue?'Reveal slot':'Space')+'   −'+70*mult+' pts',mid,230,sm?17:19,clue===2?mint:'#804112');
  const stale=guess[dive]&&!fresh(dive),full=guess.length===5,valid=full&&words.includes(guess);
  let status=stale?'Try a fresh letter':guess[dive]?'Diving on '+guess[dive]:'Type 5 letters';
  let tip=full?valid?'Enter to submit':badWord===guess?'Press Enter again for log':'Enter checks word':!guess?'Tap tile or ← → to dive':'Enter opens log';
  if(full&&!valid&&badWord!==guess)status='Check word or log';
  else if(stale&&[...guess].some((ch,i)=>fresh(i)))tip='← → Move pearl';
  if(timer>0){status=msg;tip=badWord===guess&&full?'Press Enter again for log':pearls>=2&&!chart?'↓ Unlock sonar':'Dive on new letters'}
  if(finish){status=finish;tip=finish===target()?'Out of turns':'Treasure found'}
  T(status,mid,269,sm?20:23,finish?gold:shake>0?coral:'#fff');
  T(tip,mid,297,sm?17:19,ice);
  for(const [j,h] of history.entries())for(let n=0;n<h.loot;n++){
   const u=(t-h.start-.11*h.dive-.18-.09*n)/.64;
   if(u>0&&u<1){
    const x=bx+(h.dive-2)*dx,y=33+j*51;
    pearl(x+(px-x)*u,y+(139-y)*u-48*Math.sin(u*Math.PI),10)
   }
  }
  keyboard((x,y,a,k,ch)=>{
   let rank=kbKnown[ch],push=pulse===k&&lit>0,isEnter=k==='Enter',isBack=k==='Backspace';
   box(x,y+4,a-5,57,11,'#010d22');
   y+=push?4:0;
   const fill=push?'#ffffff':rank===2?G(y-28,y+28,wGreenHi,wGreen):rank===1?G(y-28,y+28,wGoldHi,wGold):rank===0?G(y-28,y+28,'#263446','#1b2635'):isEnter?G(y-28,y+28,'#ffb878','#f28b44'):isBack?G(y-28,y+28,'#9ec2db','#759cb8'):G(y-28,y+28,'#e7f4fc','#bdd8ea');
   const edge=rank===2?'#9cf596':rank===1?'#fde68a':rank===0?'#3b4e66':'#ffffff66';
   box(x,y,a-5,57,11,fill,edge,1.4);
   const textCol=push?ink:rank===2||rank===1?'#ffffff':rank===0?'#7b90a8':ink;
   T(ch,x,y+1,isEnter?(sm?18:23):sm?26:30,textCol);
  });
  if(log){
   box(480,270,sm?534:920,526,19,'#061f39','#60e0c4',2);
   T((reading?'Sonar   •   ':'Ship’s log   •   ')+(1+Math.floor(sel/20))+' / '+Math.ceil(log.length/20),480,36,26,gold);
   T(reading?'Fits every guess so far • Pick a word':!log[0].startsWith(guess)?'Outside the log. Pick a similar word.':'Tap a word or use arrows + Enter',480,68,19,ice);
   log.slice(Math.floor(sel/20)*20,Math.floor(sel/20)*20+20).forEach((s,i)=>cell(i,(x,y,a)=>{
    let on=i===sel%20;
    box(x,y,a,58,11,on?mint:'#164660');
    T(s,x,y+1,sm?23:25,on?ink:'#fff')
   }));
   ['‹ Prev','Close','Next ›'].forEach((s,i)=>{let x=480+(i-1)*165;box(x,485,147,57,11,i===1?gold:ice);T(s,x,485,23,ink)})
  }
 }
 return {draw,update,key,pointer,cancel(){lit=0}}
}

// === playcruise ===
function playcruise(g){
 const {c,R,D,L,P,G,T,at,ax,ay,pi,tau}=spTools(g),{sin,cos,abs}=Math;
 const mint='#72ffd2',gold='#ffdc62',dark='#102238',q=pi/2;
 const tow=g.mode===1;
 const tickets=[[456,250],[378,239],[657,237],[374,300],[318,239],[744,244],[729,259]];
 let ticket,bull,stamps=0;
 const lots=tow?[
 ['Slipway',14,[787,250,0],[158,250,0],'Back the boat into the bay'],
 ['Breakwater',21,[185,143,0],[730,343,0],'Pull wide past the island'],
 ['South pier',26,[180,139,0],[692,286,q],'Turn right, then straighten'],
 ['Hairpin Bay',32,[207,342,0],[273,144,pi],'Swing wide around the point'],
 ['Dry dock',35,[177,174,0],[734,174,0],'Weave around the headland']
 ]:[
 ['Marina',10,[145,250,0],[785,250,0],'Stop in the bay'],
 ['Beach café',15,[138,210,0],[610,357,q],'Turn right into the bay'],
 ['Back it in',21,[315,240,0],[548,136,q],'Reverse into the bay'],
 ['Cone coast',26,[118,165,0],[847,180,0],'Weave through the cones'],
 ['Sunset strip',23,[774,236,pi],[477,347,-pi*.72],'Back in at an angle'],
 ['Hairpin',23,[150,344,0],[132,145,pi],'Loop around the island'],
 ['Parallel',30,[260,240,0],[515,373,0],'Back in along the curb']
 ];
 let level=0,total=0,stars=0,t=0,car,v,w,lot,goal,objects,trail,hits,elapsed,freeze,parked,grade,points,align,inside,gear,braking=false,wasAligned=false,inBull=false;
 const fingers=new Map(), held=k=>[...fingers.values()].includes(k);
 function setup(){
  lot=lots[level];let [x,y,a]=lot[2];
  car={x,y,a};ticket=bull=false;
  if(tow)car.boat={x:x-87*cos(a),y:y-87*sin(a),a};
  goal=lot[3];objects=[];trail=[car];
  elapsed=v=w=hits=freeze=parked=grade=0;gear=tow&&level===0?-1:1;align=inside=braking=wasAligned=inBull=false;cancel();
  const auto=(x,y,a)=>objects.push({x,y,a,l:32,b:17,kind:'car'});
  const row=(x,y,n,dx=64,dy=0,a=-q)=>{for(let i=0;i<n;i++)auto(x+dx*i,y+dy*i,a)};
  const cones=(x,y,n=1,dy=43,dx=0)=>{for(let i=0;i<n;i++)objects.push({kind:'cone',x:x+dx*i,y:y+dy*i,a:0,l:9,b:9})};
  const island=(x,y,l,b)=>objects.push({kind:'island',x,y,a:0,l,b});
  if(tow){
   switch(level){
    case 0:row(253,132,5);row(456,371,6);cones(288,188);cones(288,312);island(755,135,109,37);break;
    case 1:island(624,144,191,62);island(169,353,103,43);cones(417,201);cones(290,304);break;
    case 2:row(164,361,5);island(347,265,166,36);cones(587,258,4,45);row(846,147,4,0,76,pi);break;
    case 3:island(304,244,262,36);cones(598,244);row(865,146,4,0,72,pi);cones(406,188);break;
    case 4:island(423,152,66,72);cones(358,246,4,0,44);row(711,336,3);island(156,351,94,51);break;
   }
   return
  }
  switch(level){
   case 0:
    row(184,130,4);row(621,369,4);row(782,130,2);island(185,373,125,30);
    cones(490,176,1);cones(490,324,1);cones(895,205,3,45);break;
   case 1:
    row(360,357,4);row(674,357,4);row(185,128,3);island(765,121,143,28);cones(437,113,3,0,46);break;
   case 2:
    row(292,136,4);row(612,136,4);island(205,130,32,45);row(154,370,4);cones(530,365,6,0,62);break;
   case 3:
    cones(266,211,6,39);cones(457,96,5,39);cones(643,225,6,36);island(116,352,53,48);row(788,366,2);break;
   case 4:
    row(177,347,4,73,0,goal[2]);row(550,347,5,73,0,goal[2]);island(481,125,165,32);row(744,131,3);cones(125,160,4,0,46);break;
   case 5:
    island(343,244,305,33);cones(688,246);row(870,130,4,0,77,pi);cones(815,391,2,0,55);break;
   case 6:
    row(111,373,4,94,0,0);row(631,373,3,94,0,0);row(202,135,4);island(700,129,167,36);cones(880,230,2);break;
  }
 }
 // Bicycle model, with the rear axle 20 units behind the center.
 function move(p,d){
  let u=p.a,h=Math.tan(w)*d/40,a=u+h;
  const next={x:p.x+d*cos(u+h/2)+20*(cos(a)-cos(u)),y:p.y+d*sin(u+h/2)+20*(sin(a)-sin(u)),a};
  // The trailer axle rolls along its heading. Project the drawbar back to its fixed length.
  if(p.boat){
   const x=next.x-37*cos(a),y=next.y-37*sin(a),b=Math.atan2(y-p.boat.y,x-p.boat.x);
   next.boat={x:x-50*cos(b),y:y-50*sin(b),a:b}
  }
  return next
 }
 function folded(p){return tow&&cos(p.a-p.boat.a)<.36}
 function blocked(p){return collision(p)||tow&&collision(p.boat)}
 function collision(p){
  const f=cos(p.a),s=sin(p.a),x=p.x,y=p.y,
    mx=31*abs(f)+16*abs(s),my=31*abs(s)+16*abs(f);
  if(x-mx<34||x+mx>926||y-my<77||y+my>425)return true;
  return objects.some(o=>{
   let dx=x-o.x,dy=y-o.y,m=cos(o.a),n=sin(o.a),a=abs(f*m+s*n),b=abs(f*n-s*m);
   return abs(dx*f+dy*s)<31+a*o.l+b*o.b&&abs(dy*f-dx*s)<16+b*o.l+a*o.b&&
          abs(dx*m+dy*n)<o.l+31*a+16*b&&abs(dy*m-dx*n)<o.b+31*b+16*a
  })
 }
 function update(dt){
  t+=dt;if(grade){braking=true;return}
  let steer=ax()||(held(1)?1:held(0)?-1:0),gas=-ay()||(held(3)?1:held(2)?-1:0);
  if(gas||elapsed>0)elapsed+=dt;
  w+=clamp(.628*steer-w,-dt*3.9,dt*3.9);
  freeze=Math.max(0,freeze-dt);
  const speed=gas>0?(tow?126:165):gas<0?(tow?-77:-112):0,acc=!gas?490:gas*v<0?470:165;
  if(gas>0&&v>=-2)gear=1;
  else if(gas<0&&v<=2)gear=-1;
  braking=(gas*v<0)||(!gas&&abs(v)>4)||(freeze>0)||(inside&&align&&abs(v)<2);
  if(!freeze)v+=clamp(speed-v,-dt*acc,dt*acc);
  if(v){
   gear=Math.sign(v);
   let p=move(car,v*dt);
   if(folded(p)&&v<0){
    if(v < -2)g.popup(car.x,car.y-32,'Pull forward!',gold);
    v=0
   }else if(!blocked(p)){
    car=p;const prev=trail.at(-1);
    if(Math.hypot(p.x-prev.x,p.y-prev.y)>3){trail.push(p);if(trail.length>8)trail.shift()}
   }else{
    hits++;freeze=.46;v=0;g.fx('hit');g.shake(3);g.burst(car.x,car.y,'#ff9647');
    g.popup(car.x,car.y-34,'Bump!','#ffad7f');car=trail[0];trail=[car]
   }
  }
  if(!tow&&!ticket){
   const [x,y]=tickets[level];
   if(Math.hypot(x-car.x,y-car.y)<31){
    ticket=true;g.fx('score');g.note?.(76,.16,'triangle',.25);g.ring?.(x,y,gold,54);g.popup(x,y-25,'Ticket +350',gold);g.burst(x,y,gold,10)
   }
  }
  const target=car.boat||car;
  let [X,Y,A]=goal,dx=target.x-X,dy=target.y-Y;
  align=cos(target.a-A)>cos(.285);
  inside=abs(dx*cos(A)+dy*sin(A))<22&&abs(dy*cos(A)-dx*sin(A))<14;
  inBull=inside&&Math.hypot(dx,dy)<=9&&cos(target.a-A)>cos(.155);
  if(inside&&align&&!wasAligned){
   g.note?.(inBull?72:65,.11,'sine',.2);
   g.ring?.(X,Y,inBull?gold:mint,68)
  }
  wasAligned=inside&&align;
  parked=inside&&align&&!v?parked+dt:0;
  if(parked>.35){
   bull=Math.hypot(dx,dy)<=9&&cos(target.a-A)>cos(.155);
   if(!hits){
    if(ticket)g.medal(0);
    if(!tow&&level===1&&bull)g.medal(1);
    if(tow&&level===3)g.medal(2)
   }
   grade=1+Number(!hits)+Number(elapsed<=lot[1]);
   points=(ticket?350:0)+(bull?250:0)+grade*500+Math.max(0,Math.round((lot[1]-elapsed)*20))+Math.round(100-3*Math.hypot(dx,dy));
   g.fx('clear');g.burst(car.x,car.y,bull?gold:mint,34);
   g.ring?.(X,Y,bull?gold:mint,122);g.flash?.(bull?gold:mint,.2);
   g.note?.(64,.14,'triangle',.24);g.note?.(71,.18,'triangle',.24);g.note?.(76,.26,'triangle',.28);
   cancel()
  }
 }
 function advance(){
  if(!grade)return;
  total+=points;stars+=grade;stamps+=Number(ticket);g.score(total);g.fx('score');
  if(level+1===lots.length)g.over(tow?'Harbor master':'Licensed to park',stars+' / '+lots.length*3+' stars · '+(tow?'All five docks cleared':stamps+' / 7 tickets'));
  else {level++;setup()}
 }
 function key(k){
  if(k==='KeyC')setup();
  if(k==='Enter'||k==='Space')advance()
 }
 function cancel(){fingers.clear()}
 function touch(type,x,y,id){
  if(type==='up'){fingers.delete(id);return}
  if(type==='down'){
   if(grade){
    if(y>=297&&y<367&&x>290&&x<670)x<465?setup():advance();
    return
   }
   if(y>449&&x>426&&x<534)setup()
  }
  if(type==='down'||fingers.has(id))fingers.set(id,y<425?-1:x<148?0:x<300?1:x>812?3:x>660?2:-1)
 }
 function pointer(type,x,y){touch(type,x,y,-1)}
 function vehicle({x,y,a},color,me){
  at(x+3,y+5,a,()=>rr(c,-33,-18,67,37,10,'#03142c75'));
  at(x,y,a,()=>{
   // Detailed turned front wheels matching steering angle + rear wheels
   for(let k of [-1,1]){
    // Recessed wheel arch cutouts
    rr(c,12,k*15-4.2,17,8.4,3,'#050c17');
    rr(c,-27,k*15-3.6,16,7.2,2.5,'#050c17');
    at(20,15.6*k,me?w:0,()=>{
     rr(c,-8,-3.6,16,7.2,2.4,'#0d1522','#2f435e',1);
     R(-5,k>0?1.8:-3,10,1.2,'#9db6d0');
     if(me&&abs(w)>.07){
      c.save();c.strokeStyle='rgba(114,255,210,0.45)';c.lineWidth=1.4;c.setLineDash([3,3]);
      c.beginPath();c.moveTo(8,0);c.lineTo(18,0);c.stroke();c.restore()
     }
    });
    rr(c,-26,k*15-3.4,15,6.8,2.2,'#0d1522','#243449',1);
    rr(c,8,k*18-2,5,5,2,color)
   }
   rr(c,-32,-16,64,32,8,color,'#06172b',1.6);
   rr(c,-31,-15,62,30,7,G(-16,17,'#ffffff77','#ffffff00','#00000034'));
   rr(c,-21,-14,39,28,6,G(-14,14,'#6e9ab2','#1b344a','#142131'));
   P('#a3edff47',9,-12,14,-11,18,2,17,9);
   rr(c,-14,-11,21,22,4,color,'#ffffff54');
   const revOn=me&&gear<0&&!grade;
   const brakeOn=me&&braking;
   // Reverse white light illumination cones behind bumper
   if(revOn){
    for(let k of [-1,1]){
     const rg=c.createRadialGradient(-32,k*4.5,1,-42,k*4.5,24);
     rg.addColorStop(0,'rgba(240,252,255,0.72)');
     rg.addColorStop(1,'rgba(210,244,255,0)');
     P(rg,-32,k*4.5-2.5,-32,k*4.5+2.5,-54,k*4.5+8,-54,k*4.5-8)
    }
   }
   // Glowing red brake light halos
   if(brakeOn){
    for(let k of [-1,1]){
     const bg=c.createRadialGradient(-33,k*10.5,1,-33,k*10.5,18);
     bg.addColorStop(0,'rgba(255,38,48,0.85)');
     bg.addColorStop(.5,'rgba(255,38,48,0.34)');
     bg.addColorStop(1,'rgba(255,38,48,0)');
     D(-33,k*10.5,18,bg)
    }
    // Center third high-mount brake strip
    rr(c,-22,-5.5,3,11,1.5,'#ff3540');
    D(-21,0,8,'rgba(255,48,58,0.34)')
   }
   for(let k of [-1,1]){
    // Outer red brake / tail lamp
    rr(c,-32,k*10.2-3.3,4.2,6.6,2,brakeOn?'#ff2d38':'#b32e2c',brakeOn?'#ffb8bc':null,1);
    if(brakeOn)R(-31.2,k*10.2-1.8,2.2,3.6,'#ffd8d8');
    // Inner white reverse lamp
    rr(c,-32,k*4.5-2.1,3.6,4.2,1.5,revOn?'#ffffff':'#6e7d8f',revOn?'#bdf4ff':null,1);
    // Front headlights
    rr(c,28,k*9-4,4,8,2,'#ffffed');
    if(me)for(let h of [-13,19])R(h,4*k-1.5,h<0?19:12,3,dark)
   }
   if(me){
    P('#fffccb',24,-4,29,0,24,4);
    const hlAlpha=gear>0&&!grade?'3c':'20';
    for(let k of [-1,1])P('#fff8af'+hlAlpha,31,k*9-3,31,k*9+3,54,k*9+9,54,k*9-9)
   }
  })
 }
 function tree(x,y){
  D(x+4,y+6,22,'#07283854');
  D(x,y,20,'#136751');
  for(let i=0;i<6;i++)D(x+10*cos(i),y+10*sin(i),10,i>2?'#4ac179':'#25985e');
  D(x-3,y-4,11,'#88d967');D(x-8,y-8,4,'#cce979')
 }
 function boat(p){
  const {x,y,a}=p.boat;
  L('#102439',7,p.x-29*cos(p.a),p.y-29*sin(p.a),x,y);
  L('#bbcde2',4,p.x-29*cos(p.a),p.y-29*sin(p.a),x,y);
  D(p.x-37*cos(p.a),p.y-37*sin(p.a),4,folded(p)?'#ff684e':gold);
  at(x,y,a,()=>{
   rr(c,-32,-17,61,37,11,'#03142c75');
   for(const k of [-1,1]){
    rr(c,-8,16*k-3,16,6,2,'#091628');
    L('#b5cae4',3,-30,15*k,6,15*k,37,0)
   }
   rr(c,-33,-7,10,14,3,dark);
   P('#f4ffff',-28,-15,7,-15,22,-10,32,0,22,10,7,15,-28,15);
   P('#ef4881',-26,-12,6,-12,20,-7,28,0,20,7,6,12,-26,12);
   rr(c,-19,-10,23,20,5,'#fff3be');
   rr(c,-14,-9,15,18,5,dark);
   rr(c,-6,-10,12,20,5,G(-9,9,'#b9f7ff','#2979ab'));
   L('white',3,12,-5,18,0,12,5)
  })
 }
 function preview(){
  const sign=gear,brake=v*v/980;
  let p=car;
  const leftArc=[],rightArc=[],stopPts=[];
  let hitPt=null;
  const corner=(veh,back,lat)=>[
   veh.x+back*cos(veh.a)-lat*sin(veh.a),
   veh.y+back*sin(veh.a)+lat*cos(veh.a)
  ];
  if(sign<0){
   const base=p.boat||p;
   leftArc.push(corner(base,-32,-14.5));
   rightArc.push(corner(base,-32,14.5));
  }
  // Follow the actual hitch in short increments to predict reverse steering and coasting.
  for(let i=1;i<=56;i++){
   p=move(p,sign*2);
   const r=p.boat||p;
   if(blocked(p)||sign<0&&folded(p)){
    hitPt=[r.x,r.y];break
   }
   if(sign<0){
    leftArc.push(corner(r,-32,-14.5));
    rightArc.push(corner(r,-32,14.5));
    if(i===14||i===30||i===46)stopPts.push([leftArc.at(-1),rightArc.at(-1),i]);
   }else if(i%5===0){
    D(p.x-20*cos(p.a),p.y-20*sin(p.a),2.6,gold);
    if(tow)D(r.x,r.y,3.2,'#ff9bc4')
   }
   if(i===Math.round(brake/2)){
    at(r.x,r.y,r.a,()=>rr(c,-31,-16,62,32,7,'#ffffff16',mint,2))
   }
  }
  // Realistic curved backup-camera dashed guide arcs when reversing
  if(sign<0&&leftArc.length>2){
   c.save();
   // Soft translucent camera projection corridor
   c.beginPath();
   c.moveTo(leftArc[0][0],leftArc[0][1]);
   for(let i=1;i<leftArc.length;i++)c.lineTo(leftArc[i][0],leftArc[i][1]);
   for(let i=rightArc.length-1;i>=0;i--)c.lineTo(rightArc[i][0],rightArc[i][1]);
   c.closePath();
   c.fillStyle='rgba(114,255,210,0.09)';
   c.fill();
   // Color-coded distance segments along both curved guide arcs (Red close -> Amber mid -> Mint far)
   const zones=[[0,14,'#ff5e62'],[14,32,'#ffcf48'],[32,leftArc.length-1,tow?'#ff9bc4':mint]];
   c.lineWidth=2.6;c.lineCap='round';c.setLineDash([7,6]);c.lineDashOffset=t*22;
   for(const [sIdx,eIdx,col] of zones){
    const end=Math.min(eIdx,leftArc.length-1);
    if(sIdx>=end)continue;
    c.strokeStyle=col;
    for(const arc of [leftArc,rightArc]){
     c.beginPath();c.moveTo(arc[sIdx][0],arc[sIdx][1]);
     for(let j=sIdx+1;j<=end;j++)c.lineTo(arc[j][0],arc[j][1]);
     c.stroke()
    }
   }
   // Cross-distance calibration bars like an automotive backup camera
   c.setLineDash([]);c.lineWidth=2;
   for(const [aPt,bPt,stepIdx] of stopPts){
    c.strokeStyle=stepIdx===14?'rgba(255,94,98,0.85)':stepIdx===30?'rgba(255,207,72,0.75)':'rgba(114,255,210,0.68)';
    c.beginPath();c.moveTo(aPt[0],aPt[1]);c.lineTo(bPt[0],bPt[1]);c.stroke();
   }
   c.restore();
  }
  if(hitPt){
   const [hx,hy]=hitPt,pr=7+2*sin(t*12);
   D(hx,hy,pr,'#ff524455',pr,'#ff6b57',2);
   L('#fff',2.2,hx-4,hy-4,hx+4,hy+4);L('#fff',2.2,hx+4,hy-4,hx-4,hy+4)
  }
 }
 function draw(){
  R(0,0,960,540,'#329768');
  rr(c,19,62,922,378,26,'#cbdbd5');
  rr(c,31,74,898,354,15,G(74,428,'#384862','#4f6075','#394b60'),'#9bacb3',4);
  for(let i=0;i<10;i++){
   R(100+i*85,74,2,354,'#000b1915');
   if(i===0)for(let j=0;j<3;j++)R(31,155+j*86,897,2,'#000b1915')
  }
  for(let i=0;i<800;i++)R(42+i*19%878,82+i*i*11%337,2,1,'#ffffff16');
  for(let x of [1,959])for(let y=85;y<444;y+=64)tree(x,y);
  for(let x=33;x<918;x+=46)for(let y of [63,429])R(x,y,23,10,'#f27159');
  if(!tow&&level===0){
   for(let i=0;i<7;i++)at(245+66*i,250,0,()=>L('#ffffff65',5,-6,-11,4,0,-6,11))
  }
  const [X,Y,A]=goal;
  at(X,Y,A,()=>{
   rr(c,-54,-31,108,62,6,inside&&align?(inBull?'#ffdc6245':'#32ffb455'):'#32ffb439',inside&&align?(inBull?gold:mint):mint,3);
   c.globalAlpha=.8+sin(t*4)*.2;
   for(let i of [-12,8])L(inBull&&inside&&align?gold:mint,7,i-6,-14,i+7,0,i-6,14);
   P(inBull&&inside&&align?gold:mint,41,-9,50,0,41,9)
  });
  objects.forEach((o,i)=>{
   const {x,y,a,l,b,kind}=o;
   if(kind==='car'){
    at(x,y,a,()=>{for(let k of [-1,1])R(-43,26*k,86,2,'#f7fafc98')});
    vehicle(o,['#7284ad','#e46865','#8ccecb','#d5dceb','#907ec6','#486693'][i%6],false)
   }else if(kind==='cone'){
    rr(c,x-9,y-8,20,20,4,'#1a283c');D(x,y,9,'#f65c16');D(x,y-2,6,'white');D(x,y-4,4,'#ff8422')
   }else{
    rr(c,x-l,y-b,l*2,2*b,18,'#d8dfcd');
    rr(c,x-l+6,y-b+6,2*l-12,2*b-12,14,'#369164');
    for(let j=x-l+31;j<=x+l-30;j+=58)tree(j,y);
   }
  });
  if(!tow&&!ticket){
   const [x,y]=tickets[level];
   D(x,y,24+sin(t*4)*3,'#ffdd611e',24+sin(t*4)*3,'#ffdf6577',2);
   at(x,y,-.3+.1*sin(t*4),()=>{
    rr(c,-17,-11,34,22,4,gold,dark,2);
    for(let k of [-1,1])D(17*k,0,3,dark);
    T('★',-3,1,16,dark);
    for(let j=-8;j<10;j+=5)R(8,j,1,3,dark)
   })
  }
  if(!grade)preview();
  if(tow)boat(car);
  vehicle(car,freeze&&Math.floor(freeze*16)%2?'white':'#ffbb24',true);
  // Perfect-park alignment pulse & tightening corner lock brackets
  if(inside&&align){
   const pCol=inBull?gold:mint;
   const wave=(t*2.4)%1,holdFrac=Math.min(1,parked/.35);
   at(X,Y,A,()=>{
    c.save();
    c.globalAlpha=(1-wave)*.85;
    const grow=wave*20;
    rr(c,-54-grow,-31-grow*.6,108+grow*2,62+grow*1.2,9,null,pCol,3);
    c.restore();
    // Tightening corner brackets
    const pad=(1-holdFrac)*9;
    c.strokeStyle=pCol;c.lineWidth=4.5;
    for(const sx of [-1,1])for(const sy of [-1,1]){
     const bx=sx*(54+pad),by=sy*(31+pad);
     L(pCol,4.5,bx-sx*15,by,bx,by,bx,by-sy*12)
    }
    rr(c,-54,-31,108,62,6,null,pCol,4.5)
   });
   const barY=Math.max(84,Y-52);
   rr(c,X-46,barY-13,92,20,8,'#0a182be6',pCol,1.5);
   T(inBull?'PERFECT!':'ALIGNED',X,barY-3,12,pCol);
   R(X-34,barY+10,68,6,dark);R(X-34,barY+10,68*holdFrac,6,pCol)
  }
  R(0,0,960,56,dark);
  rr(c,16,10,69,36,10,gold);T((level+1)+' / '+lots.length,50,29,20,dark);
  T(lot[0],100,29,22,'white','left');
  const kink=tow&&cos(car.a-car.boat.a)<.48;
  T(inside?(align?(inBull?'Perfect align — release to park!':'Release to park'):'Face the arrows'):kink?'Pull forward to straighten':lot[4],459,29,19,kink?gold:inBull&&inside&&align?gold:mint);
  T(hits?'★ '+hits+(hits===1?' bump':' bumps'):'★ Clean',739,29,19,hits?'#fb927c':gold);
  T('★ '+Math.max(0,lot[1]-elapsed).toFixed(1)+' s',878,29,19,elapsed>lot[1]?'#92a5b8':gold);
  R(0,445,960,95,dark);
  for(let [i,x] of [13,156,671,814].entries()){
   let pressed=held(i)||(i<2?(i?w>0:w<0):(i===2?ay()>0:ay()<0));
   let col=['#83beff','#83beff','#ffab82',mint][i];
   rr(c,x,456,133,73,16,pressed?col:'#213954',col,2);
   if(i<2)at(x+66,493,i?0:pi,()=>P(pressed?dark:col,-17,-7,0,-7,0,-19,21,0,0,19,0,7,-17,7));
   else T(i===2?'REV':'DRIVE',x+66,495,22,pressed?dark:col)
  }
  // Crisp automotive D / R / P gear selector badge
  const activeGear=(grade||(inside&&align&&abs(v)<2))?'P':gear<0?'R':'D';
  rr(c,300,455,120,34,10,'#081526','#2c4a6b',1.5);
  ['P','R','D'].forEach((gChar,idx)=>{
   const gx=321+idx*39,on=activeGear===gChar;
   const gCol=gChar==='P'?mint:gChar==='R'?'#ff6b6b':'#66c8ff';
   if(on)rr(c,gx-16,459,32,26,7,gCol,'#ffffff88',1.2);
   T(gChar,gx,473,18,on?dark:'#526b87')
  });
  T(Math.round(abs(v)*.24)+' km/h',360,504,17,'#e6f4ff');
  T(tow?'Hitch '+Math.round(Math.acos(clamp(cos(car.a-car.boat.a),-1,1))*180/pi)+'°':ticket?'★ +350':'★ Ticket',360,526,14,kink?'#ff845b':gold);
  rr(c,428,457,104,70,14,'#ffffff10','#ffffff35');T('Retry',480,493,19);
  at(598,491,w*2.5,()=>{D(0,0,27,null,27,'#c9dfef',5);L('#c9dfef',5,-27,0,27,0);L('#c9dfef',5,0,0,0,27);D(0,-27,5,gold)});
  if(grade){
   R(0,0,960,540,'#0713299e');rr(c,270,134,420,244,23,dark,'#73fbca',2);
   T(bull?'Bullseye!  +250':lot[0]+' parked!',480,170,27,bull?gold:mint);
   for(let i=1;i<=3;i++)T('★',480+(i-2)*61,219,51,i<=grade?gold:'#405570');
   T(elapsed.toFixed(1)+'s   ·   '+hits+(hits===1?' bump':' bumps')+'   ·   +'+points+' pts',480,269,20);
   rr(c,295,299,152,56,12,'#28415e');T('Retry',371,327,20);
   rr(c,465,299,200,56,12,mint);T(level===lots.length-1?'Finish ↵':'Next lot ↵',565,327,20,dark)
  }
 }
 setup();return {update,draw,key,pointer,touch,cancel}
}

// === playalpine ===
function playalpine(g){
 const {c,pi,R,D,L,P,G,T,at,ax,action}=spTools(g), night=!!g.mode;
 const end=night?1200:900, gold=night?12000:8000, ink='#11264b',mint='#36f6e4',lemon='#ffed4c';
 let d=0,x=0,v=0,z=0,w=0,spin=0,rail=null,life=3,combo=0,score=0,stun=0,over=false,chain=0,clock=0,buf=0,last=0,bank=0,bigAir=false;
 let gripping=false,held=0,caught=0,shield=false,fromRail=false,turbo=0,lastTurnTick=0;
 const inputs=new Map(),items=[],trail=[],spray=[],flares=[];
 function add(t,u,s){items.push({t,u,s})}
 for(let s=33,j=0;s<end-35;s+=(night?25:29),j++){
  const u=j?[-4,0,4][Math.floor(gameRoll()*3)]:0;
  const type=['boost','star','rail','rock','boost','log','star','rail','boost','rock','log','star'][j%12];
  if(type==='star'){
   for(let i=0;i<4;i++)add(type,u+(u>0?-1:1)*i*1.25,s+i*4)
  }else add(type,u,s);
  if(type==='boost'){
   const dir=u?-Math.sign(u):(j%3===1?-1:1);
   const pace=(night?23:17)+7*s/end;
   for(const t of [.4,.83]){
    const offset=t<.5?.48:(night?2.8:2.35);
    // Match each target to the ramp's ballistic arc at local race speed.
    items.push({t:'hoop',s:s+pace*t,u:u+dir*offset,h:15*t-12*t*t,dir,first:t<.5})
   }
  }
  if(type==='rock'||type==='log'){
   if(night||j>12)add('rock',u===0?(j%2?4:-4):0,s);
   add('star',u===0?(j%2?-4:4):-u,s);
  }else if(night&&j>0&&type!=='star')add('rock',u===4?-4:4,s);
 }
 add('finish',0,end);
 items.sort((a,b)=>a.s-b.s);
 const slope=u=>Math.max(0,Math.abs(u)-5)**2*.34;
 function pt(u,s,h=0){
  const k=13/(13+s-d);
  return [480+(u*42-x*12)*k,142+(263-36*(h+slope(u)))*k,k]
 }
 function earn(val,name,trick=false){
  if(trick){combo=Math.min(5,combo+1);chain=4;val*=combo}
  score+=val;g.score(score);
  const [a,b]=pt(x,d,z);
  if(name)g.popup(a,b-110,name+' +'+val,lemon);
  g.burst(a,b,lemon,10);g.fx('score')
 }
 function launch(power){
  fromRail=!!rail;held=caught=0;gripping=false;lastTurnTick=0;
  if(power===15)v*=.28;
  bigAir=power>12;rail=null;w=power;z=Math.max(z,.02);spin=0;buf=0;g.fx('jump');
  const [a,b]=pt(x,d,z);
  if(bigAir)g.ring?.(a,b,'#ff944d',68)
 }
 function land(turns,slide=false){
  const grab=held>=.25&&!gripping;
  let name=slide?'Grind':bigAir?'Big air':'Spin';
  let val=slide?70+turns*110:turns*(bigAir?150:80);
  if(grab){
   g.medal(0);
   if(caught===2){shield=true;g.medal(1)}
   if(fromRail&&turns>=2)g.medal(2);
   name=caught===2?'Shield!':slide?'Grab grind':'Grab';
   val+=50+Math.floor(held*10)*10+caught*80;
  }else if(gripping&&held>=.25){
   g.popup(pt(x,d)[0],pt(x,d)[1]-65,'Late release','#ff865e')
  }
  if(val){
   earn(val,(turns?turns*180+'° ':'')+name,true);
   const [la,lb]=pt(x,d,z);
   turbo=Math.min(1,.58+turns*.16+(grab?.28:0));
   g.ring?.(la,lb,grab?mint:lemon,112);
   g.ring?.(la,lb,'#ffffff',64);
   g.flash?.(grab?mint:lemon,.15);
   g.note?.(67,.15,'triangle',.25);
   g.note?.(74,.2,'triangle',.24);
   if(grab||turns>=2)g.note?.(79,.28,'triangle',.28)
  }else g.fx('click');
  fromRail=gripping=bigAir=false;held=caught=0;lastTurnTick=0
 }
 function hit(){
  if(stun)return;
  fromRail=gripping=bigAir=false;held=caught=0;turbo=0;lastTurnTick=0;
  if(shield){
   shield=false;stun=.68;
   const [a,b]=pt(x,d,z);
   g.burst(a,b,mint,26);g.ring?.(a,b,mint,92);g.fx('jump');g.popup(a,b-100,'Shield save!',mint);
   return
  }
  stun=1.45;combo=0;life--;v=0;rail=null;spin=0;w=z=0;
  const [a,b]=pt(x,d);
  g.shake(6);g.fx('hit');g.burst(a,b,'#fff',30);g.popup(a,b-100,'WIPEOUT','#ff5a54');
  if(!life){over=true;g.over('Wipeout!',Math.floor(d)+' m ridden')}
 }
 function update(dt){
  if(over)return;
  clock+=dt;stun=Math.max(0,stun-dt);bank-=dt;chain-=dt;turbo=Math.max(0,turbo-dt*1.15);
  if(chain<=0)combo=0;
  let input=ax();for(const i of inputs.values())if(i)input=i;
  const speed=(night?23:17)+7*d/end,ds=speed*dt*(stun>1?.5:1);
  d+=ds;
  let air=z>0&&!rail;
  if(stun>1)input=0;
  if(buf>0&&!air&&stun<=1){launch(10.7);air=true}
  buf-=dt;
  gripping=air&&(g.down('Space')||g.down('Enter')||g.down('ArrowUp')||g.down('KeyW')||Array.from(inputs.values()).includes(0));
  if(gripping)held+=dt;
  if(rail){
   x=rail.u;v=0;
   if(d>=rail.s+14){rail=null;w=0;air=true;earn(100,'Slide',true)}
  }else{
   v+=(input*(air?(gripping?4.2:3):11)-v)*dt*(air?(gripping?5.5:2.3):10);
   x=clamp(x+v*dt,-8,8);
   if(!air&&Math.abs(x)>7.78&&bank<=0&&stun===0){
    v=-Math.sign(x)*11;bank=1.9;launch(13);g.popup(...pt(x,d).slice(0,2),'Pipe air!',mint)
   }
  }
  if(air){
   if(input)spin+=input*dt*480;
   else spin+=clamp(Math.round(spin/180)*180-spin,-dt*820,dt*820);
   const turnNow=Math.floor(Math.abs(spin)/180);
   if(turnNow>lastTurnTick){
    lastTurnTick=turnNow;
    const [sa,sb]=pt(x,d,z);
    g.note?.(64+turnNow*4,.09,'sine',.18);
    g.ring?.(sa,sb-34,gripping?mint:lemon,44)
   }
   w-=24*dt;z+=w*dt;
   if(z<=0){
    let turns=Math.round(spin/180);
    z=w=0;
    if(Math.abs(turns*180-spin)>(night?38:52))hit();
    else land(Math.abs(turns));
    spin=0
   }
  }
  for(const o of items){
   if(o.s>d+1)break;
   if(o.used||o.s<d-(o.t==='rail'?13:1))continue;
   let gap=Math.abs(o.u-x);
   if(o.t==='rail'){
    if(!stun&&gap<.95&&d>=o.s&&z<.84&&w<=0){
     const spins=Math.abs(Math.round(spin/180));rail=o;o.used=true;z=.8;spin=w=v=0;x=o.u;land(spins,true)
    }
   }else if(o.s<=d){
    o.used=true;
    if(stun)continue;
    if(o.t==='hoop'&&gap<1.48&&Math.abs(z-o.h)<1.65){
     const [a,b]=pt(o.u,o.s,o.h+1);
     if(gripping)caught++;
     score+=60;g.score(score);g.fx('score');g.burst(a,b,gripping?mint:lemon,18);
     g.ring?.(a,b,gripping?mint:lemon,88);
     g.note?.(caught>=2?84:caught===1?79:74,.25,'triangle',.34);
     g.note?.(caught>=2?91:81,.22,'sine',.2);
     if(gripping)g.flash?.(mint,.14);
     if(!gripping)g.popup(a,b-62,'Hoop +60',lemon)
    }
    if(o.t==='star'&&gap<1.4&&z<2.2){earn(60,'');g.note?.(76,.1,'sine',.18)}
    if(o.t==='boost'&&gap<1.86&&z<1.3)launch(15);
    if((o.t==='rock'&&gap<1.32&&z<1.05)||(o.t==='log'&&gap<2.35&&z<.85))hit()
   }
  }
  // Carving snow rooster-tail spray & spinning trick grab flare trail
  const [ra,rb]=pt(x,d,z);
  if(!air&&!rail&&stun<=1){
   const carve=Math.min(1,Math.abs(v)/10);
   const nSpray=carve>.22?3:turbo>0?2:1;
   for(let i=0;i<nSpray;i++){
    const dir=Math.abs(v)>.6?-Math.sign(v):(i%2?1:-1);
    spray.push({
     x:ra+dir*(16+Math.random()*24)+(Math.random()-.5)*10,
     y:rb-2+Math.random()*6,
     vx:dir*(55+carve*165)+(Math.random()-.5)*46,
     vy:-(42+carve*105+Math.random()*44+(turbo>0?32:0)),
     r:2.6+carve*4.2+Math.random()*2.5,
     life:.34+carve*.22,max:.34+carve*.22,
     col:turbo>0&&i===0?mint:Math.random()<.28?(night?'#d9d2ff':'#ffebd2'):'#ffffff'
    })
   }
  }
  if((air&&(gripping||held>=.25||Math.abs(spin)>20))||rail||turbo>0){
   flares.push({
    x:ra,y:rb-(air?32:12),
    life:.32,max:.32,
    col:gripping||held>=.25?mint:rail?lemon:turbo>0&&!air?mint:'#ffb347',
    r:gripping?16:air?12:10
   })
  }
  for(let i=spray.length-1;i>=0;i--){
   const p=spray[i];p.life-=dt;
   if(p.life<=0){spray.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=310*dt
  }
  if(spray.length>140)spray.splice(0,spray.length-140);
  for(let i=flares.length-1;i>=0;i--){
   const f=flares[i];f.life-=dt;f.y+=dt*22;
   if(f.life<=0)flares.splice(i,1)
  }
  if(d-last>.45){last=d;if(!z)trail.push([x,d])}
  while(trail.length&&trail[0][1]<d-5)trail.shift();
  if(!over&&d>=end){
   over=true;score+=life*350;g.score(score);
   g.over(score>=gold?'Gold medal!':score>=gold*.65?'Silver medal!':'Bronze medal!',end+' m • '+life*350+' finish bonus')
  }
 }
 function landscape(){
  // Crisp Alto's Odyssey alpine sunset lighting gradients
  R(0,0,960,230,night?G(0,196,'#0b0c2e','#34216e','#993b8b','#ff6e91'):G(0,196,'#1b2d6e','#6d3f83','#e86c64','#ffae5c','#ffeaa7'));
  const sun=687-x*2,sunY=night?88:112;
  // Subtle alpine aurora ribbons in Night Jam, warm sunset rays in Sunrise
  if(night){
   for(let k=0;k<3;k++){
    c.save();c.globalAlpha=.16;
    const pts=[];for(let i=0;i<=12;i++)pts.push(i*80,44+k*18+Math.sin(i*.7+clock*.8+k*2)*14);
    L(k===1?'#7c6bff':mint,18-k*4,...pts);
    c.restore()
   }
  }else{
   for(let k=-2;k<=2;k++){
    P('rgba(255,232,163,0.065)',sun,sunY,sun+k*120-70,210,sun+k*120+45,210)
   }
  }
  for(let j=5;j>0;j--)D(sun,sunY,j*25,night?'#ff9fd218':'#ffd57a24');
  D(sun,sunY,32,night?'#fff2fa':G(sunY-32,sunY+32,'#fffce0','#ffd275'));
  for(let i=0;i<38;i++){
   let a=((i*263+clock*6)%1140)-95,b=58+i*17%84;
   if(night)D(a,b,1.2+(i%3)*.5,'#ffffffcc');
   else D(a,b,16+i%6*7,'#ffe4bf55',1.5+i%4)
  }
  for(let l=0;l<2;l++)for(let i=-1;i<=7;i++){
   let a=i*178+((i*73)%66)-l*56-x*(2+l)-d*(.016+l*.04),b=70+((i+2)*43)%64+l*34;
   const pale=night?'#cfa9f7':(l?'#ffe9d6':'#ffd8be');
   const dark=night?['#5e3b9e','#2c255e'][l]:['#5d4d88','#323b70'][l];
   P(dark,a-182,205,a,b,a+152,205);
   P(pale,a-182,205,a,b,a-24,b+53,a-41,b+48,a-75,b+88,a-59,b+56);
   P(pale,a,b,a+56,b+(205-b)*.37,a+20,b+20,a+28,b+40,a-3,b+10);
   P(night?'#ffa0cc38':'#ffcf8c42',a-2,b+24,a+34,197,a-26,197)
  }
  R(0,185,960,355,night?G(185,520,'#b3a0fb','#566fc4','#364a94'):G(185,510,'#ffd9c2','#f1f7ff','#cde7ff'));
  function strip(u,U,col){
   const a=pt(u,d-5),b=pt(U,d-5);
   P(col,480,142,...a.slice(0,2),...b.slice(0,2))
  }
  strip(-5,5,night?'#d0dcff4a':'#fff5eb78');
  for(const i of [-1,1]){
   for(let j=0;j<12;j++)strip(i*(5+j/4),i*(5+(j+1)/4),night?'rgba(45,62,155,'+(.045*j)+')':'rgba(65,105,180,'+(.042*j)+')');
   strip(i*7.9,i*8.15,lemon);strip(i*4.93,i*5,night?'#ded6ff':'#ffbe8a');
   for(let j=0;j<3;j++)strip(i*(2+j),i*(2+j+.032),'#5084af28')
  }
  for(let j=Math.floor((d+110)/5);j*5>d-5;j--){
   for(let i of [-1,1]){
    const s=j*5;
    let [a,b,k]=pt(i*8,s);
    if(a<-160||a>1120)continue;
    let u=a+i*(49+Math.sin(j*15)*24)*k;
    at(u,b+29*k,0,()=>{
     c.scale(k,k);
     for(let h=0;h<3;h++){
      const q=60-h*12,H=-h*54;
      P(night?'#212049':'#1e3a60',-q,H,0,H-114,q,H);
      P(night?'#8a7cc4':'#ffe3cc',-q*.8,H-21,0,H-114,q*.68,H-37,0,H-62)
     }
    });
    if(j%2===0){L(ink,k*5,a,b,a,b-50*k);P(j%4?mint:'#ff555c',a,b-50*k,a+25*k,b-42*k,a,b-31*k)}
   }
  }
  for(let j=Math.floor((d+75)*2);j>d*2-9;j--){
   const u=Math.sin(j*251.84)*5,[a,b,k]=pt(u,j/2);
   L('#4689af47',1.6*k,a,b,a+(a-480)*.015,b+3*k)
  }
  // Carved snowboard track edges in snow
  for(let idx=0;idx<trail.length;idx++){
   let [a,b,k]=pt(...trail[idx]);
   D(a,b,13*k,'#539acc45',5.5*k);
   D(a-11*k,b,4*k,'#ffffffcc',4.5*k);
   D(a+11*k,b,3*k,'#c8ebffaa',3.5*k)
  }
 }
 function object(o){
  if(o.s>d+113||o.s<d-(o.t==='rail'?19:4)||(o.t==='star'&&o.used))return;
  const [a,b,k]=pt(o.u,Math.max(o.s,d-5));
  if(o.t==='hoop'){
   if(o.used||o.s>d+65)return;
   const h=b-(o.h+1.06)*36*k;
   at(a,h,0,()=>{
    c.scale(k,k);
    const col=gripping?mint:lemon;
    const aura=c.createRadialGradient(0,0,40,0,0,90);
    aura.addColorStop(0,gripping?'rgba(54,246,228,0.28)':'rgba(255,237,76,0.26)');
    aura.addColorStop(1,'rgba(54,246,228,0)');
    D(0,0,90,aura);
    D(0,0,65,'#54ffff18',66,ink,12);
    c.shadowColor=col;c.shadowBlur=16;
    D(0,0,65,null,66,col,7);
    c.shadowBlur=0;
    D(0,0,61,null,62,'#ffffff99',2);
    for(let j=0;j<8;j++){
     const t=j*pi/4+clock*1.4;
     D(65*Math.cos(t),66*Math.sin(t),4.8,'#fff')
    }
    if(o.first){
     const dir=o.dir;
     for(let i=0;i<2;i++){
      const u=(82+i*19)*dir;
      for(const [color,width] of [[ink,12],[col,6]])L(color,width,u,-15,u+dir*12,0,u,15)
     }
    }else P(lemon,0,-20,6,-6,20,0,6,6,0,20,-6,6,-20,0,-6,-6)
   });return
  }
  if(o.t==='rail'){
   const [A,B,K]=pt(o.u,o.s+14);
   for(let j=0;j<=14;j+=7){
    if(o.s+j<d-5)continue;
    let [m,n,q]=pt(o.u,o.s+j);L(ink,10*q,m,n,m,n-31*q)
   }
   for(let [size,col] of [[13,ink],[8,'#079dff'],[4,mint]]){
    const W=size*k,V=size*K;
    P(col,a-W,b-29*k,A-V,B-29*K,A+V,B-29*K,a+W,b-29*k);
   }
   D(a,b-29*k,13*k,mint,6*k);return
  }
  at(a,b,0,()=>{
   c.scale(k,k);D(0,0,50,'#304c863d',9);
   if(o.t==='boost'){
    P(ink,-85,2,85,2,72,-53,-72,-53);
    P('#ff702a',-80,0,80,0,69,-49,-69,-49);
    for(let i=0;i<2;i++)L('#fff88d',7,-39,-7-i*19,0,-22-i*19,39,-7-i*19)
   }else if(o.t==='rock'){
    P(ink,-49,0,-34,-35,-4,-55,23,-45,47,0);
    P('#526184',-49,0,-34,-35,-4,-55,4,-17);
    P('#f7ffff',-36,-30,-5,-56,24,-46,32,-29,4,-39,-13,-28);
    L('#ff6050',7,-12,-23,8,-4);L('#ff6050',7,8,-23,-12,-4)
   }else if(o.t==='log'){
    rr(c,-86,-32,172,32,8,'#86382b',ink,4);
    for(let j=-77;j<80;j+=26)L('#ffb959',9,j,-24,j+13,-5);
    L('#fff',7,-82,-32,82,-32)
   }else if(o.t==='finish'){
    for(let i of [-1,1])L(ink,10,i*310,0,i*310,-173);
    R(-310,-171,620,53,ink);T('F I N I S H',0,-144,34,lemon)
   }else{
    c.translate(0,-37+Math.sin(clock*5+o.s)*5);
    D(0,0,20,lemon,20,'#ff8c00',4);
    P('#fff',0,-16,5,-5,16,0,5,5,0,16,-5,5,-16,0,-5,-5)
   }
  })
 }
 function rider(a,b){
  const rot=spin*pi/180,face=Math.cos(rot),turn=v/11;
  at(a,b,(gripping?-.34:turn*.18)+Math.sin(rot)*.22,()=>{
   c.globalAlpha=stun&&Math.sin(stun*27)>0?.43:1;
   c.scale((face<0?-1:1)*(.63+.37*Math.abs(face)),1);
   rr(c,-56,-9,112,16,8,ink);rr(c,-55,-9,110,11,6,lemon);
   L('#ff435d',6,25,-7,31,1);L('#ff435d',6,33,-7,39,1);
   c.lineCap='round';c.lineJoin='round';
   if(z)c.translate(0,gripping?14:5);
   for(let i of [-1,1]){
    L(ink,16,i*20,-11,i*16+5,-27,0,-35);
    L('#425284',6,i*20,-14,i*16+5,-28);
    if(gripping&&i===1){
     L(ink,17,14,-55,35,-42,39,-20);L('#ff7540',12,14,-55,35,-42,39,-25);
     D(39,-20,6,mint);continue
    }
    L(ink,14,i*12,-56,i*36,-40-(z?24:0),i*53,-42+(z? -30*i:turn*18));
    L('#ff7540',13,i*11,-56,i*36,-40-(z?24:0),i*45,-42+(z?-25*i:turn*18))
   }
   rr(c,-22,-68,44,37,10,G(-68,-30,'#ffba36','#fa3e2e'),ink,3);
   if(face>0){rr(c,-19,-62,23,26,7,ink);rr(c,-16,-58,17,13,5,'#485688');L(mint,3,-13,-43,-3,-43)}
   P(mint,-5,-66,-44,-78+6*Math.sin(clock*11),-58,-70,-40,-69,1,-59);
   D(0,-79,22,ink,21);D(-2,-82,18,'#ff4d30',16);
   L('#ffcb4a',5,-13,-90,-5,-94,3,-94);
   rr(c,-18,-85,41,19,8,ink);
   rr(c,face<0?-17:-4,-82,face<0?37:25,12,5,G(-82,-70,'#fff',mint,'#0096dd'))
  })
 }
 function draw(){
  landscape();
  for(let i=items.length-1;i>=0;i--)object(items[i]);
  const [a,b]=pt(x,d,z);D(a,pt(x,d)[1],51,'#12286c49',10);
  // Clean-landing turbo ground aura ring under snowboard
  if(turbo>0){
   c.save();c.globalAlpha=turbo*.7;
   const tr=52+(1-turbo)*36;
   D(a,pt(x,d)[1],tr,null,tr*.24,mint,4);
   D(a,pt(x,d)[1],tr*.75,null,tr*.18,'#ffffff',2);
   c.restore()
  }
  // Spinning trick grab flare ribbon trail
  if(flares.length>1){
   c.save();c.lineCap='round';c.lineJoin='round';
   for(let i=1;i<flares.length;i++){
    const f0=flares[i-1],f1=flares[i],u=f1.life/f1.max;
    c.globalAlpha=u*.42;
    L(f1.col,f1.r*u*1.7,f0.x,f0.y,f1.x,f1.y);
    c.globalAlpha=u*.85;
    L('#ffffff',Math.max(1.5,f1.r*u*.48),f0.x,f0.y,f1.x,f1.y)
   }
   for(let i=0;i<flares.length;i+=2){
    const f=flares[i],u=f.life/f.max,sr=5*u;
    c.globalAlpha=u*.9;
    P('#ffffff',f.x,f.y-sr*2,f.x+sr*.6,f.y-sr*.6,f.x+sr*2,f.y,f.x+sr*.6,f.y+sr*.6,f.x,f.y+sr*2,f.x-sr*.6,f.y+sr*.6,f.x-sr*2,f.y,f.x-sr*.6,f.y-sr*.6)
   }
   c.restore()
  }
  // Carving snow rooster-tail spray behind snowboard
  for(const p of spray){
   const u=p.life/p.max;
   c.save();c.globalAlpha=u*.88;
   D(p.x,p.y,p.r*(.5+.6*u),p.col);
   c.restore()
  }
  if(shield){
   D(a,b-43,69,'#34ffe534',71,mint,4);
   for(let j=0;j<5;j++){
    const t=j*2*pi/5+clock*2;
    D(a+69*Math.cos(t),b-43+71*Math.sin(t),4,'#fff')
   }
  }
  if(rail||gripping)for(let j=0;j<12;j++){
   let t=(clock*3+j/12)%1;
   D(a+(j%2?-1:1)*(36+t*38),b+3+33*t-8*Math.sin(t*pi),4-3*t,rail?lemon:mint)
  }
  rider(a,b);
  if(z&&!rail){
   const safe=Math.abs(spin-Math.round(spin/180)*180)<=(night?38:52);
   const warn=gripping&&w<0&&z<3.55;
   const label=warn?'RELEASE':gripping?'GRAB':held>=.25?'SET':'';
   const span=label?93:49;
   rr(c,a-span,b+18,span*2,34,11,ink);
   T(Math.abs(Math.round(spin))+'°',a-(label?50:0),b+35,20,safe?mint:'#ff7661');
   if(label)T(label,a+33,b+35,18,warn?'#ff9262':held>=.25?mint:lemon);
   if(bigAir&&z>1.25)for(let j=0;j<2;j++)D(a-13+26*j,b+65,9,j<caught?mint:ink,9,ink,3)
  }
  // Turbo speed lines along viewport edges after a clean trick landing
  if(turbo>0){
   c.save();c.globalAlpha=turbo*.45;
   for(let i=0;i<14;i++){
    const ang=(i/14)*pi*2+clock*.5,r0=280+((i*37+clock*420)%140),r1=r0+95;
    L(i%2?mint:lemon,2.2,480+Math.cos(ang)*r0,260+Math.sin(ang)*r0*.62,480+Math.cos(ang)*r1,260+Math.sin(ang)*r1*.62)
   }
   c.restore()
  }
  for(let j=0;j<42;j++){
   let u=(j*93+clock*17)%960,b=(j*163+clock*(24+j%5*11))%540;
   D(u,b,j%3+.7,'#ffffffac')
  }
  rr(c,16,14,222,55,18,ink);T('♥'.repeat(life),65,42,23,'#ff6975');T(combo?'×'+combo+' LINK':'×1',178,40,20,mint);
  if(combo)rr(c,139,56,76*chain/4,4,2,mint);
  rr(c,257,14,440,55,18,ink);
  T(Math.floor(d)+' / '+end+' m',279,42,19,'#fff','left');
  rr(c,425,37,245,10,5,'#455278');rr(c,425,37,Math.max(10,245*d/end),10,5,lemon);
  rr(c,714,14,230,55,18,ink);T(score+' / '+gold,842,42,21,lemon);D(744,42,12,lemon,12,'#ff981e',3);D(740,38,4,'#fff');
  for(let i of [-1,1]){
   let u=480+i*390;
   rr(c,u-68,451,136,72,21,ink+'ce');
   L('#fff',7,u+12*i*-1,467,u+10*i,487,u-12*i,507)
  }
  const warn=gripping&&w<0&&z<3.55;
  rr(c,393,451,174,72,23,warn?'#ff9164':gripping?mint:lemon,ink,4);
  T(warn?'RELEASE':z&&!rail?(gripping?'GRAB':'HOLD GRAB'):'JUMP',480,488,z&&!rail?23:27,ink);
  const tip=d<33?'Ramp ahead  •  Hold Jump in air to grab':
    d<72?'Grab both rings  •  Release before landing':
    rail?'Jump off the rail and spin':d<88?'Hold a turn to spin  •  Let go to align':'';
  if(tip&&(!z||rail)){rr(c,246,82,468,39,17,ink+'e5');T(tip,480,102,20)}
 }
 function key(k){if((action(k)||k==='ArrowUp'||k==='KeyW')&&(!z||rail))buf=.14}
 function touch(t,u,b,id){
  if(t==='up'||t==='cancel')inputs.delete(id);
  else if(t==='down'||inputs.has(id)){
   if(t==='down'&&Math.abs(u-480)<110&&(!z||rail))buf=.14;
   inputs.set(id,Math.abs(u-480)<110?0:u<480?-1:1)
  }
 }
 function pointer(t,u,b){touch(t,u,b,-1)}
 function cancel(){inputs.clear();buf=0}
 return {draw,update,key,pointer,touch,cancel}
}

// === playstars ===
function playstars(g){
 const {c,R,D,L,P,G,T,at,ax}=spTools(g),hard=g.mode===1;
 // The elevation samples are spaced 80 units apart. The course reverses on alternate runs.
 const routes=[
 ['Lyra',60,190,123,640,380,108,[308,373,349,395,430,385,414,380,380,380,424,309,266],[],[398,205]],
 ['Umbra',77,104,194,800,354,89,[340,378,400,325,248,265,360,401,412,354,354,354,306],[],[345,150],[635,302]],
 ['Triton',68,108,113,800,389,83,[415,373,370,409,419,344,332,364,389,389,389,389,261],[44,52,42,104,215,185,100,124,240,192,132,111,60],[327,276],[616,313]],
 ['Zora',95,95,295,800,293,74,[380,427,401,310,215,247,398,415,376,293,293,293,215],[168,169,99,54,55,80,193,244,150,80,63,124,164],[322,138],[562,337]],
 ['Kestrel',88,97,149,800,413,68,[259,293,379,409,391,327,229,297,382,413,413,413,331],[64,60,115,226,189,104,66,91,212,259,195,130,116],[236,310],[489,139],[704,332]],
 ['Nix',105,105,273,800,258,59,[380,432,355,250,203,297,409,413,390,258,258,258,178],[223,159,81,58,58,117,239,262,191,94,64,103,70],[308,134],[546,341],[715,188]],
 ['Caldera',113,95,130,800,394,55,[316,291,340,392,377,287,226,245,332,394,394,394,266],[73,58,146,232,239,149,82,67,138,237,248,221,121],[267,309],[505,149],[736,309]]
 ];
 const palettes=[
 ['#120e39','#553293','#f58da9','#83efff','#5b4395','#262054'],
 ['#130b30','#9c3a76','#ffb162','#ffd399','#a65368','#471947'],
 ['#050e34','#274594','#5cedee','#82fffa','#3671a2','#102754']
 ];
 const mint='#6affd0',orange='#ffbd53',red='#ff7066',cyan='#4ef2ff',safeGreen='#4ade80',held=new Map();
 const lights=Array.from({length:148},()=>[rand(0,960),rand(55,400),rand(.5,1.8)]);
 let stage=0,lives=hard?3:4,time=0,total=0,wait=0,landed=false,running=false,reason='';
 let x,y,vx,vy,side,lift,fuel,px,py,width,gravity,bed,roof,limitX,limitY,cells,flip;
 const pink='#ff88da';
 const posts=[[309,475],[206,438,640],[252,464,629],[205,420,624],[227,400,634],[201,414,627],[214,397,630]];
 let bases,bags,mail,flash,exhaust=[],dust=[],landSparks=[];
 const mirror=v=>flip?960-v:v;
 function reset(){
  flip=stage%2;
  const [name,f,sx,sy,dx,dy,w,floor,ceil,...items]=routes[stage];
  x=mirror(sx);y=sy;px=mirror(dx);py=dy;width=w;gravity=f;
  bed=flip?floor.slice().reverse():floor;roof=(flip?ceil.slice().reverse():ceil).map(h=>Math.max(53,h-24));
  cells=items.map(([a,b])=>({x:mirror(a),y:b,got:false}));
  bases=posts[stage].map(a=>({x:mirror(a),done:false,inbound:false}));
  bags=[];exhaust=[];dust=[];landSparks=[];mail=bases.length+(hard?1:2);flash=0;
  limitX=hard?39:stage<2?78:58;limitY=hard?54:stage<2?98:73;
  vx=vy=side=wait=0;fuel=100;lift=running=landed=false;held.clear()
 }
 reset();
 function touch(type,a,b,id){
  if(type==='up'||type==='cancel'){held.delete(id);return}
  if(wait||type==='move'&&!held.has(id))return;
  if(b>=440&&a>=634&&a<779){
   if(type==='down')sendMail();
   held.set(id,0);return
  }
  held.set(id,b<440?(a<320?-1:a<640?1:2):(a<155?-1:a<325?1:a>=779?2:0))
 }
 function pointer(type,a,b){touch(type,a,b,0)}
 function cancel(){held.clear();lift=false;side=0}
 function height(line,a){
  a=clamp(a,0,959.999)/80;let i=Math.floor(a);
  return line[i]+(line[i+1]-line[i])*(a-i)
 }
 // Both the sight and the falling package follow this same sampled trajectory.
 function flight(){
  const dx=.64*vx,dy=62+Math.max(vy,0)*.4,arc=[];
  let a=x,b=y+15;
  for(let i=0;i<=90;i++){
   const u=i/60;
   a=x+dx*u;b=y+15+dy*u+(160+gravity*.5)*u*u;
   arc.push([a,b]);
   if(a<0||a>960||b>=height(bed,a)-8)break
  }
  const post=bases.find(p=>!p.done&&!p.inbound&&Math.abs(p.x-a)<(hard?31:39));
  return {arc,post,age:0}
 }
 function sendMail(){
  if(wait||!running||!mail||flash>0)return;
  let bag=flight();
  if(bag.post)bag.post.inbound=true;
  bags.push(bag);mail--;flash=.17;g.fx('shoot')
 }
 function deliver(bag){
  const [a,b]=bag.arc[bag.arc.length-1];
  if(bag.post){
   bag.post.done=true;bag.post.inbound=false;
   g.medal(0);fuel=Math.min(100,fuel+14);g.fx('score');g.burst(a,b,mint,15);
   g.ring?.(a,b,mint,58);g.note?.(74,.16,'triangle',.25);
   g.popup(bag.post.x,b-28,hard?'Post +500':'Post +250',mint)
  }else{
   g.burst(a,b,pink,7);g.popup(a,b-22,'Miss',pink)
  }
 }
 function finish(ok,label){
  landed=ok;running=false;wait=ok?1.95:1.55;cancel();
  if(ok){
   y=py-18;
   // Settle any last-second drops before computing the landing award.
   for(let bag of bags)deliver(bag);
   bags=[];
   let points=500+stage*100+Math.round(fuel*4)+cells.filter(v=>v.got).length*150;
   const perfect=Math.abs(x-px)<width*.4&&vy<limitY*.65&&Math.abs(vx)<limitX*.65;
   const served=bases.filter(p=>p.done).length;
   points+=served*250;
   if(served===bases.length){
    g.medal(1);points+=250;
    if(perfect&&served===3)g.medal(2)
   }
   if(perfect)points+=300;
   if(hard)points*=2;
   g.score(total+=points);g.fx('clear');g.burst(x,y,mint,28);g.burst(x,py,orange,22);
   g.ring?.(x,py,mint,132);g.ring?.(x,py,orange,86);g.flash?.(mint,.22);
   g.note?.(60,.18,'triangle',.25);g.note?.(67,.22,'triangle',.25);g.note?.(72,.3,'triangle',.3);g.note?.(76,.36,'triangle',.28);
   // Celebratory EAGLE HAS LANDED spark fountains from landing pad beacons & struts
   for(let i=0;i<36;i++){
    const src=i<12?px-width:i<24?px+width:x;
    const ang=-Math.PI/2+(Math.random()-.5)*1.25;
    const spd=90+Math.random()*175;
    landSparks.push({x:src,y:py-4,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,life:.85+Math.random()*.75,max:1.5,col:[mint,orange,'#ffffff',cyan][i%4],r:2+Math.random()*2.5})
   }
   reason=(perfect?'Precision drop':'Parcel delivered')+'  +'+points
  }else{
   bags=[];lives--;reason=label;g.fx('boom');g.shake(6);g.burst(x,y,'#ff9552',34);g.ring?.(x,y,red,96)
  }
 }
 function update(dt){
  time+=dt;
  // Tick exhaust, lunar regolith dust, and landing celebration sparks even during wait
  for(let i=exhaust.length-1;i>=0;i--){
   const p=exhaust[i];p.life-=dt;
   if(p.life<=0){exhaust.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*10
  }
  for(let i=dust.length-1;i>=0;i--){
   const p=dust[i];p.life-=dt;
   if(p.life<=0){dust.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy+=45*dt;p.r+=dt*7
  }
  for(let i=landSparks.length-1;i>=0;i--){
   const p=landSparks[i];p.life-=dt;
   if(p.life<=0){landSparks.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=210*dt
  }
  if(wait){
   wait-=dt;if(wait>0)return;
   wait=1;
   if(!lives){g.over('Fleet grounded',stage+' of 7 deliveries · '+reason);return}
   if(landed&&stage===6){g.over('Route complete','Seven parcels delivered');return}
   if(landed)stage++;
   reset();return
  }
  flash=Math.max(0,flash-dt);
  bags=bags.filter(bag=>{
   bag.age+=dt*60;
   if(bag.age<bag.arc.length-1)return true;
   deliver(bag);return false
  });
  const fingers=[...held.values()];
  side=fuel>0?(ax()||Number(fingers.includes(1))-Number(fingers.includes(-1))):0;
  lift=fuel>0&&(g.down('Space')||g.down('ArrowUp')||g.down('KeyW')||fingers.includes(2));
  if(!running&&!side&&!lift)return;
  running=true;
  fuel=Math.max(0,fuel-dt*(hard?22:15)*(Number(lift)+.24*Math.abs(side)));
  vx=clamp(vx+(side*265-vx*(side?1.03:2.8))*dt,-163,163);
  vy=clamp(vy+(gravity-(lift?gravity+144:0))*dt,-152,203);
  x+=vx*dt;y+=vy*dt;
  if(x<20||x>940){x=clamp(x,20,940);vx*=-.3}
  if(y<73){y=73;vy=Math.max(0,vy)}
  // Spawn roaring thruster exhaust sparks & lunar regolith dust kick-up near ground/pad
  if(lift){
   const tilt=side*.12,nx=x-Math.sin(tilt)*14,ny=y+Math.cos(tilt)*14;
   for(let i=0;i<2;i++){
    exhaust.push({
     x:nx+(Math.random()-.5)*6,y:ny+4,
     vx:vx*.25-Math.sin(tilt)*155+(Math.random()-.5)*38,
     vy:vy*.15+Math.cos(tilt)*165+Math.random()*55,
     r:2.2+Math.random()*2.4,life:.26+Math.random()*.16,max:.42
    })
   }
   const overPad=Math.abs(x-px)<=width+22;
   const gY=overPad?Math.min(py,height(bed,x)):height(bed,x);
   const alt=gY-(y+18);
   if(alt>-6&&alt<115){
    const near=clamp(1-alt/115,0,1);
    const cnt=near>.55?3:2;
    for(let i=0;i<cnt;i++){
     const dir=(i%2?1:-1);
     dust.push({
      x:x+(Math.random()-.5)*18,y:gY-2,
      vx:dir*(42+near*135+Math.random()*55),
      vy:-(16+near*54+Math.random()*28),
      r:3+near*4.5,life:.36+near*.34,max:.7,
      pad:overPad
     })
    }
   }
  }
  if(side){
   exhaust.push({
    x:x-side*17,y:y+3+(Math.random()-.5)*3,
    vx:-side*(110+Math.random()*45),vy:(Math.random()-.5)*22,
    r:1.8+Math.random()*1.6,life:.16,max:.16,rcs:true
   })
  }
  if(exhaust.length>90)exhaust.splice(0,exhaust.length-90);
  if(dust.length>90)dust.splice(0,dust.length-90);
  for(const cell of cells)if(!cell.got&&Math.hypot(x-cell.x,y-cell.y)<33){
   cell.got=true;fuel=Math.min(100,fuel+18);g.fx('score');g.ring?.(cell.x,cell.y,orange,46);g.note?.(71,.12,'triangle',.22);g.burst(cell.x,cell.y,orange,8);g.popup(cell.x,cell.y-15,'Fuel +18',orange)
  }
  if(Math.abs(x-px)<=width-6&&y+18>=py){
   if(Math.abs(vx)>limitX)finish(false,'Too much drift');
   else if(vy>limitY)finish(false,'Hard landing');
   else finish(true);
   return
  }
  for(let a of [x-12,x,x+12])if(y+14>=height(bed,a)||roof.length&&y-14<=height(roof,a)){
   finish(false,fuel?'Rock collision':'Empty tank');return
  }
 }
 function glow(a,b,r,color){
  let h=c.createRadialGradient(a,b,0,a,b,r);h.addColorStop(0,color);h.addColorStop(1,color.slice(0,7)+'00');D(a,b,r,h)
 }
 function landscape(){
  const [dark,mid,horizon,ice,rock,shade]=palettes[stage%3];
  R(0,0,960,540,G(30,440,dark,mid,horizon));
  for(let [a,b,r] of lights){c.globalAlpha=.55+.34*Math.sin(a+time*2);D(a,b,r,'white')}c.globalAlpha=1;
  at(mirror(712),187,-.32,()=>{
   glow(0,0,176,ice+'72');
   D(0,0,169,null,24,ice+'a2',6);
   D(0,0,103,G(-103,84,ice,mid,dark),103,ice,2);
   c.save();c.clip();
   for(let i=0;i<12;i++)R(-110,i*16-98,220,2+i%4*2,i%3?'#ffffff13':'#340d5b23');
   D(-46,24,119,dark+'5c');c.restore();
   for(let i of [159,169,180]){c.beginPath();c.ellipse(0,0,i,i/7,0,0,Math.PI);c.lineWidth=i===169?6:1.8;c.strokeStyle=ice+'b3';c.stroke()}
  });
  for(let j=0;j<2;j++){
   let p=[-10,450];for(let i=0;i<=24;i++)p.push(i*40,317+55*j+48*Math.sin(3.45*i+j*31+stage)+12*Math.cos(i*7));P(j?shade+'88':mid+'aa',...p,960,450)
  }
  function rocks(line,dir){
   if(!line.length)return;
   let p=[];
   line.forEach((h,i)=>p.push(i*80,h));
   const end=dir>0?470:0;
   P(G(end-dir*198,end,rock,shade,dark),0,end,...p,960,end);
   for(let i=0;i<12;i++){
    let a=i*80,b=line[i],d=line[i+1];
    P(i%2?'#200e543d':'#ffffff0d',a,b,a+80,d,a+36,(b+d)/2+dir*(65+i*7%83));
    P(ice+'38',a,b,a+80,d,a+44,(b+d)/2+dir*(14+i%3*6));
    if((i+stage)%3===1){
     let h=(b+d)/2+dir*40;
     for(let k=-1;k<2;k++)P(ice+'75',a+41+k*11,h,a+50+k*11,h+dir*(20+7*k),a+33+k*11,h+dir*12)
    }
   }
   L(ice+'90',3,...p)
  }
  rocks(bed,1);rocks(roof,-1)
 }
 function dock(){
  let a=px-width,w=width*2;
  R(a,py-69,w,69,G(py-69,py,'#62ffdf00','#62ffdf55'));
  R(a,py,w,14,'#0a1b40');R(a,py,w,5,mint);
  for(let i=0;i<5;i++)R(px-38+i*17,py+7,10,4,mint);
  for(let i of [a,a+w]){R(i-2,py-22,4,27,'#d7fff8');glow(i,py-22,25,mint);D(i,py-22,4.5,mint)}
  let h=py-30+Math.sin(time*5)*4;L(mint,5,px-13,h-8,px,h+1,px+13,h-8);
  T('DROP',px,py+27,16,mint)
 }
 function postal(){
  const aim=!wait&&mail?flight():null;
  for(const p of bases){
   const a=p.x,b=height(bed,a),hot=aim?.post===p;
   const color=p.done?mint:p.inbound?'#ffe598':pink;
   if(hot||p.done)glow(a,b-12,48,color+'91');
   const reach=hard?31:39;
   for(let i=-reach;i<reach;i+=4){
    const u=a+i,v=a+Math.min(i+4,reach);
    L(color,hot?7:4,u,height(bed,u),v,height(bed,v))
   }
   at(a,b-13,0,()=>{
    rr(c,-23,-13,46,30,8,'#231942',color,2);
    R(-17,11,34,5,color);
    if(p.done)L(mint,4,-10,-2,-3,5,10,-7);
    else{
     rr(c,-12,-9,24,16,3,color);
     L('#441843',2,-12,-8,0,1,12,-8)
    }
    if(hot){
     const z=-23+Math.sin(time*10)*4;
     L('white',4,-10,z-7,0,z,10,z-7)
    }
   })
  }
  if(aim){
   let col=aim.post?pink:'#f6f7ffc0';
   for(let i=4;i<aim.arc.length;i+=3){
    const [a,b]=aim.arc[i];D(a,b,aim.post?4:2.5,col)
   }
   const [a,b]=aim.arc[aim.arc.length-1];
   D(a,b,9,'#25143a88',6,col,3)
  }
  for(let bag of bags){
   const [a,b]=bag.arc[Math.floor(bag.age)];
   at(a,b,bag.age*.05,()=>{
    rr(c,-10,-8,20,16,3,pink,'#391b49',2);
    R(-2,-8,4,16,'#fffac3');R(-10,-3,20,4,'#fffac3')
   })
  }
  return !!aim?.post
 }
 function ship(){
  // Ground thruster wash reflection & regolith glow when hovering near surface
  if(lift&&!wait){
   const overPad=Math.abs(x-px)<=width+22;
   const gY=overPad?Math.min(py,height(bed,x)):height(bed,x);
   const alt=gY-(y+18);
   if(alt>-6&&alt<115){
    const near=clamp(1-alt/115,0,1);
    c.save();c.globalAlpha=near*.65;
    D(x,gY,24+near*34,overPad?'#6affd066':'#ffb45455',6+near*4);
    D(x,gY,14+near*18,'#ffffff66',3+near*2);
    c.restore()
   }
  }
  at(x,y,side*.12,()=>{
   if(lift){
    const f1=Math.sin(68*time),f2=Math.cos(93*time);
    // Roaring animated orange-to-cyan plasma exhaust flame
    glow(0,30,48,'#ff7f24bf');
    glow(0,22,26,'#38e8ff85');
    P(G(11,54,'#ff4d1a','#ff9a2e','#ffdf6e'),-10,11,-6,30+f2*4,0,48+f1*8,6,30-f2*4,10,11);
    P(G(11,42,'#00e1ff','#7efaff','#fff7bd'),-6.5,11,0,37+f2*6,6.5,11);
    // Mach shock diamonds pulsing inside thruster core
    P('#ffffff',-3.8,11,0,24+f1*3.5,3.8,11);
    D(0,27+f1*2,3.4,'#8efcff')
   }
   if(side){
    const rLen=32+4*Math.sin(74*time);
    P('rgba(110,245,255,0.65)',-side*15,0,-side*rLen,3.5,-side*15,7);
    P('#ffffff',-side*15,1.5,-side*(rLen*.65),3.5,-side*15,5.5)
   }
   for(let d of [-1,1]){
    L('#e0f4ff',3,9*d,6,16*d,17);R(16*d-5,15,10,4,orange);
    rr(c,16*d-4,-5,8,14,3,orange)
   }
   R(-7,7,14,6,'#374069');rr(c,-14,-16,28,25,8,G(-16,8,'white','#b0caf0'),'#101c43',2);
   rr(c,-11,-13,22,13,6,'#141841');rr(c,-8,-11,16,7,4,G(-11,-4,'#abffff','#1495d4'));
   R(-9,2,18,7,orange);R(-2,2,4,7,'#fff3b6');L('#ffffff',2,7,-14,10,-22);D(10,-22,3,'#ff765f')
  })
 }
 function drawGauge(cx,cy,label,val,max,signed){
  const r=34,safe=Math.abs(val)<=max,col=safe?safeGreen:red;
  // Gauge bezel housing
  rr(c,cx-68,454,136,80,14,'#121633',safe?'#2f6b5c':'#6d2c3a',1.6);
  const startA=Math.PI*.92,endA=Math.PI*2.08,span=endA-startA;
  // Background arc track
  c.save();c.lineCap='round';
  c.beginPath();c.arc(cx,cy,r,startA,endA);c.strokeStyle='#293152';c.lineWidth=6;c.stroke();
  if(signed){
   const mid=Math.PI*1.5,safeFrac=1/1.75,safeRad=safeFrac*(span/2);
   // Red outer danger zones
   c.beginPath();c.arc(cx,cy,r,startA,mid-safeRad);c.strokeStyle='#ff4d5744';c.lineWidth=6;c.stroke();
   c.beginPath();c.arc(cx,cy,r,mid+safeRad,endA);c.strokeStyle='#ff4d5744';c.lineWidth=6;c.stroke();
   // Glowing emerald safe landing threshold zone
   if(safe){c.shadowColor=safeGreen;c.shadowBlur=10}
   c.beginPath();c.arc(cx,cy,r,mid-safeRad,mid+safeRad);c.strokeStyle=safe?safeGreen:'#3b8c63';c.lineWidth=6;c.stroke();
   c.shadowBlur=0;
   const norm=clamp(val/(max*1.75),-1,1),ang=mid+norm*(span/2);
   if(safe){c.shadowColor=mint;c.shadowBlur=9}
   L(col,3.2,cx,cy,cx+Math.cos(ang)*(r-3),cy+Math.sin(ang)*(r-3));
   c.shadowBlur=0
  }else{
   const safeFrac=1/1.75,safeEnd=startA+safeFrac*span;
   c.beginPath();c.arc(cx,cy,r,safeEnd,endA);c.strokeStyle='#ff4d5744';c.lineWidth=6;c.stroke();
   if(safe){c.shadowColor=safeGreen;c.shadowBlur=10}
   c.beginPath();c.arc(cx,cy,r,startA,safeEnd);c.strokeStyle=safe?safeGreen:'#3b8c63';c.lineWidth=6;c.stroke();
   c.shadowBlur=0;
   const norm=clamp(Math.max(0,val)/(max*1.75),0,1),ang=startA+norm*span;
   if(safe){c.shadowColor=mint;c.shadowBlur=9}
   L(col,3.2,cx,cy,cx+Math.cos(ang)*(r-3),cy+Math.sin(ang)*(r-3));
   c.shadowBlur=0
  }
  D(cx,cy,4.5,'#e6f4ff',4.5,col,1.8);
  c.restore();
  T(label,cx-39,468,12,'#9fb2dc','left');
  T(safe?'OK':'FAST',cx+56,468,11,col,'right');
  T(Math.ceil(Math.abs(val))+'/'+max,cx,521,15,col)
 }
 function draw(){
  landscape();dock();const locked=postal();
  for(let v of cells)if(!v.got)at(v.x,v.y+Math.sin(time*3)*3,0,()=>{
   glow(0,0,33,'#ffb22bba');rr(c,-11,-14,22,28,5,'#4d2a3b',orange,3);R(-5,-18,10,4,orange);
   P('#ffdf64',2,-10,-7,2,-1,2,-3,11,7,-2,1,-2)
  });
  // Render lunar regolith dust plumes & exhaust trail behind lander
  for(const p of dust){
   const u=p.life/p.max;
   c.save();c.globalAlpha=u*.68;
   D(p.x,p.y,p.r,p.pad?'#a2ffe4':'#c7d4eb',p.r*.65);
   c.restore()
  }
  for(const p of exhaust){
   const u=p.life/p.max;
   c.save();c.globalAlpha=u*.85;
   const col=p.rcs?'#b8faff':u>.65?cyan:u>.35?'#ffe278':'#ff6e26';
   D(p.x,p.y,p.r*u,col);
   c.restore()
  }
  if(!wait||landed)ship();
  // Celebratory EAGLE HAS LANDED sparks
  for(const p of landSparks){
   const u=clamp(p.life/p.max,0,1);
   c.save();c.globalAlpha=u;
   D(p.x,p.y,p.r,p.col);
   L('#ffffff',1.4,p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04);
   c.restore()
  }
  R(0,0,960,55,'#090c25f2');
  T((stage+1)+'/7   '+routes[stage][0].toUpperCase(),22,29,23,'white','left');
  T((gravity/100).toFixed(2)+' G',230,29,20,'#b6c0eb');
  T('FUEL',346,29,18);rr(c,390,21,235,16,6,'#31334f');
  if(fuel>0)rr(c,390,21,2.35*fuel,16,6,fuel>22?orange:red);
  T(Math.ceil(fuel)+'%',668,29,19);
  T('FLEET',785,29,16,'#ced6ff');
  for(let i=0;i<(hard?3:4);i++)at(837+i*30,28,0,()=>P(i<lives?mint:'#3f4264',0,-12,11,11,0,6,-11,11));
  R(0,448,960,92,'#090c25');
  function button(a,w,lit,label){
   rr(c,a,458,w,72,17,lit?'#63ead2':'#23294b',lit?'white':'#555f91',2);
   const col=lit?'#091333':'white',u=a+w/2;
   if(typeof label==='number') P(col,u-10*label,479,u+15*label,495,u-10*label,511);
   else T(label,u,496,29,col)
  }
  button(10,137,side<0,-1);button(160,150,side>0,1);button(784,165,lift,'▲ LIFT');
  rr(c,636,458,140,72,17,flash?'#ffffff':locked?pink:'#41234a',pink,2);
  const ink=locked||flash?'#280e38':pink;
  T('↓ POST',706,480,24,ink);
  T(mail+' LEFT',706,509,18,ink);
  // Crisp dual analog/digital HUD velocity needle gauges (H-SPD & V-SPD)
  drawGauge(394,504,'H-SPD',vx,limitX,true);
  drawGauge(554,504,'V-SPD',Math.max(0,vy),limitY,false);
  const bothSafe=Math.abs(vx)<=limitX&&Math.max(0,vy)<=limitY;
  D(474,494,9,bothSafe?'#4ade8040':'#ff5a5f30',9,bothSafe?safeGreen:red,2);
  D(474,494,4.5,bothSafe?safeGreen:red);
  if(wait&&landed){
   rr(c,248,66,464,74,16,'#08142bf2',mint,2.2);
   T('EAGLE HAS LANDED!',480,91,25,mint);
   T(reason,480,121,17,orange)
  }else if(wait||!running){
   rr(c,274,69,412,48,15,'#0a0c2ce8',wait&&!landed?red:mint,1.5);
   T(wait?reason:'Hold '+(flip?'←':'→')+' to launch   ·   Land on DROP',480,94,21,wait&&!landed?red:'white')
  }
 }
 return {update,draw,key(k){if(k==='ArrowDown')sendMail()},pointer,touch,cancel}
}

// === playescape ===
function playescape(g){
 const {c,R,D,L,P,G,T,at,pi,tau}=spTools(g),ink='#0e1229',gold='#ffd581',aqua='#7cfae4',white='#fff2cf',brass='#ae673f';
 const shuffle=a=>{for(let i=a.length-1;i;i--){let j=Math.floor(gameRoll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const code=shuffle([0,1,2,3]).slice(0,3),order=shuffle([1,2,3,4,5]).slice(0,3),sig=['●','▲','◆','✦'],reels=[0,0,0],hours=[0,0,0],wind=[1,2,3,1].map(()=>1+Math.floor(gameRoll()*3));
 const names=['Journal','Star chest','Wall safe','Telescope','Astral clock','Sky gate'],need=[0,1,4,2,3,5],prompts=[
 'Inspect the open journal in the library.',
 'Use the mark on page 1 for the left seal, page 2 for the middle.',
 'Take the lens upstairs to the telescope.',
 'Count the stars above each symbol. Set the clock in its own order.',
 'Use the clock key on the library wall safe.',
 'Turn the gate wheels up, starting at the left end.'
 ];
 let step=0,room=0,panel=-1,focus=-1,hints=0,t=0,finish=0,msg='Find a way out of the tower. Tap a diamond to investigate.',fade=0;
 const pickups=[],slotPop=[0,0,0,0,0];
 const invNames=['JOURNAL','LENS','CHART','KEY','COG'];
 const slotCenter=s=>[18+s*66+29,496];
 const beam=(x,y,r,col)=>{let m=c.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,col);m.addColorStop(1,col.slice(0,7)+'00');D(x,y,r,m)};
 const box=(x,y,w,h,b=ink,s=gold,r=9)=>rr(c,x,y,w,h,r,b,s,2);
 const motes=Array.from({length:123},()=>[rand(0,960),rand(0,470),rand(.6,2.1)]);
 // Trace a simple path through the safe, then hide its bends among spare mirrors.
 const dx=[1,0,-1,0],dy=[0,1,0,-1],entry=Math.floor(gameRoll()*3);
 const route=[],solution=[],stars=[],tiles=Array(15).fill(-1);
 const X=i=>204+88*(i%5),Y=i=>202+88*Math.floor(i/5);
 let exitRow,glow=0,guide=-1;
 function trace(x,y,d){
  if(x===5){
   if(solution.length<5||stars.length<2)return false;
   exitRow=y;return true
  }
  const i=x+y*5;
  if(x<0||y<0||y>=3||route.includes(i)||route.length>=13)return false;
  route.push(i);
  for(let next of shuffle([d,3-d,d^1])){
   const bend=next!==d,star=!bend&&solution.length>0&&x<4;
   if(bend){tiles[i]=next===(d^1)?1:0;solution.push(i)}
   if(star)stars.push(i);
   if(trace(x+dx[next],y+dy[next],next))return true;
   if(star)stars.pop();
   if(bend){solution.pop();tiles[i]=-1}
  }
  route.pop();return false
 }
 trace(0,entry,0);
 stars.splice(1,stars.length-2);
 const answer=tiles.slice();
 for(let i of shuffle(solution.slice()).slice(0,4))tiles[i]^=1;
 for(let i of shuffle(Array.from({length:15},(_,i)=>i).filter(i=>!route.includes(i))).slice(0,2))tiles[i]=gameRoll()<.5?0:1;
 const mirrors=tiles.map((v,i)=>v<0?-1:i).filter(i=>i>=0);
 const pages=shuffle([0,1,2]),turns=[0,0,0,0];
 if(pages.every((v,i)=>v===i))pages.reverse();
 function light(){
  let x=0,y=entry,d=0;
  const path=[124,Y(y*5)],lit=new Set();
  for(let n=0;n<60&&x>=0&&x<5&&y>=0&&y<3;n++){
   const i=x+y*5;
   path.push(X(i),Y(i));lit.add(i);
   if(tiles[i]>=0)d=tiles[i]?d^1:3-d;
   x+=dx[d];y+=dy[d]
  }
  const moon=x===5&&y===exitRow;
  path.push(path.at(-2)+dx[d]*(moon?77:44),path.at(-1)+dy[d]*(moon?77:44));
  const count=stars.filter(i=>lit.has(i)).length;
  return {path,lit,count,moon,won:moon&&count===2}
 }
 function tilt(i){
  guide=-1;msg='';tiles[i]^=1;
  g.ring?.(X(i),Y(i),aqua,48);
  g.note?.(58+tiles[i]*7,.07,'triangle',.22);
  const ray=light();
  if(ray.won){
   glow=1.25;advance('The moon releases a brass cog. Take it to the sky gate.',640,Y(exitRow*5))
  }else if(ray.moon)msg='The crescent needs both stars in the same beam.'
 }
 function hint(){
  hints++;msg=prompts[step];
  if(panel===2){
   guide=solution.find(i=>tiles[i]!==answer[i]);
   msg='Turn the mirror marked in pink.'
  }
 }
 function safe(){
  box(65,72,830,367,G(65,433,'#302647','#101930'),gold,20);
  T('The keeper’s mirrors',480,113,31,gold);
  const ray=light();
  for(let i=0;i<15;i++){
   const x=X(i),y=Y(i);
   box(x-42,y-42,84,84,ray.lit.has(i)?'#17455c':ink,'#384366',10);
   if(tiles[i]>=0)D(x,y,34,'#141931',34,brass,3);
   else D(x,y,3,'#8794bc')
  }
  L('#45cfff55',18,...ray.path);L(aqua,7,...ray.path);L('#ffffff',3,...ray.path);
  for(let i=0;i<ray.path.length-2;i+=2){
   const p=ray.path,f=t*1.6%1;
   D(p[i]+(p[i+2]-p[i])*f,p[i+1]+(p[i+3]-p[i+1])*f,4,white)
  }
  const sy=Y(entry*5),my=Y(exitRow*5);
  beam(121,sy,49,'#ffc04ddd');D(121,sy,17,white,17,gold,4);
  for(let j=0;j<12;j++)at(121,sy,j*pi/6,()=>L(gold,3,0,23,0,29));
  if(ray.moon)beam(640,my,52,aqua);
  D(640,my,27,ray.moon?white:brass);D(651,my-8,23,'#181d37');
  const tip=ray.path;
  if(!ray.moon)D(tip.at(-2),tip.at(-1),6,'#ff8c9d');
  for(let i of stars){
   let x=X(i),y=Y(i),lit=ray.lit.has(i);
   if(lit)beam(x,y,48,'#ffb43d');
   D(x,y,24,ink);T(lit?'★':'☆',x,y,43,lit?gold:white)
  }
  L(brass,2,685,152,685,415);
  T('STARS  '+ray.count+' / 2',788,183,23,ray.count===2?aqua:gold);
  T(ray.won?'Unlocked!':'Tilt mirrors.',788,237,23,white);
  T('Light both stars',788,277,22,white);
  T('and the moon.',788,305,22,white);
 }
 function advance(text,sx=480,sy=242){
  step++;msg=text;g.score(150*step);g.burst(sx,sy,gold,30);g.fx('clear');
  g.ring?.(sx,sy,gold,126);g.ring?.(sx,sy,aqua,78);g.flash?.(gold,.16);
  g.note?.(64,.14,'triangle',.24);g.note?.(71,.18,'triangle',.24);g.note?.(76,.28,'triangle',.28);
  if(step>=1&&step<=5){
   const [tx,ty]=slotCenter(step-1);
   pickups.push({item:step-1,sx,sy,tx,ty,age:0,dur:.68})
  }
  if(step===2)g.medal(0);
  if(step===5)g.medal(1);
  if(step===6){
   if(!hints&&turns.every(n=>n<4))g.medal(2);
   finish=.001;g.score(900+Math.max(0,600-Math.floor(t)-hints*45))}
 }
 function close(){panel=-1;focus=-1}
 function inspect(i){
  focus=-1;msg='';
  if(need[i]>step){msg=['','','The safe needs a small key.','The telescope is missing a lens.','The star chart is missing. Try the telescope.','The gate mechanism needs a cog.'][i];g.note?.(45,.1,'sine',.18);return}
  if(i===0){
   if(!step)advance('Journal copied. The seals belong to a lock.',168,310);
   panel=i
  }else if(i===3){
   if(step===2)advance('Lens fitted. The star chart is now in your notes.',168,245);
   panel=i
  }else if(i===2){
   if(step===4)panel=i;
   else msg='The safe is empty.';
  }else if(need[i]<step)msg=i===1?'The chest is empty.':'The clock ticks softly. Its key is gone.';
  else panel=i
 }
 function turn(i){
  const a=panel===1?reels:panel===4?hours:wind;
  const n=panel===5?4:3,bx=480+(i-(n-1)/2)*131,by=286;
  a[i]=(a[i]+1)%(panel===4?6:4);
  if(panel===5)turns[i]++;
  if(panel===5&&i<3)a[i+1]=(a[i+1]+1)%4;
  g.ring?.(bx,by,aqua,52);
  g.note?.(50+a[i]*4,.08,'triangle',.24);
  const target=panel===1?code:panel===4?[order[2],order[0],order[1]]:[0,0,0,0];
  if(a.every((v,k)=>v===target[k])){
   advance(panel===1?'Chest unlocked! You found a polished lens.':panel===4?'A tiny gold key dropped out of the clock.':'',480,260);close()
  }
 }
 function actions(){
  if(finish||glow)return [];
  const b=[],add=(x,y,w,h,label,run)=>b.push({x,y,w,h,label,run});
  if(panel<0){
   for(let i=0;i<3;i++){let j=room*3+i;add([168,480,792][i],room?[245,196,272][i]:[310,343,204][i],138,136,names[j],()=>inspect(j))}
   add(822,496,234,61,room?'‹   Library':'Observatory   ›',()=>{room^=1;msg='';fade=.24;close()})
  }else{
   if([1,4,5].includes(panel)){
    let n=panel===5?4:3;
    for(let i=0;i<n;i++)add(480+(i-(n-1)/2)*131,286,109,108,'',()=>turn(i))
   }
   if(panel===2){
    for(const i of mirrors)add(X(i),Y(i),86,86,'',()=>tilt(i));
    add(788,380,164,65,'Back',close)
   }else add(480,406,185,52,'Back',close)
  }
  add(879,36,122,48,'Hint',hint);
  return b
 }
 function use(b){if(b){g.fx('click');b.run()}}
 function key(k){
  let a=actions();if(!a.length)return;
  if(k==='KeyH')use(a.at(-1));
  if(k==='KeyB')close();
  if(k==='ArrowLeft'||k==='ArrowUp')focus=focus<0?a.length-1:(focus+a.length-1)%a.length;
  if(k==='ArrowRight'||k==='ArrowDown')focus=(focus+1)%a.length;
  if(k==='Enter'||k==='Space')use(a[Math.max(0,focus)])
 }
 function pointer(type,x,y){
  if(finish)return;
  let a=actions(),i=a.findIndex(b=>Math.abs(b.x-x)<=b.w/2&&Math.abs(b.y-y)<=b.h/2);
  if(type==='move'||type==='down')focus=i;
  if(type==='down')use(a[i])
 }
 function update(dt){
  if(glow){glow=Math.max(0,glow-dt);if(!glow)close()}
  t+=dt;fade=Math.max(0,fade-dt);
  for(let i=0;i<5;i++)if(slotPop[i]>0)slotPop[i]=Math.max(0,slotPop[i]-dt);
  for(let i=pickups.length-1;i>=0;i--){
   const pk=pickups[i];pk.age+=dt;
   if(pk.age>=pk.dur){
    slotPop[pk.item]=.35;
    g.ring?.(pk.tx,pk.ty,gold,46);
    g.note?.(79,.2,'triangle',.25);
    g.burst(pk.tx,pk.ty,gold,10);
    pickups.splice(i,1)
   }
  }
  if(finish&&finish<3){finish+=dt;if(finish>=3)g.over('Tower escaped!',Math.floor(t-3)+' seconds · '+hints+' hints')}
 }
 function drawItemIcon(idx,x,y,sc=1){
  at(x,y,0,()=>{
   c.scale(sc,sc);
   if(idx===0){
    // Ornate journal
    rr(c,-13,-15,26,30,4,'#7a2c3c',gold,2);
    R(-10,-13,4,26,'#4e1925');
    rr(c,-3,-7,11,14,2,'#ffe7b9',brass,1.2);
    D(7,0,2.5,gold)
   }else if(idx===1){
    // Polished crystal lens in brass rim
    D(0,0,14,'#224a61',14,gold,3);
    D(0,0,10,G(-10,10,'#ffffff',aqua,'#1c6b82'));
    D(-4,-4,3,'#ffffffcc');
    L(brass,4,9,9,16,16)
   }else if(idx===2){
    // Star chart scroll
    rr(c,-14,-11,28,22,4,'#182d4f',gold,2);
    rr(c,-17,-13,5,26,2,brass,gold,1);
    rr(c,12,-13,5,26,2,brass,gold,1);
    L('#7cfae466',1.5,-7,4,0,-5,8,2);
    for(const [sx,sy] of [[-7,4],[0,-5],[8,2]])D(sx,sy,2.4,aqua)
   }else if(idx===3){
    // Ornate gold key
    at(0,0,-.55,()=>{
     D(-8,0,7,null,7,gold,3.5);
     L(gold,3.5,-1,0,14,0,14,6);
     L(gold,3,8,0,8,5)
    })
   }else{
    // Brass cog wheel
    for(let k=0;k<8;k++)at(0,0,k*pi/4,()=>rr(c,-3,-16,6,6,1.5,gold));
    D(0,0,11,brass,11,gold,2.5);
    D(0,0,4.5,ink,4.5,gold,1.5)
   }
  })
 }
 function landscape(dawn){
  R(0,0,960,540,dawn?G(0,401,'#48357e','#f99390','#ffe69f'):G(42,290,'#142053','#3473a4','#78ebeb'));
  for(let [x,y,r] of motes)D(x,y,r,'#ffffffcc');
  beam(511,157,124,'#c1fff5');D(511,157,53,white);
  for(let j=0;j<3;j++)for(let i=0;i<14;i++){
   let x=i*86,y=(dawn?260:205)+j*58+Math.sin(i*43+j)*44;
   P(['#465b8d','#244570',ink][j],x-129,532,x,y,x+130,532)
  }
 }
 function roomView(){
  const metal=G(180,337,gold,brass,'#562c33'),wood=G(66,430,'#1f1933','#874547','#482238');
  R(0,0,960,540,room?G(0,430,'#100f2b','#305773','#191729'):wood);
  for(let x=0;x<=960;x+=51)L('#0002',3,x,52,x,422);
  for(let x of [40,293,667,920]){
   R(x-14,0,28,420,wood);L('#cd7f5499',4,x-10,0,x-10,420);
   for(let y of [81,385])box(x-22,y,44,22,metal,brass,3)
  }
  R(0,410,960,130,G(410,520,'#784338',ink));
  for(let i=-8;i<=8;i++)L('#291327',3,480+i*72,410,480+i*114,540);
  D(480,443,335,'#832f49',32,brass,6);
  if(!room){
   D(480,206,141,ink,141,brass,8);
   c.save();c.beginPath();c.arc(480,206,129,0,tau);c.clip();landscape(false);c.restore();
   for(let x of [409,551])L(ink,8,x,95,x,307);
   L(ink,7,355,225,605,225);
   // Silvery moonlight shaft streaming through the round tower window
   P(G(125,445,'#98ffff2c','#7cfae408'),388,128,566,125,758,445,302,445);
   box(63,79,209,325,ink,brass);
   for(let j=0;j<4;j++){
    let y=155+j*75;
    for(let i=0;i<11;i++){
     let h=41+(i*71+j*18)%29,x=72+i*17;
     R(x,y-h,15,h,['#87414d','#a67440','#266273','#383257','#722939'][(i*2+j)%5]);R(x,y-h+6,15,3,'#ffd57488');R(x,y-9,15,2,brass)
    }
    R(64,y,207,8,brass)
   }
   box(47,331,246,84,wood,brass);
   beam(165,301,134+10*Math.sin(t*5.4),'#ffb340bf');
   for(let d of [-1,1]){
    P(white,168,286,168+d*85,267,168+d*103,319,168,336);
    for(let i=0;i<5;i++)L(brass,2,168+d*14,294+i*8,168+d*69,282+i*8)
   }
   D(480,413,142,'#140f23aa',16);
   box(373,step>=2?247:280,214,69,metal,gold,27);box(367,330,226,77,wood,brass);
   if(step>=2)D(480,328,111,ink,16);
   for(let x of [394,552])R(x,286,16,116,metal);
   box(696,109,192,180,ink,brass);box(707,120,170,158,step>=5?ink:wood,gold);
   for(let x of [722,862])for(let y of [135,263])D(x,y,6,gold);
   // Flickering candlelight pools around the safe table
   beam(792,340,180+14*Math.sin(t*7.2),'#ff942836');
   for(let x of [731,808,841]){let y=x%5*13+326;beam(x,y,92+8*Math.sin(t*8+x),'#ff8400b5');R(x-9,y,18,406-y,white);D(x,y-12,5,'#ffef85',11+2*Math.sin(t*6+x))}
   R(695,404,197,12,brass)
  }else{
   D(169,174,111,ink,111,brass,7);
   c.save();c.beginPath();c.arc(169,174,102,0,tau);c.clip();landscape(false);c.restore();
   P(G(110,445,'#98ffff2a','#7cfae406'),110,120,248,140,475,445,80,445);
   for(let x of [78,168,259])L(brass,13,168,230,x,411);
   at(168,225,-.56,()=>{
    for(let i=0;i<3;i++){let x=-118+67*i;R(x,-15-i*8,70,30+i*16,G(-31,31,brass,gold,brass,ink));R(x,-19-i*8,9,38+i*16,gold)}
    D(85,0,10,step>=3?aqua:ink,33,gold,5)
   });
   box(422,182,116,225,wood,brass);
   at(480,208,.21*Math.sin(t*2),()=>{R(-4,0,8,162,brass);D(0,158,23,metal,23,gold,3)});
   for(let r of [126,113,82])D(480,191,r,ink,r,gold,r===126?7:2);
   for(let i=0;i<24;i++)at(480,191,i*pi/12,()=>L(i%2?brass:gold,5,0,-107,0,i%2?-101:-87));
   L(gold,6,444,137,480,191,538,153);
   D(792,198,113,wood,113,brass,7);R(679,199,226,214,wood);
   for(let x of [683,792,901])L(brass,8,x,198,x,411);
   D(792,171,44,ink,44,gold,3);D(792,161,19,gold);D(802,155,18,ink);
   for(let i=0;i<4;i++)D(720+i*48,343,16,ink,16,gold,3)
  }
  // Crisp hover glow outline around the hovered clue or lock object in the room
  if(panel<0&&focus>=0&&focus<3){
   c.save();
   const pAlpha=.65+.35*Math.sin(t*6);
   c.shadowColor=aqua;c.shadowBlur=18;c.strokeStyle=aqua;c.lineWidth=3.2;c.globalAlpha=pAlpha;
   if(!room){
    if(focus===0)rr(c,54,254,228,96,16,null,aqua,3.2);
    else if(focus===1)rr(c,359,step>=2?240:272,242,144,20,null,aqua,3.2);
    else rr(c,690,102,204,194,14,null,aqua,3.2)
   }else{
    if(focus===0)D(168,222,94,null,88,aqua,3.2);
    else if(focus===1)D(480,191,132,null,132,aqua,3.2);
    else rr(c,673,82,238,334,26,null,aqua,3.2)
   }
   c.restore()
  }
  // Subtle twinkling dust motes drifting in candle/moonlight
  for(let idx=0;idx<motes.length;idx++){
   const [mx,my,mr]=motes[idx];
   const dxm=mx+Math.sin(t*.8+my*.04)*11,dym=(my+450-(t*(5+mr*3))%450)%450;
   const tw=.22+.45*(.5+.5*Math.sin(t*2.4+idx));
   c.save();c.globalAlpha=tw;
   D(dxm,dym,mr,room||idx%3===0?'#b8f8ff':'#ffe59c');
   c.restore()
  }
  // Atmospheric candle/moonlight vignette
  const vig=c.createRadialGradient(480,235,170,480,235,565);
  vig.addColorStop(0,'rgba(8,6,22,0)');
  vig.addColorStop(.68,'rgba(7,6,20,0.22)');
  vig.addColorStop(1,'rgba(4,4,15,0.68)');
  R(0,0,960,452,vig);
  R(0,0,960,96,G(0,96,ink,'#10122a00'))
 }
 function drawWrap(text,x,y,maxW,lh,size,col){
  c.font='700 '+size+'px Arial, sans-serif';
  const words=text.split(' '),lines=[];let cur='';
  for(const wd of words){
   const test=cur?cur+' '+wd:wd;
   if(c.measureText(test).width>maxW&&cur){lines.push(cur);cur=wd}
   else cur=test
  }
  if(cur)lines.push(cur);
  const startY=y-(lines.length-1)*lh/2;
  lines.slice(0,2).forEach((ln,i)=>T(ln,x,startY+i*lh,size,col,'left'))
 }
 function draw(){
  if(finish){
   landscape(true);
   for(let i=0;i<7;i++){let x=246+i*61+finish*55,y=98+i%4*18,f=8*Math.cos(t*6+i);L(ink,3,x-12,y-f,x,y,x+12,y-f)}
   T('Beyond the gate',480,390,48,white);T('The tower releases you at dawn.',480,438,25,gold);
   R(0,0,960,540,'rgba(255,245,206,'+Math.max(0,1-finish)+')');return
  }
  roomView();
  // Polished brass-rimmed bottom inventory slot bar
  R(0,450,960,90,G(450,540,'#171328','#090b1c'));
  R(0,450,960,4,G(450,454,gold,brass));
  rr(c,12,459,340,73,12,G(459,532,'#291e30','#120f22'),gold,2);
  for(let s=0;s<5;s++){
   const sx=18+s*66,sy=466,owned=s<step,inFlight=pickups.some(pk=>pk.item===s);
   const active=owned&&s===step-1&&!inFlight,used=s<step-1;
   const pop=slotPop[s]>0?1+.22*Math.sin((slotPop[s]/.35)*pi):1;
   rr(c,sx,sy,58,58,9,owned?'#1c1830':'#0d0e1f',active?aqua:owned?gold:brass,active?2.4:1.6);
   for(const rx of [sx+5,sx+53])for(const ry of [sy+5,sy+53])D(rx,ry,1.5,owned?gold:'#754830');
   if(owned&&!inFlight){
    if(active)beam(sx+29,sy+26,28,'#7cfae436');
    drawItemIcon(s,sx+29,sy+24,pop);
    T(invNames[s],sx+29,sy+50,9.5,active?aqua:gold);
    if(used){D(sx+49,sy+10,6,'#0c3b36',6,aqua,1.4);L(aqua,1.8,sx+46,sy+10,sx+48.5,sy+12.5,sx+52.5,sy+7.5)}
   }else{
    T(invNames[s],sx+29,sy+30,9.5,'#5e526b')
   }
  }
  if(panel>=0){
   R(0,0,960,450,'#080820b2');
   if(panel===2)safe();
   else{
   box(128,72,704,367,G(65,433,'#352742','#121832'),gold,20);
   T(names[panel],480,110,32,gold);
   let clue=panel===0||panel===3;
   T(['“I hid the lens. Read my pages from 1 to 3.”','Set the seals in page order, from 1 to 3.','','Count the stars for each mark.','Set each mark to its star count.','Point all wheels up. Each also turns its right neighbor.'][panel],480,150,22,white);
   for(let i=0;i<3;i++){
    let x=349+i*131;
    if(panel<=1){
     let n=pages[i],y=clue?245:198;
     box(x-54,y-(clue?66:27),108,clue?136:54,'#ffe7b9',brass,8);
     T(String(n+1),x-(clue?0:27),y-(clue?41:0),clue?26:23,brass);
     T(sig[code[n]],x+(clue?0:18),y+(clue?16:0),clue?57:32,ink)
    }
    else if(panel!==5){
     let y=clue?229:194;
     T(sig[i],x-50,y,28,gold);
     for(let j=0;j<order[i];j++)T('★',x-19+j%3*24,y-10+22*Math.floor(j/3),22,aqua);
     if(!clue)T(sig[(i+2)%3],x,359,30,gold)
    }
   }
   if(clue)T('Copied to your notes',480,348,22,gold);
   }
  }
  T(room?'OBSERVATORY':'LIBRARY',29,36,23,gold,'left');
  T('Vault Progress  ·  '+step+' / 6',480,36,20,white);
  const word=msg||(panel===2?'Tap a mirror to flip it. The beam starts at the sun.':null)||(panel<0?'Inspect a glowing marker or change rooms.':panel===0||panel===3?'Your notes appear at the matching lock.':'Turn the dials to release the lock.');
  drawWrap(word,366,496,panel<0?328:565,24,18,white);
  actions().forEach(({x,y,w,h,label},i)=>{
   let hot=i===focus,col=hot?aqua:gold;
   if(panel===2&&!label)return;
   if(panel<0&&i<3){
    let v=y+4*Math.sin(t*2+i);
    beam(x,v,hot?62:49,hot?'#7cfae4bb':'#ffb24ca3');
    c.save();
    if(hot){c.shadowColor=aqua;c.shadowBlur=16}
    at(x,v,pi/4,()=>box(-16,-16,32,32,hot?aqua:gold,white,5));
    c.restore();
    D(x,v,6,ink);box(x-w/2,v+27,w,36,hot?'#103448f5':'#0b0b25ed',col);T(label,x,v+46,19,hot?aqua:white)
   }else{
    c.save();
    if(hot){c.shadowColor=aqua;c.shadowBlur=14}
    box(x-w/2,y-h/2,w,h,hot?'#165064':ink,col,label?12:27);
    c.restore();
    T(label||(panel===1?sig[reels[i]]:panel===4?String(hours[i]):'↑→↓←'[wind[i]]),x,y,label?23:53,!label&&panel===5&&!wind[i]?aqua:white)
   }
  });
  if(panel===2)mirrors.forEach((k,i)=>{
   const x=X(k),y=Y(k),hot=i===focus;
   const rim=k===guide?'#ff91b0':hot?aqua:gold;
   c.save();
   if(hot||k===guide){c.shadowColor=rim;c.shadowBlur=14}
   D(x,y,35,null,35,rim,hot||k===guide?5:2);
   at(x,y,tiles[k]?pi/4:-pi/4,()=>{
    box(-33,-7,66,14,G(-7,7,white,aqua,'#2d7794'),rim,5);
    D(-29,0,4,brass);D(29,0,4,brass)
   });
   c.restore()
  });
  // Animated item-pickup flight into the brass-rimmed inventory bar
  for(const pk of pickups){
   const u=clamp(pk.age/pk.dur,0,1),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
   const mx=(pk.sx+pk.tx)/2,my=Math.min(pk.sy,pk.ty)-110;
   const px=(1-e)*(1-e)*pk.sx+2*(1-e)*e*mx+e*e*pk.tx;
   const py=(1-e)*(1-e)*pk.sy+2*(1-e)*e*my+e*e*pk.ty;
   beam(px,py,38,'#ffd581bb');
   for(let k=1;k<=4;k++){
    const te=Math.max(0,e-k*.055);
    const tx=(1-te)*(1-te)*pk.sx+2*(1-te)*te*mx+te*te*pk.tx;
    const ty=(1-te)*(1-te)*pk.sy+2*(1-te)*te*my+te*te*pk.ty;
    D(tx,ty,4-k*.6,'#fff1b899')
   }
   drawItemIcon(pk.item,px,py,1.35-.3*e)
  }
  if(fade)R(0,0,960,540,'rgba(10,4,26,'+fade*3+')')
 }
 return {draw,update,key,pointer,cancel(){focus=-1}}
}

// === playstealth ===
function playstealth(g){
 const {c,D,L,R,P,G,T,at,award,pi,ax,ay,action}=spTools(g),hard=g.mode===1;
 const floors=[
 ['Moon Gallery',
 '...*...###.....E.',
 '.###...###.####..',
 '.....>...........',
 '...##..###...##..',
 '...##...*....##..',
 '...##..###...##..',
 '...........<.....',
 '..###..###...##..',
 '.S.....###....*..'],
 ['Ruby Hall',
 '*.......#....*...',
 '..###...#..###...',
 '......<.#.......E',
 '.###..###..##..##',
 '...K#...+...#....',
 '..###...#...###..',
 '....>...#....<...',
 '.##...###..###...',
 '.S....*.#........'],
 ['Laser Lab',
 'S...!...*....!..E',
 '.##.###...###.##.',
 '.##....###....##.',
 '.........>.......',
 '###.##..*..##.###',
 '.................',
 '..##..#####..##..',
 '.......<.........',
 '.*...!..###.!..*.'],
 ['Sunken Wing',
 '.*....K.#...#...*',
 '.###.##.#...#.#..',
 '...#..v.#.=.#.#..',
 '...#....#...#.#..',
 '.=.###..+...!.#..',
 '...#....#...#.#..',
 '.#.#..*.#...#....',
 '.#...##.#.#..>...',
 '.S......#E#..!..*'],
 ['Royal Vault',
 '*....!..#.*.#...E',
 '.###....#...#.##.',
 '......<.#.=.#v...',
 '.##..##.#...#.##.',
 '.K#.###.+...!....',
 '###..##.#...#.##.',
 '...>....#.=.#....',
 '.###..###...#.##.',
 '.S...!..#.*.#..*.']
 ].map(([name,...rows])=>({name,map:rows.join('')}));
 const W=17,N=153,X=i=>64+i%W*52,Y=i=>86+Math.floor(i/W)*52,
 mint='#56ffde',rose='#ff5077',gold='#ffce61',ink='#081222',dirs=[1,-1,W,-W];
 let level=0,lives=hard?2:3,total=0,time=0,clock=0,map,guards,gems,start,player,next,tween,x,y,route,
 cooldown,cloak,alert,grace,turn,facing,banner=0,finish=false,hits,ended=false;
 const blue='#75cdff',jewelCase=[4*W+2,5*W+6,3*W+12,3*W+10,4*W+10],duration=hard?4:5.5;
 let pass=false,crown=false,cut=0,crowns=0,lootCarried=0,sparkClock=0;
 const sparkles=[],ghosts=[];
 const solid=i=>i<0||i>=N||map[i]==='#'||map[i]==='+';
 function open(i,d){return !solid(i+d)&&Math.abs(i%W-(i+d)%W)<2}
 function load(){
  map=Array.from(floors[level].map);guards=[];gems=0;clock=0;hits=0;cut=0;pass=crown=false;lootCarried=0;
  map.forEach((ch,i)=>{
   if(ch==='*')gems++;
   if(ch==='S')start=i;
   let n='><v^'.indexOf(ch);
   if(n>=0){
    let d=dirs[n],a=i,b=i;
    while(open(a,-d))a-=d;
    while(open(b,d))b+=d;
    guards.push({x:X(i),y:Y(i),a,b,angle:Math.atan2(Y(b)-Y(a),X(b)-X(a)),wait:0,susp:0,state:0,pop:0});
    map[i]='.'
   }
  });
  reset()
 }
 function reset(){
  player=next=start;x=X(player);y=Y(player);tween=0;route=[];turn=0;facing=1;grace=1;
  alert=cloak=cooldown=0;sparkles.length=0;ghosts.length=0;
  for(const a of guards){a.susp=0;a.state=0;a.pop=0;a.sees=false}
 }
 load();
 function hide(){
  if(!cooldown&&!banner&&!ended){
   cloak=1.9;cooldown=hard?10:7;alert=0;
   for(const a of guards){a.susp=0;a.state=0}
   g.fx('jump');g.burst(x,y,mint,14);g.ring?.(x,y,mint,64);g.note?.(74,.16,'sine',.24)
  }
 }
 function key(k){
  if(action(k))hide();
  let j=['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','KeyD','KeyA','KeyS','KeyW'].indexOf(k);
  if(j>=0){turn=dirs[j%4];route=[]}
 }
 function pointer(type,u,v){
  if(type!=='down'||banner||ended)return;
  if(v<56&&u>=748){hide();return}
  const col=Math.floor((u-38)/52),end=col+W*Math.floor((v-60)/52);
  if(col<0||col>=W||solid(end))return;
  turn=0;
  if(Math.hypot(u-x,v-y)<26){route=[];return}
  let q=[next],prev={[next]:-1};
  for(let j=0;j<q.length;j++){
   const i=q[j];
   if(i===end){
    route=[];for(let n=end;n!==next;n=prev[n])route.unshift(n);
    break
   }
   for(let d of dirs)if(open(i,d)&&prev[i+d]==null){prev[i+d]=i;q.push(i+d)}
  }
 }
 function cancel(){route=[];turn=0}
 const beam=i=>(clock*(hard?1.22:1)+i%4*.46)%3.4;
 // A pass follows the guard by one step, retracting when they turn against a wall.
 function trailing(a){
  if(pass||crown||a.wait>0||ray(a,a.angle+pi,51)<51)return;
  return {x:a.x-48*Math.cos(a.angle),y:a.y-48*Math.sin(a.angle)}
 }
 function arrive(){
  if(player===jewelCase[level]&&!crown){
   if(pass){
    pass=false;crown=true;crowns++;lootCarried+=2;cut=duration;alert=0;
    if(crowns===3)g.medal(2);
    total+=300;g.score(total);award(x,y,'CROWN +300',gold);
    g.burst(x,y,blue,30);g.ring?.(x,y,gold,96);g.flash?.(gold,.18);
    g.note?.(72,.14,'triangle',.25);g.note?.(79,.22,'triangle',.28)
   }else g.popup(x,y,'Need a blue pass',blue)
  }
  const ch=map[player];
  if(ch==='*'){
   map[player]='.';total+=100;g.score(total);gems--;lootCarried++;
   award(x,y,gems?'+100':'EXIT OPEN',mint);
   g.ring?.(x,y,mint,58);g.note?.(70+lootCarried*3,.15,'triangle',.24)
  }else if(ch==='K'){
   map[player]='.';map=map.map(ch=>ch==='+'?'.':ch);total+=50;g.score(total);award(x,y,'UNLOCKED');
   g.ring?.(x,y,gold,62);g.note?.(67,.16,'triangle',.24)
  }else if(ch==='E'&&!gems){
   if(crown&&!hits)g.medal(1);
   finish=true;banner=1.15;
   total+=200+Math.max(0,300-Math.floor(clock)*5)+(hits?0:150);g.score(total);
   g.fx('clear');g.burst(x,y,mint,26);g.ring?.(x,y,mint,105);g.flash?.(mint,.16);
   g.note?.(64,.14,'triangle',.24);g.note?.(71,.18,'triangle',.24);g.note?.(76,.28,'triangle',.28)
  }
 }
 // Same tile traversal for detection and the painted cone.
 function ray(a,angle,range){
  let dx=Math.cos(angle),dy=Math.sin(angle),ix=Math.floor((a.x-38)/52),iy=Math.floor((a.y-60)/52),
   sx=dx<0?-1:1,sy=dy<0?-1:1,
   tx=dx?(38+52*(ix+(sx>0))-a.x)/dx:Infinity,ty=dy?(60+52*(iy+(sy>0))-a.y)/dy:Infinity;
  while(Math.min(tx,ty)<range){
   let d=Math.min(tx,ty);
   if(tx<ty){ix+=sx;tx+=52/Math.abs(dx)}else{iy+=sy;ty+=52/Math.abs(dy)}
   if(ix<0||ix>=W||solid(iy*W+ix))return d
  }
  return range
 }
 const length=hard?218:181,spread=hard?.64:.52;
 function update(dt){
  if(ended)return;
  time+=dt;
  for(let i=sparkles.length-1;i>=0;i--){
   const s=sparkles[i];s.life-=dt;
   if(s.life<=0){sparkles.splice(i,1);continue}
   s.x+=s.vx*dt;s.y+=s.vy*dt
  }
  for(let i=ghosts.length-1;i>=0;i--){
   ghosts[i].life-=dt;if(ghosts[i].life<=0)ghosts.splice(i,1)
  }
  if(banner>0){
   if((banner-=dt)<=0){
    banner=0;
    if(finish){
     if(level===floors.length-1){ended=true;g.over('The perfect haul','Five galleries • '+crowns+'/5 crowns');return}
     level++;load();finish=false
    }else reset()
   }
   return
  }
  cut=Math.max(0,cut-dt);clock+=dt;grace=Math.max(0,grace-dt);cloak=Math.max(0,cloak-dt);cooldown=Math.max(0,cooldown-dt);
  if(player===next){
   let d=turn||ax()||ay()*W;turn=0;
   if(d){route=[];if(open(player,d))next=player+d}
   else if(route.length)next=route.shift();
   if(Math.abs(next-player)===1)facing=next-player
  }
  const moving=player!==next;
  if(moving){
   tween=Math.min(1,tween+dt*4.65);
   x=X(player)+(X(next)-X(player))*tween;y=Y(player)+(Y(next)-Y(player))*tween;
   if(tween===1){player=next;tween=0;arrive();if(banner)return}
  }
  // Jewel-heist sparkle trail & shimmering cloak afterimages
  sparkClock+=dt;
  if(cloak>0&&moving&&sparkClock>.055){
   ghosts.push({x,y,facing,life:.24,max:.24})
  }
  const sparkRate=crown?.038:lootCarried>0?.06:moving?.095:99;
  if(sparkClock>=sparkRate){
   sparkClock=0;
   const cnt=crown?2:1;
   for(let k=0;k<cnt;k++){
    sparkles.push({
     x:x+(Math.random()-.5)*18,y:y+(Math.random()-.5)*16,
     vx:(Math.random()-.5)*22,vy:-12-Math.random()*20,
     r:crown?5.2:lootCarried>0?4.2:2.6,
     col:crown?(k?gold:'#fff7c2'):lootCarried>0?(Math.random()<.45?'#ffffff':mint):'#8deeff',
     life:.48+Math.random()*.28,max:.76,rot:Math.random()*pi
    })
   }
  }
  let seen=false,touch=false;
  for(let a of guards){
   if(cut){a.sees=false;a.susp=Math.max(0,a.susp-dt*2.4);a.state=0;continue}
   if(a.wait>0){
    a.angle+=pi*Math.min(dt,a.wait)/.93;a.wait-=dt
   }else{
    const u=X(a.b)-a.x,v=Y(a.b)-a.y,r=Math.hypot(u,v),s=dt*((hard?104:72)+level*4);
    if(r<=s){a.x=X(a.b);a.y=Y(a.b);[a.a,a.b]=[a.b,a.a];a.wait=.93}
    else{a.x+=u*s/r;a.y+=v*s/r}
   }
   const card=trailing(a);
   if(card&&Math.hypot(card.x-x,card.y-y)<22){
    pass=true;g.medal(0);g.fx('score');g.burst(x,y,blue,12);g.ring?.(x,y,blue,52);g.note?.(76,.14,'triangle',.24);
    g.popup(x,y,'PASS • Find the crown',blue)
   }
   const u=x-a.x,v=y-a.y,r=Math.hypot(u,v);
   a.sees=!cloak&&!grace&&r<length&&(r<29||(u*Math.cos(a.angle)+v*Math.sin(a.angle)>r*Math.cos(spread)&&ray(a,Math.atan2(v,u),r)>=r));
   if(a.sees){
    seen=true;if(r<29)touch=true;
    a.susp=clamp(a.susp+dt*(r<29?5:hard?2.6:1.7),0,1)
   }else{
    a.susp=Math.max(0,a.susp-dt*1.15)
   }
   const nextState=a.susp>=.52?2:a.susp>.04?1:0;
   if(nextState>a.state){
    a.pop=.34;
    if(nextState===1)g.note?.(64,.09,'triangle',.2);
    else{g.ring?.(a.x,a.y-28,rose,52);g.note?.(81,.11,'sawtooth',.2);g.note?.(88,.16,'square',.17)}
   }
   a.state=nextState;a.pop=Math.max(0,a.pop-dt)
  }
  alert=clamp(alert+dt*(touch?5:seen?(hard?2.6:1.65):-1.6),0,1);
  let laser=false;
  for(const i of [player,next])if(!cut&&'!='.includes(map[i])&&beam(i)<1.8&&Math.hypot(x-X(i),y-Y(i))<12)laser=true;
  if(alert>=1||laser){
   hits++;g.shake(5);g.fx('hit');g.burst(x,y,rose,20);g.ring?.(x,y,rose,88);g.flash?.(rose,.2);
   if(--lives===0){ended=true;g.over('Caught on camera','Reached '+floors[level].name);return}
   banner=.92
  }
 }
 function coneColor(s){
  // Smooth shift: Cyan (Patrol) -> Amber (? Suspicious) -> Crimson (! Alert)
  const lerp=(a,b,u)=>Math.round(a+(b-a)*u);
  let r,gr,b;
  if(s<=.5){
   const u=s*2;
   r=lerp(56,255,u);gr=lerp(232,188,u);b=lerp(255,54,u)
  }else{
   const u=(s-.5)*2;
   r=lerp(255,255,u);gr=lerp(188,46,u);b=lerp(54,85,u)
  }
  return [r,gr,b]
 }
 function jewel(u,v,s){
  at(u,v,0,()=>{
   c.scale(s,s);P('#27d3bc',-20,-5,-10,-15,10,-15,20,-5,0,17);
   P('#7effea',-20,-5,-10,-15,10,-15,20,-5);P('#fff',-8,-5,0,-15,8,-5);
   P('#00a79d',8,-5,20,-5,0,17);P('#abfff9',-20,-5,-8,-5,0,17)
  })
 }
 function cardIcon(u,v,scale){
  at(u,v,-.2,()=>{
   c.scale(scale,scale);
   rr(c,-15,-10,30,21,4,'#3098eb',ink,4);
   rr(c,-15,-10,30,21,4,blue,'#e4faff',2);
   R(-14,-6,28,4,'#114688');D(-8,4,3,'#fff');
   L('#114688',2,-2,3,10,3);L('#114688',2,-2,6,5,6)
  })
 }
 function coronet(u,v,scale){
  at(u,v,0,()=>{
   c.scale(scale,scale);
   P('#be711f',-19,-10,-8,-3,0,-15,8,-3,19,-10,15,12,-15,12);
   P(gold,-19,-10,-8,-3,0,-15,8,-3,19,-10,14,6,-14,6);
   for(let k of [-1,0,1])D(k*18,k?-10:-15,3,'#fff4a0');
   P(rose,-4,1,0,-5,4,1,0,6);
   L('#fff3a1',3,-14,10,14,10)
  })
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#10172c','#080c1c'));
  const tint=['#736ebd','#ae5a76','#3a87ad','#478b87','#8969ab'][level];
  rr(c,34,56,892,476,9,ink,tint,3);
  map.forEach((ch,i)=>{
   const u=X(i),v=Y(i);
   R(u-26,v-26,52,52,i%2?'#23334d':'#283a54');
   P('#bbccff10',u-12,v,u,v-12,u+12,v,u,v+12);
   if(ch==='#'){
    R(u-26,v-26,52,52,'#0e172d');
    rr(c,u-25,v-25,50,42,4,G(v-23,v+18,tint,'#354164'), '#9aaada');
    rr(c,u-19,v-19,38,30,2,'#181b396e','#b3d1ff44');
    if(i%3===1){
     R(u-13,v-15,26,22,gold);R(u-11,v-13,22,18,'#3f3664');D(u+5,v-8,3,'#ffbd85');
     P('#ec8092',u-11,v+5,u-4,v-7,u+6,v+5);P('#8cece7',u-5,v+5,u+5,v-4,u+11,v+5)
    }
   }
  });
  const cx=X(jewelCase[level]),cy=Y(jewelCase[level]);
  if(!crown){
   rr(c,cx-23,cy-23,46,46,9,pass?'#644029':'#0b1d35',pass?gold:blue,2);
   if(pass){
    let pulse=(time*1.1)%1;
    at(cx,cy,0,()=>{
     c.globalAlpha=1-pulse;D(0,0,27+pulse*22,null,27+pulse*22,gold,3)
    })
   }
   coronet(cx,cy-3+Math.sin(time*4)*2,.88);
   if(!pass){
    L('#c7efff65',3,cx-17,cy-4,cx-5,cy-17);
    cardIcon(cx,cy+14,.58)
   }
  }else{
   rr(c,cx-20,cy-20,40,40,8,'#0a2037',blue,1);
   L(blue,4,cx-9,cy,cx-3,cy+7,cx+11,cy-8);
   if(duration-cut<.72)at(cx,cy,0,()=>{
    let t=(duration-cut)/.72;
    c.globalAlpha=.7*(1-t);D(0,0,750*t+9,null,750*t+9,blue,8)
   })
  }
  // Translucent layered guard flashlight vision cones shifting Cyan -> Amber -> Crimson
  for(let gIdx=0;gIdx<guards.length;gIdx++){
   const a=guards[gIdx];
   if(cut)continue;
   const [cr,cg,cb]=coneColor(a.susp);
   const outerPts=[a.x,a.y],corePts=[a.x,a.y];
   for(let j=-29;j<=29;j++){
    const angle=a.angle+j*spread/29,r=ray(a,angle,length);
    outerPts.push(a.x+Math.cos(angle)*r,a.y+Math.sin(angle)*r);
    if(Math.abs(j)<=15){
     const crLen=Math.min(r,length*.94);
     corePts.push(a.x+Math.cos(angle)*crLen,a.y+Math.sin(angle)*crLen)
    }
   }
   const gOuter=c.createRadialGradient(a.x,a.y,6,a.x,a.y,length);
   gOuter.addColorStop(0,'rgba('+cr+','+cg+','+cb+',0.38)');
   gOuter.addColorStop(.65,'rgba('+cr+','+cg+','+cb+',0.2)');
   gOuter.addColorStop(1,'rgba('+cr+','+cg+','+cb+',0.05)');
   P(gOuter,...outerPts);
   const gCore=c.createRadialGradient(a.x,a.y,4,a.x,a.y,length*.94);
   gCore.addColorStop(0,'rgba(255,255,255,0.34)');
   gCore.addColorStop(.3,'rgba('+cr+','+cg+','+cb+',0.36)');
   gCore.addColorStop(1,'rgba('+cr+','+cg+','+cb+',0.02)');
   P(gCore,...corePts);
   // Subtle sweeping flashlight scan arc clipped inside outer cone
   c.save();
   c.beginPath();c.moveTo(outerPts[0],outerPts[1]);
   for(let k=2;k<outerPts.length;k+=2)c.lineTo(outerPts[k],outerPts[k+1]);
   c.closePath();c.clip();
   const scanR=((time*78+gIdx*55)%length);
   c.beginPath();c.arc(a.x,a.y,scanR,a.angle-spread,a.angle+spread);
   c.strokeStyle='rgba('+cr+','+cg+','+cb+','+(0.42*(1-scanR/length))+')';
   c.lineWidth=3.5;c.stroke();
   c.restore();
   L('rgba('+cr+','+cg+','+cb+',0.62)',1.4,...outerPts,a.x,a.y);
   // Flashlight lens flare dot on guard
   const fx=a.x+Math.cos(a.angle)*14,fy=a.y+Math.sin(a.angle)*14;
   D(fx,fy,7,'rgba('+cr+','+cg+','+cb+',0.55)');D(fx,fy,3,'#ffffff')
  }
  map.forEach((ch,i)=>{
   let u=X(i),v=Y(i);
   if(ch==='*'){
    D(u,v+13,21,'#131a2d',9,'#79acab');D(u,v+10,18,'#41879a',7);
    c.shadowColor=mint;c.shadowBlur=16;jewel(u,v-4+3*Math.sin(i+time*3),1);c.shadowBlur=0
   }
   if(ch==='E'){
    let col=gems?'#c3cfe5':mint;
    rr(c,u-24,v-24,48,48,6,gems?ink:'#07665a',col,2);T('EXIT',u,v+11,15,col);
    L(col,3,u-12,v-9,u+11,v-9);L(col,3,u+4,v-16,u+11,v-9,u+4,v-2)
   }
   if(ch==='+'){
    rr(c,u-25,v-25,50,50,5,'#864325',gold,2);D(u,v-5,9,ink,11,gold,4);
    rr(c,u-13,v-4,26,20,4,gold);D(u,v+5,4,ink)
   }
   if(ch==='K')at(u,v,-.65,()=>{
    D(-9,0,10,null,10,gold,6);L(gold,6,1,0,19,0,19,8);L(gold,4,10,0,10,7)
   });
   if('!='.includes(ch))at(u,v,ch==='!'?0:pi/2,()=>{
    const b=beam(i);
    if(cut){
     for(let k of [-1,1])rr(c,-11,k*22-4,22,8,2,ink,blue,2);
     return
    }
    // The arc empties at the next switch, including the last safe instant.
    c.strokeStyle=b<1.8?rose:b>2.93?gold:mint;c.lineWidth=3;
    c.beginPath();c.arc(0,0,19,-pi/2,-pi/2+2*pi*(b<1.8?1-b/1.8:(3.4-b)/1.6));c.stroke();
    for(let k of [-1,1])rr(c,-11,k*22-4,22,8,2,ink,rose,2);
    if(b<1.8){
     c.shadowBlur=11;c.shadowColor=rose;L(rose,7,0,-19,0,19);c.shadowBlur=0;L('#ffebed',2,0,-19,0,19)
    }else for(let k=-15;k<=15;k+=6)D(0,k,b>2.93?2.5:1.7,b>2.93?gold:rose)
   })
  });
  for(let n of route)D(X(n),Y(n),3,'#fff');
  for(let a of guards){
   const card=trailing(a);
   if(card){
    L(blue,2,a.x,a.y,card.x,card.y);
    D(card.x,card.y,20+2*Math.sin(time*5),'#277edd55',20,blue,1.5);
    cardIcon(card.x,card.y,1)
   }
  }
  for(let a of guards)at(a.x,a.y,a.angle,()=>{
   D(0,3,19,'#090c21aa');rr(c,-12,-19,22,38,10,'#ac385f',ink,2);
   D(6,0,13,'#ffbe93');D(-2,0,14,G(-15,15,'#ff9776','#e44566'),14,ink,2);
   rr(c,6,-11,9,22,4,'#472039');R(12,-7,3,14,gold);D(-3,0,5,gold,5,'#a63d4f')
  });
  if(cut)for(let a of guards){
   D(a.x,a.y,23,'#448bd1aa',23,blue,2);
   for(let j of [-1,1])rr(c,a.x+j*6-3,a.y-8,6,16,2,'#fff')
  }
  // Jewel-heist sparkle trail & cloak afterimages behind Velvet Paws
  for(const gh of ghosts){
   const u=gh.life/gh.max;
   c.save();c.globalAlpha=u*.28;
   D(gh.x,gh.y,17,'#45ffd444',17,mint,1.6);
   c.restore()
  }
  for(const sp of sparkles){
   const u=sp.life/sp.max,sr=sp.r*(.35+.75*u);
   at(sp.x,sp.y,sp.rot+time*3,()=>{
    c.globalAlpha=u*.95;
    P(sp.col,0,-sr*1.7,sr*.42,-sr*.42,sr*1.7,0,sr*.42,sr*.42,0,sr*1.7,-sr*.42,sr*.42,-sr*1.7,0,-sr*.42,-sr*.42)
   })
  }
  at(x,y,0,()=>{
   if(cloak){
    // Shimmering holographic stealth cloak outline & oscillating scan rings
    const shim=.5+.5*Math.sin(time*14);
    D(0,0,26+shim*3,'rgba(86,255,222,0.16)',26+shim*3,'rgba(86,255,222,0.45)',1.5);
    c.save();c.setLineDash([7,5]);c.lineDashOffset=-time*40;
    c.shadowColor=mint;c.shadowBlur=12;
    D(0,0,22,null,22,mint,2.4);
    c.restore();
    c.globalAlpha=.42+.2*Math.sin(time*18)
   }
   c.scale(facing,1);
   D(0,12,20,'#0005',9);L('#76ceff',6,-9,11,-21,8,-22,1);D(0,9,13,ink);
   rr(c,-13,4,26,9,4,'#ff4d76');
   const ears=[-16,0,-19,-21,-5,-15,6,-15,18,-21,16,0];
   L('#a0edff',3,...ears);P(ink,...ears);D(0,-4,18,ink,14,'#a0edff',2);
   P(ink,...ears);D(-5,-5,4,mint,5);D(10,-5,4,mint,5);D(3,0,2,'#fa89a9');
   if(cloak){
    for(let sy=-16;sy<=12;sy+=5)R(-15,sy+(time*24%5),30,1.4,'rgba(130,255,235,0.42)')
   }
   if(alert){rr(c,-23,-30,46,7,3,ink);R(-21,-28,42*alert,3,rose)}
  });
  // Crisp overhead ? / ! / !! stealth alert popups above suspicious/alert guards
  for(const a of guards){
   if(cut||a.susp<=.04)continue;
   const isAlert=a.susp>=.52,isHigh=a.susp>=.78;
   const col=isAlert?'#ff365c':'#ffbe3b';
   const sc=1+(a.pop>0?.42*Math.sin((a.pop/.34)*pi):0);
   const py=a.y-35-Math.sin(time*10)*2;
   at(a.x,py,0,()=>{
    c.scale(sc,sc);
    c.shadowColor=col;c.shadowBlur=12;
    D(0,0,15,'#091022eb',15,col,2.4);
    c.shadowBlur=0;
    c.beginPath();c.arc(0,0,15,-pi/2,-pi/2+2*pi*a.susp);
    c.strokeStyle='#ffffff';c.lineWidth=2.4;c.stroke();
    T(isHigh?'!!':isAlert?'!':'?',0,1,isHigh?18:21,col)
   })
  }
  T((level+1)+'/5   '+floors[level].name,40,29,21,'#fff','left');
  jewel(298,28,.76);T(gems?gems+' LEFT':'EXIT OPEN',325,29,18,mint,'left');
  if(alert)T('SPOTTED',525,29,18,rose);
  else if(cut){
   T('OFFLINE '+cut.toFixed(1),525,25,18,blue);
   R(466,40,118*cut/duration,4,blue)
  }else if(crown){
   coronet(495,29,.8);T(crowns+'/5',545,29,19,gold)
  }else{
   cardIcon(479,29,.9);
   if(pass)L(mint,4,469,30,476,37,490,19);
   L(pass?gold:blue,3,508,29,536,29,529,22);
   L(pass?gold:blue,3,536,29,529,36);
   coronet(565,29,.86)
  }
  for(let i=0;i<(hard?2:3);i++)T('♥',636+30*i,30,26,i<lives?rose:'#445170');
  rr(c,750,6,173,44,13,cooldown?'#253951':mint);
  T(cloak?'CLOAK  '+cloak.toFixed(1):cooldown?'READY IN  '+Math.ceil(cooldown):'CLOAK',837,29,19,cooldown?'#fff':ink);
  if(banner>0){
   rr(c,290,224,380,90,17,ink,finish?mint:rose,2);
   T(finish?'Gallery cleared':'Alarm tripped',480,254,26,finish?mint:rose);
   T(finish?((hits?'Escaped':'Clean +150')+'  •  '+crowns+'/5 crowns'):'Loot secured • '+lives+' left',480,288,18)
  }
 }
 return {update,draw,key,pointer,cancel}
}

// === playterritory ===
function playterritory(g){
 const {c,R,D,L,P,G,T,pi}=spTools(g),hard=g.mode===1,W=40,H=20,N=W*H,S=23,goal=hard?42:35;
 const X=i=>31.5+i%W*S,Y=i=>76.5+Math.floor(i/W)*S,dist=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W));
 const valid=(i,d)=>i+d>=0&&i+d<N&&dist(i,i+d)===1;
 const sea=new Uint8Array(N),line=new Uint8Array(N),nest=new Uint8Array(N),pearls=new Set(),dirs=[1,-1,W,-W];
 const names=['YOU','CORAL','AMBER','VIOLET'];
 const fleet=[[5,10,'#37f5ed','#047c96'],[32,5,'#ff719d','#aa285e'],[31,15,'#ffbe4b','#b75822'],[14,3,'#bca0ff','#723fbe']].slice(0,hard?4:3).map(([x,y,col,shade],j)=>{
  const home=y*W+x,id=j+1;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
   if(a*a+b*b<=13)sea[home+a+b*W]=id;
   if(a*a+b*b<=2)nest[home+a+b*W]=id
  }
  return {id,name:names[j],col,shade,home,i:home,prev:home,tail:[],plan:[],dir:j?-1:1,wait:0,f:1,speed:j?(hard?5.6:3.9)+gameRoll()*.5:7.6}
 });
 const me=fleet[0],amount=()=>sea.reduce((n,v)=>n+(v===1),0),pct=()=>Math.floor(owned*100/N);
 let t=0,clock=105,score=0,cuts=0,lives=3,owned=amount(),running=false,ended=false,swipe=null,started=false;
 const bubbles=Array.from({length:68},()=>[rand(30,929),rand(0,448),rand(1,4)]);
 const waves=[];
 function seed(){
  let open=[];
  for(let i=0;i<N;i++)if(!sea[i]&&!line[i]&&[...pearls].every(p=>dist(p,i)>5))open.push(i);
  if(open.length)pearls.add(open[Math.floor(gameRoll()*open.length)])
 }
 for(let p of [139,464,652,307,745])pearls.add(p);
 function points(n){score+=n;g.score(score)}
 const gold='#ffe385',full=60,wet=new Float32Array(N);
 let energy=full,flash=[],zipTime=0;
 // Trace the shortest clear route to friendly water, without doubling back along the tail.
 function route(){
  if(energy<full||!me.tail.length||me.wait)return [];
  const from=new Int16Array(N).fill(-1),q=[me.i];
  from[me.i]=me.i;
  for(let depth=0,j=0;depth<13;depth++){
   let limit=q.length;
   while(j<limit){
    const i=q[j++];
    for(let d of dirs){
     const p=i+d;
     if(!valid(i,d)||from[p]!==-1||line[p]===1)continue;
     if(sea[p]===1){
      const path=[p];
      for(let v=i;v!==me.i;v=from[v])path.push(v);
      return path.reverse()
     }
     if(!nest[p]){from[p]=i;q.push(p)}
    }
   }
  }
  return []
 }
 function zip(){
  if(ended||me.wait)return;
  const path=route();
  if(!path.length){
   g.popup(X(me.i),Y(me.i),energy<full?'Bank a pearl or more tiles':me.tail.length?'Swim closer to cyan':'Start a trail first',gold);
   return
  }
  energy=0;flash=[me.i,...path];zipTime=.46;running=false;
  for(let p of path){
   me.dir=p-me.i;me.i=me.prev=p;
   if(line[p])sever(fleet[line[p]-1],me);
   if(sea[p]!==1){line[p]=1;me.tail.push(p)}
  }
  me.f=1;g.shake(2);g.burst(X(flash[0]),Y(flash[0]),gold,15);
  bank(me,true)
 }
 function finish(won){
  if(won&&hard&&lives===3)g.medal(2);
  ended=true;
  if(won)points(lives*200+(hard?Math.ceil(clock)*10:0));
  g.over(won?'Reef reclaimed!':lives?'Tide turned':'Out of ink',pct()+'% claimed · '+cuts+' rival cuts')
 }
 function sever(a,killer){
  for(let p of a.tail)line[p]=0;
  a.tail=[];a.plan=[];a.wait=a===me?1.15:4;
  g.burst(X(a.i),Y(a.i),a.col,22);g.ring?.(X(a.i),Y(a.i),a.col,72);
  if(a===me){
   lives--;running=false;g.shake(5);g.fx('hit');g.popup(X(a.i),Y(a.i),'Trail cut!',killer.col);
   if(!lives)finish(false)
  }else if(killer===me){
   cuts++;points(150);g.fx('boom');g.note?.(76,.16,'triangle',.25);g.popup(X(a.i),Y(a.i),'CUT +150',a.col)
  }
  a.i=a.prev=a.home;a.f=1
 }
 // Flood the sea from all exposed edges. Only cells behind the closed trail change hands.
 function bank(a,zipped=false){
  let id=a.id,gain=0,bonus=0,sumX=0,sumY=0;
  function paint(i){
   if(sea[i]===id||nest[i])return;
   gain++;sea[i]=id;sumX+=X(i);sumY+=Y(i);wet[i]=t+.47+Math.min(.33,dist(a.i,i)*.018)
  }
  for(let i of a.tail){line[i]=0;paint(i)}
  a.tail=[];a.plan=[];
  let seen=new Uint8Array(N),queue=[];
  function visit(i){if(!seen[i]&&sea[i]!==id){seen[i]=1;queue.push(i)}}
  for(let x=0;x<W;x++){visit(x);visit(N-W+x)}
  for(let y=0;y<N;y+=W){visit(y);visit(y+W-1)}
  for(let j=0;j<queue.length;j++){
   let p=queue[j];for(let d of dirs)if(valid(p,d))visit(p+d)
  }
  for(let i=0;i<N;i++)if(!seen[i])paint(i);
  for(let p of pearls)if(sea[p]===id){
   bonus++;pearls.delete(p);g.burst(X(p),Y(p),'#fff3b9',22);g.ring?.(X(p),Y(p),gold,78);
   for(let i=0;i<N;i++)if(dist(p,i)<=3)paint(i)
  }
  while(pearls.size<5){let size=pearls.size;seed();if(pearls.size===size)break}
  if(gain>0){
   const cx=sumX/gain,cy=sumY/gain;
   waves.push({x:cx,y:cy,col:a.col,age:0,maxAge:.65,maxR:clamp(56+gain*2.6,66,220),me:a===me});
   if(a===me){
    if(zipped&&gain>=15)g.medal(0);
    if(bonus>=2)g.medal(1);
    const before=energy;
    if(bonus)energy=full;
    else if(!zipped)energy=Math.min(full,energy+gain);
    let n=gain*5+bonus*100;points(n);g.fx(bonus||zipped?'clear':'score');g.burst(X(a.i),Y(a.i),a.col,14);
    g.ring?.(cx,cy,a.col,clamp(66+gain*2.5,74,210));
    g.ring?.(X(a.i),Y(a.i),bonus||zipped?gold:'#ffffff',clamp(48+gain*1.4,56,136));
    if(gain>=14||bonus)g.flash?.(bonus?gold:a.col,.14);
    g.note?.(60+Math.min(22,Math.floor(gain/2)),.18,'triangle',.26);
    if(bonus||zipped)g.note?.(76,.22,'triangle',.26);
    let label=bonus?(bonus>1?bonus+' pearls! ':'Pearl! '):zipped?'Zip! ':'';
    g.popup(X(a.i),Y(a.i),label+'+'+n+(before<full&&energy===full?' • ZIP ready':''),zipped||bonus?gold:a.col)
   }
  }
  owned=amount();if(pct()>=goal)finish(true)
 }
 // Sample sorties from the frontier, favoring fresh water and pearl-rich rectangles.
 function plot(a){
  let best=-Infinity,route=[];
  for(let k=0;k<30;k++){
   let d=dirs[k%4],side=(Math.abs(d)===1?W:1)*(gameRoll()<.5?-1:1),p=a.i,path=[],v=rand(0,3);
   while(valid(p,d)&&sea[p+d]===a.id){p+=d;path.push(d)}
   let span=3+Math.floor(gameRoll()*5),depth=3+Math.floor(gameRoll()*(hard?6:4));
   if(!valid(p,d)||!valid(p,side))continue;
   let w=0,h=0;
   while(h<depth&&valid(p,d)){p+=d;path.push(d);h++}
   while(w<span&&valid(p,side)){p+=side;path.push(side);w++}
   for(let x=0;x<=w;x++)for(let y=0;y<h;y++){
    let b=p-x*side-y*d;
    if(sea[b]!==a.id)v+=pearls.has(b)?19:sea[b]?1.4:1
   }
   while(h--&&valid(p,-d)){p-=d;path.push(-d)}
   v-=path.length*.72;
   if(v>best){best=v;route=path}
  }
  a.plan=route
 }
 function toward(i,target){
  let dx=target%W-i%W,dy=Math.floor(target/W)-Math.floor(i/W);
  return Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W
 }
 function steer(a){
  let threat=100,target=-1,range=hard?7:4;
  for(let b of fleet)if(b!==a&&!b.wait){
   for(let p of b.tail)if(dist(p,a.i)<range){target=p;range=dist(p,a.i)}
   for(let p of a.tail)threat=Math.min(threat,dist(p,b.i))
  }
  if(target>=0&&range>0&&(range===1||threat>2&&a.tail.length<14)){
   a.plan=[];return toward(a.i,target)
  }
  if(threat<=3&&a.tail.length>4)a.plan=[];
  if(!a.tail.length&&!a.plan.length)plot(a);
  if(a.plan.length)return a.plan.shift();
  let home=a.home;
  for(let i=0;i<N;i++)if(sea[i]===a.id&&dist(i,a.i)<dist(home,a.i))home=i;
  return toward(a.i,home)
 }
 function move(a){
  let d=a===me?a.dir:steer(a);
  a.prev=a.i;
  if(!valid(a.i,d))return;
  a.i+=d;a.dir=d;
  let p=a.i;
  if(line[p]&&line[p]!==a.id)sever(fleet[line[p]-1],a);
  if(ended)return;
  if(sea[p]===a.id){if(a.tail.length)bank(a)}
  else if(!line[p]){line[p]=a.id;a.tail.push(p)}
 }
 function update(dt){
  t+=dt;zipTime=Math.max(0,zipTime-dt);
  for(let i=waves.length-1;i>=0;i--){
   waves[i].age+=dt;if(waves[i].age>=waves[i].maxAge)waves.splice(i,1)
  }
  if(!started||ended)return;
  if(hard&&(clock-=dt)<=0){clock=0;finish(false);return}
  for(let a of fleet){
   if(a.wait){a.wait=Math.max(0,a.wait-dt);continue}
   if(a===me&&!running)continue;
   a.f+=dt*a.speed;
   if(a.f>=1){a.f-=1;move(a);if(ended)return}
  }
 }
 function turn(d){if(d){started=running=true;me.dir=d}}
 function key(k){
  if(k==='KeyX'){zip();return}
  if(k==='Space'){started=true;running=!running}
  else turn(({ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1,ArrowDown:W,KeyS:W,ArrowUp:-W,KeyW:-W})[k])
 }
 function pointer(type,x,y){
  if(type==='down'&&x>=556&&x<=789&&y<=62){swipe=null;zip();return}
  if(type==='down')swipe={x,y};
  if(!swipe)return;
  let dx=x-swipe.x,dy=y-swipe.y;
  if(Math.hypot(dx,dy)>26){
   turn(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W);swipe={x,y,did:true}
  }
  if(type==='up'){
   if(!swipe.did){
    dx=x-X(me.i);dy=y-Y(me.i);
    if(Math.hypot(dx,dy)<28)key('Space');
    else turn(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W)
   }
   swipe=null
  }
 }
 function drawCrown(cx,cy,sc,tilt=0){
  c.save();c.translate(cx,cy);c.rotate(tilt);c.scale(sc,sc);
  D(0,0,17,'rgba(255,227,133,0.28)');
  P('#b56c18',-13,-8,-6,-1,0,-12,6,-1,13,-8,10,9,-10,9);
  P(gold,-12,-7,-5,-1,0,-11,5,-1,12,-7,9,6,-9,6);
  for(const [gx,gy] of [[-12,-8],[0,-12],[12,-8]])D(gx,gy,2.3,'#fffbe0');
  D(0,2,2.4,'#37f5ed');D(-5,3,1.8,'#ff5a84');D(5,3,1.8,'#ff5a84');
  L('#fff8cc',1.8,-9,7,9,7);
  c.restore()
 }
 function draw(){
  R(0,0,960,540,'#05152d');
  rr(c,15,60,930,470,9,'#145475');
  R(20,65,920,460,G(65,525,'#105375','#102f54','#0b2043'));
  for(let [x,y,r] of bubbles)D(x,70+((y-t*(4+r)+448000)%448),r,null,r,'#82e4ff44');
  // Tally live territory counts for the animated #1 crown and live top-4 leaderboard
  const counts=new Int16Array(fleet.length+1);
  for(let i=0;i<N;i++)if(sea[i])counts[sea[i]]++;
  const standings=fleet.map(a=>({a,cnt:counts[a.id],pct:counts[a.id]*100/N})).sort((u,v)=>v.cnt-u.cnt||u.a.id-v.a.id);
  const leaderId=standings[0]?.a.id||1;
  // Pass 1: 3D raised ink-slab drop lip on exposed bottom edges
  for(let i=0;i<N;i++){
   if(!sea[i])continue;
   if(!valid(i,W)||sea[i+W]!==sea[i]){
    R(X(i)-11.5,Y(i)+10.5,S,5,'rgba(2,10,28,0.52)')
   }
  }
  // Pass 2: Glossy ink-sheen territory tiles
  for(let i=0;i<N;i++){
   let x=X(i)-11.5,y=Y(i)-11.5,a=fleet[sea[i]-1];
   if(a){
    R(x,y,S,S,a.shade);
    R(x+1,y+1,21,21,a.col+'40');
    // Sweeping diagonal liquid ink-sheen highlight
    const sheen=Math.sin((i%W)*.26+Math.floor(i/W)*.26-t*2.4);
    if(sheen>.58)R(x+2,y+2,19,19,'rgba(255,255,255,'+((sheen-.58)*.28).toFixed(3)+')');
    for(let d of dirs)if(!valid(i,d)||sea[i+d]!==a.id){
     R(x+(d===1?20:0),y+(d===W?20:0),Math.abs(d)===1?3:23,Math.abs(d)===W?3:23,a.col)
    }
    // Crisp top specular gloss bevel along exposed top rim
    if(!valid(i,-W)||sea[i-W]!==a.id)R(x+2,y+2,19,2.6,'rgba(255,255,255,0.44)');
    if(nest[i])D(X(i),Y(i),4,a.col+'66');
    const wash=(wet[i]-t)/.47;
    if(wash>0&&wash<=1){
     const r=11.5*wash;
     rr(c,X(i)-r,Y(i)-r,r*2,r*2,r*.55,'rgba(255,255,255,0.58)')
    }
   }else R(x+1,y+1,22,22,i%2===Math.floor(i/W)%2?'#b4f9ff09':'#04133226')
  }
  // Smooth pulsing capture expansion waves across newly claimed water
  for(const wv of waves){
   const u=wv.age/wv.maxAge,r=14+wv.maxR*Math.sin(u*pi*.5);
   c.save();c.globalAlpha=(1-u)*(wv.me?.78:.4);
   D(wv.x,wv.y,r,null,r,wv.col,4.5*(1-u)+1);
   D(wv.x,wv.y,r*.72,null,r*.72,'#ffffff',2*(1-u)+.5);
   c.restore()
  }
  for(let p of pearls){
   let x=X(p),y=Y(p)+Math.sin(p+t*3)*2;
   D(x,y,15,'#ffe8a933');D(x,y,9,G(y-9,y+9,'#ffffff','#ffea99','#fa948c'),9,'#fff5b8',1.5);
   D(x-3,y-3,3,'white');P('#ffffff',x+8,y-16,x+10,y-11,x+15,y-9,x+10,y-7,x+8,y-2,x+6,y-7,x+1,y-9,x+6,y-11)
  }
  for(let a of fleet)if(a.tail.length){
   for(let i of a.tail){
    let x=X(i),y=Y(i);
    rr(c,x-9,y-9,18,18,6,a.col,'#05132b',2);D(x,y,3,'#ffffff99')
   }
  }
  // Signal the exact section of ink in danger, even when the squid is far away.
  for(let p of me.tail)if(fleet.some(a=>a!==me&&!a.wait&&dist(p,a.i)<=3)){
   const r=9+Math.sin(t*13);
   D(X(p),Y(p),r,'#ff456a',r,'#fff',1.5);
   T('!',X(p),Y(p)+1,16)
  }
  const path=route();
  if(path.length){
   let last=me.i;
   for(let p of path){
    L('#132744',7,X(last),Y(last),X(p),Y(p));
    L(gold,3,X(last),Y(last),X(p),Y(p));
    D(X(last),Y(last),4,gold);
    const f=(t*3)%1;
    D(X(last)*(1-f)+X(p)*f,Y(last)*(1-f)+Y(p)*f,3,'white');
    last=p
   }
   const x=X(last),y=Y(last);
   D(x,y,10,'#113855',10,gold,3);
   L(gold,3,x-4,y,x,y+4,x+5,y-4)
  }
  if(zipTime>0){
   c.save();c.globalAlpha=zipTime/.46;c.lineCap='round';c.lineJoin='round';
   const pts=flash.flatMap(p=>[X(p),Y(p)]);
   L(gold,10,...pts);L('white',4,...pts);
   for(let p of [flash[0],me.i])D(X(p),Y(p),40-zipTime*60,null,40-zipTime*60,gold,3);
   c.restore()
  }
  for(let a of [...fleet].reverse()){
   if(a.wait)continue;
   let x=X(a.prev)+(X(a.i)-X(a.prev))*a.f,y=Y(a.prev)+(Y(a.i)-Y(a.prev))*a.f;
   c.save();c.translate(x,y);
   if(a===me){
    c.save();c.rotate(a.dir===1?0:a.dir===-1?pi:a.dir===W?pi/2:-pi/2);
    P('white',21,-7,31,0,21,7);c.restore()
   }else c.scale(.86,.86);
   D(0,10,20,'#00142a66',10);
   for(let z=-1;z<=1;z++)D(z*11,10+2*Math.sin(t*8+z),6,a.col,7,'#061f41',2);
   D(0,-3,18,G(-23,14,'#fff',a.col,a.shade),17,'#061f41',2);
   D(-7,-13,5,'#ffffff99',2.4);
   for(let z of [-7,7]){
    D(z,-1,7,'white',8);D(z+Math.sign(a.dir%W)*2,-1+Math.trunc(a.dir/W)*2,4,'#081c35',5);
    D(z-1,-3,1.4,'white')
   }
   c.restore();
   // Animated floating crown above the #1 territory leader
   if(a.id===leaderId){
    drawCrown(x,y-29+Math.sin(t*5.2)*3,a===me?.95:.82,Math.sin(t*3.4)*.14)
   }
  }
  // Sleek live top-4 % leaderboard HUD pinned cleanly in top-right of water
  const lbW=152,lbH=25+standings.length*22,lbX=780,lbY=72;
  rr(c,lbX,lbY,lbW,lbH,11,'rgba(5,16,35,0.78)','rgba(110,235,255,0.34)',1.4);
  T('LEADERBOARD',lbX+lbW/2,lbY+12,10,'#9dd6ee');
  const maxPct=Math.max(goal,standings[0]?.pct||1);
  standings.forEach((row,idx)=>{
   const ry=lbY+23+idx*22,isMe=row.a===me;
   rr(c,lbX+6,ry,lbW-12,18,5,isMe?'rgba(55,245,237,0.16)':'rgba(255,255,255,0.04)',isMe?me.col+'aa':null,1);
   const bw=Math.max(4,(lbW-14)*clamp(row.pct/maxPct,0,1));
   rr(c,lbX+7,ry+1,bw,16,4,row.a.col+'36');
   if(idx===0)drawCrown(lbX+17,ry+9,.42,0);
   else T('#'+(idx+1),lbX+17,ry+10,10.5,'#9db7d1');
   D(lbX+31,ry+9,4,row.a.col);
   T(row.a.name,lbX+39,ry+10,11,isMe?'#ffffff':'#d6e6f5','left');
   T(row.pct.toFixed(1)+'%',lbX+lbW-11,ry+10,11,idx===0?gold:row.a.col,'right')
  });
  T('YOU',22,31,19,me.col,'left');
  for(let j=0;j<3;j++){
   let x=91+j*30,col=j<lives?'#ff6c91':'#304364';
   D(x-5,27,7,col);D(x+5,27,7,col);P(col,x-12,28,x,43,x+12,28)
  }
  T(pct()+'%  /  '+goal+'%',263,23,21,'white');
  rr(c,192,40,143,8,4,'#1e4262');rr(c,192,40,143*Math.min(1,owned*100/N/goal),8,4,me.col);
  T(cuts+' CUTS',447,31,20,'#ff9ebb');
  const active=path.length>0;
  rr(c,563,6,218,49,14,active?gold:'#183451',energy===full?gold:'#54718e',2);
  const ink=active?'#0a2841':energy===full?gold:'#e5efff';
  P(ink,596,13,581,33,591,33,587,48,605,25,595,25);
  T('X  ZIP  '+(active?'• '+path.length:energy===full?me.tail.length?'13 MAX':'READY':energy+'/60'),686,29,19,ink);
  if(energy<full&&energy>0)rr(c,614,44,145*energy/full,4,2,gold);
  T(hard?Math.ceil(clock)+' s':me.tail.length?'TAIL  '+me.tail.length:'SAFE',931,31,21,me.tail.length?'#ffdf87':me.col,'right');
  if(!started||me.wait||(!running&&me.i===me.home)){
   rr(c,267,238,426,88,20,'#04132af2','#56f4ee',2);
   T(me.wait?'Regrowing ink…':'Arrows or swipe to swim',480,265,23,'#e1ffff');
   T('Tap ZIP or press X to close a gold route',480,299,18,gold)
  }
 }
 return {update,draw,key,pointer,cancel(){swipe=null}}
}

// === playdart ===
function playdart(g){
 const {c,R,D,L,P,G,T,at,ax,ay,action,pi,tau}=spTools(g),pro=g.mode===1,duo=g.mode===2,start=g.mode?301:201;
 const nums=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],step=pi/10;
 const X=280,Y=270,colors=['#61f6ee','#ffc260'],white='#fff6df',gray='#b3bdce';
 let level=0,turn=0,shots=[],left=[start,start],origin=start,points=0,darts=0;
 let time=0,phase='aim',timer=0,flight,clock=-1,drag=false,bust=false,aims=[{x:0,y:0},{x:0,y:0}],hint;
 let cpuX=0,cpuY=0,speed=0,boardVib=0,vibAngle=0,lastWobble=0;
 let callout={text:'',sub:'',col:'#ffdc74',life:0,max:1.4};
 const bot=()=>!duo&&turn===1,name=i=>duo?'P'+(i+1):i?['PIP','ACE','FOX'][level]:'YOU';
 function read(x,y){
  const r=Math.hypot(x,y),i=(Math.round(Math.atan2(x,-y)/step)+20)%20,n=nums[i];
  if(r>214)return {v:0,label:'Miss'};
  if(r<=11)return {v:50,label:'Bull',double:true};
  if(r<=25)return {v:25,label:'Outer bull'};
  const m=r>=198?2:r>=116&&r<=132?3:1;
  return {v:m*n,label:['', '', 'D','T'][m]+n,double:m===2}
 }
 // Cost each real bed separately so that, for example, D9 and 18
 // have different risks and only one can finish a Pro match.
 const beds=[],routes=new Map(),bank=[0,0],gold='#ffdc74',ice='#91bcff';
 let route=[],focused=false,earned=false;
 for(const r of [165,206,124,18,0]){
  for(let i=0;i<(r<25?1:20);i++){
   const x=Math.sin(step*i)*r,y=-Math.cos(step*i)*r,h=read(x,y);
   const risk=r===165?1:r===206?2.4:r===124?3.3:r===18?3.8:4;
   beds.push({...h,x,y,r,i,risk})
  }
 }
 const max=pro?170:180;
 function finish(n,count){
  if(n<1||n>60*count||!count)return null;
  const key=n*4+count;
  if(routes.has(key))return routes.get(key);
  let best=null,cost=Infinity;
  for(const b of beds){
   const rest=n-b.v;
   if(rest<0||!rest&&pro&&!b.double)continue;
   const tail=rest?finish(rest,count-1):{path:[],cost:0};
   if(!tail)continue;
   // Prefer shorter routes, then forgiving singles and doubles
   // which still leave an even number after a miss inside.
   const value=10+b.risk+tail.cost+(rest?-.001*b.v*count:b.r===206?b.v===32?-.6:b.v%4===0?-.3:0:0);
   if(value<cost){cost=value;best={cost,path:[b,...tail.path]}}
  }
  routes.set(key,best);return best
 }
 function plan(n,count){
  const out=n<=max&&finish(n,count);
  if(out)return out.path;
  // Set up an easy opening dart next visit, especially double 16.
  if(count===1&&n<=110){
   let pick,low=Infinity;
   for(const b of beds){
    const tail=finish(n-b.v,1);
    if(!tail)continue;
    const cost=b.risk+2*tail.cost-.001*b.v;
    if(cost<low){pick=b;low=cost}
   }
   if(pick)return [pick]
  }
  const next=n<=max&&finish(n,3);
  return [next?next.path[0]:beds.find(b=>b.v===60)]
 }
 function focus(){
  if(phase!=='aim'||bot()||!bank[turn])return;
  focused=!focused;g.fx('hit')
 }
 const width=()=>focused?.29:.14;
 const invalid=(n,h)=>n<0||pro&&(n===1||n===0&&!h.double);
 const tag=h=>h.label==='Outer bull'?'25':h.label;
 function prepare(){
  phase='aim';timer=0;drag=false;bust=false;speed=0;
  earned=false;
  route=plan(left[turn],3-shots.length);hint=route[0];
  if(bot()){
   const spread=(pro?[31,22,15]:[48,33,21])[level];
   cpuX=hint.x+rand(-spread,spread);cpuY=hint.y+rand(-spread,spread)
  }
 }
 prepare();
 function marker(){return 1-2*Math.abs(clock)}
 function predicted(){
  const e=marker(),miss=Math.sign(e)*Math.max(0,Math.abs(e)-width())*74,angle=1.2+.85*Math.sin(time*2);
  return {x:aims[turn].x+Math.cos(angle)*miss,y:aims[turn].y+Math.sin(angle)*miss}
 }
 function launch(){
  if(phase!=='aim')return;
  const {x,y}=bot()?{x:cpuX,y:cpuY}:predicted();
  flight={x,y,...read(x,y),focused};
  if(focused)bank[turn]--;
  focused=false;phase='fly';timer=.23;drag=false;g.fx('shoot')
 }
 function land(){
  const {x,y,v,double}=flight,n=left[turn]-v;
  shots.push(flight);if(!bot())darts++;
  bust=invalid(n,flight);
  left[turn]=bust?origin:n;
  boardVib=.24;vibAngle=Math.atan2(y,x);lastWobble=.38;
  g.note?.(36,.08,'triangle',.34);
  if(!bot()){
   g.score(points+origin-left[turn]);
   if(!bust){
    if(flight.label===hint.label){
     g.medal(0);
     if(!flight.focused&&bank[turn]<2){
      bank[turn]++;earned=true;
      g.burst(X+x,Y+y,gold,10)
     }
    }
    if(flight.focused&&double&&v!==50)g.medal(1);
    if(n===0&&origin>=100)g.medal(2)
   }
  }
  const turnSum=shots.reduce((s,d)=>s+d.v,0);
  if(!bust){
   g.ring?.(X+x,Y+y,v===50?gold:colors[turn],v>=50?76:42);
   if(shots.length===3&&turnSum===180){
    callout={text:'180!',sub:'MAXIMUM VISIT!',col:gold,life:1.6,max:1.6};
    g.flash?.(gold,.28);g.ring?.(X,Y,gold,180);g.shake(6);
    g.note?.(60,.16,'triangle',.3);g.note?.(67,.2,'triangle',.3);g.note?.(72,.28,'triangle',.34);g.note?.(76,.36,'triangle',.32)
   }else if(v===50){
    callout={text:'BULLSEYE!',sub:'50 PTS · DOUBLE BULL',col:'#ff546a',life:1.35,max:1.35};
    g.flash?.(gold,.2);g.ring?.(X,Y,gold,112);g.note?.(79,.24,'triangle',.32)
   }else if(n===0){
    callout={text:'CHECKOUT!',sub:origin+' OUT · '+shots.length+(shots.length===1?' DART':' DARTS'),col:'#34d399',life:1.45,max:1.45};
    g.flash?.('#34d399',.22);g.ring?.(X+x,Y+y,'#34d399',125);
    g.note?.(64,.16,'triangle',.28);g.note?.(71,.2,'triangle',.28);g.note?.(76,.3,'triangle',.32)
   }else if(shots.length===3&&turnSum>=100){
    callout={text:turnSum+'!',sub:turnSum>=140?'TON-40+ VISIT!':'TON+ VISIT!',col:gold,life:1.25,max:1.25};
    g.note?.(72,.2,'triangle',.26)
   }else if(flight.label.startsWith('T')&&v>=51){
    callout={text:'TRIPLE '+(v/3)+'!',sub:'+'+v+' PTS',col:colors[turn],life:.95,max:.95};
    g.note?.(74,.14,'triangle',.24)
   }else if(double&&v>0)g.note?.(69,.12,'triangle',.2)
  }else{
   callout={text:'BUST!',sub:'SCORE RESTORED TO '+origin,col:'#ff7766',life:1.1,max:1.1};
   g.ring?.(X+x,Y+y,'#ff7766',66)
  }
  if(!bust&&v>=40){g.burst(X+x,Y+y,colors[turn],18);g.fx('score')}else g.fx(bust?'boom':'hit');
  g.popup(X+x,Y+y-16,bust?'BUST':v?'−'+v:'MISS',bust?'#ff928a':white);
  phase='hit';timer=bust?1.12:n===0?.98:bot()?.39:.59
 }
 function advance(){
  if(left[turn]===0){
   if(bot()){phase='done';g.over(name(turn)+' wins',name(turn)+' checked out with '+left[0]+' left for you');return}
   points+=origin+Math.max(30,360-10*darts);g.score(points);g.fx('clear');
   if(duo||level===2){phase='done';g.over(duo?name(turn)+' wins!':'Cup champion!',duo?'Checked out in '+shots.length+' darts this turn':'Three straight wins');return}
   phase='round';timer=1.45;return
  }
  if(bust||shots.length===3){
   if(!bot())points+=origin-left[turn];
   turn=1-turn;shots=[];origin=left[turn];bust=false
  }
  prepare()
 }
 function update(dt){
  time+=dt;
  boardVib=Math.max(0,boardVib-dt);
  lastWobble=Math.max(0,lastWobble-dt);
  if(callout.life>0)callout.life=Math.max(0,callout.life-dt);
  if(phase==='done')return;
  if(phase!=='aim'){
   timer-=dt;if(timer>0)return;
   if(phase==='fly')land();
   else if(phase==='hit')advance();
   else {level++;turn=0;darts=0;left=[start,start];origin=start;shots=[];prepare()}
   return
  }
  timer+=dt;
  if(bot()){if(timer>(shots.length?.36:.76))launch();return}
  clock+=dt*(focused?.48:1)*(1.04+level*.22+(pro?.27:0));if(clock>=1)clock-=2;
  const dx=ax(),dy=ay(),a=aims[turn];
  if(dx||dy){
   speed=Math.min(speed+dt*590,240);
   move(a.x+dx*dt*speed,a.y+dy*dt*speed)
  }else speed=45
 }
 function move(x,y){
  const s=Math.max(1,Math.hypot(x,y)/220);aims[turn]={x:x/s,y:y/s}
 }
 function pointer(type,x,y){
  if(type==='up'){drag=false;return}
  if(phase!=='aim'||bot())return;
  if(type==='down'){
   if(x>555&&y>=320&&y<386){focus();return}
   if(x>555&&y>=386){launch();return}
   drag=x<552
  }
  if(drag){
   x-=X;y-=Y;
   const d=Math.hypot(x,y),r=d<10?0:Math.abs(d-124)<8?124:Math.abs(d-206)<8?206:d;
   move(d?x*r/d:0,d?y*r/d:0)
  }
 }
 function key(k){if(k==='KeyX')focus();else if(action(k)&&!bot())launch()}
 function cancel(){drag=false;speed=0}
 function dart(x,y,size,a,col){
  at(x,y,a,()=>{
   c.scale(size,size);
   P('#0304167a',0,0,56,7,69,-1,78,6,73,18,54,9);
   P('#d6eafe',0,0,17,-1.7,17,1.7);
   rr(c,14,-3.5,30,7,3,G(-4,4,'#657286','#fff','#93aac5','#182337'));
   for(let j=18;j<41;j+=4)L('#0e1739',1.4,j,-3,j,3);
   L(col,3,43,0,72,0);
   P(col,50,0,61,-12,76,-10,72,0,76,10,61,12);
   P('#17294c88',50,0,72,0,76,10,61,12);
   L('#fff',1.6,50,0,75,0)
  })
 }
 function board(ox=0,oy=0){
  at(X+ox,Y+oy,0,()=>{
   D(2,5,261,'#070716');
   D(0,0,257,G(-255,255,'#fff7b4','#b27a42','#4a271f','#ebb069'));
   D(0,0,252,G(-252,252,'#373855','#0e1025','#1b2135'),252,'#000',2);
   // Authentic outer steel number-ring wire & mounting clips
   D(0,0,245,null,245,'#9aa8bf66',1.6);
   D(0,0,218,'#060d1c',218,'#b89262',1);
   for(let i=0;i<20;i++){
    const a=i*step;
    T(nums[i],234*Math.sin(a),-234*Math.cos(a)+1,24,white);
    at(0,0,a-pi/2,()=>{
     function slice(r,q,col){
      c.beginPath();c.arc(0,0,r,-step/2,step/2);c.arc(0,0,q,step/2,-step/2,true);c.closePath();
      c.fillStyle=col;c.fill()
     }
     const b=i%2?'#05a67e':'#e02f43';
     slice(214,25,i%2?'#f4ddb2':'#141521');
     slice(214,198,b);slice(132,116,b)
    })
   }
   // Subtle glowing highlights on Double & Triple scoring rings
   c.save();
   c.shadowColor='#ffe69e';c.shadowBlur=7;
   D(0,0,206,null,206,'rgba(255,235,165,0.22)',14);
   D(0,0,124,null,124,'rgba(255,235,165,0.2)',14);
   c.restore();
   // Subtle sisal bristle fiber concentric texture
   for(const r of [56,92,158,184])D(0,0,r,null,r,'rgba(255,255,255,0.035)',1);
   // Crisp metallic bristle spider wire segments (radial + circular rings)
   for(let i=0;i<20;i++){
    const a=i*step+step/2,ca=Math.sin(a),sa=-Math.cos(a);
    L('#060912aa',2.6,ca*25+1,sa*25+1,ca*214+1,sa*214+1);
    L('#d9e5f5',1.35,ca*25,sa*25,ca*214,sa*214)
   }
   for(const r of [214,198,132,116]){
    D(1,1,r,null,r,'#05081288',2.4);
    D(0,0,r,null,r,'#dde8f7',1.45)
   }
   D(0,0,25,'#049c7c',25,'#e6f0fc',1.8);
   D(0,0,11,'#f22940',11,'#fff4cf',1.9);
   D(0,0,215,G(-214,216,'#fff4cc24','#fff9df00','#270f290f','#06031048'))
  })
 }
 function paintBed(b,col,ox=0,oy=0,alpha='48'){
  at(X+ox,Y+oy,b.i*step-pi/2,()=>{
   const ring=(inner,outer,a)=>{
    c.beginPath();c.arc(0,0,outer,-a,a);
    if(inner)c.arc(0,0,inner,a,-a,true);
    c.closePath();c.fillStyle=col+alpha;c.fill();
    c.lineWidth=3;c.strokeStyle=col;c.stroke()
   };
   c.shadowBlur=11;c.shadowColor=col;
   if(b.r<25)ring(b.r?11:0,b.r?25:11,pi);
   else if(b.r===165){ring(26,115,step/2);ring(133,197,step/2)}
   else ring(b.r-8,b.r+8,step/2)
  })
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#543048','#291932','#100e20'));
  for(let i=0;i<16;i++){
   L('#110c214f',5,i*64,0,i*64,540);L('#f7b78b27',1,i*64+3,0,i*64+3,540)
  }
  for(const y of [76,80,460,464])L('#e98b48',2,0,y,960,y);
  // Subtle damped board thud vibration when a dart sticks
  const vMag=boardVib>0?Math.sin(boardVib*88)*(boardVib/.24)*4.2:0;
  const vx=Math.cos(vibAngle)*vMag,vy=Math.sin(vibAngle)*vMag;
  board(vx,vy);
  const col=colors[turn],active=phase==='aim',a=aims[turn];
  const target=read(a.x,a.y),after=left[turn]-target.v,risky=invalid(after,target);
  if(active&&!bot()){
   // Live glowing highlight on hovered Double/Triple/Bull segment
   const hovBed=beds.find(b=>b.label===target.label);
   if(hovBed&&hovBed.r!==165)paintBed(hovBed,risky?'#ff6e66':col,vx,vy,'38');
   paintBed(hint,gold,vx,vy,'48')
  }
  shots.forEach((s,idx)=>{
   const wob=idx===shots.length-1&&lastWobble>0?Math.sin(lastWobble*68)*(lastWobble/.38)*.22:0;
   c.save();c.globalAlpha=active?.55:1;
   dart(X+vx+s.x,Y+vy+s.y,.96,-.6+wob,s.focused?ice:col);c.restore()
  });
  if(phase==='hit'){
   const radius=9+38*(1-timer/(bust?1.12:left[turn]===0?.98:bot()?.39:.59));
   D(X+vx+flight.x,Y+vy+flight.y,radius,null,radius,bust?'#ff775c':earned?gold:col,2.4)
  }
  if(active){
   const p=bot()?{x:cpuX,y:cpuY}:predicted();
   if(!bot()){
    if(Math.hypot(a.x-hint.x,a.y-hint.y)>20)at(X+hint.x,Y+hint.y,time*.9,()=>{
     c.setLineDash([5,4]);D(0,0,10,null,10,'#241421',5);D(0,0,10,null,10,'#fff071',3)
    });
    at(X+a.x,Y+a.y,0,()=>{
     const col=risky?'#ff7666':focused?ice:colors[turn];
     if(focused){
      c.setLineDash([6,4]);D(0,0,28,null,28,ice,2);c.setLineDash([])
     }
     for(const [w,k] of [[5,'#000b'],[2.4,col]]){
      D(0,0,16,null,16,k,w);
      for(let i=0;i<4;i++){c.rotate(pi/2);L(k,w,9,0,24,0)}
     }
     D(0,0,3,col)
    });
    L('#ffec9866',2,X+a.x,Y+a.y,X+p.x,Y+p.y)
   }
   D(X+p.x,Y+p.y,5.5,bot()?col:'#ffec78',5.5,'#141224',2)
  }
  // Realistic 3D dart flight zoom with converging board shadow & parabolic loft
  if(phase==='fly'){
   const f=clamp(timer/.23,0,1);
   const sx=X+flight.x+32*f,sy=Y+flight.y+44*f;
   D(sx,sy,5+16*f,'rgba(4,4,16,'+(0.38*(1-f*.55)).toFixed(2)+')',3+9*f);
   const dx=X+flight.x+295*f,dy=Y+flight.y+210*f*f-48*Math.sin(f*pi);
   c.save();c.globalAlpha=.35*f;
   L(col,4*f+1,dx+26,dy+14,dx+96,dy+48);
   c.restore();
   dart(dx,dy,1+2.35*f*f,-.6+.46*f,flight.focused?ice:col)
  }
  // Broadcast callout overlay ("180!", "BULLSEYE!", "CHECKOUT!")
  if(callout.life>0){
   const u=callout.life/callout.max,enter=clamp((1-u)*6,0,1),exit=clamp(u*4,0,1);
   const sc=.82+.22*Math.sin(enter*pi*.65);
   at(X,444,0,()=>{
    c.globalAlpha=Math.min(enter,exit);c.scale(sc,sc);
    rr(c,-172,-35,344,70,15,'rgba(12,14,32,0.94)',callout.col,2.6);
    R(-162,-24,7,48,callout.col);R(155,-24,7,48,callout.col);
    T(callout.text,0,-7,32,callout.col);
    T(callout.sub,0,19,13.5,white)
   })
  }
  rr(c,549,13,395,514,24,G(13,526,'#282843','#131528'), '#b18e69',2);
  const cx=746;
  T(duo?'301   /   LOCAL MATCH':(pro?'301 PRO':'201 CUP')+'    /    '+['QUARTERFINAL','SEMIFINAL','FINAL'][level],cx,39,21,'#ffe2a1');
  for(let i=0;i<2;i++){
   const x=569+185*i;
   rr(c,x,60,171,85,13,turn===i?colors[i]:'#0c1022');
   const ink=turn===i?'#12162c':gray;
   T(name(i),x+85,79,18,ink);
   T(left[i],x+85,116,44,ink)
  }
  T((pro?'Double out':'Exact zero')+'    •    '+name(turn)+'   '+(origin-left[turn])+' this turn',cx,165,18,col);
  for(let i=0;i<3;i++){
   const x=569+123*i,s=shots[i];
   rr(c,x,185,110,43,11,'#090f20','#484865');
   if(s)T(s.label==='Outer bull'?'25':s.label+(s.label===String(s.v)||!s.v?'':' · '+s.v),x+55,207,20,col);
   else dart(x+18,216,.89,-.3,i===shots.length?col:'#6e7390')
  }
  const won=left[turn]===0;
  const msg=bust?'Bust!  Turn undone':won?'Checkout!':bot()?name(turn)+' is throwing…':active?
   'Aim  '+tag(target)+'   →   '+(risky?'BUST':after?after+' left':'OUT!'):phase==='hit'?'Hit  '+tag(flight)+'   •   '+flight.v+' pts':'In flight';
  T(msg,cx,253,22,bust||active&&!bot()&&risky?'#ff9187':white);
  // Live Pro Checkout Hint Pill (e.g. Checkout: T20 · D16 when <=170!)
  const liveOut=!bot()&&left[turn]<=170?finish(left[turn],Math.max(1,3-shots.length)):null;
  const fullOut=!bot()&&left[turn]<=170?(liveOut||finish(left[turn],3)):null;
  if(fullOut&&!won&&!bust&&!(phase==='hit'&&earned)){
   const pillCol=liveOut?'#34d399':gold;
   rr(c,569,274,355,38,19,'#0b1c30',pillCol,2);
   const ckStr='Checkout: '+fullOut.path.map(tag).join(' · ');
   T(ckStr,cx,294,ckStr.length>24?17:19,pillCol)
  }else{
   const out=route.reduce((n,b)=>n-b.v,left[turn])===0;
   const next=route.map(tag).join(' · ');
   const guide=bot()?'Next up   •   '+name(0):active?(out?'Checkout: ':'Target: ')+next:
    bust?'Back to '+origin:won?origin+' in '+shots.length+' dart'+(shots.length===1?'':'s'):earned?'Gold hit!   +1 Focus':phase==='fly'?'Target   '+tag(hint):shots.length===3?'Turn complete':(3-shots.length)+' remaining';
   rr(c,569,274,355,38,19,'#0f1428',bot()?'#383d59':gold+'88',1.5);
   T(guide,cx,294,19,bot()?gray:gold)
  }
  const charge=bank[turn],bright=focused?'#101e37':charge?ice:gray;
  rr(c,567,324,359,54,12,focused?ice:'#101829',charge?ice:'#464863',2);
  if(!bot()){
   for(let j=0;j<2;j++){
    const x=590+j*23;
    D(x,351,8,j<charge?focused?'#254c93':ice:'#25253b',8,bright,2)
   }
   T(focused?'X   FOCUS ON   •   Cancel':charge?'X   FOCUS   •   Slow throw':'Hit gold to earn Focus',775,352,19,bright)
  }else T('Opponent at the line',cx,352,20,gray);
  rr(c,567,391,359,117,16,bot()?'#212539':focused?'#203c64':'#393e58',bot()?'#393e58':focused?ice:col,2);
  T(bot()?'CPU TURN':'THROW  •  Hit green',cx,420,23,bot()?gray:white);
  rr(c,cx-152,455,304,24,10,'#171629');
  rr(c,cx-67,455,134,24,5,'#976443');
  const w=148*width();
  rr(c,cx-w,454,w*2,26,5,'#05c482');
  if(!bot()){
   const mx=cx+marker()*148;
   rr(c,mx-5,446,10,42,5,'#fff','#191328',2)
  }
  if(phase==='round'){
   rr(c,69,213,422,114,17,'#111328f7',colors[0],2);
   T('Match won!',280,250,36,colors[0]);T('Next rival   •   '+['ACE','FOX'][level],280,294,23)
  }
 }
 return {update,draw,key,pointer,cancel}
}

// === playblocks ===
function playblocks(g){
 const {c,R,D,L,P,G,T,at,action}=spTools(g);
 const gold='#ffdb74',aqua='#76ffef',dim='#a6c3e6',panel='#0c1c3ad9';
 const colors=[['#fffaaf','#ffac19','#a23a25'],['#8bfffb','#00cce4','#095296'],['#ffd1fb','#f84296','#981b6d'],['#e7d5ff','#9967ff','#48259e'],['#b8ffae','#21eaa0','#067576'],['#ffd99e','#ff7342','#ab2a48']];
 const prism=6,ice='#b1faff';
 colors.push(['#ffffff','#79deff','#4c23c0']);
 let charge=2,beams=[];
 const pieces=['11','111','11/10','1111','11/11','111/010','111/100','110/011','100/100/111','111/111','11111','010/111/010'];
 const maps=[
 ['........','...4*...','...44...','........','........','11...2*2','11....22','.......2'],
 ['..22....','..*2..33','..4...*3','..4.....','.....1..','55...1..','5*...111','........'],
 ['111...44','1*.....4','......*4','...55...','...*5...','33......','.3....22','.3....2*'],
 ['...33...','.1.3*.*4','.1....44','.*5..2..','..5..2*.','44....2.','4*..55..','....5...'],
 ['*11..33*','11....33','...*4...','22.44...','.2...555','...33..*','1*..3...','11...*44']
 ];
 let board,hand,level=0,score=0,chain=0,miss=0,sel=0,col=3,row=5,stars,goal,t=0,delay=0,drag=false,show=true,flash=[],lost=false;
 let shards=[],shatterWaves=[],banner={text:'',sub:'',col:gold,life:0,max:1.2};
 const size=()=>g.compact?49:59,point=n=>[480+((n%8)-3.5)*size(),(g.compact?250:270)+(Math.floor(n/8)-3.5)*size()];
 function shape(cells,color){
  let w=1+Math.max(...cells.map(p=>p[0])),h=1+Math.max(...cells.map(p=>p[1]));
  let a=cells.slice().sort(([x,y],[u,v])=>Math.hypot(x-(w-1)/2,y-(h-1)/2)-Math.hypot(u-(w-1)/2,v-(h-1)/2)||y-v||x-u)[0];
  return {cells,w,h,a,color}
 }
 function gem(n,color){
  let cells=[];
  pieces[n].split('/').forEach((s,y)=>[...s].forEach((k,x)=>{if(+k)cells.push([x,y])}));
  return shape(cells,color)
 }
 const rotate=p=>shape(p.cells.map(([x,y])=>[p.h-1-y,x]),p.color);
 function tiles(p,x=col,y=row){
  return p.cells.map(([u,v])=>{
   u+=x-p.a[0];v+=y-p.a[1];
   return u<0||u>7||v<0||v>7?-1:u+8*v
  })
 }
 const fits=ns=>ns.every(i=>i>=0&&board[i]===null);
 function playable(p){
  for(let k=0;k<4;k++){
   for(let n=0;n<64;n++)if(fits(tiles(p,n%8,n>>3)))return true;
   p=rotate(p)
  }
  return false
 }
 function deal(){
  hand=[0,1,2].map(j=>{
   const cap=j===0?3:j===1?8:Math.min(12,8+level);
   let p=gem(Math.floor(rand(j===2?3:0,cap)),1+(Math.floor(t*3)+level+j*2)%5);
   for(let k=Math.floor(rand(0,4));k;k--)p=rotate(p);
   return p
  })
 }
 function stock(){
  hand[3]=charge===2?shape([[0,0]],prism):null
 }
 function cavern(){
  board=[...maps[level].join('')].map(v=>v==='.'?null:v==='*'?0:+v);
  stars=goal=board.filter(n=>n===0).length;
  if(!level)hand=[gem(1,4),gem(2,3),gem(4,5)];else deal();
  charge=2;stock();sel=0;show=!level;delay=0;shards=[];shatterWaves=[];banner.life=0
 }
 cavern();
 const all=Array.from({length:16},(_,k)=>Array.from({length:8},(_,i)=>k<8?k*8+i:(k-8)+i*8));
 const clears=ns=>all.filter(line=>line.every(i=>board[i]!==null||ns.includes(i)));
 // Trace the same paths for the preview and the committed move.
 function trace(ns){
  const full=clears(ns),paths=full.slice();
  for(const line of paths){
   for(const i of line){
    if(board[i]!==prism&&!(sel===3&&ns.includes(i)))continue;
    const cross=all[line[0]<8&&line[1]===line[0]+8?i>>3:8+i%8];
    if(!paths.includes(cross))paths.push(cross)
   }
  }
  return {full,rays:paths.slice(full.length)}
 }
 function place(){
  const p=hand[sel],ns=tiles(p),[x,y]=point(row*8+col);
  if(!fits(ns)){g.fx('hit');g.popup(x,y,'No fit','#ff94ad');return}
  const {full:lines,rays}=trace(ns);
  if(sel===3)charge=0;
  for(const i of ns)board[i]=p.color;
  let n=lines.length,gain=ns.length*10,found=0;
  if(n){
   chain++;miss=0;
   charge=Math.min(2,charge+n);
   if(rays.length){
    g.medal(0);
    if(rays.flat().some(i=>board[i]===0&&!lines.some(l=>l.includes(i))))g.medal(1);
    for(const line of rays)beams.push({line,life:.48});
    g.shake(3);gain+=rays.length*150
   }
   const totalLines=n+rays.length;
   for(const line of lines){
    shatterWaves.push({line,age:0,max:.42,col:gold});
    const [a0,b0]=point(line[0]),[a7,b7]=point(line[7]);
    g.ring?.((a0+a7)/2,(b0+b7)/2,gold,88)
   }
   for(const line of rays){
    shatterWaves.push({line,age:0,max:.48,col:ice});
    const [a0,b0]=point(line[0]),[a7,b7]=point(line[7]);
    g.ring?.((a0+a7)/2,(b0+b7)/2,ice,96)
   }
   for(const i of new Set([...lines,...rays].flat())){
    if(board[i]===null)continue;
    let star=board[i]===0;
    found+=+star;
    const dCell=Math.abs((i%8)-col)+Math.abs((i>>3)-row);
    g.burst(...point(i),star?gold:colors[board[i]][1],star?16:5);
    flash.push({i,age:-dCell*.024,color:board[i],popped:false});board[i]=null
   }
   stars-=found;if(found>=2)g.medal(2);
   gain+=n*n*100*chain+found*250;g.fx(found?'score':'clear');
   g.ring?.(x,y,found?gold:aqua,76+totalLines*26);
   if(totalLines>=2||found)g.hitstop?.(.03);
   if(totalLines>=2||chain>=2||found)g.flash?.(found?gold:aqua,.15);
   const baseNote=60+Math.min(14,(chain-1)*2);
   g.note?.(baseNote,.14,'triangle',.24);
   g.note?.(baseNote+4,.18,'triangle',.24);
   g.note?.(baseNote+7,.22,'triangle',.26);
   if(totalLines>=2||chain>=2||found)g.note?.(baseNote+12,.28,'sine',.28);
   // Escalating COMBO ×N! & multi-line shatter banners
   if(chain>=2){
    const cCol=chain>=5?'#ff66c4':chain===4?'#ff9852':chain===3?gold:aqua;
    const cSub=chain>=5?'LEGENDARY CASCADE!':chain===4?'UNSTOPPABLE!':chain===3?'CRYSTAL FRENZY!':totalLines>1?totalLines+' LINES SHATTERED!':'STREAK HEATING UP!';
    banner={text:'COMBO ×'+chain+'!',sub:cSub,col:cCol,life:1.25,max:1.25}
   }else if(totalLines>=2){
    const mTxt=totalLines===2?'DOUBLE CLEAR!':totalLines===3?'TRIPLE CLEAR!':'MEGA SHATTER!';
    banner={text:mTxt,sub:'+'+gain+' PTS',col:found?gold:aqua,life:1.15,max:1.15}
   }else if(found>=2){
    banner={text:'STAR BURST!',sub:found+' STARS FREED!',col:gold,life:1.15,max:1.15}
   }
   g.popup(x,y,(rays.length?(rays.length>1?'CHAIN BEAM  ':'BEAM  '):n>1?n+' LINES  ':'')+'+'+gain,found?gold:aqua)
  }else{
   if(++miss>=2)chain=0;
   g.fx('click');g.note?.(52,.07,'sine',.14)
  }
  hand[sel]=null;show=false;
  if(!stars){
   gain+=500*(level+1);delay=1.25;g.fx('clear');g.flash?.(gold,.2);
   g.note?.(64,.16,'triangle',.26);g.note?.(71,.2,'triangle',.26);g.note?.(76,.3,'triangle',.3)
  }else{
   if(!hand.slice(0,3).some(Boolean))deal();
   stock();
   sel=hand.findIndex(p=>p&&playable(p));
   if(sel<0){lost=true;delay=1.1;sel=hand.findIndex(Boolean)}
  }
  score+=gain;g.score(score)
 }
 function update(dt){
  beams=beams.filter(b=>(b.life-=dt)>0);
  shatterWaves=shatterWaves.filter(w=>(w.age+=dt)<w.max);
  if(banner.life>0)banner.life=Math.max(0,banner.life-dt);
  t+=dt;
  for(const f of flash){
   f.age+=dt;
   if(f.age>=0&&!f.popped){
    f.popped=true;
    const [fx,fy]=point(f.i),pal=colors[f.color]||colors[0];
    for(let k=0;k<4;k++){
     const ang=k*Math.PI/2+Math.random()*1.2,spd=65+Math.random()*130;
     shards.push({x:fx+(Math.random()-.5)*14,y:fy+(Math.random()-.5)*14,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-35,r:3.5+Math.random()*4,rot:Math.random()*Math.PI,vr:(Math.random()-.5)*12,col:k===0?'#ffffff':pal[k%2],life:.36+Math.random()*.22,max:.58})
    }
   }
  }
  flash=flash.filter(f=>f.age<.34);
  for(let i=shards.length-1;i>=0;i--){
   const sh=shards[i];sh.life-=dt;
   if(sh.life<=0){shards.splice(i,1);continue}
   sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;sh.vy+=260*dt;sh.rot+=sh.vr*dt
  }
  if(shards.length>160)shards.splice(0,shards.length-160);
  if(delay>0&&(delay-=dt)<=0){
   if(lost||level===4){
    delay=99;g.over(lost?'No more room':'All stars freed!',lost?'Cavern '+(level+1)+' of 5':'20 stars · 5 caverns')
   }else{level++;cavern()}
  }
 }
 function key(k){
  if(delay)return;
  if(/^Digit[1234]$/.test(k)){
   if(hand[+k[5]-1]){sel=+k[5]-1;g.fx('click')}
  }else if(k==='KeyX'){hand[sel]=rotate(hand[sel]);g.fx('click')}
  else if(action(k)){show=true;place();return}
  else if(k==='ArrowLeft')col=(col+7)%8;
  else if(k==='ArrowRight')col=(col+1)%8;
  else if(k==='ArrowUp')row=(row+7)%8;
  else if(k==='ArrowDown')row=(row+1)%8;
  else return;
  show=true
 }
 function card(i){
  return g.compact?[272+i*104,495,97,74]:i===3?[838,402,194,78]:[838,95+i*105,194,96]
 }
 const spin=()=>g.compact?[688,495,97,74]:[838,483,194,65];
 function pointer(type,x,y){
  if(delay)return;
  const hit=([u,v,w,h])=>Math.abs(x-u)<=w/2&&Math.abs(y-v)<=h/2;
  if(type==='down'){
   if(hit(spin())){key('KeyX');return}
   for(let i=0;i<4;i++)if(hit(card(i))){
    if(hand[i]){sel=i;g.fx('click');drag=true;show=false}
    return
   }
   drag=true
  }
  const s=size(),u=Math.floor((x-480)/s+4),v=Math.floor((y-(g.compact?250:270))/s+4);
  show=u>=0&&u<8&&v>=0&&v<8;
  if(show){col=u;row=v}
  if(type==='up'){if(drag&&show)place();drag=false}
 }
 function star(x,y,s){
  at(x,y,0,()=>{
   c.scale(s,s);
   P('#9b4212',0,-17,5,-6,17,-5,9,4,10,16,0,11,-10,16,-9,4,-17,-5,-5,-6);
   P('#fffbd7',0,-14,4,-4,14,-4,7,3,8,13,0,8,-8,13,-7,3,-14,-4,-4,-4)
  })
 }
 function block(x,y,s,index,willClear=false){
  const [hi,mid,lo]=colors[index];
  at(x,y,0,()=>{
   c.scale(s/60,s/60);
   // Crisp faceted crystal gem block lighting
   rr(c,-28,-28,56,56,9,lo);
   rr(c,-27,-28,54,51,9,G(-26,23,hi,mid,lo));
   // Top luminous crystal facet
   P('#ffffff66',-23,-26,23,-26,14,-15,-14,-15);
   // Left illuminated facet
   P('#ffffff2e',-26,-22,-15,-14,-15,11,-26,18);
   // Right deep shade facet
   P('#0b103a42',26,-22,15,-14,15,11,26,18);
   // Bottom refracted shadow facet
   P('#1a073858',-22,22,-14,12,14,12,22,22);
   // Center octagonal crystal table with refractive inner sheen
   rr(c,-15,-15,30,27,5,G(-15,12,mid,lo+'78'),'#ffffff42',1);
   P('rgba(255,255,255,0.24)',-13,-13,4,-13,-9,10,-13,6);
   // Crisp specular corner catchlight & glint
   L('#ffffffdd',2.2,-22,-17,-17,-22,-8,-22);
   D(-18,-18,2.6,'#ffffff');
   if(willClear){
    const pulse=.28+.22*Math.sin(t*11);
    rr(c,-27,-27,54,54,9,'rgba(255,248,190,'+pulse.toFixed(2)+')','#fff8b8',2.4)
   }
  });
  if(index===prism)at(x,y-2,0,()=>{
   c.scale(s/60,s/60);
   P('#392493',0,-25,25,0,0,25,-25,0);
   P('#ecfdff',0,-21,21,0,0,21,-21,0);
   P('#61e4ff',0,-20,0,0,-20,0);
   P('#b27dfa',20,0,0,20,0,0);
   const r=6+Math.sin(t*4);
   P('#342268',-18,0,-r,-r,0,-18,r,-r,18,0,r,r,0,18,-r,r);
   D(0,0,4.5,'white')
  });
  if(index===0){
   if(willClear)D(x,y,s*.46,'rgba(255,232,120,0.25)');
   star(x,y-1,s/52)
  }
 }
 function draw(){
  const sm=g.compact,s=size(),cy=sm?250:270,p=hand[sel],ns=show&&p?tiles(p):[],ok=fits(ns),preview=show&&ok?trace(ns):{full:[],rays:[]};
  const litSet=new Set(preview.full.flat()),castSet=new Set(preview.rays.flat());
  R(0,0,960,540,G(0,540,'#09102e','#284483','#196574'));
  for(let i=0;i<62;i++)D((i*161)%960,270+245*Math.sin(i*6.8)+6*Math.sin(i+t),1+i%2,'#afeaff66');
  for(let i=0;i<25;i++)at(i*43-14,590,Math.sin(i*33)*.47,()=>{
   let a=115+65*Math.sin(i*47);
   P('#125987',-41,0,-39,-a,0,-a-50,38,-a,42,0);
   P('#238eb5',-39,-a,0,-a-50,9,-a+18);
   P('#0a2d62',9,-a+18,38,-a,42,0,4,0)
  });
  rr(c,472-4*s,cy-4*s-8,8*s+16,8*s+16,17,'#061534','#6ddcea92',2);
  // Pre-drop clearing corridor background glow behind rows & columns that WILL clear
  for(const [group,colGlow] of [[preview.full,gold],[preview.rays,ice]]){
   for(const line of group){
    const [x0,y0]=point(line[0]),[x7,y7]=point(line[7]);
    const horiz=y0===y7;
    const rx=(horiz?x0-s*.48:x0-s*.5),ry=(horiz?y0-s*.5:y0-s*.48);
    const rw=horiz?s*7.96:s,rh=horiz?s:s*7.96;
    c.save();c.shadowColor=colGlow;c.shadowBlur=16;
    rr(c,rx,ry,rw,rh,10,colGlow+'2b',colGlow,2.5);
    c.restore()
   }
  }
  for(let i=0;i<64;i++){
   const [x,y]=point(i);
   const willLit=litSet.has(i),willCast=castSet.has(i);
   rr(c,x-s*.47,y-s*.47,s*.94,s*.94,7,(i+(i>>3))%2?'#152c52':'#142548');
   if(sel===3&&ok&&show&&(i%8===col||(i>>3)===row)){
    rr(c,x-s*.46,y-s*.46,s*.92,s*.92,8,'#63edff2d');
    if(board[i]===null)D(x,y,2.8,ice)
   }
   if(board[i]!==null)block(x,y,s,board[i],willLit||willCast);
   if(ns.includes(i)){
    c.globalAlpha=ok?.76:.24;block(x,y,s,p.color,willLit||willCast);c.globalAlpha=1;
    rr(c,x-s*.45,y-s*.45,s*.9,s*.9,8,ok?null:'#fa214384',ok?(willLit?gold:'white'):'#ff536b',2.2);
    if(i===row*8+col)D(x,y,6,'#08183590',6,'white',3)
   }
   if(willCast)rr(c,x-s*.46,y-s*.46,s*.92,s*.92,8,'#87ecff44',board[i]===0?gold:ice,2.8);
   if(willLit)rr(c,x-s*.46,y-s*.46,s*.92,s*.92,8,'#ffeb8838',gold,2.8)
  }
  // Animated live pre-drop clear shimmer sweep along every row & column that WILL clear
  for(const [group,colGlow] of [[preview.full,gold],[preview.rays,ice]]){
   for(const line of group){
    const [x0,y0]=point(line[0]),[x7,y7]=point(line[7]);
    const horiz=y0===y7,f=(t*1.9)%1;
    const sx=x0+(x7-x0)*f,sy=y0+(y7-y0)*f;
    c.save();c.shadowColor=colGlow;c.shadowBlur=14;
    if(horiz)rr(c,sx-s*.55,y0-s*.46,s*1.1,s*.92,8,'rgba(255,255,255,0.28)');
    else rr(c,x0-s*.46,sy-s*.55,s*.92,s*1.1,8,'rgba(255,255,255,0.28)');
    // Crisp glowing end-cap arrows pointing into the clearing row/col
    const pOff=4*Math.sin(t*9);
    if(horiz){
     P(colGlow,x0-s*.58-pOff,y0-7,x0-s*.44-pOff,y0,x0-s*.58-pOff,y0+7);
     P(colGlow,x7+s*.58+pOff,y0-7,x7+s*.44+pOff,y0,x7+s*.58+pOff,y0+7)
    }else{
     P(colGlow,x0-7,y0-s*.58-pOff,x0,y0-s*.44-pOff,x0+7,y0-s*.58-pOff);
     P(colGlow,x0-7,y7+s*.58+pOff,x0,y7+s*.44+pOff,x0+7,y7+s*.58+pOff)
    }
    c.restore()
   }
  }
  // Live floating clear count preview badge when hovering a clearing drop
  const prevTotal=preview.full.length+preview.rays.length;
  if(prevTotal>0&&!delay){
   const bTxt=preview.rays.length?'PRISM CLEAR ×'+prevTotal:prevTotal===1?'CLEAR LINE!':'CLEAR ×'+prevTotal+' LINES!';
   rr(c,396,cy-4*s-24,168,26,13,'#071936f0',preview.rays.length?ice:gold,2);
   T(bTxt,480,cy-4*s-11,13,preview.rays.length?ice:gold)
  }
  function ray(line,strength){
   const [x,y]=point(line[0]),[u,v]=point(line[7]);
   const dx=x===u?0:s*.44,dy=y===v?0:s*.44;
   c.globalAlpha=strength;
   L('#63ebff6a',16,x-dx,y-dy,u+dx,v+dy);
   L(ice,4,x-dx,y-dy,u+dx,v+dy);
   for(let k=0;k<4;k++){
    const f=(k+t*3)%4/4;
    D(x+(u-x)*f,y+(v-y)*f,4,'white')
   }
   c.globalAlpha=1
  }
  for(const line of preview.rays)ray(line,.54);
  for(const b of beams)ray(b.line,b.life/.48);
  // Sparkling line-shatter wave ribbon on cleared lines
  for(const sw of shatterWaves){
   const u=sw.age/sw.max,[x0,y0]=point(sw.line[0]),[x7,y7]=point(sw.line[7]);
   c.save();c.globalAlpha=(1-u)*.85;
   L(sw.col,18*(1-u)+3,x0,y0,x7,y7);
   L('#ffffff',7*(1-u)+1,x0,y0,x7,y7);
   c.restore()
  }
  for(let f of flash){
   if(f.age<0)continue;
   let [x,y]=point(f.i),u=1-f.age/.34;
   c.save();c.globalAlpha=clamp(u,0,1);
   block(x,y,s*(.35+.75*u),f.color,true);
   c.restore()
  }
  // Sparkling crystal shatter shards
  for(const sh of shards){
   const u=clamp(sh.life/sh.max,0,1);
   at(sh.x,sh.y,sh.rot,()=>{
    c.globalAlpha=u;
    const r=sh.r*u;
    P(sh.col,0,-r*1.5,r*.9,0,0,r*1.5,-r*.9,0)
   })
  }
  // Escalating COMBO ×N! / Multi-clear banner
  if(banner.life>0&&!delay){
   const u=banner.life/banner.max,enter=clamp((1-u)*7,0,1),exit=clamp(u*3.5,0,1);
   const sc=.78+.28*Math.sin(enter*Math.PI*.65);
   at(480,cy-s*1.95,0,()=>{
    c.globalAlpha=Math.min(enter,exit);c.scale(sc,sc);
    c.shadowColor=banner.col;c.shadowBlur=18;
    rr(c,-162,-34,324,68,16,'rgba(6,17,40,0.94)',banner.col,2.6);
    c.shadowBlur=0;
    T(banner.text,0,-8,30,banner.col);
    T(banner.sub,0,18,13.5,'#e9f6ff')
   })
  }
  if(sm){
   T('Cave '+(level+1)+'/5',283,23,22);
   star(373,23,.85);T((goal-stars)+'/'+goal,418,23,23,gold);
   T('×'+Math.max(1,chain),509,23,22,aqua);T(score.toLocaleString(),718,23,25,'white','right')
  }else{
   rr(c,22,26,196,488,18,panel,'#b8f5ff45');
   T('CAVERN  '+(level+1)+' / 5',120,61,21,aqua);
   block(120,133+Math.sin(t*2)*3,82,0);
   T('Free the stars',120,204,22);
   T((goal-stars)+' / '+goal,120,242,32,gold);
   L('#74b9da57',2,46,277,194,277);
   T('SCORE',120,309,16,dim);T(score.toLocaleString(),120,346,31);
   T('STREAK',120,401,16,dim);T('×'+Math.max(1,chain),120,439,35,aqua);
   T(chain?(miss?'Clear now!':'2 moves left'):'Clear a line',120,480,17,chain&&miss?gold:dim);
   T('PICK A GEM',838,25,18,dim)
  }
  for(let i=0;i<3;i++){
   const [x,y,w,h]=card(i),q=hand[i],on=sel===i;
   rr(c,x-w/2,y-h/2,w,h,15,on?'#164260':panel,on?aqua:'#7997c25c',on?3:1);
   if(!sm)T(i+1,x-75,y-31,18,on?aqua:dim);
   if(!q){T('✓',x,y,30,dim);continue}
   let z=Math.min(sm?28:42,(w-16)/q.w,(h-12)/q.h);
   for(let [u,v] of q.cells){
    let a=x+(u-(q.w-1)/2)*z,b=y+(v-(q.h-1)/2)*z;
    block(a,b,z,q.color);
    if(u===q.a[0]&&v===q.a[1])D(a,b,z*.14,'#00173580',z*.14,'white',2)
   }
  }
  {
   const [x,y,w,h]=card(3),on=sel===3,ready=!!hand[3];
   rr(c,x-w/2,y-h/2,w,h,15,on?'#284c77':ready?'#242660':panel,on?aqua:ready?'#aa95ff':'#7997c25c',on?3:2);
   if(!sm)T(4,x-75,y-18,18,on?aqua:dim);
   if(ready)block(x-(sm?0:41),y-(sm?13:0),sm?39:46,prism);
   if(!sm||!ready)T(ready?'Prism':'Prism '+charge+'/2',x+(ready?35:0),y-12,sm?19:21,ready?ice:dim);
   T(ready?(sm?'Prism':'Clear to fire'):(sm?'Lines':'Full lines'),x+(ready&&!sm?35:0),y+(sm?18:14),sm?20:16,ready?ice:dim)
  }
  const [x,y,w,h]=spin();
  rr(c,x-w/2,y-h/2,w,h,15,G(y-h/2,y+h/2,'#aeffec','#4adccc'));
  T(sm?'↻ Turn':'↻  Rotate   X',x,y,sm?20:22,'#073550');
  if(delay){
   rr(c,291,cy-54,378,108,18,'#071634ed',gold,2);
   T(lost?'No more room':'Cavern cleared!',480,cy-14,30,gold);
   T(lost?'Every rotation checked':'+'+500*(level+1)+' star bonus',480,cy+24,21)
  }
 }
 return {update,draw,key,pointer,cancel(){drag=false}}
}

// === playgoalie ===
function playgoalie(g){
 const {c,R,D,L,P,G,T,at,pi}=spTools(g),ink='#0b1a36',white='#faffff',aqua='#52eeff',gold='#ffcf41';
 const leagues=['Pond League','City League','All-Stars','Pro League','Polar Cup'],kits=['#f43e55','#9144df','#f67626','#0a968a','#cd1857'];
 const cx=i=>200+280*(i%3),cy=i=>i<3?166:390,keys='QWEASD';
 let t=0,stage=0,shot=0,lives=3,total=0,saves=0,combo=0,clean=true,phase='prep',age=0,wind,travel,goal,hint,sway,side;
 let pick=4,hx=480,hy=390,last=-2,drag=false,feedback='',color,won=false,ended=false;
 const mint='#56ffae',flame='#ff744a';
 // Heavy shots leave a loose puck. Clear it to a winger or risk the second chance.
 const rushAt=n=>n===1||n===4||stage>=2&&n===2;
 let outlet=0,loose=0,passTime=0,cleared=false,second=false,hadPass=false,hadStop=false,firstValue=0;
 let windPing=false,gloveRecoil=0,goalLamp=0,hornGlow=0;
 let saveFlash={x:480,y:270,age:1,col:aqua};
 let hornBanner={title:'',sub:'',col:gold,life:0,max:1.35};
 const iceSpray=[],skateMarks=[],confetti=[];
 function spawnIce(x0,y0,dir,count=10){
  for(let i=0;i<count;i++){
   iceSpray.push({
    x:x0+(Math.random()-.5)*22,y:y0+(Math.random()-.5)*14,
    vx:dir*(45+Math.random()*135)+(Math.random()-.5)*45,
    vy:-(35+Math.random()*90),
    r:1.8+Math.random()*2.8,life:.26+Math.random()*.24,max:.5
   })
  }
 }
 function start(){
  second=false;cleared=false;firstValue=0;windPing=false;
  if(shot===0){hadPass=false;hadStop=false}
  age=0;phase='prep';last=-2;
  let prev=goal;
  do goal=Math.floor(rand(0,6));while(prev===goal);
  hint=goal;
  loose=goal;
  // The outlet is always on a wing, in a different column from the save.
  outlet=(goal%3===1?(gameRoll()<.5?0:2):2-goal%3)+(gameRoll()<.5?0:3);
  passTime=1.46-.14*stage;
  if(stage>0&&(shot===4||gameRoll()<.11*stage))hint=(goal+Math.floor(rand(1,6)))%6;
  side=gameRoll()<.5?-1:1;sway=rand(100,195);
  wind=shot===0?1.6:rand(.9,1.4)-.09*stage;
  travel=1.22-.125*stage-(shot===4?.11:0)+rand(-.06,.07);
 }
 start();
 function cover(i){
  if(ended)return;
  if(i!==pick){
   const dir=Math.sign((i%3)-(pick%3))||1;
   spawnIce(hx,Math.max(380,hy+25),-dir,8);
   skateMarks.push({x0:clamp(hx,160,800),y0:clamp(hy+42,425,520),x1:clamp(cx(i),160,800),y1:clamp(cy(i)+42,425,520),alpha:.55});
   if(skateMarks.length>22)skateMarks.shift();
   pick=i;last=t
  }
  if(phase==='outlet'&&pick===outlet){
   cleared=hadPass=true;g.medal(0);
   g.ring?.(cx(outlet),cy(outlet),mint,84);g.note?.(76,.16,'triangle',.25);
   finishSave('OUTLET PASS',100,mint);
   g.fx('shoot')
  }
 }
 function key(k){
  let i=keys.indexOf(k.slice(3));
  if(k.startsWith('Key')&&i>=0)cover(i);
  if(k==='ArrowLeft'&&pick%3>0)cover(pick-1);
  if(k==='ArrowRight'&&pick%3<2)cover(pick+1);
  if(k==='ArrowUp'||k==='ArrowDown')cover(pick%3+(k==='ArrowDown'?3:0));
 }
 function cancel(){drag=false}
 function pointer(type,x,y){
  if(type==='down')drag=true;
  if(type==='up'||type==='cancel'){if(type==='up'&&drag)cover((x<340?0:x<620?1:2)+(y<278?0:3));cancel()}
  else if(drag)cover((x<340?0:x<620?1:2)+(y<278?0:3))
 }
 function blastHorn(big){
  hornGlow=big?1.45:.85;
  // Booming NHL stadium horn chord
  g.note?.(41,big?.62:.34,'sawtooth',big?.26:.18);
  g.note?.(48,big?.62:.34,'sawtooth',big?.2:.15);
  g.note?.(53,big?.56:.3,'triangle',big?.22:.16);
  const cnt=big?42:18;
  for(let i=0;i<cnt;i++){
   confetti.push({
    x:120+Math.random()*720,y:45+Math.random()*40,
    vx:(Math.random()-.5)*140,vy:70+Math.random()*160,
    r:3+Math.random()*3.5,rot:Math.random()*pi,vr:(Math.random()-.5)*10,
    col:[gold,aqua,mint,white,kits[stage]][i%5],life:1.1+Math.random()*.7,max:1.8
   })
  }
 }
 function finishSave(name,bonus,col){
  phase='break';age=0;combo++;color=col;
  let shutout=shot===4&&clean;
  if(shutout&&hadPass&&hadStop)g.medal(2);
  const pts=firstValue+bonus+(shutout?300:0);
  feedback=(shutout?'SHUTOUT SAVE!':name)+'  +'+pts;
  if(shutout){
   blastHorn(true);
   hornBanner={title:'SHUTOUT SAVE!',sub:leagues[stage].toUpperCase()+' SHUTOUT  •  +300 BONUS',col:gold,life:1.45,max:1.45};
   g.ring?.(480,270,gold,220);g.flash?.(gold,.26)
  }else if(second){
   blastHorn(false);
   hornBanner={title:'DOUBLE SAVE!',sub:'REBOUND ROBBERY  •  +'+pts+' PTS',col:gold,life:1.1,max:1.1}
  }else if(clean&&combo>=3){
   blastHorn(false);
   hornBanner={title:'SHUTOUT SAVE!',sub:'CLEAN SHEET  •  '+combo+' SAVE STREAK',col:aqua,life:1.05,max:1.05}
  }
  // First save points are banked at contact, even if the rebound goes in.
  total+=pts-firstValue;g.score(total);g.fx(combo>2?'score':'clear')
 }
 function impact(){
  const save=pick===goal,clutch=t-last<.25;
  age=0;
  if(!save){
   phase='break';lives--;clean=false;combo=0;color='#ff7985';goalLamp=.95;
   feedback=second?'REBOUND IN':'GOAL AGAINST';g.shake(7);g.fx('boom');g.flash?.('#ff2e4c',.28);
   g.ring?.(cx(goal),cy(goal),'#ff3b5c',110);g.note?.(38,.36,'sawtooth',.22);return
  }
  saves++;
  const gx=cx(goal),gy=cy(goal),isGlove=goal<3;
  // Dramatic glove-save hitstop, flash & expanding shock rings!
  g.hitstop?.(.03);
  g.ring?.(gx,gy,second?gold:isGlove?aqua:mint,second?124:92);
  g.ring?.(gx,gy,white,52);
  g.flash?.(second?gold:isGlove?aqua:white,second?.26:.18);
  saveFlash={x:gx,y:gy,age:0,col:second?gold:isGlove?aqua:mint};
  gloveRecoil=1;
  spawnIce(gx,gy+12,gx<480?-1:1,14);
  g.note?.(48,.07,'triangle',.28);g.note?.(second?79:isGlove?74:69,.16,'triangle',.24);
  g.burst(gx,gy,white,24);g.shake(2.5);
  if(second){
   hadStop=true;g.medal(1);
   finishSave('DOUBLE SAVE',250+(clutch?75:0),gold);
   return
  }
  firstValue=100+stage*25+Math.min(combo,5)*20+(clutch?75:0);
  total+=firstValue;g.score(total);
  if(rushAt(shot)){
   phase='outlet';g.fx('clear');return
  }
  finishSave(clutch?'CLUTCH SAVE':isGlove?'GLOVE SAVE':'STICK SAVE',0,aqua)
 }
 function rebound(){
  // The puck kicks out to the slot before the new shot. It cannot return to
  // the old save or the green lane, so holding the first save is never enough.
  let options=[0,1,2,3,4,5].filter(i=>i!==loose&&i!==outlet);
  goal=options[Math.floor(rand(0,options.length))];
  phase='fly';second=true;travel=1.18-.105*stage;age=0;last=-2;g.fx('shoot');g.shake(3)
 }
 function update(dt){
  if(ended)return;
  age+=dt;t+=dt;
  gloveRecoil=Math.max(0,gloveRecoil-dt*5.5);
  goalLamp=Math.max(0,goalLamp-dt);
  hornGlow=Math.max(0,hornGlow-dt);
  saveFlash.age=Math.min(1,saveFlash.age+dt*3.6);
  if(hornBanner.life>0)hornBanner.life=Math.max(0,hornBanner.life-dt);
  for(let i=iceSpray.length-1;i>=0;i--){
   const sp=iceSpray[i];sp.life-=dt;
   if(sp.life<=0){iceSpray.splice(i,1);continue}
   sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.vy+=240*dt
  }
  for(let i=confetti.length-1;i>=0;i--){
   const cf=confetti[i];cf.life-=dt;
   if(cf.life<=0){confetti.splice(i,1);continue}
   cf.x+=cf.vx*dt;cf.y+=cf.vy*dt;cf.vx*=.98;cf.rot+=cf.vr*dt
  }
  hx+=(cx(pick)-hx)*.24;hy+=(cy(pick)-hy)*.24;
  if(phase==='prep'){
   if(age>=wind*.78&&!windPing){windPing=true;g.note?.(64,.08,'sine',.16)}
   if(age>=wind){phase='fly';age=0;g.fx('shoot');g.note?.(45,.09,'triangle',.24)}
  }else if(phase==='fly'&&age>=travel)impact();
  else if(phase==='outlet'&&age>=passTime)rebound();
  else if(phase==='break'&&age>(shot===4?1.32:.72)){
   if(!lives||shot===4&&stage===4){
    ended=true;won=!!lives;
    if(won){total+=lives*500;g.score(total)}
    g.over(won?'Polar Cup champions!':'Season over',leagues[stage]+' · '+saves+' saves in '+(stage*5+shot+1)+' attempts');return
   }
   if(++shot===5){stage++;shot=0;lives=Math.min(3,lives+1);clean=true;g.fx('score')}
   start()
  }
 }
 const fans=Array.from({length:230},(_,i)=>[i*59%960,66+(i*13%52),[kits[0],aqua,'#4483c9',white,'#ffad54'][i%5]]);
 const baseScratches=Array.from({length:28},(_,i)=>[175+(i*97%610),428+(i*29%96),28+(i*13%46),(i%2?1:-1)*(10+i%14)]);
 function rink(){
  R(0,0,960,196,G(0,196,'#081327','#143d80','#23c2eb'));
  for(let i=-3;i<=3;i++){
   let x=480+i*145;
   const sweep=hornGlow>0?Math.sin(t*7+i)*95:0;
   const beamCol=hornGlow>0?'#ffdf6e5c':goalLamp>0?'#ff355055':'#65e6ff50';
   P(G(46,180,beamCol,'#65e6ff00'),x-25,49,x+25,49,x-i*32+100+sweep,173,x-i*32-100+sweep,173);
   for(let j=-2;j<=2;j++)rr(c,x+j*12-5,50,10,8,2,white)
  }
  for(let [x,y,a] of fans){
   const hop=hornGlow>0?Math.abs(Math.sin(t*14+x))*5:0;
   R(x-5,y-hop,10,12,ink);D(x,y+1-hop,4,a)
  }
  for(let i=0;i<960;i+=64)R(i,82,2,50,'#c5faff68');
  R(0,121,960,48,white);R(0,118,960,6,goalLamp>0&&Math.floor(t*14)%2?'#ff8090':'#ef3151');R(0,162,960,7,gold);
  for(let i=0;i<960;i+=120){
   R(i,124,2,38,'#b9dbee');
   for(let j=0;j<3;j++){
    let x=i+36+15*j;
    P(j===1?kits[stage]:'#2c65bb',x,152,x+11,134,x+22,134,x+11,152)
   }
  }
  R(0,169,960,375,G(169,540,'#84cbec','#ebfbff','#cbeffd','#80c7ef'));
  // Glossy arena spotlight reflections shimmering across the ice sheet
  for(let i=-1;i<=1;i++){
   const rx=480+i*250+Math.sin(t*.5+i)*12,ry=275+Math.abs(i)*32;
   const sg=c.createRadialGradient(rx,ry,8,rx,ry,145);
   sg.addColorStop(0,'rgba(255,255,255,0.34)');
   sg.addColorStop(1,'rgba(255,255,255,0)');
   D(rx,ry,145,sg,46)
  }
  R(0,212,960,7,'#4489ce87');R(0,249,960,10,'#ed5b7175');
  D(480,254,116,null,15,'#dd647a92',4);
  for(let x of [65,895]){
   D(x,364,250,null,58,'#f354737b',5);D(x,364,29,'#f35473ac',7)
  }
  // Blue NHL goal crease with arena spotlight reflections & crisp curved skate marks
  D(480,550,372,'#13a4dc5c',129,'#f35473cc',6);
  c.save();
  c.beginPath();c.ellipse(480,550,368,125,0,0,pi*2);c.clip();
  for(let i=-1;i<=1;i++){
   const lx=480+i*155+Math.sin(t*.7+i)*10,ly=470+Math.abs(i)*18;
   const cg=c.createRadialGradient(lx,ly,5,lx,ly,115);
   cg.addColorStop(0,hornGlow>0?'rgba(255,236,140,0.48)':'rgba(215,250,255,0.46)');
   cg.addColorStop(1,'rgba(215,250,255,0)');
   D(lx,ly,115,cg,38)
  }
  // Crisp curved skate scrape marks etched across the blue crease
  c.strokeStyle='rgba(255,255,255,0.42)';c.lineWidth=1.5;
  for(const [sx,sy,sw,sc] of baseScratches){
   c.beginPath();c.moveTo(sx-sw/2,sy);c.quadraticCurveTo(sx,sy+sc,sx+sw/2,sy+2);c.stroke()
  }
  for(const m of skateMarks){
   c.strokeStyle='rgba(255,255,255,'+m.alpha+')';c.lineWidth=2.2;
   c.beginPath();c.moveTo(m.x0,m.y0);c.quadraticCurveTo((m.x0+m.x1)/2,Math.max(m.y0,m.y1)+14,m.x1,m.y1);c.stroke()
  }
  c.restore();
  for(let i=0;i<86;i++){
   let x=i*207%967,y=177+i*73%359;
   L('#ffffff83',1,x,y,x+90-(i%6)*34,y+19)
  }
  for(let x of [12,948]){
   R(x-9,0,18,540,'#a71939');R(x-6,0,10,540,'#ff4851');R(x-5,0,3,540,'#ff9191')
  }
 }
 function skater(x,y,s,lean,swing,red=kits[stage]){
  at(x,y,0,()=>{
   c.scale(s,s);D(0,1,95,'#30649038',13);

   for(let d of [-1,1]){
    const k=42*d+lean*13,f=57*d+lean*31;
    L(ink,29,14*d,-84,k,-57,f,-14);L(white,23,k,-57,f,-16);
    L(red,23,k,-57,k+(f-k)*.46,-38);L(ink,16,f-10,-12,f+12,-12);L('#5886a8',4,f-15,-2,f+16,-2)
   }
   rr(c,-37,-104,74,39,12,ink);
   at(0,-92,lean*.15,()=>{
    rr(c,-44,-73,88,75,16,ink);rr(c,-40,-71,80,70,11,red);
    R(-40,-18,80,9,white);
    T('★',0,-43,40,white);
    D(0,-83,30,ink);rr(c,-24,-94,48,29,11,'#ffbf88');rr(c,-27,-91,54,21,8,ink);
    L('#baf3ff',3,-21,-83,-8,-85);L('#baf3ff',3,7,-85,20,-83);
    rr(c,-32,-121,64,34,[23,23,6,6],red,ink,4);
    R(-5,-120,10,31,white);L('#ffffff80',4,-22,-107,-17,-112,-11,-113)
   });
   const bx=84*swing;
   L(ink,8,-55-bx*.35,-155,bx,2,bx+35,2);
   L(white,4,-54-bx*.35,-155,bx,-3);
   L(ink,14,bx-3,0,bx+38,0);
   for(let d of [-1,1]){
    let u=d<0?.24:.56,z=(-55-bx*.35)*(1-u)+bx*u,v=-155+155*u;
    L(ink,31,d*36,-146,d*54,-108,z,v);L(red,24,d*36,-146,d*54,-108,z,v);
    D(z,v,17,ink);R(z-12,v-9,24,6,white)
   }
  })
 }
 function gear(){
  const high=hy<278,punch=gloveRecoil*11;
  at(high?765:hx,high?510:hy+punch,high?.09:0,()=>{
   L(ink,18,180,-167,64,17,-67,17);L(white,11,180,-167,64,17);
   rr(c,-82,-1,155,35,10,ink);rr(c,-77,2,143,26,7,'#246abd');
   for(let j=-65;j<64;j+=15)L('#a1eaff',4,j,5,j-6,25);
   at(140,-78,.49,()=>{
    rr(c,-32,15,65,240,16,ink);
    rr(c,-43,-52,82,118,13,white,ink,5);
    R(-39,-27,74,22,'#ff6d35');R(-39,4,74,15,'#17519e');R(-39,25,74,8,'#17519e')
   })
  });
  at(high?hx:134,high?hy-punch:489,high?.3+hx*.00065:.55,()=>{
   rr(c,-49,28,99,680,18,ink);R(-35,61,70,630,'#1953af');
   R(-35,194,70,28,white);R(-35,230,70,14,'#ff6936');
   rr(c,-55,39,112,39,10,white,ink,5);R(-52,53,106,12,'#f75927');
   D(0,0,73,ink,64);D(0,0,68,white,59);D(0,3,57,'#1557ae',52);D(0,3,46,'#122f62',41);
   for(let j=-2;j<=2;j++){
    L('#6098cf',3,j*14,-30,j*14,34);L('#6098cf',3,-34,j*13,34,j*13)
   }
   for(let j=-2;j<=2;j++)at(0,2,j*.56,()=>{
    rr(c,-17,-74,34,34,10,white,ink,4);R(-14,-64,28,9,'#ff6936')
   })
  });
  D(hx,hy,34,null,34,aqua,4)
 }
 function puck(x,y,r,a){
  at(x,y,a,()=>{
   D(0,4,r+2,ink,r*.73,white,2);D(0,-r*.22,r,'#192942',r*.61,ink,3);
   D(0,-r*.27,r*.76,null,r*.38,'#455777',2)
  })
 }
 function winger(f){
  let a=cx(outlet),b=cy(outlet),dir=outlet%3===0?1:-1;
  const x=a+dir*(89+Math.sin(f*4)*6),y=b+60;
  D(x,y,66,'#0f806d42',12,mint,3);
  skater(x,y,.53,dir*.4,-dir,'#079976');
  L(ink,6,a-8,b+74,a,b+63,a+8,b+74)
 }
 function passLane(){
  const a=cx(outlet),b=cy(outlet),x=cx(loose),y=cy(loose),f=age/passTime;
  c.save();c.setLineDash([16,15]);c.lineDashOffset=-t*80;
  L(ink,9,x,y,a,b);L(mint,5,x,y,a,b);c.restore();
  for(let k=0;k<3;k++){
   let u=(t*1.5+k/3)%1;
   D(x+(a-x)*u,y+(b-y)*u,6,white,6,ink,2)
  }
  puck(x,y+13*Math.sin(pi*f),29,age*3);
  D(a,b,50,ink,50,ink,9);D(a,b,42,'#13795e',42,mint,3);
  c.strokeStyle=f<.76?mint:gold;c.lineWidth=8;c.beginPath();
  c.arc(a,b,51,-pi/2,pi*(1.5-2*f));c.stroke();
  T(keys[outlet],a,b-9,34);T('PASS',a,b+19,16,mint)
 }
 function draw(){
  c.lineJoin='round';c.lineCap='round';rink();
  let prep=phase==='prep',fly=phase==='fly',u=prep?clamp(age/wind,0,1):1,p=prep?0:fly?clamp(age/travel,0,1):1;
  let dir=(hint%3)-1||side,x=480+side*sway*(1-u)+dir*64*u,y=245+64*u;
  let swing=dir*(1-1.75*Math.min(1,p*5));
  const passing=phase==='outlet',rush=rushAt(shot);
  if(second||passing||cleared){
   let kick=second?Math.min(1,p*4):0;
   x=480;y=313;
   skater(x,y,.88,side*(.5-kick),side*(1-1.75*kick));
   if(!second)winger(passing?age/passTime:1)
  }else{
   for(let d of [-1,1])for(let i=1;i<8;i++){
    let f=(3*t+i*.146)%1;
    D(x+d*(43+f*32),y-14*f*(1-f)-i,3*(1-f),white)
   }
   skater(x,y,.65+.32*u,dir*(1-2*p),swing)
  }
  // Crisp shaved-ice spray particles kicked up on crease slides & saves
  for(const sp of iceSpray){
   const su=clamp(sp.life/sp.max,0,1);
   c.save();c.globalAlpha=su*.9;
   D(sp.x,sp.y,sp.r*su,white);
   D(sp.x-2,sp.y+1,sp.r*su*.65,'#a9ecff');
   c.restore()
  }
  for(let i=0;i<6;i++){
   let a=cx(i),b=cy(i),s=pick===i;
   D(a,b,39,s?'#226b9f4a':'#102b551f',39,s?aqua:'#ffffffaa',3);
  }
  gear();
  for(let i=0;i<6;i++){
   let a=cx(i),b=cy(i),s=pick===i;
   rr(c,a-20,b-84,40,34,8,ink,s?aqua:'#ffffffa0',2);
   T(keys[i],a,b-66,23,s?aqua:white)
  }
  const target=prep?hint:goal,A=cx(target),B=cy(target);
  if(prep||fly){
   let r=prep?49+5*Math.sin(t*12):42+(1-p)*53,col=prep?'#a5f8ff':gold;
   D(A,B,r,null,r,ink,10);D(A,B,r,null,r,col,6);
   if(fly)D(A,B,41,null,41,gold,3);
   if(rush)for(let d of [-1,1])for(let j=0;j<2;j++){
    let xx=A+d*(r+12+j*13);
    L(ink,10,xx+d*9,B-14,xx,B,xx+d*9,B+14);
    L(second?flame:mint,5,xx+d*9,B-14,xx,B,xx+d*9,B+14)
   }
   D(A,B,18,ink);T(keys[target],A,B,23,col)
  }
  let X=x+(84*dir+18)*(.65+.32*u),Y=y+5;
  if(second){X=x+(side*84+18)*.88;Y=y}
  if(passing)passLane();
  else if(prep){
   // Glowing puck shot-windup telegraph charging on the stick blade
   const chargeCol=u>.72?gold:rush?mint:aqua;
   const wr=14+(1-u)*34;
   c.save();c.globalAlpha=.28+.52*u;
   const wg=c.createRadialGradient(X,Y,2,X,Y,22+u*26);
   wg.addColorStop(0,'#ffffff');wg.addColorStop(.45,chargeCol);wg.addColorStop(1,'rgba(255,207,65,0)');
   D(X,Y,22+u*26,wg);
   D(X,Y,wr,null,wr,chargeCol,2.6);
   if(u>.65){
    const fl=(u-.65)/.35*24;
    L('#ffffff',3,X-fl,Y,X+fl,Y);L('#ffffff',3,X,Y-fl,X,Y+fl)
   }
   c.restore();
   puck(X,Y,12+u*2,0)
  }else if(fly){
   // Blazing slapshot comet ribbon + incandescent fire trail
   const trailCol=second?'#ff2e55':rush?'#00f0b5':'#ff8a1f';
   const trailPts=[];
   for(let j=12;j>=0;j--){
    let raw=Math.max(0,p-j*.016),f=second?(raw-.22)/.78:raw;
    if(f<0){
     let v=raw/.22;
     if(!j)puck(cx(loose)+(X-cx(loose))*v,cy(loose)+(Y-cy(loose))*v-62*Math.sin(pi*v),29-v*17,v*4);
     continue
    }
    let z=f*(.62+.38*f);
    let a=X+(A-X)*z,b=Y+(B-Y)*z-56*Math.sin(f*pi),r=12+20*z;
    trailPts.push([a,b,r,j]);
   }
   if(trailPts.length>1){
    c.save();c.lineCap='round';
    for(let k=1;k<trailPts.length;k++){
     const [x0,y0]=trailPts[k-1],[x1,y1,r1]=trailPts[k],frac=k/trailPts.length;
     c.globalAlpha=frac*.58;
     L(trailCol,r1*1.45*frac,x0,y0,x1,y1);
     c.globalAlpha=frac*.88;
     L('#fff7d6',Math.max(2,r1*.55*frac),x0,y0,x1,y1)
    }
    c.restore()
   }
   for(const [a,b,r,j] of trailPts){
    if(j===0){
     c.save();c.shadowColor=trailCol;c.shadowBlur=18;
     puck(a,b,r,p*5);c.restore()
    }else if(j%3===0){
     D(a+(Math.sin(j*7+t*20))*r*.4,b+(Math.cos(j*9+t*20))*r*.3,Math.max(1.5,(1-j/12)*5),'#fff9d6cc')
    }
   }
  }else{
   if(cleared){
    let f=Math.min(1,age/.35),a=A+(cx(outlet)-A)*f,b=B+(cy(outlet)-B)*f;
    D(cx(outlet),cy(outlet),53,null,53,mint,6);
    if(f<1)puck(a,b-36*Math.sin(pi*f),31-16*f,f*5);
    else T('PASS',cx(outlet),cy(outlet),19,ink)
   }else if(combo>0){if(age<.22)puck(A,B,32,.3)}else D(A,B,52,null,52,'#ff3850',7);
   if(hornBanner.life<=0){
    rr(c,303,230,354,58,14,ink,color,2);T(feedback,480,260,28,color)
   }
  }
  // Dramatic radial star-flash directly on the glove/blocker at save contact
  if(saveFlash.age<1){
   const su=1-saveFlash.age;
   at(saveFlash.x,saveFlash.y,saveFlash.age*.8,()=>{
    c.globalAlpha=su;
    const rg=c.createRadialGradient(0,0,4,0,0,86);
    rg.addColorStop(0,'#ffffff');rg.addColorStop(.4,saveFlash.col+'aa');rg.addColorStop(1,'rgba(255,255,255,0)');
    D(0,0,86*su+20,rg);
    const arm=64*su+14;
    P('#ffffff',0,-arm,7,-7,arm,0,7,7,0,arm,-7,7,-arm,0,-7,-7)
   })
  }
  // Stadium horn celebration confetti & jumbotron banner ("SHUTOUT SAVE!")
  for(const cf of confetti){
   const cu=clamp(cf.life/cf.max,0,1);
   at(cf.x,cf.y,cf.rot,()=>{c.globalAlpha=cu;R(-cf.r,-cf.r*.5,cf.r*2,cf.r,cf.col)})
  }
  if(hornBanner.life>0){
   const hu=hornBanner.life/hornBanner.max,enter=clamp((1-hu)*7,0,1),exit=clamp(hu*3.5,0,1);
   const sc=.8+.24*Math.sin(enter*pi*.65);
   at(480,248,0,()=>{
    c.globalAlpha=Math.min(enter,exit);c.scale(sc,sc);
    c.shadowColor=hornBanner.col;c.shadowBlur=22;
    rr(c,-224,-44,448,88,18,'rgba(8,18,40,0.95)',hornBanner.col,3);
    c.shadowBlur=0;
    R(-212,-31,8,62,hornBanner.col);R(204,-31,8,62,hornBanner.col);
    T(hornBanner.title,0,-10,36,hornBanner.col);
    T(hornBanner.sub,0,22,15,white)
   })
  }
  R(0,0,960,48,ink);
  T((stage+1)+' / 5   '+leagues[stage].toUpperCase(),28,25,21,white,'left');
  T((second?'REBOUND':rush?'RUSH':'SHOT')+'  '+(shot+1)+' / 5',436,25,21,second?flame:rush?mint:gold);
  for(let i=0;i<5;i++){
   const px=531+i*22,col=rushAt(i)?mint:gold;
   D(px,25,7,i<=shot?col:'#34486a',7,col,2);
   if(i===shot)D(px,25,10,null,10,white,2)
  }
  T('STREAK  '+combo,726,25,19,aqua);
  for(let i=0;i<3;i++)T('♥',836+36*i,26,30,i<lives?'#ff5368':'#384664');
  let label=prep?(stage>0&&shot===0&&age<.84?'PROMOTED   •   '+leagues[stage].toUpperCase():'Watch the windup  •  Cover the gold ring'):fly?((goal<3?'GLOVE':'STICK')+'   '+keys[goal]+'    •    '+(pick===goal?'HOLD!':'MOVE!')):saves+' SAVES';
  if(prep&&rush)label='Rush   •   Save first, then pass to green';
  if(fly&&rush)label=(second?'REBOUND   +250':'RUSH SAVE')+'    •    '+keys[goal]+'    •    '+(pick===goal?'HOLD!':'MOVE!');
  if(passing)label='Pass  '+keys[outlet]+'  +100    /    Wait for rebound  +250';
  if(phase==='break'&&cleared)label='Puck cleared   •   '+saves+' saves';
  rr(c,210,477,540,51,15,ink,passing?mint:'#ffffff38',2);
  T(label,480,502,22,passing?mint:fly?gold:white);
  if(passing)R(228,519,504*(1-age/passTime),4,mint)
 }
 return {update,draw,key,pointer,cancel}
}
