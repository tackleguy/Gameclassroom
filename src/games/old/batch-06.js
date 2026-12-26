// === spBat ===
function spBat(g){
 const {c,R,D,L,P,G,T,at,badge,action,award,pi}=spTools(g);
 let n=0,total=0,runs=0,hits=0,time=0,phase='ready',delay=1.05,u=0,swing=0;
 let side=0,bend=0,speed=.95,dir=0,dist=0,spot='',air=0;
 const inning=g.mode===1;
 let alley=-1,power=false,name='FASTBALL',timing='',longest=0,gap=false,flightColor='#fff';
 const blue='#51eaff',gold='#ffdf6c',navy='#081935ed';
 const pitches=[['FASTBALL',1.04,14,'#ff7a6b'],['CURVE',.87,128,'#51eaff'],['CHANGEUP',.74,35,'#55ffc0'],['SLIDER',.97,81,'#d492ff']];
 let pitchCol='#ff7a6b',outs=0,strikes=0,bases=0,scored=0;
 const crowd=Array.from({length:290},(_,i)=>[i*17%946+5,78+(i*37)%40,['#fdb372','#a2dcff','#f4808a','#c2deed','#ffe68a'][i%5],(i*13)%7]);
 const stars=Array.from({length:55},(_,i)=>[(i*193+41)%950,6+(i*47)%62,1+(i%2)*.7,(i*19)%6]);
 const bags=[[480,423],[751,289],[480,186],[209,289],[480,423]];
 const labels=['Grounder','Single','Double','Triple','Home run!'];
 const grass='#55ffc0',red='#ff8382';
 let steps=0,gain=0,throwTime=0,span=1,center=0,width=0,play='',slides=0;
 let landing=[0,0],fielder=0,cheer=0,hrBanner=null,nextPitch=pitches[0];
 const fireworks=[];
 const defense=[[177,192],[783,192],[371,301],[601,301]];
 function spawnFireworks(count=6){
  const cols=['#ffdf6c','#51eaff','#ff7287','#55ffc0','#fff4bd','#c896ff'];
  for(let i=0;i<count;i++){
   fireworks.push({
    x:130+i*(700/Math.max(1,count-1))+rand(-38,38),
    y:150,ty:34+rand(0,58),delay:i*.13,
    col:cols[i%cols.length],phase:0,sparks:[]
   });
  }
 }
 function showBanner(title,sub,col=gold,dur=2.1){
  hrBanner={title,sub,col,ttl:dur,maxTtl:dur};
 }
 function pitch(){
  u=0;swing=0;spot='';phase='pitch';play='';
  const card=n?pitches[Math.floor(gameRoll()*4)]:pitches[0];
  nextPitch=card;
  alley=n?(gameRoll()<.5?1:-1):-1;name=card[0];pitchCol=card[3];power=false;gap=false;timing='';
  side=n?rand(-42,42):0;bend=card[2]*(gameRoll()<.5?1:-1);
  speed=n?card[1]*(.91+Math.min(.46,.027*n)+rand(-.03,.03)):.95;
  g.note?.(name==='FASTBALL'?64:name==='CURVE'?58:name==='SLIDER'?61:55,.09,'sine',.14)
 }
 function miss(label){
  phase='wait';spot=label;delay=.92;n++;g.fx('hit');g.note?.(43,.14,'sawtooth',.16);
  if(inning&&++strikes===3){outs++;strikes=0;spot='Strikeout!'}
 }
 function hit(strong=false){
  if(phase!=='pitch')return;
  power=strong;
  const error=u-1,windowSize=power?.082:.16,offset=Math.abs(error);
  swing=.29;
  timing=offset<.012?'PERFECT':Math.round(offset*1000/speed)+' ms '+(error<0?'EARLY':'LATE');
  if(offset>windowSize){miss('Swinging strike');return}
  const contact=1-offset/windowSize;
  gap=!power&&error*alley>=.048&&error*alley<=.10;
  dist=74+Math.round(contact*(power?438:347));dir=error*5.1;
  longest=Math.max(longest,dist);
  flightColor=gap?blue:power?gold:'#fff';
  gain=(dist>=370?(power?425:300):dist>=328?210:dist>=260?155:dist>=159?82:25)+(gap?175:0);
  steps=(dist>=370?4:dist>=328?3:dist>=260?2:dist>=159?1:0)+(gap?1:0);
  n++;phase='flight';air=throwTime=0;
  spot=(gap?'Gap · ':'')+labels[steps]+'   '+dist+' ft';
  if(gap)g.medal(0);
  const length=Math.min(342,dist*.73);
  landing=[480+Math.sin(dir)*length*1.9,408-length];
  fielder=(dist<236?2:0)+(dir>0?1:0);
  // A deep pickup gives more time to read the throw. A ground ball demands a quick slide.
  span=steps===0?1.03:1.18+dist/920;
  if(steps<4)center=.57+.19*clamp(Math.hypot(landing[0]-bags[steps+1][0],landing[1]-bags[steps+1][1])/420,0,1);
  width=steps===0?.066:gap?.105:steps===3?.063:.086;
  const hx=480+side,hy=395;
  g.fx('hit');g.shake(2+contact*7);g.burst(hx,hy,flightColor,steps===4?30:20);
  if(steps===4||power||contact>.82){
   g.hitstop?.(steps===4?.06:.05);
   g.ring?.(hx,hy,steps===4?gold:flightColor,steps===4?155:98);
   if(steps===4){
    g.ring?.(hx,hy,'#ffffff',92);
    g.flash?.('#ffe47a',.26);
    cheer=2.6;spawnFireworks(7);
    showBanner('HOME RUN! '+dist+' FT!',(offset<.012?'NO-DOUBTER · PERFECT BARREL!':power?'MONSTER POWER CRUSH!':'UPPER DECK BLAST!'),gold,2.3);
    g.note?.(64,.16,'triangle',.24);g.note?.(71,.22,'triangle',.24);g.note?.(76,.32,'triangle',.28)
   }else{
    cheer=1.1;
    if(gap)showBanner('GAP SHOT! '+dist+' FT!','+175 BONUS · EXTRA BASE',blue,1.4);
    g.note?.(offset<.012?74:67,.16,'triangle',.22)
   }
  }else g.note?.(60,.11,'triangle',.16)
 }
 function resolve(result){
  play=result;
  const tag=result==='tag',safe=result==='slide',advance=steps+Number(safe);
  const out=tag||!advance;
  let bonus=0;
  if(safe){
   slides++;bonus=advance===4?340:160;
   if(!steps)g.medal(1);
   if(advance===4)g.medal(2);
   timing='SAFE!  +1 BASE';
  }
  if(advance===4)runs++;
  if(advance)hits++;
  if(tag){timing=throwTime<center?'SLID TOO EARLY':'SLID TOO LATE';gain=0}
  spot=tag?'Tagged out!':!advance&&inning?'Ground out':safe&&advance===4?'Inside the park!':labels[advance]+'   '+dist+' ft';
  if(inning){
   strikes=0;
   if(out)outs++;
   // On a tag the original runners have already advanced on the hit.
   const shifted=(bases<<advance)|(out?0:1<<(advance-1));
   bases=shifted&7;
   let home=shifted>>3,count=0;
   while(home){count+=home&1;home>>=1}
   scored+=count;bonus+=150*count;
   if(count===4){
    spot='Grand slam!';cheer=3;spawnFireworks(9);
    showBanner('GRAND SLAM! '+dist+' FT!','4 RUNS SCORE · +600 BONUS',gold,2.5);
    g.flash?.('#ffe87c',.3)
   }else if(count)spot+=' · '+count+' in'
  }
  total+=gain+bonus;g.score(total);
  const [x,y]=bags[advance+Number(tag)];
  if(out){g.fx('hit');g.burst(x,y,red,13);g.note?.(45,.15,'sawtooth',.16)}
  else if(safe){
   g.ring?.(x,y,grass,78);
   g.note?.(72,.14,'triangle',.22);g.note?.(79,.2,'triangle',.24);
   if(advance===4){cheer=2.4;spawnFireworks(6);showBanner('INSIDE THE PARK!','SAFE AT HOME · +340 BONUS',grass,2)}
  }
  if(gain+bonus)award(x,y-55,'+'+(gain+bonus),safe?grass:gold);
  phase='wait';delay=advance===4?1.2:.86
 }
 function decide(strong){
  if(phase==='pitch')hit(strong);
  else if(phase==='throw'){
   if(!strong)resolve('hold');
   else resolve(Math.abs(throwTime-center)<=width?'slide':'tag')
  }
 }
 function update(dt){
  time+=dt;swing=Math.max(0,swing-dt);cheer=Math.max(0,cheer-dt);
  if(hrBanner&&(hrBanner.ttl-=dt)<=0)hrBanner=null;
  for(let i=fireworks.length-1;i>=0;i--){
   const fw=fireworks[i];
   if(fw.delay>0){fw.delay-=dt;continue}
   if(fw.phase===0){
    fw.y-=245*dt;
    if(fw.y<=fw.ty){
     fw.phase=1;fw.age=0;
     for(let k=0;k<18;k++){
      const a=k*pi/9+rand(-.12,.12),sp=48+rand(20,95);
      fw.sparks.push({x:fw.x,y:fw.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:2+rand(0,1.8)})
     }
     g.note?.(72+Math.floor(rand(0,12)),.14,'sine',.11)
    }
   }else{
    fw.age+=dt;
    for(const s of fw.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=72*dt;s.vx*=.98}
    if(fw.age>.95)fireworks.splice(i,1)
   }
  }
  if(phase==='pitch'){
   u+=speed*dt;
   if(u>1.165){timing='NO SWING';miss('Called strike')}
  }else if(phase==='flight'){
   air+=dt;
   if(air>=1){
    if(steps===4)resolve('homer');
    else{
     phase='throw';g.fx('shoot');g.burst(...landing,'#e6f9f3',7)
    }
   }
  }else if(phase==='throw'){
   throwTime+=dt/span;
   if(throwTime>=1)resolve('hold')
  }else{
   delay-=dt;
   if(delay<=0){
    if(inning&&outs===3){g.over('Inning complete',scored+(scored===1?' run':' runs')+' · '+runs+(runs===1?' home run':' home runs'));return}
    if(!inning&&n===12){g.over('At bat complete',hits+' hits · '+runs+' home runs · '+slides+' slides · Longest '+longest+' ft');return}
    pitch()
   }
  }
 }
 function ball(a,b,r){
  at(a,b,time*9,()=>{
   D(0,0,r,'#fff',r,'#162b4d',1.7);
   D(-r*.25,-r*.28,r*.32,'#ffffff88');
   for(let k of [-1,1]){
    c.lineWidth=Math.max(1.2,r*.115);c.strokeStyle='#d9434a';c.beginPath();c.moveTo(k*r*.59,-r*.78);
    c.quadraticCurveTo(k*r*.14,0,k*r*.59,r*.78);c.stroke()
   }
  })
 }
 function player(x,y,runner=false,moving=false,sliding=false){
  D(x,y,19,'#18283966',6);
  at(x,y,sliding?1.04:0,()=>{
   const stride=moving?Math.sin(time*25)*8:0;
   for(const d of [-1,1]){
    L('#fcfdff',6,0,-17,d*(7+stride),-2);
    L('#142341',4,d*(7+stride)-3,-1,d*(7+stride)+3,-1);
    L('#ffbe8b',5,0,-25,d*12,-18+d*stride)
   }
   rr(c,-9,-31,18,18,5,runner?'#087add':'#f3f8ff','#18365a',1);
   R(-8,-17,16,3,runner?'#ffd85a':'#e85a57');
   D(0,-36,9,'#ffc190');rr(c,-10,-47,20,11,5,runner?gold:'#b83147');
   R(-11,-40,22,4,runner?'#ffae37':'#f85354');
   if(!runner)D(-13,-18,7,'#814a32',8,'#452f31',1)
  })
 }
 function field(){
  const live=(phase==='throw'||phase==='flight')&&steps<4;
  defense.forEach(([x,y],i)=>{
   const t=live&&fielder===i?Math.min(1,air):0;
   player(x+(landing[0]-x)*t,y+(landing[1]+17-y)*t,false,t>0&&t<1)
  });
  if(!live)return;
  const [x,y]=bags[steps],[a,b]=bags[steps+1];
  const lead=Math.max(0,(throwTime-.08)*.49);
  const t=phase==='flight'?air*steps:steps+lead;
  const m=Math.floor(t),f=t-m,[sx,sy]=bags[m],[ex,ey]=bags[m+1];
  c.setLineDash([10,8]);L('#c3ffe0bd',4,x,y,a,b);c.setLineDash([]);
  D(a,b,32+4*Math.sin(time*8),null,17,grass,3);
  player(a+29,b-3);
  player(sx+(ex-sx)*f,sy+(ey-sy)*f,true,true);
  if(phase==='throw'){
   const [tx,ty]=landing;
   for(let i=6;i>=0;i--){
    const v=Math.max(0,throwTime-.018*i);
    const px=tx+(a+16-tx)*v,py=ty+(b-21-ty)*v-65*Math.sin(pi*v);
    if(i)D(px,py,9-i,'#fffbc76e');else ball(px,py,10)
   }
  }
 }
 function slidePanel(){
  const inZone=Math.abs(throwTime-center)<=width;
  const target=['1ST','2ND','3RD','HOME'][steps];
  const col=inZone?grass:throwTime>center+width?red:gold;
  rr(c,218,436,524,96,15,navy,'#ffffff42',2);
  T('SLIDE '+(steps===3?'':'TO ')+target+' IN GREEN',480,463,24,col);
  rr(c,240,490,480,19,8,'#693e56');
  R(240+480*(center-width),484,960*width,31,grass);
  R(239+480*center,484,3,31,'#156053');
  rr(c,234+480*throwTime,479,12,41,5,'#fff',navy,2);
  for(const risk of [false,true]){
   const x=risk?760:16,hue=risk?grass:blue;
   rr(c,x,433,184,94,19,risk&&inZone?hue:navy,hue,3);
   T(risk?'X · SLIDE':'STAY',x+92,467,25,risk&&inZone?navy:hue);
   T(risk?'Risk an out':steps?'Keep hit':'Take out',x+92,499,18,risk&&inZone?navy:'#fff')
  }
 }
 function drawStadiumLights(){
  const towers=[[108,24,185],[312,18,405],[648,18,555],[852,24,775]];
  for(const [tx,ty,aimX] of towers){
   // Light stanchion tower
   L('#192848',5,tx-4,76,tx-2,ty+14);
   L('#192848',5,tx+4,76,tx+2,ty+14);
   L('#2d4473',2,tx-3,54,tx+3,44);
   // Volumetric night floodlight cone
   const beam=c.createLinearGradient(tx,ty+10,aimX,270);
   beam.addColorStop(0,'rgba(255,248,214,0.22)');
   beam.addColorStop(.55,'rgba(170,224,255,0.08)');
   beam.addColorStop(1,'rgba(170,224,255,0)');
   P(beam,tx-22,ty+12,tx+22,ty+12,aimX+96,295,aimX-96,295);
   // Lamp housing + glowing LED floodlight banks
   rr(c,tx-25,ty,50,15,4,'#182947','#82a9d9',1.2);
   acGlow(c,tx,ty+7,44,'#fff4c277');
   for(let row=0;row<2;row++)for(let col=0;col<5;col++){
    D(tx-17+col*8.5,ty+4.5+row*6,2.7,'#fffce6')
   }
  }
 }
 function drawPitcher(){
  const windup=(phase==='ready'||phase==='wait')&&delay<.48&&delay>0?1-delay/.48:0;
  const follow=phase==='pitch'?clamp(u*4.2,0,1):0;
  const kick=windup?Math.sin(windup*pi):0;
  const lean=follow*6-kick*4;
  // Mound shadow
  D(480+lean*.4,250,20,'#12243677',6);
  // Legs (animated high leg kick in windup, athletic stride on pitch)
  L('#192d4a',8,478,220,468-follow*5,247);
  L('#192d4a',8,483,220,491+follow*7-kick*9,247-kick*18);
  // Torso & jersey stripes
  rr(c,469+lean*.5,191-kick*3,22,35,8,'#f8fbff','#1d3a6b',1.2);
  L('#2851b8',2,476+lean*.5,193-kick*3,476+lean*.5,224-kick*3);
  L('#2851b8',2,484+lean*.5,193-kick*3,484+lean*.5,224-kick*3);
  // Head & cap
  D(480+lean*.6,184-kick*3,12.5,'#efab7c');
  rr(c,466+lean*.6,169-kick*3,28,13,6,'#1f439e');
  R(460+lean*.6,177-kick*3,32,5,'#3765d8');
  // Throwing arm (cocked back during windup, whips forward on delivery)
  const elbowX=490+lean*.5+(windup?12*windup:11*(1-follow));
  const elbowY=198-kick*3-(windup?10*windup:0)+follow*6;
  const handX=windup?508+6*kick:498-20*follow;
  const handY=windup?180-12*kick:176+34*follow;
  L('#f5f7fa',7.5,488+lean*.5,198-kick*3,elbowX,elbowY,handX,handY);
  if(windup>.1)D(handX,handY,4.5,'#fff');
  // Glove hand
  D(463+lean*.5+kick*5,204-kick*7+follow*5,9.5,'#7a4332',9.5,'#3d1f16',1.2);
 }
 function draw(){
  const active=phase==='pitch'||phase==='ready';
  // Night stadium sky gradient + twinkling stars
  R(0,0,960,540,G(0,115,'#091433','#1a2b63','#49386a','#9e596d'));
  for(const [sx,sy,sr,sp] of stars)D(sx,sy,sr,'rgba(240,248,255,'+(.35+.35*Math.sin(time*2.2+sp))+')');
  D(775,56,28,'#fff1c2');D(775,56,42,'#ffe4a328');
  // Distant city skyline
  for(let i=0;i<38;i++){
   const x=i*26,h=10+i*71%30;
   R(x,71-h,24,h,'#101d3b99');R(x+6,76-h,4,4,'#ffe99b99');R(x+14,82-h,3,4,'#9fe7ff66')
  }
  // Fireworks behind upper rim
  for(const fw of fireworks){
   if(fw.delay>0)continue;
   if(fw.phase===0){
    D(fw.x,fw.y,3,'#fff7c8');L(fw.col+'99',2,fw.x,fw.y,fw.x,fw.y+18)
   }else{
    c.save();c.globalAlpha=clamp(1-fw.age/.95,0,1);
    for(const s of fw.sparks){
     D(s.x,s.y,s.r,fw.col);D(s.x,s.y,s.r*.5,'#fff')
    }
    c.restore()
   }
  }
  // Upper stands & animated cheering crowd
  R(0,69,960,99,'#182d52');R(0,69,960,4,'#c7e5ff');
  for(const [a,b,col,ph] of crowd){
   const hop=cheer>0?Math.abs(Math.sin(time*14+ph))*4.5:0;
   D(a,b-hop,3,col)
  }
  // Outfield wall with LED ribbon & distance signs
  R(0,118,960,33,'#123c42');R(0,118,960,4,'#ffde72');
  R(0,147,960,4,'#0a2428');
  // Yellow foul poles
  R(4,48,6,118,'#ffdf58');R(950,48,6,118,'#ffdf58');
  for(let x=96;x<948;x+=192)if(!(active||gap)||Math.abs(x-480-alley*185)>116)T('N E X U S',x,135,12,'#8fe0cf');
  T('330',30,135,11,'#ffdf6c');T('405',480,135,11,'#ffdf6c');T('330',930,135,11,'#ffdf6c');
  // Outfield mowed grass stripes & infield diamond
  R(0,151,960,389,G(151,540,'#22804e','#0e5836'));
  for(let i=-5;i<6;i+=2)P('#7deb991b',480+i*77,151,480+(i+1)*77,151,480+(i+1)*211,540,480+i*211,540);
  // Subtle stadium floodlight shafts over outfield
  drawStadiumLights();
  // Infield clay & lush grass
  P('#be7151',480,444,183,273,480,176,777,273);
  P('#278c52',480,410,250,276,480,195,710,276);
  D(480,254,68,'#d88860',26);R(455,248,50,8,'#fff');
  D(480,474,190,'#b86750',81);
  // Crisp chalk foul lines & batter's boxes
  L('#fff8db',4,2,181,480,440,958,181);
  rr(c,358,388,58,64,3,null,'#fff8db99',2);
  rr(c,544,388,58,64,3,null,'#fff8db99',2);
  for(const [x,y] of [[209,289],[751,289],[480,186]])P('#fffce8',x-18,y,x,y-7,x+18,y,x,y+7);
  if(active||gap){
   const ax=480+alley*185;
   P('#28dfff38',480,408,480+alley*115,151,480+alley*250,151);
   for(const dx of [115,250])L('#80f5ffba',2,480,408,480+alley*dx,151);
   rr(c,ax-78,120,156,31,7,blue);T('GAP  +175',ax,137,19,navy);
  }
  P('#fffeec',437,417,523,417,523,443,480,464,437,443);
  field();
  if(active||swing||phase==='wait')drawPitcher();
  // Crisp broadcast strike-zone box over home plate
  if(phase==='pitch'||phase==='ready'){
   const szX=426,szY=358,szW=108,szH=84;
   rr(c,szX,szY,szW,szH,6,'rgba(8,25,53,0.22)','rgba(230,247,255,0.72)',2);
   c.save();c.setLineDash([4,5]);
   L('rgba(230,247,255,0.28)',1,szX+szW/3,szY,szX+szW/3,szY+szH);
   L('rgba(230,247,255,0.28)',1,szX+2*szW/3,szY,szX+2*szW/3,szY+szH);
   L('rgba(230,247,255,0.28)',1,szX,szY+szH/3,szX+szW,szY+szH/3);
   L('rgba(230,247,255,0.28)',1,szX,szY+2*szH/3,szX+szW,szY+2*szH/3);
   c.restore();
   // Bright strike-zone corner brackets
   const br=11;
   for(const [cx,cy,dx,dy] of [[szX,szY,1,1],[szX+szW,szY,-1,1],[szX,szY+szH,1,-1],[szX+szW,szY+szH,-1,-1]]){
    L('#ffffff',2.6,cx+dx*br,cy,cx,cy,cx,cy+dy*br)
   }
   const ready=Math.abs(u-1)<.082&&phase==='pitch';
   if(u>.48)D(480+side,408,35+Math.abs(1-u)*146,null,35+Math.abs(1-u)*146,'#fffff69c',2);
   D(480+side,408,35,ready?'#ffe76f75':'#fff1',35,ready?'#fffa86':'#ffdc54',4.5);
   if(phase==='pitch'){
    // Pitch-type callout chip beside the strike zone
    rr(c,552,360,148,46,10,'rgba(7,20,44,0.88)',pitchCol,2);
    T(name,626,376,14,pitchCol);
    T(Math.round(42+speed*43)+' MPH',626,395,15,'#fff');
    const bx=480+side*u+bend*Math.sin(u*pi),by=191+217*u*u-62*Math.sin(pi*u);
    D(bx,250+199*u*u,10+10*u,'#122c406b',6);
    for(let i=6;i>0;i--){
     const t=Math.max(0,u-.015*i);
     D(480+side*t+bend*Math.sin(t*pi),191+217*t*t-62*Math.sin(pi*t),(6+15*t)*(1-.13*i),pitchCol+'44')
    }
    ball(bx,by,6+15*u)
   }
  }
  // Bat with glossy wood grain + swing blur arc
  const k=1-swing/.29;
  if(swing>0&&k<.75){
   c.save();c.strokeStyle=(power?gold:blue)+'66';c.lineWidth=18*(1-k);c.lineCap='round';
   c.beginPath();c.arc(287,468,215,-1.25,-.99+Math.sin(k*pi)*1.64);c.stroke();c.restore()
  }
  if(active||swing||(!play&&phase==='wait'))at(287,468,swing?-.99+Math.sin(k*pi)*1.64:-1.4,()=>{
   L('#592934',20,-17,0,114,0);L('#eaa864',14,0,0,123,0);
   rr(c,90,-17,198,34,16,G(-17,17,'#ffe5af','#edb677','#a4572d'),'#673122',2);
   R(94,-15,16,30,power?'#ffdf44':'#ae4231');R(172,-16,3,32,'#bd774d');D(22,0,13,'#fff1de')
  });
  if(phase==='flight'){
   const k=Math.min(1,air);
   const length=Math.min(342,dist*.73);
   for(let j=11;j>=0;j--){
    const t=Math.max(0,k-.013*j),bx=480+side*(1-t)+Math.sin(dir)*length*1.9*t;
    const by=408-length*t-Math.sin(pi*t)*Math.min(108,dist*.25);
    if(!j){ball(bx,by,22-15*t);if(k===1)D(bx,by,10+(air-1)*170,null,8+(air-1)*90,flightColor,3)}
    else D(bx,by,(22-15*t)*(1-.085*j),flightColor+'55')
   }
  }
  if(phase==='wait'&&(play==='tag'||play==='slide')){
   const [x,y]=bags[steps+1];
   player(x-16,y,true,false,true);player(x+29,y-3);
   const hue=play==='tag'?red:grass;
   rr(c,x-57,y-92,114,34,10,navy,hue,2);
   T(play==='tag'?'OUT':'SAFE',x,y-74,22,hue)
  }
  // Dramatic Stadium Jumbotron Home Run / Grand Slam Banner
  if(hrBanner){
   const a=clamp(hrBanner.ttl*2.6,0,1)*clamp((hrBanner.maxTtl-hrBanner.ttl)*8,0,1);
   c.save();c.globalAlpha=a;
   const bw=460,bh=76,bx=480-bw/2,by=66;
   rr(c,bx,by,bw,bh,16,'rgba(7,18,40,0.94)',hrBanner.col,3);
   // Flashing stadium marquee bulbs
   for(let i=0;i<16;i++){
    const lit=((Math.floor(time*12)+i)%2)===0;
    D(bx+18+i*28.3,by+8,2.6,lit?hrBanner.col:'#41547a');
    D(bx+18+i*28.3,by+bh-8,2.6,!lit?hrBanner.col:'#41547a')
   }
   T(hrBanner.title,480,by+31,28,hrBanner.col);
   T(hrBanner.sub,480,by+56,14,'#e8f4ff');
   c.restore()
  }
  if(inning){
   badge('OUTS   '+outs+' / 3     ·     STRIKES   '+strikes,18,267);
   badge('RUNS    '+scored,780,162,'#ffe392');
   rr(c,812,60,98,53,14,'#071931d9','#ffffff2b');
   [[751,289],[480,186],[209,289]].forEach(([a,b],i)=>{
    if((bases&(1<<i))&&!(play==='slide'&&steps===i)){
     if(i===1)a+=42;
     D(a,b,19,'#152248a6',8);
     rr(c,a-11,b-29,22,24,6,'#2386f8','#fff',2);D(a,b-36,11,'#e7985c');
     rr(c,a-13,b-51,26,14,5,'#ffd44d');R(a-17,b-43,25,5,'#ffe798')
    }
    const mx=[883,861,839][i],my=i===1?77:94;
    P(bases&(1<<i)?'#ffe267':'#183e5c',mx-12,my,mx,my-12,mx+12,my,mx,my+12)
   })
  }else{
   badge('PITCH  '+Math.min(12,n+(phase==='pitch'||phase==='ready'?1:0))+' / 12',18,164);
   badge('HOME RUNS  '+runs,762,180,'#ffe392')
  }
  badge(spot||name+'   ·   '+Math.round(42+speed*43)+' MPH',307,346,spot?(gap?blue:gold):pitchCol);
  if((phase==='flight'&&steps<4)||phase==='throw'){slidePanel();return}
  // The strip records the actual swing time even after the ball has left.
  rr(c,221,458,518,74,15,navy,'#ffffff42',2);
  const early=alley<0;
  T('EARLY',282,479,17,early?blue:'#acbfd5');
  T('LATE',678,479,17,early?'#acbfd5':blue);
  T(timing||'SWING IN THE RING',480,479,20,gap?blue:gold);
  rr(c,240,499,480,16,7,'#4a4962');
  R(288,499,384,16,'#489379');
  R(480+(early?-.10:.048)*1200,497,.052*1200,20,blue);
  R(438,497,84,20,gold);R(478,495,4,24,navy);
  if(active&&u<.8){
   const reach=(.8-u)*280;
   R(480-reach,526,reach*2,2,'#dceeffa8');
   for(const sign of [-1,1])D(480+sign*reach,527,3,'#fff')
  }
  const pin=480+clamp(u-1,-.2,.2)*1200;
  rr(c,pin-5,490,10,34,4,'white','#091733',2);
  for(const special of [false,true]){
   const x=special?760:16,col=special?gold:blue,flash=swing>0&&special===power;
   rr(c,x,433,184,94,19,flash?col:navy,col,3);
   T(special?'POWER':'CONTACT',x+92,467,25,flash?navy:col);
   T(special?'Tight timing':'Wide timing',x+92,499,18,flash?navy:'#fff')
  }
 }
 return {draw,update,key(k){if(action(k)||k==='KeyX')decide(k==='KeyX')},pointer(type,x,y){if(type==='down')decide(x>=750&&y>=416)}}
}

