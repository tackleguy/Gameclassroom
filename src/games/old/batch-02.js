// === chess ===
function chess(g){
  const c=g.ctx,accent='#e6c37a',a=boardArt(c,accent,'#242834');
  const L=248,S=58,mode=g.mode||0;
  let T=38,clock=0;
  const local=mode===3,pointsBySide=[0,0];
  const player=s=>s===1?'Player 1':'Player 2',team=s=>s===1?'White':'Black';
  const rook=[-16,-1,1,16],bishop=[-17,-15,15,17],king=[...rook,...bishop];
  const knight=[-33,-31,-18,-14,14,18,31,33],pieceName=' PNBRQK',value=[0,100,321,335,500,935,0];
  const file=i=>i&7,rank=i=>i>>4,square=i=>'abcdefgh'[file(i)]+(8-rank(i));
  const cx=i=>L+(file(i)+.5)*S,cy=i=>T+(rank(i)+.5)*S;
  const pos={b:new Int8Array(128),w:116,k:4,s:1,rights:15,ep:-1,half:0};
  [4,2,3,5,6,3,2,4].forEach((p,i)=>{
    pos.b[i]=-p;pos.b[16+i]=-1;pos.b[96+i]=1;pos.b[112+i]=p;
  });
  // Build piece-square tables from center distance and pawn advancement, from White's perspective.
  const pst=Array.from({length:7},()=>new Int16Array(128));
  for(let i=0;i<128;i++)if(!(i&8)){
    const x=Math.abs(file(i)-3.5),y=Math.abs(rank(i)-3.5),center=7-x-y;
    pst[1][i]=[0,73,38,22,13,6,1,0][rank(i)]+Math.round((3.5-x)*4);
    pst[2][i]=center*10-33;pst[3][i]=center*5-14;
    pst[4][i]=rank(i)===1?18:3-x;pst[5][i]=center*2-7;
    pst[6][i]=rank(i)===7&&[1,2,6].includes(file(i))?36:rank(i)*8-center*4-54;
  }
  function attacked(b,i,s){
    if(b[i+s*16-1]===s||b[i+s*16+1]===s)return true;
    for(const d of knight)if(b[i+d]===s*2)return true;
    for(const d of king){
      if(b[i+d]===s*6)return true;
      for(let j=i+d;!(j&136);j+=d){
        const p=b[j];
        if(!p)continue;
        if(p===s*5||p===s*(d===1||d===-1||d===16||d===-16?4:3))return true;
        break;
      }
    }
    return false;
  }
  function checked(p){return attacked(p.b,p.s===1?p.w:p.k,-p.s)}
  const cornerRights={0:8,7:4,112:2,119:1};
  function apply(p,m){
    const {i,j,promote}=m,s=p.s,b=p.b.slice(),v=b[i],kind=v*s;
    let {w,k,rights}=p;
    const half=kind===1||b[j]?0:p.half+1;
    b[i]=0;b[j]=promote?promote*s:v;
    if(kind===1&&j===p.ep)b[j+s*16]=0;
    if(kind===6){
      if(s===1){w=j;rights&=12}else{k=j;rights&=3}
      if(Math.abs(j-i)===2){const d=j>i?1:-1;b[i+d]=s*4;b[d===1?i+3:i-4]=0}
    }
    rights&=~(cornerRights[i]|cornerRights[j]);
    return {b,w,k,s:-s,rights,ep:kind===1&&Math.abs(j-i)===32?(i+j)/2:-1,half};
  }
  function legal(p){
    const out=[],{b,s}=p;
    function add(i,j,promote=0){
      const take=Math.abs(b[j])||(j===p.ep&&b[i]===s?1:0);
      const m={i,j,promote,take,priority:value[promote]+(take?value[take]*10-Math.abs(b[i])*10:0)};
      const q=apply(p,m);
      if(!attacked(q.b,s===1?q.w:q.k,-s))out.push(m);
    }
    function pawn(i,j){
      if(rank(j)===0||rank(j)===7){for(const piece of [5,4,3,2])add(i,j,piece)}
      else add(i,j);
    }
    for(let i=0;i<120;i++){
      if(i&8){i+=7;continue}
      const kind=b[i]*s;
      if(kind<=0)continue;
      if(kind===1){
        const j=i-s*16;
        if(!b[j]){
          pawn(i,j);
          if(rank(i)===(s===1?6:1)&&!b[j-s*16])add(i,j-s*16);
        }
        for(const k of [j-1,j+1])if(!(k&136)&&(b[k]*s<0||k===p.ep))pawn(i,k);
      }else{
        const dirs=kind===2?knight:kind===3?bishop:kind===4?rook:king;
        for(const d of dirs){
          for(let j=i+d;!(j&136)&&b[j]*s<=0;j+=d){
            add(i,j);
            if(b[j]||kind===6||kind===2)break;
          }
        }
        if(kind===6&&i===(s===1?116:4)&&(p.rights&(s===1?3:12))&&!checked(p)){
          for(const d of [1,-1]){
            const bit=(d===1?1:2)*(s===1?1:4);
            if(!(p.rights&bit)||b[i+d]||b[i+2*d]||(d<0&&b[i-3]))continue;
            if(b[d>0?i+3:i-4]===4*s&&!attacked(b,i+d,-s))add(i,i+2*d);
          }
        }
      }
    }
    return out;
  }
  function insufficient(p){
    let bishops=0,knights=0;
    for(let i=0;i<120;i++){
      const kind=Math.abs(p.b[i]);
      if(!kind||kind===6)continue;
      if(kind===2)knights++;
      else if(kind===3)bishops|=1<<((file(i)+rank(i))%2);
      else return false;
    }
    return knights===0?bishops!==3:knights===1&&!bishops;
  }
  function signature(p,list){
    return String.fromCharCode(...p.b,p.s,p.rights,list.some(m=>m.j===p.ep&&p.b[m.i]===p.s)?p.ep:-1);
  }
  function evaluate(p){
    let score=0,material=0;
    for(let i=0;i<120;i++)if(p.b[i]){
      const s=Math.sign(p.b[i]),v=Math.abs(p.b[i]);material+=value[v];
      score+=s*(value[v]+pst[v][s===1?i:i^112]);
    }
    if(material<1800){
      const dist=i=>Math.abs(file(i)-3.5)+Math.abs(rank(i)-3.5);
      score+=pst[6][p.k^112]-pst[6][p.w]+(dist(p.k)-dist(p.w))*8;
    }
    return score*p.s;
  }
  // Yield every few dozen positions so the animation loop stays responsive during search.
  let nodes=0;
  function* negamax(p,depth,lo,hi,ply,coach=false,line=null){
    if((++nodes&63)===0)yield;
    const list=legal(p),check=checked(p);
    if(!list.length)return check?-100000+ply:0;
    if(p.half>=100||insufficient(p))return 0;
    if(depth<=0){
      const quick=evaluate(p);
      if((!coach&&mode<2)||depth<=-2)return quick;
      if(!check){
        if(quick>=hi)return quick;
        lo=Math.max(lo,quick);
      }
    }
    list.sort((a,b)=>b.priority-a.priority);
    for(const m of list){
      if(depth<=0&&!check&&!m.take&&!m.promote)continue;
      const score=-(yield* negamax(apply(p,m),depth-1,-hi,-lo,ply+1,coach));
      if(score>=hi)return score;
      if(score>lo){lo=score;if(line)line.reply=m}
    }
    return lo;
  }
  function* choose(coach=false){
    nodes=0;
    let best=-Infinity,choice=null;
    const candidates=available.map(m=>({m,order:m.priority+gameRoll()})).sort((a,b)=>b.order-a.order);
    for(const {m} of candidates){
      const line=coach?{m}:null;
      const evalScore=-(yield* negamax(apply(state,m),coach?2:mode,-Infinity,-best,1,coach,line));
      const score=evalScore+(!coach&&mode===0?gameRoll()*138:0);
      if(score>best){best=score;choice=coach?line:m}
    }
    return choice;
  }
  let state=pos,available=legal(state),check=false,active=-1,promotion=null,previous=null,motion=null,drag=null;
  let enemy=null,thinking=0,finished='',reason='',delay=0,points=0,hover=-1,promoHover=-1;
  const record=[],seen=new Map([[signature(state,available),1]]);
  function notation(m,p=state,list=available){
    const {i,j,promote,take}=m,kind=Math.abs(p.b[i]);
    if(kind===6&&Math.abs(j-i)===2)return j>i?'O-O':'O-O-O';
    let text=kind===1?(take?square(i)[0]:''):pieceName[kind];
    if(kind!==1){
      const others=list.filter(q=>q.i!==i&&q.j===j&&p.b[i]===p.b[q.i]);
      if(others.length){
        if(!others.some(q=>file(q.i)===file(i)))text+=square(i)[0];
        else if(!others.some(q=>rank(q.i)===rank(i)))text+=square(i)[1];
        else text+=square(i);
      }
    }
    return text+(take?'x':'')+square(j)+(promote?'='+pieceName[promote]:'');
  }
  const history=[],mint='#5eead4',SLIDE=.12;
  let search=null,hint=null,cursor=100,focused=false,pick=0;
  // Compute captured pieces relative to starting material for the silhouette trays.
  function capturedLists(){
    const start=[0,8,2,2,2,1],onW=[0,0,0,0,0,0],onB=[0,0,0,0,0,0];
    for(let i=0;i<120;i++){
      if(i&8)continue;
      const v=state.b[i],k=Math.abs(v);
      if(k>=1&&k<=5){if(v>0)onW[k]++;else onB[k]++}
    }
    const byWhite=[],byBlack=[];
    for(const k of [5,4,3,2,1]){
      for(let n=0;n<Math.max(0,start[k]-onB[k]);n++)byWhite.push(-k);
      for(let n=0;n<Math.max(0,start[k]-onW[k]);n++)byBlack.push(k);
    }
    return {byWhite,byBlack};
  }
  function makeMotion(m){
    const movingPiece=m.promote?m.promote*state.s:state.b[m.i];
    const kind=Math.abs(state.b[m.i]);
    let castlingRook=null;
    if(kind===6&&Math.abs(m.j-m.i)===2){
      const d=m.j>m.i?1:-1;
      castlingRook={i:d===1?m.i+3:m.i-4,j:m.i+d,piece:state.s*4};
    }
    return {...m,t:0,piece:movingPiece,rook:castlingRook};
  }
  function promoBox(){
    const targetSq=promotion?promotion[0].j:0;
    const bx=clamp(cx(targetSq)-166,L+6,L+S*8-338);
    const by=clamp(cy(targetSq)<T+S*4?cy(targetSq)+34:cy(targetSq)-174,T+12,T+S*8-156);
    return {x:bx,y:by,w:332,h:146};
  }
  // These studies use the match rules. A move succeeds if it forces mate
  // against every legal defense, including alternate promotions.
  const studies=[
    ['Back rank','Kg1 Re1 kg8 pf7 pg7 ph7','The pawns block','all three exits.'],
    ['Royal escort','Kf6 Qe7 kh8','The king guards','the queen up close.'],
    ['Crossfire','Kg1 Qh5 Bd3 kg8 rf8 pf7 pg7 ph7','The bishop guards','the queen on h7.'],
    ['Small but mighty','Kf7 Pg6 kh8 ph7','A pawn can mate','with king support.'],
    ['No room','Kc1 Nh6 kh8 rg8 pg7 ph7','A knight jumps','over the blockade.'],
    ['New arrival','Kf6 Pg7 kh6 Ra5 Bd3','Only a new knight','can check on g8.'],
    ['Rook ladder','kg8 Kb5 Rd4 Rf3 rf8','One rook cuts off','the other file.'],
    ['Interception','kh8 Kf7 Ng7 Rf3 rc6','Take the rook that','blocks your check.'],
    ['Two diagonals','kg8 Kc6 Qe4 Ba7','The queen traps,','the bishop mates.'],
    ['Quiet move','kh6 Kd3 Rf3 Rf7','Give the king only','one way to go.'],
    ['Promotion race','ke8 Kb5 Qd6 Pe7','The queen protects','the new arrival.'],
    ['Decoy','Kg1 Qd5 Nh6 kh8 rf8 pg7 ph7','The rook now traps','its own king.']
  ];
  const solved=new Set(),attempts=studies.map(()=>0);
  let lab=null,home=null,lesson=0;
  function loadStudy(n){
    lesson=n%studies.length;
    const b=new Int8Array(128);let w,k;
    for(const token of studies[lesson][1].split(' ')){
      const [v,x,y]=token,i=x.charCodeAt(0)-97+16*(8-y);
      b[i]=pieceName.indexOf(v.toUpperCase())*(v===v.toUpperCase()?1:-1);
      if(v==='K')w=i;if(v==='k')k=i;
    }
    state={b,w,k,s:1,rights:0,ep:-1,half:0};
    available=legal(state);check=checked(state);
    lab={left:lesson<6?1:2,line:[],used:false,done:false,wait:0,miss:''};
    active=hover=-1;cursor=68;pick=0;promoHover=-1;previous=hint=motion=drag=promotion=null;
  }
  function tactics(){
    if(local||enemy||finished)return;
    if(lab){
      ({state,available,check,previous,active,cursor,focused,hint,search}=home);
      home=lab=motion=promotion=drag=null;hover=-1;
    }else{
      home={state,available,check,previous,active,cursor,focused,hint,search};
      search=null;loadStudy(lesson);
    }
    g.fx('click');
  }
  function isMate(p){return checked(p)&&!legal(p).length}
  function defense(p,replies,left){
    if(left===1)return replies[0];
    return replies.find(r=>{
      const q=apply(p,r);
      return !legal(q).some(m=>isMate(apply(q,m)));
    });
  }
  function studyHint(){
    if(lab.wait||lab.done)return;
    if(hint){hint=null;return}
    lab.used=true;lab.miss='';
    const m=available.find(m=>{
      const q=apply(state,m),rs=legal(q);
      return rs.length?!defense(q,rs,lab.left):checked(q);
    });
    hint=advice({m});active=-1;cursor=m.i;g.fx('click');
  }
  function studyStep(m){
    const label=notation(m);
    motion=makeMotion(m);previous=m;
    state=apply(state,m);available=legal(state);check=checked(state);
    return label+(check?(available.length?'+':'#'):'');
  }
  function studyPlay(m){
    const before={state,available,check,previous};
    hint=drag=promotion=null;active=hover=-1;cursor=m.j;
    const label=studyStep(m);
    lab.miss='';
    if(check&&!available.length){
      lab.done=true;lab.line.push(label);solved.add(lesson);
      if(lesson>=6&&!lab.used)g.medal(1);
      g.burst(cx(m.j),cy(m.j),mint,20);g.ring?.(cx(m.j),cy(m.j),mint,76);
      g.note?.(72,.18,'triangle',.28);g.fx('score');return;
    }
    const refute=defense(state,available,lab.left);
    if(refute||!available.length){
      // Animate a real escape, then restore just the failed ply.
      lab.restore=before;lab.miss=label+(refute?'  … '+notation(refute):'  ·  Stalemate');
      lab.reply=refute;lab.wait=.52;g.fx('hit');
    }else{
      lab.line.push(label);lab.left--;
      lab.reply=available[attempts[lesson]++%available.length];lab.wait=.52;g.fx('score');
    }
  }
  function studyUpdate(dt){
    if(!lab.wait||(lab.wait-=dt)>0)return;
    lab.wait=0;
    if(lab.reply){
      const label=studyStep(lab.reply);lab.reply=null;
      if(!lab.restore){lab.line.push(label);g.fx('click');return}
      lab.wait=.82;g.fx('hit');return;
    }
    ({state,available,check,previous}=lab.restore);
    lab.restore=null;motion=null;
  }
  function studyControls(){
    const compact=g.compact;
    return ['Game',hint?'Hide':'Hint','Reset','Next'].map((text,i)=>({
      text,x:compact?[216,288,603,675][i]:750+i%2*90,
      y:compact?3:i<2?392:448,w:compact?68:82,h:44,
      disabled:i===1&&!!(lab.wait||lab.done),on:i===1&&!!hint||i===3&&lab.done,
      fn:[tactics,studyHint,()=>loadStudy(lesson),()=>loadStudy(lesson+1)][i]
    }));
  }
  function studyPanel(){
    const [title,,explain,why]=studies[lesson],num=(lesson+1)+' / '+studies.length;
    const color=lab.done?mint:lab.miss?'#ffab83':accent;
    const status=lab.done?'Checkmate!':lab.miss?(lab.wait?'Watch Black':'Try again'):lab.wait?'Black replies':'Mate in '+lab.left;
    const line=lab.miss||hint?.move||lab.line.join('  ')||title;
    if(g.compact){
      txt(c,num+'   ·   '+status,480,14,17,color);
      txt(c,lab.done?line+'  ›':line,480,35,16,a.ink);
      return;
    }
    rr(c,30,34,176,472,14,'#161922f2','#ffffff1c',1.4);a.label('TACTICS',118,68);
    rr(c,85,100,66,66,14,'#b58863','#f0d9b555',1.5);piece(6,118,136,1.1);
    txt(c,num,118,204,22,accent);txt(c,'Select a puzzle',118,238,15,a.ink);
    for(let i=0;i<studies.length;i++){
      const x=55+i%3*45,y=276+Math.floor(i/3)*42;
      rr(c,x,y,36,32,8,solved.has(i)?'#17473c':'#232836',i===lesson?accent:null,2);
      txt(c,i+1,x+18,y+17,15,solved.has(i)?mint:a.ink);
    }
    txt(c,solved.size+' / '+studies.length+' solved',118,472,15,mint);
    rr(c,738,34,194,472,14,'#161922f2','#ffffff1c',1.4);a.label(lab.done?'SOLVED':lab.wait?'DEFENSE':'WHITE TO PLAY',835,68);
    txt(c,status,835,120,22,color);
    rr(c,748,149,174,56,10,'#212633','#ffffff18',1);
    txt(c,line,835,177,line.length>16?14:16,a.ink);
    const notes=lab.done?[explain,why]:lab.miss.includes('Stalemate')?['Black has no moves','but is not in check.']:lab.miss?['Black can escape.','Try another move.']:hint?[hint.why,'Follow the arrow.']:['Test a move to','see the reply.'];
    notes.forEach((t,i)=>txt(c,t,835,248+25*i,15,color));
    txt(c,lab.done?'Enter for next':'Game resumes',835,329,14,a.muted);txt(c,lab.done?'puzzle':'your match',835,350,14,a.muted);
  }
  // Test a legal recapture on the actual resulting board, so a pinned
  // defender never creates a false warning. Include en passant captures.
  const danger=new WeakMap();
  function exposed(m){
    if(!danger.has(m)){
      const q=apply(state,m);
      danger.set(m,legal(q).some(r=>r.take&&(r.j===m.j||r.j===q.ep&&q.b[r.i]===q.s)));
    }
    return danger.get(m);
  }
  function undo(){
    if(lab)return loadStudy(lesson);
    if(!history.length||finished)return;
    // Discard the abandoned line from the threefold-repetition counts.
    do{
      const sig=signature(state,available),n=seen.get(sig)-1;
      if(n)seen.set(sig,n);else seen.delete(sig);
      const snap=history.pop();
      state=snap.state;previous=snap.previous;points=snap.points;
      pointsBySide[0]=snap.white;pointsBySide[1]=snap.black;
      record.pop();available=legal(state);cursor=snap.from;
    }while(!local&&state.s<0);
    check=checked(state);enemy=motion=drag=promotion=search=hint=null;
    active=hover=-1;g.score(points);g.fx('click');
  }
  function advice({m,reply}){
    const next=apply(state,m),list=legal(next),threat=checked(next);
    const kind=Math.abs(state.b[m.i]),castle=kind===6&&Math.abs(m.j-m.i)===2;
    const names=['','pawn','knight','bishop','rook','queen','king'];
    const why=!list.length?(threat?'Checkmate':'Stalemate'):
      m.promote?'Promote to '+names[m.promote]:
      castle?'Castle to shelter king':
      m.take?(kind===1&&m.j===state.ep?'En passant':'Take the '+names[m.take]):
      check?'Escape check':threat?'Give check':
      (kind===2||kind===3)&&rank(m.i)===7?'Develop '+names[kind]:
      [51,52,67,68].includes(m.j)?'Occupy the center':
      attacked(state.b,m.i,-1)&&!attacked(next.b,m.j,-1)?'Escape attack':
      'Reposition '+names[kind];
    const move=notation(m)+(threat?(list.length?'+':'#'):'');
    return {m,why,move,reply:reply?notation(reply,next,list)+(checked(apply(next,reply))?'+':''):''};
  }
  function requestHint(){
    if(lab)return studyHint();
    if(local||enemy||finished)return;
    if(hint||search)hint=search=null;
    else search=choose(true);
    g.fx('click');
  }
  function controls(){
    if(lab)return studyControls();
    const compact=g.compact;
    return [
      ...local?[]:[{x:compact?222:748,w:compact?100:83,text:hint||search?'Hide':'Hint',on:!!(hint||search),disabled:!!enemy,fn:requestHint}],
      {x:compact?638:local?748:839,w:compact?100:local?174:83,text:'Undo',disabled:!history.length,fn:undo}
    ].map((b,i)=>({...b,x:compact&&!local?[218,664][i]:b.x,w:compact&&!local?78:b.w,y:compact?3:452,h:42}))
    .concat(local?[]:[{x:compact?302:748,w:compact?84:174,y:compact?3:332,h:38,text:'Tactics',disabled:!!enemy,fn:tactics}]);
  }
  function play(m){
    if(lab)return studyPlay(m);
    if(!local&&state.s===1&&state.b[m.i]===6&&Math.abs(m.j-m.i)===2)g.medal(0);
    history.push({state,previous,points,white:pointsBySide[0],black:pointsBySide[1],from:m.i});
    hint=search=null;pick=0;promoHover=-1;
    if(local||state.s===1)cursor=m.j;
    const label=notation(m);
    if(local){
      pointsBySide[state.s===1?0:1]+=Math.round(value[m.take]/10);
      points=Math.max(...pointsBySide);
    }else if(state.s===1)points+=Math.round(value[m.take]/10);
    motion=makeMotion(m);previous=m;active=-1;drag=null;promotion=null;
    state=apply(state,m);available=legal(state);check=checked(state);
    const sig=signature(state,available),count=(seen.get(sig)||0)+1;seen.set(sig,count);
    record.push(label+(check?(available.length?'+':'#'):''));
    if(!available.length){
      if(check){
        finished=local?player(-state.s)+' wins!':state.s<0?'You win':'Black wins';
        reason=(local?team(-state.s)+' · ':'')+'Checkmate';
        if(local)points+=500;
        else if(state.s<0){g.medal(2);points+=500*(mode+1)}
        const kingSq=state.s===1?state.w:state.k;
        g.ring?.(cx(kingSq),cy(kingSq),'#ff4d6d',92);g.flash?.('#f5d57a',.22);
        g.note?.(76,.26,'triangle',.28);g.note?.(64,.26,'triangle',.22);
      }else{finished='Draw';reason='Stalemate'}
    }else if(insufficient(state)||count>=3||state.half>=100){
      finished='Draw';reason=count>=3?'Threefold repetition':state.half>=100?'Fifty-move rule':'Insufficient material';
    }
    g.score(points);g.fx(check?'score':m.take?'hit':'click');
    if(check&&available.length){
      const kingSq=state.s===1?state.w:state.k;
      g.ring?.(cx(kingSq),cy(kingSq),'#ff3b5c',62);g.note?.(69,.14,'triangle',.22);
    }else if(m.take){
      g.note?.(48,.09,'triangle',.2);g.burst(cx(m.j),cy(m.j),'#f0d9b5',8);
    }else g.note?.(55,.06,'sine',.14);
    if(finished)delay=1.1;
    else if(!local&&state.s<0){enemy=choose();thinking=0}
  }
  function update(dt){
    clock+=dt;
    if(motion&&(motion.t+=dt)>=SLIDE)motion=null;
    if(lab)return studyUpdate(dt);
    if(finished){
      if(delay>0&&(delay-=dt)<=0)g.over(finished,reason+'  ·  '+Math.ceil(record.length/2)+' moves');
      return;
    }
    if(search){
      const until=performance.now()+3;
      while(search&&performance.now()<until){
        const step=search.next();
        if(step.done){hint=advice(step.value);search=null}
      }
    }
    if(enemy){
      thinking+=dt;
      const until=performance.now()+4;
      while(!enemy.done&&performance.now()<until){
        const result=enemy.next();
        if(result.done){enemy.done=true;enemy.move=result.value}
      }
      if(enemy.done&&thinking>.42){const m=enemy.move;enemy=null;play(m)}
    }
  }
  function tryMove(index){
    const options=available.filter(m=>m.i===active&&m.j===index);
    if(!options.length)return false;
    if(options.length===1)play(options[0]);
    else {promotion=options;pick=0;promoHover=-1;g.note?.(64,.1,'sine',.16)}
    return true;
  }
  function key(k){
    if(finished||drag)return;
    const confirm=k==='Enter'||k==='Space';
    if(promotion){
      if(k==='ArrowRight'||k==='ArrowLeft')pick=(pick+(k==='ArrowLeft'?3:1))%4;
      if(confirm)play(promotion[pick]);
      else if(/^Digit[1-4]$/.test(k))play(promotion[+k[5]-1]);
      else if(k==='Backspace')promotion=null;
      return;
    }
    if(k==='KeyT')return tactics();
    if(lab&&(k==='KeyN'||lab.done&&confirm))return loadStudy(lesson+1);
    if(k==='KeyU')return undo();
    if(lab&&(lab.wait||lab.done))return;
    if(k==='KeyH')return requestHint();
    if(enemy)return;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-16,ArrowDown:16}[k];
    if(delta){
      focused=true;hover=-1;
      if(!((cursor+delta)&136))cursor+=delta;
    }else if(confirm){
      focused=true;
      if(active>=0&&tryMove(cursor))return;
      active=cursor!==active&&state.b[cursor]*state.s>0?cursor:-1;
    }else if(k==='Backspace')active=-1;
  }
  function pointer(type,x,y,button){
    if(finished||button===2)return;
    if(type==='down'){
      focused=false;
      if(lab&&!g.compact&&!promotion){
        for(let i=0;i<studies.length;i++){
          if(a.inside(x,y,51+i%3*45,272+Math.floor(i/3)*42,44,40)){
            loadStudy(i);g.fx('click');return;
          }
        }
      }
      if(!promotion)for(const b of controls())if(a.inside(x,y,b.x,b.y,b.w,b.h)){
        if(!b.disabled)b.fn();
        return;
      }
    }
    if(enemy||lab&&(lab.wait||lab.done))return;
    if(promotion){
      const pb=promoBox(),col=Math.floor((x-(pb.x+16))/76);
      const inRow=col>=0&&col<4&&y>=pb.y+46&&y<pb.y+128;
      promoHover=inRow?col:-1;
      if(type!=='down')return;
      if(inRow)play(promotion[col]);
      else promotion=null;
      return;
    }
    const index=a.inside(x,y,L,T,S*8,S*8)?Math.floor((x-L)/S)+Math.floor((y-T)/S)*16:-1;
    hover=index;if(type==='down'&&index>=0)cursor=index;
    if(type==='down'){
      if(active>=0&&tryMove(index))return;
      if(index>=0&&state.b[index]*state.s>0){
        drag={x,y,deselect:active===index,moved:false};active=index;
      }else active=-1;
    }else if(type==='move'&&drag){
      drag.x=x;drag.y=y;if(index!==active)drag.moved=true;
    }else if(type==='up'&&drag){
      const deselect=drag.deselect;drag=null;
      if(index!==active)tryMove(index);
      else if(deselect)active=-1;
    }
  }
  // Hand-drawn, scalable pieces keep the chessboard independent of system fonts.
  const paths=[
    null,
    'M-12 14 Q-6 6 -6 0 A9 9 0 1 1 6 0 Q6 6 12 14Z',
    'M-14 14 Q-12 7 0 -1 L-3 -4 L-13 2 L-18 -3 L-8 -16 L-8 -21 L-1 -17 C14 -18 15 0 14 14Z',
    'M-12 14 Q-9 9 -5 6 C-16 -3 -7 -11 0 -20 C7 -11 16 -3 5 6 Q9 9 12 14Z',
    'M-13 14 L-10 8 L-10 -6 L-15 -10 V-19 H-8 V-13 H-4 V-19 H4 V-13 H8 V-19 H15 V-10 L10 -6 V8 L13 14Z',
    'M-13 14 L-10 8 L-17 -14 L-7 -5 L0 -18 L7 -5 L17 -14 L10 8 L13 14Z',
    'M-12 14 L-10 8 C-25 -10 -11 -16 -2 -7 L-2 -14 H-7 V-18 H-2 V-23 H2 V-18 H7 V-14 H2 V-7 C11 -16 25 -10 10 8 L12 14Z'
  ].map(path=>path&&new Path2D(path));
  function piece(v,x,y,z=1,lifted=false){
    const light=v>0,kind=Math.abs(v);
    c.save();c.translate(x,y);c.scale(z,z);
    c.beginPath();c.ellipse(0,lifted?20:17,15,lifted?5:3.8,0,0,Math.PI*2);
    c.fillStyle=lifted?'rgba(0,0,0,0.34)':'rgba(18,12,8,0.28)';c.fill();
    const fill=c.createLinearGradient(-12,-20,12,18);
    if(light){fill.addColorStop(0,'#fffdf7');fill.addColorStop(1,'#e9decb')}
    else{fill.addColorStop(0,'#373d4c');fill.addColorStop(1,'#141720')}
    c.fillStyle=fill;c.strokeStyle=light?'#2b2119':'#090b10';c.lineWidth=1.65;
    c.lineJoin='round';c.fill(paths[kind]);c.stroke(paths[kind]);
    rr(c,-16,12,32,6,2.5,fill,c.strokeStyle,1.5);
    const detail=light?'#5a4a3c':'#9aa8bf';
    if(kind===5)for(const [xx,yy] of [[-17,-14],[0,-18],[17,-14]]){
      c.beginPath();c.arc(xx,yy,2.65,0,Math.PI*2);c.fill();c.stroke();
    }
    c.strokeStyle=detail;c.fillStyle=detail;c.lineCap='round';c.lineWidth=1.9;
    if(kind===2){c.beginPath();c.arc(-5,-10,1.9,0,Math.PI*2);c.fill()}
    if(kind===3){c.beginPath();c.moveTo(6,-12);c.lineTo(0,-4);c.stroke()}
    if(kind>=3){c.beginPath();c.moveTo(-8,7);c.lineTo(8,7);c.stroke()}
    c.restore();
  }
  function drawCapturedTray(list,x,y,w,adv){
    const step=Math.min(13.5,list.length>1?(w-38)/(list.length-1):14);
    const startX=x+12;
    list.forEach((v,i)=>piece(v,startX+i*step,y,.39));
    if(adv>0){
      const bx=x+w-22;
      rr(c,bx-16,y-10,32,20,6,'#1f4d3f','#5eead466',1);
      txt(c,'+'+adv,bx,y+1,12,mint);
    }
  }
  function draw(){
    T=g.compact?56:38;
    // Slate tournament backdrop with subtle warm radial studio light.
    const bg=c.createRadialGradient(480,260,30,480,270,620);
    bg.addColorStop(0,'#252936');bg.addColorStop(.55,'#151822');bg.addColorStop(1,'#0c0e14');
    c.fillStyle=bg;c.fillRect(0,0,960,540);
    // Warm tournament walnut outer board bevel + brass hairline inlay.
    rr(c,L-15,T-15,S*8+30,S*8+30,12,'rgba(0,0,0,0.45)');
    const wood=c.createLinearGradient(L-14,T-14,L+S*8+14,T+S*8+14);
    wood.addColorStop(0,'#6a462b');wood.addColorStop(.5,'#4a2f1d');wood.addColorStop(1,'#2d1b10');
    rr(c,L-13,T-13,S*8+26,S*8+26,10,wood,'#8b5e3c',1.6);
    rr(c,L-3,T-3,S*8+6,S*8+6,3,'#24150c','#d4a86255',1.2);
    const kingInCheck=check?(state.s===1?state.w:state.k):-1;
    for(let i=0;i<120;i++){
      if(i&8)continue;
      const x=cx(i),y=cy(i),dark=(rank(i)+file(i))%2===1;
      const sx=x-S/2,sy=y-S/2;
      c.fillStyle=dark?'#b58863':'#f0d9b5';
      c.fillRect(sx,sy,S,S);
      // Subtle woodgrain sheen lines on dark walnut squares.
      if(dark){
        c.fillStyle='rgba(48,26,12,0.06)';
        c.fillRect(sx,sy+10,S,2);c.fillRect(sx,sy+31,S,2);c.fillRect(sx,sy+48,S,2);
      }
      // Classic Chess.com/Lichess warm yellow last-move square tint.
      if(previous&&(i===previous.i||i===previous.j)){
        c.fillStyle=dark?'rgba(218,195,52,0.58)':'rgba(246,238,104,0.62)';
        c.fillRect(sx,sy,S,S);
      }
      if(active===i){
        c.fillStyle='rgba(247,214,76,0.68)';
        c.fillRect(sx,sy,S,S);
        c.strokeStyle='rgba(120,86,18,0.45)';c.lineWidth=2;c.strokeRect(sx+1,sy+1,S-2,S-2);
      }
      // Pulsing crimson radial glow on King in Check.
      if(i===kingInCheck){
        const pulse=.68+.32*Math.sin(clock*8);
        const cg=c.createRadialGradient(x,y,4,x,y,S*.66);
        cg.addColorStop(0,`rgba(255,34,64,${(.88*pulse).toFixed(2)})`);
        cg.addColorStop(.58,`rgba(220,16,48,${(.56*pulse).toFixed(2)})`);
        cg.addColorStop(1,'rgba(200,0,30,0)');
        c.fillStyle=cg;c.fillRect(sx,sy,S,S);
        c.strokeStyle=`rgba(255,96,118,${(.75*pulse).toFixed(2)})`;
        c.lineWidth=2.5;c.strokeRect(sx+1.5,sy+1.5,S-3,S-3);
      }
      if(i===hover&&!enemy&&!finished){c.fillStyle='rgba(255,255,255,0.16)';c.fillRect(sx,sy,S,S)}
      // Crisp inside-corner Lichess/Chess.com coordinates.
      const coordCol=dark?'#f0d9b5d0':'#946b49d8';
      if(file(i)===0)txt(c,8-rank(i),sx+7,sy+10,11,coordCol,'center',700);
      if(rank(i)===7)txt(c,square(i)[0],sx+S-7,sy+S-9,11,coordCol,'center',700);
      const hiddenMoving=motion&&(i===motion.j||(motion.rook&&i===motion.rook.j));
      if(state.b[i]&&!hiddenMoving&&!(drag&&drag.moved&&i===active))piece(state.b[i],x,y);
    }
    // Legal move center dots & capture corner rings.
    if(active>=0)for(const m of available)if(m.i===active&&(!m.promote||m.promote===5)){
      const risk=!lab&&exposed(m),mx=cx(m.j),my=cy(m.j);
      if(m.take){
        // Capture corner ring + corner brackets
        c.save();
        c.beginPath();c.arc(mx,my,24.5,0,Math.PI*2);
        c.strokeStyle=risk?'rgba(234,116,24,0.88)':'rgba(24,38,28,0.38)';
        c.lineWidth=4.8;c.stroke();
        const hs=S/2,tri=11;
        c.fillStyle=risk?'rgba(245,158,11,0.72)':'rgba(24,38,28,0.34)';
        for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          c.beginPath();c.moveTo(mx+dx*hs,my+dy*hs);
          c.lineTo(mx+dx*(hs-tri),my+dy*hs);c.lineTo(mx+dx*hs,my+dy*(hs-tri));c.closePath();c.fill();
        }
        if(risk)rr(c,mx-7,my-27,14,6,3,'#fbbf24','#7c2d12',1);
        c.restore();
      }else{
        c.beginPath();c.arc(mx,my,8.5,0,Math.PI*2);
        c.fillStyle=risk?'rgba(245,158,11,0.82)':'rgba(24,36,28,0.28)';
        c.fill();
        if(risk){
          c.strokeStyle='#7c2d12';c.lineWidth=1.6;c.stroke();
          rr(c,mx-7,my-26,14,6,3,'#fbbf24','#7c2d12',1);
        }
      }
    }
    if(hint&&!drag&&(active<0||active===hint.m.i)){
      const {i,j}=hint.m,x=cx(i),y=cy(i),dx=cx(j)-x,dy=cy(j)-y;
      c.save();c.translate(x,y);
      rr(c,-27,-27,54,54,7,null,'#07564e',4);
      rr(c,-26,-26,52,52,6,null,mint,2);
      c.rotate(Math.atan2(dy,dx));
      const end=Math.hypot(dx,dy)-(state.b[j]?18:5);
      c.beginPath();c.moveTo(19,-4.5);c.lineTo(end-14,-4.5);c.lineTo(end-14,-12);
      c.lineTo(end,0);c.lineTo(end-14,12);c.lineTo(end-14,4.5);c.lineTo(19,4.5);c.closePath();
      c.fillStyle='rgba(94,234,212,0.88)';c.strokeStyle='#07564e';c.lineWidth=2;c.fill();c.stroke();c.restore();
    }
    if(focused&&!enemy){
      rr(c,cx(cursor)-25,cy(cursor)-25,50,50,5,null,'#4a2c0a',5);
      rr(c,cx(cursor)-25,cy(cursor)-25,50,50,5,null,'#fbbf24',2.5);
    }
    // 120ms cubic ease-out piece slide animation (including castling rook!).
    if(motion){
      const p=clamp(motion.t/SLIDE,0,1),ease=1-(1-p)**3;
      const mx=cx(motion.i)+(cx(motion.j)-cx(motion.i))*ease;
      const my=cy(motion.i)+(cy(motion.j)-cy(motion.i))*ease;
      if(motion.rook){
        const r=motion.rook;
        piece(r.piece,cx(r.i)+(cx(r.j)-cx(r.i))*ease,cy(r.i)+(cy(r.j)-cy(r.i))*ease,1,true);
      }
      piece(motion.piece,mx,my,1+.06*Math.sin(p*Math.PI),true);
    }
    if(drag&&drag.moved)piece(state.b[active],drag.x,drag.y,1.16,true);
    if(lab)studyPanel();
    else{
      const riskTip=active>=0&&available.some(m=>m.i===active&&exposed(m));
      const net=state.b.reduce((n,v)=>n+Math.sign(v)*[0,1,3,3,5,9,0][Math.abs(v)],0);
      const balance=net?(net>0?'White +':'Black +')+Math.abs(net):'Material even';
      const {byWhite,byBlack}=capturedLists();
      const line=hint?hint.move+(hint.reply?'   … '+hint.reply:''):'';
      if(local||g.compact){
        const status=local?player(state.s)+'  ·  '+team(state.s)+(check?' in check':' to move'):enemy?'Thinking…':check?'Check · Your turn':'Your turn';
        if(g.compact){
          const center=local?480:525;
          txt(c,finished||(hint?line:status),center,15,17,hint?mint:check?'#ff6b81':a.ink);
          txt(c,search?'Analyzing…':hint?hint.why:riskTip?'Amber risks capture':balance,center,36,15,riskTip?'#fbbf24':a.muted);
        }else txt(c,finished||status,480,15,17,check?'#ff6b81':a.ink);
      }
      if(!g.compact){
        const sides=local?[[34,-6,'Player 2','Black',byBlack,-net],[338,6,'Player 1','White',byWhite,net]]:
          [[34,-6,'Computer',['Easy','Medium','Hard'][mode],byBlack,-net],[338,6,'You','White',byWhite,net]];
        for(const [y,v,name,tag,caps,adv] of sides){
          const isTurn=!finished&&v*state.s>0;
          rr(c,30,y,176,168,14,'#161922f2',isTurn?(check?'#ff4d6d':accent):'#ffffff1c',isTurn?2:1.3);
          if(isTurn)rr(c,30,y,176,168,14,check?'rgba(255,77,109,0.08)':'rgba(230,195,122,0.07)');
          rr(c,44,y+14,44,44,11,v>0?'#f0d9b5':'#6d523d','#ffffff28',1.2);piece(v,66,y+37,.76);
          txt(c,name,98,y+28,17,a.ink,'left',700);
          txt(c,tag,98,y+49,13,a.muted,'left',600);
          // Captured piece silhouette tray + live material +/- badge
          rr(c,40,y+72,156,42,9,'#0f1219','#ffffff14',1);
          if(caps.length||adv>0)drawCapturedTray(caps,40,y+93,156,adv);
          else txt(c,'No captures',118,y+93,12,'#6b768c');
          // Active turn pill inside player card
          rr(c,40,y+124,156,30,8,isTurn?(check?'#4b1421':'#2d281c'):'#12151e',isTurn?(check?'#ff4d6d':'#e6c37a66'):'#ffffff10',1);
          txt(c,isTurn?(check?'IN CHECK':enemy&&v<0?'THINKING…':'TO MOVE'):finished?'MATCH OVER':'WAITING',118,y+139,12,isTurn?(check?'#ff8599':accent):'#647086');
        }
        // Center status strip between the two player cards
        rr(c,30,214,176,112,14,'#161922f2','#ffffff1a',1.2);
        txt(c,finished?'RESULT':local?'LOCAL 2P':'MATCH',118,236,12,a.muted);
        txt(c,finished||(enemy?'Black thinking':local?team(state.s)+' turn':'Your move'),118,266,17,check?'#ff6b81':accent);
        txt(c,finished?reason:check?'King in check!':balance,118,296,13,check?'#ff8599':net?mint:a.muted);
        // Right SAN Move Log panel (Lichess/Chess.com style)
        rr(c,738,34,194,472,14,'#161922f2','#ffffff1c',1.4);
        txt(c,'SAN MOVE LOG',835,58,13,accent,'center',800);
        c.fillStyle='#ffffff1a';c.fillRect(750,74,170,1);
        if(!record.length)txt(c,'1. White to start',835,104,14,a.muted);
        const totalRows=Math.ceil(record.length/2),maxRows=local?10:8,startRow=Math.max(totalRows-maxRows,0);
        for(let row=startRow;row<totalRows;row++){
          const y=96+(row-startRow)*26;
          if((row-startRow)%2===0)rr(c,748,y-11,174,23,5,'rgba(255,255,255,0.035)');
          txt(c,(row+1)+'.',773,y+1,13,'#7d89a0','right',600);
          const wIdx=row*2,bIdx=row*2+1;
          if(wIdx===record.length-1)rr(c,780,y-10,64,21,5,'rgba(230,195,122,0.22)','#e6c37a88',1);
          txt(c,record[wIdx],786,y+1,14,wIdx===record.length-1?'#fff6dc':a.ink,'left',700);
          if(record[bIdx]){
            if(bIdx===record.length-1)rr(c,850,y-10,66,21,5,'rgba(94,234,212,0.2)','#5eead488',1);
            txt(c,record[bIdx],856,y+1,14,bIdx===record.length-1?mint:'#cbd5e1','left',700);
          }else txt(c,'…',856,y+1,14,'#5c677d','left',600);
        }
        // Bottom hint / material readout box
        rr(c,748,380,174,62,10,hint?'#123532':'#1e2330',hint?'#5eead466':'#ffffff18',1);
        txt(c,hint?line:search?'Analyzing…':balance,835,399,16,hint?mint:accent);
        txt(c,hint?hint.why:riskTip?'Amber risks capture':local?'Undo last ply':search?'Checking replies':enemy?'Black to move':'Hint shows a reply',835,424,13,riskTip?'#fbbf24':'#c7d2e4');
      }
    }
    for(const b of controls())a.button(b.x,b.y,b.w,b.h,b.text,b.on,b.disabled||!!finished);
    if(promotion){
      c.fillStyle='rgba(8,10,16,0.68)';c.fillRect(L,T,S*8,S*8);
      const pb=promoBox(),labels=['Q','R','B','N'];
      rr(c,pb.x,pb.y,pb.w,pb.h,14,'#1a1e29fa',accent,2.2);
      txt(c,'PROMOTE PAWN',pb.x+pb.w/2,pb.y+24,16,accent,'center',800);
      promotion.forEach(({promote},i)=>{
        const sx=pb.x+16+76*i,sy=pb.y+46,activeSlot=promoHover===i||(promoHover<0&&pick===i);
        rr(c,sx,sy,70,80,10,activeSlot?'#b58863':'#272d3d',activeSlot?'#f6e58d':'#ffffff28',activeSlot?2.2:1.2);
        piece(promote*state.s,sx+35,sy+34,1.15);
        txt(c,labels[i],sx+35,sy+67,13,activeSlot?'#fff8e1':'#a8b3c8','center',800);
      });
    }
  }
  return {draw,update,pointer,key,cancel(){drag=null}};
}

