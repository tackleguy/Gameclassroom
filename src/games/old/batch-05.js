// === nightGrid ===
function nightGrid(g){
 const a=logicKit(g,'#ffe38b','#303060'),{c,ink,dim,accent}=a;
 const relay=g.mode===4,tour=g.mode>=3,mint='#68ffd0';
 const relayColors=[mint,'#ffabf4','#81caff'];
 let planning=false,pending=[],mate,group,ripple;
 const root=i=>Math.min(i,mate[i]);
 const mixed=g.mode===3,pink='#ff96de',cyan='#69ecff';
 let stage=0,bank=0,total=0,hints=0,used=0,par=0,hold=0;
 let n,N,S,q,ids,lit,cross,links,motion,history,cursor,focus,pressed,solutions,start;
 let ripples=[],solveShow=0,solveDone=null,arpeggioIdx=0;
 const bit=i=>1n<<BigInt(i),has=(mask,i)=>!!(mask&bit(i));
 const size=mask=>{let v=0;while(mask){mask&=mask-1n;v++}return v};
 const count=()=>lit.filter(Boolean).length;
 const shortest=()=>solutions.map(v=>v^pressed).reduce((u,v)=>size(u)<=size(v)?u:v);
 const chimeScale=[60,62,64,67,69,72,74,76,79,81,84];
 function wire(i){
  const x=i%n,y=Math.floor(i/n);
  return ids.filter(j=>{
   const dx=Math.abs(x-j%n),dy=Math.abs(y-Math.floor(j/n));
   return i===j||(cross.has(i)?dx===1&&dy===1:dx+dy===1)
  })
 }
 // Reduce the switch patterns while tracking which buttons produced them.
 // Every dependency gives another way to reach the very same lighting.
 function alternatives(){
  const rows=[],empty=[0n];
  for(const i of ids){
   let shape=links[i].reduce((v,j)=>v|bit(j),0n),buttons=bit(i);
   for(const j of ids)if(has(shape,j)){
    if(!rows[j]){rows[j]=[shape,buttons];break}
    shape^=rows[j][0];buttons^=rows[j][1]
   }
   if(!shape){
    if(empty.length>=32)return null;
    empty.push(...empty.map(v=>v^buttons))
   }
  }
  return empty
 }
 function load(){
  n=tour?4+stage:5+g.mode;N=n*n;S=Math.floor(414/n);q=a.grid(n,n,S,480-n*S/2,54);
  ids=a.range(N);pressed=0n;history=[];motion=ids.map(()=>0);focus=-1;used=0;
  mate=ids.slice();group=ids.map(()=>-1);ripple=0;pending=[];planning=false;
  ripples=[];solveShow=0;solveDone=null;arpeggioIdx=0;
  if(relay){
   // Distant endpoints let either button fire two disjoint crosses.
   const pool=a.shuffle(ids);
   for(let k=0;k<=stage;k++){
    const u=pool.pop(),v=pool.find(i=>Math.abs(i%n-u%n)+Math.abs(Math.floor(i/n)-Math.floor(u/n))>=3);
    pool.splice(pool.indexOf(v),1);
    mate[u]=v;mate[v]=u;group[u]=group[v]=k
   }
  }
  let empty;
  for(let attempt=0;!empty;attempt++){
   const pattern=attempt<12?a.shuffle(ids).slice(0,Math.round(N/3)):ids.filter(i=>i%3===1);
   cross=new Set(mixed?pattern:[]);
   links=ids.map(i=>mate[i]===i?wire(i):wire(i).concat(wire(mate[i])));
   empty=alternatives()
  }
  cursor=mixed?[...cross].find(i=>links[i].length===5)??[...cross][0]:Math.floor(n/2)*(n+1);
  if(relay)cursor=group.indexOf(0);
  const target=tour?[4,7,11][stage]:[6,11,17][g.mode];
  for(let tries=0;tries<40;tries++){
   const picks=a.shuffle(ids.filter(i=>i===root(i))).slice(0,target);
   if(relay&&!picks.some(i=>mate[i]!==i))picks[0]=cursor;
   if(mixed&&!picks.some(i=>cross.has(i)))picks[0]=[...cross][0];
   const scramble=picks.reduce((v,i)=>v|bit(i),0n);
   solutions=empty.map(v=>v^scramble);par=size(shortest());
   if(par>=target-1)break
  }
  if(!par){
   solutions=empty.map(v=>v^bit(cursor));par=1
  }
  // Starting from a solved board guarantees a reversible puzzle.
  lit=ids.map(()=>true);
  for(const i of ids)if(has(solutions[0],i))for(const j of links[i])lit[j]=!lit[j];
  start=count()
 }
 load();
 function spawnRipple(i,col){
  for(const idx of new Set([i,mate[i]])){
   ripples.push({x:q.x(idx),y:q.y(idx),isCross:cross.has(idx),color:col,age:0,dur:.42});
  }
  if(ripples.length>18)ripples.splice(0,ripples.length-18);
 }
 // Live previews share the solver's parity mask. Pending switches are
 // distinct, so revisiting a switch cancels it regardless of tap order.
 function flip(i){
  pressed^=bit(i);
  for(const j of links[i]){lit[j]=!lit[j];motion[j]=i===j||mate[i]===j?.34:.42}
 }
 function tap(i,undo=false){
  cursor=i;focus=-1;
  const u=root(i),newLights=links[u].filter(j=>!lit[j]).length;
  flip(u);
  const col=relayColors[group[i]]||(cross.has(i)?pink:lit[i]?accent:cyan);
  spawnRipple(i,planning?mint:col);
  if(planning){
   const index=pending.indexOf(u);
   if(index<0)pending.push(u);else pending.splice(index,1);
   g.fx('click');g.note?.(64+Math.min(12,pending.length*2),.12,'sine',.2);return
  }
  if(!undo){
   history.push(u);
   if(newLights>=3)g.medal(0)
  }
  const ratio=count()/N;
  const noteIdx=Math.min(chimeScale.length-1,Math.floor(ratio*(chimeScale.length-1)));
  g.fx(lit[i]?'score':'click');
  g.note?.(chimeScale[noteIdx]+(lit[i]?0:-5),.16,'triangle',.24);
  for(const j of new Set([i,mate[i]])){
   g.burst(q.x(j),q.y(j),lit[j]?accent:cyan,7);
   g.ring?.(q.x(j),q.y(j),lit[j]?accent:cyan,S*.82)
  }
  checkGrid()
 }
 function plan(){
  planning=!planning;focus=-1;g.fx('click');
  if(planning||!pending.length)return;
  // Replay the preview in order to count the bulbs each move turned on.
  const before=lit.slice();
  for(const i of pending)for(const j of links[i])before[j]=!before[j];
  if(!history.length&&count()===N)g.medal(1);
  for(const i of pending){
   if(links[i].filter(j=>!before[j]).length>=3)g.medal(0);
   for(const j of links[i]){before[j]=!before[j];motion[j]=.35}
   spawnRipple(i,mint);
   g.burst(q.x(i),q.y(i),mint,5)
  }
  g.note?.(72,.2,'triangle',.28);
  history.push(...pending);pending=[];ripple=.52;
  checkGrid()
 }
 function checkGrid(){
  const loaded=count();
  g.score(bank+Math.max(0,(loaded-start)*15));
  if(loaded!==N)return;
  if(relay&&stage===2&&!hints)g.medal(2);
  const perfect=history.length===par&&!used;
  total+=history.length;
  bank+=Math.max(100,N*50-15*history.length-75*used)+(perfect?200:0);
  g.score(bank);
  solveShow=1.18;arpeggioIdx=0;
  g.flash?.('#ffe38b',.22);
  g.ring?.(480,261,'#ffe38b',240);
  g.fx('clear');
  for(const j of [0,n-1,N-n,N-1])g.burst(q.x(j),q.y(j),accent,14);
  if(tour&&stage<2){
   hold=1.28;
  }else{
   solveDone=[tour?'All three grids online':perfect?'Perfect circuit':'City illuminated',total+' moves · '+hints+' hints'+(perfect?' · +200 perfect':'')];
  }
 }
 function key(k){
  if(hold||solveDone)return;
  cursor=q.move(cursor,k);
  if(k==='KeyC')plan();
  if(k==='KeyZ'){
   if(planning){if(pending.length)tap(pending[pending.length-1])}
   else if(history.length)tap(history.pop(),true)
  }
  if(k==='Space'||k==='Enter')tap(cursor);
  if(k==='Backspace'&&planning){
   for(const i of pending)flip(i);
   pending=[];focus=-1;g.fx('click');return
  }
  if(k==='Backspace'&&history.length){
   for(const i of ids)if(has(pressed,i))for(const j of links[i])lit[j]=!lit[j];
   pressed=0n;history=[];focus=-1;g.score(bank);g.fx('click');motion.fill(.34)
  }
  if(k==='KeyH'&&count()!==N){
   if(focus<0){
    const mask=shortest(),gain=i=>links[i].reduce((s,j)=>s+(lit[j]?-1:1),0);
    focus=ids.filter(i=>has(mask,i)).sort((i,j)=>gain(j)-gain(i))[0];
    hints++;used++
   }
   cursor=focus;g.fx('click')
  }
 }
 function pointer(t,x,y){
  if(hold||solveDone)return;
  const i=q.at(x,y);
  if(t==='move'&&i>=0)cursor=i;
  if(t!=='down')return;
  if(i>=0)tap(i);
  else ['KeyZ','Backspace','KeyH','KeyC'].forEach((k,j)=>{if(a.hit(x,y,248+j*118,480,110,50))key(k)})
 }
 function draw(){
  const power=count(),celebrating=hold>0||!!solveDone;
  const movesNow=planning?history.length+pending.length:history.length;
  const onPar=movesNow<=par&&!used;
  a.drawBase(planning?'PREVIEW':'POWER',power+' / '+N,'bulbs lit',planning?'PLANNED':'MOVES',planning?pending.length:history.length,planning?history.length+' committed':'Par '+par+' · '+used+' hints');
  if(!g.compact){
   for(let t=0;t<28;t++){
    const x=t<14?t*19:960-(t-13)*19,h=42+(t*47%105);
    rr(c,x,540-h,18,h,2,'#080d1e');
    for(let j=0;j<h/11-1;j++)for(let k=0;k<2;k++){
     const on=celebrating?((t+j+Math.floor(a.time*10))%3!==0):(t*23+j*47+k*71)%100<power/N*82;
     c.fillStyle=on?(j%3?'#ffd372bb':'#ffb47799'):'#253252';c.fillRect(x+3+k*7,546-h+j*11,4,5)
    }
   }
   for(let j=0;j<42;j++){
    const x=(j*79%254)+(j%2?706:0),y=18+j*31%140;
    const tw=.55+.45*Math.sin(a.time*3+j);
    c.save();c.globalAlpha=tw;a.circle(x,y,j%3?.9:1.5,'#cfe0ff');c.restore()
   }
   // Optimal-par status medal card under left panel
   rr(c,39,372,160,64,14,'#0b1122ee',onPar?'#ffe38b88':'#ffffff22',1.6);
   txt(c,'OPTIMAL PAR',119,392,12,dim);
   txt(c,onPar?'★  PAR '+par:'PAR '+par+'  (+'+(movesNow-par)+')',119,416,17,onPar?'#ffe38b':'#9cb2d4');
  }
  const title=relay?'Relay '+(stage+1)+'/3':mixed?'× Grid '+(stage+1)+'/3':n+' × '+n;
  const caption=planning?(power===N?'All lit!   Apply to finish':power+'/'+N+' lit   ·   '+pending.length+' planned'):
   title+'   ·   '+power+'/'+N+' lit   ·   '+history.length+' moves';
  txt(c,celebrating?(history.length===par&&!used?'PERFECT CIRCUIT  +200!':'GRID ILLUMINATED!'):caption,442,26,18,celebrating?'#ffe98f':planning?mint:ink);
  // Crisp optimal-par badge pill in top header
  const parBadgeCol=onPar?'#ffe38b':'#8ea3c9';
  rr(c,628,11,108,29,14,onPar?'#3a2b10ee':'#111932ee',parBadgeCol,1.6);
  txt(c,(onPar?'★ ':'')+'PAR '+par,682,26,14,parBadgeCol);

  // Machined hardware board housing
  const bLeft=480-n*S/2,bTop=54,bSize=n*S;
  rr(c,bLeft-10,bTop-10,bSize+20,bSize+20,18,'#0a0f1f','#2b3b62',2.5);
  rr(c,bLeft-6,bTop-6,bSize+12,bSize+12,14,'#070b17','#ffffff22',1);

  const linked=links[cursor],wireColor=relayColors[group[cursor]]||(cross.has(cursor)?pink:cyan);
  const changed=new Set();
  for(const i of pending)for(const j of links[i]){
   if(changed.has(j))changed.delete(j);else changed.add(j)
  }
  const waveProg=solveShow>0?(1.18-solveShow)/.95:0;
  for(const i of ids){
   const gx=i%n,gy=Math.floor(i/n),x=q.x(i),y=q.y(i),v=lit[i],marked=cross.has(i);
   const active=linked.includes(i)&&!celebrating,sel=(i===cursor||i===mate[cursor])&&!celebrating;
   const pulse=Math.sin(Math.min(1,motion[i]/.34)*Math.PI);
   // Celebratory wave light-show sweep across diagonals
   let waveGlow=0,waveHue='#ffe38b';
   if(celebrating&&solveShow>0){
    const diag=(gx+gy)/(2*Math.max(1,n-1));
    const dist=Math.abs(waveProg*1.55-diag);
    waveGlow=Math.max(0,1-dist*3.2);
    const palette=['#ffe38b','#68ffd0','#69ecff','#ff96de','#fff4b5'];
    waveHue=palette[(gx+gy+Math.floor(waveProg*6))%palette.length];
   }
   // Recessed switch socket
   const pad=Math.max(3,S*.045),cell=S-pad*2;
   rr(c,x-cell/2,y-cell/2,cell,cell,12,'#0c1326',sel?ink:active?wireColor:v?'#e5a64e88':'#2c3b5e',sel?3:active?2.2:1.2);
   if(active)rr(c,x-cell/2+2,y-cell/2+2,cell-4,cell-4,10,wireColor+(sel?'2e':'14'));

   c.save();c.translate(x,y);
   const scale=S/82,pressScale=1-pulse*.07+waveGlow*.09;
   c.scale(scale*pressScale,scale*pressScale);

   // Outer ambient LED bloom when lit (or during solve light-show)
   if(v||waveGlow>0){
    const bloom=c.createRadialGradient(0,0,4,0,0,42);
    bloom.addColorStop(0,waveGlow>.3?waveHue+'dd':'#fff5b8cc');
    bloom.addColorStop(.52,waveGlow>.3?waveHue+'55':'#ffb53350');
    bloom.addColorStop(1,'#ff9a2e00');
    a.circle(0,0,42,bloom)
   }

   // Anodized bezel ring
   const bezel=c.createLinearGradient(0,-33,0,33);
   bezel.addColorStop(0,'#465884');bezel.addColorStop(.5,'#1e2944');bezel.addColorStop(1,'#0d1426');
   a.circle(0,0,32,bezel);
   a.circle(0,0,28,'#0a1020');

   // Tactile 3D glass-dome switch body
   const dome=c.createRadialGradient(-7,-9,3,0,0,27);
   if(v){
    dome.addColorStop(0,'#fffff2');
    dome.addColorStop(.32,waveGlow>.35?waveHue:'#ffe87d');
    dome.addColorStop(.72,'#e58f24');
    dome.addColorStop(1,'#6f3314');
   }else{
    dome.addColorStop(0,'#374a73');
    dome.addColorStop(.45,'#1d2948');
    dome.addColorStop(.85,'#10182e');
    dome.addColorStop(1,'#080d1b');
   }
   a.circle(0,0,26.5,dome);

   // Crisp inner LED diode die & micro-emitter ring
   c.beginPath();c.arc(0,0,15,0,Math.PI*2);
   c.strokeStyle=v?'#fff9d2aa':'#475b8844';c.lineWidth=1.6;c.stroke();
   if(v){
    const core=c.createRadialGradient(0,0,1,0,0,12);
    core.addColorStop(0,'#ffffff');core.addColorStop(.55,'#fff4a3');core.addColorStop(1,'#ffb63300');
    a.circle(0,0,12,core);
    rr(c,-4.5,-4.5,9,9,2.5,'#ffffffdd','#ffd055',1)
   }else{
    rr(c,-4.5,-4.5,9,9,2.5,'#151f38','#384b76',1.2)
   }

   // Translucent glass-dome specular highlight arc (top-left)
   c.save();
   c.beginPath();c.ellipse(-6,-11,13,6.5,-.42,0,Math.PI*2);
   const spec=c.createLinearGradient(-15,-18,4,-4);
   spec.addColorStop(0,v?'#ffffffcc':'#cde0ff58');
   spec.addColorStop(1,'#ffffff00');
   c.fillStyle=spec;c.fill();
   // Subtle bottom rim glass refraction
   c.beginPath();c.arc(0,0,24.5,.45,Math.PI-.45);
   c.strokeStyle=v?'#fff3b066':'#7598d428';c.lineWidth=2;c.stroke();
   c.restore();

   if(pulse>0){
    c.globalAlpha=pulse;c.beginPath();c.arc(0,0,34-pulse*5,0,Math.PI*2);
    c.lineWidth=2.5;c.strokeStyle=v?accent:cyan;c.stroke();c.globalAlpha=1
   }
   if(marked){
    a.circle(25,-25,11,'#631c54');
    c.beginPath();c.arc(25,-25,11,0,Math.PI*2);c.strokeStyle=pink;c.lineWidth=1.5;c.stroke();
    for(const d of [-1,1])a.line(20,-25+d*5,30,-25-d*5,pink,3.2)
   }
   if(group[i]>=0){
    const col=relayColors[group[i]];
    rr(c,11,-37,25,24,7,col,'#091229',2);
    txt(c,'ABC'[group[i]],23,-24,18,'#071429')
   }
   if(changed.has(i)){
    a.circle(-24,-24,11,v?mint:'#ff8e92');
    a.line(-30,-24,-18,-24,'#0a1d31',3);
    if(v)a.line(-24,-30,-24,-18,'#0a1d31',3)
   }
   if(pending.includes(root(i))){
    rr(c,-36,12,24,24,7,mint,'#091229',2);
    txt(c,String(1+pending.indexOf(root(i))),-24,25,15,'#091229')
   }else if(has(pressed,root(i))){a.circle(-26,26,5.5,'#0b152e');a.circle(-26,26,3.2,cyan)}
   c.restore();
   if(i===focus)rr(c,x-S/2+4,y-S/2+4,S-8,S-8,10,null,'#5cffb7',4.5+Math.sin(a.time*9))
  }

  // Cross-ripple animation overlay on click
  if(ripples.length){
   c.save();c.beginPath();c.rect(bLeft-4,bTop-4,bSize+8,bSize+8);c.clip();
   for(const rp of ripples){
    const t=rp.age/rp.dur,fade=1-t,dist=S*(.2+t*1.15);
    c.globalAlpha=fade*.85;
    c.strokeStyle=rp.color;c.lineWidth=4*fade+1;
    c.beginPath();c.arc(rp.x,rp.y,S*(.22+t*.85),0,Math.PI*2);c.stroke();
    const dirs=rp.isCross?[[-1,-1],[1,-1],[-1,1],[1,1]]:[[1,0],[-1,0],[0,1],[0,-1]];
    for(const [dx,dy] of dirs){
     const len=rp.isCross?dist*.78:dist;
     const sx=rp.x+dx*len*.35,sy=rp.y+dy*len*.35,ex=rp.x+dx*len,ey=rp.y+dy*len;
     c.lineWidth=6*fade+1;c.strokeStyle=rp.color;
     c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.stroke();
     c.lineWidth=2.5*fade;c.strokeStyle='#ffffff';
     c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.stroke();
    }
   }
   c.restore()
  }

  // Celebratory light-show shimmer sweep bar across solved grid
  if(celebrating&&solveShow>0){
   c.save();c.beginPath();c.rect(bLeft,bTop,bSize,bSize);c.clip();
   const sx=bLeft-80+(bSize+160)*Math.min(1,waveProg*1.15);
   const beam=c.createLinearGradient(sx-55,bTop,sx+55,bTop+bSize);
   beam.addColorStop(0,'#ffe38b00');beam.addColorStop(.5,'#fff9cc55');beam.addColorStop(1,'#ffe38b00');
   c.fillStyle=beam;c.fillRect(bLeft,bTop,bSize,bSize);
   c.restore()
  }

  if(ripple>0){
   const y=54+(1-ripple/.52)*414;
   a.line(274,y,686,y,mint+'88',4)
  }
  if(!celebrating&&mate[cursor]!==cursor){
   // Carry a spark between the two selected switches.
   const other=mate[cursor],t=(a.time*.75)%1;
   const x=q.x(cursor),y=q.y(cursor),dx=q.x(other)-x,dy=q.y(other)-y;
   a.line(x,y,x+dx,y+dy,'#07142999',5);
   a.line(x,y,x+dx,y+dy,wireColor,2);
   a.circle(x+t*dx,y+t*dy,6,wireColor);a.circle(x+t*dx,y+t*dy,3,ink)
  }
  const empty=planning?!pending.length:!history.length;
  ['Undo','Reset','Hint',planning?(pending.length?'Apply':'Exit'):'Plan'].forEach((label,j)=>
   a.button(248+j*118,480,110,50,label,j===2&&focus>=0||j===3&&planning,celebrating||j<2&&empty||j===2&&power===N,20))
 }
 return a.run(draw,key,pointer,dt=>{
  ripple=Math.max(0,ripple-dt);
  for(let k=ripples.length-1;k>=0;k--){
   ripples[k].age+=dt;
   if(ripples[k].age>=ripples[k].dur)ripples.splice(k,1)
  }
  if(solveShow>0){
   const prev=solveShow;solveShow=Math.max(0,solveShow-dt);
   const notes=[64,67,71,76,79,83];
   const stepNow=Math.floor((1.18-solveShow)/.11);
   while(arpeggioIdx<=stepNow&&arpeggioIdx<notes.length){
    g.note?.(notes[arpeggioIdx],.26,'triangle',.26);
    arpeggioIdx++
   }
   if(prev>0&&solveShow<=0&&solveDone){
    const [t,d]=solveDone;solveDone=null;a.finish(t,d)
   }
  }
  if(hold&&(hold-=dt)<=0){hold=0;stage++;load()}
  for(const i of ids)motion[i]=Math.max(0,motion[i]-dt)
 })
}

