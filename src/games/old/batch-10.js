// === playsummit ===
function playsummit(g){
 const {c,R,D,L,P,G,T,at,pi}=spTools(g),solo=g.mode===1,
 green='#53ffbe',gold='#ffda5f',ink='#171f38',white='#fff8df',
 names=['Ember Bluff','Mist Spire','Rose Pass','Moon Needle'],
 palettes=[['#328bd3','#ffcc86','#ed9570','#753956','#482c49'],['#156d9c','#bcffed','#66cdd6','#345779','#1b3451'],['#864bb1','#ffa275','#ff8e97','#813966','#3f294d'],['#111846','#7a8cde','#829ce0','#393e76','#232445']];
 let wall=0,n=0,hp=100,points=0,time=0,phase=0,dir=0,chain=0,tap=0,fall=0,change=0,
 angle=0,spin=0,camX=0,camY=0,grace=0,awake=false,here={x:0,y:0,k:0},trail=[],holds;
 const violet='#d7acff', panel='#10162df2';
 let charge=0,perfectJumps=0,launch=null,target;
 let chalk=[],sweat=[],sweatCd=0,flagBurst=0;
 const total=()=>7+wall*2, tol=()=>.213-wall*.019-(solo?.053:0);
 const ready=()=>charge===2&&total()-n>=2&&!change&&!launch;
 function puffChalk(wx,wy,count=10,spread=1){
  for(let i=0;i<count&&chalk.length<120;i++){
   const ang=rand(0,pi*2),spd=rand(12,52)*spread;
   chalk.push({x:wx+rand(-14,14),y:wy+rand(-8,8),vx:Math.cos(ang)*spd+rand(8,22),vy:Math.sin(ang)*spd-rand(10,32),r:rand(4,10)*spread,grow:rand(14,28),life:rand(.42,.82),maxLife:.82})
  }
 }
 function summitCelebrate(wx,wy){
  const sx=480+wx-camX,sy=295+wy-camY;
  flagBurst=1.55;
  puffChalk(wx,wy,20,1.45);
  g.ring?.(sx,sy-48,gold,145);
  g.ring?.(sx,sy-48,'#ff6350',95);
  g.flash?.('#fff3c4',.26);
  g.hitstop?.(.04);
  g.chord?.([60,64,67,72],.48,'triangle',.34);
  g.note?.(76,.42,'triangle',.3);
  g.burst(sx,sy-52,gold,28);
  g.burst(sx,sy-52,'#ff6350',18)
 }
 function route(){
  const a=rand(.285,.715);
  target={x:here.x+310*(a-.5),y:here.y-162,k:5,a};

  let pair=gameRoll()<.5?1:0;
  holds=[-1,1].map((d,i)=>{
   let a=rand(.33,.78),k=0;
   if(n===total()-1)k=4;
   else if(i===pair)k=(n%3===2||hp<38)?1:2;
   else if(wall&&gameRoll()<.24+.1*wall)k=3;
   if(k===2)a=rand(.46,.67);
   if(k===3)a=rand(.73,.81);
   return {x:here.x+d*(54+a*137),y:here.y-rand(68,105),k,a};
  })
 }
 route();
 const aim=()=>dir===2?target:holds[dir>0?1:0],reach=()=>.5-.5*Math.cos(phase),
 width=h=>h===target?.075+tol()*.31:tol()*(h.k===2?.79:h.k===3?1.3:1);
 function land(){
  const {to,perfect}=launch;
  launch=null;
  if(perfect&&++perfectJumps===2)g.medal(2);
  let finish=n+2===total();
  if(finish){change=1.55;g.medal(1)}
  chain=perfect?chain+1:0;
  hp=Math.min(hp+10,100);
  let value=(perfect?650:375)+(finish?Math.ceil(hp)*5:0);
  points+=value;g.score(points);
  trail.push(here);here=to;n+=2;
  let x=480+here.x-camX,y=295+here.y-camY;
  g.fx('score');g.burst(x,y,violet,30);g.shake(2);
  puffChalk(here.x,here.y,perfect?18:13,1.25);
  g.ring?.(x,y,perfect?gold:violet,perfect?96:68);
  g.note?.(perfect?76:72,.22,'triangle',.3);
  if(perfect)g.hitstop?.(.03);
  if(finish)summitCelebrate(here.x,here.y);
  g.popup(x,y-26,(perfect?'Perfect dyno!  +':'Dyno!  +')+value,perfect?gold:violet);
  g.popup(x,y+45,'+10 grip',green);
  spin=(to.a-.5)*16;
  if(!finish)route()
 }
 function tryGrip(){
  const h=aim(),error=Math.abs(reach()-h.a),perfect=error<width(h)*.39;
  if(dir===2){
   const hit=error<=width(h);
   charge=hit?0:1;
   g.fx('jump');g.burst(480,295,'#fff8f3',16);
   puffChalk(here.x,here.y,12,1.1);
   g.note?.(65,.14,'triangle',.22);
   launch={to:h,perfect,elapsed:0,q:reach(),hit};
   dir=phase=0;
   return
  }
  if(error<=width(h)){
   if(h.k===2&&perfect)g.medal(0);
   charge=Math.min(2,charge+Number(perfect)+Number(h.k===2));
   const finish=h.k===4;
   chain=perfect?chain+1:0;
   let value=50+Math.min(5,chain)*25+(h.k===2?150:0);
   hp=clamp(hp-(perfect?1:4)+(h.k===1?27:0),0,100);
   if(finish){value+=Math.ceil(hp)*5;change=1.55}
   points+=value;g.score(points);
   let x=480+h.x-camX,y=295+h.y-camY;
   g.popup(x,y-33,(perfect?'Perfect!  ':'')+'+'+value,perfect?gold:white);
   if(h.k===1)g.popup(x,y+46,'+27 stamina',green);
   g.burst(x,y,perfect?gold:white,perfect?20:10);g.fx(perfect||finish?'score':'jump');
   puffChalk(h.x,h.y,perfect?15:10,perfect?1.2:1);
   g.ring?.(x,y,perfect?gold:'#fff8df',perfect?68:42);
   g.note?.(60+Math.min(12,chain*2)+(perfect?4:0),.14,'triangle',.24);
   trail.push(here);here=h;n++;grace=2.3-wall*.21;
   angle=-dir*.69;spin=dir*2.8;
   if(finish)summitCelebrate(h.x,h.y);
   else route()
  }else{
   chain=0;hp-=solo?20:12;fall=.34;angle=dir*.68;spin=dir*2;
   g.fx('hit');g.shake(3);g.burst(480,298,'#ff9367',10);
   puffChalk(here.x,here.y,8,.85);
   g.note?.(45,.15,'sawtooth',.18);
   g.popup(480,235,(reach()<h.a?'Too short':'Too far')+'  −'+(solo?20:12),'#ffc5ac')
  }
  dir=phase=0
 }
 function update(dt){
  time+=dt;
  camX+=(here.x-camX)*dt*11;camY+=(here.y-camY)*dt*11;
  spin+=(-100*Math.sin(angle)-11*spin)*dt;angle+=spin*dt;
  if(flagBurst>0)flagBurst=Math.max(0,flagBurst-dt);
  for(const p of chalk){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-1.9*dt);p.vy*=Math.exp(-2.1*dt);p.vx+=16*dt;p.r+=p.grow*dt;p.life-=dt
  }
  if(chalk.length)chalk=chalk.filter(p=>p.life>0);
  if(hp<32&&!change&&!launch){
   sweatCd-=dt;
   if(sweatCd<=0){
    sweatCd=clamp(.09+hp*.006,.09,.28);
    const sx=480+here.x-camX+Math.sin(angle)*52,sy=295+here.y-camY+30;
    const sgn=gameRoll()<.5?-1:1;
    sweat.push({x:sx+rand(-16,16),y:sy+rand(-22,6),vx:sgn*rand(38,85),vy:rand(-70,-22),life:.55,maxLife:.55})
   }
  }
  for(const s of sweat){s.x+=s.vx*dt;s.vy+=260*dt;s.y+=s.vy*dt;s.life-=dt}
  if(sweat.length)sweat=sweat.filter(s=>s.life>0);
  if(change>0){
   if((change-=dt)<=0){
    if(wall===3){g.over('Above the clouds','All four cliffs conquered');return}
    wall++;change=n=chain=perfectJumps=0;hp=100;here={x:0,y:0,k:0};camX=camY=angle=spin=0;trail=[];chalk=[];sweat=[];awake=false;route()
   }
   return
  }
  if(launch){
   launch.elapsed+=dt;
   if(launch.elapsed>=.49){
    if(launch.hit)land();
    else{
     launch=null;fall=.35;chain=0;hp-=solo?24:15;
     g.popup(480,235,'Missed dyno  −'+(solo?24:15),'#ffb896');
     g.fx('hit');g.shake(4);g.burst(480,295,'#ffac93',18);
     if(hp<=0){hp=0;g.over('Out of grip',names[wall]+' · '+n+' of '+total()+' holds')}
    }
   }
   return
  }
  if(awake)hp-=dt*((solo?4.8:2.45)+wall*.52);
  if(here.k===3&&(grace-=dt)<=0){
   here.k=0;hp-=20;g.shake(5);g.fx('boom');g.burst(480,295,'#fe603c',25);g.popup(480,264,'Cracked!  −20','#ffac93')
  }
  fall-=dt;
  if(hp<=0){hp=0;g.over('Out of grip',names[wall]+' · '+n+' of '+total()+' holds');return}
  let d=tap||(ready()&&g.down('ArrowUp')?2:0)||(g.down('ArrowRight')||g.down('KeyD')?1:0)-(g.down('ArrowLeft')||g.down('KeyA')?1:0);
  if(dir&&dir!==d)tryGrip();
  if(d&&!launch&&(d!==2||ready())&&fall<=0&&!change&&Math.abs(camY-here.y)<12){
   if(!dir)puffChalk(here.x,here.y,5,.7);
   dir=d;awake=true;phase+=dt*(dir===2?2.22+wall*.17+(solo?.34:0):2.65+wall*.24+(solo?.65:0))
  }
  if(hp<=0&&!change){hp=0;g.over('Out of grip',names[wall]+' · '+n+' of '+total()+' holds')}
 }
 const noise=i=>Math.abs(Math.sin(i*129.127)*739.236)%1;
 function landscape(){
  const [s,e,h,m,b]=palettes[wall];
  R(0,0,960,540,G(0,410,s,e));
  D(121,143,61,'#fff4b71e');D(121,143,51,'#fff7da44');D(121,143,45,white);
  for(let j=0;j<40;j++){
   if(wall===3)D(noise(j)*960,noise(j+17)*270,1.3,'#ffffffb0');
   else D((noise(j)*1080+time*6)%1080-60,105+noise(j+27)*172,noise(j+74)*74,'#fff9dd44',noise(j+62)*7)
  }
  // Far & mid mountain-wind parallax cloud banks
  for(let layer=0;layer<2;layer++){
   const spd=layer?24:11,parX=layer?.08:.035,parY=layer?.07:.03,alpha=layer?'#ffffff44':'#fff8e62c';
   for(let j=0;j<7;j++){
    const cx=((noise(j*13+layer*5)*1180+time*spd-camX*parX)%1180+1180)%1180-110;
    const cy=84+layer*68+noise(j*19+layer)*108-camY*parY%180;
    const cw=52+noise(j*7+layer)*56;
    D(cx,cy,cw,alpha,12+layer*4);
    D(cx-cw*.45,cy+4,cw*.62,alpha,9+layer*3);
    D(cx+cw*.42,cy+5,cw*.55,alpha,8+layer*3);
    if(layer)L('#ffffff30',1.6,cx-cw*1.1,cy+2,cx+cw*1.25,cy+2)
   }
  }
  for(let j=0;j<3;j++){
   let off=(camX*(j+1)*.04)%100;
   for(let i=-1;i<12;i++){
    let x=i*100-off,y=285+j*83-115*noise(i+j*16)+18*Math.sin(camY*.002),a=[h,m,b][j];
    P(a,x-167,540,x-17,y+14,x,y,x+16,y+8,x+147,540);
    P('#20153825',x,y,x+16,y+8,x+147,540,x+40,540,x+18,y+68)
   }
  }
  for(let i=0;i<5;i++){
   let x=755+39*i+Math.sin(time*.4)*40,y=125+Math.sin(i*3)*25+i*9,f=5*Math.sin(time*4+i);
   L(ink,2,x-10,y-f,x,y+3,x+9,y-f)
  }
  let off=clamp(-camX*.13,-50,50);
  for(let i=-2;i<8;i++){
   let y=i*103-camY%103,j=i+Math.trunc(camY/103),x=off+223+noise(j)*57;
   let r=off+707+noise(j+7)*47;
   P(b,x,y-50,r,y-60,r+20,y+38,r-20,y+110,x+22,y+117,x-15,y+33);
   P(m,x,y-50,x+114,y+4,x+76,y+86,x+16,y+70,x-15,y+33);
   P(h,x,y-50,x+49,y-6,x-5,y+50,x-15,y+33);
   P(m,r-65,y-24,r+20,y+38,r-20,y+110,r-112,y+63);
   for(let a=0;a<8;a++){
    let u=x+55+noise(j*8+a)*(r-x-115),v=y+noise(j*8+a+2)*58-37;
    P(a%2?'#ffffff09':'#110f2133',u,v,u+noise(a+4)*60,v-10,u-27,v+65,u-42,v+42)
   }
  }
  // Foreground crisp alpine wind-streak wisps
  for(let i=0;i<6;i++){
   const wx=((i*211+time*(95+i*18)-camX*.22)%1140+1140)%1140-100;
   const wy=95+((i*97-camY*.18)%330+330)%330;
   L('#ffffff24',1.8,wx,wy,wx+42+i*8,wy-3+Math.sin(time*3+i)*2,wx+78+i*10,wy)
  }
 }
 function rock(h,active=false){
  let x=h.x-camX+480,y=h.y-camY+295;
  if(y>580)return;
  let k=h.k,col=['#77e3ff',green,gold,'#ff7959',white,violet][k];
  at(x,y,0,()=>{
   if(active){
    const selected=dir&&h===aim(),good=selected&&Math.abs(reach()-h.a)<=width(h);
    D(0,0,40+Math.sin(time*5)*2,good?'#53ffbe55':null,34,good?green:selected?white:col+'85',selected?5:2);
    if(k===5&&n===total()-2){
     L(white,4,0,-10,0,-53);
     P('#ff6350',0,-53,50,-43+3*Math.sin(time*6),0,-29)
    }
    if(k===4){L(white,4,0,-9,0,-74);P('#ff6350',0,-74,53,-64+3*Math.sin(time*6),0,-46)}
   }
   D(2,9,36,'#150f2577',20);
   P(G(-16,22,col,ink),-32,3,-18,-15,19,-13,32,-2,21,19,-24,16);
   P(col,-32,3,-18,-15,19,-13,32,-2,11,6,-21,8);
   L(white,3,-24,-6,-17,-14,18,-12);
   if(k===1){L(ink,6,-8,-3,8,-3);L(ink,6,0,-11,0,5)}
   if(k===2||k===4){
    let p=[];for(let i=0;i<10;i++){let a=i*pi/5,r=i%2?5:12;p.push(Math.sin(a)*r,-3-Math.cos(a)*r)}P(ink,...p)
   }
   if(k===5){
    for(let i of [-8,1])L(ink,4,-10,i+4,0,i-2,10,i+4)
   }
   if(k===3)L(ink,4,6,-13,-6,-2,3,1,-8,15)
  })
 }
 function arc(t,a){
  return [480+here.x-camX+310*(a-.5)*t,295+here.y-camY-162*t-42*Math.sin(t*pi)]
 }
 function dyno(){
  const aiming=dir===2;
  const q=launch?launch.q:aiming?reach():target.a;
  const good=Math.abs(q-target.a)<=width(target);
  const color=good&&aiming?green:violet;
  for(let i=1;i<=10;i++){
   const t=(i+time*2%1)/12,[x,y]=arc(t,q);
   D(x,y,i*.26+1.8,color)
  }
  if(!launch){
   if(aiming){
    const [x,y]=arc(1,.5);
    L('#10162da1',8,x-155,y,x+155,y);
    const u=310*(target.a-.5),w=310*width(target);
    L(green,8,x+u-w,y,x+u+w,y)
   }
   rock(target,true);
   if(aiming){
    const [x,y]=arc(1,q);
    P(white,x-10,y+23,x+10,y+23,x,y+9);
    L(white,3,x,y-20,x,y+8)
   }
  }else rock(target)
 }
 function climber(){
  let x=480+here.x-camX,y=295+here.y-camY,d=dir===2||!dir?1:dir,q=dir?reach():0,h=aim(),f=dir&&dir!==2?q/h.a:0;
  let air=0;
  if(launch){
   const t=clamp(launch.elapsed/.49,0,1);
   air=launch.hit?t:Math.sin(t*pi)*.91;
   [x,y]=arc(air,launch.hit?launch.q+(launch.to.a-launch.q)*air*air:launch.q)
  }
  const lowGrip=!change&&!launch&&hp<32?clamp((32-hp)/32,0,1):0;
  const shakeX=lowGrip?Math.sin(time*62)*2.6*lowGrip:0;
  const shakeY=lowGrip?Math.cos(time*51)*1.7*lowGrip:0;
  let dx=clamp((h.x-here.x)*f,-200,200),dy=(h.y-here.y)*Math.min(1.2,f);
  let bx=x+Math.sin(angle)*55+dx*.48+shakeX,by=y+53*Math.cos(angle)+Math.sin(time*3)*2+Math.max(fall,0)*38+(dy*.44-47*Math.min(1,f))+shakeY;
  if(dir===2){bx+=(q-.5)*56;by+=15}
  if(launch){by-=21*Math.sin(air*pi);bx-=(launch.q-.5)*48*Math.sin(air*pi)}
  c.lineJoin=c.lineCap='round';
  L('#ee563b',5,bx,by+34,bx-36,by+128,bx+26*Math.sin(time),580);
  for(let a of [-1,1]){
   let b=bx+a*36-Math.sin(angle)*21,t=by+54+10*a*Math.sin(time*3+f);
   L('#10192e',19,bx,by+30,b,t,b-a*8,t+25);
   L('#446486',10,bx,by+30,b,t,b-a*8,t+25);
   L(ink,15,b-a*8,t+25,b+a*3,t+27);L(gold,4,b-a*8,t+32,b+a*6,t+32)
  }
  function arm(a,X,Y){
   let u=(bx+X)/2+a*28,v=(by+Y)/2+10;
   L(ink,20,bx,by,u,v,X,Y);L('#ff6736',14,bx,by,u,v,X,Y);
   D(X,Y,11,ink);D(X,Y-2,8,white)
  }
  if(launch||dir===2){
   arm(-1,x-15,y);arm(1,x+15,y)
  }else{
   arm(-d,x,y);arm(d,x+dx+d*43*(1-Math.min(1,f)),y+dy+34*(1-Math.min(1,f)))
  }
  at(bx,by,-angle*.3+d*q*.18,()=>{
   rr(c,-21,-11,42,57,14,'#f9562c',ink,4);L(ink,7,-20,35,20,35);
   rr(c,-16,1,32,32,9,'#116285',ink,3);rr(c,-13,2,26,12,5,'#46d7de');L(white,3,-6,21,6,21);
   D(0,-18,23,ink);D(0,-22,21,G(-40,-5,'#fff787','#ff9b23'),19);
   L('#fff1a6',5,-20,-15,20,-15);L('#bd6a1d',4,-5,-31,-4,-24);L('#bd6a1d',4,5,-31,4,-24)
  })
 }
 function elevationRuler(){
  const pxPerMeter=Math.max(5.2,(total()*85)/120);
  const wallMeters=clamp(-camY/pxPerMeter,0,120);
  const alt=Math.round(wall*120+wallMeters);
  const rx=888,ry=84,rw=56,rh=348;
  rr(c,rx,ry,rw,rh,14,'#10162dcc','#ffffff28',1.5);
  c.save();c.beginPath();c.roundRect(rx+2,ry+26,rw-4,rh-52,8);c.clip();
  const baseY=ry+rh/2,pxM=4.2;
  const minM=Math.floor((wall*120+wallMeters-35)/5)*5;
  const maxM=minM+80;
  for(let m=minM;m<=maxM;m+=5){
   if(m<0)continue;
   const y=baseY-(m-(wall*120+wallMeters))*pxM;
   if(y<ry+22||y>ry+rh-22)continue;
   const major=m%20===0;
   L(major?'#ffffffb8':'#ffffff40',major?2:1.2,rx+rw-(major?16:9),y,rx+rw-4,y);
   if(major)T(m+'m',rx+rw-19,y,10,'#dce7ff','right')
  }
  c.restore();
  // Summit target crown/flag at top of ruler
  T('▲ '+(wall+1)*120+'m',rx+rw/2,ry+14,11,gold);
  // Current elevation callout badge
  rr(c,rx-18,baseY-14,rw+18,28,9,gold,ink,2);
  P(gold,rx+rw,baseY-6,rx+rw+7,baseY,rx+rw,baseY+6);
  T(alt+'m',rx+(rw-18)/2+9,baseY+1,14,ink);
  T('ALT',rx+rw/2,ry+rh-12,10,'#9bb4d8')
 }
 function draw(){
  landscape();trail.slice(-3).forEach(h=>rock(h));rock(here);
  if(change>0){
   const fx=480+here.x-camX,fy=295+here.y-camY;
   at(fx,fy,0,()=>{
    L(white,4,0,-10,0,-82);
    const wave=4*Math.sin(time*9);
    P('#ff5a47',0,-82,58,-70+wave,44,-56+wave*.5,58,-44+wave,0,-46);
    P(gold,12,-70,22,-65+wave*.4,12,-58)
   })
  }
  if(!change)for(let h of holds)rock(h,true);
  if(ready()||launch)dyno();
  // Floating white chalk-dust puffs
  c.save();
  for(const p of chalk){
   const a=clamp(p.life/p.maxLife,0,1);
   c.globalAlpha=a*.65;
   D(480+p.x-camX,295+p.y-camY,p.r,'#ffffff');
   c.globalAlpha=a*.35;
   D(480+p.x-camX+p.r*.35,295+p.y-camY-p.r*.25,p.r*.72,'#f7f3e4')
  }
  c.restore();
  climber();
  // Low-stamina sweat droplets
  c.save();
  for(const s of sweat){
   c.globalAlpha=clamp(s.life/s.maxLife,0,1);
   D(s.x,s.y,3.2,'#9cf4ff',4.5,'#ffffff',1)
  }
  c.restore();
  elevationRuler();
  // Low-grip peripheral warning glow
  if(hp<28&&!change){
   const pulse=.14+.1*Math.sin(time*11);
   c.save();c.globalAlpha=pulse;
   rr(c,4,4,952,532,12,null,'#ff5a46',10);
   c.restore()
  }
  rr(c,18,16,266,54,16,'#10162dec');T(names[wall],35,43,23,white,'left');T(n+' / '+total(),235,43,19,gold);
  const lowWarn=hp<25&&!change;
  rr(c,680,16,262,54,16,'#10162dec',lowWarn&&(Math.sin(time*14)>0)?'#ff664e':null,lowWarn?2.5:1);
  T(lowWarn?'LOW!':'GRIP',720,44,18,lowWarn?'#ff8773':white);
  rr(c,757,35,166,16,8,'#ffffff22');rr(c,757,35,166*hp/100,16,8,hp<25?'#ff664e':hp<45?gold:green);
  rr(c,313,16,334,54,16,panel);
  if(here.k===3&&!launch)T('Cracking!  '+grace.toFixed(1),480,43,23,'#ffaf7e');
  else{
   T('DYNO',371,43,21,violet);
   for(let i=0;i<2;i++){
    let x=432+i*35;
    P(charge>i?violet:'#52617b',x-14,43,x,28,x+14,43,x,58)
   }
   T(launch?'In flight':ready()?'Ready ↑':charge===2?'Saved':'★ or perfect',558,43,19,white)
  }
  rr(c,153,453,654,70,19,'#10162df2','#ffffff33');
  for(let i of [-1,1]){
   let x=480+276*i;
   rr(c,x-39,462,78,52,14,dir===i?green:'#344763');T(i<0?'←':'→',x,486,38,dir===i?ink:white)
  }
  if(dir){
   let h=aim(),w=width(h),q=reach(),go=Math.abs(q-h.a)<=w;
   T(go?'RELEASE!':'Reach for green',480,474,22,go?green:white);
   rr(c,276,493,408,15,7,'#58657d');
   rr(c,276+408*(h.a-w),493,408*(Math.min(1,h.a+w)-h.a+w),15,6,green);
   L(white,4,276+408*h.a,490,276+408*h.a,511);D(276+408*q,500,11,white,11,ink,3)
  }else if(ready()&&fall<=0){
   rr(c,323,460,314,56,14,violet);
   T('Hold ↑  DYNO  +2',480,488,25,ink)
  }else T(fall>0?'Slipped!':launch?'Dyno!':change?'Summit!':'Hold a side • release on green',480,488,24,white);
  if(change>0){
   rr(c,273,191,414,123,20,'#10162df7',gold,2.5);T(names[wall]+' cleared!',480,232,28,gold);
   T(wall===3?'Four summits!  •  480m':'Next up • '+names[wall+1],480,275,23)
  }
 }
 return {draw,update,key(){},pointer(type,x,y){
  if(type==='down'){
   const jump=ready()&&((Math.abs(x-480)<162&&y>=438)||(Math.abs(x-480)<126&&y<=174));
   tap=jump?2:x<480?-1:1
  }
  if(type==='up')tap=0},cancel(){dir=tap=phase=0}}
}