// === penalty ===
function penalty(g) {
  const c=g.ctx,{grad,rect,poly,line,disc}=motionArt(c),gold='#ffe06a',mint='#8affde',emerald='#34d399',crimson='#f87171';
  let t=0,round=1,goals=0,lives=3,points=0,wind,aimX=321,aimY=187,bend=0;
  let keeperX=480,reach=0,lean=0,tx,ty,phase=0,u=0,age=0,result='',scored=false,drag=false;
  const crowd=Array.from({length:320},(_,i)=>[
    (i%80)*12+rand(-3,3),
    36+Math.floor(i/80)*13+rand(-2,2),
    ['#60a5fa','#f87171','#34d399','#fbbf24','#e2e8f0','#a78bfa'][i%6],
    (i*37)%100
  ]);
  const cup=g.mode===1,rivals=['LYNX','STORM','ORCAS'],stages=['QUARTERFINAL','SEMIFINAL','FINAL'];
  const shootRounds=5;
  let stage=0,guard=false,us=[],them=[],soloHist=[],lane=0,dive=null,run=0,jump=0,streak=0,won=null;
  let cheer=0,netHit=null,ballTrail=[];
  const depth=.44;
  let ringX,ringY,targetY,threaded=false,doubles=0,volley=null;
  const tally=a=>a.filter(Boolean).length;
  function decide(){
    const diff=tally(us)-tally(them);
    if(us.length>shootRounds&&them.length!==us.length)return null;
    if(diff>Math.max(0,shootRounds-them.length))return true;
    if(-diff>Math.max(0,shootRounds-us.length))return false;
    if(them.length>=shootRounds&&us.length===them.length&&diff)return diff>0;
    return null;
  }
  function serve(){
    phase=0;u=0;result='';bend=0;volley=null;threaded=false;drag=false;won=null;ballTrail=[];netHit=null;
    if(cup){
      keeperX=480;lean=reach=0;dive=null;jump=0;
      round=2+stage*3;
      if(guard){
        lane=Math.floor(rand(0,3))-1;run=1.65;
        wind=0;return;
      }
    }
    wind=Math.round(rand(-1,1)*Math.min(15,5+round*1.7));
    tx=(gameRoll()<.5?237:723)+rand(-16,16);ty=rand(158,265);
    // Solve the bent path through a target for this wind. Allow room for a straight kick to skip the ring.
    const d=depth,side=Math.sign(tx-480);
    ringX=480+(tx-480)*d-(171*side+wind*4)*d*(1-d);
    targetY=ty;
    moveTarget();
  }
  function moveTarget(){
    // Later rounds sweep the target until contact with the ball.
    const sweep=clamp((round-2)*.24,0,1);
    ty=targetY+sweep*(214-targetY+55*Math.sin(2.5*t));
    ringY=466+(ty-466)*depth-245*depth*(1-depth);
  }
  serve();
  const ball=(p=u)=>volley?looseBall():({
    x:480+(guard?lane*199:aimX-480)*p+wind*4*p*p+bend*76*p*(2.25*p-1.25),
    y:466+((guard?(lane?211:151):aimY)-466)*p-245*p*(1-p),r:29-17*p
  });
  function onCourse(){
    const p=ball(depth);
    return !!bend&&Math.hypot(p.x-ringX,p.y-ringY)<26;
  }
  // A parry sends the ball back toward the spot. The keeper recovers to the nearer post.
  function parry(x,y){
    phase=3;drag=false;ballTrail=[];
    const side=x===480?1:Math.sign(x-480);
    volley={x,y,side,time:0,span:Math.max(1.07,1.62-round*.053),shot:0};
    g.fx('hit');g.burst(x,y,mint,18);g.ring?.(x,y,mint,68);g.hitstop?.(.035);g.note?.(52,.12,'triangle',.22);g.shake(3);
  }
  function looseBall(){
    const v=volley;
    if(!v.shot){
      const p=v.time;
      return {x:v.x+(480-v.x)*p,y:v.y+(484-v.y)*p-394*p*(1-p),r:12+17*p}
    }
    const x=v.shot*(v.clean?212:308)+480;
    return {x:v.from.x+(x-v.from.x)*u,y:v.from.y+(215-v.from.y)*u-174*u*(1-u),r:v.from.r+(12-v.from.r)*u}
  }
  function strike(side){
    if(phase!==3||volley.time<.22)return;
    const v=volley;
    v.from=looseBall();v.clean=v.time>=.70&&v.time<=.95;
    v.shot=side;phase=1;u=0;ballTrail=[];
    g.fx('shoot');g.burst(v.from.x,v.from.y,v.clean?mint:'#ffa690',16);
    if(v.clean)g.note?.(67,.12,'triangle',.24);
  }
  function recover(dt){
    const dir=volley.side;
    keeperX+=clamp(480+dir*177-keeperX,-dt*416,dt*416);
    reach+=(.36-reach)*dt*6;lean+=(dir-lean)*dt*6;
  }
  function block(side){
    if(!guard||dive!==null||phase===2||u>.68)return;
    dive=side;g.note?.(58,.08,'sine',.14);
  }
  function defend(dt){
    if(!phase){
      run-=dt;
      if(run<=0)kick();
    }
    if(dive!==null){
      jump=Math.min(1,jump+dt/.21);
      const stretch=1-(1-jump)**3;
      keeperX=480+dive*145*stretch;
      lean=dive*1.65*stretch;
      reach=stretch*(dive===0?1:.58);
    }
  }
  function kick(){
    if(phase)return;
    g.fx('shoot');g.burst(480,490,'#b8ffa2',10);g.note?.(45,.1,'triangle',.2);phase=1;u=0;ballTrail=[];
  }
  function update(dt){
    t+=dt;
    cheer=Math.max(0,cheer-dt);
    if(netHit)netHit.t+=dt;
    if(guard&&phase!==2)defend(dt);
    if(!guard&&!phase)moveTarget();
    if(phase===3){
      recover(dt);
      volley.time+=dt/volley.span;
      if(volley.time>1)strike(volley.side);
      return;
    }
    if(!phase){
      if(guard)return;
      const k=code=>Number(g.down('Arrow'+code));
      aimX=clamp(aimX+(k('Right')-k('Left'))*dt*350,168,792);
      aimY=clamp(aimY+(k('Down')-k('Up'))*dt*270,99,338);
      const path=480+Math.sin(t*Math.min(3.4,1.38+.19*round))*134;
      keeperX+=clamp(path-keeperX,-540*dt,540*dt);
      lean*=1-dt*9;reach*=1-dt*8;
    } else if(phase===1){
      u=Math.min(1,u+dt/(volley ? .39 : guard?[.65,.53,.45][stage]:.63));
      if(volley)recover(dt);
      else if(!guard&&!threaded&&u>=depth&&onCourse()){
        threaded=true;g.burst(ringX,ringY,mint,25);g.ring?.(ringX,ringY,gold,66);g.note?.(76,.15,'triangle',.24);g.fx('score');
      }
      const {x,y,r}=ball();
      ballTrail.push([x,y,r]);if(ballTrail.length>14)ballTrail.shift();
      if(!volley&&!guard&&u>Math.max(.20,.49-.042*round)){
        const predict=480+(x-480)/u,dir=clamp((predict-keeperX)/65,-1,1);
        lean+=(dir-lean)*dt*9;
        keeperX=clamp(keeperX+dir*dt*Math.min(455,245+22*round),226,734);
        reach+=(clamp((233-aimY)/83,0,1)-reach)*dt*8;
      }
      if(u===1){
        const dist=Math.abs(x-keeperX-lean*22),bottom=323-reach*46;
        const saved=dist<(y<bottom-41?67+Math.abs(lean)*12:35)&&y>bottom-162&&y<bottom+9;
        scored=false;
        if(guard){
          scored=dive===lane;
          result=scored?'SAVE!':dive===null?'Too late':'They score';
          if(scored){
            points+=150;cheer=1.4;
            g.popup(x,y-28,'+150',mint);g.ring?.(x,y,mint,86);g.flash?.('#8affde',.18);
            g.note?.(72,.18,'triangle',.26);g.score(points);
          }else netHit={x,y,t:0,strength:1};
        }
        else if(volley&&!volley.clean){
          result=volley.time>1?'Rebound missed':volley.time<.70?'Too early':'Too late';
        }
        else if(x<197||x>763||y<127||y>322){result='Wide';if(y<127)result='Over the bar'}
        else if(saved&&!volley){parry(x,y);return}
        else if(saved)result='Saved twice!';
        else{
          scored=true;cheer=1.5;netHit={x,y,t:0,strength:1.25};
          const hit=!volley&&Math.hypot(x-tx,y-ty)<34;
          if(volley)g.medal(1);
          else if(threaded){
            g.medal(0);
            if(hit&&++doubles===3)g.medal(2);
          }
          goals++;streak++;
          if(!cup)round=1+Math.floor(goals/3);
          const bonus=(volley?75:(hit?250:100)+(threaded?150:0))+(cup?0:25*Math.min(4,streak-1));
          points+=bonus;
          result=volley?'VOLLEY GOAL!':threaded?(hit?'TOP BINS + RING!':'CURLED GOAL!'):hit?'BULLSEYE!':'GOAL!';
          g.popup(x,y-28,'+'+bonus,gold);g.ring?.(x,y,gold,98);g.flash?.('#ffe06a',.2);
          g.note?.(64,.16,'triangle',.22);g.note?.(76,.24,'triangle',.25);g.score(points);
        }
        if(cup){
          if(guard)them.push(!scored);else us.push(scored);
          won=decide();
          if(won){
            points+=300*(stage+1);g.score(points);cheer=2;
            result=stage===2?'CUP CHAMPIONS!':'THROUGH!';
            g.flash?.('#8affde',.26);
            for(let i=1;i<=5;i++)g.burst(160*i,110,i%2?gold:mint,29);
          }else if(won===false)result='Knocked out';
        }else{
          soloHist.push(scored);
          if(soloHist.length>5)soloHist=soloHist.slice(-5);
          if(!scored){lives--;streak=0}
        }
        g.burst(x,y,scored?gold:'#fff',scored?32:10);g.shake(scored?4.5:2);g.fx(scored?'score':'hit');
        phase=2;age=0;
      }
    } else {
      age+=dt;
      if(age>(won!==null?1.75:1.18)){
        if(cup){
          if(won!==null){
            if(!won||stage===2){
              g.over(won?'Cup champions!':'Knocked out',stages[stage]+' · YOU '+tally(us)+' – '+tally(them)+' '+rivals[stage]);
              return;
            }
            stage++;us=[];them=[];guard=false;
          }else guard=!guard;
        }
        if(!lives)g.over('Full time',goals+' goals  •  Round '+round);
        else serve();
      }
    }
  }
  function drawKeeperGlove(gx,gy,side,accentCol){
    c.save();c.translate(gx,gy);c.rotate(side*.22+lean*.18);
    // Wrist strap + padded FIFA keeper glove silhouette
    rr(c,-7,6,14,7,2,'#0f172a','#ffffff99',1);
    disc(0,0,12,'#f8fafc',14,'#1e293b',2);
    disc(0,1,8,accentCol,9);
    // Thumb pad
    disc(-side*9,2,5,'#f8fafc',6,'#1e293b',1.5);
    // Finger grip seams
    line('#0f172a66',1.3,-4,-9,-4,-1,0,-10,0,-1,4,-9,4,-1);
    c.restore();
  }
  function player(){
    c.save();c.translate(keeperX,323-reach*46);c.rotate(lean*.3);c.lineCap='round';
    const kit=guard?'#2dd4bf':cup?['#fbbf24','#f472b6','#818cf8'][stage]:'#fbbf24';
    const gloveCol=guard?'#34d399':'#38bdf8';
    const step=Math.sin(t*14)*6*(phase||guard?0:1);
    // Dive speed motion streaks behind keeper during full-stretch dives
    if(Math.abs(lean)>.38){
      const dir=Math.sign(lean);
      for(let i=0;i<4;i++){
        line('rgba(138,255,222,0.28)',4-i*.7,-dir*(26+i*14),-112+i*24,-dir*(62+i*18),-108+i*24);
      }
    }
    for(const s of [-1,1]){
      const leg=s*21-lean*16,yy=-8+s*step;
      line('#101f3a',17,s*10,-61,leg,-35,leg,yy);
      line('#f8fafc',12,leg,-32,leg,yy);
      line('#192244',11,leg,yy,leg+s*9,yy);
      const handY=-104-46*reach,handX=s*(56+Math.abs(lean)*6);
      line(kit,17,s*19,-104,s*40,-90-35*reach,handX,handY);
      drawKeeperGlove(handX,handY,s,gloveCol);
    }
    rr(c,-24,-78,48,27,7,'#12213a');
    rr(c,-26,-114,52,52,9,kit,'#0f172a55',1.5);
    rect(-25,-80,50,6,'#182b5340');
    txt(c,'1',0,-92,22,'#3b2210');
    disc(0,-130,18,'#9c5435',21);
    rr(c,-19,-150,38,14,7,'#302037');
    disc(-7,-128,2,'#341f2c');disc(7,-128,2,'#341f2c');
    c.restore();
  }
  function drawGoalNet(){
    // Dynamic 3D perspective net mesh with damped ripple deformation on goal impact!
    const cols=24,rows=9;
    const ripple=(px,py)=>{
      if(!netHit)return [0,0];
      const d=Math.hypot(px-netHit.x,py-netHit.y);
      const env=Math.exp(-netHit.t*2.9)*Math.exp(-d*.0085)*netHit.strength;
      const wave=Math.sin(netHit.t*26-d*.07)*16*env;
      const bulge=14*env;
      return [(px-netHit.x)/(d+24)*wave,wave*.45-bulge*.55];
    };
    // Interior goal shadow box
    poly('#071f2ca8',180,110,780,110,780,322,720,291,240,291,180,322);
    // Back mesh + ceiling + side meshes
    c.save();c.strokeStyle='#e9fffc8c';c.lineWidth=1.35;
    for(let i=0;i<=cols;i++){
      const f=i/cols;
      const fx=180+600*f,bx=240+480*f;
      c.beginPath();
      c.moveTo(fx,110);
      for(let r=0;r<=rows;r++){
        const rf=r/rows,py=134+157*rf;
        const [dx,dy]=ripple(bx,py);
        c.lineTo(bx+dx,py+dy);
      }
      c.lineTo(fx,322);c.stroke();
    }
    for(let r=0;r<=rows;r++){
      const rf=r/rows,fy=110+212*rf,by=134+157*rf;
      c.beginPath();
      c.moveTo(180,fy);
      for(let i=0;i<=cols;i++){
        const bx=240+480*(i/cols);
        const [dx,dy]=ripple(bx,by);
        c.lineTo(bx+dx,by+dy);
      }
      c.lineTo(780,fy);c.stroke();
    }
    // Crisp sunlit white goal frame & post depth highlight
    line('#cbd5e1',12,180,327,180,110,780,110,780,327);
    line('#ffffff',8,180,327,180,110,780,110,780,327);
    c.restore();
  }
  function drawPenaltyDots(cxDot,cyDot,list,maxSlots,activeSlot){
    const start=Math.max(0,list.length-maxSlots);
    const count=Math.max(maxSlots,list.length-start);
    const gap=28;
    for(let n=0;n<count;n++){
      const v=list[start+n],x=cxDot+gap*(n-(count-1)/2);
      const isNext=activeSlot&&n===list.length-start;
      disc(x,cyDot,9.5,v===undefined?'#1e293b':v?emerald:crimson,9.5,isNext?gold:'#94a3b888',isNext?2.4:1.6);
      if(v===true){line('#052e16',2.6,x-4.2,cyDot+.5,x-1.2,cyDot+3.5,x+4.8,cyDot-3.5)}
      else if(v===false){line('#450a0a',2.6,x-3.8,cyDot-3.8,x+3.8,cyDot+3.8);line('#450a0a',2.6,x+3.8,cyDot-3.8,x-3.8,cyDot+3.8)}
      else if(isNext){disc(x,cyDot,3.2+Math.sin(t*7)*.8,gold)}
    }
  }
  let field;
  function paintField(c){
    const {grad,rect,poly,line,disc}=motionArt(c);
    c.lineJoin='round';
    rect(0,0,960,162,grad(0,0,0,162,'#071426','#112d4e','#1e4e73'));
    // Stadium upper tier deck backdrop
    rect(0,30,960,70,'#0f213b');
    for(let r=0;r<5;r++)rect(0,36+r*13,960,2,'#1e3a5f88');
    // LED pitchside advertising boards
    rect(0,95,960,67,'#112242');rect(0,95,960,4,'#38bdf8aa');
    for(let i=0;i<8;i++){
      rr(c,10+120*i,106,104,34,4,i%2?'#0c1e38':'#142a4f','#38bdf844',1);
      txt(c,i%2?'FIFA CUP':'NEXUS',62+120*i,123,14,i%2?'#ffe06a':'#7dd3fc');
    }
    // Mowed pitch grass stripes + penalty box lines
    rect(0,160,960,380,grad(0,160,0,540,'#1d8a5e','#149c66','#0a5c46'));
    for(let i=-6;i<6;i+=2)poly('#0942353d',480+i*93,160,480+(i+1)*93,160,480+(i+1)*174,540,480+i*174,540);
    for(let i=0;i<300;i++)rect((i*787)%960,168+(i*i*173)%372,4+i%5,1,i%2?'#dafffb1f':'#04514345');
    disc(480,494,19,'#ffffffd4',6);
    line('#fff9',4,0,322,960,322);
    line('#fff9',4,98,322,20,410,940,410,862,322);
  }
  function draw(){
    const scale=clamp(c.getTransform().a,1,3),width=Math.round(scale*960);
    if(typeof OffscreenCanvas==='undefined')paintField(c);
    else if(!field||field.width!==width){
      field=new OffscreenCanvas(width,Math.round(scale*540));
      const layer=field.getContext('2d');
      layer.scale(width/960,field.height/540);paintField(layer);
    }
    if(field)c.drawImage(field,0,0,960,540);
    c.lineJoin='round';
    // Animated cheering crowd wave + camera flashes in stands!
    const hype=cheer>0?1+cheer*1.4:1;
    for(const [x,y,col,seed] of crowd){
      const wave=Math.max(0,Math.sin(t*(cheer>0?11:3.4)-x*.012))*5.5*hype;
      const bounce=cheer>0?Math.abs(Math.sin(t*14+seed))*5:0;
      const yy=y-wave-bounce;
      rect(x,yy,7,7,col);rect(x+1,yy-3.5,5,4,'#ecc6aa');
      if((Math.floor(t*7+seed)%47)===0)disc(x+3,yy-2,4.5,'#ffffffcc');
    }
    // Stadium floodlight towers & sweeping volumetric light beams!
    for(const [fx,dir] of [[126,1],[315,.45],[645,-.45],[834,-1]]){
      const sway=Math.sin(t*.7+fx*.01)*18;
      const beam=c.createLinearGradient(fx,18,fx+dir*160+sway,260);
      beam.addColorStop(0,'rgba(224,252,255,0.22)');beam.addColorStop(1,'rgba(224,252,255,0)');
      poly(beam,fx-24,18,fx+24,18,fx+dir*210+sway+90,295,fx+dir*110+sway-70,295);
      rr(c,fx-34,8,68,20,4,'#1e293b','#64748b',1.2);
      for(let i=0;i<5;i++)for(let j=0;j<2;j++)rect(fx-28+i*12,11+j*8,8,5,'#f0fdff');
      const halo=c.createRadialGradient(fx,18,2,fx,18,54);
      halo.addColorStop(0,'rgba(235,255,255,0.52)');halo.addColorStop(1,'rgba(235,255,255,0)');
      disc(fx,18,54,halo);
    }
    drawGoalNet();
    const flash=guard&&run<[.42,.24,.10][stage];
    if(guard){
      for(let n=-1;n<=1;n++){
        const lit=flash&&lane===n,chosen=dive===n,xx=480+n*198;
        rr(c,xx-95,119,190,198,6,lit?'#feda525c':'#10344e52',lit?gold:chosen?mint:'#fff5',lit?5:2);
        if(phase!==2){
          rr(c,xx-94,347,188,60,15,lit?gold:chosen?mint:'#071d34e8',chosen?mint:'#fff6',3);
          txt(c,['← LEFT','↓ MID','RIGHT →'][n+1],xx,378,25,lit||chosen?'#0b2140':'#fff');
        }
      }
    }else if(!volley){
      disc(tx,ty,35+Math.sin(t*5)*2,null,35,'#fff9',2);
      for(let i=0;i<3;i++)disc(tx,ty,31-i*9,i%2?'#fffc':'#fc5a2de3');
    }
    disc(keeperX,325,56,'#0829226e',9);player();
    if(!guard&&!volley&&!threaded&&phase!==2){
      const lock=onCourse(),color=lock?gold:mint;
      c.save();c.translate(ringX,ringY);
      disc(0,0,29,lock?'#ffd35255':'#08284260',29,'#052734cd',10);
      disc(0,0,29,null,29,color,5);
      for(let j=0;j<6;j++){
        const angle=j*Math.PI/3+t*1.7;
        disc(29*Math.cos(angle),29*Math.sin(angle),3,'#154353');
      }
      c.restore();
    }
    if(phase===3){
      const v=volley,ready=v.time>=.70&&v.time<=.95;
      for(const side of [-1,1]){
        const center=480+side*211,free=v.side!==side;
        rr(c,center-74,138,148,164,12,free?'#68ffd84a':'#27071a42',free?mint:'#fb8979',4);
        if(free){
          rr(c,center-59,198,118,40,9,'#051d2ce8');
          txt(c,'OPEN',center,219,23,mint);
        }
      }
      rr(c,223,332,514,81,14,'#051d2cf5');
      txt(c,ready?'VOLLEY NOW!':'REBOUND   •   HIT IN GREEN',480,356,24,ready?mint:'#fff');
      rr(c,251,380,458,14,6,'#8f4e43');
      rr(c,251+458*.70,380,458*.25,14,5,'#43fbb0');
      disc(251+458*v.time,387,11,'white',14,'#0c2035',3);
    }
    // Curved shot ribbon preview showing live bend + wind physics!
    if(!phase&&!guard){
      const locked=onCourse(),ribCol=locked?gold:bend?'#fde047':'#7dd3fc';
      const pts=[];
      for(let i=0;i<=20;i++){const p=ball(i/20);pts.push([p.x,p.y,i/20])}
      c.save();c.lineCap='round';
      for(let i=0;i<pts.length-1;i++){
        const [x1,y1,f]=pts[i],[x2,y2]=pts[i+1];
        const w=(1-f*.72)*(bend?16:11);
        c.strokeStyle=locked?'rgba(255,224,106,0.34)':bend?'rgba(253,224,71,0.28)':'rgba(125,211,252,0.26)';
        c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
        c.strokeStyle=ribCol;c.lineWidth=Math.max(2,w*.28);c.stroke();
      }
      // Animated chevrons flowing along the bent trajectory ribbon
      for(let k=0;k<4;k++){
        const frac=(k*.25+(t*.75)%1)%1;
        const idx=Math.min(18,Math.floor(frac*19));
        const [x1,y1]=pts[idx],[x2,y2]=pts[idx+1];
        c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));
        line('#ffffffdd',2.4,-5,-5,3,0,-5,5);c.restore();
      }
      c.restore();
      if(bend||wind){
        const end=ball(1);
        disc(end.x,end.y,13,'#14203a88',13,locked?gold:mint,3);
        disc(end.x,end.y,4,locked?gold:mint);
      }
      disc(aimX,aimY,20,'#fff3',20,'#fff',2.5);
      disc(aimX,aimY,4.5,'#fff');
      for(const s of [-1,1]){line('#fff',2,aimX+s*12,aimY,aimX+s*26,aimY);line('#fff',2,aimX,aimY+s*12,aimX,aimY+s*26)}
    }
    // Sweeping shot trail during flight
    if(phase===1&&ballTrail.length>1){
      c.save();c.lineCap='round';
      for(let i=0;i<ballTrail.length-1;i++){
        const frac=(i+1)/ballTrail.length;
        const [x1,y1,r1]=ballTrail[i],[x2,y2]=ballTrail[i+1];
        c.strokeStyle=guard?`rgba(255,227,121,${(frac*.45).toFixed(2)})`:threaded?`rgba(255,224,106,${(frac*.55).toFixed(2)})`:`rgba(138,255,222,${(frac*.48).toFixed(2)})`;
        c.lineWidth=Math.max(2,r1*frac*1.15);
        c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
      }
      c.restore();
    }
    const {x,y,r}=ball();
    if(phase!==2){
      const shadow=volley?(volley.shot?322+172*volley.time*(1-u):322+172*volley.time):494-u*172;
      disc(x,shadow,r*1.35,'#052e3277',r*.3);
    }
    if(phase===2&&scored&&!guard){
      c.save();c.globalAlpha=Math.max(0,1-age*1.8);
      for(let j=0;j<10;j++){
        const angle=j*Math.PI/5;
        line('#ffffffda',2,x,y,x+(20+age*118)*Math.cos(angle),y+(20+age*97)*Math.sin(angle))
      }
      c.restore();
    }
    c.save();c.translate(x,y);c.rotate(u*(bend?12:7));c.scale(r,r);
    disc(0,0,1,grad(0,-1,0,1,'white','#f8fcff','#b7c7dd'),1,'#1b3150',.045);
    for(let i=0;i<5;i++){
      c.rotate(Math.PI*.4);
      line('#657588',.034,0,0,0,-.86);
      poly('#102740',0,-1,.32,-.93,.22,-.72,0,-.65,-.22,-.72,-.32,-.93);
    }
    poly('#102740',0,-.39,.37,-.12,.23,.31,-.23,.31,-.37,-.12);
    c.restore();
    // Crisp 5-round FIFA broadcast green/red penalty dot scoreboard!
    if(cup){
      for(let who=0;who<2;who++){
        const history=who?them:us,xx=who?812:148,col=who?'#ffb99e':mint;
        const activeSide=who===Number(guard)&&phase!==2;
        rr(c,xx-132,10,264,78,15,'rgba(7,20,38,0.94)',activeSide?col:'#375675',activeSide?2.8:1.6);
        txt(c,(who?rivals[stage]:'YOU')+'   '+tally(history),xx,33,23,col);
        drawPenaltyDots(xx,65,history,shootRounds,activeSide);
      }
      rr(c,288,10,384,78,15,'rgba(6,17,34,0.95)','#ffffff22',1.4);
      const extra=us.length>shootRounds||them.length>=shootRounds&&tally(us)===tally(them);
      txt(c,stages[stage]+(extra?'  •  SUDDEN DEATH':''),480,31,18,gold);
      txt(c,guard?(phase===2?'KEEPER':dive!==null?'DIVE LOCKED':u>.68?'TOO LATE':flash?'DIVE NOW!':'WAIT FOR GOLD'):'KICK  •  WIND '+(wind<0?'← ':wind>0?'→ ':'')+Math.abs(wind)+' m/s',480,61,21,guard&&flash?gold:mint);
      if(guard&&phase===0)rr(c,308,78,344*Math.max(0,run)/1.65,5,2,flash?gold:mint);
    }else{
      rr(c,18,12,262,48,13,'rgba(7,20,38,0.92)','#ffffff22',1.3);
      txt(c,'RD '+round+'  •  '+goals+' GOALS',149,28,15,'#f8fafc');
      drawPenaltyDots(149,47,soloHist,5,!phase);
      rr(c,365,12,230,44,13,'rgba(7,20,38,0.92)','#38bdf844',1.3);
      txt(c,'WIND  '+(wind<0?'← ':wind>0?'→ ':'')+Math.abs(wind)+' m/s',480,34,17,mint);
      rr(c,726,12,216,44,13,'rgba(7,20,38,0.92)','#ffffff22',1.3);
      txt(c,'CHANCES',794,34,15,'#e2e8f0');
      for(let i=0;i<3;i++)disc(860+i*26,34,8.5,i<lives?gold:'#26354d',8.5,'#ffffff33',1.3);
      if(streak>0&&!phase){
        rr(c,355,365,250,40,12,'#081f30de',gold,1.5);
        txt(c,streak+' IN A ROW   +'+Math.min(4,streak)*25+' NEXT',480,386,18,gold);
      }
    }
    if(!phase&&!guard){
      for(const side of [-1,1]){
        const x=480+side*383;
        rr(c,x-78,352,156,49,13,'#071d34e0',side<0&&onCourse()?gold:'#ffffff24',1.6);
        txt(c,side<0?(onCourse()?'LOCK +150':'Ring +150'):'Target +150',x,377,22,side<0?(onCourse()?gold:mint):'#ff9e81');
      }
    }
    if(phase===3)for(const side of [-1,1]){
      const x=480+side*316;
      rr(c,x-128,438,256,79,16,'#051d2cfa',mint,3);
      txt(c,side<0?'←  VOLLEY':'VOLLEY  →',x,480,29,mint);
    }
    if(!guard&&!volley)for(const s of [-1,1]){
      const a=480+335*s;
      rr(c,a-95,454,190,60,16,bend===s?gold:'#092e35d9',bend===s?'#fff':mint+'44',1.8);
      txt(c,s<0?'↶  Bend left':'Bend right  ↷',a,485,21,bend===s?'#0c2939':'#fff');
    }
    if(result){
      rr(c,292,354,376,62,18,'rgba(6,19,36,0.95)',scored?gold:crimson,2.6);
      txt(c,result,480,386,30,scored?gold:'#fff');
    }
  }
  function key(k){
    if(phase===3){
      if(k==='ArrowLeft'||k==='KeyQ')strike(-1);
      if(k==='ArrowRight'||k==='KeyE')strike(1);
      return;
    }
    if(guard){
      if(k==='ArrowLeft'||k==='ArrowRight')block(k==='ArrowLeft'?-1:1);
      else if(['ArrowDown','ArrowUp','Space','Enter'].includes(k))block(0);
      return;
    }
    if(phase)return;
    if(k==='Space'||k==='Enter')kick();
    else if(k==='KeyQ'||k==='KeyE'){const s=k==='KeyQ'?-1:1;bend=bend===s?0:s}
  }
  function pointer(type,x,y){
    if(phase===3){
      if(type==='down')strike(x<480?-1:1);
      return;
    }
    if(guard){
      if(type==='down')block(x<381?-1:x>579?1:0);
      return;
    }
    if(phase)return;
    if(type==='down'){
      if(y>433&&Math.abs(x-480)>200){key(x<480?'KeyQ':'KeyE');return}
      drag=true;
    }
    if(!drag)return;
    aimX=clamp(x,168,792);aimY=clamp(y,99,338);
    if(type==='up'){drag=false;kick()}
  }
  return {draw,update,key,pointer,cancel(){drag=false}};
}

