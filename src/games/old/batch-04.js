// === a50Bastion ===
function a50Bastion(g){
 const a=a50(g),{c,at,line,disc,poly,mint,red,gold}=a,hud=hudKit(c);
 let x=480,y=272,t=0,gun=0,wave=0,n=0,spawn=0,wait=.07,hp=3,safe=1,heat=0,boost=0,kills=0;
 let bots=[],rounds=[],cells=[],sector=0,warning=null;
 let choosing=false,bolts=[],blades=0,rapid=0,shield=0,total=0;
 const picks=['TURBO','ORBIT','REBOOT'],colors=[mint,gold,'#c990ff'];
 const posts=Array.from({length:4},(_,i)=>({x:i%2?812:148,y:i<2?145:435,cool:0}));
 let wire=null,pristine=true;
 const trail=[],shards=[];
 // Geometry Wars chain multiplier, muzzle flash & smart-bomb shockwave state
 let chainKills=0,mult=1,multTime=0,muzzle=0,muzzleAng=0;
 let bombs=1,bombWave=0,bombX=480,bombY=272,bombId=0;
 // Reactive neon vector spring-mesh grid across arena (18..942 x 57..521)
 const GX=24,GY=13,GXL=18,GYT=57,GXW=924,GYH=464;
 const grid=Array.from({length:GX*GY},(_,idx)=>({
  ox:GXL+(idx%GX)*(GXW/(GX-1)),
  oy:GYT+Math.floor(idx/GX)*(GYH/(GY-1)),
  dx:0,dy:0,vx:0,vy:0
 }));
 function warp(wx,wy,strength,radius){
  if(reduced.matches)return;
  const r2=radius*radius;
  for(let i=0;i<grid.length;i++){
   const p=grid[i],rx=p.ox+p.dx-wx,ry=p.oy+p.dy-wy,d2=rx*rx+ry*ry;
   if(d2>=r2||d2<1)continue;
   const d=Math.sqrt(d2),f=(1-d/radius)*strength;
   p.vx+=rx/d*f*14;p.vy+=ry/d*f*14;
  }
 }
 function shatter(bx,by,col,count=8){
  for(let i=0;i<count&&shards.length<90;i++){
   const ang=rand(0,a.tau),spd=rand(85,290);
   shards.push({x:bx,y:by,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,ang:rand(0,a.tau),spin:rand(-9,9),len:rand(6,15),col,life:.45+rand(0,.28),max:.73})
  }
 }
 const multColor=m=>m>=6?'#ff66e0':m>=4?gold:m>=2?'#7aff9e':mint;
 function triggerBomb(){
  if(choosing||bombs<=0||bombWave>0)return;
  bombs--;bombId++;bombWave=.001;bombX=x;bombY=y;safe=Math.max(safe,1.1);
  g.ring?.(x,y,'#60f8ff',340);g.ring?.(x,y,gold,220);
  g.flash?.('#b8f9ff',.42);g.hitstop?.(.055);g.shake(8);
  g.chord?.([36,48,55,67],.42,'sawtooth',.3);g.fx('boom');
  g.popup(x,y-44,'SMART BOMB!',gold);
  warp(x,y,54,420);
  for(const p of bolts){
   if(!p.spent){p.spent=true;g.burst(p.x,p.y,'#60f8ff',3)}
  }
 }
 function relay(dt){
  for(const p of posts)p.cool=Math.max(0,p.cool-dt);
  if(wire&&(wire.life-=dt)<=0){
   g.burst(wire.start.x,wire.start.y,gold,6);
   wire=null
  }
  if(wire?.end)return;
  for(const p of posts){
   if(p.cool||Math.hypot(p.x-x,p.y-y)>42)continue;
   if(!wire){
    wire={start:p,end:null,life:6};
    p.cool=10;g.popup(p.x,p.y-42,'LINK ANOTHER',gold);
    g.note?.(64,.14,'triangle',.24)
   }else{
    wire.end=p;wire.life=7;
    wire.start.cool=p.cool=10;
    if(p.x!==wire.start.x&&p.y!==wire.start.y)g.medal(1);
    g.popup(p.x,p.y-42,'FENCE LOCKED',gold);
    g.ring?.(p.x,p.y,gold,110);g.chord?.([64,71,76],.26,'triangle',.26);
    warp(p.x,p.y,26,200);g.shake(2)
   }
   g.burst(p.x,p.y,gold,14);g.fx('clear');break
  }
 }
 function conduct(){
  if(!wire)return;
  const u=wire.start,v=wire.end||{x,y},dx=v.x-u.x,dy=v.y-u.y;
  const distance=p=>{
   const f=clamp(((p.x-u.x)*dx+(p.y-u.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1);
   return Math.hypot(p.x-u.x-f*dx,p.y-u.y-f*dy)
  };
  for(const b of bots){
   if(b.hp<=0||b.zap>t||distance(b)>b.r+6)continue;
   b.zap=t+.32;
   hit(b,wire.end?4:2);g.medal(0);g.burst(b.x,b.y,gold,7)
  }
  for(const p of bolts){
   if(p.spent||distance(p)>13)continue;
   p.spent=true;
   const target=p.source?.hp>0?p.source:bots.find(b=>b.hp>0);
   const angle=target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(-p.vy,-p.vx);
   rounds.push({x:p.x,y:p.y,vx:Math.cos(angle)*890,vy:Math.sin(angle)*890,reflected:true});
   g.fx('hit');g.burst(p.x,p.y,gold,5)
  }
 }
 function drawCircuit(){
  for(const p of posts){
   const live=wire&&(wire.start===p||wire.end===p);
   const ready=!p.cool&&(!wire||!wire.end);
   const tint=live?'#fffad5':ready?gold:'#4578a4';
   at(p.x,p.y,0,1,()=>{
    if(live||ready)acGlow(c,0,0,58+6*Math.sin(5*t),live?'#ffbe2caa':'#ffb82452');
    disc(0,0,28,'#07142b',28,'#2c5584',2.5);
    at(0,0,(live?2.2:.65)*t,1,()=>{
     for(let i=0;i<4;i++){
      line(tint,2.8,29,-11,33,-7,33,7,29,11);
      c.rotate(Math.PI/2)
     }
    });
    disc(0,0,20,live?'#a66214':ready?'#482817':'#11223d',20,tint,2);
    poly(tint,3,-15,-11,3,-2,3,-5,15,11,-3,2,-3,6,-15);
    if(p.cool&&!live){
     c.beginPath();c.arc(0,0,25,-Math.PI/2,a.tau*(1-p.cool/10)-Math.PI/2);
     c.strokeStyle=gold;c.lineWidth=3;c.stroke()
    }
    if(ready&&wire){
     const d=45+5*Math.sin(7*t);
     for(const k of [-1,1])line(gold,3,k*(d+7),-8,k*d,0,k*(d+7),8)
    }
   })
  }
  if(!wire)return;
  const u=wire.start,v=wire.end||{x,y},dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy);
  at(u.x,u.y,Math.atan2(dy,dx),1,()=>{
   const segs=Math.ceil(len/13);
   const flicker=wire.life<1&&Math.sin(t*24)<0;
   line('#ffab2044',wire.end?24:16,0,0,len,0);
   line(flicker?'#d88a37':'#ffb936',5,0,0,len,0);
   for(const k of [-1,1]){
    const points=[0,0];
    for(let j=1;j<segs;j++)points.push(len*j/segs,Math.sin(j*79+k*Math.floor(t*22)*2.3)*(wire.end?8:5));
    line(k===1?'#fffada':'#ffdc72',2,...points,len,0)
   }
   for(let j=t*280%84;j<len;j+=84)disc(j,0,4,'white')
  })
 }
 function choose(i){
  if(!choosing||i<0||i>2)return;
  if(i===0)rapid++;
  if(i===1)blades++;
  if(i===2){hp=3;shield++}
  choosing=false;safe=1.1;g.fx('clear');g.chord?.([60,67,72],.26,'triangle',.25);
  g.ring?.(x,y,colors[i],120);g.popup(x,y-36,picks[i],colors[i]);warp(x,y,24,200)
 }
 function key(k){
  if(choosing){
   const i=['Digit1','Digit2','Digit3','ArrowLeft','ArrowUp','ArrowRight','KeyA','KeyW','KeyD'].indexOf(k);
   if(i>=0)choose(i%3);
   return
  }
  if(k==='Space'||k==='KeyE'||k==='KeyB')triggerBomb()
 }
 function pointer(type,u,v){
  if(choosing){
   if(type==='down'&&v>=152&&v<=436&&u>=39&&u<921)choose(Math.floor((u-39)/294));
   return
  }
  if(type==='down'&&v<49&&u>=588&&u<=718){triggerBomb();return}
  return a.pointer(type,u,v)
 }
 function orbit(fn){
  for(let j=0;j<blades;j++){
   const rad=t*3.9+j*a.tau/blades;
   fn(x+Math.cos(rad)*73,y+Math.sin(rad)*73,rad)
  }
 }
 function hit(b,dmg){
  if(b.hp<=0)return;
  b.flash=.07;b.hp-=dmg;
  if(b.hp>0){g.note?.(48,.04,'square',.1);return}
  kills++;
  chainKills+=b.boss?3:1;multTime=3.0;
  const prevMult=mult;
  mult=Math.min(8,1+Math.floor(chainKills/3));
  const basePts=b.boss?500:b.tank?90:b.gunner?65:35;
  const col=b.boss?'#ff5286':b.gunner?'#ff44a6':b.tank?'#ff3e75':b.fast?'#ffd058':'#ff8552';
  a.award(b.x,b.y,basePts*mult,mult>1?multColor(mult):'#ffad6e');
  if(mult>prevMult){
   g.popup(x,y-42,'CHAIN ×'+mult,multColor(mult));
   g.ring?.(x,y,multColor(mult),92);
   g.chord?.([60+mult*2,67+mult*2],.2,'triangle',.25)
  }else{
   const notes=[60,62,64,67,69,72,74,76,79];
   g.note?.(notes[(chainKills-1)%notes.length],.085,'triangle',.18)
  }
  shatter(b.x,b.y,col,b.boss?24:b.tank?12:7);
  g.burst(b.x,b.y,col,b.boss?36:12);
  g.ring?.(b.x,b.y,col,b.boss?190:b.tank?72:46);
  warp(b.x,b.y,b.boss?46:b.tank?24:14,b.boss?310:b.tank?165:115);
  if(b.boss){
   if(pristine)g.medal(2);
   bolts=[];g.shake(7);g.hitstop?.(.07);g.flash?.('#ff8db8',.32);g.fx('boom');
   if(bombs<3){bombs++;g.popup(b.x,b.y-36,'+1 SMART BOMB',gold)}
  }else if(kills%25===0&&bombs<3){
   bombs++;g.popup(x,y-54,'+1 SMART BOMB',gold);g.ring?.(x,y,gold,90)
  }
  if(kills%6===0||b.boss){
   const kind=kills%18===0&&!b.boss&&bombs<3?'bomb':'overdrive';
   cells.push({x:clamp(b.x,47,913),y:clamp(b.y,88,492),life:7.5,kind})
  }
 }
 function bot(){
  const side=Math.floor(rand(0,4)),tank=n%6===0,fast=n%3===0&&!tank;
  let u=side%2?rand(40,920):side===0?0:960,v=side%2?(side===1?46:540):rand(79,510);
  if(Math.hypot(x-u,y-v)<146){u=960-u;v=586-v}
  if(wave%3===0&&n===total){
   const max=18+wave*3;
   bots.push({x:x<480?851:109,y:290,r:36,hp:max,max,speed:78,boss:true,flash:0,fuse:1.4,phase:0,spin:0,bombed:0});
   g.fx('boom');g.ring?.(x<480?851:109,290,red,150);warp(x<480?851:109,290,32,260);
   n--;spawn=1;return
  }
  if(wave>=2&&n%5===2){
   bots.push({x:u,y:v,r:19,hp:4,speed:125,gunner:true,flash:0,fuse:1.05,strafe:n%2?1:-1,spin:rand(0,6),bombed:0})
  }else bots.push({x:u,y:v,r:tank?23:fast?12:16,hp:tank?5:fast?1:2,max:tank?5:fast?1:2,speed:Math.min(185,74+wave*8)*(tank?.7:fast?1.4:1),tank,fast,flash:0,spin:rand(0,6),bombed:0});
  n--;spawn=Math.max(.21,.64-wave*.043)
 }
 function hurt(){
  if(safe>0)return;
  safe=1.42;
  if(shield){
   shield--;g.fx('hit');g.burst(x,y,'#c990ff',18);g.ring?.(x,y,'#c990ff',110);
   warp(x,y,26,190);g.popup(x,y-28,'BLOCK','#ccafff');return
  }
  pristine=false;chainKills=0;mult=1;multTime=0;
  a.damage(x,y);g.flash?.('#ff4c6e',.28);g.hitstop?.(.05);warp(x,y,32,220);
  boost=0;if(--hp<=0)g.over('Signal lost',kills+' drones down · Wave '+wave)
 }
 function update(dt){
  if(choosing)return;
  t+=dt;heat-=dt;spawn-=dt;safe=Math.max(0,safe-dt);boost=Math.max(0,boost-dt);muzzle=Math.max(0,muzzle-dt);
  if(multTime>0&&(multTime-=dt)<=0){chainKills=0;mult=1;multTime=0}
  // Update spring-mesh vector grid distortion
  if(!reduced.matches){
   for(let i=0;i<grid.length;i++){
    const p=grid[i];
    p.vx+=(-p.dx*84-p.vx*7.6)*dt;
    p.vy+=(-p.dy*84-p.vy*7.6)*dt;
    p.dx=clamp(p.dx+p.vx*dt,-34,34);
    p.dy=clamp(p.dy+p.vy*dt,-34,34)
   }
  }
  // Update vector shatter shards
  for(let i=shards.length-1;i>=0;i--){
   const s=shards[i];
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.95;s.vy*=.95;s.ang+=s.spin*dt;
   if((s.life-=dt)<=0)shards.splice(i,1)
  }
  // Expanding Smart-Bomb shockwave sweep
  if(bombWave>0){
   bombWave+=dt*1150;
   for(const b of bots){
    if(b.hp>0&&b.bombed!==bombId&&Math.hypot(b.x-bombX,b.y-bombY)<=bombWave+b.r){
     b.bombed=bombId;
     hit(b,b.boss?10:b.hp)
    }
   }
   for(const p of bolts){
    if(!p.spent&&Math.hypot(p.x-bombX,p.y-bombY)<=bombWave){p.spent=true;g.burst(p.x,p.y,'#60f8ff',3)}
   }
   if(bombWave>1120)bombWave=0
  }
  if(!bots.length&&!n){
   warning=null;sector=2.3;
   if((wait-=dt)<=0){
    pristine=true;wave++;total=n=wave%3===0?6+wave*2:6+wave*3;wait=1.1;spawn=0;
    if(wave>1){
     a.award(842,128,wave*100);g.fx('clear');g.ring?.(480,290,mint,220);
     if(wave===2||(wave-1)%3===0){
      choosing=true;a.pointer('up');rounds=[];return
     }
    }
   }
  }
  if(n&&spawn<=0)bot();
  const dx=Number(g.down('KeyD'))-Number(g.down('KeyA')),dy=Number(g.down('KeyS'))-Number(g.down('KeyW'));
  const [sx,sy]=a.held?a.steer(x,y):[dx/Math.max(1,Math.hypot(dx,dy)),dy/Math.max(1,Math.hypot(dx,dy))];
  x=clamp(x+sx*dt*280,38,922);y=clamp(y+sy*dt*280,78,502);
  if(sx||sy)warp(x,y,boost?3.4:1.8,68);
  relay(dt);
  if(sx||sy)trail.push({x,y,life:.22});
  trail.splice(0,Math.max(0,trail.length-20));
  for(const p of trail)p.life-=dt;
  while(trail.length&&trail[0].life<=0)trail.shift();
  if((bots.length||n)&&!warning&&(sector-=dt)<=0&&t>5)warning={horizontal:gameRoll()<.5,x,y,time:1.9};
  if(warning){
   warning.time-=dt;
   if(warning.time<.42&&Math.abs(warning.horizontal?y-warning.y:x-warning.x)<52){hurt();if(!hp)return}
   if(warning.time<=0){warning=null;sector=Math.max(.94,4.5-.33*wave)}
  }
  let closest=null,dist=Infinity;
  for(const b of bots){
   const d=Math.max(.001,Math.hypot(x-b.x,y-b.y));
   if(d<dist){dist=d;closest=b}
   b.flash=Math.max(0,b.flash-dt);
   b.spin=(b.spin||0)+dt*(b.fast?6.2:b.tank?1.4:3.2);
   const step=b.speed*dt*(b.zap>t?.47:1);
   if(b.gunner){
    const forward=clamp((d-258)/100,-.74,1),side=b.strafe*.64;
    b.x=clamp(b.x+((x-b.x)*forward-(y-b.y)*side)*step/d,28,932);
    b.y=clamp(b.y+((y-b.y)*forward+(x-b.x)*side)*step/d,76,506);
    b.fuse-=dt;
    if(b.fuse>.42||b.aim===undefined)b.aim=Math.atan2(y-b.y,x-b.x);
    if(b.fuse<=0){
     for(const j of [-1,0,1]){
      const angle=b.aim+j*.26;
      bolts.push({x:b.x,y:b.y,vx:Math.cos(angle)*224,vy:Math.sin(angle)*224,source:b})
     }
     b.strafe*=-1;b.fuse=2.2;g.fx('hit');warp(b.x,b.y,10,85)
    }
   }else if(!b.boss||d>218){
    b.x+=(x-b.x)/d*step;b.y+=(y-b.y)/d*step
   }
   b.cut=Math.max(0,(b.cut||0)-dt);
   if(b.boss&&(b.fuse-=dt)<=0){
    const count=Math.min(16,9+wave/3),speed=Math.min(242,135+6*wave);
    for(let i=0;i<count;i++){
     const angle=b.phase+a.tau*i/count;
     bolts.push({x:b.x,y:b.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,source:b})
    }
    b.phase+=.27;b.fuse=Math.max(1.18,2.05-wave*.065);g.fx('hit');warp(b.x,b.y,18,160)
   }
   if(d<b.r+13){hurt();b.x+=(b.x-x)/d*54;b.y+=(b.y-y)/d*54;if(!hp)return}
  }
  for(const p of bolts){p.x+=p.vx*dt;p.y+=p.vy*dt}
  conduct();
  orbit((u,v)=>{
   for(const p of bolts)if(!p.spent&&Math.hypot(p.x-u,p.y-v)<21){p.spent=true;g.burst(u,v,gold,5)}
   for(const b of bots)if(!b.cut&&Math.hypot(b.x-u,b.y-v)<b.r+12){
    b.cut=.22;hit(b,2);g.burst(u,v,gold,5)
   }
  });
  for(const p of bolts)if(!p.spent&&Math.hypot(x-p.x,y-p.y)<19){
   p.spent=true;hurt();if(!hp)return
  }
  bolts=bolts.filter(p=>!p.spent&&p.x>0&&p.x<960&&p.y>46&&p.y<540);
  const aimx=Number(g.down('ArrowRight'))-Number(g.down('ArrowLeft')),aimy=Number(g.down('ArrowDown'))-Number(g.down('ArrowUp'));
  if(aimx||aimy)gun=Math.atan2(aimy,aimx);
  else if(closest)gun=Math.atan2(closest.y-y,closest.x-x);
  if(heat<=0&&(aimx||aimy||closest)){
   heat=(boost?.1:.17)/(1+.25*rapid);g.fx('shoot');
   muzzle=.075;muzzleAng=gun;
   warp(x+Math.cos(gun)*18,y+Math.sin(gun)*18,5.5,72);
   for(const j of boost?[-.15,0,.15]:[0])rounds.push({x:x+Math.cos(gun+j)*16,y:y+Math.sin(gun+j)*16,vx:Math.cos(gun+j)*750,vy:Math.sin(gun+j)*750})
  }
  for(const r of rounds){
   r.x+=r.vx*dt;r.y+=r.vy*dt;
   for(const b of bots)if(b.hp>0&&Math.hypot(b.x-r.x,b.y-r.y)<b.r+4){
    r.x=-50;hit(b,r.reflected?4:1);
    break
   }
  }
  bots=bots.filter(b=>b.hp>0);rounds=rounds.filter(r=>r.x>0&&r.x<960&&r.y>43&&r.y<540);
  for(const p of cells){
   p.life-=dt;
   if(Math.hypot(x-p.x,y-p.y)<33){
    p.life=0;g.fx('clear');warp(p.x,p.y,22,160);
    if(p.kind==='bomb'){
     bombs=Math.min(3,bombs+1);
     g.ring?.(p.x,p.y,gold,95);g.chord?.([64,71,76],.24,'triangle',.28);
     g.popup(x,y-34,'SMART BOMB +1',gold)
    }else{
     boost=3.8;
     g.ring?.(p.x,p.y,'#d5a0ff',95);g.chord?.([60,67,74],.24,'triangle',.26);
     g.popup(x,y-34,'TRIPLE OVERDRIVE','#d5a0ff')
    }
   }
  }
  cells=cells.filter(p=>p.life>0)
 }
 function drawNeonGrid(){
  c.save();
  // Base calm vector mesh
  c.strokeStyle='#154e8266';c.lineWidth=1.2;
  c.beginPath();
  for(let gy=0;gy<GY;gy++){
   for(let gx=0;gx<GX;gx++){
    const p=grid[gy*GX+gx],px=p.ox+p.dx,py=p.oy+p.dy;
    if(gx===0)c.moveTo(px,py);else c.lineTo(px,py)
   }
  }
  for(let gx=0;gx<GX;gx++){
   for(let gy=0;gy<GY;gy++){
    const p=grid[gy*GX+gx],px=p.ox+p.dx,py=p.oy+p.dy;
    if(gy===0)c.moveTo(px,py);else c.lineTo(px,py)
   }
  }
  c.stroke();
  // Highlight luminous distorted grid segments
  for(let gy=0;gy<GY;gy++){
   for(let gx=0;gx<GX;gx++){
    const p=grid[gy*GX+gx],m=Math.hypot(p.dx,p.dy);
    if(m<2.4)continue;
    const px=p.ox+p.dx,py=p.oy+p.dy;
    const al=clamp((m-2)/18,.15,.9);
    const col=m>12?'rgba(218,128,255,'+al+')':'rgba(80,236,255,'+al+')';
    c.strokeStyle=col;c.lineWidth=1.4+clamp(m/10,0,1.8);
    c.beginPath();
    if(gx+1<GX){const q=grid[gy*GX+gx+1];c.moveTo(px,py);c.lineTo(q.ox+q.dx,q.oy+q.dy)}
    if(gy+1<GY){const q=grid[(gy+1)*GX+gx];c.moveTo(px,py);c.lineTo(q.ox+q.dx,q.oy+q.dy)}
    c.stroke()
   }
  }
  c.restore()
 }
 function draw(){
  a.sky('#040717','#07152e','#050918');
  acGlow(c,480,290,340,'#0e3c6b36');
  // Subtle geometric center compass beneath the vector mesh
  disc(480,289,78,null,78,'#2880b835',1.5);
  at(480,289,t*.18,1,()=>{
   for(let j=0;j<12;j++){line('#38a8e838',3,82,0,92,0);c.rotate(a.tau/12)}
  });
  drawNeonGrid();
  // Crisp neon double border framing the Geometry Wars arena
  rr(c,18,57,924,464,14,null,'#2478b555',7);
  rr(c,18,57,924,464,14,null,'#4fe6ff',2.2);
  if(warning){
   const hot=warning.time<.42;
   at(warning.horizontal?480:warning.x,warning.horizontal?warning.y:290,warning.horizontal?0:Math.PI/2,1,()=>{
    const w=warning.horizontal?924:464;
    a.rect(-w/2,-52,w,104,hot?'#ff4464b0':'#ff5a6c34');
    for(const i of [-1,1])line(red,3,-w/2,i*52,w/2,i*52);
    if(!hot)for(const k of [-1,1])line('#ffac92',2,-w/2,k*52*(warning.time-.42)/1.48,w/2,k*52*(warning.time-.42)/1.48);
    if(!hot)for(let i=0;i<w;i+=93)txt(c,'!',i-w/2+22,0,30,'#ff9197')
   })
  }
  drawCircuit();
  // Expanding Smart-Bomb neon shockwave ring
  if(bombWave>0){
   c.save();
   c.beginPath();c.rect(18,57,924,464);c.clip();
   const al=clamp(1-bombWave/1120,.08,1);
   c.strokeStyle='rgba(100,248,255,'+(al*.95)+')';c.lineWidth=10*al+2;
   c.beginPath();c.arc(bombX,bombY,bombWave,0,a.tau);c.stroke();
   c.strokeStyle='rgba(255,232,128,'+(al*.75)+')';c.lineWidth=4*al+1;
   c.beginPath();c.arc(bombX,bombY,Math.max(1,bombWave-24),0,a.tau);c.stroke();
   c.restore()
  }
  // Vector debris shards
  for(const s of shards){
   c.save();c.globalAlpha=clamp(s.life/s.max,0,1);
   at(s.x,s.y,s.ang,1,()=>line(s.col,2.4,-s.len*.5,0,s.len*.5,0));
   c.restore()
  }
  // Glowing neon motion trail behind ship
  for(const p of trail){
   const r=p.life*54;
   disc(p.x,p.y,r,boost?'#c76eff2e':'#36e6ff28')
  }
  // Weapon pickup badges (OVERDRIVE & SMART BOMB)
  for(const p of cells)at(p.x,p.y,0,1,()=>{
   const isBomb=p.kind==='bomb',col=isBomb?gold:'#d677ff';
   const pulse=1+.08*Math.sin(t*8);
   acGlow(c,0,0,44,isBomb?'#ffd65499':'#d677ff99');
   c.beginPath();c.arc(0,0,25,-Math.PI/2,-Math.PI/2+a.tau*p.life/7.5);
   c.strokeStyle=isBomb?'#fff1a8':'#ebd0ff';c.lineWidth=2.6;c.stroke();
   at(0,0,t*2,pulse,()=>{
    rr(c,-14,-14,28,28,6,isBomb?'#2c2008':'#240e3d',col,2.4);
    if(isBomb){
     for(let k=0;k<4;k++){line('#fff7c2',2.5,-8,0,8,0);c.rotate(Math.PI/4)}
     disc(0,0,5,'#fff')
    }else{
     for(const k of [-1,0,1])line('#fff',2.6,6*k,7,6*k,-8+Math.abs(k)*4)
    }
   });
   txt(c,isBomb?'BOMB':'3×',0,29,11,col,'center',800)
  });
  // Crisp glowing geometric vector enemies
  for(const b of bots)at(b.x,b.y,Math.atan2(y-b.y,x-b.x),b.r/16,()=>{
   if(b.zap>t)disc(0,0,23,'#ffcd5655',23,gold,2);
   if(b.gunner){
    c.rotate((b.aim??0)-Math.atan2(y-b.y,x-b.x));
    const firing=b.fuse<.42;
    if(firing)for(const j of [-1,0,1])at(0,0,j*.26,1,()=>{
     line('#ff449999',2,20,0,124,0)
    });
    acGlow(c,0,0,48,'#ff267c78');
    const col=b.flash?'#ffffff':'#ff3c91';
    poly('#2c0723',20,0,2,18,-18,12,-10,0,-18,-12,2,-18);
    line(col,2.8,20,0,2,18,-18,12,-10,0,-18,-12,2,-18,20,0);
    for(const k of [-1,1])line('#ffc0e6',2.6,5,7*k,18,12*k);
    disc(0,0,7,'#3a082f',7,firing?gold:'#ff94cc',2);
    disc(2,0,firing?5:3,firing?'#fff7be':'#ffffff');
    return
   }
   if(b.boss){
    const charging=b.fuse<.52;
    c.scale(16/b.r,16/b.r);c.rotate(-Math.atan2(y-b.y,x-b.x));
    acGlow(c,0,0,92,charging?'#ff8d4499':'#ff2d685c');
    // Outer rotating neon vector mandala
    at(0,0,-t*.8,1,()=>{
     for(let i=0;i<8;i++){
      line(charging?gold:'#ff4b7c',2.4,34,-12,43,0,34,12);
      c.rotate(a.tau/8)
     }
    });
    disc(0,0,32,'#260722',32,red,3);
    at(0,0,b.phase,1,()=>{
     const count=Math.min(16,9+wave/3);
     for(let i=0;i<count;i++){
      rr(c,23,-5.5,15,11,3,charging?gold:'#e82d62','#ffd3a1',1.5);
      if(charging)line('#ffad6ea5',2,42,0,88,0);
      c.rotate(a.tau/count)
     }
    });
    disc(0,0,18,b.flash?'#fff':'#5a0a28',18,'#ff7aa2',2.8);
    disc(0,0,charging?12:7,charging?'#fff8c1':red);
    rr(c,-36,-49,72,7,3,'#0c0820','#ff709666',1);rr(c,-35,-48,70*b.hp/b.max,5,2,gold);
    return
   }
   if(b.fast){
    // Razor neon amber diamond dart
    acGlow(c,0,0,34,'#ffbd3a60');
    const col=b.flash?'#ffffff':'#ffcf4a';
    poly('#332005',20,0,-4,-14,-16,0,-4,14);
    line(col,2.6,20,0,-4,-14,-16,0,-4,14,20,0);
    line('#fff7c7',2,-8,0,14,0);
    disc(4,0,3,'#ffffff')
   }else if(b.tank){
    // Heavy glowing crimson-magenta double octagon
    c.rotate(-Math.atan2(y-b.y,x-b.x)+b.spin);
    acGlow(c,0,0,42,'#ff2e6d68');
    const col=b.flash?'#ffffff':'#ff3b74';
    const pts=[];
    for(let k=0;k<8;k++){const ag=k*a.tau/8;pts.push(Math.cos(ag)*16,Math.sin(ag)*16)}
    poly('#30091e',...pts);
    line(col,2.8,...pts,pts[0],pts[1]);
    at(0,0,-b.spin*2,1,()=>line('#ff99ba',2,-9,-9,9,-9,9,9,-9,9,-9,-9));
    disc(0,0,4.5,'#ffe0ec')
   }else{
    // Neon coral-orange rotating vector pinwheel rhombus
    c.rotate(-Math.atan2(y-b.y,x-b.x)+b.spin);
    acGlow(c,0,0,36,'#ff6e3a58');
    const col=b.flash?'#ffffff':'#ff7946';
    poly('#2c1008',0,-16,16,0,0,16,-16,0);
    line(col,2.6,0,-16,16,0,0,16,-16,0,0,-16);
    line('#ffd59e',2,-8,0,0,-8,8,0,0,8,-8,0);
    disc(0,0,3.5,'#fff4cf')
   }
  });
  // Glowing twin-stick laser bolts
  for(const r of rounds){
   const col=r.reflected?gold:boost?'#d892ff':mint;
   line(col+'55',r.reflected?13:9,r.x,r.y,r.x-r.vx*.022,r.y-r.vy*.022);
   line('#ffffff',r.reflected?4:2.5,r.x,r.y,r.x-r.vx*.016,r.y-r.vy*.016)
  }
  for(const p of bolts){
   line('#f0407866',11,p.x-p.vx*.09,p.y-p.vy*.09,p.x,p.y);
   line('#ff6094',4,p.x-p.vx*.07,p.y-p.vy*.07,p.x,p.y);
   disc(p.x,p.y,6.5,'#ff3c66',6.5,'#fff3bf',2)
  }
  // Orbiting blades
  if(blades)disc(x,y,73,null,73,'#ffce5642',1.6);
  orbit((u,v,rad)=>at(u,v,rad,1,()=>{
   acGlow(c,0,0,28,'#ffcc5cab');poly(gold,-11,-16,12,0,-10,15,-4,0);disc(3,0,4,'white')
  }));
  // Chain-Kill Multiplier Halo around player ship
  if(mult>1||multTime>0){
   const mCol=multColor(mult),pct=clamp(multTime/3,0,1);
   c.save();
   c.strokeStyle=mCol+'44';c.lineWidth=4;
   c.beginPath();c.arc(x,y,38,0,a.tau);c.stroke();
   c.strokeStyle=mCol;c.lineWidth=3.2;c.lineCap='round';
   c.beginPath();c.arc(x,y,38,-Math.PI/2,-Math.PI/2+a.tau*pct);c.stroke();
   if(mult>1){
    const bx=x,by=y-51;
    rr(c,bx-20,by-10,40,20,10,'#060d20e6',mCol,1.8);
    txt(c,'×'+mult,bx,by+1,13,mCol,'center',900)
   }
   c.restore()
  }
  // Player neon vector claw ship + Twin-Stick Muzzle Flash
  acGlow(c,x,y,68,boost?'#db85ff99':'#30e9ff70');
  at(x,y,gun,1,()=>{
   if(shield)disc(0,0,34,'#c990ff18',34,'#d59aff',2.8);
   if(safe)disc(0,0,29,'#79ecff22',29,mint,1.8);
   // Thruster glow behind ship
   const fl=12+5*Math.sin(t*45);
   poly(boost?'#e09bff':'#46e8ff',-12,-6,-12-fl,0,-12,6);
   poly('#ffffff',-11,-3,-11-fl*.55,0,-11,3);
   // Crisp Geometry Wars open-chevron vector ship
   const rim=boost?'#e2a8ff':'#68ffec';
   poly('#0d2648',20,0,-8,-16,-15,-10,-6,0,-15,10,-8,16);
   line(rim,3.2,20,0,-8,-16,-15,-10,-6,0,-15,10,-8,16,20,0);
   line('#ffffff',1.8,14,0,-5,-10,-2,0,-5,10,14,0);
   disc(2,0,4,boost?'#f5d6ff':'#ffffff');
   // Twin-stick muzzle flash flare
   if(muzzle>0){
    const s=muzzle/.075;
    acGlow(c,24,0,24*s,boost?'#e8b3ffdd':'#8cfff4dd');
    poly('#ffffff',20,-5*s,34+10*s,0,20,5*s);
    for(const k of [-1,1])line(rim,2.4,21,0,29+6*s,k*(9*s))
   }
  });
  // Crisp Arcade Top HUD Bar
  const boss=bots.find(b=>b.boss);
  a.rect(0,0,960,49,'#060b1df5');
  line('#32b8e855',1.5,0,49,960,49);
  txt(c,'WAVE '+wave,24,25,19,'#c7f8ff','left',800);
  hud.bar(124,19,124,12,total?1-(n+bots.length)/total:1,mint,'#162742');
  // Multiplier badge
  const mc=multColor(mult);
  rr(c,260,10,64,29,9,'#0a152b',mult>1?mc:'#31486b',mult>1?2:1.2);
  txt(c,'×'+mult,292,25,17,mult>1?mc:'#8ca5c9','center',900);
  // Center status
  txt(c,warning?'CLEAR LANE':boss?'WARDEN':!bots.length&&!n?'WAVE CLEAR':(bots.length+n)+' HOSTILES',454,25,18,warning||boss?red:mint,'center',800);
  // Clickable Smart-Bomb badge
  rr(c,588,9,128,31,10,bombs?'#1b2410':'#11192c',bombs?gold:'#314059',bombs?1.8:1.2);
  txt(c,'BOMB ×'+bombs+' [SPC]',652,25,13.5,bombs?gold:'#64748b','center',800);
  // Active weapon / upgrade status badge
  const wLabel=boost?'3× '+boost.toFixed(1)+'s':shield?'SHIELD ×'+shield:blades?'ORBIT ×'+blades:rapid?'TURBO ×'+rapid:'PULSE';
  hud.pill(726,10,114,29,wLabel,boost||shield?'#d8abff':blades?gold:mint);
  a.lives(hp,926,25);
  if(wire||t<6){
   const label=wire?(wire.end?'FENCE  ':'LINK NEXT  ')+wire.life.toFixed(1)+'s':'DRIVE TO A GOLD RELAY';
   const w=wire?210:264;
   rr(c,480-w/2,499,w,35,12,'#08172af0','#b48f49',1.5);
   txt(c,label,480,517,19,gold)
  }
  if(choosing){
   a.rect(0,49,960,491,'#050b1de8');
   txt(c,'CHOOSE AN UPGRADE',480,87,32,'#edf9ff');
   const lines=[['+25% base','fire rate'],['Add a blade','to block & cut'],['Full repair','+1 shield']];
   for(let i=0;i<3;i++){
    const u=186+i*294,col=colors[i];
    rr(c,u-137,152,274,284,20,'#0f1f3d',col,3);
    acGlow(c,u,228,92,col+'38');
    at(u,220,0,1.2,()=>{
     if(!i)for(const k of [-1,0,1])line(mint,7,13*k,18,13*k,-28+Math.abs(k)*16);
     if(i===1){disc(0,0,25,null,25,col,2);disc(0,0,8,col);poly(col,14,-15,36,0,14,15,20,0)}
     if(i===2){poly(col,-25,-20,0,-27,25,-20,22,9,0,30,-22,9);line('#312047',7,-12,0,12,0);line('#312047',7,0,-12,0,12)}
    });
    txt(c,picks[i],u,286,29,col);
    lines[i].forEach((l,j)=>txt(c,l,u,335+31*j,25,'#edf5ff'));
    txt(c,['1   /   ←','2   /   ↑','3   /   →'][i],u,408,23,col)
   }
   txt(c,'Tap a card or press its key',480,482,23,'#bdd0f1')
  }
 }
 return {draw,update,key,pointer}
}

// === a50Orbit ===
function a50Orbit(g){
 const a=a50(g),{c,sky,disc,line,poly,at,mint,gold,red,tau}=a;
 const worlds=[
  ['Verdant','#baffbd','#18c5a2','#0c3559'],
  ['Drift','#d6fcff','#40b7ff','#223a97'],
  ['Vortex','#ffe6ff','#a05eff','#351354'],
  ['Ember','#fff3a9','#fd6442','#761e5c'],
  ['Corona','#ffffdf','#ffbc35','#ba3946'],
  ['Haven','#b7f3ff','#5865e6','#20235d']
 ];
 let t=0,cam=0,jumps=0,chain=0,shield=true,time=10,limit=10,angle=-1.84;
 let home={x:225,y:302,r:103,dir:1,id:5},next,well,route,ship,flight=false,trail=[],age=0;
 const pink='#ff8ad5',stardust=[],captureSparks=[];
 let beacon,aboard=false,sweep=0,rescues=0,captureHalo=0,captureCol=mint;
 const system=()=>Math.floor(jumps/5)+1;
 // Slingshot velocity color tint (cool mint -> bright cyan -> hot gold/ember)
 function velTint(spd,hit=0){
  if(hit===3)return pink;
  if(hit===2)return gold;
  if(spd>=830)return '#ffb347';
  if(spd>=720)return '#ffd966';
  if(hit===1)return mint;
  return spd>=640?'#7cf5ff':'#b8d8ff'
 }
 function spawnCaptureSparks(planetObj,impactAng,col,count=20){
  captureHalo=.65;captureCol=col;
  for(let i=0;i<count&&captureSparks.length<72;i++){
   const dir=(i%2?1:-1)*planetObj.dir;
   captureSparks.push({
    px:planetObj.x,py:planetObj.y,r:planetObj.r+rand(-5,7),
    ang:impactAng+rand(-.18,.18),
    angV:dir*rand(2.4,5.6),
    dr:rand(-12,18),
    col:i%3===0?'#ffffff':col,
    life:.45+rand(0,.35),max:.8
   })
  }
 }
 function arrange(){
  const leg=jumps%5;
  if(!leg){
   rescues=0;
   route=[0,1,2,3,4];
   if(jumps)for(let k=3;k>0;k--){
    const n=Math.floor(gameRoll()*(k+1));
    [route[k],route[n]]=[route[n],route[k]]
   }
  }
  const id=route[leg],drift=id===1||(id===4&&jumps>5);
  next={id,x:home.x+(jumps?rand(429,516):467),y:jumps?rand(drift?242:195,drift?324:372):246,
   r:Math.max(71,113-jumps*2)+(id===4?8:0),dir:gameRoll()<.5?-1:1,
   wave:drift?56:0,phase:rand(0,tau),rate:Math.min(1.65,1.05+jumps*.03)};
  // A detour on the far side of the direct departure tangent.
  beacon={x:home.x+(next.x-home.x)*.46,y:clamp((home.y+next.y)/2+home.dir*149,112,426),r:45};
  well=id===2||(id===4&&jumps>=9)||(jumps>=14&&id===1)?
   {x:(home.x+next.x)/2,y:(home.y+next.y)/2+(gameRoll()<.5?-62:62)}:null;
 }
 const height=now=>next.y+next.wave*Math.sin(next.phase+now*next.rate);
 const gate=(y,now)=>Math.atan2(home.y-y,home.x-next.x)+(next.id===4?.52*Math.sin(now*1.84):0);
 const width=()=>next.id===4?.62:.46;
 function place(){
  if(aboard){
   const aim=Math.atan2(height(t+.34)-beacon.y,next.x-beacon.x);
   const bearing=aim+home.dir*.73*Math.sin(sweep);
   ship={x:beacon.x,y:beacon.y,vx:798*Math.cos(bearing),vy:798*Math.sin(bearing)};
   return
  }
  const u=Math.cos(angle),v=Math.sin(angle),speed=home.dir*(home.id===3?815:595);
  ship={x:home.x+home.r*u,y:home.y+home.r*v,vx:-speed*v,vy:speed*u}
 }
 arrange();place();
 function launch(){
  if(flight||Math.abs(cam+225-home.x)>28)return;
  flight=true;age=0;g.fx('jump');
  const spd=Math.hypot(ship.vx,ship.vy),col=velTint(spd,aboard?3:1);
  g.note?.(aboard?72:spd>700?69:64,.16,'triangle',.24);
  g.ring?.(ship.x-cam,ship.y,col,62);
  g.burst(ship.x-cam,ship.y,col,12)
 }
 function advance(p,now,dt){
  const cy=height(now),dx=next.x-p.x,dy=cy-p.y;
  const pull=(next.id===0?1.95e7:1.05e7)/Math.pow(dx*dx+dy*dy+16000,1.5);
  p.vx+=dx*pull*dt;p.vy+=dy*pull*dt;
  if(well){
   const wx=well.x-p.x,wy=well.y-p.y,f=1.45e7/Math.pow(wx*wx+wy*wy+6400,1.5);
   p.vx+=wx*f*dt;p.vy+=wy*f*dt
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(!aboard&&Math.hypot(p.x-beacon.x,p.y-beacon.y)<=beacon.r)return 3;
  if(Math.hypot(p.x-next.x,p.y-cy)<=next.r)
   return Math.cos(Math.atan2(p.y-cy,p.x-next.x)-gate(cy,now))>Math.cos(width())?2:1;
  return p.x-cam< -16||p.x-cam>976||p.y< -16||p.y>556?-1:0
 }
 function update(dt){
  t+=dt;cam+=(home.x-225-cam)*(1-Math.exp(-dt*8.7));
  captureHalo=Math.max(0,captureHalo-dt);
  // Update stardust motes
  for(let i=stardust.length-1;i>=0;i--){
   const s=stardust[i];
   s.x+=s.vx*dt;s.y+=s.vy*dt;
   if((s.life-=dt)<=0)stardust.splice(i,1)
  }
  // Update swirling orbital capture sparks
  for(let i=captureSparks.length-1;i>=0;i--){
   const s=captureSparks[i];
   s.ang+=s.angV*dt;s.r+=s.dr*dt;s.angV*=.97;
   if((s.life-=dt)<=0)captureSparks.splice(i,1)
  }
  if(!flight){
   const steady=Math.abs(cam+225-home.x)<=28;
   const aim=home.dir*Math.sin(Math.atan2(height(t)-ship.y,next.x-ship.x)-angle);
   const spin=Math.min(2.76,1.78+jumps*.069)*(home.id===3?1.16:1);
   if(aboard)sweep+=dt*Math.min(1.95,1.55+jumps*.025);
   else{
    const rescueAim=home.dir*Math.sin(Math.atan2(beacon.y-ship.y,beacon.x-ship.x)-angle);
    angle+=home.dir*spin*dt*(1-.44*clamp((Math.max(aim,rescueAim)-.82)/.16,0,1))
   }
   place();
   if(steady&&(time-=dt)<=0){g.over(aboard?'Beacon expired':'Orbit expired',jumps+' transfers');return}
  }else{
   age+=dt;
   const hit=advance(ship,t,dt);
   if(hit===3){
    aboard=true;flight=false;sweep=-1.2;
    limit=time=Math.max(4.8,6.6-.14*jumps);
    place();g.medal(0);g.fx('clear');
    g.ring?.(beacon.x-cam,beacon.y,pink,110);
    g.chord?.([67,72,76],.28,'triangle',.28);
    spawnCaptureSparks({x:beacon.x,y:beacon.y,r:beacon.r,dir:1},0,pink,18);
    g.burst(ship.x-cam,ship.y,pink,22)
   }else if(hit>0){
    next.y=height(t);angle=Math.atan2(ship.y-next.y,ship.x-next.x);
    const perfect=hit===2,finish=next.id===4;
    chain=perfect?Math.min(5,chain+1):0;
    if(perfect||aboard)shield=true;
    if(aboard){
     rescues++;
     if(perfect)g.medal(1);
     if(rescues===5)g.medal(2);
     g.popup(ship.x-cam,ship.y-33,'PILOT SAFE',pink);
     g.burst(ship.x-cam,ship.y,pink,18)
    }
    const capCol=perfect?gold:aboard?pink:mint;
    spawnCaptureSparks(next,angle,capCol,perfect?26:18);
    g.ring?.(ship.x-cam,ship.y,capCol,perfect?115:74);
    if(perfect){
     g.flash?.('#ffe499',.18);
     const root=64+Math.min(10,chain*2);
     g.chord?.([root,root+4,root+7],.32,'triangle',.28)
    }else g.note?.(64+Math.min(12,jumps),.18,'triangle',.24);
    a.award(ship.x-cam,ship.y,100+(aboard?250:0)+chain*60+(finish?300:0),perfect?gold:mint);
    if(finish){
     g.popup(480,126,'ROUTE '+system()+' COMPLETE',gold);
     g.flash?.('#fff0b3',.24);g.chord?.([60,64,67,72,76],.45,'triangle',.3)
    }
    if(perfect||finish)g.fx('clear');
    aboard=false;jumps++;home=next;arrange();flight=false;limit=time=Math.max(5.3,10-jumps*.33);place()
   }else if(hit<0||age>1.8){
    a.damage(clamp(ship.x-cam,15,945),clamp(ship.y,15,525));
    if(!shield){g.over('Off course',jumps+' transfers');return}
    const retry=aboard;
    aboard=false;shield=false;chain=0;flight=false;trail=[];
    limit=Math.max(5.3,10-jumps*.33);time=retry?limit:Math.max(time,4.5);place();
    g.ring?.(home.x-cam,home.y,mint,120);
    g.popup(home.x-cam,home.y-60,'SHIELD USED',mint);g.burst(ship.x-cam,ship.y,mint,18)
   }
  }
  const curSpd=Math.hypot(ship.vx,ship.vy);
  trail.push({x:ship.x,y:ship.y,col:velTint(curSpd,aboard?3:flight?1:0)});
  if(trail.length>36)trail.shift();
  // Emit luminous stardust particles along flight & slingshot path
  const dustChance=flight?1:.36;
  if(gameRoll()<dustChance&&stardust.length<95){
   const ang=Math.atan2(-ship.vy,-ship.vx)+rand(-.55,.55);
   const s=flight?rand(16,58):rand(8,26);
   stardust.push({
    x:ship.x+rand(-4,4),y:ship.y+rand(-4,4),
    vx:Math.cos(ang)*s,vy:Math.sin(ang)*s,
    r:rand(1.3,3.2),
    col:aboard&&gameRoll()<.45?pink:velTint(curSpd,flight?1:0),
    twinkle:rand(0,tau),life:flight?.75:.45,max:flight?.75:.45
   })
  }
 }
 function arc(x,y,r,start,end,color,w){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function planet(p,active){
  const u=p.x-cam,v=active?p.y:height(t),r=p.r,[name,light,mid,dark]=worlds[p.id];
  if(u>1160||u< -210)return;
  // Crisp Angry Birds Space concentric planetary gravity-well atmosphere rings
  const heavy=p.id===0,wellScale=heavy?1.95:1.68,outerR=r*wellScale;
  c.save();
  const atm=c.createRadialGradient(u,v,r*.55,u,v,outerR);
  atm.addColorStop(0,mid+'38');
  atm.addColorStop(.55,mid+'1c');
  atm.addColorStop(.86,light+'14');
  atm.addColorStop(1,mid+'00');
  c.fillStyle=atm;c.beginPath();c.arc(u,v,outerR,0,tau);c.fill();
  // Concentric atmosphere rings
  for(const [multR,alpha,lw] of [[1.22,'48',1.3],[1.46,'34',1.2],[wellScale,'55',1.5]]){
   c.beginPath();c.arc(u,v,r*multR,0,tau);
   c.strokeStyle=light+alpha;c.lineWidth=lw;
   if(multR===wellScale){c.setLineDash([7,9]);c.lineDashOffset=-t*(active?14:22)*p.dir}
   else c.setLineDash([]);
   c.stroke()
  }
  c.setLineDash([]);
  // Animated inward gravity-pull pulse waves (stronger & quicker on Verdant heavy-G!)
  if(!reduced.matches){
   const waves=heavy?3:2;
   for(let k=0;k<waves;k++){
    const phase=((t*(heavy?.72:.48)+k/waves)%1);
    const pr=outerR-(outerR-r)*phase;
    c.globalAlpha=Math.sin(phase*Math.PI)*(heavy?.42:.26);
    c.strokeStyle=light;c.lineWidth=1.6;
    c.beginPath();c.arc(u,v,pr,0,tau);c.stroke()
   }
  }
  c.restore();
  acGlow(c,u,v,r*1.5,mid+'5c');
  if(!active&&p.wave){
   for(let h=-56;h<=56;h+=8)disc(u,p.y+h,2,'#b6dfff88');
   for(const h of [-56,56])disc(u,p.y+h,6,null,6,'#b6dfffaa',2)
  }
  disc(u,v,r,'#7afaff0a',r,active?'#96b8ff75':mint,3);
  if(active&&captureHalo>0){
   const k=captureHalo/.65;
   c.save();c.globalAlpha=k*.75;
   disc(u,v,r+14*(1-k),null,r+14*(1-k),captureCol,5*k);
   c.restore()
  }
  if(active){
   arc(u,v,r,-Math.PI/2,-Math.PI/2+tau*time/limit,time<2?red:'#92b8ff',4);
   for(let k=0;k<3;k++)at(u,v,t*p.dir*.59+k*tau/3,1,()=>{
    poly('#d3eaff',r-6,-p.dir*6,r+6,-p.dir*6,r,6*p.dir)
   })
  }else{
   const goal=gate(v,t),w=width();
   arc(u,v,r,goal-w,goal+w,'#ffbb3948',19);arc(u,v,r,goal-w,goal+w,gold,8);
   for(const j of [-w,w])disc(u+r*Math.cos(goal+j),v+r*Math.sin(goal+j),5.5,'#fff4cf')
  }
  at(u,v,p.id===1?.44:-.33,r/99,()=>{
   if(p.id===4)for(let j=0;j<28;j++)at(0,0,j*tau/28+t*.17,1,()=>{
    poly('#ffbd5f9c',51,-6,62+7*Math.sin(j*5+t*4),0,51,6)
   });
   // Crisp atmospheric limb halo around planetary body
   disc(0,0,59,light+'22',59,light+'66',1.5);
   disc(0,0,55,a.grad(-35,-42,32,49,light,mid,dark),55,light+'c9',2.2);
   c.save();c.clip();
   if(p.id===1){
    for(let i=0;i<12;i++)at(0,0,i*tau/12,.75+.24*Math.sin(i*5),()=>{
     poly('#e9ffff70',0,0,38,-14,71,8,36,9)
    })
   }else if(p.id===2){
    for(let j=1;j<6;j++)arc(0,0,j*9,t*.7+j,t*.7+j+4.5,'#ffdbff7a',5);
    disc(0,0,12,'#211032',12,'#f4caff',2)
   }else{
    for(let j=-3;j<=3;j++){
     const h=j*15;line('#fffad541',j%2?10:4,-56,h,13+Math.sin(j+t)*28,h+9,58,h-9)
    }
    disc(19,16,13,dark+'70',7,light+'80',3)
   }
   c.restore();
   if(p.id!==4){
    c.beginPath();c.ellipse(0,0,78,15,0,0,Math.PI);c.strokeStyle=light;c.lineWidth=4;c.stroke()
   }
   disc(-19,-24,7,'#f2ffff75')
  })
 }
 function pilot(x,y,scale){
  at(x,y,-.23+.15*Math.sin(t*2.6),scale,()=>{
   // Floating EVA suit with waving glove, helmet reflections and life pack.
   rr(c,-13,-1,26,21,6,'#b04784','#ffabd6');
   for(const dir of [-1,1]){
    line('#ffe3fa',7,dir*5,13,dir*7,23);
    line('#dd619e',5,dir*7,24,dir*12,24);
    const handY=dir<0?14:-3+5*Math.sin(t*6);
    line('#ffe3fa',6,dir*6,5,dir*14,9,dir*19,handY);
    disc(dir*19,handY,4,pink)
   }
   rr(c,-9,-2,18,21,6,'white');
   line('#f75098',3,-5,10,5,10);line('#f75098',3,0,5,0,15);
   disc(0,-9,15,'#fff4fc',14,pink,2);
   disc(1,-9,12,a.grad(0,-19,0,1,'#162454','#642b7a','#f977ba'),10);
   arc(1,-9,8,3.7,4.9,'#b9feff',3)
  })
 }
 function distress(){
  const x=beacon.x-cam,y=beacon.y,r=beacon.r;
  acGlow(c,x,y,88,'#f144a87e');
  const echo=t*1.15%1;
  disc(x,y,r,'#330d36aa',r,pink,2);
  c.save();c.globalAlpha=1-echo;disc(x,y,r+echo*24,null,r+echo*24,pink,2);c.restore();
  for(let i=0;i<4;i++)arc(x,y,r,t+i*tau/4,t+i*tau/4+.43,'#ffe2fa',5);
  pilot(x,y+3*Math.sin(t*3),1.05)
 }
 function preview(){
  if(Math.abs(cam+225-home.x)>28)return;
  const p={...ship},dots=[];let hit=0,k=0;
  while(!hit&&k<216){
   k++;hit=advance(p,t+k/120,1/120);
   if(k%4===0)dots.push([p.x-cam,p.y,Math.hypot(p.vx,p.vy)])
  }
  const baseCol=hit===3?pink:hit===2?gold:hit===1?mint:'#d8ecff';
  // Luminous faint curved trajectory guide spline underneath beads
  if(dots.length>2){
   c.save();
   c.beginPath();c.moveTo(ship.x-cam,ship.y);
   for(const [dx,dy] of dots)c.lineTo(dx,dy);
   c.strokeStyle=baseCol+'38';c.lineWidth=hit>0?5:3;c.lineCap='round';c.stroke();
   c.restore()
  }
  // Slingshot velocity vector arrow off ship's nose
  const launchSpd=Math.hypot(ship.vx,ship.vy),launchAng=Math.atan2(ship.vy,ship.vx);
  const vCol=velTint(launchSpd,hit);
  at(ship.x-cam,ship.y,launchAng,1,()=>{
   const vLen=28+(launchSpd>720?14:6);
   line(vCol+'bb',3,22,0,22+vLen,0);
   poly(vCol,22+vLen+7,0,22+vLen-3,-5,22+vLen-3,5)
  });
  // Impact lock-on reticle at predicted target
  if(hit===3){
   acGlow(c,beacon.x-cam,beacon.y,68,'#ff77d277');
   arc(beacon.x-cam,beacon.y,beacon.r,0,tau,pink,6);
   a.star(p.x-cam,p.y,13,'#fff4ff')
  }else if(hit>0){
   const future=height(t+k/120);
   if(Math.abs(future-height(t))>5){
    c.save();c.setLineDash([5,7]);disc(next.x-cam,future,next.r,null,next.r,'#d6f8ffad',2);c.restore()
   }
   acGlow(c,p.x-cam,p.y,34,baseCol+'ba');
   const pulse=11+2.2*Math.sin(t*10);
   disc(p.x-cam,p.y,pulse,'#12193888',pulse,baseCol,2.8);
   disc(p.x-cam,p.y,4.5,'#ffffff')
  }
  // Luminous dotted trajectory beads tinted by slingshot velocity + animated shimmer wave
  const march=(t*14)%Math.max(1,dots.length);
  for(let i=1;i<dots.length;i++){
   const [x,y,spd]=dots[i];
   const dotCol=hit>0?velTint(spd,hit):velTint(spd,0);
   const waveBoost=Math.max(0,1-Math.abs(i-march)*.45);
   const rad=(hit>0?3.6:Math.max(1.2,4.1-.12*i))+waveBoost*1.7;
   disc(x,y,rad+2.8,dotCol+'30');
   disc(x,y,rad,waveBoost>.55?'#ffffff':dotCol)
  }
 }
 function draw(){
  sky('#070c24',system()%2?'#241446':'#0f304d','#120f2b');
  acGlow(c,693,344,370,'#9954ec3c');acGlow(c,176,150,300,'#3676cb36');
  a.stars(-cam*.087,-t*4);
  for(let j=0;j<15;j++){
   const u=acMod(j*227-cam*.19,960),v=(j*169+93)%540,h=4+2*Math.sin(t*2+j);
   poly('#ecfcffb8',u-h,v,u-1,v-1,u,v-h*1.6,u+1,v-1,u+h,v,u+1,v+1,u,v+h*1.6,u-1,v+1)
  }
  planet(home,true);planet(next,false);
  if(well){
   const x=well.x-cam,y=well.y;
   acGlow(c,x,y,106,'#c57affaa');
   // Concentric gravity lensing rings on vortex anomaly
   c.save();
   for(let j=0;j<5;j++){
    const r=18+((t*38+20*j)%104),b=j*2-t*2.4;
    c.globalAlpha=clamp(1-r/122,.15,.85);
    arc(x,y,r,b,b+2.6,'#e3b5ff',2.2)
   }
   c.restore();
   disc(x,y,15,'#190a2b',15,'#f1cfff',3);a.star(x,y,9,'#ffffff')
  }
  if(!aboard)distress();
  else if(!flight){
   const x=beacon.x-cam,y=beacon.y;
   acGlow(c,x,y,80,'#ff72c480');
   disc(x,y,42,'#240c36',42,'#ff8ad557',5);
   arc(x,y,42,-tau/4,tau*(time/limit-.25),time<2?red:pink,5);
   for(let i=0;i<3;i++)arc(x,y,50,t*2+i*tau/3,t*2+i*tau/3+.54,'#ffd6f4',3)
  }
  // Luminous stardust ribbon + twinkling micro-star motes
  if(trail.length>2){
   c.save();c.lineCap='round';
   for(let i=1;i<trail.length;i++){
    const p0=trail[i-1],p1=trail[i],f=i/trail.length;
    c.strokeStyle=p1.col;c.globalAlpha=f*(flight?.62:.32);
    c.lineWidth=1+f*(flight?5.5:3);
    c.beginPath();c.moveTo(p0.x-cam,p0.y);c.lineTo(p1.x-cam,p1.y);c.stroke()
   }
   c.restore()
  }
  for(const s of stardust){
   const sx=s.x-cam,sy=s.y,al=clamp(s.life/s.max,0,1)*(.65+.35*Math.sin(t*14+s.twinkle));
   c.save();c.globalAlpha=al;
   disc(sx,sy,s.r*1.8,s.col+'44');
   const rr2=s.r*(.75+.4*Math.sin(t*11+s.twinkle));
   poly('#ffffff',sx-rr2*1.6,sy,sx-rr2*.4,sy-rr2*.4,sx,sy-rr2*1.6,sx+rr2*.4,sy-rr2*.4,sx+rr2*1.6,sy,sx+rr2*.4,sy+rr2*.4,sx,sy+rr2*1.6,sx-rr2*.4,sy+rr2*.4);
   c.restore()
  }
  // Smooth swirling orbital capture sparks
  for(const s of captureSparks){
   const sx=s.px+Math.cos(s.ang)*s.r-cam,sy=s.py+Math.sin(s.ang)*s.r;
   const al=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=al;
   const tx=sx-Math.sin(s.ang)*Math.sign(s.angV)*9,ty=sy+Math.cos(s.ang)*Math.sign(s.angV)*9;
   line(s.col,2.6,sx,sy,tx,ty);
   disc(sx,sy,2.6,'#ffffff');
   c.restore()
  }
  if(!flight)preview();
  const shipSpd=Math.hypot(ship.vx,ship.vy),shipTint=velTint(shipSpd,aboard?3:flight?1:0);
  at(ship.x-cam,ship.y,Math.atan2(ship.vy,ship.vx),1,()=>{
   if(shield)disc(0,0,24,'#60f5ee24',24,'#95fffbc4',2);
   acGlow(c,-12,0,24,shipTint+'66');
   const flameLen=(flight?29:22)+(shipSpd>720?7:0)+5*Math.sin(t*39);
   poly(shipTint,-7,-5.5,-flameLen,0,-7,5.5);
   poly('#ffffff',-7,-2.6,-flameLen*.58,0,-7,2.6);
   poly('#eef8ff',21,0,-10,12,-6,0,-10,-12);
   line(shipTint,1.6,21,0,-10,12,-6,0,-10,-12,21,0);
   poly('#15b3ff',8,0,-5,-4.5,-5,4.5);
   if(aboard){
    line('#ffafe6',2,-5,9,-15,18);
    disc(-18,20,10,'#462356',10,pink,2);
    pilot(-18,20,.32)
   }
  });
  a.badge(19,16,166,jumps+' TRANSFERS',mint);
  rr(c,292,16,376,39,14,'#070e22db','#ffffff25');
  txt(c,'ROUTE '+system(),347,37,17,'white');
  for(let j=0;j<5;j++){
   const u=411+27*j,col=worlds[route[j]][2];
   if(j===jumps%5)disc(u,36,11,null,11,'white',2);
   disc(u,36,7,j<jumps%5?mint:col);
   if(j<jumps%5)line('#083854',2,u-4,36,u-1,39,u+4,33)
  }
  txt(c,worlds[next.id][0].toUpperCase(),598,37,17,worlds[next.id][1]);
  a.badge(785,16,155,flight?'IN FLIGHT':time.toFixed(1)+'s',time<2?red:'white');
  const sh=shield?mint:'#8992b6';
  poly(sh,745,23,757,27,755,40,745,49,735,40,733,27);
  if(!shield)poly('#171935',745,26,754,29,752,39,745,45,738,39,736,29);
  rr(c,309,484,342,42,15,'#080d24ef',aboard?pink:'#ffffff33');
  if(aboard){
   txt(c,flight?'PILOT ABOARD':'TAP ON MINT OR GOLD',480,506,21,flight?pink:mint)
  }else{
   txt(c,rescues+' / 5',356,506,19,pink);
   for(let i=0;i<5;i++){
    const x=409+i*27;
    disc(x,505,10,i<rescues?pink:'#362343',10,pink,1.5);
    if(i<rescues)line('#481834',3,x-5,505,x-1,509,x+5,501)
   }
   txt(c,flight?'PILOTS':'PINK = SOS',582,506,17,pink)
  }
  if(chain)a.badge(737,485,200,'PERFECT  × '+chain,gold)
 }
 return {update,draw,key(k){if(k==='Space'||k==='ArrowUp')launch()},pointer(type){if(type==='down')launch()}}
}

// === solarSudoku ===
function solarSudoku(g){
 const a=logicKit(g,'#ffc958','#3c2748'),{c,ink,dim,accent,shuffle,range}=a;
 const ids=range(81),digits=shuffle(range(9).map(i=>i+1));
 const axis=()=>shuffle([0,1,2]).flatMap(i=>shuffle([0,1,2]).map(j=>3*i+j));
 const rows=axis(),cols=axis(),row=i=>Math.floor(i/9),col=i=>i%9,box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3);
 const solution=ids.map(i=>(digits[(3*rows[row(i)]+Math.floor(rows[row(i)]/3)+cols[col(i)])%9]));
 const fixed=solution.slice(),mark=Array(81).fill(0);
 const units=i=>[row(i),9+col(i),18+box(i)];
 const groups=range(27).map(u=>ids.filter(i=>units(i).includes(u)));
 const peers=ids.map(i=>ids.filter(j=>i!==j&&(row(i)===row(j)||col(i)===col(j)||box(i)===box(j))));
 // Two disjoint dominoes in each box. Their endpoints must always differ.
 const binary=g.mode===3,pairs=[],mate=ids.map(()=>-1),sum=ids.map(()=>0);
 if(binary)for(const zone of groups.slice(18)){
  const edges=zone.flatMap(i=>[i+1,i+9].filter(j=>zone.includes(j)).map(j=>[i,j]));
  let count=0;
  for(const [i,j] of shuffle(edges)){
   if(mate[i]>=0||mate[j]>=0)continue;
   mate[i]=j;mate[j]=i;sum[i]=sum[j]=solution[i]+solution[j];pairs.push([i,j]);
   if(++count===2)break
  }
 }
 function candidates(board){
  const used=new Uint16Array(27);
  for(const i of ids)if(board[i]){
   const b=1<<board[i];used[row(i)]|=b;used[9+col(i)]|=b;used[18+box(i)]|=b
  }
  const masks=board.map((v,i)=>v?0:1022&~(used[row(i)]|used[9+col(i)]|used[18+box(i)]));
  for(const [i,j] of pairs){
   const l=board[i]?1<<board[i]:masks[i],r=board[j]?1<<board[j]:masks[j];
   let left=0,right=0;
   for(let n=Math.max(1,sum[i]-9);n<=Math.min(9,sum[i]-1);n++){
    const m=sum[i]-n;
    if(n!==m&&(l&(1<<n))&&(r&(1<<m))){left|=1<<n;right|=1<<m}
   }
   if(!board[i])masks[i]=left;
   if(!board[j])masks[j]=right
  }
  return masks
 }
 // Either a single candidate or the only location for a digit in a unit.
 function deduce(possible,focus=-1){
  function single(i){
   const m=possible[i];
   if(m&&!(m&(m-1)))return {i,n:Math.log2(m),u:-1}
  }
  function hidden(u,target){
   let seen=0,twice=0;
   for(const i of groups[u]){twice|=seen&possible[i];seen|=possible[i]}
   const only=seen&~twice;
   if(only)for(const i of groups[u]){
    const m=possible[i]&only;
    if(m&&(target===undefined||target===i))return {i,n:Math.log2(m&-m),u}
   }
  }
  if(focus>=0){
   const at=single(focus);if(at)return at;
   for(const u of units(focus)){const h=hidden(u,focus);if(h)return h}
  }
  for(const i of ids){const at=single(i);if(at)return at}
  for(let u=0;u<27;u++){const h=hidden(u);if(h)return h}
 }
 // Only remove clues if every subsequent placement is forced.
 function logical(count){
  const board=fixed.slice();
  while(count--){
   const step=deduce(candidates(board));
   if(!step||step.n!==solution[step.i])return false;
   board[step.i]=step.n
  }
  return true
 }
 let blanks=0;
 // Prefer empty pairs, then thin the remaining givens with the same proof.
 const order=binary?[...shuffle(pairs).flat(),...shuffle(ids.filter(i=>mate[i]<0))]:shuffle(ids);
 for(const i of order){
  fixed[i]=0;
  if(!logical(blanks+1))fixed[i]=solution[i];
  else if(++blanks>=[32,42,49,57][g.mode])break
 }
 const cells=fixed.slice(),q=a.grid(9,9,44,282,66),history=[];
 const conflictPulse=new Float32Array(81),cellPop=new Float32Array(81),unitFlash=new Float32Array(81);
 let cursor=cells.indexOf(0),notes=false,auto=false,hints=0,clue=null,hoverCell=-1;
 let possible=candidates(cells),locked=0,mistakes=0;
 if(binary)cursor=pairs[0][0];
 const digitDone=n=>ids.every(i=>solution[i]!==n||cells[i]===n);
 function lock(n){
  clue=null;notes=false;locked=n;g.fx('click');g.note?.(58+n,.08,'triangle',.16)
 }
 function stamp(){
  if(!locked){if(cells[cursor])lock(cells[cursor]);return}
  if(cells[cursor]){lock(cells[cursor]);return}
  put(locked)
 }
 const shown=new Set();
 const mint='#76ebd5',rose='#ff708c',sky='#5db8ff';
 const hasConflict=i=>{
  const n=cells[i];if(!n)return false;
  const p=mate[i],other=p>=0?cells[p]:0;
  return peers[i].some(j=>cells[j]===n)||(other&&other+n!==sum[i])
 };
 function refresh(){
  possible=candidates(cells);clue=null;
  const left=cells.filter((v,i)=>v!==solution[i]).length;
  if(!left){
   if(!hints){
    g.medal(1);
    if(binary&&!mistakes)g.medal(2)
   }
   g.flash?.(accent,.22);g.ring?.(480,264,accent,240);
   g.chord?.([60,64,67,72,76],.5,'triangle',.3);
   const total=Math.max(100,blanks*50-hints*50-Math.floor(a.time));
   g.score(total);a.finish('Sun restored',a.clock()+' · '+hints+' hints')
  }else g.score(Math.max(0,(blanks-left-hints)*12))
 }
 function put(v,apply=false){
  if(fixed[cursor]){g.fx('hit');return}
  const pencil=notes&&v&&!apply;
  if(pencil&&cells[cursor]){g.fx('hit');return}
  if(!pencil&&cells[cursor]===v&&!mark[cursor])return;
  history.push({cursor,v:cells[cursor],marks:mark.slice()});
  if(history.length>250)history.shift();
  if(pencil){
   mark[cursor]^=1<<v;
   g.note?.(72+v,.05,'sine',.14)
  }else{
   cells[cursor]=v;mark[cursor]=0;
   if(v)cellPop[cursor]=1;
   if(v===solution[cursor])for(const i of peers[cursor])mark[i]&=~(1<<v)
  }
  const good=!pencil&&v===solution[cursor];
  if(!pencil&&v&&!good){
   mistakes++;
   conflictPulse[cursor]=.7;
   for(const j of peers[cursor])if(cells[j]===v)conflictPulse[j]=.7;
   if(mate[cursor]>=0&&cells[mate[cursor]]&&cells[mate[cursor]]+v!==sum[cursor])conflictPulse[mate[cursor]]=.7;
   g.shake(2.5);g.note?.(44,.14,'sawtooth',.2)
  }else if(good){
   g.note?.(58+v*2,.11,'triangle',.22)
  }
  if(good&&locked===v&&digitDone(v)){
   g.medal(0);
   for(const i of ids)if(solution[i]===v){g.burst(q.x(i),q.y(i),accent,4);unitFlash[i]=.6}
   g.chord?.([64,67,72],.28,'triangle',.26);
   locked=digits.find(n=>!digitDone(n))||0
  }
  g.fx(good?'score':pencil||!v?'click':'hit');
  if(good)for(const u of units(cursor)){
   if(groups[u].every(i=>cells[i]===solution[i])){
    for(const i of groups[u]){g.burst(q.x(i),q.y(i),mint,3);unitFlash[i]=.75}
    g.chord?.([60,64,67,72],.28,'triangle',.24)
   }
  }
  refresh()
 }
 function hint(){
  if(clue){put(clue.n,true);return}
  const wrong=i=>cells[i]&&cells[i]!==solution[i],bad=wrong(cursor)?cursor:ids.find(wrong);
  clue=bad===undefined?deduce(possible,cursor):{i:bad,n:0,u:-1};
  if(!clue)return;
  cursor=clue.i;notes=false;locked=0;
  if(!shown.has(cursor)){shown.add(cursor);hints++}
  g.fx('click')
 }
 function key(k){
  if(k==='KeyL'){lock(locked?0:cells[cursor]||digits.find(n=>!digitDone(n)));return}
  if(k==='Space'){stamp();return}
  if(locked&&a.number(k)>0){lock(a.number(k));return}
  if(k==='KeyH'){hint();return}
  if(k==='KeyZ'){
   clue=null;
   const prev=history.pop();if(!prev)return;
   cursor=prev.cursor;cells[cursor]=prev.v;
   for(const i of ids)mark[i]=prev.marks[i];
   refresh();g.fx('click');return
  }
  if(k==='KeyN'||k==='KeyA'){
   clue=null;
   if(k==='KeyN'){notes=!notes;auto=false;locked=0;g.note?.(notes?74:64,.07,'triangle',.18)}
   else{auto=!auto;notes=false}
   g.fx('click');return
  }
  if(k==='Delete'||k==='Backspace')put(0);
  else if(a.number(k)>=0)put(a.number(k));
  else if(k.startsWith('Arrow')){clue=null;cursor=q.move(cursor,k)}
 }
 function pointer(t,x,y){
  if(t==='move'){hoverCell=q.at(x,y);return}
  if(t!=='down')return;
  const i=q.at(x,y);
  if(i>=0){clue=null;cursor=i;if(locked)stamp();else g.fx('click');return}
  if(a.hit(x,y,219,471,522,64)){key('Digit'+(Math.floor((x-219)/58)+1));return}
  if(a.hit(x,y,220,4,520,54)){
   if(clue){if(x>=638)hint();else clue=null}
   else key(['KeyN','KeyA','Backspace','KeyZ','KeyH','KeyL'][Math.floor((x-220)*6/520)])
  }
 }
 function draw(){
  const left=cells.filter((v,i)=>solution[i]!==v).length;
  a.drawBase('OPEN',left,'of '+blanks+' cells','TIME',a.clock(),hints+' hints');
  if(!g.compact){
   for(const x of [119,841]){
    const amount=x===119?1-left/blanks:(a.time%60)/60;
    for(let j=0;j<48;j++){
     const r=j*Math.PI/24;
     const dx=Math.sin(r),dy=-Math.cos(r),len=j%4?111:115;
     a.line(x+106*dx,270+106*dy,x+len*dx,270+len*dy,j<amount*48?(x===119?accent:mint):'#ffffff32',3)
    }
   }
   // Mode & Pencil status card under left dial
   rr(c,39,374,160,64,14,'#0b1122e6',notes?accent:'#ffffff22',notes?2:1.2);
   txt(c,notes?'✎ PENCIL MODE':'NORMAL ENTRY',119,396,13.5,notes?accent:sky,'center',800);
   txt(c,notes?'Press N to exit':'Press N for Notes',119,420,13,dim)
  }
  // Crisp Top Toolbar with distinct Pencil Notes toggle
  if(clue){
   const {n,u}=clue,unit=['row','column','box'][Math.floor(u/9)];
   const line=!n?'This entry is incorrect':u<0&&mate[cursor]>=0?n+' + '+(sum[cursor]-n)+' = '+sum[cursor]+' is forced':u<0?'Only '+n+' fits this cell':n+' fits only here in '+unit+' '+(u%9+1);
   a.button(222,8,100,45,'Close');txt(c,line,480,31,20,n?mint:rose);
   a.button(638,8,100,45,n?'Apply':'Erase',true)
  }else ['✎ Notes','Auto','Erase','Undo','Hint',locked?'Lock '+locked:'Lock'].forEach((label,j)=>{
   const bx=222+j*520/6,on=j===0?notes:j===1?auto:j===5&&locked,dis=j===3&&!history.length;
   if(j===0&&notes){
    rr(c,bx,8,82,45,10,accent,'#fff4c2',2.2);
    txt(c,'✎ Notes',bx+41,25,15,'#101726','center',800);
    txt(c,'ON [N]',bx+41,42,10.5,'#3d2808','center',800)
   }else a.button(bx,8,82,45,label,on,dis,j===0?16:18)
  });
  q.frame();
  const v=clue?clue.n:locked||cells[cursor],counts=Array(10).fill(0),placed=Array(10).fill(0);
  for(const i of ids){
   const n=cells[i];
   if(n){placed[n]++;if(n===solution[i])counts[n]++}
  }
  const pulseWave=.5+.5*Math.sin(a.time*9);
  for(const i of ids){
   const x=q.x(i),y=q.y(i),n=cells[i],selected=i===cursor,hovered=i===hoverCell&&!selected;
   const partner=mate[i];
   const bad=hasConflict(i);
   const target=v&&(possible[i]&(1<<v));
   const isMatch=v>0&&n===v&&!selected;
   const isPeer=clue&&clue.u>=0?groups[clue.u].includes(i):peers[cursor].includes(i);
   // NYT Sudoku color hierarchy: selected -> conflict -> same-digit match -> soft-blue peer -> subtle box shade
   let bg=box(i)%2?'#11192c':'#17223a';
   if(isPeer)bg=clue?'#1b4657':'#213c63';
   if(target&&locked)bg='#1e4e5c';
   if(partner===cursor)bg='#145b68';
   if(isMatch)bg='#2d5c9e';
   if(hovered&&!isMatch&&!bad)bg=isPeer?'#284a78':'#1d2c4a';
   if(bad)bg=fixed[i]?'#542138':'#73233b';
   if(selected)bg=clue?(clue.n?mint:rose):notes?'#f4c04e':'#3bb3f8';
   const shakeX=conflictPulse[i]>0&&!reduced.matches?Math.sin(conflictPulse[i]*46)*3.2*(conflictPulse[i]/.7):0;
   rr(c,x-21.5+shakeX,y-21.5,43,43,4,bg);
   // Crisp conflict pulse glow & NYT red corner indicator dot
   if(bad||conflictPulse[i]>0){
    const al=bad?(.45+.45*pulseWave):conflictPulse[i]/.7;
    rr(c,x-20+shakeX,y-20,40,40,4,null,'rgba(255,95,126,'+al+')',2.4);
    if(bad)a.circle(x+14+shakeX,y+14,3.4,'#ff4d6d')
   }
   // Same-digit luminous sapphire rim across entire grid
   if(isMatch&&!bad)rr(c,x-20.5,y-20.5,41,41,4,null,'#7cc8ff',1.8);
   // Completed row/col/box sweep shimmer
   if(unitFlash[i]>0){
    c.save();c.globalAlpha=unitFlash[i]*.55;
    rr(c,x-21,y-21,42,42,4,mint);
    c.restore()
   }
   // Notes-mode corner brackets on selected cell
   if(selected&&notes&&!clue){
    const k=17;
    for(const sx of [-1,1])for(const sy of [-1,1]){
     a.line(x+sx*k,y+sy*k,x+sx*(k-6),y+sy*k,'#1c1406',2.2);
     a.line(x+sx*k,y+sy*k,x+sx*k,y+sy*(k-6),'#1c1406',2.2)
    }
   }
   if(n){
    const pop=cellPop[i]>0?1+.22*Math.sin(cellPop[i]*Math.PI):1;
    const fg=selected?'#0c1628':bad?'#ffb3c1':isMatch?'#ffffff':fixed[i]?ink:'#ffd970';
    c.save();c.translate(x+shakeX,y+1);c.scale(pop,pop);
    txt(c,n,0,0,25,fg,'center',fixed[i]||selected?800:700);
    c.restore()
   }else{
    const mask=auto||clue&&selected?possible[i]:mark[i];
    if(target&&!selected&&!mask&&locked){
     a.circle(x,y,11,'#79e8d7');
     txt(c,v,x,y+1,16,'#0d3440')
    }
    if(mask)for(let j=0;j<9;j++)if(mask&(1<<(j+1))){
     const step=partner<0?13:11,dx=partner<0?0:col(i)-col(partner),dy=partner<0?0:row(i)-row(partner);
     const focus=v===j+1,px=x+4*dx+step*(j%3-1),py=y+4*dy+step*(Math.floor(j/3)-1);
     if(focus)a.circle(px,py,6.8,selected?'#ffffff':sky);
     txt(c,j+1,px,py+.8,partner<0?11.5:9.5,selected||focus?'#0d182b':auto?'#9cc7ec':mint,'center',focus?800:700)
    }
    if(!possible[i])txt(c,'!',x,y,22,selected?'#401927':rose)
   }
  }
  // Crisp thin inner cell hairlines + bold bright 3x3 box dividers
  for(let j=1;j<9;j++){
   const bold=j%3===0,col=bold?'#c4d6f5':'#ffffff1c',w=bold?2.6:1;
   a.line(282+44*j,66,282+44*j,462,col,w);
   a.line(282,66+44*j,678,66+44*j,col,w)
  }
  for(const [i,j] of pairs){
   const x=(q.x(i)+q.x(j))/2,y=(q.y(i)+q.y(j))/2,h=j===i+1;
   const done=cells[i]&&cells[j],focus=i===cursor||j===cursor;
   const color=done&&cells[i]+cells[j]!==sum[i]?rose:focus?'#fff5b2':done?'#7299ad':mint;
   rr(c,q.x(i)-19,q.y(i)-19,h?82:38,h?38:82,7,null,color,focus?2.6:1.4);
   rr(c,x-10,y-9,20,18,5,color,'#111529',1);
   txt(c,sum[i],x,y+.5,14,'#101832')
  }
  // Show each surviving unordered sum decomposition next to the board.
  if(mate[cursor]>=0){
   const i=cursor,j=mate[i],s=sum[i],opts=[];
   const l=cells[i]?1<<cells[i]:possible[i],r=cells[j]?1<<cells[j]:possible[j];
   for(let n=1;n<s-n;n++){
    const m=s-n;
    if(m<=9&&((l&(1<<n))&&(r&(1<<m))||(l&(1<<m))&&(r&(1<<n))))opts.push(n+'+'+m)
   }
   rr(c,687,66,52,80+opts.length*34,9,'#112937',mint);
   txt(c,'SUM',713,85,14,mint);txt(c,s,713,114,27,ink);
   if(!opts.length)txt(c,'×',713,133,19,rose);
   opts.forEach((p,j)=>txt(c,p,713,153+j*34,19,mint))
  }
  // 1-9 Keypad with clean remaining-count badge on every digit
  for(let i=1;i<=9;i++){
   const x=221+(i-1)*58,done=counts[i]===9,rem=Math.max(0,9-placed[i]);
   const penciled=notes&&!!(mark[cursor]&(1<<i));
   const on=notes?penciled:i===v;
   const fill=done&&!on?'#101b2c':on?(notes?accent:sky):'#1c2944';
   const stroke=on?'#ffffffcc':notes?accent+'66':done?mint+'55':'#ffffff2a';
   rr(c,x,474,54,58,10,fill,stroke,on?2.2:1.3);
   txt(c,i,x+27,497,24,on?'#0c1628':done?mint+'88':ink,'center',800);
   // Clean remaining-count badge pill at bottom of each key
   const bFill=done?'#0e3b38':on?'#0e1b30aa':'#0d1527';
   rr(c,x+11,511,32,16,8,bFill,done?mint+'88':null,1);
   txt(c,done?'✓':String(rem),x+27,519.5,11.5,done?mint:on?'#ffffff':rem<=2?accent:'#a8c0e0','center',800)
  }
 }
 return a.run(draw,key,pointer,dt=>{
  for(let i=0;i<81;i++){
   if(conflictPulse[i]>0)conflictPulse[i]=Math.max(0,conflictPulse[i]-dt);
   if(cellPop[i]>0)cellPop[i]=Math.max(0,cellPop[i]-dt*4.8);
   if(unitFlash[i]>0)unitFlash[i]=Math.max(0,unitFlash[i]-dt*1.6)
  }
 },()=>hoverCell=-1)
}

// === pixelClues ===
function pixelClues(g){
 const a=logicKit(g,'#fa91dd','#47355f'),{c,ink,dim,accent,range}=a;
 const pics=[
  ['Love', [0,102,255,255,255,126,60,24]],
  ['Rocket',[24,60,60,102,126,255,90,24]],
  ['Bloom',[24,60,255,255,60,24,88,62]],
  ['Kitten',[66,102,126,255,219,255,126,60]],
  ['Anchor',[24,36,24,126,24,189,90,60]],
  ['Crown',[0,24,153,219,255,255,126,126]],
  ['Hut',[24,60,126,255,126,102,102,102]],
  ['Cactus',[24,24,152,155,219,126,24,24]],
  ['Bolt',[12,28,56,126,60,24,48,32]],
  ['Cup',[0,254,251,253,254,124,0,254]],
  ['Spade',[24,60,126,255,255,126,24,60]],
  ['Alien',[66,36,126,219,255,90,129,66]]
 ];

 const prints=[["Toadstool",["#f05c63","#ffab62","#fff1ca","#c68768"],"...2112.....211112...11331111..11331131.21111111121113311111.44444444....4334......4334.....433334.."],["Fir",["#4ad6a1","#209c86","#fec774","#b8694a"],"....33.......3113.......11.......1111.....111121.....2112.....111111...11112211.2222222222....44...."],["Fox",["#fb824a","#ffbb70","#fff0cf","#c05343"],"1........111......11.21111112.1111111111111111111131..11..13.31111113...333333.....3..3.......33...."],["Acorn",["#e09c50","#f9d490","#ab5947","#76c865"],".....3.44.....3344....333333...33333333.3333333333.11211111..11211111...111111.....1111.......11...."],["Night owl",["#926acf","#c59bfa","#ffd375","#fff0d0"],".1......1..11....11..11111111..44.11.44..44433444..12133121.11222222111121221211.11222211...33..33.."],["Emperor moth",["#8a66d8","#f378b2","#ffcb68","#f7eac8"],"..4....4..11.4..4.1112214412211232112321.12211221...111111...12211221..232..232.112....2111........1"],["Jellyfish",["#af7bf4","#dc99fc","#f5c9fa","#819afa"],"...2332.....233222...23322222..22222222.12222222211111111111.4.11.11...4..1..11...4.1..1......4.4..."],["Whale",["#5699eb","#89dbfc","#e1f7ff","#977ce9"],"..22.2........2.......1111.....111111..21111111.221.11111111111111111.33322111...333322......22....."],["Coral crab",["#f36a58","#ffb869","#f9c9a8","#c04f50"],".1......1.11.3..3.1111......11.11111111...112211...12111121.11111111111.144441.1..1....1...1......1."],["Sailboat",["#fed273","#ff8568","#fff4cf","#55c9e6"],"....22........2........32.1.....332.11...3332.111.33332.1111....2......222222222..1111111.44..444..4"],["Puffer",["#fbb442","#ffe294","#fff1bc","#ff8866"],"....4.......4.14.4....111111...11111111.4111.11111.111111144..222222....433334......4.........44...."],["Pearl shell",["#e886bb","#ffa58f","#fee7b0","#ffffff"],"...1221....11222211.112211221112122221211121..1211.11.44.11...124421...22333322...222222......11...."]];

 const duo=g.mode===3,tour=g.mode>0;
 const duets=[
  ['Ice pop',[
   '..1111..',
   '.111111.',
   '.111111.',
   '.222222.',
   '.222222.',
   '.222222.',
   '...11...',
   '...11...']],
  ['Tulip',[
   '11.11.11',
   '11.11.11',
   '11111111',
   '.111111.',
   '...22...',
   '.2.22.2.',
   '.222222.',
   '...22...']],
  ['Star cruiser',[
   '...11...',
   '..1111..',
   '..1221..',
   '..1221..',
   '.111111.',
   '22111122',
   '22.22.22',
   '...11...']],
  ['Umbrella',[
   '...22...',
   '.112211.',
   '11222211',
   '11222211',
   '1..22..1',
   '...2....',
   '.1.2....',
   '.112....']],
  ['Butterfly',[
   '11....11',
   '122..221',
   '.221122.',
   '.221122.',
   '..1111..',
   '.221122.',
   '.12..21.',
   '.1....1.']],
  ['Koi',[
   '....11..',
   '...1122.',
   '2.112221',
   '22122.21',
   '22122221',
   '2.11221.',
   '...11...',
   '...1....']]
 ];
 const deck=duo?duets:tour?prints.slice((g.mode-1)*6,g.mode*6):a.shuffle(pics).slice(0,1);
 const n=tour&&!duo?10:8,sz=n===10?38:48,side=n*sz,left=528-side/2,top=476-side;
 const ids=range(n*n),q=a.grid(n,n,sz,left,top);
 const sets=range(2*n).map(i=>range(n).map(j=>i<n?i*n+j:i-n+j*n));
 const pink='#ff8bd1',blue='#59d7ff',green='#63edbb',gold='#ffdb79';
 const color=v=>v===2?blue:duo?pink:accent;
 // Enumerate placements of the actual runs. Only equal neighbors need a separating blank.
 function clueFor(line){
  const runs=[];
  let prev=0;
  for(const v of line){
   if(v>0){
    if(v===prev)runs[runs.length-1].size++;
    else runs.push({v,size:1})
   }
   prev=v
  }
  const options=[],sample=Array(n).fill(-1);
  function place(k,from){
   if(k===runs.length){options.push(sample.slice());return}
   const {size,v}=runs[k];
   for(let i=from;i+size<=n;i++){
    sample.fill(v,i,i+size);
    place(k+1,i+size+(runs[k+1]?.v===v?1:0));
    sample.fill(-1,i,i+size)
   }
  }
  place(0,0);
  return {runs,options,needed:line.filter(v=>v>0).length}
 }
 // Detect individual completed prefix/suffix runs for pro Picross clue dimming
 function matchedRuns(set,runs){
  const doneRun=runs.map(()=>false);
  if(!runs.length)return doneRun;
  // Scan from start while cells are solidly resolved (filled or crossed)
  let k=0,r=0;
  while(r<runs.length&&k<n){
   while(k<n&&cells[set[k]]===-1)k++;
   if(k>=n||cells[set[k]]!==runs[r].v)break;
   let len=0;
   while(k<n&&cells[set[k]]===runs[r].v){len++;k++}
   const sepOk=k===n||cells[set[k]]===-1||(runs[r+1]&&runs[r+1].v!==runs[r].v&&cells[set[k]]===runs[r+1].v);
   if(len===runs[r].size&&sepOk){doneRun[r]=true;r++}else break
  }
  // Scan from end as well
  k=n-1;r=runs.length-1;
  while(r>=0&&!doneRun[r]&&k>=0){
   while(k>=0&&cells[set[k]]===-1)k--;
   if(k<0||cells[set[k]]!==runs[r].v)break;
   let len=0;
   while(k>=0&&cells[set[k]]===runs[r].v){len++;k--}
   const sepOk=k<0||cells[set[k]]===-1||(runs[r-1]&&runs[r-1].v!==runs[r].v&&cells[set[k]]===runs[r-1].v);
   if(len===runs[r].size&&sepOk){doneRun[r]=true;r--}else break
  }
  return doneRun
 }
 const cells=Array(n*n),tools=duo?['Pink','Blue','Cross','Undo','Check','Hint']:['Fill','Cross','Undo','Check','Hint'];
 const tw=522/tools.length;
 let page=0,bank=0,title,target,colors,clues,cursor,cross,inking,previous,history,checks,flash,ghost,revealed,start;
 let brush=1,states,sweep,used,glow=[],hoverCell=-1,revealT=0,doneAt=[],prevDone=[];
 function load(){
  const [name,palette,art]=deck[page];
  title=name;
  target=ids.map(i=>duo?+palette[i>>3][i%8]||-1:(tour?art[i]!=='.':!!(palette[i>>3]&(128>>(i%8))))?1:-1);
  colors=ids.map(i=>duo?color(target[i]):tour?palette[+art[i]-1]:['#f899ea','#ff99bf','#ffb790','#ffe490'][i>>4]);
  clues=sets.map(set=>clueFor(set.map(i=>target[i])));
  cells.fill(0);cursor=checks=flash=0;cross=revealed=used=false;brush=1;
  inking=null;previous=-1;history=[];ghost=[];glow=[];hoverCell=-1;revealT=0;
  doneAt=Array(2*n).fill(-9);prevDone=Array(2*n).fill(false);start=a.time;
  refresh(true)
 }
 const wrong=i=>cells[i]!==0&&cells[i]!==target[i];
 function refresh(initial=false){
  sweep=new Set();
  states=sets.map((set,j)=>{
   const valid=clues[j].options.filter(line=>set.every((i,k)=>!cells[i]||cells[i]===line[k]));
   const done=valid.length===1&&set.every((i,k)=>valid[0][k]<0||cells[i]>0);
   if(done)for(const i of set)if(!cells[i])sweep.add(i);
   if(!initial&&done&&!prevDone[j]&&clues[j].needed){
    doneAt[j]=a.time;
    g.note?.(72+(j%8),.14,'triangle',.2)
   }
   prevDone[j]=done;
   return {valid,done,runDone:done?clues[j].runs.map(()=>true):matchedRuns(set,clues[j].runs)}
  });
  g.score(bank+10*states.filter((s,j)=>clues[j].needed&&s.done).length)
 }
 load();
 function stroke(){
  if(history.length>=150)history.shift();
  history.push(cells.slice())
 }
 function tidy(){
  if(!sweep.size)return;
  inking=null;stroke();ghost=[];
  for(const i of sweep){cells[i]=-1;glow[i]=a.time}
  if(sweep.size>=5)g.medal(0);
  g.note?.(76,.16,'triangle',.24);
  g.fx('score');refresh()
 }
 function paint(i,value){
  if(i<0||cells[i]===value||revealed)return;
  if(cells[i])ghost=[];
  cells[i]=value;cursor=i;g.fx(value>0?'score':'click');
  if(value>0)g.note?.(64+((i%n)+Math.floor(i/n))%8,.065,'triangle',.16);
  else if(value===-1)g.note?.(50,.045,'triangle',.14);
  ghost[i]=0;glow[i]=a.time;
  if(target.every((v,k)=>v>0?cells[k]===v:cells[k]<=0)){
   if(!used)g.medal(1);
   if(duo&&page===2)g.medal(2);
   bank+=Math.max(250,(tour?2000:1500)-125*checks-Math.floor(a.time-start));
   revealed=true;revealT=0;inking=null;g.score(bank);g.fx('clear');
   g.flash?.(accent,.24);g.ring?.(480,260,accent,230);
   g.chord?.([60,64,67,72,76],.5,'triangle',.3);
   for(const x of [left,left+side])g.burst(x,290,accent,18)
  }else refresh()
 }
 function advance(){
  if(page+1<deck.length){page++;load();g.fx('click')}
  else a.finish(tour?'Collection complete!':title+' revealed!',a.clock()+' · '+(tour?'6 prints':checks+' assists'))
 }
 function assist(hint){
  if(flash>0)return;
  used=true;g.fx('click');
  if(ids.some(wrong)){checks++;flash=2;ghost=[];return}
  if(!hint){g.popup(480,144,'All marks correct',accent);flash=1;return}
  if(ghost.some(Boolean))return;
  let best=[];
  sets.forEach((set,j)=>{
   const {valid}=states[j],moves=[];
   set.forEach((i,k)=>{
    if(!cells[i]&&valid.length&&valid.every(v=>v[k]===valid[0][k]))moves.push([i,valid[0][k]])
   });
   if(moves.length>best.length)best=moves
  });
  if(!best.length){
   const i=ids.find(i=>!cells[i]&&target[i]>0);
   best.push([i,target[i]])
  }
  checks++;cursor=best[0][0];for(const [i,v] of best)ghost[i]=v
 }
 function key(k){
  if(revealed){if(k==='Enter'||k==='Space')advance();return}
  const moved=q.move(cursor,k);
  if(moved!==cursor){cursor=moved;hoverCell=-1}
  if(duo&&['Digit1','Digit2','Numpad1','Numpad2'].includes(k)){
   brush=Number(k.slice(-1));cross=false;g.fx('click')
  }
  if(k==='Space'||k==='Enter'||k==='KeyX'){
   const v=k==='KeyX'?-1:brush;
   stroke();paint(cursor,cells[cursor]===v?0:v)
  }
  if(k==='KeyC')tidy();
  if(k==='KeyH'||k==='KeyF')assist(k==='KeyF');
  if(k==='KeyZ'&&history.length){
   inking=null;ghost=[];glow=[];flash=0;
   const prev=history.pop();cells.splice(0,cells.length,...prev);refresh();g.fx('click')
  }
 }
 function pointer(t,x,y,b){
  if(t==='up'){inking=null;return}
  if(revealed){
   if(t==='down'&&a.hit(x,y,222,487,516,48))advance();
   return
  }
  const i=q.at(x,y);
  if(t==='move')hoverCell=i;
  if(t==='down'){
   inking=null;
   if(a.hit(x,y,216,40,109,47)){tidy();return}
   if(a.hit(x,y,222,487,516,48)){
    const tool=tools[Math.floor((x-222)/tw)];
    if(tool==='Cross'||tool==='Pink'||tool==='Blue'||tool==='Fill'){
     cross=tool==='Cross';if(!cross)brush=tool==='Blue'?2:1;g.fx('click')
    }else key({Undo:'KeyZ',Check:'KeyH',Hint:'KeyF'}[tool]);
    return
   }
   if(i<0)return;
   hoverCell=i;
   const mode=cross||b===2?-1:brush;
   inking=cells[i]===mode?0:mode;previous=i;stroke()
  }
  if(inking===null)return;
  if(i>=0&&previous>=0){
   const x0=previous%n,y0=Math.floor(previous/n),dx=i%n-x0,dy=Math.floor(i/n)-y0,d=Math.max(Math.abs(dx),Math.abs(dy));
   for(let j=1;j<d;j++)paint(Math.round(y0+dy*j/d)*n+Math.round(x0+dx*j/d),inking)
  }
  paint(i,inking);previous=i
 }
 function draw(){
  a.drawBase('FILLED',cells.filter(v=>v>0).length,'of '+target.filter(v=>v>0).length+' pixels','TIME',a.clock(),checks+' assists');
  if(revealed){
   // Celebratory colored pixel-art reveal showcase with glowing aura & cascading pixel bloom
   acGlow(c,480,260,260,accent+'52');
   acGlow(c,480,260,190,'#ffdb7938');
   if(!reduced.matches){
    c.save();c.translate(480,260);c.rotate(a.time*.28);
    for(let k=0;k<12;k++){
     c.rotate(Math.PI/6);
     c.fillStyle=k%2?'#fa91dd18':'#ffdb7916';
     c.beginPath();c.moveTo(0,0);c.lineTo(-18,-230);c.lineTo(18,-230);c.closePath();c.fill()
    }
    c.restore()
   }
   txt(c,title,480,50,34,'#fff4fd','center',800);
   const s=320/n;
   rr(c,300,80,360,360,24,'#120c26f0',accent+'99',2.6);
   rr(c,308,88,344,344,18,'#191233','#ffffff18',1.2);
   for(const i of ids)if(target[i]>0){
    const col=i%n,row=Math.floor(i/n);
    const delay=(col+row)*.042;
    const p=clamp((revealT-delay)/.28,0,1);
    if(p<=0)continue;
    const pop=p<1?(.55+.55*Math.sin(p*Math.PI*.72)):1;
    const cx=320+col*s+s/2,cy=100+row*s+s/2,w=s*pop;
    c.save();
    c.shadowColor=colors[i];c.shadowBlur=p<1?14:8;
    rr(c,cx-w/2+.6,cy-w/2+.6,w-1.2,w-1.2,4,colors[i]);
    c.shadowBlur=0;
    // Crisp top bevel specular highlight on each revealed art pixel
    rr(c,cx-w/2+3,cy-w/2+2.5,w-6,Math.max(3,w*.18),2,'#ffffff48');
    c.restore()
   }
   // Twinkling celebratory sparkles around the finished art card
   for(let k=0;k<10;k++){
    const ang=a.time*.7+k*Math.PI/5,rad=198+14*Math.sin(a.time*3+k);
    const sx=480+Math.cos(ang)*rad,sy=260+Math.sin(ang)*rad;
    const sr=4+2.5*Math.sin(a.time*6+k*2);
    c.fillStyle=k%2?gold:'#fff0fa';
    c.beginPath();c.moveTo(sx-sr,sy);c.lineTo(sx,sy-sr*1.4);c.lineTo(sx+sr,sy);c.lineTo(sx,sy+sr*1.4);c.closePath();c.fill()
   }
   txt(c,tour?(page+1)+' of 6 prints · Picture revealed!':'Picture revealed!',480,462,19,gold,'center',700);
   a.button(222,488,516,44,page+1<deck.length?'Next picture  ›':'Finish',true);
   return
  }
  const focus=hoverCell>=0?hoverCell:cursor;
  const fRow=Math.floor(focus/n),fCol=focus%n;
  txt(c,['CLASSIC','FOREST','OCEAN','DUET'][g.mode]+(tour?' '+(page+1)+'/6':''),271,23,16,accent);
  a.button(217,43,108,39,'Sweep'+(sweep.size?' '+sweep.size:''),!!sweep.size,!sweep.size,17);
  q.frame();
  // Crisp Picross hover crosshair highlight strips across row & column
  rr(c,left,top+fRow*sz,side,sz,4,accent+'1e');
  rr(c,left+fCol*sz,top,sz,side,4,accent+'1e');
  // Draw row & column clue strips with automatic dimming & checkmark on completion
  for(let j=0;j<2*n;j++){
   const row=j<n,selected=row?fRow===j:fCol===j-n;
   const {done,valid,runDone}=states[j],bad=!valid.length;
   const list=clues[j].runs.length?clues[j].runs:[{size:0,v:1}];
   const col=bad?'#ff726f':done?green:selected?accent:ink;
   const step=Math.min(duo?28:23,Math.floor((row?104:top-8)/list.length));
   const edge=row?left-10:top-10;
   const len=list.length*step;
   const rx=row?edge-len:q.x(j-n)-15,ry=row?q.y(j*n)-15:edge-len;
   const rw=row?len:30,rh=row?30:len;
   if(selected||done||bad){
    rr(c,rx,ry,rw,rh,7,done?'#113c34cc':col+'24',done?green+'88':col+'88',selected?1.8:1.2)
   }
   list.forEach(({size,v},k)=>{
    const offset=edge-(list.length-k-.5)*step,x=row?offset:q.x(j-n),y=row?q.y(j*n):offset;
    const isDimmed=done||(clues[j].runs.length&&runDone[k]);
    c.save();
    if(isDimmed)c.globalAlpha=done?.46:.52;
    if(duo){
     const w=Math.min(24,step-2);
     rr(c,x-w/2,y-w/2,w,w,v===1?5:w/2,color(v));
     txt(c,size,x,y+1,Math.min(19,w-1),'#121932')
    }else{
     txt(c,size,x,y+1,Math.min(20,step),isDimmed?green:col,'center',selected?800:700)
    }
    if(isDimmed&&!duo)a.line(x-5,y+5,x+5,y-5,green+'99',1.6);
    c.restore()
   });
   // Automatic crisp green checkmark badge on completed rows & columns
   if(done){
    const cx=row?rx-11:q.x(j-n),cy=row?q.y(j*n):ry-11;
    a.circle(cx,cy,7.5,'#113f36');
    c.beginPath();c.arc(cx,cy,7.5,0,Math.PI*2);c.strokeStyle=green;c.lineWidth=1.4;c.stroke();
    a.line(cx-3.5,cy+.2,cx-.8,cy+2.8,green,2);
    a.line(cx-.8,cy+2.8,cx+3.8,cy-2.8,green,2)
   }
  }
  // Draw board cells with smooth fill pop & smooth two-stroke X cross-out animation
  for(const i of ids){
   const x=q.x(i),y=q.y(i),v=cells[i],r=sz/2-1;
   const cRow=Math.floor(i/n),cCol=i%n;
   const inCross=cRow===fRow||cCol===fCol;
   const bg=(Math.floor(i/(n*n/2))+Math.floor(i%n/(n/2)))%2?'#2c2547':'#211d36';
   const error=flash>0&&wrong(i);
   const age=glow[i]!==undefined?a.time-glow[i]:9;
   rr(c,x-r,y-r,2*r,2*r,5,error?'#de3851':inCross&&v<=0?'#3c3059':bg);
   // Newly completed line sweep flash
   const lineFlash=Math.max(0,1-(a.time-doneAt[cRow])/.45,1-(a.time-doneAt[n+cCol])/.45);
   if(lineFlash>0){
    c.save();c.globalAlpha=lineFlash*.35;
    rr(c,x-r,y-r,2*r,2*r,5,green);
    c.restore()
   }
   if(v>0&&!error){
    const pop=age<.14&&!reduced.matches?(.68+.42*Math.sin((age/.14)*Math.PI*.75)):1;
    const pr=r*pop;
    rr(c,x-pr,y-pr,2*pr,2*pr,5,color(v));
    a.line(x-pr+5,y-pr+3.5,x+pr-5,y-pr+3.5,'#ffffff75',2.2);
    if(v===2)a.circle(x,y,7*pop,'#15224538')
   }
   if(ghost[i]>0){a.circle(x,y,10,gold);a.circle(x,y,7,color(ghost[i]))}
   if(v===-1||ghost[i]===-1){
    const col=ghost[i]?gold:error?ink:'#9cb0d4';
    const d=Math.min(9.5,r*.52);
    const p1=ghost[i]||reduced.matches?1:clamp(age/.075,0,1);
    const p2=ghost[i]||reduced.matches?1:clamp((age-.055)/.075,0,1);
    c.save();c.lineCap='round';
    if(p1>0)a.line(x-d,y-d,x-d+2*d*p1,y-d+2*d*p1,col,3);
    if(p2>0)a.line(x+d,y-d,x+d-2*d*p2,y-d+2*d*p2,col,3);
    c.restore()
   }
   if(age<.24)rr(c,x-r,y-r,2*r,2*r,5,null,v<0?green:ink,2);
   if(i===focus)a.ring(x,y,2*r,5)
  }
  // Crisp Picross major block midpoint divider (4x4 on 8x8, 5x5 on 10x10)
  const mid=n/2;
  a.line(left+mid*sz,top,left+mid*sz,top+side,'#ffffff66',2);
  a.line(left,top+mid*sz,left+side,top+mid*sz,'#ffffff66',2);
  // Crisp crosshair guide rails on grid border
  rr(c,left,top+fRow*sz,side,sz,3,null,accent+'88',1.6);
  rr(c,left+fCol*sz,top,sz,side,3,null,accent+'88',1.6);
  tools.forEach((t,j)=>{
   const x=222+tw*j;
   const on=t==='Cross'?cross:t==='Check'?flash>0:t==='Hint'?ghost.some(Boolean):t==='Undo'?false:!cross&&brush===(t==='Blue'?2:1);
   if(duo&&j<2){
    rr(c,x,488,tw-6,44,10,on?color(j+1):'#273148',color(j+1));
    txt(c,t,x+(tw-6)/2,511,18,on?'#091327':color(j+1))
   }else a.button(x,488,tw-6,44,t,on,t==='Undo'&&!history.length,18)
  })
 }
 return a.run(draw,key,pointer,dt=>{flash-=dt;if(revealed)revealT+=dt},()=>{inking=null;hoverCell=-1})
}

// === cargoShift ===
function cargoShift(g){
 const a=logicKit(g,'#52edce','#143b4d'),{c,ink,dim,accent,range}=a;
 const ice=g.mode===1,relay=g.mode===2,violet='#de93ff',gold='#ffd966';
 let plate,gate,chosen=-1,options=[],signal=0;
 const powered=()=>relay&&boxes.includes(plate);
 // Minimum walking and pushing steps, including the final push.
 const par=relay?[8,12,15,21,23,25,31,41]:ice?[2,6,8,10,11,16,21,25,30,32]:[2,21,19,30,17,31,32,33];
 const rooms=relay?[
  ['########','#   #  #','# . #  #','# * #  #','# $ $|.#','# @ #  #','#   #  #','########'],
  ['########','#      #','#  $   #','#. *@$ #','#####|##','#    . #','#      #','########'],
  ['########','# #    #','# #  * #','#.| $  #','# # @$ #','# #  . #','# ##   #','########'],
  ['########','#      #','# .    #','##|#####','#     .#','# $$*  #','#    #@#','########'],
  ['########','#   #  #','# * #  #','#. $|  #','# @ #  #','# $ # .#','#   #  #','########'],
  ['########','#@    ##','#  $*$.#','#####|##','#      #','#      #','#  .   #','########'],
  ['########','#. #  @#','#  #$* #','#  |   #','#  #   #','#  # $.#','#  ##  #','########'],
  ['########','#     .#','#      #','##|#####','# .*$  #','## #$  #','#   @  #','########']
 ]:ice?[
  ['########','#      #','#      #','# @ $ .#','#      #','#   #  #','#      #','########'],
  ['########','#   .  #','#      #','#      #','# $  # #','#@     #','#      #','########'],
  ['########','#    . #','#     ##','#   $  #','#@     #','#      #','#      #','########'],
  ['########','# .  . #','#      #','#    $ #','#  $   #','#   #  #','# @    #','########'],
  ['########','#   .  #','#      #','#   $  #','# $  # #','#@     #','#   .  #','########'],
  ['########','#  . . #','#      #','#  $$  #','#      #','#@ $   #','#  .   #','########'],
  ['########','# .  . #','#   #  #','#   $  #','# $    #','#   $  #','# @#  .#','########'],
  ['########','#.    .#','#  $   #','#  ##  #','# $  $ #','#   $  #','#. @  .#','########'],
  ['########','# .  . #','#   #  #','#    $ #','# $    #','# # $  #','# @   .#','########'],
  ['########','#..  . #','#  #   #','#    $ #','# $    #','#  $$  #','# @#  .#','########']
 ]:[
  ['########','#      #','#   .  #','#   $  #','#  @   #','#  ##  #','#      #','########'],
  ['########','# .  . #','#      #','# $ ## #','#   $  #','# @    #','#   #  #','########'],
  ['########','#      #','# #$#  #','#    . #','# . $  #','#   #@ #','# #    #','########'],
  ['########','# .#.  #','#  #   #','# $ $  #','#  ##  #','#  $ @ #','#  .   #','########'],
  ['########','#  .   #','#  ##$ #','# .    #','# ## $ #','#  $  .#','# @    #','########'],
  ['########','#.#  . #','#  $   #','# $ #  #','# #$ # #','#  @   #','#   .  #','########'],
  ['########','# ..   #','#  $$  #','# #  # #','#  $$  #','#   .. #','# @    #','########'],
  ['########','#..# ..#','#      #','#   #  #','# $$ $ #','#   $  #','# @ #  #','########']
 ];
 const q=a.grid(8,8,51,276,56),ids=range(64),dirs=[-8,1,8,-1],keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],wasd=['KeyW','KeyD','KeyS','KeyA'];
 let level=0,total=0,carry=0,hero,boxes,goals,walls,moves,pushes=0,history,path,progress=0,drag=null,transition=0,prevHero,prevBox,delay=0;
 let safe,blocked,flash,perfect=0,duration=.13,faceDir=2,pushing=false;
 const dust=[];
 function puff(x,y,col,count=4){
  if(reduced.matches)return;
  for(let k=0;k<count&&dust.length<40;k++){
   dust.push({x:x+rand(-8,8),y:y+rand(-8,8),vx:rand(-26,26),vy:rand(-26,26),r:rand(2.5,5.5),col,life:.32,max:.32})
  }
 }
 function load(){
  const room=rooms[level].join('');
  plate=room.indexOf('*');gate=room.indexOf('|');chosen=-1;options=[];signal=0;
  hero=room.indexOf('@');boxes=ids.filter(i=>room[i]==='$');goals=ids.filter(i=>room[i]==='.');walls=ids.filter(i=>room[i]==='#');
  moves=0;pushes=0;history=[];path=[];progress=0;prevHero=hero;prevBox=null;drag=null;delay=0;faceDir=2;pushing=false;
  dust.length=0;
  // Reverse pushes from every pad, assuming other crates can be moved out of the way.
  // A slide is also a sequence of ordinary pushes, so this works for both boards.
  safe=new Set(goals);
  for(const i of safe)for(const d of dirs){
   if(!walls.includes(i+d)&&!walls.includes(i+d*2))safe.add(i+d)
  }
  blocked=flash=null;
  total=carry;g.score(total)
 }
 load();
 const solid=i=>walls.includes(i)||(relay&&i===gate&&!powered());
 const occupied=i=>solid(i)||boxes.includes(i);
 function landing(i,d){
  let to=i+d;
  // The safety interlock keeps a crate in the gate from being crushed.
  if(occupied(to)||relay&&i===plate&&(to===gate||boxes.includes(gate)))return -1;
  if(ice)while(!goals.includes(to)&&!occupied(to+d))to+=d;
  return to
 }
 function bump(i){blocked={i,t:.22};g.fx('hit');g.note?.(42,.08,'triangle',.16);path=[]}
 function walk(dir){
  if(transition)return;
  const di=dirs.indexOf(dir);if(di>=0)faceDir=di;
  const n=hero+dir;
  chosen=-1;options=[];
  if(solid(n))return bump(n);
  const b=boxes.indexOf(n),to=b>=0?landing(n,dir):n;
  if(to<0)return bump(n);
  blocked=null;
  const slideDist=b>=0?Math.max(1,(to-n)/dir):1;
  duration=.125+.048*(slideDist-1);
  history.push({hero,boxes:boxes.slice(),moves,pushes,faceDir});
  prevHero=hero;prevBox=null;hero=n;moves++;pushing=b>=0;progress=1;
  if(b>=0){
   pushes++;
   prevBox={i:b,from:n};boxes[b]=to;
   puff(q.x(n),q.y(n),ice?'#b4f0ff':'#e8b878',5);
   if(relay&&(n===plate||to===plate)){
    signal=.5;g.burst(q.x(gate),q.y(gate),violet,10);
    g.ring?.(q.x(gate),q.y(gate),violet,58);g.note?.(68,.15,'triangle',.22)
   }
   if(relay&&n===gate&&to!==gate)g.medal(1);
   if(moves===2&&goals.includes(to))g.medal(0);
   if(goals.includes(to)){
    g.fx('score');flash={i:to,t:.48};
    g.ring?.(q.x(to),q.y(to),gold,62);
    g.chord?.([64,68,71],.22,'triangle',.24);
    g.burst(q.x(to),q.y(to),gold,14);g.burst(q.x(to),q.y(to),accent,10)
   }else if(!safe.has(to)){
    g.fx('hit');g.shake(2);g.note?.(43,.16,'sawtooth',.2)
   }else{
    g.fx('hit');g.note?.(50,.06,'triangle',.16)
   }
  }else{
   g.fx('click');g.note?.(58,.04,'sine',.1)
  }
  updateScore()
 }
 function updateScore(){
  const docked=goals.filter(i=>boxes.includes(i)).length;
  total=carry+docked*100;g.score(total);
  if(docked===goals.length){
   const best=moves===par[level];
   if(best)perfect++;
   if(relay&&level===2&&perfect===3)g.medal(2);
   carry=total+Math.max(60,400-moves*3)+(best?150:0);g.score(carry);
   transition=.85;path=[];g.fx('clear');
   g.flash?.(best?gold:accent,.2);g.ring?.(480,260,best?gold:accent,210);
   g.chord?.(best?[60,64,67,72,76]:[60,64,67,72],.4,'triangle',.28);
   g.popup(480,241,best?'Perfect route! +150':'Room clear!',best?gold:accent)
  }
 }
 function key(k){
  if(transition)return;
  path=[];delay=0;chosen=-1;options=[];
  if(k==='KeyZ'&&history.length){
   const v=history.pop();hero=v.hero;boxes=v.boxes;moves=v.moves;pushes=v.pushes;faceDir=v.faceDir??faceDir;
   progress=0;prevBox=null;pushing=false;
   blocked=flash=null;updateScore();g.fx('click');g.note?.(54,.06,'triangle',.14);return
  }
  if(k==='KeyX'||k==='KeyR'){load();g.fx('click');g.note?.(48,.09,'triangle',.16);return}
  let n=keys.indexOf(k);
  if(n<0)n=wasd.indexOf(k);
  if(n>=0)walk(dirs[n])
 }
 // Search only the walk to the pushing position. The push stays the player's choice.
 function stepsTo(i){
  if(occupied(i))return null;
  const seen=new Set([hero]),queue=[[hero,[]]];
  while(queue.length){
   const [pos,steps]=queue.shift();
   if(pos===i)return steps;
   for(const d of dirs){
    const n=pos+d;
    if(!seen.has(n)&&!occupied(n)){seen.add(n);queue.push([n,steps.concat(d)])}
   }
  }
 }
 function route(i){
  const option=options.find(o=>o.to===i);
  options=[];chosen=-1;
  if(option){path=option.steps;g.fx('click');return}
  if(i<0)return;
  if(boxes.includes(i)){
   if(dirs.includes(i-hero)){walk(i-hero);return}
   for(const d of dirs){
    const to=landing(i,d),steps=stepsTo(i-d);
    if(to>=0&&steps)options.push({to,steps:steps.concat(d),d})
   }
   if(!options.length)return bump(i);
   chosen=i;g.fx('click');return
  }
  const steps=stepsTo(i);
  if(steps)path=steps;else bump(i)
 }
 function pointer(t,x,y){
  if(transition)return;
  if(t==='down'){
   path=[];delay=0;
   if(a.hit(x,y,276,478,408,52))key(x<480?'KeyZ':'KeyX');
   else drag={x,y}
  }
  if(t==='up'&&drag){
   const dx=x-drag.x,dy=y-drag.y;drag=null;
   if(Math.max(Math.abs(dx),Math.abs(dy))>30)walk(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):8*Math.sign(dy));
   else route(q.at(x,y))
  }
 }
 function drawCrate(x,y,i,done){
  const trapped=!safe.has(i),onPlate=i===plate;
  // Soft floor drop shadow
  rr(c,x-21,y-18,42,43,6,'#050a1466');
  if(done){
   // Radiant emerald-gold illumination when locked onto goal pad
   acGlow(c,x,y,38,'#3df0c355');
   acGlow(c,x,y,26,'#ffd96638');
   rr(c,x-22,y-22,44,46,6,'#095849');
   const emGrad=c.createLinearGradient(x,y-22,x,y+18);
   emGrad.addColorStop(0,'#6fffe0');emGrad.addColorStop(.5,'#25cfab');emGrad.addColorStop(1,'#0d876f');
   rr(c,x-22,y-22,44,40,6,emGrad,gold,2.3);
   // Illuminated inner wood-grain panel in emerald + warm gold slats
   rr(c,x-15,y-16,30,28,4,'#0d7765',gold+'bb',1.3);
   for(const dy of [-8,0,8])a.line(x-13,y-2+dy,x+13,y-2+dy,'#6fffe044',1.4);
   // Corner gold rivets
   for(const sx of [-1,1])for(const sy of [-1,1])a.circle(x+sx*17,y-2+sy*14,2.1,'#fff4be');
   // Gleaming emerald-gold lock checkmark
   c.save();c.lineCap='round';c.lineJoin='round';
   a.line(x-8,y-2,x-2,y+5,'#fff9d6',4);a.line(x-2,y+5,x+10,y-8,'#fff9d6',4);
   c.restore();
   return
  }
  // Warehouse wood-grain crate artwork
  rr(c,x-22,y-22,44,46,6,'#612e11');
  const wood=c.createLinearGradient(x,y-22,x,y+18);
  wood.addColorStop(0,'#e89c47');wood.addColorStop(.55,'#c9742a');wood.addColorStop(1,'#964b19');
  rr(c,x-22,y-22,44,40,6,wood,'#ffd898',1.6);
  // Inner recessed wooden planks & grain seams
  rr(c,x-16,y-16,32,28,3,'#ad5c22','#6b3211',1.2);
  for(const dy of [-9,-2,5])a.line(x-15,y+dy,x+15,y+dy,'#6b321199',1.3);
  a.line(x-14,y-13,x+14,y-13,'#ffdfaa44',1.5);
  // Diagonal timber X-brace slats
  c.save();c.lineCap='round';
  a.line(x-13,y-13,x+13,y+9,'#e8a04c',4.5);
  a.line(x-13,y+9,x+13,y-13,'#f2b462',4.5);
  a.line(x-13,y-13,x+13,y+9,'#ffd99a66',1.4);
  a.line(x-13,y+9,x+13,y-13,'#ffd99a66',1.4);
  c.restore();
  // Metallic brass corner rivets
  for(const sx of [-1,1])for(const sy of [-1,1])a.circle(x+sx*17.5,y-2+sy*14.5,2,'#ffe4a3');
  if(trapped){
   rr(c,x-21,y-21,42,41,5,'#82243acc','#ff6982',2.8);
   for(const t of [-1,1])a.line(x-10,y-1+t*10,x+10,y-1-t*10,'#ff8297',4.5)
  }else if(onPlate){
   rr(c,x-17,y-18,34,33,5,'#4c2b6ce6',violet,2.2);
   for(const d of [-1,1]){a.line(x,y-14,x+11*d,y-2,violet,3.6);a.line(x,y+10,x+11*d,y-2,violet,3.6)}
  }
 }
 function draw(){
  const count=boxes.filter(i=>goals.includes(i)).length;
  const danger=boxes.some(i=>!safe.has(i)),red='#ff7286';
  a.drawBase('DELIVERED',count+' / '+goals.length,'crates','PERFECT',perfect,a.clock());
  if(!g.compact){
   // Side panel live Par & Push tracker card
   rr(c,39,372,160,72,14,'#0b1122e6',moves<=par[level]?gold+'66':'#ffffff22',1.3);
   txt(c,'MOVES  /  PAR',119,393,12.5,dim);
   txt(c,moves+'  /  '+par[level],119,416,20,moves<=par[level]?gold:accent,'center',800);
   txt(c,pushes+(pushes===1?' push':' pushes'),119,435,12.5,dim)
  }
  // Top sleek Room + Live Move/Push vs Par HUD bar
  rr(c,272,8,128,34,10,'#0b1326e6',ice?'#7bd8ff55':relay?violet+'66':'#ffffff26',1.3);
  txt(c,(relay?'RELAY ':ice?'ICE ':'ROOM ')+(level+1)+' / '+rooms.length,336,26,15.5,ice?'#91deff':relay?violet:ink,'center',800);
  const statCol=danger?red:moves<=par[level]?gold:accent;
  rr(c,410,8,278,34,10,danger?'#3b1220ee':'#0b1326e6',statCol+'88',1.4);
  txt(c,danger?'Trapped · Press Undo':moves+' moves · '+pushes+' pushes · Par '+par[level],549,26,14.5,statCol,'center',800);
  q.frame();
  for(const i of ids){
   const x=q.x(i),y=q.y(i);
   if(walls.includes(i)){
    rr(c,x-24,y-24,48,49,6,'#152130');
    rr(c,x-24,y-24,48,42,6,'#33495e','#4b6680',1.4);
    a.line(x-20,y-21,x+20,y-21,'#6d8aa655',2);
    for(const j of [-1,1])a.circle(x+16*j,y-3+12*j,2,'#7794a9')
   }else{
    rr(c,x-25,y-25,50,50,4,ice?'#163f60':'#122233');
    // Subtle warehouse tile seam or ice sheen
    if(ice){
     a.line(x-22,y-10,x-10,y-22,'#72d6ff58',3);
     a.line(x-21,y,x,y-21,'#72d6ff40',2);
     a.line(x+9,y+21,x+21,y+9,'#72d6ff30',3)
    }else{
     rr(c,x-23,y-23,46,46,3,null,'#ffffff0a',1);
     if(walls.includes(i-8))rr(c,x-25,y-25,50,6,0,'#060c1455')
    }
    if(relay&&i===plate){
     rr(c,x-23,y-23,46,46,9,'#402a60',violet,2);
     for(const r of [10,16+2*Math.sin(a.time*4)])for(const d of [-1,1]){
      a.line(x,y-r,x+r*d,y,violet,3);a.line(x,y+r,x+r*d,y,violet,3)
     }
    }
    if(relay&&i===gate){
     const open=powered(),col=open?accent:violet;
     rr(c,x-24,y-24,48,48,6,open?'#124846':'#392350',col,2);
     c.save();c.translate(x,y);
     if(walls.includes(i-1))c.rotate(Math.PI/2);
     for(const d of [-1,1]){
      rr(c,-22,d*20-3,44,6,2,col);
      for(const k of [-12,0,12])a.line(k,d*18,k,d*(open?16:1),col,5)
     }
     if(!open){
      rr(c,-11,-11,22,22,4,'#392350');
      for(const d of [-1,1]){a.line(0,-8,d*8,0,violet,3);a.line(0,8,d*8,0,violet,3)}
     }
     c.restore();
     if(signal>0)a.ring(x,y,48+18*(.5-signal))
    }
    if(goals.includes(i)){
     const pulse=1+.1*Math.sin(a.time*4.5);
     acGlow(c,x,y,24,'#44f5cf2c');
     a.circle(x,y,19,'#0a4f4a');
     c.beginPath();c.arc(x,y,17,0,Math.PI*2);c.strokeStyle=gold+'88';c.lineWidth=1.5;c.stroke();
     a.circle(x,y,12*pulse,accent);a.circle(x,y,6.5,'#0c4545');
     a.circle(x,y,2.8,gold)
    }
   }
  }
  if(relay||chosen!==-1){
   const msg=chosen!==-1?'Tap a push arrow':boxes.includes(gate)?'Push clear of gate':powered()?'Gate open':'Crate on ◆ opens gate';
   rr(c,354,64,252,34,8,'#121b31e8',powered()?accent:violet,1.4);
   txt(c,msg,480,82,17,chosen!==-1?ink:powered()?accent:violet)
  }
  for(const {to,d} of options){
   const x=q.x(to),y=q.y(to),col=safe.has(to)?'#8beaff':red;
   a.circle(x,y,19,col);a.circle(x,y,16,'#132338');
   c.save();c.translate(x,y);c.rotate(dirs.indexOf(d)*Math.PI/2);
   for(const v of [-1,1])a.line(0,-8,8*v,0,col,4);
   a.line(0,-8,0,9,col,4);c.restore()
  }
  // Preview the exact destination of each available push.
  if(chosen===-1&&!transition&&!path.length&&progress<.4)for(const d of dirs){
   const start=hero+d;
   if(!boxes.includes(start))continue;
   const to=landing(start,d);
   if(to<0)continue;
   const x=q.x(to),y=q.y(to),dx=(x-q.x(start))/51,dy=(y-q.y(start))/51;
   const color=!safe.has(to)?red:goals.includes(to)?gold:'#8de3ff';
   for(let i=start+d;i!==to;i+=d)a.circle(q.x(i),q.y(i),3,color);
   if(!safe.has(to)){
    for(const t of [-1,1])a.line(x-7,y+t*7,x+7,y-t*7,color,3)
   }else{
    const vx=dx?Math.sign(dx):0,vy=dy?Math.sign(dy):0;
    for(const t of [-1,1])a.line(x+vx*6,y+vy*6,x-vx*3+vy*8*t,y-vy*3+vx*8*t,color,4)
   }
  }
  let pos=hero;
  for(const dir of path){pos+=dir;a.circle(q.x(pos),q.y(pos),4,'#a3dfe8')}
  // Dust/frost particles from sliding crates
  for(const p of dust){
   c.save();c.globalAlpha=clamp(p.life/p.max,0,1)*.65;
   a.circle(p.x,p.y,p.r,p.col);c.restore()
  }
  // Silky cubic ease-out interpolation for crates & character walk
  const ease=reduced.matches?0:progress*progress*progress;
  const mix=(f,i,j)=>f(i)+(f(j)-f(i))*ease;
  boxes.forEach((i,j)=>{
   const old=prevBox?.i===j?prevBox.from:i;
   const x=mix(q.x,i,old),y=mix(q.y,i,old),done=goals.includes(i);
   if(ice&&old!==i&&progress>0){
    for(const k of [-1,1])a.line(q.x(old)+k*9,q.y(old)+k*9,x+k*9,y+k*9,'#b0ecff89',3)
   }
   if(i===chosen||i===plate)a.ring(x,y,48);
   drawCrate(x,y,i,done)
  });
  // Smooth character-walk animation with facing direction & push lean
  const stepHop=progress>0&&!reduced.matches?-Math.sin(progress*Math.PI)*3.5:Math.sin(a.time*4)*1.1;
  const hx=mix(q.x,hero,prevHero),hy=mix(q.y,hero,prevHero)+stepHop;
  const fx=[0,1,0,-1][faceDir],fy=[-1,0,1,0][faceDir];
  a.circle(hx,hy+15-stepHop*.6,14,'#04081266');
  rr(c,hx-17,hy-17,34,37,12,'#bcd4ec');
  rr(c,hx-20,hy-17,40,29,11,ink,'#7aa0c4',1.2);
  // Directional visor & glowing eyes
  rr(c,hx-15+fx*2.5,hy-12+fy*2,30,18,7,'#14243b');
  for(const s of [-1,1])a.circle(hx+6*s+fx*4,hy-3+fy*3,3,pushing?gold:accent);
  // Push-arm indicator when actively pushing a crate
  if(pushing&&progress>0){
   a.circle(hx+fx*21-fy*7,hy+fy*21+fx*7,4,gold);
   a.circle(hx+fx*21+fy*7,hy+fy*21-fx*7,4,gold)
  }
  for(const pulse of [blocked,flash])if(pulse){
   const r=pulse===flash?32-pulse.t*18:23;
   rr(c,q.x(pulse.i)-r,q.y(pulse.i)-r,2*r,2*r,9,null,pulse===flash?gold:red,3)
  }
  // Crisp Undo & Reset buttons
  a.button(276,479,197,48,'↶  Undo  [Z]',danger,!history.length,18);
  a.button(487,479,197,48,'↻  Reset  [X]',false,false,18)
 }
 function update(dt){
  signal=Math.max(0,signal-dt);
  progress=Math.max(0,progress-dt/duration);
  if(progress===0)pushing=false;
  for(let i=dust.length-1;i>=0;i--){
   const p=dust[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.r*=1+dt*1.2;
   if((p.life-=dt)<=0)dust.splice(i,1)
  }
  if(blocked&&(blocked.t-=dt)<=0)blocked=null;
  if(flash&&(flash.t-=dt)<=0)flash=null;
  if(transition){
   if((transition-=dt)<=0){
    transition=0;
    if(level===rooms.length-1)a.finish('All freight delivered',rooms.length+' rooms cleared · '+perfect+' perfect');
    else {level++;load()}
   }
   return
  }
  if(path.length&&(delay-=dt)<=0){walk(path.shift());delay=.125}
 }
 return a.run(draw,key,pointer,update,()=>drag=null)
}

// === circuitBloom ===
function circuitBloom(g){
 const a=logicKit(g,'#44f9cf','#0d3e46'),{c,ink,dim,accent}=a;
 const twin=g.mode===3,n=twin?6:g.mode+5,N=n*n,S=Math.floor(440/n),q=a.grid(n,n,S);
 const ids=a.range(N),source=Math.floor(n/2)*(n+1),dirs=[-n,1,n,-1];
 const next=(i,d)=>i+dirs[d];
 const inside=(i,d)=>d===0?i>=n:d===1?i%n<n-1:d===2?i<N-n:i%n>0;
 // Each relay links two distant branches of one spanning tree.
 // Reserve a wire at both ends so every flower remains a playable tile.
 const goal=ids.map(()=>0),parent=ids.slice(),edges=[],port=ids.map(()=>-1);
 const flowers=[],petals=['#ff95c4','#bc9bff','#ffb373'],bud=ids.map(()=>-1);
 const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]));
 function wire([i,d]){
  const j=next(i,d);
  if(root(i)===root(j))return;
  parent[root(j)]=root(i);
  goal[i]|=1<<d;goal[j]|=1<<((d+2)%4)
 }
 for(const i of ids)for(let d=0;d<4;d++)if(inside(i,d))edges.push([i,d]);
 const available=([i,d])=>i!==source&&!goal[i]&&!goal[next(i,d)];
 const distance=(i,j)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n));
 for(let p=0;p<n-4;p++){
  const free=a.shuffle(edges.filter(available));
  const first=free.find(([u])=>free.some(([i])=>distance(i,u)>=n-1));
  if(!first)break;
  const u=first[0],second=free.find(([i])=>distance(i,u)>=n-1);
  const v=second[0];
  wire(first);wire(second);parent[root(v)]=root(u);
  flowers.push(u);port[u]=v;port[v]=u;bud[u]=bud[v]=p
 }
 for(const edge of a.shuffle(edges))wire(edge);
 const rot=(v,n)=>((v<<n)|(v>>(4-n)))&15;

 // Only link tiles with four distinct orientations. A single rotation
 // and its inverse are then enough to scramble or restore both partners.
 const mate=ids.map(()=>-1),pair=ids.map(()=>-1),hues=['#f49bff','#ffb079','#91adff','#bef97a'];
 if(twin){
  const pool=a.shuffle(ids.filter(i=>i!==source&&port[i]<0&&rot(goal[i],2)!==goal[i]));
  for(let p=0;p<hues.length&&pool.length>=2;p++){
   const i=pool.pop(),j=pool.pop();
   mate[i]=j;mate[j]=i;pair[i]=pair[j]=p
  }
 }
 // Silky 90ms cubic-out rotation interpolation state per tile
 const ROT_DUR=.09;
 const cells=goal.slice(),spinFrom=new Float32Array(N),spinT=new Float32Array(N),lit=ids.map(()=>-1),history=[];
 const curSpin=i=>spinT[i]>0&&!reduced.matches?spinFrom[i]*Math.pow(spinT[i]/ROT_DUR,3):0;
 function shift(i,r){
  cells[i]=rot(cells[i],(4+r)%4);
  if(mate[i]>=0)cells[mate[i]]=rot(cells[mate[i]],(4-r)%4)
 }
 for(const i of ids)if(mate[i]<0||mate[i]>i)shift(i,twin&&mate[i]>=0?1+Math.floor(gameRoll()*3):Math.floor(gameRoll()*4));
 if(cells.every((v,i)=>v===goal[i]))shift(cells.findIndex(v=>v!==15),1);
 // Count a geared pair only once, choosing the shorter direction.
 const cost=i=>cells[i]===goal[i]||mate[i]>i?0:
  rot(cells[i],1)===goal[i]||rot(cells[i],3)===goal[i]?1:2;
 const par=ids.reduce((v,i)=>v+cost(i),0);
 const bloom=ids.map(()=>-2),sparkles=[];
 let cursor=source,hints=0,active=new Set(),won=0,wonTime=0,turns=0,breaks=0,hoverTile=-1,maxDepth=1;
 const depth=ids.map(()=>0),linked=(i,d)=>inside(i,d)&&(cells[next(i,d)]&(1<<((d+2)%4)));
 function flow(first=false,manual=false){
  const old=active;active=new Set([source]);depth[source]=0;breaks=0;maxDepth=1;
  for(const i of active){
   const other=port[i];
   if(other>=0&&!active.has(other)){
    active.add(other);depth[other]=depth[i]+1;maxDepth=Math.max(maxDepth,depth[other])
   }
   for(let d=0;d<4;d++){
    if(!(cells[i]&(1<<d)))continue;
    if(!linked(i,d)){breaks++;continue}
    const j=next(i,d);
    if(!active.has(j)){depth[j]=depth[i]+1;maxDepth=Math.max(maxDepth,depth[j]);active.add(j)}
   }
  }
  if(first)return;
  for(const u of flowers)if(active.has(u)&&!old.has(u)){
   const v=port[u],color=petals[bud[u]];
   bloom[u]=bloom[v]=a.time;
   for(const i of [u,v]){g.burst(q.x(i),q.y(i),color,12);g.ring?.(q.x(i),q.y(i),color,64)}
   g.chord?.([67,71,74],.24,'triangle',.24);
   if(manual)g.medal(0)
  }
  const gain=active.size-old.size;
  g.fx(gain>0?'score':'click');
  if(gain>0)g.note?.(60+Math.min(18,Math.floor(active.size*18/N)),.09,'triangle',.2);
  else g.note?.(52,.05,'triangle',.14);
  for(const i of active)if(!old.has(i)){
   lit[i]=a.time;g.burst(q.x(i),q.y(i),accent,5)
  }
  g.score(Math.max(0,(active.size-1)*10-hints*12));
  if(active.size===N){
   g.score(Math.max(N*10,N*55-turns*6-hints*50));
   if(!hints){
    g.medal(1);
    if(twin&&turns<=par)g.medal(2)
   }
   won=1.05;wonTime=0;
   g.flash?.('#a6ffea',.28);
   g.ring?.(q.x(source),q.y(source),accent,270);
   g.ring?.(q.x(source),q.y(source),'#ffd45c',180);
   g.chord?.([60,64,67,71,76],.55,'triangle',.3);
   for(const i of ids){
    const ang=rand(0,Math.PI*2),spd=rand(32,115);
    sparkles.push({x:q.x(i),y:q.y(i),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:rand(4,8.5),col:i%2?'#fff6b8':accent,life:1.05,max:1.05,delay:depth[i]*.04})
   }
  }
 }
 flow(true);
 function turn(i,r,undo=false,hint=false){
  cursor=i;
  if(cells[i]===15)return;
  if(!undo)history.push([i,r]);
  turns+=undo?-1:1;shift(i,r);
  spinFrom[i]=curSpin(i)-r*Math.PI/2;spinT[i]=ROT_DUR;
  if(mate[i]>=0){spinFrom[mate[i]]=curSpin(mate[i])+r*Math.PI/2;spinT[mate[i]]=ROT_DUR}
  flow(false,!undo&&!hint)
 }
 function key(k){
  if(won)return;
  cursor=q.move(cursor,k);
  if(k==='Space'||k==='Enter')turn(cursor,1);
  if(k==='KeyQ')turn(cursor,-1);
  if(k==='KeyZ'&&history.length){const [i,r]=history.pop();turn(i,-r,true)}
  if(k==='KeyH'){
   const wrong=i=>cells[i]!==goal[i];
   const i=wrong(cursor)?cursor:ids.find(j=>active.has(j)&&wrong(j))??ids.find(wrong);
   if(i===undefined)return;
   let r=1;while(rot(cells[i],r)!==goal[i])r++;
   hints++;turn(i,r===3?-1:r,false,true)
  }
 }
 function point(t,x,y,b){
  if(t==='move'){hoverTile=q.at(x,y);return}
  if(t!=='down'||won)return;
  if(y>=494){if(x>=262&&x<698)key(x<407?'KeyZ':x<553?'KeyH':'KeyQ');return}
  const i=q.at(x,y);if(i>=0)turn(i,b===2?-1:1)
 }
 function blossom(i,x,y,on,t){
  const color=petals[bud[i]],age=t-bloom[i];
  const pulse=on?Math.max(0,1-age*1.7):0;
  c.save();c.translate(x,y);
  const r=S*(.19+(on?.05:0)+.04*pulse);
  if(on)acGlow(c,0,0,r*1.8,color+'55');
  a.circle(0,0,r+2,'#071728');
  c.save();c.rotate((on?.16:0)+pulse*.6);
  for(let k=0;k<6;k++){
   c.rotate(Math.PI/3);
   c.beginPath();c.ellipse(0,-r*.69,r*.3,r*.4,0,0,Math.PI*2);
   c.fillStyle=on?color:'#332847';c.fill();
   c.strokeStyle=on?'#ffeffc':color;c.lineWidth=1.6;c.stroke()
  }
  c.restore();
  const size=Math.max(9,S*.127);
  a.circle(0,0,size,on?'#fffbee':'#0f172a');
  txt(c,1+bud[i],0,.8,size*1.5,on?'#251427':color);
  c.restore()
 }
 function arcs(t){
  for(const u of flowers){
   const v=port[u],age=t-bloom[u],on=active.has(u);
   const focus=cursor===u||cursor===v;
   if(!focus&&(!on||age>.72))continue;
   const x=q.x(u),y=q.y(u),x2=q.x(v),y2=q.y(v),col=petals[bud[u]];
   const mx=clamp((x+x2)/2-(y2-y)*.21,283,677),my=clamp((y+y2)/2+(x2-x)*.21,71,469);
   c.save();c.globalAlpha=focus?.9:1-age/.72;
   c.setLineDash([4,7]);c.lineDashOffset=-t*26;
   c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,x2,y2);c.stroke();
   if(on&&age<.72){
    const p=depth[u]<depth[v]?age/.72:1-age/.72,b=1-p;
    const px=b*b*x+2*b*p*mx+p*p*x2,py=b*b*y+2*b*p*my+p*p*y2;
    a.circle(px,py,7,col);a.circle(px,py,4,ink)
   }
   c.restore()
  }
 }
 function draw(){
  a.drawBase('POWERED',active.size+' / '+N,breaks+' open ends','TURNS',turns,hints+' hints');
  const t=a.time;
  txt(c,active.size+' / '+N+' powered',266,23,20,accent,'left');
  const awake=flowers.filter(i=>active.has(i)).length;
  const parText=turns+' turns  ·  Par '+par;
  txt(c,won?'Full bloom!':parText,694,23,18,turns<=par?'#ffdc8a':dim,'right');
  if(!g.compact){
   txt(c,'FLOWER LINKS',119,398,15,ink);
   for(const u of flowers)blossom(u,119+(bud[u]-(flowers.length-1)/2)*50,435,active.has(u),t);
   txt(c,awake+' of '+flowers.length+' awake',119,474,16,dim);
   txt(c,'PAR  '+par,841,398,19,'#ffdc8a');
   txt(c,twin?'Paired letters':'Use Reverse',841,429,17,ink);
   txt(c,twin?'spin opposite':'to save turns',841,451,17,dim)
  }
  rr(c,264,38,432,5,2.5,'#203344');
  rr(c,264,38,432*active.size/N,5,2.5,won?'#ffd86b':accent);
  q.frame();
  for(const i of ids){
   const x=q.x(i),y=q.y(i),on=active.has(i),age=t-lit[i],gold=i===source;
   const col=on?accent:'#6689ab',tag=hues[pair[i]],focus=cursor===i||mate[cursor]===i||port[cursor]===i;
   const hovered=hoverTile===i&&!focus;
   const surgePulse=on?(.5+.5*Math.sin(t*6.5-depth[i]*.85)):0;
   rr(c,x-S/2+1.5,y-S/2+1.5,S-3,S-3,10,gold?'#3b2d18':on?'#0c3b3d':hovered?'#182d47':'#122136',gold?'#f2b94e':on?'#24837d':hovered?'#3e638c':'#22374f',focus?1.8:1.2);
   if(focus)a.ring(x,y,S-4,10);
   c.save();c.translate(x,y);c.rotate(curSpin(i));
   if(on&&age<.36){
    c.beginPath();c.arc(0,0,S*(.2+age*.88),0,Math.PI*2);
    c.strokeStyle='#9cffe5';c.globalAlpha=1-age/.36;c.lineWidth=2.4;c.stroke();c.globalAlpha=1
   }
   for(let d=0;d<4;d++){
    if(cells[i]&(1<<d)){
     const open=!linked(i,d),end=-S/2+(open?6.5:0);
     // Machined pipe casing + metallic barrel highlight
     a.line(0,0,0,end,'#05131f',S*.27);
     a.line(0,0,0,end,on?'#0e7a72':'#34516b',S*.195);
     a.line(-S*.045,-S*.04,-S*.045,end,'#ffffff26',Math.max(1.2,S*.024));
     // Live pulsing luminous energy conduit core
     const coreW=S*(on?(.092+.022*surgePulse):.072);
     a.line(0,0,0,end,on?accent:'#587a99',coreW);
     if(on){
      a.line(0,0,0,end,'rgba(225,255,248,'+(.3+.45*surgePulse)+')',S*.038);
      // Flowing energy surges streaming outward from the Power Core
      const incoming=!open&&depth[next(i,d)]<depth[i];
      for(let k=0;k<2;k++){
       const raw=((t*1.85-depth[i]*.26+k*.5)%1+1)%1;
       const p=incoming?1-raw:raw;
       const py=end*p,py2=end*clamp(p+(incoming?.18:-.18),0,1);
       a.line(0,py,0,py2,'#b8fff0cc',S*.06);
       a.circle(0,py,S*.042,'#ffffff')
      }
     }
     // Subtle metallic socket coupling collar at connected tile edge
     if(!open){
      rr(c,-S*.16,-S/2,S*.32,S*.09,2,on?'#4f8b92':'#466480',on?'#94ffe8':'#7fa0be',1);
      a.line(-S*.12,-S/2+S*.045,S*.12,-S/2+S*.045,on?'#54ffd9':'#192b3d',1.5)
     }else{
      rr(c,-S*.13,end-2.5,S*.26,5.5,2.5,on?'#ff995d':'#7f9eb8',on?'#ffdcb8':'#b0c8de',1)
     }
    }
    c.rotate(Math.PI/2)
   }
   c.restore();
   // Center hub: Dynamo Power Core, Flower Relay, or Machined Metallic Socket Joint
   if(gold){
    const r=S*.255;
    acGlow(c,x,y,r*2.4,'#ffd45c66');
    c.save();c.translate(x,y);c.rotate(t*.8);
    c.strokeStyle='#ffe28a99';c.lineWidth=2;c.setLineDash([5,5]);
    c.beginPath();c.arc(0,0,r+4,0,Math.PI*2);c.stroke();
    c.restore();
    a.circle(x,y,r+2,'#5e3e12');a.circle(x,y,r,'#ffd257');
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(.18,-.8);c.lineTo(-.46,.12);c.lineTo(-.06,.12);c.lineTo(-.18,.8);c.lineTo(.5,-.14);c.lineTo(.09,-.14);c.closePath();c.fillStyle='#472b16';c.fill();c.restore()
   }else if(port[i]>=0){
    blossom(i,x,y,on,t)
   }else{
    // Subtle metallic socket manifold joint with glowing energy window
    a.circle(x,y,S*.21,'#05131f');
    a.circle(x,y,S*.175,on?'#43878c':'#4b6b88');
    c.beginPath();c.arc(x,y,S*.175,0,Math.PI*2);c.strokeStyle=on?'#8cffe688':'#88abc766';c.lineWidth=1.2;c.stroke();
    a.circle(x,y,S*.12,'#081b2c');
    if(on){
     a.circle(x,y,S*(.078+.016*surgePulse),accent);
     a.circle(x,y,S*.038,'#ffffff')
    }else a.circle(x,y,S*.045,'#2b445d')
   }
   if(tag){
    const u=x-S*.31,v=y-S*.31;
    a.circle(u,v,12,focus?ink:'#071523');a.circle(u,v,10,tag);txt(c,'ABCD'[pair[i]],u,v+1,15,'#101527')
   }
  }
  arcs(t);
  // Celebratory sparkle bursts on circuit completion
  for(const sp of sparkles){
   if(wonTime<sp.delay)continue;
   const al=clamp(sp.life/sp.max,0,1);
   c.save();c.globalAlpha=al;c.translate(sp.x,sp.y);c.rotate(wonTime*5);
   const r=sp.r*al;
   c.fillStyle=sp.col;
   c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.28,-r*.28);c.lineTo(0,-r*1.3);c.lineTo(r*.28,-r*.28);c.lineTo(r,0);c.lineTo(r*.28,r*.28);c.lineTo(0,r*1.3);c.lineTo(-r*.28,r*.28);c.closePath();c.fill();
   c.restore()
  }
  a.button(264,498,138,38,'Undo',false,!history.length);
  a.button(411,498,138,38,'Align one');
  a.button(558,498,138,38,'Reverse')
 }
 return a.run(draw,key,point,dt=>{
  for(const i of ids)if(spinT[i]>0)spinT[i]=Math.max(0,spinT[i]-dt);
  if(won>0){
   wonTime+=dt;
   for(const sp of sparkles){
    if(wonTime<sp.delay)continue;
    sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.vx*=.94;sp.vy*=.94;sp.life-=dt
   }
   if((won-=dt)<=0)a.finish(turns<=par&&!hints?'Perfect bloom':'Full bloom',turns+' turns · Par '+par+' · '+hints+' hints')
  }
 },()=>hoverTile=-1)
}

