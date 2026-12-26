// === xVault ===
function xVault(g){
 const a=a50(g),{c,rect,disc,grad,poly,line,gold,mint}=a;
 // Each room has its own entrance, door, solid ledges, sunstones and spike strips.
 const rooms=[
  [[87,458],[853,155],[[0,458,244],[297,360,160],[533,259,150],[761,155,199]],[[372,310],[595,207],[795,105]],[]],
  [[883,466],[688,118],[[760,466,200],[491,363,168],[185,278,207],[435,197,115],[632,118,188]],[[572,310],[245,233],[510,147]],[[185,278,28]]],
  [[76,468],[872,225],[[0,468,268],[252,218,115],[0,271,118,24],[451,315,184],[715,225,245]],[[50,220],[310,172],[538,258]],[[755,225,39]]],
  [[885,472],[67,124],[[737,472,223],[545,360,122],[273,460,211],[235,223,86],[384,252,111,23],[0,124,154]],[[610,314],[390,413],[449,202]],[[285,223,21]]],
  [[80,468],[877,110],[[0,468,173],[272,386,126],[458,269,109],[686,438,274],[743,204,85],[830,110,130],[640,136,73,22]],[[341,339],[509,219],[678,88]],[[139,468,30]]],
  [[58,457],[57,108],[[0,457,180],[271,367,134],[522,449,176],[754,187,206],[495,220,138,24],[305,128,101,23],[0,108,177,25]],[[337,312],[598,393],[847,134]],[[143,457,27],[530,449,33],[591,220,37],[108,108,29]]],
  // Sky temple. The last list marks spring strips on the tops of ledges.
  [[65,457],[869,208],[[0,457,242],[394,230,166,30],[624,329,116],[806,208,154]],[[315,155],[495,179],[684,279]],[],[[152,457,84]]],
  [[885,455],[80,181],[[710,455,250],[431,220,166,34],[189,445,169],[0,181,159]],[[632,149],[463,168],[239,389]],[[330,445,26]],[[714,455,76],[194,445,67]]],
  [[73,438],[369,120],[[0,438,170],[246,334,98,31],[440,466,196],[774,237,186],[561,130,100,26],[296,120,136,26]],[[290,287],[701,155],[897,191]],[[464,466,27],[816,237,28]],[[558,466,73]]],
  [[879,452],[70,130],[[711,452,249],[419,337,121,29],[130,210,141,30],[0,130,97]],[[648,146],[463,286],[225,160]],[[717,452,26],[140,210,25]],[[751,452,62],[439,337,92]]],
  [[61,463],[95,131],[[0,463,158],[223,363,108,31],[411,441,128],[615,351,99,31],[765,468,195],[491,202,110,32],[260,127,95,28],[0,131,155,28]],[[269,313],[664,301],[546,154]],[[421,441,31],[774,468,26],[333,127,21]],[[841,468,88]]],
  [[80,455],[918,124],[[0,455,219],[382,277,109,28],[630,443,135],[784,355,176],[606,161,91,25],[861,124,99,27]],[[306,156],[696,392],[650,110]],[[117,455,26],[466,277,23],[738,443,25],[903,355,26],[864,124,23]],[[147,455,65],[790,355,58]]]
 ];
 const first=g.mode===1?6:0;
 // A crown and two wing pickups per room. Wings can be collected in either direction.
 const flights=[
  [[493,95],[237,298],[385,174]],
  [[483,94],[725,309],[587,184]],
  [[524,102],[162,320],[177,171]],
  [[675,109],[741,304],[607,199]],
  [[365,104],[212,321],[321,207]],
  [[689,106],[464,285],[660,246]],
  [[188,102],[588,185],[389,103]],
  [[776,93],[382,311],[526,116]],
  [[121,91],[189,291],[286,167]],
  [[310,94],[678,294],[407,195]],
  [[780,95],[360,285],[704,185]],
  [[488,100],[563,306],[740,185]]
 ];
 let charge=false,wings=[],streak=0,crowned=false,crowns=0,flight=0,trail=[],learned=false;
 const blue='#85edff';
 let puffs=[],feathersFx=[],afterimages=[],torches=[],torchEmbers=[];
 let wasGround=true,prevVy=0,squash=0,camX=0,camY=0,roomFade=0,slideTick=0;
 function spawnDust(u,v,n,vxBase,vyBase,spreadX,spreadY,col){
  for(let i=0;i<n;i++){
   if(puffs.length>75)puffs.shift();
   const ang=Math.random()*a.tau;
   puffs.push({
    x:u+(Math.random()-.5)*14,y:v+(Math.random()-.5)*6,
    vx:vxBase+(Math.random()-.5)*spreadX+Math.cos(ang)*18,
    vy:vyBase-Math.random()*spreadY,
    r:3.5+Math.random()*5.5,life:.26+Math.random()*.22,max:.48,col
   });
  }
 }
 function spawnFeathers(u,v,n=10){
  for(let i=0;i<n;i++){
   if(feathersFx.length>60)feathersFx.shift();
   const ang=-Math.PI*.5+(Math.random()-.5)*2.4,spd=65+Math.random()*135;
   feathersFx.push({
    x:u+(Math.random()-.5)*20,y:v+(Math.random()-.5)*12,
    vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-25,
    rot:Math.random()*a.tau,vr:(Math.random()-.5)*7,
    phase:Math.random()*a.tau,sz:.65+Math.random()*.55,
    life:.55+Math.random()*.5,max:1.05,col:i%3===0?'#ffffff':i%2?blue:'#43c5ff'
   });
  }
 }
 function buildTorches(){
  torches=[];
  const [ex,ey]=rooms[room][1];
  const spikes=rooms[room][4],springs=rooms[room][5]||[];
  const blocked=(u,v)=>Math.abs(u-ex)<44&&Math.abs(v-ey)<35||
   spikes.some(([su,sv,sw])=>Math.abs(sv-v)<10&&u>su-18&&u<su+sw+18)||
   springs.some(([su,sv,sw])=>Math.abs(sv-v)<10&&u>su-18&&u<su+sw+18);
  for(const [u,v,w,h=540-v] of ramps()){
   if(w<110||h<60)continue;
   const cand=[u+28,u+w-28];
   for(const cx of cand){
    if(cx>24&&cx<936&&!blocked(cx,v)&&!torches.some(tr=>Math.hypot(tr.x-cx,tr.y-v)<140)){
     torches.push({x:cx,y:v,phase:cx*.07+v*.03});
     if(torches.length>=4)return;
    }
   }
  }
 }
 function refill(){
  streak=0;
  for(const wing of wings)wing.used=false
 }
 function feathers(size,flap){
  for(const side of [-1,1]){
   c.save();c.scale(side*size,size);c.rotate(flap);
   poly('#172758',3,3,11,-8,32,-17,30,-5,26,-1,27,2,20,7,18,11,7,12);
   poly('#43c5ff',5,4,14,-5,29,-13,27,-5,21,0,24,0,17,5,18,7,10,10);
   poly('white',5,4,13,-6,30,-14,27,-8,19,-3);
   line('#d9ffff',2,11,4,21,0);
   c.restore()
  }
 }
 function crown(u,v,size){
  a.at(u,v,0,size,()=>{
   poly('#4d204c',-23,-14,-10,-7,0,-21,10,-7,23,-14,17,16,-17,16);
   poly(gold,-20,-10,-9,-3,0,-16,9,-3,20,-10,14,12,-14,12);
   rect(-14,8,28,4,'#ff8c40');rect(-14,5,28,3,'#ffffc7');
   poly('#e03677',0,-9,5,-2,0,4,-5,-2);
   for(const k of [-1,0,1])disc(k*20,k?-12:-19,3,'#fff6ab',3,'#632752',1.5)
  })
 }
 let launch=0,clean=true;
 let room=first,t=0,x,y,vx,vy,ground,wall,face,jumpBuffer,coyote,grace,lock,reset=0,coins=[],count=0,score=0,miss=0,age=0,fingers=null;
 const ramps=()=>rooms[room][2];
 function respawn(){
  [x,y]=rooms[room][0];vx=vy=wall=grace=jumpBuffer=lock=0;ground=wasGround=true;coyote=.1;
  face=x<480?1:-1;fingers=null;launch=flight=squash=0;charge=false;trail=[];afterimages=[];refill()
 }
 function start(){
  crowned=false;wings=flights[room].slice(1).map(([u,v])=>({u,v}));
  respawn();age=count=0;clean=true;coins=rooms[room][3].map(([x,y])=>({x,y}));
  puffs=[];feathersFx=[];torchEmbers=[];roomFade=.48;buildTorches()
 }
 start();
 function fall(){
  miss++;clean=false;reset=.42;g.shake(4);g.burst(x,y-17,a.red,22);g.fx('hit');
  g.flash?.('#ff5a6e',.22);g.ring?.(x,y-17,a.red,54)
 }
 function update(dt){
  flight=Math.max(0,flight-dt);
  squash=Math.max(0,squash-dt*3.8);
  roomFade=Math.max(0,roomFade-dt);
  for(const dot of trail)dot.life-=dt;
  while(trail.length&&trail[0].life<=0)trail.shift();
  for(let i=puffs.length-1;i>=0;i--){
   const p=puffs[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=(1-dt*5);p.vy-=18*dt;
   if(p.life<=0)puffs.splice(i,1)
  }
  for(let i=feathersFx.length-1;i>=0;i--){
   const f=feathersFx[i];f.life-=dt;f.vy+=165*dt;f.vy=Math.min(f.vy,85);
   f.vx*=(1-dt*2.4);f.x+=(f.vx+Math.sin(t*7+f.phase)*36)*dt;f.y+=f.vy*dt;f.rot+=f.vr*dt;
   if(f.life<=0)feathersFx.splice(i,1)
  }
  for(let i=afterimages.length-1;i>=0;i--){
   afterimages[i].life-=dt;if(afterimages[i].life<=0)afterimages.splice(i,1)
  }
  if(torches.length&&Math.random()<dt*18){
   const tr=torches[Math.floor(Math.random()*torches.length)];
   if(torchEmbers.length<36)torchEmbers.push({
    x:tr.x+(Math.random()-.5)*10,y:tr.y-28,vx:(Math.random()-.5)*18,vy:-28-Math.random()*32,
    life:.7+Math.random()*.5,max:1.2,col:room>=6?mint:gold
   });
  }
  for(let i=torchEmbers.length-1;i>=0;i--){
   const e=torchEmbers[i];e.life-=dt;e.x+=(e.vx+Math.sin(t*6+i)*12)*dt;e.y+=e.vy*dt;
   if(e.life<=0)torchEmbers.splice(i,1)
  }
  t+=dt;launch=Math.max(0,launch-dt);
  camX+=(clamp((x-480)*.018,-8,8)-camX)*Math.min(1,dt*7);
  camY+=(clamp((y-270)*.016,-4.5,4.5)-camY)*Math.min(1,dt*7);
  if(reset>0){reset-=dt;if(reset<=0)respawn();return}
  age+=dt;lock-=dt;grace-=dt;jumpBuffer-=dt;coyote-=dt;
  let steer=Number(g.down('ArrowRight')||g.down('KeyD'))-Number(g.down('ArrowLeft')||g.down('KeyA'));
  if(fingers)steer=clamp((fingers.x-x)/28,-1,1);
  const dustCol=room>=6?'#d9fff8':'#fde0b4';
  if(jumpBuffer>0&&charge&&coyote<=0&&grace<=0){
   charge=false;streak++;flight=.52;learned=true;launch=lock=jumpBuffer=0;
   ground=false;vy=-630;squash=-.28;
   if(steer)vx=steer*290;
   g.burst(x,y-6,blue,14);g.fx('jump');g.medal(0);
   spawnFeathers(x,y-18,12);
   g.ring?.(x,y-14,blue,58);g.hitstop?.(.028);g.note?.(72+streak*5,.15,'triangle',.24);
   if(streak===2){g.medal(1);g.popup(x,y-56,'DOUBLE FLIGHT',blue);g.ring?.(x,y-18,'#ffffff',78)}
  }else if(jumpBuffer>0&&(coyote>0||grace>0)){
   if(coyote<=0){
    vx=-wall*276;face=-wall;lock=.146;g.popup(x,y-32,'KICK',mint);
    spawnDust(x+wall*10,y-18,9,-wall*115,-45,45,70,dustCol);
    g.ring?.(x+wall*10,y-18,mint,42);g.note?.(64,.09,'triangle',.2);
   }else{
    spawnDust(x,y,7,-vx*.22,-25,95,40,dustCol);
    g.note?.(59,.08,'triangle',.16);
   }
   vy=-600;ground=false;grace=jumpBuffer=coyote=0;squash=-.22;
   g.burst(x,y,'#fee8c2',8);g.fx('jump')
  }
  if(lock<=0)vx+=(steer*280-vx)*dt*(ground?28:16);
  if(Math.abs(vx)>20)face=Math.sign(vx);
  let X=x+vx*dt;
  function stop(direction){wall=direction;grace=.108;vx=0}
  if(X<13){X=13;stop(-1)}
  if(X>947){X=947;stop(1)}
  for(const [u,v,w,h=540-v] of ramps())if(y>v+.01&&y-41<v+h-.01){
   if(x+13<=u+.01&&X+13>u){X=u-13;stop(1)}
   if(x-13>=u+w-.01&&X-13<u+w){X=u+w+13;stop(-1)}
  }
  x=X;prevVy=vy;vy+=1260*dt;
  if(grace>0&&wall===Math.sign(steer)&&vy>112){
   vy=112;
   if((slideTick-=dt)<=0){slideTick=.065;spawnDust(x+wall*11,y-20,2,-wall*26,-35,16,24,dustCol)}
  }
  let Y=y+vy*dt;wasGround=ground;ground=false;
  for(const [u,v,w,h=540-v] of ramps())if(x+12>u&&x-12<u+w){
   if(y<=v+.01&&Y>v){Y=v;ground=true;vy=0;coyote=.095}
   if(y-41>=v+h-.01&&Y-41<v+h){Y=v+h+41;vy=0}
  }
  y=Y;if(y<47){y=47;vy=Math.max(0,vy)}
  if(!wasGround&&ground&&prevVy>140){
   const n=Math.min(11,4+Math.floor(prevVy/110));
   spawnDust(x,y,n,0,-18,160,48,dustCol);
   squash=clamp(prevVy/760,.14,.34);
   g.note?.(45,.06,'triangle',.12)
  }
  if(y>540||rooms[room][4].some(([u,v,w])=>x>u-5&&x<u+w+5&&y>=v-15&&y<=v+10)){
   fall();return
  }
  if(ground){refill();flight=0}
  if(flight>0&&(!trail.length||trail[trail.length-1].life<.195))
   trail.push({x,y:y-16,life:.22});
  if((flight>0||launch>0)&&(!afterimages.length||afterimages[afterimages.length-1].life<.145)){
   afterimages.push({x,y,face,life:.19,max:.19,col:launch>0?mint:blue});
  }
  for(const wing of wings)if(!charge&&!wing.used&&Math.hypot(x-wing.u,y-22-wing.v)<53){
   charge=wing.used=true;g.burst(wing.u,wing.v,blue,10);g.fx('score');
   spawnFeathers(wing.u,wing.v,7);g.ring?.(wing.u,wing.v,blue,46);g.note?.(79,.12,'sine',.2);
  }
  const [cx,cy]=flights[room][0];
  if(!crowned&&Math.hypot(x-cx,y-22-cy)<40){
   crowned=true;crowns++;score+=250;g.score(score);g.fx('clear');g.burst(cx,cy,gold,24);
   g.popup(cx,cy+45,'CROWN  +250',gold);
   g.hitstop?.(.055);g.flash?.('#fff4b8',.26);g.ring?.(cx,cy,gold,90);
   g.chord?.([72,76,79,84],.3,'triangle',.28)
  }
  if(ground&&rooms[room][5]?.some(([u,v,w])=>y===v&&x>=u-3&&x<=u+w+3)){
   vy=-885;ground=false;grace=coyote=jumpBuffer=lock=0;launch=.7;squash=-.34;
   g.burst(x,y,mint,15);g.fx('jump');
   spawnDust(x,y,10,0,-85,120,70,mint);g.ring?.(x,y,mint,68);g.note?.(76,.16,'triangle',.24)
  }
  for(const coin of coins)if(!coin.hit&&Math.hypot(x-coin.x,y-22-coin.y)<38){
   coin.hit=true;count++;score+=100;g.score(score);g.fx('score');g.burst(coin.x,coin.y,gold,14);
   g.ring?.(coin.x,coin.y,count===3?mint:gold,count===3?72:46);
   g.note?.([72,76,84][count-1]||79,.16,'triangle',.24);
   if(count===3){const [ex,ey]=rooms[room][1];g.ring?.(ex,ey-35,mint,88)}
   g.popup(coin.x,coin.y,count===3?'GATE OPEN':'+100',gold)
  }
  const [ex,ey]=rooms[room][1];
  if(count===3&&Math.abs(x-ex)<27&&Math.abs(y-ey)<33){
   if(clean){if(crowned)g.medal(2);score+=100;g.popup(480,141,'FLAWLESS  +100',mint)}
   score+=250+Math.max(0,200-Math.floor(age)*5);g.score(score);g.fx('clear');
   g.flash?.('#9cffe8',.28);g.ring?.(ex,ey-35,mint,110);g.chord?.([67,71,74,79],.28,'triangle',.26);
   if(room===rooms.length-1){g.over('Sunrise!',3*(rooms.length-first)+' stones · '+crowns+' crowns · '+miss+' falls');return}
   room++;start()
  }
 }
 function draw(){
  const high=room>=6;
  c.save();
  c.translate(480-camX,270-camY);c.scale(1.018,1.018);c.translate(-480,-270);
  a.sky(...(high?['#111f4c','#254b89','#75e4ce']:room%2?['#262357','#743fad','#ff9367']:['#393c98','#fa869b','#ffd194']));
  a.stars(-t*2,0,'#ffe7db9e');
  if(high){
   acGlow(c,533,272,198,'#89f6f7ae');disc(533,272,93,'#cdf9fa');
   disc(533,272,111,null,111,'#83fff9ad',2);
   for(let i=0;i<12;i++)a.at(533,272,t*.08+i*a.tau/12,1,()=>{
    poly('#bbfff4',-4,111,0,125,4,111,0,101)
   })
  }else{disc(533,272,99,'#fff3c6');disc(533,272,110,null,110,'#ffecb685',3)}
  for(let i=0;i<16;i++){
   const u=i*66,v=265+63*Math.sin(i*47);rect(u,v,72,310,high?'#234878':'#783d87');
   poly(high?'#38619b':'#8b5498',u-17,v+3,u+31,v-49,u+83,v+3);
   for(let k=0;k<4;k++)rect(u+8+k*15,v+11,8,94,high?'#193662':'#563079')
  }
  rect(0,302,960,240,grad(0,302,0,540,'#ea668000',high?'#7847ad':'#fd7055'));
  // Warm sandstone torchlight / sky-temple brazier ambient pools behind ledges
  for(const tr of torches){
   const flk=1+.12*Math.sin(t*11+tr.phase)+.07*Math.cos(t*19+tr.phase*2);
   acGlow(c,tr.x,tr.y-26,88*flk,high?'#50fff052':'#ff9d3b66');
  }
  for(let j=0;j<18;j++)disc(j*58,540+Math.sin(t*2+j*3)*5,49,'#ffd358',21);
  rect(0,530,960,12,'#ff7041');
  for(const [u,v,w,h=540-v] of ramps()){
   rect(u,v,w,h,high?'#16234d':'#211c47');
   c.save();c.beginPath();c.rect(u,v,w,h);c.clip();
   for(let j=0;j<h;j+=29)for(let i=(j%2)*-24;i<w;i+=48){
    rr(c,u+i+1,v+j,46,27,3,(j+i)%5?(high?'#233b6e':'#3d2952'):(high?'#2f4f88':'#543763'));
    rect(u+i+3,v+j+2,42,2,high?'#7beeff22':'#ffd69422');
    if(!j)rect(u+i+4,v+11,12,6,high?'#49c2bd':'#cf713f')
   }
   rect(u,v,w,11,high?'#4fd8d1':'#ff9b45');rect(u,v,w,4,high?'#e2ffff':'#fff3ac');
   // Warm torch bounce light on sandstone top edge
   for(const tr of torches)if(Math.abs(tr.y-v)<4&&tr.x>=u&&tr.x<=u+w){
    acGlow(c,tr.x,v,68,high?'#8efffa5c':'#ffbf5970');
   }
   c.restore();
   // Subtle carved side bevel
   line(high?'#8af7ff38':'#ffcf8538',2,u+1,v+2,u+1,v+h);
   line('#09071a66',2,u+w-1,v+2,u+w-1,v+h)
  }
  // Temple wall torches / braziers
  for(const tr of torches){
   const tx=tr.x,ty=tr.y,flk=Math.sin(t*14+tr.phase)*3+Math.cos(t*23+tr.phase)*1.6;
   rect(tx-3,ty-22,6,22,'#2c2142');
   poly('#523a60',tx-9,ty-22,tx+9,ty-22,tx+5,ty-14,tx-5,ty-14);
   rect(tx-10,ty-24,20,3,high?mint:'#ffbd63');
   acGlow(c,tx,ty-30,42+flk*2,high?'#72fff585':'#ffae4299');
   poly(high?'#2de8d8':'#ff5a24',tx-7,ty-24,tx+flk*.4,ty-44-flk,tx+7,ty-24);
   poly(high?'#b8fff9':'#ffcb47',tx-4,ty-24,tx+flk*.25,ty-38-flk*.6,tx+4,ty-24);
   disc(tx,ty-27,3.2,'#ffffff')
  }
  for(const e of torchEmbers){
   c.save();c.globalAlpha=clamp(e.life/e.max,0,1);
   disc(e.x,e.y,2.2,e.col);c.restore()
  }
  for(const [u,v,w] of rooms[room][5]||[]){
   const m=u+w/2;
   acGlow(c,m,v-13,57,'#36ffe890');
   rr(c,u,v-7,w,23,6,'#0e4d65',mint,2);
   rect(u+3,v-6,w-6,6,'#deffff');
   for(let j=0;j<3;j++){
    const yy=v-9-j*11-4*Math.sin(t*6);
    line(j===2?'#bcfffc':mint,4,m-12,yy,m,yy-7,m+12,yy)
   }
   for(let j=10;j<w-1;j+=12)line(mint,3,u+j-4,v+10,u+j,v+5,u+j+4,v+10)
  }
  for(const [u,v,w] of rooms[room][4])for(let i=0;i<w;i+=13)poly('#ff6764',u+i,v,u+i+6,v-24,u+i+13,v);
  const [ex,ey]=rooms[room][1];
  if(count===3){
   rect(ex-26,0,52,ey-70,grad(0,0,0,ey-70,'#62f6d900','#62f6d940'));
   acGlow(c,ex,ey-35,92,'#62f6d9be')
  }
  rr(c,ex-30,ey-76,60,76,[28,28,0,0],count===3?'#34cfc1':'#382456',count===3?mint:'#df9952',4);
  if(count===3)line('white',5,ex-8,ey-46,ex+5,ey-35,ex-8,ey-24);
  else{
   disc(ex,ey-39,9,null,10,gold,3);rr(c,ex-13,ey-39,26,17,3,gold)
  }
  for(const coin of coins)if(!coin.hit){
   const cy=coin.y+Math.sin(t*3+coin.x)*5;
   acGlow(c,coin.x,cy,38,'#ffd852c9');a.at(coin.x,cy,t*.9,1,()=>{
    a.star(0,0,21,'#fff49c');disc(0,0,10,'#ff993e',10,'#ffffdb',3)
   })
  }
  // Crown sparkle beacon
  if(!crowned){
   const [cx,cy]=flights[room][0],bob=cy+4*Math.sin(3*t);
   const beamW=22+4*Math.sin(t*4);
   rect(cx-beamW,0,beamW*2,bob+18,grad(0,0,0,bob+18,'#ffe97800','#ffe97836','#ffd14768'));
   rect(cx-5,0,10,bob+10,grad(0,0,0,bob+10,'#ffffff00','#fff9c455','#ffffff94'));
   for(let i=0;i<5;i++){
    const f=acMod(t*.55+i*.2,1),my=bob+12-f*(bob+18),mx=cx+Math.sin(t*4+i*2.1)*14;
    c.save();c.globalAlpha=(1-f)*.85;a.star(mx,my,3.5+2*(1-f),'#fff9b8');c.restore()
   }
   acGlow(c,cx,bob,66,'#ffb333d4');
   disc(cx,bob,32+5*Math.sin(t*5),null,32+5*Math.sin(t*5),'#ffe57a55',2);
   crown(cx,bob,1);
   for(let i=0;i<4;i++){
    const r=t*1.8+i*a.tau/4;
    a.star(cx+34*Math.cos(r),bob+24*Math.sin(r),5+2.5*Math.sin(4*r),'#fff7b8')
   }
  }
  for(const {u,v,used} of wings){
   if(used){
    disc(u,v,6,null,6,'#e0ffff80',2);continue
   }
   a.at(u,v+3*Math.sin(t*3+u),0,1,()=>{
    acGlow(c,0,0,46,'#80faffb8');
    feathers(1,Math.sin(t*6+u)*.27);
    disc(0,0,10,'#193472',10,'#c7ffff',2);
    line(blue,3,-5,2,0,-4,5,2)
   })
  }
  for(const dot of trail){
   const k=dot.life/.22;
   for(let i of [-1,1])disc(dot.x+i*(24-10*k),dot.y,5*k,blue,7*k)
  }
  // Dust puffs
  for(const p of puffs){
   const k=clamp(p.life/p.max,0,1);
   c.save();c.globalAlpha=k*.78;
   disc(p.x,p.y,p.r*(1.35-k*.4),p.col);c.restore()
  }
  // Wing-jump feather particles
  for(const f of feathersFx){
   const k=clamp(f.life/f.max,0,1);
   c.save();c.globalAlpha=Math.min(1,k*1.6);
   a.at(f.x,f.y,f.rot,f.sz,()=>{
    poly(f.col,-10,0,-2,-4,10,0,-2,4);
    line('#ffffff',1.4,-8,0,8,0)
   });
   c.restore()
  }
  // Celeste flight/launch ghost afterimages
  for(const g0 of afterimages){
   const k=clamp(g0.life/g0.max,0,1);
   c.save();c.globalAlpha=k*.38;
   a.at(g0.x,g0.y,0,1,()=>{
    c.scale(g0.face,1);
    rr(c,-14,-46,28,42,9,g0.col)
   });
   c.restore()
  }
  if(reset<=0&&launch>0){
   c.save();c.globalAlpha=launch/.7;
   for(let j=-1;j<=1;j++)line(mint,4,x+j*9,y,x+j*9-vx*.05,y+(-vy*.08+15)*(1-Math.abs(j)*.22));
   c.restore()
  }
  if(reset<=0)a.at(x,y,0,1,()=>{
   const sx=1+squash*.45,sy=1-squash*.38;
   c.scale(sx,sy);
   if(charge||flight>.26)a.at(0,-18,0,1.28,()=>{
    acGlow(c,0,0,49,'#64ecff9e');feathers(1,charge ? .29*Math.sin(t*10) : -.5+(.52-flight)*4)
   });
   c.scale(face,1);xExplorer(c,Math.abs(vx)>30?t:0,!ground);
   if(crowned)crown(0,-53,.58)
  });
  c.restore();
  // Room transition polish curtain & title sweep
  if(roomFade>0){
   const k=roomFade/.48;
   c.save();c.globalAlpha=k*.42;rect(0,0,960,540,high?'#0b1a3d':'#180d2c');
   c.globalAlpha=Math.min(1,k*1.8);
   rr(c,320,230,320,76,18,'#0e1330e6',high?mint:gold,2.5);
   txt(c,(high?'SKY TEMPLE  ·  ':'SUNVAULT  ·  ')+'ROOM '+(room+1),480,269,22,high?mint:gold);
   c.restore()
  }
  a.badge(ex<180&&ey<135?170:14,15,161,'ROOM '+(room+1)+' / '+rooms.length);
  const hintX=ex<180&&ey<135?342:ex>775&&ey<135?186:245;
  if(charge&&!learned)a.badge(hintX,15,370,'WINGS READY  •  JUMP AGAIN IN MIDAIR',blue);
  else if(room===6&&age<4)a.badge(245,15,476,'STEP ON THE SPRING  •  STEER IN THE AIR',mint);
  else if(room===2&&count===0)a.badge(hintX,15,370,'JUMP AGAIN ON A WALL TO KICK AWAY',mint);
  else if(room===0&&age<5&&!learned)a.badge(245,15,476,'SPACE OR SWIPE UP  •  CATCH BLUE WINGS',blue);
  else if(charge)a.badge(396,15,168,'WINGS READY',blue);
  const hud=ex>775&&ey<135?646:808;
  rr(c,hud-81,15,75,39,14,'#171637c9');
  crown(hud-60,37,.64);txt(c,String(crowns),hud-28,35,18,gold);
  rr(c,hud,15,139,39,14,'#171637c9');for(let i=0;i<3;i++)a.star(hud+29+i*40,34,16,i<count?'#ffdd56':'#665983')
 }
 return {draw,update,key(k){if(['Space','ArrowUp','KeyW'].includes(k))jumpBuffer=.14},
  pointer(type,u,v){
   if(type==='up'){fingers=null;return}
   if(type==='down'){
    fingers={x:u,y:v};
    if(v<y-70||(charge&&!ground))jumpBuffer=.135
   }else if(fingers){
    fingers.x=u;fingers.y=Math.max(v,fingers.y);
    if(v<fingers.y-30){jumpBuffer=.135;fingers.y=v}
   }
  }
 }
}


// === gridironRush ===
function gridironRush(g){
 const {c,R,D,L,P,G,T,at,ax,ay,action,pi}=spTools(g);
 const white='#f6fbff',aqua='#4be9ff',gold='#ffda64',navy='#09172e',red='#ff6b70';
 const teams=[
  ['FOXES','#f84840','#8d2235'],['WOLVES','#ad65fa','#56208c'],
  ['MINERS','#ffc239','#ac490d'],['KINGS','#fe488c','#a10b70']
 ];
 const roles=['Quarterback','Running back','Defense'];
 const season=g.mode===1;
 const career=season&&saved.season?{...saved.season,levels:[...saved.season.levels]}:
  {week:0,wins:0,levels:[0,0,0],total:0};
 const {week,levels}=career,[rival,jersey,shade]=teams[week];
 const calls=['Slant','Deep cross','Sweep'];
 const lanes=[
  [[0,8,6,9,15,20,27,24],[0,32,7,32,12,37,25,35]],
  [[0,8,12,12,27,5,35,6],[0,32,9,28,23,14,34,12]]
 ];
 let phase=season?'coach':'call',clock=0,time=0,drive=1,home=0,away=0,down=1,line=30,target=40;
 let camera=line-12,passer,runner,catches=[],guards=[],foes=[],pass=null,play=0,aim=0,pressY=null;
 let score=career.total,summary='',note='',follow='call',dodging=0,cool=0,banner='',bannerTime=0;
 let kickoff=true,returning=false,wing=null,toss=null,pitchedAt=null,completed=false;
 const hasFourth=()=>kickoff||line>=60;
 const mint='#88ffb2';
 let kick=0,kickHit=false,kickX=0,ending=false,title='';
 let dragAim=null,turf=[],fireworks=[],tackleFlash=null,nflBanner=null,crowdCheer=0;
 const X=x=>Math.round((x-camera)*18.5),Y=y=>Math.round(110+y*8.1);
 const stateOfGame=()=>week===3?'FINAL':'WEEK '+(week+1);
 const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.67);
 const add=n=>{score+=n;g.score(score)};
 const spot=()=>Math.round(line===50?50:line>50?100-line:line);
 const downText=()=>['1st','2nd','3rd','4th'][down-1]+' & '+(target===100?'goal':target-line);
 const say=(s,t=.8)=>{banner=s;bannerTime=t};
 function showBroadcast(head,sub,accent=gold,dur=1.55){
  nflBanner={head,sub,accent,t:0,dur}
 }
 function launchFireworks(count=6){
  crowdCheer=2.2;
  const cols=[gold,aqua,mint,'#ff6ba8','#ffffff','#ff9842'];
  for(let i=0;i<count;i++){
   const bx=120+Math.random()*720,by=82+Math.random()*130,col=cols[i%cols.length];
   fireworks.push({type:'rocket',x:bx+(Math.random()-.5)*70,y:440,tx:bx,ty:by,t:0,delay:i*.16,dur:.34+Math.random()*.16,col})
  }
 }
 function spawnTurf(sx,sy,n=8,dirX=-1){
  for(let i=0;i<n;i++){
   if(turf.length>65)turf.shift();
   turf.push({
    x:sx+(Math.random()-.5)*12,y:sy+(Math.random()-.5)*6,
    vx:dirX*(35+Math.random()*95)+(Math.random()-.5)*55,
    vy:-30-Math.random()*85,r:2+Math.random()*2.5,
    life:.25+Math.random()*.24,max:.49,col:i%4===0?white:i%2?'#4cd98d':'#1a5c3d'
   })
  }
 }
 function enter(name){phase=name;clock=0;pressY=null;dragAim=null}
 function player(x,y,num){
  return {x,y,num,daze:0,step:gameRoll()*5,dir:1,speed:0}
 }
 function align(){
  wing=toss=pitchedAt=null;completed=returning=false;
  passer=player(line-3.2,20,7);runner=null;pass=null;
  const route=lanes[play===1?1:0];
  catches=route.map((r,i)=>({...player(line,r[1],i?88:11),route:r,progress:0,pace:i?8.8:9.6}));
  guards=[player(line,15,54),player(line,20,66),player(line,25,73)];
  const offset=week*.35;
  foes=[[3,15],[3,20],[3,25],[7-offset,rand(4,13)],[8-offset,rand(27,36)],[13,rand(15,26)],[23,rand(7,33)],[36,rand(4,18)],[43,rand(21,36)]]
   .map(([x,y],i)=>({...player(Math.min(i<7?103:99,line+x),y,[95,90,93,22,33,45,26,29,40][i]),dir:-1,lane:y}));
  dodging=cool=0;camera=line-12;aim=0;dragAim=null
 }
 align();
 function train(i){
  levels[i]++;g.score(score);g.fx('clear');enter('call');say(roles[i]+' upgraded',1.25)
 }
 function startPlay(i){
  const receive=kickoff&&i===3;
  kickoff=false;play=i;bannerTime=0;align();g.fx('jump');
  if(receive){returnKick();return}
  if(i===3){enter('kick');return}
  if(i===2){takeBall(passer);return}
  enter('pocket')
 }
 function takeBall(p){
  runner=p;pass=null;enter('run');
  wing=player(p.x-2.3,clamp(p.y+(p.y<20?9:-9),4,36),23);
  wing.side=p.y<20?1:-1
 }
 // The first wave spreads across three lanes. Read it before committing the blockers.
 function returnKick(){
  returning=true;camera=-5;runner=passer=player(7,20,21);catches=[];
  guards=[player(15,15,54),player(16,25,73)];
  const gap=Math.floor(gameRoll()*3);
  foes=[[26,6],[27,20],[26,34],[34,12],[34,28],[45,7],[45,33],[62,20],[79,rand(9,31)]]
   .map(([x,y],i)=>({...player(x+rand(1,5)+(i===gap?11:0),y,10+i*7),dir:-1,lane:y+rand(-3,3)}));
  aim=1;enter('lane')
 }
 function chooseLane(i){
  aim=i;enter('receive');g.fx('shoot')
 }
 const laneY=()=>7+13*aim;
 function kickTick(dt){
  const y=laneY();
  for(const [i,p] of guards.entries())move(p,19,clamp(y+(i?5:-5),2,38),16,dt);
  move(runner,7,y,12,dt);
  for(const f of foes)move(f,f.x-10,f.lane,2.5,dt);
  if(clock>=1.05){takeBall(runner);g.fx('score');g.burst(X(7),Y(y),gold,12)}
 }
 function block(dt){
  for(const p of guards){
   if(p.used)continue;
   let near=null;
   for(const f of foes){
    if(f.daze>0||f.x<runner.x-1||Math.abs(f.y-p.y)>8)continue;
    if(!near||dist(p,f)<dist(p,near))near=f
   }
   if(!near){move(p,runner.x+7,p.y,9,dt);continue}
   move(p,near.x,near.y,8,dt);
   if(dist(p,near)<1.9){
    near.daze=1.55;p.used=true;p.speed=0;
    g.burst(X(p.x),Y(p.y)-10,mint,10);g.fx('hit');
    g.hitstop?.(.035);g.ring?.(X(p.x),Y(p.y)-12,mint,48);spawnTurf(X(p.x),Y(p.y),6,1)
   }
  }
 }
 function pitch(){
  if(!wing||toss||dodging)return;
  toss={from:runner,t:0};g.fx('shoot')
 }
 // A lateral keeps the defense chasing the original carrier until the exchange.
 function support(dt){
  if(!wing)return;
  if(!toss){
   if(wing.side>0&&runner.y>31||wing.side<0&&runner.y<9)wing.side*=-1;
   move(wing,runner.x-2.3,clamp(runner.y+wing.side*10,2,38),14,dt);
   wing.dir=1;return
  }
  toss.t+=dt;
  move(wing,toss.from.x-.65,wing.y,12,dt);
  if(toss.t>=.32){
   pitchedAt=wing.x;runner=wing;wing=toss=null;
   g.fx('score');g.burst(X(runner.x),Y(runner.y),mint,10);g.ring?.(X(runner.x),Y(runner.y),mint,50);
   say('Pitch to #23!',.55)
  }
 }
 function position(r,t){
  const a=r.route;let d=r.pace*t;
  for(let j=2;j<a.length;j+=2){
   const dx=a[j]-a[j-2],dy=a[j+1]-a[j-1],length=Math.hypot(dx,dy*.65);
   if(d<length)return {x:Math.min(103,line+a[j-2]+dx*d/length),y:a[j-1]+dy*d/length};
   d-=length
  }
  return {x:Math.min(103,line+a.at(-2)),y:a.at(-1)}
 }
 function move(p,x,y,pace,dt){
  const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy*.66);
  const f=l===0?0:Math.min(pace*dt/l,1);
  p.x+=dx*f;p.y+=dy*f;p.speed=f*l/dt;
  if(Math.abs(dx)>.25)p.dir=dx>0?1:-1;
  p.step+=dt*1.75*p.speed
 }
 function targetFor(i){
  const r=catches[i],p=passer;
  let duration=.25+dist(p,r)/34;
  for(let j=0;j<3;j++)duration=.19+dist(p,position(r,r.progress+duration))/(33+levels[0]*5);
  const end=position(r,r.progress+duration);
  // Show coverage at the projected landing point, including defenders closing in.
  const delay=.17+.06*levels[0];
  const pace=3.1+.34*week;
  const chase=pace*Math.max(0,duration-delay);
  const nearby=Math.min(...foes.slice(3).map(f=>dist(f,end)));
  const risk=duration>.81&&nearby<chase*.65?2:nearby<chase+1.04?1:0;
  return {r,start:{x:p.x,y:p.y},end,duration,t:0,delay,pace,risk}
 }
 function computeAim(sx,sy,cx,cy){
  const pullBack=cx<sx-12;
  const tx=pullBack?clamp(passer.x+6+(sx-cx)*.145,passer.x+4,103):clamp(cx/18.5+camera,passer.x+4,103);
  const ty=pullBack?clamp(passer.y+(sy-cy)*.135,2,38):clamp((cy-110)/8.1,2,38);
  const end={x:tx,y:ty};
  const duration=clamp(.2+dist(passer,end)/(33+levels[0]*5),.26,1.12);
  let best=0,bestD=Infinity;
  catches.forEach((r,i)=>{
   const q=position(r,r.progress+duration);
   const d=Math.hypot(q.x-tx,(q.y-ty)*.7);
   if(d<bestD){bestD=d;best=i}
  });
  const delay=.17+.06*levels[0],pace=3.1+.34*week;
  const chase=pace*Math.max(0,duration-delay);
  const nearby=Math.min(...foes.slice(3).map(f=>dist(f,end)));
  const risk=duration>.81&&nearby<chase*.65?2:nearby<chase+1.04?1:0;
  return {tx,ty,duration,targetIdx:best,risk,delay,pace,pullBack}
 }
 function throwBall(i){
  if(phase!=='pocket')return;
  pass=targetFor(i);g.fx('shoot');g.note?.(64,.09,'triangle',.18);enter('flight')
 }
 function throwAimed(info){
  if(phase!=='pocket')return;
  const r=catches[info.targetIdx];
  pass={r,start:{x:passer.x,y:passer.y},end:{x:info.tx,y:info.ty},duration:info.duration,t:0,delay:info.delay,pace:info.pace,risk:info.risk,manual:true};
  g.fx('shoot');g.note?.(67,.1,'triangle',.2);enter('flight')
 }
 function dodge(){
  if(toss||cool>0||phase!=='run')return;
  dodging=.32+.035*levels[1];cool=2.45-levels[1]*.14;g.fx('jump');
  g.burst(X(runner.x),Y(runner.y),aqua,8);
  g.ring?.(X(runner.x),Y(runner.y)-12,aqua,46);spawnTurf(X(runner.x),Y(runner.y),7,-1)
 }
 function result(head,sub,next){
  summary=head;note=sub;follow=next;enter('result');bannerTime=0
 }
 function endDrive(points,why){
  home+=points;
  if(points){
   add(points*110);g.fx('clear');g.burst(480,205,gold,42);
   if(points===7){
    launchFireworks(8);showBroadcast('TOUCHDOWN!','COMETS +7  ·  STANDS ERUPT',gold,2.1);
    g.flash?.('#ffe875',.32);g.chord?.([60,64,67,72],.38,'triangle',.3)
   }else{
    launchFireworks(5);showBroadcast('FIELD GOAL!','IT IS GOOD!  +3',mint,1.8);
    g.flash?.('#8cffd8',.24);g.chord?.([64,67,71,76],.3,'triangle',.26)
   }
  }else{
   g.fx('hit');
   showBroadcast(why.toUpperCase(),'DEFENSE TAKES THE FIELD',red,1.4)
  }
  summary=why;enter('reply');bannerTime=0
 }
 function simulate(){
  const v=gameRoll()+levels[2]*.105-week*.048;
  const conceded=v<.35?7:v<.68?3:0;
  const reply=conceded===7?rival+' scored a touchdown':conceded===3?rival+' kicked a field goal':'Your defense stopped the '+rival.toLowerCase();
  resolveReply(conceded,reply)
 }
 function resolveReply(conceded,reply){
  away+=conceded;
  const why=summary;
  if(drive<2){result(why,reply,'drive');return}
  if(home===away){result('Tied at '+home+' · Overtime','One more drive. Any score wins.','overtime');return}
  finishGame(why+'  ·  '+reply)
 }
 // A single contested play decides the reply. The goal is on the left.
 let stand=null;
 function defend(){
  camera=-9.8;
  const side=gameRoll()<.5?-1:1,kind=Math.floor(gameRoll()*4);
  const primary=player(32,20+side*14,side>0?81:14),other=player(32,20-side*14,side>0?14:81);
  const safety=player(9,20,24),qb=player(36,20,9);
  const run=kind===3;
  const end={x:16,y:20+side*[12,-7,3,11][kind]};
  const cuts=[-9,9,10,-11];
  stand={safety,qb,primary,other,end,run,origin:primary.y,cut:side*cuts[kind],
   throwAt:1.02,land:1.94,ball:qb,dive:0,lock:0,goal:null,
   line:[player(32,16,66),player(32,24,73)],rush:[player(29,16,95),player(29,24,54)]};
  foes=[qb,primary,other,...stand.line];foes.forEach(p=>p.dir=-1);
  g.fx('jump');enter('defend')
 }
 function dive(){
  const s=stand;
  if(s.lock>0)return;
  s.dive=.38;s.lock=1.18;g.fx('jump');
  g.burst(X(s.safety.x),Y(s.safety.y),aqua,7);
  g.ring?.(X(s.safety.x),Y(s.safety.y)-12,aqua,44);spawnTurf(X(s.safety.x),Y(s.safety.y),6,-1)
 }
 function stopReply(points,pick=false){
  const b=stand.ball;
  const pointsWon=pick?250:points===0?150:points===3?50:0;
  if(pointsWon)add(pointsWon);
  const detail=pick?'Interception!  +250':points===0?'Drive stopped!  +150':points===3?'Held to three  +50':rival+' touchdown';
  g.fx(points===7?'hit':'clear');g.shake(points===7?4:6);
  g.hitstop?.(.065);g.flash?.(pick?gold:points===7?jersey:aqua,.28);
  g.ring?.(X(b.x),Y(b.y)-16,pick?gold:points===7?jersey:aqua,86);
  tackleFlash={x:X(b.x),y:Y(b.y)-18,col:pick?gold:aqua,age:0,max:.38,label:pick?'PICKED!':points===0?'BIG HIT!':''};
  spawnTurf(X(b.x),Y(b.y),12,1);
  if(pick){launchFireworks(6);showBroadcast('INTERCEPTION!','COMETS TAKEOVER  +250',gold,1.7)}
  else if(points===0)showBroadcast('DRIVE STOPPED!','CLUTCH TACKLE  +150',aqua,1.5);
  else if(points===7)showBroadcast(rival+' TD','OPPONENT SCORES +7',red,1.4);
  g.burst(X(b.x),Y(b.y)-16,points===7?jersey:pick?gold:aqua,27);
  resolveReply(points,detail)
 }
 function defendTick(dt){
  const s=stand,{safety:p,qb,primary,other,end,run,land,throwAt}=s;
  const level=levels[2];
  s.lock=Math.max(0,s.lock-dt);s.dive=Math.max(0,s.dive-dt);
  const recovering=!s.dive&&s.lock>.32;
  p.daze=recovering ? .2 : 0;
  if(s.dive){
   const reach=!s.ball?Math.max(p.x,end.x):23;
   move(p,reach,p.y,21,dt)
  }else if(!recovering){
   const h=ax(),v=ay(),pace=11.8+level*.75;
   if(h||v)s.goal=null;
   const t=s.goal||{x:p.x+h*9,y:p.y+v*14};
   move(p,clamp(t.x,1,17),clamp(t.y,1,39),pace,dt);
  }
  p.dir=1;
  const age=Math.max(0,clock-.24);
  for(let i=0;i<2;i++){
   const a=s.line[i],r=s.rush[i];
   if(clock<1.46){
    move(a,32.6,a.y,1,dt);move(r,31.2,r.y,4,dt)
   }else{
    const mark=s.ball||primary;move(r,mark.x,mark.y,6,dt);move(a,r.x+1.8,r.y,6,dt)
   }
  }
  if(clock<land){
   const t=clamp(age/(land-.24),0,1);
   const curve=t*t*(3-2*t);
   primary.x=32-16*t;primary.y=s.origin+((run?20:end.y)-s.origin)*curve;
   primary.step+=dt*18;primary.speed=9;
   move(other,6,40-end.y,9,dt);
   if(run){
    move(qb,13,end.y,10.4+week*.32,dt)
   }else if(clock<throwAt)move(qb,38,20,2,dt);
   else if(s.ball===qb){s.ball=null;g.fx('shoot')}
  }else{
   if(!s.ball){
    s.ball=primary;primary.x=end.x;primary.y=end.y;
    if(s.dive&&dist(p,primary)<3.15+level*.22){s.ball=p;stopReply(0,true);return}
    g.fx('score')
   }
   const b=s.ball;
   const y=b.x>12?end.y:clamp(end.y+s.cut,3,37);
   move(b,b.x-7,y,10.8+week*.46,dt);
   move(other,-2,other.y,8,dt);
   if(run)move(primary,-2,primary.y,9.3,dt)
  }
  if(s.ball&&(run||s.ball===primary)){
   const b=s.ball;
   if(b.x<=0){stopReply(7);return}
   if(!recovering&&dist(p,b)<(s.dive?2.72:1.52)+level*.18)stopReply(b.x>=12?0:3)
  }
 }
 function settle(points,why){
  if(drive<3){endDrive(points,why);return}
  if(points){
   home+=points;add(points*110);launchFireworks(8);
   showBroadcast(points===7?'OT TOUCHDOWN!':'OT FIELD GOAL!','COMETS WALK-OFF WINNER!',gold,2.2)
  }else away+=3;
  finishGame(points?why:'Overtime turnover · '+rival+' kick the winner')
 }
 function finishGame(detail){
  const won=home>away;
  if(won){add(500);career.wins++;g.fx('clear');g.burst(480,200,aqua,40);launchFireworks(9)}
  title=won?'Comets win!':rival[0]+rival.slice(1).toLowerCase()+' win';
  ending=!season||week===3||(week===2&&career.wins<2);
  if(season){
   if(!ending){
    saved.season={week:week+1,wins:career.wins,levels:[...levels],total:score};
    detail=week===2?'Finals berth clinched! Pick your last upgrade.':detail
   }else{
    saved.season=null;
    if(week===3&&won){title='League champions!';add(2000);launchFireworks(12);showBroadcast('CHAMPIONS!','RETRO BOWL TITLE CLINCHED!',gold,2.4)}
    if(week===2)title='Season complete'
   }
   save()
  }
  result(title,detail,ending?'finish':'week')
 }
 function endPlay(why,mark=line){
  if(mark>=100&&pitchedAt!==null&&completed)g.medal(2);
  if(returning){
   const start=clamp(Math.floor(mark+.05),1,99);
   if(mark>=100||start>30)g.medal(0);
   add(Math.max(0,Math.floor(mark)-7)*5);
   if(mark<100){
    line=start;target=Math.min(100,line+10);down=1;
    g.fx(start>30?'clear':'hit');
    if(start>30)showBroadcast('BIG RETURN!',(start-7)+' YARDS  ·  COMETS BALL',aqua,1.4);
    result((start-7)+' yd return',downText()+' at the '+(line>50?'opposing ':'own ')+spot(),'call');
    return
   }
  }
  if(mark>=100){settle(7,'Touchdown!  +7');return}
  if(mark<=0){away+=2;settle(0,'Safety');return}
  const next=clamp(Math.floor(mark+.05),1,99),gain=next-line;
  if(gain>0)add(gain*10);
  const label=(gain>0?'+':'')+gain+' yd';
  line=next;
  if(line>=target){
   down=1;target=Math.min(100,line+10);add(75);g.fx('score');
   g.ring?.(X(line),272,gold,84);g.chord?.([64,67,72],.22,'triangle',.24);
   showBroadcast('FIRST DOWN!','MOVE THE CHAINS  ·  '+label.toUpperCase(),aqua,1.45);
   result('First down!  '+label,downText()+' at the '+spot()+' yard line','call')
  }else if(down===4)settle(0,'Turnover on downs');
  else{
   down++;g.fx('hit');
   if(why==='Sacked')showBroadcast('SACKED!',label.toUpperCase()+'  ·  '+downText().toUpperCase(),red,1.2);
   result(why+(gain?'  ·  '+label:''),downText()+' at the '+spot()+' yard line','call')
  }
 }
 function advance(){
  if(clock<.24)return;
  if(follow==='finish'){
   g.over(title,'Comets '+home+' – '+away+' '+rival+(season?'  ·  '+career.wins+' wins':''));return
  }
  if(follow==='week'){
   // Continue the season without counting a new launch or losing the match high score.
   nextMatch=gridironRush(g);return
  }
  if(follow!=='call'){
   drive++;kickoff=drive===2;down=1;line=drive===3?68:30;target=line+10
  }
  stand=null;play=0;align();enter('call')
 }
 function choose(i){
  if(phase==='lane'&&i<3)chooseLane(i);
  else if(phase==='run'&&i===0)pitch();
  else if(phase==='coach'&&i<3)train(i);
  else if(phase==='call'&&(i<3||(i===3&&hasFourth())))startPlay(i);
  else if(phase==='pocket'){
   if(i<2)throwBall(i);
   else if(i===2)takeBall(passer)
  }
 }
 let nextMatch=null;
 function key(k){
  if(nextMatch)return nextMatch.key(k);
  if(phase==='reply'){
   if(clock>=.24){
    if(k==='Digit1'||k==='ArrowLeft')defend();
    else if(action(k)||k==='Digit2'||k==='ArrowRight')simulate()
   }
   return
  }
  if(phase==='defend'){if(action(k))dive();return}
  if(phase==='result'){if(action(k))advance();return}
  if(/^Digit[1-4]$/.test(k))choose(+k[5]-1);
  else if(action(k)){
   if(phase==='run')dodge();
   else if(phase==='kick')strike();
   else if(phase==='pocket')throwBall(aim);
   else if(phase==='coach'||phase==='call'||phase==='lane')choose(aim)
  }else if(k==='ArrowLeft'||k==='ArrowRight'){
   const count=phase==='call'&&hasFourth()?4:phase==='pocket'?2:3;
   aim=(aim+(k==='ArrowRight'?1:-1)+count)%count
  }
 }
 function pointer(type,x,y){
  if(nextMatch)return nextMatch.pointer(type,x,y);
  if(phase==='reply'){
   if(type==='down'&&clock>=.24&&y>=348&&y<=462&&x>56&&x<904){
    if(x<480)defend();else simulate()
   }
   return
  }
  if(phase==='defend'){
   if(type==='down'&&y>=445){dive();return}
   if((type==='down'||type==='move')&&y<445)stand.goal={x:x/18.5+camera,y:(y-110)/8.1};
   if(type==='cancel')stand.goal=null;
   return
  }
  if(phase==='pocket'&&dragAim){
   if(type==='move'){
    dragAim.cx=x;dragAim.cy=y;
    if(Math.hypot(x-dragAim.sx,y-dragAim.sy)>=14)dragAim.active=true;
    return
   }
   if(type==='up'){
    const d0=dragAim;dragAim=null;
    if(d0.active){throwAimed(computeAim(d0.sx,d0.sy,x,y));return}
    const d=catches.map(p=>Math.hypot(X(p.x)-x,Y(p.y)-18-y));
    if(Math.min(...d)<105)throwBall(d[0]<d[1]?0:1);
    else if(Math.abs(x-X(passer.x))<90)takeBall(passer);
    return
   }
   if(type==='cancel'){dragAim=null;return}
  }
  if(type==='up'||type==='cancel'){pressY=null;dragAim=null;return}
  if(type==='move'){if(pressY!==null)pressY=(y-110)/8.1;return}
  if(type!=='down')return;
  if(phase==='result'){advance();return}
  if(phase==='kick'){strike();return}
  if(phase==='run'){
   if(y>=451&&x>=275&&x<570){pitch();return}
   if(y>=451||Math.abs(y-Y(runner.y))<21)dodge();
   if(y<451)pressY=clamp((y-110)/8.1,0,40);
   return
  }
  if(phase==='coach'){if(y>190&&y<429)choose(clamp(Math.floor(x/320),0,2));return}
  if(y>441){
   choose(clamp(Math.floor(x*(phase==='call'&&hasFourth()?4:3)/960),0,3));return
  }
  if(phase==='pocket'){
   dragAim={sx:x,sy:y,cx:x,cy:y,active:false}
  }
 }
 function cancel(){if(nextMatch)nextMatch.cancel();if(stand)stand.goal=null;pressY=null;dragAim=null}
 function strike(){
  kickX=Math.cos(clock*2.85);kickHit=Math.abs(kickX)<kickWidth();kick=0;enter('sail');g.fx('shoot')
 }
 const kickWidth=()=>.21+(line-60)*.008;
 function tickFx(dt){
  crowdCheer=Math.max(0,crowdCheer-dt);
  if(nflBanner){nflBanner.t+=dt;if(nflBanner.t>=nflBanner.dur)nflBanner=null}
  if(tackleFlash){tackleFlash.age+=dt;if(tackleFlash.age>=tackleFlash.max)tackleFlash=null}
  for(let i=turf.length-1;i>=0;i--){
   const p=turf[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;
   if(p.life<=0)turf.splice(i,1)
  }
  for(let i=fireworks.length-1;i>=0;i--){
   const fw=fireworks[i];
   if(fw.type==='rocket'){
    if(fw.delay>0){fw.delay-=dt;continue}
    fw.t+=dt;
    if(fw.t>=fw.dur){
     fireworks.splice(i,1);
     g.note?.(76+Math.floor(Math.random()*12),.12,'sine',.14);
     for(let k=0;k<22;k++){
      const ang=k/22*pi*2+Math.random()*.15,spd=55+Math.random()*130;
      fireworks.push({type:'spark',x:fw.tx,y:fw.ty,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,life:.65+Math.random()*.35,max:1,col:k%4===0?white:fw.col})
     }
    }
   }else{
    fw.life-=dt;fw.x+=fw.vx*dt;fw.y+=fw.vy*dt;fw.vx*=(1-dt*1.9);fw.vy+=140*dt;
    if(fw.life<=0)fireworks.splice(i,1)
   }
  }
 }
 function update(dt){
  if(nextMatch){nextMatch.update(dt);return}
  clock+=dt;time+=dt;bannerTime-=dt;
  tickFx(dt);
  if(phase==='receive'){kickTick(dt);return}
  if(phase==='defend'){defendTick(dt);return}
  if(phase==='sail'){
   kick+=dt;
   if(kick>=1)settle(kickHit?3:0,kickHit?'Field goal!  +3':'Kick missed');
   return
  }
  if(!['pocket','flight','run'].includes(phase))return;
  if(phase==='pocket'||phase==='flight'){
   for(const r of catches){
    r.progress+=dt;
    if(phase==='flight'&&pass.manual&&r===pass.r){
     move(r,pass.end.x,pass.end.y,13.6,dt)
    }else{
     const q=position(r,r.progress);
     move(r,q.x,q.y,12,dt)
    }
   }
   if(phase==='pocket'){
    passer.y=clamp(passer.y+ay()*8*dt,13,27);
    if(clock>3.25+.26*levels[0]){
     g.hitstop?.(.06);g.flash?.('#ff6b70',.22);g.ring?.(X(passer.x),Y(passer.y)-16,red,64);
     endPlay('Sacked',passer.x);return
    }
   }else{
    pass.t+=dt;
    if(pass.t>=pass.duration){
     const receiver=pass.r;
     if(pass.manual&&dist(receiver,pass.end)>4.2){
      g.fx('hit');endPlay('Incomplete');return
     }
     const nearest=Math.min(...foes.map(f=>dist(f,receiver)));
     if(pass.risk===2&&nearest<.65){g.hitstop?.(.06);g.flash?.('#ff6b70',.25);settle(0,'Intercepted');return}
     if(nearest<1.04){g.hitstop?.(.04);g.ring?.(X(receiver.x),Y(receiver.y)-18,white,52);endPlay('Broken up');return}
     completed=true;takeBall(receiver);add(25);g.fx('score');g.burst(X(runner.x),Y(runner.y)-22,aqua,10);
     g.ring?.(X(runner.x),Y(runner.y)-20,aqua,52);g.note?.(76,.1,'triangle',.2);say('Catch!  +25',.62);
     if(runner.x>=100){settle(7,'Touchdown!  +7');return}
    }
   }
  }
  if(phase==='run'){
   cool=Math.max(0,cool-dt);dodging=Math.max(0,dodging-dt);
   const steer=pressY!==null?clamp((pressY-runner.y)*.65,-1,1):ay()||(play===2&&clock<.6?-1:0);
   support(dt);
   if(!toss){
   runner.y+=dt*steer*(dodging?21:14);
   runner.x+=dt*(10.7+levels[1]*.55+(dodging?5:0)-Math.abs(steer)*1.3);
   runner.dir=1;runner.step+=dt*20;runner.speed=12;
   if(Math.random()<dt*(dodging?26:11))spawnTurf(X(runner.x)-6,Y(runner.y),1,-1)
   }
   if(pitchedAt!==null&&runner.x-pitchedAt>=10&&!runner.brokeFree){runner.brokeFree=true;g.medal(1)}
   if(runner.x>=100){endPlay('',100);return}
   if(runner.y<0||runner.y>40){runner.y=clamp(runner.y,0,40);endPlay('Out of bounds',runner.x);return}
   for(const r of catches)if(r!==runner)move(r,Math.min(102,runner.x+4),r.y,9.8,dt)
  }
  const carrying=phase==='run';
  const focus=carrying?runner.x:phase==='flight'?pass.start.x+(pass.end.x-pass.start.x)*pass.t/pass.duration:line;
  camera+=(focus-12-camera)*(1-Math.exp(-7*dt));
  if(returning)block(dt);
  else for(let i=0;i<guards.length;i++){
   const a=guards[i];
   move(a,line+(carrying?5:1.2),[15,20,25][i],4,dt)
  }
  for(let i=0;i<foes.length;i++){
   const f=foes[i];f.daze-=dt;
   if(f.daze>0)continue;
   if(carrying){
    if(!returning&&i<3&&runner.x<line+4&&dist(guards[i],f)<2.45)continue;
    // Far-side coverage holds its lane until the returner is within closing range.
    if(returning&&f.x-runner.x>19&&Math.abs(f.y-runner.y)>9){
     move(f,f.x-4,f.lane,4,dt);continue
    }
    const lead=clamp((f.x-runner.x)*.48,0,6);
    move(f,runner.x+lead,runner.y,(i<3?6.2:i>=7?9.8:i===5?8.45:8.05)+week*.36,dt);
    if(!toss&&dist(f,runner)<1.48){
     if(dodging){
      f.daze=.85;add(30);say('TRUCKED!  +30',.75);g.fx('score');g.burst(X(f.x),Y(f.y),gold,14);
      g.hitstop?.(.055);g.flash?.('#fff4a8',.24);g.ring?.(X(f.x),Y(f.y)-16,gold,74);g.shake(4.5);
      g.note?.(76,.12,'square',.22);spawnTurf(X(f.x),Y(f.y),10,1);
      tackleFlash={x:X(f.x),y:Y(f.y)-18,col:gold,age:0,max:.36,label:'BROKEN TACKLE!'}
     }else{
      g.shake(5);g.burst(X(runner.x),Y(runner.y),white,16);
      g.hitstop?.(.065);g.flash?.('#ffffff',.22);g.ring?.(X(runner.x),Y(runner.y)-14,white,64);
      g.note?.(38,.18,'sawtooth',.24);spawnTurf(X(runner.x),Y(runner.y),12,-1);
      tackleFlash={x:X(runner.x),y:Y(runner.y)-16,col:white,age:0,max:.36,label:''};
      endPlay('Tackled',runner.x);return
     }
    }
   }else if(i<3){
    move(f,line+2.25,guards[i].y,4,dt)
   }else{
    const r=catches[i===3?0:1];
    if(phase==='flight'){
     if(pass.t>pass.delay)move(f,pass.end.x,pass.end.y,pass.pace,dt)
    }else if(i>=7)move(f,Math.min(99,line+(i===7?36:43)),f.lane+Math.sin(time*2)*2,4,dt);
    else if(i===3||i===4)move(f,r.x+3.8,f.lane*.55+r.y*.45,5+week*.6,dt);
    else move(f,line+(i===5?14:24),f.lane+Math.sin(time*1.7)*5,4,dt)
   }
  }
 }
 // The stands are painted once per match. The field scrolls independently.
 const stands=document.createElement('canvas');stands.width=960;stands.height=56;
 const sc=stands.getContext('2d');
 sc.fillStyle=navy;sc.fillRect(0,0,960,56);
 for(let i=0;i<780;i++){
  sc.fillStyle=[aqua,jersey,'#21618b','#e9eeff','#182848','#4686ba','#192744'][i%7];
  sc.fillRect(gameRoll()*960,gameRoll()*31,3+gameRoll()*3,4)
 }
 for(let i=0;i<12;i++){
  sc.fillStyle=i%2?'#23668b':'#192c4a';sc.fillRect(80*i,34,78,14);
  sc.fillStyle='#ffffff32';sc.fillRect(80*i,34,78,3)
 }
 function field(){
  R(0,0,960,540,navy);
  c.drawImage(stands,0,55);
  // Stadium floodlight beams & crowd flashbulbs
  for(const fx of [130,360,600,830]){
   acGlow(c,fx,60,62,'#9ad8ff24');
   D(fx,59,4,'#fffbe6')
  }
  if(crowdCheer>0){
   for(let i=0;i<14;i++){
    const fx=(i*73+Math.floor(time*18)*41)%940+10,fy=58+(i*19)%32;
    if((i+Math.floor(time*14))%3===0)D(fx,fy,2.8,'#ffffffcc')
   }
  }
  R(0,100,960,346,white);
  R(0,108,960,328,'#288660');
  for(let y=0;y<100;y+=5){
   const x=X(y);if(x<-110||x>960)continue;
   if(y%10===0)R(x,108,X(y+5)-x,328,'#319269');
   L('#e4ffeaca',y%10?1.6:2.5,x,108,x,436);
   for(let a=1;a<5;a++){
    for(const b of [118,222,314,418])R(X(y+a),b,1.6,8,'#dcffe5aa')
   }
   if(y%10===0&&y){
    for(const h of [146,398])at(x,h,h===146?pi:0,()=>{
     T(Math.min(y,100-y),0,0,32,'#ddffead0');
     const d=(h===146?-1:1)*(y>50?1:-1);if(y!==50)P('#ddffead0',d*25,-6,d*35,0,d*25,6)
    })
   }
  }
  for(const side of [0,100]){
   const x=X(side);
   if(x< -220||x>1180)continue;
   const right=side===100;
   R(right?x+4:x-186,108,182,328,right?shade:'#0a4fa1');
   R(x-3,108,6,328,white);
   at(x+(right?92:-92),272,-pi/2,()=>T(right?rival:'COMETS',0,0,60,'#ffffffc9'));
   for(const yy of [102,431])R(x-4,yy,8,12,'#ff804a')
  }
  const mid=X(50);
  if(mid>-100&&mid<1060)at(mid,270,-.32,()=>{
   D(0,0,61,'#11485c60',41,'#effff985',3);
   P('#ffffffbc',-80,-20,25,-20,30,17,-72,25,-44,5,-96,3,-42,-7);
   D(21,-2,32,'#16497b',25,aqua,4);
   P(white,21,-22,27,-9,45,-9,32,1,36,16,21,8,5,16,10,1,-3,-9,15,-9)
  });
  if(returning&&!stand&&phase!=='result'){
   const x=X(30);
   if(x>0){
    R(x-2,105,4,333,gold);rr(c,x-52,112,104,28,7,navy);T('BEAT 30',x,127,17,gold)
   }
   if(phase==='lane'||phase==='receive'){
    for(let i=0;i<3;i++){
     const y=Y(7+i*13),on=i===aim;
     R(X(7),y-32,345,64,on?'#43ffd956':'#07203539');
     for(let j=0;j<4;j++){
      const x=X(10)+j*70+time*45%70;
      L(on?mint:'#ffffff69',6,x,y-12,x+15,y,x,y+12)
     }
    }
   }
  }else if(!stand&&phase!=='result'){
   for(const [yard,col] of [[line,'#2266ea'],[target,gold]]){
    const x=X(yard);R(x-2,105,4,333,col);P(col,x-8,103,x+8,103,x,117)
   }
  }
  if(phase==='call'||phase==='pocket'){
   c.save();c.setLineDash([10,7]);c.lineDashOffset=-time*36;c.lineCap='round';
   for(let idx=0;idx<catches.length;idx++){
    const r=catches[idx];
    const route=lanes[(phase==='call'?aim===1:play===1)?1:0][idx];
    c.beginPath();
    if(phase==='call'&&aim===3)break;
    if(phase==='call'&&aim===2){
     c.moveTo(X(passer.x),Y(passer.y));c.lineTo(X(line+1),Y(9));c.lineTo(X(line+15),Y(9))
    }else for(let i=0;i<route.length;i+=2)c.lineTo(X(Math.min(103,line+route[i])),Y(route[i+1]));
    const open=phase==='pocket'&&targetFor(idx).risk===0;
    c.strokeStyle=phase==='pocket'?(open?'#5effe2c0':'#ffffff68'):idx===0?aqua:'#fff8dc';
    c.lineWidth=phase==='pocket'?(open?4:2.5):4;c.stroke();
    const ex=X(phase==='call'&&aim===2?line+15:Math.min(103,line+route.at(-2))),ey=Y(phase==='call'&&aim===2?9:route.at(-1));
    const px0=X(phase==='call'&&aim===2?line+1:Math.min(103,line+route.at(-4))),py0=Y(phase==='call'&&aim===2?9:route.at(-3));
    const ang=Math.atan2(ey-py0,ex-px0);
    at(ex,ey,ang,()=>P(open?mint:gold,10,0,-8,-7,-8,7));
    if(phase==='call'&&aim===2)break
   }
   c.restore()
  }
 }
 function ball(x,y,a,s=1){
  at(x,y,a,()=>{
   c.scale(s,s);D(0,0,11,'#522031',6.8);D(0,-1,9.7,'#c65830',5.6);
   L(white,1.6,-4,-3,4,-3);for(let k=-2;k<4;k+=2)L(white,1,k,-4.5,k,-1)
  })
 }
 function glintStar(x,y,r,col){
  at(x,y,time*3.2,()=>{
   P(col,0,-r,r*.28,-r*.28,r,0,r*.28,r*.28,0,r,-r*.28,r*.28,-r,0,-r*.28,-r*.28)
  })
 }
 function sprite(p){
  const x=X(p.x),y=Y(p.y),cpu=foes.includes(p),d=p.dir;
  if(x< -36||x>992)return;
  const primary=cpu?jersey:'#15baf8',dark=cpu?shade:'#0952bb';
  const bob=Math.sin(p.step),k=p.speed?bob*6:0;
  const carrier=!toss&&phase!=='receive'&&phase!=='lane'&&(stand?stand.ball===p:(runner===p||(!runner&&!pass&&p===passer)));
  if(p===wing){
   D(x,y,24,'#112b5369',12,wingColor(),3);
   P(wingColor(),x-8,y-58,x+8,y-58,x,y-47)
  }
  if(carrier){
   D(x,y,23,null,11,stand||dodging?gold:aqua,3);
   if(dodging&&!stand){
    acGlow(c,x,y-18,38,'#ffe87066');
    for(let j=1;j<7;j++)R(x-j*9-7,y-7-j*3,12,2.5,j%2?'#fff69a':'#7cfaffcc')
   }
  }
  if(phase==='pocket'&&catches.includes(p)){
   const id=catches.indexOf(p),open=targetFor(id).risk===0;
   if(open){
    const pr=21+4*Math.sin(time*9+id);
    D(x,y,pr,'#4be9ff2e',pr*.5,mint,2.5)
   }
  }
  D(x,y,17,'#00293e6b',6);
  at(x,y,0,()=>{
   c.scale(d,1);
   if(stand&&stand.safety===p&&stand.dive)c.rotate(.99);
   if(p.daze>0){c.rotate(-.98);c.translate(1,9)}
   const skin=p.num%2?'#9a562e':'#d78d57';
   c.translate(0,-Math.abs(k)*.29);
   for(const i of [-1,1]){
    const fx=i*(5+k);
    R(fx-4,-14,7,10,dark);R(fx-3,-8,6,6,'#f5fcff');R(fx-4,-4,11,5,navy)
   }
   R(-9,-20,18,10,white);R(-12,-30,24,16,navy);R(-10,-29,20,15,primary);
   R(-9,-18,18,3,dark);R(-7,-29,14,2,'#ffffff61');
   for(const i of [-1,1]){
    const arm=i*12-k*.5;
    R(i*11-4,-29,8,10,dark);R(i*11-4,-24,8,2,white);
    R(arm-3,-21,6,6,skin);R(arm-3,-16,7,5,navy)
   }
   c.save();c.scale(d,1);T(p.num,0,-22,10,navy);c.restore();
   R(-6,-44,16,4,navy);R(-10,-40,23,12,navy);R(-8,-41,18,12,dark);
   R(-6,-43,14,12,primary);R(-8,-40,18,8,primary);R(1,-43,3,7,white);
   R(-5,-40,6,2,'#ffffff85');R(3,-37,11,7,navy);R(7,-32,5,3,skin);
   R(8,-36,4,1.5,'#8dfbff');R(5,-32,2,5,white);R(5,-28,11,2,white);R(14,-34,2,7,white);
   if(carrier)ball(9,-19,-.45,.87)
  });
  if(phase==='pocket'&&catches.includes(p)){
   const id=catches.indexOf(p),risk=targetFor(id).risk;
   const col=[aqua,gold,red][risk];
   if(risk===0){
    acGlow(c,x,y-64,30,'#4be9ff77');
    glintStar(x+17,y-76,9+3*Math.sin(time*11+id),'#fff9b8');
    glintStar(x-16,y-54,6+2*Math.cos(time*9+id),mint)
   }
   D(x,y-64,17,navy,17,col,2.5);T(id+1,x,y-63,20,col);
   P(col,x-5,y-47,x+5,y-47,x,y-42)
  }
 }
 function wingColor(){
  return wing&&foes.some(f=>f.daze<=0&&dist(f,wing)<3.5)?red:mint
 }
 function hud(){
  R(0,0,960,58,navy);
  P('#0e649e',0,0,202,0,185,58,0,58);
  P(shade,219,0,407,0,389,58,202,58);
  T('COMETS',72,30,23,white);T(home,158,30,35,white);
  T(rival,282,30,22,white);T(away,363,30,35,white);
  T(drive===3?'OVERTIME':'DRIVE '+drive+' / 2',506,31,21,'#bfcee7');
  R(596,15,2,28,'#304562');T(stand||phase==='reply'?'DEFENSE':returning?'RETURN':downText().toUpperCase(),694,31,24,gold);
  rr(c,792,9,155,40,8,'#223957');T(season?stateOfGame():stand||phase==='reply'?'COMETS':returning?Math.max(0,Math.floor(runner.x)-7)+' YD':(line>50?'OPP ':'OWN ')+spot(),869,30,20,white)
 }
 function controls(labels){
  const w=960/labels.length;
  for(let i=0;i<labels.length;i++){
   const x=i*w,sel=aim===i,col=i===3?gold:i===2?'#ffb860':aqua;
   rr(c,x+6,455,w-12,76,12,sel?'#1b4564':'#132b46',sel?col:'#324460',2);
   rr(c,x+24,475,37,36,8,col);T(i+1,x+42,494,23,navy);
   if(phase==='pocket'&&i<2){
    const risk=targetFor(i).risk;
    T(labels[i],x+w*.56,481,22,white);T(['OPEN','COVERED','PICK RISK'][risk],x+w*.56,510,18,[aqua,gold,red][risk])
   }else T(labels[i],x+w*.56,495,25,white)
  }
 }
 function panelLabel(label,col=white){
  const len=Math.max(240,label.length*12+36);
  rr(c,480-len/2,61,len,37,12,'#06152eef');T(label,480,81,19,col)
 }
 function drawBroadcast(){
  if(!nflBanner)return;
  const b=nflBanner,p=b.t/b.dur;
  const enter=clamp(b.t/.16,0,1),exit=clamp((b.dur-b.t)/.22,0,1);
  const ease=1-(1-enter)*(1-enter),alpha=Math.min(1,ease*exit*1.4);
  const slide=(1-ease)*240-(1-exit)*240;
  c.save();c.globalAlpha=alpha;
  c.translate(slide,0);
  const y0=phase==='result'||phase==='reply'?64:146;
  P('#061124f0',138,y0,852,y0,822,y0+66,108,y0+66);
  P(b.accent,138,y0,162,y0,132,y0+66,108,y0+66);
  P(b.accent,836,y0,852,y0,822,y0+66,806,y0+66);
  L(b.accent,3,138,y0,852,y0);L(b.accent,3,108,y0+66,822,y0+66);
  // Metallic shine sweep
  const sw=150+p*660;
  P('#ffffff26',sw,y0,sw+44,y0,sw+18,y0+66,sw-26,y0+66);
  T(b.head,480,y0+25,31,b.accent);
  T(b.sub,480,y0+50,14,white);
  c.restore()
 }
 function drawFireworks(){
  for(const fw of fireworks){
   if(fw.type==='rocket'){
    if(fw.delay>0)continue;
    const v=clamp(fw.t/fw.dur,0,1);
    const fx=fw.x+(fw.tx-fw.x)*v,fy=fw.y+(fw.ty-fw.y)*v;
    L(fw.col,3,fx,fy,fx-(fw.tx-fw.x)*.1,fy+24);
    D(fx,fy,4,white)
   }else{
    const k=clamp(fw.life/fw.max,0,1);
    c.save();c.globalAlpha=k;
    L(fw.col,2.4,fw.x,fw.y,fw.x-fw.vx*.04,fw.y-fw.vy*.04);
    D(fw.x,fw.y,2.8*k,fw.col);
    c.restore()
   }
  }
 }
 function coach(){
  R(0,0,960,540,'#04132bdb');
  T('COMETS    /    '+stateOfGame()+'    /    '+career.wins+(career.wins===1?' WIN':' WINS'),480,61,23,aqua);
  T('Train your squad',480,119,48,white);
  T('Next opponent  ·  '+rival,480,167,23,'#bdcee8');
  for(let i=0;i<3;i++){
   const x=i*320,col=[aqua,gold,'#bbaaff'][i];
   rr(c,x+13,202,294,207,15,'#122949',i===aim?col:'#2d4563',3);
   rr(c,x+31,220,34,34,8,col);T(i+1,x+48,238,20,navy);
   T(['QB','RB','DEF'][i],x+160,247,32,col);
   T(roles[i],x+160,292,29);T(['Faster passes','Speed & dodge','Speed & tackle reach'][i],x+160,331,21,'#c2d4ef');
   for(let n=0;n<4;n++)rr(c,x+58+n*52,368,46,11,4,n<levels[i]?col:'#344b67')
  }
  T(week===3?'Win the final to lift the league trophy.':'Win two of three games to reach the final.',480,455,23,white);
  T('Progress saves after each game.',480,493,20,'#aec1e1')
 }
 function kicking(){
  R(0,58,960,482,G(58,540,'#202d64','#f7ab75','#f6b276'));
  D(480,261,106,'#ffde87');
  for(let i=0;i<35;i++)R(i*28,230+22*Math.sin(i*4.1),29,95,'#273265');
  for(let i=0;i<2;i++)c.drawImage(stands,0,255+i*40);
  R(0,342,960,198,'#258863');
  for(let d=0;d<6;d++)L('#9ed2aa',3,0,345+d*d*8,960,345+d*d*8);
  const span=kickWidth()*340;
  L(gold,11,480-span,91,480-span,262,480+span,262,480+span,91);L(gold,12,480,262,480,349);
  if(phase==='kick'){
   T((117-line)+' YARD FIELD GOAL',480,390,25);
   rr(c,130,419,700,24,11,navy);R(480-span,420,span*2,22,'#5bfcaa');
   const x=480+340*Math.cos(clock*2.85);
   R(x-5,410,10,42,white);
   T('Tap or press Space in the green zone',480,492,27)
  }else ball(480+kickX*kick*340,462-kick*325-155*Math.sin(kick*pi),kick*15,2.8-kick*2.3)
 }
 function defenseField(){
  const s=stand,x=X(12),p=s.safety;
  R(X(0),108,x-X(0),328,'#811a3438');
  for(let y=109;y<435;y+=17)R(x-2,y,4,11,gold);
  for(const y of [125,419]){
   rr(c,x-91,y-14,76,28,7,navy);T('3 PTS',x-53,y,16,gold);
   rr(c,x+13,y-14,78,28,7,navy);T('STOP',x+52,y,16,aqua)
  }
  if(phase!=='defend')return;
  if(s.goal){
   const x=X(clamp(s.goal.x,1,17)),y=Y(clamp(s.goal.y,1,39));
   L('#84f6ffa6',3,X(p.x),Y(p.y),x,y);D(x,y,11,null,7,aqua,2)
  }
  const px=X(p.x),py=Y(p.y);
  D(px,py,s.dive?42:25,'#0afff44a',s.dive?21:12,aqua,4);
  if(!s.lock){
   for(let i=0;i<3;i++){
    const a=px+58+i*28;
    L('#c6ffffad',4,a,py-7,a+8,py,a,py+7)
   }
  }
  P(aqua,px-11,py-66,px+11,py-66,px,py-51);
  if(!s.ball){
   const x=X(s.end.x),y=Y(s.end.y),r=22+(s.land-clock)*30;
   D(x,y,r,'#ffcd2e47',r*.6,gold,4);
   L(gold,3,x-10,y,x+10,y);L(gold,3,x,y-8,x,y+8)
  }
 }
 function defenseHud(){
  const s=stand;
  if(!s.ball){
   const v=(clock-s.throwAt)/(s.land-s.throwAt);
   const x=X(s.qb.x+(s.end.x-s.qb.x)*v),y=Y(s.qb.y+(s.end.y-s.qb.y)*v);
   D(x,y,12,'#05243c88',6);ball(x,y-23-70*Math.sin(v*pi),-v*15,1.35)
  }
  panelLabel(!s.ball?'Dive at the gold ring to intercept!':s.ball===s.qb&&clock<s.throwAt?'Protect the left end zone  ·  You are #24':'Stop the runner before the gold line',gold);
  T('Drag or use arrows to move',254,493,24,white);
  rr(c,494,456,458,74,14,s.lock?'#254263':aqua);
  T(s.dive?'Diving!':s.lock?'Recovering  '+s.lock.toFixed(1)+'s':'Dive right  ·  Space',720,494,26,s.lock?white:navy)
 }
 function draw(){
  if(nextMatch){nextMatch.draw();return}
  c.save();field();
  if(stand)defenseField();
  if(phase==='pocket'){
   for(let j=0;j<2;j++){
    const {end,risk}=targetFor(j),x=X(end.x),y=Y(end.y),col=[aqua,gold,red][risk];
    D(x,y,20+3*Math.sin(time*7),'#07162e88',11,col,3);
    L(col,2,x-7,y,x+7,y);L(col,2,x,y-5,x,y+5)
   }
  }
  const objects=(stand?[...stand.rush,...foes,stand.safety]:[...guards,...foes,...catches,passer]).sort((a,b)=>a.y-b.y);
  if(wing&&!stand){
   if(phase==='run'){
    c.save();c.setLineDash([6,6]);L(wingColor(),3,X(runner.x),Y(runner.y),X(wing.x),Y(wing.y));c.restore()
   }
   objects.push(wing)
  }
  for(const o of objects)sprite(o);
  // Retro Bowl drag-to-aim parabolic dotted pass arc
  if(phase==='pocket'&&dragAim&&dragAim.active){
   const info=computeAim(dragAim.sx,dragAim.sy,dragAim.cx,dragAim.cy);
   const col=[aqua,gold,red][info.risk];
   const sx=X(passer.x),sy=Y(passer.y)-24,ex=X(info.tx),ey=Y(info.ty);
   for(let i=1;i<=14;i++){
    const v=i/15,px0=sx+(ex-sx)*v,py0=sy+(ey-sy)*v-68*Math.sin(pi*v);
    D(px0,py0,2.5+2.6*(1-Math.abs(v-.5)),i%2?white:col)
   }
   D(ex,ey,22+3*Math.sin(time*12),'#07162e66',12,col,3);
   L(white,2.2,ex-9,ey,ex+9,ey);L(white,2.2,ex,ey-6,ex,ey+6);
   if(info.pullBack){
    c.save();c.setLineDash([5,5]);L('#ffffff88',2,dragAim.sx,dragAim.sy,dragAim.cx,dragAim.cy);c.restore();
    D(dragAim.cx,dragAim.cy,7,col,7,white,2)
   }
   const tr=catches[info.targetIdx];
   if(tr)D(X(tr.x),Y(tr.y),26,null,13,white,2.5)
  }
  // Turf spray particles
  for(const p of turf){
   c.save();c.globalAlpha=clamp(p.life/p.max,0,1);
   R(p.x-p.r*.5,p.y-p.r*.5,p.r*1.6,p.r*1.6,p.col);c.restore()
  }
  // Juke / tackle impact starburst flash
  if(tackleFlash){
   const tf=tackleFlash,k=1-tf.age/tf.max;
   c.save();c.globalAlpha=clamp(k*1.3,0,1);
   at(tf.x,tf.y,tf.age*5,()=>{
    const r1=18+(1-k)*38,r2=r1*.42,pts=[];
    for(let i=0;i<16;i++){
     const ang=i*pi/8,r=i%2?r2:r1;
     pts.push(Math.cos(ang)*r,Math.sin(ang)*r)
    }
    P(tf.col,...pts);D(0,0,r2*.9,white)
   });
   if(tf.label)T(tf.label,tf.x,tf.y-36-(1-k)*18,18,gold);
   c.restore()
  }
  if(phase==='receive'){
   const v=clamp(clock/1.05,0,1),x=X(7)+(1-v)*660,y=Y(laneY());
   D(X(7),y,25+(1-v)*28,null,15,gold,3);
   D(x,y,13,'#02173485',7);ball(x,y-22-(1-v)*95-64*Math.sin(v*pi),-v*18,1.3)
  }
  if(toss&&!stand){
   const v=toss.t/.32;
   ball(X(runner.x+(wing.x-runner.x)*v),Y(runner.y+(wing.y-runner.y)*v)-22-25*Math.sin(v*pi),v*9,1.2)
  }
  if(phase==='flight'){
   const {start,end,t,duration}=pass,v=clamp(t/duration,0,1);
   const x=X(start.x+(end.x-start.x)*v),y=Y(start.y+(end.y-start.y)*v);
   D(x,y,9,'#09284559',4);ball(x,y-26-64*Math.sin(pi*v),v*14,1.2)
  }
  if(phase==='kick'||phase==='sail')kicking();
  hud();
  if(phase==='reply'){
   R(0,58,960,482,'#04132bc4');
   rr(c,56,99,848,364,22,'#091a34f7','#627e9c',2);
   T(summary,480,148,39,gold);
   T(rival+'  /  FINAL PLAY OF THE DRIVE',480,211,23,aqua);
   T('Guard the left end zone as #24.',480,261,28,white);
   T('Tackle outside the 12 for a stop. Inside costs 3 points.',480,304,21,'#c4d7ea');
   rr(c,80,353,393,83,13,aqua);rr(c,487,353,393,83,13,'#253d60');
   T('1   Play defense',276,395,27,navy);T('Space   Simulate',684,395,26,white)
  }else if(phase==='defend')defenseHud();
  else if(phase==='lane'||phase==='receive'){
   panelLabel(phase==='lane'?'Read the gaps  ·  Send two blockers into a lane':'Follow your blockers past the 30',gold);
   if(phase==='lane')controls(['Top lane','Middle','Bottom lane']);
   else T('Steer with ↑ ↓ or drag  ·  Space to dodge',480,494,25)
  }else if(phase==='call'){
   controls(hasFourth()?[...calls,kickoff?'Return':'Kick']:calls);
   panelLabel(bannerTime>0?banner:kickoff?'Play from the 30  ·  Or return the kickoff →':'Choose a play  ·  Attack right  →',white)
  }else if(phase==='pocket'){
   controls(['Throw to #11','Throw to #88','Scramble']);panelLabel(dragAim?.active?'Release to launch pass!':'Drag to aim arc  ·  Or press 1–3',aqua);
   const v=1-clock/(3.25+.26*levels[0]);R(320,98,320*v,6,v<.3?red:aqua)
  }else if(phase==='flight')T('Pass in the air',480,493,26,aqua);
  else if(phase==='run'){
   panelLabel(bannerTime>0?banner:wing?'Pitch when #23 is green  ·  Attack right →':'Run to the right end zone',gold);
   T('Drag or ↑ ↓ to steer',137,494,23);
   const ready=wing&&!toss&&!dodging;
   rr(c,275,456,289,74,14,ready?wingColor():'#254263');
   T(toss?'Pitching…':wing?'1   Pitch to #23':'Pitch used',420,494,25,ready?navy:white);
   rr(c,575,456,377,74,14,cool||toss?'#254263':gold);
   T(cool?'Dodge in '+cool.toFixed(1)+'s':'Dodge  ·  Space',764,495,27,cool||toss?'#a5bddd':navy)
  }else if(phase==='result'){
   R(0,58,960,482,'#05142a85');
   rr(c,115,147,730,224,23,'#091a34f7','#bcd9ff66',2);
   T(summary,480,216,40,gold);T(note,480,277,Math.min(23,Math.floor(1080/note.length)),white);
   T('COMETS    '+home+'   –   '+away+'    '+rival,480,327,25,aqua);
   rr(c,232,395,496,76,16,aqua);
   T(follow==='finish'?'View result':follow==='week'?'Train for next game':'Continue  ·  Space',480,435,27,navy)
  }else if(phase==='coach')coach();
  drawFireworks();
  drawBroadcast();
  c.restore()
 }
 return {key,pointer,cancel,update,draw}
}