// === stadiumFootball ===
function stadiumFootball(g){
 const {c,R,D,L,P,G,T,at,ax,ay,action,award,pi}=spTools(g);
 const green='#d7f7de',gold='#ffe579',blue='#62eeff',distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const ball={x:480,y:264,vx:0,vy:0},teams=[[],[]],tally=[0,0],names=['FOXES','COMETS','TITANS'];
 let owner,selected,aim=null,target=null,last=null,free=0,age=0,elapsed=0,time=60;
 let press=0,rest=0,switchLock=0,stamina=1;
 let loft=null,queued=false,volley=false;
 const mint='#95ffbd';
 let play=null,firstTime=false,charging=false,charge=0,finger=false,spin=null;
 let shotTrail=[],goalFx=null,confetti=[];
 const perfect=()=>charge>=.40&&charge<=.72;
 function resetPlay(){
  play=spin=null;firstTime=charging=finger=false;charge=0
 }
 // The passer cuts around the pressure on the receiver's flank.
 function overlap(p,q){
  const side=q.y<p.y?-1:1;
  const x=clamp(p.x+243,170,825);
  const y=clamp(p.y+side*61,127,409);
  return {runner:p,mate:q,x,y,call:false,back:false,clock:1.65}
 }
 function returnPass(){
  play.back=true;charging=finger=false;charge=0;shotTrail=[];
  const p=owner;
  target=selected=play.runner;
  const dx=play.x-ball.x,dy=play.y-ball.y;
  const duration=Math.max(.21,Math.hypot(dx,dy)/640,distance(play,target)/266);
  play.duration=duration;
  ball.vx=dx/duration;ball.vy=dy/duration;
  owner=null;last=p;free=0;
  g.fx('shoot');g.note?.(64,.1,'triangle',.18);g.burst(p.x,p.y,mint,9)
 }
 function shoot(){
  if(!charging)return;
  charging=false;
  if(owner===selected)kick(false,perfect());
  charge=0
 }
 function runTo(a){
  return {x:Math.min(844,a.x+165),y:264+(a.y-264)*.62}
 }
 function through(){
  const p=owner;
  resetPlay();target=passTo(p);shotTrail=[];
  const end=runTo(target);
  const duration=Math.max(.82,distance(ball,end)/585);
  loft={...end,duration};
  queued=volley=false;last=p;free=0;owner=null;selected=target;
  ball.vx=(end.x-ball.x)/duration;ball.vy=(end.y-ball.y)/duration;
  g.fx('shoot');g.note?.(60,.12,'triangle',.18);g.ring?.(end.x,end.y,blue,46);g.burst(ball.x,ball.y,blue,8)
 }
 let total=0,round=0,wait=0,next=0,notice='',overtime=false,ended=false;
 const direction=i=>i?-1:1;
 function kickoff(side=0){
  for(const i of [0,1])for(let j=0;j<4;j++){
   const x=j===3?67:j===0?(i===side?462:319):210;
   teams[i][j]={x:i?960-x:x,y:[264,149,379,264][j],i,j,d:direction(i),phase:0,stun:0}
  }
  resetPlay();loft=null;queued=volley=false;owner=teams[side][0];selected=teams[0][0];target=aim=last=null;age=0;
  ball.x=480;ball.y=264;ball.vx=ball.vy=0;press=rest=switchLock=0;stamina=1;shotTrail=[];goalFx=null;confetti=[]
 }
 kickoff();
 function closest(i){
  return teams[i].slice(0,3).reduce((a,b)=>distance(ball,a)+a.stun*200<distance(ball,b)+b.stun*200?a:b)
 }
 function passTo(p){
  function space(a){
   const rivals=teams[1-p.i],dx=a.x-p.x,dy=a.y-p.y;
   // Downgrade passes through a defender, and reward progress toward goal.
   const blocked=rivals.some(b=>{
    const t=((b.x-p.x)*dx+(b.y-p.y)*dy)/(dx*dx+dy*dy||1);
    return t>.07&&t<.96&&Math.hypot(b.x-p.x-t*dx,b.y-p.y-t*dy)<25
   });
   return Math.min(185,...rivals.map(b=>distance(a,b)))+a.x*p.d*.46-distance(p,a)*.12-a.stun*240-(blocked?126:0)
  }
  return teams[p.i].filter(q=>q!==p&&q.j!==3).sort((a,b)=>space(b)-space(a))[0]
 }
 function take(p){
  const link=play&&target===p?play:null;
  const buffer=link?.call&&queued;
  const strike=(loft||link?.back)&&queued&&p===target;
  resetPlay();shotTrail=[];
  if(link?.back)g.medal(0);
  loft=null;queued=volley=false;
  if(owner)owner.stun=.62;
  else if(target===p&&!p.i){total+=10;g.score(total);g.popup(p.x,p.y-40,link?.back?(strike?'FIRST TIME!':'ONE-TWO!'):strike?'VOLLEY!':link?.call?'RETURN!':'Pass +10',strike?gold:blue)}
  owner=p;age=0;target=null;g.fx('click');
  if(!p.i&&p.j!==3){selected=p;press=switchLock=0}
  ball.x=p.x+p.d*17;ball.y=p.y;
  if(link&&!link.back){
   play=link;if(play.call){queued=buffer;returnPass()}
  }else if(strike){
   firstTime=!!link;volley=!firstTime;kick(false)
  }
 }
 function kick(pass,curl=false){
  const p=owner;if(!p)return;
  charging=false;charge=0;shotTrail=[];
  target=pass?passTo(p):null;
  play=pass&&!p.i&&p.j!==3?overlap(p,target):null;
  const keeper=teams[1-p.i][3];
  const side=(p.i?0:ay())||(keeper.y>264?-1:1);
  const tx=pass?target.x:(p.i?44:916);
  const ty=pass?target.y:264+side*49+rand(-1,1)*(p.i?20:7);
  const speed=pass?505:p.i?455+round*42:volley||firstTime?855:curl?755:655;
  const v=speed/(Math.hypot(tx-ball.x,ty-ball.y)||1);
  ball.vx=(tx-ball.x)*v;ball.vy=(ty-ball.y)*v;last=p;free=0;owner=null;
  if(curl&&tx-ball.x>31){
   // Integrate a parabola ending at the far corner. Bow away from the nearer sideline.
   const duration=(tx-ball.x)/ball.vx,bend=clamp((tx-ball.x)*.21,6,82)*(ball.y<155?1:ball.y>373?-1:-side);
   spin={accel:-8*bend/(duration*duration),trail:[]};
   ball.vy+=4*bend/duration;
   g.popup(p.x,p.y-50,'CURL!',mint);g.ring?.(ball.x,ball.y,mint,58);g.note?.(69,.14,'triangle',.22);g.shake(2)
  }else if(!pass){
   g.ring?.(ball.x,ball.y,volley||firstTime?gold:'#fff',volley||firstTime?64:42);
   g.note?.(volley||firstTime?72:52,.11,'triangle',.2)
  }
  if(target&&!target.i)selected=target;
  g.fx(pass?'click':'shoot');g.burst(ball.x,ball.y,curl?mint:volley||firstTime?gold:'#fff',pass?6:11)
 }
 function finish(){
  const win=tally[0]>tally[1];
  if(win){total+=300;g.score(total)}
  if(g.mode&&win&&round<2){
   round++;notice='Next up   ·   '+names[round];wait=2;tally.fill(0);time=60;overtime=false;next=0;goalFx=null
  }else{
   ended=true;
   g.over(win?(g.mode?'Harbor Cup champions':'Match won'):'Final whistle','Blue '+tally[0]+'  ·  '+names[round]+' '+tally[1])
  }
 }
 function goal(i){
  tally[i]++;wait=1.75;next=1-i;
  const points=firstTime?350:volley?300:spin?250:200;
  if(!i&&spin)g.medal(1);
  if(!i&&firstTime)g.medal(2);
  notice=i?names[round]+' SCORE!':firstTime?'ONE-TWO!   +350':spin?'CURLER!   +250':volley?'VOLLEY!   +300':'GOAL!   +200';
  goalFx={side:i?0:1,y:ball.y,t:0,isUs:!i,headline:i?names[round]+' GOAL':'GOAL!',sub:notice};
  confetti=Array.from({length:64},()=>({
   x:rand(140,820),y:rand(60,180),vx:rand(-120,120),vy:rand(-160,40),
   rot:rand(0,pi*2),vr:rand(-9,9),w:rand(6,11),h:rand(3,6),
   col:['#ffe579','#62eeff','#95ffbd','#ff6b81','#ffffff','#c084fc'][Math.floor(rand(0,6))]
  }));
  if(!i){
   total+=points;g.score(total);award(760,230,'+'+points);
   g.note?.(64,.18,'triangle',.24);g.note?.(72,.22,'triangle',.24);g.note?.(76,.32,'triangle',.26)
  }else{g.fx('hit');g.note?.(45,.24,'sawtooth',.16)}
  g.flash?.(i?'#ff4d64':'#ffe579',.32);g.hitstop?.(.055);
  g.ring?.(ball.x,ball.y,i?'#ff4d64':gold,132);
  g.shake(5);g.burst(ball.x,ball.y,i?'#ff7881':blue,46);
  if(!i){g.burst(280,140,gold,22);g.burst(680,140,mint,22)}
  aim=null
 }
 function update(dt){
  elapsed+=dt;if(ended)return;
  if(goalFx)goalFx.t+=dt;
  if(confetti.length){
   for(const f of confetti){
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=240*dt;f.vx*=(1-.6*dt);f.rot+=f.vr*dt
   }
  }
  if(wait>0){
   wait-=dt;
   if(wait<=0){
    if(tally.includes(3)||overtime)finish();
    if(!ended)kickoff(next)
   }
   return
  }
  if(!overtime){
   time-=dt;
   if(time<=0){
    time=0;
    if(tally[0]!==tally[1]){finish();return}
    overtime=true;g.popup(480,214,'Golden goal',gold);g.flash?.(gold,.18);g.note?.(74,.2,'triangle',.24)
   }
  }
  age+=dt;
  if(charging){
   charge+=dt;
   if(charge>=1||!(finger||g.down('Space')||g.down('Enter')))shoot()
  }
  if(play&&owner===play.mate&&(play.clock-=dt)<=0)play=null;
  press=Math.max(0,press-dt);rest=Math.max(0,rest-dt);switchLock=Math.max(0,switchLock-dt);
  // Live sprint stamina: drains gently when pressing/sprinting and recovers smoothly
  const movingFast=press>0||((aim&&distance(selected,aim)>30)||Math.hypot(ax(),ay())>.5);
  if(press>0)stamina=clamp(stamina-dt*.52,0,1);
  else if(movingFast&&owner===selected)stamina=clamp(stamina-dt*.14,0,1);
  else stamina=clamp(stamina+dt*.36,0,1);
  if(!switchLock&&(!owner||owner.i||owner.j===3)&&!(target&&!target.i)){
   const near=closest(0);
   if(distance(near,ball)+58<distance(selected,ball)||selected.stun>.3)selected=near
  }
  for(const i of [0,1]){
   const chase=closest(i),attack=owner?.i===i||target?.i===i;
   for(const p of teams[i]){
    p.stun=Math.max(0,p.stun-dt);
    const u=i?960-ball.x:ball.x;
    let x=p.x,y=p.y,speed=i?114+round*13:131;
    if(p.j===3){
     const dive=!owner&&!target&&ball.vx*p.d<0&&free>(i?.30-round*.025:.29)+(spin?.12:0)&&u<370;
     const prediction=dive?ball.y+ball.vy*(p.x-ball.x)/ball.vx:ball.y;
     y=clamp(264+(prediction-264)*(dive?1:u<265?.88:.35),213,315);
     p.lean=dive?clamp((y-p.y)/30,-1,1):0;
     speed=(i?68+round*10:88)+(dive?45:0)
    }else if(p===play?.runner){
     x=play.x;y=play.y;speed=play.back?277:216
    }else if(p===selected){
     const sprintBonus=stamina>.18?14:0;
     if(press){x=ball.x;y=ball.y;speed=278+sprintBonus}
     else if(p===target&&loft){x=loft.x;y=loft.y;speed=235}
     else if(p===target){x=ball.x;y=ball.y;speed=47}
     else{
      speed=owner===p?(charging?86:169+sprintBonus*.6):211+sprintBonus*.5;
      if(aim){x=aim.x;y=aim.y}
      else{x+=ax()*45;y+=ay()*45}
     }
    }else if(p===owner){
     const marker=closest(0);
     const dodge=distance(marker,p)<126&&marker.x<p.x;
     x=48;y=dodge?clamp(p.y+(p.y>marker.y?118:-118),129,400):264+Math.sin(elapsed*2)*69;speed=119+round*11;
     if(p.x<282+round*20&&age>.31)kick(false);
     else if(age>.66&&distance(p,marker)<82&&passTo(p).x<p.x+42)kick(true)
    }else if(i&&play&&!play.back&&p.j===2&&chase!==p&&round){
     x=play.x+85;y=play.y;speed=102+round*14
    }else if((!attack&&chase===p)||p===target){
     x=ball.x;y=ball.y
    }else{
     const lane=p.j===1?-1:p.j===2?1:ball.y>264?-1:1;
     x=clamp(u+(attack?(p.j===2?-96:157):p.j===2?-215:-92),146,792);
     if(i)x=960-x;
     y=264+lane*(attack?116:76)+(ball.y-264)*.23
    }
    if(p.stun)continue;
    const span=Math.hypot(x-p.x,y-p.y),move=Math.min(1,dt*speed/(span||1));
    if(span>3)p.phase+=dt*17;
    p.x=clamp(p.x+(x-p.x)*move,64,896);p.y=clamp(p.y+(y-p.y)*move,93,445)
   }
  }
  if(owner){
   const p=owner;
   ball.x=p.x+p.d*17;ball.y=p.y;
   if(p.j===3){if(age>.48)kick(true);return}
   if(age>.52){
    const q=closest(1-p.i);
    if(!q.stun&&distance(p,q)<(q===selected?32:22)){take(q);g.burst(q.x,q.y,'#fff',5)}
   }
   return
  }
  free+=dt;
  const curZ=loft?72*Math.sin(pi*Math.min(1,free/loft.duration)):0;
  shotTrail.push([ball.x,ball.y,curZ]);if(shotTrail.length>18)shotTrail.shift();
  if(spin){
   spin.trail.push([ball.x,ball.y]);
   if(spin.trail.length>22)spin.trail.shift();
   ball.vy+=spin.accel*dt*.5
  }
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(spin)ball.vy+=spin.accel*dt*.5;
  if(loft){
   if(free<loft.duration*.86)return;
   if(free>=loft.duration){
    ball.x=loft.x;ball.y=loft.y;ball.vx*=.31;ball.vy*=.31
   }
  }else if(!spin&&!play?.back){ball.vx*=1-.49*dt;ball.vy*=1-.49*dt}
  if(ball.y<86||ball.y>449||(ball.x<=48||ball.x>=912)&&Math.abs(ball.y-264)>=71){
   resetPlay();queued=volley=false
  }
  if(ball.y<86||ball.y>449){ball.y=clamp(ball.y,86,449);ball.vy*=-.72;target=null}
  if(ball.x<=48||ball.x>=912){
   if(Math.abs(ball.y-264)<71){goal(Number(ball.x<=48));return}
   ball.x=clamp(ball.x,48,912);ball.vx*=-.65;target=null
  }
  for(const team of teams)for(const p of team){
   if((p===last&&free<.24)||p.stun)continue;
   if(last?.j===3&&free<.16&&p!==target)continue;
   if(distance(p,ball)<(p.j===3?24:p===target?30:16)){
    if(p.j===3){g.popup(p.x,p.y-28,'Save!',gold);g.ring?.(p.x,p.y,gold,46)}
    take(p);return
   }
  }
  if(loft?free>=loft.duration:free>(play?.back?play.duration+.08:1.48)){
   target=loft=play=null;queued=false
  }
 }
 function player(p){
  const skin=['#ffb784','#b16a4b','#f8a868','#e99562'][p.j],coat=p.j===3?'#ffc742':p.i?'#ff4d64':'#1ba9ff';
  const step=Math.sin(p.phase)*6;
  at(p.x,p.y,0,()=>{
   D(3,2,21,'#063b3780',8);
   if(p===selected){
    D(0,0,24,'#36caff38',13,press||queued?gold:blue,2.6);
    // Live sprint stamina arc beneath the active player!
    c.save();c.scale(1,.58);
    c.beginPath();c.arc(0,4,29,pi*.18,pi*.82);
    c.strokeStyle='rgba(7,24,42,0.72)';c.lineWidth=6;c.lineCap='round';c.stroke();
    const stCol=press?gold:stamina>.45?'#4ade80':stamina>.22?gold:'#ff6b7a';
    if(stamina>.02){
     c.beginPath();c.arc(0,4,29,pi*.18,pi*.18+pi*.64*stamina);
     c.strokeStyle=stCol;c.lineWidth=4;c.stroke();
    }
    c.restore();
    if(loft)for(let k=0;k<3;k++)L('#c2fcffad',2,-15,-k*6,-31-(k*13+elapsed*100)%19,-k*6);
    const flag=p.y<114?24:-53;P(gold,-9,flag-6,9,flag-6,0,flag+6)
   }
   if(p.lean){
    c.translate(0,-7*Math.abs(p.lean));c.rotate(p.lean*.62)
   }
   for(const d of [-1,1]){
    const leg=d*(6+step);
    L('#fff',6,d*5,-12,leg,-2);D(leg+p.d,-1,6,'#13263b',3.5);
    L(skin,6,d*10,-22,d*15,-14+step*d*.6)
   }
   rr(c,-11,-18,22,9,3,'#0c315b');
   rr(c,-13,-31,26,18,6,coat,'#092b5044',1.5);R(-13,-24,26,4,'#ffffffab');
   R(-11,-28,4,13,'#ffffff47');R(7,-28,4,13,'#0719462e');
   if(p.j===3)for(const d of [-1,1])D(d*15,-14+step*d*.6,5,'#f6feff');
   D(0,-34,11,skin,11);D(-p.d*2,-39,11,p.j===1?'#491e19':'#201a30',7);
   D(p.d*6,-34,1.6,'#2b2339');
   if(p.stun)T('✦',0,-54,17,gold)
  })
 }
 function drawGoalCage(side){
  const gx=side?912:10,dir=side?1:-1,hit=goalFx&&goalFx.side===side;
  const rip=(nx,ny)=>{
   if(!hit)return [0,0];
   const d=Math.abs(ny-goalFx.y);
   const env=Math.exp(-goalFx.t*2.8)*Math.exp(-d*.016);
   const bulge=(12+9*Math.sin(goalFx.t*28-d*.09))*env;
   const depthFrac=side?(nx-gx)/38:(gx+38-nx)/38;
   return [dir*bulge*depthFrac,Math.sin(goalFx.t*24+nx*.2)*3*env]
  };
  // Goal shadow + rippled back net polygon
  const topY=193,botY=335,backX=side?gx+38:gx,frontX=side?gx:gx+38;
  const [bdx,bdy]=rip(backX,hit?goalFx.y:264);
  c.save();
  c.beginPath();c.moveTo(frontX,topY);c.lineTo(backX,topY);
  c.quadraticCurveTo(backX+bdx*1.3,hit?goalFx.y+bdy:264,backX,botY);
  c.lineTo(frontX,botY);c.closePath();
  c.fillStyle='rgba(12,30,62,0.58)';c.fill();
  c.strokeStyle='#ffffffaa';c.lineWidth=1.1;
  for(let k=1;k<5;k++){
   const nx=gx+k*7.6;
   c.beginPath();
   for(let r=0;r<=12;r++){
    const ny=topY+142*(r/12),[dx,dy]=rip(nx,ny);
    if(r===0)c.moveTo(nx+dx,ny+dy);else c.lineTo(nx+dx,ny+dy)
   }
   c.stroke()
  }
  for(let r=1;r<14;r++){
   const ny=topY+r*10.2;
   c.beginPath();
   for(let k=0;k<=5;k++){
    const nx=gx+k*7.6,[dx,dy]=rip(nx,ny);
    if(k===0)c.moveTo(nx+dx,ny+dy);else c.lineTo(nx+dx,ny+dy)
   }
   c.stroke()
  }
  // Crisp outer goal frame
  c.strokeStyle='#ffffff';c.lineWidth=4;
  c.beginPath();c.moveTo(frontX,topY);c.lineTo(backX,topY);c.lineTo(backX,botY);c.lineTo(frontX,botY);c.stroke();
  c.restore()
 }
 function draw(){
  R(0,0,960,540,'#081f33');
  // Rich FIFA mowed grass pitch stripes + cross-mow turf sheen!
  R(0,55,960,412,G(54,467,'#17a368','#12905b','#0e754c'));
  for(let i=0;i<14;i+=2)R(48+i*61.7,74,61.7,380,'rgba(148,248,176,0.16)');
  for(let j=0;j<6;j+=2)R(48,74+j*63.3,864,63.3,'rgba(12,62,46,0.08)');
  // Subtle worn goalmouth grass texture
  D(64,264,26,'rgba(140,122,74,0.16)',48);D(896,264,26,'rgba(140,122,74,0.16)',48);
  rr(c,48,74,864,380,0,null,green,3);L(green,3,480,74,480,454);
  D(480,264,72,null,72,green,3);D(480,264,5,green);
  for(const s of [-1,1]){
   const x=480+s*432;
   for(const [w,h] of [[124,234],[48,146]])L(green,3,x,264-h/2,x-s*w,264-h/2,x-s*w,264+h/2,x,264+h/2);
   D(x-s*87,264,4,green);
   // Classic FIFA 18-yard penalty arc!
   c.beginPath();c.arc(x-s*87,264,50,s<0?-.68:pi-.68,s<0?.68:pi+.68);
   c.strokeStyle=green;c.lineWidth=3;c.stroke();
   drawGoalCage(s>0?1:0)
  }
  for(const end of [0,1]){
   const x=end?921:4;
   for(const y of [76,345])for(let n=0;n<3;n++)for(let k=0;k<10;k++){
    const row=k*10+y+3*n%6,bob=wait>0?4.5*Math.sin(elapsed*16+k+n):Math.sin(elapsed*3+k)*.8;
    const tint=(k+n)%4===0?gold:(k+n)%3===0?'#f7fdff':end?'#fa5974':'#40d3ff';
    D(x+6+12*n,row+bob,5,tint,4);D(x+6+12*n,row+bob-3,3,'#49384b')
   }
  }
  for(let k=0;k<16;k++)R(k*60+2,57,56,7,k<8?'#70dfff99':'#ffd1c399');
  for(const x of [48,912])for(const y of [74,454]){
   L('#f6ffff',2,x,y,x,y-17);
   P(gold,x,y-18,x+(x<480?-15:15),y-13,x,y-8)
  }
  const runner=owner===selected&&!play?passTo(selected):null;
  if(play){
   const a=play.runner,t=play.back?ball:play.mate;
   const col=queued?gold:mint;
   c.save();c.setLineDash([10,7]);c.lineDashOffset=-elapsed*54;
   L('#072e4966',6,t.x,t.y,play.x,play.y);
   L(col,3,t.x,t.y,play.x,play.y);c.restore();
   if(distance(a,play)>28)at(a.x,a.y,Math.atan2(play.y-a.y,play.x-a.x),()=>{
    for(let n=0;n<2;n++)L(col,4,23+n*10,-7,30+n*10,0,23+n*10,7)
   });
   // Animated 1-2 give-and-go target reticle
   c.save();c.translate(play.x,play.y);c.scale(1,.62);c.rotate(elapsed*2.8);
   c.setLineDash([7,6]);c.beginPath();c.arc(0,0,24,0,pi*2);
   c.strokeStyle=col;c.lineWidth=3;c.stroke();c.restore();
   D(play.x,play.y,6,col,4);
   rr(c,play.x-22,play.y-34,44,18,6,'rgba(7,24,42,0.88)',col,1.2);
   T('1-2',play.x,play.y-25,11,col);
   D(a.x,a.y,21,null,12,mint,3)
  }
  if(charging&&charge>.09){
   const x=clamp(selected.x,82,878),y=selected.y<127?selected.y+24:selected.y-65;
   rr(c,x-67,y-9,134,18,8,'#071e33');
   R(x-12.8,y-5,41,10,mint);R(x-64+charge*128-3,y-11,6,22,perfect()?mint:'#fff');
   D(912,264+(ay()||(teams[1][3].y>264?-1:1))*49,14,'#262f4190',14,perfect()?mint:gold,3)
  }
  // Crisp FIFA through-ball / lob target indicator!
  if(runner||loft){
   const a=runner||selected,end=loft||runTo(a),col=queued?gold:blue;
   const angle=Math.atan2(end.y-a.y,end.x-a.x);
   if(distance(a,end)>44){
    c.save();c.setLineDash([6,7]);c.lineDashOffset=-elapsed*42;
    L('rgba(10,36,58,0.5)',5,a.x,a.y,end.x,end.y);
    L(col+'cc',2.8,a.x,a.y,end.x,end.y);c.restore();
    at(end.x,end.y,angle,()=>{
     for(const x of [-10,0])L(col,3.5,x-5,-6,x+2,0,x-5,6)
    })
   }
   c.save();c.translate(end.x,end.y);c.scale(1,.62);c.rotate(-elapsed*3.2);
   c.setLineDash([8,6]);c.beginPath();c.arc(0,0,loft?24:19,0,pi*2);
   c.strokeStyle=col;c.lineWidth=loft?3.2:2.2;c.stroke();c.restore();
   D(end.x,end.y,loft?7:4.5,col+'bb',loft?4.5:3);
   if(loft){
    rr(c,end.x-24,end.y-36,48,18,6,'rgba(7,24,42,0.9)',col,1.3);
    T(queued?'VOLLEY':'LOB',end.x,end.y-27,11,col)
   }
  }
  for(const p of teams.flat().sort((a,b)=>a.y-b.y))player(p);
  if(runner){
   const a=runner;
   D(a.x,a.y,20,null,11,'#ffe2a1bb',2)
  }
  if(aim)D(aim.x,aim.y,15,null,15,blue,2);
  const b=ball;
  const z=loft?72*Math.sin(pi*free/loft.duration):0;
  // Curved shot swoosh ribbon trail!
  if(!owner&&shotTrail.length>2){
   const isHot=!!(spin||volley||firstTime);
   const trailCol=spin?'149,255,189':volley||firstTime?'255,229,121':loft?'98,238,255':'255,255,255';
   c.save();c.lineCap='round';
   for(let i=0;i<shotTrail.length-1;i++){
    const f=(i+1)/shotTrail.length;
    const [x1,y1,z1]=shotTrail[i],[x2,y2,z2]=shotTrail[i+1];
    c.strokeStyle=`rgba(${trailCol},${(f*(isHot?.52:.3)).toFixed(2)})`;
    c.lineWidth=Math.max(1.5,f*(isHot?14:8));
    c.beginPath();c.moveTo(x1,y1-4-z1);c.lineTo(x2,y2-4-z2);c.stroke();
    if(isHot&&f>.35){
     c.strokeStyle=`rgba(255,255,255,${(f*.55).toFixed(2)})`;
     c.lineWidth=Math.max(1,f*4);c.stroke();
    }
   }
   c.restore();
  }
  D(b.x,b.y+3,clamp(12-z*.06,6,12),'#07223955',clamp(5-z*.025,2.5,5));
  at(b.x,b.y-4-z,elapsed*(spin?14:6),()=>{
   D(0,0,11,'#fff',11,'#13213a',1.5);D(0,0,4,'#13213a');
   for(let j=0;j<5;j++)D(9*Math.cos(j*pi*.4),9*Math.sin(j*pi*.4),2,'#13213a')
  });
  // Top FIFA broadcast scoreboard bar
  rr(c,292,7,376,40,12,'rgba(6,19,36,0.92)','#ffffff22',1.3);
  T(g.mode?'CUP  '+(round+1)+' / 3':'FRIENDLY',30,28,17,'#a3bfd0','left');
  T('BLUE  '+tally[0],420,28,22,blue,'right');
  rr(c,442,13,76,28,8,overtime?'#7c2d12':'#132945',overtime?gold:'#38bdf844',1.2);
  T(overtime?'OT':Math.ceil(time)+'s',480,28,19,gold);
  T(tally[1]+'  '+names[round],540,28,22,'#ff8791','left');
  T('ATTACK  →',929,28,17,'#aac4dc','right');
  const have=owner===selected,flight=loft||play?.back||play?.call;
  if(have){
   T(play?'Give-and-go':charging?'Release on green':'X twice for a run',23,490,19,mint,'left');
   T(charging?(perfect()?'Curl ready!':'Time the shot'):'Hold Shoot to curl',23,516,19,blue,'left');
   rr(c,244,476,216,54,14,'#9af7ce');T('C    LOB',352,504,22,'#0d3143')
  }else T(flight?(queued?'Shot queued!':loft?'Shoot now to volley':'Shoot for a first-time strike'):play?(play.call?'Return queued!':'Tap Pass again for a one-two'):press?'Closing down!':'Run into a rival to tackle',28,502,21,flight?gold:'#cae6ed','left');
  const passLabel=flight?'RUNNING':play?(play.call?'RETURN SET':'X    RETURN'):have?'X    PASS':'X    SWITCH';
  const shotLabel=flight?(queued?'READY':loft?'SPACE    VOLLEY':'SPACE    FINISH'):have?(charging?'RELEASE':'SPACE    SHOOT'):play?'PASSING':rest?'PRESS    '+rest.toFixed(1):'SPACE    PRESS';
  for(const [x,name,col] of [[475,passLabel,flight?'#95b2bd':play?mint:blue],[715,shotLabel,perfect()?mint:!have&&!flight&&(rest||play)?'#97aabd':gold]]){
   rr(c,x,476,226,54,14,col);T(name,x+113,504,21,'#0d3143')
  }
  if(play&&have)R(486,520,204*play.clock/1.65,4,'#007466');
  // Floating celebration confetti & dramatic broadcast "GOAL!" banner!
  if(wait>0){
   for(const f of confetti){
    c.save();c.translate(f.x,f.y);c.rotate(f.rot);
    c.fillStyle=f.col;c.fillRect(-f.w/2,-f.h/2,f.w,f.h);c.restore()
   }
   if(goalFx){
    const pop=Math.min(1,goalFx.t*7),slide=(1-pop)*120,acc=goalFx.isUs?gold:'#ff5c72';
    c.save();c.translate(480,256);c.scale(.9+.1*pop,.9+.1*pop);
    P('rgba(6,18,34,0.94)',-270-slide,-58,288+slide,-58,258+slide,58,-300-slide,58);
    P(acc,-270-slide,-58,-254-slide,-58,-284-slide,58,-300-slide,58);
    P(acc,272+slide,-58,288+slide,-58,258+slide,58,242+slide,58);
    L(acc,3,-270-slide,-58,288+slide,-58);L(acc,3,-300-slide,58,258+slide,58);
    txt(c,goalFx.headline,0,-14,44,acc,'center',900);
    txt(c,goalFx.sub,0,28,20,'#f8fafc','center',700);
    c.restore()
   }else{
    rr(c,253,210,454,96,20,'#09233bee',gold,2);T(notice,480,260,34,gold)
   }
  }
 }
 function command(pass,lob=false){
  if(wait>0||ended)return;
  if(lob){if(owner===selected)through();return}
  if((loft||play?.back||play?.call)&&!pass){queued=true;g.fx('click');return}
  if(play&&!play.back&&pass){
   if(owner===play.mate)returnPass();
   else{play.call=true;g.fx('click')}
   return
  }
  if(owner===selected){
   if(pass)kick(true);
   else charging=true;
   return
  }
  if(target&&!target.i)return;
  if(pass){selected=teams[0][(selected.j+1)%3];switchLock=1.3;press=0;g.fx('click')}
  else if(!rest){selected=closest(0);press=.84;rest=2.3;g.fx('shoot')}
 }
 return {draw,update,key(k){if(action(k)||k==='KeyX'||k==='KeyC')command(k==='KeyX',k==='KeyC')},
  pointer(type,x,y){
   if(type==='up'){aim=null;if(finger){finger=false;shoot()}return}
   if(type==='down'&&y>462&&x>=234&&x<467&&owner===selected){command(false,true);return}
   if(type==='down'&&y>462&&x>445){command(x<708);finger=x>=708&&charging;return}
   if(type==='down'||aim)aim={x,y}
  },cancel(){aim=null;charging=finger=false;charge=0}}
}

