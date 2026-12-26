// === slope ===
function slope(g) {
  const c=g.ctx,{grad,rect,poly,line,disc}=motionArt(c),gold='#ffda61',cyan='#50f3ff';
  const center=z=>4.7*Math.sin(z*.031)+3.3*Math.sin(z*.051);
  const centerSlope=z=>4.7*.031*Math.cos(z*.031)+3.3*.051*Math.cos(z*.051);
  let t=0,z=0,x=0,h=0,dy=0,vx=0,speed=23,boost=0,bonus=0,steer=0,out=0,crash=false;
  let next=23,index=0,objects=[],trail=[],lastTrail=0;
  let rings=0,guard=false,impact=0,near=0,hold=0,side=0;
  const districts=[
    ['SUNDOWN','#0a123a','#8231ac','#352265','#100e30','#d175ff','#ffd784','#ff7092','#e740a9'],
    ['POLAR BAY','#050d2f','#1181a2','#144470','#0a1437','#49ffdd','#e5fffd','#5cdad7','#8e7cff'],
    ['EMBER HEIGHTS','#290b3d','#cd415f','#6c264d','#2c1340','#fd8193','#ffffbf','#ffca5b','#fe7045'],
    ['MIDNIGHT','#080723','#433b9a','#222863','#0e0b32','#83b4ff','#f9eaff','#ca9eff','#835eff']
  ];
  const race=g.mode===1,finish=1200;
  let jump=null,chain=0,perfect=0,lean=0,camPitch=0,rollSpin=0,milestoneFlash=0,milestoneLabel='',closePulse=0;
  const mint='#64ffba',barrier=o=>o.type==='block'||o.type==='swing';
  let vault=null,charged=null,shock=null,streak=0,queue=0,slam=0;
  const span=()=>Math.min(32,23+.17*speed);
  const rampAhead=()=>objects.some(o=>o.type==='ramp'&&o.z>=z&&o.z-z<span()+7);
  // Distance-based flight keeps the arc aligned with the takeoff stripes at any speed.
  function action(){
    if(out)return;
    if(charged)slam=.18;
    else if(!vault&&!jump)queue=.14;
  }
  function finishTrick(o){
    if(o.banked)return;
    o.banked=true;
    if(!o.smashed)streak=0;
  }
  function discharge(){
    const o=charged;
    o.smashed=true;finishTrick(o);streak++;
    if(o.type==='swing')g.medal(1);
    if(streak===3)g.medal(2);
    charged=null;slam=0;vault=null;h=0;boost=1.85;
    shock={x,t};bonus+=140;
    const bxScreen=480+(x-center(z))*8;
    g.shake(5.5);g.hitstop?.(.035);g.flash?.(mint,.22);g.ring?.(bxScreen,425,mint,135);
    g.chord?.([60+Math.min(streak,6)*2,67+Math.min(streak,6)*2,72+Math.min(streak,6)*2],.24,'triangle',.3);
    g.fx('clear');g.burst(bxScreen,440,mint,28);
    g.popup(480,294,'SLAM ×'+streak+'  +140',mint)
  }
  // Each leg introduces a new combination. The moving barriers start in a fixed phase.
  const course=[
    [23,'ring',-3],[50,'block',1],[77,'ring',-4],[112,'ramp',-4],
    [185,'block',-4],[218,'pad',3],[264,'ramp',4],[332,'ring',3],[369,'swing',0],
    [410,'block',-4],[441,'ring',4],[483,'ramp',4],[558,'swing',0],
    [597,'pad',-5],[632,'block',0],[681,'ramp',-5],[754,'ring',-4],[792,'block',-4],
    [822,'ring',3],[854,'swing',0],[890,'ramp',5],[962,'block',4],
    [994,'pad',-4],[1029,'swing',0],[1072,'ramp',-5],[1143,'block',-4],[1174,'pad',3]
  ];
  function populate(){
    if(race){
      while(index<course.length&&course[index][0]<z+210){
        const [zd,type,off]=course[index++];
        objects.push({z:zd,type,off,phase:index*1.17});
      }
      return;
    }
    while(next<z+210){
      const type=['ring','block','pad','block','ramp','ring','swing','block','pad','swing','ramp','block','swing'][index++%13];
      const off=type==='ramp'?(gameRoll()<.5?-4.6:4.6):type==='swing'?0:type==='block'?[-4,0,4][Math.floor(rand(0,3))]:rand(-4.8,4.8);
      objects.push({type,off,z:next,phase:rand(0,6.28),done:false});
      next+=type==='ramp'?75:rand(32,42);
    }
  }
  populate();
  const ox=o=>center(o.z)+o.off+(o.type==='swing'?Math.sin(t*1.7+o.phase)*4.4:0);
  const ramps=()=>objects.filter(o=>o.type==='ramp');
  function rise(zz) {
    for(const o of objects)if(o.type==='ramp'&&zz>=o.z-7&&zz<=o.z)return (zz-o.z+7)*.26;
    return 0;
  }
  const sky=Array.from({length:94},()=>[rand(0,960),rand(0,126),rand(.6,2)]);
  const city=Array.from({length:60},(_,i)=>[i*22-150,rand(80,213),rand(18,49),Math.floor(rand(0,130))]);
  const warpSeeds=Array.from({length:36},(_,i)=>[i*Math.PI*2/36+rand(-.05,.05),rand(0,1),rand(.7,1.45)]);
  function update(dt){
    t+=dt;
    milestoneFlash=Math.max(0,milestoneFlash-dt);
    closePulse=Math.max(0,closePulse-dt);
    if(out){
      out+=dt;
      if(!crash)h-=dt*18;
      if(out>.3)g.over(crash?'Impact':'Off the skyway',Math.floor(z)+' m  •  '+near+' close calls  •  '+bonus+' bonus points');
      return;
    }
    // Register very quick taps between ticks. Suppress coasting when steering stops.
    const input=steer||Number(g.down('ArrowRight')||g.down('KeyD'))-Number(g.down('ArrowLeft')||g.down('KeyA'));
    if(input)side=input;
    hold=Math.max(0,hold-dt);impact=Math.max(0,impact-dt);
    const dir=input||(hold?side:0);
    const target=dir*(17+.19*(speed-23));
    vx+=(target-vx)*(1-Math.exp(-dt*(dir?13:19)));
    const curveTilt=centerSlope(z);
    const targetLean=clamp(vx*.0034+curveTilt*.34,-.21,.21);
    lean+=(targetLean-lean)*(1-Math.exp(-dt*7.5));
    camPitch+=((boost?9:0)-h*1.35-camPitch)*(1-Math.exp(-dt*8));
    rollSpin+=vx*dt*.09;
    x+=vx*dt;
    boost=Math.max(0,boost-dt);
    speed+=(Math.min(47,23+t*.48)+(boost?9:0)-speed)*dt*4;
    const prev=z;z+=speed*dt;
    // Carry some of the road's turn into the ball to keep high-speed bends playable.
    x+=(center(z)-center(prev))*(jump ? .84 : .35+.012*(speed-23));
    if(race&&z>=finish){
      z=finish;const timeBonus=Math.max(0,Math.round((42-t)*100));
      g.score(finish+bonus+100+timeBonus);
      g.chord?.([60,64,67,72,76],.4,'triangle',.32);g.flash?.(gold,.26);
      g.over('Descent complete',t.toFixed(2)+' s  •  '+perfect+'/6 perfect  •  +'+timeBonus+' time bonus');
      return
    }
    if(Math.floor(prev/100)!==Math.floor(z/100)&&z>=100){
      const distM=Math.floor(z/100)*100;
      const isSector=distM%400===0;
      milestoneFlash=1.25;
      milestoneLabel=isSector?'SECTOR '+String(distM/400+1).padStart(2,'0'):distM+' m';
      if(isSector){
        bonus+=100;g.fx('score');g.flash?.(gold,.16);g.ring?.(480,310,gold,165);
        g.chord?.([64,71,76,83],.28,'triangle',.3);
        g.popup(480,106,'SECTOR CLEAR  +100',gold);
      }else{
        bonus+=25;g.ring?.(480,320,cyan,115);
        g.note?.(72+((distM/100)%4)*2,.16,'triangle',.24);
        g.popup(480,136,distM+' m  +25',cyan);
      }
    }
    populate();
    while(objects.length&&objects[0].z<z-60)objects.shift();
    if(queue>0&&!vault&&!jump&&!rampAhead()){
      vault={z:prev,span:span()};queue=0;g.fx('jump');g.note?.(64,.1,'triangle',.2);
      g.burst(480+(x-center(z))*8,438,mint,8)
    }
    queue=Math.max(0,queue-dt);
    if(vault){
      const u=(z-vault.z)/vault.span;
      h=5.05*Math.max(0,1-(2*u-1)**4);
      if(u>=1){vault=null;h=0}
    }
    if(jump){
      dy-=dt*24;h+=dy*dt;
      if(h<=0){
        h=dy=0;
        const lane=x-center(z),hit=Math.abs(lane-jump.off)<=2.45;
        if(hit&&jump.clean){
          chain++;perfect++;
          const prize=100+50*Math.min(4,chain);
          bonus+=prize;boost=1.85;g.fx('clear');
          g.ring?.(480+lane*8,445,gold,120);g.flash?.(gold,.14);
          g.chord?.([69,76,81],.22,'triangle',.28);
          g.popup(480,267,'PERFECT ×'+chain+'  +'+prize,gold);
        }else{
          chain=0;
          if(hit){
            bonus+=60;g.fx('score');g.ring?.(480+lane*8,445,gold,80);g.note?.(74,.14,'triangle',.24);
            g.popup(480,267,'ON TARGET  +60',gold)
          }
        }
        if(Math.abs(lane)<=9.34)g.burst(480+lane*8,453,hit?gold:cyan,hit?21:9);
        jump=null;
      }
    }
    if(!jump&&!vault)h=rise(z);
    for(const o of objects){
      const d=o.z-z,e=Math.abs(x-ox(o));
      if(o.type==='ramp'){
        if(prev<o.z&&z>=o.z&&Math.abs(x-center(z))<9.5){h=1.82;dy=9.5;g.fx('jump');g.shake(2);
          g.note?.(69,.15,'triangle',.25);
          jump={off:o.off,clean:Math.abs(x-center(z)-o.off)<=2.45};
          if(jump.clean){g.ring?.(480+(x-center(z))*8,388,gold,84);g.burst(480+(x-center(z))*8,388,gold,10)}}
        if(d<0&&d>-14&&h<=0)out=dt;
        continue;
      }
      if(o.done)continue;
      if(barrier(o)){
        if(prev<o.z&&d<=0&&vault&&h>=4.32&&e<1.91){
          if(charged)finishTrick(charged);
          charged=o;o.caught=t;o.window=Math.min(.55,21/speed);bonus+=60;g.medal(0);g.fx('score');
          g.ring?.(480+(x-center(z))*8,290,mint,92);g.note?.(81,.14,'triangle',.28);
          g.burst(480+(x-center(z))*8,290,mint,17)
        }
        if(d< -2.04&&o!==charged)finishTrick(o)
      }
      if(d>3.5||d< -3)continue;
      if(o.type==='ring'&&e<2&&Math.abs(d)<.8){
        o.done=true;bonus+=50;g.fx('score');
        const rx=480+(x-center(z))*8;
        g.ring?.(rx,397,gold,74);g.note?.(76+rings*4,.14,'triangle',.26);
        g.popup(rx,356,'+50',gold);g.burst(rx,397,gold,16);
        if(!guard&&++rings===2){
          guard=true;rings=0;g.fx('clear');g.ring?.(480,380,cyan,115);
          g.chord?.([67,74,79],.22,'sine',.26);g.popup(480,281,'SHIELD READY',cyan)
        }
      }else if(o.type==='pad'&&e<2.6&&h<.5&&Math.abs(d)<2.6){
        o.done=true;boost=1.85;bonus+=20;g.fx('clear');
        const pxScreen=480+(x-center(z))*8;
        g.ring?.(pxScreen,420,cyan,105);g.flash?.(cyan,.12);g.note?.(79,.18,'sawtooth',.18);
        g.popup(pxScreen,368,'BOOST  +20',cyan);g.shake(3);
      }else if((o.type==='block'||o.type==='swing')&&e<2.39&&Math.abs(d)<2.04&&h<3){
        o.done=true;
        if(guard)consume();
        else{
          out=dt;crash=true;g.shake(9);g.hitstop?.(.065);g.flash?.('#ff4162',.34);
          g.ring?.(480+(x-center(z))*8,410,'#ff5168',155);g.fx('boom');
          g.burst(480+(x-center(z))*8,410,'#ff5168',32);
        }
      }else if(o.type==='block'||o.type==='swing'){
        if(!vault&&Math.abs(d)<2.04)o.gap=Math.min(o.gap??9,e);
        if(d<=-2.04&&o.gap<3.35){
          o.done=true;bonus+=35;near++;closePulse=.85;
          g.fx('score');g.note?.(84,.1,'sine',.22);
          g.popup(480+(x-center(z))*8,306,'CLOSE CALL  +35',gold)
        }
      }
    }
    if(charged){
      if(t-charged.caught>charged.window){finishTrick(charged);charged=null}
      else if(slam>0&&z-charged.z>2.07&&!jump&&!out&&Math.abs(x-center(z))<=9.34)discharge()
    }
    slam=Math.max(0,slam-dt);
    if(shock&&t-shock.t>.40)shock=null;
    if(Math.abs(x-center(z))>9.34&&!jump&&!vault)out=dt;
    if(out&&guard){consume();out=0;x=center(z);vx=dy=h=0;hold=0;trail=[]}
    if(t-lastTrail>.012){trail.push([x,z,h,boost>0?1:0,charged||vault?1:0]);lastTrail=t;if(trail.length>24)trail.shift()}
    g.score(Math.floor(z)+bonus);
  }
  function consume(){
    guard=false;impact=.37;chain=0;streak=0;charged=null;slam=0;
    const sx=480+(x-center(z))*8;
    g.hitstop?.(.045);g.flash?.(cyan,.25);g.ring?.(sx,405,cyan,145);
    g.burst(sx,400,cyan,29);g.shake(5);g.fx('hit');
    g.popup(480,308,'SHIELD SAVE',cyan);
  }
  function draw(){
    const cam=.70*x+.30*center(z);
    const sc=zz=>340/(13+zz-z);
    const px=(xx,zz)=>480+(xx-cam)*sc(zz),py=(zz,yy=0)=>105+camPitch+(12.6-yy)*sc(zz);
    const segment=Math.floor((race?Math.min(z,finish-.01):z)/400),area=segment%districts.length;
    const [name,night,haze,far,front,glow,top,mid,base]=districts[area];
    const warp=clamp((speed-26)/21,0,1)+(boost?.46:0);
    c.save();c.translate(480,270);c.rotate(-lean);const zoom=1.15+Math.abs(lean)*.16+(boost?.022:0);c.scale(zoom,zoom);c.translate(-480,-270);
    c.lineJoin='round';rect(0,0,960,540,grad(0,0,0,520,night,haze,far,'#070d22'));
    for(const [a,b,r] of sky)rect((a+960-cam*1.5)%960,b,r,r,'#ffffff99');
    const sunX=538-cam*3;
    disc(sunX,132,115,glow+'1e');disc(sunX,132,130,glow+'0b');
    disc(sunX,132,94,grad(0,36,0,225,top,mid,base));
    if(area===3){
      disc(sunX+21,115,76,night);
      disc(sunX-117,99,9,top);
    }else{
      c.save();c.clip();
      for(let i=0;i<10;i++)rect(sunX-94,118+i*10,188,1+i*.68,far);
      c.restore();
    }
    for(let i=-2;i<12;i++){
      const mx=i*103-cam*2,my=100+Math.sin(i*4+1.2)*42;
      poly(far,mx-95,226,mx,my,mx+118,226);
      poly(glow+'31',mx,my,mx+17,187,mx+118,226)
    }
    for(let j=0;j<2;j++){
      for(const [a,b,w,m] of city){
        const xx=(a+1320-cam*(3+j*4)-z*(.27+.43*j)%1320)%1320-110,yy=b+j*93+(m%9)*3;
        if(xx+w<0||xx>960)continue;
        const wall=j?front:far;
        if(!(m%5)){
          rect(xx+w*.33,yy-17,w*.36,17,wall);
          rect(xx+w*.5,yy-44,1,32,glow);disc(xx+w*.5,yy-44,1.8,Math.sin(t*4+m)>.2?top:mid)
        }
        rect(xx,yy,w,540,wall);
        rect(xx+w*.68,yy,w*.32,540,'#08072238');
        rect(xx,yy,w,2,j?glow:glow+'77');
        if(j&&m%4===0)rect(xx+w-4,yy+4,2,130,mid+'cd');
        c.fillStyle=j?m%2?glow+'99':'#28bdee88':glow+'55';c.beginPath();
        for(let k=0;k<12;k++)if((m+k)%3){
          c.rect(xx+4,yy+9+k*11,w*.18,3);
          c.rect(xx+4+w*.27,yy+9+k*11,w*.18,3)
        }
        c.fill()
      }
    }
    for(let i=0;i<6;i++){
      const dx=1180-(t*94+i*381)%1330,y=73+i*23;
      rect(dx,y,33,1,glow+'95');rect(dx,y,8,3,top);
    }
    // Speed-warp star & tunnel streaks radiating from horizon at high km/h.
    if(warp>.06){
      const vpX=480-centerSlope(z)*130,vpY=150+camPitch;
      c.save();
      for(let i=0;i<warpSeeds.length;i++){
        const [ang,ph,spd]=warpSeeds[i];
        const k=(t*(1.4+warp*1.9)*spd+ph)%1;
        const r0=120+k*k*430,r1=r0+(28+warp*95)*k;
        const ca=Math.cos(ang),sa=Math.sin(ang);
        c.globalAlpha=clamp(warp*.72*Math.sin(k*Math.PI),0,.85);
        const col=boost?(i%3===0?gold:'#94faff'):i%3===0?glow:cyan;
        line(col,1.1+k*2.1*warp,vpX+ca*r0,vpY+sa*r0,vpX+ca*r1,vpY+sa*r1);
      }
      c.restore();
    }
    const edge=x-center(z);
    const jumps=ramps();
    // Each road slice shares the same perspective transform across its painted stripes.
    let a0,b0,ax,bxRoad,scaleA,scaleB;
    function quad(a,b,l,r,f,ha=0,hb=0){
      if(a!==a0){a0=a;ax=px(center(a),a);scaleA=sc(a)}
      if(b!==b0){b0=b;bxRoad=px(center(b),b);scaleB=sc(b)}
      const ay=py(a,ha),by=py(b,hb);
      poly(f,ax+l*scaleA,ay,ax+r*scaleA,ay,bxRoad+r*scaleB,by,bxRoad+l*scaleB,by);
    }
    const ends=[z-3.5];
    for(let i=Math.floor(z-3.5)+1;i<=z+210;i+=i-z<40?2:i-z<90?4:8)ends.push(i);
    for(const o of jumps)for(const k of [o.z-7,o.z,o.z+14])if(k>z-3.5&&k<z+210)ends.push(k);
    ends.sort((a,b)=>a-b);
    for(let i=ends.length-1;i>0;i--){
      const a=ends[i-1],b=ends[i],mid=(a+b)*.5;
      if(jumps.some(o=>mid>o.z&&mid<o.z+14))continue;
      const u=rise(a),v=rise(b),onRamp=u+v>0;
      quad(a,b,-9,9,onRamp?'#13608c':Math.floor(mid/6)%2?'#19255b':'#1b285e',u,v);
      for(const ramp of jumps){
        if(mid<ramp.z-7||mid>ramp.z+56)continue;
        const k=ramp.off;
        quad(a,b,k-2.45,k+2.45,onRamp?'#de8122':'#986129',u,v);
        for(const s of [-1,1])quad(a,b,k+s*2.27,k+s*2.45,gold,u,v);
        if(onRamp||Math.floor(a/5)!==Math.floor(b/5)){
          const y1=py(a,u),y2=py(b,v);
          line('#fff4ad',scaleA*.24,ax+(k-1.92)*scaleA,y1,bxRoad+k*scaleB,y2,ax+(k+1.92)*scaleA,y1)
        }
      }
      for(const s of [-1,1]){
        quad(a,b,s*9,s*9.6,'#0c708e',u,v);
        const danger=edge*s>7.25&&!dy;
        const rail=danger?'#ff697f':boost?'#f7ee81':cyan;
        quad(a,b,s*8.8,s*9.1,rail,u,v);
        if(Math.floor(a/12)!==Math.floor(b/12)&&!onRamp){
          const xx=px(center(a)+s*9.54,a),yy=py(a),unit=sc(a);
          line('#24204e',unit*.24,xx,yy,xx,yy-unit*1.38);
          line(rail,unit*.21,xx,yy-unit*.81,xx,yy-unit*1.38)
        }
        for(let k=1;k<=3;k++)quad(a,b,s*2.25*k,s*(2.25*k+.055),'#386499',u,v);
        if(onRamp)quad(a,b,s*8,s*8.42,'#fff',u,v);
      }
      if(Math.floor(a/4)!==Math.floor(b/4))quad(a,a+.085,-8.8,8.8,onRamp?cyan:'#437caa',u,u);
    }
    // High-speed holographic tunnel ribs when ripping past 115+ km/h.
    if(warp>.38){
      const ribStart=Math.ceil(z/35)*35;
      c.save();
      for(let rz=ribStart+140;rz>=ribStart;rz-=35){
        if(rz<=z+2)continue;
        const f=sc(rz),cxR=px(center(rz),rz),byR=py(rz);
        c.globalAlpha=clamp((1-(rz-z)/175)*(warp-.35)*.52,0,.45);
        c.strokeStyle=boost?gold:glow;c.lineWidth=Math.max(1.2,f*.22);
        c.beginPath();c.arc(cxR,byR-2.2*f,9.4*f,Math.PI,0);c.stroke();
      }
      c.restore();
    }
    // Crisp 3D distance milestone rings every 100 m (and grand gold sector gates every 400 m).
    const firstMile=Math.max(100,Math.ceil((z-2)/100)*100);
    for(let mz=firstMile+200;mz>=firstMile;mz-=100){
      if(mz>z+205||mz<z-2||(race&&mz>=finish))continue;
      const isSec=mz%400===0,col=isSec?gold:cyan,f=sc(mz);
      const cxM=px(center(mz),mz),byM=py(mz),topY=byM-8.6*f;
      c.save();
      for(const s of [-1,1]){
        const pxM=cxM+s*9.3*f;
        line('#1b244e',Math.max(2,f*.55),pxM,byM,pxM,topY+2.4*f);
        line(col,Math.max(1.2,f*.22),pxM,byM-f*.4,pxM,topY+2.4*f);
        disc(pxM,topY+2.4*f,Math.max(2,f*.42),col);
      }
      c.strokeStyle=col+'55';c.lineWidth=Math.max(3,f*.9);
      c.beginPath();c.moveTo(cxM-9.3*f,topY+2.4*f);c.quadraticCurveTo(cxM,topY-2.2*f,cxM+9.3*f,topY+2.4*f);c.stroke();
      c.strokeStyle=col;c.lineWidth=Math.max(1.4,f*.28);
      c.beginPath();c.moveTo(cxM-9.3*f,topY+2.4*f);c.quadraticCurveTo(cxM,topY-2.2*f,cxM+9.3*f,topY+2.4*f);c.stroke();
      if(f>2.6){
        const bw=Math.max(38,f*6.2),bh=Math.max(12,f*1.85);
        rr(c,cxM-bw/2,topY-bh*.5,bw,bh,Math.max(4,f*.45),'#08102cd9',col,Math.max(1,f*.12));
        txt(c,isSec?'SECTOR '+String(mz/400+1).padStart(2,'0'):mz+' m',cxM,topY+bh*.03,Math.max(8,Math.min(26,f*1.1)),isSec?gold:'#e8ffff','center',800);
      }
      c.restore();
    }
    // A wide takeoff lane, centered on the projected position of the moving prism.
    for(const o of objects){
      const d=o.z-z;
      if(!barrier(o)||d>83||d<6)continue;
      const offset=o.off+(o.type==='swing'?4.4*Math.sin((t+d/speed)*1.7+o.phase):0);
      const nearZ=o.z-span()*.76,farZ=o.z-span()*.27;
      for(let a=Math.max(z-3.5,nearZ);a<farZ;a+=1){
        const b=Math.min(farZ,a+1);
        quad(a,b,offset-1.9,offset+1.9,'#1bb39670');
        for(const s of [-1,1])quad(a,b,offset+s*1.87,offset+s*2,mint)
      }
      for(let a=nearZ;a<farZ-1;a+=3){
        if(a<z-3)continue;
        const xx=offset+center(a),yy=py(a);
        line('#b7ffe8',sc(a)*.18,px(xx-1.5,a),yy,px(offset+center(a+1.4),a+1.4),py(a+1.4),px(xx+1.5,a),yy)
      }
    }
    if(race&&finish-z<204){
      const f=sc(finish),a=px(center(finish),finish),b=py(finish);
      for(const s of [-1,1])rect(a+s*9*f-.21*f,b-8*f,.42*f,8*f,cyan);
      for(let i=-9;i<9;i++)for(let j=0;j<2;j++)rect(a+i*f,b-(8-j)*f,f+.3,f+.3,(i+j)%2?'#fff':'#181433');
    }
    for(let i=objects.length-1;i>=0;i--){
      const o=objects[i],d=o.z-z;
      if(d< -3||d>200||o.done||o.type==='ramp')continue;
      const xx=ox(o),sx=px(xx,o.z),sy=py(o.z),s=sc(o.z);
      if(o.type==='ring'){
        const y=sy-2*s;
        disc(sx,y,1.64*s,'#ffcc3326',1.64*s,gold,.26*s);
        disc(sx,y,1.31*s,null,1.31*s,'#fff5a1',.075*s);
        poly('#fff7a5',sx,y-.75*s,sx+.45*s,y,sx,y+.75*s,sx-.45*s,y);
      }else if(o.type==='pad'){
        quad(o.z-3,o.z+3,o.off-2.4,o.off+2.4,'#138899');
        for(let k=-2;k<=2;k+=2)line('#91fff3',s*.27,px(xx-1.85,o.z+k),py(o.z+k),px(xx,o.z+k+1.25),py(o.z+k+1.25),px(xx+1.85,o.z+k),py(o.z+k));
      }else{
        if(o.caught==null){
          const yy=py(o.z,5.85),w=s*(.76+.25*Math.sin(5*t+o.phase));
          disc(sx,yy,1.95*s,'#64ffba27');
          disc(sx,yy,1.58*s,null,1.58*s,mint,.11*s);
          poly('#10b995',sx,yy-1.23*s,sx+w,yy,sx,yy+1.23*s,sx-w,yy);
          poly('#cffff4',sx,yy-1.23*s,sx,yy+.16*s,sx-w,yy);
          poly(mint,sx,yy-1.23*s,sx+w,yy,sx,yy+.16*s);
          poly('#50fcd1',sx,yy+1.23*s,sx,yy+.16*s,sx-w,yy);
        }
        const a=o.z-1.45,b=o.z+1.45,l=px(xx-1.73,a),r=px(xx+1.73,a),topY=py(a,3),bottom=py(a);
        for(const sSide of [-1,1]){
          const xx2=xx+1.73*sSide;
          poly('#b2204b',px(xx2,a),bottom,px(xx2,b),py(b),px(xx2,b),py(b,3),px(xx2,a),topY);
        }
        poly('#ff8992',l,topY,r,topY,px(xx+1.73,b),py(b,3),px(xx-1.73,b),py(b,3));
        if(o.type==='swing'){
          const dirSign=Math.cos(t*1.7+o.phase)>0?1:-1;
          for(let k=0;k<2;k++){
            const sx2=(l+r)*.5+dirSign*s*(k-.5)*.93;
            line('#ffd3de',.2*s,sx2-dirSign*.3*s,topY-1.45*s,sx2+dirSign*.3*s,topY-s,sx2-dirSign*.3*s,topY-.55*s)
          }
        }
        rect(l,topY,r-l,bottom-topY,'#fb345e');
        rect(l+s*.21,topY+s*.22,r-l-s*.42,bottom-topY-s*.44,'#b70f49');
        const mx=(l+r)/2,my=(topY+bottom)/2;
        for(const sign of [-1,1])line('#ffd4d9',s*.34,mx-sign*.79*s,my-.79*s,mx+sign*.79*s,my+.79*s);
      }
    }
    const bx=px(x,z),by=py(z,h+.89);
    // Tapered glowing 3D motion ribbon trail behind the ball.
    if(trail.length>1){
      const pts=[];
      for(let i=0;i<trail.length;i++){
        const [tx,tz,ty]=trail[i];
        if(z-tz<8.5)pts.push([px(tx,tz),py(tz,ty+.85),i/trail.length]);
      }
      pts.push([bx,by,1]);
      if(pts.length>1){
        const ribCol=boost?'#ffdd66':charged||vault?mint:cyan;
        c.save();
        for(let i=1;i<pts.length;i++){
          const [x0,y0,u0]=pts[i-1],[x1,y1,u1]=pts[i];
          const w0=u0*20,w1=u1*20;
          c.globalAlpha=u1*.36;
          poly(ribCol,x0-w0,y0,x0+w0,y0,x1+w1,y1,x1-w1,y1);
          c.globalAlpha=u1*.72;
          line('#e8ffff',Math.max(1,u1*6),x0,y0,x1,y1);
        }
        c.restore();
      }
    }
    if(!out){
      const shadowY=py(z,rise(z));
      acGlow(c,bx,shadowY,46,boost?'#ffdd6648':charged?'#64ffba4c':'#3cebff42');
      disc(bx,shadowY,Math.max(12,26-h*1.4),'#020516a8',Math.max(3,6-h*.35));
      if(shock){
        const u=(t-shock.t)/.40;
        c.save();c.globalAlpha=1-u;
        for(let i=0;i<2;i++)disc(px(shock.x,z),py(z),24+u*(119+i*80),null,8+u*(36+i*23),mint,5-i*2);
        c.restore()
      }
      if(vault||charged){
        const a=charged?mint:'#afffe8';
        disc(bx,py(z),25,null,8,a,2.5);
        disc(bx,by,31,'#64ffba33',31,a,2);
        if(charged)for(let j=0;j<6;j++){
          const ph=t*9+j*Math.PI/3;
          disc(bx+38*Math.cos(ph),by+38*Math.sin(ph),4,mint)
        }
      }
      if(jump)disc(bx,py(z),27,null,9,Math.abs(edge-jump.off)<=2.45?gold:cyan,3)
    }
    // Glowing neon chrome sphere with rolling latitude/meridian bands & specular reflections.
    acGlow(c,bx,by,50,boost?'#ffdd6655':charged?'#64ffba55':'#38e8ff55');
    const ball=c.createRadialGradient(bx-8,by-11,2,bx,by,24);
    ball.addColorStop(0,'#f6ffff');ball.addColorStop(.32,boost?'#ffe885':'#5ae3ff');ball.addColorStop(.74,boost?'#ea7f1b':'#1375f5');ball.addColorStop(1,'#073b9e');
    disc(bx,by,23.5,ball,23.5,boost?gold:cyan,2.2);
    c.save();c.beginPath();c.arc(bx,by,22.8,0,Math.PI*2);c.clip();c.translate(bx,by);c.rotate(-vx*.024);
    for(let i=0;i<3;i++)disc(0,Math.sin(z*.78+i*2.094)*23,24,null,5.2,'#d4ffff8c',2);
    for(let i=0;i<2;i++)disc(Math.sin(rollSpin+i*1.57)*22,0,5.5,null,24,'#a8f8ff58',1.6);
    // Bottom track-bounce neon reflection & top-left crisp chrome crescent highlight.
    const bounceG=c.createLinearGradient(0,6,0,24);
    bounceG.addColorStop(0,'rgba(0,0,0,0)');bounceG.addColorStop(1,boost?'#ffda6199':glow+'88');
    rect(-24,6,48,18,bounceG);
    disc(-8,-10,7.5,'#ffffffaa',4.5);
    disc(-11,-12,3,'#ffffff');
    c.restore();
    if(guard||impact){
      const r=31+Math.sin(t*8)*1.8+(impact ? .37-impact : 0)*63;
      disc(bx,by,r,'#51f8ff28',r,cyan,2);
      c.save();c.setLineDash([6,7]);disc(bx,by,r+5,null,r+5,'#ffffffbb',1.5);c.restore()
    }
    if(crash)disc(bx,by,25+out*45,'#ff688529',25+out*45,'#ff7b93',2);
    c.restore();
    // HUD
    rr(c,22,20,148,48,14,'#080d27d6','#50f3ff44',1.4);txt(c,race?Math.ceil(finish-z)+' m left':Math.floor(z)+' m',96,45,race?19:23,'#fff');
    if(race){
      rr(c,768,88,170,39,12,'#080d27d6',gold+'55',1.3);
      txt(c,t.toFixed(2)+' s   '+perfect+'/6',853,108,17,gold)
    }
    const approach=jump||jumps.find(o=>o.z>=z&&o.z-z<speed*1.42);
    const block=objects.find(o=>barrier(o)&&!o.done&&o.z>z&&o.z-z<Math.max(42,speed*1.22));
    const frac=block?(block.z-z)/span():9;
    const ready=!jump&&!vault&&!rampAhead();
    const launch=ready&&frac>=.27&&frac<=.76;
    if(!out){
      const color=charged||launch?mint:ready?'#d3fffa':'#848faf';
      rr(c,739,416,192,98,21,'#050c23d9');
      rr(c,744,421,182,88,17,charged||launch?'#64ffba':ready?'#1b4c5d':'#17263e');
      const ink=charged||launch?'#042844':color;
      txt(c,charged?'SLAM':vault?'AIR':jump||!ready?'RAMP':'VAULT',835,455,27,ink);
      txt(c,charged?'TAP AGAIN':'SPACE / TAP',835,486,15,ink)
    }
    if(charged&&!out){
      rr(c,351,463,258,62,15,'#070e2de6');
      txt(c,'SLAM FOR BOOST',480,482,18,mint);
      rr(c,372,499,Math.max(3,216*(1-(t-charged.caught)/charged.window)),10,5,mint)
    }else if(block&&!jump&&!out&&(ready||vault)){
      rr(c,351,463,258,62,15,'#070e2de6');
      txt(c,vault?'AIM FOR PRISM':launch?'VAULT NOW':frac<.27?'DODGE':'VAULT ON GREEN',480,481,16,launch?mint:'#fff');
      rr(c,372,499,216,10,5,'#59688e');
      rr(c,372+216*(1-.76/1.5),499,216*.49/1.5,10,5,mint);
      disc(372+216*clamp(1-frac/1.5,0,1),504,8,'#fff',8,'#101844',3)
    }else if(approach&&!out){
      rr(c,351,463,258,62,15,'#070e2de6');
      txt(c,!jump?'GOLD TAKEOFF':jump.clean?'LAND FOR BOOST':'GOLD LANDING',480,481,16,gold);
      rr(c,372,499,216,10,5,'#59688e');
      rr(c,480+(approach.off-2.45)*12,499,58.8,10,5,gold);
      disc(480+clamp(edge,-9,9)*12,504,8,'#fff',8,'#101844',3)
    }
    rr(c,355,18,250,51,13,'#080d27cc',milestoneFlash>0?gold:glow+'44',1.4);
    txt(c,String(segment+1).padStart(2,'0')+'  /  '+name,480,38,16,'#fff');
    rr(c,377,53,206,5,3,'#ffffff2e');rr(c,377,53,Math.max(4,(z-segment*400)/400*206),5,3,glow);
    if(milestoneFlash>0){
      c.save();c.globalAlpha=clamp(milestoneFlash*2,0,1);
      rr(c,402,76,156,28,10,'#08102ce0',gold,1.5);
      txt(c,'✓  '+milestoneLabel,480,91,14,gold);
      c.restore();
    }
    rr(c,22,76,148,34,12,'#080d27cc',guard?cyan:'#ffffff24',1.3);
    for(let i=0;i<2;i++){
      const color=guard?cyan:rings>i?gold:'#ffffff4a';
      disc(42+i*22,93,7,null,7,color,3)
    }
    txt(c,guard?'READY':'SHIELD',118,93,14,guard?cyan:'#dfebff');
    // Crisp Combo / Streak HUD Pill
    if(streak>0||chain>0||near>0){
      const comboCol=streak>0?mint:chain>0?gold:cyan;
      const comboTxt=streak>0?'SLAM  ×'+streak:chain>0?'RAMP  ×'+chain:'NEAR  ×'+near;
      rr(c,22,118,148,32,11,'#080d27cc',comboCol+(closePulse>0?'ff':'88'),1.5);
      txt(c,comboTxt,96,135,14,comboCol,'center',800);
    }
    if(boost)rr(c,782,75,146*boost/1.85,6,3,gold);
    rr(c,768,20,170,48,14,'#080d27d6',boost?gold:cyan+'66',1.4);txt(c,Math.round(speed*3.6)+' km/h',853,45,22,boost?gold:cyan);
  }
  return {draw,update,pointer(type,a,b){
    if(type==='down'&&a>=716&&b>=394){action();return}
    if(type==='down'||(type==='move'&&steer))steer=a<480?-1:1;
    if(type==='down'){side=steer;hold=.075}
    if(type==='up')steer=0
  },key(k){
    if(k==='Space')action();
    if(['ArrowRight','KeyD','ArrowLeft','KeyA'].includes(k)){
      side=k==='ArrowRight'||k==='KeyD'?1:-1;hold=.067
    }
  }};
}