// === a50Nova ===
function a50Nova(g){
 const a=a50(g),{c,sky,poly,rect,line,disc,at,mint,red,gold}=a;
 let x=480,y=444,t=0,vx=0,hp=3,shield=1,boost=0,cool=0,wave=0,wait=0,kills=0;
 let foes=[],shots=[],bolts=[],cells=[],charge=0,flash=0;
 const rush=g.mode===1;
 let lance=false,fold=0,lanes=[],warning=0;
 const violet='#d9a0ff',cyan='#5ef2ff',flare='#ff7a45',parryTime=.41,reload=2.15,radius=67;
 let guard=0,delay=0,returned=0,echoes=[],ring=0;
 let spreadTime=0,twinTime=0,trails=[],diveTimer=2.4;
 function addTrail(tx,ty,tvx,tvy,r,col,life=.22){
  if(trails.length>90)trails.shift();
  trails.push({x:tx,y:ty,vx:tvx,vy:tvy,r,col,life,max:life})
 }
 function divePos(d,u){
  const m=1-u;
  return [m*m*d.sx+2*m*u*d.cx+u*u*d.ex,m*m*d.sy+2*m*u*d.cy+u*u*d.ey]
 }
 function reflect(b){
  g.burst(b.x,b.y,violet,9);ring=.23;
  g.ring?.(b.x,b.y,violet,58);g.hitstop?.(.032);g.note?.(76+returned*4,.11,'triangle',.22);
  if(++returned===1){g.medal(0);g.fx('clear')}
  if(returned===3){g.medal(2);g.ring?.(x,y,'#ffffff',96);g.flash?.('#d9a0ff',.2)}
  echoes.push({x:b.x,y:b.y,owner:b.owner,target:b.owner,life:1.25,trail:[],dart:b.dart})
 }
 function chase(dt){
  for(const s of echoes){
   s.life-=dt;
   if(!s.target||s.target.hp<=0||!foes.includes(s.target)){
    let best=Infinity;s.target=null;
    for(const f of foes)if(f.y>0&&f.hp>0){
     const d=Math.hypot(f.x-s.x,f.y-s.y);
     if(d<best){s.target=f;best=d}
    }
   }
   s.trail.unshift([s.x,s.y]);if(s.trail.length>9)s.trail.pop();
   const e=s.target;
   if(!e){s.y-=dt*750;continue}
   const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);
   if(d<e.r+dt*750){
    e.hp-=s.dart?5:3;e.flash=.12;s.life=0;
    if(e.hp<=0&&e===s.owner&&e.sniper&&s.dart){
     g.medal(1);g.popup(e.x,e.y-32,'RETURN TO SENDER',violet);g.ring?.(e.x,e.y,violet,84);g.hitstop?.(.05)
    }
    g.burst(e.x,e.y,violet,12)
   }else{s.x+=dt*750*dx/d;s.y+=dt*750*dy/d}
  }
  echoes=echoes.filter(s=>s.life>0&&s.y>-20)
 }
 function swap(){
  if(delay<=0){guard=parryTime;delay=reload;returned=0}
  lance=!lance;g.fx('click');g.note?.(lance?74:67,.08,'triangle',.16);
  g.burst(x,y,lance?gold:mint,7)
 }
 function pulse(){
  if(charge<6)return;
  charge=0;flash=.45;g.fx('clear');g.shake(4);
  g.ring?.(x,y,mint,240);g.flash?.('#80fff0',.28);g.hitstop?.(.05);g.chord?.([60,67,72,79],.32,'triangle',.28);
  for(const b of bolts)g.burst(b.x,b.y,mint,4);
  if(bolts.length)a.award(x,y-46,bolts.length*5,mint);
  bolts=[];shield=Math.max(shield,1.3);
  for(const e of foes)if(e.y>0){e.hp-=e.boss?12:2;e.flash=.16}
 }
 function spawn(){
  wave++;const boss=rush||wave%3===0;
  if(boss){
   const max=(rush?22:32)+wave*4;
   foes.push({x:480,y:-60,base:480,r:55,age:0,hp:max,max,fire:1.4,boss:true,phase:0,round:0,shieldBroken:false})
  }
  for(let j=0;j<(boss?1:2);j++)for(let i=0;i<7;i++){
   const sniper=j===0&&i===(wave%2?1:5);
   const heavy=(i+j+wave)%4===0,base=150+110*i;
   foes.push({x:base,base,y:-7-70*j-Math.abs(3-i)*9,sniper,r:sniper?28:heavy?24:19,hp:sniper?5:heavy?3:1,age:0,fire:sniper?1.48:rand(1.6,4.7),phase:i*.62+j*1.8,heavy})
  }
 }
 function hit(){
  if(shield>0)return;
  shield=1.8;boost=0;spreadTime=Math.max(0,spreadTime-4);twinTime=Math.max(0,twinTime-4);
  a.damage(x,y);g.hitstop?.(.05);g.flash?.('#ff5068',.28);g.ring?.(x,y,red,72);
  if(--hp<=0)g.over('Wing down','Wave '+wave+' · '+kills+' drones')
 }
 function update(dt){
  delay=Math.max(0,delay-dt);ring=Math.max(0,ring-dt);
  spreadTime=Math.max(0,spreadTime-dt);twinTime=Math.max(0,twinTime-dt);
  chase(dt);
  flash=Math.max(0,flash-dt);t+=dt;shield=Math.max(0,shield-dt);boost=Math.max(0,boost-dt);cool-=dt;
  let [dx,dy]=a.steer(x,y);vx+=(dx-vx)*dt*15;
  x=clamp(x+dx*dt*444,26,934);y=clamp(y+dy*dt*444,88,506);
  // Glowing player thruster exhaust trail
  for(const d of [-1,1]){
   addTrail(x+d*11,y+24,vx*-18+(Math.random()-.5)*14,130+Math.random()*75,boost?4.8:3.4,boost?mint:lance?gold:'#38d8ff',.19)
  }
  for(let i=trails.length-1;i>=0;i--){
   const p=trails[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.life<=0)trails.splice(i,1)
  }
  if(!foes.length&&(wait-=dt)<=0){spawn();wait=1.25}
  fold+=((lance?1:0)-fold)*dt*14;
  // Trigger sweeping Galaga dive-bomb sorties
  if((diveTimer-=dt)<=0){
   diveTimer=rand(2.6,4.1);
   const cands=foes.filter(e=>!e.boss&&!e.sniper&&!e.dive&&e.y>68&&e.y<235);
   if(cands.length){
    const e=cands[Math.floor(rand(0,cands.length))];
    const swingDir=e.x<480?1:-1;
    e.dive={
     warn:.72,t:0,sx:e.x,sy:e.y,
     cx:clamp(e.x+swingDir*rand(155,245),70,890),cy:clamp(e.y+165,190,340),
     ex:clamp(x+rand(-90,90),80,880),ey:590,fired:false
    };
    g.note?.(74,.11,'sawtooth',.14)
   }
  }
  if(warning>0&&(warning-=dt)<=0){
   for(const u of lanes)for(let j=-1;j<=1;j++)
    bolts.push({x:u+22*j,y:4,dx:0,dy:308-Math.abs(j)*42,hot:true});
   lanes=[]
  }
  if(cool<=0){
   cool=lance?.235:boost?.155:.202;g.fx('shoot');
   if(lance){
    shots.push({x,y:y-27,vx:0,pierced:new Set(),damage:boost?4:2});
    if(spreadTime>0){
     for(const k of [-1,1])shots.push({x:x+k*15,y:y-20,vx:k*125,pierced:new Set(),damage:boost?3:2,spread:true})
    }
   }else{
    const fan=boost||spreadTime>0?[-2,-1,0,1,2]:[-1,0,1];
    for(const k of fan)shots.push({x:x+k*10,y:y-27,vx:k*(spreadTime>0?152:128),damage:1,spread:spreadTime>0&&Math.abs(k)===2})
   }
   if(twinTime>0){
    for(const d of [-1,1])shots.push({x:x+d*24,y:y-12,vx:0,damage:boost?2:1.5,twin:true})
   }
  }
  for(let i=foes.length-1;i>=0;i--){
   const e=foes[i];e.age+=dt;
   if(e.dive){
    if(e.dive.warn>0){
     e.dive.warn-=dt;
     e.dive.sx=e.x;e.dive.sy=e.y;
     e.ang=Math.atan2(e.dive.cy-e.y,e.dive.cx-e.x)-Math.PI/2;
    }else{
     const prevX=e.x,prevY=e.y;
     e.dive.t+=dt*.74;
     const [nx,ny]=divePos(e.dive,Math.min(1,e.dive.t));
     e.x=nx;e.y=ny;
     e.ang=Math.atan2(ny-prevY,nx-prevX)-Math.PI/2;
     addTrail(e.x,e.y,0,-65,3.5,flare,.24);
     if(!e.dive.fired&&e.dive.t>=.4){
      e.dive.fired=true;
      const th=Math.atan2(y-e.y,x-e.x),v=Math.min(290,168+8*wave);
      for(const off of [-.18,.18])bolts.push({x:e.x,y:e.y,owner:e,dx:v*Math.cos(th+off),dy:v*Math.sin(th+off),hot:true})
     }
     if(e.dive.t>=1){foes.splice(i,1);continue}
    }
   }else{
    e.ang=0;
    e.x=e.base+Math.sin(e.age*(e.boss?.92:1.63)+e.phase)*(e.boss?330:68);
    if(e.sniper){
     // Brake while lining up a shot so the tracer matches the dart.
     const u=clamp((e.fire-.35)/.55,0,1);
     e.x=e.base+52*Math.sin(e.phase);e.phase+=dt*1.8*u;
     if(e.y<96)e.y+=dt*107;else e.y+=dt*u*(47+Math.min(40,wave*3))
    }
    if(e.boss){
     const target=113+(rush?Math.abs(Math.sin(e.age*1.3))*Math.min(wave*17,109):0);
     e.y=Math.min(target,e.y+dt*147);
     if(Math.random()<dt*22)for(const d of [-1,1])addTrail(e.x+d*28,e.y-36,0,-55,4.2,red,.2)
    }
    else if(!e.sniper)e.y+=dt*(e.y<96?107:Math.min(130,37+wave*6));
   }
   if(e.y>576){foes.splice(i,1);continue}
   if(e.sniper&&e.y>36&&e.y<475&&e.hp>0){
    // Paint the flight path first, then freeze the aim before launch.
    e.fire-=dt;
    if(e.fire>.34||e.aim===undefined)e.aim=Math.atan2(y-e.y,x-e.x);
    if(e.fire<=0){
     const speed=Math.min(456,312+wave*8);
     bolts.push({x:e.x,y:e.y,dx:speed*Math.cos(e.aim),dy:speed*Math.sin(e.aim),owner:e,dart:true});
     g.burst(e.x,e.y,violet,7);e.fire=2.47
    }
   }else if(!e.sniper&&!e.dive&&e.hp>0&&e.y>36&&e.y<475&&(e.fire-=dt)<0){
    e.fire=e.boss?(rush?1.11:1.04):rand(2.1,3.8);
    const theta=Math.atan2(y-e.y,x-e.x),v=Math.min(295,155+9*wave);
    function salvo(angle,n,step,speed){
     for(let j=-n;j<=n;j++){
      const dir=angle+j*step;
      bolts.push({x:e.x,y:e.y,owner:e,dx:speed*Math.cos(dir),dy:speed*Math.sin(dir)})
     }
    }
    if(!e.boss)salvo(theta,e.heavy?1:0,.32,v);
    else {
     const round=e.round++%3;
     if(round===0)salvo(theta,e.hp<e.max*.5?3:2,.245,v);
     if(round===1){
      warning=.86;
      for(let u=x-880;u<960;u+=176)if(u>0)lanes.push(u)
     }
     if(round===2){
      salvo(Math.PI/2,5,.274,v*.8);
      if(e.hp<e.max*.5)salvo(theta,1,.42,v*1.22)
     }
    }
   }
   if(e.hp>0&&Math.hypot(x-e.x,y-e.y)<e.r+10){hit();if(hp<=0)return;if(!e.boss)e.hp=0}
   for(const s of shots)if(e.hp>0&&!s.used&&!s.pierced?.has(e)&&Math.abs(e.x-s.x)<e.r+4&&Math.abs(e.y-s.y)<e.r*.72+9){
    if(s.pierced)s.pierced.add(e);else s.used=true;
    const before=e.hp;e.hp-=s.damage;
    g.burst(s.x,s.y,s.twin?cyan:s.pierced?gold:mint,4);e.flash=.065;
    if(e.boss&&Math.ceil(before/5)>Math.ceil(e.hp/5))charge=Math.min(6,charge+1);
    if(e.boss&&!e.shieldBroken&&e.hp<=e.max*.5&&e.hp>0){
     e.shieldBroken=true;g.ring?.(e.x,e.y,cyan,175);g.hitstop?.(.055);g.flash?.('#9cf8ff',.28);
     g.shake(6);g.popup(e.x,e.y-52,'SHIELD SHATTERED!',cyan);g.chord?.([55,62,67,74],.34,'sawtooth',.24)
    }
   }
   e.flash=Math.max(0,(e.flash||0)-dt);
   if(e.hp<=0){
    foes.splice(i,1);kills++;charge=Math.min(6,charge+1);
    const diveBonus=e.dive&&e.dive.warn<=0;
    a.award(e.x,e.y,e.boss?500:diveBonus?80:e.sniper?110:e.heavy?70:30,diveBonus?gold:undefined);
    if(diveBonus)g.popup(e.x,e.y-30,'DIVE KILL',gold);
    g.burst(e.x,e.y,e.boss?gold:red,e.boss?32:16);
    g.ring?.(e.x,e.y,e.boss?gold:e.sniper?violet:diveBonus?gold:e.heavy?flare:'#ff68b4',e.boss?160:e.heavy||e.sniper||diveBonus?56:36);
    if(kills%5===3||e.boss)cells.push({x:e.x,y:Math.min(385,Math.max(56,e.y)),kind:'drive'});
    if((kills%4===1&&(e.heavy||e.sniper||diveBonus||kills%8===1))||e.boss){
     cells.push({x:clamp(e.x+(e.boss?44:0),60,900),y:Math.min(385,Math.max(56,e.y)),kind:kills%2?'spread':'twin'});
    }
    if(e.boss){
     g.shake(7);g.fx('boom');g.hitstop?.(.09);g.flash?.('#fff4cc',.4);
     g.ring?.(e.x,e.y,'#ffffff',105);g.ring?.(e.x,e.y,red,210);
     g.chord?.([60,64,67,72,76],.4,'triangle',.3);
     bolts=[];warning=0;lanes=[];
     if(rush&&wave===5){g.over('Sector secured','Five flagships defeated');return}
     if(hp<3){hp++;g.popup(x,y-40,'HULL +1',mint)}
     else a.award(x,y-42,150,mint)
    }
   }
  }
  for(const s of shots){s.x+=s.vx*dt;s.y-=dt*(s.pierced?978:s.twin?860:714)}
  shots=shots.filter(s=>s.y>-10&&!s.used);
  for(const b of bolts){
   b.x+=b.dx*dt;b.y+=b.dy*dt;
   const dist=Math.hypot(b.x-x,b.y-y);
   if(guard>0&&dist<=radius){reflect(b);b.y=650;continue}
   if(dist<(b.dart?19:17)){hit();b.y=650;if(hp<=0)return}
  }
  if(guard>0&&(guard-=dt)<=0&&returned)g.popup(x,y-76,'PARRY ×'+returned,violet);
  bolts=bolts.filter(b=>b.x>-10&&b.x<970&&b.y>-10&&b.y<550);
  for(const p of cells){
   p.y+=dt*142;
   if(Math.hypot(p.x-x,p.y-y)<41){
    if(p.kind==='spread'){
     spreadTime=9.5;g.fx('clear');g.ring?.(x,y,flare,66);g.chord?.([64,68,71],.22,'sawtooth',.2);
     g.popup(x,y-36,'SPREAD SHOT!',flare)
    }else if(p.kind==='twin'){
     twinTime=9.5;g.fx('clear');g.ring?.(x,y,cyan,66);g.chord?.([67,71,74],.22,'triangle',.22);
     g.popup(x,y-36,'TWIN BEAM!',cyan)
    }else{
     if(boost)a.award(x,y-76,100,mint);
     boost=7;g.fx('clear');g.ring?.(x,y,mint,66);g.chord?.([69,73,76],.22,'triangle',.22);
     g.popup(x,y-34,'OVERDRIVE',mint)
    }
    p.y=620
   }
  }
  cells=cells.filter(p=>p.y<558)
 }
 function draw(){
  sky('#0c0d30','#211246','#080e27');acGlow(c,634,174,370,'#ab39c04a');a.stars(0,t*54);
  at(163,406+Math.sin(t*.23)*9,-.37,1,()=>{
   acGlow(c,0,-74,209,'#2666ed66');
   disc(0,0,174,null,26,'#8cc3ff40',7);
   disc(0,0,115,a.grad(0,-115,0,108,'#514798','#20235c','#121334','#0d112b'),115,'#7586fb69',2);
   for(let j=0;j<5;j++)disc(0,14+j*9,Math.sqrt(115*115-(14+j*9)**2),5,'#7281ef12');
   c.beginPath();c.ellipse(0,0,174,26,0,0,Math.PI);c.strokeStyle='#9393f84f';c.lineWidth=8;c.stroke()
  });
  for(const u of lanes){
   rect(u-32,0,64,540,'#ffab381c');
   for(const d of [-1,1])rect(u+d*32,0,2,540,'#ffba4c95');
   for(let j=0;j<3;j++){
    const h=66+j*15+acMod(t*91,15);
    line(gold,4,u-13,h,u,h+7,u+13,h)
   }
   rect(u-32,0,64*(1-warning/.86),7,gold)
  }
  // Sweeping Galaga dive-bomb warning arcs
  for(const e of foes)if(e.dive&&e.dive.warn>0){
   const d=e.dive,pulse=.55+.45*Math.sin(t*26);
   c.save();c.globalAlpha=.75*pulse;
   c.beginPath();c.moveTo(d.sx,d.sy);c.quadraticCurveTo(d.cx,d.cy,d.ex,d.ey);
   c.setLineDash([12,10]);c.lineDashOffset=-t*120;
   c.strokeStyle=flare;c.lineWidth=3.5;c.stroke();c.setLineDash([]);
   for(let k=1;k<=4;k++){
    const u=acMod(k*.22+t*1.4,.95);
    const [px0,py0]=divePos(d,u),[px1,py1]=divePos(d,Math.min(1,u+.02));
    at(px0,py0,Math.atan2(py1-py0,px1-px0),1,()=>line(gold,3,-6,-6,4,0,-6,6))
   }
   acGlow(c,e.x,e.y,38,'#ff7a4599');
   c.restore()
  }
  for(const e of foes)if(e.sniper&&e.fire<1.06&&e.y<475){
   const locked=e.fire<=.34;
   at(e.x,e.y,e.aim,1,()=>{
    c.setLineDash([14,9]);c.lineDashOffset=-t*66;
    line(locked?'#ffb4f6dd':'#e680fb70',locked?3:2,25,0,1120,0);
    c.setLineDash([]);
    const d=26+Math.max(0,e.fire)*80;
    line(locked?'white':violet,3,d,-9,d+8,0,d,9)
   })
  }
  // Glowing thruster exhaust trails
  for(const p of trails){
   const k=clamp(p.life/p.max,0,1);
   c.save();c.globalAlpha=k*.72;
   disc(p.x,p.y,p.r*k,p.col,p.r*k*1.5);c.restore()
  }
  for(const s of shots){
   if(s.pierced){
    line(s.spread?'#ff5938a8':'#ff7926a0',s.damage>=4?17:11,s.x,s.y,s.x-s.vx*.014,s.y+38);
    line('#fff4ad',5,s.x,s.y,s.x-s.vx*.014,s.y+38);continue
   }
   if(s.twin){
    line('#2ee8ff99',8,s.x,s.y,s.x,s.y+26);line('#ffffff',3,s.x,s.y,s.x,s.y+24);continue
   }
   line(s.spread?'#ff6b3d':'#397dff',7,s.x,s.y,s.x-s.vx*.019,s.y+16);
   line(s.spread?'#ffe9a8':'#befeff',3,s.x,s.y,s.x-s.vx*.019,s.y+16)
  }
  // Gleaming metallic fighter silhouettes
  for(const e of foes)at(e.x,e.y,e.ang||0,e.r/20,()=>{
   if(e.sniper){
    const hue=e.flash?'white':violet;
    for(const d of [-1,1]){
     poly('#331b63',d*7,-17,d*25,-14,d*19,9,d*8,15);
     poly(hue,d*6,-9,d*26,-18,d*17,-3,d*12,9);
     poly('#f7d6ff',d*8,-10,d*22,-16,d*14,-6);
     poly('#e951b9',d*6,-8,d*12,6,d*10,21,d*4,9);
     disc(d*24,-15,2,cyan)
    }
    at(0,0,(e.aim||0)-(e.ang||0),1,()=>{
     disc(0,0,11,'#291151',11,hue,2);
     poly(hue,23,0,-3,-6,-8,0,-3,6);
     disc(0,0,e.fire<.34?6:3,'white')
    });
    return
   }
   const f=e.flash?'white':e.heavy||e.boss?'#fb635a':'#fa53b6';
   const metal=e.flash?'white':'#c5d6f2',darkMetal='#3a4468';
   // Thruster plumes
   for(const s of [-1,1])poly(e.dive?'#ff9838':'#ff4d79',s*7,-13,s*12,-13,s*9.5,-24-Math.sin(t*44+e.phase)*4);
   if(e.boss){
    // Active Phase-1 Energy Shield dome
    if(!e.shieldBroken){
     c.save();c.globalAlpha=.35+.15*Math.sin(t*12);
     c.beginPath();c.arc(0,3,34,0,Math.PI);c.strokeStyle=cyan;c.lineWidth=3.5;c.stroke();
     c.globalAlpha=.14;disc(0,2,33,cyan,24);c.restore()
    }
    for(const d of [-1,1]){
     poly('#4d2552',d*3,-8,d*21,-19,d*16,-8,d*31,2,d*26,12,d*6,6);
     poly(metal,d*14,-4,d*28,0,d*25,7,d*17,5);
     poly('#ffd19c',d*17,-2,d*27,0,d*24,6,d*19,4);
     rect(d*22-2,0,4,11,'#9b3d6d');
     disc(d*22,10,2,e.fire<.34?'white':gold)
    }
   }
   poly(darkMetal,-25,-10,-7,-7,0,-16,7,-7,25,-10,13,11,0,20,-13,11);
   poly(metal,-16,-9,-5,-6,0,-14,5,-6,16,-9,8,6,0,15,-8,6);
   for(const s of [-1,1]){
    poly(f,25*s,-11,16*s,14,7*s,4,10*s,-5);
    line('#ffffff88',1.4,10*s,-5,23*s,-10);
    disc(22*s,-9,1.8,s>0?mint:gold)
   }
   disc(0,2,9,'#0e1029',9,f,2);disc(0,2,4.5,gold);disc(-2,0,1.8,'white');
   if(e.boss)for(const s of [-1,1])rect(11*s-2,4,4,11,'#ffd5db')
  });
  for(const s of echoes){
   let u=s.x,v=s.y;
   s.trail.forEach(([px,py],j)=>{line(j<3?'#fcf4ff':'#b667ffa8',10-j,u,v,px,py);u=px;v=py});
   disc(s.x,s.y,10,violet);a.star(s.x,s.y,9,'white')
  }
  for(const b of bolts){
   if(b.dart)at(b.x,b.y,Math.atan2(b.dy,b.dx),1,()=>{
    poly('#fa64d6',-27,-7,0,-10,12,0,0,10,-27,7,-14,0);
    poly('white',-11,-4,8,0,-11,4)
   });
   else{
    line(b.hot?'#ffae545c':'#ff57705c',8,b.x,b.y,b.x-b.dx*.073,b.y-b.dy*.073);
    disc(b.x,b.y,8,b.hot?gold:red);disc(b.x,b.y,4,'#fffbe5')
   }
  }
  // Power-up capsules (Overdrive / Spread / Twin-Beam)
  for(const p of cells)at(p.x,p.y,0,1,()=>{
   const col=p.kind==='spread'?flare:p.kind==='twin'?cyan:mint;
   acGlow(c,0,0,42,col+'87');disc(0,0,19+Math.sin(t*9)*2,null,19,col,2.2);
   if(p.kind==='spread'||p.kind==='twin'){
    rr(c,-15,-12,30,24,7,'#111b3b',col,2.4);
    for(const d of [-1,1])poly(col,d*15,-5,d*22,0,d*15,5);
    txt(c,p.kind==='spread'?'S':'T',0,1,16,'#ffffff')
   }else{
    poly(mint,0,-15,13,0,0,15,-13,0);poly('#164b65',1,-11,-6,2,0,2,-1,11,6,-2,0,-2)
   }
  });
  if(guard>0||ring>0){
   disc(x,y,radius,'#b673ff26',radius,ring>0?'#ffffff':violet,3);
   for(let i=0;i<6;i++)at(x,y,t*4+i*a.tau/6,1,()=>{
    line('#e8ceff',4,56,-23,63,0,56,23)
   });
   if(ring>0)disc(x,y,102-35*ring/.23,null,102-35*ring/.23,'#f7c2ff96',ring*19)
  }
  at(x,y,vx*.2,1,()=>{
   if(shield)disc(0,0,37,'#63cafa28',37,'#aef8ff',2);
   for(const d of [-1,1]){
    poly(boost?mint:'#25cfff',d*7,12,d*16,14,d*12,38+Math.sin(t*52)*6);
    poly('#ffffff',d*9,13,d*14,14,d*11.5,27+Math.sin(t*52)*3);
    const span=d*(35-fold*16);
    poly('#dbefff',d*5,-9,span,21,d*8,14);
    poly(lance?gold:spreadTime>0?flare:'#539df6',d*11,4,span,20,d*11,15);
    if(boost||lance)poly(lance?gold:mint,span-5*d,19,span,-6-18*fold,span+4*d,16);
    if(twinTime>0){rr(c,d*22-3,-6,6,18,2,cyan);disc(d*22,-7,3,'white')}
   }
   poly('#f7fcff',0,-31,11,10,0,18,-11,10);poly('#2a6fdf',0,-15,6,7,-6,7);
   poly(mint,0,-15,-5,4,0,2)
  });
  a.badge(18,17,140,'WAVE  '+Math.max(1,wave));a.lives(hp);
  let bx=168;
  if(boost){a.badge(bx,17,126,'DRIVE '+boost.toFixed(1)+'s',mint);bx+=134}
  if(spreadTime>0){a.badge(bx,17,122,'SPREAD '+spreadTime.toFixed(0)+'s',flare);bx+=130}
  if(twinTime>0){a.badge(bx,17,114,'TWIN '+twinTime.toFixed(0)+'s',cyan)}
  const boss=foes.find(e=>e.boss);
  if(boss){
   const hpPct=clamp(boss.hp/boss.max,0,1);
   const shieldPct=clamp((boss.hp-boss.max*.5)/(boss.max*.5),0,1);
   rr(c,340,12,306,44,11,'#0d0a24e6',shieldPct>0?cyan:red,2);
   txt(c,'FLAGSHIP MK-'+wave+(shieldPct>0?'  ·  SHIELD':'  ·  HULL EXPOSED'),493,23,11,shieldPct>0?cyan:gold);
   rr(c,352,33,282,14,6,'#1a0f2e');
   rr(c,354,35,Math.max(0,278*hpPct),10,5,hpPct<.35?gold:red);
   if(shieldPct>0)rr(c,354,35,Math.max(0,278*shieldPct),5,3,cyan);
   for(let k=1;k<4;k++)rect(354+278*k/4,34,1.5,12,'#0d0a24aa')
  }
  if(flash){
   disc(x,y,1000*(1-flash/.45),null,1000*(1-flash/.45),mint,4+flash*29);
   rect(0,0,960,540,'#93efff1c')
  }
  c.save();
  if(y>410&&x<207)c.globalAlpha=.32;
  rr(c,18,450,153,73,18,charge===6?mint:'#111b3eda',mint,2);
  txt(c,charge===6?'PULSE !':'PULSE',95,476,21,charge===6?'#121833':mint);
  for(let j=0;j<6;j++)rect(36+20*j,499,16,9,charge===6?'#141933':j<charge?mint:'#465381');
  c.globalAlpha=y>410&&x>753?.32:1;
  const color=lance?gold:mint;
  rr(c,789,450,153,73,18,'#111b3eda',color,2);
  txt(c,lance?'LANCE':'FAN',847,473,20,color);
  const ready=delay<=0;
  rr(c,797,489,137,26,9,ready?violet:'#29224e');
  txt(c,ready?'PARRY':guard>0?'GUARD':delay.toFixed(1)+'s',865,503,17,ready?'#261339':violet);
  if(!ready)rect(804,514,122*(1-delay/reload),3,violet);
  for(let d=-1;d<=1;d++)line(color,3,906+d*4,481,906+d*(lance?4:14),464);
  c.restore()
 }
 return {update,draw,key(k){if(k==='Space')pulse();if(k==='KeyF')swap()},pointer(type,u,v){
  if(type==='down'&&u<177&&v>440){if(charge===6)pulse();return}
  if(type==='down'&&u>783&&v>440){swap();return}
  a.pointer(type,u,v)
 }}
}