// === playtank ===
function playtank(g){
 const {c,R,L,D,P,G,T,at,pi}=spTools(g),duel=g.mode===1,cyan='#32e7ff',red='#ff505c',gold='#ffdc57',ink='#122036';
 const maps=[
 ['.........','...##..b.','...b...#.','.....b.#.','..bb.#...'],
 ['.....b...','..##.b.#.','.......b.','..b..#...','..#.b#.#.'],
 ['...b.....','...b.###.','.#.....b.','.#.##....','...b..#..'],
 ['.......#.','..b.#..b.','..#...bb.','....#....','..#.#.#b.'],
 ['....b....','..#.#.##.','..b......','....b.##.','..#.#....']
 ];
 const point=(i,j)=>({x:30+50*i,y:90+50*j}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const col=x=>Math.floor((x-5)/50),row=y=>Math.floor((y-65)/50);
 const tile=(i,j)=>i<0||j<0||i>=19||j>=9?'#':grid[j][i],wall=(x,y)=>tile(col(x),row(y));
 let grid,tanks,shots,drops,marks,fxSmoke=[],level=0,clock=0,score=0,wait=0,nextDrop,wins=[0,0],out='',mouse=null;
 const pads=new Map(),fire=[false,false];
 let seed=47,clean=true,countered=false;
 const radius=137,recharge=2.6;
 const threat=(s,t)=>!s.pulse&&!!s.owner.n!==!!t.n&&dist(t,s)<=radius;
 const ready=t=>t.shield<=0&&shots.some(s=>threat(s,t));
 const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sand=Array.from({length:450},()=>[5+dice()*945,65+dice()*446,1+dice()*3]);
 const grain=Array.from({length:42},()=>[8+dice()*860,68+dice()*440,55+dice()*110,dice()<.5?'#a5622c18':'#fff3c422']);
 function spawnMuzzleSmoke(x,y,ang,big=false){
  const ca=Math.cos(ang),sa=Math.sin(ang);
  for(let i=0;i<(big?2:1);i++){
   fxSmoke.push({kind:'ring',x:x+ca*(8+i*7),y:y+sa*(8+i*7),vx:ca*(38+i*24),vy:sa*(38+i*24),r:5+i*2,maxR:big?34+i*10:25,life:.38+i*.1,maxLife:.38+i*.1,col:'#fff5dc'})
  }
  for(let i=0;i<(big?7:5);i++){
   const spread=ang+rand(-.55,.55),spd=rand(24,78);
   fxSmoke.push({kind:'puff',x:x+ca*4,y:y+sa*4,vx:Math.cos(spread)*spd,vy:Math.sin(spread)*spd,r:rand(4,8),maxR:rand(14,22),life:rand(.28,.52),maxLife:.52,col:i<2?'#ffe6a8':'#e2ddd3'})
  }
 }
 function start(){
  const m=maps[level%5];
  grid=Array.from({length:9},(_,j)=>{
   const k=Math.min(j,8-j),s=m[k];
   return [...s,(k===1||k===4)?'#':k===3?'b':'.',...[...s].reverse()].map(v=>v==='.'?'':v)
  });
  clean=true;countered=false;tanks=[];shots=[];marks=[];fxSmoke=[];drops=[];nextDrop=10;
  function spawn(i,j,hp,human){
   const n=tanks.length,body=n?pi:0;
   tanks.push({...point(i,j),n,hp,max:hp,human,body,a:body,color:n?red:cyan,cool:n&&!human?1.4+.32*n:0,brain:0,rapid:0,inv:0,flash:0,track:0,shield:0,ripple:0})
  }
  spawn(1,4,duel?4:6,true);
  if(duel)spawn(17,4,4,true);
  else{
   spawn(17,1,2+Math.floor(level/2),false);spawn(17,7,2+Math.floor(level/2),false);
   if(level)spawn(17,4,2+Math.floor(level/2),false);
   if(level>=3)spawn(9,0,2,false)
  }
  drops.push({...point(9,2),heal:false},{...point(9,6),heal:true})
 }
 start();
 // Find a straight or single-reflection firing solution by mirroring the target across tile faces.
 function sight(t,e){
  const dx=e.x-t.x,dy=e.y-t.y;
  function tryLine(v,w){
   const length=Math.hypot(v,w),steps=Math.ceil(length/4);
   let x=t.x,y=t.y,a=v/steps,b=w/steps,bank=false;
   for(let i=0;i<steps;i++){
    let hit=wall(x+a,y+b);
    if(hit){
     if(bank||hit==='b')return;
     bank=true;
     if(wall(x+a,y))a=-a;else b=-b;continue
    }
    x+=a;y+=b;
    if((x-e.x)**2+(y-e.y)**2<170)return {a:Math.atan2(w,v),len:length,bank}
   }
  }
  let best=tryLine(dx,dy);
  if(best)return best;
  for(let k=0;k<=19;k++){
   const x=2*(5+50*k-t.x)-dx,y=2*(65+50*k-t.y)-dy;
   for(const [u,v] of [[x,dy],[dx,y]]){
    if(Math.hypot(u,v)>=(best?.len||900))continue;
    const r=tryLine(u,v);
    if(r)best=r
   }
  }
  return best
 }
 function plan(t){
  let choice=null,near;
  for(let e of tanks)if(e.hp>0&&!!e.n!==!!t.n){
   if(!near||dist(t,e)<dist(t,near))near=e;
   let r=sight(t,e);
   if(r&&(!choice||r.len<choice.len))choice=r
  }
  if(!near)return;
  t.lock=!!choice;t.a=choice?choice.a:Math.atan2(near.y-t.y,near.x-t.x);
  if(t.human)return;
  const target=19*row(t.y)+col(t.x),root=19*row(near.y)+col(near.x);
  let q=[root],prev=[];prev[root]=root;
  for(let p of q){
   if(p===target)break;
   for(let n of [p+1,p-1,p+19,p-19]){
    if(prev[n]!==undefined||Math.abs(n%19-p%19)>1||tile(n%19,Math.floor(n/19)))continue;
    prev[n]=p;q.push(n)
   }
  }
  let next=prev[target]??target;
  t.goal=point(next%19,Math.floor(next/19))
 }
 function move(t,x,y,dt){
  const len=Math.hypot(x,y);
  if(len<.01)return;
  t.body=Math.atan2(y,x);
  const speed=(t.human?172:77+level*9)*dt/len;
  function free(x,y){
   return !wall(x-16,y-16)&&!wall(x+16,y-16)&&!wall(x+16,y+16)&&!wall(x-16,y+16)&&!tanks.some(e=>e!==t&&e.hp>0&&dist(e,{x,y})<35)
  }
  let moved=false;
  if(free(t.x+x*speed,t.y)){t.x+=x*speed;moved=true}
  if(free(t.x,t.y+y*speed)){t.y+=y*speed;moved=true}
  if(moved&&(t.track-=dt)<0){
   marks.push({x:t.x,y:t.y,a:t.body,age:0,maxAge:16});if(marks.length>340)marks.shift();t.track=.048
  }
 }
 // A fresh press intercepts the entire volley, even between cannon reloads.
 function counter(t){
  if(wait||!t?.hp||!ready(t))return;
  for(const s of shots)if(threat(s,t)){
   g.burst(s.x,s.y,gold,12);
   g.ring?.(s.x,s.y,'#fff3a8',52);
   const target=s.owner,solution=target.hp?sight(t,target):null;
   const a=solution?solution.a:Math.atan2(-s.vy,-s.vx);
   Object.assign(s,{owner:t,b:0,x:t.x,y:t.y,vx:565*Math.cos(a),vy:565*Math.sin(a),pulse:true});
  }
  t.shield=recharge;t.ripple=.42;t.cool=Math.max(.22,t.cool);
  g.hitstop?.(.04);
  g.flash?.('#ffe46b',.34);
  g.ring?.(t.x,t.y,gold,150);
  g.ring?.(t.x,t.y,'#ffffff',92);
  g.note?.(79,.24,'triangle',.34);
  g.note?.(86,.22,'sine',.26);
  g.shake(3);g.fx('clear');g.popup(t.x,t.y-26,'COUNTER!',gold);
  if(!duel){countered=true;g.medal(1)}
 }
 function shoot(t){
  const v=t.human?460:280+level*23;
  const mx=t.x+Math.cos(t.a)*28,my=t.y+Math.sin(t.a)*28;
  shots.push({x:t.x,y:t.y,vx:v*Math.cos(t.a),vy:v*Math.sin(t.a),owner:t,b:0});
  t.cool=t.human?(t.rapid>0?.19:.46):rand(1.65,2.25)-level*.12;
  t.flash=.14;
  spawnMuzzleSmoke(mx,my,t.a,t.human);
  g.note?.(t.human?43:38,.12,'sawtooth',t.human?.2:.12);
  if(t.human)g.fx('shoot')
 }
 function finish(label){
  out=label;wait=1.45;shots=[];
 }
 function shell(s,dt){
  let x=s.x+s.vx*dt,y=s.y+s.vy*dt,h=wall(x,y),t=s.owner;
  if(h==='b'){
   grid[row(y)][col(x)]='';g.burst(x,y,'#ffb64d',15);g.ring?.(x,y,'#ff9b52',44);g.fx('hit');
   if(!s.pulse)return false;
   h=''
  }
  if(h){
   g.burst(s.x,s.y,gold,6);
   if(++s.b>2)return false;
   g.ring?.(s.x,s.y,gold,30);
   g.note?.(74+s.b*5,.08,'triangle',.22);
   if(wall(x,s.y))s.vx*=-1;else s.vy*=-1;
   return true
  }
  s.x=x;s.y=y;
  for(const e of tanks)if(e.hp>0&&!!e.n!==!!t.n&&dist(e,s)<21){
   if(e.inv>0&&!s.pulse)return false;
   if(!e.n)clean=false;
   if(!duel&&!t.n&&s.b)g.medal(0);
   e.inv=.29;e.hp=Math.max(0,e.hp-(s.pulse?2:1));
   if(s.pulse){g.burst(x,y,gold,22);g.ring?.(x,y,gold,84);g.popup(x,y+14,'DOUBLE HIT',gold)}
   g.shake(3);g.burst(x,y,e.color,11);g.fx('hit');
   if(!duel&&!t.n){
    score+=50+(s.b?100:0)+(e.hp?0:250);g.score(score);
    if(s.b)g.popup(x,y-15,'BANK +100',gold)
   }
   if(!e.hp){
    g.hitstop?.(.04);
    g.flash?.('#ffcf70',.22);
    g.ring?.(x,y,'#ffbf53',108);
    g.burst(x,y,'#ffbf53',34);g.fx('boom');g.shake(6);
    for(let k=0;k<8;k++)spawnMuzzleSmoke(x,y,k*pi/4,false);
    if(duel){
     wins[t.n]++;g.score(Math.max(...wins));
     finish('P'+(t.n+1)+' WINS THE ROUND')
    }else if(!e.n)finish('ARMOR LOST');
    else if(tanks.slice(1).every(z=>!z.hp)){
     if(clean&&countered)g.medal(2);
     score+=100*tanks[0].hp;g.score(score);finish('FORT SECURED')
    }
   }
   return false
  }
  return true
 }
 function update(dt){
  clock+=dt;
  for(const m of marks)m.age+=dt;
  if(marks.length&&marks[0].age>=marks[0].maxAge)marks=marks.filter(m=>m.age<m.maxAge);
  for(const p of fxSmoke){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-3.4*dt);p.vy*=Math.exp(-3.4*dt);p.life-=dt
  }
  if(fxSmoke.length)fxSmoke=fxSmoke.filter(p=>p.life>0);
  if(wait>0){
   if((wait-=dt)>0)return;
   if(duel&&Math.max(...wins)>=3)return g.over('Player '+(wins[0]>wins[1]?1:2)+' wins!',wins.join(' – ')+' rounds');
   if(!duel&&(!tanks[0].hp||level===4))return g.over(tanks[0].hp?'All forts secured!':'Armor lost','Fort '+(level+1)+' of 5');
   wait=0;level++;start()
  }
  if((nextDrop-=dt)<0){
   nextDrop=8;
   for(let j of [2,6])if(!drops.some(d=>d.y===point(9,j).y))drops.push({...point(9,j),heal:gameRoll()<.5})
  }
  for(let t of tanks)if(t.hp){
   t.shield-=dt;t.ripple-=dt;t.cool-=dt;t.inv-=dt;t.flash-=dt;t.rapid-=dt;
   const n=t.n;
   if((t.brain-=dt)<=0){if(t.human||t.cool>.33||!t.lock)plan(t);t.brain=t.human?.085:.15}
   if(t.human){
    if(fire[n])counter(t);
    let x=0,y=0,f=fire[n]||(!n&&g.down('Space'))||((!duel||n)&&g.down('Enter'));fire[n]=false;
    if(!n){x+=+g.down('KeyD')-g.down('KeyA');y+=+g.down('KeyS')-g.down('KeyW')}
    if(!duel||n){x+=+g.down('ArrowRight')-g.down('ArrowLeft');y+=+g.down('ArrowDown')-g.down('ArrowUp')}
    for(let p of pads.values())if(p.n===n){
     if(Math.hypot(p.dx,p.dy)>8){x=p.dx;y=p.dy}f=true
    }
    if(mouse&&!n){t.a=Math.atan2(mouse.y-t.y,mouse.x-t.x);f=true}
    move(t,x,y,dt);
    if(f&&t.cool<=0)shoot(t);
    drops=drops.filter(d=>{
     if(dist(t,d)>32||d.heal&&t.hp===t.max)return true;
     if(d.heal)t.hp=Math.min(t.max,t.hp+2);else t.rapid=6;
     g.ring?.(t.x,t.y,d.heal?'#83ff91':gold,58);
     g.note?.(d.heal?72:76,.18,'triangle',.25);
     g.fx('clear');g.popup(t.x,t.y-24,d.heal?'REPAIR':'RAPID FIRE',d.heal?'#83ff91':gold);return false
    })
   }else{
    if(t.goal&&(!t.lock||t.cool>1.3&&dist(t,tanks[0])>85||dist(t,tanks[0])>330)&&!(t.lock&&t.cool<.36))move(t,t.goal.x-t.x,t.goal.y-t.y,dt);
    if(t.cool<=0&&t.lock)shoot(t)
   }
  }
  shots=shots.filter(s=>!wait&&shell(s,dt))
 }
 function draw(){
  R(0,0,960,540,ink);
  // Authentic Wii Play Tanks wooden/desert sand arena floor with warm plank seams & grain
  R(5,65,950,450,G(65,515,'#eed08d','#e1b36b','#c78a4a'));
  for(let r=0;r<9;r++){
   const py=65+r*50;
   if(r%2)R(5,py,950,50,'#8c4a1d12');
   R(5,py,950,1.5,'#6b38182e');
   R(5,py+1.5,950,1,'#fff6d12e');
   for(let j=0;j<4;j++){
    const sx=5+((j*240+(r%2)*120)%950);
    R(sx,py,1.5,50,'#6b381824')
   }
  }
  for(const [gx,gy,gw,gc] of grain)R(gx,gy,gw,2,gc);
  for(let [x,y,r] of sand)D(x,y,r,r>2?'#9b4d2429':'#fff8b750',r*.48);
  rr(c,5,65,950,450,4,null,'#7b451f99',4);
  // Persistent fading dual rubber tread marks left behind every tank
  c.save();
  for(let m of marks){
   const fade=clamp(1-m.age/m.maxAge,0,1);
   c.globalAlpha=fade*.42;
   at(m.x,m.y,m.a,()=>{
    for(let i of [-15,10]){
     R(-3.5,i,7,5,'#3b2016');
     R(-1,i+1,2,3,'#6b3e26')
    }
   })
  }
  c.restore();
  for(let j=0;j<9;j++)for(let i=0;i<19;i++){
   let h=tile(i,j),x=6+i*50,y=64+j*50;
   if(!h)continue;
   rr(c,x+3,y+7,48,48,6,'#652f2859');
   if(h==='b'){
    rr(c,x,y,48,49,3,'#812f24');
    for(let k=0;k<3;k++)for(let l of k===1?[0,13,37]:[0,25]){
     let w=k===1?(l===13?22:10):22;
     rr(c,x+l+1,y+15*k,w,13,2,'#d85b32');R(x+l+1,y+15*k,w,3,'#ff9b52')
    }
   }else{
    rr(c,x,y,48,49,5,'#263042');
    rr(c,x,y,48,43,5,G(y,y+42,'#a2b6bf','#61768b','#48586b'));
    R(x+4,y,40,3,'#c3d4d6');
    rr(c,x+9,y+9,30,26,4,'#526175','#465568');
    for(let a of [6,42])for(let b of [6,37])D(x+a,y+b,2,'#31435b');
    if((i+j)%3===0)for(let a of [11,20,29])P('#ffc746',x+a,y+27,x+a+5,y+17,x+a+10,y+17,x+a+5,y+27)
   }
  }
  for(let d of drops)at(d.x,d.y+Math.sin(clock*4)*3,0,()=>{
   const color=d.heal?'#69ff91':gold;
   D(0,3,22,'#5b362d48');D(0,0,18,ink,18,color,3);
   if(d.heal){R(-4,-11,8,22,color);R(-11,-4,22,8,color)}
   else P(color,-1,-12,9,-12,2,-2,9,-2,-6,13,-2,3,-9,3)
  });
  // The shield pulses only for an interceptable shot. The thin halo shows recharge.
  for(const t of tanks)if(t.hp&&t.human){
   const live=ready(t),near=live||t.shield<=0&&shots.some(s=>!s.pulse&&!!s.owner.n!==!!t.n&&dist(t,s)<235);
   if(near||t.ripple>0){
    c.save();c.beginPath();c.rect(5,65,950,450);c.clip();
    const r=t.ripple>0?radius*(1.45-t.ripple):radius;
    if(t.ripple>0)c.globalAlpha=clamp(t.ripple/.42,0,1);
    D(t.x,t.y,r,live?'#fff36b44':'#11244516',r,'#0b2236ad',live?6:4);
    c.setLineDash(live?[24,6]:[7,10]);c.lineDashOffset=-clock*45;
    D(t.x,t.y,r,null,r,live||t.ripple>0?gold:t.color,live?4:2);
    c.restore();
   }
   c.save();
   c.lineWidth=4;c.strokeStyle='#0c2639cd';c.beginPath();c.arc(t.x,t.y,31,0,2*pi);c.stroke();
   c.strokeStyle=live?gold:t.color;c.lineWidth=2.5;c.beginPath();
   c.arc(t.x,t.y,31,-pi/2,pi*(1.5-2*Math.max(0,t.shield)/recharge));c.stroke();
   c.restore()
  }
  // Crisp dotted bounce-ricochet aim line with ricochet diamond & target lock indicator
  for(let t of tanks)if(t.hp&&(t.human||t.lock&&t.cool<.55)){
   let x=t.x,y=t.y,a=Math.cos(t.a)*8,b=Math.sin(t.a)*8,banks=0,hitTank=null;
   const stepOff=Math.floor(clock*18)%2;
   for(let i=0;i<(t.human?88:102);i++){
    let h=wall(x+a,y+b);
    if(h){
     if(h==='b'||banks++)break;
     D(x,y,8.5+Math.sin(clock*10)*1.2,'#122036aa');
     P(gold,x,y-8,x+8,y,x,y+8,x-8,y);
     D(x,y,3.2,'#fffbe0');
     if(wall(x+a,y))a*=-1;else b*=-1
    }
    x+=a;y+=b;
    if(i>3&&i%2===stepOff){
     const dotCol=banks?gold:t.n?'#ff4c5e':'#7ef6ff';
     D(x,y,3.9,'#122036aa');
     D(x,y,2.5,dotCol)
    }
    hitTank=tanks.find(e=>e.hp&&!!e.n!==!!t.n&&dist(e,{x,y})<21);
    if(hitTank){
     if(t.human){
      D(hitTank.x,hitTank.y,26+Math.sin(clock*12)*2,null,26+Math.sin(clock*12)*2,banks?gold:t.color,2.5);
     }
     break
    }
   }
  }
  for(let t of tanks)if(t.hp){
   let colr=t.inv>0?'#fff':t.color;
   D(t.x+2,t.y+5,23,'#61282370',21);
   at(t.x,t.y,t.body,()=>{
    for(let i of [-19,10]){
     rr(c,-21,i,42,9,3,ink);
     for(let j=-18;j<20;j+=6)R(j,i+1,3,7,'#424960')
    }
    rr(c,-19,-13,38,26,4,colr,ink,2);
    for(let i of [-11,8])R(11,i,6,3,'#fffac0');
    R(-16,-7,4,14,ink)
   });
   at(t.x,t.y,t.a,()=>{
    const recoil=t.flash>0?Math.min(6,t.flash*48):0;
    if(t.flash>0){
     const fPct=t.flash/.14;
     P('#ff6822',26,-7,42+fPct*10,-15,38,-5,56+fPct*14,0,38,5,42+fPct*10,15,26,7);
     P(gold,25,-5,38+fPct*6,-10,35,-3,50+fPct*10,0,35,3,38+fPct*6,10,25,5);
     D(33,0,7+fPct*4,'#ffffea')
    }
    rr(c,2-recoil,-6,28,12,2,ink);
    R(6-recoil,-3,20,6,'#a4c0d2');
    D(0,0,12,ink);D(0,-1,9,colr);D(-1,-2,6,t.n?'#c21f41':'#0088bf');
    R(-3,-7,6,2,'#fff')
   });
   if(!t.human){
    R(t.x-15,t.y-28,30,6,ink);R(t.x-14,t.y-27,28*t.hp/t.max,4,red)
   }
   if(t.rapid>0)D(t.x,t.y,25,null,25,gold,3)
  }
  // Cannon smoke puff rings & billowing exhaust
  c.save();
  for(const p of fxSmoke){
   const ratio=clamp(p.life/p.maxLife,0,1);
   const r=p.r+(p.maxR-p.r)*(1-ratio);
   if(p.kind==='ring'){
    c.globalAlpha=ratio*.75;
    D(p.x,p.y,r,null,r,p.col,Math.max(1.5,4.2*ratio))
   }else{
    c.globalAlpha=ratio*.58;
    D(p.x,p.y,r,p.col)
   }
  }
  c.restore();
  for(let s of shots){
   if(s.pulse){
    at(s.x,s.y,Math.atan2(s.vy,s.vx),()=>{
     P('#d74715',6,0,-4,-10,-53,0,-4,10);
     P(gold,5,0,-5,-7,-42,0,-5,7);
     D(0,0,9,'#fffbd2',9,ink,2);D(0,0,5,gold)
    });
    continue
   }
   if(tanks.some(t=>t.human&&t.hp&&t.shield<=0&&threat(s,t))){
    D(s.x,s.y,14,ink);D(s.x,s.y,12,gold)
   }
   L('#fff5cb94',7,s.x,s.y,s.x-s.vx*.055,s.y-s.vy*.055);
   D(s.x,s.y,7,s.owner.color,7,ink,2);D(s.x,s.y,3,'#fff')
  }
  for(let t of tanks)if(t.human){
   const x=t.n?720:24;
   T(duel?'P'+(1+t.n):'ARMOR',x,30,19,t.color,'left');
   for(let i=0;i<t.max;i++)rr(c,x+(duel?45:86)+i*23,20,19,19,4,i<t.hp?t.color:'#41516a');
   if(t.rapid>0)T('⚡ '+Math.ceil(t.rapid),x+(duel?164:260),30,19,gold)
  }
  T(duel?'FIRST TO 3     '+wins.join('  :  '):'FORT   '+(level+1)+' / 5',480,30,23);
  for(const t of tanks)if(t.hp&&t.human){
   const live=ready(t),x=duel?(t.n?637:315):680;
   const label=live?'TAP FIRE!':t.shield>0?'↺ '+t.shield.toFixed(1)+'s':'COUNTER';
   rr(c,x-63,12,126,35,9,live?gold:'#0a1527',live?gold:t.shield>0?'#42536c':t.color,2);
   T(label,x,30,18,live?ink:t.shield>0?'#b1c2dc':t.color)
  }
  if(!duel)T('HOSTILES   '+tanks.filter(t=>t.hp&&t.n).length,927,30,19,'#ff8892','right');
  for(let i=0;i<960;i+=24)for(let y of [54,518])P('#596678',i,y+8,i+6,y,i+19,y,i+13,y+8);
  for(let p of pads.values()){
   const q=Math.min(1,42/(Math.hypot(p.dx,p.dy)||1));
   D(p.x,p.y,48,'#08254486',48,'#ffffff9a',2);D(p.x+p.dx*q,p.y+p.dy*q,21,p.n?red:cyan)
  }
  if(wait>0){rr(c,300,230,360,66,12,ink,gold,2);T(out,480,264,25,gold)}
 }
 function touch(type,x,y,id){
  if(type==='down'){const n=+(duel&&x>=480);pads.set(id,{x,y,dx:0,dy:0,n});fire[n]=true}
  else if(type==='move'){let p=pads.get(id);if(p){p.dx=x-p.x;p.dy=y-p.y}}
  else pads.delete(id)
 }
 function pointer(type,x,y){
  if(duel)return touch(type,x,y,0);
  if(type==='down')counter(tanks[0]);
  if(type==='down'||type==='move'&&mouse)mouse={x,y};
  else if(type!=='move'){if(mouse&&tanks[0].cool<=0&&!wait){let t=tanks[0];t.a=Math.atan2(y-t.y,x-t.x);shoot(t)}mouse=null;tanks[0].brain=0}
 }
 function key(k){if(k==='Space')fire[0]=true;if(k==='Enter')fire[duel?1:0]=true}
 return {update,draw,key,touch,pointer,cancel(){mouse=null;pads.clear();fire.fill(false)}}
}