// === pulse ===
function pulse(g){
  const c=g.ctx,{grad,rect,poly,line,disc}=motionArt(c);
  const levels=[
    'x..x..X...b..x..p...X..b..x..X...p...b..X..x..X..p...x..X..b..p....',
    'x.X..b..X..p...T..bB..x..b..X.x..p...bB..X..T..p...b..X.x..bB..T..p....',
    'X..T..X.x..bB..p...T..b..X.X..bB..x.X..T..p...X.X..bB..T..X.x..bB..p...T..X.X..p....',
    'x..L...X..H....p...T..L.L...bB..p...H..L...X.x..L...p...bB..L.H....T..L.L.L...p....'
  ];
  const mode=g.mode||0,beat=170,floor=424,speed=[312,344,376,336][mode],rate=speed/320;
  const finish=620+levels[mode].length*beat;
  const aqua='#65ffed',coral='#ff576c',gold='#ffdd67';
  const hazards=[],ledges=[],pads=[],waves=[],marks=[],lifts=[];
  [...levels[mode]].forEach((s,i)=>{
    if(s==='.')return;
    const pos=620+i*beat;
    if(s==='p'){
      pads.push(pos);
      for(let n=0;n<5;n++)hazards.push(pos+62+n*39);
      waves.push({x:pos+142,y:floor-248});
      return;
    }
    // A lift spans two or three beats. Adjacent lifts share a single jump.
    if(s==='L'||s==='H'){
      const span=s==='L'?2:3,next=levels[mode][i+span];
      const linked=levels[mode][i-2]==='L'||levels[mode][i-3]==='H';
      const count=span===2?9:14,exit=pos+(span-1)*beat;
      const lift={x:pos-38,w:exit-pos+85,y:floor-66,exit,start:null};
      ledges.push(lift);lifts.push(lift);
      for(let n=0;n<count+(next==='L'||next==='H'?0:1);n++)
        hazards.push(pos-39+n*span*beat/count);
      if(!linked){
        marks.push([pos-103,floor]);
        waves.push({x:pos,y:floor-141})
      }
      marks.push([exit,floor-150,lift]);
      waves.push({x:exit+106,y:floor-291});
      return
    }
    const height=s==='b'?69:s==='B'?138:0;
    if(height)ledges.push({x:pos-66,y:floor-height,w:175});
    const count=height?3:s==='x'?1:s==='X'?2:3;
    for(let j=0;j<count;j++)hazards.push(pos+(j-(count-1)/2)*39);
    marks.push([pos-103,floor-(s==='B'?69:0)]);
    waves.push({x:pos,y:floor-141-(s==='B'?69:0)});
  });
  // A pad always has an open landing strip. Record the score here so retries can't farm signals.
  const gates=pads.slice(0,-1).map(p=>p+310);
  // Each section offers a second path. Its pickups replace the skipped
  // ground signals, so the circuit total stays the same on either route.
  const pink='#ff8dea',roof=117,portals=[];
  let route=null,routesDone=0;
  for(const [section,pad] of pads.entries()){
    const start=waves.find(w=>w.x>(section?pads[section-1]+300:0)).x;
    const end=pad-214;
    const skipped=waves.filter(w=>w.x>start&&w.x<pad);
    const room=end-158-(start+450);
    const n=Math.min(skipped.length,1+Math.floor(room/310));
    const hurdles=[];
    for(let k=0;k<n;k++){
      const pos=start+450+(n===1?room/2:room*k/(n-1));
      const count=1+(k+section+mode)%Math.min(3,mode+2);
      const value=Math.floor((k+1)*skipped.length/n)-Math.floor(k*skipped.length/n);
      hurdles.push({x:pos,count,value,got:false});
    }
    portals.push({start,end,hurdles,pad});
  }
  const eqPeaks=Array.from({length:32},()=>18);
  let sparks=[],sparkTimer=0,squash=0,squashDir=0,flipFlash=0;
  function addSparks(sx,sy,col,n,vyBase=-70){
    for(let i=0;i<n&&sparks.length<70;i++){
      sparks.push({x:sx,y:sy,vx:-140-Math.random()*140,vy:vyBase+(Math.random()-.5)*110,r:2+Math.random()*3.2,life:.22+Math.random()*.2,max:.42,col});
    }
  }
  function flip(){
    if(route||ground||dead||y>floor-64)return false;
    const gate=portals.find(q=>x>=q.start-56&&x<=q.start+39);
    if(!gate)return false;
    route=gate;dy=-235;jump=coyote=0;flipFlash=.35;squash=.16;squashDir=-1;
    g.hitstop?.(.028);g.flash?.(pink,.18);g.ring?.(193,y-19,pink,110);
    g.chord?.([67,74,79],.2,'triangle',.28);
    g.burst(193,y-19,pink,18);g.fx('clear');
    return true;
  }
  function crash(){
    dead=.28;best=Math.max(best,Math.floor(100*x/finish));
    g.hitstop?.(.055);g.flash?.(coral,.34);g.ring?.(193,y-19,coral,128);
    g.burst(193,y-19,coral,28);g.shake(6.5);g.fx('boom')
  }
  function invert(step){
    const q=route;
    if(x>=q.end){
      route=null;routesDone++;dy=0;jump=coyote=0;ground=false;flipFlash=.28;
      g.ring?.(193,y-19,aqua,125);g.flash?.(aqua,.16);
      g.chord?.([72,76,79,84],.28,'triangle',.3);
      g.burst(193,y-19,aqua,18);g.fx('clear');
      const perfect=q.hurdles.every(h=>h.got);
      if(perfect)g.medal(1);
      if(routesDone===4)g.medal(2);
      const bonus=perfect?120:50;
      points+=bonus;g.popup(193,95,(perfect?'PERFECT':'FLIP')+' +'+bonus,pink);
      return
    }
    if(ground&&(jump||g.down('Space')||g.down('ArrowUp')||g.down('KeyW')||pointerHeld)){
      dy=750;ground=false;jump=0;squash=.14;squashDir=-1;
      g.fx('jump');g.note?.(74,.07,'triangle',.18);g.burst(193,roof,pink,7);
    }
    dy-=2200*step;y+=dy*step;
    if(y<=roof+38){
      if(dy< -250){g.burst(193,roof,pink,8);squash=.14;squashDir=1;addSparks(x-16,roof+4,pink,5,90)}
      y=roof+38;dy=0;ground=true
    }
    for(const h of q.hurdles){
      const dx=Math.abs(h.x-x);
      if(dx>78)continue;
      for(let j=0;j<h.count;j++){
        const dist=Math.abs(h.x+(j-(h.count-1)*.5)*39-x);
        if(dist<30&&y-38<roof+34-Math.max(0,dist-12)*2.12){crash();return}
      }
      if(!h.got&&Math.hypot(dx,y-19-(roof+141))<33){
        h.got=true;chain+=h.value;points+=40*h.value;g.medal(0);
        g.ring?.(193,y-19,pink,68);g.note?.(74+(chain%8)*2,.13,'triangle',.26);
        g.fx('score');g.popup(125,y-65,'+'+40*h.value,pink);g.burst(193,y-19,pink,11)
      }
    }
  }
  let save={x:0,points:0,chain:0,gate:0,routesDone:0},notice=0;
  const sky=Array.from({length:94},()=>[rand(0,960),rand(50,328),rand(.5,2)]);
  const ridge=Array.from({length:24},(_,i)=>[i*79,rand(.2,1)]);
  let t=0,attempt=1,best=0,pointerHeld=false,jump=0,dead=0,points=0,trail=[],chain=0;
  let x=0,y=floor,dy=0,rot=0,ground=true,coyote=.06,flash=0,last=0;
  function reset(){
    x=save.x;y=floor;dy=0;rot=0;ground=true;coyote=.06;dead=0;trail=[];sparks=[];jump=0;squash=0;flipFlash=0;
    routesDone=save.routesDone;route=null;
    for(const q of portals)if(q.start>x)for(const h of q.hurdles)h.got=false;
    points=save.points;chain=save.chain;last=x;notice=0;flash=0;
    waves.forEach(o=>{if(o.x>=x)o.got=false});
    for(const lift of lifts){lift.y=floor-66;lift.start=null}
    attempt++;g.score(Math.floor(x*.05)+points);
  }
  function update(dt){
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(route?-280:280)*dt;
      if((p.life-=dt)<=0)sparks.splice(i,1);
    }
    if(dead){dead-=dt;if(dead<=0)reset();return}
    t+=dt;notice=Math.max(0,notice-dt);squash=Math.max(0,squash-dt);flipFlash=Math.max(0,flipFlash-dt);
    const step=dt*rate;
    jump=Math.max(0,jump-step);flash=Math.max(0,flash-dt);
    const prevX=x;
    x+=step*320;
    // Track motion by distance so checkpoint retries reproduce the same arc.
    for(const b of lifts){
      if(b.start===null||b.y===floor-150)continue;
      const old=b.y,k=clamp((x-b.start)/Math.max(34,b.exit-22-b.start),0,1);
      b.y=floor-66-84*k*k*(3-2*k);
      if(ground&&y===old&&x<b.x+b.w+14)y=b.y
    }
    if(route){
      invert(step);
      if(dead)return
    }else{
    const prevY=y;
    if(ground)coyote=.062;else coyote=Math.max(0,coyote-step);
    if(coyote>0&&!pads.some(p=>x<=p+4&&p-x<225)&&(jump||g.down('Space')||g.down('ArrowUp')||g.down('KeyW')||pointerHeld)){
      dy=-750;ground=false;jump=0;coyote=0;squash=.14;squashDir=-1;
      g.fx('jump');g.note?.(62,.07,'triangle',.18);g.burst(189,y,aqua,6);
      addSparks(x-12,y-2,aqua,4,-90);
    }
    dy+=2200*step;y+=dy*step;ground=false;
    if(dy>=0){
      let top=floor;
      for(const b of ledges)if(x+14>b.x&&x-14<b.x+b.w&&prevY<=b.y+.1&&y>=b.y)top=Math.min(top,b.y);
      if(y>=top){
        y=top;ground=true;
        for(const b of lifts){
          if(b.start===null&&x+14>b.x&&x-14<b.x+b.w&&top===b.y){
            b.start=x;g.burst(193,y,'#f0abff',12);g.ring?.(193,y,'#f0abff',68);g.note?.(67,.12,'triangle',.22);g.fx('hit')
          }
        }
        if(dy>250){g.burst(191,y,aqua,7);squash=.14;squashDir=1;addSparks(x-14,y-2,aqua,5,-75)}
        dy=0;
      }
    }
    for(const p of pads){
      if(prevX<p&&x>=p&&y>floor-8){
        dy=-1010;ground=false;coyote=0;squash=.16;squashDir=-1;
        g.ring?.(191,y,gold,95);g.flash?.(gold,.14);g.chord?.([69,76,81],.2,'triangle',.26);
        g.fx('jump');g.burst(191,y,gold,17);flash=.2;
      }
    }
    }
    if(!ground)rot+=step*9.26*(route?-1:1);
    else rot+=(Math.round(rot/(Math.PI*.5))*Math.PI*.5-rot)*Math.min(1,step*32);
    // Continuous Geometry Dash ground-slide friction sparks & airborne particle trail.
    if((sparkTimer-=dt)<=0){
      if(ground){
        addSparks(x-17,route?roof+3:y-2,route?pink:aqua,1,route?55:-55);
        sparkTimer=.026;
      }else{
        addSparks(x-16,y-19,route?pink:aqua,1,route?-20:20);
        sparkTimer=.04;
      }
    }
    if(x-last>=7){trail.push([x,y,rot]);if(trail.length>18)trail.shift();last=x}
    for(const p of hazards){
      const dx=Math.abs(p-x);
      if(dx>30)continue;
      const peak=38-Math.max(0,dx-12)*2.12;
      if(y>floor-peak+4){
        crash();return
      }
    }
    for(const w of waves){
      if((route&&w.x>route.start)||w.got||w.x<x-40||w.x>x+40)continue;
      if(Math.hypot(x-w.x,y-19-w.y)<33){
        w.got=true;chain++;points+=20;
        g.ring?.(190,y-22,gold,58);g.note?.(72+(chain%8)*2,.12,'triangle',.24);
        g.fx('score');g.popup(137,y-52,'+20',gold);g.burst(190,y-22,gold,9);
      }
    }
    if(save.gate<gates.length&&x>=gates[save.gate]){
      save={x:gates[save.gate],points,chain,routesDone,gate:save.gate+1};notice=1.16;
      g.ring?.(193,321,aqua,145);g.flash?.(aqua,.16);g.chord?.([64,68,71,76],.28,'triangle',.28);
      g.fx('clear');g.burst(193,321,aqua,23);
    }
    const clean=x>=finish&&attempt===1;
    g.score(Math.floor(Math.min(x,finish)*.05)+points+(clean?250:0));
    if(x>=finish){
      g.fx('clear');g.chord?.([60,64,67,72,76],.45,'triangle',.32);g.flash?.(aqua,.25);
      g.over('Circuit complete',chain+' / '+waves.length+' signals  •  '+(clean?'Flawless +250':attempt+' attempts'))
    }
  }
  function drawRoute(cam){
    for(const q of portals){
      const a=q.start-cam,b=q.end-cam,live=q===route;
      if(!live&&(a<137||a>1040))continue;
      if(!live){
        const lit=x>=q.start-56&&x<=q.start+39&&!ground;
        const cy=floor-141;
        c.save();c.translate(a,cy);c.rotate(t*2.6);
        disc(0,0,40+Math.sin(t*9)*3,'#ff6ef918');
        disc(0,0,32,'#270c5922',32,pink,3);
        for(let j=0;j<4;j++){
          c.rotate(Math.PI/2);line(lit?'#fff':pink,3,-9,-37,9,-37);
        }
        c.restore();
        for(let j=0;j<3;j++){
          const v=cy-48-j*16-(t*40%16);
          line(pink,3,a-9,v,a,v-7,a+9,v)
        }
        rr(c,a-68,cy-145,136,34,10,lit?pink:'#231442',pink,2);
        txt(c,'TAP AGAIN',a,cy-127,18,lit?'#231442':'#fff');
      }
      const left=live?0:a+56,right=Math.min(b,1000);
      if(right<=left)continue;
      c.save();
      if(!live)c.globalAlpha=.65;
      rr(c,left,roof-27,right-left,27,7,'#29164d',pink,2);
      for(let u=a+70;u<right-12;u+=31)if(u>0)
        line('#eb7cda',2,u,roof-19,u+7,roof-13,u,roof-7);
      rect(left,roof-4,right-left,5,'#ffc3f1');
      if(live){
        const roofGlow=c.createLinearGradient(0,roof,0,roof+26);
        roofGlow.addColorStop(0,'#ff8dea48');roofGlow.addColorStop(1,'#ff8dea00');
        rect(left,roof,right-left,26,roofGlow);
      }
      if(b<1000){
        for(let j=0;j<3;j++){
          const v=roof+32+j*18+t*46%18;
          line(aqua,4,b-13,v,b,v+10,b+13,v)
        }
        rr(c,b-38,roof-36,76,38,10,'#14244d',aqua,2);
        txt(c,'DROP',b,roof-16,17,aqua)
      }
      for(const h of q.hurdles){
        const u=h.x-cam;
        if(u< -75||u>1100)continue;
        for(let j=0;j<h.count;j++){
          const f=u+(j-(h.count-1)*.5)*39;
          poly(coral,f-19,roof,f,roof+41,f+19,roof);
          poly('#ac2a64',f,roof+36,f+17,roof+1,f,roof+1);
          line('#ffdfed',2,f-19,roof,f,roof+41,f+19,roof)
        }
        const ready=Math.abs(u-103-193)<30;
        rr(c,u-129,roof-28,52,26,8,ready?aqua:'#151333',aqua,1.5);
        line(ready?'#151333':aqua,3.5,u-113,roof-19,u-103,roof-10,u-93,roof-19);
        if(!h.got){
          const v=roof+141;
          disc(u,v,21,'#4c1747',21,pink,2);
          for(let j=-2;j<=2;j++){
            const k=12-Math.abs(j)*3;rr(c,u+j*5-1.6,v-k,3.2,k*2,2,pink)
          }
          if(h.value>1)txt(c,'×'+h.value,u+36,v,17,'#fff');
        }
      }
      c.restore();
    }
  }
  function draw(){
    const cam=x-193,beatPhase=(x/beat)%1,throb=Math.pow(1-beatPhase,2.6);
    const hues=[['#151139','#452997','#df639e'],['#0c233b','#175e91','#62d4db'],['#2e1035','#902458','#ff8b58'],['#11163a','#105373','#48ecb0']][mode];
    rect(0,0,960,540,grad(0,0,0,434,...hues));
    for(const [a,b,r] of sky)rect((a-x*.044%960+960)%960,b,r,r,'#f6e2ffad');
    const sx=706-x*.008;
    const tint=['#ff8ad3','#60fffa','#ffb060','#8affd7'][mode];
    const pulseAccent=route?pink:aqua;
    for(let i=0;i<4;i++){
      const a=1050-((t*175+i*330)%1260),b=76+i*35;
      line('#ffebff57',1.3,a,b,a+79,b-19);disc(a,b,1.6,'#fff8fb')
    }
    if(save.gate){
      const k=clamp((x-save.x)/355,0,1);
      c.save();c.globalAlpha=k*.31;
      rect(0,0,960,440,grad(0,0,0,430,'#151139',['#673bfc','#007594','#f76236'][(mode+save.gate)%3]));
      c.restore()
    }
    disc(sx,232,149+throb*16,tint+'18');
    disc(sx,232,109+throb*11,'#ffe7db24');
    disc(sx,232,94,grad(0,147,0,309,'#ffe7d2','#ffb482','#ff8fa1'));
    c.save();c.clip();
    for(let i=0;i<10;i++)rect(sx-95,200+i*11,190,1+i*.45,hues[1]+'95');
    c.restore();
    for(let i=0;i<28;i++){
      const a=(i*48+1344-x*.086%1344)%1344-98;
      const b=223+Math.sin(i*.84)*27+Math.cos(i*4.5)*17;
      const col=['#352464','#15345f','#5b244f','#144257'][mode];
      rect(a,b,39,196,col+'99');
      rect(a+28,b,11,196,'#0c114632');
      if(i%4===0){
        rect(a+8,b-16,24,16,col+'b8');line(tint,1,a+20,b-15,a+20,b-44);
        disc(a+20,b-44,1.8,Math.sin(t*6+i)>0?'#fff':tint)
      }
      for(let windows=0;windows<7;windows++)rect(a+5,b+5+windows*9,17,2,tint+'80')
    }
    for(let j=0;j<2;j++){
      const base=floor-91+j*64,shift=x*(j?.23:.13);
      const len=79*ridge.length;
      for(const [a,r] of ridge){
        const xx=(a-shift%len+len)%len-138;
        if(xx>1082)continue;
        const hh=34+r*116;
        const f=j?['#191848','#0e2547','#2b153d','#11283e'][mode]:['#372465','#154176','#55234e','#175866'][mode];
        const face=j?['#362773','#124065','#552457','#24415f'][mode]:['#784797','#33678a','#92426a','#2b8988'][mode];
        poly(f,xx-121,base+58,xx,base-hh*.67,xx+121,base+58);
        poly(face,xx,base-hh*.67,xx+48,base+58,xx+121,base+58);
        line(tint+'41',1.4,xx-121,base+58,xx,base-hh*.67,xx+121,base+58);
      }
      rect(0,base+55,960,100,j?'#1a133e':'#382a70');
    }
    // Crisp beat-synced background equalizer spectrum with peak-hold neon caps!
    const eqGrad=c.createLinearGradient(0,floor-130,0,floor);
    eqGrad.addColorStop(0,pulseAccent+'99');eqGrad.addColorStop(.55,tint+'55');eqGrad.addColorStop(1,'#140d3418');
    const barW=30;
    for(let i=0;i<32;i++){
      const xx=i*barW+4;
      const harmonic=.5+.5*Math.sin(i*.62+Math.floor(x/beat)*1.3+t*3.2)*Math.cos(i*.27-t*1.8);
      const targetH=16+harmonic*44+throb*(26+((i*7)%5)*9);
      eqPeaks[i]=Math.max(targetH,eqPeaks[i]-.55);
      rr(c,xx,floor-targetH,20,targetH,4,eqGrad);
      // Segmented equalizer LED ticks & glowing peak cap.
      rect(xx+2,floor-eqPeaks[i]-5,16,3,pulseAccent);
    }
    // Ground glow pulse aura rising upward off the floor on every beat.
    const groundAura=c.createLinearGradient(0,floor-34-throb*24,0,floor);
    groundAura.addColorStop(0,pulseAccent+'00');
    groundAura.addColorStop(1,pulseAccent+(throb>.4?'52':'26'));
    rect(0,floor-34-throb*24,960,34+throb*24,groundAura);
    // Floor with beat-pulsing neon perspective tiles.
    rect(0,floor,960,116,grad(0,floor,0,540,'#231e52','#0b0d25'));
    for(let i=0;i<14;i++){
      const xx=i*85-x%85;
      const tileLit=(i+Math.floor(x/85))%2===0;
      if(tileLit&&throb>.15){
        c.save();c.globalAlpha=throb*.18;
        poly(pulseAccent,xx,floor+4,xx+85,floor+4,xx+85+(xx+85-480)*.14,floor+54,xx+(xx-480)*.14,floor+54);
        c.restore();
      }
      line('#503d78',1.5,xx,floor,xx+(xx-480)*.2,540);
    }
    for(let j=0;j<4;j++)rect(0,floor+17+j*j*8,960,1,'#4d3b74');
    rect(0,floor,960,4,pulseAccent);
    rect(0,floor+4,960,7+throb*7,pulseAccent+(throb>.35?'66':'38'));
    // Classic Geometry Dash scrolling "ATTEMPT N" world banner at the start of every run!
    const bannerX=save.x+275-cam;
    if(bannerX>-220&&bannerX<1080){
      c.save();c.globalAlpha=clamp(1-Math.abs(bannerX-440)/520,.15,.92);
      txt(c,'ATTEMPT '+attempt,bannerX,245,42,'#ffffff','center',900);
      txt(c,['SIGNAL','FLUX','OVERDRIVE','SKYRAIL'][mode]+'  ·  '+Math.round(60*speed/beat)+' BPM',bannerX,282,15,tint,'center',700);
      c.restore();
    }
    for(const gate of gates){
      const xx=gate-cam;
      if(xx< -60||xx>1020)continue;
      const col=gate<=x?aqua:'#d8c5ff';
      rect(xx-15,147,30,floor-147,col+'28');
      for(let i=0;i<15;i++)rect(xx-1,158+((i*18+t*27)%252),2,8,col);
      rr(c,xx-27,119,54,34,8,'#201a46',col,2);
      line(col,3,xx-9,136,xx-2,143,xx+10,130);
      disc(xx,floor,29,col+'ab',5)
    }
    c.save();
    if(route)c.globalAlpha=.32;
    for(const p of hazards){
      const a=p-cam;
      if(a>989||a< -28)continue;
      poly(coral,a-19.5,floor,a,floor-41,a+19.5,floor);
      poly('#b8276a',a,floor-36,a+17,floor-1,a,floor-1);
      line('#ffd0bb',2,a-19,floor,a,floor-41,a+19,floor);
    }
    for(const b of ledges){
      const a=b.x-cam;
      if(a>960||a+b.w<0)continue;
      if(b.exit){
        const live=b.start!==null,col=live?'#ffe1ff':'#d69cff',top=floor-150;
        for(const u of [a+14,a+b.w-14]){
          line('#271748',8,u,top,u,floor-46);
          line('#ddacff',2,u,top,u,floor-46);
          disc(u,top,5,'#361d66',5,col,2);
          for(let j=0;j<3;j++){
            const v=top+((j*32+96-t*58%96)%96);
            line(col,2,u-5,v+5,u,v,u+5,v+5)
          }
        }
        rr(c,a,top,b.w,4,2,'#d999ff88');
        rr(c,a,b.y,b.w,36,7,'#301752',col,2);
        rr(c,a,b.y,b.w,6,3,col);
        for(let u=24;u<b.w-88;u+=24)
          line(live?aqua:col,3,a+u-6,b.y+24,a+u,b.y+17,a+u+6,b.y+24);
        continue
      }
      rr(c,a,b.y,b.w,22,5,'#242254',aqua,2);
      rr(c,a,b.y,b.w,6,3,aqua);
      for(let n=0;n<5;n++)line('#8ce8ff',2,a+17+n*27,b.y+11,a+13+n*27,b.y+17);
    }
    for(const [w,base,lift] of marks){
      const h=lift?lift.y:base;
      const xx=w-cam;
      if(xx< -30||xx>990)continue;
      const ready=Math.abs(w-x)<30;
      if(ready)disc(xx,h+20,36,'#65ffed2e',24);
      rr(c,xx-26,h+8,52,26,8,ready?aqua:'#0c1c36b6',aqua,1.4);
      line(ready?'#18395c':aqua,3.5,xx-10,h+25,xx,h+16,xx+10,h+25);
      if(w===marks[0][0]&&x<w-30){
        txt(c,'JUMP',xx,floor+55,15,aqua);
        line('#ffffff94',1.4,xx-43,floor+54,xx-30,floor+54,xx-36,floor+48);
        line('#ffffff94',1.4,xx-30,floor+54,xx-36,floor+60)
      }
    }
    for(const p of pads){
      const a=p-cam;
      if(a< -40||a>1000)continue;
      acGlow(c,a,floor-6,36,'#ffdd6755');
      rr(c,a-32,floor-10,64,12,6,gold);
      for(let n=0;n<2;n++)line(gold,5,a-16,floor-22-19*n,a,floor-32-19*n,a+16,floor-22-19*n);
    }
    for(const w of waves){
      const a=w.x-cam;
      if(w.got||a< -26||a>986||(route&&w.x<route.pad))continue;
      disc(a,w.y,18+throb*4,'#ffea8130',18+throb*4,'#ffeb9847',1.4);
      for(let n=-2;n<=2;n++){const h=11-Math.abs(n)*3;rr(c,a+n*5-1.6,w.y-h,3.2,h*2,1.5,gold)}
    }
    c.restore();
    drawRoute(cam);
    if(finish-cam<1000)for(let i=0;i<26;i++)rect(finish-cam+(i%2)*16,floor-i*16,16,16,'#fff');
    // Friction & airborne spark particles.
    for(const p of sparks){
      const alpha=clamp(p.life/p.max,0,1);
      c.save();c.globalAlpha=alpha;
      rect(p.x-cam-p.r*.5,p.y-p.r*.5,p.r,p.r,p.col);
      c.restore();
    }
    // Sleek glowing motion ribbon + ghost cube trail.
    if(trail.length>1){
      c.save();
      for(let i=1;i<trail.length;i++){
        const [x0,y0]=trail[i-1],[x1,y1]=trail[i],u=i/trail.length;
        c.globalAlpha=u*.32;
        line(pulseAccent,u*16,x0-cam,y0-19,x1-cam,y1-19);
        c.globalAlpha=u*.5;
        const r=3+u*10;
        rr(c,x1-cam-r,y1-19-r,r*2,r*2,4,route?'#ff94ec55':'#76ffed40');
      }
      c.restore();
    }
    // Iconic Geometry Dash rotating cube icon with beveled frame, expressive face & glass specular sheen!
    if(!dead){
      const sq=squash>0?Math.sin(squash/.15*Math.PI)*.18*squashDir:0;
      const sxScale=1+sq,syScale=1-sq;
      acGlow(c,193,y-19,44+throb*8,route?'#ff8dea66':'#65ffed5c');
      c.save();c.translate(193,y-19);c.scale(sxScale,syScale);c.rotate(rot);
      const faceGrad=c.createLinearGradient(-19,-19,19,19);
      if(route){faceGrad.addColorStop(0,'#ffc7f5');faceGrad.addColorStop(.5,pink);faceGrad.addColorStop(1,'#a832a8')}
      else{faceGrad.addColorStop(0,'#c6fff8');faceGrad.addColorStop(.5,aqua);faceGrad.addColorStop(1,'#1496b8')}
      rr(c,-19,-19,38,38,6,faceGrad,'#ffffff',2.2);
      rr(c,-14,-14,28,28,4,route?'#4a144a':'#0c3347',route?'#ffb8f2':'#98fff4',1.4);
      // Expressive neon icon face (twin eyes + determined visor bar)
      rr(c,-9,-8,6,7,2,'#ffffff');rr(c,3,-8,6,7,2,'#ffffff');
      rr(c,-7,-6,3,4,1,route?pink:aqua);rr(c,5,-6,3,4,1,route?pink:aqua);
      rr(c,-9,4,18,5,2,route?'#ffde66':gold);
      // Diagonal glass specular sheen across the upper-left corner
      poly('#ffffff58',-17,-17,6,-17,-17,6);
      poly('#ffffff30',10,-17,17,-17,-17,17,-17,10);
      c.restore();
    }
    // Top HUD: Attempt Counter + Live % Progress Bar + Best/BPM
    const pct=clamp(Math.floor(x/finish*100),0,100);
    rr(c,24,18,174,42,13,'#0b0e2bd8',pulseAccent+'66',1.5);
    disc(42,39,4.5+throb*2,pulseAccent);
    txt(c,'ATTEMPT  '+attempt,118,40,16,'#fff','center',800);
    rr(c,220,27,448,22,11,'#090b22d8','#ffffff28',1.4);
    const barFill=Math.max(8,444*clamp(x/finish,0,1));
    const progGrad=c.createLinearGradient(222,0,222+barFill,0);
    progGrad.addColorStop(0,route?'#c048c9':'#17b2d4');progGrad.addColorStop(1,pulseAccent);
    rr(c,222,29,barFill,18,9,progGrad);
    rr(c,224,31,Math.max(4,barFill-6),5,3,'#ffffff55');
    for(const p of gates){
      const a=222+444*p/finish;
      acPoly(c,p<=x?'#fff':tint,[a-6,38,a,28,a+6,38,a,48],'#111833',1.4)
    }
    if(best>pct){
      const a=222+444*best/100;
      line(coral,3,a,25,a,51)
    }
    rr(c,678,18,74,42,13,'#0b0e2bd8',pulseAccent+'88',1.5);
    txt(c,pct+'%',715,40,19,'#fff','center',800);
    rr(c,764,18,172,42,13,'#0b0e2bd8','#ffffff28',1.4);
    txt(c,best?'BEST '+Math.max(best,pct)+'%':Math.round(60*speed/beat)+' BPM',850,40,16,'#ede0ff','center',700);
    if(notice>0){
      c.save();c.globalAlpha=clamp(notice*4,0,1);
      rr(c,382,74,196,37,12,'#0c1c36e6',aqua,1.8);
      txt(c,'CHECKPOINT  '+save.gate,480,93,17,aqua);c.restore()
    }
    rr(c,27,484,184,36,10,'#0b0d27cc');
    for(let i=-2;i<=2;i++){
      const h=10-Math.abs(i)*3;rect(48+i*4,502-h,2.5,h*2,gold)
    }
    txt(c,'SIGNALS   '+chain+' / '+waves.length,133,503,15,gold);
    if(route||routesDone){
      rr(c,345,484,265,36,10,'#0b0d27cc',pink+'55',1.2);
      const label=route?'CEILING  '+route.hurdles.filter(h=>h.got).length+' / '+route.hurdles.length:'FLIP ROUTES  '+routesDone+' / 4';
      txt(c,label,478,503,17,pink);
    }
    if(attempt===1)txt(c,'FLAWLESS BONUS  +250',927,503,15,'#eee5ff','right');
    if(flash)rect(0,0,960,540,'#ffdc6710');
    if(flipFlash>0)rect(0,0,960,540,'rgba(255,141,234,'+(flipFlash*.18)+')');
  }
  function queueJump(){
    if(flip())return;
    jump=marks.some(([w,h])=>h===floor-69&&Math.abs(w-x)<34)?.235:.1
  }
  return {draw,update,cancel(){pointerHeld=false;jump=0},key(k){if(k==='Space'||k==='ArrowUp'||k==='KeyW')queueJump()},pointer(type){if(type==='down'){pointerHeld=true;queueJump()}else if(type==='up')pointerHeld=false}};
}