// === echoPairs ===
function echoPairs(g){
 const a=logicKit(g,'#c1a4ff','#342468'),{c,ink,dim,accent}=a;
 const swap=g.mode===3,cols=swap?4:4+g.mode,N=4*cols,S=Math.min(110,Math.floor(492/cols)),q=a.grid(cols,4,S);
 const colors=['#ffd464','#fe8aaa','#67e7ee','#97fb95','#bdabff','#ffa66b','#f577eb','#64afff','#ff736a','#55ecd0','#dac6a3','#e3ec78'];
 const symbols=a.shuffle(a.range(12)).slice(0,N/2),deal=a.shuffle(a.range(N));
 const cards=deal.map(k=>symbols[k%(N/2)]),vertical=deal.map(k=>k>=N/2);
 const done=Array(N).fill(false),angle=Array(N).fill(0),matchPop=new Float32Array(N);
 let first=-1,second=-1,wait=0,found=0,attempts=0,combo=0,cursor=0,score=0,hoverCard=-1;
 const seen=Array(N).fill(false),gold='#ffe18d',mint='#83ffe0';
 const back=c.createLinearGradient(-25,-46,27,46);
 back.addColorStop(0,'#9a6ef0');back.addColorStop(.5,'#6740cb');back.addColorStop(1,'#341f7c');
 let scanReady=true,aim=false,preview=-1,glide=0,peak=0;
 const sea='#8af8ff',lilac='#f4ccff',axis=i=>vertical[i]?sea:lilac;
 const tide=c.createLinearGradient(-30,-46,30,46);
 tide.addColorStop(0,'#2990bd');tide.addColorStop(.45,'#166490');tide.addColorStop(1,'#092d57');
 const flash=Array(N).fill(false),embers=[];
 let echo=0,origin=-1,cross=false,blocked=-1,bump=0;
 function reveal(i){
  origin=i;cross=combo%3===0;
  let count=0;
  for(let k=0;k<N;k++){
   const col=k%cols===i%cols,row=Math.floor(k/cols)===Math.floor(i/cols);
   flash[k]=!done[k]&&(cross?col||row:vertical[i]?col:row);
   if(flash[k]){count++;seen[k]=true}
  }
  if(count>=3)g.medal(0);
  if(combo===3)g.medal(1);
  echo=count?1.45:0
 }
 function scan(){
  if(!scanReady||wait>0||glide>0)return;
  echo=0;aim=!aim;g.fx('click');g.note?.(aim?70:62,.08,'triangle',.16)
 }
 function choose(i){
  if(i<0||wait>0||glide>0)return;
  if(aim){
   const row=Math.floor(i/cols)*cols;
   if(!done.slice(row,row+cols).some((solved,k)=>!solved&&row+k!==first))return;
   preview=row;aim=scanReady=false;wait=1.85;cursor=i;g.fx('click');
   g.chord?.([64,69,74],.24,'sine',.22);
   for(let k=row;k<row+cols;k++)seen[k]=true;
   return
  }
  if(done[i]||i===first)return;
  // A hint can be cut short by taking a turn.
  if(first!==-1&&vertical[i]===vertical[first]){
   blocked=i;bump=.45;g.fx('click');g.note?.(44,.08,'triangle',.16);return
  }
  echo=0;bump=0;
  seen[i]=true;
  cursor=i;g.fx('click');
  g.note?.(first===-1?60:64,.065,'triangle',.18);
  if(first===-1)first=i;
  else{second=i;attempts++;wait=cards[first]===cards[second]?.34:swap?.56:.8}
 }
 function update(dt){
  echo=Math.max(0,echo-dt);bump=Math.max(0,bump-dt);
  for(let i=0;i<N;i++){
   const up=(echo>0&&flash[i])||done[i]||i===first||i===second||(preview>=0&&i>=preview&&i<preview+cols);
   angle[i]=clamp(angle[i]+(up?1:-1)*dt*4.8,0,1);
   if(matchPop[i]>0)matchPop[i]=Math.max(0,matchPop[i]-dt*3.2)
  }
  // Animate golden streak flame embers
  if(combo>=2&&!reduced.matches&&gameRoll()<dt*16&&embers.length<28){
   embers.push({x:356+rand(-7,7),y:509+rand(-4,3),vx:rand(-12,12),vy:rand(-44,-20),r:rand(1.4,3.1),life:.55,max:.55})
  }
  for(let i=embers.length-1;i>=0;i--){
   const e=embers[i];e.x+=e.vx*dt;e.y+=e.vy*dt;
   if((e.life-=dt)<=0)embers.splice(i,1)
  }
  if(glide>0&&(glide-=dt)<=0){
   [cards[first],cards[second]]=[cards[second],cards[first]];
   [vertical[first],vertical[second]]=[vertical[second],vertical[first]];
   first=second=-1
  }
  if(wait>0&&(wait-=dt)<=0){
   if(preview>=0){preview=-1;return}
   if(cards[first]===cards[second]){
    combo++;peak=Math.max(combo,peak);found++;done[first]=done[second]=true;
    matchPop[first]=matchPop[second]=1;
    reveal(second);
    if(swap&&found===N/2&&attempts<=14)g.medal(2);
    const value=80+20*combo;score+=value;g.score(score);g.fx('score');
    // Crisp ascending harmonic match chime scaled by consecutive streak
    const scale=[64,67,69,71,74,76,79,81];
    const root=scale[Math.min(combo-1,scale.length-1)];
    g.note?.(root,.16,'triangle',.28);
    g.chord?.([root,root+4,root+7],.28,'sine',.24);
    if(cross){
     g.note?.(root+12,.26,'sine',.22);
     g.flash?.('#ffe499',.15)
    }
    for(const i of [first,second]){
     g.burst(q.x(i),q.y(i),colors[cards[i]],12);
     g.ring?.(q.x(i),q.y(i),cross?gold:colors[cards[i]],76)
    }
    g.popup(q.x(second),q.y(second)-16,cross?'CROSS ×'+combo+'!':combo>1?'STREAK ×'+combo+'  +'+value:'+'+value,cross||combo>1?gold:ink);
    if(found===N/2){
     g.flash?.(accent,.24);g.chord?.([60,64,67,72,76],.5,'triangle',.3);
     g.score(score+Math.max(0,500-Math.floor(a.time)*4-attempts*4));
     a.finish('All pairs found',attempts+' turns · '+a.clock())
    }
   }else{
    combo=0;g.fx('hit');g.note?.(48,.12,'sine',.17);
    if(swap){glide=.48;return}
   }
   first=second=-1
  }
 }
 function key(k){
  if(k==='KeyH'){scan();return}
  cursor=q.move(cursor,k);
  if(k==='Enter'||k==='Space')choose(cursor)
 }
 function icon(id){
  const col=colors[id];
  c.fillStyle=col;
  if(id===0)a.circle(0,0,21,col);
  else if(id===1){c.rotate(Math.PI*.25);rr(c,-17,-17,34,34,4,col)}
  else if(id===2){rr(c,-22,-7,44,14,3,col);rr(c,-7,-22,14,44,3,col)}
  else if(id===3){a.circle(0,0,22,col);a.circle(9,-7,17,'#262241')}
  else if(id===4){a.circle(0,0,21,col);a.circle(0,0,12,'#262241')}
  else if(id===5){rr(c,-21,-17,42,12,4,col);rr(c,-21,5,42,12,4,col)}
  else if(id===7){
   c.beginPath();c.moveTo(0,22);c.bezierCurveTo(-49,-10,-12,-34,0,-15);
   c.bezierCurveTo(12,-34,49,-10,0,22);c.fill()
  }else if(id===8){
   c.beginPath();for(const [x,y] of [[0,-24],[17,-24],[4,-5],[19,-5],[-11,25],[-4,5],[-18,5]])c.lineTo(x,y);
   c.closePath();c.fill()
  }else if(id===11){
   c.beginPath();for(const [x,y] of [[-19,-20],[19,-20],[-19,20],[19,20]])c.lineTo(x,y);
   c.closePath();c.fill()
  }else{
   const n=id===6?3:id===9?10:16;
   c.beginPath();
   for(let i=0;i<n;i++){
    const r=n>=10&&i%2?10:24,t=2*Math.PI*i/n;
    c.lineTo(Math.sin(t)*r,-Math.cos(t)*r)
   }
   c.closePath();c.fill()
  }
 }
 function arrows(i,small){
  c.save();
  if(small){c.translate(-30,-30);c.scale(.39,.39)}
  if(vertical[i])c.rotate(Math.PI*.5);
  const col=seen[i]&&!small?gold:axis(i);
  c.lineJoin=c.lineCap='round';
  a.line(-23,0,23,0,col,small?6:4);
  for(const d of [-1,1]){
   a.line(14*d,-10,24*d,0,col,small?6:4);
   a.line(14*d,10,24*d,0,col,small?6:4);
   if(!small){
    a.line(-17,19*d,17,19*d,col+'55',2);
    a.line(-9,25*d,9,25*d,col+'44',2)
   }
  }
  if(!small){
   a.circle(0,0,10,'#1a1649');c.rotate(Math.PI*.25);
   rr(c,-6,-6,12,12,2,seen[i]?gold:'#312154',col,2.4)
  }
  c.restore()
 }
 function card(i){
  const id=cards[i],raw=angle[i],eased=raw*raw*(3-2*raw),face=eased>.5,active=i===first||i===second;
  let x=q.x(i),y=q.y(i);
  if(active&&glide>0&&!reduced.matches){
   const target=i===first?second:first,dx=q.x(target)-x,dy=q.y(target)-y;
   const t=1-glide/.48,f=(1-Math.cos(Math.PI*t))/2;
   const bend=Math.sin(t*Math.PI)*S*.41/Math.hypot(dx,dy);
   x+=f*dx-bend*dy;y+=f*dy+bend*dx
  }
  const lit=echo>0&&flash[i],illegal=first>=0&&second<0&&!aim&&preview<0&&i!==first&&vertical[i]===vertical[first];
  const hovered=hoverCard===i&&!done[i]&&!face&&!illegal&&wait<=0&&glide<=0;
  if(bump>0&&i===blocked&&!reduced.matches)x+=5*Math.sin(bump*42);
  // 3D horizontal scale flip + mid-flip perspective lift + match elastic bounce
  const lift=reduced.matches?0:Math.sin(eased*Math.PI);
  const pop=matchPop[i]>0&&!reduced.matches?1+.14*Math.sin(matchPop[i]*Math.PI):1;
  const hoverLift=hovered&&!reduced.matches?-3:0;
  const flipScaleX=Math.max(.03,Math.abs(Math.cos(eased*Math.PI)));
  const flipScaleY=1+lift*.045;
  c.save();c.translate(x,y-lift*8+hoverLift);
  // Soft lifted shadow on board beneath flipping card
  if(lift>.02||hovered){
   c.save();c.globalAlpha=.35;
   rr(c,-S*.44*flipScaleX,-S*.42+lift*10+(hovered?5:2),S*.88*flipScaleX,S*.88,14,'#040212');
   c.restore()
  }
  c.scale(S/100*flipScaleX*pop,S/100*flipScaleY*pop);
  if(done[i])c.globalAlpha=.58;
  else if(illegal)c.globalAlpha=.4;
  rr(c,-46,-43,92,93,14,'#0d0824');
  rr(c,-46,-46,92,92,14,face?'#252142':vertical[i]?tide:back,lit?gold:hovered?'#ffffff':face?colors[id]:axis(i),lit?4:hovered?2.6:2);
  if(face){
   if(done[i]){
    a.line(24,-30,29,-25,mint,3);a.line(29,-25,38,-35,mint,3)
   }else if(active)rr(c,-41,-41,82,82,10,null,glide>0?gold:ink,2);
   if(!done[i])arrows(i,true);
   if(lit)rr(c,-31,34,62*echo/1.45,4,2,gold);
   icon(id)
  }else{
   rr(c,-39,-39,78,78,10,'#2014543b',axis(i)+'58',1.5);
   for(const d of [-1,1]){
    a.circle(30*d,30*d,2.2,axis(i));
    a.circle(30*d,-30*d,2.2,axis(i))
   }
   // Subtle diagonal metallic shimmer wave gliding across card backs
   if(!reduced.matches){
    const phase=((a.time*.58-(i%cols)*.16-Math.floor(i/cols)*.12)%3.1+3.1)%3.1;
    if(phase<1.15){
     const sx=-85+phase*155;
     c.save();
     c.beginPath();c.roundRect(-45,-45,90,90,13);c.clip();
     const shGrad=c.createLinearGradient(sx-18,-45,sx+18,45);
     shGrad.addColorStop(0,'rgba(255,255,255,0)');
     shGrad.addColorStop(.5,'rgba(255,255,255,0.19)');
     shGrad.addColorStop(1,'rgba(255,255,255,0)');
     c.fillStyle=shGrad;c.fillRect(-46,-46,92,92);
     c.restore()
    }
   }
   arrows(i,false)
  }
  // Crisp specular glint as card edge passes 90-degree flip plane
  if(lift>.45){
   c.save();c.globalAlpha=(lift-.45)*.7;
   rr(c,-45,-45,90,90,13,'#ffffff');
   c.restore()
  }
  c.restore()
 }
 function drawStreakFlame(bx,by){
  const hot=combo>=2,t=a.time;
  if(hot)acGlow(c,bx+46,by,56,'#ffaa3348');
  rr(c,bx,by-18,104,36,12,combo?'#2a180be8':'#14152a',combo?gold:'#ffffff24',combo?2:1.2);
  // Animated golden streak flame emblem
  if(combo>0){
   c.save();c.translate(bx+20,by+2);
   const s=hot?1.12+.08*Math.sin(t*14):.92;
   c.scale(s,s);
   const sway=Math.sin(t*16)*1.6;
   c.fillStyle='#ff7b29';
   c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(-10,4,-7,-4);c.quadraticCurveTo(-2,-11,sway,-14);c.quadraticCurveTo(8,-6,9,2);c.quadraticCurveTo(8,9,0,10);c.fill();
   c.fillStyle=gold;
   c.beginPath();c.moveTo(0,9);c.quadraticCurveTo(-6,4,-4,-2);c.quadraticCurveTo(0,-8,sway*.7,-10);c.quadraticCurveTo(5,-3,5,3);c.quadraticCurveTo(4,8,0,9);c.fill();
   c.fillStyle='#fffbe0';
   c.beginPath();c.arc(0,3.5,3.2,0,Math.PI*2);c.fill();
   c.restore();
   txt(c,'×'+combo+' HOT',bx+65,by+1,15.5,hot?gold:mint,'center',800)
  }else{
   txt(c,'Streak 0',bx+52,by+1,15,dim,'center',700)
  }
 }
 function draw(){
  const turns=attempts-(second>=0&&wait>0?1:0),hidden=seen.filter(v=>!v).length;
  a.drawBase('ACCURACY',turns?Math.round(found*100/turns)+'%':'—',(turns-found)+' missed','BEST STREAK','×'+peak,hidden+' unseen');
  if(!g.compact){
   for(const [x,i,col] of [[119,'↔',lilac],[841,'↕',sea]]){
    rr(c,x-80,379,160,89,16,'#0e1026dd',col+'66');
    txt(c,'Finish on '+i,x,404,17,col);
    txt(c,x<480?'Peek row':'Peek column',x,437,20,ink)
   }
   txt(c,'3 in a row',119,113,18,gold);
   txt(c,'Peek both',119,140,18,ink);
   txt(c,swap?'Misses swap':'Gold arrows',841,113,18,gold);
   txt(c,swap?'Track the cards':'Seen before',841,140,17,ink)
  }
  const msg=aim?'Pick a row':preview>=0?'Scanning…':glide>0?'Trading places':
    echo>0?(cross?'Cross echo!':vertical[origin]?'Column echo':'Row echo'):
    second>=0?(cards[first]===cards[second]?'Match!':swap?'Swap!':'Miss'):
    first>=0?(vertical[first]?'Find twin on ↔':'Find twin on ↕'):
    found===N/2?'All found!':combo%3===2?'Next pair → cross':'Pair ↔ with ↕';
  txt(c,found+' / '+N/2+' pairs',240,26,21,accent,'left');
  txt(c,msg,480,26,20,echo>0||aim||bump>0?gold:mint);
  txt(c,attempts+' turns',720,26,21,ink,'right');
  if(aim||preview>=0){
   const row=preview>=0?preview:cursor;
   rr(c,480-cols*S/2,q.y(row)-S*.5,cols*S,S,15,'#ffe18d44',gold,3)
  }
  if(echo>0){
   const x=q.x(origin),y=q.y(origin);
   c.save();c.globalAlpha=Math.min(1,echo*4);
   c.shadowColor=gold;c.shadowBlur=13;
   if(!vertical[origin]||cross)rr(c,480-cols*S/2,y-S/2,cols*S,S,14,'#ffe69255',gold,2);
   if(vertical[origin]||cross)rr(c,x-S/2,270-S*2,S,S*4,14,'#ffe69255',gold,2);
   c.restore()
  }
  for(let i=0;i<N;i++)if(!(glide>0&&(i===first||i===second)))card(i);
  if(glide>0){card(first);card(second)}
  else if(!aim&&preview<0)a.ring(q.x(cursor),q.y(cursor),S-2,14);
  txt(c,a.clock(),240,514,20,dim,'left');
  drawStreakFlame(334,514);
  for(const e of embers){
   c.save();c.globalAlpha=clamp(e.life/e.max,0,1);
   a.circle(e.x,e.y,e.r,e.life/e.max>.5?'#fff3b0':'#ff9933');
   c.restore()
  }
  for(let k=0;k<3;k++){
   const lit=k<combo%3||(combo>0&&combo%3===0&&echo>0);
   rr(c,450+k*27,505,21,17,5,lit?gold:'#241f44',gold,1.5)
  }
  a.button(550,494,172,40,aim?'Cancel':scanReady?'Scan row':preview>=0?'Scanning…':'Scan used',aim,!scanReady,19);
  if(preview>=0)rr(c,554,530,164*Math.max(0,wait)/1.85,3,2,mint)
 }
 return a.run(draw,key,(t,x,y)=>{
  if(t==='move'){hoverCard=q.at(x,y);return}
  if(t!=='down')return;
  if(a.hit(x,y,545,491,182,48))scan();else choose(q.at(x,y))
 },update,()=>hoverCard=-1)
}