// === spVolley ===
function spVolley(g){
 const {c,R,D,L,P,G,T,at,badge,ax,action,award,pi}=spTools(g);
 const ground=453,net=269,rad=33,r=19;
 const players=[{x:215,y:420,vx:0,vy:0,team:0},{x:745,y:420,vx:0,vy:0,team:1}];
 const [me,cpu]=players;
 let p={x:215,y:174,vx:0,vy:0},wait=1.15,a=0,b=0,time=0,goal=0,hits=0,points=0,hint='Your serve',botBias=0;
 const trail=[],gold='#ffdf58',sandPuffs=[],sandMarks=[];
 let shot='',botCharge=false,netBend=0,netVel=0,netHitY=330,callout=null,served=false,touchedAfterServe=false;
 for(const q of players){q.charge=0;q.armed=false;q.lock=0}
 const two=g.mode===1,grips=[null,null],buffer=[0,0];
 if(two){
  goal=gameRoll()<.5?0:1;wait=2;
  p.x=players[goal].x;hint='P'+(goal+1)+' serves'
 }
 // A set spends the side's extra touch. It refreshes on the next crossing.
 const mint='#76ffe8',won=new Set();
 let toss=null,finish='',botUsed=false;
 for(const q of players){q.ready=false;q.spent=false;q.slide=0}
 function showCallout(text,sub,col=gold,dur=1.15){
  callout={text,sub,col,ttl:dur,maxTtl:dur};
 }
 function puffSand(x,count=10,spread=110,lift=130,dir=0){
  for(let i=0;i<count&&sandPuffs.length<75;i++){
   sandPuffs.push({
    x:x+rand(-18,18),y:ground-2+rand(-4,3),
    vx:dir*rand(40,145)+rand(-spread,spread),
    vy:-rand(lift*.35,lift),
    r:3.5+rand(0,5.5),ttl:.36+rand(0,.28),maxTtl:.64,
    col:i%3?'#ffe3a8':'#f3b874'
   });
  }
 }
 function toggle(k){
  const q=players[k];
  if(q.spent||a===7||b===7)return;
  q.ready=!q.ready;g.fx('hit');g.note?.(q.ready?69:57,.09,'triangle',.16)
 }
 function setBall(q,dir,dx){
  const dive=Math.abs(dx)>rad+r;
  if(dive){
   q.x=clamp(p.x-Math.sign(dx)*29,q.team?521:38,q.team?922:439);
   q.slide=.27;g.burst(q.x,448,'#ffdfae',18);
   puffSand(q.x,16,135,160,-Math.sign(dx));
   sandMarks.push({x:q.x,w:38,ttl:1.8});
   showCallout('DIVE SET!','PERFECT SAVE',mint,.95)
  }
  q.ready=false;q.spent=true;q.lock=.27;
  const x=q.team?clamp(p.x-72,572,880):clamp(p.x+72,80,388);
  p.y=Math.min(ground-r-4,p.y);
  const v=Math.sqrt(1804*(p.y-72));
  const flight=(v+Math.sqrt(1804*(203-72)))/902;
  p.vx=(x-p.x)/flight;p.vy=-v;
  toss={q,x,remaining:flight};shot='';finish='';touchedAfterServe=true;
  if(!two&&!q.team)botBias=rand(-65,65);
  g.burst(p.x,p.y,mint,14);g.ring?.(p.x,p.y,mint,58);
  g.popup(p.x,p.y-32,dive?'DIVE SET':'SET!',mint);
  g.fx('hit');g.note?.(dive?74:67,.14,'triangle',.2);g.shake(dive?3:1);
  if(!two&&!q.team)g.medal(0)
 }
 function grab(type,x,y,id){
  if(type==='down'){
   const k=Number(two&&x>=480);
   if(y>=466&&(k?x>=710:x<=250)){toggle(k);return}
   if(y<341)buffer[k]=.15;
   if(!grips[k])grips[k]={x,y,id}
   return
  }
  const k=grips.findIndex(t=>t&&t.id===id);
  if(k<0)return;
  if(type==='move'){
   const grip=grips[k];grip.x=x;grip.y=Math.max(grip.y,y);
   if(y<grip.y-37){buffer[k]=.15;grip.y=y}
  }else grips[k]=null
 }
 function localPlay(q,k,dt){
  if(buffer[k]>0&&q.y===ground-rad){jump(q);buffer[k]=0}
  buffer[k]=Math.max(0,buffer[k]-dt);
  const keys=!two?ax():Number(g.down(k?'ArrowRight':'KeyD'))-Number(g.down(k?'ArrowLeft':'KeyA'));
  const turn=grips[k]?clamp((grips[k].x-q.x)/39,-1,1):keys;
  move(q,turn,dt);
  const held=grips[k]||(k?g.down('ArrowUp'):g.down('KeyW')||g.down('Space')||g.down('Enter')||!two&&g.down('ArrowUp'));
  charge(q,held,dt)
 }
 function charge(q,held,dt){
  q.slide=Math.max(0,q.slide-dt);
  q.lock=Math.max(0,q.lock-dt);
  q.charge=held&&q.y<ground-rad?Math.min(1,q.charge+dt/.25):0;
  q.armed=q.charge>=1&&q.y<=305
 }
 // Solve a ballistic shot through the chosen landing spot. Both sides use the same
 // duration bound so the ball clears the near and far edges of the tape.
 function strike(q,dir,combo){
  const speed=dir*q.vx;
  const drop=speed<-80;
  const reach=drop?(combo?104:142):clamp((combo?392:306)+speed*.29,280,combo?438:410);
  const distance=(480-p.x)*dir+reach;
  let duration=Math.max(drop?.58:.42,distance/(drop?560:combo?1020:800));
  for(const edge of [-26,26]){
   const f=((480-p.x)*dir+edge)/distance;
   if(f>0&&f<1){
    const minTime2=(p.y+(ground-r-p.y)*f-239)/(451*f*(1-f));
    if(minTime2>0)duration=Math.max(duration,Math.sqrt(minTime2))
   }
  }
  duration=Math.min(duration,1.14);
  p.vx=dir*distance/duration;p.vy=(ground-r-p.y)/duration-451*duration;
  shot=drop?'DROP':'SPIKE';
  if(combo&&!q.team&&!two){
   finish=shot;
   if(!drop)g.medal(1)
  }
  const ink=combo?mint:gold;
  g.popup(p.x,p.y-27,(combo?'POWER ':'')+shot,ink);
  g.burst(p.x,p.y,ink,combo?26:18);
  g.ring?.(p.x,p.y,ink,combo?110:78);
  g.hitstop?.(combo?.048:.032);
  g.flash?.(ink,combo?.2:.11);
  g.note?.(drop?71:combo?79:76,.18,'triangle',.25);
  showCallout((combo?'POWER ':'')+shot+'!',drop?'FEATHER TOUCH OVER THE NET':'UNSTOPPABLE SLAM',ink,1.05);
  g.shake(combo?4.5:3)
 }
 function jump(q){
  if(q.y>=ground-rad-.1){
   q.vy=-569;g.fx('jump');
   puffSand(q.x,10,95,125,0);
   sandMarks.push({x:q.x,w:24,ttl:1.3})
  }
 }
 function move(q,turn,dt){
  const wasAir=q.y<ground-rad-2;
  q.vx+=(turn*(q.team&&!two?245+a*12:389)-q.vx)*(1-Math.exp(-dt*16));
  q.x=clamp(q.x+q.vx*dt,q.team?521:38,q.team?922:439);
  q.vy+=984*dt;q.y+=q.vy*dt;
  if(q.y>=ground-rad){
   q.y=ground-rad;q.vy=0;
   if(wasAir){puffSand(q.x,11,105,105,0);sandMarks.push({x:q.x,w:26,ttl:1.4})}
  }
 }
 function win(left){
  const isAce=served&&!touchedAfterServe&&((left&&goal===0)||(!left&&goal===1));
  puffSand(p.x,16,130,145,0);
  g.ring?.(p.x,ground-4,left?'#83ecff':'#ffb182',74);
  if(isAce){
   showCallout('ACE!','UNTOUCHED SERVE!',gold,1.35);
   g.flash?.('#ffe47a',.22);
   g.note?.(72,.14,'triangle',.22);g.note?.(79,.22,'triangle',.24)
  }else if(shot){
   showCallout(shot==='SPIKE'?'SPIKE POINT!':'DROP WINNER!',left?(two?'PLAYER 1 SCORES':'YOUR POINT!'):(two?'PLAYER 2 SCORES':'CORAL SCORES'),left?mint:'#ff9e78',1.15)
  }
  if(two){
   if(left)a++;else b++;
   g.score(Math.max(a,b));award(p.x,p.y-52,'+1',left?'#83ecff':'#ffb182')
  }else if(left){
   if(finish){
    won.add(finish);if(won.size===2)g.medal(2)
   }
   a++;points+=100;g.score(points);award(p.x,p.y-52,'+100')
  }else{
   b++;g.fx('boom');g.burst(p.x,p.y,'#ff946c')
  }
  wait=1.33;goal=left?0:1;hint=two?(left?'P1 scores!':'P2 scores!'):left?'Your point!':'Coral scores';g.shake(3);
  buffer.fill(0);toss=null;finish='';botUsed=false;served=false;touchedAfterServe=false;
  for(const q of players){q.spent=q.ready=false;q.slide=0}
  me.x=215;cpu.x=745;
  for(const q of players){q.vx=q.vy=0;q.y=ground-rad;q.charge=0;q.armed=false;q.lock=0}
  p={x:players[goal].x,y:174,vx:0,vy:0};hits=0;trail.length=0;shot='';botCharge=false
 }
 function update(dt){
  time+=dt;
  if(callout&&(callout.ttl-=dt)<=0)callout=null;
  // Net sway spring-damper physics
  netVel+=(-175*netBend-8.5*netVel)*dt;
  netBend=clamp(netBend+netVel*dt,-24,24);
  for(let i=sandPuffs.length-1;i>=0;i--){
   const s=sandPuffs[i];
   s.ttl-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=340*dt;s.r+=dt*4.5;
   if(s.ttl<=0||s.y>ground+12)sandPuffs.splice(i,1)
  }
  for(let i=sandMarks.length-1;i>=0;i--)if((sandMarks[i].ttl-=dt)<=0)sandMarks.splice(i,1);
  if(toss)toss.remaining-=dt;
  localPlay(me,0,dt);
  if(two)localPlay(cpu,1,dt);
  else{
  const predict=p.x+p.vx*.17;
  const setting=toss&&toss.q===cpu;
  if(!botUsed&&!cpu.spent&&a>=2&&a>=b-1&&!hits&&goal===1)cpu.ready=true;
  // Commit to a read on a power shot. A disguised drop can beat a deep guard.
  const read=toss&&toss.q===me||finish&&p.x<(finish==='DROP'?556:748);
  const target=setting?toss.x:read?(botBias>0?835:570):p.x>(shot?565:460)?clamp(predict+botBias,541,890):shot?710+botBias*1.6:689;
  move(cpu,clamp((target-cpu.x)/43,-1,1),dt);
  charge(cpu,botCharge,dt);
  }
  if(wait>0){
   wait-=dt;
   if(wait<=0){p.vx=goal===0?128:two?-128:-103;botBias=8;served=true;touchedAfterServe=false}
   if(wait<=0&&(a===7||b===7))g.over(two?(a===7?'Player 1 wins!':'Player 2 wins!'):a===7?'Match won':'Coral wins','Final score  '+a+' – '+b);
   return
  }
  if(!two&&toss&&toss.q===cpu&&toss.remaining<.57&&toss.remaining>0&&cpu.y===ground-rad){
   botCharge=true;jump(cpu)
  }
  if(!two&&!cpu.ready&&!toss&&p.x>515&&cpu.y===ground-rad&&p.vy>0){
   const attack=hits>0&&hits%3===0;
   if(attack&&p.y<178&&p.y+p.vy*.37+62>207&&Math.abs(p.x+p.vx*.32-cpu.x)<105){
    botCharge=true;jump(cpu)
   }else if(p.vy>105&&p.y>171&&p.y<285&&Math.abs(p.x-cpu.x)<106){
    botCharge=false;jump(cpu)
   }
  }
  trail.push({x:p.x,y:p.y,shot,combo:!!finish});if(trail.length>22)trail.shift();
  const prevY=p.y,prevX=p.x;
  p.vy+=902*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.x<r||p.x>960-r){
   p.x=clamp(p.x,r,960-r);p.vx*=-.88;g.fx('hit')
  }
  if(p.y<r){p.y=r;p.vy=Math.abs(p.vy)*.72;g.fx('hit')}
  if(p.y>net-r&&Math.abs(p.x-480)<r+6){
   const hitDir=prevX<480?1:-1;
   netVel+=hitDir*clamp(Math.abs(p.vx)*.52+170,170,440);
   netHitY=clamp(p.y,net,ground-18);
   g.ring?.(480,netHitY,'#fff3cc',44);
   g.note?.(48,.11,'triangle',.2);
   if(prevY<=net-r){p.y=net-r;p.vy=-Math.abs(p.vy)*.73;p.vx+=p.x<480?-50:50}
   else{p.x=480+Math.sign(prevX-480||1)*(r+6);p.vx=Math.sign(p.x-480)*Math.abs(p.vx)*.79}
   g.fx('hit')
  }
  if((prevX<480)!==(p.x<480)){
   players[Number(p.x>=480)].spent=false;
   toss=null
  }
  for(const q of players){
   const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
   if(q.lock>0||(q.team?p.x<480:p.x>=480))continue;
   if(q.ready&&q.y===ground-rad&&p.vy>0&&p.y>=ground-2*rad-r&&Math.abs(dx)<=104){
    if(q.team)botUsed=true;
    setBall(q,q.team?-1:1,dx);break
   }
   if(d>r+rad||dy>10||p.vy<q.vy-35)continue;
   const dir=q.team?-1:1,offset=dx/(rad+r);
   p.y=q.y-Math.sqrt(Math.max(0,(rad+r)**2-dx*dx))-.1;
   q.lock=.21;
   const save=shot!=='';
   const combo=toss&&toss.q===q;
   toss=null;finish='';shot='';q.ready=false;touchedAfterServe=true;
   if(q.armed&&p.y<261)strike(q,dir,combo);
   else{
    p.vx=clamp(dir*(q.team&&!two?269:303)+offset*275+q.vx*.28,-549,549);
    p.vy=-(q.y<382?553:592)-Math.max(0,-q.vy)*.155;
    if(save){g.popup(p.x,p.y-27,'DIG!','#fff');g.ring?.(p.x,p.y,'#fff',52);g.note?.(64,.11,'triangle',.18)}
    else g.note?.(55+Math.min(14,hits),.09,'sine',.14)
   }
   if(!finish)botBias=rand(-75,100)*(1+Math.min(.9,Math.max(0,b-a)*.24+hits*.06));g.fx('hit');g.burst(p.x,p.y,q.team?'#ff9c6a':'#64faff',7);g.shake(1.5);
   if(two)hits++;
   else if(!q.team){hits++;points+=shot||save?15:5;g.score(points);if(!shot&&!save)g.popup(p.x,p.y-15,'+5','#fff8b3')}
  }
  if(p.y>ground-r)win(p.x>480)
 }
 function drawPalms(){
  for(const s of [-1,1]){
   const bx=480+s*444,by=394;
   const sway=Math.sin(time*1.45+s*1.2)*11;
   const topX=480+s*358+sway,topY=174+Math.abs(sway)*.15;
   const ctrlX=480+s*386+sway*.5,ctrlY=272;
   // Curved segmented palm trunk silhouette
   c.save();c.strokeStyle='#4a234c';c.lineWidth=17;c.lineCap='round';
   c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(ctrlX,ctrlY,topX,topY);c.stroke();
   c.strokeStyle='#63315d';c.lineWidth=6;
   c.beginPath();c.moveTo(bx-s*3,by);c.quadraticCurveTo(ctrlX-s*3,ctrlY,topX-s*2,topY);c.stroke();
   // Coconuts
   for(const [cx,cy] of [[-7,6],[5,8],[0,12]])D(topX+cx,topY+cy,5.5,'#371a3b');
   // Swaying tropical palm fronds
   for(let j=0;j<9;j++){
    const fSway=Math.sin(time*2.2+j*.75+s)*.09;
    at(topX,topY,j*.54-2.95+fSway,()=>{
     P('#3d1f49',0,0,58,-19,98,-1,136,41,85,18,62,9,38,5);
     P('#5b2e5e',4,-2,55,-16,88,-4,56,-6)
    })
   }
   c.restore()
  }
 }
 function drawNet(){
  const bx=480+netBend;
  // Post shadow on sand
  D(482+netBend*.2,453,28,'#652d6859',6);
  // Woven net mesh flexing with netBend
  c.save();
  const topX=480+netBend*.65;
  c.beginPath();
  c.moveTo(topX-7,net+10);c.quadraticCurveTo(bx-10,netHitY,474,ground);
  c.lineTo(486,ground);c.quadraticCurveTo(bx+10,netHitY,topX+7,net+10);
  c.closePath();
  c.fillStyle='rgba(36,24,58,0.48)';c.fill();
  // Diagonal diamond twine mesh
  c.strokeStyle='rgba(255,238,215,0.52)';c.lineWidth=1.2;
  for(let y=net+14;y<ground-6;y+=14){
   const u=(y-net)/(ground-net);
   const cx=480+netBend*Math.sin(u*pi);
   L('rgba(255,236,204,0.45)',1.2,cx-6,y,cx+6,y+10);
   L('rgba(255,236,204,0.45)',1.2,cx+6,y,cx-6,y+10)
  }
  // Curved center stanchion post
  c.strokeStyle='#2f2042';c.lineWidth=9;c.beginPath();
  c.moveTo(topX,net+2);c.quadraticCurveTo(bx,netHitY,480,ground);c.stroke();
  c.strokeStyle='#917a91';c.lineWidth=2.5;c.beginPath();
  c.moveTo(topX-2,net+4);c.quadraticCurveTo(bx-2,netHitY,478,ground-4);c.stroke();
  // Top red-and-white striped antenna + crisp white tape
  for(let i=0;i<3;i++)R(topX-2,net-24+i*7,4,4,i%2?'#fff':'#ff4f5a');
  rr(c,topX-12,net-5,24,14,4,'#fff','#332248',1.5);
  for(let i=0;i<8;i++){
   const u=(i+.5)/8,cx=480+netBend*Math.sin(u*pi);
   R(cx-4,289+i*19,8,6,'#ff9551')
  }
  c.restore()
 }
 function draw(){
  R(0,0,960,540,G(0,327,'#552f8c','#e56a85','#ffaf6b','#ffe1a1'));
  // Radiating sunset sunbeams
  c.save();c.translate(480,235);
  for(let i=0;i<10;i++){
   const ang=i*pi/5+time*.06;
   P('rgba(255,235,175,0.065)',0,0,Math.cos(ang)*480,Math.sin(ang)*260,Math.cos(ang+.14)*480,Math.sin(ang+.14)*260)
  }
  c.restore();
  D(480,235,138,'#ffca7444');D(480,235,114,'#ffe39252');
  D(480,235,98,G(135,327,'#fff9cc','#ffc170'));
  for(let i=0;i<10;i++)rr(c,(i*143+time*8)%1100-140,58+i*17,111+i*6,5,3,'#ffefd459');
  // Distant sunset seagulls
  for(let i=0;i<4;i++){
   const gx=(i*240+time*(22+i*4))%1040-40,gy=88+i*22+Math.sin(time*2+i)*8,wing=Math.sin(time*6+i*2)*4;
   L('#4c265399',1.8,gx-9,gy+wing,gx-3,gy-2,gx,gy+1,gx+3,gy-2,gx+9,gy+wing)
  }
  // Distant tropical islands
  P('#9f4b7899',0,310,0,247,97,258,174,289,256,274,362,310);
  P('#87437899',629,310,741,266,806,286,881,246,960,274,960,310);
  // Ocean water with shimmering golden sunset reflections
  R(0,310,960,148,G(310,458,'#b56586','#3a89a6','#2fa8b0'));
  for(let j=0;j<20;j++){
   const x=480+Math.sin(time*1.9+j*2.1)*(18+j*1.5);
   const w=196-j*7.5+Math.sin(time*3.2+j)*14;
   R(x-w/2,311+j*4.3,w,2.8,j%2?'#fff0c2c4':'#ffc98aa8')
  }
  for(let j=0;j<35;j++)R(195+Math.sin(j*156)*280+Math.cos(time*2+j)*15,312+(j*91)%80,45+j*2,2.5,'#ffc79270');
  // Animated shoreline surf foam
  R(0,394,960,146,G(394,540,'#ffe3a6','#f7ad6b','#d0715a'));
  const foamY=394+Math.sin(time*2.2)*2.5;
  R(0,foamY-2,960,5,'#fff5dfcc');
  for(let i=0;i<16;i++)D(30+i*62+Math.sin(time+i)*8,foamY+2,22,'#fff7e688',3.5);
  drawPalms();
  // Court boundary line & dive/landing marks on sand
  R(0,452,960,5,'#fff4da');
  for(const m of sandMarks)D(m.x,ground+1,m.w*.5,'rgba(176,94,65,'+(m.ttl*.22)+')',4);
  drawNet();
  // Sand puff bursts
  for(const s of sandPuffs){
   c.save();c.globalAlpha=clamp(s.ttl/s.maxTtl,0,1)*.85;
   D(s.x,s.y,s.r,s.col,s.r*.72);c.restore()
  }
  for(const q of players){
   const color=q.team?'#ff603c':'#16c7e6';
   D(q.x,457,34-(420-q.y)*.07,'#492b594c',7);
   if(q.ready&&q.y===ground-rad){
    const x=q.x,l=Math.max(q.team?485:3,x-104),h=Math.min(q.team?957:475,x+104);
    L('#124352',9,l,446,h,446);L(mint,5,l,446,h,446);
    for(const v of [l,h])P(mint,v-7,433,v+7,433,v,442)
   }
   if(q.charge>0&&q.vy<245){
    const ring=q.armed?42+Math.sin(24*time)*2:42;
    D(q.x,q.y,ring,null,ring,'#3a1b4cab',8);
    c.beginPath();c.arc(q.x,q.y,ring,-pi/2,pi*(2*q.charge-.5));
    c.strokeStyle=q.armed?gold:'#fff';c.lineWidth=5;c.stroke();
    if(q.armed)for(let i=0;i<6;i++){
     at(q.x,q.y,i*pi/3+time*3,()=>P(gold,45,-4,54,0,45,4))
    }
   }
   at(q.x,q.y,q.vx*.00038,()=>{
    if(q.slide>0){const k=q.slide/.27;c.translate(0,k*11);c.scale(1+.42*k,1-.32*k)}
    for(let s of [-1,1])D(17*s,27,12,'#272242',7);
    D(0,0,rad,color,rad,'#321d49',3);
    rr(c,-26,-17,52,31,13,'#222346');
    for(let s of [-1,1])D(10*s+(q.team?-5:5),-3,4,'#fff',7);
    rr(c,-29,-24,58,7,4,q.armed?gold:'#fffbde')
   })
  }
  if(toss&&toss.remaining>0){
   const {x,remaining:t,q}=toss;
   const now=t<=.78&&t>.31,ink=now?gold:mint;
   for(let f=.09;f<1;f+=.09){
    const t1=t*f;
    D(p.x+p.vx*t1,p.y+p.vy*t1+451*t1*t1,3,ink)
   }
   D(x,203,28,'#19224c55',28,'#2a214db5',7);
   D(x,203,28,null,28,ink,3);
   D(x,451,36,'#24245466',7,ink,3);
   if(q.y===ground-rad&&(!q.team||two)){
    const label=now?'JUMP!':Math.abs(q.x-x)>40?(q.x<x?'MOVE →':'← MOVE'):'READY';
    rr(c,x-55,279,110,35,11,'#18183bef');
    T(label,x,297,20,ink);
    L(ink,4,x-47,312,x-47+94*clamp(1-(t-.78)/.65,0,1),312)
   }
  }
  D(p.x,459,19,'#47204c55',5);
  // Aerodynamic spike velocity ribbon trail
  if(trail.length>2){
   for(let i=1;i<trail.length;i++){
    const f=i/trail.length,t0=trail[i-1],t1=trail[i];
    const col=t1.combo?'rgba(118,255,232,'+(f*.62)+')':t1.shot==='SPIKE'?'rgba(255,160,55,'+(f*.68)+')':t1.shot==='DROP'?'rgba(255,223,88,'+(f*.58)+')':toss?'rgba(180,255,243,'+(f*.45)+')':'rgba(255,248,222,'+(f*.32)+')';
    c.strokeStyle=col;c.lineWidth=(t1.shot?24:14)*f;c.lineCap='round';
    c.beginPath();c.moveTo(t0.x,t0.y);c.lineTo(t1.x,t1.y);c.stroke()
   }
  }
  if(shot||toss)D(p.x,p.y,24,finish||toss?mint+'bb':gold+'bb');
  at(p.x,p.y,time*(shot?9:2.5)+p.x*.011,()=>{
   D(0,0,r,'#fffdf0',r,'#382658',2);
   for(let i=0;i<3;i++){
    c.rotate(pi*2/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,2,16,-7);
    c.arc(0,0,17,-.41,.35);c.quadraticCurveTo(13,12,0,0);
    c.fillStyle=i===0?'#368af2':'#ffad38';c.fill()
   }
  });
  // Crisp SPIKE! / ACE! / DIVE SET! animated callout
  if(callout){
   const a=clamp(callout.ttl*3,0,1)*clamp((callout.maxTtl-callout.ttl)*10,0,1);
   const lift=(1-callout.ttl/callout.maxTtl)*16;
   c.save();c.globalAlpha=a;
   rr(c,325,74-lift,310,56,14,'rgba(18,16,44,0.9)',callout.col,2.5);
   T(callout.text,480,96-lift,24,callout.col);
   T(callout.sub,480,117-lift,12,'#fff3db');
   c.restore()
  }
  badge((two?'P1   ':'YOU  ')+a,17,145,'#83ecff');badge((two?'P2   ':'CORAL  ')+b,795,147,'#ffb182');
  badge(hits>=3?'RALLY   '+hits:'FIRST TO SEVEN',381,198);
  for(const q of players){
   if(q.team&&!two)continue;
   const x=q.team?828:132,col=q.ready?mint:q.spent?'#493455ad':'#18193dee';
   const key=q.team?'↓':two?'S':'↓ / S';
   rr(c,x-114,472,228,56,16,col,q.ready?'#133d50':mint);
   T(q.spent?'SET USED':key+'   '+(q.ready?'SET READY':'SET'),x,501,22,q.ready?'#142443':q.spent?'#ffedd9':mint)
  }
  const tip=two?'P1  A W D     •     P2  ← ↑ →':me.ready?'Stay low · Catch inside the mint bar':toss&&toss.q===me?'Hold jump on gold · Pull back to drop':'Tap Set to toss · Hold jump to spike';
  const w=two?380:570;
  rr(c,476-w/2+(two?0:114),479,w,43,13,'#18193de3');
  T(tip,two?476:590,501,two?21:23,gold);
  if(wait>0){
   badge(hint,366,228,'#ffebac',112);
   if(goal===0||two){
    const dir=goal===0?1:-1;
    for(let i=1;i<=7;i++)D(p.x+i*12*dir,p.y+4*i*i,3,'#fff9');
    D(p.x+84*dir,453,20,'#fff5',6,'#fff',2)
   }
  }
 }
 const game={draw,update,cancel(){grips.fill(null);buffer.fill(0)},key(k){
  if(k==='ArrowDown'||k==='KeyS')toggle(two&&k==='ArrowDown'?1:0);
  if(k==='ArrowUp')buffer[two?1:0]=.15;
  if(k==='KeyW'||action(k))buffer[0]=.15
 }};
 if(two)game.touch=grab;
 else game.pointer=(type,x,y)=>grab(type,x,y,0);
 return game
}