// === snake ===
function snake(g){
  const c=g.ctx, cols=36,rows=18,x0=48,y0=72,cell=24,ww=cols*cell,hh=rows*cell;
  const garden=g.mode===3, portal=g.mode===2, base=g.mode===1?12:7.5, keys={
    ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
    ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]
  };
  let body=Array.from({length:7},(_,i)=>[12-i,9]), prevTail=[5,9],food=[18,9];
  let dir=[1,0],turns=[],clock=0,progress=0,score=0,count=0,combo=0,windowLeft=0,press;
  let bloom=null,chill=0,span=3.25,hedges=new Set(),shift=0;
  const id=([x,y])=>x+y*cols;
  let gem=[16,11],shield=false,loops=0,readyAt=0,streak=0;
  let echo=body.slice(),flash=0,rescue=0,regrow=0,ring=[],ended=false;
  let goldenApple=null,chomp=0,headAngle=0,bulges=[],applePop=0;
  const cyan='#67eeff',pos=([x,y])=>[x0+(x+.5)*cell,y0+(y+.5)*cell];
  function feats(){if(loops>=2&&count>=5)g.medal(2)}
  // Leave a clear orbit around the diamond, even when the hedges change.
  function seed(){
    if(count<readyAt)return;
    const spots=[],open=[];
    const clear=(x,y)=>{
      if(x<2||x>=cols-2||y<2||y>=rows-2)return false;
      for(let a=x-1;a<=x+1;a++)for(let b=y-1;b<=y+1;b++)if(hedges.has(id([a,b])))return false;
      return true
    };
    if(gem&&clear(...gem))return;
    gem=null;
    const used=new Set([...body,food,...(bloom?[bloom]:[]),...(goldenApple?[[goldenApple.x,goldenApple.y]]:[])].map(id));
    for(let y=2;y<rows-2;y++)for(let x=2;x<cols-2;x++){
      if(!clear(x,y)||used.has(id([x,y])))continue;
      const d=Math.abs(body[0][0]-x)+Math.abs(body[0][1]-y);
      open.push([x,y]);
      if(d>=6&&d<=13)spots.push([x,y])
    }
    const pool=spots.length?spots:open;
    if(pool.length)gem=pool[Math.floor(gameRoll()*pool.length)]
  }
  // Unroll portal seams first. A trip straight around the world isn't a loop.
  function orbit(p){
    if(!gem||flash>0)return;
    let stop=echo.findIndex(a=>id(a)===id(p));
    if(stop<7)return;
    let x=p[0],y=p[1],path=[p];
    for(let i=0;i<=stop;i++){
      const [a,b]=echo[i];
      x+=acMod(a-x+1,cols)-1;y+=acMod(b-y+1,rows)-1;
      path.push([x,y])
    }
    if(x!==p[0]||y!==p[1])return;
    for(let u of [-cols,0,cols])for(let v of [-rows,0,rows]){
      const gx=gem[0]+u,gy=gem[1]+v;
      let inside=false;
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i];
        if(a===gx&&b===gy){inside=false;break}
        if(a>gx&&(b>gy)!==(path[i-1][1]>gy))inside=!inside
      }
      if(!inside)continue;
      const [px,py]=pos(gem);
      g.popup(px,py-12,shield?'+100  ORBIT':'+100  SHIELD',cyan);
      shield=true;flash=.65;ring=path;loops++;score+=100;
      g.score(score);g.burst(px,py,cyan,22);g.ring?.(px,py,cyan,95);
      g.chord?.([67,74,79],.24,'triangle',.28);g.fx('score');feats();
      gem=null;readyAt=count+2;echo=[];return
    }
  }
  function speed(){if(rescue>0)return Math.min(5,base*.57);return Math.min(base+count*(garden ? .16 : .24),garden?11:base*1.76)*(chill>0 ? .68 : 1)}
  // Each template sits in one quadrant. Leave turning lanes between mirrored plots.
  function plant(){
    const season=Math.floor(count/4),occupied=new Set(body.map(id));
    const plots=[
      [[5,4,6,1],[5,5,1,2],[14,3,1,3]],
      [[4,3,1,5],[9,2,1,4],[10,5,3,1],[15,6,2,1]],
      [[3,3,5,1],[7,4,1,2],[11,6,6,1],[12,2,1,2]],
      [[3,6,5,1],[7,2,1,2],[11,3,6,1],[11,4,1,4],[15,7,2,1]]
    ];
    hedges.clear();shift=.65;
    for(const [x,y,w,h] of plots[season%4])for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)
      for(const u of [a,cols-1-a])for(const v of [b,rows-1-b]){
        const k=id([u,v]);
        if(!occupied.has(k)&&Math.abs(body[0][0]-u)+Math.abs(body[0][1]-v)>6)hedges.add(k)
      }
    if(goldenApple&&hedges.has(id([goldenApple.x,goldenApple.y])))goldenApple=null;
  }
  if(garden)plant();
  // Measure legal routes around the current snake. Prefer open spots in combo range.
  function scatter(){
    const used=new Set(body.map(id)),seen=new Set([...used,...hedges]);
    if(goldenApple)seen.add(id([goldenApple.x,goldenApple.y]));
    const q=[[...body[0],0]],open=[],near=[];
    for(let i=0;i<q.length;i++){
      const [a,b,d]=q[i];
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        let x=a+dx,y=b+dy;
        if(portal){x=acMod(x,cols);y=acMod(y,rows)}
        if(x<0||x>=cols||y<0||y>=rows)continue;
        const k=id([x,y]);
        if(seen.has(k))continue;
        seen.add(k);q.push([x,y,d+1]);
        if(d>=4&&x&&y&&x<cols-1&&y<rows-1){
          open.push([x,y]);
          if(d+1<=Math.floor(speed()*2.6))near.push([x,y])
        }
      }
    }
    const pick=a=>a[Math.floor(gameRoll()*a.length)];
    let pool=near.length&&gameRoll()<.7?near:open;
    if(!pool.length)pool=q.slice(1).map(([x,y])=>[x,y]);
    // In a tail chase the only legal move may be onto the vacating tail.
    if(!pool.length)for(let k=0;k<cols*rows;k++)if(!used.has(k)&&!hedges.has(k))pool.push([k%cols,Math.floor(k/cols)]);
    if(!pool.length){g.over('Grid complete','All '+count+' apples collected');return}
    const away=pool.filter(a=>!gem||id(a)!==id(gem));
    food=pick(away.length?away:pool);applePop=.24;bloom=null;
    if(gem&&id(food)===id(gem))gem=null;
    if(garden){
      const buds=near.filter(([x,y])=>(!gem||id([x,y])!==id(gem))&&Math.abs(x-food[0])+Math.abs(y-food[1])>=4);
      if(buds.length)bloom=pick(buds)
    }
    // Spawn a timed Golden Bonus Apple every 4th apple eaten!
    if(count>0&&count%4===0&&!goldenApple){
      const gPool=(near.length?near:open).filter(([x,y])=>(!gem||id([x,y])!==id(gem))&&(!bloom||id([x,y])!==id(bloom))&&Math.abs(x-food[0])+Math.abs(y-food[1])>=4);
      if(gPool.length){
        const [gx,gy]=pick(gPool);
        goldenApple={x:gx,y:gy,ttl:8.5,maxTtl:8.5,pop:.26};
        g.ring?.(x0+(gx+.5)*cell,y0+(gy+.5)*cell,'#ffe46b',56);
        g.note?.(81,.12,'sine',.2);
      }
    }
    seed()
  }
  function flower(){
    const gold=count%2===1,[a,b]=bloom;
    bloom=null;chomp=.22;
    combo=gold?Math.min(5,(windowLeft>0?combo:1)+2):Math.max(1,windowLeft>0?combo:1);
    if(!windowLeft)streak=0;
    if(!gold)chill=6;
    windowLeft=span=5;
    const x=x0+(a+.5)*cell,y=y0+(b+.5)*cell,color=gold?'#ffe375':'#85dcff';
    g.ring?.(x,y,color,66);g.note?.(gold?79:72,.15,'triangle',.26);
    g.burst(x,y,color,16);g.popup(x,y-12,gold?'×'+combo+' COMBO':'CHILL 6s',color);g.fx('score')
  }
  function collectGolden(){
    const {x,y}=goldenApple;
    goldenApple=null;chomp=.3;bulges.push(0);
    combo=windowLeft>0?Math.min(5,combo+1):Math.max(1,combo);
    windowLeft=span=5;
    const pts=Math.max(50,combo*(g.mode===1?60:30));
    score+=pts;g.score(score);g.fx('clear');
    const px=x0+(x+.5)*cell,py=y0+(y+.5)*cell;
    g.ring?.(px,py,'#ffe46b',88);g.flash?.('#ffe46b',.15);
    g.chord?.([72,76,79,84],.26,'triangle',.3);
    g.burst(px,py,'#ffe46b',22);g.popup(px,py-14,'GOLDEN  +'+pts,'#ffe46b');
  }
  function turn(v){
    if(!v||turns.length>=2)return;
    const last=turns[turns.length-1]||dir;
    if(v[0]*last[0]+v[1]*last[1]===0)turns.push(v)
  }
  function next(){
    dir=turns.shift()||dir;
    let x=body[0][0]+dir[0],y=body[0][1]+dir[1];
    if(portal){x=acMod(x,cols);y=acMod(y,rows)}
    let eat=(x===food[0]&&y===food[1])||(goldenApple&&x===goldenApple.x&&y===goldenApple.y);
    if(x<0||x>=cols||y<0||y>=rows||hedges.has(id([x,y]))||body.some(([bx,by],i)=>bx===x&&by===y&&(eat||i<body.length-1))){
      if(shield){
        // Shed in place and reverse into the lane we just cleared.
        const head=body[0],[px,py]=pos(head);
        shield=false;rescue=2;regrow=5;turns=[];bulges=[];
        dir=[body[1][0]-head[0],body[1][1]-head[1]];
        if(Math.abs(dir[0])>1)dir[0]=-Math.sign(dir[0]);
        if(Math.abs(dir[1])>1)dir[1]=-Math.sign(dir[1]);
        body=[head,head];prevTail=head;echo=[head];
        headAngle=Math.atan2(dir[1],dir[0]);
        g.hitstop?.(.04);g.flash?.(cyan,.24);g.ring?.(px,py,cyan,115);
        g.burst(px,py,cyan,22);g.popup(px,py-16,'SHED  •  SLOW 2s',cyan);
        g.shake(4);g.fx('score');g.medal(1);return
      }
      ended=true;g.shake(7);g.hitstop?.(.055);g.flash?.('#ff5370',.3);
      const hx=x0+cell*(body[0][0]+.5),hy=y0+cell*(body[0][1]+.5);
      g.ring?.(hx,hy,'#ff5d87',95);g.burst(hx,hy,'#30ffc6',24);
      progress=1;g.over(garden&&hedges.has(id([x,y]))?'Hedge hit':'Signal lost',count+(count===1?' apple':' apples')+' · Length '+body.length);return
    }
    body.unshift([x,y]);
    prevTail=eat||regrow?body[body.length-1]:body.pop();
    if(regrow&&!eat)regrow--;
    orbit(body[0]);echo.unshift(body[0]);
    if(echo.length>body.length+36)echo.pop();
  }
  function collect([x,y]){
    count++;chomp=.26;bulges.push(0);
    streak=windowLeft>0?streak+1:1;
    if(streak===3)g.medal(0);
    feats();
    combo=windowLeft>0?Math.min(5,combo+1):1;
    windowLeft=span=chill>0?5:3.25;
    const points=combo*(g.mode===1?20:10);
    score+=points;g.score(score);g.fx('score');
    let px=x0+cell*(x+.5),py=y0+cell*(y+.5);
    g.ring?.(px,py,'#ff5d87',58);g.note?.(64+Math.min(combo,6)*3,.13,'triangle',.28);
    g.burst(px,py,'#ff5d87',14);g.popup(px,py-12,'+'+points,'#a2ffd7');
    if(garden&&count%4===0)plant();
    scatter()
  }
  function drawOrbit(){
    c.save();
    c.lineCap='round';
    for(let i=echo.length-1;i>=body.length;i--){
      const [x,y]=pos(echo[i]);
      c.globalAlpha=.25+.75*(1-(i-body.length)/36);
      acDisc(c,x,y,3.7,cyan);acDisc(c,x,y,1.7,'#edffff');
      const [u,v]=pos(echo[i-1]);
      if(Math.hypot(u-x,v-y)<=cell){
        c.strokeStyle='#53d9ee99';c.lineWidth=2;
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
      }
    }
    c.globalAlpha=1;
    if(flash>0){
      for(let u of [-ww,0,ww])for(let v of [-hh,0,hh]){
        c.save();c.translate(u,v);c.globalAlpha=flash;
        acPoly(c,'#6dfbff4d',ring.flatMap(pos),cyan,flash*8);c.restore()
      }
    }
    if(gem){
      const [x,y]=pos(gem);
      c.translate(x,y);
      acGlow(c,0,0,42,'#40ebff88');
      c.save();c.rotate(clock*1.6);c.lineWidth=2.8;c.strokeStyle=cyan;
      for(let i=0;i<3;i++){
        c.rotate(2*Math.PI/3);c.beginPath();c.arc(0,0,17,0,1.4);c.stroke();
        acPoly(c,cyan,[7,14,6,20,-1,18])
      }
      c.restore();
      const r=1+.08*Math.cos(clock*5);c.scale(r,r);
      acPoly(c,'#36defe',[0,-12,10,0,0,12,-10,0],'#c6ffff',2);
      acPoly(c,'#f0ffff',[0,-9,0,0,-8,0]);acPoly(c,'#0b82da',[0,0,8,0,0,10])
    }
    c.restore()
  }
  function drawApple(ax,ay,golden=false,ttlFrac=1,popTimer=0){
    const popScale=popTimer>0?1+.28*Math.sin(popTimer/.24*Math.PI):1;
    const pulse=(1+.06*Math.sin(clock*(golden?9:6.5)))*popScale;
    acGlow(c,ax,ay,golden?46+Math.sin(clock*8)*6:36+Math.sin(clock*5)*4,golden?'#ffe45e99':'#ff346878');
    // Soft ground shadow
    acDisc(c,ax,ay+9,8.5,'#020c0c66',3.2);
    if(golden){
      // Rotating golden aura ring & countdown arc
      c.save();c.translate(ax,ay);
      c.strokeStyle='#ffe46b44';c.lineWidth=2.4;c.beginPath();c.arc(0,0,15.5,0,Math.PI*2);c.stroke();
      c.strokeStyle='#fff3a0';c.lineWidth=2.6;c.beginPath();c.arc(0,0,15.5,-Math.PI/2,-Math.PI/2+Math.PI*2*ttlFrac);c.stroke();
      for(let i=0;i<4;i++){
        const a=clock*2.4+i*Math.PI/2;
        acDisc(c,Math.cos(a)*16,Math.sin(a)*16,2,'#fff9cc');
      }
      c.restore();
    }
    c.save();c.translate(ax,ay);c.scale(pulse,pulse);
    const bodyGrad=c.createRadialGradient(-3,-3,1,0,1,11);
    if(golden){bodyGrad.addColorStop(0,'#fffad1');bodyGrad.addColorStop(.45,'#ffd94a');bodyGrad.addColorStop(1,'#c77a08')}
    else{bodyGrad.addColorStop(0,'#ff8aa2');bodyGrad.addColorStop(.45,'#ff385c');bodyGrad.addColorStop(1,'#b51034')}
    acDisc(c,-3.2,1.2,7.2,bodyGrad,8.2);
    acDisc(c,3.2,1.2,7.2,bodyGrad,8.2);
    // Crisp specular shine & stem + leaf
    acDisc(c,-4.2,-2.2,2.6,'#ffffffbb',1.7);
    c.strokeStyle='#7a4a24';c.lineWidth=2;c.lineCap='round';
    c.beginPath();c.moveTo(0,-5.5);c.quadraticCurveTo(1,-10.5,3.5,-11.5);c.stroke();
    acPoly(c,golden?'#98ffcf':'#5eff9b',[0.5,-7,4,-12.5,10,-11.5,6.5,-6.5]);
    c.restore();
  }
  function draw(){
    c.fillStyle=acFade(c,0,540,'#0b2826','#031113');c.fillRect(0,0,960,540);
    acGlow(c,470,300,550,'#16685844');
    const gold=count%2===1,mint=chill>0?'#83e4ff':combo===5&&windowLeft>0?'#ffdf68':'#8effb5';
    const status=rescue>0?'SLOW  '+rescue.toFixed(1)+'s':shield?'SHIELD ON':'LOOPS  '+loops;
    const tip=goldenApple?'★ Grab the GOLDEN APPLE before it fades!':gem?'Circle ◆ and cross your dotted trail':('Next ◆ in '+(readyAt-count)+' '+(readyAt-count===1?'apple':'apples'));
    txt(c,tip,480,523,garden?17:18,goldenApple?'#ffe46b':cyan);
    if(!garden){
      txt(c,status,x0,523,18,shield?cyan:'#b7ded9','left');
      txt(c,'LENGTH  '+body.length,912,523,18,'#b7ded9','right')
    }
    if(garden){
      txt(c,'HEDGE SHIFT IN '+(4-count%4),x0,523,15,'#d2b0ff','left');
      txt(c,chill>0?'CHILL '+chill.toFixed(1)+'s':status,290,37,16,cyan,'left');
      if(bloom)txt(c,gold?'GOLD   +2 COMBO':'BLUE   SLOW 6s',912,523,15,gold?'#ffe375':'#85dcff','right')
    }
    rr(c,x0-4,y0-4,ww+8,hh+8,8,'#0b211f',portal?'#53f2db':'#28675b',2);
    txt(c,['CLASSIC','HYPER','PORTAL','GARDEN'][g.mode]||'CLASSIC',x0,37,19,mint,'left',800);
    txt(c,speed().toFixed(1)+' cells/s',175,37,16,'#81bcae','left');
    txt(c,count+(count===1?'  APPLE':'  APPLES'),480,37,17,'#d7fff3');
    txt(c,'COMBO  ×'+(windowLeft>0?combo:1),754,37,17,windowLeft>0?mint:'#81bcae','right');
    rr(c,772,33,140,8,4,'#1b413b');
    if(windowLeft>0)rr(c,772,33,140*windowLeft/span,8,4,mint);
    c.save();c.beginPath();c.rect(x0,y0,ww,hh);c.clip();
    c.fillStyle='#0e2c2a';
    for(let i=0;i<cols;i++)for(let j=i%2;j<rows;j+=2)c.fillRect(x0+i*cell,y0+j*cell,cell,cell);
    c.fillStyle='#143630';c.beginPath();
    for(let i=1;i<cols;i++)c.rect(x0+i*cell,y0,1,hh);
    for(let i=1;i<rows;i++)c.rect(x0,y0+i*cell,ww,1);
    c.fill();
    if(portal){
      for(let i=0;i<2;i++){
        c.fillStyle='#4fffe7';
        for(let k=0;k<=ww;k+=36)c.fillRect(x0+k+(clock*32)%36,y0+i*(hh-4),12,4);
        for(let k=0;k<=hh;k+=36)c.fillRect(x0+i*(ww-4),y0+k+(clock*32)%36,4,12)
      }
    }
    if(garden){
      for(const k of hedges){
        const x=x0+k%cols*cell,y=y0+Math.floor(k/cols)*cell;
        rr(c,x+1,y+1,22,22,6,'#482958',shift>0?'#f2bdff':'#a269bf',1.5);
        acPoly(c,'#bb83cb',[x+5,y+5,x+12,y+7,x+13,y+13,x+7,y+11]);
        acPoly(c,'#9258aa',[x+11,y+18,x+13,y+12,x+19,y+9,x+18,y+16])
      }
      if(bloom){
        const x=x0+(bloom[0]+.5)*cell,y=y0+(bloom[1]+.5)*cell;
        acGlow(c,x,y,36,gold?'#ffd55766':'#38caff77');
        c.save();c.translate(x,y);c.rotate(clock*.9);
        for(let i=0;i<6;i++){
          c.rotate(Math.PI/3);acDisc(c,7,0,5,gold?'#ffd44d':'#61d4ff',3.2)
        }
        acDisc(c,0,0,5,gold?'#995218':'#20629b');acDisc(c,0,0,2.7,'#fff');c.restore()
      }
    }
    drawOrbit();
    drawApple(x0+(food[0]+.5)*cell,y0+(food[1]+.5)*cell,false,1,applePop);
    if(goldenApple){
      drawApple(x0+(goldenApple.x+.5)*cell,y0+(goldenApple.y+.5)*cell,true,clamp(goldenApple.ttl/goldenApple.maxTtl,0,1),goldenApple.pop);
    }
    // Build silky sub-grid unwrapped spine points from head to tail (portal-aware).
    function delta(a,b,n){return acMod(a-b+n/2,n)-n/2}
    const rawGrid=[body[0],...body.slice(1),prevTail];
    const unGrid=[[rawGrid[0][0],rawGrid[0][1]]];
    for(let i=1;i<rawGrid.length;i++){
      const prev=unGrid[i-1];
      unGrid.push([prev[0]+delta(rawGrid[i][0],rawGrid[i-1][0],cols),prev[1]+delta(rawGrid[i][1],rawGrid[i-1][1],rows)]);
    }
    const toPx=([gx,gy])=>[x0+(gx+.5)*cell,y0+(gy+.5)*cell];
    const spine=[];
    // Smooth sub-grid head position (lerping from unGrid[1] -> unGrid[0] by progress)
    spine.push(toPx([unGrid[1][0]+(unGrid[0][0]-unGrid[1][0])*progress,unGrid[1][1]+(unGrid[0][1]-unGrid[1][1])*progress]));
    for(let i=1;i<body.length;i++)spine.push(toPx(unGrid[i]));
    // Smooth sub-grid tail position (lerping from unGrid[last] -> unGrid[last-1] by progress)
    const lastI=unGrid.length-1;
    spine.push(toPx([unGrid[lastI][0]+(unGrid[lastI-1][0]-unGrid[lastI][0])*progress,unGrid[lastI][1]+(unGrid[lastI-1][1]-unGrid[lastI][1])*progress]));
    // Determine which portal wrap shifts intersect the visible playfield.
    const shifts=[[0,0]];
    if(portal){
      let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
      for(const [sx,sy] of spine){
        if(sx<minX)minX=sx;if(sx>maxX)maxX=sx;if(sy<minY)minY=sy;if(sy>maxY)maxY=sy;
      }
      for(let ox=-ww;ox<=ww;ox+=ww)for(let oy=-hh;oy<=hh;oy+=hh){
        if(!ox&&!oy)continue;
        if(maxX+ox>=x0-cell&&minX+ox<=x0+ww+cell&&maxY+oy>=y0-cell&&minY+oy<=y0+hh+cell)shifts.push([ox,oy]);
      }
    }
    // Helper to sample quadratic-Bezier smoothed point along spine for organic curved corners!
    function drawCurvedSpine(ox,oy){
      const n=spine.length;
      if(n<2)return;
      c.save();c.translate(ox,oy);c.lineCap='round';c.lineJoin='round';
      // 1. Soft ground shadow curve beneath the snake
      c.strokeStyle='#020f0f58';c.lineWidth=20;
      c.beginPath();c.moveTo(spine[0][0],spine[0][1]+3);
      for(let i=1;i<n-1;i++){
        const mx=(spine[i][0]+spine[i+1][0])*.5,my=(spine[i][1]+spine[i+1][1])*.5;
        c.quadraticCurveTo(spine[i][0],spine[i][1]+3,mx,my+3);
      }
      c.lineTo(spine[n-1][0],spine[n-1][1]+3);c.stroke();
      // 2. Smooth tapered curved body segments (drawn tail-to-head with organic Bezier bends)
      const baseHue=chill>0?188:132;
      for(let i=n-2;i>=0;i--){
        const p0=i===0?spine[0]:[(spine[i-1][0]+spine[i][0])*.5,(spine[i-1][1]+spine[i][1])*.5];
        const p1=spine[i];
        const p2=i===n-2?spine[n-1]:[(spine[i][0]+spine[i+1][0])*.5,(spine[i][1]+spine[i+1][1])*.5];
        const ratio=i/Math.max(1,n-1);
        // Add subtle digestion bulge inflation wherever an eaten apple travels down the spine
        let bulgeBoost=0;
        for(const b of bulges){
          const d=Math.abs(b-i);
          if(d<1.6)bulgeBoost=Math.max(bulgeBoost,(1-d/1.6)*5.5);
        }
        const width=Math.max(9.5,20.5-ratio*9)+bulgeBoost;
        // Outer rich body stroke
        c.strokeStyle='hsl('+(baseHue+40*ratio)+' 82% '+(58-ratio*26)+'%)';
        c.lineWidth=width;
        c.beginPath();c.moveTo(p0[0],p0[1]);
        if(i>0&&i<n-2)c.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);
        else c.lineTo(p2[0],p2[1]);
        c.stroke();
        // Glossy dorsal sheen highlight along the upper ridge
        c.strokeStyle='hsla('+(baseHue+25*ratio)+', 95%, '+(80-ratio*18)+'%, 0.42)';
        c.lineWidth=width*.34;
        c.beginPath();c.moveTo(p0[0],p0[1]-width*.14);
        if(i>0&&i<n-2)c.quadraticCurveTo(p1[0],p1[1]-width*.14,p2[0],p2[1]-width*.14);
        else c.lineTo(p2[0],p2[1]-width*.14);
        c.stroke();
      }
      // Subtle organic dorsal dots
      for(let i=1;i<n-1;i+=2){
        const ratio=i/Math.max(1,n-1);
        acDisc(c,spine[i][0],spine[i][1],Math.max(1.5,3.2-ratio*1.4),'#dcfff066');
      }
      c.restore();
    }
    for(const [ox,oy] of shifts)drawCurvedSpine(ox,oy);
    // Find nearest apple (regular or golden) for animated eye tracking & proximity tongue flick!
    const headPx=spine[0];
    const targets=[[food[0],food[1]]];
    if(goldenApple)targets.push([goldenApple.x,goldenApple.y]);
    if(bloom)targets.push([bloom[0],bloom[1]]);
    let bestTarget=targets[0],bestDist=Infinity,lookDx=dir[0],lookDy=dir[1];
    const headGx=(headPx[0]-x0)/cell-.5,headGy=(headPx[1]-y0)/cell-.5;
    for(const [tx,ty] of targets){
      const ddx=portal?delta(tx,headGx,cols):tx-headGx;
      const ddy=portal?delta(ty,headGy,rows):ty-headGy;
      const dist=Math.hypot(ddx,ddy);
      if(dist<bestDist){bestDist=dist;bestTarget=[tx,ty];lookDx=ddx;lookDy=ddy}
    }
    const lookAngle=Math.atan2(lookDy,lookDx)-headAngle;
    const nearFood=bestDist<4.8;
    const chompOpen=bestDist<1.95&&!ended;
    const blinkCycle=clock%4.3;
    const blinking=!nearFood&&!ended&&blinkCycle>4.16;
    const chompSquash=chomp>0?Math.sin((chomp/.26)*Math.PI):0;
    for(const [ox,oy] of shifts){
      const hx=headPx[0]+ox,hy=headPx[1]+oy;
      if(hx<x0-cell||hx>x0+ww+cell||hy<y0-cell||hy>y0+hh+cell)continue;
      c.save();c.translate(hx,hy);c.rotate(headAngle);
      if(shield){
        acGlow(c,0,0,41,'#42e8ffbb');
        c.strokeStyle=cyan;c.lineWidth=2.4;c.beginPath();c.arc(0,0,16+Math.sin(clock*6),0,Math.PI*2);c.stroke()
      }
      acGlow(c,0,0,34,mint+'55');
      // Animated forked tongue flicking excitedly when approaching food (or subtle ambient flick)
      const flickAmt=nearFood?clamp(1-(bestDist-1.1)/3.8,.4,1)*(.62+.38*Math.sin(clock*28)):(Math.sin(clock*4.5)>.88?(Math.sin(clock*4.5)-.88)/.12:0);
      if(!ended&&flickAmt>.08){
        const tip=11+flickAmt*11,wag=Math.sin(clock*32)*2.2*flickAmt;
        c.strokeStyle='#ff4f7b';c.lineWidth=2.2;c.lineCap='round';
        c.beginPath();c.moveTo(9,0);c.quadraticCurveTo(9+flickAmt*5,wag*.5,tip,wag);c.stroke();
        c.beginPath();c.moveTo(tip-1,wag);c.lineTo(tip+4,wag-3.2);c.moveTo(tip-1,wag);c.lineTo(tip+4,wag+3.2);c.stroke();
      }
      // Juicy chomp squash-and-stretch on head
      const sxHead=1+chompSquash*.24+(chompOpen?.1:0),syHead=1-chompSquash*.16+(chompOpen?.08:0);
      c.scale(sxHead,syHead);
      const headFill=chill>0?'#8be9ff':'#86f564';
      const headRim=chill>0?'#d9f9ff':'#d8ffb0';
      // Rounded organic Google-Snake head shape with subtle snout
      rr(c,-12,-11.5,25,23,10,headFill,headRim,1.2);
      if(chompOpen){
        acDisc(c,10,0,4.5,'#471226',5.5);
      }
      // Glossy forehead highlight & nostrils
      acDisc(c,2,-6,5.5,'#ffffff38',2.5);
      acDisc(c,10.5,-3,1.1,'#0c3b28');acDisc(c,10.5,3,1.1,'#0c3b28');
      // Expressive Google Snake eyes tracking the nearest apple!
      for(const ey of [-5.8,5.8]){
        acDisc(c,3.5,ey,4.8,'#0a3625');
        if(ended){
          c.strokeStyle='#ffffff';c.lineWidth=1.8;
          c.beginPath();c.moveTo(1.5,ey-2);c.lineTo(5.5,ey+2);c.moveTo(5.5,ey-2);c.lineTo(1.5,ey+2);c.stroke();
        }else if(blinking){
          c.strokeStyle='#05261a';c.lineWidth=2;
          c.beginPath();c.moveTo(1,ey);c.lineTo(6,ey);c.stroke();
        }else{
          acDisc(c,3.5,ey,4.1,'#ffffff');
          const pxOff=Math.cos(lookAngle)*1.9,pyOff=Math.sin(lookAngle)*1.9;
          acDisc(c,3.5+pxOff,ey+pyOff,2.2,'#071b16');
          acDisc(c,2.9+pxOff,ey-0.8+pyOff,.9,'#ffffff');
        }
      }
      c.restore();
    }
    c.restore()
  }
  return {draw,key:k=>turn(keys[k]),update(dt){
    if(ended)return;
    rescue=Math.max(0,rescue-dt);flash=Math.max(0,flash-dt);
    chomp=Math.max(0,chomp-dt);applePop=Math.max(0,applePop-dt);
    clock+=dt;chill=Math.max(0,chill-dt);shift=Math.max(0,shift-dt);windowLeft=Math.max(0,windowLeft-dt);
    if(goldenApple){
      goldenApple.pop=Math.max(0,goldenApple.pop-dt);
      if((goldenApple.ttl-=dt)<=0)goldenApple=null;
    }
    // Smoothly bank head angle toward current travel direction
    const targetAng=Math.atan2(dir[1],dir[0]);
    const angDiff=acMod(targetAng-headAngle+Math.PI,Math.PI*2)-Math.PI;
    headAngle+=angDiff*(1-Math.exp(-dt*22));
    // Advance digestion bulges smoothly down the body
    for(let i=bulges.length-1;i>=0;i--){
      bulges[i]+=dt*speed()*1.35;
      if(bulges[i]>body.length)bulges.splice(i,1);
    }
    progress+=dt*speed();
    if(progress>=1){progress-=1;next();if(ended)return}
    if(progress>=.5&&body[0][0]===food[0]&&body[0][1]===food[1])collect(body[0]);
    else if(progress>=.5&&goldenApple&&body[0][0]===goldenApple.x&&body[0][1]===goldenApple.y)collectGolden();
    else if(progress>=.5&&bloom&&id(body[0])===id(bloom))flower()
  },pointer(type,x,y){
    if(type==='down')press=[x,y];
    if(!press)return;
    let dx=x-press[0],dy=y-press[1];
    if(Math.max(Math.abs(dx),Math.abs(dy))>=18){
      turn(Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]);press=[x,y]
    }
    if(type==='up')press=null
  }}
}

// === aero ===
function aero(g){
  const c=g.ctx,{grad,rect,poly,line,disc,star}=motionArt(g.ctx);
  const px=236,gold='#ffcf46',ink='#1d2948',mint='#36d1c9';
  let y=254,dy=0,t=0,d=0,active=false,flap=0,gates=[],lastY=250,passed=0,stars=0,shield=0;
  let last=808,trail=[],lastTrail=0,pitch=0,wingCycle=0,scorePop=0,skyPhase=0,feathers=[];
  const cloud=Array.from({length:24},(_,i)=>[110*i,rand(105,365),rand(28,62)]);
  const cirrus=Array.from({length:14},(_,i)=>[195*i,rand(56,165),rand(54,104)]);
  const medals=['Bronze','Silver','Gold','Platinum'],tiers=[5,12,25,40];
  const medalColor=['#e6a069','#e4edf5',gold,'#93f9ff'];
  const rally=g.mode===1;
  let serial=0,slow=0,award=0;
  let ride=null,chain=0,roll=0,finger=false,held=0,glide=false,buffer=false;
  const band=42,ringColor='#61fbff';
  const ease=u=>u*u*(3-2*u);
  function mixCol(a,b,f){
    const r0=(a>>16)&255,g0=(a>>8)&255,b0=a&255;
    const r1=(b>>16)&255,g1=(b>>8)&255,b1=b&255;
    return 'rgb('+Math.round(r0+(r1-r0)*f)+','+Math.round(g0+(g1-g0)*f)+','+Math.round(b0+(b1-b0)*f)+')';
  }
  // Smooth Day -> Sunset -> Twilight atmospheric sky palettes.
  const skyStops=[
    [0x1e86d6,0x5ec6f2,0xb6ecfa,0xe6fbff,0xfff6bd,0xffffff,0xdef5ff,0x3c917c,0x64b89c],
    [0x4856b5,0xe57a9e,0xffad73,0xffe4a0,0xffebc2,0xffd7b8,0xffe4c7,0x855c92,0xb87696],
    [0x101442,0x392f80,0x944ea4,0xdf92b6,0xf4f6ff,0x6e5ea6,0x9582c4,0x2a2761,0x554586]
  ];
  // Smooth the approach before the pipe rim, then fly level through the aperture.
  function curve(start,end,dist,span){
    return start+(end-start)*ease(clamp((span-dist)/(span-54),0,1));
  }
  function rollNow(){
    if(ride.rolled)return;
    ride.rolled=true;roll=.38;
    const full=stars===3;
    if(!full)stars++;
    g.fx('clear');g.ring?.(px,y,ringColor,92);g.chord?.([72,76,81],.2,'triangle',.28);
    g.burst(px,y,ringColor,17);
    g.popup(px+65,y-58,'ROLL ×'+(chain+1)+(full?'':'   +1 ★'), '#fff9aa');
    g.medal(1);
    if(chain===2)g.medal(2);
  }
  function populate(){
    while(last<d+1350){
      serial++;
      const fork=rally&&serial%3===0;
      const half=fork?86:Math.max(77,104-passed*.82)+(rally?6:0);
      const mid=fork?250:clamp(lastY+rand(-125,125),half+65,436-half);
      const reach=serial===1?222:152;
      // A split offers two routes. The next launch is accessible from both exits.
      const target=serial===1?254:rally&&serial%3===1?250:
        clamp(lastY*.6+mid*.4+rand(-53,53),100,400);
      const rings=fork?[{y:177,end:150},{y:323,end:350}]:[{y:target,end:mid}];
      lastY=mid;
      const blueTop=gameRoll()<.5;
      gates.push({x:last,rings,reach,mid,half,fork,blueTop,phase:rand(0,Math.PI*2),got:false,broken:false,done:false});
      last+=rally?rand(408,444):rand(374,420);
    }
  }
  populate();
  function up(){
    if(ride){
      const dx=ride.gate.x-d-px;
      if(Math.abs(dx)<=band)rollNow();
      else if(dx< -band)buffer=true;
      return;
    }
    held=0;active=true;dy=-341;flap=.22;wingCycle=0;
    g.fx('jump');g.note?.(74,.065,'sine',.17);g.burst(px-21,y+6,'#fff2bf',4);
    for(let i=0;i<3&&feathers.length<28;i++){
      feathers.push({x:px-14,y:y+5+(i-1)*4,vx:-75-Math.random()*55,vy:35+Math.random()*55,a:Math.random()*6,va:(Math.random()-.5)*8,life:.45});
    }
  }
  function update(dt){
    t+=dt;
    scorePop=Math.max(0,scorePop-dt);
    const targetSky=(passed/8)+(rally?.45:0);
    skyPhase+=(targetSky-skyPhase)*Math.min(1,dt*1.9);
    for(let i=feathers.length-1;i>=0;i--){
      const f=feathers[i];f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=90*dt;f.a+=f.va*dt;
      if((f.life-=dt)<=0)feathers.splice(i,1);
    }
    if(!active){
      y=254+Math.sin(t*4)*9;pitch=Math.cos(t*4)*.08;wingCycle+=dt*9;return;
    }
    award=Math.max(0,award-dt);
    if(slow)dt*=.72;
    const speed=Math.min(315,207+passed*3.3);
    d+=dt*speed*(ride?1.62:1);
    roll=Math.max(0,roll-dt);
    held=finger||g.down('Space')||g.down('ArrowUp')||g.down('KeyW')?held+dt:0;
    glide=!ride&&held>.18&&dy>0;
    flap=Math.max(0,flap-dt);shield=Math.max(0,shield-dt);
    wingCycle+=dt*(flap>0?28:glide?4:11);
    if(ride){
      const prev=y,dist=ride.gate.x-d-px;
      y=curve(ride.start,ride.end,dist,ride.span);
      dy=dt?(y-prev)/dt:0;
    }else{
      dy=glide?Math.min(104,dy+dt*480):Math.min(584,dy+dt*1097);
      y+=dy*dt;
      for(const o of gates){
        const span=o.x-d-px;
        if(o.done||Math.abs(span-o.reach)>16)continue;
        const ring=o.rings.find(r=>Math.abs(y-r.y)<39);
        if(!ring)continue;
        ride={start:y,end:ring.end,gate:o,span,rolled:false};
        glide=false;g.fx('jump');g.ring?.(px,y,ringColor,74);g.note?.(79,.12,'triangle',.22);g.burst(px,y,ringColor,14);
        break;
      }
    }
    const targetPitch=ride?clamp(dy*.001,-.3,.3):flap>0?-.44:glide?.06:clamp((dy-55)*.0019,-.44,.94);
    pitch+=(targetPitch-pitch)*(1-Math.exp(-dt*(flap>0?24:11)));
    if(d-lastTrail>7){trail.push([d,y]);lastTrail=d;if(trail.length>15)trail.shift()}
    if(gates[0].x-d< -70)gates.shift();
    populate();
    let hit=y<10||y>495;
    for(const o of gates){
      const x=o.x-d;
      if(x>px+124||x<px-124)continue;
      const dist=Math.abs(x-px);
      if(!o.fork&&!o.got&&stars<3&&Math.hypot(x-px,o.mid-y)<35){
        stars++;o.got=true;g.fx('score');g.ring?.(px,y,gold,64);g.note?.(76+stars*4,.12,'triangle',.24);
        g.popup(px,y-42,stars===3?'Shield!':'★',gold);g.burst(px,y,gold,11);
      }
      const edge=o.half-Math.abs(Math.abs(y-o.mid)-(o.fork?100:0));
      if(!o.broken&&((dist<53&&edge<10)||(dist<61&&edge<10&&edge> -22))){
        if(stars===3||shield>0){
          if(!shield)stars=0;
          shield=.8;o.broken=true;g.popup(px,y-45,'Saved!',mint);
          g.hitstop?.(.042);g.flash?.(mint,.24);g.ring?.(px,y,mint,120);
          g.shake(4);g.fx('clear');g.burst(px,y,mint,25);
        }else hit=true;
      }
      if(!o.done&&x<px-62&&!hit){
        o.done=true;passed++;scorePop=.26;g.score(passed);
        if(ride){
          g.medal(0);
          chain=ride.rolled?chain+1:0;
          ride=null;dy=-70;
          if(buffer){buffer=false;up()}
        }else chain=0;
        const tier=tiers.indexOf(passed);
        if(slow)slow--;
        if(o.fork&&!o.broken){
          const blue=o.blueTop===(y<o.mid);
          if(blue)stars=3;else slow=2;
          g.popup(px+31,y-38,blue?'Shield!':'Slow time!',blue?'#c5ffff':'#fff0ff');
          g.ring?.(px,y,blue?mint:'#aa75ff',86);g.burst(px,y,blue?mint:'#aa75ff',19);g.fx('clear');
        }else if(tier<0&&!chain){
          g.note?.(84,.1,'triangle',.22);
          g.popup(px+31,y-34,'+1','#fff');g.fx('score');g.burst(px-36,y,'#fff',5);
        }
        if(tier>=0){
          award=2.1;g.fx('clear');g.flash?.(medalColor[tier],.22);
          g.ring?.(826,40,medalColor[tier],96);g.chord?.([64,68,71,76],.32,'triangle',.3);
          g.burst(831,50,medalColor[tier],25);
          g.popup(825,113,medals[tier]+' medal!',medalColor[tier]);
        }
      }
    }
    if(hit){
      const tier=tiers.filter(a=>a<=passed).length-1;
      g.hitstop?.(.06);g.flash?.('#ff536b',.34);g.ring?.(px,y,gold,130);
      g.shake(6);g.fx('boom');g.burst(px,y,gold,26);
      g.over('Flight ended',passed+' '+(passed===1?'gate':'gates')+'  •  '+(tier<0?'Bronze at 5':medals[tier]+' medal'+(tier<3?'  •  '+medals[tier+1]+' at '+tiers[tier+1]:'')));
    }
  }
  function pipe(x,h,top){
    c.save();c.translate(x,h);if(top)c.scale(1,-1);
    // Authentic glossy Flappy-Bird enamel pipe with bright specular highlight rims!
    const f=rally
      ? grad(-39,0,39,0,'#114d63','#1db3be','#88f9ec','#1b95a6','#0e4459')
      : grad(-39,0,39,0,'#13593d','#25b867','#98ff9e','#219e5c','#0e4633');
    rect(-36,16,72,520,ink);
    rect(-33,16,66,520,f);
    // Bright specular vertical gleam stripe + dark shadow edge
    rect(-18,18,10,516,'#ffffff44');
    rect(21,18,12,516,'#08251c48');
    rect(-33,24,66,9,'#0a282475');
    for(let i=0;i<6;i++){
      const u=59+i*80;
      rect(-33,u,66,3,'#0e2e2a44');
      rect(-33,u+3,66,2.5,'#eafff438');
    }
    // Overhanging beveled collar lip with crisp top highlight rim
    rr(c,-44,1,88,26,6,f,ink,3);
    rect(-40,4,80,4.5,'#f4fff6cc');
    rect(-20,4,13,20,'#ffffff4a');
    rect(25,4,15,20,'#08251c42');
    rect(-40,22,80,2.5,'#0a26205a');
    for(const s of [-1,1])disc(s*33,14,2.8,'#0e3b2f');
    c.restore();
  }
  function prize(x,y,blue){
    const color=blue?'#71faff':'#ebc1ff';
    disc(x,y,30+2*Math.cos(t*5),color+'66');
    disc(x,y,24,blue?'#16628a':'#773aba',24,ink,3);
    disc(x,y,21,null,21,color,2);
    if(blue){
      poly(color,x-13,y-10,x,y-15,x+13,y-10,x+11,y+5,x,y+16,x-11,y+5);
      poly('#fff',x-10,y-8,x,y-12,x,y+11,x-8,y+3);
    }else{
      disc(x,y,14,'#fff');
      line('#67248b',4,x,y-10,x,y,x+8,y+4);
    }
  }
  function runway(o,x){
    const a=x-o.reach,riding=ride?.gate===o;
    if(o.done||a>994||(!riding&&a<px-18))return;
    for(const r of o.rings){
      if(riding&&ride.end!==r.end)continue;
      const path=[];
      for(let i=0;i<=20;i++){
        const u=o.reach*i/20;
        path.push(a+u,curve(r.y,r.end,o.reach-u,o.reach));
      }
      line('#13549366',26,...path);
      line('#9bfcff9c',17,...path);
      line('#edffff8c',3,...path);
      for(let i=0;i<3;i++){
        const u=((i+t*2.9)%3)/3*o.reach;
        const v=curve(r.y,r.end,o.reach-u,o.reach);
        line('#227397',5,a+u-4,v-6,a+u+2,v,a+u-4,v+6);
      }
      if(!riding){
        const b=r.y;
        disc(a,b,27+Math.cos(t*6)*3,'#aefffe50',51);
        disc(a,b,19,'#12547780',42,ink,12);
        disc(a,b,19,null,42,ringColor,7);
        disc(a,b,16,null,39,'#eaffff',2);
        for(const k of [-1,1]){
          disc(a,b+k*42,7,ink);
          disc(a,b+k*42,4,'#fffde4');
        }
        line('#f0ffff',5,a-5,b-10,a+6,b,a-5,b+10);
      }else{
        const ready=Math.abs(x-px)<=band;
        rr(c,x-band,r.end-43,band*2,86,13,ready?'#f7ffac77':'#11376852',ready?gold:'#efffff',3);
      }
    }
  }
  function draw(){
    const tier=tiers.filter(a=>a<=passed).length-1;
    // Smoothly cycle Day (0) -> Sunset (1) -> Twilight (2) -> Day (3) as score climbs!
    const cyc=acMod(skyPhase,3),i0=Math.floor(cyc),i1=(i0+1)%3,frac=ease(cyc-i0);
    const s0=skyStops[i0],s1=skyStops[i1];
    const p=s0.map((col,idx)=>mixCol(col,s1[idx],frac));
    const twilight=clamp(cyc>1&&cyc<2?frac:cyc>=2?1-frac:0,0,1);
    const sunsetAmt=clamp(cyc<1?frac:cyc<2?1-frac:0,0,1);
    rect(0,0,960,540,grad(0,0,0,502,p[0],p[1],p[2],p[3]));
    // Twinkling twilight stars fading in smoothly
    if(twilight>.04){
      c.save();c.globalAlpha=twilight;
      for(let i=0;i<60;i++){
        const sx=(i*103-d*.06%960+960)%960,sy=(i*41)%245;
        if(Math.hypot(sx-680,sy-160)>82)star(sx,sy,2.1+Math.sin(t*3.2+i)*.9,'#fff9e4cc');
      }
      c.restore();
    }
    // Sun descends toward horizon at Sunset; glowing Moon rises at Twilight!
    const sunY=138+sunsetAmt*128+twilight*220;
    if(sunY<450){
      c.save();c.globalAlpha=1-twilight*.9;
      disc(680,sunY,132,'rgba(255,238,175,0.16)');
      disc(680,sunY,96,'rgba(255,238,175,0.28)');
      disc(680,sunY,68,p[4]);
      c.restore();
    }
    if(twilight>.05){
      const moonY=340-twilight*188;
      c.save();c.globalAlpha=twilight;
      disc(680,moonY,108,'rgba(220,232,255,0.15)');
      disc(680,moonY,62,'#f6f8ff');
      for(const [mx,my,mr] of [[-22,-4,11],[14,12,15],[24,-18,7],[-4,22,6]])
        disc(680+mx,moonY+my,mr,'#dde2f0');
      c.restore();
    }
    // Parallax Layer 0: High drifting cirrus clouds
    c.save();c.globalAlpha=.46-twilight*.2;
    for(const [a,b,w] of cirrus){
      const x=(a-(d*.045+t*9)%2730+2730)%2730-160;
      if(x>1120)continue;
      rr(c,x-w,b,w*2,8,4,p[6]);
      rr(c,x-w*.65,b-7,w*1.2,7,4,p[6]);
    }
    c.restore();
    // Parallax Layers 1 & 2: Fluffy multi-puff cumulus clouds & rolling coastal hills
    for(let j=0;j<2;j++){
      const factor=j?1.24:.68;
      for(const [a,b,r] of cloud){
        const w=r*factor,x=(a-(d*(.08+j*.12)+t*(8+j*5))%2640+2640)%2640-166,yCloud=b*.78+j*96;
        if(x>1124)continue;
        const f=j?p[5]:p[6];
        c.save();c.globalAlpha=j?.92:.64;
        c.beginPath();c.rect(x-w*2,yCloud-w*1.3,w*4,w*1.3);c.clip();
        disc(x-w*.82,yCloud,w*.66,f);
        disc(x,yCloud,w,f);
        disc(x+w*.82,yCloud,w*.66,f);
        c.restore();
        c.save();c.globalAlpha=j?.92:.64;
        rr(c,x-w*1.68,yCloud-2,w*3.36,8,4,f);
        c.restore();
      }
      const u=d*(j?.37:.18);
      for(let i=0;i<17;i++){
        const x=i*70-u%70-70,idx=i+Math.floor(u/70),h=110+56*Math.sin(idx*.68)+28*Math.cos(idx*.89);
        const f=j?p[7]:p[8];
        disc(x,536,104,f,h*(j?.71:1));
      }
    }
    if(ride){
      for(let i=0;i<17;i++){
        const x=1060-(d*2.1+167*i)%1160;
        line('#fff9',2,x,83+i*24,x+39+(i%5)*14,83+i*24);
      }
    }
    for(const o of gates){
      const x=o.x-d;
      runway(o,x);
      if(x>1010||o.broken)continue;
      const size=o.half+(o.fork?100:0);
      pipe(x,o.mid-size,true);pipe(x,o.mid+size,false);
      if(o.fork){
        rr(c,x-43,o.mid-14,86,28,7,ink);
        rr(c,x-40,o.mid-11,80,22,5,'#963346');
        for(let i=-2;i<3;i++){
          const a=x+i*14;
          line('#ffb688',6,a-4,o.mid+8,a+4,o.mid-8);
        }
        if(!o.done){
          prize(x,o.mid-100,o.blueTop);
          prize(x,o.mid+100,!o.blueTop);
        }
      }else if(!o.got&&stars<3){
        disc(x,o.mid,24+Math.cos(t*5+o.phase)*3,'#ffffbf66');
        star(x,o.mid,19,'#e47e34');star(x,o.mid-1,16,'#fff07e');star(x-2,o.mid-3,9,'#fffbb7');
      }
    }
    // Scrolling grassy turf & striped ground band
    rect(0,505,960,35,ink);
    rect(0,508,960,10,'#37c96d');
    rect(0,518,960,22,'#d9c382');
    for(let i=0;i<26;i++){
      const x=i*42-d%42;
      poly('#6cf089',x,508,x+20,508,x+12,518,x-8,518);
      poly('#bfa563',x,520,x+21,520,x+5,540,x-16,540);
    }
    // Feather particles & ribbon trail
    for(const f of feathers){
      c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=clamp(f.life*2.2,0,1);
      disc(0,0,5,'#fff4b8',2.4);c.restore();
    }
    for(let i=0;i<trail.length;i++){
      const [a,b]=trail[i];disc(px-(d-a)-19,b,i*.78,ride?(i%2?'#5fffff':'#fff'):slow?'#cb92ffcd':stars===3?'#96ffffaa':'#fff7c87a');
    }
    if(stars===3||shield>0)disc(px,y,41,'#9cffff55',41,'#e0ffff',3);
    // Crisp Winged Aero Bird with animated flapping wings & authentic pitch rotation!
    c.save();c.translate(px,y);c.rotate(pitch);c.lineJoin='round';
    const bank=2*Math.PI*roll/.38,wingBank=Math.cos(bank);
    const flapWave=glide?-.35:flap>0?Math.sin((flap/.22)*Math.PI)*1.15:Math.sin(wingCycle)*.48;
    // Tail feathers
    poly(ink,-16,-5,-36,-11,-32,0,-36,9,-16,6);
    poly('#ff6d3b',-17,-3,-32,-8,-28,0,-32,6,-17,4);
    // Back wing (flapping opposite phase slightly for depth)
    c.save();c.translate(-4,-5);c.scale(1,wingBank);c.rotate(-.25-flapWave*.65);
    poly(ink,-22,-15,4,-12,8,2,-16,4);
    poly('#ffe69c',-18,-12,2,-9,4,0,-13,1);
    c.restore();
    // Plump aerodynamic bird body + bright belly + red crest
    poly(ink,-2,-17,6,-26,12,-18,17,-23,16,-14);
    poly('#ff4d5a',0,-16,6,-23,11,-17,15,-20,14,-14);
    disc(0,0,26,ink,19);
    disc(0,-1,23,grad(0,-18,0,18,'#fff494','#ffbc2c','#f27a24'),16);
    disc(-2,7,15,'#fff6d1',7);
    // Vivid two-part beak
    poly(ink,18,-5,35,0,19,8);
    poly('#ff6a2b',20,-3,31,0,20,3);
    poly('#ffb53b',20,2,29,1,20,6);
    // Expressive large bird eye
    c.save();c.translate(0,6*Math.sin(bank));
    disc(11,-5,9.5,ink);disc(11,-5,7.2,'#ffffff');
    disc(13.5,-5+(dy>150?1.2:dy<-120?-1.2:0),3.4,ink);
    disc(12,-7,1.4,'#ffffff');
    c.restore();
    // Foreground animated flapping wing
    c.save();c.translate(-5,2);c.scale(1,wingBank);
    const wingAngle=glide?-.18:flap>0?(.95-Math.sin((flap/.22)*Math.PI)*1.75):Math.sin(wingCycle)*.75;
    c.rotate(wingAngle);
    poly(ink,-2,-4,-28,-8,-24,10,-12,13,6,5);
    poly('#fff8dc',-3,-1,-24,-4,-20,7,-11,10,3,3);
    line('#f5c062',2,-19,2,-6,4);
    c.restore();
    c.restore();
    if(glide){
      for(const k of [-1,1])line('#f4ffffdd',3,px-74,y+27*k,px-32,y+27*k);
    }
    // HUD: Shield Stars | Pop Score Badge | Gleaming Bronze/Silver/Gold/Platinum Medal Card
    const bg='#151c3ee6';
    rr(c,16,14,196,50,14,bg,'#ffffff24',1.4);
    for(let i=0;i<3;i++)star(42+i*29,39,13,i<stars?gold:'#6e7699');
    txt(c,stars===3?'READY':'SHIELD',161,40,17,stars===3?'#96fffb':'#fff','center',800);
    // Score badge with pop animation
    const popSc=1+(scorePop>0?Math.sin(scorePop/.26*Math.PI)*.18:0);
    c.save();c.translate(480,39);c.scale(popSc,popSc);
    rr(c,-62,-25,124,50,16,bg,tier>=0?medalColor[tier]:'#ffffff38',2);
    txt(c,passed,0,1,32,'#fff','center',900);
    c.restore();
    // Bronze / Silver / Gold / Platinum Medal Score Badge HUD
    const next=Math.min(tier+1,3),color=medalColor[next];
    rr(c,696,14,248,50,14,bg,award?medalColor[tier]:(tier>=0?medalColor[tier]+'88':'#ffffff28'),award?3:1.6);
    const badge=tier<0?'#596285':medalColor[tier];
    poly('#db5168',712,23,742,23,735,41,719,41);
    disc(727,42,15,ink);
    disc(727,42,13,badge);
    if(tier>=0){
      // Animated diagonal metallic sheen across earned medal
      const glint=((t*1.2)%2)-.5;
      if(glint>0&&glint<1){
        c.save();c.beginPath();c.arc(727,42,12,0,Math.PI*2);c.clip();
        poly('#ffffffaa',712+glint*30,28,718+glint*30,28,708+glint*30,56,702+glint*30,56);
        c.restore();
      }
    }
    star(727,42,8.5,tier<0?'#2e3554':ink);
    const tierLabel=tier<0?'UNRANKED':medals[tier].toUpperCase();
    const target=tier<3?medals[next].toUpperCase()+'  '+passed+'/'+tiers[next]:'PLATINUM MAX';
    txt(c,tier>=0?tierLabel+'  ·  '+target:target,840,32,14,color,'center',800);
    rr(c,755,47,170,6,3,'#ffffff2e');
    const prevTier=tier<0?0:tiers[tier],nextTier=tiers[next];
    const barP=tier>=3?1:clamp((passed-prevTier)/Math.max(1,nextTier-prevTier),0,1);
    if(barP>0)rr(c,755,47,Math.max(6,170*barP),6,3,color);
    if(slow){
      rr(c,16,496,191,38,10,'#4f288de6','#c59bff',1.5);txt(c,'SLOW TIME ×'+slow,111,516,18,'#fff');
    }
    if(active){
      const timing=ride&&Math.abs(ride.gate.x-d-px)<=band;
      const label=ride?(ride.rolled?'BARREL ROLL  × '+(chain+1):timing?'TAP NOW!':'TAP IN THE GATE'):
        chain?'ROLL STREAK  × '+chain:glide?'GLIDING':passed<3?'HOLD TO GLIDE':'';
      if(label){
        rr(c,326,496,308,38,10,timing?gold:bg,timing?'#fff':ringColor+'66',1.5);
        txt(c,label,480,516,20,timing?ink:ringColor,'center',800);
      }
    }
    if(!active){
      rr(c,249,316,462,73,17,bg,'#ffffff30',1.6);
      txt(c,'Tap or Space to flap  •  Hold to glide',480,339,22,'#fff');
      txt(c,'Catch a ring, then tap in the gate',480,368,21,ringColor);
      if(rally){
        rr(c,281,394,398,62,17,bg,'#ffffff24',1.4);
        prize(318,425,true);txt(c,'Shield',395,426,22,'#fff');
        prize(492,425,false);txt(c,'Slow time',588,426,22,'#fff');
      }
    }
  }
  return {draw,update,key(k){if(k==='Space'||k==='ArrowUp'||k==='KeyW')up()},pointer(type){
    if(type==='down'){finger=true;up()}
    if(type==='up'||type==='cancel')finger=false;
  }};
}