// === stadiumTennis ===
function stadiumTennis(g){
 const {c,R,D,L,P,G,T,at,ax,action,award,pi}=spTools(g);
 const pro=g.mode===1,white='#f2fff5',lime='#e1ff59';
 let man=0,cpu=0,ours=0,theirs=0,age=0,rally=0,points=0,t=0,speed=0;
 let from=0,to=0,serve=true,away=false,touch=null,wait=0,words='',lane=1,guard=0;
 let swing=0,recover=0,cpuSwing=0,heading=0,trail=[],bounced=false,lastAim=1;
 let streak=0,fastBall=false,hitTime=0,lastShot='',lastSide=0,repeat=0;
 const gold='#ffdb68',mint='#5dfac0';
 // Depth is a fraction of court length. A positive shot goes over Coral's head.
 let depth=0,stance=0,origin=0,goal=0,shot=0,pending=0,netRush=false;
 let winners=0,gesture=null,stepBlue=0,stepRed=0,serveHot=false;
 let callout=null;
 const grit=Array.from({length:170},(_,i)=>[((i*173)%580)-290,((i*i*29+i*17)%1000)/1000,(i%3)+1,i%2]);
 const iris='#ccbaff',aqua='#63f4ef';
 const shotColor=k=>k>0?iris:k<0?aqua:gold;
 const choice=()=>stance>.25?1:stance<.06?-1:0;
 const hint=()=>choice()>0?'Net rush':choice()<0?'Deep cover':'Midcourt';
 const flight=u=>origin+(goal-origin)*u;
 const bounce=()=>shot>0?.82:shot<0?.91:.68;
 const altitude=u=>{
  const b=bounce();
  if(u<b){
   const arc=shot>0?182:shot<0?88:111;
   return 42*(1-u/b)+Math.sin(pi*u/b)*arc
  }
  return Math.max(0,Math.sin((u-b)/((1-b)*1.5)*pi))*(shot<0?25:52)
 };
 const direction=()=>ax()||(touch!==null&&Math.abs(touch-man)>21?Math.sign(touch-man):-lastAim);
 const perfect=u=>Math.abs(u-.91)<(pro?.073:.092);
 const pos=(x,d)=>[480+x*(.72+d*.55),149+d*309];
 const serveToss=()=>(Math.sin(age*4.1)+1)*.5;
 const serveSweet=()=>serveToss()>=.74;
 function showBanner(title,sub,col,dur=1.25){
  callout={title,sub,col,ttl:dur,max:dur}
 }
 function launch(out,dest,fast=0,kind=0){
  const previous=shot;
  shot=kind;origin=out?1:depth;goal=out?(shot<0?.32:0):1;
  netRush=out&&depth>.25;
  pending=0;
  away=out;from=out?man:cpu;to=clamp(dest,-260,260);t=0;bounced=false;trail=[];
  speed=(pro?1.02:.87)+Math.min(.31,rally*.03)+fast;
  if(shot)speed=(shot>0?.82:.95)+fast+(pro?.03:0);
  fastBall=out&&!shot&&fast>=.12;
  if(out)lastAim=Math.sign(to);
  else{
   // Alternate first-ball plans. A retrieved drop brings Coral forward,
   // a chased lob leaves a short court to exploit.
   const plans=[0,.34,.14,.34,0,.14];
   stance=previous<0?.34:previous>0?0:plans[(ours+theirs+rally)%plans.length];
   // Coral sometimes anticipates the cross. Repeated shots draw a stronger cover.
   lane=repeat>=2?-lastSide:gameRoll()<(pro?.48:.32)?lastAim:-lastAim;
   guard=-lane*rand(pro?30:34,pro?54:61)
  }
  g.fx('hit');
  g.note?.(kind>0?69:kind<0?57:fast>=.12?74:62,.09,'triangle',.19)
 }
 function point(won){
  wait=1.2;
  if(won){
   const isAce=rally===0;
   const win=150+Math.max(0,4-rally)*95+(isAce&&serveHot?80:0);
   ours++;points+=win;g.score(points);
   words=isAce?'ACE!':shot>0?'Lob winner!':shot<0?'Drop winner!':'Drive winner!';
   if(rally)winners|=shot>0?1:shot<0?2:4;
   if(shot<0)g.medal(0);
   if(shot>0&&netRush)g.medal(1);
   if(ours===7&&winners===7)g.medal(2);
   const [wx,wy]=pos(to,goal);
   g.burst(wx,wy,isAce?gold:shotColor(shot),isAce?28:18);
   g.ring?.(wx,wy,isAce?gold:shotColor(shot),isAce?105:74);
   if(isAce){
    g.flash?.(gold,.22);g.hitstop?.(.04);
    showBanner('ACE!',serveHot?'POWER SERVE  +'+win:'UNRETURNABLE  +'+win,gold,1.25);
    g.note?.(76,.18,'triangle',.24);g.note?.(81,.24,'triangle',.24)
   }else{
    showBanner(words.toUpperCase(),'BLUE '+ours+' – '+theirs+' CORAL',shotColor(shot),1.15);
    g.note?.(72,.18,'triangle',.22)
   }
   award(480,231,'+'+win)
  }else{
   theirs++;words=Math.abs(man-to)>(pro?82:98)?'Out of reach':hitTime&&hitTime<.68?'Early swing':'Second bounce';
   showBanner('POINT CORAL',words,'#ff8a95',1.1);
   g.fx('boom')
  }
 }
 function strike(dir,kind=0){
  if(wait||recover>0)return;
  if(away&&!serve)return;
  heading=dir||direction();
  if(serve){
   const sweetServe=serveSweet();
   serveHot=sweetServe;serve=false;
   lastShot=sweetServe?'Power serve!':'Serve';
   const [px,py]=pos(man,1);
   if(sweetServe){
    g.ring?.(px-20,py-52,gold,68);g.burst(px-20,py-52,gold,14);
    g.flash?.('#ffdb68',.14);g.popup(px,py-95,'SWEET SERVE!',gold)
   }
   launch(true,heading*(sweetServe?196:148),sweetServe?.14:0)
  }else{hitTime=t;pending=kind}
  swing=.32;recover=.42
 }
 function update(dt){
  age+=dt;swing=Math.max(0,swing-dt);cpuSwing=Math.max(0,cpuSwing-dt);recover=Math.max(0,recover-dt);
  if(callout&&(callout.ttl-=dt)<=0)callout=null;
  const dx=touch===null?ax()*428:clamp((touch-man)*19,-518,518);
  man=clamp(man+dx*dt,-272,272);
  stepBlue=Math.abs(dx)>28?Math.sin(age*20)*7:0;
  if(wait>0){
   wait-=dt;
   if(wait<=0){
    if(Math.max(ours,theirs)===7){g.over(ours>theirs?'Match won':'Match lost',ours+' to '+theirs+' · '+(pro?'Pro tour':'Beach tour'));return}
    wait=0;man=cpu=rally=streak=repeat=lastSide=swing=cpuSwing=recover=0;
    serve=true;serveHot=false;away=false;touch=gesture=null;trail=[];shot=pending=depth=stance=stepRed=0;
    // Crisp DEUCE / MATCH POINT callout banners before key points!
    if(ours===6&&theirs===6){
     showBanner('DEUCE','DECIDING POINT  ·  6 – 6',aqua,1.45);g.note?.(69,.18,'triangle',.22);g.note?.(74,.22,'triangle',.24)
    }else if(ours===6){
     showBanner('MATCH POINT','BLUE LEADS  6 – '+theirs,gold,1.4);g.note?.(72,.18,'triangle',.24)
    }else if(theirs===6){
     showBanner('MATCH POINT','CORAL LEADS  6 – '+ours,'#ff8a95',1.4);g.note?.(60,.2,'triangle',.22)
    }
   }
   return
  }
  if(serve)return;
  const before=t;t+=dt*speed;
  const x=from+(to-from)*t;
  const d=flight(t);
  const [a,b]=pos(x,d),height=altitude(t);
  trail.push([a,b-height,height]);if(trail.length>16)trail.shift();
  if(before<bounce()&&t>=bounce()){
   bounced=true;
   const dustCol=pro?'#f3a683':shot?shotColor(shot):'#d8f779';
   g.burst(a,b,dustCol,8);g.ring?.(a,b,dustCol,40);g.note?.(48,.06,'sine',.14);g.fx('click')
  }

  // An approaching defender can cut off a drive before it bounces.
  const volley=away&&netRush&&!shot;
  const contact=volley?.66:.98;
  const active=!away||t>(shot>0?.19:shot<0?.16:.19);
  const dxCourt=(away?from+(to-from)*contact:guard)-cpu;
  const dz=((away?flight(contact):stance)-depth)*920;
  const dist=Math.hypot(dxCourt,dz);
  const run=active?Math.min(1,(pro?331:279)*dt/(dist||1)):0;
  cpu+=dxCourt*run;depth+=dz/920*run;
  stepRed=active&&dist>4?Math.sin(age*21)*7:0;
  if(away&&t>=contact){
   if(Math.hypot(cpu-x,(depth-d)*920)>66){point(true);return}
   cpuSwing=.34;
   hitTime=0;
   const smash=volley||shot>0&&!netRush;
   const counter=!!rally&&!streak||smash;
   const target=rand(-185,185)-man*.29;
   if(smash){g.popup(a,b-42,volley?'VOLLEY':'SMASH','#ffa785');g.ring?.(a,b-height,'#ffa785',56)}
   launch(false,clamp(target,counter?-229:-209,counter?229:209),(pro?.03:0)+(smash?.14:counter?.065:0))
  }else if(!away&&t>.884&&t<=1.14&&Math.abs(man-x)<(pro?82:98)&&swing>0){
   const sweet=perfect(hitTime),open=heading===lane;
   repeat=heading===lastSide?repeat+1:1;lastSide=heading;
   streak=open?Math.min(3,streak+1):0;
   const bonus=10+streak*15+(sweet?65:0);
   rally++;points+=bonus;g.score(points);
   const pace=.035+streak*.065+(sweet?.122:0);
   lastShot=(sweet?'Perfect ':open?'Lane ':'Return ')+(streak>=2?'drive ':'')+'+'+bonus;
   if(open||sweet){
    g.burst(a,b-height,sweet?mint:gold,12);
    if(sweet){g.ring?.(a,b-height,mint,64);g.hitstop?.(.03)}
    if(open)g.popup(pos(lane*212,.15)[0],198,streak>=2?'DRIVE!':'OPEN!',gold)
   }
   if(pending){
    const k=pending;
    lastShot=(sweet?'Perfect ':'')+(k>0?'lob':'drop')+' +'+bonus;
    launch(true,heading*((k>0?163:112)+(open?32:0)+(sweet?25:0)),(sweet?.095:-.08)+(open?.025:0),k)
   }else launch(true,heading*(181+streak*13+(sweet?26:0)),pace)
  }else if(!away&&t>=1.155)point(false)
 }
 function athlete(x,d,blue,sw){
  const [a,b]=pos(x,d),body=blue?'#215ab5':'#cc415e',col=blue?'#56e3ff':'#ff9a69';
  at(a,b,0,()=>{
   const z=blue?1.13:.8+d*.33,step=blue?stepBlue:stepRed;
   c.scale(z,z);D(4,2,38,'rgba(12,24,46,0.34)',8);
   for(const k of [-1,1]){
    L('#ae5e42',9,k*6,-28,k*14+step,-4+k*step);D(k*15+step,-3+k*step,9,white,4);
    L('#ae5e42',9,k*11,-48,k*22,-34)
   }
   rr(c,-16,-37,32,17,5,body);rr(c,-18,-56,36,24,9,col);
   R(-16,-44,32,6,white);
   D(0,-67,15,blue?'#d58355':'#f9b087');
   D(0,-76,17,body,10);R(-18,-75,35,6,white);
   if(!blue){D(-5,-65,2,body);D(5,-65,2,body)}
   at(20,-36,sw?-.35-2.4*Math.sin(pi*sw/.34):-.71,()=>{
    L('#132549',7,0,0,30,0);D(44,0,21,'#efffee55',16,body,4);
    for(let k=-1;k<=1;k++)L(white,1,44+k*8,-13,44+k*8,13);
    for(let k=-1;k<=1;k++)L(white,1,26,k*6,62,k*6)
   })
  })
 }
 function draw(){
  // Sky + stadium horizon
  R(0,0,960,540,pro?G(0,125,'#3c2459','#c85a53','#ffcf87'):G(0,125,'#2c74b8','#56cee5','#ffe299'));
  D(788,68,46,'#ffdf8555');D(788,68,34,'#fff4be');
  R(0,88,960,40,pro?'#6c394f':'#1f98a6');
  for(let i=0;i<6;i++)R(758-i*4,89+i*5,58+i*8,2,'#ffefa099');
  for(let i=0;i<18;i++)R((i*71+age*15)%980-30,89+i*7%28,31,2,'#ffefb080');
  for(const x of [19,915,162,826]){
   L('#623851',9,x,154,x+22,36);
   for(let j=0;j<7;j++)at(x+22,36,j*.91+.09*Math.sin(age*1.5),()=>{
    P(j%2?'#237a76':'#176164',0,0,14,-17,46,-12,66,7,26,-3)
   })
  }
  // Court surround: Roland-Garros terracotta clay (Pro) vs Miami blue hard-court (Beach)!
  R(0,120,960,420,pro?G(120,540,'#7b3321','#9c452d','#682616'):G(120,540,'#0e7a80','#19afa9','#0b5e66'));
  R(0,120,960,6,pro?'#f4b580':'#fbd899');
  // Baseline & court outer perimeter drop shadow
  P('rgba(8,14,28,0.22)',...pos(-324,.02),...pos(324,.02),...pos(328,1.03),...pos(-328,1.03));
  // Main court surface
  P(G(149,458,pro?'#bd5033':'#225ea0',pro?'#d4623e':'#3688ca'),...pos(-310,0),...pos(310,0),...pos(310,1),...pos(-310,1));
  P(pro?'rgba(116,32,14,0.16)':'#072e6633',...pos(-262,.24),...pos(262,.24),...pos(262,.76),...pos(-262,.76));
  for(let i=0;i<10;i+=2)P(pro?'rgba(255,214,170,0.06)':'#ffffff09',...pos(-310,i/10),...pos(310,i/10),...pos(310,(i+1)/10),...pos(-310,(i+1)/10));
  // Crisp clay grit / acrylic court texture grain + baseline scuff shadows
  for(const [gx,gd,sz,alt] of grit){
   const [tx,ty]=pos(gx,gd);
   R(tx,ty,sz*1.4,1,pro?(alt?'rgba(255,205,168,0.2)':'rgba(92,26,12,0.2)'):(alt?'rgba(220,245,255,0.12)':'rgba(8,36,80,0.14)'))
  }
  // Baseline sun/wall shadows for crisp court depth
  P('rgba(12,18,34,0.2)',...pos(-310,0),...pos(310,0),...pos(310,.055),...pos(-310,.055));
  P('rgba(12,18,34,0.18)',...pos(-310,.96),...pos(310,.96),...pos(310,1),...pos(-310,1));
  // Net shadow cast directly onto court surface
  P('rgba(8,16,32,0.26)',...pos(-312,.48),...pos(312,.48),...pos(312,.54),...pos(-312,.54));
  if(!serve&&!wait&&!away){
   const hit=lane===(swing?heading:direction());
   P(G(148,239,hit?'#ffcb40cf':'#ffb63091','#ffd74318'),...pos(lane*140,0),...pos(lane*262,0),...pos(lane*262,.31),...pos(lane*120,.31));
   const [cx,cy]=pos(lane*198,.121);
   D(cx,cy,31+Math.sin(age*8)*4,'#13234ca1',16,gold,3);
   for(const k of [-1,1]){
    const u=cx+lane*k*7;
    L(hit?white:gold,5,u-lane*4,cy-8,u+lane*4,cy,u-lane*4,cy+8)
   }
  }
  for(const x of [-310,-262,262,310])L(white,3,...pos(x,0),...pos(x,1));
  for(const d of [0,.24,.76,1])L(white,3,...pos(d===0||d===1?-310:-262,d),...pos(d===0||d===1?310:262,d));
  L(white,3,...pos(0,.24),...pos(0,.76));
  if(!serve&&!away&&!wait){
   const col=shotColor(choice());
   const [cx,cy]=pos(guard,stance);
   D(cx,cy,46,'#10245844',11,col,3);
   rr(c,20,154,177,70,15,'#0b2148df',col,2);
   T(hint(),109,176,21,white);
   T(choice()>0?'↑ LOB':choice()<0?'↓ DROP':'DRIVE',109,203,23,col);
   const pick=swing?pending:gesture?.kind||0;
   if(pick){
    const [tx,ty]=pos((swing?heading:lane)*(pick>0?200:144),pick>0?0:.32);
    D(tx,ty,30,'#17205099',9,shotColor(pick),3)
   }
  }
  athlete(cpu,depth,false,cpuSwing);
  R(160,265,640,40,'#153251aa');
  for(let i=0;i<64;i++)R(160+i*10,265,1,40,'#fffa');
  for(let i=0;i<4;i++)R(160,265+i*10,640,1,'#fffa');
  for(const x of [155,795])R(x,253,10,57,'#102d4d');
  R(155,262,650,6,white);
  if(!wait&&!serve){
   const [mx,my]=pos(to,goal);
   D(mx,my,away?38:64,'#faff9f32',10,away?shotColor(shot):lime,2.5);
   if(!away){
    const h=swing?heading:direction();
    const [px,py]=pos(man,1);
    L('#143061',9,px-16*h,py+10,px+18*h,py+10);
    L(h===lane?gold:white,5,px-16*h,py+10,px+18*h,py+10);
    P(h===lane?gold:white,px+h*28,py+10,px+h*14,py+2,px+h*14,py+18)
   }
  }
  athlete(man,1,true,swing);
  if(!wait){
   if(!serve){
    const curH=altitude(t);
    const [sx,sy]=pos(from+(to-from)*t,flight(t));
    // Dynamic ball bounce height shadow (shrinks & fades as ball climbs, snaps crisp at bounce!)
    const shR=clamp(13-curH*.048,4.5,13),shA=clamp(.62-curH*.0024,.18,.62);
    D(sx,sy,shR,`rgba(10,22,44,${shA.toFixed(2)})`,shR*.38);
    if(bounced&&t<bounce()+.16){
     const [bx,by]=pos(from+(to-from)*bounce(),flight(bounce()));
     D(bx,by,13+(t-bounce())*110,null,6,shot?shotColor(shot):lime,2.2)
    }
   }
   // Curved topspin / slice ribbon trail!
   if(trail.length>1){
    const rgb=shot>0?'204,186,255':shot<0?'99,244,239':fastBall?'255,176,58':'225,255,89';
    c.save();c.lineCap='round';
    for(let i=0;i<trail.length-1;i++){
     const f=(i+1)/trail.length,[x1,y1]=trail[i],[x2,y2]=trail[i+1];
     c.strokeStyle=`rgba(${rgb},${(f*(fastBall?.56:.4)).toFixed(2)})`;
     c.lineWidth=Math.max(2,f*(fastBall?18:13));
     c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
     if(f>.4){
      c.strokeStyle=`rgba(255,255,255,${(f*.52).toFixed(2)})`;
      c.lineWidth=Math.max(1,f*4.5);c.stroke()
     }
    }
    c.restore()
   }
   // Serve timing sweet-spot toss glow!
   if(serve){
    const toss=serveToss(),hotServe=serveSweet();
    const [px,py]=pos(man,1),bx=px-29,by=py-34-toss*58;
    // Vertical timing sweet-spot gauge beside player
    rr(c,px-64,py-98,12,68,6,'rgba(8,22,46,0.85)','#ffffff33',1);
    rr(c,px-63,py-97,10,18,5,hotServe?gold:'rgba(255,219,104,0.55)');
    D(px-58,py-34-toss*58,5.5,hotServe?gold:lime,5.5,'#0b1f3b',1.5);
    if(hotServe){
     const glow=c.createRadialGradient(bx,by,4,bx,by,30);
     glow.addColorStop(0,'rgba(255,224,104,0.85)');glow.addColorStop(1,'rgba(255,224,104,0)');
     D(bx,by,30,glow);D(bx,by,18+Math.sin(age*18)*2,null,18,gold,2.5)
    }else D(bx,by,15,null,15,'rgba(225,255,89,0.45)',1.6);
    D(bx,by,12,lime,12,'#375c31',2);D(bx-3,by-4,4,'#fff')
   }else{
    const [x,y]=trail.at(-1)||[pos(from,origin)[0],pos(from,origin)[1]-42];
    if(!away&&perfect(t)){
     D(x,y,22,'rgba(93,250,192,0.22)',22,mint,2.2)
    }
    D(x,y,12,lime,12,'#375c31',2);D(x-3,y-4,4,'#fff')
   }
  }
  // Top Mario Tennis / Wii Sports broadcast scoreboard
  rr(c,194,10,572,48,16,'rgba(11,26,52,0.94)','#ffffff24',1.4);
  T('BLUE   '+ours,280,35,21,'#90eaff');
  const stake=ours===6&&theirs===6?'DEUCE':(ours===6||theirs===6)?'MATCH PT':'RALLY  '+rally;
  const stakeCol=ours===6&&theirs===6?aqua:(ours===6||theirs===6)?gold:lime;
  rr(c,412,17,136,34,10,'#091731',stakeCol+'66',1.3);
  T(stake,480,35,17,stakeCol);
  T(theirs+'   CORAL',678,35,21,'#ffa785');
  for(const k of [1,-1]){
   const x=k>0?12:768,lit=!wait&&!serve&&!away&&choice()===k;
   const selected=!serve&&!wait&&(away?shot===k:swing?pending===k:gesture?.kind===k);
   const col=shotColor(k),ink=selected?'#11274b':col;
   rr(c,x,463,180,67,14,selected?col:'#0b2349ee',lit?col:'#ffffff66',lit?4:2);
   for(let i=0;i<8;i++){
    const u=i/7;
    D(x+14+u*45,508-u*11-Math.sin(u*pi)*(k>0?29:12),i===7?5:2,ink)
   }
   T(k>0?'↑ LOB':'↓ DROP',x+118,497,24,ink)
  }
  rr(c,214,480,532,50,15,'#0b2349ed');
  if(serve||wait)T(serve?(serveSweet()?'SWEET SPOT!  SPACE FOR POWER SERVE':'Hit Space at gold peak to power serve'):'First to 7',480,506,serve&&serveSweet()?20:19,serve&&serveSweet()?gold:white);
  else if(away){
   T(lastShot,350,506,21,shot?shotColor(shot):streak?gold:white);
   T('Return to center',599,506,20,white);
  }else{
   T(t<.63?'Aim for gold':perfect(t)?'Drive!':t<.99?'Swing!':'Now!',326,506,22,t<.63?gold:perfect(t)?mint:lime);
   const mark=u=>419+u/1.16*297;
   rr(c,419,496,297,18,8,'#527291');
   R(mark(.68),496,mark(1.14)-mark(.68),18,'#a8bb6e');
   const half=pro?.073:.092;
   R(mark(.91-half),494,mark(.91+half)-mark(.91-half),22,mint);
   R(mark(t)-5,488,10,34,'#163343');R(mark(t)-3,489,6,32,white)
  }
  for(let j=0;j<3;j++)D(457+j*23,68,7,streak>j?gold:'#0b2349',7,'#0b2349',2);
  // Crisp ACE! / DEUCE / MATCH POINT broadcast callout banner!
  if(callout){
   const ratio=callout.ttl/callout.max,enter=Math.min(1,(1-ratio)*8),alpha=Math.min(1,ratio*4.5);
   c.save();c.globalAlpha=alpha;c.translate(480,248);c.scale(.9+.1*enter,.9+.1*enter);
   P('rgba(8,22,46,0.94)',-228,-48,244,-48,220,48,-252,48);
   P(callout.col,-228,-48,-214,-48,-238,48,-252,48);
   L(callout.col,2.6,-228,-48,244,-48);L(callout.col,2.6,-252,48,220,48);
   txt(c,callout.title,0,-10,36,callout.col,'center',900);
   if(callout.sub)txt(c,callout.sub,0,24,16,'#f1f5f9','center',700);
   c.restore()
  }else if(wait){rr(c,309,230,342,69,18,'#081b3ae8',gold,2);T(words,480,266,31,white)}
 }
 return {draw,update,key(k){
  if(action(k))strike(0);
  else if(k==='ArrowUp'||k==='ArrowDown')strike(ax()||lane,k==='ArrowUp'?1:-1)
 },pointer(type,x,y){
  if(type==='down'){
   if(y>=452&&(x<203||x>757)&&!serve){
    strike(lane,x<203?1:-1);return
   }
   gesture={y,kind:0}
  }
  if(!gesture)return;
  touch=clamp((x-480)/1.27,-272,272);
  gesture.kind=Math.abs(gesture.y-y)>65?Math.sign(gesture.y-y):0;
  if(type==='up'){
   const k=gesture.kind;
   strike(k&&Math.abs(touch-man)<21?lane:direction(),k);
   gesture=touch=null
  }
 },cancel(){gesture=touch=null}}
}