// === colorTide ===
function colorTide(g){
 const a=logicKit(g,'#80ebff','#1c3b61'),{c,ink,dim,accent}=a;
 const n=[9,12,15,12][g.mode],N=n*n,ids=a.range(N),S=Math.floor(384/n),bLeft=480-n*S/2,bTop=64,q=a.grid(n,n,S,bLeft,bTop);
 const colors=['#ff6f81','#ffb754','#e9e966','#57e8a5','#4cc0ff','#bc8df8'];
 const darks=['#a82d41','#a6601a','#96931e','#1d8f5c','#1973ad','#6e42ad'];
 const adjacent=ids.map(i=>[i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(j=>j>=0&&j<N));
 const tiles=ids.map(()=>Math.floor(gameRoll()*6));
 if(tiles.every(v=>v===tiles[0]))tiles[N-1]=(tiles[0]+1)%6;
 // A link is an extra board edge. The planner, gain previews and moves
 // all use this same graph. Keep the two ends the same color.
 const links=[],mark=[];
 if(g.mode===3){
  const hues=a.shuffle(a.range(6).filter(k=>k!==tiles[0]));
  const among=(x,y)=>x+Math.floor(gameRoll()*3)+n*(y+Math.floor(gameRoll()*3));
  for(const [p,r] of [[among(1,1),among(9,9)],[among(5,0),among(0,9)],[among(0,5),among(9,0)]]){
   mark[p]=mark[r]='ABC'[links.length];
   tiles[p]=tiles[r]=hues[links.length];
   adjacent[p].push(r);adjacent[r].push(p);links.push(p)
  }
 }
 function region(board,color=board[0],base=[0]){
  const touched=new Set(base);
  for(const i of touched)for(const j of adjacent[i]){
   if(board[j]===color)touched.add(j)
  }
  return touched
 }
 // Precompute islands. Every move takes whole islands, even through a portal.
 const groups=[],island=[];
 for(const i of ids)if(!island[i]){
  const group=region(tiles,tiles[i],[i]);
  for(const v of group)island[v]=group;
  groups.push(group)
 }
 const pearls=new Set(),treasure=new Map(),used=new Set();
 for(const [u,v] of [[.24,.17],[.84,.8],[.16,.8],[.83,.18],[.52,.49]].slice(0,[3,4,5,4][g.mode])){
  const distance=i=>Math.hypot(i%n-u*(n-1),Math.floor(i/n)-v*(n-1))+Number(used.has(tiles[i]))*2;
  const i=ids.filter(i=>!mark[i]&&island[i]!==island[0]&&!treasure.has(island[i]))
   .sort((a,b)=>distance(a)-distance(b))[0];
  if(i===undefined)break;
  pearls.add(i);used.add(tiles[i]);treasure.set(island[i],i)
 }
 const edges=covered=>colors.map((_,k)=>region(tiles,k,covered));
 function targets(zones){
  const best=colors.map(()=>-1);
  for(const group of groups){
   const i=treasure.get(group)??group.values().next().value,k=tiles[i],prev=best[k];
   if(zones[k].has(i))continue;
   if(prev<0||(pearls.has(i)!==pearls.has(prev)?pearls.has(i):group.size>island[prev].size))best[k]=i
  }
  return best
 }
 const collect=(before,after)=>[...pearls].filter(i=>after.has(i)&&!before.has(i));
 // Simulate a legal dive route to tighten the limit while keeping a winning path.
 function plan(dives){
  let area=island[0],bank=0,turns=0;
  while(area.size<N){
   const zones=edges(area),best=dives&&bank?targets(zones):[];
   let chosen=area,cost=0;
   for(let k=0;k<6;k++)if(zones[k].size>chosen.size){chosen=zones[k];cost=0}
   for(const [k,i] of best.entries())if(i>=0&&zones[k].size+island[i].size>chosen.size){
    chosen=new Set([...zones[k],...island[i]]);cost=1
   }
   bank+=collect(area,chosen).length-cost;area=chosen;turns++
  }
  return turns
 }
 const parTurns=Math.min(plan(false),plan(true)),maxTurns=parTurns+2;
 // Leave the initial tiles intact. Only the covered set and its current
 // color change, so rewinding also restores every portal.
 const history=[],navy='#101d36',gold='#ffcd7a';
 let shade=tiles[0],prevShade=shade,zone=region(tiles),old=zone,hover=-1,flash=0,blocked=-1,blink=0;
 let bank=0,armed=false,aim=-1,land=-1,next,best,notice=0,message='';
 let waveT=99,smoothPct=zone.size/N;
 function refresh(){
  next=edges(zone);best=targets(next);hover=aim=-1;armed=false;blink=notice=0
 }
 refresh();
 const remote=i=>i>=0&&!next[tiles[i]].has(i);
 function target(k,i=aim){
  if(!armed)return -1;
  return remote(i)&&tiles[i]===k?i:best[k]
 }
 function gain(k){
  const i=target(k);
  return next[k].size-zone.size+(i<0?0:island[i].size)
 }
 function undo(){
  if(!history.length)return;
  ({shade,zone,bank}=history.pop());
  prevShade=shade;old=zone;flash=0;land=-1;waveT=99;refresh();
  g.score(history.length?zone.size*5:0);g.fx('click');g.note?.(52,.07,'sine',.15)
 }
 function toggle(){
  hover=aim=-1;g.fx('click');notice=0;
  if(!bank||!best.some(i=>i>=0)){
   message=bank?'No islands':'Find pearls';notice=1.15;return
  }
  armed=!armed;g.note?.(armed?70:60,.08,'triangle',.18)
 }
 function change(k,i=-1){
  if(k<0||k>=6)return;
  const dest=target(k,i);
  if(armed&&(dest<0||i>=0&&!remote(i))){
   message='Aim farther';notice=.85;g.fx('click');g.note?.(44,.08,'triangle',.16);return
  }
  if(dest<0&&next[k].size===zone.size){blocked=k;blink=.48;g.fx('click');g.note?.(42,.08,'triangle',.16);return}
  history.push({shade,zone,bank});
  prevShade=shade;old=zone;land=dest;zone=next[k];
  if(land>=0){
   bank--;zone=new Set([...zone,...island[land]]);
   g.ring?.(q.x(land),q.y(land),gold,95)
  }
  const found=collect(old,zone),gained=zone.size-old.size;
  bank+=found.length;
  shade=k;refresh();flash=.42;waveT=0;
  const turns=history.length,left=maxTurns-turns;
  g.fx('score');
  g.note?.(58+k*2+Math.min(10,Math.floor(gained/4)),.15,'sine',.25);
  for(const i of zone)if(!old.has(i))g.burst(q.x(i),q.y(i),colors[k],mark[i]?12:2);
  if(found.length){
   g.medal(0);
   g.chord?.([67,71,74],.28,'triangle',.25);
   for(const i of found){g.burst(q.x(i),q.y(i),gold,15);g.ring?.(q.x(i),q.y(i),gold,72)}
   g.popup(q.x(found[0]),q.y(found[0]),'+'+found.length+' Dive',gold)
  }
  if(land>=0&&treasure.has(island[land])&&gained>=6)g.medal(1);
  if(zone.size===N){
   if(g.mode===2&&left>=4)g.medal(2);
   g.flash?.(colors[k],.24);g.ring?.(480,256,colors[k],250);
   g.chord?.([60,64,67,72,76],.5,'triangle',.3);
   g.score(N*10+left*70);
   a.finish('A sea of one color',turns+' of '+maxTurns+' turns · Par '+parTurns)
  }else{
   g.score(zone.size*5);
   if(!left)a.finish('Out of turns',zone.size+' / '+N+' cells covered',false)
  }
 }
 function pointer(t,x,y){
  if(a.hit(x,y,578,1,126,44)){hover=aim=-1;if(t==='down')undo();return}
  if(a.hit(x,y,400,1,172,44)){hover=aim=-1;if(t==='down')toggle();return}
  const i=q.at(x,y);
  const j=a.hit(x,y,243,465,474,68)?Math.floor((x-243)/79):i<0||zone.has(i)?-1:tiles[i];
  hover=t==='up'?-1:j;aim=hover<0?-1:i;
  if(t==='down')change(j,i)
 }
 function pearl(x,y,r,label){
  a.circle(x,y,r+1.4,navy);a.circle(x,y,r,'#ffbb41');
  a.circle(x,y-r*.12,r*.84,'#fff19c');
  a.circle(x-r*.39,y-r*.54,r*.25,'#fff');
  if(label)txt(c,label,x,y+1,r*1.32,navy)
 }
 function draw(){
  const turns=history.length,left=maxTurns-turns,pctNum=Math.floor(100*zone.size/N),pct=pctNum+'%';
  const live=links.filter(i=>zone.has(i)).length;
  a.drawBase('FLOODED',pct,zone.size+' of '+N,'MOVES / PAR',turns+' / '+parTurns,'Limit '+maxTurns);
  if(!g.compact){
   txt(c,links.length?live+' / 3 portals':'Pearls',119,389,18,gold);
   let index=0;
   for(const i of pearls){
    const x=119+26*(index++-(pearls.size-1)/2);
    if(zone.has(i))a.circle(x,420,7,accent);else pearl(x,420,9)
   }
   txt(c,armed?'PICK AN ISLAND':'SPACE  ·  DIVE',841,390,16,gold);
   txt(c,armed?'Tap a distant tile':'Each pearl gives',841,416,16,ink);
   txt(c,armed?'or use a number':'one island jump',841,437,16,ink)
  }
  // Top HUD: Turns left + Par pill, Dive button, Undo button
  rr(c,246,5,146,34,10,'#0b162be6',left<4?gold+'99':'#ffffff28',1.4);
  txt(c,left+' left · Par '+parTurns,319,23,14.5,left<4?gold:ink,'center',800);
  rr(c,400,4,172,36,12,armed?gold:'#0c1b32',bank?gold:'#ffffff44',2);
  pearl(421,22,9.5);
  txt(c,notice>0?message:armed?'Pick island':'Dive × '+bank,496,23,18.5,armed?navy:bank?gold:dim);
  a.button(580,5,119,34,'Undo · Z',false,!history.length,16.5);
  // Sleek Live % Flooded Progress Bar above the board
  const barW=n*S;
  rr(c,bLeft,45,barW,10,5,'#0b1528','#ffffff26',1);
  if(smoothPct>.005){
   const fw=Math.max(10,barW*clamp(smoothPct,0,1));
   rr(c,bLeft+1,46,fw-2,8,4,colors[shade]);
   rr(c,bLeft+2,47,Math.max(4,fw-4),3,1.5,'#ffffff55')
  }
  txt(c,pctNum+'% FLOODED',480,50,9.5,'#081426','center',900);
  q.frame();
  const d=S/2,wavePos=reduced.matches?999:waveT*n*4.1,waveSpan=2.8;
  for(const i of ids){
   const x=q.x(i),y=q.y(i),on=zone.has(i);
   const colIdx=i%n,rowIdx=Math.floor(i/n);
   // Manhattan distance ripple from top-left (0,0) (and from dive target if diving)
   let dist0=colIdx+rowIdx;
   if(land>=0)dist0=Math.min(dist0,Math.abs(colIdx-land%n)+Math.abs(rowIdx-Math.floor(land/n)));
   const waveDelta=wavePos-dist0;
   const reached=!on||waveDelta>=0;
   const crest=on&&waveDelta>=0&&waveDelta<waveSpan?Math.sin((waveDelta/waveSpan)*Math.PI):0;
   const k=on?(reached?shade:(old.has(i)?prevShade:tiles[i])):tiles[i];
   const peek=!on&&hover>=0&&next[hover].has(i);
   const selected=armed&&target(tiles[i])>=0&&island[target(tiles[i])]===island[i];
   if(on){
    c.fillStyle=colors[k];c.fillRect(x-d,y-d,S,S);
    // Cascading liquid ripple-wave crest highlight & pop sheen
    if(crest>0){
     c.fillStyle='rgba(255,255,255,'+(crest*.62)+')';
     c.fillRect(x-d,y-d,S,S);
     const inner=S*(.38+.12*crest);
     rr(c,x-inner,y-inner,inner*2,inner*2,4,null,'rgba(255,255,255,'+(crest*.7)+')',1.6)
    }
    if(!zone.has(i-n))a.line(x-d,y-d+1,x+d,y-d+1,ink,2.5);
    if(!zone.has(i+n))a.line(x-d,y+d-1,x+d,y+d-1,ink,2.5);
    if(colIdx===0||!zone.has(i-1))a.line(x-d+1,y-d,x-d+1,y+d,ink,2.5);
    if(colIdx===n-1||!zone.has(i+1))a.line(x+d-1,y-d,x+d-1,y+d,ink,2.5);
    if(!mark[i]){
     c.beginPath();c.moveTo(x-S*.19,y);c.bezierCurveTo(x-S*.035,y-S*.17,x+S*.035,y+S*.17,x+S*.19,y);
     c.lineWidth=2.3;c.strokeStyle='#1227484d';c.stroke()
    }
   }else{
    rr(c,x-d+1,y-d+1,S-2,S-2,5,colors[k]);
    a.line(x-d+5,y-d+3,x+d-5,y-d+3,'#ffffff52',2);
    if(peek)rr(c,x-d+2,y-d+2,S-4,S-4,5,null,ink,3);
    if(armed&&!remote(i))rr(c,x-d+1,y-d+1,S-2,S-2,5,'#10193277');
    if(selected){
     rr(c,x-d+2,y-d+2,S-4,S-4,5,null,navy,3);
     rr(c,x-d+3,y-d+3,S-6,S-6,4,null,hover===k?ink:'#fff699',2)
    }
    if(pearls.has(i))pearl(x,y,Math.min(15,S*.37)+.7*Math.sin(4*a.time),k+1);
    else if(!mark[i])txt(c,k+1,x,y+1,Math.min(16,S*.49),peek||selected?navy:'#101932ac')
   }
   if(mark[i]){
    a.circle(x,y,13,on?ink:navy);
    txt(c,mark[i]+(on?'':k+1),x,y+1,on?16:13,on?navy:ink)
   }
  }
  if(land>=0&&flash>0){
   c.save();c.globalAlpha=flash/.42;c.lineWidth=4;c.strokeStyle='#fff7b3';
   c.beginPath();c.arc(q.x(land),q.y(land),S*(2.5-4.5*flash),0,Math.PI*2);c.stroke();c.restore()
  }
  // Tactile Glossy 3D Color Buttons with crisp Keyboard 1-6 Keycap Badges
  for(let k=0;k<6;k++){
   const active=k===shade&&!armed,plus=armed&&target(k)<0?0:gain(k),x=248+k*79;
   const no=blink>0&&blocked===k,disabled=armed&&target(k)<0;
   const hovered=k===hover&&!active&&!disabled;
   const by=469+(hovered?-3:active?2:0);
   // 3D base shadow lip
   rr(c,x,by+5,69,56,12,darks[k]);
   // Glossy tile body
   const gFill=c.createLinearGradient(x,by,x,by+56);
   gFill.addColorStop(0,colors[k]);gFill.addColorStop(.72,colors[k]);gFill.addColorStop(1,darks[k]);
   rr(c,x,by,69,56,12,gFill,active||hovered||no?ink:'#ffffff44',active||hovered||no?2.6:1.2);
   // Glossy specular glass reflection across top half
   rr(c,x+4,by+3,61,22,9,'rgba(255,255,255,0.32)');
   // Crisp Keyboard 1-6 Keycap Badge in top-left corner
   rr(c,x+5,by+5,21,20,6,navy,'#ffffff66',1.1);
   txt(c,k+1,x+15.5,by+15.5,12.5,'#ffffff','center',800);
   if(active){
    a.circle(x+44,by+29,13,navy);
    a.line(x+39,by+29,x+43,by+33,colors[k],3);a.line(x+43,by+33,x+50,by+25,colors[k],3)
   }else{
    rr(c,x+8,by+31,53,21,7,plus||no?navy:'#1020392c');
    txt(c,disabled?'–':no?'No gain':plus?'+'+plus:'–',x+34.5,by+42,no?12:16,plus||no?ink:navy,'center',800)
   }
  }
 }
 return a.run(draw,k=>k==='KeyZ'?undo():k==='Space'?toggle():change(a.number(k)-1),pointer,dt=>{
  flash=Math.max(0,flash-dt);blink=Math.max(0,blink-dt);notice=Math.max(0,notice-dt);
  waveT+=dt;smoothPct+=(zone.size/N-smoothPct)*(1-Math.exp(-dt*10))
 },()=>hover=aim=-1)
}

// === tileTransit ===
function tileTransit(g){
 const a=logicKit(g,'#88ddff','#123e71'),{c,ink,dim,accent}=a,hud=hudKit(c);
 const n=3+g.mode,N=n*n,S=Math.floor(424/n),q=a.grid(n,n,S,480-S*n/2,52);
 const ids=a.range(N),tiles=ids.slice(),empty=N-1;
 const adjacent=i=>[i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(j=>j>=0&&j<N);
 let gap=empty,last=-1,history=[],moves=0,slide=0,previous=tiles.slice();
 function swap(i){tiles[gap]=tiles[i];tiles[i]=empty;last=gap;gap=i}
 const dist=(i,j)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n));
 for(let step=0;step<N*18;step++){
  const options=a.shuffle(adjacent(gap).filter(i=>i!==last));
  const choice=step>N*17?options.find(i=>dist(tiles[i],gap)>dist(tiles[i],i)):null;
  swap(choice??options[0])
 }
 if(tiles.every((v,i)=>v===i))swap(adjacent(gap)[0]);
 // Search only the gap and the next one or two destination tiles. Once a
 // group is in place, future searches treat those squares as walls.
 const stops=ids.map(adjacent),stages=[],gold='#ffd26b',bonus=N*30;
 for(let row=0;row<n-2;row++){
  for(let col=0;col<n-2;col++)stages.push([row*n+col]);
  stages.push([row*n+n-2,row*n+n-1])
 }
 for(let col=0;col<n-1;col++)stages.push([N-2*n+col,N-n+col]);
 stages.push([N-n-1]);
 let guide=false,assisted=false,target=-1,goal='',won=false,placed=[],bad=-1,flash=0;
 let hoverIdx=-1,dragFrom=-1,dragPos=null;
 const homePop=new Float32Array(N);
 const parent=new Int32Array(N*N*N),queue=new Int32Array(N*N*N);
 function suggest(){
  target=-1;
  const walls=new Uint8Array(N);
  for(const group of stages){
   if(group.every(i=>tiles[i]===i)){for(const i of group)walls[i]=1;continue}
   goal=group.map(i=>i+1).join(' + ');
   const [u,v=u]=group;
   const root=(tiles.indexOf(u)*N+tiles.indexOf(v))*N+gap;
   parent.fill(-1);parent[root]=root;queue[0]=root;
   let head=0,tail=1;
   while(head<tail){
    const state=queue[head++],hole=state%N,q=(state/N|0)%N,p=state/(N*N)|0;
    if(p===u&&q===v){
     let cur=state,run=[];
     while(cur!==root){run.push(cur%N);cur=parent[cur]}
     target=run.pop();
     const step=target-gap;
     while(run.length&&run[run.length-1]===target+step)target=run.pop();
     return
    }
    for(const next of stops[hole]){
     if(walls[next])continue;
     const index=((next===p?hole:p)*N+(next===q?hole:q))*N+next;
     if(parent[index]!==-1)continue;
     parent[index]=state;queue[tail++]=index
    }
   }
   return
  }
 }
 const right=()=>tiles.filter((v,i)=>v===i&&i!==empty).length;
 // Silky cubic ease-out sliding interpolation
 const blend=()=>reduced.matches?0:slide*slide*slide;
 const colors=['#59dcff','#ff899c','#ffe170','#a79dff','#72ecac'],mint='#61efcd',navy='#07172e';
 const rowOf=i=>Math.floor(i/n);
 const full=r=>ids.every(i=>rowOf(i)!==r||tiles[i]===i);
 const routes=()=>a.range(n).reduce((mask,r)=>mask|(full(r)?1<<r:0),0);
 let pos=ids.map(i=>[q.x(i),q.y(i)]),tickets=1,paid=routes(),pick=null,cursor=-1,travel=[],toast='',ttl=0;
 function where(i){
  const [x,y]=pos[tiles[i]],b=blend(),arc=travel.includes(i)?.15*Math.sin(Math.PI*b):0;
  return [q.x(i)+(x-q.x(i))*b+(y-q.y(i))*arc,q.y(i)+(y-q.y(i))*b-(x-q.x(i))*arc]
 }
 function segmentTo(i){
  if(i<0||i===gap)return [];
  if(i%n!==gap%n&&rowOf(i)!==rowOf(gap))return [];
  const step=Math.sign(i-gap)*(i%n===gap%n?n:1),list=[];
  for(let k=gap+step;;k+=step){list.push(k);if(k===i)break}
  return list
 }
 // A three-cycle is even, so Express always preserves solvability.
 function commit(i,express=false,undo=false){
  const start=ids.map(where);
  previous=tiles.slice();tiles.forEach((v,j)=>pos[v]=start[j]);
  slide=1;flash=ttl=0;
  let pushed=1;
  if(undo){
   const old=history.pop();
   tiles.splice(0,N,...old.board);
   gap=tiles.indexOf(empty);tickets=old.tickets;paid=old.paid;travel=old.travel;
   moves--
  }else{
   travel=express?pick:[];
   history.push({board:previous,tickets,paid,travel});
   moves++;
   if(express){
    const [u,v,w]=pick;
    [tiles[v],tiles[w],tiles[u]]=[tiles[u],tiles[v],tiles[w]];
    tickets--;pick=null
   }else{
    const dir=Math.sign(i-gap)*(i%n===gap%n?n:1);
    pushed=0;
    while(gap!==i){swap(gap+dir);pushed++}
   }
  }
  placed=ids.filter(j=>tiles[j]===j&&j!==empty&&previous[j]!==j);
  if(!undo){
   for(const j of placed)homePop[tiles[j]]=1;
   if(express&&placed.length)g.medal(0);
   if(!express&&placed.length>=2)g.medal(1);
   if(placed.length)g.note?.(66+(placed[0]%8)*2,.14,'triangle',.24);
   else g.note?.(express?62:50+pushed*3,.06,'triangle',.16);
   for(let r=0;r<n;r++)if(!(paid&(1<<r))&&full(r)){
    paid|=1<<r;tickets++;
    toast='Row '+(r+1)+' complete   ·   +1 Express';ttl=1.65;
    g.chord?.([64,68,71,76],.3,'triangle',.26);
    g.ring?.(480,q.y(r*n),gold,140);
    g.burst(480,q.y(r*n),colors[r],18)
   }
  }else g.note?.(48,.06,'sine',.14);
  g.fx(placed.length&&!undo?'score':express?'jump':'click');
  won=right()===empty;
  if(won){
   target=-1;
   if(n>=4&&!assisted)g.medal(2);
   g.flash?.(gold,.24);g.ring?.(480,264,gold,240);
   g.chord?.([60,64,67,72,76],.55,'triangle',.3);
   g.score(Math.max(N*20,N*160-moves*5-Math.floor(a.time))+(assisted?0:bonus))
  }else{
   g.score(right()*12);
   if(guide)suggest()
  }
 }
 function play(i){
  if(i<0||i>=N)return;
  if(pick){
   if(i!==gap){
    if(pick.includes(i))pick.splice(pick.indexOf(i),1);
    else pick.push(i);
    if(pick.length===3)commit(i,true);else{g.fx('click');g.note?.(60+pick.length*4,.07,'triangle',.18)}
    return
   }
  }else if(i===gap)return;
  else if(i%n===gap%n||rowOf(i)===rowOf(gap)){commit(i);return}
  flash=.22;bad=i;g.fx('hit');g.note?.(42,.08,'triangle',.15)
 }
 function ticket(keyboard){
  ttl=0;
  if(pick)pick=null;
  else if(tickets){pick=[];cursor=keyboard?(gap===0?1:0):-1}
  else{toast='Complete a new row to earn Express';ttl=2}
  g.fx('click')
 }
 function key(k){
  if(won)return;
  if(k==='KeyH'){
   pick=null;ttl=0;guide=!guide;target=-1;
   if(guide){assisted=true;suggest()}
   g.fx('click');return
  }
  if(k==='KeyZ'){
   if(pick){
    if(pick.length)pick.pop();else pick=null
   }else if(history.length)commit(0,false,true);
   return
  }
  if(pick){
   if(cursor<0)cursor=gap===0?1:0;
   if(k==='Space')play(cursor);else cursor=q.move(cursor,k);
   return
  }
  if(k==='Space'){ticket(true);return}
  const dir={ArrowRight:'ArrowLeft',ArrowLeft:'ArrowRight',ArrowUp:'ArrowDown',ArrowDown:'ArrowUp'}[k];
  if(dir)play(q.move(gap,dir))
 }
 function pointer(t,x,y){
  if(won)return;
  if(t==='move'){
   hoverIdx=q.at(x,y);
   // Support smooth swipe-push toward the blank space as well as multi-tile click push
   if(dragFrom>=0&&dragPos&&!pick){
    const dx=x-dragPos.x,dy=y-dragPos.y;
    if(Math.hypot(dx,dy)>18){
     const towardX=Math.sign(q.x(gap)-q.x(dragFrom)),towardY=Math.sign(q.y(gap)-q.y(dragFrom));
     if((towardX&&Math.sign(dx)===towardX&&Math.abs(dx)>Math.abs(dy))||(towardY&&Math.sign(dy)===towardY&&Math.abs(dy)>Math.abs(dx))){
      const idx=dragFrom;dragFrom=-1;dragPos=null;play(idx)
     }
    }
   }
   return
  }
  if(t==='up'){dragFrom=-1;dragPos=null;return}
  if(t!=='down')return;
  if(a.hit(x,y,268,486,117,53))key('KeyZ');
  else if(a.hit(x,y,575,486,117,53))key('KeyH');
  else if(a.hit(x,y,385,486,190,53))ticket(false);
  else{
   cursor=-1;const idx=q.at(x,y);
   if(idx>=0&&!pick&&(idx%n===gap%n||rowOf(idx)===rowOf(gap))){
    dragFrom=idx;dragPos={x,y};play(idx)
   }else play(idx)
  }
 }
 function panels(){
  const bg=c.createRadialGradient(480,240,120,480,240,550);
  bg.addColorStop(0,'#173a62');bg.addColorStop(1,'#061223');c.fillStyle=bg;c.fillRect(0,0,960,540);
  if(g.compact)return;
  for(let r=0;r<n;r++){
   const y=q.y(r*n),col=colors[r],done=full(r);
   a.line(0,y,266,y,col+'68',5);
   rr(c,33,y-31,182,62,13,navy,done?gold:col+'60',done?2:1.5);
   a.line(50,y,196,y,col,5);
   for(let j=0;j<n;j++){
    const x=57+132*j/(n-1),i=r*n+j;
    a.circle(x,y,14,tiles[i]===i?gold:col);
    a.circle(x,y,11.5,tiles[i]===i?mint:navy);
    txt(c,i===empty?'–':i+1,x,y+1,15,tiles[i]===i?navy:ink)
   }
   a.circle(241,y,12,done?gold:col);a.circle(241,y,8.5,done?mint:navy);
   if(done)txt(c,'✓',241,y+.5,14,navy)
  }
  txt(c,'DESTINATIONS',125,26,15,dim);
  txt(c,right()+' / '+empty+' in place',125,510,17,gold);
  // Crisp Move / Time HUD panel on right
  const X=830;
  rr(c,728,54,204,156,16,'#08162be6','#5882b0',1.6);
  txt(c,'MOVES',780,78,12.5,dim);
  txt(c,moves,780,111,32,ink,'center',800);
  a.line(830,68,830,136,'#ffffff20',1.4);
  txt(c,'TIME',880,78,12.5,dim);
  txt(c,a.clock(),880,111,23,accent,'center',800);
  hud.bar(744,152,172,11,right()/empty,gold,'#132642');
  txt(c,Math.round(right()*100/empty)+'% SOLVED',X,182,13.5,gold,'center',800);
  // Express ticket card
  rr(c,728,230,204,231,14,gold);
  txt(c,'EXPRESS   × '+tickets,X,263,22,navy);
  for(let j=0;j<13;j++)a.line(740+j*14,288,747+j*14,288,'#825926',2);
  for(const x of [728,932])a.circle(x,288,8,'#101e35');
  txt(c,'Cycle three tiles',X,317,18,navy);
  txt(c,'1 → 2 → 3 → 1',X,350,22,navy);
  txt(c,'Each new row earns',X,401,16,navy);
  txt(c,'one more ticket',X,425,16,navy);
  txt(c,'Unaided   +'+bonus,X,510,17,assisted?dim:gold);
  if(assisted)a.line(X-80,510,X+80,510,dim)
 }
 function draw(){
  panels();
  const banner=won?'All stops complete':pick?
   (pick.length===0?'Pick 3 tiles to cycle   ·   1 → 2 → 3 → 1':
   pick.map(i=>tiles[i]+1).join(' → ')+' → ?   ·   Pick '+(pick.length===1?'second':'last')+' tile'):
   ttl>0?toast:target>=0?'Slide '+(tiles[target]+1)+'   ·   Place '+goal:
   g.compact&&!moves?'Express cycles 3 tiles   ·   +1 per new row':
   g.compact?right()+'/'+empty+' home   ·   '+moves+' moves   ·   '+a.clock():
   'Click any tile in the blank’s row or column to slide';
  txt(c,banner,480,24,18.5,pick||target>=0?gold:ttl>0?mint:accent);
  q.frame();
  const gx=q.x(gap),gy=q.y(gap),t=S*.18;
  rr(c,gx-S*.43,gy-S*.43,S*.86,S*.86,13,'#0e233b','#3b5e85',1.8);
  // Multi-tile segment hover preview
  const hoverRun=!pick&&!won&&slide<.15?segmentTo(hoverIdx):[];
  const hoverSet=new Set(hoverRun);
  const nudgeX=hoverRun.length?Math.sign(gx-q.x(hoverIdx))*(reduced.matches?0:3.2):0;
  const nudgeY=hoverRun.length?Math.sign(gy-q.y(hoverIdx))*(reduced.matches?0:3.2):0;
  if(!pick&&target>=0){
   const dir=Math.atan2(gy-q.y(target),gx-q.x(target));
   c.save();c.translate(gx,gy);c.rotate(dir);c.translate(3*Math.sin(a.time*6),0);
   c.lineCap='round';c.lineJoin='round';
   a.line(-t,0,t,0,gold,5);a.line(0,-t,t,0,gold,5);a.line(0,t,t,0,gold,5);c.restore()
  }else if(hoverRun.length){
   const dir=Math.atan2(gy-q.y(hoverIdx),gx-q.x(hoverIdx));
   c.save();c.translate(gx,gy);c.rotate(dir);
   c.lineCap='round';c.lineJoin='round';
   a.line(-t*.8,0,t*.8,0,accent+'bb',3.5);a.line(0,-t*.7,t*.8,0,accent+'bb',3.5);a.line(0,t*.7,t*.8,0,accent+'bb',3.5);
   c.restore()
  }else{
   for(let k=0;k<3;k++)a.circle(gx+(k-1)*t*.62,gy,3,'#678db0')
  }
  for(const i of ids){
   const v=tiles[i];if(v===empty)continue;
   let [x,y]=where(i);
   const inRun=hoverSet.has(i);
   if(inRun){x+=nudgeX;y+=nudgeY}
   const s=S-9,ok=v===i,on=pick?pick.includes(i):i===target;
   const pop=homePop[v]>0&&!reduced.matches?1+.07*Math.sin(homePop[v]*Math.PI):1;
   c.save();c.translate(x,y);c.scale(pop,pop);
   const dark=on?'#834917':ok?'#8f6514':'#17578d';
   rr(c,-s/2,-s/2+4.5,s,s,14,dark);
   const fill=c.createLinearGradient(0,-s/2,0,s/2);
   fill.addColorStop(0,on?'#fff3bb':ok?'#dcfef2':'#e4f8ff');
   fill.addColorStop(1,on?'#ffa923':ok?'#4ed9be':'#6ec3fc');
   const borderCol=flash>0&&bad===i?'#ff806e':on?gold:ok?'#ffd86e':inRun?'#ffffff':'#ffffffb8';
   const borderW=on||flash>0&&bad===i?4:ok?3.2:inRun?2.6:1.5;
   rr(c,-s/2,-s/2,s,s-3,14,fill,borderCol,borderW);
   // Warm gold inner metallic trim on tiles locked in their solved home position
   if(ok&&!on){
    rr(c,-s/2+3.5,-s/2+3.5,s-7,s-10,10,null,'#fff2b299',1.4);
    if(homePop[v]>0){
     c.save();c.globalAlpha=homePop[v]*.45;
     rr(c,-s/2,-s/2,s,s-3,14,'#fff4be');
     c.restore()
    }
   }
   // Top specular highlight bevel
   rr(c,-s*.4,-s/2+3,s*.8,s*.14,5,'#ffffff38');
   const stripe=colors[rowOf(v)];
   rr(c,-s*.25,-s*.44,s*.5,s*.085,4,navy);
   rr(c,-s*.25+2,-s*.44+2,s*.5-4,s*.085-4,3,stripe);
   txt(c,v+1,0,-S*.04,S*.42,on?'#6a3707':ok?'#0d3b38':'#152d4e','center',800);
   const h=s*.29,r=s*.25;
   a.line(-r,h,r,h,dark+'55',2);
   for(let j=0;j<n;j++)a.circle(-r+2*r*j/(n-1),h,j===v%n?4:2.3,j===v%n?(ok?'#9a6c0f':dark):'#f4ffff');
   if(pick&&on){
    const u=-s*.34,w=-s*.34;
    a.circle(u,w,13,navy);txt(c,pick.indexOf(i)+1,u,w,16,gold)
   }
   if(pick&&cursor===i)rr(c,-s/2,-s/2,s,s-3,14,null,'#ff538b',5);
   if(ok){
    const u=s*.32,w=-s*.33;
    a.circle(u,w,9.5,'#7d540e');a.circle(u,w,8,gold);
    a.line(u-4,w,u-1,w+3,navy,2.4);a.line(u-1,w+3,u+4.5,w-3,navy,2.4)
   }
   c.restore()
  }
  for(let r=0;r<n;r++){
   const y=q.y(r*n),x=q.x(r*n)-S*.5;
   rr(c,x-6,y-S*.33,6,S*.66,3,colors[r])
  }
  if(pick&&cursor===gap)rr(c,gx-S*.43,gy-S*.43,S*.86,S*.86,13,null,'#ff538b',5);
  a.button(269,489,111,45,pick?'Back':'Undo',false,!pick&&!history.length);
  a.button(580,489,111,45,guide?'Guide on':'Guide',guide);
  rr(c,390,489,180,45,10,pick?'#ff9478':tickets?gold:'#293958');
  txt(c,pick?'Cancel': 'Express  × '+tickets,480,513,19,tickets?navy:dim);
  for(const x of [390,570])a.circle(x,512,6,navy)
 }
 return a.run(draw,key,pointer,dt=>{
  flash=Math.max(0,flash-dt);ttl=Math.max(0,ttl-dt);
  for(let i=0;i<N;i++)if(homePop[i]>0)homePop[i]=Math.max(0,homePop[i]-dt*3.4);
  if(!slide)return;
  slide=Math.max(0,slide-dt*(travel.length?3.4:7.2));
  if(!slide){
   for(const i of placed)g.burst(q.x(i)+S*.28,q.y(i)-S*.29,gold,7);
   if(won)a.finish('Back in order',moves+' moves · '+a.clock()+(assisted?' · Guided':' · +'+bonus+' unaided'))
  }
 },()=>{hoverIdx=-1;dragFrom=-1;dragPos=null})
}