// === sprint ===
function sprint(g){
  const c=g.ctx,floor=425,hero=155,skyRoute=g.mode===1;
  const shells=g.mode===2;
  if(!sprint._hi)sprint._hi=[0,0,0];
  let row=0,chain=0,record=0,spring=0;
  let aerial=false,armor=false,immune=0;
  let t=0,road=0,y=0,vy=0,buffer=0,duck=false,touchDuck=false,pace=345,delay=0;
  let obstacles=[],spawned=0,bonus=0,passed=0,shards=0,land=0,trail=0;
  let night=0,lastCycle=0,lastHundred=0,milestoneBlink=0,stompPop=0,dust=[];
  const savedHiScore=typeof saved!=='undefined'?(saved.modeScores?.sprint?.[g.mode]||saved.scores?.sprint||0):0;
  const hiTarget=sprint._hi[g.mode]||Math.max(100,Math.min(400,Math.round(savedHiScore*.35)));
  const isRealHi=sprint._hi[g.mode]>0;
  let hiPassed=false;
  const stars=Array.from({length:110},()=>[rand(0,960),rand(0,295),rand(.7,1.95),rand(0,6.28)]);
  const pebbles=Array.from({length:80},()=>[rand(0,960),rand(444,540),rand(4,30),gameRoll()]);
  const jump=()=>{buffer=.125};
  let tracks=[],grind=null,launch=null,grace=0,blaze=0,embers=0;
  function kickDust(x,dyBase,n,spread=1){
    const col=night>.5?'#b9a8cf':'#ffe0ad';
    for(let i=0;i<n&&dust.length<68;i++){
      dust.push({
        x:x+(Math.random()-.5)*14*spread,
        y:floor-2-Math.random()*6,
        vx:-pace*(.32+Math.random()*.36)+(Math.random()-.5)*95*spread,
        vy:dyBase-Math.random()*75*spread,
        r:3.5+Math.random()*6.5*spread,
        life:.28+Math.random()*.28,max:.56,col
      });
    }
  }
  // Build the high road in seconds, including the acceleration to top speed.
  function sunRails(){
    const first=spawned?1020:802,dist=first-hero;
    const cap=(750-pace)/7.4;
    const travel=d=>{const a=Math.min(d,cap);return pace*a+3.7*a*a+750*(d-a)};
    const eta=dist>travel(cap)?cap+(dist-travel(cap))/750:2*dist/(pace+Math.sqrt(pace*pace+14.8*dist));
    const at=u=>hero+travel(eta+u);
    const group={rings:0};
    const heights=skyRoute?[100,148,181]:spawned&&row%2?[116,97,134]:[99,130,110];
    for(let j=0;j<3;j++){
      const u=j*1.15,h=heights[j];
      tracks.push({x:at(j?u-.17:u),end:at(u+.70),gold:at(u+.42),ring:at(u+.915),
        mark:j?null:at(-.43),h,group,hit:false});
      obstacles.push({x:at(u+.23),h:Math.floor(rand(53,72)),pair:spawned>0&&j===1,star:false})
    }
    delay=4.32-(1020-first)/pace;
    spawned++
  }
  function leap(){
    launch=grind;grind=null;grace=0;buffer=0;aerial=false;vy=768;
    g.fx('jump');g.note?.(72,.1,'triangle',.22);g.ring?.(hero,floor-y,'#fff1a5',62);
    g.burst(hero,floor-y,'#fff1a5',14)
  }
  function rails(dt,prev,held){
    for(const r of tracks){
      const ds=pace*dt;
      r.x-=ds;r.end-=ds;r.gold-=ds;r.ring-=ds;
      if(r.mark!==null)r.mark-=ds;
      if(grind===r&&r.end<hero){
        grace=.095;grind=null
      }
      if(!grind&&!held&&vy<=0&&prev>=r.h&&y<=r.h&&hero>=r.x-9&&hero<r.end){
        grind=r;grace=0;launch=null;aerial=false;y=r.h;vy=0;chain=0;
        g.fx('score');g.note?.(69,.09,'triangle',.2);g.burst(hero-10,floor-y,'#88fff3',9);
        if(!r.used){r.used=true;bonus+=15;g.medal(0)}
      }
      if(!r.hit&&launch===r&&Math.abs(r.ring-hero)<38&&Math.abs(y-r.h-122)<39){
        r.hit=true;const n=++r.group.rings;
        shards++;bonus+=65;
        if(shards%3===0)armor=true;
        g.medal(1);g.burst(hero,floor-y-34,'#ffdf69',20);g.ring?.(hero,floor-y-34,'#ffdf69',88);
        if(n===3){
          blaze=4.8;g.medal(2);g.fx('clear');g.shake(3.5);
          g.hitstop?.(.042);g.flash?.('#fff49f',.24);g.chord?.([67,71,74,79],.32,'triangle',.3);
          g.popup(hero+84,floor-y-67,'SUN BLAZE!','#fffaae')
        }else{
          g.fx('score');g.note?.(74+n*4,.14,'triangle',.26);
          g.popup(hero+69,floor-y-62,'RING  '+n+'/3','#fffcd6')
        }
      }
    }
    tracks=tracks.filter(r=>r.ring>-65)
  }
  function spawn(){
    if(shells?spawned%6===1:spawned%5===0){sunRails();return}
    // Keep the gaps playable as the ground speeds up. Each shell is
    // placed by its future time of arrival, including the speed cap.
    if(shells ? spawned%3===0 : spawned%5===2){
      const count=shells?Math.min(6,3+Math.floor(row/2)):row===0?1:gameRoll()<.6?2:3;
      const travel=d=>{const a=Math.min(d,(750-pace)/7.4);return pace*a+3.7*a*a+750*(d-a)};
      const eta=2*865/(pace+Math.sqrt(pace*pace+4*3.7*865));
      const gap=.76;
      for(let i=0;i<count;i++){
        const x=hero+travel(eta+i*gap);
        obstacles.push({x,bug:true,mark:i?0:x-hero-travel(eta-.68),phase:rand(0,6),more:i<count-1})
      }
      row++;spawned++;delay=1.44+(count-1)*gap;return
    }
    const fly=spawned>=3 && gameRoll()<.36;
    const pair=!fly && spawned>=2 && gameRoll()<.48;
    const h=fly?(gameRoll()<.74?46:88):Math.floor(rand(51,78));
    obstacles.push({x:1020,fly,pair,h,cleared:false,star:!spawned||skyRoute||!fly&&gameRoll()<.68,high:skyRoute&&(fly||spawned%2===1),phase:rand(0,7)});
    spawned++;
    delay=rand(1.25,1.83)-.27*(pace-345)/405
    if(shells?spawned%3===0:spawned%5===2)delay=Math.max(1.36,delay)
  }
  function update(dt){
    t+=dt;spring=Math.max(0,spring-dt);stompPop=Math.max(0,stompPop-dt);milestoneBlink=Math.max(0,milestoneBlink-dt);
    pace=Math.min(750,pace+dt*7.4);road+=pace*dt;
    for(let i=dust.length-1;i>=0;i--){
      const p=dust[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=210*dt;p.r+=14*dt;
      if((p.life-=dt)<=0)dust.splice(i,1);
    }
    let held=g.down('ArrowDown')||g.down('KeyS')||touchDuck;
    duck=held&&y===0;
    const prev=y;
    blaze=Math.max(0,blaze-dt);grace=Math.max(0,grace-dt);
    if(held){grind=null;grace=0}
    if(buffer>0&&!held&&(grind||grace)){
      if(!grind)grind=tracks.find(r=>r.end<hero&&r.end>hero-90);
      if(grind)leap()
    }
    immune=Math.max(0,immune-dt);
    if(buffer>0&&!held&&(y===0||skyRoute&&!aerial&&y>20&&vy<470)){
      aerial=y>0;
      if(aerial){g.burst(hero,floor-y,'#ffe77b',14);g.ring?.(hero,floor-y,'#ffe77b',54);vy=798}
      else{vy=817;kickDust(hero-8,-35,7,1.05)}
      buffer=0;g.fx('jump');g.note?.(aerial?76:66,.08,'triangle',.18);g.burst(hero-4,floor-4,'#ffde9e',7)
    }
    buffer-=dt;land=Math.max(0,land-dt);
    if(!grind&&(y>0||vy>0)){
      vy-=dt*(held?5300:2150);y+=vy*dt;
      if(y<=0){
        const fastDrop=held||vy<-650;
        chain=0;launch=null;y=vy=0;duck=held;land=fastDrop?.18:.12;
        kickDust(hero,-42,fastDrop?14:8,fastDrop?1.55:1.1);
        if(fastDrop){g.note?.(44,.07,'triangle',.2);g.shake(2)}
        g.burst(hero,floor-3,'#ffde9e',9)
      }
    }
    if(y===0&&(trail-=dt)<=0){
      kickDust(hero-18,-22,duck?3:2,duck?.95:.7);
      trail=duck?.055:.085;
    }
    delay-=dt;if(delay<=0)spawn();
    rails(dt,prev,held);
    if((grind||blaze)&&(embers-=dt)<=0){
      g.burst(hero-30,floor-y-(blaze?27:1),blaze?'#fff799':'#87fff3',3);embers=.065
    }
    for(const o of obstacles){
      o.x-=dt*pace;
      if(o.squash)o.squash=Math.max(0,o.squash-dt);
    }
    for(let k=0;k<obstacles.length;k++){
      const o=obstacles[k];
      const dx=o.x-hero,high=y+(duck?32:63);
      if(o.bug&&!o.done&&Math.abs(dx)<50&&vy<=0&&y>=20&&y<=54){
        o.done=true;o.squash=.28;y=51;buffer=0;aerial=false;spring=.48;stompPop=.25;
        chain++;record=Math.max(record,chain);
        // Correct for landing a little ahead of, or behind, the center.
        let flight=.78;
        if(o.more){
          const distance=obstacles[k+1].x-hero;
          flight=clamp(2*distance/(pace+Math.sqrt(pace*pace+14.8*distance)),.62,.89)
        }
        vy=1075*(flight+dt);
        const value=40*Math.min(chain,4);
        bonus+=value;shards++;
        const power=shards%3===0&&!armor;
        g.hitstop?.(.036);g.ring?.(hero,floor-46,'#82fff1',92);g.flash?.('#82fff1',.12);
        g.note?.(64+Math.min(chain,6)*3,.14,'triangle',.3);
        if(power){armor=true;g.fx('clear');g.chord?.([67,74,79],.22,'triangle',.28)}else g.fx('score');
        kickDust(o.x,-55,8,1.25);
        g.burst(hero,floor-50,'#82fff1',20);
        g.popup(hero+42,floor-105,(power?'SHIELD':chain>1?'×'+Math.min(chain,4):'STOMP')+' +'+value,'#bffff9')
      }
      const hit=o.bug?!o.done&&Math.abs(dx)<38&&y<45:o.fly?
        Math.abs(dx)<44&&y+5<o.h+32&&high>o.h:
        ((Math.abs(dx)<32&&y+5<o.h-3)||(o.pair&&Math.abs(dx-47)<32&&y+5<o.h-12));
      if(hit&&blaze&&!o.ash){
        o.ash=true;bonus+=35;g.fx('boom');g.shake(2);g.ring?.(o.x,floor-42,'#ffdc64',70);
        g.burst(o.x,floor-42,'#ffdc64',19)
      }
      if(o.ash){if(!o.cleared){o.cleared=true;passed++}continue}
      if(hit&&!immune&&armor){
        armor=false;immune=1.25;g.fx('boom');g.shake(4);
        g.hitstop?.(.045);g.flash?.('#67f3ff',.24);g.ring?.(hero,floor-y-40,'#67f3ff',125);
        g.popup(hero,floor-y-80,'SHIELD SAVE','#8bffff');g.burst(hero,floor-y-40,'#55e5ff',24)
      }
      if(hit&&!immune){
        const distM=Math.floor(road/20);
        if(distM>sprint._hi[g.mode])sprint._hi[g.mode]=distM;
        g.hitstop?.(.06);g.flash?.('#ff6e4a',.32);g.ring?.(hero+9,floor-y-29,'#ff8652',130);
        g.burst(hero+9,floor-y-29,'#ff8652',24);g.shake(8);
        g.over('Run complete',distM+' m · '+passed+' obstacles cleared');return
      }
      const sy=o.high?321:167;
      if(o.star&&Math.abs(dx)<41&&Math.abs(y+36-sy)<55){
        o.star=false;shards++;bonus+=o.high?75:25;g.fx('score');
        g.ring?.(o.x,floor-sy,'#fefe72',56);g.note?.(o.high?84:76,.11,'triangle',.22);
        const power=shards%3===0&&!armor;
        if(power){armor=true;g.fx('clear');g.chord?.([67,74,79],.22,'triangle',.26)}
        g.burst(o.x,floor-sy,'#fefe72',12);g.popup(o.x,floor-sy-26,power?'SHIELD':o.high?'+75':'+25','#fff')
      }
      if(!o.cleared&&dx<-(o.pair?83:51)){
        o.cleared=true;passed++;bonus+=10;
        if(!o.done&&!grind&&!launch)g.popup(hero,floor-y-75,'+10','#fff7bb')
      }
    }
    obstacles=obstacles.filter(o=>o.x>-120);
    const totalScore=Math.floor(road/20)+bonus;
    // Authentic Chrome Dino day-to-night cycle every 700 points + classic 100-point chime!
    const cycle=Math.floor(totalScore/700);
    const targetNight=cycle%2;
    night+=(targetNight-night)*Math.min(1,dt*2.2);
    if(cycle>lastCycle){
      lastCycle=cycle;
      g.note?.(targetNight?62:74,.18,'triangle',.22);
      g.popup(480,104,targetNight?'☾ NIGHTFALL':'☀ DAYBREAK',targetNight?'#c9d8ff':'#ffe78a');
    }
    const hundred=Math.floor(totalScore/100);
    if(hundred>lastHundred){
      lastHundred=hundred;milestoneBlink=.75;
      g.note?.(81,.06,'square',.12);
    }
    // High-score HI distance marker crossing on track!
    const distNow=road/20;
    if(!hiPassed&&distNow>=hiTarget){
      hiPassed=true;
      if(Math.floor(distNow)>sprint._hi[g.mode])sprint._hi[g.mode]=Math.floor(distNow);
      g.ring?.(hero,floor-48,'#ffd85a',120);g.flash?.('#ffd85a',.16);
      g.chord?.([72,76,79,84],.28,'triangle',.28);g.burst(hero,floor-55,'#ffd85a',24);
      g.popup(hero+68,floor-112,isRealHi?'NEW HI DISTANCE!':hiTarget+' m MILESTONE!','#ffe77a');
    }
    g.score(totalScore);
  }
  function cactus(x,h){
    const jade='#0c645c',dark='#104740',shine='#47bc91';
    c.save();c.translate(x,floor);acDisc(c,0,1,29,'#782c3644',5);
    rr(c,-10,-h,20,h+3,9,dark);
    rr(c,-9,-h,16,h+3,8,jade);rr(c,-6,5-h,4,h-9,2,shine);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      let q=d===-1?h*.57:h*.74;
      rr(c,5,16-q,21,12,6,jade);
      rr(c,15,-q,12,27,6,jade);rr(c,18,5-q,3,14,2,shine);
      c.restore()
    }
    acPoly(c,'#ff6041',[-6,-h+1,-8,-h-7,-2,-h-4,0,-h-11,5,-h-4,10,-h-7,5,-h+1]);
    c.restore()
  }
  function flyer(o){
    c.save();c.translate(o.x,floor-o.h-14+Math.sin(t*6+o.phase)*3);
    let wing=Math.sin(t*13+o.phase);
    acPoly(c,'#5c3a66',[-17,-3,15,-42*wing-6,48,-46*wing-11,20,-15*wing,8,0]);
    acPoly(c,'#302345',[-45,0,-22,-11,-3,-27,-10,-9,5,-3,43,-10,19,9,-1,12,-17,1]);
    acPoly(c,'#f8934a',[-45,0,-24,-8,-17,0]);acDisc(c,-17,-6,2.5,'#ffe58b');
    acPoly(c,'#75426c',[-7,-6,16,-33*wing-4,51,-42*wing,23,-14*wing+5,9,7]);
    c.restore()
  }
  function beetle(o){
    const x=o.x;
    if(o.mark&&x-o.mark>0){
      const a=x-o.mark;
      rr(c,a-34,floor,68,11,5,'#24304c');
      for(let i=-2;i<=2;i++)acPoly(c,'#68fff1',[a+i*12-5,floor+9,a+i*12,floor+2,a+i*12+6,floor+2,a+i*12+1,floor+9])
    }
    c.save();c.translate(x,floor);
    acDisc(c,0,0,44,'#48143750',6);
    if(o.done)c.scale(1.16,.32+.26*o.squash);
    const ink='#172541',w=Math.sin(t*24+o.phase);
    for(let j=-1;j<=1;j++){
      const u=j*21+5,v=6*w*(j?1:-1);
      acPoly(c,ink,[u-7,-20,u+5,-20,u+v+4,-5,u+v+1,0,u+v-8,0,u+v-4,-6])
    }
    acDisc(c,-28,-20,15,ink,13);acDisc(c,-33,-22,4,'#fff290');
    acPoly(c,ink,[-34,-26,-46,-40,-40,-39,-30,-25]);
    acDisc(c,-45,-40,4,'#ffd253');
    c.translate(0,w);
    acDisc(c,5,-27,35,ink,26);acDisc(c,5,-29,31,'#07818d',22);
    acDisc(c,4,-34,25,'#15d1bb',16);
    rr(c,-30,-23,72,11,5,ink);rr(c,-27,-21,65,4,2,'#84e7df');
    acPoly(c,'#ecffce',[-10,-29,4,-43,18,-29,9,-29,4,-34,-1,-29]);
    if(!o.done){
      c.translate(4,-67-4*Math.sin(t*6+o.phase));
      acPoly(c,'#84fff1',[-14,7,0,-6,14,7,7,7,0,1,-7,7],'#17324d',2)
    }
    c.restore()
  }
  function balloon(x,z,scale,color){
    c.save();c.translate(x,z);c.scale(scale,scale);
    acPoly(c,'#7f394e',[-9,14,-5,36,5,36,9,14,7,14,3,31,-3,31,-7,14]);
    rr(c,-6,31,12,8,2,'#76304a');
    acDisc(c,0,0,24,color,26);acDisc(c,0,0,13,'#ffd994',26);
    acDisc(c,0,0,5,color,26);rr(c,-9,23,18,4,2,'#93404c');c.restore()
  }
  function drawRails(){
    for(const r of tracks){
      if(r.x>1230)continue;
      const z=floor-r.h,ink='#29203d',gold='#ffd85a';
      if(r.mark!==null&&r.mark>-70){
        const width=Math.max(84,pace*.24);
        rr(c,r.mark-width/2,floor,width,13,6,ink);
        for(let i=-2;i<=2;i++){
          const x=r.mark+i*width*.17;
          acPoly(c,'#72fff1',[x-7,floor+11,x-1,floor+2,x+6,floor+2,x,floor+11])
        }
        rr(c,r.mark-45,floor+14,90,24,11,'#291a3ed9');
        txt(c,'↑ JUMP',r.mark,floor+27,17,'#93ffed')
      }
      if(r.end>0){
        // Suspended copper trusses with a bright takeoff strip.
        const bays=Math.ceil((r.end-r.x)/59),w=(r.end-r.x)/bays;
        for(let j=0;j<bays;j++){
          const x=r.x+w*j;
          acPoly(c,'#b2503c',[x,z+9,x+w,z+9,x+w/2,z+29],ink,3);
          acPoly(c,ink,[x+11,z+13,x+w-11,z+13,x+w/2,z+23])
        }
        rr(c,r.x-4,z-2,r.end-r.x+8,18,7,ink);
        rr(c,r.x,z,r.end-r.x,6,3,'#78ffed');
        rr(c,r.gold,z-3,r.end-r.gold+2,17,5,gold,ink,2);
        for(let x=r.gold+10;x<=r.end-8;x+=20){
          acPoly(c,'#8b421e',[x-6,z+10,x,z,x+6,z+10,x,z+6])
        }
        if(grind===r){
          rr(c,r.gold-5,z+28,95,30,14,ink);
          txt(c,'↑ LEAP',r.gold+42,z+43,18,gold)
        }
      }
      if(r.hit||r.ring>1030)continue;
      c.save();c.translate(r.ring,z-156);
      acGlow(c,0,0,64,'#fff58cbf');
      for(let i=0;i<10;i++){
        c.rotate(Math.PI/5);
        acPoly(c,'#ffbc33',[-5,-29,0,-41-2*Math.cos(t*7),5,-29],'#9c492b',1.5)
      }
      c.beginPath();c.arc(0,0,26,0,Math.PI*2);
      for(const [col,line]of [[ink,12],[gold,8],['#fffad1',3]]){
        c.strokeStyle=col;c.lineWidth=line;c.stroke()
      }
      c.rotate(t*2);acDisc(c,26,0,5,'#fff');
      c.restore()
    }
  }
  function runner(){
    if(grind||blaze){
      const z=floor-y-(blaze?32:2);
      for(let j=-1;j<=1;j++){
        const v=z+j*(blaze?13:4);
        acPoly(c,blaze?'#fff179cc':'#86fff0c9',[hero-20,v-5,hero-106+24*Math.cos(j*3+t*30),v+j*6,hero-20,v+5])
      }
      if(blaze)acGlow(c,hero,z,78,'#fff49fbf')
    }
    let leg=Math.sin(road*.079),bounce=y?0:Math.abs(leg)*3;
    c.save();c.translate(hero,floor-y-bounce);
    if(stompPop>0){
      const s=Math.sin(stompPop/.25*Math.PI);
      c.scale(1-s*.14,1+s*.22);
    }else if(grind)c.scale(1.1,.84);
    else if(duck)c.scale(1.23,.5);
    else if(land)c.scale(1+land*.8,1-land*1.1);
    else if(y)c.rotate(clamp(-vy*.0002,-.15,.14));
    const outline='#773038',base='#fa6635',light='#fe9842';
    // Two jointed legs with separate heel and toe poses.
    function foot(d,col){
      let f=y?(d===1?1:-1):leg*d;
      let a=d*7+f*12,b=(y?7:Math.max(0,Math.cos(road*.079)*d)*10);
      acPoly(c,col,[d*7-8,-24,d*7+5,-23,a+4,-9-b,a-2,-5-b,a-7,-11-b],outline,2);
      rr(c,a-8,-11-b,23,11,5,outline);rr(c,a-4,-10-b,17,5,2,'#ffce84')
    }
    foot(-1,'#d13b2c');
    acPoly(c,base,[-12,-36,-38,-31,-58,-47,-46,-22,-20,-13,0,-14],outline,3);
    for(let j=0;j<3;j++)acPoly(c,'#db3a32',[-33+j*9,-31-j*4,-31+j*9,-41-j*4,-22+j*9,-32-j*4]);
    acDisc(c,0,-32,24,outline,21);acDisc(c,0,-33,22,base,19);
    acDisc(c,7,-30,14,'#ffcb6d',15);
    acPoly(c,'#c72d41',[-2,-45,-32,-52+leg*3,-59,-49-leg*4,-48,-42,-32,-45+leg*3,-8,-38]);
    rr(c,-7,-48,34,12,5,'#f32e46');
    foot(1,base);
    rr(c,-2,-75,44,34,12,outline);
    rr(c,1,-73,39,30,10,light);
    rr(c,17,-58,35,17,7,outline);rr(c,15,-58,34,14,5,'#ffc16b');
    rr(c,3,-69,41,18,8,'#15253f');rr(c,20,-67,19,13,5,'#235775');
    acPoly(c,'#9df6fd',[27,-66,32,-66,26,-55,21,-55]);acDisc(c,43,-53,1.9,outline);
    rr(c,11,-39,19,9,4,outline);rr(c,13,-39,15,6,3,light);
    c.restore()
  }
  function drawHiFlag(){
    const fx=hero+(hiTarget*20-road);
    if(fx<-70||fx>1020)return;
    c.save();c.translate(fx,floor);
    acDisc(c,0,2,18,'#2c102855',4);
    // Checkered desert track finish strip + vertical pole + waving HI pennant!
    for(let j=0;j<4;j++)rr(c,-5,j*7,10,4,1,j%2?'#fff6d1':'#251b38');
    rr(c,-3,-102,6,104,3,'#241a38','#fff3c4',1.2);
    acDisc(c,0,-104,5,'#ffd85a');
    const wave=Math.sin(t*11)*4;
    const flagCol=hiPassed?'#48f0a4':'#ff5468';
    acPoly(c,flagCol,[2,-98,64,-87+wave,2,-72],'#241a38',2);
    acPoly(c,'#ffffff44',[4,-94,48,-87+wave*.7,4,-83]);
    rr(c,-32,-124,64,20,7,'#1d1433e6',hiPassed?'#48f0a4':'#ffd85a',1.5);
    txt(c,(isRealHi?'HI ':'')+(hiTarget)+'m',0,-113,12,hiPassed?'#48f0a4':'#ffd85a','center',800);
    c.restore();
  }
  function draw(){
    function mix(a,b){
      let rgb=[];
      for(let k=2;k>=0;k--){
        let daylight=a>>(8*k)&255,dusk=b>>(8*k)&255;
        rgb.push(Math.round(daylight+(dusk-daylight)*night))
      }
      return 'rgb('+rgb.join(',')+')'
    }
    c.fillStyle=acFade(c,0,floor,mix(0xff9c6c,0x101032),mix(0xffc47e,0x35285a),mix(0xffe89c,0x7d4f7f));
    c.fillRect(0,0,960,540);
    // Twinkling constellations & occasional shooting star during 700-pt night cycles!
    if(night>.03){
      c.save();
      for(let [x,z,r,ph] of stars){
        c.globalAlpha=night*(.5+.5*Math.sin(t*3.2+ph));
        acDisc(c,acMod(x-road*.015,960),z,r,'#fff5e4');
      }
      const shootPhase=(t*.35)%1;
      if(shootPhase<.18){
        const sx=860-shootPhase*1900,sy=48+shootPhase*340;
        c.globalAlpha=night*(1-shootPhase/.18)*.85;
        c.strokeStyle='#fff7d6';c.lineWidth=2;
        c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+62,sy-16);c.stroke();
      }
      c.restore();
    }
    let cy=125+night*300;
    acGlow(c,730,cy,154,'#fff29566');acDisc(c,730,cy,62,'#fff3b6');
    // Authentic waxing crescent moon rising cleanly every 700-pt night phase
    const moonY=457-night*336;
    if(night>.05){
      c.save();c.globalAlpha=night;
      acGlow(c,264,moonY,86,'#c8dcff55');
      acDisc(c,264,moonY,32,'#eef3ff');
      const phaseCut=18+((Math.floor(lastCycle/2))%3)*5;
      acDisc(c,264-phaseCut*.42,moonY-6,26,mix(0xffc47e,0x272048));
      c.restore();
    }
    for(let i=0;i<5;i++){
      const x=acMod(i*239-road*.065,1200)-120,z=101+(i*72)%127;
      rr(c,x-69,z,142,9,6,'#fff4e444');rr(c,x-42,z-10,67,11,6,'#fff4e444')
    }
    c.save();c.globalAlpha=.74-.38*night;
    for(let i=0;i<3;i++){
      const x=acMod(412+i*497-road*.12,1550)-36;
      balloon(x,131+(i%2)*36+12*Math.sin(t*.64+i),[1,.68,.44][i],['#c04354','#52649c','#e98042'][i])
    }
    c.restore();
    // Three crisp parallax layers of desert mesas & sandstone buttes with saguaro silhouettes!
    for(let i=0;i<3;i++){
      let spacing=[435,320,218][i],base=345+i*40;
      c.save();c.translate(-acMod(road*[.09,.2,.42][i],spacing*3),base);
      const col=[mix(0xf4a15c,0x583e6e),mix(0xe77b4e,0x3d2f58),mix(0xad4d45,0x231b40)][i];
      const rimCol=mix(0xffdd8c,0x9d86c4);
      c.fillStyle=col;c.fillRect(0,-1,960+spacing*3,floor-base+2);
      for(let j=-1;j<=960/spacing+3;j++){
        let x=j*spacing,h=[144,102,60][i]*(.68+acMod(j,3)*.26);
        c.save();c.translate(x,0);c.scale(spacing/300,h/100);
        acPoly(c,col,[-5,1,-5,-22,41,-49,63,-52,74,-86,86,-88,89,-100,159,-100,166,-88,182,-85,192,-49,211,-40,239,-39,278,-25,305,-22,305,1]);
        acPoly(c,rimCol+'77',[89,-100,159,-100,162,-94,87,-94]);
        acPoly(c,'#641b392b',[63,-52,121,-52,142,-45,196,-45,199,-41,131,-41,109,-47,43,-47]);
        if(acMod(j,3)===1&&i!==2){
          acPoly(c,col,[182,-62,207,-77,212,-118,235,-118,244,-76,265,-24,182,-21]);
          acPoly(c,rimCol+'55',[212,-118,235,-118,236,-113,211,-113]);
          acPoly(c,'#42173633',[223,-117,235,-117,244,-76,265,-24,238,-35])
        }
        // Subtle distant saguaro silhouette on front desert ridge
        if(i===2&&acMod(j,2)===0){
          rr(c,250,-56,6,34,3,col);rr(c,241,-44,10,5,2,col);rr(c,241,-52,5,12,2,col);
          rr(c,255,-40,9,5,2,col);rr(c,259,-49,5,13,2,col);
        }
        acPoly(c,'#47153a26',[117,-99,159,-99,166,-88,182,-85,192,-49,211,-40,236,-39,274,-24,140,-27,161,-49,145,-84,124,-86]);
        c.restore()
      }
      c.restore()
    }
    c.fillStyle=mix(0xe57b46,0x423052);c.fillRect(0,floor,960,115);
    c.fillStyle=mix(0xffcf74,0xc88894);c.fillRect(0,floor,960,10);
    for(const [x,z,w,r]of pebbles){
      c.fillStyle=r>.65?'#fbddb850':'#4a0e3429';c.fillRect(acMod(x-road,984)-24,z,w,4)
    }
    for(let i=0;i<9;i++){
      const x=acMod(i*137-road,1233)-120,h=8+(i%4)*5;
      acPoly(c,'#6113393c',[x,435,x+28,435,x+17,435+h,x+8,439,x-19,443]);
      acPoly(c,'#ffe79c70',[x+46,444+h,x+61,440+h,x+73,444+h])
    }
    drawHiFlag();
    acDisc(c,hero,floor+3,Math.max(10,44-y*.125),'#501c3d66',6);
    drawRails();
    for(let o of obstacles){
      if(o.ash)continue;
      if(o.x>1040&&!o.mark)continue;
      if(o.bug)beetle(o);
      else if(o.fly)flyer(o);
      else{
        cactus(o.x,o.h);if(o.pair)cactus(o.x+47,o.h-9);
      }
      if(o.star){
          c.save();c.translate(o.x,floor-(o.high?321:167)+Math.sin(t*4+o.phase)*4);
          acGlow(c,0,0,36,'#ffe442bf');acPoly(c,'#ffb511',[0,-18,13,0,0,18,-13,0],'#fffee1',3);
          acPoly(c,'#fff9ae',[0,-11,0,6,-8,0]);c.restore()
      }
    }
    // Crisp sandy dust kick-up clouds from running, ducking & landing!
    for(const p of dust){
      c.save();c.globalAlpha=clamp(p.life/p.max,.05,1)*.68;
      acDisc(c,p.x,p.y,p.r,p.col,p.r*.62);
      c.restore();
    }
    if(spring>0){
      c.save();c.globalAlpha=spring*1.8;
      for(let j=0;j<3;j++)rr(c,hero-34+j*13,floor-y+6,6,30+j*9,3,'#98ffed');
      c.restore()
    }
    if(armor||immune){
      acDisc(c,hero,floor-y-34,57,'#5ffcff3d',54);
      c.lineWidth=3;c.strokeStyle=armor?'#b9ffff':'#fff6a8';c.stroke()
    }
    runner();
    // HUD: Distance + Chrome Dino HI badge + Mode Pill + Shards
    const distM=Math.floor(road/20),curScore=distM+bonus;
    rr(c,24,20,248,44,22,'#231738cc',milestoneBlink>0?'#ffea75':'#ffffff28',1.5);
    txt(c,distM+' m',82,42,20,'#fff5df','center',800);
    txt(c,'HI '+String(Math.max(hiTarget,distM)).padStart(3,'0')+'m',198,42,15,hiPassed?'#65ffb8':'#ffda7d','center',800);
    rr(c,791,20,145,44,22,'#231738cc','#ffffff24',1.4);
    acPoly(c,'#ffcb41',[817,30,826,42,817,54,808,42],'#ffeab3',2);
    txt(c,shards,876,42,19,'#fff5df');
    if(shells){
      rr(c,375,20,210,44,22,'#231738cc',chain?'#83fff1':'#ffffff24',1.4);
      txt(c,chain?'STOMP ×'+chain:'BEST ROW  '+record,480,42,18,chain?'#83fff1':'#fff5df')
    }
    if(skyRoute){
      rr(c,375,20,210,44,22,'#231738cc','#ffffff24',1.4);
      txt(c,y>0&&aerial?'JUMP USED':'DOUBLE JUMP',480,42,17,'white');
    }
    if(!shells&&!skyRoute){
      const flashHide=milestoneBlink>0&&Math.floor(milestoneBlink*14)%2===0;
      rr(c,386,20,188,44,22,'#231738cc',night>.5?'#94a8ff66':'#ffd87555',1.4);
      txt(c,(night>.5?'☾ ':'☀ ')+String(curScore).padStart(5,'0'),480,42,18,flashHide?'#fff':(night>.5?'#cfe0ff':'#ffe799'),'center',800);
    }
    for(let j=0;j<3;j++)rr(c,808+j*39,70,34,8,4,armor?'#67f3ff':j<shards%3?'#ffdf52':'#30244988');
    const activeRail=tracks.find(r=>r.ring>=hero-42&&r.x<950);
    if(blaze||activeRail){
      rr(c,305,466,350,40,19,'#281b3ce0');
      if(blaze){
        txt(c,'SUN BLAZE',480,483,20,'#ffec86');
        rr(c,350,497,260*blaze/4.8,4,2,'#ffec86')
      }else{
        txt(c,'LEAP ON GOLD',423,486,19,'#ffec86');
        for(let i=0;i<3;i++){
          const x=544+i*35;
          acDisc(c,x,486,10,i<activeRail.group.rings?'#fff095':'#4a3349');
          c.strokeStyle='#ffcb55';c.lineWidth=3;c.stroke()
        }
      }
    }
    rr(c,785,451,150,67,22,duck?'#17122edb':'#28173188','#fff9df77',2);
    txt(c,y?'↓  DIVE':'↓  DUCK',860,484,21,'#fff6e9')
  }
  return{draw,update,key(k){if(['Space','KeyW','ArrowUp'].includes(k))jump()},
    pointer(type,x,z){
      if(type==='down'){
        if(x>752&&z>419)touchDuck=true;else jump()
      }else if(type==='up')touchDuck=false
    }}
}

