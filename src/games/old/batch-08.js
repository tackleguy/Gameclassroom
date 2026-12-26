// === playshadow ===
function playshadow(g){
 const {c,R,D,L,P,G,T,at,tau}=spTools(g),ice='#88f5ff',gold='#ffdd7e',red='#ff4666',ink='#100d2a',jade='#5bffca';
 const roofs=[],guards=[],stars=[],walls=[],loot=[],pads=new Map(),end=12100;
 function roof(x,y,w,base=false){roofs.push({x,y,w,base})}
 function guard(x,y){guards.push({x,y,alert:0})}
 function gems(x,y,n){for(let i=0;i<n;i++)loot.push({x:x+i*50,y:y-31})}
 roof(-180,402,320,true);
 for(let i=0;i<10;i++){
  let a=140+i*1200,b=402,m=[274,292,268,284][i%4],gap=i?110+i*8:90;
  roof(a,b,1200-gap,true);
  let l=i?Math.floor(rand(120,300)):335;
  roof(a+l,m,i%2?390:490);
  if(i%3!==1){
   roof(a+665,161+i%3*10,360);
   gems(a+727,161+i%3*10,5);
   if(i>4)guard(a+971,161+i%3*10)
  }else{
   roof(a+745,294,460);gems(a+787,294,4)
  }
  gems(a+l+55,m,4);gems(a+60,b,3);gems(a+857,b,3);
  if(i>0)guard(a+l+320,m);
  guard(a+(i?Math.floor(rand(475,693)):540),b);
  if(i>3)guard(a+237,b);
  walls.push({x:a+(i?781:240),y:b});
  if(i%2)walls.push({x:a+860,y:294});
 }
 roof(12140,402,460,true);roof(11855,402,285,true);
 let x=140,y=402,v=0,u=0,cam=-60,t=0,ground=roofs[1],jump=0,air=1,grace=.1,slide=false,started=false,score=0,hp=3,immune=0,reload=0,wall=0,spin=0,chase=-450,dist=0,home=140,section=1;
 // Each flight crosses a gap. A broken chain can still carry you to safety.
 const kites=[],wake=[],flights=[3,3,4,4,5];
 // Vector/Ori parkour VFX: physics scarf ribbon, shadow-dash afterimages, wind crescents & slash sparks.
 const scarf=Array.from({length:14},(_,i)=>({x:140-i*7.5,y:366}));
 const scarf2=Array.from({length:9},(_,i)=>({x:140-i*6.5,y:368}));
 const ghosts=[],crescents=[],sparks=[];
 let ghostCD=0,crescentCD=0;
 let zip=null,hook=0,chain=0,last=null,crests=0,dive=false,shock=null,wind=0;
 for(let route=0;route<flights.length;route++){
  for(let i=0;i<flights[route];i++){
   kites.push({x:140+2400*route+[384,832,1294,1760,2220][i],
    y:[162,96,154,111,95][i],route,i,count:flights[route]})
  }
 }
 function resetScarf(){
  for(let i=0;i<scarf.length;i++){scarf[i].x=x-i*7.5;scarf[i].y=y-35}
  for(let i=0;i<scarf2.length;i++){scarf2[i].x=x-i*6.5;scarf2[i].y=y-33}
 }
 function spawnSparks(wx,wy,col,count=12,spd=290){
  for(let i=0;i<count&&sparks.length<90;i++){
   const ang=rand(0,tau),s=rand(spd*.45,spd);
   sparks.push({x:wx,y:wy,vx:Math.cos(ang)*s,vy:Math.sin(ang)*s-45,col,life:rand(.16,.34),max:.34,len:rand(9,20)})
  }
 }
 function spawnCrescent(wx,wy,ang,col,rad=30){
  if(crescents.length>=28)crescents.shift();
  crescents.push({x:wx,y:wy,ang,col,rad,life:.26,max:.26})
 }
 function spawnGhost(col){
  if(ghosts.length>=14)ghosts.shift();
  const rot=wall>0||spin>0?tau*(1-Math.max(wall/.42,spin/.46)):0;
  ghosts.push({x,y,slide,rot,lean:slide?-8:v*.029,feet:ground?Math.sin(t*17)*v/21:11,col,life:.23,max:.23})
 }
 function stepRibbon(nodes,dt,seg,ax,ay,phase,dragScale){
  nodes[0].x=ax;nodes[0].y=ay;
  const gust=Math.max(155,v*.62)+(wind>0?210:0)+(zip?260:0);
  for(let i=1;i<nodes.length;i++){
   const p=nodes[i],prev=nodes[i-1];
   p.x-=gust*dragScale*dt;
   p.y+=(Math.sin(t*13-i*.62+phase)*(48+i*7)-u*.18+(dive?-190:0))*dt;
   const dx=p.x-prev.x,dy=p.y-prev.y,d=Math.hypot(dx,dy)||1;
   p.x=prev.x+dx/d*seg;p.y=prev.y+dy/d*seg
  }
 }
 function target(){
  return !zip&&kites.find(k=>!k.used&&k.x-x>=38&&k.x-x<=402)
 }
 function grapple(){hook=.22;started=true}
 function plunge(){
  if(ground||zip||dive||y>=433)return;
  dive=true;wind=0;u=935;spin=grace=jump=wall=0;
  g.fx('shoot');g.note?.(52,.14,'sawtooth',.2);
  spawnGhost(jade);spawnCrescent(x,y-22,Math.PI/2,jade,34)
 }
 function slam(){
  shock={x,y,life:.33};g.shake(3);g.fx('boom');g.burst(200,y,jade,20);
  g.ring?.(200,y,jade,132);g.flash?.('#5bffca',.16);g.hitstop?.(.04);g.note?.(43,.22,'sawtooth',.24);
  spawnSparks(x,y-6,jade,16,340);spawnCrescent(x-28,y-14,Math.PI,jade,36);spawnCrescent(x+28,y-14,0,jade,36);
  for(let a of guards)if(!a.gone&&Math.abs(a.x-x)<118&&Math.abs(a.y-y)<10){
   a.gone=true;g.burst(a.x-cam,y-28,gold,19);g.ring?.(a.x-cam,y-28,gold,74);
   spawnSparks(a.x,y-28,gold,12,310);add(180,'Slam',a.x,y-76,jade);g.medal(1)
  }
  for(let a of stars)if(a.bolt&&Math.abs(a.x-x)<118&&Math.abs(a.y-y)<58)a.dead=true;
  dive=false
 }
 function latch(k){
  zip={k,x,y,time:0,duration:.22+(k.x-x)/1350};
  k.used=true;hook=jump=spin=wall=grace=wind=0;ground=null;slide=dive=false;
  g.fx('shoot');g.burst(200,y-27,gold,10);
  g.ring?.(200,y-27,gold,66);g.ring?.(k.x-cam,k.y,jade,86);g.note?.(74,.14,'triangle',.24);
  const ang=Math.atan2(k.y-y,k.x-x);
  spawnSparks(k.x,k.y,jade,14,320);spawnSparks(x,y-30,gold,8,240);
  spawnCrescent(x+24,y-30,ang,gold,32);spawnGhost(jade)
 }
 function fly(dt){
  const z=zip,k=z.k,p=Math.min(1,(z.time+=dt)/z.duration);
  x=z.x+(k.x-z.x)*p;
  y=z.y+(k.y+61-z.y)*p-34*Math.sin(p*Math.PI);
  v=460;u=0;
  if(p<1)return;
  chain=last&&last.route===k.route&&last.i+1===k.i?chain+1:1;
  last=k;air=1;wind=.74;zip=null;u=-295;
  if(chain===2)g.medal(0);
  const complete=chain===k.count;
  if(complete){crests++;hp=Math.min(3,hp+1)}
  add(complete?500:85,complete?'Wind crest':'Kite '+chain,x+118,k.y+44,complete?gold:jade);
  g.fx(complete?'clear':'score');g.burst(200,k.y,complete?gold:jade,20);
  g.ring?.(200,k.y,complete?gold:jade,complete?128:86);
  g.flash?.(complete?gold:jade,complete?.24:.11);
  g.hitstop?.(complete?.048:.024);
  if(complete)g.chord?.([64,68,71,76],.38,'triangle',.26);
  else g.note?.(64+chain*3,.18,'triangle',.26);
  spawnSparks(x,k.y,complete?gold:jade,complete?22:14,380);
  spawnCrescent(x,k.y+8,-0.32,complete?gold:jade,complete?46:34)
 }
 const held=(n,a,b)=>[...pads.values()].includes(n)||g.down(a)||g.down(b);
 function add(n,label,X,Y,color=gold){
  score+=n;g.score(score);
  if(label)g.popup(X-cam,Y,label+' +'+n,color)
 }
 function hit(fall){
  if(immune>0&&!fall)return;
  hp--;immune=1.3;g.shake(6);g.fx('hit');g.burst(x-cam,Math.min(y-23,422),red,20);
  g.flash?.(red,.24);g.hitstop?.(.04);
  if(fall){dive=false;wind=grace=spin=wall=chain=0;last=null;x=home;y=356;u=0;air=1;chase=Math.min(x-280,chase);resetScarf()}
  if(!hp)g.over('Lost in the night',dist+' m along the rooftops')
 }
 function leap(){jump=.16;started=true}
 function key(k){if(['Space','ArrowUp','KeyW'].includes(k))leap();
  if(k==='KeyC')grapple();
  if(k==='ArrowDown'||k==='KeyS')plunge()
 }
 function touch(type,X,Y,id){
  if(type==='down'){
   let n=X<405?0:X<543?4:X<680?1:X<815?2:3;
   if(n===4)grapple();
   if(n===1)plunge();
   pads.set(id,n);if(n===3)leap()
  }else if(type==='up'||type==='cancel')pads.delete(id)
 }
 function pointer(type,X,Y){touch(type,X,Y,0)}
 function cancel(){pads.clear();jump=hook=0}
 function update(dt){
  t+=dt;
  const duck=held(1,'ArrowDown','KeyS'),run=held(0,'ArrowRight','KeyD'),shoot=held(2,'KeyX','KeyF');
  if(duck||run||shoot)started=true;
  if(!started){
   stepRibbon(scarf,dt,7.2,x+3,y-34,0,1);
   stepRibbon(scarf2,dt,6.2,x+1,y-32,1.9,.86);
   return
  }
  immune-=dt;reload-=dt;jump-=dt;spin-=dt;wall-=dt;ghostCD-=dt;crescentCD-=dt;
  if(shock&&(shock.life-=dt)<=0)shock=null;
  wind-=dt;
  if(hook>0){hook-=dt;const k=target();if(k)latch(k)}
  for(const p of wake)p.life-=dt;
  while(wake.length&&wake[0].life<=0)wake.shift();
  for(let i=ghosts.length-1;i>=0;i--)if((ghosts[i].life-=dt)<=0)ghosts.splice(i,1);
  for(let i=crescents.length-1;i>=0;i--)if((crescents[i].life-=dt)<=0)crescents.splice(i,1);
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;
   if(s.life<=0)sparks.splice(i,1)
  }
  if(zip||wind>0||dive)wake.push({x,y:y-27,life:.19});
  if((zip||wind>0||dive||spin>0||wall>0)&&ghostCD<=0){
   spawnGhost(zip||wind>0||dive?jade:ice);ghostCD=zip||dive?.026:.042
  }
  if((zip||wind>0||dive)&&crescentCD<=0){
   const ang=dive?Math.PI/2:zip?Math.atan2(zip.k.y+30-y,zip.k.x-x):Math.atan2(u,Math.max(120,v));
   spawnCrescent(x,y-26,ang,zip?gold:jade,dive?30:25);
   crescentCD=zip?.055:.085
  }
  if(zip)fly(dt);
  else{
  if(ground)grace=.095;else grace-=dt;
  slide=duck&&!!ground;
  if(!dive&&jump>0&&(grace>0||air)){
   const dbl=grace<=0;
   if(dbl){air=0;spin=.46;g.ring?.(x-cam,y-14,ice,56);spawnCrescent(x,y-20,-Math.PI/2,ice,30);spawnGhost(ice);g.note?.(79,.1,'sine',.2)}
   jump=grace=0;u=-736;ground=null;slide=false;g.fx('jump');g.burst(x-cam,y,ice,7)
  }
  const speed=wind>0&&run?460:duck?238:run?330:0;
  v+=clamp(speed-v,-1980*dt,2120*dt);x+=v*dt;
  let old=y;u+=1790*dt;y+=u*dt;ground=null;
  if(y<119&&u<0){y=119;u=0}
  for(const p of roofs){
   if(x>p.x-7&&x<p.x+p.w+7&&old<=p.y&&y>=p.y&&u>=0){
    y=p.y;ground=p;u=0;air=1;spin=0;
    if(dive)slam();
    chain=0;last=null;
    if(p.base)home=clamp(x,p.x+24,p.x+p.w-180);
    break
   }
  }
  if(y>510){hit(true);if(!hp)return}
  }
  const lean=slide?-8:v*.029,neckX=x+lean+4,neckY=y+(slide?-19:-34);
  stepRibbon(scarf,dt,7.2,neckX,neckY,0,1);
  stepRibbon(scarf2,dt,6.2,neckX-2,neckY+2,1.9,.86);
  cam=x-200;
  if(x>section*4000&&section<3){
   section++;hp=Math.min(3,hp+1);g.fx('clear');g.flash?.(jade,.18);g.chord?.([60,67,72],.32,'triangle',.22);
   add(300,['','','Lantern Ward','Sky Keep'][section],x+184,90,jade)
  }
  chase=Math.max(x-920,chase+dt*(156+section*34));
  if(chase>=x-28){g.over('The demon caught you',dist+' m along the rooftops');return}
  if(shoot&&reload<=0){
   let aim=0,near=470,Y=y-(slide?17:31);
   for(const a of guards){
    let dx=a.x-x,dy=a.y-31-Y;
    if(!a.gone&&dx>8&&dx<near&&Math.abs(dy)<100){aim=dy/dx;near=dx}
   }
   stars.push({x,y:Y,dy:aim*785});reload=.57;g.fx('shoot')
  }
  for(const a of walls){
   if(ground&&!a.pass&&a.x-x<33&&a.x>x&&y===a.y){
    a.pass=true;wall=.42;u=-430;ground=null;slide=false;add(40,'Vault',x,y-80,ice);g.fx('jump');
    spawnGhost(ice);spawnCrescent(x+14,y-24,-0.6,ice,26);g.ring?.(x-cam,y-14,ice,44)
   }
  }
  for(const a of loot)if(!a.got&&Math.abs(x-a.x)<24&&Math.abs(y-26-a.y)<34){
   a.got=true;add(a.y<200?60:25);g.fx('score');g.burst(a.x-cam,a.y,jade,6);g.note?.(a.y<200?83:76,.09,'sine',.16)
  }
  for(let i=stars.length-1;i>=0;i--){
   let s=stars[i];s.x+=dt*(s.bolt?-418:785);s.y+=dt*s.dy;
   if(s.bolt&&!s.dead&&!zip&&!dive){
    if(Math.abs(x-s.x)<15&&s.y<y&&s.y>y-(slide?25:54)){hit(false);s.dead=true;if(!hp)return}
   }else if(!s.bolt)for(const a of guards)if(!a.gone&&Math.abs(s.x-a.x)<18&&Math.abs(s.y-a.y+29)<30){
    a.gone=true;s.dead=true;g.fx('boom');g.burst(a.x-cam,a.y-30,gold,19);g.ring?.(a.x-cam,a.y-30,gold,68);
    g.hitstop?.(.025);g.note?.(79,.12,'triangle',.22);spawnSparks(a.x,a.y-30,gold,12,300);
    add(75,'Strike',a.x,a.y-80);break
   }
   if(s.dead||s.x<cam-30||s.x>cam+1000||s.y<0||s.y>520)stars.splice(i,1)
  }
  for(const a of guards){
   let d=a.x-x;
   if(a.gone||d>362||d< -30)continue;
   if(!slide&&!zip&&!dive&&Math.abs(y-a.y)<31&&d>18&&d<300&&!a.fired){
    a.alert+=dt;
    if(a.alert>.48){a.fired=true;stars.push({x:a.x,y:a.y-37,dy:0,bolt:true});g.fx('shoot')}
   }else a.alert=0;
   if(Math.abs(d)<19&&Math.abs(y-a.y)<48&&!slide&&!zip&&!dive){a.gone=true;hit(false);if(!hp)return}
   if(d< -19){
    a.gone=true;
    if(!a.fired){add(125,'Ghost',a.x,a.y-75,jade);g.fx('score');g.burst(a.x-cam,a.y-26,ice,9);g.note?.(81,.12,'sine',.2)}
   }
  }
  const m=Math.floor((x-140)/10);if(m>dist){add(m-dist);dist=m}
  if(x>=end){
   if(crests>=3)g.medal(2);
   add(hp*500);g.fx('clear');g.flash?.(gold,.32);g.over(crests===5?'Master of the wind':'Beyond the gate',hp+' masks · '+crests+'/5 wind crests')
  }
 }
 function star(X,Y,r){
  at(X,Y,t*16,()=>{for(let n=0;n<4;n++){P(ice,-r*.3,0,r*.17,-r,r*.28,0);c.rotate(Math.PI/2)}D(0,0,r*.19,ink)})
 }
 function scene(){
  R(0,0,960,540,G(0,470,'#141244','#574498','#eb7791','#ffc68c'));
  for(let i=0;i<68;i++)D((i*1793+9960-cam*.05)%980,i*79%253,i%4?.8:1.6,'#ffe5dfb5');
  // Volumetric moonlight halo & diagonal silver shafts
  const halo=c.createRadialGradient(703,151,60,703,151,285);
  halo.addColorStop(0,'#fff8e640');halo.addColorStop(.45,'#c8e8ff1e');halo.addColorStop(1,'#88f5ff00');
  D(703,151,285,halo);
  D(703,151,118,'#ffaaa42c');D(703,151,102,'#ffbfb736');D(703,151,91,G(60,240,'#fff9e4','#ffc0aa'));
  for(let i=0;i<3;i++){
   const bx=540+i*125+Math.sin(t*.3+i)*18;
   P(G(60,460,'#e8f8ff18','#88f5ff00'),bx,0,bx+72,0,bx-120,460,bx-220,460)
  }
  for(let i=0;i<16;i++)D((i*277+9600-cam*.13)%1320-172,122+i*61%214,125,'#ffc8d638',4+i%5);
  for(let j=0;j<2;j++){
   const z=cam*(j?.42:.2),col=j?'#2b1e42':'#5f3a6e',rim=j?'#b9f4ff88':'#ffdfd466';
   for(let i=Math.floor(z/164)-1;i<8+z/164;i++){
    const X=i*164-z,H=312+j*55+Math.sin(i*7.26+j)*54,h=i%3?1:4;
    const moonSide=X<703?1:-1;
    R(X-60,H,120,295,col);
    // Moonlight rim lighting on silhouette tower face
    R(moonSide>0?X+56:X-60,H,4,295,j?'#a7ecff44':'#ffdcc835');
    for(let k=0;k<h;k++){
     let Y=H-k*39,w=100-k*13;
     R(X-w*.51,Y-31,w*1.02,38,col);
     P(col,X-w,Y-6,X-w*.61,Y-9,X,Y-41,X+w*.61,Y-9,X+w,Y-6,X+w+8,Y-17,X+w*.91,Y+4,X-w*.91,Y+4,X-w-8,Y-17);
     // Crisp moonlight rim highlight along curved pagoda roof slopes & upturned eaves
     L(rim,j?2.3:1.7,X-w-7,Y-16,X-w,Y-6,X-w*.61,Y-9,X,Y-41,X+w*.61,Y-9,X+w,Y-6,X+w+7,Y-16);
     if(moonSide>0)L('#ffffff66',1.5,X,Y-41,X+w*.61,Y-9,X+w+7,Y-16);
     else L('#ffffff66',1.5,X-w-7,Y-16,X-w*.61,Y-9,X,Y-41);
     for(let a=-2;a<=2;a++)if((i+a+k)%3)R(X+a*9,Y-24,4,9,'#ffb58796')
    }
    L(col,3,X,H-39*h-21,X,H);
    L(rim,1.2,X+moonSide,H-39*h-21,X+moonSide,H-39*(h-1)-36)
   }
  }
 }
 function drawFlight(){
  const ready=target();
  for(let k of kites){
   const X=k.x-cam,Y=k.y;
   if(X< -40||X>1020||(k.used&&zip?.k!==k))continue;
   const lit=ready===k||zip?.k===k,col=lit?jade:gold;
   if(lit){
    const handX=220,handY=y-34;
    if(zip){
     L(ink,7,handX,handY,X,Y);L(gold,3.5,handX,handY,X,Y);L('#ffffffcc',1.3,handX,handY,X,Y)
    }else for(let j=0;j<14;j++){
     let f=(j+t*3)%14/14;
     D(handX+(X-handX)*f,handY+(Y-handY)*f+Math.sin(f*3.14)*14,2.6,ink);
     D(handX+(X-handX)*f,handY+(Y-handY)*f+Math.sin(f*3.14)*14,1.6,jade)
    }
    D(X,Y,32+Math.sin(t*8)*3,'#47ffe233',31,jade,2)
   }
   at(X,Y,.16*Math.sin(t*3+k.i),()=>{
    for(let j of [-1,1]){
     let tail=[0,22];
     for(let i=0;i<13;i++)tail.push(-i*6,24+j*i*.78+i*.55*Math.sin(i*.6-t*8));
     L(ink,5,...tail);L(j>0?red:col,2.5,...tail)
    }
    P(ink,-29,-6,0,-29,29,-6,0,30);
    P(col,-24,-6,0,-24,24,-6,0,24);
    P('#bd345a',-20,-5,0,-20,0,18);P('#52347a',0,18,0,-20,20,-5);
    L('#fff6d4',2,-20,-5,20,-5,0,18,-20,-5);
    D(0,-3,11,ink);T(k.i+1,0,-2,16,col)
   });
   if(lit&&!zip){
    rr(c,X+34,Y-17,104,34,12,ink,jade,2);T('C  •  HOOK',X+86,Y,16,jade)
   }
  }
  if(shock){
   let f=1-shock.life/.33;
   at(shock.x-cam,shock.y-4,0,()=>{
    c.globalAlpha=1-f;
    D(0,0,118*Math.sqrt(f),'#55ffe86e',15+15*f,jade,5);
    for(let j of [-1,1])P('#fff',j*100*f,0,j*123*f,-58*f,j*81*f,-8)
   })
  }
  for(let p of wake)D(p.x-cam,p.y,13*p.life/.19,'#5bffca47');
  // Wind-crescent slashing trails
  for(const cr of crescents){
   const r=cr.life/cr.max,scale=1+(1-r)*.55;
   at(cr.x-cam,cr.y,cr.ang,()=>{
    c.globalAlpha=r*.88;
    c.scale(scale,scale);
    c.fillStyle=cr.col;
    c.beginPath();
    c.arc(0,0,cr.rad,-.95,.95);
    c.quadraticCurveTo(cr.rad*.42,0,cr.rad*Math.cos(-.95),cr.rad*Math.sin(-.95));
    c.closePath();c.fill();
    c.strokeStyle='#ffffffcc';c.lineWidth=1.8;
    c.beginPath();c.arc(0,0,cr.rad*.94,-.78,.78);c.stroke()
   })
  }
  // Grapple-kite & strike slash sparks
  for(const s of sparks){
   const r=s.life/s.max,sx=s.x-cam,sy=s.y,spd=Math.hypot(s.vx,s.vy)||1;
   const tx=sx-s.vx/spd*s.len*r,ty=sy-s.vy/spd*s.len*r;
   c.save();c.globalAlpha=r;
   L(s.col,3.4,sx,sy,tx,ty);L('#ffffff',1.4,sx,sy,(sx+tx)*.5,(sy+ty)*.5);
   c.restore()
  }
  if(dive)P(jade,179,y-62,200,y+2,221,y-62,200,y-32)
 }
 function drawRibbon(nodes,baseW,fillCol,edgeCol){
  if(nodes.length<2)return;
  const top=[],bot=[];
  for(let i=0;i<nodes.length;i++){
   const cur=nodes[i],prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(nodes.length-1,i+1)];
   const tx=next.x-prev.x,ty=next.y-prev.y,d=Math.hypot(tx,ty)||1;
   const nx=-ty/d,ny=tx/d;
   const w=baseW*(1-i/nodes.length*.82);
   const px=cur.x-cam,py=cur.y;
   top.push([px+nx*w,py+ny*w]);
   bot.unshift([px-nx*w,py-ny*w])
  }
  c.beginPath();
  c.moveTo(top[0][0],top[0][1]);
  for(let i=1;i<top.length;i++)c.lineTo(top[i][0],top[i][1]);
  for(let i=0;i<bot.length;i++)c.lineTo(bot[i][0],bot[i][1]);
  c.closePath();
  c.fillStyle=fillCol;c.fill();
  c.strokeStyle='#230a1e88';c.lineWidth=1.5;c.stroke();
  // Moonlight crimson highlight along top edge of flowing scarf
  c.beginPath();
  c.moveTo(top[0][0],top[0][1]);
  for(let i=1;i<top.length;i++)c.lineTo(top[i][0],top[i][1]);
  c.strokeStyle=edgeCol;c.lineWidth=1.7;c.stroke()
 }
 function drawGhosts(){
  for(const gh of ghosts){
   const r=gh.life/gh.max;
   at(gh.x-cam,gh.y,0,()=>{
    c.globalAlpha=r*.42;
    if(gh.slide)c.scale(1.32,.49);
    if(gh.rot){c.translate(0,-27);c.rotate(gh.rot);c.translate(0,27)}
    const lean=gh.lean,h=-42;
    for(let j of [-1,1]){
     const X=gh.slide?j*21:gh.feet*j;
     L(gh.col,8,0,-21,X*.46+8,-14,X,-4)
    }
    L(gh.col,18,0,-21,lean,h+7);
    L(gh.col,7,lean,h+8,16,-23,23,-31);
    D(lean,h-4,14,gh.col,13,'#ffffffaa',1.5)
   })
  }
 }
 function ninja(){
  drawGhosts();
  // Flowing multi-segment physics crimson ninja scarf behind & over shoulder
  drawRibbon(scarf2,4.4,'#9e113c','#ff688688');
  drawRibbon(scarf,6.6,'#ff2652','#ffc4d4cc');
  const step=t*17,feet=ground?Math.sin(step)*v/21:11;
  at(200,y,0,()=>{
   if(immune>0&&Math.sin(t*36)>0)c.globalAlpha=.44;
   if(slide)c.scale(1.32,.49);
   if(wall>0||spin>0){c.translate(0,-27);c.rotate(tau*(1-Math.max(wall/.42,spin/.46)));c.translate(0,27)}
   let lean=slide?-8:v*.029,h=-42+Math.cos(step*2)*v*.004;
   for(let j of [-1,1]){
    let X=slide?j*21:feet*j,Y=-4-(ground?Math.max(0,Math.cos(step)*j*9*v/330):j*5);
    L(j<0?'#303056':ink,9,0,-21,X*.46+8,-14,X,Y,X+5,Y);
   }
   L(ink,20,0,-21,lean,h+7);
   L('#313664',8,lean,h+7,-11,-28,-21,-32);
   L(ink,8,lean,h+8,16,-23,reload>.38?33:23,reload>.38?-32:-31);
   L(ice,2,18,-27,21,-24);
   // Crimson scarf collar wrap
   L('#9e113c',9,lean-9,h+8,lean+9,h+9);L(red,6,lean-8,h+7,lean+8,h+8);
   D(lean,h-4,15,ink,14,'#a8ecff',1.8);P('#444079',lean-14,h-7,lean-7,h-16,lean+5,h-17,lean-4,h-13);
   P(ice,lean-2,h-5,lean+14,h-8,lean+12,h-2,lean+5,h-2)
  })
 }
 function draw(){
  scene();c.lineJoin=c.lineCap='round';
  for(let a of roofs){
   const X=a.x-cam,Y=a.y,w=a.w;
   if(X>984||X+w< -30)continue;
   if(a.base){
    R(X+11,Y+10,w-22,170,'#140f27');
    // Subtle moonlight rim edge on building corner
    R(X+w-15,Y+12,4,166,'#88f5ff30');
    for(let i=36;i<w-50;i+=95){
     R(X+i,Y+34,55,74,'#512342');
     for(let j=0;j<4;j++)R(X+i+5+j*12,Y+39,8,61,G(Y+40,Y+102,'#e17953','#64314e'))
    }
   }
   R(X,Y,w,23,ink);
   // Crisp moonlight rim lighting along rooftop silhouette & curved eave tips
   R(X,Y,w,5,ice);R(X+2,Y,w-4,2,'#eefeff');R(X,Y+5,w,5,'#466498');
   P(ink,X-10,Y-4,X+4,Y,X,Y+10);P(ink,X+w+10,Y-4,X+w-4,Y,X+w,Y+10);
   L('#e8fdff',2.2,X-9,Y-4,X+3,Y);L('#e8fdff',2.2,X+w-3,Y,X+w+9,Y-4);
   for(let i=8;i<w;i+=21){D(X+i,Y+12,6,'#2e3961');D(X+i,Y+11,3,'#7998c2')}
   if(!a.base)for(let i of [X+23,X+w-23]){
    L(ink,3,i,Y+18,i,Y+36);D(i,Y+44,25,'#ff5c4624');D(i,Y+44,10,'#ff4951',14);D(i,Y+44,5,gold,12);R(i-5,Y+57,10,4,ink)
   }
  }
  for(let a of walls){
   let X=a.x-cam,Y=a.y;if(X< -40||X>990)continue;
   R(X-16,Y-34,32,34,'#8c4252');R(X-19,Y-35,38,6,gold);
   L('#fff5d4',1.8,X-19,Y-35,X+19,Y-35);
   L(gold,3,X-7,Y-12,X,Y-21,X+7,Y-12)
  }
  for(let a of loot){
   let X=a.x-cam,Y=a.y+Math.sin(a.x+t*4)*4;
   if(a.got||X< -20||X>980)continue;
   D(X,Y,20,'#61ffe326');P(jade,X-8,Y,X,Y-12,X+8,Y,X,Y+12);P('#fff',X-8,Y,X,Y-12,X,Y+3)
  }
  for(let a of guards){
   let X=a.x-cam,Y=a.y;
   if(a.gone||X>1260||X<0)continue;
   at(X,Y,0,()=>{
    if(!a.fired)P(a.alert?'#ff293b83':'#ff714548',0,-39,-300,-74,-300,-25);
    L(ink,10,-12,-5,-1,-24,12,-5);P('#752442',-18,-10,-10,-43,8,-43,18,-10);
    D(0,-44,13,ink);R(-13,-45,14,4,red);P('#de823a',-24,-47,0,-66,24,-47);L(gold,4,-23,-47,23,-47);
    L(ink,6,-19,-33,9,-21);L(gold,3,-29,-39,-12,-30);
    if(a.alert)T('!',1,-83,31,gold)
   })
  }
  for(let a of stars){
   let X=a.x-cam;if(a.bolt){L(red,6,X,a.y,X+29,a.y);D(X,a.y,5,gold)}else star(X,a.y,15)
  }
  const gate=end-cam;
  if(gate<1070){
   for(let i of [-46,46])R(gate+i-8,180,16,222,'#c12d49');
   R(gate-94,157,188,26,red);R(gate-80,200,160,12,red);R(gate-104,149,208,12,ink);T('EXIT',gate,170,20)
  }
  drawFlight();
  ninja();
  const X=chase-cam;
  if(X> -95){
   for(let i=0;i<14;i++)D(X-65+Math.sin(t*6+i)*24,i*40,71,'#471038ca');
   at(X-12,y-49+Math.sin(t*5)*13,0,()=>{
    P(red,-28,0,-36,-61,-10,-26,16,-26,38,-61,33,5,0,44);
    P(ink,-27,-16,3,-3,30,-19,17,5,0,13,-19,4);D(8,-3,5,gold);D(-12,-3,5,gold)
   })
  }
  for(let i=0;i<24;i++)at((i*743+96000-cam*.7-t*45)%1000-20,(i*97+35*t)%550,t+i,()=>D(0,0,5,'#ffabc6b5',2));
  rr(c,19,16,922,43,16,'#100d2ae8');
  for(let i=0;i<3;i++){let a=48+34*i;P(i<hp?red:'#543653',a-14,27,a,32,a+14,27,a+10,44,a,51,a-10,44);L(ink,3,a-8,36,a,40,a+8,36)}
  T(['','DUSK','LANTERN WARD','SKY KEEP'][section],237,38,16,ice);
  rr(c,335,34,356,8,4,'#575071');rr(c,335,34,356*dist/1196,8,4,jade);
  T((1196-dist)+' m',745,38,18);T('DEMON  '+Math.max(0,Math.floor((x-chase)/10))+' m',865,38,16,red);
  const next=zip?.k||kites.find(k=>k.x>x-35&&!k.used);
  rr(c,162,449,229,76,17,'#100d2af2','#89799f',2);
  T('WIND CRESTS   '+crests+' / 5',276,472,17,gold);
  if(next){
   const n=next.count;
   for(let i=0;i<n;i++){
    const X=276+34*(i-(n-1)/2);
    let got=last&&next.route===last.route&&i<=last.i&&i>last.i-chain;
    P(got?jade:i<next.i?red:'#7f79a1',X-10,502,X,490,X+10,502,X,514)
   }
  }else T('RED GATE',276,501,17,ice);
  if(!started){rr(c,61,224,368,69,14,'#110e2ae9');T('Hold → or SPRINT to run',245,246,23,ice);T('Tap HOOK for each glowing kite',245,274,17)}
  const buttons=[[82,0,'SPRINT','→'],[474,4,'HOOK','C'],[612,1,!ground&&!zip?'SLAM':'SLIDE','↓'],[750,2,'THROW',''],[886,3,'JUMP','↑']];
  for(let [a,n,l,k] of buttons){
   const on=[v>0&&!slide,slide||dive,reload>0,jump>0||!ground,target()||zip][n];
   rr(c,a-60,449,120,76,21,on?'#2a345b':'#100d2adc',on?jade:'#9488c0',2);
   if(k)T(k,a,470,33,ice);else star(a,472,17);
   T(l,a,505,18,on?jade:'#fff')
  }
 }
 return {update,draw,key,touch,pointer,cancel}
}