// === fourInLine ===
function fourInLine(g){
 const c=g.ctx,{base,side,circle,bead,inside,path}=tacticsArt(g,'#1e2559');
 const local=g.mode===3,human=()=>local||turn===1;
 const board=Array(42).fill(0),color=['','#ff566f','#ffc947'],segments=[],columns=[3,2,4,1,5,0,6];
 for(let i=0;i<42;i++)for(let [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
  if(i%7+3*dx>=0&&i%7+3*dx<7&&Math.floor(i/7)+3*dy<6)
   segments.push([i,i+dx+dy*7,i+2*dx+14*dy,i+3*dx+21*dy])
 }
 let aim=3,hoverX=276+68*3,turn=1,drop=null,delay=0,finish='',result=[],turns=0,t=0;
 const empty=col=>{for(let i=35+col;i>=0;i-=7)if(!board[i])return i;return -1};
 const moves=[],mint='#79ffdb';
 let coach=false,hint=null,lines=[];
 const pop=[false,true,true];
 let eject=false,lastPop=-1;
 // Actions 0–6 are drops, 7–13 pull the bottom piece out of a stack.
 function options(p){
  const choices=columns.filter(col=>!board[col]);
  if(pop[p])for(const col of columns)if(board[35+col]===p)choices.push(7+col);
  return choices
 }
 function apply(a,p){
  if(a<7){
   const i=empty(a);board[i]=p;return i
  }
  const i=28+a;
  for(let n=i;n>6;n-=7)board[n]=board[n-7];
  board[i%7]=0;pop[p]=false;
  return i
 }
 function revert(a,p,i){
  if(a<7){board[i]=0;return}
  for(let n=i%7;n<i;n+=7)board[n]=board[n+7];
  board[i]=p;pop[p]=true
 }
 const complete=p=>segments.filter(line=>line.every(n=>board[n]===p));
 const threats=p=>columns.filter(col=>{
  const i=empty(col);
  return i>=0&&segments.some(line=>line.every(n=>n===i||board[n]===p))
 });
 // The mover wins a simultaneous pair of lines. Saving a pop has positional value.
 function search(p,depth,lo,hi){
  let v=18*(Number(pop[2])-Number(pop[1])),won=0;
  for(const line of segments){
   const a=board[line[0]],b=board[line[1]],d=board[line[2]],e=board[line[3]];
   const sum=a+b+d+e,filled=!!a+!!b+!!d+!!e;
   if(!filled)continue;
   const owner=sum===filled?1:sum===filled*2?2:0;
   if(!owner)continue;
   if(filled===4){
    if(owner!==p)return (owner===2?1:-1)*(100000+depth);
    won=(owner===2?1:-1)*(100000+depth)
   }else v+=(owner===2?1:-1)*(filled===3?55:filled===2?7:1)
  }
  if(won)return won;
  if(!depth)return v;
  const choices=options(p);
  if(!choices.length)return 0;
  let best=p===1?Infinity:-Infinity;
  for(const a of choices){
   const i=apply(a,p),value=search(3-p,depth-1,lo,hi);
   revert(a,p,i);
   if(p===2){best=Math.max(best,value);lo=Math.max(lo,best)}
   else {best=Math.min(best,value);hi=Math.min(hi,best)}
   if(hi<=lo)break
  }
  return best
 }
 function choose(p,depth,noise){
  let best=-Infinity,pick;
  for(const a of options(p)){
   const i=apply(a,p);
   const value=(p===2?1:-1)*search(3-p,depth,-Infinity,Infinity)+(noise?rand(0,noise):0);
   revert(a,p,i);
   if(value>best){best=value;pick=a}
  }
  return pick
 }
 function advise(){
  if(!coach||finish||drop||turn!==1)return;
  const blocks=threats(2),a=choose(1,3,0);
  aim=a%7;eject=a>=7;
  const i=apply(a,1),win=complete(1),next=threats(1);
  const tag=win.length?'Win':blocks.length?'Block':next.length>1?'Fork':next.length?'Threat':'Try';
  const paths=eject?[]:win.length?win:segments.filter(line=>line.includes(i)&&next.some(col=>line.every(n=>board[n]===1||n===empty(col))));
  hint={i,tag:(eject?'Pop · ':'')+tag,col:aim,tint:mint,paths};
  revert(a,1,i)
 }
 function toggle(){
  if(local||finish||drop||!human())return;
  coach=!coach;hint=null;eject=false;advise();g.fx('click');g.note?.(coach?72:64,.08,'sine',.14)
 }
 function togglePop(){
  if(!human()||finish||drop||!pop[turn])return;
  const available=options(turn).filter(a=>a>=7);
  if(!available.length){g.popup(480,396,'Own a bottom disc first',mint);return}
  eject=!eject;hint=null;
  if(eject&&!available.includes(aim+7))aim=available[0]-7;
  g.fx('click');g.note?.(eject?76:62,.1,'triangle',.16)
 }
 function undo(){
  if(local||finish||(!moves.length&&!drop))return;
  if(drop&&turn===1)aim=drop.a%7;
  else{
   let item;
   do{
    item=moves.pop();revert(item.a,item.p,item.i)
   }while(item.p===2)
   aim=item.a%7
  }
  lastPop=-1;drop=null;delay=0;turn=1;turns=moves.length;hint=null;eject=false;
  advise();g.fx('click');g.note?.(57,.09,'sine',.14)
 }
 function play(a){
  if(finish||drop||delay)return;
  const col=a%7;
  if(!options(turn).includes(a)){
   g.popup(276+68*col,a<7?103:455,a<7?'Full':'Pick your disc',color[turn]);return
  }
  hint=null;eject=false;
  drop={a,i:a<7?empty(col):35+col,y:54,vy:95,time:0,bounces:0};
  g.fx('click');g.note?.(turn===1?64:60,.08,'triangle',.15)
 }
 const pos=i=>[276+68*(i%7),128+68*Math.floor(i/7)];
 function settle(){
  const {a,i}=drop,[x,y]=pos(i);
  const block=!local&&turn===1&&a<7&&threats(2).includes(a);
  apply(a,turn);moves.push({a,i,p:turn});turns++;drop=null;
  g.fx('hit');g.burst(x,y,color[turn],9);
  g.note?.(58+Math.floor((5-Math.floor(i/7))*2),.1,'triangle',.18);
  if(a>=7){lastPop=t;g.burst(x,506,mint,20);g.ring?.(x,506,mint,72);g.shake(2.5);g.note?.(52,.14,'sawtooth',.16)}
  let winner=turn;
  lines=complete(turn);
  if(a>=7&&!lines.length){winner=3-turn;lines=complete(winner)}
  result=[...new Set(lines.flat())];
  if(block)g.medal(0);
  if(!local&&turn===1&&!result.length&&threats(1).length>=2)g.medal(1);
  if(result.length||!options(3-turn).length){
   finish=!result.length?'Draw':local?'Player '+winner+' wins!':winner===1?'Four in line!':'Gold takes the round';
   turn=winner;
   if(result.length){
    g.flash?.(color[turn],.22);
    result.forEach(n=>{
     const [rx,ry]=pos(n);
     g.ring?.(rx,ry,color[turn],74);
     g.burst(rx,ry,color[turn],24)
    });
    g.note?.(60,.16,'triangle',.22);g.note?.(64,.18,'triangle',.22);g.note?.(67,.22,'triangle',.24);g.note?.(72,.32,'triangle',.26)
   }
   if(result.length&&human()){
    if(!local&&a>=7&&moves.at(-1).p===1)g.medal(2);
    g.fx('clear');g.score(500*(local?1:g.mode+1)+10*(46-turns))
   }
   delay=1.9
  }else{turn=3-turn;if(!human())delay=.4;else advise()}
 }
 function update(dt){
  t+=dt;
  hoverX+=(276+68*aim-hoverX)*(1-Math.exp(-dt*22));
  if(delay>0){
   delay-=dt;
   if(delay<=0){
    delay=0;
    if(finish)g.over(finish,turns+' turns · '+moves.filter(m=>m.a>=7).length+' pops');
    else play(choose(2,[0,2,4][g.mode],[40,3,.1][g.mode]))
   }
  }else if(drop){
   drop.time+=dt;
   if(drop.a>=7){
    if(drop.time>=.48)settle()
   }else{
    drop.vy+=2950*dt;drop.y+=drop.vy*dt;
    const targetY=pos(drop.i)[1];
    if(drop.y>=targetY){
     drop.y=targetY;
     const rowPitch=53+(5-Math.floor(drop.i/7))*2;
     if(drop.bounces<2&&drop.vy>190){
      drop.bounces++;
      drop.vy=-drop.vy*(drop.bounces===1?.34:.2);
      g.note?.(rowPitch+(drop.bounces===2?5:0),.07,'triangle',drop.bounces===1?.2:.13)
     }else settle()
    }
   }
  }
 }
 function disc(x,y,p,alpha=1){
  c.save();c.globalAlpha=alpha;
  const col=color[p],deep=p===1?'#9e1837':'#b0720b',hi=p===1?'#ff9dad':'#fff0a8';
  circle(x,y+2,26,'#070b2266');
  circle(x,y,26,acFade(c,y-26,52,hi,col,deep),deep,1.5);
  circle(x,y,19,acFade(c,y-19,38,deep+'44',col,hi+'55'),'#ffffff55',1.6);
  circle(x-7,y-10,6,'#ffffff38');
  if(p===1)circle(x,y,6,'#7a163844','#ffffff80',2);
  else path([x,y-9,x+8,y,x,y+9,x-8,y],'#fff9')
  c.restore()
 }
 function button(x,w,text,on,enabled){
  rr(c,x,4,w,41,12,on?mint:'#101639',enabled?on?'#fff':'#aabaff':'#454970',1.5);
  txt(c,text,x+w/2,25,19,on?'#10214b':enabled?'#f1f5ff':'#838aad')
 }
 function playerPanel(p,x){
  if(g.compact)return;
  const active=turn===p,col=color[p];
  rr(c,x-85,118,170,258,22,'#0e1432dd',active?col:'#465382',active?2.5:1);
  if(active)acGlow(c,x,166,52,col+'33');
  circle(x,166,34,col+'18',col+'77',2);
  disc(x,166,p);
  txt(c,p===1?'CORAL':'GOLD',x,227,16,col);
  txt(c,local?'Player '+p:p===1?'You':['Casual','Tactical','Expert'][g.mode],x,258,26,'#f5f8ff');
  rr(c,x-68,300,136,43,14,pop[p]?'#11424f':'#222b49',pop[p]?mint+'55':'#ffffff14');
  txt(c,pop[p]?'1 POP LEFT':'POP USED',x,322,16,pop[p]?mint:'#99a2c2')
 }
 function drawBeveledFrame(){
  // Arcade stand legs & tabletop base
  rr(c,198,518,564,16,7,acFade(c,518,16,'#2a3b82','#121b46'),'#6786e866',1.5);
  for(const lx of [214,724]){
   rr(c,lx,112,22,412,9,acFade(c,112,412,'#3655b8','#19296b'),'#84a4ff66',1.5);
   for(const by of [140,310,486])circle(lx+11,by,4,'#8daeff','#142254',1.2)
  }
  // Drop shadow behind rack
  rr(c,230,93,500,432,24,'rgba(4,8,28,0.68)');
  // Recessed interior cavity wall
  rr(c,234,88,492,428,22,'#0a1130');
  // Subtle column guide rails inside the rack
  for(let col=0;col<7;col++){
   const x=276+68*col;
   rr(c,x-29,94,58,412,14,readyState&&col===aim?'rgba(148,184,255,0.12)':'rgba(18,28,68,0.65)')
  }
  // Placed discs rendered INSIDE the rack behind the beveled royal-blue faceplate
  for(let i=0;i<42;i++){
   if(board[i]&&!(drop?.a>=7&&drop.a%7===i%7))disc(...pos(i),board[i])
  }
  // Falling or Pop-sliding discs behind the front faceplate
  if(drop?.a>=7){
   const col=drop.a%7,x=276+68*col,phase=drop.time;
   for(let n=35+col;n>=0;n-=7){
    if(!board[n])continue;
    const offset=n>=35?100*(phase/.26)**2:68*Math.min(1,Math.max(0,(phase-.12)/.36))**2;
    disc(x,pos(n)[1]+offset,board[n])
   }
  }else if(drop){
   disc(pos(drop.i)[0],drop.y,turn)
  }else if(readyState&&!eject&&empty(aim)>=0){
   const [gx,gy]=pos(empty(aim));
   disc(gx,gy,turn,.24+.1*Math.sin(t*5));
   circle(gx,gy,24,'#0000',color[turn]+'aa',2)
  }
  // Front gleaming royal-blue Connect 4 faceplate with 42 circular cutouts (evenodd)
  c.save();
  c.beginPath();
  c.roundRect(232,86,496,434,24);
  for(let i=0;i<42;i++){
   const [x,y]=pos(i);
   c.moveTo(x+26.5,y);
   c.arc(x,y,26.5,0,Math.PI*2,true)
  }
  const plateGrad=c.createLinearGradient(232,86,728,520);
  plateGrad.addColorStop(0,'#4f7df2');
  plateGrad.addColorStop(.42,'#2850cc');
  plateGrad.addColorStop(.78,'#1b3aa3');
  plateGrad.addColorStop(1,'#132775');
  c.fillStyle=plateGrad;c.fill('evenodd');
  // Glossy diagonal specular sheen across the blue arcade cabinet
  c.clip('evenodd');
  const sheen=c.createLinearGradient(232,86,520,380);
  sheen.addColorStop(0,'rgba(255,255,255,0.20)');
  sheen.addColorStop(.5,'rgba(255,255,255,0.03)');
  sheen.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=sheen;c.fillRect(232,86,496,434);
  c.restore();
  // Outer beveled metallic edge highlight
  rr(c,232,86,496,434,24,null,'#8cb2ff',2.5);
  rr(c,236,90,488,426,21,null,'rgba(12,24,72,0.55)',2);
  // Individual sculpted hole bevel rims
  for(let i=0;i<42;i++){
   const [x,y]=pos(i);
   c.beginPath();c.arc(x,y,27,Math.PI*.15,Math.PI*.85);
   c.strokeStyle='rgba(174,208,255,0.65)';c.lineWidth=2.2;c.stroke();
   c.beginPath();c.arc(x,y,27,Math.PI*1.15,Math.PI*1.85);
   c.strokeStyle='rgba(7,15,48,0.8)';c.lineWidth=2.4;c.stroke()
  }
  // Bottom mechanical Pop-Out Release Bar
  rr(c,248,509,464,11,5,eject?mint:'#274196',eject?'#ffffff':'#7ba2ff88',1.5);
 }
 let readyState=false;
 function draw(){
  base();
  playerPanel(1,111);playerPanel(2,849);
  if(!g.compact){
   for(const [x,copy] of [[111,['Pop your own','bottom disc.']],[849,['The whole stack','slides down.']]])
    copy.forEach((line,i)=>txt(c,line,x,417+i*23,17,'#becdf9'))
  }
  const ready=!finish&&!drop&&human();
  readyState=ready;
  let status=local?'Player '+turn:turn===1?'Your turn':'Gold thinking…';
  if(drop)status=(turn===1?'Coral':'Gold')+(drop.a>=7?' pops!':' drops');
  if(eject&&!hint){
   status='Pick a stack';
   if(board[35+aim]===turn){
    const i=apply(aim+7,turn);
    if(complete(turn).length)status='Pop to win!';
    else if(complete(3-turn).length)status='Rival wins!';
    revert(aim+7,turn,i)
   }
  }
  if(!finish){
   if(!local){
    button(229,89,g.compact?'Hint':'H  Hint',coach,ready);
    button(635,96,g.compact?'Undo':'Z  Undo',false,!!(moves.length||drop))
   }
   button(326,101,eject?'Cancel':pop[turn]?(g.compact?'Pop ×1':'X  Pop'):'Used',eject,ready&&pop[turn])
  }
  txt(c,finish||(hint?hint.tag+' → '+(hint.col+1):status),finish?480:531,25,21,hint?hint.tint:color[turn]);
  // Subtle top hover ghost disc above aimed column
  if(ready&&!eject&&empty(aim)>=0){
   const bob=Math.sin(t*5.5)*3;
   acGlow(c,hoverX,62+bob,34,color[turn]+'44');
   disc(hoverX,62+bob,turn,.85);
   path([hoverX-7,83+bob*.5,hoverX,90+bob*.5,hoverX+7,83+bob*.5],color[turn],2.4)
  }
  // Column numbers & active column badge
  for(let col=0;col<7;col++){
   const x=276+68*col,active=ready&&col===aim;
   if(active&&eject)bead(x,64,15,mint);
   txt(c,col+1,x,active&&!eject?63:66,16,active?(eject?'#12273a':'#1b1024'):empty(col)<0?'#69759e':'#b6c8ff')
  }
  drawBeveledFrame();
  // Active column subtle spotlight + last move / pop / win overlays
  if(ready){
   const ax=276+68*aim;
   rr(c,ax-32,91,64,416,18,'rgba(255,255,255,0.06)',eject?mint+'99':'rgba(255,255,255,0.28)',1.5)
  }
  if(drop?.a>=7){
   const x=276+68*(drop.a%7);
   rr(c,x-31,94,62,418,20,'#79ffdb1f',mint,2)
  }
  for(let i=0;i<42;i++){
   const [x,y]=pos(i),last=moves.at(-1);
   if(!finish&&!drop&&last?.i===i&&board[i])circle(x,y,28,'#fff0','#ffffffcc',2.4);
   if(last&&last.a>=7&&last.i%7===i%7&&t-lastPop<.36)circle(x,y,28,'#fff0',mint,3.2*(1-(t-lastPop)/.36));
   if(eject&&i>=35&&board[i]===turn){
    circle(x,y,29,'#10224277',mint,i%7===aim?4:2);
    const yy=y+3*Math.sin(t*8);
    path([x-12,yy-5,x,yy+7,x+12,yy-5],mint,5)
   }
  }
  // Pulsing luminous rings & radiant beam linking the 4 winning discs
  if(lines.length){
   const pulse=.5+.5*Math.sin(t*8);
   c.save();c.lineCap='round';
   for(const list of lines){
    const ends=[...pos(list[0]),...pos(list[3])];
    path(ends,color[turn]+'44',18+pulse*6);
    path(ends,'#ffffffdd',6+pulse*2)
   }
   c.restore();
   for(const n of result){
    const [rx,ry]=pos(n);
    acGlow(c,rx,ry,42,color[turn]+'55');
    circle(rx,ry,28+pulse*4,'#ffffff18','#ffffff',3.5);
    circle(rx,ry,33+pulse*5,'#0000',color[turn],2.2)
   }
  }
  if(hint){
   c.save();c.lineCap='round';c.setLineDash([5,9]);
   for(const list of hint.paths){
    const ends=[...pos(list[0]),...pos(list[3])];
    path(ends,'#09133988',10);path(ends,hint.tint,5)
   }
   c.restore();
   const [x,y]=pos(hint.i);
   circle(x,y,26,hint.tint+'25',hint.tint,3);
   path([x-10,y-5,x,y+5,x+10,y-5],hint.tint,5)
  }
 }
 function key(k){
  if(k==='KeyZ')return undo();
  if(k==='KeyH')return toggle();
  if(k==='KeyX')return togglePop();
  if(!human()||finish||drop)return;
  if(k==='ArrowLeft'||k==='ArrowRight'){aim=(aim+(k==='ArrowLeft'?6:1))%7;g.note?.(64+aim*2,.04,'sine',.07)}
  if(/^(Digit|Numpad)[1-7]$/.test(k)){aim=Number(k.slice(-1))-1;play(aim+(eject?7:0))}
  if(['Space','Enter','ArrowDown'].includes(k))play(aim+(eject?7:0))
 }
 function pointer(type,x,y){
  if(type==='down'&&y<48){
   if(inside(x,y,229,0,89,48))toggle();
   if(inside(x,y,326,0,101,48))togglePop();
   if(inside(x,y,635,0,96,48))undo();
   return
  }
  if(!human()||finish||drop||!inside(x,y,242,48,476,473))return;
  aim=Math.floor((x-242)/68);if(type==='down')play(aim+(eject?7:0))
 }
 return {key,draw,update,pointer}
}

// === hiddenFleet ===
function hiddenFleet(g){
 const c=g.ctx,{base,chip,circle,path,inside}=tacticsArt(g,'#052d3d');
 const dirs=[[-1,0],[1,0],[0,1],[0,-1]],idx=(x,y)=>x>=0&&x<10&&y>=0&&y<10?10*y+x:-1;
 const shipNames=['CARRIER','BATTLESHIP','CRUISER','SUBMARINE','DESTROYER'];
 function generate(){
  const cells=Array(100).fill(-1),ships=[],marks=Array(100).fill(0);
  for(const length of [5,4,3,3,2]){
   const options=[];
   for(let start=0;start<100;start++)for(const [dx,dy] of [dirs[1],dirs[2]]){
    const run=Array.from({length},(_,i)=>idx(start%10+i*dx,Math.floor(start/10)+i*dy));
    if(run.every(i=>cells[i]===-1))options.push(run)
   }
   const ship=options[Math.floor(rand(0,options.length))];
   for(const k of ship)cells[k]=ships.length;ships.push(ship)
  }
  return {cells,ships,marks,lost:0,fired:0,scans:[],clear:new Set(),last:-1,ammo:2,chain:0,best:0}
 }
 // Each board records the targets of one shooter, so that player's own ships belong to the other board.
 const boards=[generate(),generate()],size=40,X=280,Y=74;
 const local=g.mode===1,player=p=>'Player '+(p+1);
 let pass=false,handoff=false;
 function ready(){
  handoff=false;hover=-1;notice='Select a square to fire';g.fx('click')
 }
 let view=0,turn=0,delay=0,t=0,hover=-1,notice='Select a square to fire',ending='';
 const point=i=>[X+(i%10+.5)*size,Y+(Math.floor(i/10)+.5)*size];
 const aqua='#60ffbe',coord=i=>'ABCDEFGHIJ'[i%10]+(1+Math.floor(i/10));
 let armed=false,pulse=null,tube=0,flight=null,missile=null,sunkBanner=null;
 const ripples=[],gold='#ffdb83';
 // A lane starts at the edge on the cursor's side of the board.
 function lane(axis,i){
  const row=axis===1,track=row?Math.floor(i/10):i%10;
  const reverse=(row?i%10:Math.floor(i/10))>=5;
  return Array.from({length:10},(_,j)=>{
   const n=reverse?9-j:j;
   return row?track*10+n:n*10+track
  })
 }
 const unknown=(b,i)=>!b.marks[i]&&!b.clear.has(i);
 function tubes(){
  if(locked()||view||!boards[turn].ammo)return;
  armed=false;tube=(tube+1)%3;
  notice=['Select a square to fire','Choose row · fire from left or right','Choose column · fire from top or bottom'][tube];
  g.fx('click');g.note?.(tube?64:55,.08,'triangle',.14)
 }
 function launch(b,line){
  const targets=line.filter(i=>unknown(b,i));
  if(!targets.length){notice='Clear lane · aim again';return}
  // Only the weapon resolves against hidden cells. The preview and AI see public data.
  const hit=targets.find(i=>b.cells[i]>=0),stop=hit??targets[targets.length-1];
  const steps=hit===undefined?10:line.indexOf(hit)+1;
  tube=0;b.ammo--;
  delay=.23+.054*steps;
  flight={line,stop,steps,duration:delay};
  notice=(!local&&turn?'Incoming torpedo':'Torpedo away')+' · '+coord(line[0]);
  g.fx('shoot');g.note?.(45,.2,'sawtooth',.14)
 }
 function launchMissile(i){
  const b=boards[turn];
  if(b.marks[i]||ending||delay)return;
  const [tx,ty]=point(i);
  const sx=(!local&&turn)?736:224,sy=442;
  delay=.32;
  missile={i,sx,sy,tx,ty,dur:.32,elapsed:0,trail:[]};
  notice=(!local&&turn?'Incoming salvo':'Missile away')+' · '+coord(i);
  g.fx('shoot');g.note?.(50,.18,'sawtooth',.14)
 }
 function pickLane(b){
  const options=[];
  for(let i=0;i<10;i++)for(const line of [lane(1,i*10),lane(1,i*10+9),lane(2,i),lane(2,90+i)]){
   const open=line.filter(k=>unknown(b,k));
   if(!open.length)continue;
   let value=open.length+rand(0,2);
   for(const s of b.scans)if(s.left){
    const free=s.cells.filter(k=>unknown(b,k));
    value+=9*s.left*open.filter(k=>free.includes(k)).length/free.length
   }
   options.push({line,value})
  }
  return options.sort((a,z)=>z.value-a.value)[0].line
 }
 const locked=()=>handoff||ending||delay||(!local&&turn);
 const center=i=>idx(clamp(i%10,1,8),clamp(Math.floor(i/10),1,8));
 const area=i=>[-11,-10,-9,-1,0,1,9,10,11].map(d=>i+d);
 function refresh(b){
  for(const s of b.scans){
   s.left=s.cells.filter(k=>!b.marks[k]&&b.cells[k]>=0).length;
   if(!s.left)for(const k of s.cells)if(!b.marks[k])b.clear.add(k)
  }
 }
 function toggle(){
  if(locked()||view||boards[turn].scans.length===2)return;
  tube=0;armed=!armed;notice=armed?'Select a 3×3 area':'Select a square to fire';g.fx('click');g.note?.(armed?74:62,.09,'sine',.15)
 }
 function ping(b,i,cpu=false){
  const at=center(i),cells=area(at);
  if(b.scans.some(s=>s.at===at)||!cells.some(k=>!b.marks[k]&&!b.clear.has(k))){
   notice='Choose a new area';return
  }
  const scan={at,cells};
  b.scans.push(scan);refresh(b);armed=false;pulse={at,b,time:t};
  notice=cpu?'Enemy sonar · '+coord(at):coord(at)+' · '+scan.left+' unhit '+(scan.left===1?'square':'squares');
  delay=.85;g.fx('click');g.note?.(81,.24,'sine',.18);g.ring?.(...point(at),aqua,115)
 }
 function select(){
  if(locked()||view||hover<0)return;
  const b=boards[turn];
  if(tube)launch(b,lane(tube,hover));
  else if(armed)ping(b,hover);
  else if(b.clear.has(hover))notice='Clear water · aim again';
  else if(b.marks[hover])notice='Already fired here';
  else launchMissile(hover)
 }
 function fire(i,torpedo=false){
  const b=boards[turn];
  if(b.marks[i]||ending||delay)return;
  const id=b.cells[i],hit=id!==-1,[px,py]=point(i);
  b.last=i;b.fired++;b.marks[i]=hit?2:1;refresh(b);
  const sunk=hit&&b.ships[id].every(k=>b.marks[k]>=2);
  if(torpedo&&hit){g.burst(px,py,gold,16);if(!turn&&!local)g.medal(0)}
  if(!hit){
   b.chain=0;
   g.burst(px,py,'#8be4ff',12);
   g.ring?.(px,py,'#64dcff',54);
   ripples.push({x:px,y:py,age:0,maxAge:.95});
   g.note?.(50,.12,'sine',.19)
  }
  if(sunk){
   b.ammo++;b.best=Math.max(b.best,++b.chain);
   if(!local&&!turn&&torpedo)g.medal(1);
   b.lost++;b.ships[id].forEach(k=>b.marks[k]=3);
   const enemyKill=!local&&turn;
   sunkBanner={
    title:shipNames[id]+' SUNK!',
    sub:enemyKill?'ENEMY DESTROYED YOUR '+shipNames[id]:'SHIP SUNK! · +1 TORPEDO EARNED',
    col:enemyKill?'#ff756b':'#ffda6b',ttl:2.1,maxTtl:2.1
   };
   g.ring?.(px,py,'#ffdf74',112);
   g.note?.(55,.15,'triangle',.22);g.note?.(62,.22,'triangle',.24)
  }
  g.fx(sunk?'boom':hit?'hit':'click');
  if(hit){
   g.shake(sunk?6:4);
   g.burst(px,py,'#ff7f36',sunk?28:22);
   g.ring?.(px,py,'#ff7830',sunk?74:56);
   g.hitstop?.(sunk?.05:.03);
   g.flash?.('#ff853d',sunk?.24:.13);
   g.note?.(sunk?40:46,.18,'sawtooth',.2)
  }
  notice=local?(sunk?'Ship sunk · fire again':hit?'Hit · fire again':'Miss · switch players'):
   (turn?'Enemy ':'You ')+(sunk?'sank a ship':hit?'hit · fire again':'missed');
  if(sunk)notice=(!local&&turn?'Enemy sank a ship':'Ship sunk')+' · +1 torpedo';
  const points=f=>f.marks.filter(x=>x>=2).length*30+f.lost*100+(f.lost===5?(100-f.fired)*10:0);
  if(local)g.score(Math.max(...boards.map(points)));
  else if(!turn)g.score(points(b));
  if(b.lost===5){
   ending=local?player(turn)+' wins!':turn?'Your fleet was sunk':'Ocean secured';
   if(!local&&!turn&&b.best>=2)g.medal(2);
   notice=ending
  }
  if(!hit){if(local)pass=true;else turn=1-turn}
  delay=ending?1.3:.7
 }
 function ai(){
  const b=boards[1],{marks,clear,scans}=b,around=[];
  const open=i=>marks[i]===0&&!clear.has(i);
  // Hunt from public hits, then the densest sonar return. Never consult hidden positions.
  const contacts=scans.filter(s=>s.left).sort((a,z)=>z.left/z.cells.filter(open).length-a.left/a.cells.filter(open).length);
  marks.forEach((v,i)=>{
   if(v!==2)return;
   for(const [dx,dy] of dirs){
    const j=idx(i%10+dx,Math.floor(i/10)+dy);if(open(j))around.push(j)
   }
  });
  if(!around.length&&!contacts.length&&scans.length<2&&b.fired>=scans.length*18){
   const zones=marks.flatMap((_,i)=>i===center(i)&&area(i).every(open)?[i]:[]);
   if(zones.length){ping(b,zones[Math.floor(rand(0,zones.length))],true);return}
  }
  if(b.ammo&&!around.length){launch(b,pickLane(b));return}
  const choices=around.length?around:contacts.length?contacts[0].cells.filter(open):marks.flatMap((_,i)=>open(i)?[i]:[]);
  launchMissile(choices[Math.floor(rand(0,choices.length))])
 }
 function update(dt){
  t+=dt;if(pulse&&t-pulse.time>=.85)pulse=null;
  if(sunkBanner&&(sunkBanner.ttl-=dt)<=0)sunkBanner=null;
  for(let i=ripples.length-1;i>=0;i--)if((ripples[i].age+=dt)>=ripples[i].maxAge)ripples.splice(i,1);
  if(missile){
   missile.elapsed+=dt;
   const p=clamp(missile.elapsed/missile.dur,0,1);
   const mx=missile.sx+(missile.tx-missile.sx)*p;
   const my=missile.sy+(missile.ty-missile.sy)*p-115*Math.sin(Math.PI*p);
   missile.trail.push([mx,my]);if(missile.trail.length>14)missile.trail.shift()
  }
  if(delay>0&&(delay-=dt)<=0){
   delay=0;
   if(missile){
    const targetIdx=missile.i;missile=null;
    fire(targetIdx,false);return
   }
   if(flight){
    const {line,stop,steps}=flight,b=boards[turn];flight=null;
    for(const k of line.slice(0,steps))if(k!==stop&&unknown(b,k))b.clear.add(k);
    fire(stop,true);return
   }
   if(ending){
    const b=boards[local?turn:0];
    g.over(ending,b.lost+' ships sunk in '+b.fired+' shots');return
   }
   if(local){
    if(pass){
     // Clear the radar before the device changes hands. No fleet is drawn until explicit confirmation.
     handoff=true;pass=false;turn=1-turn;view=0;hover=-1
    }
    return
   }
   if(view!==turn){view=turn;notice=turn?'Incoming fire…':'Select a square to fire';delay=turn?.56:0}
   else if(turn)ai()
  }
 }
 function change(){
  if(handoff||ending||delay||(!local&&turn))return;
  view=1-view;hover=-1;armed=false;tube=0;
  notice=view?(local?'Your private fleet':'Your fleet'):'Select a square to fire';g.fx('click')
 }
 function pointer(type,x,y){
  hover=idx(Math.floor((x-X)/size),Math.floor((y-Y)/size));
  if(type!=='down'||delay||ending||(!local&&turn))return;
  if(handoff){if(inside(x,y,350,309,260,55))ready();return}
  if(inside(x,y,225,482,117,48))toggle();
  else if(inside(x,y,352,482,256,48))tubes();
  else if(inside(x,y,618,482,117,48))change();
  else if(hover>=0)select()
 }
 function key(k){
  if(handoff){if(k==='Enter')ready();return}
  if(locked())return;
  if(k==='KeyV'){change();return}
  if(view)return;
  if(k==='KeyS'){toggle();return}
  if(k==='KeyT'){tubes();return}
  const d={ArrowLeft:0,ArrowRight:1,ArrowDown:2,ArrowUp:3}[k];
  if(d!==undefined){
   if(hover<0){hover=44;return}
   const [dx,dy]=dirs[d];hover=idx((hover%10+dx+10)%10,(Math.floor(hover/10)+dy+10)%10)
  }else if(k==='Enter'||k==='Space'){
   if(hover<0)hover=44;else select()
  }
 }
 function manifest(x,title,b,color){
  if(g.compact)return;
  rr(c,x-94,90,188,364,18,'rgba(4,20,34,0.88)',color+'55',1.5);
  txt(c,title,x,114,15,color);
  txt(c,(5-b.lost)+' / 5 AFLOAT',x,140,18,'#edfbff');
  path([x-74,158,x+74,158],'#56e3b633',1);
  b.ships.forEach((ship,i)=>{
   const y=184+i*42,sunk=b.marks[ship[0]]===3,ink=sunk?'#556878':color;
   const l=x-74,w=ship.length*20,r=l+w;
   // Ship silhouette class hull (Carrier, Battleship, Cruiser, Sub, Destroyer)
   if(i===0){
    path([l,y-8,r-6,y-8,r,y-3,r,y+3,r-6,y+8,l,y+8],ink+'cc');
    rr(c,l+22,y-12,18,5,1,ink);
    path([l+6,y,r-12,y],'#041826aa',1.5)
   }else if(i===3){
    rr(c,l,y-6,w,12,6,ink+'cc');
    rr(c,l+w*.42,y-11,12,6,2,ink)
   }else{
    path([l,y-6,r-12,y-6,r,y,r-12,y+6,l,y+6,l+4,y],ink+'cc');
    rr(c,l+w*.34,y-10,12,5,1.5,ink)
   }
   // Per-cell hull status pips (show hits on visible fleet or sunk ships)
   ship.forEach((k,j)=>{
    const hitCell=b.marks[k]>=2;
    const showDmg=sunk||(b===boards[1-(local?turn:0)]&&hitCell);
    circle(l+10+j*20,y,3.5,sunk?'#ff6f5c':showDmg?'#ff9848':'#041a2b',sunk?'#ffd28c':ink,1)
   });
   if(sunk)path([l-3,y+9,r+3,y-9],'#ff6e5e',2.4);
   txt(c,shipNames[i].slice(0,3),x+67,y-5,10,sunk?'#ff8676':'#9ac6df');
   txt(c,ship.length,x+67,y+7,13,ink)
  });
  path([x-74,394,x+74,394],'#56e3b640',1);
  txt(c,b.fired+' SHOTS  ·  '+b.ammo+' TORPS',x,420,13,'#9bbfdd')
 }
 function wake(line,count,preview){
  const [x,y]=point(line[0]),[u,v]=point(line[1]);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.translate(-20,0);
  const distance=preview?400:(count-.5)*40;
  const water=c.createLinearGradient(0,0,Math.max(1,distance),0);
  water.addColorStop(0,'#ffc35e0d');water.addColorStop(1,preview?'#ffca5044':'#ffdf86b3');
  c.fillStyle=water;c.fillRect(0,-16,distance,32);
  path([0,0,distance,0],'#ffdf8688',2);
  if(preview){
   for(let k=0;k<10;k++){
    const p=14+40*k+5*Math.sin(t*7);
    path([p,-7,p+7,0,p,7],gold,2)
   }
  }else{
   for(let j=1;j<13&&distance>j*7;j++)circle(distance-j*7,Math.sin(j*5+t*22)*6,1+j%3,'#fff4ceac');
   circle(distance,0,12,'#ffaf5566');path([distance+13,0,distance-8,-6,distance-5,0,distance-8,6],'#fff7e1')
  }
  c.restore()
 }
 function hulls(b){
  for(const ship of b.ships){
   const sunk=b.marks[ship[0]]===3;
   if(!view&&!sunk)continue;
   const [x,y]=point(ship[0]),len=(ship.length-1)*40,ink=sunk?'#ffc48a':'#82f2ff';
   c.save();c.translate(x,y);if(ship[1]-ship[0]===10)c.rotate(Math.PI/2);
   path([-15,-12,len,-12,len+16,0,len,12,-15,12,-11,0],sunk?'#572835':'#0c475d');
   path([-15,-12,len,-12,len+16,0,len,12,-15,12,-11,0,-15,-12],ink,2);
   ship.forEach((k,j)=>{
    if(b.marks[k]<2){
     circle(j*40,0,6,'#296e87',ink,2);path([j*40,0,j*40+10,0],ink,3)
    }else for(const d of [-1,1])path([j*40-7,-7*d,j*40+7,7*d],sunk?ink:'#ff8898',4)
   });
   c.restore()
  }
 }
 function draw(){
  base();
  if(handoff){
   rr(c,265,104,430,322,24,'#051929','#2ce6a288',2);
   for(let i=1;i<=3;i++)circle(480,170,i*15,'#3cffb214','#4dffb877',1.5);
   c.save();c.translate(480,170);c.rotate(t*1.6);
   c.beginPath();c.moveTo(0,0);c.arc(0,0,45,-0.5,0);c.closePath();
   c.fillStyle='rgba(72,255,180,0.28)';c.fill();
   path([0,0,45,0],'#68ffc4',2);c.restore();
   circle(477,146,4,'#8effd8');circle(495,178,4,'#8effd8');
   txt(c,'Pass to '+player(turn),480,247,30,'#f2fbff');
   txt(c,'Both fleets are hidden',480,280,17,'#a1cee6');
   chip(350,309,260,55,player(turn)+' ready',true);
   txt(c,'Tap to begin your turn',480,390,15,'#89b4d3');
   return
  }
  const target=local?turn:0,b=boards[view?1-target:target];
  manifest(114,local?player(1-turn).toUpperCase():'ENEMY FLEET',boards[target],'#ffac87');
  manifest(846,local?player(turn).toUpperCase():'YOUR FLEET',boards[1-target],'#63e8ff');
  const show=!view||!local,aim=hover>=0&&!view&&!locked();
  rr(c,X-6,Y-6,412,412,10,'#031826','#33c99b88',2);
  const title=local?player(turn)+(view?'  ·  Private fleet':'  ·  Radar'):view?'YOUR FLEET':'ENEMY WATERS';
  txt(c,title+'    ·    '+(5-b.lost)+(b.lost===4?' ship':' ships'),480,15,18,view?'#84faff':'#ffae87');
  for(let i=0;i<10;i++){txt(c,i+1,254,Y+i*size+20,14,'#86dfc1');txt(c,'ABCDEFGHIJ'[i],X+i*size+20,57,14,'#86dfc1')}
  for(let i=0;i<100;i++){
   const [x,y]=point(i),v=b.marks[i];
   rr(c,x-19,y-19,38,38,4,v===3?'#752820':v===2?'#52242e':aim&&i===hover?'#146e68':view&&b.cells[i]!==-1?'#1e6b7d':show&&b.clear.has(i)?'#051826':(i+Math.floor(i/10))%2?'#092d3e':'#072534','#175261');
   if(v===1){
    // Glossy water-splash miss peg
    circle(x,y,10,'rgba(92,216,255,0.16)','rgba(116,228,255,0.45)',1.2);
    circle(x,y,5.5,'#c7f3ff','#56b8e0',1.5)
   }
   if(show&&b.clear.has(i))path([x-6,y,x+6,y],'#3f8c8a',2);
   if(i===b.last)rr(c,x-16,y-16,32,32,4,null,'#ffdd81',2);
   if(v>=2){
    // Fiery orange hit-peg bloom
    const glowR=15+Math.sin(t*7+i)*2.5;
    acGlow(c,x,y,glowR+8,v===3?'#ff5c2e66':'#ff8a3666');
    circle(x,y,9,v===3?'#ff6536':'#ff8e3c','#fff1b5',1.8);
    circle(x-2,y-2,3.2,'#fff7cc')
   }
   if(!v&&view&&b.cells[i]>=0)circle(x,y,8,'#77f8ff')
  }
  hulls(b);
  // Sweeping green sonar radar overlay (rotating phosphor sweep + horizontal scanline)
  c.save();c.beginPath();c.rect(X,Y,400,400);c.clip();
  const cx=X+200,cy=Y+200;
  for(let r=60;r<=220;r+=60)circle(cx,cy,r,'#0000','rgba(78,255,180,0.13)',1);
  // Rotating green sonar cone
  const swAng=t*1.15;
  c.save();c.translate(cx,cy);c.rotate(swAng);
  const cone=c.createLinearGradient(0,0,260,0);
  cone.addColorStop(0,'rgba(72,255,168,0.22)');cone.addColorStop(1,'rgba(72,255,168,0.03)');
  c.beginPath();c.moveTo(0,0);c.arc(0,0,290,-.42,0);c.closePath();
  c.fillStyle=cone;c.fill();
  path([0,0,290,0],'rgba(98,255,188,0.68)',2);
  c.restore();
  // Horizontal green sonar beam line with soft glow wake
  const yy=Y+(t*96)%400;
  const beamG=c.createLinearGradient(0,yy-26,0,yy);
  beamG.addColorStop(0,'rgba(78,255,180,0)');beamG.addColorStop(1,'rgba(78,255,180,0.18)');
  c.fillStyle=beamG;c.fillRect(X,yy-26,400,26);
  path([X,yy,X+400,yy],'rgba(116,255,204,0.72)',2);
  // Expanding blue water-splash ripples on misses
  for(const rp of ripples){
   const f=rp.age/rp.maxAge;
   c.save();c.globalAlpha=(1-f)*.85;
   circle(rp.x,rp.y,6+f*32,'#0000','#6ce2ff',2.4*(1-f*.5));
   if(f>.18)circle(rp.x,rp.y,4+(f-.18)*24,'#0000','#c4f6ff',1.6);
   c.restore()
  }
  c.restore();
  if(show)for(const s of b.scans){
   const [x,y]=point(s.at),color=s.left?aqua:'#5698a6';
   rr(c,x-59,y-59,118,118,6,s.left?'#5affb91c':null,color,2);
   circle(x-11,y-11,10,color);txt(c,s.left,x-11,y-10,15,'#061e29')
  }
  if(tube){
   for(let i=0;i<10;i++)for(const side of [-1,1]){
    const pos=side<0?8:392,off=20+40*i;
    c.save();c.translate(X+(tube===1?pos:off),Y+(tube===1?off:pos));
    if(tube===2)c.rotate(Math.PI/2);
    path([side*5,-7,-side*3,0,side*5,7],gold,3);c.restore()
   }
   if(aim)wake(lane(tube,hover),10,true)
  }
  if(flight)wake(flight.line,.5+(flight.steps-.5)*(1-delay/flight.duration),false);
  // Animated arcing missile trajectory + target lock reticle before impact
  if(missile){
   const p=clamp(missile.elapsed/missile.dur,0,1);
   const mx=missile.sx+(missile.tx-missile.sx)*p;
   const my=missile.sy+(missile.ty-missile.sy)*p-115*Math.sin(Math.PI*p);
   // Target lock-on ring on target square
   circle(missile.tx,missile.ty,18-8*p,'rgba(255,140,70,0.12)','#ffba66',2);
   path([missile.tx-12,missile.ty,missile.tx+12,missile.ty],'#ffba6699',1.5);
   path([missile.tx,missile.ty-12,missile.tx,missile.ty+12],'#ffba6699',1.5);
   // Arcing smoke & fire exhaust trail
   for(let j=0;j<missile.trail.length;j++){
    const f=j/missile.trail.length,[tx,ty]=missile.trail[j];
    circle(tx,ty,2+4.5*f,f>.65?'rgba(255,180,75,'+f+')':'rgba(210,235,250,'+(f*.55)+')')
   }
   acGlow(c,mx,my,20,'#ffaa4488');
   circle(mx,my,5.5,'#fff7d6','#ff6f33',2)
  }
  if(aim){
   const [x,y]=point(armed?center(hover):hover),r=armed?59:18;
   rr(c,x-r,y-r,2*r,2*r,6,armed?'#8dffc735':null,armed?aqua:'#ebfbff',2)
  }
  if(show&&pulse&&pulse.b===b){
   const [x,y]=point(pulse.at),f=(t-pulse.time)/.85;
   c.save();c.beginPath();c.rect(X,Y,400,400);c.clip();
   c.globalAlpha=1-f;
   for(let k=0;k<3;k++)if(f>k*.13)circle(x,y,(f-k*.13)*130,'#70ffcb23',aqua,3);
   c.restore()
  }
  // Dramatic "SHIP SUNK!" alert banner
  if(sunkBanner){
   const a=clamp(sunkBanner.ttl*2.6,0,1)*clamp((sunkBanner.maxTtl-sunkBanner.ttl)*9,0,1);
   c.save();c.globalAlpha=a;
   rr(c,292,188,376,78,14,'rgba(12,18,30,0.94)',sunkBanner.col,3);
   txt(c,sunkBanner.title,480,217,27,sunkBanner.col);
   txt(c,sunkBanner.sub,480,247,13,'#f1fbff');
   c.restore()
  }
  const left=2-boards[target].scans.length;
  chip(225,482,117,48,armed?'Cancel':'Sonar ×'+left,armed,!!(view||locked()||!left));
  const ammo=boards[target].ammo;
  chip(352,482,256,48,['Torpedo ×'+ammo+'   ↔ / ↕','↔  Row   ·   tap for column','↕  Column   ·   tap to cancel'][tube],!!tube,!!(view||locked()||!ammo));
  txt(c,notice,480,36,16,tube?gold:armed?aqua:'#d0f0fd');
  chip(618,482,117,48,view?'Radar':'View fleet',false,!!locked())
 }
 return {draw,pointer,update,key}
}

// === crownCheckers ===
function crownCheckers(g){
 const c=g.ctx,{base,circle,path}=tacticsArt(g,'#331a15');
 let board=Array.from({length:64},(_,i)=>(i+(i>>3))%2?(i<24?-1:i>=40?1:0):0);
 const local=g.mode===2,human=()=>local||turn===1;
 const player=()=>turn===1?'Player 1 · Amber':'Player 2 · Violet';
 let turn=1,active=-1,force=-1,hover=-1,delay=0,ending='',captured=0,quiet=0,anim=null;
 function moves(b,side,only=-1){
  const captures=[],steps=[];
  for(let i=0;i<64;i++)if(b[i]*side>0&&(only<0||only===i)){
   for(const dy of Math.abs(b[i])===2?[-1,1]:[-side])for(const dx of [-1,1]){
    const x=i%8,y=i>>3,j=tile8(x+dx,y+dy),to=tile8(x+2*dx,y+2*dy);
    if(b[j]===0)steps.push({i,j});
    else if(b[j]*side<0&&b[to]===0)captures.push({i,j:to,k:j})
   }
  }
  return captures.length||only>=0?captures:steps
 }
 let valid=moves(board,1);
 function apply(b,m){
  b[m.j]=b[m.i];b[m.i]=0;if(m.k!==undefined)b[m.k]=0;
  const crown=b[m.j]===1&&m.j<8||b[m.j]===-1&&m.j>=56;
  if(crown)b[m.j]*=2;
  return crown
 }
 let history=[];
 const amber='#ffbe59',violet='#c8a6ff',mint='#74ffe0';
 let coach=false,advice=null,route=[],cursor=-1,t=0,reason='';
 // Each study has just one winning first move against best defense.
 // Turn limit, amber men, amber kings, violet men, violet kings.
 const studies=[
  [1,[51,46,53],[],[30,44],[]],
  [1,[33],[49],[24],[]],
  [2,[12],[],[7],[]],
  [2,[53,56,26],[],[],[3]],
  [3,[35,60,28],[],[44,8],[]],
  [3,[60],[10,33],[],[44]],
  [4,[8,58,24],[],[3],[]],
  [4,[26,30],[12],[8],[14]]
 ];
 let savedMatch=null,stage=0,left=0,verdict='',passed=0;
 function resetStudy(){
  const study=studies[stage];
  left=study[0];board=Array(64).fill(0);
  [1,2,-1,-2].forEach((v,i)=>study[i+1].forEach(j=>board[j]=v));
  turn=1;active=force=cursor=hover=-1;delay=quiet=captured=0;anim=null;
  route=[];history=[];valid=moves(board,1);verdict='';advise()
 }
 function toggleStudy(){
  if(local||ending)return;
  anim=null;
  if(!savedMatch){
   savedMatch={board,turn,active,force,delay,quiet,captured,history,route,valid,coach,cursor};
   coach=false;stage=passed%studies.length;resetStudy()
  }else{
   ({board,turn,active,force,delay,quiet,captured,history,route,valid,coach,cursor}=savedMatch);
   savedMatch=null;stage=left=0;hover=-1;verdict='';advise()
  }
  g.fx('click')
 }
 function advance(){
  if(verdict==='Solved'&&++stage===studies.length){toggleStudy();return}
  resetStudy();g.fx('click')
 }
 // A turn may span several jumps. Search through the entire chain before changing sides.
 function follow(b,s,m){
  const next=b.slice(),king=apply(next,m);
  const chain=!king&&m.k!==undefined?moves(next,s,m.j):[];
  return {next,king,chain}
 }
 function value(b,s){
  let score=0;
  for(let i=0;i<64;i++)if(b[i]){
   const x=i%8,y=i>>3,p=Math.sign(b[i]),row=p===1?7-y:y;
   const middle=Math.min(x,7-x,y,7-y);
   score+=p*(Math.abs(b[i])===2?183+middle*7:100+row*4+middle*2+(row===0?7:row===6?15:0))
  }
  return score*s
 }
 function search(b,s,list,d,alpha,beta){
  if(!list.length)return -10000-d;
  // Resolve forced exchanges past the search horizon.
  if(d<=0&&(savedMatch||list[0].k===undefined||d<=-3))return value(b,s);
  let best=-Infinity;
  for(const m of list){
   const {next,chain}=follow(b,s,m);
   const v=chain.length?search(next,s,chain,d,alpha,beta):
    -search(next,-s,moves(next,-s),d-1,-beta,-alpha);
   if(v>best)best=v;
   alpha=Math.max(alpha,v);
   if(alpha>=beta)break
  }
  return best
 }
 function recommend(b,s,list,d,noise){
  let best=-Infinity,pick=list[0];
  if(list.length===1)return pick;
  for(const m of list){
   const {next,chain}=follow(b,s,m);
   const v=(chain.length?search(next,s,chain,d,-Infinity,Infinity):
    -search(next,-s,moves(next,-s),d-1,-Infinity,Infinity))+noise*gameRoll();
   if(v>best){best=v;pick=m}
  }
  return pick
 }
 function advise(){
  advice=null;
  if(!coach||turn<0||ending||verdict)return;
  let list=active<0?valid:valid.filter(m=>m.i===active),b=board,king=false;
  const line=[];
  while(list.length){
   const m=recommend(b,1,list,savedMatch?2*left-1:4,0),f=follow(b,1,m);
   line.push(m);b=f.next;list=f.chain;king=f.king
  }
  const reply=moves(b,-1),last=line[line.length-1],x=last.j%8;
  const why=!reply.length?'Win this turn':king?'Crown a king':line.length>1?'Chain '+line.length+' jumps':
   reply.some(m=>m.k===last.j)?'Exposed to a jump':last.k!==undefined?'Take a piece':
   reply[0].k!==undefined?'Force a reply':last.j<16&&b[last.j]===1?'Approach the king row':
   x>=2&&x<=5?'Control the center':'Guard the flank';
  advice={line,why}
 }
 function undo(){
  if(local||ending||!history.length)return;
  const snap=history.pop();
  for(let i=0;i<64;i++)board[i]=snap.board[i];
  quiet=snap.quiet;captured=snap.captured;route=snap.route;left=snap.left;verdict='';
  delay=0;turn=1;active=force=cursor=-1;anim=null;valid=moves(board,1);
  if(!savedMatch)g.score(captured*50);
  g.fx('click');advise()
 }
 function play(m){
  if(force<0){
   if(!local&&turn>0){
    history.push({board:board.slice(),captured,quiet,route,left});
    if(history.length>100)history.shift()
   }
   route=[]
  }
  route.push(m);advice=null;
  const capP=m.k!==undefined?board[m.k]:0;
  const crowned=apply(board,m);active=force=-1;
  if(!reduced.matches){
   anim={from:m.i,to:m.j,p:board[m.j],jumped:m.k!==undefined,capP,capAt:m.k,t:0,dur:m.k!==undefined?.24:.18}
  }
  if(m.k!==undefined){
   quiet=0;const [cx,cy]=xy8(m.k);
   g.fx('hit');g.burst(cx,cy,turn>0?violet:amber,16);g.ring?.(cx,cy,turn>0?amber:violet,58);
   g.note?.(56+Math.min(12,route.length*4),.12,'triangle',.2);
   if(local){
    captured=12-Math.min(board.filter(v=>v<0).length,board.filter(v=>v>0).length);
    g.score(captured*50)
   }else if(turn>0){captured++;if(!savedMatch)g.score(captured*50)}
   if(human()&&route.length===2)g.medal(0);
   if(human()&&crowned)g.medal(1);
   const more=crowned?[]:moves(board,turn,m.j);
   if(more.length){
    valid=more;force=active=m.j;
    if(!human())delay=.48;
    advise();return
   }
  }else{g.fx('click');g.note?.(turn>0?62:55,.07,'sine',.14);quiet++}
  if(crowned){
   quiet=0;const [kx,ky]=xy8(m.j);
   g.fx('clear');g.popup(kx,ky-8,'KING!','#fff4b8');
   g.ring?.(kx,ky,'#ffdf64',98);g.ring?.(kx,ky,'#ffffff',52);
   g.burst(kx,ky,'#ffe47a',30);g.flash?.('#ffe072',.22);g.hitstop?.(.04);
   g.note?.(64,.13,'triangle',.22);g.note?.(69,.16,'triangle',.22);g.note?.(76,.26,'triangle',.26)
  }
  turn=-turn;valid=moves(board,turn);
  if(savedMatch){
   if(turn<0)left--;
   if(!valid.length&&turn<0){
    verdict='Solved';passed=Math.max(passed,stage+1);
    if(stage+1===studies.length)g.medal(2);
    g.burst(...xy8(m.j),mint,26);g.ring?.(...xy8(m.j),mint,84);g.fx('clear')
   }else if(!valid.length||!left){
    verdict=!valid.length?'Violet wins':'Out of turns';g.fx('hit')
   }else if(turn<0)delay=.78;
   advise();return
  }
  if(!valid.length||quiet>=80){
   ending=valid.length?'Draw':local?(turn===1?'Player 2 wins!':'Player 1 wins!'):turn===1?'Violet wins':'Amber wins!';
   const left=board.filter(v=>v*turn>0).length;
   reason=valid.length?'80 moves without a jump or crown':left?'All remaining pieces blocked':'Last piece captured';
   if(!valid.length){
    g.burst(...xy8(m.j),turn<0?amber:violet,28);
    g.ring?.(...xy8(m.j),turn<0?amber:violet,92);
    if(local||turn<0)g.score(captured*50+500*(local?1:g.mode+1))
   }
   delay=2.15
  }else if(!human())delay=.62;
  advise()
 }
 function select(i){
  const m=valid.find(v=>v.i===active&&v.j===i);
  if(m)play(m);
  else if(force<0){
   active=valid.some(m=>m.i===i)&&active!==i?i:-1;
   if(active>=0){g.fx('click');g.note?.(67,.06,'sine',.12)}
   advise()
  }
 }
 function key(k){
  if(ending)return;
  if(k==='KeyX'){toggleStudy();return}
  if(k==='KeyZ'){undo();return}
  if(verdict){
   if(k==='Space'||k==='Enter')advance();
   return
  }
  if(!local&&k==='KeyH'){coach=!coach;advise();g.fx('click');return}
  if(!human())return;
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];
  if(!delta&&k!=='Space'&&k!=='Enter')return;
  if(cursor<0)cursor=active>=0?active:valid[0].i;
  if(delta)cursor=tile8(clamp(cursor%8+delta[0],0,7),clamp((cursor>>3)+delta[1],0,7));
  else select(cursor)
 }
 function pointer(type,x,y){
  hover=hit8(x,y);
  if(type!=='down'||ending)return;
  cursor=-1;
  if(!local&&y<44){
   if(x>=218&&x<=353)key('KeyH');
   if(x>=607&&x<=742)undo();
   return
  }
  if(!local&&y>=500&&x<365){toggleStudy();return}
  if(verdict){if(y>=500)advance();return}
  if(human())select(hover)
 }
 function update(dt){
  t+=dt;
  if(anim&&(anim.t+=dt)>=anim.dur)anim=null;
  if(delay>0&&(delay-=dt)<=0){
   if(ending){
    const detail=local?'Amber '+board.filter(v=>v>0).length+' · Violet '+board.filter(v=>v<0).length:captured+' captures';
    g.over(ending,reason+' · '+detail)
   }else play(recommend(board,-1,valid,savedMatch?left*2:g.mode?5:1,savedMatch?0:g.mode?1:80))
  }
 }
 function disc(x,y,p,lift=0){
  const gold=p>0,edge=gold?'#ffda88':'#d9c2ff',ink=gold?'#782b10':'#3c1c6e';
  circle(x+lift*.25,y+5+lift*.35,21+lift*.1,'rgba(18,7,6,0.52)');
  const py=y-lift;
  circle(x,py+2.5,20.5,ink,ink,2);
  circle(x,py-1,20.5,acFade(c,py-21,42,gold?'#ffebb0':'#ecd8ff',gold?'#ffab34':'#9d6ae8',gold?'#cc601a':'#6a32ac'),edge,1.6);
  circle(x,py-1,16,'#270e2116',ink+'88',1.5);
  circle(x,py-1,12.5,'#ffffff0c','#ffffff66',1.1);
  circle(x-6,py-8,4.5,'#ffffff3a');
  if(Math.abs(p)===2){
   acGlow(c,x,py-1,26,'#ffe17538');
   path([x-12,py-7,x-5,py-2,x,py-11,x+5,py-2,x+12,py-7,x+9,py+6,x-9,py+6],'#fff0aa');
   path([x-12,py-7,x-5,py-2,x,py-11,x+5,py-2,x+12,py-7,x+9,py+6,x-9,py+6],ink,1.4);
   path([x-8,py+9,x+8,py+9],'#fff0aa',2.2);
   circle(x,py,3,gold?'#d6581c':'#7839c7')
  }else path([x-5,py-1,x,py-6,x+5,py-1,x,py+4],ink+'63')
 }
 function trace(line,color,hint){
  for(const m of line){
   const [x,y]=xy8(m.i),[u,v]=xy8(m.j),dx=Math.sign(u-x),dy=Math.sign(v-y);
   if(hint){
    circle(x,y,25,'#0000',color,3);
    circle(u,v,13,'#0f3538',color,3)
   }
   if(m.k!==undefined&&!hint){
    const [a,b]=xy8(m.k);
    circle(a,b,8,'#271622',color,2)
   }
   const ax=u-dx*(hint?10:17),ay=v-dy*(hint?10:17);
   path([x+dx*(hint?17:0),y+dy*(hint?17:0),ax,ay],color,hint?4:3);
   path([ax-10*dx,ay,ax,ay,ax,ay-10*dy],color,3)
  }
 }
 function panel(x,s,name,col){
  if(g.compact)return;
  const on=s===(ending?-turn:turn),count=board.filter(p=>p*s>0).length,kings=board.filter(p=>p===s*2).length;
  rr(c,x-87,166,174,208,22,'rgba(30,15,12,0.86)',on?col:'#d8a27544',on?2.5:1.2);
  if(on)acGlow(c,x,166,46,col+'30');
  disc(x,166,s*2);
  txt(c,name,x,218,18,col);
  txt(c,count,x,261,39,'#fff7ee');
  txt(c,kings+' king'+(kings===1?'':'s'),x,300,17,'#e3c8b6');
  rr(c,x-71,324,142,34,12,on?col:'#ffffff12');
  txt(c,local?(s>0?'Player 1':'Player 2'):s>0?'You':g.mode?'Tactical CPU':'Casual CPU',x,342,15,on?'#2a1410':'#e2d0c5')
 }
 function draw(){
  base();panel(118,1,'AMBER',amber);panel(842,-1,'VIOLET',violet);
  const finished=ending||verdict;
  const choices=human()&&!finished?valid.filter(m=>m.i===active):[];
  // Show immediate recaptures, forced continuations and safe landing squares.
  const targets=choices.map(m=>{
   const {next,chain,king}=follow(board,turn,m);
   const risk=!chain.length&&moves(next,-turn).some(reply=>reply.k===m.j);
   return {j:m.j,risk,jump:m.k!==undefined,icon:chain.length?'+':risk?'!':king?'♛':''}
  });
  const mustJump=!finished&&valid[0]?.k!==undefined;
  const jump=force>=0?'Continue jumping':mustJump?'Jump required':'';
  const status=local?player()+'  ·  '+(jump||'Your turn'):turn<0?'Violet moves…':jump||'Your turn';
  const title=savedMatch?'#'+(stage+1)+' / 8   ·   '+(verdict||(turn<0?'Violet moves…':'Win in '+left+' turn'+(left===1?'':'s'))):ending||status;
  txt(c,title,480,21,20,verdict?verdict==='Solved'?mint:'#ff9c99':mustJump&&human()?'#ffe272':(ending?-turn:turn)>0?amber:violet);
  if(!local&&!ending){
   rr(c,222,3,126,35,11,coach?mint:'#2d1712',mint+'aa');
   txt(c,coach?'Coach on':'Coach',285,21,18,coach?'#112436':mint);
   rr(c,612,3,126,35,11,'#2d1712',history.length?'#ffc88c':'#7d5c50');
   txt(c,'↶  Undo',675,21,18,history.length?'#fff2d3':'#a88a7d')
  }
  // Warm carved mahogany wooden cabinet frame with brass corner studs
  rr(c,241,37,478,466,14,'rgba(12,4,3,0.7)');
  rr(c,243,39,474,462,13,acFade(c,39,462,'#5e2718','#3a160e','#290f0a'),'#d9a16c',2.2);
  rr(c,253,44,454,452,3,'#240d08','#8c4f32',1.2);
  for(const [rx,ry] of [[250,46],[710,46],[250,494],[710,494]])circle(rx,ry,3,'#f0c078','#5e3218',1);
  const dark=acFade(c,46,448,'#7c3520','#5a2315','#451a10');
  const light=acFade(c,46,448,'#f5e4c6','#e7cea4','#d8ba8a');
  const lastColor=(force>=0?turn:-turn)>0?amber:violet;
  const pulse=.5+.5*Math.sin(t*7);
  for(let i=0;i<64;i++){
   const [x,y]=xy8(i),p=board[i],isDark=(i+(i>>3))%2;
   rr(c,x-28,y-28,56,56,0,i===active?'#a8643a':isDark?dark:light);
   // Subtle wood-grain sheen on both mahogany & cream maple squares
   c.fillStyle=isDark?'rgba(25,7,3,0.12)':'rgba(150,104,54,0.08)';
   c.fillRect(x-28,y-14+((i*7)%12),56,2);
   c.fillRect(x-28,y+6+((i*11)%10),56,1.5);
   if(route.some(m=>m.i===i||m.j===i))rr(c,x-28,y-28,56,56,0,lastColor+'3a');
   if(p&&!(anim&&anim.to===i)){
    disc(x,y,p);
    const canMove=!finished&&human()&&valid.some(m=>m.i===i);
    if(canMove&&mustJump){
     // Glowing forced-capture indicator ring
     circle(x,y,24+pulse*2.5,'#ffdc6418','#ffe878',2.8+pulse);
     circle(x,y,27,'#0000','rgba(255,224,110,'+(.35+.3*pulse)+')',1.5)
    }else if(canMove&&(active<0||hover===i||active===i)){
     circle(x,y,24,'#fff0',i===active?'#fffaa5':'#fff0cfa8',i===active?3:2)
    }
    if(ending&&!valid.length&&p*turn>0)circle(x,y,24,'#231a38a1','#ff8796',2)
   }
   if(cursor===i&&human()&&!finished)rr(c,x-26,y-26,52,52,7,null,'#fff',3)
  }
  // Smooth piece-slide & capture hop interpolation
  if(anim){
   const f=clamp(anim.t/anim.dur,0,1),e=1-(1-f)**3;
   const [sx,sy]=xy8(anim.from),[ex,ey]=xy8(anim.to);
   if(anim.jumped&&anim.capP){
    c.save();c.globalAlpha=Math.max(0,1-f*2.2);
    disc(...xy8(anim.capAt),anim.capP,0);c.restore()
   }
   const lift=(anim.jumped?20:6)*Math.sin(Math.PI*f);
   disc(sx+(ex-sx)*e,sy+(ey-sy)*e,anim.p,lift)
  }
  if(!advice)trace(route,lastColor+(ending?'ff':'a5'),false);
  else trace(advice.line,mint,true);
  // Glowing legal-jump rings & destination targets
  for(const target of targets){
   const [x,y]=xy8(target.j),col=target.risk?'#ff8f90':target.icon?mint:target.jump?'#ffe46b':'#fff2ac';
   if(target.jump||target.icon){
    circle(x,y,20+pulse*4,'rgba(255,230,120,0.12)',col+'aa',2.2)
   }
   circle(x,y,(target.icon?15:10)+(hover===target.j?3:0)+Math.sin(t*5),col,'#2b140d',2);
   if(target.icon)txt(c,target.icon,x,y+1,19,'#2b140d')
  }
  if(ending&&route.length&&!valid.length)circle(...xy8(route[route.length-1].j),24+Math.sin(7*t)*2,'#fff0',lastColor,3);
  if(mustJump&&human()&&!g.compact){
   rr(c,30,112,176,34,11,'rgba(74,34,14,0.92)','#ffe16c',2);
   txt(c,'★ JUMP REQUIRED',118,130,14,'#ffe57c')
  }
  const notation=i=>'abcdefgh'[i%8]+(8-(i>>3));
  const line=advice?advice.line:route;
  const track=line.length?notation(line[0].i)+' → '+notation(line[line.length-1].j):'';
  const caption=ending?track+'   ·   '+reason:advice?track+'   ·   '+advice.why:
   local?'Amber moves up  ↑       Violet moves down  ↓':route.length?'Last move   '+track:'Move upward to crown a piece';
  if(local||ending){txt(c,caption,480,520,18,advice?mint:'#ffe1cb');return}
  rr(c,222,503,138,34,11,savedMatch?'#3a2520':'#4a281d','#ffcd91');
  txt(c,savedMatch?'← Match':'Puzzles  ·  X',291,520,17,'#ffe5bc');
  if(verdict){
   const label=verdict==='Solved'?stage===7?'All solved!  ·  Return to match':'Next puzzle  →':'Try again  ↻';
   rr(c,374,503,364,34,11,verdict==='Solved'?mint:amber);
   txt(c,label,556,520,18,'#271622')
  }else{
   const note=advice?caption:targets.some(m=>m.risk)?'!   Violet can jump this piece':
    targets.some(m=>m.icon==='+')?'+   Keep jumping with this piece':
    savedMatch?jump||(turn>0?'Capture or trap all violet pieces':'Finding the best defense…'):caption;
   txt(c,note,550,520,17,advice?mint:'#ffe1cb')
  }
 }
 return {draw,update,pointer,key}
}