// === drift ===
function drift(g){
  const c=g.ctx,W=960,H=540,TAU=Math.PI*2;
  let ship={x:W/2,y:H/2,vx:0,vy:0,a:-Math.PI/2};
  let t=0,wave=1,lives=3,total=0,shield=2,cooldown=0,charge=0,thrust=false,turnDir=0;
  let aim=null,transition=0,plasma=0,rockCount=0;
  let rocks=[],shots=[],cells=[],jets=[],hostile=[],boss=null,rapid=0;
  let shipTrail=[],trailTick=0,ufo=null,ufoTimer=9.5,ufoAlarm=0,ufoTone=0;
  const rank=[0,0,0],kits=['SEEKERS','ORBIT','NOVA'],hues=['#ffb554','#5bf7eb','#d898ff'];
  let refitted=false,choosing=false,focus=0,salvo=0,blast=null;
  const drones=[0,0];
  const mint='#66ffe1',range=248,refill=3.2;
  let dash=null,stock=2,tank=0,wake=null;
  function cut(){
    if(dash||!stock||transition>0)return;
    stock--;
    dash={a:ship.a,dx:Math.cos(ship.a),dy:Math.sin(ship.a),left:range,hits:0,ram:false};
    wake={x:ship.x,y:ship.y,a:ship.a,length:0,life:.48};
    shield=Math.max(shield,.62);
    g.fx('jump');g.ring?.(ship.x,ship.y,mint,74);g.note?.(74,.09,'sawtooth',.16);
    g.burst(ship.x,ship.y,mint,12)
  }
  function refund(){
    if(++stock===2)tank=0
  }
  function destroyUfo(byCut=false){
    if(!ufo)return;
    const u=ufo;ufo=null;ufoTimer=Math.max(8,14-wave*.6);
    const pts=byCut?600:400;
    total+=pts;g.score(total);
    g.hitstop?.(.05);g.flash?.('#ff6bd6',.24);
    g.ring?.(u.x,u.y,'#ff6bd6',145);g.ring?.(u.x,u.y,'#ffffff',75);
    g.chord?.([64,71,76,83],.28,'triangle',.3);
    g.shake(6);g.fx('boom');g.burst(u.x,u.y,'#ff7be5',36);
    g.popup(u.x,u.y-24,(byCut?'UFO CUT  +':'UFO DOWN  +')+pts,'#ff94ec');
    cells.push({x:u.x,y:u.y,ttl:9.5,kind:Math.floor(gameRoll()*4)});
  }
  function fly(dt){
    const d=dash,travel=Math.min(d.left,1180*dt);
    d.left-=travel;wake.length+=travel;
    ship.x=acMod(ship.x+d.dx*travel,W);
    ship.y=acMod(ship.y+d.dy*travel,H);
    ship.vx=d.dx*126;ship.vy=d.dy*126;
    for(let i=rocks.length-1;i>=0;i--){
      if(distance(rocks[i],ship)>rocks[i].r+24)continue;
      split(i,true);
      if(++d.hits===1)g.medal(0);
      if(d.hits===2){
        refund();g.medal(1);
        g.popup(ship.x,ship.y-60,'DOUBLE CUT  +1 DASH',mint)
      }
    }
    if(ufo&&distance(ufo,ship)<=ufo.r+24){
      destroyUfo(true);
      if(++d.hits===2){refund();g.medal(1);g.popup(ship.x,ship.y-60,'DOUBLE CUT  +1 DASH',mint)}
    }
    for(let i=hostile.length-1;i>=0;i--){
      const p=hostile[i];
      if(distance(p,ship)>p.r+38)continue;
      hostile.splice(i,1);
      const tgt=boss||ufo;
      if(tgt){
        const a=Math.atan2(delta(tgt.y,p.y,H),delta(tgt.x,p.x,W));
        shots.push({...p,dx:Math.cos(a),dy:Math.sin(a),seek:true,returning:true,ttl:2,trail:[]});
      }
      g.fx('hit');g.ring?.(p.x,p.y,mint,58);g.burst(p.x,p.y,mint,9)
    }
    if(boss&&!d.ram&&distance(boss,ship)<=boss.radius+23){
      d.ram=true;
      for(let i=0;i<4&&boss;i++)hitBoss();
      g.shake(4)
    }
    if(!d.left){
      dash=null;
      g.burst(ship.x,ship.y,mint,8)
    }
  }
  function equip(i){
    if(!choosing||!kits[i]||rank[i]>=2)return;
    rank[i]++;choosing=false;transition=.65;
    g.fx('score');g.chord?.([67,72,76],.22,'triangle',.26);
    g.popup(ship.x,ship.y-42,kits[i]+' '+rank[i],hues[i])
  }
  function satellite(i){
    const a=t*3.35+i*Math.PI;
    return{x:acMod(ship.x+54*Math.cos(a),W),y:acMod(ship.y+54*Math.sin(a),H)}
  }
  function impact(p,radius){
    let hit=false;
    for(let i=hostile.length-1;i>=0;i--){
      const b=hostile[i];
      if(distance(b,p)<radius+b.r){
        g.burst(b.x,b.y,hues[1],5);hostile.splice(i,1);hit=true
      }
    }
    for(let i=rocks.length-1;i>=0;i--){
      if(distance(rocks[i],p)<radius+rocks[i].r){split(i);hit=true}
    }
    if(ufo&&distance(ufo,p)<radius+ufo.r){destroyUfo(false);hit=true}
    if(boss&&distance(boss,p)<radius+boss.radius){
      for(let j=0;j<(radius>20?3:1)&&boss;j++)hitBoss();
      hit=true
    }
    return hit
  }
  function steer(s,dt){
    let best=Infinity,target=boss||ufo;
    if(target)best=distance(target,s);
    for(const r of rocks){
      const d=distance(r,s);
      if(d<best){best=d;target=r}
    }
    if(!target)return;
    const a=Math.atan2(s.dy,s.dx);
    const b=Math.atan2(delta(target.y,s.y,H),delta(target.x,s.x,W));
    const dir=a+clamp(delta(b,a,TAU),-12*dt,12*dt);
    s.dx=Math.cos(dir);s.dy=Math.sin(dir);
    s.vx=s.dx*435;s.vy=s.dy*435
  }
  const picks=[
    {name:'TRIPLE SHOT',color:'#ffb95e'},
    {name:'SHIELD',color:'#66edff'},
    {name:'RAPID FIRE',color:'#e39aff'},
    {name:'REPAIR',color:'#68f2ad'}
  ];
  const commanders=[
    {name:'SOLAR JACKAL',color:'#ff6a69',shade:'#8d325f'},
    {name:'ION MANTA',color:'#da84ff',shade:'#5f31b6'},
    {name:'PRISM WARDEN',color:'#ffbe4b',shade:'#a64639'}
  ];
  const sectors=[
    ['#090920','#6c2dc369','#2237bc50','#c796f9','#523289','#180b42'],
    ['#041627','#14988766','#154bcc50','#98ffde','#16798f','#132252'],
    ['#160c25','#cc386361','#9621d750','#ffb278','#ac4963','#361241']
  ];
  const {line,disc,poly}=motionArt(c);
  const stars=Array.from({length:155},()=>[rand(0,W),rand(0,H),rand(.4,1.65),rand(0,6)]);
  const delta=(x,y,w)=>acMod(x-y+w/2,w)-w/2;
  const distance=(a,b)=>Math.hypot(delta(a.x,b.x,W),delta(a.y,b.y,H));
  function move(p,dt){
    p.x=acMod(p.x+p.vx*dt,W);p.y=acMod(p.y+p.vy*dt,H)
  }
  function rock(x,y,size,a){
    let r=[15,28,47][size];
    let speed=rand(47,85)+Math.min(wave*9,95)+(2-size)*34;
    const vertices=[];
    for(let i=0;i<11;i++){
      let angle=TAU*i/11,rad=r*rand(.86,1.15);
      vertices.push(Math.cos(angle)*rad,Math.sin(angle)*rad)
    }
    return{x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r,vertices,size,a:rand(0,TAU),rot:rand(-1,1)}
  }
  function field(){
    stock=2;tank=0;ufo=null;ufoTimer=Math.max(6.5,10.5-wave*.45);
    if(wave%3===0){
      const type=(wave/3-1)%3,health=21+3*wave;
      boss={...commanders[type],type,x:480,y:156,age:0,hp:health,max:health,
        next:2.25,flash:0,volley:0,angle:Math.PI/2,base:gameRoll()*TAU,
        radius:44,stage:0};
      cooldown=0;
      // Clear a safe approach lane before the first telegraphed volley.
      ship.x=480;ship.y=418;ship.vx=ship.vy=0;ship.a=-Math.PI/2;shots=[];jets=[];shipTrail=[];
      g.ring?.(boss.x,boss.y,boss.color,165);g.flash?.(boss.color,.2);
      g.chord?.([50,57,62],.35,'sawtooth',.22);
      g.burst(boss.x,boss.y,boss.color,24);
      return
    }
    for(let i=0;i<Math.min(3+wave,10);i++){
      // The first wave gives the pilot a clean practice pass.
      const a=wave===1&&i===3?-Math.PI/2+rand(-.08,.08):TAU*(i+gameRoll()*.7)/Math.min(3+wave,10);
      const x=ship.x+Math.cos(a)*rand(260,420),y=ship.y+Math.sin(a)*rand(205,250);
      rocks.push(rock(acMod(x,W),acMod(y,H),2,rand(0,TAU)))
    }
  }
  field();
  function relocate(){
    // Pick the safest of several destinations, including across the seam.
    let best=-Infinity,point={x:480,y:270};
    for(let i=0;i<40;i++){
      const p={x:rand(65,895),y:rand(63,461)};
      let safe=distance(ship,p)-145;
      for(const r of rocks)safe=Math.min(safe,distance(r,p)-r.r);
      if(boss)safe=Math.min(safe,distance(boss,p)-80);
      if(ufo)safe=Math.min(safe,distance(ufo,p)-70);
      for(const bullet of hostile)safe=Math.min(safe,distance(bullet,p)-bullet.r);
      if(safe>best){point=p;best=safe}
    }
    ship.x=point.x;ship.y=point.y;ship.vx=ship.vy=0;shipTrail=[];
    g.ring?.(ship.x,ship.y,'#82f6ff',96);g.burst(ship.x,ship.y,'#82f6ff',22)
  }
  function warp(){
    if(cooldown>0||dash)return;
    g.fx('jump');g.burst(ship.x,ship.y,'#d3abff',28);g.shake(2.5);
    if(rank[2]){
      blast={x:ship.x,y:ship.y,r:rank[2]===1?145:210,life:.4};
      g.ring?.(ship.x,ship.y,hues[2],blast.r);g.flash?.(hues[2],.18);
      impact(blast,blast.r)
    }else g.ring?.(ship.x,ship.y,'#d3abff',85);
    relocate();cooldown=3.5-rank[2]*.55;shield=Math.max(1,shield)
  }
  function shoot(){
    if(charge>0)return;
    // Gentle aim assistance within the nose cone. Lead fast targets and compensate for inertia.
    let adjust=0,closest=.14;
    const guide=target=>{
      const x=delta(target.x,ship.x,W),y=delta(target.y,ship.y,H),travel=Math.hypot(x,y)/650;
      const bearing=Math.atan2(y+((target.vy||0)-ship.vy)*travel,x+((target.vx||0)-ship.vx)*travel);
      const turn=delta(bearing,ship.a,TAU);
      if(Math.abs(turn)<closest){adjust=turn;closest=Math.abs(turn)}
    };
    if(boss)guide(boss);
    if(ufo)guide(ufo);
    for(const rock of rocks)guide(rock);
    const angles=plasma>0?[adjust-.21,adjust,adjust+.21]:[adjust];
    for(let a of angles){
      const dx=Math.cos(ship.a+a),dy=Math.sin(ship.a+a);
      shots.push({x:ship.x+dx*19,y:ship.y+dy*19,vx:ship.vx+dx*650,vy:ship.vy+dy*650,dx,dy,ttl:1.02,trail:[]})
    }
    if(rank[0]&&++salvo>=(rank[0]===1?6:4)){
      salvo=0;
      shots.push({x:ship.x,y:ship.y,vx:0,vy:0,dx:Math.cos(ship.a),dy:Math.sin(ship.a),seek:true,ttl:1.5,trail:[]})
    }
    g.fx('shoot');charge=rapid>0?.076:.146
  }
  let salvage=0;
  function split(i,cut=false){
    const r=rocks.splice(i,1)[0],pts=(cut?[100,250,525]:[100,50,25])[r.size];
    const secCol=sectors[Math.floor((wave-1)/3)%3][3];
    total+=pts;rockCount++;g.score(total);g.fx('boom');g.shake(cut?4.5:1.6+r.size*1.1);
    // Shockwave ring & crisp impact flash on asteroid shatters!
    g.ring?.(r.x,r.y,cut?mint:secCol,34+r.r*1.55);
    if(cut||r.size===2){
      g.flash?.(cut?mint:secCol,cut?.15:.08);
      g.hitstop?.(cut?.028:.014);
    }
    g.note?.(56-r.size*6,.1,'triangle',.2);
    g.popup(r.x,r.y,(cut?'CUT  +':'+')+pts,cut?mint:'#f2cf85');
    g.burst(r.x,r.y,cut?mint:'#ebc6ff',11+r.size*5);
    if(r.size&&!cut){
      const a=Math.atan2(r.vy,r.vx);
      for(let s of [-1,1]){
        let angle=a+s*rand(.79,1.51);
        const frag=rock(r.x,r.y,r.size-1,angle);
        move(frag,.07);rocks.push(frag)
      }
    }
    // A clean cut pays for every fragment it vaporizes.
    const value=cut?[1,3,7][r.size]:1;
    for(let k=0;k<value;k++){
      if(++salvage%5)continue;
      const kind=[0,1,2,0,3,2][(salvage/5-1)%6];
      cells.push({x:r.x,y:r.y,ttl:9,kind})
    }
    if(!rocks.length&&!boss)clearWave()
  }
  function clearWave(){
    transition=1.4;total+=wave*250;g.score(total);g.fx('clear');
    g.chord?.([64,68,71,76],.32,'triangle',.28);
    hostile.length=0;ufo=null;
  }
  function hitBoss(){
    const b=boss;
    b.hp--;b.flash=.082;g.fx('hit');
    g.burst(b.x+rand(-30,30),b.y+rand(-25,25),b.color,4);
    if(b.hp<=0){
      total+=1200+wave*100;g.score(total);
      g.hitstop?.(.09);g.flash?.('#ffffff',.42);
      g.ring?.(b.x,b.y,b.color,245);g.ring?.(b.x,b.y,'#ffffff',150);
      g.chord?.([60,64,67,72,76],.45,'triangle',.32);
      g.shake(10);g.fx('boom');g.burst(b.x,b.y,b.color,63);g.burst(b.x,b.y,'#f5fffe',32);
      g.popup(b.x,b.y-28,b.name+' DOWN',b.color);
      boss=null;lives=Math.min(lives+1,5);clearWave()
    }else if(b.hp/b.max<=(2-b.stage)/3){
      cells.push({x:b.x,y:b.y+76,kind:b.stage===0?2:1,ttl:8});
      b.stage++;
      // Shockwave rings & impact flash on boss phase shifts!
      g.hitstop?.(.058);g.flash?.(b.color,.28);
      g.ring?.(b.x,b.y,b.color,185);g.ring?.(b.x,b.y,'#ffffff',108);
      g.chord?.([55,62,67,74],.32,'sawtooth',.24);
      g.shake(6);g.popup(b.x,b.y-62,'PHASE '+(b.stage+1),b.color)
    }
  }
  function pattern(b){
    const angles=[];
    if(b.type===0){
      const n=b.stage===2?3:2;
      for(let i=-n;i<=n;i++)angles.push(b.angle+i*.205)
    }else if(b.type===1||b.volley%2===1){
      const n=(b.type===1?10:12)+2*b.stage;
      for(let i=0;i<n;i++)angles.push(b.base+b.volley*.31+i*TAU/n)
    }else{
      for(const a of [-.33,0,.33])angles.push(b.angle+a)
    }
    return angles
  }
  function advanceBoss(dt){
    const b=boss;
    if(!b)return;
    const oldX=b.x,oldY=b.y;
    b.age+=dt;b.flash=Math.max(0,b.flash-dt);
    const freq=[.57,.74,.69][b.type];
    const path=freq*b.age;
    b.x=480+Math.sin(path)*[257,195,269][b.type];
    b.y=156+Math.sin(b.type===1?path*2:b.type===2?path*1.5:path+.24*b.age)*[42,62,51][b.type];
    b.vx=(b.x-oldX)/dt;b.vy=(b.y-oldY)/dt;
    b.next-=dt;
    if(b.next>.32)b.angle=Math.atan2(ship.y-b.y,ship.x-b.x);
    if(b.next<=0){
      for(const a of pattern(b)){
        const speed=([178,136,166][b.type]+b.stage*18+Math.min(44,wave*2));
        const dx=Math.cos(a),dy=Math.sin(a);
        hostile.push({x:b.x+dx*45,y:b.y+dy*45,vx:speed*dx,vy:speed*dy,r:b.type===2?8:6,col:b.color})
      }
      b.volley++;b.next=[1.48,1.75,1.44][b.type]-.11*b.stage;
      g.fx('shoot')
    }
  }
  function advanceUfo(dt){
    if(!boss&&transition<=0&&!ufo&&rocks.length>=2){
      if((ufoTimer-=dt)<=0){
        const dir=gameRoll()<.5?1:-1;
        ufo={
          x:dir>0?-28:W+28,y:rand(96,H-110),baseY:0,
          vx:dir*(105+Math.min(55,wave*7)),vy:0,r:22,age:0,
          fireCd:1.95,telegraph:0,aimA:0,beamFlash:0
        };
        ufo.baseY=ufo.y;ufoAlarm=0;
        g.popup(480,104,'⚠ SAUCER UFO DETECTED','#ff7be5');
        g.note?.(77,.16,'triangle',.18);
      }
    }
    if(!ufo)return;
    ufo.age+=dt;ufo.beamFlash=Math.max(0,ufo.beamFlash-dt);
    const oldY=ufo.y;
    ufo.x+=ufo.vx*dt;
    ufo.y=clamp(ufo.baseY+Math.sin(ufo.age*2.1)*52,66,H-82);
    ufo.vy=(ufo.y-oldY)/Math.max(dt,.001);
    // Classic pulsing UFO saucer alarm tone
    if((ufoAlarm-=dt)<=0){
      ufoAlarm=.44;ufoTone=1-ufoTone;
      g.note?.(ufoTone?77:70,.14,'triangle',.12);
    }
    // Telegraphed laser beam sightline -> plasma bolt discharge
    if(ufo.telegraph>0){
      ufo.telegraph-=dt;
      if(ufo.telegraph>.22)ufo.aimA=Math.atan2(ship.y-ufo.y,ship.x-ufo.x);
      if(ufo.telegraph<=0){
        const spd=275+Math.min(70,wave*10),dx=Math.cos(ufo.aimA),dy=Math.sin(ufo.aimA);
        hostile.push({x:ufo.x+dx*22,y:ufo.y+dy*22,vx:dx*spd,vy:dy*spd,r:7,col:'#ff5ce0',ufoShot:true});
        ufo.beamFlash=.18;ufo.fireCd=Math.max(1.55,2.4-wave*.08);
        g.fx('shoot');g.note?.(86,.1,'sawtooth',.14);g.ring?.(ufo.x,ufo.y,'#ff5ce0',52);
      }
    }else if((ufo.fireCd-=dt)<=0&&ufo.x>42&&ufo.x<W-42){
      ufo.telegraph=.76;
      ufo.aimA=Math.atan2(ship.y-ufo.y,ship.x-ufo.x);
    }
    if((ufo.vx>0&&ufo.x>W+48)||(ufo.vx<0&&ufo.x<-48)){
      ufo=null;ufoTimer=Math.max(8,14-wave*.5);
    }
  }
  function update(dt){
    if(choosing)return;
    t+=dt;
    if(blast&&(blast.life-=dt)<=0)blast=null;
    if(transition>0&&(transition-=dt)<=0){
      if(!refitted&&rank.some(n=>n<2)){
        choosing=true;focus=rank.findIndex(n=>n<2);refitted=true;aim=null;return
      }
      refitted=false;wave++;field();shield=Math.max(shield,1.65)
    }
    if(stock<2&&(tank+=dt)>=refill){tank=0;refund()}
    if(wake&&(wake.life-=dt)<=0)wake=null;
    rapid=Math.max(0,rapid-dt);
    advanceBoss(dt);
    advanceUfo(dt);
    for(const p of hostile){p.x+=p.vx*dt;p.y+=p.vy*dt}
    hostile=hostile.filter(p=>p.x>=-14&&p.x<=W+14&&p.y>=-14&&p.y<=H+14);
    cooldown=Math.max(0,cooldown-dt);shield=Math.max(0,shield-dt);charge-=dt;plasma=Math.max(0,plasma-dt);
    if(dash){
      thrust=false;turnDir=0;fly(dt)
    }else{
      turnDir=Number(!!(g.down('ArrowRight')||g.down('KeyD')))-Number(!!(g.down('ArrowLeft')||g.down('KeyA')));
      thrust=g.down('ArrowUp')||g.down('KeyW');
      if(aim){
        let dx=aim.x-ship.x,dy=aim.y-ship.y;
        let error=delta(Math.atan2(dy,dx),ship.a,TAU);
        ship.a+=clamp(error,-dt*7,dt*7);
        thrust=thrust||(Math.hypot(dx,dy)>80&&Math.abs(error)<.82)
      }else ship.a+=turnDir*dt*4.5;
      let dx=Math.cos(ship.a),dy=Math.sin(ship.a);
      if(thrust){
        ship.vx+=dx*dt*385;ship.vy+=dy*dt*385;
        jets.push({x:ship.x-dx*15+rand(-2,2),y:ship.y-dy*15+rand(-2,2),vx:-dx*165+rand(-35,35),vy:-dy*165+rand(-35,35),ttl:.23,hot:gameRoll()<.45})
      }
      let drag=Math.exp(-dt*.3)/Math.max(1,Math.hypot(ship.vx,ship.vy)/365);
      ship.vx*=drag;ship.vy*=drag;move(ship,dt);
    }
    if((trailTick-=dt)<=0){
      trailTick=.015;
      shipTrail.push({x:ship.x,y:ship.y,a:ship.a,dash:!!dash,thrust:!!thrust});
      if(shipTrail.length>22)shipTrail.shift();
    }
    for(const jet of jets){move(jet,dt);jet.ttl-=dt}
    jets=jets.filter(j=>j.ttl>0);
    if(!dash&&(aim||g.down('Space'))&&transition<=0)shoot();
    for(const r of rocks){move(r,dt);r.a+=r.rot*dt}
    for(const shot of shots){
      if(shot.returning&&!boss&&!ufo){shot.ttl=0;continue}
      if(shot.trail){shot.trail.push([shot.x,shot.y]);if(shot.trail.length>7)shot.trail.shift()}
      if(shot.seek)steer(shot,dt);
      move(shot,dt);shot.ttl-=dt;
      if(boss&&distance(boss,shot)<boss.radius+4){
        shot.ttl=0;
        if(shot.returning){
          g.medal(2);g.ring?.(boss.x,boss.y,mint,125);g.popup(boss.x,boss.y+64,'REFLECT',mint);
          for(let j=0;j<2&&boss;j++)hitBoss()
        }
        if(boss)hitBoss();
        continue
      }
      if(ufo&&distance(ufo,shot)<ufo.r+5){
        shot.ttl=0;destroyUfo(false);continue
      }
      for(let i=rocks.length-1;i>=0;i--){
        if(distance(rocks[i],shot)<=rocks[i].r+2){
          shot.ttl=0;split(i);break
        }
      }
    }
    shots=shots.filter(s=>s.ttl>0);
    for(let i=0;i<rank[1];i++){
      drones[i]=Math.max(0,drones[i]-dt);
      if(!drones[i]&&impact(satellite(i),11))drones[i]=1.6
    }
    for(const cell of cells){
      cell.ttl-=dt;
      const d=distance(ship,cell);
      if(d<32){
        const kind=cell.kind||0,{color,name}=picks[kind];
        if(kind===0)plasma=8;
        if(kind===1)shield=Math.max(shield,6);
        if(kind===2)rapid=9;
        if(kind===3){
          if(lives<5)lives++;
          else{total+=500;g.score(total)}
        }
        cell.ttl=0;g.ring?.(ship.x,ship.y,color,72);g.note?.(76,.12,'triangle',.24);
        g.burst(ship.x,ship.y,color,12);g.fx('score');
        g.popup(ship.x,ship.y-20,name,color)
      }else if(d<147){
        cell.x=acMod(cell.x+delta(ship.x,cell.x,W)/d*204*dt,W);
        cell.y=acMod(cell.y+delta(ship.y,cell.y,H)/d*204*dt,H)
      }
    }
    cells=cells.filter(cell=>cell.ttl>0);
    const hit=rocks.some(r=>distance(ship,r)<r.r*.9+9)||
      (boss&&distance(ship,boss)<boss.radius+8)||
      (ufo&&distance(ship,ufo)<ufo.r+9)||
      hostile.some(p=>Math.hypot(p.x-ship.x,p.y-ship.y)<p.r+9);
    if(!shield&&hit){
      g.hitstop?.(.065);g.flash?.('#ff6e45',.35);g.ring?.(ship.x,ship.y,'#ff8c45',145);
      g.fx('boom');g.shake(9);g.burst(ship.x,ship.y,'#ff8c45',35);
      if(--lives===0){g.over('Hull breached','Wave '+wave+' · '+rockCount+' rocks destroyed');return}
      relocate();shield=2.75;cooldown=0;plasma=rapid=0
    }
  }
  function wrapped(p,r,paint){
    const xs=[p.x],ys=[p.y];
    if(p.x<r)xs.push(p.x+W);if(p.x>W-r)xs.push(p.x-W);
    if(p.y<r)ys.push(p.y+H);if(p.y>H-r)ys.push(p.y-H);
    for(const x of xs)for(const y of ys){
      c.save();c.translate(x,y);paint(p);c.restore()
    }
  }
  function drawRock(r){
    const secCol=sectors[Math.floor((wave-1)/3)%3][3];
    c.rotate(r.a);let verts=r.vertices;
    acPoly(c,acFade(c,-r.r,r.r*2,'#978fae','#57516e','#352d4c'),verts,secCol,1.8);
    for(let i=0;i<22;i+=2){
      let j=(i+2)%22,x=verts[i],y=verts[i+1],u=verts[j],v=verts[j+1];
      acPoly(c,(i%6===0?'#24193164':'#d2ccff24'),[x,y,u,v,u*.58,v*.58,x*.83,y*.83])
    }
    c.scale(r.r/45,r.r/45);
    for(let [x,y,radius] of [[-11,-10,12],[11,17,7],[14,-16,5]]){
      acDisc(c,x,y+2,radius,'#aa96c9',radius*.7);
      acDisc(c,x,y,radius,'#403754',radius*.7);
      acDisc(c,x-1,y+2,radius*.75,'#574769',radius*.5)
    }
  }
  function drawUfo(u){
    c.save();c.translate(u.x,u.y);
    // Telegraphed laser beam sightline & charging reticle!
    if(u.telegraph>0){
      const prog=1-u.telegraph/.76;
      c.save();
      c.strokeStyle='#ff5ce0';c.lineWidth=1.5+prog*2.5;c.globalAlpha=.32+prog*.68;
      c.setLineDash([8,8]);
      line('#ff5ce0',1.5+prog*2,0,0,Math.cos(u.aimA)*880,Math.sin(u.aimA)*880);
      c.setLineDash([]);
      // Converging charge ring around UFO core
      disc(0,0,34-prog*18,null,34-prog*18,'#ff9cf0',2);
      c.restore();
    }
    if(u.beamFlash>0){
      c.save();c.globalAlpha=u.beamFlash/.18;
      line('#ffffff',5,0,0,Math.cos(u.aimA)*120,Math.sin(u.aimA)*120);
      c.restore();
    }
    acGlow(c,0,0,54,'#ff4dd866');
    // Sleek neon flying saucer hull + glass dome + chasing lights
    disc(0,-6,13,'#88f6ff55',10,'#d4ffff',1.6);
    disc(-3,-9,4,'#ffffffbb',2.5);
    disc(0,3,24,'#251347',9,'#ff66e0',2.4);
    disc(0,5,17,'#ff47c844',4);
    for(let i=-2;i<=2;i++){
      const lit=((Math.floor(t*10)+i+5)%5)===0;
      disc(i*8.5,3,lit?3.2:2.1,lit?'#ffffff':'#66ffe1');
    }
    c.restore();
  }
  function drawShip(){
    if(shield>0){
      c.strokeStyle='#89e3ff';c.lineWidth=1.6;
      acDisc(c,0,0,28+Math.sin(t*14)*2,'#45b7ff29');c.stroke()
    }
    c.rotate(ship.a);
    // Multi-layered plasma thruster plume + side maneuvering verniers!
    if(thrust){
      const flick=Math.sin(t*68)*6+Math.cos(t*43)*3;
      acGlow(c,-22,0,38,'#38e8ff66');
      acPoly(c,'#ff549888',[-12,-9,-42-flick,0,-12,9]);
      acPoly(c,'#4ce8ffbb',[-12,-6.5,-34-flick*.8,0,-12,6.5]);
      acPoly(c,'#ffbe4d',[-12,-4.5,-26-flick*.55,0,-12,4.5]);
      acPoly(c,'#ffffff',[-11,-2.2,-19-flick*.3,0,-11,2.2]);
    }else{
      acPoly(c,'#88eeff99',[-11,-3,-19-Math.sin(t*22)*2,0,-11,3]);
    }
    if(turnDir){
      acPoly(c,'#66f7ffbb',[-10,-turnDir*10,-16,-turnDir*22,-4,-turnDir*12]);
    }
    for(const side of [-1,1]){
      acPoly(c,'#3566be',[-6,side*8,-20,side*20,-15,side*7],'#97ecff',1.4);
      line('#fb9e45',2,-14,side*12,-18,side*17)
    }
    acPoly(c,'#8cdbff',[23,0,-17,-15,-12,-4,-12,4,-17,15],'#eeffff',1.4);
    acPoly(c,'#4c82cd',[18,0,-17,15,-6,2]);
    acPoly(c,'#f1f6ff',[23,0,-13,-8,-12,7]);
    acPoly(c,'#0b4879',[11,0,-4,-4,-7,0,-4,4]);
    acPoly(c,'#40deff',[6,-1,-4,-3,-6,0]);
    rr(c,-15,-4,5,8,2,'#ffb772')
  }
  function drawBoss(b){
    c.save();c.translate(b.x,b.y);
    if(b.next<.55){
      c.save();c.setLineDash([6,9]);c.globalAlpha=.8-b.next;
      for(const a of pattern(b))line(b.color,2,0,0,Math.cos(a)*610,Math.sin(a)*610);
      c.restore()
    }
    c.rotate(b.type===1?b.age*.65:b.angle-Math.PI/2);
    const outline=b.flash?'#ffffff':b.color;
    acGlow(c,0,0,97,b.color+'77');
    const wings=[2,5,4][b.type];
    for(let i=0;i<wings;i++){
      c.save();
      if(b.type===0){
        if(i)c.scale(-1,1);
        acPoly(c,'#211b40',[18,-21,69,-52,78,-35,61,12,34,43,20,21],outline,2);
        poly(b.shade,29,-16,67,-45,53,7,34,30);
        line('#ffcab7',3,56,15,44,29)
      }else{
        c.rotate(TAU*i/wings);
        acPoly(c,'#190e36',[-27,-20,-14,-57,8,-68,27,-34,12,-20],outline,2.4);
        acPoly(c,b.shade,[-23,-20,8,-64,8,-31]);
        disc(3,-48,4,outline)
      }
      c.restore()
    }
    disc(0,0,40,'#13132e',40,outline,3);
    c.rotate(-b.age*2);
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);line(b.color,4,0,31,13,27)
    }
    disc(0,0,21,b.shade,21,outline,3);
    disc(0,0,b.flash?21:10+4*Math.sin(t*9),'#fff7eb');
    c.restore();
    rr(c,313,17,334,48,13,'#0c102ad9','#ffffff30');
    txt(c,b.name+'   ·   PHASE '+(b.stage+1),480,32,15,outline);
    rr(c,334,47,292,7,4,'#39294b');rr(c,334,47,292*b.hp/b.max,7,4,b.color)
  }
  function drawCell(cell){
    const kind=cell.kind||0,col=picks[kind].color;
    if(cell.ttl<1.75)c.globalAlpha=.72+.28*Math.cos(t*13);
    acGlow(c,0,0,29,col+'af');
    const r=16+Math.sin(t*6)*1.3;
    acPoly(c,'#111836',[0,-r,r,0,0,r,-r,0],col,2);
    if(kind===0)for(const n of [-1,0,1])line(col,2,n*3,5,n*5,-4);
    if(kind===1)acPoly(c,col,[-6,-6,0,-8,6,-6,5,1,0,7,-5,1]);
    if(kind===2)acPoly(c,col,[2,-9,-6,1,0,1,-2,9,6,-1,1,-1]);
    if(kind===3){line(col,4,0,-7,0,7);line(col,4,-7,0,7,0)}
  }
  function emblem(i,x,y,r){
    c.save();c.translate(x,y);c.scale(r/30,r/30);
    const col=hues[i];
    acGlow(c,0,0,52,col+'4a');
    if(i===0){
      c.rotate(.6);
      poly(col,0,-30,10,5,0,13,-10,5);
      poly('#fff8dc',0,-30,0,6,-8,3);
      line(col,4,-6,14,-6,23);line(col,4,3,17,3,30)
    }else if(i===1){
      disc(0,0,24,null,24,col,2);disc(0,0,8,col);
      for(const n of [-1,1])disc(n*18,-n*16,7,'#fff',7,col,3)
    }else{
      for(let k=0;k<8;k++){c.rotate(Math.PI/4);poly(col,0,-33,4,-9,-4,-9)}
      disc(0,0,7,'#fff')
    }
    c.restore()
  }
  function refit(){
    c.fillStyle='#04071bdc';c.fillRect(0,0,W,H);
    txt(c,'WAVE '+wave+' CLEAR    /    +'+wave*250,480,62,20,'#b6c8ff');
    txt(c,'Choose an upgrade',480,111,40,'#f6faff');
    const lines=rank[0]?['Homing missile','every 4 volleys']:['Homing missile','every 6 volleys'];
    const info=[lines,[rank[1]?'Second drone':'Guard drone','blocks impacts'],['Warp blasts',rank[2]?'210 px radius':'145 px radius']];
    kits.forEach((name,i)=>{
      const x=188+i*292,col=hues[i],full=rank[i]===2;
      c.save();if(full)c.globalAlpha=.52;
      rr(c,x-135,164,270,266,24,focus===i?'#202144':'#10152e',focus===i?col:'#434165',focus===i?4:2);
      rr(c,x-117,182,38,38,10,col);txt(c,String(i+1),x-98,202,23,'#120e26');
      emblem(i,x,219,32);
      txt(c,name,x,279,28,col);
      if(!full)info[i].forEach((str,n)=>txt(c,str,x,324+n*29,24,'#ecf3ff'));
      txt(c,full?'MAX':rank[i]?'LEVEL 2':'LEVEL 1',x,397,20,col);
      c.restore()
    });
    txt(c,'Tap a card   ·   1 / 2 / 3   ·   ← → and Enter',480,481,21,'#bbcef7')
  }
  function draw(){
    const sector=sectors[Math.floor((wave-1)/3)%3];
    c.fillStyle=sector[0];c.fillRect(0,0,W,H);
    acGlow(c,714,117,500,sector[1]);acGlow(c,155,457,455,sector[2]);
    // Geometry Wars subtle neon vector grid backdrop
    c.save();c.strokeStyle=sector[3]+'16';c.lineWidth=1;c.beginPath();
    for(let gx=0;gx<=W;gx+=48){c.moveTo(gx,0);c.lineTo(gx,H)}
    for(let gy=0;gy<=H;gy+=48){c.moveTo(0,gy);c.lineTo(W,gy)}
    c.stroke();c.restore();
    c.save();c.globalAlpha=.62;
    const px=744+Math.sin(t*.05)*12,py=147+Math.sin(t*.06)*8;
    acGlow(c,px,py,170,sector[3]+'3b');
    acDisc(c,px,py,94,acFade(c,py-94,188,...sector.slice(3)));
    c.save();c.clip();
    for(let i=0;i<11;i++){
      c.beginPath();c.ellipse(px,py-88+i*16,127,5,-.23,0,TAU);
      c.fillStyle=i%2?'#0f09302e':'#f9caef0e';c.fill()
    }
    c.restore();
    for(let i=0;i<3;i++){
      c.beginPath();c.ellipse(px,py,149+10*i,18+3*i,-.35,0,TAU);
      c.strokeStyle=sector[3]+'75';c.lineWidth=i===1?6:1.5;c.stroke()
    }
    disc(px-134,py+8,12,sector[4],12,sector[3],.8);
    for(let i=0;i<3;i++){
      const progress=(t*.23+i*.39)%1;
      const x=1080-progress*1240,y=progress*510-150+i*105;
      line(sector[3]+'66',1,x,y,x+64,y-26);disc(x,y,1.5,'#f3fcff')
    }
    for(const [x,y,r,phase]of stars){
      c.globalAlpha=.58+.3*Math.sin(phase+t);acDisc(c,acMod(x-t*r*1.75,W),y,r,'#e6ebff')
    }
    c.restore();
    // Crisp neon vector glow trails behind the ship (seam-safe)!
    if(shipTrail.length>1){
      c.save();c.lineCap='round';
      for(let i=1;i<shipTrail.length;i++){
        const p0=shipTrail[i-1],p1=shipTrail[i];
        if(Math.hypot(p1.x-p0.x,p1.y-p0.y)>120)continue;
        const u=i/shipTrail.length;
        const col=p1.dash?mint:p1.thrust?'#52ebff':'#7a9cff';
        c.globalAlpha=u*(p1.dash?.65:p1.thrust?.5:.25);
        line(col,u*(p1.dash?10:p1.thrust?5.5:2.5),p0.x,p0.y,p1.x,p1.y);
        for(const s of [-1,1]){
          const n0x=-Math.sin(p0.a)*11*s,n0y=Math.cos(p0.a)*11*s;
          const n1x=-Math.sin(p1.a)*11*s,n1y=Math.cos(p1.a)*11*s;
          c.globalAlpha=u*.28;
          line('#98f8ff',1.4,p0.x+n0x,p0.y+n0y,p1.x+n1x,p1.y+n1y);
        }
      }
      c.restore();
    }
    if(wake)wrapped(wake,range+46,()=>{
      c.rotate(wake.a);
      c.globalAlpha=Math.min(1,wake.life*3);
      const l=wake.length;
      poly('#56ffda39',0,0,l,-28,l+14,0,l,28);
      for(const side of [-1,1]){
        poly('#83ffe6c4',0,0,l,side*26,l,side*18);
        line('#dcfff8',2,l*.2,side*4,l,side*25)
      }
      line('#ffffffb3',3,0,0,l,0)
    });
    if(stock&&!dash&&!transition)wrapped(ship,range+8,()=>{
      c.rotate(ship.a);
      c.setLineDash([3,9]);line('#74ffdf66',2,37,0,range,0);c.setLineDash([]);
      for(let i=0;i<3;i++){
        const x=range-27+i*13;
        line(mint,2.5,x-6,-7,x,0,x-6,7)
      }
    });
    for(const jet of jets){
      acDisc(c,jet.x,jet.y,jet.ttl*20,jet.hot?'#58eeff99':'#ff8a4888');
      acDisc(c,jet.x,jet.y,jet.ttl*9,'#ffffffbb');
    }
    for(const r of rocks){
      if(rocks.length===1){
        c.save();c.setLineDash([7,11]);
        const radius=r.r+13+Math.sin(t*4)*4;
        disc(r.x,r.y,radius,null,radius,'#d9b7ff91',2);
        c.restore()
      }
      wrapped(r,r.r+15,()=>{
        c.save();drawRock(r);c.restore();
        if(!stock||dash||transition)return;
        const x=delta(r.x,ship.x,W);
        const cs=Math.cos(ship.a),sn=Math.sin(ship.a);
        const y=delta(r.y,ship.y+sn*range/2,H)+sn*range/2;
        const along=clamp(x*cs+y*sn,0,range);
        if(Math.hypot(x-cs*along,y-sn*along)>r.r+24)return;
        c.rotate(ship.a);
        const size=r.r+9;
        for(let i=0;i<4;i++){
          c.rotate(Math.PI/2);
          line(mint,3,-7,-size+3,0,-size,7,-size+3)
        }
        line('#94ffe896',2,-size,0,-r.r*.2,-4,r.r*.2,3,size,0)
      })
    }
    for(const s of shots){
      // Neon vector glow trail on shots & homing missiles
      if(s.trail&&s.trail.length>1){
        c.save();
        for(let i=1;i<s.trail.length;i++){
          const [x0,y0]=s.trail[i-1],[x1,y1]=s.trail[i];
          if(Math.hypot(x1-x0,y1-y0)>100)continue;
          c.globalAlpha=(i/s.trail.length)*.55;
          line(s.returning?mint:s.seek?'#ff9c47':plasma?'#ffc562':'#53ecff',i*.65,x0,y0,x1,y1);
        }
        c.restore();
      }
      wrapped(s,18,()=>{
        c.rotate(Math.atan2(s.dy,s.dx));
        if(s.returning){
          acGlow(c,0,0,32,'#45ffe1c4');
          poly(mint,-37,0,1,-9,10,0,1,9);
          disc(1,0,5,'#ffffff');return
        }
        if(s.seek){
          acGlow(c,0,0,25,'#ff8d31aa');
          poly('#ff9246',-28,0,-4,-4,-4,4);poly('#fff3c8',10,0,-6,-5,-6,5);
          return
        }
        acGlow(c,-3,0,20,plasma?'#ff933599':'#27ddff99');
        rr(c,-17,-2.75,20,5.5,3,plasma?'#ffc562':'#53ecff');rr(c,-10,-1.5,14,3,1.5,'#fff')
      })
    }
    for(const cell of cells)wrapped(cell,22,drawCell);
    // Render hostile bolts for both Boss AND Saucer UFO
    for(const p of hostile){
      const col=p.col||(boss?boss.color:'#ff5ce0');
      line(col+'96',p.r*.88,p.x,p.y,p.x-.094*p.vx,p.y-.094*p.vy);
      acGlow(c,p.x,p.y,p.r*2.8,col+'bb');
      disc(p.x,p.y,p.r,col,p.r,'#fff2d5',1.6);
    }
    if(ufo)drawUfo(ufo);
    if(boss)drawBoss(boss);
    if(blast)wrapped(blast,blast.r+6,()=>{
      c.globalAlpha=blast.life*2.5;
      const r=blast.r*Math.sqrt(Math.min(1,(.4-blast.life)*7));
      disc(0,0,r,'#bb82ff2c',r,hues[2],5);disc(0,0,r*.8,null,r*.8,'#f7ecff',2)
    });
    if(rank[1])wrapped(ship,57,()=>disc(0,0,54,null,54,'#7cedfa49',1));
    for(let i=0;i<rank[1];i++)wrapped(satellite(i),20,()=>{
      if(drones[i])c.globalAlpha=.25;
      acGlow(c,0,0,21,'#7afafaba');
      disc(0,0,9,'#167b9d',9,hues[1],2);disc(0,0,4,'#dbffff')
    });
    if(dash)wrapped(ship,44,()=>{
      c.rotate(ship.a);acGlow(c,0,0,44,'#44ffe5c9');
      for(const s of [-1,1]){
        poly(mint,30,0,-12,39*s,-4,14*s);
        line('#ffffff',3,30,0,-12,39*s)
      }
    });
    wrapped(ship,37,drawShip);
    let slot=205;
    rank.forEach((n,i)=>{
      if(!n)return;
      emblem(i,slot,34,14);
      for(let k=0;k<n;k++)rr(c,slot-10+k*11,53,9,4,2,hues[i]);
      slot+=42
    });
    rr(c,20,18,153,37,18,'#0a0d2cb3','#83adff4d');
    txt(c,'WAVE '+String(wave).padStart(2,'0'),96,37,18,'#f1eaff');
    if(rocks.length){
      const remaining=rocks.reduce((n,r)=>n+(2**(r.size+1)-1),0);
      rr(c,32,61,129,5,2.5,'#ffffff36');
      rr(c,32,61,Math.max(3,129*remaining/(7*Math.min(3+wave,10))),5,2.5,sector[3])
    }
    if(ufo&&!boss){
      const blink=Math.sin(t*14)>0;
      rr(c,368,17,224,36,12,'#280b38d9',blink?'#ff66e0':'#ff66e066',2);
      txt(c,'⚠  SAUCER UFO  +400',480,36,15,blink?'#fff':'#ff99ec','center',800);
    }
    for(let i=0;i<lives;i++){
      let x=930-i*29;
      acPoly(c,'#b2e6ff',[x,22,x+10,46,x,41,x-10,46],'#fff',1)
    }
    if(transition>0&&!refitted)txt(c,'Wave clear   +'+wave*250,480,99,28,'#eedffd');
    let x=22;
    for(const [lifetime,id] of [[plasma,0],[shield,1],[rapid,2]])if(lifetime>0){
      const p=picks[id],w=id===0?164:140;
      rr(c,x,485,w,35,12,'#11122eae',p.color+'88');
      txt(c,p.name+'  '+Math.ceil(lifetime)+'s',x+w/2,503,15,p.color);
      x+=w+8
    }
    if(transition>0&&wave%3===2)txt(c,'INCOMING  ·  '+commanders[Math.floor(wave/3)%3].name,480,135,18,'#ff9173');
    const ink=stock?mint:'#a5b9c9';
    rr(c,632,455,154,65,19,'#09192fce',ink,2);
    txt(c,stock?'Z  DASH':(refill-tank).toFixed(1)+'s',709,480,21,ink);
    for(let i=0;i<2;i++){
      const x=653+i*59;
      rr(c,x,500,53,7,3,'#405264');
      const p=i<stock?1:i===stock?tank/refill:0;
      if(p>0)rr(c,x,500,Math.max(3,53*p),7,3,mint)
    }
    rr(c,805,455,134,65,19,'#121431a6',cooldown?'#a497cc77':'#8bd8ffbe',2);
    txt(c,cooldown?cooldown.toFixed(1)+'s':'X  WARP',872,488,21,cooldown?'#b9a7d6':'#bdefff')
    if(choosing)refit()
  }
  return{update,draw,key(k){
    if(choosing){
      if(/^Digit[123]$/.test(k))equip(+k.slice(-1)-1);
      if(k==='Enter')equip(focus);
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k)){
        const step=k==='ArrowLeft'||k==='KeyA'?2:1;
        do{focus=(focus+step)%3}while(rank[focus]===2)
      }
      return
    }
    if(k==='KeyZ')cut();
    if(k==='ShiftLeft'||k==='ShiftRight'||k==='KeyX')warp();
    if(k==='Space'&&transition<=0)shoot()
  },pointer(type,x,y){
    if(choosing){
      const i=Math.round((x-188)/292);
      if(type==='down'&&y>=164&&y<=430&&Math.abs(x-188-i*292)<=135)equip(i);
      return
    }
    if(type==='down'){
      if(x>=795&&y>434){warp();return}
      if(x>=620&&y>434){cut();return}
      aim={x,y}
    }else if(type==='move'&&aim)aim={x,y};
    else if(type==='up')aim=null
  }}
}