// === playturbo ===
function playturbo(g){
 const {c,R,D,L,P,G,T,at,ax}=spTools(g), local=g.mode===2, ace=g.mode===1;
 const colors=['#42ecff','#ff7747'], ink='#090e2e', floor=438, rad=24, post=282;
 const hands=new Map(), queued=[false,false], goals=[0,0], cars=[], trail=[];
 let started=false,t=0, points=0, b, pause=0, scored=0, think=0, turn=0, lift=false, note='', ready=.66, stall=0, last=-1, aerial=false;
 const gold='#ffdc61', spinTime=.28;
 let comet=-1, pulse=0, goalBlast=null;
 const boostPads=[165,355,605,795].map((x,idx)=>({x,cd:0,flash:0,orbT:idx*1.45}));
 function serve(){
  comet=-1;pulse=0;goalBlast=null;queued.fill(false);
  cars.length=trail.length=0;
  for(let i=0;i<2;i++)cars.push({x:i?750:210,y:416,u:0,v:0,face:i?-1:1,jet:1,air:false,fire:false,roll:0,spin:0,flip:true,reset:false,wake:[],superTrail:[]});
  for(const pad of boostPads){pad.cd=0;pad.flash=0}
  stall=0;b={x:480,y:rand(205,264),u:rand(-63,63),v:0,a:0};think=.25;turn=0;lift=false;last=-1;ready=.66
 }
 serve();
 function key(k){
  if(k==='KeyW'||k==='Space')queued[0]=true;
  if(k==='ArrowUp')queued[local?1:0]=true
 }
 function touch(type,x,y,id){
  if(type==='up'||type==='cancel'){hands.delete(id);return}
  if(type!=='down'&&!hands.has(id))return;
  const zone=local?(x<480?0:3):0;
  const i=local?Math.floor(clamp(x/160,0,5.99)):x<210?0:x<480?1:2;
  if(i%3===2&&hands.get(id)!==i)queued[zone/3]=true;
  hands.set(id,i)
 }
 function cancel(){hands.clear();queued.fill(false)}
 function drive(i,dt){
  const p=cars[i], cpu=i&&!local;
  let dir=i?+g.down('ArrowRight')-g.down('ArrowLeft'):local?+g.down('KeyD')-g.down('KeyA'):ax();
  let fly=i?g.down('ArrowUp'):g.down('KeyW')||g.down('Space')||(!local&&g.down('ArrowUp'));
  for(const k of hands.values())if(Math.floor(k/3)===i){if(k%3===2)fly=true;else dir=k%3?1:-1}
  if(cpu){
   if((think-=dt)<=0){
    think=ace?.068:rand(.17,.27);
    const dx=p.x-b.x, f=ace?.12:.09, anticipate=clamp(b.x+b.u*f,50,910);
    const h=b.y+b.v*f+450*f*f;
    const aim=(b.u< -195&&b.y<347)?clamp(b.x+300,410,680):anticipate+(dx<0||h<225?115:-26)-p.u*.075;
    turn=dx<0&&dx> -145&&h>265&&!p.air?-1:Math.abs(aim-p.x)<13?0:Math.sign(aim-p.x);

    lift=dx< -40&&dx> -185&&h>240||b.u> -195&&dx>55&&dx<(ace?168:146)&&h<365&&h>(ace?82:160)&&p.y>h+25&&gameRoll()<(ace?.82:.5)
   }
   dir=turn;fly=lift
  }
  if(dir&&!p.spin)p.face=dir;
  if(p.spin){
   p.spin=Math.max(0,p.spin-dt);
   if(!p.spin){p.u*=.64;p.flip=p.reset;p.reset=false}
  }
  // Lock the dash direction at takeoff. A second tap commits to the whole roll.
  const intercept=(b.x-p.x)*p.face;
  const attack=cpu?ace&&lift&&intercept>60&&intercept<154&&Math.abs(b.y-p.y)<55:queued[i];
  if(p.air&&p.flip&&attack){
   p.flip=false;p.spin=spinTime;p.u=p.face*686;
   p.v=clamp(p.v*.26,-94,42);
   g.burst(p.x,p.y,colors[i],9);g.ring?.(p.x,p.y,colors[i],64);g.fx('jump')
  }
  if(!p.air&&(fly||queued[i])){
   p.air=true;p.v=-367;
   g.burst(p.x,430,colors[i],6);if(!cpu)g.fx('jump')
  }
  queued[i]=false;
  p.fire=!p.spin&&fly&&p.air&&p.jet>0;
  const speed=cpu?(ace?352:267):360, accel=p.air?1020:1920;
  if(!p.spin)p.u+=clamp(dir*speed*(p.fire?1.26:1)-p.u,-accel*dt,accel*dt);
  p.v+=dt*(p.spin?260:p.fire?30:1270);
  if(p.fire)p.jet=Math.max(0,p.jet-dt*1.68);
  p.x+=p.u*dt;p.y+=p.v*dt;p.roll+=p.u*dt/11;
  if(p.x<46||p.x>914){p.x=clamp(p.x,46,914);p.u=0}
  if(p.y<85){p.y=85;p.v=Math.max(0,p.v)}
  if(p.y>=416){
   p.y=416;p.v=0;
   if(!p.spin){p.air=false;p.flip=true;p.jet=Math.min(1,p.jet+dt*1.55)}
  }
  // Collect floor boost pads for instant Rocket League boost refill
  if(p.y>=396&&p.jet<.99){
   for(const pad of boostPads){
    if(pad.cd<=0&&Math.abs(p.x-pad.x)<30){
     p.jet=Math.min(1,p.jet+.48);pad.cd=4.6;pad.flash=.4;
     g.burst(pad.x,floor-10,gold,11);g.ring?.(pad.x,floor-10,gold,58);
     if(!cpu)g.note?.(76,.13,'triangle',.2)
    }
   }
  }
  if(p.spin)p.wake.push([p.x,p.y]);else if(p.wake.length)p.wake.shift();
  if(p.wake.length>11)p.wake.shift();
  // Supersonic car ribbon trail
  const spd=Math.hypot(p.u,p.v);
  for(let j=p.superTrail.length-1;j>=0;j--)if((p.superTrail[j].life-=dt)<=0)p.superTrail.splice(j,1);
  if(spd>330||p.fire||p.spin){
   p.superTrail.push({x:p.x-p.face*24,y:p.y+4,life:.26,max:.26,hot:p.fire||p.spin||spd>430});
   if(p.superTrail.length>18)p.superTrail.shift()
  }
 }
 function strike(p,i){
  // A spinning car hits with its leading wheel and slings the ball toward
  // the net it faces. The flight time determines the chip or diving finish.
  const front=(b.x-p.x)*p.face, gap=b.y-p.y;
  if(p.spin&&!p.reset&&front>=0&&Math.hypot(front,gap)<71){
   const dx=Math.max(0,p.face>0?924-b.x:b.x-36), flight=dx/955;
   b.x=p.x+p.face*Math.max(55,front);
   b.u=p.face*955;
   b.v=clamp((355-b.y)/Math.max(.14,flight)-470*flight,-475,480);
   p.reset=true;p.jet=Math.min(1,p.jet+.55);p.u*=.52;p.v=-143;
   comet=last=i;aerial=p.y<367;pulse=.33;trail.length=0;
   g.fx('hit');g.shake(4);g.burst(b.x,b.y,gold,19);g.ring?.(b.x,b.y,gold,105);g.hitstop?.(.032);
   g.note?.(79,.16,'triangle',.26);
   g.popup(clamp(p.x,125,835),Math.max(136,p.y-58),'FLIP RESET',gold);
   if(!i||local)g.medal(0);
   return
  }
  // A horizontal capsule lets the ball roll across the roof.
  const x=clamp(b.x,p.x-26,p.x+26), dx=b.x-x,dy=b.y-p.y,d=Math.hypot(dx,dy);
  if(d>=44||d<.001)return;
  const nx=dx/d,ny=dy/d,hit=(p.u-b.u)*nx+(p.v-b.v)*ny;
  b.x=x+44*nx;b.y=p.y+44*ny;
  if(hit<=0)return;
  const active=Math.min(1,Math.abs(p.u)/245+Math.abs(p.v)/470);
  const power=(1.06+.62*active)*hit+(p.fire?110:18);
  b.u+=power*nx;b.v+=power*ny;
  if(Math.abs(nx)>.6&&ny<.35)b.v-=Math.min(215,hit*.52*active);
  p.u-=power*.32*nx;
  p.x=clamp(p.x-nx*Math.min(18,hit*.049),46,914);
  if(p.air&&p.fire&&Math.abs(nx)<.85)b.u+=p.face*180;
  if(hit>80){
   g.fx('hit');g.burst(b.x-nx*rad,b.y-ny*rad,colors[i],11);
   comet=-1;last=i;aerial=p.y<367;
   if(hit>450){g.shake(3);g.ring?.(b.x-nx*rad,b.y-ny*rad,colors[i],72)}
  }
 }
 function goal(i){
  scored=i;goals[i]++;pause=1.24;
  if(!i||local){
   if(comet===i)g.medal(1);
   if(goals[i]===3&&!goals[1-i])g.medal(2)
  }
  note=comet===i?'FLIP GOAL!':last===i&&aerial?'AIR GOAL!':'GOAL!';
  if(!i||local){
   points+=100+(comet===i?75:note==='AIR GOAL!'?50:0)+(goals[i]===3?100:0);g.score(points)
  }
  const gx=i?46:914,gy=clamp(b.y,post+28,floor-24);
  goalBlast={x:gx,y:gy,col:colors[i],age:0,label:note};
  // Rocket League goal explosion knockback on both cars!
  for(const p of cars){
   const dx=p.x-gx,dy=p.y-gy,d=Math.hypot(dx,dy)||1,push=clamp(950-d*.7,320,760);
   p.u=dx/d*push;p.v=dy/d*push-280;p.air=true;p.spin=.9
  }
  g.fx('score');g.shake(8);
  g.ring?.(gx,gy,colors[i],330);g.ring?.(gx,gy,'#ffffff',220);
  g.flash?.(colors[i],.42);g.hitstop?.(.05);
  g.chord?.([55,62,67,71],.48,'sawtooth',.2);g.note?.(79,.36,'triangle',.24);
  for(let j=0;j<5;j++)g.burst(gx,305+j*29,j%2?colors[i]:'#fff',22)
 }
 function update(dt){
  t+=dt;pulse=Math.max(0,pulse-dt);
  for(const pad of boostPads){
   pad.flash=Math.max(0,pad.flash-dt);
   if(pad.cd>0){
    pad.cd-=dt;
    if(pad.cd<=0){pad.cd=0;pad.flash=.65;g.ring?.(pad.x,floor-10,gold,48)}
   }
  }
  if(pause>0){
   if(goalBlast)goalBlast.age+=dt;
   for(const p of cars){
    p.v+=880*dt;p.x=clamp(p.x+p.u*dt,46,914);p.y=clamp(p.y+p.v*dt,85,416);
    if(p.y>=416){p.y=416;p.v=-Math.abs(p.v)*.45;p.u*=.88}
    p.roll+=p.u*dt/10;
    for(let j=p.superTrail.length-1;j>=0;j--)if((p.superTrail[j].life-=dt)<=0)p.superTrail.splice(j,1)
   }
   if((pause-=dt)<=0){
    if(goals[scored]===3){
     g.over(local?(scored?'Orange wins!':'Blue wins!'):scored?'Outscored':'Cup won!', 'Blue '+goals[0]+'  •  Orange '+goals[1]);return
    }
    serve()
   }
   return
  }
  if(!started){
   started=hands.size>0||queued.some(Boolean)||ax()!==0||g.down('ArrowUp')||g.down('KeyW')||g.down('Space');
   if(!started)return
  }
  if(ready>0){ready-=dt;return}
  drive(0,dt);drive(1,dt);
  b.v+=940*dt;b.x+=b.u*dt;b.y+=b.v*dt;b.a+=b.u*dt/rad;
  for(let i=0;i<2;i++)strike(cars[i],i);
  const scale=Math.min(1,(comet>=0?1080:882)/(Math.hypot(b.u,b.v)||1));b.u*=scale;b.v*=scale;
  if(b.y>floor-rad){b.y=floor-rad;b.v=b.v>47?-Math.abs(b.v)*.77:0;b.u*=.988}
  if(b.y<90){b.y=90;b.v=Math.abs(b.v)*.86}
  if(b.x<66||b.x>894){
   const side=b.x<480?1:-1;
   if(b.y>post+17&& (b.x<37||b.x>923)){goal(side>0?1:0);return}
   if(b.y<=post+17){
    comet=-1;b.x=side===1?66:894;b.u=side*Math.max(103,Math.abs(b.u)*.49);
    if(b.y>post-12)b.v=-Math.abs(b.v)*.62
   }
  }
  stall=Math.abs(b.u)<38&&Math.abs(b.v)<94?stall+dt:0;
  if(stall>.75){b.u=rand(-122,122);b.v=-485;g.burst(b.x,b.y,'#fff',9);stall=0}
  trail.push([b.x,b.y]);if(trail.length>19)trail.shift()
 }
 const fans=Array.from({length:355},()=>[rand(0,960),rand(0,55),rand(1,2.6),rand(0,6.28)]);
 function boostDial(cx,cy,r,pct,col,firing,alpha=1){
  c.save();c.globalAlpha=alpha;
  const start=Math.PI*.72,sweep=Math.PI*1.56,val=clamp(pct,0,1);
  // Outer ambient boost glow
  if(firing||val>.85){
   const glow=c.createRadialGradient(cx,cy,r*.4,cx,cy,r*1.32);
   glow.addColorStop(0,(firing?'#ff8b3d':col)+'55');glow.addColorStop(1,'#ff8b3d00');
   D(cx,cy,r*1.32,glow)
  }
  D(cx,cy,r,'#090f2be8',r,'#ffffff26',2);
  D(cx,cy,r*.78,'#111a42cc');
  // Track background arc
  c.lineCap='round';
  c.beginPath();c.arc(cx,cy,r*.83,start,start+sweep);
  c.strokeStyle='#233159';c.lineWidth=Math.max(5,r*.18);c.stroke();
  // Active Rocket League segmented gradient arc (cyan -> gold -> blazing orange)
  if(val>.01){
   const ag=c.createLinearGradient(cx-r,cy+r,cx+r,cy-r);
   ag.addColorStop(0,col);ag.addColorStop(.55,gold);ag.addColorStop(1,'#ff5e2b');
   c.beginPath();c.arc(cx,cy,r*.83,start,start+sweep*val);
   c.strokeStyle=ag;c.lineWidth=Math.max(5,r*.18);c.stroke();
   // Hot needle tip
   const tipA=start+sweep*val;
   D(cx+Math.cos(tipA)*r*.83,cy+Math.sin(tipA)*r*.83,r*.11,'#ffffff')
  }
  const num=Math.round(val*100);
  T(String(num),cx,cy-r*.06,Math.round(r*.58),firing?'#fff7ba':num>=100?gold:'#ffffff');
  T('BOOST',cx,cy+r*.44,Math.max(9,Math.round(r*.24)),col);
  c.restore()
 }
 function drawBoostPads(){
  for(const pad of boostPads){
   const readyPad=pad.cd<=0;
   // Hexagonal floor pad base
   D(pad.x,floor,23,'#12193d',6,readyPad?gold:'#44537c',2);
   D(pad.x,floor,14,readyPad?'#ffbe3b55':'#1f2a52',4);
   if(readyPad){
    const bob=Math.sin(t*4.5+pad.orbT)*3.5;
    // Glowing golden boost orb & vertical beam
    P(G(floor-36,floor,'#ffdc6100','#ffdc6138'),pad.x-13,floor-36,pad.x+13,floor-36,pad.x+17,floor,pad.x-17,floor);
    D(pad.x,floor-17+bob,12,'#ff963344');
    D(pad.x,floor-17+bob,7,G(floor-24+bob,floor-10+bob,'#fff9cc',gold,'#ff7747'),7,'#fff',1.4);
    D(pad.x,floor-17+bob,14+Math.sin(t*7+pad.orbT)*2,null,14+Math.sin(t*7+pad.orbT)*2,'#ffdc6188',1.5)
   }else{
    // Respawn progress ring
    const pct=1-pad.cd/4.6;
    c.save();c.beginPath();c.arc(pad.x,floor-12,10,-Math.PI/2,-Math.PI/2+Math.PI*2*pct);
    c.strokeStyle='#ffbe3b99';c.lineWidth=2.5;c.stroke();c.restore()
   }
   // Sparkle respawn ring animation
   if(pad.flash>0){
    const f=1-pad.flash/.65;
    c.save();c.globalAlpha=1-f;
    D(pad.x,floor-14,12+f*34,null,12+f*34,gold,3*(1-f)+1);
    for(let k=0;k<6;k++){
     const ang=k*Math.PI/3+t*3,rrad=14+f*30;
     D(pad.x+Math.cos(ang)*rrad,floor-14+Math.sin(ang)*rrad*.65,3*(1-f)+1,'#fff9cc')
    }
    c.restore()
   }
  }
 }
 function arena(){
  R(0,0,960,540,G(0,407,'#101337','#3d267e','#f28382'));
  for(let i=0;i<80;i++)D((i*193)%960,i*413%245,.6+i%3*.28,'#ffffff9e');
  at(685,175,-.26,()=>{
   D(0,0,73,G(-70,70,'#ffd496','#fa8485','#974784'));
   D(0,0,125,null,14,'#ffcdd27a',6);D(0,-6,66,G(-71,68,'#ffd496','#fa8485','#974784'),63);
   c.beginPath();c.ellipse(0,0,125,14,0,0,Math.PI);c.lineWidth=5;c.strokeStyle='#ffc7ac';c.stroke()
  });
  for(let j=0;j<42;j++){
   const h=32+j*739%84;
   R(j*24,330-h,22,h,'#43276f');R(j*24+3,334-h,4,12,'#ef93d765')
  }
  // Subtle hexagonal Rocket League arena dome glass mesh
  c.save();c.strokeStyle='#ffffff0d';c.lineWidth=1;
  for(let gx=40;gx<960;gx+=48)for(let gy=92;gy<230;gy+=42){
   const ox=(Math.floor(gy/42)%2)*24;
   c.beginPath();
   for(let s=0;s<6;s++){const a=s*Math.PI/3;c.lineTo(gx+ox+Math.cos(a)*16,gy+Math.sin(a)*16)}
   c.closePath();c.stroke()
  }
  c.restore();
  P('#211957',0,218,480,300,960,218,960,438,0,438);
  const cheer=pause>0?1:0;
  for(const [x,y,r,ph] of fans){
   const hop=cheer?Math.abs(Math.sin(t*14+ph))*8:0;
   const flashCam=cheer&&Math.sin(t*22+ph*7)>.93;
   D(x,y+310-Math.abs(x-480)*.17-hop,flashCam?r*2.2:r,flashCam?'#ffffff':r>2.3?'#fff7da99':x<480?'#6aaafa97':'#fa939b92')
  }
  for(let i=0;i<2;i++)at(i?960:0,0,0,()=>{
   c.scale(i?-1:1,1);const col=colors[i];
   L('#a889ee',4,0,218,480,300);
   // Volumetric stadium floodlight cones
   P(G(120,438,col+'24',col+'00'),92,132,160,132,455,438,165,438);
   for(let k=0;k<3;k++){
    R(82+32*k,111,10,130,'#30205c');
    for(let j=0;j<4;j++)rr(c,73+32*k,123+j*15,28,11,4,'#fff8df')
   }
   P('#121735',0,300,480,377,480,438,0,438);
   L(col+'92',4,0,300,480,377);
   for(let k=0;k<11;k++){
    const x=84+k*34;
    L(col+'57',6,x,383,x+9,392,x,401)
   }
   R(0,66,43,post-66,'#171634bc');R(39,66,4,post-66,col);
   R(0,post,43,156,col+'44');
   for(let k=0;k<10;k++)L(col+'80',2,0,post+k*16,42,post+k*16);
   for(let k=0;k<3;k++)R(k*14,post,2,156,col+'77');
   rr(c,-15,post-7,67,14,7,'#fff',col,5);
   R(0,438,480,6,col)
  });
  R(0,444,960,96,ink);
  L('#ffffff66',3,480,378,480,438);
  D(480,438,75,null,16,'#ffffff66',3);
  drawBoostPads();
  R(0,0,960,66,ink);
  for(let i=0;i<2;i++){
   const x=i?636:24,col=colors[i];
   T(i?(local?'P2':'CPU'):(local?'P1':'YOU'),x+26,32,20,col);
   for(let j=0;j<10;j++)rr(c,x+66+j*23,23,19,18,3,cars[i].jet*10>j?col:'#283355');
   T(goals[i],i?582:378,34,42,col)
  }
  T('FIRST TO 3',480,34,21);
  const pad=(x,w,n,k,label)=>{
   const col=colors[n], down=Array.from(hands.values()).includes(n*3+k), y=459;
   if(k===2&&cars[n].air){
    const p=cars[n];
    label=p.spin?(p.reset?'RESET!':'FLIP!'):p.flip?(p.face>0?'FLIP  ➜':'←  FLIP'):'▲  BOOST';
    if(p.flip||p.reset){
     rr(c,x,y,w,68,15,down?gold:'#372555',gold,3);
     T(label,x+w/2,y+36,23,down?ink:gold);
     return
    }
   }
   rr(c,x,y,w,68,15,down?col:'#1b2445',col+'92',2);
   if(k===2)T(label,x+w/2,y+36,21,down?ink:col);
   else at(x+w/2,y+34,k?0:Math.PI,()=>P(down?ink:col,-11,-16,14,0,-11,16))
  };
  for(let i=0;i<(local?2:1);i++){
   for(let k=0;k<3;k++)pad(local?i*480+k*160+7:[14,212,630][k],local?146:k===2?212:186,i,k,k===0?'◀':k===1?'▶':'▲  BOOST')
  }
  if(!local){
   const p=cars[0];
   T(p.spin?p.reset?'RESET!':'FLIP!':p.air&&p.flip?'TAP AGAIN':'ATTACK  ➜',514,481,20,p.air?gold:'#fff');
   T(p.air&&p.flip?'to flip':'Hold to fly',514,507,16,'#c2dafa');
   // Iconic Rocket League glowing boost meter dial in bottom-right corner
   boostDial(900,492,40,p.jet,colors[0],p.fire,1)
  }else{
   // 2P mode: twin Rocket League boost meter dials in bottom stadium corners
   for(let i=0;i<2;i++){
    const dx=i?886:74,dy=392,near=Math.min(Math.hypot(cars[0].x-dx,cars[0].y-dy),Math.hypot(cars[1].x-dx,cars[1].y-dy),Math.hypot(b.x-dx,b.y-dy));
    boostDial(dx,dy,29,cars[i].jet,colors[i],cars[i].fire,near<72?.36:.88)
   }
  }
 }
 function car(p,i){
  const col=colors[i];
  D(p.x,438,41,'#02061d94',6);
  // Supersonic neon twin-ribbon trail
  if(p.superTrail.length>1){
   c.save();c.lineCap='round';
   for(let j=1;j<p.superTrail.length;j++){
    const a=p.superTrail[j-1],pt=p.superTrail[j],f=pt.life/pt.max;
    c.globalAlpha=f*.72;
    L(pt.hot?gold:col,f*9+2,a.x,a.y-4,pt.x,pt.y-4);
    L('#ffffff',f*3.2,a.x,a.y-4,pt.x,pt.y-4);
    L(col,f*6+1.5,a.x,a.y+7,pt.x,pt.y+7)
   }
   c.restore()
  }
  for(let j=0;j<p.wake.length;j++){
   const [x,y]=p.wake[j];
   D(x,y,j*1.6+8,col+'45',j*1.25+6)
  }
  const angle=p.spin?(1-p.spin/spinTime)*Math.PI*2:-clamp(-p.v/925,-.22,.44);
  at(p.x,p.y,p.face*angle,()=>{
   if(p.spin){
    D(0,0,44,col+'33',44,col,2);
    c.beginPath();c.arc(0,0,46,.3,3.75);
    c.lineWidth=5;c.strokeStyle=p.reset?gold:'#fff';c.stroke()
   }
   c.scale(p.face,1);
   // Supersonic Mach-cone chevron wave when blasting fast
   if(Math.hypot(p.u,p.v)>395||p.spin){
    c.save();c.globalAlpha=.55;
    L('#ffffffcc',2.5,24,-28,54,0,24,22);
    L(col,3.5,14,-24,46,0,14,19);
    c.restore()
   }
   if(p.fire){
    for(const x of [-29,23]){
     P('#ff5a32',x-8,6,x+9,6,x,60+8*Math.sin(t*55));
     P('#fff59b',x-5,10,x+6,10,x,42+8*Math.sin(t*78))
    }
    P(col,-33,-7,-96,0,-33,5)
   }
   P(ink,-42,9,-46,-16,-28,-14,-18,-25,9,-25,26,-13,45,-8,46,9);
   P(G(-20,7,'#ffffff',col,i?'#ca2539':'#1067df'),-40,6,-43,-13,-25,-11,-17,-22,8,-22,24,-10,42,-6,44,6);
   P(ink,-18,-11,-14,-19,5,-19,16,-10);
   L('#fff',2,-4,-18,1,-12);
   R(34,-4,9,5,'#fffdca');R(-43,-6,6,6,'#ff374a');
   P('#fff',-11,-6,11,-6,5,0,-16,0);
   for(const x of [-27,26])at(x,10,p.roll*p.face,()=>{
    D(0,0,12,ink,12,'#bebadf',1.5);D(0,0,7,col);L(ink,4,-5,0,5,0);D(0,0,3,'white')
   })
  });
  if(p.air&&!p.spin){
   rr(c,p.x-25,p.y-38,50,5,2,ink);
   if(p.jet>0)rr(c,p.x-25,p.y-38,50*p.jet,5,2,col);
   if(p.flip)at(p.x,p.y-45,0,()=>{
    c.scale(p.face,1);
    P(gold,-9,-4,2,-4,2,-8,12,0,2,8,2,4,-9,4)
   })
  }
 }
 function drawBallIndicator(){
  if(pause>0)return;
  // Ground drop-zone target circle beneath the ball
  const elev=clamp((floor-rad-b.y)/320,0,1);
  D(b.x,floor,24+elev*16,'#ffffff16',6+elev*3,'#ffffff99',1.8);
  D(b.x,floor,Math.max(4,20*(1-elev*.75)),last<0?'#ffdc6155':colors[last]+'66',Math.max(1.5,5*(1-elev*.75)));
  // Directional ball-indicator arrow when ball is high!
  if(b.y<245){
   const owners=local?[0,1]:[0];
   for(const idx of owners){
    const p=cars[idx],ang=Math.atan2(b.y-p.y,b.x-p.x);
    const orbit=58+Math.sin(t*12)*3;
    at(p.x+Math.cos(ang)*orbit,p.y+Math.sin(ang)*orbit,ang,()=>{
     P(ink,14,0,-7,-10,-2,0,-7,10);
     P(gold,11,0,-5,-7.5,-1,0,-5,7.5);
     D(-1,0,2.5,'#ffffff')
    })
   }
  }
 }
 function drawGoalBlast(){
  if(!goalBlast)return;
  const f=clamp(goalBlast.age/1.24,0,1),col=goalBlast.col;
  c.save();
  // Full-stadium expanding shockwaves & radial light beams
  for(let k=0;k<3;k++){
   const kf=clamp(f*1.45-k*.14,0,1);
   if(kf<=0||kf>=1)continue;
   c.globalAlpha=(1-kf)*.72;
   D(goalBlast.x,goalBlast.y,kf*920,null,kf*920,k===1?'#ffffff':col,12*(1-kf)+2)
  }
  if(f<.62){
   c.globalAlpha=(1-f/.62)*.55;
   at(goalBlast.x,goalBlast.y,f*.5,()=>{
    for(let r=0;r<12;r++){
     c.rotate(Math.PI/6);
     P(r%2?'#ffffff':col,0,-5,520*f,-26,520*f,26,0,5)
    }
   })
  }
  c.restore();
  // Kinetic Rocket League GOAL! stadium banner
  const pop=f<.16?.6+f/.16*.55:f<.28?1.15-(f-.16)/.12*.15:1;
  at(480,176,0,()=>{
   c.scale(pop,pop);
   rr(c,-210,-46,420,92,22,'#070c26f0',col,4);
   rr(c,-202,-38,404,76,16,null,'#ffffff55',1.5);
   T(goalBlast.label,0,-4,46,col);
   T(scored===0?'BLUE TEAM SCORES!':'ORANGE TEAM SCORES!',0,27,16,'#fff8df')
  })
 }
 function draw(){
  arena();
  drawBallIndicator();
  car(cars[1],1);car(cars[0],0);
  if(pause<=0){
   D(b.x,438,22,'#0f0e38aa',5);
   trail.forEach(([x,y],i)=>D(x,y,3+i*.82,last<0?'#fff6ca29':colors[last]+'30'));
   if(comet>=0){
    const col=colors[comet];
    at(b.x,b.y,Math.atan2(b.v,b.u),()=>{
     const len=Math.min(145,Math.hypot(b.u,b.v)*.15);
     P(col,0,-24,-len,0,0,24);
     P('#fff5bc',0,-17,-len*.78,0,0,17)
    });
    D(b.x,b.y,27,null,27,gold,5);
    if(pulse){
     const r=31+(.33-pulse)*98;
     D(b.x,b.y,r,null,r,'#fffbd6',pulse*10)
    }
   }
   at(b.x,b.y,b.a,()=>{
    D(0,0,24,G(-22,22,'#fff','#fff8bf','#f5a83a'),24,ink,3);
    D(0,0,9,ink);
    for(let i=0;i<5;i++){
     c.rotate(Math.PI*.4);L(ink,1.7,0,0,0,21);P(ink,-8,22,-5,16,5,16,8,22,0,24)
    }
   })
  }
  drawGoalBlast();
  if(ready>0&&pause<=0){
   rr(c,331,108,298,60,25,ink);
   if(!started){
    rr(c,292,301,376,42,15,ink,'#ffdc6188');
    T('Tap jump again in the air to flip',480,323,20,gold)
   }
   T(!started?'DRIVE TO START':'KICKOFF',480,140,started?34:26,'#fff')
  }
 }
 return {update,draw,key,touch,pointer:(type,x,y)=>touch(type,x,y,-1),cancel}
}