// === playriver ===
function playriver(g){
 const {c,R,D,L,P,G,T,at,ax,ay,action}=spTools(g),ink='#072b39',gold='#ffdf77',mint='#89f4cd',sin=Math.sin;
 const lakes=['Pinewater','Amber Fen','Moon Basin'],sky=['#43bfdf','#e78385','#302f70'],foam=['#92f6dd','#ffe3a6','#b5c7fa'],deep=['#07516c','#1c5063','#18265a'];
 const names=['Redfin perch','Brook trout','Golden carp','Bluegill','Tiger muskie','Sockeye','Lake char','Kokanee','Ghost trout'];
 const scales=['#a3cd54','#45c9ac','#ffa52a','#40b8ee','#89ab60','#fa5948','#766ed4','#f26599','#97ecfc'],fins=['#ff6938','#ff9a46','#e35217','#ffc545','#f3b73a','#3a795f','#ef7c56','#863e79','#5599ea'];
 const book=names.map(()=>0),bookCm=names.map(()=>0);
 let lake=0,n=0,flies=15,reel=0,line=0,score=0,fish=[],t=0,age=0,phase='aim',x=485,y=300,f,pulled=false,tension=0,dist=1,fight=0,last='',choice=0,click=false;
 const set=p=>{phase=p;age=0},near=()=>n===3+lake*3&&n<9,holding=()=>pulled||g.down('Space')||g.down('Enter');
 const trophies=new Set(),lakesWon=new Set();
 let perfect=false,turns=0,nextRun=0,reply=0,side=0,runUntil=0,dragX=0,lean=0;
 let ripples=[],nibbleCd=0,bobDip=0,reelSpin=0,lastCatch=null;
 const target=o=>o.x+Math.sign(o.vx)*84;
 const ring=()=>fish.find(o=>Math.hypot(target(o)-x,o.y-y)<=26);
 const prompt=()=>phase==='fight'&&age>=nextRun-(1.01-.12*lake)&&age<nextRun;
 function addRipple(rx,ry,maxR=46,col='#dcffff',dur=.72,w=2.2){
  if(ripples.length>36)ripples.shift();
  ripples.push({x:rx,y:ry,r:6,maxR,col,life:dur,maxLife:dur,w})
 }
 function turn(dir){
  if(!prompt()||reply)return;
  reply=dir;
  if(reply!==side){g.fx('click');return}
  turns++;lean=side;
  if(turns===2)g.medal(1);
  tension=Math.max(.04,tension-.34);dist-=.075;
  addRipple(x,y,54,mint,.65,2.6);
  g.ring?.(x,y,mint,64);
  g.note?.(72+turns*4,.14,'triangle',.25);
  g.fx('score');g.burst(x,y,mint,12);g.popup(x,y-28,'Turn '+turns,mint)
 }
 function stock(){
  fish=[0,1,2].map(i=>({id:3*lake+i,x:[280,490,770][i],y:[235,307,380][i],vx:(i===1?-1:1)*(47+lake*19+rand(0,16)),kg:+(rand(.8,1.8)+i*1.2+lake*.56).toFixed(1)}))
 }
 stock();
 function end(){g.over(n===9?'Grand angler!':'Out of flies',n+'/9 species landed across '+(lake+1)+' lakes')}
 function fail(msg){
  last=msg;lastCatch=null;set('miss');g.fx('hit');g.shake(3);g.burst(x,y,'#eee');addRipple(x,y,58,'#ffffff',.7,2.4)
 }
 function press(){
  if(phase==='book'){
   if(age<.24)return;
   if(n===9||!flies)return end();
   if(near()){if(choice)reel++;else line++;lake++;stock();g.fx('clear')}
   lastCatch=null;set('aim')
  }else if(phase==='aim'){
   const mark=ring();
   perfect=!!mark;turns=0;lean=0;
   if(mark){
    x=target(mark);y=mark.y;f=mark;g.medal(0)
   }
   flies--;set('cast');g.fx('shoot')
  }else if(phase==='drift'){
   if(!f){x+=(closest().x-x)*.25;y+=(closest().y-y)*.25}
   bobDip=.18;addRipple(x,y,44,mint,.65,2.2);addRipple(x,y,28,'#ffffff',.48,1.6);
   g.note?.(64,.07,'sine',.14);
   g.burst(x,y,mint,6);g.fx('click')
  }else if(phase==='bite'){
   set('fight');g.fx('jump');tension=.22;dist=.84;fight=0;
   nextRun=1.26;reply=0;side=Math.sign(f.vx);runUntil=0;
   addRipple(x,y,68,gold,.75,3);
   g.ring?.(x,y,gold,88);g.hitstop?.(.03);g.note?.(76,.16,'triangle',.28);
   g.burst(x,y,'#fff')
  }
 }
 function key(k){
  if(phase==='fight'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))turn(k==='ArrowRight'||k==='KeyD'?1:-1);
  else if(k==='KeyJ'&&phase==='aim'){last='Field journal';lastCatch=null;set('book')}
  else if(phase==='book'&&near()&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))choice=k==='ArrowRight'||k==='KeyD'?1:0;
  else if(action(k))press()
 }
 function pointer(type,X,Y){
  if(type==='up'){pulled=false;return}
  if(type!=='down'&&type!=='move')return;
  if(phase==='aim'&&Y>120&&Y<450){x=clamp(X,110,900);y=clamp(Y,190,422)}
  if(type==='move'&&pulled&&phase==='fight'&&Math.abs(X-dragX)>42){
   turn(Math.sign(X-dragX));dragX=X
  }
  if(type!=='down')return;
  dragX=X;
  if(phase==='fight'&&Y>=80&&Y<=159&&X>=295&&X<=665){
   turn(X<480?-1:1);return
  }
  pulled=true;
  if(phase==='aim'&&Y<100&&X>724){key('KeyJ');return}
  if(phase==='book'){
   if(near()&&Y>=369&&Y<446){choice=X>480?1:0;g.fx('click')}
   if(Y<446)return
  }
  press()
 }
 function closest(){return fish.reduce((a,b)=>gap(a)<gap(b)?a:b)}
 function gap(o){return Math.hypot(o.x-x,o.y-y)}
 function update(dt){
  age+=dt;
  for(const rp of ripples)rp.life-=dt;
  if(ripples.length)ripples=ripples.filter(rp=>rp.life>0);
  if(bobDip>0)bobDip=Math.max(0,bobDip-dt);
  if(phase==='book'){t+=dt;return}
  t+=dt;
  if(phase==='aim'){
   x=clamp(x+dt*ax()*336,110,900);y=clamp(y+dt*ay()*244,190,422)
  }
  for(const o of fish){
   if(o===f)continue;
   o.x+=o.vx*dt;o.y+=dt*12*sin(t*1.7+o.id);
   if(o.x>816||o.x<194)o.vx=Math.abs(o.vx)*(o.x>816?-1:1);
   o.x=clamp(o.x,194,816)
  }
  if(phase==='miss'&&age>1){if(!flies)return end();if(f)f.y=235+72*(f.id%3);f=null;x=clamp(x,110,900);set('aim')}
  if(phase==='cast'&&age>.42){
   set('drift');nibbleCd=.28;bobDip=.2;
   addRipple(x,y,56,perfect?gold:'#ffffff',.82,2.8);
   addRipple(x,y,34,mint,.58,1.8);
   g.note?.(perfect?71:58,.12,'sine',.2);
   g.burst(x,y,perfect?gold:'#fff',9);
   if(perfect){g.popup(x,y-29,'Perfect cast!',gold);g.ring?.(x,y,gold,68);g.fx('score')}
  }
  if(phase==='drift'){
   if(!f&&gap(closest())<110-lake*9)f=closest();
   if(f){
    const gapX=x-f.x,gapY=y-f.y,speed=dt*123;
    f.vx=Math.sign(gapX||1)*62;
    f.x+=clamp(gapX,-speed,speed);f.y+=clamp(gapY,-speed,speed);
    nibbleCd-=dt;
    if(gap(f)<72&&nibbleCd<=0){
     nibbleCd=.24;bobDip=.22;
     addRipple(x,y,38+rand(0,14),'#e6ffff',.64,2.1);
     g.note?.(64+Math.floor(gameRoll()*4),.07,'sine',.14)
    }
    if(gap(f)<10&&age>.53){
     set('bite');nibbleCd=.16;bobDip=.35;
     addRipple(x,y,66,gold,.74,3.2);addRipple(x,y,42,'#ffffff',.55,2);
     g.ring?.(x,y,gold,95);g.flash?.('#fff4b0',.18);
     g.note?.(81,.15,'triangle',.32);g.note?.(88,.18,'triangle',.28);
     g.fx('score');g.burst(x,y,gold,12)
    }
   }else{
    nibbleCd-=dt;
    if(nibbleCd<=0){nibbleCd=.55;addRipple(x,y,26,'#c6f7ff88',.62,1.5)}
    if(age>2.65)fail('No bite • lead the fish')
   }
  }else if(phase==='bite'){
   nibbleCd-=dt;
   if(nibbleCd<=0){nibbleCd=.18;addRipple(x,y,54,gold,.54,2.6);bobDip=.18}
   if(age>1.55-.23*lake)fail('Too late!')
  }
  else if(phase==='fight'){
   // The fish breaks away unless you sweep the rod during its tell.
   if(age>=nextRun){
    if(reply!==side){runUntil=age+.46;lean=-side;g.shake(2);addRipple(x,y,60,'#ffffff',.55,2.5)}
    side=rand(0,1)<.68?-side:side;
    nextRun=age+1.58-.12*lake;reply=0
   }
   const hold=holding(),run=age<runUntil;
   if(hold)reelSpin+=dt*(8+reel*2.2);
   lean*=Math.exp(-3.4*dt);
   tension=Math.max(.04,tension+dt*(hold?(.46+.09*lake+(run?.58:0))/(1+line*.35):run?-.37:-.89));
   dist+=dt*(hold?-(.39+.08*reel)/(1+lake*.23+f.kg*.06):.094+(run?.056:0));
   x=clamp(105+(f.x-105)*dist/.84+sin(age*12)*11+lean*58,88,891);
   y=clamp(375+(f.y-375)*dist/.84+sin(age*8)*15-Math.abs(lean)*38,189,419);
   nibbleCd-=dt;
   if(nibbleCd<=0){nibbleCd=run?.11:.24;addRipple(x,y,run?48:32,run?'#e6ffff':'#89f4cd',.46,run?2.4:1.6)}
   if(run&&!fight)g.burst(x,y,'#bffaff',6);fight=run;
   if(tension>=1||dist>1){f.x=clamp(f.x,194,816);f.y=235+72*(f.id%3);f=null;fail(tension>=1?'Line snapped!':'Got away!')}
   else if(dist<=0){
    const trophy=perfect&&turns>0;
    const cm=Math.round(24+f.kg*13.5+(f.id%3)*4);
    const pts=Math.round(f.kg*100)+100*(lake+1)+(trophy?250:0);
    if(trophy){
     trophies.add(f.id);lakesWon.add(lake);flies++;
     if(lakesWon.size===3)g.medal(2)
    }
    n++;book[f.id]=f.kg;bookCm[f.id]=cm;score+=pts;g.score(score);
    lastCatch={id:f.id,kg:f.kg,cm,trophy,pts};
    last=(trophy?'Trophy!  +1 fly   •   ':'')+names[f.id]+'   •   '+f.kg.toFixed(1)+' kg';
    fish=fish.filter(o=>o!==f);f=null;
    x=480;y=310;choice=0;set('book');
    g.ring?.(480,120,gold,135);g.flash?.('#fff4c4',.24);
    g.chord?.([60,64,67,72],.44,'triangle',.3);
    g.fx('clear');g.burst(480,100,gold,30)
   }
  }
 }
 function trout(i,X,Y,s,dir=1,a=0,shade=false){
  at(X,Y,a,()=>{
   c.scale(s*dir,s*[1.1,.84,1.16,1.45,.68,.95,.83,.93,.78][i]);
   const fin=shade?ink:fins[i],col=shade?ink:scales[i];
   P(fin,-30,-6,-60,-20,-54,0,-60,19,-30,6);
   P(fin,-24,-12,-13,-28,4,-20,17,-10);
   P(fin,-23,11,-31,24,-5,15);
   const body=shade?ink:G(-18,19,ink,col,col,'#fff7bc');
   c.fillStyle=body;c.beginPath();c.moveTo(-44,0);c.bezierCurveTo(-14,-20,30,-32,48,-1);c.bezierCurveTo(31,27,-4,21,-44,0);c.fill();
   if(shade)return;
   if(i%3===0)for(let j=0;j<5;j++)P('#12323d88',-22+j*9,-9-j*1.8,-16+j*9,-11-j*1.4,-15+j*9,9);
   if(i%3===1)L('#ff8e87aa',6,-32,1,11,1,29,-2);
   if(i%3!==0)for(let j=0;j<15;j++)D((j*17)%43-24,(j*7)%11-9,1.6,i%3===1?ink:'#fff9');
   P(fin,18,5,-4,9,-12,22,9,16);L('#122e3990',2,24,-10,21,3,26,11);
   D(33,-5,5,'#fff5c8');D(34,-5,3,ink);D(35,-6,1,'#fff');L(ink,1.6,46,2,38,4)
  })
 }
 function scene(){
  let shine=foam[lake];
  R(0,0,960,172,G(0,159,sky[lake],lake===2?'#cc84c1':'#ffefb2'));
  D(680,95,44,'#fff8db44');D(680,95,33,'#fff8dc');
  if(lake===2)for(let i=1;i<54;i++)D(i*191%960,i*41%125,1,'white');
  for(let i=0;i<11;i++){
   let X=i*101-72,h=109-41*sin(i*1.8+lake);
   P('#426780a6',X-120,155,X,h,X+120,155);
   P('#fff5daac',X-33,h+(155-h)*.28,X,h,X+29,h+(155-h)*.25,X+6,h+7,X-4,h+13)
  }
  for(let i=0;i<107;i++){
   let X=i*9.2,H=(20+20*sin(X/103+lake)+28*(i*73%17)/17)*(.67+Math.abs(X-480)/960);
   for(let j=0;j<3;j++)P(i%2?'#184756':'#21606b',X-H*.29,162-j*H*.22,X,162-H*(.58+j*.22),X+H*.29,162-j*H*.22)
  }
  R(0,161,960,380,G(161,470,shine,lake===2?'#555aa2':'#18999c',deep[lake],ink));
  for(let i=0;i<17;i++){
   let X=i*87+sin(t+i)*12;
   P('#d9fff516',X,161,X+40,161,X-154,455,X-265,455)
  }
  // Glistening rippling river current lines
  c.save();c.lineCap='round';
  for(let i=0;i<14;i++){
   const rowY=180+i*19.5;
   const flow=((i*197+t*(22+(i%4)*8))%1140)-140;
   const len=78+(i%3)*46;
   c.strokeStyle=i%3===0?'#e6fff844':'#ffffff28';
   c.lineWidth=i%3===0?2.2:1.4;
   c.beginPath();
   c.moveTo(flow,rowY);
   c.bezierCurveTo(flow+len*.33,rowY-4*sin(t*2.4+i),flow+len*.66,rowY+4*sin(t*2.1+i*1.3),flow+len,rowY);
   c.stroke();
   const glint=flow+len*((.5+.4*sin(t*3.1+i)));
   D(glint,rowY,3.2,'#ffffff55',1)
  }
  c.restore();
  for(let i=1;i<134;i++){
   let X=(i*421)%959+8*sin(t+i),Y=162+i*i%251;
   D(X,Y,4+i%15,Y<210?'#fff8':'#fff2',1.2);
   if(i<22)D(680+sin(i*14+t)*34,160+i*3,38-i*1.5,'#fff6d6aa',1.5)
  }
  for(let i=0;i<50;i++){
   let X=i*193%960,H=453+sin(i*12)*11;
   D(X,H,26,ink,15);
   if(i%4===0||X<102||X>902)for(let j=-2;j<3;j++)P('#116063',X-5,H,X+j*14+4*sin(t+j),H-35-17*sin(i+j)-(X<100||X>900?41:0),X+6,H)
  }
 }
 function panel(X,Y,w,h,fill=ink){rr(c,X,Y,w,h,16,fill,'#fff3',1.5)}
 function crown(X,Y){
  at(X,Y,0,()=>{
   P(gold,-14,-7,-6,-1,0,-10,6,-1,14,-7,11,5,-11,5);
   L('#ffa435',3,-10,6,10,6);D(0,0,2.4,ink)
  })
 }
 function drawTensionArc(){
  const jitter=tension>.74?sin(t*55)*2.5:0;
  const cx=98+jitter,cy=292+jitter*.6,r=52,a0=Math.PI*.75,span=Math.PI*1.5;
  c.save();
  D(cx,cy,66,'#062230dd',66,tension>.76?'#ff6b48':'#89f4cd66',tension>.76?3:1.8);
  // Color-coded background segments (safe mint -> gold -> danger red)
  const segs=[[0,.52,'#3ce3b5'],[.52,.76,gold],[.76,1,'#ff5d47']];
  c.lineCap='round';
  for(const [s0,s1,col] of segs){
   c.beginPath();c.arc(cx,cy,r,a0+span*s0,a0+span*s1);
   c.strokeStyle=col+'38';c.lineWidth=11;c.stroke()
  }
  // Active filled tension arc
  const tCol=tension>.76?'#ff5d47':tension>.52?gold:'#4cf5c3';
  c.beginPath();c.arc(cx,cy,r,a0,a0+span*clamp(tension,0,1));
  c.strokeStyle=tCol;c.lineWidth=11;c.stroke();
  // Catch-progress inner ring
  c.beginPath();c.arc(cx,cy,33,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(1-dist,0,1));
  c.strokeStyle=mint;c.lineWidth=4.5;c.stroke();
  // Pointer bead along arc
  const ang=a0+span*clamp(tension,0,1);
  D(cx+Math.cos(ang)*r,cy+Math.sin(ang)*r,7,'#ffffff',7,ink,2);
  // Tactile spinning silver reel spool center
  at(cx,cy,reelSpin,()=>{
   D(0,0,20,'#174557',20,'#bfe7f2',2);
   for(let k=0;k<4;k++){c.rotate(Math.PI/2);L('#98cad8',2.5,0,0,16,0);D(14,0,3,'#fff')}
   D(0,0,6,gold)
  });
  T(tension>.76?'EASE!':'REEL',cx,cy+44,12,tCol);
  T(Math.round(tension*100)+'%',cx,cy+57,12,'#e8faff');
  c.restore()
 }
 function draw(){
  scene();
  if(phase==='book'){
   R(0,0,960,540,'#08243999');panel(60,13,840,514);
   if(lastCatch){
    // Illustrated trophy catch spotlight plaque with length/weight ruler
    const lc=lastCatch,accent=lc.trophy?gold:mint;
    rr(c,84,22,792,84,16,G(22,106,lc.trophy?'#3c3419':'#113f4d','#0b2735'),accent,2.5);
    c.save();c.beginPath();c.roundRect(86,24,788,80,14);c.clip();
    at(198,64,t*.45,()=>{
     for(let i=0;i<12;i++){c.rotate(Math.PI/6);P(lc.trophy?'#ffdf7728':'#89f4cd20',0,0,-10,-92,10,-92)}
    });
    c.restore();
    trout(lc.id,198,64,1.25,1,sin(t*4)*.06);
    if(lc.trophy)crown(198,29);
    T((lc.trophy?'★ TROPHY CATCH  •  ':'LANDED  •  ')+names[lc.id],316,44,24,accent,'left');
    // Brass tape-measure length & scale weight badge
    rr(c,316,61,210,30,8,'#07202d',gold+'88',1.5);
    for(let k=0;k<9;k++)R(328+k*10,61,1.5,k%2?5:8,gold+'88');
    T(lc.cm+' cm   ·   '+lc.kg.toFixed(1)+' kg',421,77,17,gold);
    rr(c,540,61,134,30,8,'#0c3340',mint+'88',1.5);
    T('+'+lc.pts+' pts',607,77,17,mint);
    T(n+'/9 caught  ·  '+flies+' flies',856,64,17,'#cce8f0','right')
   }else{
    T(last,480,48,31,gold);T(n+' / 9 species    •    '+flies+' flies left',480,82,20,mint)
   }
   names.forEach((name,i)=>{
    let X=85+i%3*266,Y=116+Math.floor(i/3)*81;
    panel(X,Y,256,74,book[i]?'#18515d':'#103745');
    trout(i,X+57,Y+37,.82,1,0,!book[i]);
    if(trophies.has(i))crown(X+56,Y+12);
    T(name,X+111,Y+26,18,book[i]?'white':'#90b1c3','left');
    T(book[i]?book[i].toFixed(1)+' kg · '+(bookCm[i]||Math.round(24+book[i]*13.5))+' cm':lakes[Math.floor(i/3)],X+111,Y+50,15,book[i]?gold:'#6590a1','left')
   });
   if(near()&&flies){
    T('Choose gear',186,404,21);
    ['← Stronger line','Faster reel →'].forEach((v,j)=>{
     panel(293+j*272,376,260,56,choice===j?gold:'#174a59');T(v,423+j*272,404,22,choice===j?ink:'white')
    })
   }else T('Line Lv '+(1+line)+'      •      Reel Lv '+(1+reel),480,401,24,mint);
   panel(244,450,472,58,mint);T(!flies||n===9?'Finish trip':near()?'Travel to '+lakes[lake+1]:'Back to '+lakes[lake],480,480,24,ink);
   return
  }
  panel(15,14,269,60);T(lakes[lake],33,45,24,'#fff','left');T((n-lake*3)+'/3',259,45,22,mint,'right');
  panel(584,14,140,60);T(flies+' flies',654,45,23,gold);panel(736,14,208,60);T('J   Journal   '+n+'/9',840,45,21);
  const onRing=phase==='aim'&&ring();
  panel(296,14,276,60);
  if(phase==='fight'){
   T(names[f.id]+'  ·  '+f.kg.toFixed(1)+' kg',434,45,21,perfect?gold:'white')
  }else{
   crown(329,45);T(trophies.size+' trophies',361,45,21,gold,'left');
   for(let i=0;i<3;i++)D(521+i*16,45,5,lakesWon.has(i)?gold:'#ffffff35')
  }
  for(const o of fish){
   if(o===f&&phase==='fight')continue;
   if(phase==='aim'){
    const X=target(o),Y=o.y;
    D(X,Y,26,'#133d5366',26,'#53391b88',6);
    D(X,Y,26,onRing===o?'#ffde7644':null,26,gold,3);
    D(X,Y,8+sin(t*4)*2,null,8+sin(t*4)*2,gold,2);
    D(X,Y,3,gold)
   }
   c.globalAlpha=.92;trout(o.id,o.x,o.y,1+.038*o.kg,Math.sign(o.vx),.06*sin(t*8+o.id));c.globalAlpha=1;
   for(let i=0;i<3;i++)D(o.x+sin(t+i)*18,o.y-21-(i*16+t*25)%45,3,null,3,'#fff7')
  }
  // Expanding bobber & splash water rings
  c.save();
  for(const rp of ripples){
   const p=1-rp.life/rp.maxLife;
   const r=rp.r+(rp.maxR-rp.r)*p;
   c.globalAlpha=clamp((1-p)*.85,0,1);
   D(rp.x,rp.y,r,null,r*.42,rp.col,Math.max(1,rp.w*(1-p*.5)))
  }
  c.restore();
  const aim=phase==='aim',hook=phase==='fight',bite=phase==='bite',pct=phase==='cast'?age/.42:1;
  const dipY=(phase==='drift'||bite)?(sin(t*5)*1.8+bobDip*26):0;
  let X=107+(x-107)*pct,Y=141+(y-141)*pct-128*sin(Math.PI*pct)+dipY;
  const tip=108+(hook?lean*60+tension*41:0);
  L('#603b27',8,-10,444,65,227,tip,140);L('#ecb064',3,-10,444,65,227,tip,140);
  if(aim)c.setLineDash([7,9]);
  c.beginPath();c.moveTo(tip,140);c.quadraticCurveTo((X+tip)/2,hook?Y*.64:Y/2-60,X,Y);c.strokeStyle=hook&&tension>.74?'#ff7c64':'#fffeda';c.lineWidth=2;c.stroke();c.setLineDash([]);
  if(aim){
   D(X,Y,64+sin(t*4)*4,'#fff1',53,'#fff9',2);D(X,Y,32,null,32,onRing?mint:'#fff',3)
  }
  if(hook){
   trout(f.id,X,Y,1.34,-1,sin(age*17)*.2+lean*.46);
   if(perfect&&turns)crown(X,Y-39);
   drawTensionArc();
   if(prompt()){
    for(const d of [-1,1]){
     const match=d===side,V=480+d*93;
     const col=reply?(reply===side?mint:'#ff947d'):gold;
     panel(V-86,83,172,65,match?col:ink);
     T(match?(reply?(reply===side?'Turned!':'Missed'):d<0?'← LEFT':'RIGHT →'):d<0?'←':'→',V,113,26,match?ink:'#9eb6be');
     if(match&&!reply)R(V-74,137,148*(nextRun-age)/(1.01-.12*lake),5,ink)
    }
   }
  }
  else{
   D(X,Y,10,'white');D(X,Y-5,9,'#ff5930',7);L(ink,2,X,Y-10,X,Y-23);D(X,Y-22,4,gold)
  }
  if(bite){
   // Glowing Stardew/Rapala exclamation ! strike cue
   const bx=clamp(x,105,855),by=clamp(y-108,82,295);
   const pop=1+.12*sin(age*26);
   at(bx,by-34,0,()=>{
    c.scale(pop,pop);
    D(0,0,36,'#ffdf7738');D(0,0,26,'#ffdf7788');
    for(let k=0;k<8;k++)at(0,0,k*Math.PI/4+age*2,()=>L('#fff6b0',2.5,24,0,35,0));
    D(0,0,22,gold,22,'#ffffff',3);
    T('!',0,1,32,'#a81d14')
   });
   panel(bx-85,by,170,54,gold);T('STRIKE!',bx,by+25,29,ink);
   R(bx-65,by+43,130*clamp(1-age/(1.55-.23*lake),0,1),5,'#df552b')
  }
  R(0,453,960,87,ink);
  if(hook){
   T(fight?'Running!':'Tension',98,478,21,fight?gold:'white');
   rr(c,192,469,356,18,8,'#ffffff33');R(476,469,72,18,'#fb605577');R(192,469,356*tension,18,tension>.78?'#ff6b48':gold);
   T('Catch',98,516,21);rr(c,192,507,356,18,8,'#ffffff33');R(192,507,356*(1-dist),18,mint);
   panel(574,464,366,66,tension>.73?'#ff9369':mint);T(tension>.73?'Release!':'Hold to reel',757,485,25,ink);
   T(prompt()&&!reply?'Tap arrow or swipe':perfect&&!turns?'Turn once for a trophy':turns+' turns',757,512,18,ink)
  }else{
   let label=aim?(onRing?'On target! Cast now':'Cast into a gold ring'):bite?'Tap or press Space now':phase==='cast'?'Casting…':phase==='miss'?last:f?'Wait for the bite…':'Twitch to lure a fish';
   T(label,36,aim?482:498,26,'white','left');
   if(aim)T('Gold cast + turn = trophy and a fly',36,515,21,gold,'left');panel(512,466,428,62,bite?gold:mint);
   T(aim?'Tap lake  /  Arrows + Space':bite?'STRIKE!':phase==='drift'&&!f?'Tap  /  Space':'Watch the fly',726,498,24,ink)
  }
 }
 return {draw,update,key,pointer,cancel(){pulled=false}}
}

// === playfactory ===
function playfactory(g){
 const {c,pi,tau,G,R,D,P,L,T,at}=spTools(g),ink='#081425',ice='#a9c8e0',gold='#ffda61',mint='#53ffd2',blue='#68caff';
 const cols=[blue,'#ff8547','#63ecd3',gold,'#ff869d'],names=['Belt','Forge','Mill','Plate','Erase'],items=['Ore','Bar','Gear','Gold gear'];
 const levels=[
 ['..#...#..','.........','SbbF...b1','.........','.#..#..#.','.........'],
 ['...#.....','S..#....2','...#.#...','.....#...','..#..#...','..#......'],
 ['....#...3','..#.#.#..','..#.#.#..','..#...#..','S.#.#.#..','....#....'],
 ['.....#..1','S..#.....','...#..#..','.#...#...','S..#....2','.....#...'],
 ['....#....','S.#...#.3','..#.###..','..#...#..','S...#.#.2','..#.#....'],
 ['..#.....2','S...##.#.','.#..#..#.','....#.#..','S.#..#..3','..#....#.']
 ];
 const X=i=>60+i%9*72,Y=i=>99+Math.floor(i/9)*72,step=[1,9,-1,-9];
 const next=(i,d)=>d===0&&i%9===8||d===2&&i%9===0?-1:i+step[d];
 const box=(x,y,w,h,r,f,s,t)=>rr(c,x,y,w,h,r,f,s,t);
 let board,orders,jobs,phase,pulse,clock,limit,clear=0,level=0,time=0,points=0,cash=0,speed=0,tool=0,dir=0,cursor=22,drag=-1,plan,ended=false;
 const violet='#d6a0ff',sideSites=[[41,1],[48,1],[25,3],[32,1],[22,1],[24,2]];
 let side,fxParts=[],deliveries=[],ipmDisp=0;
 const cost=()=>[3,8,14,21][speed];
 function emitWork(i,m){
  const px=X(i),py=Y(i);
  if(m===1){
   for(let k=0;k<3&&fxParts.length<120;k++)fxParts.push({kind:'smoke',x:px+rand(-10,10),y:py-10,vx:rand(-12,12),vy:rand(-42,-18),r:rand(4,7),col:'#b4c7d9',life:rand(.42,.72),maxLife:.72});
   for(let k=0;k<5&&fxParts.length<120;k++){const a=rand(0,tau),s=rand(28,85);fxParts.push({kind:'spark',x:px,y:py-4,vx:Math.cos(a)*s,vy:Math.sin(a)*s-18,r:2.2,col:k%2?'#ffbe55':'#ff6d38',life:rand(.22,.42),maxLife:.42})}
  }else if(m===2||m===3){
   const col=m===3?gold:mint;
   for(let k=0;k<6&&fxParts.length<120;k++){const a=rand(0,tau),s=rand(36,105);fxParts.push({kind:'spark',x:px,y:py-2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-12,r:2.3,col:k%2?'#ffffff':col,life:rand(.2,.38),maxLife:.38})}
  }else if(m===5){
   for(let k=0;k<3&&fxParts.length<120;k++)fxParts.push({kind:'smoke',x:px+rand(-10,10),y:py-8,vx:rand(-16,16),vy:rand(-32,-12),r:rand(3.5,6),col:'#f7b888',life:.44,maxLife:.44})
  }else if(m===8){
   for(let k=0;k<3&&fxParts.length<120;k++){const a=rand(0,tau),s=rand(24,62);fxParts.push({kind:'spark',x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:2,col:k%2?violet:mint,life:.26,maxLife:.26})}
  }
 }
 function load(){
  orders=[];jobs=[];fxParts=[];deliveries=[];ipmDisp=0;pulse=0;phase=0;clock=0;limit=[45,65,75,90,105,120][level];drag=-1;dir=tool=0;
  board=[...levels[level].join('')].map((v,i)=>{
   if(+v>0)orders.push({i,k:+v,n:0,max:[4,6,8,6,9,12][level]});
   return {m:'.'===v?-1:v==='b'?0:v==='F'?1:v==='S'?5:v==='#'?6:7,d:0,work:0,spin:0}
  });
  const [i,k]=sideSites[level];
  side={i,k,n:0,max:2};
  board[i].m=7;
  cursor=level?board.findIndex(a=>a.m===5)+1:22
 }
 load();
 function earn(n){g.score(points+=n)}
 function change(i,m,d){
  let a=board[i];if(!a||(a.m>=5&&a.m!==8))return;
  if(a.m===m&&a.d===d)return;
  a.m=m;a.d=d;a.fork=0;a.warn=0;a.flash=.19;a.work=0;
  jobs=jobs.filter(j=>j.to!==i);
  g.fx('click')
 }
 function build(i,m){
  let a=board[i];if(!a||(a.m>=5&&a.m!==8))return;
  if(m===5)m=8;
  change(i,m===4?-1:m,a.m===m?(a.d+1)%4:a.m>=0?a.d:dir)
 }
 function path(i,j){
  const dx=j%9-i%9,dy=Math.floor(j/9)-Math.floor(i/9);
  if(!dx&&!dy)return;
  let d=Math.abs(dx)>=Math.abs(dy)?dx>0?0:2:dy>0?1:3,k=next(i,d);
  let a=board[i],b=board[k];
  if(plan===4){change(i,-1,0);change(k,-1,0)}
  else {
   if(a.m===-1||a.m>=0&&a.m<4)change(i,a.m<0?0:a.m,d);
   if(b.m===-1)change(k,0,d)
  }
  path(k,j)
 }
 function select(n){
  if(n<6)tool=n;
  else if(n===6)dir=(dir+1)%4;
  else if(cash>=cost()){
   cash-=cost();speed++;g.fx('clear');g.ring?.(821,480,gold,74);g.note?.(72+speed*3,.18,'triangle',.26);g.burst(821,480,gold,18);return
  }
  g.fx('click')
 }
 function key(k){
  if(ended||clear)return;
  let d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k);
  if(d<0)d=['KeyD','KeyS','KeyA','KeyW'].indexOf(k);
  if(d>=0){
   let j=next(cursor,d);if(!board[j])return;
   if(g.down('Space')){plan=tool;path(cursor,j)}
   cursor=j
  }else if(k==='Space'||k==='Enter')build(cursor,tool);
  else if(k==='KeyX'||k==='Backspace')build(cursor,4);
  else if(/^Digit[1-6]$/.test(k))select(+k.slice(-1)-1);
  else if(k==='KeyQ')select(6);
  else if(k==='KeyU')select(7)
 }
 let moved;
 function pointer(t,x,y,b){
  if(ended||clear)return;
  let i=x>=24&&x<672&&y>=63&&y<495?Math.floor((x-24)/72)+9*Math.floor((y-63)/72):-1;
  if(t==='down'){
   if(i<0){
    if(x>703&&x<943&&y>=61&&y<437)select(Math.min(6,Math.floor((y-61)/54)));
    else if(x>703&&y>447)select(7);
    return
   }
   cursor=drag=i;moved=false;plan=b===2?4:tool
  }
  if(i>=0&&drag>=0&&i!==drag){
   path(drag,i);moved=true;cursor=drag=i
  }
  if(t==='up'){
   if(drag>=0&&!moved&&i>=0)build(i,plan);
   drag=-1
  }
 }
 const dock=i=>i===side.i?side:orders.find(o=>o.i===i);
 // Follow each exit until its next junction. Closed orders and unfinished
 // branches yield to the other exit, so a completed spur stops taking loads.
 function live(i,d){
  for(let n=0;n<board.length;n++){
   i=next(i,d);
   let a=board[i];
   if(!a||a.m<0||a.m===5||a.m===6)return false;
   if(a.m===7)return dock(i).n<dock(i).max;
   if(a.m===8)return true;
   d=a.d
  }
  return false
 }
 function exitDir(a,i){
  let d=(a.d+a.fork)%4,e=(a.d+1-a.fork)%4;
  return !live(i,d)&&live(i,e)?e:d
 }
 function deliver(o,split){
  if(o.n>=o.max)return;
  deliveries.push(time);
  board[o.i].work=.95;
  if(split)g.medal(0);
  if(o===side){
   o.n++;g.fx('score');g.burst(X(o.i),Y(o.i),violet,13);
   g.ring?.(X(o.i),Y(o.i),violet,56);g.note?.(72+o.k*3,.15,'triangle',.24);
   if(o.n===o.max){
    cash+=4;limit+=8;earn(500);g.medal(1);g.fx('clear');
    g.ring?.(X(o.i),Y(o.i),gold,82);g.note?.(79,.22,'triangle',.28);
    g.popup(X(o.i),Y(o.i)-36,'+$4   +8s',violet)
   }
   return
  }
  o.n++;cash++;earn(100*(o.k+1));g.fx('score');
  g.ring?.(X(o.i),Y(o.i),mint,52);g.note?.(64+o.k*4,.13,'triangle',.22);
  g.burst(X(o.i),Y(o.i),mint,9);
  if(orders.every(v=>v.n===v.max)){
   if(orders.length===2&&side.n===side.max)g.medal(2);
   let bonus=Math.ceil(Math.max(0,limit-clock))*10;
   earn(bonus);g.fx('clear');
   g.flash?.('#53ffd2',.22);g.chord?.([60,64,67,72],.44,'triangle',.3);
   g.popup(348,294,'TIME BONUS +'+bonus,gold);
   clear=1.6;drag=-1
  }
 }
 function move(){
  let incoming=new Map();
  function send(i,k,split=false){
   const from=board[i],d=from.m===8?exitDir(from,i):from.d;
   let j=next(i,d),a=board[j];
   if(!a||a.m===-1||a.m===5||a.m===6||incoming.has(j))return;
   if(from.m===8){
    from.fork=Number(d===from.d);from.flash=.2;from.work=.85;emitWork(i,8);split=true
   }
   if(from.m===5){from.work=.9;from.flash=.18;emitWork(i,5)}
   incoming.set(j,{i,to:j,k,split})
  }
  // A bonus crate on the final beat counts toward this order.
  jobs.sort((a,b)=>Number(b.to===side.i)-Number(a.to===side.i));
  for(let j of jobs){
   let i=j.to,a=board[i],k=j.k;
   if(a.m===7){
    let o=dock(i);
    if(o.k===k){deliver(o,j.split);a.warn=0}else{a.want=o.k;a.warn=1.5}
   }else if(a.m===8)send(i,k,j.split);
   else if(a.m>0&&a.m!==k+1){a.warn=1.5;a.want=a.m-1}
   else{if(a.m>0){a.flash=.24;a.work=.95;emitWork(i,a.m);k++}send(i,k,j.split)}
  }
  if(pulse++%3===0)board.forEach((a,i)=>{if(a.m===5)send(i,0)});
  jobs=[...incoming.values()]
 }
 function update(dt){
  if(ended)return;
  time+=dt;
  for(const p of fxParts){
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.kind==='smoke'){p.r+=12*dt;p.vx*=Math.exp(-2*dt)}
   else{p.vy+=160*dt}
   p.life-=dt
  }
  if(fxParts.length)fxParts=fxParts.filter(p=>p.life>0);
  while(deliveries.length&&time-deliveries[0]>20)deliveries.shift();
  const win=Math.min(20,Math.max(4,clock));
  const rawIpm=deliveries.length?(deliveries.length/win)*60:0;
  ipmDisp+=(rawIpm-ipmDisp)*Math.min(1,dt*5);
  if(clear){
   clear-=dt;if(clear<=0){
    clear=0;
    if(++level>=levels.length){ended=true;g.over('Factory complete','All six orders shipped')}
    else load()
   }
   return
  }
  clock+=dt;
  if(g.mode&&clock>=limit){ended=true;g.over('Shift ended','Orders filled  '+level+' / 6');return}
  for(let a of board){
   if(a.flash>0)a.flash-=dt;
   if(a.warn>0)a.warn-=dt;
   if(a.work>0)a.work=Math.max(0,a.work-dt);
   a.spin=(a.spin||0)+dt*(a.work>0?4.8+speed*1.1:.65)
  }
  phase+=dt*(3.4+speed*1.25);if(phase>=1){phase--;move()}
 }
 function miniCog(x,y,r,teeth,ang,col,hub=ink){
  at(x,y,ang,()=>{
   for(let z=0;z<teeth;z++)at(0,0,z*tau/teeth,()=>R(-r*.22,-r*1.16,r*.44,r*.45,col));
   D(0,0,r*.88,col);D(0,0,r*.42,hub)
  })
 }
 function gear(k,rot=0){
  let col=k===3?gold:'#74efdc';
  at(0,0,rot,()=>{
   for(let z=0;z<8;z++)at(0,0,z*pi/4,()=>R(-4,-16,8,8,col));
   D(0,0,13,col);D(0,0,10,k===3?'#ed8729':'#24a8b0');D(0,0,8,col);D(0,0,5,ink);
   D(-4,-4,2,'#ffffff99')
  })
 }
 function product(k,x,y,s=1,moving=false){
  at(x,y,0,()=>{
   c.scale(s,s);D(0,3.5,17,'#050d1aa8',14);
   if(!k){
    P('#fa7845',-15,4,-9,-11,4,-15,15,-3,11,10,-4,14);
    P('#ffcf85',-15,4,-9,-11,4,-15,1,-3);P('#c45039',1,-3,15,-3,11,10,-4,14);
    D(-5,-7,2.4,'#fff4d2')
   }else if(k===1){
    P('#8ea9ce',-16,-6,-8,-11,16,-11,16,6,9,12,-16,12);
    R(-16,-6,25,16,'#bfdef9');P('#fff',-16,-6,-8,-12,16,-12,9,-6);R(-13,-3,12,3,'#fff')
   }else gear(k,moving?time*2.6:0)
  })
 }
 function arrow(x,y,d,col,s=1){
  at(x,y,d*pi/2,()=>{c.scale(s,s);P(col,-8,-10,7,0,-8,10,-4,0)})
 }
 function machine(a,i){
  const {m,d}=a,f=a.flash>0,active=a.work>0;
  at(X(i),Y(i),0,()=>{
   box(-34,-32,68,68,9,'#071528');
   box(-33,-33,66,64,8,G(-33,32,'#324964','#20344d'),'#425776');
   for(let u of [-26,26])for(let v of [-26,24])D(u,v,1.6,'#101d31');
   if(m===6){
    box(-31,-32,62,60,7,'#0c1829','#4d627e');
    D(0,-2,23,'#060e1c',23,'#2b4159',4);
    for(let j=0;j<5;j++)at(0,-2,j*tau/5+time*.7,()=>P('#37516b',-2,-4,-9,-16,-1,-21,5,-18,5,-4));
    D(0,-2,6,'#15273a',6,'#54718b',2);return
   }
   if(m<0){
    if(!level&&i===32)arrow(0,0,1,'#d6a0ff99',1.1);
    else if(!level&&i>=22&&i<=24)arrow(0,-2,0,'#84ddff88',1.3);
    else L('#48617d',1.5,-4,0,4,0),L('#48617d',1.5,0,-4,0,4);
    return
   }
   if(m===8){
    const activeDir=exitDir(a,i);
    box(-30,-30,60,60,9,G(-30,30,'#573b88','#241947'),active?'#e8c6ff':violet,2);
    miniCog(-16,-16,7,6,a.spin,active?mint:'#8f6cc2');
    miniCog(16,16,7,6,-a.spin,active?gold:'#8f6cc2');
    for(let j=0;j<2;j++){
     let out=(d+j)%4,col=out===activeDir?mint:violet;
     at(0,0,out*pi/2,()=>{
      L(col,out===activeDir?6:3,0,0,21,0);
      arrow(26,0,0,col,.96)
     })
    }
    D(0,0,10,ink,10,active?mint:violet,2);
    at(0,0,activeDir*pi/2,()=>arrow(2,0,0,f?'#fff':mint,.63));return
   }
   if(m===7){
    let o=dock(i),special=o===side,col=special?violet:mint;
    box(-32,-34,64,66,9,special?'#503574':'#106059',active?'#ffffff':col,active?3:2);
    if(active)D(0,-10,24,col+'30');
    box(-25,-29,50,38,5,ink);product(o.k,0,-10);
    T(o.n===o.max?'DONE':special?'★ '+o.n+'/2':'DOCK',0,21,14,col);return
   }
   // Animated industrial conveyor belt with smooth scrolling chevron arrows
   at(0,0,d*pi/2,()=>{
    box(-36,-25,72,50,5,'#112134','#7a97ab',2.5);
    R(-35,-24,70,5,'#3f5973');R(-35,19,70,5,'#22354a');
    c.save();c.beginPath();c.rect(-34,-18,68,36);c.clip();
    for(let j=0;j<6;j++){
     const rx=-36+((j*14+phase*14)%84);
     R(rx,-18,3,36,'#233b52')
    }
    for(let j=-1;j<4;j++){
     const cx=-34+((j*24+phase*24)%96);
     const chevCol=!m?(j%2===0?'#68d4ffaa':'#53ffd299'):'#68caff70';
     P(chevCol,cx-7,-11,cx+6,0,cx-7,11,cx-2,11,cx+11,0,cx-2,-11)
    }
    c.restore();
    arrow(27,0,0,mint,.85)
   });
   if(!m)return;
   let col=m===5?'#ff965d':cols[m];
   box(-23,-23,46,49,9,'#121f33');
   box(-23,-27,46,49,9,G(-28,22,f?'#fff':col,col,'#324565'),active?'#fff7cc':col,active?2.6:2);
   box(-18,-21,36,33,6,ink);
   // Glowing spinning interlocking machine gears when active
   if(active)D(0,-4,22,col+'36');
   miniCog(-11,-12,7.5,6,a.spin,active?col:'#425a75',ink);
   miniCog(11,3,6.5,6,-a.spin*1.15,active?'#fff3b0':'#364c64',ink);
   product(m===5?0:m,0,-4,.76);
   if(m===5)T('MINE',0,18,12,'#fff');
   else for(let j=-1;j<=1;j++)R(j*10-3,15,6,3,f||active?'#fff':col);
   at(0,0,d*pi/2,()=>arrow(30,0,0,'#fff',.7))
  })
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#102640','#091526'));c.lineJoin='round';
  T('ORDER  '+Math.min(level+1,6)+' / 6',25,32,20,ice,'left');
  orders.forEach((o,n)=>{
   let x=172+n*122;
   box(x-21,11,116,42,10,ink,'#354c68');product(o.k,x+4,31,.88);
   T(o.n+' / '+o.max,x+56,33,20,o.n===o.max?mint:'#fff')
  });
  let sx=orders.length===2?396:274;
  box(sx,11,110,42,10,'#37234e',violet);
  product(side.k,sx+23,31,.83);
  T(side.n===side.max?'DONE':'★ '+side.n+'/2',sx+73,33,18,violet);
  let remaining=Math.ceil(Math.max(0,limit-clock));
  T(g.mode?'RUSH  '+remaining+'s':'BONUS  +'+remaining*10,668,33,19,g.mode&&remaining<=15?'#ff8292':gold,'right');
  box(18,57,660,444,14,ink,'#3d5872',2);
  board.forEach(machine);
  if(!level&&board[23].m!==8&&side.n<2){
   box(X(23)-31,Y(23)-31,62,62,9,'#ae6afe22',violet,2);
   box(X(23)-29,Y(23)-32,58,18,5,'#432462');T('SPLIT',X(23),Y(23)-22,13,violet)
  }
  box(X(cursor)-34,Y(cursor)-34,68,68,8,'#62dcff16','#e0ffff',3);
  for(let j of jobs)product(j.k,X(j.i)+(X(j.to)-X(j.i))*phase,Y(j.i)+(Y(j.to)-Y(j.i))*phase,.85,true);
  // Smoke & spark output particles over active machines
  c.save();
  for(const p of fxParts){
   const ratio=clamp(p.life/p.maxLife,0,1);
   c.globalAlpha=p.kind==='smoke'?ratio*.52:ratio*.95;
   if(p.kind==='smoke')D(p.x,p.y,p.r,p.col);
   else{L(p.col,p.r,p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04);D(p.x,p.y,p.r*.8,'#ffffff')}
  }
  c.restore();
  let error='';
  board.forEach((a,i)=>{if(a.warn>0){
   D(X(i)+21,Y(i)-20,13,'#fe5b70');T('!',X(i)+21,Y(i)-19,19);
   error=(a.m===7?'Dock':names[a.m])+' needs '+items[a.want]
  }});
  const tip=tool===5?'Tap to rotate both exits   •   Green sends next   •   ★ pays $4 + 8s':
   !level&&board[23].m!==8?'Fill the gaps with belts   •   Try Split above ★ for $4 + 8s':
   !level&&board[32].m===-1?'Drag down from Split to the purple dock':
   'Drag from MINE   •   Fit machines on belts   •   ★ optional';
  T(error||tip,348,520,18,error?'#ff9295':ice);
  box(695,10,254,520,15,'#111e32','#384f6a');
  T('TOOLS',710,36,17,ice,'left');
  // Crisp items-per-minute throughput badge
  const ipmVal=Math.round(ipmDisp);
  box(774,21,98,30,9,ipmVal>0?'#0e3440':'#162438',ipmVal>0?mint:'#425a75',1.5);
  miniCog(791,36,6,6,time*(ipmVal>0?3.6:.5),ipmVal>0?mint:'#607c99',ink);
  T(ipmVal+'/m',834,37,15,ipmVal>0?mint:'#9bb4cc');
  T('$ '+cash,938,36,20,gold,'right');
  for(let n=0;n<7;n++){
   let y=87+54*n,sel=tool===n,col=n===5?violet:cols[n]||ice;
   box(705,y-25,234,49,9,sel?'#104d73':'#22344b',sel?blue:'#364860',sel?2:1);
   box(714,y-13,26,26,6,ink);T(n<6?n+1:'Q',727,y+1,16,col);T(names[n]||(n===5?'Split':'Direction'),750,y,19,sel?'#fff':col,'left');
   if(n>0&&n<4){
    product(n-1,853,y,.75);arrow(882,y,0,ice,.6);product(n,913,y,.8)
   }else if(n===4){L(col,4,883,y-8,899,y+8);L(col,4,899,y-8,883,y+8)}
   else if(n===5){
    L(violet,4,893,y+12,893,y-6,915,y-6);
    arrow(893,y+13,1,violet,.8);arrow(918,y-6,0,mint,.8)
   }else arrow(891,y,dir,col,1.4)
  }
  let can=cash>=cost();
  box(705,448,234,71,10,can?gold:ink,can?'#fff5ac':'#49647e');
  T(cost()?'U   Upgrade   $'+cost():'MAX SPEED',822,470,20,can?ink:gold);
  T('All lines   ×'+(1+speed*1.25/3.4).toFixed(2)+'  ·  '+ipmVal+' IPM',822,497,14,can?ink:ice);
  if(clear){box(155,198,390,112,16,'#071527f5',mint,2);T('Order shipped!',350,234,34,mint);T('Peak rate  '+ipmVal+' items/min',350,274,18,gold)}
 }
 return {update,draw,key,pointer,cancel(){drag=-1}}
}

