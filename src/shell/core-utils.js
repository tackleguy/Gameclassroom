const sourceHTML='<!doctype html>'+document.documentElement.outerHTML;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let cupTurn=null,practice=null,drawingGame=false;
function gameRoll(){
 const run=cupTurn||practice;
 if(!run||drawingGame)return Math.random();
 let n=run.rng;
 n^=n<<13;n^=n>>>17;n^=n<<5;
 return (run.rng=n>>>0)/4294967296
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), rand=(l,h)=>l+gameRoll()*(h-l);
function rr(c,x,y,w,h,r,fill,stroke,lineWidth=1){
 c.beginPath();c.roundRect(x,y,w,h,r);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lineWidth;c.strokeStyle=stroke;c.stroke()}
}
function txt(c,text,x,y,size,color,align='center',weight=700){
 c.fillStyle=color;c.font=weight+' '+size+'px Arial, sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillText(text,x,y)
}
// The display lettering uses one small set of angular, hand-drawn glyphs.
const letters={
 L:'M0 0H6V15H21V20H0Z',
 Y:'M0 0H7L11 7L15 0H22L14 13V20H8V13Z',
 K:'M0 0H6V8L14.5 0H22L12 10L22 20H14L6 12V20H0Z',
 G:'M4 0H22V5H6V15H16V12H11V8H22V20H4L0 16V4Z',
 H:'M0 0H6V7H16V0H22V20H16V12H6V20H0Z',
 A:'M0 20L7 0H15L22 20H16L15 16H7L6 20ZM8.4 11.5H13.6L11 4Z',
 C:'M21 0V5H6V15H21V20H4L0 16V4L4 0Z',
 D:'M0 0H17L22 5V15L17 20H0ZM6 5V15H14L16 13V7L14 5Z',
 E:'M0 0H20V4.8H6V7.8H18V12H6V15.2H20V20H0Z',
 F:'M0 0H20V5H6V8.5H18V13.3H6V20H0Z',
 I:'M0 0H6V20H0Z',
 N:'M0 20V0H6L16 11V0H22V20H16L6 9V20Z',
 O:'M4 0H19L23 4V16L19 20H4L0 16V4ZM6 5V15H17V5Z',
 R:'M0 0H18L21 3V10L17 13L23 20H15.6L10.5 13.5H6V20H0ZM6 5V9H15.2V5Z',
 S:'M21 0V4.6H6V7.6H18L21 10.6V16.7L17.7 20H0V15.3H15V12.2H3L0 9.2V3.3L3.3 0Z',
 T:'M0 0H22V5H14V20H8V5H0Z',
 U:'M0 0H6V15H16V0H22V16L18 20H4L0 16Z',
 V:'M0 0H6.5L12 14L17.5 0H24L15.5 20H8.5Z',
 X:'M0 0H7L12 6L17 0H24L15.7 10L24 20H17L12 14L7 20H0L8.3 10Z'
};
function lettering(word,logo=false){
 let x=logo?58:0,s=logo?'<g transform="translate(2 2)" fill="#38bdf8"><path d="M0 41L10 0H21L39 26L45 0H57L47 41H36L18 15L12 41Z"/><path d="M17 41L21 24L32 41Z" fill="#1976e8"/><path d="M25 0H40L36 16Z" fill="#70e4ff"/></g>':'',tint='white';
 for(const ch of word){
  if(ch===' '){x+=logo?8:15;tint=logo?'#38bdf8':word==='GRIDIRON RUSH'?'#ffda7e':word==='VELOCITY RUN'?'#ffd27f':word==='SKYFORGE ISLES'?'#a6ff7b':'#fff';continue}
  s+='<path transform="translate('+x+' 0)" fill="'+tint+'" fill-rule="evenodd" d="'+letters[ch]+'"/>';
  x+=({I:6,E:20,F:20,C:21,S:21,R:23,X:24,V:24,O:23}[ch]||22)+2
 }
 return '<svg role="img" aria-label="'+word+'" viewBox="0 0 '+(x+(logo?16:3))+' '+(logo?45:20)+'">'+(logo?s.slice(0,s.indexOf('</g>')+4):'')+'<g transform="translate('+(logo?'14 12':'4 0')+') skewX(-12)">'+(logo?s.slice(s.indexOf('</g>')+4):s)+'</g></svg>'
}
const icons={
 search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.3 16.3 5 5"/>',
 external:'<path d="M14 4h6v6M20 4 10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
 sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5ZM15.5 8a6 6 0 0 1 0 8M19 4.5a11 11 0 0 1 0 15"/>',
 muted:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5ZM16 9l6 6m0-6-6 6"/>',
 eye:'<path d="M2 2l20 20M9 5.4q1.5-.4 3-.4c6 0 10 7 10 7s-.8 1.5-2.5 3.2M5.5 6.5C3.1 8.8 2 12 2 12s4 7 10 7c2 0 3.7-.6 5.2-1.6M10 10a3 3 0 0 0 4 4"/>',
 star:'<path d="m12 2 3 6.4 7 1-5.1 5 .9 7L12 18l-6.1 3.4 1.2-7L2 9.4l7-1Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4q0-3.2 3-1.6l13 8q2 1.6 0 3.2l-13 8q-3 1.6-3-1.6Z"/>',
 spark:'<path d="M10 4c1.2 6 2.5 7.4 8 8.5-5.5 1-6.8 2.5-8 8.5-1.2-6-2.5-7.5-8-8.5C7.5 11.4 8.8 10 10 4Z"/><path d="M19 1v6M16 4h6M20 17v4M18 19h4"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 bolt:'<path d="M13.5 2 3 14h8l-1 8L21 9h-8Z"/>',
 pad:'<path d="M8 6h8c3 0 4 2 5 6l1 5c.5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.2M18 10h.2"/>',
 puzzle:'<path d="M4 4h5a2.5 2.5 0 1 1 5 0h5v5a2.6 2.6 0 1 1 0 5v6h-5a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 0 0-5Z"/>',
 crown:'<path d="m2 6 5.5 5L12 4l4.5 7L22 6l-3 11H5ZM6 20h12"/>',
 sports:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5a10 10 0 0 1 0 14M19 5a10 10 0 0 0 0 14"/>',
 recent:'<path d="M3 4v5h5M3 9a9 9 0 1 1 .5 7M12 7v5l3.5 2"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2v2a5 5 0 0 0 4.5 5M18 5h4v2a5 5 0 0 1-4.5 5M12 15v5m-5 1h10"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',restart:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
 back:'<path d="m10 5-7 7 7 7m-7-7h18"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 shrink:'<path d="M9 4v5H4m11-5v5h5m-11 11v-5H4m11 5v-5h5"/>'
};
function icon(id,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'}

// Canvas cover illustrations. Coordinates are in a 600 by 320 design space.



// Shared game rendering & tool kits

function motionArt(c) {
  function grad(x,y,x2,y2,...colors) {
    const p=c.createLinearGradient(x,y,x2,y2);
    colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));
    return p;
  }
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function path(fill,stroke,w,a) {
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function poly(f,...a){path(f,null,0,a)}
  function line(f,w,...a){path(null,f,w,a)}
  function disc(x,y,r,f,h=r,s=null,w=1) {
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
  }
  function star(x,y,r,f) {
    const a=[];
    for(let i=0;i<10;i++){
      const ang=Math.PI*(i/5-.5),u=i%2?r*.52:r;
      a.push(x+Math.cos(ang)*u,y+Math.sin(ang)*u);
    }
    poly(f,...a);
  }
  return {grad,rect,poly,line,disc,star};
}