// === playink ===
function playink(g){
 const {c,R,D,L,P,G,T,at,ax,ay,pi,tau}=spTools(g);
 const mint='#56ffe1',gold='#ffdc60',pink='#ff597c',sky='#7ccaff';
 // Spawn, portal, ink supply, stars, cutters and permanent rails.
 const levels=[
 [120,800,386,840,[[268,208],[465,273],[670,343]],[],[]],
 [820,130,384,815,[[710,193],[507,259],[285,328]],[[397,182],[590,360]],[]],
 [115,807,398,365,[[221,214],[414,301],[655,360]],[[402,187],[233,376]],[[325,300,835,424]]],
 [100,805,395,885,[[259,170],[478,274],[664,375]],[[319,301],[599,273]],[]],
 [110,805,411,443,[[305,199],[492,265],[711,396]],[[498,386],[685,263]],[[602,407,856,435]]],
 [840,149,294,631,[[747,206],[552,351],[215,311]],[[493,248],[765,350]],[[417,395,106,298]]],
 [220,110,420,1230,[[525,168],[709,269],[319,380]],[[385,277],[165,267]],[[735,155,735,329]]],
 [860,115,403,869,[[652,174],[474,268],[286,381]],[[541,327],[415,193],[270,257],[701,281]],[]],
 [100,843,277,978,[[237,250],[526,383],[769,311]],[[440,273],[686,213],[194,363]],[]],
 [110,863,419,1770,[[626,180],[460,285],[620,394]],[[160,269],[859,238]],[[731,151,731,275],[288,253,288,386]]],
 [120,800,190,350,[[231,212],[483,285],[688,200]],[[321,347],[650,332]],[]],
 [840,144,159,270,[[731,185],[554,271],[320,173]],[[634,111],[401,330],[212,263]],[]],
 [100,854,225,236,[[227,214],[473,346],[764,222]],[[311,154],[348,377],[594,200],[743,338]],[]]
 ];
 const hints=['Trace the dots, then roll','Avoid the red cutters','Blue rails cost no ink','Join ramps at their tips','Launch across the gap','Dive to climb the hill','Use the wall to turn','Thread the cutters','Build up speed to climb','Two turns to the finish','Boost right into a spring','Boost left off a short rail','Dive, then spring over red'];
 let i=0,t=0,points=0,stars=0,lines=[],ghost=[],trail=[],scoreTimer=0,anchor,keyboard=false,dx,dy,
 sx,gx,gy,max,coins,saws,rails,x,y,vx,vy,spin,rolling,elapsed,hits,msg='',delay=0;
 // UI palette for dark drafting bars + high-contrast ink palette for cream sketchbook paper
 const paint=[mint,'#ffb753','#d797ff'],inkPaint=['#144f6e','#eb7315','#8939f6'],names=['Ink','Boost','Spring'];
 const starScale=[64,68,71,76];
 let brush=0,spent=0,forecast=null;
 // Pre-render textured cream sketchbook paper grain & subtle architectural drafting grid once
 let paper=null;
 try{
  if(typeof document!=='undefined'){
   paper=document.createElement('canvas');paper.width=960;paper.height=414;
   const pc=paper.getContext('2d');
   const bg=pc.createLinearGradient(0,0,0,414);
   bg.addColorStop(0,'#fbf5e6');bg.addColorStop(.52,'#f5ebd3');bg.addColorStop(1,'#ecdfc2');
   pc.fillStyle=bg;pc.fillRect(0,0,960,414);
   // Organic paper tooth & fiber grain speckles (deterministic)
   let seed=9137;
   const pr=()=>{seed=(seed*48271)%2147483647;return seed/2147483647};
   for(let n=0;n<2600;n++){
    const px=pr()*960,py=pr()*414,w=1+pr()*2.6,h=.8+pr()*1.4;
    pc.fillStyle=n%3?'rgba(138,112,78,0.055)':'rgba(255,255,255,0.22)';
    pc.fillRect(px,py,w,h)
   }
   for(let n=0;n<240;n++){
    const px=pr()*960,py=pr()*414,len=6+pr()*18,ang=pr()*Math.PI;
    pc.strokeStyle='rgba(154,126,88,0.06)';pc.lineWidth=.8;
    pc.beginPath();pc.moveTo(px,py);pc.lineTo(px+Math.cos(ang)*len,py+Math.sin(ang)*len);pc.stroke()
   }
   // Subtle cyan-blue drafting grid (minor 32px, major 128px)
   for(let x0=0;x0<=960;x0+=32){
    pc.strokeStyle=x0%128===0?'rgba(58,124,178,0.2)':'rgba(74,142,192,0.105)';
    pc.lineWidth=x0%128===0?1.15:.8;
    pc.beginPath();pc.moveTo(x0,0);pc.lineTo(x0,414);pc.stroke()
   }
   for(let y0=8;y0<=414;y0+=32){
    const maj=(y0-8)%128===0;
    pc.strokeStyle=maj?'rgba(58,124,178,0.2)':'rgba(74,142,192,0.105)';
    pc.lineWidth=maj?1.15:.8;
    pc.beginPath();pc.moveTo(0,y0);pc.lineTo(960,y0);pc.stroke()
   }
   // Crisp drafting crosshairs at major intersections + warm notebook margin rule
   pc.strokeStyle='rgba(46,102,150,0.28)';pc.lineWidth=1;
   for(let x0=128;x0<960;x0+=128)for(let y0=136;y0<414;y0+=128){
    pc.beginPath();pc.moveTo(x0-4,y0);pc.lineTo(x0+4,y0);pc.moveTo(x0,y0-4);pc.lineTo(x0,y0+4);pc.stroke()
   }
   pc.strokeStyle='rgba(214,96,108,0.2)';pc.lineWidth=1.4;
   pc.beginPath();pc.moveTo(42,0);pc.lineTo(42,414);pc.stroke();
   // Soft warm paper edge shadow vignette
   const topV=pc.createLinearGradient(0,0,0,22);topV.addColorStop(0,'rgba(76,58,36,0.14)');topV.addColorStop(1,'rgba(76,58,36,0)');
   pc.fillStyle=topV;pc.fillRect(0,0,960,22);
   const botV=pc.createLinearGradient(0,392,0,414);botV.addColorStop(0,'rgba(76,58,36,0)');botV.addColorStop(1,'rgba(76,58,36,0.15)');
   pc.fillStyle=botV;pc.fillRect(0,392,960,22)
  }
 }catch{paper=null}
 const placed=n=>n&&lines.some(l=>l.kind===n);
 function choose(n){
  if(rolling)return;
  if(placed(n)){note('Undo to reuse '+names[n]);return}
  brush=n;delay=0;g.fx('click')
 }
 function reset(clear=false){
  [sx,gx,gy,max,coins,saws,rails]=levels[i];
  spent=0;forecast=null;
  if(clear){brush=0;lines=[];ghost=[];dx=sx-33;dy=158}
  if(rolling&&!clear)ghost=trail;
  x=sx;y=102;vx=vy=spin=elapsed=0;hits=new Set();rolling=false;anchor=null;trail=[];
  delay=0
 }
 reset(true);
 const length=([a,b,u,v])=>Math.hypot(u-a,v-b);
 const ink=()=>Math.max(0,max-lines.reduce((s,l)=>s+length(l),0));
 function aim(a,b){
  dx=clamp(a,6,954);dy=clamp(b,65,459);
  for(const [h,k,m,n] of [...rails,...lines]){
   for(const [u,v] of [[h,k],[m,n]])if(Math.hypot(u-dx,v-dy)<14){dx=u;dy=v;return}
  }
 }
 function draft(){
  const [a,b]=anchor,k=Math.min(1,ink()/Math.max(.01,Math.hypot(dx-a,dy-b)));
  return Object.assign([a,b,a+k*(dx-a),b+k*(dy-b)],{kind:brush})
 }
 function note(s){msg=s;delay=2.2}
 function pen(){
  if(!anchor){
   if(ink()<6){note('Out of ink • undo a line');return}
   anchor=[dx,dy];delay=0
  }else{
   let l=draft();
   if(length(l)>=6){lines.push(l);brush=0;forecast=null;g.fx('click');dx=l[2];dy=l[3]}
   anchor=null
  }
 }
 function key(k){
  if(scoreTimer)return;
  if(k==='KeyB'){
   let n=(brush+1)%3;
   while(placed(n))n=(n+1)%3;
   choose(n)
  }
  if(k==='KeyC'){reset(true);g.fx('click')}
  if(k==='KeyZ'||k==='Backspace'){
   if(!anchor){reset();brush=lines.pop()?.kind||0}else anchor=null;
   g.fx('click')
  }
  if(k==='Enter'){
   if(rolling){reset();return}
   if(anchor)pen();
   if(!lines.length){note('Draw a ramp first');return}
   rolling=true;delay=0;g.fx('jump')
  }
  if(k==='Space'&&!rolling){keyboard=true;pen()}
 }
 function pointer(type,a,b,btn){
  if(scoreTimer)return;
  if(type==='down'){
   keyboard=false;
   if(btn===2){key('KeyZ');return}
   if(b>=469){
    if(a<460)choose(a<142?0:a<291?1:2);
    else key(a<606?'KeyZ':a<743?'KeyC':'Enter');
    return
   }
   if(rolling)return;
   anchor=null;aim(a,b);pen()
  }else if(!keyboard&&anchor){
   aim(a,b);if(type==='up')pen()
  }
 }
 function cancel(){anchor=null}
 function fail(s){
  g.fx('hit');g.burst(x,y,pink,14);g.shake(2);g.ring?.(x,y,pink,56);reset();note(s)
 }
 // Resolve circle against a finite capsule, keeping tangential momentum.
 function contact(l,preview){
  let [a,b,u,v]=l;
  let h=u-a,k=v-b,q=clamp(((x-a)*h+(y-b)*k)/(h*h+k*k),0,1);
  let nx=x-a-q*h,ny=y-b-q*k,d=Math.hypot(nx,ny);
  if(d>=19)return;
  if(d<.001){nx=0;ny=-1}else{nx/=d;ny/=d}
  x+=nx*(19-d);y+=ny*(19-d);
  let vn=vx*nx+vy*ny;
  if(vn<0){vx-=nx*vn;vy-=ny*vn}
  if(!l.kind||(spent&l.kind))return;
  spent|=l.kind;
  if(l.kind===1){
   // The drawing direction determines the drive, even on level ground.
   vx=510*h/length(l);vy=510*k/length(l)
  }else{
   // Preserve the approach speed and steer by tilting the pad.
   vy=-415;vx=clamp(vx+260*nx,-650,650)
  }
  if(!preview){
   g.fx('jump');g.burst(x,y,inkPaint[l.kind],18);g.ring?.(x,y,paint[l.kind],78);
   g.note?.(l.kind===1?74:81,.2,'triangle',.26);g.hitstop?.(.018);
   g.popup(x,y-23,names[l.kind]+'!',inkPaint[l.kind])
  }
 }
 function stepBall(dt,track,preview=false){
  vy+=680*dt;x+=vx*dt;y+=vy*dt;
  for(let n=0;n<2;n++){
   for(let l of track)contact(l,preview);
   for(let l of rails)contact(l,preview)
  }
 }
 // Run the same fixed steps as the real roll, caching until the pencil moves.
 function predict(){
  const d=anchor&&draft(),id=d?[...d,brush].join(','):'';
  if(forecast&&forecast.id===id)return forecast;
  const track=d&&length(d)>=6?[...lines,d]:lines;
  const saved=[x,y,vx,vy,spent],dots=[],stars=new Set();
  let result=0;
  for(let n=0;n<1800;n++){
   stepBall(1/120,track,true);
   if(y>475||x<-16||x>976)break;
   if(saws.some(([a,b])=>Math.hypot(x-a,y-b)<39)){result=-1;break}
   coins.forEach(([a,b],j)=>{if(Math.hypot(x-a,y-b)<35)stars.add(j)});
   if(Math.hypot(x-gx,y-gy)<39){result=stars.size?1:-1;break}
   const last=dots[dots.length-1];
   if(!last||Math.hypot(last[0]-x,last[1]-y)>14)dots.push([x,y,spent]);
   if(n>150&&Math.abs(vx)+Math.abs(vy)<.01)break
  }
  forecast={id,dots,stars,result,end:[x,y]};
  [x,y,vx,vy,spent]=saved;
  return forecast
 }
 function update(dt){
  t+=dt;delay-=dt;
  if(scoreTimer){
   scoreTimer=Math.max(0,scoreTimer-dt);
   if(!scoreTimer){
    if(i===levels.length-1){g.over('Sketchbook filled',stars+' of '+levels.length*3+' stars');return}
    i++;reset(true)
   }
   return
  }
  if(!rolling){
   if(ax()||ay()){
    keyboard=true;
    let speed=(g.down('ShiftLeft')||g.down('ShiftRight')?75:300)*dt;
    dx=clamp(dx+ax()*speed,6,954);dy=clamp(dy+ay()*speed,65,459)
   }
   return
  }
  elapsed+=dt;
  stepBall(dt,lines);spin+=vx*dt/15;
  const dist=(a,b)=>Math.hypot(x-a,y-b);
  if(!trail.length||dist(...trail[trail.length-1])>9)trail.push([x,y]);
  for(const [a,b] of saws)if(dist(a,b)<39)return fail('Give the blades room');
  for(let j=0;j<3;j++){
   if(!hits.has(j)&&dist(...coins[j])<35){
    hits.add(j);
    const midi=starScale[Math.min(3,hits.size-1)];
    g.fx('score');g.burst(...coins[j],gold,16);g.ring?.(coins[j][0],coins[j][1],'#f59e0b',66);
    // Ascending harmonic chimes for each star grabbed
    g.note?.(midi,.34,'sine',.32);g.note?.(midi+12,.18,'triangle',.16)
   }
  }
  if(dist(gx,gy)<39){
   if(!hits.size)return fail('Collect a star to enter');
   const bonus=300+hits.size*150+Math.round(ink()*.25);
   if(hits.size===3)g.medal(0);
   if((spent&1)&&ink()>=max/2)g.medal(1);
   if(spent===3&&hits.size===3)g.medal(2);
   points+=bonus;stars+=hits.size;g.score(points);
   g.fx('clear');g.burst(gx,gy,'#14b8a6',35);g.ring?.(gx,gy,'#14b8a6',118);g.flash?.(mint,.22);
   g.chord?.([64,68,71,76],.5,'triangle',.26);
   g.popup(gx,gy-32,'+'+bonus,'#0f766e');
   rolling=false;scoreTimer=1.4;return
  }
  if(y>475||x<-16||x>976||elapsed>15)return fail(elapsed>15?'Try a steeper slope':'Adjust the ramp & retry')
 }
 function draw(){
  c.lineJoin=c.lineCap='round';
  // Textured cream sketchbook paper with subtle drafting grid
  if(paper)c.drawImage(paper,0,56);
  else{
   R(0,56,960,414,G(56,470,'#fbf5e6','#f3e8ce'));
   for(let j=0;j<960;j+=32)L('#4a8ec01c',1,j,56,j,470);
   for(let j=64;j<470;j+=32)L('#4a8ec01c',1,0,j,960,j)
  }
  function star(a,b,r,lit){
   at(a,b,0,()=>{
    let p=[];
    for(let j=0;j<10;j++){
     const k=j%2?r*.54:r;
     p.push(k*Math.sin(j*pi/5),-k*Math.cos(j*pi/5))
    }
    if(lit){
     D(0,3,r*.85,'rgba(120,76,20,0.16)',r*.55);
     c.shadowColor='#f59e0b';c.shadowBlur=10
    }
    P(lit?G(-r,r,'#fff8b8','#facc15','#e67e22'):'#9aa3b8',...p);
    c.shadowBlur=0;L(lit?'#7c3d0c':'#626c84',2,...p,0,-r);
    if(lit)D(-r*.18,-r*.2,r*.18,'#ffffffcc')
   })
  }
  function ramp(l,col){
   let [a,b,u,v]=l;
   const used=l.kind&&(spent&l.kind);
   const strokeCol=l.kind?(used?'#8b8f9c':inkPaint[l.kind]):col;
   const glowCol=l.kind&&!used?paint[l.kind]:null;
   // Soft graphite paper drop shadow under stroke
   L('rgba(44,36,24,0.18)',13,a+2,b+4,u+2,v+4);
   if(glowCol){
    c.save();c.shadowColor=glowCol;c.shadowBlur=12;
    L(strokeCol,10,...l);c.restore()
   }else L(strokeCol,9.5,...l);
   L('rgba(255,255,255,0.52)',2.2,a,b-2,u,v-2);
   // Glowing animated directional arrows along Boost & Spring ink strokes!
   if(l.kind){
    const size=length(l),ang=Math.atan2(v-b,u-a),step=38;
    const count=Math.max(1,Math.floor(size/step));
    at(a,b,ang,()=>{
     if(l.kind===1){
      // Flowing high-speed amber boost chevrons gliding in exact drag direction
      const flow=used?0:(t*2.4)%1;
      for(let j=0;j<count;j++){
       const f=(j+flow)/count,m=clamp(f*size,14,size-14);
       const alpha=used?.45:Math.sin(f*pi)*.85+.15;
       c.save();c.globalAlpha=alpha;
       L('#5c2408',7.5,m-6,-7,m+3,0,m-6,7);
       L(used?'#b0b4c0':'#fff3b0',3.2,m-6,-7,m+3,0,m-6,7);
       c.restore()
      }
     }else{
      // Pulsing upward spring bounce arrows & glowing violet energy coils
      const lift=used?0:Math.abs(Math.sin(t*5.4))*7;
      for(let j=0;j<count;j++){
       const m=size*(j+.5)/count;
       L('#3b1270',6.5,m-11,0,m-5,-5,m+1,5,m+7,-5,m+11,0);
       L(used?'#b0b4c0':'#f0d6ff',2.6,m-11,0,m-5,-5,m+1,5,m+7,-5,m+11,0);
       if(!used){
        c.save();c.globalAlpha=.9-lift/11;
        L('#5b21b6',5.5,m-6,-10-lift,m,-16-lift,m+6,-10-lift);
        L('#f5d0fe',2.5,m-6,-10-lift,m,-16-lift,m+6,-10-lift);
        c.restore()
       }
      }
     }
    })
   }
   for(let z=0;z<4;z+=2)D(l[z],l[z+1],5.5,'#fffdf7',5.5,strokeCol,2.8)
  }
  // Level 1 pencil guide
  if(!i&&!lines.length&&!rolling){
   c.setLineDash([7,11]);L('rgba(20,79,110,0.45)',4,80,166,812,410);c.setLineDash([]);
   D(80,166,9,null,9,'#144f6e',2.5);D(812,410,9,null,9,'#144f6e',2.5)
  }
  // Forecast trajectory dots (high-contrast graphite / color on cream paper)
  const path=!rolling&&!scoreTimer&&(lines.length||anchor)?predict():null;
  if(path){
   for(let [a,b,k] of path.dots){
    const dc=k?inkPaint[k&2?2:1]:'#2c4a6b';
    D(a,b,3.4,dc,3.4,'#fbf5e6cc',1.1)
   }
   if(path.result<0){
    let [a,b]=path.end;L('#dc2626',4,a-7,b-7,a+7,b+7);L('#dc2626',4,a+7,b-7,a-7,b+7)
   }
   for(let j of path.stars)D(...coins[j],26,null,26,'#d97706aa',2.4)
  }else if(!rolling)for(let n=0;n<ghost.length;n+=2)D(...ghost[n],2.2,'rgba(44,62,88,0.28)');
  for(let l of rails)ramp(l,'#1e64b8');
  for(let l of lines)ramp(l,inkPaint[0]);
  if(anchor)ramp(draft(),ink()-length(draft())<1?'#d97706':inkPaint[0]);
  if(!rolling&&!scoreTimer&&keyboard){
   D(dx,dy,12,null,12,'#14253d',2.2);L('#14253d',2,dx-18,dy,dx+18,dy);L('#14253d',2,dx,dy-18,dx,dy+18)
  }
  // Metallic crimson buzzsaw cutters with paper drop shadow
  for(let [a,b] of saws)at(a,b,t*2.4,()=>{
   const p=[];
   for(let j=0;j<24;j++){
    let r=j%2?19:27;p.push(r*Math.cos(j*pi/12),r*Math.sin(j*pi/12))
   }
   D(3,4,25,'rgba(36,24,20,0.18)');
   P('#d62849',...p);L('#6d1028',1.6,...p);
   D(0,0,16,'#64142d',16,'#fda4af',2);D(0,0,6,'#e2e8f0',6,'#331122',1.5)
  });
  coins.forEach(([a,b],j)=>{if(!hits.has(j))star(a,b+3*Math.sin(t*3+j),19,true)});
  if(path?.result===1){
   D(gx,gy,47+Math.sin(t*5)*3,'rgba(20,184,166,0.18)',47+Math.sin(t*5)*3,'#0f766e',2.4)
  }
  // Emerald drafting-compass finish portal
  at(gx,gy,t,()=>{
   c.shadowColor='#14b8a6';c.shadowBlur=12;D(0,0,30,'#0d2638',30,'#14b8a6',4);
   c.shadowBlur=0;
   for(let j=0;j<3;j++){
    c.rotate(tau/3);
    c.beginPath();c.arc(0,0,38,0,1.45);c.strokeStyle='#0f766e';c.lineWidth=3.2;c.stroke()
   }
  });
  L(mint,4,gx-10,gy,gx-3,gy+7,gx+11,gy-8);
  // Gleaming metallic rolling marble with animated spin highlight
  if(!scoreTimer){
   if(rolling)for(let n=1;n<10&&n<trail.length;n++)D(...trail[trail.length-n],(11-n)*.9,'rgba(48,86,124,0.16)');
   let b=y+(rolling?0:Math.sin(t*3)*3);
   // Cast shadow on cream paper
   D(x+3,b+5,15,'rgba(38,30,22,0.22)',13);
   // Metallic chrome-steel body gradient (3D sphere lighting)
   const mg=c.createRadialGradient(x-5,b-6,2,x+1,b+2,17);
   mg.addColorStop(0,'#ffffff');mg.addColorStop(.28,'#e2ecf7');mg.addColorStop(.62,'#7c93ad');mg.addColorStop(.9,'#2c3e55');mg.addColorStop(1,'#537496');
   D(x,b,15.5,mg,15.5,'#1b283a',2);
   // Rotating brushed-steel equatorial band & meridian spin glint inside marble
   at(x,b,spin,()=>{
    c.beginPath();c.arc(0,0,14,0,tau);c.clip();
    c.beginPath();c.moveTo(-17,-3);c.bezierCurveTo(-4,3,4,-3,17,3);
    c.strokeStyle='rgba(255,255,255,0.48)';c.lineWidth=4.2;c.stroke();
    c.beginPath();c.moveTo(-16,6);c.bezierCurveTo(-3,11,5,2,16,7);
    c.strokeStyle='rgba(22,38,58,0.34)';c.lineWidth=2.6;c.stroke();
    D(7,-2,2.6,'rgba(255,255,255,0.72)');D(-7,4,2,'rgba(125,211,252,0.55)')
   });
   // Fixed top-left specular gleam + bottom rim bounce reflection
   at(x-5.5,b-6,-.55,()=>D(0,0,5,'rgba(255,255,255,0.9)',2.7));
   D(x+5,b+7,3.5,'rgba(165,228,255,0.42)',1.8)
  }
  R(0,0,960,56,'#131d33');T('PAGE '+(i+1)+'/'+levels.length,17,29,21,'#fbf5e6','left');
  for(let j=0;j<3;j++)star(180+j*35,28,14,hits.has(j));
  let remain=Math.max(0,ink()-(anchor?length(draft()):0));
  const tip=delay>0?msg:rolling?'Collect a star to enter':brush===1?'Boost in the drag direction':brush===2?'Spring up on contact':path?.result===1?'Ready!  •  '+path.stars.size+' / 3 stars':hints[i];
  T(tip,476,29,21,delay>0?'#ffbac6':brush?paint[brush]:'#fbf5e6');
  T('INK '+Math.ceil(remain),794,29,20,mint,'right');
  rr(c,810,21,130,15,8,'#344066');
  if(remain>0)rr(c,810,21,130*remain/max,15,8,mint);
  R(0,469,960,71,'#131d33');
  for(let j=0;j<3;j++){
   const a=[12,146,295][j],w=[123,138,155][j],active=brush===j&&!rolling;
   const col=placed(j)?'#8e94b8':paint[j];
   rr(c,a,477,w,54,14,active?col:'#202851',col,2);
   T(names[j]+(placed(j)?' ✓':''),a+w/2,505,24,active?'#0e1538':col)
  }
  for(let [a,w,label,col] of [[466,130,'Undo','#2b3560'],[607,126,'Clear','#2b3560'],[744,204,rolling?'Retry':'Roll',mint]]){
   rr(c,a,477,w,54,16,col);T(label,a+w/2,505,24,col===mint?'#102449':'white')
  }
  if(scoreTimer){
   rr(c,317,195,326,137,26,'#131d33f7',mint,2.5);
   T('Level complete!',480,235,30,'#fbf5e6');
   for(let j=0;j<3;j++)star(422+j*58,284,22,j<hits.size)
  }
 }
 return {draw,update,key,pointer,cancel}
}

// === playslingshot ===
function playslingshot(g){
 const {c,R,D,L,P,G,T,at,badge,ax,ay,action,pi}=spTools(g),X=119,Y=349,F=445;
 // Each string describes a tower from the ground up. Capitals are armored.
 const forts=[
 [[655,'rs'],[3,1,1]],[[555,'sr'],[802,'r'],[2,1,1]],
 [[516,'R'],[699,'rsr'],[2,1,1]],[[475,'ss'],[647,'Rr'],[830,'r'],[3,1,1]],
 [[521,'sRr'],[716,'R'],[860,'sr'],[2,1,1]],
 [[439,'RS'],[601,'rrs'],[779,'Rr'],[3,1,1]],
 [[452,'Ss'],[609,'rR'],[774,'SRrr'],[3,1,1]],
 [[425,'sr'],[570,'RsR'],[725,'S'],[866,'Rr'],[2,2,1]],
 [[431,'Rr'],[585,'sRss'],[735,'R'],[878,'rr'],[3,1,1]],
 [[443,'Rsr'],[590,'Ss'],[736,'RRr'],[878,'rRss'],[2,1,2]],
 [[415,'SSr'],[560,'Rr'],[719,'rssR'],[874,'Rr'],[3,1,1]],
 [[421,'RRr'],[577,'SrsR'],[726,'Rr'],[877,'RRRr'],[3,2,1]]
 ];
 const names=['Stone','Bolt','Bomb'],colors=['#f9da90','#5ffcff','#ff9254'];
 let level=0,total=0,bank=0,retries=2,t=0,aim={x:610,y:413},drag=false,sel,ammo,blocks,shots,trail,loose,waves,wait,phase,recoil,initial;
 const moves=['Split into three','Fly straight','Burst now'],hits=new Set();
 let used=false,shards=[],flash=0;
 // Angry Birds upgrades: previous-shot ghost arc, wood splinters, stone dust, slow-mo collapse callouts
 let prevArc=[],currArc=[],prevHit=null,splinters=[],dust=[],callouts=[],slowMo=0,collapseCount=0,collapseRubies=0,lastBannerAt=0;
 const flightRate=()=>!shots||used?1:[.72,.48,.82][sel];
 const gems=()=>blocks.filter(b=>b.kind===2&&b.hp).length;
 function spawnCallout(cx,cy,label,sub,col){
  callouts.push({x:clamp(cx,160,800),y:clamp(cy,120,340),label,sub,col,life:1.15,max:1.15})
 }
 function spawnDebris(x,y,kind){
  if(kind==='wood'){
   const cols=['#f5b563','#d97c36','#8c4322','#ffe2a3'];
   for(let i=0;i<11&&splinters.length<120;i++){
    const ang=rand(0,pi*2),spd=rand(85,295);
    splinters.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-80,a:rand(0,6.28),spin:rand(-13,13),w:rand(8,18),h:rand(2.5,5),col:cols[i%4],life:rand(.45,.88),max:.88})
   }
  }else if(kind==='stone'){
   for(let i=0;i<8&&dust.length<90;i++){
    const ang=rand(0,pi*2),spd=rand(18,95);
    dust.push({x:x+rand(-12,12),y:y+rand(-12,12),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-24,r:rand(9,19),col:i%2?'#d6e2f2':'#96a7bf',life:rand(.42,.82),max:.82})
   }
   for(let i=0;i<7&&splinters.length<120;i++){
    const ang=rand(0,pi*2),spd=rand(90,260);
    splinters.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-70,a:rand(0,6.28),spin:rand(-10,10),w:rand(6,11),h:rand(4,8),col:i%2?'#94add4':'#566698',life:rand(.4,.78),max:.78})
   }
  }else{
   for(let i=0;i<10&&splinters.length<120;i++){
    const ang=rand(0,pi*2),spd=rand(110,320);
    splinters.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-95,a:rand(0,6.28),spin:rand(-14,14),w:rand(7,12),h:rand(4,7),col:i%2?'#ff4089':'#ffc8dc',life:rand(.42,.82),max:.82})
   }
  }
 }
 function load(){
  blocks=[];shots=null;shards=[];used=false;flash=0;trail=[];loose=[];waves=[];phase=wait=recoil=0;drag=false;sel=0;
  prevArc=[];currArc=[];prevHit=null;splinters=[];dust=[];callouts=[];slowMo=0;collapseCount=0;collapseRubies=0;lastBannerAt=0;
  const fort=forts[level];ammo=fort.at(-1).slice();bank=total;
  for(const [x,s] of fort.slice(0,-1)){
   for(let i=0;i<s.length;i++){
    let y=F-i*82,armor=s[i]===s[i].toUpperCase();
    const add=(kind,dx,dy,w,h,metal=false)=>blocks.push({x:x+dx,y:y-dy,w,h,kind,metal,tower:x,row:i,hp:metal?2:1,flash:0});
    for(let d of [-42,42])add(0,d,32,22,64,armor);
    add(1,0,73,123,18,true);
    if(s[i].toLowerCase()==='r')add(2,0,30,33,43);
    else if(!armor)add(3,0,25,35,47)
   }
  }
  initial=gems();aim={x:fort[0][0]-42,y:F-32};
 }
 load();
 function plan(){
  const dx=aim.x-X,dy=aim.y-Y,gravity=[790,360,930][sel];
  let duration=dx/[615,955,500][sel];
  if(sel===2){
   const top=Math.max(73,Math.min(173,aim.y-115));
   duration=Math.sqrt((Y-top)*2/gravity)+Math.sqrt(Math.max(0,aim.y-top)*2/gravity)
  }
  return {x:X,y:Y,vx:dx/duration,vy:dy/duration-gravity*duration/2,gravity,life:0,power:[1,4,1][sel]}
 }
 function fire(){
  if(shots){trigger();return}
  if(phase||wait>0||!ammo[sel])return;
  used=false;hits.clear();shards=[];currArc=[[X,Y]];collapseCount=0;collapseRubies=0;lastBannerAt=0;
  ammo[sel]--;shots=plan();trail=[];recoil=1;g.fx('shoot');g.burst(X,Y,colors[sel],7);g.note?.(57,.1,'triangle',.22)
 }
 // Once per shot the player can change the projectile in flight.
 function split(p,d){
  return {...p,vy:p.vy+d*196,vx:p.vx+d*42,tail:[]}
 }
 function trigger(){
  if(!shots||used)return;
  used=true;flash=.3;
  const p=shots;
  waves.push({x:p.x,y:p.y,life:.4,col:colors[sel],r:48});
  g.ring?.(p.x,p.y,colors[sel],76);
  if(sel===2){impact(p,null);return}
  g.fx('shoot');g.burst(p.x,p.y,colors[sel],12);g.note?.(sel===1?82:74,.14,'triangle',.24);
  if(sel===1){
   p.vy=p.gravity=0;p.vx=1200;p.power++;
  }else{
   shards=[split(p,-1),split(p,1)];
  }
 }
 function blast(x,y,r){
  g.fx('boom');g.shake(5);g.burst(x,y,'#ffb338',27);
  g.ring?.(x,y,'#ffb338',r*1.15);g.flash?.('#ffcf66',.26);g.hitstop?.(.05);g.note?.(40,.28,'sawtooth',.28);
  for(let i=0;i<10&&dust.length<90;i++){
   const ang=rand(0,pi*2),spd=rand(30,130);
   dust.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-35,r:rand(14,26),col:i%2?'#ffbe55':'#5d4a68',life:rand(.42,.82),max:.82})
  }
  waves.push({x,y,col:'#ffcd5a',life:.4,r});
  for(const z of blocks)if(z.hp&&Math.hypot(z.x-x,z.y-y)<r)damage(z,2)
 }
 function score(n){total+=n;g.score(total)}
 function detach(b,dir){
  b.hp=0;collapseCount++;
  if(b.kind===3){
   g.medal(0);score(85);
   g.popup(b.x,b.y,'Keg +85','#fff7ae');
   spawnDebris(b.x,b.y,'wood');
   blast(b.x,b.y,118)
  }else if(b.kind===2){
   collapseRubies++;
   hits.add(b.tower);
   if(sel===1&&used&&hits.size===2)g.medal(2);
   score(250);g.fx('score');g.popup(b.x,b.y,'+250','#ffdfae');g.burst(b.x,b.y,'#ff2b6f',19);
   g.ring?.(b.x,b.y,'#ff4089',76);g.note?.(76+Math.min(12,collapseRubies*4),.2,'triangle',.28);
   spawnDebris(b.x,b.y,'ruby');
   waves.push({x:b.x,y:b.y,life:.4,col:'#ff4089',r:45});
   if(collapseRubies>=2&&collapseRubies>lastBannerAt){
    lastBannerAt=collapseRubies;slowMo=Math.max(slowMo,.48);g.hitstop?.(.038);g.flash?.('#ff85b3',.18);
    spawnCallout(b.x,b.y-55,collapseRubies>=3?'TRIPLE RUBY!':'DOUBLE RUBY!','SLOW-MO CHAIN ×'+collapseCount,'#ff77a8')
   }
  }else{
   score(20);g.burst(b.x,b.y,b.metal?'#b9dfff':'#ffbb69',6);
   spawnDebris(b.x,b.y,b.metal?'stone':'wood');
   loose.push({...b,vx:dir*rand(42,152)+rand(-60,60),vy:rand(-140,-5),a:0,spin:dir*rand(2,6),life:rand(.68,1.08)});
   if((collapseCount===4||collapseCount===8||collapseCount===12)&&collapseCount>lastBannerAt){
    lastBannerAt=collapseCount;slowMo=Math.max(slowMo,.42);g.hitstop?.(.032);g.flash?.('#ffe49a',.14);
    g.note?.(67+collapseCount,.2,'triangle',.24);
    spawnCallout(b.x,b.y-64,collapseCount>=8?'FORTRESS COLLAPSE!':'CHAIN COLLAPSE!','×'+collapseCount+' BLOCKS SHATTERED','#ffdc68')
   }
  }
 }
 function damage(b,n){
  if(!b.hp)return;
  if(b.hp>n){b.hp-=n;b.flash=.16;g.burst(b.x,b.y,'#ffcb73',10);spawnDebris(b.x,b.y,'stone');return}
  detach(b,1);
  if(b.kind<2){
   // An unbalanced lintel falls into the chamber. The failure travels up the stack.
   for(const z of blocks)if(z.hp&&z.tower===b.tower&&z.row>=b.row){
    let delay=.095+(z.row-b.row)*.096+(z.kind===2?.068:0);
    if(!z.fail||z.fail>delay){z.fail=delay;z.dir=b.x>b.tower?1:-1}
   }
  }
 }
 function commitArc(p){
  if(currArc.length>1){prevArc=currArc.slice();prevHit={x:clamp(p.x,0,960),y:Math.min(p.y,F-6)}}
 }
 function impact(p,b){
  if(sel===2){
   const before=gems();
   blast(p.x,p.y,used?148:111);
   if(used&&before-gems()>=2)g.medal(1)
  }else{
   g.shake(2);g.fx('hit');g.burst(p.x,p.y,colors[sel],8);
   if(b){let hp=b.hp;damage(b,p.power);p.power-=hp;if(p.power>0)return}
  }
  p.done=true;
  if(p===shots)commitArc(p);
  if(sel===2){shots=null;wait=.76}
 }
 const shieldY=time=>290+104*Math.sin(time*(1.8+level*.13));
 function move(p,dt,preview=false){
  p.x+=dt*p.vx;p.y+=dt*(p.vy+p.gravity*dt/2);p.vy+=p.gravity*dt;p.life+=dt;
  if(level>=4&&sel!==1&&Math.abs(p.x-321)<23&&Math.abs(p.y-shieldY(t+(preview?p.life:0)))<53)return 'shield';
  return blocks.find(b=>b.hp&&Math.abs(p.x-b.x)<b.w/2+(sel===1?4:11)&&Math.abs(p.y-b.y)<b.h/2+(sel===1?4:11))
 }
 function update(dt){
  const rawDt=dt;
  if(slowMo>0){slowMo=Math.max(0,slowMo-rawDt);dt*=.42}
  dt*=flightRate();t+=dt;flash=Math.max(0,flash-rawDt);recoil=Math.max(0,recoil-rawDt*3);
  if(!phase&&!shots&&(ax()||ay()))target(aim.x+ax()*rawDt*254,aim.y+ay()*rawDt*254);
  for(let b of blocks)if(b.hp){
   b.flash-=dt;
   if(b.fail&&(b.fail-=dt)<=0)detach(b,b.dir)
  }
  for(let q of loose){
   q.life-=dt;q.x+=q.vx*dt;q.vy+=980*dt;q.y+=q.vy*dt;q.a+=q.spin*dt;
   let bot=F-(Math.abs(Math.sin(q.a))*q.w+Math.abs(Math.cos(q.a))*q.h)/2;
   if(q.y>bot){q.y=bot;q.vy=-Math.abs(q.vy)*.29;q.spin*=.79;q.vx*=.8}
  }
  loose=loose.filter(b=>b.life>0);
  for(let i=splinters.length-1;i>=0;i--){
   const s=splinters[i];s.life-=dt;s.x+=s.vx*dt;s.vy+=760*dt;s.y+=s.vy*dt;s.a+=s.spin*dt;
   if(s.y>F-3){s.y=F-3;s.vy=-Math.abs(s.vy)*.32;s.vx*=.72;s.spin*=.65}
   if(s.life<=0)splinters.splice(i,1)
  }
  for(let i=dust.length-1;i>=0;i--){
   const d=dust[i];d.life-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.95;d.vy*=.95;d.r+=22*dt;
   if(d.life<=0)dust.splice(i,1)
  }
  for(let i=callouts.length-1;i>=0;i--){
   const k=callouts[i];k.life-=rawDt;k.y-=18*rawDt;
   if(k.life<=0)callouts.splice(i,1)
  }
  waves=waves.filter(w=>(w.life-=dt)>0);
  if(shots){
   for(const p of [shots,...shards]){
    if(p.done)continue;
    const tail=p.tail||trail;tail.push([p.x,p.y]);if(tail.length>22)tail.shift();
    if(p===shots){
     const lastPt=currArc[currArc.length-1];
     if(!lastPt||Math.hypot(p.x-lastPt[0],p.y-lastPt[1])>=22)currArc.push([p.x,p.y])
    }
    let b=move(p,dt);
    if(b==='shield'){g.popup(321,p.y,'Blocked!','#a3ffff');impact(p,null)}
    else if(b||p.y>=F-9)impact(p,b);else if(p.x>994){p.done=true;if(p===shots)commitArc(p)}
   }
   if(shots&&shots.done&&shards.every(z=>z.done)){shots=null;wait=.76}
  }else if(wait>0&&(wait-=rawDt)<=0){
   if(phase){
    if(phase===1&&++level===forts.length){g.over('Crown claimed!','All 12 fortresses fell');return}
    if(phase===2){total=bank;g.score(total);retries--}
    load()
   }else if(!gems()){
    phase=1;wait=1.36;g.fx('clear');g.chord?.([60,64,67,72],.42,'triangle',.24);score(500+100*ammo.reduce((a,b)=>a+b))
   }else if(!ammo.some(Boolean)){
    if(!retries){g.over('Out of ammo','Reached fort '+(level+1)+' of 12');return}
    phase=2;wait=1.63
   }else if(!ammo[sel])sel=ammo.findIndex(Boolean)
  }
 }
 function target(x,y){aim={x:clamp(x,268,927),y:clamp(y,96,F-11)}}
 function choose(i){if(!shots&&!phase&&wait<=0&&ammo[i]){sel=i;g.fx('click')}}
 function key(k){
  if(action(k))fire();else if(/^Digit[123]$/.test(k))choose(+k.slice(-1)-1)
 }
 function pointer(type,x,y){
  if(type==='down'){
   if(shots){trigger();return}
   if(y>466){choose(Math.floor((x-17)/168));return}
   if(!shots&&!phase&&wait<=0&&x>=233){drag=true;target(x,y)}
  }else if(type==='move'&&!shots&&!phase&&x>233&&y<466)target(x,y);
  else if(type==='up'&&drag){drag=false;if(x>233&&y<466){target(x,y);fire()}}
 }
 const cancel=()=>{drag=false};
 function ruby(x,y,s){
  at(x,y,0,()=>{
   c.scale(s,s);D(0,0,26,'#ff387a37');
   P('#710738',-21,-7,-11,-21,11,-21,21,-7,0,23);
   P('#ff557a',-18,-7,-10,-18,10,-18,18,-7,0,18);
   P('#ffc8dc',-18,-7,-10,-18,-6,-7,0,18);
   P('#ba0845',18,-7,7,-7,0,18);
   P('#ff004a',-6,-7,0,18,7,-7);P('#fff1ef',-6,-7,0,-18,7,-7);
   L('#fff5e6',2,-10,-16,-10,-6);L('#fff5e6',2,-15,-11,-5,-11)
  })
 }
 function block(b,a=0){
  if(b.kind===3){
   at(b.x,b.y,0,()=>{
    D(0,0,29+2*Math.sin(t*6),'#ffb34246');
    L('#582849',4,0,-14,3,-25,9,-27);
    D(10,-27,5+Math.sin(t*16),'#ff9823');D(10,-27,3,'#ffffa3');
    rr(c,-17,-19,34,42,8,'#d53d1d','#4d1d35',3);
    R(-12,-16,5,36,'#f57826');R(9,-16,5,36,'#9a2941');
    for(const y of [-15,11])rr(c,-19,y,38,7,3,'#ffce60','#5a2444',2);
    P('#fff8b5',1,-7,9,-7,3,0,8,0,-4,10,-1,3,-7,3)
   });return
  }
  if(b.kind===2){ruby(b.x,b.y+2*Math.sin(3*t+b.x),1);return}
  at(b.x,b.y,a,()=>{
   let w=b.w/2,h=b.h/2,m=b.metal;
   rr(c,-w,-h,w*2,h*2,3,m?'#566698':'#a3522a','#301f42',3);
   rr(c,-w+1,-h+1,w*2-4,h*2-6,2,m?'#94add4':'#ea9543');
   L(m?'#daeeff':'#ffe49a',2,-w+2,h-6,-w+2,-h+2,w-2,-h+2);
   if(!b.kind){
    L(m?'#7387b0':'#b7622c',2,3,-h+8,1,1,4,h-8);
    for(let v of [-24,24]){R(-w,v-4,w*2,8,'#4c4058');D(0,v,2,'#ffc562')}
   }else for(let i=-30;i<60;i+=30)L('#6378a5',2,i,-8,i,8);
   if(m&&b.hp===1)L('#30233b',3,-w,-h*.5,-1,-3,-5,h*.45,5,h);
   if(b.flash>0)R(-w,-h,w*2,h*2,'#ffde86b0')
  })
 }
 function missile(x,y,i,a=0,s=1){
  at(x,y,a,()=>{
   c.scale(s,s);
   if(i===1){
    L('#204153',8,-24,0,7,0);L('#b9fff8',4,-24,0,7,0);
    P('#3ce7f1',-15,0,-26,-9,-34,-9,-29,0,-34,9,-26,9);
    P('#91ffff',-4,-10,14,0,-4,10);P('#fff',-4,-10,14,0,-4,0)
   }else{
    if(i===2){L('#ffc875',4,4,-9,8,-19,14,-19);D(15,-19,4,'#ff7a3d')}
    D(0,0,14,'#211738');D(-1,-1,12,i?'#542e54':'#9a7566');D(-3,-4,8,i?'#a44a57':'#d8af86');
    D(-5,-6,3,'#ffefcb');if(i)L('#ff983a',4,-9,8,8,-8)
   }
  })
 }
 function draw(){
  c.lineCap='round';
  R(0,0,960,540,G(0,445,level>7?'#25244c':'#544193','#bc6294','#ffac72','#ffe08a'));
  for(let j=0;j<47;j++)D((j*217)%967,12+j*49%186,1.2,'#fff6db96');
  D(286,238,87,'#ffca834a');D(286,238,60,'#ffdf9f');D(286,238,55,'#fff2bf');
  for(let j=0;j<11;j++)D((j*173+t*4)%1200-100,100+j*53%213,75,'#fff4ca38',3+j%5);
  for(let k=0;k<2;k++)for(let j=0;j<11;j++){
   let x=107*j-60*k,y=203+64*k+(j*63+41*k)%114;
   P(k?'#745083':'#b16591',x-190,445,x,y,x+159,445);
   if(!k)P('#ffbc9677',x-41,y+(445-y)*.215,x,y,x+31,y+(445-y)*.195,x+5,y+21,x-20,y+44)
  }
  for(let j=0;j<23;j++){
   let x=j*47,h=45+(j*19%54);
   if(j%5===1){R(x,410-h,28,h,'#4c3a6a');P('#4c3a6a',x-5,410-h,x+14,365-h,x+33,410-h);R(x+12,421-h,4,10,'#ffa977')}
   D(x,424,79,'#4c3a6a',42+j%9);
  }
  for(let j=0;j<74;j++){let x=j*14;P('#332950',x-19,446,x,370+j*23%57,x+19,446)}
  R(0,F,960,100,'#191832');R(0,F,960,16,'#964656');R(0,F,960,6,'#ffae58');
  for(let j=0;j<57;j++)P('#e27042',j*17,451,j*17+19,451,j*17+4,455+(j*7)%9);
  if(level>=4){
   let y=shieldY(t);
   L('#8af4ff50',3,321,153,321,F);
   at(321,y,0,()=>{
    P('#272556',-15,-35,0,-49,15,-35,15,35,0,49,-15,35);
    P('#36c0ea',-11,-33,0,-43,11,-33,11,33,0,43,-11,33);
    P('#224383',-7,-25,0,-34,7,-25,7,25,0,34,-7,25);
    P('#baffff',-5,0,0,-13,5,0,0,13);
   });
   badge('Time the shield or pierce with a bolt',341,330,'#adffff')
  }
  // Signature Angry Birds previous-shot dotted white ghost trajectory arc
  if(prevArc.length>1){
   c.save();
   for(let j=1;j<prevArc.length;j++){
    const [gx,gy]=prevArc[j],r=j%3===0?4.2:2.6;
    D(gx,gy,r,'rgba(255,255,255,0.68)',r,'rgba(36,22,56,0.38)',1.1)
   }
   if(prevHit){
    D(prevHit.x,prevHit.y,8,'rgba(255,255,255,0.22)',8,'rgba(255,255,255,0.58)',1.6);
    L('rgba(255,255,255,0.68)',2,prevHit.x-4,prevHit.y-4,prevHit.x+4,prevHit.y+4);
    L('rgba(255,255,255,0.68)',2,prevHit.x+4,prevHit.y-4,prevHit.x-4,prevHit.y+4)
   }
   c.restore()
  }
  for(let b of blocks)if(b.hp){
   if(b.kind===1){
    for(let d of [-54,-36,36,54])rr(c,b.x+d-7,b.y-20,14,12,2,'#93a9d4','#362445',2);
    if(!blocks.some(z=>z.hp&&z.tower===b.x&&z.row>b.row)){
     L('#37244e',4,b.x,b.y-10,b.x,b.y-54);
     P('#f23b60',b.x,b.y-53,b.x+41,b.y-49+3*Math.sin(5*t),b.x+29,b.y-41,b.x+41,b.y-33,b.x,b.y-34);D(b.x,b.y-55,4,'#ffe49e')
    }
   }
   block(b)
  }
  for(let q of loose){c.globalAlpha=clamp(q.life*2,0,1);block(q,q.a)}c.globalAlpha=1;
  // Stone-dust clouds & wood-splinter / crystal debris bursts
  for(const d of dust){
   c.save();c.globalAlpha=clamp(d.life/d.max*.68,0,1);
   D(d.x,d.y,d.r,d.col);c.restore()
  }
  for(const s of splinters){
   at(s.x,s.y,s.a,()=>{
    c.globalAlpha=clamp(s.life/s.max*1.4,0,1);
    R(-s.w/2,-s.h/2,s.w,s.h,s.col);
    c.strokeStyle='#2b1730aa';c.lineWidth=1;c.strokeRect(-s.w/2,-s.h/2,s.w,s.h)
   })
  }
  for(let w of waves){c.globalAlpha=w.life*2.5;let r=w.r*(1-w.life*2.5);D(w.x,w.y,r,'#ffde752a',r,w.col,6)}c.globalAlpha=1;
  // Angry Birds wooden Y-fork slingshot with taut elastic rubber bands stretching from both forks
  const aiming=!shots&&wait<=0&&!phase&&ammo[sel]>0;
  const planShot=aiming?plan():null;
  const forkBackX=104,forkBackY=342,forkFrontX=134,forkFrontY=346;
  let pouchX=X,pouchY=Y+10,launchAng=0;
  if(aiming&&planShot){
   launchAng=Math.atan2(planShot.vy,planShot.vx);
   const spd=Math.hypot(planShot.vx,planShot.vy)||1,pull=clamp(spd*.044,24,52);
   pouchX=X-planShot.vx/spd*pull;pouchY=Y-planShot.vy/spd*pull
  }else if(recoil>0){
   const snap=Math.sin(recoil*16)*recoil*26;
   pouchX=X+snap;pouchY=Y-Math.abs(snap)*.2
  }
  const timber=(...p)=>{L('#341e37',18,...p);L('#9e4e26',13,...p);L('#e89948',5,...p)};
  const band=(x1,y1,x2,y2,w)=>{
   L('#291021',w+4,x1,y1,x2,y2);L('#7a2233',w,x1,y1,x2,y2);L('#cc5a62',Math.max(1.5,w*.32),x1,y1-1,x2,y2-1)
  };
  const stretch=Math.hypot(pouchX-X,pouchY-Y),bandW=clamp(8.5-stretch*.05,5,8.5);
  // Slingshot rocky hillock plinth + Back wooden fork prong
  D(119,F+4,48,'#56324d',16);D(119,F+2,38,'#7b4658',11);
  timber(119,394,forkBackX,forkBackY);
  // Back elastic rubber band
  band(forkBackX,forkBackY,pouchX,pouchY,bandW);
  // Leather slingshot pouch + loaded projectile cradled inside
  if(aiming&&planShot){
   at(pouchX,pouchY,launchAng,()=>{
    rr(c,-17,-11,22,22,7,'#56241c','#26111c',2.5);
    L('#b36b43',2,-13,-7,-13,7)
   });
   missile(pouchX,pouchY,sel,launchAng)
  }else{
   rr(c,pouchX-9,pouchY-7,18,14,5,'#56241c','#26111c',2)
  }
  // Front elastic rubber band stretching OVER the projectile to the front fork
  band(pouchX,pouchY,forkFrontX,forkFrontY,bandW);
  // Front wooden fork prong & trunk + leather cross-wrap
  timber(119,F-2,119,394,forkFrontX,forkFrontY);
  rr(c,110,388,18,14,4,'#4d2229','#220e1e',2);L('#d88946',2,112,395,126,395);
  if(shots){
   // Forecast the secondary action at the current point along the arc.
   const p=shots;
   if(!used){
    if(sel===2){
     D(p.x,p.y,148,'#ffb03425',148,'#ffedb7d9',2);
     for(const b of blocks)if(b.hp&&b.kind>=2&&Math.hypot(b.x-p.x,b.y-p.y)<148)
      D(b.x,b.y,25,null,25,'#ffe89b',3)
    }else if(sel===1){
     L('#21355873',6,p.x,p.y,960,p.y);
     for(let x=p.x+16;x<960;x+=20)L('#86ffff',3,x,p.y,x+9,p.y)
    }else for(let d of [-1,0,1]){
     const q=split(p,d);q.life=0;
     for(let i=1;i<165;i++){
      if(move(q,1/120,true)||q.y>=F-9||q.x>960){D(q.x,q.y,6,'#ffe6a9a6');break}
      if(i%4===0)D(q.x,q.y,2.5,'#fff2b9c9',2.5,'#633962',1)
     }
    }
   }
   for(let q of [shots,...shards])if(!q.done){
    (q.tail||trail).forEach(([x,y],j)=>D(x,y,(1+j/4)*(shards.length?.7:1),colors[sel]+'a6'));
    missile(q.x,q.y,sel,Math.atan2(q.vy,q.vx),shards.length?.68:1)
   }
  }
  else if(aiming&&planShot){
   let p=planShot,col=colors[sel];
   for(let j=1;j<330;j++){
    const hit=move(p,1/120,true);
    if(hit||p.y>F-9||p.x>955){
     if(hit==='shield'){L('#ffba9c',5,p.x-9,p.y-9,p.x+9,p.y+9);L('#ffba9c',5,p.x+9,p.y-9,p.x-9,p.y+9);break}
     D(p.x,p.y,6,col);if(sel===2)D(p.x,p.y,111,'#ffb03420',111,'#ffdf9fb5',2);break}
    if(j%4===1)D(p.x,p.y,3.2,'#fffde9',3.2,'#69335f',1.2)
   }
   at(aim.x,aim.y,t*.6,()=>{D(0,0,24,null,24,'#fff',2);for(let j=0;j<4;j++){L('#fff',4,18,0,30,0);c.rotate(pi/2)}})
  }
  // Dramatic slow-mo chain-collapse popups
  for(const k of callouts){
   const r=k.life/k.max,pop=r>.84?.7+(1-r)/.16*.42:1;
   at(k.x,k.y,-.05,()=>{
    c.globalAlpha=clamp(r*2.4,0,1);c.scale(pop,pop);
    rr(c,-136,-32,272,62,14,'#18112ef0',k.col,3);
    T(k.label,0,-8,23,k.col);T(k.sub,0,16,13,'#fff4d8')
   })
  }
  badge('FORT  '+Math.min(level+1,12)+' / 12',17,148,'#ffe49a');
  badge((initial-gems())+' / '+initial,176,112,'#fff',16);ruby(196,37,.57);
  badge(retries+' RETRIES',812,131);
  names.forEach((name,i)=>{
   let x=17+i*168,on=i===sel;
   c.globalAlpha=ammo[i]?1:.45;rr(c,x,472,157,54,13,on?'#433453':'#292440',on?colors[i]:'#57416b',on?3:1);
   missile(x+31,500,i,-.32,.79);T(name+' ×'+ammo[i],x+99,500,21,colors[i]);c.globalAlpha=1
  });
  if(shots&&!used){
   rr(c,527,472,416,54,13,'#37294e',colors[sel],3);
   T('Tap or Space  •  '+moves[sel],735,500,22,colors[sel])
  }else if(shots||wait>0){
   if(!phase&&used)T(['Scattershot','Rail bolt','Airburst'][sel],735,500,flash>0?26:21,colors[sel])
  }else{
   T(['Stone splits in three','Level the piercing bolt','Bomb bursts wider'][sel],734,489,21,colors[sel]);
   T('Fire, then tap or press Space again',734,515,18,'#dcc8ec')
  }
  if(phase){
   rr(c,276,193,408,108,19,'#1c173af2','#ffbf75',2);T(phase===1?'Fort conquered!':'Reloading fort',480,228,31,'#ffdc89');
   T(phase===1?'+'+(500+100*ammo.reduce((a,b)=>a+b))+'  •  Clear and spare ammo':'Using 1 retry',480,271,21)
  }
 }
 return {draw,update,pointer,key,cancel}
}