// === stadiumBoxing ===
function stadiumBoxing(g){
 const {c,R,D,L,P,G,T,at,action,award,pi}=spTools(g);
 const rivals=[
  ['BOLT','#ab5639','#ee9960','#f54b57','#842453','#ffcd4b'],
  ['FROST','#c88258','#ffd1a0','#6c5fff','#302398','#91f8ff'],
  ['ONYX','#66332a','#ae6243','#ffa52d','#b3372a','#e3fb85']
 ];
 const gold='#ffe375',cyan='#81fcff',dark='#14152b';
 let age=0,phase='read',timer=1.5,stance=0,slip=0,guard=0,swing=0,punch=1,strong=false;
 let hp=100,fit=100,bars=110,round=0,side=1,total=0,chain=0,impact=0,panic=0,tip='';
 let attack=0,recovery=0,ended=false,sweat=[],hitX=480,hitY=196,lastHitSweet=false;
 const crowd=Array.from({length:225},(_,i)=>[(i*53)%960,194+(i*19)%102,['#4753a6','#7560ac','#67aecd','#bd677f'][i%4]]);
 function phaseFor(name,seconds){phase=name;timer=seconds}
 // Combinations read from the first glove. A cross switches hands.
 const patterns=[['H','J','H','JH'],['JH','J','HH','JH'],['S','JH','JS','JHJ']];
 let combo='',beat=0,wind=1,charging='',charge=0,upper=false,perfect=false,defenseAge=0;
 // Each clean combination survives defensive turns until the boxer takes a hit.
 const plans=[['JH','HJ'],['HJJ','JJH'],['JHJ','HJH']];
 let plan=plans[0][0],step=0,traps=0,pinned=0,pulse=0,openTime=1;
 function nextPlan(){
  plan=plans[round][traps%2];step=0
 }
 function spawnSweat(x,y,dir,count,big=false){
  for(let i=0;i<count&&sweat.length<90;i++){
   const ang=(dir>0?-.25:pi+.25)+rand(-.85,.85),spd=rand(big?190:120,big?430:270);
   sweat.push({x:x+rand(-14,14),y:y+rand(-14,10),vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-rand(60,150),r:rand(2.2,big?5.2:3.8),ttl:rand(.26,.55),max:.55,col:i%3===0?'#ffffff':'#b8f6ff'})
  }
 }
 function pin(){
  traps++;pinned|=1<<round;step=0;
  g.medal(0);if(pinned===7)g.medal(2);
  phaseFor('ropes',1.85);fit=Math.min(100,fit+46);recovery=.23;
  g.fx('score');g.shake(7);g.flash?.(cyan,.24);g.ring?.(480,175,cyan,135);
  g.note?.(72,.16,'triangle',.24);g.note?.(79,.22,'triangle',.25);
  g.burst(480,159,cyan,26);
  g.popup(480,126,'On the ropes!',cyan)
 }
 function incoming(){
  side=attack%3===0?-1:gameRoll()<.5?1:-1;
  combo=patterns[round][attack++%4];beat=0;telegraph()
 }
 function telegraph(){
  const kind=combo[beat];
  wind=(kind==='J'?.84:kind==='S'?1.12:1.04)-.08*round-(beat?.09:0);
  phaseFor('warn',wind);g.fx('click');
  g.note?.(kind==='S'?78:kind==='H'?74:66,.1,'triangle',kind==='J'?.14:.22)
 }
 function move(i,touch=false){
  if(ended||phase==='down'||recovery>0)return;
  if(i<3){
   charging='';charge=0;defenseAge=0;
   if(i===1){guard=.55;slip=0;stance=0}
   else{slip=.55;stance=i===0?-1:1;guard=0}
   recovery=.31;g.fx('click');return
  }
  if(charging)return;
  if(i===4){
   if(fit<32){g.popup(480,318,'Catch your breath','#ffb392');return}
   charging=touch?'touch':'key';charge=0;guard=slip=0;return
  }
  strike(false)
 }
 function releaseHeavy(){
  charging='';strike(true);charge=0
 }
 function strike(heavy){
  if(ended||phase==='down')return;
  if(fit<12){g.popup(480,318,'Catch your breath','#ffb392');return}
  strong=heavy;upper=heavy&&charge>=.44;
  const sweet=upper&&charge<=.76;
  guard=slip=0;swing=upper?.44:strong?.34:.25;
  punch=strong?1:-1;fit=Math.max(0,fit-(upper?42:strong?32:12));recovery=upper?.78:strong?.63:.34;
  if(phase!=='counter'&&phase!=='read'&&phase!=='ropes'){
   g.fx('click');g.popup(480,186,'Blocked','#d7dfff');return
  }
  const counter=phase==='counter',finisher=phase==='ropes';
  const kind=heavy?'H':'J',linked=!finisher&&plan[step]===kind;
  if(finisher){
   if(sweet)g.medal(1);
   nextPlan()
  }else if(linked){
   step++;pulse=.27;
   recovery=upper?.53:heavy?.39:.25
  }else step=kind===plan[0]?1:0;
  const damage=finisher?(sweet?54:upper?36:heavy?23:12):
    (counter?(sweet?30:upper?24:strong?18:10):(sweet?16:upper?12:strong?9:5))+(counter&&perfect?5:0);
  bars=Math.max(0,bars-damage);impact=.24;
  hitX=480+punch*30;hitY=upper?164:196;lastHitSweet=sweet||finisher;
  const gain=damage*3+chain*5;total+=gain;g.score(total);
  // Crisp Punch-Out!! impact hitstop, screen flash, sweat spray & impact shockwave!
  if(sweet||finisher){
   g.hitstop?.(.06);g.flash?.(gold,.34);g.ring?.(hitX,hitY,gold,148);
   g.note?.(46,.16,'sawtooth',.22);g.note?.(76,.2,'triangle',.24)
  }else if(counter||upper||strong){
   g.hitstop?.(.045);g.flash?.(counter?cyan:gold,.22);g.ring?.(hitX,hitY,counter?cyan:gold,96);
   g.note?.(counter?62:50,.13,'triangle',.22)
  }else{
   g.ring?.(hitX,hitY,'#ffffffaa',52);g.note?.(54,.07,'triangle',.16)
  }
  spawnSweat(hitX,hitY-16,punch,sweet?22:strong||counter?14:8,sweet||upper);
  g.fx('hit');g.shake(sweet?9.5:strong?6.5:2.5);g.burst(hitX,hitY,gold,sweet?30:strong?18:9);
  g.popup(677,269,(finisher&&sweet?'STAR FINISHER!  ':sweet?'STAR UPPERCUT!  ':upper?'UPPERCUT  ':counter?'COUNTER  ':'')+'+'+gain,gold);
  if(!bars){
   total+=200;g.score(total);phaseFor('down',1.6);award(404,180,'+200');
   g.hitstop?.(.075);g.flash?.(gold,.38);g.ring?.(480,185,gold,190);
   spawnSweat(480,150,punch,28,true);
   g.note?.(81,.32,'triangle',.28);g.note?.(76,.32,'triangle',.22);g.shake(9)
  }else if(finisher){
   phaseFor('reset',.55)
  }else if(step===plan.length)pin()
 }
 function update(dt){
  if(ended)return;
  age+=dt;timer-=dt;defenseAge+=dt;pulse=Math.max(0,pulse-dt);
  slip=Math.max(0,slip-dt);guard=Math.max(0,guard-dt);swing=Math.max(0,swing-dt);
  impact=Math.max(0,impact-dt);panic=Math.max(0,panic-dt);recovery=Math.max(0,recovery-dt);
  fit=Math.min(100,fit+dt*(swing?8:28));
  for(let i=sweat.length-1;i>=0;i--){
   const s=sweat[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=520*dt;
   if((s.ttl-=dt)<=0)sweat.splice(i,1)
  }
  if(charging){
   if(charging==='key'&&!g.down('KeyX'))releaseHeavy();
   else charge+=dt
  }
  if(timer>0)return;
  if(phase==='down'){
   if(round===2){ended=true;g.over('Bellstreet champion','Won all three bouts');return}
   round++;bars=110+round*35;hp=Math.min(100,hp+35);fit=100;attack=0;traps=0;nextPlan();
   phaseFor('read',1.6);return
  }
  if(phase==='read'||phase==='reset'||phase==='ropes'){
   if(phase==='ropes')nextPlan();
   incoming()
  }else if(phase==='warn'){
   const dodged=slip>0&&stance===-side;
   perfect=(dodged||guard>0)&&defenseAge<=.19;
   const crush=combo[beat]==='S'&&guard&&!perfect;
   if((guard||dodged)&&!crush){
    chain++;tip=perfect?'Perfect!':dodged?'Clean slip!':'Guarded!';
    if(perfect){fit=Math.min(100,fit+25);g.ring?.(480,320,gold,72);g.note?.(74,.14,'triangle',.22)}
    g.popup(480,244,tip,perfect?gold:cyan);g.fx('score');recovery=0;
    openTime=perfect?1.65:dodged?1.38:1.12;phaseFor('counter',openTime)
   }else{
    const damage=crush?7:combo[beat]==='S'?24:combo[beat]==='J'?9+round:14+round*2;
    hp=Math.max(0,hp-damage);chain=step=0;g.shake(10);g.fx('boom');panic=.27;
    g.hitstop?.(.04);g.flash?.('#ff3b5c',.28);
    charging='';charge=0;g.popup(480,244,(crush?'Guard break  ':'')+'−'+damage,'#ffaf8b');
    g.burst(480+side*160,315,'#ff857b',20);phaseFor('cover',.56);
    if(!hp){ended=true;g.over('Counted out','Reached opponent '+(round+1)+' of 3');return}
   }
   guard=slip=0;
   if(++beat<combo.length){side=-side;telegraph()}
  }else phaseFor('read',rand(.59,1.06)-round*.12)
 }
 function drawGlint(x,y,rad,col){
  c.save();c.translate(x,y);c.rotate(age*4.5);
  const gr=c.createRadialGradient(0,0,2,0,0,rad);
  gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,col);gr.addColorStop(1,'rgba(255,227,117,0)');
  D(0,0,rad,gr);
  P('#fff',0,-rad,rad*.18,-rad*.18,rad,0,rad*.18,rad*.18,0,rad,-rad*.18,rad*.18,-rad,0,-rad*.18,-rad*.18);
  c.restore()
 }
 function glove(x,y,s,side,fill,shade,tilt=0){
  at(x,y,tilt,()=>{
   c.scale(s*side,s);
   rr(c,-27,6,58,46,13,shade,dark,4);
   rr(c,-25,22,54,15,4,'#fbfaf1',dark,2);
   rr(c,-38,-41,76,71,29,shade,dark,4);
   rr(c,-34,-39,65,56,24,fill);
   rr(c,-28,-33,40,12,7,'#ffffff51');
   rr(c,-44,-11,25,34,13,shade,dark,3);rr(c,-41,-8,17,24,9,fill)
  })
 }
 function draw(){
  const [name,skin,light,coat,shade,trim]=rivals[round];
  R(0,0,960,540,G(0,470,'#0e112a',['#3d367f','#164a83','#733751'][round],['#b55390','#5cf6ff','#ffa14b'][round]));
  for(const k of [-1,1]){
   const a=480+k*341;
   P('#fff1',a-69,65,a+69,65,510-k*55,396,450-k*148,396);
   rr(c,a-85,61,170,45,9,'#161c3a');
   for(let j=0;j<6;j++){
    R(a-76+26*j,69,21,12,'#ddfaff');R(a-76+26*j,86,21,12,'#fff6d4')
   }
   R(a-13,106,26,223,'#1a2042')
  }
  for(const [x,y,col] of crowd){D(x,y,8,col);R(x-8,y+9,16,18,dark)}
  R(0,308,960,232,G(307,530,'#453578','#7d6bc5'));
  for(const y of [180,225,270]){
   R(0,y+7,960,6,'#1e163d');
   R(0,y,960,8,y===225?'#fff1ce':y===180?'#f65072':'#36b5ff')
  }
  for(const k of [-1,1]){
   rr(c,458+k*407,149,44,163,11,dark);
   rr(c,462+k*407,155,36,150,11,k<0?'#1686b7':'#ce4165')
  }
  const pinnedNow=phase==='ropes',stunned=pinnedNow||phase==='reset';
  if(stunned){
   R(0,59,960,399,'#29143f77');
   for(let j=0;j<26;j++){
    const a=j*pi/13;
    at(480,234,a,()=>P(j%2?'#ffdf6944':'#fff5',238+Math.sin(age*10+j)*27,0,610,-11,610,11))
   }
   for(let j=0;j<3;j++){
    const y=162+j*63+Math.sin(age*18)*5*timer;
    for(const k of [-1,1]){
     L(dark,17,480,y,480+k*480,y-48);
     L(['#f55365','#fff3df','#5aafff'][j],10,480,y,480+k*480,y-48)
    }
   }
  }
  const open=phase==='counter'||stunned,warning=phase==='warn',down=phase==='down';
  const heavyTelegraph=warning&&(combo[beat]==='H'||combo[beat]==='S');
  const center=480+Math.sin(age*3.8)*26+impact*117*punch-(slip?stance*95*Math.sin(pi*slip/.55):0);
  const bob=7*Math.sin(age*6)-(upper?impact*156:0)+(down?(1.6-timer)*235:0);
  if(down){
   // Dramatic KO ring spotlight cone!
   const spot=c.createLinearGradient(480,55,480,440);
   spot.addColorStop(0,'rgba(255,227,117,0.34)');spot.addColorStop(1,'rgba(255,227,117,0)');
   P(spot,410,55,550,55,690,450,270,450)
  }
  at(center,188+bob+(stunned?18:0),impact*punch*.68+(stunned?.11*Math.sin(age*7):0),()=>{
   if(stunned){
    c.scale(.89,.89);
    for(let i=0;i<5;i++){
     const a=age*4+2*pi*i/5;
     at(Math.cos(a)*96,-112+Math.sin(a)*17,a,()=>{
      P(gold,0,-16,4,-4,16,0,4,4,0,16,-4,4,-16,0,-4,-4)
     })
    }
   }
   for(const k of [-1,1]){
    L(dark,54,k*34,141,k*71,278);L(skin,43,k*34,141,k*71,278);
    D(k*80,73,41,skin,43,dark,4);
    L(dark,49,k*85,80,k*105,139);L(skin,40,k*85,80,k*105,139)
   }
   rr(c,-79,40,158,135,44,skin,dark,4);
   rr(c,-71,44,142,61,24,light);
   P(skin,-43,52,-13,11,13,11,43,52,0,79);
   L(skin,4,0,68,0,111);
   rr(c,-76,145,152,71,20,shade,dark,5);
   R(-72,154,144,17,trim);rr(c,-22,148,44,27,6,coat,dark,3);
   L(dark,5,0,191,0,216);
   for(const k of [-1,1]){
    D(k*48,0,14,skin,18,dark,4);
    D(k*51,1,6,light)
   }
   rr(c,-50,-60,100,116,30,skin,dark,5);
   rr(c,-44,-46,88,87,28,light);rr(c,-46,-64,92,32,13,dark);
   if(round===0)for(let k=-2;k<=2;k++)D(k*18,-61,15,dark);
   if(round===1)P('#f4efff',-47,-49,-27,-84,-23,-69,11,-89,3,-77,40,-71,16,-42);
   if(round===2)rr(c,-20,-87,40,55,12,dark);
   rr(c,-51,-45,102,15,6,trim,dark,2);
   for(const k of [-1,1]){
    rr(c,k*22-12,-15,24,12,5,heavyTelegraph&&timer<=.55?'#fff6b0':'#fff');
    D(k*19,-9,5,dark);
    L(dark,7,k*36,-24,k*9,-17)
   }
   // Punch-Out!! yellow-flash eye glint before heavy swings!
   if(heavyTelegraph&&timer<=.62){
    const gScale=timer<=.24?1.35:1;
    drawGlint(side*19,-9,(22+6*Math.sin(age*34))*gScale,'#ffe375')
   }
   P(skin,-3,-7,-11,9,7,9);rr(c,-17,20,34,11,6,dark);R(-11,21,22,5,'#fff');
   for(const k of [-1,1]){
    const thrown=(warning&&side===k)?clamp(1-timer*4,0,1):phase==='cover'&&side===k?timer/.56:0;
    const load=warning&&k===side?1-thrown:0;
    const x=k*(open?127:warning?98:73)-k*thrown*46+k*load*(combo[beat]==='J'?12:48);
    const y=open?101:warning&&k===side?7+thrown*48+load*(combo[beat]==='S'?58:0):40;
    L(dark,46,k*105,131,x,y);L(light,36,k*105,131,x,y);
    glove(x,y,1.22+thrown*1.42,k,coat,shade,k*.18);
    // Iconic Punch-Out!! yellow telegraph glint on the cocked heavy glove!
    if(warning&&k===side&&timer>.08){
     const bigGlint=combo[beat]==='S'||combo[beat]==='H';
     const pulseR=(bigGlint?44:28)+10*Math.sin(age*36);
     D(x,y,pulseR*.95,null,pulseR*.95,timer<=.22?'#ffe375':'rgba(255,227,117,0.55)',3.5);
     drawGlint(x+k*10,y-14,pulseR,bigGlint?'#ffe375':'#ffffff')
    }
   }
  });
  // Comic-arcade impact starburst on clean hits!
  if(impact>.02){
   const ratio=impact/.24;
   c.save();c.globalAlpha=ratio;c.translate(hitX,hitY);
   for(let j=0;j<10;j++){
    const a=j*pi/5+age;
    L(lastHitSweet?gold:'#fff',lastHitSweet?4.5:3,Math.cos(a)*14,Math.sin(a)*14,Math.cos(a)*(54+(1-ratio)*46),Math.sin(a)*(54+(1-ratio)*46))
   }
   c.restore()
  }
  // Directional sweat spray droplets!
  for(const s of sweat){
   const alpha=clamp(s.ttl/s.max*1.4,0,1);
   c.save();c.globalAlpha=alpha;
   L(s.col,s.r,s.x,s.y,s.x-s.vx*.024,s.y-s.vy*.024);
   D(s.x,s.y,s.r*.65,'#ffffff');c.restore()
  }
  if(phase==='read'&&!attack){
   const title=['QUICK HANDS','DOUBLE CROSS','GUARD BREAKER'][round];
   rr(c,51,134,234,80,13,'#121831f5',trim,2);
   T(name,168,160,27,trim);T(title,168,192,19,'#fff')
  }
  if(!down&&!stunned){
   const x=warning?(side<0?792:168):792;
   rr(c,x-140,118,280,115,18,'#10172ff5',pulse?gold:cyan,pulse?4:2);
   T('ROPE COMBO',x,142,21,cyan);
   const w=252/plan.length;
   for(let i=0;i<plan.length;i++){
    const a=x-126+i*w,now=i===step,color=plan[i]==='H'?gold:cyan;
    rr(c,a+3,162,w-6,42,11,i<step?'#197258':now?color:'#303855',now?'white':'#ffffff30',now?2:1);
    T(i<step?'✓':plan[i]==='H'?'HEAVY':'JAB',a+w/2,184,i<step?24:17,now?dark:'#fff')
   }
   T(warning?'Defend to keep your combo':step?'Keep going!':'Land these in order',x,218,15,'#d4dfff')
  }
  if(pinnedNow){
   rr(c,634,126,287,106,16,'#15142cef',gold,3);
   T('ON THE ROPES',778,152,23,gold);
   T('One free punch',778,182,18);
   rr(c,658,203,240,10,5,'#ffffff35');
   rr(c,658,203,240*timer/1.85,10,5,gold)
  }
  if(chain>1&&!warning&&!down){
   rr(c,57,274,175,46,14,'#121831f5',cyan,2);
   T(chain+'  STREAK',144,298,20,cyan)
  }
  const cue=timer<=.19?gold:timer<=.55?cyan:'#ff9369';
  if(warning){
   const x=480+side*312,kind=combo[beat];
   rr(c,x-135,120,270,109,17,'#181533f7',cue,3);
   T(({H:'HOOK',J:'JAB',S:'SMASH'})[kind]+'   '+(beat+1)+' / '+combo.length,x,144,20,cue);
   T(side<0?'SLIP RIGHT  →':'←  SLIP LEFT',x,176,26,'#fff');
   rr(c,x-113,201,226,12,6,'#ffffff29');
   R(x-113,201,226*.55/wind,12,'#397084');R(x-113,201,226*.19/wind,12,'#a9833c');
   R(x-113,204,226*timer/wind,6,cue);R(x-116+226*timer/wind,196,6,22,'#fff')
  }
  const hot=charge>=.44&&charge<=.76;
  for(const k of [-1,1]){
   const hit=punch===k&&swing?Math.sin(swing/(upper?.44:strong?.34:.25)*pi):0;
   const load=k===1&&charging?clamp(charge/.44,0,1):0;
   const x=480+k*(253-hit*(upper?234:192))-(slip?stance*76:0)+load*32;
   const y=401-hit*(upper?215:166)-(guard?104:0)+load*29;
   if(upper&&hit>.25)for(let j=-1;j<2;j++)L(gold,5,x+j*24,y+32,x+hit*84+j*34,y+hit*150);
   if(load){
    const auraR=86+Math.sin(age*22)*7;
    D(x,y,auraR,hot?'rgba(255,215,70,0.34)':'rgba(103,223,255,0.2)',auraR,hot?gold:cyan,hot?6:4);
    if(hot)drawGlint(x,y-22,42,gold)
   }
   glove(x,y,1.96-hit*.65,k,'#249dfb','#184294',k*.36-load*.65)
  }
  if(panic)R(0,0,960,540,'#ff33552b');
  R(0,0,960,59,'#091532e8');
  T('BLUE',21,29,20,cyan,'left');T(name,939,29,20,trim,'right');
  for(const [x,k,f,col] of [[92,1,hp/100,cyan],[853,-1,bars/(110+round*35),trim]]){
   rr(c,k>0?x:x-269,21,269,16,7,'#414263');
   rr(c,k>0?x:x-269*f,21,269*f,16,7,col)
  }
  T('BOUT   '+(round+1)+' / 3',480,22,18,'#fff');
  // Star Punch charge meter glow (3 Punch-Out!! stars!)
  const starCount=Math.min(3,chain+step+(hot?1:0));
  for(let s=0;s<3;s++){
   const sx=456+s*24,litStar=s<starCount||hot;
   if(litStar)D(sx,45,10,'rgba(255,227,117,0.3)');
   T('★',sx,45,litStar?18:14,litStar?gold:'#3d4768')
  }
  rr(c,298,342,364,88,18,'rgba(14,20,42,0.94)',hot?gold:open?cyan:'#ffffff24',hot?3:1.6);
  const message=down?'KNOCKDOWN!':warning?timer<=.55?(combo[beat]==='S'?'Slip now!':'Slip or guard now!'):'Watch the gloves':phase==='reset'?'Back to center':charging?(hot?'★ STAR PUNCH! RELEASE!':charge>.76?'Uppercut ready':'Charging Star Punch…'):pinnedNow?'Hold Heavy for gold!':open?'Counter now!':phase==='cover'?'Hit!':'Jab or heavy';
  T(message,480,370,22,warning?cue:open||down||hot?gold:'#fff');
  T(charging?'STAR CHARGE':'STAMINA',360,404,13,hot?gold:'#dde8ff');
  rr(c,418,397,204,12,6,'#283052');
  if(charging){
   rr(c,418+204*.44,397,204*.32,12,5,hot?gold:'rgba(255,227,117,0.65)');
   if(hot)rr(c,418,395,204,16,7,'rgba(255,227,117,0.18)',gold,2);
   R(415+204*Math.min(1,charge),391,6,24,'#fff')
  }else rr(c,418,397,fit*2.04,12,6,fit>=32?gold:'#ff907d');
  if(phase==='counter')rr(c,325,424,310*timer/openTime,4,2,cyan);
  for(const [i,label] of ['←   SLIP','↓   GUARD','SLIP   →','JAB','X   HEAVY'].entries()){
   const x=17+i*187;
   const suggested=!down&&!warning&&(pinnedNow?i===4:phase!=='reset'&&phase!=='cover'&&i===(plan[step]==='H'?4:3));
   if(suggested){
    const y=452+Math.sin(age*9)*3;
    P('#fff',x+77,y-13,x+100,y-13,x+88,y)
   }
   const active=i===4?charging:i===3?swing&&!strong:i===1?guard:slip&&stance===i-1;
   rr(c,x,457,177,63,17,i===4?gold:i===3?cyan:active?'#267aa2':'#202553',active||suggested?'#fff':'#ffffff57',active||suggested?5:2);
   if(i===4&&!charging){
    T(label,x+88,480,21,dark);T('HOLD TO CHARGE',x+88,504,15,dark)
   }else T(i===4?'RELEASE':label,x+88,490,22,i<3?'#fff':dark)
  }
  // Dramatic Punch-Out!! KO Knockdown Count Banner!
  if(down){
   const elapsedDown=1.6-timer;
   const countNum=elapsedDown<.35?'DOWN!':elapsedDown<.7?'1...':elapsedDown<1.05?'2...':elapsedDown<1.35?'3...':'K.O.!';
   const isKO=countNum==='K.O.!';
   const pulseS=1+.06*Math.sin(age*26);
   c.save();c.translate(480,225);c.scale(pulseS,pulseS);
   P('rgba(12,14,32,0.95)',-245,-62,265,-62,238,62,-272,62);
   P(isKO?gold:'#ff4d64',-245,-62,-229,-62,-256,62,-272,62);
   P(isKO?gold:'#ff4d64',249,-62,265,-62,238,62,222,62);
   L(isKO?gold:'#ff4d64',3.5,-245,-62,265,-62);L(isKO?gold:'#ff4d64',3.5,-272,62,238,62);
   txt(c,countNum,0,-10,isKO?56:48,isKO?gold:'#fff','center',900);
   txt(c,name+(isKO?' IS OUT COLD!':' HIT THE CANVAS!'),0,34,18,cyan,'center',800);
   c.restore()
  }
 }
 function key(k){
  const i=['ArrowLeft','ArrowDown','ArrowRight','Space','KeyX'].indexOf(k);
  if(i>=0)move(i);else if(action(k))move(3)
 }
 return {update,draw,key,cancel(){charging='';charge=0},pointer(type,x,y){
  if(type==='down')move(y>=448?clamp(Math.floor((x-12)/187),0,4):x<316?0:x>644?2:3,true);
  if(type==='up'&&charging==='touch')releaseHeavy()
 }}
}

// === tablePinball ===
function tablePinball(g){
 const {c,G,T,D,L,P,R,action}=spTools(g);
 const cyan='#55f5ff',pink='#ff60b1',gold='#ffce63',amber='#ff9e2c';
 const walls=[],slings=[],bumpers=[[416,146,25],[544,146,25],[480,230,26]],targets=[[382,252],[480,92],[578,252]];
 const touches=new Map(),left=[390,439,1],right=[570,439,-1],arms=[left,right],angles=[.32,.32],blurAngles=[.32,.32],pulse=[0,0],lit=[0,0,0];
 const bumpFlash=[0,0,0],slingFlash=[0,0];
 const track=[[308,393],[308,125],[317,91],[347,62],[390,44],[570,44],[613,62],[643,91],[652,125],[652,393]];
 for(let i=1;i<track.length;i++)walls.push(track[i-1].concat(track[i]));
 for(const side of [-1,1]){
  const X=x=>480+x*side;
  walls.push([X(172),393,X(90),439],[X(163),171,X(132),110],[X(132),110,X(101),91],[X(172),188,X(152),215]);
  const shape=[X(116),291,X(75),352,X(116),368];
  slings.push(shape)
 }
 let x,y,vx,vy,score=0,mult=1,lives=3,combo=0,save=0,launch=0,phase='',lastBump=-1;
 const balls=[],omega=[0,0],sparks=[];
 const mint='#71ffcb',displays=new Map();
 let magnet=false,shift=0,notice='',ink='',ttl=0;
 function announce(msg,color,duration=1.15){
  notice=msg;ink=color;ttl=duration
 }
 function addSpark(sx,sy,col,n=1){
  for(let i=0;i<n&&sparks.length<75;i++){
   sparks.push({x:sx+rand(-4,4),y:sy+rand(-4,4),vx:rand(-75,75),vy:rand(-75,55),r:rand(1.4,3),ttl:rand(.18,.38),max:.38,col})
  }
 }
 // Each orb must leave a lane before it can light that lane again.
 // Rotating the lamps while an orb is inside cannot farm a jackpot.
 function press(side){
  pulse[side]=.13;
  if(phase!=='live'){fire();return}
  g.note?.(side?54:50,.045,'triangle',.12);
  const held=balls.find(o=>o.caught);
  if(held){
   held.side=side;
   if(held.caught>=.27)release(held);
   return
  }
  if(!lit.some(Boolean))return;
  if(side)lit.unshift(lit.pop());else lit.push(lit.shift());
  shift=side?.28:-.28
 }
 function release(o){
  const manual=o.side!==undefined;
  const right=manual?o.side:lit[0]&&!lit[2];
  Object.assign(o,ball(right?515:-515,-669));
  if(manual)g.medal(1);
  g.fx('jump');g.ring?.(480,365,mint,76);g.note?.(72,.14,'triangle',.22);g.burst(480,365,mint,18)
 }
 let charge=0,hot=-1,bonus=300;
 const ball=(vx=0,vy=0)=>({x:480,y:365,vx,vy,rest:0,trail:[],inside:0,caught:0,side:undefined});
 function serve(){
  phase='ready';ttl=shift=0;magnet=false;displays.clear();angles.fill(.32);blurAngles.fill(.32);balls.length=0;balls.push(ball());launch=0;combo=0;mult=1;lit.fill(0)
 }
 serve();
 const aim=()=>335*Math.sin(launch*3.2)+6;
 function fire(){
  if(phase!=='ready')return;
  phase='live';balls[0]=ball(aim(),-776);save=5;g.fx('jump');g.ring?.(480,365,cyan,68);g.note?.(60,.14,'triangle',.2);g.burst(480,365,cyan)
 }
 function bumper(i,a,b){
  mult=lastBump!==i&&combo>0?Math.min(mult+1,5):1;
  combo=2;lastBump=i;
  const hit=i===hot;
  award(50*mult+(hit?bonus:0),a,b,hit?gold:cyan);g.shake(hit?2.4:1.7);
  // Crisp Space Cadet bumper impact light-rings & climbing synth chime!
  g.ring?.(a,b,hit?gold:cyan,hit?104:72);
  g.note?.(64+mult*3+(hit?5:0),.11,'triangle',.22);
  addSpark(a,b,hit?gold:cyan,hit?10:6);
  if(hit){
   bonus+=100;if(bonus===600)g.medal(2);hot=(i+1)%3;g.flash?.(gold,.16);g.fx('clear')
  }else if(balls.length===1&&++charge===4){
   charge=0;hot=(i+1)%3;bonus=300;
   balls.push(ball(a>=480?-302:302,-770));
   announce('★ MULTIBALL ★',gold,1.5);
   g.flash?.(gold,.26);g.ring?.(480,365,gold,160);
   g.note?.(72,.16,'triangle',.24);g.note?.(79,.22,'triangle',.24);
   g.burst(480,365,gold,22);g.fx('clear')
  }
 }
 function award(n,X,Y,color){
  score+=n;g.score(score);
  if(Y===290&&n===1000){
   announce('★ JACKPOT +1,000 ★',gold,1.6);
   g.flash?.(gold,.28);g.ring?.(480,290,gold,185);
   g.note?.(76,.18,'triangle',.24);g.note?.(83,.26,'triangle',.25)
  }
  else if(n===15)displays.set(X<480?'left':'right',{n,color,time:.42});
  else displays.set(X+','+Y,{n,color,time:.56});
  g.burst(X,Y,color,10);g.fx('score')
 }
 function readout(id,X,Y){
  const d=displays.get(id);
  if(!d)return false;
  const w=d.n>=1000?56:d.n>=100?46:39;
  rr(c,X-w/2,Y-11,w,22,9,'#100e30',d.color,1.6);
  T('+'+d.n,X,Y+1,15,d.color);
  return true
 }
 function contact(px,py,r,restitution,kick=0,ux=0,uy=0){
  const dx=x-px,dy=y-py,d=Math.hypot(dx,dy);
  if(d>=r||d<1e-7)return false;
  const nx=dx/d,ny=dy/d;
  x+=nx*(r-d);y+=ny*(r-d);
  const vn=(vx-ux)*nx+(vy-uy)*ny;
  if(vn>=0)return false;
  const impulse=Math.max(-vn*(1+restitution),kick-vn);
  vx+=impulse*nx;vy+=impulse*ny;
  return true
 }
 function rail(x1,y1,x2,y2,r=5,kick=0,omega=0){
  const dx=x2-x1,dy=y2-y1,t=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy),0,1);
  return contact(x1+t*dx,y1+t*dy,r+9,.77,kick,-dy*t*omega,dx*t*omega)
 }
 function arm(i,ang=angles[i]){
  const [u,v,sign]=arms[i];
  return [u,v,u+sign*69*Math.cos(ang),v+69*Math.sin(ang)]
 }
 function physics(h,orb){
  if(orb.caught){
   orb.caught+=h;
   const t=Math.min(1,orb.caught/.27),k=(1-t)**2;
   orb.x=480+(orb.entry-480)*k;orb.y=365+114*k;
   if(orb.caught>2.8||t===1&&orb.side!==undefined)release(orb);
   return
  }
  ({x,y,vx,vy}=orb);
  vx*=1-.06*h;vy=vy*(1-.06*h)+775*h;
  x+=vx*h;y+=vy*h;
  for(const w of walls)rail(...w);
  for(let i=0;i<2;i++){
   const s=slings[i],active=slingFlash[i]<=0;
   if(rail(s[0],s[1],s[2],s[3],5,active?456:0)&&active){
    slingFlash[i]=.14;g.ring?.(x,y,pink,54);g.note?.(67,.07,'triangle',.16);award(15,x,y,pink)
   }
   rail(s[2],s[3],s[4],s[5]);rail(s[0],s[1],s[4],s[5]);
   if(rail(...arm(i),9,0,omega[i])&&omega[i]*arms[i][2]<0){vy=Math.min(vy,-352);addSpark(x,y,cyan,4);g.fx('hit')}
  }
  for(let i=0;i<3;i++){
   const [a,b,r]=bumpers[i],active=bumpFlash[i]<=0;
   if(contact(a,b,r+9,.9,active?514:0)&&active){
    bumpFlash[i]=.15;
    bumper(i,a,b)
   }
   const [p,q]=targets[i];
   const distance=Math.hypot(p-x,q-y),bit=1<<i;
   if(distance>30)orb.inside&=~bit;
   if(distance<24&&!(orb.inside&bit)){
    orb.inside|=bit;
    if(lit[i])continue;
    lit[i]=1;g.ring?.(p,q,gold,64);g.note?.(70+i*4,.11,'triangle',.2);award(100,p,q,gold);
    const count=lit[0]+lit[1]+lit[2];
    if(count===2)g.medal(0);
    if(count===3){
     lit.fill(0);magnet=true;
     award(1000,480,290,gold);save=5;g.fx('clear');g.shake(4)
    }
   }
  }
  const speed=Math.hypot(vx,vy);
  if(speed>880){vx*=880/speed;vy*=880/speed}
  orb.rest=speed<18?orb.rest+h:0;
  if(orb.rest>.45){vx=(x>480?-1:1)*176;vy=-315;orb.rest=0}
  orb.x=x;orb.y=y;orb.vx=vx;orb.vy=vy;
  if(magnet&&y>=479&&vy>0){
   magnet=false;orb.entry=x;orb.caught=h;orb.vx=orb.vy=0;
   g.fx('clear');g.ring?.(x,478,mint,86);g.burst(x,478,mint,18);ttl=0
  }
 }
 function stepBalls(h){
  for(let i=0;i<2;i++){
   const previous=angles[i];
   angles[i]=pulse[i]>0?Math.max(-.52,previous-13*h):Math.min(.32,previous+6*h);
   omega[i]=(angles[i]-previous)*arms[i][2]/h
  }
  for(const orb of balls)physics(h,orb);
  if(balls.length<2||balls.some(o=>o.caught))return;
  const [a,b]=balls,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d>=18||d<.0001)return;
  const nx=dx/d,ny=dy/d,shift=(18-d)*.5;
  a.x-=nx*shift;a.y-=ny*shift;b.x+=nx*shift;b.y+=ny*shift;
  const kick=.94*Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny);
  a.vx-=nx*kick;a.vy-=ny*kick;b.vx+=nx*kick;b.vy+=ny*kick;
  addSpark((a.x+b.x)*.5,(a.y+b.y)*.5,gold,4)
 }
 function update(dt){
  launch+=dt;ttl-=dt;
  shift=Math.sign(shift)*Math.max(0,Math.abs(shift)-dt);
  for(const [id,d] of displays)if((d.time-=dt)<=0)displays.delete(id);
  for(let i=sparks.length-1;i>=0;i--){
   const s=sparks[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=240*dt;
   if((s.ttl-=dt)<=0)sparks.splice(i,1)
  }
  for(let i=0;i<2;i++){
   pulse[i]-=dt;slingFlash[i]-=dt;
   blurAngles[i]+=(angles[i]-blurAngles[i])*Math.min(1,dt*18);
   if(g.down(i?'KeyD':'KeyA')||g.down(i?'ArrowRight':'ArrowLeft')||Array.from(touches.values()).includes(i))pulse[i]=.03
  }
  bumpFlash.forEach((v,i)=>bumpFlash[i]-=dt);
  if(phase==='ready')return;
  if(phase==='lost'){
   if(launch>.75){if(!lives)g.over('Power down','Three balls played');else serve()}
   return
  }
  save=Math.max(0,save-dt);
  combo-=dt;if(combo<=0)mult=1;
  for(let j=0;j<4;j++)stepBalls(dt/4);
  for(let i=balls.length-1;i>=0;i--){
   const orb=balls[i],{x,y,trail}=orb;
   trail.push([x,y]);if(trail.length>15)trail.shift();
   if((balls.length>1||hot!==-1)&&Math.hypot(orb.vx,orb.vy)>240&&gameRoll()<.45){
    addSpark(x,y,i?gold:cyan,1)
   }
   if(y<=522)continue;
   if(balls.length>1){
    balls.splice(i,1);hot=-1;g.burst(x,500,gold,10)
   }else if(save>0){
    balls[0]=ball(-286,-765);save=0;g.fx('jump');g.ring?.(480,468,cyan,90);g.flash?.(cyan,.18);announce('⚡ BALL SAVE ⚡',cyan,1.25)
   }else{
    lives--;phase='lost';launch=0;g.fx('boom');g.shake(4);g.burst(x,494,pink,18)
   }
  }
 }
 function key(k){
  if(action(k))fire();
  if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k))press(+(k==='KeyD'||k==='ArrowRight'))
 }
 function touch(type,X,Y,id){
  if(type==='down'){
   const side=+(X>=480);touches.set(id,side);press(side)
  }
  if(type==='up'||type==='cancel')touches.delete(id)
 }
 function drawDMD(dual,held,field){
  // Authentic recessed amber Dot-Matrix Display (DMD) score marquee at top!
  rr(c,292,4,376,36,9,'#0a0812','#4b3a72',2);
  rr(c,296,7,368,30,6,'#140d0a','#ff9e2c44',1);
  // Subtle LED matrix grid texture
  c.fillStyle='rgba(255,158,44,0.08)';
  for(let gx=302;gx<660;gx+=6)for(let gy=11;gy<35;gy+=5)c.fillRect(gx,gy,2.5,2.5);
  if(ttl>0&&phase==='live'){
   const blink=Math.sin(launch*22)>-.45;
   if(blink)txt(c,notice,480,23,17,ink===gold?'#ffd166':ink,'center',900)
  }else{
   txt(c,'BALL '+(4-lives)+'/3',348,23,13,'#ff8c42','center',800);
   txt(c,String(score).padStart(7,'0'),480,23,18,'#ffb84d','center',900);
   txt(c,dual?'MULTIBALL':'×'+mult+' CHAIN',606,23,13,dual?'#ffe066':'#ff9e2c','center',800)
  }
 }
 function draw(){
  R(0,0,960,540,G(0,540,'#110a2e','#1d133e','#060818'));
  for(let j=-600;j<980;j+=54)L('#925bee20',2,j,0,j+560,540);
  const dual=hot!==-1,held=balls.find(o=>o.caught);
  const field=!!held||magnet;
  if(!g.compact){
   for(const X of [151,809]){
    const power=X<480,tint=power?dual?gold:cyan:field?mint:gold;
    rr(c,X-102,176,204,187,18,G(176,363,'#251650','#0e0b27'),tint+'66',2);
    L(tint,3,X-36,177,X+36,177);
    T(power?dual?'GOLD BONUS':'MULTIBALL':field?'MAGNET':'JACKPOT',X,213,17,tint);
    T(power?dual?'+'+bonus:charge+' / 4':held?'AIM':magnet?'ARMED':'1,000',X,258,39);
    if(power){
     for(let j=0;j<4;j++)rr(c,X-67+j*35,289,29,9,4,dual||j<charge?tint:'#392865',tint)
    }else lit.forEach((v,i)=>T('★',X+(i-1)*39,293,25,v===1?gold:'#705098'));
    T(power?dual?'Hit the gold ring':'Hit any bumper':held?'Tap a flipper':magnet?'Drain protected':'Flippers shift stars',X,331,17,'#d5cef4')
   }
  }
  // Space Cadet recessed playfield deck with circuit traces & starfield glass reflection
  rr(c,288,42,384,484,64,G(42,526,dual?'#4f203d':'#1a1047','#070c22','#130e34'),dual?gold:'#47377d',4);
  for(let s=0;s<28;s++)D(312+(s*67)%336,64+(s*113)%420,1.2,'rgba(170,225,255,0.28)');
  for(const j of [95,124,153])D(480,211,j,null,j,dual?'rgba(255,206,99,0.2)':'rgba(129,96,215,0.22)',2);
  c.lineJoin='round';c.lineCap='round';
  // Directional traces show the lamp order, including the bottom wrap.
  for(let i=0;i<3;i++){
   const [a,b]=targets[i],[p,q]=targets[(i+1)%3];
   const dx=p-a,dy=q-b;
   L('#ffce633b',2,a,b,p,q);
   for(let k=1;k<17;k++){
    const t=(k+(shift?Math.sign(shift)*(1-Math.abs(shift)/.28):0))/17;
    D(a+t*dx,b+t*dy,shift?2.4:1.4,shift?gold:'#ffce6355')
   }
   if(shift){
    const sign=Math.sign(shift),t=.5+sign*(.28-Math.abs(shift))*.85;
    c.save();c.translate(a+t*dx,b+t*dy);c.rotate(Math.atan2(sign*dy,sign*dx));
    P('#fff5ad',8,0,-4,-7,-1,0,-4,7);c.restore()
   }
  }
  // Glowing neon Space Cadet playfield rails!
  const railOuter=dual?'rgba(255,158,44,0.28)':'rgba(85,245,255,0.22)';
  const railMid=dual?'#fb923c':'#7c4dff';
  const railCore=dual?'#fff3c4':'#d8f6ff';
  for(const wall of walls){
   L(railOuter,21,...wall);L('#332864',15,...wall);L(railMid,9,...wall);L(railCore,2.8,...wall)
  }
  for(let i=0;i<2;i++){
   const s=slings[i];P(slingFlash[i]>0?'#ff99ca':'#5e2c7d',...s);
   L('rgba(255,96,177,0.32)',15,...s,s[0],s[1]);
   L(pink,8,...s,s[0],s[1]);L('#ffd6fd',2,...s,s[0],s[1]);
   readout(i?'right':'left',i?583:377,337);
   // Flipper motion blur swept fan arc!
   const [a,b,u,v]=arm(i);
   const diff=Math.abs(angles[i]-blurAngles[i]);
   if(diff>.025){
    const [,,bu,bv]=arm(i,blurAngles[i]);
    P(`rgba(85,245,255,${clamp(diff*.75,.12,.36).toFixed(2)})`,a,b,bu,bv,u,v);
    L('rgba(255,255,255,0.25)',6,a,b,(u+bu)*.5,(v+bv)*.5)
   }
   L('#1c1b42',24,a,b+3,u,v+3);L(pulse[i]>0?'#ffffff':cyan,18,a,b,u,v);L('#1e7cff',8,a,b,u,v);D(a,b,5.5,'#e6ffff',5.5,'#0b1f3b',1.2)
  }
  for(let i=0;i<3;i++){
   const [a,b,r]=bumpers[i],h=bumpFlash[i]>0;
   if(i===hot){
    D(a,b,r+14,'#ffc73338',r+14,gold,2.2);
    for(let k=0;k<6;k++){
     const ang=k*Math.PI/3+launch*2.4;
     D(a+Math.cos(ang)*(r+13),b+Math.sin(ang)*(r+13),3.2,'#fff6bc')
    }
   }
   if(h)D(a,b,r+14,'rgba(85,245,255,0.35)');
   D(a,b,r+7,h?'#efffff':'#12254b',r+7,'#4b63a3',2);
   D(a,b,r,i===hot?G(b-r,b+r,'#fffbd3',gold,'#ff701c'):G(b-r,b+r,'#b4ffff','#41dbff','#2755ce'));
   D(a,b,r-6,h?'white':'#223070',r-6,'#071945',3);
   D(a,b,r-12,i===hot?'#974314':h?'#ff84b9':'#993ec6',r-12,'#ef8bff',2);
   if(!readout(a+','+b,a,b))T(i===hot?'+'+bonus:'×'+mult,a,b+1,i===hot?13:14);
   const [p,q]=targets[i],on=lit[i]===1;
   if(on)D(p,q,24+Math.sin(launch*6)*1.5,'#ffce6330',24,gold,1.6);
   D(p,q,19,on?gold:'#443260',19,gold,1.5);
   if(!readout(p+','+q,p,q))T('★',p,q,22,on?'#a45215':gold)
  }
  T(dual?'GOLD  +'+bonus:'MULTIBALL',480,289,15,dual?gold:'#aba0e2');
  for(let j=0;j<4;j++)rr(c,427+j*27,301,24,7,3,dual?gold:j<charge?cyan:'#3f3667',dual?gold:'#8075b4');
  // Prominent Ball-Save pulse indicator between the flippers!
  if(save>0&&!magnet&&phase==='live'){
   const fastBlink=save<2?Math.sin(launch*22)>0:true;
   const pulseGlow=.55+.45*Math.sin(launch*(save<2?20:7));
   if(fastBlink){
    D(480,466,22,`rgba(85,245,255,${(.22*pulseGlow).toFixed(2)})`);
    P(`rgba(85,245,255,${(.85*pulseGlow).toFixed(2)})`,480,450,496,466,480,482,464,466);
    T('SAVE',480,466,9,'#061428')
   }
  }
  if(magnet){
   L('#54ffb758',10,414,478,546,478);
   for(let j=0;j<=22;j++){
    const X=414+j*6;
    D(X,478+2.4*Math.sin(j*.82-launch*16),2.2,mint)
   }
   for(const X of [414,546])D(X,478,5.5,'#fff',5.5,mint,2)
  }
  if(held){
   for(const s of [-1,1])for(let j=1;j<=8;j++){
    const t=j*.02;
    D(480+s*515*t,365-669*t+387*t*t,2+((j+launch*9)%4)*.55,mint)
   }
   D(480,365,18,'#64ffc830',18,mint,2);
   c.beginPath();c.arc(480,365,22,-Math.PI/2,Math.PI*(1.5-2*held.caught/2.8));
   c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  }else if(phase==='ready'){
   for(let j=1;j<=4;j++){
    const t=j*.016;
    D(480+t*aim(),365-776*t+387*t*t,4.2-j*.42,'#ffe9a2')
   }
   T('Tap or press Space',480,400,17,'#eaf0ff')
  }
  // Multiball & bumper spark trails!
  for(const s of sparks){
   c.save();c.globalAlpha=clamp(s.ttl/s.max,0,1);
   D(s.x,s.y,s.r,s.col);c.restore()
  }
  // Metallic chrome steel pinballs with horizon reflection & luminous trails!
  if(phase!=='lost')balls.forEach(({x,y,trail},i)=>{
   const multi=balls.length>1||dual;
   for(let j=0;j<trail.length;j++){
    const [a,b]=trail[j],f=(j+1)/trail.length;
    D(a,b,1.2+f*(multi?6.5:5),i||multi?`rgba(255,198,84,${(f*.42).toFixed(2)})`:`rgba(85,245,255,${(f*.38).toFixed(2)})`)
   }
   // Soft contact shadow
   D(x+2,y+4,10,'rgba(4,6,18,0.48)');
   // Metallic chrome sphere gradient with dark equatorial reflection band + colored rim bounce
   const chrome=c.createLinearGradient(x-7,y-10,x+7,y+10);
   chrome.addColorStop(0,'#ffffff');chrome.addColorStop(.28,'#e2f1ff');
   chrome.addColorStop(.52,i?'#6e4314':'#2b3b66');chrome.addColorStop(.78,i?gold:cyan);chrome.addColorStop(1,'#f8fafc');
   D(x,y,10,chrome,10,i?'#ffe89a':'#d6f4ff',1.2);
   D(x-3,y-4,3,'#ffffff');D(x+3.5,y+3.5,1.8,i?gold:cyan)
  });
  drawDMD(dual,held,field);
  const hud=held?'AIM RETURN':magnet?'MAGNET ON':phase==='lost'?(lives?'Ball lost':'Power down'):dual?'MULTIBALL':save>0?'SAVE  '+Math.ceil(save)+'s':phase==='ready'?'SHIFT STARS':lit.some(Boolean)?'SHIFT STARS':'FLIPPERS';
  P(cyan,343,495,361,484,361,506);P(cyan,617,495,599,484,599,506);T(hud,480,field?503:496,17,field?mint:save>0?cyan:'#c0bcef')
 }
 return {draw,update,key,touch,pointer:(t,x,y)=>touch(t,x,y,0),cancel(){touches.clear();pulse.fill(0)}}
}