function acPoly(c,fill,p,stroke,width=1){
  c.beginPath();
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}

function acDisc(c,x,y,r,fill,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()
}

function acFade(c,y,h,...colors){
  const grad=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));
  return grad
}

function acGlow(c,x,y,r,col){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}

function acMod(n,m){return (n%m+m)%m}

function boardArt(c,accent,glow) {
  const ink='#f4f7ff',muted='#9ba9c1';
  function backdrop() {
    const gradient=c.createRadialGradient(470,185,5,470,185,650);
    gradient.addColorStop(0,glow); gradient.addColorStop(1,'#080b13');
    c.fillStyle=gradient; c.fillRect(0,0,960,540);
    c.fillStyle='#ffffff10';
    for(let y=15;y<540;y+=24) for(let x=12;x<960;x+=24) c.fillRect(x,y,1.5,1.5);
  }
  const panel=(x,y,w,h)=>rr(c,x,y,w,h,14,'#0c111eee','#ffffff1f');
  const label=(str,x,y)=>txt(c,str,x,y,14,muted);
  function button(x,y,w,h,str,on=false,disabled=false) {
    rr(c,x,y,w,h,10,disabled?'#111725':on?accent:'#202b40',disabled?'#263047':on?'#ffffff50':'#ffffff25');
    txt(c,str,x+w/2,y+h/2,17,disabled?'#73829c':on?'#081321':ink);
  }
  const inside=(x,y,l,t,w,h)=>x>=l&&x<l+w&&y>=t&&y<t+h;
  return {backdrop,panel,label,button,inside,ink,muted};
}