// === gemCascade ===
function gemCascade(g){
 const a=logicKit(g,'#f8b8ff','#50194d'),{c,ink,dim,accent,range}=a;
 const n=8,N=64,S=54,ids=range(N),q=a.grid(n,n,S);
 const colors=['#ff4d6d','#4be4ff','#ffd23f','#55eb8b','#be82ff','#ff8c3a'];
 const darks=['#8c1230','#0c6a96','#995f08','#0f7a3c','#5926a6','#9c390b'];
 const lights=['#ffb3c2','#ccf9ff','#fff6b8','#b8ffd0','#ebd6ff','#ffd2ad'];
 const adjacent=(i,j)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1;
 let jewels=[],cursor=-1,pick=-1,press=-1,phase='idle',first=-1,second=-1,remove=new Set(),falls=[],age=0,chain=0,remaining=30,score=0,total=0,hint=[];
 let beam=null,flashes=[],message='';
 let swept=0,aim=-1,arcs=[];
 let banner={text:'',sub:'',col:'#ffdc78',t:0,dur:1.15};
 const powers=Array(N).fill(0),names=['','Flame Row','Flame Col','Hyper Star','Hyper Prism'];
 const chimeScale=[60,62,64,67,69,72,74,76,79,81,84,86];
 const squares=ids.filter(i=>i%n<n-1&&i<N-n).map(i=>[i,i+1,i+n,i+n+1]);
 const touching=ids.map(i=>squares.filter(s=>s.includes(i)));
 const filled=s=>s.every(j=>jewels[j]===jewels[s[0]]);
 const movesPrism=(i,j)=>powers[i]===4||powers[j]===4;
 function rankMove(i,j){
  if(powers[i]&&powers[j])return 9;
  if(movesPrism(i,j))return 7;
  swap(i,j);
  const rank=touching[i].some(filled)||touching[j].some(filled)?6:
   Math.max(runAt(i),runAt(j),powers[i]||powers[j]?1:0);
  swap(i,j);return rank
 }
 const tint=p=>p===4?'#fff4ac':p===3?'#ff9ce6':'#ff9d42';
 const hunt=g.mode===1,seals=new Set(hunt?[0,3,4,7,10,13,17,22,24,27,28,31,32,35,36,39,41,46,50,53,56,59,60,63]:[]);
 if(hunt)remaining=32;
 function swap(i,j){[jewels[i],jewels[j]]=[jewels[j],jewels[i]];[powers[i],powers[j]]=[powers[j],powers[i]]}
 function runAt(i){
  const color=jewels[i];
  for(const d of [1,n]){
   let r=1;
   for(const dir of [-d,d]){
    for(let j=i+dir;jewels[j]===color&&(d===n||Math.floor(i/n)===Math.floor(j/n));j+=dir)r++
   }
   if(r>=3)return r
  }
  return false
 }
 function findMove(){
  let move=[],rank=0;
  for(let i=0;i<N;i++)for(const j of [i+1,i+n]){
   if(j>=N||!adjacent(i,j))continue;
   const valid=rankMove(i,j);
   if(valid>rank){rank=valid;move=[i,j]}
  }
  return [move,rank]
 }
 function fresh(){
  let rank,tries=0;
  do{
   jewels=[];
   for(const i of ids){
    const valid=colors.map((v,k)=>k).filter(k=>!(
     (i%n>=2&&k===jewels[i-1]&&k===jewels[i-2])||
     (i>=n&&i%n&&k===jewels[i-1]&&k===jewels[i-n]&&k===jewels[i-n-1])||
     (i>=2*n&&k===jewels[i-n]&&k===jewels[i-2*n])));
    jewels.push(valid[Math.floor(gameRoll()*valid.length)])
   }
   ;[hint,rank]=findMove()
  }while(!hint.length||(rank<6&&++tries<20))
 }
 fresh();
 function pickTile(i){
  if(i<0||i>=N||phase!=='idle')return;
  cursor=i;age=0;aim=-1;
  if(i===pick){pick=-1;return}
  if(pick<0||!adjacent(i,pick)){pick=i;g.fx('click');g.note?.(72,.08,'sine',.16);return}
  first=pick;second=i;pick=-1;phase='swap';chain=0;g.note?.(65,.1,'triangle',.16)
 }
 function point(t,x,y){
  if(phase!=='idle'){press=-1;return}
  const i=q.at(x,y);
  if(t==='move')aim=i;
  else if(t==='down'){press=i;aim=i}
  else if(t==='up'&&press>=0){
   if(i===press)pickTile(i);
   else if(i!==-1){
    const dx=q.x(i)-q.x(press),dy=q.y(i)-q.y(press);
    pick=press;pickTile(press+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):n*Math.sign(dy)))
   }
   press=-1
  }
 }
 function key(k){
  if(phase!=='idle')return;
  if(cursor===-1)cursor=27;
  if(k==='Space'||k==='Enter')pickTile(cursor);
  else {cursor=q.move(cursor,k);aim=cursor}
 }
 // Intersecting lines share a single Hyper Star. Parallel lines earn independent Flame Gems.
 function matches(){
  const groups=[];
  for(const d of [1,n])for(const i of ids){
   const same=j=>jewels[i]===jewels[j]&&(d===n||Math.floor(i/n)===Math.floor(j/n));
   if(same(i-d))continue;
   const cells=new Set();
   for(let j=i;same(j);j+=d)cells.add(j);
   if(cells.size<3)continue;
   const group={cells,type:cells.size>=5?3:cells.size===4?(d===1?1:2):0};
   for(let k=groups.length-1;k>=0;k--){
    const hit=[...groups[k].cells].find(j=>cells.has(j));
    if(hit===undefined)continue;
    group.center=hit;group.type=3;
    for(const j of groups[k].cells)cells.add(j);
    groups.splice(k,1)
   }
   groups.push(group)
  }
  // A square absorbs lines that share its cells, minting one prism.
  for(const square of squares)if(filled(square)){
   const cells=new Set(square);
   for(let k=groups.length-1;k>=0;k--){
    if(![...groups[k].cells].some(i=>cells.has(i)))continue;
    for(const j of groups[k].cells)cells.add(j);
    groups.splice(k,1)
   }
   groups.push({cells,type:4,center:square[0]})
  }
  return groups
 }
 function clearMatches(){
  const groups=matches(),combo=!chain&&powers[first]&&powers[second];
  remove=new Set();flashes=[];arcs=[];
  for(const group of groups)for(const i of group.cells)remove.add(i);
  if(!chain)for(const i of [first,second])if(powers[i])remove.add(i);
  const blast=(i,p,r=0)=>{
   flashes.push({i,p,r});
   for(const j of ids){
    const dx=Math.abs(i%n-j%n),dy=Math.abs(Math.floor(i/n)-Math.floor(j/n));
    if((p===1?dy:p===2?dx:Math.max(dx,dy))<=r)remove.add(j)
   }
  };
  // A swapped prism borrows the neighbor's color. A struck prism uses its own.
  const direct=!chain&&movesPrism(first,second);
  const double=direct&&powers[first]===4&&powers[second]===4;
  function refract(i){
   const swapped=direct&&(i===first||i===second);
   const other=i===first?second:first;
   const color=jewels[swapped?other:i];
   const targets=ids.filter(j=>j!==i&&(double||jewels[j]===color));
   if(swapped&&combo&&!double){
    // Cast up to three copies spread across the target color.
    const plain=targets.filter(j=>!powers[j]);
    const count=Math.min(3,plain.length);
    for(let k=0;k<count;k++)powers[plain[Math.floor((k+.5)*plain.length/count)]]=powers[other]
   }
   for(const j of targets){
    if(!double||i===first)arcs.push({i,j});
    remove.add(j)
   }
  }
  // Set iteration visits newly hit powers once each, including further detonations.
  for(const i of remove){
   const p=powers[i];
   if(!p)continue;
   if(p===4){refract(i);continue}
   if(combo&&!direct&&(i===first||i===second)){
    if(p===3)blast(i,3,2);
    else if(powers[first]===3||powers[second]===3)blast(i,p,1);
    else {blast(i,1);blast(i,2)}
   }else blast(i,p,p===3?1:0)
  }
  if(!remove.size){
   if(!chain){phase='reject';g.fx('hit');g.note?.(45,.14,'sawtooth',.16);return}
   if(hunt&&!seals.size){
    score+=remaining*125;g.score(score);
    g.chord?.([60,64,67,72],.5,'triangle',.3);
    a.finish('Seals broken!',remaining+' spare moves · +'+remaining*125+' bonus');return
   }
   if(!remaining){
    if(hunt)a.finish('Hunt complete',24-seals.size+' of 24 seals broken',false);
    else a.finish('Vault complete',total+' gems · '+score+' points');
    return
   }
   phase='idle';[hint]=findMove();
   if(!hint.length){fresh();g.popup(480,265,'Shuffled',ink)}
   return
  }
  const forged=[];
  for(const group of groups){
   if(!group.type||double)continue;
   if(direct&&arcs.some(({j})=>group.cells.has(j)))continue;
   const cells=[...group.cells].filter(i=>!powers[i]);
   if(!cells.length)continue;
   const target=[!chain?second:-1,!chain?first:-1,group.center].find(i=>cells.includes(i))??cells[Math.floor(cells.length/2)];
   forged.push([target,group.type])
  }
  message=double?'FULL SPECTRUM!':direct&&combo?'PRISM ECHOES!':arcs.length?'HYPER PRISM!':combo?'HYPER FUSION!':flashes.length>1?'CHAIN BLAST ×'+flashes.length:flashes.length?names[flashes[0].p].toUpperCase()+'!':'';
  if(!chain){remaining--;swept=0}
  chain++;phase='clear';
  let broken=0;
  for(const i of seals){
   if(!remove.has(i)&&!(remove.size>=4&&[...remove].some(j=>adjacent(i,j))))continue;
   seals.delete(i);broken++;g.burst(q.x(i),q.y(i),'#ffd670',15)
  }
  beam=null;
  if(chain===2&&seals.size){
   let best=Infinity;
   for(const i of seals)for(const j of remove){
    const d=Math.hypot(q.x(i)-q.x(j),q.y(i)-q.y(j));
    if(d<best){best=d;beam=[i,j]}
   }
   const [i]=beam;
   seals.delete(i);broken++;g.burst(q.x(i),q.y(i),'#ffdf77',18)
  }
  for(const [i,p] of forged){
   powers[i]=p;remove.delete(i);
   g.popup(q.x(i),q.y(i)-19,names[p]+'!',tint(p));
   g.ring?.(q.x(i),q.y(i),tint(p),68)
  }
  swept+=remove.size;
  if(forged.some(([,p])=>p===4))g.medal(0);
  if(chain===3)g.medal(1);
  if(swept>=24&&swept-remove.size<24)g.medal(2);
  span.clear=arcs.length?.52:flashes.length?.37:.22;
  const value=(combo?200:0)+forged.length*40+10*remove.size*chain+Math.max(0,remove.size-3)*15+broken*70;
  if(broken&&remove.size>=4){g.popup(480,145,'Seal burst ×'+broken,'#ffd670');g.shake(2)}
  total+=remove.size;score+=value;g.score(score);g.fx(chain>1?'clear':'score');
  // Ascending musical combo pitch chimes & special explosion audio/VFX
  const baseMidi=chimeScale[Math.min(chimeScale.length-1,chain-1)];
  if(arcs.length||combo||flashes.some(f=>f.p===3)){
   g.chord?.([baseMidi,baseMidi+4,baseMidi+7,baseMidi+12],.38,'triangle',.34);
   g.flash?.(arcs.length?'#fff4ac':'#ff9ce6',.22);
   g.hitstop?.(.028)
  }else if(flashes.length){
   g.chord?.([baseMidi,baseMidi+7],.28,'triangle',.3);
   g.flash?.('#ff9d42',.14);
   g.hitstop?.(.018)
  }else{
   g.note?.(baseMidi,.22,'triangle',.3);
   if(chain>=2)g.note?.(baseMidi+7,.22,'sine',.18)
  }
  if(chain>1||flashes.length||arcs.length)g.shake(Math.min(5,chain+flashes.length));
  let x=0,y=0;
  for(const i of remove){x+=q.x(i);y+=q.y(i);g.burst(q.x(i),q.y(i),colors[jewels[i]],10)}
  for(const f of flashes)g.ring?.(q.x(f.i),q.y(f.i),tint(f.p),f.p===3?155:115);
  const cx=x/remove.size,cy=y/remove.size;
  if(chain>=2||message){
   const bText=chain>=2?'CASCADE ×'+chain+'!':message;
   const bSub=(chain>=2&&message?message+'  ·  ':'')+'+'+value+' PTS';
   banner={text:bText,sub:bSub,col:chain>=3?'#ffe46b':arcs.length?'#fff4ac':flashes.length?'#ff9d42':'#96f9ff',t:1.1,dur:1.1};
   g.ring?.(cx,cy,banner.col,chain>=3?135:88)
  }
  g.popup(cx,cy+14,(chain>=2?'CASCADE ×'+chain+'!  ':message?message+'  ':'')+'+'+value,chain>=3?'#ffe46b':ink)
 }
 function drop(){
  falls=Array(N).fill(0);
  for(let col=0;col<n;col++){
   let dest=col+n*(n-1);
   for(let i=dest;i>=0;i-=n)if(!remove.has(i)){
    jewels[dest]=jewels[i];powers[dest]=powers[i];falls[dest]=(dest-i)/n;dest-=n
   }
   const count=Math.floor(dest/n)+1;
   while(dest>=0){powers[dest]=0;jewels[dest]=Math.floor(gameRoll()*6);falls[dest]=count;dest-=n}
  }
  phase='fall'
 }
 const span={swap:.155,reject:.145,clear:.22,fall:.34};
 function fallBounce(t){
  // Gravity acceleration followed by a crisp elastic landing bounce
  if(t<.74){const u=t/.74;return u*u}
  const u=(t-.74)/.26;
  return 1-Math.sin(u*Math.PI)*.14*(1-u*.45)
 }
 function update(dt){
  age+=dt;
  if(banner.t>0)banner.t=Math.max(0,banner.t-dt);
  if(phase==='idle'||age<span[phase])return;
  age=0;
  if(phase==='clear')drop();
  else if(phase==='fall')clearMatches();
  else{swap(first,second);if(phase==='reject')phase='idle';else clearMatches()}
 }
 function gem(x,y,id,scale,p,slot=0,sx=1,sy=1){
  c.save();c.translate(x,y);c.scale(scale*sx,scale*sy);
  // Subtle ambient glow for special Flame / Hyper Star / Prism gems
  if(p){
   const hue=tint(p),pulse=.5+.5*Math.sin(a.time*7+slot);
   const aura=c.createRadialGradient(0,0,4,0,0,26+pulse*4);
   aura.addColorStop(0,hue+'cc');aura.addColorStop(.6,hue+'44');aura.addColorStop(1,hue+'00');
   a.circle(0,0,26+pulse*4,aura);
   // Flickering flame tongues for 4-match Flame Gem (p===1 or p===2)
   if(p===1||p===2){
    c.save();
    for(let k=0;k<6;k++){
     const ang=k*Math.PI/3+a.time*2.6,r1=18,r2=24+3*Math.sin(a.time*12+k*2);
     c.beginPath();c.moveTo(Math.cos(ang-.22)*r1,Math.sin(ang-.22)*r1);
     c.lineTo(Math.cos(ang)*r2,Math.sin(ang)*r2);
     c.lineTo(Math.cos(ang+.22)*r1,Math.sin(ang+.22)*r1);
     c.closePath();c.fillStyle=k%2?'#ffbe42aa':'#ff5c28aa';c.fill()
    }
    c.restore()
   }
  }
  const points=[4,6,4,6,3,10][id],shape=[];
  for(let j=0;j<points;j++){
   let t=Math.PI*2*j/points;
   let rx=21,ry=21;
   if(id===0){t+=Math.PI/4;rx=22;ry=22} // Cushion Ruby
   else if(id===1){t+=Math.PI/6;rx=19;ry=21.5} // Octagon/Hex Sapphire
   else if(id===2){rx=19.5;ry=22} // Diamond Topaz
   else if(id===3){rx=21;ry=20.5} // Emerald Shield
   else if(id===4){t+=Math.PI;rx=22;ry=21.5} // Amethyst Trillion
   else {rx=ry=j%2?14.5:21.5} // Amber Sunburst
   shape.push([Math.sin(t)*rx,-Math.cos(t)*ry])
  }
  // Drop shadow under jewel
  c.save();c.translate(0,2.5);
  c.beginPath();for(const [u,v] of shape)c.lineTo(u,v);
  c.closePath();c.fillStyle='#09041866';c.fill();c.restore();

  // Jewel body with radial inner crystal luminosity
  c.beginPath();for(const [u,v] of shape)c.lineTo(u,v);c.closePath();
  const body=c.createRadialGradient(-5,-7,2,0,2,23);
  body.addColorStop(0,lights[id]);body.addColorStop(.45,colors[id]);body.addColorStop(1,darks[id]);
  c.fillStyle=body;c.fill();
  c.strokeStyle='#ffffffb8';c.lineWidth=1.35;c.stroke();

  // Multi-faceted pavilion & crown bevel polygons
  for(let j=0;j<points;j++){
   const [u,v]=shape[j],[U,V]=shape[(j+1)%points];
   c.beginPath();c.moveTo(u,v);c.lineTo(U,V);c.lineTo(U*.54,V*.54);c.lineTo(u*.54,v*.54);c.closePath();
   const topSide=v+V<0,leftSide=u+U<0;
   c.fillStyle=topSide&&leftSide?'#ffffff6e':topSide?'#ffffff38':leftSide?'#16072830':'#16072866';
   c.fill()
  }
  // Inner polished table facet
  c.beginPath();for(const [u,v] of shape)c.lineTo(u*.54,v*.54);c.closePath();
  const table=c.createLinearGradient(-10,-12,10,12);
  table.addColorStop(0,'#ffffff66');table.addColorStop(.55,colors[id]+'22');table.addColorStop(1,'#ffffff18');
  c.fillStyle=table;c.fill();c.strokeStyle='#ffffff55';c.lineWidth=.8;c.stroke();

  // Animated sweeping diagonal specular glint clipped to the jewel silhouette
  const sweep=((a.time*.85+slot*.31)%3.4);
  if(sweep<.75){
   c.save();
   c.beginPath();for(const [u,v] of shape)c.lineTo(u,v);c.closePath();c.clip();
   const pos=-28+sweep/.75*56;
   c.beginPath();c.moveTo(pos-9,-24);c.lineTo(pos+3,-24);c.lineTo(pos-14,24);c.lineTo(pos-26,24);c.closePath();
   c.fillStyle='#ffffff78';c.fill();
   c.restore()
  }
  // Specular sparkle dot + occasional 4-point star twinkle
  a.circle(-5.5,-7,2.6,'#ffffffd8');
  const tw=Math.sin(a.time*4.5+slot*2.3);
  if(tw>.82){
   const s=(tw-.82)/.18*7;
   a.line(-6-s,-7,-6+s,-7,'#ffffff',1.6);
   a.line(-6,-7-s,-6,-7+s,'#ffffff',1.6)
  }

  if(p){
   const hue=tint(p);
   if(p===4){
    // Hyper Prism
    c.rotate(a.time*.75);
    a.circle(0,0,17,'#0f1233');
    for(let k=0;k<6;k++){
     c.rotate(Math.PI/3);
     c.beginPath();c.moveTo(-8,-13);c.lineTo(8,-13);c.lineTo(0,0);
     c.closePath();c.fillStyle=colors[[0,5,2,3,1,4][k]];c.fill();
     a.line(-6,-13.5,6,-13.5,'#ffffffdd',1.6)
    }
    a.circle(0,0,6.5+Math.sin(a.time*7)*1.2,'#ffffff');
    c.restore();return
   }
   if(p===2)c.rotate(Math.PI/2);
   if(p===3){
    // 5-Match Hyper Star
    c.rotate(a.time*1.4);
    a.circle(0,0,14,'#2d0d38e8');
    c.beginPath();
    for(let k=0;k<16;k++){
     const ang=k*Math.PI/8,rad=k%2?6.5:16.5;
     if(k)c.lineTo(Math.cos(ang)*rad,Math.sin(ang)*rad);else c.moveTo(Math.cos(ang)*rad,Math.sin(ang)*rad)
    }
    c.closePath();c.fillStyle='#ffe87a';c.fill();c.strokeStyle='#ff85e0';c.lineWidth=1.4;c.stroke();
    a.circle(0,0,5.5+Math.sin(a.time*10),'#ffffff')
   }else{
    // 4-Match Flame Gem directional emitter bar
    rr(c,-21,-7.5,42,15,7.5,'#3b120aee',hue,1.8);
    a.line(-15,0,15,0,'#fff5c4',3.2);
    for(const s of [-1,1])for(const t of [-1,1])a.line(16.5*s,0,11*s,4.5*t,'#fff5c4',2.6)
   }
  }
  c.restore()
 }
 function draw(){
  a.drawBase('CLEARED',total,'gems','CHAIN','×'+chain,'current cascade');
  txt(c,remaining+' moves left'+(hunt?'   •   '+seals.size+' seals left':''),480,26,21,hunt?'#ffdc85':ink);q.frame();
  const selected=phase==='idle'?(press>=0&&press!==aim?press:pick):-1;
  const suggesting=age>5&&phase==='idle'&&selected<0;
  const choices=selected<0?[]:ids.filter(i=>adjacent(i,selected)&&rankMove(selected,i));
  const aiming=choices.includes(aim)&&movesPrism(aim,selected);
  const color=aiming?jewels[powers[selected]===4?aim:selected]:-1;
  const both=aiming&&powers[selected]===4&&powers[aim]===4;
  const counts=colors.map((_,k)=>jewels.filter(j=>j===k).length);
  if(!g.compact){
   txt(c,'FORGE',119,56,14,accent);
   for(const [r,label,p] of [[0,'4 = Flame',1],[1,'5 = Hyper Star',3],[2,'2×2 = Prism',4]]){
    gem(65,84+r*35,[1,4,2][r],.72,p,r+1);
    txt(c,label,93,85+r*35,15,ink,'left')
   }
   txt(c,'COLOR COUNTS',841,56,14,accent);
   counts.forEach((count,k)=>{
    const x=805+k%2*79,y=85+35*Math.floor(k/2);
    gem(x-14,y,k,.65,0,k+5);txt(c,count,x+13,y,16,color===k?colors[k]:ink)
   });
   gem(119,409,4,1.2,4,9);
   txt(c,'HYPER PRISM',119,452,14,tint(4));
   txt(c,'Swap to clear a color',119,474,15,ink);
   txt(c,'Fuse to copy a power',119,496,15,dim);
   txt(c,'LAST MOVE',841,409,14,accent);
   txt(c,swept,841,449,32,ink);txt(c,'gems cleared',841,482,15,dim)
  }
  for(const i of ids){
   const x=q.x(i),y=q.y(i),alt=(i+Math.floor(i/n))%2;
   rr(c,x-26,y-26,52,52,8,pick===i?'#7f3d8a':alt?'#281e40':'#201735');
   if(seals.has(i)){
    rr(c,x-24,y-24,48,48,6,'#ffa55238','#ffcc54',3);
    for(const dx of [-18,18])for(const dy of [-18,18])a.circle(x+dx,y+dy,2.4,'#ffe7a2')
   }
   if(both||jewels[i]===color){
    rr(c,x-25,y-25,50,50,8,colors[jewels[i]]+'44',ink,2)
   }else if(choices.includes(i))rr(c,x-24,y-24,48,48,6,'#9fffd518','#84ffda',2.5);
   if(i===selected)rr(c,x-25,y-25,50,50,7,'#ffccff45',accent,3);
   else if(i===cursor)a.ring(x,y,49,7);
   if(suggesting&&hint.includes(i))rr(c,x-24,y-24,48,48,6,null,accent,2.5+1.5*Math.sin(age*6))
  }
  c.save();c.beginPath();c.rect(264,54,432,432);c.clip();
  // Draw swapping front gem last so it glides smoothly over its partner
  const order=ids.slice();
  if((phase==='swap'||phase==='reject')&&first>=0){
   const idx=order.indexOf(first);if(idx>=0){order.splice(idx,1);order.push(first)}
  }
  for(const i of order){
   const t=phase==='idle'?0:Math.min(1,age/span[phase]);
   let x=q.x(i),y=q.y(i),z=1,sx=1,sy=1;
   if((phase==='swap'||phase==='reject')&&(i===first||i===second)){
    const j=i===first?second:first,progress=t*t*(3-2*t);
    x+=(q.x(j)-x)*progress;y+=(q.y(j)-y)*progress;
    z=1+(i===first?.16:-.08)*Math.sin(t*Math.PI)
   }else if(phase==='clear'&&remove.has(i)){
    z=Math.max(.001,1-t*t+.18*Math.sin(t*Math.PI))
   }else if(phase==='fall'&&falls[i]>0){
    const eased=fallBounce(t);
    y-=falls[i]*S*(1-eased);
    if(t>.68&&t<.86){
     const sq=Math.sin((t-.68)/.18*Math.PI);
     sx=1+sq*.12;sy=1-sq*.1
    }
   }
   gem(x,y,jewels[i],z,powers[i],i,sx,sy)
  }
  if(phase==='clear')for(const {i,p,r} of flashes){
   const x=q.x(i),y=q.y(i),t=age/span.clear,hue=tint(p);
   c.save();c.globalAlpha=1-t;
   if(p===3){
    // Hyper Star radial supernova explosion
    const w=(r+.65)*S*Math.min(1,.2+t*1.65);
    const rg=c.createRadialGradient(x,y,4,x,y,w*1.25);
    rg.addColorStop(0,'#ffffff');rg.addColorStop(.45,'#ff9ce6bb');rg.addColorStop(1,'#ff5e3a00');
    a.circle(x,y,w*1.25,rg);
    rr(c,x-w,y-w,2*w,2*w,18,null,hue,5);
    for(let k=0;k<8;k++){
     const ang=k*Math.PI/4+t*1.2;
     a.line(x,y,x+Math.cos(ang)*w*1.3,y+Math.sin(ang)*w*1.3,'#fff7b8',3.5*(1-t)+1)
    }
   }else for(let j=-r;j<=r;j++){
    // 4-Match Flame Gem blazing plasma beam
    const u=p===1?0:j*S,v=p===2?0:j*S,d=450*Math.min(1,t*3.2);
    const dx=p===1?d:0,dy=p===2?d:0;
    a.line(x+u-dx,y+v-dy,x+u+dx,y+v+dy,'#ff4d1a88',28);
    a.line(x+u-dx,y+v-dy,x+u+dx,y+v+dy,'#ffb833cc',15);
    a.line(x+u-dx,y+v-dy,x+u+dx,y+v+dy,'#ffffff',5)
   }
   c.restore()
  }
  if(phase==='clear'&&arcs.length){
   const t=age/span.clear;
   c.save();
   for(const {i,j} of arcs){
    const x=q.x(i),y=q.y(i),u=q.x(j),v=q.y(j),hue=colors[jewels[j]];
    const f=Math.min(1,t*2.8);
    c.globalAlpha=1-t;
    a.line(x,y,x+(u-x)*f,y+(v-y)*f,hue+'aa',10);
    a.line(x,y,x+(u-x)*f,y+(v-y)*f,ink,2.5);
    if(f===1){
     c.beginPath();c.arc(u,v,8+19*t,0,2*Math.PI);c.strokeStyle=hue;c.lineWidth=3.5;c.stroke()
    }
   }
   c.restore()
  }
  if(phase==='clear'&&beam){
   const [i,j]=beam;a.line(q.x(i),q.y(i),q.x(j),q.y(j),'#ffe06777',12);
   a.line(q.x(i),q.y(i),q.x(j),q.y(j),'#fff5c8',3);a.ring(q.x(i),q.y(i),47)
  }
  // Bold celebratory CASCADE / SPECIAL banner floating smoothly over the board
  if(banner.t>0){
   const p=1-banner.t/banner.dur;
   const alpha=p<.15?p/.15:p>.75?(1-p)/.25:1;
   const pop=p<.18?.75+.35*Math.sin(p/.18*Math.PI*.7):1;
   c.save();c.translate(480,126-p*14);c.scale(pop,pop);c.globalAlpha=clamp(alpha,0,1);
   rr(c,-162,-32,324,62,16,'#120829e8',banner.col,2.6);
   txt(c,banner.text,0,-8,24,banner.col,'center',900);
   if(banner.sub)txt(c,banner.sub,0,16,13,'#f6f8ff','center',700);
   c.restore()
  }
  c.restore();
  const power=powers[selected]||powers[cursor];
  const guide=phase==='reject'?'No match • Move saved':phase!=='idle'&&chain>1?'CASCADE ×'+chain+'!':
   both?'Two prisms • Clear the board':aiming?(powers[selected]&&powers[aim]?'Copy the power • ':'Sweep • ')+counts[color]+' of this color':
   suggesting?'Swap the glowing pair':power===4?'Swap prism to clear a color • Fuse to copy':
   selected>=0&&!choices.length?'No match here • Pick another gem':power?names[power]+' • Swap to fire at its new spot':
   powers.includes(4)?'Swap a prism to erase a color':
   powers.some(Boolean)?'Swap a power to fire • Pair two to fuse':
   (Math.floor(a.time/4)%2===0)?'2×2 square = Hyper Prism • Swap to erase a color':
   hunt?'4+ hits nearby seals • Chains zap one':'4 in line = Flame Gem • 5 or bend = Hyper Star';
  txt(c,guide,480,516,18,power?tint(power):phase==='idle'?dim:accent)
 }
 return a.run(draw,key,point,update,()=>{press=aim=-1})
}

// === spHoops ===
function spHoops(g){
 const {c,R,D,L,P,G,T,at,badge,ax,ay,action,award,pi}=spTools(g);
 const ox=134,oy=393,r=19,gravity=885,rush=g.mode===1,tour=g.mode===2;
 // Center, rim height, apex height, bank route, travel and phase speed.
 const routes=[
  [675,245,115,0,0,0],[606,217,85,1,0,0],[758,282,136,1,0,0],
  [625,270,164,0,44,1.2],[735,222,86,0,61,1.5],[672,290,112,1,49,1.35],
  [579,230,103,0,72,1.6],[726,255,92,1,63,1.55],
  [685,225,122,0,91,1.8],[712,269,84,1,78,1.7]
 ];
 let clock=45,banked=false,gold=false,putback=false;
 let bounceTime=0,ringX=0,ringY=0,windowCenter=0,timing='',saves=0;
 const goldHeight=65,goldRadius=18,windowWidth=.125;
 const bouncing=t=>445-560*t+gravity*t*t*.5;
 function rebound(){
  // A springboard returns close misses. Mark its next catch point before the tap.
  bounceTime=0;state='bounce';y=445;
  windowCenter=.54+.12*(shot%3);
  ringY=bouncing(windowCenter);ringX=clamp(x-110,240,hx-154);
  vx=(ringX-x)/windowCenter;vy=-560;
  g.fx('hit');g.note?.(50,.14,'triangle',.24);g.burst(x,453,'#62ffe1',15);g.ring?.(x,453,'#62ffe1',55);g.shake(2)
 }
 function tip(){
  const error=bounceTime-windowCenter;
  if(Math.abs(error)>windowWidth){
   timing=error<0?'Early':'Late';g.fx('hit');return
  }
  // A timed tip follows a fresh arc to the moving rim.
  const top=hy-119,up=Math.sqrt(2*(y-top)/gravity);
  const flight=up+Math.sqrt(2*(hy-top)/gravity);
  vx=(center(time+flight)-x+error*45)/flight;vy=-gravity*up;
  state='fly';putback=true;air=0;trail=[];gold=banked=false;
  g.burst(x,y,'#8affdc',18);g.ring?.(x,y,'#8affdc',70);g.fx('shoot');g.note?.(74,.18,'triangle',.28);
  g.popup(x,y-30,Math.abs(error)<.045?'Perfect tip!':'Putback!','#91fff4')
 }
 let x=ox,y=oy,vx=0,vy=0,peakX=478,peakY=98,hx=695,hy=216;
 let time=0,shot=0,total=0,hits=0,streak=0,air=0,wait=0,spin=0,drag=false;
 let state='aim',contact=false,sunk=false,words='',base=695,trail=[];
 const blocks=Array.from({length:49},(_,i)=>[i*22-50,rand(203,378),rand(26,69)]);
 let stars=[],earned=0,caught=0,net=0,netDir=1,flash=0,amplitude=0,freq=0;
 let callout={text:'',sub:'',col:'#ffe890',t:0,dur:.95};
 const isMoneyBall=()=>((shot+(state==='aim'?1:0))%5===0);
 const center=t=>base+amplitude*Math.sin(t*freq);
 function setRim(){
  if(tour){
   const [cx,cy,top,bank,travel,speed]=routes[shot];
   base=cx;hy=cy;amplitude=travel;freq=speed;
   // Choose two points on a feasible arc, ending at the rim or on the glass.
   const span=(cx+(bank?47:0)-ox)/(1+Math.sqrt((cy-top-(bank?65:0))/(oy-top)));
   stars=[.55,1.16].map(u=>({x:ox+u*span,y:top+(oy-top)*(1-u)**2,taken:false}))
  }else if(shot){
   base=rand(580,767);hy=rand(178,275);amplitude=shot>=4?51:0;freq=1.35
  }
  caught=0;hx=center(time)
 }
 setRim();
 function launch(){
  if(state==='bounce'&&!timing){tip();return}
  if(state!=='aim')return;
  const rise=Math.sqrt(2*(oy-peakY)/gravity);
  vx=(peakX-ox)/rise;vy=-gravity*rise;air=0;contact=false;sunk=false;state='fly';drag=false;
  shot++;banked=gold=putback=false;timing='';g.fx('shoot');g.note?.(55,.12,'sine',.2)
 }
 function finish(){
  if(!sunk){streak=0;words=timing?timing+' · Miss':caught?'Miss · stars lost':'Miss';g.fx('hit')}
  state='wait';wait=rush?.27:.72
 }
 function update(dt){
  time+=dt;net=Math.max(0,net-dt);flash=Math.max(0,flash-dt);
  if(callout.t>0)callout.t=Math.max(0,callout.t-dt);
  if(rush){
   clock=Math.max(0,clock-dt);
   if(!clock&&state!=='fly'&&state!=='bounce'){g.over('Buzzer!',hits+' baskets in '+shot+' shots · '+saves+' putbacks');return}
  }
  const old=hx;hx=center(time);
  const rimV=(hx-old)/dt;
  if(state==='wait'){
   wait-=dt;
   if(wait<=0){
    if(!rush&&shot===10){g.over('Time on the roof',hits+' of 10 baskets · '+saves+' putbacks'+(tour?' · '+earned+'/20 stars':''));return}
    x=ox;y=oy;spin=0;trail=[];setRim();state='aim'
   }
   return
  }
  if(state==='aim'){
   peakX=clamp(peakX+ax()*dt*155,233,640);peakY=clamp(peakY+ay()*dt*155,39,316);return
  }
  if(state==='bounce'){
   bounceTime+=dt;x+=vx*dt;y=bouncing(bounceTime);spin+=dt*8;
   trail.push([x,y]);if(trail.length>19)trail.shift();
   if(!timing&&bounceTime>windowCenter+windowWidth)timing='Late';
   if((timing&&bounceTime>windowCenter+.36)||y>445)finish();
   return
  }
  const prevY=y;
  x+=vx*dt;y+=vy*dt+gravity*dt*dt*.5;vy+=gravity*dt;
  if(!putback)for(const star of stars){
   if(!star.taken&&Math.hypot(star.x-x,star.y-y)<r+13){
    star.taken=true;caught++;g.burst(star.x,star.y,'#ffe560',12);g.ring?.(star.x,star.y,'#ffe560',46);g.fx('hit');g.note?.(79+caught*4,.16,'triangle',.25)
   }
  }
  spin+=vx*.009*dt;air+=dt;
  trail.push([x,y]);if(trail.length>22)trail.shift();
  const board=hx+66;
  if(!sunk&&x+r>board&&x<board+8&&vx>rimV&&y>hy-160-r&&y<hy+25+r){
   if(!banked&&!putback&&Math.abs(hy-y-goldHeight)<=goldRadius){
    gold=true;g.burst(board,y,'#ffe46c',18);g.ring?.(board,y,'#ffe46c',64);g.note?.(81,.2,'triangle',.28)
   }
   banked=true;flash=.28;x=board-r;vx=rimV-(vx-rimV)*.64;g.fx('hit');g.note?.(48,.1,'triangle',.22);contact=true;g.shake(1.8)
  }
  for(const cx of [hx-49,hx+49]){
   const dx=x-cx,dy=y-hy,d=Math.hypot(dx,dy)||.001;
   if(sunk||d>r+5)continue;
   const nx=dx/d,ny=dy/d,v=(vx-rimV)*nx+vy*ny;
   x=cx+nx*(r+5);y=hy+ny*(r+5);
   if(v<0){vx-=1.57*v*nx;vy-=1.57*v*ny;contact=true;if(v<-30){g.fx('hit');g.note?.(42,.09,'square',.14);g.shake(2)}}
  }
  if(!sunk&&prevY<hy&&y>=hy&&Math.abs(x-hx)<49&&vy>0){
   sunk=true;hits++;streak++;net=.72;netDir=Math.sign(vx-rimV)||1;earned+=caught;
   if(putback){saves++;g.medal(1)}
   else if(!contact)g.medal(0);
   if(gold&&caught===2)g.medal(2);
   const prize=caught===2?(banked?400:250):caught*75;
   const hot=streak%3===0;
   const gain=(putback?80:gold?355:banked?180:contact?100:150)+25*(streak-1)+(streak>=2?50:0)+prize+(hot?200:0);
   if(rush&&streak>=2&&clock>0)clock+=1.5;
   total+=gain;g.score(total);
   const cleanSwish=!putback&&!contact;
   words=putback?'PUTBACK!':gold?'GOLD BANK!':banked?'BANK SHOT!':contact?'BASKET!':'SWISH!';
   const money=shot%5===0;
   if(prize)words+='  STARS +'+prize;
   const titleText=hot?'ON FIRE!  ×'+streak:cleanSwish?'SWISH!':gold?'GOLD BANK!':putback?'PUTBACK!':banked?'BANK SHOT!':'BUCKET!';
   const subText=(money?'★ MONEY BALL  ·  ':'')+(hot?'STREAK +200  ·  ':'')+'+'+gain+' PTS';
   callout={text:titleText,sub:subText,col:hot?'#ff9638':gold||money?'#ffe566':cleanSwish?'#8affef':'#ffdf96',t:.95,dur:.95};
   g.ring?.(hx,hy,callout.col,cleanSwish||hot?105:75);
   if(cleanSwish||gold||hot){
    g.flash?.(hot?'#ff8c2e':'#ffe580',.18);
    g.chord?.(hot?[64,68,71,76]:cleanSwish?[67,71,74,79]:[64,67,72],.32,'triangle',.3);
   }else g.note?.(69+Math.min(10,streak*2),.24,'triangle',.28);
   if(hot){g.popup(440,194,streak+' IN A ROW  +200','#ffdd72');g.burst(hx,hy,'#ff9228',24)}
   award(hx,hy-38,words.split('  ')[0]+'  +'+gain);vx=rimV+(vx-rimV)*.18;vy*=.68
  }
  if(!sunk&&!putback&&vy>0&&y>=445&&x>165&&x<hx+52&&(contact||x>hx-185)){
   rebound();return
  }
  if(sunk&&y>hy+110||air>4||x>997||x<-39||y>465)finish()
 }
 function drawNet(cx,cy,sway,dir){
  // Multi-tier animated diamond-lattice hoop net responding to swishes
  const rows=4,cols=6,topHalf=48,botHalf=28,depth=62;
  const pts=[];
  for(let rIdx=0;rIdx<=rows;rIdx++){
   const f=rIdx/rows;
   const wave=sway>0?Math.sin((.72-sway)*17-f*2.2)*Math.pow(sway/.72,1.2):0;
   const cinch=sway>0?Math.sin(Math.min(1,(.72-sway)*4.5)*pi)*Math.sin(f*pi)*9:0;
   const idleSway=Math.sin(time*2.6+f*1.4)*1.2*f;
   const half=topHalf+(botHalf-topHalf)*f-cinch+wave*f*7;
   const rowY=cy+f*(depth+wave*12);
   const shift=dir*wave*f*16+idleSway;
   const row=[];
   for(let j=0;j<=cols;j++){
    const u=-1+2*j/cols;
    row.push([cx+shift+u*half,rowY+Math.sin((u+1)*pi*.5)*3*f])
   }
   pts.push(row)
  }
  c.save();c.lineCap='round';
  for(let rIdx=0;rIdx<rows;rIdx++){
   for(let j=0;j<cols;j++){
    const [x0,y0]=pts[rIdx][j],[x1,y1]=pts[rIdx][j+1];
    const [bx0,by0]=pts[rIdx+1][j],[bx1,by1]=pts[rIdx+1][j+1];
    const mx=(x0+x1+bx0+bx1)*.25,my=(y0+y1+by0+by1)*.25;
    // Shadow cord + crisp braided white nylon mesh
    L('#1e143844',3.2,x0,y0+1,mx,my+1,x1,y1+1);
    L('#fff6f2dd',2.1,x0,y0,mx,my,x1,y1);
    L('#fff6f2cc',2.1,bx0,by0,mx,my,bx1,by1)
   }
  }
  // Bottom knotted hem and rim attachment hooks
  for(let j=0;j<cols;j++){
   const [x0,y0]=pts[rows][j],[x1,y1]=pts[rows][j+1];
   L('#ffffffe6',2.3,x0,y0,x1,y1)
  }
  for(let j=0;j<=cols;j++)D(pts[0][j][0],cy+2,2.4,'#fff4e0');
  c.restore()
 }
 function drawRimFlames(cx,cy,intensity){
  // Glowing ON FIRE rim flames licking upward along the iron rim
  c.save();
  const count=intensity>=2?13:9;
  for(let i=0;i<count;i++){
   const u=-1+2*i/(count-1);
   const fx=cx+u*47,fy=cy-3;
   const flick=Math.sin(time*18+i*2.1)*.35+Math.cos(time*11+i*1.3)*.25;
   const h=(intensity>=2?34:22)+flick*12+(1-Math.abs(u))*10;
   const w=8+intensity*2;
   const fg=c.createLinearGradient(fx,fy,fx,fy-h);
   fg.addColorStop(0,'#ff3c14cc');fg.addColorStop(.5,'#ff9b24aa');fg.addColorStop(1,'#fff27a00');
   c.beginPath();
   c.moveTo(fx-w*.65,fy);
   c.quadraticCurveTo(fx-w*.4+flick*6,fy-h*.55,fx+flick*8,fy-h);
   c.quadraticCurveTo(fx+w*.4+flick*6,fy-h*.55,fx+w*.65,fy);
   c.closePath();c.fillStyle=fg;c.fill();
   // Bright inner core
   c.beginPath();
   c.moveTo(fx-w*.3,fy);
   c.quadraticCurveTo(fx+flick*4,fy-h*.6,fx+w*.3,fy);
   c.closePath();c.fillStyle='#fff6b0aa';c.fill()
  }
  c.restore()
 }
 function drawBasketball(bx,by,ang,money,hot){
  at(bx,by,ang,()=>{
   // Spherical 3D leather shading
   const bg=c.createRadialGradient(-6,-7,2,0,0,r);
   if(money){
    bg.addColorStop(0,'#fff8c4');bg.addColorStop(.32,'#ffd23d');bg.addColorStop(.72,'#e57c15');bg.addColorStop(1,'#7d2c0b')
   }else{
    bg.addColorStop(0,'#ffc275');bg.addColorStop(.35,'#f77722');bg.addColorStop(.78,'#bf4214');bg.addColorStop(1,'#611a14')
   }
   D(0,0,r,bg,r,money?'#7a3e08':'#4f1a24',1.8);
   // Tri-color arcade money-ball accent panels
   if(money){
    c.save();c.beginPath();c.arc(0,0,r-1,0,pi*2);c.clip();
    c.fillStyle='#1f63d688';c.fillRect(-r,-r,r*2,r*.58);
    c.fillStyle='#e82d4688';c.fillRect(-r,r*.42,r*2,r*.6);
    c.restore()
   }
   // Curved ribbed leather channel seams
   c.save();c.beginPath();c.arc(0,0,r-.8,0,pi*2);c.clip();
   const seamCol=money?'#4d2608':'#3d141d';
   L(seamCol,2.1,-r,0,r,0);L(seamCol,2.1,0,-r,0,r);
   c.strokeStyle=seamCol;c.lineWidth=2;
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(7.5*s,-r);c.quadraticCurveTo(18.5*s,0,7.5*s,r);c.stroke()
   }
   // Subtle specular highlight crescent (counter-rotated slightly for glossy feel)
   c.fillStyle=money?'#ffffff99':'#ffffff52';
   c.beginPath();c.ellipse(-6,-8,7.5,4.2,-.55,0,pi*2);c.fill();
   c.restore();
   // Money ball star emblem
   if(money){
    const pts=[];
    for(let j=0;j<10;j++){const a=j*pi/5,rad=j%2?3:7;pts.push(Math.sin(a)*rad,-Math.cos(a)*rad)}
    P('#fff9c4',...pts)
   }
   if(hot)D(0,0,r+2,null,r+2,'#ffe466cc',2)
  })
 }
 function draw(){
  R(0,0,960,540,G(0,415,'#171852','#7446a3','#fc8378','#ffcc8b'));
  for(let j=0;j<36;j++)D((j*197)%955,14+(j*47)%165,1+(j%4===0?.7:0),'#fff8ed80');
  D(519,244,106,G(140,341,'#ffe9ad','#ff9b78'));
  for(let j=0;j<6;j++)R(415,253+j*13,209,3+j,'#fd866f99');
  for(const [a,b,w] of blocks){
   R(a,b,w,500-b,'#422f73');R(a,b,w,3,'#97528f');
   for(let k=0;k<5;k++)R(a+6,b+12+k*18,7,6,'#ffbd9870')
  }
  for(let j=0;j<11;j++){
   const h=331+58*Math.sin(j*4);R(96*j,h,99,480-h,'#171c44');R(j*96+13,h-13,40,14,'#171c44');
   for(let k=0;k<9;k++)R(96*j+12+(k%3)*25,h+11+Math.floor(k/3)*23,11,10,k%3?'#61569d':'#ffb67566')
  }
  R(0,464,960,77,G(464,540,'#ad6073','#4a3160'));R(0,464,960,4,'#ffbc91');
  for(let j=0;j<9;j++)L('#ffffff33',2,0,475+j*11,960,475+j*11);
  for(let k=-4;k<=5;k++)L('#ffceab50',2,480+k*108,465,480+k*154,540);
  D(134,483,106,null,13,'#ffdec478',3);
  D(hx+88,484,41,'#20163f88',7);

  // Heavy steel hoop stanchion & support arm
  R(hx+81,hy-77,17,540-hy,'#151b3d');L('#566194',4,hx+85,hy-71,hx+85,478);
  L('#2e3761',7,hx+78,hy-38,hx+88,hy-65);

  // Tempered glass backboard with crisp specular reflection & LED border
  const bx=hx+65,by=hy-162,bw=18,bh=188;
  const glassGrad=c.createLinearGradient(bx,by,bx+bw,by+bh);
  glassGrad.addColorStop(0,'#dbeeffcc');glassGrad.addColorStop(.45,'#9cbbe699');glassGrad.addColorStop(1,'#c6dcfacc');
  rr(c,bx,by,bw,bh,5,glassGrad,flash?'#fff48c':'#f4f8ff',3);
  // Crisp diagonal glass reflection streaks
  c.save();c.beginPath();c.roundRect(bx+2,by+2,bw-4,bh-4,3);c.clip();
  const sheenShift=(hx-680)*.18;
  P('#ffffff88',bx-4,by+22+sheenShift,bx+bw+4,by+8+sheenShift,bx+bw+4,by+34+sheenShift,bx-4,by+48+sheenShift);
  P('#ffffff55',bx-4,by+108+sheenShift,bx+bw+4,by+98+sheenShift,bx+bw+4,by+112+sheenShift,bx-4,by+122+sheenShift);
  if(flash){c.fillStyle='#fff9aa99';c.fillRect(bx,by,bw,bh)}
  c.restore();
  // Red shooter's square stripe & rim bracket
  L('#ff5c42',4,bx+2,hy-102,bx+2,hy-26);
  R(hx+64,hy-14,19,25,'#e85a3d');
  // Highlight the playable gold bank panel on the glass
  at(hx+73,hy-goldHeight,0,()=>{
   D(0,0,25,'#ffd02d44',35);
   rr(c,-9,-goldRadius,18,goldRadius*2,5,gold&&state==='fly'?'#ffffff':'#ffc638','#fff8aa',2.2);
   P('#ad4d27',-6,0,0,-9,6,0,0,9);D(0,0,3,'#fff9be')
  });

  // Back rim flange & ON FIRE rim flames behind ball
  if(streak>=2)drawRimFlames(hx,hy,streak>=3?2:1);
  // Animated diamond-mesh hoop net
  drawNet(hx,hy,net,netDir);

  if(state==='aim'){
   const rise=Math.sqrt(2*(oy-peakY)/gravity),speed=(peakX-ox)/rise;
   const drop=rise+Math.sqrt(2*Math.max(0,hy-peakY)/gravity);
   if(amplitude&&peakY<hy){
    const future=center(time+drop);
    c.setLineDash([8,5]);L('#073e55',8,future-49,hy+14,future+49,hy+14);
    L('#6fffe8',5,future-49,hy+14,future+49,hy+14);c.setLineDash([]);
   }
   // Predict a single bank against the moving board up to the basket.
   let dx=speed,offset=ox,bank=false;
   const end=peakY<hy?drop:rise*1.6;
   for(let i=1;i/120<end;i++){
    const t=i/120;
    let a=offset+dx*t,b=peakY+gravity*(t-rise)**2*.5;
    const glass=center(time+t)+66-r;
    if(!bank&&a>=glass&&b>hy-160-r&&b<hy+25+r){
     const v=amplitude*freq*Math.cos((time+t)*freq);
     const direct=Math.abs(hy-b-goldHeight)<=goldRadius;
     D(a,b,9,'#3118549e',9,direct?'#ffeb68':'#9affef',2);
     D(a,b,4,direct?'#ffeb68':'#9affef');
     bank=true;dx=v-(dx-v)*.64;offset=glass-dx*t;a=glass
    }
    if(b>457||a>942)break;
    if(i%4)continue;
    D(a,b,4.5,'#301c588c');D(a,b,2.8,bank?'#89ffeb':'#fff8ca')
   }
   D(peakX,peakY,17,'#24133b5e',17,'#fffab4',2.5);
   D(peakX,peakY,5,'#fff7a4')
  }
  for(const star of stars)if(!star.taken){
   at(star.x,star.y,.14*Math.sin(time*4),()=>{
    D(0,0,20+Math.sin(time*5)*2,'#47265fa8',20,'#ffe681',2);
    const pts=[];
    for(let j=0;j<10;j++){
     const a=j*pi/5,r=j%2?7:16;pts.push(Math.sin(a)*r,-Math.cos(a)*r)
    }
    P('#ffe76e',...pts);D(-2,-3,3,'#fff8c7')
   })
  }
  if(state==='bounce'&&!timing){
   const delta=windowCenter-bounceTime,live=Math.abs(delta)<=windowWidth;
   const tint=live?'#fff59a':'#59ffdf';
   for(let t=bounceTime+.055;t<windowCenter;t+=.055)D(x+vx*(t-bounceTime),bouncing(t),3,'#d4fff3');
   at(ringX,ringY,0,()=>{
    D(0,0,33,'#14103e9e',33,'#171333',6);
    D(0,0,33,null,33,tint,4);
    const rad=33+Math.max(0,delta-windowWidth)*92;
    D(0,0,rad,null,rad,tint,2);
    for(let a=0;a<4;a++)at(0,0,pi*a/2,()=>P(tint,-6,49,0,39,6,49));
    rr(c,-74,-92,148,35,12,'#111139',tint,2);
    T(live?'TAP NOW':'REBOUND',0,-74,21,tint)
   })
  }
  const money=isMoneyBall();
  // Blazing fire trail / Money Ball golden sparkle trail
  trail.forEach(([a,b],i)=>{
   const frac=i/Math.max(1,trail.length);
   D(a,b,frac*(streak>=2?17:money?13:10),state==='bounce'||putback?'#7dffdf88':streak>=2?'#ff8c1a77':money?'#ffe05c66':'#ffcb692c');
   if((money||streak>=2)&&i%3===0){
    const spx=a+Math.sin(time*14+i)*6,spy=b+Math.cos(time*12+i)*6;
    D(spx,spy,2.5*frac,'#fff9bd')
   }
  });
  if((streak>=2||money)&&state!=='wait'){
   D(x,y,29+4*Math.sin(time*13),streak>=2?'#ff861e5e':'#ffd94a44');
   D(x,y,23,streak>=2?'#ffe466aa':'#fff4a677');
   // Orbiting Money Ball sparkles
   if(money){
    for(let k=0;k<4;k++){
     const ang=time*4.5+k*pi/2,sx=x+Math.cos(ang)*26,sy=y+Math.sin(ang)*26;
     L('#fff9be',2,sx-4,sy,sx+4,sy);L('#fff9be',2,sx,sy-4,sx,sy+4)
    }
   }
  }
  if(state!=='wait'){
   D(x,481,23,'#24112c77',6);
   drawBasketball(x,y,spin,money,streak>=2)
  }
  // Front iron rim bar (drawn over ball/net for authentic 3D pass-through!)
  const rimGrad=c.createLinearGradient(0,hy-5,0,hy+6);
  rimGrad.addColorStop(0,'#ff9457');rimGrad.addColorStop(.5,'#f4492d');rimGrad.addColorStop(1,'#a82414');
  rr(c,hx-54,hy-5,122,11,4,rimGrad,streak>=2?'#fff08a':'#ffcf88',2);

  // Glowing SWISH! / ON FIRE! arcade callout banner
  if(callout.t>0){
   const p=1-callout.t/callout.dur;
   const alpha=p<.15?p/.15:p>.75?(1-p)/.25:1;
   const pop=p<.18?.78+.32*Math.sin(p/.18*pi*.7):1;
   c.save();c.translate(480,108-p*14);c.scale(pop,pop);c.globalAlpha=clamp(alpha,0,1);
   rr(c,-168,-34,336,66,16,'#140d2ee8',callout.col,2.8);
   txt(c,callout.text,0,-9,27,callout.col,'center',900);
   txt(c,callout.sub,0,17,13,'#fff8e8','center',700);
   c.restore()
  }

  badge(rush?'RUSH  '+clock.toFixed(1)+'s':'SHOT  '+Math.min(10,shot+(state==='aim'?1:0))+' / 10',19,154,rush&&clock<8?'#ffa883':money?'#ffe566':'#fff');
  if(tour)badge(earned+' / 20 STARS'+(caught&&!sunk&&state==='fly'?'   +'+caught+' pending':''),344,272,'#ffe588',peakY<75?416:16);
  if(rush)badge('Streak baskets add 1.5s',331,296,'#ffe588',peakY<75?416:16);
  if(!tour&&!rush&&money&&state==='aim')badge('★ MONEY BALL RACK ★',355,250,'#ffe566',peakY<75?416:16);
  badge(streak>=2?'🔥 ON FIRE  ·  ×'+streak:hits+'  MADE    ·    ×'+streak+'  STREAK',690,252,streak>=2?'#ffaa44':'#ffd69c');
  if(state==='aim'){
   const hint=tour?'Two stars +250   ·   Bank +400   ·   Gold glass +175':amplitude?'Mint line leads the rim   ·   Gold glass +175':'Drag the peak   ·   Bank off gold for +175';
   badge(hint,243,474,'#ffebc2',485)
  }
  if(state==='aim'&&peakX>333){
   rr(c,24,84,198,66,15,'#171443cd','#78e4df99');
   T('REBOUND',123,104,17,'#83ffe9');
   T('Tap or Space in ring',123,128,17)
  }
  if(state==='bounce'){
   rr(c,244,477,472,50,15,'#101737ed','#75ffe8',2);
   T(timing?timing+'  ·  Missed tip':Math.abs(windowCenter-bounceTime)<=windowWidth?'TAP NOW!':'Tap or press Space in the ring',480,503,24,timing?'#ffa68b':'#87ffdf')
  }
  if(state==='wait'&&callout.t<=0)T(words,480,113,38,sunk?'#ffe890':'#fff')
 }
 function pointer(type,a,b){
  if(state==='bounce'&&type==='down'&&!timing){tip();return}
  if(state!=='aim')return;
  if(type==='down')drag=true;
  if(!drag)return;
  peakX=clamp(a,233,640);peakY=clamp(b,39,316);
  if(type==='up')launch()
 }
 return {update,draw,key(k){if(action(k))launch()},pointer,cancel(){drag=false}}
}