// === tableCurl ===
function tableCurl(g){
 const {c,G,T,D,L,R,at,action,ax,ay}=spTools(g);
 const ice='#004675',palette=['#24aeff','#ff5676'],ringX=727,ringY=268,teeX=92,r=19,brake=118;
 const dist=s=>Math.hypot(s.x-ringX,s.y-ringY);
 let game=[0,0],end=1,lead=0,turn=0,stones=[],thrown=0,mover=null,curl=0;
 let aimX=ringX,aimY=ringY,stage='aim',wait=0,drag=false,message='',detail='';
 const local=g.mode===1,brushTime=.62,name=['Blue','Red'],tint=['#80e5ff','#ff9ea6'];
 let press=false,brush=brushTime,sweeping=false,clock=0,spaceAgain=false,sweepTick=0;
 const lanes=[135,ringY,401],frostSparks=[],sweepTrack=[];
 let lane=1,touched=false,rivals=[],readout=null,iceSheet=null;
 // Doubles opening. The lead has a guard, the hammer has a stone in the house.
 function rack(){
  lane=1;readout=null;sweepTrack.length=0;frostSparks.length=0;
  const offset=end===1?0:84;
  stones=[[lead,478,ringY-offset*.7],[1-lead,790,ringY-offset]].map(([team,x,y])=>
   ({team,x,y,vx:0,vy:0,rot:team?.52:-.5,spin:0,trail:[]}))
 }
 rack();
 const human=()=>!turn||local;
 const inHouse=(list)=>list.filter(s=>dist(s)<=146+r).sort((a,b)=>dist(a)-dist(b));
 function standings(list=stones){
  const home=inHouse(list),team=home[0]?.team;
  const n=home.findIndex(s=>s.team!==team);
  return {team,home,count:n===-1?home.length:n}
 }
 function aim(x,y){
  aimX=clamp(x,368,896);aimY=clamp(y,96,439)
 }
 function delivery(x,y,spin,start=lane){
  const sy=lanes[start],angle=Math.atan2(y-sy,x-teeX);
  const speed=Math.sqrt(2*brake*Math.hypot(x-teeX,y-sy));
  return {team:turn,x:teeX,y:sy,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle),spin,rot:0,trail:[]}
 }
 function targetCPU(){
  // Try draws, angled approaches and takeouts on copies of the ice.
  let best=-Infinity;
  const attempts=[];
  for(const start of [1,0,2])for(const spin of (start===1?[0,-1,1]:[0])){
   for(let i=0;i<8;i++){
    attempts.push([ringX+Math.cos(i*2.4)*i*9,ringY+Math.sin(i*2.4)*i*9-spin*91,spin,start])
   }
   for(const b of stones)if(!b.team&&b.x>370){
    const x=Math.min(914,b.x+207),y=lanes[start]+(b.y-lanes[start])*(x-teeX)/(b.x-teeX);
    attempts.push([x,y-spin*61,spin,start])
   }
  }
  for(const [x,y,k,start] of attempts){
   if(y<90||y>444)continue;
   const board=stones.map(s=>({...s}));
   board.push(delivery(x,y,k,start));
   for(let i=0;i<260&&motion(board,1.85/120,false);i++){}
   const {team,count,home}=standings(board);
   const merit=(count?(team?1:-1)*(count*80+150-dist(home[0])):0)+rand(-14,14);
   if(merit>best){
    best=merit;lane=start;aim(x+rand(-24,24),y+rand(-20,20));curl=k
   }
  }
 }
 function launch(){
  if(stage!=='aim'&&stage!=='cpu')return;
  stage='slide';drag=false;press=false;spaceAgain=false;brush=brushTime;sweeping=false;
  touched=false;readout=null;sweepTrack.length=0;rivals=inHouse(stones).filter(b=>b.team!==turn);
  mover=delivery(aimX,aimY,curl);
  stones.push(mover);thrown++;g.fx('shoot');g.note?.(48,.09,'sine',.14)
 }
 function glide(s,dt,sweep=false){
  const speed=Math.hypot(s.vx,s.vy);
  if(!speed)return;
  // Curl becomes stronger as the running surface slows down.
  const v=Math.max(0,speed-dt*brake*(sweep?.74:1));
  const k=s.spin*(.066+.23*Math.max(0,1-speed/400))*dt*(sweep?.16:1);
  const u=(Math.cos(k)*s.vx-Math.sin(k)*s.vy)/speed,w=(Math.cos(k)*s.vy+Math.sin(k)*s.vx)/speed;
  s.x+=u*(speed+v)*dt*.5;s.y+=w*(speed+v)*dt*.5;s.vx=v*u;s.vy=v*w;s.rot+=(.7+s.spin*2.5)*dt
 }
 const out=s=>s.x>938||s.x<29||s.y<77||s.y>458;
 function motion(stones,dt,live){
  for(const s of stones)glide(s,dt,live&&s===mover&&sweeping);
  for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
   const a=stones[i],b=stones[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(d>=2*r||d<.01)continue;
   const u=dx/d,v=dy/d,overlap=r-d/2;
   a.x-=overlap*u;a.y-=overlap*v;b.x+=overlap*u;b.y+=overlap*v;
   const impulse=.94*((a.vx-b.vx)*u+(a.vy-b.vy)*v);
   if(impulse>0){
    a.vx-=u*impulse;a.vy-=v*impulse;b.vx+=u*impulse;b.vy+=v*impulse;
    a.spin=b.spin=0;
    if(live&&(a===mover||b===mover))touched=true;
    if(live&&impulse>30){
     const hx=a.x+r*u,hy=a.y+r*v;
     g.fx('hit');g.ring?.(hx,hy,'#ffffff',clamp(impulse*.35,34,76));
     g.note?.(76,.055,'triangle',clamp(impulse/300,.14,.28));
     g.burst(hx,hy,'white',8)
    }
   }
  }
  for(let i=stones.length-1;i>=0;i--){
   const s=stones[i];
   if(out(s)){
    if(live){
     g.burst(s.x,s.y,palette[s.team]);g.fx('hit');
     g.popup(s.x,s.y,s===mover?'Out':s.team===turn?'Out':'Takeout!',tint[turn])
    }
    stones.splice(i,1)
   }else if(live&&(s.vx||s.vy)){
    s.trail.push([s.x,s.y]);if(s.trail.length>25)s.trail.shift()
   }
  }
  return stones.some(s=>s.vx||s.vy)
 }
 const canSweep=()=>stage==='slide'&&human()&&stones.includes(mover)&&Math.hypot(mover.vx,mover.vy)>5;
 function slide(dt){
  sweeping=canSweep()&&brush>0&&(press||g.down('KeyX')||(spaceAgain&&g.down('Space')));
  if(sweeping){
   brush=Math.max(0,brush-dt);
   const spd=Math.hypot(mover.vx,mover.vy)||1,nx=mover.vx/spd,ny=mover.vy/spd;
   const bx=mover.x+nx*28,by=mover.y+ny*28;
   sweepTrack.push([bx,by]);if(sweepTrack.length>36)sweepTrack.shift();
   // Spawn crisp ice-frost sweep sparks ahead of the stone!
   for(let k=0;k<2&&frostSparks.length<80;k++){
    const perp=Math.sin(clock*48)*14+rand(-10,10);
    frostSparks.push({
     x:bx-ny*perp,y:by+nx*perp,
     vx:-nx*rand(20,65)+rand(-42,42),vy:-ny*rand(20,65)+rand(-42,42),
     r:rand(1.6,3.4),ttl:rand(.18,.42),max:.42,col:k?'#ffffff':'#7cfef6'
    })
   }
   if((sweepTick-=dt)<=0){sweepTick=.085;g.note?.(86,.035,'sine',.07)}
  }
  if(motion(stones,dt*1.85,true))return;
  sweeping=press=false;
  const {team,count}=standings();
  if(human()&&stones.includes(mover)&&dist(mover)<=146+r){
   if(!touched&&dist(mover)<=33){
    g.medal(0);g.ring?.(mover.x,mover.y,'#ffe08c',68);g.note?.(76,.16,'triangle',.24);
    g.popup(mover.x,mover.y-30,'On the button!',tint[turn])
   }
   if(rivals.some(b=>!stones.includes(b)||dist(b)>146+r)){
    g.medal(1);g.popup(mover.x,mover.y-30,'Hit & stay',tint[turn])
   }
  }
  lane=1;readout=null;
  if(thrown<8){
   turn=1-turn;stage=human()?'aim':'cpu';wait=1.05;curl=0;aimX=ringX;aimY=ringY;
   if((local&&count)||(!turn&&team===0))g.fx('score')
  }else{
   stage='end';wait=2.35;
   if(count){
    if(count>=2&&(local||team===0))g.medal(2);
    game[team]+=count;lead=team;
    if(local||team===0){
     g.score(Math.max(game[0],local?game[1]:0)*500);g.fx('clear');
     g.flash?.(palette[team],.22);g.ring?.(ringX,ringY,palette[team],155);
     g.note?.(64,.16,'triangle',.22);g.note?.(76,.24,'triangle',.25);
     g.burst(ringX,ringY,palette[team],28)
    }
   }
   message=count?(team===0?'Blue':'Red')+' scores '+count:'Blank end';
   detail=end===2?'Final score   '+game[0]+'  —  '+game[1]:'Next end • '+(lead===0?'Blue':'Red')+' throws first'
  }
 }
 function key(k){
  if(stage==='slide'&&k==='Space')spaceAgain=true;
  if(stage!=='aim')return;
  if(action(k))launch();
  else if(k==='KeyZ'){lane=(lane+1)%3;g.fx('hit')}
  else if(k==='KeyQ'||k==='KeyE')curl=curl===(k==='KeyQ'?-1:1)?0:k==='KeyQ'?-1:1
 }
 function pointer(t,x,y){
  if(t==='cancel'){press=drag=false;return}
  if(t==='up')press=false;
  if(stage==='slide'&&t==='down')press=true;
  if(stage!=='aim')return;
  if(t==='down'){
   if(y>=475){
    if(x<378)curl=clamp(Math.floor((x-22)/119)-1,-1,1);
    if(x>=766)launch();
    return
   }
   if(y<65)return;
   if(x<154){lane=clamp(Math.round((y-135)/133),0,2);g.fx('hit');return}
   drag=true
  }
  if(!drag)return;
  aim(x,y);if(t==='up')launch()
 }
 function update(dt){
  clock+=dt;
  for(let i=frostSparks.length-1;i>=0;i--){
   const f=frostSparks[i];f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=(1-2.5*dt);f.vy*=(1-2.5*dt);
   if((f.ttl-=dt)<=0)frostSparks.splice(i,1)
  }
  if(stage==='slide'){slide(dt);return}
  if(stage==='cpu'){if((wait-=dt)<=0){targetCPU();launch()}return}
  if(stage==='end'){
   if((wait-=dt)<=0){
    if(end===2){
     g.over(game[0]===game[1]?'Level on ice':game[0]>game[1]?'Blue wins!':'Red wins',game[0]+' to '+game[1]);return
    }
    end++;thrown=0;turn=lead;stage=human()?'aim':'cpu';rack();curl=0;wait=.75;aimX=ringX;aimY=ringY
   }
   return
  }
  if(!drag)aim(aimX+ax()*dt*144,aimY+ay()*dt*144)
 }
 function drawCurlArc(x,y,spinDir,rad=27){
  if(!spinDir)return;
  c.save();c.translate(x,y);
  const start=clock*3.2*spinDir,span=Math.PI*1.15;
  c.beginPath();c.arc(0,0,rad,start,start+span*spinDir,spinDir<0);
  c.strokeStyle='#7cfef6';c.lineWidth=2.6;c.lineCap='round';c.stroke();
  const tip=start+span*spinDir,tx=Math.cos(tip)*rad,ty=Math.sin(tip)*rad;
  c.translate(tx,ty);c.rotate(tip+(spinDir>0?Math.PI/2:-Math.PI/2));
  L('#7cfef6',2.5,-6,-4,0,0,-6,4);c.restore()
 }
 function stone(x,y,team,angle){
  // Realistic Scottish granite curling stone with rotating 3D gooseneck handle!
  D(x,y+5,r+1.5,'rgba(2,22,50,0.28)');
  D(x,y,r,G(y-r,y+r,'#66748a','#303d54','#182233'),r,'#1e2e4a',1.6);
  // Polished striking band + granite mineral flecks
  D(x,y-2,r-2.5,G(y-r,y+r,'#edf7ff','#a6c1d6','#425878'),r-2.5,'#ffffffaa',1);
  for(let k=0;k<6;k++){
   const a=angle+k*1.047;
   D(x+Math.cos(a)*(r-5),y-2+Math.sin(a)*(r-5),1.1,k%2?'#ffffff99':'#1e293b88')
  }
  D(x,y-3.5,11.5,palette[team],11.5,'#1e293b',1.2);
  D(x,y-3.5,8,team?'#b91c4c':'#0369a1');
  // Rotating contoured gooseneck handle with directional tip!
  at(x,y-3.5,angle,()=>{
   rr(c,-10,-4.5,21,9,4.5,'rgba(12,20,38,0.45)');
   rr(c,-9,-5.2,19,7.5,3.8,palette[team],'#ffffff',1.4);
   D(6.5,-1.5,2.5,'#ffffff')
  })
 }
 // Trace every moving rock, including secondary contacts and roll-outs.
 // During a sweep this shows the result of letting go right now.
 function predict(){
  const aiming=stage==='aim';
  const board=stones.map(b=>({...b}));
  const shot=aiming?delivery(aimX,aimY,curl):board[stones.indexOf(mover)];
  if(aiming)board.push(shot);
  const tracks=board.map(b=>({b,path:[[b.x,b.y]]}));
  for(let i=0;i<345;i++){
   const moving=motion(board,1.85/120,false);
   for(const track of tracks){
    const {b,path}=track,[x,y]=path[path.length-1];
    if((b.x-x)**2+(b.y-y)**2>110)path.push([b.x,b.y])
   }
   if(!moving)break
  }
  const moving=tracks.filter(t=>t.b!==shot&&t.path.length>1);
  const rival=moving.some(t=>t.b.team!==turn);
  const kind=out(shot)?'Out of play':rival?'Hit & roll':moving.length?'Raise':dist(shot)<=33?'Button':dist(shot)>146+r?'Guard':'Draw';
  return {shot,tracks,kind,board:standings(board),aimX,aimY,curl,lane}
 }
 function forecast(){
  if(stage==='slide'||!readout||readout.aimX!==aimX||readout.aimY!==aimY||readout.lane!==lane||readout.curl!==curl)readout=predict();
  const {shot,tracks,kind}=readout;
  c.save();c.beginPath();c.rect(23,66,914,401);c.clip();
  for(const {b,path} of tracks){
   const main=b===shot;
   if(!main&&path.length<2)continue;
   const line=main?'#104e89':'#ffcf34',edge=main?'#fff':'#794708';
   c.lineCap='round';
   for(let i=1;i<path.length;i+=2){
    const [x,y]=path[i];D(x,y,main?3.8:4,line,4,edge,1.3)
   }
   if(out(b)){
    for(const w of [8,4]){
     const ink=w===8?'#fff':'#ce294e',x=clamp(b.x,40,920),y=clamp(b.y,86,450);
     L(ink,w,x-9,y-9,x+9,y+9);L(ink,w,x+9,y-9,x-9,y+9)
    }
   }else{
    D(b.x,b.y,19,palette[b.team]+'66',19,edge,6);D(b.x,b.y,19,null,19,line,3);
    D(b.x,b.y,5,line,5,edge,2)
   }
   if(!main&&path.length>4){
    const [x,y]=path[2],[u,v]=path[4];
    at(u,v,Math.atan2(v-y,u-x),()=>{
     L(edge,8,-9,-8,0,0,-9,8);L(line,4,-9,-8,0,0,-9,8)
    })
   }
  }
  c.restore();
  return kind
 }
 function launchRail(){
  rr(c,42,80,100,375,28,'#093961d4','#fff',2);
  L('#91cbec55',3,teeX,120,teeX,418);
  for(let i=0;i<3;i++){
   const sy=lanes[i];
   if(i===lane){
    D(teeX,sy,32,'#123256',32,tint[turn],3);
    stone(teeX,sy,turn,curl*.6);
    if(curl)drawCurlArc(teeX,sy,curl,28)
   }else{
    D(teeX,sy,28,'#305a80',28,'#97c2df',2);
    L('#b7e9ff',4,85,sy-10,98,sy,85,sy+10)
   }
  }
  rr(c,47,186,90,30,9,'#082345');
  T('Z · Lane',92,201,18,'#c2edff')
 }
 function paintSheet(sc){
  const {grad,rect,line,disc}=motionArt(sc);
  rect(0,0,960,540,grad(0,0,0,540,'#071730','#123d72','#061733'));
  rr(sc,20,62,920,411,27,grad(0,62,0,474,'#c2e1f2','#f2fbff','#cbe7f7'),'#ffffff',4);
  sc.save();sc.beginPath();sc.roundRect(24,66,912,403,24);sc.clip();
  // Olympic Red / White / Blue concentric house bullseye rings (painted under the ice!)
  for(const [rad,col] of [[146,'#1d5bbf'],[106,'#f6fcff'],[70,'#e0314b'],[29,'#f8fcff']]){
   disc(ringX,ringY,rad,col,rad,'rgba(12,45,86,0.16)',1.5)
  }
  // Center pin & Olympic court lines (hog line, tee line, back line, center line)
  line('#c82848aa',7,333,66,333,469);line('#1e518c77',2.2,878,66,878,469);
  line('#1d4b8055',2,24,ringY,934,ringY);line('#1d4b8055',2,ringX,69,ringX,465);
  disc(ringX,ringY,4.5,ice);
  // Subtle direction chevrons & ring dial ticks
  for(let j=0;j<2;j++){
   const yy=j?390:141;
   for(let i=0;i<3;i++){const xx=414+i*30;line('#2870a624',9,xx,yy,xx+14,yy+15,xx,yy+30)}
  }
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;
   sc.save();sc.translate(ringX,ringY);sc.rotate(a);
   line('#ffffffaa',1.8,144,0,i%4?139:133,0);sc.restore()
  }
  // Frosted pebbled ice glaze & longitudinal specular gloss bands ON TOP of the painted rings!
  rect(24,66,912,403,grad(0,66,0,469,'rgba(255,255,255,0.22)','rgba(220,245,255,0.06)','rgba(255,255,255,0.18)'));
  for(let i=0;i<6;i++)rect(24,84+i*64,912,18,'rgba(255,255,255,0.08)');
  // Fine pebbled ice stipple & crystalline frost scratches
  for(let i=0;i<420;i++){
   const px=28+(i*277)%904,py=70+(i*i*19+i*31)%395;
   sc.fillStyle=i%3?'rgba(255,255,255,0.52)':'rgba(122,182,224,0.26)';
   sc.fillRect(px,py,i%4?2:3,1.5)
  }
  for(let i=0;i<140;i++){
   const a=28+(i*313)%880,b=72+(i*i*11+i*29)%392;
   line('rgba(255,255,255,0.34)',1,a,b,a+42,b-3+i%7)
  }
  sc.restore()
 }
 function draw(){
  const scale=clamp(c.getTransform().a,1,3),width=Math.round(scale*960);
  if(typeof OffscreenCanvas==='undefined')paintSheet(c);
  else if(!iceSheet||iceSheet.width!==width){
   iceSheet=new OffscreenCanvas(width,Math.round(scale*540));
   const layer=iceSheet.getContext('2d');
   layer.scale(width/960,iceSheet.height/540);paintSheet(layer)
  }
  if(iceSheet)c.drawImage(iceSheet,0,0,960,540);
  // Shimmering polished ice sweep-track trail left by active sweeping!
  if(sweepTrack.length>1){
   c.save();c.lineCap='round';
   for(let i=0;i<sweepTrack.length-1;i++){
    const f=(i+1)/sweepTrack.length,[x1,y1]=sweepTrack[i],[x2,y2]=sweepTrack[i+1];
    c.strokeStyle=`rgba(130,255,248,${(f*.38).toFixed(2)})`;c.lineWidth=14*f;
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
   }
   c.restore()
  }
  const best=standings();
  const shot=stage==='aim'||canSweep()?forecast():'';
  if(stage==='aim')launchRail();
  // Live closest-to-button Olympic distance caliper line!
  if(best.home.length){
   const closest=best.home[0],dPx=dist(closest);
   const cm=Math.round((dPx/146)*183);
   const label=cm<=10?'ON BUTTON!':cm<100?cm+' cm':(cm/100).toFixed(2)+' m';
   if(dPx>12){
    c.save();c.setLineDash([4,4]);
    L('#0b2948aa',2.4,ringX,ringY,closest.x,closest.y);
    L('#ffe08c',1.4,ringX,ringY,closest.x,closest.y);c.restore()
   }
   const mx=clamp((ringX+closest.x)*.5,590,855),my=clamp((ringY+closest.y)*.5-22,86,438);
   rr(c,mx-46,my-11,92,22,8,'rgba(6,24,48,0.88)',palette[closest.team],1.4);
   T(label,mx,my+1,12,'#fff')
  }
  for(const s of stones){
   if(stage==='slide'&&(s.vx||s.vy)){
    c.globalAlpha=.2;
    for(const [x,y] of s.trail)D(x,y,4,palette[s.team]);c.globalAlpha=1
   }
   if(best.count&&best.home.indexOf(s)>=0&&best.home.indexOf(s)<best.count){
    D(s.x,s.y,23,null,23,'#73480b',5);D(s.x,s.y,23,null,23,'#ffdf74',3)
   }
   stone(s.x,s.y,s.team,s.rot);
   if(s===mover&&stage==='slide'&&s.spin)drawCurlArc(s.x,s.y,s.spin,25);
   if(s===mover&&sweeping&&canSweep()){
    at(s.x,s.y,Math.atan2(s.vy,s.vx),()=>{
     const y=18*Math.sin(clock*52);
     L('rgba(124,254,246,0.52)',11,27,-30,27,30);
     L('#052b49',6,31,y,54,y-40);
     rr(c,23,y-15,13,30,4,'#5fffe6','#062642',2.6);
     L('#fff',2.2,32,y-11,32,y+11)
    })
   }
  }
  // Sparkling broom-sweep ice-frost sparks!
  for(const f of frostSparks){
   c.save();c.globalAlpha=clamp(f.ttl/f.max,0,1);
   D(f.x,f.y,f.r,f.col);c.restore()
  }
  T('BLUE   '+game[0],88,31,23,'#77d7ff');T('RED   '+game[1],871,31,23,'#ff8f9e');
  T('END  '+end+' / 2',370,31,19);
  if(readout&&(stage==='aim'||canSweep())){
   const {count,team}=readout.board;
   rr(c,447,12,222,38,12,'#081429','#617698');
   T('Projected   '+(count?name[team]+' +'+count:'Blank'),558,31,18,tint[team]||'#c8e9ff')
  }else T(stage==='end'?message:name[turn]+' to play',558,31,19,tint[turn]);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const used=Math.floor((thrown+(lead===j?1:0))/2);
   D(j?780-i*30:181+i*30,31,10,i<used?'#233352':palette[j],10,i<used?'#576882':'white',1.5)
  }
  if(stage==='aim'){
   for(let i=0;i<3;i++){
    rr(c,22+119*i,482,111,46,12,curl===i-1?tint[turn]:'#1d3a62','#7399bc');
    T(['↺ Curl up','Straight','↻ Curl down'][i],77+119*i,505,16,curl===i-1?'#042c51':'#b7d2fa')
   }
  }else if(stage==='slide'&&human()){
   rr(c,28,484,328,42,12,'#123051','#3587a5');
   T('SWEEP',81,506,18,'#89ffec');
   for(let i=0;i<14;i++)R(137+i*14,496,10,19,i<brush/brushTime*14?'#64fadd':'#285474')
  }else{
   T(stage==='end'?'END  '+end:'Red lining up',188,506,22,tint[turn])
  }
  const bestDistTxt=best.home.length?(()=>{const cm=Math.round((dist(best.home[0])/146)*183);return cm<=10?'ON BUTTON':cm<100?cm+'cm':(cm/100).toFixed(2)+'m'})():'';
  T(stage==='aim'?name[turn]+'  •  '+shot:stage==='end'?message:canSweep()&&brush>0?sweeping?'Sweeping fast!':'Hold ice or X to sweep':name[turn]+' delivers',572,495,21,tint[turn]);
  T(best.team===undefined?(stage==='aim'?'Drag and release to throw':'House open'):name[best.team]+' closest ('+bestDistTxt+')  +'+best.count,572,519,16,best.count?'#ffe08c':'#a8c7ec');
  rr(c,766,482,172,46,12,stage==='aim'?tint[turn]:sweeping?'#69f8dc':'#25476c');
  T(stage==='aim'?'THROW':canSweep()&&brush>0?'SWEEP':stage==='end'?'END '+end:'STONE  '+Math.min(8,thrown+(stage==='cpu')),852,506,20,stage==='aim'||sweeping?'#092542':'#fff');
  if(stage==='end'){
   rr(c,60,196,367,144,18,'#091831e8','#7cfef655',2);
   T(message,243,245,30);T(detail,243,292,18,'#b3daf5')
  }
 }
 return {draw,update,pointer,key,cancel(){drag=press=false}}
}