// === playdice ===
function playdice(g){
 const {c,R,D,L,P,G,T,at}=spTools(g),dk=diceKit(c),gold='#ffda78',pale='#d9e1ff',ink='#141531';
 const colors=['#ff847b','#72ceff','#61e6b8'],moves=['Attack','Shield','Heal'];
 const names=['Cinderwing','Tide Fang','Mossback','Star Eater','Sun Tyrant'];
 const hides=['#ff6e54','#47d8ef','#75de79','#d08cff','#ffc546'];
 const shades=['#9b284c','#2856a3','#24716b','#692eaf','#c93332'];
 const pipMap={1:[[0,0]],2:[[-.27,-.27],[.27,.27]],3:[[-.27,-.27],[0,0],[.27,.27]],4:[[-.27,-.27],[.27,-.27],[-.27,.27],[.27,.27]],5:[[-.27,-.27],[.27,-.27],[0,0],[-.27,.27],[.27,.27]],6:[[-.27,-.28],[.27,-.28],[-.27,0],[.27,0],[-.27,.28],[.27,.28]]};
 const runes=[
  ['Edge','Attack dice','deal +1 damage'],
  ['Bastion','Shield dice','block +3 more'],
  ['Bloom','Healing dice','restore +4 more'],
  ['Twins','Matching dice','gain +2 power'],
  ['Ember','Ones and twos','gain +2 power'],
  ['Nova','Fives and sixes','gain +2 power'],
  ['Leech','Each attack die','restores 1 HP'],
  ['Spikes','Each shield die','deals 2 damage'],
  ['Mist','First reroll each','turn is free']
 ];
 let level=0,hp=32,boss,total=0,turn=0,time=0,rerolls,sel,faces,orders,phase='plan',choices=[],owned=[],delay=0,roll=0,flash=0;
 const violet='#cfadff';
 let seal,mirror,flipped,chain=0,stunned=false,stagger=0,embers=[],emberCd=0;
 function spawnEmbers(count,breath=false){
  const hue=hides[level];
  for(let i=0;i<count&&embers.length<130;i++){
   if(breath){
    const ang=Math.PI+rand(-.34,.34),spd=rand(210,430);
    embers.push({x:462+rand(-16,16),y:134+rand(-10,12),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:rand(3,6.5),col:i%3===0?'#fff7b8':i%2?hue:'#ff7936',life:rand(.32,.62),maxLife:.62,breath:true})
   }else{
    embers.push({x:480+rand(-135,135),y:152+rand(-48,40),vx:rand(-22,22),vy:rand(-58,-22),r:rand(1.8,4),col:i%3===0?'#fff6b5':hue,life:rand(.75,1.5),maxLife:1.5,breath:false})
   }
  }
 }
 // Each pair must use separate dice. Rune bonuses never alter the printed sum.
 function matched(){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   if(orders[i]===seal.left&&orders[j]===seal.right&&faces[i]+faces[j]===seal.sum)return [i,j]
  }
  return []
 }
 function flip(){
  if(phase!=='plan'||!mirror||sel<0)return;
  mirror=false;flipped=sel;faces[sel]=7-faces[sel];roll=0;
  g.ring?.(111+162*sel,342,violet,64);g.note?.(74,.14,'sine',.24);
  g.burst(111+162*sel,342,violet,16);g.fx('jump')
 }
 const maxBoss=()=>[28,39,48,55,71][level]+g.mode*7,has=i=>owned.includes(i)?1:0;
 const cost=()=>rerolls?4:2-2*has(8);
 const incoming=()=>[5,7,9,10,11][level]+g.mode*3+turn+(turn%3===2?3:0)+(rerolls?2-2*has(8):0)+(rerolls===2?4:0);
 function reroll(){
  if(flipped>=0&&orders[flipped]<0)flipped=-1;
  faces=orders.map((m,i)=>m===-1?1+Math.floor(gameRoll()*6):faces[i]);
  roll=.28;
  g.note?.(55,.07,'triangle',.16);g.note?.(62,.09,'triangle',.14)
 }
 function start(){
  if(turn===0){boss=maxBoss();mirror=true}
  flipped=-1;stunned=false;stagger=0;
  let pair=[[0,1],[0,2],[1,2]][(level+turn)%3];
  seal={left:pair[0],right:pair[1],sum:[7,6,8,5,9][(level*3+turn)%5]};
  phase='plan';rerolls=0;orders=[-1,-1,-1];sel=0;reroll()
 }
 start();
 function power(i){
  let d=faces[i];
  return d+2*((d<=2)*has(4)+(d>=5)*has(5)+has(3)*(faces.indexOf(d)!==faces.lastIndexOf(d)))
 }
 function value(i,m){return power(i)+[has(0),3+3*has(1),4*has(2)][m]}
 function plan(){
  let a=[0,0,0];
  orders.forEach((m,i)=>{
   if(m>=0)a[m]+=value(i,m);
   if(m===0)a[2]+=has(6);
   if(m===1)a[0]+=2*has(7)
  });
  let broken=matched().length>0;
  if(broken)a[0]+=5;
  let hurt=broken||a[0]>=boss?0:Math.max(0,incoming()-a[1]);
  return {damage:a[0],block:a[1],heal:a[2],after:Math.min(hp+a[2],32)-hurt,hurt}
 }
 function choose(i){
  if(phase==='pick'){
   owned.push(choices[i]);g.fx('clear');g.ring?.(160+320*i,217,colors[i],95);g.note?.(76,.22,'triangle',.26);
   level++;turn=0;hp=Math.min(32,hp+8);start()
  }else if(phase==='plan'){
   orders[i]=-1;sel=i;g.fx('click')
  }
 }
 function move(m){
  if(phase!=='plan'||sel<0)return;
  const idx=sel;
  orders[idx]=m;g.burst(111+idx*162,377,colors[m],7);
  const sealReady=matched().length>0;
  g.ring?.(111+idx*162,340,sealReady?gold:colors[m],sealReady?74:46);
  g.note?.(sealReady?79:60+m*4+faces[idx],sealReady?.2:.11,'triangle',sealReady?.28:.18);
  sel=orders.indexOf(-1);g.fx('click')
 }
 function risk(){
  if(phase!=='plan'||sel<0||rerolls>=2)return;
  rerolls++;reroll();g.fx('jump')
 }
 function fight(){
  if(phase!=='plan'||sel>=0)return;
  let {damage,after,hurt,heal}=plan();
  let pair=matched();
  stunned=!!pair.length;
  chain=stunned?chain+1:0;
  if(stunned){
   g.medal(0);
   if(pair.includes(flipped))g.medal(1);
   if(chain===3)g.medal(2);
   stagger=.64;
   g.hitstop?.(.05);
   g.flash?.('#ffe47a',.36);
   g.ring?.(480,116,gold,155);
   g.ring?.(480,116,'#ffffff',96);
   g.chord?.([60,67,72,76],.44,'triangle',.34);
   g.note?.(40,.24,'sawtooth',.24);
   g.burst(480,87,gold,38);g.popup(480,182,'SEAL BROKEN',gold)
  }
  total+=Math.min(boss,damage)*10;
  if(damage){g.popup(480,112,'−'+damage,colors[0]);g.burst(480,121,gold,23);if(!stunned)g.ring?.(480,116,colors[0],84)}
  if(heal&&hp<32)g.popup(165,123,'+'+Math.min(32-hp,heal),colors[2]);
  if(hurt){
   g.popup(165,176,'−'+hurt,colors[0]);g.shake(3);
   spawnEmbers(32,true);
   g.flash?.('#ff5a46',.2)
  }
  g.fx(stunned?'clear':hurt?'hit':'shoot');hp=Math.max(0,after);boss=Math.max(0,boss-damage);turn++;
  if(!boss){total+=100+Math.max(0,10-turn)*15;if(level===4)total+=hp*10;g.flash?.('#fff4b8',.28)}
  g.score(total);phase='strike';delay=.59;flash=.24;roll=0
 }
 function update(dt){
  time+=dt;roll=Math.max(0,roll-dt);flash=Math.max(0,flash-dt);stagger=Math.max(0,stagger-dt);
  emberCd-=dt;
  if(boss>0&&phase!=='pick'&&emberCd<=0){emberCd=.08;spawnEmbers(2,false)}
  for(const e of embers){
   e.x+=e.vx*dt+(e.breath?0:Math.sin(time*5+e.y*.05)*18*dt);
   e.y+=e.vy*dt;e.life-=dt
  }
  if(embers.length)embers=embers.filter(e=>e.life>0);
  if(phase!=='strike'||(delay-=dt)>0)return;
  if(!hp||(!boss&&level===4)){
   phase='end';g.over(hp?'Wyrms defeated!':'Fallen knight',hp?'All five crowns claimed':names[level]+' • Wyrm '+(level+1)+' of 5')
  }else if(!boss){
   let pool=runes.map((_,i)=>i).filter(i=>!has(i));choices=[];
   while(choices.length<3)choices.push(pool.splice(Math.floor(gameRoll()*pool.length),1)[0]);
   phase='pick';g.fx('score')
  }else start()
 }
 function key(k){
  let n=['Digit1','Digit2','Digit3'].indexOf(k),m=['KeyA','KeyS','KeyD'].indexOf(k);
  if(n>=0)choose(n);
  else if(m>=0)move(m);
  else if(k==='KeyF')flip();
  else if(k==='Space')risk();
  else if(k==='Enter')fight()
 }
 function pointer(type,x,y){
  if(type!=='down')return;
  if(phase==='pick'){
   if(y>=136&&y<=440)choose(clamp(Math.floor(x/320),0,2));return
  }
  if(y>=253&&y<438){
   if(x<510)choose(clamp(Math.floor((x-30)/162),0,2));
   else move(clamp(Math.floor((y-253)/62),0,2))
  }
  if(y>=451)x<231?flip():x<509?risk():fight()
 }
 function dragon(){
  let hue=hides[level],dark=shades[level];
  const stg=stagger>0?Math.sin(stagger*55)*stagger*28:0;
  const tilt=stagger>0?Math.sin(stagger*36)*stagger*.22:0;
  at(480+Math.sin(flash*67)*flash*26+stg,116+4*Math.sin(time*2)-flash*60-stagger*18,tilt,()=>{
   if(!boss)c.globalAlpha=Math.max(0,delay*1.7);
   for(let side of [-1,1])at(0,0,0,()=>{
    c.scale(side,1);
    let b=9*Math.sin(time*2.4);
    P(ink,29,28,90,-55+b,195,-85+b,161,-18,190,22,142,15,153,57,91,34,60,56);
    P(G(-74,48,hue,dark,ink),40,21,96,-50+b,181,-74+b,154,-17,180,12,127,1,144,45,95,25,64,46);
    P(dark,70,19,97,-46+b,178,11,111,-12,142,44,97,1,98,35);
    L(hue,6,48,7,91,-54+b,187,-81+b);
    P(gold,87,-48+b,93,-74+b,104,-54+b)
   });
   D(0,87,62,dark,66);
   for(let i=3;i>=0;i--)P(i%2?hue:gold,-39,44+i*13,0,54+i*13,39,44+i*13,32,56+i*13,0,67+i*13,-32,56+i*13);
   for(let side of [-1,1])at(0,0,0,()=>{
    c.scale(side,1);
    P(dark,26,-30,90,-36,71,-4,98,9,62,21,85,44,24,46);
    P(hue,36,-19,89,-37,48,0,96,8,46,17,83,42,30,29);
    P(G(-99,-21,'#fffde0',gold,'#d96036'),24,-50,59,-66,82,-103,78,-57,50,-17);
    P('#fff7bf',24,-50,58,-68,82,-103,68,-61,44,-38);
    if(level>=2)P(gold,13,-43,39,-93,36,-36)
   });
   P(G(-62,58,hue,dark),-65,-34,-34,-59,0,-64,34,-59,65,-34,55,18,34,53,0,65,-34,53,-55,18);
   for(let s of [-1,1])at(0,0,0,()=>{
    c.scale(s,1);
    P(ink,8,-3,56,-24,46,7,21,16);
    P('#fff388',16,1,48,-13,39,4,25,8);
    P(ink,31,-6,37,-9,33,6);
    P(hue,4,-12,69,-43,54,-24,7,-2);
    P('#fff9d4',20,31,34,30,28,54)
   });
   P(gold,-14,-47,0,-77-level*5,14,-47,0,-20);
   P('#ffffcc',-14,-47,0,-77-level*5,0,-20);
   rr(c,-34,14,68,24,9,hue);
   for(let s of [-1,1])D(15*s,24,5,ink,3);
   // Swirling golden stun stars above the wyrm when staggered by a broken seal
   if(stagger>0){
    for(let k=0;k<4;k++){
     const ang=time*7+k*Math.PI/2,sx=Math.cos(ang)*54,sy=-72+Math.sin(ang)*14;
     D(sx,sy,6,gold);D(sx,sy,3,'#ffffff')
    }
   }
  })
 }
 function die(i){
  let x=111+162*i,m=orders[i],col=m<0?gold:colors[m],active=sel===i;
  rr(c,x-74,257,148,175,17,active?'#473549':'#242541',active?gold:m<0?'#404065':col,active?4:2);
  let linked=matched().includes(i),boosted=power(i)>faces[i];
  if(linked)rr(c,x-70,261,140,167,14,'#ffdb8028',gold,3);
  T((flipped===i?'FLIPPED ':linked?'SEAL ':'DIE ')+(i+1),x,278,17,flipped===i?violet:linked||active?gold:pale);
  const tRoll=m<0?clamp(roll/.28,0,1):0;
  const hop=Math.sin(tRoll*Math.PI)*24;
  const rot=m<0?Math.sin(42*roll+i*2.1)*tRoll*.45:0;
  const size=78;
  // Soft floor shadow that shrinks as the die bounces in 3D tumble
  D(x,383,34-hop*.4,'#07081888',9-hop*.12);
  at(x,342-hop,rot,()=>{
   const sq=1-Math.sin(tRoll*Math.PI)*.1;
   c.scale(1/sq,sq);
   const n=roll>.1&&m<0?1+(i+Math.floor(roll*39))%6:faces[i];
   const accent=linked?gold:m>=0?col:active?gold:'#94a3b8';
   // Outer enchanted glow aura on seal-matched or active die
   if(linked||active||m>=0){
    rr(c,-44,-44,88,88,18,accent+'28')
   }
   // 3D beveled side extrusion slab
   rr(c,-size/2,-size/2+6,size,size,15,linked?'#c98c24':m>=0?col+'aa':active?'#b98e46':'#75739f','#1b1936',1.5);
   // Crisp diceKit 3D beveled face
   dk.drawDie(0,-2,size,n,active||linked||m>=0,accent,0);
   // Top bevel glass highlight
   rr(c,-size/2+5,-size/2+3,size-10,14,7,'#ffffff6e');
   // Glowing pip highlights for selected/assigned/seal/boosted dice
   const pts=pipMap[clamp(n,1,6)]||pipMap[1];
   const pipGlow=linked?gold:m>=0?col:boosted?gold:active?'#ffe391':null;
   for(const [px,py] of pts){
    const gx=px*size,gy=py*size-2;
    if(pipGlow){
     D(gx,gy,10.5,pipGlow+'55');
     D(gx,gy,7.2,n===1?'#ef4444':ink,7.2,pipGlow,2)
    }
    D(gx-2.2,gy-2.2,2.1,'#ffffffcc')
   }
  });
  if(boosted){D(x+44,300,17,gold,17,'#ffffff',1.8);T('+'+(power(i)-faces[i]),x+44,301,18,ink)}
  T(m<0?active?'Selected':'Ready':moves[m]+' '+value(i,m),x,410,21,m<0&&!active?pale:col)
 }
 function draw(){
  c.lineJoin='round';c.lineCap='round';
  R(0,0,960,540,G(0,222,'#201539','#754981','#fa926d'));
  D(480,119,110,'#ffcf883d');D(480,119,96,'#ffdda1');
  for(let i=0;i<80;i++)D((i*263)%961,(i*47)%190,1+.6*Math.sin(time+i),'#fffbc4');
  for(let j=0;j<2;j++)for(let i=-1;i<14;i++){
   let x=i*87+j*42;
   P(j?'#362654':'#653467',x-91,215,x,110+j*43+35*Math.sin(i*8),x+102,215)
  }
  dragon();
  // Dragon breath & rising elemental wyrm embers
  c.save();
  for(const e of embers){
   const a=clamp(e.life/e.maxLife,0,1);
   c.globalAlpha=a;
   if(e.breath){
    L(e.col,e.r*1.2,e.x,e.y,e.x-e.vx*.045,e.y-e.vy*.045);
    D(e.x,e.y,e.r*.65,'#ffffff')
   }else{
    D(e.x,e.y,e.r*1.8,e.col+'44');
    D(e.x,e.y,e.r,e.col)
   }
  }
  c.restore();
  let a=plan(),planning=phase==='plan',linked=matched(),broken=linked.length>0;
  if(broken){
   at(480,106,time*.85,()=>{
    for(let i=0;i<12;i++){
     c.rotate(Math.PI/6);
     P(gold,0,-103,-7,-82,0,-72,7,-82);
     P('#fffbe6',0,-103,0,-72,7,-82)
    }
   })
  }
  function panel(x,name,v,max,lost,color,header,info){
   rr(c,x,16,282,178,18,'#11132df0','#a08bb955',2);
   T(header,x+141,40,17,gold);T(name,x+141,73,29);
   rr(c,x+18,98,246,31,10,'#070925');
   if(v)rr(c,x+18,98,246*v/max,31,9,color+'88');
   if(lost>0)rr(c,x+18,98,246*lost/max,31,9,color+'aa');
   T(v+' / '+max+' HP',x+141,114,21);T(info,x+141,162,21,color)
  }
  panel(20,'Rune Knight',hp,32,planning?Math.max(0,a.after):hp,colors[2],'TURN '+(turn+Number(planning)),planning?'After fight   '+Math.max(0,a.after)+' HP':'Battle resolved');
  panel(658,names[level],boss,maxBoss(),planning?Math.max(0,boss-a.damage):boss,colors[0],'WYRM '+(level+1)+' / 5',planning?(a.damage>=boss?'Finishing blow':broken?'Stunned  •  0 hit':'Incoming hit   '+incoming()):boss?stunned?'Stunned!':'Counterstrike':'Defeated!');
  R(0,208,960,332,G(208,540,'#181935','#0c1026'));
  // Keep the recipe visible while the player edits or rerolls the hand.
  rr(c,35,210,892,39,11,broken?'#4d3a30':'#262142',broken?gold:'#52416b',2);
  T(broken?'BROKEN':'SEAL',103,230,19,gold);
  [seal.left,seal.right].forEach((m,i)=>{
   const x=241+i*169;
   rr(c,x-65,215,130,29,8,colors[m]+'28');
   T(moves[m],x,230,21,colors[m])
  });
  T('+',325,230,22);T('=  '+seal.sum,526,230,23,gold);
  let hint=broken?'Stun  •  +5 damage':sel<0?'Tap a die to change moves':'Match two dice to stun  •  +5 damage';
  if(!broken&&sel<0&&a.after<=0)hint='Lethal hit!  •  Change moves';
  T(hint,742,230,18,broken?gold:sel<0&&a.after<=0?colors[0]:pale);
  for(let i=0;i<3;i++){
   die(i);
   let y=282+i*62,col=colors[i];
   rr(c,521,y-26,405,54,14,col+'24',col+'9a',2);
   rr(c,535,y-17,35,35,8,col);T('ASD'[i],553,y+1,20,ink);
   T(moves[i],590,y+1,24,col,'left');
   T(a[['damage','block','heal'][i]]+(sel<0?'':'   +'+value(sel,i)),904,y+1,24,'#fff','right')
  }
  function button(x,w,label,sub,col,enabled){
   rr(c,x,451,w,75,15,enabled?col:'#282940');
   T(label,x+w/2,476,24,enabled?ink:'#a2a4c3');T(sub,x+w/2,506,17,enabled?ink:'#a2a4c3')
  }
  let ready=planning&&sel>=0;
  button(37,187,mirror?'Flip   [F]':'Flip spent',mirror&&ready?'Die '+(sel+1)+'    '+faces[sel]+' → '+(7-faces[sel]):'Once per wyrm',violet,ready&&mirror);
  button(236,260,rerolls===2?'Out of rerolls':'Reroll  ·  '+(2-rerolls)+' left',rerolls===2?'Resets each turn':'SPACE  /  +'+cost()+' incoming',pale,ready&&rerolls<2);
  button(521,405,'Fight    [Enter]',owned.length?owned.map(i=>runes[i][0]).join(' · '):sel<0?'Resolve this turn':'Assign all three dice',gold,planning&&sel<0);
  if(phase==='pick'){
   R(0,0,960,540,'#0b0d24ef');T(names[level]+' defeated!',480,52,36,gold);
   T('Choose a permanent rune   •   Recover 8 HP',480,102,24);
   choices.forEach((id,i)=>{
    let x=160+320*i,col=colors[i],info=runes[id];
    rr(c,x-142,136,284,304,22,G(136,440,col+'49','#1d1d40'),col,3);
    at(x,217,time*.5,()=>{
     for(let j=0;j<4;j++){c.rotate(Math.PI/2);P(col,0,-53,-29,-27,0,-19,27,-27);P('#ffffff88',0,-53,0,-19,27,-27)}
    });
    D(x,217,22,ink);T(i+1,x,218,26,col);
    T(info[0],x,313,32,col);T(info[1],x,365,23);T(info[2],x,396,23)
   });
   T('Press 1, 2 or 3   •   Tap a rune',480,488,22,pale)
  }
 }
 return {update,draw,key,pointer,cancel(){}}
}