// === spPutt ===
function spPutt(g){
 const {c,R,D,L,P,G,T,badge,ax,ay,action,award,power,at}=spTools(g);
 const tour=g.mode===1;
 const names=tour?['First flight','Crosswind','Return ticket','Switchback','The narrows','Double helix']:
  ['The lawn','Dogleg','Blue lagoon','Sand bridge','Island bend','Slalom'];
 const pars=[3,3,4,4,4,4];
 const portals=[
  [[118,307],[821,188],[[454,70,52,400]],[],[[724,344,99,56]],[[[344,307],[602,188]]]],
  [[115,387],[831,153],[[230,70,34,128],[460,70,41,400],[672,318,36,152]],[[343,360,72,57]],[[569,169,48,69]],[[[336,152],[610,388]]]],
  [[132,169],[590,352],[[448,70,48,400],[678,70,43,211]],[[283,320,96,62]],[[814,149,63,43]],[[[359,169],[806,352]]]],
  [[116,188],[831,192],[[334,70,33,400],[606,70,33,400],[432,70,34,170]],[[768,359,84,52]],[[486,374,79,41]],[[[253,188],[420,306]],[[552,260],[690,192]]]],
  [[136,386],[797,360],[[323,70,34,400],[436,70,39,204],[597,70,37,400],[700,255,74,33]],[[202,246,74,38],[838,212,55,48]],[[504,374,55,40]],[[[256,136],[405,340]],[[538,144],[704,162]]]],
  [[109,155],[868,396],[[209,70,32,180],[345,70,31,400],[454,262,59,208],[593,70,31,400],[732,70,39,222]],[[146,359,64,64],[843,218,48,75]],[[486,136,62,31],[698,392,48,39]],[[[282,377],[423,185]],[[547,389],[676,155]]]]
 ];
 const courses=[
  [[124,312],[744,196],[],[],[[479,378,100,42]]],
  [[117,143],[820,374],[[460,71,42,264]],[],[[280,249,75,56]]],
  [[110,380],[826,155],[[377,340,35,130],[600,71,35,133]],[[461,207,83,68]],[]],
  [[115,213],[815,188],[[290,178,44,292],[621,180,44,290]],[],[[468,135,69,48]]],
  [[124,401],[810,394],[[237,70,43,245],[674,147,40,323]],[[488,375,104,50]],[[477,171,68,36]]],
  [[120,273],[828,274],[[252,181,37,289],[456,70,37,252],[659,181,37,289]],[[369,173,45,53],[567,346,42,53]],[]]
 ];

 const greens=tour?portals:courses,r=11,drag=306,colors=['#71f7ff','#ff99ed'];
 let hole=0,strokes=0,total=0,cleared=0,ball,tx,ty,water,sand,blocks,rings,angle,length,time=0,wait=0,label='',subLabel='',bannerCol='#ffe091',last,aim=false,rolling=false,complete=false,turn=0,trail=[];
 let sinkAnim=null,swingAnim=null,rollPhase=0;
 // Gold can be collected only on the ground. Each gem also buys a second chip.
 const gems=tour?[[716,256],[748,224],[776,316],[501,237],[510,296],[810,367]]:
  [[362,369],[379,381],[541,307],[488,278],[569,247],[389,379]];
 const high=([a,b,w,h])=>h>=399;
 let chip=false,stock=1,gold=false,banked=0,gx,gy,impact=0;
 function switchClub(){
  if(wait||rolling||!stock)return;
  aim=false;chip=!chip;g.fx('click');g.note?.(chip?74:64,.1,'triangle',.18)
 }
 function reset(){
  [gx,gy]=gems[hole];chip=gold=false;stock=1;impact=0;turn=0;sinkAnim=null;swingAnim=null;rollPhase=0;
  let start,target;[start,target,blocks,water,sand,rings=[]]=greens[hole];
  ball={x:start[0],y:start[1],lock:null};[tx,ty]=target;strokes=0;complete=false;trail=[];
  const [a,b]=tour?rings[0][0]:target;
  angle=Math.atan2(b-ball.y,a-ball.x);length=380
 }
 reset();
 function launch(){
  // Discretize the carry so landing always occurs on a simulation tick.
  // The remaining 26% is runout on dry grass.
  const distance=chip?Math.min(length,540):length;
  const ticks=chip?Math.ceil(120*Math.sqrt(distance)/25):0;
  const v=chip?.74*distance*120/ticks:Math.sqrt(2*distance*drag);
  return {x:ball.x,y:ball.y,lock:ball.lock,hot:false,vx:v*Math.cos(angle),vy:v*Math.sin(angle),
   ticks,flight:ticks,z:0,crossed:false,collected:gold,runout:Math.sqrt(2*.26*distance*drag)}
 }
 function shoot(){
  if(wait||rolling)return;
  const wasChip=chip;
  swingAnim={x:ball.x,y:ball.y,ang:angle,power:length/(wasChip?540:860),chip:wasChip,t:0,dur:.19};
  last=ball;ball=launch();strokes++;trail=[];
  if(chip)stock--;
  chip=false;impact=0;
  g.fx('hit');g.note?.(wasChip?58:52,.11,'triangle',.24);rolling=true;aim=false
 }
 function stop(message,done=false,sub='',col='#ffe091'){
  aim=rolling=false;complete=done||strokes>=7;
  wait=complete?1.45:message?.78:.08;label=message||'';subLabel=sub;bannerCol=col;
  if(complete&&!done){label='STROKE LIMIT';subLabel='Next hole ahead';bannerCol='#ff9b85'}
  angle=Math.atan2(ty-ball.y,tx-ball.x);length=clamp(Math.hypot(tx-ball.x,ty-ball.y)*.96,24,815)
 }
 function roll(p,dt,live){
  let {x,y,vx,vy}=p;
  const inside=([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1;
  x+=vx*dt;y+=vy*dt;p.bank=false;p.warp=false;p.land=false;
  if(p.flight){
   p.flight--;
   p.z=1800*p.flight*(p.ticks-p.flight)/(120*120);
   if(!p.flight){
    p.land=true;
    const scale=p.runout/Math.hypot(vx,vy);
    vx*=scale;vy*=scale;
    if(live){impact=.32;g.fx('hit');g.note?.(48,.1,'sine',.2);g.burst(x,y,'#cfff99',8)}
   }
  }
  if((x<51&&vx<0)||(x>909&&vx>0)){x=clamp(x,51,909);vx*=-.81;p.bank=true}
  if((y<81&&vy<0)||(y>459&&vy>0)){y=clamp(y,81,459);vy*=-.81;p.bank=true}
  for(const wall of blocks){
   const [a,b,w,h]=wall;
   let dx=x-clamp(x,a,a+w),dy=y-clamp(y,b,b+h),d=Math.hypot(dx,dy);
   if(d>=r)continue;
   if(!high(wall)&&p.z>13){p.crossed=true;continue}
   if(!d)return 'roof';
   dx/=d;dy/=d;const hit=vx*dx+vy*dy;
   x+=dx*(r-d);y+=dy*(r-d);
   if(hit<0){vx-=dx*hit*1.81;vy-=dy*hit*1.81;p.bank=true}
  }
  if(live&&p.bank){g.fx('hit');g.note?.(55,.07,'triangle',.16)}
  if(p.lock&&Math.hypot(x-p.lock[0],y-p.lock[1])>24)p.lock=null;
  if(!p.flight&&!p.lock)for(let i=0;i<rings.length;i++){
   const port=rings[i].findIndex(([u,v])=>Math.hypot(x-u,y-v)<22);
   if(port<0)continue;
   p.lock=rings[i][1-port];p.warp=colors[i];
   if(live){g.burst(x,y,p.warp,12);g.burst(...p.lock,p.warp,12);g.ring?.(...p.lock,p.warp,54);g.fx('hit');g.note?.(76,.16,'sine',.24)}
   [x,y]=p.lock;break
  }
  p.x=x;p.y=y;
  if(p.flight){
   if(water.some(inside))p.crossed=true;
   p.vx=vx;p.vy=vy;return
  }
  if(water.some(inside))return 'water';
  if(!p.collected&&Math.hypot(x-gx,y-gy)<26){
   p.collected=true;
   if(live){g.burst(gx,gy,'#ffdb57',15);g.ring?.(gx,gy,'#ffdb57',58);g.fx('score');g.note?.(81,.2,'triangle',.28)}
  }
  const v=Math.hypot(vx,vy);
  if(Math.hypot(x-tx,y-ty)<16){
   if(v<290)return 'cup';
   if(live&&!p.hot)g.popup(tx,ty-65,'Too fast','#ffb76f');
   p.hot=true
  }
  const speed=v-drag*(sand.some(inside)?4:1)*dt;
  if(speed<=0)return 'rest';
  p.vx=vx*speed/v;p.vy=vy*speed/v
 }
 function update(dt){
  time+=dt;impact=Math.max(0,impact-dt);
  if(swingAnim){swingAnim.t+=dt;if(swingAnim.t>=swingAnim.dur)swingAnim=null}
  if(sinkAnim){sinkAnim.t=Math.min(sinkAnim.dur,sinkAnim.t+dt)}
  if(wait>0){
   wait=Math.max(0,wait-dt);
   if(!wait&&complete){
    if(hole===greens.length-1){g.over('Round complete',cleared+' / '+greens.length+' holes sunk · '+banked+' gems');return}
    hole++;reset()
   }
   return
  }
  if(!rolling){
   const dir=ax();turn=dir?turn+dt:0;
   angle+=dir*dt*(turn<.18?.36:1.55);length=clamp(length-ay()*dt*364,9,860);return
  }
  const event=roll(ball,dt,true),{x,y}=ball;
  rollPhase+=Math.hypot(ball.vx||0,ball.vy||0)*dt*.09;
  if(ball.warp)trail=[];
  trail.push([x,y-ball.z*.62]);if(trail.length>18)trail.shift();
  if(event==='roof'){
   g.burst(x,y,'#ffd696',11);g.fx('hit');ball=last;stop('LANDED ON WOOD',false,'Retry from previous lie','#ffbc85');return
  }
  if(event&&event!=='water'&&!gold&&ball.collected){
   gold=true;stock++;
   if(event!=='cup')g.popup(x,y-35,'+1 chip','#ffea76')
  }
  if(event==='water'){
   g.burst(x,y,'#7ddaff',20);g.ring?.(x,y,'#7ddaff',68);g.fx('boom');ball=last;stop('WATER HAZARD!',false,'Penalty · Ball replaced','#7ddaff');return
  }
  if(event==='cup'){
   const entryAng=Math.atan2(y-ty,x-tx),entryDist=Math.max(6,Math.hypot(x-tx,y-ty));
   const spinDir=((x-tx)*(ball.vy||1)-(y-ty)*(ball.vx||0))>=0?1:-1;
   sinkAnim={t:0,dur:.46,ang:entryAng,dist:entryDist,dir:spinDir};
   ball.x=tx;ball.y=ty;const prize=100*(8-strokes)+(strokes===1?300:0)+(gold?350:0);total+=prize;cleared++;
   if(gold){g.medal(0);if(++banked===4)g.medal(2)}
   if(ball.crossed)g.medal(1);
   g.score(total);award(tx,ty-18,'+'+prize);
   const par=pars[hole];
   const call=strokes===1?'HOLE IN ONE!':strokes<=par-2?'EAGLE!':strokes===par-1?'BIRDIE!':strokes===par?'PAR!':strokes===par+1?'BOGEY':'IN THE CUP!';
   const col=strokes===1?'#ffe55c':strokes<=par-2?'#7effd4':strokes===par-1?'#8cff8e':strokes===par?'#d8ffbe':'#ffd59e';
   const tags=[ball.crossed?'CHIP-IN':'',gold?'GEM +350':'','+'+prize+' PTS'].filter(Boolean).join('  ·  ');
   g.ring?.(tx,ty,col,strokes===1?130:86);
   if(strokes<=par-1){
    g.flash?.(col,.18);
    g.chord?.(strokes===1?[64,68,71,76,79]:[64,67,71,76],.45,'triangle',.32)
   }else g.chord?.([60,64,67],.32,'triangle',.24);
   stop(call,true,tags,col);return
  }
  if(event)stop('')
 }
 function guide(){
  const p=launch();
  let gap=0,tint='#fffdd7',event,dotIdx=0;
  for(let n=0;n<320;n++){
   const a=p.x,b=p.y;
   event=roll(p,1/120,false);
   if(p.land){
    D(p.x,p.y,15,'#ffe08936',15,'#ffe089',2.8);
    L('#ffe089',2,p.x-9,p.y,p.x+9,p.y);L('#ffe089',2,p.x,p.y-9,p.x,p.y+9)
   }
   if(event)break;
   if(p.warp){gap=0;tint=p.warp;continue}
   gap+=Math.hypot(p.x-a,p.y-b);
   if(p.bank||gap>=15){
    gap=0;dotIdx++;
    if(p.flight){
     D(p.x,p.y,3,'#0e2e2cb8');
     D(p.x,p.y-.62*p.z,4.2,'#ffe284',4.2,'#58371a',1);continue
    }
    if(p.bank){
     // Crisp bounce-predicted diamond reflection marker
     at(p.x,p.y,Math.PI/4,()=>{
      rr(c,-5.5,-5.5,11,11,2,'#ffdf68','#261808',1.5)
     });
     D(p.x,p.y,10,null,10,'#ffdf6888',1.6)
    }else{
     const pulse=.85+.25*Math.sin(time*7-dotIdx*.55);
     D(p.x,p.y,3.4*pulse,tint,3.4*pulse,'#07251e99',1.1)
    }
   }
  }
  const {x,y}=p;
  if(event==='cup'){
   D(tx,ty,23+Math.sin(time*8)*2,null,23+Math.sin(time*8)*2,'#bcff75',4);
   D(tx,ty,18,'#bcff7522')
  }else if(event==='water'||event==='roof'){
   L('#ff9274',5,x-9,y-9,x+9,y+9);L('#ff9274',5,x-9,y+9,x+9,y-9)
  }else D(x,y,11,'#fffbce24',11,tint,2.5);
  if(!gold&&p.collected&&event!=='water'&&event!=='roof')D(gx,gy,24,null,24,'#c5ff85',3);
  if(p.hot&&event!=='cup')D(tx,ty,22+Math.sin(time*7)*2,null,22,'#ff9849',4)
 }
 function drawPutter(bx,by,ang,pull,isChip,alpha=1){
  // Crisp drag-back chrome-shafted mallet putter (or angled chipper wedge)
  c.save();c.globalAlpha=alpha;
  at(bx,by,ang,()=>{
   const back=-16-pull*58;
   // Turf cast shadow
   L('#06241a66',7,back-118,5,back-4,5);
   rr(c,back-7,-12,11,30,4,'#06241a66');
   // Rubber golf grip
   L('#18212b',8,back-122,0,back-84,0);
   L('#475c70',2,back-119,-1.5,back-87,-1.5);
   // Gleaming chrome steel shaft
   L('#8fa8bd',5,back-84,0,back-4,0);
   L('#f2fbff',2,back-84,-1,back-4,-1);
   if(isChip){
    // Lofted gold-accented pitching wedge blade
    P('#1e293b',back-10,-15,back+3,-12,back+5,14,back-8,16);
    P('#ffd966',back-7,-12,back+1,-10,back+3,11,back-5,13);
    L('#fff9d6',2,back-3,-8,back-2,9)
   }else{
    // Precision milled mallet putter head with sight line
    rr(c,back-10,-15,14,30,4,'#223042','#d8e7f4',1.8);
    R(back+1,-13,3,26,'#eef6fc');
    L('#ff5c5c',2.2,back-8,0,back+2,0)
   }
  });
  c.restore()
 }
 function jewel(a,b,scale=1){
  at(a,b,0,()=>{
   c.scale(scale,scale);
   D(0,3,20,'#49302175');D(0,0,20,'#66411e',20,'#ffe98f',2);
   P('#ffb121',-15,-4,-8,-12,8,-12,15,-4,0,14);
   P('#fff7b5',-15,-4,-8,-12,0,-4);
   P('#ffea66',0,14,-7,-4,7,-4);P('#ff841d',0,14,7,-4,15,-4);
   L('#fffbd5',2,-15,-4,15,-4)
  })
 }
 function draw(){
  const {x,y}=ball;
  R(0,0,960,540,G(0,540,'#0c2a29','#051820'));
  // Outer bevelled oak rail housing with warm wood gradient & mitered highlight
  rr(c,24,54,912,432,28,'#041317aa');
  const outerWood=G(56,484,'#9e6c3f','#6b4323','#4a2c15');
  rr(c,28,58,904,424,26,outerWood,'#d7ab76',3.5);
  rr(c,34,64,892,412,20,null,'#41251288',2);
  // Rich manicured striped green mini-golf turf
  rr(c,40,70,880,400,15,G(70,470,'#17794e','#229961','#156a46'),'#0e4a31',3);
  c.save();c.beginPath();c.roundRect(41,71,878,398,14);c.clip();
  for(let j=0;j<16;j++)R(40+j*56,70,28,400,'#46e0881f');
  for(let j=0;j<9;j++)R(40,70+j*46,880,23,'#c0ffda0d');
  // Subtle fairway inner edge shadow from the wooden rails
  rr(c,41,71,878,398,14,null,'#082f1f88',8);
  c.restore();
  rr(c,40,70,880,400,15,null,'#4fe09666',2);
  // Brass rail bolts along top & bottom mahogany rails
  for(let j=0;j<9;j++)for(const b of [64,476]){
   D(80+100*j,b,3.8,'#4d2f16');D(80+100*j-.6,b-.6,2.8,'#f8d394')
  }
  for(const [a,b,w,h] of sand){
   D(a,b+2,w+2,'#0c402c55',h+2);
   D(a,b,w,G(b-h,b+h,'#f7de9d','#e5bc71'),h,'#b8884d',4);
   D(a,b,w-4,null,h-4,'#fff4cf55',1.5);
   for(let k=0;k<34;k++)D(a+Math.cos(k*17)*w*.78*Math.sin(k),b+Math.sin(k*17)*h*.82,1.7,'#ad7f4766')
  }
  for(const [a,b,w,h] of water){
   D(a,b+2,w+3,'#0a362955',h+3);
   D(a,b,w,G(b-h,b+h,'#1d7aa8','#0d4a75'),h,'#72f0dc',4);
   D(a,b,w-5,null,h-5,'#a6fbff44',1.8);
   for(let j=0;j<7;j++){
    const px=a+.4*w*Math.sin(time+j*1.3),py=b+h*(j-3)*.22;
    L('#86f3ff99',2.2,px-14,py,px+13,py)
   }
  }
  for(const [a,b,w,h] of blocks){
   rr(c,a+6,b+6,w,h,7,'#092d2099');
   if(high([a,b,w,h])){
    // Tall stone masonry wall (blocks chips)
    rr(c,a,b,w,h,6,'#27384a','#a4c2d6',2.8);
    for(let j=b+6;j<b+h-18;j+=26){
     rr(c,a+4,j,w-8,22,3,G(j,j+22,'#536f88','#384d62'));
     R(a+6,j+1,w-12,3,'#8bb0c7')
    }
   }else{
    // 3D bevelled wooden bumper block
    rr(c,a,b,w,h,7,G(b,b+h,'#a36b41','#744525'),'#4a2913',2.2);
    // Bright top & left chamfer bevel
    L('#e8b87d',3,a+4,b+2.5,a+w-4,b+2.5);
    L('#d49d62',2.5,a+2.5,b+4,a+2.5,b+h-4);
    // Shaded bottom & right chamfer bevel
    L('#3f2210',3,a+4,b+h-2.5,a+w-4,b+h-2.5);
    L('#4d2a15',2.5,a+w-2.5,b+4,a+w-2.5,b+h-4);
    // Subtle wood grain lines
    c.save();c.beginPath();c.roundRect(a+5,b+5,w-10,h-10,3);c.clip();
    for(let gy=b+10;gy<b+h-6;gy+=14)L('#5a321844',1.2,a+6,gy,a+w-6,gy+2);
    c.restore()
   }
  }

  rings.forEach((pair,i)=>pair.forEach(([u,v])=>{
   const col=colors[i];
   D(u,v,31,'#102a3988');D(u,v,24,'#101e36',24,col,4);
   D(u,v,16,null,16,col+'7a',2);
   at(u,v,time*1.9,()=>{
    for(let j=0;j<3+i;j++){
     c.rotate(2*Math.PI/(3+i));
     P(col,5,-19,1,-8,-5,-18);D(0,-30,3,col)
    }
   })
  }));
  if(!gold&&!(rolling&&ball.collected)){
   jewel(gx,gy,1+.045*Math.sin(time*4));
   const glint=4+3*Math.sin(time*5);
   L('#fffeda',2,gx+13-glint,gy-14,gx+13+glint,gy-14);
   L('#fffeda',2,gx+13,gy-14-glint,gx+13,gy-14+glint)
  }
  // Hole cup with white plastic liner & deep dark shaft + fluttering flagstick
  D(tx,ty,19,'#0a362555',18);
  D(tx,ty,17.5,'#04151a',17,'#eef8e6',2.4);
  D(tx,ty+3,12,'#02090c',11);
  if(!sinkAnim){
   L('#092b2266',4,tx+3,ty,tx+12,ty-56);
   L('#fffdea',4,tx,ty,tx,ty-65);
   D(tx,ty-66,3.5,'#ffdf68');
   const wave=Math.sin(time*4.5)*4;
   P('#ff3b52',tx,ty-66,tx+46,ty-54+wave,tx,ty-41);
   T(String(hole+1),tx+13,ty-53+wave*.3,11,'#fff')
  }
  if(!wait&&!rolling){
   guide();
   drawPutter(x,y,angle,length/(chip?540:860),chip,1)
  }else if(swingAnim){
   const st=swingAnim.t/swingAnim.dur;
   const swingPull=swingAnim.power*(1-st*1.45);
   drawPutter(swingAnim.x,swingAnim.y,swingAnim.ang,swingPull,swingAnim.chip,1-st)
  }
  if(rolling)trail.forEach(([a,b],i)=>D(a,b,1+i*.46,'#edfff941'));
  // Hole cup sink spiral animation!
  if(sinkAnim&&sinkAnim.t<sinkAnim.dur){
   const u=sinkAnim.t/sinkAnim.dur;
   const rad=sinkAnim.dist*(1-u)*(1-u*.3);
   const ang=sinkAnim.ang+sinkAnim.dir*u*Math.PI*2.9;
   const sx=tx+Math.cos(ang)*rad,sy=ty+Math.sin(ang)*rad;
   const sr=Math.max(1.5,r*(1-u*.78));
   D(sx,sy+1,sr,'#00000088');
   D(sx,sy,sr,G(sy-sr,sy+sr,'#ffffff','#dce9f2','#93aec2'));
  }else if(!complete||x!==tx||y!==ty){
   const z=rolling?ball.z:0,by=y-z*.62;
   if(impact&&rolling){const size=12+(.32-impact)*69;D(x,y,size,null,size*.64,'#eeffab8a',2)}
   // Realistic rolling ball shadow separating smoothly on chip loft
   const shR=Math.max(5,r*(1-z*.0045)),shAlpha=clamp(.52-z*.004,.16,.52);
   c.save();c.globalAlpha=shAlpha;
   D(x+3+z*.26,y+4+z*.2,shR,'#082419',shR*(z?.68:.88));
   c.restore();
   const br=r+.026*z;
   const bGrad=c.createRadialGradient(x-3.5,by-4,1.5,x,by,br);
   bGrad.addColorStop(0,'#ffffff');bGrad.addColorStop(.68,'#eef5fa');bGrad.addColorStop(1,'#9ab4c7');
   D(x,by,br,bGrad,br,'#426173',1);
   // Subtle dimples rotating as the golf ball rolls
   for(let d=0;d<3;d++){
    const da=rollPhase+d*2.1;
    const dx=Math.cos(da)*br*.48,dy=Math.sin(da)*br*.45;
    D(x+dx,by+dy,1.4,'#8aa5b888')
   }
  }
  badge('HOLE  '+(hole+1)+' / '+greens.length+'  ·  PAR '+pars[hole],19,212);
  badge('STROKES  '+strokes+' / 7',754,187);
  T(names[hole],480,32,22,'#c1ffda');
  const loft=rolling?ball.ticks>0:chip;
  power(loft?'CHIP':'PUTT',373,489,length/(loft?540:860),loft?'#ffdb68':'#88ffae');
  jewel(227,508,.71);
  T(banked+(gold&&!complete?' + 1':' / 6'),282,509,18,gold?'#ffdb68':'#fff');
  rr(c,709,486,228,48,15,chip?'#ffe284':'#102e35',stock?'#ffe284':'#56706c',2);
  T(stock?(chip?'C   Switch to putt':'C   Chip  × '+stock):'Chip used',823,510,20,chip?'#372413':stock?'#ffe284':'#9cafae');
  T('SUNK   '+cleared+' / '+greens.length,116,509,17,'#9ef6ca');
  // Crisp sports broadcast banner on HOLE IN ONE! / EAGLE! / BIRDIE! / PAR!
  if(wait&&label){
   const pop=Math.min(1,(complete?1.45-wait:.78-wait)/.16);
   c.save();c.translate(480,256);c.scale(.86+.14*pop,.86+.14*pop);
   rr(c,-210,-48,420,96,18,'#061a1fee',bannerCol,3);
   rr(c,-198,-38,396,8,4,bannerCol+'33');
   txt(c,label,0,-8,34,bannerCol,'center',900);
   if(subLabel)txt(c,subLabel,0,26,15,'#e5fff0','center',700);
   c.restore()
  }
 }
 return {draw,update,key(k){if(k==='KeyC')switchClub();else if(action(k))shoot()},cancel(){aim=false},pointer(type,a,b){
  if(wait||rolling)return;
  if(type==='down'&&b>=482&&a>=700){switchClub();return}
  if(type==='down')aim=true;
  if(!aim)return;
  const dx=a-ball.x,dy=b-ball.y;
  angle=Math.atan2(dy,dx);length=clamp(Math.hypot(dx,dy),9,860);
  if(type==='up'){aim=false;if(Math.hypot(dx,dy)>=9)shoot()}
 }}
}

// === spPool ===
function spPool(g){
 const {c,R,D,L,P,G,T,at,badge,ax,ay,action,award,power,pi}=spTools(g);
 const r=15,holes=[[70,80],[480,80],[890,80],[70,460],[480,460],[890,460]];
 const colors=['#f7f5ed','#f2be26','#1f5fd6','#d92738','#7830c9','#f26d21','#1d9152'];
 const balls=colors.map((col,i)=>({col,i,x:249,y:270,vx:0,vy:0,out:false,rx:0,ry:0}));
 let i=1;
 for(let row=0;row<3;row++)for(let j=0;j<=row;j++)Object.assign(balls[i++],{x:(g.mode===1?618:576)+27*row,y:270+31*(j-row*.5)});
 const cue=balls[0];
 let shots=12,angle=0,strength=.86,move=false,held=false,total=0,combo=0,sunk=0,foul=false,delay=0;
 const two=g.mode===1,team=['#67ecff','#ff9e93'],pockets=[[],[]];
 let player=0,black=false,potted=[],notice='';
 const loop=[2,5,4,3,0,1],gold='#ffda69',mint='#79ffdf';
 let turn=0,kick=false,banks=0,jackpot=false,skills=0,spin=0;
 let tip=0,visualTip=0,run=0,guide=null;
 let sinking=[],cueStrike=null;
 const lilac='#e3b3ff',tips=['DRAW','STUN','FOLLOW'];
 function choose(t){
  if(move||delay)return;
  tip=t;guide=null;g.fx('hit');g.note?.(64+t*5,.09,'sine',.18)
 }
 // Spin remaining at impact creates sliding friction until rolling resumes.
 function strike(q){
  q.vx=Math.cos(angle)*strength*1150;q.vy=Math.sin(angle)*strength*1150;
  q.hit=false;q.grip=tip;q.rollX=q.rollY=q.slide=0
 }
 const prize=()=>loop[turn%6];
 function reward(){
  const bonus=foul?0:banks*80+(kick&&combo?60:0)+(jackpot?100:0);
  notice=foul?'Scratch · No skill bonus':combo?combo+(combo===1?' ball':' balls')+' sunk':'Miss';
  if(bonus){
   skills++;total+=bonus;g.score(total);
   if(jackpot)shots++;
   notice=[banks>1?banks+' banks':banks?'Bank':'',kick?'Kick':'',jackpot?'Gold':''].filter(Boolean).join(' + ')+'  +'+bonus+(jackpot?'   ·   +1 shot':'');
   g.fx('clear');g.chord?.([64,68,71,76],.34,'triangle',.28)
  }
 }
 // Assign the entire shot at rest. A late cue scratch transfers every color to the rival.
 function settle(){
  const recipient=foul?1-player:player;
  pockets[recipient].push(...potted);
  const n=potted.length;
  notice=foul?(n?'Scratch · P'+(recipient+1)+' gets '+n:'Scratch · Pass cue'):
   n?'P'+(player+1)+' pockets '+n:'Miss · Pass cue';
  g.score(Math.max(pockets[0].length,pockets[1].length));
  if(foul||!n)player=1-player
 }
 function finishTurn(){
  if(sunk<(black?7:6))return false;
  const a=pockets[0].length,b=pockets[1].length;
  if(a===b){
   black=true;
   balls.push({col:'#141923',i:8,x:660,y:270,vx:0,vy:0,out:false,rx:0,ry:0});
   Object.assign(cue,{x:249,y:270,vx:0,vy:0,out:false,rx:0,ry:0});foul=false;
   g.fx('clear');g.chord?.([57,60,64,69],.4,'triangle',.28);return false
  }
  g.over('Player '+(a>b?1:2)+' wins!',(black?'Black ball · ':'')+a+' – '+b+' pocketed');return true
 }
 function shoot(){
  if(move||delay)return;
  if(!two)shots--;
  kick=jackpot=false;banks=0;
  for(const b of balls)b.rail=false;
  potted=[];combo=0;move=true;held=false;foul=false;
  cueStrike={x:cue.x,y:cue.y,angle,strength,t:0,dur:.19};
  guide=null;strike(cue);
  g.fx('shoot');g.note?.(45+strength*10,.09,'triangle',.26);
  // Blue billiard chalk puff at tip contact
  g.burst(cue.x-Math.cos(angle)*r,cue.y-Math.sin(angle)*r,'#66c8f5',6)
 }
 function replaceCue(){
  for(let dx=0;dx<17;dx++)for(let dy=0;dy<9;dy++){
   cue.x=249+dx*33;cue.y=270+(dy%2?-1:1)*Math.ceil(dy/2)*33;
   if(balls.every(b=>b===cue||b.out||Math.hypot(b.x-cue.x,b.y-cue.y)>2*r+1)){cue.out=false;cue.rx=cue.ry=0;return}
  }
 }
 function update(dt){
  spin+=dt*2.2;
  visualTip+=(tip-visualTip)*Math.min(1,dt*15);
  if(cueStrike){cueStrike.t+=dt;if(cueStrike.t>=cueStrike.dur)cueStrike=null}
  for(let k=sinking.length-1;k>=0;k--){
   sinking[k].t+=dt;
   if(sinking[k].t>=sinking[k].dur)sinking.splice(k,1)
  }
  if(delay){
   delay=Math.max(0,delay-dt);
   if(!delay){
    if(two&&finishTurn())return;
    if(!two&&(sunk===6||shots<=0)){
     if(sunk===6){total+=shots*50;g.score(total)}
     g.over(sunk===6?'Table cleared':'Out of shots',sunk+(sunk===1?' ball':' balls')+' pocketed · '+shots+(shots===1?' shot':' shots')+' left · '+skills+' skill shots');return
    }
    if(foul)replaceCue();
    const target=balls.find(b=>b!==cue&&!b.out);
    angle=Math.atan2(target.y-cue.y,target.x-cue.x);
    strength=.71;foul=false;tip=0;if(!two)turn++
   }
   return
  }
  if(!move){
   angle+=dt*ax()*((g.down('ShiftLeft')||g.down('ShiftRight'))?.22:1.48);
   strength=clamp(strength-ay()*dt*.53,.09,1);return
  }
  // Small steps keep glancing cuts close to the projected contact point.
  for(let step=0;step<6;step++)advance(dt/6);
  if((cue.out||!cue.slide)&&balls.every(b=>b.out||(!b.vx&&!b.vy))){
   move=false;
   if(!two){
    run=combo&&!foul?run+1:0;
    if(combo&&!foul&&tip)g.medal(0);
    if(!foul&&banks)g.medal(1);
    if(run>=3)g.medal(2)
   }
   if(two)settle();else reward();
   delay=two?1.04:combo?1.2:.65
  }
 }
 function advance(dt,list=balls,preview=null){
  const q=list[0];
  if(q.slide>0&&!q.out){
   const t=Math.min(dt,q.slide);
   q.vx+=q.rollX*t;q.vy+=q.rollY*t;q.slide-=t
  }
  for(const b of list){
   if(b.out||(!b.vx&&!b.vy))continue;
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(!preview){b.rx=(b.rx||0)+b.vx*dt*.065;b.ry=(b.ry||0)+b.vy*dt*.065}
   const hole=holes.findIndex(([x,y])=>(x-b.x)**2+(y-b.y)**2<784);
   if(hole>=0){
    const prevVx=b.vx,prevVy=b.vy;
    b.out=true;b.vx=b.vy=0;
    if(preview){b.hole=hole;continue}
    const [hx,hy]=holes[hole];
    const ang0=Math.atan2(b.y-hy,b.x-hx),dist0=Math.min(20,Math.hypot(b.x-hx,b.y-hy));
    const swirlDir=((b.x-hx)*prevVy-(b.y-hy)*prevVx)>=0?1:-1;
    sinking.push({col:b.col,i:b.i,hx,hy,ang:ang0,dist:Math.max(8,dist0),dir:swirlDir,t:0,dur:.42});
    if(b===cue){
     foul=true;g.fx('boom');g.note?.(40,.22,'sawtooth',.2);g.ring?.(hx,hy,'#ff847a',65);g.popup(b.x,b.y,'Scratch','#ffb6a0');g.burst(b.x,b.y,'#fff')
    }else{
     sunk++;combo++;
     g.note?.(64+combo*3,.2,'triangle',.28);
     if(two){
      potted.push(b);g.fx('score');g.burst(b.x,b.y,b.col,14);g.ring?.(hx,hy,b.col,64)
     }else{
      if(b.rail)banks++;
      const hit=hole===prize();if(hit)jackpot=true;
      total+=100*combo;g.score(total);
      g.ring?.(hx,hy,hit?gold:mint,hit?84:60);
      if(hit)g.flash?.('#ffda69',.14);
      award(b.x,b.y,(hit?'Gold!  ':b.rail?'Bank!  ':kick?'Kick!  ':'')+'+'+100*combo,hit?gold:mint)
     }
    }
    continue
   }
   const speed=Math.hypot(b.vx,b.vy);
   if(speed>2){
    const scale=Math.max(0,1-214*dt/speed);
    b.vx*=scale;b.vy*=scale
   }else b.vx=b.vy=0;
   if((b.x<85||b.x>875||b.y<95||b.y>445)&&speed>2){
    if(b===q){
     if(!preview&&!q.hit)kick=true;
     q.grip*=.45;q.slide=0
    }
    else b.rail=true
   }
   if(b.x<85||b.x>875){
    b.x=clamp(b.x,85,875);b.vx=Math.abs(b.vx)*(b.x===85?.83:-.83);
    if(!preview&&speed>48){g.fx('hit');g.note?.(46,.06,'sine',Math.min(.22,speed/2200))}
   }
   if(b.y<95||b.y>445){
    b.y=clamp(b.y,95,445);b.vy=Math.abs(b.vy)*(b.y===95?.83:-.83);
    if(!preview&&speed>48){g.fx('hit');g.note?.(46,.06,'sine',Math.min(.22,speed/2200))}
   }
  }
  for(let i=1;i<list.length;i++)for(let j=0;j<i;j++){
   const a=list[i],b=list[j];
   if(a.out||b.out)continue;
   const dx=b.x-a.x,dy=b.y-a.y;
   if(dx*dx+dy*dy>=4*r*r)continue;
   const d=Math.hypot(dx,dy)||.001;
   if(d>=r*2)continue;
   const nx=dx/d,ny=dy/d,overlap=(2*r-d)*.5,impulse=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.977;
   a.x-=overlap*nx;a.y-=overlap*ny;b.x+=overlap*nx;b.y+=overlap*ny;
   if(impulse>0){
    if(b===q&&!q.hit){
     q.hit=true;
     if(preview){preview.object=a;preview.impact=[q.x,q.y]}
     const extra=q.grip*impulse*.41;
     q.slide=Math.abs(extra)/2100;
     if(q.slide){
      q.rollX=-nx*extra/q.slide;q.rollY=-ny*extra/q.slide
     }
    }else if(preview&&preview.object&&(a===preview.object||b===preview.object)){
     preview.blocked=true
    }
    a.vx-=nx*impulse;a.vy-=ny*impulse;b.vx+=nx*impulse;b.vy+=ny*impulse;
    if(!preview&&impulse>52){
     g.fx('hit');
     g.note?.(78+Math.min(8,impulse/160),.05,'triangle',Math.min(.28,impulse/1800))
    }
   }
  }
 }
 // Rehearse the stroke on a private table using the exact live time step.
 // The object guide ends at the next collision. The cue keeps tracing to rest.
 function predict(){
  const copy=balls.map(b=>({...b})),q=copy[0];
  strike(q);
  const p={angle,strength,before:[q.x,q.y],after:[],path:[],q};
  for(let n=0;n<4200;n++){
   advance(1/720,copy,p);
   const a=p.object;
   if(a&&!p.after.length){
    p.before.push(...p.impact);p.after.push(...p.impact);p.path.push(a.x,a.y)
   }
   const stopped=q.out||(!q.slide&&!q.vx&&!q.vy);
   const lane=a?p.after:p.before;
   if((n%5===0||stopped)&&(lane[lane.length-2]!==q.x||lane[lane.length-1]!==q.y))lane.push(q.x,q.y);
   if(a&&!p.blocked&&(n%5===0||a.out))p.path.push(a.x,a.y);
   if(stopped&&copy.every(b=>b.out||(!b.vx&&!b.vy)))break
  }
  return p
 }
 function trace(){
  if(!guide||guide.angle!==angle||guide.strength!==strength)guide=predict();
  const {q,object:a,before,after,path,impact,blocked}=guide;
  c.save();c.lineCap='round';c.lineJoin='round';
  // Crisp ivory cue aim beam to ghost-ball contact point
  L('#00221566',5,...before);
  c.setLineDash([4,7]);L('#fffdf0dd',2.4,...before);
  if(a){
   // Crisp object-ball exit trajectory preview line
   c.setLineDash([]);L('#052a1e66',5.5,...path);
   c.setLineDash([10,5]);L(a.out?'#7effd4':'#c8fff0',3,...path);
   // Post-impact cue-ball English deflection path
   c.setLineDash([3,6]);L(q.out?'#ff7c73':lilac,2.8,...after);
   c.setLineDash([]);
   // Directional chevron on object exit vector
   if(path.length>=6){
    const idx=Math.min(path.length-2,12);
    const ex=path[idx],ey=path[idx+1],px=path[idx-2],py=path[idx-1];
    if(Math.hypot(ex-px,ey-py)>1){
     at(ex,ey,Math.atan2(ey-py,ex-px),()=>{
      P(a.out?'#7effd4':'#d4fff3',6,0,-5,-5,-5,5)
     })
    }
   }
  }
  c.restore();
  // Crisp ghost-ball contact ring + exact center impact reticle
  if(impact){
   const [ix,iy]=impact;
   D(ix,iy,r,'#ffffff1a',r,'#ffffffcc',1.8);
   c.save();c.setLineDash([3,3]);D(ix,iy,r-3,null,r-3,'#7effd499',1.1);c.restore();
   D(ix,iy,2.6,'#ffffff')
  }
  if(a&&!blocked){
   if(a.out){
    const pulse=24+Math.sin(spin*4)*2.5;
    D(...holes[a.hole],pulse,null,pulse,'#7effd4',3.5);
    D(...holes[a.hole],19,'#7effd424')
   }else D(a.x,a.y,r,'#79ffdf16',r,mint,1.5)
  }
  if(q.out){
   D(...holes[q.hole],24,'#5a0d28cc',24,'#ff7469',3.8);
   T('!',...holes[q.hole],25,'#ff9489')
  }else{
   D(q.x,q.y,r,'#dfc9ff30',r,lilac,2);
   D(q.x,q.y,3.2,lilac)
  }
 }
 function drawDiamond(x,y){
  // Mother-of-pearl diamond sight inlaid in mahogany rail
  P('#3d1c0c',x,y-4.5,x+3.5,y,x,y+4.5,x-3.5,y);
  P('#f8edd0',x,y-3.6,x+2.6,y,x,y+3.6,x-2.6,y);
  P('#ffffff',x,y-3,x+1.3,y-.5,x,y,x-1.3,y-.5)
 }
 function drawCueStick(cx,cy,ang,pull,alpha=1){
  c.save();c.globalAlpha=alpha;
  at(cx,cy,ang,()=>{
   const p=-19-pull*56;
   // Soft drop shadow on emerald baize
   L('#04201466',10,p-255,6,p+1,6);
   // Tapered two-piece maple & ebony billiard cue
   // Butt rubber bumper & ebony butt sleeve
   P('#1a1210',p-264,-5.8,p-188,-4.9,p-188,4.9,p-264,5.8);
   R(p-266,-5.4,6,10.8,'#0d0a0a');
   R(p-255,-5.3,4,10.6,'#ede3c8');
   // Textured Irish linen grip wrap
   P('#2c2422',p-188,-4.9,p-120,-4.1,p-120,4.1,p-188,4.9);
   for(let x=p-184;x<p-122;x+=6)L('#473b36',1.5,x,-4,x,4);
   // Ornate mahogany/ebony splice forearm transitioning into honey maple shaft
   P('#d6a56c',p-120,-4.1,p-10,-2.6,p-10,2.6,p-120,4.1);
   P('#f2d0a0',p-120,-3.2,p-10,-1.8,p-10,0,p-120,-.5);
   // Classic ebony splice points
   P('#26140d',p-120,-3.8,p-84,-1.4,p-120,-1);
   P('#26140d',p-120,3.8,p-84,1.4,p-120,1);
   // Ivory ferrule & chalk-blue leather tip
   rr(c,p-11,-2.7,8,5.4,1,'#f8f4e8','#c9bda0',.7);
   rr(c,p-3.5,-2.7,4.5,5.4,1.6,'#36a3d4','#1b5e80',.7);
   D(p+.5,0,1.6,'#8ee2ff')
  });
  c.restore()
 }
 function drawPoolBall(bx,by,rad,col,num,rx=0,ry=0,withShadow=true){
  if(withShadow){
   // Realistic overhead-lamp directional drop shadow + contact ambient shadow
   const sx=(bx-480)*.014,sy=(by-270)*.016;
   D(bx+sx+1.8,by+sy+3.6,rad*1.04,'#03231668',rad*.96);
   D(bx+.8,by+1.8,rad*.94,'#021a1044')
  }
  const isCue=!num,isBlack=num===8;
  // Base sphere with 3D spherical lighting
  const body=c.createRadialGradient(bx-rad*.32,by-rad*.36,rad*.08,bx,by,rad);
  if(isCue){
   body.addColorStop(0,'#ffffff');body.addColorStop(.55,'#f4f1e4');body.addColorStop(1,'#aca593')
  }else if(isBlack){
   body.addColorStop(0,'#46536b');body.addColorStop(.38,'#1c2330');body.addColorStop(1,'#06080d')
  }else{
   body.addColorStop(0,col);body.addColorStop(.72,col);body.addColorStop(1,'#091418')
  }
  D(bx,by,rad,body,rad,'#041a12aa',1.2);
  // Subtle lower emerald felt bounce light rim
  const shade=c.createRadialGradient(bx-rad*.3,by-rad*.35,rad*.1,bx,by,rad);
  shade.addColorStop(0,'#ffffff48');shade.addColorStop(.52,'#ffffff00');shade.addColorStop(.86,'#041a1255');shade.addColorStop(1,'#18664655');
  D(bx,by,rad,shade);
  // Number medallion or rolling red English spot on cue ball
  c.save();c.beginPath();c.arc(bx,by,rad-.6,0,pi*2);c.clip();
  const ox=Math.sin(rx)*rad*.26,oy=Math.sin(ry)*rad*.26;
  if(num){
   D(bx+ox*.5,by+oy*.5,rad*.54,'#faf8f0',rad*.54,'#00000022',.8);
   txt(c,String(num),bx+ox*.5,by+oy*.5+.7,Math.max(8,rad*.76),'#161b26','center',800)
  }else{
   // Subtle red pro-cup training dot showing cue ball roll
   D(bx+Math.sin(rx)*rad*.52,by+Math.cos(ry)*rad*.52,rad*.16,'#d93644cc')
  }
  // Crisp glossy overhead-lamp specular highlight
  c.fillStyle='#ffffff88';
  c.beginPath();c.ellipse(bx-rad*.32,by-rad*.38,rad*.32,rad*.18,-.55,0,pi*2);c.fill();
  D(bx-rad*.38,by-rad*.44,rad*.1,'#ffffffcc');
  c.restore()
 }
 function draw(){
  // Deep moody billiard parlor vignette with warm overhead lamp halo
  const bg=c.createRadialGradient(480,270,80,480,270,560);
  bg.addColorStop(0,'#211712');bg.addColorStop(.6,'#110c0a');bg.addColorStop(1,'#070505');
  R(0,0,960,540,bg);

  // Table cabinet floor shadow
  rr(c,30,48,900,452,38,'#00000088');
  // Luxurious lacquered mahogany outer cabinet rail
  const mahog=G(46,494,'#873b1d','#59210e','#381207','#632612');
  rr(c,34,47,892,446,35,mahog,'#c27d48',2.2);
  // Subtle mahogany wood grain strips along rails
  c.save();c.beginPath();c.roundRect(36,49,888,442,33);c.clip();
  for(let y=54;y<490;y+=16)L('#2a0d0528',2,36,y,924,y+2);
  c.restore();
  rr(c,40,53,880,434,30,null,'#f0b87833',1.5);

  // Brushed gold/brass corner castings & center pocket brass plates
  for(const [cx,cy] of [[34,47],[868,47],[34,435],[868,435]]){
   rr(c,cx,cy,58,58,24,G(cy,cy+58,'#f2ca74','#b57e2c','#6b4612'),'#ffe5a3',1.6)
  }
  for(const py of [47,463])rr(c,446,py,68,30,10,G(py,py+30,'#e8be66','#9e6b22'),'#ffe29a',1.4);

  // Bevelled tournament emerald cushion rails
  rr(c,53,63,854,414,22,G(63,477,'#0c573c','#073b28'),'#042418',2.5);
  rr(c,58,68,844,404,19,null,'#2ba37455',1.5);

  // Championship tournament emerald baize felt with overhead pool-lamp glow
  const felt=c.createRadialGradient(480,255,30,480,270,470);
  felt.addColorStop(0,'#13885c');felt.addColorStop(.58,'#0d6b47');felt.addColorStop(1,'#074730');
  rr(c,70,80,820,380,16,felt,'#05281c',3.5);
  // Subtle inner cushion shadow cast onto felt perimeter
  c.save();c.beginPath();c.roundRect(70,80,820,380,16);c.clip();
  rr(c,70,80,820,380,16,null,'#021c1288',12);
  // Subtle felt nap lighting gradient & baize markings (head string, D-arc, foot spot)
  L('#d8fff030',1.8,249,83,249,457);
  c.beginPath();c.arc(249,270,76,pi/2,pi*1.5);c.strokeStyle='#d8fff026';c.lineWidth=1.8;c.stroke();
  D(249,270,3.2,'#d8fff066');
  D(618,270,3.5,'#052e20');D(618,270,2.2,'#d8fff066');
  c.restore();

  // Inlaid mother-of-pearl diamond sights on mahogany rails
  for(const y of [57,483])for(let k=1;k<8;k++)if(k!==4)drawDiamond(70+k*102.5,y);
  for(const x of [44,916])for(let k=1;k<4;k++)drawDiamond(x,80+95*k);

  // Leather drop pockets with brass collars & glowing Gold Pocket bonus ring
  holes.forEach(([x,y],idx)=>{
   const hot=!two&&idx===prize();
   // Pocket leather trim collar
   D(x,y,31,'#2c170b',31,hot?gold:'#9e6d2c',hot?4:2.2);
   D(x,y,27,'#050a0c');
   D(x,y+4,21,'#020406');
   // Subtle inner drop-net crosshatch
   c.save();c.beginPath();c.arc(x,y,24,0,pi*2);c.clip();
   for(let k=-20;k<=20;k+=8){L('#ffffff10',1,x+k,y-24,x+k+12,y+24);L('#ffffff10',1,x+k,y+24,x+k+12,y-24)}
   c.restore();
   if(hot){
    const pulse=34+2.2*Math.sin(spin*3);
    D(x,y,pulse,null,pulse,'#ffda69b8',2.4);
    at(x,y,spin,()=>{for(let j=0;j<4;j++){D(29,0,3.4,'#fffde3');c.rotate(pi/2)}});
    T('+1',x,y+1,18,gold)
   }
  });

  // Pocket sink swirl animations
  for(const s of sinking){
   const u=s.t/s.dur;
   const rad=s.dist*(1-u)*(1-u*.25);
   const ang=s.ang+s.dir*u*pi*2.4;
   const sx=s.hx+Math.cos(ang)*rad,sy=s.hy+Math.sin(ang)*rad;
   const sr=Math.max(2,r*(1-u*.72));
   c.save();c.globalAlpha=1-u*.55;
   drawPoolBall(sx,sy,sr,s.col,s.i,u*6,u*4,false);
   c.restore()
  }

  if(!move&&!delay)trace();
  for(const b of balls){
   if(b.out)continue;
   drawPoolBall(b.x,b.y,r,b.col,b.i,b.rx,b.ry,true)
  }

  // Animated chalked wooden cue stick pullback & strike follow-through
  if(!move&&!delay){
   c.save();c.beginPath();c.rect(28,44,904,452);c.clip();
   drawCueStick(cue.x,cue.y,angle,strength,1);
   c.restore()
  }else if(cueStrike){
   const st=cueStrike.t/cueStrike.dur;
   const pull=st<.35?cueStrike.strength*(1-st/.35*1.28):-.28*(1-(st-.35)/.65);
   c.save();c.beginPath();c.rect(28,44,904,452);c.clip();
   drawCueStick(cueStrike.x,cueStrike.y,cueStrike.angle,pull,1-st*.85);
   c.restore()
  }

  if(two){
   for(let k=0;k<2;k++){
    const left=k===0?20:758;
    badge('P'+(k+1)+'   ·   '+pockets[k].length+' sunk',left,182,team[k],4);
    if(player===k&&!delay)rr(c,left+5,41,172,4,2,team[k]);
    pockets[k].forEach((b,idx)=>{
     const x=k===0?75+idx*34:885-idx*34;
     drawPoolBall(x,515,13,b.col,b.i,0,0,false)
    })
   }
   const stage=delay?notice:move?foul?'Scratch!':'Rolling…':black?'Sudden death · 8-Ball':sunk?'Aim & shoot':notice?'Open table':'Break';
   badge(delay?stage:'P'+(player+1)+'   ·   '+stage,209,315,delay?'#ffd884':team[player],4);
   power('POWER',533,5,strength,mint)
  }else{
   badge('SHOTS   '+shots,18,137,'#fff',4);badge(sunk+'  /  6  SUNK',790,152,mint,4);
   badge(delay?notice:move?foul?'Scratch':combo?'Combo  ×'+combo:'Rolling…':'Gold pocket   ·   +100 and +1 shot',264,432,foul?'#ff9980':gold,4);
   power('POWER',669,495,strength,mint);
   for(let j=1;j<=6;j++){
    const b=balls[j],x=18+j*34;
    if(b.out)drawPoolBall(x,515,12.5,b.col,j,0,0,false);
    else{
     D(x,515,12.5,'#152520',12.5,b.col,1.8);
     T(j,x,516,13,'#d5e6df')
    }
   }
  }
  // Smooth English spin selector buttons + live animated tip contact indicator
  for(let k=-1;k<=1;k++){
   const x=420+k*122,active=k===tip;
   rr(c,x,495,118,42,12,active?'#4c2369ee':'#101924ee',active?lilac:'#3a5250',active?2.2:1.2);
   // 3D mini cue-ball English target
   const bx=x+22,by=516;
   D(bx,by,13.5,G(by-13,by+13,'#ffffff','#dcd7c7'),13.5,'#574e44',1);
   L('#8b837844',1,bx-10,by,bx+10,by);L('#8b837844',1,bx,by-10,bx,by+10);
   const dotY=active?by-visualTip*7:by-k*7;
   D(bx,dotY,4.5,active?'#d92b52':'#8a52a8');
   D(bx-1,dotY-1,1.6,'#ffd6e0');
   T(tips[k+1],x+74,517,15,active?'#fff':'#b9cbcc')
  }
  // Live compact English spin indicator beside cue ball when aiming
  if(!move&&!delay&&Math.abs(visualTip)>.05){
   const ix=clamp(cue.x-Math.cos(angle)*48,96,864),iy=clamp(cue.y-Math.sin(angle)*48-34,104,436);
   D(ix,iy,13,'#081b15cc',13,lilac,1.5);
   D(ix,iy,10,'#f8f6ee');
   D(ix,iy-visualTip*5.5,3.4,'#d92b52')
  }
  if(!two)T('RUN '+run,921,516,17,mint)
 }
 return {draw,update,cancel(){held=false},key(k){if(action(k))shoot();else if(k==='KeyX')choose(tip===1?-1:tip+1)},pointer(type,x,y){
  if(move||delay)return;
  if(type==='down'&&y>=489&&x>=298&&x<664){
   held=false;choose(Math.floor((x-298)/122)-1);return
  }
  if(type==='down')held=true;
  if(!held)return;
  const dist=Math.hypot(y-cue.y,x-cue.x);
  if(dist<17){if(type==='up')held=false;return}
  angle=Math.atan2(y-cue.y,x-cue.x);
  // Keep full power accessible when aiming toward the nearest edge.
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const reach=Math.min(430,dx>0?(952-cue.x)/dx:dx<0?(8-cue.x)/dx:Infinity,
    dy>0?(532-cue.y)/dy:dy<0?(8-cue.y)/dy:Infinity);
  strength=clamp(dist/reach,.09,1);
  if(type==='up')shoot()
 }}
}

// === spBowl ===
function spBowl(g){
 const {c,R,D,L,P,T,G,at,badge,ax,ay,action,award}=spTools(g);
 const two=g.mode===1,team=['#65e9fe','#ff91b3'],books=[[],[]],totals=[0,0];
 let player=0,rolls=books[0];
 const drift=()=>Math.round(57*Math.sin((frame-1)*1.83));
 let frame=1,inFrame=[],pins=[],x=0,z=0,hook=0,vx=0,speed=0,t=0;
 let phase='line',timer=0,out=false,grab=false,origin=0,oldX=0,status='',subStatus='',score=0;
 const scale=d=>1-.00076*d;
 const sx=(a,d)=>480+a*scale(d),sy=d=>451-d*.459;
 const speeds=[505,640,760],names=['SOFT','STEADY','FAST'],choice=[1,1],ghost=[[],[]];
 let path=[],first=0,selecting=false,marksCount=0,spares=0;
 const oil=()=>[290,380,235,330,255][(frame-1)%5];
 const streak=[0,0],rawStreak=[0,0],gold='#ffdf75',rail=137;
 let boost='',bank=0,bannerT=0,bannerCol='#ffdf75';
 // Spring-loaded kickbacks redirect shallow hits along a row of pins.
 function rebound(height){
  return (571+46*clamp(Math.round((height-571)/46),0,3)-height)/150
 }
 const live=()=>Math.abs(z-oil())<=78;
 function charge(){
  if(boost||out||first||z>530)return;
  boost=live()?'Boosted':z<oil()?'Early':'Late';
  if(boost==='Boosted'){
   g.medal(0);g.fx('score');g.note?.(76,.22,'triangle',.28);
   g.burst(sx(x,z),sy(z),gold,20);g.ring?.(sx(x,z),sy(z),gold,76);g.shake(2)
  }else g.fx('click')
 }
 // Find the first contact on the predicted curve. Follow the pin, including
 // one rail bounce, only until the next pin or the back of the deck.
 function guide(){
  let a=x;
  for(let d=3;d<=711;d+=3){
   const last=a;a=x+offset(d);
   if(Math.abs(a)>158)return;
   if(d<530)continue;
   for(const p of pins){
    const u=p.x-a,v=p.z-d,r=Math.hypot(u,v);
    if(r>=39||u*(a-last)+v*3<=0)continue;
    let px=p.x,pz=p.z,dx=u*4/r,dz=v*4/r;
    const points=[sx(px,pz),sy(pz)];
    let bounced=false;
    for(let i=0;i<105;i++){
     px+=dx;pz+=dz;
     if(Math.abs(px)>=rail){
      if(bounced)break;
      px=Math.sign(px)*rail;bounced=true;
      points.push(sx(px,pz),sy(pz));dx=-Math.sign(px)*4;dz=rebound(pz)*4
     }
     if(pz>736||pz<515||pins.some(q=>q!==p&&Math.hypot(q.x-px,q.z-pz)<36))break
    }
    return {p,a,d,points:[...points,sx(px,pz),sy(pz)],bounced}
   }
  }
 }
 // The oiled approach delays the hook. The dry boards grip the ball downlane.
 function offset(d){
  const v=speeds[choice[player]];
  return (drift()+hook*.38)*(d/v)**2+hook*2.9*(Math.max(0,d-oil())/v)**2
 }
 function rack(){
  pins=[];
  for(let row=0;row<4;row++)for(let j=0;j<=row;j++)pins.push({x:(j-row*.5)*54,z:571+row*46,id:pins.length+1,vx:0,vz:0,down:false,fall:0,ang:0,spin:0,lift:0,vlift:0})
 }
 rack();
 function start(){
  if(phase!=='line')return;
  bank=0;boost='';phase='ball';path=[[x,0]];first=0;speed=speeds[choice[player]];out=false;timer=0;z=0;vx=0;grab=false;g.fx('shoot');g.note?.(45,.16,'sine',.2)
 }
 function countScore(){
  let i=0,n=0;
  for(let f=0;f<10&&i<rolls.length;f++){
   const a=rolls[i],b=rolls[i+1]||0,q=rolls[i+2]||0;
   n+=a+b+(a===10||a+b===10?q:0);i+=a===10?1:2
  }
  return n
 }
 function finishRoll(){
  const hits=pins.filter(p=>p.down).length;
  rolls.push(hits);inFrame.push(hits);
  const spare=hits===pins.length&&(inFrame.length===2&&inFrame[0]!==10||inFrame.length===3&&inFrame[0]===10&&inFrame[1]!==10),strike=hits===10&&!spare;
  ghost[player]=path;
  if(spare&&hits>=2)g.medal(1);
  streak[player]=strike&&boost==='Boosted'?streak[player]+1:0;
  rawStreak[player]=strike?rawStreak[player]+1:0;
  if(streak[player]>=2)g.medal(2);
  const sCount=rawStreak[player];
  if(strike){
   status=sCount>=4?sCount+'-BAGGER!':sCount===3?'TURKEY!':sCount===2?'DOUBLE!':'STRIKE!';
   subStatus=bank?'BANK STRIKE  ·  +10 PINS':boost==='Boosted'?'BOOSTED STRIKE  ·  CLEAN SWEEP':'ALL 10 PINS CLEARED!';
   bannerCol=sCount>=3?'#ff9d3b':'#ffe066';
   g.flash?.(bannerCol,.22);
   g.ring?.(480,sy(620),bannerCol,130);
   g.chord?.(sCount>=3?[64,68,71,76,79]:[60,64,67,72],.48,'triangle',.34)
  }else if(spare){
   status='SPARE!';
   subStatus=bank?'BANK SPARE  ·  CLUTCH PICKUP':'CLEAN PICKUP!';
   bannerCol='#68f2ff';
   g.ring?.(480,sy(620),bannerCol,96);
   g.chord?.([62,66,69,74],.34,'triangle',.28)
  }else if(!hits&&out){
   status='GUTTER';
   subStatus='0 PINS';
   bannerCol='#ff8899'
  }else{
   status=hits+(hits===1?' PIN':' PINS');
   subStatus=bank?'BANK CARRY':'';
   bannerCol='#ffcb75'
  }
  bannerT=1.18;
  score=countScore();totals[player]=score;
  g.score(two?Math.max(...totals):score);
  if(hits)award(480,283,status);else g.fx('hit');
  if(strike){marksCount++;g.shake(6)}else if(spare)spares++;
  pins=pins.filter(p=>!p.down);timer=1.18;phase='wait'
 }
 function nextPlayer(){
  if(player===1)frame++;
  if(two){player=1-player;rolls=books[player];score=totals[player]}
  else frame++;
  inFrame=[];rack()
 }
 function advance(){
  if(frame===10){
   if(inFrame.length===3||(inFrame.length===2&&inFrame[0]+inFrame[1]<10)){
    if(!two){g.over('Ten frames complete',totals[0]===300?'Perfect game!':marksCount+(marksCount===1?' strike · ':' strikes · ')+spares+(spares===1?' spare':' spares'));return}
    if(player===1){
     const [a,b]=totals;
     g.over(a===b?'Lanes tied':'Player '+(a>b?1:2)+' wins!',a+' – '+b+' · Ten frames');return
    }
    nextPlayer()
   }else if(!pins.length)rack()
  }else if(!pins.length||inFrame.length===2)nextPlayer()
  bank=0;boost='';phase='line';x=0;z=0;out=false;hook=0;status='';subStatus='';bannerT=0;path=[];first=0
 }
 function update(dt){
  t+=dt;
  if(bannerT>0)bannerT=Math.max(0,bannerT-dt);
  if(phase==='wait'){
   timer-=dt;if(timer<=0)advance();return
  }
  if(phase==='line'){
   x=clamp(x+ax()*dt*160,-151,151);hook=clamp(hook-ay()*dt*175,-188,188);return
  }
  timer+=dt;
  const hot=boost==='Boosted';
  const oldZ=z;z+=speed*dt;
  if(!first)vx=(offset(z)-offset(oldZ))/dt;
  if(!out){
   x+=vx*dt;
   if(Math.abs(x)>158){out=true;x=Math.sign(x)*181;g.fx('hit');g.note?.(38,.18,'sawtooth',.16)}
  }
  if(z<746&&z-path[path.length-1][1]>=13)path.push([x,z]);
  for(const a of pins){
   if(a.down){
    a.x+=a.vx*dt;a.z+=a.vz*dt;a.fall+=dt;
    a.ang+=a.spin*dt;
    a.lift=Math.max(0,a.lift+a.vlift*dt);
    a.vlift-=640*dt;
    if(a.lift===0&&a.vlift<-60)a.vlift*=-.36;
    const drag=1-(hot?2.45:3.6)*dt;
    a.vx*=drag;a.vz*=drag;a.spin*=1-1.6*dt;
    if(!a.bounced&&a.z<739&&Math.abs(a.vx)>72&&Math.abs(a.x)>rail&&a.vx*a.x>0){
     a.bounced=true;a.x=Math.sign(a.x)*rail;a.vx=-Math.sign(a.x)*(hot?990:555);
     a.vz=rebound(a.z)*Math.abs(a.vx);a.spin=-a.spin*1.3;a.vlift=150;
     g.burst(sx(a.x,a.z),sy(a.z),hot?gold:team[player],10);g.fx('click');g.note?.(72,.08,'triangle',.16)
    }
    if(a.fall>.55)continue
   }
   if(!out&&!a.down){
    const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);
    if(d<39){
     const nx=dx/(d||1),nz=dz/(d||1),v=(speed*nz+vx*nx);
     if(v>0){
      if(!first)first=a.id; a.down=true;a.vx=nx*v*(hot?1.5:1.13);a.vz=nz*v*(hot?1.4:1.1)+52;
      a.spin=(nx>=0?1:-1)*(9+Math.min(10,v*.014));a.vlift=120+Math.min(130,v*.2);
      vx-=nx*v*.12;speed-=nz*v*.075;g.fx('hit');g.note?.(62+a.id*1.3,.09,'triangle',.22);
      g.burst(sx(a.x,a.z),sy(a.z),'#ffeed8',6);g.shake(2)
     }
    }
   }
   if(!a.down)continue;
   for(const b of pins){
    if(b.down)continue;
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
    if(d>36||!d)continue;
    const nx=dx/d,nz=dz/d,v=nx*a.vx+nz*a.vz;
    if(v>(hot?74:99)){
     if(a.bounced){bank++;g.burst(sx(b.x,b.z),sy(b.z),gold,12)}
     const transfer=hot?.83:.72;
     b.down=true;b.vx=nx*v*transfer;b.vz=nz*v*transfer;
     b.spin=(nx>=0?1:-1)*(8+Math.min(9,v*.015));b.vlift=95+Math.min(100,v*.18);
     a.vx-=nx*v*.68;a.vz-=nz*v*.68;g.fx('hit');g.note?.(66+b.id,.07,'triangle',.16)
    }
   }
  }
  if(timer>890/speeds[choice[player]]+.22)finishRoll()
 }
 // Crisp standard 10-frame bowling box scorecard with X / - mini-boxes & cumulative totals.
 function scorecard(k,x){
  const book=books[k],color=team[k],active=k===player;
  rr(c,x,64,202,382,14,'#0d1229f0',active?color:'#68607d',active?2.2:1.2);
  rr(c,x+8,71,186,32,8,'#182042',color+'55',1);
  T(two?'PLAYER '+(k+1):'10-FRAME SCORE',x+16,87,13,color,'left');
  T(totals[k],x+186,87,21,color,'right');
  let cursor=0,running=0;
  for(let n=1;n<=10;n++){
   const y=109+(n-1)*33;
   const isCur=n===frame&&active;
   rr(c,x+8,y,186,30,6,isCur?'#24305cee':'#121833',isCur?color:'#343d63',isCur?1.5:1);
   // Frame number tag on left
   rr(c,x+10,y+2,22,26,4,isCur?color+'33':'#1b2345');
   T(n,x+21,y+15,12,isCur?'#fff':'#989ec0');
   // Standard bowling roll mini-boxes (2 boxes for F1-F9, 3 boxes for F10)
   const boxes=n===10?3:2,bw=n===10?22:25,bx0=x+36;
   let marks=[],hasTotal=false;
   if(cursor<book.length){
    const a=book[cursor],b=book[cursor+1],d=book[cursor+2];
    const strike=a===10,spare=!strike&&a+b===10;
    const take=n===10?(strike||spare?3:2):strike?1:2;
    const slice=book.slice(cursor,cursor+take);
    marks=slice.map((v,idx)=>{
     if(v===10&&(idx===0||idx===1&&strike||idx===2&&(spare||b===10)))return 'X';
     if(idx===1&&spare||idx===2&&strike&&b<10&&b+v===10)return '/';
     return v?String(v):'-'
    });
    if(n<10&&strike)marks=['', 'X'];
    if(cursor+(strike||spare?3:2)<=book.length){
     running+=a+b+(strike||spare?d:0);hasTotal=true
    }
    cursor+=take
   }
   for(let j=0;j<boxes;j++){
    const mk=marks[j]||'';
    const mx=bx0+j*(bw+2);
    const fill=mk==='X'?'#5c4312':mk==='/'?'#144a5c':'#0b1024';
    const edge=mk==='X'?gold:mk==='/'?'#68f2ff':'#333d66';
    rr(c,mx,y+3,bw,24,4,fill,edge,1);
    if(mk)T(mk,mx+bw/2,y+15,13,mk==='X'?gold:mk==='/'?'#8efaff':mk==='-'?'#838aa8':'#f4f6ff')
   }
   // Cumulative frame score on right
   T(hasTotal?running:marks.some(Boolean)?'…':'',x+187,y+15,15,hasTotal?color:'#7e86a8','right')
  }
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#171130','#2a1a42','#0a0f24'));
  for(let i=0;i<9;i++){
   let xx=25+i*116;R(xx,80,6,394,'#372348');
   R(xx+8,80,3,396,'#22193d')
  }
  // Overhead bowling alley pinsetter hood & neon marquee
  rr(c,292,54,376,88,14,'#0a0f24','#5f5186',3);
  rr(c,302,62,356,7,3,team[player]);
  // Overhead pin deck spotlight wash
  const deckGlow=c.createRadialGradient(480,150,15,480,175,180);
  deckGlow.addColorStop(0,'#fff3cc33');deckGlow.addColorStop(1,'#fff3cc00');
  c.fillStyle=deckGlow;c.fillRect(300,90,360,180);

  function strip(a,b,color){P(color,sx(a,748),sy(748),sx(b,748),sy(748),sx(b,-202),sy(-202),sx(a,-202),sy(-202))}
  // Outer alley divider trim & 3D recessed gutter troughs
  strip(-220,220,'#5d4b75');strip(-211,211,'#0b0e20');
  for(const edge of [-1,1]){
   // Recessed concave gutter shading
   strip(206*edge,160*edge,'#11152b');
   strip(196*edge,166*edge,'#080a17');
   strip(184*edge,172*edge,'#1a203d');
   // Glowing alley lane bumper strip & running LEDs
   strip(205*edge,209*edge,team[player]);
   for(let d=60;d<730;d+=78)D(sx(192*edge,d),sy(d),3.6*scale(d),team[player]+'cc')
  }
  // Gleaming oiled honey-maple wood bowling lane planks (32 narrow boards in perspective!)
  const boardTones=['#ebb97e','#f7cf99','#dfa86a','#f2c48a'];
  for(let j=-16;j<16;j++){
   strip(j*10,(j+1)*10,boardTones[(j+16)%4]);
   L('#7d492424',.8,sx(j*10,748),sy(748),sx(j*10,-202),sy(-202))
  }
  // Luminous overhead specular gloss gleam running down the oiled maple surface
  P(G(sy(748),sy(-180),'#fff7e044','#ffffff24','#fff3d10c','#ffffff2a'),sx(-55,748),sy(748),sx(55,748),sy(748),sx(95,-180),sy(-180),sx(-95,-180),sy(-180));
  for(const y of [150,300,450,600])L('#8c502d44',1,sx(-160,y),sy(y),sx(160,y),sy(y));

  const oilZ=oil(),oilY=sy(oilZ),hot=boost==='Boosted';
  const aim=phase==='line'?guide():null;
  const accent=hot?gold:team[player];
  // Kickback panels, lit along the playable part of the pin deck.
  for(const dir of [-1,1]){
   const u=dir*153;
   L('#171034',9,sx(u,509),sy(509),sx(u,747),sy(747));
   for(let d=510;d<745;d+=29)L(accent,5,sx(u,d),sy(d),sx(u,d+23),sy(d+23))
  }
  // Oiled approach sheen layer
  P(G(oilY,433,'#52c8ff4c','#3384ff0a'),sx(-160,oilZ),oilY,sx(160,oilZ),oilY,sx(160,36),sy(36),sx(-160,36),sy(36));
  const ready=phase==='ball'&&!boost&&!out&&live();
  const band=ready||hot?gold:'#79f8ff';
  const lo=oilZ-78,hi=oilZ+78;
  P(ready||hot?'#ffdc6668':'#2489bb32',sx(-160,lo),sy(lo),sx(160,lo),sy(lo),sx(160,hi),sy(hi),sx(-160,hi),sy(hi));
  L('#28345388',6,sx(-160,oilZ),oilY,sx(160,oilZ),oilY);
  L(band,3,sx(-160,oilZ),oilY,sx(160,oilZ),oilY);
  for(const dir of [-1,1]){
   const u=dir*158;
   L('#162451',10,sx(u,lo),sy(lo),sx(u,hi),sy(hi));
   L(band,6,sx(u,lo),sy(lo),sx(u,hi),sy(hi));
   const bx=sx(u,oilZ);
   P(band,bx,oilY,bx+dir*19,oilY-11,bx+dir*19,oilY+11)
  }
  // Authentic inlaid walnut range arrows (7-arrow V chevron) & approach guide dots
  for(let i=-3;i<=3;i++){
   const dz=265-24*Math.abs(i),px=sx(i*38,dz),py=sy(dz),sc=scale(dz);
   P('#5c331e',px,py-9*sc,px-6*sc,py+7*sc,px,py+3*sc,px+6*sc,py+7*sc);
   P('#2e180d',px,py-6*sc,px-3*sc,py+4*sc,px+3*sc,py+4*sc);
   // Approach guide dots
   D(sx(i*38,75),sy(75),2.8,'#4f2c1b')
  }
  // Crisp red-and-black regulation foul line
  L('#2b1518',6,sx(-160,36),sy(36),sx(160,36),sy(36));
  L('#eb384a',2.5,sx(-160,36),sy(36),sx(160,36),sy(36));

  // Sculpted red-striped white bowling pins with 3D cylindrical shading & scatter tumbles
  const pin=p=>{
   if(p.z>751||Math.abs(p.x)>192||p.fall>.55)return;
   const s=scale(p.z),a=sx(p.x,p.z),b=sy(p.z),liftPx=(p.lift||0)*s*.32;
   D(a+2*s,b+2*s,19*s,'#4d261466',6*s);
   at(a,b-liftPx,p.down?p.ang:0,()=>{
    c.scale(s,s);
    // Classic contoured hourglass bowling pin silhouette
    const pGrad=c.createLinearGradient(-15,0,15,0);
    pGrad.addColorStop(0,'#d4d8e4');pGrad.addColorStop(.35,'#ffffff');pGrad.addColorStop(.75,'#f4f2ee');pGrad.addColorStop(1,'#aeb4c7');
    c.beginPath();
    c.moveTo(-9,0);
    c.bezierCurveTo(-16,-10,-16,-24,-7,-36);
    c.bezierCurveTo(-5,-42,-10,-46,-10,-53);
    c.arc(0,-53,10,Math.PI,0,false);
    c.bezierCurveTo(10,-46,5,-42,7,-36);
    c.bezierCurveTo(16,-24,16,-10,9,0);
    c.closePath();
    c.fillStyle=pGrad;c.fill();
    c.strokeStyle='#5d526388';c.lineWidth=1.2;c.stroke();
    // Twin authentic crimson red neck stripes
    R(-7.2,-44,14.4,4.2,'#e2243b');R(-7.2,-37.5,14.4,4.2,'#e2243b');
    // Glossy enamel highlight streak
    L('#ffffffcc',2.2,-4,-54,-3,-10)
   })
  };
  const trace=phase==='line'?ghost[player]:path;
  if(trace.length>1){
   c.save();c.lineCap='round';
   L(phase==='line'?'#ffffff77':'#fff5d799',phase==='line'?2:6,...trace.map(([a,d])=>[sx(a,d),sy(d)]).flat());c.restore()
  }
  // Glowing Wii-Sports-style hook-curve arc guide!
  if(phase==='line'){
   if(pins.length===10)for(const side of [-1,1]){
    const a=sx(side*22,535),b=sy(535);
    D(a,b,5.5,'#ffde39',5.5,'#80482b',2)
   }
   const maxD=aim?aim.d:700,arcPts=[],dryPts=[];
   let guttered=false;
   for(let d=36;d<=maxD;d+=14){
    const a=x+offset(d);
    if(Math.abs(a)>158){guttered=true;break}
    const px=sx(a,d),py=sy(d);
    arcPts.push(px,py);
    if(d>=oilZ)dryPts.push(px,py)
   }
   if(arcPts.length>=4){
    c.save();c.lineCap='round';c.lineJoin='round';
    L(guttered?'#ff364a44':'#35f2ff44',13,...arcPts);
    L(guttered?'#ff4a5c':'#6df8ff',4.5,...arcPts);
    if(!guttered&&dryPts.length>=4){
     L('#ffe26655',11,...dryPts);
     L('#fff29c',4,...dryPts)
    }
    // Animated flowing chevron beads riding up the hook curve
    for(let d=56+((t*170)%52);d<=maxD-18;d+=52){
     const a0=x+offset(d),a1=x+offset(d+14);
     if(Math.abs(a0)>156||Math.abs(a1)>156)break;
     const x0=sx(a0,d),y0=sy(d),x1=sx(a1,d+14),y1=sy(d+14);
     at(x0,y0,Math.atan2(y1-y0,x1-x0),()=>{
      const sc=scale(d);
      L('#ffffff',2.4*sc,-4*sc,-4*sc,3*sc,0,-4*sc,4*sc)
     })
    }
    c.restore()
   }
  }
  const ball=()=>{
   let a=sx(x,z),b=sy(z)-17*scale(z),s=scale(z);
   if(hot){
    D(a,b,31*s,'#ffcb5033',31*s,gold,3);
    for(let j=0;j<3;j++){
     const q=((t*4+j/3)%1);
     D(a,b+q*54*s,(23-16*q)*s,null,5*s,'#fff0ab',2)
    }
   }
   D(a,b+19*s,26*s,'#4d1c2e80',7*s);
   D(a,b,24*s,two&&player===0?G(b-23*s,b+23*s,'#bcfaff','#219fee','#262b9e'):G(b-23*s,b+23*s,'#ffa8dc','#ef3b98','#7a0968'),24*s,'#2d1447',2);
   D(a-10*s,b-8*s,5.5*s,'#ffffff99',3.5*s);
   at(a,b,z*.021,()=>{
    for(const [u,v] of [[-7,-7],[4,-10],[3,1]])D(u*s,v*s,3.1*s,'#450938')
   })
  };
  if(z>571&&z<758)ball();
  for(let j=pins.length-1;j>=0;j--)pin(pins[j]);
  if(aim){
   const {p,a,d,points}=aim;
   const tone=aim.bounced?gold:'#62ffff';
   D(sx(a,d),sy(d),12*scale(d),'#fff4fc88',9*scale(d),'#591849',2);
   D(sx(p.x,p.z),sy(p.z)-16*scale(p.z),11,null,13,'#bb3373',2);
   c.save();c.lineJoin='round';c.lineCap='round';
   L('#1e1540',6,...points);L(tone,3,...points);
   const [x0,y0,x1,y1]=points.slice(-4);
   at(x1,y1,Math.atan2(y1-y0,x1-x0),()=>{
    P('#1e1540',5,0,-6,-8,-6,8);P(tone,2,0,-5,-5,-5,5)
   });
   c.restore()
  }
  if(z<=571)ball();
  scorecard(0,22);
  const left=pins.filter(p=>!p.down);
  if(two)scorecard(1,736);
  else{
   rr(c,736,64,202,382,14,'#0d1229f0','#68607d',1.2);
   T('PIN DECK',837,92,16,team[0]);
   for(let row=0,id=1;row<4;row++)for(let col=0;col<=row;col++,id++){
    const alive=left.some(p=>p.id===id),a=837+(col-row*.5)*40,b=248-row*37;
    if(aim&&id===aim.p.id)D(a,b,19,'#f86cb3');
    D(a,b,15.5,alive?'#fff8eb':id===first?'#ffb957':'#212440',15.5,alive?'#e2243b':'#3c4166',1.6);
    T(id,a,b,14,alive||id===first?'#201a38':'#8680a3')
   }
   T(first?'First hit  ·  #'+first:aim?'Target  ·  #'+aim.p.id:left.length+' standing',837,296,17,'#ffca8a');
   L('#494162',1,754,322,918,322);
   T('← →   Position',837,349,16);
   T('↓ ↑   Hook',837,381,16);
   T('Q E   Speed',837,413,16)
  }
  badge((two?'P'+(player+1)+'   ·   ':'')+'FRAME  '+frame+' / 10',343,274,team[player],11);
  badge('PINS  '+left.length,759,146,'#ffca8a',12);
  badge(phase==='line'?(inFrame.length===0?'FIRST ROLL':inFrame.length===1?'SECOND ROLL':'BONUS ROLL'):first?'HIT   #'+first:out?'GUTTER':'ROLLING',24,197,'#ffca8a',12);
  badge('HOOK  '+(hook<0?'← ':hook>0?'→ ':'')+Math.round(Math.abs(hook)/188*100)+'%',736,197,'#feb5d7',467);
  badge('DRIFT   '+(drift()<0?'← ':drift()>0?'→ ':'')+Math.abs(drift()),24,197,'#ffca8a',467);
  const hint=phase==='line'?'Tap again / Space at the blue line':out?'Gutter':boost|| (ready?'TAP  •  BOOST':z>oilZ+78?'Window passed':'Tap / Space at the blue line');
  rr(c,313,57,334,34,10,ready||hot?gold:'#11142b',ready||hot?gold:accent);
  T(hint,480,74,ready?21:16,ready||hot?'#291849':accent);
  if(phase==='ball'){
   rr(c,278,473,404,56,16,'#090e26f2','#796184');
   const map=d=>304+352*d/550;
   rr(c,304,496,352,10,5,'#60617b');
   rr(c,map(lo),491,map(hi)-map(lo),20,6,band);
   const q=map(Math.min(z,550));
   D(q,501,12,'#fff',12,'#221942',3)
  }else{
   rr(c,278,473,404,56,16,'#090e26f2','#796184');
   for(let i=0;i<3;i++){
    const on=i===choice[player];
    if(on)rr(c,286+132*i,480,124,42,11,team[player]);
    T(names[i],348+132*i,501,17,on?'#17162c':'#fcf4ff')
   }
  }
  // Bold Wii-Sports-style STRIKE! / DOUBLE! / TURKEY! / SPARE! celebration banner
  if(status&&bannerT>0){
   const p=1-bannerT/1.18,pop=p<.18?.72+.38*Math.sin(p/.18*Math.PI*.7):1;
   c.save();c.translate(480,228);c.scale(pop,pop);
   if(status.includes('STRIKE')||status.includes('TURKEY')||status.includes('DOUBLE')||status.includes('BAGGER')){
    for(let k=0;k<12;k++){
     const ang=k*Math.PI/6+t*2;
     L(bannerCol+'44',5,Math.cos(ang)*32,Math.sin(ang)*32,Math.cos(ang)*145,Math.sin(ang)*82)
    }
   }
   rr(c,-185,-44,370,subStatus?88:66,18,'#0c1028f2',bannerCol,3);
   txt(c,status,0,subStatus?-10:2,34,bannerCol,'center',900);
   if(subStatus)txt(c,subStatus,0,24,13,'#eef4ff','center',700);
   c.restore()
  }
 }
 function select(i){
  const k=clamp(i,0,2);
  if(choice[player]!==k){choice[player]=k;g.fx('click')}
 }
 return {draw,update,key(k){
  if(phase==='ball'&&action(k))charge();
  if(phase!=='line')return;
  if(k==='KeyQ'||k==='KeyE')select(choice[player]+(k==='KeyQ'?-1:1));
  if(action(k))start()
 },cancel(){grab=selecting=false},pointer(type,a,b){
  if(phase==='ball'&&type==='down')charge();
  if(phase!=='line')return;
  if(type==='down'){
   selecting=b>=470&&a>=278&&a<=682;
   grab=!selecting;origin=a;oldX=clamp(a-480,-151,151)
  }
  if(selecting){
   select(Math.floor((a-282)/132));
   if(type==='up')selecting=false;
   return
  }
  if(!grab)return;
  x=oldX;hook=clamp((a-origin)*.83,-188,188);
  if(type==='up')start()
 }}
}

// === spHockey ===
function spHockey(g){
 const {c,R,D,L,P,G,T,badge,ax,ay,award}=spTools(g);
 const blue='#64e9fe',red='#ff546f',top=96,bottom=468,left=68,right=892,r=17,m=35;
 const me={x:172,y:282},bot={x:788,y:282},p={x:480,y:282,vx:0,vy:0};
 let a=0,b=0,time=0,wait=1.25,hint='Face-off',aim=null,trail=[],side=-1,stale=0,pinned=0;
 const two=g.mode===1,grips=[null,null];
 let pinch=0,owner=null,rally=0,bank=false,fire=false,flash=null;
 const gold='#ffe979',mint='#50ffcb',holdTime=2.15;
 let held=null,boost=false,placed=false,spark=null;
 let bumperHits=[],smashSparks=[];
 const onStrip=x=>Math.abs(x-480)<=126;
 const human=q=>q===me||two;
 const touchFor=q=>two?grips[Number(q===bot)]:aim;
 function addBumperHit(x,y,wallSide,col){
  bumperHits.push({x,y,side:wallSide,col,age:0,dur:.32});
  if(bumperHits.length>12)bumperHits.shift()
 }
 function addSparks(x,y,col,count=10,speedScale=1){
  for(let k=0;k<count;k++){
   const ang=Math.random()*Math.PI*2,spd=(190+Math.random()*340)*speedScale;
   smashSparks.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,col,age:0,dur:.18+Math.random()*.16})
  }
  if(smashSparks.length>80)smashSparks.splice(0,smashSparks.length-80)
 }
 function trap(q,dir){
  const finger=touchFor(q);
  held={q,dir,life:holdTime,angle:Math.atan2(282-q.y,Math.abs((dir>0?right-r:left+r)-q.x)-m-r),
        start:finger,base:0};
  held.base=held.angle;
  q.used=true;owner=q;bank=fire=boost=placed=false;rally++;
  p.x=q.x+dir*(m+r);p.y=q.y;p.vx=p.vy=0;
  trail=[];pinned=stale=0;
  g.fx('hit');g.note?.(69,.14,'triangle',.24);g.burst(p.x,p.y,mint,14);g.ring?.(p.x,p.y,mint,58);
  if(q===me)g.medal(0)
 }
 function lineUp(dt){
  const h=held,{q,dir}=h,finger=touchFor(q);
  const forward=g.down(!two?'ArrowRight':q===me?'KeyD':'ArrowLeft')||(!two&&g.down('KeyD'));
  const vertical=!two?ay():q===me?Number(g.down('KeyS'))-Number(g.down('KeyW')):
    Number(g.down('ArrowDown'))-Number(g.down('ArrowUp'));
  if(finger&&!h.start){h.start=finger;h.base=h.angle}
  if(finger)h.angle=h.base+(finger.y-h.start.y)/170;
  if(vertical)h.angle+=vertical*dt*1.13;
  h.angle=clamp(h.angle,-1.06,1.06);
  h.life-=dt;
  if(h.life>0&&!forward&&!(h.start&&(!finger||(finger.x-h.start.x)*dir>52)))return;
  fire=q.charge===2;
  const v=fire?1280:860;
  p.vx=dir*v*Math.cos(h.angle);p.vy=v*Math.sin(h.angle);
  if(fire)q.charge=0;else fill(q);
  q.glint=.26;q.cool=.16;held=null;placed=true;
  g.fx('shoot');g.note?.(fire?78:64,.14,'triangle',.28);
  g.burst(p.x,p.y,fire?gold:mint,16);g.ring?.(p.x,p.y,fire?gold:mint,fire?82:58);
  if(fire){g.hitstop?.(.02);addSparks(p.x,p.y,gold,16,1.25)}
  g.shake(fire?3.5:2)
 }
 function sight(){
  const {q,angle,dir,life}=held;
  const end=dir>0?right-r:left+r;
  let x=p.x,y=p.y,slope=Math.tan(angle),turbo=false;
  c.save();c.lineCap='round';
  for(let i=0;i<5;i++){
   const wall=slope>0?bottom-r:top+r;
   const dist=Math.min(Math.abs(end-x),Math.abs((wall-y)/(slope||1e-9)));
   const nx=x+dist*dir,ny=y+dist*slope;
   const finish=Math.abs(nx-end)<.01,goal=ny>210&&ny<354;
   const col=turbo?mint:q.charge===2?gold:'#ffffff';
   L('#11294f99',6,x,y,nx,ny);
   c.setLineDash([5,10]);c.lineDashOffset=-time*43;
   L(col,3.5,x,y,nx,ny);c.setLineDash([]);
   if(finish){
    D(nx,ny,12,goal?mint:'#ff91a0',12,'#15305a',3);
    if(goal)L('#11334a',3,nx-6,ny,nx-2,ny+5,nx+6,ny-5);
    else L('#511630',3,nx-5,ny,nx+5,ny);
    break
   }
   if(onStrip(nx))turbo=true;
   D(nx,ny,8,turbo?mint:col,8,'#143c61',3);
   x=nx;y=ny;slope*=-.98
  }
  c.beginPath();c.arc(q.x,q.y,46,-Math.PI/2,Math.PI*(2*life/holdTime-.5));
  c.strokeStyle='#0c2b48';c.lineWidth=10;c.stroke();
  c.strokeStyle=life<.55?'#ff8159':mint;c.lineWidth=6;c.stroke();
  c.restore()
 }
 for(const q of [me,bot]){q.charge=0;q.cool=0;q.glint=0}
 function fill(q){
  if(q.charge<2){q.charge++;q.glint=.24}
 }
 function bankShot(){
  if(!owner)return;
  if(!boost&&onStrip(p.x)){
   boost=true;
   const scale=(fire?1540:1380)/(Math.hypot(p.vx,p.vy)||1);
   p.vx*=scale;p.vy*=scale;
   spark={x:p.x,y:p.y,t:0};
   addSparks(p.x,p.y,mint,18,1.3);
   g.burst(p.x,p.y,mint,25);g.ring?.(p.x,p.y,mint,92);g.hitstop?.(.02);g.note?.(81,.18,'triangle',.3);
   g.fx('shoot');g.shake(3.5);
   if(placed&&owner===me)g.medal(1)
  }
  if(bank||fire)return;
  bank=true;fill(owner);
  g.burst(p.x,p.y,owner===me?blue:red,8)
 }
 if(two){wait=2.1;side=gameRoll()<.5?-1:1}
 function grab(type,x,y,id){
  if(type==='down'){
   const k=Number(x>=480);
   if(!grips[k])grips[k]={x,y,id}
   return
  }
  const k=grips.findIndex(t=>t&&t.id===id);
  if(k>=0)grips[k]=type==='move'?{x,y,id}:null
 }
 function localMallet(q,k,dt){
  const dx=Number(g.down(k?'ArrowRight':'KeyD'))-Number(g.down(k?'ArrowLeft':'KeyA'));
  const dy=Number(g.down(k?'ArrowDown':'KeyS'))-Number(g.down(k?'ArrowUp':'KeyW'));
  const speed=580*dt/(Math.hypot(dx,dy)||1);
  const target=grips[k];
  drive(q,target?target.x:q.x+dx*speed,target?target.y:q.y+dy*speed,870,k===0,dt)
 }
 function drive(player,x,y,v,home,dt){
  if(held&&held.q===player){player.vx=player.vy=0;return}
  const clearance=wait>0?91:m+r;
  x=clamp(x,home?left+m:480+clearance,home?480-clearance:right-m);y=clamp(y,top+m,bottom-m);
  const dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy);
  const rate=Math.min(v/(d||1),1/dt);
  player.vx=dx*rate;player.vy=dy*rate;
  player.x+=dt*player.vx;player.y+=dt*player.vy
 }
 function contact(q){
  const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy)||.001,nx=dx/d,ny=dy/d;
  if(d>=r+m)return;
  p.x=q.x+nx*(r+m);p.y=q.y+ny*(r+m);
  const dot=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
  if(dot<0){
   const facing=q===me?1:-1;
   if(human(q)&&!q.used&&!fire&&!boost&&q.cool<=0&&nx*facing>.35&&p.vx*facing<-65&&
      (480-q.x)*facing>=176&&q.vx*facing<90){
    trap(q,facing);return
   }
   boost=placed=false;
   p.vx-=1.8*dot*nx;p.vy-=1.8*dot*ny;
   const dir=q===me?1:-1,hardSmash=dot<-310;
   if(dot<-45&&owner!==q&&q.cool<=0&&p.vx*dir>0){
    owner=q;bank=false;rally++;q.cool=.16;
    fire=q.charge===2&&q.vx*dir>145&&nx*dir>.14;
    if(fire){
     // Bias a glancing drive forward while preserving the contact angle.
     const angle=Math.atan2(p.vy+.23*q.vy,Math.abs(p.vx)+245);
     p.vx=dir*1280*Math.cos(angle);p.vy=1280*Math.sin(angle);
     q.charge=0;q.glint=.3;
     addSparks(p.x,p.y,gold,18,1.35);
     g.ring?.(p.x,p.y,gold,88);g.hitstop?.(.02);g.note?.(74,.14,'sawtooth',.22);
     g.fx('shoot');g.burst(p.x,p.y,gold,22);g.shake(3.8)
    }else{
     fill(q);g.fx('hit');
     const col=q===me?blue:red;
     g.note?.(56+Math.min(18,Math.abs(dot)*.03),.08,'triangle',.22);
     g.burst(p.x,p.y,col,hardSmash?14:8);
     if(hardSmash){
      addSparks(p.x,p.y,col,12,1.1);
      g.ring?.(p.x,p.y,col,66);g.hitstop?.(.02);g.shake(2.8)
     }else g.shake(1.4)
    }
   }else if(q!==owner){
    fire=false;owner=null;
    if(hardSmash){
     addSparks(p.x,p.y,'#ffffff',10,1);
     g.ring?.(p.x,p.y,'#ffffff',56);g.hitstop?.(.02)
    }
   }
  }
 }
 function goal(player){
  if(two){
   if(player)a++;else b++;
   award(player?788:172,233,'+1',player?blue:red);
   g.score(Math.max(a,b))
  }else if(player){a++;award(788,233,'+100',blue);g.score(a*100+(a===5?(5-b)*50:0))}
  else{b++;g.fx('boom');g.burst(100,282,red)}
  side=player?1:-1;g.shake(6);hint=two?(player?'P1 SCORES!':'P2 SCORES!'):player?'YOUR GOAL!':'RED SCORES!';
  flash={x:player?right:left,y:p.y,col:player?blue:red,side:player?1:-1,age:0};
  g.burst(flash.x,flash.y,flash.col,36);
  g.ring?.(flash.x,flash.y,flash.col,145);
  g.flash?.('#ff2e4c',.24);
  g.chord?.(player?[60,64,67,72]:[48,51,55],.48,'sawtooth',.24);
  if(owner===(player?me:bot)&&(fire||bank))hint=(fire?'POWER':'BANK')+' GOAL!';
  if(boost&&owner===(player?me:bot)){
   hint='TURBO BANK GOAL!';
   if(player)g.medal(2)
  }
  me.used=bot.used=boost=placed=false;
  (player?me:bot).charge=0;
  owner=null;rally=0;fire=bank=false;
  pinned=pinch=0;
  p.x=480;p.y=282;p.vx=p.vy=0;wait=1.18;stale=0;trail=[]
 }
 function update(dt){
  time+=dt;
  if(spark&&(spark.t+=dt)>.4)spark=null;
  if(flash&&(flash.age+=dt)>1.18)flash=null;
  for(let k=bumperHits.length-1;k>=0;k--){
   bumperHits[k].age+=dt;if(bumperHits[k].age>=bumperHits[k].dur)bumperHits.splice(k,1)
  }
  for(let k=smashSparks.length-1;k>=0;k--){
   const sp=smashSparks[k];sp.age+=dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.vx*=.92;sp.vy*=.92;
   if(sp.age>=sp.dur)smashSparks.splice(k,1)
  }
  for(const q of [me,bot]){q.cool=Math.max(0,q.cool-dt);q.glint=Math.max(0,q.glint-dt)}
  if(two){
   localMallet(me,0,dt);localMallet(bot,1,dt)
  }else{
   const dx=ax(),dy=ay(),v=580*dt/(Math.hypot(dx,dy)||1);
   if(dx||dy)aim=null;
   drive(me,aim?aim.x:me.x+dx*v,aim?aim.y:me.y+dy*v,870,true,dt);
   const aggressive=p.x>554&&(p.vx>=-115||p.x>768);
   const lunge=aggressive&&bot.charge===2&&p.vx>45&&bot.x>p.x+45&&bot.x<p.x+147&&Math.abs(p.y-bot.y)<40;
   const target=lunge?p.x-60:aggressive?p.x+21:781+Math.sin(time*2)*35;
   const height=aggressive?p.y+(p.y-282)*.15+Math.sin(time*3)*18:282+(p.y-282)*(placed?.87:.53);
   drive(bot,Math.min(805,target),clamp(height,placed?137:161,placed?427:403),lunge?470:placed&&!boost?365:236+a*20+(aggressive?52:0),false,dt);
  }
  if(wait>0){
   wait-=dt;
   if(wait<=0){
    if(a===5||b===5){g.over(two?(a===5?'Player 1 wins!':'Player 2 wins!'):a===5?'You win':'Red wins','Final score  '+a+' – '+b);return}
    p.vx=side*305;p.vy=rand(-217,217)
   }
   return
  }
  if(held){lineUp(dt);return}
  p.x+=dt*p.vx;p.y+=dt*p.vy;
  contact(me);contact(bot);
  if(held)return;
  if(two){
   // Deflect up or down if both mallets hold the puck at the center line.
   pinch=bot.x-me.x<2*(m+r)+7&&Math.abs(p.x-480)<8&&Math.abs(p.y-me.y)<24&&Math.abs(p.y-bot.y)<24?pinch+dt:0;
   if(pinch>.3){p.vy=p.y>282?-334:334;pinch=0}
  }
  if(p.y<=top+r||p.y>=bottom-r){
   if((p.y<=top+r?p.vy<-40:p.vy>40))bankShot();
   const wall=p.y<=top+r?top+r:bottom-r,wSide=p.y<=top+r?'T':'B';
   const hitCol=onStrip(p.x)?mint:p.x<480?blue:red;
   addBumperHit(p.x,wall===top+r?top:bottom,wSide,hitCol);
   if(Math.abs(p.vy)>360)addSparks(p.x,wall===top+r?top+2:bottom-2,hitCol,7,.8);
   p.y=wall+(wall-p.y)*.98;p.vy=Math.abs(p.vy)*(wall===top+r?.98:-.98);g.fx('hit');
   g.note?.(64+Math.min(12,Math.abs(p.vy)*.012),.06,'sine',.16)
  }
  if(p.x<=left+r||p.x>=right-r){
   if(p.y>210&&p.y<354){goal(p.x>480);return}
   const hitCol=p.x<480?blue:red;
   addBumperHit(p.x<=left+r?left:right,p.y,p.x<=left+r?'L':'R',hitCol);
   if(Math.abs(p.vx)>340)addSparks(p.x<=left+r?left+2:right-2,p.y,hitCol,8,.85);
   owner=null;fire=boost=placed=false;
   p.x=clamp(p.x,left+r,right-r);p.vx=Math.abs(p.vx)*(p.x===left+r?.98:-.98);g.fx('hit');
   g.note?.(60,.06,'sine',.16)
  }
  const speed=Math.hypot(p.vx,p.vy),scale=clamp(speed*(1-.15*dt),218,boost?1540:fire?1280:998)/(speed||1);
  p.vx*=scale;p.vy*=scale;
  if(Math.abs(p.vx)<95){
   stale+=dt;
   if(stale>1.2){p.vx=p.x>480?-255:255;stale=0}
  }else stale=0;
  // Release the puck toward open ice if a mallet pins it against the rail.
  const alongside=Math.abs(p.y-282)>149||Math.abs(p.x-480)>380;
  pinned=alongside?pinned+dt:0;
  if(pinned>.44){
   owner=null;fire=boost=placed=false;
   const side=p.x>480?-1:1;
   p.x=clamp(p.x+side*80,222,738);p.y=clamp(p.y,165,399);
   p.vx=side*335;p.vy=(282-p.y)*2.1;g.fx('hit');pinned=0
  }
  trail.push([p.x,p.y,boost?'#00c4a7':fire?'#ff9d1a':owner===me?'#24b8ff':owner===bot?'#ff3e6c':'#4a7ab5']);
  if(trail.length>24)trail.shift()
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#090e20','#0f1e3f','#081024'));
  // Arcade air hockey aluminum cabinet bezel with goal strobe accent
  const strobeOn=flash&&Math.floor(flash.age*16)%2===0;
  rr(c,32,65,896,436,36,G(65,501,'#274978','#13294a','#1e3a63'),strobeOn?'#ff3655':'#5d87b8',strobeOn?4.5:3);
  rr(c,46,77,868,412,28,'#0a1c36','#284e7d',2);

  // Glossy frosted ice rink surface with subtle air-jet micro-holes & specular glass reflection
  rr(c,left,top,824,bottom-top,21,G(top,bottom,'#bceaff','#f4fcff','#a3dbf8'),'#dcf6ff',6.5);
  c.save();c.beginPath();c.roundRect(left,top,824,bottom-top,20);c.clip();
  // Diagonal glossy frosted ice sheen bands
  for(let i=0;i<7;i++){
   const gx=110+i*135;
   P('#ffffff38',gx,top,gx+48,top,gx-60,bottom,gx-108,bottom)
  }
  // Micro air-hockey air-jet holes grid
  c.fillStyle='#4a88b82e';
  for(let gx=left+28;gx<right-20;gx+=34)for(let gy=top+24;gy<bottom-18;gy+=30)c.fillRect(gx,gy,2,2);
  // Subtle perimeter rail shadow on ice
  rr(c,left,top,824,bottom-top,20,null,'#336e9e38',10);
  c.restore();

  // Center red line & crisp center faceoff logo emblem
  L('#ff4d6a88',4,480,98,480,466);
  D(480,282,78,'#e4f7ff',78,'#5db4d9',4.5);
  D(480,282,66,null,66,'#ff527055',2);
  c.save();c.translate(480,282);
  for(let i=0;i<6;i++){
   c.rotate(Math.PI/3);
   L('#90cbe8',6,0,0,0,56);
   L('#90cbe8',4.5,-15,31,0,44,15,31);
   P('#62b5de66',-7,12,0,26,7,12)
  }
  D(0,0,15,'#0e284a',15,'#64e9fe',3);
  D(0,0,6,'#ff546f');
  c.restore();

  for(let s of [-1,1]){
   const x=480+412*s,col=s===1?red:blue;
   c.save();c.beginPath();c.roundRect(68,96,824,372,20);c.clip();
   const creaseFlash=flash&&flash.side===s&&strobeOn;
   D(x,282,148,creaseFlash?'#ff2e4c55':s===1?'#ff778922':'#3acdf630',148,creaseFlash?'#ff2e4c':s===1?'#ff7789':'#39bae3',creaseFlash?6:4);
   c.restore();
   L(s===1?'#ec536a':'#32bfe4',3,480+s*176,97,480+s*176,466);
   for(let y of [163,402]){
    D(480+s*248,y,20,null,20,s===1?'#ff7795':'#35afd5',3);
    D(480+s*248,y,4,s===1?'#ff7795':'#35afd5')
   }
   // Recessed illuminated goal slot & flashing red goal strobe siren posts
   const post=x+(s===1?-4:-22);
   rr(c,post,196,26,172,10,'#041021',flash&&flash.side===s&&strobeOn?'#ff2949':col,5);
   for(let y=212;y<364;y+=13)L(col+'99',2,post+5,y,post+21,y-6);
   // Top & bottom goal siren beacons
   for(const gy of [194,370]){
    const lit=flash&&flash.side===s&&strobeOn;
    if(lit)D(x,gy,22,'#ff294966');
    D(x,gy,7,lit?'#ff3652':'#283a5c',7,lit?'#fff0f2':'#6884ad',1.8)
   }
   for(let j=0;j<8;j++){
    const rx=480+s*(32+48*j);
    for(const y of [82,482])rr(c,rx-17,y-3,34,6,3,strobeOn?'#ff3655':col+(j%2?'aa':'4c'))
   }
  }

  // Corner neon bumper strips that flare electric bright on wall/corner hits!
  const corners=[[left,top,blue],[right,top,red],[left,bottom,blue],[right,bottom,red]];
  for(const [cx,cy,baseCol] of corners){
   let hot=0;
   for(const bh of bumperHits)if(Math.hypot(bh.x-cx,bh.y-cy)<165)hot=Math.max(hot,1-bh.age/bh.dur);
   c.save();
   const sx=cx===left?1:-1,sy=cy===top?1:-1;
   c.strokeStyle=hot>.05?'#ffffff':baseCol+'88';c.lineWidth=hot>.05?6+hot*4:4;c.lineCap='round';
   c.beginPath();c.moveTo(cx+sx*42,cy);c.quadraticCurveTo(cx,cy,cx,cy+sy*42);c.stroke();
   if(hot>.05){
    c.globalAlpha=hot*.85;c.strokeStyle=baseCol;c.lineWidth=14*hot;
    c.beginPath();c.moveTo(cx+sx*46,cy);c.quadraticCurveTo(cx,cy,cx,cy+sy*46);c.stroke()
   }
   c.restore()
  }
  // Wall impact neon shockglow segments
  for(const bh of bumperHits){
   const fade=1-bh.age/bh.dur;
   c.save();c.globalAlpha=fade;
   if(bh.side==='T'||bh.side==='B'){
    const span=46+bh.age*120;
    L(bh.col,10*fade,bh.x-span,bh.y,bh.x+span,bh.y);
    L('#ffffff',3.5*fade,bh.x-span*.6,bh.y,bh.x+span*.6,bh.y)
   }else{
    const span=40+bh.age*110;
    L(bh.col,10*fade,bh.x,bh.y-span,bh.x,bh.y+span);
    L('#ffffff',3.5*fade,bh.x,bh.y-span*.6,bh.x,bh.y+span*.6)
   }
   c.restore()
  }

  // Inset twin launch rails and the two one-use trap lamps.
  for(const y of [top,bottom]){
   const sign=y===top?1:-1;
   rr(c,351,y-11,258,22,10,'#092d47','#135876',2);
   rr(c,354,y-8,252,16,8,'#049982',mint,2);
   for(let i=-6;i<=6;i++){
    const x=480+i*18;
    L((i+Math.floor(time*7))%4===0?'#fff':mint,3,x-5,y-sign*3,x,y+sign*2,x+5,y-sign*3)
   }
   if(spark&&Math.abs(spark.y-y)<45){
    c.save();c.globalAlpha=1-spark.t/.4;
    D(spark.x,y,12+spark.t*155,null,12+spark.t*155,'#009584',6);
    c.restore()
   }
  }
  for(const q of [me,bot]){
   if(!human(q))continue;
   const x=q===me?304:656;
   for(const y of [82,482]){
    rr(c,x-30,y-10,60,20,7,q.used?'#112741':'#0e514d',q.used?'#436882':mint);
    T(q.used?'USED':'TRAP',x,y+1,13,q.used?'#92a9bc':mint)
   }
  }
  // Flashing red goal strobe wave & neon expanding rings
  if(flash){
   c.save();c.globalAlpha=Math.pow(1-flash.age/1.18,1.7);
   const x=flash.x,y=flash.y;
   for(let j=0;j<3;j++){
    const radius=flash.age*430-j*68;
    if(radius>0)D(x,y,radius,null,radius,j===1?'#ff2e4c':flash.col,9)
   }
   c.restore()
  }

  // Blazing multi-layer puck motion trail!
  c.save();c.lineCap='round';
  for(let i=1;i<trail.length;i++){
   const [x,y,col]=trail[i],ratio=i/trail.length;
   c.globalAlpha=ratio*(fire||boost?.88:.65);
   L(col,4+ratio*(fire||boost?28:20),trail[i-1][0],trail[i-1][1],x,y);
   c.globalAlpha=ratio*(fire||boost?.95:.55);
   L(boost?'#e8fff9':fire?'#fff8b8':'#ffffff',1+ratio*(fire||boost?11:6),trail[i-1][0],trail[i-1][1],x,y)
  }
  c.restore();

  // High-speed smash spark streaks
  if(smashSparks.length){
   c.save();c.lineCap='round';
   for(const sp of smashSparks){
    const fade=1-sp.age/sp.dur;
    c.globalAlpha=fade;
    L(sp.col,3.2*fade,sp.x,sp.y,sp.x-sp.vx*.032,sp.y-sp.vy*.032);
    L('#ffffff',1.4*fade,sp.x,sp.y,sp.x-sp.vx*.018,sp.y-sp.vy*.018)
   }
   c.restore()
  }

  if(held)sight();
  // Tactile 3D arcade air hockey mallets (strikers)
  for(let [q,col] of [[me,blue],[bot,red]]){
   const full=q.charge===2,edge=full?gold:col;
   const x=q.x,y=q.y;
   D(x+2,y+6,m+2,'#0d264a55');
   if(full||q.glint>0){
    const radius=41+q.glint*25+1.8*Math.sin(12*time);
    D(x,y,radius,null,radius,'#18345a99',5);D(x,y,radius,null,radius,edge,3)
   }
   D(x,y,m,G(y-m,y+m,'#24355e','#111a36'),m,edge,5);
   D(x,y,27,G(y-27,y+27,'#ffffff',col,q===me?'#0d77b8':'#b81c45'));
   D(x,y+3,17,'#091d4a75');
   D(x,y-1,15.5,G(y-16,y+14,'#ffffff88',col,q===me?'#0e6ba6':'#9e183b'),15.5,'#ffffffaa',2);
   const dir=q===me?1:-1;
   L('#12254a',4,x-4*dir,y-8,x+5*dir,y,x-4*dir,y+8)
  }
  // Glossy 3D beveled arcade puck
  D(p.x+2,p.y+5,r,'#02406944');
  if(fire||boost)D(p.x,p.y,r+7+Math.sin(time*22)*2,boost?'#50ffcb44':'#ffae2955');
  D(p.x,p.y,r,G(p.y-r,p.y+r,'#2e4675','#101b38'),r,boost?mint:fire?gold:'#5582bd',3);
  D(p.x,p.y,10,boost?mint:fire?gold:'#1e325c',10,boost?'#ffffff':fire?'#ff9900':'#7398c9',2);
  D(p.x-5,p.y-6,4.5,'#ffffff66',2.2);

  // Crisp overhead arcade LED scoreboard
  rr(c,30,8,900,52,14,'#071022ee',strobeOn?'#ff3655':'#2f4b78',2);
  for(const q of [me,bot]){
   const home=q===me,col=home?blue:red,mx=home?206:604;
   const sx=home?44:768;
   rr(c,sx,14,148,40,10,'#0e1b36',col,1.8);
   T(home?(two?'P1':'BLUE'):(two?'P2':'RED'),sx+46,35,15,col);
   rr(c,sx+94,18,46,32,7,'#050a17',col+'66',1);
   txt(c,String(home?a:b),sx+117,35,24,col,'center',900);
   const full=q.charge===2;
   T(full?'STRIKE READY':'POWER',mx+75,24,13,full?gold:col);
   for(let i=0;i<2;i++)rr(c,mx+i*76,36,70,12,5,i<q.charge?(full?gold:col):'#ffffff1a',i<q.charge?'#ffffff88':'#ffffff30',1)
  }
  // Center LED status screen
  const statusCol=held?mint:boost?mint:fire?gold:strobeOn?'#ff526d':'#e8f6ff';
  const statusText=held?(two?(held.q===me?'P1':'P2')+' · ':'')+'AIM '+held.life.toFixed(1)+'s':
   boost?'TURBO BANK!':fire?'POWER STRIKE':rally>=2?rally+' HIT RALLY':'FIRST TO 5';
  rr(c,368,14,224,40,10,'#050c1d',statusCol,1.8);
  txt(c,statusText,480,35,16,statusCol,'center',800);

  if(held){
   T('Aim up or down   •   Push forward or lift to shoot   •   Mint rails boost banks',480,521,17,mint)
  }else if(two){
   T('P1   ·   W A S D',221,521,16,blue);T('P2   ·   ←  ↑  ↓  →',739,521,16,red);
   T('Block at home to trap',480,521,16,mint)
  }else T(me.charge===2?'Strike forward on gold   •   Mint rails boost banks':me.used?'Mint rails boost banks   •   Drive forward on gold to strike':'Block behind blue to trap   •   Bank off mint rails for a boost',480,521,17,me.charge===2?gold:'#e5f4ff');
  if(wait>0){
   rr(c,322,190,316,52,14,'#071128ee',flash?flash.col:'#64e9fe',2.5);
   txt(c,hint,480,217,24,flash?flash.col:'#ffffff','center',900);
   if(a!==5&&b!==5){
    const x=480+side*(41+6*Math.sin(10*time));
    L('#316c9e',5,x-side*9,272,x,282,x-side*9,292)
   }
  }
 }
 if(two)return {draw,update,touch:grab,cancel(){grips.fill(null)}};
 return {draw,update,cancel(){aim=null},pointer(type,x,y){if(type==='down'||aim)aim=type==='up'?null:{x,y}}}
}