// === tableLinks ===
function tableLinks(g){
 const {c,T,D,L,P,action}=spTools(g);
 const a=logicKit(g,'#34f5a8','#192242');
 const emerald='#2ee59d',crimson='#ff3864',gold='#ffdd79';
 const count=12,flip=g.mode===1,violet='#d7a1ff';
 const run=flip?Math.floor(gameRoll()*1e7):134799;
 const sun='#ff9f53',fire='#ffdb8a';
 let hero,route,lit,par,plan,flare=0,complete=0;
 let focus=-1,marks=[],delta=0,pulse=0;
 // A move reverses the unlocked stars from the first slot clockwise to the second.
 function arc(i,j){
  if(!flip)return [i,j];
  const ids=[i];
  for(let p=order[i];p!==order[j];){
   p=(p+1)%n;
   const id=order.indexOf(p);
   if(!locked.includes(id))ids.push(id)
  }
  return ids
 }
 function reverseArc(ids,map){
  const slots=ids.map(i=>map[i]).reverse();
  ids.forEach((id,k)=>map[id]=slots[k])
 }
 let level=0,points=0,moves=0,attempts=0,clues=0,n=0,seed=0,t=0;
 let nodes=[],order=[],edges=[],locked=[],bad=[],before=[],safe=0,conflicts=0,undo=[],hint=[],cursor=-1,held=-1,start=-1,anim=0,done=0;
 function random(k){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(k*seed/4294967296)}
 function inspect(){
  bad=edges.map(()=>false);conflicts=0;marks=[];
  for(let i=0;i<edges.length;i++){
   const [u,v]=edges[i],low=Math.min(order[u],order[v]),high=Math.max(order[u],order[v]);
   const between=id=>order[id]>low&&order[id]<high;
   for(let j=i+1;j<edges.length;j++){
    const [w,z]=edges[j];
    if(w===u||w===v||z===u||z===v||between(w)===between(z))continue;
    bad[i]=bad[j]=true;conflicts++;
    const [x,y]=nodes[order[u]],[a,b]=nodes[order[v]],[m,h]=nodes[order[w]],[r,s]=nodes[order[z]];
    const q=((m-x)*(s-h)-(h-y)*(r-m))/((a-x)*(s-h)-(b-y)*(r-m));
    marks.push([x+q*(a-x),y+q*(b-y)])
   }
  }
  safe=bad.filter(x=>!x).length
 }
 // The same chord test drives both the drag preview and the route generator.
 function crosses(map){
  let total=0;
  for(let k=0;k<edges.length;k++){
   const [u,v]=edges[k],a=map[u],b=map[v];
   const inside=i=>(map[i]-a)*(map[i]-b)<0;
   for(let j=k+1;j<edges.length;j++){
    const [p,q]=edges[j];
    if(p!==u&&p!==v&&q!==u&&q!==v&&inside(p)!==inside(q))total++
   }
  }
  return total
 }
 function forecast(ids){
  const future=order.slice();
  reverseArc(ids,future);
  return {left:crosses(future),hit:future[hero]===route[lit]}
 }
 function open(){
  level++;focus=-1;pulse=0;seed=run+level*2761;n=Math.min(12,5+Math.floor(level*.72));
  undo=[];hint=[];locked=[];edges=[];nodes=[];moves=clues=0;anim=done=0;held=cursor=start=-1;
  for(let i=0;i<n;i++){
   const angle=2*Math.PI*i/n-Math.PI/2+(level%3)*.15;
   nodes.push([480+207*Math.cos(angle),269+185*Math.sin(angle)]);
   edges.push([i,(i+1)%n])
  }
  const ring=nodes.map((p,i)=>i);
  while(ring.length>3){
   const k=random(ring.length);
   ring.splice(k,1);edges.push([ring[(k+ring.length-1)%ring.length],ring[k%ring.length]])
  }
  locked.push(0);
  if(level>=2&&level%3)locked.push(Math.floor(n/3));
  if(level>9)locked.push(n-2);
  const movable=nodes.map((p,i)=>i).filter(i=>!locked.includes(i));
  // Build a reversible route from the solved chart. Every intermediate
  // state must have crossings so that the sky cannot clear prematurely.
  par=1+Math.floor(level/2);
  const stops=level===1?1:level<5?2:3;
  lit=flare=0;
  do{
   hero=movable[random(movable.length)];
   order=nodes.map((_,i)=>i);route=[];plan=[];
   for(let step=0;step<par;step++){
    const lead=step>=par-stops;
    const u=lead?hero:movable[random(movable.length)];
    let choices=movable.filter(i=>i!==u&&(!lead||!route.includes(order[i])));
    if(flip&&level===1)choices=[movable[(movable.indexOf(u)+2)%movable.length]];
    const v=choices[random(choices.length)];
    if(lead)route.unshift(order[hero]);
    const ids=arc(u,v);
    reverseArc(ids,order);
    if(!crosses(order)||plan.some(p=>p.key===order.join(',')))break;
    plan.unshift({key:order.join(','),pair:[v,u]})
   }
  }while(plan.length<par);
  inspect();
  before=order.slice()
 }
 open();
 function exchange(i,j){
  if(i<0||j<0||i===j||locked.includes(i)||locked.includes(j))return;
  before=order.slice();undo.push({map:before,lit});
  reverseArc(arc(i,j),order);moves++;attempts++;
  flare=0;
  if(order[hero]===route[lit]){lit++;flare=1.2}
  settle()
 }
 function settle(){
  held=focus=start=-1;hint=[];anim=.36;
  const last=conflicts;
  inspect();delta=conflicts-last;pulse=1.35;
  if(!conflicts){
   done=1.35;
   if(lit)g.medal(0);
   const perfect=lit===route.length&&moves<=par;
   if(perfect&&lit===2)g.medal(1);
   if(perfect&&level>=8&&!clues)g.medal(2);
   if(lit===route.length)complete++;
   const bonus=lit*80+(perfect?150:0)+level*70+Math.max(0,260-18*moves-50*clues);
   points+=bonus;g.score(points);g.fx('clear');
   // Celebratory constellation flash & harmonic arpeggio!
   g.flash?.(emerald,.3);g.ring?.(480,269,emerald,245);g.ring?.(480,269,gold,165);
   g.note?.(64,.2,'triangle',.2);g.note?.(68,.24,'triangle',.2);g.note?.(76,.32,'triangle',.24);
   g.popup(480,252,'CONSTELLATION CLEAR!  +'+bonus,emerald)
  }else{
   g.fx(flare?'score':'jump');
   if(delta<0)g.note?.(62+Math.min(12,-delta*2),.1,'triangle',.16);
   else if(delta>0)g.note?.(48,.09,'sine',.12)
  }
 }
 function getHint(){
  if(hint.length)return;
  // Follow the known par line when still on it. After a detour,
  // choose the orientation that lands on the next ring with fewer knots.
  const step=plan[moves];
  if(step&&step.key===order.join(',')&&lit===Math.min(moves,route.length)){
   hint=step.pair
  }else if(lit<route.length){
   const dest=order.indexOf(route[lit]);
   const routes=[[hero,dest],[dest,hero]].map(pair=>{
    const {left}=forecast(arc(...pair));
    return {pair,cost:!left&&lit+1<route.length?1000:left}
   });
   hint=routes.sort((x,y)=>x.cost-y.cost)[0].pair
  }else{
  let best=Infinity;
  // The anchored top star leaves two possible directions around the orbit.
  for(const sign of [1,-1]){
   const goal=nodes.map((p,i)=>(n+i*sign)%n);
   if(locked.some(i=>goal[i]!==i))continue;
   // Fix slots left to right. An arc ending at the needed star leaves the prefix intact.
   for(const dir of [1,-1]){
    const temp=order.slice(),pairs=[];
    for(let k=0;k<n;k++){
     const p=dir>0?k:n-1-k;
     if(temp.indexOf(p)===goal.indexOf(p))continue;
     const q=temp[goal.indexOf(p)],ids=[];
     for(let r=Math.min(p,q);r<=Math.max(p,q);r++){
      if(!locked.includes(r))ids.push(temp.indexOf(r))
     }
     const pair=[ids[0],ids[ids.length-1]];
     pairs.push(pair);reverseArc(flip?ids:pair,temp)
    }
    if(pairs.length&&pairs.length<best){best=pairs.length;hint=pairs[0]}
   }
  }
  }
  clues++;held=-1;focus=-1;cursor=hint[0];g.fx('click')
 }
 function reverse(){
  if(undo.length){
   before=order;const prev=undo.pop();order=prev.map;lit=prev.lit;flare=0;moves--;cursor=-1;settle();g.fx('click')
  }
 }
 function select(k){
  if(k<0||locked.includes(k))return;
  if(hint.length&&k!==hint[0]&&held!==hint[0])hint=[];
  if(held===k)held=-1;
  else if(held!==-1)exchange(held,k);
  else{
   held=k;
   if(hint[0]===k)cursor=hint[1]
  }
  g.fx('click')
 }
 function key(k){
  if(anim||done)return;
  focus=-1;start=-1;
  if(k==='KeyH')getHint();
  else if(k==='KeyZ')reverse();
  else if(action(k)){
   if(cursor<0)cursor=order.indexOf(1);
   select(cursor)
  }else if(k.startsWith('Arrow')){
   const d=k==='ArrowRight'||k==='ArrowDown'?1:-1;
   let next=cursor<0?0:order[cursor];
   do{next=(next+n+d)%n;cursor=order.indexOf(next)}while(locked.includes(cursor))
  }
 }
 function pointer(type,x,y){
  if(anim||done){start=-1;return}
  const k=order.findIndex(i=>Math.hypot(x-nodes[i][0],y-nodes[i][1])<33);
  focus=locked.includes(k)?-1:k;
  if(type==='down'){
   start=-1;cursor=-1;
   if(y>478){
    if(x>=270&&x<392)reverse();
    if(x>570&&x<691)getHint();
    return
   }
   start=focus
  }else if(type==='up'){
   if(start>=0){
    if(k===start)select(k);
    else if(k>=0)exchange(start,k)
   }
   start=focus=-1
  }
 }
 function update(dt){
  t+=dt;flare=Math.max(0,flare-dt);pulse=Math.max(0,pulse-dt);
  if(anim){
   anim=Math.max(0,anim-dt);
   if(!anim&&flare){
    const [rx,ry]=nodes[route[lit-1]];
    g.burst(rx,ry,fire,22);g.ring?.(rx,ry,fire,72);g.note?.(74,.14,'triangle',.2)
   }
   if(!anim&&done)for(const [x,y] of nodes){g.burst(x,y,emerald,10);g.ring?.(x,y,emerald,44)}
  }
  if(done&&(done-=dt)<=0){
   if(level===count)g.over('Sky chart complete',complete+' / '+count+' routes lit · '+attempts+' moves');
   else open()
  }
 }
 function draw(){
  a.drawBase('CLEAR LINES',safe+' / '+edges.length,'avoid crossings','SUN ROUTE',lit+' / '+route.length,lit===route.length?'route complete':'light each ring');
  const sky=c.createRadialGradient(480,269,16,480,269,264);
  sky.addColorStop(0,done?'#123c3f':'#12254b');sky.addColorStop(.68,flip?'#351a54':'#1c1847');sky.addColorStop(1,'#10132400');
  D(480,269,264,sky);
  for(let i=0;i<148;i++)D(227+(i*4511)%515,58+(i*9877)%404,.9+.5*Math.cos(i+t),'#c6ddff8f');
  D(480,269,207,null,185,done?'#2ee59d66':'#8589ef5c',2);
  D(480,269,191,null,170,'#8288dd2a',2);
  const w=.5+.5*Math.cos(anim/.36*Math.PI);
  const atNode=order.map((u,i)=>{
   const [x,y]=nodes[before[i]],[a,b]=nodes[u];
   const bend=.2*Math.sin(w*Math.PI);
   return [x+(a-x)*w+(b-y)*bend,y+(b-y)*w-(a-x)*bend]
  });
  const source=hint[0]??(start>=0?start:held),target=hint[1]??(focus>=0?focus:cursor);
  const path=source>=0&&target>=0&&source!==target?arc(source,target):[];
  const preview=path.length?forecast(path):null;
  const accent=preview?.hit?fire:hint.length?gold:violet;
  if(path.length&&flip){
   const a=order[source]*Math.PI*2/n-Math.PI/2+(level%3)*.15;
   const size=((order[target]-order[source]+n)%n)*Math.PI*2/n;
   c.beginPath();c.ellipse(480,269,210,188,0,a,a+size);
   c.strokeStyle=accent+'48';c.lineWidth=13;c.stroke();
   c.strokeStyle=accent;c.lineWidth=3;c.stroke();
   for(let j=0;j<4;j++){
    const ang=a+size*((t*.52+j*.25)%1);
    D(480+210*Math.cos(ang),269+188*Math.sin(ang),4,'#fff')
   }
  }
  // Luminous taut plasma filaments: glowing crimson when intersecting, crisp emerald when clear!
  const clearFlash=done>0?Math.sin(t*18)*.25+.75:0;
  for(let type=0;type<=1;type++)edges.forEach(([i,j],idx)=>{
   if(Number(bad[idx])!==type)return;
   const u=atNode[i],v=atNode[j];
   const shine=source>=0&&(i===source||j===source);
   const outer=type?'rgba(255,46,91,0.22)':done?`rgba(46,229,157,${(.42*clearFlash).toFixed(2)})`:'rgba(16,185,129,0.24)';
   const mid=type?crimson:emerald;
   const core=type?'#ffd6e0':'#e2fff3';
   L(outer,shine?16:done?15:11,...u,...v);
   L(mid,shine?5.2:3.6,...u,...v);
   L(core,shine?1.8:1.25,...u,...v);
   // Subtle traveling plasma energy pulse along intersecting or solved filaments
   const pf=(t*(type?1.1:.65)+idx*.23)%1;
   const px=u[0]+(v[0]-u[0])*pf,py=u[1]+(v[1]-u[1])*pf;
   D(px,py,type?2.8:2.2,type?'#ff9bb2':'#b5ffe0')
  });
  // Sizzling crimson crossing knots
  if(!anim&&marks.length<=22)for(const [x,y] of marks){
   const rKnot=5.5+Math.sin(t*10+x)*.9;
   D(x,y,rKnot+4,'rgba(255,46,91,0.28)');
   D(x,y,rKnot,'#2a0f22',rKnot,crimson,1.6);
   L('#ffe4ec',1.4,x-2.8,y-2.8,x+2.8,y+2.8);L('#ffe4ec',1.4,x+2.8,y-2.8,x-2.8,y+2.8)
  }
  if(path.length&&!flip){
   c.save();c.setLineDash([6,8]);c.lineDashOffset=-24*t;
   L(accent+'55',8,...nodes[order[source]],...nodes[order[target]]);
   L(accent,3,...nodes[order[source]],...nodes[order[target]]);c.restore()
  }
  // The socket is bound to the orbit, while the sun rides a moving star.
  const slot=anim&&flare?route[lit-1]:route[lit];
  if(slot!==undefined){
   const [x,y]=nodes[slot],radius=32+2*Math.sin(t*4);
   D(x,y,radius+6,'#ff883230');
   D(x,y,radius,null,radius,preview?.hit?'#fff':sun,3);
   for(let k=0;k<4;k++){
    const angle=k*Math.PI/2+t*.8;
    D(x+radius*Math.cos(angle),y+radius*Math.sin(angle),3,fire)
   }
  }
  if(flare&&!anim){
   const [x,y]=nodes[route[lit-1]],radius=30+(1-flare)*65;
   c.save();c.globalAlpha=flare;D(x,y,radius,null,radius,fire,3);c.restore()
  }
  // Celebratory constellation flash bloom ring on clear!
  if(done>0){
   const p=1-done/1.35;
   c.save();c.globalAlpha=Math.max(0,1-p)*.65;
   D(480,269,120+p*175,null,105+p*155,emerald,4);
   D(480,269,75+p*145,null,65+p*125,gold,2.5);c.restore()
  }
  atNode.forEach(([x,y],i)=>{
   const fixed=locked.includes(i),hot=held===i,activeHalo=focus===i||hot||start===i||cursor===i;
   const col=fixed?gold:i===hero?sun:hot?'#fff':emerald;
   // Subtle node magnetic halo (breathes & expands magnetically on hover/selection!)
   if(!fixed){
    const hr=(activeHalo?34:27)+Math.sin(t*4+i)*2.2;
    const hGlow=c.createRadialGradient(x,y,10,x,y,hr+8);
    hGlow.addColorStop(0,i===hero?'rgba(255,159,83,0.48)':activeHalo?'rgba(46,229,157,0.42)':'rgba(46,229,157,0.16)');
    hGlow.addColorStop(1,'rgba(46,229,157,0)');
    D(x,y,hr+8,hGlow);
    if(activeHalo){
     c.save();c.translate(x,y);c.rotate(t*1.8);c.setLineDash([5,6]);
     c.beginPath();c.arc(0,0,hr,0,Math.PI*2);
     c.strokeStyle=i===hero?fire:'#7cfef6';c.lineWidth=2;c.stroke();c.restore()
    }else D(x,y,hr,null,hr,'rgba(46,229,157,0.22)',1.1)
   }
   if(anim&&before[i]!==order[i]){
    D(x,y,30,'#cda3ff34',30,violet,2)
   }
   if(path.includes(i)){
    const r=28+2*Math.cos(t*7);
    D(x,y,r,accent+'28',r,accent,3)
   }
   if(cursor===i||hot||start===i)D(x,y,25,null,25,'white',2);
   D(x,y,22,'#0a122c',22,col,2.5);D(x,y,18,col+'27');
   if(hint.includes(i)){
    T(i===hint[0]?'1':'2',x,y,23,gold)
   }else if(fixed){
    D(x,y-4,7,null,8,gold,3);rr(c,x-10,y-3,20,15,4,gold);D(x,y+4,2,'#4f3055')
   }else{
    if(i===hero){
     for(let k=0;k<8;k++){
      const r=k*Math.PI/4+t*.4;
      L(fire,2.6,x+12*Math.cos(r),y+12*Math.sin(r),x+16*Math.cos(r),y+16*Math.sin(r))
     }
     D(x,y,9,sun,9,fire,2);D(x-2,y-2,4,'#fff6b5');
     return
    }
    const r=hot?17:14;
    P(col,x-r,y,x-4,y-4,x,y-r,x+4,y-4,x+r,y,x+4,y+4,x,y+r,x-4,y+4);
    D(x,y,3,'#fff')
   }
  });
  // Live remaining-crossings top badge with untangle progress bar!
  rr(c,232,8,496,46,14,'rgba(10,16,40,0.94)',done?emerald:conflicts?crimson+'88':emerald,1.8);
  T((flip?'ARC  ':'SKY  ')+level+' / '+count,304,29,17,'#dce6ff');
  rr(c,392,14,176,28,9,done?'rgba(46,229,157,0.2)':'rgba(255,56,100,0.18)',done?emerald:crimson,1.4);
  T(done?'0 CROSSINGS ✓':conflicts+' CROSSING'+(conflicts===1?'':'S'),480,28,15,done?emerald:'#ff829c');
  // Mini clear-lines progress bar right below the crossings pill
  rr(c,396,46,168,4,2,'#1e2948');
  rr(c,396,46,168*(edges.length?safe/edges.length:1),4,2,done?emerald:conflicts?crimson:emerald);
  T(moves+'  /  Par '+par,654,29,17,moves<=par?'#fff':fire);
  T('ROUTE',270,74,14,fire);
  for(let j=0;j<route.length;j++){
   const x=312+j*20;
   D(x,72,7,j<lit?fire:'#13203b',7,j===lit?sun:j<lit?fire:'#797896',2);
   if(j===lit)D(x,72,3,sun)
  }
  if(pulse&&!anim&&!done&&delta&&held<0&&start<0&&!hint.length){
   c.save();c.globalAlpha=Math.min(1,pulse*4);
   rr(c,409,248,142,42,18,'#0a102bf4',delta<0?emerald:crimson,1.8);
   T((delta>0?'+':'')+delta+' crossing'+(Math.abs(delta)===1?'':'s'),480,270,17,delta<0?emerald:crimson);
   c.restore()
  }
  a.button(272,482,113,43,'Undo',false,!undo.length,19);
  a.button(576,482,113,43,'Hint',!!hint.length,false,19);
  const label=done?'Solved!':hint.length?(held===hint[0]?'Pick star 2':'Pick 1 then 2'):flip?(held>=0||start>=0?'End arc ↻':'Flip arcs ↻'):held>=0?'Pick a partner':'Swap stars';
  const guide=done?(lit===route.length?moves<=par?'Perfect constellation!':'Route complete':'Constellation clear!'):hint.length?label:
   preview?(preview.hit?'☀  ':'')+conflicts+' → '+preview.left+' knots':
   held>=0||start>=0?label:flare?'Ring lit!':lit<route.length?'Sun to ring '+(lit+1):flip?'Flip arcs ↻':'Swap stars';
  T(guide,480,504,18,done?emerald:preview&&!hint.length?(preview.hit?fire:preview.left<conflicts?emerald:crimson):lit<route.length?fire:'#d4e7ff')
 }
 return {draw,key,pointer,update,cancel(){start=focus=-1}}
}

// === xMoto ===
function xMoto(g){
 const a=a50(g),{c,rect,poly,line,disc,grad,gold,mint}=a;
 const night=g.mode===1,tech=g.mode===2,px=278,step=tech?1310:1240,laps=tech?12:night?10:8,finish=step*laps;
 // Lip, height, launch ratio, bank and initial rotation for each switchback.
 const stage=[
  [395,96,.70,.33,-3],[435,110,.78,-.40,-6],[367,78,.57,.45,4],
  [388,118,.80,.38,-6],[448,92,.64,-.44,3],[376,101,.76,-.46,-5],
  [428,82,.54,.47,-4],[381,112,.79,.39,5],[410,98,.68,-.49,-6],
  [452,86,.60,.44,4],[377,114,.78,-.47,6],[406,104,.79,.5,-7]
 ];
 let reach=0,hold=0,remaining=0,target=0,strip=0,tricks=0,pressed=false;
 const value=()=>hold<.17?0:Math.floor(hold*10)*40;
 const pace=z=>(tech?415:night?424:395)+Math.min(z/140,45);
 let x=0,y=397,t=0,vy=0,v=395,angle=0,spin=0,air=false,airtime=0,points=0,good=0,streak=0,lives=3,stun=0,dust=0;
 // Moto X3M upgrades: roost particles, turbo burst, live air-rotation & wheelie callouts, checkpoint arches & split timer
 const roost=[];
 let turbo=0,airRot=0,liveFlips=0,stretchCalled=false,wheelie=0,wheelieTime=0,wheelieScored=false;
 let trickBanner=null,lastSplit=null;
 const ramps=tech?stage.map(([lip,h,s,hill,kick],i)=>{
  const speed=pace(lip+i*step),up=s*speed+49;
  const center=speed*(up+Math.sqrt(up*up+1360*h))/680;
  return {lip:lip+i*step,h,s,hill,kick,center}
 }):Array.from({length:laps},(_,i)=>({
  lip:450+i*step,h:[100,88,117,107][i%4],s:night?[.8,.69,.86,.74][i%4]:[.69,.63,.77,.7][i%4],
  hill:night?[.22,-.19,.14,-.22,.28][i%5]:[0,.1,-.12,.16][i%4]
 }));
 // Place glowing checkpoint beacon arches on flat straights every 2 ramps.
 const checkpoints=[];
 for(let i=1;i<laps;i+=2){
  const cxPos=ramps[i].lip+step*.68;
  if(cxPos<finish-360)checkpoints.push({x:cxPos,num:checkpoints.length+1,passed:false,glow:0});
 }
 function showTrick(title,sub,col=gold,dur=1.1){
  trickBanner={title,sub,col,ttl:dur,max:dur}
 }
 function fmtTime(sec){
  const m=Math.floor(sec/60),s=Math.floor(sec%60),d=Math.floor((sec*100)%100);
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+String(d).padStart(2,'0')
 }
 function spawnRoost(count,heavy=false){
  const rx=px-34*Math.cos(angle),ry=y-34*Math.sin(angle)+15;
  for(let i=0;i<count&&roost.length<95;i++){
   const isClod=i%3===0;
   roost.push({
    x:rx+rand(-6,4),y:ry+rand(-4,4),
    vx:-v*rand(.35,.72)-rand(40,heavy?170:110),
    vy:-rand(heavy?75:35,heavy?215:125),
    r:isClod?rand(2.5,heavy?5.2:4):rand(4.5,heavy?9.5:7.5),
    ttl:rand(.22,.54),max:.54,clod:isClod,
    col:isClod?(night?'#4a2538':'#6e2c20'):(turbo>0?'#ffda94':night?'#9e6e85':'#d98452')
   })
  }
 }
 // A rounded lip feeds into a flat or gently banked landing zone.
 function ground(z){
  const seg=ramps[Math.floor(z/step)];if(!seg)return 418;
  const d=z-seg.lip;
  if(d<=0)return 418-seg.h*Math.max(0,1+d/280)**2;
  if(d<120)return 418-seg.h*(1-d/120);
  if(tech){
   const offset=d-seg.center;
   return Math.abs(offset)>144?418:418+seg.hill*offset*Math.cos(offset*Math.PI/288)**2
  }
  if(d<340||d>760)return 418;
  return 418+seg.hill*60*Math.sin((d-550)*Math.PI/210)*Math.sin((d-340)*Math.PI/420)**2
 }
 const slope=z=>Math.atan((ground(z+1)-ground(z-1))*.5);
 const wrap=q=>acMod(q+Math.PI,2*Math.PI)-Math.PI;
 // Each ring follows the summit of the alternate, spring-loaded line.
 const windowSize=tech?103:night?122:150;
 let load=0,armed=false,boost=false,gate=null,rings=0;
 const pose=kind=>kind==='STRETCH'?reach>.68:kind==='INVERT'?Math.abs(wrap(angle))>2.24:Math.abs(wrap(angle))<.39&&reach<.08;
 const kick=(r,speed)=>Math.min(r.s*speed+145,Math.sqrt(1360*(397-r.h-132)));
 function summit(r,speed,z,h){
  const v0=kick(r,speed),apex=v0/680;
  r.gx=z+speed*apex;r.gy=h-v0*apex/2;
 }
 ramps.forEach((r,i)=>{
  r.kind=['STRETCH','LEVEL','INVERT','STRETCH','INVERT','LEVEL'][i%6];
  summit(r,pace(r.lip),r.lip,397-r.h)
 });
 function update(dt){
  t+=dt;
  turbo=Math.max(0,turbo-dt);
  if(trickBanner&&(trickBanner.ttl-=dt)<=0)trickBanner=null;
  if(lastSplit&&lastSplit.ttl>0)lastSplit.ttl=Math.max(0,lastSplit.ttl-dt);
  for(let i=roost.length-1;i>=0;i--){
   const p=roost[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.clod?540:90)*dt;
   if((p.ttl-=dt)<=0)roost.splice(i,1)
  }
  for(const cp of checkpoints)if(cp.glow>0)cp.glow=Math.max(0,cp.glow-dt);
  if(stun>0){stun-=dt;if(stun<=0){angle=slope(x);spin=0;v=270;turbo=0;wheelie=0}return}
  let steer=Number(g.down('ArrowRight')||g.down('KeyD'))-Number(g.down('ArrowLeft')||g.down('KeyA'));
  const pad=a.held&&Math.abs(a.held.x-480)<124;
  const prev=pressed;
  pressed=!!(pad||g.down('Space')||g.down('ArrowUp'));
  if(a.held)steer=pad?0:a.held.x>480?1:-1;
  const r=ramps[Math.floor(x/step)],was=x;
  if(!air&&r&&r.lip>=x&&!armed){
   const gap=r.lip-x;
   if(pressed)load=Math.min(1,load+dt*5);
   if(prev&&!pressed){
    if(load>=.7&&gap<=windowSize){
     armed=true;g.fx('hit');g.ring?.(px-18,y,mint,64);g.note?.(69,.1,'triangle',.2);g.burst(px-28,y,mint,12)
    }else if(load>=.7&&gap<330)g.popup(px,y-92,'EARLY',gold);
    load=0
   }
  }
  const targetSpeed=pace(x)+(turbo>0?95*Math.min(1,turbo*2):0);
  v+=(targetSpeed-v)*dt*(turbo>0?4.5:2.3);x+=dt*v;
  // Checkpoint beacon arch crossing detection & split timer!
  for(const cp of checkpoints){
   if(!cp.passed&&was<cp.x&&x>=cp.x){
    cp.passed=true;cp.glow=1.4;
    lastSplit={num:cp.num,time:t,ttl:2.6};
    points+=100;
    g.ring?.(px,y-40,mint,96);g.note?.(76,.14,'triangle',.22);g.note?.(81,.18,'triangle',.22);
    g.burst(px,y-36,mint,16);showTrick('CHECKPOINT '+cp.num,'SPLIT  '+fmtTime(t)+'  ·  +100',mint,1.2)
   }
  }
  if(!air&&r&&was<r.lip&&x>=r.lip){
   air=true;boost=armed;armed=false;load=0;gate=r;wheelie=0;wheelieTime=0;wheelieScored=false;
   airRot=0;liveFlips=0;stretchCalled=false;
   vy=boost?-kick(r,v):-r.s*v-49;airtime=0;
   if(boost){
    summit(r,v,x,y);
    g.medal(0);g.ring?.(px,y,mint,88);g.note?.(74,.14,'triangle',.22);g.burst(px,y,mint,19);g.shake(2)
   }
   // A harder kick on later lips puts the rider into a slow back rotation.
   spin=tech?r.kick:x<2*step&&!night?.19:-5.45;
   // Forecast the first wheel contact with the same fixed step as the ride.
   hold=reach=remaining=0;
   let z=x,u=v,h=y,fall=vy;
   for(let j=0;j<300;j++){
    if(j){u+=(pace(z)-u)*dt*2.3;z+=dt*u}
    fall+=680*dt;h+=fall*dt;remaining+=dt;
    if(fall>0&&h>=ground(z)-21)break
   }
   strip=z;target=slope(z);
   spawnRoost(10,true);
   g.fx('jump');g.burst(px,y+16,gold,8)
  }
  if(air){
   airtime+=dt;vy+=dt*680;y+=vy*dt;
   remaining=Math.max(0,remaining-dt);
   reach=clamp(reach+(pressed?5:-6.8)*dt,0,1);
   if(pressed){
    hold+=dt;
    if(hold>=.36&&!stretchCalled){
     stretchCalled=true;showTrick('SUPERMAN!','HOLD STRETCH  +'+value(),gold,.9);
     g.note?.(67,.1,'triangle',.16)
    }
   }
   spin+=dt*(steer?steer*(22-12*reach)-spin*1.65:-spin*6.5+.97);
   spin=clamp(spin,-7.8,7.8);angle+=spin*dt;airRot+=spin*dt;
   // Live frontflip / backflip rotation callout banner mid-air!
   const completedFlips=Math.floor(Math.abs(airRot)/(Math.PI*1.85));
   if(completedFlips>liveFlips){
    liveFlips=completedFlips;
    const isBack=airRot<0;
    const multTag=liveFlips>=3?'TRIPLE ':liveFlips===2?'DOUBLE ':'';
    showTrick(multTag+(isBack?'BACKFLIP!':'FRONTFLIP!'),'AIR ROTATION  +'+(liveFlips*350),isBack?mint:gold,1.05);
    g.ring?.(px,y,isBack?mint:gold,76);g.note?.(70+liveFlips*4,.14,'triangle',.22)
   }
   if(boost&&!gate.hit&&Math.abs(x-gate.gx)<43&&Math.abs(y-gate.gy)<38&&pose(gate.kind)){
    gate.hit=true;g.fx('score');g.ring?.(px,y,gold,88);g.note?.(79,.16,'triangle',.24);g.burst(px,y,gold,23)
   }
   if(vy>0&&y>=ground(x)-21){
    boost=false;
    air=false;y=ground(x)-21;
    const delta=wrap(angle-slope(x)),error=Math.abs(delta),flips=Math.abs(Math.round((angle-delta)/(2*Math.PI)));
    const late=pressed||reach>.01,trick=late?0:value();
    spin=reach=0;
    if(error>(tech?.88:night?.97:1.21)){
     streak=0;stun=.69;lives--;turbo=0;a.damage(px,y);g.flash?.(a.red,.24);g.popup(px,y-85,'WIPEOUT',a.red);
     if(!lives){g.over('Out of wheels',good+' landings · '+Math.floor(x/10)+' m');return}
    }else{
     angle=slope(x);good++;
     const clean=error<.29&&!late;
     streak=clean?streak+1:0;
     if(trick)tricks++;
     let sky=0;
     if(gate.hit){
      rings++;sky=450;
      if(gate.kind==='STRETCH')g.medal(1);
      if(gate.kind==='INVERT'&&flips&&clean)g.medal(2);
      const repair=rings%2===0&&lives<3;
      if(repair)lives++;
      g.popup(px+180,y-128,repair?'RING  +1 LIFE':'RING BANKED',gold)
     }
     const bonus=100+sky+trick*(clean?2:1)+flips*350+(clean?150+50*Math.min(5,streak):0);
     points+=bonus;
     spawnRoost(clean?14:9,true);
     // Turbo boost burst on clean flat landings!
     if(clean){
      turbo=.95;v=Math.max(v+85,pace(x)+95);
      g.flash?.(mint,.16);g.ring?.(px,y+14,mint,92);g.hitstop?.(.025);
      g.note?.(64,.12,'triangle',.2);g.note?.(76,.18,'triangle',.22);
      showTrick(flips?'TURBO FLIP LANDING!':'TURBO LANDING!','CLEAN FLAT  +'+bonus,mint,1.15)
     }
     g.popup(px,y-86,(flips?'FLIP  ':'')+(late?'LATE  ':trick?(clean?'TRICK ×2  ':'TRICK  '):clean?'PERFECT  ':'LANDED  ')+'+'+bonus,clean?mint:'white');
     g.fx(clean||flips?'clear':'hit');g.shake(clean?2:4);g.burst(px,y+13,clean?mint:gold,15)
    }
   }
  }else{
   y=ground(x)-21;
   const nearLip=r&&r.lip-x<180&&r.lip>=x;
   const targetWheelie=steer<0&&!nearLip&&!pressed?-.36:0;
   wheelie+=(targetWheelie-wheelie)*Math.min(1,dt*10);
   if(wheelie<-.18){
    wheelieTime+=dt;
    if(wheelieTime>=.48&&!wheelieScored){
     wheelieScored=true;points+=75;tricks++;
     showTrick('WHEELIE!','STYLE BONUS  +75',gold,.9);
     g.note?.(65,.11,'triangle',.18)
    }
   }else{wheelieTime=0;wheelieScored=false}
   angle=slope(Math.min(x,r?r.lip-2:x))+wheelie;
   if((dust-=dt)<0){
    dust=turbo>0?.028:load>.1||wheelie<-.15?.035:.055;
    spawnRoost(turbo>0||load>.1?3:2,turbo>0||wheelie<-.15)
   }
  }
  g.score(points+Math.floor(x/10));
  if(x>=finish)g.over('Ridge complete',fmtTime(t)+' · '+good+' of '+laps+' jumps · '+tricks+' tricks · '+rings+' rings')
 }
 function draw(){
  a.sky(...(tech?['#5e4389','#ff885f','#ffebad']:night?['#151541','#693985','#ff9269']:['#139bd8','#88edff','#fff0af']));
  if(night)a.stars(-x*.018,0);
  disc(746,124,58,night?'#ffebbd':'#fffbcb');
  for(let l=0;l<3;l++){
   const col=(tech?['#cc7064','#954259','#512e51']:night?['#755093','#47356c','#2e2952']:['#93b3d6','#497eae','#194970'])[l];
   for(let j=0;j<9;j++){
    const X=acMod(194*j-x*[.09,.19,.4][l],1746)-384,Y=105+l*71+64*Math.sin(j*7+l);
    poly(col,X-260,452,X-56,Y+70,X,Y,X+118,Y+85,X+298,452);
    poly('#15163427',X,Y,X+118,Y+85,X+298,452,X+61,452);
    if(!l)poly('#fff4edac',X-47,Y+60,X,Y,X+91,Y+65,X+24,Y+41,X+3,Y+59,X-12,Y+41)
   }
  }
  for(let i=0;i<33;i++){
   let X=acMod(i*53-x*.64,1749)-65,Y=302+Math.sin(i*11)*28;
   for(let j=0;j<3;j++)poly(night?'#211e43':'#143f57',X-13-j*8,Y+42+j*28,X,Y+j*22,X+12+j*9,Y+42+j*28);
   rect(X-4,Y+88,8,64,night?'#211e43':'#143f57')
  }
  // Glowing Moto X3M checkpoint beacon arches (drawn behind terrain foreground lip)
  for(const cp of checkpoints){
   const cxS=cp.x-x+px,cyS=ground(cp.x);
   if(cxS<-120||cxS>1080)continue;
   const col=cp.passed?mint:gold;
   // Vertical holographic beacon beam
   const beam=c.createLinearGradient(cxS,cyS-210,cxS,cyS);
   beam.addColorStop(0,'rgba(92,255,224,0)');
   beam.addColorStop(1,cp.passed?'rgba(92,255,224,0.35)':'rgba(255,207,88,0.22)');
   rect(cxS-20,cyS-210,40,210,beam);
   // Metal gantry arch posts & glowing top beacon bar
   rect(cxS-30,cyS-146,8,146,'#1c253d');rect(cxS+22,cyS-146,8,146,'#1c253d');
   rr(c,cxS-38,cyS-162,76,24,7,'#11182c',col,2.2);
   txt(c,'CP '+cp.num,cxS,cyS-150,12,col,'center',800);
   const lampR=5+Math.sin(t*10)*1.4;
   disc(cxS-26,cyS-142,lampR,col);disc(cxS+26,cyS-142,lampR,col);
   if(cp.glow>0){
    c.save();c.globalAlpha=cp.glow/1.4;
    rect(cxS-32,cyS-240,64,240,'rgba(92,255,224,0.25)');c.restore()
   }
  }
  let vertices=[];
  for(let i=-7;i<=967;i+=3)vertices.push(i,ground(x+i-px));
  poly(grad(0,366,0,530,'#ae4230','#682936','#331f39'),...vertices,974,548,-8,548);
  line('#b14b34',17,...vertices);line('#ffb13b',8,...vertices);line('#ffe897',3,...vertices);
  for(let j=0;j<59;j++){
   let X=acMod(51*j-x,3009)-20,Y=ground(x+X-px);
   rect(X,Y+17+(j%9)*11,7+j%4*4,5,'#ffd5964d')
  }
  for(const r of ramps){
   let u=r.lip-x+px,Y=ground(r.lip);
   if(u<-790||u>1230)continue;
   const lip=[];
   for(let d=windowSize;d>=0;d-=2)lip.push(u-d,ground(r.lip-d));
   line('#133046',14,...lip);line(mint,8,...lip);
   for(let d=windowSize-10;d>0;d-=24){
    const X=u-d,Z=ground(r.lip-d);
    line('#138b85',3,X-4,Z-2,X+2,Z-1,X,Z+4)
   }
   const X=px+r.gx-x,H=r.gy;
   if(X>px-94&&X<1030&&!r.hit){
    const col=r.kind==='INVERT'?'#ff99de':r.kind==='LEVEL'?mint:gold;
    disc(X,H,44,'#1912356b',44,'#211542',11);
    disc(X,H,44,null,44,col,6);
    for(let j=0;j<8;j++){
     const q=t*1.4+j*Math.PI/4;
     disc(X+44*Math.cos(q),H+44*Math.sin(q),4,'white')
    }
    const show=X>px+103||X<px-103||!air;
    if(show){
     a.at(X,H+(r.kind==='INVERT'?-8:10),r.kind==='INVERT'?Math.PI:0,.47,()=>xDirtBike(c,0,.4,r.kind==='STRETCH'?1:0))
    }
    if(X>px+150&&X<894){
     rr(c,X-65,H+52,130,32,12,'#16132bec',col,2);
     txt(c,r.kind,X,H+69,18,col)
    }
   }
   rect(u-5,Y-87,4,85,'#fff3d8');poly('#ff4337',u-1,Y-86,u+52,Y-74,u-1,Y-58);
   for(let i=-3;i<0;i++){
    let X=u+i*43,Z=ground(r.lip+i*43);
    line('#fffbae',5,X-10,Z+14,X+4,Z+16,X-4,Z+30)
   }
  }
  if(finish-x<700){
   const X=finish-x+px;rect(X,245,7,172,'white');
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)rect(X+i*16,246+j*16,16,16,(i+j)%2?'#141224':'white')
  }
  if(air){
   const path=[];
   for(let i=-53;i<=53;i+=2)path.push(px+strip-x+i,ground(strip+i)-3);
   line('#103340',11,...path);line(mint,6,...path);
   const X=px+strip-x,Y=ground(strip)-18;
   poly(mint,X-9,Y-12,X+9,Y-12,X,Y)
  }
  disc(px,ground(x)-1,50,'#220e304d',7);
  // Crisp mud & copper dust tire roost particles!
  for(const p of roost){
   const al=clamp(p.ttl/p.max,0,1);
   c.save();c.globalAlpha=p.clod?al:al*.55;
   disc(p.x,p.y,p.r*(p.clod?1:1+(1-al)*.7),p.col);c.restore()
  }
  if(boost||armed||turbo>0){
   for(let i=0;i<(turbo>0?12:9);i++){
    const Y=y-8+Math.sin(7*i+t*11)*14,X=px-54-(t*(turbo>0?460:310)+71*i)%145;
    line(i%2?'#fefdb8cc':'#42ffebcc',turbo>0?5:4,X,Y,X+(turbo>0?32:22),Y+vy*.09)
   }
  }
  a.at(px,y,angle,1,()=>{
   // Turbo exhaust afterburner flame cone on clean landing surge!
   if(turbo>0||boost){
    const fl=34+Math.sin(t*42)*11;
    poly('rgba(92,255,224,0.85)',-46,-26,-46-fl*1.35,-21,-46,-15);
    poly('#fff8c4',-46,-24,-46-fl*.8,-21,-46,-18)
   }
   xDirtBike(c,x/20,air?.25:.55+.78*load,reach)
  });
  if(air){
   const diff=wrap(angle-target),gy=440;
   rr(c,px-69,gy-15,138,30,12,'#101330ea');
   rect(px-12,gy-8,24,16,'#3ba58e');
   disc(px+clamp(diff*41,-59,59),gy,7,Math.abs(diff)<.29?mint:gold);
   if(Math.abs(diff)>.29&&airtime>.18&&Math.abs(spin)<3)txt(c,diff<0?'▶︎':'◀︎',px+(diff<0?87:-87),gy,24,gold)
  }
  // Live Trick / Flip / Wheelie / Checkpoint Callout Banner!
  if(trickBanner){
   const rat=trickBanner.ttl/trickBanner.max,pop=Math.min(1,(1-rat)*9);
   c.save();c.globalAlpha=Math.min(1,rat*4);c.translate(480,126);c.scale(.9+.1*pop,.9+.1*pop);
   poly('rgba(12,15,34,0.92)',-192,-28,204,-28,188,28,-208,28);
   poly(trickBanner.col,-192,-28,-180,-28,-196,28,-208,28);
   line(trickBanner.col,2.2,-192,-28,204,-28);line(trickBanner.col,2.2,-208,28,188,28);
   txt(c,trickBanner.title,0,-6,23,trickBanner.col,'center',900);
   txt(c,trickBanner.sub,0,15,13,'#f1f5f9','center',700);
   c.restore()
  }
  // Top HUD: Distance, Progress + Checkpoints, Split-Timer, Rings, Lives!
  a.badge(18,16,154,Math.floor(x/10)+' / '+finish/10+' m');a.lives(lives);
  rr(c,184,22,380,14,7,'#0b1535bf','#ffffff22',1);rr(c,184,22,380*Math.min(1,x/finish),14,7,turbo>0?mint:gold);
  for(const r of ramps)disc(184+r.lip/finish*380,29,3.2,'#ffffffcc');
  for(const cp of checkpoints){
   const mx=184+cp.x/finish*380;
   poly(cp.passed?mint:gold,mx,21,mx+6,29,mx,37,mx-6,29)
  }
  // Split-Timer HUD badge!
  a.badge(576,16,126,'⏱ '+fmtTime(t),turbo>0?mint:'#f8fafc');
  a.badge(712,16,104,'◎  '+rings,gold);
  if(lastSplit){
   const fresh=lastSplit.ttl>0;
   rr(c,576,60,126,26,9,'rgba(8,18,38,0.86)',fresh?mint:'#ffffff28',1.2);
   txt(c,'CP'+lastSplit.num+'  '+fmtTime(lastSplit.time),639,74,12,fresh?mint:'#cbd5e1','center',700)
  }
  if(streak)a.badge(18,61,150,'STREAK  ×'+streak,mint);
  if(air&&boost){
   a.badge(346,56,216,gate.hit?'RING  •  LAND IT':x>gate.gx+43?'RING MISSED':gate.kind+'  ◎',gate.hit?mint:gold)
  }
  {
   const warn=air&&pressed&&remaining<.42,bank=air&&value()>0;
   const ramp=ramps.find(r=>r.lip>=x),ready=ramp&&ramp.lip-x<=windowSize;
   const prompt=armed?'LAUNCH!':!pressed?'HOLD TO LOAD':load<.7?'LOADING':ready?'RELEASE!':'WAIT FOR MINT';
   const color=!air?(armed||ready?mint:pressed?gold:'white'):warn?'#ff9c7d':pressed?gold:bank?mint:'white';
   rr(c,356,462,248,60,17,'#160f28e8',color,2);
   txt(c,!air?(ramp?prompt:'FINISH'):warn?'TUCK NOW':bank?'STRETCH  +'+value():'HOLD TRICK',480,489,22,color);
   if(!air&&ramp){
    const dist=clamp((ramp.lip-x)/520,0,1);
    rect(370,506,220,5,'#ffffff40');
    rect(370+220*(1-windowSize/520),506,220*windowSize/520,5,mint);
    disc(370+220*(1-dist),508,6,armed||load>=.7?gold:'white')
   }
   if(air)rect(370,507,220*clamp(remaining/1.42,0,1),5,color);
   rr(c,18,466,162,52,17,'#170f2ab0');txt(c,'◀︎   LEAN',99,493,21,'#fff3d9');
   rr(c,780,466,162,52,17,'#170f2ab0');txt(c,'LEAN   ▶︎',861,493,21,'#fff3d9')
  }
 }
 return {draw,update,pointer:a.pointer}
}