// === a50Abyss ===
function a50Abyss(g){
 const a=a50(g),{c,sky,poly,line,disc,at,mint,gold,red}=a;
 let x=160,y=86,vx=0,vy=0,face=1,hp=3,inv=0,air=1,t=0,hauls=0,carrying=false,level=0;
 let boxes=[],jellies=[],mines=[],vents=[],dock=false,gear=-1,shield=0,jet=0,flow=0,lift=false;
 const range=196,cost=.18,cycle=2.6,ice='#98f8ff';
 let ping=null,charge=0,pearls=[],cargo=0,reserve=false;
 let bubbles=[],sharks=[],blips=[],bubbleTick=0,o2Beep=0;
 function spawnBubble(u,v,n=1,vx0=0,vy0=-38){
  for(let i=0;i<n;i++){
   if(bubbles.length>90)bubbles.shift();
   bubbles.push({
    x:u+(Math.random()-.5)*10,y:v+(Math.random()-.5)*8,
    vx:vx0+(Math.random()-.5)*16,vy:vy0-Math.random()*28,
    r:2.2+Math.random()*4.2,phase:Math.random()*a.tau,life:2.6+Math.random()*1.8
   })
  }
 }
 function addBlip(bx,by,col){
  if(blips.length>24)blips.shift();
  blips.push({x:bx,y:by,col,life:1.35,max:1.35})
 }
 function inSpotlight(ux,uy){
  const tilt=vy*.0008*face;
  const dx=ux-x,dy=uy-y;
  const rx=dx*face,ry=dy;
  const ca=Math.cos(-tilt*face),sa=Math.sin(-tilt*face);
  const lx=rx*ca-ry*sa,ly=rx*sa+ry*ca;
  if(lx<16||lx>275)return 0;
  const halfW=14+lx*.39;
  if(Math.abs(ly)>halfW)return 0;
  return clamp((1-Math.abs(ly)/halfW)*(1-lx/285)*1.45,0,1)
 }
 function pulse(){
  if(dock||charge>0)return;
  if(air<=cost){g.popup(x,y-32,'NEED AIR',red);return}
  air-=cost;charge=cycle;
  ping={x,y,r:0,count:0};
  g.fx('clear');g.burst(x,y,ice,8);
  g.ring?.(x,y,ice,range);g.note?.(83,.32,'sine',.24);
  spawnBubble(x,y,8,0,-52)
 }
 function sonar(dt){
  charge=Math.max(0,charge-dt);
  if(!ping)return;
  const p=ping;p.r=Math.min(range,p.r+dt*655);
  for(const j of jellies)if(j.pulse!==p&&Math.hypot(j.x-p.x,j.cy-p.y)<=p.r+15){
   j.pulse=p;j.sleep=2.35;addBlip(j.x,j.cy,ice);
   g.burst(j.x,j.cy,ice,7);g.ring?.(j.x,j.cy,ice,42);
   if(++p.count===2){g.medal(1);g.popup(p.x,p.y-40,'DOUBLE STUN',ice)}
  }
  for(const s of sharks)if(s.pulse!==p&&Math.hypot(s.x-p.x,s.cy-p.y)<=p.r+24){
   s.pulse=p;s.lit=1.8;addBlip(s.x,s.cy,s.live?red:ice);
   if(s.live){s.sleep=2.6;g.burst(s.x,s.cy,ice,8);g.ring?.(s.x,s.cy,ice,48)}
  }
  for(const b of boxes)if(b.pulse!==p&&Math.hypot(b.x-p.x,b.y-p.y)<=p.r+20){
   b.pulse=p;addBlip(b.x,b.y,gold)
  }
  for(const m of mines)if(!m.spent&&Math.hypot(m.x-p.x,m.cy-p.y)<=p.r+15){
   m.spent=true;pearls.push({x:m.x,y:m.cy,age:0});addBlip(m.x,m.cy,ice);
   g.fx('score');g.burst(m.x,m.cy,ice,14);g.ring?.(m.x,m.cy,ice,62);g.note?.(88,.14,'triangle',.22);g.medal(0)
  }
  if(p.r>=range)ping=null
 }
 function pearl(u,v,r){
  acGlow(c,u,v,r*2.7,'#54faffad');
  disc(u,v,r,a.grad(u,v-r,u,v+r,'#ffffff','#93f8ff','#7265da'),r,'#eaffff',2);
  disc(u-r*.32,v-r*.31,r*.29,'white');
  a.star(u+r*.74,v-r*.85,r*(.42+.12*Math.sin(t*7)),ice)
 }
 const kits=[['BARRIER','Block two hits',mint],['TURBINE','30% faster','#77ccff'],['VAULT','Double points',gold]];
 function layout(){
  ping=null;charge=0;pearls=[];cargo=0;blips=[];
  level++;boxes=[150,477,807].map(base=>({x:base+rand(-62,62),y:451}));
  vents=[rand(280,335),rand(615,662)];
  flow=level%2?1:-1;
  jellies=Array.from({length:Math.min(9,3+level)},(_,i)=>({
   x:(i*239+rand(45,171))%960,y:171+i%3*97,phase:rand(0,6),vx:(i%2?-1:1)*rand(69,100)*Math.min(1.85,1+level*.1)
  }));
  mines=vents.map((u,i)=>({base:u+(i?-1:1)*(level%2?83:-90),y:312+rand(-35,35),phase:rand(0,6)}));
  if(level>=3)mines.push({base:level%2?75:885,y:224,phase:rand(0,6)});
  if(level>=6)mines.push({base:480,y:180,phase:rand(0,6)});
  // Deep lurking sharks (background twilight patrols + 1 active deep prowler from Reef 2+)
  sharks=[
   {x:rand(120,840),y:305,cy:305,vx:(level%2?1:-1)*rand(48,66),scale:.86,phase:rand(0,6),live:false,lit:0,sleep:0},
   {x:rand(120,840),y:392,cy:392,vx:(level%2?-1:1)*rand(58,78),scale:1.05,phase:rand(0,6),live:level>=2,lit:0,sleep:0}
  ];
 }
 layout();
 function choose(k){
  if(!dock||k<0||k>2)return;
  dock=false;gear=k;shield=(k===0?2:0)+(reserve?1:0);reserve=false;layout();g.fx('clear');g.popup(x,119,kits[k][0],kits[k][2])
 }
 function pointer(type,u,v){
  if(!dock){
   if(type==='down'&&u>=334&&u<=626&&v>=479){pulse();return}
   return a.pointer(type,u,v)
  }
  if(type==='down'&&v>=202&&v<=392)for(let i=0;i<3;i++)if(Math.abs(210+i*270-u)<=124)choose(i)
 }
 function key(k){if(k==='Space')pulse();else if(dock)choose(['Digit1','Digit2','Digit3'].indexOf(k))}
 function hit(u,v){
  inv=1.6;vx=(x>=u?1:-1)*325;vy=y>v?180:-190;
  spawnBubble(x,y,10,0,-55);
  if(shield){
   shield--;g.burst(x,y,mint,17);g.ring?.(x,y,mint,64);g.hitstop?.(.04);g.popup(x,y-35,'BLOCK',mint);g.fx('clear')
  }else{
   a.damage(x,y);g.hitstop?.(.055);g.flash?.('#ff5068',.28);g.ring?.(x,y,red,68);
   if(--hp<=0){g.over('Hull breached',hauls+' treasures delivered');return true}
  }
 }
 function update(dt){
  if(dock)return;
  t+=dt;inv=Math.max(0,inv-dt);
  for(const j of jellies){
   j.sleep=Math.max(0,(j.sleep||0)-dt);
   if(!j.sleep){
    j.x+=j.vx*dt;if(j.x>991)j.x=-31;if(j.x< -31)j.x=991;
    j.cy=j.y+Math.sin(t*1.8+j.phase)*23
   }
  }
  for(const s of sharks){
   s.sleep=Math.max(0,(s.sleep||0)-dt);
   s.lit=Math.max(0,(s.lit||0)-dt);
   if(!s.sleep){
    s.x+=s.vx*dt;
    if(s.x>1035)s.x=-75;if(s.x<-75)s.x=1035;
    s.cy=s.y+Math.sin(t*1.4+s.phase)*16
   }
  }
  for(const m of mines){
   m.x=m.base+Math.sin(t*1.3+m.phase)*26;
   m.cy=m.y+Math.sin(t*2+m.phase)*15
  }
  sonar(dt);
  jet=233+34*Math.sin(t*.72);
  lift=y>111&&y<435&&vents.some(u=>Math.abs(x-u)<32);
  const [dx,dy]=a.steer(x,y),speed=(carrying?204:248)*(gear===1?1.3:1);
  const drag=clamp((49-Math.abs(y-jet))/18,0,1);
  vx+=(dx*speed+flow*drag*Math.min(147,88+level*7)-vx)*dt*8;
  vy+=(dy*speed-(lift?124:0)-vy)*dt*8;
  if(Math.abs(vx)>10)face=Math.sign(vx);
  x=clamp(x+vx*dt,28,932);y=clamp(y+vy*dt,87,468);
  // Rising propeller & breathing bubble trails
  const spd=Math.hypot(vx,vy);
  if((bubbleTick-=dt)<=0){
   bubbleTick=clamp(.12-spd*.00028,.038,.12);
   spawnBubble(x-face*34,y+2,1,-face*(18+spd*.12),-44-Math.random()*26)
  }
  for(let i=bubbles.length-1;i>=0;i--){
   const b=bubbles[i];b.life-=dt;
   b.x+=(b.vx+Math.sin(t*4+b.phase)*18)*dt;b.y+=b.vy*dt;b.vx*=(1-dt*2.4);
   if(b.life<=0||b.y<66)bubbles.splice(i,1)
  }
  for(let i=blips.length-1;i>=0;i--){
   blips[i].life-=dt;if(blips[i].life<=0)blips.splice(i,1)
  }
  if(y<=112){
   air=Math.min(1,air+dt*1.9);
   if(cargo){
    let msg='PEARL ×'+cargo;
    if(cargo>=2){
     if(carrying)g.medal(2);
     if(hp<3){hp++;msg='HULL +1'}
     else{shield++;reserve=carrying&&!boxes.length;msg='SHIELD +1'}
    }
    g.popup(x,173,msg,ice);g.ring?.(x,110,ice,64);
    if(!carrying)a.award(x,116,cargo*75*(gear===2?2:1),ice);
   }
   const bonus=cargo*75;cargo=0;
   if(carrying){
    carrying=false;hauls++;a.award(x,116,(100+bonus+Math.round(air*100))*(gear===2?2:1));air=1;
    g.ring?.(x,106,gold,74);g.chord?.([67,71,74],.24,'triangle',.22);
    if(!boxes.length){g.fx('clear');dock=true;a.pointer('up');vx=vy=0;return}
   }
  }else if(lift)air=Math.min(1,air+dt*.36);
  else air-=dt/Math.max(7.5,14-level*.6);
  // Oxygen-warning audio heartbeat
  if(air<.26&&y>112){
   if((o2Beep-=dt)<=0){o2Beep=air<.14?.45:.76;g.note?.(55,.08,'triangle',.15)}
  }else o2Beep=0;
  if(air<=0){a.damage(x,y);g.flash?.('#ff4055',.35);g.over('Out of air',hauls+' treasures delivered');return}
  if(!carrying)for(const b of boxes)if(Math.hypot(x-b.x,y-b.y)<42){
   carrying=true;boxes.splice(boxes.indexOf(b),1);g.fx('clear');g.popup(x,y-33,'SURFACE ↑',gold);
   g.burst(x,y,gold,14);g.ring?.(x,y,gold,60);g.note?.(76,.14,'triangle',.22);spawnBubble(x,y,7,0,-55);break
  }
  for(let i=pearls.length-1;i>=0;i--){
   const p=pearls[i];p.age+=dt;
   if(Math.hypot(x-p.x,y-p.y)<40){
    cargo++;air=Math.min(1,air+.12);pearls.splice(i,1);
    g.burst(p.x,p.y,ice,10);g.ring?.(p.x,p.y,ice,48);g.fx('score');g.note?.(81,.12,'sine',.2);
    g.popup(x,y-38,cargo===2?(hp<3?'↑ SURFACE TO REPAIR':'↑ SURFACE FOR SHIELD'):'+12% AIR',ice)
   }
  }
  for(const j of jellies){
   if(!inv&&!j.sleep&&Math.hypot(x-j.x,y-j.cy)<34&&hit(j.x,j.cy))return
  }
  for(const s of sharks){
   if(s.live&&!inv&&!s.sleep&&Math.abs(x-s.x)<38&&Math.abs(y-s.cy)<20&&hit(s.x,s.cy))return
  }
  for(const m of mines){
   if(!inv&&!m.spent&&Math.hypot(x-m.x,y-m.cy)<35){
    m.spent=true;g.burst(m.x,m.cy,'#ff903a',22);if(hit(m.x,m.cy))return
   }
  }
 }
 function icon(k,u,v){
  at(u,v,0,1,()=>{
   const col=kits[k][2];
   acGlow(c,0,0,58,col+'44');
   if(!k){
    poly(col,-28,-21,0,-30,28,-21,24,10,0,32,-24,10);
    poly('#08567c',-20,-15,0,-22,20,-15,16,6,0,22,-16,6);
    line('white',5,-11,-1,-2,8,12,-8)
   }else if(k===1){
    for(let i=-1;i<2;i++)line(col,8,i*19-11,-23,i*19+6,0,i*19-11,23)
   }else{
    disc(-9,4,23,'#ca6720',23,gold,4);disc(8,-4,23,gold,23,'#fff6c0',4);a.star(8,-4,14,'#b85717')
   }
  })
 }
 function drawShark(s,beam){
  const dir=s.vx>=0?1:-1,wag=Math.sin(t*6.5+s.phase)*6;
  const lit=Math.max(beam,s.lit>0?.85:0);
  at(s.x,s.cy,0,s.scale,()=>{
   c.scale(dir,1);
   if(lit>.2)acGlow(c,0,0,46,s.live?'#ff788055':'#9ef8ff44');
   const body=lit>.15?(s.live?'#39577d':'#244c75'):(s.live?'#0b2144':'#071b3b');
   const belly=lit>.15?'#a7c8e6':'#133059';
   // Tail fin & dorsal fin
   poly(body,-32,0,-52,-15+wag,-45,0,-51,14+wag);
   poly(body,-4,-9,5,-25,16,-8);
   poly(body,-10,8,-2,19,8,8);
   // Sleek shark silhouette
   poly(body,-34,0,-16,-11,14,-11,36,-1,26,9,-14,9);
   poly(belly,-16,2,16,2,32,0,22,8,-14,8);
   // Gill slits & predatory eye revealed by spotlight
   if(lit>.12){
    c.save();c.globalAlpha=clamp(lit*1.2,0,1);
    for(let k=0;k<3;k++)line('#0c1e38',1.6,4-k*4,-4,3-k*4,4);
    disc(22,-3,2.8,s.live?'#ffdc52':'#b8f6ff');
    disc(23,-3,1.2,'#0c1220');
    line('#fff7db',1.5,16,5,28,3);
    c.restore()
   }
   if(s.sleep){
    disc(0,0,34,'#36ceff38',20,ice,2.5);
    line('#fff',2.5,18,-5,25,-1);line('#fff',2.5,18,-1,25,-5)
   }
  })
 }
 function draw(){
  const depth=clamp((y-105)/355,0,1);
  sky('#98fff6','#009dc4','#07519a','#0d184a','#04091d');
  c.lineCap='round';c.lineJoin='round';
  // Atmospheric underwater sunlit light shafts
  for(let i=0;i<11;i++){
   const u=i*112+Math.sin(t*.48+i*1.1)*28,w=20+i%4*12;
   const alpha=Math.round((58-depth*26)+Math.sin(t*1.2+i)*12).toString(16).padStart(2,'0');
   poly(a.grad(0,64,0,465,'#d4fffb'+alpha,'#7af4ff18','#eaffff00'),u,64,u+w,64,u-92+w*1.6,465,u-215,465)
  }
  // Surface caustic shimmer band
  for(let i=0;i<16;i++){
   const u=acMod(i*68+t*26,1020)-30;
   disc(u,74+Math.sin(t*3+i)*3,24+i%3*8,'#c8fffa22',4)
  }
  for(let i=0;i<20;i++){
   const u=i*56,v=378+Math.sin(i*3.65)*42;
   poly('#05245485',u-78,484,u-26,v+9,u+3,v,u+16,v+11,u+78,484)
  }
  for(let i=0;i<11;i++){
   const u=1080-acMod(71*i+t*29,1190),v=150+Math.sin(t+i*5)*13+i%5*42;
   disc(u,v,11,'#032e5e5c',5);poly('#032e5e5c',u+8,v,u+18,v-6,u+18,v+6)
  }
  // Ambient background bubbles
  for(let i=0;i<44;i++)disc((i*41+33)%960,480-acMod(i*83+t*22,391),2+i%4,null,2+i%4,'#c1ffff45',1);
  const h=jet||233;
  a.rect(0,h-49,960,98,a.grad(0,h-49,0,h+49,'#24eeff00','#4efcff42','#24eeff00'));
  for(let i=0;i<25;i++){
   const u=acMod(i*213+flow*t*103,1060)-50,v=h-32+(i*7%65);
   line('#befcff45',2,u,v,u+flow*48,v)
  }
  for(let i=0;i<9;i++){
   const u=acMod(i*128+flow*t*103,1152)-96;
   for(let j=0;j<2;j++){const w=u+j*14;line('#c7ffff88',4,w,h-13,w+flow*11,h,w,h+13)}
  }
  for(const u of vents){
   a.rect(u-32,111,64,350,a.grad(u-32,0,u+32,0,'#05ffb800','#34ffbd63','#05ffb800'));
   for(let i=0;i<19;i++){
    const v=445-acMod(i*17+t*(90+i%4*28),320),w=u+Math.sin(t*2+i*125)*22,r=3+i%5;
    disc(w,v,r,'#c3fff335',r,'#adfff6bc',1.5)
   }
   for(let i=0;i<3;i++){
    const v=422-acMod(i*95+t*102,285);line('#8cffe8',4,u-9,v,u,v-9,u+9,v)
   }
  }
  // Lurking reef sharks (illuminated dynamically when swept by spotlight cone)
  for(const s of sharks)drawShark(s,inSpotlight(s.x,s.cy));
  for(let i=0;i<25;i++){
   const u=i*42;
   disc(u,504+Math.sin(i*8)*16,66,i%3?'#0b3146':'#08455b',63);
   if(i%2)for(let j=-1;j<=1;j++){
    const w=u+17*j+Math.sin(t*1.5+i+j)*8;
    line(i%3?'#169990':'#cd5778',7,u,476,u+13*j,452,w,417+i%4*7);
    line('#ff967d70',4,w,441,w+10,432)
   }
  }
  poly('#041b33',0,489,266,472,694,477,960,464,960,540,0,540);
  for(const u of vents){
   disc(u,472,34,'#055f72',12);disc(u,467,27,'#042644',9,mint,3);acGlow(c,u,462,45,'#26ffcf77')
  }
  for(const m of mines)if(!m.spent){
   const u=m.x??m.base,v=m.cy??m.y,lit=inSpotlight(u,v);
   line('#081e41af',3,m.base,475,u,v);disc(m.base,473,13,'#132d4a',7);
   at(u,v,0,1,()=>{
    acGlow(c,0,0,52+lit*22,lit>.2?'#ff7068b8':'#ff414e77');
    for(let i=0;i<8;i++){
     c.rotate(Math.PI/4);poly(lit>.2?'#ffc69c':'#ff886b',-5,13,0,26,5,13)
    }
    disc(0,0,17,'#481533',17,lit>.2?'#ff98a4':'#ff5164',3);
    disc(0,0,7+Math.sin(t*6)*2,'#ff4535',7,'#ffcf82',2);disc(-2,-2,3,'#fff4b4');
    if(lit>.25)a.star(11,-11,6*lit,'#fff8d0')
   })
  }
  for(const b of boxes){
   const lit=inSpotlight(b.x,b.y);
   acGlow(c,b.x,b.y,78+lit*36,lit>.2?'#ffe278d8':'#ffc34299');
   rr(c,b.x-25,b.y-18,50,37,7,a.grad(0,b.y-18,0,b.y+19,lit>.2?'#ffd173':'#ff994e','#76371f'),lit>.2?'#fff7b8':gold,3);
   for(const d of [-16,16])line(gold,4,b.x+d,b.y-16,b.x+d,b.y+16);
   line(gold,4,b.x-24,b.y-1,b.x+24,b.y-1);
   rr(c,b.x-5,b.y-6,10,12,2,'#fff788');disc(b.x,b.y,2,'#683028');
   a.star(b.x+14,b.y-30+Math.sin(t*4)*5,8+lit*5,'#fff7a3');
   if(lit>.25)a.star(b.x-18,b.y-20,6*lit,'#ffffff')
  }
  for(const p of pearls)pearl(p.x,p.y+Math.sin(p.age*3)*4,15);
  for(const j of jellies)at(j.x,j.cy??j.y,0,1,()=>{
   for(let i=-2;i<=2;i++)line('#f091ed',3,i*7,0,i*7+Math.cos(t*6+i)*4,14,i*7+Math.sin(t*6+i)*3,24);
   disc(0,-4,22,'#c54eb3',17,'#ffafe2',2);disc(-6,-10,9,'#ffe4fe99',4);
   if(j.sleep){
    disc(0,0,28,'#36ceff5e',28,'#87ecff88',2);
    c.beginPath();c.arc(0,0,28,-Math.PI/2,-Math.PI/2+a.tau*j.sleep/2.35);
    c.strokeStyle=ice;c.lineWidth=4;c.stroke();
    line('#483068',3,-10,1,-4,1);line('#483068',3,4,1,10,1)
   }else{disc(-6,1,3,'#5e2852');disc(6,1,3,'#5e2852')}
  });
  // Depth-darkening abyssal twilight gradient overlay
  if(depth>.08){
   const vig=c.createRadialGradient(x+face*75,y,75,x+face*40,y,540);
   vig.addColorStop(0,'rgba(2,8,24,0)');
   vig.addColorStop(.55,'rgba(2,9,28,'+(depth*.22).toFixed(3)+')');
   vig.addColorStop(1,'rgba(1,6,20,'+(depth*.46).toFixed(3)+')');
   c.fillStyle=vig;c.fillRect(0,64,960,476)
  }
  // Rising submarine propeller & exhaust bubble trails
  for(const b of bubbles){
   c.save();c.globalAlpha=clamp(b.life*.65,0,.85);
   disc(b.x,b.y,b.r,'#bafbff2e',b.r,'#d8ffffbb',1.3);
   disc(b.x-b.r*.32,b.y-b.r*.32,b.r*.28,'#ffffffcc');
   c.restore()
  }
  // Sonar detected target echo blips
  for(const bl of blips){
   const k=bl.life/bl.max,r=14+(1-k)*28;
   c.save();c.globalAlpha=k*.9;
   disc(bl.x,bl.y,r,null,r,bl.col,2.5);
   line(bl.col,2,bl.x-8,bl.y,bl.x+8,bl.y);line(bl.col,2,bl.x,bl.y-8,bl.x,bl.y+8);
   c.restore()
  }
  // Sonar sweep ring & rotating radar wedge
  if(ping){
   const p=ping;
   disc(p.x,p.y,p.r,'#51ebff26',p.r,ice,4);
   if(p.r>25)disc(p.x,p.y,p.r-25,null,p.r-25,'#e0ffffa1',2);
   if(p.r>55)disc(p.x,p.y,p.r-55,null,p.r-55,'#72f6ff55',1.5)
  }else if(!charge&&air>cost){
   c.save();c.setLineDash([4,13]);disc(x,y,range,null,range,'#bcffff58',2);c.restore();
   // Subtle live rotating sonar radar sweep line
   const sw=t*2.1;
   c.save();c.translate(x,y);c.rotate(sw);
   c.beginPath();c.moveTo(0,0);c.arc(0,0,range,-.28,0);c.closePath();
   c.fillStyle='rgba(128,246,255,0.06)';c.fill();
   line('#98f8ff44',1.8,0,0,range,0);
   c.restore()
  }
  at(x,y,vy*.0008*face,1,()=>{
   c.scale(face,1);
   // Volumetric dual-layer submarine spotlight cone
   poly(a.grad(22,0,268,0,'#fffcc78c','#fffbb82e','#fffbbc00'),22,-7,268,-108,268,108,22,7);
   poly(a.grad(22,0,210,0,'#ffffff72','#fff9b01c','#fffbbc00'),23,-4,210,-52,210,52,23,4);
   for(let i=0;i<7;i++){
    const d=54+((i*37+t*24)%185),py0=Math.sin(t*2.4+i*3.1)*(d*.28);
    disc(d,py0,1.6,'#ffffe088')
   }
   if(shield||lift)disc(0,0,36,'#50ffcb22',32,mint,2);
   if(inv)disc(0,0,38,'#ff707629',33,red,2);
   for(let i=0;i<4;i++)disc(-35-i*10,Math.sin(i*9+t*5)*4,i+1,'#acf9f993');
   rr(c,-36,-11,9,22,3,'#e77a34');
   // Spinning propeller blur
   disc(-38,0,2.5,'#ffffff88',12*Math.abs(Math.sin(t*26))+3);
   rr(c,-8,-25,6,23,2,'#ffbf39');rr(c,-8,-26,16,6,2,gold);
   disc(0,0,29,a.grad(0,-18,0,18,'#fff996','#ffbb17','#ea6620'),18,'#9c521f',3);
   disc(12,-2,11,'#205e87',11,'white',3);disc(9,-6,4,'#57eaf2');
   disc(25,0,4.2,'#fffbe0');
   for(let i=0;i<3;i++)line('#a55726',3,-18+i*5,-5,-18+i*5,5);
   if(carrying)rr(c,-11,15,22,14,3,'#b65c24',gold,3)
  });
  // Oxygen-warning edge pulse vignette
  if(air<.30&&!dock){
   const urge=clamp((.30-air)/.26,0,1),pulse=(.5+.5*Math.sin(t*(7+urge*7)))*(.16+urge*.24);
   const o2g=c.createRadialGradient(480,270,220,480,270,560);
   o2g.addColorStop(0,'rgba(255,40,70,0)');
   o2g.addColorStop(1,'rgba(255,45,75,'+pulse.toFixed(3)+')');
   c.fillStyle=o2g;c.fillRect(0,64,960,476)
  }
  a.rect(0,0,960,64,a.grad(0,0,0,64,'#75cee8','#e2fff8'));for(let i=-1;i<=20;i++)disc(i*48+t*15%48,64,34,'#ddfffa',6+Math.sin(t*3+i)*5);
  a.badge(15,13,221,'REEF  '+level+'   /   '+hauls+(hauls===1?' CHEST':' CHESTS'),gold);
  const lowAir=air<.3;
  rr(c,251,13,353,39,15,lowAir&&Math.sin(t*14)>0?'#4d0e22':'#063452',lowAir?red:null,lowAir?2.2:1);
  txt(c,lowAir?'O₂!':'AIR',286,33,17,lowAir?red:'#fff');rr(c,317,25,263,14,7,'#0a1b32');
  rr(c,317,25,Math.max(.1,air*263),14,7,lowAir?red:mint);
  a.badge(618,13,190,gear<0?'SALVAGE  '+hauls+'/3':gear===0?'BARRIER  '+shield:gear===1?'TURBINE +30%':'VAULT  ×2',gear<0?'white':kits[gear][2]);
  rr(c,821,13,123,39,15,'#063452');a.lives(hp,909,32);
  const ready=air>cost&&!charge;
  if(ready)rr(c,317+(air-cost)*263,25,cost*263,14,7,'#d3fffa99');
  rr(c,339,483,282,53,17,ready?'#065677':'#0e2641',ready?ice:'#507998',2);
  const label=charge?'SONAR   '+charge.toFixed(1)+'s':ready?'SONAR  ·  18% AIR':'NEED AIR';
  txt(c,label,500,508,20,ready?ice:'#c4dbe4');
  for(let i=0;i<3;i++)disc(376,508,3+i*6,i?null:ice,3+i*6,ice,2);
  if(charge)line(ice,4,359,529,359+242*(1-charge/cycle),529);
  const status=lift?'↑ AIR LIFT +':lowAir?'↑ LOW O₂ · SURFACE!':carrying?'↑ RETURN TO AIR':'↓ FIND A CHEST';
  txt(c,status,165,510,20,lift?mint:lowAir?red:gold);
  pearl(674,510,11);
  txt(c,cargo>=2?(hp<3?'↑ REPAIR READY':'↑ SHIELD READY'):'PEARLS  '+cargo+'/2  ·  REPAIR',818,510,19,ice);
  if(dock){
   a.rect(0,0,960,540,'#030c24c9');
   txt(c,'REEF '+level+' CLEAR',480,105,24,mint);
   txt(c,'Choose gear for the next reef',480,153,34,'white');
   kits.forEach(([name,info,col],i)=>{
    const u=210+270*i;
    rr(c,u-124,202,248,190,21,a.grad(0,202,0,392,'#123d60','#091a37'),col,2);
    txt(c,i+1,u-93,232,22,col);icon(i,u,258);
    txt(c,name,u,323,24,col);txt(c,info,u,359,21,'#fff')
   })
  }
 }
 return {draw,update,pointer,key}
}