// === spArchery ===
function spArchery(g){
 const {c,R,D,L,P,G,T,at,badge,ax,ay,action,award}=spTools(g);
 const colors=['#f9f6ee','#1f2a3d','#1cb4f5','#f2384c','#ffd23f'],mint='#60ffe0';
 const two=g.mode===1,team=['#72ebff','#ff9b93'],rounds=[[],[]],totals=[0,0];
 const hills=Array.from({length:37},(_,i)=>[i*29-36,rand(92,190)]);
 // Each duet shares the same track, weather, starting point and focus window.
 const names=['STILL','SLIDE','ARCH','ORBIT','WAVE','FIGURE 8'];
 const lanes=(two?[0,1,2,3,4,5]:[0,1,1,2,2,3,1,4,3,5,4,5]).map((kind,i)=>{
  const n=i*(two?2:1);
  return {kind,name:names[kind],dir:gameRoll()<.5?-1:1,
   reach:1-Math.floor(n/4)*.095,v:i?.42+n*.069:0,
   wind:i?(gameRoll()<.5?-1:1)*Math.round(rand(2,4+n)):0,
   mid:i?rand(229,248):229}
 });
 let x=480,y=219,tx=480,ty=229,time=0,swing=0,fly=0,player=0;
 let shot=0,total=0,delay=0,phase='aim',drag=false,held='',charge=0,focus=false;
 let axEnd,ayEnd,hitX,hitY,msg='',bulls=0,lane=lanes[0],{reach,wind}=lane;
 let twang=0,stickAge=0,lastGain=0,hitOffX=0,hitOffY=0;
 const ready=.42,limit=2.5,iceTime=3.6;
 let broken=false,ice=0,refund=false;
 const duration=()=>.46+(1-reach)*.74;
 // The lantern sits downwind so the required aim always fits on screen.
 function lamp(t){
  const side=wind<0?-1:1,q=t*(.74+lane.v*.94);
  return [480+side*(375+5*Math.sin(q*2)),224+(48+lane.v*25)*Math.sin(q)]
 }
 const radius=()=>32*reach;
 function point(t){
  const q=t*lane.v,a=Math.sin(q),k=lane.kind;
  return [480+lane.dir*a*(k===3?166:232),
   lane.mid+[0,0,69*(a*a-.5),44*Math.cos(q),33*Math.sin(3*q),49*Math.sin(2*q)][k]]
 }
 function target(){
  [tx,ty]=point(swing)
 }
 function resetDraw(){drag=false;held='';charge=0;focus=false}
 function next(){
  if(two){player=1-player;x=480;y=219}
  lane=lanes[two?Math.floor(shot/2):shot];
  broken=false;ice=0;({reach,wind}=lane);swing=0;phase='aim';lastGain=0;target()
 }
 function finishMatch(){
  const [a,b]=totals,bonus=rounds.map(list=>list.filter(n=>n===100).length);
  const diff=a-b||bonus[0]-bonus[1];
  const result=diff===0?'Draw':diff>0?'Player 1 wins!':'Player 2 wins!';
  g.over(result,a+' – '+b+(a===b?' · Bullseyes '+bonus[0]+' – '+bonus[1]:' · Six rounds'))
 }

 function release(){
  if(phase!=='aim')return;
  resetDraw();phase='shoot';fly=0;shot++;axEnd=x+wind*6;ayEnd=y+10;twang=.35;
  g.fx('shoot');g.note?.(52,.14,'triangle',.22)
 }
 function update(dt){
  time+=dt;
  twang=Math.max(0,twang-dt);
  if(phase==='result'){
   stickAge+=dt;
   delay-=dt;
   if(delay<=0){
    if(refund){
     refund=false;shot--;phase='aim';ice=iceTime;x=480;y=219
    }else if(shot<12)next();
    else if(two)finishMatch();
    else g.over('Range complete',bulls+' bullseyes · '+Math.round(total/1200*100)+'% accuracy')
   }
   return
  }
  if(held&&!g.down(held))release();
  if(phase==='aim'){
   if(held||drag)charge+=dt;
   focus=charge>=ready&&charge<limit;
   if(ice>0)ice=Math.max(0,ice-dt);
   const speed=focus?175:365;
   x=clamp(x+ax()*dt*speed,100,860);y=clamp(y+ay()*dt*speed,86,404)
  }
  // A shot released before the thaw holds the spell through impact.
  if(!ice)swing+=dt*(focus?.35:1);
  target();
  if(phase==='shoot'){
   fly=Math.min(1,fly+dt/duration());
   if(fly===1){
    hitX=axEnd;hitY=ayEnd;stickAge=0;
    const [lx,ly]=lamp(swing);
    if(!broken&&Math.hypot(hitX-lx,hitY-ly)<=radius()){
     broken=refund=true;phase='result';delay=.75;msg='FROZEN!  ·  FREE SHOT';lastGain=0;
     g.medal(0);g.fx('score');g.note?.(81,.26,'sine',.28);g.shake(3);
     g.ring?.(lx,ly,'#74fbff',95);
     g.burst(lx,ly,'#ccffff',23);g.burst(lx,ly,'#39cfff',16);
     g.burst(tx,ty,'#a7f9ff',24);return
    }
    const distance=Math.hypot(hitX-tx,hitY-ty),ring=Math.floor(distance/(10*reach));
    const gain=clamp(10-ring,0,10)*10;
    lastGain=gain;hitOffX=(hitX-tx)/reach;hitOffY=(hitY-ty)/reach;
    const ringNum=gain/10;
    msg=gain===100?'BULLSEYE 10!':gain?ringNum+' RING  ·  +'+gain:'MISS';
    if(gain===100){
     bulls++;
     if(ice)g.medal(1);
     if(!ice&&lane.kind>=4)g.medal(2);
     g.flash?.('#ffe87a',.24);
     g.ring?.(hitX,hitY,'#ffd23f',115);
     g.hitstop?.(.03);
     g.chord?.([64,68,71,76,79],.46,'triangle',.32)
    }else if(gain>=80){
     g.ring?.(hitX,hitY,'#f2384c',68);
     g.note?.(72,.2,'triangle',.24)
    }else if(gain>0){
     g.note?.(58+ringNum,.14,'triangle',.2)
    }else g.note?.(40,.14,'sine',.16);
    total+=gain;
    if(two){totals[player]+=gain;rounds[player].push(gain);g.score(Math.max(...totals))}
    else{rounds[0].push(gain);g.score(total)}
    g.fx('hit');g.shake(gain===100?4.5:1.2);
    if(gain)award(tx,ty-69,'+'+gain);
    phase='result';delay=gain===100?(two?1.35:1.15):(two?1.16:.9)
   }
  }
 }
 function arrow(a,b,s,wobble=0){
  at(a,b,Math.atan2(500-b,480-a)+wobble,()=>{
   // Carbon fiber shaft + metallic highlight
   L('#231d29',6.2*s,0,0,88*s,0);L('#ffd99a',2.2*s,4*s,-1*s,84*s,-1*s);
   // Machined steel field point
   P('#cbd7e6',-8*s,0,11*s,-4.5*s,11*s,4.5*s);
   P('#586a82',-8*s,0,11*s,0,11*s,4.5*s);
   // Tri-vane Olympic feathered fletching (crimson + white feather vanes with quills)
   P('#e83148',58*s,-1*s,71*s,-10*s,90*s,-9.5*s,82*s,-1*s);
   P('#e83148',58*s,1*s,71*s,10*s,90*s,9.5*s,82*s,1*s);
   P('#fff7e8',63*s,0,74*s,-4.5*s,88*s,-4*s,84*s,0,88*s,4*s,74*s,4.5*s);
   L('#ffd66b',1.6*s,62*s,-2*s,86*s,-7*s);
   L('#ffd66b',1.6*s,62*s,2*s,86*s,7*s);
   // Bright nock cap
   D(89*s,0,2.6*s,'#ffe066')
  })
 }
 function windSock(u){
  // Multi-segment fluttering animated Olympic wind-sock ribbon
  D(u,388,42,'#18384965',7);
  L('#2d3c4c',7,u,388,u,164);L('#7f94a8',2,u-1.5,386,u-1.5,166);
  D(u,162,6.5,'#ffde8e',6.5,'#5a3f1a',1.5);
  const mag=Math.abs(wind),s=Math.sign(wind)||1;
  const segs=5,segLen=mag?7.5+mag*1.45:5.5;
  const droop=mag?Math.max(1.5,14-mag*1.25):16;
  const pts=[];
  let px=u+s*4,py=174;
  pts.push([px,py,11]);
  for(let k=1;k<=segs;k++){
   const flutter=mag?Math.sin(time*(5.5+mag*.95)-k*1.15)*(1.8+mag*.45)*k*.38:Math.sin(time*2-k)*.8;
   px+=s*segLen;
   py+=droop*.42+flutter;
   pts.push([px,py,11-k*1.35])
  }
  // Guy collar holding mouth of sock
  L('#cbd5e1',2,u,166,pts[0][0],pts[0][1]-10);
  L('#cbd5e1',2,u,182,pts[0][0],pts[0][1]+10);
  for(let k=0;k<segs;k++){
   const [x0,y0,w0]=pts[k],[x1,y1,w1]=pts[k+1];
   const col=k%2===0?'#ed3442':'#fff8eb';
   P(col,x0,y0-w0,x1,y1-w1,x1,y1+w1,x0,y0+w0);
   L('#19283a44',1,x0,y0-w0,x1,y1-w1);
   L('#19283a44',1,x0,y0+w0,x1,y1+w1)
  }
 }
 function windBadge(bx,by,bw){
  // Crisp Olympic Wind Vector Readout gauge
  rr(c,bx,by,bw,40,13,'#07172ee6','#ffeb9a88',1.6);
  const cx=bx+36,cy=by+20;
  D(cx,cy,14,'#0d2647',14,'#6ec8e8',1.5);
  if(wind===0){
   D(cx,cy,4,'#93f5d0')
  }else{
   const s=Math.sign(wind),len=6+Math.min(6,Math.abs(wind)*.65);
   L('#ffeb9a',2.8,cx-s*len,cy,cx+s*len,cy);
   P('#ffeb9a',cx+s*(len+3),cy,cx+s*(len-3),cy-4.5,cx+s*(len-3),cy+4.5)
  }
  T('WIND  '+(wind>0?'→ ':wind<0?'← ':'CALM ')+(wind?Math.abs(wind)+' m/s':'0 m/s'),bx+bw/2+15,cy+1,16,Math.abs(wind)>=8?'#ffa873':'#ffeb9a')
 }
 function snowflake(a,b,r){
  for(let j=0;j<6;j++)at(a,b,j*Math.PI/3,()=>{
   L('#f3ffff',2,0,0,r,0);
   L('#f3ffff',2,r*.84,-r*.23,r*.62,0,r*.84,r*.23)
  })
 }
 function lantern(){
  const [a,b]=lamp(swing),r=radius(),h=b-r;
  D(a,b,r+13+3*Math.sin(time*5),'#acffff59');
  D(a,b,r+6,'#b0ffff66',r+6,'#ffffffbc',1.6);
  D(a,h-6,7,null,7,'#20375b',4);
  rr(c,a-r*.6,h-5,1.2*r,10,4,'#f3c46a','#15284b',3);
  D(a,b,r,G(h,b+r,'#8ffffc','#0cb1d7','#1750ab'),r,'#14305b',4);
  D(a,b,r-4,null,r-4,'#83fcff',2);
  D(a,b,r*.65,'#0051926b');
  P('#ffe098',a-9,b+r-3,a+9,b+r-3,a,b+r+7);
  L('#ed4e37',4,a,b+r+7,a+wind*.45,b+r+16,a+wind*.7,b+r+19);
  snowflake(a,b,r*.57);
  const w=124,cx=a>480?889:71;
  rr(c,cx-w/2,b+r+24,w,29,9,'#092246ee','#79edff',1.5);
  T('FREEZE  + 1',cx,b+r+39,17,'#b6ffff')
 }
 function preview(){
  const [lx]=lamp(swing),aimLamp=!broken&&Math.abs(x+wind*6-lx)<102;
  const route=aimLamp?lamp:point;
  for(let i=1;i<=6;i++){
   const [a,b]=route(swing+duration()*i/6);
   if(i<6)D(a,b,3,'#cbfbff',3,'#18304f',1.4);
   else {
    D(a,b,10,null,10,'#18304f',5);D(a,b,10,null,10,'#fff',2);
    D(a,b,2,'#fff',2,'#18304f',1)
   }
  }
 }
 function drawRecurveBow(bx,by,rot,tension,vib){
  // Realistic Olympic carbon-alloy recurve bow with flexing limbs & stabilizer
  at(bx,by,rot,()=>{
   const flex=tension*26,tipX=146-tension*14,tipY=26+flex*.55;
   const strY=40+tension*38+(vib>0?Math.sin(vib*95)*11*(vib/.35):0);
   // Bowstring
   L('#fff6cc',2.2,-tipX,tipY,0,strY,tipX,tipY);
   // S-curved recurve limbs (left & right)
   for(const s of [-1,1]){
    c.beginPath();
    c.moveTo(s*24,-36-tension*8);
    c.bezierCurveTo(s*88,-58-tension*12,s*(124-tension*8),-12+flex*.3,s*tipX,tipY);
    c.lineWidth=11;c.strokeStyle='#1b273b';c.stroke();
    c.lineWidth=4.5;c.strokeStyle='#e3e9f2';c.stroke();
    // Recurve limb tip nock groove
    D(s*tipX,tipY,4,'#ffd24d',4,'#1b273b',1.2)
   }
   // Sculpted alloy riser handle & center sight bridge
   rr(c,-28,-46-tension*8,56,22,7,'#1d3557','#64b5f6',2);
   R(-8,-42-tension*8,16,14,'#d93848');
   // Forward stabilizer rod & damper weight
   L('#182438',5,0,-46-tension*8,0,-74-tension*8);
   D(0,-75-tension*8,5,'#ffd23f',5,'#182438',1.5)
  })
 }
 function draw(){
  R(0,0,960,540,G(0,311,'#3da8e0','#c4edee','#ffe6ac'));
  D(794,106,52,'#fff4bb');
  for(let i=0;i<6;i++){
   const a=(i*193+time*(7+wind*1.4))%1160-120,b=73+i%4*42;
   rr(c,a,b,115,11,7,'#fff8ea90');rr(c,a+34,b-12,54,20,10,'#fff8ea88')
  }
  // Ambient wind streaks drifting in the breeze
  if(wind){
   c.save();c.globalAlpha=Math.min(.55,Math.abs(wind)*.055);
   for(let j=0;j<10;j++){
    const wx=((j*117+time*wind*24)%1040+1040)%1040-40,wy=96+(j*41)%210;
    L('#ffffff',1.8,wx,wy,wx+wind*5.5,wy+Math.sin(time*4+j)*2)
   }
   c.restore()
  }
  for(const [a,h] of hills){
   P('#6296a3',a-135,336,a,291-h,a+132,336);
   P('#b8dcd9',a-25,329-h,a,291-h,a+31,339-h,a+7,323-h,a-8,331-h)
  }
  R(0,280,960,260,G(280,540,'#8eba62','#41a461','#19604c'));
  for(const [a,h] of hills){
   P('#266962',a-42,292,a,302-h*.67,a+41,292);P('#368577',a-29,260,a,277-h*.67,a+33,260)
  }
  for(let i=0;i<38;i++){
   const a=i*33,b=354+(i*237)%137;
   L('#d4f08044',3,a-20,b,a+22,b)
  }

  // Fluttering animated Olympic wind-socks and wheeled target carriage on a steel rail.
  windSock(30);windSock(930);
  R(0,392,960,8,'#284352');R(0,392,960,2,'#d1e5db');
  D(tx,401,112,'#184b40a1',12);
  for(const s of [-1,1]){
   const u=tx+s*72;
   L('#56392e',15,tx+s*28,ty,u,380);
   L('#d29657',6,tx+s*28,ty,u,380);
   D(u,382,11,'#1d3349');D(u,382,5,'#ccdede')
  }
  rr(c,tx-92,367,184,12,5,'#784933','#442b28',2);

  // Crisp 10-ring Olympic target mounted on woven straw buttress
  D(tx,ty+6,112*reach,'#3b251c');
  D(tx,ty,110*reach,'#b0793d',110*reach,'#e8b86b',2.5);
  D(tx,ty,105*reach,null,105*reach,'#82512288',2);
  for(let i=0;i<10;i++){
   const rrRad=(100-10*i)*reach,col=colors[Math.floor(i/2)];
   const ringStroke=i===2||i===3?'#ffffff66':'#14203099';
   D(tx,ty,rrRad,col,rrRad,ringStroke,1.3)
  }
  // Inner Olympic X-ring and center crosshair
  D(tx,ty,5*reach,null,5*reach,'#855a0888',1);
  L('#402a08',1.2,tx-3*reach,ty,tx+3*reach,ty);
  L('#402a08',1.2,tx,ty-3*reach,tx,ty+3*reach);

  if(!broken)lantern();
  if(ice||refund){
   const r=107*reach;
   D(tx,ty,r,'#50ddff20',r,'#a8ffff',7);
   for(let j=0;j<16;j++)at(tx,ty,j*Math.PI/8,()=>{
    const tip=r+(j%2?11:19);
    P('#bfffff',r-1,-9,tip,0,r-1,9);P('#47b8ff',r,0,tip,0,r,8)
   });
   for(let j=0;j<5;j++){
    const a=j*1.257+time*.25;
    snowflake(tx+Math.cos(a)*(r+22),ty+Math.sin(a)*(r+22),8)
   }
   if(phase==='aim'){
    rr(c,338,403,284,37,10,'#08204bee','#74fbff',2);
    rr(c,345,431,270*ice/iceTime,5,2,'#7cfbff');
    T('FREE SHOT   ·   '+ice.toFixed(1)+' s',480,419,18,'#b4fcff')
   }
  }
  if(focus&&!ice&&phase==='aim')preview();
  if(phase==='shoot'){
   // Parabolic flight trajectory with wind drift curve & fletching foreshortening
   const a=480+(axEnd-480)*fly-wind*18*Math.sin(Math.PI*fly)*(1-fly);
   const b=478+(ayEnd-478)*fly-Math.sin(Math.PI*fly)*54;
   for(let j=1;j<=9;j++){
    const f=fly-j*.018;
    if(f>0){
     const pa=480+(axEnd-480)*f-wind*18*Math.sin(Math.PI*f)*(1-f);
     const pb=478+(ayEnd-478)*f-Math.sin(Math.PI*f)*54;
     D(pa,pb,Math.max(1,4.8-j*.46),ice?'#7bffffbb':'#fff2c499')
    }
   }
   arrow(a,b,2.05-1.49*fly)
  }else if(phase==='result'&&!refund){
   const wobble=Math.sin(stickAge*52)*Math.exp(-stickAge*7.5)*.14;
   D(hitX,hitY,3.5,'#142030');
   arrow(hitX,hitY,.56,wobble);
   D(hitX,hitY,8,null,8,'#0f2946',3.5);D(hitX,hitY,8,null,8,lastGain===100?'#ffd23f':'#fff',2)
  }
  // Recurve bow visible during aim AND post-release string twang
  if(phase==='aim'||twang>0){
   const bx=480+(x-480)*.48,by=483+(y-230)*.09;
   const tension=phase==='aim'?Math.min(charge/ready,1):0;
   drawRecurveBow(bx,by,(x-480)/690,tension,twang);
   if(phase==='aim'){
    arrow(bx+(x-bx)*.36,by-96+26*tension,1.75);
    for(let i=0;i<2;i++){
     const col=i?focus?mint:'#fff':'#142844',w=i?2:5;
     D(x,y,19,null,19,col,w);
     for(let s of [-1,1]){L(col,w,x+10*s,y,x+28*s,y);L(col,w,x,y+10*s,x,y+28*s)}
    }
    D(x,y,3,'#fff',3,'#122447',1);
    if(focus){
     const xx=x+wind*6,yy=y+10;
     L('#122447',4,x,y,xx,yy);L(mint,2,x,y,xx,yy);
     for(const w of [6,3])L(w===6?'#122447':mint,w,xx-8,yy,xx,yy-8,xx+8,yy,xx,yy+8,xx-8,yy)
    }
    rr(c,18,479,205,46,12,'#081930ed','#85cbd675');
    const label=focus?'FOCUS':charge>=limit?'SPENT':charge?'DRAW':'HOLD',bar=focus?mint:charge>=limit?'#ff8769':'#ffdf8f';
    T(label,63,503,16,bar);
    rr(c,103,498,105,9,4,'#ffffff34');
    const fill=focus?(limit-charge)/(limit-ready):charge>=limit?0:tension;
    if(fill>0)rr(c,103,498,105*fill,9,4,bar)
   }
  }
  // Dramatic "BULLSEYE 10!" Olympic TV Zoom-Inset Flash
  if(phase==='result'&&!refund&&lastGain===100){
   const pop=Math.min(1,stickAge/.16);
   const zx=128,zy=236,zr=62;
   c.save();c.translate(zx,zy);c.scale(.72+.28*pop,.72+.28*pop);
   D(0,0,zr+10,'#ffd23f44');
   D(0,0,zr+4,'#07172eee',zr+4,'#ffd23f',3.5);
   c.save();c.beginPath();c.arc(0,0,zr,0,Math.PI*2);c.clip();
   D(0,0,zr,'#f2384c');
   D(0,0,zr*.74,'#ffd23f',zr*.74,'#6e4a05',1.5);
   D(0,0,zr*.37,null,zr*.37,'#6e4a0588',1.2);
   L('#402a08',1.2,-8,0,8,0);L('#402a08',1.2,0,-8,0,8);
   const px=clamp(hitOffX*2.4,-zr*.5,zr*.5),py=clamp(hitOffY*2.4,-zr*.5,zr*.5);
   D(px,py,5,'#142030',5,'#fff',2);
   c.restore();
   rr(c,-74,zr-6,148,28,9,'#07172ef2','#ffd23f',2);
   txt(c,'BULLSEYE 10!',0,zr+9,15,'#ffd23f','center',900);
   c.restore()
  }
  if(!two){
   rr(c,759,456,182,68,12,'#10172fe8','#85cbd675');
   for(let i=0;i<12;i++){
    const n=rounds[0][i],u=776+i%6*29,w=475+29*Math.floor(i/6);
    if(i===shot&&phase==='aim')D(u,w,13,'#36668b',13,mint,1);
    T(n==null?'·':n,u,w,n===100?14:16,n===100?'#ffdf69':n==null?'#a0b3cf':'#fff')
   }
  }
  if(two){
   const index=Math.floor((shot-(phase==='aim'?0:1))/2);
   for(let k=0;k<2;k++){
    const active=k===player,base=k===0?16:686;
    rr(c,base,12,258,62,12,'#10172fe8',active?team[k]:'#91a8c4',active?3:1);
    T('P'+(k+1)+(active?'   ·   SHOOTER':''),base+15,30,16,team[k],'left');
    T(totals[k],base+243,30,20,team[k],'right');
    for(let j=0;j<6;j++){
     const n=rounds[k][j],xx=base+29+j*40;
     if(active&&index===j)rr(c,xx-17,44,34,23,6,'#ffffff21');
     T(n??'·',xx,56,16,n===100?'#ffdf69':n===undefined?'#8399c3':'#fff')
    }
   }
   badge('R'+(index+1)+' / 6   ·   '+lane.name,364,232,'#fff',8);
   windBadge(360,52,240);
   if(phase==='result')badge('P'+(player+1)+'   ·   '+msg,336,288,lastGain===100?'#ffd23f':team[player],437)
  }else{
   badge(lane.name+'   ·   '+Math.min(12,shot+(phase==='aim'?1:0))+' / 12',19,214);
   windBadge(354,16,252);
   badge(bulls+'  BULLSEYES',758,183);
   if(phase==='result'){
    rr(c,328,432,304,46,14,'#07172eef',lastGain===100?'#ffd23f':'#9ecae6',lastGain===100?2.6:1.6);
    txt(c,msg,480,456,lastGain===100?24:19,lastGain===100?'#ffd23f':'#fff2cc','center',900)
   }
  }
 }
 return {draw,update,cancel:resetDraw,key(k){
  if(phase==='aim'&&action(k)&&!drag&&!held)held=k
 },pointer(type,a,b){
  if(phase!=='aim'||held)return;
  if(type==='down')drag=true;
  if(drag){
   x=clamp(a,100,860);y=clamp(b,86,404);
   if(type==='up')release()
  }
 }}
}