// === flipstone ===
function flipstone(g){
 const c=g.ctx,{base,path,circle,bead}=tacticsArt(g,'#083827');
 const local=g.mode===3,human=()=>local||turn===1;
 const player=s=>s===1?'Player 1':'Player 2';
 const board=Array(64).fill(0),weights=[80,-24,10,4,4,10,-24,80,-24,-35,-3,-3,-3,-3,-35,-24,10,-3,6,1,1,6,-3,10,4,-3,1,1,1,1,-3,4];
 board[27]=board[36]=-1;board[28]=board[35]=1;
 let turn=1,last=-1,hover=-1,flip=[],wait=0,time=0,notice='',ended=false,domRatio=.5;
 // Walk only rays long enough to bracket a stone.
 const rays=board.map((_,i)=>{
  const lines=[];
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(dx||dy){
   let line=[],x=i%8+dx,y=(i>>3)+dy;
   while(tile8(x,y)>=0){line.push(tile8(x,y));x+=dx;y+=dy}
   if(line.length>1)lines.push(line)
  }
  return lines
 });
 const corner=i=>i===0||i===7||i===56||i===63;
 // Symmetric constellations preserve the opening and change the lines to fight for.
 const sites=[[10,13,50,53],[17,22,41,46],[11,30,33,52],[12,25,38,51],[18,21,42,45]][Math.floor(gameRoll()*5)];
 const shrine=board.map((_,i)=>sites.includes(i));
 const held=s=>sites.filter(i=>board[i]===s).length;
 let wave=null,clock=0;
 const positions=board.map((_,i)=>i).sort((a,b)=>weights[Math.min(b,63-b)]-weights[Math.min(a,63-a)]);
 // Opposing shrines stop a ray. Friendly ones can be endpoints.
 function trace(b,s,i,ends){
  let take;
  for(const line of rays[i]){
   if(b[line[0]]!==-s||shrine[line[0]])continue;
   let n=1;
   while(n<line.length&&b[line[n]]===-s&&!shrine[line[n]])n++;
   if(n<line.length&&b[line[n]]===s){
    if(!take)take=[];
    for(let k=0;k<n;k++)take.push(line[k]);
    if(ends&&shrine[line[n]])ends.push(line[n])
   }
  }
  return take
 }
 function options(b,s){
  const list=[];
  for(const i of positions)if(!b[i]){
   const ends=[],take=trace(b,s,i,ends);
   if(!take)continue;
   // Each endpoint fires once. Resolve simultaneous pulses on the same board,
   // excluding newly placed and directly flipped stones from the bonus.
   const direct=take.length,sources=[];
   for(const j of ends){
    const extra=trace(b,s,j);
    if(!extra)continue;
    const before=take.length;
    for(const k of extra)if(!take.includes(k))take.push(k);
    if(take.length>before)sources.push(j)
   }
   list.push({i,take,direct,sources})
  }
  return list
 }
 let valid=options(board,turn);
 const count=s=>board.filter(v=>v===s).length;
 function move(b,m,s){b[m.i]=s;for(const i of m.take)b[i]=s}
 const history=[],gold='#ffd278',jade='#5effcf',pearl='#fff6d6';
 let coach=false,hint=null,round=0;
 function value(b,s,list,d,lo,hi,empty){
  if(!list.length){
   const other=options(b,-s);
   if(!other.length)return 1000*s*b.reduce((a,v)=>a+v,0);
   return -value(b,-s,other,d,-hi,-lo,empty)
  }
  if(!d){
   let v=0;
   for(let i=0;i<64;i++)if(b[i]){
    let w=weights[Math.min(i,63-i)];
    if(w<0&&b[(i%8<4?0:7)+(i<32?0:56)])w=3;
    v+=b[i]*((shrine[i]?49:w)+(empty<14?6:0))
   }
   const other=options(b,-s);
   const threats=moves=>moves.reduce((sum,m)=>sum+(shrine[m.i]?14:0)+3*(m.take.length-m.direct),0);
   return s*v+6*(list.length-other.length)+threats(list)-threats(other)
  }
  let best=-Infinity;
  for(const m of list){
   const next=b.slice();move(next,m,s);
   const v=-value(next,-s,options(next,-s),d-1,-hi,-lo,empty-1);
   best=Math.max(v,best);lo=Math.max(lo,v);
   if(lo>=hi)break
  }
  return best
 }
 function choose(depth){
  const empty=60-round;
  if(depth===3&&empty<=7)depth=empty;
  let best=-Infinity,pick;
  for(const m of valid){
   const b=board.slice();move(b,m,turn);
   const v=depth?-value(b,-turn,options(b,-turn),depth-1,-Infinity,-best,empty-1):m.take.length+(shrine[m.i]?2:0)+rand(0,6);
   if(v>best){best=v;pick=m}
  }
  return pick
 }
 function cpu(){play(choose([0,2,3][g.mode]))}
 function advise(){
  if(!coach||ended||!human()||hint)return;
  hint=choose(3);
  const b=board.slice();move(b,hint,turn);
  const replies=options(b,-turn),i=hint.i;
  const reason=60-round<=7?'Best finish with perfect play':shrine[i]?'Claim a permanent shrine':
   hint.sources.length?'Pulse for '+(hint.take.length-hint.direct)+' extra flips':
   corner(i)?'Secure a permanent corner':
   !replies.length?'Force a pass':replies.some(r=>corner(r.i))?'Pearl can take a corner':
   replies.length===1?'Leave Pearl just one move':'Leave Pearl '+replies.length+' replies';
  hint.note='Try '+'ABCDEFGH'[i%8]+(1+(i>>3))+'  ·  '+reason
 }
 function undo(){
  if(local||!history.length||ended)return;
  const snap=history.pop();
  Object.assign(board,snap.board);
  wave=null;last=snap.last;turn=1;round=snap.round;wait=time=0;notice='';hover=-1;
  valid=options(board,turn);hint=null;advise();g.score(round?count(1)*10:0);g.fx('click')
 }
 function play(m){
  if(!local&&human())history.push({board:board.slice(),last,round});
  move(board,m,turn);round++;flip=m.take;last=m.i;hover=-1;hint=null;
  wave=m.sources.length?m:null;
  if(human()){
   if(shrine[m.i])g.medal(0);
   if(wave)g.medal(1)
  }
  time=reduced.matches?0:wave?.68:.44;
  if(!reduced.matches){
   for(const i of [...m.sources,...(shrine[m.i]?[m.i]:[])]){
    const [x,y]=xy8(i);
    g.burst(x,y,gold,14);g.ring?.(x,y,gold,84)
   }
   if(wave||shrine[m.i])g.flash?.('#ffe47a',.16)
  }
  g.fx(wave||shrine[last]?'clear':'score');
  g.note?.(57+Math.min(18,m.take.length*2),.12,'triangle',.18);
  if(m.take.length>=4)g.note?.(69+Math.min(12,m.take.length),.16,'sine',.16);
  turn=-turn;valid=options(board,turn);notice='';
  if(!valid.length){
   notice=local?player(turn)+' passes  ·  '+player(-turn)+' moves again':turn===1?'You pass':'CPU passes';
   turn=-turn;valid=options(board,turn);
   if(!valid.length){
    ended=true;
    const winner=Math.sign(count(1)-count(-1));
    if(winner&&(local||winner===1)&&held(winner)>=2)g.medal(2);
    notice=!winner?'Draw':local?player(winner)+' wins!':winner>0?'Jade wins!':'Pearl wins';
    wait=1.1
   }
  }
  if(local)g.score(Math.max(count(1),count(-1))*10+(ended&&count(1)!==count(-1)?300:0));
  else g.score(count(1)*10+(ended&&count(1)>count(-1)?300*(g.mode+1):0));
  if(!ended){wait=human()?(wave?.68:.44):notice?1.12:wave?1.08:.76;advise()}
 }
 function update(dt){
  if(!reduced.matches)clock+=dt;
  time=Math.max(0,time-dt);
  const c1=count(1),c2=count(-1),tot=Math.max(1,c1+c2);
  domRatio+=(c1/tot-domRatio)*(1-Math.exp(-dt*10));
  if(wait>0&&(wait-=dt)<=0){
   if(ended)g.over(notice,count(1)+' to '+count(-1));
   else if(!human())cpu()
  }
 }
 function key(k){
  if(ended)return;
  if(k==='KeyH'&&!local){coach=!coach;advise();g.fx('click');return}
  if(k==='KeyZ'){undo();return}
  if(!human()||wait>0)return;
  let n=valid.findIndex(m=>m.i===hover);
  if(k.startsWith('Arrow')){
   const d=k==='ArrowDown'||k==='ArrowRight'?1:-1;
   hover=valid[(n<0?(d>0?0:valid.length-1):(n+d+valid.length)%valid.length)].i
  }
  if(k==='Enter'||k==='Space')play(valid[n]||(coach&&hint)||valid[0])
 }
 function pointer(type,x,y){
  hover=hit8(x,y);
  if(ended||type!=='down')return;
  if(!local&&y>=497){
   if(x>=236&&x<386)key('KeyH');
   if(x>=574&&x<724)key('KeyZ');
   return
  }
  if(!human()||wait>0)return;
  const m=valid.find(m=>m.i===hover);if(m)play(m)
 }
 const name=i=>'ABCDEFGH'[i%8]+(1+(i>>3));
 function gem(x,y,r,col){
  path([x,y-r,x+r*.8,y,x,y+r,x-r*.8,y],col);
  path([x,y-r,x,y,x-r*.8,y],'#ffffff69');
  path([x,y+r,x,y,x+r*.8,y],'#00000048')
 }
 function drawStone(x,y,side,scaleX=1,lift=0){
  const isJade=side>0;
  // Soft shadow on tournament felt
  c.save();c.translate(x+lift*.25,y+3+lift*.4);c.scale(Math.max(.18,Math.abs(scaleX)),1);
  circle(0,0,20.5,'rgba(3,14,10,0.48)');c.restore();
  // 3D Coin-flip disc with visible metallic edge rim while mid-flip
  const py=y-lift,sx=Math.max(.08,Math.abs(scaleX));
  const rimShift=(1-sx)*4.5*(scaleX>=0?1:-1);
  c.save();c.translate(x,py);
  if(sx<.94){
   c.save();c.translate(rimShift,0);c.scale(sx,1);
   circle(0,0,20.5,isJade?'#d6e6d8':'#145c4b','#08211a',1);c.restore()
  }
  c.scale(sx,1+lift*.012);
  const top=isJade?'#63ffd1':'#ffffff';
  const mid=isJade?'#19c496':'#f5e8c2';
  const bot=isJade?'#095944':'#b59e72';
  circle(0,0,20.5,acFade(c,-21,42,top,mid,bot),isJade?'#093d30':'#736345',1.8);
  circle(0,0,15,'#0000',isJade?'#a8ffea55':'#ffffff88',1.3);
  circle(-6,-8,4.5,'#ffffff45');
  c.restore()
 }
 function panel(x,s){
  const col=s>0?jade:pearl,active=turn===s&&!ended;
  rr(c,x-90,111,180,244,21,'rgba(5,26,20,0.84)',active?col:'#76bfa543',active?2.4:1.4);
  if(active)acGlow(c,x,187,44,col+'2a');
  txt(c,s>0?'JADE':'PEARL',x,140,20,col);
  drawStone(x,187,s,1,0);
  txt(c,count(s),x,246,40,col);
  txt(c,local?player(s):s>0?'You':'Computer',x,279,17,'#c1dcd6');
  for(let j=0;j<4;j++)gem(x-45+j*30,317,12,j<held(s)?gold:'#355248');
  txt(c,s>0?'CLAIM':'PULSE',x,402,16,gold);
  txt(c,s>0?'Gold shrines':'End a line at',x,429,18,'#e0f8ee');
  txt(c,s>0?'stay yours.':'your shrine for',x,452,18,'#e0f8ee');
  if(s<0)txt(c,'extra flips.',x,475,18,'#e0f8ee')
 }
 function draw(){
  base();
  if(!g.compact){panel(118,1);panel(842,-1)}
  const ink=turn===1?jade:pearl,ready=human()&&!ended&&!time;
  const best=ready&&coach&&hint,focus=ready&&(valid.find(m=>m.i===hover)||best);
  const status=local?player(turn)+(turn===1?'  ·  Jade':'  ·  Pearl'):turn===1?'Your turn · Jade':'Pearl is thinking…';
  const showing=best&&focus===best;
  const pulse=time&&wave?wave:focus&&focus.sources.length?focus:null;
  const line=pulse?'Shrine pulse  ·  '+pulse.direct+' flips + '+(pulse.take.length-pulse.direct)+' extra':
   time&&shrine[last]?'Shrine secured  ·  Permanent stone':showing?best.note:
   status+(focus?'  ·  '+name(focus.i)+' flips '+focus.take.length:!round?'  ·  Claim gold shrines':'');
  txt(c,notice||line,480,13,16,showing||pulse?gold:ink);
  // Live Jade-vs-Pearl Dominance Bar at top
  const c1=count(1),c2=count(-1),barX=256,barY=26,barW=448,barH=10;
  rr(c,barX,barY,barW,barH,5,'#092118','#4db79d66',1.2);
  const splitX=barX+clamp(domRatio,.04,.96)*barW;
  rr(c,barX+1,barY+1,Math.max(4,splitX-barX-1),barH-2,4,acFade(c,barY,barH,'#6bffda','#19b88c'));
  rr(c,splitX,barY+1,Math.max(4,barX+barW-splitX-1),barH-2,4,acFade(c,barY,barH,'#ffffff','#ead8ab'));
  path([barX+barW/2,barY-2,barX+barW/2,barY+barH+2],'#ffd278aa',1.5);
  circle(splitX,barY+barH/2,4.5,'#fff','#0a261c',1.4);
  txt(c,c1,barX-14,barY+5,13,jade,'right');
  txt(c,c2,barX+barW+14,barY+5,13,pearl,'left');
  // Lush Emerald Tournament Felt Board with dark walnut-gold cabinet frame
  rr(c,245,40,470,460,14,'rgba(2,10,8,0.68)');
  rr(c,246,39,468,459,13,acFade(c,39,459,'#3c2419','#23140e'),'#d4a862',2);
  const feltG=c.createRadialGradient(480,270,30,480,270,310);
  feltG.addColorStop(0,'#17784d');feltG.addColorStop(.68,'#0e5c3a');feltG.addColorStop(1,'#094028');
  rr(c,254,45,452,450,6,feltG,'#06291a',2);
  // Classic Othello board squares on emerald tournament baize
  for(let i=0;i<64;i++){
   const [x,y]=xy8(i),v=board[i],marked=best&&best.i===i,over=focus&&focus.i===i;
   const lit=focus&&focus.take.includes(i);
   const tileFill=shrine[i]?'rgba(104,82,34,0.62)':i===last?'rgba(56,196,144,0.34)':marked?'rgba(128,108,42,0.55)':over?'rgba(42,158,116,0.42)':(i+(i>>3))%2?'rgba(0,0,0,0.09)':'rgba(255,255,255,0.04)';
   rr(c,x-27,y-27,54,54,4,tileFill,marked||shrine[i]?gold:over?ink:corner(i)?'#62c99e66':'rgba(4,34,20,0.55)',marked||shrine[i]||over?2:1);
   if(shrine[i]){
    for(const dx of [-19,19])for(const dy of [-19,19])gem(x+dx,y+dy,4,gold);
    if(!v)gem(x,y,14+2*Math.sin(3*clock),gold)
   }
   if(v){
    const dist=Math.max(Math.abs(i%8-last%8),Math.abs((i>>3)-(last>>3)));
    const secondary=wave&&wave.take.indexOf(i)>=wave.direct;
    const totalDur=wave?.68:.44,elapsed=totalDur-time;
    const isFlipping=time>0&&flip.includes(i);
    let sx=1,lift=0,visSide=v;
    if(isFlipping){
     const delayOff=secondary?.34:.038*(dist-1);
     const u=clamp((elapsed-delayOff)/.24,0,1);
     const theta=Math.PI*u;
     sx=Math.cos(theta);
     lift=Math.sin(theta)*9;
     visSide=sx>=0?-v:v;
     sx=-sx
    }
    drawStone(x,y,visSide,sx,lift);
    if(shrine[i]){gem(x,y-lift,10,'#554222');gem(x,y-lift,7,gold)}
    if(lit)circle(x,y,24,'#0000',focus.take.indexOf(i)>=focus.direct?gold:ink,3);
    if(pulse&&pulse.sources.includes(i)){
     const r=time?24+36*clamp((elapsed-.18)*2.3,0,1):24;
     circle(x,y,24,'#0000',gold,3);
     if(time)circle(x,y,r,'#0000','#ffd27888',2)
    }
    if(i===last&&!shrine[i])circle(x,y,3.5,v>0?'#0a362a':'#857452')
   }else if(ready&&valid.some(m=>m.i===i)){
    const m=valid.find(m=>m.i===i);
    if(over||marked||shrine[i]||m.sources.length){
     circle(x,y,19,marked?gold:ink,shrine[i]||m.sources.length?gold:'#062b1c',2.5);
     txt(c,'+'+m.take.length,x,y+1,16,'#092b22')
    }else{
     // Subtle valid-move dot showing preview flip count
     circle(x,y,12,ink+'28',ink+'aa',1.5);
     txt(c,'+'+m.take.length,x,y+1,11,ink+'dd')
    }
   }
  }
  // Classic Othello inner star reference markers on the emerald felt
  for(const sx of [256+112,256+336])for(const sy of [46+112,46+336])circle(sx,sy,3.2,'#06291a','#60c49a55',1);
  if(pulse){
   c.save();c.setLineDash([5,6]);
   for(const j of pulse.sources)path([...xy8(pulse.i),...xy8(j)],'#ffc969b0',3);
   c.restore()
  }
  txt(c,'Jade '+c1+'   ·   Pearl '+c2,480,519,18,'#e4fff8');
  if(!local){
   rr(c,239,500,144,37,10,coach?gold:'#12382a',coach?gold:'#52b88d');
   txt(c,'Coach '+(coach?'on':'off'),311,519,18,coach?'#1e2c26':jade);
   rr(c,577,500,144,37,10,'#12382a',history.length?'#52b88d':'#2f5244');
   txt(c,'Undo',649,519,18,history.length?jade:'#7d9e90')
  }
 }
 return {draw,update,pointer,key}
}