// === a50Sky ===
function a50Sky(g){
 const a=a50(g),{c,sky,disc,line,poly,at,mint,gold,red}=a;
 let x=480,y=452,vx=0,vy=-640,cam=0,t=0,high=452,bonus=0,top=452,center=480,num=0;
 const skies=[
  ['Meadow','#287ad9','#66cafa','#e6feff','#5cabc6','#fff7b3'],
  ['Sunset','#8252c8','#fd8e92','#ffde9c','#9b658e','#ffe798'],
  ['Moonrise','#13164c','#57469a','#a994ef','#393a76','#f8f6ff'],
  ['Aurora','#092753','#16769b','#7df6c7','#125075','#b9faff']
 ];
 let fuel=0,jet=0,packJet=0,zone=0,squash=0,pressed=false;
 let debris=[],puffs=[],jetSmoke=[];
 function spawnPuff(u,v,col='#ffffff',n=6){
  for(let i=0;i<n;i++){
   if(puffs.length>50)puffs.shift();
   puffs.push({x:u+(Math.random()-.5)*22,y:v,vx:(Math.random()-.5)*95,vy:-12-Math.random()*36,r:3+Math.random()*4,life:.26+Math.random()*.18,max:.44,col})
  }
 }
 function fire(rescue=false){
  if(fuel<3||jet>0)return;
  fuel=0;jet=.52;vy=-633;lastTrail=-2;
  g.fx('clear');g.burst(x,y-cam,gold,20);g.ring?.(x,y-cam,gold,68);
  g.chord?.([67,71,74],.24,'triangle',.22);
  if(rescue)g.popup(x,y-cam-83,'JET SAVE!',mint)
 }
 function pointer(type,u,v){
  if(type==='down'&&fuel===3&&v<90&&u>706){pressed=true;fire()}
  if(!pressed)a.pointer(type,u,v);
  if(type==='up')pressed=false
 }
 const height=()=>Math.floor((452-high)/10);
 let islands=[{x:480,y:452,w:270,base:480,kind:0,phase:0}];
 // Each nine-island reach splits into a safe path and a three-ring shortcut.
 let trails=[],side=1,lastTrail=-2,glide=0,wake=[],finished=0;
 function fork(){
  side=num===0?1:gameRoll()<.5?-1:1;
  const ring=(offset,rise)=>({x:480+side*offset,y:top-rise});
  trails.push({id:num/9,next:0,rings:[
   ring(rand(181,210),151),ring(rand(332,380),339),ring(rand(167,198),532)
  ]})
 }
 function catchWind(){
  for(const path of trails){
   const i=path.next,p=path.rings[i];
   if(!p||Math.hypot(x-p.x,y-22-p.y)>39)continue;
   path.next++;glide=.85;bonus+=65;
   vy=i===2?-895:-790;
   // Brake when a bend in the trail calls for a reversal.
   if(i===1)vx*=.36;
   g.burst(p.x,p.y-cam,'#fff1bd',16);g.ring?.(p.x,p.y-cam,i===2?gold:'#ff8cd0',i===2?76:54);
   g.note?.([72,76,84][i],.16,'triangle',.24);g.fx(i===2?'clear':'jump');
   if(i===0)g.medal(0);
   if(i===2){
    fuel=3;finished++;bonus+=135;
    g.medal(1);
    if(path.id===lastTrail+1)g.medal(2);
    lastTrail=path.id;
    g.popup(p.x,p.y-cam-48,'JET FULL  +200','#fff5a2')
   }else g.popup(p.x,p.y-cam-48,(i+1)+' / 3  +65','#fff5ff')
  }
 }
 function drawWind(){
  for(const path of trails){
   const {rings,next}=path;
   for(let i=next;i<3;i++){
    const p=rings[i],q=rings[i+1],v=p.y-cam;
    if(v < -60||v>855)continue;
    if(q){
     for(let k=0;k<11;k++){
      const h=.19+.62*(k+(t*2%1))/11;
      const u=p.x+(q.x-p.x)*h,w=v+(q.y-p.y)*h-31*Math.sin(h*Math.PI);
      disc(u,w,4,'#4b357f8a');disc(u,w,2.5,'#fff5cd')
     }
    }
    const active=i===next;
    at(p.x,v,0,active?1+.04*Math.sin(t*5):.82,()=>{
     c.globalAlpha=active?1:.69;
     if(active)acGlow(c,0,0,74,'#fff0adbe');
     for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(30,0);c.rotate(Math.sin(t*8)*.15);
      for(let j=2;j>=0;j--){
       const u=33-j*6,w=-23+j*13;
       poly('#8c5bb3',-6,-8+j*7,u+3,w-3,u-6,w+13,-2,12+j*4);
       poly('#fffbed',-5,-10+j*7,u,w,u-8,w+9,-2,10+j*4)
      }
      c.restore()
     }
     disc(0,0,33,'#6350b9aa',33,'#532580',13);
     disc(0,0,33,null,33,active?'#ff6cb6':'#bdaafa',9);
     disc(0,0,29,null,29,'#fff8cb',3);
     disc(0,0,36,null,36,'#fff4fc',2);
     a.star(-20,-26,active?10:6,'#fffcdb');
     txt(c,''+(i+1),0,1,27,'white')
    })
   }
  }
  for(let j=1;j<wake.length;j++){
   const p=wake[j-1],q=wake[j],k=q.life/.32;
   for(let d=-1;d<=1;d++)line(['#fe66a4','#fff4ab','#77fff8'][d+1],5*k,p.x+d*4*k,p.y-cam,q.x+d*4*k,q.y-cam)
  }
 }
 function build(){
  while(top>cam-240){
   const step=num%9;
   if(!step)fork();
   num++;top-=rand(86,Math.min(127,104+num*.6));
   // Leave the ring lane clear and bring both paths back together before the next fork.
   const distance=(480-center)*side,delta=rand(85,168);
   const away=step===0||distance<85||(distance+delta<357&&gameRoll()<.48);
   const target=step===8?rand(-40,40):step===6?rand(6,65):step===7?rand(123,198):
    clamp(distance+(away?delta:-delta),6,357);
   center=480-side*clamp(target,distance-174,distance+174);
   const kind=num%8===0?3:num%5===0?2:num%4===0?1:0;
   const spring=kind===3||(kind===0&&num%11===4);
   const jetpack=kind===0&&!spring&&num%17===7;
   islands.push({x:center,y:top,w:Math.max(94,177-num*2.1),base:center,kind,phase:rand(0,6),star:num%2===0&&!jetpack,spring,springPop:0,jetpack})
  }
 }
 build();
 function update(dt){
  t+=dt;squash=Math.max(0,squash-dt*5.5);
  if(jet>0){jet=Math.max(0,jet-dt);vy=-633}
  if(packJet>0){packJet=Math.max(0,packJet-dt);vy=-785}
  const jetting=jet>0||packJet>0;
  if(jetting){
   if(jetSmoke.length<55)jetSmoke.push({
    x:x+(Math.random()-.5)*16,y:y+12,vx:(Math.random()-.5)*35,vy:120+Math.random()*90,
    r:5+Math.random()*6,life:.32+Math.random()*.18,max:.5,col:Math.random()<.45?'#ffae42':'#ffffffbb'
   })
  }
  const dx=a.held?clamp((a.held.x-x)/45,-1,1):a.steer(x,y)[0];
  vx+=(dx*449-vx)*Math.min(1,dt*14);x+=vx*dt;
  if(x<17||x>943){vx=0;x=clamp(x,17,943)}
  const old=y;vy+=dt*1190;y+=dt*vy;
  catchWind();
  glide=Math.max(0,glide-dt);
  for(const p of wake)p.life-=dt;
  wake=wake.filter(p=>p.life>0);
  if(glide>0||packJet>0)wake.push({x,y:y-6,life:.32});
  for(let i=debris.length-1;i>=0;i--){
   const d=debris[i];d.life-=dt;d.vy+=980*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rot+=d.vr*dt;
   if(d.life<=0)debris.splice(i,1)
  }
  for(let i=puffs.length-1;i>=0;i--){
   const p=puffs[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=(1-dt*5);
   if(p.life<=0)puffs.splice(i,1)
  }
  for(let i=jetSmoke.length-1;i>=0;i--){
   const s=jetSmoke[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*16;
   if(s.life<=0)jetSmoke.splice(i,1)
  }
  trails=trails.filter(path=>path.next<3&&path.rings[path.next].y-cam<615);
  for(const i of islands){
   if(i.springPop>0)i.springPop=Math.max(0,i.springPop-dt*2.6);
   if(i.kind===1)i.x=i.base+Math.cos(i.phase+t*1.65)*41;
   if(i.used>t)continue;
   if(i.jetpack&&Math.hypot(x-i.x,y-22-(i.y-30))<42){
    i.jetpack=false;packJet=1.22;bonus+=100;
    g.fx('clear');g.burst(i.x,i.y-cam-26,'#ff8c38',20);g.ring?.(i.x,i.y-cam-24,'#ff8c38',72);
    g.chord?.([64,71,76,83],.28,'sawtooth',.2);
    g.popup(i.x,i.y-cam-62,'JETPACK!  +100','#ffb74d')
   }
   if(i.star&&Math.hypot(x-i.x,y-22-(i.y-52))<37){
    const extra=fuel===3;
    i.star=false;bonus+=extra?80:40;fuel=Math.min(3,fuel+1);
    g.popup(i.x,i.y-cam-71,extra?'+80':fuel===3?'JET READY':'+40',extra||fuel<3?'#fff9a8':mint);
    g.burst(i.x,i.y-cam-52,gold,14);g.ring?.(i.x,i.y-cam-52,gold,42);g.note?.(74+fuel*3,.1,'triangle',.18);g.fx('score')
   }
   if(vy>0&&old<=i.y&&y>=i.y&&Math.abs(x-i.x)<i.w/2+9){
    y=i.y;
    const isSpring=i.kind===3||i.spring;
    vy=isSpring?-910:-640;
    squash=1;
    if(isSpring){
     i.springPop=1;
     g.ring?.(x,y-cam,'#ff5964',62);g.note?.(64,.08,'triangle',.22);g.note?.(76,.14,'triangle',.22);
     g.popup(x,y-cam-42,'BOING!','#ff7b82');spawnPuff(x,y,'#ffcf85',9)
    }else if(i.kind===2){
     i.used=t+3;g.burst(i.x,y-cam,'#a86438',16);g.note?.(44,.08,'sawtooth',.2);
     spawnPuff(i.x,y,'#d49b6a',8);
     for(const dir of [-1,1])debris.push({
      x:i.x+dir*i.w*.25,y:i.y,w:i.w*.46,vx:dir*(58+Math.random()*55),vy:-90-Math.random()*60,
      rot:0,vr:dir*(4+Math.random()*5),life:.9
     })
    }else{
     g.note?.(57+(i.kind===1?5:0),.07,'triangle',.16);spawnPuff(x,y,i.kind===1?'#a8f8ff':'#ffffff',6)
    }
    g.fx(isSpring?'clear':'jump');g.burst(x,y-cam,isSpring?gold:mint,isSpring?18:7);break
   }
  }
  high=Math.min(high,y);cam=Math.min(cam,y-180);
  if(vy>0&&y-cam>502)fire(true);
  if(height()>=(zone+1)*100){
   zone++;bonus+=120;g.fx('clear');g.burst(480,84,mint,23);g.flash?.('#b8fff4',.2);
   g.chord?.([60,64,67,72],.32,'triangle',.26);
   g.popup(480,102,zone*100+' m  ·  '+skies[zone%4][0]+'  +120','#fffbca')
  }
  g.score(Math.floor((452-high)/4)+bonus);
  islands=islands.filter(i=>i.y-cam<609);build();
  if(y-cam>591)g.over('Back to earth',height()+' m climbed · '+skies[zone%4][0]+' · Trails '+finished)
 }
 function drawCoilSpring(sx,sy,pop){
  const h=13+pop*24,wobble=Math.sin(pop*26)*4*pop;
  c.save();c.translate(sx,sy);
  // Base plate
  rr(c,-16,-3,32,5,2,'#5e6980','#23293a',1.4);
  // Zig-zag metallic red coil spring
  const coils=4,pts=[];
  for(let k=0;k<=coils*2;k++){
   const fy=-3-(k/(coils*2))*h;
   const fx=(k===0||k===coils*2)?0:(k%2?-1:1)*12+wobble*(k/(coils*2));
   pts.push(fx,fy)
  }
  line('#7a1622',5.5,...pts);line('#ff495c',3.2,...pts);line('#ffb8c0',1.2,...pts);
  // Top crimson bounce pad
  rr(c,-18+wobble,-h-9,36,8,3,'#ff3b52','#6b1020',1.8);
  rr(c,-13+wobble,-h-7,26,2.5,1,'#ffd4da');
  c.restore()
 }
 function drawJetpackPickup(jx,jy){
  const bob=Math.sin(t*6+jx)*4;
  at(jx,jy+bob,Math.sin(t*3)*.08,1,()=>{
   acGlow(c,0,0,42,'#ff943899');
   // Twin retro metallic thrusters
   for(const d of [-1,1]){
    rr(c,d*7-6,-15,12,26,5,'#dfe7f4','#384461',2);
    a.rect(d*7-4,-6,8,6,'#ff4a3d');
    poly('#ff7028',d*7-4,11,d*7+4,11,d*7,19+Math.sin(t*32+d)*3)
   }
   rr(c,-6,-9,12,15,3,'#ff5738','#421e28',1.6);
   disc(0,-2,3.5,gold)
  })
 }
 function drawAltitudeRuler(){
  const rx=924,topY=84,botY=532;
  c.save();
  rr(c,rx,topY,34,botY-topY,10,'rgba(7,18,40,0.48)','rgba(255,255,255,0.16)',1);
  c.beginPath();c.rect(rx,topY+4,34,botY-topY-8);c.clip();
  const minM=Math.max(0,Math.floor((452-(cam+botY))/10/5)*5);
  const maxM=Math.ceil((452-(cam+topY))/10/5)*5;
  for(let m=minM;m<=maxM;m+=5){
   const wy=452-m*10,sy=wy-cam;
   if(sy<topY+4||sy>botY-4)continue;
   const major=m%25===0,mile=m>0&&m%100===0;
   const len=mile?24:major?16:m%10===0?10:6;
   line(mile?gold:major?'#d8f6ff':'#ffffff66',mile?2.4:major?1.8:1,rx+34-len,sy,rx+34,sy);
   if(major)txt(c,m+'',rx+14,sy,mile?10:9,mile?gold:'#e6f4ff','center',mile?800:700)
  }
  // Live player altitude pointer chevron
  const py=clamp(y-cam,topY+10,botY-10);
  poly(mint,rx-2,py,rx-10,py-6,rx-10,py+6);
  line(mint,2,rx,py,rx+34,py);
  c.restore()
 }
 function draw(){
  const theme=skies[zone%4],night=zone%4>=2;
  sky(...theme.slice(1,4));
  // Subtle Doodle Jump graph-paper sky grid in daylight biomes
  if(!night){
   c.save();c.strokeStyle='rgba(255,255,255,0.08)';c.lineWidth=1;
   const offY=acMod(-cam,32);
   for(let gx=0;gx<960;gx+=32){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,540);c.stroke()}
   for(let gy=offY;gy<540;gy+=32){c.beginPath();c.moveTo(0,gy);c.lineTo(960,gy);c.stroke()}
   c.restore()
  }
  if(night)a.stars(-t*3,-cam*.028,'#ffffffe0');
  if(zone%4===3){
   for(let i=0;i<90;i++){
    const u=i*11,v=115+35*Math.sin(i*.12+t);
    a.rect(u,v-110,12,109,a.grad(u,v-110,u,v,'#73ffce00','#63ffc653','#b3ffd861'))
   }
  }
  const sunX=746,sunY=137+26*Math.sin(cam*.001);
  for(let k=4;k>0;k--)disc(sunX,sunY,53+14*k,'#ffffff14');
  disc(sunX,sunY,54,theme[5]);
  if(night)for(const [u,v,r] of [[23,15,14],[-21,-17,9],[-27,16,6]])disc(sunX+u,sunY+v,r,'#7db3d94d');
  c.globalAlpha=night?.23:.77;
  for(let j=0;j<12;j++){
   const u=acMod(j*181-t*17,1150)-96,v=acMod(j*117-cam*.22,610)-30;
   for(let k=-1;k<=1;k++)disc(u+k*35,v+(k?8:0),43,'#ffffffa8',k?13:24)
  }
  c.globalAlpha=1;
  for(let i=0;i<8;i++){
   const u=i*154-39,v=363+Math.sin(i*2+zone)*66+Math.sin(cam*.002)*23;
   poly(theme[4]+'91',u-170,540,u,v,u+164,540);
   poly('#edffff8a',u-42,v+56,u,v,u+52,v+62,u+8,v+47,u-13,v+53)
  }
  drawWind();
  for(const i of islands){
   if(i.used>t){
    if(i.used-t<1)rr(c,i.x-i.w/2,i.y-cam,i.w,15,8,'#9c5d3344','#ffd8b899',2);
    continue
   }
   const w=i.w/2,u=i.x,v=i.y-cam;
   // Moving cyan platform sweep track guide
   if(i.kind===1){
    c.save();c.setLineDash([4,7]);line('#7ef6ff66',2,i.base-41,v+8,i.base+41,v+8);c.restore();
    disc(i.base-41,v+8,3,'#9cfaff99');disc(i.base+41,v+8,3,'#9cfaff99')
   }
   if(i.kind===2){
    // Cracking brown breakable wooden Doodle Jump ledge
    rr(c,u-w,v+3,2*w,16,6,'#592e18','#33170b',1.8);
    rr(c,u-w,v,2*w,14,6,'#9e5b31','#4a2411',1.8);
    rr(c,u-w+6,v+2,2*w-12,3,1.5,'#c9835399');
    line('#38190b',2.6,u-2,v,u-8,v+6,u+4,v+10,u-2,v+15);
    line('#38190b',1.8,u+14,v+2,u+9,v+9);
    line('#38190b',1.6,u-22,v+4,u-17,v+11);
   }else{
    const f=['#72d45f','#48e0f5','#9e5b31',gold][i.kind];
    poly('#91514e',u-w,v+8,u-w*.7,v+29,u-w*.36,v+26,u,v+46,u+w*.65,v+32,u+w,v+8);
    poly('#bf7660',u-w,v+8,u-w*.7,v+29,u-w*.36,v+26,u,v+46,u+w*.12,v+10);
    poly('#673d50',u+w*.1,v+35,u+w*.65,v+30,u+w*.22,v+25);
    disc(u-w*.47,v+21,5,'#ffcb88a3',3);
    disc(u-w*.27,v+27,3,'#ffcb88a3',2);
    if(i.kind===0){
     for(const j of [-1,1]){
      const q=u+j*w*.78;
      poly('#2cab73',q-9,v+2,q-13,v-8,q-4,v-4,q,v-14,q+2,v-4,q+10,v-10,q+7,v+2);
     }
     for(let k=0;k<5;k++)disc(u+w*.78+4*Math.sin(k*1.257),v-11+4*Math.cos(k*1.257),3,'#fff4ef');
     disc(u+w*.78,v-11,3,gold)
    }
    rr(c,u-w,v+3,2*w,17,8,['#318d56','#1879b0','#592e18','#bc6426'][i.kind],'#553546',1.7);
    rr(c,u-w,v,2*w,15,8,f,'#fcffffc7',2);rr(c,u-w+9,v+3,1.5*w,4,2,'#ffffff80');
    if(i.kind===1)for(let j of [-1,1])line('#0d5885',3,u+18*j,v+3,u+25*j,v+8,u+18*j,v+13);
    if(i.kind===3)for(let j of [-24,0,24])line('#97541b',3,u+j-8,v+12,u+j,v+5,u+j+8,v+12);
   }
   if(i.spring)drawCoilSpring(u,v,i.springPop||0);
   if(i.jetpack)drawJetpackPickup(u,v-28);
   if(i.star){
    const h=v-50+Math.sin(t*5)*4;
    disc(u,h,24+2*Math.cos(t*6),'#fff48942');
    a.star(u,h,22,'#9d5818');a.star(u,h,18,'#ffeb47');a.star(u-2,h-3,9,'#fff89e');
    a.star(u+19,h-13,5+2*Math.sin(t*5),'white')
   }
  }
  // Tumbling broken brown plank halves
  for(const d of debris){
   c.save();c.globalAlpha=clamp(d.life*1.4,0,1);
   at(d.x,d.y-cam,d.rot,1,()=>{
    rr(c,-d.w/2,-7,d.w,14,4,'#8f5129','#3d1d0c',1.6);
    line('#3d1d0c',2,0,-6,4,6)
   });
   c.restore()
  }
  // Bounce cloud puffs & jetpack smoke
  for(const p of puffs){
   const k=clamp(p.life/p.max,0,1);
   c.save();c.globalAlpha=k*.72;disc(p.x,p.y-cam,p.r*(1.3-k*.3),p.col);c.restore()
  }
  for(const s of jetSmoke){
   const k=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=k*.68;disc(s.x,s.y-cam,s.r,s.col);c.restore()
  }
  const jetting=jet>0||packJet>0;
  const stretch=clamp((-vy-260)/1350,0,.28);
  at(x,y-cam,vx*.00031,1,()=>{
   const fur='#fffae2',ink='#69434a';
   if(vx<0)c.scale(-1,1);
   if(jetting){
    for(const j of [-1,1]){
     const u=j*14,v=62+Math.sin(t*58+j)*14+(packJet>0?14:0);
     poly('#ff4a24',u-11,-6,u+10,-6,u,v);
     poly('#ff9b30',u-8,-6,u+8,-6,u,v*.82);
     poly('#fff47d',u-5,-6,u+5,-6,u,v*.55);
     disc(u,6,4,'#ffffdd',14);
     rr(c,u-8,-24,16,22,5,packJet>0?'#ff523b':'#42dacd',ink,2);
     a.rect(u-6,-15,12,4,'#fff5d0')
    }
   }
   const sx=(1+squash*.24)*(1-stretch*.46),sy=(1-squash*.23)*(1+stretch*.68);
   c.scale(sx,sy);
   disc(-16,-14,9,fur,8,ink,2);
   for(const j of [-1,1]){disc(j*9,-40,7,fur,20,ink,2);disc(j*9,-43,3,'#ffb8ad',12)}
   disc(0,-20,21,fur,19,ink,2);disc(9,-23,3,ink);disc(-5,-23,3,ink);
   disc(3,-18,3,'#ff8c94',2);disc(-12,-16,4,'#ffb2a4',2);
   for(const j of [-1,1])disc(j*10,-3,8,fur,4,ink,2);
   poly('#ff5365',-8,-9,-32,-10,-29,-16,-13,-14);rr(c,-13,-10,27,5,2,'#ff5365')
  });
  drawAltitudeRuler();
  rr(c,17,15,211,54,17,'#071735df','#ffffff61');
  txt(c,height()+' m',32,39,22,'white','left');
  txt(c,theme[0],211,39,18,'#b3fff1','right');
  rr(c,34,56,177,4,2,'#ffffff38');
  rr(c,34,56,177*(height()%100)/100,4,2,mint);
  const ready=fuel===3;
  rr(c,731,15,212,57,18,packJet>0?'#6e2318':ready?'#0c584f':'#071735df',packJet>0?'#ff9838':ready?mint:'#ffffff61',ready||packJet>0?3:1);
  txt(c,packJet>0?'BOOST!':ready?'JET ↑':'JET',784,44,22,packJet>0?'#ffd180':ready?mint:'white');
  for(let j=0;j<3;j++){
   const u=837+j*37;
   a.star(u,43,18,j<fuel?gold:'#537096');
   a.star(u,43,13,j<fuel?'#fff383':'#273e60')
  }
  if(jet>0)rr(c,748,64,176*jet/.52,4,2,gold);
  else if(packJet>0)rr(c,748,64,176*packJet/1.22,4,2,'#ff8c38')
 }
 return {draw,update,pointer,key(k){if(k==='Space')fire()}}
}