// === wordForge ===
function wordForge(g){
 const a=logicKit(g,'#ffb559','#6c2c31'),{c,ink,dim,accent}=a;
 const bank=[
  [['FIRE','Heat and light from combustion'],['MOON','It changes phases in the night sky'],['DUNE','A hill sculpted by wind and sand'],['MINT','A cooling herb'],['LIME','A tart green citrus fruit'],['WAVE','A swell on the ocean'],['NEST','A home made of twigs'],['BELL','A metal object that rings'],['WOLF','A wild canine that hunts in a pack'],['FISH','A swimmer with gills and fins'],['KITE','Flies on the end of a string'],['COIN','Metal money'],['GLOW','A soft, steady light'],['WING','A bird has one on each side'],['SEED','A tiny start for a plant'],['TUSK','A long tooth on an elephant']],
  [['OCEAN','An enormous body of salt water'],['MUSIC','The art of arranging sounds'],['EAGLE','A bird of prey with keen eyesight'],['CLOUD','Droplets suspended in the sky'],['NIGHT','When the sun is below the horizon'],['HONEY','A sweet product of bees'],['FAITH','Strong trust or belief'],['DANCE','Move your body to a beat'],['COMET','An icy visitor with a long tail'],['FLAME','The glowing part of a fire'],['SHELL','A snail carries one'],['VIOLA','A string instrument below the violin'],['TIDAL','Related to rising and falling seas'],['SNAIL','A slow animal with a coiled shell'],['TIGER','A big cat with black stripes']],
  [['CANDLE','A wax cylinder with a wick'],['ISLAND','Land surrounded by water'],['GALAXY','A vast system of stars'],['MAGNET','It attracts iron'],['CASTLE','A fortified royal residence'],['BOTTLE','A container with a narrow neck'],['FOSSIL','An ancient trace preserved in rock'],['VALLEY','Low land between hills'],['CANVAS','Fabric stretched for a painting'],['JUNGLE','A dense tropical forest'],['VIOLIN','Small bowed instrument with four strings'],['ZIGZAG','A line with alternating sharp turns'],['SADDLE','A seat on a horse'],['TEMPLE','A building for worship'],['SILENT','Making no sound']],
  [['VOLCANO','A mountain that can erupt'],['DIAMOND','A crystal of extremely hard carbon'],['BICYCLE','Two wheels, pedals and a chain'],['KITCHEN','The room where meals are prepared'],['LANTERN','A portable light with a protective case'],['MACHINE','A device with parts that do work'],['STATION','A place where trains stop'],['BALLOON','A flexible bag inflated with gas'],['KINGDOM','A country ruled by a monarch'],['SUNBEAM','A shaft of sunlight'],['ECLIPSE','One celestial body blocks another'],['ICEBERG','A floating mass of ice'],['CABINET','Furniture for storing things'],['BLANKET','A thick cover to keep you warm'],['THUNDER','The sound that follows lightning']]
 ];
 const pairs=[
  [
   [['STOP','What a red traffic light tells you'],['POTS','Pans or homes for houseplants']],
   [['STAR','The Sun is one'],['RATS','Rodents larger than mice']],
   [['LAMP','A light on your bedside table'],['PALM','The inside of your hand']],
   [['NOTE','A short written message'],['TONE','A quality of the speaking voice']],
   [['SALT','White crystals in a shaker'],['LAST','At the end of the line']],
   [['COAT','Warm outerwear with sleeves'],['TACO','A folded tortilla with a filling']],
   [['EAST','Where the sun rises'],['SEAT','A place to sit']],
   [['RACE','A contest of speed'],['CARE','Look after someone']]
  ],[
   [['HEART','It pumps blood'],['EARTH','Our home planet']],
   [['SHARE','Split something with others'],['HEARS','Picks up sound with the ears']],
   [['HORSE','A mount with a mane'],['SHORE','Where the water meets the land']],
   [['STONE','A small piece of rock'],['TONES','Shades of a color']],
   [['BREAD','A loaf from the bakery'],['BEARD','Hair on the chin']],
   [['BELOW','Lower than something else'],['ELBOW','The joint in the middle of an arm']],
   [['LEAST','The smallest amount'],['STEAL','Take without permission']],
   [['ANGLE','Measured in degrees'],['ANGEL','A heavenly messenger']]
  ],[
   [['RESCUE','Save someone from danger'],['SECURE','Fasten firmly in place']],
   [['ENLIST','Sign up for military service'],['TINSEL','Shiny strands on a holiday tree']],
   [['DANGER','Risk of harm'],['GARDEN','A plot for growing vegetables']],
   [['MASTER','An expert in a craft'],['STREAM','A small flowing body of water']],
   [['SILVER','The medal for second place'],['SLIVER','A very thin slice']],
   [['CREDIT','Recognition for a job well done'],['DIRECT','Guide the actors in a movie']],
   [['REPAID','Returned borrowed money'],['PAIRED','Matched up in twos']],
   [['SPRITE','A small fairy or woodland spirit'],['STRIPE','A band of color on a zebra']]
  ],[
   [['TEACHER','The person leading a class'],['CHEATER','Someone who breaks rules to win']],
   [['RELATED','Part of the same family'],['ALTERED','Changed from the original']],
   [['GALLERY','A place to exhibit paintings'],['ALLERGY','It may cause sneezing in spring']],
   [['REPAINT','Give a wall a fresh coat'],['PAINTER','An artist with a brush']],
   [['ARTICLE','A piece in a magazine'],['RECITAL','A performance by a music student']],
   [['MEDICAL','Having to do with health care'],['DECIMAL','A number such as 0.25']],
   [['LISTING','An ad for a house for sale'],['SILTING','Filling up with fine sediment']],
   [['CATERER','A person who supplies party food'],['TERRACE','An outdoor platform by a building']]
  ]
 ];
 const recast=g.mode===1, mint='#74f7ca';
 const rounds=bank.flatMap((group,k)=>{
  const options=a.shuffle(pairs[k]);
  if(recast)return a.shuffle(options[0]);
  // Draw at most one of each anagram pair in Classic.
  return a.shuffle(group.concat(...options.map(p=>a.shuffle(p).slice(0,1)))).slice(0,2)
 });
 let round=0,word,clue,rack,answer,hints,misses,roundAt,score=0,hold=0,success=false;
 let hidden=false,heat=0,blinds=0;
 const aqua='#72e8ff';
 const recipes=`FIR Evergreen tree
MOO A cow's call
END Opposite of start
TIN Metal in a can
LIE Tell a falsehood
AWE A feeling of wonder
TEN Two hands of fingers
ELL The letter after K, spelled out
LOW Opposite of high
HIS Belonging to him
TIE A draw in sports
ION A charged atom
LOG A piece of a tree
WIN Take first place
SEE Use your eyes
TSK Sound of disapproval
CONE Holder for ice cream
SUM Result of addition
GLEE Great joy
COLD Opposite of hot
THIN Opposite of thick
ONE First counting number
HAT Headwear
CANE Walking stick
COME Move toward me
MEAL Breakfast or lunch
SELL Trade for money
OVAL Egg shape
TAIL A dog wags it
SAIL Catch wind on a boat
TIRE Rubber wheel cover
LACE Tie up a shoe
LAND Solid ground
LAG Delay in a game
TEAM Players on one side
SEAL A flippered mammal
BELT Waist accessory
SOIL Dirt for planting
VEAL Meat from a calf
VAN Vehicle with sliding doors
LUNG Organ for breathing
LION A cat with a mane
GIG Short job or concert
DEAL Agreement
MELT Turn ice to water
LENS Glass in a camera
VOCAL Using the voice
MAIN Most important
CYCLE A repeating sequence
THICK Opposite of thin
LEARN Gain knowledge
MANE Hair on a horse's neck
SATIN Smooth glossy fabric
LOAN Borrowed money
KING Royal ruler
BEAM Ray of light
SLICE One piece of pizza
BRIE Soft French cheese
CABIN Little house in the woods
ANKLE Foot joint
UNDER Opposite of over
TOP Opposite of bottom
POT Cooking vessel
RAT A long-tailed rodent
ART Paintings and sculpture
LAP One trip around a track
MAP Guide to roads
NET Mesh for catching fish
TON Heavy unit of weight
SAT Took a seat
ALT Key beside the space bar
CAT Pet that purrs
OAT Grain used in porridge
SEA Body of salt water
EAT Have a meal
CAR Four-wheeled ride
EAR Organ for hearing
HEAT Warmth
HATE Opposite of love
HARE A relative of the rabbit
RASH An itchy skin patch
SHOE Footwear
ROSE A flower with thorns
NOSE Organ for smelling
NEST Home for eggs
BARE Without covering
READ Enjoy a book
BOWL Dish for soup
BLOW Make a wish and do this
SALE Reduced prices
EAST Sunrise direction
LANE Strip of a highway
GALE Very strong wind
CURE Make healthy again
USER Person using an app
LIST Shopping reminder
TILE Piece of a mosaic
RANGE Span from low to high
GRADE Mark on a test
STEAM Water vapor
MEAT Food from animals
LIVE In real time
RISE Go upward
RIDE Travel by bike
DICE Cubes with dots
PAIR A set of two
RAID Sudden attack
TRIP Short journey
RIPE Ready to harvest
TEACH Give a lesson
REACH Stretch out a hand
LATER After now
TRADE Make an exchange
LARGE Big
EARLY Before the usual time
TRAIN Runs on rails
PRINT Put ink on paper
TRAIL Path through the woods
CLEAR Easy to see through
CLAIM Say something is true
IDEAL Perfect
STING A bee can do this
SLING Support for an injured arm
TRACE Follow an outline
CRATE Wooden shipping box`.split('\n').map(row=>[row.split(' ')[0],row.slice(row.indexOf(' ')+1)]);
 let mini,miniClue,side=false,stash=[],result=0,stock=0,won=0,firstMini=false;
 const served=[],foundWords=[],foundMinis=[];
 const tileBounce=new Float32Array(8),slotPop=new Float32Array(8);
 const scaleNotes=[60,62,64,67,69,72,74,76];
 let hoverTile=-1,dragging=false,dragPt=null,celebrate=null,missShake=0;
 function order(){
  // Treat the letters as a multiset, so doubled letters cost two tiles.
  const options=a.shuffle(recipes.filter(([w])=>{
   let pool=word;
   for(const ch of w){
    if(!pool.includes(ch))return false;
    pool=pool.replace(ch,'')
   }
   return w.length<word.length&&(!second()||w!==mini)
  }));
  const fresh=options.filter(([w])=>!served.includes(w));
  [mini,miniClue]=(fresh.length?fresh:options).sort((p,q)=>q[0].length-p[0].length)[0];
  served.push(mini);
  side=false;stash=[];result=0;
  if(!second())firstMini=false
 }
 function swap(){
  [answer,stash]=[stash,answer];side=!side;dragging=false;dragPt=null
 }
 function temper(){
  result=answer.map(i=>rack[i]).join('')===mini?1:-1;
  dragging=false;dragPt=null;
  if(result===1){
   won++;stock++;score+=80;g.score(score);g.fx('score');
   foundMinis.push(mini);
   if(!second())firstMini=true;
   g.medal(0);if(won===8)g.medal(2);
   g.flash?.(aqua,.2);g.ring?.(480,210,aqua,155);
   g.chord?.([64,67,71,76],.38,'triangle',.28);g.note?.(79,.28,'sine',.22);
   celebrate={text:'✦ '+mini+' FORGED!',sub:'+80  ·  FREE HINT EARNED',col:aqua,t:1.05,max:1.05};
   for(let j=0;j<mini.length;j++)g.burst(slot(j),210,aqua,10)
  }else{
   missShake=.45;g.fx('hit');g.note?.(43,.15,'sawtooth',.18);g.shake(2)
  }
  hold=1.05
 }
 const second=()=>recast&&round%2===1;
 function load(){
  [word,clue]=rounds[round];
  hidden=second();order();
  if(!hidden){
   rack=a.shuffle([...word]);
   for(let i=0;i<word.length;i++){
    const shown=rack.join('');
    if(shown!==word&&(!recast||shown!==rounds[round+1][0]))break;
    rack.push(rack.shift())
   }
  }
  answer=[];hints=0;misses=0;roundAt=a.time;hold=0;success=false;dragging=false;dragPt=null;
  tileBounce.fill(0);slotPop.fill(0)
 }
 load();
 const x=i=>480+(i-(word.length-1)/2)*71;
 const slot=i=>side?480+(i-(mini.length-1)/2)*71:x(i);
 function pick(i){
  if(i<0||i>=word.length||answer.includes(i))return;
  answer.push(i);
  tileBounce[i]=1;slotPop[answer.length-1]=1;
  g.note?.(scaleNotes[Math.min(answer.length-1,scaleNotes.length-1)],.13,'triangle',.24);
  if(side&&answer.length===mini.length){temper();return}
  if(answer.length===word.length){
   dragging=false;dragPt=null;
   success=answer.map(j=>rack[j]).join('')===word;
   if(success){
    foundWords.push(word);
    if(!misses&&!hints)heat=Math.min(100,heat+25);
    const bonus=hidden?100:0;
    if(hidden){
     blinds++;
     if(firstMini&&result===1)g.medal(1)
    }
    hidden=false;
    const value=Math.max(40,word.length*65-hints*55-misses*30-Math.floor(a.time-roundAt)*2)+heat+bonus;
    score+=value;g.score(score);g.fx('score');
    g.flash?.(mint,.22);g.ring?.(480,210,accent,185);
    g.chord?.([60,64,67,72],.42,'triangle',.3);g.note?.(79,.32,'sine',.24);
    celebrate={text:'★ '+word+'!',sub:'+'+value+(bonus?'  ·  BLIND SOLVE':'  ·  HEAT +'+heat),col:mint,t:.98,max:.98};
    g.popup(480,301,'+'+value+(bonus?'   •   Blind solve':''),mint);
    for(let j=0;j<word.length;j++)g.burst(x(j),218,accent,7)
   }else{
    hidden=false;heat=0;misses++;missShake=.45;
    g.shake(3);g.fx('hit');g.note?.(43,.16,'sawtooth',.2)
   }
   hold=success?.98:.8
  }else g.fx('click')
 }
 function hint(){
  if(side)return;
  hidden=false;
  if(stock){stock--;g.burst(646,480,aqua,9)}
  else{heat=0;hints++}
  let j=0;while(j<answer.length&&rack[answer[j]]===word[j])j++;
  answer.length=j;pick(rack.findIndex((ch,i)=>ch===word[j]&&!answer.includes(i)))
 }
 function key(k){
  if(hold>0)return;
  if(k==='Space'&&!result){swap();g.fx('click');g.note?.(side?69:62,.08,'triangle',.16);return}
  if(k==='KeyC'&&hidden&&!side){hidden=false;g.fx('click');return}
  if(k==='KeyH'){if(side){swap();g.fx('click')}else hint();return}
  if(k==='Backspace'){
   if(answer.length){const rm=answer.pop();tileBounce[rm]=.6;g.fx('click');g.note?.(55,.06,'sine',.14)}
   return
  }
  if(k==='Delete'){answer=[];g.fx('click');g.note?.(50,.07,'sine',.14);return}
  pick(a.number(k)-1)
 }
 function rackHit(px,y){
  if(y<316||y>420)return -1;
  for(let i=0;i<word.length;i++)if(Math.abs(x(i)-px)<=34)return i;
  return -1
 }
 function pointer(t,px,y){
  if(hold>0){dragging=false;dragPt=null;return}
  if(t==='up'){dragging=false;dragPt=null;return}
  if(t==='move'){
   const hi=rackHit(px,y);
   hoverTile=hi;
   if(dragging){
    dragPt={x:px,y};
    if(hi>=0&&!answer.includes(hi))pick(hi)
   }
   return
  }
  if(t!=='down')return;
  if(a.hit(px,y,226,255,508,61)){key('Space');return}
  if(hidden&&!side&&a.hit(px,y,226,49,508,103)){key('KeyC');return}
  const hi=rackHit(px,y);
  if(hi>=0){
   dragging=true;dragPt={x:px,y};
   pick(hi);return
  }
  for(let i=0;i<word.length;i++){
   if(Math.abs(slot(i)-px)<=35&&y>=165&&y<=253&&i<answer.length){
    const rm=answer.splice(i,1)[0];tileBounce[rm]=.6;g.fx('click');g.note?.(55,.06,'sine',.14);return
   }
  }
  if(a.hit(px,y,231,448,498,66))key(['Backspace','Delete','KeyH'][Math.floor((px-231)/166)])
 }
 function drawTrail(){
  if(!answer.length)return;
  const col=side?aqua:accent,glowCol=side?'#72e8ff66':'#ffb55966';
  const pts=answer.map(idx=>[x(idx),364]);
  c.save();c.lineCap='round';c.lineJoin='round';
  // Draw glowing curved Wordscapes/Boggle connecting trail across chosen rack tiles
  for(const [strokeCol,lw] of [[glowCol,14],[col,5.2],['#fff9e6',2.1]]){
   c.strokeStyle=strokeCol;c.lineWidth=lw;
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
   for(let k=1;k<pts.length;k++){
    const [x0,y0]=pts[k-1],[x1,y1]=pts[k],span=Math.abs(answer[k]-answer[k-1]);
    if(span<=1)c.lineTo(x1,y1);
    else{
     const bend=(k%2?-1:1)*Math.min(54,18+span*9);
     c.quadraticCurveTo((x0+x1)/2,y0+bend,x1,y1)
    }
   }
   if(dragging&&dragPt)c.lineTo(dragPt.x,dragPt.y);
   c.stroke()
  }
  // Glowing anchor nodes on connected tiles
  for(let k=0;k<pts.length;k++){
   a.circle(pts[k][0],pts[k][1],6,col);a.circle(pts[k][0],pts[k][1],2.8,'#ffffff')
  }
  c.restore()
 }
 function drawChecklists(){
  if(g.compact)return;
  // Left Found-Words Checklist panel (all 8 main words)
  rr(c,39,364,160,162,15,'#0b101eee','#ffffff24',1.3);
  txt(c,'FOUND WORDS',119,383,12.5,accent,'center',800);
  txt(c,foundWords.length+' / '+rounds.length,119,399,11.5,dim);
  for(let k=0;k<rounds.length;k++){
   const colIdx=k%2,rowIdx=Math.floor(k/2);
   const cx=79+colIdx*80,cy=422+rowIdx*25;
   const w=foundWords[k];
   rr(c,cx-36,cy-10,72,20,6,w?'#143d35':'#13192a',w?mint+'77':'#ffffff14',1);
   if(w)txt(c,'✓ '+w,cx,cy+.5,w.length>6?9.5:10.5,mint,'center',800);
   else txt(c,(k+1)+'.  · · ·',cx,cy+.5,10,'#5d6b85')
  }
  // Right Bonus Minis Checklist panel
  rr(c,761,364,160,162,15,'#0b101eee',aqua+'44',1.3);
  txt(c,'BONUS MINIS',841,383,12.5,aqua,'center',800);
  txt(c,foundMinis.length+' / 8 forged',841,399,11.5,dim);
  for(let k=0;k<8;k++){
   const colIdx=k%2,rowIdx=Math.floor(k/2);
   const cx=801+colIdx*80,cy=422+rowIdx*25;
   const m=foundMinis[k];
   rr(c,cx-36,cy-10,72,20,6,m?'#11374d':'#13192a',m?aqua+'77':'#ffffff14',1);
   if(m)txt(c,'★ '+m,cx,cy+.5,10.5,aqua,'center',800);
   else txt(c,'—',cx,cy+.5,10.5,'#4c5c75')
  }
 }
 function draw(){
  a.drawBase('WORD',round+1+' / '+rounds.length,a.clock(),'HEAT','+'+heat,misses+(misses===1?' miss':' misses')+'  ·  '+hints+(hints===1?' hint':' hints'));
  drawChecklists();
  for(let j=0;j<22;j++){
   const t=(a.time*.31+j*.157)%1;
   a.circle(480+Math.sin(19*j+2*t)*(260+12*Math.cos(j)),535-505*t,1.5+Math.sin(j),side?'#61cff699':'#ffba647a')
  }
  for(let j=0;j<8;j++){
   const w=recast?52:55,l=244+(recast?56:60)*j+(recast?10*Math.floor(j/2):0);
   rr(c,l,21,w,8,4,j<round||j===round&&success?mint:j===round?accent:'#ffffff26')
  }
  rr(c,226,48,508,104,17,'#1c1423ce',hidden?accent:'#ffd3a749',1.5);
  const title=second()?'RECAST   •   '+rounds[round-1][0]:recast?'RACK  '+(1+round/2)+' / 4   •   FIRST WORD':'CLUE  '+(round+1)+' / 8';
  if(side){
   txt(c,'MINI   •   ONE TRY   •   +80 & A FREE HINT',480,77,19,aqua);
   txt(c,miniClue,480,117,26,ink)
  }else{
   txt(c,title+(hidden?'   •   STARTS WITH  '+word[0]:''),480,76,17,accent);
   if(hidden)a.button(302,94,356,45,'C    Open clue   ·   Give up +100',true);
   else{
    c.font='700 26px Arial, sans-serif';
    txt(c,clue,480,117,26*Math.min(1,480/c.measureText(clue).width),ink)
   }
  }
  // Answer letter slots with pop-in bounce & miss wiggle
  const shakeX=missShake>0&&!reduced.matches?Math.sin(missShake*52)*5*(missShake/.45):0;
  for(let i=0;i<(side?mini:word).length;i++){
   const cx=slot(i)+shakeX,match=rack[answer[i]]===(side?mini:word)[i],next=i===answer.length;
   const bg=answer[i]===undefined?'#19131f':hold>0?(match?'#216850':'#863444'):'#4c273b';
   const pop=slotPop[i]>0&&!reduced.matches?1+.16*Math.sin(slotPop[i]*Math.PI):1;
   c.save();c.translate(cx,211);c.scale(pop,pop);
   if(answer[i]!==undefined&&hold>0&&match)acGlow(c,0,0,42,mint+'55');
   rr(c,-31,-37,62,74,11,bg,hold>0?(match?mint:'#ff918e'):next?(side?aqua:accent):'#ffffff3b',next||hold>0?2.4:1.8);
   if(answer[i]!==undefined)txt(c,rack[answer[i]],0,1,37,ink,'center',800);
   if(next)rr(c,-14,22,28,4,2,side?aqua:accent);
   c.restore()
  }
  // Glowing connecting line trail behind & across chosen rack letters
  drawTrail();
  // Tactile glowing letter tiles with smooth press bounce & hover lift
  const goldGrad=c.createLinearGradient(0,-42,0,43);
  goldGrad.addColorStop(0,side?'#dcfeff':'#ffe8ad');goldGrad.addColorStop(1,side?'#4bc3e6':'#f79438');
  for(let i=0;i<word.length;i++){
   const cx=x(i),orderIdx=answer.indexOf(i),used=orderIdx>=0,hovered=hoverTile===i&&!used&&hold<=0;
   const b=tileBounce[i];
   const bounceScale=b>0&&!reduced.matches?(1-.12*Math.sin(b*Math.PI*2)*b):1;
   const liftY=(hovered&&!reduced.matches?-5:0)+(used?4:0);
   c.save();c.translate(cx,363+liftY);c.scale(bounceScale,bounceScale);
   if(!used||hovered)acGlow(c,0,0,46,side?'#58d4ff36':'#ffb55936');
   if(!used)rr(c,-31,-35,62,85,12,side?'#1f5f85':'#a84418');
   rr(c,-31,-42,62,85,12,used?'#2c1c2c':goldGrad,used?(side?aqua+'88':accent+'88'):hovered?'#ffffff':'#fff1c9',used||hovered?2.4:1.5);
   if(!used)rr(c,-26,-39,52,20,7,'rgba(255,255,255,0.28)');
   txt(c,rack[i],0,-11,37,used?'#cc9ba6':side?'#0d3147':'#421d12','center',800);
   rr(c,-13,12,26,23,6,used?'#180d1b':side?'#16406b':'#7a391e');
   txt(c,i+1,0,24,16.5,used?'#ad8390':'#fff6dd');
   // Chain order badge pill when tile is selected in the connecting trail
   if(used){
    a.circle(22,-34,11,side?aqua:accent);
    txt(c,orderIdx+1,22,-33.5,13,'#121826','center',900)
   }
   c.restore()
  }
  if(!success){
   const active=!result&&hold<=0;
   const msg=side&&result?mini+(result===1?'   •   +80 & a free hint':'   •   Mini missed'):
    hold>0?'Green letters were in the right spot':
    side?'Return to main word   •   '+stash.length+' / '+word.length:
    result?mini+(result===1?'   •   Mini forged':'   •   Mini missed')+'   ·   '+won+' / 8':
    'Mini ('+mini.length+')   ·   '+miniClue;
   const tone=hold>0&&result!==1?'#ffb5a8':active?aqua:result===1?mint:dim;
   rr(c,230,258,500,52,12,active?'#14334c':'#171221',active?aqua:'#ffffff26',1.5);
   if(active){
    rr(c,239,266,88,36,8,aqua);
    txt(c,'Space',283,284,19,'#122239')
   }
   txt(c,msg,active?527:480,284,Math.min(21,(active?680:795)/msg.length),tone)
  }
  // Celebratory word-accepted floating popup banner
  if(celebrate){
   const p=1-celebrate.t/celebrate.max;
   const al=p<.15?p/.15:p>.75?(1-p)/.25:1;
   const cy=286-p*26;
   c.save();c.globalAlpha=clamp(al,0,1);
   acGlow(c,480,cy,120,celebrate.col+'55');
   rr(c,304,cy-26,352,52,15,'#0b1326f2',celebrate.col,2.4);
   txt(c,celebrate.text,480,cy-7,21,celebrate.col,'center',900);
   txt(c,celebrate.sub,480,cy+14,13.5,ink,'center',700);
   c.restore()
  }
  const hintLabel=side?'Main word':stock?'Free hint ×'+stock:'Hint   −55';
  for(let i=0;i<3;i++)a.button(235+i*166,449,158,62,['Back','Clear',hintLabel][i],i===2&&(side||stock>0),i<2&&!answer.length,20);
  const footer=side?'Spell the mini before the main word':hidden?'A hint opens the clue and ends the blind bonus':
   'Minis  '+won+'/8    •    '+(stock?'Free hints keep your heat':'Forge a mini for a free hint');
  txt(c,footer,480,526,17,side?aqua:ink)
 }
 function update(dt){
  for(let i=0;i<8;i++){
   if(tileBounce[i]>0)tileBounce[i]=Math.max(0,tileBounce[i]-dt*4.5);
   if(slotPop[i]>0)slotPop[i]=Math.max(0,slotPop[i]-dt*5.5)
  }
  if(missShake>0)missShake=Math.max(0,missShake-dt);
  if(celebrate&&(celebrate.t-=dt)<=0)celebrate=null;
  if(hold<=0)return;
  if((hold-=dt)<=0){
   if(side){swap();stash=[];return}
   if(!success){
    let keep=0;
    while(keep<answer.length&&rack[answer[keep]]===word[keep])keep++;
    answer.length=keep
   }
   else if(round===rounds.length-1)a.finish('Master wordsmith','Eight words · '+won+' minis'+(recast?' · '+blinds+(blinds===1?' blind solve':' blind solves'):'')+' · '+a.clock());
   else{round++;load()}
  }
 }
 return a.run(draw,key,pointer,update,()=>{hoverTile=-1;dragging=false;dragPt=null})
}