// === keepwatch ===
function keepwatch(g){
 const c=g.ctx,{circle,path,chip,inside}=tacticsArt(g,'#143833');
 const frost=g.mode===1,goal=frost?12:10;
 let speed=1,focus=-1;
 const route=frost?[[-28,284],[177,284],[177,100],[315,100],[315,356],[601,356],[601,172],[753,172],[753,312],[863,312],[863,182],[908,182]]:[[-28,198],[216,198],[216,86],[477,86],[477,351],[713,351],[713,182],[908,182]];
 const slots=(frost?[[88,193],[236,201],[402,99],[414,263],[234,353],[512,180],[685,262],[686,86],[803,377],[860,96]]:[[104,109],[124,289],[302,180],[392,197],[387,338],[573,90],[580,244],[802,287],[712,87],[883,88]]).map(([x,y])=>({x,y,level:0,cool:0,angle:-Math.PI/2,recoil:0,flash:0}));
 const names=['Archer','Frost','Mortar','Tesla'],colors=['#ffd375','#6bfaff','#f98976','#ce96ff'],prices=[55,65,90,105];
 const woods=Array.from({length:145},(_,i)=>[i*53%979,53+(i*i*11+i*73)%382,rand(8,18)]);
 let gold=frost?195:155,hp=12,wave=0,points=0,remaining=0,clock=0,spawn=0,selection=0,hover=null,active=false,ending='',wait=0;
 const foes=[],beams=[],smokes=[],dmgNums=[];
 const stages=route.map(([x,y],i)=>i?Math.abs(x-route[i-1][0])+Math.abs(y-route[i-1][1]):0);
 function point(dist){
  for(let i=1;i<route.length;i++){
   if(dist<stages[i]){
    const t=dist/stages[i],a=route[i-1],b=route[i];
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
   }
   dist-=stages[i]
  }
  return route.at(-1)
 }
 const length=stages.reduce((a,b)=>a+b,0),radius=122,delay=12;
 const wardRadius=75,wardSpan=3,wardDelay=8,mint='#72ffcc';
 let warden=null,wardCD=0,wake=null;
 const sunlit=w=>seal&&Math.hypot(w.x-seal.x,w.y-seal.y)<radius;
 function addDmg(x,y,amt,col='#fff6d2',big=false){
  if(dmgNums.length>38)dmgNums.shift();
  const n=Math.max(1,Math.round(amt));
  dmgNums.push({x:x+rand(-11,11),y:y-12+rand(-4,4),vy:big?-42:-32,text:'-'+n,col,ttl:big?.82:.58,maxTtl:big?.82:.58,big})
 }
 function addSmoke(x,y,ang,count=5,col='#e8e2d8'){
  for(let i=0;i<count&&smokes.length<55;i++){
   const a=ang+rand(-.55,.55),sp=24+rand(10,48);
   smokes.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-12,r:4+rand(0,4.5),ttl:.38+rand(0,.28),maxTtl:.66,col})
  }
 }
 function guard(){
  const [x,y]=point(aim);
  warden={x,y,d:aim,time:wardSpan};wardCD=wardDelay;aiming=false;
  g.burst(x,y,mint,16);g.ring?.(x,y,mint,68);g.fx('jump');g.note?.(64,.14,'triangle',.2)
 }
 function bash(){
  const {x,y}=warden,charged=sunlit(warden),r=charged?132:wardRadius+6;
  wake={x,y,r,col:charged?'#fff184':mint,time:.45};
  let hits=0;
  for(const v of foes){
   if(v.hp<=0||Math.hypot(v.x-x,v.y-y)>r)continue;
   hits++;v.flash=.19;
   const dmg=(16+wave*5)*(charged?2:1);
   v.hp-=dmg;
   addDmg(v.x,v.y,dmg,charged?'#fff082':mint,true);
   v.d=Math.max(0,v.d-(v.boss?34:74)*(charged?1.4:1));
   [v.x,v.y]=point(v.d);
   if(charged){
    v.armored=false;v.root=Math.max(v.root||0,.58);
    if(v.boss)g.medal(1)
   }
  }
  if(hits>=3)g.medal(0);
  if(hits)g.popup(x,y-36,(charged?'SUN BASH ':'BASH ')+hits,wake.col);
  g.burst(x,y,wake.col,charged?28:20);
  g.ring?.(x,y,wake.col,r);
  g.ring?.(x,y,'#ffffff',r*.58);
  g.flash?.(wake.col,charged?.24:.13);
  if(hits)g.hitstop?.(charged?.055:.035);
  g.fx('boom');g.note?.(charged?52:45,.22,'sawtooth',.22);if(hits)g.shake(charged?6:2.8);
  warden=null
 }
 function order(){
  if(!active||ending)return;
  if(warden){bash();return}
  if(wardCD)return;
  aiming=aiming==='ward'?false:'ward';
  if(aiming)aim=clamp(foes.reduce((d,v)=>Math.max(v.d,d),0)+44,110,length-12);
  g.fx('click')
 }
 function commit(){if(aiming==='ward')guard();else cast()}
 let aiming=false,aim=140,seal=null,recharge=0;
 const captain=n=>n%3===0||n===goal;
 function nearest(x,y){
  let best=Infinity,total=0;
  for(let i=1;i<route.length;i++){
   const [a,b]=route[i-1],[u,v]=route[i];
   const X=clamp(x,Math.min(a,u),Math.max(a,u)),Y=clamp(y,Math.min(b,v),Math.max(b,v));
   const d=Math.hypot(X-x,Y-y);
   if(d<best){best=d;aim=total+Math.abs(X-a)+Math.abs(Y-b)}
   total+=stages[i]
  }
  aim=clamp(aim,56,length-12)
 }
 function cast(){
  const [x,y]=point(aim);
  seal={x,y,time:4};recharge=delay;aiming=false;
  g.fx('boom');g.burst(x,y,'#ffdc75',24);
  g.ring?.(x,y,'#ffdc75',radius);g.flash?.('#ffe47a',.16);
  g.note?.(64,.18,'triangle',.22);g.note?.(71,.24,'sine',.18)
 }
 function rune(x,y,preview){
  c.save();c.translate(x,y);
  const col=preview?'#fff5bf':'#ffdb68';
  const light=c.createRadialGradient(0,0,8,0,0,radius);
  light.addColorStop(0,'#ffba2520');light.addColorStop(1,preview?'#fedf633d':'#ff831584');
  circle(0,0,radius,light,col,3);
  c.rotate(clock*.37);
  c.setLineDash([9,6]);circle(0,0,radius-10,'transparent',col,2);c.setLineDash([]);
  circle(0,0,19,'#a4471d99',col,3);
  for(let i=0;i<12;i++){
   path([-3,-26,0,-40,3,-26],col);
   path([-7,-radius,0,10-radius,7,-radius],col);
   c.rotate(Math.PI/6)
  }
  c.restore()
 }
 const range=s=>[154,145,163,148][s.level?s.kind:selection]+Math.max(0,s.level-1)*13;
 function price(s){return s.level?Math.round(prices[s.kind]*(.68+.32*s.level)):prices[selection]}
 function build(s){
  const cost=price(s);
  if(s.level===3||gold<cost){g.popup(s.x,s.y,s.level===3?'Max level':'Need '+(cost-gold)+' gold','#ffdb80');return}
  gold-=cost;if(!s.level)s.kind=selection;s.level++;s.flash=.3;
  g.burst(s.x,s.y,colors[s.kind],16);g.ring?.(s.x,s.y,colors[s.kind],56);
  g.fx('clear');g.note?.(57+s.level*5,.15,'triangle',.2);
  g.popup(s.x,s.y-24,'Lv. '+s.level,colors[s.kind])
 }
 function send(){
  if(ending)return;
  if(active){
   if(recharge>0)return;
   aiming=aiming==='sun'?false:'sun';
   if(aiming)aim=clamp(foes.reduce((d,v)=>Math.max(v.d,d),0)+80,140,length-12);
   g.fx('click');return
  }
  active=true;wave++;remaining=6+wave*2;spawn=.2;g.fx('jump');g.note?.(55,.16,'triangle',.2)
 }
 function attack(s,v){
  const power=[17,10,26,23][s.kind]*[0,1,1.95,3.05][s.level];s.cool=[.38,.64,1.19,.77][s.kind];
  s.angle=Math.atan2(v.y-(s.y-14),v.x-s.x);s.recoil=1;
  if(s.kind===3){
   const seen=new Set();
   let previous={x:s.x,y:s.y-24},target=v;
   while(target&&seen.size<2+s.level){
    const dealt=power*Math.pow(.78,seen.size);
    target.hp-=dealt;target.flash=.15;seen.add(target);
    addDmg(target.x,target.y,dealt,'#dfb8ff',seen.size===1&&s.level===3);
    beams.push({x:previous.x,y:previous.y,tx:target.x,ty:target.y,ttl:.2,maxTtl:.2,color:colors[3],kind:3,seed:clock*19+seen.size});
    previous=target;target=null;
    let max=119;
    for(const foe of foes)if(!seen.has(foe)&&foe.hp>0){
     const d=Math.hypot(foe.x-previous.x,foe.y-previous.y);
     if(d<max){max=d;target=foe}
    }
   }
   g.fx('shoot');g.note?.(76,.07,'sawtooth',.11);return
  }
  const ox=s.x+Math.cos(s.angle)*16,oy=s.y-12+Math.sin(s.angle)*16;
  if(s.kind===2){
   addSmoke(ox,oy,s.angle,7,'#dcd3c5');
   g.ring?.(v.x,v.y,'#ff9d5c',80);
   g.shake(2.2);g.note?.(42,.15,'sawtooth',.16)
  }else if(s.kind===1){
   g.note?.(79,.08,'sine',.1)
  }else g.note?.(67,.05,'triangle',.09);
  for(const a of foes){
   if(a!==v&&(s.kind!==2||Math.hypot(a.x-v.x,a.y-v.y)>82))continue;
   const dealt=power*(a.armored?.54:1);
   a.hp-=dealt;a.flash=.11;if(s.kind===1)a.slow=2.2;
   addDmg(a.x,a.y,dealt,s.kind===1?'#8cf8ff':s.kind===2?'#ffbe7a':'#fff5c8',s.kind===2&&a===v)
  }
  beams.push({x:ox,y:oy,tx:v.x,ty:v.y,ttl:s.kind===2?.24:.15,maxTtl:s.kind===2?.24:.15,color:colors[s.kind],kind:s.kind,area:s.kind===2,lv:s.level});g.fx('shoot')
 }
 function update(dt){
  if(!ending)dt*=aiming?.16:speed;clock+=dt;
  recharge=Math.max(0,recharge-dt);
  for(const s of slots){s.recoil=Math.max(0,s.recoil-dt*4.5);s.flash=Math.max(0,s.flash-dt)}
  for(let i=smokes.length-1;i>=0;i--){
   const m=smokes[i];m.ttl-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.r+=dt*9;
   if(m.ttl<=0)smokes.splice(i,1)
  }
  for(let i=dmgNums.length-1;i>=0;i--){
   const d=dmgNums[i];d.ttl-=dt;d.y+=d.vy*dt;d.vy*=.94;
   if(d.ttl<=0)dmgNums.splice(i,1)
  }
  if(seal&&(seal.time-=dt)<=0)seal=null;
  if(ending){if((wait-=dt)<=0)g.over(ending,'Wave '+wave+' · '+hp+' hearts left');return}
  if(wake&&(wake.time-=dt)<=0)wake=null;
  if(!active)return;
  wardCD=Math.max(0,wardCD-dt);
  if(warden&&(warden.time-=dt)<=0)bash();
  if(remaining&&(spawn-=dt)<=0){
   const boss=captain(wave)&&remaining===6+wave*2||wave===goal&&remaining===1;
   const runner=!boss&&remaining%4===0;
   const max=(28+wave*12+wave*wave*2.4)*(boss?4.6:runner?.72:1);
   foes.push({d:0,x:-28,y:route[0][1],armored:frost&&!runner&&wave>=2&&(remaining%3===0||boss),boss,runner,v:(66+7*wave)*(boss?.71:runner?1.4:1),hp:max,max,flash:0,slow:0,rank:remaining,burnTick:0});remaining--;spawn=.85-.04*wave
  }
  for(let i=beams.length-1;i>=0;i--)if((beams[i].ttl-=dt)<=0)beams.splice(i,1);
  for(const v of foes){
   v.burning=seal&&Math.hypot(v.x-seal.x,v.y-seal.y)<radius;
   if(v.burning){
    if(!v.marked){
     v.marked=true;v.root=.72;v.flash=.16;
     if(v.armored)g.burst(v.x,v.y,'#caedff',6);
     v.armored=false
    }
    const burnAmt=dt*(8+wave*2);
    v.hp-=burnAmt;v.burnTick=(v.burnTick||0)+dt;
    if(v.burnTick>=.45){v.burnTick=0;addDmg(v.x,v.y,Math.round((8+wave*2)*.45),'#ffe577',false)}
   }else v.marked=false;
  }
  const leaders=foes.filter(v=>v.boss&&!v.burning&&v.hp>0);
  for(const v of foes){
   v.haste=!v.boss&&!v.burning&&leaders.some(a=>Math.hypot(a.x-v.x,a.y-v.y)<120);
   v.root=Math.max(0,(v.root||0)-dt);
   v.held=warden&&Math.hypot(v.x-warden.x,v.y-warden.y)<=wardRadius;
   if(v.held){
    // Let the line press toward the shield so a stalled pack stays legible.
    const stop=warden.d-28-(v.rank%3)*17;
    if(!v.root&&v.d<stop)v.d=Math.min(stop,v.d+dt*37)
   }
   if(!v.root&&!v.held)v.d+=dt*v.v*(v.slow>0?.47:1)*(v.haste?1.35:1);v.slow-=dt;v.flash-=dt;[v.x,v.y]=point(v.d)}
  for(const s of slots)if(s.level){
   let target=null;
   for(const v of foes)if(v.hp>0&&Math.hypot(s.x-v.x,s.y-v.y)<range(s)&&(!target||v.d>target.d))target=v;
   if(target){
    const desired=Math.atan2(target.y-(s.y-14),target.x-s.x);
    let diff=desired-s.angle;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
    s.angle+=diff*Math.min(1,dt*14)
   }
   if((s.cool-=dt)<=0&&target)attack(s,target)
  }
  for(let i=foes.length-1;i>=0;i--){
   const v=foes[i];
   if(v.hp<=0){
    const n=v.boss?25:7;gold+=n;points+=n*4;g.score(points);g.fx('hit');
    g.burst(v.x,v.y,v.boss?'#ffdf68':'#ffba60',v.boss?24:8);
    if(v.boss){g.ring?.(v.x,v.y,'#ffdf68',88);g.flash?.('#ffe47a',.16);g.note?.(72,.22,'triangle',.22)}
    g.popup(v.x,v.y,'+'+n+'g','#ffdd74');foes.splice(i,1)
   }else if(v.x>=908){
    hp=Math.max(0,hp-(v.boss?3:1));foes.splice(i,1);g.shake(6);g.fx('boom');g.flash?.('#ff5544',.2)
   }
  }
  if(!hp){ending='Keep breached';wait=.65}
  else if(!foes.length&&!remaining){
   warden=null;wardCD=0;
   if(frost&&wave===goal&&hp>=8)g.medal(2);
   gold+=24;points+=wave*75;g.score(points);active=false;aiming=false;seal=null;recharge=0;beams.length=0;g.fx('clear');
   g.popup(480,255,'Wave '+wave+' cleared!','#fffcb1');
   if(wave===goal){ending='Keep defended!';wait=1}
  }
 }
 function wardCircle(x,y,preview){
  const lit=sunlit({x,y}),col=lit?'#ffeb87':mint;
  c.save();
  if(preview)c.setLineDash([9,6]);
  circle(x,y,wardRadius,col+'35',col,2);
  if(lit)circle(x,y,132,'#ffe57711',col+'88',2);
  c.setLineDash([]);
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5+clock*.37;
   circle(x+wardRadius*Math.cos(a),y+wardRadius*Math.sin(a),3,col)
  }
  c.restore()
 }
 function crest(x,y,size,col){
  c.save();c.translate(x,y);c.scale(size,size);
  path([-18,-13,0,-20,18,-13,16,6,10,16,0,22,-10,16,-16,6,-18,-13],col);
  path([-15,-11,0,-16,15,-11,13,5,9,13,0,18,-9,13,-13,5],'#0e3850');
  path([0,-16,15,-11,13,5,9,13,0,18],'#307190');
  path([0,-11,4,-3,11,0,4,3,0,12,-4,3,-11,0,-4,-3],col);
  c.restore()
 }
 function drawTower(s){
  const {x,y,level,kind,angle,recoil}=s,col=colors[kind];
  // Ground shadow & octagonal stone plinth
  circle(x,y+8,31,'rgba(4,16,24,0.58)');
  const plinthFill=level?acFade(c,y-14,38,'#545e78','#293146'):'#1b2d34';
  path([x-26,y+3,x-18,y-12,x+18,y-12,x+26,y+3,x+18,y+18,x-18,y+18],plinthFill);
  path([x-26,y+3,x-18,y-12,x+18,y-12,x+26,y+3,x+18,y+18,x-18,y+18,x-26,y+3],level?col:'#a5c9b088',level?2:1.6);
  if(!level){
   c.save();c.setLineDash([4,4]);circle(x,y+2,19,'rgba(125,212,175,0.08)','#9cd4be88',1.6);c.restore();
   txt(c,'+',x,y+3,26,'#edfecd');return
  }
  if(s.flash>0)acGlow(c,x,y-8,44,col+'99');
  if(kind===0){
   // === ARCHER WATCHTOWER with rotating bow/ballista evolving Lv1 -> Lv3 ===
   const bodyCol=level===1?'#7c5338':level===2?'#5f6a85':'#505a78';
   const trimCol=level===3?'#ffe175':level===2?'#c7d4eb':'#c7915c';
   rr(c,x-17,y-18,34,30,4,bodyCol,trimCol,1.8);
   // Stone/timber battlements along parapet
   for(let j=-1;j<=1;j++)rr(c,x+j*12-4,y-23,8,7,1,level===3?'#ffd86b':'#8e98b5','#242a40',1);
   // Pointed watchtower canopy/pennant on Lv2-3
   if(level>=2){
    path([x+15,y-22,x+15,y-38],'#dcdce8',2);
    path([x+16,y-38,x+29,y-33+Math.sin(clock*7+x)*2,x+16,y-28],level===3?'#ffda59':'#eb5954')
   }
   // Rotating Bow / Crossbow Ballista Turret
   c.save();c.translate(x,y-15);c.rotate(angle);
   const pull=recoil*6;
   circle(0,0,8+level,'#382825',trimCol,1.5);
   // Curved limbs
   c.strokeStyle=level===3?'#ffe377':level===2?'#c4d6ef':'#e0a458';
   c.lineWidth=level===3?3.5:2.8;
   c.beginPath();c.moveTo(4,-14-level*2);c.quadraticCurveTo(13,0,4,14+level*2);c.stroke();
   // Bowstring
   path([4,-14-level*2,-6+pull,0,4,14+level*2],'#fff4d9bb',1.3);
   // Knocked arrow(s)
   const bolts=level===3?[-3,3]:[0];
   for(const by of bolts){
    path([-6+pull,by,15-pull*.5,by],'#fff5c8',2.2);
    path([18-pull*.5,by,12-pull*.5,by-3.5,12-pull*.5,by+3.5],col)
   }
   c.restore()
  }else if(kind===1){
   // === FROST SPIRE with floating glowing crystal evolving Lv1 -> Lv3 ===
   const bob=Math.sin(clock*4.2+x)*.3*10;
   // Arcane stone pedestal & frosted pillars
   path([x-18,y+12,x-12,y-12,x+12,y-12,x+18,y+12],level===3?'#2d4a75':'#2c3c5c');
   path([x-18,y+12,x-12,y-12,x+12,y-12,x+18,y+12,x-18,y+12],'#99e8ff',1.5);
   if(level>=2){
    for(const dx of [-16,16])path([x+dx-3,y+6,x+dx,y-22,x+dx+3,y+6],'#66c9e8')
   }
   // Glowing glacial aura behind floating crystal
   acGlow(c,x,y-22+bob,24+level*7,'#62f7ff66');
   // Lv3 rotating snowflake halo
   if(level===3){
    c.save();c.translate(x,y-24+bob);c.rotate(clock*1.5);
    for(let k=0;k<6;k++){
     const a=k*Math.PI/3;
     path([Math.cos(a)*10,Math.sin(a)*10,Math.cos(a)*19,Math.sin(a)*19],'#d6ffffcc',1.8)
    }
    c.restore()
   }
   // Main faceted ice crystal
   const ch=14+level*3,cw=8+level*1.6,cy=y-23+bob;
   path([x,cy-ch,x+cw,cy,x,cy+ch*.75,x-cw,cy],'#6bfaff');
   path([x,cy-ch,x,cy+ch*.75,x-cw,cy],'#d9ffff');
   path([x,cy-ch,x+cw,cy,x,cy],'#35b8de');
   // Lv2+ orbiting miniature frost shards
   if(level>=2){
    for(let k=0;k<level;k++){
     const oa=clock*2.8+k*(Math.PI*2/level);
     const ox=x+Math.cos(oa)*18,oy=cy+Math.sin(oa)*7;
     path([ox,oy-5,ox+3,oy,ox,oy+5,ox-3,oy],'#e0ffff')
    }
   }
  }else if(kind===2){
   // === MORTAR CANNON TURRET with rotating barrel & recoil evolving Lv1 -> Lv3 ===
   // Heavy armored iron bastion
   circle(x,y-2,18+level,'#3c3a4b',level===3?'#ffbe6b':'#a4aab8',2);
   circle(x,y-2,13+level,'#272536','#5a5870',1.4);
   // Stacked cannonballs beside bastion on Lv2+
   if(level>=2){
    for(const [bx,by] of [[-17,11],[-11,11],[-14,6]])circle(x+bx,y+by,3.5,'#232535','#9aa4bd',1)
   }
   // Rotating chunky mortar cannon barrel with physical recoil
   c.save();c.translate(x,y-4);c.rotate(angle);
   const kick=recoil*7;
   const barrels=level===3?[-5.5,5.5]:[0];
   for(const by of barrels){
    rr(c,-10-kick,by-6.5,27+level*2,13,4,level===3?'#55393d':'#373b4e',level===3?'#ffca78':'#9ba3b8',1.6);
    // Brass reinforcement bands
    rr(c,-2-kick,by-6.5,4,13,1,level>=2?'#f0b85c':'#788299');
    rr(c,12+level*2-kick,by-7.5,5,15,2,level>=2?'#ffad5e':'#8a94ad','#222',1);
    if(recoil>.45)acGlow(c,20+level*2-kick,by,18,'#ffcf66cc')
   }
   // Iron breech cap
   circle(-7-kick,0,7+level*.6,'#4d495f',col,1.5);
   c.restore()
  }else{
   // === TESLA COIL with copper rings & crackling lightning arcs evolving Lv1 -> Lv3 ===
   // Arcane insulated stone spire
   path([x-15,y+12,x-9,y-18,x+9,y-18,x+15,y+12],'#372b52');
   path([x-15,y+12,x-9,y-18,x+9,y-18,x+15,y+12,x-15,y+12],'#c49dff',1.4);
   // Copper transformer rings (1/2/3 rings matching level!)
   for(let r=0;r<level;r++){
    const ry=y-2-r*9;
    rr(c,x-15+r*1.5,ry-2.5,30-r*3,5,2.5,'#d98d54','#ffe0a8',1)
   }
   // Top plasma orb & ambient crackling lightning arcs
   const orbY=y-22-level*3;
   acGlow(c,x,orbY,18+level*7,'#c482ff88');
   circle(x,orbY,6+level*1.5,'#f0d9ff','#b06dff',2);
   circle(x-2,orbY-2,2.5,'#ffffff');
   // Live ambient crackling arcs dancing around the coil
   const arcs=level+1;
   for(let k=0;k<arcs;k++){
    const a1=clock*(4+k*1.7)+k*2.1,r1=13+level*3;
    const tx=x+Math.cos(a1)*r1,ty=orbY+Math.sin(a1)*r1*.7;
    const mx=(x+tx)*.5+Math.sin(clock*35+k*7)*4,my=(orbY+ty)*.5+Math.cos(clock*31+k*5)*4;
    path([x,orbY,mx,my,tx,ty],'#e5c8ffaa',2.2);
    path([x,orbY,mx,my,tx,ty],'#ffffffcc',.9)
   }
  }
  // Evolution level stars/pips along front of plinth
  rr(c,x-18,y+11,36,10,5,'#111a2e','#ffffff22',1);
  for(let j=0;j<level;j++)circle(x+10*(j-(level-1)/2),y+16,3.1,col,'#111a2e',.8)
 }
 function drawFoe(v){
  const x=v.x,bob=Math.sin(clock*11+v.d*.18)*2.5,y=v.y+bob,r=v.boss?21:v.runner?11:15;
  circle(x,v.y+r*.65,r*.95,'rgba(12,10,28,0.45)');
  if(v.held&&warden)path([x-r,y+r,x,y+r+5,x+r,y+r],mint,4);
  if(v.haste||v.burning)circle(x,y,r+5,'transparent',v.burning?'#fff98a':'#fa4176',3);
  // Boss flowing warlord cloak
  if(v.boss){
   const flutter=Math.sin(clock*9)*4;
   path([x-18,y-6,x-26,y+16+flutter,x+18,y+16-flutter,x+16,y-6],'#5c163a')
  }
  const body=v.flash>0?'#ffffff':v.slow>0?'#4895eb':v.boss?'#8e3da8':v.runner?'#ff8647':'#cf3858';
  // Expressive medieval invader silhouette (shoulders + head)
  circle(x,y+3,r*.92,body,'#3a1326',2.5);
  circle(x,y-r*.25,r*.72,body,'#3a1326',2.2);
  // Armored knight visor helmet & steel pauldrons
  if(v.armored){
   rr(c,x-r*.85,y-r*.95,r*1.7,r*.82,5,'#98b4e3','#f0f7ff',1.8);
   rr(c,x-r*.55,y-r*.45,r*1.1,3.5,1.5,'#1a243d');
   rr(c,x-2.5,y-r-2,5,r*.85,2,'#e3f2ff')
  }
  // Glowing fierce eyes
  for(const h of [-1,1])circle(x+h*r*.3,y-r*.22,v.boss?3.2:2.4,v.boss?'#ffe56b':'#fef9df');
  // Boss Jeweled Golden Crown!
  if(v.boss){
   path([x-15,y-17,x-19,y-33,x-7,y-24,x,y-36,x+7,y-24,x+19,y-33,x+15,y-17],'#ffd852');
   path([x-15,y-17,x-19,y-33,x-7,y-24,x,y-36,x+7,y-24,x+19,y-33,x+15,y-17,x-15,y-17],'#73440a',1.4);
   circle(x,y-23,3,'#ff4d6d');circle(x-9,y-22,2,'#5ceeff');circle(x+9,y-22,2,'#5ceeff')
  }
  const bar=y-r-(v.boss?20:9);
  rr(c,x-r,bar,r*2,5,2,'#381620');rr(c,x-r,bar,Math.max(0,2*r*v.hp/v.max),5,2,v.boss?'#ffdf60':'#8aff70')
 }
 function draw(){
  c.fillStyle=acFade(c,0,540,frost?'#1a3357':'#0e3e34',frost?'#2d5278':'#1f6448',frost?'#162d47':'#123c36');c.fillRect(0,0,960,540);
  for(const [x,y,r] of woods){
   circle(x,y+4,r*.95,frost?'#17314a':'#0c3329');
   path([x-r,y+5,x,y-r*1.6,x+r,y+5],frost?'#3d6a87':'#236b49');
   path([x,y-r*1.6,x+r,y+5,x,y+5],frost?'#274d68':'#124a3c');
   if(frost)path([x-r*.45,y-r*.65,x,y-r*1.6,x+r*.45,y-r*.65],'#d7eeffcc')
  }
  if(frost){
   rr(c,0,0,960,540,0,'rgba(110,145,235,0.16)');
   for(let i=0;i<87;i++)circle((i*197+Math.sin(clock+i)*12)%960,(i*137+clock*34)%457,1.8,'#e5f4ffb8')
  }
  // Shaded stone-bordered cobblestone road
  c.lineJoin='round';path(route.flat(),frost?'#3a4c7d':'#5b4232',56);path(route.flat(),frost?'#86b5ed':'#bf9360',46);
  path(route.flat(),frost?'#b4d9fc':'#deb27a',36);
  for(let i=54;i<length-45;i+=74){
   let [x,y]=point(i),[a,b]=point(i+1);
   c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
   path([-4,-7,3,0,-4,7],frost?'#557bb899':'#89603488',4);c.restore()
  }
  if(seal)rune(seal.x,seal.y,false);
  if(warden)wardCircle(warden.x,warden.y,false);
  for(const v of foes)if(v.boss&&!v.burning)circle(v.x,v.y,120,'#ff286022','#ff839aad',2);
  // Detailed Medieval Keep Fortress at right exit
  path([914,148,914,104],'#3b273c',4);
  path([916,104,950,112+Math.sin(clock*6)*3,916,124],'#ff5952');
  rr(c,876,149,64,62,5,'#757d99','#d9e2ec',2.5);
  rr(c,868,140,20,72,3,'#8891ad','#e4ecf5',2);
  rr(c,926,140,20,72,3,'#8891ad','#e4ecf5',2);
  for(let j=0;j<4;j++)rr(c,867+22*j,130,13,13,2,'#dce5ee','#515870',1);
  // Arched portcullis gate + glowing fortress torches
  rr(c,897,178,22,32,9,'#1f2136','#b5bfcf',1.5);
  for(let gx=902;gx<=914;gx+=4)path([gx,180,gx,208],'#58627a',1.4);
  for(const tx of [889,927]){acGlow(c,tx,174,14,'#ffbe4d88');circle(tx,174,3,'#fff0a8')}
  // Crisp Target Range Circle Preview (plus Upgrade Range Preview ring!)
  if(hover&&!aiming){
   const rNow=range(hover),col=colors[hover.level?hover.kind:selection];
   const rg=c.createRadialGradient(hover.x,hover.y,rNow*.55,hover.x,hover.y,rNow);
   rg.addColorStop(0,'rgba(152,255,214,0.03)');rg.addColorStop(1,col+'26');
   circle(hover.x,hover.y,rNow,rg,col+'cc',2.2);
   if(hover.level>0&&hover.level<3){
    c.save();c.setLineDash([6,6]);
    circle(hover.x,hover.y,rNow+13,'#0000','#ffe67caa',1.8);
    c.restore()
   }
  }
  for(const s of slots)drawTower(s);
  for(const v of [...foes].sort((a,b)=>+a.boss- +b.boss))drawFoe(v);
  // Rich weapon projectiles, arcs, cannon smoke & blasts
  for(const b of beams){
   const frac=clamp(1-b.ttl/b.maxTtl,0,1);
   if(b.kind===3){
    // Crackling multi-segment Tesla lightning with branch fork
    const dx=b.tx-b.x,dy=b.ty-b.y,px=-dy*.12,py=dx*.12;
    const s1=Math.sin(b.seed*3.1),s2=Math.cos(b.seed*5.7);
    const pts=[b.x,b.y,b.x+dx*.33+px*s1,b.y+dy*.33+py*s1,b.x+dx*.67-px*s2,b.y+dy*.67-py*s2,b.tx,b.ty];
    path(pts,b.color,6.5*(1-frac*.4));path(pts,'#ffffff',2.2);
    circle(b.tx,b.ty,10*(1-frac),'#ffffffaa')
   }else if(b.kind===2){
    // Arcing fiery Mortar shell + expanding shockwave blast
    const mx=b.x+(b.tx-b.x)*Math.min(1,frac*2.2);
    const my=b.y+(b.ty-b.y)*Math.min(1,frac*2.2)-Math.sin(Math.min(1,frac*2.2)*Math.PI)*48;
    if(frac<.45){circle(mx,my,5,'#252333','#ffb86c',2);acGlow(c,mx,my,14,'#ff8f3a99')}
    else{
     const bf=(frac-.45)/.55;
     circle(b.tx,b.ty,14+bf*68,'rgba(255,148,68,'+(.32*(1-bf))+')','#ffd596',3*(1-bf))
    }
   }else if(b.kind===1){
    // Crystalline Frost beam + ice burst
    path([b.x,b.y,b.tx,b.ty],'#6bfaff66',7);
    path([b.x,b.y,b.tx,b.ty],'#e6ffff',2.4);
    circle(b.tx,b.ty,12*(1-frac),'#8ef8ff88')
   }else{
    // Crisp fletched Archer arrow streak
    const ang=Math.atan2(b.ty-b.y,b.tx-b.x);
    const ax=b.x+(b.tx-b.x)*Math.min(1,.35+frac*.65),ay=b.y+(b.ty-b.y)*Math.min(1,.35+frac*.65);
    path([b.x,b.y,ax,ay],'rgba(255,222,130,0.42)',2);
    path([ax-Math.cos(ang)*16,ay-Math.sin(ang)*16,ax,ay],'#fff8cf',3)
   }
  }
  for(const m of smokes){
   c.save();c.globalAlpha=clamp(m.ttl/m.maxTtl,0,1)*.6;
   circle(m.x,m.y,m.r,m.col);c.restore()
  }
  // Floating damage numbers
  for(const d of dmgNums){
   c.save();c.globalAlpha=clamp(d.ttl/d.maxTtl*1.6,0,1);
   txt(c,d.text,d.x,d.y,d.big?18:13,d.col);c.restore()
  }
  // Hover upgrade tooltip badge
  if(hover&&!aiming){
   const s=hover,ty=s.y>350?s.y-58:s.y+30;
   const lbl=s.level===3?'MAX LVL':s.level?'Lv.'+s.level+'→'+(s.level+1)+' · '+price(s)+'g':names[selection]+' · '+price(s)+'g';
   rr(c,s.x-54,ty,108,24,7,'rgba(10,20,34,0.92)',colors[s.level?s.kind:selection],1.5);
   txt(c,lbl,s.x,ty+12,13,'#ffef9c')
  }
  if(warden){
   const {x,y,time}=warden,col=sunlit(warden)?'#ffeb87':mint;
   circle(x,y,25,'#06223bcc');
   crest(x,y,.96,col);
   c.beginPath();c.arc(x,y,27,-Math.PI/2,Math.PI*(time*2/wardSpan-.5));c.strokeStyle=col;c.lineWidth=4;c.stroke()
  }
  if(wake){
   const {x,y,r,col,time}=wake,f=1-time/.45;
   c.save();c.globalAlpha=clamp(time/.45,0,1);
   circle(x,y,r*f,col+'38',col,6*(1-f*.5));
   circle(x,y,r*f*.68,'#0000','#ffffffcc',2.5);c.restore()
  }
  if(aiming==='ward'){
   wardCircle(...point(aim),true);
   crest(...point(aim),1,mint)
  }else if(aiming)rune(...point(aim),true);
  rr(c,0,0,960,43,0,'#0b1e28');
  const leader=foes.find(v=>v.boss);
  // Dramatic Boss Crown & Health Bar when a Boss Captain is on the field
  if(leader){
   rr(c,292,48,376,36,11,'rgba(16,10,26,0.9)',leader.burning?'#ffe478':'#ff5c7c',2);
   path([307,72,304,58,312,64,317,55,322,64,330,58,327,72],'#ffd852');
   txt(c,leader.burning?'CAPTAIN SEALED':(frost?'FROST WARLORD':'WAR CAPTAIN'),395,59,12,leader.burning?'#ffe478':'#ff99ad');
   txt(c,Math.ceil(leader.hp)+' / '+Math.round(leader.max),652,59,12,'#ffe9cc','right');
   rr(c,340,68,314,9,4,'#381625');
   rr(c,340,68,Math.max(4,314*clamp(leader.hp/leader.max,0,1)),9,4,acFade(c,68,9,'#ff9666','#e03052'))
  }
  txt(c,'GOLD  '+gold,77,22,20,'#ffe187');
  const usable=active&&(warden||!wardCD);
  const lit=warden&&sunlit(warden);
  rr(c,161,3,207,37,9,usable?'#184642':'#1a303b',lit?'#ffdc75':usable?mint:'#548b88',2);
  crest(183,22,.64,lit?'#ffe27c':mint);
  const action=warden?(lit?'Sun bash ':'Bash ')+warden.time.toFixed(1)+'s':aiming==='ward'?'Cancel':wardCD?'Warden '+Math.ceil(wardCD)+'s':'Warden';
  txt(c,'W   '+action,279,22,18,lit?'#ffdf80':usable?mint:'#b2d8d5');
  txt(c,'WAVE   '+wave+' / '+goal,480,22,19,'white');chip(642,4,103,34,speed+'× speed',speed>1);txt(c,'♥   '+hp,880,22,21,'#ff8a84');
  rr(c,0,434,960,106,0,'#091a25');
  const hints=['Rapid fire','Slows a target','Blast radius','Chains through armor'];
  const note=aiming==='ward'?'Warden  ·  Tap the road or use ← → and Enter to hold foes for 3 seconds':
   aiming?'Tap the road or use ← → and Enter  ·  Sun Seal burns, stuns and strips armor':
   !active&&captain(wave+1)?'Captain incoming!  ·  Seal the crown to stop its speed aura':
   warden?(lit?'Sun bash ready!  ·  Tap the shield or press W to blast the whole pack':
    !recharge?'Cast a Sun Seal on the shield to double bash damage':'Tap the shield or press W to bash now and drive foes back'):
   active&&!wardCD?'Tap the road or press W to trap foes  ·  W again to bash':
   leader?(leader.burning?'Captain silenced!':'Sun Seal silences the captain’s speed aura'):
   names[selection]+'  ·  '+hints[selection]+'     /     Tap a site to build or upgrade';
  txt(c,note,480,454,18,aiming?'#ffe487':'#c4e6e2');
  names.forEach((n,i)=>chip(14+174*i,476,163,48,n+'   '+prices[i]+'g',selection===i));
  if(active){
   const label=aiming?'Cancel aim':seal?'Burning  '+Math.ceil(seal.time)+'s':recharge?'Sun Seal  '+Math.ceil(recharge)+'s':'Aim Sun Seal';
   rr(c,716,476,227,48,10,recharge?'#30293b':'#ffcf63','#ffe192',2);
   txt(c,label,829,500,19,recharge?'#ffdd97':'#392130');
   if(recharge)rr(c,720,518,219*(1-recharge/delay),4,2,'#ffbf52')
  }else chip(716,476,227,48,'Send wave '+Math.min(goal,wave+1),true)
 }
 function pointer(type,x,y){
  if(aiming&&y>=43&&y<434){
   nearest(x,y);if(type==='down'&&!ending){hover=null;commit()}return
  }
  hover=slots.find(s=>Math.hypot(x-s.x,y-s.y)<38);
  if(type!=='down'||ending)return;
  if(inside(x,y,161,0,207,43))order();
  else if(warden&&Math.hypot(x-warden.x,y-warden.y)<37)bash();
  else if(hover&&!aiming)build(hover);
  else if(active&&!wardCD&&y>=43&&y<434){
   nearest(x,y);
   const [a,b]=point(aim);
   if(Math.hypot(a-x,b-y)<48)guard()
  }
  else if(inside(x,y,716,476,227,48))send();
  else if(inside(x,y,14,476,696,48))selection=Math.floor((x-14)/174);
  else if(inside(x,y,642,0,103,43))speed=3-speed
 }
 return {draw,update,pointer,key(k){
  if(ending)return;
  if(k==='KeyW'){order();return}
  if(k==='Space')send();
  if(aiming){
   if(k==='ArrowLeft'||k==='ArrowRight')aim=clamp(aim+(k==='ArrowLeft'?-72:72),56,length-12);
   if(k==='Enter')commit();
   return
  }
  if(/^Digit[1234]$/.test(k))selection=+k.at(-1)-1;
  if(k==='KeyF')speed=3-speed;
  if(k==='ArrowLeft'||k==='ArrowRight'){
   focus=focus<0?0:(focus+(k==='ArrowRight'?1:-1)+slots.length)%slots.length;
   hover=slots[focus]
  }
  if(k==='Enter'&&hover)build(hover)
 }}
}