// === a50Maze ===
function a50Maze(g){
 const a=a50(g),{c,disc,line,at,poly,mint,gold,red}=a,W=25,H=13,S=36,X=30,Y=58;
 const dirs=[-1,1,-W,W],start=W+1,exit=W*(H-1)-2;
 let backdrop,floor,flames,hero,ghosts,t=0,level=0,hp=3,fright=0,immune=0,tap=-1,queued=0;
 const tx=k=>X+(k%W+.5)*S,ty=k=>Y+(Math.floor(k/W)+.5)*S;
 const actor=k=>({k,to:k,p:0,x:tx(k),y:ty(k),last:k});
 let lure=-1,charge=true,burn=0,doors=[],path=[],moving=false;
 let thread=[],echo=[],glint=0,hurt=false,score=0;
 let pellets,totalPellets=0,eaten=0,pelletCombo=0,comboTimer=0;
 let chompChain=0,fruit=null,fruitStage=0,heroAngle=0,chompPhase=0,eyes=[];
 const violet='#d4a1ff',ice='#95ddff',pacYellow='#ffe238';
 // 4 classic Pac-Man ghost personalities: Blinky, Pinky, Inky, Clyde
 const ghostColors=['#ff3548','#ff8ad4','#3ceeff','#ffab36'];
 const fruitTable=[
  ['CHERRY',300,'#ff3858'],['STRAWBERRY',500,'#ff4d72'],
  ['ORANGE',700,'#ff9b2e'],['APPLE',1000,'#ff4545'],['MELON',1500,'#52e88a']
 ];
 function addScore(pts,px,py,label='',col=gold,burstN=0){
  score+=pts;g.score(score);
  if(label)g.popup(px,py,label,col);
  if(burstN)g.burst(px,py,col,burstN)
 }
 function trail(from,to){
  const q=[from],parent=new Int16Array(W*H);parent[from]=-1;
  for(let i=0;i<q.length&&!parent[to];i++)for(const d of dirs){
   const j=q[i]+d;
   if(floor[j]&&!parent[j]){parent[j]=q[i];q.push(j)}
  }
  const out=[];
  if(parent[to])for(let k=to;k!==from;k=parent[k])out.push(k);
  return out.reverse()
 }
 function shortcuts(){
  doors=[];
  for(let n=1;n<=3;n++){
   let best=0,pick=-1;
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const k=x+y*W;
    if(floor[k]||doors.some(j=>Math.hypot(tx(j)-tx(k),ty(j)-ty(k))<S*3))continue;
    for(const d of [1,W])if(floor[k-d]&&floor[k+d]){
     const saving=trail(k-d,k+d).length-2;
     if(saving>best){best=saving;pick=k}
    }
   }
   if(pick<0)break;
   doors.push(pick);floor[pick]=1
  }
  for(const k of doors)floor[k]=0
 }
 function triggerFright(dur){
  fright=Math.max(fright,dur);chompChain=0;
  for(const b of ghosts)if(!b.away&&!b.caught){
   b.fright=true;b.last=b.k
  }
 }
 function findCenterTile(){
  let best=start,bestD=Infinity;
  for(let k=0;k<W*H;k++)if(floor[k]&&k!==start&&k!==exit&&!flames.includes(k)){
   const d=Math.hypot(k%W-12,Math.floor(k/W)-6);
   if(d<bestD){bestD=d;best=k}
  }
  return best
 }
 function setup(){
  thread=[];echo=[];glint=0;hurt=false;level++;backdrop=null;floor=new Uint8Array(W*H);floor[start]=1;
  const stack=[start];
  while(stack.length){
   const v=stack[stack.length-1];
   const options=dirs.filter(d=>{
    const j=v+d*2;return j>W&&j<exit+1&&j%W>0&&j%W<W-1&&!floor[j]&&(Math.abs(d)>1||Math.abs(j%W-v%W)===2)
   });
   if(!options.length){stack.pop();continue}
   const d=options[Math.floor(rand(0,options.length))];floor[v+d]=floor[v+2*d]=1;stack.push(v+2*d)
  }
  for(let j=0;j<36;j++){
   let k=1+Math.floor(rand(0,W-2))+(1+Math.floor(rand(0,H-2)))*W;
   if((floor[k-1]&&floor[k+1])||(floor[k-W]&&floor[k+W]))floor[k]=1
  }
  // Give every corner a way out before placing optional shortcuts.
  for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2){
   const k=x+y*W;
   if(dirs.filter(d=>floor[k+d]).length>1)continue;
   const options=dirs.filter(d=>!floor[k+d]&&floor[k+2*d]&&Math.abs((k+2*d)%W-x)<=2);
   if(options.length)floor[k+options[Math.floor(rand(0,options.length))]]=1
  }
  shortcuts();
  hero=actor(start);heroAngle=0;chompPhase=0;
  const odd=(lo,count)=>lo+2*Math.floor(rand(0,count));
  flames=level===1?[W*11+1,W*5+13,W+23]:[odd(7,3)*W+odd(1,3),odd(3,4)*W+odd(9,4),odd(1,3)*W+odd(19,3)];
  // Line every walkable corridor with collectible glowing golden pellets + 2 power pellets
  pellets=new Uint8Array(W*H);totalPellets=0;eaten=0;pelletCombo=0;comboTimer=0;
  fruit=null;fruitStage=0;eyes=[];
  for(let k=0;k<W*H;k++)if(floor[k]&&k!==start&&k!==exit&&!flames.includes(k)){
   pellets[k]=1;totalPellets++
  }
  const ppCand=[W*11+21,W*3+5,W*9+3,W*3+21];
  let ppPlaced=0;
  for(const k of ppCand){
   if(ppPlaced>=2)break;
   if(pellets[k]===1&&!flames.includes(k)&&Math.hypot(tx(k)-tx(start),ty(k)-ty(start))>S*5){
    pellets[k]=2;ppPlaced++
   }
  }
  charge=true;lure=-1;burn=0;path=[];moving=false;
  // All 4 iconic personality ghosts active right away (speed scales smoothly by room)
  ghosts=[W*9+19,W*7+7,W*3+17,5*W+3].map((k,i)=>({...actor(k),kind:i,home:k,caught:false,fright:false,away:0}));
  fright=0;chompChain=0;immune=1.2;tap=-1;queued=0
 }
 setup();
 function route(from,to){
  if(to===from||!floor[to])return 0;
  const q=[from],seen=new Int16Array(W*H);seen[from]=100;
  for(let i=0;i<q.length;i++)for(const d of dirs){
   let target=q[i]+d;if(!floor[target]||seen[target])continue;
   seen[target]=q[i]===from?d:seen[q[i]];if(target===to)return seen[target];q.push(target)
  }
  return 0
 }
 function walk(b,dt,speed,choose){
  if(b.k===b.to){
   const d=choose();if(!d||!floor[b.k+d])return;
   b.to=b.k+d;b.p=0
  }
  b.p=Math.min(1,b.p+dt*speed);
  b.x=tx(b.k)*(1-b.p)+tx(b.to)*b.p;b.y=ty(b.k)*(1-b.p)+ty(b.to)*b.p;
  if(b.p===1){b.last=b.k;b.k=b.to}
 }
 const controls={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-W,KeyW:-W,ArrowDown:W,KeyS:W};
 // A lure anchors a continuous silk trap on the tiles actually walked.
 function touchesThread(b){
  for(const k of thread)if(Math.hypot(tx(k)-b.x,ty(k)-b.y)<22)return true;
  return false
 }
 function touches(b){
  if(Math.hypot(hero.x-b.x,hero.y-b.y)<24)return true;
  return touchesThread(b)
 }
 function recall(){
  echo=thread.slice();glint=.44;
  const prey=ghosts.filter(b=>b.caught);
  for(const b of prey){
   g.burst(b.x,b.y,violet,16);g.ring?.(b.x,b.y,violet,56);
   eyes.push({sx:b.x,sy:b.y,ex:tx(b.home),ey:ty(b.home),t:0,dur:.55});
   Object.assign(b,actor(b.home),{caught:false,fright:false,away:9})
  }
  g.burst(hero.x,hero.y,violet,10);
  hero=actor(lure);tap=-1;path=[];queued=0;
  thread=[];burn=0;lure=-1;immune=Math.max(immune,1.25);
  if(prey.length>=2){
   g.medal(1);g.hitstop?.(.055);g.flash?.('#d4a1ff',.24);
   if(hp<3){hp++;g.popup(hero.x,hero.y-46,'+1 LIFE',mint)}
  }
  if(prey.length)addScore(prey.length*80,hero.x,hero.y-16,'BANISHED +'+(prey.length*80),mint,12);
  g.fx(prey.length?'clear':'jump');g.burst(hero.x,hero.y,mint,15)
 }
 function decoy(){
  if(burn){recall();return}
  if(!charge)return;
  charge=false;lure=hero.k;thread=[lure];glint=0;burn=4;moving=true;immune=Math.max(immune,1.1);
  for(const b of ghosts)b.caught=false;
  g.fx('jump');g.burst(tx(lure),ty(lure),violet,10);g.ring?.(tx(lure),ty(lure),violet,46)
 }
 function key(k){
  if(k==='Space')decoy();
  if(controls[k]){tap=-1;queued=controls[k];path=[]}
 }
 function pointer(type,x,y){
  if(type!=='down')return;
  if(y<67){if(x>535&&x<830)decoy();return}
  const col=clamp(Math.floor((x-X)/S),1,W-2),row=clamp(Math.floor((y-Y)/S),1,H-2),k=col+W*row;
  tap=[k,...dirs.map(d=>k+d)].filter(p=>floor[p]).sort((u,v)=>Math.hypot(tx(u)-x,ty(u)-y)-Math.hypot(tx(v)-x,ty(v)-y))[0]??-1;
  queued=0;path=tap>0?trail(hero.to,tap):[]
 }
 function hunt(b){
  if(burn)return route(b.k,lure);
  const options=dirs.filter(d=>floor[b.k+d]&&b.k+d!==b.last);
  // Frightened ghosts flee away from Pac-Man!
  if(b.fright&&fright>0){
   const list=options.length?options:dirs.filter(d=>floor[b.k+d]);
   if(!list.length)return 0;
   list.sort((d1,d2)=>Math.hypot(tx(b.k+d2)-hero.x,ty(b.k+d2)-hero.y)-Math.hypot(tx(b.k+d1)-hero.x,ty(b.k+d1)-hero.y));
   return gameRoll()<.78?list[0]:list[Math.floor(rand(0,list.length))]
  }
  if(b.kind===1){
   // Pinky: ambush 4 tiles ahead of the runner's heading.
   let target=hero.to,d=target-hero.k||hero.k-hero.last;
   for(let i=0;i<4&&d&&floor[target+d];i++)target+=d;
   return route(b.k,target)||route(b.k,hero.k)
  }
  if(b.kind===2){
   // Inky: corridor line-of-sight sprinter
   for(const d of dirs)for(let j=b.k+d;floor[j];j+=d)if(j===hero.to)return d;
   if(options.includes(b.k-b.last))return b.k-b.last
  }else if(b.kind===3){
   // Clyde: closes in from afar, scatters toward bottom-left when very close
   if(Math.hypot(b.x-hero.x,b.y-hero.y)<S*4.2)return route(b.k,W*(H-2)+1)||options[0]||b.last-b.k;
   if(gameRoll()<.65)return route(b.k,hero.k)
  }else if(gameRoll()<Math.min(.84,.48+.05*level))return route(b.k,hero.k);
  return options.length?options[Math.floor(rand(0,options.length))]:b.last-b.k
 }
 function update(dt){
  t+=dt;glint=Math.max(0,glint-dt);
  comboTimer=Math.max(0,comboTimer-dt);
  if(comboTimer<=0)pelletCombo=0;
  for(let i=eyes.length-1;i>=0;i--){
   eyes[i].t+=dt;if(eyes[i].t>=eyes[i].dur)eyes.splice(i,1)
  }
  if(fruit){fruit.ttl-=dt;if(fruit.ttl<=0)fruit=null}
  if(moving){
   immune=Math.max(0,immune-dt);
   if(fright>0){
    fright=Math.max(0,fright-dt);
    if(fright<=0)for(const b of ghosts)b.fright=false
   }
   if(burn&&(burn=Math.max(0,burn-dt))===0){
    thread=[];lure=-1;
    for(const b of ghosts)if(b.caught){b.caught=false;immune=Math.max(immune,.45)}
   }
  }
  const prevX=hero.x,prevY=hero.y;
  walk(hero,dt,7.2,()=>{
   if(tap>0&&tap!==hero.k)return path.length?path.shift()-hero.k:route(hero.k,tap);
   tap=-1;
   if(queued){const q=queued;queued=0;if(floor[hero.k+q])return q}
   for(const k in controls)if(g.down(k)&&floor[hero.k+controls[k]])return controls[k]
  });
  const mdx=hero.x-prevX,mdy=hero.y-prevY;
  if(Math.hypot(mdx,mdy)>.2){
   heroAngle=Math.atan2(mdy,mdx);
   chompPhase+=dt*20
  }
  if(!moving&&hero.k===hero.to)return;
  moving=true;
  if(burn&&thread[thread.length-1]!==hero.k)thread.push(hero.k);
  // Eat golden corridor pellets & power pellets
  const pVal=pellets[hero.k];
  if(pVal){
   pellets[hero.k]=0;eaten++;
   if(pVal===2){
    triggerFright(Math.max(4.4,6.4-(level-1)*.35));
    addScore(50,hero.x,hero.y-12,'POWER PELLET!',ice,14);
    g.ring?.(hero.x,hero.y,'#48c8ff',86);g.flash?.('#60b8ff',.2);
    g.chord?.([55,62,67,74],.26,'square',.2);g.fx('clear')
   }else{
    pelletCombo=comboTimer>0?Math.min(20,pelletCombo+1):1;comboTimer=.72;
    const pts=10+(pelletCombo>=10?5:0);
    addScore(pts,hero.x,hero.y,'',gold,0);
    g.note?.(eaten%2?57:62,.052,'triangle',.13);
    if(pelletCombo>0&&pelletCombo%10===0){
     addScore(50,hero.x,hero.y-14,pelletCombo+'× PELLET +50',gold,6)
    }
   }
   if(fruitStage===0&&eaten>=Math.floor(totalPellets*.32)||fruitStage===1&&eaten>=Math.floor(totalPellets*.68)){
    fruitStage++;
    const fk=findCenterTile(),kind=(level+fruitStage-2)%fruitTable.length;
    fruit={k:fk,kind,ttl:13};
    g.popup(tx(fk),ty(fk)-22,'BONUS FRUIT!',fruitTable[kind][2]);
    g.ring?.(tx(fk),ty(fk),fruitTable[kind][2],64);
    g.chord?.([72,76,79],.2,'triangle',.2)
   }
   if(eaten===totalPellets){
    addScore(500,hero.x,hero.y-22,'ALL PELLETS  +500',gold,24);
    g.flash?.('#ffe878',.24);g.chord?.([60,64,67,72,76],.34,'triangle',.28)
   }
  }
  // Collect bonus fruit
  if(fruit&&Math.hypot(hero.x-tx(fruit.k),hero.y-ty(fruit.k))<24){
   const [fname,fpts,fcol]=fruitTable[fruit.kind];
   addScore(fpts,tx(fruit.k),ty(fruit.k)-14,fname+'  +'+fpts,fcol,18);
   g.hitstop?.(.045);g.ring?.(tx(fruit.k),ty(fruit.k),fcol,72);
   g.chord?.([72,76,79,84],.28,'triangle',.26);g.fx('clear');
   fruit=null
  }
  // Collect power flames (opens shortcut doors, triggers frightened blue ghosts & refills lure)
  const index=flames.indexOf(hero.k);
  if(index!==-1){
   flames.splice(index,1);
   triggerFright(Math.max(4.6,6.5-(level-1)*.32));
   addScore(100,hero.x,hero.y,!flames.length?'GATE OPEN!':'POWER FLAME +100',gold,16);
   g.ring?.(hero.x,hero.y,gold,84);g.flash?.('#70c4ff',.2);
   g.chord?.([60,67,72],.26,'triangle',.24);g.fx('score');
   charge=true;
   const door=doors[2-flames.length];
   if(door!=null){
    floor[door]=1;backdrop=null;g.burst(tx(door),ty(door),gold,14);g.ring?.(tx(door),ty(door),gold,52);
    if(tap>0)path=trail(hero.k,tap)
   }
   if(!flames.length)g.popup(tx(exit),ty(exit)-34,'OPEN',mint)
  }
  if(!flames.length&&hero.k===exit){
   if(level===3&&!hurt)g.medal(2);
   addScore(250*level,hero.x,hero.y,'ROOM CLEAR +'+(250*level),mint,22);
   g.flash?.('#80ffe8',.25);g.ring?.(hero.x,hero.y,mint,96);
   g.chord?.([60,64,67,72],.32,'triangle',.26);g.fx('clear');setup();return
  }
  for(const b of ghosts){
   if(b.away){
    b.away=Math.max(0,b.away-dt);
    if(!b.away){
     if(Math.hypot(hero.x-b.x,hero.y-b.y)<60)b.away=.3;
     else g.burst(b.x,b.y,ghostColors[b.kind],9)
    }
    continue
   }
   if(b.caught)continue;
   const baseSpd=Math.min(4.85,1.86+.24*level)+(b.kind===2?.38:0);
   const spd=b.fright&&fright>0?baseSpd*.56:baseSpd;
   walk(b,dt,spd,()=>hunt(b));
   // Snaring a ghost on the laid lure thread
   if(burn&&touchesThread(b)){
    g.medal(0);
    b.caught=true;b.fright=false;addScore(40,b.x,b.y,'SNARED +40',violet,10);g.fx('score');continue
   }
   // Pac-Man Chomp! Eat frightened blue ghosts for 200 -> 400 -> 800 -> 1600!
   if(b.fright&&fright>0&&Math.hypot(hero.x-b.x,hero.y-b.y)<26){
    chompChain=Math.min(4,chompChain+1);
    const pts=200*(1<<(chompChain-1));
    addScore(pts,b.x,b.y-12,String(pts),'#5ef2ff',18);
    g.hitstop?.(.08);g.flash?.('#5ef2ff',.24);g.ring?.(b.x,b.y,'#5ef2ff',72);g.shake(3.5);
    g.chord?.([62+chompChain*3,69+chompChain*3],.2,'square',.24);g.fx('clear');
    eyes.push({sx:b.x,sy:b.y,ex:tx(b.home),ey:ty(b.home),t:0,dur:.55});
    Object.assign(b,actor(b.home),{caught:false,fright:false,away:7.5});
    continue
   }
   if(burn&&touches(b)){
    g.medal(0);
    b.caught=true;addScore(40,b.x,b.y,'SNARED +40',violet,10);g.fx('score');continue
   }
   if(!b.fright&&!immune&&Math.hypot(hero.x-b.x,hero.y-b.y)<23){
    hurt=true;thread=[];glint=0;fright=0;a.damage(hero.x,hero.y);
    g.hitstop?.(.06);g.flash?.('#ff4d6a',.28);g.ring?.(hero.x,hero.y,red,64);
    if(--hp<=0){g.over('Lights out','Room '+level+' · '+eaten+' pellets');return}
    hero=actor(start);heroAngle=0;immune=2.4;tap=-1;queued=0;path=[];charge=true;burn=0;lure=-1;
    for(const e of ghosts)Object.assign(e,actor(e.home),{caught:false,fright:false,away:0});
    moving=false;return
   }
  }
 }
 function paintMaze(c){
  const themes=[
   ['#0d1854','#2654f5','#5c9bff'],
   ['#0a3642','#14948a','#5cf7dc'],
   ['#3b123b','#a32987','#ff72d2']
  ];
  const [fill,edge,hi]=themes[(level-1)%3];
  c.fillStyle='#050714';c.fillRect(0,0,960,540);
  // Subtle arcade scanline backdrop in maze arena
  c.fillStyle='#090c20';c.fillRect(X,Y,W*S,H*S);
  for(let k=0;k<W*H;k++){
   const col=k%W,row=Math.floor(k/W),u=tx(k),v=ty(k);
   if(floor[k]){
    c.fillStyle=(col+row)%2?'#0a0d22':'#0c1028';c.fillRect(u-18,v-18,36,36);
    continue
   }
   // Classic glowing Pac-Man connected neon conduit walls
   const up=row>0&&!floor[k-W],dn=row<H-1&&!floor[k+W],lt=col>0&&!floor[k-1],rt=col<W-1&&!floor[k+1];
   c.fillStyle=fill;
   c.fillRect(u-18,v-18,36,36);
   c.strokeStyle=edge;c.lineWidth=3.2;c.lineCap='round';
   if(!up){c.beginPath();c.moveTo(u-18,v-15.5);c.lineTo(u+18,v-15.5);c.stroke()}
   if(!dn){c.beginPath();c.moveTo(u-18,v+15.5);c.lineTo(u+18,v+15.5);c.stroke()}
   if(!lt){c.beginPath();c.moveTo(u-15.5,v-18);c.lineTo(u-15.5,v+18);c.stroke()}
   if(!rt){c.beginPath();c.moveTo(u+15.5,v-18);c.lineTo(u+15.5,v+18);c.stroke()}
   // Crisp neon inner highlight bevel
   c.strokeStyle=hi+'66';c.lineWidth=1.2;
   if(!up){c.beginPath();c.moveTo(u-15,v-12.5);c.lineTo(u+15,v-12.5);c.stroke()}
   if(!lt){c.beginPath();c.moveTo(u-12.5,v-15);c.lineTo(u-12.5,v+15);c.stroke()}
  }
 }
 function drawFruit(fx,fy,kind){
  const bob=Math.sin(t*5)*3;
  at(fx,fy+bob,0,1,()=>{
   acGlow(c,0,0,34,fruitTable[kind][2]+'88');
   if(kind===0){
    // Cherry
    line('#6ee878',2.4,-4,-1,3,-12,6,-1);
    disc(-5,5,6.5,'#ff2c4e',6.5,'#7a0a24',1.5);disc(5,6,6.5,'#ff2c4e',6.5,'#7a0a24',1.5);
    disc(-7,3,2,'#fff');disc(3,4,2,'#fff')
   }else if(kind===1){
    // Strawberry
    poly('#ff365e',0,12,-10,-2,-7,-9,7,-9,10,-2);
    poly('#52e87a',-7,-9,0,-13,7,-9,3,-6,-3,-6);
    for(const [sx,sy] of [[-4,-2],[3,-1],[0,4],[-2,6],[4,4]])disc(sx,sy,1.2,'#fff2a8')
   }else if(kind===2){
    // Orange
    disc(0,2,10,'#ff9a2e',10,'#9e4908',1.6);
    poly('#52e87a',0,-8,8,-13,4,-5);disc(-3,-2,2.5,'#ffe8b0')
   }else if(kind===3){
    // Apple
    disc(-3,2,7.5,'#ff3842');disc(3,2,7.5,'#ff3842');
    line('#7c4620',2.5,0,-6,2,-13);poly('#52e87a',2,-11,9,-13,6,-7);
    disc(-5,-1,2,'#ffd8dc')
   }else{
    // Melon
    disc(0,1,11,'#38d977',11,'#14703c',2);
    line('#a8ffbe',2,-5,-8,-5,9);line('#a8ffbe',2,5,-8,5,9);
    line('#ffe066',2.5,0,-10,0,-15)
   }
  })
 }
 function drawGhostEyes(gx,gy,ang){
  for(const d of [-1,1]){
   disc(gx+d*5,gy-3,4.5,'#fff',5.6);
   disc(gx+d*5+1.8*Math.cos(ang),gy-3+1.8*Math.sin(ang),2.5,'#152359',3.2)
  }
 }
 function draw(){
  if(typeof OffscreenCanvas==='undefined')paintMaze(c);
  else if(!backdrop||backdrop.width!==c.canvas.width){
   backdrop=new OffscreenCanvas(c.canvas.width,c.canvas.height);
   const layer=backdrop.getContext('2d');layer.scale(backdrop.width/960,backdrop.height/540);paintMaze(layer)
  }
  if(backdrop)c.drawImage(backdrop,0,0,960,540);
  // Collectible glowing golden corridor pellets & pulsing power pellets
  for(let k=0;k<W*H;k++){
   const pv=pellets[k];if(!pv)continue;
   const u=tx(k),v=ty(k);
   if(pv===2){
    const pr=8.5+2.5*Math.sin(t*8+k);
    acGlow(c,u,v,28,'#ffe366aa');
    disc(u,v,pr,'#ffe259',pr,'#ffffff',1.8);
    disc(u-2,v-2,3,'#ffffff')
   }else{
    disc(u,v,4.6,'#ffd86636');
    disc(u,v,3.1,'#ffe485');
    disc(u-.8,v-.8,1.1,'#ffffff')
   }
  }
  if(burn||glint){
   c.save();c.lineJoin='round';c.lineCap='round';
   const tiles=burn?thread:echo,coords=[];
   for(const k of tiles)coords.push(tx(k),ty(k));
   if(burn)coords.push(hero.x,hero.y);
   c.globalAlpha=burn?1:glint/.44;
   line('#a34eff66',15,...coords);
   line(burn?'#c676ff':mint,5,...coords);
   c.setLineDash([3,15]);c.lineDashOffset=t*52;
   line('#fff7fe',3,...coords);c.restore();
   if(glint&&echo.length){
    const r=12+(.44-glint)*90;
    disc(tx(echo[0]),ty(echo[0]),r,null,r,mint,glint*7)
   }
  }
  doors.forEach((k,i)=>{
   const x=tx(k),y=ty(k);
   if(floor[k]){
    disc(x,y,12,null,12,'#ffcf583f',2);a.star(x,y,6,'#ffcf5866');return
   }
   rr(c,x-15,y-16,30,30,6,'#402846',gold,1.5);
   txt(c,i+1,x,y,20,gold)
  });
  if(burn){
   const x=tx(lure),y=ty(lure);
   acGlow(c,x,y,50,'#ab57ff99');
   disc(x,y,17+12*(t%1),null,17+12*(t%1),violet,2);
   at(x,y,t*2,1,()=>a.star(0,0,14,'#fff1ff'))
  }
  for(const k of path)disc(tx(k),ty(k),3,'#fff7');
  if(tap>=0)disc(tx(tap),ty(tap),11,'#fff2',11,'#fff8',2);
  if(!flames.length){
   acGlow(c,tx(exit),ty(exit),58,mint+'a0');
   at(tx(exit),ty(exit),t*1.7,1,()=>{
    for(let i=0;i<6;i++){
     c.rotate(Math.PI/3);disc(0,23+2*Math.sin(5*t),2.3,mint)
    }
   })
  }
  rr(c,tx(exit)-15,ty(exit)-17,30,34,8,'#0a1530',flames.length?'#c48a63':mint,3);
  txt(c,flames.length?'×':'↑',tx(exit),ty(exit),24,flames.length?'#c48a63':mint);
  if(fruit)drawFruit(tx(fruit.k),ty(fruit.k),fruit.kind);
  for(const k of flames)at(tx(k),ty(k)+Math.sin(t*4)*3,0,1,()=>{
   acGlow(c,0,0,46,'#f79732bd');
   for(let i=0;i<4;i++){
    const phase=(t*.93+i*.25)%1;
    disc(Math.sin(t*5+i*3)*8,-6-phase*22,2.2*(1-phase),gold)
   }
   at(0,6,Math.sin(6*t)*.11,1,()=>{
    poly('#ff4e2b',2,-25,7,-8,12,-14,13,-2,9,5,0,8,-10,4,-13,-3,-9,-14,-7,-7);
   });
   poly('#ff9832',0,-18,11,4,6,12,-6,12,-11,4);disc(0,5,6,'#fff8a9',7)
  });
  // Returning disembodied ghost eyes zipping back to home
  for(const ey of eyes){
   const u=clamp(ey.t/ey.dur,0,1),ex=ey.sx+(ey.ex-ey.sx)*u,eyy=ey.sy+(ey.ey-ey.sy)*u;
   drawGhostEyes(ex,eyy,Math.atan2(ey.ey-ey.sy,ey.ex-ey.sx))
  }
  // 4 distinct personality Pac-Man ghosts + frightened blue edible mode
  for(const b of ghosts){
   if(b.away){
    const color=b.away<2?red:ghostColors[b.kind];
    disc(b.x,b.y,13,'#121638',13,color,1.5);
    txt(c,Math.ceil(b.away),b.x,b.y+1,15,color);
    if(b.away<2)disc(b.x,b.y,17+2*Math.sin(9*t),null,17,red,2);
    continue
   }
   const isFright=b.fright&&fright>0&&!b.caught;
   const blinkWhite=isFright&&fright<1.8&&Math.floor(t*11)%2===0;
   at(b.x,b.y+1.8*Math.sin(t*5+b.kind),0,b.caught?.8:1,()=>{
    const color=b.caught?'#ffd6ff':isFright?(blinkWhite?'#f2f6ff':'#2242f0'):ghostColors[b.kind];
    if(b.caught)at(0,0,t*2,1,()=>{
     rr(c,-17,-17,34,34,7,'#68289677',violet,3);
     disc(0,-17,4,'#fff')
    });
    acGlow(c,0,0,32,color+'66');
    // Classic Pac-Man rounded dome + animated 3-wave scalloped skirt
    const wv=Math.sin(t*14+b.kind)*2.2;
    disc(0,-3,13.5,color);
    poly(color,-13.5,-3,13.5,-3,13.5,12+wv,8.5,7.5,4.5,12-wv,0,7.5,-4.5,12+wv,-8.5,7.5,-13.5,12-wv);
    disc(-4,-8,3.2,'#ffffff38');
    if(isFright){
     const faceCol=blinkWhite?'#e6294a':'#ffdfbe';
     disc(-4.5,-3,2.3,faceCol);disc(4.5,-3,2.3,faceCol);
     line(faceCol,2,-8,5,-5,2,-2,5,1,2,4,5,7,2)
    }else if(b.caught){
     line('#353864',2.2,-8,-3,-2,-3);line('#353864',2.2,2,-3,8,-3)
    }else{
     const angle=Math.atan2(ty(b.to)-b.y,tx(b.to)-b.x);
     drawGhostEyes(0,0,angle)
    }
   })
  }
  // Crisp chomping Pac-Man hero animation
  at(hero.x,hero.y,0,1,()=>{
   acGlow(c,0,0,46,fright>0?'#5ef2ff66':'#ffcf4866');
   if(fright>0)disc(0,0,19+2*Math.sin(t*12),null,19+2*Math.sin(t*12),'#5ef2ffaa',2.2);
   if(immune)disc(0,0,18,null,18,'white',2);
   const mouth=.08+(.5+.5*Math.sin(chompPhase))*.58;
   c.save();c.rotate(heroAngle);
   c.beginPath();c.moveTo(0,0);
   c.arc(0,0,14.5,mouth,a.tau-mouth);c.closePath();
   c.fillStyle=pacYellow;c.fill();
   c.lineWidth=1.8;c.strokeStyle='#b86d0a';c.stroke();
   // Glossy sheen & eye oriented cleanly on top half
   const flipY=Math.abs(heroAngle)>Math.PI/2?-1:1;
   disc(-2,-6*flipY,4.2,'#fff8bd88',2.4);
   disc(2,-6.5*flipY,2.4,'#141226');
   disc(2.7,-7.1*flipY,.9,'#ffffff');
   c.restore()
  });
  // Classic Arcade Top HUD Bar
  a.rect(0,0,960,56,'#060919eb');
  line('#2654f5aa',2,0,56,960,56);
  a.badge(18,8,118,'ROOM  '+level,gold);
  // Pellet counter pill with progress bar
  rr(c,144,8,154,39,13,'#0c1433','#ffe25966',1.5);
  disc(163,27,4.5,pacYellow);
  txt(c,eaten+'/'+totalPellets,232,25,15,'#fff6bd');
  rr(c,176,37,108,4,2,'#1e2954');
  rr(c,176,37,108*clamp(eaten/Math.max(1,totalPellets),0,1),4,2,pacYellow);
  a.badge(306,8,128,flames.length?'FLAMES '+(3-flames.length)+'/3':'EXIT OPEN',flames.length?'#ff9832':mint);
  if(fright>0){
   const pulseCol=fright<1.8&&Math.floor(t*10)%2?'#ffffff':'#48c8ff';
   a.badge(442,8,104,'EAT '+fright.toFixed(1)+'s',pulseCol)
  }else{
   const count=ghosts.filter(b=>b.caught).length;
   a.badge(442,8,104,burn?'TRAP '+count:'COMBO ×'+Math.max(1,pelletCombo),burn?violet:pelletCombo>=5?gold:ice)
  }
  const edge=burn?(burn<1?red:mint):charge?violet:'#463858';
  rr(c,554,6,262,44,13,burn?'#234354':charge?'#582e96':'#221b38',edge,2);
  a.star(580,28,12,charge?'#fff':violet);
  txt(c,burn?'RECALL   '+burn.toFixed(1)+'s':charge?'DROP LURE':'NEED FLAME',696,29,19,charge||burn?'#fff':violet);
  if(burn)a.rect(570,46,230*burn/4,3,violet);
  // Classic mini Pac-Man life icons
  for(let i=0;i<3;i++){
   const lx=852+i*32,ly=28;
   if(i<hp){
    c.beginPath();c.moveTo(lx,ly);c.arc(lx,ly,10,.45,a.tau-.45);c.closePath();
    c.fillStyle=pacYellow;c.fill()
   }else disc(lx,ly,8,'#162040',8,'#3a4c80',1.2)
  }
 }
 return {draw,update,key,pointer}
}