// === prism ===
function prism(g){
  const c=g.ctx, left=25,right=935,top=51,py=483,r=8,bw=68,bh=23;
  const hues=['#ff5080','#ff9556','#ffde58','#51e5a7','#38d4fd','#5888ff','#a77cf7','#fb6ee6'];
  const powers=['MULTI','EXP','LASER','MAG','SLOW','PIERCE'];
  const colors=['#f0a1ff','#5be3ff','#ff6575','#58f5b8','#74b9ff','#ffdb5e'];
  // Mirror the six-column designs. Stars explode, arrows discharge vertically.
  const names=['SPECTRUM','CITADEL','KITE','WINGS','HOURGLASS','REEF','LATTICE','FANGS','HALO','BLOOM','CROSSING','CROWN'];
  const maps=[
    ['#.##.#','#.##.#','##*###','######','.#..##','.#..#*','.^..#.'],
    ['##....','###...','#*##.#','.#####','.#.###','.^..#*','....##'],
    ['...###','##.#*#','#*.#..','##.^.#','.#..##','.^.##*','..###.'],
    ['######','.##*##','.####.','..#^#.','..#.#.','..#.##','..*..#'],
    ['..##..','#.##.#','##*###','.###*.','##.^##','#..##.','..##..'],
    ['#....#','##..##','#*##*#','######','.##^##','.#..#.','.^##*#']
  ];
  let pierce=0,mag=0,slow=0,waves=[],stage=0,wingDeploy=0,muzzleFlash=0,stageBanner=0;
  const launchAngle=()=>{
    const a=clamp((px-480)/500+velocity*.00034,-.6,.6);
    return Math.abs(a)<.15?.275:a
  };
  let time=0,level=1,lives=3,total=0,streak=0,next=0,breaks=0;
  let px=480,target=480,velocity=0,width=140,wide=0,laser=0,charge=0,held=false;
  let bricks=[],drops=[],shots=[],balls=[],docked=true,remaining=0;
  let panel,dirty=true;
  const gold='#ffde70',bankColor='#ff84e8',aimTime=2.7;
  let focus=null,swipe=null,pointerX=480,banks=0;
  const lensRadius=()=>width*.175;
  function catchGem(v,byMag=false){
    focus={v,speed:Math.min(720,Math.hypot(v.vx,v.vy)+6),angle:0,left:aimTime,byMag};
    swipe=held?{x:pointerX,a:0,fire:false}:null;
    v.x=px;v.y=py-r;v.trail.length=0;v.vx=v.vy=0;
    target=px;streak=0;
    g.fx('clear');g.ring?.(px,py,byMag?'#58f5b8':gold,74);g.note?.(76,.12,'triangle',.24);
    if(!byMag)g.medal(0);
    g.burst(px,py,byMag?'#58f5b8':gold,12)
  }
  function releaseGem(){
    const {v,speed,angle,byMag}=focus;
    v.vx=Math.sin(angle)*speed;v.vy=-Math.cos(angle)*speed;
    v.gem=!byMag;v.banked=false;focus=swipe=null;
    target=px;g.fx('shoot');g.note?.(69,.09,'triangle',.2);g.burst(px,py,byMag?'#58f5b8':gold,8)
  }
  function gemImpact(b,v){
    const charged=v.gem;
    v.gem=false;
    if(charged)b.hp=1;
    strike(b,false,charged?(v.banked?2:1):0)
  }
  const ball=(x,y,vx,vy)=>({x,y,vx,vy,trail:[]});
  const baseSpeed=()=>Math.min(645,413+level*21)*(slow>0?.74:1);
  function serve(){
    focus=swipe=null;balls=[ball(px,py-r-1,0,0)];docked=true;streak=0;held=false;
    drops=[];shots=[];waves=[];pierce=laser=wide=mag=slow=charge=0
  }
  function layout(){
    banks=0;stage=(level-1)%names.length;stageBanner=1.85;
    const pattern=stage>>1,map=stage%2?maps[pattern]:null;
    bricks=[];
    for(let row=0;row<7;row++)for(let col=0;col<12;col++){
      let dist=Math.abs(5.5-col);
      const k=Math.min(col,11-col);
      const mark=map?map[row][k]:(row===3&&k===5||row===4&&k===2?'*':row===6&&k===2?'^':'#');
      const present=map?mark!=='.':[
        !(row===6&&dist<2),
        Math.abs(row-3)+dist*.65<4,
        Math.abs(row-3)>.6*dist-1,
        row%2===0||dist===2.5||dist===4.5,
        Math.abs(row-3)+dist>2.5,
        Math.abs(row-3.5+dist*.6)<1.5||Math.abs(row-3.5-dist*.6)<1.5
      ][pattern];
      if(!present)continue;
      const hp=mark==='#'&&level>=2&&((row+Math.round(dist)+level)%Math.max(3,8-level)===0)?2:1;
      bricks.push({mark,row,col,x:43+col*73,y:73+row*29,hp,color:hues[(row+level-1)%hues.length],flash:0})
    }
    dirty=true;remaining=bricks.length;serve()
  }
  layout();
  function action(){
    if(next>0)return;
    if(focus){releaseGem();return}
    if(docked){
      docked=false;
      let angle=launchAngle();
      balls[0].vx=Math.sin(angle)*baseSpeed();balls[0].vy=-Math.cos(angle)*baseSpeed();
      g.fx('jump');g.note?.(64,.09,'triangle',.2)
    }else if(laser>0&&charge<=0){
      for(const dx of [-1,1])shots.push({x:px+dx*(width/2-8),y:py-14});
      muzzleFlash=.1;g.fx('shoot');g.note?.(86,.06,'sawtooth',.12);charge=.19
    }
  }
  function strike(b,chain=false,blast=0){
    dirty=true;b.hp--;b.flash=.095;
    if(b.hp){g.burst(b.x+bw/2,b.y+bh/2,b.color,4);g.note?.(52,.07,'square',.14);g.fx('hit');return}
    let x=b.x+bw/2,y=b.y+bh/2;
    let points=10*Math.min(8,1+Math.floor(streak++/3));
    total+=points;
    g.burst(x,y,b.color,chain?5:12);
    if(++breaks%5===0)drops.push({x,y,kind:[0,1,2,3,4,5][(breaks/5-1)%6]});
    remaining--;
    const before=remaining;
    if(b.mark!=='#'){
      const beam=b.mark==='^';
      waves.push({x,y,beam,life:.33});
      g.ring?.(x,y,beam?'#9dfff6':'#ffe475',110);
      // Each destroyed special fires once, including those in a chain.
      for(const n of bricks)if(n.hp&&(beam?n.col===b.col:
        Math.abs(n.col-b.col)<=1&&Math.abs(n.row-b.row)<=1)){
        strike(n,true)
      }
    }
    if(chain)return;
    if(blast){
      const span=blast===2?12:1;
      const edge=col=>clamp(43+73*col,43,917);
      waves.push({x,y,blast,l:edge(b.col-span),h:edge(b.col+span+1)-5,life:.33});
      g.hitstop?.(blast===2?.045:.024);g.flash?.(blast===2?bankColor:gold,blast===2?.22:.12);
      g.ring?.(x,y,blast===2?bankColor:gold,blast===2?160:95);
      for(const n of bricks)if(n.row===b.row&&n.hp&&Math.abs(n.col-b.col)<=span){
        n.hp=1;strike(n,true)
      }
    }
    const count=before-remaining+1;
    if(blast===2){
      g.medal(1);
      if(++banks===3)g.medal(2)
    }
    g.score(total);g.fx('score');g.shake(count>1?3.2:1.5);
    g.note?.(60+Math.min(streak,12)*2,.1,'triangle',.22);
    if(count>1)g.ring?.(x,y,b.color,72);
    if(blast)g.popup(clamp(x,115,845),y,(blast===2?'BANK':'GEM')+'  ·  '+count+' BROKEN',blast===2?bankColor:gold);
    else g.popup(x,y,count>1?count+' CHAIN':'+'+points,count>1?'#fff5bd':b.color);
    if(remaining===0){
      next=1.6;total+=level*100;g.score(total);g.fx('clear');g.shake(5);
      g.flash?.('#88f2ff',.2);g.ring?.(480,228,'#88f2ff',175);
      g.chord?.([60,64,67,72,76],.38,'triangle',.3);
      g.burst(480,228,'#d9edff',36)
    }
  }
  function power(kind){
    if(kind===0){
      let source=balls[0],a=Math.atan2(source.vy,source.vx);
      for(const d of [-1,1])if(balls.length<9){
        let v=baseSpeed(),theta=a+d*.55;
        let vy=Math.sin(theta),vx=Math.cos(theta);
        if(Math.abs(vy)<.27)vy=vy<0?-.27:.27;
        const scale=v/Math.hypot(vx,vy);
        balls.push(ball(source.x,source.y,vx*scale,vy*scale))
      }
    }else if(kind===1)wide=13;
    else if(kind===2)laser=10;
    else if(kind===3)mag=12;
    else if(kind===4){
      slow=9;
      for(const v of balls){
        const spd=Math.hypot(v.vx,v.vy);
        if(spd>20){const s=Math.max(290,spd*.74)/spd;v.vx*=s;v.vy*=s}
      }
    }else pierce=5;
    g.fx('clear');g.ring?.(px,py,colors[kind],88);g.chord?.([67,74,79],.2,'triangle',.24);
    g.burst(px,py,colors[kind],18);g.popup(px,py-43,powers[kind],colors[kind])
  }
  // Every step is shorter than one ball radius. Use the nearest point on a brick
  // for the impact normal, and separate before reflecting to avoid double bounces.
  function hitBrick(b,v){
    const dx=v.x-clamp(v.x,b.x,b.x+bw),dy=v.y-clamp(v.y,b.y,b.y+bh);
    let distSq=dx*dx+dy*dy;
    if(distSq>=r*r)return false;
    if(pierce){
      b.hp=1;gemImpact(b,v);
      // Keep moving through seams, checking both adjacent cells.
      return false
    }
    let distance=Math.sqrt(distSq);
    let nx=distance?dx/distance:0,ny=distance?dy/distance:-Math.sign(v.vy);
    const dot=v.vx*nx+v.vy*ny;
    if(dot>=0)return false;
    v.x+=nx*(r-distance+.02);v.y+=ny*(r-distance+.02);
    v.vx-=2*dot*nx;v.vy-=2*dot*ny;
    let speed=Math.hypot(v.vx,v.vy);
    let sy=v.vy>=0?1:-1;
    let sx=v.vx>=0?1:-1;
    v.vy=sy*clamp(Math.abs(v.vy),speed*.28,speed*.998);
    v.vx=sx*Math.sqrt(speed*speed-v.vy*v.vy);
    gemImpact(b,v);return true
  }
  function update(dt){
    time+=dt;
    stageBanner=Math.max(0,stageBanner-dt);
    muzzleFlash=Math.max(0,muzzleFlash-dt);
    wingDeploy+=((laser>0?1:0)-wingDeploy)*Math.min(1,dt*14);
    const d=Number(!!(g.down('ArrowRight')||g.down('KeyD')))-Number(!!(g.down('ArrowLeft')||g.down('KeyA')));
    if(focus){
      focus.angle=clamp(focus.angle+d*dt*1.36,-1.30,1.30);
      if((focus.left-=dt)<=0)releaseGem();
      return
    }
    for(const pulse of waves)pulse.life-=dt;
    if(waves.length)waves=waves.filter(w=>w.life>0);
    pierce=Math.max(0,pierce-dt);mag=Math.max(0,mag-dt);slow=Math.max(0,slow-dt);
    if(next>0){
      next-=dt;
      if(next<=0){level++;layout()}
      return
    }
    wide=Math.max(0,wide-dt);laser=Math.max(0,laser-dt);charge-=dt;
    width+=((wide?220:140)-width)*Math.min(1,dt*16);
    if(d)target=px+d*dt*750;
    target=clamp(target,left+width/2,right-width/2);
    let old=px;
    px=clamp(px+clamp(target-px,-dt*1280,dt*1280),left+width/2,right-width/2);
    velocity=(px-old)/dt;
    if(docked){balls[0].x=px;return}
    if(laser&&(held||g.down('Space')))action();
    for(const b of bricks)b.flash=Math.max(0,b.flash-dt);
    for(const v of balls){
      v.trail.unshift([v.x,v.y]);if(v.trail.length>16)v.trail.pop();
      v.x+=v.vx*dt;v.y+=v.vy*dt;
      if(v.x<left+r||v.x>right-r){
        v.x=clamp(v.x,left+r,right-r);
        if(v.gem&&!v.banked){
          v.banked=true;g.ring?.(v.x,v.y,bankColor,78);g.note?.(81,.12,'triangle',.25);
          g.burst(v.x,v.y,bankColor,14);g.fx('jump')
        }
        v.vx=(v.x===left+r?1:-1)*Math.abs(v.vx);g.fx('hit')
      }
      if(v.y<top+r){v.y=top+r;v.vy=Math.abs(v.vy);g.fx('hit')}
      if(v.vy>0&&v.y+r>=py&&v.y-r<py+6&&Math.abs(v.x-px)<=width/2+r*.75){
        v.gem=false;
        const onLens=Math.abs(v.x-px)<=lensRadius();
        if(onLens){catchGem(v,false);return}
        if(mag>0&&balls.length===1){catchGem(v,true);return}
        let hit=(v.x-px)/(width/2);
        let angle=clamp(hit*1.065+velocity*.00016,-1.161,1.161);
        if(Math.abs(angle)<.075)angle=angle<0?-.075:.075;
        let maxSpd=slow>0?515:720;
        let speed=Math.min(maxSpd,Math.hypot(v.vx,v.vy)+6);
        v.y=py-r;v.vx=Math.sin(angle)*speed;v.vy=-Math.cos(angle)*speed;
        g.fx('hit');g.note?.(57,.07,'triangle',.16);g.burst(v.x,py,'#83edff',6);streak=0
      }
      if(v.y<310)for(const b of bricks){
        if(b.hp&&v.x>=b.x-r&&v.x<=b.x+bw+r&&v.y>=b.y-r&&v.y<=b.y+bh+r&&hitBrick(b,v))break
      }
    }
    for(const s of shots){
      s.y-=dt*950;
      for(const b of bricks)if(b.hp&&s.x>=b.x-2&&s.x<=b.x+bw+2&&s.y>=b.y-2&&s.y<=b.y+bh){
        strike(b);s.y=-50;break
      }
    }
    shots=shots.filter(s=>s.y>top);
    if(next>0)return;
    balls=balls.filter(b=>b.y<548);
    if(!balls.length){
      g.hitstop?.(.05);g.flash?.('#ff4b75',.28);g.ring?.(px,py,'#ff4b75',115);
      g.shake(5);g.fx('boom');g.burst(px,py,'#ff4b75',20);
      if(--lives===0){g.over('Out of lives','Level '+level+' · '+breaks+' bricks shattered');return}
      serve();return
    }
    for(const d of drops){
      d.y+=dt*195;
      if(d.y>py-14&&d.y<py+20&&Math.abs(px-d.x)<width/2+24){
        power(d.kind);d.y=600
      }
    }
    drops=drops.filter(d=>d.y<560)
  }
  // Trace the shot with the same step and rounded corners as play.
  function drawFocus(){
    const {angle,speed,byMag}=focus,pts=[];
    let x=px,y=py-r,vx=Math.sin(angle)*speed/120,vy=-Math.cos(angle)*speed/120;
    let bank=false,hit=null,dist=0;
    for(let i=0;i<940;i++){
      x+=vx;y+=vy;
      if(x<left+r||x>right-r){
        x=clamp(x,left+r,right-r);vx=-vx;bank=true;
        acDisc(c,x,y,8,byMag?'#58f5b8':bankColor);acDisc(c,x,y,4,'white')
      }
      if(y<top+r){y=top+r;vy=-vy}
      if(y>=py-r)break;
      if(y<280){
        hit=bricks.find(b=>{
          if(!b.hp||y<b.y-r||y>b.y+bh+r)return false;
          const dx=x-clamp(x,b.x,b.x+bw),dy=y-clamp(y,b.y,b.y+bh);
          return dx*dx+dy*dy<r*r
        });
        if(hit)break
      }
      if((dist+=speed/120)>=15){pts.push([x,y,bank]);dist-=15}
    }
    const tint=byMag?'#58f5b8':bank?bankColor:gold;
    for(const [x,y,b] of pts){
      acDisc(c,x,y,4,'#141129');acDisc(c,x,y,2.8,byMag?'#58f5b8':b?bankColor:gold)
    }
    if(hit)for(const b of bricks)if(b.hp&&b.row===hit.row&&(byMag?b===hit:(bank||Math.abs(b.col-hit.col)<=1))){
      rr(c,b.x,b.y,bw,bh,5,'#24123e77',tint,2);
      if(b===hit)rr(c,b.x+3,b.y+3,bw-6,bh-6,4,null,'#fff',2)
    }
    const side=px<480?713:247;
    rr(c,side-199,508,398,22,10,'#292642');
    rr(c,side-199,508,398*focus.left/aimTime,22,10,tint);
    txt(c,byMag?'MAGNET LOCK  ·  AIM SHOT':hit?(bank?'BANK  ·  ROW BLAST':'GEM  ·  TRIPLE HIT'):'GEM  ·  NO TARGET',side,455,20,tint);
    txt(c,'← → aim • Space fire • Drag & release',side,484,17,'white')
  }
  function drawPanel(c){
    c.fillStyle=acFade(c,0,540,'#080c21','#150e2b','#0a112b');c.fillRect(0,0,960,540);
    acGlow(c,480,274,450,'#47268450');
    c.strokeStyle='#7e82f51c';c.lineWidth=1;c.beginPath();
    for(let i=0;i<24;i++){c.moveTo(480+(i-12)*14,top);c.lineTo(480+(i-12)*79,540)}
    for(let i=0;i<14;i++){let y=top+2.9*i*i;c.moveTo(0,y);c.lineTo(960,y)}
    c.stroke();
    acPoly(c,'#634ce510',[480,274,560,324,480,418,400,324],'#8c85e82a',2);
    acPoly(c,null,[480,274,510,324,480,418,450,324],'#8c85e82a',2);
    rr(c,0,0,960,top,0,'#0c0d22');
    // Authentic Arkanoid brushed metallic perimeter rails with glowing seams
    const railL=c.createLinearGradient(0,0,left,0);
    railL.addColorStop(0,'#1b1f40');railL.addColorStop(.65,'#4b568e');railL.addColorStop(1,'#8aa0d8');
    const railR=c.createLinearGradient(right,0,960,0);
    railR.addColorStop(0,'#8aa0d8');railR.addColorStop(.35,'#4b568e');railR.addColorStop(1,'#1b1f40');
    c.fillStyle=railL;c.fillRect(0,top,left,490);
    c.fillStyle=railR;c.fillRect(right,top,left,490);
    for(let ry=top+18;ry<532;ry+=42){
      rr(c,5,ry,14,22,4,'#181c38','#6a7ec2',1);
      rr(c,right+6,ry,14,22,4,'#181c38','#6a7ec2',1);
    }
    c.fillStyle='#89a3e6';c.fillRect(left-2,top,2,490);c.fillRect(right,top,2,490);c.fillRect(left,top-3,right-left,3);
    // Glossy 3D chamfered Arkanoid bricks!
    const bev=5;
    for(const b of bricks)if(b.hp){
      let x=b.x,y=b.y;
      rr(c,x+1,y+4,bw,bh,4,'#05081988');
      rr(c,x,y,bw,bh,4,b.color);
      // 4-sided 3D chamfered bevel polygons
      acPoly(c,'#ffffff72',[x+2,y+1,x+bw-2,y+1,x+bw-bev,y+bev,x+bev,y+bev]);
      acPoly(c,'#ffffff38',[x+1,y+2,x+bev,y+bev,x+bev,y+bh-bev,x+1,y+bh-2]);
      acPoly(c,'#080a2268',[x+bev,y+bh-bev,x+bw-bev,y+bh-bev,x+bw-2,y+bh-1,x+2,y+bh-1]);
      acPoly(c,'#080a2248',[x+bw-bev,y+bev,x+bw-1,y+2,x+bw-1,y+bh-2,x+bw-bev,y+bh-bev]);
      // Glossy top-left corner specular catchlight
      rr(c,x+6,y+3,18,2.5,1,'#ffffff99');
      if(b.mark!=='#'){
        const X=x+34,Y=y+11.5;
        const beam=b.mark==='^',color=beam?'#9dfff6':'#ffe475';
        rr(c,x+1,y+1,bw-2,bh-2,4,beam?'#103969':'#601832',color,2);
        if(beam){
          for(const d of [-1,1]){
            acPoly(c,color,[X-9,Y+d,X,Y+d*9,X+9,Y+d,X+4,Y+d,X,Y+d*4,X-4,Y+d]);
            rr(c,X+d*21-1,Y-6,2,12,1,'#80eaff77')
          }
        }else{
          const rays=[];
          for(let i=0;i<16;i++){
            const radius=i%2?5:10;
            rays.push(X+Math.cos(i*Math.PI/8)*radius,Y+Math.sin(i*Math.PI/8)*radius)
          }
          acPoly(c,color,rays);
          for(const d of [-1,1])acDisc(c,X+21*d,Y,2,'#ffb856')
        }
      }else if(b.hp>1){
        // Brushed titanium armor sheen & corner rivets
        acPoly(c,'#ffffff3a',[x+12,y+2,x+26,y+2,x+16,y+bh-2,x+4,y+bh-2]);
        acPoly(c,'#16133188',[x+26,y+11.5,x+34,y+4.5,x+42,y+11.5,x+34,y+18.5],'#ffffff',1.7);
        for(const rx of [x+6,x+bw-6])for(const ry of [y+5,y+bh-5])acDisc(c,rx,ry,1.5,'#ffffffaa');
      }
    }
  }
  function draw(){
    // Retain the background and beveled bricks until a hit or a resize.
    if(!panel&&typeof OffscreenCanvas!=='undefined'){
      panel=new OffscreenCanvas(c.canvas.width,c.canvas.height)
    }
    if(!panel)drawPanel(c);
    else{
    if(panel.width!==c.canvas.width||panel.height!==c.canvas.height){
      panel.width=c.canvas.width;panel.height=c.canvas.height;dirty=true
    }
    if(dirty){
      let layer=panel.getContext('2d',{alpha:false});
      layer.setTransform(panel.width/960,0,0,panel.height/540,0,0);drawPanel(layer);dirty=false
    }
    c.drawImage(panel,0,0,960,540);
    }
    // Live animated diagonal metallic glint sweep across intact bricks!
    const sweepPos=((time*1.35)%4.2)*380-120;
    if(sweepPos<1280){
      c.save();
      for(const b of bricks){
        if(!b.hp)continue;
        const diag=b.x+b.y*.7;
        const dist=Math.abs(diag-sweepPos);
        if(dist>46)continue;
        const alpha=(1-dist/46)*(b.hp>1?.48:.26);
        c.globalAlpha=alpha;
        const gx=b.x+(sweepPos-b.y*.7-b.x)+bw*.5;
        c.save();c.beginPath();c.roundRect(b.x+2,b.y+2,bw-4,bh-4,3);c.clip();
        acPoly(c,'#ffffff',[gx-12,b.y,gx+2,b.y,gx-10,b.y+bh,gx-24,b.y+bh]);
        c.restore();
      }
      c.restore();
    }
    for(const b of bricks)if(b.hp&&b.flash>0)rr(c,b.x,b.y,bw,bh,4,'#fff');
    for(const w of waves){
      c.save();c.globalAlpha=w.life/.33;
      if(w.blast){
        const tint=w.blast===2?bankColor:gold;
        const h=5+(1-c.globalAlpha)*44;
        rr(c,w.l,w.y-h,w.h-w.l,2*h,5,tint+'66',tint,3);
        rr(c,w.l,w.y-3,w.h-w.l,6,3,'#fff')
      }else if(w.beam){
        rr(c,w.x-20,top,40,py-top,8,'#5bfaff48');
        rr(c,w.x-3,top,6,py-top,3,'#d1ffff')
      }else{
        const radius=10+92*(1-c.globalAlpha);
        c.beginPath();c.ellipse(w.x,w.y,radius,radius*.47,0,0,Math.PI*2);
        c.fillStyle='#ffaa3444';c.fill();c.strokeStyle='#ffe991';c.lineWidth=4;c.stroke()
      }
      c.restore()
    }
    txt(c,'STAGE '+String(level).padStart(2,'0'),34,25,17,'#dfedff','left',800);
    txt(c,names[stage],122,25,15,'#afa3ff','left',700);
    if(streak>=3)txt(c,Math.min(8,1+Math.floor(streak/3))+'× POINTS',822,25,16,'#ffda7d','right');
    for(let i=0;i<3;i++)acDisc(c,865+i*24,25,7,i<lives?'#67efff':'#30345a');
    if(wide||laser||pierce||mag||slow){
      let status=[
        pierce?'PIERCE '+Math.ceil(pierce)+'s':'',
        wide?'EXP '+Math.ceil(wide)+'s':'',
        laser?'LASER '+Math.ceil(laser)+'s':'',
        mag?'MAG '+Math.ceil(mag)+'s':'',
        slow?'SLOW '+Math.ceil(slow)+'s':''
      ].filter(Boolean).join('  ·  ');
      txt(c,status,480,25,15,'#ffd980','center',800)
    }else txt(c,remaining+(remaining===1?' BRICK':' BRICKS'),480,25,16,'#b4b8dd');
    if(next>0){
      rr(c,310,196,340,114,18,'#0d1030f0','#78e8ff',2.2);
      txt(c,'STAGE '+String(level).padStart(2,'0')+' CLEAR!',480,236,27,'#eef8ff','center',900);
      txt(c,'+'+level*100+' STAGE BONUS',480,276,18,'#75edee','center',700);
      return
    }
    if(docked){
      const angle=launchAngle();
      let ax=px,ay=py-r-1,vx=Math.sin(angle)*14;
      for(let i=1;i<=25;i++){
        ax+=vx;ay-=Math.cos(angle)*14;
        if(ax<left+r||ax>right-r){vx=-vx;ax=2*clamp(ax,left+r,right-r)-ax}
        const hit=bricks.find(b=>b.hp&&ax>=b.x-r&&ax<=b.x+bw+r&&ay>=b.y-r&&ay<=b.y+bh+r);
        if(hit){
          rr(c,hit.x-2,hit.y-2,bw+4,bh+4,6,null,'#fff',2);break
        }
        acDisc(c,ax,ay,2.4,'#9ffaffad')
      }
    }
    if(focus)drawFocus();
    // Project the landing point, including side wall rebounds.
    if(!focus)for(const v of balls)if(v.vy>0&&v.y>278&&v.y<py-r){
      const span=right-left-2*r;
      const tProj=acMod(v.x-left-r+v.vx*(py-r-v.y)/v.vy,span*2);
      const lx=left+r+Math.min(tProj,2*span-tProj);
      const tint=Math.abs(lx-px)<=lensRadius()?gold:mag>0?'#58f5b8':'#87eaff';
      acPoly(c,tint,[lx,505,lx+9,518,lx-9,518]);
      rr(c,lx-13,522,26,3,1,tint)
    }
    // Arkanoid Vaus Paddle with deploying twin Laser-Cannon wings & Magnet arcs!
    let x=px-width/2;
    acGlow(c,px,py,118,mag>0?'#58f5b844':laser>0?'#ff657544':'#4fcaff38');
    // Deploying twin laser-cannon paddle wings when LASER is armed
    if(wingDeploy>.04){
      const slide=wingDeploy*14;
      for(const s of [-1,1]){
        const wx=s<0?x+6-slide*.3:x+width-6+slide*.3;
        // Wing housing & angled stabilizer fin
        acPoly(c,'#5e2438',[wx,py+2,wx+s*18,py+10,wx+s*14,py+18,wx-s*4,py+15],'#ff8594',1.6);
        // Cannon barrel extending upward
        rr(c,wx-5,py-6-slide*.9,10,16+slide*.5,3,'#d7e4f8','#384768',1.4);
        rr(c,wx-2.5,py-9-slide*.9,5,8,2,'#ff5670');
        // Subtle twin red laser sight beams
        c.save();c.globalAlpha=wingDeploy*.22;
        c.fillStyle='#ff5670';c.fillRect(wx-1,top,2,py-10-slide*.9-top);
        c.restore();
        if(muzzleFlash>0){
          acGlow(c,wx,py-11-slide*.9,20,'#ff8aa0cc');
          acDisc(c,wx,py-11-slide*.9,5,'#ffffff');
        }
      }
    }
    // Brushed metallic paddle body + neon side pods
    const padG=c.createLinearGradient(0,py,0,py+18);
    padG.addColorStop(0,'#e8f6ff');padG.addColorStop(.4,'#42b8e8');padG.addColorStop(1,'#164475');
    rr(c,x,py,width,18,9,padG,'#8ce8ff',1.4);
    rr(c,x+2,py+2,16,14,7,laser>0?'#ff5c72':mag>0?'#38e8a2':'#ff8a4c');
    rr(c,x+width-18,py+2,16,14,7,laser>0?'#ff5c72':mag>0?'#38e8a2':'#ff8a4c');
    rr(c,x+20,py+5,width-40,9,4,'#14335c');
    rr(c,x+22,py+2,width-44,3,1.5,'#ffffff99');
    if(mag>0){
      c.save();c.strokeStyle='#6effcb';c.lineWidth=2;
      c.beginPath();
      for(let mx=x+12;mx<=x+width-12;mx+=12){
        const my=py-4+Math.sin(time*24+mx*.18)*3;
        if(mx===x+12)c.moveTo(mx,my);else c.lineTo(mx,my);
      }
      c.stroke();c.restore();
    }
    const gem=lensRadius();
    rr(c,px-gem,py,2*gem,16,6,'#ac521c',gold,2);
    acPoly(c,gold,[px-gem,py+2,px+gem,py+2,px+gem-8,py+7,px-gem+8,py+7]);
    acPoly(c,'#fff8cd',[px-9,py+7,px,py-2,px+9,py+7,px,py+16],'#ffbd44',2);
    acGlow(c,px,py,44,focus?'#ffba5488':'#ffe1543b');
    for(const s of shots){
      acGlow(c,s.x,s.y+8,16,'#ff487588');
      rr(c,s.x-3.5,s.y,7,26,3.5,'#ff4875');rr(c,s.x-1.2,s.y+1,2.4,20,1.2,'#fff')
    }
    // Authentic Arkanoid glowing 3D power capsules (EXP, MULTI, LASER, MAG, SLOW, PIERCE)!
    for(const d of drops){
      const col=colors[d.kind];
      acGlow(c,d.x,d.y,32,col+'66');
      rr(c,d.x-34,d.y-13,68,26,13,'#1a223f',col,2);
      // Metallic silver capsule end-caps
      rr(c,d.x-33,d.y-12,11,24,10,'#cbd9ef');
      rr(c,d.x+22,d.y-12,11,24,10,'#cbd9ef');
      rr(c,d.x-25,d.y-11,50,22,7,col);
      // Animated rolling specular highlight band
      const sheenY=d.y-7+Math.sin(time*7+d.x*.05)*4;
      rr(c,d.x-23,sheenY,46,4,2,'#ffffff88');
      txt(c,powers[d.kind],d.x,d.y+1,13,'#0b0e24','center',900);
    }
    // Silky multi-ball tapered ribbon trail streaks & metallic specular spheres!
    for(const b of balls){
      const tint=b.gem?(b.banked?bankColor:gold):pierce?'#ffb531':slow>0?'#74b9ff':'#68ecff';
      if(b.trail.length>1){
        c.save();c.lineCap='round';
        for(let i=b.trail.length-1;i>=1;i--){
          const [x0,y0]=b.trail[i],[x1,y1]=b.trail[i-1];
          const u=1-i/b.trail.length;
          c.globalAlpha=u*(b.gem||pierce?.72:.46);
          c.strokeStyle=tint;c.lineWidth=Math.max(1.5,u*r*1.75);
          c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
          c.globalAlpha=u*.42;
          c.strokeStyle='#ffffff';c.lineWidth=Math.max(1,u*r*.65);
          c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
        }
        c.restore();
      }
      if(b.gem)acDisc(c,b.x,b.y,r+4.5,b.banked?bankColor:gold);
      if(pierce)acDisc(c,b.x,b.y,r+3,'#ffb531');
      acGlow(c,b.x,b.y,28,tint+'88');
      const bgBall=c.createRadialGradient(b.x-2.5,b.y-2.5,1,b.x,b.y,r);
      bgBall.addColorStop(0,'#ffffff');bgBall.addColorStop(.55,'#dff8ff');bgBall.addColorStop(1,tint);
      acDisc(c,b.x,b.y,r,bgBall);
    }
    // Crisp animated Stage Intro Banner!
    if(stageBanner>0){
      const a=clamp(Math.min(stageBanner*2.5,(1.85-stageBanner)*4.5),0,1);
      c.save();c.globalAlpha=a;
      const bwB=360*Math.min(1,.55+a*.45);
      rr(c,480-bwB/2,292,bwB,68,16,'#090e26eb','#68ecff',2);
      rr(c,480-bwB/2+12,296,bwB-24,3,1.5,'#68ecff88');
      txt(c,'STAGE '+String(level).padStart(2,'0')+'  ·  '+names[stage],480,318,22,'#ffffff','center',900);
      txt(c,'READY PLAYER ONE',480,344,13,'#68ecff','center',700);
      c.restore();
    }
    if(docked&&stageBanner<=.25){
      const side=px>=480?240:720;
      txt(c,'Tap or press Space to launch',side,364+Math.sin(time*3)*2,21,'#e2efff');
      txt(c,'Catch on gold to aim a gem shot',side,395,18,gold);
      txt(c,'Bank off a side wall to blast a row',side,420,17,bankColor)
    }
  }
  return{draw,update,key(k){if(k==='Space')action()},pointer(type,x,y){
    pointerX=x;
    if(focus){
      if(type==='down'){held=true;swipe={x,a:focus.angle,fire:true}}
      if(swipe){
        const dx=x-swipe.x;
        if(Math.abs(dx)>7){
          swipe.fire=true;focus.angle=clamp(swipe.a+dx/216,-1.30,1.30)
        }
      }
      if(type==='up'){
        held=false;
        if(swipe?.fire)releaseGem();
        swipe=null
      }
      return
    }
    if(type==='up'){held=false;return}
    target=x;
    if(type==='down'){held=true;action()}
  }}
}

