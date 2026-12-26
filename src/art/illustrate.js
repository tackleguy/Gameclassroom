function illustrate(canvas,id,wide=false,time=0,bounds){
 const float=Math.sin(time*2.8), tilt=Math.sin(time*1.6);
 const {width:w,height:h}=bounds||canvas.getBoundingClientRect();
 if(!w||!h)return;
 const density=Math.min(2.5,window.devicePixelRatio||1);
 let c=canvas.getContext('2d');
 if(wide)$('#flight').hidden=id!=='drift';
 if(canvas.width!==Math.round(w*density))canvas.width=Math.round(w*density);
 if(canvas.height!==Math.round(h*density))canvas.height=Math.round(h*density);
 const ratio=w/h,mobile=wide&&ratio<2.7;
 let seed=1525;
 const random=(min=0,max=1)=>min+(max-min)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
 const path=(points,color,sw=0)=>{c.beginPath();for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);if(sw){c.lineWidth=sw;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}};
 const line=(x,y,X,Y,color,sw=1)=>path([x,y,X,Y],color,sw);
 const ell=(x,y,r,b,col,angle=0)=>{c.beginPath();c.ellipse(x,y,r,b,angle,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const dot=(x,y,r,color)=>ell(x,y,r,r,color);
 const grad=(x,y,X,Y,...colors)=>{const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const sky=(...colors)=>rect(-1300,-450,3600,1250,grad(0,0,0,320,...colors));
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,g)};
 const place=(x,y,s,angle,draw)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore()};
 const sparkle=(x,y,r,color)=>{path([x-r,y,x-r*.18,y-r*.18,x,y-r*1.2,x+r*.18,y-r*.18,x+r,y,x+r*.18,y+r*.18,x,y+r*1.2,x-r*.18,y+r*.18],color)};
 const stars=(n,maxX=740,maxY=340)=>{for(let i=0;i<n;i++){let x=random(-180,maxX),y=random(-70,maxY);c.globalAlpha=random(.25,.95);if(i%29)dot(x,y,random(.35,1.55),'#effaff');else sparkle(x,y,random(3,7),'#dafaff')}c.globalAlpha=1};
 const W=canvas.width,H=canvas.height;
 if(wide){
  c.setTransform(W/1300,0,0,H/320,0,0);
  sky('#06081c','#170d40','#10132f');
  const s=mobile?ratio/3.7:Math.min(1.14,ratio/3.49);
  c.setTransform(H/320*s,0,0,H/320*s,W*(mobile?.797:.736)-H/320*s*300,H*(mobile?.46:.5)-H/320*s*160);
 }else{
  const s=Math.max(W/600,H/320);
  c.setTransform(s,0,0,s,W/2-s*300,H/2-s*160);
 }
 if(CUSTOM_COVERS[id]){
  CUSTOM_COVERS[id]({c,rect,path,line,ell,dot,grad,sky,glow,place,sparkle,stars,random,float,tilt,wide,mobile,ratio,time,rr,txt});
 }else if(id==='voxel'){
sky('#0565cd','#14b5f6','#a7ecff','#cee8ff');
if(wide){
 for(let k=0;k<70;k++){
  let x=random(-960,40),h=random(0,285),w=random(22,105);
  rect(x,h,w,w*.25,'#ceebfa36')
 }
}
glow(108,81,146,'#ffffbdea');rect(75,49,66,66,'#ffffba58');rect(81,55,54,54,'#fffbd7');
for(let i=0;i<23;i++){
 let x=random(-130,700)+tilt*(i%3)*5,y=random(88,325),a=random(25,94);
 rect(x,y,a*1.8,a*.29,'#ffffff85');rect(x+a*.24,y-a*.27,a*.87,a*.28,'#ffffffa8')
}
const cube=(x,y,w,h,top,left,right)=>{
 let q=w*.38;
 path([x-w,y,x,y+q,x,y+h+q,x-w,y+h],left);
 path([x+w,y,x,y+q,x,y+h+q,x+w,y+h],right);
 path([x-w,y,x,y-q,x+w,y,x,y+q],top)
};
for(let i of [-1,1])place(294+i*240,141-i*18,.54+i*.04,0,()=>{
 cube(0,36,51,56,'#5888c8','#5187ce','#4b74bf');cube(0,0,109,55,'#85e194','#447cc0','#375fa4');
 cube(0,-8,110,21,'#d6fb72','#72cd9b','#52b69b');cube(20,-46,19,41,'#88bad6','#7f859a','#4762a6');
 cube(20,-66,54,36,'#c6f886','#47ca90','#1dac9d');cube(20,-88,31,28,'#c6f886','#47ca90','#1dac9d')
});
place(wide?271:292,wide?180:167+float*4,wide?1.1:1,0,()=>{
 for(let depth=3;depth>=0;depth--){
  let n=[3,3,2,1][depth];
  for(let v=-n*2;v<=n*2;v++)for(let i=-n;i<=n;i++){
   let j=v-i;
   if(j< -n||j>n||absSum(i,j)>n*2-(n>1?1:0)||depth>0&&random()<.08)continue;
   let x=(i-j)*23,y=(i+j)*8.74+depth*24;
   cube(x,y,23.5,25,'#4f5285',depth?'#4751a3':'#97593e',depth?'#292960':'#603350');
   for(let m=0;m<6;m++){
    let dx=random(2,20),dy=random(7,22);
    rect(x+(m%2?1:-1)*dx,y+dy+8-dx*.38,random(2,6),random(2,6),m%3?'#17173748':'#ffeba631')
   }
   if(!depth){
    cube(x,y-8,23.5,12,grad(x,y-18,x,y+7,'#ccfa4a','#6bcb32'),'#47b952','#178557');
    for(let m=0;m<6;m++)rect(x+random(-13,11),y+random(-11,-6),4,2,'#336f2548')
   }
  }
 }
 function absSum(i,j){return Math.abs(i)+Math.abs(j)}
 let a=-92,b=8;
 path([a,b,a+47,b+18,a+47,220,a,220],grad(a,b,a,b+164,'#abfff9','#23cfff','#1465f780','#cbffff00'));
 for(let i=0;i<24;i++){
  let x=random(0,43);
  rect(a+x,b+x*.38+((time*50+i*17)%134),random(1,6),random(4,22),'#d1ffff99')
 }
 for(let [x,y,k,s] of [[80,-17,1,.92],[-80,-9,0,1.15]]){
  place(x,y,s,0,()=>{
   cube(0,-63,18,62,'#fabe65','#9f5530','#6d3a38');
   for(let i=0;i<4;i++)rect(-16+i*4,-51+i*1.6,2,42,'#5b333589');
   const green=['#dcff5c','#55cf4b','#12835c'],pink=['#ffd2d5','#ff728e','#b43368'],f=k?pink:green;
   cube(0,-95,51,39,...f);cube(-24,-75,31,27,...f);cube(24,-85,30,30,...f);cube(0,-119,34,32,...f);
   for(let m=0;m<46;m++){
    let dx=random(-31,27);
    rect(dx,random(-112,-57),random(3,8),random(2,7),m%2?'#fff69a65':'#17283343')
   }
  })
 }
 for(let i of [-1,1])for(let j=0;j<3;j++){
  let x=i*(56+j*12),y=12-j*2;
  rect(x,y-14,3,15,'#217235');rect(x-4,y-18,11,8,j%2?'#ffffc3':'#ff4473');rect(x,y-18,4,5,'#ffc314')
 }
 cube(0,-6,36,19,'#4c51a9','#44448a','#35286f');
 cube(0,-9,32,6,'#fff3a1','#ffb037','#dc6d35');
 place(0,-73+float*6,1,-.09,()=>{
  glow(0,0,97,'#94fffff0');
  path([0,-57,40,-5,0,57,-40,-5],'#153c97');
  path([0,-54,1,-6,-37,-6],'#e2ffff');path([0,-54,1,-6,37,-6],'#40ffff');
  path([0,-54,17,-6,37,-6],'#2ac4ff');path([0,-54,-17,-6,1,-6],'#8affff');
  path([-37,-6,0,54,0,-6],'#27f7ff');path([37,-6,0,54,0,-6],'#008aff');
  path([-37,-6,-17,-6,0,54],'#00b1f6');path([37,-6,17,-6,0,54],'#3454e4');
  sparkle(-16,-26,17,'#fff');sparkle(36,12,8,'#fff');
 })
});
if(!wide||ratio>2.44)place(wide?459:478,185+4*tilt,wide?.92:1,-.74+tilt*.06,()=>{
 for(let pass=0;pass<2;pass++){
  let e=pass?0:6;
  const block=(x,y,w,h,col)=>rect(x-e,y-e,w+e*2,h+e*2,e?'#19235c':col);
  block(-13,-46,26,219,'#954735');block(-12,-34,10,202,'#ffc36c');
  for(let y=-24;y<168;y+=32)block(-12,y,24,6,'#653644');
  for(let i=-7;i<=7;i++){
   let x=i*14-7,y=-86+Math.floor(i*i/9)*14,h=42-14*(Math.abs(i)>5);
   block(x,y,14,h,'#0f66c4');block(x,y,14,h-11,'#14eeeb');block(x,y,14,9,'#cdfff9');
  }
  block(-16,-90,32,55,'#d86e2b');block(-16,-90,32,35,'#ffc136');block(-16,-90,32,9,'#fff5b5');
 }
 sparkle(-52,-67,18,'#fff')
});
for(let i=0;i<32;i++){
 let x=random(55,507),y=random(60,305)+float*5;
 if(i%6)rect(x,y,4,4,'#ffffd894');else sparkle(x,y,random(4,11),'#fffde9')
}

 }else if(wide && id==='highway'){
  // The cloud bank, skyline and reflections share a horizon. Road stripes converge behind the coupe.
  const sun=409,horizon=186,vp=232;
  const dusk=grad(0,-40,0,185,'#141259','#4a218b','#c43a98','#ff6862','#ffac61');
  rect(-1500,-950,3000,1400,dusk);
  glow(sun,105,216,'#ff9f478c');stars(66,760,104);
  for(let i=0;i<37;i++){
   const x=random(-340,775),y=random(0,188),d=random(34,202);
   path([x-d,y,x+d,y-4,x+d*.12,y+random(1,6)],y>76?'#ffc47535':'#ffc2e51d')
  }
  glow(sun,106,134,'#ffb7507a');
  dot(sun,108,91,grad(0,15,0,199,'#fffadc','#ffe983','#ff9d52','#ff7572'));
  c.save();c.beginPath();c.arc(sun,108,91,0,2*Math.PI);c.clip();
  for(let i=0;i<7;i++)rect(sun-93,93+i*15,186,2+i*1.12,'#ff6662');
  c.restore();
  for(let ridge=0;ridge<3;ridge++){
   const p=[-1100,230];
   for(let x=-1100;x<1060;x+=22)p.push(x,138+ridge*17+Math.sin(x*.04)*12+17*Math.cos((x+260)*.018)+random(-11,11));
   p.push(1060,230);path(p,['#e6548588','#ad397d','#702d81'][ridge])
  }
  for(let layer=0;layer<2;layer++){
   for(let x=-470;x<860;){
    const width=random(8,26),h=random(24,104)*(1-.73*Math.exp(-Math.pow((x-sun)/91,2)));
    const y=horizon-h+15*layer,paint=layer?'#21174a':'#542276';
    rect(x,y,width,130,paint);
    if(h>68){rect(x+width*.16,y-9,width*.55,9,paint);rect(x+width*.4,y-23,1.8,20,paint)}
    rect(x,y,width,1.5,'#fe69b2');rect(x,y+1,3,h,'#eb52853d');
    for(let row=5;row<h;row+=6)for(let col=4;col<width-2;col+=5)if(random()>.62)rect(x+col,y+row,2.7,1.8,random()>.55?'#ff9761':'#ae6cff');
    x+=width+random(0,8)
   }
  }
  function palm(x,y,s,a){
   place(x,y,s,a,()=>{
    const bark='#1b133f';
    path([-4,0,1,-80,12,-138,15,-137,7,-79,5,0],bark);
    place(14,-139,1,0,()=>{
     for(const angle of [-3.4,-2.7,-2.1,-1.25,-.52,.12,.87,1.47,2.46]){
      place(0,0,random(.65,1.1),angle,()=>{
       const f=[0,0,18,-10,36,-11,52,-4,65,6,73,18];
       for(let j=7;j>=1;j--)f.push(j*9,j*j*.48-j*1.5,j*9-4,j*j*.47-j*1.4-5);
       path(f,bark)
      })
     }
    })
   })
  }
  for(const [x,s,d] of [[-80,1.6,-.12],[65,.82,-.29],[140,.55,-.25],[193,.29,-.3],[512,.73,.1],[602,1.25,.17],[704,1.65,.23]])palm(x,191,s,d);
  rect(-1450,horizon,3000,1200,grad(0,186,0,420,'#42215e','#191640','#091331','#10174f'));
  for(let i=0;i<46;i++){
   const d=random(-1350,1440),e=random(0.04,1);
   const a=vp+(d-vp)*e,h=horizon+e*146;
   path([a,h,a+(d-vp)*.46,h+66,a+5,h],i%4?'#7b48da66':'#f463baaa')
  }
  path([vp,186,1282,253,1280,282],'#ff687a');path([vp,186,-640,272,-780,321],'#ff965e');
  for(const k of [-1,1]){
   const far=vp+k*1370;
   path([vp,185,far,35,far,272],grad(0,135,0,248,'#111331','#301a5a','#2d266a'));
   for(let i=0;i<6;i++){
    const d=50+i*39;
    path([vp,185,far,d,far,d+5+i*3],i%2?'#e14796':'#823ac5')
   }
   path([vp,186,far,313,far,330],'#ffdfb6')
  }
  for(let i=0;i<46;i++){
   const d=random(180,1260),k=i%2?1:-1,y=random(-86,90),x=vp+k*d;
   path([x,186+y,x+k*d*.43,186+1.43*y,x+k*d*.43,190+1.43*y],['#fc377baf','#8556f6','#80d5ff9c','#fffada94'][i%4])
  }
  for(const x of [112,518,774]){
   path([vp+(x-vp)*.44,262,x,330,x+36,330,vp+(x-vp)*.44+12,262],'#ffbb9899')
  }
  // Low, three-quarter perspective. Paint the tires before the fenders.
  const carScale=ratio<2.1?1.12:ratio<2.7?.98:.99;
  place(305,211,carScale,-.061,()=>{
   const shell='#0a0c24',lacquer='#ff3344',chrome='#c0deff';
   const fill=(color,...p)=>path(p,color);
   const strip=(color,n,...p)=>path(p,color,n);
   ell(0,63,222,26,'#10092be6');
   ell(3,65,209,15,'#dc246583');
   fill('#fe2252bc',44,16,175,21,348,136,292,136);
   fill('#6bd4ff7a',-92,26,-31,29,64,182,10,182);
   function wheel(x,y,s){
    place(x,y,s,-.03,()=>{
     ell(2,0,25,44,shell);rect(-9,-43,20,86,shell);
     ell(-8,0,27,44,'#080924');ell(-10,-1,23,39,'#432364');ell(-11,0,21,36,'#0a102a');
     c.save();c.scale(.52,1);
     for(let j=0;j<8;j++)place(-22,0,1,j*Math.PI/4,()=>fill('#574982',-5,2,-2,-34,6,-31,2,-6));
     c.restore();ell(-11,0,6.8,12,'#191a42');ell(-12,0,3,7,'#f98181')
    })
   }
   wheel(148,48,.92);wheel(-171,24,.82);wheel(-92,46,1.08);
   fill(shell,-207,22,-196,-20,-139,-36,-62,-83,-9,-94,85,-91,150,-36,190,-28,198,35,182,62,-54,62,-57,44,-79,2,-109,2,-125,44,-157,49,-158,16,-171,-2,-190,23);
   fill(grad(0,-46,0,44,'#ff9c6e','#ff3943','#b71348','#5c164c'),-206,8,-193,-24,-137,-38,-57,-83,3,-91,83,-88,151,-39,190,-31,195,3,183,31,-53,51,-70,0,-113,-1,-129,42,-151,45,-163,0,-187,-4);
   fill('#ffb17c',-198,-21,-128,-44,-55,-85,3,-95,84,-92,141,-53,117,-58,76,-86,4,-88,-48,-79,-125,-37);
   fill('#4b234c',-153,-30,-56,-79,-2,-86,96,-80,136,-42,6,-34);
   fill(grad(0,-84,0,-33,'#100d31','#232060','#6d3f87','#ff6d66'),-132,-35,-53,-77,-7,-82,6,-40);
   fill(grad(0,-83,0,-39,'#10142b','#1d1a45','#542862'),1,-82,80,-82,134,-41,18,-40);
   fill('#42417c',10,-80,76,-80,119,-46,96,-47,52,-70,29,-71);
   fill('#171a3e',-113,-37,-65,-71,-47,-76,-62,-35);
   fill('#77c6ff95',-117,-42,-53,-77,-29,-80,-61,-69);
   for(let i=0;i<4;i++)strip('#e2557777',2,19+i*3,-46-i*7,112-i*7,-46-i*7);
   fill('#2d143c',-161,-31,-177,-42,-144,-46,-130,-37);
   fill('#ff4250',-179,-42,-150,-50,-138,-45,-148,-40);
   fill('#ff4555',-131,-33,14,-38,-36,-14,-72,-15,-117,-23);
   fill('#881341',-132,-24,-72,-15,-153,1,-179,-12);
   fill('#ffafb2',-192,-22,-143,-36,-15,-38,-93,-31,-147,-30);
   fill('#780f3e',-65,-8,-30,-23,150,-34,191,-24,198,10,-46,21);
   fill('#ff7153',-45,-25,-1,-40,155,-42,194,-26,109,-23);
   fill('#ff292b',-40,-15,-29,-26,127,-28,193,-24,195,-17);
   // Spoiler stanchions and aerofoil.
   fill(shell,3,-27,3,-48,17,-46,22,-26,135,-26,133,-48,149,-48,153,-26);
   fill('#301f50',-32,-61,153,-58,192,-48,188,-42,-30,-48);
   fill(shell,-36,-56,192,-49,192,-39,-36,-45);
   fill('#ff7965',-33,-62,152,-60,187,-54,-27,-56);
   fill('#ed263f',-40,-64,-18,-60,-15,-41,-37,-44);
   fill('#e22339',166,-62,193,-56,196,-36,174,-40);
   fill(shell,-40,-15,192,-19,187,10,-31,19);
   fill('#ff2346',-40,-12,194,-14,186,2,-26,11);
   fill('#580c38',-24,-8,182,-10,175,0,-18,7);
   for(const x of [-22,115]){
    const y=x<0?2:-1;
    for(let j=0;j<4;j++){
     const a=x+14*j;
     fill('#ff3a41',a,y-11,a+12,y-11,a+9,y+2,a-1,y+2);
     strip('#ffe5c1',3,a,y-8,a+10,y-8,a+7,y-1)
    }
    glow(x+25,y-3,52,'#ff103462')
   }
   fill('#fff1d4',48,-3,80,-7,73,-3,102,-6,80,-1,66,3);
   fill('#fe2840',-41,17,192,7,188,20,156,39,-21,44);
   fill('#a91840',-25,29,182,20,160,41,-12,47);
   fill(shell,-44,37,-4,29,161,24,193,20,188,52,170,65,-38,68);
   fill('#463061',-33,42,171,33,163,38,-11,48);
   fill('#302445',-55,56,-28,59,174,51,183,61,-44,69);
   fill('#111329',33,17,106,13,92,39,45,42);
   fill('#eeebdf',43,19,95,17,88,33,50,36);
   for(let j=0;j<6;j++)line(52+6*j,23,54+6*j,31,'#28244d',3.5);
   for(let j=0;j<6;j++)fill('#645883',24+j*17,48,29+j*17,46,34+j*17,65,30+j*17,68);
   fill('#aa1346',-55,43,-65,11,-82,-1,-103,1,-115,12,-127,40,-123,6,-107,-13,-77,-14,-56,-6);
   strip('#fe5660',3,-128,35,-121,4,-104,-12,-79,-13,-64,-7,-52,30);
   fill('#0c1534',-160,32,-140,22,-132,12,-136,35,-157,40);
   fill('#ff9e6e',-196,-16,-168,-22,-189,-10,-198,-4);
   fill('#ff3549',-57,50,-13,58,172,46,189,40,174,51,-16,67,-58,56);
   for(const x of [-13,152]){
    const y=x<0?48:40;
    ell(x,y,17,10,chrome);ell(x,y,15,8,'#0f1129');ell(x,y,11,6,'#267ff7');
    fill('#00b9fd88',x-14,y,x+12,y-4,x+73,y+60,x+29,y+44);
    fill('#68fbffdd',x-11,y,x+11,y-3,x+39,y+34,x+21,y+25,x+28,y+37);
    glow(x+10,y+8,37,'#46e4ffcc');ell(x,y,9,4,'#efffff');
    sparkle(x,y,8,'#e4ffff')
   }
   sparkle(-34,-56,10,'#fff4d2');sparkle(166,-59,8,'#fff0ca')
  })
 }else