// === spSki ===
function spSki(g){
 const {c,R,D,L,P,T,G,badge,ax,at,award}=spTools(g);
 const py=151,cup=g.mode===1;
 // X, optional gold gate X, ice on approach. Repeatable lines in Cup.
 const route=[[376],[492,710],[635,0,1],[418],[333],[444,224],[611],[504,0,1],[355,573],
   [390],[572],[538,752],[415,0,1],[276],[441,228],[619],[498,0,1],[391,605]];
 let x=480,v=0,time=0,pace=196,run=0,aim=null,next=489,center=480;
 let gates=[],trees=[],trail=[],sprays=[],combo=0,count=0,lives=3,total=0,flash=0;
 let spawned=0,passed=0,golds=0,icy=false;
 let air=null,shield=false,landings=0;
 const jumpLength=186,ringDistance=93;
 const splitScale=[64,67,69,71,74,76,79,81,83,86];
 function spawnSpray(px,pyWorld,vx,vy,rad,iceMode){
  sprays.push({x:px,y:pyWorld,vx,vy,r:rad,age:0,dur:.38+Math.random()*.22,ice:iceMode});
  if(sprays.length>140)sprays.shift()
 }
 function populate(){
  while(next<run+870&&(!cup||spawned<route.length)){
   const n=spawned++,w=cup?98-1.7*n:Math.max(64,102-n*1.14),tight=Math.max(46,w*.57);
   const last=center;
   let bonus=0,ice=false;
   if(cup){
    [center,bonus=0,ice=false]=route[n]
   }else if(n%3===1){
    const side=center<380?1:center>580?-1:gameRoll()<.5?1:-1;
    center=clamp(center+side*rand(-45,54),side<0?397:250,side<0?710:563);
    bonus=center+side*227
   }else{
    ice=n>1&&n%6===3;
    center=clamp(center+rand(-208,208),205,755);
    if(!n)center=480+(gameRoll()<.5?-1:1)*rand(80,128)
   }
   const gate={x:center,y:next,w,bonus,tight,ice,passed:false,n};
   // A kicker on the approach to ice lets the skier fly above the slippery patch.
   if(!bonus&&(ice||n%3===0)){
    const side=n%2===0?-1:1;
    const lip=last*.56+center*.44+(n?side*45:0);
    gate.jump={lip,star:(lip+center)*.5+(n?side*22:0),
      radius:Math.max(30,w*.44),checked:false,caught:false};
   }
   gates.push(gate);
   const left=Math.min(center-w,bonus?bonus-tight:960);
   const right=Math.max(center+w,bonus?bonus+tight:0);
   for(let side of [-1,1]){
    const room=side<0?left-111:850-right;
    if(room<115)continue;
    const tx=(side<0?left:right)+side*(110+(room-110)*(cup?(.21*n+.5)%1:gameRoll()));
    trees.push({x:tx,y:next+(cup?24:rand(-20,45)),hit:false})
   }
   next+=cup?313+(n%3)*16:rand(302,355)
  }
 }
 populate();
 function miss(label){
  if(flash)return;
  if(shield){
   shield=false;flash=.59;g.fx('hit');g.note?.(60,.2,'triangle',.22);g.burst(x,py,'#ad6dff',28);g.ring?.(x,py,'#ad6dff',72);
   g.popup(x,py-31,'Shield save','#ebd8ff');return
  }
  lives--;combo=0;flash=.64;g.shake(6);g.fx('boom');g.note?.(38,.24,'sawtooth',.2);g.burst(x,py,'#69acd5',24);g.popup(x,py-30,label,'#ff5876');
  if(!lives)g.over('Run complete',count+' gates · '+Math.floor(run/9)+' m')
 }
 function update(dt){
  time+=dt;flash=Math.max(0,flash-dt);
  icy=!air&&gates.some(a=>a.ice&&a.y-run-py<206&&a.y-run-py>16);
  const k=ax(),turn=k||(aim===null?0:clamp((aim-x-v*(icy?.14:.04))/66,-1,1));
  v+=(turn*493-v)*(1-Math.exp(-dt*(icy?4:11)));
  x=clamp(x+v*dt,73,887);pace=cup?223+passed*8:Math.min(418,196+time*4.25);run+=pace*dt;
  const carve=Math.min(1,Math.abs(v)/340);
  trail.push({x,y:run,flying:!!air,carve});if(trail.length>150)trail.shift();
  // Lush carving powder snow-spray plumes kicked up off outside edge
  if(!air&&Math.abs(v)>75){
   const dir=-Math.sign(v),countSpray=Math.abs(v)>240?2:1;
   for(let s=0;s<countSpray;s++){
    spawnSpray(x+dir*11+(Math.random()-.5)*6,run+6,dir*(45+Math.abs(v)*.32+Math.random()*55),-35-Math.random()*50,3.5+carve*4.5+Math.random()*3,icy)
   }
  }
  for(let idx=sprays.length-1;idx>=0;idx--){
   const sp=sprays[idx];sp.age+=dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.vx*=.94;
   if(sp.age>=sp.dur)sprays.splice(idx,1)
  }
  populate();
  for(const gate of gates){
   if(gate.passed)continue;
   const dist=gate.y-run-py,j=gate.jump;
   if(j&&!j.checked&&dist<=jumpLength){
    j.checked=true;
    if(Math.abs(x-j.lip)<=49){
     air=gate;icy=false;g.burst(x,py,'#fff',16);g.ring?.(x,py,'#b693ff',64);g.fx('jump');g.note?.(67,.18,'triangle',.24)
    }
   }
   if(air===gate&&dist<=ringDistance&&!j.tried){
    j.tried=true;
    if(Math.abs(x-j.star)<=38){
     j.caught=true;g.medal(0);
     g.fx('score');g.chord?.([72,76,79],.26,'triangle',.26);g.burst(x,py-26,'#ffac13',22);g.ring?.(x,py-26,'#ffdc5f',74);
     total+=75;g.score(total);g.popup(x+(x>480?-85:85),py-12,'★ +75','#ffdc5f')
    }
   }
   if(dist>0)continue;
   if(air===gate){
    air=null;g.burst(x,py,'#fff',25);
    for(let s=0;s<14;s++){
     const ang=(s/14)*Math.PI*2;
     spawnSpray(x,run,Math.cos(ang)*(75+Math.random()*55),Math.sin(ang)*40,5+Math.random()*4,false)
    }
    if(j.caught&&Math.abs(x-gate.x)<=j.radius){
     landings++;j.stuck=true;
     j.bonus=shield?200:100;
     shield=true;g.ring?.(x,py,'#c49dff',84)
    }
   }
   gate.passed=true;passed++;
   const gold=gate.bonus&&Math.abs(x-gate.bonus)<gate.tight-6;
   if(gold||Math.abs(x-gate.x)<gate.w-6){
    count++;combo++;let pts=(50+Math.min(combo,12)*10)*(gold?2:1),label='';
    if(gold&&++golds%2===0){
     if(lives<3){lives++;label='  +1 LIFE'}else pts+=200
    }
    if(gold&&golds===2)g.medal(1);
    if(j&&j.stuck){
     pts+=j.bonus;
     label=j.bonus===100?'  SHIELD':'  PERFECT'
    }
    gate.gold=gold;gate.clear=true;
    total+=pts;g.score(total);
    // Crisp World Cup split-time chime ascending with combo
    const noteMidi=splitScale[Math.min(splitScale.length-1,combo-1)];
    if(gold||(j&&j.stuck)){
     g.chord?.([noteMidi,noteMidi+4,noteMidi+7],.28,'triangle',.28);
     g.ring?.(x,py,gold?'#ffdf47':'#c49dff',74)
    }else{
     g.note?.(noteMidi,.18,'triangle',.24);
     g.ring?.(x,py,gate.n%2?'#4da3ff':'#ff5e7b',48)
    }
    award(x,py-23,'+'+pts+label,gold?'#ffdf47':j&&j.stuck?'#f4e4ff':'#8efaff')
   }else miss('Missed gate');
   if(!lives)return;
   if(cup&&passed===route.length){
    if(count===passed&&landings>=3)g.medal(2);
    g.chord?.([60,64,67,72,76],.5,'triangle',.3);
    g.over(count===passed?'Flawless descent':'Cup complete',count+'/'+passed+' gates · '+golds+' gold · '+landings+' star landings');return
   }
  }
  for(const tree of trees)if(!tree.hit&&Math.hypot(tree.x-x,tree.y-run-py)<29){tree.hit=true;miss('Crash')}
  while(gates.length&&gates[0].y<run-60)gates.shift();
  while(trees.length&&trees[0].y<run-148)trees.shift()
 }
 function pine(x,y,z){
  // Sun-dappled alpine evergreen with long cast alpine shadow & sunlit right boughs
  P('#6f9ec958',x-4*z,y-3*z,x+42*z,y+12*z,x+14*z,y+18*z,x-14*z,y+4*z);
  R(x-5*z,y-21*z,10*z,22*z,'#4e3c36');
  for(let i=0;i<3;i++){
   const w=z*(32-i*6.2),b=y-(11+i*17)*z;
   // Deep spruce left shade
   P('#12465e',x-w,b,x,b-46*z,x+w*.1,b);
   // Sun-dappled warm pine right foliage
   P('#1e6e7d',x,b-46*z,x+w,b,x-w*.1,b);
   P('#4ea59e88',x+2*z,b-44*z,x+w*.86,b-4*z,x+w*.22,b-6*z);
   // Fluffy snow-laden upper bough cap
   P('#edf7ff',x-w*.72,b-14*z,x,b-47*z,x+w*.72,b-14*z,x+w*.18,b-22*z,x,b-18*z,x-w*.2,b-23*z);
   // Warm sunlit golden rim highlight on right snow edge
   L('#fffbe3cc',2.2*z,x+2*z,b-44*z,x+w*.65,b-16*z)
  }
 }
 function iceSheet(y){
  const b=y-206;
  R(0,b,960,190,G(b,b+190,'#a1e9ff','#70c1f5','#83d2ff','#bcf3ff'));
  for(let j=0;j<15;j++){
   const a=j*79-140;
   P('#ffffff30',a,b,a+39,b,a+172,b+190,a+127,b+190);
   L('#efffffaa',2,a+64,b+31,a+116,b+106)
  }
  for(let dy of [0,189])L('#ecffff',4,0,b+dy,960,b+dy);
  for(let a of [115,845]){
   D(a,b+94,27,'#318cd750');
   for(let k=0;k<6;k++)at(a,b+94,k*Math.PI/3,()=>{
    L('#fff',2.5,0,0,0,19);L('#fff',2.5,-5,10,0,14,5,10)
   })
  }
 }
 function flags(a,y,w,gate,gold){
  // Authentic World Cup alternating Red & Cobalt Blue slalom gates (+ Gold bonus gates)
  const gateCol=gold?'#ffad0a':(gate.n%2?'#1d78f2':'#ef2e52');
  const col=gate.passed?(gate.clear&&!!gate.gold===gold?'#159e8d':'#7b899d'):gateCol;
  L('#ffffffdd',10,a-w,y,a+w,y);
  L(col,5,a-w,y,a+w,y);
  if(gold){
   D(a,y,19,'#694122',19,'#fff',3);
   P('#ffcd22',a-12,y,a,y-13,a+12,y,a,y+13);
   P('#fff7aa',a-12,y,a,y-13,a,y+5)
  }else D(a,y,6,'#fff',6,col,3);
  for(let s of [-1,1]){
   const tx=a+s*w;
   // Snow mound & cast shadow at slalom pole base
   D(tx+7,y+2,13,'#537bb366',5);
   D(tx,y+2,8,'#ffffff');
   // Hinged racing slalom pole
   L('#122a4d',5.5,tx,y-60,tx,y);
   L('#ffffffcc',1.5,tx-1,y-58,tx-1,y-2);
   // Multi-segment flapping slalom banner cloth
   const span=gate.bonus?28:46,ph=time*8.5+s*1.2+gate.n;
   const m1=Math.sin(ph)*2.6,m2=Math.sin(ph-1.2)*4.8;
   P(col,tx,y-58,tx+s*span*.5,y-55+m1,tx+s*span,y-52+m2,tx+s*(span-3),y-24+m2,tx+s*span*.5,y-27+m1,tx,y-29);
   // Crisp white horizontal racing stripe across flag
   L('#ffffffdd',4,tx+s*4,y-43,tx+s*span*.5,y-41+m1,tx+s*(span-2),y-38+m2);
   D(tx,y-59,3.5,'#fff')
  }
 }
 function kicker(gate,y){
  const j=gate.jump,lip=y-jumpLength,sy=y-ringDistance;
  const color=j.caught?'#118da4':'#713deb';
  c.setLineDash([8,11]);
  L('#8350e68f',5,j.lip,lip,j.star,sy,gate.x,y);
  c.setLineDash([]);
  at(j.lip,lip,0,()=>{
   P('#4278a655',-50,-40,56,-40,65,11,-48,11);
   P('#362080',-48,-47,48,-47,55,7,-55,7);
   P(G(-46,0,'#b693ff','#6a23cc'),-47,-47,47,-47,53,0,-53,0);
   for(const s of [-1,1]){
    L('#5927b7',8,45*s,-46,51*s,0);
    L('#fff',4,45*s,-46,51*s,0)
   }
   for(const d of [-38,-21])L('#fff',7,-24,d,0,d+10,24,d);
   L('#34f7ef',4,-52,1,52,1)
  });
  if(!j.tried){
   D(j.star,sy,37,'#35509644',8);
   at(j.star,sy-24,0,()=>{
    D(0,0,36,'#4b2e9a',23,'#fff',4);
    D(0,0,36,null,23,'#ae78ff',6);
    const p=[];
    for(let i=0;i<10;i++){
     const a=i*Math.PI/5,r=(i%2?10:21)+Math.sin(time*7);
     p.push(r*Math.sin(a),-r*Math.cos(a))
    }
    P('#ffcc2a',...p);P('#fff8ad',0,-19,5,-6,0,0,-6,-6)
   })
  }
  if(!gate.passed){
   const a=gate.x,w=j.radius;
   L('#fff',16,a-w,y,a+w,y);
   L(color,10,a-w,y,a+w,y);
   for(const s of [-1,1])L(color,6,a+s*w,y-9,a+s*w,y+9)
  }
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#b5d4f7','#edf9ff','#d2e4fc'));
  // Warm slanting alpine sunbeams across the powder slope
  for(let k=0;k<4;k++){
   const bx=120+k*235;
   P('#fffbe81c',bx,0,bx+95,0,bx-85,540,bx-180,540)
  }
  for(const gate of gates)if(gate.ice)iceSheet(gate.y-run);
  // Crisp snow surface contours & sunlit diamond sparkles
  for(let j=0;j<24;j++){
   const y=((j*53-run*.98)%680+680)%680-68;
   const a=(j*313+92)%817+71;
   L('#ffffffaa',2.6,a,y,a+11,y+24);
   if(j%3===0){
    const gl=1.5+1.5*Math.sin(time*6+j);
    L('#ffffff',1.4,a-gl,y,a+gl,y);L('#ffffff',1.4,a,y-gl,a,y+gl)
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    const y=(j*75-run%750+750)%750-41;
    pine(480+s*(450-20*Math.sin(j)),y,1.3)
   }
  }
  for(const s of [-1,1]){
   const a=480+s*409;
   L('#5780b77a',3,a,0,a,540);
   for(let j=0;j<6;j++){
    const y=j*110-run%110;
    L('#fff',5,a,y,a,y+51)
   }
  }
  // Dual ski tracks deeply etched into the snow slope with sunlit rim & carved shadow
  for(let i=2;i<trail.length;i+=2){
   const a=trail[i-2],b=trail[i];
   if(!a.flying&&!b.flying){
    const y0=py+a.y-run,y1=py+b.y-run,w=2.5+b.carve*2.6;
    for(let s of [-1,1]){
     L('#ffffffbb',w+2.4,a.x+9*s+1.5,y0,b.x+9*s+1.5,y1);
     L('#6a9ad499',w,a.x+9*s,y0,b.x+9*s,y1)
    }
   }
  }
  // Lush carving powder snow-spray plumes
  for(const sp of sprays){
   const fade=1-sp.age/sp.dur,syPos=py+sp.y-run;
   if(syPos<-30||syPos>560)continue;
   const rad=sp.r*(.75+sp.age*1.9);
   c.save();c.globalAlpha=fade*.82;
   D(sp.x,syPos,rad,sp.ice?'#b3f4ff':'#ffffff');
   D(sp.x+1.5,syPos+1.5,rad*.6,sp.ice?'#5fd8ff66':'#c8e2fa66');
   c.restore()
  }
  for(const tree of trees)pine(tree.x,tree.y-run,1);
  for(const gate of gates){
   const y=gate.y-run;
   if(y>800)continue;
   if(cup&&gate.n===route.length-1){
    for(let k=0;k<42;k++)for(let r=0;r<2;r++)R(81+19*k,y+10+r*14,19,14,(r+k)%2?'#fff':'#204474')
   }
   flags(gate.x,y,gate.w,gate,false);
   if(gate.jump)kicker(gate,y);
   if(gate.bonus)flags(gate.bonus,y,gate.tight,gate,true)
  }
  const phase=air?clamp(1-(air.y-run-py)/jumpLength,0,1):0;
  const lift=Math.sin(Math.PI*phase);
  D(x+6+lift*9,py+7,24-lift*6,'#415e8c66',18-lift*4);
  if(air){
   L('#fff9',4,x-18,py-45,x-27,py-80);
   L('#fff9',4,x+19,py-42,x+25,py-74)
  }
  at(x,py-26*lift,-v*.00117+(air&&air.n%2?1:-1)*Math.PI*2*phase,()=>{
   c.scale(1+lift*.32,1+lift*.32);
   if(shield)D(0,0,36,'#915dff21',36,'#8042ef',3);
   for(let s of [-1,1]){
    L('#194073',7,10*s,-23,10*s,33);L('#25c7e2',5,10*s,17,10*s,31);
    L('#3565a5',3,s*20,1,s*33,-34);L('#183e6c',11,0,-3,s*20,5)
   }
   D(0,0,17,flash?'#ff526f':'#123562',20);D(0,7,13,'#ff763c');
   D(0,12,11,'#102343',8);D(0,14,8,'#6ff9fd',4)
  });

  // Crisp Alpine World Cup Downhill Speed & Telemetry HUD
  const kmh=Math.round(pace*.4),spdPct=clamp((pace-180)/245,0,1);
  rr(c,14,12,198,48,13,'#07172ce8','#67d7ff66',1.6);
  T(kmh+' km/h',74,28,17,kmh>=140?'#ffdf5e':'#8efaff');
  T(Math.floor(run/9)+' m',162,28,15,'#d4ebff');
  rr(c,24,44,178,7,3.5,'#ffffff22');
  rr(c,24,44,Math.max(8,178*spdPct),7,3.5,kmh>=140?'#ffad2e':'#4de8ff');

  badge((cup?passed+'/'+route.length:count)+' GATES  ×'+combo,222,202,'#9afafd',14);
  badge(shield?'◆  SHIELD  '+landings:'★  LANDED  '+landings,434,162,shield?'#8fffee':'#ebd6ff',14);
  badge('GOLD  '+golds%2+' / 2',606,144,'#ffdc5f',14);
  if(icy)badge('ICE',x>480?x-126:x+54,72,'#a5efff',py-20);
  rr(c,760,14,186,42,13,'#07172ce8','#ff9cb066',1.5);
  T('LIVES',802,36,14,'#ffced3');
  for(let i=0;i<3;i++)D(856+i*27,35,9,i<lives?'#ff4a6e':'#1c2e4a',9,i<lives?'#ffd4de':'#4a6382',1.6)
 }
 return {draw,update,pointer(type,a){if(type==='down'||aim!==null)aim=type==='up'?null:a}}
}