// === stack ===
function stack(g){
  const c=g.ctx,accent='#67e8f9',a=boardArt(c,accent,'#1f2847');
  const W=11,H=20,S=24,L=348,T=30, row=()=>Array(W).fill(0);
  let board=Array.from({length:H},row);
  const colors=['','#22d3ee','#ffcc5d','#ae8bff','#6495ff','#ff9858','#46e1a5','#ff6c85','#fa8ce2','#d0ed64'];
  // Row-major bitmaps. Rotation takes place about each square matrix's center.
  const shapes=['','0000111100000000','1111','010111000','100111000','001111000','011110000','110011000','010110000','000111000'];
  const rotations=shapes.map(bitmap=>{
    const side=Math.sqrt(bitmap.length);
    let cells=[];
    for(let i=0;i<bitmap.length;i++) if(bitmap[i]==='1') cells.push([i%side,Math.floor(i/side)]);
    return Array.from({length:4},()=>{const result=cells;cells=cells.map(([x,y])=>[side-1-y,x]);return result});
  });
  // Kicks use screen-space Y, positive downward. Reverse transitions negate the offsets.
  const regular=[
    [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
    [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]]
  ];
  const bar=[
    [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
    [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
    [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
    [[0,0],[1,0],[-2,0],[1,2],[-2,-1]]
  ];
  const queue=[];
  let active,held=null,canSwap=true,fall=0,lock=0,adjusts=0,lines=0,score=0,cores=0,combo=0;
  let flash=0,clearing=[],dir=0,repeat=0,dead=false,touch='',clock=0,b2b=false,lastWasTurn=false,lockGlows=[],bannerTxt='',bannerT=0,bannerCol=accent;
  const dig=g.mode===1,gold='#ffc772',goal=10;
  let ore=0,time=90,lastSoft=false,buffer='',trail=[],streak=0;
  const timer=()=>Math.ceil(time);
  // Drill paths come in short runs. Adjacent runs overlap or meet at the lip.
  if(dig){
    let x=2+Math.floor(gameRoll()*(W-6));
    for(let j=H-goal;j<H;){
      const width=j===H-goal?2:1+Math.floor(gameRoll()*3);
      x=clamp(x,0,W-width);
      const depth=j===H-goal?2:1+Math.floor(gameRoll()*3);
      for(let d=0;d<depth&&j<H;d++,j++){
        board[j]=row().map((_,i)=>i>=x&&i<x+width?0:10);
        if(j%3===1)board[j][x>W/2?x-1:x+width]=20;
      }
      x+=j===H-goal+2?(gameRoll()<.5?-2:1):(gameRoll()<.5?-1:width);
    }
  }
  function mine(n){
    ore+=n;time+=5*n;
    if(ore===goal){
      dead=true;const bonus=timer()*20;
      add(bonus);g.chord?.([60,64,67,72],.4,'triangle',.35);g.flash?.(gold,.28);
      g.over('Shaft cleared',timer()+'s left · +'+bonus+' time bonus');
    }
  }
  function refill(){
    while(queue.length<5){
      const bag=[1,2,3,4,5,6,7,8,9];
      if(dig&&!active&&!queue.length){
        queue.push({id:2,crystal:Math.floor(gameRoll()*4)});
        bag.splice(1,1);
      }
      while(bag.length){
        const id=bag.splice(Math.floor(gameRoll()*bag.length),1)[0];
        queue.push({id,crystal:Math.floor(gameRoll()*rotations[id][0].length)});
      }
    }
  }
  const level=()=>Math.floor(lines/8)+1;
  function fits(x,y,r=active.rot){
    return rotations[active.id][r].every(([dx,dy])=>x+dx>=0&&x+dx<W&&y+dy<H&&(y+dy<0||!board[y+dy][x+dx]));
  }
  function end(){
    dead=true;
    g.over(time<=0?'Time up':'Matrix full',dig?ore+' of '+goal+' gold rows':lines+' lines  ·  Level '+level())
  }
  function spawn(piece){
    refill();
    active={...(piece||queue.shift()),x:0,y:0,rot:0};const id=active.id;
    active.x=Math.floor((W-Math.sqrt(shapes[id].length))/2);
    if(id===1||id===9) active.y=-1;
    fall=lock=adjusts=0;lastWasTurn=false;
    if(!fits(active.x,active.y))end();
  }
  function adjust(x,y,rot,wasTurn=false){
    if(!fits(x,y,rot))return false;
    if(!fits(active.x,active.y+1)&&adjusts++<15)lock=0;
    Object.assign(active,{x,y,rot});lastWasTurn=wasTurn;return true;
  }
  function shift(dx){return adjust(active.x+dx,active.y,active.rot,false)}
  function turn(sign){
    // The square rotates in place so its diamond can reach all four corners.
    const next=(active.rot+sign+4)%4;
    const table=active.id===2?[[0,0]]:(active.id===1?bar:regular)[sign>0?active.rot:next];
    for(const [dx,dy] of table)if(adjust(active.x+sign*dx,active.y+sign*dy,next,true)){g.fx('click');g.note?.(64+next*2,.05,'triangle',.16);break}
  }
  function bottom(){let y=active.y;while(fits(active.x,y+1))y++;return y}
  function add(n){score+=n;g.score(score)}
  const glass=-1,mint='#6dfad6';
  let pulse=null;
  // Detect Guideline 3-corner T-Spin on T-piece (id===3)
  function isTSpin(x,y){
    if(active.id!==3||!lastWasTurn)return false;
    let corners=0;
    for(const [cx,cy] of [[x,y],[x+2,y],[x,y+2],[x+2,y+2]]){
      if(cx<0||cx>=W||cy<0||cy>=H||board[cy][cx])corners++;
    }
    return corners>=3;
  }
  // The ghost and the lock use exactly the same projection. Stop each ray at
  // the nearest diamond, passing through solid tiles and filling only air.
  function project(landing){
    const {id,rot,x,crystal}=active;
    const cells=rotations[id][rot].map(([dx,dy])=>[x+dx,landing+dy]);
    const [cx,cy]=cells[crystal],bridges=[],fill=[];
    const placed=new Set(cells.map(([i,j])=>j*W+i));
    if(cells.every(([,j])=>j>=0)){
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const gaps=[];
        for(let i=cx+dx,j=cy+dy;i>=0&&i<W&&j>=0&&j<H;i+=dx,j+=dy){
          const v=board[j][i];
          if(v>10){
            if(gaps.length){
              bridges.push([cx,cy,i,j]);
              fill.push(...gaps);
              for(const [gx,gy] of gaps)placed.add(gy*W+gx);
            }
            break;
          }
          if(!v&&!placed.has(j*W+i))gaps.push([i,j]);
        }
      }
    }
    const clears=[];
    for(const j of new Set([...cells,...fill].map(p=>p[1]))){
      if(j>=0&&board[j].every((v,i)=>v||placed.has(j*W+i)))clears.push(j);
    }
    return {fill,bridges,clears:clears.sort((a,b)=>a-b)};
  }
  function settle(){
    const {x,y,id,crystal,rot}=active;
    if(rotations[id][rot].some(([,dy])=>y+dy<0)){end();return}
    const tspin=isTSpin(x,y);
    const plan=project(y);
    for(const [i,[dx,dy]] of rotations[id][rot].entries()){
      board[y+dy][x+dx]=id+(i===crystal?10:0);
      lockGlows.push({x:x+dx,y:y+dy,t:.22,col:colors[id]});
    }
    canSwap=true;
    clearing=plan.clears;
    const count=plan.fill.length,bonus=count*20;
    if(count){
      pulse={...plan,t:.32};
      for(const [i,j] of plan.fill){
        board[j][i]=glass;
        g.burst(L+(i+.5)*S,T+(j+.5)*S,mint,4);
      }
      g.medal(0);
      if(count>=5)g.medal(1);
      if(clearing.length>=2)g.medal(2);
      if(!clearing.length){
        add(bonus);
        g.popup(480,T+S*plan.bridges[0][1],'BRIDGE  +'+bonus,mint);
        g.fx('clear');g.note?.(74,.14,'triangle',.25);
      }
    }
    if(!clearing.length){
      combo=0;
      if(tspin){add(120*level());g.popup(480,T+S*y,'T-SPIN!  +'+120*level(),'#c084fc');g.note?.(76,.14,'triangle',.26)}
      if(!count)g.fx('hit');
      spawn();return;
    }
    const n=clearing.length,dug=clearing.filter(j=>board[j].some(v=>v%10===0)).length;
    const difficult=n>=4||tspin;
    const b2bMult=difficult&&b2b?1.5:1;
    // A vertical bridge can repair more than four rows at once.
    const base=(tspin?[0,400,800,1200,1600][Math.min(4,n)]:n<=4?[0,100,300,550,900][n]:900+400*(n-4))*b2bMult;
    const gain=Math.round((base+combo*50)*level()+dug*150+bonus);
    b2b=difficult;
    combo++;lines+=n;flash=.21;g.fx('clear');g.shake(3+n);
    const notes=[[60,64],[62,67],[64,69,72],[60,64,67,72,76]][Math.min(3,n-1)];
    g.chord?.(notes.map(v=>v+Math.min(8,combo)),.26,'triangle',.28);
    if(n>=4||tspin){g.flash?.(tspin?'#c084fc':accent,.22);g.ring?.(480,T+S*(clearing[0]+.5),tspin?'#c084fc':accent,110);g.hitstop?.(.035)}
    for(const j of clearing) {
      cores=Math.min(3,cores+board[j].filter(v=>v>10).length);
      for(let i=0;i<W;i+=2)g.burst(L+S*(i+.5),T+S*(j+.5),tspin?'#c084fc':accent,4);
    }
    add(gain);
    const title=dug?'GOLD +'+dug*5+'s':tspin?(b2bMult>1?'B2B ':'')+'T-SPIN ×'+n:n>=4?(b2bMult>1?'B2B ':'')+'TETRIS!':count?'BRIDGE ×'+n:combo>1?'COMBO ×'+combo:['','SINGLE','DOUBLE','TRIPLE','TETRIS'][n];
    bannerTxt=title;bannerT=.95;bannerCol=tspin?'#c084fc':n>=4?'#f5b841':dug?gold:accent;
    g.popup(480,T+S*(clearing[0]+.5),title+'  +'+gain,bannerCol);
    if(dug)mine(dug);
  }
  function surge(){
    if(cores!==3)return;
    const i=board.findIndex(r=>r.some(v=>dig?v&&v%10===0:v));if(i===-1)return;
    // A kicked piece can be tucked under a ledge. Don't drop that ledge onto it.
    if(rotations[active.id][active.rot].some(([dx,dy])=>{
      const y=active.y+dy;return y>0&&y<=i&&board[y-1][active.x+dx];
    })){g.popup(480,T+S*active.y,'Move out first',accent);return}
    pulse=null;board.splice(i,1);board.unshift(row());cores=0;
    g.fx('boom');g.shake(4);g.ring?.(480,T+S*(i+.5),accent,120);g.flash?.(accent,.24);g.chord?.([55,62,67,74],.3,'sawtooth',.22);
    g.popup(480,T+S*i,dig?'SURGE +5s':'SURGE',dig?gold:accent);
    if(dig){add(150);mine(1)}
    for(let x=0;x<W;x++)g.burst(L+(x+.5)*S,T+(i+.5)*S,accent,6);
  }
  function key(k){
    if(dead)return;
    if(flash){
      if(['KeyX','KeyZ','ArrowUp','KeyC','KeyV','ArrowLeft','ArrowRight'].includes(k))buffer=k;
      return;
    }
    switch(k){
      case 'ArrowLeft':case 'ArrowRight':dir=k==='ArrowLeft'?-1:1;shift(dir);repeat=.148;break;
      case 'ArrowUp':case 'KeyX':turn(1);break;
      case 'KeyZ':turn(-1);break;
      case 'ArrowDown':if(fits(active.x,active.y+1)){active.y++;fall=0;lastWasTurn=false;add(1)}break;
      case 'Space':{const target=bottom();
        trail=rotations[active.id][active.rot].map(([dx,dy])=>[L+(active.x+dx)*S,T+(active.y+dy)*S,(target-active.y)*S,colors[active.id]]);
        streak=.18;add((target-active.y)*2);active.y=target;g.shake(2.5);
        g.ring?.(L+(active.x+1.5)*S,T+(target+1)*S,colors[active.id],42);
        settle();break}
      case 'KeyC':if(canSwap){const swap=held;held={id:active.id,crystal:active.crystal};canSwap=false;spawn(swap);g.fx('click');g.note?.(58,.08,'triangle',.2)}break;
      case 'KeyV':surge();break;
    }
  }
  const controls=[
    [122,171,200,44,'Hold   C','KeyC'],[122,339,200,44,'Surge   V','KeyV'],
    [122,407,96,46,'←','ArrowLeft'],[226,407,96,46,'→','ArrowRight'],
    [122,461,200,46,'Soft drop   ↓','ArrowDown'],[638,407,96,46,'↶   Z','KeyZ'],
    [742,407,96,46,'↷   X','KeyX'],[638,461,200,46,'Drop   ␣','Space']
  ];
  function pointer(type,x,y){
    if(type==='up')touch='';
    if(type!=='down')return;
    if(g.compact)return;
    const hit=controls.find(([l,t,w,h])=>a.inside(x,y,l,t,w,h));
    if(hit)key(touch=hit[5]);
  }
  function update(dt){
    if(dead)return;
    if(pulse&&(pulse.t-=dt)<=0)pulse=null;
    clock+=dt;streak=Math.max(0,streak-dt);bannerT=Math.max(0,bannerT-dt);
    for(let i=lockGlows.length-1;i>=0;i--)if((lockGlows[i].t-=dt)<=0)lockGlows.splice(i,1);
    if(dig&&(time=Math.max(0,time-dt))===0){end();return}
    if(flash>0){
      flash=Math.max(0,flash-dt);
      if(!flash){pulse=null;board=board.filter((r,i)=>!clearing.includes(i));for(const i of clearing)board.unshift(row());clearing=[];spawn();if(buffer){key(buffer);buffer=''}}
      return;
    }
    const down=k=>touch===k||g.down(k);
    const input=Number(down('ArrowRight'))-Number(down('ArrowLeft'));
    if(!input)dir=0;
    else if(dir!==input){shift(input);dir=input;repeat=.148}
    else if((repeat-=dt)<=0){shift(dir);repeat+=.046}
    const soft=down('ArrowDown');
    if(soft!==lastSoft){lastSoft=soft;fall=0}
    fall+=dt;
    const speed=Math.min(soft?.038:1,Math.max(.045,.76*Math.pow(.8,level()-1)));
    while(fall>=speed){fall-=speed;if(fits(active.x,active.y+1)){active.y++;lock=0;lastWasTurn=false;if(soft)add(1)}}
    if(!fits(active.x,active.y+1)&&(lock+=dt)>=.47)settle();
  }
  function tile(x,y,v,size=S,ghost=false){
    if(v===glass){
      rr(c,x+1.5,y+1.5,S-3,S-3,4,ghost?'#6dfad633':'#19716c',mint,1.6);
      c.fillStyle=ghost?'#a1fff647':'#a1fff69c';
      c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+S-4,y+4);c.lineTo(x+4,y+S-4);c.fill();
      if(!ghost)rr(c,x+5,y+S-6,S-10,2,1,mint);
      return;
    }
    const rock=v%10===0,color=rock?gold:colors[v%10];
    rr(c,x+1,y+1,size-2,size-2,4.5,ghost?color+'1a':color,ghost?color+'b8':'#ffffff55',ghost?1.4:1);
    if(ghost){
      if(v>10){c.save();c.translate(x+size/2,y+size/2);c.rotate(Math.PI/4);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(-3,-3,6,6);c.restore()}
      return;
    }
    if(rock){
      rr(c,x+2.5,y+2.5,size-5,size-5,3,'#633b29');
      c.fillStyle='#cf813a';c.fillRect(x+5,y+5,3,3);c.fillRect(x+16,y+16,3,3);
    }else{
      // Beveled Guideline glossy tetromino facet
      c.fillStyle='rgba(255,255,255,0.34)';
      c.beginPath();c.moveTo(x+2,y+2);c.lineTo(x+size-2,y+2);c.lineTo(x+size-5,y+5);c.lineTo(x+5,y+5);c.closePath();c.fill();
      c.fillStyle='rgba(0,0,0,0.26)';
      c.beginPath();c.moveTo(x+2,y+size-2);c.lineTo(x+size-2,y+size-2);c.lineTo(x+size-5,y+size-5);c.lineTo(x+5,y+size-5);c.closePath();c.fill();
      rr(c,x+4.5,y+4.5,size-9,size-9,2,'rgba(255,255,255,0.12)');
    }
    if(v>10){
      c.save();c.translate(x+size/2,y+size/2);c.rotate(Math.PI/4);
      c.fillStyle='#1c2747';c.fillRect(-4,-4,8,8);c.fillStyle='#fff';c.fillRect(-2,-2,4,4);c.restore();
    }
  }
  function mini(piece,x,y,sz=19){
    if(!piece){a.label('Empty',x,y);return}
    const {id,crystal}=piece, cells=rotations[id][0];
    const mid=axis=>{const vs=cells.map(v=>v[axis]);return (Math.min(...vs)+Math.max(...vs)+1)/2};
    const mx=mid(0),my=mid(1);
    cells.forEach(([dx,dy],i)=>tile(x+(dx-mx)*sz,y+(dy-my)*sz,id+(i===crystal?10:0),sz));
  }
  function beams(plan,shine){
    c.save();
    c.shadowBlur=10;c.shadowColor=mint;
    for(const [x,y,i,j] of plan.bridges){
      const x0=L+(x+.5)*S,y0=T+(y+.5)*S,x1=L+(i+.5)*S,y1=T+(j+.5)*S;
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);
      c.strokeStyle='#174838';c.lineWidth=4;c.stroke();
      c.strokeStyle=shine?'#fff':mint;c.lineWidth=shine?3:1.8;c.stroke();
      const t=clock*1.75%1;
      rr(c,x0+t*(x1-x0)-2,y0+t*(y1-y0)-2,4,4,2,'#fff');
      rr(c,x1-9,y1-9,18,18,4,null,mint,2);
    }
    c.restore();
  }
  function draw(){
    a.backdrop();a.panel(L-8,T-8,W*S+16,H*S+16);
    c.fillStyle='#060b17';c.fillRect(L,T,W*S,H*S);
    c.save();c.beginPath();c.rect(L,T,W*S,H*S);c.clip();
    const danger=board.slice(0,4).some(r=>r.some(Boolean));
    board.forEach((r,j)=>r.forEach((v,i)=>{
      const x=L+i*S,y=T+j*S;
      c.fillStyle=danger&&j<4?'#3b1a30':j%5===4?'#162238':'#111a2a';c.fillRect(x+1,y+1,S-1,S-1);
      if(v)tile(x,y,v);
    }));
    for(const lg of lockGlows){
      c.save();c.globalAlpha=lg.t/.22*.65;
      rr(c,L+lg.x*S,T+lg.y*S,S,S,4,'#ffffff');c.restore();
    }
    const plan=flash||dead?null:project(bottom());
    if(plan){
      for(const [i,j] of plan.fill)tile(L+i*S,T+j*S,glass,S,true);
      // Small edge lights mark rows that this drop will complete.
      for(const j of plan.clears){
        c.fillStyle='#ffffff30';c.fillRect(L,T+j*S,W*S,S);
        c.fillStyle='#fff';
        for(const x of [L,L+W*S-4])c.fillRect(x,T+j*S+1,4,S-2);
      }
    }
    if(streak>0){
      c.save();c.globalAlpha=streak*3.2;
      for(const [x,y,h,col] of trail)if(h>0){
        const beam=c.createLinearGradient(0,y,0,y+h);
        beam.addColorStop(0,col+'00');beam.addColorStop(.7,col+'88');beam.addColorStop(1,'#ffffff');
        c.fillStyle=beam;c.fillRect(x+2,y,S-4,h);
      }
      c.restore()
    }
    for(const j of clearing){
      const f=1-flash/.21,y=T+S*(j+.5);
      c.fillStyle='#ffffff7d';c.fillRect(L,y-S/2,W*S,S);
      c.fillStyle='#fff';c.fillRect(480-W*S*f/2,y-S*(1-f)/2,W*S*f,S*(1-f));
    }
    if(!flash&&!dead){
      const {id,crystal,x,y,rot}=active, by=bottom();
      rotations[id][rot].forEach(([dx,dy],i)=>{
        tile(L+(x+dx)*S,T+(by+dy)*S,id+(i===crystal?10:0),S,true);
        tile(L+(x+dx)*S,T+(y+dy)*S,id+(i===crystal?10:0));
      });
    }
    if(plan)beams(plan,false);
    if(pulse){
      c.save();c.globalAlpha=pulse.t/.32;
      beams(pulse,true);c.restore();
    }
    if(bannerT>0){
      c.save();c.globalAlpha=Math.min(1,bannerT*2);
      rr(c,L+24,T+H*S*.42,W*S-48,40,10,'rgba(7,12,24,0.88)',bannerCol,2);
      txt(c,bannerTxt,480,T+H*S*.42+20,19,bannerCol,'center',900);
      c.restore();
    }
    c.restore();
    const links=plan?.fill.length||0,rows=plan?.clears.length||0;
    const hint=links?'+'+links+' GLASS':rows?rows+' CLEAR':'BRIDGE';
    const hintColor=links?mint:rows?accent:a.muted;
    if(dig){
      for(let i=0;i<goal;i++)rr(c,L+i*26.5,517,24,5,2,i<ore?gold:'#584032');
    }
    if(danger)rr(c,L-3,T-3,W*S+6,H*S+6,5,null,'#ff6979',2+Math.sin(clock*8));
    if(!flash&&lock>0&&!fits(active.x,active.y+1)){
      const w=W*S*Math.max(0,1-lock/.47);
      rr(c,480-w/2,T-9,w,5,2,lock>.32?'#ff6979':accent)
    }
    const left=dig?'GOLD':'LEVEL',right=dig?'TIME':'LINES',lv=dig?ore+'/'+goal:level(),rv=dig?timer()+'s':lines;
    const timerInk=dig&&time<15?'#ff7188':a.ink;
    if(g.compact){
      a.panel(221,30,106,102);a.label('HOLD',274,52);mini(held,274,91);
      txt(c,cores===3?'SURGE!':'CRYSTALS',274,164,15,cores===3?accent:a.muted);
      for(let i=0;i<3;i++)rr(c,227+33*i,184,28,12,5,cores>i?accent:'#263048');
      a.panel(633,30,106,272);a.label('NEXT',686,50);
      for(let i=0;i<4;i++)mini(queue[i],686,92+54*i,16);
      a.label(left,274,276);txt(c,lv,274,313,30,dig?gold:accent);
      a.label(right,686,355);txt(c,rv,686,392,30,timerInk);
      if(dig)txt(c,'+5s / row',274,348,17,gold);
      a.panel(221,384,106,112);
      txt(c,hint,274,408,15,hintColor);
      txt(c,links&&rows?rows+' CLEAR':'Align ◆',274,439,16,mint);
      txt(c,'↔  or  ↕',274,469,17,a.ink);
      return
    }
    a.panel(122,33,200,128);a.label('RESERVE',222,58);mini(held,222,108,20);
    a.panel(122,228,200,101);a.label('CRYSTALS',222,250);
    for(let i=0;i<3;i++)rr(c,145+53*i,270,48,12,5,cores>i?accent:'#263048');
    txt(c,dig?'Surge cuts one gold row':'Charge to erase top row',222,305,14,a.ink);
    a.panel(638,33,200,244);a.label('UP NEXT (4)',738,53);
    for(let i=0;i<4;i++)mini(queue[i],738,91+i*51,16);
    a.panel(638,289,200,94);a.label(left,689,313);a.label(right,786,313);
    txt(c,lv,689,348,28,dig?gold:accent);txt(c,rv,786,348,28,timerInk);
    a.panel(14,33,94,350);
    txt(c,'BRIDGE',61,73,15,mint);
    txt(c,'Align ◆',61,102,14,a.ink);
    for(let i=0;i<5;i++){
      if(i===0||i===4)tile(49,130+24*i,11);
      else tile(49,130+24*i,glass);
    }
    rr(c,60,144,2,94,1,'#d8fff5');
    txt(c,'↕ or ↔',61,280,17,a.ink);
    txt(c,'to fill',61,314,14,a.muted);
    txt(c,'gaps',61,335,14,a.muted);
    a.panel(852,33,94,350);
    txt(c,b2b?'B2B ON':'DROP',899,73,14,b2b?'#f5b841':a.muted);
    txt(c,'+'+links,899,144,29,links?mint:a.muted);
    txt(c,'glass',899,177,16,a.ink);
    txt(c,rows,899,266,29,rows?accent:a.muted);
    txt(c,'rows',899,299,16,a.ink);
    if(combo>1)txt(c,'×'+combo,899,345,20,'#f5b841','center',900);
    controls.forEach(([x,y,w,h,str,k])=>a.button(x,y,w,h,str,touch===k||k==='Space'||(k==='KeyV'&&cores===3),(k==='KeyC'&&!canSwap)||(k==='KeyV'&&cores<3)));
  }
  spawn();return {draw,update,key,pointer};
}