// === playshooter ===
function playshooter(g){
 const {c,D,R,P,L,T,G,at,ax,action,pi}=spTools(g),S=42,H=S*Math.sqrt(.75),ox=480,oy=480;
 const colors=[['#ffb290','#ff4269','#ac135f'],['#fffca9','#ffbf18','#e56610'],['#85fffe','#0fd3ee','#2054db'],['#ecbbff','#b052ff','#5e17ae'],['#e3ff97','#5ee539','#048564'],['#ffffec','#fff8c3','#ffad2b']];
 const scaleNotes=[60,62,64,67,69,72,74,76,79,81,84,86,88];
 let reef=0,time=0,score=0,aim=0,ball,next,wait=0,shot,path,drag,streak=0,miss=0,charge=0,limit,depth,slide=0,fall=[],done=false;
 const bolts=new Set(),aqua='#78fff3',gold='#ffdf78';
 let armed=false,cells=0,afterglow=null,popRings=[],chimes=[];
 const board=new Map(),pick=a=>a[Math.floor(gameRoll()*a.length)],row=k=>Math.floor(k/12),odd=k=>row(k)&1,
 X=k=>249+42*(k%12)+21*odd(k),Y=k=>30+H*(row(k)+depth);
 function neighbors(k){
  const d=odd(k)?1:-1;
  return [k+1,k-1,k+12,k-12,k+12+d,k-12+d].filter(i=>i>=0&&i%12<12-odd(i)&&Math.abs(X(i)-X(k))<45)
 }
 function flood(seeds,color,omit){
  const seen=new Set(seeds);
  for(const k of seen)for(const j of neighbors(k))if(board.has(j)&&!omit?.has(j)&&(color==null||board.get(j)===color))seen.add(j);
  return seen
 }
 function ammo(exclude){
  const pool=[...new Set(board.values())];
  return pick(pool.length>1?pool.filter(t=>t!==exclude):pool)
 }
 function start(){
  reef++;board.clear();bolts.clear();popRings=[];chimes=[];armed=false;cells=0;afterglow=null;aim=miss=streak=depth=charge=slide=0;limit=6-Math.floor((reef-1)/2);
  const n=3+Math.floor(reef/2.5),rows=3+Math.floor(reef/2);
  for(let k=0;k<12*(rows+1);k++){
   const j=k%12;
   if(j===11&&odd(k))continue;
   if(row(k)===rows&&(reef%2?j%5===0:Math.abs(X(k)-480)>155))continue;
   const around=neighbors(k).filter(i=>board.has(i));
   board.set(k,around.length&&gameRoll()<.27?board.get(pick(around)):Math.floor(gameRoll()*n))
  }
  path=trace();ball=board.get(path.hit);
  if(reef===1)board.set(path.hit+1,ball);
  // A first seam near the surface and one on each flank.
  bolts.add(reef===1?path.hit:pick([...board.keys()].filter(k=>row(k)===rows-1)));
  bolts.add(12+Math.floor(rand(1,4)));
  bolts.add(12*(rows-2)+Math.floor(rand(7,10)));
  next=ammo(ball);path=null
 }
 // Sample a single path for both the aiming dots and the moving pearl.
 function trace(){
  let x=ox,y=oy,vx=Math.sin(aim)*6,vy=-Math.cos(aim)*6,banks=0,points=[],hit,slot;
  const fixed=[...board.keys()].map(k=>[X(k),Y(k),k]);
  const pierced=new Set();
  while(y>(armed?Y(0)-20:Y(0))){
   x+=vx;y+=vy;
   if(x<249||x>711){x=2*(vx<0?249:711)-x;vx=-vx;banks++}
   points.push({x,y,banks});
   let near=39.5**2;
   for(const [u,v,k] of fixed){
    const d=(u-x)**2+(v-y)**2;
    if(armed){
     if(d<=22*22)pierced.add(k)
    }else if(d<near){near=d;hit=k}
   }
   if(hit!=null)break
  }
  if(armed)return forecast({points,banks,beam:true},pierced);
  const distance=k=>(X(k)-x)**2+(Y(k)-y)**2;
  let choices=hit!=null?neighbors(hit):Array.from({length:12},(_,i)=>i);
  slot=choices.filter(j=>!board.has(j)).sort((a,b)=>distance(a)-distance(b))[0];
  return {points,banks,hit,slot}
 }
 // A preview and its eventual hit use the same connectivity calculation.
 function forecast(route,group){
  const roots=[...board.keys()].filter(k=>k<12&&!group.has(k));
  const stable=flood(roots,null,group);
  const loose=[...board.keys()].filter(k=>!group.has(k)&&!stable.has(k));
  return Object.assign(route,{group,loose})
 }
 function plan(){
  const route=trace(),k=route.slot;
  if(route.beam)return route;
  if(k==null)return forecast(route,new Set());
  let group=ball===5?new Set([k,...neighbors(k).filter(j=>board.has(j))]):flood([k],ball);
  if(ball!==5&&group.size<3)group.clear();
  return forecast(route,group)
 }
 function lose(){
  done=true;g.over('High tide','Reached reef '+reef+' of 6')
 }
 function land({slot:k,banks,group,loose,beam,points:trail}){
  shot=null;path=null;
  if(beam){
   cells--;armed=false;afterglow={trail,ttl:.38};
   if(banks&&group.size>=5)g.medal(1)
  }else{
   if(k==null){lose();return}
   board.set(k,ball)
  }
  const star=!beam&&ball===5;
  if(group.size){
   let earned=0,popIdx=0,dropIdx=0;
   const baseShift=Math.min(6,streak*2)+(banks?2:0);
   const burst=(j,drop)=>{
    const x=X(j),y=Y(j),b=board.get(j);
    if(drop){
     fall.push({x,y,b,vx:rand(-125,125),vy:rand(-190,-35),rot:0,vrot:rand(-8,8),wait:Math.min(.28,dropIdx*.028),popped:false});
     const note=scaleNotes[Math.min(scaleNotes.length-1,4+dropIdx+Math.floor(baseShift/2))];
     if(dropIdx<10)chimes.push({t:.12+dropIdx*.052,midi:note,dur:.16,wave:'sine',vol:.22});
     dropIdx++
    }else{
     g.burst(x,y,colors[b][0],9);
     popRings.push({x,y,r:16,maxR:38,col:colors[b][0],life:.28,maxLife:.28});
     const note=scaleNotes[Math.min(scaleNotes.length-1,popIdx+Math.floor(baseShift/2))];
     if(popIdx<10)chimes.push({t:popIdx*.045,midi:note,dur:.14,wave:'triangle',vol:.24});
     popIdx++
    }
    if(bolts.delete(j))earned++;
    board.delete(j)
   };
   for(const j of group)burst(j,false);
   const drops=loose.length;
   for(const j of loose)burst(j,true);
   if(earned){
    cells+=earned;g.medal(0);
    g.ring?.(111,392,aqua,68);
    g.popup(265,360,'+'+earned+' BEAM',aqua);g.burst(111,392,aqua,13)
   }
   const multiplier=banks?2:1,points=(group.size*10+drops*30+Math.min(streak,5)*10)*multiplier;
   score+=points;streak++;
   if(!star&&!beam)charge+=(group.size+drops)*multiplier;
   g.ring?.(beam?480:X(k),beam?250:Y(k),banks?gold:aqua,beam||star?120:76);
   if(beam||star||drops>=4){g.hitstop?.(.03);g.flash?.(beam?aqua:'#fff6be',.2)}
   g.popup(beam?480:X(k),beam?250:Y(k),(banks?'BANK ×2  ':drops?'DROP '+drops+'  ':streak>1?'CHAIN '+streak+'  ':'')+'+'+points,'#fff6ac');
   g.fx(star||beam?'boom':drops?'clear':'score');
   if(beam||star||drops>4)g.shake(3);
  }else{
   streak=0;miss++;g.fx('click');g.note?.(48,.07,'sine',.14);
   if(miss>=limit){
    miss=0;depth++;slide=H;g.shake(2);g.popup(480,417,'TIDE RISES','#ffa4aa')
   }
  }
  if(!board.size){
   if(reef===3)g.medal(2);score+=500*reef;wait=1.4;g.fx('clear');
   g.ring?.(480,240,gold,150);g.flash?.('#fff4c4',.26);g.chord?.([60,64,67,72],.48,'triangle',.32)
  }
  g.score(score);
  if(wait)return;
  if([...board.keys()].some(j=>Y(j)+20>420)){lose();return}
  if(beam){
   const alive=new Set(board.values());
   if(ball!==5&&!alive.has(ball))ball=ammo();
   if(!alive.has(next)||(next===ball&&alive.size>1))next=ammo(ball);
   return
  }
  ball=[...board.values()].includes(next)?next:ammo();next=ammo(ball);
  if(charge>=15){
   charge=0;next=ball;ball=5;g.ring?.(480,480,gold,84);g.note?.(79,.22,'triangle',.28);g.popup(480,464,'STAR BURST','#fffa97')
  }
 }
 function fire(){
  if(wait||shot||slide||done)return;
  path=path||plan();
  if(armed&&!path.group.size){g.popup(480,366,'Aim at a bubble',aqua);return}
  shot={...path,pos:0};g.fx('shoot');g.note?.(armed?76:58,.08,'sine',.16)
 }
 function toggle(){
  if(wait||shot||done)return;
  if(!cells){g.popup(480,352,'Clear a bolt bubble',gold);return}
  armed=!armed;path=null;g.fx(armed?'score':'click')
 }
 function swap(){
  if(!wait&&!shot&&!done&&ball!==5){[ball,next]=[next,ball];path=null;g.fx('click')}
 }
 function update(dt){
  time+=dt;
  if(afterglow&&(afterglow.ttl-=dt)<=0)afterglow=null;
  // Cascading musical pop chimes scheduler
  for(const ch of chimes){
   ch.t-=dt;
   if(ch.t<=0&&!ch.played){ch.played=true;g.note?.(ch.midi,ch.dur,ch.wave,ch.vol)}
  }
  if(chimes.length)chimes=chimes.filter(ch=>!ch.played);
  for(const pr of popRings)pr.life-=dt;
  if(popRings.length)popRings=popRings.filter(pr=>pr.life>0);
  // Tumbling gravity avalanche for detached bubble clusters
  for(const p of fall){
   if(p.wait>0){p.wait-=dt;continue}
   p.x+=p.vx*dt;p.vy+=1180*dt;p.y+=p.vy*dt;p.rot+=p.vrot*dt;
   if(p.x<248){p.x=248;p.vx=Math.abs(p.vx)*.75;p.vrot*=-.8}
   else if(p.x>712){p.x=712;p.vx=-Math.abs(p.vx)*.75;p.vrot*=-.8}
   if(p.y>=518&&!p.popped){
    p.popped=true;
    g.burst(p.x,516,colors[p.b][0],6);
    popRings.push({x:p.x,y:516,r:10,maxR:30,col:colors[p.b][0],life:.22,maxLife:.22})
   }
  }
  if(fall.length)fall=fall.filter(p=>!p.popped&&p.y<560);
  if(wait){
   wait=Math.max(0,wait-dt);
   if(!wait){
    if(reef===6){done=true;g.over('Atoll restored!','All six reefs cleared')}
    else start()
   }
   return
  }
  if(slide)slide=Math.max(0,slide-220*dt);
  if(shot){
   const p=shot.points[Math.floor(shot.pos)];
   shot.pos+=dt*(shot.beam?600:180);
   if(shot.pos>=shot.points.length)land(shot);
   else if(shot.points[Math.floor(shot.pos)].banks!==p.banks){
    g.fx('hit');g.burst(p.x,p.y,'#e3ffff',8);g.ring?.(p.x,p.y,aqua,38);g.note?.(78,.08,'sine',.2)
   }
  }else if(ax())turn(aim+ax()*dt*(g.down('ShiftLeft')?.4:1.22))
 }
 function turn(a){aim=clamp(a,-1.24,1.24);path=null}
 function key(k){
  if(k==='KeyC')toggle();
  if(action(k)||k==='ArrowUp')fire();
  if(k==='KeyX'||k==='ArrowDown')swap();
  if(!shot&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k))turn(aim+(/Left|KeyA/.test(k)?-.014:.014))
 }
 function pointer(type,x,y){
  if(type==='down'){
   if(x<213&&y>294){drag=false;toggle();return}
   if(x>750&&y>315){swap();return}
   drag=!shot&&!wait
  }
  if((type==='move'||drag)&&!shot&&!wait&&y<477)turn(Math.atan2(x-ox,oy-y));
  if(type==='up'&&drag){drag=false;fire()}
 }
 function starShape(radius,col,count=5){
  const pt=[];
  for(let i=0;i<count*2;i++){
   const a=i*pi/count,r=radius*(i%2?.48:1);pt.push(r*Math.sin(a),-r*Math.cos(a))
  }
  P(col,...pt)
 }
 function pearl(x,y,b,r=20,rot=0){
  const [light,mid,dark]=colors[b],white='#ffffffea';
  D(x,y+2.5,r,'#07204290');
  // Glossy translucent soap-bubble gradient
  const fill=c.createRadialGradient(x-r*.34,y-r*.36,r*.06,x,y,r);
  fill.addColorStop(0,'#ffffffd8');
  fill.addColorStop(.26,light+'ee');
  fill.addColorStop(.68,mid+'d6');
  fill.addColorStop(.92,dark+'e4');
  fill.addColorStop(1,light+'cc');
  D(x,y,r,fill,r,'#ffffff88',1.35);
  // Subtle lower iridescent soap-film rim shimmer
  c.save();
  c.beginPath();c.arc(x,y,r*.84,.35,1.45);
  c.strokeStyle='#a8fff885';c.lineWidth=Math.max(1.5,r*.11);c.lineCap='round';c.stroke();
  c.restore();
  at(x,y,rot,()=>{
   c.scale(r/20,r/20);
   if(b===0){D(-4,-1,5,white);D(4,-1,5,white);P(white,-8,2,0,10,8,2,0,0)}
   if(b===1)starShape(10,white);
   if(b===2)P(white,-8,1,0,-9,8,1,0,10);
   if(b===3)D(0,1,6,null,6,white,3.5);
   if(b===4)P(white,-8,7,0,-8,8,7);
   if(b===5)starShape(15,'#ff7e32',8)
  });
  // Unrotated crisp soap-bubble specular window reflection
  at(x,y,0,()=>{
   c.scale(r/20,r/20);
   at(-7.5,-10.5,-.62,()=>D(0,0,6.8,'#fffffff0',3.1));
   D(-1.5,-14.8,2.1,'#ffffff');
   D(8.5,11.5,2.4,'#ffffff99')
  })
 }
 function bolt(x,y,scale=1){
  at(x,y,0,()=>{
   c.scale(scale,scale);
   D(0,0,11,'#102356',11,gold,2);
   P('#fff596',1,-9,-6,1,-1,1,-3,9,6,-2,2,-2,5,-9)
  })
 }
 function beamPath(points,n,alpha){
  c.save();c.globalAlpha=alpha;c.lineCap='round';
  c.beginPath();c.moveTo(ox,oy);
  for(let j=0;j<n;j++)c.lineTo(points[j].x,points[j].y);
  for(const [w,col] of [[21,'#42ffec46'],[9,'#12dfe0ae'],[3,'#efffff']]){
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  c.restore()
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#24d5df','#0a83ba','#185186','#201c51'));
  // Animated underwater volumetric caustic sun rays
  for(let i=0;i<12;i++){
   const sway=26*Math.sin(time*.48+i*.9);
   const x=i*104-110+sway,wTop=32+(i%3)*18,wBot=118+(i%3)*36;
   const a=.18+.09*Math.sin(time*1.3+i*1.7);
   c.save();c.globalAlpha=a;
   P(G(0,440,'#d4ffff','#68ecff55','#24a8db00'),x,0,x+wTop,0,x-95+wBot,440,x-195,440);
   c.restore()
  }
  for(let i=0;i<38;i++){
   const y=560-(i*233+time*(11+i%7))%590,x=(i*179)%970+7*Math.sin(time+i);
   D(x,y,3+i%9,'#befdff0d',3+i%9,'#c5ffff5f',1.4);D(x-2,y-2,1.6,'#dfffffc9')
  }
  for(let i=0;i<48;i++){
   const x=i*21,h=20+(i*73)%100;
   at(x,566,.22*Math.sin(i+time),()=>D(0,0,20,['#2c78a9','#22b7ae','#0e6295','#ed5486'][i%4],h));
   if(i%2)D(x,563,47,'#162b57',42+i%13)
  }
  rr(c,219,-10,522,566,20,'#06183e85','#9cffff90',3);
  for(const x of [219,732])rr(c,x,-6,9,547,5,G(0,520,'#fffbd2','#57fff1','#207db8','#70f5ff'));
  const roof=depth*H-slide;
  R(228,0,504,roof+7,G(0,roof+7,'#1a3871','#116188'));
  L('#affff0',3,228,roof+7,732,roof+7);
  for(let x=232;x<732;x+=21)L('#ff8798',3,x,420,x+11,420);
  for(const [k,col] of board)pearl(X(k),Y(k)-slide,col);
  for(const k of bolts){
   const x=X(k),y=Y(k)-slide;
   D(x,y,19,null,19,gold,2+Math.sin(time*4));
   bolt(x+13,y+11)
  }
  if(afterglow)beamPath(afterglow.trail,afterglow.trail.length,afterglow.ttl/.38);
  const preview=!wait&&!shot&&!slide&&!done;
  if(preview){
   path=path||plan();
   const pts=path.points;
   if(armed)beamPath(pts,pts.length,.68);
   for(const j of path.group)if(board.has(j))D(X(j),Y(j),17,null,17,armed?aqua:'#fff',2.5);
   for(const j of path.loose){
    const x=X(j),y=Y(j)+Math.sin(6*time)*2;
    D(x,y,14,'#0b215ecc');
    L(gold,3,x-8,y-2,x,y+6,x+8,y-2);
   }
   // Crisp dotted wall-bank aim guide with bounce-point diamond indicators
   for(let i=Math.floor(time*15)%3;i<pts.length;i+=3){
    const p=pts[i],col=armed?aqua:p.banks?gold:colors[ball][0];
    D(p.x,p.y,4.8,'#06183ebb');
    D(p.x,p.y,3.2,col);
    D(p.x-1,p.y-1,1.1,'#ffffff')
   }
   for(let i=1;i<pts.length;i++){
    if(pts[i].banks!==pts[i-1].banks){
     const bp=pts[i];
     D(bp.x,bp.y,11+Math.sin(time*9)*2,null,11+Math.sin(time*9)*2,gold,2);
     P(gold,bp.x,bp.y-8,bp.x+8,bp.y,bp.x,bp.y+8,bp.x-8,bp.y);
     D(bp.x,bp.y,3,'#ffffff')
    }
   }
   if(path.slot!=null){
    c.globalAlpha=.52;pearl(X(path.slot),Y(path.slot),ball);c.globalAlpha=1;
    D(X(path.slot),Y(path.slot),20,null,20,path.banks?gold:'#fff',2.2)
   }
  }
  // Expanding bubble-pop rings
  c.save();
  for(const pr of popRings){
   const k=1-pr.life/pr.maxLife;
   c.globalAlpha=clamp(1-k,0,1);
   D(pr.x,pr.y,pr.r+(pr.maxR-pr.r)*k,null,pr.r+(pr.maxR-pr.r)*k,pr.col,3*(1-k*.5))
  }
  c.restore();
  for(const p of fall)pearl(p.x,p.y,p.b,20,p.rot);
  if(shot?.beam)beamPath(shot.points,Math.floor(shot.pos)+1,1);
  at(ox,oy,aim,()=>{
   D(0,0,43,'#133570',43,'#ffe882',4);
   rr(c,-27,-52,54,48,9,G(-52,-6,'#dc8b3a','#fff588','#ce6371'),'#29375b',3);
   rr(c,-33,-56,66,17,7,G(-56,-40,'#fffeba','#ffad4d'),'#754269',2)
  });
  if(shot){
   const p=shot.points[Math.floor(shot.pos)];
   if(shot.beam){D(p.x,p.y,12,aqua);D(p.x,p.y,8,'#fff');bolt(ox,oy,2.5)}
   else pearl(p.x,p.y,ball)
  }else if(armed)bolt(ox,oy,2.5);
  else if(!wait)pearl(ox,oy,ball,29);
  rr(c,20,301,182,195,22,armed?'#136777':'#072452ee',cells?aqua:'#b4fcff88',armed?4:2);
  T('BEAM  × '+cells,111,332,22,aqua);
  bolt(111,379,2.35);
  T(cells?'Pierces bubbles':'Clear a bolt',111,426,19);
  rr(c,32,447,158,37,14,armed?aqua:cells?'#166e89':'#25426c');
  T(armed?'C  ·  Cancel':cells?'C  ·  Aim beam':'to earn a beam',111,466,18,armed?'#12254f':'#dafbff');
  if(preview){
   const count=path.group?.size||0,drops=path.loose?.length||0;
   rr(c,758,166,182,145,22,'#072452e8','#b4fcff88',2);
   T(path.banks?'BANK  ×2':'DIRECT',849,195,20,path.banks?gold:aqua);
   T(count?(armed?'Pierce ':ball===5?'Burst ':'Pop ')+count:armed?'No target':'No match',849,238,24,count?'#fff':'#ffbec5');
   T(drops?'Drop '+drops:count?'No drops':armed?'Aim to hit':'Try swap',849,279,20,drops?gold:'#b5daf1')
  }
  for(const [x,y,h] of [[20,25,123],[20,167,112],[758,25,123],[758,332,164]])rr(c,x,y,182,h,22,'#072452db','#b4fcff88',2);
  T('REEF  '+reef+' / 6',111,60,24,'#fff4b6');T('Clear the board',111,93,19);
  for(let i=0;i<6;i++)D(51+24*i,122,7,i<reef?'#ffd965':'#567b9c');
  T('TIDE IN',111,196,18,'#fcb4ae');T((limit-miss)+(limit-miss===1?' miss':' misses'),111,227,26);
  for(let i=0;i<limit;i++)D(111+(i-(limit-1)/2)*24,257,7,i<limit-miss?'#ff829a':'#203861');
  T('STAR BURST',849,57,21,'#ffe98a');T(ball===5?'Ready!':charge+' / 15',849,89,25);
  rr(c,779,114,140,13,7,'#041a39');
  if(charge||ball===5)rr(c,779,114,ball===5?140:140*charge/15,13,7,'#ffdd79');
  T('NEXT',849,359,19,'#87faff');pearl(849,411,next,32);T('X  ·  Swap',849,469,20);
  if(wait){
   rr(c,325,205,310,100,20,'#05224de6','#ffff9e',2);
   T('Reef cleared!',480,236,30);T('+'+500*reef,480,273,26,'#ffdd79')
  }
 }
 start();
 return {draw,update,key,pointer,cancel(){drag=false}}
}