if(id==='highway'){
 sky('#350a92','#f63b9a','#ffb55b','#4225ba','#0d0b38');
 stars(69,620,112);
 place(300,160,1,-.08,()=>{
  c.translate(-300,-160);
  glow(359,91,206,'#ff5b66e8');dot(360,94+tilt*3,90,grad(0,5,0,177,'#ffffa6','#ffbc40','#ff3675'));
  for(let i=0;i<6;i++)rect(262,81+i*12+tilt*3,190,1.2+i,'#fd5c8e');
  for(let j=0;j<2;j++){
   for(let i=-4;i<26;i++){
    let x=i*29+random(0,7),y=160-random(50,155)*Math.min(1,Math.abs(x-350)/205)*(j?1:.65),w=random(15,39);
    const col=j?'#1e1058':'#852795';
    rect(x,y,w,171-y,col);rect(x,y,w,3,random()>.5?'#ff38a8':'#ac7bd9');
    if(i%3===0){rect(x+6,y-9,w-15,10,col);rect(x+10,y-24,2,20,col)}
    for(let k=0;k<10;k++)if(random()>.2)rect(x+4,y+6+10*k,w*.48,3,i%3?'#6659e1':'#f64da3')
   }
  }
  for(const [u,y,s] of [[91,45,1.2],[208,107,.7],[554,60,1.4],[478,109,.7]]){
   place(u,y,s,-.025*tilt,()=>{
    path([0,0,14,50,15,150,6,150,9,51,-3,0],'#1b093d');
    for(let j=0;j<9;j++)place(0,0,random(.77,1.15),.715*j,()=>{
     path([0,0,10,-9,28,-13,46,-10,59,0,43,-4,39,-9,40,-5,23,-5,17,-9,19,-5],'#190935')
    })
   })
  }
  rect(-80,163,760,214,grad(0,163,0,335,'#e33b9e','#4c27ad','#120836'));
  for(let i=0;i<36;i++){
   const u=random(-670,1140),a=random(.05,.89)+.03*float;
   line(419+(u-419)*a,163+163*a,u,326,random()>.5?'#c97cf171':'#6653ff',random(1,5))
  }
  path([412,164,617,177,701,190,307,164],'#ffae69');path([419,164,682,226,682,250],'#ff9982');
  path([416,164,700,291,700,321],'#f9edff');
  path([-30,179,387,164,-30,200],'#ffcc85');
  path([-30,219,418,164,-30,253],'#fff1ea');
  glow(424,162,116,'#ffbe55e0');
 });
 ell(292,254,243,34,'#0e072bdb',-.09);
 place(300,193+float*2,1.04,.033,()=>{
  c.translate(-300,-192);
  const ink='#12051e',red='#ef0b37',cherry='#870e41',fire='#ff5229';
  // Contrasting planes of the bodywork and side glass.
  path([102,220,102,153,136,141,197,91,221,84,337,84,374,91,435,124,495,140,513,160,513,209,358,261,155,270],grad(0,80,0,260,'#ffc362','#ff352f','#f81836','#5f0e42'));
  path([144,143,201,96,223,92,329,92,360,96,342,134],grad(0,89,0,142,'#ff6d9d','#442168','#130a2f'));
  path([154,136,201,96,232,92,196,132],'#fe987e85');
  for(let i=0;i<4;i++)path([144+11*i,140-i*8,339+3*i,134-i*8,343+3*i,139-i*8,144+11*i,147-i*8],'#1f1034');
  path([366,98,429,125,459,138,381,151],ink);
  path([373,105,419,124,447,137,393,126],'#6a60c7');
  path([424,142,432,125,458,124,455,133],'#ff642a');
  path([120,152,142,139,332,135,375,152,508,154,373,173,114,165],'#ffb25c');
  path([352,188,507,157,388,193,397,219,478,185,475,218,359,257],cherry);
  path([405,186,443,178,410,212],ink);
  path([382,239,504,195,399,246,354,253],red);
  for(const [x,y,s] of [[476,193,.71],[362,219,1.05]]){
   place(x,y,s,.02,()=>{
    ell(-10,2,30,48,ink);ell(0,0,27,48,ink);ell(4,0,22,43,'#6a225b');ell(6,0,19,38,'#ff8448');ell(7,0,17,34,ink);
    ell(7,0,13,28,'#44286d');ell(8,0,10,24,'#191337');ell(8,0,6,15,'#db5785');ell(8,0,4,9,ink);
    path([-5,31,8,35,17,29,7,38],'#ffe9c3')
   })
  }
  for(const x of [145,278])path([x,136,x+10,137,x+23,175,x+7,175],ink);
  path([68,131,341,130,345,144,70,143],ink);
  path([63,123,323,121,351,129,342,135,71,134],'#ff6e39');
  path([61,126,341,129,339,136,67,135],red);
  line(67,125,339,129,'#ffbf61',3);
  path([89,179,125,153,316,154,350,171,329,211,319,262,287,277,114,270,96,244],grad(0,153,0,273,'#ff8143','#ff162c','#b7073b','#450e41'));
  path([113,155,323,156,347,168,93,171],'#ff8747');
  line(102,167,340,165,'#ffe397',2);
  path([89,177,336,172,318,214,271,216,253,223,158,222,142,218,96,212],ink);
  for(const s of [-1,1]){
   c.save();c.translate(207,196);c.scale(s*1.06,1);
   path([20,-12,109,-15,99,12,50,13,43,5,28,5],'#f90845');
   path([21,-12,107,-15,97,6,53,8,49,3,94,2,98,-8,28,-5],'#ffe4c9');
   for(let j=0;j<3;j++)line(53+j*13,-11,46+j*13,8,'#700735',5);
   glow(62,-7,50,'#ff2339b6');c.restore()
  }
  path([192,188,222,188,207,204],'#ffc054');
  path([96,229,320,230,301,260,275,272,144,268,103,256],ink);
  line(102,255,275,264,red,3);
  rect(179,217,53,22,'#ffae3c');rect(181,217,49,6,'#ffdf75');
  for(let i=0;i<5;i++)rect(186+i*9,222,4,12,ink);
  for(const x of [132,274]){
   ell(x,244,22,12,'#a66597');ell(x,244,18,10,ink);
   path([x-12,239,x+16,245,x-143,351+tilt*18,x-184,354],grad(x,240,x-80,325,'#fff','#51fbff','#2782ff','#1418ff00'));
   glow(x-18,253,63,'#30dfffbf');
   path([x-10,239,x+12,244,x-77-float*13,291],'#fff')
  }
  sparkle(321,166,14+float*2,'#fffcdc');
 });

 }else if(id==='photon'){
 sky('#100937','#5021a1','#ff5c88');
 stars(135);
 glow(215,166,251,'#ff2877bc');
 dot(200,155,111,grad(0,44,0,267,'#fffcca','#ffaf64','#ff4874','#d72678'));
 for(let i=0;i<10;i++)rect(78,155+i*12,246,2+i*.65,'#be2a81');
 for(let i=-230;i<870;i+=27){
  let t=random(170,269);
  rect(i,t,27,200,grad(i,t,i+27,t,'#57217a','#140d41'));
  for(let j=0;j<5;j++)rect(i+4,t+9+j*9,11,3,'#ff91fb');
  if(random()<.32)rect(i+12,t-50,2,54,'#48c7ff')
 }
 for(let k of [-1,1])place(k===1?0:600,0,1,0,()=>{
  c.scale(k,1);
  path([-430,15,158,240,180,358,-430,360],grad(0,109,0,320,'#2c256d','#090827'));
  line(-311,80,158,247,'#57f9ff',6);line(-311,98,158,264,'#8c4eff',13);
  for(let i=0;i<6;i++)line(152-i*53,251-i*19,152-i*53,375,'#0a0826',8)
 });
 const drone=(x,y,s,a)=>place(x,y,s,a,()=>{
  const shell=grad(0,-87,0,62,'#fffbe3','#ff795f','#ff235c','#9b0a56','#351560');
  glow(0,59,121,'#ff294b');
  path([-26,38,25,38,-14,146],'#ff426a');path([-16,45,15,45,-12,109],'#ffeaaf');
  path([-48,7,-28,70,22,73,52,1],'#0a0a2d');
  for(let i=0;i<3;i++)line(-30,44+i*10,26,44+i*10,'#9855aa',4);
  for(let side of [-1,1]){
   c.save();c.scale(side,1);
   path([48,-24,129,-101,101,-18,77,15],shell);
   path([55,-24,129,-101,117,-77],'#ffe8ba');
   path([51,-27,105,-41,135,-13,125,35,94,54,55,37],'#0b0a2e');
   path([55,-28,105,-39,134,-12,125,12,58,2],shell);
   path([57,-28,105,-39,131,-15,104,-31],'#fff4e6');
   path([80,-16,107,-18,114,-11,79,-9],'#551245');
   dot(99,29,25,'#622c75');dot(99,29,20,'#160831');dot(99,29,14,'#ff3e3e');dot(99,29,8,'#fff6ac');
   glow(99,29,34,'#ff7964af');c.restore()
  }
  path([-88,-43,-46,-86,35,-84,82,-49,76,24,40,53,-50,47,-83,19],'#180a36');
  path([-84,-43,-46,-82,34,-80,78,-48,73,20,38,50,-49,43,-80,17],shell);
  path([-83,-41,-46,-82,34,-80,70,-53,27,-68,-39,-72],'#fff4d7');
  path([19,-74,34,-80,71,-52,61,-33],'#ff9062');
  path([-42,-66,12,-63,1,-52,-31,-54],'#8a1845');
  path([-80,-33,-43,-50,42,-47,75,-26,59,5,29,26,-48,18,-70,-1],'#090624');
  path([-75,-32,-43,-47,42,-44,58,-35,-40,-37],'#60328c');
  path([-65,-25,-23,-16,11,-14,56,-20,40,-4,-45,-6],'#f93540');
  glow(-8,-10,59,'#ff141c');
  dot(-8,-10,27,'#6a122a');dot(-8,-10,21,'#ff3415');dot(-8,-10,16,'#ffbd31');dot(-8,-10,11,'#fffde5');
  sparkle(-8,-10,27,'#fff');line(-103,-12,92,-8,'#ffefc477',3);
  path([-50,23,-22,31,16,31,36,25,16,39,-32,37],'#ff9c97')
 });
 drone(434,75-float*4,.35,.24);
 drone(236,140+float*6,1.11,-.13+tilt*.045);
 for(let i=0;i<32;i++){
  let x=random(100,400),y=random(130,300);
  line(x,y,x-(230-x)*.12,y+(y-150)*.14,'#ffda88',random(1,3))
 }
 for(let i of [38,15,6])line(43,351,129,189,i===38?'#ff1c5244':i===15?'#ff1e4b':'#fffabc',i);
 glow(129,189,58,'#ff753c');sparkle(129,189,23,'#ffffe7');
 place(378,216,1,-.08,()=>{
  path([-12,-8,12,-27,64,-22,270,67,225,211,63,144,-18,21],'#0a0e2f');
  path([-9,-6,15,-23,58,-17,200,56,106,89],grad(0,-27,0,84,'#e9fcff','#638bee','#293467'));
  path([-9,-6,103,82,102,143,-13,19],'#334f9d');
  for(let i=0;i<4;i++){
   let x=i*16,y=i*10;
   path([-8+x,-3+y,16+x,-21+y,48+x,-18+y,60+x,-12+y,19+x,-14+y,-5+x,5+y,-4+x,28+y,-9+x,23+y],i===2?'#37fdff':'#151940')
  }
  path([45,25,77,5,107,11,237,67,145,113],grad(0,3,0,75,'#ffffff','#93d5ff','#6551b7'));
  path([46,25,146,104,139,153,45,75],'#182552');
  line(57,49,139,117,'#3df3ff',12);line(57,50,139,118,'#fff',4);
  path([111,118,157,68,225,65,298,132,141,208],'#0e1339');
  line(130,102,160,72,'#4ae8ff',6);line(160,72,226,69,'#4ae8ff',6)
 });
 glow(375,215,110,'#00eaff');
 for(let w of [40,16,6])line(375,215,243,142+float*6,w===40?'#10dfff55':w===16?'#27ffff':'#fff',w);
 sparkle(375,215,42,'#fff');sparkle(242,142+float*6,16,'#fff');

 }else if(id==='royale'){
sky('#3822a1','#ff8ad7','#ffec89');
glow(375,159,214,'#fffdd2');dot(372,166,94,'#fff6ad');
for(let i=0;i<40;i++)ell(random(0,620),random(100,195),random(20,70),random(2,8),'#fffccf77');
rect(-20,210,680,200,grad(0,210,0,320,'#68fff8','#0566c5'));
for(let i=0;i<100;i++)ell(random(0,620),random(210,320),random(3,35),2,'#fcfff469');
ell(285,320,316,67,'#fffda0');ell(285,320,295,59,'#8fe653');
for(let j of [-1,1])place(300+j*193,99+float*7*j,.8,.18*j,()=>{
 for(const x of [-64,-24,24,64])line(x,0,0,73,'#221657',3);
 for(let i of [0,1,2]){ell(0,0,64-18*i,45,['#c1174b','#ff6338','#ffe683'][i]);rect(-67,0,134,52,'#0000')}
 ell(0,5,64,17,'#8c2151');dot(0,72,24,'#251450');dot(0,69,20,'#ff5456');ell(0,69,18,10,'#211848');ell(-6,65,8,3,'#fff');
});
place(293,180+float*4,1,-.14+tilt*.035,()=>{
 const rim='#14114a',blue=grad(0,-121,0,57,'#d3ffff','#24e5ff','#0e89ed','#3431b5');
 for(const j of [-1,1]){line(j*23,88,j*57,147,rim,45);line(j*23,88,j*57,139,'#3173e8',25)}
 ell(-6,63,68,61,rim);ell(-6,62,59,53,blue);
 ell(0,-33,109,100,rim);ell(0,-34,101,91,blue);
 path([-44,-114,-12,-126,11,-120,-7,-66,-43,-54],'#fff');
 ell(21,-24,85,60,rim);ell(21,-24,78,53,grad(0,-79,0,27,'#603ecd','#11104b','#321560'));
 for(let i of [-1,1]){ell(27+i*32,-18,9,21,'#43fcff');ell(27+i*32,-23,7,14,'#fff')}
 ell(-19,-55,29,8,'#bfeaff99',-.3);
 dot(-88,-17,29,rim);dot(-88,-17,21,'#ff7346');dot(-90,-21,13,'#ffe95b');
 place(98,64,1,-.22,()=>{
  rect(-4,-22,110,49,rim);rect(4,-14,92,31,'#ff8526');rect(4,-14,92,9,'#ffef80');
  for(let i=0;i<3;i++)rect(46+i*11,-10,6,21,rim);
  rect(90,-29,24,61,rim);rect(96,-19,10,32,'#74eaff');
  sparkle(141,1,34,'#ff923e');sparkle(138,1,23,'#fffeb1');
 });
 dot(43,75,32,rim);dot(43,75,24,'#1c96fb');ell(42,65,16,9,'#59f1ff');
});
for(const j of [-1,1])for(let i=0;i<11;i++)ell(290+j*242,335,random(43,122),19,i%2?'#057385':'#18235b',random(0,3));

 }else if(id==='dunk'){
sky('#292267','#c34496','#ffb553');
glow(297,179,237,'#ffbd4eff');
dot(300,177,125,grad(0,52,0,300,'#fff5ae','#ffa232'));
for(let i=0;i<7;i++)rect(170,142+17*i,260,i+1,'#f88169');
for(let x=-340;x<980;x+=28){
 let y=random(170,295);rect(x,y,35,270,'#31215f');for(let j=y+9;j<320;j+=16)rect(x+6,j,8,5,'#ff927aaf')
}
for(let i=0;i<34;i++){
 const x=random(40,524),y=random(18,289);line(x,y,x-70,y+53,'#fff8bb64',random(1,4))
}
place(211,213+float*5,1,-.3,()=>{
 const dark='#101530',cyan=grad(0,-67,30,36,'#f3ffff','#34ffff','#0095ec');
 c.lineCap='round';
 path([-4,28,-75,59,-120,43],dark,39);path([-4,28,-75,59,-120,43],'#13aaf6',19);
 line(33,-19,157,-49,dark,39);line(33,-19,157,-49,'#1081c8',17);
 dot(145,-45,29,cyan);
 rr(c,-47,-17,107,107,21,cyan,dark,9);
 path([-15,47,5,65,40,37],'#fff',11);
 line(-21,-5,-90,-8,dark,33);dot(-99,-14,29,cyan);dot(-110,-26,8,'#fff');
 rr(c,-75,-110,161,113,36,cyan,dark,10);
 rr(c,-44,-90,136,78,32,grad(0,-90,0,-12,'#403372',dark),dark,6);
 for(const x of [0,56])rr(c,x-9,-70,18,38,9,'#31ffff');
 ell(-15,-100,32,5,'#fff');dot(-69,-53,23,dark);dot(-69,-53,16,'#0ca1dc');
});
place(368,89+float*7,1,.33+tilt*.22,()=>{
 dot(0,0,66,'#26112f');
 dot(0,0,60,grad(-40,-63,42,48,'#fffaba','#ff951b','#ff4110','#ae1227'));
 for(const d of [-1,1])path([39*d,-45,26*d,-21,25*d,6,33*d,33,41*d,42],'#551634',6);
 line(0,-60,0,59,'#551634',6);line(-60,0,60,0,'#551634',6);
 ell(-27,-38,17,7,'#ffffccbb',-.8)
});
place(428,190,1,-.14,()=>{
 rect(100,-167,18,258,'#0f143e');rect(103,-154,7,189,'#ff4d98');
 for(let i=0;i<9;i++)for(const d of [-1,1])line(-82+20*i,0,(-82+20*i)*.55+31*d,104,'#d9fdff',4);
 rr(c,-97,-11,213,24,10,grad(0,-10,0,12,'#ffdb80','#ff5016','#ae0b4a'),'#280e36',4);
 sparkle(-81,-10,22,'#fff')
});
sparkle(310,61+float*6,15,'#fff');sparkle(121,145,11,'#fff');

 }else if(id==='jets'){
  sky('#264abb','#44c7ff','#ffdc97','#fa7141');
  glow(417,97,148,'#ffeeb8ed');dot(417,97,60,'#fff7c9');
  for(let i=0;i<14;i++){
   let x=random(-70,600),y=random(5,170);
   path([x-93,y+24,x+63,y-17,x+32,y-6,x+77,y-13],'#fff7de91')
  }
  path([-40,154,242,216,328,216,640,61,640,350,-40,350],'#9b465d');
  path([41,338,230,211,270,211,515,338],grad(0,213,0,320,'#ffecad','#35d9f3','#108eb8'));
  for(let m of [-1,1]){
   for(let i=0;i<6;i++){
    let x=254+m*(75+i*50),y=200-i*16-random(0,51);
    path([x-m*25,y+131,x-m*7,y+4,x+m*59,y,x+m*94,y+165],'#732c4c');
    path([x-m*29,y+94,x-m*7,y+4,x+m*37,y,x+m*20,y+81],grad(x,y,x,y+99,'#ffae5d','#c63c35'));
    path([x-m*26,y+56,x+m*37,y+48,x+m*36,y+55,x-m*24,y+66],'#ff9c52')
   }
  }
  place(254,205,1,-.26,()=>{
   c.lineWidth=12;c.strokeStyle='#ffb817';c.beginPath();c.arc(0,0,102,0,7);c.stroke();
   c.strokeStyle='#fffec9';c.lineWidth=5;c.stroke()
  });
  place(305,162+5*float,1,-.34+.06*tilt,()=>{
   for(let m of [-1,1]){
    path([-378,31*m-13,-70,17*m-7,-70,17*m+6,-405,31*m+8],grad(-330,0,-70,0,'#79eaff00','#71f4ff','#fff'));
   }
   path([-96,-18,-147,-95,-119,-90,-41,-12,99,-7,17,-81,-9,-85,8,-15],grad(0,-86,0,0,'#ff863b','#db1637','#540f3c'));
   path([-101,-24,-136,-68,-103,-59,-66,-30],'#fff');
   path([-137,-7,-77,-25,58,-23,149,-8,203,12,119,24,-88,26,-121,13],grad(0,-23,0,26,'#fff','#bfe6ff','#4c6aa5','#182053'));
   path([21,-20,51,-48,85,-47,130,-14],grad(53,-57,75,-9,'#fff','#55ebfe','#104d94','#081133'));
   path([56,-45,75,-45,103,-33,76,-36,36,-26],'#e8ffff');
   path([-89,-6,84,-8,170,7,202,12,45,13,-90,20],'#ec2331');
   path([-115,0,-193,11,-198,4,-127,-9,-88,-12],'#e4f9ff');
   path([-72,4,-169,93,-163,107,-107,107,63,9],grad(-20,4,-99,95,'#5897d5','#d2eeff','#fff','#ea3639'));
   path([-77,17,-125,72,-60,56,19,10],'#ed2833');
   path([-70,10,-22,7,-42,29,-102,38],'#2d4073');
   path([-62,8,-16,7,-45,21,-94,29],'#c7f6ff');
   glow(-109,10,39,'#3bfeffef');sparkle(-113,9,18,'#fff');sparkle(57,-48,13,'#fff');
  });

 }else if(id==='brawl'){
 sky('#361961','#d45591','#ffab6d');
 glow(308,163,222,'#ffeb90');stars(72);
 for(let i=0;i<45;i++){
  let x=i*16-35,y=random(180,300);
  rect(x,y,33,190,'#241446');rect(x+9,y-31,3,32,'#241446');
  for(let j=0;j<6;j++)rect(x+4,y+6+j*16,15,4,'#ffb18c')
 }
 for(let i=0;i<50;i++){
  let x=random(-190,810),y=random(-150,450);
  line(x,y,x+(300-x)*.52,y+(160-y)*.52,'#fff5cd44',random(1,5))
 }
 for(let i=0;i<2;i++){
  let col=i?'#ff6983':'#3feaff',sh=i?'#bc215c':'#166dd6',ink='#11102f';
  place(i?461:139,155+float*5,1,i?-.29:.29,()=>{
   if(i)c.scale(-1,1);
   path([2,60,-186,10,-136,70,-204,85,-8,119],'#ffcc42');
   rr(c,-67,38,132,157,39,grad(0,64,0,170,col,sh),ink,10);
   for(let s of [-1,1]){
    path([65*s,2,108*s,-140,3*s,-81],ink);
    path([61*s,-27,93*s,-114,23*s,-74],col)
   }
   rr(c,-85,-88,177,141,47,grad(0,-88,0,50,'#fff',col,col,sh),ink,9);
   rr(c,-47,-57,141,85,33,grad(0,-60,0,28,'#363359',ink),ink,6);
   for(let u of [-12,57]){line(u-16,-30,u+12,-15,col,14);line(u-12,-29,u+12,-16,'#fff',5)}
   line(36,88,141,31,ink,59);
   rr(c,59,3,108,107,33,grad(60,3,128,98,'#fff',col,sh),ink,9);
   for(let j=0;j<3;j++)rr(c,120,7+j*28,47,31,13,grad(120,0,164,0,sh,col,'#fff'),ink,5)
  })
 }
 glow(300,153,85,'#ffe46c');sparkle(300,151,75+tilt*10,'#ffda44');sparkle(300,151,52,'#fff');

 }else if(id==='orchard'){
 sky('#2ccdc8','#abf3db','#fff3ad');
 glow(343,89,215,'#fffbbdf0');
 for(let i=-2;i<=8;i++){
  line(i*105,83,i*105,306,'#fffacc84',8);
  line(i*105,83,303,-87,'#fffacc84',8)
 }
 line(-200,83,820,83,'#fffacc84',8);
 for(let i=-5;i<26;i++){
  let x=i*30;
  ell(x,312,85,random(76,149),i%2?'#15986f':'#61c866',random(-1,1))
 }
 const sprout=(x,y,s,a,lo,mid,hi,joy)=>{
  place(x,y,s,a,()=>{
   dot(0,4,102,'#2f28514f');dot(0,0,103,'#fff5be');dot(0,0,99,lo);
   let skin=c.createRadialGradient(-28,-39,6,-14,-22,116);
   skin.addColorStop(0,hi);skin.addColorStop(.66,mid);skin.addColorStop(1,lo);
   dot(0,0,95,skin);
   ell(0,-81,22,8,'#8516574d');
   path([-6,-82,1,-120,11,-122,4,-82],'#60332a');
   ell(29,-106,36,17,'#077c54',-.45);ell(30,-111,34,12,'#85e651',-.45);
   ell(-53,-50,25,12,'#fffce6bd',-.73);dot(-74,-23,6,'#fff7d3');
   for(const sign of [-1,1]){
    ell(sign*55,30,19,10,'#ff6e8dcd');
    ell(sign*37,9,10,15,'#471b34');
    dot(sign*37-3,3,4,'white')
   }
   c.beginPath();c.arc(0,17,16,0,Math.PI);c.strokeStyle='#471b34';c.lineWidth=6;c.stroke();
   if(joy){c.fillStyle='#471b34';c.fill();ell(0,30,10,5,'#ff8494')}
  })
 };
 sprout(290,158+float*5,1.08,-.12+tilt*.08,'#c01a4e','#ff4b50','#ffcc8a',true);
 sprout(148,227-float*4,.70,.23,'#3d308e','#6784ff','#90f2ff',false);
 sprout(439,217-float*6,.77,-.24,'#007e64','#9be741','#ffff9a',true);
 for(let i=0;i<16;i++)ell(i*44,328+random(0,25),64,27,i%2?'#126949':'#45b461',random(-1,1));
 for(let i=0;i<18;i++){
  const x=random(30,564),y=random(50,294);
  if(y<114||Math.abs(x-290)>190)sparkle(x,y,random(6,14)+tilt*2,'#fff9a1')
 }

 }else if(id==='cafe'){
  sky('#0e757d','#35dbce','#ffffbd');
  glow(275,110,230,'#fffcaebf');
  for(let j=-20;j<32;j++){
   const x=j*56;
   rr(c,x,-70,56,105,20,j%2?'#ff5047':'#fff9dd');
   rr(c,x,29,56,17,8,j%2?'#d03445':'#ffc69f')
  }
  rect(-1300,218,3600,300,'#fff1cd');
  for(let y=0;y<4;y++)for(let i=-15;i<24;i++)if((i+y)%2)path([i*78,218+y*30,(i+1)*78,218+y*30,(i+1)*78+24,248+y*30,i*78+24,248+y*30],'#fd6860');
  ell(312,268,209,34,'#72062850');
  place(444,160,1,-.09,()=>{
   ell(40,-8,48,41,'#0b6365');ell(44,-9,31,26,'#8ceacc');
   rr(c,-76,-42,139,120,[7,7,53,53],grad(-76,0,63,0,'#0ccacc','#007f89','#04596d'));
   ell(-6,-41,71,23,'#fff7e0');ell(-6,-40,65,18,'#8f3e1a');ell(-6,-37,59,14,'#dd9450');
   ell(-19,-37,15,7,'#fff7e0');ell(8,-37,15,7,'#fff7e0');path([-32,-34,21,-34,-5,-26],'#fff7e0');
   rr(c,38,-6,9,34,5,'#60d7cb');
   for(let j=0;j<3;j++)for(let i=0;i<12;i++)dot(-38+j*32+6*Math.sin(i*.45+tilt*2+j),-66-i*4,5+i*.4,'#fff8df3f')
  });
  place(260,173+float*4,1,-.06,()=>{
   ell(0,81,181,45,'#36a0b4');ell(0,74,183,45,grad(0,34,0,121,'#ceeee7','#fffce4','#94e1ea'));
   ell(0,70,153,34,'#5fb5c4');ell(0,72,150,33,'#fffdd6');
   for(let j=3;j>=0;j--){
    let b=j*30-58,x=4*Math.sin(j*3.7);
    ell(x,b+25,130,41,'#963519');
    rr(c,x-130,b,260,24,8,grad(x-130,0,x+130,0,'#ffc763','#ff8c22','#b54a12'));
    ell(x,b+20,130,41,grad(x-130,0,x+130,0,'#ffdb62','#ffab27','#d96517'));
    ell(x,b,131,41,'#ffec8e');
    ell(x,b,121,37,grad(0,b-39,0,b+36,'#ffbb43','#d86b10','#ffa623'))
   }
   ell(-5,-54,102,33,grad(0,-84,0,-20,'#ff8c1f','#c02a0a','#821105'));
   for(let [x,y,h] of [[-83,-46,58],[-54,-34,29],[-29,-28,80],[10,-29,43],[53,-40,109],[79,-46,55]]){
    rr(c,x,y,21,h,11,grad(x,0,x+21,0,'#8d1d04','#e34c00','#931702'));
    rr(c,x+4,y+11,4,h*.35,2,'#ffd055')
   }
   place(-25,-73,1,.17,()=>{
    rr(c,-35,-8,70,31,8,'#ffbc05');rr(c,-35,-16,70,27,8,grad(0,-16,0,11,'#fffede','#ffed6a'))
   });
   for(let [x,y] of [[43,-88],[69,-78],[39,-68],[-105,77],[-78,86],[103,82]]){
    dot(x,y,16,grad(x,y-17,x,y+10,'#8a93ea','#31307b','#231248'));dot(x-6,y-8,3,'#d6daff')
   }
   for(let j=0;j<2;j++)ell(63+j*11,-103,23,9,'#22913a',j*.7-1.1);
   place(-89,-74,1,-.4,()=>{
    rr(c,-23,-21,46,48,[25,25,25,25],grad(-23,-20,15,15,'#ffbd75','#ff4042','#bb092d'));
    for(let j=0;j<6;j++)dot(j%3*12-12,Math.floor(j/3)*14-6,2,'#ffdfa1');
    for(let j=0;j<3;j++)ell(0,-20,21,5,'#42a737',j*.8-.8)
   })
  });
  for(let [x,y] of [[90,105],[362,57],[496,218],[168,265],[536,89]])sparkle(x,y,11+tilt*3,'#ffffef');

 }else if(id==='miner'){
 sky('#150e37','#084e80','#21bfd0','#3d1777');
 glow(330,155,225,'#48fff7');stars(60);
 for(let i=-1;i<=12;i++){
  let x=i*55,y=random(46,186);
  path([x-25,-10,x+36,-20,x+20,y*.66,x+6,y],grad(x,0,x,y,'#25144a','#422683','#27568d'));
  path([x-20,-10,x+38,-20,x+5,y*.7],grad(x,0,x,y,'#160f30','#441f64'));
 }
 for(let i=0;i<49;i++){
  let x=random(-20,620),y=random(-20,360);
  place(x,y,random(.2,.95),random(0,6),()=>{
   path([-11,-4,-3,-13,10,-6,14,2,-2,10,-13,6],'#4c276b');
   path([-11,-4,-3,-13,10,-6,3,1],'#a158b4')
  })
 }
 path([-50,195,114,272,203,261,287,306,344,281,450,251,650,159,650,362,-50,362],'#1f123c');
 const shard=(x,y,s,a)=>place(x,y,s,a,()=>{
  path([-25,0,-32,-92,0,-139,32,-88,23,0],grad(0,-140,0,0,'#eaffff','#58fffa','#1879f7','#6927a2'));
  path([-32,-92,0,-139,-11,-88,-7,0,-25,0],'#ecffff8f');
  path([0,-139,10,-97,32,-88,23,0,6,0],'#114cc54a');
  path([0,-139,-11,-88,-32,-92],'#f7ffff');line(-11,-88,10,-97,'#c0ffff',3);
  sparkle(-14,-95,8+float*3,'#fff')
 });
 shard(125,308,.9,-.6);shard(149,312,.65,.2);shard(483,299,1.4,.47);shard(554,312,.95,.65);
 place(268,129+float*4,1,-.6+tilt*.04,()=>{
  for(let x of [-59,59]){
   path([x-25,-48,x,-175+float*22,x+22,-48],grad(0,-160,0,-60,'#17b8ff00','#17dbff','#e8ffff'));
   rr(c,x-26,-81,52,94,12,'#132348','#20b2e1',6)
  }
  path([-56,65,0,211,56,65],grad(-52,70,52,70,'#325491','#fff','#9ae9ff','#415aaf','#182244'));
  for(let i=0;i<5;i++){
   let r=54-i*10,y=89+i*24;
   line(-r,y+12,r,y-12,'#152758',12-i*1.6);
   line(-r,y+17,r,y-7,'#bddcff',4-i*.6)
  }
  rr(c,-74,37,148,53,18,grad(-73,60,73,60,'#323270','#b3c8ef','#45588f','#191b43'),'#191633',6);
  rr(c,-102,-65,204,140,40,grad(0,-65,0,75,'#fff39d','#ffca1e','#ff791a','#ae3721'),'#27193a',7);
  rr(c,-88,-44,176,95,32,'#ae4d1e');
  rr(c,-86,-40,172,86,30,grad(0,-40,0,47,'#374067','#080f28','#12143c'),'#ffe44a',4);
  for(let x of [-37,37]){
   glow(x,2,39,'#08cfff');
   rr(c,x-10,-19,20,44,10,'#9dffff');dot(x,-10,7,'#fff')
  }
  rr(c,-54,-61,109,9,5,'#fff3a0');
  for(let x of [-103,103]){
   rr(c,x-14,-34,28,74,11,grad(0,-34,0,40,'#8198c9','#26325b','#121b3f'),'#17142c',5);
   for(let i=-18;i<=18;i+=12)line(x-7,i,x+7,i,'#10162d',5)
  }
  sparkle(-72,-53,13,'#fff')
 });
 glow(388,284,94,'#ffd449');
 for(let i=0;i<27;i++){
  let a=random(-2.9,-.12),l=random(30,125);
  line(388+Math.cos(a)*l*.55,284+Math.sin(a)*l*.55,388+Math.cos(a)*l,284+Math.sin(a)*l,'#ffdb68',random(1,4))
 }
 sparkle(388,284,29+4*float,'#fffee9');
 shard(450,370,.94,.2);shard(337,378,.72,-.6);shard(63,376,1.2,-.31);shard(589,388,1.45,.05);

 }else if(id==='shadow'){
 sky('#111044','#8a48a6','#ff8d79');stars(70);
 glow(353,135,217,'#ffa9bb');dot(353,135,120,grad(0,15,0,245,'#ffffdc','#ffad9a'));
 for(let i=0;i<12;i++)ell(random(-30,645),random(60,290),random(20,110),3,'#ffa1b35a');
 for(let x=-140;x<760;x+=128){
  let y=random(185,298),a='#291d50';
  rect(x-40,y,80,240,a);line(x,y-104,x,y,a,3);
  for(let j=0;j<3;j++){
   let s=75-j*12,Y=y-j*29;
   rect(x-s*.5,Y-16,s,38,a);path([x-s,Y-9,x-s*.6,Y-10,x,Y-36,x+s*.6,Y-10,x+s,Y-9,x+s+8,Y-18,x+s-3,Y,x-s+3,Y,x-s-8,Y-18],a);
   for(let k=-2;k<3;k++)rect(x+k*10,Y+4,5,9,'#f88a70')
  }
 }
 place(290,156+float*4,1,tilt*.042,()=>{
  const dark='#0b0b28',aqua='#a9fcff',hot='#ff254c';
  path([-3,-16,-93,-74,-187,-60,-264,-137,-180,-88,-93,-113,12,-54],grad(0,-100,0,-26,'#ff5461','#d80944'));
  path([-2,-17,-116,-5,-195,-33,-319,-2,-186,-64,-97,-42],hot);
  path([-178,188,-95,49,-13,-31,53,-3,87,188],grad(-40,0,50,88,'#443c80',dark));
  path([-128,68,-46,10,-108,126,-202,137],dark);
  path([-41,9,-9,-13,58,-26,34,14,-49,43,-113,72],hot);
  path([-77,39,9,21,56,-5,-11,39,-85,53],'#ff9274');
  ell(34,-57,75,72,aqua,.15);
  ell(32,-53,75,72,grad(-20,-119,59,-16,'#55559f','#1a1949',dark),.15);
  path([-39,-51,-14,-92,60,-116,2,-87,-14,-60],'#5558a0');
  path([-15,-46,32,-69,109,-70,107,-38,44,-18],dark);
  path([0,-52,48,-43,91,-63,107,-63,105,-45,69,-44,52,-31,17,-34],aqua);
  path([8,-52,46,-46,58,-41,51,-35,24,-41],'#ffffff');
  path([3,-43,65,-45,101,-36,57,8,12,-3],grad(0,-46,0,1,'#2d2958',dark));
  path([2,11,65,-3,22,23,-83,53],hot);
  path([-94,106,-4,46,109,48,134,87,-32,141],dark);
  path([-78,116,3,60,92,59,52,78,-8,76],'#4a427a');
  ell(133,69,41,31,dark,-.5);
  for(let i=0;i<4;i++)ell(101+i*12,59-i*5,10,19,'#373366',-.38);
  place(145,30,1,.38+tilt*.12,()=>{
   for(let i=0;i<4;i++){
    path([-14,-6,-8,-39,9,-69,15,-13,27,4,-3,15],grad(-12,-29,12,-29,'#6fc7e6','#fff'));
    path([9,-69,5,-7,19,-5],aqua);c.rotate(Math.PI/2)
   }
   dot(0,0,16,aqua);dot(0,0,9,dark);sparkle(8,-62,14,'white')
  })
 });
 for(let j=0;j<22;j++)ell(random(0,600),random(0,324),random(3,9),2,'#ff839c',float-j*.2)

 }else if(id==='turbo'){
sky('#0c154f','#6b32a0','#ff7b72');stars(115);
glow(397,103,183,'#ff924eaa');
ell(93,97,168,21,'#fa93c48f',-.35);
dot(94,96,71,grad(90,27,99,158,'#fffab1','#ff8978','#d63675'));
ell(94,113,156,7,'#ffeab589',-.35);
for(let i=-1;i<12;i++){
 const x=i*60,y=260-Math.abs(x-300)*.18;
 rect(x,y,60,250,'#100f3d');
 for(let j=0;j<32;j++)dot(x+random(0,60),y+random(0,64),random(1,3),j%2?'#9551b5':'#b1e4ff');
}
line(-80,271,300,327,'#41feff',7);line(300,327,690,220,'#ff9370',7);
for(let j=0;j<25;j++){
 const x=random(-120,610),y=random(60,390);
 line(x,y,x+random(60,180),y-49,'#fff5d141',random(1,4))
}
place(213,192+float*4,1,-.39+tilt*.03,()=>{
 path([-110,-14,-229,-34,-209,-12,-350,-20,-234,16,-266,33,-104,29],'#ff6130');
 path([-97,-9,-279,-1,-196,9,-241,21,-89,16],'#ffec43');
 path([-110,-6,-218,4,-104,14],'white');
 path([-134,31,-151,-58,-100,-53,-85,-28,-46,-70,28,-71,91,-22,139,-4,146,35,118,50,-113,50],'#090e31');
 path([-128,28,-144,-51,-108,-46,-89,-21,-44,-64,26,-65,84,-18,134,0,137,32,110,42,-110,42],grad(0,-68,0,42,'#eaffff','#1ceeff','#007efa','#1741b9'));
 path([-68,-21,-39,-56,19,-56,69,-17],grad(-30,-58,-23,-17,'#11143a','#7853cc'));
 path([-20,-55,-1,-55,32,-18,15,-19],'#aaf5ff');
 path([6,-55,11,-55,45,-18,39,-18],'#d4fbff');
 path([-126,-10,84,-16,128,-2,55,-7,-64,-3],'#9ffeff');
 path([-36,0,36,-4,12,9,27,9,-29,34,-5,14,-24,14],'#fff');
 path([93,-5,133,3,133,11,105,10],'#fff9b6');
 path([-128,-12,-103,-8,-99,5,-127,4],'#fe3755');
 for(const x of [-87,89])place(x,38,1,time*4,()=>{
  dot(0,0,42,'#090a2d');dot(0,0,34,'#1e224b');dot(0,0,25,'#4df6ff');dot(0,0,20,'#072469');
  for(let j=0;j<5;j++){line(0,0,20,0,'#25bafa',7);c.rotate(Math.PI*.4)}
  dot(0,0,8,'#fff');
 })
});
glow(354,138,86,'#ffeb68');
place(426,105-5*float,1,tilt*.28,()=>{
 dot(0,0,84,'#fff6ba');
 dot(0,0,80,grad(-30,-58,38,76,'#fff','#fff9bf','#ffb13a','#ea5b36'));
 for(let j=0;j<5;j++){
  c.rotate(Math.PI*.4);line(0,0,0,60,'#502551',4);
  path([-27,73,-22,53,0,43,22,53,27,73,0,78],'#251842')
 }
 path([0,29,-29,8,-18,-25,18,-25,29,8],'#191841');
 ell(-39,-36,23,9,'#ffffffb0',-.8)
});
sparkle(349,134,34,'#fff');sparkle(496,52,16,'#fff');

 }else if(id==='ink'){
  sky('#101548','#493aa3','#e274a4');
  stars(162);
  glow(314,146,236,'#ff85c366');
  for(let i=0;i<2;i++){
   let p=[-300,400];
   for(let x=-300;x<900;x+=45)p.push(x,random(175,290)+55*i);
   path([...p,920,400],i?'#14173e':'#36276e')
  }
  c.lineCap='round';
  for(const [sw,col] of [[34,'#241752'],[24,'#11c7ca'],[12,'#65ffe2'],[4,'#fff']]){
   c.beginPath();c.moveTo(-100,5);c.bezierCurveTo(155,68,316,424,689,164);c.strokeStyle=col;c.lineWidth=sw;c.stroke()
  }
  for(let i=0;i<18;i++){
   let x=random(64,208),y=random(44,138);
   line(x,y,x+random(20,84),y+20,i%2?'#fff5bc8c':'#ff87b5',random(1,5))
  }
  for(const [x,y,s] of [[440,121,1],[125,203,.6],[517,205,.45]]){
   place(x,y+6*float,s,.22+tilt*.1,()=>{
    glow(0,0,85,'#ffb536bf');
    let p=[];
    for(let j=0;j<10;j++){let r=j%2?25:48;p.push(Math.sin(j*Math.PI/5)*r,-Math.cos(j*Math.PI/5)*r)}
    path(p,grad(0,-48,0,45,'#ffffbf','#ffdf38','#ff8310'));path([...p,0,-48],'#ffffbc',4);
    sparkle(-11,-8,11,'white')
   })
  }
  place(285+float*8,140+float*3,1,.14+tilt*.18,()=>{
   dot(0,0,98,'#fff5df');
   dot(0,0,93,grad(-54,-85,25,98,'#ffcec3','#ff6997','#f33882','#992568'));
   c.beginPath();c.arc(0,0,92,0,Math.PI*2);c.clip();
   for(let y of [0,32]){
    c.beginPath();c.moveTo(-96,-23+y);c.bezierCurveTo(-46,53+y,-4,102+y,110,21+y);
    c.lineWidth=21;c.strokeStyle=y?'#ff9977':'#fff5a4';c.stroke()
   }
   ell(-38,-66,32,12,'#ffefefbb',-.55);dot(-74,-37,6,'#fff');
   for(let x of [-4,54]){
    ell(x,-10,10,18,'#26123e');dot(x+2,-17,4,'white');
    ell(x+(x<0?-13:13),17,12,6,'#d51b68')
   }
   c.beginPath();c.arc(25,6,12,.25,2.89);c.strokeStyle='#311335';c.lineWidth=6;c.stroke()
  });
  sparkle(217,66,17,'white');

 }else if(id==='slingshot'){
 sky('#393996','#d65c89','#ffba58');
 glow(325,148,198,'#ffb64d');dot(325,148,92,'#ffe998');
 for(let j=0;j<35;j++)ell(random(-100,680),random(40,290),random(15,90),random(1,4),'#ffe4a234');
 for(let j=-3;j<16;j++){let x=j*52;path([x-145,350,x,random(125,300),x+122,350],'#613779')}
 place(425,204,1,.16+.024*tilt,()=>{
  rect(-88,-91,176,265,'#2b224e');
  for(let j=-2;j<=2;j++)for(let k=0;k<6;k++){
   let x=j*38-17,y=k*43-88;
   if(j&&k<5||k===0){rect(x,y,35,40,grad(x,y,x+38,y,'#aabbdf','#634e8b'));rect(x,y,34,5,'#dfebff')}
  }
  rect(-106,-105,212,34,'#322348');rect(-102,-101,204,20,'#abc1dd');
  for(let i=-2;i<=2;i++){rect(i*43-16,-133,32,34,'#342a56');rect(i*43-12,-130,24,32,'#a3bfe3');rect(i*43-12,-130,24,6,'#f5decd')}
  line(0,-130,0,-202,'#482447',6);path([0,-200,72,-191,53,-174,72,-155,0,-163],'#fe305b');
  glow(0,25,116,'#ff2855');path([-61,6,-33,-29,34,-29,61,6,0,81],'#fffbb5');
  path([-53,6,-30,-24,31,-24,54,6,0,72],'#ff2d68');path([-53,6,-20,6,0,72],'#ff84b6');path([54,6,19,6,0,72],'#9b073a');
  path([-53,6,-30,-24,-20,6,0,-24,18,6],'#ffd9cf');sparkle(-33,-6,17,'#fff')
 });
 place(225+tilt*6,157+float*5,1,-.23,()=>{
  glow(0,0,163,'#ff7300');
  for(let j=0;j<31;j++){
   let y=random(-73,73);
   path([0,y-12,random(-390,-126),y+random(-65,24),0,y+14],['#ff442d','#ff982a','#fff573'][j%3])
  }
  dot(0,0,90,'#ffe675');dot(0,0,83,grad(-40,-69,40,78,'#a473af','#382650','#190f35','#ea4335'));
  ell(-23,-39,44,19,'#ffffff41',-.45);ell(-44,-41,19,8,'#fff1b9',-.65);
  path([8,-82,-16,-21,19,-20,-4,36,52,-32,18,-36,42,-72],'#ff7129');
  path([8,-82,-5,-29,28,-30,-4,36,42,-29,16,-33,38,-72],'#fffaaa')
 });
 for(let j=0;j<40;j++){
  let x=random(23,579),y=random(2,336);
  if(x<142||y>247||y<65)sparkle(x,y,random(1,8),'#ffe896')
 }

 }else if(id==='legion'){
 sky('#39245e','#fa745d','#ffc467');
 glow(356,128,245,'#ffb253cc');dot(356,131,109,'#fff2ac');
 for(let i=0;i<17;i++){
   let x=50*i-100,y=random(120,205);
   path([x-117,271,x,y,x+109,271],'#ab4b5c');
   path([x-31,y+40,x,y,x+36,y+47,x+2,y+22],'#ffc584')
 }
 for(let i=0;i<10;i++){
  let x=i*75-49,y=random(120,240);rect(x+22,y-46,3,50,'#2b1e48');
  path([x+25,y-45,x+65,y-37,x+50,y-31,x+59,y-17,x+25,y-24],'#bf2d37');
  rect(x,y,52,240,'#493056');for(let j=0;j<3;j++)rect(x+j*19,y-14,13,17,'#493056')
 }
 for(let i=0;i<42;i++){
   let x=i*17-49,y=random(210,323);
   line(x,y+32,x+47,y-86,'#271833',4);path([x+37,y-71,x+55,y-108,x+53,y-60],'#ffcd89');dot(x,y,23,'#281c43');rect(x-16,y,35,142,'#281c43')
 }
 place(292,161+3*float,1,.025*tilt,()=>{
   path([-45,23,-150,122,-193,203,119,196,85,118,53,45],grad(0,17,-103,104,'#30f7ec','#0472b6','#14357a'));
   path([-92,-51,-131,-86,-158,-69,-210,-25,-169,-98,-87,-127,-22,-118,47,-68,19,-42],grad(0,-135,0,-26,'#b6ffff','#1edce6','#0966b2','#182d69'));
   for(let i=0;i<5;i++)line(-105+i*21,-117,-63+i*10,-64,'#a9ffff63',4);
   let metal=grad(-98,-15,100,18,'#384577','#90aece','#ecf6fc','#8a82b2','#f3e6cf'),brass=grad(-84,0,98,0,'#ba5328','#ffb043','#ffec91','#d08028','#fff6ae');
   path([-96,-9,-89,-50,-53,-85,17,-98,57,-83,96,-48,105,-11,81,44,4,92,-89,60],metal);
   path([-79,-17,110,-42,88,36,33,89,-44,66],'#191937');
   path([5,-3,54,5,44,14,21,15],'#8bfeff');glow(35,8,36,'#35fffcc9');
   path([-91,-6,-29,-10,19,22,52,24,42,102,-33,85,-86,47],metal);
   path([58,-28,101,-38,92,45,63,92,52,95],brass);
   path([-101,-31,111,-52,113,-27,-97,-4],brass);
   path([0,-103,33,-106,68,-82,89,-44,55,-35,42,-69],brass);
   for(let i=0;i<4;i++)line(-18+i*14,33+i*2,-15+i*14,61+i*3,'#343456',6);
   dot(-65,-10,29,'#874124');dot(-65,-13,25,brass);dot(-65,-13,15,'#0d6197');dot(-68,-16,11,'#1de2ff');
   for(let i=0;i<3;i++)path([-64,2-i*13,-115-i*8,-3-i*17,-162-i*7,-41-i*26,-79,-22-i*9],brass);
   path([-125,90,-36,66,21,97,29,154,-156,197],metal);
   path([22,108,122,48,220,69,196,197,76,250],brass);
   path([37,115,123,64,204,79,178,180,85,239],grad(52,112,183,170,'#27efd9','#0a75bb','#142869'));
   path([85,127,133,88,174,101,149,104,136,170,110,181,114,122],brass);
   sparkle(107,-41,17,'#fffad8');sparkle(-87,-20,9,'#ffffff')
 });
 for(let i=0;i<38;i++){let x=random(-70,701),y=random(90,343)+float*6;if(Math.abs(x-303)>112)ell(x,y,random(2,8),2,'#ffce69',-.55)}

 }else if(id==='beasts'){
 sky('#272372','#8054e9','#ffa78c');
 glow(300,160,274,'#ffe9bddd');dot(302,160,150,'#fff4cc92');
 for(let i=0;i<24;i++){
  const x=i*30-34;
  path([x-160,365,x,random(110,284),x+160,365],i%2?'#3a378388':'#1e1e4e94');
  sparkle(x,random(26,240)+float*6,random(3,10),'#fff8ba')
 }
 place(305,180+float*4,1.68,.08*tilt,()=>{
  const ink='#241740',gold='#ffe569',fire=grad(0,-70,0,67,'#ffca52','#ff6531','#ba1751'),ivory='#fff6da';
  const sh=(p,f,l=4)=>{const q=new Path2D(p);c.lineJoin='round';if(l){c.strokeStyle=ink;c.lineWidth=l;c.stroke(q)}c.fillStyle=f;c.fill(q)};
  sh('M-9 78 Q-116 105 -123 -7 L-107 7 Q-113 -42 -142 -64 Q-83 -67 -54 -13 L-58 -42 Q-4 -10 -9 78',fire);
  sh('M-132 -60 Q-95 -19 -99 8 L-88 -5 L-72 18 L-65 -18 Q-81 -53 -132 -60',gold,0);
  ell(4,66,62,49,ink);ell(4,66,59,47,fire);ell(4,75,34,43,ivory);
  for(const j of [-1,1]){
   c.save();c.scale(j,1);
   sh('M27 -37 Q46 -69 76 -82 Q83 -32 58 -5Z','#af2551');
   path([42,-39,69,-67,57,-18],gold);
   sh('M34 -40 L40 -74 L53 -61 L93 -96 L73 -47 L53 -28Z',grad(0,-94,0,-34,ivory,gold,'#ff8843'));
   ell(56,69,19,22,ink);ell(56,68,16,19,fire);c.restore()
  }
  sh('M-66 -5Q-59 -54 -3 -49Q56 -54 65 -6L77 10L61 11Q58 45 0 46Q-48 47 -62 15L-77 11Z',fire);
  sh('M-49 -2Q-30 -18 0 2Q36 -20 48 2Q46 38 0 40Q-45 40 -49 -2',ivory,0);
  for(const j of [-1,1]){
   const x=j*29;
   ell(x,5,11,16,ink);ell(x+1,12,7,6,'#a13559');dot(x-3,-2,4,ivory);dot(x+4,6,2,ivory);ell(j*43,20,8,4,'#ff8f77')
  }
  sh('M-8 20Q0 25 8 20 Q1 40 -8 20','#ff5b58',2);
  path([-6,12,6,12,0,18],ink);
  sh('M-20 -34Q-39 -57 -13 -93Q-17 -65 5 -64L4 -82Q38 -51 19 -34',grad(0,-74,0,-26,gold,'#ff8625'),2);
  path([0,-49,14,-31,0,-12,-14,-31],gold);
  path([0,-49,0,-12,-14,-31],ivory);sparkle(3,-42,9,'white')
 });
 for(let i=0;i<40;i++){
  const x=i%2?random(-12,158):random(452,616);ell(x,random(30,346)-float*16,random(2,6),random(5,15),i%2?'#ffd263':'#ff8549',.66)
 }

 }else if(id==='airport'){
 sky('#2651a8','#40b9e9','#ffe3af');
 glow(425,104,150,'#fff8bc');dot(425,104,58,'#fffae1');
 for(let i=0;i<48;i++){
  let x=random(-100,740),y=random(124,198);
  ell(x,y,random(17,90),random(4,14),'#fff4de96')
 }
 rect(-520,201,1550,600,grad(0,201,0,320,'#6ae4e0','#1973b9','#103567'));
 for(let i=0;i<105;i++){
  let x=random(-180,750),y=random(205,334);line(x,y,x+random(4,37),y,'#fff4c869',2)
 }
 path([-20,312,316,234,780,246,805,510,-280,500],'#95c599');
 path([-20,325,316,238,399,240,190,330],'#2c405d');
 for(let j=0;j<13;j++){
  let x=354-j*j*1.65,y=240+j*j*.52;
  line(x,y,x-7-j,y+2+j*.1,'#fff',1+j*.34);dot(x-41-j*3,y,1+j*.11,'#ffe580');dot(x+41+j*3,y,1+j*.11,'#ffe580')
 }
 place(519,201,.91,0,()=>{
  path([-19,81,-13,4,13,4,22,81],grad(-18,0,16,0,'#244463','#a5dbdf','#ffeed7'));
  path([-26,10,-39,-28,39,-28,26,10],'#193959');
  for(let x=-30;x<30;x+=16)path([x,-23,x+12,-23,x+8,-5,x+2,-5],'#58bdd5');
  rect(-41,-31,82,6,'#fffde2');rect(-32,-36,64,5,'#e46540');
  line(0,-36,0,-66,'#23384e',3);dot(0,-66,4,'#ff4552')
 });
 place(295,159+float*5,1,-.24+.03*tilt,()=>{
  line(-161,1,-530,22,'#ffffff7a',6);
  path([-174,-9,-201,-93,-160,-93,-93,-12],grad(-192,-93,-135,-12,'#ffcb40','#ff7246','#e63658'));
  path([-190,-67,-146,-73,-137,-63,-185,-47],'#fff7bc');
  path([-24,-10,-130,-125,-101,-125,83,-14],grad(0,-130,0,-15,'#ffffff','#7ab0cc'));
  path([-169,-2,-231,-32,-224,-39,-98,-12],'#c6e3f3');
  c.beginPath();c.moveTo(-205,-9);c.quadraticCurveTo(-96,-26,121,-32);c.quadraticCurveTo(168,-33,195,-4);c.bezierCurveTo(246,19,189,38,121,39);c.quadraticCurveTo(-108,42,-205,-9);c.fillStyle=grad(0,-30,0,42,'#fff','#fff8ee','#bad7ea','#456590');c.fill();
  path([-189,-5,178,6,205,1,186,13,-124,12],grad(0,0,170,0,'#ff5257','#ff9e34'));
  path([148,-24,168,-22,189,-5,151,-9],'#122f52');path([140,-24,144,-10,130,-12,129,-23],'#123558');
  for(let x=-124;x<118;x+=14)ell(x,-7,3.5,5,'#244268');
  path([36,16,-120,132,-167,131,-37,11],grad(-102,48,-30,126,'#537aa6','#234576'));
  path([35,11,-124,125,-172,124,-40,3],grad(-91,38,-27,106,'#fffcf0','#acd4ec','#629dd0'));
  path([-172,124,-142,95,-86,97,-124,125],'#ff6242');
  place(31,53,1,.04,()=>{
   rr(c,-44,-20,80,42,16,grad(0,-20,0,22,'#fff8ac','#ff862a','#cc2646'));
   ell(32,0,16,21,'#fff7d8');ell(32,0,13,18,'#102d54');ell(32,0,5,6,'#6888aa')
  });
  sparkle(182,-10,10,'#fff')
 })

 }else if(id==='skater'){
  sky('#733ed6','#ff8190','#ffca60');
  glow(315,145,225,'#ffdc58');dot(315,153,130,'#fff99b');
  for(let j=0;j<28;j++){
   let x=j*26-30,y=random(170,237);
   rect(x,y,26,170,'#844983');
   for(let i=0;i<5;i++)rect(x+5,y+7+i*17,13,3,'#ff9990')
  }
  rect(-500,246,1650,230,grad(0,246,0,320,'#fe8d82','#542ba1'));
  for(let i=0;i<60;i++)rect(random(152,434),random(246,340),random(10,42),2,'#ffd977');
  const ink='#211644';
  for(let x of [42,522])place(x,110,x>200?1.32:1,.1,()=>{
   path([0,0,-6,272,20,272,5,0],ink);
   for(let j=-3;j<=3;j++)place(0,0,1,j*.74,()=>path([0,0,5,-44,44,-72,87,-77,54,-67,50,-50,44,-61,27,-42,22,-26,18,-33],ink))
  });
  place(301,166+float*6,1,-.4+tilt*.05,()=>{
   for(let i=0;i<16;i++){let y=random(-62,79);line(random(-400,-194),y,-130,y,'#fff5bf77',random(1,5))}
   rr(c,-208,-55,422,94,49,ink);
   rr(c,-203,-50,412,89,45,'#ffd35a');
   rr(c,-205,-41,420,97,47,ink);
   rr(c,-200,-36,410,87,46,grad(0,-36,0,51,'#6bfde7','#0bccd8','#0249c9'));
   for(let i=-3;i<=3;i++)path([i*42-29,48,i*42+7,-34,i*42+25,-34,i*42-3,48],'#13328894');
   dot(0,6,49,ink);dot(0,6,43,'#ff3775');dot(0,6,36,'#f82a41');
   path([28,-54,-41,9,-5,10,-25,67,42,-2,7,-1],'#ffef82');
   for(let x of [-138,138]){
    rr(c,x-13,-17,34,52,9,ink);
    rr(c,x-10,-12,26,40,8,'#6899d6');
    line(x+4,-19,x+17,63,ink,20);line(x+4,-19,x+17,63,'#dbf5ff',10);
    for(let j of [-1,1])place(x+13+j*6,20+j*41,1,.04,()=>{
     rr(c,-31,-19,58,45,19,ink);rr(c,-27,-15,49,37,16,grad(0,-15,0,22,'#fff77d','#ffa722','#ff3542'));
     ell(8,4,15,17,'#fff179');ell(8,4,9,10,ink);dot(9,3,4,'#bcdafb');line(-19,-10,0,-10,'#fffbe3',4)
    })
   }
   sparkle(176,-48,18,'white');sparkle(-162,30,12,'white');
  })

 }else if(id==='pirate'){
sky('#8842b0','#ff6a65','#ffd474');
glow(393,140,177,'#ffed7a');dot(393,140,87,'#fff6af');
for(let i=0;i<30;i++)ell(random(0,600),random(70,210),random(24,102),random(1,5),'#ffde9470');
path([-50,170,53,118,84,153,105,128,160,186,400,195,528,135,539,154,610,116,660,248,-45,228],'#833470');
rect(-200,185,1150,380,grad(0,185,0,334,'#28d5d0','#116fb8','#101941'));
for(let i=0;i<80;i++)ell(random(0,600),random(187,299),random(2,46),random(.6,3),'#fff7ae55');
place(294,201+float*4,1,-.11+tilt*.04,()=>{
 const tar='#271433',sun='#ffc252';
 line(-79,12,-79,-122,tar,6);line(8,16,8,-172,tar,8);
 for(let i of [-125,122])line(8,-149,i,9,tar,2);
 path([6,-169,-34,-178,-64,-163,-99,-179,-76,-155,-43,-145,-25,-155,6,-151],'#e91f50');
 path([-138,-31,-76,-14,32,0,147,-22,111,36,75,61,-76,62,-124,34],grad(0,-30,0,54,'#b94a32','#491835',tar));
 path([-138,-31,-76,-14,32,0,147,-22],sun,7);
 path([-130,-5,-70,17,40,23,125,5],sun,4);
 for(let i=-4;i<5;i++){dot(i*24,35-Math.abs(i)*2,9,'#d56b32');dot(i*24,35-Math.abs(i)*2,7,tar)}
 function sail(x,y,w,h,light){
  let color=light?grad(x,y,x+w,y,'#ffbd72','#fffcdc','#ffbd63'):grad(x,y,x+w,y,'#352051','#11142f','#56325b');
  c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.quadraticCurveTo(x+w*1.31,y+h*.56,x+w,y+h);c.quadraticCurveTo(x+w*.56,y+h*.8,x,y+h);c.quadraticCurveTo(x+w*.18,y+h*.49,x,y);
  c.fillStyle=color;c.fill();line(x-5,y,x+w+6,y,tar,5)
 }
 sail(-135,-104,77,66,true);sail(63,-86,54,73,true);sail(-58,-131,117,112,false);
 for(let i of [-1,1])line(-24*i,-55,37*i,-101,'#ffeda2',5);
 dot(7,-88,24,'#fff6cc');rect(-7,-86,28,29,'#fff6cc');
 for(let i of [-1,1])ell(7+10*i,-84,8,7,tar,-.44*i);
 path([4,-68,7,-76,10,-68],tar)
});
for(let j=0;j<2;j++)place(j?533:64,j?287:278,j?1:.76,j?.39:-.58,()=>{
 for(let n=0;n<95;n++){
  let x=32*Math.sin(n/20+tilt*.16),y=26-2*n;
  dot(x,y,39-n*.36,'#732868');
  if(n%9===0)dot(x+28-n*.3,y,10-n*.084,'#ff9b71')
 }
});
for(let i=0;i<16;i++){
 let x=i*48-36,y=279+13*Math.cos(i*1.23+tilt);
 ell(x,y,61,25,'#93fff7',-.41);ell(x+11,y+14,62,33,'#0c6498',-.41);ell(x+25,y+47,76,54,'#122353')
}
for(let i=0;i<70;i++)dot(random(45,559),random(215,292),random(1,4),'#bffffb');

 }else if(id==='flock'){
 sky('#56f3ef','#088fb8','#1b2460');
 for(let i=0;i<14;i++){
  const x=random(-150,850);
  path([x,-28,x+random(15,82),-28,x-78,295,x-210,295],grad(0,0,0,295,'#ffffff4a','#80faff00'))
 }
 glow(331,128,242,'#65fffad9');
 c.lineJoin='round';c.lineCap='round';
 for(let i=0;i<17;i++){
  let x=i*42-35,y=random(280,352);
  ell(x,y,56,50,'#18185088');
  for(let j=0;j<3;j++){
   let k=x+j*13,h=random(42,109);
   path([k-11,y+18,k-19,y-h*.48,k+12,y-h,k-3,y-h*.46,k+12,y+19],'#19265998')
  }
 }
 for(let i=0;i<70;i++){
  const x=random(-70,700),y=(random(0,336)+336-time*16%336)%336,r=random(1,7);
  dot(x,y,r,'#eeffff36');dot(x-r*.3,y-r*.44,r*.29,'#e1ffffcf')
 }
 for(let i=0;i<5;i++){
  let x=[43,108,501,565,525][i],y=[118,78,128,153,211][i]+tilt*6;
  place(x,y,.53+.1*(i%3),-.25,()=>{
   path([-12,0,-35,-14,-32,14],'#63ffcd');
   ell(0,0,26,13,grad(0,-13,0,13,'#edffb1','#33ecb6','#0b86c2'));dot(13,-2,6,'#fff');dot(15,-2,4,'#071838')
  })
 }
 for(let i=0;i<14;i++){
  let x=i<7?i*26:600-(i-7)*26;
  place(x,354,1.25-(i%7)*.12,random(-.25,.25),()=>{
   let col=i%2?'#fe476c':'#942585';
   path([0,0,0,-51,-12,-85,-9,-123],col,16);
   path([-4,-58,18,-70,22,-99],col,11);path([-9,-84,-29,-91,-31,-107],col,11);
   dot(-9,-123,8,'#ffc778');dot(22,-99,5,'#ffad64')
  })
 }
 place(316,162+6*float,1,-.17+tilt*.04,()=>{
  const paint=(p,col,s)=>{c.fillStyle=col;c.fill(p);if(s){c.strokeStyle=s;c.lineWidth=4;c.stroke(p)}};
  const finColor=grad(0,-106,0,79,'#fff7a1','#ff7e26','#ed2045','#ffb531');
  const dark='#762050';
  place(-93,0,1,float*.16,()=>{
   paint(new Path2D('M0 4Q-76 -105 -113 -77Q-77 -20 -97 52Q-107 114 0 4Z'),finColor,dark);
   for(let i=-2;i<3;i++)line(-22,4,-79,i*25,'#ffcc577f',4)
  });
  paint(new Path2D('M-96 -24Q-136 -88 -102 -70Q-97 -107 -64 -85Q-61 -127 -29 -98Q-19 -141 41 -69L61 -28Z'),finColor,dark);
  paint(new Path2D('M-22 57Q-62 136 -83 108Q-90 92 -66 48Z'),finColor,dark);
  let body=new Path2D('M-122 0C-48 -114 84 -103 129 -18C156 43 36 98 -43 61Q-89 36 -122 0Z');
  paint(body,grad(0,-73,0,81,'#fff29c','#ffb319','#ff6b16','#ff472d','#9b1943'),dark);
  c.save();c.clip(body);
  ell(48,75,110,44,'#fedc7d',-.16);
  for(let i=0;i<3;i++){
   let x=50-i*70;
   path([x,-92,x-23,-35,x-30,5,x-4,93],'#712145',i===0?41:30);
   path([x,-92,x-23,-35,x-30,5,x-4,93],grad(0,-69,0,63,'#fff','#fffde1','#ffb98b'),i===0?31:20)
  }
  ell(-14,-50,63,12,'#fff9bb66',-.3);
  c.restore();
  paint(new Path2D('M-8 12C-89 -6 -87 65 -45 52Q-16 43 -8 12Z'),finColor,dark);
  line(-20,21,-55,34,'#ffb23c',5);
  dot(75,-14,33,dark);dot(75,-16,31,'#fff8da');dot(79,-14,24,'#194160');dot(80,-16,20,'#090f31');
  dot(86,-24,9,'white');dot(72,-7,4,'#90faff');ell(60,22,13,6,'#ff5849');
  paint(new Path2D('M81 21Q98 32 122 12Q111 62 81 21Z'),dark);
  ell(105,32,10,5,'#ff7c83',-.26);
  sparkle(-18,-62,11,'#fff');sparkle(-126,-23,6,'#fff')
 })

 }else if(id==='wordcode'){
 sky('#09b3b7','#096391','#0c2156');
 for(let i=0;i<13;i++)path([i*80,-10,i*80+38,-10,i*80-126,301,i*80-239,301],'#82ffff18');
 for(let i=0;i<45;i++){
  const x=random(0,600),y=(random(0,335)+335-time*8%335)%335,r=random(2,11);
  dot(x,y,r,'#85fcff57');dot(x,y+1,r*.85,'#05628875');dot(x-r*.4,y-r*.5,r*.23,'#fff')
 }
 glow(302,142,229,'#66ffef');
 ell(305,365,393,117,grad(300,253,300,353,'#22abba','#09234f'));
 for(let side of [-1,1])for(let i=0;i<13;i++)place(305+side*random(205,318),333,random(.5,1.5),random(-.65,.65),()=>{
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-43,-67,10,-131);c.quadraticCurveTo(-2,-66,25,0);c.fillStyle=i%3?'#083667':'#18d7b7';c.fill()
 });
 ell(300,266,174,24,'#05153566');
 place(300,161+float*4,1,-.09+.015*tilt,()=>{
  const metal=grad(-90,-110,100,90,'#fffee9','#ffd453','#ec7514','#fff299','#feae18');
  rr(c,-125,-99,250,200,35,'#61233a','#12204f',11);
  for(let i=0;i<3;i++)rr(c,-119,i*36-7,238,33,5,grad(0,36*i-7,0,36*i+24,'#ec7840','#ab3730','#89253a'));
  rr(c,-124,-99,248,93,[37,37,5,5],grad(0,-98,0,-8,'#ffbb57','#fc7234','#9e2730','#5f1938'),metal,8);
  for(let x of [-104,81])rr(c,x,-97,23,194,8,grad(x,-80,x,84,'#fff9aa','#ffac19','#ffa813','#fff57f','#e2740f'));
  for(let y of [-12,81]){
   rr(c,-127,y,254,19,5,metal,'#7c4221',2);
   for(let x of [-93,-61,61,93]){dot(x,y+9,5,'#90371d');dot(x-1,y+8,4,'#ffdf65')}
  }
  dot(0,1,57,'#5a1a39');dot(0,-3,54,metal);dot(0,-3,43,'#9b4320');
  dot(0,-5,40,grad(0,-45,0,40,'#baffff','#12ebcf','#0079ae'));
  dot(0,-14,15,'#091e49');path([-6,-9,6,-9,12,19,-12,19],'#091e49');
  sparkle(82,-95,19+float*4,'#fff');sparkle(-29,-30,11,'#fff')
 });
 for(let i=0;i<12;i++)place((i%2?1:-1)*random(130,221)+300,random(248,296),random(.6,1.2),random(-.55,.55),()=>{
  ell(0,4,21,10,'#d85c23');ell(0,0,21,10,'#ffffa0');ell(0,0,15,6,'#ffa623')
 });
 sparkle(139,260,14,'#ffffcb');sparkle(462,230,17,'#fff')

 }else if(id==='cruise'){
  sky('#324c6a','#263656','#131f42');
  place(300,158,1,-.31,()=>{
    for(let y=-360;y<460;y+=125)rect(-700,y,1400,2,'#ffffff16');
    for(let x=-575;x<=600;x+=137)rect(x,-350,2,860,'#ffffff12');
    rect(-800,-172,1600,34,'#dcffdf');
    for(let x=-780;x<800;x+=95)rect(x,-172,48,34,'#f85551');
    rect(-800,-460,1600,288,'#35b698');
    for(let s of [-1,1])for(let j=0;j<6;j++)rect(-190+j*66,111*s,42,6,'#97ffe6');
    glow(160,0,145,'#69e9d966');
    for(let x of [182,221])path([x,-39,x+27,0,x,39],'#8bffdf',11);
    place(-8+tilt*13,0,1,.1+tilt*.06,()=>{
      rr(c,-147,-63,307,162,48,'#050e29aa');
      for(let i of [-1,1])for(let j of [-1,1]){
        rr(c,90*i-28,j*69-14,56,28,7,'#070f23');
        rr(c,90*i-22,j*69-10,46,20,6,'#1b2946')
      }
      rr(c,-151,-74,302,148,43,grad(0,-74,0,74,'#fffaad','#ffb121','#ff8723','#e34a0d'),'#441d30',4);
      rr(c,-142,-66,283,124,35,grad(0,-74,0,62,'#fff490','#ffdb26','#ffaf0f'));
      for(let s of [-1,1]){
        rect(-149,17*s-8,296,16,'#27274b');
        rr(c,39,s*77-10,23,20,7,'#ffc526','#8d4a25',3);
        rr(c,-149,s*38-17,13,34,6,'#ff3346','#d63214',3);
        rr(c,131,s*40-16,15,32,7,'#ffffdd','#f39823',3);
        glow(143,s*41,47,'#fcffd29f')
      }
      rr(c,-101,-63,183,126,30,grad(10,-64,-7,67,'#b6ffff','#4274ab','#14244c','#071632'),'#402d2b',4);
      path([51,-56,68,-48,77,-30,77,17,49,-30],'#ffffff55');
      rr(c,-73,-52,103,104,14,grad(0,-52,0,52,'#fffcc2','#ffde22','#ffb410'),'#ae5715',3);
      for(let s of [-1,1])rect(-72,s*17-8,101,16,'#27274b');
      sparkle(69,-49,14+float*4,'#fff');
    })
  });
  for(let [x,y] of [[125,85],[482,282],[555,250]]){
    place(x,y,1,0,()=>{
      ell(4,2,38,13,'#0c1530a0');
      rr(c,-29,-13,58,21,5,'#ff5222','#ee3117',3);
      path([-23,-7,-5,-66,5,-66,23,-7],grad(-23,0,23,0,'#ff6e1d','#ffae37','#e02e1b'));
      for(let i of [0,1])path([-10-i*6,-50+i*20,10+i*6,-50+i*20,13+i*6,-40+i*20,-13-i*6,-40+i*20],'#fff6e9')
      ell(0,-65,5,2,'#ffac5c')
    })
  }

 }else if(id==='alpine'){
 sky('#066bc1','#44d4ff','#ffecd3');
 glow(403,110,196,'#ffedacff');dot(403,110,68,'#fff5c9');
 for(let i=-3;i<=5;i++){
  let x=i*137+33,y=94+random(0,90);
  path([x-198,300,x,y,x+149,300],'#1972ba');
  path([x-198,300,x,y,x-22,y+75,x-41,y+62,x-65,y+107,x-62,y+81],'#ffffff');
  path([x,y,x+54,y+(300-y)*.36,x+18,y+32,x+17,y+48],'#b8ffff');
 }
 path([-200,170,150,268,390,291,810,136,820,380,-200,380],'#c0edff');
 path([-200,220,260,318,800,213,820,380,-200,380],'#fff');
 for(let i=0;i<125;i++)dot(random(44,521),random(191,335),random(.5,4),'#ffffffc9');
 const deep='#0b1943',red='#ff4827',cyan='#00f8ec';
 place(300,149+float*6,1,tilt*.05,()=>{
  c.lineJoin='round';c.lineCap='round';
  path([11,-51,-80,-91,-118,-89,-159,-113,-123,-66,-84,-71,-2,-25],cyan);
  path([11,-51,-80,-73,-118,-68,-153,-101,-123,-61,-84,-63,-2,-25],'#146ad9');
  const limb=(p,w,col)=>{path(p,deep,w+11);path(p,col,w)};
  limb([-9,-16,-77,-11,-128,-40],28,red);
  path([-7,-22,-77,-18,-118,-39],'#ffbd3e',8);
  dot(-131,-42,20,deep);
  limb([8,27,-60,34,-49,94],39,'#273467');
  limb([19,23,71,1,95,36],38,'#293f7b');
  path([27,12,70,-6,91,24],'#557dd0',9);
  limb([11,-32,4,5,-4,26],69,grad(-30,-60,6,39,'#ffec5e','#ff7726','#ed1632'));
  path([-24,-5,32,9],deep,9);path([13,-24,7,26],deep,5);
  limb([35,-27,76,-24,93,33],29,'#ff6227');path([41,-35,82,-31,96,13],'#ffcc46',7);
  dot(98,33,20,deep);
  place(38,-66,1,.24,()=>{
   dot(0,0,49,deep);dot(-2,-3,42,grad(-45,-36,25,9,'#fff381','#ff741e',red));
   path([-35,-14,-21,-32,-10,-34],'#fff3ab',6);
   line(-41,10,-2,8,deep,14);
   ell(18,3,46,29,deep);ell(18,3,40,22,grad(0,-17,0,25,'#e0ffff',cyan,'#0064cd','#17216a'));
   path([-16,3,-6,-10,10,-13],'#fff',5);line(25,-13,14,19,'#ffffffa9',6)
  });
  place(10,68,1,-.37,()=>{
   const board=[-164,-20,-134,-4,-84,0,115,0,143,-5,165,-19];
   path(board,deep,43);path(board,grad(-120,0,117,0,'#ffc018','#fff851','#a9ff12'),32);
   for(let i=0;i<3;i++)line(-65+31*i,14,-39+31*i,-14,deep,12);
   line(-127,-15,-84,-12,'#fff',5);
  })
 });
 stars(74);

 }else if(id==='stars'){
 sky('#060e37','#4734a0','#ff8aab');
 stars(155);glow(447,95,199,'#55e5ffb2');
 place(433,120,1,-.38,()=>{
  ell(0,0,161,25,'#73ccff4a');
  dot(0,0,99,grad(0,-100,0,100,'#ccfffd','#42b8ff','#413ab0','#171451'));
  c.save();c.clip();
  for(let i=0;i<18;i++)rect(-100,i*11-100,200,random(1,9),'#ffffff25');
  dot(-35,24,110,'#3010786a');c.restore();
  for(let i of [142,151,163]){
   c.beginPath();c.ellipse(0,0,i,25,0,0,Math.PI);c.lineWidth=i===151?8:2;c.strokeStyle='#9bf5ffca';c.stroke()
  }
 });
 path([-60,185,60,243,137,192,221,274,348,299,419,255,529,194,660,236,660,370,-60,370],'#7e4aa9');
 path([-50,158,80,214,124,271,300,315,469,253,571,164,661,111,661,360,-50,360],grad(0,150,0,320,'#594399','#190f4a','#090b2e'));
 path([-40,160,80,214,124,271,64,233],'#aa83ff');
 path([469,253,571,164,661,111,574,192,538,204],'#86e1ff');
 for(let i=0;i<30;i++)dot(random(115,393),random(259,354),random(.5,4),'#ffcd7b');
 place(286,137+float*5,1,-.19+.026*tilt,()=>{
  glow(0,96,119,'#ff9c41e2');
  path([-30,46,0,206+12*float,31,46],'#ff6532');path([-24,52,0,170,24,52],'#ffbd30');path([-16,59,0,139,16,59],'#fff7ac');
  for(let d of [-1,1]){
   line(40*d,25,91*d,86,'#1d1741',18);
   line(40*d,25,91*d,86,'#bfcffb',10);
   line(52*d,7,91*d,86,'#fff8ee',5);
   rr(c,90*d-22,79,46,14,5,grad(0,79,0,94,'#fff458','#fe6724'),'#191638',4);
   rr(c,74*d-19,-24,38,65,12,grad(0,-24,0,41,'#fff65f','#ff9e00','#e54216'),'#17173b',5);
   rect(75*d-15,-3,30,11,'#463a58')
  }
  path([-25,31,-37,63,37,63,25,31],'#253253');rect(-34,57,68,7,'#ffc756');
  line(36,-47,58,-102,'#d0eeff',6);dot(58,-102,11,'#fff');dot(58,-102,8,'#ff453e');glow(58,-102,26,'#ff745eae');
  rr(c,-68,-78,136,124,43,grad(-50,-64,16,53,'#fff','#d7e9ff','#708aca'),'#120e37',6);
  rr(c,-58,-65,116,72,34,grad(0,-63,0,5,'#0f174b','#344996'),'#0e123a',4);
  rr(c,-48,-56,95,50,25,grad(0,-56,0,-6,'#88ffff','#05c4ff','#0950c0'));
  path([-21,-54,-5,-54,-36,-11,-45,-21],'#ffffff91');path([4,-54,13,-54,-18,-8,-28,-8],'#ffffff78');
  rr(c,-42,17,84,34,6,grad(0,18,0,53,'#ffed71','#ff8720'),'#352351',4);
  rect(-8,19,16,30,'#fff2bc');sparkle(43,-62,10,'white')
 });

 }else if(id==='escape'){
 sky('#100f29','#332452','#0b122b');
 const gold=grad(0,-57,0,58,'#fffcd4','#ffdf72','#d87821','#783015');
 for(let j=0;j<8;j++)for(let i=-6;i<10;i++)
 rr(c,i*86+(j%2)*43,j*51,84,49,5,grad(0,j*51,0,j*51+49,'#7561934a','#050b2b66'));
 for(let r=173;r>126;r-=7){
  c.beginPath();c.arc(300,177,r,Math.PI,Math.PI*2);c.strokeStyle=r%3===0?'#f4a45a':'#705478';c.lineWidth=6;c.stroke()
 }
 for(let x of [139,461]){
  rect(x-21,166,42,180,grad(x-21,0,x+21,0,'#302046','#91658b','#211933'));
  rect(x-29,161,58,17,gold);rect(x-24,184,48,5,'#ffbb73')
 }
 c.save();c.beginPath();c.arc(300,177,130,Math.PI,Math.PI*2);c.lineTo(430,380);c.lineTo(170,380);c.clip();
 sky('#142f76','#1bbac4','#fdedbc');stars(230);
 glow(341,117,98,'#b1fff6');dot(341,117,51,'#fcfbdc');
 for(let i=0;i<40;i++){
 let x=random(160,460),y=random(203,290);
 path([x-40,330,x,y,x+55,330],'#136181');
 }
 for(let i=0;i<90;i++){
 let x=random(150,450),y=random(237,320);
 path([x-18,330,x,y,x+18,330],'#0c2346')
 }
 c.restore();glow(300,162,236,'#42f5f460');
 for(let i=0;i<60;i++)sparkle(random(94,520),random(8,320),random(1,5),'#f6ffcb');
 place(291,160+float*5,1,-.61+.054*tilt,()=>{
 const keyBody=(col)=>{
  rect(-61,-12,225,26,col);
  for(let x of [95,136])rect(x,7,24,40,col);
  rr(c,66,-20,16,40,6,col);rr(c,-37,-26,16,52,4,col);
  for(let a of [-.9,.9,Math.PI]){
   c.beginPath();c.arc(-94+Math.cos(a)*34,Math.sin(a)*34,36,0,Math.PI*2);c.lineWidth=18;c.strokeStyle=col;c.stroke()
  }
 };
 c.save();c.translate(-4,9);keyBody('#5e2041');c.translate(3,-3);keyBody('#c65d21');c.restore();
 keyBody(gold);rect(-17,-9,174,5,'#fffbd3');rect(69,-20,6,40,'#ffe297');
 dot(-91,0,32,'#863b2a');dot(-91,0,29,gold);dot(-91,0,22,grad(0,-21,0,24,'#ebffff','#3cfff2','#0062a7'));
 sparkle(-91,0,17,'#fffeed');sparkle(-123,-55,19,'#fff');sparkle(146,-8,13,'#fff')
 });

 }else if(id==='stealth'){
 sky('#142452','#67489f','#101331');
 glow(310,122,231,'#88f8ffae');
 dot(298,101,83,'#d4ffff');
 for(let x=-50;x<660;x+=42){
  let y=random(85,211);rect(x,y,40,190,'#243064');
  for(let i=0;i<6;i++)rect(x+10,y+8+i*16,8,6,'#80bada')
 }
 for(let x of [40,150,441,550]){
  rect(x-24,-10,48,330,grad(x-24,0,x+24,0,'#131536','#37295b','#151530'));
  rect(x-32,20,64,16,'#14122c');rect(x-32,203,64,18,'#1c183d')
 }
 path([-30,223,630,193,640,340,-40,340],grad(0,195,0,325,'#192442','#463e81'));
 const laser=(a,b,d,e)=>{line(a,b,d,e,'#ff125644',15);line(a,b,d,e,'#fd1952',6);line(a,b,d,e,'#ffd6cf',2)};
 laser(-5,40,611,253);laser(-20,173,618,46);
 place(275,158+float*4,1,-.12,()=>{
  path([-10,39,-156,-15,-199,2,-172,10,-185,29,-132,14,-46,74],grad(-165,0,-19,0,'#9f124e','#ff3f67'));
  ell(0,100,80,84,grad(-82,40,48,141,'#58649d','#131538','#070b22'));
  ell(0,49,78,29,'#fa3561');ell(-4,43,75,23,'#951739');
  let fur=grad(-110,-74,68,65,'#6bbbec','#242857','#070e27','#0f1534');
  path([-91,-3,-102,-106,-38,-72,30,-72,94,-112,88,4],fur);
  path([-80,-28,-89,-83,-41,-54,35,-48,82,-89,71,-25],'#f5779a');
  ell(0,-10,97,79,fur);
  ell(16,1,78,46,'#080d20');
  for(let x of [-19,58]){
   ell(x,-3,26,29,'#304679');ell(x+2,-4,23,24,grad(0,-26,0,22,'#e4ffff','#38ffea','#0abbdf'));
   ell(x+7,-2,9,18,'#071633');dot(x+11,-12,6,'#fff')
  }
  path([10,19,28,19,19,27],'#ff9aaa');
  ell(89,112,81,29,fur,-.43);
  ell(151,84,34,28,'#22284d');
 });
 place(445,181+float*5,.9,.13+tilt*.04,()=>{
  glow(0,0,120,'#1bffdedf');
  path([-74,-16,-47,-48,45,-48,74,-16,0,61],'#1bdebd');
  path([-74,-16,-47,-48,45,-48,74,-16],'#89fff6');
  path([-74,-16,-29,-16,0,61],'#dffffc');path([74,-16,29,-16,0,61],'#009baf');
  path([-29,-16,0,-48,29,-16],'#fff');path([-29,-16,0,61,29,-16],grad(0,-16,0,61,'#1afcca','#12b2db'));
  sparkle(46,-47,23+float*4,'#fff');sparkle(-58,23,11,'#fff')
 });
 laser(-9,323,588,251);laser(0,117,245,331);

 }else if(id==='territory'){
sky('#0e91b8','#134375','#0b1643');
for(let j=-2;j<10;j++)path([j*110,-50,j*110+58,-50,j*115-87,335,j*115-194,335],'#bffefa0d');
for(let i=0;i<75;i++){let x=random(-50,660),y=(random(5,370)-time*12%370+370)%370,r=random(1,10);dot(x,y,r,'#98fff83a');dot(x-r*.35,y-r*.45,r*.28,'#ffffff94')}
place(300,165,1,-.23,()=>{
 for(let i=-10;i<=10;i++)for(let j=-5;j<=5;j++){
  let x=i*44,y=j*44;
  rr(c,x,y,42,42,7,i<-3&&j<2||i<-1&&j>1?'#12ecc595':i>3&&j<0?'#f84c96ac':'#0317402b')
 }
 for(let [x,y] of [[-4,-2],[-3,-2],[-2,-2],[-2,-1],[-2,0],[-2,1],[-1,1],[0,1]]){
  rr(c,x*44,y*44,42,42,11,grad(0,y*44,0,y*44+42,'#cafff9','#00fbc7','#0caabd'),'#d5fff5',2)
 }
});
function squid(x,y,s,a,light,dark){
 place(x,y,s,a,()=>{
  glow(0,0,154,light+'ad');
  let skin=grad(0,-90,0,86,'#e7ffff',light,light,dark);
  for(let j=-2;j<=2;j++){
   let u=j*35,v=57+9*Math.sin(j+time*5);
   ell(u,v,18,33,dark,-j*.38);ell(u,v-6,17,33,skin,-j*.38)
  }
  ell(0,-10,94,91,dark);ell(0,-18,94,87,skin);
  ell(-33,-76,29,10,'#fff9fcba',-.39);dot(4,-83,6,'#ffffff9b');
  for(let z of [-1,1]){
   let u=z*37;
   ell(u,0,36,44,dark);ell(u,-4,35,43,'#fff');
   ell(u+8,-2,22,29,'#112553');dot(u+14,-14,9,'#ffffff');dot(u+4,10,4,'#80e9ff')
  }
  ell(0,43,13,11,'#18254a');ell(1,48,9,5,'#ff7fa1');
  ell(-64,34,13,6,'#ff95c3');ell(64,34,13,6,'#ff95c3')
 })
}
squid(476,100-float*6,.49,.25,'#ff6699','#b42774');
squid(282,165+float*6,1.11,-.22+tilt*.06,'#19f8dd','#008fa6');
glow(405,228,61,'#ffe78990');dot(405,228,24,grad(0,204,0,252,'white','#fff5ad','#fc9a85'));dot(396,219,8,'#fff');
sparkle(426,210,15+3*float,'#fff');sparkle(144,77,14,'#edffff')

 }else if(id==='dart'){
 sky('#110c45','#661752','#d54330');
 for(let i=0;i<55;i++)dot(random(-50,680),random(0,365),random(1,21),'#fdcb611f');
 place(221,191,1,-.22,()=>{
  c.scale(.83,1);
  dot(-16,8,254,'#170e29');
  dot(0,0,255,grad(0,-250,0,251,'#fff787','#ae6021','#562144','#ffce42'));
  dot(0,0,246,'#1a132e');
  for(let i=0;i<20;i++){
   c.rotate(Math.PI/10);
   for(const [r,q,b] of [[229,225,0],[213,198,1],[198,138,0],[138,116,1],[116,33,0]]){
    c.beginPath();c.arc(0,0,r,0,.31416);c.arc(0,0,q,.31416,0,true);c.closePath();
    c.fillStyle=b?i%2?'#ff2e4a':'#00daa5':i%2?'#18112c':'#ffe0a8';c.fill();
    c.strokeStyle='#efc284';c.lineWidth=2;c.stroke()
   }
  }
  dot(0,0,34,'#ffc881');dot(0,0,31,'#0cb986');dot(0,0,17,'#fff498');dot(0,0,14,'#e11f39');
  dot(0,0,244,grad(0,-211,0,221,'#ffecad29','#ffc97900','#29002d77'))
 });
 for(let i=0;i<16;i++){
  const a=i*1.31+tilt*.11,d=random(32,97);
  line(221+Math.cos(a)*23,191+Math.sin(a)*23,221+Math.cos(a)*d,191+Math.sin(a)*d,'#ffdf6a',2.5)
 }
 place(221,191,1,-.343+.016*float,()=>{
  path([0,0,86,-8,88,7],grad(0,-6,0,7,'#799ce5','#fff','#32345c'));
  path([165,-9,303,-7,303,9,165,10],grad(0,-9,0,10,'#172861','#71f2ff','#0d60f3','#191033'));
  path([56,-8,77,-16,171,-16,191,-10,191,10,171,16,77,16,56,8],grad(0,-16,0,16,'#ae442a','#ffdb38','#fffaba','#ff9529','#782040'));
  for(let i=85;i<177;i+=9)line(i,-16,i,16,'#4d142b',4);
  path([213,0,267,-64,330,-69,348,-3,330,67,267,62],grad(0,-68,0,68,'#dfffff','#00ddfe','#076be6','#111987'));
  path([213,0,284,-35,367,-17,348,0,367,19,280,27],grad(0,-30,0,30,'#002999','#03eef3','#106bec','#21155a'));
  path([215,0,281,13,361,8,367,19,280,27],'#071a68');
  line(214,0,353,0,'#e6ffff',4);
  line(270,-62,326,-67,'#fff',4);
  sparkle(75,-14,11,'#fff')
 });
 sparkle(221,191,17+float*4,'#fff7a2');

 }else if(id==='blocks'){
sky('#171354','#3246a7','#018ea5');
glow(300,120,235,'#59fcffbc');stars(90);
for(let i=-1;i<=13;i++)place(i*48,390,random(.7,1.6),random(-.4,.4),()=>{
 path([-42,0,-40,-106,0,-181,38,-106,44,0],'#123776');
 path([-40,-106,0,-181,6,-89],'#56e5ff');
 path([0,-181,38,-106,6,-89],'#478adf');
 path([6,-89,38,-106,44,0,0,0],'#081a51')
});
const jewel=(x,y,hi,mid,lo,star=false)=>place(x,y,1,0,()=>{
 rr(c,-37,-34,76,80,13,'#170f42');
 rr(c,-36,-38,72,81,12,lo);
 rr(c,-36,-38,72,70,12,grad(0,-38,0,32,hi,mid),hi,2);
 path([-28,-34,27,-34,14,-20,-15,-20],'#ffffffa8');
 path([-34,-27,-20,-15,-20,10,-34,22],'#ffffff61');
 path([34,-27,20,-15,20,10,34,22],lo+'86');
 path([-27,27,-14,14,14,14,27,27],lo+'99');
 rr(c,-21,-22,42,38,8,grad(0,-22,0,16,mid,lo+'73'));
 line(-21,-30,-8,-30,'white',3);
 if(star){
  glow(0,0,76,'#ffdf2fcf');
  path([0,-30,8,-12,30,-10,16,4,18,26,0,16,-18,26,-16,4,-30,-10,-8,-12],'#c66700');
  path([0,-34,8,-16,30,-14,16,0,18,22,0,12,-18,22,-16,0,-30,-14,-8,-16],'#fffde0');
  path([0,-34,0,-4,8,-16,30,-14,0,-4,18,22,0,12,0,-4,-18,22,-16,0,0,-4,-30,-14,-8,-16],'#ffde5c')
 }
});
const ruby=['#ffbaba','#ff3a91','#9a1259'],mint=['#c5ffe1','#0bebb2','#007379'],sun=['#fff894','#ffab00','#ad3933'],lilac=['#f3bcff','#b355fc','#5017b3'];
place(297,157,1.04,-.18+tilt*.03,()=>{
 for(let x of [-156,-78,0])jewel(x,87,...ruby);
 jewel(-156,9,...ruby);jewel(78,87,...mint);jewel(156,87,...mint);jewel(156,9,...mint);
 jewel(-78,9,...lilac);jewel(-78,-69,...lilac);
 for(let x of [0,78]){
  jewel(x,-24+float*8,...sun,x===0);jewel(x,-102+float*8,...sun)
 }
 sparkle(-33,-53+float*8,19,'#fff');sparkle(-179,-12,11,'#ffecdd');sparkle(180,56,11,'white');
});
for(let i=0;i<11;i++)sparkle(random(70,530),random(40,285),random(3,8)+float*2,'#fff');

 }else if(id==='goalie'){
 sky('#020f35','#075dc6','#5ffbff');
 glow(275,191,285,'#4ae9ffff');
 for(let i=-7;i<9;i++){
  let x=300+130*i;
  path([x-36,59,x+36,59,x-i*64+140,330,x-i*64-140,330],'#c5fcff24');
  for(let j=0;j<5;j++)dot(x-29+14*j,42+Math.abs(i)*7,5,'#efffff')
 }
 stars(185);c.lineJoin='round';c.lineCap='round';
 place(277,159+float*4,1,-.14+tilt*.04,()=>{
  const navy='#071c47',ice=grad(-120,-70,95,71,'#8cdbff','#fff','#eaffff','#4583ca'),red=grad(-53,-40,45,12,'#ffe362','#ff7336','#d51b3a');
  ell(-5,192,195,102,navy);
  ell(-5,198,190,101,red);
  path([-169,138,-96,94,0,132,106,99,155,132,24,202,-52,201],ice);
  ell(0,-17,115,124,navy);
  ell(0,-16,108,118,ice);
  path([-105,-33,-91,-77,-47,-62,-71,-103,3,-49,75,-106,52,-59,94,-78,105,-37,5,9],red);
  path([-6,-68,-23,-127,7,-131,36,-126,12,-70],navy);
  for(let d of [-1,1]){
   for(let j=0;j<3;j++)ell(d*(39+j*17),-100+j*10,5,8,navy,d*.34);
   rr(c,d*106-12,-16,24,62,11,navy);rr(c,d*106-8,-9,16,46,6,'#2195eb')
  }
  path([-104,-25,104,-25,84,80,47,139,-41,139,-83,86],navy);
  path([-97,-23,98,-23,77,78,44,132,-38,132,-77,81],ice);
  path([-88,-32,-30,-28,3,-18,35,-29,90,-35,66,53,25,94,-21,94,-63,57],navy);
  for(let d of [-1,1]){
   path([d*71,-7,d*16,8,d*48,15,d*65,10],'#ffdb66');
   for(let j=0;j<3;j++)dot(d*(58-7*j),77+13*j,5,navy)
  }
  function cage(a){path(a,navy,10);path(a,grad(-77,0,72,0,'#85bce9','#fff','#9bc7ec'),5)}
  cage([-92,-31,0,-21,92,-31,69,48,24,96,-22,96,-69,48,-92,-31]);
  for(let d of [-1,1])cage([d*13,-21,d*18,91]);
  for(let j=0;j<3;j++)cage([-79+j*18,22+24*j,0,32+24*j,79-j*18,22+24*j]);
  sparkle(-68,-89,14,'#fff')
 });
 place(411+tilt*13,195+float*6,1,-.43,()=>{
  path([235,-40,0,-41,-20,37,214,3],grad(0,0,201,0,'#f9772b','#ffdf57a0','#fff0'));
  glow(11,0,91,'#ffb02bbb');
  ell(0,0,68,39,'#fff');ell(0,18,66,32,'#fff');
  rr(c,-63,-6,126,34,8,'#030f27');ell(0,16,63,31,'#020e21');
  ell(0,-6,63,30,grad(0,-39,0,29,'#436caf','#07132f'));
  ell(0,-7,49,22,'#5a87c3');ell(0,-6,46,20,'#182c53');
  sparkle(55,-23,15,'#fff')
 });
 for(let i=0;i<65;i++){let x=random(-50,650),y=random(208,354);line(x,y,x-13,y+13,'#cbffff90',random(1,5))}

 }else if(id==='summit'){
 sky('#263aa1','#ee7d74','#ffcf6b');
 glow(166,114,160,'#ffbe73ed');dot(166,114,62,'#fff6b4');
 for(let i=0;i<22;i++)ell(random(-40,600),random(72,225),random(27,115),random(1,4),'#fff9cf55');
 for(let j=0;j<3;j++)for(let i=-4;i<8;i++){
  let x=i*87+j*33,y=random(105,209)+j*54;
  path([x-123,345,x-6,y+8,x+16,y,x+28,y+10,x+85,350],['#ad5778','#55315f','#251c4c'][j]);
  path([x-6,y+8,x+16,y,x-12,y+113,x-105,350],'#ff996e88')
 }
 for(let j=0;j<6;j++){
  let x=417-j*22,y=j*72-32;
  path([x,y,824,y-45,876,y+105,x-11,y+114,x-44,y+47],grad(x,y,x+170,y+20,'#f77842','#743258','#291d4a'));
  path([x,y,x+126,y-18,x-44,y+47],'#ffbd64');
  path([x-44,y+47,x+56,y+11,x-12,y+95],'#bc4142')
 }
 c.lineCap=c.lineJoin='round';
 path([285,199,201+tilt*8,267,175,360],'#ff572b',8);
 place(284,173+float*3,1,.28,()=>{
  const limb=(p,v,h)=>{path(p,'#1b173c',h+9);path(p,v,h)};
  limb([0,26,-51,83,-57,145],'#30446d',27);
  limb([0,26,47,42,63,82],'#334470',28);
  limb([52,80,82,80],'#fdb634',16);
  limb([10,-10,45,-42,57,-142-float*3],'#ef4421',27);
  limb([1,-3,62,-17,105,-60],'#fe5e22',26);
  for(let [x,y] of [[57,-142],[105,-60]]){
   path([x-19,y-21,x+21,y-26,x+40,y-9,x+19,y+4,x-21,y-4],'#6df3ff');
   dot(x,y,19,'#241f3d');ell(x,y-6,14,12,'#fff1c5')
  }
  rr(c,-37,-41,69,95,24,grad(-32,-20,35,45,'#ffac3e','#ff4d18','#ba1932'),'#311c40',6);
  line(-32,39,28,39,'#191e3d',13);
  rr(c,-56,-35,62,69,18,grad(-50,-30,1,29,'#51f7ff','#00a9bc','#25458d'),'#192344',6);
  line(-39,-5,-11,-5,'#affffd',7);line(-39,10,-11,10,'#163468',5);
  dot(1,-64,41,'#201d3c');
  ell(17,-55,25,19,'#17c2db');line(31,-66,22,-56,'#e2fffb',6);
  ell(-5,-80,44,34,grad(-5,-111,-5,-44,'#fff385','#ffbb19','#f65e20'));
  limb([-44,-63,40,-78],'#ffdc43',8);
  line(-32,-88,-27,-81,'#ad4c1b',6);line(-18,-92,-13,-84,'#ad4c1b',6)
 });
 for(let i=0;i<38;i++)dot(random(100,477),random(0,330)+tilt*7,random(.4,2.8),'#ffebacbb');

 }else if(id==='tank'){
sky('#402661','#ee5661','#ffbf4a','#984435');
dot(407,128,88,'#ffda66');glow(410,125,165,'#fff68e9e');
for(let i=-200;i<820;i+=52){
 let y=random(136,215);
 path([i,238,i+6,y+42,i+12,y,i+43,y-4,i+50,y+24,i+95,238],'#a53848')
}
path([-400,212,20,190,330,239,630,175,920,244,920,390,-400,390],grad(0,190,0,330,'#ffac36','#882136'));
for(let i=0;i<52;i++){
 let x=random(-60,260),y=random(160,290);
 dot(x,y,random(6,33),y<190?'#ffc456':'#ed7b37')
}
place(279,192+float*2,1,-.112,()=>{
 ell(0,86,200,29,'#6a2135');
 for(let x of [-34,-148]){
  rr(c,x,10,278,88,42,'#121529','#0a1325',8);
  for(let i=0;i<5;i++){
   let u=x+45+i*46;dot(u,55,25,'#4e5168');dot(u,57,20,'#20283e');dot(u,55,11,'#63758a');dot(u,55,6,'#303450')
  }
  for(let i=0;i<10;i++)line(x+39+i*22,92,x+42+i*22,99,'#657282',13)
 }
 path([-152,30,-139,-19,100,-23,154,9,147,39,-110,39],grad(0,-26,0,38,'#9dfff9','#08bcca','#004f80'));
 path([-139,-19,102,-23,154,9,-120,11],'#47e8ee');
 path([-137,19,91,19,80,32,-130,32],'#06436a');
 for(let i=0;i<3;i++)path([-88+i*25,-10,-74+i*25,-10,-62+i*25,4,-76+i*25,4],'#146087');
 for(let x of [64,125]){dot(x,17,10,'#28344a');dot(x,17,7,'#fff597');glow(x,16,25,'#fff476bb')}
 line(-66,-52,-87,-130,'#142745',5);dot(-87,-130,5,'#ffcb61');
 rr(c,-53,-88,62,24,9,'#09557b');rr(c,-54,-90,62,10,5,'#83ffff');
 path([-107,-20,-102,-58,-70,-79,23,-79,68,-55,78,-15,41,-5,-77,-5],grad(0,-77,0,-7,'#84fff4','#06bbcc','#00517e'));
 path([-102,-58,-70,-79,23,-79,68,-55],'#a5fff4');
 rr(c,-76,-48,69,20,5,'#0b243e');rr(c,-70,-45,55,8,3,'#ffca50');
 place(41,-43,1,-.18+tilt*.026,()=>{
  rr(c,-10,-23,56,47,12,'#093a61');
  rr(c,12,-14,139,28,5,grad(0,-14,0,14,'#defaff','#6d96b6','#203556'));
  for(let x of [27,49,71])rect(x,-14,8,28,'#163058');
  rr(c,133,-23,56,46,9,grad(0,-23,0,23,'#baffff','#13c9db','#015181'));
  ell(186,0,11,23,'#152344');ell(188,0,6,15,'#ffdc64');
  path([186,0,232,-67,218,-19,310,-25,226,1,260,36,217,16,224,45],'#fff260');glow(214,0,66,'#ffb72eee');sparkle(209,0,33,'#fff');
 })
});
for(let i=0;i<35;i++){
 let x=random(0,600),y=random(239,320);line(x,y,x+random(4,32),y-9,'#ffdb58',random(1,5))
}

 }else if(id==='river'){
 sky('#387cbf','#ffdea6','#4ed9d6');
 glow(352,126,163,'#fffdaa');dot(352,126,89,'#fff7d5');
 for(let x=-900;x<1400;x+=95){
  let y=random(60,130);
  path([x-128,221,x,y,x+128,221],'#607fa3');
  path([x-39,y+(221-y)*.31,x,y,x+42,y+(221-y)*.33,x+7,y+20,x-4,y+27],'#ffeddc')
 }
 for(let x=-650;x<1200;x+=12){
  let h=random(20,91)+Math.cos(x/80)*24;
  for(let i=0;i<3;i++)path([x-22,230-i*h*.2,x,230-h*(.6+i*.23),x+22,230-i*h*.2],'#144462')
 }
 rect(-1100,224,2600,564,grad(0,224,0,318,'#96fff7','#0b8fba','#073d74'));
 for(let i=0;i<62;i++)ell(random(-100,700),random(225,319),random(4,50),random(1,4),'#baffff80');
 for(let i=0;i<58;i++){
  let a=random(3.1,6.3),d=random(.7,1.4);
  ell(279+190*Math.cos(a)*d,278+113*Math.sin(a)*d+float*7,random(2,6),random(4,16),'#e6ffff',a+1.5)
 }
 place(298,156+float*5,1,-.49+tilt*.03,()=>{
  function fill(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
  const fin=grad(0,-80,0,87,'#e63d37','#ffae43','#c94129');
  fill('M-114 -3 Q-194 -65 -194 -37 L-172 3 L-209 62 Q-174 76 -116 31 Z',fin);
  fill('M-66 -33 Q-90 -136 -6 -96 L51 -52 Z M-89 36 L-129 95 Q-43 89 -25 49Z',fin);
  fill('M-145 14 Q-92 -33 -29 -61 Q110 -114 171 -17 L140 -8 L170 6 Q125 72 28 72 Q-33 77 -145 14',grad(0,-76,0,71,'#12344e','#15b9ad','#ffe587','#fffdf1'));
  fill('M-136 11 Q-21 -14 85 -17 Q85 14 110 19 Q53 0 -136 21','#ff6561');
  for(let i=0;i<63;i++){
   let x=random(-101,85),y=random(-53,-15);
   if(x>-y*2-114)dot(x,y,random(1,4),'#163a4a')
  }
  fill('M90 -41 Q51 15 105 40 Q72 6 90 -41','#236064');
  fill('M56 12 Q-7 13 -43 89 Q24 92 56 12',fin);
  fill('M-62 -37 Q34 -102 104 -54 Q33 -77 -62 -37','#a7ffea');
  dot(122,-28,22,'#153c56');dot(122,-28,18,'#ffd462');dot(124,-28,13,'#071939');dot(129,-34,5,'white')
 });
 c.beginPath();c.moveTo(443,69);c.quadraticCurveTo(489,60,530,-60);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
 ell(445,69,20,7,'#ff5637',-.56);ell(445,61,6,17,'#fff9b7',-.6);
 for(let i=0;i<19;i++)ell(random(95,337),random(257,298),random(6,28),random(3,10),'#e6ffff',random(-1,1));
 sparkle(187,106,13,'#fff');sparkle(419,189,14,'#fff');

 }else if(id==='factory'){
 sky('#06172e','#116884','#182642');
 glow(302,129,244,'#17ffeb83');
 for(let i=-2;i<10;i++){
  let x=i*80;
  rect(x,0,9,250,'#071a3599');
  for(let j=0;j<6;j++)line(x,j*40,x+35,j*40+40,'#071b3655',6);
  for(let j=0;j<4;j++)rect(x+15,83+26*j,39,7,'#4afaff55');
 }
 place(320,248,1,-.13,()=>{
  rect(-540,-21,1040,172,'#061221');
  rect(-540,-18,1040,89,'#102e42');
  for(let i=-16;i<18;i++){
   let x=i*34+time*58%34;
   path([x,-20,x+30,-20,x+3,68,x-27,68],grad(0,-19,0,65,'#42728a','#162638','#355776'));
   line(x,-20,x-27,67,'#7db7c3',2)
  }
  rect(-540,69,1040,13,grad(0,69,0,82,'#98e4f1','#164161'));
  for(let i=-12;i<10;i++)path([i*47,89,i*47+25,89,i*47+4,113,i*47-21,113],'#ffac34');
  ell(-4,12,103,21,'#060e1faa')
 });
 for(let s of [-1,1])place(300,150,s===1?1:1,0,()=>{
  c.scale(s,1);
  line(380,-24,183,-89,'#091427',63);
  line(380,-24,183,-89,'#6494b7',43);
  line(183,-89,105,5,'#0b1d34',66);
  line(183,-89,105,5,'#f06621',51);
  line(183,-89,105,5,'#ffbf3d',34);
  line(183,-89,105,5,'#ffef7b',8);
  for(let [x,y,r] of [[183,-89,39],[105,5,28]]){
   dot(x,y,r,'#06152c');dot(x,y,r*.83,grad(x,y-r,x,y+r,'#dcfbff','#496187','#253857'));dot(x,y,r*.6,'#102940');dot(x,y,r*.38,'#31f5ff');dot(x-3,y-3,r*.24,'#caffff')
  }
 });
 place(300,148+float*5,1,0,()=>{
  for(let j=0;j<2;j++)place(0,j?0:15,1,0,()=>{
   let col=j?grad(0,-100,0,98,'#ffffb3','#ffc629','#ff7905','#ffbe25'):'#ac3e0a';
   for(let i=0;i<10;i++)place(0,0,1,i*Math.PI/5+tilt*.22,()=>rr(c,-17,-101,34,42,4,col));
   dot(0,0,84,col);
   dot(0,0,65,'#ffed8e');dot(0,-2,63,'#b84b07');dot(0,1,56,'#e97100');
   dot(0,0,43,col);dot(0,0,26,'#071c38');ell(0,6,23,18,'#116988')
  });
  for(let i=0;i<5;i++)place(0,0,1,i*Math.PI*.4+tilt*.22,()=>{dot(0,52,6,'#9d400e');dot(0,53,4,'#ffda54')});
  sparkle(-52,-62,24,'white');glow(-52,-62,50,'#fff19ea1')
 });
 for(let i=0;i<52;i++){
  let x=random(50,550),y=random(50,264);
  if(Math.abs(x-300)>95)line(x,y,x+(x-300)*.058,y+random(-9,6),i%2?'#ffdf6a':'#fff9b8',random(1,3))
 }

 }else if(id==='dice'){
 sky('#181344','#903975','#ff944c');
 stars(116);
 glow(300,158,260,'#ffc64c');
 dot(300,148,137,grad(0,9,0,304,'#fff19c','#ff9c4e'));
 for(let i=-1;i<12;i++)path([i*62-84,340,i*62,random(128,250),i*62+94,340],'#3c2148');
 place(300,134+float*4,1.3,0,()=>{
  for(let k of [-1,1])place(0,0,1,0,()=>{
   c.scale(k,1);
   path([25,40,112,-56,207,-74,166,-4,210,56,154,36,167,83,76,47,43,85],'#441a44');
   path([30,27,110,-48,196,-67,155,-7,193,42,128,12,151,66,76,26],grad(0,-50,0,57,'#ff7138','#a12c4b','#51153e'));
   path([74,8,111,-48,193,42,125,-5,149,64,107,1,95,36],'#83163d');
   path([41,16,109,-59,208,-75,114,-46],'#ff8548');
   path([93,-32,113,-73,122,-51],'#ffed91');
   path([44,-24,118,-29,84,-2,126,20,79,27,101,61,33,48],'#821a3a');
   path([43,-20,118,-29,58,6,126,20,62,18,96,57,50,29],'#ee4a31');
   path([20,-42,60,-58,89,-97,84,-51,50,-9],grad(58,-89,83,-25,'#fff8bc','#ffc652','#e94929'));
   path([20,-42,60,-58,89,-97,72,-53,49,-32],'#fff4a6');
  });
  path([-80,-28,-36,-60,0,-65,36,-60,80,-28,60,28,40,59,0,78,-40,59,-60,28],grad(0,-68,0,58,'#ffac44','#f73b26','#6b1135'));
  for(let s of [-1,1])place(0,0,1,0,()=>{
   c.scale(s,1);
   path([9,-6,69,-30,53,10,23,16],'#220e29');
   path([17,-3,57,-17,43,4,28,8],'#fff482');
   path([32,-11,39,-12,35,7],'#160c21');
   path([4,-16,87,-48,61,-26,9,-6],'#ff7b38');
   path([24,32,44,27,36,58],'#fff9cc');
  });
  path([-18,-48,0,-90,18,-48,0,-19],'#ffaf29');
  path([-18,-48,0,-90,0,-19],'#fffa9c');
  rr(c,-36,11,72,25,8,'#ff793c');ell(-18,20,6,4,'#641932');ell(18,20,6,4,'#641932')
 });
 for(let s of [-1,1])place(300+s*57,242+s*float*7,1,s*.29+tilt*.09,()=>{
  glow(0,0,108,s>0?'#33e6ff':'#ffb238');
  rr(c,-51,-45,102,109,19,s>0?'#1d55ad':'#ad4429');
  rr(c,-51,-57,102,107,19,grad(0,-51,0,51,'#ffffff',s>0?'#86f4ff':'#ffdb70'), '#ffffff',3);
  for(let x of [-24,24])for(let y of [-28,20])dot(x,y,10,'#201942');
  if(s>0)dot(0,-4,10,'#201942');else for(let x of [-24,24])dot(x,-4,10,'#201942')
 });
 for(let i=0;i<18;i++)sparkle(random(55,546),random(162,307),random(3,10),'#fff9be')

 }else if(id==='shooter'){
 sky('#2fedee','#0477b8','#261856');
 for(let i=0;i<9;i++){
  const x=i*120-180+15*tilt;
  path([x,-50,x+52,-50,x-16,330,x-173,330],grad(0,0,0,330,'#b1fffa73','#a4ffff00'))
 }
 for(let i=0;i<44;i++){
  let x=random(-80,710),y=(random(0,385)-time*12+3850)%385-30,r=random(3,17);
  dot(x,y,r,'#aaffff5c');dot(x,y,r*.9,'#1080be93');dot(x-r*.37,y-r*.55,r*.18,'white')
 }
 glow(285,145,240,'#50fff7bd');
 for(let i=0;i<48;i++){
  let x=random(-55,665),h=random(23,105)+Math.abs(x-300)*.28;
  ell(x,359,random(12,29),h,['#174382','#1fc2ae','#40468c','#e35c92'][i%4],random(-.55,.55))
 }
 const bubble=(x,y,r,light,base,edge,mark)=>place(x,y+float*r*.045,r/100,tilt*.09,()=>{
  dot(0,7,103,'#13154e96');
  const f=c.createRadialGradient(-35,-39,8,0,0,100);
  [light,base,edge,base].forEach((z,i)=>f.addColorStop([0,.58,.86,1][i],z));
  dot(0,0,102,light);dot(0,0,99,f);
  const star=(col)=>path([0,-50,16,-15,53,-11,26,14,31,50,0,34,-33,50,-26,13,-53,-11,-16,-15],col);
  if(mark===1){
   place(0,6,1,0,()=>star('#ec7129'));star('#fffce1')
  }else if(mark===2)path([-42,4,0,-48,42,4,0,52],'#ffffffcf');
  else{dot(-19,-4,23,'#fffaed');dot(19,-4,23,'#fffaed');path([-37,10,0,48,37,10,0,-3],'#fffaed')}
  ell(-45,-62,32,12,'#ffffffee',-.6);dot(-1,-78,8,'white');ell(40,70,31,7,'#ffffff82',-.5)
 });
 const pink=['#ffb6ae','#ff3667','#9b0b6c',0],blue=['#96ffff','#11d9eb','#1c4bdc',2],gold=['#fffcb3','#ffd937','#f97413',1];
 bubble(186,65,66,...pink);bubble(316,38,59,...blue);bubble(419,110,71,...pink);
 bubble(146,190,60,...blue);bubble(525,204,41,...gold);bubble(87,93,24,...gold);
 path([305,177,418,374,539,351,323,148],grad(276,167,430,330,'#ffea65','#fff72300'));
 for(let i=0;i<34;i++)sparkle(random(337,463),random(213,339),random(2,11),'#fffbbb');
 bubble(283,177-8*float,103,...gold);
 for(let [x,y,r] of [[379,163,24],[197,118,16],[109,211,14],[423,40,21],[263,291,19]])sparkle(x,y,r+float*4,'white')

 }else if(id==='match'){
  sky('#042836','#13896a','#024145');
  glow(290,130,275,'#79ffb8ca');
  for(let j=0;j<40;j++){
   let a=random(0,6.28);
   place(300+Math.cos(a)*330,160+Math.sin(a)*215,random(.6,1.4),a+random(-.5,.5),()=>{
    ell(0,0,111,26,grad(0,-24,0,22,'#349656','#095249','#063e3d'));
    line(-110,0,95,0,'#8dc55575',2)
   })
  }
  for(let j=-1;j<=1;j+=2)place(300+j*90,146+float*j*8,1,.24*j+tilt*.04,()=>{
   rr(c,-88,-106,176,248,26,'#0031316a');
   for(let n=25;n>=0;n-=5)rr(c,-87,n-112,174,222,24,grad(-90,0,90,0,'#b36827','#ffdf82','#b36827', '#f7c462'));
   rr(c,-87,-112,174,222,24,grad(0,-106,0,110,'#fffffa','#fff0c6'),'#fff',4);
   rr(c,-75,-100,150,198,16,null,'#e8ba676d',3);
   line(7,-67,-36,40,'#306232',8);line(7,-67,36,40,'#306232',8);
   ell(32,-57,31,14,grad(0,-74,0,-36,'#99df39','#19864b'),.42);
   ell(-17,-54,30,12,'#5eba39',-.45);
   for(let i of [-1,1]){
    let x=i*31,y=29+i*10;
    ell(x,y+10,37,39,'#ab621c41');
    ell(x,y,37,39,grad(x-24,y-29,x+21,y+36,'#ff7954','#ff2041','#ac003a','#720434'));
    ell(x-13,y-16,13,7,'#fff6daef',-.64);
    dot(x-24,y-3,4,'#fffdfb')
   }
  });
  for(let [x,y,r] of [[92,147,17],[430,39,12],[318,67,19],[490,207,19],[223,270,15],[50,210,8],[343,251,6]]){
   glow(x,y,42,'#ffdf7099');sparkle(x,y,r+float*3,'#fffbb5')
  }

 }else if(id==='driftway'){
 sky('#281455','#ef4574','#ffb840');
 glow(218,84,210,'#ff874be0');
 dot(218,98,86,grad(218,15,218,175,'#fffbc4','#ffb54e','#ff5962'));
 for(let j=0;j<7;j++)rect(122,73+j*13,190,1+j,'#fd6465');
 for(let j=-5;j<38;j++){
   let x=j*21,y=random(30,130)+(Math.abs(x-218)<97?68:0);
   rect(x,y,24,190,'#3d235f');
   for(let k=y+4;k<182;k+=9)rect(x+2,k,random(3,14),3,random()<.5?'#ea457d':'#855ae2')
 }
 rect(-1300,159,3600,650,grad(0,159,0,320,'#9f4bbe','#231d52','#121433'));
 for(let i=0;i<36;i++){
  let y=random(163,354),x=random(-90,720);
  line(x,y,x-random(80,230),y+random(8,30),i%2?'#ef418866':'#9b77fb55',random(1,5))
 }
 for(let i=0;i<50;i++){
  let x=random(-50,227),y=random(130,228)+Math.sin(i+time)*5,r=random(15,62);
  dot(x,y,r,grad(x,y-r,x,y+r,'#d9faffb6','#a77dfb44'))
 }
 place(298+6*tilt,176+2*float,1.09,-.095,()=>{
  const ink='#10132c',blue='#161c46',aqua='#80ffff';
  ell(7,65,201,18,'#0c0828db');
  path([-165,-43,-113,-38,-110,-29,-132,-30,-124,-6,-136,-8,-145,-32,-165,-34],ink);
  path([-173,-47,-104,-41,-110,-36,-171,-40],'#48fff0');
  path([-159,-6,-74,-32,-31,-69,37,-70,57,-65,111,-19,166,-4,191,13,189,59,85,71,-152,38,-164,13],ink);
  path([-160,-10,-83,-28,-31,-65,40,-67,62,-56,109,-17,165,-4,187,13,183,51,90,63,-155,30],grad(0,-69,0,52,'#f3ffff','#39fff0','#12cdf1','#1262cf','#153385'));
  path([-81,-22,-30,-58,-12,-57,-18,-21],ink);
  path([-9,-57,38,-59,57,-50,96,-17,-6,-21],grad(0,-60,0,-17,'#251b4e','#8243a4','#ffac8b'));
  path([-8,-54,19,-58,56,-19,25,-21],'#241a45aa');
  line(-8,-20,102,-16,aqua,3);
  path([-3,-17,109,-14,181,10,88,15],grad(30,-10,30,20,'#9fffed','#15deda'));
  path([16,-12,70,-11,140,10,104,12],blue);
  path([-87,3,34,13,0,41,-90,30],ink);
  path([-86,6,26,15,-20,28,-86,17],'#ff417c');
  for(let i=0;i<3;i++)line(-43+i*11,11,-59+i*11,30,'#ffe374',5);
  path([74,20,185,13,179,31,95,42],ink);
  path([85,21,127,20,137,27,104,33],'#fffbd2');
  path([166,18,183,16,178,24,159,26],'#fffbd2');
  path([107,40,178,33,168,50,105,56],ink);
  path([69,60,97,63,192,51,197,58,89,70,65,66],'#ff4773');
  for(let [x,y,s] of [[-116,27,.8],[39,47,1]]){
   place(x,y,s,0,()=>{
    ell(0,0,34,37,ink);ell(-6,0,24,34,'#393566');ell(-6,0,21,30,'#ffae45');
    ell(-6,0,17,25,blue);
    for(let i=0;i<7;i++)line(-6,0,-6+18*Math.sin(i*.898+time*5),26*Math.cos(i*.898+time*5),'#ffb238',5);
    dot(-6,0,7,ink);dot(-6,0,3,'#fff');
   })
  }
  for(let x of [108,176]){glow(x,25,44,'#fff398af');sparkle(x,24,11,'#fff')}
 });
 for(let i=0;i<22;i++){let x=random(0,177),y=random(190,293);line(x,y,x-random(10,80),y+8,'#ffc470',2)}

 }else if(id==='lab'){
  sky('#07091f','#087ca8','#07132b');
  glow(265,145,240,'#0ff8feae');
  for(let s of [-1,1]){
   const p=(x,y,X,Y,C,r)=>line(299+x*s,y,299+X*s,Y,C,r);
   p(14,134,392,-162,'#111132',69);p(29,145,393,-108,'#7cfeff',8);
   p(18,157,322,389,'#04081c',18);p(18,158,326,390,'#05fafa',4);
   p(25,150,405,260,'#030822',19);p(18,149,381,228,'#95f8ff',3);
   for(let r of [62,93,143,208,295,436]){
    const x=299+r*s,y=146-r*.624,b=r*1.04;
    rect(x-r*.119,y,r*.23,b,grad(x-r*.12,y,x+r*.12,y,'#040b24','#415082','#090a25','#040723'));
    rect(x-r*.063,y+b*.09,r*.125,r*.036,'#ff9957');
    rect(x-r*.026,y+b*.3,r*.052,r*.3,'#72fbff');
    glow(x,y+b*.45,r*.37,'#05f7ffa8');
    glow(x,y+b*.1,r*.26,'#ff43546f');
    p(0,144+r*.5,r*1.25,144+r*.5,'#59e4fc40',r*.012)
   }
  }
  path([125,331,302,161,486,331],grad(0,191,0,338,'#75f3ffff','#57dadd00'));
  for(let i=0;i<50;i++)dot(random(15,570),random(20,310),random(.4,1.9),'#c3ffff9c');
  place(295+tilt*12,143+float*6,1,-.12+tilt*.05,()=>{
   glow(0,12,172,'#fb4059cf');
   for(let s of [-1,1]){
    place(107*s,4,1,.19*s,()=>{
     rect(-48,-18,96,44,'#09132c');
     ell(0,40,31,18,'#050c22');
     path([-24,45,-37,108,35,108,25,45],grad(0,45,0,106,'#ff475bdc','#ff244600'));
     ell(0,45,23,6,'#ffb359');glow(0,46,40,'#ff2449ad');
     ell(0,0,33,47,grad(-32,-4,29,5,'#374979','#bdedfb','#fdf3ee','#828eae','#183461'));
     ell(0,-14,32,23,'#142443');ell(0,-14,28,16,'#ff762c');
     ell(0,-14,24,11,'#2e1926');ell(0,-14,15,5,'#fff2ab');
     for(let j=0;j<3;j++)line(-10,18+j*6,10,18+j*6,'#1d2440',3)
    })
   }
   dot(0,3,92,'#06132d');
   dot(-1,-1,89,grad(-26,-82,34,85,'#d4ffff','#7399be','#273853','#0b1025','#50dffc'));
   path([-69,-46,-68,-84,-53,-69,-35,-74,-30,-45],'#0f2441');
   path([69,-46,68,-84,53,-69,35,-74,30,-45],'#0f2441');
   ell(0,-18,93,68,grad(-31,-80,32,53,'#feffff','#c2e6ee','#7c85af','#28234c'));
   ell(0,-1,85,60,'#071028');
   ell(0,0,80,54,grad(0,-50,7,50,'#502853','#220c2a','#170b21','#85283e'));
   for(let s of [-1,1])for(let i=0;i<3;i++)line((52+i*8)*s,-10,(47+i*8)*s,8,'#ed354c',4);
   glow(0,0,108,'#ff183bea');dot(0,0,44,'#290727');dot(0,0,40,'#ff5753');
   dot(0,0,35,'#5f0a21');dot(0,0,28,grad(-17,-21,17,21,'#ff2764','#ff460e','#fff693'));
   dot(1,-2,17,'#fffaba');dot(-15,-18,7,'#ffffff');glow(0,0,52,'#ffcd6d9f');
   line(-159,0,159,0,'#ff47475c',4);line(-100,0,100,0,'#fff8ce8f',1.5);
   sparkle(-23,-24,9,'#fff');
   path([-32,58,-21,68,19,68,31,58], '#19203d');line(-18,61,18,61,'#56f4ff',4)
  });
  place(433,282,1,-.84,()=>{
   path([-24,-8,-72,-218,71,-218,24,-8],grad(0,-15,0,-229,'#fffbc2ea','#fff9b500'));
   rect(-31,2,62,122,grad(-32,0,30,0,'#172031','#617894','#131f33','#030522'));
   rect(-45,-12,90,56,grad(-45,0,45,0,'#bd541a','#ffed89','#ffa423','#62322d'));
   for(let i=0;i<3;i++)rect(-46,19+i*8,92,5,'#391729a3');
   ell(0,-12,45,12,'#fffde0');glow(0,-15,66,'#fffac0ab')
  });

 }else if(id==='forge'){
 sky('#130e26','#762333','#ff6f21');
 glow(302,200,263,'#ff8e11');
 for(let i=0;i<25;i++){
  let x=random(-40,660);
  path([x-90,344,x-22,219,x+random(-48,33),random(51,195),x+17,195,x+67,332],grad(x,94,x,316,'#f00b0000','#ff7728','#ffef6d'))
 }
 path([55,234,551,234,508,269,428,282,417,341,179,341,166,283,92,263],grad(0,231,0,317,'#f28e74','#3a2842','#1a1630'));
 line(80,241,539,241,'#ffc876',6);
 place(300,211,1,-.05,()=>{
  rect(-279,-14,158,28,grad(0,-14,0,14,'#b76442','#401831'));
  for(let i=-262;i<-149;i+=17)line(i,-14,i+10,13,'#ffd279',5);
  path([-158,-23,172,-23,270,-3,184,23,-158,23],grad(0,-23,0,23,'#fffedf','#ffff66','#ff8225','#ee3210'));
  path([-150,-6,226,-6,128,6,-150,6],'#fff');
  path([-160,0,-174,-49,-122,-63,-142,-34,-134,30,-116,55,-168,49],grad(0,-58,0,59,'#c57026','#fff096','#933415'));
  dot(-149,0,19,'#572235');dot(-149,0,13,'#4dfaff');
 });
 place(295,108+5*float,1,.22+tilt*.05,()=>{
  rect(0,-19,237,38,grad(0,-19,0,19,'#ffc26a','#a34e21','#4e2032'));
  for(let i=126;i<=216;i+=15)line(i,-20,i+8,19,'#512133',9);
  const brass=grad(0,-75,0,75,'#ff9742','#fffbc2','#ffc445','#8a3023','#ffe56b');
  path([-80,-58,-62,-75,59,-75,75,-56,75,53,54,75,-62,75,-80,57],brass);
  path([-68,-48,-51,-65,51,-65,64,-49,64,49,51,63,-53,63,-68,49],grad(0,-66,0,65,'#b3f0fa','#5f699e','#2a2648','#130e29','#e78760'));
  path([-49,0,0,-52,49,0,0,52],brass);
  path([-32,0,0,-37,32,0,0,37],grad(0,-37,0,37,'#ddffff','#14f7ff','#1c5cd2'));
  path([-32,0,0,-37,-7,1],'#fff8');
  for(let x of [-47,46])for(let y of [-43,43])dot(x,y,5,'#ffe391');
 });
 glow(291,188,114,'#fff36b');sparkle(286,187,47+float*7,'#fff');
 for(let i=0;i<72;i++){
  let a=random(-3.15,.02),r=random(41,371)+tilt*17;
  let x=Math.cos(a),y=Math.sin(a);
  line(286+x*r,191+y*r,286+x*(r+random(4,39)),191+y*(r+17),i%2?'#fff3ad':'#ffbb22',random(1,4))
 }

 }else if(id==='strikers'){
  sky('#284ec8','#55bdfa','#f8db93');
  glow(143,95,150,'#ffeca4cf');
  path([-20,91,195,130,353,130,620,69,620,221,-20,221],'#143883');
  for(let i=0;i<720;i++){
   const x=random(-20,620),y=random(149-Math.abs(x-260)*.145,198);
   dot(x,y,random(1,4),['#8ebeff','#fd9b81','#fffbc7','#2145ab'][i%4])
  }
  for(let k=0;k<2;k++)place(k?521:82,61,.9,k?-.23:.23,()=>{
   rect(-6,4,12,78,'#243d77');rect(-55,-21,110,42,'#1a2960');
   for(let i=0;i<7;i++)for(let j=0;j<2;j++)rect(i*15-50,j*18-16,11,14,'#fffee6')
  });
  rect(-50,197,700,150,grad(0,197,0,320,'#7eea85','#00a37b','#057165'));
  for(let i=-4;i<5;i+=2)path([300+i*64,197,364+i*64,197,493+i*193,338,300+i*193,338],'#e3ff9b36');
  path([361,226,361,119,581,119,581,226],'#fff9ce',9);
  for(let i=1;i<14;i++)line(361+i*16,119,361+i*16,226,'#fff9',1.7);
  for(let i=1;i<7;i++)line(361,119+i*15,581,119+i*15,'#fff9',1.7);
  ell(288,296,107,24,'#04373678');
  for(let i=0;i<12;i++){
   const y=random(125,231);path([174,y,3+random(0,44),y+54,206,y+11],i%2?'#e3ffffba':'#faff769e')
  }
  place(290+float*10,143+tilt*17,1,-.4+time*.48,()=>{
   dot(0,0,123,'#182450');dot(0,0,118,grad(-100,-84,40,117,'#ffffff','#e1f7ff','#9dbbe2','#5782b7'));
   for(let j=0;j<5;j++)place(0,0,1,j*Math.PI*.4,()=>{
    path([-34,-100,0,-72,34,-100,20,-113,0,-117,-20,-113],'#172252');
    line(0,-72,0,-45,'#172252',5);
    path([34,-100,60,-82,76,-41,84,-31],'#35437488',2.5)
   });
   path([0,-48,46,-15,29,40,-29,40,-46,-15],'#172252');
   ell(-35,-59,47,16,'#ffffff88',-.6)
  });
  sparkle(418,58,22,'#fffef4')
 }else if(id==='rally'){
  sky('#0e84ac','#4ecdb5','#116579');
  place(325,178,1,-.19,()=>{
   rect(-313,-186,643,354,grad(0,-175,0,152,'#4752c0','#477afb','#2e59b9'));
   for(const x of [-252,252])rect(x,-186,9,372,'#d7fcfc');
   rect(-252,-39,502,9,'#d7fcfc');rect(-252,95,502,9,'#d7fcfc')
  });
  ell(314,274,185,28,'#0c20604d',-.23);
  place(342,133+float*6,1,.62+tilt*.14,()=>{
   rect(-16,93,32,231,'#13285d');rect(-13,93,13,233,'#f0faf1');
   rect(-22,160,44,172,'#fe6a45');
   for(let j=0;j<8;j++)line(-21,171+j*19,21,181+j*19,'#8c203a',3);
   for(const k of [-1,1])line(k*67,62,0,155,'#131c51',14);
   ell(0,0,107,140,'#102052');ell(0,0,100,133,grad(0,-129,0,139,'#ffea94','#ff8244','#f84463'));
   ell(0,0,84,119,'#2f539e');ell(0,0,80,114,'#213577');
   for(let i=-7;i<=7;i++){
    const ds=Math.sqrt(1-(i/8)**2);
    line(i*10,-113*ds,i*10,113*ds,'#dff4ffad',2);
    line(-80*ds,14*i,80*ds,14*i,'#dff4ffad',2)
   }
  });
  place(198+float*23,132-tilt*11,1,.4+time*1.12,()=>{
   dot(0,4,74,'#16266088');dot(0,0,72,grad(-16,-44,26,72,'#faff94','#ddf734','#91bd00'));
   for(const d of [-1,1]){
    c.strokeStyle='#ffffe6';c.lineWidth=9;c.beginPath();c.moveTo(d*40,-57);c.bezierCurveTo(d*66,-5,d*8,-12,d*27,66);c.stroke()
   }
  });
  sparkle(419,75,21,'#fff')
 }else if(id==='boxer'){
  sky('#2d124d','#73214b','#f02b58');
  glow(303,132,251,'#f98360');
  for(let i=0;i<30;i++)place(300,137,1,i*.211,()=>path([0,0,-32,-366,40,-366],i%2?'#ffdf664e':'#59007438'));
  for(const x of [33,468])for(let i=0;i<6;i++)for(let j=0;j<2;j++)rect(x+i*18,25+j*16,13,12,'#fff5d9');
  for(let i=0;i<3;i++)line(-30,135+i*71,620,125+i*71,i%2?'#ff4867':'#ecd3ff',11);
  const box=(x,y,d,light,medium,shadow)=>place(x,y,1,d*(.91+tilt*.13),()=>{
   const rounded=(a,b,w,h,r,color)=>rr(c,a,b,w,h,r,color);
   rounded(-72,28,144,90,24,'#211743');rounded(-64,33,128,76,19,shadow);
   rounded(-62,64,124,28,8,'#fdf2dd');rounded(-92,-117,184,195,70,'#211743');
   rounded(-84,-109,168,177,61,shadow);rounded(-81,-108,158,138,56,medium);
   ell(-24,-77,36,15,light,-.32);
   rounded(d===1?-99:36,-42,66,91,30,'#211743');rounded(d===1?-92:43,-36,52,76,24,shadow);
   rounded(d===1?-91:44,-35,46,58,22,medium)
  });
  box(173+float*21,186,1,'#effaff','#42befd','#1762ce');
  box(427-float*21,186,-1,'#ffd9c0','#ff5357','#bf164d');
  sparkle(300,120,46+tilt*11,'#fff888');sparkle(300,120,26+float*7,'#fff')
 }else if(id==='pinball'){
  sky('#0b0c35','#391651','#191447');glow(424,34,420,'#5657ff80');
  c.lineCap='round';
  place(300,160,1,-.19,()=>{
   for(let i=-340;i<420;i+=43){
    line(i,-240,i,262,'#a687ff24',2);line(-380,i,380,i,'#a687ff24',2)
   }
   for(let side of [-1,1]){
    const polygon=[side*335,-198,side*230,-99,side*244,77,side*136,165];
    path(polygon,'#300d46',36);path(polygon,'#ff4da8',20);path(polygon,'#ffb9d9',5)
   }
   for(const [x,y,h] of [[-103,-92,'#5cfbfd'],[102,-69,'#fff680'],[-192,44,'#ff57c8']]){
    dot(x,y+13,60,'#070721');glow(x,y,94,h+'70');dot(x,y,57,h);
    dot(x,y,50,grad(x,y-50,x,y+50,'#f7feff',h,'#28417d'));dot(x,y,42,'#151536');
    dot(x,y,35,grad(x,y-31,x,y+34,h,'#6433a8','#30175d'));sparkle(x,y,23,h)
   }
   place(165,124,1,-.45+.19*float,()=>{
    line(-146,0,0,0,'#20143f',59);line(-146,0,0,0,'#71f4ff',48);
    line(-146,0,0,0,'#4174e9',27);dot(0,0,14,'#effdff')
   });
   const bx=23+float*18,by=22-tilt*43;
   path([bx-43,by+12,bx-216,by+198,bx-146,by+192,bx+11,by+42],grad(bx,by,bx-140,by+186,'#c6fff8','#17c4ff88','#136bff00'));
   const metal=c.createRadialGradient(bx-22,by-29,0,bx,by,56);
   ['#ffffff','#b1edff','#7186cf','#221961','#5952ac','#9aecff'].forEach((color,i)=>metal.addColorStop(i/5,color));
   dot(bx,by,56,metal);ell(bx-20,by-25,19,11,'white',-.65);
   sparkle(bx+35,by+35,19,'white')
  })
 }else if(id==='curling'){
  sky('#1c789c','#a7ecff','#eaffff');
  place(307,157,1,-.19,()=>{
   for(const [r,col] of [[295,'#2375ce'],[224,'#f4feff'],[159,'#ee3851'],[71,'white']])ell(-50,-30,r,r*.71,col);
   line(-50,-250,-50,225,'#14519f50',3);line(-390,-30,368,-30,'#14519f50',3);
   for(let i=0;i<48;i++){const x=random(-405,360),y=random(-249,280);line(x,y,x+120,y-19,'#fff4',2)}
   for(const [x,y,s,a,col,shade] of [[102,-62,.67,.44,'#ff4d4a','#9f1823'],[-33+float*19,26-tilt*8,1.1,.12,'#38ecff','#0067bb']]){
    place(x,y,s,a,()=>{
     ell(0,36,136,65,'#051e514d');ell(0,20,120,60,'#0a1d37');rect(-120,-25,240,48,'#345775');
     ell(0,-25,120,60,grad(0,-85,0,34,'#d3f0fa','#fff','#85abc8'));
     ell(0,-25,92,44,'#203451');ell(0,-36,90,44,shade);
     ell(0,-41,88,40,grad(0,-76,0,0,'#ecfcff',col,shade));
     c.lineJoin='round';c.lineCap='round';
     path([-53,-45,-58,-80,50,-80],shade,29);path([-53,-52,-58,-90,50,-90],col,23);line(-52,-97,47,-97,'#ffffffa1',5)
    })
   }
  })
 }else if(id==='links'){
  sky('#0a1337','#362875','#602570');glow(340,169,349,'#348cfe89');stars(160);
  place(300,157,1,.045*tilt,()=>{
   const nodes=[[-184,47],[-105,-91],[58,-68],[173,56],[-18,105]];
   for(let j=0;j<3;j++)ell(0,0,239+j*41,169+j*38,'#94c7ff0a',-.2);
   for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,0],[1,4],[1,3],[2,4]]){
    const color=(a===1&&b===3)||(a===2&&b===4)?'#ff628b':'#6bf6ff';
    line(...nodes[a],...nodes[b],color+'38',14);line(...nodes[a],...nodes[b],color,6)
   }
   nodes.forEach(([x,y],i)=>{
    const color=i===0?'#ffe171':'#64ffff';
    glow(x,y,66,color+'a3');dot(x,y,32,color);dot(x,y,28,'#151653');sparkle(x,y,20+3*float,color);dot(x,y,6,'white')
   });
   sparkle(20,6,16+5*float,'#ffb6c0')
  })
 }else
 if(id==='bike'){
  sky('#006dc9','#47caff','#ffee9d');dot(443,91,74,'#fffadd');
  for(let j=-1;j<6;j++){
   let X=130*j-tilt*8,Y=174+45*Math.cos(2*j);
   path([X-135,330,X-40,Y+42,X,Y,X+90,Y+58,X+150,330],'#3484bc');
   path([X-32,Y+34,X,Y,X+61,Y+39,X+16,Y+23,X,Y+36],'#d8faff')
  }
  for(let j=0;j<22;j++){
   const X=30*j-tilt*19,Y=238+Math.sin(j)*31;
   path([X-48,340,X,Y,X+48,340],'#205276')
  }
  path([-20,310,153,242,277,364,655,209,655,366,-20,366],'#8a3e37');
  path([-20,310,153,242,277,364,655,209],'#ffbf41',12);
  for(let i=0;i<30;i++)dot(random(65,250),random(200,261),random(2,8),'#ffdc7fdb');
  place(315,222+float*8,2.28,-.41+tilt*.14,()=>xDirtBike(c,time*11,.34))
 }else if(id==='surf'){
  sky('#2a79ea','#73f4ff','#fff4a8');dot(412,69,55,'#fffadd');
  for(let k=0;k<3;k++){
   let X=154+k*224;
   path([X-165,137,X-71,96,X-12,48+k*15,X+43,66+k*14,X+135,141],'#0d788e');
   path([X-71,96,X-12,48+k*15,X+43,66+k*14,X+53,104,X+26,84],'#1cb894')
  }
  rect(-60,126,760,280,grad(0,126,0,320,'#8bf5ff','#01c6d2','#0b5cf0'));
  for(let j=0;j<42;j++){
   let X=random(-20,630),Y=random(132,310);
   line(X,Y,X+(X-300)*.43,Y+random(1,18),'#ffffff70',random(2,6))
  }
  place(126,172,1.01,-.21,()=>xSki(c,'#ffdf23',.26,2*float));
  for(let k=0;k<78;k++){
   let X=random(-210,194),Y=237+random(-51,102);
   dot(361+X,Y,random(2,22),'#dfffffcb')
  }
  place(355,217+float*7,2.17,.14+tilt*.12,()=>xSki(c,'#ff5327',.58,2*float))
 }else if(id==='vault'){
  sky('#382571','#df5c96','#febe79');stars(83);dot(297,164,97,'#fff2bd');
  for(let j=0;j<7;j++){
   let X=j*106-45,Y=198+52*Math.sin(j*4);rect(X,Y,108,220,'#713f82');
   path([X-29,Y,X+54,Y-65,X+129,Y],'#63367d');
   for(let i=0;i<5;i++)rect(X+5+20*i,Y+6,11,109,'#412d6a')
  }
  for(let [X,Y]of [[-15,230],[388,172]]){
   rect(X,Y,241,181,'#2a1d50');
   for(let k=0;k<4;k++)for(let i=0;i<4;i++)rect(X+2+i*59,Y+2+k*43,56,39,'#423065');
   rect(X,Y,241,17,'#f58542');rect(X,Y,241,6,'#ffe89b')
  }
  const {star}=motionArt(c);
  place(455,103+float*8,1,time,()=>{glow(0,0,70,'#ffcd5199');star(0,0,46,'#fff5a4');dot(0,0,19,'#ff9920')});
  place(288,241+tilt*18,4.13,-.13,()=>xExplorer(c,time,true))
 }else if(id==='gridiron'){
  // Friday night lights. The comet insignia is shared by the helmet and pads.
  sky('#0a163b','#1553ae','#f77c69','#ffa046');
  rect(-1200,400,2800,1000,'#0b1c42');
  glow(359,113,350,'#31cafbc0');glow(454,197,225,'#ffc065cc');
  stars(96);
  for(let j=0;j<65;j++){
   const x=random(-850,840),y=random(55,228),z=random(33,200);
   path([x,y,x+z,y-z*.18,x+z*.58,y-z*.08],j%2?'#fff3df55':'#52eeff77')
  }
  for(const side of [-1,1]){
   const a=side===1?514:112,b=side===1?69:102;
   place(a,b,1,-side*.2,()=>{
    rect(-4,3,8,139,'#203257');rect(-1,1,4,140,'#9aafd4');
    rect(-55,-25,110,51,'#4d79ac');rect(-54,-21,108,39,'#bcdaf8');
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)dot(i*12-48,j*12-13,5,'#faffff');
    glow(0,0,106,'#f1faffca');glow(0,0,69,'#e9ffffdc');
    sparkle(-24+side*12,-13,21+float*4,'#ffffff')
   })
  }
  for(let i=0;i<30;i++){
   const x=i*50-350,y=180-Math.abs(x-300)*.12;
   rect(x,y,49,125,'#202750');
   for(let j=0;j<9;j++)rect(x+random(4,45),y+random(8,45),3,4,'#ffc286')
  }
  for(let i=0;i<3;i++){
   const z=231+i*36;
   path([-520,z-192,300,z,1010,z-142,980,460,-520,460],'#0b1c42');
   path([-520,z-192,300,z,1010,z-142],i===0?'#ffc685':'#3e88c9',5);
   for(let j=0;j<465;j++){
    const x=random(-240,790),y=z-Math.abs(x-300)*(x<300?.233:.2)+random(4,30);
    rect(x,y,random(1,6),random(1,5),['#6e92ba','#f4b992','#3dabf7','#effbfa','#193468'][j%5])
   }
  }
  glow(197,231,138,'#ffb7639e');
  for(let j=0;j<27;j++){
   const x=random(-190,250),y=random(170,396),z=random(80,350);
   path([x,y,x+z,y-z*.22,x+z,y-z*.22+random(2,8)],j%2?'#13bbffbc':'#1153abcc')
  }
  place(wide?310:288,wide?8:12+float*6,wide&&ratio<1.96?1.24:wide?1.06:1.05,-.065+tilt*.023,()=>{
   const ink='#081a3d',rim='#64dcff',ice='#eefbff',dark='#112963';
   const poly=(color,...p)=>path(p,color);
   const stroke=(color,n,...p)=>path(p,color,n);
   // Far arm, glove and jersey silhouette.
   poly(ink,14,119,79,125,125,204,166,189,189,171,228,179,236,200,211,232,128,275,72,279,-21,235);
   poly('#8c3c24',80,187,123,221,173,194,200,226,113,262,73,240);
   poly('#ed9156',92,188,121,213,171,190,173,198,118,229,88,209);
   poly('#c5eeff',157,189,180,170,205,159,229,168,228,182,204,190,229,187,221,201,184,219,162,211);
   poly('#5e87be',181,201,206,183,225,178,219,188,201,194,211,202,192,218,176,216);
   poly('#0e4aaa',148,194,164,185,191,220,169,233);
   poly(ice,150,190,162,184,181,207,155,196);
   poly('#07378a',-171,359,-74,280,-102,171,-19,104,76,110,112,159,104,219,64,262,20,346);
   poly(grad(20,130,71,307,'#26d9ff','#1278e5','#123691'),-149,314,-85,254,-115,161,-38,108,61,117,100,174,83,221,38,269,21,316);
   poly('#002d78',-118,320,-59,247,-51,164,1,157,7,200,-29,265,30,267,-6,291,41,286,12,310);
   poly('#47d6ff',-33,143,14,116,72,121,86,141,19,131,5,155);
   poly('#072a73',12,109,31,158,78,152,74,115);
   poly('#0b1732',20,108,38,145,70,141,64,105);
   poly('#0b2b66',11,173,85,166,85,189,37,260,4,260,51,193,5,198);
   poly(ice,9,168,82,162,82,184,33,254,5,254,52,185,5,190);
   poly('#a2dcff',9,247,78,177,77,184,33,254,5,254);
   // Helmet, smoked visor and protective cage.
   ell(38,71,78,69,ink,.07);
   ell(36,66,73,64,grad(0,10,52,123,'#f5ffff','#b6e0fc','#5088b5'),-.05);
   ell(24,49,55,40,'#edfdff',-.34);
   poly(ink,66,8,91,18,109,42,113,64,105,67,88,31);
   poly('#0872d5',52,2,73,9,94,32,107,57,93,53,79,27);
   poly(ice,-28,61,-16,24,11,6,50,3,3,20);
   poly(ink,33,62,110,48,118,71,106,98,82,118,50,113,34,90);
   poly('#32709e',40,59,115,44,120,54,44,66);
   poly('#104bb5',43,69,109,57,98,72,59,80);
   poly('#36deff',46,69,80,63,65,74,58,76);
   poly('#ff9758',82,62,108,58,103,66,74,72);
   poly('#b86031',56,86,94,79,108,90,102,100,115,102,95,129,77,124,61,110);
   poly('#ffa167',89,82,97,81,106,91,91,91);
   poly('#783024',86,106,112,100,96,121,73,112);
   ell(22,85,21,25,'#2151a0');ell(22,82,19,22,ice);ell(24,85,10,12,'#9cc2de');dot(25,85,6,'#244a77');
   poly('#075ad0',-26,43,-1,52,-8,45,28,49,18,60,-20,72,-1,61);
   sparkle(21,51,9,'#0fd3f9');
   c.lineJoin='round';
   for(const [col,n,dy] of [[ink,9,1],[rim,4,0]]){
    stroke(col,n,27,97+dy,49,108+dy,119,97+dy,122,77+dy,110,74+dy);
    stroke(col,n,47,108+dy,73,135+dy,116,125+dy,120,96+dy);
    stroke(col,n,82,84+dy,88,130+dy)
   }
   poly(ice,51,106,79,131,94,128,92,137,74,142,50,118);
   // Near sleeve, custom shoulder stripe and football.
   poly(ink,-179,238,-176,182,-139,136,-94,111,-36,110,3,131,10,178,-17,218,-85,257);
   poly(grad(-124,117,-56,217,'#6beaff','#1ca6fb','#1051bc'),-177,217,-165,172,-133,137,-89,115,-38,115,-6,136,-5,176,-40,212,-110,229);
   poly(rim,-172,201,-164,172,-127,135,-79,116,-43,117,-91,127,-133,153);
   poly('#022e8d',-167,213,-137,184,-91,156,-44,149,-18,164,-27,208,-103,251);
   poly(ice,-167,193,-138,165,-93,141,-56,137,-38,145,-88,153,-136,177,-170,209);
   poly('#ffad39',-172,217,-128,182,-71,158,-54,162,-110,188,-171,229);
   poly(ink,-184,214,-120,188,-63,193,-14,271,-81,308,-177,291,-198,266);
   poly('#b34b27',-179,217,-124,194,-60,210,-51,275,-111,297,-168,286,-192,261);
   poly('#ec8849',-178,216,-123,197,-79,210,-119,210,-162,225,-186,251);
   place(-77,232,.96,-.56,()=>{
    const shape=()=>{c.beginPath();c.moveTo(-91,0);c.bezierCurveTo(-48,-64,43,-64,91,0);c.bezierCurveTo(49,65,-46,65,-91,0);c.closePath()};
    shape();c.fillStyle=grad(0,-43,0,48,'#ff9d56','#d9541d','#752526');c.fill();c.strokeStyle=ink;c.lineWidth=6;c.stroke();
    c.clip();stroke('#732b21',3,-90,-1,0,4,95,0);
    for(const j of [-1,1])stroke('#ffead4',10,j*54,-43,j*63,0,j*55,40);
    line(-36,-10,33,-11,ink,6);line(-34,-11,33,-12,ice,3);
    for(let j=-3;j<=3;j++)line(j*9,-17,j*9,-6,ice,3.5)
   });
   poly(ink,-172,270,-137,257,-95,254,-67,228,-29,218,-18,231,-33,239,-3,239,2,259,-26,291,-112,317,-168,301);
   poly(ice,-142,264,-102,258,-69,234,-40,224,-30,230,-60,251,-21,244,-9,251,-27,278,-61,292,-127,303);
   poly('#86bce4',-97,284,-60,264,-12,250,-29,281,-67,293,-126,304);
   stroke('#205c93',3,-20,260,-47,274,-68,279);
   poly('#0063d7',-159,264,-128,259,-104,304,-132,312);
   poly(rim,-152,265,-141,262,-117,307,-124,308);
   sparkle(-12,26,10,ice)
  });
  for(let j=0;j<45;j++){
   const x=random(-30,610),y=random(40,330);
   if(x>175&&x<420)continue;
   path([x,y,x+random(6,27),y-7,x+10,y+3],j%2?'#ffda77':'#8ee4ff')
  }
  if(wide&&ratio<2.1)rect(-1000,298,2500,600,grad(0,298,0,466,'#0a193d00','#0a193d'));
 }else if(id==='drift'){
  sky('#0a0b27','#21164d','#37257a','#18164d');
  glow(400,230,470,'#662bffd0');glow(140,252,280,'#f344b775');
  for(let i=0;i<115;i++){
   let x=random(-400,1060),y=random(0,160)-.35*(x-600);
   place(x,y,1,-.35,()=>{c.scale(1,.3);glow(0,0,random(20,180),i%3?'#9378ff15':'#fd559d1a')});
  }
  stars(570,1060,420);
  for(let i=0;i<75;i++){let x=random(-350,850),y=random(0,350),l=random(8,125);line(x,y,x+l,y-l*.32,i%3?'#bdc4ff50':'#74e6ff77',random(.45,1.5))}
  // The ring of light along the limb of the gas giant.
  place(582,261,1,-.36,()=>{
   glow(0,0,405,'#4c8cff');glow(-155,-175,141,'#d056ff99');
   dot(0,0,243,grad(-220,-200,190,-50,'#ffd5ff','#aae4ff','#5272ff'));
   dot(0,0,240,grad(-80,-240,40,45,'#98dfff','#637aff','#5630b4','#271565','#111037'));
   c.save();c.clip();
   for(let i=0;i<88;i++){
    const y=random(-245,160);
    c.beginPath();c.moveTo(-295,y+60);c.quadraticCurveTo(-70,y-48,290,y+17);
    c.quadraticCurveTo(-15,y-30+random(0,20),-295,y+60);
    c.fillStyle=['#59b3ff24','#272ea725','#c097ff1f','#060f4b18'][i%4];c.fill()
   }
   glow(-212,-107,190,'#f48bffbb');glow(55,-242,120,'#42e3ff66');
   c.restore();
  });
  glow(409,94,85,'#ffe5ff99');
  dot(68,57,23,'#e6befe');dot(66,59,22.6,grad(86,40,60,70,'#9288ff','#5438ab','#27205e'));
  function rock(x,y,s,a,lit){
   place(x,y,s,a,()=>{
    const p=[[-51,-6],[-35,-38],[-3,-49],[29,-34],[49,-13],[43,20],[14,46],[-20,39],[-47,23]];
    const colors=lit?['#705bcc','#413b86','#363477','#252057','#161641','#121339','#201945','#453285','#8969de']:['#332969','#282458','#292056','#171538','#0d102d','#100e2b','#171133','#201640','#2e1d5c'];
    for(let i=0;i<9;i++)path([...p[i],...p[(i+1)%9],-12,-7],colors[i]);
    path([-35,-38,3,-22,29,-34,-3,-49],lit?'#9273e8':'#503389');
    path([-51,-6,-31,-33,-3,-49,-35,-38],lit?'#e3c8ff':'#9d65de');
    path([49,-13,15,1,14,46,43,20],lit?'#191742':'#0b0c29');
    path([-47,23,-12,-7,-23,15,14,46,-20,39],'#141338bb');
    path([-51,-6,-42,15,-20,39,-47,23],lit?'#6464d0':'#3d347d');
    path([-3,-49,23,-31,49,-13,29,-34],lit?'#c5baff':'#8251bc');
   })
  }
  for(let i=0;i<42;i++)rock(random(-400,730),random(-20,360),random(.024,.15),random(-4,5),i%3);
  rock(-64,131,.55,1,1);rock(151,24,.24,1,1);rock(400,293,.38,.8,1);rock(522,198,.48,-.7,1);
  rock(30,329,1.08,1,0);rock(600,311,1.55,-.65,0);rock(693,62,.81,-.9,0);rock(469,28,.25,-.56,1);
  function ship(){
   // Engine wakes
   for(const [x,y,k] of [[-92,-32,.51],[-82,0,.77],[-118,30,.64]]){
    place(x,y,k,0,()=>{
     c.scale(1,.8);
     for(let i=0;i<15;i++){const t=random(-28,28);line(-random(130,690),t,-16,t*.45,i%2?'#4fdfff66':'#e07ffa66',random(.75,2))}
     path([1,-31,-560,1,1,31],grad(-485,0,0,0,'#705aff00','#286effaa','#007aff','#00ecff'));
     path([2,-18,-410,1,2,18],grad(-390,0,0,0,'#008cff00','#24ddffbe','#bcffff'));
     path([3,-11,-216,0,3,11],'#f7ffff');glow(-26,0,69,'#26edff');
    });
   }
   const p=(s,color)=>path(s,color);
   // Far wing, turbine housing and central keel
   p([-10,-6,-82,-80,-150,-99,-121,-43,-46,-5],'#191b45');
   p([-10,-15,-86,-79,-150,-99,-77,-26],'#d1e3ff');
   p([-81,-77,-143,-95,-127,-79,-69,-65],'#5990ee');
   p([-122,-90,-107,-86,-51,-42,-71,-52],'#2194dc');
   p([-94,-51,-33,-47,51,-16,-61,1,-99,-19],'#161637');
   p([-94,-51,-35,-48,23,-21,-58,-25,-102,-41],'#aac5ff');
   p([-102,-41,-59,-40,-19,-30,-93,-29],'#424887');
   p([-101,-40,-94,-38,-93,-24,-100,-24],'#4feaff');
   p([-24,-11,-145,-52,-120,-21,-47,4],'#6971b1');
   p([-145,-52,-96,-39,-52,-20,-112,-36],'#eff8ff');
   p([-99,-23,-19,-31,52,-22,190,3,67,27,-37,42,-93,21],'#0a1132');
   p([-95,-20,-48,-18,45,-7,-28,28,-92,12],'#485499');
   p([-94,-12,-77,-9,-80,13,-95,9],'#5dd6ff');
   p([-94,-8,-88,-8,-89,7,-95,6],'#e6ffff');
   p([-65,-10,43,-35,111,-17,199,1,78,8,-22,11],grad(50,-36,50,15,'#ffffff','#e7f0ff','#8cadff'));
   p([199,1,140,12,33,26,-2,12,72,4],'#414782');
   p([199,1,54,22,4,14,28,25,133,16],'#161d42');
   p([198,1,109,-1,92,-12],'#ffffff');
   p([198,1,66,6,40,12,135,8],'#65cdff');
   p([151,-3,198,1,166,4,139,2],'#272655');
   p([42,-32,73,-24,125,-8,96,-12,71,-19],'#929ddb');
   // Tinted canopy with an offset reflection
   p([-21,-19,19,-38,50,-37,95,-16,102,-10,50,-1,7,-4],'#202855');
   p([-12,-19,21,-36,48,-35,85,-17,52,-6,11,-8],grad(28,-36,34,-7,'#adf6ff','#18bffb','#1459a2','#192974'));
   p([12,-26,27,-35,47,-34,70,-23,48,-29],'#b5fbff');
   p([15,-33,21,-36,0,-19,14,-9,7,-9,-5,-19],'#354584');
   p([92,-15,104,-10,28,4,-15,-1,53,-3],'#f1fbff');
   // Near wing and engine. Swept surfaces share edges to preserve the silhouette.
   p([66,13,-28,79,-167,110,-152,93,-88,19,-43,6],'#101434');
   p([66,13,-38,72,-164,107,-89,19,-30,12],grad(-70,16,-25,85,'#7592ec','#e8f4ff','#95aafe'));
   p([48,21,-37,73,-155,103,-48,55],'#eef6ff');
   p([9,26,-49,67,-70,73,-23,35],'#118edc');
   p([-76,83,-134,96,-98,69,-49,60],'#5267ba');
   p([-167,110,-151,94,-105,94,-107,99],'#252c64');
   p([-123,22,-36,9,29,19,-33,47,-115,56,-132,42],'#111632');
   p([-132,23,-61,7,34,16,-52,32,-112,38],'#a4baff');
   p([-113,38,-49,29,34,16,-37,41,-103,51],'#454f99');
   p([-115,39,-105,38,-106,48,-115,49],'#30c9fe');
   p([-132,23,-116,35,-115,50,-131,43],'#2fe8ff');
   p([-132,25,-125,30,-124,44,-132,42],'#e3ffff');
   p([-114,18,-153,-22,-133,-17,-36,20,-86,28],'#f2f6ff');
   p([-153,-22,-94,13,-36,20,-86,28,-114,18],'#6879c0');
   p([-153,-22,-132,-16,-90,1,-131,-9],'#2bcafa');
   for(let i=0;i<5;i++)line(-73+i*8,37-i*1.1,-77+i*8,43-i*1.1,'#142354',4);
   for(let i=0;i<3;i++)line(80+i*9,10-i*.7,76+i*9,14-i*.7,'#b1f6ff',3);
   line(-96,88,-45,72,'#fff',2);line(121,-4,180,0,'#fff',1.5);
   glow(-126,37,27,'#26dfff');glow(-99,-31,15,'#3af6ff')
  }
  if(wide){
   // Keep the fighter on its own transparent layer. Moving it never repaints the entire sky.
   const skyContext=c,plane=$('#flight');plane.width=W;plane.height=H;
   c=plane.getContext('2d');c.setTransform(skyContext.getTransform());
   place(290,147,1.1,-.31,ship);c=skyContext
  }else place(284+tilt*6,148+float*9,1.01,-.31+tilt*.032,ship);
  if(wide){rock(-111,303,1.26,.44,0);rock(638,356,1.8,-.4,0)}
 }else if(id==='slope'||id==='pulse'){
  const slope=id==='slope';
  sky(...(slope?['#070e39','#18297b','#764bde','#ec6eda','#241260']:['#190c48','#5120aa','#a83fda','#ff69bd']));
  stars(138);glow(363,165,162,slope?'#51cdff99':'#fc6dccaa');
  const sun=grad(0,63,0,188,'#ffefac','#ff8e99','#ff47b5');
  c.save();dot(slope?334:407,139,slope?73:88,sun);c.clip();
  for(let i=0;i<10;i++)rect(220,119+i*10,340,i*.62+.8,slope?'#44359e':'#a13ccb');c.restore();
  for(let j=0;j<3;j++){
   for(let x=-400;x<1100;x+=random(16,40)){
    const y=random(115,201)+j*23-75*Math.min(1,Math.abs(x-320)/250);
    if(slope){
     const w=random(19,42);rect(x,y,w,340,['#3e3298','#221f65','#0b113e'][j]);
     if(random()<.3)rect(x+w/2,y-random(6,32),2,40,'#4d51b1');
     for(let a=5;a<w-4;a+=7)for(let b=7;b<275-y;b+=10)if(random()<.32)rect(x+a,y+b,3,4,random()<.5?'#59ddf4aa':'#a279fb99');
    }else{
     path([x-86,y+125,x,y,x+100,y+140],['#8a3bc1','#54289b','#30186c'][j]);
     path([x-25,y+36,x,y,x+30,y+42,x+5,y+23],['#d55acd','#9645bf','#582c98'][j]);
    }
   }
  }
  if(slope){
   const track=(x,w,y,X,W,Y)=>{
    path([x-w,y,x+w,y,X+W,Y,X-W,Y],grad(x,y,X,Y,'#1656bb','#1830a2','#260e68'));
    for(let i=-5;i<=5;i++)line(x+w*i/5,y,X+W*i/5,Y,'#35ccff',1.8);
    for(let i=0;i<=10;i++){let m=(i/10)**2;const cx=x+(X-x)*m,hw=w+(W-w)*m;line(cx-hw,y+(Y-y)*m,cx+hw,y+(Y-y)*m,'#34beff',1.8)}
    for(let i of [-1,1]){line(x+i*w,y,X+i*W,Y,'#24adff',8);line(x+i*w,y,X+i*W,Y,'#aafcff',3)}
   };
   track(332,18,144,409,85,202);track(409,85,202,171,369,361);if(wide)track(171,369,361,-155,756,579);
   for(const [x,y,w] of [[391,174,18],[443,213,36],[146,258,67]]){
    path([x,y,x+w,y,x+w,y-w,x,y-w],'#ff2568');path([x,y-w,x+w*.4,y-w*1.25,x+w*1.4,y-w*1.25,x+w,y-w],'#ff87aa');
    path([x+w,y,x+w*1.4,y-w*.25,x+w*1.4,y-w*1.25,x+w,y-w],'#be1160');
    rr(c,x+2,y-w+2,w-4,w-4,2,null,'#ffd5d6',2)
   }
   c.save();c.translate(tilt*20,-9*Math.abs(float));ell(286,277,75,17,'#040c5399');glow(294,217,106,'#18edff9f');
   const ball=c.createRadialGradient(266,175,3,292,209,66);
   ['#efffff','#35efff','#008cff','#0734ae','#092779','#65f7ff'].forEach((col,i)=>ball.addColorStop([0,.24,.51,.75,.9,1][i],col));
   dot(292,209,66,ball);ell(266,175,20,8,'#ffffffae',-.56);
   c.restore();
   for(let i=0;i<24;i++){let x=random(-10,620),y=random(160,325);if(Math.abs(x-300)>165)line(x,y,x+(x-315)*.32,y+(y-150)*.48,'#8cffff88',random(1,4))}
  }else{
   rect(-600,249,2000,520,'#231353');rect(-600,245,2000,7,'#ffc1ff');
   for(let i=-16;i<31;i++)line(i*35,253,i*35,615,'#784bbc',2);for(let i=0;i<15;i++)line(-20,255+i*25,700,255+i*25,'#784bbc',2)
   for(let i=0;i<4;i++){const x=329+i*51;path([x,244,x+25,174,x+52,244],'#ff3777');path([x+25,174,x+25,244,x+52,244],'#9c155d');path([x,244,x+25,174,x+52,244],'#ffccd7',4)}
   for(let i=0;i<28;i++){let x=random(4,230);rect(x,125+(231-x)*.53+random(-31,25),random(5,18),random(4,11),i%2?'#89faff':'#cd92fc')}
   place(255+tilt*20,127+float*19,1,.41+time*1.75,()=>{
    glow(0,0,118,'#4ce9ff99');rr(c,-57,-57,114,114,10,'#15225d','#abffff',5);rr(c,-47,-47,94,94,7,grad(0,-42,0,49,'#7bfffb','#02ddd8','#1e87ed'));
    path([-46,43,46,-16,46,46,-46,46],'#3177dc99');
    c.rotate(.785);rr(c,-25,-25,50,50,4,'#122454','#cdffff',4);rr(c,-10,-10,20,20,1,'#90ffff')
   })
  }
 }else if(id==='snake'){
  sky('#04262b','#05342e','#032123');
  for(let x=-500;x<1200;x+=40)line(x,-320,x,700,'#0f5253',1.2);
  for(let y=-200;y<650;y+=40)line(-500,y,1200,y,'#0f5253',1.2);
  glow(245,159,262,'#09ee6640');
  const parts=[];
  for(let i=-1;i<6;i++)parts.push([i,5]);
  parts.push([5,4],[5,3],[4,3],[3,3],[3,2],[3,1]);
  for(let i=4;i<=8;i++)parts.push([i,1]);parts.push([8,2]);
  parts.forEach(([x,y],i)=>{
   const col=grad(0,0,550,0,'#088b61','#14e78a','#b8ff53');
   rr(c,11+x*53,13+y*51,51,49,12,'#032b29');rr(c,11+x*53,7+y*51,51,49,12,col);
   rr(c,19+x*53,10+y*51,33,5,3,'#ffffff42')
  });
  glow(460,143,68,'#b4ff6266');rr(c,426,107,67,66,19,'#a5ff4a');
  for(let x of [444,474]){dot(x,142,7,'#0d3934');dot(x-2,139,2,'white')}
  path([454,154,464,154,459,160],'#165336');
  c.save();c.translate(0,float*7);glow(458,242,65,'#ff174a96');line(456,226,463,198,'#c99732',6);ell(474,205,18,8,'#85f283',-.5);
  for(let j of [-1,1])ell(458+j*12,245,23,30,grad(0,215,0,270,'#ff7d79','#ff1947','#be123d'),j*.28);
  ell(436,233,4,8,'#ffdbce',.39);sparkle(400,217,8,'#ffca6c');sparkle(511,241,6,'#ffe887');c.restore();
 }else if(id==='sprint'||id==='aero'){
  const desert=id==='sprint';
  sky(...(desert?['#da594c','#ffa361','#ffe396']:['#485fee','#dc85fa','#ffad8b','#ffe89e']));
  glow(380,140,155,'#ffe1aa9a');dot(380,140,69,'#fff6b3');
  for(let i=0;i<22;i++){
   const x=random(-400,950),y=random(24,216);
   rr(c,x-40,y,random(69,175),random(4,17),6,'#fff4ce7a')
  }
  if(!desert){
   for(let j=0;j<3;j++)for(let x=-300;x<960;x+=random(35,76)){
    let y=218+j*42+Math.sin(x*.035+j)*22;
    dot(x,y,random(42,70),['#ffdfbe','#ffb39a','#ef7493'][j])
   }
   for(let [x,y] of [[61,86],[442,-28],[442,258]]){
    const w=90;let color=grad(x,0,x+w,0,'#104259','#1a9d9c','#90fff1','#37c9af','#14717e','#092e51');
    rect(x,y,w,260,color);rr(c,x-10,y-18,110,44,7,color,'#174766',5);rect(x-3,y-14,96,5,'#cfffff')
   }
   place(281+tilt*8,150+float*23,1,-.22+tilt*.16,()=>{
    for(let i=0;i<24;i++)rect(random(-115,-71),random(-19,29),random(10,49),4,'#fff3bccc');
    path([-42,-29,-88,-48,-71,6,-94,47,-24,32],'#823e49');path([-45,-21,-80,-39,-57,14,-77,35,-23,26],'#eb6651');
    ell(0,0,78,54,'#642e57');ell(2,-1,73,49,grad(0,-50,0,49,'#fffcb0','#ffc832','#ff8c14','#df441d'));
    dot(22,-7,33,'#824541');dot(22,-7,29,'#fffad9');dot(22,-7,23,grad(0,-23,0,19,'#25e9ff','#248bcd','#223463'));
    ell(14,-17,9,4,'#ceffff',-.7);
    path([-2,10,-75,10,-92,25,-53,46,-23,42],'#984c48');path([-6,13,-87,17,-60,37,-26,36],'#fff4df');path([-6,13,-59,31,-84,21,-60,37,-26,36],'#acc4ec');
   });sparkle(372,87,19,'#fffad3');sparkle(219,76,8,'#fff');
  }else{
   for(let j=0;j<2;j++)for(let x=-260;x<1000;x+=random(80,135)){
    const y=random(111,173)+j*34;
    path([x-54,282,x+3,y+18,x+9,y,x+52,y,x+80,207,x+96,217,x+152,282],j?'#c5664a':'#e58a59')
   }
   rect(-400,257,1700,140,'#ad4e3e');rect(-400,256,1700,19,'#f3ae65');
   for(let i=0;i<64;i++)rect(random(-100,660),random(279,320),random(6,32),6,'#813b3799');
   for(let [x,y,s] of [[454,113,1],[125,184,.52],[519,199,.4]])place(x,y,s,0,()=>{
    rr(c,0,0,35,160,16,'#18605a');rr(c,-27,67,85,23,10,'#18605a');rr(c,-36,38,22,52,11,'#18605a');rr(c,44,22,23,67,12,'#18605a');rr(c,6,9,8,126,4,'#399577')
   });
   place(276,172-43*Math.max(0,float),1,-.08-tilt*.09,()=>{
    path([-29,-4,-115,-29,-89,7,-40,35,10,46,41,27,45,6,77,4,86,-12,84,-64,72,-78,14,-78,0,-57,0,-28],'#612b42');
    path([-30,2,-101,-21,-73,11,-28,34,10,39,34,20,36,-1,73,0,81,-15,78,-59,67,-71,16,-71,6,-51,6,-20],'#ff5427');
    path([-24,22,1,-1,34,-6,78,-11,74,-1,36,0,25,31,10,39],'#ffcc71');
    rr(c,-2,-54,84,31,12,'#20243f');rr(c,27,-53,50,24,9,'#206a92');path([29,-35,44,-52,56,-52,36,-31],'#89f0ff');
    path([-22,27,-37,67,-73,61,-71,47,-49,49,-43,18,8,33,39,62,64,55,62,43,43,44,19,22],'#c83c21');
    path([-98,-38,-59,-23,28,-19,27,-6,-52,-9,-103,-22,-88,-29],'#bc1440')
   });
   path([82,50,123,64,145,49,179,41,152,64,177,66,142,75,117,73],'#753451')
  }
 }else if(id==='penalty'){
  sky('#061d48','#105592','#1aac86','#078057');
  for(let i=0;i<1000;i++)rect(random(-5,620),random(94,164),random(2,9),3,i%3?'#d3e5ff66':'#feb53b8c');
  rect(-600,167,1600,200,grad(0,167,0,325,'#32c894','#056151'));
  for(let x=-3;x<5;x++)path([300+88*x,167,345+88*x,167,400+230*x,320,300+230*x,320],'#134d4536');
  for(let a of [-1,1])place(300+190*a,44,1,-.24*a,()=>{
   glow(0,0,116,'#9aeaff');for(let i=-4;i<5;i++)for(let j=0;j<3;j++)rect(i*16,j*11,12,8,'#fff')
  });
  for(let i=0;i<25;i++)line(95+i*17,72,95+i*17,209,'#e3ffff8c',2);
  for(let i=0;i<9;i++)line(95,72+i*17,506,72+i*17,'#fff9',2);
  path([95,209,95,72,506,72,506,209],'#fff',9);line(-30,209,660,209,'#d4fff1',5);
  for(let i=3;i>0;i--)dot(433,129,14*i,i===2?'#fff':'#ff6243');
  for(let i=0;i<19;i++){let x=random(46,250);line(x,330,x+174,179,'#eaffff80',random(1,4))}
  place(290+tilt*12,175+float*20,1,.21+time,()=>{
   dot(0,0,91,grad(-30,-62,30,88,'#fff','#f9fafd','#92b1cd','#335887'));c.save();c.clip();
   for(let i=0;i<5;i++){
    c.rotate(2*Math.PI/5);
    path([0,-35,36,-9,22,32,-22,32,-36,-9],'#102240');
    line(0,-33,0,-65,'#24395b',3);path([0,-60,-27,-74,-21,-105,22,-105,27,-74],'#162844');
    line(25,-75,62,-45,'#34455e',3)
   }
   c.restore()
  });
 }else if(id==='chess'){
  sky('#151b42','#6265aa','#1e2457');glow(320,100,222,'#e2d3ff9a');stars(58);
  for(let y=0;y<5;y++)for(let x=-7;x<7;x++){
   const a=57+14*y,b=a+14;
   path([300+x*a,169+y*35,300+(x+1)*a,169+y*35,300+(x+1)*b,204+y*35,300+x*b,204+y*35],(x+y)%2?'#272b58':'#899bd4')
  }
  for(const [x,y,s,glyph] of [[131,224,175,'♟'],[450,227,220,'♚'],[281,284,322,'♞']]){
   ell(x,y-3,s*.33,s*.056,'#1014359e');
   c.font=s+'px "DejaVu Sans",serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=5;c.strokeStyle='#222553';
   c.fillStyle=grad(x-s*.33,y,x+s*.29,y,...(s>260?['#829bcf','#fafcff','#bfcdff']:['#10152e','#444580','#0b0e29']));
   const lift=s>260?Math.abs(float)*10:0;c.strokeText(glyph,x,y-lift);c.fillText(glyph,x,y-lift)
  }
 }else if(id==='merge'){
  sky('#7a301b','#e47d32','#ffbd59');glow(320,116,247,'#fff4a56b');
  for(let i=0;i<50;i++)sparkle(random(0,600),random(0,320),random(1,8),'#fff4be77');
  for(const [x,y,n,s,a,col] of [[98,48,64,.62,-.3,'#ff7841'],[479,278,8,.76,-.25,'#fff9e3'],[453,74,32,.66,.24,'#fd8645'],[158,241,128,.92,-.24,'#ffe18d'],[319,152,1<<11,1.34,.15,'#ffbc0c']]){
   place(x,y+float*6,s,a+tilt*.075,()=>{
    rr(c,-80,-68,160,160,19,'#a8421d');rr(c,-80,-80,160,160,19,grad(0,-80,0,80,'#fff7ae',col),'#fff4b2',4);
    txt(c,n,0,3,n>999?59:73,'#a64817','center',900)
   })
  }
 }else if(id==='sweep'){
  sky('#023738','#20988a','#115255');
  place(299,163+float*5,1.1,-.18+tilt*.05,()=>{
   for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
    const x=78*i,y=78*j,n=(i+j+10)%4;
    rr(c,x-36,y-30,72,73,10,'#075254');rr(c,x-36,y-36,72,72,10,grad(0,y-37,0,y+36,...(n?['#bbf8e0','#67ccb9']:['#27bc9c','#0c927c'])));
    if(n)txt(c,n,x,y,48,['','#0865b6','#026b64','#c13955'][n],'center',900)
   }
   rr(c,-74,-74,164,164,22,'#084f52');rr(c,-74,-86,164,164,22,grad(0,-86,0,80,'#7ffff0','#28c3b2'),'#c2ffec',4);
   rr(c,-40,43,88,14,6,'#133959');line(-21,44,-21,-56,'#18304d',10);
   path([-16,-55,64,-29,-16,-2],'#c9134b');path([-16,-60,60,-35,-16,-9],'#ff4358')
  })
 }else if(id!=='prism'&&id!=='stack'){
  // Draw individual cabinet covers locally. The hovered subject follows a gentle motion loop.
  const box=(x,y,w,h,r,f,s,l)=>rr(c,x,y,w,h,r,f,s,l);
  const gem=(x,y,r,color,angle=0)=>place(x,y,r/50,angle,()=>{
   path([-49,-12,-28,-38,25,-38,49,-12,0,45],color);
   path([-49,-12,49,-12,25,-38,-28,-38],'#ffffff56');
   path([-24,-12,0,45,24,-12],'#ffffff30');path([-49,-12,-24,-12,0,45],'#17386855');
   path([-24,-12,0,-38,24,-12],'#ffffff66');
   path([24,-12,49,-12,0,45],'#180c5966');sparkle(-22,-22,8,'white')
  });
  const pines=(y,col,count=20)=>{
   for(let i=0;i<count;i++){const x=i*660/count-20,r=random(27,120);path([x-r*.29,y,x,y-r,x+r*.29,y],col)}
  };
  const hills=(y,col)=>{
   for(let i=0;i<8;i++){const x=i*97-30,h=random(61,173);path([x-119,y,x,y-h,x+120,y],col);path([x-33,y-h*.73,x,y-h,x+34,y-h*.72,x+8,y-h*.83,x-6,y-h*.79], '#ffffff60')}
  };
  const city=(y,col)=>{
   for(let i=0;i<19;i++){
    const x=i*35-12,h=random(38,158);rect(x,y-h,36,h,col);
    for(let j=0;j<3;j++)for(let k=8;k<h-6;k+=14)if(random()>.5)rect(x+5+j*10,y-k,5,7,'#fecf8499')
   }
  };
  const cloud=(x,y,s)=>place(x,y,s,0,()=>{for(let [X,Y,r] of [[0,0,36],[41,-15,46],[93,-5,34],[133,0,24]])dot(X,Y,r,'#fff7eb');box(-33,0,185,33,20,'#fff7eb')});
  const eye=(x,y,r)=>{dot(x,y,r,'#171735');dot(x-r*.2,y-r*.38,r*.4,'#ffffff')};
  const ball=(x,y,r,base,shadow)=>{
   const fill=c.createRadialGradient(x-r*.28,y-r*.48,r*.04,x,y,r);
   fill.addColorStop(0,'#ffffff');fill.addColorStop(.35,base);fill.addColorStop(.83,shadow);fill.addColorStop(1,base);
   dot(x,y,r,fill)
  };
  const winds=(col,n=40)=>{for(let i=0;i<n;i++){const x=random(-120,695),y=random(-20,355);line(x,y,x+54,y-23,col,random(.8,4))}};
  const colors=['#fc486c','#ffb648','#45ebcf','#5c91ff','#b679ff','#f8e46b'];
  const fighter=(x,y,s,a,enemy=false)=>place(x,y,s,a,()=>{
   const col=enemy?'#ed3ba6':'#44cfff';
   path([-135,66,-36,-22,0,-110,36,-22,135,66,39,46,0,77,-39,46],'#172052');
   path([-131,60,-26,-24,0,-96,27,-24,132,60,0,13],enemy?'#fe77be':'#c2e7ff');
   for(let i of [-1,1]){
    path([i*124,53,i*36,-5,i*39,11],col);
    path([i*35,35,i*46,128,i*60,36],grad(0,39,0,134,'#f3ffff',col,'#3565fe00'));
    path([i*14,-12,i*73,43,i*41,40],'#4265ab')
   }
   path([0,-101,-33,24,0,63,34,24],enemy?'#9c2b87':'#fff');
   path([0,-101,0,60,34,24],enemy?'#541a5c':'#7a95dd');
   path([0,-53,-14,10,0,24,14,10],grad(0,-40,0,20,'#fff',col,'#2c194e'))
  });
  if(id==='nova'){
   sky('#110a33','#592179','#0b1b4a');stars(175);glow(265,205,180,'#0989ff99');
   for(let i=0;i<5;i++){fighter(52+i*124,48+Math.sin(i*4)*14,.36,Math.PI,true);rect(50+i*124,113,5,27,'#ff81ab')}
   for(let i of [-1,1])line(300+i*72,194,300+i*72,73,'#83ffff',5);
   fighter(300+tilt*17,196+float*8,1.1,tilt*.12)
  }else if(id==='abyss'){
   sky('#3ed2d8','#046f9a','#053055','#061631');
   for(let i=0;i<8;i++){const x=i*97;path([x,-8,x+26,-8,x-65,235,x-145,232],'#b7fff716')}
   for(let i=0;i<44;i++)dot(random(0,600),random(25,320),random(1,8),'#baf8ff55');
   for(let i=0;i<36;i++){let x=random(0,620);path([x-12,345,x-26,random(183,287),x,277,x+16,random(225,306),x+21,320],['#12616a','#0a9593','#1d4771'][i%3])}
   place(297,157+float*16,1,-.12+tilt*.11,()=>{
    box(-42,-96,18,67,6,'#ffae2a');box(-42,-98,52,16,6,'#ffd553');
    box(-160,-19,55,38,7,'#dd6624');box(-159,-51,23,104,9,'#ffd252');
    ell(0,0,131,78,grad(0,-80,0,80,'#fff68c','#ffc432','#ec7514','#a84827'));
    for(const x of [-52,44]){dot(x,-3,39,'#833e29');dot(x,-3,34,'#ffdfa1');ball(x,-3,27,'#5ee7fa','#1b3774')}
    path([122,-13,405,-92,396,49,122,14],'#fff5914d');dot(124,0,13,'#fff9aa')
   });box(374,256,98,61,9,'#8c4530','#ffc461',5);rect(372,272,102,8,'#ffcd50');gem(427,239,29,'#ff376e')
  }else if(id==='skybound'){
   sky('#187dea','#6acafb','#b5edfc');cloud(35,81,.63);cloud(454,110,.92);cloud(250,280,1);
   for(const [x,y,r] of [[74,246,.7],[279,232,1],[531,158,.69]]){
    place(x,y,r,0,()=>{path([-118,0,115,0,62,60,25,55,8,84,-59,58],'#b56841');path([-22,14,108,10,32,57,7,78],'#875040');box(-124,-6,245,32,15,'#39b356');box(-124,-13,245,20,10,'#9cea50')})
   }
   place(283,153-26*Math.abs(float),1.04,.08+tilt*.1,()=>{
    for(const i of [-1,1]){ell(24*i,-65,18,53,'#fff9df',i*.18);ell(25*i,-67,8,37,'#ffb6bb',i*.18);ell(i*34,48,23,15,'#fff8df')}
    ell(0,25,42,38,'#ffe0b4');ell(0,-9,66,51,'#fff9df');
    for(const i of [-1,1]){eye(i*24,-12,8);ell(i*41,0,10,5,'#ffbcaa')}
    path([-7,-6,7,-6,0,1],'#e28384')
   });sparkle(415,68,22,'#fff786');sparkle(183,125,13,'#fff8c5')
  }else if(id==='lantern'){
   sky('#080d27','#292355','#100e30');
   for(let j=0;j<6;j++)for(let i=-1;i<7;i++)box(i*107+(j%2)*50,59*j,104,56,7,j%2?'#212042':'#1b1b3e');
   glow(305,194,171,'#ff922589');
   for(let i of [-1,1]){
    const x=295+i*190,y=128+42*i+float*16;
    glow(x,y,95,'#36cfff66');
    path([x,y-55,x-46,y-13,x-34,y+32,x-56,y+58,x+21,y+38,x+51,y-8],grad(x,y-40,x,y+64,'#d3ffff','#4ae1ee','#4246c6'));
    for(let d of [-1,1])ell(x+14*d,y-6,5,13,'#164380')
   }
   path([208,267,260,132,349,124,382,261,312,243],'#ab244f');
   path([274,65,339,112,350,178,283,214,207,182,219,123],'#ff465f');ell(286,157,51,39,'#270f32');
   for(let i of [-1,1])ell(296+19*i,152,6,9,'#ffda6c');
   box(344,198,42,58,7,'#fff685','#b46925',7);glow(366,228,95,'#ffb531c4')
  }else if(id==='tether'||id==='hoops'){
   sky('#5630aa','#eb6096','#ffb977');dot(374,159,103,'#ffe391');city(322,'#783a75');city(406,'#30295e');
   if(id==='tether'){
    line(338,145,457+tilt*57,-21,'#fff5a0',6);line(367,119,305,171,'#272337',17);
    place(281+float*14,166,1,.32+tilt*.22,()=>{
     for(let i of [-1,1]){line(14*i,31,39*i,76,'#141632',22);box(i*39-21,64,41,22,7,'#fea536')}
     box(-41,-5,82,61,14,'#d9571a');box(-66,-65,132,90,21,grad(0,-70,0,22,'#ffdd7a','#ff8724'),'#301635',6);
     box(-44,-49,100,54,19,'#171331');for(let i of [-1,1])box(7+i*24,-35,11,26,4,'#92f7ff');
     line(-48,20,-124,-4,'#152041',17);dot(-127,-5,21,'#ffc242')
    });winds('#fff2b545',16)
   }else{
    box(396,3,136,149,4,'#cae2ff44','#eaf7ff',7);
    for(let j=0;j<9;j++){const x=276+j*21;line(x,163,307+j*14,280,'#fff',3);if(j<6)line(x,163,x+58,250,'#fff9',2)}
    box(260,149,212,17,8,'#ff502e');
    place(233+float*28,110+float*6,1,.4+time,()=>{
     ball(0,0,78,'#ffb130','#bb3618');c.save();c.clip();
     line(-77,0,77,0,'#532334',6);line(0,-78,0,78,'#532334',6);
     for(let i of [-1,1]){c.beginPath();c.arc(100*i,0,64,0,Math.PI*2);c.stroke()}
     c.restore()
    })
   }
  }else if(id==='rail'){
   sky('#110925','#712fa5','#3b175e');
   for(let i=0;i<38;i++){
    const x=random(-30,630),s=random(42,190);
    path([x-s*.35,0,x+32,0,x,s],'#281446');
    if(Math.abs(x-300)>145)path([x-35,311,x-14,300-s,x+31,321],grad(x,100,x+30,320,'#f976ff','#7723e1'))
   }
   for(let d of [-1,1])line(300+30*d,123,300+180*d,340,'#e9a979',13);
   for(let j=0;j<7;j++){let t=139+j*j*6;line(300-(t-74)*.72,t,300+(t-74)*.72,t,'#97543b',12)}
   place(300,192+float*7,1,-.08+tilt*.05,()=>{
    for(let d of [-1,1]){dot(d*66,68,26,'#2b2546');dot(d*66,68,12,'#a59cc3');gem(d*55,-47,64,d>0?'#ff5ddd':'#77faff')}
    gem(-5,-81,74,'#aa65ff');
    path([-114,-39,114,-39,81,61,-81,61],grad(0,-39,0,64,'#a8b6da','#393167'));box(-123,-45,246,24,5,'#ebd8ff');
    for(let x of [-76,76])dot(x,7,8,'#2b2445')
   })
  }else if(id==='rescue'){
   sky('#352450','#ef6960','#ffbd63');hills(283,'#924b65');pines(321,'#412448');
   for(let i=0;i<14;i++){const x=i*45;path([x-21,340,x-4,random(221,306),x+18,300,x+34,245,x+57,340],'#fb571c');glow(x,304,60,'#ffb8378c')}
   place(304,123+float*10,1,-.09,()=>{
    rect(-10,-82,20,48,'#46273b');ell(0,-83,162+float*29,6,'#241832');path([-90,-14,-192,-46,-209,-79,-222,-79,-210,-29,-71,17],'#f54433');
    dot(-206,-50,21,'#3c2948');line(-230,-50,-183,-50,'#fff',5);
    ell(0,0,108,55,'#e02e3c');path([13,-48,65,-37,101,-9,105,7,14,7],'#85d9ec');line(52,-41,55,8,'#282550',7);
    rect(-65,-10,36,9,'#fff');rect(-52,-23,10,36,'#fff');
    for(let i of [-1,1])line(36*i,43,52*i,70,'#281f38',7);line(-76,70,76,70,'#26223b',8)
   });
   for(let i=0;i<50;i++){let x=random(240,337),y=random(205,293);line(x,y,x-12,y+17,'#98ebffb8',random(2,6))}
  }else if(id==='ronin'){
   sky('#120d2a','#701944','#f7334f');dot(309,143,125,'#ffdaae');hills(351,'#5d1538');pines(349,'#1a1530');
   for(let i of [-1,1])place(300+148*i,202,1,.13*i,()=>{
    c.scale(-i,1);path([-118,149,-65,1,30,-10,91,143],'#111329');dot(0,-36,45,'#111329');
    path([-101,-31,0,-100,99,-31],'#1a1636');line(-98,-30,95,-30,'#d23a44',6);
    line(-7,-16,34,-22,i>0?'#ff7375':'#63fdff',6);
    path([-135,28,-25,1,33,6,21,23,-64,14],'#ed3353');
    line(23,52,100,18,'#13122d',29);line(87,40,214, -165+tilt*28,'#f5ffff',8);line(62,1,116,28,'#ebc869',7)
   });sparkle(300,117+float*9,28,'#fffbd2')
  }else if(id==='bastion'){
   sky('#112051','#254a8e','#0d1745');winds('#69cdff22');
   for(let i=-4;i<6;i++){line(300+i*108,0,485+i*108,320,'#5289df',2);line(0,i*108,600,i*108-270,'#5289df',2)}
   for(let i=0;i<7;i++){
    const x=300+222*Math.cos(i*.89),y=164+143*Math.sin(i*.89);
    place(x,y,1,i*.89,()=>{box(-30,-27,60,54,8,'#ec623d','#ffb66e',5);box(-23,-15,46,30,6,'#491937');dot(-8,1,9,'#ffd977')})
   }
   place(300,157,1,.3+tilt,()=>{
    glow(0,0,110,'#39e7ff99');box(-9,-103,18,107,6,'#cdf4ff');
    for(let i of [-1,1])box(i*48-16,-51,32,106,12,'#2c3655','#2ccafe',6);
    box(-41,-41,82,82,16,'#447ffd','#dfedff',5);ball(0,0,27,'#00eaff','#1039a9')
   })
  }else if(id==='orbit'){
   sky('#0d0d40','#632a91','#171549');stars(170);
   for(const [x,y,r,col] of [[148,213,83,'#fd9a53'],[446,95,66,'#48fbd3']]){
    glow(x,y,r*2,col+'7f');ball(x,y,r,col,'#231358');
    c.beginPath();c.arc(x,y,r+32,0,Math.PI*2);c.lineWidth=4;c.strokeStyle=col;c.stroke()
   }
   for(let i=0;i<15;i++)dot(210+i*11,138-i*5+float*4,3,'#fff6b7');
   fighter(279+tilt*36,121-float*10,.32,1.15)
  }else if(id==='pool'||id==='bowl'){
   if(id==='pool'){
    sky('#05373e','#189380','#036259');line(-5,295,244,158,'#512c21',25);line(-5,293,244,156,'#ffc771',16);
    for(const [x,y,r,col,n] of [[413,83,63,'#ff3a5c',3],[535,162,61,'#4e87ff',2],[430,230,68,'#ffbc23',1],[317+float*5,161,78,'#363246',8],[153+tilt*36,209-tilt*20,68,'#ffffea',0]]){
     ell(x-16,y+56,r,24,'#01232280');ball(x,y,r,col,n===0?'#829cb4':'#171631');
     if(n){dot(x+13,y-13,r*.46,'white');txt(c,n,x+13,y-9,r*.66,'#151433','center',900)}
    }
   }else{
    sky('#421b4c','#d08845','#fcc57d');for(let i=-6;i<=6;i++)line(300+i*22,0,300+i*90,340,'#9e5b32aa',4);
    for(let [x,y] of [[160,124],[276,116],[391,114],[473,156],[350,162]])place(x,y,.89,tilt*.1,()=>{
     const col=grad(-49,0,48,0,'#8499c1','#fff','#fbe9f4','#adabcf');
     ell(0,-67,26,49,col);ell(0,26,47,74,col);box(-29,-49,58,11,3,'#ec2848');box(-28,-30,56,10,2,'#eb3c40')
    });
    place(206+float*21,213,1,.28+tilt*.2,()=>{ball(0,0,102,'#ff459c','#7b125f');for(let [x,y] of [[-10,-37],[27,-31],[1,14]])dot(x,y,13,'#360932')})
   }
  }else if(id==='putt'||id==='archery'){
   sky('#46c2f4','#9ceef3','#e6fac5');cloud(47,72,.77);hills(243,'#4ab299');pines(236,'#14675d',13);
   ell(288,355,661,194,'#59b650');ell(228,322,425,126,'#92e26a');
   if(id==='putt'){
    ell(60,259,142,44,'#ffe191');ell(542,328,208,76,'#128dd4');ell(550,330,204,70,'#31bde4');
    ell(352,222,47,15,'#155633');ell(352,219,41,10,'#102d40');
    line(349,36,349,218,'#fff',9);path([352,36,471,76+tilt*15,352,118],'#ff3e4f');
    ell(206,270,55,12,'#15563366');ball(201+float*18,228,49,'#fff','#a6bcd5')
   }else{
    for(let k of [-1,1])line(313,147,313+99*k,331,'#784136',19);
    for(let j=6;j>=1;j--)ell(312,154,j*21,j*22,['','#ffce50','#ec3e4c','#2184c7','#1b2240','#faf6ee','#7e3c26'][j]);
    const x=312+float*21;line(x,154,47,76,'#382232',12);line(x,152,49,72,'#e7ae76',6);
    path([97,90,52,52,11,46,40,77,12,97,61,105],'#f9434e');sparkle(x,151,14,'#fffdda')
   }
  }else if(id==='hockey'){
   sky('#3b79ba','#bcf0ff','#529bd7');winds('#ffffff50');
   c.beginPath();c.arc(300,160,115,0,Math.PI*2);c.strokeStyle='#3887ca';c.lineWidth=9;c.stroke();
   line(300,0,300,320,'#ec4861',8);
   for(let [x,y,col] of [[148+float*12,215,'#008dff'],[444,96,'#ef3354']]){
    ell(x,y+16,80,69,'#15184f80');dot(x,y,73,col);dot(x,y-9,67,'#ffffff48');dot(x,y-8,55,col);dot(x,y-18,33,'#040e4b99');ball(x,y-27,36,col,'#111747')
   }
   const x=293+tilt*56;
   path([x-2,110,x-154,179,x+22,180],'#fff8');dot(x,154,42,'#0c1951');dot(x,145,42,'#292857');dot(x,145,28,'#151430')
  }else if(id==='ski'){
   sky('#2e4fbc','#bdc9ff','#ffe4dc');dot(352,112,65,'#ffe5c8');hills(225,'#8195e0');pines(222,'#27408d');
   path([-10,131,622,226,620,340,-20,350],'#edfaff');path([-10,258,620,193,620,360,-10,350],'#bfcdf9');
   for(const [x,y] of [[101,147],[457,228]]){line(x,y,x-6,y-106,'#ff3749',6);path([x-5,y-105,x+69,y-81,x-3,y-55],'#ff3f55')}
   place(273+float*29,152,1,.29+tilt*.19,()=>{
    for(let j of [-1,1]){box(30*j-8,-49,21,184,10,'#134799');line(0,19,j*112,-9,'#0c3351',12);line(j*111,1,j*132,108,'#4479ae',6)}
    box(-54,-36,108,103,32,'#fa5328');dot(0,-46,47,'#112557');box(-45,-57,90,36,14,grad(-40,-50,42,-28,'#30ceff','#fff','#16a6ee'))
   })
  }else if(id==='race'){
   sky('#32a469','#87c034');c.save();c.translate(300,160);c.rotate(.41);rect(-198,-500,396,1000,'#494762');
   for(let i of [-1,1])for(let j=-6;j<6;j++){rect(i*194-14,j*48,28,49,j%2?'#fff':'#e83a4e');rect(i*93,j*103,7,62,'#ffffff60')}
   for(let i=0;i<27;i++)line(random(-156,156),-173,random(-178,173),-243,'#fff5',3);
   place(tilt*17,0,1,tilt*.07,()=>{
    for(let j of [-1,1])for(let k of [-1,1])box(j*61-21,k*76-34,42,68,9,'#101329');
    box(-62,-115,124,231,39,grad(-69,0,69,0,'#c12a18','#ff7024','#ffb132','#ff6821','#a62323'));
    path([-49,-43,49,-43,36,7,-36,7],'#132649');path([-44,-38,46,-38,21,-27,-32,-15],'#40d6f3');
    path([-40,43,40,43,47,83,-47,83],'#1b2851');box(-77,92,154,19,5,'#0e1426');
    for(let i of [-1,1]){box(i*37-11,-99,22,17,6,'#fff');rect(i*10-4,-114,8,69,'#ffe8bc');rect(i*10-4,7,8,36,'#ffe8bc')}
   });c.restore()
  }else if(id==='bat'){
   sky('#178956','#0c6149');
   for(let j=0;j<3;j++)path([300,-40+j*18,561-j*29,144,300,330-j*26,39+j*29,144],['#d6a568','#ffe4b8','#4ca254'][j]);
   place(356,164,1,.92,()=>{
    box(-14,-12,28,184,12,'#8d4c24');box(-30,-162,60,194,30,grad(-30,0,30,0,'#ba7643','#ffe2a5','#d18941'));
    for(let i=0;i<6;i++)rect(-15,89+i*13,30,7,'#122345')
   });
   place(224+float*22,143,1,.25+tilt*.45,()=>{
    ball(0,0,96,'#fffcf3','#bcc4d6');c.save();c.clip();
    for(let s of [-1,1]){c.beginPath();c.arc(s*131,0,93,0,Math.PI*2);c.strokeStyle='#cc2746';c.lineWidth=4;c.stroke();c.setLineDash([4,10]);c.lineWidth=16;c.stroke();c.setLineDash([])}
    c.restore()
   })
  }else if(id==='volley'){
   sky('#ac4bba','#fc7a7e','#fff087');dot(392,144,90,'#ffe18c');rect(-10,184,650,139,grad(0,185,0,313,'#cc7687','#2c488b'));
   for(let i=0;i<12;i++)rect(302+random(-32,52),195+i*10,random(30,146),4,'#ffc67aa6');
   for(let j=0;j<16;j++)line(0,197+j*23,600,197+j*23,'#2c174f99',4);
   for(let j=0;j<22;j++)line(j*29,197,j*29,320,'#2c174f99',4);
   rect(0,185,600,15,'#fff1df');
   for(let i of [-1,1])place(300+i*228,112,1,i*.25,()=>{
    path([-10,250,-7,0,9,0,18,254],'#461743');
    for(let j=0;j<8;j++)place(0,0,1,j*.76,()=>path([0,0,53,-25,95,-6,63,-10,43,-3,44,-13],'#461743'))
   });
   place(271+tilt*33,125+float*24,1,.5+time,()=>{
    ball(0,0,81,'white','#bfaad8');
    for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(2,-53,49,-62);c.quadraticCurveTo(16,-83,-10,-80);c.quadraticCurveTo(-43,-48,0,0);c.fillStyle=i?'#ffbf24':'#235ace';c.fill()}
   })
  }else if(id==='four'){
   sky('#151647','#4545a4');glow(255,128,220,'#bb62ffc7');
   place(300,186,1,-.1+tilt*.04,()=>{
    box(-245,-115,490,387,18,'#3754c9','#8d96ff',6);
    for(let j=0;j<4;j++)for(let i=0;i<7;i++){
     const x=-204+i*68,y=-72+j*68;
     dot(x,y,31,'#151738');dot(x,y+3,27,'#080f25');
     const red=i===4-j;
     if(j>1||i===1||i===5||i===6||j===1&&(i===3||i===4)){
      const col=red||!((i*3+j)%4)?'#ff4664':'#ffc72a';
      dot(x,y+4,26,'#381436');dot(x,y,26,col);dot(x,y,21,'#f8edb439');dot(x,y+2,19,col);
      if(red)glow(x,y,38,'#ffb6a04f')
     }
    }
    dot(68,-138+float*32,29,'#ff3958');dot(68,-138+float*32,22,'#ff7878')
   })
  }else if(id==='fleet'){
   sky('#052743','#015279','#001e43');
   for(let i=0;i<14;i++){line(47*i,0,47*i,320,'#67cfff60',2);line(0,47*i,610,47*i,'#68bcff5c',2)}
   place(329,169,1,0,()=>{
    for(let r of [64,134,197]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle='#80ffff77';c.lineWidth=3;c.stroke()}
    place(0,0,1,-.49+time,()=>{path([0,0,194,-139,200,28],'#65ffcf42');line(0,0,193,-139,'#53ffbf',3)})
   });
   place(299,156,1,-.44,()=>{
    path([-178,-45,91,-45,186,0,91,45,-178,45],'#34436c');
    path([-175,-43,95,-43,178,-4,96,32,-175,32],'#8faccd');
    box(-129,-46,174,73,16,'#4a6691');box(-70,-59,86,63,8,'#a8c8ef');box(-60,-51,65,38,8,'#5880a3');
    for(let x of [-131,81]){dot(x,-7,24,'#314979');line(x,-7,x+55,-7,'#bfd7ef',11)}
   });
   for(let [x,y] of [[405,104],[127,252],[163,70]]){
    glow(x,y,43,'#ff4939cc');line(x-16,y-16,x+16,y+16,'#ff805d',9);line(x-16,y+16,x+16,y-16,'#ff805d',9)
   }
  }else if(id==='flip'||id==='crown'){
   const mint=id==='flip';
   sky(...(mint?['#063e3a','#115543']:['#472843','#91516f']));
   place(300,157,1,-.21+tilt*.05,()=>{
    for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){
     const x=i*111,y=j*111,shade=(i+j)%2===0;
     box(x-54,y-54,108,108,6,mint?(shade?'#247f65':'#208267'):(shade?'#422239':'#ca906b'));
     if(!(mint?Math.abs(i)<3&&Math.abs(j)<2:shade))continue;
     const main=i===0&&j===0,bright=main||i+j>0;
     const col=mint?(bright?'#4af7ad':'#fff8d2'):(bright?'#ffb447':'#9564ff');
     const under=mint?(bright?'#067962':'#9e9681'):(bright?'#d0631e':'#3a276e');
     const lift=main?12+float*8:0;
     dot(x,y+5,47,'#100c2f55');
     dot(x,y-lift,47,under);dot(x,y-9-lift,47,grad(x-32,y-60,x+36,y+28,'#fff7cc',col,col));
     if(!mint){
      dot(x,y-9-lift,39,under);dot(x,y-5-lift,36,col);
      if(main)place(x,y-lift,1,0,()=>{path([-26,-23,-12,-11,0,-29,13,-11,26,-23,20,6,-19,6],'#8a3d14');rect(-18,9,37,6,'#8a3d14')})
     }
    }
   })
  }else if(id==='keep'||id==='haven'){
   const keep=id==='keep';
   sky(...(keep?['#fd8f62','#ffc883','#e47d65']:['#61cbff','#aef2ee','#279dd7']));
   dot(433,99,62,'#ffedaa');cloud(58,99,.55);
   hills(244,keep?'#815779':'#4baf88');pines(271,keep?'#422e58':'#267966',21);
   ell(299,323,427,105,keep?'#244162':'#70c460');
   if(keep){
    for(let [x,y,w] of [[306,65,142],[202,138,105],[410,121,113]]){
     rect(x-w/2,y,w,258,grad(x-w/2,0,x+w/2,0,'#9d8abd','#d9c8df','#736ca7'));
     for(let i=-1;i<=1;i++){box(x+i*w*.34-w*.12,y-25,w*.24,38,3,'#cbc3e5');box(x+i*w*.31-6,y+33,12,29,6,'#332d60')}
     rect(x-w*.56,y+5,w*1.12,12,'#574380')
    }
    box(258,194,94,151,44,'#413151','#fcd18b',7);
    line(308,60,308,4,'#4c3b72',5);path([311,6,413,7+float*10,374,23,402,36,311,35],'#e23255');
    for(let i=0;i<18;i++){let x=random(0,630);if(x<208||x>416)dot(x,random(256,346),random(29,51),'#16274e')}
   }else{
    for(let [x,y,s,col] of [[134,202,.8,'#f66458'],[464,207,.87,'#ffb44f'],[292,172,1.22,'#ff5d48']])place(x,y,s,0,()=>{
     box(-71,-12,142,97,6,'#ffe8b0');rect(-66,-54,21,58,'#bd5d43');
     for(let k=0;k<3;k++)dot(-65+k*6,-69-k*18+float*9,11+k*2,'#ffffffbb');
     path([-92,0,-6,-85,89,0],col);path([-94,-1,-6,-88,89,-1],'#983d38',9);
     box(-20,19,42,65,5,'#833f32');for(let j of [-1,1])box(j*48-12,14,25,28,3,'#40b9ee','#fff9ce',5);
     dot(10,49,4,'#ffd45f')
    });
    for(let x of [47,187,409,549]){rect(x-7,190,14,95,'#724535');dot(x,185,40,'#2b9a5c');dot(x-9,174,29,'#83d84e')}
   }
  }else if(id==='peaks'){
   sky('#033b3e','#198563');stars(56);glow(300,176,190,'#90e7a96b');
   for(let [n,s,x,y,r] of [['Q','♠',180,194,-.37],['K','♦',414,186,.33],['A','♥',294,155,-.04]])place(x,y+float*7,1,r+tilt*.09,()=>{
    const col=s==='♠'?'#17122e':'#ec3956';box(-78,-106,156,229,16,'#0c243595');
    box(-78,-115,156,226,16,grad(-65,-83,80,97,'#fff','#eef0ff'),'#c6ccf0',4);
    txt(c,n,-49,-83,39,col);txt(c,s,-49,-49,29,col);txt(c,s,0,4,104,col);txt(c,n,50,81,36,col)
   })
  }else if(id==='artillery'){
   sky('#7d4b96','#ff9b66','#ffd368');dot(401,145,100,'#fff29c');hills(307,'#ac5773');
   path([0,210,112,156,306,255,520,163,603,179,665,406,-51,404],'#cb664c');
   path([-53,255,161,193,429,276,665,162,666,401,0,401],'#773849');
   place(226,181,1,-.16,()=>{
    box(-128,7,263,69,34,'#27223e');for(let i=-2;i<=2;i++){dot(47*i,41,22,'#515b81');dot(47*i,41,12,'#232144')}
    box(-112,-18,223,45,9,'#52defd');box(-77,-76,130,77,32,'#2694d8');
    line(32,-45,183,-109,'#293b68',33);line(32,-50,185,-114,'#93ecff',18);
    box(-39,-56,40,16,6,'#123057');
    sparkle(212,-123,29+float*8,'#fff091')
   });ball(461+tilt*35,36+float*12,17,'#633b68','#20172f')
  }else if(id==='sudoku'){
   sky('#101b48','#394270','#171b40');
   place(276,157,1,-.16+.025*tilt,()=>{
    for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
     const x=i*84,y=j*84,v=(i+3*j+Math.floor((j+1)/3)+43)%9+1;
     box(x-40,y-40,80,80,5,(Math.abs(i)<=1&&Math.abs(j)<=1)?'#354e83':'#263764');
     if((i-j)%4)txt(c,v,x,y+3,52,Math.abs(i)<=1&&Math.abs(j)<=1?'#ffdc7e':'#b4cefb')
    }
    for(const d of [-1,1]){
     line(d*126,-280,d*126,280,'#8696d1',4);line(-480,d*126,480,d*126,'#8696d1',4)
    }
    glow(0,0,115,'#ffbf4366');
    box(-44,-42,88,91,10,'#ae6539');box(-44,-47,88,88,10,grad(0,-45,0,40,'#fff6ab','#ffbd2a'),'#ffeb93',3);
    txt(c,8,0,-2,66,'#572e25','center',900)
   });
   place(334+float*9,179+tilt*8,1,.72,()=>{
    path([-27,-56,27,-56,0,0],'#ffdab1');path([-10,-20,10,-20,0,0],'#15152c');
    box(-27,-226,54,170,4,'#ed841b');
    rect(-23,-226,34,170,'#ffbe31');rect(-18,-226,12,170,'#fff3a3');
    box(-27,-260,54,43,12,'#ff6e82');rect(-28,-225,56,22,'#ecf6ff');rect(12,-225,16,22,'#a9bed7')
   })
  }else if(id==='pixel'){
   sky('#9b8eee','#ffbef5','#ad6aca');glow(319,155,235,'#fcfaff99');
   place(331,177,.83,-.11+.028*tilt,()=>{
    const heart=[0,102,255,255,255,126,60,24],s=36;
    box(-152,-153,304,309,15,'#8753ba','#fff0ff',5);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     const on=heart[j]&(128>>i),x=(i-4)*s,y=(j-4)*s;
     box(x+1,y+1,34,34,4,on?(j>4?'#ed236d':j>2?'#ff387a':'#ff76ac'):'#fff4ff');
     if(on)rect(x+4,y+4,28,5,'#ffb8cb99');
     if(!j)txt(c,[3,5,6,6,6,6,5,3][i],x+18,y-28,28,'#482871');
     if(!i)txt(c,['0','2 2','8','8','8','6','4','2'][j],x-25,y+19,30,'#482871','right')
    }
    rect(-102,-66,20,21,'#fff1ec');rect(-105,-33,11,12,'#ffdceb')
   });
   sparkle(115,100-6*float,26,'#fff');sparkle(500,229+float*8,34,'#fff9d6');sparkle(95,183,12,'#fff')
  }else if(id==='cargo'){
   sky('#112744','#275977','#0b273a');
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    box(i*86-6,j*76-21,80,73,8,'#264359','#455e77',3);
    for(const k of [0,1])dot(i*86+5+58*k,j*76-9+48*k,4,'#6f8799')
   }
   rect(0,200,601,125,grad(0,200,0,325,'#2b5975','#0a2235'));
   for(let i=-4;i<6;i++)line(301+i*113,200,301+i*182,325,'#0e2f48',4);
   for(let i=0;i<3;i++)line(0,204+i*i*20,600,204+i*i*20,'#112d47',4);
   ell(376,253,142,37,'#00eab48c');ell(376,251,117,24,'#53ffd8');
   const crate=(x,y,s)=>place(x,y,s,0,()=>{
    path([-60,-59,-29,-84,89,-84,60,-59],'#ffde7d');path([60,-59,89,-84,89,37,60,62],'#994126');
    box(-60,-60,120,122,6,'#ffaf37','#823520',4);box(-45,-45,90,90,6,'#cf5c26','#a13a20',4);
    for(const i of [-1,1])line(-44,44*i,44,-44*i,'#ffca57',14);
    for(const i of [-1,1])for(const j of [-1,1])dot(i*51,j*51,3,'#bb4422')
   });
   crate(75,161,.8);crate(509,164,.9);crate(354,180,1.28);
   place(201+float*7,167+tilt*4,1,-.12,()=>{
    for(let i of [-1,1])box(27*i-18,59,36,25,10,'#10223d');
    box(-48,-6,96,79,27,'#99bce0');box(-63,-61,126,93,28,grad(0,-50,0,30,'white','#bddbff'),'#20385e',6);
    box(-48,-44,101,53,19,'#122543');for(let i of [-1,1])box(24*i-3,-34,14,30,7,'#64ffe7');
    box(41,24,48,31,12,'#daedff','#284366',5);dot(-43,38,20,'#ecfaff')
   })
  }else if(id==='pipes'){
   sky('#002833','#093d47','#06192c');
   for(let j=-1;j<=3;j++)for(let i=-1;i<=6;i++)box(i*99+3,j*99+10,95,95,11,'#092638','#1e4958',3);
   glow(285,163,165,'#00ffb448');
   const tube=(p,on)=>{
    c.lineCap='round';c.lineJoin='round';
    for(const [w,col] of [[36,'#041a2b'],[27,on?'#0cc8aa':'#325976'],[11,on?'#8effda':'#5381a2']])path(p,col,w);
    for(let i of [0,p.length-2]){
     dot(p[i],p[i+1],26,on?'#2bf1c9':'#466886');dot(p[i],p[i+1],15,'#07233b')
    }
   };
   tube([-50,160,50,160,50,258,150,258,150,62,249,62,249,160,348,160,348,257,448,257,448,62,548,62],true);
   tube([50,-33,50,62,150,62],true);tube([249,260,249,356],false);
   tube([348,-35,348,62],false);tube([548,160,548,258,658,258],false);
   dot(298,158,67,'#042034');dot(298,158,56,'#ffb424');dot(298,158,45,'#ffde59');
   path([310,119,271,164,293,164,285,199,327,150,303,150],'#8f4200');
   glow(298,158,113+float*14,'#ffd34077');sparkle(257,122,11+float*3,'#fffbd6');
   for(let x of [150,448])dot(x,70+((time*119+87)%184),8,'white')
  }else if(id==='pairs'){
   sky('#2c175f','#8048dd','#392060');stars(87);
   glow(305,145,223,'#ef62ed90');
   for(const [x,y,r,s,on] of [[150,164,-.4,.88,false],[435,166,.34,.95,true],[272,149,-.15,1,true]]){
    place(x,y+(on?float*9:-float*6),s,r+tilt*.05,()=>{
     box(-87,-112,174,237,20,'#27124a');box(-87,-118,174,235,20,on?'#fcf3ff':'#c4a3ff');
     box(-77,-108,154,215,14,on?grad(0,-108,0,105,'#47286b','#171736'):'#7040b6');
     if(on){
      glow(0,0,103,'#ff64c675');gem(0,0,65,'#ff4f8b');gem(-51,-81,15,'#ff4f8b');gem(51,81,15,'#ff4f8b',Math.PI)
     }else{
      box(-67,-97,134,194,9,null,'#c4a3ff',4);c.rotate(.785);
      for(let R of [41,24])box(-R,-R,R*2,R*2,7,null,'#f6d9ff',6)
     }
    })
   }
   sparkle(176,69,26+float*6,'#ffeda6');sparkle(390,230,18,'#fff')
  }else if(id==='flood'){
   sky('#090b35','#121e51');
   place(295,168,1,-.23,()=>{
    for(let j=-5;j<=4;j++)for(let i=-7;i<=6;i++){
     const k=(j+i+24)%6,x=62*i,y=62*j;
     box(x+1,y+2,59,59,8,colors[k]);box(x+5,y+7,51,7,3,'#ffffff4c')
    }
   });
   glow(282,125,150,'#6bffffd0');
   place(299,157+float*9,1,.1+tilt*.05,()=>{
    c.beginPath();c.moveTo(-6,-130);c.bezierCurveTo(-31,-63,-111,-17,-105,40);c.bezierCurveTo(-94,152,89,151,104,43);c.bezierCurveTo(111,-17,30,-57,-6,-130);
    c.fillStyle=grad(0,-117,0,120,'#c6feff','#2ae6fc','#1772ed');c.fill();
    c.strokeStyle='#ddffff';c.lineWidth=7;c.stroke();
    ell(-53,-3,11,32,'#ffffffc9',.45);
    for(let i of [-1,1]){eye(i*38,36,12);ell(i*59,54,13,7,'#ffb9d7')}
    c.beginPath();c.arc(0,43,17,.2,Math.PI-.2);c.strokeStyle='#141d52';c.lineWidth=6;c.stroke()
   });
   sparkle(394,87+float*8,24,'#fff');sparkle(175,206,17,'#fff')
  }else if(id==='slide'){
   sky('#09214b','#1480bb','#17306a');
   place(297,157,1,-.18+tilt*.04,()=>{
    box(-252,-203,504,410,18,'#0b2653','#4e92c5',5);
    [1,2,3,4,5,6,8,7,9,10,11,12,14,13,15,0].forEach((n,i)=>{
     const x=(i%4-1.5)*117,y=(Math.floor(i/4)-1.5)*97;
     if(!n||n===8)return;
     box(x-55,y-40,110,89,11,'#3075b5');box(x-55,y-47,110,88,11,grad(0,y-47,0,y+40,'#dcfcff','#60b9f8'),'#e6f9ff',3);
     txt(c,n,x,y,54,'#164370','center',900)
    });
    place(54,-49+float*13,1.1,.21,()=>{
     box(-55,-52,110,107,11,'#1098b5');box(-55,-61,110,103,11,grad(0,-61,0,42,'#acfff5','#1edabb'),'#e0fff9',4);
     txt(c,'8',0,-5,64,'#105268','center',900)
    })
   });sparkle(399,96,17,'#fff')
  }else if(id==='word'){
   sky('#3c1535','#a52a23','#fa8325');
   for(let i=0;i<36;i++){
    const x=random(0,615),y=random(0,398);
    line(x,y,x+random(2,12),y-21,'#ffbe595e',random(2,6));
    const h=random(18,127);
    path([x-36,350,x,321-h,x+8,321-h*.4,x+47,308-h*.74,x+35,350],'#ffcc3639')
   }
   glow(310,185,222,'#ff9c0c99');
   for(let i=0;i<4;i++){
    place(115+i*124,160+Math.sin(i*3+time*2)*15,1,[-.19,.08,-.11,.18][i],()=>{
     box(-58,-61,116,142,14,'#973419','#51213e',5);
     box(-58,-73,116,139,14,grad(0,-73,0,66,'#fff7c3','#ffb83f'),'#fff3bf',4);
     txt(c,'FIRE'[i],0,0,89,'#9f3522','center',900)
    })
   }
   for(let j=0;j<5;j++)sparkle(106+j*95,j%2?257:65,12+float*3,'#ffe988')
  }else if(id==='lights'){
   sky('#0b112a','#1b2356','#170f38');
   for(let j=-2;j<3;j++)for(let i=-4;i<5;i++){
    const x=300+i*98,y=160+j*99,on=[-1,0,1].includes(i)&&Math.abs(j)===1||Math.abs(i)===2&&j===0;
    box(x-46,y-46,92,92,15,on?'#5c453d':'#20294c',on?'#ffc464':'#434679',3);
    dot(x,y-8,23,on?'#ffdb65':'#515d8d');box(x-11,y+3,22,20,4,on?'#ffe68f':'#515d8d');
    box(x-10,y+26,20,6,3,on?'#fff3b5':'#8391c5')
   }
   place(300,152+float*6,1,.1+tilt*.05,()=>{
    glow(0,-8,182+float*12,'#ffcd2bda');
    for(let j=0;j<9;j++)place(0,-13,1,(j-4)*.55,()=>box(-5,-125,10,27,5,'#fffbd7'));
    box(-42,58,84,67,18,'#2f3370');
    for(let j=0;j<3;j++)box(-47,62+j*18,94,12,6,'#ccddec');
    dot(0,-14,79,'#fff0aa');box(-42,9,84,53,10,'#ffda5d');
    dot(0,-14,72,grad(0,-94,0,61,'#fffca6','#ffda3b'));ell(-35,-53,11,21,'#fff',.79);
    path([-19,59,-33,-17,-12,0,0,-16,12,0,33,-17,19,59],'#bd700f',7)
   })
  }else if(id==='gems'){
   sky('#210d3e','#691f8c','#301450');glow(299,160,201,'#ff1c7199');
   stars(127);winds('#ffd9ff30',23);
   for(const [x,y,r,col,angle] of [[134,87,76,'#00e9ff',-.35],[212,236,72,'#ad65ff',.38],[436,82,66,'#ffb322',.4],[478,222,76,'#26ffba',-.23],[300,150,116,'#ff236b',.11]]){
    glow(x,y,r*1.37,col+'66');gem(x,y+float*11,r,col,angle+tilt*.1)
   }
   for(const [x,y,r] of [[259,58,19],[388,197,28],[136,205,12],[472,135,15]])sparkle(x,y,r+float*4,'#fff6e9')
   }
 }else{
  const stack=id==='stack';
  sky(...(stack?['#151942','#403182','#18143b']:['#0a173c','#212055','#101338']));stars(120);
  const colors=stack?['#fc558e','#30d9ff','#aa72ff','#3ddf9e','#ffbd29']:['#ff416d','#ff8745','#ffd940','#32e490','#42caff','#8867ff'];
  const box=(x,y,w,h,col)=>{
   rr(c,x,y+4,w,h,5,'#0c1026');rr(c,x,y,w,h,5,col);rr(c,x+2,y+2,w-4,6,3,'#ffffff5c');
   rect(x+3,y+h-7,w-6,6,'#070b482e')
  };
  if(stack){
   place(294,147+float*10,1,-.17+tilt*.06,()=>{
    for(let j=0;j<5;j++)for(let i=-7;i<7;i++)if(Math.abs(i)>2&&j>=3-Math.abs(i)*.45||j>=3&&i!==1)box(49*i,49*j,46,46,colors[(Math.floor(i*.54+j*.71)+20)%5]);
    glow(-8,-14,147,'#4d91ff81');
    for(let i of [-1,0,1,2])box(i*49,-67,46,46,'#29e7ff');
    for(let j=0;j<3;j++)rect(j*49-33,-135,3,61,'#8dfaffaa');
    for(let i of [-1,0,1])box(-36+i*49,8,46,46,'#c970ff');box(-36,57,46,46,'#c970ff')
   })
  }else{
   for(let j=0;j<6;j++)for(let i=-1;i<10;i++)if(j<3||Math.abs(i-4)>j-2||i===1)box(66*i+4,1+j*28,60,23,colors[j]);
   for(let i=0;i<39;i++){const x=random(224,403),y=random(90,172);place(x,y,1,random(-1,1),()=>rect(0,0,random(2,11),random(2,11),colors[i%6]))}
   c.save();c.translate(tilt*28,float*17);path([188,278,342,140,365,146],grad(220,264,341,141,'#fff0','#d4fdff'));
   glow(348,143,70,'#62ddff');dot(348,143,17,'#fff');c.restore();glow(233,280,82,'#46eeff96');
   rr(c,150,266,182,25,12,grad(0,266,0,292,'#f2feff','#2df5ff','#0983d8'));rr(c,172,266,139,24,9,'#bdfeff')
  }
 }
 c.setTransform(W,0,0,H,0,0);
 if(wide){
  const g=c.createLinearGradient(0,0,1,0);
  [[0,'#07081bee'],[.23,'#090920dd'],[.43,'#0909238a'],[.66,'#09072600']].forEach(([t,col])=>g.addColorStop(t,col));
  rect(0,0,1,1,g);
  if(mobile)rect(0,0,1,1,grad(0,.3,0,1,'#0c082000','#0c091f9e'));
 }else rect(0,0,1,1,grad(0,.7,0,1,'#0a0a1900','#09091742'));
}