// === a50Tether ===
function a50Tether(g){
 const a=a50(g),{c,sky,disc,line,poly,at,mint,gold}=a;
 let x=0,y=255,vx=243,vy=0,theta=0,omega=0,r=0,hook=null,t=0,bonus=0,grabs=0,buffer=0;
 const circuit=g.mode===1,course=[
  [82,1,366],[91,1,378],[102,0,394],[120,1,402],
  [113,2,365],[80,1,385],[124,0,412],[92,2,384],
  [86,2,358],[98,0,418],[128,2,397],[87,1,0]
 ];
 let rings=0,chain=0,flip=0,passed=0,flight=null;
 const cyan='#65f6ff';
 let rail=null,links=0;
 let latch=0,sparks=[],boostBurst=null;
 function spawnSparks(wx,wy,n,col,dirAng=0,spread=a.tau,spdMin=70,spdMax=230){
  for(let i=0;i<n;i++){
   if(sparks.length>90)sparks.shift();
   const ang=dirAng+(Math.random()-.5)*spread,spd=spdMin+Math.random()*(spdMax-spdMin);
   sparks.push({x:wx,y:wy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,life:.22+Math.random()*.24,max:.46,col})
  }
 }
 const zone=()=>hook&&Math.abs(theta-hook.angle)<=.15;
 const express=()=>hook?.exit&&Math.abs(theta-hook.exit.angle)<=.104;
 // Rail position and tangent share the same curve for drawing and collision.
 function track(p,u){
  const q=p.exit.to,d=q.x-p.x;
  const rise=Math.min(83,p.exit.y-89,q.ry-89);
  return [p.x+232+d*u,p.exit.y+(q.ry-p.exit.y)*u-rise*Math.sin(Math.PI*u),
   Math.atan2(q.ry-p.exit.y-rise*Math.PI*Math.cos(Math.PI*u),d)]
 }
 function enter(p){
  const q=p.exit.to;
  q.done=true;
  rail={p,u:0,dy:y-p.exit.y,locked:false};
  flight=null;buffer=0;flip=0;
  g.fx('jump');g.burst(217,y,cyan,16);g.ring?.(217,y,cyan,74);g.hitstop?.(.036);g.note?.(81,.15,'triangle',.24)
 }
 let started=false,pegs=[],trail=[],next=174,index=0,lastTrail=0;
 const towers=Array.from({length:38},(_,i)=>[i*65,rand(95,245),rand(45,86)]);
 function populate(){
  while(next<x+1150&&(!circuit||index<course.length)){
   const [height,tier,gap]=circuit?course[index]:
    [index?rand(76,123):82,index<2?1:Math.floor(rand(0,3)),rand(347,380)+Math.min(56,index*3)];
   pegs.push({x:next,y:height,done:false,star:true,angle:[.3,.55,.83][tier],ry:height+[222,155,97][tier]});
   if(index%3===1){
    const prev=pegs[pegs.length-2],upper=prev.angle<.8;
    prev.exit={to:pegs[pegs.length-1],angle:upper?.97:.27,y:prev.y+(upper?77:233)}
   }
   index++;next+=gap
  }
 }
 populate();
 const target=()=>pegs.find(p=>!p.done&&p.x>x-15&&p.x<x+321&&y>p.y+20&&Math.hypot(p.x-x,p.y-y)<424);
 function press(){
  started=true;
  if(rail){
   if(!rail.locked&&rail.u>=.48){
    rail.locked=true;g.fx('score');g.burst(217,y,mint,13);g.ring?.(217,y,mint,64);g.note?.(86,.14,'triangle',.24)
   }
   return
  }
  if(!hook)buffer=(flight?.clean&&flight.star) ? .6 : .32
 }
 function release(){
  buffer=0;
  if(!hook)return;
  hook.ride=!!express();
  const clean=zone()||hook.ride,speed=clean?535:omega*r;
  flight=hook;hook.clean=clean;
  vx=clamp(Math.cos(theta)*speed,237,575);
  vy=clamp(-Math.sin(theta)*speed,-426,505);
  if(clean){
   const bCol=hook.ride?cyan:gold;
   flip=.33;bonus+=25;g.fx('score');g.burst(217,y,bCol,14);
   g.ring?.(217,y,bCol,78);g.hitstop?.(.036);g.flash?.(hook.ride?'#88ffff':'#fff2a6',.16);
   g.note?.(hook.ride?84:79,.15,'triangle',.24);
   const launchAng=Math.atan2(vy,vx);
   boostBurst={x,y,ang:launchAng,col:bCol,age:0,max:.3};
   spawnSparks(x,y,14,bCol,launchAng+Math.PI,.85,120,310)
  }
  g.burst(217,y,mint,8);hook=null
 }
 function update(dt){
  if(!started)return;
  t+=dt;populate();flip=Math.max(0,flip-dt);buffer=Math.max(0,buffer-dt);
  latch=Math.max(0,latch-dt);
  if(boostBurst){boostBurst.age+=dt;if(boostBurst.age>=boostBurst.max)boostBurst=null}
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;
   if(s.life<=0)sparks.splice(i,1)
  }
  if(!pointerHeld&&!g.down('Space')&&!g.down('ArrowUp'))buffer=0;
  while(pegs.length&&pegs[0].x<x-248)pegs.shift();
  // Briefly buffer the next grab during a clean flip so it cannot spoil the ring.
  if(!hook&&!rail&&buffer&&target()&&!(flight?.clean&&flight.star)){
   flight=null;
   hook=target();buffer=0;hook.done=true;grabs++;latch=.16;g.fx('jump');
   g.ring?.(217+hook.x-x,hook.y,cyan,52);g.note?.(74,.08,'triangle',.2);
   spawnSparks(hook.x,hook.y,11,cyan,0,a.tau,80,220);
   theta=Math.atan2(x-hook.x,y-hook.y);r=Math.hypot(x-hook.x,y-hook.y);
   omega=clamp((vx*Math.cos(theta)-vy*Math.sin(theta))/r,1.35,3.9)
  }
  if(rail){
   rail.u=Math.min(1,rail.u+dt/.88);
   const {p,u,dy}=rail,[rx,ry,ang]=track(p,u);
   x=rx;y=ry+dy*Math.max(0,1-4*u);
   if(Math.random()<dt*36)spawnSparks(x,y+12,1,rail.locked?mint:cyan,ang+Math.PI,.6,90,210)
  }else if(hook){
   // Give both release windows extra time without changing launch velocity.
   if(zone()||express())dt*=.68;
   r+=clamp(222-r,-335*dt,340*dt);
   omega+=(-1060/r*Math.sin(theta)+.62)*dt;
   omega=clamp(omega,1.33,555/r);theta+=omega*dt;
   x=hook.x+r*Math.sin(theta);y=hook.y+r*Math.cos(theta);
   if(theta>=1.13)release()
  }else{
   vy+=1140*dt;vx+=(Math.min(365,243+grabs*5)-vx)*dt*.48;
   x+=vx*dt;y+=vy*dt;
   if(y<55){y=55;vy=Math.max(0,vy)}
  }
  if(y>496){a.damage(217,489);g.flash?.('#ff5068',.28);g.over('Missed the line',grabs+' swings');return}
  for(const p of pegs)if(p.star&&x>=p.x+232){
   p.star=false;passed++;
   const endRail=rail&&p===rail.p.exit.to;
   const board=p===flight&&p.ride&&Math.abs(y-p.exit.y)<34;
   const linked=endRail&&rail.locked;
   if(endRail){
    // A missed lock deflects the rider off the ring. A held input catches the next peg.
    if(!linked){g.fx('hit');g.shake(2);g.burst(217,y,'#ff8064',15)}
    vx=linked?434:327;vy=linked?-138:-245;
    if(pointerHeld||g.down('Space')||g.down('ArrowUp'))buffer=.65;
    if(linked){
     links++;g.medal(1);if(links>=3)g.medal(2);
     flip=.33;g.shake(3);g.hitstop?.(.045);g.ring?.(217,y,mint,88);g.chord?.([67,71,76],.24,'triangle',.24)
    }
    rail=null
   }
   if(linked||board||(p===flight&&Math.abs(y-p.ry)<45)){
    if(board)enter(p);
    else if(p.clean)g.medal(0);
    rings++;chain=Math.min(5,chain+1);
    const value=45*chain+(linked?175:0),color=linked?mint:board?cyan:gold;
    const tag=linked?'LINK':board?'RAIL':p.clean?'FLIP':'RING';
    bonus+=value;g.popup(217,y-42,tag+'  +'+(value+(p.clean?25:0)),color);
    g.ring?.(217,y,color,62);g.note?.(72+chain*3,.14,'triangle',.22);
    g.fx('score');g.burst(217,y,color,13)
   }else{
    if(endRail||chain)g.popup(217,y-36,endRail?'No lock':'Streak lost','#ffdfde');
    chain=0
   }
   if(circuit&&passed===course.length){
    if(rings>=8)bonus+=300;
    g.score(Math.floor(x*.1)+bonus);
    g.over(rings===12?'Perfect circuit':rings>=8?'Circuit cleared':'Try for 8 rings',rings+' / 12 rings');return
   }
  }
  if(t-lastTrail>.018){lastTrail=t;trail.unshift({x,y,flip:flip>0});if(trail.length>18)trail.pop()}
  g.score(Math.floor(x*.1)+bonus)
 }
 function draw(){
  if(circuit)sky('#161842','#71378d','#e86685','#ffb977');
  else sky('#442b88','#e3648c','#ffb069','#3b235f');
  disc(678,214,121,'#ffc77c20');disc(678,214,106,'#ffd17438');
  disc(678,214,94,a.grad(0,120,0,308,'#fff4ae','#ffac60'));
  for(let i=0;i<6;i++)a.rect(580,217+i*15,197,2+i,'#f57e77');
  for(let i=0;i<17;i++){
   const q=acMod(i*119-x*.07-t*8,1090)-110,v=61+(i*71)%185;
   rr(c,q,v,28+(i*17)%81,2+i%4,3,'#ffe6c936')
  }
  for(let j=0;j<2;j++)for(const [u,h,w] of towers){
   const q=acMod(u-x*(.16+j*.28),2470)-80;if(q>960)continue;
   const v=540-h*(j?.68:1.27);a.rect(q,v,w,540-v,j?'#28214a':'#774573');
   a.rect(q+7,v-15,23,24,j?'#28214a':'#774573');
   for(let i=0;i<5;i++)for(let k=0;k<3;k++)if((u+i+k)%3)a.rect(q+7+k*12,v+9+18*i,7,10,j?'#ffc98591':'#ffae9970')
  }
  a.rect(0,513,960,27,'#130d36');
  for(let i=-1;i<22;i++){const u=i*50-x%50;poly('#dd3b72',u,532,u+25,497,u+50,532)}
  // Velocity wind-streak trail at high speed
  const curSpd=rail?620:hook?Math.abs(omega*r):Math.hypot(vx,vy);
  const windRatio=clamp((curSpd-330)/250,0,1);
  if(started&&windRatio>.04){
   c.save();c.globalAlpha=windRatio*.48;
   for(let i=0;i<12;i++){
    const wu=acMod(i*197-t*(760+windRatio*540),1060)-50,wv=70+(i*83)%395;
    const wlen=38+windRatio*86+(i%3)*18;
    line(flip>0?'#fff7b8':rail?cyan:'#ffffff',1.6+windRatio*1.6,wu,wv,wu+wlen,wv)
   }
   c.restore()
  }
  const current=target();
  function arc(u,v,p,radius,width,col){
   const half=p.to?.104:.15;
   c.beginPath();c.arc(u,v,radius,Math.PI/2-p.angle-half,Math.PI/2-p.angle+half);
   c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  // Draw the rail behind the rings. Its entry peg can scroll off-screen mid-ride.
  function railArt(p,live){
   const point=u=>{const [rx,ry]=track(p,u);return [217+rx-x,ry]};
   const path=[],green=[];
   for(let i=0;i<=50;i++){
    const v=point(i/50);path.push(...v);if(i>=24)green.push(...v)
   }
   c.save();c.globalAlpha=live?1:.76;
   line('#201640',16,...path);line('#2da6df',9,...path);line(cyan,3,...path);
   line('#16ba8f',13,...green);line(mint,8,...green);
   for(let i=0;i<8;i++){
    const u=(i/8+t*.28)%1;
    at(...point(u),track(p,u)[2],1,()=>line(u<.48?'#fff':'#15505d',3,-4,-5,2,0,-4,5))
   }
   const [sx,sy]=point(.48);
   at(sx,sy,track(p,.48)[2],1,()=>{
    line('#27204f',10,0,-14,0,14);line(mint,5,0,-13,0,13)
   });
   if(!live){
    const [hx,hy]=point(0);
    at(hx,hy,0,1,()=>{
     poly('#18214a',0,-36,36,0,0,36,-36,0);
     line(cyan,5,0,-32,32,0,0,32,-32,0,0,-32);
     poly(cyan,4,-20,-13,3,-2,3,-6,20,14,-5,3,-5)
    })
   }
   c.restore()
  }
  if(rail){
   railArt(rail.p,true);
   for(let j=0;j<11;j++){
    const u=acMod(j*281-t*1050,960),v=85+(j*107)%330;
    line('#f9faff66',2,u,v,u+42+j%3*18,v)
   }
   disc(217,y,34,'#74f9ff33',34,rail.locked?mint:cyan,3)
  }
  for(const p of pegs)if(p.exit&&p.star&&p.x-x<570&&(!p.done||p===hook||p.ride))railArt(p,false);
  for(const p of pegs){
   const u=217+p.x-x;if(u< -278||u>1000)continue;
   line('#20163c',5,u,-1,u,p.y);
   if(p===hook)acGlow(c,u,p.y,44,express()?cyan+'b8':zone()?gold+'b8':cyan+'78');
   disc(u,p.y,17,'#1f245a',17,p===hook?'#ffffff':p.done?'#a584ad':'#95ecff',4);
   disc(u,p.y,8,p===hook?(zone()?gold:cyan):p.done?'#634581':'#24edff');
   if(!hook&&p===current){
    disc(u,p.y,24+Math.sin(t*6)*3,null,24+Math.sin(t*6)*3,mint,2);
    c.setLineDash([7,8]);line('#b5faff99',2,u,p.y,217,y);c.setLineDash([])
   }
   if((p===hook||(!hook&&p===current))&&p.star){
    if(p.exit){
     const bright=p===hook&&express(),n=p.exit.angle;
     arc(u,p.y,p.exit,222,31,'#221a45');arc(u,p.y,p.exit,222,23,bright?'#fff':cyan);
     at(u+222*Math.sin(n),p.y+222*Math.cos(n),-n,1,()=>{
      for(const j of [-10,0,10])line('#164771',4,j-3,-6,j+3,0,j-3,6)
     })
    }
    const active=p===hook&&zone();
    arc(u,p.y,p,222,30,'#351b47b0');arc(u,p.y,p,222,23,active?mint:gold);
    arc(u,p.y,p,222,10,'#71384e');
    for(let i=-1;i<=1;i++){
     const n=p.angle+i*.09;
     at(u+222*Math.sin(n),p.y+222*Math.cos(n),-n,1,()=>line('#fffbd0',3,-3,-4,2,0,-3,4))
    }
   }
   if(p.star){
    const hx=u+232,v=p.ry;
    if(rail?.p.exit.to===p){
     const ready=rail.u>=.48;
     disc(hx,v,53,null,53,rail.locked?mint:ready?'#fff':cyan,4);
     if(!rail.locked)line('#5e2340',6,hx-34,v+34,hx+34,v-34)
    }
    disc(hx,v,43,'#41224e55',43,'#492040',9);
    disc(hx,v,43,null,43,gold,5);
    c.setLineDash([8,13]);disc(hx,v,36,null,36,'#fff6cb',2);c.setLineDash([]);
    a.star(hx,v,23,'#512349');a.star(hx,v,18+Math.sin(t*7)*2,gold)
   }
  }
  // Taut glowing grapple cable with anchor ring spark & snap vibration
  if(hook){
   const u=217+hook.x-x,cabCol=express()?cyan:zone()?gold:'#8af7ff';
   const mx=(217+u)*.5,my=(y+hook.y)*.5;
   const perpX=-(hook.y-y),perpY=(u-217),plen=Math.max(1,Math.hypot(perpX,perpY));
   const snap=latch>0?Math.sin(latch*62)*18*(latch/.16):0;
   const cx0=mx+perpX/plen*snap,cy0=my+perpY/plen*snap;
   c.save();c.lineCap='round';
   c.beginPath();c.moveTo(217,y);c.quadraticCurveTo(cx0,cy0,u,hook.y);
   c.strokeStyle=cabCol+'48';c.lineWidth=13;c.stroke();
   c.strokeStyle='#2c1846';c.lineWidth=6.5;c.stroke();
   c.strokeStyle=cabCol;c.lineWidth=3.6;c.stroke();
   c.strokeStyle='#ffffff';c.lineWidth=1.4;c.stroke();
   // Energy pulses racing up the taut cable + anchor ring spark
   for(let k=0;k<3;k++){
    const f=acMod(t*3.2+k/3,1),m=1-f;
    const px0=m*m*217+2*m*f*cx0+f*f*u,py0=m*m*y+2*m*f*cy0+f*f*hook.y;
    disc(px0,py0,3.2,'#ffffff')
   }
   disc(u,hook.y,21+2*Math.sin(t*18),null,21+2*Math.sin(t*18),cabCol,2.5);
   a.star(u,hook.y,11+(latch>0?10:2)*Math.sin(t*14),'#ffffff');
   c.restore();
   const speed=zone()||express()?535:r*omega;
   for(let i=1;i<=9;i++){
    const d=i*.04,px=217+clamp(Math.cos(theta)*speed,237,575)*d;
    const py=y+clamp(-Math.sin(theta)*speed,-426,505)*d+570*d*d;
    disc(px,py,4-i*.2,express()?cyan:zone()?'#fff693':'#fff8d1a8')
   }
  }
  // Tangential momentum boost burst cone on perfect release
  if(boostBurst){
   const bb=boostBurst,k=1-bb.age/bb.max,bx=217+bb.x-x;
   c.save();c.globalAlpha=k*.9;
   at(bx,bb.y,bb.ang,1,()=>{
    const rr0=18+(1-k)*52;
    c.beginPath();c.arc(0,0,rr0,-1.05,1.05);c.strokeStyle=bb.col;c.lineWidth=6*k;c.stroke();
    c.beginPath();c.arc(-10,0,rr0*.72,-.9,.9);c.strokeStyle='#ffffff';c.lineWidth=3*k;c.stroke();
    for(let j=-2;j<=2;j++)line(bb.col,3*k,-8,j*9,-24-(1-k)*48,j*14)
   });
   c.restore()
  }
  // Anchor & release spark particles
  for(const s of sparks){
   const k=clamp(s.life/s.max,0,1),sx=217+s.x-x;
   c.save();c.globalAlpha=k;
   line(s.col,2.4*k,sx,s.y,sx-s.vx*.03,s.y-s.vy*.03);
   disc(sx,s.y,2.4*k,'#ffffff');c.restore()
  }
  // Luminous motion trail & flip-spin trail glow
  for(let i=trail.length-1;i>=0;i--){
   const tr=trail[i],sx=217+tr.x-x,f=1-i/trail.length;
   if(tr.flip){
    disc(sx,tr.y,13*f,'#ffe77a38');
    disc(sx,tr.y,8.5*f,rail?cyan:mint)
   }else{
    disc(sx,tr.y,8-i*.4,rail?(rail.locked?mint:cyan):'#ffe7958f')
   }
  }
  // Swirling flip-spin crescent glow aura around somersaulting hero
  if(flip>0){
   const fk=flip/.33,rot=-a.tau*fk;
   acGlow(c,217,y,52,'#65ffe888');
   c.save();c.translate(217,y);c.rotate(rot);c.globalAlpha=clamp(fk*1.2,0,1);
   c.beginPath();c.arc(0,0,30,0,Math.PI*1.35);c.strokeStyle=mint;c.lineWidth=6;c.stroke();
   c.beginPath();c.arc(0,0,24,Math.PI*.3,Math.PI*1.5);c.strokeStyle=gold;c.lineWidth=3.5;c.stroke();
   c.beginPath();c.arc(0,0,34,-.2,Math.PI*.8);c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();
   c.restore()
  }
  at(217,y,rail?track(rail.p,rail.u)[2]:(hook?-theta*.41:clamp(vy*.0009,-.5,.5))-a.tau*flip/.33,1,()=>{
   line('#2a2250',7,-6,10,-16,21);line('#2a2250',7,6,10,11,21);
   rr(c,-13,-5,26,21,6,'#fe8043','#43224e',3);rr(c,-18,-24,36,27,8,gold,'#43224e',3);
   rr(c,-9,-18,26,15,5,'#31224a');disc(0,-10,3,mint);disc(10,-10,3,mint);
   rr(c,-20,-2,10,11,4,'#ffca57');rr(c,12,-3,10,11,4,'#ffca57')
  });
  a.badge(17,16,156,grabs+' SWINGS',mint);
  a.badge(740,16,203,circuit?rings+' RINGS  •  '+(12-passed)+' LEFT':rings+' RINGS   ×'+Math.max(1,chain),gold);
  if(rail){
   const on=rail.u>=.48;
   a.badge(301,437,358,rail.locked?'Locked! Hold for next hook':on?'Press now to lock!':'Press again on green',on?mint:cyan);
   rr(c,316,481,328,10,5,'#271843');
   rr(c,473,481,171,10,5,mint);
   disc(316+328*rail.u,486,9,'#fff',9,'#281655',3)
  }else if(hook?.exit){
   a.badge(244,451,472,express()?'Release now for express!':'Release on gold for star or cyan for rail',express()?cyan:'#fff');
  }else if(grabs<3)a.badge(315,451,330,hook?'Release in the gold arc':'Hold to catch the blue hook',gold);
  if(links)a.badge(187,16,130,links+' LINK'+(links===1?'':'S'),cyan)
 }
 let pointerHeld=false;
 function cancel(){pointerHeld=false;release()}
 return {
  draw,key(k){if(k==='Space'||k==='ArrowUp')press()},
  pointer(type){if(type==='down'){pointerHeld=true;press()}if(type==='up')cancel()},cancel,
  update(dt){if(hook&&!pointerHeld&&!g.down('Space')&&!g.down('ArrowUp'))release();update(dt)}
 }
}

