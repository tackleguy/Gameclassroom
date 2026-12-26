// === playvoxel ===
function playvoxel(g){
 const {c,R,D,L,P,G,T,at,tau}=spTools(g),free=g.mode===1,storm=g.mode===2,{sin,cos,hypot,floor,abs,min,max}=Math;
 // Face textures are generated once and sampled by the depth-buffered renderer.
 const sw=544,sh=306,half=sw/2,mid=sh/2,focal=293,zoom=960/sw;
 const layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(sw,sh):Object.assign(document.createElement('canvas'),{width:sw,height:sh}),surface=layer.getContext('2d'),bitmap=surface.createImageData(sw,sh);
 const color=new Uint32Array(bitmap.data.buffer),depth=new Float32Array(color.length);
 let seed=3574;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rgb(v,s=1){
  return (255<<24)|(min(255,(v&255)*s)<<16)|(min(255,((v>>8)&255)*s)<<8)|min(255,((v>>16)&255)*s)
 }
 function tile(fn){
  let a=new Uint32Array(256);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++)a[i+j*16]=fn(i,j);
  return a
 }
 const turf=tile((u,v)=>rgb(rng()<.08?0x65bd4e:0x91cf53,.85+rng()*.26));
 const dots=Array.from({length:16},()=>floor(rng()*4)+3);
 const earth=tile((u,v)=>v<dots[u]?rgb(v===0?0x6ef3dd:v===dots[u]-1?0x326c61:0x3fbb87,.88+rng()*.2):rgb(rng()<.16?0x36457e:0x4b609d,.8+rng()*.36));
 const rock=tile((u,v)=>rgb(v%8===7||(u+(v&8))%13===0?0x595a8d:(v%8===0?0xaaaade:0x8888b4),.9+rng()*.2));
 const wood=tile((u,v)=>rgb(v%8===7?0x78424e:v%8===0?0xffc37c:(u===2||u===13)&&v%8===3?0x844344:0xdaa065,.88+rng()*.2));
 const bark=tile((u,v)=>rgb(0x94503f,.76+.28*sin(u*4)+rng()*.24));
 const leaf=v=>tile((x,y)=>rgb(v,.77+rng()*.38+sin(x*4+y)*.04));
 const leaf1=leaf(0x2db574),leaf2=leaf(0xea80ac),leaf3=leaf(0xf79a3d),gold=tile((u,v)=>rgb(min(u,v,15-u,15-v)===0?0xb96c37:u===1||v===1?0xfff3aa:0xfabd54,.96+rng()*.1));
 const star=tile((u,v)=>rgb(abs(u-7.5)+abs(v-7.5)<5?0xffd665:min(u,v,15-u,15-v)<=1?0x293261:0x514994,.91+rng()*.14));
 const trail=tile((u,v)=>rgb(rng()<.08?0x967377:0xf7c47d,.89+rng()*.19));
 const dark=leaf(0x364477),ice=leaf(0x91e2ff),lemon=leaf(0xd4f267);
 const tiles=[[],[earth,turf,dark],[rock],[wood],[leaf2],[gold],[ice],[bark,wood,wood],[leaf1],[leaf3],[star],[trail],[dark],[lemon]];
 const names=['','Grass','Stone','Planks','Blossom','Sunblock','Ice'],stocks=[0,6,4,32,2,1,3],loot=[0,1,2,3,4,5,6,3,1,5,0,1,2,1];
 const petals=[0xff4865,0xffb516,0xeb63ff,0xfffffb].map(h=>tile((x,y)=>{
  let d=(x-8)**2+(y-6)**2;
  if(d<4)return rgb(0xffef5d);if(d<15&&abs(x-8)*abs(y-6)<5)return rgb(h);
  return (x===8&&y>6||y>10&&abs(abs(x-8)-15+y)<2)?rgb(0x168253):0
 }));
 if(storm)stocks.fill(0),stocks[3]=6;
 const world=new Uint8Array(72*72*34),idx=(x,y,z)=>x+36+72*(z+36+72*(y+11)),get=(x,y,z)=>abs(x)>34||abs(z)>34||y>21||y< -10?0:world[idx(x,y,z)];
 function put(x,y,z,v){world[idx(x,y,z)]=v}
 const islands=[[0,0,11,8],[-21,0,6,4],[21,0,6,9],[0,21,6,8],[0,-21,6,6]];
 const blooms=[],gems=[],bridgeMarks=new Map(),tops=new Int8Array(72*72).fill(-12);
 for(const [cx,cz,r,style] of islands){
  for(let x=cx-r-1;x<=cx+r+1;x++)for(let z=cz-r-1;z<=cz+r+1;z++){
   let dx=x-cx,dz=z-cz,d=hypot(dx,dz),edge=r+.59*sin(x*.95+z)+.49*cos(z*.9-x);
   if(d>edge)continue;
   let h=min(abs(dx),abs(dz))<=1?0:max(0,floor((sin(x*.6)+cos(z*.73)+.4)*1.26));
   let bot=-floor(1+(1-d/edge)*6+rng()*1.9);
   tops[idx(x,-11,z)]=h;
   for(let y=bot;y<=h;y++)put(x,y,z,y===h?(abs(dx)<1.1&&abs(dz)<r-1&&rng()<.71||abs(dz)<1.1&&abs(dx)<r-1&&rng()<.63?11:style===6?6:1):y>bot+1?2:12);
   if(h!==0&&rng()<.08)put(x,h,z,5);
   if(min(abs(dx),abs(dz))>1&&rng()<.29)blooms.push([x,h+1,z,floor(rng()*4)])
  }
 }
 function top(x,z){return tops[idx(x,-11,z)]}
 function tree(x,z,kind,h){
  let b=top(x,z)+1;if(b<0)return;
  for(let i=0;i<h;i++)put(x,b+i,z,7);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
   if((i||j||k>=0)&&abs(i)+abs(j)<=3-max(k,0)*2&&(abs(i)+abs(j)<3||rng()<.6))
    put(x+i,b+h+k,z+j,kind);
  }
 }
 tree(-5,-1,8,4);tree(5,2,4,4);tree(7,5,4,3);tree(-6,5,9,4);tree(-5,-7,4,3);tree(6,-6,8,4);
 for(const [x,z,r,k] of islands.slice(1)){tree(x-3,z+2,k,4);tree(x+3,z+2,k,3);tree(x-2,z-3,k,3)}
 // The broken piers point toward the four outlying isles.
 for(const [x,z] of [[-1,0],[1,0],[0,1],[0,-1]]){
  for(const i of [10,11,15,16])for(let j=-1;j<=1;j++)put(x*i+z*j,0,z*i+x*j,3);
  for(const i of [10,16])for(let j of [-2,2]){
   put(x*i+z*j,0,z*i+x*j,3);put(x*i+z*j,1,z*i+x*j,7);put(x*i+z*j,2,z*i+x*j,5)
  }
 }
 for(let i=-2;i<=2;i++){
  put(i,0,6,10);put(i,5,6,10);
  if(abs(i)===2)for(let j=1;j<=4;j++)put(i,j,6,10)
 }
 put(0,6,6,10);
 for(let [x,z] of [[0,-2],[-6,0],...islands.slice(1).map(a=>a.slice(0,2))]){
  if(storm&&(abs(x)>12||abs(z)>12)){
   let side=gameRoll()<.5?-4:4;
   if(x)x+=side;else z+=side;
  }
  put(x,0,z,10);gems.push({x:x+.5,y:2,z:z+.5,got:false})
 }
 // Separate adventure terrain keeps the Creative seed and the indices of old edits stable.
 const shrines=[],vents=[];
 let wings=0,gliding=false,lift=0,lean=0;
 if(!free){
  const spring=tile((x,y)=>{
   const edge=min(x,15-x,y,15-y),v=y-abs(x-7.5);
   return rgb(edge<1?0x8f433b:edge<2?0xfff6a6:abs(x-7.5)<5&&(abs(v-3)<1.6||abs(v-8)<1.6)?0xfffee6:0xff9a22)
  });
  tiles[5]=[gold,spring,gold];
  // The first spring sits flush with the path. Springs on each outer isle provide a way back.
  for(const [x,z] of [[0,-5],[0,4],[-4,0],[4,0],[0,18],[0,-18],[18,0],[-18,0]]){
   put(x,0,z,5)
  }
  for(const [x,z,trim,title] of [[15,15,4,'Rose'],[-15,15,6,'Frost'],[-15,-15,9,'Ember'],[15,-15,13,'Lime']]){
   shrines.push({x:x+.5,z:z+.5,title,got:false});
   for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
    const d=abs(u)+abs(v);if(d>4)continue;
    for(let y=d-3;y<=3;y++)put(x+u,y,z+v,y===3?(d===4?trim:d?11:5):y===2?2:y===d-3?trim:12)
   }
   // An outward-facing pair of spires leaves the approach open.
   for(let side of [-1,1]){
    const i=x+Math.sign(x)*(1+side*2),k=z+Math.sign(z)*(1-side*2);
    for(let h=4;h<=8;h++)put(i,h,k,h===8?trim:h===7?5:h===4?2:12);
    put(i,9,k,trim)
   }
  }
 }
 // Tangent, bitangent and normal define each of the six face orientations.
 const dirs=[[1,0,0],[ -1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
 const light=[.78,1,.73,.86,1.12,.55];
 // A block can affect face visibility and corner shading only in the
 // neighboring rows. Rebuild those rows without scanning the whole island.
 const faces=[],meshRows=new Array(32*69);
 const rowKey=(y,z)=>(y+10)*69+z+34;
 let dirty=true;
 function buildRow(y,z){
  const surface=[],springs=[];
  for(let x=-34;x<=34;x++){
   const t=get(x,y,z);if(!t)continue;
   if(t===5&&!free&&!get(x,y+1,z))springs.push([x,y,z]);
   for(let i=0;i<6;i++){
    let [a,b,d]=dirs[i];
    if(get(x+a,y+b,z+d))continue;
    let tex=tiles[t][i===4?1:i===5?2:0]||tiles[t][0];
    let points=[],s=light[i];
    for(let j=0;j<4;j++){
     const u=j===1||j===2?1:0,v=j>=2?1:0;
     let xx=a?(a+1)/2:u,yy=b?(b+1)/2:1-v,zz=d?(d+1)/2:b?v:u;
     let ax=a?0:xx*2-1,ay=0,az=a?zz*2-1:0;
     let bx=0,by=b?0:yy*2-1,bz=b?zz*2-1:0;
     let ox=x+a,oy=y+b,oz=z+d;
     let occl=!!get(ox+ax,oy+ay,oz+az)+!!get(ox+bx,oy+by,oz+bz)+!!get(ox+ax,oy+ay+by,oz+az+bz);
     points.push([x+xx,y+yy,z+zz,u*15.999,v*15.999,s*(1-occl*.115)])
    }
    surface.push({x:x+.5+a*.5,y:y+.5+b*.5,z:z+.5+d*.5,a,b,d,tex,points})
   }
  }
  return {surface,springs}
 }
 function mesh(){
  faces.length=0;vents.length=0;
  for(let y=-10;y<=21;y++)for(let z=-34;z<=34;z++){
   const row=meshRows[rowKey(y,z)]??=buildRow(y,z);
   if(row.surface.length)faces.push(...row.surface);
   if(row.springs.length)vents.push(...row.springs)
  }
  for(let [x,y,z,k] of blooms)if(get(x,y-1,z)&&!get(x,y,z))for(let q=0;q<2;q++){
   let points=[];
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]])points.push([x+.15+u*.7,y+.7-v*.7,z+.15+(q?1-u:u)*.7,u*15.999,v*15.999,1.12]);
   faces.push({x:x+.5,y:y+.35,z:z+.5,a:0,b:0,d:0,tex:petals[k],points})
  }
  dirty=false
 }
 let px=.5,py=1,pz=-7.5,yaw=0,pitch=-.118,vx=0,vy=0,vz=0,on=true,t=0,steps=0,walk=0,swing=0;
 let cy,sy,cp,sp,eye,stepLift=0;
 function camera(){cy=cos(yaw);sy=sin(yaw);const aim=pitch-lean*max(0,1-abs(pitch)*1.4);cp=cos(aim);sp=sin(aim);eye=py+1.56-stepLift+sin(steps)*walk*.037}
 const local=Array.from({length:8},()=>new Float64Array(6)),proj=local.map(()=>new Float64Array(6));
 const lo=new Float64Array(sh*5),hi=new Float64Array(sh*5);
 let fogR=147,fogG=228,fogB=245;
 // Clip at the near plane, then walk the two edges of each convex polygon in screen space.
 function face(vertices,tex,paint=0){
  let n=vertices.length,k=0,mask=15;
  for(let i=0;i<n;i++){
   let v=vertices[i],x=v[0]-px,y=v[1]-eye,z=v[2]-pz,h=x*sy+z*cy,p=local[i];
   p[0]=x*cy-z*sy;p[1]=h*sp-y*cp;p[2]=h*cp+y*sp;
   p[3]=v[3];p[4]=v[4];p[5]=v[5];
   mask&=(p[0]*focal< -half*p[2]?1:0)|(p[0]*focal>half*p[2]?2:0)|(p[1]*focal< -mid*p[2]?4:0)|(p[1]*focal>mid*p[2]?8:0)
  }
  if(mask)return;
  let area=0;
  for(let i=0;i<n;i++){
   let a=local[(i+n-1)%n],b=local[i];
   if((a[2]<.045)!==(b[2]<.045)){
    let p=proj[k++],r=(.045-a[2])/(b[2]-a[2]);
    for(let j=0;j<6;j++)p[j]=a[j]+(b[j]-a[j])*r
   }
   if(b[2]>=.045){let p=proj[k++];for(let j=0;j<6;j++)p[j]=b[j]}
  }
  if(k<3)return;
  let y0=sh,y1=0;
  for(let i=0;i<k;i++){
   let p=proj[i],z=1/p[2];p[0]=half+p[0]*focal*z;p[1]=mid+p[1]*focal*z;p[2]=z;p[3]*=z;p[4]*=z;p[5]*=z;
  }
  for(let i=0;i<k;i++){
   let a=proj[i],b=proj[(i+1)%k];
   area+=a[0]*b[1]-a[1]*b[0]
  }
  for(let i=0;i<k;i++){
   let a=proj[i],b=proj[(i+1)%k],edge=(a[1]<b[1])===(area>0)?hi:lo;
   if(a[1]>b[1]){let tmp=b;b=a;a=tmp}
   let first=max(0,Math.ceil(a[1]-.5)),last=min(sh,Math.ceil(b[1]-.5));if(last<=first)continue;
   y0=min(y0,first);y1=max(y1,last);
   let inv=1/(b[1]-a[1]);
   for(let j=0;j<5;j++){
    let h=j===0?0:j+1,s=(b[h]-a[h])*inv,val=a[h]+(first+.5-a[1])*s;
    for(let m=first*5+j;m<last*5;m+=5){edge[m]=val;val+=s}
   }
  }
  for(let y=y0;y<y1;y++){
   let o=y*5,x0=max(0,Math.ceil(lo[o]-.5)),x1=min(sw,Math.ceil(hi[o]-.5));if(x1<=x0)continue;
   let inv=1/(hi[o]-lo[o]),r=x0+.5-lo[o];
   let dz=(hi[o+1]-lo[o+1])*inv,du=(hi[o+2]-lo[o+2])*inv,dv=(hi[o+3]-lo[o+3])*inv,ds=(hi[o+4]-lo[o+4])*inv;
   let z=lo[o+1]+r*dz,u=lo[o+2]+r*du,v=lo[o+3]+r*dv,s=lo[o+4]+r*ds;
   for(let j=y*sw+x0;j<y*sw+x1;j++,z+=dz,u+=du,v+=dv,s+=ds){
    if(z<=depth[j])continue;
    let iz=1/z,base=paint||tex[(u*iz|0)+(v*iz|0)*16];
    if(!base)continue;
    let fog=min(.94,max(0,(iz-7)*.021)),l=s*iz*(1-fog);
    color[j]=0xff000000|(min(255,((base>>>16)&255)*l+fogB*fog)<<16)|(min(255,((base>>>8)&255)*l+fogG*fog)<<8)|min(255,(base&255)*l+fogR*fog);
    depth[j]=z
   }
  }
 }
 let selected=3,found=0,hearts=3,total=0,placed=0,dug=0,tip='',ttl=0,cd=0,jump=0,coyote=.1,blink=0,ended=false;
 let padX=0,padY=0,slotToast=2.2,slotPulse=0,mineProg=0,lastCrack=null,swingKind=0;
 const slotHints=['','Terrain block','Solid masonry','Bridge & cabin','Cherry canopy','Spring / beacon','Crystal frost'];
 const slotCols=['','#95d936','#bcc4e0','#ffd395','#ff8ada','#ffcc5f','#91fcff'];
 const sunMotes=Array.from({length:26},(_,i)=>({a:rng()*tau,y:rng()*440+40,r:1.4+rng()*2.4,sp:.12+rng()*.24,ph:rng()*tau,depth:.5+rng()*.9}));
 function selectSlot(n){
  selected=clamp(n,1,6);slotToast=2.3;slotPulse=1;
  g.fx('click');g.note?.(57+selected*2,.06,'triangle',.12)
 }
 const fingers=new Map(),buttons=[['mine',761,455,39],['build',845,403,38],['jump',902,480,41],['bridge',865,309,36]];
 if(free)buttons.push(['descend',797,314,34]);
 const held=k=>g.down(k),touched=role=>{for(const a of fingers.values())if(a.role===role)return true;return false};
 function say(msg,seconds=1.7){tip=msg;ttl=seconds}
 function point(amount){g.score(total+=amount)}
 function collision(x,y,z){
  for(let i=floor(x-.28);i<=floor(x+.28);i++)for(let j=floor(z-.28);j<=floor(z+.28);j++)
   for(let k=floor(y+.001);k<=floor(y+1.78);k++)if(get(i,k,j))return true;
  return false
 }
 // Traverse the player's viewing ray one grid crossing at a time.
 function hit(x=480,y=270){
  camera();
  let sx=(x-480)/(focal*zoom),up=(270-y)/(focal*zoom),h=cp-up*sp,dx=sy*h+sx*cy,dy=sp+up*cp,dz=cy*h-sx*sy;
  let i=floor(px),j=floor(eye),k=floor(pz),a=dx<0?-1:1,b=dy<0?-1:1,d=dz<0?-1:1;
  let X=abs(1/dx),Y=abs(1/dy),Z=abs(1/dz),u=(a<0?px-i:i+1-px)*X,v=(b<0?eye-j:j+1-eye)*Y,w=(d<0?pz-k:k+1-pz)*Z;
  let limit=(free?11:7)/hypot(dx,dy,dz);
  for(let n=0;n<23&&min(u,v,w)<limit;n++){
   let old=[i,j,k];
   if(u<v&&u<w){i+=a;u+=X}else if(v<w){j+=b;v+=Y}else{k+=d;w+=Z}
   const mat=get(i,j,k);if(mat)return {i,j,k,old,mat}
  }
 }
 // Creative saves store changes from the generated island, keeping the other modes untouched.
 const original=free?world.slice():null,edits=[];
 let resetBefore=0,stamp=0;
 const shapes=['Block','Wall','Arch','Deck'];
 function cycleStamp(){stamp=(stamp+1)%shapes.length;g.fx('click');say(shapes[stamp]+' • E or Build to place')}
 function blueprint([i,j,k]){
  const side=abs(sin(yaw))>abs(cos(yaw)),cells=[];
  for(let u=-2;u<=2;u++)for(let v=0;v<(stamp===2?5:3);v++){
   if(stamp===2&&(v<3?abs(u)!==2:v===3?abs(u)!==1:u!==0))continue;
   const along=stamp===3?v*Math.sign(side?sin(yaw):cos(yaw)):0;
   const x=i+(side?along:u),y=j+(stamp===3?0:v),z=k+(side?u:along);
   if(abs(x)>33||abs(z)>33||y< -9||y>20||get(x,y,z))continue;
   if(abs(x+.5-px)<.78&&abs(z+.5-pz)<.78&&y+1>py+.01&&y<py+1.78)continue;
   cells.push([x,y,z])
  }
  return cells
 }
 function printStamp(old){
  const cells=blueprint(old);
  cd=.44;
  if(!cells.length){say('Aim at open space beside a block');return}
  edits.push({cells});if(edits.length>100)edits.shift();
  for(const p of cells)writeTile(...p,selected,false);
  placed+=cells.length;point(5*cells.length);g.fx('click');swing=.23;
  say(shapes[stamp]+' • '+cells.length+' blocks')
 }
 function writeTile(i,j,k,mat,record=true){
  const p=idx(i,j,k);
  if(free){
   if(record){
    edits.push([i,j,k,world[p]]);
    if(edits.length>100)edits.shift()
   }
   if(original[p]===mat)delete saved.isles[p];else saved.isles[p]=mat;
   changed=true
  }
  world[p]=mat;dirty=true;
  for(let y=max(-10,j-1);y<=min(21,j+1);y++)for(let z=max(-34,k-1);z<=min(34,k+1);z++){
   meshRows[rowKey(y,z)]=null
  }
  if(j>=0&&mat&&!original?.[p])bridgeMarks.set(p,[i,k]);else bridgeMarks.delete(p)
 }
 function settleBuilder(){
  while(collision(px,py,pz)&&py<23)py+=1
 }
 function applyIsland(changes){
  world.set(original);meshRows.fill(null);bridgeMarks.clear();
  for(const [index,value] of Object.entries(changes)){
   const p=Number(index);
   if(original[p]===10)continue;
   world[p]=value;
   if(value&&!original[p]&&p>=72*72*11)bridgeMarks.set(p,[p%72-36,Math.floor(p/72)%72-36])
  }
  dirty=true;settleBuilder()
 }
 if(free)applyIsland(saved.isles);
 function undoEdit(){
  resetBefore=0;
  if(!edits.length){say('No edits to undo yet');return}
  const prev=edits.pop();
  if(prev.cells){for(const p of prev.cells)writeTile(...p,0,false)}
  else if(Array.isArray(prev)){writeTile(...prev,false);settleBuilder()}
  else{saved.isles=prev;applyIsland(prev);changed=true}
  g.fx('click');say('Undone')
 }
 function resetIsland(){
  if(!(t<resetBefore)){resetBefore=t+4;say('Tap Reset again to clear this island',4);return}
  resetBefore=0;edits.push(saved.isles);saved.isles={};applyIsland(saved.isles);
  px=.5;pz=-7.5;py=1;pitch=-.118;yaw=0;vx=vy=vz=0;
  changed=true;save();g.fx('clear');say('Island reset  •  Undo to restore')
 }
 function place(i,j,k,m,bridge=false){
  if(abs(i)>33||abs(k)>33||j< -9||j>20||get(i,j,k))return;
  if(i+1>px-.28&&i<px+.28&&j+1>py+.01&&j<py+1.78&&k+1>pz-.28&&k<pz+.28)return;
  if(!free&&stocks[m]<=0){say('Mine more '+names[m].toLowerCase()+' first');return}
  if(!free)stocks[m]--;
  writeTile(i,j,k,m);placed++;
  if(free||placed<=50)point(bridge?3:5);
  g.fx('click');swing=.23;swingKind=1;
  if(free&&placed%25===0)say(placed+' blocks crafted!');
 }
 function bridge(x,z){
  if(!free&&!on)return;
  let h=hypot(x,z);if(h<.1){x=sin(yaw);z=cos(yaw);h=1}
  let level=Math.round(py)-1;
  for(let step=1.06;step<=1.9;step+=.7){
   let i=floor(px+x/h*step),k=floor(pz+z/h*step);
   if(get(i,level,k))continue;
   let m=free?selected:stocks[3]?3:stocks[selected]?selected:stocks.findIndex(q=>q>0);
   if(m<1){say('Mine blocks for your bridge');return}
   place(i,level,k,m,true);break;
  }
 }
 function act(build,x=480,y=270){
  let target=hit(x,y);cd=.21;
  if(!target){say(build?'Aim at a block face to build':'Aim at a closer block',1);return}
  let {i,j,k,old,mat}=target;
  if(build&&free&&stamp){swingKind=1;printStamp(old)}
  else if(build)place(...old,selected);
  else if(mat===10)say('Ancient stone • unbreakable');
  else{
   lastCrack={i,j,k,old:old.slice(),t:.17,col:slotCols[loot[mat]]||'#fff'};
   writeTile(i,j,k,0);swing=.26;swingKind=0;mineProg=0;
   let m=loot[mat];stocks[m]+=mat===7?3:1;
   g.fx('hit');g.note?.(50+m*3,.07,'triangle',.13);g.burst(x,y,slotCols[m],14);
   if(++dug<=60)point(2);
   if(!free)g.popup(clamp(x,75,885),clamp(y-19,65,465),(mat===7?'+3 ':'+1 ')+names[m]);
  }
 }
 function key(k){
  if(free&&k==='KeyB'){cycleStamp();return}
  if(free&&k==='KeyZ'){undoEdit();return}
  if(k==='Space')jump=.14;
  else if(k==='KeyE'||k==='KeyF')act(k==='KeyE');
  else if(k==='KeyQ')bridge(vx,vz);
  else if(/^Digit[1-6]$/.test(k))selectSlot(+k[5]);
 }
 function touch(type,x,y,id,button){
  if(type==='down'){
   if(free&&x>=310&&x<=510&&y>=72&&y<=122){cycleStamp();return}
   if(free&&y<=83&&x>=306&&x<650){if(x<446)undoEdit();else resetIsland();return}
   let role='look',initial={x,y,sx:x,sy:y,button,drag:false};
   let b=buttons.find(b=>hypot(x-b[1],y-b[2])<b[3]+8);
   if(b)role=b[0];
   else if(x<218&&y>321&&!touched('pad'))role='pad';
   else if(y>=463&&x>255&&x<705){role='item';selectSlot(1+floor((x-255)/75))}
   fingers.set(id,{...initial,role});
   if(role==='jump')jump=.15;
   if(role==='mine'||role==='build')act(role==='build');
   if(role==='bridge')bridge(vx,vz);
  }
  let a=fingers.get(id);if(!a)return;
  if(type==='move'||type==='down'){
   if(a.role==='pad'){
    let f=max(57,hypot(x-108,y-431));padX=(x-108)/f;padY=(431-y)/f;
   }
   if(a.role==='look'){
    if(hypot(x-a.sx,y-a.sy)>4)a.drag=true;
    if(a.drag){yaw+=(x-a.x)*.0052;pitch=clamp(pitch-(y-a.y)*.0052,-1.52,1.52)}
    a.x=x;a.y=y
   }
  }else{
   if(a.role==='pad')padX=padY=0;
   if(type==='up'&&a.role==='look'&&!a.drag&&hypot(x-a.sx,y-a.sy)<8)act(a.button===2,x,y);
   fingers.delete(id);
  }
 }
 function pointer(type,x,y,b){touch(type,x,y,1,b)}
 function cancel(){padX=padY=jump=0;fingers.clear()}
 function onGold(){
  return !free&&on&&get(floor(px),Math.round(py)-1,floor(pz))===5
 }
 function update(dt){
  if(ended)return;
  t+=dt;ttl-=dt;stepLift*=1-dt*16;
  slotToast=max(0,slotToast-dt);slotPulse=max(0,slotPulse-dt*4.2);
  if(lastCrack&&(lastCrack.t-=dt)<=0)lastCrack=null;
  if(storm&&t>=100){ended=true;g.over('The tempest arrived',found+' of 6 crystals secured');return}
  blink-=dt;cd-=dt;jump-=dt;swing=max(0,swing-dt);
  yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.08;
  pitch=clamp(pitch+(held('ArrowUp')-held('ArrowDown'))*dt*1.38,-1.52,1.52);
  let a=held('KeyD')-held('KeyA')+padX,b=held('KeyW')-held('KeyS')+padY;
  lift=max(0,lift-dt);
  const spreading=!free&&!on&&(held('Space')||touched('jump'));
  gliding=spreading&&vy<=0;
  lean+=((gliding||lift>.1 ? .27 : 0)-lean)*dt*6;
  let pace=(free?6.6:gliding?8.9+wings*.45:spreading&&lift>0?8:5.15)/max(1,hypot(a,b));
  let ax=(a*cos(yaw)+b*sin(yaw))*pace,az=(b*cos(yaw)-a*sin(yaw))*pace;
  vx+=(ax-vx)*dt*20;vz+=(az-vz)*dt*20;
  walk+=(min(1,hypot(vx,vz)/4)*(on&&!free?1:0)-walk)*dt*16;steps+=dt*hypot(vx,vz)*2.2;
  const miningHeld=held('KeyF')||touched('mine');
  if(miningHeld){
   const tgt=hit();
   mineProg=tgt&&tgt.mat!==10?clamp(1-max(0,cd)/.21,0,1):0;
  }else mineProg=max(0,mineProg-dt*5.5);
  if(cd<=0&&(held('KeyE')||held('KeyF')||touched('build')||touched('mine')))act(held('KeyE')||touched('build'));
  if(held('KeyQ')||touched('bridge')){
   bridge(ax,az);
   if(on&&!free&&!stocks.some(n=>n>0)&&!get(floor(px+ax*.12),Math.round(py)-1,floor(pz+az*.12))){
    vx=vz=0;say('Out of blocks • mine with F or tap',1)
   }
  }
  if(on)coyote=.11;else coyote-=dt;
  if(free)vy=((held('Space')||touched('jump')?1:0)-(held('ShiftLeft')||held('ShiftRight')||touched('descend')?1:0))*5.7;
  else if(jump>0&&coyote>0){
   const spring=onGold();
   vy=spring?19.8:8.7;jump=coyote=0;on=false;g.fx('jump');
   if(spring){
    lift=1.1;g.medal(0);g.burst(480,402,'#ffdd70',18);
    g.ring?.(480,380,'#ffde65',120);g.note?.(72,.14,'triangle',.18);
    say('Hold Jump to glide • steer with movement',2.4)
   }
  }else if(gliding)vy=max(-2.35,vy-dt*13);
  else vy-=dt*22;
  for(let axis=0;axis<2;axis++){
   let x=clamp(px+(axis?0:vx*dt),-34,34),z=clamp(pz+(axis?vz*dt:0),-34,34);
   if(!collision(x,py,z)){px=x;pz=z}
   else if(on&&!free&&!collision(x,py+1,z)&&!collision(px,py+1,pz)){py+=1;px=x;pz=z;stepLift=.86}
  }
  let y=py+vy*dt;on=false;
  if(collision(px,y,pz)){on=vy<=0;py=on?Math.round(py):floor(py+1.78)+.219;vy=0}
  else py=free?clamp(y,-10,24):y;
  if(on){gliding=false;lift=0}
  for(const shrine of shrines){
   if(shrine.got||hypot(px-shrine.x,pz-shrine.z,py-4)>1.96)continue;
   shrine.got=true;wings++;stocks[5]+=2;hearts=min(3,hearts+1);
   point(350);g.medal(1);g.fx('clear');g.burst(480,244,'#ffcd56',38);
   g.ring?.(480,250,'#ffcd56',145);g.note?.(79,.22,'triangle',.22);
   g.popup(480,211,shrine.title+' wing +350','#ffeca4');
   say('Faster glide • +2 Sunblocks'+(hearts<3?' • +1 heart':''),2.8)
  }
  if(py< -10.5){
   gliding=false;lift=0;hearts--;g.fx('boom');g.shake(5);
   if(!hearts){ended=true;g.over('Lost in the clouds',found+' of 6 crystals secured');return}
   px=.5;pz=-7.5;py=2;while(collision(px,py,pz))py++;
   vx=vy=vz=yaw=stepLift=0;pitch=-.118;blink=.55;say('Hold Q or Bridge to cross gaps',3)
  }
  for(let gem of gems){
   if(gem.got||hypot(px-gem.x,pz-gem.z,py+1-gem.y)>1.45)continue;
   gem.got=true;found++;point(150);g.fx('score');g.burst(480,266,'#72fff8',30);g.ring?.(480,266,'#64f5fa',115);g.note?.(69+found*2,.16,'triangle',.2);g.popup(480,245,'+150','#97fffd');
   say(found===6?'Arch opened! Return to the violet star':found===1?'Follow the diamonds on your map':found+' / 6 crystals • Hold Q to bridge',2.6)
  }
  if(!free&&found===6&&hypot(px-.5,pz-6.5,py-1)<1.6){
   if(wings===4)g.medal(2);
   point((storm?750:0)+hearts*200+max(0,600-floor(t)*2));ended=true;g.fx('clear');g.over('Isles restored!',Math.floor(t)+' seconds • '+wings+'/4 wings • '+placed+' built')
  }
 }
 function project(x,y,z){
  let a=x-px,b=y-eye,d=z-pz,h=a*sy+d*cy,f=h*cp+b*sp;
  if(f<=.03)return;
  let s=focal*zoom/f;
  return [480+(a*cy-d*sy)*s,270+(h*sp-b*cp)*s,s,f]
 }
 function glow(x,y,r,tint){
  let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,tint+'a0');grad.addColorStop(1,tint+'00');D(x,y,r,grad)
 }
 function mixHex(a,b,k){
  const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);
  const r=Math.round(((p>>16)&255)*(1-k)+((q>>16)&255)*k);
  const g0=Math.round(((p>>8)&255)*(1-k)+((q>>8)&255)*k);
  const b0=Math.round((p&255)*(1-k)+(q&255)*k);
  return 'rgb('+r+','+g0+','+b0+')'
 }
 const clouds=Array.from({length:38},(_,i)=>[i*tau/38,rng()*.35-.12,rng()*120+70]);
 let goldHour=0;
 function skybox(){
  goldHour=storm?0:.5-.5*cos(t*.045);
  fogR=storm?172:Math.round(147+(252-147)*goldHour);
  fogG=storm?112:Math.round(228+(198-228)*goldHour);
  fogB=storm?190:Math.round(245+(156-245)*goldHour);
  let h=270+sp*focal*zoom;
  const skyGrad=storm
   ?G(h-445,h+430,'#231057','#8641b3','#ff997e','#c2649c','#5a448e')
   :G(h-435,h+430,
     mixHex('#1689ea','#2b3f8c',goldHour),
     mixHex('#54ccff','#df7d76',goldHour),
     mixHex('#d3faff','#ffd794',goldHour),
     mixHex('#b3d4ff','#f0a47d',goldHour),
     mixHex('#788bd7','#5f4e8e',goldHour));
  R(0,0,960,540,skyGrad);
  if(!storm&&goldHour>.08){
   c.save();c.globalAlpha=goldHour*.32;
   R(0,h-130,960,260,G(h-130,h+130,'#ffae5200','#ffba63cc','#ff8b5400'));
   c.restore()
  }
  const arcAng=-.48+goldHour*.92,sunElev=storm?36:44-27*goldHour;
  const sun=project(px+sin(arcAng)*100,eye+sunElev,pz+cos(arcAng)*100);
  if(sun){
   let [x,y]=sun;
   glow(x,y,185+goldHour*55,goldHour>.4?'#ffbe63':'#fff6a2');
   R(x-38,y-38,76,76,goldHour>.4?'#ffc97855':'#fff9aa50');
   R(x-31,y-31,62,62,goldHour>.4?'#ffdf9a88':'#fff9aa7a');
   R(x-24,y-24,48,48,'#fffef0')
  }
  const cTop=storm?'#ffdbc990':goldHour>.35?'#ffe6ba9c':'#fffffb96';
  const cMid=storm?'#d89ac284':goldHour>.35?'#ffc99e8a':'#fff9ee88';
  const cBot=storm?'#9568a866':goldHour>.35?'#e2998e70':'#ffffff67';
  for(let i=0;i<clouds.length;i++){
   let [a,b,w]=clouds[i],j=a+t*.006,wave=project(px+sin(j)*110,eye+b*110-py,pz+cos(j)*110);
   if(!wave)continue;
   let [x,y,s]=wave;if(x< -380||x>1300||y< -180||y>720)continue;
   w*=s/6;x-=w*.5;
   R(x,y,w,w*.125,cBot);R(x+w*.13,y-w*.09,w*.58,w*.1,cMid);R(x+w*.24,y-w*.172,w*.31,w*.09,cTop);
  }
  if(storm)c.globalAlpha=.68;
  for(let i=0;i<23;i++){
   let a=i*2.4,p=project(px+sin(a)*76,eye-5+sin(a*7)*4-py,pz+cos(a)*76);
   if(!p||p[0]<-300||p[0]>1260)continue;
   let [x,y,s]=p,w=s*(7+i%8);
   R(x-w,y,w*2,w*.33,'#87c2ec');R(x-.7*w,y+w*.33,1.2*w,.31*w,'#96c6f5');R(x-.4*w,y+w*.64,.57*w,.4*w,'#a9cffa');
   R(x-w,y-.1*w,2*w,.1*w,'#82d6db');
   R(x-.52*w,y-.45*w,.77*w,.36*w,'#8acbe6');R(x-.52*w,y-.48*w,.77*w,.065*w,'#a2eddc');
   R(x-.33*w,y-.86*w,.12*w,.39*w,'#7fb0df');R(x-.54*w,y-1.02*w,.55*w,.37*w,'#6fcacb');
   R(x-.44*w,y-1.11*w,.3*w,.14*w,'#8dd8db');
   if(i%3){
    R(x+.35*w,y-.105*w,.27*w,w*2.1,G(y,y+w*2,'#a6fcff','#66cbfa90','#6db8ee00'));
    for(let j=0;j<6;j++)R(x+(.35+.035*j)*w,y+((t*.7+.58*j)%1.5)*w,.03*w,.22*w,'#f3ffff71')
   }
  }
  c.globalAlpha=1
 }
 const portal=tile((x,y)=>rgb((x+y)%7===0?0xebafff:0xb14ff2,1+.12*sin((x+y)*.9)));
 function drawCrack(v,prog){
  if(prog<=.02||!v.every(Boolean))return;
  const cx=(v[0][0]+v[1][0]+v[2][0]+v[3][0])*.25,cy0=(v[0][1]+v[1][1]+v[2][1]+v[3][1])*.25;
  const stage=clamp(Math.ceil(prog*5),1,5);
  c.save();
  c.beginPath();for(const p of v)c.lineTo(p[0],p[1]);c.closePath();c.clip();
  const mix=(p,k)=>[cx+(p[0]-cx)*k,cy0+(p[1]-cy0)*k];
  const reach=.22+stage*.15;
  c.lineCap='square';
  for(let r=0;r<4;r++){
   const a=v[r],b=v[(r+1)%4],midP=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
   const p1=mix(a,reach*.55),p2=mix(a,reach),p3=mix(midP,reach*.82);
   L('rgba(16,18,34,'+(.35+stage*.11)+')',2.5,cx,cy0,p1[0],p1[1],p2[0],p2[1]);
   if(stage>=2)L('rgba(16,18,34,'+(.28+stage*.1)+')',2,p1[0],p1[1],p3[0],p3[1]);
   if(stage>=4)L('rgba(255,255,255,.28)',1.2,cx+1,cy0+1,p1[0]+1,p1[1]+1);
  }
  if(stage>=3){
   c.fillStyle='rgba(12,16,30,'+(.09*stage)+')';c.fill();
  }
  c.restore()
 }
 function scenery(){
  camera();skybox();
  if(dirty)mesh();
  color.fill(0);depth.fill(0);
  for(let i=0;i<faces.length;i++){
   let f=faces[i],x=f.x-px,y=f.y-eye,z=f.z-pz;
   if(f.a*x+f.b*y+f.d*z>0)continue;
   let h=x*sy+z*cy,d=h*cp+y*sp;
   if(d<-.85||abs(x*cy-z*sy)>d*.93+1.2||abs(h*sp-y*cp)>d*.523+1)continue;
   face(f.points,f.tex)
  }
  if(found===6){
   let power=1+.22*sin(t*4);
   face([[-1,5,6.5,0,0,power],[2,5,6.5,15,0,power],[2,1,6.5,15,15,power],[-1,1,6.5,0,15,power]],portal)
  }
  for(let gem of gems)if(!gem.got){
   let {x,y,z}=gem,p=y+.11*sin(3*t+x),a=[x,p+.68,z,0,0,1],b=[x,p-.68,z,0,0,1],ring=[];
   for(let i=0;i<6;i++){
    let theta=t*1.4+i*tau/6;
    ring.push([x+sin(theta)*.43,p+.13,z+cos(theta)*.43,0,0,1])
   }
   for(let i=0;i<6;i++){
    let j=(i+1)%6;
    face([a,ring[i],ring[j]],null,rgb([0x42fbff,0xbefff7,0x12cefa,0xefffff,0x45fff0,0x1fc9ff][i]));
    face([b,ring[i],ring[j]],null,rgb([0x157df0,0x65f8ff,0x0094e8,0x41e5ff,0x02c9ff,0x247afd][i]))
   }
  }
  // Depth-tested, rotating gold feathers and the streams rising from launch pads.
  function ribbon(x,y,z,w,h,angle,tint){
   const dx=cos(angle)*w*.5,dz=sin(angle)*w*.5;
   face([[x-dx,y,z-dz,0,0,1],[x+dx,y,z+dz,0,0,1],[x+dx,y+h,z+dz,0,0,1],[x-dx,y+h,z-dz,0,0,1]],null,rgb(tint))
  }
  for(const [x,y,z] of vents){
   if(get(x,y,z)!==5||get(x,y+1,z))continue;
   for(let i=0;i<9;i++){
    const a=i*2.4+t*2,p=(i/9+t*.85)%1;
    ribbon(x+.5+sin(a)*.42,y+1+p*1.28,z+.5+cos(a)*.42,.08,.22*(1-p)+.04,-yaw,i%2?0xffdf46:0xfff6c1)
   }
  }
  for(const s of shrines)if(!s.got){
   const y=5.74+sin(t*3)*.16,a=-yaw+.55*sin(t*2);
   for(let j=-5;j<=5;j++){
    const x=s.x+.18*j*cos(a),z=s.z+.18*j*sin(a),h=(5-abs(j))*.22+.26;
    ribbon(x,y+j*.19-h*.5,z,.19,h,a,j%2?0xffae2e:0xffde44);
    ribbon(x,y+j*.19+h*.5,z,.19,.14,a,0xfffdd5)
   }
   for(let i=0;i<7;i++)ribbon(s.x+.85*sin(i*5+a),4.1+(i*.73+t*1.4)%3,s.z+.85*cos(i*5+a),.09,.1,-yaw,0xffed81)
  }
  surface.putImageData(bitmap,0,0);
  c.imageSmoothingEnabled=false;c.drawImage(layer,0,0,960,540);
  for(let gem of gems)if(!gem.got){
   let p=project(gem.x,gem.y,gem.z);if(!p)continue;
   let [x,y,s,d]=p;
   if(x<0||x>=960||y<0||y>=540||s>360||depth[floor(y/zoom)*sw+floor(x/zoom)]>1/max(.05,d-.56))continue;
   glow(x,y,s,'#00e6ff');
   for(let i=0;i<9;i++){
    let k=(i/9+t*.51)%1,a=x+s*.67*cos(i*4+t*2),b=y+s*(.58-k*1.5),r=s*.061*sin(k*Math.PI);
    R(a-r,b-r*.22,2*r,r*.44,'#f0ffff');R(a-r*.22,b-r,r*.44,r*2,'#ffffff')
   }
  }
  // Subtle floating sun-mote dust drifting lazily across the sky isles.
  if(!storm){
   c.save();
   for(const m of sunMotes){
    const ang=((m.a-yaw*m.depth+t*m.sp*.22)%tau+tau)%tau;
    const sx=(ang/tau)*1240-140;
    if(sx<-20||sx>980)continue;
    const sy=((m.y-t*11*m.sp+pitch*140*m.depth)%480+480)%480+20;
    const tw=.32+.35*(.5+.5*sin(t*2.4+m.ph))+goldHour*.25;
    c.globalAlpha=tw;
    D(sx,sy,m.r*(1+goldHour*.35),goldHour>.35?'#ffe29a':'#fffbe0');
    if(m.r>2.6)D(sx,sy,m.r*2.4,goldHour>.35?'#ffbe6028':'#fff6ba24')
   }
   c.restore()
  }
  if(gliding||lift>.1){
   // Glide-wind speed streaks around viewport edges.
   c.save();
   const wf=gliding?1:clamp(lift/.6,0,1);
   for(let i=0;i<18;i++){
    const side=i%2?1:-1,phase=(t*2.9+i*.27)%1;
    const ang=(side>0?-.45:Math.PI-.45)+(i*.11%.9);
    const r0=210+phase*240,r1=r0+75+phase*95;
    c.globalAlpha=wf*sin(phase*Math.PI)*.48;
    L(i%3?'#e8ffff':'#ffe89a',i%3?1.8:2.6,480+cos(ang)*r0,270+sin(ang)*r0*.64,480+cos(ang)*r1,270+sin(ang)*r1*.64)
   }
   c.restore()
  }
  if(gliding||lift>.3){
   for(let side of [-1,1])at(side===1?960:0,322+6*sin(t*4),0,()=>{
    c.scale(-side,1);
    for(let i=0;i<5;i++){
     const y=34*i,w=230-i*26;
     P('#372761',0,y-33,w+7,y+39,w-44,y+56,0,y+23);
     P(i%2?'#ffb446':'#ffde65',0,y-26,w-3,y+39,w-46,y+49,0,y+15);
     P('#fff6c9',0,y-26,w-3,y+39,w-46,y+32,0,y-10)
    }
   })
  }
  function faceCorners(i,j,k,old){
   const v=[];
   for(let a=0;a<4;a++)v.push(project(i+(old[0]!==i?Number(old[0]>i):Number(a===1||a===2)),j+(old[1]!==j?Number(old[1]>j):Number(a>=2)),k+(old[2]!==k?Number(old[2]>k):old[0]===i?Number(a>=2):Number(a===1||a===2))));
   return v
  }
  let target=hit();
  if(target){
   let {i,j,k,old,mat}=target,v=faceCorners(i,j,k,old);
   if(free&&stamp)for(const [x,y,z] of blueprint(old)){
    const p=project(x+.5,y+.5,z+.5);if(!p)continue;
    let [u,w,s]=p;c.globalAlpha=.55;mini(u,w,selected,min(4,s/36)*.86);c.globalAlpha=1
   }
   if(v.every(Boolean)){
    c.beginPath();for(let p of v)c.lineTo(p[0],p[1]);c.closePath();
    c.fillStyle='#fcffff18';c.fill();c.strokeStyle='#ffffffe6';c.lineWidth=2;c.stroke();
    if(mineProg>.02&&mat!==10)drawCrack(v,mineProg)
   }
  }
  if(lastCrack){
   const cv=faceCorners(lastCrack.i,lastCrack.j,lastCrack.k,lastCrack.old);
   if(cv.every(Boolean)){
    c.save();c.globalAlpha=clamp(lastCrack.t/.17,0,1);
    drawCrack(cv,1);
    c.restore()
   }
  }
  if(storm){
   R(0,0,960,540,G(0,540,'#7534bb22','#ff703920','#84257144'));
   for(let i=0;i<55;i++){
    let x=(i*175.2+t*118)%1020-35,y=(i*111.7+t*385)%580-30;
    L('#ecf7ff66',1.7,x,y,x+4,y+12)
   }
  }
  if(blink>0){c.globalAlpha=blink;R(0,0,960,540,'#ff4762');c.globalAlpha=1}
 }
 const plate='#101d39d9',line='#daf7ff67',aqua='#64f5fa';
 function mini(x,y,m,s){
  const palette=[[],['#9ee275','#419f6a','#306677'],['#c3cde9','#899ac3','#59639f'],['#ffe0a2','#eca763','#aa6046'],['#ffbcdd','#ff8fb3','#d34880'],['#fff295','#ffc54e','#cf722c'],['#cdffff','#7eeeff','#3a9ede']][m];
  at(x,y,0,()=>{
   c.scale(s,s);
   P(palette[0],0,-16,17,-8,0,0,-17,-8);
   P(palette[1],-17,-8,0,0,0,18,-17,10);
   P(palette[2],0,0,17,-8,17,10,0,18);
   if(m===3)L('#7744347a',2,-17,1,0,9,17,1);
   L('#ffffff61',1,-17,-8,0,0,17,-8)
  })
 }
 function map(){
  rr(c,797,14,148,148,18,plate,line,2);
  at(871,88,0,()=>{
   for(let [x,z,r,k] of islands){
    let a=x*2.23,b=-z*2.23,w=r*2.21,col=k===4?'#fb84bb':k===6?'#92dcff':k===9?'#ffc86f':'#4ec299';
    R(a-w,b-w*.63,w*2,w*1.26,col);R(a-w*.67,b-w,w*1.34,w*2,col);
   }
   for(let [x,z] of bridgeMarks.values())if(abs(x)<30&&abs(z)<30)R(x*2.23-1,-z*2.23-1,2.5,2.5,'#fcde91');
   for(const s of shrines){
    const x=(s.x-.5)*2.23,y=(.5-s.z)*2.23;
    R(x-8,y-8,16,16,s.got?'#60ae82':'#ae6847');
    if(s.got)L('#fff',2,x-4,y,x-1,y+3,x+5,y-4);
    else P('#ffe678',x-6,y+6,x-4,y-2,x+6,y-7,x+4,y+2)
   }
   for(let [i,j,k] of vents)if(!j&&get(i,j,k)===5)R(i*2.23-2,-k*2.23-2,4,4,'#ffd971');
   let q=-6*2.23;P('#8736e9',0,q-8,8,q,0,q+8,-8,q);T('✦',0,q,15,'#ffc7ff');
   for(let d of gems)if(!d.got){
    let x=(d.x-.5)*2.23,y=(.5-d.z)*2.23,r=6+sin(t*3);
    P('#0a4986',x,y-r-2,x+r+1,y,x,y+r+2,x-r-1,y);P('#7bffff',x,y-r,x+r-1,y,x,y+r,x-r+1,y)
   }
   at(clamp((px-.5)*2.23,-64,64),clamp((.5-pz)*2.23,-64,64),yaw,()=>{
    P('#103361',0,-12,-9,8,0,5,9,8);P('#fff',0,-9,-6,5,0,2,6,5)
   })
  })
 }
 function tool(){
  const sw=swing>0?sin((1-swing/.26)*Math.PI):0;
  const chop=swing>0?Math.pow(sw,1.35):0;
  const mineHoldBob=mineProg>.02?sin(mineProg*Math.PI)*18:0;
  const tx=678+walk*sin(steps*.5)*8-chop*122-mineHoldBob*1.6;
  const ty=432+sin(steps)*walk*5+sin(t*2)*3-chop*36+(swing>0?chop*chop*52:0)-mineHoldBob*.6;
  const rot=-.7-chop*(swingKind?0.55:1.15)-mineProg*.42;
  if(chop>.25&&!swingKind){
   c.save();c.globalAlpha=chop*.42;
   c.beginPath();c.arc(tx+24,ty+10,88,-2.45,-1.25);c.strokeStyle='#88ffff';c.lineWidth=11*chop;c.stroke();
   c.restore()
  }
  at(tx,ty,rot,()=>{
   c.scale(6,6);
   R(-1,-11,4,33,'#25224c');R(0,-10,2,31,'#ac5745');R(0,-9,.85,30,'#ffb96b');
   R(-1,-5,4,2,'#fbb157');R(-1,-3,4,1,'#54345a');
   for(let i=-9;i<=9;i++){
    let h=floor(i*i*.068),d=abs(i)>6?3:4;
    R(i-1,-12+h,3,d+2,'#1d2850');
   }
   for(let i=-9;i<=9;i++){
    let h=floor(i*i*.068),d=abs(i)>6?3:4;
    R(i,-11+h,1,d,'#0c82c9');R(i,-11+h,1,d-1,'#12ead8');R(i,-11+h,1,1,'#d7fffc')
   }
   R(-1,-12,3,6,'#854043');R(-1,-12,3,4,'#ffb431');R(-1,-12,2,2,'#fff3a1')
  })
 }
 function hud(){
  R(0,0,960,100,G(0,100,'#15326750','#0c164700'));
  rr(c,16,15,free?270:304,69,14,plate,line,2);
  if(!free){
   for(let i=0;i<3;i++){
    let x=46+i*30,y=37;
    P('#401f46',x-13,y-6,x-7,y-12,x,y-7,x+7,y-12,x+13,y-6,x+13,y+1,x,y+13,x-13,y+1);
    P(i<hearts?'#ff547c':'#514a65',x-11,y-5,x-6,y-10,x,y-5,x+6,y-10,x+11,y-5,x+11,y,x,y+10,x-11,y);
    if(i<hearts)R(x-7,y-6,4,4,'#ffd6b7');
   }
   P(aqua,151,24,160,36,151,48,142,36);T(found+' / 6',171,37,21,'#fff','left');T('CRYSTALS',226,37,13,aqua,'left');
   rr(c,16,91,232,37,11,plate,line);
   P('#ffdc56',31,119,34,107,48,100,44,112);
   T(wings+' / 4   WING SHRINES',58,110,16,'#ffdf80','left');
   T(found===6?'Enter the violet arch' :storm?'Mine blocks • bridge with Q':'Walk to the cyan diamonds',32,64,17,'#ebf5ff','left')
  }else{
   T('CREATIVE  •  '+placed+' built',32,37,20,aqua,'left');T('Fly with Space and Shift',32,63,17,'#fff','left');
   rr(c,311,74,198,45,12,plate,line,2);T('B  •  '+shapes[stamp]+' stamp',410,97,18,'#ffdf80');
   for(const [label,x,w] of [['Undo · Z',311,127],[t<resetBefore?'Confirm reset':'Reset island',452,185]]){
    rr(c,x,17,w,47,12,plate,line,2);T(label,x+w/2,42,18,x===452&&t<resetBefore?'#ffab83':aqua)
   }
  }
  if(storm){
   rr(c,397,16,166,43,13,plate,line,2);
   T('TEMPEST  '+max(0,Math.ceil(100-t))+'s',480,39,20,t>80?'#ff8390':'#ffe2bd')
  }
  map();
  for(let s of [6,2]){
   let col=s===2?'#fff':'#101c3a99';L(col,s,469,270,491,270);L(col,s,480,259,480,281)
  }
  if(mineProg>.02){
   c.beginPath();c.arc(480,270,16,-Math.PI/2,-Math.PI/2+tau*mineProg);
   c.strokeStyle='#ffdf72';c.lineWidth=3;c.stroke()
  }
  D(108,431,75,'#101e4257',75,line,2);
  for(let j=0;j<4;j++)at(108,431,j*tau/4,()=>P('#fff9',-10,-54,0,-64,10,-54));
  D(108+padX*51,431-padY*51,32,'#d4eeff80',32,'#fff9',2);
  for(let [key,x,y,r] of buttons){
   let active=touched(key);D(x,y,r,active?'#124e7dee':plate,r,active?aqua:line,2);
   if(key==='mine'){L('#ffc486',6,x-10,y+3,x+8,y-17);L(aqua,7,x-10,y-22,x+1,y-22,x+14,y-10,x+14,y)}
   else if(key==='build')mini(x,y-9,3,.78);
   else if(key==='bridge'){for(let i=-1;i<=1;i++)R(x-14,y-13+i*7,28,5,'#ffce87')}
   else at(x,y-9,key==='descend'?tau*.5:0,()=>P('#fafbff',0,-14,-15,0,-5,0,-5,12,5,12,5,0,15,0));
   T(key==='jump'?(free?'UP':onGold()?'SOAR':!on?'GLIDE':'JUMP'):key==='descend'?'DOWN':key.toUpperCase(),x,y+16,14,'#fff')
  }
  rr(c,254,465,452,66,13,plate,line,2);
  for(let i=1;i<=6;i++){
   let x=292+(i-1)*75,sel=i===selected,liftY=sel?-3-slotPulse*3:0;
   if(sel){
    c.save();c.shadowColor=slotCols[i];c.shadowBlur=12+slotPulse*8;
    rr(c,x-34,469+liftY,68,58,10,'#1b5c7d',slotCols[i],3);
    c.restore()
   }else{
    rr(c,x-33,470,66,56,9,'#1021449f','#a8e7ff28',1)
   }
   T(i,x-22,482+liftY,13,sel?'#fff':'#bbe0ff');mini(x-1,494+liftY,i,sel?1.04:.96);
   T(free?'∞':stocks[i],x+24,513+liftY,free?22:16,sel?'#fff8d6':'#fff','right')
  }
  if(slotToast>0){
   const a=clamp(slotToast/.55,0,1),col=slotCols[selected];
   const label=names[selected].toUpperCase()+'  ·  '+slotHints[selected];
   c.save();c.globalAlpha=a;c.font='bold 15px Arial';
   const w=c.measureText(label).width+42,ty=426-slotPulse*5;
   rr(c,480-w/2,ty,w,31,10,'#0b1630eb',col,1.8);
   D(480-w/2+15,ty+15.5,4.5,col);
   T(label,480+6,ty+16,15,'#fff');
   c.restore()
  }
  let warn=!free&&on&&!held('KeyQ')&&!touched('bridge')&&min(abs(px-.5),abs(pz-.5))<1.7&&abs(max(abs(px-.5),abs(pz-.5))-13.5)<4.6;
  if(ttl>0||t<7||warn||onGold()||gliding){
   let words=onGold()?'Hold Jump on gold to soar • steer to a wing':gliding?'Gliding • release Jump to land':warn?'Hold Q or Bridge while crossing':ttl>0?tip:storm?'100 seconds • Mine trees for extra planks':free?'Drag to look  •  Tap to mine  •  E to build':'Jump from gold • hold Jump to glide';
   c.font='bold 17px Arial';let w=c.measureText(words).width+36,by=slotToast>0?383:407;
   rr(c,480-w/2,by,w,38,12,plate,line);T(words,480,by+20,17,'#fff')
  }
 }
 function draw(){scenery();if(!gliding&&lift<.3)tool();hud()}
 return {update,draw,key,pointer,touch,cancel}
}

// === playhighway ===
function playhighway(g){
 const {c,R,D,L,P,G,T,ax,pi}=spTools(g),{sin,cos,abs,min,max,floor}=Math;
 const endless=g.mode===1,lanes=[-5.7,-1.9,1.9,5.7],gates=[1400,3080,5030],districts=['SUNSET BAY','GLASS HEIGHTS','NEON QUAY'];
 const palettes=[
  ['#291069','#9930af','#ff6b73','#ffd170','#ffb74a','#ff285f','#bc437c','#632176','#281455','#683895'],
  ['#130b4a','#4334ad','#d749b1','#ff8e6c','#ff996f','#ff347c','#9238a0','#342075','#151050','#413594'],
  ['#080e3a','#142997','#4558ce','#e56bc3','#a7faff','#c66bff','#5c39a6','#261577','#0e0c40','#292270']];
 const trafficPaint=[
 ['#fffdd5','#ffb921','#d65d11'],['#d7fbff','#619dfe','#3444b7'],['#fff','#dbd9fe','#8074bb'],
 ['#f6b0ff','#9c54ed','#5d24ab'],['#bcfff1','#0ddaaf','#147090'],['#fbebff','#fd79ac','#c42c92']];
 let t=0,m=0,v=32,x=1.9,dx=0,flash=0,shield=0,nitro=52,tap=0,boost=false,brake=false;
 let level=0,clock=32,hp=3,passed=0,combo=0,comboTime=0,bonus=0,notice='',noteT=0;
 let steer=0,skid=0,edge=0,done=false,run=0,startRow=0,prevFree=1,cam=0;
 let gear=1,shiftFlash=0,swoosh=null;
 const cars=[],fingers=new Map(),dust=[],tracks=[];
 const gold='#ffda59',wings=[],flight=2.45;
 let air=0,lift=0,rush=0,crush=0,launchCount=0,slam=0,hoops=0,nextRamp=0;
 const hits=[];
 // The ramp convoy moves with traffic. Rings sit on a ballistic arc at fixed world coordinates.
 function jump(ramp){
  g.medal(0);launchCount++;air=flight;hoops=0;rush=0;
  v=max(v,70+min(5,level)*7);
  const dir=ramp.x<0?1:-1;
  wings.length=hits.length=0;
  for(let j=0;j<3;j++){
   const at=.63+j*.69;
   const offset=j===2 && launchCount%2===0?0:j*2.85;
   wings.push({z:m+v*at,x:ramp.x+dir*offset,h:height(at)+.91,ring:true})
  }
  g.fx('shoot');g.burst(480+x*14,440,gold,25);g.ring?.(480+x*14,430,gold,95);
  say('STEER THROUGH RINGS',1)
 }
 function height(u){return 4*2.78*u*(flight-u)/(flight*flight)}
 function fly(dt){
  air=max(0,air-dt);lift=height(air);
  if(wings.length&&m>=wings[0].z){
   const ring=wings.shift();
   hits.push(abs(x-ring.x)<=1.74);
   if(hits[hits.length-1]){
    hoops++;bonus+=150;nitro=min(100,nitro+14);
    g.fx('score');g.burst(480+x*14,398-lift*60,gold,19);
    g.ring?.(480+x*14,398-lift*60,gold,90);g.note?.(68+hoops*4,.13,'triangle',.2);
    if(hoops===3)g.medal(1)
   }
  }
  if(!air){
   slam=.36;shield=max(shield,.56);g.shake(4);g.fx('clear');
   g.burst(480+x*14,441,gold,30);
   if(hoops===3){
    crush=0;rush=3;shield=0;boost=true;
    g.flash?.('#ffda59',.22);g.ring?.(480+x*14,440,gold,140);
    say('PERFECT  •  FREE NITRO',1.25)
   }else say(hoops+' / 3   •   LANDING',1)
  }
 }
 const bend=d=>.00255*sin(d/93-.55)+.00112*sin(d/49-.2);
 // Rows keep an escape lane open and have matching average speed.
 function populate(){
  const heat=endless?min(6,m/1300):level;
  while(run<m+435){
   run+=startRow===0?110:rand(63,87)-heat*4;
   const target=lanes.map((_,i)=>i);
   let free=clamp(prevFree+floor(rand(-1.95,1.95)),0,3);
   if(startRow===0)free=1;
   prevFree=free;
   target.splice(free,1);
   let n=startRow===0?1:min(3,1+(gameRoll()<.50+.105*heat)+(gameRoll()<.11*heat));
   for(let i=0;i<n;i++){
    const lane=startRow===0?2:target.splice(floor(rand(0,target.length)),1)[0];
    cars.push({z:run,x:lanes[lane]+rand(-.13,.13),van:startRow>0&&gameRoll()<.25,
      paint:trafficPaint[floor(rand(0,6))],phase:rand(0,6.28),swept:false,spin:0,side:0});
   }
   if(run>=nextRamp){
    cars.push({z:run,x:lanes[free],ramp:true});
    nextRamp=run+270+min(5,level)*50
   }
   startRow++
  }
 }
 populate();
 function key(k){
  if(k==='Space'||k==='ArrowUp'||k==='KeyW')tap=.58
 }
 function touch(type,X,Y,id){
  if(type==='cancel'||type==='up'){fingers.delete(id);return}
  const old=fingers.get(id);
  if(!old&&type!=='down')return;
  if(old?.drag){old.x=clamp(old.at+(X-old.from)*.022,-7,7);return}
  if(Y>359&&X<263)fingers.set(id,{dir:X<132?-1:1});
  else if(Y>359&&X>690){
   if(X>824&&!old?.go)tap=.58;
   fingers.set(id,X>824?{go:1}:{stop:1})
  }else if(!old)fingers.set(id,{drag:true,from:X,x,at:x})
 }
 function cancel(){fingers.clear();tap=0}
 function say(s,len=1.4){notice=s;noteT=len}
 function getScore(){return floor(m+bonus)}
 function finish(win){
  done=true;
  if(win)bonus+=100*clock;
  g.score(getScore());
  g.over(win?'Tour complete':endless?'Run ended':'Out of time',passed+' overtakes · '+(win?clock.toFixed(1)+'s to spare':(m/1000).toFixed(2)+' km'))
 }
 function update(dt){
  if(done)return;
  t+=dt;tap-=dt;noteT-=dt;shield-=dt;flash-=dt;comboTime-=dt;
  shiftFlash=max(0,shiftFlash-dt);
  if(swoosh&&(swoosh.t-=dt)<=0)swoosh=null;
  if(comboTime<=0)combo=0;
  brake=g.down('ArrowDown')||g.down('KeyS');
  let turn=ax(),gas=tap>0||g.down('Space')||g.down('ArrowUp')||g.down('KeyW');
  for(const f of fingers.values()){
   if(f.dir)turn=f.dir;if(f.stop)brake=true;if(f.go)gas=true;
   if(f.drag)turn=clamp((f.x-x)*2.8-dx*.17,-1,1)
  }
  rush=max(0,rush-dt);slam=max(0,slam-dt);
  const oldBoost=boost;
  boost=rush>0||(!air&&gas&&!brake&&nitro>(boost?0:6));
  if(boost&&!rush){
   nitro=max(0,nitro-34*dt);
   if(!oldBoost){g.fx('shoot');g.flash?.('#5dffff',.13);g.ring?.(480+x*14,442,'#5dffff',96)}
  }
  const kt=bend(m),top=62+min(5,level)*8;
  const vmax=air?v:boost?top+25:brake?30:top;
  v+=clamp(vmax-v,-(brake?41:19)*dt,(boost?66:13)*dt);
  const newGear=clamp(1+floor(v/17.5),1,6);
  if(newGear>gear){shiftFlash=.26;g.note?.(46+newGear*4,.05,'triangle',.09)}
  gear=newGear;
  steer+=(turn-steer)*min(1,dt*18);
  dx+=(turn*(air?9:boost?10.7:brake?7.1:9.3)-(air?0:kt*v*v*.071)-dx)*min(1,dt*(turn?10:14));
  x+=dx*dt;
  edge=abs(x)>6.78;
  if(edge){
   x=clamp(x,-6.96,6.96);
   if(!boost&&!air)v=max(30,v-34*dt)
  }
  skid+=(clamp((abs(dx)-4)*.21,0,1)-skid)*dt*10;
  const ds=v*dt;
  run+=26*dt;nextRamp+=26*dt;
  m+=ds;
  if(air)fly(dt);
  cam+=(boost?1-cam:-cam)*dt*5;
  if(!endless)clock-=dt;
  for(let i=cars.length-1;i>=0;i--){
   let a=cars[i];
   if(a.ramp){
    a.z+=26*dt;
    if(!air&&a.z-m<=3.55&&a.z>=m&&abs(x-a.x)<1.75){
     jump(a);cars.splice(i,1)
    }else if(a.z<m-1)cars.splice(i,1);
    continue
   }
   a.z+=(26+1.9*sin(t*.7+a.phase))*dt;
   const d=a.z-m,gap=abs(a.x-x);
   if(a.spin){a.spin+=dt;a.x+=dt*a.side*15}
   if(!a.swept&&!a.spin&&d<3.55&&d>-3.7&&gap<1.91&&!air&&shield<=0){
    a.spin=.01;a.side=a.x>x?1:-1;a.swept=true;
    if(boost){
     if(rush>0&&++crush===2)g.medal(2);
     bonus+=175;passed++;g.fx('clear');g.shake(3);g.ring?.(480+x*14+a.side*50,388,'#50efff',105);g.popup(480,293,'SMASH  +175','#75ffff')
    }else{
     flash=.43;shield=1.85;combo=0;v=min(v,26);dx=-a.side*4;
     g.fx('hit');g.shake(9);
     if(endless)hp--;else clock-=2;
     say(endless?'IMPACT   −1':'IMPACT   −2 s',1)
    }
    g.burst(480+x*14+a.side*66,383,boost?'#50efff':'#ffd759',28)
   }
   if(!a.swept&&d<-3.7){
    a.swept=true;passed++;
    let close=!air&&gap<3.15&&gap>=1.91&&shield<=0;
    bonus+=25;
    if(close){
     combo=min(combo+1,5);comboTime=4.5;bonus+=100*combo;
     const side=a.x>x?1:-1;
     swoosh={side,t:.34,combo};
     g.ring?.(480+x*14+side*56,396,'#5dffff',84);
     g.note?.(64+combo*3,.14,'triangle',.22);
     g.note?.(76+combo*3,.10,'sine',.14);
     g.popup(480+(x>0?-72:72),289,'CLOSE ×'+combo+'   +'+100*combo,'#b9ffff');
     g.fx('score')
    }
    nitro=min(100,nitro+(close?34:4))
   }
   if(d<-14||a.spin>.72)cars.splice(i,1)
  }
  if((!endless&&clock<=0)||hp<=0){finish(false);return}
  if(m>=(endless?(level+1)*1550:gates[level])){
   level++;
   if(!endless&&level===3){finish(true);return}
   if(!endless)clock+=22;
   bonus+=500;nitro=min(100,nitro+25);
   say(endless?'SECTOR '+(level+1)+'   +500':districts[level]+'   +22 s',2.25);g.fx('clear')
  }
  populate();
  const hardTurn=!air&&(skid>.19||abs(steer)>.48);
  if(hardTurn||(!air&&edge)){
   tracks.push({x,z:m-1});
   const carX=480+x*focal*.024;
   if(edge&&gameRoll()<.65){
    dust.push({x:carX+Math.sign(x)*66,y:448,vx:rand(-95,95)-dx*12,vy:rand(70,150),r:3,life:1,edge:true})
   }
   if(hardTurn&&dust.length<46){
    for(const tire of [-1,1]){
     if(gameRoll()<(skid>.35?.65:.38))dust.push({
      x:carX+tire*60-dx*1.1+rand(-6,6),y:454+rand(-4,4),
      vx:-dx*16+tire*rand(10,36)+rand(-24,24),vy:rand(-55,-18),
      r:rand(7,12),life:1,edge:false,warm:tire===Math.sign(steer)
     })
    }
   }
  }
  for(let i=dust.length-1;i>=0;i--){
   let p=dust[i];p.life-=dt*(p.edge?3.1:2.1);p.x+=p.vx*dt;p.y+=(p.vy||0)*dt;
   if(p.life<0)dust.splice(i,1)
  }
  while(tracks.length&&tracks[0].z<m-7)tracks.shift();
  g.score(getScore())
 }
 const hash=i=>{const f=sin(i*436.23+2)*13333.1;return f-floor(f)};
 const cyan='#5dffff',pink='#ff409c',ink='#100d31',white='#fff8ef';
 function glow(X,Y,r,col){
  let p=c.createRadialGradient(X,Y,0,X,Y,r);
  p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+'00');D(X,Y,r,p)
 }
 const horizon=194;
 function skyline(sh,col){
  R(-10,-10,980,225,G(-8,204,...col.slice(0,4)));
  for(let i=0;i<77;i++)D((hash(i+91)*1200+sh*.3+1200)%1200-120,hash(i)*115,i%19?.85:1.5,'#f0e2ffaf');
  const sx=494+sh*.48,sy=129,rad=81;
  glow(sx,sy,215,col[4]+'9c');
  D(sx,sy,rad,G(47,204,'#fffeaf',col[4],col[5]));
  c.save();c.beginPath();c.arc(sx,sy,rad+1,0,2*pi);c.clip();
  for(let i=0;i<8;i++)R(sx-85,117+i*12,170,1+i*.64,col[2]);c.restore();
  for(let i=0;i<28;i++){
   const u=(hash(i+38)*1350+sh*.2+1350)%1350-140,y=82+68*hash(i+43);
   P('#ffbbb148',u-76,y,u+17,y-1,u+30,y-4,u+90,y,u+24,y+1)
  }
  for(let i=-10;i<27;i++){
   let b=i*61+sh*.65,h=32+hash(i)*48;
   P(col[6],b-116,199,b-21,197-h*.85,b,199-h,b+15,200-h*.85,b+30,193-h*.79,b+94,199)
  }
  for(let j=0;j<2;j++){
   const step=j?39:22;
   for(let i=-11;i<960/step+12;i++){
    let u=i*step+sh*(j?1:.76),w=step*(.56+hash(i+366)*.5);
    if(u<-60||u>985)continue;
    const base=194-15*hash(i+152),
     h=(.32+hash(i+j*234)*.88)*(j?112:91)*(.21+min(1,abs(i*step-494)/239)),y=base-h;
    let face=col[7+j],edge=j?col[9]:col[6];
    R(u,y,w,201-y,face);R(u,y,w*.2,201-y,edge);
    if(i%4===0){
     R(u+w*.2,y-11,w*.6,12,face);R(u+w*.5,y-26,1,24,face);
     D(u+w*.5,y-27,1.25,white)
    }
    if(j){
     R(u,y,w,1.6,i%3?pink:cyan);
     if(i%5===1||i%5===-3)R(u+w*.87,y,1.7,h*.75,pink);
     for(let k=0;k<min(14,h/7);k++){
      if(hash(i*57+k)>.35)
       R(u+w*.32,y+5+7*k,w*(k%2?.4:.28),1.6,k%4?'#b497ef93':i%3?'#ffc4a9':'#56e9ed')
     }
    }
   }
  }
  R(-8,181,976,22,G(181,203,'#fe538500',col[3]+'90'));
  R(-8,200,976,350,G(200,337,col[9],'#151141',ink));
  for(let i=0;i<93;i++){
   const X=(hash(i+411)*1200+sh+1200)%1200-135;
   R(X,201+hash(i+99)*23,hash(i+21)*56,1.4,i%2?'#e675b061':'#b2caff3f')
  }
  for(let i=0;i<41;i++){
   R(hash(i+211)*1040-55,203+hash(i+313)*110,hash(i+8)*68,1.5,i%2?'#67cdff7e':'#fd79aa91')
  }
 }
 const road=z=>-22.05675*sin(z/93-.55)-2.68912*sin(z/49-.2);
 function point(z){
  const d=max(.6,z-m+8),q=focal/d;
  return {x:480+(road(z)-baseX-slope*(z-m)-x*.808)*q,y:horizon+q*3.64,q}
 }
 let slope=0,baseX=0,focal=580;
 function band(a,b,x1,x2,col,height=0){
  const l=a.y-height*a.q,r=b.y-height*b.q;
  P(col,a.x+x1*a.q,l+.3,b.x+x1*b.q,r-.3,b.x+x2*b.q,r-.3,a.x+x2*a.q,l+.3)
 }
 function highway(){
  const end=floor((m+420)/3),start=floor((m-3)/3);
  let b=point(end*3);
  const floorCol=G(horizon,550,'#8c528c','#382855','#231a3c','#302043');
  const sheen=G(horizon,535,'#ffc1ab44','#fe568213','#b7d7ff05');
  R(-10,354,980,200,ink);
  // Far segments project to fractions of a pixel. Group them without changing the simulation.
  for(let i=end-1;i>=start;){
   const stride=i-start>72?6:i-start>36?3:i-start>23?2:1;
   i=Math.max(start,i-stride+1);
   const a=point(i*3);
   band(a,b,-8.62,8.62,floorCol);
   if(i%2===0)band(a,b,-7.7,7.7,'#fffaff05');
   if(a.q>5){
    for(let j=0;j<4;j++){
     const n=hash(i*17+j)*14-7;
     band(a,b,n,n+.014,'#fffafb20')
    }
   }
   band(a,b,-2.3,2.3,sheen);
   for(const side of [-1,1]){
    const s=side>0?pink:cyan;
    band(a,b,7.53*side,8.38*side,i%2===0?'#aca1e0':'#e44c84');
    band(a,b,7.29*side,7.45*side,white);
    band(a,b,6.3*side,7.2*side,side===1?'#ff438526':'#3ba5f423');
    const ua=a.x+8.4*a.q*side,ub=b.x+8.4*b.q*side;
    P(i%2===0?'#332264':'#251956',ua,a.y+1,ub,b.y-1,ub,b.y-.95*b.q-1,ua,a.y-.95*a.q+1);
    for(const [h,col] of [[.91,s],[.23,'#9657c6']]){
     L(col,max(.6,.07*a.q),ua,a.y-h*a.q,ub,b.y-h*b.q)
    }
   }
   if(i%3===0){
    for(let j=-1;j<=1;j++)band(a,b,j*3.8-.071,j*3.8+.071,'#ffedee')
   }
   b=a;i--
  }
  for(let i=1;i<tracks.length;i++){
   let l=tracks[i-1],r=tracks[i];if(r.z-l.z>1)continue;
   let a=point(l.z),b=point(r.z);
   for(let s of [-.82,.82])L('#0e081eac',a.q*.26,a.x+a.q*(l.x+s),a.y,b.x+b.q*(r.x+s),b.y)
  }
 }
 function palm(u,y,q,side){
  c.save();c.translate(u,y);c.scale(q*side,q);
  const leaf='#151036';
  P(leaf,-.2,0,.16,0,-.69,-4.2,-.7,-6.95,-.92,-6.8,-1,-4.15);
  c.translate(-.75,-6.8);
  for(let j=0;j<10;j++){
   c.save();c.rotate(j*.625);c.scale(j%2?1:.76,j%3===0?-.83:.83);
   P(leaf,0,0,.67,-.66,1.45,-.84,2.35,-.79,3.34,-.39,3.94,.46,3.04,-.08,2.87,-.36,2.88,-.13,2.28,-.3,2.05,-.52,2.13,-.28,1.54,-.34,1.35,-.56,1.38,-.3,.92,-.32);
   c.restore()
  }
  c.restore()
 }
 function roadside(z,i){
  const a=point(z),q=a.q;
  for(let side of [-1,1]){
   const u=a.x+8.67*q*side;
   if(u<-5*q||u>960+5*q)continue;
   if(i%2===0){
    const col=side<0?cyan:pink;
    L('#130d3d',q*.15,u,a.y-q,u,a.y-5.8*q,u-side*q*.94,a.y-6.86*q,u-side*q*2.63,a.y-6.86*q);
    L(col,max(q*.105,1),u-side*q,a.y-6.75*q,u-side*q*2.68,a.y-6.75*q);
    if(q>4)glow(u-side*q*2,a.y-6.75*q,q*1.26,col+'6c')
   }else if(i%6===1){
    R(u-q*.67,a.y-2.48*q,q*1.34,q*1.66,ink);
    const dir=bend(z+20)>0?1:-1;
    for(let j=0;j<2;j++)L(j?cyan:'#fff',q*.2,u-dir*q*(.46-j*.53),a.y-2.18*q,u+dir*q*(-.04+j*.53),a.y-1.68*q,u-dir*q*(.46-j*.53),a.y-1.18*q)
   }else if(level%3===1){
    const k=side*q*1.26;
    P('#110c34',u,a.y-q*.7,u+k,a.y-q*.7,u+k,a.y-14*q,u,a.y-12*q);
    L(side<0?pink:cyan,q*.13,u,a.y-q*.8,u,a.y-q*12,u+k,a.y-14*q);
    for(let j=1;j<11;j++)L('#7059be',q*.1,u+.3*k,a.y-q*(j+.5),u+k,a.y-q*(j+1.2))
   }else if(level%3===2){
    const k=side*q;
    P('#120c37',u,a.y-q*.7,u+k,a.y-q*.7,u-2*k,a.y-7*q,u-3*k,a.y-7*q);
    L('#130b38',q*.72,u-2.5*k,a.y-6.8*q,a.x,a.y-6.8*q);
    L(i%6===3?pink:cyan,q*.17,u,a.y-q,u-2.7*k,a.y-q*6.6,a.x,a.y-q*6.6)
   }else palm(u,a.y-q*.86,q*(i%3===0?.9:1.3),side)
  }
 }
 function gate(z){
  const a=point(z),q=a.q;
  band(a,point(z+1),-8,8,'#eeeeff');
  for(let j=0;j<16;j++)band(a,point(z+1),j-8,j-7,j%2?'#232048':'#eee');
  c.save();c.translate(a.x,a.y);c.scale(q/20,q/20);
  for(const s of [-1,1]){
   R(159*s-6,-140,12,140,ink);R(158*s-2,-137,4,134,cyan)
  }
  R(-168,-150,336,41,ink);R(-168,-150,336,4,pink);R(-168,-111,336,3,cyan);
  T(endless?'SECTOR '+(level+2):level===2?'FINISH':'+22 SEC',0,-129,26,white);
  for(let s of [-1,1])for(let j=0;j<5;j++)for(let k=0;k<3;k++)if((k+j)%2)R(s*(112+j*9)-4,-143+k*9,9,9,white);
  c.restore()
 }
 function rampTruck(a){
  const p=point(a.z),b=point(a.z+7),u=p.x+p.q*a.x,U=b.x+b.q*a.x,q=p.q;
  if(u<-3*q||u>960+3*q)return;
  const y=b.y-b.q*1.68;
  for(const s of [-1,1]){
   const X=u+s*q*1.48,B=U+s*b.q*1.48;
   P('#c44a33',X,p.y,B,b.y,B,y);
   L(gold,.13*q,X,p.y,B,y)
  }
  P(ink,u-1.45*q,p.y,U-1.45*b.q,y,U+1.45*b.q,y,u+1.45*q,p.y);
  for(let j=0;j<4;j++){
   const z=a.z+j*1.6+.35,h=point(z),k=point(z+1),Y=h.y-h.q*(z-a.z)*.24;
   L(j===floor(t*8)%4?white:gold,h.q*.29,h.x+h.q*(a.x-1.17),Y,k.x+k.q*a.x,k.y-k.q*(z+1-a.z)*.24,h.x+h.q*(a.x+1.17),Y)
  }
  for(const s of [-1,1]){
   L(gold,.11*q,U+s*b.q*1.46,y,U+s*b.q*1.46,y-1.7*b.q);
   glow(U+s*b.q*1.46,y-1.7*b.q,.84*q,'#ffbc34a0')
  }
 }
 function marker(a){
  if(a.z-m<157&&a.z-m>10&&!air){
   const b=point(a.z+7),y=b.y-b.q*1.68,U=b.x+b.q*a.x;
   const Y=y-2.45*b.q-4*sin(t*7);
   P(gold,U-8,Y,U+8,Y,U,Y+9);
   rr(c,U-43,Y-29,86,29,7,gold);
   T('JUMP',U,Y-14,19,ink)
  }
 }
 function skyRing(a){
  const p=point(a.z),q=p.q,u=p.x+q*a.x,y=p.y-q*a.h,r=q*1.85;
  D(u,y,r,'#ffcb3925',r,ink,.29*q);
  D(u,y,r,null,r,gold,.21*q);
  D(u,y,r*.92,null,r*.92,white,.047*q);
  for(let j=0;j<8;j++){
   const h=t*2+j*pi*.25;
   D(u+r*cos(h),y+r*sin(h),q*.116,white)
  }
 }
 function traffic(a){
  const p=point(a.z),q=p.q,u=p.x+q*a.x;
  if(u<-q*2||u>960+q*2)return;
  const [shine,mid,shade]=a.paint,w=a.van?52:49,roof=a.van?-97:-73,
   d=focal/q,f=d/(d+4.1),front=point(a.z+4.1),
   X=(front.x+a.x*front.q-u)*50/q,Y=(front.y-p.y)*50/q,shift=X*.17;
  c.save();c.translate(u,p.y-q*abs(sin(min(1,a.spin*1.5)*pi))*2.5);c.scale(q/50,q/50);c.rotate(a.spin*a.side*4);
  if(q>7){
   P('#08051c85',-58,3,X-54*f,Y,X+54*f,Y,58,3);
   P(shade,-w,-8,X-w*f,Y-10*f,X-w*f,Y-42*f,X+w*f,Y-42*f,X+w*f,Y-10*f,w,-8);
   P(mid,-w,-45,X-w*f,Y-42*f,X+w*f,Y-42*f,w,-45);
   P(shine,-w*.78,roof,X*.72-32*f,Y*.72+roof*f,X*.72+32*f,Y*.72+roof*f,.78*w,roof);
   const side=Math.sign(X),outer=side*w,fx=X+outer*f;
   P(shade,outer,-39,side*39,roof,X*.72+side*32*f,Y*.72+roof*f,fx,Y-42*f);
   P(ink,outer*.94,-49,side*39,roof+4,X*.7+side*29*f,Y*.7+roof*f,fx-4*side,Y-45*f);
   L(shine,1.8,outer,-45,fx,Y-42*f);
   if(abs(fx-outer)>25){
    D(fx*.83+outer*.17,Y*.83-6,6,ink,10);
    D(fx*.83+outer*.17,Y*.83-6,3,'#524e6f',5)
   }
  }
  D(0,-1,55,'#0c092494',7);
  for(const h of [-1,1])R(h*37-9,-17,18,17,'#100b22');
  P(shade,-w,-12,-w,-46,shift-35,roof+1,shift+35,roof+1,w,-46,w,-12);
  if(!a.van){
   P(mid,-w,-38,-46,-54,shift-32,roof,shift+32,roof,47,-54,w,-38);
   P(ink,-39,-51,shift-30,roof+4,shift+30,roof+4,39,-51);
   P('#9587ce',-39,-51,shift-30,roof+4,shift-6,roof+4,-15,-51)
  }
  rr(c,-w,a.van?roof:-47,2*w,(a.van?-roof:47)-8,5,G(-49,-9,shine,mid,shade));
  if(a.van){
   rr(c,-46,-91,92,34,4,ink);R(-1,-91,2,36,mid);R(-10,-94,20,3,pink)
  }
  R(-w+1,-17,w*2-2,7,ink);
  R(-10,-24,20,7,'#ffe4c4');
  for(const s of [-1,1]){
   R(34*s-13,-42,26,11,'#920e44');R(34*s-12,-40,24,6,'#ff2b52');R(34*s-9,-40,19,2,white);
   if(q>10)glow(34*s,-39,20,'#ff245fbe')
  }
  c.restore()
 }
 function player(){
  const u=480+x*focal*.024,scale=focal/580;
  if(shield>0&&sin(t*37)>0)c.globalAlpha=.65;
  c.save();c.translate(u,horizon+3.64*focal/8+sin(t*62)*.7);c.scale(scale,scale);
  D(0,-4,106,'#09051e88',14);D(0,-6,92,'#06051b',9);
  D(0,-3,74,boost?'#39e6ff':'#f3115555',4);
  if(lift){
   c.translate(0,-lift*57);
   c.rotate(-steer*.122);c.scale(1,1+.095*sin(air*pi*2/flight));
   for(const s of [-1,1]){
    P(G(-6,99,gold,'#ff8a2900'),s*49,-18,s*75,-18,s*104,98,s*58,98)
   }
  }else if(slam)c.scale(1,1-.17*sin(pi*slam/.36));
  c.rotate(steer*.035);
  c.transform(1,0,-dx*.024,1,-dx*.94,0);
  for(const s of [-1,1]){
   rr(c,62*s-18,-38,36,39,4,'#0c0920');
   R(62*s-17,-6,34,2,'#211836');
   P('#bc143e',s*64,-62,s*88,-75,s*94,-73,s*93,-66,s*76,-64,s*68,-54);
   L('#ffe08f',1.5,s*83,-71,s*93,-73)
  }
  P(G(-105,-12,'#ffda8c','#ff4a34','#e90a34','#640d3b'),-89,-27,-88,-61,-70,-75,-53,-101,-34,-106,34,-106,53,-101,70,-75,88,-61,89,-27,77,-14,-77,-14);
  P(G(-101,-54,'#67568e','#130d37','#2b244e'),-67,-66,-49,-98,-35,-100,35,-100,49,-98,67,-66);
  P('#f68f9270',-65,-69,-49,-97,-12,-99,-36,-69);
  P('#b280b46b',62,-71,47,-96,20,-99,46,-79);
  for(let i=0;i<4;i++)R(-56+i*2,-70-i*5,112-i*4,3,'#140e2c');
  for(const s of [-1,1]){
   P('#ff934c',s*84,-53,s*69,-74,s*54,-98,s*66,-68,s*45,-54);
   P('#ffca6a',s*81,-58,s*73,-70,s*71,-59);
   P('#46112e',s*44,-59,s*47,-49,s*54,-49,s*51,-61)
  }
  P('#10102b',-94,-70,94,-70,87,-62,-87,-62);
  L('#ffca84',2,-96,-71,0,-72,96,-71);
  P(G(-62,-24,'#ff632c','#ff113f','#a80841'),-90,-53,-77,-59,77,-59,90,-53,88,-26,79,-18,-79,-18,-88,-26);
  L('#ffbe71',2,-88,-54,-74,-58,74,-58,88,-54);
  P('#330929',-86,-53,86,-53,80,-33,28,-31,22,-28,-22,-28,-28,-31,-80,-33);
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   P('#ff113e',15,-49,83,-49,76,-36,43,-35,35,-40,22,-40);
   L(brake?'#fff':'#ffb4ac',3,18,-47,79,-47,74,-38,44,-38,36,-44);
   for(let i=0;i<3;i++)L('#800c36',3,52+i*8,-48,47+i*8,-37);
   glow(60,-44,brake?51:27,brake?'#ff3837ec':'#ff314a7b');
   c.restore()
  }
  P('#ffb556',-7,-45,7,-45,0,-38);
  P('#11102a',-84,-26,84,-26,76,-10,29,-10,22,-7,-22,-7,-29,-10,-76,-10);
  L('#f52939',3,-74,-10,-32,-10,-22,-6,22,-6,32,-10,74,-10);
  for(let i=-2;i<=2;i++)R(i*9-1.5,-18,3,12,'#494064');
  rr(c,-17,-34,34,14,2,'#ffc762');T('VR–01',0,-26,10,ink);
  for(const s of [-1,1]){
   D(s*57,-19,12,'#04051a',7,'#a68ca8',2);
   if(boost){
    let len=56+sin(t*38+s)*22+(rush>0?18:0);
    const outerCol=rush>0?'#ff9c2a':'#9b4dff';
    const midCol=rush>0?'#ffe259':'#45fbff';
    glow(s*57,-10,72,rush>0?'#ffba32e8':'#02d0ffee');
    // Outer neon plasma plume + twin shock diamonds
    P(G(-20,len+48,outerCol+'dd',midCol+'aa','#2679ff00'),s*43,-19,s*72,-19,s*84,len+48,s*52,len+8);
    P(G(-20,len+22,'#ffffff',midCol,outerCol+'00'),s*47,-19,s*68,-19,s*73,len+18,s*55,len*.55);
    P(white,s*50,-19,s*65,-19,s*63,len*.44);
    for(let d=0;d<2;d++){
     const dy=10+d*22+sin(t*44+d)*4;
     D(s*58,dy,9-d*2.5,'#ffffffcc',3.5)
    }
   }else if(shiftFlash>.05||v>55){
    const pop=shiftFlash>.05?1:0.28+0.15*sin(t*28+s);
    glow(s*57,-15,shiftFlash>.05?34:16,'#ff608899');
    if(shiftFlash>.05)P('#ffe994',s*51,-19,s*63,-19,s*57,10*pop)
   }
  }
  c.restore();c.globalAlpha=1;
  for(let p of dust){
   if(p.edge){
    L('#ffce60',2.2,p.x,p.y,p.x+10,p.y-14);
    L('#fff6cc',1.1,p.x,p.y,p.x+5,p.y-7)
   }else{
    const rad=(p.r||8)+26*(1-p.life);
    D(p.x,p.y,rad,p.warm?'rgba(255,212,240,'+p.life*.26+')':'rgba(205,222,255,'+p.life*.24+')');
    D(p.x-rad*.18,p.y-rad*.18,rad*.58,'rgba(255,248,255,'+p.life*.16+')')
   }
  }
 }
 function hud(){
  // OutRun / Horizon Chase instrument cluster: glowing RPM tachometer arc + gear 1-6 + digital KM/H.
  P('#0b0926e6',-12,-6,282,-6,248,108,-12,108);
  P('#0d0b29dd',746,-6,972,-6,972,82,777,82);
  L(boost?gold:cyan,2.4,0,108,248,108,274,20);L(pink,2,960,82,777,82,757,26);
  // RPM tachometer arc
  const cx=66,cy=58,tr=41,a0=pi*.76,span=pi*1.48;
  const bandLow=(gear-1)*17.5,bandSpan=gear===6?32:17.5;
  const rpm=clamp(gear===6?(v-80)/34:.22+((v-bandLow)/bandSpan)*.76+(boost?.12:0),0.12,1);
  const redline=rpm>.84;
  c.save();
  c.lineCap='round';
  c.beginPath();c.arc(cx,cy,tr,a0,a0+span);c.strokeStyle='#2b2054';c.lineWidth=9;c.stroke();
  // Active glowing RPM arc
  c.shadowColor=redline?pink:boost?gold:cyan;c.shadowBlur=10;
  c.beginPath();c.arc(cx,cy,tr,a0,a0+span*rpm);c.strokeStyle=redline?pink:boost?gold:cyan;c.lineWidth=7;c.stroke();
  c.shadowBlur=0;
  // Graduated RPM ticks
  for(let i=0;i<=12;i++){
   const ang=a0+span*(i/12),hot=i>=10;
   const r1=tr-7,r2=tr+2;
   L(i/12<=rpm?(hot?pink:white):hot?'#7c2957':'#5d4d88',i%3===0?2.2:1.3,cx+cos(ang)*r1,cy+sin(ang)*r1,cx+cos(ang)*r2,cy+sin(ang)*r2)
  }
  // Sweeping needle
  const nAng=a0+span*rpm;
  L(redline?pink:white,2.6,cx,cy,cx+cos(nAng)*(tr-6),cy+sin(nAng)*(tr-6));
  // Center gear badge (1-6)
  D(cx,cy,18,'#130d38',18,shiftFlash>.02?gold:redline?pink:cyan,2.2);
  T(String(gear),cx,cy+1,21,shiftFlash>.02?gold:white);
  T('GEAR',cx,cy+27,10,'#b5a6e0');
  c.restore();
  // Digital speedometer & boost status
  c.save();c.transform(1,0,-.15,1,0,0);
  T(Math.round(v*3.6),182,42,44,boost?'#a6ffff':white);
  T('KM/H',186,69,14,cyan);
  for(let i=0;i<11;i++)R(128+10*i,84,7.5,9,i/11<v/112?(i<7?cyan:i<9?gold:pink):'#3f3161');
  c.restore();
  if(endless){
   T('HULL',859,22,17,'#eda9d1');
   for(let i=0;i<3;i++)P(i<hp?pink:'#514064',800+i*43,42,831+i*43,42,838+i*43,63,807+i*43,63)
  }else{
   T('TIME',858,18,16,'#ffc4d7');
   T(max(0,clock).toFixed(1)+'s',861,54,36,clock<7?'#ff5263':white)
  }
  const p=level===3&&!endless?1:(m-(endless?level*1550:gates[level-1]||0))/(endless?1550:gates[level]-(gates[level-1]||0));
  rr(c,300,12,360,50,12,'#130d35c9');
  T((endless?'S'+(level+1):min(level+1,3)+'/3')+'   '+districts[endless?level%3:min(level,2)],321,33,18,white,'left');
  T((m/1000).toFixed(2)+' km',642,33,18,cyan,'right');
  R(321,48,322,5,'#4e406d');R(321,48,322*clamp(p,0,1),5,'#ffbf62');
  const pad=(X,on,col)=>{
   rr(c,X-46,433,92,82,20,on?col+'90':'#0a092b9e',on?white:col+'bc',2)
  };
  for(const s of [-1,1]){
   const X=131+s*52;
   pad(X,steer*s>.35,'#c8bbff');
   L(white,7,X-9*s,454,X+11*s,474,X-9*s,494)
  }
  pad(770,brake,'#ffa2b5');T('BRAKE',770,475,20,white);
  pad(878,boost,cyan);T('NITRO',878,484,20,cyan);
  P(white,877,441,893,441,881,454,890,454,872,469,876,457,865,457);
  R(842,498,72,9,'#80659c');R(842,498,72*nitro/100,9,cyan);
  if(air){
   // Driver and ring centers on the same lane scale for fine air steering.
   rr(c,269,462,422,66,13,'#0e0a2aee');
   for(let j=0;j<3;j++)D(449+j*31,477,8,hits[j]?gold:j<hits.length?pink:'#5c4769',8,j<hits.length?white:'#9786ac',2);
   R(300,502,360,4,'#8078ad');
   for(let j=0;j<5;j++)R(299+j*90,495,2,18,'#aca4ce');
   if(wings.length){
    const u=480+wings[0].x*23;
    rr(c,u-40,498,80,13,6,gold);
    T('AIM',u<480?627:332,480,16,gold)
   }
   const u=480+x*23;
   P(cyan,u-11,489,u+11,489,u,505);D(u,505,6,white,6,ink,2)
  }else if(rush){
   rr(c,326,482,308,41,10,ink);R(336,515,288*rush/3,4,gold);
   T('FREE NITRO   '+rush.toFixed(1)+'s',480,499,21,gold)
  }
  if(noteT>0||(edge&&!air)){
   const text=noteT>0?notice:'SHOULDER';
   rr(c,323,78,314,41,12,'#110b32e6');
   T(text,480,99,22,flash>0?'#ff8251':'#ffe887')
  }else if(t<3.6&&!air&&!rush){
   rr(c,302,482,356,39,12,'#0e0a2ac9');
   T('Steer onto the gold ramp',480,503,21,white)
  }
 }
 function draw(){
  focal=580-cam*38;
  baseX=road(m);slope=-.23715*cos(m/93-.55)-.05488*cos(m/49-.2);
  const goal=endless?(level+1)*1550:gates[min(level,2)],col=palettes[endless?level%3:min(level,2)];
  c.save();c.translate(480,271);c.rotate(-dx*.00195);c.translate(-480,-271);
  skyline(-slope*540-x*1.8,col);highway();
  const scenery=[];
  for(let i=floor((m-2)/18);i<(m+242)/18;i++)scenery.push({z:i*18,index:i});
  if(goal<m+410)scenery.push({z:goal,gate:true});
  for(const a of cars)if(a.z>m-5&&a.z<m+410)scenery.push(a);
  if(air)scenery.push(...wings);
  scenery.sort((a,b)=>b.z-a.z);
  let hero=false;
  for(const a of scenery){
   if(!hero&&!air&&a.z<m){player();hero=true}
   if(a.ramp)rampTruck(a);
   else if(a.ring)skyRing(a);
   else if(a.gate)gate(a.z);
   else if(a.paint)traffic(a);
   else roadside(a.z,a.index)
  }
  if(!hero)player();
  for(const a of cars)if(a.ramp)marker(a);
  c.restore();
  if(swoosh){
   const k=swoosh.t/.34,sx=480+x*focal*.024+swoosh.side*88;
   c.save();c.globalAlpha=k*.75;
   for(let j=0;j<4;j++){
    const ox=sx+swoosh.side*j*14,oy=340+j*24;
    L(j%2?'#ffffff':cyan,3.2-j*.5,ox,oy-55*(1-k),ox+swoosh.side*28,oy+75*k)
   }
   c.restore()
  }
  if(cam>.03){
   for(let i=0;i<54;i++){
    const theta=hash(i*77)*pi*2,rx=580*cos(theta),ry=350*sin(theta);
    const k=.38+((t*2.9+hash(i))%1)*.76;
    const strokeCol=i%7===0?(rush>0?'rgba(255,220,90,'+cam*.56+')':'rgba(255,95,185,'+cam*.48+')'):'rgba(120,242,255,'+cam*.52+')';
    L(strokeCol,i%4===0?3:i%2+1,480+k*rx,212+k*ry,480+(k+.22)*rx,212+(k+.22)*ry)
   }
   const warp=c.createRadialGradient(480,270,220,480,270,560);
   warp.addColorStop(0,'rgba(80,240,255,0)');
   warp.addColorStop(1,rush>0?'rgba(255,198,66,'+cam*.18+')':'rgba(70,232,255,'+cam*.16+')');
   R(0,0,960,540,warp)
  }
  if(flash>0)R(0,0,960,540,'rgba(255,56,90,'+flash*.57+')');
  hud()
 }
 return {draw,update,key,touch,pointer:(ty,X,Y)=>touch(ty,X,Y,0),cancel}
}

// === playphoton ===
function playphoton(g){
 const {c,pi,tau,R,D,P,L,G,T,at}=spTools(g),endless=g.mode===1;
 const arena=[
 '###################',
 '#.................#',
 '#..11...222...11..#',
 '#..1...........1..#',
 '#.....3.....3.....#',
 '#.2...3..1..3...2.#',
 '#.2......1......2.#',
 '#...11.......11...#',
 '#.......2.2.......#',
 '#.3...3.....3...3.#',
 '#.......2.2.......#',
 '#...11.......11...#',
 '#.2.............2.#',
 '#.2...3.....3...2.#',
 '#.....3.....3.....#',
 '#..1...........1..#',
 '#..11...222...11..#',
 '#.................#',
 '###################'
 ];
 const dim=arena.length,F=535,eye=.76,aqua='#48f5ff',gold='#ffcf47',red='#ff425c',mint='#43ffab';
 const p={x:9.5,y:14.5},bots=[],shots=[],items=[],open=[],depth=new Float32Array(480);
 const wall=(x,y)=>arena[Math.floor(y)]?.[Math.floor(x)]!=='.';
 const distance=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const angle=o=>Math.atan2(o.x-p.x,p.y-o.y);
 const screen=o=>480+Math.tan(wrap(angle(o)-yaw))*F;
 const pathCost=new Int16Array(dim*dim),queue=new Int16Array(dim*dim);
 let yaw=0,time=0,walk=0,sway=0,shield=100,overdrive=0,damage=0,hitAngle=0,combat=0;
 let score=0,tags=0,level=1,quota=5,recess=0,streak=0,chain=0,spawnIn=2,spawnIndex=0;
 let timer=90,down=0,done=false,reload=0,ammo=10,cool=0,recoil=0,beam=null,hit=0,notice='',banner=0;
 let stick=null,aim=null,touched=false,held=false,tap=false,turnTime=0,turnDir=0;
 const ion='#75ffdc',scope='#fff26d',chargeTime=7;
 let arcTags=0,arcRequest=false,arcDelay=0,flashTime=0,links=[],deflected=false,rail=null;
 let hitKill=false,muzzleT=0;
 const killFeed=[],botNames=['SCOUT','STRIKER','HEAVY','TITAN','SNIPER'];
 const kinds=[
  {color:red,dark:'#9e1637',hp:2,speed:1.26,damage:13,charge:.67,r:.39},
  {color:'#e658ff',dark:'#7922c3',hp:3,speed:1.88,damage:14,charge:.46,r:.39},
  {color:'#ffa536',dark:'#cc3d18',hp:5,speed:.96,damage:20,charge:.89,r:.5},
  {color:'#ff2856',dark:'#882267',hp:12,speed:1.06,damage:17,charge:.72,r:.58},
  {color:scope,dark:'#dd501f',hp:3,speed:1.54,damage:23,charge:1.35,r:.4}
 ];
 for(let y=1;y<dim-1;y++)for(let x=1;x<dim-1;x++)if(!wall(x,y))open.push({x:x+.5,y:y+.5});
 for(const [x,y,power] of [[3,12,0],[15,6,0],[9,3,0],[3,6,1],[15,12,1],[9,9,1]]){
  items.push({x:x+.5,y:y+.5,power,t:0,color:power?gold:mint});
 }
 // Trace each grid crossing, retaining the face for the wall renderer.
 let face=0,cellX=0,cellY=0;
 function ray(x,y,dx,dy,limit=30){
  let ix=x|0,iy=y|0,stepX=dx<0?-1:1,stepY=dy<0?-1:1;
  let dxr=1/Math.max(1e-8,Math.abs(dx)),dyr=1/Math.max(1e-8,Math.abs(dy));
  let rx=dxr*(dx<0?x-ix:ix+1-x),ry=dyr*(dy<0?y-iy:iy+1-y);
  for(let i=0;i<dim*2;i++){
   let d;
   if(rx<ry){d=rx;ix+=stepX;rx+=dxr;face=stepX>0?0:1}
   else{d=ry;iy+=stepY;ry+=dyr;face=stepY>0?2:3}
   if(d>limit)return limit+1;
   if(arena[iy][ix]!=='.'){
    cellX=ix;cellY=iy;
    return d
   }
  }
  return 40
 }
 const sees=b=>ray(p.x,p.y,b.x-p.x,b.y-p.y,1)>1;
 function clear(x,y,r){
  return !wall(x-r,y-r)&&!wall(x+r,y-r)&&!wall(x-r,y+r)&&!wall(x+r,y+r)
 }
 function move(o,x,y,r){
  if(clear(o.x+x,o.y,r))o.x+=x;
  if(clear(o.x,o.y+y,r))o.y+=y
 }
 // A shared distance field lets the drones round corners and regroup.
 let fieldCell=-1;
 function paths(){
  const start=(p.y|0)*dim+(p.x|0);
  if(start===fieldCell)return;
  fieldCell=start;pathCost.fill(999);pathCost[start]=0;queue[0]=start;
  let head=0,tail=1;
  while(head<tail){
   const i=queue[head++];
   for(const n of [i+1,i-1,i+dim,i-dim])if(pathCost[n]===999&&arena[n/dim|0][n%dim]==='.'){
    pathCost[n]=pathCost[i]+1;queue[tail++]=n
   }
  }
 }
 function spawn(type,x,y){
  if(x===undefined){
   let best=-Infinity;
   for(let i=0;i<32;i++){
    let o=open[Math.floor(rand(0,open.length))],dist=distance(o,p);
    let value=-Math.abs(dist-7)-Number(sees(o))*5-Number(dist<4)*20;
    for(const b of bots)value-=Math.max(0,3-distance(b,o))*4;
    if(value>best){x=o.x;y=o.y;best=value}
   }
  }
  const k=kinds[type];
  bots.push({x,y,type,...k,max:k.hp,blink:0,cool:rand(1.1,2),wind:0,phase:rand(0,tau),side:rand(0,1)<.5?1:-1,switchIn:rand(.6,2),seen:false})
 }
 spawn(0,9.52,11.65);spawn(0,12.55,10.32);spawn(endless?0:1,6.48,10.32);
 function announce(text){notice=text;banner=1.55}
 function finish(title,detail){
  done=true;g.over(title,detail)
 }
 function launch(b){
  // A marksman fires down the lane fixed at the start of its windup.
  if(b.type===4){
   const a=b.bearing,dx=Math.sin(a),dy=-Math.cos(a);
   const d=ray(b.x,b.y,dx,dy);
   rail={x:b.x,y:b.y,end:{x:b.x+d*dx,y:b.y+d*dy},t:.19};
   shots.push({x:b.x,y:b.y,vx:dx*17,vy:dy*17,damage:b.damage,rail:true});
   b.cool=2.35;b.side*=-1;g.fx('shoot');return
  }
  const aimAt=angle(b)+pi,spd=Math.min(7.8,4.6+level*.32+(b.type===1?1:0));
  for(const offset of b.type===3?[-.24,0,.24]:b.type===2?[-.095,.095]:[0]){
   const a=aimAt+offset;
   shots.push({x:b.x,y:b.y,vx:Math.sin(a)*spd,vy:-Math.cos(a)*spd,damage:b.damage})
  }
  b.cool=rand(1,1.8)/(1+Math.min(.62,level*.05))*(b.type===3?.68:1);
  if(distance(b,p)<5)g.fx('click')
 }
 function think(b,dt){
  const d=Math.max(.01,distance(b,p)),dx=(p.x-b.x)/d,dy=(p.y-b.y)/d;
  b.seen=sees(b);
  b.blink-=dt;b.cool-=dt;
  if(b.dash>0){
   move(b,-dy*b.side*dt*4.2,dx*b.side*dt*4.2,.285);
   b.dash-=dt;return
  }
  if(b.wind>0){
   b.wind-=dt;
   if(!b.seen&&b.type!==4){b.cool=.25;b.wind=0}
   else if(b.wind<=0)launch(b);
   return
  }
  if(b.seen&&d<(b.type===4?14:10)&&b.cool<=0){
   b.bearing=angle(b)+pi;b.wind=b.charge;return
  }
  let vx=dx,vy=dy;
  if(!b.seen){
   let n=(b.y|0)*dim+(b.x|0),next=n;
   for(const k of [n+1,n-1,n+dim,n-dim])if(pathCost[k]<pathCost[next])next=k;
   vx=next%dim+.5-b.x;vy=(next/dim|0)+.5-b.y;
   const length=Math.max(.1,Math.hypot(vx,vy));vx/=length;vy/=length
  }else{
   if((b.switchIn-=dt)<0){b.side*=-1;b.switchIn=rand(.8,2)}
   let chase=d>4.5?.87:d<2.7?-.92:.04,perp=d<2?0:b.side*(d>5?.26:.81);
   if(b.type===4){chase=d<5?-1:d>8?.75:0;perp=b.side*.48}
   vx=dx*chase-dy*perp;vy=dy*chase+dx*perp
  }
  for(const other of bots)if(other!==b){
   const sep=distance(other,b);
   if(sep<1.05&&sep>.001){
    vx+=(b.x-other.x)*(1.05-sep)*3;
    vy+=(b.y-other.y)*(1.05-sep)*3
   }
  }
  const step=dt*b.speed*Math.min(1.42,1+level*.04),ox=b.x,oy=b.y;
  move(b,step*vx,step*vy,.285);
  if(b.seen&&b.x===ox&&b.y===oy)b.side*=-1
 }
 function lock(tolerance){
  let target=null,best=99;
  for(const b of bots){
   let d=distance(b,p),diff=Math.abs(wrap(angle(b)-yaw));
   if(diff<Math.atan2(b.r,d)+tolerance&&diff+d*.003<best&&sees(b)){
    best=diff+d*.003;target=b
   }
  }
  return target
 }
 function shoot(){
  const b=lock(touched?.106:.055);
  recoil=1;muzzleT=.085;cool=overdrive>0?.086:.192;
  if(overdrive<=0&&--ammo===0)reload=.86;
  g.fx('shoot');
  const d=ray(p.x,p.y,Math.sin(yaw),-Math.cos(yaw));
  beam={x:b?b.x:p.x+Math.sin(yaw)*d,y:b?b.y:p.y-Math.cos(yaw)*d,t:.108};
  if(!b)return;
  arcDelay=Math.max(0,arcDelay-.48);
  strike(b,1)
 }
 function strike(b,power){
  b.hp-=power;b.blink=.115;hit=.22;hitKill=b.hp<=0;
  g.note?.(hitKill?84:74,.055,'triangle',hitKill?.21:.13);
  if(b.type===1&&b.hp===2&&b.wind<=0){b.dash=.21;b.side*=-1}
  if(b.hp>0)return;
  bots.splice(bots.indexOf(b),1);tags++;
  killFeed.unshift({
   victim:botNames[b.type]||'BOT',
   weapon:power>1?'ARC':overdrive>0?'OVERDRIVE':'PHOTON',
   col:b.color,wCol:power>1?ion:overdrive>0?gold:aqua,t:3.4
  });
  if(killFeed.length>4)killFeed.pop();
  if(power>1){
   arcTags++;
   if(arcTags===1)g.medal(0);
   if(!endless&&arcTags===3)g.medal(2)
  }
  chain=4;streak=Math.min(5,streak+1);
  const points=[100,150,225,600,250][b.type]+25*(streak-1);
  score+=points;g.score(score);g.fx('clear');g.shake(2);
  const a=wrap(angle(b)-yaw);
  const x=Math.abs(a)<.72?clamp(screen(b),30,930):a<0?30:930;
  g.burst(x,270,b.color,23);g.burst(x,270,'#fff',8);
  g.ring?.(x,270,b.color,72);
  g.popup(x,215,(streak>1?streak+'×  ':'')+'+'+points,gold);
  shield=Math.min(100,shield+4);
  if(!endless&&tags>=16){
   score+=Math.ceil(timer)*10;g.score(score);finish('Arena cleared!', '16 tags · '+Math.ceil(timer)+'s left')
  }else if(endless&&--quota===0){
   shots.length=0;recess=3;shield=Math.min(100,shield+35);ammo=10;reload=0;
   score+=level*100;g.score(score);g.fx('score');announce('WAVE '+level+' CLEAR   +'+level*100)
  }
 }
 // Find consecutive clear lanes. A relay can reach around a corner.
 function route(){
  const first=lock(touched?.24:.17);
  if(!first)return [];
  const chain=[first];
  while(chain.length<4){
   let closest=null,range=4.6;
   const a=chain[chain.length-1];
   for(const b of bots){
    const d=distance(a,b);
    if(d>=range||chain.includes(b)||ray(a.x,a.y,b.x-a.x,b.y-a.y,1)<=1)continue;
    closest=b;range=d
   }
   if(!closest)break;
   chain.push(closest)
  }
  return chain
 }
 function discharge(){
  if(arcDelay>0||down>0||recess>0)return;
  const path=route();
  if(!path.length&&!shots.some(o=>distance(o,p)<4&&sees(o))){
   announce('ARC   /   AIM AT A BOT');return
  }
  links=path.map(b=>({x:b.x,y:b.y}));
  arcDelay=chargeTime;flashTime=.53;deflected=false;
  recoil=1.4;muzzleT=.15;g.shake(4);g.fx('jump');
  g.flash?.(ion,.28);g.ring?.(480,270,ion,185);g.note?.(76,.16,'sawtooth',.16);
  arcTags=0;
  announce(path.length?'ARC   /   '+path.length+' LINK'+(path.length>1?'S':''):'ARC   /   GUARD');
  absorb();
  for(let i=0;i<path.length&&!done;i++){
   const b=path[i];
   b.wind=0;b.cool=Math.max(.75,b.cool);b.dash=0;
   strike(b,i===0?4:2)
  }
 }
 function absorb(){
  for(let i=shots.length-1;i>=0;i--){
   const o=shots[i];
   if(distance(o,p)>2.35||!sees(o))continue;
   shots.splice(i,1);
   if(!deflected){
    deflected=true;g.medal(1);g.fx('score');
    announce('BOLT CAUGHT   /   +2s CHARGE');
    arcDelay=Math.max(0,arcDelay-2)
   }
  }
 }
 function update(dt){
  if(done)return;
  time+=dt;
  if(rail&&(rail.t-=dt)<=0)rail=null;
  arcDelay=Math.max(0,arcDelay-dt);flashTime-=dt;muzzleT=Math.max(0,muzzleT-dt);
  for(let i=killFeed.length-1;i>=0;i--)if((killFeed[i].t-=dt)<=0)killFeed.splice(i,1);
  const trigger=arcRequest;arcRequest=false;
  if(!endless){
   if((timer-=dt)<=0){timer=0;finish('Time up',tags+' of 16 tags');return}
   level=1+Math.floor(tags/4)
  }
  banner-=dt;hit-=dt;damage-=dt;combat-=dt;cool-=dt;
  if(beam&&(beam.t-=dt)<=0)beam=null;
  recoil=Math.max(0,recoil-dt*6.3);
  if((chain-=dt)<=0)streak=0;
  if(down>0){
   if((down-=dt)<=0){
    shield=100;ammo=10;reload=0;arcDelay=0;bots.length=0;
    p.x=9.5;p.y=14.5;yaw=0;spawn(0,9.55,10.5);spawn(1);spawnIn=1
   }
   return
  }
  if(overdrive>0)overdrive-=dt;
  if(reload>0&&(reload-=dt)<=0){ammo=10;g.fx('click')}
  if(combat<0&&shield<65)shield=Math.min(65,shield+dt*5);
  if(recess>0&&(recess-=dt)<=0){
   level++;quota=4+level;spawnIn=.05;
   for(const item of items)item.t=0;
   spawn(level%3===0?3:0);announce(level%3===0?'WAVE '+level+'  /  TITAN':'WAVE '+level)
  }
  const downKey=g.down;
  let turn=Number(downKey('ArrowRight')||downKey('KeyE'))-Number(downKey('ArrowLeft')||downKey('KeyQ'));
  turnTime=turn===turnDir?turnTime+dt:0;turnDir=turn;
  yaw=wrap(yaw+turn*Math.min(2.89,1.28+turnTime*6)*dt);
  let f=Number(downKey('KeyW')||downKey('ArrowUp'))-Number(downKey('KeyS')||downKey('ArrowDown'))+(stick?stick.f:0);
  let s=Number(downKey('KeyD'))-Number(downKey('KeyA'))+(stick?stick.s:0);
  const mag=Math.hypot(f,s),v=dt*3.48/Math.max(1,mag),co=Math.cos(yaw),si=Math.sin(yaw);
  move(p,(si*f+co*s)*v,(si*s-co*f)*v,.225);
  sway+=(Math.min(1,mag)-sway)*dt*12;walk+=sway*dt*10;
  const firing=held||tap||downKey('Space')||downKey('Enter');
  if(trigger){discharge();if(done)return}
  if(firing){
   const b=lock(touched?.155:.09);
   if(!turn&&b)yaw=wrap(yaw+wrap(angle(b)-yaw)*Math.min(1,dt*(touched?9:5)));
   if(cool<=0&&reload<=0&&recess<=0){shoot();if(done)return}
  }
  tap=false;
  paths();
  if(recess<=0&&(spawnIn-=dt)<=0&&bots.length<Math.min(7,3+level)&&(!endless||bots.length<quota)){
   const n=++spawnIndex;
   spawn(n%5===2?4:level>=2&&n%4===0?2:n%3===0?1:0);
   spawnIn=Math.max(.55,1.65-level*.15)
  }
  for(const item of items){
   if((item.t-=dt)>0||distance(item,p)>.68||(!item.power&&shield>=100))continue;
   item.t=16;
   if(item.power){overdrive=7;ammo=10;reload=0;announce('OVERDRIVE   /   7 s')}
   else{shield=Math.min(100,shield+45);announce('SHIELD RESTORED')}
   g.fx('score');g.burst(480,400,item.color,15)
  }
  for(const b of bots)think(b,dt);
  if(flashTime>0)absorb();
  for(let i=shots.length-1;i>=0;i--){
   const o=shots[i];o.x+=o.vx*dt;o.y+=o.vy*dt;
   if(wall(o.x,o.y)){shots.splice(i,1);continue}
   if(distance(p,o)<.29){
    shots.splice(i,1);
    if(damage>0)continue;
    shield=Math.max(0,shield-o.damage);damage=.38;combat=5;
    hitAngle=Math.atan2(-o.vx,o.vy);g.fx('hit');g.shake(4);
    if(shield<=0){
     if(endless){finish('Wave '+level+' reached',tags+' bots tagged');return}
     down=2.5;shots.length=0;streak=0;overdrive=0;return
    }
   }
  }
 }
 function glow(x,y,r,col){
  const m=c.createRadialGradient(x,y,0,x,y,r);
  m.addColorStop(0,col);m.addColorStop(1,col.slice(0,7)+'00');D(x,y,r,m)
 }
 function panel(x,y,w,h,col='#071125d9',line='#b6ddff55'){
  rr(c,x,y,w,h,10,col,line,1.25)
 }
 const buildings=[],stars=[];
 let seed=87;
 function rng(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 for(let i=0;i<118;i++)buildings.push({a:tau*i/118,h:rng()*118+42,w:18+rng()*21,l:rng()});
 for(let i=0;i<480;i++)stars.push({a:rng()*tau,y:rng()*164,r:rng()*1.12+.35});
 function city(){
  R(0,0,960,271,G(0,264,'#110e38',endless?'#5743aa':'#51349a',endless?'#45d4ff':'#ff6997','#ffe0bd'));
  for(const o of stars){
   const a=wrap(o.a-yaw);
   if(Math.abs(a)<.75)D(480+F*Math.tan(a),o.y,o.r,'#f7edffb0')
  }
  for(const a of [.34,2.85,-1.23]){
   const rot=wrap(a-yaw);
   if(Math.abs(rot)>.98)continue;
   const x=480+F*Math.tan(rot),y=a===.34?104:82,r=a===.34?71:40;
   glow(x,y,r*2.6,'#ff689d99');
   D(x,y,r,G(y-r,y+r,'#fff9bb','#ffcc83','#fc6285','#bb3e9a'));
   for(let i=0;i<8;i++){
    const off=r*(.04+.122*i),w=Math.sqrt(r*r-off*off);
    R(x-w-2,y+off,w*2+4,1+i*.86,'#722985')
   }
  }
  for(let i=0;i<buildings.length;i++){
   const b=buildings[i],a=wrap(b.a-yaw);
   if(Math.abs(a)>.81)continue;
   const x=480+F*Math.tan(a),w=b.w*(1+Math.tan(a)**2),y=262-b.h;
   R(x,y,w,b.h+8,i%2?'#271f59':'#382466');R(x,y,w*.22,b.h,'#633987');
   if(b.l>.53){R(x+w*.4,y-12,w*.42,12,'#241c4e');R(x+w*.6,y-31,1.5,21,'#29224b');D(x+w*.6,y-31,2,'#ff8993')}
   for(let j=0;j<7;j++)if((j+i)%3)R(x+w*.37,y+6+j*8,w*.49,2,i%3?'#9063b6':'#ff838e');
   if(i%7===0)R(x+2,y+5,3,b.h,'#71c1ff')
  }
 }
 let co=1,si=0;
 function floor(){
  R(0,270,960,270,G(270,540,'#5e4c8e','#262d61','#162247','#0b122a'));
  const drawLine=(x,y,X,Y)=>{
   let a=(x-p.x)*co+(y-p.y)*si,b=(x-p.x)*si-(y-p.y)*co;
   let d=(X-p.x)*co+(Y-p.y)*si,e=(X-p.x)*si-(Y-p.y)*co;
   if(b<1.48&&e<1.48)return;
   if(b<1.48){a+=(d-a)*(1.48-b)/(e-b);b=1.48}
   if(e<1.48){d+=(a-d)*(1.48-e)/(b-e);e=1.48}
   L('#6788d844',1.3,480+F*a/b,270+F*eye/b,480+F*d/e,270+F*eye/e)
  };
  for(let i=1;i<dim;i++){drawLine(i,1,i,dim-1);drawLine(1,i,dim-1,i)}
 }
 const lights={'1':'#28eeff','2':'#ff5194','3':'#ae7bff','#':'#ffa752'};
 function wallFace(left,right,x,y,side,depthAt){
  const dx=x+(side===1?1:0)-p.x,dy=y+(side===3?1:0)-p.y;
  const z=dx*si-dy*co,r=dx*co+dy*si;
  const dz=side<2?-co:si,dr=side<2?si:co;
  const h=t=>F/Math.max(.045,z+dz*t),X=t=>480+(r+dr*t)*h(t);
  const Y=(t,a)=>270+h(t)*a;
  const box=(a,b,l,k,col)=>P(col,X(a),Y(a,l),X(b),Y(b,l),X(b),Y(b,k),X(a),Y(a,k));
  const tile=arena[y][x],col=lights[tile],north=side>=2;
  const near=depthAt<8.5,top=tile==='#'?-1.34:tile==='3'?-1.15:-.88;
  c.save();c.beginPath();c.rect(left-.5,0,right-left+1,540);c.clip();
  box(0,1,top,eye,'#0a0e2a');
  box(.015,.985,top+.02,eye-.064,north?'#273665':'#182249');
  box(.024,.976,top+.16,.59,north?'#445783':'#303968');
  box(.034,.966,top+.18,.56,north?'#1d2954':'#111b3f');
  box(.072,.928,top+.23,.51,north?'#323f71':'#22315c');
  box(0,1,top+.04,top+.062,'#7187b3');
  box(.05,.95,top+.09,top+.135,col);
  box(.10,.90,top+.097,top+.111,'#fbfdff');
  box(.012,.988,.61,.66,col);
  box(0,1,.67,.76,col+'38');
  if(near){
   box(.076,.924,top+.23,top+.39,col+'22');
   box(.136,.864,top+.285,.31,north?'#202c52':'#152344');
   box(.152,.848,top+.305,.294,north?'#273562':'#202951');
   for(const t of [.092,.868]){
    box(t,t+.039,top+.32,.434,'#0d193d');
    box(t+.008,t+.031,top+.39,.18,col);
    box(t+.012,t+.02,top+.39,.15,'#fff')
   }
   for(let i=0;i<3;i++){
    const s=.23+i*.2;
    box(s,s+.136,.382,.438,'#0b1637');box(s,s+.136,.433,.448,'#435681')
   }
   const symbol=(a,b,col)=>P(col,X(.275),Y(.275,a),X(.5),Y(.5,a-.13),X(.725),Y(.725,a),X(.725),Y(.725,b),X(.5),Y(.5,b-.13),X(.275),Y(.275,b));
   symbol(.18,.24,'#516299');symbol(.06,.12,'#7386b4');
   if(tile==='#'||tile==='3')symbol(-.06,0,col);
   box(.19,.81,top+.365,top+.383,'#101537')
  }
  if(depthAt>4)box(0,1,top,.76,'rgba(92,77,158,'+Math.min(.63,(depthAt-4)*.047)+')');
  for(let j=0;j<5;j++)box(.01,.99,.76+j*.11,.87+j*.11,col+['39','27','1b','13','08'][j]);
  box(.08,.92,.873,.899,col+'54');
  c.restore()
 }
 function arenaView(){
  co=Math.cos(yaw);si=Math.sin(yaw);city();floor();
  let last=-1,left=0,x=0,y=0,side=0;
  for(let i=0;i<480;i++){
   const ratio=(i*2+1-480)/F;
   depth[i]=ray(p.x,p.y,si+co*ratio,-co+si*ratio);
   const id=face+4*(cellX*dim+cellY);
   if(id!==last){
    if(i)wallFace(left,i*2,x,y,side,depth[(left/2+i)>>1]);
    left=i*2;x=cellX;y=cellY;side=face;last=id
   }
  }
  wallFace(left,960,x,y,side,depth[(left/2+480)>>1])
 }
 function robot(b,h){
  const {color:col,dark}=b,flash=b.blink>0,wind=Math.max(0,b.wind/b.charge);
  const pulse=.5+.5*Math.sin(time*9+b.phase),body=flash?'#fff':G(-46,34,'#fff4ed',col,dark,'#410e33');
  c.save();
  c.scale(h,h);
  D(0,68,42,'#03091b84',9);D(0,65,26,col+'55',5);
  c.translate(0,Math.sin(time*3.8+b.phase)*3);
  D(0,41,18,col+'60',15);glow(0,45,27,col+'bc');
  P('#fff',-9,33,0,51+pulse*8,9,33);
  P('#10142b',-23,12,23,12,15,37,-15,37);
  R(-12,31,24,3,col);
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   if(b.type===1||b.type===3){
    P(body,23,-25,58,-55,47,-4,25,10);P('#ffeafe',31,-28,58,-55,50,-39)
   }
   P('#0a0922',19,-11,40,-20,55,-8,53,21,37,28,24,16);
   P(body,26,-13,42,-16,52,-7,50,12,29,11);
   P('#ffffffc4',29,-13,42,-16,51,-8,43,-11);
   D(41,14,11,'#101731');D(41,14,7,dark);D(41,14,5,wind?'#fff':col);
   if(b.type===4){
    P('#140b2d',29,-17,41,-59,48,-18,68,-10,51,-1);
    P(col,33,-17,41,-51,44,-18,57,-12);
    R(37,7,8,35,'#111531');R(39,14,4,25,col)
   }else if(b.type>=2){
    P(body,25,-20,32,-48,51,-47,62,-28,52,-14);
    R(36,-41,11,4,'#1e1632');R(36,-34,13,4,'#1e1632')
   }
   c.restore()
  }
  P('#130f27',-32,-26,-17,-41,17,-41,32,-26,33,11,16,29,-16,29,-33,11);
  P(body,-30,-25,-15,-39,15,-39,30,-25,30,10,15,26,-15,26,-30,10);
  P('#fff3e2',-28,-25,-15,-39,15,-39,23,-31,11,-35,-13,-35);
  P('#ac183f',-22,12,-13,26,13,26,22,12,11,20,-11,20);
  P('#110d28',-29,-18,-16,-26,16,-26,29,-18,24,4,12,12,-12,12,-24,4);
  P('#473461',-26,-17,-15,-24,14,-24,21,-20,-13,-20);
  L(col,4,-20,-10,-8,-5,8,-5,20,-10);
  D(0,-6,12,dark);D(0,-6,9,wind?'#ffe496':col);D(0,-6,5,'#fff');
  glow(0,-6,wind?35+(1-wind)*33:21,wind?'#ff3203ac':col+'7a');
  if(wind){
   D(0,-6,11+wind*20,null,11+wind*20,'#fff6be',1.8);
   D(0,-6,7,'#fff');
   L('#ffde9c',2,-34,-6,34,-6)
  }
  if(b.type===4){
   D(0,-6,17,'#110e2d',17,col,2);D(0,-6,9,wind?'#fff':col);
   L('#202347',2,-11,-6,11,-6);L('#202347',2,0,-17,0,5)
  }
  if(b.type===3)P(gold,-22,-35,-29,-59,-10,-46,0,-65,10,-46,29,-59,22,-35);
  c.restore()
 }
 function pickup(item,h){
  const {power,color:col}=item;
  c.save();c.scale(h,h);
  D(0,76,33,col+'14',9,col+'b8',2);
  R(-20,24,40,51,G(24,76,col+'01',col+'4a'));
  c.translate(0,18+Math.sin(time*3.6+item.x)*5);
  glow(0,0,58,col+'80');D(0,0,25,'#051735',25,col,3);
  if(power)P(col,-1,-18,11,-18,2,-3,14,-3,-6,20,-2,4,-13,4);
  else{R(-5,-16,10,32,col);R(-16,-5,32,10,col)}
  c.restore()
 }
 function objects(){
  const list=[],preview=arcDelay===0?route():[];
  function project(o,kind){
   let x=o.x-p.x,y=o.y-p.y,z=x*si-y*co;
   if(z<=.08)return;
   const h=F/z,s=480+(x*co+y*si)*h;
   if(s+h<0||s-h>960)return;
   list.push({o,z,h,s,kind})
  }
  for(const item of items)if(item.t<=0)project(item,0);
  for(const b of bots)project(b,1);
  for(const o of shots)project(o,2);
  list.sort((a,b)=>b.z-a.z);
  for(const {o,z,h,s,kind} of list){
   const scale=kind===1?o.r/.39:1,w=h*scale*.69;
   let start=Math.max(0,Math.floor((s-w)*.5)),end=Math.min(479,Math.ceil((s+w)*.5));
   let visible=false;
   c.save();c.beginPath();
   for(let j=start;j<=end;j++){
    if(depth[j]+.03<z)continue;
    let x=j;
    while(j<end&&depth[j+1]+.03>=z)j++;
    c.rect(2*x,0,2*(j+1-x),540);visible=true
   }
   if(!visible){c.restore();continue}
   c.clip();c.translate(s,270);
   if(kind===0)pickup(o,h/100);
   else if(kind===1){
    const size=Math.min(h*scale,420);
    robot(o,size/100);
    const row=Math.max(-238,-size*(o.type===3?.76:.61)-9),wid=clamp(size*.7,35,95);
    rr(c,-wid/2-3,row-3,wid+6,11,4,'#0b0a22');
    R(-wid/2,row,wid*o.hp/o.max,5,o.color);
    if(o.type===3||o.type===4)T(o.type===3?'TITAN':'SNIPER',0,row-13,14,o.color);
    if(o.dash>0)for(let i=-1;i<=1;i++)L('#ffb6f4',3,0,i*size*.16,-o.side*size*.57,i*size*.16);
    const slot=preview.indexOf(o);
    if(slot!==-1){
     const x=-wid/2-17;
     D(x,row+2,11,'#06293a',11,ion,1.7);T(slot+1,x,row+3,14,ion)
    }
   }else{
    const size=clamp(h*.077,5,58);
    if(o.rail)D(0,0,size*1.6,scope);
    glow(0,0,size*3.5,'#ff2828ea');
    D(0,0,size*1.2,red);D(0,0,size*.68,'#fffad6');
    L('#ff6761',2,-size*2,0,size*2,0)
   }
   c.restore()
  }
 }
 // Draw each visible section of the sniper line in floor perspective.
 function sight(a,end,col,width){
  let prev=null;
  for(let i=0;i<=70;i++){
   const x=a.x+(end.x-a.x)*i/70-p.x,y=a.y+(end.y-a.y)*i/70-p.y;
   const z=x*si-y*co,u=480+F*(x*co+y*si)/z;
   if(z<.2||u<0||u>=960||depth[u>>1]<z-.04){prev=null;continue}
   const v=270+F*.68/z;
   if(prev)L(col,width,prev.u,prev.v,u,v);
   prev={u,v}
  }
 }
 function sights(){
  if(rail)sight(rail,rail.end,'#fff',8);
  for(const b of bots)if(b.type===4&&b.wind>0){
   const dx=Math.sin(b.bearing),dy=-Math.cos(b.bearing),d=ray(b.x,b.y,dx,dy);
   const warn=b.wind<.45?red:scope;
   sight(b,{x:b.x+d*dx,y:b.y+d*dy},warn,3+Math.sin(time*25));
   if(Math.abs(dx*(b.y-p.y)-dy*(b.x-p.x))<.32&&sees(b)){
    panel(361,331,238,38,'#250e24ee',warn);T('SNIPER   /   STRAFE',480,350,19,warn);
    at(480,270,angle(b)-yaw,()=>P(warn,-11,-63,0,-86,11,-63,0,-71))
   }
  }
 }
 function lightning(){
  if(flashTime<=0)return;
  c.save();c.globalAlpha=Math.min(1,flashTime*3);
  D(480,270,72+(.53-flashTime)*930,null,45+(.53-flashTime)*610,ion+'88',5);
  let x=620,y=391;
  for(const o of links){
   const angleDiff=wrap(angle(o)-yaw);
   const dest=Math.abs(angleDiff)>.74?(angleDiff>0?979:-19):screen(o);
   const line=[x,y];
   for(let j=1;j<12;j++){
    const n=Math.sin(j*71+Math.floor(time*25)*35)*19;
    line.push(x+(dest-x)*j/12+n*.4,y+(268-y)*j/12+n)
   }
   line.push(dest,268);
   L('#10dbb056',24,...line);L(ion,8,...line);L('#fff',3,...line);
   glow(dest,268,67,'#83ffcfac');x=dest;y=268
  }
  c.restore()
 }
 function gun(){
  const col=flashTime>0?ion:overdrive>0?gold:aqua;
  lightning();
  const kick=recoil*recoil;
  const x=619+Math.sin(walk)*9*sway+recoil*16+kick*8;
  const y=385+Math.abs(Math.cos(walk))*8*sway+recoil*13+Math.sin(time*2.2)*2.4+(reload>0?Math.sin(pi*reload/.86)*41:0);
  if(beam&&Math.abs(wrap(angle(beam)-yaw))<1.18){
   const target=screen(beam);
   c.save();c.globalAlpha=clamp(beam.t*11,0,1);
   L(col+'45',22,x,y,target,270);L(col,7,x,y,target,270);L('#fff',2.5,x,y,target,270);
   glow(target,270,39,col+'df');D(target,270,5,'#fff');c.restore()
  }
  const gunTilt=(reload>0?.22*Math.sin(pi*reload/.86):0)-recoil*.095+Math.sin(walk)*sway*.025;
  at(x,y,gunTilt,()=>{
   if(recoil>0)glow(-8,-8,95*recoil,col);
   if(muzzleT>0){
    const mf=clamp(muzzleT/.085,0,1.4);
    c.save();c.translate(-12,-10);c.rotate(time*27);
    glow(0,0,72*mf,col+'ee');
    for(let i=0;i<6;i++){
     c.rotate(pi/3);
     const spike=(i%2?44:28)*mf;
     P(col+'cc',-4,0,0,-spike,4,0);
     P('#ffffff',-2.2,0,0,-spike*.65,2.2,0)
    }
    D(0,0,12*mf,'#fff');
    c.restore()
   }
   // Muzzle rings, ceramic shroud and energy rails.
   P('#060d26',-9,11,-9,-12,6,-23,36,-21,191,57,238,184,98,202);
   P(G(-26,27,'#7486a9','#313c61','#121a33'),-5,-9,9,-20,35,-17,82,5,24,39,-7,15);
   for(let i=0;i<3;i++){
    let a=i*13,b=i*8;
    L(i===1?col:'#0b102b',6,a-4,b+18,a-4,b-6,a+13,b-17,a+34,b-15)
   }
   P('#0a1332',17,51,17,3,39,-14,75,-15,228,49,291,187,143,203);
   P(G(-23,63,'#fff','#cedaff','#677bb5'),24,4,43,-10,72,-11,201,46,122,72);
   P('#293756',48,-1,61,-5,175,49,140,57);
   P(col,61,1,68,0,174,51,161,51);
   P('#121e41',23,8,124,73,137,171,23,49);
   P(G(17,141,'#c5d4ff','#52669b','#233565'),26,26,117,88,120,135,29,48);
   P('#081539',32,35,119,96,117,116,32,43);
   P(col,36,39,118,98,118,107,36,43);
   for(let i=0;i<4;i++)L('#071537',3,47+i*15,47+i*10,47+i*15,54+i*11);
   P('#0a1534',93,82,123,50,211,47,250,72,278,188,100,200);
   P(G(51,172,'#8197c7','#2f426a','#101932'),99,86,127,55,210,53,245,75,269,183,110,185);
   P('#e9faff',99,86,127,55,210,53,206,59,131,63);
   P('#101835',119,94,144,71,209,70,232,87,242,145,119,154);
   P('#020b20',128,97,148,79,204,78,222,91,228,129,130,135);
   T(reload>0?'••':overdrive>0?'∞':String(ammo).padStart(2,'0'),178,107,36,col);
   P(col,128,143,237,137,238,142,128,149);
   glow(171,102,71,col+'24');
   P('#131b36',69,25,71,-9,87,-18,131,-16,148,-4,146,34,136,38,137,2,125,-6,91,-7,82,0,81,29);
   P('#1fcfff50',82,0,91,-7,125,-6,137,2,136,34,82,28);
   L(col,3,72,18,72,-8,88,-17,129,-15,145,-3,145,15);
   D(106,10,3,col);D(106,10,9,null,9,col,1.5)
  })
 }
 function radar(){
  at(873,86,0,()=>{
   D(0,0,70,'#060f24dc',70,'#99dfff99',2);
   c.save();c.beginPath();c.arc(0,0,69,0,tau);c.clip();c.scale(7.4,7.4);
   P('#6bd9ff22',0,0,-7,-8,7,-8);
   D(0,0,5,null,5,'#527da28f',.1);c.rotate(-yaw);c.translate(-p.x,-p.y);
   for(let j=0;j<dim;j++)for(let i=0;i<dim;i++)if(wall(i,j))R(i,j,.95,.95,'#546388');
   for(const item of items)if(item.t<=0){R(item.x-.32,item.y-.32,.64,.64,item.color)}
   for(const b of bots)D(b.x,b.y,b.type===3?.71:.48,b.color);
   for(const o of shots)D(o.x,o.y,.24,'#ffb2a7');
   if(arcDelay===0){
    let last=p;
    for(const b of route()){L(ion,.17,last.x,last.y,b.x,b.y);last=b}
   }
   c.restore();
   P('#fff',0,-9,-6,6,0,3,6,6)
  })
 }
 function hud(){
  const low=shield<35,col=low?red:aqua;
  const vignette=c.createRadialGradient(480,256,184,480,256,556);
  vignette.addColorStop(0,'#03041d00');vignette.addColorStop(1,damage>0?'#ff164993':'#02072177');
  R(0,0,960,540,vignette);
  if(damage>0){
   const rel=wrap(hitAngle-yaw),da=clamp(damage/.38,0,1);
   // Directional red screen edge bleed + curved tactical damage vignette arc
   const ex=480+Math.sin(rel)*460,ey=270-Math.cos(rel)*265;
   const edgeBleed=c.createRadialGradient(ex,ey,10,ex,ey,340);
   edgeBleed.addColorStop(0,'rgba(255,34,74,'+(da*.48)+')');
   edgeBleed.addColorStop(1,'rgba(255,34,74,0)');
   R(0,0,960,540,edgeBleed);
   at(480,270,rel,()=>{
    c.save();c.globalAlpha=da;
    c.lineCap='round';
    c.beginPath();c.arc(0,0,118,-pi/2-.58,-pi/2+.58);
    c.strokeStyle='rgba(255,40,76,.35)';c.lineWidth=18;c.stroke();
    c.beginPath();c.arc(0,0,118,-pi/2-.48,-pi/2+.48);
    c.strokeStyle=red;c.lineWidth=7;c.stroke();
    c.beginPath();c.arc(0,0,118,-pi/2-.24,-pi/2+.24);
    c.strokeStyle='#ffd6de';c.lineWidth=2.5;c.stroke();
    P(red,-16,-116,0,-136,16,-116,0,-124);
    c.restore()
   });
  }
  panel(17,16,201,64);
  T(endless?'WAVE':'TAGS',34,34,14,'#9abcd8','left');
  T(endless?level:tags+' / 16',34,59,25,'#fff','left');
  R(117,29,1,38,'#a8c7ff44');
  T(endless?'LEFT':'TIME',163,34,14,'#9abcd8');
  let sec=Math.ceil(Math.max(0,timer));
  T(endless?quota:Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),164,59,24,!endless&&timer<16?red:gold);
  panel(17,88,201,40);
  P(col,32,99,42,96,52,99,51,110,42,119,33,110);
  T(Math.ceil(shield),59,109,21,col,'left');
  for(let i=0;i<10;i++)R(104+10*i,101,8,14,shield>i*10?col:'#475073');
  if(overdrive>0){
   panel(17,135,201,33);
   T('OVERDRIVE  '+Math.ceil(overdrive)+'s',117,152,16,gold)
  }
  radar();
  // Sleek top-right FPS kill-feed toast below radar
  for(let i=0;i<killFeed.length;i++){
   const kf=killFeed[i],fa=clamp(kf.t/.55,0,1),slide=(1-clamp((3.4-kf.t)/.16,0,1))*26;
   const ky=166+i*27,kw=196,kx=946-kw+slide;
   c.save();c.globalAlpha=fa;
   rr(c,kx,ky,kw,23,6,'rgba(7,15,34,0.86)',kf.col+'88',1.2);
   R(kx+1,ky+3,3,17,kf.col);
   T('YOU',kx+12,ky+12,11,'#e2f4ff','left');
   T('['+kf.weapon+']',kx+84,ky+12,10,kf.wCol,'center');
   T(kf.victim,kx+kw-9,ky+12,11,kf.col,'right');
   c.restore()
  }
  const ready=arcDelay===0,accent=ready?ion:'#afc9df';
  panel(782,366,159,83,ready?'#062d3ded':'#131b3bf0',accent);
  P(accent,807,379,822,379,813,394,824,394,800,419,806,401,795,401);
  T(touched?'ARC':'X   ARC',880,392,23,accent);
  const n=ready?route().length:0;
  T(ready?(n?n+' LINK'+(n>1?'S':''):'GUARD'):arcDelay.toFixed(1)+' s',879,417,17,'#fff');
  R(795,434,133,5,'#566684');R(795,434,133*(1-arcDelay/chargeTime),5,ion);
  const target=lock(touched?.106:.055),cross=target?gold:'#fff';
  for(let i=0;i<4;i++)at(480,270,i*pi/2,()=>{
   const offset=8+recoil*5;
   L('#08152c',5,0,offset,0,offset+10);
   L(cross,2.5,0,offset,0,offset+10);
  });
  // Crisp animated FPS hitmarker (×)
  if(hit>0){
   const hp=clamp(hit/.22,0,1),hmOff=5+hp*7,hmLen=hitKill?13:10;
   const hmCol=hitKill?red:'#ffffff';
   c.save();c.globalAlpha=clamp(hp*1.4,0,1);c.lineCap='round';
   for(let i=0;i<4;i++)at(480,270,i*pi/2+pi/4,()=>{
    L('#060e20',hitKill?6:5,0,hmOff,0,hmOff+hmLen);
    L(hmCol,hitKill?3.2:2.4,0,hmOff,0,hmOff+hmLen);
    if(hitKill)L(gold,1.2,0,hmOff,0,hmOff+hmLen*.65)
   });
   c.restore()
  }
  D(480,270,2.5,cross);
  if(reload>0){R(448,303,64,5,'#040d24');R(448,303,64*(1-reload/.86),5,aqua)}
  if(banner>0||time<3.7){
   panel(330,21,300,37);
   T(banner>0?notice:endless?'WAVE 1   /   ONE LIFE':'TAG 16 BOTS IN 90s',480,40,17,banner>0?gold:'#fff')
  }
  if(streak>=2&&chain>0){
   panel(416,63,128,34);T(streak+'× STREAK',480,80,16,gold);R(422,92,116*chain/4,2,gold)
  }
  if(touched){
   const x=stick?stick.x:122,y=stick?stick.y:419;
   D(x,y,67,'#0d1e4055',67,'#ddfaff88',2);
   D(x+(stick?stick.s*47:0),y-(stick?stick.f*47:0),28,'#73cfff66',28,'#ddfaffb5',2);
   if(!aim&&time<12){panel(684,466,247,49);T('SWIPE TO AIM + FIRE',807,492,19)}
  }else if(time<5.5){
   panel(17,454,433,68);T('WASD  move     ← →  turn     Space / drag  fire',233,474,17);T('X or tap ARC   •   Chain hits + catch bolts',233,500,16,ion)
  }
  if(down>0){R(0,0,960,540,'#07142ac9');T('REBOOTING',480,243,29,red);T(Math.ceil(down),480,288,39)}
 }
 function draw(){arenaView();sights();objects();gun();hud()}
 function key(k){if(k==='KeyX')arcRequest=true;if(k==='Space'||k==='Enter')tap=true}
 function input(type,x,y,id,mobile){
  if(type==='down'){
   touched=mobile;
   if(x>=774&&y>=357&&y<=456){arcRequest=true;return}
   if(mobile&&x<405&&(y>320||x<202&&y>230)&&!stick){
    stick={x,y,id,s:0,f:0};return
   }
   if(aim)return;
   aim={id,x};held=true;tap=true;
   let best=mobile?104:50,nearest=null;
   for(const b of bots)if(Math.abs(wrap(angle(b)-yaw))<.78&&sees(b)){
    const d=Math.abs(screen(b)-x);
    if(d<best){best=d;nearest=b}
   }
   if(nearest&&Math.abs(y-270)<(mobile?172:115))yaw=angle(nearest);
   else if(Math.abs(y-270)<120)yaw=wrap(yaw+Math.atan((x-480)/F))
  }else if(type==='move'){
   if(stick&&stick.id===id){
    const dx=x-stick.x,dy=stick.y-y,m=Math.max(52,Math.hypot(dx,dy));
    stick.s=dx/m;stick.f=dy/m
   }
   if(aim&&aim.id===id){yaw=wrap(yaw+(x-aim.x)*(mobile?.0065:.0045));aim.x=x}
  }else{
   if(aim&&aim.id===id){held=false;aim=null}
   if(stick&&stick.id===id)stick=null
  }
 }
 function cancel(){aim=stick=null;arcRequest=held=tap=false}
 function pointer(type,x,y){input(type,x,y,0,false)}
 function touch(type,x,y,id){input(type,x,y,id,true)}
 return {update,draw,key,pointer,touch,cancel}
}

// === playroyale ===
function playroyale(g){
 const {c,D,R,L,P,G,T,at,ax,ay,tau}=spTools(g),cos=Math.cos,sin=Math.sin,dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const fast=g.mode, n=fast?12:9, people=[],rocks=[],loot=[],grass=[],shots=[],sea=[],sand='#ffda85',ink='#122843',sky='#65edff';
 const tools=[
  ['Pulse','#ffef87',.47,310,16,232],
  ['Spray','#ff9d32',.155,360,10,217],
  ['Fan','#ff78f0',.54,320,12,185],
  ['Lance',sky,.62,535,31,310],
  ['Heal','#fe5360']
 ];
 const rarities=[
  ['COMMON','#cbd5e1'],
  ['RARE','#38bdf8'],
  ['EPIC','#c084fc'],
  ['LEGENDARY','#facc15'],
  ['MEDKIT','#4ade80']
 ];
 const callsigns=['YOU','KAI','NOVA','REX','ZED','VEX','MIRA','JYN','ORION','ASH','BLITZ','ECHO'];
 const polar=(a,r)=>({x:480+409*r*cos(a),y:270+203*r*sin(a)});
 const finish=polar(rand(0,tau),rand(.06,.4));
 const storm={x:480,y:270,w:425,h:222};
 let t=0,alive=n,points=0,kills=0,drag=null,ended=false,flash=0,won=false,victoryT=0;
 for(let i=0;i<n;i++){
  const a=tau*i/n+tau/4;
  people.push({...polar(a,.86),name:callsigns[i]||('BOT'+i),hp:100,gun:0,ammo:0,cd:1.3+rand(0,.5),face:a+Math.PI,think:0,side:i%2?1:-1,dx:0,dy:-1,blink:0,boost:0,recharge:0,hit:0,color:['#14c5ff','#ff5964','#ff9e2c','#ae77ff','#fa659d'][i?1+i%4:0]})
 }
 const me=people[0],rams=new Set(),rings=[],killFeed=[],mint='#70ffe2';
 let shield=0,guard=0,boxes=0,returned=0;
 const dashTime=2.25;
 function ripple(x,y,color,r){
  rings.push({x,y,color,r,life:.34})
 }
 for(let i=0;i<8;i++)rocks.push({...polar((i+.5)*tau/8,.57),r:rand(18,26),box:i%4===1||i%4===2});
 for(let i of [-1,1])rocks.push({x:480+i*rand(80,113),y:270+rand(-27,27),r:25});
 // Keep the final circle from collapsing into a boulder.
 if(solid(finish,25))Object.assign(finish,{x:480,y:270});
 for(let i=0;i<9;i++)loot.push({...polar((i+.5)*tau/9,.8),kind:i%3===1?4:1+Math.floor(rand(0,3))});
 for(let i=0;i<4;i++)loot.push({...polar((i+.5)*tau/4,.37),kind:i%2?4:1+i});
 loot.push({x:480,y:270,kind:3});
 for(let i=0;i<185;i++)grass.push(polar(rand(0,tau),Math.sqrt(gameRoll())*.89));
 for(let i=0;i<155;i++)sea.push([rand(0,960),rand(0,540),rand(3,18)]);
 function solid(p,r){return rocks.find(b=>(b.x-p.x)**2+(b.y-p.y)**2<(b.r+r)**2)}
 function clear(p,q,r){
  const dx=q.x-p.x,dy=q.y-p.y;
  return !rocks.some(b=>{
   const u=clamp(((b.x-p.x)*dx+(b.y-p.y)*dy)/(dx*dx+dy*dy||1),0,1);
   return (b.x-p.x-u*dx)**2+(b.y-p.y-u*dy)**2<(b.r+r)**2
  })
 }
 const zone=p=>Math.hypot((p.x-storm.x)/storm.w,(p.y-storm.y)/storm.h);
 function choose(p){
  const range=tools[p.gun][5];
  let enemy=null,near=range;
  for(const q of people){
   if(p===q||q.hp<=0)continue;
   const d=dist(p,q);
   if(d<near&&clear(p,q,3)){near=d;enemy=q}
  }
  p.target=enemy;
  if(p===me)return;
  if(gameRoll()<.09)p.side*=-1;
  let a;
  if(zone(p)>.87)a=ang(p,storm);
  else{
   let item=null,best=175;
   for(const l of loot){
    if(l.kind===4?p.hp>75:p.gun&&p.ammo>4)continue;
    const value=dist(p,l)*(l.kind===4?.6:1);
    if(value<best&&zone(l)<.95&&clear(p,l,10)){item=l;best=value}
   }
   if(item&&(!enemy||near>95))a=ang(p,item);
   else if(enemy)a=ang(p,enemy)+p.side*clamp((range*.7-near)*.014+1.24,.26,2.65);
   else a=ang(p,storm)+p.side*.65
  }
  // Probe each flank for a route around cover.
  for(const s of [0,.65,-.65,1.2,-1.2,1.8,-1.8,2.6]){
   const b=a+p.side*s;
   if(!solid({x:p.x+cos(b)*23,y:p.y+sin(b)*23},13)){p.dx=cos(b);p.dy=sin(b);break}
  }
 }
 function dash(p){
  if(p.recharge>0||p.boost>0||p.hp<=0||ended||won)return;
  p.boost=.18;p.recharge=2.45;
  if(p===me){
   rams.clear();guard=.28;me.recharge=dashTime;
   ripple(me.x,me.y,sky,42);g.fx('jump')
  }
 }
 function smash(b){
  rocks.splice(rocks.indexOf(b),1);
  boxes++;shield=Math.min(50,shield+25);me.recharge=0;
  g.medal(0);g.shake(3);g.fx('clear');g.burst(b.x,b.y,'#ffbe54',17);
  ripple(b.x,b.y,mint,68);g.ring?.(b.x,b.y,mint,64);
  g.popup(b.x,b.y-33,'DASH READY',mint)
 }
 function counter(b){
  const q=b.owner;
  const speed=560,lead=dist(q,b)/speed*.85;
  b.a=Math.atan2(q.y+lead*q.vy-b.y,q.x+lead*q.vx-b.x);
  b.vx=cos(b.a)*speed;b.vy=sin(b.a)*speed;
  b.owner=me;b.damage=Math.max(18,b.damage*2);b.life=.67;b.col=mint;b.counter=true;
  if(!returned){
   g.popup(me.x,me.y-40,'RETURN!',mint);
   ripple(b.x,b.y,mint,50);g.ring?.(b.x,b.y,mint,54);g.fx('clear')
  }
  returned=.2;g.burst(b.x,b.y,mint,4)
 }
 function fire(p){
  const w=tools[p.gun],speed=w[3],q=p.target;
  const lead=dist(p,q)/speed*(p===me?.64:fast?.42:.25);
  const off=p===me?0:fast?.155:.19;
  p.face=Math.atan2(q.y-p.y+lead*q.vy,q.x-p.x+lead*q.vx)+rand(-off,off);
  p.cd=w[2]*(p===me?1:fast?1.1:1.34);p.blink=.09;
  if(p===me)g.fx('shoot');
  for(const offset of (p.gun===2?[-.26,-.13,0,.13,.26]:[0])){
   const a=p.face+offset;
   shots.push({x:p.x,y:p.y,vx:speed*cos(a),vy:speed*sin(a),owner:p,life:w[5]/speed,damage:Math.ceil(w[4]*(p===me?.86:fast?.61:.56)),col:w[1],a})
  }
  if(p.gun&&--p.ammo<=0)p.gun=0
 }
 function hurt(q,d,who){
  if(q===me&&who&&shield>0){
   const prevShield=shield,blocked=Math.min(d,shield);
   shield-=blocked;d-=blocked;
   ripple(q.x,q.y,mint,38);g.ring?.(q.x,q.y,mint,48);g.burst(q.x,q.y,mint,5);
   if(prevShield>0&&shield<=0){
    g.ring?.(q.x,q.y,mint,98);g.ring?.(q.x,q.y,'#ffffff',62);
    g.flash?.(mint,.22);g.shake(4);g.burst(q.x,q.y,'#ffffff',18);
    g.note?.(76,.08,'triangle',.22);g.note?.(60,.14,'sawtooth',.14);
    g.popup(q.x,q.y-36,'SHIELD CRACKED!',mint)
   }
   if(!d)return
  }
  q.hp-=d;
  if(who){q.hit=.1;g.burst(q.x,q.y,q.color,4);if(q===me){flash=.2;g.shake(2);g.fx('hit')}}
  if(q.hp>0)return;
  alive--;g.burst(q.x,q.y,q.color,20);
  killFeed.unshift({
   killer:who?who.name:'STORM',victim:q.name,
   byMe:who===me,storm:!who,
   col:who===me?'#facc15':!who?'#c084fc':q.color,t:3.8
  });
  if(killFeed.length>4)killFeed.pop();
  if(q!==me){
   if(who===me){
    kills++;points+=175;g.fx('score');g.ring?.(q.x,q.y,'#facc15',64);
    g.note?.(74+Math.min(8,kills*2),.12,'triangle',.2);
    g.popup(q.x,q.y,'+175',sand)
   }
   points+=50;g.score(points);
   loot.push({x:q.x,y:q.y,kind:q.gun||4})
  }
 }
 function update(dt){
  if(ended)return;
  t+=dt;flash-=dt;guard-=dt;returned=Math.max(0,returned-dt);
  for(let i=rings.length-1;i>=0;i--)if((rings[i].life-=dt)<=0)rings.splice(i,1);
  for(let i=killFeed.length-1;i>=0;i--)if((killFeed[i].t-=dt)<=0)killFeed.splice(i,1);
  if(won){
   victoryT-=dt;
   if(victoryT<=0){
    ended=true;
    g.over('VICTORY ROYALE!',kills+' KOs · '+Math.floor(t)+'s survived')
   }
   return
  }
  const f=clamp((t-(fast?2:4))/(fast?25:38),0,1);
  Object.assign(storm,{x:480+(finish.x-480)*f,y:270+(finish.y-270)*f,w:425-412*f,h:222-209*f});
  for(const p of people){
   if(p.hp<=0)continue;
   p.recharge-=dt;p.boost-=dt;p.hit-=dt;p.cd-=dt;p.blink-=dt;
   if((p.think-=dt)<=0){choose(p);p.think=p===me?.05:rand(.14,.24)}
   let speed=fast?93:78;
   if(p===me){
    speed=126;
    let dx=ax(),dy=ay();
    if(drag){dx=drag.x-drag.ox;dy=drag.y-drag.oy;if(Math.hypot(dx,dy)<5)dx=dy=0}
    const m=Math.hypot(dx,dy);
    if(m&&(p.boost<=0||p.boost>.17)){p.dx=dx/m;p.dy=dy/m}
    if(!m)speed=0
   }else if(zone(p)>1.12||p.hp<42&&p.hit>.095)dash(p);
   if(p.boost>0)speed=p===me?505:446;
   if(p.stun>0){p.stun-=dt;speed=0}
   p.vx=p.dx*speed;p.vy=p.dy*speed;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   for(const q of [...rocks,...people]){
    if(q===p||q.hp<=0)continue;
    const min=(q.r||12)+12,dx=p.x-q.x,dy=p.y-q.y;
    if(dx*dx+dy*dy<min*min){
     if(p===me&&me.boost>0&&q.box){smash(q);continue}
     // A charge passes through pilots but can only tag each once.
     if(!q.r&&me.boost>0&&(p===me||q===me)){
      const rival=p===me?q:p;
      if(!rams.has(rival)&&rival.boost<=0){
       rams.add(rival);rival.stun=.32;rival.cd=Math.max(.32,rival.cd);
       hurt(rival,22,me);ripple(rival.x,rival.y,'#fff193',45);g.shake(2);g.fx('hit');
       if(rival===p&&rival.hp<=0)break
      }
      continue
     }
     const a=ang(q,p);p.x=q.x+cos(a)*min;p.y=q.y+sin(a)*min}
   }
   const m=Math.hypot((p.x-480)/410,(p.y-270)/203);
   if(m>1){p.x=480+(p.x-480)/m;p.y=270+(p.y-270)/m}
   if(p.hp<=0)continue;
   if(zone(p)>1)hurt(p,dt*(10+f*24));
   if(p.hp<=0)continue;
   const i=loot.findIndex(l=>dist(l,p)<21&&(l.kind!==4||p.hp<97));
   if(i>=0){
    const l=loot.splice(i,1)[0],w=tools[l.kind],rar=rarities[l.kind];
    if(l.kind===4)p.hp=Math.min(p.hp+40,100);
    else{p.gun=l.kind;p.ammo=[0,45,12,12][p.gun]}
    if(p===me){
     g.fx('clear');g.ring?.(p.x,p.y,rar[1],52);
     g.popup(p.x,p.y-26,rar[0]+' '+w[0],rar[1])
    }
   }
  }
  for(const p of people)if(p.hp>0&&p.target?.hp>0&&clear(p,p.target,2)){
   if(p.blink<=0)p.face=ang(p,p.target);
   if(p.cd<=0)fire(p)
  }
  for(let i=shots.length-1;i>=0;i--){
   const b=shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
   if((b.life-=dt)<=0||solid(b,2)){shots.splice(i,1);continue}
   if(guard>0&&me.hp>0&&b.owner!==me&&dist(me,b)<32&&clear(me,b,1)){
    counter(b);continue
   }
   const q=people.find(p=>p!==b.owner&&p.hp>0&&p.boost<=0&&dist(p,b)<15);
   if(q){
    if(b.counter){g.medal(1);ripple(q.x,q.y,mint,35)}
    hurt(q,b.damage,b.owner);shots.splice(i,1)
   }
  }
  if(alive<2||me.hp<=0){
   if(me.hp>0){
    won=true;victoryT=1.4;
    if(kills>=2)g.medal(2);
    g.score(points+500);
    g.fx('clear');g.flash?.('#fde047',.32);g.ring?.(me.x,me.y,'#facc15',175);
    g.chord?.([60,64,67,72],.48,'triangle',.25);
    g.burst(480,220,'#facc15',36);g.burst(480,220,'#38bdf8',24)
   }else{
    ended=true;
    g.over('Finished #'+(alive+1),kills+' KOs · '+Math.floor(t)+'s survived')
   }
  }
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#087abb','#21cce0','#0674b8'));
  c.lineCap='round';
  for(const [x,y,r] of sea)D(x+sin(y+t)*7,y,r,'#dfffff4d',1.4);
  D(480,270,451+sin(t*3)*3,'#98ffed77',245+sin(t*3)*3);
  D(480,270,437,'#fffadc',233);
  D(480,270,432,sand,228);
  D(480,270,401,G(56,473,'#a9df62','#78d76c','#4ab975'),194);
  for(const p of grass){
   D(p.x,p.y,6,'#308e643d',2);
   L('#c5f87997',2,p.x-4,p.y-3,p.x,p.y,p.x+3,p.y-5)
  }
  for(const {x,y,r,box} of rocks){
   D(x+3,y+7,r+5,'#17625362',r);
   if(box){
    rr(c,x-r+3,y-r+3,2*r-6,2*r,5,'#915135',ink,2);
    rr(c,x-r+3,y-r+1,2*r-6,2*r-5,5,'#ed9b43','#ffe193',3);
    for(const i of [-1,1])L('#ae662b',5,x-r+10,y+(r-9)*i,x+r-10,y-(r-9)*i);
    const glow=r+6+2*sin(t*5);
    D(x,y,glow,null,glow,'#1759698c',4);
    D(x,y,glow,null,glow,mint,2);
    P(ink,x-13,y-10,x,y-14,x+13,y-10,x+11,y+5,x,y+14,x-11,y+5);
    P(mint,x-9,y-7,x,y-10,x+9,y-7,x+7,y+3,x,y+9,x-7,y+3);
    P('#1683a2',x,y-7,x+6,y-5,x+5,y+2,x,y+6)
   }else{
    D(x,y+2,r,'#395168',r,ink,2);D(x,y-4,r-1,'#778da1',r-4);
    D(x-4,y-9,r*.69,'#a3b6c5',r*.5);D(x-9,y-11,r*.31,'#d1dbe2',r*.22)
   }
  }
  // Loot drops with Fortnite/BR rarity color halos (Common / Rare / Epic / Legendary / Medkit)
  for(const l of loot){
   const k=tools[l.kind][1],[,rCol]=rarities[l.kind];
   const bob=2*sin(t*4+l.x),pulse=.5+.5*sin(t*5+l.x*.1);
   at(l.x,l.y+bob,0,()=>{
    const hg=c.createRadialGradient(0,2,2,0,2,26+pulse*5);
    hg.addColorStop(0,rCol+'70');hg.addColorStop(1,rCol+'00');
    D(0,2,26+pulse*5,hg);
    P(G(-34,4,rCol+'00',rCol+'55'),-7,-34,7,-34,11,4,-11,4);
    c.save();c.rotate(t*1.6+l.x);c.setLineDash([5,5]);
    D(0,0,17+pulse*2,null,17+pulse*2,rCol+'cc',1.8);
    c.setLineDash([]);c.restore();
    D(0,7,13,'#084c485e',8);rr(c,-11,-11,22,22,6,ink,rCol,2.8);
    if(l.kind===4){R(-7,-2,14,5,k);R(-2,-7,5,14,k)}
    else for(const i of [-1,0,1]){if(l.kind===3&&i)continue;at(i*4,0,l.kind===2?i*.4:.2,()=>L(k,3,0,-5,0,5))}
   });
  }
  c.beginPath();c.rect(-10,-10,980,560);c.ellipse(storm.x,storm.y,storm.w,storm.h,0,0,tau);c.fillStyle='#6424ac86';c.fill('evenodd');
  D(storm.x,storm.y,storm.w,null,storm.h,'#c873ff',5);
  c.setLineDash([15,12]);c.lineDashOffset=-t*45;D(storm.x,storm.y,storm.w,null,storm.h,'#ffe8ff',2);c.setLineDash([]);
  for(const ring of rings){
   c.save();c.globalAlpha=ring.life/.34;
   D(ring.x,ring.y,ring.r*(1-c.globalAlpha*.73),null,undefined,ring.color,4);
   c.restore()
  }
  // Warn the player when a visible opponent is about to fire.
  for(const p of people)if(p.hp>0&&p.target===me&&p.cd<.26&&clear(p,me,2)){
   const a=ang(p,me);
   at(p.x,p.y,a,()=>{
    const d=dist(p,me);
    if(d>58){
     c.setLineDash([5,6]);L('#f0295599',2,26,0,d-24,0);c.setLineDash([])
    }
    D(25,0,5,'#fff6ae',5,'#ec3450',2)
   })
  }
  for(const b of shots)at(b.x,b.y,b.a,()=>{
   L(b.owner===me?'#84ffffb0':'#ff3348bb',6,-24,0,-7,0);
   if(b.counter)L(mint,4,-34,0,1,0);
   L(ink,7,-9,0,0,0);L(b.col,5,-9,0,0,0);D(0,0,2,'white')
  });
  for(const p of people)if(p.hp>0){
   const hero=p===me,co=p.hit>0?'white':p.color;
   const {x,y}=p;
   D(x,y+6,16,'#143b5366',12);
   if(hero&&me.boost>0)at(x,y,Math.atan2(p.dy,p.dx),()=>{
    P('#ddffffb0',0,-17,-71,-3,0,17);
    for(const s of [-1,1])L(sky,3,-12,s*15,-50,s*10)
   });
   if(hero&&shield>0){
    D(x,y,23,'#20fdde44',23,'#185764',4);
    c.beginPath();c.arc(x,y,23,-tau/4,tau*(shield/50-.25));c.strokeStyle=mint;c.lineWidth=3;c.stroke()
   }
   if(hero&&guard>0){
    D(x,y,32,'#5fffff70',32,mint,4);
    for(let j=0;j<3;j++)at(x,y,j*tau/3+t*11,()=>L('white',4,28,-12,32,0,28,12))
   }
   if(hero||p.boost>0)D(x,y,19,null,19,p.boost>0?sky:'white',3);
   at(x,y,p.face,()=>{
    rr(c,8,-5,19,10,3,ink);R(12,-3,11,6,tools[p.gun][1]);
    if(p.blink>0)P('#fff797',26,-6,39,0,26,6);
    for(const i of [1,-1])D(4,i*11,5,co,5,ink,2);
    D(0,0,13,co,13,ink,2.5);D(5,0,6,ink,11);D(6,-3,2,'#d6fcff',5);D(-6,-5,3,'#ffffff8a')
   });
   rr(c,x-16,y-24,32,6,3,ink);R(x-14,y-22,28*p.hp/100,2.5,hero?sky:'#ff796b');
   if(hero){
    rr(c,x-24,y-49,48,22,8,ink);T('YOU',x,y-38,15,sky)
   }else if(p.stun>0){
    for(let j=0;j<3;j++)D(x+14*cos(t*12+j*tau/3),y-31+3*sin(t*12+j*tau/3),3,'#ffed78')
   }
  }
  // Pulsing electric-violet storm edge vignette when outside safe zone
  if(zone(me)>1&&me.hp>0){
   const pulse=.55+.45*sin(t*9.5);
   const sv=c.createRadialGradient(480,270,185,480,270,565);
   sv.addColorStop(0,'rgba(124,58,237,0)');
   sv.addColorStop(.68,'rgba(147,51,234,'+(0.16+pulse*.16)+')');
   sv.addColorStop(1,'rgba(216,70,239,'+(0.42+pulse*.28)+')');
   R(0,0,960,540,sv);
   c.save();c.globalAlpha=.35+pulse*.35;
   for(let j=0;j<4;j++){
    const sx=j%2?948:12,sy=j<2?18:522,dx0=j%2?-1:1,dy0=j<2?1:-1;
    const jx=sx+dx0*(24+14*sin(t*19+j*3)),jy=sy+dy0*(18+12*cos(t*23+j*2));
    L('#e879f9',2.2,sx,sy,jx,sy+dy0*10,jx+dx0*22,jy);
    L('#ffffff',1,sx,sy,jx,sy+dy0*10,jx+dx0*22,jy)
   }
   c.restore()
  }
  if(flash>0)R(0,0,960,540,'rgba(255,39,80,'+clamp(flash*1.1,0,.28)+')');
  const panel=(x,y,w,h)=>rr(c,x,y,w,h,14,'#0b1c38ee','#ffffff55');
  panel(12,10,322,45);T('♥ '+Math.ceil(Math.max(0,me.hp)),30,33,20,'#ff8599','left');
  P(mint,114,24,123,21,132,24,130,36,123,42,116,36);
  T(shield,153,33,20,mint);
  D(196,33,5,rarities[me.gun][1]);
  T(tools[me.gun][0]+'   '+(me.gun?me.ammo:'∞'),264,33,19,rarities[me.gun][1]);
  panel(722,10,226,45);T(alive+' LEFT    /    '+kills+' KO',835,33,19);
  // Sleek top-right elimination kill-feed
  for(let i=0;i<killFeed.length;i++){
   const kf=killFeed[i],fa=clamp(kf.t/.6,0,1),slide=(1-clamp((3.8-kf.t)/.16,0,1))*24;
   const ky=62+i*25,kw=208,kx=948-kw+slide;
   c.save();c.globalAlpha=fa;
   rr(c,kx,ky,kw,21,6,'rgba(8,20,42,0.86)',kf.col+'88',1.2);
   R(kx+1,ky+3,3,15,kf.col);
   T(kf.killer,kx+11,ky+11,11,kf.byMe?'#facc15':kf.storm?'#d8b4fe':'#e2f4ff','left');
   T(kf.storm?'⚡':'✕',kx+kw*.52,ky+11,11,kf.col,'center');
   T(kf.victim,kx+kw-9,ky+11,11,'#f8fafc','right');
   c.restore()
  }
  if(zone(me)>1||t<(fast?2:4)){
   panel(370,10,220,41);T(zone(me)>1?'STORM DAMAGE!':'Storm in '+Math.ceil((fast?2:4)-t)+'s',480,31,18,zone(me)>1?'#f0abfc':'#efcaff')
  }
  if(drag){
   D(drag.ox,drag.oy,43,'#10284850',43,'white',2);
   const a=ang({x:drag.ox,y:drag.oy},drag),d=Math.min(38,Math.hypot(drag.x-drag.ox,drag.y-drag.oy));D(drag.ox+cos(a)*d,drag.oy+sin(a)*d,17,'#ffffffd0')
  }
  if(t<7){
   panel(12,481,328,46);
   T(boxes?'Dash into shots to return fire':'Dash into crates for shields',176,504,19,mint)
  }
  D(893,474,49,ink,49,'#7796ac',5);
  c.beginPath();c.arc(893,474,49,-tau/4,tau*(clamp(1-me.recharge/dashTime,0,1)-.25));c.lineWidth=5;c.strokeStyle=mint;c.stroke();
  for(const x of [880,893])L(me.recharge<=0?mint:'#7796ac',4,x,449,x+10,458,x,467);
  T(me.recharge>0?me.recharge.toFixed(1):'DASH',893,489,21,sky);
  if(won){
   const pop=clamp((1.4-victoryT)/.24,0,1),sc=.84+.16*pop;
   c.save();c.translate(480,220);c.scale(sc,sc);
   for(let i=0;i<12;i++){
    const a=i*tau/12+t*.8;
    P('rgba(250,204,21,0.16)',0,0,cos(a-.08)*340,sin(a-.08)*220,cos(a+.08)*340,sin(a+.08)*220)
   }
   P('#b45309',-268,-44,268,-44,242,46,-242,46);
   P(G(-48,44,'#fef08a','#facc15','#eab308','#ca8a04'),-262,-48,262,-48,236,38,-236,38);
   L('#fffbeb',3,-252,-44,252,-44);
   P('#fffbeb',-26,-56,-14,-74,0,-60,14,-74,26,-56);
   T('VICTORY ROYALE!',0,-6,40,'#1e1b4b');
   T('#1  ·  '+kills+' KOs  ·  +500 BONUS',0,25,16,'#422006');
   c.restore()
  }
 }
 function touch(type,x,y,id){
  if(type==='down'){
   if(Math.hypot(x-893,y-474)<63)dash(me);
   else drag={id,ox:x,oy:y,x,y}
  }else if(drag&&drag.id===id){
   if(type==='up'||type==='cancel')drag=null;
   else Object.assign(drag,{x,y})
  }
 }
 return {draw,update,key(k){if(k==='Space')dash(me)},pointer:(type,x,y)=>touch(type,x,y,0),touch,cancel(){drag=null}}
}

// === playdunk ===
function playdunk(g){
 const {c,R,D,L,P,G,T,at,pi}=spTools(g),duo=g.mode===2,pro=g.mode===1;
 const ink='#101530',gold='#ffe369',ice='#43f2ff',rose='#ff5587',floor=425,rim=242;
 const team=[ice,rose].map((color,i)=>({i,color,d:i?-1:1,goal:i?104:856,points:0,streak:0,swipe:0,charge:0,stun:0}));
 const hoopFx=[{bend:0,vel:0,swish:0,clean:false},{bend:0,vel:0,swish:0,clean:false}];
 const b={x:0,y:0,spin:0},inputs=new Map(),trail=[],sparks=[];
 let time=0,wait=0,owner,shot,clock,shield,free,notice='',points,drive,aim,think,plan,slam,flash,hotScorer=null;
 const cooldown=1.8, burstTime=.29;
 const human=p=>!p.i||duo;
 const canCross=p=>p.y===floor&&!p.vy&&p.cool<=0;
 const winding=p=>p.swipe>.78;
 const reaching=p=>p.swipe>.64&&p.swipe<=.78;
 let dodged=false,stepTime=0,windmill=false,clean=false;
 function spawnSparks(x,y,col,n,spd=220){
  for(let i=0;i<n&&sparks.length<70;i++){
   const a=rand(-pi,0);
   sparks.push({x:x+rand(-12,12),y:y+rand(-8,4),vx:Math.cos(a)*rand(spd*.45,spd),vy:Math.sin(a)*rand(spd*.5,spd*1.1)-40,col:i%3?col:gold,life:rand(.26,.52),max:.52})
  }
 }
 function evade(p,q){
  if(q.swipe<=.64||Math.abs(q.x-p.x)>137||Math.abs(q.y-p.y)>92)return;
  q.swipe=.56;q.stun=.42;q.vx=-p.slide*190;dodged=true;
  spawnSparks(q.x,floor-12,gold,22,290);
  g.shake(3);g.fx('clear');g.burst(q.x,q.y-73,gold,18);
  g.ring?.(q.x,q.y-36,gold,84);g.flash?.(gold,.14);g.note?.(76,.13,'triangle',.22);
  g.popup(q.x,q.y-132,'ANKLE BREAKER!',gold);
  if(human(p))g.medal(0)
 }
 function cross(p,dir){
  if(!canCross(p))return;
  p.charge=0;p.slide=dir||p.d;p.cool=cooldown;p.dash=burstTime;
  p.start=p.x;p.vx=p.slide*765;
  stepTime=0;
  spawnSparks(p.x,floor-6,p.color,14,210);
  g.fx('jump');g.burst(p.x,floor-6,p.color,14);g.ring?.(p.x,floor-10,p.color,54);g.note?.(64,.08,'triangle',.14);
  evade(p,team[1-p.i])
 }
 function grab(p){
  if(owner)owner.charge=0;
  windmill=clean=dodged=false;stepTime=0;slam=0;
  team.forEach(a=>{a.dash=0;a.swipe=0});
  owner=p;shot=null;clock=12;shield=.46;p.charge=0;
  drive=rand(0,1)<.45?65:rand(235,pro?470:365);aim=.6+rand(-1,1)*(pro?.16:.255);think=pro?.11:.27;plan=rand(0,1)
 }
 function reset(p){
  team.forEach(a=>Object.assign(a,{x:480-a.d*205,y:floor,vx:0,vy:0,cool:0,dash:0,slide:0,stun:0,swipe:0,charge:0}));
  wait=slam=flash=0;hotScorer=null;trail.length=0;grab(p);carry()
 }
 function carry(){
  const p=owner,k=clamp(p.charge*3,0,1);
  if(p.dash>0&&!p.charge){
   const z=p.dash/burstTime;
   b.x=p.x+p.slide*39*Math.cos(z*pi);b.y=p.y-47+31*Math.sin(z*pi);return
  }
  if(p.charge&&p.vy<0&&p.slide===p.d&&p.cool>cooldown-.93&&distance(p)<218){
   const angle=pi*(1.04+1.5*clamp((floor-p.y)/110,0,1));
   b.x=p.x+p.d*58*Math.sin(angle);b.y=p.y-62-58*Math.cos(angle);return
  }
  b.x=p.x+p.d*(39-13*k);b.y=p.y-46-58*k+(p.y===floor&&!k?31*Math.sin(time*16):0)
 }
 reset(team[0]);
 function jump(p){
  if(wait||p.stun>0||p.y<floor)return;
  p.vy=-765;g.fx('jump');g.burst(p.x,floor,p.color,5)
 }
 function act(p){
  if(wait||p.stun>0)return;
  if(owner===p){if(!p.charge)p.charge=.001}
  else if(p.swipe<=0){
   p.swipe=.98;g.fx('click')
  }
 }
 const distance=p=>Math.abs(p.x-p.goal);
 function shoot(p,dunk){
  const q=team[1-p.i];
  // A vertical contest at the rim beats a drive if the defender gets there first.
  if(dunk&&q.y<=floor-101&&Math.abs(q.x-p.goal)<104&&q.stun<=0){
   p.charge=0;p.dash=0;p.vx=-285*p.d;p.stun=.28;
   grab(q);carry();g.fx('hit');g.shake(5);g.burst(b.x,b.y,q.color,22);g.ring?.(b.x,b.y,q.color,80);
   g.popup(q.x,q.y-134,'DENIED!',q.color);return
  }
  windmill=dunk&&p.slide===p.d&&p.cool>cooldown-.93;
  clean=!dunk;p.dash=0;
  shot=p;points=distance(p)>340?3:2;
  owner=null;free=0;slam=dunk?(windmill?.58:.44):0;
  if(dunk){
   b.x=p.goal;b.y=rim-27;b.vy=740;b.vx=0;
   p.x=p.goal-26*p.d;p.y=rim+91;p.vy=0;p.vx=0;
   hoopFx[p.i].vel+=windmill?42:28;
   g.burst(b.x,rim,gold,36);g.shake(windmill?10:8);g.fx('boom');
   g.ring?.(p.goal,rim,windmill?gold:p.color,windmill?130:92);
   if(windmill){
    g.hitstop?.(.045);g.flash?.(gold,.28);g.note?.(52,.22,'sawtooth',.22)
   }
  }else{
   const error=p.charge-.6;
   const miss=Math.sign(error)*Math.max(0,Math.abs(error)-.10)*(distance(p)*.51+190);
   const peak=Math.max(58,Math.min(b.y-64,149-distance(p)*.12));
   const flight=(Math.sqrt(Math.max(0,b.y-peak))+Math.sqrt(rim-peak))/30;
   b.vy=-60*Math.sqrt(Math.max(0,b.y-peak));b.vx=(p.goal+miss*p.d-b.x)/flight;
   const good=Math.abs(error)<=.1;
   if(human(p))g.popup(p.x,p.y-131,good?'Perfect!':error<0?'Early':'Late',good?'#8dff9e':gold);
   g.fx('shoot')
  }
  p.charge=0
 }
 function pausePlay(text,next){
  wait=1.32;notice=text;shot=next;owner=null
 }
 function basket(p){
  const n=slam>0?2:shot===p?points:2;
  if(human(p)&&shot===p){
   if(n===3&&stepTime>0)g.medal(1);
   if(slam>0&&dodged)g.medal(2)
  }
  p.points+=n;p.streak++;team[1-p.i].streak=0;hotScorer=p;flash=1;
  hoopFx[p.i].swish=1;hoopFx[p.i].clean=clean;hoopFx[p.i].vel+=slam>0?24:14;
  if(!p.i||duo)g.score(duo?Math.max(...team.map(a=>a.points)):p.points);
  g.fx('score');g.burst(p.goal,rim,p.streak>=3?'#ff7b1c':p.color,34);
  g.ring?.(p.goal,rim,p.streak>=3?'#ff8c24':clean?'#8dff9e':p.color,clean?96:74);
  g.note?.(p.streak>=3?81:clean?76:71,.18,'triangle',.22);
  if(p.streak===3){
   g.flash?.('#ff8a1f',.24);g.ring?.(p.x,p.y-52,'#ff6d1d',125);
   g.note?.(76,.16,'sawtooth',.16);g.popup(p.x,p.y-146,'ON FIRE!', '#ff8c24')
  }
  const name=windmill?'WINDMILL':slam>0?'SLAM DUNK':p.streak>=3?'ON FIRE!':n===3?(stepTime>0?'STEP-BACK':'DEEP THREE'):clean?'SWISH':'BUCKET';
  pausePlay(name+'  +'+n,team[1-p.i])
 }
 function ball(dt){
  const last=b.y;
  free+=dt;b.vy+=1800*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=dt*b.vx/26;
  if(b.x<16||b.x>944){clean=false;b.x=clamp(b.x,16,944);b.vx*=-.72}
  if(b.y>floor-15){clean=false;b.y=floor-15;b.vy=-Math.abs(b.vy)*.68;b.vx*=.82;if(b.vy<-160)g.fx('hit')}
  if(wait)return;
  for(const p of team){
   const a=p.goal,board=a+52*p.d;
   if(last<rim&&b.y>=rim&&Math.abs(b.x-a)<29){basket(p);return}
   if(Math.abs(b.x-board)<19&&b.y>137&&b.y<252){
    clean=false;const d=Math.sign(b.x-board)||-p.d;b.x=board+19*d;b.vx=d*Math.abs(b.vx)*.69
   }
   for(const edge of [a-37,a+37]){
    const dx=b.x-edge,dy=b.y-rim,r=Math.hypot(dx,dy)||1;
    if(r>=17)continue;
    const speed=(dx*b.vx+dy*b.vy)/r;
    if(speed<0){clean=false;
     hoopFx[p.i].vel+=clamp(-speed*.045,10,24);
     b.vx-=1.7*dx/r*speed;b.vy-=1.7*dy/r*speed;
     b.x=edge+dx/r*17;b.y=rim+dy/r*17;g.fx('hit')
    }
   }
   if(slam>0||free<.065||p.stun>0||(shot===p&&free<.37))continue;
   const height=p.y-b.y;
   if(Math.abs(p.x-b.x)<(b.y>370?67:45)&&height>=0&&height<(p.y<floor?127:93)){
    if(shot&&shot!==p&&height>74){g.popup(p.x,p.y-123,'BLOCK!',p.color);g.shake(3)}
    grab(p);g.fx('clear');return
   }
  }
 }
 function bot(p,dt){
  const q=team[0],dx=Math.abs(q.x-p.x);
  think-=dt;
  let target=b.x+clamp(b.vx*.14,-82,82);
  if(owner===p){
   target=p.goal+drive;
   if(!p.charge&&canCross(p)&&dx<138&&distance(p)>167&&
      ((pro&&winding(q)&&q.swipe<.87&&plan>.25)||(drive<100&&plan>.46&&q.x<p.x))){
    if(drive>100&&distance(p)<375){
     drive=distance(p)+174;cross(p,1)
    }else{drive=65;cross(p,-1)}
   }
   if(distance(p)<drive+24||p.charge||clock<3){
    if(!p.charge){act(p);if(plan>.55||drive<100)jump(p)}
    if(p.charge>.23&&plan<.32&&drive>100&&p.y===floor)jump(p)
   }else if(dx<125&&dx>85&&plan>.64&&q.x<p.x)jump(p)
  }else if(owner){
   target=q.x+36;
   if(dx>113)think=pro?.07:.19;
   if(dx<105&&think<=0&&q.y>floor-68&&shield<.1&&(!pro||q.dash<=0))act(p);
   if(dx<114&&((q.charge>(pro?.31:.49))||(q.y<floor-70&&q.x>657)))jump(p)
  }else if(Math.abs(target-p.x)<74&&b.y<300&&b.vy>0&&b.y>152)jump(p);
  return Math.abs(target-p.x)>14?Math.sign(target-p.x):0
 }
 const held=(p,k)=>[...inputs.values()].includes(p.i*4+k);
 function update(dt){
  time+=dt;flash-=dt;slam-=dt;shield-=dt;
  for(const h of hoopFx){
   h.bend+=h.vel*dt;h.vel+=(-260*h.bend-10*h.vel)*dt;
   h.swish=Math.max(0,h.swish-dt*1.25)
  }
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i];s.life-=dt;s.vy+=640*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.life<=0)sparks.splice(i,1)
  }
  if(wait>0){
   if(shot&&flash>0&&slam<=0){
    const p=team[1-shot.i];p.vy+=1870*dt;p.y=Math.min(floor,p.y+p.vy*dt)
   }
   if(flash>-.2)ball(dt);
   wait-=dt;
   if(wait<=0){
    const win=team.find(a=>a.points>=11);
    if(win){g.over(duo?(win.i?'Pink wins!':'Blue wins!'):win.i?'CPU wins':'You win!',team.map(p=>p.points).join(' – '));wait=100}
    else reset(shot)
   }
   return
  }
  if(owner)stepTime-=dt;
  if(owner&&(clock-=dt)<=0){g.fx('hit');flash=-1;pausePlay('SHOT CLOCK',team[1-owner.i]);return}
  for(const p of team){
   p.stun-=dt;p.swipe-=dt;p.cool-=dt;
   const ai=p.i&&!duo;
   const right=g.down(p.i?'ArrowRight':'KeyD')||(!duo&&g.down('ArrowRight'))||held(p,1);
   const left=g.down(p.i?'ArrowLeft':'KeyA')||(!duo&&g.down('ArrowLeft'))||held(p,0);
   const dir=p.stun>0?0:ai?bot(p,dt):right-left;
   const speed=(ai?(pro?316:246):333)*(p.charge?.52:1);
   if(p.dash>0){
    p.dash=Math.max(0,p.dash-dt);
    p.vx=p.slide*(510+295*p.dash/burstTime);
    if(gameRoll()<.55)spawnSparks(p.x-p.slide*18,floor-4,p.color,2,150)
   }else p.vx+=(dir*speed-p.vx)*dt*(p.y===floor?22:12);
   p.x=clamp(p.x+p.vx*dt,72,888);p.vy+=1870*dt;p.y+=p.vy*dt;
   if(p.y>=floor){p.y=floor;p.vy=0}
   if(owner===p&&p.dash>0){
    if(p.slide!==p.d&&Math.abs(p.x-p.start)>44)stepTime=1.5;
    evade(p,team[1-p.i])
   }
   if(!owner)continue;
   if(p!==owner){
    if(shield<=0&&owner.dash<=0&&reaching(p)&&Math.abs(owner.x-p.x)<87&&Math.abs(p.y-owner.y)<57){
     owner.stun=.34;owner.vx=0;grab(p);g.fx('hit');g.shake(3);g.popup(p.x,p.y-136,'STEAL!',p.color)
    }
   }else{
    carry();
    if(p.charge){
     p.charge+=dt;
     const hold=ai?p.charge<aim:held(p,3)||g.down(p.i?'Enter':'KeyF')||(!duo&&(g.down('Space')||g.down('Enter')));
     if(!ai&&!hold&&p.charge<.235&&p.y===floor&&!p.vy){
      p.charge=0;
      if(canCross(p))cross(p,dir);
      else if(p.dash<=0)g.popup(p.x,p.y-129,'Hold to shoot',gold)
     }
     else if(distance(p)<94&&p.y<floor-110)shoot(p,true);
     else if(!hold&&p.vy<0&&distance(p)<215&&p.slide===p.d&&p.cool>cooldown-.88)continue;
     else if((!hold&&!(distance(p)<94&&p.vy<0))||p.charge>1.13)shoot(p,false)
    }
   }
  }
  if(!owner)ball(dt);
  trail.push([b.x,b.y]);if(trail.length>13)trail.shift()
 }
 const skyline=Array.from({length:37},(_,i)=>[i*28-12,rand(135,281),rand(29,58)]);
 function court(){
  R(0,0,960,540,G(0,385,'#252269','#c34791','#ff9662','#ffe07a'));
  D(480,218,123,G(95,293,'#fff7a1','#ff7d4d'));
  for(let i=0;i<8;i++)R(345,173+i*17,270,2+i*.78,'#fc8869');
  for(const [x,y,w] of skyline){
   const h=y+(Math.abs(x-480)<160?65:0);
   R(x,h,w,380-h,G(116,322,'#713b84','#352961'));R(x,h,w,3,'#ee8f79');
   if(x%3===0)L('#723464',3,x+10,h,x+10,h-27);
   for(let j=h+10;j<318;j+=15)R(x+7,j,7,5,j%4<2?'#ffba8299':'#936eeb88')
  }
  R(0,319,960,78,ink);
  for(let i=0;i<67;i++){
   const y=319+9*Math.sin(i*85)+Math.sin(time*6+i)*3;
   D(i*15,y,10,'#231940');R(i*15-10,y,20,38,'#231940');
   if(i%3===0)L(i%2?rose:ice,4,i*15,y+26,i*15-13,y+9)
  }
  R(0,360,960,5,ice);R(480,360,480,5,rose);
  R(0,365,960,104,G(365,459,'#673760','#ae5677','#74355d'));
  for(let i=-10;i<=10;i++)L('#3a224d7a',2,480+i*46,366,480+i*60,464);
  D(480,415,112,'#371e5377',34,'#ffe2ae',3);L('#ffe2ae',3,480,367,480,462);
  for(const p of team){
   const h=hoopFx[p.i],bend=clamp(h.bend,-7,15),sw=h.swish;
   c.save();if(!p.i){c.translate(960,0);c.scale(-1,1)}
   D(0,414,444,null,79,'#ffdbbb',3);
   R(0,390,252,51,p.color+'40');L('#ffe1c4',3,0,390,252,390,252,441,0,441);
   D(252,415,60,null,25,'#ffdfbc',3);
   L(ink,20,14,389,14,222,48,189);L('#67479d',7,13,384,13,221,48,188);
   rr(c,43,133,13,123,4,ink,p.color,4);
   // Springy vibrating rim & swishing billowing net
   const rimY=x=>242+bend*clamp((x-56)/86,0,1);
   const kick=sw>0?Math.sin(sw*pi*2.6)*sw:0,liftNet=sw>0?Math.sin(sw*pi)*16:0,flare=sw>0?Math.sin(sw*pi)*14:0;
   L(ink,10,54,241,141,rimY(141));
   for(let i=0;i<7;i++){
    const a=73+i*10,topY=rimY(a)+2,dirN=i<3?-1:1;
    const midX=104+(a-104)*.78+dirN*flare*.65+kick*10;
    const midY=topY+22-liftNet*.45;
    const botX=104+(a-104)*.55+dirN*flare+kick*15;
    const botY=287+bend*.4-liftNet;
    const netCol=sw>.15&&h.clean?'#fff9d1':'#ffefe8d8';
    L(netCol,2,a,topY,midX+7,midY,botX+10,botY);
    L(netCol,2,a,topY,midX-7,midY,botX-10,botY)
   }
   L('#ffefe880',1.6,76-flare*.4,265+bend*.25-liftNet*.4,132+flare*.4,265+bend*.25-liftNet*.4);
   L('#f64b33',7,63,rimY(63),142,rimY(142));
   L('#ffd577',2,63,rimY(63)-3,141,rimY(141)-3);
   if(sw>.15)D(104,266-liftNet*.5,28*sw,h.clean?'#8dff9e38':'#ffe36930',18*sw);
   c.restore()
  }
 }
 function driveEffects(p){
  const d=p.slide,col=p.color;
  // Blazing NBA Jam ON FIRE aura after 3 straight buckets
  if(p.streak>=3){
   for(let j=0;j<8;j++){
    const phase=(time*4.5+j*.37)%1,fx=p.x+Math.sin(j*2.3+time*12)*24;
    const fy=p.y-10-phase*105,w=(1-phase)*16;
    P(j%2?'rgba(255,108,24,'+(1-phase)*.78+')':'rgba(255,222,74,'+(1-phase)*.86+')',fx-w,fy+12,fx,fy-w*1.6,fx+w,fy+12)
   }
   D(p.x,p.y-55,54,'rgba(255,115,28,0.18)',64,'rgba(255,212,72,0.55)',2.5)
  }
  if(p.dash>0){
   for(let j=0;j<7;j++){
    const y=p.y-10-j*13,x=p.x-d*(25+7*Math.sin(j*4+time*30));
    const len=Math.min(Math.abs(p.x-p.start),70+j*9);
    P(j%2?col+'91':'#ffffffa0',x,y,x-d*len,y+8,x,y+6)
   }
   D(p.x,p.y-51,49,col+'25',57,col+'95',3)
  }
  if(wait)return;
  if(owner===p){
   const x=clamp(p.x,80,880),forward=p.slide===p.d;
   const ready=p.cool<=0,hot=p.cool>cooldown-.93&&forward&&distance(p)<258;
   const name=hot?'WINDMILL':stepTime>0?'STEP-BACK':'CROSS';
   rr(c,x-54,428,108,25,9,ink,hot?gold:col,1.5);
   const k=clamp(1-p.cool/cooldown,0,1);
   if(!ready&&!hot&&stepTime<=0)rr(c,x-51,431,102*k,19,7,col+'55');
   T(name,x,441,15,hot?gold:ready||stepTime>0?col:'#e7e7ff');
   for(const s of [-1,1])if(ready)L(col,3,x+s*34,437,x+s*40,441,x+s*34,445)
  }else if(winding(p)){
   const y=p.y-126;
   D(p.x,y,17,ink,17,gold,2);T('!',p.x,y,25,gold)
  }
 }
 function robot(p){
  const col=p.color,run=Math.sin(time*15)*Math.min(1,Math.abs(p.vx)/170),jumping=p.y<floor;
  driveEffects(p);D(p.x,floor,38,'#1a123e88',7);
  at(p.x,p.y,0,()=>{
   c.scale(p.d,1);
   if(p.dash>0){c.translate(0,6);c.rotate(.17*p.slide*p.d)}
   else if(p.stun>0)c.rotate(-.17);
   else if(windmill&&slam>0&&wait&&shot!==p)c.rotate(-Math.sin(slam*5.42)*.68);
   const dy=jumping?0:Math.abs(run)*4;
   for(const d of [-1,1]){
    const fx=d*(jumping?27:13+run*12),fy=jumping?d*8-12:Math.min(0,run*d*14);
    L(ink,14,d*11,-36,fx,fy-9);
    rr(c,fx-11,fy-13,29,14,6,col,ink,3);L('#fff',3,fx-8,fy-4,fx+15,fy-4)
   }
   c.translate(0,-dy);
   const reach=reaching(p);
   for(const d of [-1,1]){
    const x=reach?48*d:d*35,y=jumping?-111:reach?-55:owner===p&&p.charge?-89:-33;
    L(ink,16,d*15,-54,d*28,-50,x,y);
    D(x,y,10,winding(p)?gold:col,10,ink,4);
    if(reach)L(gold,4,x,y-6,x+16*d,y,x,y+6)
   }
   rr(c,-21,-59,42,36,10,col,ink,5);L('#fff9',3,-16,-53,-16,-31);
   c.scale(p.d,1);T(p.i?'02':'01',1,-40,17,ink);c.scale(p.d,1);
   rr(c,-30,-101,63,44,16,col,ink,5);
   rr(c,-19,-94,53,31,13,ink);
   rr(c,-22,-98,38,4,2,'#ffffffad');
   for(const x of [-3,19])rr(c,x,-86,7,p.stun>0?3:15,4,p.stun>0?gold:col);
   D(-28,-79,9,'#493d7c',10,ink,3);D(-28,-79,5,col)
  });
  // Dynamic curved shot-release arc gauge right beside the shooter
  if(p.charge){
   const side=p.x>820?-1:p.x<140?1:-p.d;
   const gx=p.x+side*14,gy=p.y-76,r=52;
   const k=clamp(p.charge/1.13,0,1),inGreen=Math.abs(p.charge-.6)<=.1;
   const aAt=f=>side>0?(.42*pi-f*.84*pi):(.58*pi+f*.84*pi);
   const drawArc=(f0,f1,col0,w0)=>{
    const s0=aAt(f0),s1=aAt(f1);
    c.beginPath();c.arc(gx,gy,r,Math.min(s0,s1),Math.max(s0,s1));
    c.strokeStyle=col0;c.lineWidth=w0;c.stroke()
   };
   c.save();c.lineCap='round';
   drawArc(0,1,ink,14);
   drawArc(0,1,'#2d3566',9);
   if(canCross(p))drawArc(0,.208,p.color,7);
   // Green perfect-release zone (0.50 .. 0.70 of 1.13)
   drawArc(.5/1.13,.7/1.13,'#4ade80',10);
   // Rising charge fill
   c.shadowColor=inGreen?'#54ff97':gold;c.shadowBlur=inGreen?12:5;
   drawArc(0,k,inGreen?'#54ff97':p.charge>.7?'#ff6b6b':gold,6);
   c.shadowBlur=0;
   const na=aAt(k),nx=gx+Math.cos(na)*r,ny=gy+Math.sin(na)*r;
   D(nx,ny,6.5,inGreen?'#54ff97':'#ffffff',6.5,ink,2);
   c.restore()
  }else if(owner===p)P(gold,p.x-10,p.y-127,p.x+10,p.y-127,p.x,p.y-114)
 }
 function controls(p){
  const col=p.color;
  for(let i=0;i<4;i++){
   const x=duo?60+480*p.i+120*i:[73,217,743,887][i],w=duo?110:132;
   const active=held(p,i)||i===3&&(p.charge||p.swipe>.64);
   rr(c,x-w/2,465,w,69,15,active?col:'#1a2344',col,2);
   const color=active?ink:col;
   if(i<2){
    const d=i?1:-1;L(color,8,x-8*d,484,x+8*d,500,x-8*d,516)
   }else if(i===3&&owner===p&&canCross(p)){
    T('TAP CROSS',x,486,duo?15:17,color);
    T('HOLD SHOT',x,513,duo?15:17,color)
   }else T(i===2?'JUMP':owner===p?(distance(p)<94?'DUNK':'SHOOT'):'STEAL',x,501,23,color)
  }
 }
 function draw(){
  c.lineJoin=c.lineCap='round';court();
  const ballHot=(owner&&owner.streak>=3)||(!owner&&!wait&&shot&&shot.streak>=3)||(wait&&hotScorer&&hotScorer.streak>=3);
  if(!owner&&!wait)trail.forEach(([x,y],i)=>D(x,y,(ballHot?5:3)+i*(ballHot?1.1:.73),ballHot?'rgba(255,108,24,0.48)':'#ffb83852'));
  if(windmill&&slam>0&&wait){
   const finisher=team[1-shot.i],k=1-slam/.58;
   at(finisher.goal,rim,0,()=>{
    c.scale(finisher.d,1);
    for(let i=0;i<3;i++){
     const a=pi*(k*1.6+i*2/3);
     c.beginPath();c.arc(0,0,45+62*k,a,a+1.38);
     c.strokeStyle=i?finisher.color:gold;c.lineWidth=Math.max(1,8-8*k);c.stroke()
    }
   })
  }
  const first=owner?1-owner.i:0;robot(team[first]);robot(team[1-first]);
  // Render glowing ankle-breaker & crossover sparks
  for(const s of sparks){
   const a=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=a;
   L(s.col,2.6,s.x,s.y,s.x-s.vx*.035,s.y-s.vy*.035);
   D(s.x,s.y,2.2,'#fff');
   c.restore()
  }
  if(ballHot){
   D(b.x,b.y,26+3*Math.sin(time*28),'rgba(255,112,24,0.34)');
   D(b.x,b.y,20,'rgba(255,220,76,0.38)')
  }
  at(b.x,b.y,b.spin,()=>{
   D(0,0,16,G(-16,16,ballHot?'#fff8a6':'#ffd867',ballHot?'#ff4d12':'#ff6d1d','#e43415'),16,ink,3);
   L('#6f281f',2,0,-15,0,15);L('#6f281f',2,-15,0,15,0);
   for(const d of [-1,1])L('#6f281f',2,d*10,-11,d*7,-5,d*7,5,d*10,11);
   D(-6,-10,4,'#fff9',2)
  });
  rr(c,198,12,564,62,22,'#0c1231ed','#fff4',2);
  for(const p of team){
   T(p.i?(duo?'P2':'CPU'):(duo?'P1':'YOU'),480-212*p.d,44,24,p.color);
   const x=480-168*p.d;P(p.color,x+7*p.d,44,x-6*p.d,36,x-6*p.d,52);
   T(p.points,480-118*p.d,44,38,p.color);
   if(p.streak>=3){
    const bx=480-168*p.d;
    rr(c,bx-58,78,116,24,10,'#3b0d14eb','#ff8c24',2);
    T('ON FIRE! ×'+p.streak,bx,91,13,'#ffe369')
   }
  }
  T('FIRST TO 11',480,30,15);
  T(owner?Math.ceil(clock)+'s':'•',480,54,23,clock<4?rose:gold);
  R(0,457,960,83,ink);controls(team[0]);
  if(duo)controls(team[1]);
  else{
   const attack=owner===team[0];
   T(attack?(distance(owner)<155?'Jump + shoot to dunk':'Hold shot • release in green'):owner?'Tap steal near the ball':'Jump for the rebound',480,490,21);
   T(attack?(canCross(owner)?'Tap to dash • hold away to step back':distance(owner)>340?'3 PT RANGE':'2 PT RANGE'):'Jump at the rim to deny a dunk',480,517,16,'#b1b8e4')
  }
  if(wait){
   if(slam>0)R(0,0,960,455,'#ffffcc29');
   rr(c,284,135,392,75,22,ink,gold,3);T(notice,480,174,34,gold)
  }
 }
 function key(k){
  if(k==='KeyW'||k==='ArrowUp')jump(team[+(duo&&k==='ArrowUp')]);
  if(k==='KeyF'||k==='Enter'||(!duo&&k==='Space'))act(team[+(duo&&k==='Enter')])
 }
 function touch(type,x,y,id){
  if(type==='up'||type==='cancel'){inputs.delete(id);return}
  if(type!=='down'&&(!inputs.has(id)||inputs.get(id)%4>1))return;
  const idx=duo?clamp(Math.floor(x/120),0,7):x<145?0:x<480?1:x<815?2:3;
  if(type==='move'&&(idx%4>1||idx>>2!==inputs.get(id)>>2))return;
  inputs.set(id,idx);
  if(idx%4===2)jump(team[idx>>2]);
  if(idx%4===3)act(team[idx>>2])
 }
 function cancel(){inputs.clear();team.forEach(p=>p.charge=0)}
 return {draw,update,key,touch,pointer:(type,x,y)=>touch(type,x,y,-1),cancel}
}

// === playjets ===
function playjets(g){
 const {c,R,D,L,P,T,G,at,pi,tau,ax,ay}=spTools(g),{sin,cos,abs,hypot}=Math;
 const pro=g.mode===1,count=pro?30:24,space=pro?171:190,end=count*space+100,radius=pro?7:9;
 const gates=Array.from({length:count},(_,i)=>({
  z:(i+1)*space,x:i?Math.round(21*sin(i*1.21)+5*sin(i*2.6)):0,
  y:i?Math.round(17+10*sin(i*1.73)+3*cos(i*.84)):16
 }));
 // A low slalom runs alongside selected gates. Each entrance and exit
 // shares the ring's depth plane with the flight sight at that distance.
 const width=pro?7:8.5;
 let streak=0,tunnels=0,burn=0,inside=null;
 for(const i of [1,4,8,12,15,19,22,26,29]){
  if(i>=count)break;
  const o=gates[i];
  o.y=Math.max(24,o.y);
  const exitX=clamp(gates[i+1]?.x||0,-16,16);
  const entryX=clamp(exitX-(exitX>=0?1:-1)*(pro?17:15),-16,16);
  o.fork={z:o.z,x:entryX,y:7,exit:{x:exitX,y:7,z:o.z+86}};
 }
 const racers=['SOL','KIT','ARI','VEX'].map((name,i)=>({name,i,z:85-i*21,col:['#ff4650','#b178ff','#77ff52','#ffb11b'][i]}));
 let x=0,y=16,z=0,vx=0,vy=0,t=0,sp=81,boost=0,bump=0,gate=0,combo=0,hits=0,bonus=0,drag=null,place=5,won=false;
 let boom=0,boomCol='#66faff',rollT=0,rollDir=1,lastTapT=-1,lastTapDir=0;
 const sparkles=[];
 const skim=()=>y<6&&y>=2&&abs(x)<24;
 const aligned=o=>abs(x-o.x)<=width&&y>=1&&y<=14;
 function doRoll(dir=1){
  if(rollT>.12||won)return;
  rollT=.48;rollDir=dir||1;g.fx('jump');g.note?.(81,.11,'sine',.16)
 }
 function key(k){
  if(k==='Space'||k==='KeyQ'||k==='KeyE'){
   doRoll(k==='KeyQ'?-1:k==='KeyE'?1:(vx<0?-1:1));return
  }
  const d=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0;
  if(d){
   if(d===lastTapDir&&t-lastTapT<.28){doRoll(d);lastTapDir=0}
   else{lastTapDir=d;lastTapT=t}
  }
 }
 function pointer(type,a,b){
  if(type==='down')drag={a,b,x,y};
  if(type==='move'&&drag){
   drag.x=clamp(drag.x+(a-drag.a)*.144,-34,34);
   drag.y=clamp(drag.y-(b-drag.b)*.113,2.5,34);
   drag.a=a;drag.b=b
  }
  if(type==='up')drag=null
 }
 function update(dt){
  if(won)return;
  t+=dt;burn=Math.max(0,burn-dt);
  boost=Math.max(0,boost-dt);bump=Math.max(0,bump-dt);
  boom=Math.max(0,boom-dt);rollT=Math.max(0,rollT-dt);
  let dx=ax(),dy=-ay();
  if(drag){
   dx=clamp((drag.x-x)*.32,-1,1);dy=clamp((drag.y-y)*.42,-1,1)
  }
  vx+=(dx*42-vx)*dt*10;vy+=(dy*29-vy)*dt*11;
  x+=vx*dt;y+=vy*dt;
  if(y<1||abs(x)>36){
   if(bump===0){
    bump=.8;inside=null;burn=streak=boost=combo=0;sp=48;g.fx('hit');g.shake(6);g.popup(480,164,'CLIPPED','#ffad75')
   }
   if(y<1){y=2;vy=22}
   if(abs(x)>36){x=Math.sign(x)*34;vx=-Math.sign(x)*36}
  }
  if(y>35){y=35;vy=0}
  sp+=(83+(burn?61:boost?32:0)+(skim()?10:0)-sp)*dt*3;
  z+=sp*dt;
  if(skim())bonus+=dt*58;
  // Spawn barrel-roll helical wingtip sparkles & high-G contrail glints
  if((rollT>0||burn>0||abs(vx)>22)&&sparkles.length<75){
   const curRoll=vx*.015+(rollT>0?rollDir*(1-rollT/.48)*tau:0);
   const H0=240+(16-y)*3+vy*.63,C0=480+x*3,py0=H0+3.5*440/25;
   for(const m of [-1,1]){
    if(rollT>0||gameRoll()<.38)sparkles.push({
     x:C0+m*84*cos(curRoll)+rand(-4,4),
     y:py0+m*84*sin(curRoll)+rand(-4,4),
     vx:m*rand(18,55)-vx*1.4,vy:rand(85,155),
     r:rollT>0?rand(2.8,5.5):rand(1.6,3.2),
     col:rollT>0?(m>0?'#72ffff':'#ffe875'):burn>0?'#89ffff':'#fff4c2',
     life:rollT>0?.52:.32,max:rollT>0?.52:.32
    })
   }
  }
  for(let i=sparkles.length-1;i>=0;i--){
   const s=sparkles[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.life<=0)sparkles.splice(i,1)
  }
  if(inside&&z>=inside.exit.z){
   if(aligned(inside.exit)){
    burn=1.9;boost=0;bonus+=420;tunnels++;boom=.56;boomCol='#72ffff';
    g.fx('score');g.burst(480,306,'#66faff',32);
    g.ring?.(480,300,'#66faff',225);g.ring?.(480,300,'#ffffff',155);
    g.flash?.('#66faff',.2);g.note?.(79,.2,'triangle',.22);
    doRoll(vx>=0?1:-1);
    g.popup(480,136,'AFTERBURNER  +420','#89ffff');
    if(tunnels===1)g.medal(1)
   }else{
    combo=0;g.popup(480,136,'WIDE EXIT','#ffcb8f')
   }
   inside=null
  }
  const target=gates[gate];
  if(target&&z>=target.z){
   gate++;
   const d=hypot(target.x-x,target.y-y);
   if(target.fork&&aligned(target.fork)){
    inside=target.fork;
    combo++;hits++;streak=0;bonus+=100;g.fx('score');
    g.ring?.(480+x*3,300,'#5aefff',120);g.note?.(72,.12,'triangle',.18);
    g.burst(480,310,'#5aefff',12)
   }else if(d<=radius){
    const perf=d<radius*.42;
    streak=perf?streak+1:0;
    if(streak===2)g.medal(0);
    combo++;hits++;boost=1.65;boom=.44;boomCol=perf?'#fff49c':'#66faff';
    const pts=(perf?200:100)+25*Math.min(8,combo-1);
    bonus+=pts;g.fx('score');g.burst(480,295,'#59ffef',18);
    g.ring?.(480+x*3,295,boomCol,perf?195:150);
    if(perf){g.ring?.(480+x*3,295,'#ffffff',245);doRoll(vx>=0?1:-1)}
    g.note?.(72+Math.min(12,combo*2),.14,'triangle',.2);
    g.popup(480,140,(perf?'PERFECT':'TURBO')+' +'+pts,'#baffee')
   }else{combo=streak=0;g.popup(480,140,'MISSED','#ffd2a1')}
  }
  place=1;
  for(const a of racers){
   a.z+=dt*(99+(pro?8:0)-a.i*4.6+6*cos(t*.8+a.i*4));
   if(a.z>z)place++
  }
  if(z>=end){
   won=true;if(place===1&&tunnels>=3)g.medal(2);bonus+=(5-place)*400+Math.max(0,end/85-t)*45;
  }
  g.score(Math.floor(bonus+Math.min(z,end)*.25));
  if(won)g.over(place===1?'Canyon champion':('Finished '+['','1st','2nd','3rd','4th','5th'][place]),t.toFixed(2)+' s · '+hits+'/'+count+' rings · '+tunnels+' tunnels')
 }
 function jet(X,Y,s,roll,pitch,col,hot){
  at(X,Y,roll,()=>{
   c.scale(s,s);
   for(let m of [-1,1]){
    c.save();c.scale(m,1);
    P('#122444',4,-14,88,8,92,-3,93,15,31,13,40,22,5,18);
    P('#c6e6f5',6,-20,90,8,87,11,13,6);
    P(col,26,-13,91,7,91,12,62,6);
    P('#fff',16,-13,54,0,13,-5);
    P(col,8,6,27,-31,32,-32,26,9);
    P('#233352',10,9,26,-21,21,8,45,17,42,19,14,16);
    P('#eefcff',18,7,46,14,43,17,14,12);
    L('#fff',2,23,-17,29,-18);
    L('#e9ffff',2,90,7,92,-3);
    D(91,4,2,m===1?'#4dffed':'#ff454b');
    c.restore()
   }
   P(col,-17,8,-9,-21-pitch,0,-34-pitch,9,-21-pitch,17,8,12,17,-12,17);
   D(0,-15-pitch*.65,8,G(-26-pitch,0,'#fff','#43e7ff','#084478','#191e3e'),13);
   P('#fff',-3,-2,0,-10,3,-2,0,10);
   for(let m of [-9,9]){
    D(m,11,10,'#20233b',9,'#7c92aa',2);
    const f=(hot?68:23)*(1+.14*cos(t*77));
    P(G(12,12+f,hot?'#77ffff':'#ffa62b','#ffffff00'),m-8,11,m,12+f,m+8,11);
    D(m,12,7,hot?'#4effff':'#ff8127',7);D(m,13,4.5,'#fffadc',hot?11:6)
   }
  })
 }
 function cockpitHud(){
  const hudCol=burn?'#66faff':skim()?'#ffd166':'#52ffba';
  const hudDim=burn?'rgba(102,250,255,0.42)':skim()?'rgba(255,209,102,0.45)':'rgba(82,255,186,0.42)';
  c.save();
  // Central Ace Combat pitch ladder + bank indicator
  c.save();
  c.beginPath();c.rect(345,132,270,224);c.clip();
  c.translate(480,244);c.rotate(-vx*.011);
  const pitchOff=vy*2.2;
  c.strokeStyle=hudDim;c.lineWidth=1.5;
  for(let deg=-20;deg<=20;deg+=10){
   const ly=pitchOff-deg*3.4;
   if(deg===0){
    c.setLineDash([8,6]);L(hudCol,1.6,-98,ly,-28,ly);L(hudCol,1.6,28,ly,98,ly);c.setLineDash([])
   }else{
    const w=44,tick=deg>0?6:-6;
    if(deg<0)c.setLineDash([5,4]);
    L(hudDim,1.5,-w,ly+tick,-w,ly,-20,ly);
    L(hudDim,1.5,20,ly,w,ly,w,ly+tick);
    c.setLineDash([]);
    T((deg>0?'+':'')+deg,w+16,ly+1,10,hudDim)
   }
  }
  c.restore();
  // Fixed flight-path marker (-o-)
  c.save();c.globalAlpha=.72;
  D(480,244,6,null,6,hudCol,1.8);
  L(hudCol,1.8,464,244,474,244);L(hudCol,1.8,486,244,496,244);L(hudCol,1.8,480,238,480,230);
  c.restore();
  // Left Airspeed Tape (scrolling ticks)
  const kmh=sp*3.6;
  c.save();
  c.beginPath();c.rect(24,132,76,220);c.clip();
  R(24,132,72,220,'rgba(4,20,36,0.34)');
  L(hudDim,1.6,92,132,92,352);
  const baseSpd=Math.floor(kmh/20)*20;
  for(let v0=baseSpd-120;v0<=baseSpd+120;v0+=20){
   if(v0<0)continue;
   const ty=242-(v0-kmh)*1.35;
   const major=v0%40===0;
   L(hudDim,major?1.8:1.1,92,ty,92-(major?12:7),ty);
   if(major)T(String(v0),74,ty+1,11,hudDim,'right')
  }
  c.restore();
  rr(c,24,228,62,27,5,'rgba(4,22,40,0.86)',hudCol,1.6);
  P(hudCol,86,236,93,241.5,86,247);
  T(String(Math.round(kmh)),55,242,15,hudCol);
  T(burn?'MACH+':boost?'TURBO':'KT/H',55,123,11,hudCol);
  // Right Altitude Tape (scrolling ticks)
  c.save();
  c.beginPath();c.rect(860,132,76,220);c.clip();
  R(864,132,72,220,'rgba(4,20,36,0.34)');
  L(hudDim,1.6,868,132,868,352);
  const baseAlt=Math.floor(y/5)*5;
  for(let a0=baseAlt-25;a0<=baseAlt+25;a0+=5){
   if(a0<0||a0>40)continue;
   const ty=242-(a0-y)*6.2;
   const major=a0%10===0;
   L(hudDim,major?1.8:1.1,868,ty,868+(major?12:7),ty);
   if(major)T(a0+'m',886,ty+1,11,hudDim,'left')
  }
  c.restore();
  rr(c,874,228,62,27,5,'rgba(4,22,40,0.86)',hudCol,1.6);
  P(hudCol,874,236,867,241.5,874,247);
  T(Math.round(y)+'m',905,242,15,hudCol);
  T(skim()?'SKIM!':'ALT',905,123,11,hudCol);
  c.restore()
 }
 function draw(){
  const path=q=>64*sin(q/206)+24*sin(q/105),slope=(path(z+5)-path(z-5))*.1;
  const H=240+(16-y)*3+vy*.63,C=480+x*3,cam=y+3.5;
  const project=(q,a,b)=>{
   let d=q-z,k=440/Math.max(.5,d+25);
   return [C+(a-x+path(q)-path(z)-d*slope)*k,H+(cam-b)*k,k]
  };
  const [px,py]=project(z,x,y);
  c.save();c.translate(480,270);c.rotate(-vx*.0022);c.translate(-480,-270);
  R(-80,-80,1120,700,G(-50,H+26,pro?'#39218e':'#1674cc',pro?'#db509e':'#76deff','#ffe2a3'));
  const sun=687-slope*210;
  D(sun,H-98,55,'#fff9bc',55,'#ffdd9135',32);
  for(let i=0;i<25;i++){
   let a=((i*349+2000-t*9)%1290)-175-slope*170,b=H-50-(i*97)%253;
   P('#fff6eb73',a-65,b+4,a+8,b-6,a+44,b-5,a+108,b+4)
  }
  for(let i=-8;i<10;i++){
   let a=i*92-slope*160,b=H-33-35*cos(i*37);
   P('#ae7287',a-90,H+49,a,b+20,a+10,b,a+60,b,a+110,H+55)
  }
  R(-80,H,1120,450,'#70b5bc');
  // Canyon horizon heat-haze glow
  R(-80,H-28,1120,66,G(H-28,H+38,'#ffbd7a00',pro?'#ff86a444':'#ffd28c42','#ffbd7a00'));
  function ring(o){
   const [a,b,k]=project(o.z,o.x,o.y),r=k*radius;
   const lined=hypot(o.x-x,o.y-y)<=radius,near=o===gates[gate];
   let col=lined?'#51ffbd':'#ffbe36';
   if(o.z<z)c.globalAlpha=clamp(1+(o.z-z)/14,0,1);
   D(a,b,r,null,r,'#262e46',k*1.32+2);
   D(a,b,r,null,r,col,k*1.14+1);
   D(a,b,r-k*.45,null,r-k*.45,'#fffadf',k*.21+1);
   for(let n=0;n<8;n++){
    let h=n*pi/4;
    c.beginPath();c.arc(a,b,r,h,h+.14);c.strokeStyle='#fff';c.lineWidth=k*1.27+1;c.stroke()
   }
   if(near&&!inside){
    const [u,v]=project(o.z,x,y);
    if(!lined)L('#fff9',2,u,v,a,b);
    if(o.fork){
     const [f,h]=project(o.z,o.fork.x,o.fork.y);
     L('#78fdffcc',2,u,v,f,h)
    }
    D(u,v,8,'#19304ca8',8,'#fff',2);D(u,v,2.6,'white');
    if(o.z-z>38){
     rr(c,a-34,b-r-34,68,25,7,'#112441de');T(Math.ceil(o.z-z)+' m',a,b-r-21,16,col)
    }
   }
   c.globalAlpha=1
  }
  // Recessed light strips and chamfered arch pylons recede with
  // the terrain mesh. Clip the rails to the same depth bands as the shore.
  function tunnel(o,q,prev){
   const f=o.fork,e=f.exit;
   if(prev<f.z-7||q>=e.z||e.z<z-7)return;
   const center=d=>f.x+(e.x-f.x)*(d-f.z)/86;
   const active=o===gates[gate]||f===inside;
   const point=(d,side,h)=>project(d,center(d)+side*width,h).slice(0,2);
   const arch=a=>{
    if(a.z<=q||a.z>prev||a.z<z-7)return;
    const [u,v,k]=project(a.z,a.x,7),w=width*k,h=7*k;
    const lit=active&&aligned(a),col=lit?'#72ff99':'#43eeff';
    const line=[u-w,v+h,u-w,v-h*.6,u-w*.67,v-h,u+w*.67,v-h,u+w,v-h*.6,u+w,v+h];
    c.save();c.lineJoin='round';
    L('#10284b',k*2.3+2,...line);
    L(col,k*1.4+1,...line);
    L('#f2ffff',k*.34,...line);
    for(let m of [-1,1]){
     for(let i=0;i<3;i++){
      let y0=v+h*(.32*i-.13);
      L('#143560',k*.56,u+m*w-k*.68,y0,u+m*w+k*.68,y0)
     }
     D(u+w*.67*m,v-h,k*.88,'#fff')
    }
    if(active&&a===f&&a.z-z>38){
     const tx=u+(o.x>f.x?-1:1)*(w+46),ty=v;
     const tag=e.x>f.x?'LOW  ››':'‹‹  LOW';
     rr(c,tx-39,ty-13,78,26,6,'#04244bfa');
     T(tag,tx,ty,17,col)
    }
    c.restore()
   };
   arch(e);
   let lo=Math.max(q,f.z,z-5),hi=Math.min(prev,e.z);
   if(lo<hi){
    const k=440/(lo-z+25);
    for(const m of [-1,1]){
     P('#1d8cff55',...point(hi,m,0),...point(hi,m,1.8),...point(lo,m,1.8),...point(lo,m,0));
     L('#78ffff',k*.45+1,...point(hi,m,1.8),...point(lo,m,1.8));
     L('#175799',k*.38+1,...point(hi,m,11.2),...point(lo,m,11.2));
     if(hi-lo>10)L('#57f6ffad',k*.22,...point(hi,m,1.8),...point(hi,m,11.2))
    }
    if(hi-lo>10){
     const mid=(hi+lo)/2;
     L('#c4ffff',k*.66,...point(mid-3,-.48,.25),...point(mid+3,0,.25),...point(mid-3,.48,.25))
    }
   }
   arch(f)
  }
  let far=Math.floor((z+625)/20),prev=far*20;
  const hash=i=>.5+.5*sin(261.71*i+sin(49.71*i)*9);
  function wall(i,m){
   const q=i*20,j=i+40*m,r=hash(j),h=35+21*hash(Math.floor(j/3))+10*r;
   return [project(q,m*(39+r*5),0),project(q,m*(44+r*7),h*.34),project(q,m*(47+r*6),h*.38),project(q,m*(49+r*7),h),project(q,m*(72+r*7),h+2)]
  }
  let edges=[wall(far,-1),wall(far,1)];
  for(let i=far-1;i*20>z-45;i--){
   let q=i*20;
   function band(a,b,e,f,color){P(color,a[0],a[1],b[0],b[1],e[0],e[1],f[0],f[1])}
   const strip=(l,r,col)=>band(project(prev,l,0),project(prev,r,0),project(q,r,0),project(q,l,0),col);
   strip(-65,65,i%2?'#ec9860':'#ffb273');
   strip(-26,26,'#fff2bd');strip(-25,25,i%2?'#16a7bc':'#16a1b8');
   for(let j=0;j<5;j++){
    let l=hash(i*7+j)*44-22;
    band(project(q+9+j,l,0),project(q+9+j,l+3,0),project(q+8+j,l+2,0),project(q+8+j,l-.5,0),'#a1faff88')
   }
   for(let e=0;e<2;e++){
    const m=e*2-1,A=edges[e],B=wall(i,m);
    let f=hash(i+e*12);
    band(A[0],A[1],B[1],B[0],e?'#95475b':'#b15149');
    band(A[1],A[2],B[2],B[1],'#ffc275');
    band(A[2],A[3],B[3],B[2],e?(f>.44?'#ba5252':'#923e54'):(f>.44?'#ed764c':'#db5840'));
    band(A[3],A[4],B[4],B[3],'#ffb059');
    P('#532d563e',...A[3].slice(0,2),...B[2].slice(0,2),...B[3].slice(0,2));
    edges[e]=B;
    if(i%3===0){
     let [a,b,k]=project(q,32*m,0);
     L('#432846',k*1.6,a,b,a,b-k*13);
     L('#fff3ab',k,a,b-k*6,a,b-k*13);D(a,b-k*13,k,'#ff5522')
    }
   }
   if(q-z>170)R(-80,-80,1120,700,'#ffc49005');
   for(let o of gates)if(o.fork)tunnel(o,q,prev);
   for(let o of gates)if(o.z<=prev&&o.z>q&&o.z>z-14)ring(o);
   if(end<=prev&&end>q){
    let [a,b,k]=project(end,0,38);
    for(let j=-10;j<10;j++)for(let l=0;l<2;l++)R(a+4*k*j,b+4*k*l,k*4+1,k*4+1,(j+l)%2?'#172440':'#fff');
    T('FINISH',a,b-3*k,5*k)
   }
   for(let a of racers)if(a.z<=prev&&a.z>q&&a.z>z-4){
    let X=21*sin(a.z/160+a.i*1.7),Y=15+9*cos(a.z/90+a.i);
    const [u,v,k]=project(a.z,X,Y);
    if(k>1.2)for(let m of [-1,1]){
     const [tailX,tailY]=project(a.z-14,21*sin((a.z-14)/160+a.i*1.7)+m*2,15+9*cos((a.z-14)/90+a.i));
     L(a.col+'88',k*.28,u+m*k*2,v,tailX,tailY)
    }
    jet(u,v,k*.044,.4*cos(a.z/160+a.i*1.7),0,a.col,false);
    if(k>2){rr(c,u-22,v-k*2-25,44,19,5,'#101b34c9');T(a.name,u,v-k*2-15,13)}
   }
   prev=q
  }
  // Shimmering desert canyon heat-haze atmosphere bands
  c.save();
  for(let i=0;i<6;i++){
   const hy=H+4+i*14+sin(t*4.5+i*1.9)*3,hx=((i*213+t*36)%1120)-140;
   c.globalAlpha=.10-.012*i;
   D(hx,hy,165+i*24,pro?'#ff9ec2':'#ffcf85',6+i*1.2)
  }
  c.restore();
  if(skim()){
   D(px,py+y*17,71,'#12294955',9);
   for(let m of [-1,1])P('#ffffffaa',px+m*25,py+60,px+m*168,650,px+m*90,650)
  }
  if(inside){
   const [a,b]=project(inside.exit.z,x,y);
   const [u,v]=project(inside.exit.z,inside.exit.x,7);
   L('#fff9',2,a,b,u,v);
   D(a,b,9,'#112d4a99',9,'#fff',2);D(a,b,3,'white')
  }
  if(burn)for(let m of [-1,1]){
   const a=vx*.015,u=px+m*90*cos(a),v=py+m*90*sin(a)+6;
   P(G(v,572,'#e2ffff','#00eaff88','#00ceff00'),u-3,v,u+3,v,u+m*175,572,u+m*123,572)
  }
  if(boost||burn)for(let i=0;i<(burn?56:29);i++){
   let a=i*2.42,d=200+((t*730+hash(i)*460)%460);
   L('#ffffff70',1.7,px+d*cos(a),py+d*sin(a),px+1.28*d*cos(a),py+1.28*d*sin(a))
  }
  // Barrel-roll sparkle trail
  for(const s of sparkles){
   const a=clamp(s.life/s.max,0,1);
   c.save();c.globalAlpha=a;
   D(s.x,s.y,s.r,s.col);
   L('#ffffff',1.3,s.x-s.r*1.6,s.y,s.x+s.r*1.6,s.y);
   L('#ffffff',1.3,s.x,s.y-s.r*1.6,s.x,s.y+s.r*1.6);
   c.restore()
  }
  // Sonic-boom Mach condensation vapor cone around jet on ring boost
  if(boom>0){
   const bk=1-boom/.56,ba=clamp(boom/.44,0,1);
   at(px,py,vx*.015,()=>{
    c.save();c.globalAlpha=ba*.72;
    D(0,4,52+bk*95,'rgba(225,252,255,0.22)',26+bk*48,boomCol,3.5*ba+1);
    D(0,8,34+bk*66,null,16+bk*34,'#ffffff',2*ba);
    P('rgba(235,254,255,'+(ba*.28)+')',0,-28,-88-bk*45,26,88+bk*45,26);
    c.restore()
   })
  }
  const jetRoll=vx*.015+(rollT>0?rollDir*(1-rollT/.48)*tau:0);
  jet(px,py+1.5*sin(t*13),1,jetRoll,vy*.44,burn?'#22caff':'#ff4028',boost>0||burn>0);
  c.restore();
  cockpitHud();
  if(bump)R(0,0,960,540,'rgba(255,70,42,'+bump*.24+')');
  rr(c,18,15,144,52,13,'#081633db');T(place+' / 5',64,42,25,'#ffdf68');T('POS',132,42,16);
  rr(c,181,15,598,52,13,'#081633db');T('RINGS  '+hits+' / '+count,266,42,18,'#6bffce');
  rr(c,353,37,311,10,4,'#ffffff44');R(353,37,311*z/end,10,'#fff');
  for(let a of racers)D(353+311*Math.min(1,a.z/end),42,5,a.col);
  D(353+311*z/end,42,7,'white');T(Math.round(100*z/end)+'%',723,42,18);
  rr(c,798,15,144,52,13,'#081633db');T(t.toFixed(2)+' s',870,42,21);
  rr(c,18,471,205,52,13,'#081633db');T(Math.round(sp*3.6),68,497,29);T('KM/H',134,498,15);
  for(let i=0;i<4;i++)P(sp>65+i*14?'#60ffe1':'#445174',161+i*12,508,168+i*12,486,176+i*12,486,169+i*12,508);
  rr(c,775,471,167,52,13,'#081633db');T((skim()?'SKIM  ':'ALT  ')+Math.round(y)+' m',858,497,21,skim()?'#7afaff':'#fff');
  const split=gates[gate]?.fork;
  if(inside||split||burn){
   let msg,color='#73f7ff';
   if(inside){
    const exit=inside.exit;
    msg=(aligned(exit)?'HOLD LINE':y>14?'DIVE':x<exit.x?'BANK RIGHT  ››':'‹‹  BANK LEFT')+'   ·   '+Math.ceil(exit.z-z)+' m';
   }else if(split){
    msg='LOW ARCH  ·  THEN BANK '+(split.exit.x>split.x?'RIGHT':'LEFT')
   }else msg='AFTERBURNER    ×'+tunnels;
   rr(c,287,471,386,52,12,'#04172cf2');
   T(msg,480,494,21,color);
   if(burn||boost)R(303,512,354*(burn?burn/1.9:boost/1.65),4,color)
  }else if(boost||t<2.25){
   rr(c,325,475,310,43,12,'#081633db');T(boost?'TURBO   ×'+combo:'Aim sight through rings • Space roll',480,495,18,boost?'#60ffe1':'#fff');
   if(boost)R(336,512,288*boost/1.65,3,'#60ffe1')
  }
 }
 return {update,draw,key,pointer,cancel(){drag=null}}
}

// === playbrawl ===
function playbrawl(g){
 const {c,R,D,L,P,G,T,at,pi,tau}=spTools(g),duo=g.mode===2,elite=g.mode===1,
 ink='#12132f',gold='#ffdc57',white='#fff',blue='#4eebff',
 arenas=[
 ['Sunport','#503690','#fa7295','#ffd284',160,[250,245,164],[546,245,164]],
 ['Moonrail','#101148','#636bdb','#37dcca',190,[365,238,230]],
 ['Ion Core','#351042','#ca386a','#ff9840',205,[131,262,154],[414,202,132],[675,262,154]]],
 pads=new Map(),buttons=[],keys=[['KeyA','KeyD','KeyW','KeyS','KeyF'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']];
 let round=0,index,stage,platforms,t=0,score=0,team,freeze=0,impactT=0,flash,between=0,banner=0,ended=false;
 const waves=[],koBeams=[],mint='#75ffbd';
 const city=Array.from({length:44},(_,i)=>[i%22*48-30,rand(160,370)+(i<22?0:70),rand(38,90)]);
 function dmgColor(pct){
  const stops=[[0,255,255,255],[50,255,220,76],[100,255,118,36],[160,188,16,46]];
  const p=clamp(pct,0,160);
  for(let i=0;i<stops.length-1;i++){
   const [p0,r0,g0,b0]=stops[i],[p1,r1,g1,b1]=stops[i+1];
   if(p<=p1){
    const k=(p-p0)/(p1-p0);
    return 'rgb('+Math.round(r0+(r1-r0)*k)+','+Math.round(g0+(g1-g0)*k)+','+Math.round(b0+(b1-b0)*k)+')'
   }
  }
  return 'rgb(188,16,46)'
 }
 function spawn(i,lives){
  return {i,lives,x:i?636:324,y:362,v:0,w:0,face:i?-1:1,on:0,air:1,grace:.08,damage:0,dmgShake:0,dmgPop:0,stun:0,safe:0,cd:0,charge:-1,punch:0,jump:0,drop:0,tap:0,think:.5,dir:0,target:0,combo:0,chain:0,
   guard:0,rearm:0,boost:0,counter:false,launched:0,dive:0,
   color:i?['#ff7887','#ffad46','#d499ff'][duo?0:round]:blue,name:i?(duo?'P2':['VIX','RUSH','ONYX'][round]):(duo?'P1':'BOLT')}
 }
 function start(){
  waves.length=0;koBeams.length=0;impactT=0;index=duo?Math.floor(rand(0,3)):round;stage=arenas[index];
  platforms=[[stage[4],362,960-stage[4]*2],...stage.slice(5).map(a=>a.slice())];
  team=[spawn(0,duo?3:2),spawn(1,duo?3:2)];banner=1.35;
 }
 start();
 for(let i=0;i<=(duo?1:0);i++)for(let j=0;j<5;j++){
  const x=duo?10+480*i+j*93:[20,129,238,676,785][j];
  buttons.push({i,j,x,width:duo?86:j===4?155:100})
 }
 const held=(i,j)=>g.down(keys[i][j])||(!duo&&i===0&&g.down(keys[1][j]))||(!i&&j===4&&g.down('Space'))||[...pads.values()].some(b=>b.i===i&&b.j===j);
 function press(i,j){
  let a=team[i];if(j===2)a.jump=.14;if(j===3)a.drop=.16;if(j===4)a.tap=.13;
 }
 function key(k){
  if(k==='Space')press(0,4);
  keys.forEach((row,i)=>{let j=row.indexOf(k);if(j>=0)press(duo?i:0,j)})
 }
 function touch(type,x,y,id){
  if(type==='up'||type==='cancel'){pads.delete(id);return}
  let old=pads.get(id);
  if(type==='move'&&(!old||old.j>1))return;
  let b=buttons.find(b=>x>=b.x-4&&x<=b.x+b.width+5&&y>418);
  if(b&&b!==old&&(!old||b.j<2&&b.i===old.i)){pads.set(id,b);press(b.i,b.j)}
 }
 function cancel(){pads.clear();for(let a of team){a.tap=a.jump=a.drop=0;a.charge=-1}}
 function cpu(a,b,dt){
  let dx=b.x-a.x,d=Math.abs(dx),dir=Math.sign(dx),dy=a.y-b.y,level=round+(elite?2:0),edge=stage[4];
  if(a.x<edge+15||a.x>945-edge||a.y>363){
   a.dir=Math.sign(480-a.x);
   if(a.w>50&&a.y>325&&a.on<0&&a.air)a.jump=.12;
  }else if((a.think-=dt)<=0){
   a.think=rand(.105,.21)-level*.014;
   a.dir=d>57?dir:0;
   if(d<115&&dy<-68&&a.on>0)a.drop=.13;
   if(dy>66&&a.w>=0&&d<210||d<133&&b.charge>.19&&gameRoll()<.14*level)a.jump=.12;
   if(a.on<0&&dy<-84&&d<113&&a.x>edge+42&&a.x<918-edge&&gameRoll()<.25+.12*level){
    a.drop=.14;a.jump=0
   }
   if(!a.on&&!a.rearm&&d<119&&Math.abs(dy)<62&&b.charge>.23&&gameRoll()<.10+.08*level){
    a.drop=.14;a.jump=0
   }
   if(d<94&&Math.abs(dy)<65&&a.cd<=0&&a.charge<0&&b.safe<.12){
    a.tap=.12;a.target=gameRoll()<.3+Math.min(.4,b.damage/180)?rand(.29,.54):.015;
   }
   if(a.cd>.15&&d<90&&gameRoll()<level*.14)a.dir=-dir;
  }
 }
 function move(a,b,dt){
  const ai=a.i&&!duo;
  for(let k of ['cd','safe','stun','jump','drop','tap','chain','grace','guard','boost','rearm','launched','dmgShake','dmgPop'])a[k]=Math.max(0,a[k]-dt*(k==='dmgPop'?4.5:1));
  if(a.stun<=0){
   if(ai)cpu(a,b,dt);
   let d=ai?a.dir:Number(held(a.i,1))-Number(held(a.i,0));
   if(a.cd<.16&&Math.abs(a.x-b.x)>4)a.face=Math.sign(b.x-a.x);
   if(a.drop&&!a.cd&&!a.jump&&a.on<=0){
    if(a.on<0){
     a.dive=.001;a.w=0;a.v*=.44;a.cd=.4;
    }else if(!a.rearm){
     a.guard=.26;a.cd=.43;a.rearm=1.25;a.v=0;g.fx('jump')
    }
    if(a.dive||a.guard){a.tap=a.drop=a.safe=a.boost=0;a.charge=-1}
   }
   if(a.drop&&a.on>0){a.y+=5;a.on=-1;a.drop=a.grace=0;a.w=230}
   if(!a.guard&&!a.dive&&a.jump&&(a.on>=0||a.grace||a.air)){
    let recovery=a.on<0&&!a.grace;
    if(recovery)a.air=0;
    a.on=-1;a.w=recovery?-665:-683;a.grace=a.jump=0;
    g.fx('jump');g.burst(a.x,a.y,a.color,recovery?14:6)
   }
   if(a.dive){
    a.cd=.31;a.dive+=dt;a.w=a.dive<.085?-56:955;
   }
   if(ai&&a.boost&&a.boost<.53&&Math.abs(b.x-a.x)<106)a.tap=.12;
   if(a.tap&&a.cd<=0&&a.charge<0){a.charge=0;a.tap=0;a.safe=0}
   if(a.charge>=0){
    a.charge=Math.min(.53,a.charge+dt);
    if(a.boost||(ai?a.charge>=a.target:!held(a.i,4))){
     a.counter=!!a.boost;
     if(a.counter){a.charge=.53;a.boost=0}
     a.punch=clamp((a.charge-.095)/.39,0,1);a.charge=-1;
     a.cd=.285+.20*a.punch;a.swing=.155;a.hit=false;a.v=a.face*(210+220*a.punch);
    }
   }
   const speed=(ai?(213+round*28+(elite?46:0)):312)*(a.guard?0:a.dive?.54:a.charge>=0?.62:1);
   if(!(a.swing>.085))a.v+=clamp(d*speed-a.v,-dt*(a.on>=0?3600:2090),dt*(a.on>=0?3600:2090))
  }else a.v*=1-.44*dt;
  a.x+=a.v*dt;
  const prev=a.y;a.y+=(a.w+=1550*dt)*dt;a.on=-1;
  platforms.forEach(([x,y,w],i)=>{
   if(prev<=y&&a.y>=y&&a.x>x-10&&a.x<x+w+10){
    if(a.w>360)g.burst(a.x,y,'#fff7d8',5);
    if(a.dive){
     a.dive=0;a.cd=.29;a.v=0;
     waves.push({x:a.x,y,left:x-14,right:x+w+14,owner:a,r:0,hit:false});
     g.burst(a.x,y,gold,18);g.ring?.(a.x,y,gold,84);g.shake(4);g.fx('boom')
    }
    a.launched=0;a.y=y;a.w=0;a.on=i;a.air=1;a.grace=.082;
   }
  })
 }
 // A slam travels along its landing platform. Jump to evade it even at close range.
 function ripple(dt){
  for(let i=waves.length-1;i>=0;i--){
   let q=waves[i],a=q.owner,b=team[1-a.i],dx=b.x-q.x,dist=Math.abs(dx);
   q.r+=dt*800;
   if(!q.hit&&!b.safe&&b.x>=q.left&&b.x<=q.right&&Math.abs(b.y-q.y)<42&&
      dist<q.r+24&&dist>q.r-42&&q.r<=154){
    q.hit=true;
    const dir=Math.sign(dx)||a.face;
    b.damage+=19;b.dmgShake=.36;b.dmgPop=1;
    b.v=dir*(142+b.damage*2.2);b.w=-515-Math.min(176,b.damage*1.7);
    b.on=-1;b.stun=.34;b.cd=.22;
    b.guard=b.boost=b.dive=b.grace=b.swing=b.tap=b.launched=0;b.charge=-1;
    a.chain=.99;a.combo=1;
    impactT=.07;flash=[b.x,b.y-12];
    g.hitstop?.(.055);g.ring?.(b.x,b.y-12,gold,86);g.fx('hit');g.burst(...flash,a.color,18);
    g.popup(b.x,b.y-99,'LIFT OFF',gold);
    if(!a.i||duo)g.score(score+=190);
    if(!a.i&&!duo)g.medal(0)
   }
   if(q.r>192)waves.splice(i,1)
  }
 }
 function strike(a,b){
  if(!a.swing||a.hit||b.safe>0)return;
  const dx=(b.x-a.x)*a.face,p=a.punch;
  if(dx<-24||dx>89+p*25||Math.abs(a.y-b.y)>61+14*p)return;
  if(b.guard){
   a.hit=true;a.swing=a.chain=a.tap=a.boost=a.launched=0;a.v=0;a.stun=.51;a.cd=.55;
   b.guard=b.cd=0;b.boost=.75;b.face=-a.face;
   impactT=.09;flash=[(a.x+b.x)/2,b.y-35];
   g.hitstop?.(.075);g.flash?.(mint,.22);g.ring?.(...flash,mint,110);g.note?.(81,.12,'triangle',.22);
   g.burst(...flash,mint,25);g.shake(4);g.fx('score');g.popup(b.x,b.y-124,'PARRY!',mint);
   if(!b.i&&!duo)g.medal(1);
   return
  }
  a.hit=true;b.damage+=Math.round(12+21*p);b.dmgShake=.34+p*.14;b.dmgPop=1;
  b.dive=b.boost=0;b.launched=a.counter?1.65:0;
  a.combo=a.chain?1+a.combo:1;a.chain=1.05;
  const force=252+250*p+b.damage*5+(a.counter?125:0);
  b.stun=.106+force*.00032;b.v=force*a.face;b.w=-175-force*.39;
  b.on=-1;b.grace=b.swing=b.tap=0;b.charge=-1;b.cd=.12;
  impactT=.07+.04*p;flash=[b.x,b.y-33];
  g.hitstop?.(.055+.025*p);
  if(p>.45||a.counter){g.ring?.(...flash,a.counter?mint:gold,95+45*p);g.flash?.(a.counter?mint:gold,.16)}
  g.fx(p>.45?'boom':'hit');g.shake(3+6*p);
  g.burst(...flash,p>.5?gold:a.color,18+16*p);
  if(a.counter)g.popup(b.x,b.y-105,'REVERSAL!',mint);
  else if(p>.81||a.combo>1)g.popup(b.x,b.y-90,a.combo>1?a.combo+' HIT':'ROCKET!',gold);
  if(!a.i||duo)g.score(score+=Math.round((12+21*p)*10*a.combo))
 }
 function update(dt){
  if(ended)return;
  for(let i=koBeams.length-1;i>=0;i--)if((koBeams[i].t+=dt)>=koBeams[i].dur)koBeams.splice(i,1);
  impactT=Math.max(0,impactT-dt);
  if(freeze>0){freeze-=dt;return}
  t+=dt;banner-=dt;
  if(between>0){if((between-=dt)<=0){round++;start()}return}
  if(index===1){
   let offset=365+150*Math.sin(t*1.32);
   for(let a of team)if(a.on===1)a.x+=offset-platforms[1][0];
   platforms[1][0]=offset
  }
  team.forEach((a,i)=>{
   if(a.swing>0)a.swing=Math.max(0,a.swing-dt);
   move(a,team[1-i],dt)
  });
  let [a,b]=team;
  if(Math.abs(a.x-b.x)<46&&Math.abs(a.y-b.y)<46&&!a.stun&&!b.stun){
   let d=(46-Math.abs(a.x-b.x))*(a.x>b.x?1:-1)/2;a.x+=d;b.x-=d
  }
  ripple(dt);
  if((t*120|0)%2){strike(a,b);strike(b,a)}else{strike(b,a);strike(a,b)}
  for(let f of team){
   if(f.x>=-35&&f.x<=995&&f.y<500)continue;
   let rival=team[1-f.i],x=clamp(f.x,14,946),y=clamp(f.y-25,68,468);
   const beamAng=Math.atan2(250-y,480-x);
   koBeams.push({x,y,ang:beamAng,col:f.color,t:0,dur:.76});
   g.hitstop?.(.065);g.flash?.('#fff4c4',.38);
   g.ring?.(x,y,f.color,215);g.ring?.(x,y,gold,135);
   g.note?.(46,.28,'sawtooth',.22);g.note?.(64,.2,'triangle',.16);
   g.burst(x,y,f.color,48);g.shake(10);g.fx('boom');g.popup(clamp(x,90,870),clamp(y,95,410),'RING OUT!',gold);
   if(f.i&&!duo&&f.launched)g.medal(2);
   if(f.i||duo)g.score(score+=750);
   if(--f.lives===0){
    if(!duo&&f.i)g.score(score+=rival.lives*500);
    if(duo||!f.i||round===2){
     ended=true;g.over(duo?rival.name+' wins!':f.i?'Rooftop champion!':'Knocked out',duo?rival.lives+' lives left':f.i?'All three rivals defeated':'Duel '+(round+1)+' of 3 · '+rival.name+' wins')
    }else between=1.4;
   }else{
    let n=team[f.i]=spawn(f.i,f.lives);n.x=480;n.y=105;n.safe=1.35;n.on=-1;n.grace=0
   }
   break
  }
 }
 function scene(){
  let [,top,mid,bottom]=stage;
  R(-12,-12,984,570,G(0,352,top,mid,bottom));
  for(let i=0;i<52;i++)D((i*153.7+t*4)%970,12+i*123%230,1+i%2,'#ffffff80');
  D(648,158,97,'#ffffff15');D(648,158,81,'#ffffff25');D(648,158,69,G(92,227,'#fffffa',bottom));
  at(648,158,-.21,()=>D(0,0,124,null,23,'#ffffff67',4));
  for(let i=0;i<20;i++)R(((i*317+t*8)%1170)-180,135+i*71%177,90+i*27%104,2+i%4,'#ffffff38');
  city.forEach(([x,y,w],i)=>{
   const col=i<22?top+'66':ink+'eb';
   R(x,y,w,410,col);R(x+10,y-16,w*.45,16,col);
   L(col,3,x+15,y,x+15,y-47);D(x+15,y-47,2,gold);
   for(let j=0;j<8;j++)R(x+6,y+10+j*16,(j*i*23%(w-25))+12,4,j%3?'#ffffff26':'#ffce8d89')
  });
  R(0,315,960,230,G(315,500,'#110b3000',ink));
  for(let [x,y,w] of platforms){
   let h=y===362?39:21;
   for(let s of [x+25,x+w-25]){
    P(ink,s-16,y+h-2,s+16,y+h-2,s+9,y+h+11,s-9,y+h+11);
    P(blue,s-8,y+h+9,s+8,y+h+9,s,y+h+29+6*Math.sin(t*32+s));
    D(s,y+h+11,7,white,3)
   }
   rr(c,x,y,w,h,7,G(y,y+h,'#c7c7ef','#54497d',ink),ink,3);
   rr(c,x-2,y-3,w+4,7,3,'#fff7ce');
   for(let j=x+8;j<x+w-19;j+=22)P(gold,j,y+7,j+12,y+7,j+5,y+15,j-5,y+15);
   if(h>30)rr(c,x+44,y+23,w-88,5,3,blue);
  }
 }
 function bot(a){
  let {x,y,color,charge,face}=a,lean=a.stun?-.45:a.swing?.25:charge>0?-.2:a.v*.00035*face;
  let punch=a.swing?Math.sin(a.swing/.155*pi):0,run=a.on<0?6:Math.sin(t*24)*Math.min(8,Math.abs(a.v)*.025);
  if(a.dive){
   lean=0;run=0;
   for(let j=-2;j<3;j++){
    const u=x+j*14;
    P(j%2?color:gold,u-9,y-23,u,y-125-32*Math.cos(t*34+j),u+9,y-23)
   }
   D(x,y-6,42,gold,10);D(x,y-8,35,white,6);
   const floor=platforms.filter(([u,v,w])=>x>u-10&&x<u+w+10&&v>=y).sort((a,b)=>a[1]-b[1])[0];
   if(floor)D(x,floor[1],42,null,8,gold,3)
  }
  if(a.guard||a.boost||a.counter&&a.swing){
   const r=49+Math.sin(t*45)*2;
   D(x,y-36,r,'#75ffbd32',r,mint,3);
   at(x,y-36,t*5,()=>{
    for(let i=0;i<6;i++){
     c.rotate(pi/3);
     L(a.guard?white:mint,5,44,-19,53,0,44,19)
    }
   })
  }
  if(a.guard)lean=-.19;
  if(a.stun)for(let j=1;j<6;j++)D(x-a.v*.018*j,y-30-a.w*.018*j,21-3*j,color+'66');
  if(a.safe>0)D(x,y-32,48,'#ffffff22',48,white,2);
  at(x,y,lean*face,()=>{
   c.scale(face,1);
   for(let i of [-1,1]){
    let u=i*(12+run*.7),v=Math.min(0,i*run);
    L(ink,11,6*i,-22,u,v-6);rr(c,u-9,v-11,23,11,5,color,ink,3)
   }
   c.translate(0,Math.sin(6*t)*1.4);
   P(gold,-6,-33,-44,-41+run,-33,-32,-48,-25+run,-7,-24);
   rr(c,-17,-39,34,27,10,ink);
   D(0,-24,8,color);D(0,-24,4,white);
   for(let s of [-1,1]){
    let h=a.i?(round===1?29:12):18;
    P(ink,19*s,-48,32*s,-66-h,3*s,-59);
    P(color,19*s,-56,27*s,-63-h,10*s,-60)
   }
   rr(c,-26,-65,52,36,13,G(-65,-29,white,color,color),ink,3);
   rr(c,-15,-57,41,21,9,ink);
   for(let u of [-3,15])L(a.stun?gold:color,5,u-4,-49,u+3,-45);
   for(let i of [-1,1]){
    let u=i<0?-23:27+punch*(38+a.punch*17)-30*charge*(charge>0),v=i<0?-21:-29-7*punch;
    if(i>0&&charge>0){
     D(u,v,19+charge*15,'#ffde5840',19+charge*15,charge>.47?gold:white,2);
    }
    if(i>0&&punch)P(gold,u,-52,u,-16,u-44,-25,u-26,-34,u-45,-46);
    L(ink,12,9*i,-25,u,v);rr(c,u-13,v-14,28,28,10,G(v-14,v+14,white,charge>.46?gold:color,color),ink,3);
    L(ink,2,u+5,v-8,u+5,v+7)
   }
  });
  const yy=clamp(y-94,83,413),xx=clamp(x,30,930);
  rr(c,xx-26,yy-11,52,21,6,ink);T(a.name,xx,yy,14,color);
  if(a.boost){rr(c,xx-36,yy-11,72,21,6,mint);T('PUNCH!',xx,yy,15,ink)}
  if(a.air&&a.on<0)D(xx,yy+15,3,white)
 }
 function draw(){
  scene();
  for(const q of waves){
   const {x,y,r,owner:a}=q;
   c.save();c.beginPath();c.rect(q.left,y-65,q.right-q.left,82);c.clip();
   c.globalAlpha=clamp((192-r)/49,0,1);
   D(x,y,r+2,a.color+'45',12,white,3);
   for(const side of [-1,1]){
    at(x+side*r,y,0,()=>{
     c.scale(side,1);
     P(a.color,-72,1,-37,-15,-51,-24,-14,-15,-24,-54,13,-2);
     P(white,-52,0,-13,-10,-17,-33,6,0)
    })
   }
   c.restore()
  }
  for(let a of team)bot(a);
  // Dramatic Smash Bros diagonal blast-zone KO star-explosion beams
  for(const kb of koBeams){
   const p=kb.t/kb.dur,fade=clamp(1-p*p,0,1),beamLen=740*Math.min(1,p*4.5),spread=(1-p*.45)*108;
   at(kb.x,kb.y,kb.ang,()=>{
    c.save();c.globalAlpha=fade;
    P(kb.col+'66',0,-spread*.32,beamLen,-spread,beamLen,spread,0,spread*.32);
    P(gold+'aa',0,-spread*.18,beamLen*.92,-spread*.56,beamLen*.92,spread*.56,0,spread*.18);
    P('#ffffff',0,-spread*.09,beamLen*.82,-spread*.24,beamLen*.82,spread*.24,0,spread*.09);
    // Spinning blast-zone KO starburst
    c.save();c.rotate(p*3.2);
    for(let i=0;i<12;i++){
     c.rotate(tau/12);
     const ray=(i%2?115:68)*(0.6+p*.75);
     P(i%2?white:gold,-10,0,0,ray,10,0)
    }
    D(0,0,34*(1-p*.4),white);
    c.restore();
    // Scattering diagonal star sparks
    for(let i=0;i<8;i++){
     const d0=(0.14+p*.85)*(160+i*58),off=Math.sin(i*3.7)*spread*.68;
     const sr=Math.max(1.5,(1-p)*8);
     D(d0,off,sr,i%2?white:gold)
    }
    c.restore()
   })
  }
  if(impactT>0&&flash)at(...flash,t,()=>{for(let i=0;i<10;i++){c.rotate(tau/10);P(i%2?white:gold,-11,0,0,48+i%4*9,12,0)}D(0,0,21,white)});
  // Authentic Smash-style fighter HUD with jumbo color-shifting shaking % numeral
  for(let a of team){
   let x=a.i?628:14;
   rr(c,x,10,318,68,15,'#110d2ee8',a.color,2.2);
   T(a.name,x+52,32,20,a.color);
   for(let j=0;j<a.lives;j++){
    D(x+104+j*22,32,8,a.color,8,ink,1.5);
    D(x+102+j*22,30,2.6,'#ffffffbb')
   }
   // Jumbo Smash % readout shifting White -> Gold -> Orange -> Deep Crimson with impact shake
   const col=dmgColor(a.damage);
   const jx=a.dmgShake>0?Math.sin(t*82+a.i)*a.dmgShake*16:0;
   const jy=a.dmgShake>0?Math.cos(t*96+a.i)*a.dmgShake*11:0;
   const sc=1+a.dmgPop*.26;
   c.save();
   c.translate(x+278+jx,43+jy);c.scale(sc,sc);c.transform(1,0,-.12,1,0,0);
   if(a.damage>=100){
    c.shadowColor='#dc143c';c.shadowBlur=14
   }
   c.font='900 42px Arial';c.textAlign='right';c.textBaseline='middle';
   c.lineWidth=6;c.strokeStyle='#07081a';c.strokeText(String(a.damage),0,0);
   c.fillStyle=col;c.fillText(String(a.damage),0,0);
   c.font='900 19px Arial';c.textAlign='left';
   c.lineWidth=4;c.strokeText('%',2,8);
   c.fillStyle=col;c.fillText('%',2,8);
   c.restore();
   rr(c,x+19,58,156,7,3,'#ffffff30');
   if(a.charge>0)rr(c,x+19,58,156*a.charge/.53,7,3,a.charge>.47?gold:a.color)
  }
  T(stage[0].toUpperCase(),480,30,23);T(duo?'VERSUS':'DUEL  '+(round+1)+' / 3',480,55,16,gold);
  if(banner>0||between>0){
   rr(c,345,111,270,52,13,ink);
   T(between>0?'DUEL WON':duo?'FIGHT!':'VS  '+team[1].name,480,138,29,gold)
  }
  for(const {i,j,x,width} of buttons){
   let color=team[i].color,lit=held(i,j);
   rr(c,x,447,width,79,16,lit?color:'#171835',color,2);
   const a=team[i],mid=x+width/2;
   if(j===4)T(a.boost?'COUNTER':'PUNCH',mid,475,a.boost&&duo?15:19,lit?ink:a.boost?mint:white);
   else if(j===3){
    const text=a.on>0?'DROP':a.on<0?'SLAM':a.rearm?'WAIT':'PARRY';
    T(text,mid,475,18,lit?ink:a.on<0?gold:a.rearm&&a.on===0?'#aaaaaf':mint);
    if(a.on===0&&a.rearm)R(x+9,489,(width-18)*(1-a.rearm/1.25),4,lit?ink:mint)
   }
   else at(x+width/2,475,[pi,0,-pi/2,pi/2][j],()=>P(lit?ink:white,-14,-4,1,-4,1,-13,14,0,1,13,1,4,-14,4));
   T((duo?[['A','D','W','S','F'],['←','→','↑','↓','ENTER']][i]:['LEFT','RIGHT','JUMP','↓','SPACE'])[j],x+width/2,507,16,lit?ink:color)
  }
  if(!duo){
   const a=team[0];
   T(a.boost?'Tap punch to counter!':a.on<0?'↓ Slam from above':a.on>0?'↓ Drop through':'↓ Parry a punch',506,475,21,a.boost?mint:gold);
   T(a.on<0?'Jump twice to recover':a.guard?'Watch for the counter':'Hold punch to charge',506,503,18)
  }
 }
 return {draw,update,key,touch,pointer:(type,x,y)=>touch(type,x,y,-1),cancel}
}

// === playorchard ===
function playorchard(g){
 const {c,R,D,L,P,G,T,at,ax,action,tau,pi}=spTools(g);
 const left=239,right=721,floor=500,limit=102,ink='#432639',green='#17524c';
 const names=['Berry','Cherry','Lime','Orange','Plum','Peach','Pear','Melon','Sunfruit'];
 const radii=[16,21,27,34,42,51,61,73,88];
 const colors=[
 ['#a3eeff','#4299ff','#3e4396'],['#ffbeb1','#ff425b','#ac1e54'],
 ['#efff98','#92db35','#329546'],['#ffed81','#ff9724','#d5461d'],
 ['#f1b9ff','#b266ec','#71279b'],['#fff3ba','#ff9a9b','#d94b78'],
 ['#ffffc6','#f4e241','#b68b12'],['#beffbd','#37d797','#00776c'],
 ['#ffffee','#ffcd36','#ff7e27']
 ];
 let time=0,current=0,next=1,aim=424,cool=0,drag=false,warn=0,score=0,combo=0,chain=0;
 let order=2,seconds=25,orders=0,gusts=1,wind=0,started=false,won=false,ended=false;
 let nectar=5,armed=false,flight=null;
 // Predict the first contact along the vertical path of the held disc.
 function trace(){
  const r=armed?10:radii[current];
  let hit=null,y=floor-r;
  for(const f of pile){
   const reach=f.r+r,dx=f.x-aim;
   if(Math.abs(dx)>=reach)continue;
   const top=f.y-Math.sqrt(reach*reach-dx*dx);
   if(top<y){y=top;hit=f}
  }
  return {hit,y:Math.max(54,y),r,valid:hit&&(armed?hit.k<6:hit.k===current)}
 }
 function swap(){
  if(won||ended||armed||flight||current===next)return;
  [current,next]=[next,current];target(aim);g.fx('click')
 }
 function beeMode(){
  if(won||ended||flight||nectar<5)return;
  armed=!armed;target(aim);g.fx('click')
 }
 function buzz(dt){
  const f=flight.f;
  if(!pile.includes(f)){
   flight=null;nectar=5;g.popup(844,399,'Bee back!','#ffdf58');return
  }
  const dx=f.x-flight.x,dy=f.y-flight.y,d=Math.hypot(dx,dy);
  if(d<=f.r+12+dt*980){
   pile.splice(pile.indexOf(f),1);
   flight=null;merge(f,f,true);return
  }
  flight.x+=dx/d*dt*980;flight.y+=dy/d*dt*980
 }
 const pile=[],seen=new Set([0,1,2]),waves=[];
 const mergeNotes=[60,62,64,67,69,72,74,76,79,81,84,86];
 function jiggle(f,imp){f.sqv=clamp((f.sqv||0)+imp,-7.2,7.2)}
 function add(k,x,y,vx=0,vy=0,born=0){
  const f={k,x,y,vx,vy,r:radii[k],age:born,angle:rand(-.14,.14),sq:0,sqv:0};
  pile.push(f);seen.add(k);return f
 }
 for(const [k,x] of [[0,348],[1,390],[2,472],[1,572],[0,619]])add(k,x,floor-radii[k],0,0,2);
 function target(x){const r=armed?10:radii[current];aim=clamp(x,left+r+1,right-r-1)}
 function drop(){
  if(cool>0||won||ended||flight)return;
  if(armed){
   const {hit,valid}=trace();
   if(!valid){g.popup(480,180,hit?'Too big!':'Aim at a fruit','#fff');return}
   flight={x:aim,y:50,f:hit};nectar=0;armed=false;started=true;
   cool=.35;target(aim);g.fx('jump');return
  }
  started=true;const f=add(current,aim,54,0,145);f.sq=-.12;f.sqv=2.2;cool=.41;
  current=next;next=Math.floor(rand(0,seen.size>=5?4:3));target(aim);g.fx('click')
 }
 function gust(){
  if(!gusts||wind>0||won||ended)return;
  wind=.85;gusts--;started=true;g.fx('jump');
  for(const f of pile){
   f.vx+=rand(-210,210);f.vy=-rand(210,410)*(f.y/floor);jiggle(f,rand(-3.2,3.2))
  }
 }
 function key(k){
  if(action(k)||k==='ArrowDown')drop();
  if(k==='KeyX')gust();
  if(k==='KeyZ')swap();
  if(k==='KeyC')beeMode();
  if(k==='ArrowLeft'||k==='KeyA')target(aim-5);
  if(k==='ArrowRight'||k==='KeyD')target(aim+5)
 }
 function pointer(t,x,y){
  if(t==='down'){
   if(x>744&&y>=356){beeMode();return}
   if(x<218&&y<166){swap();return}
   if(x<218&&y>389){gust();return}
   drag=x>=left-24&&x<=right+24
  }
  if(drag||(t==='move'&&x>=left&&x<=right))target(x);
  if(t==='up'&&drag){drag=false;drop()}
 }
 function newOrder(){
  const max=Math.min(6,Math.max(3,...seen),3+Math.floor(orders/2));
  const k=2+(order-2+Math.floor(rand(1,max-1)))%(max-1);
  order=k;seconds=19+3*k
 }
 function merge(a,b,bee=false){
  const k=a.k+1,x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  const f=add(k,x,y,(a.vx+b.vx)*.32,Math.min(0,(a.vy+b.vy)*.25)-85);
  f.sq=-.25;f.sqv=6.4;
  combo=chain>0?combo+1:1;chain=.8;
  const sale=k===order,points=(1<<k)*5*Math.min(5,combo)+(sale?250:0);
  score+=points;g.score(score);
  if(!bee&&nectar<5&&++nectar===5){
   g.burst(844,405,'#ffda5d',16);g.popup(845,387,'Bee ready!','#fff4b3')
  }
  if(bee&&sale)g.medal(0);
  // Count growth carried by a descendant, not unrelated simultaneous matches.
  if((a.grown&&a.age<.8)||(b.grown&&b.age<.8))g.medal(1);
  f.grown=true;
  if(k===7)g.medal(2);
  if(sale){
   gusts=Math.min(3,gusts+1);orders++;g.popup(119,290,'Filled! +250','#ffdf58');newOrder()
  }
  const midi=mergeNotes[Math.min(mergeNotes.length-1,k+Math.min(3,combo-1))];
  g.note?.(midi,.22,'triangle',.28);g.note?.(midi+12,.16,'sine',.13);
  g.ring?.(x,y,colors[k][1],radii[k]*2.1);
  g.popup(x,y-f.r,(bee?'Bloom!  ':'')+(combo>1?'×'+Math.min(5,combo)+'  ':'')+'+'+(points-(sale?250:0)),'#fff');
  g.burst(x,y,colors[k][1],14+k*2);g.fx(sale||k>=5?'clear':'score');
  waves.push({x,y,k,t:0});
  if(k===8){
   won=true;g.shake(4);g.flash?.('#ffe478',.32);g.ring?.(x,y,'#ffcd36',210);
   g.chord?.([60,64,67,72,76],.55,'triangle',.26)
  }
 }
 function physics(dt){
  for(const f of pile){
   f.age+=dt;f.vy+=1210*dt;f.vx*=.997;
   f.x+=f.vx*dt;f.y+=f.vy*dt;
   f.angle=clamp(f.angle+f.vx*dt/f.r*.35,-.65,.65)*.995;
   f.sq+=f.sqv*dt;f.sqv+=(-250*f.sq-13*f.sqv)*dt;f.sq=clamp(f.sq,-.28,.28)
  }
  // Resolve the floor, glass and weighted disc contacts together so stacks settle.
  for(let pass=0;pass<6;pass++){
   for(let i=0;i<pile.length;i++){
    const a=pile[i],r=a.r;
    if(a.y+r>floor){
     a.y=floor-r;a.vx*=.954;
     if(a.vy>0){
      if(a.vy>85)jiggle(a,clamp(a.vy*.011,1.1,5));
      a.vy=a.vy>80?-a.vy*.28:0
     }
    }
    if(a.x-r<left||a.x+r>right){
     a.x=clamp(a.x,left+r,right-r);
     if(Math.abs(a.vx)>85)jiggle(a,-clamp(Math.abs(a.vx)*.01,1,4));
     a.vx=(a.x<480?1:-1)*Math.abs(a.vx)*.45
    }
    for(let j=0;j<i;j++){
     const b=pile[j],dx=b.x-a.x,dy=b.y-a.y,s=r+b.r;
     if(Math.abs(dx)>=s||Math.abs(dy)>=s)continue;
     const d=Math.hypot(dx,dy);if(d>s)continue;
     if(a.k===b.k){
      pile.splice(i,1);pile.splice(j,1);merge(a,b);if(won)return;i-=2;break
     }
     const nx=d?dx/d:1,ny=d?dy/d:0,w=b.r*b.r/(r*r+b.r*b.r);
     const push=(s-d)*.91;
     a.x-=nx*push*w;a.y-=ny*push*w;b.x+=nx*push*(1-w);b.y+=ny*push*(1-w);
     const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
     if(v<0){
      if(v<-85){
       const wob=clamp(-v*.0085,.9,3.5)*(Math.abs(ny)>Math.abs(nx)?1:-1);
       jiggle(a,wob);jiggle(b,wob)
      }
      const kick=v*(v<-80?1.26:1);
      a.vx+=nx*kick*w;a.vy+=ny*kick*w;b.vx-=nx*kick*(1-w);b.vy-=ny*kick*(1-w)
     }
    }
   }
  }
 }
 function update(dt){
  if(ended)return;
  time+=dt;cool-=dt;wind-=dt;chain-=dt;
  for(let i=waves.length-1;i>=0;i--)if((waves[i].t+=dt)>.43)waves.splice(i,1);
  if(won){
   if(chain<=0){ended=true;g.over('Sunfruit grown!',orders+' orders filled')}
   return
  }
  if(ax())target(aim+ax()*362*dt);
  if(!started)return;
  if((seconds-=dt)<=0)newOrder();
  if(flight)buzz(dt);
  physics(dt);
  const high=pile.some(f=>f.age>.62&&f.y-f.r<limit);
  warn=clamp(warn+(high?dt:-dt*3),0,2.2);
  if(warn>=2.2&&!won){ended=true;g.over('Basket full!',orders+' orders filled')}
 }
 function fruit(k,x,y,r,ang=0,blink=false,sq=0){
  const [hi,mid,shade]=colors[k];
  const sx=1+sq,sy=1/sx;
  c.save();c.translate(x,y);c.scale(sx,sy);c.rotate(ang);
  c.scale(r/40,r/40);
  const skin=c.createRadialGradient(-14,-17,1,-6,-8,48);
  skin.addColorStop(0,hi);skin.addColorStop(.69,mid);skin.addColorStop(1,shade);
  D(0,2,40,'#4b16342b');D(0,0,39,skin,39,shade,2);
  if(k===7)for(const s of [-1,1])for(let a=0;a<2;a++){
   c.beginPath();c.moveTo(s*5,-36);c.quadraticCurveTo(s*(26+18*a),-10,s*(7+6*a),34);c.strokeStyle='#07765c66';c.lineWidth=4;c.stroke()
  }
  if(k===5){c.beginPath();c.moveTo(2,-36);c.quadraticCurveTo(-16,-14,0,-6);c.strokeStyle='#d846624d';c.lineWidth=2;c.stroke()}
  if(k===8)for(let i=0;i<8;i++)at(0,0,i*pi/4,()=>D(0,-32,3,'#ffffab',5));
  if(k===0){for(let n=0;n<5;n++)at(0,-31,n*tau/5,()=>D(0,-5,4,shade,7))}
  else{
   L('#714226',4,0,-33,3,-44);
   at(11,-40,-.47,()=>{D(0,0,12,'#16724a',6);D(0,-2,11,'#83cb4c',4)})
  }
  at(-22,-20,-.8,()=>D(0,0,10,'#ffffffa6',5));D(-30,-9,3,'#ffffffad');
  for(const s of [-1,1]){
   D(s*22,11,7,'#ff648589',4);
   D(s*14,3,4.2,ink,blink?1.3:6.2);
   if(!blink)D(s*14-1,0,1.7,'white')
  }
  c.beginPath();c.arc(0,8,6,0,pi);c.lineWidth=3;c.strokeStyle=ink;
  if(k%3===1){c.fillStyle=ink;c.fill();D(0,12,4,'#ff8392',2)}
  c.stroke();
  c.restore()
 }
 function bee(x,y,scale){
  at(x,y+Math.sin(time*8)*2,Math.sin(time*5)*.13,()=>{
   c.scale(scale,scale);
   for(const s of [-1,1]){
    at(s*8,-11,s*(.55+.3*Math.sin(time*34)),()=>D(0,-7,8,'#efffff',14,'#418a93',2));
    L(ink,2,s*5,-11,s*11,-21);D(s*11,-21,2.5,ink)
   }
   D(0,0,21,ink,17);D(0,0,18,'#ffc727',15);
   D(0,1,12,ink,15);D(0,0,18,'#ffde52',11);
   for(const s of [-1,1]){D(s*8,-1,2.8,ink,4);D(s*12,4,3,'#ff8a54',2)}
   L(ink,2,-3,3,0,5,3,3)
  })
 }
 function card(x,y,w,h){
  rr(c,x,y+5,w,h,19,'#2059546e');rr(c,x,y,w,h,19,'#fffae7','#fff',3)
 }
 function draw(){
  c.lineCap='round';
  R(0,0,960,540,G(0,540,'#7ed9e3','#fef2ba','#9ad494'));
  D(625,108,62,'#fffccc');
  for(let i=0;i<8;i++){
   const x=-20+i*143;
   L('#fffde690',10,x,395,x,80,480,-90);
   D(x,346+Math.sin(i)*26,124,'#99d9a2',105)
  }
  L('#fffde690',9,0,80,960,80);
  for(let i=0;i<24;i++){
   const x=i*43;
   D(x,467+32*Math.cos(i*3),80,i%2?'#489d76':'#60bf82');
   at(x,470,Math.cos(i)*.7,()=>D(0,-48,25,'#247957',69));
   D(x,450+35*Math.sin(i),9,'#ffe699')
  }
  R(0,482,960,58,G(482,540,'#fabc74','#b36241'));R(0,489,960,6,'#ffda97');
  rr(c,left-10,70,right-left+20,441,24,'#faffeee6','#357f73',9);
  rr(c,left-4,72,right-left+8,433,17,null,'#fff',6);
  for(let i=0;i<8;i++)for(let j=0;j<6;j++)D(270+i*60,148+j*60,2,'#72bb9e40');
  // Pulsing danger-line warning when fruits climb near or above the top threshold
  const nearTop=pile.some(f=>f.age>.55&&f.y-f.r<limit+46);
  if(nearTop||warn>0){
   const pulse=.5+.5*Math.sin(time*(warn>0?13:6.5));
   const alpha=warn>0?.18+pulse*.24:.07+pulse*.10;
   R(left+2,76,right-left-4,limit-74,'rgba(237,51,75,'+alpha+')');
   L('rgba(237,51,75,'+(alpha*2)+')',warn>0?9:5,left+4,limit,right-4,limit)
  }
  c.setLineDash([9,9]);
  if(nearTop||warn>0)c.lineDashOffset=-time*(warn>0?48:20);
  L(warn>0?'#ff1e42':nearTop?'#ed334b':'#dd6a62',warn>0?4:3,left+4,limit,right-4,limit);
  c.lineDashOffset=0;
  const {hit,y:landing,r,valid}=trace(),tint=armed?'#e88911':valid?'#00a072':'#318b7799';
  c.lineDashOffset=-time*32;if(!flight)L(tint,3,aim,64,aim,landing);c.lineDashOffset=0;c.setLineDash([]);
  if(!armed&&!flight&&cool<=0){
   D(aim,landing,r,colors[current][1]+'44',r,tint,2)
  }
  for(const f of pile){
   const bounce=f.age<.24?1+Math.sin(f.age*26)*.07:1;
   fruit(f.k,f.x,f.y,f.r*bounce,f.angle,Math.sin(time*2+f.x*.05)>.998,f.sq||0)
  }
  if(hit&&(valid||armed)&&!flight&&cool<=0){
   const ring=hit.r+5+2*Math.sin(time*7),glow=valid?tint:'#e53e47';
   D(hit.x,hit.y,ring,null,ring,glow,3);
   if(valid)for(let i=0;i<4;i++){
    const a=i*pi*.5+time*1.5;
    at(hit.x+Math.cos(a)*ring,hit.y+Math.sin(a)*ring,a,()=>{
     D(0,0,4,'#fff',6,glow,2)
    })
   }
  }
  for(const w of waves){
   c.globalAlpha=1-w.t/.43;
   const r=radii[w.k]+w.t*97;
   D(w.x,w.y,r,null,r,colors[w.k][1],5);c.globalAlpha=1
  }
  if(wind>0)for(let i=0;i<9;i++){
   const y=150+i*37,x=left+((1-wind)*630+i*74)%430;
   L('#ffffffb9',5,x-30,y+6,x,y,x+22,y-17)
  }
  if(flight){
   const {x,y}=flight;
   for(let i=1;i<6;i++)D(x+Math.sin(i*2+time*16)*8,y-8*i,5-i*.7,'#ffb81a');
   bee(x,y,.83)
  }
  c.globalAlpha=cool>0?.4:1;
  if(armed)bee(aim,46,1);
  else
  fruit(current,aim,49+Math.sin(time*3)*2,radii[current],.13*Math.sin(time*3));c.globalAlpha=1;
  if(!started&&!armed){
   rr(c,308,202,344,82,20,'#fffcea','#a0d8ab',2);
   T('Match twins to grow',480,230,26,green);
   T('Try the bee on a Cherry',480,261,19,'#97601f')
  }
  if(armed&&!warn){
   rr(c,316,121,328,42,15,'#6a3c22');
   T(valid?names[hit.k]+' → '+names[hit.k+1]+(hit.k+1===order?'  +250':''):hit?'Too big! Aim below Pear':'Aim at an exposed fruit',480,142,20,'#ffe784')
  }
  if(warn){
   const wp=.5+.5*Math.sin(time*14);
   rr(c,322,108,316,40,13,'#c62045',wp>.5?'#fff3a1':'#ff8da1',2.5);
   R(334,141,292*(1-warn/2.2),3,'#ffe38a');
   T('⚠  Overflow in '+(2.2-warn).toFixed(1)+' s',480,126,19,'#fff')
  }
  card(24,28,179,127);T(armed?'HELD':'NEXT',113,49,18,green);
  fruit(armed?current:next,113,91,27,-.17);
  T(armed?'After bee':current===next?'Same fruit':'Z · Swap',113,136,19,green);
  card(24,178,179,201);T('ORDER  +250',113,205,19,green);
  fruit(order,113,265,36,.1);
  T(names[order]+' · '+Math.ceil(seconds)+'s',113,326,20,green);
  rr(c,43,349,141,10,5,'#d4e2cb');rr(c,43,349,141*seconds/(19+order*3),10,5,seconds<6?'#ee6952':'#36ad80');
  rr(c,24,411,179,86,22,'#154356');rr(c,24,405,179,85,22,gusts?'#187b80':'#527572','#dbffec',3);
  T('GUST  ×'+gusts,113,434,24);T(gusts?'Tap or X':'Fill an order',113,465,18,'#baffef');
  // Crisp Suika-style circular fruit evolution ring chart up to Sunfruit
  card(757,28,180,313);T('EVOLUTION',847,49,17,green);
  const rx=847,ry=166,orbR=63;
  D(rx,ry,orbR,null,orbR,'#cfe3c4',3);
  D(rx,ry,29,'#fff2a6',29,'#f5b82e',2);
  // Directional clockwise evolution arrows between tiers 0..7
  for(let k=0;k<8;k++){
   const aMid=-pi/2+(k+.5)*tau/8;
   at(rx+Math.cos(aMid)*orbR,ry+Math.sin(aMid)*orbR,aMid+pi/2,()=>{
    P(k===7?'#e89416':'#62a886',-4,-3,4,0,-4,3)
   })
  }
  // Inward final arrow from Melon (tier 7) into center Sunfruit (tier 8)
  const a7=-pi/2+7*tau/8;
  L('#e89416',2.2,rx+Math.cos(a7)*47,ry+Math.sin(a7)*47,rx+Math.cos(a7)*32,ry+Math.sin(a7)*32);
  // Orbit fruits 0..7 clockwise around ring
  for(let k=0;k<8;k++){
   const a=-pi/2+k*tau/8,fx=rx+Math.cos(a)*orbR,fy=ry+Math.sin(a)*orbR,fr=9.5+k*.75;
   if(k===order)D(fx,fy,fr+5,'#31ae8044',fr+5,'#1e9c6c',2.2);
   else if(k===current)D(fx,fy,fr+4.5,'#4299ff33',fr+4.5,'#3b82f6',2);
   if(!seen.has(k))c.globalAlpha=.48;
   fruit(k,fx,fy,fr,0,false,0);
   c.globalAlpha=1
  }
  // Radiant center Sunfruit (tier 8)
  fruit(8,rx,ry,21+Math.sin(time*3)*.8,Math.sin(time*2)*.08,false,0);
  T('SUNFRUIT',rx,253,13,'#b56510');
  rr(c,768,266,158,31,10,'#edf7e3','#a8d5b2',1.4);
  T(names[current]+' → '+names[Math.min(8,current+1)],rx,282,14,green);
  T(seen.size+' / 9  Grown · ★ '+names[order],rx,318,12,'#5d7a69');
  rr(c,757,363,180,133,20,'#673f36');
  rr(c,757,357,180,133,20,armed?'#ffb449':nectar===5?'#ffdf7e':'#efebc9','#fff8d5',3);
  bee(795,398,.95);
  T(armed?'Cancel':'Bee',868,380,22,ink);
  T(armed?'C · Back':nectar===5?'C · Aim':nectar+' / 5',868,407,18,ink);
  for(let i=0;i<5;i++)rr(c,774+i*30,429,25,12,5,i<nectar?'#e88116':'#bbbf98');
  T(armed?'Drop to grow':nectar===5?'Grow a fruit':'Merge to fill',847,464,19,ink)
 }
 return {update,draw,key,pointer,cancel(){drag=false}}
}

// === playcafe ===
function playcafe(g){
 const {c,R,D,L,P,G,T,at,tau}=spTools(g);
 const cream='#fff6db',ink='#403036',teal='#007771',red='#d73d39',yellow='#ffc643';
 const items=['Coffee','Eggs','Pancakes'],cookTime=[1.4,2.2,2.9],up=[0,0,0];
 const center=i=>172+i*308,box=(...args)=>rr(c,...args);
 let shift=1,score=0,lives=3,time=0,combo=0,served=0,sent=0,missed=0,earnings=0;
 let tickets=[],stations=[],next=0,phase='play',pause=0,number=0;
 const quota=()=>4+shift,perfect=()=>.88+.45*up[1],limit=()=>3.1+1.25*up[1];
 const speed=i=>cookTime[i]*Math.pow(.84,up[0]);
 const target=i=>tickets.filter(t=>t&&t.need.includes(i)).sort((a,b)=>a.n-b.n)[0];
 const trayKeys='QWE';
 let triples=0,flights=[],moodBubbles=[],notice='',noticeTime=0,rushFlash=0;
 // Work backwards from the last pan due. The suggested start times align all finishes.
 function plan(t){
  const todo=t.need.slice().sort((a,b)=>b-a),s=i=>stations[i];
  const idle=todo.find(i=>s(i).state==='idle'||s(i).state==='burn');
  const wait=Math.max(...todo.map(i=>s(i).state==='cook'?speed(i)-s(i).t:0));
  if(idle!==undefined){
   const delay=wait-speed(idle);
   const label=s(idle).state==='burn'?'Clear '+items[idle]:delay>.1?items[idle]+' in '+delay.toFixed(1)+'s':'Start '+items[idle];
   return {idle,label};
  }
  if(wait>0)return {label:'Ready in '+wait.toFixed(1)+'s'};
  const fresh=todo.length>=2&&todo.length===t.all.length&&todo.every(i=>s(i).t<perfect());
  return {ready:true,fresh,label:fresh?'Double tray!':'Serve tray'}
 }
 function spawn(){
  const n=sent++,count=shift===1?(n===1?1:2):Math.min(3,2+Number(gameRoll()<.24*(shift-1)));
  let need=[0,1,2];
  if(shift===1&&n<2)need=n===0?[0,2]:[0,1];
  else if(count===2)need.splice(Math.floor(gameRoll()*3),1);
  const ttl=[0,16,14,12,10,8.5][shift]+up[2]*2+Math.max(0,need.length-2)*1.5;
  tickets[tickets.indexOf(null)]={n:++number,all:need.slice(),need,left:ttl,ttl,age:0,exit:0};
  next=[0,3.5,2.9,2.4,2,1.55][shift]+rand(-.2,.2);
 }
 function start(){
  triples=noticeTime=sent=served=missed=earnings=0;flights=[];moodBubbles=[];phase='play';tickets=[null,null,null];
  stations=items.map(()=>({state:'idle',t:0}));
  spawn();spawn()
 }
 start();
 function use(i){
  if(i<0||i>2||phase==='end')return;
  if(phase==='shop'){
   if(pause>0)return;
   up[i]++;shift++;lives=Math.min(3,lives+1);g.fx('clear');start();return
  }
  const a=stations[i],x=center(i);
  if(a.state==='idle'){a.state='cook';a.t=0;g.fx('click');return}
  if(a.state==='burn'){a.state='idle';a.t=0;g.fx('click');return}
  if(a.state!=='ready')return;
  const t=target(i);
  if(!t){g.popup(x,350,'No order yet',cream);return}
  plate(t,i,false)
 }
 function plate(t,i,extra){
  const a=stations[i],x=center(i),u=center(tickets.indexOf(t));
  const tip=extra||a.t<perfect();let cash=50+(tip?35:0);
  t.need.splice(t.need.indexOf(i),1);
  if(!extra){
   a.state='idle';a.t=0;
   g.popup(x,360,tip?'Fresh! +85':'+50',tip?yellow:cream);
   g.burst(x,399,yellow,11);g.fx('score')
  }else t.extra=.7;
  flights.push({x,u,i,p:0,extra});
  if(!t.need.length){
   t.exit=.78;combo++;served++;
   const bonus=100+Math.round(100*t.left/t.ttl)+Math.min(combo,10)*15;
   cash+=bonus;t.bonus=bonus;g.fx('clear');g.burst(u,173,'#3ef5bb',17);
   g.ring?.(u,165,'#3ef5bb',76);g.note?.(74+Math.min(10,combo*2),.14,'triangle',.21);
   moodBubbles.push({x:u-32,y:126,kind:'smile',t:0,dur:1.15});
   if(tip||combo>=2)moodBubbles.push({x:u+38,y:134,kind:'heart',t:0,dur:1.25});
   if(combo===3||combo===5||combo===8){
    rushFlash=1;g.flash?.(yellow,.16);g.note?.(86,.18,'triangle',.2)
   }
  }
  earnings+=cash;score+=cash;g.score(score)
 }
 function tray(index){
  const t=tickets[index];if(phase!=='play'||!t||t.exit)return;
  const p=plan(t);
  if(p.idle!==undefined){use(p.idle);return}
  if(!p.ready)return;
  const dishes=t.need.slice(),before=served;
  for(const i of dishes)plate(t,i,false);
  if(dishes.length>=2)g.medal(0);
  if(!p.fresh)return;
  let extra=0;
  for(const i of dishes){
   const other=target(i);
   if(other){extra++;plate(other,i,true)}
  }
  if(served-before>=2)g.medal(1);
  if(dishes.length===3&&++triples>=3)g.medal(2);
  const bonus=60*dishes.length;
  earnings+=bonus;score+=bonus;g.score(score);
  notice='Double tray!  +'+bonus+(extra?'    •    '+extra+' free portion'+(extra===1?'':'s')+' served':'')+(triples?'    •    Triple trays  '+triples:'');
  noticeTime=1.6
 }
 function update(dt){
  time+=dt;pause-=dt;noticeTime-=dt;rushFlash=Math.max(0,rushFlash-dt*1.8);
  flights=flights.filter(f=>(f.p+=dt/(f.extra?.48:.29))<1);
  for(let i=moodBubbles.length-1;i>=0;i--)if((moodBubbles[i].t+=dt)>=moodBubbles[i].dur)moodBubbles.splice(i,1);
  if(phase!=='play')return;
  stations.forEach((s,i)=>{
   s.t+=dt;
   if(s.state==='cook'&&s.t>=speed(i)){
    s.state='ready';s.t=0;g.fx('jump');g.note?.(79+i*2,.1,'triangle',.16);g.burst(center(i),391,'#fffaca',7)
   }else if(s.state==='ready'&&s.t>limit()){
    s.state='burn';s.t=0;combo=0;g.fx('hit');g.shake(2)
   }
  });
  for(let i=0;i<3;i++){
   const t=tickets[i];if(!t)continue;
   t.age+=dt;if(t.extra)t.extra-=dt;
   if(t.exit>0){if((t.exit-=dt)<=0)tickets[i]=null}
   else if((t.left-=dt)<=0){
    missed++;lives--;combo=0;g.fx('hit');g.shake(4);t.exit=.72;t.need=[];
    moodBubbles.push({x:center(i),y:130,kind:'mad',t:0,dur:1.15});
    if(!lives){phase='end';g.over('Diner closed','Three walkouts · Shift '+shift);return}
   }
  }
  next-=dt;
  if(sent<quota()&&tickets.includes(null)&&(next<=0||!tickets.some(Boolean)))spawn();
  if(sent===quota()&&!tickets.some(Boolean)){
   if(shift===5){phase='end';g.over('Breakfast legends!', 'All five shifts complete');return}
   phase='shop';pause=.45;g.fx('clear')
  }
 }
 function food(i,x,y,scale,burn=false){
  at(x,y,0,()=>{
   c.scale(scale,scale);
   D(0,30,72,'#471f2938',20);
   D(0,23,75,'#94cacf',22);
   D(0,18,76,G(0,40,'#eaffff','#fff','#c2e7e4'),21);
   D(0,17,62,'#aed4d1',15);D(0,19,61,'#f9f6e9',14);
   if(!i){
    D(38,-6,21,null,18,'#007f85',11);D(39,-9,21,null,17,'#62e9d7',7);
    box(-43,-29,85,55,[3,3,29,29],G(-22,23,'#16d8c8','#069da6','#005264'));
    box(-36,-18,9,26,6,'#98f8db');
    D(0,-29,43,'#fdffeb',14);D(0,-28,39,'#833d27',11);
    D(0,-26,35,'#c17840',9);D(-6,-26,25,'#8b4726',8);
    D(-8,-28,10,cream,5);D(7,-28,10,cream,5);P(cream,-16,-26,16,-26,0,-19)
   }else if(i===1){
    for(let j=-1;j<=1;j+=2)at(21*j,j*9,-.32,()=>{
     for(const [d,col] of [[4,'#d58a38'],[0,'#fffef2']]){
      D(0,d,36,col,26);D(23,-5+d,17,col,15);D(-20,14+d,18,col,11)
     }
     D(0,0,20,'#ed7521',15);D(0,-3,19,G(-15,9,'#fff13a','#ffbc03','#ff7b13'),15);D(-6,-11,6,'#fff7b3',3)
    });
    for(let j=0;j<6;j++)at(46*Math.sin(j*7+1),20*Math.cos(j*6.9+1),j,()=>box(-5,-2,10,4,2,'#3c902b'))
   }else{
    for(let j=2;j>=0;j--){
     const b=j*14-21;D(0,b+8,58,'#b55221',18);box(-58,b,116,10,4,'#ffb83e');
     D(0,b,58,'#ffdf78',18);D(0,b,52,G(b-16,b+15,'#fda532','#d86d20'),16)
    }
    D(-6,-19,42,'#a23912',13);
    for(const [a,b] of [[-31,24],[-16,14],[24,29]])box(a,-14,10,b,6,'#a23912');
    box(26,-9,3,15,2,'#ef8c25');
    at(-6,-26,-.18,()=>{box(-16,-6,32,17,4,'#fbaf1a');box(-16,-9,32,14,4,'#fff497')});
    for(let j=0;j<3;j++){let u=18+j*10,v=-36+j*4;D(u,v,8,'#30326d');D(u-2,v-3,3,'#8eace4')}
   }
   if(burn)D(0,-6,64,'#3d1a17cd',37)
  })
 }
 function ticketRail(){
  // Brushed stainless-steel hanging order-ticket rail across the pass
  R(12,86,936,6,'rgba(4,42,46,0.34)');
  box(10,72,940,15,5,G(72,87,'#e8f1f5','#ffffff','#9fb0bc','#5b6b78'),'#384652',1.5);
  R(18,75,924,2.5,'rgba(255,255,255,0.72)');
  for(const bx of [22,326,634,938]){
   box(bx-7,69,14,21,3,'#4a5966','#27323b',1.2);
   D(bx,79.5,3,'#dbe7f0',3,'#384652',1)
  }
  for(let i=0;i<3;i++){
   const cx=center(i);
   for(const off of [-20,20])D(cx+off,84,3.5,'#c7d6e0',3.5,'#475866',1)
  }
 }
 function ticket(t,i){
  const x=center(i);
  if(!t){
   box(x-140,89,280,148,18,'#06444455');
   T(sent<quota()?'Next order in '+Math.max(1,Math.ceil(next))+'s':'All orders in',x,164,23,cream);return
  }
  const sway=Math.sin(t.age*9)*Math.max(0,1-t.age*1.5)*.042;
  at(x,85-Math.max(0,1-t.age*5)*155,sway,()=>{
   box(-142,6,284,154,12,'#004e5099');
   const p=t.exit?{}:plan(t),enabled=p.ready||p.idle!==undefined;
   const accent=p.fresh?yellow:p.ready?'#47f7b9':cream;
   box(-142,0,284,154,12,t.extra>0?'#ffed90':cream,accent,p.ready?6:1);
   // Serrated receipt bottom edge accent
   for(let j=-130;j<=122;j+=14)P('#e9d9bd',j,152,j+7,147,j+14,152);
   // Stainless spring-clasp gripping the overhead metal rail
   box(-28,-11,56,22,5,G(-11,11,'#6d7e8d','#f8fcff','#8ea0ae','#455360'),'#2d3944',1.4);
   R(-18,-6,36,2.5,'#ffffffcc');
   D(-18,3,2.5,'#394754');D(18,3,2.5,'#394754');
   const ratio=Math.max(0,t.left/t.ttl),warn=ratio<.3,clr=warn?red:teal;
   box(-133,10,36,31,8,p.fresh?yellow:ink);T(trayKeys[i],-115,26,22,p.fresh?ink:cream);
   if(p.ready)box(-92,9,172,33,9,p.fresh?yellow:teal);
   if(p.fresh){
    const remaining=1-Math.max(...t.need.map(v=>stations[v].t))/perfect();
    box(-89,39,166*remaining,4,2,red)
   }
   T(p.label||'Order #'+t.n,-6,27,21,p.ready&&!p.fresh?cream:enabled||t.exit?ink:teal);
   T(Math.ceil(Math.max(0,t.left))+'s',128,26,22,clr,'right');
   for(let j=-124;j<124;j+=13)R(j,44,8,2,'#d5b898');
   if(t.exit>0)T(t.bonus?'Served  +'+t.bonus:'Walkout!',0,91,32,t.bonus?teal:red);
   else t.all.forEach((v,j)=>{
    let size=t.all.length===3?.55:.76,u=(j-(t.all.length-1)/2)*(size*158);
    if(t.need.includes(v)&&stations[v].state==='ready'){
     D(u,88,60*size+7,stations[v].t<perfect()?'#ffcc45':'#8bdfcb',34);
    }
    food(v,u,88,size);
    if(!t.need.includes(v)){D(u,87,24,'#007e63f5');L('#fff',6,u-11,87,u-3,96,u+12,77)}
   });
   box(-125,129,250,12,6,'#e2d4bc');if(ratio)box(-125,129,250*ratio,12,6,clr)
  })
 }
 function station(a,i){
  let x=center(i),ready=a.state==='ready',busy=a.state==='cook',burn=a.state==='burn',fresh=ready&&a.t<perfect(),wanted=!!target(i);
  let color=burn?red:ready?'#008357':busy?'#91462f':wanted?'#cf3739':'#665565';
  at(x,302,0,()=>{
   box(-145,8,290,215,24,'#5c3638');
   box(-145,0,290,215,24,G(0,215,'#fffcda','#f7d495'),fresh?yellow:ready?'#7dff91':'#fffbe4',fresh?5:4);
   box(-126,9,38,35,10,ink);T(i+1,-107,28,24,cream);
   T(items[i],0,28,26,ink);
   if(wanted){
    let count=tickets.filter(t=>t&&t.need.includes(i)).length;
    D(108,26,18,red);T('×'+count,108,27,20,cream)
   }
   food(i,0,98+(busy?Math.sin(time*26)*2:0),ready?1.16+Math.sin(time*10)*.045:1.03,burn);
   // Animated sizzling steam wisps rising off griddles & coffee
   if(ready||busy||burn){
    c.save();c.lineCap='round';
    for(let j=0;j<4;j++){
     const p=(time*(burn?.85:1.15)+j*.25)%1,bx=(j-1.5)*28,by=92-p*56;
     const a0=Math.sin(p*Math.PI)*(burn?.62:fresh?.78:.58);
     c.strokeStyle=burn?'rgba(58,40,38,'+a0+')':fresh?'rgba(255,252,230,'+a0+')':'rgba(255,255,255,'+a0+')';
     c.lineWidth=burn?6+p*7:4.5-p*2.2;
     c.beginPath();c.moveTo(bx+Math.sin(time*5+j)*4,by+14);
     c.quadraticCurveTo(bx+Math.sin(time*6+j+2)*11,by,bx-Math.sin(time*5+j)*6,by-14);
     c.stroke()
    }
    if((busy||ready)&&i>0){
     for(let j=0;j<4;j++){
      const sp=(time*3.2+j*.37+i)%1,sx=Math.sin(j*4.1+i)*52,sy=114-sp*28;
      c.globalAlpha=(1-sp)*.85;
      D(sx,sy,2.4*(1-sp)+.8,j%2?'#fff6b0':'#ffae2b')
     }
    }
    c.restore()
   }
   let label=burn?'Clear burnt':ready?(wanted?(fresh?'Serve  +85':'Serve  +50'):'No order'):busy?(i?'Cooking':'Brewing')+'  '+(speed(i)-a.t).toFixed(1)+'s':(i?'Cook':'Brew')+'   '+speed(i).toFixed(1)+'s';
   box(-131,156,262,47,14,color);
   if(busy||ready){
    let f=busy?a.t/speed(i):1-a.t/limit();
    const fillW=262*clamp(f,0,1);
    box(-131,156,fillW,47,Math.min(14,fillW*.5),busy?'#c75f08':fresh?'#00a65e':'#e04824');
    // Subtle shimmering sweep on active cook/serve bar
    if(fillW>18){
     c.save();c.beginPath();c.roundRect(-131,156,fillW,47,14);c.clip();
     const gx=-160+((time*220+i*85)%340);
     P('rgba(255,255,255,0.22)',gx,156,gx+26,156,gx+8,203,gx-18,203);
     c.restore()
    }
   }
   // Glowing golden perfection-zone glint bar while fresh
   if(fresh){
    const pf=clamp(1-a.t/perfect(),0,1),pw=248*pf;
    box(-124,144,248,9,4.5,'#5e3a10');
    if(pw>4){
     c.save();c.shadowColor='#ffd84d';c.shadowBlur=10;
     box(-124,144,pw,9,4.5,G(144,153,'#fffbd1','#ffd23f','#e38a00'));
     c.restore();
     c.save();c.beginPath();c.roundRect(-124,144,pw,9,4.5);c.clip();
     const gl=-150+((time*270+i*90)%320);
     P('rgba(255,255,255,0.85)',gl,143,gl+18,143,gl+8,154,gl-10,154);
     c.restore();
     const tx=-124+pw,ty=148.5;
     L('#fff',2,tx-6,ty,tx+6,ty);L('#fff',2,tx,ty-6,tx,ty+6)
    }
   }
   T(label,0,181,25,'#fff')
  })
 }
 function drawMoodBubbles(){
  for(const m of moodBubbles){
   const p=m.t/m.dur,a=p<.18?p/.18:clamp(1-(p-.65)/.35,0,1);
   const y=m.y-p*34,sc=.75+.25*Math.min(1,p*5);
   at(m.x,y,0,()=>{
    c.save();c.globalAlpha=a;c.scale(sc,sc);
    const edge=m.kind==='mad'?red:m.kind==='heart'?'#ff5c8a':'#16a34a';
    D(0,0,21,'#fffef5',19,edge,2.5);
    P('#fffef5',-5,16,0,24,7,15);
    if(m.kind==='heart'){
     D(-5,-2,6,'#ff4d79');D(5,-2,6,'#ff4d79');P('#ff4d79',-11,-1,11,-1,0,11);
     D(-6,-4,2,'#ffd1dc')
    }else if(m.kind==='smile'){
     D(0,0,12,'#ffd84d');
     D(-4,-3,2,ink);D(4,-3,2,ink);
     c.beginPath();c.arc(0,1,6,.15*Math.PI,.85*Math.PI);c.strokeStyle=ink;c.lineWidth=2.4;c.stroke()
    }else{
     D(0,0,12,'#ff7a7a');
     L(ink,2.2,-6,-5,-2,-2);L(ink,2.2,6,-5,2,-2);
     c.beginPath();c.arc(0,8,5,1.2*Math.PI,1.8*Math.PI);c.strokeStyle=ink;c.lineWidth=2.2;c.stroke()
    }
    c.restore()
   })
  }
 }
 function draw(){
  c.lineJoin=c.lineCap='round';
  R(0,0,960,540,G(0,300,'#005f61','#32b8ae'));
  for(let y=0;y<300;y+=58)for(let x=0;x<960;x+=58)box(x+1,y+1,55,55,5,'#ffffff13');
  R(0,0,960,66,ink);
  for(let i=0;i<24;i++)box(i*40,54,40,16,[0,0,10,10],i%2?cream:red);
  T('Shift '+shift+' / 5',27,28,25,yellow,'left');
  T('Served  '+served+' / '+quota(),205,28,22,cream,'left');
  if(combo>=3){
   const pulse=.5+.5*Math.sin(time*9),bw=214+rushFlash*16;
   c.save();c.shadowColor='#ff9e2c';c.shadowBlur=10+pulse*8;
   box(508-bw/2,7,bw,40,13,G(7,47,'#ff8a24','#d73d39'),yellow,2.5);
   c.restore();
   T('★ RUSH HOUR ×'+combo+' ★',508,28,17,'#fff9d6')
  }else{
   T('Streak  ×'+combo,508,28,22,cream)
  }
  T(score+' pts',716,28,24,yellow);
  for(let j=0;j<3;j++){
   let x=838+j*40,col=j<lives?'#ff6569':'#80616a';
   D(x-7,23,9,col);D(x+7,23,9,col);P(col,x-15,27,x+15,27,x,43)
  }
  ticketRail();
  R(0,256,960,284,G(256,540,'#eda261','#a95437'));
  for(let j=0;j<6;j++){R(0,260+j*54,960,4,'#7c342d55');R(0,264+j*54,960,2,'#ffcf89')}
  R(0,254,960,38,ink);
  const doubled=tickets.some(t=>t&&!t.exit&&plan(t).fresh);
  const prompt=doubled?'Tap a gold ticket now!   •   Send extras to matching orders':noticeTime>0?notice:
   !stations.some(s=>s.state==='cook')?'Tap a ticket or Q W E to prep   •   Tap a station to cook or serve one':
   'Follow ticket timings   •   Serve all dishes fresh together for doubles';
  T(prompt,480,274,22,doubled||noticeTime>0?yellow:cream);
  tickets.forEach(ticket);stations.forEach(station);
  for(const {x,u,i,p,extra} of flights){
   const xx=x+(u-x)*p,yy=397-224*p-85*Math.sin(p*Math.PI);
   if(extra)D(xx,yy,40,yellow,32);
   food(i,xx,yy,.63-.24*p)
  }
  drawMoodBubbles();
  if(phase==='shop'){
   R(0,0,960,540,'#24152bef');
   T('Shift '+shift+' complete!',480,70,43,yellow);
   T(served+' served   •   '+missed+' missed   •   +'+earnings+' pts'+(lives<3?'   •   +1 heart':''),480,122,24,cream);
   T('Pick an upgrade to start shift '+(shift+1),480,190,27,'#fff');
   ['Turbo range','Heat lamps','Comfy booths'].forEach((v,i)=>{
    const x=center(i);
    box(x-142,230,284,247,22,cream);
    T(v,x,266,27,ink);
    food([2,1,0][i],x,335,1);
    T(['16% less cook time','Stay fresh longer','+2s per order'][i],x,401,21,ink);
    box(x-126,423,252,41,12,teal);T((i+1)+'    Level '+(up[i]+1),x,445,23,cream)
   })
  }
 }
 function key(k){
  if(/^(Digit|Numpad)[123]$/.test(k))use(+k.slice(-1)-1);
  else if(/^Key[QWE]$/.test(k))tray(trayKeys.indexOf(k[3]))
 }
 function pointer(type,x,y){
  if(type!=='down')return;
  if(y>=80&&y<=244&&phase==='play')tray(Math.floor((x-18)/308));
  if(phase==='shop'?y>=230&&y<480:y>=294&&y<534)use(Math.floor((x-18)/308))
 }
 return {update,draw,key,pointer,cancel(){}}
}

// === playminer ===
function playminer(g){
 const {c,R,D,L,P,G,T,at,ax,ay,pi}=spTools(g), gold='#ffcf57', cyan='#68f9ff', red='#ff635d', dark='#101627';
 const W=15,H=44,S=48, rnd=n=>Math.floor(gameRoll()*n);
 const hues=['#111329','#9d5143','#64708e','#ff5724','#ffb925','#45e788','#24dcfb','#fa58c9',gold];
 const prices=[0,0,0,0,15,30,55,95,0], targets=[65,240,560,Infinity], caps=[24,36,52,70];
 hues.push(cyan);
 const cores=[12,26,42].map((y,i)=>({y,x:i===1?10+rnd(4):1+rnd(5),got:false}));
 let map=Array.from({length:H+1},(_,y)=>Array.from({length:W},()=>{
  if(!y)return 0;
  const z=rnd(100),tier=Math.floor(y/13);
  if(z<23)return 4+Math.min(3,tier+(rnd(4)===0?1:0));
  if(z<35)return 2;
  if(z<35+Math.min(12,Math.floor(y/2)))return 3;
  return 1
 }));
 for(let i=0;i<19;i++){
  let x=rnd(12)+1,y=4+rnd(38);
  for(let j=0;j<8;j++){
   map[y][x]=0;x=clamp(x+rnd(3)-1,0,W-1);y=clamp(y+rnd(3)-1,4,H)
  }
 }
 map[1][7]=4;map[2][7]=1;map[2][8]=5;map[3][6]=4;
 // Geothermal seams. Each relay sends a second cross through the vein.
 for(const [row,col,step,count] of [[4,7,3,1],[9,4,3,2],[16,12,-3,3],[22,2,3,3],[30,12,-3,3],[36,1,3,3],[40,12,-3,2]]){
  for(let i=0;i<count;i++){
   const X=col+i*step;
   map[row][X]=9;
   map[row][X-Math.sign(step)]=3;
   map[row+1][X]=i%2?2:3;
   map[row][X+Math.sign(step)]=4+Math.floor(row/13)
  }
 }
 for(const a of cores){
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)map[a.y+i][a.x+j]=i&&j?2:1;
  map[a.y][a.x]=8
 }
 let x=7,y=0,px=x,py=y,cam=-3,clock=0,charge=24,hp=3,bank=0,cargo=0,lv=0,deep=0,trips=0,
  beacon=null,move=null,dir=2,queued=-1,pressed=-1,drag=false,flash=0,notice='',noticeTime=0,ended=false;
 const dx=[0,1,0,-1],dy=[-1,0,1,0],dirs=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA'];
 const recovered=()=>cores.filter(a=>a.got).length;
 const score=()=>g.score(bank+deep*5+recovered()*500);
 const say=(s,t=1.6)=>{notice=s;noticeTime=t};
 let cells=3,waves=[],lock=0;
 // Trace before changing any tiles. Overlapping rays may only hit a cell once.
 function trace(X,Y){
  const nodes=[{X,Y,delay:0}],hits=new Map();
  for(const node of nodes){
   for(let d=0;d<4;d++)for(let j=1;j<=3;j++){
    const a=node.X+dx[d]*j,b=node.Y+dy[d]*j;
    if(a<0||a>=W||b<1||b>H)break;
    const tile=map[b][a],id=b*W+a;
    if(hits.has(id)||!tile||tile===8)continue;
    hits.set(id,{a,b,tile});
    if(tile===9)nodes.push({X:a,Y:b,delay:node.delay+.12})
   }
  }
  return {nodes,hits}
 }
 function pulse(relay=false){
  if(ended||flash>0||lock>0)return;
  if(!relay&&cells<3){say('Drill '+(3-cells)+' more gem'+(cells===2?'':'s')+' to recharge',1.2);return}
  const {nodes,hits}=trace(x,y);
  if(!relay&&!hits.size){say('Aim the cross at rock or lava',1);return}
  if(!relay)cells=0;
  move=null;px=x;py=y;queued=-1;
  waves=nodes.map(n=>({...n,age:-n.delay}));
  lock=.22+nodes[nodes.length-1].delay;
  let frozen=0,haul=0;
  for(const {a,b,tile} of hits.values()){
   if(tile===3){map[b][a]=6;frozen++}
   else {map[b][a]=0;haul+=prices[tile]||0}
   if(tile>=3)g.burst(a*S+24,(b-cam)*S+24,tile===3?cyan:hues[tile],6)
  }
  const links=nodes.length-(relay?0:1);
  if(frozen)g.medal(0);
  if(links>=3)g.medal(1);
  cargo+=haul;
  g.shake(links?5:3);g.fx('boom');
  say([links?links+' relay'+(links>1?'s':''):'Cryo blast',frozen?frozen+' lava frozen':'',haul?'+$'+haul:''].filter(Boolean).join('   •   '));
 }
 function sell(){
  let old=lv;
  bank+=cargo;
  while(bank>=targets[lv])lv++;
  charge=caps[lv];trips++;
  say((cargo?'Sold $'+cargo:'Recharged')+(lv>old?'   •   Drill upgraded to Lv '+(lv+1):'   •   Battery full'));
  cargo=0;score();g.fx('clear')
 }
 function warp(){
  if(ended||flash>.01||lock>0)return;
  if(y){
   beacon={x,y};x=7;y=0;sell()
  }else if(cargo){sell();return}
  else if(beacon){
   ({x,y}=beacon);say('Back at '+y+' m',.85);g.fx('jump')
  }else {say('Drill down to collect gems');return}
  move=null;queued=-1;px=x;py=y;flash=.28;cam=clamp(y-4,-3,H-10.25);
  g.burst(px*S+24,(py-cam)*S+24,cyan,20)
 }
 function start(d){
  const X=x+dx[d],Y=y+dy[d];dir=d;
  if(X<0||X>=W||Y<0||Y>H)return;
  let tile=map[Y][X],cost=tile?(tile===2?5:tile===1?2:3)+Math.floor(Y/15):0;
  if(tile===8){
   let req=cores.findIndex(a=>a.y===Y)+1;
   if(lv<req){say('Core needs drill Lv '+(req+1)+'   •   Sell $'+(targets[req-1]-bank)+' more',1);return}
  }
  if(cost>charge){say('Low power   •   Return to sell & charge',1);return}
  let dur=tile?(.19+cost*.045)/(1+lv*.24):.102;
  move={X,Y,tile,cost,dur,t:0}
 }
 function arrive(){
  let {X,Y,tile,cost}=move,ox=y;move=null;
  x=px=X;y=py=Y;map[y][x]=0;charge-=cost;deep=Math.max(deep,y);
  const u=x*S+24,v=(y-cam)*S+24;
  if(tile)g.burst(u,v,hues[tile],tile<3?7:16);
  if(tile===9){
   pulse(true)
  }else if(tile===8){
   cores.find(a=>a.y===y).got=true;
   g.fx('clear');g.ring?.(u,v,gold,120);g.flash?.(gold,.28);g.chord?.([60,64,67,72,76],.4,'triangle',.3);
   say('Sun core secured!   '+recovered()+' / 3');
   g.shake(5);g.popup(u,v-20,'+500',gold)
  }else if(tile===3){
   hp--;g.shake(7);g.fx('hit');g.flash?.(red,.3);g.ring?.(u,v,red,72);g.popup(u,v-20,'−1 hull',red)
  }else if(tile>=4){
   if(cells<3&&++cells===3){say('Cryo ready   •   X fires the cross',1.2);g.burst(u,v,cyan,14);g.ring?.(u,v,cyan,75);g.chord?.([67,72,76],.2,'triangle',.24)}
   cargo+=prices[tile];g.popup(u,v-20,'+$'+prices[tile],hues[tile]);g.fx('score');g.note?.(60+(tile-4)*4,.12,'triangle',.22)
  }else if(tile)g.fx('click');
  if(!y&&ox)sell();
  score();
  if(hp===0){ended=true;g.over('Hull breached',recovered()+' cores recovered at '+deep+' m')}
  if(recovered()===3){
   ended=true;bank+=cargo;cargo=0;
   g.score(bank+deep*5+1500+hp*200+Math.max(0,1200-trips*100));
   if(hp===3)g.medal(2);
   g.over('Sun restored!',hp+' hull left • '+trips+' surface trips')
  }
 }
 function update(dt){
  if(ended)return;
  clock+=dt;noticeTime-=dt;flash=Math.max(0,flash-dt);
  for(const wave of waves)wave.age+=dt;
  if(waves.length)waves=waves.filter(w=>w.age<.48);
  lock=Math.max(0,lock-dt);
  if(flash>0||lock>0)return;
  if(!move){
   let d=queued>=0?queued:pressed>=0?pressed:ax()?ax()>0?1:3:ay()?ay()>0?2:0:-1;
   queued=-1;if(d>=0)start(d)
  }
  if(move){
   let f=Math.min(1,(move.t+=dt)/move.dur);
   if(move.tile)f=f*f*f;
   px=x+(move.X-x)*f;py=y+(move.Y-y)*f;
   if(move.tile&&gameRoll()<.35)g.burst(px*S+24+dx[dir]*18,(py-cam)*S+24+dy[dir]*18,move.tile===2?'#cbd5e1':move.tile>=4?hues[move.tile]:'#f5b841',2);
   if(f===1)arrive()
  }
  cam+=(clamp(py-4,-3,H-10.25)-cam)*dt*13
 }
 function key(k){
  let i=dirs.indexOf(k);
  if(i>=0)queued=i%4;
  if(k==='KeyX')pulse();
  if(k==='Space'||k==='Enter')warp()
 }
 function cancel(){drag=false;pressed=queued=-1}
 function pointer(t,u,v){
  if(t==='up'||t==='cancel'){drag=false;pressed=-1;return}
  if(t==='down'){
   if(u>=130&&u<=410&&v<68){pulse();return}
   if(u>=720&&v<337){if(v>239)warp();return}
   drag=true
  }
  if(!drag)return;
  const a=u>=720?u-840:u-px*S-24,b=u>=720?v-435:v-(py-cam)*S-24;
  pressed=Math.hypot(a,b)<13?-1:Math.abs(a)>Math.abs(b)?a>0?1:3:b>0?2:0;
  if(t==='down')queued=pressed
 }
 function gem(u,v,t){
  const col=hues[t];
  at(u,v,0,()=>{
   D(0,2,18,'#160e2677',14);
   P(col,-17,-4,-8,-13,8,-13,17,-4,0,15);
   P('#ffffff96',-17,-4,-8,-13,8,-13,0,-4);
   P('#fff9',-8,-13,-4,-4,-17,-4);
   P('#28145466',-17,-4,-5,-4,0,15);
   P('#28145444',0,15,5,-4,17,-4);
   P('#fff6',0,15,0,-4,5,-4);
   if(Math.sin(clock*3+u*.8+v)>0.72){L('#fff',2,7,-16,7,-4);L('#fff',2,1,-10,13,-10)}
  })
 }
 function ground(){
  let top=Math.round(-cam*S),h=top+48;
  R(0,0,720,540,'#14132a');
  if(h>0){
   R(0,0,720,h,G(h-200,h,'#614497','#ff8872','#ffe394'));
   D(548,h-87,50,'#fff4b3');
   for(let i=0;i<2;i++)for(let j=-1;j<8;j++){
    let u=j*105+i*38;
    P(i?'#743b5a':'#c3545e',u-90,h,u,h-65-Math.sin(j*5)*37+i*20,u+106,h)
   }
   for(let j=0;j<2;j++)at(100+j*515,h,0,()=>{
    R(-40,-47,80,47,dark);R(-28,-37,56,37,'#3c344d');
    for(let i=0;i<5;i++)R(-25,-34+i*7,50,3,'#25243b');
    R(-44,-52,88,10,gold);R(17,-101,4,49,dark);
    P('#ff445c',21,-100,58+4*Math.sin(clock*3),-95,21,-84);
    D(-34,-35,3,cyan);D(34,-35,3,cyan)
   });
   R(0,h-5,720,5,'#3e2943')
  }
  const strata=[['#9d5343','#b66949','#f3a862'],['#623960','#764578','#b7709b'],['#274868','#30557c','#5284ab'],['#30234d','#45346b','#775798']];
  for(let j=Math.max(1,Math.floor(cam));j<=Math.min(H,cam+11.25);j++)for(let i=0;i<W;i++){
   let u=i*S,v=top+j*S,t=map[j][i],n=(i*351+j*671+i*j*37)%23;
   if(!t){D(u+8+n,v+8+n,3,'#24233c');continue}
   let a=t===2?['#49536c','#66708a','#94a1b8']:strata[Math.floor(j/13)];
   R(u,v,S,S,'#271b35');rr(c,u+1,v+1,46,46,5,a[n%2]);
   P('#1e173835',u+1,v+36,u+n+11,v+24,u+47,v+18,u+46,v+45,u+2,v+46);
   P(a[2],u+3,v+2,u+45,v+2,u+40,v+5,u+8+n,v+5,u+2,v+9);
   D(u+7+n,v+13+n%7,3,'#0f142737',2);D(u+36-n,v+34,4,'#0f142737',3);
   if(t===2)L('#222841',3,u+20,v+2,u+27,v+16,u+21,v+19,u+26,v+31);
   if(t===3){
    rr(c,u+2,v+2,44,44,5,'#9d132e');
    P('#ff4722',u+5,v+10,u+34,v+5,u+44,v+20,u+38,v+41,u+8,v+39);
    L('#ffb631',5,u+5,v+9,u+25,v+21,u+39,v+12);
    L('#fff68a',3,u+25,v+21,u+18,v+31,u+32,v+44);
    D(u+32,v+28,3+Math.sin(clock*6+n),'#ffe457');
    D(u+24,v+24,26+4*Math.sin(clock*5+n),'rgba(255,104,36,0.14)')
   }else if(t===9){
    at(u+24,v+24,0,()=>{
     D(0,0,21,'#091c37',21,'#259cbc',2);
     D(0,0,14+2*Math.sin(clock*5),'#066590',14,'#87ffff',2);
     for(let i=0;i<4;i++){
      c.rotate(pi/2);P(cyan,-4,-10,0,-22,4,-10);L('#fff',2,0,0,0,-14)
     }
     P('#fff',-8,0,0,-8,8,0,0,8)
    })
   }else if(t===8){
    at(u+24,v+24,clock,()=>{for(let k=0;k<8;k++){c.rotate(pi/4);P(gold,-5,11,0,23,5,11)}});
    D(u+24,v+24,12,'#ffffcb',12,gold,3)
   }else if(t>=4)gem(u+24,v+24,t)
  }
 }
 function beams(){
  c.save();c.beginPath();c.rect(0,0,720,540);c.clip();
  if(cells===3&&!waves.length&&flash<=0){
   // Preview includes secondary blasts, so lining up a cascade is deliberate.
   const {nodes}=trace(x,y);
   for(const n of nodes)at(n.X*S+24,(n.Y-cam)*S+24,0,()=>{
    for(let d=0;d<4;d++){
     c.rotate(pi/2);
     const len=Math.min(3,[W-1-n.X,H-n.Y,n.X,n.Y-1][d])*S;
     if(len<=0||(!n.Y&&d!==1))continue;
     R(-16,-len-16,32,len,'#53edff20');
     L('#8cfaff99',2,-13,-len-8,0,-len-16,13,-len-8);
     for(let i=1;i<5;i++)D(0,-21-(i*26+clock*30)%len,2.5,'#c6ffffbc')
    }
   })
  }
  for(const w of waves)if(w.age>=0)at(w.X*S+24,(w.Y-cam)*S+24,0,()=>{
   const f=w.age/.48,len=Math.min(1,f*3)*158;
   c.globalAlpha=1-f;
   D(0,0,24+78*f,'#65ffff3a',24+78*f,cyan,4);
   for(let d=0;d<4;d++){
    c.rotate(pi/2);
    L(cyan,38*(1-f),0,0,0,-len);
    L('#fff',12*(1-f),0,0,0,-len)
   }
  });
  c.restore()
 }
 function draw(){
  ground();
  let u=px*S+24,v=(py-cam)*S+24;
  let glow=c.createRadialGradient(u,v,25,u,v,450);glow.addColorStop(0,'#ffe59219');glow.addColorStop(1,'#0c07294f');R(0,0,720,540,glow);
  beams();
  if(move&&move.tile){
   let a=move.X*S,b=(move.Y-cam)*S;
   rr(c,a+1,b+1,46,46,5,'#fff2',gold,2);R(a+4,b+40,40*move.t/move.dur,4,gold)
  }
  const drillSpin=move&&move.tile?(clock*34)%4:0;
  at(u+(move&&move.tile?Math.sin(clock*55)*1.8:0),v+Math.sin(clock*6)*1.6,0,()=>{
   at(0,0,dir*pi/2,()=>{
    P(lv>=2?'#99f6ff':'#d8f5ff',-11,-14,0,-35-(move&&move.tile?Math.sin(clock*45)*2.5:0),11,-14);
    for(let i=0;i<3;i++)L(lv>=2?'#0284c7':'#56768f',3,-4-i*3,-27+((i*5+drillSpin)%15),5+i*3,-30+((i*5+drillSpin)%15));
    for(let s of [-10,10])P(cyan,s-5,13,s,25+Math.sin(clock*44)*4,s+5,13)
   });
   rr(c,-21,-18,42,36,10,G(-18,18,'#fff18b','#ffbd14','#ff792d'),dark,3);
   rr(c,-16,-10,32,21,9,dark,'#be631c',2);
   for(let a of [-7,7])rr(c,a-2,-5,5,10,2,cyan);
   R(-6,-16,12,3,'#fff8cd')
  });
  // Right-edge depth altimeter bar inside mine viewport
  rr(c,704,76,8,444,4,'rgba(9,15,30,0.72)','rgba(104,249,255,0.22)',1);
  for(const cr of cores)D(708,76+444*(cr.y/H),4,cr.got?'#45e788':gold);
  D(708,76+444*(py/H),5,cyan);
  if(flash)R(0,0,720,540,'rgba(121,248,255,'+flash*2+')');
  let next=cores.find(a=>!a.got),delta=next?next.x-x:0;
  rr(c,16,14,110,42,13,dark);T(y+' m',71,36,22);
  const ready=cells===3;
  rr(c,138,10,264,50,14,ready?'#123751':dark,ready?cyan:'#50617c',2);
  rr(c,148,19,32,32,8,ready?cyan:'#8aa4bf');
  T('X',164,36,20,dark);
  T(ready?'Cryo blast':'Drill gems',191,36,20,ready?cyan:'#bfdaed','left');
  for(let i=0;i<3;i++)at(324+i*27,35,0,()=>{
   P(i<cells?cyan:'#425470',-10,0,0,-13,10,0,0,13);
   if(i<cells)P('#fff',-7,0,0,-10,0,-2)
  });
  rr(c,414,14,290,42,13,dark);T(next?'☀ '+recovered()+'/3     •     '+next.y+' m   '+(delta===0?'◆':delta>0?delta+' →':'← '+(-delta)):'☀ 3/3',559,36,21,gold);
  let hint=noticeTime>0?notice:!deep?'Dig down   •   Fire X to freeze lava into gems':deep<5&&cells===3?'Hit blue relays to spread the blast':charge<6?'Low battery   •   Space to return':'';
  if(hint){
   const bar=v>422?78:470;
   rr(c,104,bar,512,48,14,'#101627ed','#fff3');T(hint,360,bar+25,20,charge<6?gold:'#fff')
  }
  R(720,0,240,540,G(0,540,'#233049',dark));R(720,0,3,540,'#667897');
  T('$'+bank,742,33,26,gold,'left');T('♥'.repeat(hp),938,33,24,red,'right');
  T('Power',742,76,19,'#fff','left');T(charge+' / '+caps[lv],938,76,18,charge<6?red:cyan,'right');
  rr(c,742,94,196,12,6,'#090f1e');if(charge)rr(c,742,94,196*charge/caps[lv],12,6,charge<6?red:cyan);
  T('Haul',742,136,20,'#fff','left');T('$'+cargo,938,136,22,gold,'right');
  rr(c,738,163,204,76,12,'#131b30','#fff2');
  T('Drill Lv '+(lv+1),840,186,21,cyan);T(lv===3?'Max power':'Upgrade at $'+targets[lv],840,215,18,'#c6d7f5');
  rr(c,738,255,204,70,14,'#b87236');rr(c,738,251,204,69,14,G(251,320,'#ffec97',gold));
  T(y?'Return & sell':cargo?'Sell haul':beacon?'Dive to '+beacon.y+' m':'At surface',840,276,22,dark);
  T('SPACE',840,303,15,'#79451f');
  for(let i=0;i<4;i++)at(840+dx[i]*66,435+dy[i]*66,i*pi/2,()=>{
   rr(c,-31,-31,62,62,15,pressed===i||move&&dir===i?'#077e9b':'#303e58','#62769b',2);
   P('#e3f4ff',0,-17,17,3,7,3,7,15,-7,15,-7,3,-17,3)
  });
  D(840,435,12,'#36465e');D(840,435,6,cyan)
 }
 return {update,draw,key,pointer,cancel}
}