// === playlegion ===
function playlegion(g){
 const {c,R,D,L,P,G,T,at,award}=spTools(g), blue='#47efff', red='#ff705a', gold='#ffda75', dark='#182036';
 const colors=[blue,red],shade=['#1461ac','#ae2e49'], names=['Guard','Bow','Axe','Siege','Mine','Forge'];
 const price=[26,32,34,49], hp=[150,48,81,94], speed=[51,61,75,38], reach=[65,166,69,132], power=[11,13,24,28], delay=[.86,.89,1,1.86];
 const pipCounts=[6,2,3,4];
 let round=0,score=0,clock=0,spent=0,goldNow,bank,level,mine,team,bases,lane=0,plan,wait,arrive,shots,done=false;
 const Y=l=>209+l*144, fee=i=>i<4?price[i]:i===4?54+mine*28:64+level*32;
 let posts,ready,rallyLane,rallyTime;
 // Clash Royale / Age of War VFX: card sweeps, castle damage smoke, breach confetti & fanfare
 const cardSweep=[0,0,0,0,0,0],cardLit=[false,false,false,false,false,false];
 let smoke=[],confetti=[],smokeCD=0,fanfare=0;
 const rallyY=l=>l?236:68, active=l=>rallyLane===l&&rallyTime>0;
 function init(){
   posts=[0,1].map(()=>({owner:-1,claim:-1,time:0}));
   ready=rallyTime=0;rallyLane=-1;smoke=[];confetti=[];fanfare=0;cardSweep.fill(0);cardLit.fill(false);
   round++;team=[];shots=[];goldNow=104+round*6;bank=46+7*round;level=mine=spent=0;wait=0;
   bases=[0,1].map(s=>{let m=s?270+70*round:400;return {s,h:m,hs:m,max:m,x:s?855:105,t:0,flash:0}});
   plan={l:(round-1)%2,k:round===1?0:round-1};arrive=2.8;
 }
 init();
 function spawn(s,l,k){
   // A flag advances the deployment line. Fall back if the enemy is already through.
   const forward=posts[l].owner===s&&!team.some(u=>u.l===l&&u.s!==s&&(s?u.x>543:u.x<417));
   let x=s?845:115;
   if(forward){
     x=s?625:335;
     if(!s)g.medal(0);
     g.burst(x,Y(l)-36,gold,11);g.ring?.(x,Y(l)-22,gold,48)
   }
   // Keep simultaneous purchases from stacking on a single point.
   while(team.some(u=>u.l===l&&u.s===s&&Math.abs(u.x-x)<.05))x+=s?2:-2;
   team.push({x,s,l,k,h:hp[k],hs:hp[k],t:.15,flash:0,swing:0,walk:0});
   g.burst(x,Y(l)-20,colors[s],6)
 }
 function buy(i){
   if(wait||done)return;
   if(i>=4&&(i===4?mine:level)>=2)return;
   if(goldNow<fee(i)){g.popup(80+160*i,445,'Need '+Math.ceil(fee(i)-goldNow),gold);return}
   goldNow-=fee(i);g.fx('click');cardSweep[i]=.42;
   g.note?.(i<4?64+i*3:74,.11,'triangle',.18);
   if(i<4)spawn(0,lane,i);
   else{if(i===4)mine++;else level++;award(80+160*i,430,i===4?'+3 gold/s':'+25% damage')}
 }
 function select(l){if(lane!==l){lane=l;g.fx('click')}}
 function rally(l){
   if(done||wait||ready>0)return;
   if(!team.some(u=>!u.s&&u.l===l)){
     g.popup(217,rallyY(l)+51,'Send troops first',gold);return
   }
   rallyLane=l;rallyTime=5;ready=19;
   for(let u of team)if(!u.s&&u.l===l){
     u.t=Math.min(.1,u.t);g.burst(u.x,Y(l)-32,blue,9)
   }
   g.ring?.(210,Y(l)-24,blue,145);g.flash?.(blue,.14);g.note?.(55,.26,'sawtooth',.2);g.note?.(67,.22,'triangle',.22);
   award(376,Y(l)-23,'RALLY!',blue)
 }
 function capture(dt,l){
   let p=posts[l],s=-1;
   for(let u of team){
     if(u.h<=0||u.l!==l||Math.abs(u.x-480)>84)continue;
     if(s>=0&&u.s!==s){s=-1;break}
     s=u.s
   }
   if(s!==p.claim||s===p.owner){p.claim=s;p.time=0}
   if(s<0||s===p.owner)return;
   p.time+=dt;
   if(p.time>=1.25){
     p.owner=s;p.time=0;
     const y=Y(l)-82;
     if(s){g.popup(480,y,'Enemy outpost',red);g.burst(480,y,red,14);g.ring?.(480,y+24,red,88)}
     else{
       award(480,y,'Forward camp',blue);g.ring?.(480,y+24,blue,96);g.note?.(72,.2,'triangle',.24);
       if(posts[1-l].owner===0)g.medal(1)
     }
   }
 }
 function key(k){
   if(k==='Space')rally(lane);
   if(['ArrowUp','KeyW'].includes(k))select(0);
   if(['ArrowDown','KeyS'].includes(k))select(1);
   if(/^Digit[1-6]$/.test(k))buy(+k[5]-1);
 }
 function pointer(t,x,y){if(t==='down'){if(y<409){
     select(+(y>=232));
     if(x>=116&&x<=308&&y>=rallyY(lane)-4&&y<=rallyY(lane)+52)rally(lane)
   }else buy(clamp(Math.floor(x/160),0,5))}}
 function command(){
   let danger=[0,0],types=[[0,0,0,0],[0,0,0,0]];
   for(let u of team){
     danger[u.l]+=u.s?-u.h/130:u.h/130+u.x/850;
     if(!u.s)types[u.l][u.k]+=u.h/hp[u.k];
   }
   let l=gameRoll()<.2?1-plan.l:+(danger[1]+rand(-.4,.4)>danger[0]);
   let tt=types[l], threat=tt.indexOf(Math.max(...tt)),k=Math.floor(rand(0,4));
   if(tt[threat]&&gameRoll()<.28*round)k=[2,0,1,2][threat];
   if(danger[l]<-.8)k=gameRoll()<.5?1:3;
   plan={l,k};arrive=Math.max(1.3,(price[k]-bank)/(4+2.3*round))
 }
 function hit(a,b,l,d,kind){
   const y=Y(l)-26,x=b.x;
   if(kind>=0)shots.push({x:a.x,y,X:x,k:kind,t:0,s:a.s,arc:kind===1||kind===4?64:kind===3?96:40});
   if(!b.s&&!b.max&&active(l)){
     d*=.55;g.burst(x,y,blue,3)
   }
   b.h-=d;b.flash=.11;
   if(b.s&&b.max&&b.h<=0&&b.h+d>0&&kind===3&&active(l))g.medal(2);
   if(b.max){
     g.burst(x,y,gold,7);g.shake(kind===3?4:2);g.fx('hit');
     if(kind===3)g.ring?.(x,y,gold,74);
     for(let j=0;j<3&&smoke.length<85;j++)smoke.push({x:x+rand(-18,18),y:y+rand(-28,12),vx:rand(-18,18),vy:rand(-52,-22),r:rand(7,14),col:j?'#3a3e54':'#ff9d47',life:rand(.5,.95),max:.95,ember:!j});
     if(b.s){score+=Math.round(d);g.score(score)}
   }else if(b.h<=0){
     g.burst(x,y,colors[b.s],10);
     if(b.s){goldNow+=4;score+=price[b.k];g.score(score);g.popup(x,y,'+4',gold)}
   }
 }
 function update(dt){
   clock+=dt;
   for(let i=0;i<6;i++)cardSweep[i]=Math.max(0,cardSweep[i]-dt);
   for(let i=smoke.length-1;i>=0;i--){
     const p=smoke[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*(p.ember?-2:11);
     if(p.life<=0||p.r<=.5)smoke.splice(i,1)
   }
   for(let i=confetti.length-1;i>=0;i--){
     const p=confetti[i];p.life-=dt;p.x+=p.vx*dt;p.vy+=210*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
     if(p.life<=0)confetti.splice(i,1)
   }
   if(done)return;
   if(wait>0){
     fanfare+=dt;
     if((smokeCD-=dt)<=0&&smoke.length<85){
       smokeCD=.08;
       smoke.push({x:rand(860,948),y:rand(135,280),vx:rand(-14,14),vy:rand(-56,-26),r:rand(12,22),col:gameRoll()<.3?'#ff7838':'#2c3042',life:rand(.9,1.5),max:1.5,ember:gameRoll()<.25})
     }
     wait-=dt;if(wait<=0)init();return
   }
   spent+=dt;
   ready=Math.max(0,ready-dt);rallyTime=Math.max(0,rallyTime-dt);
   for(let l of [0,1])capture(dt,l);
   if(spent>90)for(let b of bases)b.h-=dt*7;
   goldNow+=dt*(8+mine*3);bank+=(4+2.3*round+Math.min(2,spent/40))*dt;
   // Track when cards newly cross affordability to pulse their shine
   for(let i=0;i<6;i++){
     const full=i===4?mine>=2:i===5&&level>=2,nowLit=goldNow>=fee(i)&&!full;
     if(nowLit&&!cardLit[i])cardSweep[i]=Math.max(cardSweep[i],.28);
     cardLit[i]=nowLit
   }
   if((arrive-=dt)<=0&&bank>=price[plan.k]){
     bank-=price[plan.k];spawn(1,plan.l,plan.k);command()
   }
   shots=shots.filter(a=>(a.t+=dt)<.22);
   // Castle damage smoke plumes for damaged keeps
   if((smokeCD-=dt)<=0){
     smokeCD=.11;
     for(let b of bases){
       const pct=b.h/b.max;
       if(pct<.78&&smoke.length<85){
         const heavy=pct<.45,sx=b.s?rand(870,948):rand(12,90),sy=rand(135,280);
         smoke.push({x:sx,y:sy,vx:rand(-12,12),vy:rand(-44,-22),r:rand(heavy?10:6,heavy?18:12),col:heavy?'#292d3e':'#58617a',life:rand(.85,1.45),max:1.45,ember:false});
         if(pct<.42&&gameRoll()<.55)smoke.push({x:sx,y:sy+10,vx:rand(-22,22),vy:rand(-75,-35),r:rand(2.4,4.2),col:pct<.22?'#ff5233':'#ffb84d',life:rand(.45,.85),max:.85,ember:true})
       }
     }
   }
   for(let b of bases){
     b.flash-=dt;b.t-=dt;b.hs+=(Math.max(0,b.h)-b.hs)*Math.min(1,dt*8);
     if(b.t<=0){
       let u=team.filter(v=>v.s!==b.s&&Math.abs(b.x-v.x)<176).sort((a,z)=>Math.abs(b.x-a.x)-Math.abs(b.x-z.x))[0];
       if(u){hit(b,u,u.l,13,4);b.t=.96}
     }
   }
   for(let u of team){
     if(u.h<=0)continue;
     u.hs+=(u.h-u.hs)*Math.min(1,dt*10);
     const haste=!u.s&&active(u.l)?1.45:1;
     u.t-=dt*haste;u.flash-=dt;u.swing-=dt;
     let {x,s,l,k}=u,dir=s?-1:1,b=bases[1-s],dist=(b.x-x)*dir,room=999;
     for(let a of team){
       if(a.l!==l||a===u||a.h<=0)continue;
       let z=(a.x-x)*dir;
       if(a.s!==s&&z<dist){dist=z;b=a}
       if(a.s===s&&z>0&&!(reach[k]<80&&reach[a.k]>80))room=Math.min(room,z);
     }
     if(dist>reach[k]){
       let step=Math.min(speed[k]*dt*haste,Math.max(0,room-24),dist-reach[k]);
       u.x+=step*dir;u.walk+=step/5;
     }else if(u.t<=0){
       let d=power[k]*(s?.88+.06*round:1+.25*level);
       if(k===3&&b.max)d*=3;
       if(k===2&&b.k===0)d*=2;
       if(k===1&&b.k===0)d*=.28;
       if(k===1&&b.k===2)d*=1.8;
       hit(u,b,l,d,k);
       if(k===3)for(let v of team)if(v.h>0&&v.s!==s&&v.l===l&&v!==b&&Math.abs(b.x-v.x)<51)hit(u,v,l,d*.42,-1);
       u.t=delay[k];u.swing=.26;
     }
   }
   team=team.filter(v=>v.h>0);
   if(bases[0].h<=0){done=true;g.flash?.(red,.32);g.over('Keep fallen','Battle '+round+' of 3')}
   else if(bases[1].h<=0){
     score+=Math.ceil(bases[0].h)+500+Math.max(0,900-Math.floor(10*spent));g.score(score);
     g.fx('clear');g.burst(850,196,gold,45);
     g.hitstop?.(.055);g.flash?.(gold,.34);g.ring?.(855,205,gold,265);g.ring?.(855,205,blue,180);
     // Keep-breach brass banner fanfare
     g.chord?.([60,64,67,72],.52,'sawtooth',.2);g.note?.(76,.4,'triangle',.24);
     for(let j=0;j<42;j++)confetti.push({x:rand(180,860),y:rand(70,190),vx:rand(-120,120),vy:rand(-220,-50),a:rand(0,6.28),spin:rand(-9,9),col:[gold,blue,'#ffffff','#ff8a66'][j%4],life:rand(1.4,2.4)});
     if(round===3){done=true;g.over('Three keeps taken','The valley is yours')}else{wait=2.5;fanfare=.01}
   }
 }
 function troop(k,s,t=0,f=0){
   let hue=colors[s], deep=shade[s],white=f>0?'#fff':'#cae3ef';
   if(k===3){
     rr(c,-18,-24,39,15,3,'#86523c',dark,3);
     P(dark,-15,-23,-12,-37,31,-35,31,-23);
     R(-9,-34,39,5,white);R(23,-38,6,18,gold);R(-11,-36,7,15,hue);
     for(let x of [-11,11]){D(x,-9,10,dark);D(x,-9,7,'#a76b37');D(x,-9,3,gold)}
     return
   }
   L(dark,8,-6+Math.sin(t)*4,-4,-4,-18,4,-18,7-Math.sin(t)*4,-4);
   P(deep,-9,-28,-20,-7,6,-14,10,-27);
   rr(c,-11,-28,23,18,5,hue,dark,2);R(-9,-17,20,4,deep);
   if(k===1){D(1,-33,14,deep);P(hue,-13,-31,-17,-47,6,-45,14,-35)}
   else{
     P(hue,-1,-39,3,-51,-10,-53,-18,-44,-7,-47);
     rr(c,-13,-44,27,22,8,white,dark,2);R(-11,-40,23,4,k===2?gold:hue)
   }
   rr(c,-4,-36,19,10,4,dark);R(2,-34,3,4,'#fff');R(10,-34,3,4,'#fff');
   if(k===0){
     L('#eee',4,10,-18,26,-37);
     P(dark,-9,-26,12,-26,12,-10,1,-3,-9,-10);
     P(deep,-7,-24,10,-24,10,-11,1,-6,-7,-11);R(-1,-23,4,14,gold);R(-5,-20,12,4,gold)
   }else if(k===1){
     L('#f7b061',3,14,-37,22,-29,22,-16,14,-7);L('#fff',1,14,-37,10,-21,14,-7);L(gold,2,8,-21,29,-21)
   }else{
     L('#6d351f',5,8,-9,22,-39);
     P(white,14,-40,32,-37,34,-24,18,-30,10,-28)
   }
 }
 function keep(s){
   at(s?960:0,0,0,()=>{
     c.scale(s?-1:1,1);
     let b=bases[s],h=colors[s],deep=shade[s],pct=b.h/b.max;
     // Raise victor's banner when enemy keep is breached
     const flagCol=s&&b.h<=0?blue:h;
     R(54,70,4,77,dark);P(flagCol,56,74,113,76+4*Math.sin(4*clock),99,87,112,100,56,96);D(72,85,6,gold);
     R(0,122,101,234,b.flash>0?'#fff':'#72849d');
     for(let j=0;j<12;j++)for(let i=0;i<4;i++)R(i*33-j%2*16,125+j*19,31,17,'#aec0d35a');
     for(let i=0;i<4;i++)R(i*27,107,18,24,'#d2dfeb');
     R(0,130,106,9,deep);
     for(let l of [0,1]){
       let y=Y(l);
       rr(c,41,y-62,54,62,[24,24,0,0],dark,'#cfdfef',5);
       for(let i=0;i<5;i++)R(48+10*i,y-48,4,24,'#77839c');
       R(0,y-3,106,8,deep);
       if(!s&&l===lane){D(28,y-32,24,blue);T(l?'↓':'↑',28,y-35,33,dark)}
     }
     // Progressive castle battle damage cracks & scorch marks
     if(pct<.7){
       L('#1d192b',3,72,144,58,170,69,192,48,218);
       L('#ff8a3d88',1.4,71,145,58,170)
     }
     if(pct<.38){
       L('#1a1426',4,88,215,60,248,74,284,42,318);
       L('#ff5e33aa',1.8,86,216,61,248,73,283)
     }
     P(deep,7,220,44,220,44,267,25,282,7,267);P(gold,25,228,36,248,25,265,15,248)
   })
 }
 function banner(l){
   const p=posts[l],y=Y(l),col=colors[p.owner]||gold;
   const wave=Math.sin(clock*5+l)*4;
   R(396,y-57,168,52,G(y-57,y-5,col+'00',col+'48'));
   for(let x of [396,564])L(col,3,x,y-11,x,y+2);
   R(477,y-114,6,106,dark);R(479,y-114,2,103,gold);
   P(dark,480,y-114,539,y-112+wave,528,y-95,539,y-80+wave,480,y-77);
   P(col,481,y-111,533,y-109+wave,523,y-95,533,y-83+wave,481,y-80);
   P(dark,501,y-107,511,y-96,501,y-85,491,y-96);
   D(480,y-114,6,gold,6,dark,2);
   if(p.time){
     rr(c,440,y-75,80,9,4,dark);
     R(443,y-73,74*p.time/1.25,5,colors[p.claim])
   }
   if(p.owner>=0){
     const x=p.owner?625:335;
     D(x,y-4,29,col+'55',7,col,2);
     for(let i=0;i<6;i++){
       let a=(i/6+clock*.65)%1;
       R(x+24*Math.sin(i*8),y-7-a*53,3,6,col)
     }
   }
   if(active(l))R(106,y-32,748,27,G(y-32,y-5,'#47efff00','#47efff99'))
 }
 function horn(l){
   const y=rallyY(l),lit=!ready||active(l),col=lit?blue:'#8798b6';
   rr(c,120,y,184,46,11,'#121e39f5',col,2);
   at(145,y+22,-.3,()=>{
     P(gold,-13,-4,-1,-5,10,-13,10,12,-1,4,-13,3);
     R(9,-14,4,28,'#fff3c0');R(-14,-6,4,11,'#fff3c0');
     P(shade[0],-5,3,6,5,5,15,-4,11)
   });
   T(active(l)?'RALLY  '+Math.ceil(rallyTime)+'s':ready?'Rest  '+Math.ceil(ready)+'s':'RALLY',231,y+19,20,lit?'#fff':col);
   rr(c,170,y+33,118,5,2,'#394966');
   R(170,y+33,118*(active(l)?rallyTime/5:1-ready/19),5,col)
 }
 function draw(){
   let sky=['#527dbc','#904775','#252461'][round-1];
   R(0,0,960,387,G(0,240,sky,'#ffa276','#ffe5aa'));
   D(608,123,61,'#ffdfa34a');D(608,123,43,'#fff3bb');
   for(let i=0;i<8;i++){
     let x=(135*i+clock*6)%1100-100;
     D(x,80+i%3*24,65,'#ffffff36',5);D(x+21,75+i%3*24,28,'#ffffff36',7)
   }
   for(let i=0;i<13;i++){
     let x=i*87,y=100+Math.sin(4*i)*32;
     P(i%2?'#645785':'#8d7187',x-142,223,x,y,x+140,223);
     P('#fbd9bb',x-35,y+30,x,y,x+50,y+44,x+9,y+20,x-1,y+25,x-8,y+19)
   }
   R(0,216,960,160,G(216,357,'#433c6d','#96819b'));
   for(let l of [0,1]){
     let y=Y(l);
     for(let i=0;i<58;i++){
       let x=i*17,h=24+(i*49)%43;
       P(l?'#23355b':'#3e4765',x-18,y,x,y-h,x+18,y)
     }
     R(0,y,960,23,'#463550');R(0,y-5,960,12,G(y-5,y+6,lane===l?blue:'#f3c572',lane===l?'#348b9c':'#976044'));
     for(let i=0;i<35;i++)R(i*28,y+8,26,10,'#886978');
     if(l===lane)for(let i=0;i<7;i++){let x=127+i*18+clock*15%18;L('#c1fcff',3,x,y+8,x+5,y+13,x,y+18)}
   }
   for(let l of [0,1])banner(l);
   keep(0);keep(1);
   // Castle damage smoke plumes & embers rising above damaged keeps
   for(const p of smoke){
     c.save();c.globalAlpha=clamp(p.life/p.max*(p.ember?1:.62),0,1);
     D(p.x,p.y,p.r,p.col);c.restore()
   }
   for(let u of team){
     let y=Y(u.l),p=Math.max(0,Math.sin(u.swing*12));
     D(u.x,y,23,'#12122680',5);
     if(!u.s&&active(u.l)){
       D(u.x,y-26,31,'#6eeeff32',32,blue,2);
       for(let j=0;j<3;j++){
         const x=u.x-27-(clock*96+13*j)%22;
         L('#c1ffff',2,x,y-14-j*11,x+14,y-14-j*11)
       }
     }
     at(u.x,y-2*Math.abs(Math.sin(u.walk)),0,()=>{
       c.scale(u.s?-1:1,1);c.translate(p*(u.k===3?-6:7),0);
       troop(u.k,u.s,u.walk,u.flash);
     });
     // Clash-style floating segmented HP pips above troops
     const bw=36,bx=u.x-bw/2,by=y-65,pct=clamp(u.h/hp[u.k],0,1),ghostPct=clamp(u.hs/hp[u.k],0,1),segs=pipCounts[u.k];
     rr(c,bx-2,by-1,bw+4,9,3.5,'#0b1122e6',u.s?'#ff705a88':'#47efff88',1);
     if(ghostPct>pct)R(bx,by+1,bw*ghostPct,5,'#fff5ccaa');
     R(bx,by+1,bw*pct,5,colors[u.s]);
     R(bx,by+1,bw*pct,1.8,'#ffffff66');
     for(let s=1;s<segs;s++)R(bx+bw*s/segs-.6,by,1.2,7,'#0b1122');
     // Mini team level shield pip on left edge
     D(bx-3,by+3.5,4.2,shade[u.s],4.2,'#fff',1)
   }
   // Parabolic arrow-volley trails, axe/sword slashes & siege boulders
   for(let a of shots){
     const p=clamp(a.t/.22,0,1),dx=a.X-a.x,arcH=a.arc||72;
     if(a.k===0||a.k===2){
       let dir=a.s?-1:1,x=a.x+dx*p,y=a.y-42*p*(1-p);
       L(a.k===2?gold:'#fff',4.5*(1-p)+1,a.x+dir*12,y+4,x,y+11,a.X,y+33)
     }else if(a.k===1||a.k===4){
       // Staggered 3-arrow Clash volley with sweeping wind-trail ribbons!
       const col=a.s?'#ff9d8c':'#a8f9ff';
       for(let v=-1;v<=1;v++){
         const vp=clamp(p-Math.abs(v)*.08,0,1),vh=arcH+v*11;
         const ax=a.x+dx*vp,ay=a.y-vh*vp*(1-vp)+v*4;
         const prevP=Math.max(0,vp-.26),px=a.x+dx*prevP,py=a.y-vh*prevP*(1-prevP)+v*4;
         const ang=Math.atan2(ay-py,ax-px);
         c.save();c.globalAlpha=(1-vp*.45)*(v===0?1:.75);
         L(col+'88',2.4,px,py,ax,ay);
         at(ax,ay,ang,()=>{
           L('#ffe8a6',2.2,-11,0,3,0);
           P('#ffffff',5,0,0,-2.6,0,2.6);
           L(colors[a.s],2,-12,-2.6,-8,0,-12,2.6)
         });
         c.restore()
       }
     }else{
       const x=a.x+dx*p,y=a.y-arcH*p*(1-p);
       const prevP=Math.max(0,p-.22),px=a.x+dx*prevP,py=a.y-arcH*prevP*(1-prevP);
       L('#ffb84d88',7,px,py,x,y);
       D(x,y,6.5,'#20253a',6.5,gold,2);D(x-2,y-2,2.4,'#fff4b8')
     }
   }
   R(0,0,960,56,'#15192cf2');
   for(let b of bases){
     let x=b.s?660:20,col=colors[b.s];
     T(b.s?'ENEMY KEEP':'YOUR KEEP',x,19,17,col,'left');T(Math.ceil(Math.max(0,b.h))+' / '+b.max,x+280,19,17,'#fff','right');
     rr(c,x,35,280,10,5,'#40455a');
     if(b.hs>b.h)rr(c,x,35,280*clamp(b.hs/b.max,0,1),10,5,'#fff2bb99');
     rr(c,x,35,280*clamp(b.h/b.max,0,1),10,5,col)
   }
   T(spent>90?'Overtime · −7 HP/s':['Sunrise Pass','Ember Vale','Dusk Citadel'][round-1],480,21,23,gold);T('BATTLE   '+round+'   /   3',480,44,14,'#ffecd4');
   horn(0);horn(1);
   let ay=plan.l?241:74;
   rr(c,694,ay,160,31,10,'#491e39f2',red);
   T(names[plan.k]+'   '+Math.ceil(Math.max(0,arrive))+'s   '+(plan.l?'↓':'↑'),774,ay+16,17,'#fff');
   // Clash Royale style unit deployment card tray
   R(0,376,960,164,'#12172b');R(0,376,960,3,'#35456d');
   T(Math.floor(goldNow)+' GOLD   +'+(8+mine*3)+'/s',17,393,19,gold,'left');
   // Mini elixir/gold fill gauge strip
   rr(c,208,387,120,11,5,'#263050','#ffd97055',1);
   rr(c,209,388,118*clamp((goldNow%50)/50,0,1),9,4,gold);
   T(ready?(rallyTime?'RALLY  ·  '+(rallyLane?'LOWER':'UPPER')+'   +45% speed  /  −45% dmg':'↑ ↓   '+(lane?'LOWER':'UPPER')+' LANE'):'SPACE   Rally '+(lane?'lower':'upper')+' lane',548,393,16,blue);
   T('Attack  '+(100+25*level)+'%',941,393,17,'#fff','right');
   for(let i=0;i<6;i++){
     let x=i*160+5,full=i===4?mine>=2:i===5&&level>=2,cost=fee(i),pct=full?1:clamp(goldNow/cost,0,1),lit=goldNow>=cost&&!full;
     const pop=cardSweep[i]>0?Math.sin(cardSweep[i]/.42*Math.PI)*5:0;
     const cy=414-(lit?3:0)-pop,ch=119,accent=i<4?blue:gold;
     c.save();
     // Card drop shadow + Clash beveled card frame
     rr(c,x+2,cy+4,150,ch,12,'#070a1888');
     rr(c,x,cy,150,ch,12,G(cy,cy+ch,lit?(i<4?'#275f7d':'#7a4c2d'):'#20263f','#141b33'),lit?accent:'#3a4564',lit?2.6:1.6);
     // Cooldown / gold-charge vertical fill sweep rising from bottom when charging!
     if(!lit&&!full){
       c.save();c.beginPath();c.roundRect(x+2,cy+2,146,ch-4,10);c.clip();
       const fh=(ch-4)*pct,fy=cy+ch-2-fh;
       R(x+2,fy,146,fh,i<4?'#47efff26':'#ffda7526');
       R(x+2,fy,146,2.5,accent+'aa');
       c.restore()
     }else if(lit){
       // Top glossy sheen highlight on ready Clash cards
       rr(c,x+4,cy+3,142,20,8,'#ffffff16')
     }
     // Deploy flash sweep diagonal shimmer
     if(cardSweep[i]>0){
       c.save();c.beginPath();c.roundRect(x+2,cy+2,146,ch-4,10);c.clip();
       const sx=x-40+(1-cardSweep[i]/.42)*220;
       P('#ffffff44',sx,cy,sx+28,cy,sx-8,cy+ch,sx-36,cy+ch);
       c.restore()
     }
     // Hotkey badge top-left
     rr(c,x+7,cy+7,24,22,6,'#0d1428',accent+'88',1.2);T(i+1,x+19,cy+18,15,'#fff');
     // Portrait pedestal + art
     D(x+66,cy+56,28,'#0d132888',11);
     at(x+66,cy+55,0,()=>{
       if(i<4)troop(i,0);
       else if(i===4){for(let j=0;j<4;j++){D(0,-10-9*j,20,'#ba6539',8);D(0,-13-9*j,20,gold,7)}}
       else{P('#deefff',-27,-39,23,-39,20,-22,8,-17,11,-9,20,-5,-16,-5,-8,-14,-9,-20);R(-10,-44,34,6,gold)}
     });
     // Ornate Clash Cost Gem badge top-right
     const gx=x+124,gy=cy+23;
     P(dark,gx,gy-16,gx+17,gy,gx,gy+16,gx-17,gy);
     P(full?'#4b5775':lit?'#d97706':'#443a5c',gx,gy-13,gx+14,gy,gx,gy+13,gx-14,gy);
     T(full?'MAX':cost,gx,gy+1,full?11:15,lit?'#fff8cf':'#cbd5e1');
     T(names[i],x+75,cy+72,20,lit?'#fff':'#aebad6');
     T(['Stops bows','Beats axes','Breaks guards','Hits keeps','+3 gold/s','+25% attack'][i],x+75,cy+98,15,'#cad6ed');
     c.restore()
   }
   // Victory confetti & royal unfurling War Banner fanfare when breaching a keep!
   for(const p of confetti){
     at(p.x,p.y,p.a,()=>{
       c.globalAlpha=clamp(p.life,0,1);R(-5,-2.5,10,5,p.col)
     })
   }
   if(wait){
     const unfurl=clamp(fanfare/.35,0,1),wave=Math.sin(clock*8)*4;
     at(480,192,0,()=>{
       c.scale(.8+.2*unfurl,unfurl);
       // Flanking fluttering swallowtail war pennants
       for(const s of [-1,1]){
         P('#145ea8',s*215,-48,s*290,-42+wave,s*266,-18,s*290,8+wave,s*215,12);
         L(gold,2.5,s*215,-48,s*286,-42+wave,s*264,-18,s*286,8+wave,s*215,12)
       }
       rr(c,-235,-58,470,122,18,'#0f162ef5',gold,3.5);
       rr(c,-227,-50,454,106,13,null,blue+'66',1.5);
       // Golden victory crown crest atop banner
       P(gold,-24,-60,-30,-84,-10,-70,0,-90,10,-70,30,-84,24,-60);
       D(0,-70,4.5,blue);
       T('KEEP BREACHED!',0,-18,34,gold);
       T('Fresh armies arrive in '+Math.ceil(wait)+'s',0,25,20,'#e8f4ff')
     })
   }
 }
 return {draw,update,key,pointer,cancel(){}}
}

// === playbeasts ===
function playbeasts(g){
 const {c,D,L,P,G,T,R,at,action}=spTools(g),ink='#111736',cream='#fff6db',gold='#ffdb72',
 colors=['#ff9268','#a4f66c','#61e6ff'],elements=['Ember','Leaf','Tide'],
 names=[['Flickit','Solash'],['Budwing','Floracle'],['Driplet','Riptail']],
 lands=['Sunrise Pass','Fern Falls','Star Lake','Cinder Peak','Mist Garden','Moonstairs','Sky Throne'],
 party=[],order=[],pattern=[1,0,2,1,2,0,1],sin=Math.sin;
 let t=0,sel=0,stage=0,hero,wild,phase='pick',turn,charge=0,score=0,delay=0,move,intent,beat=0,msg='',detail='';
 const relics=[
  ['Barb','Guard a Crush','Return half its damage', '#ff948c'],
  ['Relay','Switch from last turn','Strike deals +8 damage', '#adcbff'],
  ['Prism','With an elemental edge','Base damage rises by 4', '#ffe595'],
  ['Dew','Guard a Crush','Heal your fighter 10 HP', '#83f4cc'],
  ['Comet','Spend just 2 sparks','to unleash a Surge', '#bdaaff'],
  ['Bloom','All allies gain 22 HP','and 22 max HP now', '#ffabcf']
 ],bag=new Set(),surges=new Set(),traits=['+12 Surge damage','Surge heals all +9','Surge blocks hit'];
 let peek=0,peekID=0,fallen=false,last=null,offers=[];
 // Pokemon / Monster Sanctuary VFX: elemental particles, RPG badges, hit recoil & capture-pact orb
 let vfx=[],badges=[],heroRecoil=0,wildRecoil=0,heroFlash=0,wildFlash=0,pactAnim=null;
 const make=(id,lv=0,hp=56)=>({id,lv,hp,hpShow:hp,max:hp}),name=z=>names[z.id][z.lv],edge=(a,b)=>(a.id+1)%3===b.id,
 power=()=>12+hero.lv*5+(5+4*bag.has(2))*edge(hero,wild),
 relay=()=>bag.has(1)&&last&&hero!==last?8:0,
 cost=()=>bag.has(4)?2:3,
 blast=()=>power()*2+4+(hero.id===0?12:0),
 omen=(ahead=0)=>pattern[(turn+stage+ahead)%7],
 incoming=()=>omen()*(8+stage*3+3*edge(wild,hero)),
 pact=()=>stage<6&&wild.hp<=wild.max*.4;
 function spawnBadge(x,y,text,col,edgeCol='#ffffff'){
  badges.push({x:clamp(x,155,805),y:clamp(y,110,300),text,col,edgeCol,life:1.12,max:1.12})
 }
 function spawnElemental(elemId,x,y,dir,big){
  const n=big?28:16;
  for(let i=0;i<n&&vfx.length<140;i++){
   if(elemId===0){
    // Ember: blazing flame tongues & rising fire sparks
    const ang=rand(-Math.PI,Math.PI),spd=rand(70,big?310:210);
    vfx.push({kind:0,x:x+rand(-22,22),y:y+rand(-18,18),vx:Math.cos(ang)*spd+dir*40,vy:Math.sin(ang)*spd-95,r:rand(big?9:6,big?18:13),a:rand(0,6.28),spin:rand(-6,6),col:i%3===0?'#fff6b0':i%3===1?'#ff9134':'#ff3b2f',life:rand(.35,.68),max:.68})
   }else if(elemId===1){
    // Leaf: whirling razor-leaf blades
    const ang=rand(-Math.PI,Math.PI),spd=rand(110,big?350:240);
    vfx.push({kind:1,x:x+rand(-24,24),y:y+rand(-20,20),vx:Math.cos(ang)*spd+dir*60,vy:Math.sin(ang)*spd-20,r:rand(big?12:9,big?20:15),a:rand(0,6.28),spin:rand(-15,15),col:i%3===0?'#f1ff9c':i%3===1?'#7cf25b':'#18a863',life:rand(.36,.68),max:.68})
   }else{
    // Tide: surging wave crescents & aqua spray droplets
    const ang=rand(-Math.PI,Math.PI),spd=rand(85,big?320:220);
    vfx.push({kind:2,x:x+rand(-24,24),y:y+rand(-18,18),vx:Math.cos(ang)*spd+dir*50,vy:Math.sin(ang)*spd-65,r:rand(big?8:6,big?16:12),a:rand(0,6.28),spin:rand(-8,8),col:i%3===0?'#ffffff':i%3===1?'#7ef6ff':'#2185ff',life:rand(.38,.72),max:.72})
   }
  }
 }
 function heal(z,n){
  if(z.hp<=0)return;
  const amount=Math.min(n,z.max-z.hp);
  if(amount>0){
   z.hp+=amount;
   g.popup(526+166*party.indexOf(z),378,'+'+amount,'#8bffd7');
   g.note?.(76,.14,'sine',.2)
  }
 }
 function relicIcon(i,x,y,k){
  at(x,y,0,()=>{
   c.scale(k,k);
   const h=relics[i][3];
   D(0,0,33,ink,33,h,3);D(0,0,27,h+'33');
   if(i===0){
    for(let j=-1;j<=1;j++)at(0,10,j*.77,()=>P(h,-7,-7,0,-34,7,-7,0,7));
   }else if(i===1){
    for(let j of [-1,1])at(0,0,j>0?0:Math.PI,()=>P(h,-18,-12,5,-12,5,-20,21,-8,5,3,5,-4,-18,-4));
   }else if(i===2){
    P(h,0,-25,21,15,-21,15);P(cream,0,-25,0,8,-21,15);P('#fa9573',0,8,21,15,-21,15)
   }else if(i===3){
    P(h,0,-24,13,0,-13,0);D(0,5,14,h);D(-6,6,4,cream)
   }else if(i===4){
    P(h,-18,4,21,-21,10,7);D(-5,6,14,h);D(-5,6,8,cream)
   }else{
    for(let j=0;j<6;j++)at(0,0,j*Math.PI/3,()=>D(0,-13,7,h,10));
    D(0,0,8,gold)
   }
  })
 }
 function swap(){
  const k=party.indexOf(hero);
  for(let i=1;i<party.length;i++){
   const p=party[(k+i)%party.length];
   if(p.hp>0){hero=p;g.burst(214,233,colors[p.id],20);g.ring?.(214,233,colors[p.id],76);return}
  }
 }
 function level(){
  phase='fight';turn=sel=0;last=null;vfx=[];badges=[];pactAnim=null;heroRecoil=wildRecoil=heroFlash=wildFlash=0;
  wild=make(order[stage],+(stage>=3),[42,62,80,110,136,158,286][stage]);
  g.burst(739,225,colors[wild.id],15);g.ring?.(739,225,colors[wild.id],88)
 }
 function add(v){score+=v;g.score(score)}
 function cleared(bond){
  if(stage===6){if(!fallen)g.medal(2);add(500+party.reduce((sum,z)=>sum+z.hp,0));phase='end';g.flash?.(gold,.35);g.chord?.([60,64,67,72],.5,'triangle',.25);g.over('Throne claimed!', 'Seven duels won with '+party.length+' companions');return}
  add(bond?180:120);
  phase='rest';sel=0;
  offers=stage%2===0?[stage,stage+1]:[];
  if(gameRoll()<.5)offers.reverse();
  if(bond){
   g.medal(0);let z=party.find(p=>p.id===wild.id);
   if(!z){z=make(wild.id);party.push(z);msg=name(z)+' joined!';detail='Swap freely to gain an elemental advantage.'}
   else{
    msg=z.lv?name(z)+' renewed!':name(z)+' evolved!';
    z.lv=1;z.hp=z.hpShow=z.max=76;detail=name(z)+' has full health and stronger attacks.'
   }
   wild=z
  }else{
   msg='Rest by the spring';detail='All companions recover 18 HP.';
   party.forEach(z=>{z.hp=Math.min(z.max,z.hp+18);z.hpShow=z.hp})
  }
  g.burst(480,210,gold,46);g.fx('clear')
 }
 function buttons(){
  const d=power()+relay(),live=party.filter(z=>z.hp>0);
  return [['Strike',d+' dmg   +1',colors[hero.id],true],['Guard','Block 80%   +2','#8fe2ff',true],
   ['Surge',charge>=cost()?blast()+' dmg':'Need '+cost()+' sparks',gold,charge>=cost()],
   ['Swap',live.length>1?'Free · '+live.length+' allies':'No reserve','#c4b8ff',live.length>1],
   ['Pact',stage===6?'Sealed':pact()?'Tame now!':'At '+Math.floor(wild.max*.4)+' HP','#6af2c0',pact()]]
 }
 function choose(i){
  if(delay>0||pactAnim||phase==='end')return;
  if(phase==='pick'){
   if(i>2)return;
   hero=make(i);party.push(hero);
   const j=Math.floor(gameRoll()*3),s=gameRoll()<.5?1:2;
   order.push((i+1)%3,(i+2)%3,i,j,(j+s)%3,(j+s*2)%3,(j+s)%3);level();g.fx('click');return
  }
  if(phase==='rest'){
   if(offers.length){
    const id=offers[i];if(id===undefined)return;
    bag.add(id);
    if(id===5)for(const z of party){z.max+=22;z.hp+=22;z.hpShow=z.hp}
    g.burst(480,305,relics[id][3],25);g.ring?.(480,305,relics[id][3],96)
   }
   stage++;level();g.fx('click');return
  }
  peek=0;const b=buttons()[i];
  if(!b||!b[3]){g.popup(106+187*i,438,b?.[1]||'',cream);return}
  if(i===3){swap();g.fx('jump');sel=0;return}
  if(i===4){
   // Launch dramatic Pokemon-style capture-pact orb animation!
   pactAnim={t:0,pulses:0};g.fx('shoot');g.note?.(64,.16,'sine',.24);
   g.ring?.(220,220,'#6af2c0',68);return
  }
  move=i;intent=incoming();beat=0;delay=.86;
  charge=i===2?charge-cost():Math.min(cost(),charge+1+i);g.fx(i===1?'click':'shoot');sel=0
 }
 function update(dt){
  t+=dt;peek=Math.max(0,peek-dt);
  heroRecoil=Math.max(0,heroRecoil-dt*4.5);wildRecoil=Math.max(0,wildRecoil-dt*4.5);
  heroFlash=Math.max(0,heroFlash-dt);wildFlash=Math.max(0,wildFlash-dt);
  // Smooth Pokemon-style HP bar drain easing
  const easeHP=z=>{
   if(!z)return;
   if(z.hpShow===undefined)z.hpShow=z.hp;
   if(z.hpShow<z.hp)z.hpShow=Math.min(z.hp,z.hpShow+Math.max(32,(z.hp-z.hpShow)*8)*dt);
   else if(z.hpShow>z.hp)z.hpShow=Math.max(z.hp,z.hpShow-Math.max(24,(z.hpShow-z.hp)*4.2)*dt)
  };
  easeHP(wild);for(const z of party)easeHP(z);
  for(let i=vfx.length-1;i>=0;i--){
   const p=vfx[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
   if(p.kind===0)p.vy-=120*dt;
   else if(p.kind===2)p.vy+=240*dt;
   if(p.life<=0)vfx.splice(i,1)
  }
  for(let i=badges.length-1;i>=0;i--){
   const b=badges[i];b.life-=dt;b.y-=16*dt;
   if(b.life<=0)badges.splice(i,1)
  }
  // Dramatic capture-pact orb pulse sequence
  if(pactAnim){
   pactAnim.t+=dt;
   const pulseMarks=[.32,.48,.64];
   while(pactAnim.pulses<3&&pactAnim.t>=pulseMarks[pactAnim.pulses]){
    const idx=pactAnim.pulses++;
    g.ring?.(747,215,'#6af2c0',100+idx*34);
    g.ring?.(747,215,gold,65+idx*24);
    g.burst(747,215,idx===2?gold:'#6af2c0',14);
    g.note?.([64,69,76][idx],.2,'sine',.28)
   }
   if(pactAnim.t>=.82){
    pactAnim=null;
    g.flash?.('#6af2c0',.34);g.ring?.(747,215,gold,185);
    g.chord?.([64,68,71,76],.45,'triangle',.26);
    cleared(true)
   }
   return
  }
  if(delay<=0)return;
  delay=Math.max(0,delay-dt);
  if(!beat&&delay<.64){
   beat=1;
   let v=0;
   if(move===1){
    g.burst(214,230,'#adfaff',14);g.ring?.(214,220,'#8fe2ff',95);g.note?.(69,.14,'sine',.22);
    if(omen()===2){
     spawnBadge(214,132,'PERFECT GUARD!','#7ef6ff','#ffffff');
     if(bag.has(0))v=Math.ceil(intent/2);
     if(bag.has(3))heal(hero,10)
    }
   }else if(move===2){
    v=blast();surges.add(hero.id);
    if(surges.size===3)g.medal(1);
    if(hero.id===1)party.forEach(z=>heal(z,9));
    if(hero.id===2&&intent){
     intent=0;g.popup(211,164,'Blocked!',colors[2])
    }
   }else v=power()+relay();
   if(v){
    add(Math.min(wild.hp,v));wild.hp=Math.max(0,wild.hp-v);
    wildRecoil=1;wildFlash=.22;
    const isSuper=edge(hero,wild)&&move!==1,isCrit=move===2||relay()>0||(move===1&&v>0);
    spawnElemental(hero.id,742,222,1,move===2);
    g.popup(738,195,'−'+v,cream);g.shake(move===2?6:2.5);g.burst(738,223,colors[hero.id],move===2?40:20);
    g.ring?.(742,222,colors[hero.id],move===2?155:92);
    g.hitstop?.(move===2?.055:isSuper?.035:.022);
    if(move===2)g.flash?.(colors[hero.id],.24);
    g.fx('hit');
    if(isCrit){
     spawnBadge(742,130,move===2?'CRITICAL SURGE!':'CRITICAL!','#ff5f7e',gold);
     g.note?.(81,.18,'triangle',.28)
    }
    if(isSuper){
     spawnBadge(742,isCrit?166:136,'SUPER EFFECTIVE!',gold,'#ffffff');
     g.note?.(76,.16,'triangle',.26)
    }
   }
  }
  if(beat===1&&delay<.23&&wild.hp&&intent){
   beat=2;let v=move===1?Math.ceil(intent*.2):intent;
   hero.hp=Math.max(0,hero.hp-v);
   heroRecoil=1;heroFlash=.2;
   spawnElemental(wild.id,214,228,-1,omen()===2);
   g.popup(205,202,'−'+v,cream);g.burst(210,246,colors[wild.id],14);g.ring?.(214,228,colors[wild.id],omen()===2?115:74);
   g.shake(move===1?1.5:4.5);g.hitstop?.(move===1?.015:.035);g.fx('hit');
   if(edge(wild,hero)&&move!==1)spawnBadge(214,132,'SUPER EFFECTIVE!','#ff8870','#ffe3a8')
  }
  if(!delay){
   if(!wild.hp)return cleared(false);
   last=hero;
   if(!hero.hp){
    fallen=true;swap();if(!hero.hp){phase='end';g.over('The pack fell','Reached '+lands[stage]+' · Duel '+(stage+1));return}
   }
   turn++;if(stage===6){wild.id=(wild.id+1)%3;g.burst(738,225,gold,18);g.ring?.(738,225,colors[wild.id],110)}
  }
 }
 function key(k){
  if(delay>0||pactAnim)return;
  const n=phase==='pick'?3:phase==='rest'?offers.length||1:5;
  if(k==='ArrowLeft'||k==='ArrowRight')sel=(sel+(k==='ArrowLeft'?n-1:1))%n;
  else if(action(k))choose(sel);
  else if(/^Digit[1-5]$/.test(k))choose(+k.slice(-1)-1)
 }
 function pointer(type,x,y){
  if(type!=='down'||delay>0||pactAnim)return;
  if(phase==='pick'&&y>90)choose(clamp(Math.floor(x/320),0,2));
  else if(phase==='rest'){
   if(!offers.length)choose(0);
   else if(y>=250&&y<=485&&x>70&&x<890)choose(+(x>=480))
  }
  else if(phase==='fight'&&y>=310&&y<353){
   const i=Math.round((x-480)/132+(bag.size-1)/2);
   if(i>=0&&i<bag.size){
    peekID=[...bag][i];peek=2.5
   }
  }
  else if(phase==='fight'&&y>360&&y<421&&x>=448){const p=party[Math.floor((x-448)/166)];if(p?.hp&&p!==hero){hero=p;g.burst(214,233,colors[p.id],20);g.ring?.(214,233,colors[p.id],76);g.fx('jump')}}
  else if(phase==='fight'&&y>=430)choose(clamp(Math.floor((x-12)/187),0,4))
 }
 function cancel(){}
 function beast(id,lv,x,y,size,flashAmt=0){
  at(x,y+sin(t*3+x)*4,0,()=>{
   c.scale(size,Math.abs(size));
   const light=colors[id],base=['#ff5038','#35bf80','#2973eb'][id],dark=['#a52a54','#17727c','#5238be'][id],tip=['#ffe379','#f9ff93','#acffff'][id],
   F=G(-68,65,light,base,dark),A=G(-70,24,tip,light,base);
   const shape=(d,f,b=ink,n=4)=>{let p=new Path2D(d);c.lineJoin='round';if(b){c.lineWidth=n;c.strokeStyle=b;c.stroke(p)}c.fillStyle=f;c.fill(p)};
   if(id===0){
    for(let i=0;i<=lv;i++) at(-34,29,-.08+sin(t*4)*.06+i*.58,()=>{
     shape('M9 14Q-68 43 -84 -22Q-83 -57 -99 -79Q-60 -75 -51 -48L-51 -61Q-16 -32 -20 -11L1 0Z',A);
     shape('M-93 -72Q-74 -53 -78 -22L-60 -33L-55 -17L-42 -28Q-54 -62 -93 -72',tip,null)
    })
   }else if(id===1){
    for(let j=0;j<2;j++)at(-24,6,.25*j+sin(5*t)*.08,()=>{
     shape(j?'M16 -2Q-108 -24 -120 58Q-60 84 16 -2':'M2 25Q-107 3 -113 -94Q-5 -92 2 25',A);
     D(-71,j?29:-47,17,dark,17,tip,5);D(-73,j?25:-51,7,tip)
    })
   }else{
    shape('M20 36Q-107 100 -124 5Q-133 -60 -77 -50Q-49 -41 -67 -16Q-83 -4 -92 -21Q-98 10 -41 1L14 -14Z',A);
    for(let i=0;i<4;i++)D(-103+i*12,16+i*6,5,cream)
   }
   D(-11,32,52,F,41,ink,4);D(6,37,28,cream,30);
   for(let j of [-1,1])D(-6+j*30,65,19,dark,11,ink,4);
   at(7,-12,sin(2*t)*.035,()=>{
    for(let j of [-1,1])at(0,0,0,()=>{
     c.scale(j,1);
     if(id===0){
      shape('M26 -35Q47 -66 75 -80Q80 -29 57 -10Z',dark);
      P(tip,44,-37,68,-65,56,-23)
     }else if(id===1){
      L(ink,5,13,-23,30,-67,60,-83);D(60,-83,11,tip,10,ink,4)
     }else for(let i=-1;i<=1;i++)at(43,-5,i*.59,()=>{D(25,-6,29,i?'#fb82b6':'#ffb6cb',10,ink,4)});
     if(lv){shape('M31 -41L38 -79L52 -67L88 -98L72 -54L58 -52L56 -25Z',G(-98,-36,cream,gold,'#fa843a'))}
    });
    shape('M-62 -5Q-59 -54 -3 -49Q56 -54 63 -6L73 10L61 11Q58 40 4 43Q-48 47 -62 15L-74 11Z',F);
    shape('M-44 -1Q-26 -21 10 4Q51 -20 53 5Q50 37 9 38Q-41 40 -44 -1',cream,null);
    for(let j of [-1,1]){
     const X=9+j*28;
     D(X,3,10,ink,15);D(X+2,10,6,dark,5);D(X-2,-3,4,'white');
     D(X+j*10,19,8,'#ff977b',3)
    }
    P(ink,3,12,16,12,10,18);L(ink,2,2,20,10,17,17,20);
    if(id===1)shape('M3 -32Q-23 -80 17 -99Q44 -66 3 -32',A);
    if(id===0)shape('M-15 -32Q-36 -57 -17 -87Q-17 -70 6 -65L4 -84Q38 -51 17 -32',A);
    P(lv?gold:tip,6,-42,17,-26,6,-12,-5,-26);P(cream,6,-42,6,-12,-5,-26);
    if(lv)P(gold,-26,-37,-17,-29,-19,-20,-30,-26, -26,-37)
   });
   if(flashAmt>0){
    c.globalAlpha=Math.min(.75,flashAmt*3.5);
    D(0,6,74,'#ffffff')
   }
  })
 }
 function drawElementalShot(elemId,px,py,dir,big){
  at(px,py,0,()=>{
   c.scale(dir,1);
   if(elemId===0){
    // Blazing Ember fireball
    const s=big?1.5:1;
    P('#ff4a2b',24*s,0,-32*s,-18*s,-14*s,0,-32*s,18*s);
    P('#ffae38',18*s,0,-24*s,-12*s,-8*s,0,-24*s,12*s);
    D(6*s,0,15*s,'#fff3a8',13*s,'#ff6629',3)
   }else if(elemId===1){
    // Whirling Razor Leaf volley
    const n=big?5:3;
    for(let j=0;j<n;j++){
     at(-j*16,sin(t*18+j*2.1)*(big?22:12),t*16+j,()=>{
      P('#28b86b',-15,0,0,-8,17,0,0,8);
      L('#f3ff9c',2.2,-12,0,14,0)
     })
    }
   }else{
    // Crashing Tide wave crest
    const s=big?1.5:1;
    D(0,0,22*s,'#38bdf888',18*s,'#ffffff',3);
    P('#7ef6ff',20*s,-14*s,28*s,0,18*s,15*s,-28*s,12*s,-12*s,0,-26*s,-12*s);
    D(10*s,-6*s,6*s,'#ffffff')
   }
  })
 }
 function draw(){
  const bg=['#6347b6','#2269a0','#342281','#7f2755','#025f7b','#42388b','#171547'][stage],sun=['#ffcd92','#9cf5ae','#48bffa','#ff875b','#a4f7ea','#ec9cff','#bf8cff'][stage];
  R(0,0,960,540,G(0,420,bg,sun,'#d3fff2'));
  D(480,192,143,'#ffffff21');D(480,192,128,'#fffbd695');
  for(let j=0;j<3;j++){
   for(let i=0;i<12;i++){
    const x=i*92-39,a=55+64*j+90*Math.abs(sin(i*46+j))+.4*(462-Math.abs(x-480));
    P(['#4d428b4f','#3e407e92','#203363'][j],x-117,357,x,a,x+121,357)
   }
  }
  R(0,292,960,250,G(292,485,bg,ink));for(let i=0;i<66;i++){
   const x=(i*239+t*19)%1000-20;
   D(x,293+(i*31)%100,18+14*sin(i),'#e8fffc28',1.4);
   D((i*997)%960,345-(t*14+i*57)%320,1.8+sin(i+t),'#fff8d2a2')
  }
  // Crisp Pokemon-style sculpted floating battle platforms
  const turfHi=['#86efac','#6ee7b7','#7dd3fc','#fda4af','#5eead4','#d8b4fe','#fde68a'][stage];
  const turfLo=['#2e8b7d','#1e7869','#265d9c','#8c354c','#196d78','#5a4399','#a16207'][stage];
  function isle(x,col,capturable=false){
   const bob=sin(t*2+x*.01)*2.5;
   // Craggy underside & floating crystal pebbles
   P('#13193e',x-145,308+bob,x-95,342+bob,x+8,348+bob,x+102,340+bob,x+145,308+bob);
   P('#2a3b68',x-120,308+bob,x-62,334+bob,x+64,332+bob,x+122,308+bob);
   for(let k=-2;k<=2;k++){
    const px=x+k*56,py=338+Math.abs(k)*3+sin(t*3+k*2)*3;
    D(px,py,6-Math.abs(k)*.8,'#3a4d82',4,col+'77',1)
   }
   // Multi-tiered Pokemon battle stadium disc
   D(x,312+bob,168,'#141a43',30);
   D(x,305+bob,166,'#4d6e9c',25);
   D(x,299+bob,164,G(274+bob,324+bob,turfHi,turfLo),24,'#e4fff5',3);
   // Inner luminous battle arena ring + elemental accent ring
   D(x,299+bob,132,null,18,col+'aa',2.4);
   D(x,299+bob,92,'#ffffff16',12,'#ffffff44',1.4);
   if(capturable){
    const pr=115+sin(t*6)*10;
    D(x,299+bob,pr,'#6af2c022',pr*.18,'#6af2c0cc',2.8)
   }
   D(x,298+bob,74,'#0d173d77',11)
  }
  const box=(x,y,w,h,col=ink,edge='#ffffff42')=>rr(c,x,y,w,h,17,col,edge,2);
  if(phase==='pick'){
   box(230,18,500,59);T('Choose your companion',480,48,31,cream);
   for(let i=0;i<3;i++){
    const x=166+i*314,h=colors[i];
    box(x-143,100,286,370,sel===i?'#222249ce':'#1616319c',sel===i?gold:'#ffffff50');
    D(x,254,109,h+'38');D(x,321,90,ink+'99',12);
    beast(i,0,x+22,233,1.14);
    T((i+1)+'   '+names[i][0],x,375,30,h);T(elements[i]+' beats '+elements[(i+1)%3],x,411,21);T(traits[i],x,442,21,gold)
   }
   T('Win 7 duels   •   Tame at 40% HP   •   Tame a duplicate to evolve',480,505,23,cream);return
  }
  isle(213,colors[hero.id],false);isle(747,colors[wild.id],pact()&&!pactAnim);
  // Dynamic attack lunge with anticipation & hit knockback recoil
  const f=delay>.5?sin((.86-delay)/.36*Math.PI):0,r=delay>0&&delay<.45&&intent&&wild.hp?sin(delay/.45*Math.PI):0;
  const heroX=210+(move===1?0:115*f)-heroRecoil*26;
  const wildX=753-105*r+wildRecoil*28;
  // Lunge speed lines behind attacker
  if(f>.25&&move!==1)for(let k=0;k<4;k++)L(colors[hero.id]+'88',3,heroX-75-k*16,185+k*22,heroX-35,185+k*22);
  if(r>.25)for(let k=0;k<4;k++)L(colors[wild.id]+'88',3,wildX+35,185+k*22,wildX+75+k*16,185+k*22);
  beast(hero.id,hero.lv,heroX,220-28*f,1.04,heroFlash);
  // Wild beast absorbs cleanly into crystal Pact Orb during capture animation!
  let wildScale=1.04;
  if(pactAnim&&pactAnim.t>.26)wildScale=Math.max(0,1.04*(1-(pactAnim.t-.26)/.2));
  if(wildScale>.04)beast(wild.id,wild.lv,wildX,220-24*r,-wildScale,wildFlash);
  if(delay&&move===1)D(220,209,130,'#77ffff4a',122,'#c0ffff',4);
  if(f&&move!==1){
   const x=240+510*(.86-delay)/.36,h=colors[hero.id];
   if(move===2){
    for(let j=0;j<12;j++){
     const a=t*12+j*.55;
     D(x-j*12,220+sin(a)*28,17-j,h+'ba',9)
    }
    D(x,220,46,h+'55',46,cream,2)
   }
   drawElementalShot(hero.id,x,220,1,move===2)
  }
  if(r)drawElementalShot(wild.id,736-513*(.45-delay)/.45,220,-1,omen()===2);
  // Dramatic elemental VFX particles (Ember flames, Leaf blades, Tide waves)
  for(const p of vfx){
   const ratio=clamp(p.life/p.max,0,1);
   at(p.x,p.y,p.a,()=>{
    c.globalAlpha=ratio;
    if(p.kind===0){
     P(p.col,0,-p.r*1.2,p.r*.7,p.r*.4,0,p.r,-p.r*.7,p.r*.4);
     D(0,0,p.r*.35,'#ffffffaa')
    }else if(p.kind===1){
     P(p.col,-p.r,0,0,-p.r*.46,p.r,0,0,p.r*.46);
     L('#ffffffaa',1.5,-p.r*.7,0,p.r*.7,0)
    }else{
     D(0,0,p.r,p.col,p.r*.65,'#ffffffaa',1.5)
    }
   })
  }
  // Dramatic Capture-Pact Crystal Orb pulse animation
  if(pactAnim){
   const pt=pactAnim.t,inFlight=pt<.28;
   const u=clamp(pt/.28,0,1);
   const ox=inFlight?220+527*u:747,oy=inFlight?220-118*sin(u*Math.PI):215+sin(pt*26)*4;
   const pulseS=inFlight?1:1+Math.abs(sin((pt-.28)*19))*.24;
   at(ox,oy,inFlight?pt*14:sin(pt*28)*.22,()=>{
    c.scale(pulseS,pulseS);
    D(0,0,34,'#6af2c044');
    D(0,0,22,G(-22,22,'#ffffff','#6af2c0','#148c78'),22,ink,3);
    L(ink,4,-22,0,22,0);
    D(0,0,8,gold,8,ink,2.5);
    D(0,0,4,'#ffffff')
   })
  }
  // Bold SUPER EFFECTIVE! / CRITICAL! / PERFECT GUARD! floating RPG badges
  for(const b of badges){
   const r=b.life/b.max,pop=r>.84?.6+(1-r)/.16*.55:1;
   at(b.x,b.y,-.04,()=>{
    c.globalAlpha=clamp(r*2.2,0,1);c.scale(pop,pop);
    const bw=b.text.length*11.5+32;
    rr(c,-bw/2,-20,bw,40,14,'#0d122ef2',b.edgeCol,2.8);
    T(b.text,0,1,19,b.col)
   })
  }
  // Smooth Pokemon-style dual-layer HP bars with drain easing & capture threshold notch
  for(let i=0;i<2;i++){
   const x=i?607:21,z=i?wild:hero,h=colors[z.id];
   const pct=clamp(z.hp/z.max,0,1),showPct=clamp((z.hpShow??z.hp)/z.max,0,1);
   const barCol=pct<.22?'#ff4769':pct<.45?'#ffbe45':h;
   box(x,16,332,80,ink,i&&pact()?'#6af2c0':h+'77');
   T((i&&stage===6?'Regent':name(z))+'  ·  '+elements[z.id],x+17,42,21,h,'left');T(z.hp+'/'+z.max,x+314,42,20,cream,'right');
   rr(c,x+16,60,300,18,9,'#262d48','#ffffff22',1.2);
   if(showPct>pct)rr(c,x+18,62,296*showPct,14,7,'#fff3c4bb');
   if(pct>0){
    rr(c,x+18,62,296*pct,14,7,barCol);
    rr(c,x+20,63,Math.max(4,292*pct),4,2,'#ffffff55')
   }
   if(i&&stage<6){
    L(pact()?'#6af2c0':'#ffffffcc',3,x+136,57,x+136,81);
    if(pact())T('PACT',x+136,51,11,'#6af2c0')
   }
  }
  box(364,16,232,80);T('DUEL  '+(stage+1)+' / 7',480,41,18,gold);T(lands[stage],480,70,24);
  box(356,121,248,132);
  T(stage===6?'Regent shifts':'Foe intends',480,147,20,'#cfcaef');
  const n=delay?intent:incoming(),blocked=delay&&move===2&&hero.id===2&&beat&&omen();
  T(blocked?'Blocked':n?(omen()===2?'Crush  ':'Bite  ')+n:'Wait',480,185,31,n?'#ff9e89':'#8aface');
  const next=(wild.id+1)%3;
  T('Next  '+(stage===6?elements[next]+' ':'')+['Wait','Bite','Crush'][omen(1)],480,226,20,stage===6?colors[next]:cream);
  box(349,264,262,44);T(traits[hero.id],480,287,21,colors[hero.id]);
  if(peek){
   const [label,a,b,h]=relics[peekID];
   box(316,176,328,132,ink,h);
   T(label,480,205,25,h);T(a,480,244,21,cream);T(b,480,275,21,cream)
  }
  [...bag].forEach((id,i)=>{
   const x=480+(i-(bag.size-1)/2)*132;
   box(x-62,311,124,39,ink,relics[id][3]);relicIcon(id,x-40,330,.46);
   T(relics[id][0],x+17,331,19,relics[id][3])
  });
  R(0,353,960,187,'#090f27');T('Sparks',28,390,22,gold,'left');
  for(let i=0;i<cost();i++){let x=125+i*30;P(i<charge?gold:'#373f65',x,374,x+12,390,x,406,x-12,390)}
  T(relay()?'Relay  +8':edge(hero,wild)?'Your edge  +'+(bag.has(2)?9:5):edge(wild,hero)?'Foe edge  +3':'Even match',327,390,21,edge(wild,hero)?'#ffa796':cream);
  party.forEach((z,i)=>{const x=448+i*166;box(x,364,156,53,ink,z===hero?colors[z.id]:'#353862');T(name(z)+'  '+z.hp,x+78,391,20,z.hp?colors[z.id]:'#7a81ab')});
  buttons().forEach(([title,sub,col,ok],i)=>{
   const x=18+i*187;
   box(x,430,176,94,ok?col:'#202845',sel===i?'white':ink);
   T((i+1)+'  '+title,x+88,461,25,ok?ink:'#a7b3d6');T(sub,x+88,497,19,ok?ink:'#96a5c9')
  });
  if(phase==='rest'){
   R(0,0,960,540,'#070c26d9');
   if(offers.length){
    box(68,30,824,152,ink,gold);
    beast(wild.id,wild.lv,187,116,.69);
    T(msg,540,83,32,gold);T(detail,540,127,22,cream);
    T('Choose a relic to keep for the journey',480,219,27,cream);
    offers.forEach((id,i)=>{
     const x=275+i*410,[label,a,b,h]=relics[id];
     box(x-195,256,390,217,G(256,473,'#39365d',ink),sel===i?gold:h+'99');
     if(sel===i)rr(c,x-191,260,382,209,14,null,gold,2);
     relicIcon(id,x,306,1);
     T((i+1)+'   '+label,x,367,28,h);T(a,x,407,22,cream);T(b,x,439,22,cream)
    });
    T('Next up   ·   '+lands[stage+1],480,505,21,'#7ff2d1');return
   }
   box(170,107,620,310,ink,gold);
   beast(wild.id,wild.lv,490,195,.72);T(msg,480,292,31,gold);T(detail,480,329,21,cream);
   T('Continue to '+lands[stage+1]+'  →',480,381,24,'#7ff2d1')
  }
 }
 return {update,draw,key,pointer,cancel}
}

// === playairport ===
function playairport(g){
 const {c,R,D,L,P,G,T,at,ax,ay,award,tau}=spTools(g), colors=['#ffdb50','#ff87ad'],ink='#082238',pads=[{x:320,y:189},{x:640,y:359}],jets=[],landed=[];
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y), aim=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
 let storm=null,weather=1,clock=0,score=0,lives=3,total=0,chain=0,spawn=6,id=0,sel=null,drag=null,cur=null,editing=false,end=false;
 let seed=409,random=()=>(seed=seed*16807%2147483647)/2147483647;
 const waves=Array.from({length:155},()=>[random()*960,random()*540,random()*14+4,random()*6]);
 const trees=Array.from({length:82},()=>[random()*272-136,(random()*34+40)*(random()<.5?1:-1),random()*4+3]);
 // Rafts wait in open water until a low flight reaches the flare.
 const mint='#60ffcd', sky='#79edff', drop=78;
 const sites=[[503,163],[434,379],[780,185],[170,359],[596,104],[829,286],[327,428],[129,266]];
 let raft={x:503,y:163},rescueDelay=0,lastSite=0,saves=0,risk=null;
 // Flight Control ATC upgrades: radar sweep blips, TCAS warning pairs, runway tire smoke
 let tireSmoke=[],warnPairs=[],tcasCD=0,prevRadar=0;
 function emitTireSmoke(rx,ry,count=10){
  const ca=Math.cos(-.31),sa=Math.sin(-.31);
  for(let i=0;i<count&&tireSmoke.length<120;i++){
   const side=i%2?1:-1,along=rand(-8,12),off=side*rand(5,9);
   const px=rx+ca*along-sa*off,py=ry+sa*along+ca*off;
   const spd=rand(12,34);
   tireSmoke.push({x:px,y:py,vx:-ca*spd+rand(-6,6)-sa*side*10,vy:-sa*spd+rand(-6,6)+ca*side*10,r:rand(4.5,9),life:rand(.55,1.05),max:1.05})
  }
 }
 function sendRaft(){
  for(let n=0;n<sites.length;n++){
   const i=(lastSite+1+n)%sites.length,[x,y]=sites[i],pt={x,y};
   if((storm&&dist(storm,pt)<storm.size+34)||jets.some(p=>dist(pt,p)<85))continue;
   lastSite=i;raft=pt;return
  }
  rescueDelay=.5
 }
 function finalLeg(p){return p.dest!==null&&p.path.length===1&&dist(p,p.path[0])<=drop}
 function altitude(){
  if(!sel)select(jets.find(q=>q.dest===null)||jets[0]);
  if(!sel)return;
  if(finalLeg(sel)){g.popup(sel.x,sel.y,'On final',sky);return}
  sel.high=!sel.high;g.burst(sel.x,sel.y,sel.high?sky:'#fff',8);g.ring?.(sel.x,sel.y,sel.high?sky:'#fff',46);
  g.note?.(sel.high?79:67,.1,'sine',.18);g.fx('click')
 }
 // Sample upcoming bends and automatic descents so a warning can
 // appear even when the next waypoint is just before the crossing.
 function project(p){
  let x=p.x,y=p.y,i=0,a=p.v;
  const out=[];
  for(let n=1;n<=13;n++){
   let d=p.s*.2;
   while(d>0){
    const pt=p.path[i];
    if(pt){
     const dx=pt.x-x,dy=pt.y-y,len=Math.hypot(dx,dy);
     a=Math.atan2(dy,dx);
     if(len<=d){
      x=pt.x;y=pt.y;d-=len;i++;
      if(i===p.path.length&&p.dest!==null)return out;
      continue
     }
    }else if(x<40||x>920||y<85||y>456)a=Math.atan2(265-y,480-x);
    x+=Math.cos(a)*d;y+=Math.sin(a)*d;break
   }
   const high=p.high&&!(p.dest!==null&&i===p.path.length-1&&dist({x,y},pads[p.dest])<=drop);
   out.push({x,y,high})
  }
  return out
 }
 function inbound(first){
  let p;
  for(let i=0;i<50;i++){
   let side=i%2?1:-1,vertical=gameRoll()<.37;
   p=first|| (vertical?{x:rand(95,865),y:side<0?90:450}:{x:side<0?48:912,y:rand(100,440)});
   if(jets.every(q=>dist(p,q)>166)&&pads.every(q=>dist(p,q)>165)) break;
   if(i===49)return false
  }
  const a=aim(p,{x:480+rand(-130,130),y:270+rand(-85,85)});
  jets.push({...p,id:id++,a,v:a,s:50+Math.min(27,total*.83)+rand(-4,4),b:first?first.b:gameRoll()<.5?0:1,f:28,t:0,path:[],dest:null,trail:[],high:false,sos:false,crossed:false,blip:.55,warn:false,caution:false});
  return true
 }
 inbound({x:770,y:116,b:0});inbound({x:137,y:402,b:1});
 function select(p){sel=p;cur=null;drag=null;editing=false}
 function plan(pt,dest=null){
  if(!sel)return;
  if(!editing)sel.path=[];
  if(dest===null&&sel.path.length>=25)sel.path.pop();
  sel.path.push(pt);sel.dest=dest;editing=true;
  if(dest!==null){select(null);g.fx('click')}
 }
 function runway(p){return pads.findIndex(q=>{let x=p.x-q.x,y=p.y-q.y;return Math.abs(.95*x-.31*y)<135&&Math.abs(.31*x+.95*y)<45})}
 function key(k){
  if(k==='KeyH'){altitude();return}
  if(k==='Space'){select(jets[(jets.indexOf(sel)+1)%jets.length]||null);return}
  if(!sel)select(jets.find(q=>q.dest===null)||jets[0]);
  if(!sel)return;
  if(k==='KeyA'||k==='KeyB'||k==='Enter'){
   let b=k==='Enter'?sel.b:+(k==='KeyB');plan(pads[b],b)
  }
  if(k==='KeyX'&&cur)plan({...cur});
  if(k==='Backspace'){sel.path=[];sel.dest=null;editing=false}
 }
 function pointer(type,x,y){
  if(type==='down'&&y>=486&&x>=724){altitude();return}
  const pt={x:clamp(x,31,929),y:clamp(y,84,459)};
  if(type==='down'){
   let p=jets.filter(q=>dist(q,pt)<43).sort((a,b)=>dist(a,pt)-dist(b,pt))[0];
   if(p)select(p);
   if(sel)drag={start:pt,last:pt,p,move:false,pt}
  }else if(drag&&sel){
   drag.pt=pt;
   if(dist(pt,drag.start)>22)drag.move=true;
   if(type==='move'&&drag.move&&dist(pt,drag.last)>49&&runway(pt)<0){
    plan(pt);drag.last=pt
   }
   if(type==='up'){
    let j=runway(pt);
    if(!drag.p||drag.move){
     if(j>=0)plan(pads[j],j);else plan(pt)
    }
    drag=null
   }
  }
 }
 function remove(p){
  if(p===sel)select(null);
  jets.splice(jets.indexOf(p),1)
 }
 function lose(p,reason){
  g.burst(p.x,p.y,'#ff824d',28);g.ring?.(p.x,p.y,'#ff4d5a',95);g.flash?.('#ff4d5a',.26);g.hitstop?.(.045);
  g.popup(p.x,p.y,reason,'#fff0ce');g.fx('hit');g.shake(4);
  remove(p);chain=0;saves=0;
  if(--lives<=0){end=true;g.over('Tower closed',total+' landed · '+reason)}
 }
 function update(dt){
  if(end)return;
  clock+=dt;tcasCD=Math.max(0,tcasCD-dt);
  const radarAng=(clock*.92)%tau;
  const dx=Number(g.down('ArrowRight'))-Number(g.down('ArrowLeft'));
  if(dx||ay()){
   if(!sel)select(jets.find(q=>q.dest===null)||jets[0]);
   if(sel){
    if(!cur)cur={x:sel.x,y:sel.y};
    cur.x=clamp(cur.x+dx*365*dt,30,930);cur.y=clamp(cur.y+ay()*365*dt,84,459)
   }
  }
  dt*=drag?.move ? .35 : 1;
  // Update touchdown tire smoke puffs
  for(let j=tireSmoke.length-1;j>=0;j--){
   const s=tireSmoke[j];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.95;s.vy*=.95;s.r+=12*dt;
   if(s.life<=0)tireSmoke.splice(j,1)
  }
  if(!raft&&(rescueDelay-=dt)<=0)sendRaft();
  if(storm){
   storm.t-=dt;storm.r=storm.size*clamp(Math.min((17-storm.t)/2,storm.t),0,1);
   if(storm.t<=0){storm=null;weather=4}
  }else if(total>=4&&(weather-=dt)<=0){
   const spots=[[479,270],[638,150],[320,377],[469,138],[501,407],[176,276],[801,247]];
   const open=spots.filter(([x,y])=>!raft||dist({x,y},raft)>Math.min(86,55+total)+34);
   let [x,y]=open[Math.floor(gameRoll()*open.length)];
   storm={x,y,r:0,size:Math.min(86,55+total),t:17};g.popup(x,y,'⚡ Storm','#ffe26a')
  }
  for(let j=landed.length-1;j>=0;j--){
   const lp=landed[j];lp.age+=dt;
   if(lp.age<.38&&gameRoll()<dt*16){
    const ca=Math.cos(-.31),sa=Math.sin(-.31),d=85*lp.age;
    emitTireSmoke(lp.x+ca*d,lp.y+sa*d,2)
   }
   if(lp.age>1.35)landed.splice(j,1)
  }
  if((spawn-=dt)<=0||!jets.length){
   spawn=jets.length<10&&inbound()?Math.max(1.5,5.9-total*.23)*rand(.89,1.15):.6
  }
  for(const p of [...jets]){
   // Trigger subtle green phosphor blip when ATC radar beam sweeps past plane
   const pang=(Math.atan2(p.y-270,p.x-480)+tau)%tau;
   const swept=prevRadar<=radarAng?(pang>=prevRadar&&pang<=radarAng):(pang>=prevRadar||pang<=radarAng);
   if(swept)p.blip=.72;
   p.blip=Math.max(0,(p.blip||0)-dt);
   if(p.high&&finalLeg(p)){p.high=false;g.burst(p.x,p.y,sky,8)}
   const inside=storm&&dist(p,storm)<storm.r;
   p.wet=inside&&!p.high;
   if(inside&&p.high)p.crossed=true;
   if(raft&&!p.high&&!p.sos&&dist(raft,p)<34){
    p.sos=true;p.f=Math.min(28,p.f+5);
    award(raft.x,raft.y-22,'SOS aboard',mint);g.ring?.(raft.x,raft.y,mint,72);g.note?.(76,.18,'sine',.24);g.medal(0);
    raft=null;rescueDelay=6
   }
   if((p.f-=dt*(p.wet?14:p.high?1.5:1))<=0){lose(p,p.wet?'Storm drained fuel':'Out of fuel');if(end)return;continue}
   if((p.t-=dt)<=0){p.trail.unshift({x:p.x,y:p.y});p.trail.length=Math.min(p.trail.length,10);p.t=.09}
   const goal=p.path[0];
   if(goal){
    p.v=aim(p,goal);
    if(dist(p,goal)<Math.max(1,p.s*dt)){
     p.path.shift();
     if(!p.path.length&&p.dest!==null){
      let match=p.dest===p.b;
      chain=match?Math.min(5,chain+1):0;
      let points=100+Math.ceil(p.f*3)+(match?50+chain*20:0);
      if(match&&p.sos){
       points+=180;saves++;
       if(saves===3)g.medal(2)
      }
      if(p.crossed)g.medal(1);
      g.score(score+=points);total++;
      award(goal.x,goal.y-28,(match&&p.sos?'RESCUE ':match?'★ ':'')+'+'+points,match&&p.sos?mint:match?colors[p.b]:'#fff');
      // Smooth touchdown tire smoke puffs + ATC landing chime
      emitTireSmoke(goal.x,goal.y,12);
      g.ring?.(goal.x,goal.y,match&&p.sos?mint:match?colors[p.b]:'#ffffff',72);
      g.note?.(match&&p.sos?83:match?76:69,.18,'sine',.2);
      if(match&&p.sos)g.note?.(79,.22,'triangle',.18);
      landed.push({...goal,age:0,b:p.b});remove(p);continue
     }
    }
   }else{
    if(p.x<40||p.x>920||p.y<85||p.y>456)p.v=aim(p,{x:480,y:265});
   }
   p.a+=Math.atan2(Math.sin(p.v-p.a),Math.cos(p.v-p.a))*Math.min(dt*10,1);
   p.vx=Math.cos(p.v)*p.s;p.vy=Math.sin(p.v)*p.s;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.warn=false;p.caution=false
  }
  prevRadar=radarAng;
  risk=null;warnPairs=[];
  const paths=jets.map(project);
  for(let i=0;i<jets.length;i++)for(let j=i+1;j<jets.length;j++){
   let p=jets[i],q=jets[j],gap=dist(p,q);
   if(p.high===q.high&&gap<28){remove(q);lose(p,'Collision');return}
   if(p.high!==q.high&&gap<40)(p.high?p:q).crossed=true;
   if(p.high===q.high&&gap<108){
    if(gap<64){p.warn=q.warn=true;warnPairs.push({p,q,crit:true})}
    else{p.caution=q.caution=true;warnPairs.push({p,q,crit:false})}
   }
   for(let k=0;k<Math.min(paths[i].length,paths[j].length);k++){
    const a=paths[i][k],b=paths[j][k];
    if(a.high===b.high&&dist(a,b)<36){
     if(k<6){p.warn=q.warn=true;warnPairs.push({p,q,crit:true})}
     else{p.caution=q.caution=true;warnPairs.push({p,q,crit:false})}
     if(!risk||k<risk.k)risk={x:(a.x+b.x)/2,y:(a.y+b.y)/2,k};
     break
    }
   }
  }
  if(risk&&risk.k<6&&tcasCD<=0){tcasCD=.6;g.note?.(86,.06,'square',.07)}
 }
 function drawRadar(){
  const cx=480,cy=270,maxR=555,ang=(clock*.92)%tau;
  c.save();
  // Subtle green concentric ATC range rings & compass radial grid
  for(const r of [115,225,335,445])D(cx,cy,r,null,r,'rgba(92,255,172,0.09)',1.2);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   L('rgba(92,255,172,0.06)',1,cx+Math.cos(a)*40,cy+Math.sin(a)*40,cx+Math.cos(a)*maxR,cy+Math.sin(a)*maxR)
  }
  // Rotating translucent green phosphor ATC radar sweep wedge
  const steps=9,span=.68;
  for(let i=0;i<steps;i++){
   const a1=ang-span*(i/steps),a2=ang-span*((i+1)/steps);
   c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,maxR,a2,a1);c.closePath();
   c.fillStyle='rgba(78,255,162,'+(0.135*(1-i/steps)*(1-i/steps)).toFixed(4)+')';c.fill()
  }
  // Bright phosphor leading sweep line & center ATC hub pulse
  L('rgba(116,255,186,0.44)',2.2,cx,cy,cx+Math.cos(ang)*maxR,cy+Math.sin(ang)*maxR);
  D(cx,cy,4.5,'rgba(116,255,186,0.55)',4.5,'rgba(116,255,186,0.9)',1.2);
  c.restore()
 }
 function drawChevrons(x1,y1,x2,y2,col,alpha=1){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<18)return;
  const ang=Math.atan2(dy,dx),step=34,off=(clock*48)%step;
  c.save();c.globalAlpha=alpha;
  for(let d=off+10;d<len-8;d+=step){
   const px=x1+dx/len*d,py=y1+dy/len*d;
   at(px,py,ang,()=>{
    L(ink,5.2,-5,-5,2.5,0,-5,5);
    L(col,2.6,-5,-5,2.5,0,-5,5);
    L('#ffffffcc',1.1,-3,-3,2.5,0,-3,3)
   })
  }
  c.restore()
 }
 function beacon(){
  const {x,y}=raft, pulse=(clock*.7)%1;
  D(x,y,34,mint+'24',34,mint,2);
  at(x,y,0,()=>{
   c.globalAlpha=1-pulse;
   D(0,0,35+15*pulse,null,35+15*pulse,mint,3)
  });
  at(x,y+2*Math.sin(clock*3),-.15,()=>{
   D(0,4,23,ink,15);D(0,0,21,'#ff743e',15,'#fff5ca',2);
   D(0,0,14,ink,9);D(-5,-2,4,'#ffddab');D(5,-2,4,'#ffddab');
   for(let i of [-1,1])R(i*17-2,-5,4,10,'#fff');
  });
  rr(c,x-27,y-48,54,23,7,ink,mint,1.5);T('SOS',x,y-36,17,mint)
 }
 function island(q,j){
  const col=colors[j];
  at(q.x,q.y,-.31,()=>{
   for(const [r,b,f] of [[212,116,'#62eed82e'],[196,106,'#66efd985'],[181,98,'#beffed'],[178,95,'#ffdfa5'],[167,87,'#6abf87'],[154,81,'#4ba276']])D(0,0,r,f,b);
   for(let [x,y,r] of trees)if((x/163)**2+(y/81)**2<.95){
    D(x+3,y+4,r,'#266652');D(x,y,r,'#328865');D(x-1,y-2,r*.79,'#86ca66')
   }
   rr(c,-98,-60,196,70,13,'#335664');rr(c,-96,-58,192,65,12,'#77909b');
   for(let x=-77;x<80;x+=32){R(x,-56,25,23,'#23465b');R(x,-58,23,20,'#d2efe8');R(x+3,-55,17,11,'#76b2bd')}
   rr(c,-134,-30,268,63,9,ink);rr(c,-130,-27,260,53,6,'#294459',col,2);
   for(let h of [-1,1]){
    for(let k=0;k<5;k++)R(h*112-8,k*8-17,16,4,'#c0d7de');
    for(let k=0;k<4;k++)R(h*(37+k*18)-5,-2,11,4,'#f4fbff');
    for(let x=-116;x<=116;x+=16)D(x,h*26,2.3,(Math.floor(clock*11)-Math.round(x/16))%5?'#fff':col)
   }
   D(0,0,31,ink);D(0,0,26,col);T('AB'[j],0,2,33,ink)
  })
 }
 function plane(p){
  const col=colors[p.b];
  at(p.x,p.y,p.a,()=>{
   const hull=[24,0,18,-4,6,-5,-6,-22,-11,-22,-6,-4,-16,-3,-21,-10,-24,-10,-21,0,-24,10,-21,10,-16,3,-6,4,-11,22,-6,22,6,5,18,4];
   if(p.high){
    at(Math.sin(p.a)*19,Math.cos(p.a)*19,0,()=>P('#05253c70',...hull));
    c.scale(1.14,1.14)
   }
   at(4,6,0,()=>P('#06324777',...hull));
   c.lineJoin='round';P('#fff',...hull);c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();
   for(let h of [-1,1]){P(col,-8,h*20,0,h*7,2,h*7,-5,h*20);R(-3,h*10-2,7,4,col)}
   P(col,-21,0,-24,9,-16,2,-16,-2,-24,-9);P(ink,13,-3,17,-2,17,2,13,3,15,0)
  })
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#10678a','#168e9f','#0b608a'));
  for(let [x,y,w,k] of waves){let s=Math.sin(k+clock);L('#95ffff30',2,x+s*4,y,x+w+s*4,y-2)}
  for(let [x,y,r] of [[47,93,56],[894,404,76],[59,148,23],[846,467,32],[456,504,40],[521,40,50],[33,295,20],[931,355,28]]){
   for(let [a,col] of [[1.35,'#56efdd44'],[1,'#adecda'],[.9,'#ffe5a6'],[.75,'#63af76'],[.5,'#38966f']])D(x,y,r*a,col,r*a*.77)
  }
  pads.forEach(island);
  drawRadar();
  if(raft)beacon();
  // Smooth touchdown runway tire smoke puffs
  for(const s of tireSmoke){
   c.save();c.globalAlpha=clamp(s.life/s.max*.74,0,1);
   D(s.x,s.y,s.r,'#edf7ff');c.restore()
  }
  for(let p of landed)at(p.x,p.y,-.31,()=>{
   const s=1-p.age*.18;
   c.globalAlpha=1-p.age/1.35;c.scale(s,s);
   plane({x:85*p.age,y:0,a:0,b:p.b})
  });
  if(storm)at(storm.x,storm.y,0,()=>{
   let r=storm.r;
   D(0,0,r,'#133451bc',r,'#ffca61',2);
   c.setLineDash([5,7]);c.lineDashOffset=clock*12;
   D(0,0,r+5,null,r+5,'#ffce7b',1.5);c.setLineDash([]);
   c.scale(r/72,r/72);
   for(let i=0;i<9;i++){
    let a=i*tau/9-clock*.35,x=Math.cos(a)*40,y=Math.sin(a)*40;
    D(x,y,24,'#193251');D(x,y-4,21,'#445474')
   }
   D(0,0,46,'#445474');D(0,5,41,'#24365a');
   P('#ffda51',-2,-36,15,-36,3,-14,17,-14,-10,9,-4,-8,-16,-8);
   T('×14',0,24,19,'#ffd15a')
  });
  // Flight paths with dashed lines & flowing directional chevrons
  for(let p of jets){
   let col=colors[p.b];
   p.trail.forEach((u,i)=>D(u.x,u.y,(11-i)*.32,'#e9ffff80'));
   let q=p;
   for(let u of p.path){
    L('#01293b90',5,q.x,q.y,u.x,u.y);
    c.setLineDash([8,6]);c.lineDashOffset=-clock*24;L(col,2.6,q.x,q.y,u.x,u.y);c.setLineDash([]);
    drawChevrons(q.x,q.y,u.x,u.y,col,.95);
    if(!pads.includes(u))D(u.x,u.y,5,col,5,ink,1.5);q=u
   }
   if(p.high&&p.dest!==null){
    const prev=p.path[p.path.length-2]||p,run=pads[p.dest],a=aim(run,prev);
    const r=Math.min(drop,dist(prev,run));
    at(run.x+Math.cos(a)*r,run.y+Math.sin(a)*r,0,()=>{
     D(0,0,11,ink,11,sky,2);L(sky,3,-5,-2,0,3,5,-2)
    })
   }
   if(sel===p&&(cur||drag?.move)){
    let z=cur||drag.pt;
    if(!editing)q=p;
    L('#fff9',2,q.x,q.y,z.x,z.y);drawChevrons(q.x,q.y,z.x,z.y,'#ffffff',.72);D(z.x,z.y,9,null,9,'#fff',2)
   }
  }
  // TCAS sightlines connecting converging/proximate aircraft
  for(const pair of warnPairs){
   c.save();c.setLineDash([6,6]);c.lineDashOffset=-clock*30;
   L(pair.crit?'rgba(255,64,82,0.72)':'rgba(255,196,62,0.58)',pair.crit?2.6:1.8,pair.p.x,pair.p.y,pair.q.x,pair.q.y);
   c.restore()
  }
  if(risk){
   const crit=risk.k<6,rCol=crit?'#ff4758':'#ffbe3b',pr=16+Math.sin(clock*16)*4;
   D(risk.x,risk.y,pr+6,crit?'rgba(255,60,80,0.22)':'rgba(255,190,59,0.2)',pr+6,rCol,2.2);
   D(risk.x,risk.y,15,ink,15,rCol,2.4);
   T('!',risk.x,risk.y+1,22,rCol)
  }
  for(let p of [...jets].sort((a,b)=>a.high-b.high)){
   let col=colors[p.b],y=p.y<104?p.y+39:p.y-39;
   // Green ATC radar blip echo
   if(p.blip>0){
    const bf=1-p.blip/.72;
    c.save();c.globalAlpha=(1-bf)*.65;
    D(p.x,p.y,18+bf*28,null,18+bf*28,'#64ffa8',2);c.restore()
   }
   if(p.high){
    D(p.x,p.y,33,'#84efff38',33,sky,2.5);
    for(let i=0;i<2;i++){
     const u=p.y+4-i*8;
     L(sky,3,p.x+32,u+5,p.x+38,u,p.x+44,u+5)
    }
   }
   if(p===sel)D(p.x,p.y,29,col+'33',29,'#fff',2.8);
   // Pulsing amber caution & crimson-red critical proximity warning rings
   if(p.warn){
    const r=32+Math.sin(clock*18)*5;
    D(p.x,p.y,r,'rgba(255,48,68,0.26)',r,'#ff384e',3.5);
    c.save();c.setLineDash([7,5]);c.lineDashOffset=clock*28;
    D(p.x,p.y,r+9,null,r+9,'#ff8a6b',2.2);c.restore()
   }else if(p.caution){
    const r=31+Math.sin(clock*11)*3.5;
    D(p.x,p.y,r,'rgba(255,190,59,0.18)',r,'#ffbe3b',2.6);
    c.save();c.setLineDash([6,6]);c.lineDashOffset=-clock*18;
    D(p.x,p.y,r+8,null,r+8,'#ffe082',1.6);c.restore()
   }
   plane(p);
   rr(c,p.x-28,y-12,56,26,7,ink,p.warn?'#ff4758':p.caution?'#ffbe3b':col,1.8);
   T('AB'[p.b],p.x-16,y+1,18,col);T(Math.ceil(p.f)+'s',p.x+9,y+1,14,p.f<8||p.wet?'#ff664f':'#fff');
   R(p.x-22,y+10,44*p.f/28,3,p.f<8||p.wet?'#ff5b4e':col);
   if(p.sos){
    const x=p.x+(p.x<850?43:-43);
    D(x,y,13,ink,13,mint,2);R(x-8,y-2,16,4,mint);R(x-2,y-8,4,16,mint)
   }
  }
  R(0,0,960,48,'#062239f5');T('RESCUES   '+saves,22,25,18,mint,'left');
  T(total+' LANDED',272,25,19);T('STREAK  '+chain,453,25,18,'#ffdf78');T('NEXT  '+Math.ceil(spawn)+'s',650,25,18);
  for(let n=0;n<3;n++)T('♥',837+n*35,25,29,n<lives?'#ff7390':'#446477');
  R(0,494,960,46,'#061e34f4');
  const hint=risk?'Collision ahead!  Change altitude or reroute':
   sel?.high?'High • Clears storms and low jets • Auto descent at ↓':
   sel?.sos?'SOS aboard • Land at '+ 'AB'[sel.b]+' for +180':
   sel?'Tap waypoints or a runway • Low flights can pick up SOS':
   storm?'Climb above storms • High flights burn fuel 1.5× faster':
   'Drag to matching runways • Fly low through SOS for +180';
  T(hint,360,517,19,risk?'#ff9877':'#e3fcff');
  rr(c,726,497,228,40,10,sel?.high?sky:'#113f59',sky,2);
  T(sel?.high?'↓  DESCEND   [H]':'↑  CLIMB   [H]',840,518,21,sel?.high?ink:sky)
 }
 return {update,draw,key,pointer,cancel(){drag=null;cur=null}}
}