// === merge ===
function merge(g){
  const spin=g.mode===1,ring=[5,6,10,9],middle=i=>spin&&ring.includes(i);
  const c=g.ctx,accent=spin?'#62f7d8':'#ffba69',a=boardArt(c,accent,spin?'#164851':'#412a36');
  const turn=spin?.19:0, duration=.21+turn;
  const colors=['','#ffeab7','#ffcd81','#ffa26e','#ff7a75','#fc627f','#e254ac','#ac65e9','#7b73da','#4276d4','#1f90c8','#087d89','#087966'];
  const L=252,T=42,S=114,cx=i=>L+(i%4+.5)*S,cy=i=>T+(Math.floor(i/4)+.5)*S;
  const directions={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]};
  const buttons=[
    [745,193,54,54,'←','ArrowLeft'],[805,133,54,54,'↑','ArrowUp'],
    [865,193,54,54,'→','ArrowRight'],[805,193,54,54,'↓','ArrowDown'],
    [745,266,174,50,'Undo   Z','KeyZ']
  ];
  let cells=Array(16).fill(0),score=0,charge=5,moves=0,last=null,drag=null,ended=false;
  let anim=0,slides=[],pops=[],fresh=-1,buffer='',time=0,win=0;
  // Keep the same upcoming tile and draw when replaying an undone slide.
  const history=[],fuel=5,cyan='#79eafc';
  let energy=0,armed=false,stages=[],wave=0,signal=0,options='';
  // Snapshot the generator as well as the preview so even a long replay is exact.
  let seed=Math.floor(gameRoll()*4294967296);
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const roll=()=>random()<.9?2:4;
  let upcoming=roll(),drawSeed=random(),nextMark=random(),turnTiles=[],hit=[],flash=0;
  function spawn(){
    const blanks=cells.flatMap((n,i)=>!n?[i]:[]),center=blanks.filter(middle);
    const slots=center.length?center:blanks;
    fresh=slots[Math.floor(drawSeed*slots.length)];
    cells[fresh]=upcoming;
    upcoming=roll();drawSeed=random();nextMark=random();
  }
  function stuck(){
    return cells.every((n,i)=>n&&!(i%4!==3&&cells[i+1]===n)&&cells[i+4]!==n);
  }
  function slide(board,k){
    const [dx,dy]=directions[k],next=Array(16).fill(0);
    const paths=[],combined=[];
    let gain=0,bonus=0;
    for(let row=0;row<4;row++){
      const at=j=>dx?4*row+(dx<0?j:3-j):4*(dy<0?j:3-j)+row;
      let slot=0,previous=0;
      for(let j=0;j<4;j++){
        const from=at(j),n=board[from];
        if(!n)continue;
        const join=n===previous,to=at(join?slot-1:slot++);
        paths.push({from,to,n});
        if(join){
          previous=0;combined.push(to);gain+=2*n;
          if(spin?middle(to):to===charge)bonus+=2*n;
        }else previous=n;
        next[to]+=n;
      }
    }
    return {next,paths,combined,gain,bonus};
  }
  function refresh(){
    options='';
    if(energy<fuel)return;
    for(const [,,,,glyph,k] of buttons.slice(0,4)){
      const first=slide(cells,k);
      if(first.gain&&slide(first.next,k).gain)options+=glyph;
    }
  }
  function stage(){
    const step=stages[wave];
    turnTiles=step.next;slides=step.paths;pops=step.combined;
    hit=pops.filter(i=>spin?middle(i):i===last.charge);
    anim=duration;
  }
  function move(k){
    if(ended)return;
    if(anim>.05||wave+1<stages.length){buffer=k;return}
    buffer='';
    const first=slide(cells,k);
    if(cells.every((n,i)=>first.next[i]===n))return;
    last={cells,charge,score,moves,upcoming,drawSeed,nextMark,seed,energy,armed,fresh};
    history.push(last);if(history.length>12)history.shift();
    stages=[first];wave=0;signal=0;
    if(armed&&first.gain){
      // Each pass compresses the same lanes, before the ring spins or a new tile arrives.
      let step=slide(first.next,k);
      while(step.gain){stages.push(step);step=slide(step.next,k)}
    }
    let bonus=0;
    for(const step of stages){
      bonus+=step.bonus;
      score+=step.gain+step.bonus;
    }
    if(first.combined.length>=2)g.medal(0);
    if(stages.length>1){
      armed=false;energy=0;signal=1.2;g.medal(1);
      if(stages.length===3)g.medal(2);
    }else energy=Math.min(fuel,energy+first.combined.length);
    const next=stages[stages.length-1].next;
    cells=next.slice();
    if(spin)ring.forEach((i,j)=>cells[ring[(j+1)%4]]=next[i]);
    else if(bonus)charge=(charge+1+Math.floor(nextMark*15))%16;
    moves++;g.score(score);stage();spawn();refresh();
    if(first.gain){
      const hi=Math.max(...first.combined.map(i=>first.next[i]||2));
      const lv=Math.log2(hi);
      g.note?.(48+Math.min(28,Math.round(lv*2.4)),.13,'triangle',.24);
      if(hi>=128){
        for(const i of first.combined)if(first.next[i]>=128)g.ring?.(cx(i),cy(i),colors[Math.min(lv,12)]||accent,78);
      }
    }
    if(Math.max(...last.cells)<2048&&Math.max(...cells)>=2048){
      win=3;g.fx('clear');g.burst(480,270,accent,55);g.flash?.('#ffeab7',.35);g.chord?.([60,64,67,72,76],.45,'triangle',.34);
    }else g.fx(first.gain?'score':'click');
    ended=stuck();
  }
  function key(k){
    if(k==='Space'){
      if(!ended&&energy===fuel){armed=!armed;g.fx('click');g.note?.(armed?74:62,.08,'triangle',.2)}
      return;
    }
    if(k==='KeyZ'&&last){
      ({cells,charge,score,moves,upcoming,drawSeed,nextMark,seed,energy,armed,fresh}=history.pop());
      last=history[history.length-1];hit=[];stages=[];flash=signal=0;
      buffer='';drag=null;anim=0;ended=false;win=0;refresh();g.score(score);g.fx('click');return;
    }
    k=({KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'})[k]||k;
    if(directions[k])move(k);
  }
  function pointer(type,x,y){
    if(type==='down'){
      drag=null;
      const b=buttons.find(([l,t,w,h])=>a.inside(x,y,l,t,w,h));
      if(g.compact? a.inside(x,y,232,500,496,40):a.inside(x,y,738,339,188,159))key('Space');
      else if(b&&!g.compact)key(b[5]);
      else if(a.inside(x,y,L,T,S*4,S*4))drag=[x,y];
    }
    if(type==='up'&&drag){
      const dx=x-drag[0],dy=y-drag[1];drag=null;
      if(Math.max(Math.abs(dx),Math.abs(dy))>=16)
        key(Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp'));
    }
  }
  function update(dt){
    signal=Math.max(0,signal-dt);
    const before=anim;
    time+=dt;anim=Math.max(0,anim-dt);win=Math.max(0,win-dt);flash=Math.max(0,flash-dt);
    if(before>.1+turn&&anim<=.1+turn&&hit.length){
      flash=.42;
      for(const i of hit){
        g.popup(cx(i),cy(i)-39,'×2  +'+turnTiles[i]*2,accent);
        g.burst(cx(i),cy(i),accent,12);
        g.ring?.(cx(i),cy(i),accent,68);
      }
      g.note?.(79,.16,'triangle',.25);
    }
    if(wave+1<stages.length&&anim<=.045+turn){
      wave++;stage();g.fx('score');g.chord?.([67,72,76],.18,'triangle',.24);
      for(const i of pops){g.burst(cx(i),cy(i),cyan,13);g.ring?.(cx(i),cy(i),cyan,64)}
    }
    if(buffer&&anim===0){const k=buffer;buffer='';move(k)}
  }
  function tile(x,y,n,z=1){
    const lv=Math.log2(n);
    c.save();c.translate(x,y);c.scale(z,z);
    const face=colors[Math.min(lv,12)],shine=c.createLinearGradient(0,-53,0,53);
    shine.addColorStop(0,'#ffffff44');shine.addColorStop(.52,'#ffffff00');shine.addColorStop(1,'#24022026');
    if(lv>=9){
      c.save();c.shadowColor=lv>=11?'#ffe066':face;c.shadowBlur=14+6*Math.sin(time*5+lv);
      rr(c,-53,-53,106,106,16,face+'33',lv>=11?'#fff099':face,2.2);c.restore();
    }
    rr(c,-52,-52,104,105,15,face);
    rr(c,-52,-52,104,105,15,'#250e4055');
    rr(c,-52,-53,104,101,15,face,lv>=11?'#fff3a8':'#ffffff78',lv>=11?2:1);
    rr(c,-52,-53,104,101,15,shine);
    rr(c,-39,-50,78,3.5,2,'#ffffff6e');
    txt(c,n,0,-1,lv<7?46:lv<10?41:lv<14?34:27,lv<5?'#451d31':'#ffffff','center',800);
    c.restore();
  }
  function draw(){
    a.backdrop();a.panel(L-9,T-9,474,474);
    const chain=wave+1<stages.length;
    const sliding=anim>.1+turn,rotating=spin&&!sliding&&!chain&&anim>.1;
    const p=rotating?clamp((turn+.1-anim)/turn,0,1):0;
    const angle=p*p*(3-2*p)*Math.PI/2;
    cells.forEach((n,i)=>{
      rr(c,cx(i)-53,cy(i)-53,106,106,15,middle(i)?'#174349':spin?'#182736':'#292431','#ffffff0d');
      if(middle(i))txt(c,'×2',cx(i),cy(i),23,'#8cffe76b');
    });
    if(sliding){
      const t=1-((anim-.1-turn)/.11)**3;
      for(const {from,to,n} of slides)tile(cx(from)+(cx(to)-cx(from))*t,cy(from)+(cy(to)-cy(from))*t,n);
    }else if(chain){
      turnTiles.forEach((n,i)=>{
        if(n)tile(cx(i),cy(i),n,pops.includes(i)?1+.14*Math.sin((.1+turn-anim)*Math.PI/.055):1);
      });
    }else if(rotating){
      turnTiles.forEach((n,i)=>{
        if(!n)return;
        if(!middle(i)){tile(cx(i),cy(i),n,pops.includes(i)?1+.14*Math.sin(Math.min(1,p*2)*Math.PI):1);return}
        const x=cx(i)-480,y=cy(i)-270,r=Math.cos(angle),s=Math.sin(angle);
        tile(480+x*r-y*s,270+y*r+x*s,n,1-.35*Math.sin(2*angle));
      });
    }else cells.forEach((n,i)=>{
      if(!n)return;
      const t=anim/.1;
      tile(cx(i),cy(i),n,i===fresh?1-t*t*.97:!spin&&pops.includes(i)?1+Math.sin(Math.PI*t)*.15:1);
    });
    if(spin){
      c.save();c.translate(480,270);
      c.shadowColor=accent;c.shadowBlur=4+flash*24;
      rr(c,-114,-114,228,228,18,null,accent,3+flash*4);
      c.shadowBlur=0;c.rotate(angle);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);
        if(!rotating){
          rr(c,-16,-124,32,20,8,'#0b3439',accent);
          c.beginPath();c.moveTo(-4,-119);c.lineTo(5,-114);c.lineTo(-4,-109);
          c.lineWidth=3;c.strokeStyle=accent;c.stroke();
        }
      }
      rr(c,-15,-15,30,30,14,'#0b3439',accent,2);
      c.beginPath();c.arc(0,0,8,-1.1,3.6);c.stroke();
      c.beginPath();c.moveTo(-10,-9);c.lineTo(-12,0);c.lineTo(-3,-3);c.fillStyle=accent;c.fill();
      c.restore();
    }else{
      const i=sliding||chain?last.charge:charge,x=cx(i),y=cy(i);
      c.save();c.shadowColor=accent;c.shadowBlur=7+flash*20;
      rr(c,x-54,y-54,108,108,16,'#ffffff06','#fff2b5',3+Math.sin(time*3));c.restore();
      rr(c,x+14,y-55,40,23,8,'#ffe797');txt(c,'×2',x+34,y-43,15,'#492227');
    }
    const ready=energy===fuel,glow=armed||signal>0;
    const status=signal>0?stages.length+' WAVES':armed?'ARMED':ready?'READY':energy+' / '+fuel;
    const hint=signal>0?'Cascade!':ready?(options?'Chain  '+options:'Set up a chain'):'Merge to fill';
    if(glow){
      c.save();c.shadowColor=cyan;c.shadowBlur=9;
      rr(c,L-6,T-6,468,468,14,null,cyan,3+Math.sin(time*6));c.restore();
    }
    const topTile=Math.max(2,...cells),prog=clamp((Math.log2(topTile)-1)/10,0,1);
    if(g.compact){
      txt(c,'MOVES   '+moves+'      •      TOP   '+topTile+'      •      NEXT   '+upcoming,480,18,17,a.ink);
      rr(c,245,504,470,35,11,armed?cyan:'#0c111e',ready||glow?cyan:'#45516a',2);
      txt(c,'CASCADE   '+status+'    •    '+(ready&&!armed?'Tap to arm  '+options:hint),480,522,18,armed?'#081321':cyan);
    }else{
      a.panel(41,42,174,185);a.label('TOP  /  2048',128,67);
      txt(c,topTile,128,103,39,topTile>=2048?'#ffe066':accent);
      rr(c,62,130,132,7,3.5,'#1c2233');rr(c,62,130,Math.max(8,132*prog),7,3.5,topTile>=2048?'#ffe066':accent);
      a.label('MOVES',128,158);txt(c,moves,128,192,25,a.ink);
      a.panel(41,242,174,146);txt(c,spin?'TURNTABLE':'×2',128,275,spin?19:30,accent);
      txt(c,spin?'Center merges':'Merge on the',128,313,16,a.ink);
      txt(c,spin?'pay twice, then':'marked tile for',128,336,16,a.ink);
      txt(c,spin?'spin clockwise':'double points',128,359,16,a.ink);
      a.panel(41,403,174,95);a.label('NEXT',85,450);tile(167,450,upcoming,.6);
      a.label('SLIDE TILES',832,98);
      buttons.forEach(([l,t,w,h,str,k])=>a.button(l,t,w,h,str,k==='KeyZ'&&!!last,k==='KeyZ'&&!last));
      a.panel(738,339,188,159);
      txt(c,'CASCADE',832,361,18,cyan);
      for(let j=0;j<fuel;j++)rr(c,755+32*j,380,26,8,4,j<energy?cyan:'#303a52');
      txt(c,hint,832,409,16,a.ink);
      rr(c,749,429,166,55,10,armed?cyan:'#192639',ready||glow?cyan:'#303a52',2);
      txt(c,ready?(armed?'ARMED':'ARM')+'   Space':status,832,456,17,armed?'#081321':cyan);
    }
    if((ended||win)&&!anim){
      rr(c,267,222,426,96,16,'#0e111df5','#ffcd8188');
      txt(c,ended?'Out of moves':'2048 reached!',480,255,29,accent);
      txt(c,ended?'Undo the last slide or press R to restart':'Keep sliding for a higher score',480,291,18,a.ink);
    }
  }
  spawn();spawn();return {update,draw,key,pointer,cancel(){drag=null}};
}

// === sweep ===
function sweep(g){
  const c=g.ctx,accent='#68efbe',a=boardArt(c,accent,'#143e3c');
  const [W,H,M]=[[9,9,10],[16,16,40],[30,16,99]][g.mode||0];
  const S=H===9?48:27,L=(960-S*W)/2,T=94,N=W*H;
  const cells=Array.from({length:N},()=>({mine:false,n:0,open:false,flag:false}));
  const colors=['','#3b82f6','#22c55e','#ef4444','#6366f1','#f59e0b','#06b6d4','#ec4899','#e2e8f0'];
  const neighbors=cells.map((_,i)=>{
    const near=[];
    for(let y=Math.max(0,Math.floor(i/W)-1);y<=Math.min(H-1,Math.floor(i/W)+1);y++)
      for(let x=Math.max(0,i%W-1);x<=Math.min(W-1,i%W+1);x++)if(y*W+x!==i)near.push(y*W+x);
    return near;
  });
  let started=false,elapsed=0,opened=0,flags=0,flagging=false,hover=-1,exploded=-1,win=false,ending=0;
  function seed(i){
    const valid=cells.flatMap((_,j)=>i===j||neighbors[i].includes(j)?[]:[j]);
    for(let n=0;n<M;n++){
      const j=valid.splice(Math.floor(gameRoll()*valid.length),1)[0];
      cells[j].mine=true;
      for(const k of neighbors[j])cells[k].n++;
    }
    started=true;
  }
  const cyan='#66eaff',cross=i=>[i,...neighbors[i].filter(j=>j%W===i%W||Math.floor(j/W)===Math.floor(i/W))];
  let aiming=false,charge=3,assisted=false,note='',notice=0,clock=0,ping=-1,pingAt=-1;
  function say(message){note=message;notice=2.35}
  function togglePulse(){
    if(aiming){aiming=false;notice=0;return}
    if(!started){say('Reveal your first patch to arm Pulse');return}
    // Never force a guess. The proof engine ignores speculative flags.
    if(charge<3&&solve().length){
      say('Tap matched numbers to charge  ·  '+charge+' / 3');return;
    }
    aiming=true;flagging=false;hint=null;notice=0;g.fx('click');
  }
  function reveal(i,pulse=false){
    if(!started)seed(i);
    const q=[i],first=cells[i];
    const chord=first.open&&!pulse;
    if(pulse){
      const area=cross(i);
      if(area.every(j=>cells[j].open)){say('Aim at covered tiles');return}
      aiming=false;assisted=true;charge=0;ping=i;pingAt=clock;
      q.length=0;
      let caught=0;
      for(const j of area){
        const cell=cells[j];
        if(cell.open)continue;
        if(cell.mine&&!cell.flag)caught++;
        flags+=Number(cell.mine)-Number(cell.flag);
        cell.flag=cell.mine;
        if(!cell.mine)q.push(j);
      }
      if(caught)g.medal(0);
      say(caught?'Pulse  ·  '+caught+' new '+(caught===1?'flag':'flags'):'Pulse  ·  Cross secured');
      g.fx('jump');g.ring?.(L+(i%W+.5)*S,T+(Math.floor(i/W)+.5)*S,cyan,S*2.6);g.note?.(74,.14,'triangle',.24);
    }else if(chord){
      const placed=neighbors[i].filter(j=>cells[j].flag).length;
      if(!first.n||placed!==first.n){
        if(first.n)say('Adjacent flags  ·  '+placed+' / '+first.n);
        return;
      }
      q.push(...neighbors[i]);
    }
    const before=opened;
    while(q.length){
      const j=q.pop(),cell=cells[j];
      if(cell.open||cell.flag)continue;
      if(cell.mine){
        exploded=j;ending=1.35;g.fx('boom');g.shake(7);g.flash?.('#ef4444',.32);
        const ex=L+(j%W+.5)*S,ey=T+(Math.floor(j/W)+.5)*S;
        g.ring?.(ex,ey,'#ef4444',96);g.burst(ex,ey,'#fb7185',26);g.note?.(38,.35,'sawtooth',.28);break;
      }
      cell.open=true;opened++;
      cell.flash=clock+.26+.025*Math.min(10,Math.hypot(j%W-i%W,Math.floor(j/W)-Math.floor(i/W)));
      if(!cell.n)q.push(...neighbors[j]);
    }
    if(chord&&opened>before&&exploded<0){
      g.note?.(64+Math.min(14,opened-before),.12,'triangle',.22);
      g.ring?.(L+(i%W+.5)*S,T+(Math.floor(i/W)+.5)*S,accent,S*1.8);
      if(charge<3&&++charge===3){g.medal(1);say('Pulse recharged');g.fx('score');g.chord?.([67,71,74],.22,'triangle',.25)}
      else {say('Chord clear  ·  '+(opened-before)+' safe');g.fx('jump')}
    }
    if(exploded<0&&opened===N-M){
      if(!assisted)g.medal(2);
      win=true;ending=.88;flags=M;g.fx('clear');g.burst(480,275,accent,42);
      g.flash?.(accent,.25);g.chord?.([60,64,67,72,76],.4,'triangle',.3);
    }else if(!pulse&&!chord&&exploded<0&&opened>before){g.fx('click');g.note?.(58+Math.min(12,opened-before),.07,'triangle',.16)}
    g.score(opened*10+(win?Math.max(100,Math.round((N-M)*15-elapsed*5)):0));
  }

  // Flags are pencil marks. Only exposed clues and the field total can prove a move.
  function solve(){
    const proof=new Map(),hidden=[],clues=[];
    cells.forEach((cell,i)=>cell.open?clues.push(i):hidden.push(i));
    function prove(list,n,why,reason){
      if(n!==0&&n!==list.length)return;
      for(const i of list)if(!proof.has(i))proof.set(i,{i,mine:n>0,why,reason});
    }
    let prev;
    do{
      prev=proof.size;
      const rules=[];
      function rule(list,n,why){
        const rest=[];
        for(const i of list){
          if(cells[i].open)continue;
          if(proof.has(i))n-=+proof.get(i).mine;
          else rest.push(i);
        }
        if(!rest.length)return;
        if(!n||n===rest.length)prove(rest,n,why,why.length?(n?'Every gap is mined':'Mines accounted for'):'Mine total');
        else rules.push({rest,n,why});
      }
      for(const i of clues)rule(neighbors[i],cells[i].n,[i]);
      rule(hidden,M,[]);
      if(prev!==proof.size)continue;
      // Subtract a contained set of unknowns from a larger set.
      for(const small of rules)for(const big of rules){
        if(small.rest.length>=big.rest.length||!small.rest.every(i=>big.rest.includes(i)))continue;
        const diff=big.rest.filter(i=>!small.rest.includes(i));
        prove(diff,big.n-small.n,[...small.why,...big.why],big.why.length?'Clue overlap':'Mine total');
      }
    }while(prev!==proof.size);
    return [...proof.values()].filter(t=>!t.mine||!cells[t.i].flag)
      .sort((x,y)=>+cells[y.i].flag- +cells[x.i].flag);
  }
  let hint=null,choices=[],index=-1,holding=false,held=0,loupe=false,longFlag=false,usingKeys=false;
  const controlX=j=>g.compact?387+j*119:503+j*132,controlW=()=>g.compact?112:123;
  function getHint(){
    aiming=false;notice=0;assisted=true;
    if(!started){
      const middle=Math.floor(W/2)+W*Math.floor(H/2);
      const i=cells[middle].flag?cells.findIndex(v=>!v.flag):middle;
      hint={i:i<0?0:i,mine:false,why:[],reason:'First move'};
    }else{
      if(index<0)choices=solve();
      index=choices.length?(index+1)%choices.length:-1;
      hint=choices[index]||{i:-1,why:[]};
    }
    if(hint.i>=0){hover=hint.i;usingKeys=true}
    g.fx('click');
  }
  function act(i,flag){
    if(i<0||ending)return;
    const cell=cells[i];
    notice=0;
    if(aiming&&!flag)reveal(i,true);
    else if(!cell.open&&flag){
      flags+=cell.flag?-1:1;cell.flag=!cell.flag;cell.flagT=clock;g.fx('click');g.note?.(cell.flag?72:60,.06,'triangle',.16);
    }else if(!cell.flag&&(!flag||flagging))reveal(i);
    else return;
    hint=null;index=-1;
  }
  function key(k){
    if(ending||holding)return;
    if(k==='KeyS'){togglePulse();return}
    if(k==='KeyF'){aiming=false;notice=0;flagging=!flagging;g.fx('click');return}
    if(k==='KeyH'){getHint();return}
    const move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
    if(!move&&!['Enter','Space','KeyX'].includes(k))return;
    usingKeys=true;
    if(hover<0)hover=Math.floor(W/2)+W*Math.floor(H/2);
    if(move)hover=clamp(hover%W+move[0],0,W-1)+W*clamp(Math.floor(hover/W)+move[1],0,H-1);
    else act(hover,k==='KeyX'||flagging);
  }
  function cancel(){holding=false;held=0;hover=-1}
  function pointer(type,x,y,button){
    if(ending)return;
    usingKeys=false;
    const old=hover;
    hover=a.inside(x,y,L,T,W*S,H*S)?Math.floor((x-L)/S)+Math.floor((y-T)/S)*W:-1;
    if(hover!==old){held=0;longFlag=false}
    if(type==='down'){
      for(let j=0;j<3;j++)if(a.inside(x,y,controlX(j),6,controlW(),51)){
        hover=old;key(['KeyF','KeyH','KeyS'][j]);return
      }
      if(hover<0)return;
      if(button===2){if(!cells[hover].open)act(hover,true);return}
      holding=true;held=0;loupe=false;longFlag=false;
    }else if(type==='up'&&holding){
      holding=false;
      act(hover,flagging||longFlag);
      held=0;
    }
  }
  const timer=()=>String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
  function update(dt){
    clock+=dt;notice-=dt;
    if(holding){held+=dt;if(held>.09)loupe=true;if(!aiming&&held>=.45&&hover>=0&&!cells[hover].open)longFlag=true}
    if(ending>0){
      ending-=dt;
      if(ending<=0){ending=-1;g.over(win?'Field cleared':'Mine hit',opened+' safe squares  ·  '+timer())}
    }else if(started&&!ending)elapsed+=dt;
  }

  function drawFace(fx,fy){
    rr(c,fx-20,fy-20,40,40,10,'#1a2d3f','#5a8ea0',1.6);
    c.beginPath();c.arc(fx,fy,13.5,0,Math.PI*2);
    c.fillStyle=exploded>=0?'#fca5a5':win?'#fde047':'#facc15';c.fill();
    c.strokeStyle='#713f12';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#1e293b';c.strokeStyle='#1e293b';c.lineWidth=1.8;
    if(exploded>=0){
      for(const dx of [-4.5,4.5]){c.beginPath();c.moveTo(fx+dx-2.2,fy-5);c.lineTo(fx+dx+2.2,fy-1);c.moveTo(fx+dx+2.2,fy-5);c.lineTo(fx+dx-2.2,fy-1);c.stroke()}
      c.beginPath();c.arc(fx,fy+7,4.2,Math.PI*1.1,Math.PI*1.9);c.stroke();
    }else if(win){
      rr(c,fx-9.5,fy-6,8,5,1.5,'#0f172a');rr(c,fx+1.5,fy-6,8,5,1.5,'#0f172a');c.fillRect(fx-1.5,fy-4.5,3,1.5);
      c.beginPath();c.arc(fx,fy+2,5.5,.2,Math.PI-.2);c.stroke();
    }else if(holding){
      c.beginPath();c.arc(fx-4.5,fy-3.5,1.9,0,Math.PI*2);c.arc(fx+4.5,fy-3.5,1.9,0,Math.PI*2);c.fill();
      c.beginPath();c.arc(fx,fy+4.5,3.2,0,Math.PI*2);c.stroke();
    }else{
      c.beginPath();c.arc(fx-4.5,fy-3.5,1.8,0,Math.PI*2);c.arc(fx+4.5,fy-3.5,1.8,0,Math.PI*2);c.fill();
      c.beginPath();c.arc(fx,fy+1.5,5.2,.22,Math.PI-.22);c.stroke();
    }
  }
  function draw(){
    a.backdrop();a.panel(L-7,T-7,W*S+14,H*S+14);
    const compact=g.compact,red='#ff8999',gold='#ffd582';
    const count=M-flags,fColor=count<0?'#fb7185':'#f87171';
    if(compact){
      rr(c,224,8,70,46,9,'#060c14','#2a4759',1.4);txt(c,String(count).padStart(3,'0'),259,32,22,fColor,'center',800);
      drawFace(320,31);
      rr(c,345,8,72,46,9,'#060c14','#2a4759',1.4);txt(c,timer(),381,32,19,'#38bdf8','center',800);
    }else{
      rr(c,72,10,92,42,9,'#060c14','#2a4759',1.5);
      txt(c,'MINES',118,20,10,'#94a3b8','center',700);txt(c,String(count).padStart(3,'0'),118,38,22,fColor,'center',800);
      drawFace(192,31);
      rr(c,220,10,98,42,9,'#060c14','#2a4759',1.5);
      txt(c,'TIME',269,20,10,'#94a3b8','center',700);txt(c,timer(),269,38,21,'#38bdf8','center',800);
      rr(c,328,10,142,42,9,'#0b1623','#243e52',1.2);
      txt(c,'CLEARED',399,20,10,'#94a3b8','center',700);txt(c,opened+' / '+(N-M),399,38,17,accent,'center',700);
    }
    const controls=[[flagging?'Flag ON':'Flag OFF',flagging],[choices.length>1&&hint?'Next hint':'Hint',!!hint],[aiming?'Cancel':charge===3?'Pulse':('Pulse '+charge+'/3'),aiming]];
    controls.forEach(([label,on],j)=>{
      const x=controlX(j),w=controlW(),ink=j===2?cyan:accent;
      rr(c,x,6,w,51,12,on?ink:j===2?'#143a52':'#203649',j===2?cyan:'#6a9da6');
      txt(c,label,x+w/2,j===2?28:32,compact?19:20,on?'#092231':j===2?cyan:a.ink);
      if(j===2)for(let k=0;k<3;k++)rr(c,x+10+k*(w-16)/3,44,(w-16)/3-4,5,2,k<charge?(on?'#0d5266':cyan):'#081e32');
    });
    if(!compact&&W<30){
      const x=L/2,y=264;
      rr(c,x-94,y-110,188,220,18,'#112232','#335e70');
      txt(c,'PULSE   /   S',x,y-84,16,cyan);
      for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
        const active=!j||!k;
        rr(c,x-14+32*j,y-62+32*k,28,28,5,active?'#205569':'#162e40',active?cyan:'#2d465a');
      }
      txt(c,'+',x,y-15,26,cyan);
      txt(c,'Scan a cross',x,y+57,17,a.ink);
      txt(c,'to flag mines and',x,y+77,16,'#bdd5e3');
      txt(c,'open safe tiles',x,y+95,16,'#bdd5e3');
      const r=960-x;
      rr(c,r-94,y-110,188,220,18,'#112232','#335e70');
      txt(c,'RECHARGE',r,y-84,16,accent);
      for(let k=0;k<3;k++)rr(c,r-68+k*47,y-61,42,10,4,k<charge?accent:'#32495d');
      txt(c,'Match the flags',r,y-21,17,a.ink);
      txt(c,'to a number, then',r,y+2,17,a.ink);
      txt(c,'tap it to clear.',r,y+25,17,a.ink);
      txt(c,'3 clears restore',r,y+68,16,'#bdd5e3');
      txt(c,'one Pulse',r,y+89,16,'#bdd5e3');
    }
    const holdFlag=holding&&hover>=0&&!cells[hover].open&&(flagging||longFlag);
    const mark=hint&&hint.i>=0,markColor=mark&&hint.mine?red:accent;
    let status=!started?'First tap clears a patch':flagging?'Flag mode  ·  Tap tiles to mark':'Right-click or hold to flag  ·  Click numbers to chord';
    if(hint)status=mark?(cells[hint.i].flag?'UNFLAG':hint.mine?'MINE':'SAFE')+'   ·   '+hint.reason:'No proven move  ·  Pulse available';
    if(aiming)status='Aim at a cross  ·  Open safe tiles and flag mines';
    else if(started&&!flagging&&!hint&&charge<3)status='Tap matched numbers to chord-clear & recharge Pulse';
    if(notice>0)status=note;
    if(holdFlag)status=cells[hover].flag?'Release to unflag':'Release to flag';
    if(ending)status=win?'Field cleared':'Mine hit';
    txt(c,status,480,72,compact?19:17,ending?(win?accent:red):holdFlag?gold:aiming?cyan:mark?markColor:'#c3d8e4');
    const near=hover>=0&&cells[hover].open&&cells[hover].n&&!ending?neighbors[hover]:[];
    const chord=!aiming&&near.length&&near.filter(j=>cells[j].flag).length===cells[hover].n;
    const tile=c.createLinearGradient(L,T,L+W*S,T+H*S);
    tile.addColorStop(0,'#326776');tile.addColorStop(1,'#1e4154');
    cells.forEach((cell,i)=>{
      const x=L+i%W*S,y=T+Math.floor(i/W)*S, mx=x+S/2,my=y+S/2;
      const over=i===hover&&!ending;
      const hit=i===exploded, fail=exploded>=0, mine=fail&&cell.mine;
      if(cell.open){
        c.fillStyle=over&&cell.n?'#1d2e42':'#0e1722';c.fillRect(x+.6,y+.6,S-1.2,S-1.2);
        c.strokeStyle='rgba(148,163,184,0.12)';c.lineWidth=1;c.strokeRect(x+.8,y+.8,S-1.6,S-1.6);
        if(cell.flash>clock){
          c.fillStyle='rgba(86,238,205,'+Math.max(0,.42-Math.abs(cell.flash-clock-.16)*2.25)+')';
          c.fillRect(x+1,y+1,S-2,S-2);
        }
        if(cell.n)txt(c,cell.n,mx,my+1,S*.66,colors[cell.n],'center',900);
        return;
      }
      // Classic 3D beveled Minesweeper tile
      const baseFill=hit?'#ef4444':mine?'#6b273c':over?'#438b8d':chord&&near.includes(i)&&!cell.flag?'#387b75':tile;
      rr(c,x+1,y+1,S-2,S-2,3.5,baseFill,over?accent:'#102330',1);
      if(!hit){
        // Bright top-left bevel & dark bottom-right bevel
        c.fillStyle='rgba(255,255,255,0.22)';
        c.fillRect(x+2,y+2,S-4,2.5);c.fillRect(x+2,y+2,2.5,S-4);
        c.fillStyle='rgba(5,12,20,0.42)';
        c.fillRect(x+2,y+S-4.5,S-4,2.5);c.fillRect(x+S-4.5,y+2,2.5,S-4);
      }
      if(cell.flag||win){
        const pop=cell.flagT&&clock-cell.flagT<.16?1+.28*Math.sin((clock-cell.flagT)/.16*Math.PI):1;
        c.save();c.translate(mx,my);c.scale(S*pop,S*pop);
        c.fillStyle=fail&&!cell.mine?'#fb7185':'#ef4444';c.beginPath();c.moveTo(-.14,-.31);
        c.lineTo(.29,-.14);c.lineTo(-.14,.04);c.closePath();c.fill();
        c.fillStyle='#f8fafc';c.fillRect(-.18,-.31,.06,.56);c.fillRect(-.28,.22,.38,.07);c.restore();
      }else if(mine){
        c.fillStyle='#1e293b';c.beginPath();c.arc(mx,my,S*.24,0,Math.PI*2);c.fill();
        c.fillRect(mx-1.2,my-S*.34,2.4,S*.68);c.fillRect(mx-S*.34,my-1.2,S*.68,2.4);
        c.fillStyle='#ffffff';c.beginPath();c.arc(mx-S*.08,my-S*.08,S*.07,0,Math.PI*2);c.fill();
      }
    });

    function ring(i,color,width=2){
      rr(c,L+i%W*S+2,T+Math.floor(i/W)*S+2,S-4,S-4,5,null,color,width);
    }
    if(aiming&&hover>=0){
      for(const j of cross(hover)){
        c.fillStyle='#44d5ff40';c.fillRect(L+j%W*S,T+Math.floor(j/W)*S,S,S);
        ring(j,cyan,2);
      }
    }
    if(ping>=0&&clock-pingAt<.7){
      const t=(clock-pingAt)/.7;
      c.save();c.globalAlpha=1-t;
      for(const j of cross(ping))ring(j,cyan,3);
      c.beginPath();c.arc(L+(ping%W+.5)*S,T+(Math.floor(ping/W)+.5)*S,S*(.25+1.7*t),0,Math.PI*2);
      c.strokeStyle=cyan;c.lineWidth=3;c.stroke();c.restore();
    }
    if(!ending&&hover>=0&&(usingKeys||holding))ring(hover,holdFlag?gold:'#fff');
    if(!ending&&mark){
      for(const j of hint.why)ring(j,gold);
      ring(hint.i,markColor,3);
      const x=L+(hint.i%W+.5)*S,y=T+(Math.floor(hint.i/W)+.5)*S;
      rr(c,x-S*.32,y-S*.32,S*.64,S*.64,S*.3,markColor);
      txt(c,hint.mine?'!':'✓',x,y+1,S*.52,'#06191c');
    }
    // A magnified crop follows a held finger. Keep it on the opposite half.
    if(holding&&hover>=0&&loupe){
      const x=L+(hover%W+.5)*S,y=T+(Math.floor(hover/W)+.5)*S;
      const d=W===30?64:48,l=x<480?(compact?576:764):(compact?240:12);
      const sx=c.canvas.width/960,sy=c.canvas.height/540;
      rr(c,l-5,109,3*d+10,3*d+10,9,'#08121e',holdFlag?gold:accent,2);
      c.drawImage(c.canvas,(x-S*1.5)*sx,(y-S*1.5)*sy,3*S*sx,3*S*sy,l,114,3*d,3*d);
      rr(c,l+d,114+d,d,d,6,null,holdFlag?gold:'#fff',3);
      if(!aiming&&!cells[hover].open)rr(c,l,118+3*d,3*d*(holdFlag?1:Math.min(1,held/.45)),4,2,gold);
    }
  }
  return {draw,key,pointer,update,cancel};
}