// === summitSolitaire ===
function summitSolitaire(g){
 const c=g.ctx,{inside,path,circle}=tacticsArt(g),twin=g.mode===1,last=twin?4:3;
 const deck=Array.from({length:52},(_,i)=>i),layout=[],history=[],ranks=['A',2,3,4,5,6,7,8,9,10,'J','Q','K'];
 for(let i=51;i>0;i--){const j=Math.floor(rand(0,i+1));[deck[j],deck[i]]=[deck[i],deck[j]]}
 for(let row=0;row<=last;row++)for(let i=0;i<10;i++)if(row===last||i%(twin?5:3)<=row&&(twin||i<9))
  layout.push({u:i,row,x:75+90*i+45*(last-row),y:292-(last-row)*(twin?51:68)});
 for(const card of layout)card.kids=layout.flatMap((b,i)=>b.row===card.row+1&&(b.u===card.u||b.u===card.u+1)?[i]:[]);
 const total=layout.length,near=(a,b)=>[1,12].includes(Math.abs(a%13-b%13));
 // Start with a playable rank, swapping two stock cards when possible.
 const first=deck.findIndex((n,i)=>i>=total&&deck.slice(total-10,total).some(m=>near(m,n)));
 if(first>total)[deck[first],deck[total]]=[deck[total],deck[first]];
 let used=Array(total).fill(false),stock=total+1,open=deck[total],prevOpen=open,streak=0,score=0,hover=-1,focus=-1,delay=0,completed=false;
 let wild=false,armed=false,charge=0,camp=-1,packing=false,time=0;
 const flights=[],flameSparks=[],scale=[60,62,64,67,69,72,74,76,79,81,84,86];
 const spot={x:644,y:441};
 // A card in Camp leaves the mountain but does not count as cleared.
 const free=i=>!used[i]&&layout[i].kids.every(j=>used[j]);
 const available=i=>camp===i||free(i);
 const match=i=>available(i)&&near(deck[i],open);
 const playable=i=>packing?free(i):available(i)&&(armed||match(i));
 const count=()=>used.filter(Boolean).length-(camp>=0?1:0);
 const pos=i=>i===camp?spot:layout[i];
 const indices=layout.map((_,i)=>i);
 const choices=()=>indices.filter(playable).sort((a,b)=>pos(a).x-pos(b).x);
 const reveals=indices.map(i=>indices.filter(j=>layout[j].kids.includes(i)));
 const opens=i=>reveals[i].filter(j=>!used[j]&&layout[j].kids.every(k=>k===i||used[k]));
 function toggle(){
  if(delay||!wild)return;
  packing=false;armed=!armed;focus=hover=-1;g.fx('click');g.note?.(armed?76:64,.09,'sine',.14)
 }
 function shelter(){
  if(delay)return;
  if(camp>=0){
   if(playable(camp))move(camp);
   else g.popup(spot.x,419,'Needs '+ranks[(deck[camp]+12)%13]+' or '+ranks[(deck[camp]+1)%13],'#fff2b6');
   return
  }
  armed=false;packing=!packing;focus=hover=-1;g.fx('click');g.note?.(packing?71:60,.09,'sine',.14)
 }
 function move(i){
  if(delay||i<0&&stock===52||i>=0&&!playable(i))return;
  history.push({stock,open,used:used.slice(),streak,score,wild,charge,armed,focus,camp,packing});
  const {x,y}=i<0?{x:322,y:441}:pos(i);
  const toCamp=packing&&i>=0;
  prevOpen=open;
  flights.push({
   x,y,t:0,n:i<0?deck[stock]:deck[i],
   dest:toCamp?spot:{x:480,y:441},
   col:toCamp?'#62ffe4':i<0?'#94dfff':streak>=4?'#ffe066':'#99f7ea',
   toCamp,trail:[]
  });
  if(i<0){open=deck[stock++];streak=charge=0;g.fx('click');g.note?.(52,.09,'sine',.13)}
  else if(packing){
   const exposed=opens(i);
   if(exposed.length===2)g.medal(1);
   used[i]=true;camp=i;g.fx('click');g.note?.(69,.12,'triangle',.16);
   for(const j of exposed)g.burst(layout[j].x,layout[j].y,'#8cfff2',13)
  }else{
   const spent=!match(i);
   if(camp===i){g.medal(0);camp=-1}
   if(spent)wild=false;
   else if(!wild&&++charge===4){
    charge=0;wild=true;
    g.burst(151,451,'#bdbaff',22);g.ring?.(151,448,'#d4b8ff',68);
    g.popup(151,448,'Wild ready!','#ede1ff');
    g.note?.(72,.14,'triangle',.2);g.note?.(79,.22,'sine',.18)
   }
   used[i]=true;open=deck[i];streak++;
   score+=streak*25;
   const noteMidi=scale[Math.min(scale.length-1,streak-1)];
   g.note?.(noteMidi,.18,'triangle',.22);
   if(streak>=3)g.note?.(noteMidi+7,.15,'sine',.12);
   const isPeak=i>=0&&layout[i]&&layout[i].row===0;
   if(isPeak){
    g.ring?.(x,y,'#ffdf6c',84);g.burst(x,y,'#ffdf6c',22);
    g.popup(x,y-22,'PEAK CLEAR!','#ffe47a');
    g.note?.(noteMidi+12,.24,'triangle',.2)
   }else if(streak>=5){
    g.ring?.(x,y,'#ffbe55',64)
   }
   g.burst(x,y,spent?'#cbafff':'#ffe28b',streak>=4?16:10);
   g.popup(x,y,'+'+streak*25+(streak>=3?' ×'+streak:''),streak>=5?'#ffae52':'#ffef94');
   g.fx('score')
  }
  armed=packing=false;hover=focus=-1;completed=count()===total;
  if(completed){
   if(52-stock>=9)g.medal(2);
   score+=500+50*(52-stock);delay=1.2;
   g.flash?.('#ffe47a',.25);g.ring?.(480,220,'#ffe47a',180);
   g.note?.(72,.18,'triangle',.22);g.note?.(76,.22,'triangle',.22);g.note?.(79,.28,'triangle',.24)
  }else if(stock===52&&!indices.some(match)){
   if(wild)armed=true;
   else if(camp<0&&indices.some(i=>free(i)&&opens(i).length))packing=true;
   else delay=3.5
  }
  g.score(score)
 }
 function undo(){
  if(!history.length)return;
  ({stock,open,used,streak,score,wild,charge,armed,focus,camp,packing}=history.pop());
  prevOpen=open;hover=-1;completed=false;delay=0;flights.length=0;g.score(score);g.fx('click')
 }
 function pointer(type,x,y){
  hover=layout.findIndex((b,i)=>free(i)&&inside(x,y,b.x-44,b.y-46,88,92));
  if(inside(x,y,573,385,142,150))hover=camp;
  if(type!=='down')return;
  focus=-1;
  if(inside(x,y,742,394,192,130))undo();
  else if(inside(x,y,573,385,142,150))shelter();
  else if(inside(x,y,257,380,131,154))move(-1);
  else if(inside(x,y,47,392,195,123))toggle();
  else if(hover>=0)move(hover)
 }
 function key(k){
  if(k==='Space')move(-1);
  if(k==='KeyZ')undo();
  if(k==='KeyW')toggle();
  if(k==='KeyC')shelter();
  if(k==='ArrowLeft'||k==='ArrowRight'||k==='Enter'){
   const list=choices();
   if(!list.length||delay)return;
   if(k==='Enter'){move(list.includes(focus)?focus:list[0]);return}
   hover=-1;
   const n=list.indexOf(focus),right=k==='ArrowRight';
   focus=list[n<0?(right?0:list.length-1):(n+(right?1:-1)+list.length)%list.length]
  }
 }
 function peak(x,y,r,fill,snow){
  path([x-r,y+r,x,y,x+r,y+r],fill);
  path([x-.46*r,y+.46*r,x,y,x+.46*r,y+.46*r,x+.16*r,y+.36*r,x,y+.53*r,x-.16*r,y+.31*r],snow)
 }
 function card(x,y,n,highlight='',covered=false){
  const back=covered&&!twin||n===-1;
  // Soft layered drop shadow
  rr(c,x-36,y-38,76,88,9,'rgba(3,14,28,0.48)');
  if(highlight&&!covered){
   rr(c,x-41,y-47,82,94,11,highlight+'2b',highlight,2.2)
  }
  if(back){
   const bg=acFade(c,y-44,88,'#21477d','#11294f');
   rr(c,x-38,y-44,76,88,9,bg,'#9bc4eb',1.6);
   rr(c,x-33,y-39,66,78,6,'#1f477d','#e0c17899',1.2);
   circle(x+12,y-14,8,'#ffe894');
   peak(x+9,y-6,21,'#729ee1','#e2eeff');
   peak(x-7,y-12,27,'#173868','#a2ddff');
   path([x-23,y+23,x+23,y+23],'#8bcfff',2);
   return
  }
  // Razor-sharp white card stock (muted cool slate-gray if covered in Twin Peaks)
  const face=covered?acFade(c,y-44,88,'#b3cad8','#92afc0'):highlight==='#ffd053'?acFade(c,y-44,88,'#ffffff','#fff3c4'):highlight==='#62ffe4'?acFade(c,y-44,88,'#ffffff','#d4fff5'):highlight?acFade(c,y-44,88,'#ffffff','#efe2ff'):acFade(c,y-44,88,'#ffffff','#eaf0f8');
  rr(c,x-38,y-44,76,88,9,face,highlight||(covered?'#68889c':'#c8d6e6'),highlight?3.2:1.4);
  const suit=n/13|0,rankIdx=n%13,isRed=suit===1||suit===2;
  const col=isRed?'#cc1b3b':'#0f1c38';
  const sym='♠♥♦♣'[suit],rk=ranks[rankIdx];
  // Crisp top-left rank & suit pips
  txt(c,rk,x-17,y-22,25,col,'center',800);
  txt(c,sym,x+18,y-22,21,col,'center',700);
  if(!covered){
   // Face card court frame (J/Q/K) or crisp large center suit pip
   if(rankIdx>=10){
    rr(c,x-24,y-4,48,38,5,isRed?'rgba(204,27,59,0.08)':'rgba(15,28,56,0.07)',isRed?'rgba(204,27,59,0.28)':'rgba(15,28,56,0.22)',1.1);
    txt(c,rk,x-6,y+15,24,col,'center',900);
    txt(c,sym,x+13,y+16,18,col,'center',700)
   }else{
    txt(c,sym,x,y+16,rankIdx===0?42:35,col,'center',700)
   }
   // Subtle glossy sheen sweeping across uncovered playable cards
   if(highlight){
    c.save();c.beginPath();c.roundRect(x-37,y-43,74,86,8);c.clip();
    const sweep=((time*1.3+x*.004)%1.8)-.4;
    const gx=x-38+sweep*110;
    const sheen=c.createLinearGradient(gx-22,y-44,gx+22,y+44);
    sheen.addColorStop(0,'rgba(255,255,255,0)');
    sheen.addColorStop(.5,'rgba(255,255,255,0.44)');
    sheen.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=sheen;c.fillRect(x-38,y-44,76,88);
    c.restore()
   }
  }
 }
 function drawStreakFlame(){
  const sx=742,sy=3,sw=206,sh=28;
  const hot=streak>=5,warm=streak>=3,lit=streak>=2;
  const col=hot?'#72ffe8':warm?'#ff9847':lit?'#ffdf68':'#6e8da8';
  rr(c,sx,sy,sw,sh,14,'rgba(12,24,42,0.88)',lit?col:'#39556e',lit?2:1.2);
  // Tier indicator dots (×2 ×3 ×5)
  const tiers=[[2,sx+36],[3,sx+68],[5,sx+100]];
  for(const [req,tx] of tiers){
   const on=streak>=req;
   rr(c,tx-14,sy+6,28,16,8,on?col:'rgba(255,255,255,0.07)');
   txt(c,'×'+req,tx,sy+15,11,on?'#0e1b2c':'#6d8aa3')
  }
  // Animated glowing flame emblem when streak >= 2
  const fx=sx+136,fy=sy+16;
  if(lit){
   const flick=Math.sin(time*16)*2.2;
   acGlow(c,fx,fy,18,col+'77');
   path([fx,fy-12-flick*.6,fx+8,fy-1,fx+5,fy+9,fx,fy+11,fx-5,fy+9,fx-8,fy-1],hot?'#4fffe2':'#ff7326');
   path([fx,fy-7-flick*.4,fx+4.5,fy+1,fx,fy+8,fx-4.5,fy+1],hot?'#ffffff':'#ffe86e')
  }
  txt(c,'×'+streak,sx+176,sy+15,17,lit?col:'#c5dae8')
 }
 function draw(){
  c.fillStyle=acFade(c,0,370,twin?'#331f5f':'#082d48',twin?'#a65483':'#147c87',twin?'#ffc490':'#8dddc4');c.fillRect(0,0,960,540);
  for(let i=0;i<85;i++)rr(c,i*473%960,35+i*113%197,2,2,1,'#ecffff75');
  circle(848,100,38,'#ffeab320');circle(848,100,28,'#ffedba');
  for(const [x,y] of [[-30,155],[380,106],[690,167],[1020,98]])peak(x,y,380-y,twin?'#583e71':'#1b5366','#b9deeb80');
  for(const [x,y] of [[100,185],[545,195],[873,178]])peak(x,y,377-y,twin?'#372950':'#16354b','#9ec9e65e');
  rr(c,0,0,960,34,0,'#0c1b31cc');
  txt(c,'CLEAR   '+count()+' / '+total,28,18,19,'#c6f6ed','left');
  for(let i=0,n=count();i<total;i++)rr(c,430-total*7+i*14,13,10,9,3,i<n?'#ffe682':'#37556e');
  drawStreakFlame();
  for(const sp of flameSparks){
   c.save();c.globalAlpha=clamp(sp.ttl/sp.maxTtl,0,1);
   circle(sp.x,sp.y,sp.r,sp.col);c.restore()
  }
  for(let i=0;i<total;i++){
   const {x,y,row}=layout[i];
   if(!used[i]){
    const selected=i===focus;
    if(selected)rr(c,x-43,y-52,86,98,12,'#071733','#64fcff',4);
    const lift=selected||i===hover?5:0;
    card(x,y-lift,deck[i],packing&&free(i)?'#62ffe4':match(i)?'#ffd053':playable(i)?'#be84ff':'',!free(i));
    if(packing&&free(i)){
     const n=opens(i).length;
     if(n){
      rr(c,x-26,y+2-lift,52,32,9,'#095660','#75ffe5',2);
      txt(c,'↑'+n,x,y+19-lift,23,'#affff3')
     }
    }
   }else if(!row){
    path([x-12,y+19,x-12,y-20],'#fff9d3',4);
    path([x-10,y-20,x+22,y-11+Math.sin(time*5+i)*2,x-10,y-1],'#ffce5d')
   }
  }
  rr(c,0,344,960,196,0,'#071b2e');
  rr(c,0,344,960,38,0,'#17354c');
  const good=indices.some(match);
  const hint=completed?'All peaks clear!   +'+(500+50*(52-stock))+' bonus':delay?'No moves left · Undo to retry':
   packing?'Choose a card to store  ·  ↑ shows how many it uncovers':
   armed?'Pick a purple card · Gold saves your Wild':
   good?'Play  '+ranks[(open+12)%13]+'  or  '+ranks[(open+1)%13]+(camp>=0&&match(camp)?'   ·   Camp is playable!':''):
   (stock<52?'Draw':'No draws left')+(camp<0?'  ·  Tap Camp to store a card':'')+(wild?'  ·  Use Wild':'');
  txt(c,hint,480,364,22,packing?'#91ffed':armed?'#e8cbff':'#ffe388');
  if(stock<52)card(322,441,-1);else rr(c,284,397,76,88,9,null,'#52798c',2);
  const openInFlight=flights.some(f=>!f.toCamp);
  card(480,441,openInFlight?prevOpen:open);
  txt(c,'DRAW  '+(52-stock),322,512,21,'#b3e6ed');txt(c,'OPEN',480,512,21,'#e3eee6');
  rr(c,64,398,175,100,15,armed?'#b896fc':wild?'#573392':'#1a2b48',wild?'#e9c8ff':'#495777',2);
  txt(c,armed?'Cancel':wild?'★ Wild':'Wild',151,430,25,armed?'#28194d':wild?'#ffffff':'#c6bbe3');
  for(let i=0;i<4;i++)rr(c,88+33*i,462,27,11,4,i<charge||wild?'#ffe17b':'#495577');
  rr(c,578,391,132,100,15,packing?'#196a6a':'#123c4b',packing?'#8cffe3':'#358589',2);
  if(camp<0){
   // The tent doubles as the empty reserve button.
   circle(674,413,10,'#ffefab');
   peak(666,415,33,'#315878','#9ecbd8');
   peak(616,423,27,'#214a5d','#67c3bc');
   path([594,473,626,418,660,473],'#ffdb75');
   path([626,418,660,473,690,471,657,423],'#f19855');
   path([610,473,626,436,643,473],'#4c3542');
   circle(627,465,6+1.3*Math.sin(time*6),'#ffb652');
   path([621,469,628,453,632,469],'#fff4ad')
  }else if(!flights.some(f=>f.toCamp)){
   if(focus===camp)rr(c,600,391,88,100,12,'#071733','#64fcff',4);
   card(644,441,deck[camp],match(camp)?'#ffd053':armed?'#be84ff':'')
  }
  txt(c,packing?'CANCEL':camp<0?'CAMP +':match(camp)||armed?'PLAY CAMP':'CAMP',644,512,21,'#95ffeb');
  rr(c,754,409,168,80,14,'#19334b','#406177',2);
  txt(c,'↶ Undo',838,450,26,history.length?'#e5f9fa':'#8195a3');
  // Smooth multi-card flight arcs with comet glow trail
  for(const f of flights){
   const p=1-(1-f.t)**3;
   const fx=f.x+(f.dest.x-f.x)*p,fy=f.y+(f.dest.y-f.y)*p-56*Math.sin(Math.PI*p);
   for(let j=0;j<f.trail.length;j++){
    const u=j/f.trail.length,[tx,ty]=f.trail[j];
    circle(tx,ty,3+u*8,f.col+(u>.5?'55':'28'))
   }
   c.save();c.translate(fx,fy);
   const sc=1+.12*Math.sin(Math.PI*p);
   c.scale(sc,sc);c.rotate(.2*Math.sin(Math.PI*p));
   card(0,0,f.n,f.col);c.restore()
  }
 }
 function update(dt){
  time+=dt;
  if(streak>=2&&flameSparks.length<24&&Math.sin(time*28)>.3){
   flameSparks.push({
    x:878+rand(-8,8),y:18,vx:rand(-16,16),vy:-rand(22,48),
    r:1.5+rand(0,2),ttl:.45,maxTtl:.45,col:streak>=5?'#72ffe8':'#ffcf5c'
   })
  }
  for(let i=flameSparks.length-1;i>=0;i--){
   const sp=flameSparks[i];sp.ttl-=dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;
   if(sp.ttl<=0)flameSparks.splice(i,1)
  }
  for(let i=flights.length-1;i>=0;i--){
   const f=flights[i];f.t+=dt*4.8;
   const p=1-(1-Math.min(1,f.t))**3;
   f.trail.push([f.x+(f.dest.x-f.x)*p,f.y+(f.dest.y-f.y)*p-56*Math.sin(Math.PI*p)]);
   if(f.trail.length>10)f.trail.shift();
   if(f.t>=1){
    if(!f.toCamp&&streak>=3)g.ring?.(f.dest.x,f.dest.y,f.col,48);
    flights.splice(i,1)
   }
  }
  if(delay>0&&(delay-=dt)<=0)g.over(completed?'Peaks cleared!':'No moves left',count()+' of '+total+' cards cleared')
 }
 return {draw,pointer,update,key}
}