function a50(g){
 const c=g.ctx,a=motionArt(c),gold='#ffcf58',mint='#5cffe0',red='#ff617e',tau=Math.PI*2;
 let points=0,held=null;
 function award(x,y,n,color=gold){
  points+=n;g.score(points);g.popup(x,y,'+'+n,color);g.burst(x,y,color,10);g.fx('score')
 }
 function damage(x,y){g.fx('boom');g.shake(6);g.burst(x,y,red,24)}
 function badge(x,y,w,text,color='white'){
  rr(c,x,y,w,39,14,'#070e22db','#ffffff25');txt(c,text,x+w/2,y+21,17,color)
 }
 function lives(n,x=920,y=37){
  for(let i=0;i<3;i++)a.disc(x-i*26,y,8,i<n?red:'#142842',8,'#ffffff80',1)
 }
 function sky(...colors){a.rect(0,0,960,540,a.grad(0,0,0,540,...colors))}
 function at(x,y,rot,scale,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()}
 function pointer(type,x,y){
  if(type==='up')held=null;else if(type==='down'||held)held={x,y}
 }
 function steer(x,y,range=40){
  let dx=Number(g.down('ArrowRight')||g.down('KeyD'))-Number(g.down('ArrowLeft')||g.down('KeyA'));
  let dy=Number(g.down('ArrowDown')||g.down('KeyS'))-Number(g.down('ArrowUp')||g.down('KeyW'));
  if(held){dx=(held.x-x)/range;dy=(held.y-y)/range}
  const len=Math.max(1,Math.hypot(dx,dy));return [dx/len,dy/len]
 }
 const flecks=Array.from({length:125},()=>[rand(0,960),rand(0,540),rand(.65,2.3)]);
 function stars(dx,dy,color='#dceaffab'){
  for(const [u,v,r] of flecks)a.rect(acMod(u+dx*r,960),acMod(v+dy*r,540),r,r,color)
 }
 return {...a,c,tau,gold,mint,red,award,damage,badge,lives,sky,at,pointer,steer,stars,get held(){return held}}
}