// === playskater ===
function playskater(g){
 const {c,R,D,L,P,G,T,at,pi}=spTools(g), X=185, Y=410, ink='#1b1945', mint='#63ffdb', gold='#ffeb6f';
 let pos=0,time=0,speed=315,h=0,v=0,air=false,rail=null,flip=0,bend=0,safe=0,hearts=3,points=0,chain=0,best=0,credit=0,clock=0,trick='',stars=0,zone=0,tail=669,dead=false,objects=[],coins=[],n=0;
 const spots=['PALM AVE','AFTER DARK','GOLDEN BAY'];
 const film=['STREET','RAIL','RAMP'], pink='#ff60a8';
 let roll=0, pending=-1, flash=0, launch=null, flipped=false, rampAir=false, cover=0, focus=null;
 // Tony Hawk's Pro Skater upgrades: live trick string, rail spark shower, flip lock glints & bank feedback
 let trickList=[],trickPulse=0,bankMsg=null,flipLock=0,sparks=[];
 function snap(i){
  pending=i;flash=.38;g.fx('shoot');g.burst(X,Y-h-55,'#ffffff',10);g.ring?.(X,Y-h-55,'#fff7cb',72);g.note?.(84,.12,'sine',.2)
 }
 function develop(){
  if(pending<0)return;
  const i=pending;pending=-1;
  if(i===0)g.medal(0);
  roll|=1<<i;points+=240;
  if(roll===7){
   roll=0;cover=2.1;points+=1000;hearts=Math.min(3,hearts+1);
   g.medal(2);g.fx('clear');g.burst(X+36,Y-h-60,gold,27);g.flash?.(gold,.28);g.chord?.([64,68,71,76],.45,'triangle',.25)
  }else g.popup(X+216,181,film[i]+' +240',mint)
 }
 function pave(){
  while(tail<pos+1550){
   let k=['cone','rail','bar','ramp','gap','rail'][n]||['rail','cone','gap','bar','ramp','rail','double'][Math.floor(rand(0,7))];
   const x=tail,w=({cone:34,rail:rand(250,390),bar:74,ramp:128,gap:rand(95,140),double:118})[k],t=k==='rail'?rand(66,91):k==='bar'?61:44;
   const a={k,x,w,t};objects.push(a);
   if(k==='cone'||k==='bar'||k==='double'||k==='ramp'){
    const ramp=k==='ramp';
    a.frame={x:x+(ramp?w+184:w/2),h:ramp?204:126,i:ramp?2:0}
   }
   if(k==='ramp')objects.push({k:'gap',x:x+w,w:200,t:0});
   if(k==='rail'){
    // A raised second ledge can only be reached out of a grind or with a late street jump.
    const b={k:'rail',x:x+w+108,t:t+46,w:330,high:true};
    a.to=b;objects.push(b);tail+=438;
    for(const ledge of [a,b])for(let j=36;j<ledge.w;j+=66)coins.push({x:ledge.x+j,h:ledge.t+39});
   }else{
    for(let i=-1;i<=1;i++)coins.push({x:x+(k==='ramp'?265:w/2)+66*i,h:(k==='ramp'?238:158)-26*i*i});
   }
   n++;tail+=w+(k==='ramp'?246:0)+rand(435,570)+Math.min(110,n*4);
  }
 }
 pave();
 function add(name,pts){
  if(!chain)trickList=[];
  chain++;best=Math.max(chain,best);credit+=pts;trick=name;clock=1.15;
  trickList.push(name);if(trickList.length>12)trickList.shift();
  trickPulse=1;bankMsg=null
 }
 const mult=()=>Math.min(8,chain);
 function formatTrickString(list){
  const show=list.slice(-3),prefix=list.length>3?'+'+(list.length-3)+' · ':'';
  return prefix+show.join(' + ')
 }
 function land(){
  if(flip>.042&&!safe){bail();return false}
  flip=0;bend=1;launch=null;rampAir=false;develop();
  if(credit){
   const m=mult(),value=Math.round(credit*m);
   const summary=formatTrickString(trickList)+'  ×'+m+' = '+value.toLocaleString();
   points+=value;credit=0;clock=1.15;
   bankMsg={text:summary,value,bail:false,life:1.1,max:1.1};
   g.popup(X+77,Y-h-105,'+'+value.toLocaleString(),gold);g.fx('score');
   g.ring?.(X,Y-h-10,gold,54+m*11);
   // Celebratory Tony Hawk combo-bank harmonic chime!
   if(m>=4){
    g.chord?.([64,68,71,76],.4,'triangle',.24);g.note?.(83,.28,'sine',.22);g.flash?.(gold,.16)
   }else if(m>=2){
    g.note?.(69,.16,'triangle',.22);g.note?.(76,.24,'sine',.24)
   }else{
    g.note?.(74,.18,'triangle',.2)
   }
  }
  return true
 }
 function bail(){
  if(safe>0)return;
  if(credit>0)bankMsg={text:'BAIL!  LOST '+Math.round(credit*mult()).toLocaleString(),value:0,bail:true,life:1.1,max:1.1};
  pending=-1;launch=null;rampAir=false;safe=1.65;hearts--;rail=null;h=v=flip=clock=chain=credit=0;air=false;trickList=[];
  g.shake(5);g.fx('hit');g.burst(X,Y-20,'#ff603e',28);g.flash?.('#ff4757',.22);g.hitstop?.(.048);g.note?.(38,.24,'sawtooth',.24);
  if(!hearts){dead=true;g.over('Session over',Math.floor(pos/28)+' m · Best chain of '+best+' tricks')}
 }
 function jump(boost=0){
  if(dead||(!boost&&safe>1.32))return;
  if(!air||boost){
   launch=rail?.to||null;flipped=false;rampAir=!!boost;
   rail=null;air=true;v=boost||630;add(boost?'LAUNCH':'OLLIE',boost?65:25);
   g.fx('jump');g.burst(X-25,Y-h-6,mint,5);g.note?.(boost?72:65,.1,'triangle',.16);
  }else if(!flip){
   flipped=true;flip=.29;add('KICKFLIP',100);g.fx('shoot');g.note?.(76,.09,'triangle',.2);
  }
 }
 function drop(){
  if(air&&v>-520){v=-560;g.fx('click')}
 }
 function key(k){
  if(['Space','ArrowUp','KeyW','KeyX','Enter'].includes(k))jump();
  if(k==='ArrowDown'||k==='KeyS')drop()
 }
 function pointer(type,x,y){if(type==='down')x<250&&y>436?drop():jump()}
 function update(dt){
  if(dead)return;
  flash=Math.max(0,flash-dt);cover=Math.max(0,cover-dt);focus=null;
  trickPulse=Math.max(0,trickPulse-dt*4.5);flipLock=Math.max(0,flipLock-dt);
  if(bankMsg&&(bankMsg.life-=dt)<=0)bankMsg=null;
  time+=dt;speed=Math.min(485,315+time*3);let old=pos;pos+=speed*dt;zone=Math.floor(pos/6300);
  safe=Math.max(0,safe-dt);bend=Math.max(0,bend-dt*4.4);
  const prevFlip=flip;
  flip=Math.max(0,flip-dt);
  if(prevFlip>.042&&flip<=.042&&air){flipLock=.24;g.note?.(83,.06,'sine',.14)}
  if(!air&&!rail&&(clock-=dt)<=0){chain=0;trickList=[]}
  pave();while(objects[0].x+objects[0].w<pos-300)objects.shift();
  const prev=h;
  if(rail){
   credit+=dt*145;
   // Animated rail-grind orange spark shower shooting off skateboard trucks!
   for(let s=0;s<3&&sparks.length<95;s++){
    const truckX=X+(s===0?16:-22)+rand(-4,4),truckY=Y-h-3;
    sparks.push({x:truckX,y:truckY,vx:-speed*rand(.42,.95),vy:rand(-195,-35),col:s===0?'#fff7bf':s===1?'#ffad33':'#ff5a1f',life:rand(.18,.42),max:.42})
   }
   if(pos>=rail.x+rail.w){rail=null;air=true;v=25}
  }
  for(let i=sparks.length-1;i>=0;i--){
   const sp=sparks[i];sp.life-=dt;sp.x+=sp.vx*dt;sp.vy+=780*dt;sp.y+=sp.vy*dt;
   if(sp.y>Y){sp.y=Y;sp.vy=-Math.abs(sp.vy)*.42;sp.vx*=.8}
   if(sp.life<=0)sparks.splice(i,1)
  }
  if(air){v-=1450*dt;h+=v*dt}
  let pit=false;
  for(let a of objects){
   const {x,k,w,t}=a,d=pos-x;
   if(a.frame&&!a.frame.used){
    const f=a.frame,dx=f.x-pos;
    if(dx>-65&&dx<500&&!focus)focus=f;
    if(Math.abs(dx)<=65&&air&&flip>0&&Math.abs(h-f.h)<55&&(!f.i||rampAir)){
     f.used=true;snap(f.i)
    }
   }
   if(k==='gap'&&d>8&&d<w-8)pit=true;
   if(k==='ramp'&&!air&&!rail&&d>=0&&old<=x+w){
    h=Math.min(1,d/w)*t;
    if(d>=w)jump(765)
   }
   if(k==='rail'&&air&&d>=-18&&d<w-5&&prev>=t&&h<=t){
    h=t;
    if(flip>.042&&!safe){bail();return}
    const transfer=launch===a;
    if(transfer){g.medal(1);snap(1)}
    develop();launch=null;rampAir=false;
    rail=a;air=false;v=flip=0;
    add(transfer?(flipped?'FLIP TRANSFER':'TRANSFER'):'50-50 GRIND',transfer?(flipped?460:310):110);
    g.fx('clear');g.burst(X,Y-h,gold,10);g.ring?.(X,Y-h,gold,62);g.note?.(81,.1,'square',.14);
    for(let s=0;s<14&&sparks.length<95;s++)sparks.push({x:X+rand(-16,16),y:Y-h-3,vx:-speed*rand(.3,.85)+rand(-60,60),vy:rand(-230,-60),col:s%2?'#fff7bf':'#ff7324',life:rand(.2,.46),max:.46})
   }
   if((k==='cone'||k==='bar'||k==='double')&&d>-15&&d<w+12&&h<t-4&&!safe){bail();return}
  }
  if(pit&&h<=0&&!safe){bail();return}
  if(air&&h<=0){
   h=v=0;air=false;if(!land())return;
  }
  for(let i=coins.length-1;i>=0;i--){
   let a=coins[i],d=a.x-pos;
   if(Math.abs(d)<31&&a.h-h>-6&&a.h-h<94){
    coins.splice(i,1);g.burst(X+d,Y-a.h,gold,6);g.fx('click');g.note?.(79,.08,'sine',.14);
    points+=40;if(++stars%10===0){hearts=Math.min(3,hearts+1);points+=250;g.popup(X,Y-145,'10 ★ +250',mint);g.fx('clear');g.ring?.(X,Y-h-50,mint,96)}
   }else if(d<-250)coins.splice(i,1)
  }
  g.score(Math.floor(pos/28)+points)
 }
 function backdrop(){
  const z=zone%3;
  R(0,0,960,382,G(0,350,...[['#6059d9','#ff888b','#ffdb79'],['#151741','#5d45ae','#f2619f'],['#28a4d0','#f7cee3','#ffb66f']][z]));
  D(656,190,115,'#fff5a722');D(656,190,85,z===1?'#e0ffff':'#fff8b2');
  for(let i=0;i<18;i++){
   let x=(i*197+1120-pos*.045%1120)%1120-75,y=80+i*51%149;
   D(x,y,22+i*13%50,'#ffedd04a',2+i%4)
  }
  for(let i=0;i<27;i++){
   let x=((i*46-pos*.13)%1242+1242)%1242-85,y=278-((i*83)%122);
   if(i===15||i===16)continue;
   const col=z===1?'#281e63':'#643a91a8';
   R(x,y,45,300-y,col);R(x+8,y-9,17,9,col);
   for(let j=0;j<5&&y+9+j*20<290;j++)R(x+6,y+8+20*j,j%2?28:15,4,'#ffdf9955')
  }
  R(0,289,960,90,G(290,375,z===1?'#8651aa':'#fe9880','#6155b1'));
  for(let i=0;i<55;i++)R((i*77+time*18)%205+540,290+i*31%74,12+i%33,1.8,'#fff4859c');
  for(let i=0;i<5;i++){
   const x=((i*293-pos*.36)%1465+1465)%1465-110,y=115+i%3*42;
   P('#382566',x-44,380,x-23,380,x,y,x-6,y);
   for(let j=-3;j<=3;j++)at(x,y,j*.68,()=>{
    P('#382566',0,0,13,-45,42,-63,65,-62,43,-54,40,-43,38,-51,29,-43,24,-27,22,-36,9,-6)
   })
  }
  R(0,374,960,40,'#392968');
  for(let i=0;i<12;i++)R(i*96-pos*.69%96,323,6,52,ink);
  R(0,320,960,6,ink);R(0,336,960,3,ink);
  R(0,408,960,132,G(405,537,'#493372',ink));
  R(0,388,960,27,'#ba87a9');R(0,408,960,6,'#ffe8bb');R(0,414,960,7,'#765082');
  for(let i=0;i<10;i++){let x=i*135-pos%135;L('#674072',2,x+14,388,x,408,x,420)}
 }
 function photo(f){
  if(f.used)return;
  const x=f.x-pos+X,y=Y-f.h-53,ready=Math.abs(f.x-pos)<100;
  const col=ready?gold:'#fffced';
  at(x,y,0,()=>{
   rr(c,-65,-74,130,148,7,ready?'#ffcf342b':'#fff3dd12');
   for(const i of [-1,1])for(const j of [-1,1]){
    L(ink,8,i*44,j*74,i*65,j*74,i*65,j*52);
    L(col,4,i*44,j*74,i*65,j*74,i*65,j*52)
   }
   if(x<66||x>894)return;
   const label=f.i?98:-95;
   rr(c,-65,label-16,130,31,8,ink);
   D(-46,label-1,6,ready?gold:pink);T('FLIP',-10,label,20,col);T('✦',43,label,21,col)
  })
 }
 function obstacle({k,x,w,t,to,high,frame}){
  if(frame)photo(frame);
  at(x-pos+X,Y,0,()=>{
   if(k==='gap'){
    R(0,-22,w,73,G(-22,50,ink,'#322254'));R(0,-22,6,32,'#ff4067');R(w-6,-22,6,32,'#ff4067');
    for(let i=12;i<w-7;i+=22)P('#ff5173',i-7,-10,i,0,i+7,-10)
   }else if(k==='rail'){
    const tint=high?gold:mint;
    for(let i=23;i<w;i+=92){R(i,-t,8,t,ink);R(i+2,-t,3,t,tint)}
    rr(c,-5,-t,w+12,14,6,ink);rr(c,-4,-t,w+9,6,3,tint);
    if(to){
     rr(c,w-124,-t-2,129,9,4,gold);
     const end=x-pos+X+w;
     if(end>127&&end<960){
      rr(c,w-127,12-t,128,35,9,ink);T('JUMP',w-75,30-t,21,gold)
     }
     L(gold,3,w-34,36-t,w-21,23-t,w-21,35-t);L(gold,3,w-33,23-t,w-21,23-t);
     for(let i=0;i<5;i++)D(w+12+i*19,-t-20-i*13,4+Math.sin(i-10*time),gold)
    }else if(high&&x-pos+X>0&&x-pos+X<805){
     rr(c,7,13-t,146,32,8,ink);T('✦ TRANSFER',80,30-t,18,gold)
    }
   }else if(k==='ramp'){
    P(ink,0,0,w,-t,w,3);L(gold,5,0,-1,w,-t);
    for(let i=60;i<w;i+=20)L('#ff627e',4,i,-14,i+6,-9,i,-4)
   }else if(k==='bar'){
    R(5,-51,9,51,ink);R(w-14,-51,9,51,ink);
    rr(c,0,-t,w,37,4,'#ff3d51',ink,4);
    for(let i=3;i<w-14;i+=22)P('#fff9cc',i,-27,i+10,-27,i+21,-58,i+11,-58)
   }else for(let j=0;j<w;j+=42){
    P(ink,j-4,0,j+12,-46,j+21,-46,j+38,0);P('#ff551f',j,0,j+14,-44,j+20,-44,j+34,0);
    P('#fff7d3',j+7,-18,j+27,-18,j+24,-28,j+10,-28);R(j-5,-6,44,7,ink)
   }
  })
 }
 function rider(){
  const b=air?.92:rail?.52:.22+bend*.7+.14*Math.sin(time*8),hip=-68+24*b,lean=air?-.21:.09,skin='#ffa471',f=flip/.29;
  D(X,Y+1,42-h*.08,'#160b4366',5);
  if(safe&&Math.floor(safe*10)%2)c.globalAlpha=.48;
  at(X,Y-h-11,air?clamp(-v*.00035,-.32,.23):0,()=>{
   c.lineCap=c.lineJoin='round';
   // Bright incandescent rail-grind truck friction glow!
   if(rail){
    for(const tx of [-24,20]){
     D(tx,8,16+Math.sin(time*48)*3,'#ff772255',8);
     D(tx,8,7,'#fff6b8cc',4)
    }
   }
   at(0,Math.sin(f*pi)*13,0,()=>{
    let tilt=Math.cos(f*pi*2);
    for(let x of [-28,28]){D(x,6*tilt,6,ink);D(x,6*tilt,4,gold)}
    L(ink,9,-45,-6,-36,0,36,0,45,-6);L(mint,4,-45,-6,-36,0,36,0,45,-6);
    if(f){
     rr(c,-38,-10*Math.sin(f*2*pi),76,20*Math.sin(f*2*pi),6,tilt<0?'#ff3d73':ink);
     // Clean board-flip rotation motion arcs & specular 4-point star glint!
     c.save();
     c.strokeStyle='#ffffffaa';c.lineWidth=2.4;
     c.beginPath();c.ellipse(0,0,46,16,0,f*pi*2,f*pi*2+1.65);c.stroke();
     c.strokeStyle=mint+'cc';c.lineWidth=2;
     c.beginPath();c.ellipse(0,0,42,13,0,f*pi*2+pi,f*pi*2+pi+1.35);c.stroke();
     // Peak specular deck glint star
     const glint=Math.sin(f*pi);
     if(glint>.35){
      const gx=(f-.5)*58,gy=-Math.sin(f*2*pi)*8,gr=13*glint;
      P('#ffffff',gx,gy-gr,gx+gr*.24,gy-gr*.24,gx+gr,gy,gx+gr*.24,gy+gr*.24,gx,gy+gr,gx-gr*.24,gy+gr*.24,gx-gr,gy,gx-gr*.24,gy-gr*.24)
     }
     c.restore()
    }else if(flipLock>0){
     // Crisp safe-to-land board lock-in rim gleam
     c.save();c.globalAlpha=flipLock/.24;
     L('#ffffff',6,-45,-6,-36,0,36,0,45,-6);c.restore()
    }
   })
   for(let s of [1,-1]){
    let foot=22*s,knee=foot+11+11*b*s,ky=hip*.55-13*b,fy=-8-Math.sin(f*pi)*13;
    L(ink,19,0,hip,knee,ky,foot,fy-6);L(s>0?'#373480':'#4e4b9e',12,0,hip,knee,ky,foot,fy-6);
    rr(c,foot-9,fy-7,25,11,5,ink);L('#fffacc',4,foot-8,fy+2,foot+14,fy+2)
   }
   at(-3,hip,lean,()=>{
    let stretch=air||rail?1:0;
    L(ink,14,13,-33,33,-13-stretch*27,53,-28-stretch*16);L(skin,9,13,-33,33,-13-stretch*27,53,-28-stretch*16);
    P(ink,-18,3,-13,-40,17,-53,32,-36,19,5);
    P('#ff5c46',-14,0,-10,-38,18,-50,29,-36,15,1);P('#ffc139',-13,-1,-10,-38,12,-46,4,0);
    D(20,-61,17,ink);D(24,-59,13,skin);D(32,-59,2.4,ink);
    D(13,-64,10,ink);D(20,-73,17,ink,10);D(20,-73,14,mint,8);rr(c,4,-72,42,7,3,'#26bebb');
    let hand=-27-30*stretch,hy=-3-38*stretch;
    L(ink,14,3,-34,-21,-23,hand,hy);L(skin,9,-21,-23,hand,hy);L('#ff7039',14,3,-34,-18,-24)
   })
  });c.globalAlpha=1
 }
 function draw(){
  const lift=clamp((h-184)*.81,0,70);c.save();c.translate(0,lift);
  R(0,-71,960,72,['#6059d9','#151741','#28a4d0'][zone%3]);
  backdrop();for(let a of objects)if(a.x-pos<790)obstacle(a);
  for(let a of coins){
   let x=a.x-pos+X,y=Y-a.h+3*Math.sin(time*6+a.x);
   if(x>985)continue;
   D(x,y,16,'#fff3b156');D(x,y,12,'#ff962e',12,'#fff794',2);
   at(x,y,time,()=>P('#fffabb',0,-10,3,-3,10,-2,5,3,6,9,0,6,-6,9,-5,3,-10,-2,-3,-3))
  }
  if(launch)for(let i=1;i<9;i++){
   const d=i*.023,y=Y-h+v*d+725*d*d-10;
   D(X-speed*d,y,9-i,gold+'aa')
  }
  // Animated rail-grind orange spark shower!
  for(const sp of sparks){
   const r=clamp(sp.life/sp.max,0,1);
   c.save();c.globalAlpha=r;
   L(sp.col,2.6*r+1,sp.x,sp.y,sp.x-sp.vx*.036,sp.y-sp.vy*.036);
   D(sp.x,sp.y,2*r+.8,'#ffffff');
   c.restore()
  }
  rider();c.restore();
  if(lift>0)R(0,421,960,119,G(421,463,'#1b194500','#1b1945'));
  if(flash){
   c.save();c.globalAlpha=flash/.38;R(0,0,960,540,'#fff7cb52');
   rr(c,X-78,Y+lift-h-146,156,177,6,null,'#fffce2',6);c.restore()
  }
  rr(c,18,16,235,53,18,ink);T('♥'.repeat(hearts),36,44,33,'#ff546e','left');T('★ '+stars%10+'/10',188,44,22,gold);
  rr(c,675,16,267,53,18,ink);T(spots[zone%3],693,43,18,mint,'left');T(Math.floor(pos/28)+' m',925,43,22,'white','right');
  if(chain){
   rr(c,320,16,290,56,16,ink);T(trick+'  ×'+mult(),465,41,23,gold);
   rr(c,339,62,252*clamp(clock/1.15,0,1),5,2,mint)
  }
  rr(c,16,448,208,74,20,'#17133c','#aea8f4',2);T('↓  DROP',120,485,24,'#d6e2ff');
  rr(c,706,448,238,74,20,air&&v<-275?'#ff8767':mint);
  T(rail?.to?'TRANSFER':rail?'OLLIE OUT':air?(flip?'FLIPPING':v<-275?'RISKY FLIP':'KICKFLIP'):'OLLIE',825,485,26,ink);
  // Crisp Tony Hawk's Pro Skater bottom-center LIVE Trick String HUD!
  if(credit>0&&trickList.length){
   const m=mult(),liveVal=Math.round(credit*m),str=formatTrickString(trickList);
   const pop=1+trickPulse*.08;
   at(465,446,0,()=>{
    c.scale(pop,pop);
    rr(c,-224,-29,448,58,13,'#100d2cf0',rail?'#ff9833':gold,2.4);
    T(Math.round(credit).toLocaleString()+'  ×'+m+'  =  '+liveVal.toLocaleString(),0,-10,20,gold);
    const fs=str.length>36?12:str.length>28?14:15;
    T(str,0,12,fs,rail?'#ffd180':mint);
    rr(c,-204,23,408*clamp(clock/1.15,0,1),3.5,2,rail?'#ff8c2b':mint)
   })
  }else if(bankMsg){
   const r=clamp(bankMsg.life/bankMsg.max,0,1),col=bankMsg.bail?'#ff5c77':gold;
   at(465,449,0,()=>{
    c.globalAlpha=Math.min(1,r*2.4);
    rr(c,-224,-24,448,46,12,'#100d2cf0',col,2.4);
    T(bankMsg.bail?bankMsg.text:bankMsg.text+'  BANKED!',0,0,bankMsg.text.length>34?14:16,col)
   })
  }else{
   const hint=safe>1?'BAIL!':cover?'FULL ROLL!  +1 LIFE  +1,000':rail?.to?'Jump on gold to switch rails':launch?'Land on the gold rail':rail?'Jump off to extend your chain':pending>=0?'Photo! Land to save it':focus?.i===2&&!air?'Ride the ramp, then flip':focus&&air?'Flip in the frame!':air?'Finish flips before landing':focus?'Tap to jump, again to flip':'Fill all three shots for a life';
   T(hint,466,466,21,cover?gold:'white')
  }
  for(let i=0;i<3;i++){
   const x=280+i*127,done=!!(roll&(1<<i))||cover>0,waiting=pending===i;
   const col=done?mint:waiting||focus?.i===i||i===1&&(rail?.to||launch)?gold:'#aca0d8';
   rr(c,x,487,117,32,6,done?col:ink,col,2);
   T((done?'✓ ':'')+film[i],x+58,504,18,done?ink:col)
  }
 }
 return {update,draw,key,pointer,cancel(){}}
}