// === duneDuel ===
function duneDuel(g){
 const c=g.ctx,{circle,path,chip,inside}=tacticsArt(g,'#6c5568');
 const tanks=[115,845],colors=['#5deeff','#ff7891'];
 const ammo=['Shell','Roller','Burst'],ink=['#78eaff','#ffc452','#e896ff'];
 let stock=[[1,1,1],[1,1,1]],kind=0,spent=0,clock=0,last=null,damage=0,closest=Infinity,range=0;
 const ready=()=>!turn&&!flight&&!delay;
 let hp=[100,100],turn=0,power=84,angle=44,wind=rand(-32,32),aim=[angle,48],flight=null,delay=0,level=1,drag=false,notice='',points=0,fired=0;
 let ground=[],hoop,shots=0,recoil=0,blasts=[],scars=[],smokes=[];
 const cacti=[256,368,588,698];
 const gold='#ffd25b';
 const canDive=()=>!turn&&spent===0&&flight&&!flight[0].diving;
 function addSmoke(x,y,vx,vy,r=5,col='#e8dcc8',ttl=.65){
  if(smokes.length>95)smokes.shift();
  smokes.push({x,y,vx,vy,r,ttl,maxTtl:ttl,col})
 }
 function dive(){
  if(!canDive())return;
  const b=flight[0];
  b.diving=true;b.vx=0;b.vy=335;
  g.burst(b.x,b.y,b.charged?gold:ink[0],16);
  g.ring?.(b.x,b.y,b.charged?gold:ink[0],54);
  g.fx('shoot');g.note?.(74,.14,'sawtooth',.18)
 }
 function landscape(){
  const phase=rand(0,6),hill=rand(85,169);
  ground=Array.from({length:960},(_,x)=>385-37*Math.sin(x*.015+phase)-hill*Math.exp(-(((x-480)/138)**2)));
  shots=0;blasts=[];scars=[];smokes=[];
  const gateX=Math.round(rand(375,510));
  hoop={x:gateX,y:Math.min(ground[gateX]-51,rand(116,161)),active:true};
  for(const x of tanks){
   for(let i=-54;i<=54;i++)ground[x+i]+=(ground[x]-ground[x+i])*clamp((54-Math.abs(i))/22,0,1)
  }
 }
 landscape();
 const spot=s=>[tanks[s],ground[tanks[s]]-24];
 function shot(s,a,p){
  const [x,y]=spot(s),q=a*Math.PI/180;
  return {x,y,vx:(s?-1:1)*p*3.85*Math.cos(q),vy:-p*3.85*Math.sin(q),trail:[]}
 }
 function advance(ball,dt,s,type){
  const target=tanks[1-s],ty=ground[target]-24;
  if(ball.roll!=null){
   const step=Math.min(250*dt,ball.roll);
   ball.x+=(s?-1:1)*step;ball.roll-=step;
   if(ball.x<0||ball.x>=960)return true;
   ball.y=ground[Math.floor(ball.x)]-7;
   return ball.roll<=0||Math.abs(ball.x-target)<12
  }
  if(!ball.diving)ball.vx+=wind*dt;
  ball.vy+=124*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(ball.x<0||ball.x>=960||Math.hypot(ball.x-target,ball.y-ty)<22)return true;
  if(ball.y<ground[Math.floor(ball.x)])return false;
  if(type!==1)return true;
  ball.roll=165;ball.y=ground[Math.floor(ball.x)]-7;
  return false
 }
 function split(b){
  return [-1,0,1].map(i=>({...b,vx:b.vx+i*18,trail:[],fragment:true}))
 }
 function hit(d,type){
  return Math.round([46,35,22][type]*clamp((96-d)/69,0,1))
 }
 function launch(s,a,p,type){
  recoil=.2;spent=type;damage=0;closest=Infinity;
  if(type)stock[s][type]=0;
  const [sx,sy]=spot(s),q=a*Math.PI/180,mx=sx+(s?-36:36)*Math.cos(q),my=sy-36*Math.sin(q);
  for(let k=0;k<6;k++)addSmoke(mx,my,(s?-1:1)*Math.cos(q)*rand(20,65)+rand(-15,15),-Math.sin(q)*rand(20,65)-10,5+rand(0,4),'#f5e4c6',.58);
  flight=[shot(s,a,p)];g.fx('shoot');g.note?.(s?48:56,.14,'triangle',.18);drag=false
 }
 function plan(){
  // Estimate the impact against the current crater profile, then add an aiming error.
  let best=-Infinity,pick=[50,88,0];
  const [x,y]=spot(0);
  for(let a=24;a<=65;a+=5)for(let p=62;p<=100;p+=2){
   const b=shot(1,a,p);
   for(let j=0;j<380;j++)if(advance(b,1/50,1,0))break;
   const d=Math.hypot(x-b.x,y-b.y);
   let type=0,value=hit(d,0)-d*.06;
   if(stock[1][1]&&b.x>x&&b.x<x+154&&value<33){value=32-(b.x-x)*.018;type=1}
   if(level>=2&&stock[1][2]&&d<25&&a>=34){value=53-d*.08;type=2}
   if(value>best){best=value;pick=[a,p,type]}
  }
  const error=Math.max(1.15,5.3-level*.75);
  aim[1]=pick[0]+rand(-error,error);
  launch(1,aim[1],clamp(pick[1]+rand(-error,error),24,100),pick[2])
 }
 function impact(b){
  const {x,y}=b,[tx,ty]=spot(1-turn);
  const d=Math.hypot(x-tx,y-ty);
  if(d<closest){closest=d;range=Math.round(x-tx);if(!turn)last=clamp(x,9,950)}
  const dealt=b.charged||b.diving?Math.round((b.charged?62:27)*clamp((96-d)/69,0,1)):hit(d,spent);
  damage+=dealt;
  if(!turn&&b.diving&&dealt){
   g.medal(0);
   if(b.charged&&dealt===62)g.medal(1)
  }
  if(x<0||x>=960)return;
  const r=b.charged?58:b.diving?30:[42,32,27][spent];
  blasts.push({x,y,r,t:0,col:b.charged?gold:ink[spent]});
  scars.push({x,r,age:0});if(scars.length>18)scars.shift();
  for(let dx=-r;dx<=r;dx++){
   const i=Math.floor(x)+dx;
   if(i>=0&&i<960)ground[i]=Math.min(424,Math.max(ground[i],y+Math.sqrt(r*r-dx*dx)))
  }
  for(let k=0;k<8;k++)addSmoke(x+rand(-r*.5,r*.5),y+rand(-8,6),rand(-35,35)+wind*.6,-rand(25,75),6+rand(0,6),k%2?'#4a373d':'#d6b394',.95);
  g.fx('boom');
  g.burst(x,y,ink[spent],18);g.burst(x,y,'#ffd58a',18);
  g.ring?.(x,y,b.charged?gold:ink[spent],r*2.2);
  g.ring?.(x,y,'#fff3ba',r*1.15);
  g.flash?.(b.charged?'#ffe27a':'#ff9955',b.charged?.28:dealt?.18:.1);
  if(dealt)g.hitstop?.(dealt>=35?.055:.032);
  g.note?.(b.charged?36:42,.24,'sawtooth',.22);
  g.shake(damage?6:2.5)
 }
 function resolve(){
  const [tx,ty]=spot(1-turn);
  flight=null;
  hp[1-turn]=Math.max(0,hp[1-turn]-damage);
  if(damage)g.popup(tx,ty-38,'−'+damage,'#fff1a8');
  if(!turn){points+=damage*5;if(!hp[1]){points+=500*level;if(shots===2)g.medal(2)}g.score(points);kind=0}
  notice=!hp[0]?'Rover disabled':!hp[1]?'Duel won!':damage?ammo[spent]+'   −'+damage:turn?'Rival missed':Math.abs(range)+(range<0?' short':' long');
  delay=.92
 }
 function fire(){
  if(canDive())dive();
  else if(ready()){launch(0,angle,power,kind);fired++;shots++}
 }
 function choose(i){
  if(!ready()||!stock[0][i])return;
  kind=i;g.fx('tap');g.note?.(60+i*5,.07,'sine',.13)
 }
 function update(dt){
  clock+=dt;recoil=Math.max(0,recoil-dt);
  blasts=blasts.filter(b=>(b.t+=dt)<.46);
  for(const sc of scars)sc.age+=dt;
  for(let i=smokes.length-1;i>=0;i--){
   const m=smokes[i];m.ttl-=dt;m.x+=(m.vx+wind*.45)*dt;m.y+=m.vy*dt;m.r+=dt*7.5;
   if(m.ttl<=0)smokes.splice(i,1)
  }
  // Rising smoke wisps from fresh craters & damaged rovers
  if(Math.sin(clock*18)>.75){
   for(const sc of scars)if(sc.age<3.5){
    const cx=clamp(Math.floor(sc.x),2,957);
    addSmoke(sc.x+rand(-sc.r*.35,sc.r*.35),ground[cx]-2,wind*.3,-rand(16,32),3.5,'#57434b',.75)
   }
   for(let s=0;s<2;s++)if(hp[s]>0&&hp[s]<=40){
    const [rx,ry]=spot(s);
    addSmoke(rx+rand(-10,10),ry-6,wind*.4,-rand(20,38),4,'#382a36',.7)
   }
  }
  if(delay>0){
   delay-=dt;if(delay>0)return;
   delay=0;notice='';
   if(!hp[0]){g.over('Rover disabled',(level-1)+' duels won · '+fired+' shots');return}
   if(!hp[1]){
    level++;hp=[100,100];landscape();turn=0;last=null;stock=[[1,1,1],[1,1,1]];g.fx('clear')
   }else turn=1-turn;
   wind=rand(-32,32);if(turn)plan();return
  }
  if(flight){
   for(let i=flight.length-1;i>=0;i--){
    const b=flight[i];b.trail.unshift([b.x,b.y]);if(b.trail.length>22)b.trail.pop();
    if(b.y>40&&Math.sin(clock*45+i)>-.2){
     addSmoke(b.x,b.y,rand(-10,10),rand(-10,6),b.charged?4.2:3.1,b.charged?'#ffe58f':'#e8d9c8',.42)
    }
    // Ease the crossing of the target so a timed cut is possible by touch.
    const slow=canDive()&&b.x>655&&b.x<910;
    const ended=advance(b,dt*(slow?.68:2.2),turn,spent);
    if(hoop.active&&!turn&&!spent&&!b.diving&&Math.hypot(b.x-hoop.x,b.y-hoop.y)<=34){
     b.charged=true;hoop.active=false;
     g.burst(hoop.x,hoop.y,gold,32);g.ring?.(hoop.x,hoop.y,gold,84);
     g.popup(hoop.x,hoop.y-16,'CHARGED',gold);g.fx('score');g.note?.(76,.2,'triangle',.22)
    }
    if(ended){
     impact(b);flight.splice(i,1)
    }else if(spent===2&&!b.fragment&&b.vy>=0){
     flight=split(b);g.fx('shoot');g.burst(b.x,b.y,ink[2],14);g.ring?.(b.x,b.y,ink[2],56);g.note?.(69,.12,'triangle',.18)
    }
   }
   if(!flight.length)resolve()
  }else if(!turn){
   angle=clamp(angle+dt*43*(Number(g.down('ArrowLeft'))-Number(g.down('ArrowRight'))),10,80);
   power=clamp(power+dt*38*(Number(g.down('ArrowUp'))-Number(g.down('ArrowDown'))),24,100)
  }
 }
 function pointer(type,x,y){
  if(canDive()&&type==='down'){dive();return}
  if(!ready())return;
  if(type==='down'){
   if(y>=445&&x>=764){fire();return}
   if(y>=445&&x>=365){choose(Math.floor((x-365)/133));return}
   drag=y<445?'aim':x<182?'angle':'power'
  }
  if(!drag)return;
  if(drag==='aim'){
   const [a,b]=spot(0);
   angle=clamp(Math.atan2(b-y,x-a)*180/Math.PI,10,80);
   power=clamp(Math.hypot(x-a,y-b)*.36,24,100)
  }else if(drag==='angle')angle=10+70*clamp((x-18)/146,0,1);
  else power=24+76*clamp((x-200)/146,0,1);
  if(type==='up')drag=false
 }
 function drawHoop(){
  const {x,y}=hoop;
  const live=ready()?kind===0:!turn&&spent===0;
  c.save();c.translate(x,y);c.globalAlpha=live?1:.42;
  acGlow(c,0,0,56,'#ffcd4f80');
  circle(0,0,34,'#ffc64430','#482735',8);
  circle(0,0,34,'#0000',gold,4);
  for(let i=0;i<6;i++){
   const t=i*Math.PI/3+clock*.94;
   circle(34*Math.cos(t),34*Math.sin(t),4,'#fffad9')
  }
  path([-11,4,4,-17,0,-4,11,-4,-5,18,-1,4],'#ffea78');
  if(ready()){
   rr(c,-63,-69,126,26,9,'#291f38ed',gold);
   txt(c,'Shell  •  62',0,-55,17,gold)
  }
  c.restore()
 }
 function drawSight(){
  const b=flight[0],x=b.x,y=ground[Math.floor(x)]-3;
  const locked=Math.abs(x-tanks[1])<22;
  const color=locked?'#91ffbf':b.charged?gold:ink[0];
  c.save();c.setLineDash([5,7]);
  path([x,Math.max(64,b.y),x,y],color,2);c.restore();
  path([x-17,y-8,x,y,x+17,y-8],color,4);
  if(locked)circle(x,y-21,28,'#ffffff12',color,3)
 }
 function guide(){
  const [sx,sy]=spot(0);
  // Subtle artillery protractor elevation arc around player turret
  c.save();c.strokeStyle='rgba(255,245,214,0.28)';c.lineWidth=1.5;
  c.beginPath();c.arc(sx,sy,52,-Math.PI*.48,-Math.PI*.04);c.stroke();
  c.restore();
  const b=shot(0,angle,power),pts=[];
  let threadsHoop=false;
  for(let i=1;i<112;i++){
   if(advance(b,.024,0,kind))break;
   if(hoop.active&&kind===0&&Math.hypot(b.x-hoop.x,b.y-hoop.y)<=34)threadsHoop=true;
   if(i%3===0&&b.y>62)pts.push([b.x,b.y,b.roll!=null]);
   if(kind===2&&b.vy>=0){
    for(const f of split(b))for(let j=1;j<33;j++){
     if(advance(f,.025,0,kind))break;
     if(j%5===0&&f.y>62)circle(f.x,f.y,3,ink[2])
    }
    break
   }
  }
  pts.forEach(([px,py,rolling],idx)=>{
   const fade=clamp(1-idx/(pts.length+4),.22,1);
   c.save();c.globalAlpha=fade;
   const col=threadsHoop?gold:rolling?ink[1]:'#fff7ea';
   circle(px,py,threadsHoop?3.6:3,col,'rgba(24,14,34,0.45)',1);
   c.restore()
  })
 }
 function drawWindBanner(){
  const wMag=Math.abs(wind),wDir=wind>=0?1:-1;
  const col=wMag>22?'#ff8674':wMag>11?'#ffd25b':'#78f2d4';
  rr(c,308,8,344,50,14,'rgba(22,15,34,0.86)',col+'88',1.6);
  txt(c,'DUEL '+level,354,33,17,'#fff');
  path([398,16,398,50],'#ffffff24',1.2);
  // Waving Wind Flag mounted on metallic mast
  const fx=426,fy=46;
  path([fx,fy,fx,fy-30],'#dce6f2',2.5);
  circle(fx,fy-31,2.6,'#ffe69c');
  const fLen=10+clamp(wMag/32,0,1)*20;
  const spd=4.5+wMag*.25;
  const w1=Math.sin(clock*spd)*3.2,w2=Math.sin(clock*spd-1.3)*5;
  const flagPts=[fx,fy-29,fx+wDir*fLen*.5,fy-27+w1,fx+wDir*fLen,fy-24+w2,fx+wDir*fLen*.5,fy-18+w1,fx,fy-16];
  path(flagPts,col);
  // Live Wind Vector Readout bar & numeric speed
  const vx=538,vy=38,vHalf=52,vLen=clamp(wind/32,-1,1)*vHalf;
  txt(c,'WIND  '+(wMag<2?'CALM':(wDir<0?'← ':'→ ')+Math.round(wMag)),vx,22,14,col);
  rr(c,vx-vHalf,vy,vHalf*2,7,3.5,'#2e2442');
  path([vx,vy-2,vx,vy+9],'#ffffff66',1.5);
  if(Math.abs(vLen)>2){
   const lx=vLen>0?vx:vx+vLen;
   rr(c,lx,vy+1,Math.abs(vLen),5,2.5,col);
   const tx=vx+vLen;
   path([tx,vy+3.5,tx-wDir*6,vy-1,tx-wDir*6,vy+8],col)
  }
 }
 function draw(){
  c.fillStyle=acFade(c,0,386,'#1f1c42','#9c4b6e','#f59462','#ffd68a');c.fillRect(0,0,960,540);
  acGlow(c,652,196,192,'#ffab6377');
  circle(652,196,75,'#ffe6ae');circle(652,196,92,'#ffcf9133');
  // Wind-driven desert haze streaks
  for(let i=0;i<18;i++){
   const x=((i*371+clock*wind*.75)%1070+1070)%1070-55;
   rr(c,x,84+(i*57)%137,24+(i*29)%98,3,2,'#ffe4c538')
  }
  // Parallax Layer 1: Distant Red-Rock Canyon Mesas
  for(let i=-1;i<=8;i++){
   const x=i*151+Math.sin(clock*.15)*2,h=186+Math.sin(i*8)*54;
   path([x-84,394,x-22,h+74,x,h+74,x+8,h,x+60,h,x+70,h+95,x+94,h+110,x+168,394],'#783d5b');
   path([x+8,h,x+60,h,x+38,h+14,x+10,h+62,x,h+74],'#b85c62');
   // Horizontal canyon cliff strata highlights
   path([x+4,h+26,x+56,h+26],'#d9877344',2);
   path([x-12,h+56,x+64,h+56],'#4f243d55',2)
  }
  // Parallax Layer 2: Sunlit Sandstone Buttes
  for(let i=-1;i<=8;i++)path([i*155-160,420,i*155,274+Math.sin(i*13)*42,i*155+218,420],'#522e4a');
  // Subtle desert cacti silhouettes on undisturbed terrain
  for(const cx of cacti){
   if(scars.some(sc=>Math.abs(sc.x-cx)<sc.r+18))continue;
   const cy=ground[cx];
   path([cx,cy+2,cx,cy-22],'#3c243d',5);
   path([cx-7,cy-10,cx-7,cy-16,cx,cy-10],'#3c243d',3.5);
   path([cx+7,cy-13,cx+7,cy-19,cx,cy-13],'#3c243d',3.5)
  }
  c.fillStyle='#4a2338';c.fillRect(0,425,960,25);
  // Layered sedimentary desert dunes
  for(const [col,h,w,f] of [['#ffd27a',0,0,0],['#f3974c',5,0,0],['#cb5e40',12,0,0],['#8d4145',26,6,.025],['#4a2338',54,12,.037]]){
   c.beginPath();c.moveTo(0,460);
   for(let i=0;i<960;i++)c.lineTo(i,ground[i]+h+w*Math.sin(i*f));
   c.lineTo(960,460);c.fillStyle=col;c.fill()
  }
  // Visible charred crater scorch marks carved along the impact rims
  for(const sc of scars){
   const x0=Math.max(1,Math.floor(sc.x-sc.r*1.08)),x1=Math.min(958,Math.ceil(sc.x+sc.r*1.08));
   c.save();c.beginPath();c.moveTo(x0,ground[x0]);
   for(let i=x0+1;i<=x1;i++)c.lineTo(i,ground[i]);
   c.strokeStyle='rgba(26,14,22,0.88)';c.lineWidth=6;c.lineCap='round';c.stroke();
   c.strokeStyle='rgba(255,134,54,'+clamp(.55-sc.age*.08,.08,.55)+')';c.lineWidth=2;c.stroke();
   c.restore()
  }
  // Smoke trail puffs & crater wisps
  for(const m of smokes){
   c.save();c.globalAlpha=clamp(m.ttl/m.maxTtl,0,1)*.58;
   circle(m.x,m.y,m.r,m.col);c.restore()
  }
  if(hoop.active)drawHoop();
  if(ready()){
   if(last!==null&&Math.abs(last-tanks[1])>44){
    const h=ground[Math.floor(last)];
    path([last,h,last,h-31],'#fee7aa',3);path([last,h-33,last+18,h-28,last,h-21],'#ffe590')
   }
   guide()
  }
  aim[0]=angle;
  for(let s=0;s<2;s++){
   const [x,y]=spot(s),cos=Math.cos(aim[s]*Math.PI/180),sin=Math.sin(aim[s]*Math.PI/180);
   rr(c,x-32,y+6,64,18,9,'#191727','#443b5e',1.2);
   for(let j=-2;j<=2;j++){circle(x+11*j,y+15,4.8,'#9784a0');circle(x+11*j,y+15,2,'#342d4c')}
   const len=36-(turn===s?50*recoil:0);
   const barrel=[x,y,x+(s?-len:len)*cos,y-len*sin];
   if(turn===s&&recoil>.1){
    acGlow(c,barrel[2],barrel[3],34,'#ffe984');
    circle(barrel[2],barrel[3],(recoil-.1)*93,'#fffab8')
   }
   path(barrel,'#22182b',13);path(barrel,colors[s],7);
   circle(x,y,15,colors[s],'#22182b',3);rr(c,x-27,y,54,11,4,colors[s],'#22182b',3);
   rr(c,x-8,y-8,16,6,2,'#303152');rr(c,x-20,y+4,14,3,1,'#ffffffbd');
   txt(c,(s?'CPU   ':'YOU   ')+hp[s],x,28,22,colors[s]);rr(c,x-78,46,156,9,4,'#140f2f');
   if(hp[s])rr(c,x-78,46,1.56*hp[s],9,4,colors[s])
  }
  // Multi-ring fiery explosions
  for(const b of blasts){
   const f=b.t/.46;
   c.save();c.globalAlpha=(1-f)**1.8;
   circle(b.x,b.y,b.r*(.35+f*1.65),'rgba(255,156,64,0.22)',b.col,7-5.5*f);
   circle(b.x,b.y,b.r*(.2+f*1.05),'rgba(255,242,175,0.48)','#ffffff',3*(1-f));
   acGlow(c,b.x,b.y,110,'#fff2b8');c.restore()
  }
  if(canDive())drawSight();
  if(flight)for(const b of flight){
   const tint=b.charged?gold:ink[spent];
   if(b.charged)acGlow(c,b.x,b.y,40,'#ffdd55');
   b.trail.forEach(([x,y],i)=>circle(x,y,4.4-i*.18,tint+(i<6?'dd':'77')));
   if(b.y<40){const x=clamp(b.x,12,948);path([x-8,79,x,66,x+8,79],tint)}
   else circle(b.x,b.y,spent===2&&b.fragment?5.5:8.5,'#fffadb',tint,3)
  }
  drawWindBanner();
  if(notice){rr(c,352,72,256,46,15,'#241b35e6','#ffd98266',1.5);txt(c,notice,480,96,25,'#ffe7b5')}
  rr(c,0,445,960,95,0,'#14162c');
  for(let i=0;i<2;i++){
   const x=18+182*i,v=i?(power-24)/76:(angle-10)/70;
   txt(c,i?'Power  '+Math.round(power)+'%':'Angle  '+Math.round(angle)+'°',x+73,476,22,'#fff');
   rr(c,x,502,146,9,4,'#404463');rr(c,x,502,146*v,9,4,'#51dcff');circle(x+146*v,506,9,'#e1fbff')
  }
  for(let i=0;i<3;i++){
   const x=370+133*i,on=ready()&&kind===i,col=on?'#10162e':stock[0][i]?ink[i]:'#898da8';
   rr(c,x,457,123,71,12,on?ink[i]:'#232642',stock[0][i]?ink[i]:'#383955',1.5);
   txt(c,ammo[i],x+61,480,23,col);
   txt(c,!stock[0][i]?'Spent':['46 dmg','Roll 165','3 × 22'][i],x+61,508,17,col)
  }
  if(canDive()){
   const b=flight[0],locked=Math.abs(b.x-tanks[1])<22;
   rr(c,774,457,169,71,12,locked?'#91ffbf':b.charged?gold:ink[0]);
   txt(c,'DIVE  ↓',858,480,25,'#19172d');
   txt(c,'Tap  •  '+(b.charged?62:27)+' dmg',858,507,18,'#19172d');
   return
  }
  rr(c,774,457,169,71,12,ready()?'#ffce70':'#333653');
  txt(c,ready()?'FIRE':delay?'Hold':turn?'CPU '+ammo[spent]:ammo[spent],858,493,ready()?28:21,ready()?'#301f29':'#f2f3ff')
 }
 return {draw,update,pointer,key(k){if(k==='Space')fire();if(/^Digit[123]$/.test(k))choose(+k[5]-1)},cancel(){drag=false}}
}