function logicKit(g,accent,tint){
 const c=g.ctx,ink='#f6f8ff',dim='#a9b6ce';
 let elapsed=0,ending=null;
 const clock=()=>Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
 function drawBase(label,value,note,label2,value2,note2){
  const fill=c.createRadialGradient(480,205,10,480,254,565);
  fill.addColorStop(0,tint);fill.addColorStop(1,'#070b16');c.fillStyle=fill;c.fillRect(0,0,960,540);
  if(g.compact)return;
  for(let side=0;side<2;side++){
   const x=side?841:119;
   for(let i=0;i<7;i++)for(let j=0;j<14;j++){
    c.fillStyle=accent+'28';c.fillRect(x-72+i*24,111+j*24,2,2)
   }
   rr(c,x-80,190,160,160,20,'#0b101eee','#ffffff20');
   txt(c,side?label2:label,x,223,14,dim);
   const v=String(side?value2:value);
   txt(c,v,x,271,Math.min(38,210/v.length),side?ink:accent);
   txt(c,side?note2:note,x,319,15,dim)
  }
 }
 function button(x,y,w,h,label,on=false,disabled=false,size=18){
  rr(c,x,y,w,h,10,disabled?'#192034':on?accent:'#273148',on?accent:'#ffffff27');
  txt(c,label,x+w/2,y+h/2+1,size,disabled?'#6e7c96':on?'#091327':ink)
 }
 const hit=(x,y,l,t,w,h)=>x>=l&&x<l+w&&y>=t&&y<t+h;
 function grid(cols,rows,s,left=480-cols*s/2,top=270-rows*s/2){
  const x=i=>left+(i%cols+.5)*s,y=i=>top+(Math.floor(i/cols)+.5)*s;
  const at=(a,b)=>hit(a,b,left,top,cols*s,rows*s)?Math.floor((a-left)/s)+cols*Math.floor((b-top)/s):-1;
  function move(i,k){
   if(k==='ArrowUp'&&i>=cols)return i-cols;
   if(k==='ArrowDown'&&i<cols*(rows-1))return i+cols;
   if(k==='ArrowLeft'&&i%cols)return i-1;
   if(k==='ArrowRight'&&i%cols<cols-1)return i+1;
   return i
  }
  function frame(){rr(c,left-6,top-6,cols*s+12,rows*s+12,14,'#090f1d','#ffffff32')}
  return {x,y,at,move,frame}
 }
 function circle(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function line(x,y,a,b,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function ring(x,y,s,r=8){rr(c,x-s/2,y-s/2,s,s,r,null,ink,2.5)}
 function finish(title,detail,win=true){
  if(ending)return;
  ending={title,detail,time:win?.88:.45};
  if(win){g.fx('clear');for(const x of [343,480,617])g.burst(x,253,accent,24)}
 }
 function run(draw,handle,point,step,cancel){
  return {
   draw,
   update(dt){
    if(ending){
     if(ending.time>0&&(ending.time-=dt)<=0)g.over(ending.title,ending.detail);
     return
    }
    elapsed+=dt;step?.(dt)
   },
   key(k){if(!ending)handle(k)},
   pointer(t,x,y,b){if(!ending)point(t,x,y,b)},
   cancel(){cancel?.()}
  }
 }
 function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(gameRoll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const range=n=>Array.from({length:n},(_,i)=>i);
 const number=k=>/^(Digit|Numpad)[0-9]$/.test(k)?Number(k.slice(-1)):-1;
 return {c,ink,dim,accent,clock,drawBase,button,hit,grid,circle,line,ring,finish,run,shuffle,range,number,get time(){return elapsed}}
}

function spTools(g){
 const c=g.ctx,pi=Math.PI,tau=pi*2;
 const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const D=(x,y,r,col,ry=r,edge,width=1)=>{
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
 };
 const L=(col,w,...p)=>{
  c.lineWidth=w;c.strokeStyle=col;c.beginPath();
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()
 };
 const P=(col,...p)=>{
  c.fillStyle=col;c.beginPath();
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
 };
 const G=(y1,y2,...colors)=>{
  const m=c.createLinearGradient(0,y1,0,y2);
  colors.forEach((v,i)=>m.addColorStop(i/(colors.length-1),v));return m
 };
 const at=(x,y,a,draw)=>{c.save();c.translate(x,y);c.rotate(a);draw();c.restore()};
 const T=(text,x,y,size=17,col='#fff',align='center')=>txt(c,text,x,y,size,col,align);
 const badge=(text,x,w,color='#fff',y=16)=>{
  rr(c,x,y,w,40,13,'#041127d9','#ffffff28');T(text,x+w/2,y+21,17,color)
 };
 const axis=(a,b)=>Number(g.down(b))-Number(g.down(a));
 const ax=()=>axis('ArrowLeft','ArrowRight')||axis('KeyA','KeyD');
 const ay=()=>axis('ArrowUp','ArrowDown')||axis('KeyW','KeyS');
 const action=k=>k==='Space'||k==='Enter';
 const award=(x,y,label,col='#ffdf72')=>{g.fx('score');g.burst(x,y,col,17);g.popup(x,y,label,col)};
 const power=(name,x,y,value,col)=>{
  rr(c,x,y,214,38,12,'#091329d9','#ffffff25');
  T(name,x+48,y+20,15);rr(c,x+94,y+15,107,9,5,'#ffffff2a');
  rr(c,x+94,y+15,107*clamp(value,0,1),9,5,col)
 };
 return {c,pi,tau,R,D,L,P,G,T,at,badge,ax,ay,action,award,power}
}

function tacticsArt(g,tint){
 const c=g.ctx;
 function circle(x,y,r,color,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function path(points,fill,width=0){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(width){c.lineWidth=width;c.strokeStyle=fill;c.stroke()}else{c.closePath();c.fillStyle=fill;c.fill()}
 }
 function base(){
  c.fillStyle=acFade(c,0,540,tint,'#0a0d1b');c.fillRect(0,0,960,540);
  for(let i=0;i<400;i++){c.fillStyle='#ffffff11';c.fillRect(i*73%960,i*157%540,2,2)}
 }
 function side(x,title,number,color='#e1f5ff',tag=''){
  if(g.compact)return;
  rr(c,x-83,197,166,146,19,'#0b102299','#ffffff20');
  txt(c,title,x,226,15,'#bebfd4');txt(c,number,x,267,32,color);
  txt(c,tag,x,313,14,'#c1cee3')
 }
 function chip(x,y,w,h,label,on=false,disabled=false){
  rr(c,x,y,w,h,10,on?'#5de3ff':'#1b293f',on?'#c0ffff':'#ffffff33',1.5);
  txt(c,label,x+w/2,y+h/2+1,17,disabled?'#798698':on?'#081e2e':'#fafaff')
 }
 function inside(x,y,X,Y,w,h){return x>=X&&x<X+w&&y>=Y&&y<Y+h}
 function bead(x,y,r,clr){
  circle(x,y+3,r,'#05061988');
  circle(x,y,r,acFade(c,y-r,r*2,clr,clr,'#0b183d'),clr,2);
  circle(x-r*.25,y-r*.45,r*.25,'#ffffff35')
 }
 return {base,side,chip,circle,path,inside,bead}
}

const tile8=(x,y)=>x<0||x>7||y<0||y>7?-1:y*8+x;

const xy8=i=>[284+56*(i%8),74+56*(i>>3)];

const hit8=(x,y)=>tile8(Math.floor((x-256)/56),Math.floor((y-46)/56));

function xDirtBike(c,rot,tuck,reach=0){
 const {disc,poly,line,grad}=motionArt(c),ink='#19182c',mud='#403452',red='#ff4128',orange='#ffb323';
 c.lineJoin='round';c.lineCap='round';
 for(let i of [-37,37]){
  disc(i,0,20,ink,20,mud,2);
  disc(i,0,15,'#ffffff34',15,'#ff8025',2);
  for(let j=0;j<12;j++){
   const p=j*Math.PI/6+rot,C=Math.cos(p),S=Math.sin(p);
   line('#b9bbcc',1,i,0,i+C*14,S*14);
   line(ink,3,i+C*19,S*19,i+C*21,S*21)
  }
  disc(i,0,5,'#cdcfe7',5,'#453460',2)
 }
 line(ink,8,-37,0,-2,-5,17,-29,25,-29,37,0);
 line('#c5dbed',4,-37,0,-3,-5,16,-29);
 line('#ffb734',5,37,0,18,-42,12,-42);
 line(ink,5,19,-42,13,-42);
 line('#ff4728',5,-17,-24,-7,-2,3,-2,16,-25);
 disc(0,-10,10,'#473554',10,ink,3);disc(1,-10,5,'#b1b5c4');
 poly(ink,-55,-38,-23,-36,0,-32,9,-39,26,-38,18,-18,-12,-21,-27,-30,-51,-30);
 poly(red,-55,-37,-34,-35,-13,-28,13,-37,26,-35,14,-20,-11,-23,-29,-32,-50,-32);
 poly(orange,-7,-29,24,-35,11,-25);poly('#fff6dc',-11,-27,4,-29,-3,-19,-17,-23);
 poly(red,23,-24,32,-29,49,-27,57,-21,35,-24);
 poly('#fff8d3',16,-42,25,-41,31,-28,22,-28);
 const dx=tuck*8-4*reach,dy=tuck*7-4*reach;
 const hip=-15-17*reach,hy=-40-20*reach,knee=-1-55*reach,ky=-33-28*reach,foot=-10-72*reach,fy=-10-57*reach;
 line(ink,11,hip,hy,knee,ky,foot,fy,foot+10,fy+5*reach);
 line('#5cb3ff',8,hip,hy,knee,ky,foot,fy);
 line('#f6f4ec',6,(knee+foot)*.5,(ky+fy)*.5,foot,fy,foot+9,fy+5*reach);
 line(ink,19,hip,hy,dx-3,-63+dy);
 line('#077dca',15,hip,hy,dx-3,-63+dy);
 line('#7cffff',5,hip+5,hy-4,dx-1,-58+dy);
 line(ink,11,-2+dx,-58+dy,3+dx,-46,14,-41);
 line('#f9f1db',7,-2+dx,-58+dy,2+dx,-47,11,-43);
 c.save();c.translate(dx+4,dy-75);
 disc(0,0,15,ink);disc(0,-1,13,orange);
 poly(red,-13,-3,-6,-12,4,-13,19,-7,5,-3,-3,6,-10,5);
 poly('#fff0c0',-2,-8,5,-8,21,-6,19,-4,3,-4);
 poly(ink,-2,-4,14,-4,16,4,8,7,-2,4);
 poly('#8efaff',1,-2,13,-2,12,1,4,3);
 poly(orange,3,6,19,5,16,11,7,13);
 c.restore()
}

function xSki(c,color,lean,bounce){
 const {poly,line,disc,rect,grad}=motionArt(c);
 c.save();c.rotate(lean*.16);
 const ink='#111834';
 poly(ink,-46,-9,-27,-43,27,-43,46,-10,38,15,27,24,-27,24,-38,15);
 poly(color,-44,-8,-31,-22,-29,3,26,3,31,-22,44,-8,34,11,-34,11);
 poly('#ffffff',-43,-8,-26,-36,-22,-30,-36,-3,-28,4,-38,2);
 poly('#fff9de',42,-8,27,-36,23,-30,37,-4,27,4,38,2);
 rect(-31,11,62,4,'#9ad8ed');disc(0,17,10,ink);disc(0,17,6,'#5b749f');
 line(ink,6,-34,-41,34,-41);
 line(ink,14,-22,1,-17,-19,17,-19,21,1);
 c.translate(lean*8,bounce);
 for(const d of [-1,1]){
  line(ink,14,d*12,-52,d*29,-39,d*32,-46);
  line('#ffab6a',9,d*12,-52,d*29,-39,d*32,-46)
 }
 poly(ink,-24,-60,20,-60,16,-15,-15,-15);
 poly(color,-21,-55,18,-56,14,-20,-13,-20);
 poly('#fff',-16,-48,0,-42,17,-48,15,-42,0,-35,-16,-42);
 rect(-13,-31,26,5,ink);
 disc(0,-69,21,ink);disc(0,-71,19,grad(0,-89,0,-52,'white','#c8e2f4','#787baa'));
 poly(color,-10,-87,10,-87,6,-56,-6,-56);rect(-18,-71,36,6,ink);
 c.restore()
}

function xExplorer(c,t,air){
 const {disc,line,poly,rect}=motionArt(c);
 const ink='#26224c',amber='#ffb633',sky='#5dfdf7';
 for(const side of [-1,1]){
  const s=side*(air?9:Math.sin(t*14)*7);
  line(ink,9,side*4,-16,s,-4,s+4,-4);
  line(amber,4,s,-4,s+4,-4)
 }
 rr(c,-12,-29,24,20,5,ink);rect(-7,-19,15,4,'#6852ac');
 rr(c,-17,-48,34,24,9,'#e7752e');rr(c,-16,-48,31,21,8,'#ffe473');
 rr(c,-11,-43,28,16,6,ink);
 for(const i of [-3,9])rect(i,-39,4,8,sky);
 poly('#e84a36',6,-26,-28,-27,-42,-35+Math.sin(t*13)*3,-33,-25,-38,-21,-16,-23,10,-20);
 rect(-12,-27,24,6,'#ff7445');rect(2,-47,8,5,'#fffbe3');
 rr(c,-12,-21,9,11,4,amber)
}