// === playpirate ===
function playpirate(g){
 const {c,pi,tau,R,D,L,P,G,T,at,ax,ay,award}=spTools(g),{sin,cos,hypot,atan2}=Math;
 const storm=g.mode===1;
 const ink='#092342',gold='#ffda61',cyan='#83f8fa',red='#ff6474';
 const p={x:1040,y:714},X=x=>x-p.x+480,Y=y=>y-p.y+270,dist=(a,b=p)=>hypot(a.x-b.x,a.y-b.y);
 let hp=8,max=8,vx=0,vy=0,dir=-.3,time=0,coins=0,score=0,keys=0,gun=1,cd=0,blast=0,inv=0,port=false,move=null,lock=false,boss=null;
 const enemies=[],sea=[],shots=[],wake=[];
 let thunder=2.8,bolts=[],phase=0;
 const lands=[[1288,650],[465,315],[1780,1140],[542,1160],[820,786],[1680,338],[1110,205],[211,724],[1101,1222],[1921,752]].map(([x,y],i)=>({x,y,r:i<4?59:i<6?50:38,i}));
 function spawn(x,y,type,home){
  let m=(storm?[3,5,10,92]:[2,4,8,68])[type];
  let e={x,y,type,hp:m,max:m,r:[18,23,31,58][type],home,cd:rand(.7,1.4),flash:0,t:rand(0,6)};
  enemies.push(e);return e
 }
 for(let a of lands)if(a.i<4){
  a.guard=spawn(a.x-11,a.y+115,2,a);
  for(let n=0;n<4;n++){
   let t=rand(0,1)+pi*n/2;
   spawn(a.x+186*cos(t),a.y+186*sin(t),n===1?1:0,a)
  }
 }
 for(let i=0;i<7;i++)spawn(rand(305,1770),i%2?985:404,i%2);
 for(let e of enemies)if(dist(e)<140)e.x+=165;
 for(let i=0;i<1150;i++)sea.push({x:rand(-500,2600),y:rand(-300,1750),s:rand(2,13)});
 function add(n){g.score(score+=n)}
 const sides=[-1,1].map(sign=>({sign,charge:0,reload:0,seen:false}));
 const volleys=[],vortices=[];
 const reach=298,arc=.65;
 let broadsides=0,whirl=3.6,finished=false;
 function bearing(side){return dir+side.sign*pi/2}
 function inArc(obj,t,r){
  const dx=obj.x-p.x,dy=obj.y-p.y,d=hypot(dx,dy);
  return d<=reach+r&&dx*cos(t)+dy*sin(t)>=d*cos(arc)
 }
 function fireSide(side){
  const t=bearing(side);
  side.charge=0;side.reload=3.8;side.seen=false;
  volleys.push({x:p.x,y:p.y,t,age:0});
  if(!broadsides++)g.medal(0);
  g.shake(3);g.fx('boom');
  for(let s of shots)if(s.foe&&inArc(s,t,6)){
   s.ttl=0;g.burst(X(s.x),Y(s.y),cyan,5)
  }
  for(let e of enemies)if(e.hp>0&&inArc(e,t,e.r))hurt(e,3+gun,true)
 }
 function broadside(dt){
  for(let side of sides){
   side.reload=Math.max(0,side.reload-dt);
   if(side.reload>0)continue;
   let t=bearing(side);
   side.seen=enemies.some(e=>e.hp>0&&inArc(e,t,e.r));
   const underway=hypot(vx,vy)>70;
   side.charge=clamp(side.charge+dt*(side.seen&&underway?1/.56:-1.6),0,1);
   if(side.charge>=1)fireSide(side);
   if(finished)break
  }
  for(let i=volleys.length-1;i>=0;i--){
   if((volleys[i].age+=dt)>.43)volleys.splice(i,1)
  }
 }
 function whirlpools(dt){
  if(boss&&dist(boss)<500&&(whirl-=dt)<=0){
   whirl=phase===2?4.1:5.4;
   vortices.push({x:clamp(p.x+vx*.52,0,2100),y:clamp(p.y+vy*.52,0,1440),age:0})
  }
  for(let i=vortices.length-1;i>=0;i--){
   let w=vortices[i],d=dist(w);
   w.age+=dt;
   if(w.age>3.2){vortices.splice(i,1);continue}
   if(d>204||w.age<.89)continue;
   if(d<50)hit();
   let pull=dt*(1-d/204)*138/Math.max(d,1);
   p.x+=(w.x-p.x)*pull;p.y+=(w.y-p.y)*pull
  }
 }
 function hurt(e,d,salvo=false){
  if(finished||e.hp<=0)return;
  e.flash=.13;e.hp-=d;
  if(e.hp<=0){
   if(salvo&&e.type===2)g.medal(1);
   let val=[3,5,9,50][e.type];coins+=val;add(val*10);
   award(X(e.x),Y(e.y),'+'+val+' gold',gold);
   if(e===boss){finished=true;g.medal(2);let bonus=Math.max(0,1800-Math.floor(time*10));add(1500+hp*100+bonus);g.over('Ruler of the Keys','Kraken defeated · '+bonus+' speed bonus')}
  }else g.burst(X(e.x),Y(e.y),'#ffe396',4)
 }
 function strike(){
  if(blast>0||port)return;
  blast=6;g.fx('boom');g.shake(4);
  for(let e of enemies)if(dist(e)<255+e.r)hurt(e,4);
  for(let s of shots)if(s.foe&&dist(s)<255)s.ttl=0
 }
 function cancel(){move=null}
 const price=()=>[8,16*(gun-1)+14,12+(max-8)*4];
 function buy(i){
  if(i===3){port=false;lock=true;return}
  let cost=price()[i];
  if(coins<cost||(!i&&hp===max))return;
  coins-=cost;g.fx('clear');
  if(i===1)gun++;
  else if(i===2){max+=2;hp+=2}
  else hp=max
 }
 function key(k){
  if(port){
   if(/^Digit[123]$/.test(k))buy(+k[5]-1);
   if(k==='Space'||k==='Enter')buy(3)
  }else if(k==='Space')strike()
 }
 function pointer(t,x,y){
  if(t==='up'){cancel();return}
  if(port){if(t==='down'&&x>265&&x<695&&y>=177&&y<425)buy(Math.floor((y-177)/62));return}
  if(t==='down'&&hypot(x-883,y-463)<62){strike();return}
  if(t==='down'||move)move={x:x-480,y:y-270}
 }
 function shoot(a,t,v,foe){
  shots.push({x:a.x,y:a.y,vx:cos(t)*v,vy:sin(t)*v,ttl:foe?3.35:.63,foe})
 }
 function hit(){
  if(finished||inv>0)return;
  inv=1.3;hp--;g.shake(5);g.fx('hit');g.burst(480,270,red,15);
  if(hp<=0){finished=true;g.over('Lost at sea',keys+' of 4 keys · '+coins+' gold')}
 }
 function update(dt){
  if(port||finished)return;
  whirlpools(dt);
  time+=dt;inv-=dt;blast-=dt;cd-=dt;
  if(storm&&(thunder-=dt)<0){
   thunder=3.8;
   for(let i=-1;i<2;i++)bolts.push({x:p.x+vx*.45+i*148,y:p.y+vy*.45+i*87,life:1.28})
  }
  for(let i=bolts.length-1;i>=0;i--){
   let b=bolts[i];b.life-=dt;
   if(b.life<=.18&&!b.hit){
    b.hit=true;g.burst(X(b.x),Y(b.y),cyan,11);
    if(dist(b)<78)hit()
   }
   if(b.life<=0)bolts.splice(i,1)
  }
  if(boss&&boss.hp>0&&phase<2&&boss.hp<boss.max*(2-phase)/3){
   phase++;g.popup(480,110,phase===1?'Reinforcements!':'Kraken enraged!',red);
   for(let n=-1;n<2;n+=2)spawn(boss.x+n*121,boss.y+50,phase===1?0:1)
  }
  let x=ax(),y=ay();
  if(move){x=move.x;y=move.y;if(hypot(x,y)<17)x=y=0}
  let n=hypot(x,y)||1;
  vx+=(x/n*191-vx)*dt*9;vy+=(y/n*191-vy)*dt*9;
  if(x||y){let a=atan2(y,x)-dir;dir+=atan2(sin(a),cos(a))*dt*16}
  p.x=clamp(p.x+vx*dt,0,2100);p.y=clamp(p.y+vy*dt,0,1440);
  if(hypot(vx,vy)>40&&gameRoll()<dt*26)wake.push({x:p.x-25*cos(dir)+rand(-9,9),y:p.y-25*sin(dir)+rand(-9,9),life:1});
  for(let w of wake)w.life-=dt*1.6;
  if(wake[0]?.life<=0)wake.shift();
  let near=false;
  for(let a of lands){
   let d=dist(a);
   if(d<a.r+9){
    let t=atan2(p.y-a.y,p.x-a.x);p.x=a.x+cos(t)*(a.r+9);p.y=a.y+sin(t)*(a.r+9)
   }
   if(a.i<4&&d<105&&!a.taken&&a.guard.hp<=0){
    a.taken=true;keys++;coins+=16;add(400);hp=Math.min(max,hp+2);
    award(480,228,'Key '+keys+'   +16 gold',gold);
    if(keys===4)boss=spawn(1060,706,3)
   }
   if(a.i>=4&&a.i<6&&d<120){
    near=true;
    if(!lock&&d<90){port=true;cancel();inv=2;return}
   }
  }
  if(!near)lock=false;
  broadside(dt);
  if(finished)return;
  let target=null,range=330;
  for(let e of enemies){
   if(e.hp<=0)continue;
   let d=dist(e),t=atan2(p.y-e.y,p.x-e.x),k=e.type;
   if(d<range){target=e;range=d}
   e.flash-=dt;
   if(d>465&&e!==boss)continue;
   if(d<e.r+16)hit();
   let v=[94,68,56,76][k]*(storm?1.22:1);
   if(k===1||k===3)v*=clamp((d-200)/70,-1,1);
   if(k===2&&dist(e,e.home)>178)t=atan2(e.home.y-e.y,e.home.x-e.x);
   e.t+=dt;
   e.x+=dt*(cos(t)*v-sin(t)*30*sin(e.t*2));
   e.y+=dt*(sin(t)*v+cos(t)*30*sin(e.t*2));
   if(k&&d<450&&(e.cd-=dt)<=0){
    e.cd=[0,2.35,2,1.07][k];
    if(k===3)for(let i=0;i<12;i++)shoot(e,t+i*tau/12,phase===2?183:146,true);
    else for(let i=-k+1;i<k;i++)shoot(e,t+i*.37,146,true)
   }
  }
  if(cd<=0&&target){
   cd=.49;shoot(p,atan2(target.y-p.y,target.x-p.x),617,false);g.fx('shoot')
  }
  for(let i=shots.length-1;i>=0;i--){
   let s=shots[i];s.ttl-=dt;
   s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.ttl>0){
    if(s.foe){if(dist(s)<23){hit();s.ttl=0}}
    else for(let e of enemies)if(e.hp>0&&dist(e,s)<e.r+8){hurt(e,gun);s.ttl=0;break}
   }
   if(s.ttl<=0)shots.splice(i,1)
  }
 }
 function island(a){
  let r=a.r;
  at(X(a.x),Y(a.y),0,()=>{
   D(0,3,r+40,'#38fff228',r+34);
   D(0,2,r+20,'#60e3cf77',r+16,'#d9ffff90',2);
   for(let i=0;i<8;i++){
    let t=i*tau/8;
    D(cos(t)*r*.63,sin(t)*r*.57,r*.48,'#c2fff3',r*.48);
    D(cos(t)*r*.63,sin(t)*r*.57-3,r*.45,'#ffd384')
   }
   D(0,-3,r,G(-r,r,'#fff9bb','#ffc875'),r*.9);
   D(-6,-9,r*.76,'#79c255',r*.62);
   for(let j=0;j<3;j++)at([-r*.62,r*.55,-r*.29][j],[7,-3,-r*.45][j],j*.26,()=>{
    D(-2,7,16,'#19534566',8);
    L('#7f452a',5,0,6,4,-13);
    for(let n=0;n<6;n++)at(4,-13,n*pi/3,()=>P(n%2?'#008169':'#13ac65',0,0,8,-7,18,-4,22,2,10,0,6,4));
    D(3,-13,4,'#d5ee48')
   });
   if(a.i<4&&!a.taken){
    rr(c,-17,-11,34,24,5,'#993c20',gold,3);R(-17,-3,34,4,gold);R(-4,-5,8,10,'#ffeab2')
   }else if(a.i===4||a.i===5){
    for(let i=0;i<7;i++)R(-11,13+i*7,22,6,'#995333');
    R(-14,-15,28,30,'#ffeda2');P('#1470d9',-22,-10,0,-32,22,-10);R(-4,0,9,15,ink)
   }
  })
 }
 function marker(a){
  let x=X(a.x),y=Y(a.y),r=a.r+19;
  if(a.i>=6||a.taken||x<-40||x>1000||y<-46||y>586)return;
  let col=a.i>=4?cyan:a.guard.hp>0?'#ff9488':gold;
  let label=a.i>=4?'PORT':a.guard.hp>0?'GUARD':'LOOT!';
  let best=Infinity,bx,by;
  for(let [u,v] of [[0,-r],[0,r],[-r-22,0],[r+22,0],[-r,-r*.65],[r,r*.65]]){
   let cx=clamp(x+u,48,912),cy=clamp(y+v,19,521);
   let cost=Math.abs(cx-x-u)+Math.abs(cy-y-v);
   if((cx<303&&cy<90)||(cx>300&&cx<660&&cy<74)||(cx>724&&cy<155)||
     (cx>777&&cy>391)||(cx<390&&cy>465))cost+=500;
   if(hypot(cx-480,cy-270)<91)cost+=245;
   for(let e of enemies)if(e.hp>0&&Math.abs(cx-X(e.x))<50+e.r&&Math.abs(cy-Y(e.y))<26+e.r)cost+=140;
   if(cost<best){best=cost;bx=cx;by=cy}
  }
  rr(c,bx-44,by-14,88,28,10,ink,col,1.5);
  T(label,bx,by+1,18,col)
 }
 function sector(r,angle,color,width){
  c.beginPath();c.arc(0,0,r,-arc,angle);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function drawSides(){
  for(let side of sides)at(480,270,bearing(side),()=>{
   let z=side.charge,ready=side.reload<=0;
   if(side.seen||z>0){
    let color=z>0?gold:cyan;
    c.save();
    c.globalAlpha=.09+z*.13;c.fillStyle=color;
    c.beginPath();c.moveTo(0,0);c.arc(0,0,reach,-arc,arc);c.closePath();c.fill();
    c.globalAlpha=.62;
    c.setLineDash([6,10]);
    for(let a of [-arc,arc])L(color,2,48*cos(a),48*sin(a),reach*cos(a),reach*sin(a));
    sector(reach,arc,color,2);c.restore()
   }
   sector(51,arc,ink,8);
   sector(51,-arc+2*arc*(ready?1:1-side.reload/3.8),ready?cyan:'#65adc6',4);
   if(z>0)sector(51,-arc+2*arc*z,gold,7)
  });
  for(let q of volleys)at(X(q.x),Y(q.y),q.t,()=>{
   let f=q.age/.43;
   c.globalAlpha=1-f*f;
   for(let j=-3;j<=3;j++){
    let t=j*.196,r=28+reach*Math.min(1,f*1.95),tail=Math.max(18,r*(f-.02));
    L('#ffb533bb',9,tail*cos(t),tail*sin(t),r*cos(t),r*sin(t));
    L('#fff8c1',3,tail*cos(t),tail*sin(t),r*cos(t),r*sin(t));
    D(r*cos(t),r*sin(t),6,gold,6,'white',2)
   }
   sector(30+f*reach,arc,'white',4)
  })
 }
 function drawVortex(w){
  at(X(w.x),Y(w.y),w.age*4,()=>{
   let live=w.age>=.89;
   c.globalAlpha=Math.min(1,(3.2-w.age)*3);
   D(0,0,107,'#17216070',107,'#96e6ff88',2);
   for(let j=0;j<7;j++)at(0,0,j*tau/7,()=>{
    c.beginPath();c.moveTo(120,0);c.quadraticCurveTo(47,-72,0,0);
    c.strokeStyle=live?'#af9bff':'#8debff';c.lineWidth=5;c.stroke()
   });
   D(0,0,49,live?'#231444':'#91205099',49,red,4);
   if(!live)D(0,0,49*(1-w.age/.89),null,49*(1-w.age/.89),gold,3);
   else D(0,0,27,'#0e092c',27,'#c765fc',5)
  })
 }
 function squid(e){
  at(X(e.x),Y(e.y),0,()=>{
   let r=e.r,k=e.type,b=['#dc3c94','#6047e0','#da3346','#773ed4'][k],h=['#ff9caf','#c196ff','#ff9b47','#ff588a'][k];
   D(0,8,r*1.3,'#04195355',r);
   for(let i=0;i<7;i++)at(0,0,-2+i*.67,()=>{
    let f=sin(time*5+i)*r*.22;
    L(b,r*.31,0,0,f,r,0,r*1.43);
    D(0,r*1.43,r*.15,h)
   });
   D(0,-2,r,e.flash>0?'white':G(-r,r,h,b,'#471451'),r,ink,2);
   D(-.36*r,-.69*r,r*.32,'#ffffff55',r*.12);
   for(let i of [-1,1])at(i*r*.37,0,-i*.39,()=>{
    D(0,0,r*.32,'#fff2a3',r*.23);D(0,0,r*.135,ink)
   });
   if(k===3){
    P(gold,-28,-32,-34,-55,-14,-46,0,-65,14,-46,34,-55,28,-32);
    D(0,-45,6,red);L('#ce7625',5,-28,-30,28,-30)
   }
   if(e.hp<e.max||k>1){R(-r,-r-12,2*r,6,ink);R(-r,-r-12,2*r*e.hp/e.max,6,gold)}
  })
 }
 function draw(){
  R(0,0,960,540,storm?G(0,540,'#292055','#22568f','#181e47'):G(0,540,'#086190','#079fbd','#0072a3'));
  for(let a of sea){
   let x=X(a.x),y=Y(a.y)+sin(time*1.9+a.x)*3;
   if(x<-20||x>980||y<0||y>540)continue;
   L('#a3ffff42',2,x-a.s,y,x,y-2,x+a.s,y)
  }
  c.setLineDash([10,10]);c.strokeStyle='#d9ffff94';c.lineWidth=3;c.strokeRect(X(0),Y(0),2100,1440);c.setLineDash([]);
  c.lineJoin=c.lineCap='round';
  for(let w of wake)D(X(w.x),Y(w.y),w.life*7,'#baffff80');
  for(let a of lands)if(dist(a)<675)island(a);
  for(let w of vortices)drawVortex(w);
  drawSides();
  for(let e of enemies)if(e.hp>0&&dist(e)<680)squid(e);
  for(let a of lands)marker(a);
  for(let b of bolts)at(X(b.x),Y(b.y),0,()=>{
   D(0,0,78,b.hit?'#fff':'#ff1f6640',78,'#ffa389',3);
   if(!b.hit){
    D(0,0,(b.life-.18)*70,null,(b.life-.18)*70,red,3);
    P(gold,-3,-24,14,-24,3,-5,16,-5,-7,24,-2,4,-16,4)
   }else L(cyan,10,0,0,-20,-77,3,-133,-23,-181,11,-540)
  });
  for(let s of shots){
   L(s.foe?'#f667bc':'#fffba4',5,X(s.x),Y(s.y),X(s.x-s.vx*.034),Y(s.y-s.vy*.034));
   D(X(s.x),Y(s.y),s.foe?8:6,s.foe?'#a61065':ink,s.foe?8:6,s.foe?'#ffc399':gold,3)
  }
  if(blast>5.58){
   D(480,270,(6-blast)*607,'#fffed921',(6-blast)*607,'#fffacf',5);
   if(blast>5.92)g.flash?.('#fff4b8',.16);
  }
  // Foaming V-shaped bow wake behind ship
  at(480,270,dir,()=>{
   for(const sgn of [-1,1]){
    c.beginPath();c.moveTo(22,sgn*6);c.quadraticCurveTo(-18,sgn*22,-64,sgn*(30+5*sin(time*7+sgn)));
    c.strokeStyle='rgba(205,252,255,0.45)';c.lineWidth=4;c.stroke();
   }
   if(inv>0&&sin(time*20)>0)c.globalAlpha=.55;
   D(-3,3,37,'#001f4c77',19);
   P('#63351b',-32,-16,8,-15,41,0,8,15,-32,16);
   P('#d88c38',-29,-13,10,-12,36,0,10,12,-29,13);
   for(let i of [-18,-4,10])for(let side of sides){
    let y=side.sign;
    L(ink,8,i,y*9,i,y*19);
    L(side.reload>0?'#7090a5':gold,4,i,y*17,i,y*20)
   }
   const billow=2.5*sin(time*5);
   for(let i of [-18,6]){
    L(ink,4,i,-22,i,22);
    P(G(-21,21,'#ffe8ac','#fff','#d8d5bf'),i,-21,i+12+billow,-16,i+17+billow,0,i+12+billow,16,i,21,i+5,0);
   }
   P('#ee273d',5,0,-24,-6+billow*.5,-19,0,-25,6+billow*.5)
  });
  let goal=boss||lands.filter(a=>a.i<4&&!a.taken).sort((a,b)=>dist(a)-dist(b))[0];
  if(goal){
   let t=atan2(goal.y-p.y,goal.x-p.x);
   if(dist(goal)>211)at(480+90*cos(t),270+90*sin(t),t,()=>P(gold,13,0,-6,-11,-2,0,-6,11))
  }
  rr(c,16,16,240,56,14,ink);T('Hull '+hp+'/'+max,32,34,17,'#fff','left');T(coins+' gold',242,34,17,gold,'right');
  rr(c,30,50,212,10,5,'#ffffff40');rr(c,30,50,212*hp/max,10,5,cyan);
  rr(c,346,16,268,40,14,ink);T(boss?'Defeat the Kraken':'Raid gold islands   '+keys+'/4',480,37,20,gold);
  rr(c,773,16,171,120,13,'#032242e6','#b0f7ff55');
  function dot(a,r,col){D(784+a.x/14,25+a.y/14,r,col)}
  for(let a of lands)dot(a,5,a.i>=6||a.taken?'#426375':a.i<4?gold:'#309dff');
  if(boss)dot(boss,7,red);dot(p,4,'white');
  D(883,463,54,ink,54,blast>0?'#94bdcd':gold,4);
  T(blast>0?blast.toFixed(1):'BLAST',883,463,21,blast>0?'white':gold);
  if(!broadsides){
   rr(c,16,478,324,46,13,ink,cyan,1.5);
   T('Sail side-on to fire a broadside',178,502,18,cyan)
  }else{
   rr(c,16,478,236,46,13,ink);
   sides.forEach((side,i)=>{
    let x=31+i*112;
    T(i?'RIGHT':'LEFT',x,501,15,'white','left');
    T(side.reload>0?side.reload.toFixed(1):'SET',x+92,501,16,side.reload>0?'#b4cbdc':cyan,'right')
   })
  }
  if(boss){
   rr(c,366,48,228,8,4,'#44114f');rr(c,366,48,228*Math.max(0,boss.hp/boss.max),8,4,red)
  }
  if(port){
   R(0,0,960,540,'#02132894');rr(c,242,88,476,358,22,ink,cyan,2);
   T('Shipyard',480,122,30,gold);T(coins+' gold   •   Hull '+hp+'/'+max+'   •   Cannon '+gun,480,156,18);
   ['Repair hull','Cannon +1 damage','Hull +2 capacity','Sail on'].forEach((t,i)=>{
    let cost=price()[i];rr(c,265,181+i*62,430,54,12,i===3?'#127682':'#164566');
    T((i===3?'Space':i+1)+'   '+t,284,209+i*62,20,'white','left');
    if(cost)T(!i&&hp===max?'Full':cost+' gold',675,209+i*62,19,cost>coins?'#91aabf':gold,'right')
   })
  }
 }
 return {update,draw,key,pointer,cancel}
}