// === playmatch ===
function playmatch(g){
 const {c,pi,R,D,L,P,G,T,at,action}=spTools(g),gold='#ffe18a';
 const chimeScale=[60,62,64,67,69,72,74,76,79,81,84];
 const shape=[
  ['00111100','01222210','12233221','01222210','00111100'],
  ['22100122','23211232','12322321','12211221','01100110'],
  ['02122120','12322321','23344332','12322321','02122120']
 ][g.mode];
 const all=[];
 for(let z=0;z<4;z++)shape.forEach((row,r)=>[...row].forEach((v,x)=>{
  if(v>z)all.push({r,x,z})
 }));
 const mix=a=>{
  for(let i=a.length-1;i>0;i--){
   let j=Math.floor(gameRoll()*(i+1));[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 };
 for(let t of all){
  t.above=all.find(a=>a.r===t.r&&a.x===t.x&&a.z===t.z+1);
  t.sides=all.filter(a=>a.r===t.r&&a.z===t.z&&Math.abs(t.x-a.x)===1)
 }
 const live=t=>t&&!t.out;
 let hive=0,bee=null,blooms=0,flight=null;
 const edge=t=>t.sides.length<2||!t.sides.every(live);
 const top=t=>live(t)&&!live(t.above);
 const regular=t=>top(t)&&edge(t);
 const free=t=>top(t)&&(hive===3||edge(t));
 const flower=t=>bee&&hive<3&&free(t)&&Math.abs(t.x-bee.x)+Math.abs(t.r-bee.r)<=2;
 let stock,open,pairs,chosen,focus,hover,hint=[],history=[],score=0,combo=0,life=0,clock=0,wait=0,note='',flash=0,fly=[],arcs=[],finish=0,plan;
 function refresh(){
  stock=all.filter(live);open=stock.filter(free).sort((a,b)=>a.r-b.r||a.x-b.x);
  pairs=[];
  for(let a of open)for(let b of open)if(a.id===b.id&&(a.r<b.r||a.r===b.r&&a.x<b.x))pairs.push([a,b]);
  chosen=hover=null;hint=[];flash=0;
  if(focus&&!free(focus))focus=open[0]
 }
 // Play a legal route first, then assign each step a matching pair.
 function route(tiles,random){
  let steps=[];
  for(let i=0;i<tiles.length;i+=2){
   let options=mix(tiles.filter(regular));
   if(!random)options.sort((a,b)=>b.z-a.z);
   if(options.length<2)break;
   let [a,b]=options;a.out=b.out=true;steps.push([a,b])
  }
  tiles.forEach(a=>a.out=false);
  if(steps.length===tiles.length/2)return steps
 }
 function deal(fruits){
  let tiles=all.filter(live);
  for(let k=0;k<10;k++)if((plan=route(tiles,k<8)))break;
  // A lone tower can strand the last two tiles. Rebuild a viable footprint.
  if(!plan){
   all.forEach(t=>t.out=false);
   plan=route(all);
   for(let step of plan.splice(0,plan.length-fruits.length))step.forEach(t=>t.out=true)
  }
  mix(fruits);plan.forEach(([a,b],i)=>a.id=b.id=fruits[i]);
  // The first pair always has at least one petal. Shuffling keeps earned nectar.
  bee=plan[0][0];flight=null;
  refresh()
 }
 deal(Array.from({length:all.length/2},(_,i)=>i%12));
 const width=()=>g.compact?62:78;
 const pos=t=>[480+(t.x-3.5)*width()+6*(t.z-1),246+(t.r-2)*72-7*t.z];
 function tell(s){note=s;flash=2}
 function command(i){
  if(finish)return;
  if(!i){
   if(!pairs.length){tell('Shuffle to find new pairs');return}
   let next=plan.find(([a,b])=>free(a)&&free(b));
   hint=(next||pairs[0]).slice();chosen=null;
   if(!flower(hint[0])&&flower(hint[1]))hint.reverse();
   if(focus)focus=hint[0];
   combo=life=0;g.fx('click');tell('Match the two gold tiles')
  }else if(i===1){
   if(!history.length){tell('No moves to undo');return}
   let state=history.pop();score=state.score;plan=state.plan;
   hive=state.hive;bee=state.bee;blooms=state.blooms;flight=null;
   state.tiles.forEach(([id,out],j)=>Object.assign(all[j],{id,out}));
   life=combo=0;fly=[];arcs=[];refresh();g.score(score);g.fx('click');tell('Move undone')
  }else{
   remember();combo=life=0;
   deal(stock.map(t=>t.id).sort((a,b)=>a-b).filter((_,j)=>j%2===0));
   g.fx('clear');tell('Fresh pairs ready');wait=.32
  }
 }
 function remember(){
  history.push({score,plan,hive,bee,blooms,tiles:all.map(t=>[t.id,t.out])});
  if(history.length>100)history.shift()
 }
 function pick(t){
  if(!t||finish)return;
  if(!free(t)){tell('Choose a bright tile with a free side');g.fx('hit');return}
  flash=0;
  if(chosen===t){chosen=null;g.fx('click');return}
  if(!chosen||chosen.id!==t.id){
   if(chosen)tell('Different fruit · selection changed');
   chosen=t;g.fx('click');g.note?.(57,.07,'triangle',.14);return
  }
  remember();
  let a=chosen;combo=Math.min(5,combo+1);life=6;
  const nectar=flower(a),bloom=hive===3;
  let prize=100+25*(combo-1);
  if(bloom){
   if(!edge(a)||!edge(t)){g.medal(1);prize+=150}
   hive=0;blooms++;prize+=200;g.fx('clear');g.flash?.('#ffe88a',.22)
  }else if(nectar){
   hive++;prize+=60;g.medal(0);
   g.burst(...pos(a),'#ff85ae',18);
   if(hive===3){g.fx('clear');g.flash?.('#ffe18a',.2)}
  }
  // Golden spark arc linking matched pair & ascending pentatonic chime
  const [x1,y1]=pos(a),[x2,y2]=pos(t);
  const lift=Math.min(86,28+Math.hypot(x2-x1,y2-y1)*.24);
  arcs.push({x1,y1,x2,y2,mx:(x1+x2)/2,my:Math.min(y1,y2)-lift,age:0,maxAge:.5,col:bloom?'#ffdf5c':nectar?'#ff98bc':gold});
  g.ring?.(x1,y1,gold,54);g.ring?.(x2,y2,gold,54);
  const noteMidi=chimeScale[Math.min(chimeScale.length-1,combo+(nectar?1:0)+(bloom?2:0))];
  g.note?.(noteMidi,.22,'triangle',.26);
  if(nectar||bloom)g.note?.(noteMidi+7,.28,'sine',.2);
  flight={from:bee,via:a,age:0};bee=t;
  score+=prize;g.score(score);
  for(let b of [a,t]){
   b.out=true;fly.push({tile:{...b},age:0});
   g.burst(...pos(b),gold,12)
  }
  g.popup(...pos(t),(bloom?'Bloom ':nectar?'Nectar ':'')+'+'+prize,gold);
  g.fx('score');refresh();
  if(hive===3)tell('Bloom! All top tiles open for one pair');
  if(!stock.length){
   if(blooms>=3)g.medal(2);
   finish=.8;g.fx('clear');g.flash?.('#fff4c4',.26);g.chord?.([60,64,67,72],.48,'triangle',.32);g.burst(480,220,gold,44)
  }
 }
 function key(k){
  if(finish)return;
  const cmd=['KeyH','KeyU','KeyS'].indexOf(k);
  if(cmd>=0)return command(cmd);
  if(action(k)){focus=focus||open[0];return pick(focus)}
  const d=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(k);
  if(d<0)return;
  if(!focus){focus=open[0];return}
  if(d<2)focus=open[(open.indexOf(focus)+(d?1:-1)+open.length)%open.length];
  else for(let n=1;n<=5;n++){
   let row=open.filter(t=>t.r===(focus.r+5+(d===2?-n:n))%5);
   if(row.length){focus=row.sort((a,b)=>Math.abs(a.x-focus.x)-Math.abs(b.x-focus.x))[0];break}
  }
 }
 function pointer(type,x,y){
  if(finish||type==='up')return;
  let tile=stock.slice().reverse().find(t=>{
   let [u,v]=pos(t);return Math.abs(x-u)<width()/2&&Math.abs(y-v)<38
  });
  hover=tile;
  if(type!=='down')return;
  focus=null;
  if(y>467&&Math.abs(x-480)<246)return command(Math.floor((x-234)/164));
  if(tile)pick(tile);else chosen=null
 }
 function update(dt){
  clock+=dt;flash-=dt;wait-=dt;
  if(flight&&(flight.age+=dt)>.66)flight=null;
  if((life-=dt)<=0)combo=0;
  fly=fly.filter(f=>(f.age+=dt)<.35);
  arcs=arcs.filter(a=>(a.age+=dt)<a.maxAge);
  if(finish>0&&(finish-=dt)<=0){finish=-1;g.over('Orchard cleared!',all.length/2+' pairs harvested · '+blooms+' blooms')}
 }
 function fruit(i){
  const green='#25864b',ink='#39344d',red='#ea3153',cream='#fff5c9';
  function leaf(x,y,a){
   at(x,y,a,()=>{D(0,0,8,green,4);L('#8ccb47',1.6,-6,0,5,0)})
  }
  function berry(x,y,r,col){
   D(x,y+1,r,'#60253e');D(x,y-1,r,col);D(x-r*.35,y-r*.42,r*.31,'#ffffff9c',r*.19)
  }
  if(i===0){
   L(green,3,-10,7,2,-15,10,9);leaf(9,-13,.3);
   berry(-10,6,10,red);berry(9,10,10,'#cc1245')
  }else if(i===1){
   leaf(8,-16,-.5);
   for(let [x,y] of [[0,15],[-6,5],[6,5],[-12,-6],[0,-6],[12,-6]])berry(x,y,7,'#8951ce')
  }else if(i===2||i===3){
   let kiwi=i===3;
   D(0,0,20,kiwi?'#97532b':'#fd8c09');D(0,0,17,kiwi?'#9fcf36':cream);
   for(let n=0;n<10;n++)at(0,0,n*pi/5,()=>{
    if(kiwi){L('#cce660',1.4,0,0,0,15);D(0,9,1.1,ink,2)}
    else P('#ff9814',0,2,-4,14,0,15,4,14)
   });
   D(0,0,kiwi?6:3,cream)
  }else if(i===4){
   P(green,-22,13,0,-20,22,13,12,18,0,20,-12,18);
   P('#b5e366',-20,10,0,-20,20,10,0,16);
   P('#ff4560',-18,7,0,-20,18,7,0,13);
   for(let x of [-9,0,9])D(x,x?5:-4,1.6,ink,2.5)
  }else if(i===5){
   for(let j=-1;j<=1;j++)at(0,-9,j*.62,()=>D(0,-7,4,green,11));
   D(0,5,14,'#ed8f21',16);D(0,4,12,'#ffcb32',14);
   for(let y=-4;y<16;y+=6)for(let x=-6;x<=7;x+=6)P('#c46a28',x-2,y,x,y+3,x+2,y)
  }else if(i===6){
   for(let [r,col] of [[16,'#135748'],[13,'#a8ce3e'],[11,'#f2eb8c']]){
    D(0,5,r,col);D(0,-7,r*.72,col,r*.9)
   }
   berry(0,7,8,'#b46137')
  }else if(i===7){
   berry(-9,6,11,'#345bb9');berry(9,9,11,'#3077cd');berry(3,-8,11,'#4059a6');
   leaf(-11,-12,.68)
  }else if(i===8){
   D(0,-3,17,red,14);P(red,-15,4,0,22,15,4);
   for(let x of [-8,0,8]){leaf(x,-14,x*.1);D(x,0,1.4,cream,2);D(x*.55,8,1.2,cream,2)}
  }else if(i===9){
   c.beginPath();c.moveTo(-16,-17);c.bezierCurveTo(-9,5,5,10,20,6);
   c.bezierCurveTo(-1,31,-25,10,-16,-17);c.fillStyle='#ffca21';c.fill();
   L('#e68f10',3,-17,-6,-13,6,-3,14,8,14,20,6);L('#855020',4,-16,-15,-17,-20)
  }else if(i===10){
   D(0,6,16,'#86b731');D(0,-5,10,'#86b731',13);D(-7,1,3,'#d8f590',6);
   L('#704229',3,0,-12,2,-22);leaf(8,-16,.15)
  }else{
   L('#743729',4,0,-5,1,-19);leaf(8,-16,-.4);
   D(-6,4,13,'#ff8b5c',16);D(6,4,13,'#f6655f',16);D(-10,-3,4,'#ffe0b4',3)
  }
 }
 function blossom(x,y){
  at(x,y,.16*Math.sin(clock*3),()=>{
   for(let n=0;n<5;n++)at(0,0,n*pi*.4,()=>D(0,-6,4.6,'#ff6996',5.5,'#932850',1.5));
   D(0,0,4.5,'#fff69a',4.5,'#a35318',1.3)
  })
 }
 function honey(x,y,lit){
  at(x,y,0,()=>{
   P('#efa546',-12,0,-6,-11,6,-11,12,0,6,11,-6,11);
   P(lit?'#ffdf5c':'#433627',-10,0,-5,-9,5,-9,10,0,5,9,-5,9);
   if(lit)L('#fffad3',2,-6,0,-3,-5,2,-5)
  })
 }
 // Draw the trip across both picks, ending at the center of the new flower patch.
 function pollinate(){
  const perch=t=>{
   let [x,y]=pos(t);
   return [x+width()*.29,y-21]
  };
  let [x,y]=perch(bee),flip=1;
  if(flight){
   const {from,via,age}=flight,first=age<.19;
   let [a,b]=perch(first?from:via),[u,v]=perch(first?via:bee);
   let p=first?age/.19:Math.min(1,(age-.19)/.38);
   const arc=q=>[a+(u-a)*q,b+(v-b)*q-Math.sin(q*pi)*Math.min(54,(b+v)*.5-40)];
   for(let i=1;i<=7;i++)if(p>i*.055)D(...arc(p-i*.055),3-i*.28,gold);
   [x,y]=arc(p);flip=u<a?-1:1
  }
  at(x,y+2*Math.sin(clock*5),.18*Math.cos(clock*5),()=>{
   c.scale(flip,1);
   D(0,1,14,'#332226',10);
   D(-2,1,10,'#ffcc38',8);
   D(-3,1,2.6,'#432928',8);
   D(9,0,7,'#352733');D(11,-2,1.8,'#fff');
   at(-2,-6,.4*Math.cos(clock*36),()=>{
    D(-6,-3,7,'#ddffff',4,'#386674');D(3,-5,5,'#ebffff',6,'#386674')
   })
  })
 }
 function paint(t,fade=0){
  let [x,y]=pos(t),w=width()-3,u=-w/2,on=free(t)||fade,sel=t===chosen,h=hint.includes(t),hov=hover===t&&on;
  const lift=(sel?6:hov?2.5:on?1:0)+fade*32;
  at(x,y-lift,fade*.28,()=>{
   let scale=fade?1-fade:wait>0?1-.07*Math.sin(wait*10):1;
   c.scale(scale,scale);
   if(fade)c.globalAlpha=1-fade;
   // Layered 3D cast drop shadow scaled by stack height z
   const shOff=4+t.z*1.8;
   rr(c,u-shOff,-26+shOff,w+5,74,10,'#01172285');
   // Authentic jade-green Mahjong tile backing slab
   rr(c,u-4,-25,w+2,70,9,on?'#1d7057':'#14423b','#0b2b27',1.2);
   // Beveled antique ivory side-depth mid slab
   rr(c,u-2,-30,w+1,69,8,on?'#e2d2ae':'#959384','#584c37',1);
   // Crisp illuminated 3D ivory Mahjong top face
   let tint=sel?'#9bffda':h?gold:on?'#f5e8c8':'#b4bcb6';
   rr(c,u,-35,w,68,8,G(-35,33,on?'#fffff9':'#c9d0ca',tint),on?'#fffef2':'#8a9690',1.6);
   // Subtle specular top bevel gloss on free playable tiles
   if(on)rr(c,u+3,-33,w-6,12,5,'#ffffff88');
   rr(c,u+4,-31,w-8,60,6,null,on?'#d2b07378':'#6e787448',1.2);
   fruit(t.id);
   if(!fade&&on){
    if(flower(t))blossom(u+11,-24);
    if(hive===3&&!edge(t)){
     rr(c,u+2,-33,w-4,64,8,null,'#ff9d15',3);
     honey(u+12,-23,true)
    }
   }
   // Crisp cool slate-teal dimming over locked tiles so free tiles pop cleanly
   if(!on){
    rr(c,u,-35,w,68,8,'#0a283254');
    rr(c,u-2,-30,w+1,69,8,'#061c2426')
   }
   for(let n=0;n<t.z;n++)D((n-(t.z-1)/2)*7,27,2.5,'#ffbd30',2.5,'#8b5a0f');
   if(h||sel||focus===t||hov){
    const rim=focus===t?'#358bff':sel?'#09e89f':h?'#ffac00':'#68f0d8';
    rr(c,u+1,-34,w-2,67,8,null,rim,sel||h?4:3);
    if(h)D(0,-32,5+1.5*Math.sin(clock*7),'#ffae00')
   }
  })
 }
 function draw(){
  let sm=g.compact,b=sm?224:40;
  R(0,0,960,540,G(0,540,'#052a33','#166458','#083a3c'));
  for(let j=0;j<4;j++)at(j%2?954:6,j<2?0:540,0,()=>{
   c.scale(j%2?-1:1,j<2?1:-1);
   for(let n=0;n<9;n++)at(0,0,.18*n+.08,()=>{
    let r=75+Math.sin(n*32)*34;
    D(r,0,r,'#45b68132',22);L('#8ccd8233',1.5,0,0,r*2,0)
   })
  });
  rr(c,b-6,11,972-2*b,518,25,null,'#cfbc7552',1.5);
  T(stock.length/2+' PAIRS LEFT',b+14,36,sm?16:19,gold,'left');
  T(pairs.length+' MOVES',946-b,36,sm?16:19,'#c5f6df','right');
  T(hive===3?'FULL BLOOM':combo?'CHAIN  × '+combo:['TERRACE','WINGS','CITADEL'][g.mode],480,32,19,gold);
  rr(c,400,48,160,4,2,'#ffffff25');
  rr(c,400,48,160*(combo?life/6:1-stock.length/all.length),4,2,gold);
  if(hive===3){
   rr(c,b-6,11,972-2*b,518,25,null,gold,3);
   for(let n=0;n<46;n++){
    const x=b+8+((n*63)%(944-2*b)),y=424-((clock*52+n*127)%365);
    D(x,y,1.9+Math.sin(n+clock*4),gold)
   }
  }
  for(let t of stock)paint(t);
  for(let f of fly)paint(f.tile,f.age/.35);
  // Smooth golden spark arc linking matched pairs
  c.save();c.lineCap='round';
  for(const ar of arcs){
   const p=ar.age/ar.maxAge,alpha=clamp(1-p,0,1);
   c.globalAlpha=alpha*.42;
   c.strokeStyle=ar.col;c.lineWidth=11*alpha+2;
   c.beginPath();c.moveTo(ar.x1,ar.y1);c.quadraticCurveTo(ar.mx,ar.my,ar.x2,ar.y2);c.stroke();
   c.globalAlpha=alpha*.95;
   c.strokeStyle='#fffbe2';c.lineWidth=3.2*alpha+.8;
   c.beginPath();c.moveTo(ar.x1,ar.y1);c.quadraticCurveTo(ar.mx,ar.my,ar.x2,ar.y2);c.stroke();
   const head=clamp(p*1.45,0,1),inv=1-head;
   for(let s=0;s<4;s++){
    const q=clamp(head-s*.07,0,1),iq=1-q;
    const sx=iq*iq*ar.x1+2*iq*q*ar.mx+q*q*ar.x2;
    const sy=iq*iq*ar.y1+2*iq*q*ar.my+q*q*ar.y2;
    c.globalAlpha=alpha*(1-s*.22);
    D(sx,sy,6-s*1.1,s?ar.col:'#ffffff')
   }
  }
  c.restore();
  if(stock.length||flight)pollinate();
  let message=!stock.length?'All pairs cleared!':!pairs.length?'No pairs open · shuffle or undo':
   flash>0?note:chosen&&flower(chosen)?'Match its twin to collect nectar':
   hive===3?'Any top pair · gold edges earn extra':
   chosen?'Your bee lands on the second tile':'Start on a flower · 3 open all tops';
  rr(c,234,431,492,36,16,'#032c31f5',hive===3?gold:'#6aaf8b');
  for(let n=0;n<3;n++)honey(255+n*28,449,hive>n);
  L('#79ad9688',1,334,438,334,460);
  T(message,529,449,18,gold);
  ['Hint','Undo','Shuffle'].forEach((name,j)=>{
   let x=316+164*j;
   rr(c,x-76,475,152,46,14,'#03191f');
   rr(c,x-76,471,152,46,14,G(471,517,'#196057','#0a4543'),!pairs.length&&j===2?gold:'#7ec69d88',1.5);
   c.globalAlpha=j===1&&!history.length?.48:1;
   rr(c,x-61,480,29,28,7,'#06302f','#b4dcaa52');
   T('HUS'[j],x-46,495,17,gold);
   T(name,x+15,495,20);c.globalAlpha=1
  })
 }
 return {draw,key,pointer,update,cancel(){hover=null}}
}

// === playdriftway ===
function playdriftway(g){
 const {c,pi,tau,R,D,L,P,G,T,at,ax,ay,award}=spTools(g);
 const gold='#ffe664',mint='#52ffe3',pink='#ff487b',navy='#091229';
 const lots=[
  ['Switchback','#263857',[[338,286],[517,153],[790,290],[529,383],[177,169]],[[357,160],[652,262]]],
  ['Crossfire','#392c55',[[277,174],[646,366],[805,169],[333,367],[140,198],[600,159]],[[295,268],[680,266],[491,353]]],
  ['Hairpins','#143844',[[316,349],[231,155],[508,196],[769,374],[805,149],[521,376],[116,291]],[[200,272],[420,298],[621,195],[687,313]]]
 ];
 let tap=0,stage=0,target,cones,gate,x,y,a,v,bearing,yaw,clock,hurt,slip,slide,brake,spin,hint;
 let score=0,t=0,wait=0,chain=0,link=0,trail=[],smoke=[],pads=new Map(),ended=false;
 const ice='#57dfff',reach=158;
 let hook=null,flight=0,shots=0,locked=false,driftHud=0,bankFlash=0,driftPts=0,lastBank=0;
 const holding=()=>g.down('KeyX')||held(5);
 function nearby(){
  let post=null,best=reach;
  for(const p of cones){
   const d=Math.hypot(x-p[0],y-p[1]);
   if(d<best){post=p;best=d}
  }
  return post
 }
 function grab(p){
  const dx=x-p[0],dy=y-p[1];
  const sign=Math.sign(dx*Math.sin(bearing)-dy*Math.cos(bearing))||1;
  hook={p,sign,angle:Math.atan2(dy,dx),radius:Math.hypot(dx,dy),arc:0};
  flight=spin=0;g.fx('click');g.note?.(62,.09,'triangle',.18);g.burst(...p,ice,7)
 }
 // Test the entire launch corridor, so a gold guide also means clear of posts.
 function aim(){
  const [gx,gy]=target[gate],dx=gx-x,dy=gy-y,d=Math.hypot(dx,dy)||1;
  if(dx*Math.cos(bearing)+dy*Math.sin(bearing)<d*.961)return false;
  for(const [px,py] of cones){
   const u=clamp(((px-x)*dx+(py-y)*dy)/(d*d),0,1);
   if(Math.hypot(x+dx*u-px,y+dy*u-py)<36)return false
  }
  return d<516
 }
 function swing(dt){
  const h=hook,charged=h.arc>=pi/2;
  const step=Math.min(2.4,216/h.radius)*dt*(charged&&aim() ? .48 : 1);
  h.arc+=step;h.angle+=h.sign*step;
  h.radius+=(64-h.radius)*dt*3.8;
  x=h.p[0]+Math.cos(h.angle)*h.radius;y=h.p[1]+Math.sin(h.angle)*h.radius;
  bearing=h.angle+h.sign*pi/2;
  a=bearing+h.sign*.55;yaw=0;v=180;slip=.55;slide=true;
  if(!charged&&h.arc>=pi/2){
   g.medal(0);g.fx('jump');g.ring?.(...h.p,gold,74);g.note?.(74,.14,'triangle',.24);g.burst(...h.p,gold,9)
  }
 }
 function releaseHook(){
  if(hook.arc>=pi/2){
   if(aim())bearing=Math.atan2(target[gate][1]-y,target[gate][0]-x);
   v=365;flight=1.5;g.fx('jump');g.ring?.(x,y,ice,84);g.note?.(69,.15,'sawtooth',.2);g.burst(x,y,ice,14)
  }
  a=bearing;hook=null;spin=0
 }
 function load(){
  hook=null;shots=flight=0;locked=false;driftHud=bankFlash=driftPts=lastBank=0;
  [, ,target,cones]=lots[stage];
  gate=0;x=102;y=284;v=62;a=yaw=bearing=0;
  clock=34+stage*4;hint=0;hurt=slip=chain=link=spin=0;slide=brake=false;trail=[];smoke=[];
 }
 load();
 function touch(type,px,py,id){
  if(type==='up'||type==='cancel'){pads.delete(id);return}
  if(type==='down'||pads.has(id))pads.set(id,px<145?-1:px<284?1:px<410?2:px<550?3:px<744?5:4)
 }
 function key(k){
  if(k==='Space')tap=.14
 }
 const pointer=(type,x,y)=>touch(type,x,y,0);
 function cancel(){pads.clear();tap=0}
 const held=i=>{for(let p of pads.values())if(p===i)return true;return false};
 function bump(nx,ny){
  const dot=Math.cos(bearing)*nx+Math.sin(bearing)*ny;
  if(dot>=0)return;
  bearing=Math.atan2(Math.sin(bearing)-1.85*dot*ny,Math.cos(bearing)-1.85*dot*nx);
  hook=null;locked=holding();flight=0;
  a=bearing;yaw=0;v=Math.max(55,v*.52);slide=false;spin=link=chain=driftPts=0;
  if(hurt<=0){hurt=.3;g.fx('hit');g.shake(2);g.burst(x,y,gold,8)}
 }
 function update(dt){
  if(ended)return;
  t+=dt;
  if(bankFlash>0)bankFlash=Math.max(0,bankFlash-dt);
  if(wait>0){
   wait-=dt;
   if(wait<=0){
    if(stage===2){ended=true;g.over('Slide champion','All 18 rings cleared');return}
    stage++;load();
   }
   return
  }
  clock-=dt;hurt-=dt;hint-=dt;link=Math.max(0,link-dt);
  if(!link)chain=0;
  if(clock<=0){ended=true;clock=0;g.over('Time up',lots[stage][0]+' · '+gate+' of '+target.length+' rings');return}
  const steer=ax()||Number(held(1))-Number(held(-1)),gas=ay()||(held(2)?1:held(3)?-1:0);
  tap=Math.max(0,tap-dt);brake=tap>0||g.down('Space')||held(4);
  if(!holding())locked=false;
  if(holding()&&!hook&&!locked&&hurt<=0){
   const post=nearby();if(post)grab(post)
  }
  if(hook&&!holding())releaseHook();
  if(hook)swing(dt);
  else{
   flight=Math.max(0,flight-dt);
   const speed=flight&&!brake&&gas!==1?356:gas===1?96:gas===-1?279:201;
   v+=(speed-(brake?Math.min(53,v*.32):0)-v)*dt*3.8;
   yaw+=(steer*(brake?3.96:3.15)-yaw)*dt*14;
   a+=yaw*dt;
   bearing+=(a-bearing)*dt*(brake?3.22:7.8);
   slip=Math.abs(a-bearing);
   x+=Math.cos(bearing)*v*dt;y+=Math.sin(bearing)*v*dt;
   slide=(slip>.31||flight>0)&&v>87&&hurt<=0
  }
  if(x<44){x=44;bump(1,0)}if(x>916){x=916;bump(-1,0)}
  if(y<89){y=89;bump(0,1)}if(y>439){y=439;bump(0,-1)}
  for(const [cx,cy] of cones){
   let d=Math.hypot(x-cx,y-cy);
   if(d<35){let nx=(x-cx)/(d||1),ny=(y-cy)/(d||1);x=cx+nx*35;y=cy+ny*35;bump(nx,ny)}
  }
  for(let s of smoke){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=Math.exp(-2.3*dt);s.vy*=Math.exp(-2.3*dt);s.r+=s.grow*dt;s.life-=dt}
  if(smoke.length)smoke=smoke.filter(s=>s.life>0);
  driftHud=clamp(driftHud+(slide||bankFlash>0?dt*6:-dt*2.4),0,1);
  if(slide){
   const inc=hook?0:dt*Math.min(1,slip)*v*.42*(1+chain*.25);
   score+=inc;driftPts+=inc;
   spin+=yaw*dt;
   if(Math.abs(spin)>tau){
    spin=0;score+=175;bankFlash=.45;lastBank=175;
    g.ring?.(x,y,mint,92);g.note?.(79,.2,'triangle',.28);
    award(x,y-21,'360°  +175',mint)
   }
   if(!trail.length||t-trail.at(-1).t>.014){
    const px=x-16*Math.cos(a),py=y-16*Math.sin(a);
    trail.push({x:px,y:py,a,t,jet:flight>0,orbit:!!hook,heavy:slip>.52||brake});
    if(trail.length>950)trail.shift();
    // Billowing white tire smoke plumes from both rear tires
    for(const sgn of [-1,1]){
     if(smoke.length<95){
      const tx=px-sgn*9*Math.sin(a),ty=py+sgn*9*Math.cos(a);
      const backA=bearing+pi+rand(-.45,.45),spd=rand(18,52);
      smoke.push({x:tx+rand(-3,3),y:ty+rand(-3,3),vx:Math.cos(backA)*spd,vy:Math.sin(backA)*spd-8,r:rand(5,9),grow:rand(22,38),life:rand(.42,.72),maxLife:.72,col:flight?'#d6fbff':slip>.58?'#ffffff':'#edf3fa'})
     }
    }
   }
   const [gx,gy]=target[gate];
   if(!hook&&Math.hypot(x-gx,y-gy)<62-stage*5){
    gate++;link=4;chain=Math.min(5,chain+1);
    const bonus=chain*(flight?550:slip>.58?400:300);
    score+=bonus;bankFlash=.55;lastBank=bonus;driftPts=0;
    g.ring?.(gx,gy,flight?ice:gold,118);
    g.ring?.(gx,gy,'#ffffff',70);
    g.flash?.(flight?'#7ef6ff':'#ffe664',.24);
    g.hitstop?.(.03);
    g.note?.(64+chain*3,.18,'triangle',.3);
    g.note?.(76+chain*3,.24,'sine',.24);
    if(flight){
     g.medal(1);if(++shots===3)g.medal(2);
     clock+=2;award(x,y-25,'SLING  +'+bonus+'  +2s',ice);flight=0
    }else award(x,y-25,(slip>.58?'POWER ':'SLIDE ')+'+'+bonus,gold);
    if(gate===target.length){
     wait=1.65;score+=Math.ceil(clock)*200;g.fx('clear');
     g.flash?.('#52ffe3',.24);g.chord?.([60,64,67,72],.48,'triangle',.34)
    }
   }
   g.score(score)
  }else{
   spin=0;driftPts=Math.max(0,driftPts-dt*80);
   if(Math.hypot(x-target[gate][0],y-target[gate][1])<62-stage*5&&hint<=0&&(x-target[gate][0])*Math.cos(bearing)+(y-target[gate][1])*Math.sin(bearing)>14){
    hint=4;g.popup(x,y-28,'Turn + DRIFT',gold)
   }
  }
 }
 function draw(){
  const tint=lots[stage][1];
  R(0,0,960,540,navy);
  rr(c,18,64,924,400,17,G(64,460,navy,tint,navy),mint,3);
  for(let i=1;i<16;i++)R(i*60,68,1,388,'#ffffff12');
  for(let i=2;i<8;i++)R(22,i*60,916,1,'#ffffff12');
  for(let i=0;i<20;i++){
   for(let y of [69,451])P(i%2?pink:'#ffc4cd',27+i*45,y,61+i*45,y,56+i*45,y+5,22+i*45,y+5)
  }
  for(let x of [23,932])for(let i=0;i<12;i++)R(x,82+i*31,5,19,i%2?gold:'#fff');
  for(let x of [95,865])for(let i=0;i<6;i++){
   L('#e1fcff18',2,x-49,110+i*49,x+49,110+i*49)
  }
  c.setLineDash([9,11]);
  L('#cadfff32',2,44,263,916,263);
  for(let i=gate+1;i<target.length;i++)L(i===gate+1?'#e7fffba6':'#e7fffb44',3,...target[i-1],...target[i]);
  c.setLineDash([]);
  const near=hook?hook.p:nearby(),ready=hook&&hook.arc>=pi/2;
  const aligned=ready&&aim();
  c.save();c.beginPath();c.rect(28,76,904,373);c.clip();
  for(const post of cones){
   const [px,py]=post,lit=post===near;
   if(hook&&!lit)continue;
   if(!hook){
    c.setLineDash([8,12]);c.lineDashOffset=-t*20;
    D(px,py,reach,lit?'#54e9ff10':'#54e9ff04',reach,lit?ice:'#68e4ff44',lit?2:1);
    c.setLineDash([])
   }
   D(px,py,hook?hook.radius:64,null,hook?hook.radius:64,lit?'#57dfff88':'#57dfff26',2);
   for(let j=0;j<6;j++)at(px,py,j*tau/6+t*.42,()=>{
    const r=hook?hook.radius:64;
    L(lit?ice:'#72d9ff60',2,r-4,-6,r+1,0,r-4,6)
   })
  }
  c.restore();
  // Persistent curved twin black tire skid marks across the stunt lot
  c.save();c.lineCap='round';
  for(let i=1;i<trail.length;i++){
   let now=trail[i],old=trail[i-1];if(now.t-old.t>.032)continue;
   const ageFade=i<90?i/90:1;
   c.globalAlpha=ageFade*(now.heavy?.88:.68);
   const skCol=now.jet?'#76f5ff':now.orbit?'#3ab8f0':'#060912';
   for(let s of [-9,9]){
    L(skCol,now.heavy?5.2:4.2,old.x-s*Math.sin(old.a),old.y+s*Math.cos(old.a),now.x-s*Math.sin(now.a),now.y+s*Math.cos(now.a));
    if(now.heavy&&!now.jet&&!now.orbit)L('#252f44aa',1.5,old.x-s*Math.sin(old.a),old.y+s*Math.cos(old.a),now.x-s*Math.sin(now.a),now.y+s*Math.cos(now.a))
   }
  }
  c.restore();
  for(const post of cones)at(...post,t*.4,()=>{
   const live=post===near;
   if(live)D(0,0,34+Math.sin(t*8)*2,'#50d6ff35',34,ice,2);
   D(0,0,28,'#080914a8',28,pink,1);
   D(0,0,20,navy,20,pink,3);
   for(let i=0;i<8;i++){R(-3,-20,6,7,i%2?pink:'#fff');c.rotate(pi/4)}
   D(0,0,12,ice);D(0,0,8,navy);D(0,0,live?6:3,live?mint:ice)
  });
  for(let i=0;i<target.length;i++){
   const [px,py]=target[i],active=i===gate,done=i<gate,r=active?62-stage*5:done?14:26;
   const col=active?gold:done?mint:i===gate+1?'#fff':'#a6bde4';
   if(active){
    D(px,py,r+6+Math.sin(t*6)*3,null,r+6+Math.sin(t*6)*3,'#ffe66477',2);
    c.shadowBlur=14;c.shadowColor=gold
   }
   D(px,py,r,active?'#ffbf1927':'#101d32bf',r,col,active?4:2);c.shadowBlur=0;
   T(done?'✓':i+1,px,py+(active?-10:0),active?37:done?15:22,col);
   if(active)T(aligned||flight?'SLING':'DRIFT',px,py+20,16,col)
  }
  if(hook){
   const [px,py]=hook.p,col=aligned?gold:ice;
   L(navy,7,px,py,x,y);L(col,3,px,py,x,y);
   D(px,py,7,col);
   c.beginPath();c.arc(px,py,39,-pi/2,-pi/2+tau*Math.min(1,hook.arc/(pi/2)));
   c.strokeStyle=ready?gold:mint;c.lineWidth=6;c.stroke();
   const end=aligned?target[gate]:[x+Math.cos(bearing)*230,y+Math.sin(bearing)*230];
   c.save();c.beginPath();c.rect(30,76,900,373);c.clip();
   c.setLineDash([14,7]);c.lineDashOffset=-t*95;
   L(navy,7,x,y,...end);L(col,4,x,y,...end);c.restore()
  }
  // Billowing white tire smoke plumes
  c.save();
  for(let p of smoke){
   const ratio=clamp(p.life/p.maxLife,0,1);
   c.globalAlpha=ratio*.58;
   D(p.x,p.y,p.r,p.col);
   c.globalAlpha=ratio*.3;
   D(p.x+p.r*.28,p.y-p.r*.22,p.r*.68,'#ffffff')
  }
  c.restore();
  at(x,y,a,()=>{
   if(flight)for(let j of [-7,7]){
    const tail=48+Math.sin(t*48)*7;
    P(ice,-18,j-5,-tail,j,-18,j+5);P('#fff',-19,j-3,-tail+10,j,-19,j+3)
   }
   P('#dbfdff23',19,-8,89,-23,89,23,19,8);
   rr(c,-24,-13,50,30,7,'#050917aa');
   for(let i of [-1,1]){
    R(-20,i*12-3,12,6,'#020915');
    at(15,i*12,yaw*.09,()=>R(-6,-3,12,6,'#020915'))
   }
   rr(c,-23,-12,47,24,6,G(-12,12,'#deffff','#20ffeb','#1299ee'),'#fff',1);
   P(navy,-15,-9,10,-9,15,-6,15,6,10,9,-15,9,-18,6,-18,-6);
   P('#627db4',7,-8,10,-7,13,4,7,-2);
   R(-10,-7,14,14,mint);R(-20,-2,24,4,pink);R(15,-2,8,4,pink);
   R(-22,-14,4,28,navy);R(-22,-14,1,28,mint);
   for(let i of [-1,1]){
    R(21,i*7-3,4,6,'#fff');R(-24,i*7-3,3,6,brake?gold:pink)
   }
  });
  if(!hook&&gate<target.length){
   let dx=target[gate][0]-x,dy=target[gate][1]-y;
   if(Math.hypot(dx,dy)>90)at(x,y,Math.atan2(dy,dx),()=>P(gold,47,0,33,-8,36,0,33,8))
  }
  // Live digital drift-angle degree gauge (e.g. "42° DRIFT ×3")
  if(driftHud>.04){
   const deg=Math.min(89,Math.round(slip*180/pi)),mult=Math.max(1,Math.min(5,chain+1));
   const gCol=bankFlash>0?gold:flight?ice:deg>=40?pink:deg>=26?gold:mint;
   c.save();c.globalAlpha=driftHud*.94;
   rr(c,352,74,256,48,13,bankFlash>.2?'#3d3315ee':'#081428dd',gCol,bankFlash>0?3:2);
   // Mini semicircular drift angle meter on left side of pill
   const gx=384,gy=105,gr=18;
   c.lineCap='round';
   c.beginPath();c.arc(gx,gy,gr,pi,tau);c.strokeStyle='#ffffff28';c.lineWidth=4.5;c.stroke();
   c.beginPath();c.arc(gx,gy,gr,pi,pi+pi*clamp(deg/70,0,1));c.strokeStyle=gCol;c.lineWidth=4.5;c.stroke();
   T(deg+'°',gx,gy-3,12,'#ffffff');
   const tag=bankFlash>.22?'BANKED  +'+lastBank:deg+'° '+(flight?'SLING':deg>=38?'POWER':'DRIFT')+' ×'+mult;
   T(tag,504,92,19,gCol);
   T(bankFlash>.22?'COMBO LOCKED':'LIVE DRIFT  +'+Math.round(driftPts),504,111,12,'#d4e4ff');
   c.restore()
  }
  T('0'+(stage+1)+' / 03   '+lots[stage][0].toUpperCase(),30,32,21,mint,'left');
  T('RINGS   '+gate+' / '+target.length,378,32,21,gold);
  T(clock.toFixed(1)+'s',528,32,27,clock<8?pink:'#fff');
  T(chain?'LINK  ×'+Math.min(chain+1,5):'LINK',668,32,19,bankFlash>0?'#fff':chain?gold:'#869bbd');
  rr(c,735,24,185,14,7,'#293655',bankFlash>0?gold:null,bankFlash>0?2:1);
  if(link)rr(c,735,24,185*link/4,14,7,bankFlash>0?'#fff7b8':gold);
  for(let [px,w,k,label] of [[16,124,-1,''],[150,124,1,''],[293,112,2,'SLOW'],[415,125,3,'BOOST'],
    [560,178,5,aligned?'RELEASE':hook?ready?'LAUNCH':Math.floor(hook.arc*180/pi)+'° / 90°':flight?'SLING':holding()?'SEEKING':'HOOK  X'],[750,194,4,'DRIFT']]){
   const on=k===5?holding()||!!near:k===4?brake:held(k)||(Math.abs(k)===1?ax()===k:ay()===(k===2?1:-1));
   let col=k===5?aligned?gold:ice:k===4?gold:mint;
   rr(c,px,472,w,57,13,on?col:'#172642',col,2);
   if(Math.abs(k)===1){
    at(px+w/2,501,0,()=>L(on?navy:col,6,-9*k,-13,6*k,0,-9*k,13))
   }else if(k===3||k===4){
    T(label,px+w/2,492,21,on?navy:col);
    const stat=k===3?Math.round(v*.64)+' KM/H':slide?Math.round(slip*180/pi)+'°':'SPACE';
    T(stat,px+w/2,515,14,on?navy:'#c3d1ee')
   }else T(label,px+w/2,502,21,on?navy:col)
  }
  if(hook||flight){
   const caption=aligned?'RELEASE TO HIT RING':ready?'AIM FOR GOLD':hook?'HOLD TO CHARGE':'SLING   '+Math.round(v*.64)+' KM/H';
   rr(c,610,9,320,44,10,navy,aligned?gold:ice,2);
   T(caption,770,32,19,aligned?gold:ice)
  }
  if(wait>0){
   rr(c,260,198,440,132,23,navy,mint,2);
   T('LOT CLEAR',480,241,31,mint);T('Time bonus  +'+Math.ceil(clock)*200,480,285,22,gold)
  }
 }
 return {update,draw,touch,pointer,cancel,key}
}

// === playlab ===
function playlab(g){
 const {c,R,D,L,P,G,T,at,ax,ay,action}=spTools(g),{sin,cos,hypot,floor,abs,min,max}=Math;
 const maze=['#############','#...........#','#.###.###.#.#','#...#...#.#.#','###.#.#...#.#','#...#.#####.#','#.#.......#.#','#.###.#.#...#','#...#.#.###.#','#.#...#...#.#','#.#######.#.#','#...........#','#############'];
 const hard=g.mode===1,wall=(x,y)=>maze[floor(y)][floor(x)]==='#',colors=['#52e9ff','#ffcd50','#79fb9c','#da95ff','#ff4865'];
 let x=1.5,y=1.5,a=0,clock=0,bob=0,life=3,energy=100,lamp=true,score=0,safe=0,done=false,notice='',wait=0;
 const items=[],bots=[],count=[0,0],open=()=>count[0]+count[1]===4;
 function add(k,i,j){items.push({k,x:i+.5,y:j+.5})}
 add(0,4,1);add(1,11,gameRoll()<.5?1:4);add(0,gameRoll()<.5?1:4,11);add(1,gameRoll()<.5?5:7,6);add(3,11,11);
 add(2,1,5);add(2,9,3);add(2,9,9);
 function bot(i,j){bots.push({k:4,x:i+.5,y:j+.5,i,j,heat:0,sleep:0})}
 bot(7,9);if(hard)bot(1,8);
 const pressed=new Map();
 const amber='#ff9948',radius=2.65;
 let beacon=null,stock=2,shock=null,route=new Map(),routeStart=-1;
 let lampPower=1,lowBeepCd=0,sonarCd=0,sonarRings=[],switchGlow=0;
 const motes=Array.from({length:24},(_,i)=>[(i*137)%440-220,(i*89)%240-120,1.2+(i%3)*.7,i*1.7]);
 const cell=(u,v)=>floor(u)+13*floor(v);
 function aim(){
  const dx=cos(a),dy=sin(a),d=max(0,min(4,ray(dx||1e-9,dy||1e-9)-.17));
  return {x:x+dx*d,y:y+dy*d,k:5}
 }
 function nearby(b){return b.sleep<=0&&hypot(b.x-beacon.x,b.y-beacon.y)<=radius}
 function pulse(){
  const hits=bots.filter(nearby);
  for(const b of hits){b.sleep=hard?6:8;b.heat=0;b.duration=b.sleep}
  if(hits.length){
   g.medal(0);score+=hits.length*125;g.score(score);
   g.hitstop?.(.04);g.flash?.('#ffaa44',.3);g.ring?.(480,270,amber,235);
   g.note?.(52,.22,'sawtooth',.22);g.note?.(74,.18,'triangle',.24);
   g.popup(480,220,hits.length===2?'Double shutdown!':'Drone offline',amber);
   g.burst(480,270,amber,16)
  }
  shock={...beacon,t:.65};beacon=null;route.clear();routeStart=-1;
  g.shake(3);g.fx('hit');say(hits.length?'Pulse hit • clear to pass':'Pulse missed • no drones in range')
 }
 function key(k){
  if(done)return;
  if((action(k)||k==='KeyF')&&energy>0){lamp=!lamp;g.note?.(lamp?70:50,.06,'square',.1)}
  if(k!=='KeyX')return;
  if(beacon){pulse();return}
  if(!stock){say(count[0]<2?'Find a switch to refill':'No beacons left');return}
  stock--;beacon={...aim(),left:12,taken:0};
  guide();g.fx('score');g.note?.(67,.14,'triangle',.2);say('Follow the trail • pulse in range',2)
 }
 // Draw a fresh shortest route each time the player crosses a tile.
 function guide(){
  const start=cell(x,y);
  if(!beacon||routeStart===start)return;
  route.clear();routeStart=start;
  const goals=items.filter(o=>!o.gone&&o.k!==2&&(o.k!==3||open())).map(o=>cell(o.x,o.y));
  const q=[start],prev={[start]:start};
  for(let i=0;i<q.length;i++){
   let u=q[i];
   if(goals.includes(u)){
    while(u!==start){route.set(prev[u],u-prev[u]);u=prev[u]}
    break
   }
   for(const v of [u+1,u-1,u+13,u-13]){
    if(prev[v]===undefined&&!wall(v%13,floor(v/13))){prev[v]=u;q.push(v)}
   }
  }
 }
 function touch(type,u,v,id){
  if(type==='up'){pressed.delete(id);return}
  if(type==='down'){
   if(v>408&&u>275&&u<685){key(u<488?'Space':'KeyX');return}
   let steer=v<=408;
   pressed.set(id,{u,v,steer,turn:!steer&&u<312?(u<145?-1:1):0,walk:!steer&&u>648?(u<814?-1:1):0})
  }
  const p=pressed.get(id);
  if(p?.steer){a+=(u-p.u)*.006;p.u=u;p.walk=clamp((p.v-v)/68,-1,1)}
 }
 function pointer(type,u,v){touch(type,u,v,-1)}
 function cancel(){pressed.clear()}
 // Trace a grid ray. Its length is also the projected depth for camera rays.
 let edge=0,side=0,tile=0;
 function ray(dx,dy){
  let i=floor(x),j=floor(y),h=dx<0?-1:1,v=dy<0?-1:1,du=1/abs(dx),dv=1/abs(dy);
  let u=(dx<0?x-i:i+1-x)*du,w=(dy<0?y-j:j+1-y)*dv,z;
  do{
   if(u<w){z=u;u+=du;i+=h;side=0}else{z=w;w+=dv;j+=v;side=1}
  }while(maze[j][i]!== '#');
  edge=side?x+z*dx:y+z*dy;tile=(i+2*j)%3;
  return z
 }
 // Each sentry picks a shortest route when it arrives at a junction.
 function chase(b){
  const dest=beacon?cell(beacon.x,beacon.y):cell(x,y),start=b.i+b.j*13,q=[dest],seen={};seen[dest]=dest;
  for(let i=0;i<q.length;i++){
   const p=q[i];if(p===start){const n=seen[p];b.i=n%13;b.j=floor(n/13);break}
   for(const n of [p+1,p-1,p+13,p-13])if(seen[n]===undefined&&maze[floor(n/13)][n%13]==='.'){seen[n]=p;q.push(n)}
  }
 }
 const say=(s,t=1.6)=>{notice=s;wait=t};
 function update(dt){
  if(done)return;
  clock+=dt;wait-=dt;safe-=dt;
  if(switchGlow>0)switchGlow=max(0,switchGlow-dt);
  if(shock&&(shock.t-=dt)<=0)shock=null;
  if(beacon&&(beacon.left-=dt)<=0)pulse();
  let turn=ax(),walk=-ay();
  for(const p of pressed.values()){turn+=p.turn;walk+=p.walk}
  a+=clamp(turn,-1,1)*dt*2.38;
  const ca=cos(a),sa=sin(a),s=clamp(walk,-1,1)*dt*2.65;
  const free=(u,v)=>!wall(u-.19,v-.19)&&!wall(u-.19,v+.19)&&!wall(u+.19,v-.19)&&!wall(u+.19,v+.19);
  if(free(x+s*ca,y))x+=s*ca;
  if(free(x,y+s*sa))y+=s*sa;
  bob+=s*5;
  if(lamp){
   energy=max(0,energy-dt*(hard?5:3.4));
   if(!energy){lamp=false;say('Lamp empty • find a green cell');g.note?.(42,.18,'sawtooth',.16)}
  }
  // Eerie atmospheric flashlight flicker & low-battery sputter cue
  if(!lamp){
   lampPower=0
  }else if(energy<=26){
   const sputter=sin(clock*37)*sin(clock*13.7)+sin(clock*61)*.4;
   const lowRatio=clamp(energy/26,0,1);
   lampPower=sputter>.72?.16+.25*lowRatio:.78+.22*sin(clock*19);
   if((lowBeepCd-=dt)<=0){lowBeepCd=1.15+lowRatio*.7;g.note?.(50,.06,'square',.07)}
  }else{
   lampPower=.95+.05*sin(clock*15.3)*sin(clock*4.7)
  }
  // Pulsing sonar proximity ping rings when drones approach
  for(const sr of sonarRings)sr.age+=dt;
  if(sonarRings.length)sonarRings=sonarRings.filter(sr=>sr.age<sr.maxAge);
  let nearBot=null,nearDist=99;
  for(const b of bots)if(b.sleep<=0){
   const d=hypot(x-b.x,y-b.y);
   if(d<nearDist){nearDist=d;nearBot=b}
  }
  if(nearBot&&nearDist<4.6){
   sonarCd-=dt;
   if(sonarCd<=0){
    const urgency=clamp(1-nearDist/4.6,0,1);
    sonarCd=clamp(.24+nearDist*.18,.24,1.05);
    sonarRings.push({age:0,maxAge:.85,urgency,bx:nearBot.x,by:nearBot.y});
    g.note?.(nearDist<2.1?84:76,.1,'sine',.08+urgency*.15)
   }
  }else sonarCd=min(sonarCd,.25);
  for(const o of items)if(!o.gone&&hypot(x-o.x,y-o.y)<.62){
   if(o.k===3){
    if(!open()){say('Exit locked • check your radar',.4);continue}
    if(hard&&life===3)g.medal(2);
    done=true;g.score(score+life*200+Math.round(energy*3)+max(0,1200-floor(clock*12)));
    g.chord?.([60,64,67,72],.48,'triangle',.32);
    g.over('Lab escaped!',Math.ceil(clock)+'s  ·  '+life+' shields left');return
   }
   if(o.k===2){
    if(energy>90)continue;
    energy=min(100,energy+52);lamp=true;say('Cell installed • '+Math.ceil(energy)+'%');
    g.flash?.('#79fb9c',.2);g.ring?.(480,270,'#79fb9c',155);g.note?.(72,.18,'sine',.24)
   }else{
    count[o.k]++;routeStart=-1;
    if(!o.k){
     stock++;switchGlow=.65;
     say('Switch online • +1 beacon');
     // Dramatic green-cyan security switch unlock flash
     g.hitstop?.(.04);
     g.flash?.('#38ffda',.34);
     g.ring?.(480,270,'#52e9ff',230);
     g.ring?.(480,270,'#79fb9c',145);
     g.note?.(64,.16,'triangle',.28);g.note?.(76,.24,'sine',.26)
    }else{
     g.flash?.('#ffcd50',.22);g.ring?.(480,270,'#ffcd50',170);g.note?.(79,.2,'triangle',.26)
    }
    if(beacon&&++beacon.taken===2)g.medal(1)
   }
   o.gone=true;score+=o.k===2?50:250;g.score(score);
   g.burst(480,270,colors[o.k],16);g.popup(480,220,['Switch online','Key collected','Recharged'][o.k],colors[o.k]);
   if(open()){
    say('Exit open • follow the violet diamond',3);
    g.ring?.(480,270,'#da95ff',280);g.chord?.([60,67,72,79],.46,'triangle',.32)
   }
  }
  guide();
  for(const b of bots){
   if((b.sleep-=dt)>0)continue;
   let dx=b.x-x,dy=b.y-y,d=hypot(dx,dy);
   if(lamp&&d<5.6&&dx*ca+dy*sa>d*.947&&ray(dx||1e-9,dy||1e-9)>1){
    if((b.heat+=dt)>.55){
     b.duration=b.sleep=hard?4:7;b.heat=0;say('Drone offline • pass through');
     g.ring?.(480,270,'#6bc1ff',130);g.note?.(69,.16,'triangle',.24)
    }
    continue
   }
   b.heat=0;
   if(d<.49&&safe<=0){
    b.duration=b.sleep=5;safe=3;life--;g.shake(4);g.flash?.('#ff3a5c',.3);g.note?.(38,.22,'sawtooth',.24);say('Shield lost • move away');
    if(!life){done=true;g.over('Lab sealed',count[0]+' switches  ·  '+count[1]+' keys');return}
   }
   const step=dt*((hard?1.15:.87)+.07*(count[0]+count[1]));
   if(hypot(b.i+.5-b.x,b.j+.5-b.y)<step)chase(b);
   dx=b.i+.5-b.x;dy=b.j+.5-b.y;
   const f=min(1,step/(hypot(dx,dy)||1));b.x+=dx*f;b.y+=dy*f
  }
 }
 const w=448,h=252,f=240,layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h}),surface=layer.getContext('2d'),im=surface.createImageData(w,h),buf=new Uint32Array(im.data.buffer),depth=new Float32Array(w);
 // Brushed panels with recessed vents, luminous strips and warning stripes.
 const panels=[0,1,2].map(k=>{
  const p=new Uint32Array(16384);
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   let m=min(i,127-i),v=min(j,127-j),col=0x53748a;
   if(m<6||v<15)col=m===5||v===13?0x85aaba:0x1a3248;
   else if(m<9||v<18)col=0x283f56;
   else if(v===18||m===9)col=0x9bbac4;
   else if(v===27||v===28)col=0x2d4656;
   else if(k===1&&j>38&&j<88&&m>21)col=j%7<2?0x7793a7:0x132537;
   else if(k===2&&m>17&&j>34&&j<87)col=m<20||j<37||j>83?0x85b7c8:j<59?0x123754:0x18506a;
   if(v>6&&v<10&&m>11)col=k===1?0x1ff9955:0x172fcff;
   if(j>96&&j<101&&k===1)col=(i+j)%16<8?0xefa548:0x1f3647;
   if(m>12&&m<16&&v>20&&v<24)col=0x182637;
   p[i+j*128]=col
  }return p
 });
 function scene(){
  const C=cos(a),S=sin(a),my=h/2+sin(bob)*2,lp=lampPower;
  for(let i=0;i<w;i++){
   const u=(i-w/2)/f,dx=C-u*S,dy=S+u*C,z=depth[i]=ray(dx||1e-9,dy||1e-9),r=f*.5/z,tx=floor(edge*128)&127,p=panels[tile],dim=side?.8:1;
   for(let j=0;j<h;j++){
    const t=j-my,v=abs(t);
    let d=z,col;
    if(v<r)col=p[tx+min(127,floor(64+t*64/r))*128];
    else{
     d=f*.5/v;
     const sx=(x+dx*d)*64&63,sy=(y+dy*d)*64&63,m=min(sx,63-sx,sy,63-sy);
     col=m===0?0x102034:m===1?0x496077:t>0?m===5?0x415971:0x2b4059:m===7?0x163aeca:0x192e46;
     if(t>0&&beacon){
      const turn=route.get(cell(x+dx*d,y+dy*d));
      if(turn){
       const front=(abs(turn)===1?sx-32:sy-32)*Math.sign(turn),cross=abs(turn)===1?sy-32:sx-32;
       const stripe=abs(front+abs(cross)-6)<3||abs(front+abs(cross)+8)<3;
       if(abs(cross)<14&&stripe)col=0x1ffac52
      }
     }
    }
    const cone=u*u+t*t/(f*f),light=lp>0?max(0,1-cone*3.35)*lp:0;
    let l=(.34+light*light*1.32+(lp>0?max(0,min(.83,(.14-cone)*21))*lp:0))/(1+.13*d*d)*(v<r?dim:1);
    if(col>0xffffff)l=1.15/(1+d*d*.024);
    buf[i+j*w]=0xff000000|(min(255,21+(col&255)*l)<<16)|(min(255,10+((col>>8)&255)*l)<<8)|min(255,5+((col>>16)&255)*l)
   }
  }
  surface.putImageData(im,0,0);c.drawImage(layer,0,0,960,540);
  const list=[];
  for(const o of [...items,...bots,...(beacon?[beacon]:[])]){
   if(o.gone)continue;
   const dx=o.x-x,dy=o.y-y,z=C*dx+S*dy;
   if(z<.22)continue;
   const X=w/2+f*(dy*C-dx*S)/z,s=f/z;
   if(X+s*.4<0||X-s*.4>w)continue;
   list.push({o,z,X,s})
  }
  for(const {o,z,X,s} of list.sort((a,b)=>b.z-a.z)){
   let i=max(0,floor(X-s*.4)),right=min(w,X+s*.4);
   while(i<right&&depth[i]<z)i++;
   if(i>=right)continue;
   let end=i;while(end<right&&depth[end]>=z)end++;
   c.save();c.scale(960/w,960/w);c.beginPath();c.rect(i,0,end-i,h);c.clip();
   c.translate(X,my);c.scale(s/100,s/100);
   const k=o.k,col=k===5?amber:o.sleep>0?'#6bc1ff':k===4&&beacon&&nearby(o)?amber:colors[k];
   D(0,46,23,'#0006',4);
   if(k===0||k===3){
    rr(c,-15,-10,30,56,4,G(-10,46,'#447288','#122437'),col,1);
    for(let j=12;j<39;j+=5)R(-9,j,18,2,'#091724')
   }else c.translate(0,o.sleep>0?25:sin(clock*3+o.x)*3);
   const halo=c.createRadialGradient(0,0,1,0,0,39);halo.addColorStop(0,col+'bb');halo.addColorStop(1,col+'00');D(0,0,39,halo);
   if(k===5){
    const wave=(clock*1.6)%1;
    D(0,38,13+wave*24,null,4+wave*7,'#ffad6899',2);
    L('#fff4b7',1,0,0,0,37);
    at(0,0,clock,()=>{
     P('#ad4823',0,-14,12,0,0,14,-12,0);
     P(amber,0,-14,12,0,-12,0);
     D(0,0,5,'#fff5c4',5,amber,2)
    });
    for(let r of [16,22])D(0,0,r,null,r*.53,amber,1)
   }else if(k===4){
    for(let a of [-1,1]){D(a*20,0,7,'#233d5b',12,col);R(a*20-7,-3,14,4,col)}
    D(0,0,20,G(-20,18,'#effdff','#5e7394','#10233d'),18,'#172133',2);
    D(0,1,15,'#07152c',11);D(0,1,8,col);D(0,1,4,'#fff');
    if(o.sleep>0){R(-11,-27,22,4,'#041428');R(-11,-27,22*o.sleep/o.duration,4,col)}
    if(o.heat)R(-20,-26,40*o.heat/.55,3,'#fff')
   }else if(k===1){
    at(0,0,-.64,()=>{R(-14,-3,25,6,col);R(8,0,4,9,col);R(1,0,4,7,col);D(-14,0,8,'#654227',8,col,5);R(-8,-3,20,1,'#fff9ca')})
   }else if(k===2){
    R(-4,-17,8,4,col);rr(c,-10,-13,20,27,3,'#113a3e',col,2);for(let n=-9;n<12;n+=7)R(-7,n,14,5,col)
   }else{
    rr(c,-20,-24,40,32,4,'#09253a',col,2);
    if(!k){D(0,-8,10,null,10,col,3);R(-4,-22,8,12,'#09253a');R(-1.5,-22,3,13,col)}
    else T(open()?'EXIT':'LOCK',0,-8,12,col)
   }c.restore()
  }
 }
 function draw(){
  scene();
  // Eerie atmospheric flickering volumetric flashlight beam & vignette
  const beamY=270+sin(bob)*7,lp=lampPower;
  if(lp>.05){
   const cone=c.createRadialGradient(480,beamY,16,480,beamY,305);
   cone.addColorStop(0,'rgba(210,252,255,'+(0.13*lp)+')');
   cone.addColorStop(.52,'rgba(120,225,245,'+(0.05*lp)+')');
   cone.addColorStop(1,'rgba(0,0,0,0)');
   R(0,0,960,540,cone);
   // Floating illuminated dust motes drifting through the flashlight cone
   c.save();c.globalAlpha=.36*lp;
   for(const [mx,my,mr,ph] of motes){
    const px=480+mx+sin(clock*.9+ph)*22,py=beamY+my+cos(clock*.7+ph)*16;
    if(hypot(px-480,py-beamY)<225)D(px,py,mr,'#e2fbff')
   }
   c.restore()
  }
  const innerR=lp>.05?118+62*lp:58,outerR=lp>.05?535+35*lp:395;
  const fog=c.createRadialGradient(480,beamY,innerR,480,beamY,outerR);
  fog.addColorStop(0,'#01081900');
  fog.addColorStop(.68,'rgba(3,9,22,'+(lp>.05?.48-.12*lp:.72)+')');
  fog.addColorStop(1,lp>.05?'#030716e8':'#01040ef5');
  R(0,0,960,540,fog);
  // Subtle low-battery static scanlines when battery sputters
  if(lamp&&energy<=26&&lp<.55){
   c.save();c.globalAlpha=.14;
   for(let sy=0;sy<540;sy+=14)R(0,sy+(clock*140)%14,960,2,'#8ef3ff');
   c.restore()
  }
  // Dramatic green-cyan security switch unlock atmospheric border pulse
  if(switchGlow>0){
   c.save();c.globalAlpha=(switchGlow/.65)*.34;
   rr(c,6,6,948,528,12,null,'#4dffdf',12);
   c.restore()
  }
  // Pulsing sonar proximity ping rings in 3D viewport when drones approach
  c.save();
  for(const sr of sonarRings){
   const p=sr.age/sr.maxAge,aRing=(1-p)*(.38+sr.urgency*.42);
   const rrRad=42+p*320;
   c.globalAlpha=aRing;
   D(480,270,rrRad,null,rrRad,sr.urgency>.55?'#ff4865':'#ff9948',2.8*(1-p*.5))
  }
  c.restore();
  rr(c,16,16,198,198,17,'#041428ee','#4998ae',2);
  for(let j=0;j<13;j++)for(let i=0;i<13;i++)if(wall(i,j))R(24+i*14,24+j*14,14,14,'#345069');
  const X=24+x*14,Y=24+y*14;
  // Minimap sonar proximity ping rings
  c.save();c.beginPath();c.roundRect(18,18,194,194,15);c.clip();
  for(const sr of sonarRings){
   const p=sr.age/sr.maxAge;
   c.globalAlpha=(1-p)*.85;
   D(X,Y,6+p*72,null,6+p*72,sr.urgency>.55?'#ff4865':'#ffad5c',1.8);
   D(24+sr.bx*14,24+sr.by*14,4+p*22,null,4+p*22,'#ff4865',1.6)
  }
  c.restore();
  if(beacon){
   for(const [pos,d] of route){
    const u=31+pos%13*14,v=31+floor(pos/13)*14;
    L('#ffbb74',2,u,v,u+(abs(d)===1?14*d:0),v+(abs(d)>1?14*d/13:0))
   }
   const u=24+beacon.x*14,v=24+beacon.y*14;
   D(u,v,radius*14,'#ff8c2924',radius*14,amber,2);
   D(u,v,14*radius*(clock%1),null,14*radius*(clock%1),'#ffce8f99',1);
   D(u,v,5,amber,5,'white',1.5)
  }else if(stock){
   const target=aim(),u=24+14*target.x,v=24+14*target.y;
   L('#ffad6988',2,X,Y,u,v);D(u,v,7,null,7,amber,1.5)
  }
  if(shock){
   const r=(1-shock.t/.65)*radius*14;
   D(24+14*shock.x,24+14*shock.y,r,'#ffca5555',r,'#fff3bd',3)
  }
  for(const o of [...items,...bots])if(!o.gone){
   const u=24+o.x*14,v=24+o.y*14,k=o.k,col=colors[k];
   if(k===4){
    if(o.sleep>0)D(u,v,4,'#7898ba');
    else {D(u,v,10+4*sin(clock*5),'#ff3a6040');D(u,v,5,col);if(beacon&&nearby(o))D(u,v,7,null,7,amber,2)}
   }else if(k===3)at(u,v,.785,()=>R(-5,-5,10,10,col));
   else if(k===1)D(u,v,5,col);
   else if(k===0)R(u-5,v-5,10,10,col);
   else{R(u-2,v-5,4,10,col);R(u-5,v-2,10,4,col)}
  }
  at(X,Y,a,()=>{P('#ffffff40',0,0,26,-18,26,18);P('#fff',11,0,-7,-6,-4,0,-7,6)});
  rr(c,718,16,226,134,17,'#041428ee',switchGlow>0?'#52e9ff':'#498799',switchGlow>0?2.5:1.5);
  for(let k=0;k<2;k++){
   if(k)D(744,71,6,colors[1]);else R(738,33,12,12,colors[0]);
   T(k?'KEYS':'SWITCHES',761,40+31*k,18,colors[k],'left');T(count[k]+' / 2',922,40+31*k,19,'white','right')
  }
  T('SHIELDS',737,103,16,'#b3cae4','left');for(let n=0;n<3;n++)rr(c,834+n*31,97,25,11,3,n<life?'#7df9d0':'#385067');
  T('EXIT',761,130,15,colors[3],'left');at(744,130,.785,()=>R(-5,-5,10,10,colors[3]));T(open()?'OPEN':'LOCKED',922,130,15,colors[3],'right');
  let near=min(...bots.filter(b=>b.sleep<=0).map(b=>hypot(x-b.x,y-b.y)));
  if(wait>0||near<3.8||clock<7||open()||beacon){
   const msg=wait>0?notice:near<3.8&&!energy?'Drone close • keep moving':near<3.8?'Drone close • aim your lamp':open()?'Head for the violet exit':beacon?'Follow the orange arrows':clock<3?'Walk up to switches and keys':'X • lure drones and light a route';
   rr(c,260,20,440,41,15,'#041428ec',near<3.8?'#ff5a7699':null,near<3.8?2:1);T(msg,480,41,20,near<3.8?'#ff93a0':'#e8fdff')
  }
  D(480,270,3,'#fff');D(480,270,11,null,11,'#fff9',1.5);
  for(let i=0;i<4;i++){
   let u=[86,206,754,874][i];
   rr(c,u-52,429,104,92,21,'#091729c9','#a0d3e989',2);
   at(u,475,[0,Math.PI,-Math.PI/2,Math.PI/2][i],()=>L('#d4f7ff',7,8,-16,-8,0,8,16))
  }
  const lowBat=energy<=26,lowBlink=lowBat&&sin(clock*14)>0;
  rr(c,283,429,193,92,21,lowBlink?'#2a1219eb':'#051328eb',lowBat?(lowBlink?'#ff6552':'#ffb460'):'#68bddc99',lowBat?2.5:2);
  const col=energy>26?'#92f7e2':lowBlink?'#ff6b57':'#ffb460';
  T(lowBat&&lamp?'LOW BAT!':'LAMP '+(lamp?'ON':'OFF'),299,460,18,lowBat?col:'white','left');T(Math.ceil(energy)+'%',460,460,18,col,'right');
  for(let i=0;i<20;i++)R(299+i*8.1,485,6,12,energy>i*5?col:'#365169');
  const caught=beacon?bots.filter(nearby).length:0;
  rr(c,493,429,184,92,21,caught?'#953c10f5':'#190e14ed',stock||beacon?amber:'#7b6b6b',2);
  T(beacon?'X  PULSE  '+Math.ceil(beacon.left)+'s':'X  LURE  × '+stock,585,458,21,stock||beacon?'#ffca87':'#c4afb1');
  T(beacon?caught+' IN RANGE':stock?'SHOW ROUTE':'EMPTY',585,490,16,'#fff');
  if(beacon)R(512,505,146*beacon.left/12,3,amber);
  if(shock)D(480,270,(1-shock.t/.65)*600,null,(1-shock.t/.65)*600,'#ffdb9299',4);
  if(safe>2.4)R(0,0,960,540,'#f34e6924')
 }
 return {update,draw,key,pointer,touch,cancel}
}