// === xBay ===
function xBay(g){
 const a=a50(g),{c,disc,rect,grad,poly,line,gold,mint}=a,pro=g.mode>0,big=g.mode===2;
 const end=big?1740:pro?1860:1450,sea=166;
 let t=0,z=0,x=0,v=0,lean=0,boost=0,air=0,bonuses=0,turn=0,rank=5,spray=0,stun=0;
 let takeoff=-200,roll=0,dir=1,rings=0,chain=0,best=0,slalom=0;
 let diving=false,depth=0,breath=1,spent=false,breach=false,pearls=0;
 const violet='#ebb1ff',carveSpray=[],slalomScale=[60,62,64,67,69,72,74,76];
 let trickPop=null;
 function showCallout(title,sub,col=gold,dur=1.1){
  trickPop={title,sub,col,ttl:dur,max:dur}
 }
 function emitSpray(sx,sy,carveDir,count,isTurbo=false){
  for(let i=0;i<count&&carveSpray.length<110;i++){
   const spread=carveDir?(-carveDir*rand(65,190)+rand(-35,35)):rand(-130,130);
   carveSpray.push({
    x:sx+rand(-18,18),y:sy+rand(-6,8),
    vx:spread,vy:-rand(isTurbo?90:55,isTurbo?215:155),
    r:rand(2.2,isTurbo?5.5:4.4),ttl:rand(.22,.48),max:.48,
    col:isTurbo?(i%2?mint:'#e8ffff'):(i%3?'#ffffff':'#9cf7ff')
   })
  }
 }
 // One finger can drag along the dive strip. Two thumbs can hold and steer separately.
 const fingers=new Map();
 function touch(type,u,y,id){
  if(type==='up'||type==='cancel')fingers.delete(id);
  else if(type==='down'||fingers.has(id)){
   const strip=fingers.get(id)?.strip??(y>=433);
   fingers.set(id,{u,y,strip})
  }
 }
 function pointer(type,u,y){touch(type,u,y,0)}
 const span=big?82:48,peak=big?172:130;
 const height=d=>Math.sin(clamp(d/span,0,1)*Math.PI)*peak;
 const rivals=Array.from({length:4},(_,i)=>({z:11+i*6,x:[-2.9,2.8,-1,1.2][i],speed:42+i*1.75+(big?7:pro?5:0),color:['#85ef21','#ff36a8','#ba72ff','#ffb800'][i]}));
 const gates=[];
 if(big){
  // Each breaker launches a two-ring slalom. Blue pad, lip, first and second ring lanes.
  const sets=[[0,0,1.25,-.6],[-2,-1,-2.5,-.3],[1,2,.4,2.2],[2,0,-1.65,-3],
   [-2,-2,-.3,2], [2.6,1,-.5,1.7],[0,-2,-.5,-2.7],[-2,0,1.5,3],
   [1,2.6,.8,-1.6],[-3,-1,1,2.4],[2,0,-1.8,.5]];
  sets.forEach(([pad,lip,first,last],i)=>{
   const d=70+154*i;
   gates.push({z:d-43,x:pad,type:'boost'},{z:d,x:lip,type:'jump'},
    {z:d,x:lip+(lip>0?-2.4:2.4),type:'hazard'},
    {z:d+26,x:first,type:'ring'},{z:d+56,x:last,type:'ring'},
    {z:d+26,x:lip,type:'hazard'},{z:d+56,x:last,type:'hazard'});
  })
 }else for(let i=0;i<end/52-1;i++){
  const xx=[0,-2,1,2,-1,-2,2,0,2.8][i%9],d=60+i*52;
  gates.push({z:d,x:xx,type:i%3===1?'jump':'boost'});
  gates.push({z:d,x:xx>=0?xx-2.7:xx+2.7,type:'hazard'});
  if(i%3===1){
   gates.push({z:d+24,x:xx,type:'hazard'});
   gates.push({z:d+24,x:xx+(xx>0?-1:xx<0?1:i%2?-1:1)*(pro?1.65:1.22),type:'ring'})
  }
  else if(i>1){
   const next=[0,-2,1,2,-1,-2,2,0,2.8][(i+1)%9];
   const side=next>xx?-1:1;
   const lane=xx+side*1.45;
   gates.push({z:d+25,x:Math.abs(lane)<3.6?lane:next-side*1.35,type:'hazard'})
  }
 }
 // Every ramp has a second takeoff lane directly under the adjacent buoy.
 for(const ramp of gates)if(ramp.type==='jump'){
  const pearl=gates.find(p=>p.z===ramp.z&&p.type==='hazard');
  if(pearl){pearl.pearl=true;ramp.alt=pearl.x}
 }
 const targets=gates.filter(p=>p.type!=='hazard'&&p.z<end);
 const total=targets.filter(p=>p.type==='ring').length;
 const wave=(u,s)=>Math.sin(u*.25+s)*3+Math.cos(.105*u+t*2)*2;
 const bend=u=>Math.sin(u*.014)*2.2+Math.sin(u*.027)*.7;
 function impact(){
  if(stun>0)return;
  boost=chain=slalom=0;stun=.78;v=Math.max(17,v*.48);g.shake(6);g.fx('hit');g.flash?.(a.red,.2);g.popup(480,337,'SLOWDOWN',a.red)
 }
 function update(dt){
  t+=dt;boost=Math.max(0,boost-dt);roll=Math.max(0,roll-dt);stun=Math.max(0,stun-dt);
  if(trickPop&&(trickPop.ttl-=dt)<=0)trickPop=null;
  for(let i=carveSpray.length-1;i>=0;i--){
   const s=carveSpray[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=460*dt;
   if((s.ttl-=dt)<=0)carveSpray.splice(i,1)
  }
  let steer=Number(g.down('ArrowRight')||g.down('KeyD'))-Number(g.down('ArrowLeft')||g.down('KeyA'));
  let drag=null,strip=null;
  for(const finger of fingers.values()){
   if(finger.strip)strip=finger;
   else drag=finger
  }
  // Keep taps on the side buttons neutral. The middle rail maps directly to lanes.
  if(drag)steer=clamp((drag.u-480-x*40)/48,-1,1);
  else if(strip&&Math.abs(strip.u-480)<219)steer=clamp((strip.u-480-x*48)/28,-1,1);
  const hold=g.down('Space')||!!strip||drag?.y>=433;
  if(!hold&&breath>.24)spent=false;
  diving=!!(hold&&!air&&!spent&&stun<=0);
  breath=clamp(breath+dt*(diving?-.57:.65),0,1);
  if(diving&&breath===0){
   spent=true;diving=false;g.popup(480,320,'OUT OF AIR',a.red)
  }
  depth=clamp(depth+dt*(diving?7:-6),0,1);
  lean+=(steer-lean)*dt*19;turn+=(lean-turn)*dt*5;
  const last=z;v+=((diving?(boost?55:39):boost?68:air?57:46)-v)*dt*(stun?.65:2.4);z+=v*dt;
  x=clamp(x+lean*dt*(breach?11.8:air?7.7:diving?8:6.5)-(bend(z)-bend(last))*(air?.09:.5),-3.8,3.8);
  if(air&&z-takeoff>=span){
   air=0;breach=false;
   const lx=480+x*40;
   emitSpray(lx,410,0,22,boost>0);
   g.ring?.(lx,414,'#d8ffff',86);g.note?.(48,.1,'sine',.18);
   g.burst(lx,413,'#e8ffff',19)
  }
  for(let i=0;i<rivals.length;i++){
   const r=rivals[i];r.z+=dt*(r.speed+Math.cos(t+i)*1.8);r.x=clamp(r.x+Math.sin(.95*t+i*2)*dt*.64,-3.3,3.3);
   if(Math.abs(z-r.z)<2.5&&Math.abs(r.x-x)<.71&&!air&&!diving&&!stun){
    const d=x<r.x?-1:1;x=clamp(x+d*.47,-3.8,3.8);r.x=clamp(r.x-d*.48,-3.3,3.3);g.shake(2);g.fx('hit')
   }
  }
  rank=1+rivals.filter(r=>r.z>z).length;
  for(const p of gates)if(last<p.z&&z>=p.z&&p.z<end){
   const gap=Math.abs(p.x-x);
   if(p.type==='ring'){
    if(!air||gap>1){chain=0;continue}
    if(breach)g.medal(1);
    rings++;chain++;best=Math.max(best,chain);
    const perfect=gap<.4,points=(perfect?300:180)+50*Math.min(5,chain-1);
    roll=.29;dir=p.x>x?-1:1;boost=perfect?2.35:1.45;
    bonuses+=points;g.fx('score');
    const rx=480+x*40,ry=385-height(z-takeoff);
    g.ring?.(rx,ry,perfect?gold:mint,perfect?110:80);
    if(perfect)g.flash?.(gold,.2);
    g.note?.(72+Math.min(12,chain*2),.18,'triangle',.24);
    showCallout(perfect?'BULLSEYE BARREL ROLL!':'SKY BARREL ROLL!',chain>1?'×'+chain+' AIR CHAIN  +'+points:'BIG AIR  +'+points,perfect?gold:mint,1.15);
    g.burst(rx,ry,gold,17);
    g.popup(rx,297-height(z-takeoff),(perfect?'BULLSEYE':'SKY ROLL')+'  +'+points,perfect?gold:mint);
    continue
   }
   if(diving){
    if(p.type==='hazard'&&gap<(p.pearl?.95:.56)){
     g.medal(0);slalom++;
     g.note?.(slalomScale[slalom%slalomScale.length],.15,'triangle',.22);
     if(p.pearl){
      pearls++;bonuses+=360;boost=2.6;
      diving=false;breach=true;air=1;takeoff=p.z;spent=true;
      g.fx('jump');g.flash?.(violet,.24);g.ring?.(480+x*40,400,violet,120);
      g.note?.(76,.22,'triangle',.24);
      showCallout('PEARL BREACH!','HYDRO ROCKET  +360',violet,1.2);
      g.popup(480+x*40,332,'PEARL  +360',violet);
      g.burst(480+x*40,402,violet,25)
     }else{
      bonuses+=120;breath=Math.min(1,breath+.25);
      g.fx('clear');g.ring?.(480+x*40,390,mint,72);
      g.popup(480+x*40,312,'DIVE  +120',mint);
      g.burst(480+x*40,376,mint,10)
     }
    }
    continue
   }
   // Clean buoy slalom pass chime when carving tightly past a red buoy without collision!
   if(p.type==='hazard'&&gap>=.56&&gap<=1.75&&!air){
    slalom++;bonuses+=40;
    const [bx,by]=project(p.x,0);
    g.note?.(slalomScale[slalom%slalomScale.length],.13,'triangle',.2);
    g.ring?.(bx,by,mint,58);
    g.popup(480+x*40,348,'SLALOM ×'+slalom+'  +40',mint);
    continue
   }
   if(gap>=(p.type==='hazard'?.56:1))continue;
   if(p.type==='hazard'){
    if(!air)impact();
    else{
     slalom++;bonuses+=100;
     g.note?.(slalomScale[slalom%slalomScale.length],.13,'triangle',.18);
     g.burst(480+x*40,400,mint,9)
    }
   }else{
    const jump=p.type==='jump';
    if(jump){
     air=1;takeoff=p.z;g.fx('jump');
     showCallout('BIG AIR LAUNCH!','AIM FOR SKY RING  +150',gold,1.0);
     g.ring?.(480+x*40,405,gold,84);g.note?.(67,.16,'triangle',.22)
    }else{
     boost=1.8;g.fx('clear');
     showCallout('HYDRO TURBO!','SPRAY BOOST  +80',mint,.95);
     g.ring?.(480+x*40,405,mint,78);g.note?.(72,.14,'triangle',.2)
    }
    bonuses+=jump?150:80;g.popup(480+x*40,jump?382:285,jump?'LAUNCH  +150':'BOOST  +80',jump?gold:mint);
    g.burst(480+x*40,405,jump?gold:mint,14);stun=0
   }
  }
  if(!air&&!diving&&(spray-=dt)<0){
   const carving=Math.abs(lean)>.24;
   spray=boost>0?.024:carving?.032:.055;
   emitSpray(480+x*40,420,carving?Math.sign(lean):0,boost>0?3:carving?2:1,boost>0);
   if(boost>0)g.burst(480+x*40,425,mint,2)
  }
  g.score(Math.floor(z)+bonuses);
  if(z>=end){
   g.score(Math.floor(z)+bonuses+250*(5-rank));
   if(rank===1&&pearls>=3)g.medal(2);
   g.over(['','Champion!','Silver finish','Bronze finish','Fourth place','Fifth place'][rank],t.toFixed(2)+' s · '+end+' m · '+pearls+' pearls · '+rings+'/'+total+' rings · Best streak '+best)
  }
 }
 // The same projection places the player, checkpoints, channel edges and all rivals.
 function project(u,d){
  const s=14/(14+d);
  return [480+(u-x*.63+(bend(z+d)-bend(z))*.72)*109*s,sea+246*s+wave(z+d,u)*s,s]
 }
 function draw(){
  a.sky(...(big?['#100e49','#743dc7','#e377f7']:pro?['#8242ab','#ffae79','#fff2ae']:['#1e7adb','#75eeff','#ffe496']));
  if(big)for(let k=0;k<66;k++)disc(acMod(k*71-z*.012,960),k*41%154,1+k%3*.45,'#aedfff');
  disc(696,103,64,big?'rgba(186,250,255,0.22)':pro?'rgba(255,235,140,0.3)':'rgba(255,254,210,0.3)');
  disc(696,103,46,big?'#bafaff':pro?'#fff58b':'#fffed8');
  for(let i=0;i<8;i++){
   let u=acMod(i*193-z*.09,1324)-150;
   rr(c,u,40+i%5*18,96,7,4,'#ffffffe0');rr(c,u+22,34+i%5*18,38,8,4,'#ffffffe0')
  }
  for(let j=0;j<12;j++){
   let u=acMod(j*126-z*.19,1512)-200,h=64+33*Math.sin(j*4);
   poly(pro?'#914484':'#3276ae',u-130,170,u-26,sea-h+31,u,sea-h,u+42,sea-h+16,u+112,170);
   poly(pro?'#512758':'#146282',u-45,170,u+3,sea-h+3,u+67,sea-h+40,u+90,170)
  }
  rect(0,sea,960,540-sea,grad(0,sea,0,540,...(big?['#ec9eff','#207fc2','#162657']:pro?['#ffae7e','#c260aa','#4a299a']:['#a4ffff','#00c9d9','#0079cc'])));
  // Glistening Wave Race sun-path reflections shimmering across ocean swells!
  const glintCol=big?'rgba(196,246,255,0.42)':pro?'rgba(255,238,158,0.52)':'rgba(255,254,212,0.55)';
  for(let gRow=0;gRow<18;gRow++){
   const f=gRow/17,gy=sea+4+f*f*290,gw=28+f*148+Math.sin(t*5+gRow*1.7)*14;
   const gx=696-x*22*f+Math.sin(t*3.2+gRow*2.3)*18*f;
   rect(gx-gw*.5,gy,gw,1.6+f*3.2,glintCol);
   if(gRow%2===0)disc(gx+Math.sin(t*7+gRow)*gw*.38,gy,1.5+f*2.2,'#ffffffcc')
  }
  // Foamy swells follow the water projection as they pass under the hull.
  for(let k=0;k<10;k++){
   let d=acMod(k*12-z,120)-4;
   for(let j=-6;j<6;j++){
    const [u,y,s]=project(j,d),[U,Y]=project(j+1,d);
    const rise=(big?8:3)+3*Math.sin(t*3+j*2+k);
    poly(big?'#64eaff37':'#1161a827',u,y,U,Y,U,Y+8*s,u,y+8*s);
    line('#e8ffff88',s*2.2,u,y,(u+U)/2,(y+Y)/2-rise*s,U,Y)
   }
  }
  if(boost)for(let k=0;k<18;k++){
   const f=acMod(t*2.1+k*.31,1),side=k%2?-1:1;
   let u=480+side*(248+f*325),y=198+k*13+f*112;
   line('#91fff5a8',1.5+f*3.4,u,y,u+side*74,y+42)
  }
  for(let j=0;j<170;j++){
   let d=acMod(j*1.79-z,112)-5,[u,y,s]=project(6.2*Math.sin(j*11),d);
   rect(u,y,(6+j%5*11)*s,1+2*s,j%3?'#ffffff66':'#154fa442')
  }
  for(let j=11;j>=0;j--)for(const side of [-1,1]){
   const d=acMod(j*16-z,192)-4,[u,y,s]=project(4.69*side,d);
   a.at(u,y,0,s,()=>{
    disc(0,0,24,'#e8ffff',5);
    rr(c,-9,-54,18,55,9,j%2?'#ff6240':'#fff4d2');rect(-9,-39,18,9,'#183c64')
   })
  }
  if(depth>0){
   c.save();c.globalAlpha=depth;
   rect(0,0,960,540,grad(0,0,0,540,'#42e3ea','#086193ee','#100e47e8'));
   for(let i=0;i<10;i++){
    const u=i*126-100+40*Math.sin(i+t);
    poly(grad(0,0,0,430,'#a6faff55','#93ffff00'),u,0,u+36,0,u-76,415,u-237,415);
    line('#cfffff89',4,u,7,u+25,11,u+72,6)
   }
   for(let i=0;i<40;i++){
    const u=acMod(i*157+15*Math.sin(i+t*3),960),y=acMod(i*71-t*(40+i),540);
    const r=2+i%7;
    disc(u,y,r,'#99ffff19',r,'#bfffff75',1.5);disc(u-r*.32,y-r*.35,r*.23,'#e4ffff')
   }
   // Schools of reef fish drift past the course edges.
   for(const side of [-1,1])for(let i=0;i<7;i++){
    const u=480+side*(320+acMod(i*67-t*32,198)),y=226+i*24+9*Math.sin(i+t*4);
    a.at(u,y,side*.08,1+i%3*.22,()=>{
     poly('#11406d',0,0,side*22,-9,side*21,9);
     disc(0,0,14,'#11406d',7);disc(-side*7,-2,1.4,'#6dbdc9')
    })
   }
   c.restore()
  }
  const objects=[...gates.filter(p=>p.z<end),...rivals,{z,x,self:true}].filter(p=>p.z>z-5&&p.z<z+178).sort((l,r)=>r.z-l.z);
  if(end-z<181){
   const [u,y,s]=project(0,end-z);
   a.at(u,y,0,s,()=>{
    for(let j=-15;j<15;j++)for(let k=0;k<2;k++)rect(j*33,-20+k*15,33,15,(j+k)%2?'#212145':'#fff');
   })
  }
  for(const p of objects){
   const [u,y,s]=project(p.x,p.z-z);
   a.at(u,y,0,s,()=>{
    if(!p.self)c.globalAlpha=1-depth*(p.type==='hazard'?.36:.70);
    if(p.type==='hazard'){
     disc(0,0,31,'#fff9',8);disc(0,-18,24,'#ab2756');disc(-2,-22,21,'#ff483e');
     rect(-20,-24,40,9,'#fff3e1');disc(-8,-34,5,'#fff9');
     if(p.pearl&&p.z>z){
      c.globalAlpha=1;
      // Pearl beacon sinks to the racing line when viewed from underwater.
      const h=-99+83*depth+Math.sin(t*5)*6;
      line('#ddbaff',5,0,-41,0,h);
      disc(0,h,58+5*Math.sin(t*7),'#bc65ff55');
      disc(0,h,44,'#41236b',44,'#f8ceff',5);
      disc(0,h,35,grad(0,h-35,0,h+35,'#fff8ff','#ed94ff','#8748fd'));
      disc(-13,h-14,8,'white');a.star(17,h+7,13,'#fff')
     }
    }else if(p.type==='ring'){
     if(p.z<=z)return;
     const h=height(big?26:24)+31;
     disc(0,1,91,'#2845906b',10);
     c.translate(0,-h);
     disc(0,0,104,null,104,'#422151',22);
     disc(0,0,104,null,104,'#ff922c',15);
     disc(0,0,99,null,99,'#fff296',6);
     for(let k=0;k<10;k++){
      const r=t*1.35+k*a.tau/10;
      disc(Math.cos(r)*104,Math.sin(r)*104,6,'white')
     }
     a.star(0,0,24,'#fff380');
    }else if(p.type){
     const jump=p.type==='jump',top=jump?-94:-48;
     if(jump&&big){
      for(let i=-6;i<=6;i++){
       const f=Math.cos(i*1.7+t*6);
       disc(i*57,2,66,'#1de1f0',45+12*f);
       disc(i*57,-27,50,'#cbffff',22+10*f);
       disc(i*57+14,-59-f*9,8,'white')
      }
     }
     poly('#11294e',-96,17,96,17,74,top,-74,top);
     poly(jump?'#ffb726':'#0059fd',-90,10,90,10,69,top+4,-69,top+4);
     for(let j=0;j<2;j++)line(jump?'#fffde5':'#76fffa',10,-49,j*top*.42,0,j*top*.42-16,49,j*top*.42)
    }else{
     const me=p.self,lift=me?height(z-takeoff):0;
     disc(0,7,clamp(57-lift*.18,22,57),'#213e7980',clamp(13-lift*.04,5,13));
     if(me&&(diving||breach)){
      for(const side of [-1,1]){
       const len=breach?lift:125;
       poly(breach?'#ec92ffb0':'#6efcff99',side*28,-lift,side*51,len-lift,side*7,len-lift);
       for(let k=0;k<11;k++){
        const f=acMod(k*.09+t*2,1);
        disc(side*(27+f*23+8*Math.sin(k*3)),len*f-lift,4+5*f,'#ffffff87')
       }
      }
     }
     // Dynamic foaming whitewater V-wakes curving with boat carve!
     if(lift<10&&(!me||!diving)){
      const sway=me?-turn*28:0;
      for(const side of [-1,1]){
       poly('rgba(204,250,255,0.48)',side*34,0,side*106+sway,132,side*52+sway*.7,114,side*4,4);
       line('rgba(255,255,255,0.88)',4,side*34,0,side*62+sway*.4,42,side*100+sway,118);
       line('rgba(114,244,255,0.65)',2.5,side*22,8,side*44+sway*.3,52,side*68+sway*.8,112)
      }
      // Roaring Hydro Thunder turbo spray boost cone from stern jet nozzle!
      if(me&&boost>0){
       const jet=86+Math.sin(t*38)*16;
       poly('rgba(92,255,224,0.62)',-14,12,14,12,26+sway*.3,jet,-26+sway*.3,jet);
       poly('#ffffffcc',-7,12,7,12,10+sway*.2,jet*.72,-10+sway*.2,jet*.72)
      }
     }
     if(lift<10&&(!me||!diving))for(let k=0;k<24;k++){
      let f=acMod(t*3.2+k*.23,1),dir=k%2?1:-1;
      const sway=me?-turn*24*f:0;
      disc(dir*(24+f*56+Math.sin(k)*10)+sway,f*95,6+3.5*f,boost&&me?'#a1ffedbb':'#f4ffffaa',5+f*4)
     }
     a.at(0,-lift-31,me?dir*a.tau*(1-roll/.29):0,1,()=>{
      c.translate(0,31);xSki(c,me?'#ff492a':p.color,me?turn:Math.sin(t+p.z*.13)*.6,3*Math.sin(t*12))})
    }
   })
  }
  // Carving water spray & turbo mist particles!
  for(const s of carveSpray){
   c.save();c.globalAlpha=clamp(s.ttl/s.max,0,1);
   disc(s.x,s.y,s.r,s.col);c.restore()
  }
  // Hydro Thunder big-air & turbo trick callout banner!
  if(trickPop){
   const rat=trickPop.ttl/trickPop.max,pop=Math.min(1,(1-rat)*9);
   c.save();c.globalAlpha=Math.min(1,rat*4);c.translate(480,174);c.scale(.9+.1*pop,.9+.1*pop);
   poly('rgba(7,20,44,0.92)',-204,-28,216,-28,200,28,-220,28);
   poly(trickPop.col,-204,-28,-192,-28,-208,28,-220,28);
   line(trickPop.col,2.4,-204,-28,216,-28);line(trickPop.col,2.4,-220,28,200,28);
   txt(c,trickPop.title,0,-6,23,trickPop.col,'center',900);
   txt(c,trickPop.sub,0,15,13,'#f1f5f9','center',700);
   c.restore()
  }
  a.badge(18,17,132,'POS   '+rank+' / 5');a.badge(778,17,162,Math.max(0,Math.ceil(end-z))+' m LEFT');
  rr(c,226,32,492,11,5,'#0b183aad');
  for(const p of rivals)disc(226+492*Math.min(1,p.z/end),37,6,p.color);
  disc(226+492*Math.min(1,z/end),37,9,'#ff4930',9,'white',3);
  // A continuous touch strip keeps steering available during the whole dive.
  rr(c,12,433,936,96,20,diving?'#104482e8':'#071c3aa6',diving?mint:'#ffffff45');
  const status=diving?'DIVING':spent?'RELEASE':'HOLD  •  DIVE';
  txt(c,status,120,458,18,spent?a.red:mint);
  rr(c,251,449,458,14,7,'#0c1639');
  rr(c,253,451,454*breath+1,10,5,breath<.3?a.red:mint);
  disc(480+x*48,456,9,'#ff502b',9,'#fff',2);
  txt(c,'PEARLS  '+pearls,843,458,18,violet);
  a.badge(390,482,180,Math.round(v*3.6)+' km/h',boost?mint:'#fff');
  a.badge(18,482,190,'RINGS  '+rings+' / '+total,gold);
  if(chain>1)a.badge(18,385,190,'STREAK  ×'+chain,gold);
  if(!boost)a.badge(752,482,188,diving?'AIR   '+Math.round(breath*100)+'%':'SPACE  /  HOLD',mint);
  if(boost)a.badge(752,482,188,'TURBO  '+boost.toFixed(1),mint);
  const next=targets.find(p=>p.z>z&&(p.type!=='ring'||air));
  if(next){
   const ring=next.type==='ring',jump=next.type==='jump',color=ring||jump?gold:mint;
   if(jump){
    rr(c,302,102,356,33,11,'#170f39ed');
    txt(c,'DIVE',354,119,17,violet);
    rr(c,403,116,232,6,3,'#635b96');
    const alt=519+next.alt*28;
    rr(c,alt-26,109,52,20,10,'#ca77ff');
    disc(alt,119,6,'#fff');
    disc(519+x*28,119,9,'#ff5421',9,'#fff',2)
   }
   rr(c,302,58,356,46,16,'#081331de');
   txt(c,(ring?'RING':jump?'RAMP':'BOOST'),354,82,17,color);
   rr(c,403,77,232,9,4,'#637698');
   const u=519+next.x*28;
   rr(c,u-28,71,56,21,10,color);
   if(ring)rr(c,u-11,71,22,21,7,'#fffde8');
   disc(519+x*28,81,10,'#ff5421',10,'white',3);
  }
 }
 return {draw,update,pointer,touch,cancel(){fingers.clear()}}
}