// === playflock ===
function playflock(g){
 const {c,R,D,L,P,T,G,at,ax,ay,tau,action}=spTools(g), {sin,cos,hypot}=Math;
 const endless=g.mode===1;
 const mint='#79ffe1',rose='#ff607d',gold='#ffdb73';
 const names=['Sparkfin','Flame tang','Sun sail','Reef lion'],sizes=[21,29,38,48],goals=[8,12,16,20];
 const rocks=[[213,389,50],[735,200,46],[574,515,75],[39,105,54],[946,468,58]];
 const school=[],dust=Array.from({length:105},()=>[rand(0,960),rand(0,540),rand(1,3),rand(6,26)]);
 let trail=[],x=457,y=276,vx=0,vy=0,face=1,dx=1,dy=0,t=0,hp=3,stage=0,bites=0,points=0,chain=0,last=-5,shield=0,cool=0,dash=0,pool=false,target=null,held=false,tap=-1,want=false,wave=0,chomp=0;
 const radius=()=>sizes[stage]+bites/goals[stage]*4;
 const zone=()=>[480+316*sin(t*.19-1.45),262+116*cos(t*.32+2)];
 // The pearl attracts hunters. Reach the moving refuge to turn the tide.
 const lilac='#edbeff',duration=5.5;
 const beds=[[672,397],[156,208],[480,137],[843,362],[361,437],[614,259],[279,155],[880,152],[106,451]];
 let shell=beds[0],carrying=false,whirl=0,rest=0,catchCount=0;
 function tide(dt,a,b,r){
  if(whirl>0){
   whirl=Math.max(0,whirl-dt);
   if(!whirl){
    shield=Math.max(shield,.9);
    for(const f of school)f.stunned=false;
    rest=4
   }
   return
  }
  if(rest>0){
   rest-=dt;
   if(rest<=0){
    const sites=beds.filter(([u,v])=>hypot(u-a,v-b)>310&&hypot(u-x,v-y)>222);
    shell=sites[Math.floor(rand(0,sites.length))]||beds[0];
    g.burst(...shell,lilac,12);g.ring?.(...shell,lilac,56)
   }
   return
  }
  if(!carrying&&hypot(x-shell[0],y-shell[1])<r+15){
   carrying=true;cool=0;g.fx('jump');g.note?.(74,.14,'sine',.24);g.burst(...shell,lilac,15);
   g.popup(x,y-35,'To the green pool!',mint)
  }
  if(carrying&&pool){
   carrying=false;whirl=duration;catchCount=0;cool=0;
   points+=250;g.score(points);g.medal(0);g.fx('clear');g.burst(x,y,lilac,38);
   g.ring?.(x,y,lilac,135);g.flash?.(lilac,.24);g.chord?.([64,69,76,81],.34,'triangle',.28);
   g.popup(x,y-35,'Whirlpool!  +250',lilac)
  }
 }
 function make(r,X,Y,d){
  return {x:X??(d>0?-r*2:960+r*2),y:Y??rand(93,480),r,d,s:rand(60,109)+stage*9,phase:rand(0,tau),hunt:0,wait:rand(.7,2),tilt:0}
 }
 function spawn(){
  let hunters=school.filter(f=>f.r>sizes[stage]).length;
  let r=hunters<3+stage+(endless?1+Math.min(wave,3):0)?[27,36,46,59][Math.min(3,stage+(hunters%2))]:rand(11,16)+Math.floor(rand(0,stage+1))*6;
  school.push(make(r,null,null,gameRoll()<.5?-1:1))
 }
 for(let i=0;i<13;i++) school.push(make(rand(11,16),68+i*69,100+(i*143)%361,i%3?-1:1));
 school.push(make(27,80,302,1),make(36,830,369,-1),make(27,664,105,-1));
 function key(k){if(action(k))want=true}
 function pointer(type,X,Y){
  if(type==='down'){if(t-tap<.32)want=true;tap=t;held=true}
  if(held)target=[X,Y];
  if(type==='up')held=false
 }
 function cancel(){held=false;target=null;tap=-1;want=false}
 function repel(f,r){
  for(let [a,b,s] of rocks){
   let u=f.x-a,v=f.y-b,l=hypot(u,v)||1,k=s+r-l;
   if(k>0){f.x+=u/l*k;f.y+=v/l*k}
  }
 }
 function update(dt){
  t+=dt;chomp=Math.max(0,chomp-dt);
  let r=radius(),u=ax(),v=ay(),speed=241+stage*9+(whirl?50:0);
  if(u||v)target=null;
  if(target){
   u=target[0]-x;v=target[1]-y;
   speed=Math.min(speed,hypot(u,v)*9);
   if(speed<36){u=v=0;if(!held)target=null}
  }
  let n=hypot(u,v);
  if(n){u/=n;v/=n}
  if(want&&cool<=0){
   dx=n?u:face;dy=n?v:0;dash=.2;cool=2.25;g.fx('jump');g.ring?.(x,y,mint,48)
  }
  want=false;
  if(dash>0){vx=dx*735;vy=dy*735;dash-=dt}
  else{vx+=(u*speed-vx)*dt*16;vy+=(v*speed-vy)*dt*16}
  if(Math.abs(vx)>12)face=Math.sign(vx);
  let p={x:x+vx*dt,y:y+vy*dt};repel(p,r*.72);
  x=clamp(p.x,r+3,957-r);y=clamp(p.y,64+r*.65,532-r*.65);
  if(!trail.length||hypot(x-trail[0].x,y-trail[0].y)>6)trail.unshift({x,y,life:dash>0?.34:.16});
  trail=trail.filter(q=>(q.life-=dt)>0).slice(0,36);
  let [a,b]=zone();pool=hypot(x-a,y-b)<72;
  tide(dt,a,b,r);
  cool=Math.max(0,cool-dt*(pool?4:whirl?3:1));shield-=dt;
  for(let i=school.length-1;i>=0;i--){
   const f=school[i],dist=hypot(f.x-x,f.y-y);
   if(whirl&&f.r>sizes[stage])f.stunned=true;
   const bad=f.r>sizes[stage]&&!whirl,chase=bad&&dist<(carrying?351:244)&&!pool&&shield<=0;
   if(!bad)f.hunt=0;
   f.wait-=dt;f.hunt-=dt;
   if(chase&&f.wait<0&&Math.abs(x-f.x)>45){
    f.d=Math.sign(x-f.x);f.hunt=.84;f.wait=rand(2.5,4);
    f.tilt=clamp((y-f.y)/Math.abs(x-f.x),-1.1,1.1)
   }
   let pace=f.s*(bad?(endless?1.24:1.04):.83),rise=31*sin(t*2+f.phase);
   if(f.hunt>0){
    pace=f.hunt>.5?4:245+stage*28+(endless?48+Math.min(10,wave)*10:0);
    rise=pace*f.tilt
   }else if(chase)rise=clamp(y-f.y,-62,62);
   else if(!bad&&dist<92){pace*=1.38;rise+=Math.sign(f.y-y)*46}
   if(whirl){
    if(f.stunned){pace*=.42;rise*=.45}
    const force=clamp(1-dist/(126+r),0,1)*650/(dist||1);
    f.x+=((x-f.x)-(y-f.y)*.33)*force*dt;
    f.y+=((y-f.y)+(x-f.x)*.33)*force*dt
   }
   f.x+=f.d*pace*dt;f.y+=rise*dt;
   // Slide around the reef in the direction of travel.
   for(let [rx,ry,s] of rocks)if(Math.abs(f.x-rx)<s+f.r*.54&&Math.abs(f.y-ry)<s+f.r*.54)
    f.y+=(f.y<ry?-1:1)*dt*105;
   repel(f,f.r*.45);
   f.y=clamp(f.y,65+f.r*.58,533-f.r*.6);
   f.pitch=clamp(rise/370,-.45,.45);
   if(f.x< -f.r*2-5||f.x>965+f.r*2){school.splice(i,1);continue}
   if(hypot((x-f.x)*.81,y-f.y)>(r+f.r)*(bad?.53:.75))continue;
   if(bad){
    if(shield>0||pool||dash>0)continue;
    if(carrying){
     carrying=false;rest=1.4;g.popup(x,y-38,'Pearl lost',lilac);
     g.burst(x,y,lilac,15)
    }
    hp--;shield=2.2;last=-5;g.fx('hit');g.shake(6);g.flash?.(rose,.28);g.ring?.(x,y,rose,68);g.burst(x,y,rose,19);
    f.d=f.x>x?1:-1;f.hunt=0;f.wait=3;
    if(!hp){g.over('Caught in the current',names[stage]+'  •  '+bites+' of '+goals[stage]+' bites');return}
   }else{
    school.splice(i,1);chain=t-last<2.4?Math.min(chain+1,5):1;last=t;chomp=.18;
    let add=10*Math.round(f.r/6)*chain;
    if(f.stunned){
     add+=180;
     if(++catchCount===1)g.medal(1);
     if(catchCount===3)g.medal(2);
    }
    const hue=f.stunned?lilac:mint;
    points+=add;g.fx('score');g.note?.(60+chain*3+(f.stunned?7:0),.11,'sine',.2);g.burst(f.x,f.y,hue,f.stunned?18:7);g.popup(f.x,f.y-13,'+'+add,hue);
    if(++bites>=goals[stage]){
     points+=500*(stage+1);g.burst(x,y,gold,42);g.fx('clear');
     g.ring?.(x,y,gold,130);g.flash?.(gold,.28);g.chord?.([60,64,67,72,76],.4,'triangle',.3);
     if(stage===3&&!endless){g.score(points+hp*500);g.over('Crowned ruler of the reef','All four species mastered!');return}
     if(stage===3)wave++;else stage++;
     bites=0;r=radius();hp=Math.min(3,hp+1);shield=2;cool=0;
     g.popup(x,y-46,wave?'Surge '+wave+'!':'EVOLVED: '+names[stage]+'!',gold)
    }
    g.score(points)
   }
  }
  while(school.length<17+stage*2)spawn()
 }
 const body=new Path2D('M-18 0Q-5 -17 11 -10Q18 -8 21 0Q18 10 6 11Q-8 12 -18 0Z');
 const tail=new Path2D('M-13 0Q-23 -12 -30 -11Q-26 -2 -29 11Q-20 8 -13 0Z');
 const fin=new Path2D('M-2 1Q-7 -1 -13 5Q-6 10 -2 1');
 const fill=(path,col)=>{c.fillStyle=col;c.fill(path)};
 function fish(X,Y,size,dir,pitch,kind,phase){
  let hero=kind===2,bad=kind===1,dizzy=kind===3;
  let hi=hero?gold:bad?rose:mint,lo=hero?'#fb4c29':bad?'#54165e':'#0973c2';
  at(X,Y,pitch*dir,()=>{
   const sc=hero?1+chomp*.8:1;
   c.scale(size/20*dir*sc,size/20*sc);
   if(dizzy){hi='#f6cfff';lo='#6624ba'}
   let wave=sin(t*10+phase);
   at(-16,0,wave*.17,()=>{c.translate(16,0);fill(tail,G(-10,10,hi,lo,hi))});
   P(hi,-12,-4,-7,-13,0,-16,9,-8);
   if(hero&&stage>0){
    for(let j=0;j<=stage;j++)P(j%2?'#ff6545':gold,4-j*5,-6,-6-j*5,-17-stage*2,-3-j*5,-5);
    P(gold,3,9,-9,14+stage*2,-8,6)
   }
   if(bad)P(rose,-5,-9,-8,-19,5,-10);
   fill(body,G(-11,11,hi,hero?'#ff9127':bad?'#802867':dizzy?'#c679fb':'#18cfcb',lo));
   c.save();c.clip(body);
   D(4,12,17,bad?'#ff8096':'#fff1ce',6);
   if(hero){
    for(let i=0;i<=stage+1;i++){
     let a=3-i*5;
     L('#70294a',4.8,a,-13,a-2,-2,a+2,11);L('#fff3cd',3,a,-13,a-2,-2,a+2,11)
    }
   }else for(let i=0;i<3;i++)D(-6+i*4,-4,1.3,hi);
   c.restore();
   at(0,0,wave*.19,()=>fill(fin,G(0,7,lo,hi)));
   D(11,-3,bad?3.6:4.7,'#fff');D(12,-3,bad?2.1:3.2,'#091237');D(13,-4,1,'#fff');
   if(dizzy){
    D(11,-3,4.7,'#622899');
    L('#fff',1.5,9,-5,13,-1);L('#fff',1.5,9,-1,13,-5);
    D(16,4,2,'#321550')
   }else if(bad){
    L('#4c144a',2.3,7,-8,16,-4);
    P('#290f35',9,2,21,1,18,7,12,6);
    for(let i=11;i<19;i+=3)P('#fff',i,1.7,i+2.8,1.4,i+1.4,4.7)
   }else L('#331b47',1.2,14,3,16,4.5,20,3)
  })
 }
 function reef(a,b,r){
  at(a,b,0,()=>{
   c.scale(r/50,r/50);
   for(let j=-2;j<3;j++){
    at(j*13,-28+Math.abs(j)*4,j*.48,()=>{
     let col=j%2?'#ff8168':'#fa4277';
     L(col,6,0,1,-2,-14,3,-23,3,-31+sin(j+1)*7);
     L(col,4,0,-9,8,-12,10,-20);
     L(col,4,-1,-16,-9,-22,-9,-27);
     D(10,-20,2,'#ffd68d');D(-9,-27,2,'#ffc49c')
    })
   }
   D(0,0,50,G(-48,50,'#43c9bb','#243e7d','#100f40'),48);
   for(let j=-2;j<3;j++){
    let z=-39+j*j*5;
    D(j*16,z,16,'#123264',10);D(j*16,z-5,16,'#1eb0a8',8);D(j*16,z-7,14,'#7aefd5',4);
    D(j*14,z+22,5,'#142152',7)
   }
  })
 }
 function jewel(X,Y,s){
  at(X,Y,0,()=>{
   c.scale(s,s);
   D(0,0,15,G(-15,15,'#ffffff','#ffb3ed','#7853ed'),15,'#fff8fd',2);
   D(-5,-6,5,'#fff',4);
   const h=9+3*cos(t*5);
   P('#fff',10,-11-h,12,-13,19,-11,12,-9,10,-11+h,8,-9,1,-11,8,-13)
  })
 }
 function clam(){
  const [u,v]=shell;
  at(u,v,0,()=>{
   D(0,0,49+3*sin(t*3),'#faa0ff31',47,'#ffdbff83',2);
   for(let i=-3;i<=3;i++)at(0,20,i*.365,()=>{
    D(0,-22,10,G(-49,0,'#ffdaff','#cf77fb','#521780'),24,'#582575',2);
    L('#fff8ffad',2,0,-40,0,-16)
   });
   D(0,17,33,'#39146a',10,lilac,3);
   jewel(0,2+4*sin(t*3),1);
   D(0,24,29,G(15,34,'#ffdcfd','#d781f5','#71219e'),8);
   rr(c,-40,-61,80,25,11,'#231243df');T('PEARL',0,-48,16,'#ffe9ff')
  })
 }
 function currents(a,b,r){
  if(carrying){
   const angle=Math.atan2(b-y,a-x),len=hypot(b-y,a-x);
   at(x,y,angle,()=>{
    for(let i=0;i<10;i++){
     const k=(i/10+t*.53)%1,pos=(r+13)+(len-r-13)*k;
     D(pos,5*sin(k*14),2+2*k,'#d7fff1c9')
    }
    L('#154875',8,r+24,-9,r+34,0,r+24,9);
    L('#fff',4,r+24,-9,r+34,0,r+24,9)
   });
   D(a,b,78+5*sin(t*5),null,78+5*sin(t*5),'#fffed8',3)
  }else if(whirl){
   const radius=r+126;
   at(x,y,t*3.8,()=>{
    const glow=c.createRadialGradient(0,0,0,0,0,radius);
    glow.addColorStop(0,'#fbd0ff98');glow.addColorStop(.75,'#ac59f459');glow.addColorStop(1,'#973cff00');
    D(0,0,radius,glow);
    for(let i=0;i<6;i++){
     c.rotate(tau/6);c.beginPath();
     c.moveTo(r*.5,0);
     c.bezierCurveTo(r*.7,70,radius*.87,70,radius,0);
     c.strokeStyle=i%2?'#c1fdffa5':'#ffe6ffae';c.lineWidth=i%2?2:4;c.stroke();
     D(radius,0,3,'#fff')
    }
   })
  }
 }
 function draw(){
  c.lineCap='round';c.lineJoin='round';
  R(0,0,960,540,G(0,540,'#38d3d8','#0d8caf','#084875','#111347'));
  for(let i=0;i<12;i++){
   let b=i*105+32*sin(i*5+t*.24);
   P(G(0,412,'#b2fdfa35','#56e9ff00'),b,0,b+18+i%3*34,0,b-65,415,b-199,415)
  }
  for(let i=0;i<24;i++){
   let a=i*46,b=494+59*sin(i*1.4);
   D(a,b,69,'#051f5555',68);
   for(let j=0;j<3;j++){
    let h=119+44*cos(i*9+j*2),X=a+j*11;
    P('#0a2755aa',X-11,540,X-13,600-h,X+9*sin(t+i+j),540-h,X+9,603-h,X+6,540)
   }
  }
  for(let [a,b,s,w] of dust){
   let k=(b+540-t*w%540)%540;
   D(a+sin(k*.05)*6,k,s,'#a4ffff42',s,'#abffff44')
  }
  for(let rock of rocks)reef(...rock);
  let [a,b]=zone(),glow=c.createRadialGradient(a,b,0,a,b,106);
  glow.addColorStop(0,'#23ffa777');glow.addColorStop(.65,'#30ffcbc0');glow.addColorStop(1,'#18ffc000');
  D(a,b,106,glow);D(a,b,72,null,72,'#b4ffefab',2);
  for(let i=0;i<31;i++){
   let n=t*.65+i*2.4,s=70*Math.sqrt(i/30);
   D(a+s*cos(n),b+s*sin(n),2+sin(n*4),'#dcfff4')
  }
  if(!whirl&&!carrying&&rest<=0)clam();
  currents(a,b,radius());
  for(const f of school)if(!whirl&&f.r>sizes[stage]&&f.hunt>.5){
   const len=(245+stage*28+(endless?48+Math.min(10,wave)*10:0))*.5;
   c.save();c.setLineDash([9,7]);
   L('#ff9288df',4,f.x,f.y,f.x+len*f.d,f.y+len*f.tilt);c.restore()
  }
  for(let f of school){
   let bad=f.r>sizes[stage]&&!whirl;
   if(bad)D(f.x,f.y,f.r*1.12,'rgba(255,64,104,0.12)',f.r*1.12,'rgba(255,96,125,0.34)',1.5);
   else if(hypot(f.x-x,f.y-y)<180)D(f.x,f.y,f.r*1.15,'rgba(121,255,225,0.1)');
   fish(f.x,f.y,f.r,f.d,f.pitch||0,bad?1:f.stunned?3:0,f.phase);
   if(f.stunned){
    for(let j=0;j<3;j++){
     const a=t*5+j*tau/3;
     T('✦',f.x+cos(a)*f.r*.55,f.y-f.r*.85+sin(a)*6,18,gold)
    }
   }
   if(bad&&f.hunt>.5)T('!',f.x,f.y-f.r-9,28,'#ffcd80')
  }
  if(target)D(...target,9,null,9,'#d4ffffaa',2);
  for(let q of trail)D(q.x,q.y,q.life*38,q.life>.16?'#fff5b68f':'#a4fff692');
  let r=radius();
  if(pool||shield>0||dash>0)D(x,y,r*1.48,'#a4ffed33',r*1.48,dash>0?gold:'#cbfffb',3);
  fish(x,y,r,face,clamp(vy/470,-.59,.59),2,0);
  if(carrying)jewel(x-face*(r+11),y+cos(t*5)*8,.8);
  if(whirl){
   c.beginPath();c.arc(x,y,r+9,-tau/4,tau*(whirl/duration-.25));
   c.strokeStyle=whirl<1?gold:'#fff1ff';c.lineWidth=4;c.stroke()
  }
  if(t<4&&bites===0&&!carrying&&!whirl){T('YOU',x,y-r-26,17,'#fff');P(gold,x-6,y-r-15,x+6,y-r-15,x,y-r-8)}
  rr(c,14,10,932,46,19,'#031830db','#ffffff42');
  for(let j=0;j<3;j++){
   let x=43+j*32,col=j<hp?rose:'#476481';
   D(x-5,30,7,col);D(x+5,30,7,col);P(col,x-11,34,x+11,34,x,45)
  }
  T(wave?'Surge '+wave:names[stage],146,34,20,gold,'left');
  for(let j=0;j<4;j++)D(278+j*14,33,5,j<=stage?gold:'#426179');
  rr(c,348,26,194,14,7,'#43607a');
  rr(c,348,26,194*bites/goals[stage],14,7,mint);
  T(bites+' / '+goals[stage],586,34,18);
  if(whirl)T('✦ '+catchCount+'  ·  '+whirl.toFixed(1)+'s',697,34,18,lilac);
  else if(carrying)T('TO POOL',697,34,18,mint);
  else T(pool?'SAFE':chain>1&&t-last<2.4?'×'+chain+' CHAIN':'',697,34,18,pool?mint:gold);
  T('DASH',801,34,17,cool?'#b9d3de':mint);
  rr(c,838,26,88,14,7,'#43607a');rr(c,838,26,88*(1-cool/2.25),14,7,mint)
 }
 return {update,draw,key,pointer,cancel}
}