// === spRace ===
function spRace(g){
 const {c,R,D,L,P,T,G,at,badge,ax,ay,award,pi,tau}=spTools(g);
 const night=g.mode===1,radius=156,span=night?468:380,left=480-span/2,right=480+span/2;
 const path=new Path2D(),segments=[];
 let lap=0;
 // Arc-length lookup for the new bend. Split the course at the starting line.
 function add(x,y,a){
  const prev=segments[segments.length-1];
  if(prev){
   const dx=x-prev.x,dy=y-prev.y;
   prev.len=Math.hypot(dx,dy);
   prev.tx=dx/prev.len;prev.ty=dy/prev.len;
   lap+=prev.len;path.lineTo(x,y)
  }else path.moveTo(x,y);
  segments.push({x,y,a,s:lap})
 }
 for(let i=0;i<=span;i+=2){
  const t=i*pi/span;
  add(left+i,124+(night?83*Math.sin(t)**2:0),Math.atan(night?83*pi/span*Math.sin(2*t):0))
 }
 const east=lap;
 for(let i=1;i<=180;i++){
  const a=i*pi/180;add(right+radius*Math.sin(a),280-radius*Math.cos(a),a)
 }
 const offset=night?lap+span/2:span/2;
 add(left,436,pi);
 for(let i=1;i<=180;i++){
  const a=pi+i*pi/180;add(left+radius*Math.sin(a),280-radius*Math.cos(a),a)
 }
 path.closePath();segments.pop();
 const half=lap/2,finish=lap*3;
 // Precompute deterministic asphalt aggregate texture specks along the track
 const specks=[];
 for(let k=0;k<220;k++){
  const s=(k*73.7)%lap,ln=((k*37)%86)-43;
  const [sx,sy]=track(s,ln);
  specks.push([sx,sy,k%3?1.5:2.2,k%2?'#ffffff16':'#0a0e1a28'])
 }
 // Each hairpin has a turn-in zone and a moving release window.
 const arc=156*pi,bends=[east,lap-arc].map((s,id)=>({s,id,used:-1}));
 const pads=bends.map(b=>({s:b.s+arc+86,lane:b.id?23:-23,used:-1}));
 const gold='#ffda68',mint='#64ffc0';
 const timing=b=>[.72,.63,.76,.68,.74,.65][(lapNum*2+b.id)%6];
 const tolerance=night?.087:.108;
 let slide=null,perfect=0,pair=0,bonus=0,approach=false;
 let lastTires=null,startLightIdx=0,lastDelta=null,deltaTimer=0,finishBurst=0,finishPayload=null;
 let confetti=[];
 function beginSlide(b,u,lane){
  b.used=lapNum;
  slide={b,u,start:u,lane,touch:!!target,result:'',yaw:0};
  g.fx('score');g.note?.(58,.12,'sawtooth',.14);g.burst(car.x,car.y,gold,8)
 }
 function drift(dt,turn){
  const d=slide,goal=timing(d.b);
  if(!d.result){
   const held=d.touch?!!target:turn>.25;
   if(!held&&d.u<goal-tolerance){
    // Early release hands steering back immediately.
    g.popup(car.x,car.y,'EARLY',gold);
    car.a-=d.yaw;slide=null;return false
   }
   if(d.u>goal+tolerance){
    d.result='LATE';car.v*=.65;boost=0;g.fx('hit');g.note?.(42,.15,'sawtooth',.16)
   }else if(!held){
    d.result='PERFECT';perfect++;pair++;bonus+=120;
    g.medal(0);if(pair===2)g.medal(1);
    g.burst(car.x,car.y,mint,20);g.ring?.(car.x,car.y,mint,80);g.fx('clear');
    g.chord?.([67,71,74,79],.26,'triangle',.28)
   }
  }
  const speed=d.result==='PERFECT'?410:d.result?196:325;
  car.v+=clamp(speed-car.v,-195*dt,245*dt);
  const previous=d.u;
  d.u=Math.min(1,d.u+car.v*dt/arc);
  const phase=(d.u-d.start)/(1-d.start),ease=phase*phase*(3-2*phase);
  const lean=Math.sin(phase*pi);
  const lane=d.lane*(1-ease)-lean*23;
  const [x,y,a]=track(d.b.s+d.u*arc,lane);
  car.x=x;car.y=y;d.yaw=.51*lean;car.a=a+d.yaw;
  car.s+=(d.u-previous)*arc;
  if(Math.floor(clock*24)!==Math.floor((clock-dt)*24)){
   g.burst(x-Math.cos(car.a)*20,y-Math.sin(car.a)*20,d.result==='PERFECT'?mint:gold,3)
  }
  if(d.u===1){
   if(d.result==='PERFECT'){
    fire(1.45);g.popup(x,y,'TURBO  +120',mint)
   }else g.popup(x,y,'LATE',gold);
   slide=null
  }
  return true
 }
 let draft=0,boost=0,fastest=Infinity,split=0;
 const field=['#ff6a1a','#2de2ff','#f0386b'];
 const helmets=['#fff6d1','#10243d','#ffe066'];
 const cars=[{x:480,y:night?436:124,a:night?pi:0,v:0,s:0},
  {s:night?72:-42,lane:30,v:0},{s:night?125:-42,lane:night?-14:-30,v:0}];
 const car=cars[0];
 let go=1.45,target=null,clock=0,marks=[],out=false,best=0,lapNum=0,place=1;
 function track(s,lane){
  const p=((s%lap)+lap)%lap;
  let lo=0,hi=segments.length;
  while(hi-lo>1){
   const m=(lo+hi)>>1;
   if(segments[m].s<=p)lo=m;else hi=m
  }
  const q=segments[lo],t=p-q.s,a=q.a+((segments[hi]?.a??tau)-q.a)*t/q.len;
  return [q.x+t*q.tx+lane*Math.sin(a),q.y+t*q.ty-lane*Math.cos(a),a]
 }
 function projection(x,y){
  let best=Infinity,pos,ux,uy,dist;
  for(const q of segments){
   const rx=x-q.x,ry=y-q.y,t=clamp(rx*q.tx+ry*q.ty,0,q.len);
   const u=rx-q.tx*t,v=ry-q.ty*t,d=u*u+v*v;
   if(d<best){
    best=d;pos=q.s+t;ux=q.ty;uy=-q.tx;dist=u*ux+v*uy
   }
  }
  return {d:dist,pos,ux,uy}
 }
 function fire(seconds){
  boost=seconds;draft=0;g.fx('clear');
  g.note?.(74,.2,'sawtooth',.2);g.ring?.(car.x,car.y,'#53eafa',72);
  g.burst(car.x,car.y,'#53eafa',10)
 }
 function rivals(dt){
  for(let i=1;i<3;i++){
   const a=cars[i];
   a.v=Math.min((night?204:169)+i*17+Math.sin(clock+i)*14+lapNum*8,a.v+dt*125);
   a.s+=dt*a.v;
   [a.x,a.y,a.a]=track(offset+a.s,a.lane+7*Math.sin(clock*1.5+i))
  }
 }
 rivals(0);
 function rearTires(q){
  const ca=Math.cos(q.a),sa=Math.sin(q.a),bx=q.x-ca*13,by=q.y-sa*13;
  return [bx-sa*8.5,by+ca*8.5,bx+sa*8.5,by-ca*8.5]
 }
 function update(dt){
  if(deltaTimer>0)deltaTimer=Math.max(0,deltaTimer-dt);
  for(let k=marks.length-1;k>=0;k--){
   marks[k].age+=dt;if(marks[k].age>=marks[k].dur)marks.splice(k,1)
  }
  // Checkered flag finish celebration coast
  if(finishBurst>0){
   clock+=dt;rivals(dt);
   car.x+=Math.cos(car.a)*car.v*dt*.55;car.y+=Math.sin(car.a)*car.v*dt*.55;car.v*=Math.max(0,1-1.8*dt);
   for(const cf of confetti){cf.x+=cf.vx*dt;cf.y+=cf.vy*dt;cf.vy+=210*dt;cf.rot+=cf.vr*dt}
   finishBurst-=dt;
   if(finishBurst<=0&&finishPayload){
    const [title,detail]=finishPayload;finishPayload=null;g.over(title,detail)
   }
   return
  }
  if(go>0){
   go-=dt;
   const litCount=go<1.45?(go<1.0?go<.5?3:2:1):0;
   if(litCount>startLightIdx){startLightIdx=litCount;g.note?.(57,.12,'square',.16)}
   if(go<=0){g.fx('clear');g.note?.(69,.26,'square',.22)}
   return
  }
  clock+=dt;rivals(dt);
  let turn=ax(),gas=-ay();
  if(target){
   const angle=Math.atan2(target.y-car.y,target.x-car.x)-car.a;
   turn=clamp(Math.atan2(Math.sin(angle),Math.cos(angle))*3.6,-1,1);
   gas=Math.hypot(target.x-car.x,target.y-car.y)<32?0:1
  }
  const a=projection(car.x,car.y);
  out=Math.abs(a.d)>53;
  boost=Math.max(0,boost-dt);
  approach=false;
  if(!slide)for(const b of bends){
   const dist=car.s-((b.s-offset+lap)%lap+lapNum*lap);
   if(b.used===lapNum||dist< -135||dist>90)continue;
   approach=true;
   if(dist>=-44&&gas>0&&turn>.32&&Math.abs(a.d)<47&&car.v>125&&Math.cos(car.a-track(a.pos,0)[2])>.55){
    beginSlide(b,dist/arc,a.d);break
   }
  }
  if(!slide||!drift(dt,turn)){
   const currentLane=a.d;
   const inWake=cars.slice(1).some((q,i)=>{
    const gap=((q.s-car.s)%lap+lap)%lap;
    return gap>26&&gap<155&&Math.abs(currentLane-q.lane-7*Math.sin(clock*1.5+i+1))<21
   });
   if(!boost&&inWake&&!out&&gas>0&&car.v>60&&Math.cos(car.a-track(a.pos,0)[2])>.5){
    draft+=dt*1.85;
    if(draft>=1)fire(1.65)
   }else draft=Math.max(0,draft-dt*1.4);
   for(const pad of pads){
    let gap=((offset+car.s-pad.s)%lap+lap)%lap;
    if(pad.used<lapNum&&car.s>lapNum*lap&&Math.min(gap,lap-gap)<20&&Math.abs(a.d-pad.lane)<19&&car.v>20){
     pad.used=lapNum;fire(Math.max(boost,1.15))
    }
   }
   if(boost&&gas>0&&!out)car.v+=225*dt;
   car.v+=gas*(gas<0&&car.v>0?416:211)*dt;
   const friction=dt*(out?238:gas?18:80);
   car.v=Math.sign(car.v)*Math.max(0,Math.abs(car.v)-friction);
   car.v=clamp(car.v,-112,boost?396:Math.max(328,car.v-360*dt));
   car.a+=turn*dt*(boost?3.07:2.78)*clamp(car.v/78,-1,1);
   car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;
   const b=projection(car.x,car.y);
   if(Math.abs(b.d)>75){
    const penetration=b.d-clamp(b.d,-75,75);
    car.x-=penetration*b.ux;car.y-=penetration*b.uy;
    if(Math.abs(car.v)>90){g.fx('hit');g.shake(3);g.burst(car.x,car.y,'#ffdd67',9)}
    car.v*=.55
   }
   let delta=b.pos-a.pos;
   if(delta>half)delta-=lap;
   if(delta< -half)delta+=lap;
   car.s+=delta;
  }
  if(out&&Math.abs(car.v)>60&&Math.floor(clock*30)!==Math.floor((clock-dt)*30))g.burst(car.x,car.y,'#b5dc71',2);
  // Persistent fading dual rubber tire skid marks when drifting or cornering hard!
  const skidding=(slide||out||Math.abs(turn)>.54)&&Math.abs(car.v)>165;
  const nowTires=rearTires(car);
  if(skidding&&lastTires&&Math.hypot(nowTires[0]-lastTires[0],nowTires[1]-lastTires[1])<42){
   marks.push({lx1:lastTires[0],ly1:lastTires[1],lx2:nowTires[0],ly2:nowTires[1],
    rx1:lastTires[2],ry1:lastTires[3],rx2:nowTires[2],ry2:nowTires[3],age:0,dur:11,heavy:!!slide});
   if(marks.length>260)marks.shift()
  }
  lastTires=skidding?nowTires:null;

  place=1+cars.slice(1).filter(q=>q.s>car.s).length;
  if(car.s>best){
   best=car.s;g.score(Math.floor(best*.2)+bonus);
   if(best>=(lapNum+1)*lap){
    const lapTime=clock-split;
    lastDelta=fastest===Infinity?null:lapTime-fastest;
    deltaTimer=3.2;
    fastest=Math.min(fastest,lapTime);split=clock;
    pair=0;lapNum++;
    const deltaStr=lastDelta===null?'':(lastDelta<=0?'  '+lastDelta.toFixed(2)+'s':'  +'+lastDelta.toFixed(2)+'s');
    award(car.x,car.y,'LAP '+lapNum+deltaStr,lastDelta!==null&&lastDelta<=0?mint:'#ffdf72');
    g.note?.(lastDelta!==null&&lastDelta<=0?79:72,.22,'triangle',.26);
    if(lapNum===3){
     const prize=(3-place)*300+Math.max(0,Math.floor((40-clock)*25));
     if(night&&place===1&&perfect>=3)g.medal(2);
     g.score(Math.floor(finish*.2)+prize+bonus);
     // Trigger checkered flag finish burst!
     finishBurst=.82;
     finishPayload=[['Victory','Second place','Third place'][place-1],perfect+'/6 drifts · '+clock.toFixed(2)+' s · Best lap '+fastest.toFixed(2)+' s'];
     g.flash?.('#ffffff',.24);
     g.ring?.(car.x,car.y,'#ffe066',140);
     g.chord?.(place===1?[60,64,67,72,76]:[60,64,67],.5,'triangle',.32);
     confetti=Array.from({length:42},(_,idx)=>({
      x:480+(Math.random()-.5)*140,y:(night?436:124)+(Math.random()-.5)*60,
      vx:(Math.random()-.5)*360,vy:-120-Math.random()*220,
      col:['#ffffff','#181d2b','#ffda68','#64ffc0','#ff5768'][idx%5],rot:Math.random()*tau,vr:(Math.random()-.5)*12
     }))
    }
   }
  }
 }
 function ribbon(b,from,to,lane,width,color){
  const pts=[];
  for(let i=0;i<=32;i++){
   const [x,y]=track(b.s+arc*(from+(to-from)*i/32),lane);
   pts.push(x,y)
  }
  L(color,width,...pts)
 }
 function racingLine(b){
  const active=slide&&slide.b===b;
  if(!active&&b.used===lapNum)return;
  const t=timing(b);
  ribbon(b,-.09,.18,0,92,'#f9be2827');
  for(let k=-36;k<90;k+=24){
   const [x,y,a]=track(b.s+k,0);
   at(x,y,a,()=>{for(let j of [-31,31])L(gold,5,-6,j-10,3,j,-6,j+10)})
  }
  ribbon(b,.18,t-tolerance,-18,4,'#ffd26396');
  ribbon(b,t-tolerance,t+tolerance,-15,55,active?'#17ed9869':'#31f5ba3d');
  for(const u of [t-tolerance,t+tolerance]){
   const [x,y,a]=track(b.s+u*arc,-15);
   at(x,y,a,()=>{
    L(mint,4,0,-28,0,28);
    for(const k of [-28,28])D(0,k,5,'#0f3851',5,mint,2)
   })
  }
  const [x,y,a]=track(b.s+t*arc,-15);
  at(x,y,a,()=>{for(let k of [-7,7])L(mint,5,k-5,-12,k+4,0,k-5,12)})
 }
 function drawF1Car(q,idx){
  at(q.x,q.y,q.a,()=>{
   // Night circuit headlights
   if(night){
    P('#fff9d622',20,-6,115,-28,115,28,20,6)
   }
   // Glowing slipstream air-cone shimmer over front wing when drafting
   if(!idx&&draft>.06&&!boost){
    c.save();c.globalAlpha=.35+draft*.55;
    c.strokeStyle='#7df4ff';c.lineWidth=2.5;
    c.beginPath();c.moveTo(8,-17);c.quadraticCurveTo(32,0,8,17);c.stroke();
    c.lineWidth=1.5;c.beginPath();c.moveTo(14,-13);c.quadraticCurveTo(29,0,14,13);c.stroke();
    c.restore()
   }
   // Blazing layered nitro flame exhaust!
   if(!idx&&boost){
    const fl=Math.sin(clock*75)*7;
    for(const k of [-5.5,5.5]){
     P('#ff6b24aa',-22,k-5.5,-58+fl,k,-22,k+5.5);
     P('#34dfffdd',-21,k-4,-48+fl*.7,k,-21,k+4);
     P('#ffffff',-20,k-2,-34+fl*.4,k,-20,k+2)
    }
   }
   // Ground drop shadow
   rr(c,-23,-11,49,26,9,'#0a112466');
   // Exposed open-wheel F1 slick tires (front & wider rear)
   for(const [tx,ty,tw,th] of [[-16,-14,11,6.5],[-16,7.5,11,6.5],[10,-13.5,9.5,5.5],[10,8,9.5,5.5]]){
    rr(c,tx,ty,tw,th,2,'#111622','#323d54',1)
   }
   // Suspension wishbone arms
   L('#2d374c',2,-11,-11,-11,11);L('#2d374c',2,14,-11,14,11);
   // Rear downforce wing
   rr(c,-24,-12,6,24,2,'#1b2234',field[idx],1.2);
   // Sculpted F1 monocoque fuselage & sidepods
   P('#161b2c',-20,-7,2,-10,23,-3.5,23,3.5,2,10,-20,7);
   P(field[idx],-19,-6,2,-9,22,-2.6,22,2.6,2,9,-19,6);
   // Sculpted sidepod intakes
   rr(c,-12,-9.5,16,4.5,2,field[idx],'#161b2c',1.1);
   rr(c,-12,5,16,4.5,2,field[idx],'#161b2c',1.1);
   // Center racing livery stripe & aerodynamic front wing
   L('#fffdf0',2.6,-17,0,21,0);
   rr(c,18,-12,5,24,2,field[idx],'#161b2c',1.2);
   R(19,-11,2,22,'#fffdf0aa');
   // Open cockpit & driver helmet with tinted visor
   rr(c,-8,-4.5,13,9,4,'#0d1524');
   D(-2,0,4.2,helmets[idx],4.2,'#161b2c',1);
   D(-.3,0,2.2,'#1d2d44',3.2);
   // Rain / brake rear LED tail light
   R(-24,-2,2.5,4,!idx&&ay()>0?'#ff142c':'#ff4c5e')
  })
 }
 const trees=[];
 for(let x=3;x<960;x+=43)for(let y=2;y<540;y+=45){
  const px=x+10*Math.sin(y*7+x),py=y+11*Math.cos(x*3+y);
  if(projection(px,py).d>100&&Math.cos(px)>.06)trees.push([px,py])
 }
 function draw(){
  R(0,0,960,540,night?G(0,540,'#0e0d30','#272b66','#0d0b24'):G(0,540,'#115942','#48ab6a','#145942'));
  for(let a=-300;a<1000;a+=93)P('#98e9df12',a,0,a+46,0,a+316,540,a+270,540);
  for(const [x,y] of trees){
   D(x+4,y+6,20,'#07182d70');
   D(x,y,19,night?'#0e1536':'#11553d');
   D(x-3,y-5,14,night?'#29376d':'#208354');
   D(x-6,y-9,8,night?'#385194':'#409c57')
  }
  // Multi-layer textured asphalt circuit with gravel runoff & rubber racing groove
  c.lineJoin='round';
  for(const [w,col] of [[156,'#09142e55'],[146,night?'#9b82f2':'#a7bc90'],[138,night?'#2c2757':'#247b50'],[124,'#f0f5ee'],[108,'#1b2133'],[102,night?'#323554':'#3d4456'],[66,'#12172628']]){
   c.lineWidth=w;c.strokeStyle=col;c.stroke(path)
  }
  // Textured asphalt aggregate speckles
  for(const [sx,sy,sz,col] of specks){c.fillStyle=col;c.fillRect(sx,sy,sz,sz)}
  // Crisp alternating red/white (or neon magenta/white) F1 apex rumble kerbs & center line
  let kerbIdx=0;
  for(let s=0;s<lap;s+=20){
   kerbIdx++;
   const redKerb=kerbIdx%2===0;
   for(const b of [56,-56]){
    const [x,y,a]=track(s,b);
    at(x,y,a,()=>R(-10,-4.5,20,9,redKerb?(night?'#e048b8':'#e62e3d'):'#f5f7fa'))
   }
   if(kerbIdx%2===0){
    const [x,y,a]=track(s,0);
    at(x,y,a,()=>R(-10,-1,20,2,'#d5e2ed66'))
   }
  }
  // Crisp start/finish checkered line & F1 grid boxes
  const syLine=night?384:72;
  for(let x=0;x<2;x++)for(let y=0;y<14;y++)R(472+x*8,syLine+y*7.5,8,7.5,(x+y)%2?'#181d2b':'#ffffff');
  // Persistent fading dual rubber tire skid marks!
  c.save();c.lineCap='round';
  for(const mk of marks){
   const fade=Math.max(0,1-mk.age/mk.dur);
   c.globalAlpha=fade*(mk.heavy?.55:.35);
   L('#0b0f1c',mk.heavy?4.2:3,mk.lx1,mk.ly1,mk.lx2,mk.ly2);
   L('#0b0f1c',mk.heavy?4.2:3,mk.rx1,mk.ry1,mk.rx2,mk.ry2)
  }
  c.restore();

  for(const b of bends)racingLine(b);
  for(const pad of pads){
   const [x,y,a]=track(pad.s,pad.lane);
   at(x,y,a,()=>{
    c.globalAlpha=pad.used===lapNum?.23:1;
    rr(c,-25,-17,50,34,6,'#056685','#66faff',2);
    for(let k=-14;k<18;k+=14)L('#8dffff',5,k-4,-11,k+4,0,k-4,11)
   })
  }
  if(clock>0)for(const q of cars.slice(1)){
   for(const side of [-1,1]){
    const strip=[];
    for(let i=0;i<8;i++){
     const [x,y]=track(offset+q.s-22-i*18,q.lane+7*Math.sin(clock*1.5+cars.indexOf(q))+side*(10+i*1.5));
     strip.push(x,y)
    }
    c.setLineDash([9,8]);c.lineDashOffset=clock*65;L('#6dddf899',2.8,...strip);c.setLineDash([])
   }
  }
  // Center infield F1 broadcast telemetry board (live split delta + 5-light start gantry)
  const mid=night?321:280;
  rr(c,242,mid-36,476,72,18,'#071429f0','#a6f4ff55',2);
  T('LAP '+Math.min(3,lapNum+1)+' / 3',316,mid-9,19,'#e4f6ff');
  // Live split delta readout under lap counter!
  if(deltaTimer>0&&lastDelta!==null){
   const faster=lastDelta<=0;
   T((faster?'':'+')+lastDelta.toFixed(2)+'s',316,mid+14,14,faster?mint:'#ff9c66')
  }else if(lapNum>0&&fastest<Infinity){
   const liveDelta=(clock-split)-fastest;
   T((liveDelta<=0?'':'+')+liveDelta.toFixed(1)+'s',316,mid+14,13,liveDelta<=0?'#87ffd0':'#a3bad4')
  }else T(night?'MIDNIGHT':'STADIUM',316,mid+14,12,'#82b3cc');

  if(slide){
   const d=slide,t=timing(d.b),green=Math.abs(d.u-t)<=tolerance;
   T(d.result||(green?'RELEASE!':d.touch?'HOLD':'HOLD →'),480,mid-10,20,d.result==='PERFECT'||(!d.result&&green)?mint:gold);
   rr(c,397,mid+9,166,11,5,'#364663');
   R(397+166*(t-tolerance),mid+9,332*tolerance,11,mint);
   R(395+166*Math.max(0,d.u),mid+5,5,19,'#ffffff')
  }else if(go>0){
   // Authentic F1 5-light start gantry
   for(let i=0;i<5;i++){
    const lit=go<1.45-i*.26;
    D(424+i*28,mid,10,lit?'#ff2e3b':'#2a374c',10,lit?'#ffb3b8':'#4b5d78',1.6)
   }
  }else{
   T(out?'OFF TRACK':boost?'NITRO BOOST':draft?'SLIPSTREAM':clock.toFixed(2)+' s',480,mid-7,22,out?'#ffb657':boost||draft?'#69f2ff':'#fff');
   rr(c,410,mid+13,140,6,3,'#384863');
   rr(c,410,mid+13,140*(boost?boost/1.65:draft),6,3,boost?'#64ffc0':'#59ecff')
  }
  T(fastest===Infinity?'BEST LAP':'BEST LAP',642,mid-11,13,'#89c9e0');
  T(fastest===Infinity?'—  ·  —':fastest.toFixed(2)+' s',642,mid+11,18,'#fff');

  if(target)D(target.x,target.y,14,null,14,'#fff',2);
  for(const i of [2,1,0])drawF1Car(cars[i],i);

  // Checkered flag finish burst & waving checkered flags!
  if(finishBurst>0){
   for(const cf of confetti){
    at(cf.x,cf.y,cf.rot,()=>R(-5,-3,10,6,cf.col))
   }
   for(const s of [-1,1]){
    const fx=480+s*210,fy=mid-68;
    at(fx,fy,s*(.24+.12*Math.sin(clock*18)),()=>{
     L('#dce8f5',4,0,28,0,-34);
     for(let r=0;r<4;r++)for(let col=0;col<5;col++){
      const wv=Math.sin(clock*16+col*.9)*3;
      R(col*9,-32+r*8+wv,9,8,(r+col)%2?'#141926':'#ffffff')
     }
    })
   }
   rr(c,342,mid-118,276,46,14,'#071429f2','#ffda68',2.6);
   txt(c,'FINISH  ·  P'+place+'!',480,mid-94,25,'#ffda68','center',900)
  }

  // Crisp F1 Position Badge + Live Gap & Digital Speedometer with RPM Bar
  const leaderS=Math.max(...cars.map(q=>q.s));
  const gapSec=place===1?0:Math.max(0,(leaderS-car.s)/Math.max(120,Math.abs(car.v)||220));
  const posCol=place===1?'#ffda68':place===2?'#9cecff':'#ff9fa8';
  rr(c,18,12,174,46,13,'#071429eb',posCol,1.8);
  rr(c,24,18,44,34,8,posCol);
  txt(c,'P'+place,46,36,20,'#081426','center',900);
  T(place===1?'LEADER':'+'+gapSec.toFixed(2)+'s',128,27,15,posCol);
  T('DRIFTS '+perfect+'/6',128,45,12,'#b8d4e8');

  const kmh=Math.round(Math.abs(car.v)*.58),rpm=clamp(Math.abs(car.v)/396,0,1);
  rr(c,766,12,176,46,13,'#071429eb',boost?'#64ffc0':'#66c9eb66',1.8);
  T(kmh+' km/h',854,27,18,boost?'#64ffc0':'#ffffff');
  for(let k=0;k<10;k++){
   const lit=k/10<rpm,col=k>=8?'#ff4458':k>=5?'#ffd24d':'#4df2a6';
   rr(c,780+k*15,43,12,7,2,lit?col:'#ffffff1e')
  }

  const hint=slide ? (slide.result?null:slide.touch?'Lift in green':'Release → in green')
   :approach||clock<.05?'Hold → or aim into gold to drift':clock<1.6?'Hold ↑ or aim ahead':null;
  if(hint)badge(hint,298,364,gold,night?12:492);
  if(go>0)badge('Hold ↑ or aim ahead',354,252,'#ffe894',night?492:12);
  if(!hint&&!finishBurst)badge('GREEN EXITS   '+perfect+' / 6',373,214,mint,night?12:492)
 }
 return {update,draw,pointer(type,x,y){if(type==='down'||target)target=type==='up'?null:{x,y}}}
}