// === a50Rail ===
function a50Rail(g){
 const a=a50(g),{c,sky,disc,line,poly,at,gold,mint,red}=a;
 let t=0,z=0,lane=0,aim=0,vy=0,h=0,speed=30,next=36,count=0,hp=3,inv=0,coins=0,press=null;
 let objects=[],tunnels=[],charge=0,surge=0,bonus=0,doubleEnd=0,buffer=0,goldText=0,goldTime=0;
 const duration=3.25,blue='#79dcff';
 let cargo=[],banked=0,pulse=0,firstGem=true;
 let railSparks=[],bank=0,hop=0,wasAir=false,streak=0,streakTimer=0,sparkTick=0;
 const scale=[72,74,76,79,81,84,86,88,91];
 function emitSparks(sx,sy,n,col,spreadX=140){
  for(let i=0;i<n;i++){
   if(railSparks.length>95)railSparks.shift();
   railSparks.push({
    x:sx+(Math.random()-.5)*10,y:sy+(Math.random()-.5)*4,
    vx:(Math.random()-.5)*spreadX+(aim-lane)*-180,
    vy:-65-Math.random()*145,life:.18+Math.random()*.22,max:.4,col
   })
  }
 }
 const valueOfLoad=()=>cargo.reduce((total,v)=>total+v,0);
 const refined=v=>Math.min(500,v*2);
 function loadGem(o){
  if(cargo.length>=5||o.taken)return;
  o.taken=true;
  cargo.push(125);pulse=.55;
  if(o.type==='block'&&firstGem){g.medal(0);firstGem=false}
  const x=px(o.lane,1);
  g.burst(x,290,blue,16);g.ring?.(x,290,blue,66);
  g.note?.(84,.18,'sine',.24);g.note?.(91,.22,'triangle',.2);g.fx('score');
  if(!surge)g.popup(x,244,'GEM LOADED',blue)
 }
 function fork(rich,x){
  const value=valueOfLoad();
  if(rich){
   cargo=cargo.map(refined);
   g.popup(x,315,value?'HOLD  '+valueOfLoad()+'  •  2× GOLD':'DOUBLE GOLD',gold);
   g.chord?.([67,71,74,79],.28,'triangle',.24)
  }else{
   if(cargo.length>=2)g.medal(1);
   if(value>=1000)g.medal(2);
   bonus+=value;banked+=value;cargo=[];
   g.popup(x,315,value?'BANK +'+value+'  •  REPAIR':'REPAIR + CHARGE',mint);
   g.chord?.([60,64,67,72],.28,'triangle',.24)
  }
  g.ring?.(x,365,rich?gold:mint,92);g.flash?.(rich?'#ffe480':'#70ffe8',.18);
  pulse=.55
 }
 function gem(x,y,s,v=125){
  at(x,y,0,s,()=>{
   const edge=v===500?gold:v===250?mint:blue;
   poly('#071642',-28,-7,-14,-25,14,-25,28,-7,0,27);
   poly(edge,-24,-7,-12,-21,12,-21,24,-7,0,22);
   poly('#2874de',-24,-7,24,-7,0,22);
   poly('#16449e',8,-7,24,-7,0,22);
   poly('#4ce2ff',-8,-7,8,-7,0,22);
   poly('#e2ffff',-24,-7,-12,-21,-8,-7,0,-21,8,-7);
   line(edge,2,-24,-7,0,22,24,-7);
   if(v>125)a.star(0,-4,10,edge)
  })
 }
 function fire(){
  if(surge)return;
  if(charge<6){g.popup(134,452,(6-charge)+' MORE GOLD',gold);return}
  charge=0;surge=duration;g.fx('jump');g.burst(px(lane,1),408,mint,20);
  g.ring?.(px(lane,1),388,mint,96);g.flash?.('#70ffe8',.22);g.chord?.([60,67,72,79],.3,'sawtooth',.22)
 }
 function build(){
  while(next<z+169){
   const slot=Math.floor(rand(-1,2)),phase=count%9;
   if(phase===4){
    const side=gameRoll()<.5?-1:1;
    objects.push({z:next,lane:0,type:'block'},{z:next,lane:side,type:'repair'},{z:next,lane:-side,type:'rich'});
    tunnels.push(next)
   }else if(phase===2||phase===6){
    for(let i=-1;i<=1;i++)objects.push({z:next,lane:i,type:'gap'});
    for(let i=-1;i<=1;i++)objects.push({z:next+i*4,lane:0,type:'coin',high:true})
   }else{
    if(count>0)objects.push({z:next,lane:slot,type:'block',gem:phase%2===1});
    else objects.push({z:next,lane:-1,type:'sample',gem:true});
    const safe=count===0?0:slot===0?(gameRoll()<.5?1:-1):gameRoll()<.5?0:-slot;
    if(count>=5&&(phase===5||phase===8||count>18&&gameRoll()<.4))objects.push({z:next,lane:-slot-safe,type:'block'});
    for(let i=0;i<3;i++)objects.push({z:next+i*4,lane:safe,type:'coin'})
   }
   next+=rand(39,47)+Math.max(0,speed-44)*.62;count++
  }
 }
 build();
 const depth=d=>Math.max(0,1-d/112)**2;
 const px=(i,u)=>480+i*(12+230*u),py=u=>88+343*u;
 function jump(){if(!h&&!vy){buffer=0;vy=504;g.fx('jump');g.note?.(62,.09,'triangle',.16);emitSparks(px(lane,1),424,8,gold,180)}else if(vy<0&&h<45)buffer=.12}
 function shiftLane(nextAim){
  const clamped=clamp(nextAim,-1,1);
  if(clamped!==aim){
   aim=clamped;hop=1;
   emitSparks(px(lane,1),424,7,surge?mint:'#ffb84d',210);
   g.note?.(55+clamped*3,.06,'triangle',.14)
  }
 }
 function key(k){
  if(k==='ArrowDown'||k==='KeyS'||k==='KeyX')fire();
  if(k==='KeyA'||k==='ArrowLeft')shiftLane(aim-1);
  if(k==='KeyD'||k==='ArrowRight')shiftLane(aim+1);
  if(k==='ArrowUp'||k==='Space'||k==='KeyW')jump()
 }
 function pointer(type,x,y){
  if(type==='down'){press={x,y};if(y>442&&x>760){jump();press=null}else if(y>442&&x<207){fire();press=null}}
  if(!press)return;
  if(y<press.y-38){jump();press=null}
  else if(y>press.y+43){fire();press=null}
  else if(type==='up'){shiftLane(press.x<347?-1:press.x>613?1:0);press=null}
 }
 function update(dt){
  pulse=Math.max(0,pulse-dt);t+=dt;speed=Math.min(60,30+t*.49);z+=speed*dt;
  hop=Math.max(0,hop-dt*4.5);
  streakTimer=Math.max(0,streakTimer-dt);if(streakTimer<=0)streak=0;
  if(surge>0&&surge<=dt)inv=Math.max(inv,.22);
  surge=Math.max(0,surge-dt);buffer=Math.max(0,buffer-dt);
  if(goldText&&(goldTime-=dt)<=0){
   g.popup(px(lane,1),318-h,'+'+goldText,gold);goldText=0
  }
  tunnels=tunnels.filter(f=>z-f<178);
  lane+=clamp(aim-lane,-dt*6,dt*6);inv=Math.max(0,inv-dt);
  bank+=((aim-lane)*.28-bank)*Math.min(1,dt*16);
  wasAir=h>2;
  vy-=1270*dt;h=Math.max(0,h+vy*dt);
  if(!h){
   if(wasAir){
    const cx=px(lane,1);
    emitSparks(cx-38,424,7,surge?mint:gold,150);emitSparks(cx+38,424,7,surge?mint:gold,150);
    g.note?.(46,.06,'triangle',.16)
   }
   vy=0;if(buffer)jump()
  }
  // Continuous rail-grind wheel sparks while grounded
  if(h<=1&&(sparkTick-=dt)<=0){
   sparkTick=surge?.022:.042;
   const cx=px(lane,1),scol=surge?mint:Math.random()<.45?'#fff3a8':'#ff9638';
   emitSparks(cx-38,424,1,scol,75);emitSparks(cx+38,424,1,scol,75)
  }
  for(let i=railSparks.length-1;i>=0;i--){
   const s=railSparks[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=460*dt;
   if(s.life<=0)railSparks.splice(i,1)
  }
  build();objects=objects.filter(o=>o.z>z-18);
  for(const o of objects){
   if(o.used||Math.abs(o.z-z)>(o.type==='gap'?3:2.4))continue;
   const magnet=surge&&o.type==='coin';
   if(!magnet&&Math.abs(lane-o.lane)>.5)continue;
   const x=px(lane,1);
   if(o.type==='repair'||o.type==='rich'){
    if(o.z>z)continue;
    for(const gate of objects)if(gate.z===o.z)gate.used=true;
    const rich=o.type==='rich';
    if(rich)doubleEnd=o.z+150;
    else {hp=Math.min(3,hp+1);charge=Math.min(6,charge+3)}
    fork(rich,x);
    g.burst(x,380,rich?gold:mint,22);g.fx('score')
   }else if(o.type==='sample'){
    if(h>=45||surge)loadGem(o)
   }else if(o.type==='coin'){
    if(!magnet&&(o.high?h<40:h>70))continue;
    const value=z<doubleEnd?50:25;
    o.used=true;coins++;bonus+=value;
    streak=Math.min(scale.length-1,streak+1);streakTimer=1.35;
    g.note?.(scale[streak],.13,'triangle',.21);
    if(!surge&&charge<6&&++charge===6){g.popup(118,450,'SURGE READY',mint);g.ring?.(111,483,mint,58)}
    goldText+=value;goldTime=.16;g.fx('score');g.burst(px(o.lane,1),o.high?305:387,gold,6)
   }else if(surge){
    if(o.type==='block'){
     if(o.gem)loadGem(o);
     o.used=true;bonus+=75;g.fx('score');g.burst(px(o.lane,1),375,mint,18);
     g.hitstop?.(.032);g.ring?.(px(o.lane,1),375,mint,76);g.note?.(76,.12,'sawtooth',.18);
     g.popup(x,301,'SMASH +75',mint)
    }
   }else if(o.gem&&h>=68&&Math.abs(o.z-z)<=1.1){
    loadGem(o)
   }else if(!inv&&(o.type==='gap'?h<4:h<68)){
    if(cargo.length){
     g.popup(x,245,'LOST '+valueOfLoad(),red);g.burst(x,357,blue,30);
     cargo=[];pulse=.55
    }
    o.used=true;inv=1.52;a.damage(px(lane,1),395);
    g.hitstop?.(.055);g.flash?.('#ff5068',.28);g.ring?.(px(lane,1),395,red,74);
    if(--hp<=0){g.score(Math.floor(z)+bonus);g.over('End of the line',coins+' nuggets • '+banked+' banked');return}
   }
  }
  g.score(Math.floor(z)+bonus)
 }
 function draw(){
  const tunnel=tunnels.reduce((v,f)=>Math.max(v,clamp(Math.min(z-f+14,f+164-z)/18,0,1)),0);
  sky('#180e34','#693080','#170c2b');
  a.stars(0,z*.28,'#f6c4ff80');
  acGlow(c,480,88,180,'#bc75fdd0');
  for(let j=0;j<14;j++)for(const k of [-1,1]){
   const u=depth(acMod(j*8-z,112)),x=480+k*(70+562*u),y=py(u);
   poly(j%2?'#452164':'#281747',x,y,x+k*(88+240*u),y+100,x+k*40,y-82-296*u);
   poly(j%2?'#65308f':'#482071',x,y,x+k*40,y-82-296*u,x+k*(30+92*u),y-18);
   line('#9251af',2,x,y,x+k*40,y-82-296*u);
   if(j%3===1){
    const b=x-k*18,d=15+110*u;
    poly('#995af1',b,y,b-k*d*.26,y-d*.62,b+k*d*.15,y-d,b+k*d*.45,y-d*.42,b+k*d*.35,y);
    poly('#ec99ff',b-k*d*.26,y-d*.62,b+k*d*.15,y-d,b,y-d*.34);
    poly('#6047c8',b+k*d*.15,y-d,b+k*d*.45,y-d*.42,b+k*d*.35,y,b,y-d*.34);
    acGlow(c,b,y-d*.75,d*.85,'#bf56ff66')
   }
  }
  if(tunnel){c.globalAlpha=tunnel*.78;a.rect(0,0,960,540,'#061a36');c.globalAlpha=1}
  for(const f of tunnels)for(let j=8;j>=0;j--){
   const d=f+18*j-z;if(d>108||d< -19)continue;
   const u=depth(d),b=48+384*u,y=py(u),top=y-66-476*u;
   const arch=[480-b,y+18,480-b,top+b*.36,480-b*.62,top,480+b*.62,top,480+b,top+b*.36,480+b,y+18];
   line('#11122e',10+46*u,...arch);line('#235781',6+32*u,...arch);
   line('#77edff',1+4*u,...arch);
   for(const k of [-1,1])disc(480+k*b,y-b*.27,2+7*u,mint)
  }
  poly('#291b3b',429,88,531,88,1020,540,-60,540);
  for(let j=0;j<32;j++){
   const u=depth(acMod(j*4-z+16,128)-16),v=py(u);
   line('#794672',2+u*10,436-u*341,v,524+u*341,v)
  }
  poly('#67ffff18',px(aim-.32,0),88,px(aim+.32,0),88,px(aim+.32,1.32),540,px(aim-.32,1.32),540);
  for(let k=-1;k<=1;k++)for(const d of [-1,1]){
   const i=k+d*.33;
   poly('#9282ba',px(i,0)-2,88,px(i,0)+2,88,px(i,1.32)+7,540,px(i,1.32)-7,540);
   line(surge||tunnel?mint:'#f1d4ff',2,px(i,0),88,px(i,1.32)-4,540)
  }
  // Glowing lane hazard telegraphs ahead of spikes & gaps
  for(const o of objects){
   const d=o.z-z;
   if(o.used||d<2||d>86)continue;
   if(o.type==='block'){
    const u0=depth(d),u1=depth(Math.max(0,d-26)),pl=.42+.35*Math.sin(t*14+o.z);
    c.save();c.globalAlpha=pl*(1-d/92);
    poly(surge?'#4cffdf45':'#ff386845',px(o.lane-.42,u0),py(u0),px(o.lane+.42,u0),py(u0),px(o.lane+.42,u1),py(u1),px(o.lane-.42,u1),py(u1));
    c.restore()
   }
  }
  for(let j=objects.length-1;j>=0;j--){
   const o=objects[j],d=o.z-z;if(d>110||o.used&&o.type!=='gap')continue;
   const u=depth(d),v=py(u),x=px(o.lane,u),s=.12+.88*u;
   if(o.gem&&!o.taken&&cargo.length<5&&d>=-3){
    const gy=v-((o.type==='sample'?116:157)+6*Math.sin(t*5))*s;
    acGlow(c,x,gy,68*s,'#39c8ffcd');
    gem(x,gy,1.48*s);
    if(o.type==='sample')line(blue,4*s,x-20*s,v-42*s,x,v-62*s,x+20*s,v-42*s)
   }
   if(o.type==='sample')continue;
   if(o.type==='repair'||o.type==='rich'){
    const rich=o.type==='rich',color=rich?gold:mint;
    at(x,v,0,s,()=>{
     poly(rich?'#9c6a3266':'#3fcfb966',-83,0,83,0,65,-67,-65,-67);
     for(const side of [-1,1]){
      line(color,7,side*83,0,side*83,-116,side*52,-154,0,-154);
      line(color,6,side*68,-14,side*45,-30,side*26,-14)
     }
     disc(0,-91,44,'#151433',44,color,6);
     if(rich)a.star(0,-91,32,gold);
     else{a.rect(-10,-118,20,54,mint);a.rect(-27,-101,54,20,mint)}
     rr(c,-88,-36,176,40,10,'#0b1535',color,3);
     const amount=rich?cargo.map(refined).reduce((sum,n)=>sum+n,0):valueOfLoad();
     txt(c,amount?(rich?'HOLD ':'BANK ')+amount:rich?'2× GOLD':'REPAIR',0,-15,25,color)
    })
   }else if(o.type==='gap'){
    const top=depth(d+3),bottom=depth(d-3);
    poly('#080720',px(o.lane-.5,top),py(top),px(o.lane+.5,top),py(top),px(o.lane+.5,bottom),py(bottom),px(o.lane-.5,bottom),py(bottom));
    line(red,2+u*5,px(o.lane-.5,top),py(top),px(o.lane+.5,top),py(top));
    line('#ff9e52',1.5+u*3,px(o.lane-.5,bottom),py(bottom),px(o.lane+.5,bottom),py(bottom));
    if(o.lane===0&&d>4&&d<76){
     const bob=Math.sin(t*12)*6*s;
     acGlow(c,x,v-26*s,46*s,'#ff784588');
     line(gold,4*s,x-18*s,v-18*s+bob,x,v-34*s+bob,x+18*s,v-18*s+bob);
     txt(c,'JUMP',x,v+2*s,12+15*u,'#ffd294')
    }
   }else if(o.type==='coin'){
    const cy=v-(o.high?122:42)*s;
    acGlow(c,x,cy,42*s,'#ffa632b0');
    disc(x,cy,20*s,'#e38922',20*s,'#ffdf70',4*s);a.star(x,cy,13*s,'#fff9ae');
    if(surge&&d<9)line('#ffefad94',2,x,cy,px(lane,1),379-h)
   }else{
    at(x,v,0,s,()=>{
     acGlow(c,0,-48,74,surge?'#5cffe070':'#ff337770');
     for(let k=-1;k<=1;k++){
      const l=k*42,hh=k?67:107;poly('#d12880',l-28,0,l-28,-hh*.57,l,-hh,l+28,-hh*.57,l+28,0);
      poly('#ff76bd',l-28,-hh*.57,l,-hh,l+28,-hh*.57,l-8,-hh*.45);poly('#912364',l-8,-hh*.45,l+28,-hh*.57,l+28,0,l,0);
      line('#ffc9e2',3,l-28,-hh*.57,l,-hh,l+28,-hh*.57)
     }
     if(d>6&&d<72&&!o.gem){
      const wy=-132-8*Math.sin(t*13);
      poly(surge?mint:red,0,wy-16,14,wy,0,wy+16,-14,wy);
      txt(c,surge?'⚡':'!',0,wy+1,18,'#100a24')
     }
    })
   }
  }
  const x=px(lane,1),hopY=Math.sin(hop*Math.PI)*11;
  disc(x+bank*24,435,89,'#100d23ae',16);
  // Flying rail-grind wheel sparks
  for(const sp of railSparks){
   const k=clamp(sp.life/sp.max,0,1);
   c.save();c.globalAlpha=k;
   line(sp.col,2.6*k,sp.x,sp.y,sp.x-sp.vx*.032,sp.y-sp.vy*.032);
   disc(sp.x,sp.y,2.2*k,'#ffffff');c.restore()
  }
  if(surge){
   acGlow(c,x,365-h,152,'#31ffddaa');
   for(let k=-3;k<=3;k++)line(mint,4,x+k*17,405-h,x+k*24,493-h+Math.sin(t*16+k)*20)
  }
  at(x,430-h-hopY-(surge?16:0),bank,1,()=>{
   if(surge)disc(0,-45,93,'#5cffe026',82,mint,4);
   for(let i=0;i<charge;i++){
    const l=(i%3-1)*34+(i>2?7:-6),y=-89-Math.floor(i/3)*16;
    poly('#f59f27',l-15,y,l-18,y-10,l,y-26,l+15,y-16,l+12,y);
    poly('#fff292',l-18,y-10,l,y-26,l+15,y-16,l,y-10)
   }
   for(let i=0;i<cargo.length;i++)gem((i-(cargo.length-1)/2)*25,-99-(i%2)*7,.63,cargo[i]);
   if(inv)disc(0,-39,89,'#ffd0ff26',77,mint,3);
   for(let k of [-1,1]){
    disc(k*39,-9,17,'#15223c',17,'#a8b3cf',5);
    const spAng=z*.55*k;
    line('#e0eaff',2,k*39-Math.cos(spAng)*9,-9-Math.sin(spAng)*9,k*39+Math.cos(spAng)*9,-9+Math.sin(spAng)*9)
   }
   poly('#a25b3f',-68,-84,68,-84,54,-18,-54,-18);
   for(let k=0;k<3;k++)rr(c,-64+k*3,-81+19*k,128-k*6,14,3,k%2?'#d78b52':'#e8a266');
   for(let k of [-1,1])rr(c,k*46-6,-83,12,64,3,'#3d375b');
   rr(c,-72,-91,144,13,4,'#af9bd0');disc(0,-53,17,'#4f4264',17,'#d4cddf',3);a.star(0,-53,11,gold)
  });
  // Speed-line tunnel framing & rush streaks
  const speedFx=clamp((speed-32)/28,0,1)*0.45+(tunnel*.55)+(surge>0?.65:0);
  if(speedFx>.08){
   c.save();c.globalAlpha=clamp(speedFx*.52,0,.62);
   const sCol=surge>0?mint:tunnel>.2?'#79ecff':'#f2d8ff';
   for(let i=0;i<18;i++){
    const ang=i/18*a.tau+Math.sin(i*3.7)*.14;
    const f=acMod(t*(2.4+speedFx*2.2)+i*.27,1);
    const r0=210+f*280,r1=r0+75+speedFx*110;
    line(sCol,1.4+f*2.4,480+Math.cos(ang)*r0,190+Math.sin(ang)*r0*.68,480+Math.cos(ang)*r1,190+Math.sin(ang)*r1*.68)
   }
   c.restore()
  }
  a.badge(20,16,172,coins+'  NUGGETS',gold);a.lives(hp);a.badge(760,453,172,'JUMP  ↑');
  rr(c,339,12,282,50,15,'#07152ef5',pulse?'#fff':blue,pulse?3:1.5);
  for(let i=0;i<5;i++){
   const x=363+i*32;
   if(cargo[i])gem(x,37,.64+(pulse&&i===cargo.length-1?.2:0),cargo[i]);
   else line('#537dad',2,x-12,34,x-6,27,x+6,27,x+12,34,x,49,x-12,34)
  }
  txt(c,cargo.length?'◆ '+valueOfLoad():'CARGO',557,38,21,blue);
  const ahead=objects.find(o=>!o.used&&o.z>z&&o.z-z<speed*1.38&&(o.gem||o.type==='gap'||o.type==='repair'));
  let tip='';
  if(ahead?.type==='repair')tip=cargo.length?'Green banks  •  Star doubles':'Repair or double gold';
  else if(ahead?.type==='gap'&&!surge)tip='Jump the broken track';
  else if(ahead?.gem&&cargo.length<5&&!surge)tip='Jump for blue gems';
  else if(cargo.length===5)tip='Full load  •  Bank at green';
  else if(cargo.length&&z<212)tip='A crash spills your cargo';
  if(tip){
   rr(c,282,467,396,44,14,'#081125ec','#90b0d960');
   txt(c,tip,480,490,22,ahead?.type==='gap'?gold:'white')
  }
  if(doubleEnd>z)a.badge(200,16,133,'2× GOLD',gold);
  const glow=surge||charge===6;
  rr(c,23,451,177,64,14,'#070e22eb',glow?mint:'#696181',2);
  txt(c,surge?'SURGE  '+surge.toFixed(1):charge===6?'SURGE  ↓':'SURGE  '+charge+'/6',111,473,20,glow?mint:'#ddd8fa');
  for(let i=0;i<6;i++)rr(c,37+25*i,492,22,10,3,i<(surge?surge/duration*6:charge)?glow?mint:gold:'#433d60');
 }
 return {draw,update,pointer,key,cancel(){press=null}}
}

// === a50Rescue ===
function a50Rescue(g){
 const a=a50(g),{c,sky,line,disc,at,poly,gold,mint,red}=a;
 let x=125,y=294,vx=0,vy=0,t=0,tank=1,direction=1,level=1,lost=0,saved=0,remaining=4,timer=0,drip=0,fill=false;
 const trees=Array.from({length:8},(_,i)=>({x:292+i*83,h:rand(72,111),fire:0,burnt:false}));let drops=[];
 let landing=trees[4],phase='sos',progress=0,evacuated=0,rescues=1,spray=0;
 let embers=[],pod=null,charge=1,ripples=[];
 let curtain=[],steam=[],smoke=[],lakeMist=[],refillTick=0,smokeTick=0;
 const radius=143;
 const blue='#83edff',orange='#ffdd6a';
 function spawnSteam(sx,sy,n=4){
  for(let i=0;i<n;i++){
   if(steam.length>65)steam.shift();
   steam.push({x:sx+(Math.random()-.5)*28,y:sy+(Math.random()-.5)*12,vx:(Math.random()-.5)*26+10,vy:-38-Math.random()*42,r:6+Math.random()*7,life:.55+Math.random()*.4,max:.95})
  }
 }
 function target(){return phase==='home'?116:landing.x}
 function near(){return Math.abs(x-target())<(phase==='home'?89:42)}
 function winch(dt){
  if(!phase)return;
  progress=clamp(progress+dt*(near()?(phase==='home'?2.6:1.55):-2),0,1);
  if(progress<1)return;
  progress=0;
  if(phase==='sos'){
   phase='home';g.fx('jump');g.burst(x,y+18,orange,12);g.ring?.(x,y+18,orange,58);g.note?.(76,.14,'triangle',.22);
   g.popup(x,y-42,'ABOARD',orange)
  }else if(phase==='home'){
   evacuated++;rescues--;a.award(130,340,300,mint);g.ring?.(116,412,mint,72);g.chord?.([67,71,74,79],.28,'triangle',.24);
   if(lost){lost--;g.popup(800,96,'+1 LIFE',mint)}
   phase=level>1?'pump':'';
  }else{
   phase=rescues?'sos':'';
   a.award(landing.x,300,150,blue);spray=2.2;g.ring?.(landing.x,350,blue,96);
   for(const b of trees)if(b.fire)soak(b,.55)
  }
 }
 function soak(b,n){
  b.fire=Math.max(0,b.fire-n);
  spawnSteam(b.x,402-b.h*.75,b.fire?2:9);
  if(!b.fire){
   saved++;a.award(b.x,372-b.h,125);g.fx('clear');
   g.ring?.(b.x,380-b.h*.7,mint,68);g.chord?.([72,76,79],.22,'triangle',.22)
  }
 }
 // The pod inherits part of the aircraft's speed. Its reticle uses
 // the same flight equation, so releasing from altitude gives more lead.
 function trajectory(){
  const start=y+47, time=(Math.sqrt(180*180+1400*(358-start))-180)/700;
  return {x,y:start,time,age:0,end:clamp(x+vx*.55*time,62,914)}
 }
 function launch(){
  if(charge<1||pod||x<226)return;
  pod=trajectory();charge=0;g.fx('jump');g.note?.(64,.1,'triangle',.18)
 }
 function burstPod(){
  const u=pod.end;
  pod=null;let hits=0;
  for(const b of trees){
   if(b===landing||b.burnt||Math.abs(u-b.x)>radius)continue;
   b.foam=6;
   if(b.fire){hits++;soak(b,1)}
  }
  if(hits)g.medal(0);
  if(hits>=3)g.medal(2);
  ripples.push({x:u,age:0});
  g.burst(u,351,blue,25);g.ring?.(u,351,blue,radius);g.hitstop?.(.045);g.flash?.('#80e8ff',.2);
  g.popup(u,265,hits>1?hits+' FIRES OUT':'FOAM SHIELD',blue);
  g.fx('clear')
 }
 function tickFoam(dt){
  if(pod&&(pod.age+=dt)>=pod.time)burstPod();
  ripples=ripples.filter(q=>(q.age+=dt)<.65);
  for(const b of trees)b.foam=Math.max(0,(b.foam||0)-dt);
  if(fill&&charge<1&&!pod){
   charge=Math.min(1,charge+dt*1.3);
   if(charge===1){g.fx('clear');g.ring?.(x,y+64,blue,68);g.popup(118,304,'FOAM READY',blue)}
  }
 }
 function available(b){
  return b&&b!==landing&&!b.burnt&&!b.fire&&!b.foam&&!embers.some(e=>e.to===b)
 }
 function spread(b){
  b.sent=true;
  const i=trees.indexOf(b);
  for(const to of [trees[i-1],trees[i+1]])if(available(to)){
   embers.push({from:b,to,f:0,duration:Math.max(1.8,3.25-level*.15)});
   g.burst(b.x,300,orange,5)
  }
 }
 function arc(e,f){
  return [e.from.x+(e.to.x-e.from.x)*f,305-136*4*f*(1-f)]
 }
 function drift(dt){
  embers=embers.filter(e=>{
   e.f+=dt/e.duration;
   const [u,v]=arc(e,e.f);
   if(Math.hypot(x-u,y-v)<54){
    g.medal(1);g.popup(u,v-38,'INTERCEPT',mint);a.award(u,v,100,mint);
    g.ring?.(u,v,mint,58);g.note?.(81,.14,'triangle',.22);
    return false
   }
   if(e.f<1)return true;
   const b=e.to;
   if(b.foam){g.burst(b.x,310,blue,14);g.popup(b.x,296,'BLOCKED',blue)}
   else{b.fire=.2;b.sent=true;g.burst(b.x,310,orange,10)}
   return false
  })
 }
 function light(){
  const list=trees.filter(available);
  if(!list.length){timer=.3;return}
  const b=t===0?trees[2]:list[Math.floor(rand(0,list.length))];
  b.fire=.21;b.sent=false;remaining--;timer=Math.max(1.7,4.7-level*.28)
 }
 light();
 function update(dt){
  t+=dt;timer-=dt;drip-=dt;
  spray=Math.max(0,spray-dt);
  const [dx,dy]=a.held?[clamp((a.held.x-x)/65,-1,1),clamp((a.held.y-y)/65,-1,1)]:a.steer(x,y,50);
  vx+=(dx*334-vx)*dt*9;vy+=(dy*234-vy)*dt*9;
  if(Math.abs(vx)>24)direction=Math.sign(vx);
  x=clamp(x+vx*dt,62,914);y=clamp(y+vy*dt,104,403);
  y=Math.min(y,x>246?240:x>169?240+(246-x)*2.12:403);
  fill=x<218&&y>=372;
  if(fill){
   if(tank<1&&tank+dt*.91>=1){g.fx('clear');g.ring?.(x,y+64,blue,70);g.chord?.([72,76,79],.2,'sine',.2)}
   if(tank<1&&(refillTick-=dt)<=0){refillTick=.16;g.note?.(64+Math.floor(tank*12),.07,'sine',.13)}
   tank=Math.min(1,tank+dt*.91);
   if(lakeMist.length<35)lakeMist.push({x:x+(Math.random()-.5)*30,y:434,vx:(Math.random()-.5)*58,vy:-45-Math.random()*55,r:2.5+Math.random()*3.5,life:.38,max:.38})
  }
  // Rising volumetric smoke plumes from active fires
  if((smokeTick-=dt)<=0){
   smokeTick=.085;
   for(const b of trees)if(b.fire&&smoke.length<70){
    smoke.push({
     x:b.x+(Math.random()-.5)*22,y:388-b.h*.65,
     vx:14+Math.random()*22,vy:-34-b.fire*34-Math.random()*18,
     r:8+b.fire*9,life:1.15+Math.random()*.75,max:1.9,hot:b.fire>.65
    })
   }
  }
  for(let i=curtain.length-1;i>=0;i--){
   const p=curtain[i];p.vy+=740*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
   if(p.life<=0||p.y>424)curtain.splice(i,1)
  }
  for(let i=steam.length-1;i>=0;i--){
   const s=steam[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*14;
   if(s.life<=0)steam.splice(i,1)
  }
  for(let i=smoke.length-1;i>=0;i--){
   const s=smoke[i];s.life-=dt;s.x+=(s.vx+Math.sin(t*2.4+i)*12)*dt;s.y+=s.vy*dt;s.r+=dt*12;
   if(s.life<=0)smoke.splice(i,1)
  }
  for(let i=lakeMist.length-1;i>=0;i--){
   const m=lakeMist[i];m.life-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=190*dt;
   if(m.life<=0)lakeMist.splice(i,1)
  }
  winch(dt);tickFoam(dt);drift(dt);
  if(remaining&&timer<=0)light();
  if(remaining&&!trees.some(b=>b.fire))timer=Math.min(timer,1.4);
  if(!phase&&!remaining&&!embers.length&&trees.every(b=>!b.fire)){
   level++;remaining=3+level;timer=1.5;g.fx('clear');g.flash?.('#b4ffe8',.22);
   g.chord?.([60,64,67,72],.32,'triangle',.26);g.popup(480,118,'VALLEY  '+level,gold);
   for(const b of trees){b.burnt=false;b.foam=0}
   charge=1;pod=null;progress=0;
   landing=trees[Math.floor(rand(2,8))];phase='sos';rescues=level>=4?2:1;
   tank=1;spray=0;drops=[];curtain=[]
  }
  for(const b of trees){
   if(!b.fire)continue;
   if(!spray)b.fire+=dt*Math.min(.12,.053+level*.006);
   if(b.fire>=1){
    b.fire=0;b.burnt=true;lost++;a.damage(b.x,372);g.flash?.('#ff5a38',.26);g.ring?.(b.x,372,red,72);
    if(lost>=3){g.over('Forest lost',evacuated+' evacuated · '+saved+' fires extinguished');return}
   }else{
    if(!b.sent&&b.fire>=.425)spread(b);
    if(Math.abs(x-b.x)>=38||!tank||drip>0||(pod&&Math.abs(pod.end-b.x)<=radius))continue;
    drip=.061;tank=Math.max(0,tank-.036);
    drops.push({x:x+rand(-6,6),y:y+79,v:315});
    // Realistic water-drop curtain spray fan
    for(let k=0;k<5;k++){
     if(curtain.length>95)curtain.shift();
     curtain.push({
      x:x+(k-2)*5+(Math.random()-.5)*6,y:y+75,
      vx:vx*.16+(k-2)*16+(Math.random()-.5)*18,vy:250+Math.random()*95,
      len:8+Math.random()*9,life:.75
     })
    }
   }
  }
  for(const d of drops){
   d.v+=dt*780;d.y+=dt*d.v;
   const b=trees.find(b=>b.fire&&Math.abs(b.x-d.x)<45&&d.y>=408-b.h);
   if(b){
    soak(b,.086);d.y=580;g.burst(d.x,408-b.h,mint,3);
    g.note?.(76+Math.floor(Math.random()*5),.045,'sine',.09)
   }
  }
  drops=drops.filter(d=>d.y<425)
 }
 function pine(u,v,h,f){
  a.rect(u-4,v-h*.28,8,h*.28,'#5e4337');
  for(let j=0;j<3;j++){let s=h*(.38-j*.069),b=v-h*(.15+j*.2);poly(f,u-s,b,u,b-h*.45,u+s,b)}
 }
 function pad(u,active,label,col){
  disc(u,418,39,'#10283c',10,col,3);
  line('#f7ffff',4,u-10,412,u-10,424);line('#f7ffff',4,u+10,412,u+10,424);line('#f7ffff',3,u-10,418,u+10,418);
  for(const side of [-1,1]){
   const p=u+side*35;
   line('#142c3b',4,p,415,p,397);
   if(active)acGlow(c,p,397,24,col+'aa');
   disc(p,397,4,active?col:'#a1b5ca')
  }
  if(!active)return;
  const y0=321+4*Math.sin(t*5);
  rr(c,u-39,y0-17,78,33,10,'#0c1d32',col,2);
  txt(c,label,u,y0,19,col);
  poly(col,u-9,y0+19,u+9,y0+19,u,y0+28);
  if(progress>0){
   rr(c,u-40,437,80,10,5,'#0c1d32');
   rr(c,u-39,438,78*progress,8,4,col)
  }
 }
 function person(u,v){
  line('#152942',6,u-6,v,u,v-14,u+6,v);
  line('#ffe0b5',5,u-12,v-30+5*Math.sin(t*12),u-6,v-18,u+6,v-18,u+12,v-28);
  rr(c,u-8,v-23,16,16,4,'#ff883c','#172547',2);
  a.rect(u-6,v-18,12,4,orange);
  disc(u,v-29,8,'#ffdfad',8,'#172547',2);
  line(orange,5,u-9,v-33,u+9,v-33)
 }
 function crate(u,v){
  rr(c,u-14,v-12,28,24,3,'#2473bb',blue,2);
  line('#f6fdff',4,u-8,v,u+8,v);line('#f6fdff',4,u,v-8,u,v+8)
 }
 function drawFoam(){
  if(pod||(charge===1&&x>225)){
   const p=pod||trajectory(),start=p.age/p.time;
   const u=p.end,l=Math.max(245,u-radius),r=Math.min(949,u+radius);
   if(r>l){
    rr(c,l,457,r-l,8,4,'#143250',blue,2);
    for(const b of trees)if(b!==landing&&!b.burnt&&Math.abs(u-b.x)<=radius){
     poly(blue,b.x-9,466,b.x,455,b.x+9,466)
    }
   }
   for(let j=0;j<9;j++){
    const f=start+(1-start)*j/9,dt=f*p.time;
    disc(p.x+(u-p.x)*f,p.y+180*dt+350*dt*dt,2.8,blue)
   }
   if(pod){
    const w=p.x+(u-p.x)*start,h=p.y+180*p.age+350*p.age*p.age;
    acGlow(c,w,h,36,'#34e7ffdc');disc(w,h,13,'#159ae8',14,'white',2);
    line('white',4,w-7,h,w+7,h)
   }
  }
  for(const q of ripples){
   c.save();c.globalAlpha=1-q.age/.65;
   for(let i=-14;i<=14;i++){
    const f=i/14;
    disc(q.x+f*radius*Math.min(1,q.age*5),358-Math.sin(q.age*4)*(28+38*Math.cos(i*7)),15,blue,18,'white',2)
   }
   c.restore()
  }
 }
 function drawEmbers(){
  for(const e of embers){
   const [u,v]=arc(e,e.f);
   for(let i=0;i<20;i++){
    const f=i/20;
    if(f>e.f){const [p,q]=arc(e,f);disc(p,q,2.4,'#ffebab')}
   }
   for(let j=7;j>0;j--){
    const [p,q]=arc(e,Math.max(0,e.f-j*.017));
    disc(p,q,11-j,'#ff6328ce')
   }
   acGlow(c,u,v,41,'#ff5612f5');disc(u,v,13,'#ff521a',13,'#56203a',2);
   poly('#fff8ad',u-7,v+4,u+2,v-10,u+7,v+4,u,v+9);
   const w=e.to.x;
   rr(c,w-31,438,62,16,8,'#602031',red,2);
   rr(c,w-29,441,58*e.f,10,5,orange);
   poly(red,w-11,304,w+11,304,w,316)
  }
 }
 function draw(){
  const dusk=level%2===0;
  if(dusk)sky('#352957','#ea7f72','#ffbd63');else sky('#3267ae','#ffbd93','#ffad78');
  acGlow(c,766,125,127,'#ffdf9a9c');disc(766,125,57,'#ffebae');
  for(let i=0;i<6;i++){
   const p=acMod(i*379+t*9,1110)-75,v=89+i*17;
   disc(p,v,60,'#ffe7e03d',7);disc(p+11,v-6,22,'#ffe7e02e',12)
  }
  for(let i=0;i<9;i++){
   const u=141*i-58,v=84+Math.cos(i*8)*34;
   poly(dusk?(i%2?'#774e74':'#62466b'):(i%2?'#907e9d':'#756f98'),u-200,350,u,v,u+239,350);
   poly('#ebd4d4',u-38,v+50,u,v,u+60,v+64,u+15,v+42,u-6,v+58)
  }
  for(let i=0;i<22;i++)pine(i*47,393,92+Math.sin(i*47)*37,'#39665b');
  a.rect(0,353,960,187,'#224d4c');a.rect(0,418,960,122,a.grad(0,418,0,540,'#754939','#342b34'));
  for(let i=0;i<85;i++)disc(225+i*139%735,433+i*13%110,2+i%6,'#efa96b26',2);
  a.rect(0,418,960,14,'#749c4e');
  a.rect(0,431,223,109,'#2a9acc');disc(105,460,140,'#2a9acc',42);
  for(let i=0;i<27;i++){
   const p=acMod(i*57+t*23,212);line('#96eaf7',2,p,434+i*4,p+18,434+i*4)
  }
  // Glowing lake-refill rings (pulsing hydro-intake ripples!)
  const needFill=tank<.98||charge<1;
  if(needFill||fill){
   const lx=fill?clamp(x,52,188):112,ly=446;
   acGlow(c,lx,ly,fill?92:68,fill?'#62fff490':'#65e6ff48');
   for(let k=0;k<3;k++){
    const f=acMod(t*(fill?1.5:.65)+k/3,1);
    const rx=18+f*(fill?76:58),ry=6+f*(fill?22:16);
    c.save();c.globalAlpha=(1-f)*(fill?.95:.55);
    disc(lx,ly,rx,null,ry,fill?'#e0ffff':blue,fill?3:2);
    c.restore()
   }
  }
  for(const m of lakeMist){
   const k=clamp(m.life/m.max,0,1);
   c.save();c.globalAlpha=k*.85;disc(m.x,m.y,m.r,'#d8ffff');c.restore()
  }
  // Rising volumetric smoke plumes behind canopies & flames
  for(const s of smoke){
   const k=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=k*.42;
   disc(s.x,s.y,s.r,s.hot&&k>.72?'#57333e':'#2c2238',s.r*.88);
   disc(s.x-s.r*.22,s.y-s.r*.2,s.r*.52,'#624d6655');
   c.restore()
  }
  for(const b of trees){
   if(b===landing)continue;
   if(b.burnt){line('#312337',14,b.x,414,b.x,362);line('#312337',6,b.x,391,b.x-16,373);continue}
   pine(b.x,421,b.h,'#0e473c');pine(b.x,416,b.h,'#1a8156');
   if(b.foam){
    c.save();c.globalAlpha=Math.min(1,b.foam);
    for(let j=0;j<3;j++){
     const v=416-b.h*(.4+j*.2),w=26-j*6;
     line(blue,8,b.x-w,v+9,b.x,v,b.x+w,v+9);
     line('white',4,b.x-w,v+6,b.x,v-3,b.x+w,v+6)
    }
    rr(c,b.x-31,441,62,10,5,'#133651');
    rr(c,b.x-31,441,62*b.foam/6,10,5,blue);
    c.restore()
   }
   if(!b.fire)continue;
   const u=b.x,v=394-b.h*.5;
   acGlow(c,u,v,84+b.fire*24,'#ff6618cc');
   // Roaring animated 3-layer multi-tongue flames
   for(let j=-1;j<=1;j++){
    const sway=Math.sin(t*13+j*3.1+u*.1)*9,h=28+b.fire*68+Math.sin(j*19+t*15)*9,w=u+j*15;
    poly('#d9281e',w-22,v+4,w+sway*.7,v-h*1.12,w+20,v+4);
    poly('#ff6d1f',w-16,v+2,w+sway*.45,v-h*.86,w+15,v+2);
    poly('#ffe66d',w-10,v+2,w+sway*.2,v-h*.56,w+9,v+2);
    disc(w,v+1,13,'#ff7a28',11);disc(w,v+1,7,'#fff9b8',7)
   }
   // Rising crackling fire sparks
   for(let j=0;j<3;j++){
    const f=acMod(t*1.4+j/3+u*.01,1);
    disc(u+Math.sin(t*9+j*4)*14,v-10-f*74,2.2*(1-f),'#fff39c')
   }
   rr(c,u-34,441,68,10,5,'#402728');
   rr(c,u-34,441,68*b.fire,10,5,b.fire>.72?red:gold)
  }
  // Extinguishing white-cyan steam clouds
  for(const s of steam){
   const k=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=k*.65;
   disc(s.x,s.y,s.r,'#e6ffff',s.r*.85);c.restore()
  }
  drawFoam();drawEmbers();
  if(spray)for(let i=0;i<62;i++){
   const p=252+i*157%692,v=240+acMod(109*i+t*320,185);
   line(blue,3,p,v,p-4,v+14)
  }
  pad(116,phase==='home','BASE',mint);
  pad(landing.x,phase==='sos'||phase==='pump',phase==='pump'?'DROP':'SOS',phase==='pump'?blue:orange);
  if(phase==='sos'){
   const top=Math.min(388,y+56),v=409-(409-top)*progress;
   if(near())line('#e6fbff',3,x,y+20,landing.x,v-26);
   person(landing.x,v)
  }else if(phase==='pump'){
   const v=y+45+progress*(395-y-45);
   line('#172547',3,x,y+19,x,v);crate(x,v)
  }
  if(x>220&&(!phase||!near()))line('#e8ffff72',2,x,y+84,x,417);
  // Water-drop curtain spray particles & core droplets
  for(const p of curtain){
   line('#6ee8ffbb',2.6,p.x,p.y,p.x-p.vx*.024,p.y-p.len);
   disc(p.x,p.y,2,'#ffffffcc')
  }
  for(const d of drops)disc(d.x,d.y,5,'#89eaff',13);
  if(phase!=='pump'){
   line('#283444',3,x-11,y+16,x,y+66,x+11,y+16);
   rr(c,x-13,y+59,26,17,4,'#172942','#f5f7ff',2);a.rect(x-10,y+73-11*tank,20,11*tank,'#4edfff')
  }
  // Subtle helicopter rotor downwash air shimmer
  c.save();c.globalAlpha=.2;
  for(let j=0;j<3;j++){
   const f=acMod(t*2.4+j/3,1);
   disc(x,y+24+f*46,24+f*28,null,4+f*5,'#ffffff',1.6)
  }
  c.restore();
  at(x,y,vx*.00038,1,()=>{
   c.scale(direction,1);
   line('#32394a',4,-16,9,-16,26,33,26,39,22);line('#32394a',4,16,10,16,25);
   poly('#d9403d',-79,-22,-70,-22,-59,-7,-14,-1,-16,11,-67,1);
   line('#232b3d',6,0,-16,0,-29);
   // Spinning main helicopter rotor blur disc + strobing blade flashes
   disc(0,-30,74,'#e4f4ff28',5.5,'#c8e2ff55',1.5);
   disc(0,-30,72,'#15172c58',3.4);
   const b1=72*Math.cos(t*42),b2=72*Math.cos(t*42+1.57);
   line('#1c2233',4.2,-b1,-30,b1,-30);
   line('#ffffff96',2,-b2,-30,b2,-30);
   disc(0,-30,5,'#232b3d',3);
   // Spinning tail rotor blur disc
   disc(-75,-12,12,'#e0f4ff38',12,'#23354a66',1.5);
   const tr1=11*Math.sin(t*48),tr2=11*Math.cos(t*48);
   line('#23354a',2.6,-75-tr2,-12+tr1,-75+tr2,-12-tr1);
   line('#ffffff88',1.6,-75-tr1,-12-tr2,-75+tr1,-12+tr2);
   disc(3,0,40,'#ef423e',22);disc(19,-6,22,'#273a56',14);
   poly('#65d7f7',13,-18,25,-17,34,-11,14,-5);
   line('#ffffffaa',2,17,-15,27,-14);
   if(phase==='home'){disc(8,-8,6,'#ffdfa7');line(orange,4,2,-10,14,-10)}
   // Blinking rescue beacon on tail & belly
   if(Math.floor(t*6)%2===0)disc(-74,-21,3,'#ffef8a');
   line('#fff5d9',5,-24,0,-6,0);line('#fff5d9',5,-15,-9,-15,9)
  });
  const left=remaining+embers.length+trees.filter(b=>b.fire).length;
  a.badge(14,16,147,'VALLEY  '+level);
  a.badge(170,16,158,'FIRES LEFT  '+left,orange);
  a.badge(337,16,183,'EVACUATED  '+evacuated,mint);
  a.badge(529,16,177,'WATER  '+Math.ceil(tank*100)+'%',tank<.18?red:blue);
  rr(c,843,16,100,39,14,'#070e22db');a.lives(3-lost);
  a.badge(18,480,189,fill?(tank===1&&charge===1?'TANK FULL':'REFILLING'):'↓  DIP TO FILL',mint);
  const message=phase==='home'?'Return to the lake pad':phase==='pump'?'Deliver pump to DROP':phase?'Hover at SOS to lift survivor':'Hover over fires to douse them';
  const col=phase==='home'?mint:phase==='pump'?blue:orange;
  rr(c,235,473,487,53,15,'#10172ae8','#fbebdc36');
  txt(c,phase?(near()?'HOLD':x<target()?'→':'←'):'✦',276,500,phase&&near()?18:32,col);
  const warning=embers.length&&!(phase&&near());
  txt(c,warning?'Fly into embers to stop spread':message,319,498,21,warning?orange:'#fffcf6','left');
  if(phase&&progress)rr(c,318,515,370*progress,6,3,col);
  rr(c,733,472,212,57,15,'#092239',charge===1?blue:'#647483',2);
  if(charge)rr(c,742,519,194*charge,5,2,blue);
  txt(c,charge===1?'FOAM  ·  SPACE':pod?'DROPPING':'DIP TO RELOAD',839,499,20,charge===1?blue:orange)
 }
 function pointer(type,u,v){
  if(type==='down'&&u>=728&&v>=468){launch();return}
  a.pointer(type,u,v)
 }
 return {draw,update,pointer,key(k){if(k==='Space')launch()}}
}

// === a50Ronin ===
function a50Ronin(g){
 const a=a50(g),{c,sky,disc,line,poly,at,gold,mint,red}=a;
 const actions=[['↑  HIGH',-1],['↓  LOW',1],['STRIKE',2]];
 const names={'-1':'↑  HIGH',1:'↓  LOW',2:'THRUST'};
 let stage=1,hp=5,enemy=4,t=0,phase='prepare',left=1.35,span=left,slash=0,flash=0,combo=0;
 let seq=[],index=0,move=0,guard=0,perfect=false,focus=0,exchange=0,feedback='',last=0;
 let cuts=[],step=0,trails=[],recoil=0;
 const flare='#ffa0da';
 const canMend=()=>hp<5&&focus>=2;
 function arc(k,color){
  trails.push({k,color,age:0});
  recoil=.22;
  g.burst(623,k===1?292:k===-1?219:250,color,12)
 }
 function hit(flurry){
  const moon=focus===3;
  const damage=1+Number(moon)+Number(flurry);
  if(moon)focus=0;
  slash=.29;guard=0;enemy=Math.max(0,enemy-damage);combo++;
  arc(2,moon?gold:flurry?flare:mint);
  a.award(697,199,damage*(80+20*Math.min(combo,7)));g.shake(damage>1?7:3.5);g.fx('hit');
  g.hitstop?.(damage>1?.065:.03);g.ring?.(612,248,moon?gold:flurry?flare:mint,damage>1?95:58);
  if(damage>1){g.flash?.(moon?gold:flare,.28);g.chord?.([57,64,69,76],.28,'sawtooth',.24)}
  else g.note?.(64+Math.min(10,combo),.12,'triangle',.24);
  feedback=flurry?'FLURRY  ×'+damage:moon?'MOON CUT  ×2':'HIT';
  if(flurry)g.medal(0);
  if(enemy<=0){
   if(flurry&&stage%3===0)g.medal(2);
   g.flash?.('#fff4d6',.34);g.ring?.(638,260,gold,135);g.chord?.([60,64,67,72],.4,'triangle',.3);
   enter('round',1.32);g.fx('clear');a.award(792,130,stage*200)
  }else enter('reset',.64)
 }
 function startFlurry(){
  // Read the whole pattern in advance. The closing blow always uses Strike.
  cuts=[];
  const n=stage%3===0?3:2;
  for(let i=0;i<n;i++)cuts.push(gameRoll()<.5?-1:1);
  cuts.push(2);step=0;guard=0;
  enter('flurry',.54+cuts.length*Math.max(.34,.54-stage*.02));
  g.fx('click');g.note?.(74,.1,'triangle',.22)
 }
 function miss(){
  guard=0;combo=0;enter('reset',.75);feedback='FLURRY LOST';g.fx('click')
 }
 function enter(name,duration){phase=name;left=span=duration}
 function windup(){
  move=seq[index];guard=0;perfect=false;feedback='';
  enter('windup',index ? .36 : Math.max(.5,1.04-.06*stage))
 }
 function plan(){
  exchange++;
  const boss=stage%3===0,side=gameRoll()<.5?-1:1;
  if(boss){
   // The masked duelist varies the finish and adds a third cut below half health.
   seq=exchange%2?[side,-side]:[2,side];
   if(enemy<=Math.ceil(Math.min(8,3+stage)/2))seq.push(exchange%2?2:-side)
  }else if(stage===1)seq=exchange%3===0?[2]:[side];
  else if(exchange%2===0||stage>=5)seq=gameRoll()<.5?[side,2]:[side,-side];
  else seq=gameRoll()<.35?[2]:[side];
  index=0;windup()
 }
 function act(k){
  if(phase==='open'){
   if(k===2)hit(false);
   else if(k===-1)startFlurry();
   else if(canMend()){
    hp++;focus-=2;g.medal(1);feedback='MENDED';
    g.burst(315,243,mint,25);g.ring?.(324,250,mint,86);g.chord?.([64,69,76],.25,'sine',.24);
    g.popup(218,203,'+1 HP',mint);g.fx('clear');
    enter('reset',.82)
   }
  }else if(phase==='flurry'){
   if(k!==cuts[step])return miss();
   if(++step===cuts.length)return hit(true);
   slash=.23;guard=k;arc(k,flare);g.fx('hit');g.shake(2);g.note?.(69+step*3,.1,'triangle',.24);g.ring?.(560,245,flare,55)
  }else if(phase==='windup'||phase==='attack'){
   guard=k;
   perfect=phase==='attack'&&left<=.19;
   if(phase==='windup'&&left>.085)feedback='EARLY';
   else feedback=k===move?'':'SWITCH'
  }
 }
 function key(k){
  if(k==='ArrowUp'||k==='KeyW')act(-1);
  if(k==='ArrowDown'||k==='KeyS')act(1);
  if(k==='Space'||k==='ArrowRight')act(2)
 }
 function update(dt){
  t+=dt;left-=dt;slash=Math.max(0,slash-dt);flash=Math.max(0,flash-dt);
  recoil=Math.max(0,recoil-dt);
  for(const tr of trails)tr.age+=dt;
  while(trails.length&&trails[0].age>.34)trails.shift();
  if(left>0)return;
  if(phase==='flurry')return miss();
  if(phase==='round'){
   stage++;exchange=0;enemy=Math.min(8,3+stage);hp=Math.min(5,hp+1);enter('prepare',1.1)
  }else if(phase==='windup'){
   if(feedback==='EARLY')guard=0;
   feedback='';enter('attack',Math.max(.31,.48-.018*stage));g.fx('click');g.note?.(move===2?81:74,.08,'sawtooth',.16)
  }else if(phase==='attack'){
   flash=.22;last=move;
   if(guard===move){
    const sy=move===-1?219:move===1?310:257;
    if(perfect){
     focus=Math.min(3,focus+1);
     g.popup(252,201,'PERFECT DEFLECT!',mint);
     g.hitstop?.(.06);g.flash?.('#fff8d6',.32);g.ring?.(472,sy,gold,95);g.burst(472,sy,gold,22);
     g.chord?.([76,83,88],.2,'triangle',.28);
    }else{
     g.hitstop?.(.025);g.ring?.(472,sy,mint,55);g.burst(472,sy,'#d9f9ff',12);
     g.note?.(72,.12,'triangle',.22);
    }
    g.fx('hit');a.award(480,sy,perfect?50:25);g.shake(perfect?5:2.5);
    if(++index<seq.length)windup();
    else{guard=0;enter('open',Math.max(.86,1.51-stage*.071))}
   }else{
    guard=0;enter('reset',.73);feedback='WOUNDED';hp--;combo=0;
    g.flash?.('#ef4444',.3);g.hitstop?.(.05);
    a.damage(331,move===-1?210:move===1?300:250);
    if(!hp)g.over('Duel lost','Round '+stage)
   }
  }else{
   if(phase==='open'){combo=0;feedback='TOO SLOW';enter('reset',.48)}
   else plan()
  }
 }
 function warrior(u,v,dir,arm,color,lunging){
  at(u,v,0,1,()=>{
   c.scale(dir,1);const ink='#14152c',boss=dir<0&&stage%3===0;
   const wave=6*Math.sin(t*5+dir);
   poly(color,-6,-118,-68,-121+wave,-105,-109,-79,-128+wave,-18,-130);
   poly(color,-16,-114,-53,-101,-84,-104+wave,-56,-91,-18,-102);
   disc(0,1,79,'#100d2385',7);
   line(ink,22,-17,-67,-39,-7,-65,0);line(ink,21,12,-67,34,-6,61,-4);
   poly(ink,-16,-135,-57,-33,47,-32,16,-124);
   poly(color,-19,-130,17,-130,26,-65,-28,-69);
   poly('#12193288',-18,-127,19,-128,-3,-75);line('#efbe69',7,-30,-76,25,-76);
   for(let j=-1;j<=1;j++)line('#343356',3,j*9,-68,j*27,-34);
   poly('#ffffff55',-19,-129,-14,-130,10,-80);
   disc(0,-139,28,ink,29);
   poly(ink,-58,-147,-8,-180,61,-147);line(color,5,-56,-147,58,-147);
   poly('#ffffff30',-48,-150,-8,-176,-24,-150);
   if(boss){
    for(const sign of [-1,1])poly(gold,8,-151,sign*30,-171,sign*42,-194,sign*36,-159,8,-146);
    poly('#9f2848',-16,-128,26,-132,9,-108,-9,-112)
   }
   line(boss?red:'#fff5b5',3,2,-133,17,-136);
   const y=arm===-1?-136:arm===1?-45:-94;
   line(ink,15,-19,-107,5,-79,43,y);line(color,9,-19,-107,5,-79,43,y);
   const slope=lunging?0:arm===1?41:arm===-1?-18:arm===2?0:-71;
   line('#3b1833',10,25,y-slope*.1,72,y+slope*.15);
   line('#ffe8b2',6,59,y+slope*.14-14,61,y+slope*.14+14);
   if(lunging)poly(dir===1?'#9fffee80':'#ff708580',61,y,175,y-20,232,y,167,y+12);
   line('#f4faff',6,61,y+slope*.14,177,y+slope);line('#93dfff',2,61,y+slope*.14+3,177,y+slope+3);
   if(dir<0&&(phase==='windup'||phase==='attack')){
    const gl=phase==='attack'?1:clamp(1-left/span,0,1),r=12+16*gl;
    const gx=158,gy=y+slope*.82,gcol=move===2?'#ff4769':gold;
    c.save();c.translate(gx,gy);c.globalAlpha=.45+.55*gl;
    poly(gcol,-r,0,-3,-3,0,-r,3,-3,r,0,3,3,0,r,-3,3);
    poly('#fff',-r*.45,0,-1.5,-1.5,0,-r*.45,1.5,-1.5,r*.45,0,1.5,1.5,0,r*.45,-1.5,1.5);
    c.restore();
   }
  })
 }
 function draw(){
  const boss=stage%3===0,aim=phase==='windup',attack=phase==='attack',opening=phase==='open';
  const chain=phase==='flurry',ready=canMend(),power=focus===3;
  const target=chain?cuts[step]:aim||attack?move:opening?2:0;
  sky('#171538',boss?'#902849':'#683963','#ef7a71','#141831');
  const moon=boss?'#ff8265':'#ffe8be';
  for(let i=4;i>0;i--)disc(480,210,112+13*i,'#ffb58c0b');
  disc(480,210,112,chain?'#ffc3ef':moon);
  if(chain||opening){
   const color=chain?flare:mint;
   for(let i=0;i<12;i++)at(480,210,i*Math.PI/6+t*.6,1,()=>{
    c.beginPath();c.arc(0,0,123+Math.sin(t*6)*4,.02,.42);
    c.strokeStyle=color;c.lineWidth=3;c.stroke();
    poly(color,125,0,132,-4,139,0,132,4)
   })
  }
  for(let i=0;i<10;i++)disc(acMod(i*181+t*9,1150)-95,63+i*22,46+35*Math.sin(i), '#ffd2c526',4);
  for(let j=0;j<7;j++){
   let x=158*j,y=203+52*Math.sin(j*4);
   poly('#392440',x-178,374,x,y,x+178,374);
   poly('#51304d',x,y,x+178,374,x+66,y+96,x+42,y+84)
  }
  for(const x of [102,858]){
   line('#191731',4,x,112,x,197);
   for(let i=0;i<3;i++){
    const y=194+i*46,w=66+15*i;
    poly('#191731',x-w,y-10,x-37,y-15,x,y-45,x+37,y-15,x+w,y-10,x+w-17,y+7,x-w+17,y+7);
    a.rect(x-39,y,78,65,'#191731');
    for(let j=-2;j<=2;j++)a.rect(x+j*12-4,y+8,8,12,'#ffa4718f')
   }
  }
  a.rect(0,345,960,195,a.grad(0,345,0,540,'#4e2543','#170f23','#110e23'));
  line('#ffad86',4,0,345,960,345);
  for(let j=0;j<5;j++)line('#fbaf8f25',2,0,354+j*j*5,960,354+j*j*5);
  for(let j=0;j<54;j++){
   const px=acMod(j*121+109*Math.sin(j*8.1)-t*68+16*Math.sin(j+t*2.4),960),py=acMod(j*85+t*30,350);
   at(px,py,t*2.5+j,1,()=>disc(0,0,4.5,'#ffb8d0aa',2.2));
  }
  const strike=attack?Math.max(0,1-left*5):flash?flash/.22:0;
  warrior(324+Math.sin(slash*10.8)*125,345,1,guard,'#34b6ce',!!slash);
  warrior(638-136*strike+recoil*121,345,-1,flash?last:aim||attack?move:0,boss?'#be3262':'#e8415a',!!strike);
  for(const tr of trails){
   const progress=tr.age/.34;
   at(582+progress*60,245,tr.k===2?-.11:tr.k*.61,1,()=>{
    c.globalAlpha=1-progress;c.shadowBlur=16;c.shadowColor=tr.color;
    const w=156+progress*68;
    c.beginPath();c.moveTo(-w,7);c.quadraticCurveTo(-52,-61,w,7);
    c.quadraticCurveTo(6,-32,-w,7);c.fillStyle=tr.color;c.fill();
    line('#ffffef',3,-w+48,-4,0,-19,w,7)
   })
  }
  for(let i=0;i<5;i++)rr(c,41+i*49,26,44,15,4,i<hp?mint:'#211c37');
  for(let i=0;i<Math.min(8,3+stage);i++)rr(c,889-i*37,26,32,15,4,i<enemy?red:'#211c37');
  for(let i=0;i<3;i++){
   let x=52+i*27;
   poly(i<focus?gold:'#060f22aa',x,51,x+10,61,x,71,x-10,61)
  }
  txt(c,focus===3?'MOON CUT ×2':'FOCUS',129,62,17,focus===3?gold:'#e9d8e9','left');
  a.badge(344,13,272,(boss?'BOSS  ':'DUEL  ')+stage+'   /   '+combo+' HITS',boss?gold:'white');
  const cue=chain?'FLURRY':opening?'COUNTER!':attack?guard===move?perfect?'PERFECT':'GUARDED':move===2?'STRIKE!':names[move]+'  NOW':aim?names[move]:phase==='prepare'?boss?'MASKED DUELIST':'READY':phase==='round'?'ROUND CLEAR':feedback;
  const tint=chain?flare:attack?gold:opening?mint:'#18162cf5';
  rr(c,330,71,300,69,14,tint);
  if(chain){
   for(let i=0;i<cuts.length;i++){
    const x=480+(i-(cuts.length-1)/2)*71,active=i===step;
    rr(c,x-32,81,64,37,8,i<step?mint:active?'#17172b':'#ffffff70');
    const glyph=i<step?'✓':cuts[i]===2?'HIT':cuts[i]===-1?'↑':'↓';
    txt(c,glyph,x,100,glyph==='HIT'?22:30,active?'white':'#17172b')
   }
  }else txt(c,cue,480,102,27,attack||opening?'#17172b':'white');
  if(aim||attack||opening||chain){
   rr(c,349,124,262,6,3,'#88719f66');
   rr(c,349,124,262*(aim?1-left/span:left/span),6,3,aim?gold:'#18162c');
   if(attack){
    rr(c,349,123,262*Math.min(.19,left)/span,8,3,'#008477');
    line('#18162c',3,349+262*.19/span,120,349+262*.19/span,134)
   }
  }
  if((aim||attack)&&index+1<seq.length){
   a.badge(362,148,236,'NEXT   '+seq.slice(index+1).map(k=>k===2?'STRIKE':names[k]).join('   '),gold)
  }
  const tip=chain?'COPY THE ARROWS  •  FINISH WITH STRIKE':opening?'CHOOSE YOUR COUNTER':phase==='prepare'?'ON GOLD, GUARD OR STRIKE A THRUST':attack||aim?'LATE PARRY  •  +1 FOCUS':phase==='round'?'NEXT DUEL  •  +1 HP':feedback==='MENDED'?'FOCUS SPENT':'';
  if(tip)txt(c,tip,480,371,21,chain?flare:opening?mint:'#ffead1');
  for(let i=0;i<3;i++){
   const [base,k]=actions[i],on=guard===k&&attack&&k===move||opening&&k===2;
   const label=opening?['↑  FLURRY','↓  MEND','STRIKE'][i]:base;
   const marked=k===target,fill=on?mint:chain&&marked||opening&&i===0?flare:opening&&i===1&&ready?'#87e8ff':marked&&attack?gold:'#131227';
   rr(c,24+310*i,398,292,101,18,fill,marked?gold:'#b6b5ff59',marked?4:2);
   const ink=fill!=='#131227'?'#14152c':opening&&!ready?'#aba3b9':marked?gold:'white';
   txt(c,label,170+i*310,opening?431:449,29,ink);
   if(opening)txt(c,['COPY  •  '+(power?3:2)+' DMG',hp===5?'FULL HP':'2 FOCUS  •  +1 HP','SAFE  •  '+(power?2:1)+' DMG'][i],170+i*310,472,20,ink);
   if(guard===k&&feedback&&(aim||attack))txt(c,feedback,170+i*310,481,18,red)
  }
 }
 return {draw,update,key,pointer(type,x,y){if(type==='down'&&y>=382)act(actions[clamp(Math.floor((x-15)/310),0,2)][1])}}
}