// === playforge ===
function playforge(g){
 const {c,R,D,L,P,G,T,at,action}=spTools(g),gold='#ffcf70',cream='#fff3d3',aqua='#6ef9ec';
 const clients=['Pip the Scout','Captain Vale','Sister Nia','Orin the Warden','Dune Rider','Ember Guard','The Alchemist','Ivory Knight','Sea Marshal','Frost Hunter','Jade Prince','Queen Sol'];
 const names=['Briar Knife','Falcon Saber','Dawn Spear','Oak Cleaver','Sunfang','Ember Brand','Moon Shard','Ivory Lance','Tidal Edge','Winter Thorn','Jade Talon','Crownblade'];
 const shapes=[0,1,2,3,4,5,2,0,3,5,1,4],jewels=[aqua,'#ff637d','#b297ff','#6ef090','#ff9033','#72c3ff'];
 let day=0,life=3,coins=0,total=0,clock=0,phase=0,step=0,quality=0,hits=0,x=0,dir=1,target=.67,pressed='',delay=0,flash=0,last=0,pay=0;
 const levels=[0,0,0],cost=i=>3+3*levels[i],need=()=>55+day*2,count=()=>phase===1?3+Math.floor(day/4):phase===3?2:1;
 const radius=()=>.126-.004*day+.022*levels[[0,1,0,2][phase]];
 // A walk defines the undirected channels in each stencil. Any complete trail works.
 const stencils=['42684','475987','3257421','26521459','854751235','5478512368',
  '15321457869','786985123541','9875863241253','69541532584789','32698478651258','263248521459874'];
 const sigils=['Leaf','Wing','Beacon','Acorn','Flare','Coal','Orbit','Tower','Gale','Crystal','Fang','Diadem'];
 const coord=n=>[119+166*((n-1)%3),162+141*Math.floor((n-1)/3)];
 const edge=(u,v)=>Math.min(u,v)*10+Math.max(u,v);
 let choice=0,path=[],lines=[],undoCount=0,etched=false,error=0,drag=false;
 let embers=[],sparks=[],steam=[],emberCd=0,steamCd=0;
 const tip=()=>path[path.length-1];
 function emitAnvilSparks(px,py,cnt,hot=true,colOverride=null){
  for(let i=0;i<cnt&&sparks.length<180;i++){
   const ang=-Math.PI*rand(.06,.94),spd=rand(hot?150:80,hot?450:220);
   const col=colOverride||(i%3===0?'#ffffff':i%2?gold:'#ff7b29');
   sparks.push({x:px+rand(-10,10),y:py+rand(-6,6),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-rand(20,90),col,life:rand(.26,.64),maxLife:.64,w:rand(1.6,3.1),bounced:false})
  }
 }
 function emitSteam(cx,cy,cnt,spreadX=190){
  for(let i=0;i<cnt&&steam.length<120;i++){
   steam.push({x:cx+rand(-spreadX,spreadX),y:cy+rand(-10,14),vx:rand(-36,36),vy:rand(-115,-48),r:rand(10,20),grow:rand(22,42),life:rand(.55,1.08),maxLife:1.08})
  }
 }
 function stencil(){
  const points=Array.from(stencils[day],Number);
  choice=0;path=points.slice(0,1);
  lines=points.slice(1).map((to,i)=>({u:points[i],v:to,id:edge(points[i],to),lit:false}));
  undoCount=0;etched=false;error=0;drag=false
 }
 const available=n=>lines.some(e=>!e.lit&&e.id===edge(tip(),n));
 function deliver(mark){
  etched=mark;phase=4;drag=false;
  quality=Math.min(100,Math.round(quality/hits)+(mark?8:0));
  pay=quality>=need()?2+Math.floor((quality-50)/15)+(mark&&!undoCount?1:0):0;
  if(mark){
   g.medal(0);
   if(quality===100&&!undoCount)g.medal(1);
   if(day===11&&pay)g.medal(2)
  }
  if(pay){
   coins+=pay;total+=pay*100;g.score(total);
   g.ring?.(480,238,gold,145);g.flash?.('#fff4c4',.24);
   g.chord?.(quality>=95?[64,68,71,76]:[60,64,67,72],.48,'triangle',.34);
   emitAnvilSparks(480,235,28,true,quality>=95?gold:aqua);
   g.burst(480,202,gold,42);g.fx('clear')
  }else{
   life--;g.fx('hit');g.note?.(40,.24,'sawtooth',.22)
  }
  delay=.48
 }
 function undo(){
  if(path.length<2)return;
  const n=path.pop();
  lines.find(e=>e.id===edge(tip(),n)).lit=false;
  choice=0;undoCount++;error=0;g.fx('click')
 }
 function trace(n){
  if(n===tip())return;
  const link=lines.find(e=>!e.lit&&e.id===edge(tip(),n));
  if(!link){error=.85;g.fx('hit');return}
  choice=0;link.lit=true;path.push(n);error=0;
  const [nx,ny]=coord(n);
  g.ring?.(nx,ny,aqua,46);g.note?.(64+path.length*2,.12,'sine',.2);
  g.burst(nx,ny,aqua,9);g.fx('score');
  if(path.length===lines.length+1)deliver(true)
 }
 stencil();
 function start(){
  step=0;x=phase===2?1:0;dir=phase===2?-1:1;
  target=phase===0?.57+gameRoll()*.26:phase===2?.17+gameRoll()*.26:.2+gameRoll()*.14;
 }
 function finish(){
  const delta=Math.abs(x-target)/radius(), value=Math.round(clamp(115-45*delta,0,100));
  quality+=value;hits++;last=x;flash=.34;delay=.29;pressed='';
  const px=287+389*x, color=value===100?gold:value>=70?aqua:'#ff947e';
  const goldHit=value>=70;
  if(phase===1){
   // Fiery directional anvil hammer sparks & hitstop on gold-zone strikes
   emitAnvilSparks(px,241,value===100?36:goldHit?24:10,goldHit);
   if(goldHit){
    g.hitstop?.(.03);
    g.ring?.(px,241,value===100?gold:'#ffab44',value===100?108:72);
    g.flash?.('#ffcf70',value===100?.22:.11);
    g.note?.(value===100?84:77,.26,'triangle',.32);
    g.note?.(value===100?96:89,.18,'sine',.18)
   }else{
    g.note?.(46,.14,'sawtooth',.16)
   }
   g.shake(value===100?4.5:3)
  }else if(phase===2){
   // Dramatic billowing white quench steam eruption
   emitSteam(475,274,value>=70?30:18,210);
   if(goldHit){
    g.hitstop?.(.03);g.ring?.(px,268,aqua,92);g.flash?.('#a8fbff',.18);
    g.note?.(value===100?76:71,.22,'sine',.24)
   }else g.note?.(50,.15,'triangle',.16)
  }else if(phase===3){
   emitAnvilSparks(px,241,goldHit?20:8,goldHit,value===100?'#ffffff':aqua);
   if(goldHit){
    g.hitstop?.(.03);g.ring?.(px,241,value===100?gold:aqua,82);
    g.note?.(value===100?88:81,.2,'sine',.24)
   }
  }else if(goldHit){
   emitAnvilSparks(px,241,18,true);
   g.ring?.(px,241,gold,84);g.note?.(value===100?72:67,.2,'triangle',.24)
  }
  g.burst(px,249,phase===2?aqua:gold,value>=70?19:7);
  g.popup(px,211,(value===100?'Perfect! ':value>=70?'Fine ':value>0?'Rough ':'Miss ')+value+'%',color);
  g.fx(value===100?'clear':value>=70?'score':'hit');
  total+=value;g.score(total);
  if(++step<count()){
   target=phase===1?.21+.58*step/(count()-1)+gameRoll()*.09: .69+gameRoll()*.15;
   return
  }
  if(phase===3){phase=5;delay=.22;return}
  phase++;start();
 }
 function press(k){
  if(pressed)return;
  if(delay>0){if(phase!==2)return;delay=0}
  if(phase===4){
   if(!life||day===11){g.over(life?'Guild master!':'Forge closed',(day+1)+' days at the anvil');return}
   day++;stencil();phase=0;quality=hits=0;start();g.fx('click');return
  }
  if(phase%2)finish();
  else pressed=k
 }
 function buy(i){
  if(phase!==4||!life||day===11||levels[i]>=3||coins<cost(i))return;
  coins-=cost(i);levels[i]++;g.fx('clear');g.ring?.(199+i*281,385,gold,68);g.note?.(76+levels[i]*3,.18,'triangle',.25);g.burst(199+i*281,385,gold,13);
 }
 function key(k){
  if(phase===5){
   if(delay>0)return;
   if(k.startsWith('Arrow')){
    const moves=[1,2,3,4,5,6,7,8,9].filter(available);
    if(!moves.length)return;
    const i=moves.indexOf(choice),back=k==='ArrowLeft'||k==='ArrowUp';
    choice=moves[((i<0&&back?0:i)+(back?-1:1)+moves.length)%moves.length];
    g.fx('click');return
   }
   if(k==='Enter'){if(choice)trace(choice);else key('ArrowRight');return}
   if(k==='Backspace')undo();
   if(/^Digit[1-9]$/.test(k))trace(+k[5]);
   if(action(k))deliver(false);
   return
  }
  if(action(k))press(k);
  if(/^Digit[123]$/.test(k))buy(+k[5]-1)
 }
 function pointer(type,px,py){
  if(phase===5){
   if(type==='up'||type==='cancel'){drag=false;return}
   if(delay>0)return;
   if(type==='down'){
    drag=false;
    if(py>=422&&py<=505){
     if(px>=563&&px<732){undo();return}
     if(px>=744&&px<=924){deliver(false);return}
    }
    drag=px<541;
   }
   if(drag)for(let n=1;n<=9;n++){
    const [a,b]=coord(n);
    if(Math.hypot(a-px,b-py)<(type==='down'?65:46)&&
       (type==='down'||available(n))){trace(n);break}
   }
   return
  }
  if(type==='up'&&pressed==='touch')finish();
  if(type!=='down')return;
  if(phase!==4||py>445||!life||day===11)press('touch');
  else if(py>334&&py<435&&px>=59&&px<902)buy(Math.floor((px-59)/281))
 }
 function cancel(){drag=false;if(pressed)start();pressed=''}
 function update(dt){
  clock+=dt;flash=Math.max(0,flash-dt);
  // Glowing molten furnace embers continuously rising in the workshop
  emberCd-=dt;
  if(emberCd<=0){
   emberCd=.055;
   for(const fx of [85,875]){
    if(embers.length<110){
     embers.push({x:fx+rand(-68,68),y:rand(255,320),vx:rand(-22,22),vy:rand(-82,-34),r:rand(1.6,3.8),col:gameRoll()<.32?'#fff6b5':gameRoll()<.65?'#ffae36':'#ff541f',life:rand(1.1,2.2),maxLife:2.2})
    }
   }
  }
  for(const e of embers){
   e.x+=e.vx*dt+Math.sin(clock*4+e.y*.04)*18*dt;e.y+=e.vy*dt;e.life-=dt
  }
  if(embers.length)embers=embers.filter(e=>e.life>0);
  // Fiery directional anvil sparks physics
  for(const s of sparks){
   s.x+=s.vx*dt;s.vy+=580*dt;s.y+=s.vy*dt;
   if(!s.bounced&&s.y>276&&s.x>180&&s.x<810&&s.vy>0){s.y=276;s.vy*=-.42;s.vx*=.72;s.bounced=true}
   s.life-=dt
  }
  if(sparks.length)sparks=sparks.filter(s=>s.life>0);
  // Continuous quench steam while blade dips into water trough
  if(phase===2&&(pressed||x<.96)){
   steamCd-=dt;
   if(steamCd<=0){steamCd=pressed?.05:.11;emitSteam(475,274,pressed?4:2,185)}
  }
  for(const st of steam){
   st.x+=st.vx*dt+Math.sin(clock*3+st.y*.03)*14*dt;st.y+=st.vy*dt;st.vy*=Math.exp(-1.2*dt);st.r+=st.grow*dt;st.life-=dt
  }
  if(steam.length)steam=steam.filter(st=>st.life>0);
  if(delay>0){delay-=dt;return}
  if(phase===5){error=Math.max(0,error-dt);return}
  if(phase===4)return;
  if(pressed&&pressed!=='touch'&&!g.down(pressed)){finish();return}
  if(!pressed&&!(phase%2))return;
  x+=dir*dt*([.49,.68,.61,.86][phase]+day*.027);
  if(x>=1||x<=0){x=clamp(x,0,1);dir=-dir;if(pressed)finish()}
 }
 function halo(x,y,r,col){
  const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');D(x,y,r,a)
 }
 function star(x,y,r){
  P('#ffffef',x-r,y,x-3,y-3,x,y-1.4*r,x+3,y-3,x+r,y,x+3,y+3,x,y+1.4*r,x-3,y+3)
 }
 function workshop(){
  R(0,0,960,540,'#160f1d');
  for(let j=1;j<10;j++)for(let i=-1;i<10;i++)rr(c,i*112+j%2*56,j*44,109,41,5,['#302333','#362231','#29212f'][(i+7*j)%3]);
  const heatPulse=.92+.08*Math.sin(clock*6.5);
  for(let a of [85,875]){
   rr(c,a-100,100,200,246,[99,99,0,0],'#230e15','#613137',17);
   halo(a,287,215*heatPulse,'#ff4800d6');
   for(let j=0;j<22;j++){
    let b=a-80+j*37%160,y=260-53*Math.sin(j*5+clock*3)-j%4*15;
    P(G(y,334,'#ff491600','#ff6c04','#ffe676'),b-36,335,b-18,266,b+Math.sin(clock*5+j)*18,y,b+19,285,b+32,335)
   }
   for(let i=-2;i<=2;i++)R(a+i*36-6,263,12,78,'#34151d');
   R(a-94,292,188,9,'#612523')
  }
  for(let j=0;j<48;j++){
   let y=336-(clock*49+j*59)%280;
   D((j*153)%960+Math.sin(j+clock*3)*11,y,j%3*.65+.5,'#ffad44a8',2+j%4)
  }
  // Rising molten furnace embers with glowing orange-gold halos
  c.save();
  for(const e of embers){
   const a=clamp(e.life/e.maxLife,0,1);
   c.globalAlpha=a*.42;D(e.x,e.y,e.r*2.4,'#ff6a18');
   c.globalAlpha=a*.95;D(e.x,e.y,e.r,e.col)
  }
  c.restore();
  R(0,322,960,218,G(322,540,'#91432d','#2a1926','#120f1d'));
  P(G(285,400,'#7c6b73','#28273b','#554052'),129,291,808,291,784,322,688,335,634,385,339,385,283,348,207,335);
  rr(c,191,274,620,32,5,G(274,306,'#ffc590','#958796','#524658'));
  R(193,299,616,4,'#312836')
 }
 function inlay(x,y,scale,col,width){
  at(x,y,0,()=>{
   c.scale(scale,scale);c.lineCap='round';
   for(const {u,v} of lines){
    const [x0,y0]=coord(u),[x1,y1]=coord(v);
    L(col,width,x0-285,y0-303,x1-285,y1-303)
   }
  })
 }
 function runeBoard(){
  const done=path.length-1,raw=Math.round(quality/hits),stuck=!lines.some(e=>!e.lit&&(e.u===tip()||e.v===tip()));
  rr(c,30,88,509,434,22,G(88,522,'#342234','#151628','#251729'),'#c68552',3);
  for(let n=1;n<=9;n++){const [a,b]=coord(n);D(a,b,8,'#443443')}
  c.save();c.lineCap='round';
  for(const {u,v,lit} of lines){
   const pts=[...coord(u),...coord(v)];
   L('#0a0e19',24,...pts);
   L(lit?'#158a97':'#875d49',17,...pts);
   L(lit?aqua:'#e4aa76',lit?9:5,...pts)
  }
  c.restore();
  for(let n=1;n<=9;n++){
   if(!lines.some(e=>e.u===n||e.v===n))continue;
   const [a,b]=coord(n),here=tip()===n,open=available(n),col=here?(stuck?'#ff7669':gold):open?aqua:'#8c7585';
   if(here){halo(a,b,75,'#ffc3678c');D(a,b,47+4*Math.sin(clock*6),null,47+4*Math.sin(clock*6),col,3)}
   if(choice===n)D(a,b,51,null,51,'#ffffff',5);
   D(a,b,37,here?col:'#251c30',37,col,5);
   T(n,a,b+1,34,here?'#35162c':col)
  }
  rr(c,546,88,392,434,22,'#180f20f5','#ac6f47',2);
  T(sigils[day]+' rune',742,125,32,cream);
  T('Trace every line once',742,175,26,gold);
  T('From gold to a cyan dot',742,209,23,cream);
  T(choice?'Enter to trace to '+choice:'Tap, drag, 1–9 or ← →',742,241,23,cream);
  T(stuck?'Dead end • Undo a line':error?'Choose a cyan dot':done+' / '+lines.length+' lines lit',742,287,25,stuck||error?'#ff8c78':aqua);
  rr(c,578,310,328,10,5,'#594051');
  if(done)rr(c,578,310,328*done/lines.length,10,5,aqua);
  T('Quality   '+raw+'%  →  '+Math.min(100,raw+8)+'%',742,353,24,aqua);
  T(undoCount?'Finish for +8 quality':'No undo • +1 gold if sold',742,390,22,gold);
  for(let i=0;i<2;i++){
   const x=i?744:563;
   rr(c,x,422,i?180:169,83,12,i?'#362534':'#264055',i?'#a2796c':aqua,2);
   T(i?'Skip rune':'Undo',x+(i?90:84),448,24,cream);
   T(i?'Space':'Backspace',x+(i?90:84),480,19,i?gold:aqua)
  }
 }
 function blade(){
  const i=shapes[day],j=jewels[day%6],heat=phase===0?x:phase===1?1:phase===2?x:0;
  let y=241+(phase===2?45*(1-x):0);
  at(458,y,0,()=>{
   const edge=G(-38,38,'#8bafcf','#fff','#bfe4f1','#6e85ac','#34466e','#fff');
   const p=[
    [-198,-24,154,-24,254,0,154,24,-198,24],
    [-198,-18,54,-22,163,-35,254,-67,206,-13,130,12,16,23,-198,20],
    [-198,-19,-143,-46,79,-26,254,0,79,26,-143,46,-198,19],
    [-198,-32,206,-32,246,0,230,42,123,49,-154,32,-198,16],
    [-198,-27,15,-17,138,-36,250,-24,176,18,93,34,-198,24],
    [-198,-30,-118,-26,-83,-42,-39,-24,181,-24,254,0,181,24,-39,24,-83,42,-118,26,-198,30]
   ][i];
   if(phase===0) c.scale(.96,.83);
   if(heat){c.shadowColor='#ff5600';c.shadowBlur=30*heat}
   else if(phase===4&&pay){c.shadowColor=quality>=95?gold:aqua;c.shadowBlur=18+6*Math.sin(clock*5)}
   P(edge,...p);c.shadowBlur=0;
   if(heat){c.globalAlpha=heat;P(G(-33,35,'#fffdd4','#ffd349','#ff670d','#db2412','#ffb73e'),...p);c.globalAlpha=1}
   c.save();c.clip();
   P('#ffffff72',-210,-6,202,-8,262,i===1?-69:0,188,2,-210,4);
   P('#32113250',-210,4,190,2,262,i===1?-69:0,135,16,-210,16);
   for(let m=0;m<5;m++)P('#fff5',-172+95*m,-50,-156+95*m,-50,-88+95*m,53,-104+95*m,53);
   if(phase===4){
    L('#15243d',5,-190,0,66,0,98,-5);L(j,2,-190,0,66,0,98,-5);
    if(etched){
     inlay(-68,0,.101,'#12162a',55);inlay(-68,0,.101,j,22);
     inlay(8,0,.101,'#12162a',55);inlay(8,0,.101,j,22)
    }
    // Dual gleaming metallic sword inspection glint sweep
    let l=(clock*285)%760-320;
    P('#ffffffd8',l,-70,l+36,-70,l+114,68,l+74,68);
    P('#fff8d477',l+48,-70,l+64,-70,l+142,68,l+124,68)
   }
   c.restore();
   const brass=G(-44,44,'#b35a1c','#fff5ae','#f6b742','#943415','#ffcd62');
   rr(c,-314,-13,119,26,9,G(-13,13,'#bc7751','#64243d','#271933'));
   for(let m=0;m<7;m++)L('#e3ac67',4,-309+m*14,-12,-297+m*14,12);
   D(-321,0,21,brass);D(-321,0,10,j);
   for(let d of [-1,1])P(brass,-225,0,-218,d*46,-179+day%3*13,d*67,-193,d*40,-189,0);
   D(-203,0,32,brass,32,'#5b2717',3);D(-203,0,22,'#392240');
   P(j,-203,-20,-186,0,-203,20,-220,0);P('#fffa',-203,-20,-203,0,-220,0);
   if(phase===4){
    const s1=8+4*Math.sin(clock*6),s2=7+4*Math.cos(clock*5.2);
    star(-210,-8,s1);
    if(pay){star(178,-14,s2);star(45,14,6+3*Math.sin(clock*7+1.5))}
   }
  })
 }
 function rankSeal(){
  const grade=!pay?'F':quality>=95?'S':quality>=82?'A':'B';
  const col=grade==='S'?gold:grade==='A'?aqua:grade==='B'?'#ffb067':'#ff6679';
  const dark=grade==='S'?'#4a2f0c':grade==='A'?'#0d3b47':grade==='B'?'#422212':'#3d121e';
  const rx=842,ry=226;
  at(rx,ry,0,()=>{
   if(grade==='S'||grade==='A'){
    at(0,0,clock*.55,()=>{
     for(let i=0;i<10;i++){c.rotate(Math.PI/5);P(col+'30',0,0,-8,-72,8,-72)}
    })
   }
   halo(0,0,66,col+'66');
   D(0,3,48,'#0a0712aa');
   D(0,0,46,G(-46,46,'#ffffff',col,dark,col),46,'#fff8d6',3);
   D(0,0,37,G(-36,36,dark,'#120e1e'),37,col,2);
   // Animated metallic glint sweeping across rank emblem
   c.save();c.beginPath();c.arc(0,0,36,0,Math.PI*2);c.clip();
   const gx=(clock*150)%170-85;
   P('#ffffff55',gx,-42,gx+16,-42,gx-10,42,gx-26,42);
   c.restore();
   T('RANK',0,-22,10,cream);
   T(grade,0,4,36,col);
   T(quality+'%',0,26,12,'#ffffff');
   if(grade==='S')star(30,-28,9+2.5*Math.sin(clock*7))
  })
 }
 function draw(){
  workshop();
  rr(c,0,0,960,76,0,'#130f1eee');R(0,74,960,2,'#a26442');
  T('DAY  '+(day+1)+' / 12',32,26,21,gold,'left');
  for(let j=0;j<3;j++)T('♥',47+j*34,53,29,j<life?'#ff627b':'#513446');
  T(clients[day]+'   •   '+names[day],466,28,26,cream);
  T('Requested quality  '+need()+'%',466,57,18,gold);
  T(coins+' gold',928,28,24,gold,'right');
  T('Quality  '+(hits?(phase===4?quality:Math.round(quality/hits))+'%':'—'),928,55,19,cream,'right');
  if(phase===5){runeBoard();return}
  const done=phase===4;
  if(!done){
   for(let i=0;i<4;i++){
    let a=233+165*i;
    rr(c,a-78,92,156,38,9,i===phase?'#f3b449':'#180f1eed',i<phase?aqua:'#b67d50',1.5);
    T((i<phase?'✓ ':'')+['HEAT','HAMMER','QUENCH','POLISH'][i],a,112,19,i===phase?'#31142a':i<phase?aqua:cream)
   }
  }else{
   rr(c,184,91,592,61,13,'#180f1ef0',pay?gold:'#ff6679',2);
   T(pay?(quality>=95?'Masterwork':'Order filled')+(etched?'  ✦':'')+'   +'+pay+' gold':'Order refused   −1 heart',480,123,30,pay?gold:'#ff8a90')
  }
  blade();
  if(done)rankSeal();
  if(!done){
   const px=287+389*target;
   halo(px,241,55,'#fff0a080');
   for(let d of [-1,1]){
    let y=241+d*(31+Math.sin(clock*5)*4);
    P('#55232d',px,y-d*11,px-12,y+d*8,px+12,y+d*8);
    P(gold,px,y-d*7,px-8,y+d*6,px+8,y+d*6)
   }
   for(let i=0;i<count();i++)D(711-i*29,315,8,i<step?aqua:'#311e32',8,i===step?gold:'#a17962',2);
   if(phase===0){
    rr(c,312,298,310,35,10,'#160d20ed','#ad7547',2);
    inlay(338,316,.077,gold,30);
    T(sigils[day]+' rune after polish',486,316,18,gold)
   }
  }
  if(phase===2){
   rr(c,128,263,704,70,17,G(263,333,'#60f7ff99','#155e80','#151c36'),'#7b5c5a',6);
   for(let j=0;j<19;j++)D(288+j*22,273-((clock*99+j*39)%94),14,'#cafcff25',24)
  }
  // Billowing white quench steam clouds
  c.save();
  for(const st of steam){
   const ratio=clamp(st.life/st.maxLife,0,1);
   c.globalAlpha=ratio*.48;D(st.x,st.y,st.r,'#eafdff');
   c.globalAlpha=ratio*.3;D(st.x+st.r*.3,st.y-st.r*.22,st.r*.72,'#ffffff')
  }
  c.restore();
  if(phase===1||phase===3){
   let px=287+389*x;
   if(phase===3)star(px,239,26);
   else at(flash>0&&step?287+389*last:px,171+34*Math.max(0,1-(.34-flash)*6),-.16,()=>{
    rr(c,0,-10,129,20,6,G(-10,10,'#ffd98b','#973e25'));
    rr(c,-29,-36,58,71,8,G(-36,35,'#b9d3da','#41506b','#252033','#bfd7e9'),'#ffe39b',3);
    D(0,0,13,gold);D(0,0,7,'#662931')
   })
  }
  // Fiery directional anvil hammer sparks
  c.save();c.lineCap='round';
  for(const sp of sparks){
   const a=clamp(sp.life/sp.maxLife,0,1);
   c.globalAlpha=a;
   L(sp.col,sp.w,sp.x,sp.y,sp.x-sp.vx*.042,sp.y-sp.vy*.042);
   D(sp.x,sp.y,sp.w*.65,'#ffffff')
  }
  c.restore();
  rr(c,19,345,922,180,19,'#171221f5','#ac6f47',2);
  if(done){
   if(life&&day<11)for(let i=0;i<3;i++){
    let a=58+i*281,up=levels[i],ok=up<3&&coins>=cost(i);
    rr(c,a+6,355,269,82,10,ok?'#403043':'#262031',ok?gold:'#514357',2);
    T((i+1)+'   '+['Heat & bath','Hammer','Polish'][i]+'   '+up+'/3',a+140,380,20,cream);
    T(up===3?'Max level':'Widen band  ·  '+cost(i)+' gold',a+140,412,18,ok?gold:'#a59aaa')
   }else T(life?'Your last day at the forge':'No hearts left',480,396,30,cream);
   rr(c,236,450,488,60,12,gold);
   T((life&&day<11?'Next day':'Finish')+'   ·   Enter or tap',480,481,25,'#301627');
   return
  }
  T(['Heat the steel','Hammer','Quench the blade','Polish'][phase]+(phase%2?'   '+(step+1)+' / '+count():'')+(phase%2?'':'    '+Math.round(1250*x)+'°C'),480,374,25,cream);
  const a=90,w=780,r=w*radius(),m=a+w*target,b=a+w*x;
  rr(c,a,403,w,40,9,phase===2?'#175273':'#6b3036','#a9756c',2);
  for(let i=1;i<40;i++)R(a+i*w/40,405,2,i%5?8:17,'#fff5');
  rr(c,m-r,402,r*2,42,6,'#f2ad35');
  R(m-r*.32,402,r*.64,42,'#ffda74');
  P('#773415',m,411,m+9,423,m,435,m-9,423);
  rr(c,b-5,392,10,61,4,'white','#1f1422',2);
  T((phase%2?'Tap or press Space in gold':pressed?'Release in gold!':'Hold Space or press and hold  •  Release in gold'),480,487,25,pressed?aqua:gold)
 }
 start();return {update,draw,key,pointer,cancel}
}