// === tinyHaven ===
function tinyHaven(g){
 const c=g.ctx,{base,chip,inside,circle,path}=tacticsArt(g,'#13486b');
 const plots=Array(30).fill(-1),prices=[4,5,8,6],names=['Farm','Home','Market','Park'],colors=['#fadd76','#ff9f94','#96c1ff','#95efab'];
 const seasons=['Spring','Summer','Autumn','Winter'],weather=['Farms +1 food','Markets +1 gold','Farms +1 food','Farms −1 food'];
 const tint=['#b3f799','#ffe385','#ffb780','#c8edff'],land=[['#78b864','#88c770'],['#92c759','#a5ce69'],['#d1964f','#de9f5a'],['#a8cada','#c2e1ed']];
 const plans=[
  ['Irrigation','Each farm grows','1 extra food.'],['Townhouses','Each home gains','1 extra bed.'],
  ['Guild hall','Each home by a market','earns 1 more gold per link.'],['Orchards','Every park grows','3 food per turn.'],
  ['Glasshouses','Farms grow 2 more food','even in winter.'],['Lantern fair','Homes by parks score','20 extra points per turn.']
 ];
 let food=9,gold=15,people=0,day=0,sel=0,hover=-1,time=0,score=0,wait=0,choosing=false,traded=false;
 const upgrades=[],season=()=>Math.min(3,Math.floor(day/6)),has=i=>upgrades.includes(i);
 // The four ports rotate around the island. A route runs through built plots only.
 const beacon=14, corners=[0,5,29,24], offset=Math.floor(gameRoll()*4);
 plots[beacon]=4;
 const ports=['+3 food','+2 gold','+4 beds','Frost'], routes=ports.map((_,j)=>corners[(j+offset)%4]);
 const edges=i=>[i-6,i+6,i%6?i-1:-1,i%6<5?i+1:-1].filter(k=>k>=0&&k<30);
 let linked=new Set([beacon]), punctual=0, couriers=[];
 const synFX=[],sparkles=[],milestones=new Set();
 const clouds=Array.from({length:6},(_,i)=>({x:i*190+30,y:44+(i*83)%390,w:66+(i%3)*24,spd:7+(i%3)*3.5}));
 const joined=j=>linked.has(routes[j]);
 function addSparkles(cx,cy,count=10,col='#fff099'){
  for(let k=0;k<count&&sparkles.length<48;k++){
   const a=k*(Math.PI*2/count)+rand(-.3,.3),sp=18+rand(12,48);
   sparkles.push({x:cx+rand(-24,24),y:cy+rand(-18,18),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-16,r:4+rand(0,4),ttl:.85+rand(0,.4),maxTtl:1.25,col})
  }
 }
 function synergyLinks(i,type){
  return edges(i).filter(j=>{
   const v=plots[j];
   if(v<0||v===4)return false;
   return (type===3&&(v===0||v===1))||(v===3&&(type===0||type===1))||(type===1&&v===2)||(type===2&&v===1)
  })
 }
 function connect(){
  const queue=[beacon], prev=new Map([[beacon,-1]]);
  for(const u of queue)for(const v of edges(u)){
   if(plots[v]<0||prev.has(v))continue;
   prev.set(v,u);queue.push(v)
  }
  let added=0,reward=0;
  routes.forEach((port,j)=>{
   if(joined(j)||!prev.has(port))return;
   const trail=[];
   for(let k=port;k!==-1;k=prev.get(k))trail.push(point(k));
   couriers.push({trail,age:0,color:tint[j]});
   added++;const [px,py]=point(port);
   g.burst(px,py,tint[j],24);g.ring?.(px,py,tint[j],82);
   addSparkles(px,py,12,tint[j]);
   if(day<(j+1)*6){punctual++;reward+=250}
  });
  linked=new Set(queue);
  if(!added)return;
  score+=reward;
  g.popup(480,194,'Port linked'+(reward?'  +'+reward:''),'#fff5a5');
  g.flash?.('#fff0a8',.14);
  g.note?.(67,.16,'triangle',.2);g.note?.(74,.22,'triangle',.22);
  g.fx('clear');g.medal(0);
  if(day<12&&routes.filter((_,j)=>joined(j)).length>=2)g.medal(1)
 }
 const yieldPerFarm=()=>3+[1,0,1,-1][season()]+Number(has(0))+2*has(4)+(season()===3&&joined(3)?2:0);
 function trade(buy){
  if(wait||choosing)return;
  if(traded){g.popup(480,390,'One trade per turn');return}
  if(buy&&(gold<4||food>28)||!buy&&food<10){
   g.popup(480,390,buy?(gold<4?'Need 4 gold':'Need room for 8 food'):'Need 10 food','#ffda75');return
  }
  gold+=buy?-4:5;food+=buy?8:-10;traded=true;g.fx('click');g.note?.(buy?64:69,.1,'sine',.15);
  g.popup(buy?305:483,406,buy?'+8 food':'+5 gold',buy?'#b2ffbc':'#ffe688')
 }
 function adopt(n){
  const id=2*(season()-1)+n;
  upgrades.push(id);choosing=false;g.fx('jump');
  addSparkles(480,235,14,tint[season()]);g.ring?.(480,235,tint[season()],95);
  g.note?.(64,.14,'triangle',.18);g.note?.(72,.2,'triangle',.2);
  g.popup(480,209,plans[id][0],tint[season()])
 }
 const neighbors=i=>[i%6>0?plots[i-1]:-1,i%6<5?plots[i+1]:-1,plots[i-6],plots[i+6]];
 function production(){
  let crops=joined(0)?3:0,rent=joined(1)?4:2,beds=joined(2)?4:0,bonus=0;
  plots.forEach((v,i)=>{
   if(v<0)return;
   const n=neighbors(i),park=Number(n.includes(3));
   if(v===0)crops+=yieldPerFarm()+park;
   if(v===1){beds+=2+park+Number(has(1));if(park&&has(5))bonus+=20}
   if(v===2)rent+=n.filter(k=>k===1).length*(1+Number(has(2)))+Number(season()===1);
   if(v===3&&has(3))crops+=3
  });
  return {rent,crops,beds,bonus}
 }
 const point=i=>[300+(i%6)*72,106+Math.floor(i/6)*63];
 function endTurn(i=-1){
  if(wait||choosing)return;
  if(i>=0){
   if(plots[i]!==-1){
    const j=routes.indexOf(i);
    g.popup(...point(i),i===beacon?'Link buildings to corners':j>=0?(joined(j)?'Linked':'Connect to tower'):linked.has(i)?'On route':'Occupied');return
   }
   if(gold<prices[sel]){g.popup(480,84,'Sell food or wait for gold','#ffec92');return}
   const links=synergyLinks(i,sel);
   plots[i]=sel;gold-=prices[sel];connect();
   const [px,py]=point(i);
   g.fx('jump');g.burst(px,py,colors[sel],12);
   if(links.length){
    for(const j of links)synFX.push({from:[px,py],to:point(j),age:0,maxAge:.95,col:'#ffe97a'});
    g.ring?.(px,py,'#ffe97a',58);
    addSparkles(px,py,6+links.length*3,'#fff28f');
    g.popup(px,py-24,'+'+links.length+' SYNERGY!','#fff28a');
    g.note?.(64+links.length*3,.14,'triangle',.19);
    g.note?.(71+links.length*3,.2,'sine',.15)
   }else g.note?.(60+sel*2,.1,'triangle',.14)
  }else g.fx('click');
  const {rent,crops,beds,bonus}=production(),before=people;
  gold+=rent;food+=crops;
  people=Math.min(people+2,beds,food);food=Math.min(36,food-people);
  day++;score+=people*10+(rent-2)*6+bonus;traded=false;
  for(const m of [8,16,24]){
   if(people>=m&&!milestones.has(m)){
    milestones.add(m);
    addSparkles(480,230,16,'#fff18c');
    g.ring?.(480,230,'#ffe478',110);
    g.popup(480,166,'★ '+m+' RESIDENTS! PROSPERITY!','#fff294');
    g.note?.(67,.16,'triangle',.2);g.note?.(74,.24,'triangle',.22)
   }
  }
  if(before>people)g.popup(480,205,'Hunger  −'+(before-people)+' residents','#ffb5a6');
  choosing=day%6===0&&day<24;
  if(day===24){score+=people*50;wait=1;if(punctual===4&&people>=24)g.medal(2)}
  g.score(score)
 }
 function pointer(type,x,y){
  if(wait)return;
  if(choosing){
   if(type==='down')for(let n=0;n<2;n++)if(inside(x,y,240+n*246,199,234,128))adopt(n);
   return
  }
  hover=inside(x,y,264,75,432,315)?Math.floor((x-264)/72)+6*Math.floor((y-75)/63):-1;
  if(type!=='down')return;
  if(hover>=0)endTurn(hover);
  else if(inside(x,y,224,414,512,44)){sel=Math.floor((x-224)/128);g.fx('click');g.note?.(62+sel*3,.07,'sine',.12)}
  else if(inside(x,y,224,462,512,44)){
   if(x<588)trade(x<406);else endTurn()
  }
 }
 function drawStar(x,y,r,col){
  path([x,y-r,x+r*.3,y-r*.3,x+r,y,x+r*.3,y+r*.3,x,y+r,x-r*.3,y+r*.3,x-r,y,x-r*.3,y-r*.3],col)
 }
 function drawBuilding(v,x,y,i,s){
  rr(c,x-25,y+13,50,11,4,'rgba(14,52,48,0.28)');
  if(v===4){
   // Coastal Lighthouse with rocky shoal & sweeping warm beam
   circle(x,y+1,28,'#268cb3','#d9fcff',2);
   circle(x,y+8,18,'#136180');
   rr(c,x-17,y+14,34,7,3,'#3a4756');
   path([x-6,y-10,x+6,y-10,x+11,y+15,x-11,y+15],'#fffcde');
   path([x-8,y-2,x+7,y-7,x+9,y+1,x-10,y+7],'#fc5447');
   rr(c,x-3,y+7,6,8,2,'#2d3945');
   rr(c,x-10,y-18,20,11,2,'#182747');
   rr(c,x-7,y-17,14,8,2,'#ffe762');
   path([x-12,y-18,x,y-26,x+12,y-18],'#ff5540');
   c.save();c.translate(x,y-13);c.rotate(Math.sin(time*1.9)*.75);
   path([0,0,50,-11,50,11],'#fff79775');c.restore();
   circle(x,y-13,3.5,'#fff')
  }else if(v===0){
   // Farm: swaying golden crop furrows + Storybook Windmill with spinning blades!
   rr(c,x-27,y-16,36,34,4,'#8c5730');
   for(let k=0;k<4;k++){
    const sway=Math.sin(time*3+i+k)*1.4;
    rr(c,x-24+k*8,y-13,5.5,28,2,'#f7b83c');
    circle(x-21+k*8+sway,y-9,3.4,has(4)?'#d8fff9':'#ffea82')
   }
   // Miniature stone windmill tower on right of plot
   const wx=x+17,wy=y-5;
   path([wx-7,wy+22,wx-5,wy-6,wx+5,wy-6,wx+7,wy+22],'#efe0c2');
   path([wx-7,wy-5,wx,wy-14,wx+7,wy-5],'#cc5844');
   rr(c,wx-2,wy+12,4,8,1,'#4d3024');
   // Spinning 4-blade windmill sails!
   c.save();c.translate(wx,wy-3);c.rotate(time*1.85+i*1.1);
   for(let b=0;b<4;b++){
    c.rotate(Math.PI/2);
    path([0,0,0,-16],'#5c3824',2);
    rr(c,1,-15,5,11,1,'#fff7e2','#d4be96',.8)
   }
   circle(0,0,2.8,'#4f3020','#ffdf80',1);
   c.restore()
  }else if(v===3){
   // Lush Park: swaying seasonal grove + Shimmering Turquoise Pond with ripples!
   // Shimmering pond on lower-right half
   c.save();c.translate(x+10,y+8);
   c.beginPath();c.ellipse(0,0,17,11,0,0,Math.PI*2);
   c.fillStyle=acFade(c,-11,22,'#62f0ff','#1ea8bd');c.fill();
   c.lineWidth=1.5;c.strokeStyle='#d4fcff88';c.stroke();
   // Animated water-glint ripples & lily pad
   const gl=Math.sin(time*3.2+i)*3;
   path([-8+gl,-2,-1+gl,-2],'#ffffffcc',1.5);
   path([2-gl,3,9-gl,3],'#ffffff99',1.2);
   circle(-7,4,3.5,'#45bd66');
   c.restore();
   // Layered swaying park trees
   const leafCol=['#52d170','#7cc942','#ff9d3b','#d6f7ff'][s];
   const darkLeaf=['#1c754a','#2f7d3a','#b55526','#6ca8bf'][s];
   for(const [dx,dy,sz] of [[-14,2,13],[-2,-9,12],[14,-11,10]]){
    const sw=Math.sin(time*2.2+i+dx)*1.3;
    rr(c,x+dx-2.5,y+dy,5,14,2,'#6b4630');
    circle(x+dx+sw,y+dy-3,sz,darkLeaf);
    circle(x+dx-3+sw,y+dy-6,sz*.72,leafCol);
    if(has(3))circle(x+dx+3+sw,y+dy-4,3.2,'#ff4a40')
   }
  }else if(v===1){
   // Cozy Illustrated Medieval Timber-Framed Cottage with glowing windows & chimney smoke
   const puff=(time*16+i*11)%20;
   circle(x+14+Math.sin(time*2+i)*2,y-22-puff*.75,2.5+puff*.15,'rgba(255,250,238,'+(.55*(1-puff/20))+')');
   rr(c,x+10,y-23,6,15,1,'#7d5345');
   rr(c,x-19,y-5,38,24,3,'#fff0cc','#8c6343',1.3);
   // Medieval timber cross-beams
   path([x-19,y+5,x+19,y+5],'#7a5138',1.6);
   path([x-10,y-5,x-10,y+19],'#7a5138',1.4);
   path([x+10,y-5,x+10,y+19],'#7a5138',1.4);
   // Warm glowing windows & oak door
   rr(c,x-4,y+6,9,13,2,'#5e3828');
   for(const ox of [-15,11])rr(c,x+ox,y-2,5,6,1,'#ffe470','#6b412a',1);
   // Pitched terracotta roof (+ Townhouse gable if owned, snow trim in Winter!)
   path([x-25,y-3,x,y-24,x+25,y-3],'#df5842');
   path([x,y-24,x+25,y-3,x,y-3],'#b83d2e');
   if(has(1))path([x-24,y-2,x-12,y-14,x,y-2],'#f07452');
   if(s===3)path([x-25,y-3,x,y-24,x+25,y-3],'#ffffff',4)
  }else{
   // Bustling Medieval Market Square with striped canvas stalls & bunting
   rr(c,x-24,y-4,48,23,3,'#f5e4c3','#9c7d5c',1.2);
   rr(c,x-21,y+6,16,12,2,'#c78846');rr(c,x+5,y+6,16,12,2,'#b86e3b');
   for(let k=-2;k<=2;k++)rr(c,x+k*9-4.5,y-17,9,17,3,k%2?'#fffaf0':'#2f83db','#1a497d',.7);
   // Warm golden market lanterns
   for(const lx of [-14,0,14])circle(x+lx,y+2,2.4,'#ffe46b')
  }
 }
 function draw(){
  base();const {rent,crops,beds}=production();
  for(let i=0;i<105;i++){
   const x=(i*167+time*8)%995-15,y=i*71%530;
   rr(c,x,y,15+Math.sin(i+time*1.8)*8,2,1,'#69dfff33')
  }
  const s=season(),accent=tint[s],net=crops-people;
  rr(c,218,4,524,68,12,'#0b2036','#ffffff38');
  txt(c,seasons[s]+'  '+((Math.min(day,23)%6)+1)+'/6',294,21,18,accent);
  txt(c,s===3&&joined(3)?'Farms +1 food':weather[s],480,21,17,accent);
  txt(c,'Turn '+Math.min(24,day+1)+'/24',664,21,17,'#d4f6ff');
  txt(c,'Gold '+gold+'  +'+rent,298,53,18,'#ffda75');
  txt(c,'Food '+food+'  '+(net>=0?'+':'')+net,473,53,18,net<0?'#ffab91':'#8bedaf');
  txt(c,'People '+people+'/'+beds,651,53,18,'#f9fbff');
  // Animated coastal lapping surf ring & island shore
  const surf=2.5*Math.sin(time*2.2);
  rr(c,243-surf,76-surf,474+surf*2,337+surf*2,28,'rgba(116,225,235,0.34)');
  rr(c,251,79,458,327,24,'#96603c');rr(c,253,75,454,324,24,'#ffe0a0');
  const hoverLinks=hover>=0&&plots[hover]<0?synergyLinks(hover,sel):[];
  plots.forEach((v,i)=>{
   const [x,y]=point(i),active=i===hover,link=hoverLinks.includes(i);
   rr(c,x-34,y-30,68,60,9,active?'#e9f89f':land[s][(i+Math.floor(i/6))%2],link?'#fff478':active?'white':null,3);
   if(v<0){
    for(let j=0;j<3;j++)rr(c,x-24+(j*23+i*17)%47,y-23+(j*41+i*13)%46,5,3,1,'#305c4c26');
    txt(c,'+',x,y+2,25,active?'#35482f':'#ffffffb5');return
   }
   drawBuilding(v,x,y,i,s)
  });
  // Cobblestone bridges make the connected paths legible even on a small screen.
  plots.forEach((v,i)=>{
   if(v<0)return;
   const [x,y]=point(i);
   for(const j of edges(i)){
    if(j<i||plots[j]<0)continue;
    const [a,b]=point(j),live=linked.has(i),px=(x+a)/2,py=(y+b)/2;
    rr(c,px-(a===x?5:11),py-(a===x?9:5),a===x?10:22,a===x?18:10,3,live?'#ffde80':'#a7907c','#70512a',1.5);
    if(live)circle(px,py,3,'#fffbd7')
   }
  });
  // Hover synergy preview connector beams + floating '+' synergy indicators
  if(hoverLinks.length){
   const [hx,hy]=point(hover);
   c.save();c.setLineDash([5,5]);
   for(const j of hoverLinks){
    const [nx,ny]=point(j);
    path([hx,hy,nx,ny],'#fff480cc',3);
    circle((hx+nx)/2,(hy+ny)/2,9,'#1a3832','#fff078',1.6);
    txt(c,'+',(hx+nx)/2,(hy+ny)/2+1,13,'#fff58a')
   }
   c.restore()
  }
  // Glowing placement synergy flash arcs
  for(const fx of synFX){
   const a=clamp(1-fx.age/fx.maxAge,0,1);
   c.save();c.globalAlpha=a;
   path([...fx.from,...fx.to],fx.col,5*a+2);
   path([...fx.from,...fx.to],'#ffffff',2);
   c.restore()
  }
  rr(c,248,391,464,21,6,'#ffedbc');
  routes.forEach((p,j)=>{
   const [x,y]=point(p),active=j===s&&!joined(j),live=joined(j);
   const col=live?'#9cffca':active?'#fff18c':tint[j];
   rr(c,x-33,y-29,66,58,8,null,col,active?3+Math.sin(time*4):2);
   rr(c,x-35,y+8,70,22,6,live?'#104c46':'#152942',col,1.5);
   txt(c,ports[j],x,y+20,15,col);
   if(live||active){
    rr(c,x-33,y-29,24,23,5,live?'#104c46':'#ffed80');
    txt(c,live?'✓':'⚑',x-21,y-16,19,live?col:'#27304c')
   }
  });
  for(const {trail,age,color} of couriers){
   const t=age*(trail.length-1),i=Math.floor(t),u=t-i;
   const [x,y]=trail[i],[a,b]=trail[i+1],px=x+(a-x)*u,py=y+(b-y)*u;
   circle(px,py,9,'#103749',color,2);circle(px,py,5,color)
  }
  // Drifting fluffy clouds casting soft translucent shadows over the sea & haven
  for(const cl of clouds){
   c.save();c.globalAlpha=.18;
   circle(cl.x+10,cl.y+18,cl.w*.26,'#082538');
   circle(cl.x+cl.w*.35+10,cl.y+18,cl.w*.22,'#082538');
   c.globalAlpha=.32;
   circle(cl.x,cl.y,cl.w*.26,'#ffffff');
   circle(cl.x+cl.w*.24,cl.y-6,cl.w*.22,'#ffffff');
   circle(cl.x+cl.w*.44,cl.y+2,cl.w*.2,'#ffffff');
   c.restore()
  }
  // Prosperity milestone & synergy twinkling star sparkles
  for(const sp of sparkles){
   const a=clamp(sp.ttl/sp.maxTtl,0,1);
   c.save();c.globalAlpha=a;
   drawStar(sp.x,sp.y,sp.r*(.6+.4*Math.sin(time*14+sp.x)),sp.col);
   c.restore()
  }
  names.forEach((name,i)=>chip(224+128*i,414,124,43,name+'  '+prices[i]+'g',sel===i,sel!==i&&prices[i]>gold));
  chip(224,463,178,42,traded?'Trade used':'4g → 8 food',false,traded||gold<4||food>28);
  chip(406,463,178,42,traded?'Trade used':'10 food → 5g',false,traded||food<10);
  chip(588,463,144,42,'Wait  +'+rent+'g');
  const help=['Farm yields '+yieldPerFarm()+' food, +1 beside a park','Home fits '+(2+Number(has(1)))+' people, +1 beside a park','Market earns '+(1+Number(has(2)))+'g per adjacent home','Park boosts adjacent farms and homes'+(has(3)?' • +3 food':'')];
  const routeHint=joined(s)?'✓ '+seasons[s]+' port linked  •  '+punctual+'/4 on time':
   'Link tower to ⚑ '+(s===3?'Frost (+2 per farm)':ports[s])+' by turn '+(s+1)*6+'  •  +250';
  txt(c,routeHint,480,402,16,'#122334');
  txt(c,help[sel],480,524,17,colors[sel]);
  if(!g.compact){
   rr(c,747,348,182,145,16,'#0b2036df','#ffffff38');
   txt(c,'PORT ROUTES',838,369,17,'#ffe292');
   for(let j=0;j<4;j++){
    txt(c,(joined(j)?'✓ ':day>=(j+1)*6?'– ':'')+seasons[j],758,395+25*j,15,tint[j],'left');
    txt(c,j===3?'+2/farm':ports[j],918,395+25*j,15,'#fff','right')
   }
   for(const x of [121,838])rr(c,x-91,142,182,192,18,'#0b2036df','#ffffff38');
   txt(c,'TINY HAVEN',121,174,21,'#fff');
   txt(c,'Town upgrades',121,208,16,accent);
   for(let j=0;j<3;j++)txt(c,upgrades[j]!=null?plans[upgrades[j]][0]:'After '+seasons[j],121,242+j*31,16,upgrades[j]!=null?'#ffefb4':'#9dbece');
   txt(c,'PER TURN',838,174,18,'#fff');
   txt(c,'+'+crops+' harvested',838,212,17,'#8bedaf');
   txt(c,people+' eaten',838,241,17,'#ffca9e');
   txt(c,'36 food limit',838,277,16,'#cfe5ff');
   txt(c,'1 trade per turn',838,305,16,'#cfe5ff');
   const x=100+44*Math.sin(time*.55),y=415+3*Math.sin(time*1.8);
   rr(c,x-48,y+9,96,6,3,'#c3fdff70');
   path([x-40,y-5,x+40,y-5,x+27,y+10,x-29,y+10],'#ce824b');
   path([x-1,y-65,x-1,y-10,x-35,y-10],'#ffedcb');path([x+4,y-55,x+4,y-10,x+31,y-10],accent)
  }
  if(choosing){
   rr(c,218,86,524,307,24,'#0a192af9',accent,2);
   txt(c,seasons[s]+' council',480,121,25,accent);
   txt(c,'Choose a permanent upgrade',480,156,19,'#edf8ff');
   for(let n=0;n<2;n++){
    const [name,a,b]=plans[(s-1)*2+n],x=240+n*246;
    rr(c,x,199,234,128,13,'#1c3a50',accent,2);
    txt(c,(n+1)+'   '+name,x+117,230,20,accent);
    txt(c,a,x+117,269,16,'white');txt(c,b,x+117,292,16,'white')
   }
   txt(c,'Each resident eats 1 food per turn',480,356,16,'#bad4ef')
  }
 }
 function key(k){
  if(wait)return;
  if(choosing){if(k==='Digit1'||k==='Digit2')adopt(k==='Digit1'?0:1);return}
  if(k==='Space')endTurn();
  if(k==='KeyB'||k==='KeyS')trade(k==='KeyB');
  if(/^Digit[1234]$/.test(k))sel=+k.at(-1)-1;
  if(k.startsWith('Arrow')){
   if(hover<0)hover=15;
   else hover=clamp(hover%6+(k==='ArrowRight')-(k==='ArrowLeft'),0,5)+6*clamp(Math.floor(hover/6)+(k==='ArrowDown')-(k==='ArrowUp'),0,4)
  }
  if(k==='Enter')endTurn(hover<0?15:hover)
 }
 return {draw,key,pointer,update(dt){
  time+=dt;
  for(const cl of clouds){cl.x+=cl.spd*dt;if(cl.x>1030)cl.x=-90}
  for(let i=synFX.length-1;i>=0;i--)if((synFX[i].age+=dt)>=synFX[i].maxAge)synFX.splice(i,1);
  for(let i=sparkles.length-1;i>=0;i--){
   const sp=sparkles[i];sp.ttl-=dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;
   if(sp.ttl<=0)sparkles.splice(i,1)
  }
  if(couriers.length)couriers=couriers.filter(q=>(q.age+=dt*1.17)<1);
  if(wait>0&&(wait-=dt)<=0)g.over(people>=18?'Bustling port':'Town complete',people+' residents · '+gold+' gold')
 }}
}
