
/* =================== JEU =================== */
lm.textContent='Circulation et habitants';
function randHuman(kind){const sk=pick(SKINS);
  if(kind==='woman')return makeHuman({skin:sk,top:pick([0xf2f2f2,0xc8302b,0x1d5fa8,0xe8b800,0x2f9b4a]),bottom:0x333333,skirt:Math.floor(rng()*4),hair:pick(['wrap','wrap','afro','short']),wrapC:pick([0xe8b800,0xc8302b,0x7a3f98,0x1d5fa8,0xf2f2f2]),shoes:0x2a2a2a});
  if(kind==='boubou')return makeHuman({skin:sk,top:0xffffff,bottom:0xeeeeee,robe:pick([0x1d5fa8,0xf2f2f2,0x0b8a4a,0xe8b800,0x7a3f98]),hair:'short',shoes:0x6a4a2a});
  if(kind==='police')return makeHuman({skin:sk,topMat:new T.MeshLambertMaterial({map:camoTex}),bottom:0x2a3f58,shoes:0x111111,cap:0x2a3f58,mask:true});
  return makeHuman({skin:sk,top:pick([0xf2f2f2,0x1d5fa8,0xe8b800,0xc8302b,0x0b8a4a,0xe0732a,0x7a3f98,0x333333]),bottom:pick([0x384a68,0x2a2a2a,0x6a5a3a,0x4a4a52]),hair:pick(['short','short','afro']),shoes:pick([0x1c1c1c,0xd8d8d8,0x6a4a2a])});}
const manKinds=['man','man','woman','woman','boubou'];

/* ---- circulation ---- */
let jam=1,jamT=0;const AI=[],CARC=[0x151515,0x1a1a1c,0xb8bcc2,0xd9dadd,0x1f3a63,0x7a1f24,0xf0f0f0,0x4a4f55,0x2c5a3a];
function addAI(kind,axis,road,dir,s){
  let m,len=4.4,wid=1.8;
  if(kind==='bus'||kind==='truck'){const bus=kind==='bus',c=buildCar(bus?'van':'suv',bus?pick([0xf2c200,0x1d5fa8,0xf0f0f0]):pick([0xb8bcc2,0x7a1f24,0xf0f0f0])),sl=bus?2.3:1.9;c.g.scale.set(1.08,bus?1.28:1.2,sl);const w=new T.Group();w.add(c.g);m={g:w};len=c.L*sl;wid=c.W*1.08;}
  else if(kind==='car'){const c=buildCar(pick(['sedan','sedan','hatch','suv','van']),pick(CARC));m={g:c.g};len=c.L;wid=c.W;}
  else if(kind==='tri'){m=buildTricycle();len=m.len;wid=m.wid;updateBike(m,{lean:0,steer:0,cF:.03,cR:.03,wr:0});}
  else{m=buildMoto({color:pick([0x151515,0x1d3a6a,0x8a1c1c,0x2a6a3a,0xc8161d]),helmet:pick([0x1f1f22,0xc4161c,0xffffff]),human:{skin:pick(SKINS),top:pick([0xf2c200,0xf2c200,0xf2c200,0x2f9b4a,0xe0732a]),bottom:0x384a68,shoes:0x222222,helmet:pick([0x1f1f22,0xc4161c,0xffffff])}});
    len=2.1;wid=.9;if(rng()<.28)mountPassenger(m,randHuman(pick(manKinds)));updateBike(m,{lean:0,steer:0,cF:.03,cR:.03,wr:0});}
  scene.add(m.g);AI.push({m,kind,axis,road,dir,s,speed:0,vmax:kind==='car'?R(9,13.5):(kind==='bus'||kind==='truck')?R(7,10):kind==='tri'?R(6,8):R(10,15),len,wid,stun:0,ph:rng()*6,x:0,z:0,h:0,wr:0});}
{const nc=mobile?12:18,nz=mobile?8:11,nt=mobile?2:3;let i=0;
 const mk=(kind,n)=>{for(let k=0;k<n;k++){const axis=rng()<.5?'x':'z',road=pick(ROADS),dir=rng()<.5?1:-1;let s=R(-290,290);if(axis==='x'&&road===0&&dir===-1&&Math.abs(s-120)<45)s+=100;addAI(kind,axis,road,dir,s);i++;}};
 mk('car',nc);mk('zem',nz);mk('tri',nt);mk('bus',mobile?1:2);mk('truck',mobile?1:2);}
function aiPose(a,dt,t){const wv=a.kind==='zem'?Math.sin(t*.7+a.ph)*.7:0;let x,z;
  if(a.axis==='x'){x=a.s;z=a.road+a.dir*(3.5+wv);a.h=a.dir*Math.PI/2;}else{z=a.s;x=a.road-a.dir*(3.5+wv);a.h=a.dir>0?0:Math.PI;}
  a.x=x;a.z=z;a.m.g.position.set(x,0,z);a.m.g.rotation.y=a.h;
  if(a.m.wF){a.wr+=a.speed*dt/.33;a.m.wF.rotation.x=a.wr;a.m.wR.rotation.x=a.wr;}}
function updateAI(dt,t){
  for(const a of AI){const d=a.dir;let tv=a.vmax*jam;
    const c=d>0?Math.ceil((a.s+STOP-.5)/SP)*SP:Math.floor((a.s-STOP+.5)/SP)*SP;
    if(Math.abs(c)<=270){const dist=d>0?(c-STOP-a.s):(a.s-(c+STOP)),ls=lightState(a.axis);if(ls!=='G'&&!(ls==='Y'&&dist<5)){if(dist<.8)tv=0;else tv=Math.min(tv,Math.sqrt(2*3.4*(dist-.5)));}}
    for(const o of AI){if(o===a||o.axis!==a.axis||o.road!==a.road||o.dir!==d)continue;const gap=(o.s-a.s)*d-(a.len+o.len)/2;if(gap>0&&gap<26)tv=Math.min(tv,Math.max(0,gap-2.2)*1.3);}
    const fx=Math.sin(a.h),fz=Math.cos(a.h),rx=P.x-a.x,rz=P.z-a.z,ahead=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);
    if(ahead>0&&ahead<24&&lat<a.wid/2+1.5)tv=Math.min(tv,Math.max(0,ahead-a.len/2-2.2)*1.2);
    if(a.stun>0){a.stun-=dt;tv=0;}
    a.speed+=clamp(tv-a.speed,-10*dt,3.4*dt);if(a.speed<0)a.speed=0;
    a.s+=a.speed*d*dt;if(a.s>LIM+5)a.s-=2*LIM+10;if(a.s<-LIM-5)a.s+=2*LIM+10;
    aiPose(a,dt,t);a.m.g.visible=Math.hypot(a.x-P.x,a.z-P.z)<290;}}

/* ---- agents de police ---- */
const cops=[];
for(const [cx,cz,sx,sz] of [[0,0,-1,-1],[90,0,1,1],[0,90,1,-1],[-90,0,-1,1],[90,-90,1,1],[0,-90,-1,1],[180,90,1,1]]){
  const H=randHuman('police');H.g.position.set(cx+sx*9.7,.3,cz+sz*9.7);H.g.rotation.y=Math.atan2(-sx,-sz);scene.add(H.g);cops.push({H,cx,cz,wave:rng()*6});}
const _s1=V(0,0,0),_s2=V(0,0,0),_s3=V(0,0,0),_s4=V(0,0,0),_s5=V(0,0,0),_poleA=V(0,-1,-.3);
function armTo(H,i,tx,ty,tz){_s1.set(i?.225:-.225,1.48,0);_s2.set(tx,ty,tz);ik(_s1,.32,.3,_s2,_poleA,_s3,_s4);applyArm(H,i,_s1,_s3,_s4);}
function updateCops(t){
  for(const c of cops){const near=Math.hypot(c.H.g.position.x-P.x,c.H.g.position.z-P.z)<120;c.H.g.visible=near;if(!near)continue;
    const stopX=lightState('x')!=='G';fk(c.H,0,0,0,0,.05,.2);
    if(stopX){armTo(c.H,0,-.32,1.97,.25);armTo(c.H,1,.3,1.3,.28+Math.sin(t*3)*.04);}
    else{armTo(c.H,1,.35,1.55+Math.sin(t*5)*.18,.55);armTo(c.H,0,-.25,1.1,.2);}}}

/* ---- piétons ---- */
const peds=[];
for(let i=0;i<(mobile?18:30);i++){const b=pick(blocks),H=randHuman(pick(manKinds));scene.add(H.g);peds.push({H,b,t:R(0,8*(BH-2.4)),dir:rng()<.5?1:-1,sp:R(.9,1.5),down:0,ph:rng()*6,pause:0,x:0,z:0,lie:0});}
let hornActive=false;
function updatePeds(dt,t){const h=BH-2.2;
  for(const p of peds){
    if(p.down>0){p.down-=dt;p.lie=Math.min(1.45,p.lie+dt*7);p.H.g.rotation.x=-p.lie;if(p.down<=0){p.H.g.rotation.x=0;p.lie=0;}continue;}
    const g=p.H.g,dd=Math.hypot(p.x-P.x,p.z-P.z);
    if(hornActive&&dd<14&&p.pause<=0)p.pause=1.6;
    if(p.pause>0){p.pause-=dt;walkPose(p.H,t,.0,0);g.visible=dd<100;continue;}
    p.t=(p.t+p.dir*p.sp*dt+8*h)%(8*h);const seg=Math.floor(p.t/(2*h)),u=p.t%(2*h);let lx,lz,tx,tz;
    if(seg===0){lx=-h+u;lz=-h;tx=1;tz=0;}else if(seg===1){lx=h;lz=-h+u;tx=0;tz=1;}else if(seg===2){lx=h-u;lz=h;tx=-1;tz=0;}else{lx=-h;lz=h-u;tx=0;tz=-1;}
    p.x=p.b.cx+lx;p.z=p.b.cz+lz;g.position.set(p.x,.3,p.z);g.rotation.y=Math.atan2(tx*p.dir,tz*p.dir);
    g.visible=dd<110;if(g.visible&&dd<85)walkPose(p.H,t*6*p.sp+p.ph,.5,.8);}}

/* ---- joueur ---- */
const bike=buildMoto({color:0xc8161d,helmet:0x1f1f22,human:{skin:0x5b3a29,top:0xf2c200,bottom:0x384a68,shoes:0x2a2a2a,helmet:0x1f1f22}});scene.add(bike.g);
const shadowBlob=new T.Mesh(new T.CircleGeometry(1.2,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));shadowBlob.scale.set(.5,1,1.2);scene.add(shadowBlob);
const headlamp=new T.SpotLight(0xfff0d0,0,55,.5,.6,1.2);scene.add(headlamp,headlamp.target);
const P={x:120,y:0,z:-3.5,th:-Math.PI/2,v:0,steer:0,vis:0,lean:0,pitch:0,fuel:100,money:2000,stars:5,gear:1,rpm:1500,shiftT:0,hitCd:0,wr:0,stuck:0,inI:false,
  cF:.03,vF:0,cR:.03,vR:0,kicks:[],lock:0,crash:null,prevX:120,prevZ:-3.5,acc:0,thr:0,brk:0,slip:0};
P.hp=100;P.stat={trips:0,earn:0};
const GMAX=[0,7,12,17,22],GACC=[0,5.8,4.6,3.5,2.6];
let rain=0,rainT=0,wet=0,wxT=70,evT=75,quality=mobile?1:2;
const keys={},touch={l:0,r:0,g:0,b:0,h:0};let camMode=0,running=false,muted=false;
function onRoad(x,z){return roadDist(x)<HALF+.2||roadDist(z)<HALF+.2||Math.abs(x)>LIM-10||z<-272;}
function resetBike(){if(P.crash)return;const horiz=Math.abs(Math.sin(P.th))>Math.abs(Math.cos(P.th));
  if(horiz){const rd=Math.round(P.z/SP)*SP,dir=Math.sin(P.th)>=0?1:-1;P.z=clamp(rd,-270,270)+dir*3.5;P.th=dir*Math.PI/2;}
  else{const rd=Math.round(P.x/SP)*SP,dir=Math.cos(P.th)>=0?1:-1;P.x=clamp(rd,-270,270)-dir*3.5;P.th=dir>0?0:Math.PI;}P.v=0;toast('Remis sur la route','info');}

/* sons */
let ac=null,eng=null,horn=null,master=null,windN=null,cityN=null;
function noiseBuf(){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function initAudio(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:1;master.connect(ac.destination);
  const sh=ac.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.2);}sh.curve=cv;
  const o=ac.createOscillator();o.type='sawtooth';const o2=ac.createOscillator();o2.type='square';const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const g=ac.createGain();g.gain.value=0;
  o.connect(f);o2.connect(f);f.connect(sh);sh.connect(g);g.connect(master);o.start();o2.start();eng={o,o2,f,g};
  const h1=ac.createOscillator(),h2=ac.createOscillator(),hg=ac.createGain();h1.type=h2.type='square';h1.frequency.value=420;h2.frequency.value=530;hg.gain.value=0;h1.connect(hg);h2.connect(hg);hg.connect(master);h1.start();h2.start();horn={g:hg};
  const nb=noiseBuf();const wn=ac.createBufferSource();wn.buffer=nb;wn.loop=true;const wf=ac.createBiquadFilter();wf.type='bandpass';wf.frequency.value=700;wf.Q.value=.6;const wg=ac.createGain();wg.gain.value=0;wn.connect(wf);wf.connect(wg);wg.connect(master);wn.start();windN={f:wf,g:wg};
  const cn=ac.createBufferSource();cn.buffer=nb;cn.loop=true;const cf=ac.createBiquadFilter();cf.type='lowpass';cf.frequency.value=380;const cg=ac.createGain();cg.gain.value=.025;cn.connect(cf);cf.connect(cg);cg.connect(master);cn.start();cityN={g:cg};
 }catch(e){ac=null;}}
function hornOn(){hornActive=true;if(horn&&ac)horn.g.gain.setTargetAtTime(.07,ac.currentTime,.01);}
function hornOff(){hornActive=false;if(horn&&ac)horn.g.gain.setTargetAtTime(0,ac.currentTime,.03);}
function blip(f,d,when,type,vol){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;const t0=ac.currentTime+(when||0);g.gain.setValueAtTime(vol||.12,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+d+.02);}
function whistle(){blip(2600,.18,0,'sine',.12);blip(2900,.3,.2,'sine',.12);}
function cash(){blip(880,.12,0,'triangle',.14);blip(1320,.2,.1,'triangle',.14);}
function crashSnd(k){k=k||1;blip(90,.3,0,'sawtooth',.22*k);blip(55,.45,.04,'square',.14*k);blip(1800,.08,0,'square',.05*k);}
function thump(){blip(60,.2,0,'sine',.2);}
function toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:1;toast(muted?'Son coupé':'Son activé','info');}

/* interface */
let toastT=0;function toast(m,c){const el=$('toast');el.textContent=m;el.className='show '+(c||'');clearTimeout(toastT);toastT=setTimeout(()=>{el.className='';},3000);}
const hudMoney=$('money'),hudRank=$('rank'),hudStars=$('stars'),hudClock=$('clock'),hudHint=$('hint');
const mt=$('mt'),md=$('md'),mdist=$('mdist'),mfare=$('mfare'),arrow=$('arrow'),flash=$('flash'),glare=$('glare');
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function starStr(){const s=Math.round(P.stars*2)/2;let o='';for(let i=1;i<=5;i++)o+=s>=i?'★':(s>=i-.5?'⯪':'☆');return o;}
function addMoney(v){P.money=Math.max(0,P.money+v);}
function penalty(stars,msg,money){if(trip)P.stars=Math.max(1,P.stars-stars);if(money)addMoney(-money);toast(msg+(money?' −'+fmt(money)+' FCFA':''),'bad');}
const RANKS=[[0,'Apprenti zem'],[5000,'Zem du quartier'],[15000,'As de Cotonou'],[40000,'Roi du Dantokpa'],[100000,'Patron de Cotonou']];
function rankName(){let r=RANKS[0][1];for(const [m,n] of RANKS)if(P.money>=m)r=n;return r;}
const gauge=$('gauge'),gx=gauge.getContext('2d');
function drawGauge(){const W=320,c=160;gx.clearRect(0,0,W,W);
  gx.beginPath();gx.arc(c,c,150,0,7);gx.fillStyle='rgba(14,10,7,.82)';gx.fill();gx.lineWidth=5;gx.strokeStyle='rgba(255,222,170,.35)';gx.stroke();
  const a0=Math.PI*.75,span=Math.PI*1.5,kmh=Math.abs(P.v)*3.6,top=100;
  gx.strokeStyle='rgba(255,255,255,.14)';gx.lineWidth=10;gx.beginPath();gx.arc(c,c,118,a0,a0+span);gx.stroke();
  gx.strokeStyle=kmh>70?'#e8112d':'#ffa23a';gx.beginPath();gx.arc(c,c,118,a0,a0+span*clamp(kmh/top,0,1));gx.stroke();
  gx.fillStyle='#e6d6bb';gx.font='700 17px Barlow Condensed,Arial';gx.textAlign='center';gx.textBaseline='middle';
  for(let k=0;k<=100;k+=20){const a=a0+span*k/top;gx.fillText(k,c+Math.cos(a)*92,c+Math.sin(a)*92);}
  for(let k=0;k<=100;k+=5){const a=a0+span*k/top,r1=k%20?132:128;gx.strokeStyle='rgba(255,240,210,.5)';gx.lineWidth=k%20?1.5:3;gx.beginPath();gx.moveTo(c+Math.cos(a)*r1,c+Math.sin(a)*r1);gx.lineTo(c+Math.cos(a)*140,c+Math.sin(a)*140);gx.stroke();}
  gx.fillStyle='#fff4e0';gx.font='700 66px Bungee,Impact,Arial';gx.fillText(Math.round(kmh),c,c+4);gx.font='600 17px Barlow Condensed,Arial';gx.fillStyle='#e0c49a';gx.fillText('km/h',c,c+40);
  gx.fillStyle='#ffa23a';gx.font='700 30px Bungee,Impact,Arial';gx.fillText(P.v<-.3?'R':(Math.abs(P.v)<.3?'N':P.gear),c,c+78);
  const f=clamp(P.fuel/100,0,1);gx.lineWidth=7;gx.strokeStyle='rgba(255,255,255,.15)';gx.beginPath();gx.arc(c,c,72,Math.PI*.1,Math.PI*.9);gx.stroke();
  gx.strokeStyle=P.fuel<20?'#e8112d':P.fuel<45?'#fcd116':'#2dd47a';gx.beginPath();gx.arc(c,c,72,Math.PI*.1,Math.PI*(.1+.8*f));gx.stroke();
  gx.fillStyle='#e0c49a';gx.font='700 13px Barlow Condensed,Arial';gx.fillText('ESSENCE',c,c+100);}
const mini=$('mini'),mx=mini.getContext('2d');
function drawMini(){const W=mini.width,sc=.42,cm=W/2,f=[Math.sin(P.th),Math.cos(P.th)],r=[-Math.cos(P.th),Math.sin(P.th)];
  const mp=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[cm+(dx*r[0]+dz*r[1])*sc,cm-(dx*f[0]+dz*f[1])*sc];};
  mx.save();mx.clearRect(0,0,W,W);mx.beginPath();mx.arc(cm,cm,cm,0,7);mx.clip();mx.fillStyle='#2a1f16';mx.fillRect(0,0,W,W);
  mx.strokeStyle='#6a625a';mx.lineWidth=RW*sc;
  for(const rd of ROADS){let a=mp(-300,rd),b=mp(300,rd);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();a=mp(rd,-300);b=mp(rd,300);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();}
  {const a=mp(-300,-290),b=mp(300,-290);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.lineWidth=40;mx.strokeStyle='#2f6f98';mx.stroke();}
  for(const l of LM){const p=mp(l.x,l.z);mx.fillStyle='#fff';mx.beginPath();mx.arc(p[0],p[1],3,0,7);mx.fill();}
  {const p=mp(stationC.x,stationC.z);mx.fillStyle='#e8112d';mx.fillRect(p[0]-3,p[1]-3,6,6);}
  const tgt=trip?trip.dest:pickup;if(tgt){let p=mp(tgt.x,tgt.z);const dx=p[0]-cm,dy=p[1]-cm,dd=Math.hypot(dx,dy),mr=cm-8;if(dd>mr)p=[cm+dx/dd*mr,cm+dy/dd*mr];
    mx.fillStyle=trip?'#2dff8a':'#fcd116';mx.strokeStyle='#000';mx.lineWidth=2;mx.beginPath();mx.arc(p[0],p[1],7,0,7);mx.fill();mx.stroke();}
  mx.translate(cm,cm);mx.fillStyle='#ff7a1a';mx.strokeStyle='#fff';mx.lineWidth=2;mx.beginPath();mx.moveTo(0,-9);mx.lineTo(6,7);mx.lineTo(0,3);mx.lineTo(-6,7);mx.closePath();mx.fill();mx.stroke();mx.restore();}

/* particules */
const parts=[];{const sm=new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,color:0xffffff});
  for(let i=0;i<36;i++){const s=new T.Sprite(sm.clone());s.visible=false;scene.add(s);parts.push({s,life:0,max:1,vx:0,vy:0,vz:0,sz:1});}}
let pIdx=0;
function emit(x,y,z,vx,vy,vz,life,sz,color,op){const p=parts[pIdx++%parts.length];p.s.position.set(x,y,z);p.s.material.color.setHex(color);p.s.material.opacity=op;p.op=op;p.vx=vx;p.vy=vy;p.vz=vz;p.life=life;p.max=life;p.sz=sz;p.s.scale.set(sz,sz,1);p.s.visible=true;}
function updateParts(dt){for(const p of parts){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue;}const k=1-p.life/p.max;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.s.scale.set(p.sz*(1+k*2.2),p.sz*(1+k*2.2),1);p.s.material.opacity=p.op*(1-k);}}

/* ---- physique, collisions, chute ---- */
let trip=null,pickup=null,mountAnim=null,leaver=null,neg=null;
const rags=[];
function startCrash(vn,nx,nz,vx,vz){
  const side=Math.random()<.5?-1:1;P.crash={t:0,vn,side};P.hp=Math.max(0,P.hp-(8+vn*2.2));crashSnd(clamp(vn/10,.5,1.4));flash.style.opacity='1';setTimeout(()=>{flash.style.opacity='0';},700);
  rags.length=0;
  const launch=(H,k)=>{let rvx=vx*.9*k,rvz=vz*.9*k;const dot=rvx*nx+rvz*nz;if(dot<0){rvx-=dot*nx;rvz-=dot*nz;}rvx+=nx*1.5;rvz+=nz*1.5;
    scene.attach(H.g);rags.push({H,g:H.g,v:V(rvx+(Math.random()-.5)*2,2.5+vn*.35*k,rvz+(Math.random()-.5)*2),ang:V((Math.random()-.5)*14,(Math.random()-.5)*6,(Math.random()-.5)*14),landed:false,lie:new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,Math.random()*6.28,0,'YXZ'))});};
  launch(bike.rider,1);if(bike.pass&&bike.pass.g.parent===bike.body)launch(bike.pass,.8);
  P.v*=.25;}
function updateRag(r,dt,t){const g=r.g;
  if(!r.landed){r.v.y-=22*dt;g.position.addScaledVector(r.v,dt);const l=r.ang.length();if(l>.001)g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(r.ang.clone().normalize(),l*dt));flailPose(r.H,t);
    if(g.position.y<=P.y+.15&&r.v.y<0){g.position.y=P.y+.15;if(Math.abs(r.v.y)>3){r.v.y*=-.28;r.v.x*=.6;r.v.z*=.6;r.ang.multiplyScalar(.5);thump();}else r.landed=true;}}
  else{r.v.multiplyScalar(Math.max(0,1-4*dt));g.position.addScaledVector(r.v,dt);g.position.y=lerp(g.position.y,P.y+.12,Math.min(1,dt*8));g.quaternion.slerp(r.lie,Math.min(1,dt*4));fk(r.H,.35,-.25,.5,-.4,.5,.5);}}
function recover(){
  for(const r of rags){bike.body.add(r.g);}
  const H=bike.rider;H.g.position.copy(bike.riderHome.p);H.g.quaternion.copy(bike.riderHome.q);
  if(bike.pass&&rags.some(r=>r.H===bike.pass))mountPassenger(bike,bike.pass);
  const c=P.crash,cost=Math.round((300+c.vn*120)/50)*50;P.crash=null;P.lean=0;P.v=0;rags.length=0;
  addMoney(-cost);if(trip)P.stars=Math.max(1,P.stars-1);toast('Chute ! Soins et réparations −'+fmt(cost)+' FCFA','bad');}
function bumpHit(sp){const k=Math.min(Math.abs(sp),16);P.vF+=k*.17;P.kicks.push({t:1.3/Math.max(k,2),v:k*.15});thump();if(k>9)P.hp=Math.max(0,P.hp-.6);if(k>9&&trip)penalty(.2,'Le client est secoué !',0);}
const q1=V(0,0,0);
function updatePlayer(dt){
  if(P.crash){const c=P.crash;c.t+=dt;P.v=Math.max(0,P.v-6*dt);P.x+=Math.sin(P.th)*P.v*dt;P.z+=Math.cos(P.th)*P.v*dt;P.lean+=(c.side*1.42-P.lean)*Math.min(1,dt*5);P.steer*=.92;P.thr=0;for(const r of rags)updateRag(r,dt,c.t);if(c.t>4.4)recover();return;}
  let thr=(keys.KeyW||keys.ArrowUp||touch.g)?1:0,brk=(keys.KeyS||keys.ArrowDown||touch.b)?1:0;const sIn=((keys.KeyD||keys.ArrowRight||touch.r)?1:0)-((keys.KeyA||keys.ArrowLeft||touch.l)?1:0);
  if(P.lock>0){P.lock-=dt;thr=0;if(P.v>.3)brk=1;}
  P.thr=thr;P.brk=brk;P.steer+=(sIn-P.steer)*Math.min(1,dt*6);
  const road=onRoad(P.x,P.z);let g=P.gear;if(P.shiftT>0)P.shiftT-=dt;
  if(thr&&P.shiftT<=0&&g<4&&P.v>GMAX[g]*.92){g++;P.shiftT=.2;if(ac)blip(120,.05,0,'square',.03);}
  if(g>1&&P.v<GMAX[g-1]*.5)g--;P.gear=g;
  const ratio=clamp(P.v/GMAX[g],0,1.05);P.rpm=lerp(P.rpm,1400+ratio*6000+(thr?500:0)-(P.shiftT>0?1800:0),Math.min(1,dt*10));
  let a=0;if(thr&&P.fuel>0&&P.shiftT<=0)a+=GACC[g]*(1-Math.pow(ratio,3)*.8)*(.55+.45*clamp(P.hp/50,0,1));
  if(P.v>.2)a-=.35+.012*P.v*P.v;else if(P.v<-.2)a+=.35+.012*P.v*P.v;
  if(!thr&&P.v>.2)a-=1.1;if(!road)a-=P.v*.55;
  if(brk){if(P.v>.3)a-=8.5*(1-.28*wet);else a-=2.6;}
  const pv=P.v;P.v+=a*dt;if(!thr&&!brk&&Math.abs(P.v)<.25&&Math.abs(pv)<.4)P.v=0;if(brk&&pv>.3&&P.v<0)P.v=0;P.v=Math.max(P.v,-3.5);P.acc=a;
  const sp=Math.abs(P.v),maxD=.5/(1+sp*.14);let yaw=P.v*Math.tan(P.steer*maxD)/1.3;
  const aLat=P.v*yaw,grip=(road?7.8:5.5)*(1-.3*wet);P.slip=0;if(Math.abs(aLat)>grip){yaw*=grip/Math.abs(aLat);P.slip=1;}
  P.th-=yaw*dt;const leanT=Math.atan(clamp(P.v*yaw,-9,9)/9.81)*1.15+P.steer*.06*Math.min(sp/2,1);P.lean+=(leanT-P.lean)*Math.min(1,dt*7);P.vis=P.steer*.5/(1+sp*.08);
  P.prevX=P.x;P.prevZ=P.z;const fx=Math.sin(P.th),fz=Math.cos(P.th);P.x=clamp(P.x+fx*P.v*dt,-LIM,LIM);P.z=clamp(P.z+fz*P.v*dt,-LIM,LIM);
  /* collisions : on cherche l'impact le plus fort */
  let best=null;const vx=fx*P.v,vz=fz*P.v;
  const resolve=(nx,nz,pen,sx,sz)=>{P.x+=nx*pen;P.z+=nz*pen;const vn=-((vx-sx)*nx+(vz-sz)*nz);if(vn>0&&(!best||vn>best.vn))best={vn,nx,nz};};
  for(const c of nearCols(colB,P.x,P.z)){if(P.x<c.x0-1||P.x>c.x1+1||P.z<c.z0-1||P.z>c.z1+1)continue;const qx=clamp(P.x,c.x0,c.x1),qz=clamp(P.z,c.z0,c.z1);let dx=P.x-qx,dz=P.z-qz,dd=Math.hypot(dx,dz);
    if(dd<.6){if(dd<.001){dx=P.x-(c.x0+c.x1)/2;dz=P.z-(c.z0+c.z1)/2;dd=Math.hypot(dx,dz)||1;}resolve(dx/dd,dz/dd,.6-dd,0,0);}}
  for(const c of nearCols(treeB,P.x,P.z)){const dx=P.x-c.x,dz=P.z-c.z;if(Math.abs(dx)>3+c.r||Math.abs(dz)>3+c.r)continue;const dd=Math.hypot(dx,dz),rr=c.r+.55;if(dd<rr){const k=dd||1;resolve(dx/k,dz/k,rr-dd,0,0);}}
  for(const o of AI){if(!o.m.g.visible)continue;const rx=P.x-o.x,rz=P.z-o.z;if(Math.abs(rx)>6||Math.abs(rz)>6)continue;
    const ofx=Math.sin(o.h),ofz=Math.cos(o.h),lz=rx*ofx+rz*ofz,lx=rx*ofz-rz*ofx,hw2=o.wid/2+.45,hl=o.len/2+.5;
    if(Math.abs(lx)<hw2&&Math.abs(lz)<hl){const px=hw2-Math.abs(lx),pz=hl-Math.abs(lz);let nx,nz,pen;
      if(px<pz){const s=Math.sign(lx)||1;nx=s*ofz;nz=-s*ofx;pen=px;}else{const s=Math.sign(lz)||1;nx=s*ofx;nz=s*ofz;pen=pz;}
      resolve(nx,nz,pen,ofx*o.speed,ofz*o.speed);o.stun=1.8;o.speed=0;}}
  if(P.hitCd>0)P.hitCd-=dt;
  if(best){const vn=best.vn;if(vn>5.5){startCrash(vn,best.nx,best.nz,vx,vz);return;}
    const cosA=clamp(vn/Math.max(sp,.1),0,1);P.v*=(1-cosA*.85);if(vn>2.2&&P.hitCd<=0){P.hitCd=1;P.hp=Math.max(0,P.hp-2);crashSnd(.45);P.vF+=2;penalty(.3,'Choc !',0);}}
  for(const p of peds){if(p.down>0||!p.H.g.visible)continue;const dx=P.x-p.x,dz=P.z-p.z;if(Math.abs(dx)>1.3||Math.abs(dz)>1.3)continue;
    if(Math.hypot(dx,dz)<1&&sp>1.5){p.down=4;crashSnd(.5);penalty(1,'Piéton touché !',1000);if(sp>7){startCrash(sp*.55,-fx,-fz,vx,vz);return;}P.v*=.4;}}
  /* feux rouges */
  const ix=roadDist(P.x)<HALF+.5&&roadDist(P.z)<HALF+.5;
  if(ix&&!P.inI&&sp>2.5){const axis=Math.abs(fx)>Math.abs(fz)?'x':'z';if(lightState(axis)==='R'){const cx=Math.round(P.x/SP)*SP,cz=Math.round(P.z/SP)*SP,cop=cops.some(c=>c.cx===cx&&c.cz===cz);
    if(cop){whistle();penalty(.5,'Agent au carrefour : feu rouge !',500);}else if(trip)penalty(.3,'Le client râle : feu rouge !',0);}}
  P.inI=ix;
  /* dos d'âne */
  for(const b of BUMPS){if(b.axis==='x'){if(Math.abs(P.z-b.road)>HALF||Math.abs(P.x-b.c)>3)continue;if((P.prevX-b.c)*(P.x-b.c)<0)bumpHit(sp);}else{if(Math.abs(P.x-b.road)>HALF||Math.abs(P.z-b.c)>3)continue;if((P.prevZ-b.c)*(P.z-b.c)<0)bumpHit(sp);}}
  /* suspension */
  const rough=(road?.003:.012)*Math.min(sp,16)/16,nF=Math.sin(P.x*7.3+P.z*3.1)*Math.cos(P.z*5.7-P.x*1.3)*rough*2,nR=Math.sin(P.x*6.1+P.z*4.4+1.7)*Math.cos(P.z*5.1)*rough*2;
  const tF=.03+clamp(-P.acc,0,9)*.0065+nF,tR=.03+clamp(P.acc,0,6)*.009-clamp(-P.acc,0,9)*.002+nR;
  for(let i=P.kicks.length-1;i>=0;i--){const k=P.kicks[i];k.t-=dt;if(k.t<=0){P.vR+=k.v;P.kicks.splice(i,1);}}
  P.vF+=((tF-P.cF)*160-P.vF*16)*dt;P.cF+=P.vF*dt;P.vR+=((tR-P.cR)*160-P.vR*16)*dt;P.cR+=P.vR*dt;P.pitch=(P.cF-P.cR)*3;
  /* carburant */
  P.fuel=Math.max(0,P.fuel-(.02+.0105*sp)*(thr?1:.55)*dt);
  if(P.fuel<=0&&sp<.3){P.stuck+=dt;if(P.stuck>3.5){P.stuck=0;P.fuel=20;addMoney(-300);toast('Un confrère te dépanne : +20 % d’essence −300 FCFA','');}}else P.stuck=0;
  const onSlab=roadDist(P.x)>HALF+.3&&roadDist(P.z)>HALF+.3&&Math.abs(P.x)<LIM-15&&P.z>-262&&Math.abs(P.z)<LIM-15;
  P.y+=((onSlab?.3:0)-P.y)*Math.min(1,dt*10);P.wr+=P.v*dt/.33;
  if(thr&&P.v<7&&P.fuel>0&&Math.random()<dt*14)emit(P.x-fx*1.1+(-fz)*-.17,P.y+.35,P.z-fz*1.1+fx*-.17*-1,-fx*.4+(Math.random()-.5)*.3,.5,-fz*.4+(Math.random()-.5)*.3,.9,.35,0x999999,.28);
  if(!road&&sp>4&&Math.random()<dt*30)emit(P.x-fx*.8,P.y+.2,P.z-fz*.8,(Math.random()-.5)*1.5,1+Math.random(),(Math.random()-.5)*1.5,1.3,.8,0xb88a5a,.4);
  if(brk&&sp>9&&ac&&Math.random()<dt*3)blip(1900+Math.random()*300,.15,0,'sawtooth',.012);
}

/* ---- courses ---- */
const beaconMat=new T.MeshBasicMaterial({color:0xfcd116,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,fog:false});
const beaconMat2=new T.MeshBasicMaterial({color:0x2dff8a,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,fog:false});
const beacon=mesh(CG(1.6,1.6,46,16),beaconMat,0,23,0,scene,true);
const ring=mesh(new T.RingGeometry(1.6,2.1,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}),0,.5,0,scene,true);beacon.visible=ring.visible=false;
function spawnPassenger(){
  for(let tries=0;tries<40;tries++){const b=pick(blocks),side=pick([[1,0],[-1,0],[0,1],[0,-1]]),o=BH-2.4,u=R(-24,24);
    const x=b.cx+(side[0]?side[0]*o:u),z=b.cz+(side[1]?side[1]*o:u),d=Math.hypot(x-P.x,z-P.z);if(d<80||d>240||Math.abs(x)>260||Math.abs(z)>260)continue;
    const H=randHuman(pick(manKinds));H.g.position.set(x,.3,z);H.g.rotation.y=Math.atan2(-side[0],-side[1]);scene.add(H.g);
    pickup={x,z,H};beacon.material=beaconMat;beacon.position.set(x,23,z);ring.position.set(x,.5,z);beacon.visible=ring.visible=true;return;}}
function fareFor(a,b){return Math.max(400,Math.round((300+Math.hypot(a.x-b.x,a.z-b.z)*2.3)/50)*50);}
const seatW=V(0,0,0);
function seatWorld(out,side){const f=[Math.sin(P.th),Math.cos(P.th)],r=[-Math.cos(P.th),Math.sin(P.th)];out.set(P.x+f[0]*-.78+r[0]*side,P.y+.3,P.z+f[1]*-.78+r[1]*side);return out;}
function showNeg(){const n=neg;$('negt').innerHTML='Client : « '+n.dest.n+', <b>'+fmt(n.offer)+' FCFA</b> ? »';$('n1').textContent='Accepter '+fmt(n.offer);$('n2').textContent=n.round?'Refuser':'Marchander ('+fmt(n.fare)+')';$('neg').style.display='block';}
function endNeg(){neg=null;$('neg').style.display='none';}
function clientLeaves(){if(pickup){scene.remove(pickup.H.g);pickup=null;}beacon.visible=ring.visible=false;}
function board(dest,price){trip={dest,fare:price};P.stars=5;P.lock=1.4;mountAnim={t:0,H:pickup.H,from:{x:pickup.x,z:pickup.z}};pickup=null;
  beacon.material=beaconMat2;beacon.position.set(dest.x,23,dest.z);ring.position.set(dest.x,.5,dest.z);beacon.visible=ring.visible=true;blip(660,.12,0,'triangle',.12);toast('Client à bord ! '+dest.n+' : '+fmt(price)+' FCFA','good');}
function negChoice(c){if(!neg||!pickup)return;const n=neg;if(c===1){endNeg();board(n.dest,n.offer);return;}
  if(n.round){endNeg();clientLeaves();toast('Course refusée','info');return;}
  n.round=1;const r=Math.random();
  if(r<.5){endNeg();toast('Le client accepte '+fmt(n.fare)+' FCFA','good');board(n.dest,n.fare);}
  else if(r<.8){n.offer=Math.round((n.offer+n.fare)/100)*50;showNeg();toast('Il propose un prix intermédiaire','info');}
  else{endNeg();clientLeaves();toast('Le client part chercher un autre zem','bad');}}
$('n1').addEventListener('click',()=>negChoice(1));$('n2').addEventListener('click',()=>negChoice(2));
const DAILY=[{t:'Faire 3 courses',k:'trips',n:3,r:2000},{t:'Gagner 6 000 FCFA',k:'earn',n:6000,r:2500},{t:'Faire 6 courses',k:'trips',n:6,r:5000}];let dIdx=0;
function dailyCheck(){const d=DAILY[dIdx];if(d&&P.stat[d.k]>=d.n){addMoney(d.r);toast('Objectif du jour accompli : +'+fmt(d.r)+' FCFA','good');dIdx++;}}
function districtName(){let b=null,bd=55;for(const l of LM){const d=Math.hypot(l.x-P.x,l.z-P.z);if(d<bd){bd=d;b=l.n;}}if(b)return b;if(P.z<-215)return 'Boulevard de la Marina';return P.x<-180?'Fidjrossè':P.x<-60?'Cadjèhoun':P.x<60?'Ganhi':'Akpakpa';}
function randomEvent(){const r=Math.random();
  if(r<.4){jam=.4;jamT=40;toast('Embouteillage ! La circulation ralentit','bad');}
  else if(r<.75){P.lock=3.5;whistle();if(P.hp<45){addMoney(-1000);toast('Contrôle de police : moto en mauvais état, amende 1 000 FCFA','bad');}else toast('Contrôle de police : papiers en règle','good');}
  else{rainT=.9;wxT=70;toast('Averse sur Cotonou','info');}}
function updateMission(dt,t){
  let hint='';const sp=Math.abs(P.v);
  /* animations de montée et de descente */
  if(mountAnim){const m=mountAnim;m.t+=dt;const k1=clamp(m.t/.9,0,1),k2=clamp((m.t-.9)/.4,0,1);seatWorld(seatW,.75);
    const tx=lerp(m.from.x,seatW.x,k1),tz=lerp(m.from.z,seatW.z,k1);m.H.g.position.set(tx,lerp(.3,P.y+.1,k1)+k2*.45,tz);
    m.H.g.rotation.y=Math.atan2(seatW.x-m.from.x,seatW.z-m.from.z);walkPose(m.H,m.t*9,.6*(1-k2),.8);
    if(m.t>1.3){scene.remove(m.H.g);m.H.torsoG.position.y=.93;m.H.g.rotation.set(0,0,0);mountPassenger(bike,m.H);mountAnim=null;}}
  if(leaver){const l=leaver;l.t+=dt;const k=clamp(l.t/3,0,1);l.H.g.position.set(lerp(l.from.x,l.to.x,k),lerp(P.y+.4,.3,clamp(l.t/.5,0,1)),lerp(l.from.z,l.to.z,k));l.H.g.rotation.y=Math.atan2(l.to.x-l.from.x,l.to.z-l.from.z);walkPose(l.H,l.t*9,.6,.8);if(l.t>3){scene.remove(l.H.g);leaver=null;}}
  if(!trip){
    if(!pickup&&!mountAnim)spawnPassenger();
    if(pickup){const d=Math.hypot(pickup.x-P.x,pickup.z-P.z);walkPose(pickup.H,0,0,0);armTo(pickup.H,0,-.3,1.95+Math.sin(t*6)*.06,.15);
      if(d<9){hint=sp<2.4?'':'Ralentis pour prendre le client';
        if(sp<2.4&&d<8&&!neg){let dest,tries=0;do{dest=pick(LM);tries++;}while(Math.hypot(dest.x-P.x,dest.z-P.z)<90&&tries<30);
          const fare=fareFor(P,dest);neg={dest,fare,offer:Math.max(300,Math.round(fare*R(.65,.85)/50)*50),round:0};showNeg();}}
      if(neg)P.lock=Math.max(P.lock,.4);}
  }else if(!mountAnim){
    const d=Math.hypot(trip.dest.x-P.x,trip.dest.z-P.z);
    if(d<10){hint=sp<2.4?'':'Ralentis pour déposer le client';
      if(sp<2.4&&bike.pass){const tip=Math.max(0,Math.round(trip.fare*(P.stars-3)*.15/50)*50);addMoney(trip.fare+tip);P.stat.trips++;P.stat.earn+=trip.fare+tip;cash();toast('Course payée : +'+fmt(trip.fare)+' FCFA'+(tip?'  + pourboire '+fmt(tip):''),'good');
        const H=bike.pass;bike.body.remove(H.g);H.torsoG.rotation.x=0;H.torsoG.position.y=.93;seatWorld(seatW,.75);scene.add(H.g);H.g.position.copy(seatW);H.g.quaternion.identity();
        const r=[-Math.cos(P.th),Math.sin(P.th)];leaver={H,t:0,from:{x:seatW.x,z:seatW.z},to:{x:seatW.x+r[0]*5+Math.sin(P.th)*-2,z:seatW.z+r[1]*5+Math.cos(P.th)*-2}};
        bike.pass=null;P.lock=1;trip=null;beacon.visible=ring.visible=false;dailyCheck();}}}
  const ds=Math.hypot(P.x-stationC.x,P.z-stationC.z);
  if(ds<18&&sp<1.5&&P.fuel<99.5&&P.money>0){const add=Math.min(25*dt,100-P.fuel,P.money/5);P.fuel+=add;addMoney(-add*5);hint='Plein en cours…  (5 FCFA / %)';}
  else if(ds<18&&sp<1.5&&P.hp<99.5&&P.money>0){const add=Math.min(8*dt,100-P.hp,P.money/20);P.hp+=add;addMoney(-add*20);hint='Réparation en cours…  (20 FCFA / %)';}
  else if(ds<30&&(P.fuel<45||P.hp<60)&&!hint)hint='Station / garage : arrête-toi pour le plein et les réparations';
  if(!hint&&P.fuel<=0)hint='Panne sèche ! Un confrère va t’aider…';
  hudHint.textContent=hint;
  const tgt=trip?trip.dest:pickup;
  if(trip){mt.textContent='Course en cours';md.textContent=trip.dest.n;mfare.textContent=fmt(trip.fare)+' FCFA';}
  else{mt.textContent='Libre';md.textContent=pickup?'Cherche le client (balise jaune)':'Recherche de clients…';mfare.textContent='';}
  if(tgt){const dist=Math.hypot(tgt.x-P.x,tgt.z-P.z);mdist.textContent=Math.round(dist)+' m';arrow.style.transform='rotate('+(-(Math.atan2(tgt.x-P.x,tgt.z-P.z)-P.th))+'rad)';}
}

/* zémidjans à l'arrêt aux carrefours */
for(const [cx,cz,sx,sz] of [[0,0,1,-1],[-90,90,1,1],[90,90,-1,-1],[180,0,-1,1],[-180,-90,1,1]]){
  const mb=buildMoto({color:pick([0x151515,0xc8161d,0x1d3a6a]),human:{skin:pick(SKINS),top:0xf2c200,bottom:0x384a68,shoes:0x222222,helmet:null,hair:'short'}});
  const x=cx+sx*11.5,z=cz+sz*11.5;mb.g.position.set(x,.3,z);mb.g.rotation.y=Math.atan2(-sx,0)+rng()*.6;scene.add(mb.g);updateBike(mb,{lean:.12,steer:.1,cF:.02,cR:.02,wr:0});addCirc(x,z,1.1);
  const f=randHuman('man');f.g.position.set(x+sx*1.6,.3,z-sz*1.4);f.g.rotation.y=Math.atan2(-sx,sz);scene.add(f.g);walkPose(f,0,0,0);}

/* ---- entrées ---- */
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!running)return;if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyM')toggleMute();if(e.code==='KeyR')resetBike();if(e.code==='Digit1'||e.code==='Numpad1')negChoice(1);if(e.code==='Digit2'||e.code==='Numpad2')negChoice(2);if((e.code==='Space'||e.code==='KeyH')&&!e.repeat)hornOn();});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'||e.code==='KeyH')hornOff();});
[['tl','l'],['tr','r'],['tg','g'],['tb','b'],['th','h']].forEach(([id,k])=>{const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();touch[k]=1;el.classList.add('on');if(k==='h')hornOn();});
  const up=()=>{touch[k]=0;el.classList.remove('on');if(k==='h')hornOff();};['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,up));});
{const gc2=document.createElement('canvas');gc2.width=gc2.height=128;const g2=gc2.getContext('2d'),id=g2.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}g2.putImageData(id,0,0);$('grain').style.backgroundImage='url('+gc2.toDataURL()+')';}

/* ---- boucle ---- */
let camPos=V(0,3,0),camLook=V(0,1,0),orbit=0,last=performance.now(),tAbs=0,first=true,shake=0,gameHour=17.67,night=0,envH=-99,fpsAvg=16,lowT=0,tmpC=new T.Color();
const RN=mobile?450:1000,rdx=new Float32Array(RN),rdy=new Float32Array(RN),rdz=new Float32Array(RN);
for(let i=0;i<RN;i++){rdx[i]=(Math.random()-.5)*34;rdy[i]=Math.random()*22-2;rdz[i]=(Math.random()-.5)*34;}
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(RN*6),3));
const rainMat=new T.LineBasicMaterial({color:0xcfd8e0,transparent:true,opacity:.3,depthWrite:false,fog:false});
const rainLines=new T.LineSegments(rainGeo,rainMat);rainLines.frustumCulled=false;rainLines.visible=false;scene.add(rainLines);
function applyQuality(){resScale=[.6,.8,1][quality];sunL.castShadow=quality>0;resize();document.querySelectorAll('#q button').forEach(b=>b.classList.toggle('on',+b.dataset.q===quality));}
document.querySelectorAll('#q button').forEach(b=>b.addEventListener('click',()=>{quality=+b.dataset.q;applyQuality();}));applyQuality();
const FM=[bike.rider];
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;tAbs+=dt;
  fpsAvg=lerp(fpsAvg,dt*1000,.03);
  if(fpsAvg>30){lowT+=dt;if(lowT>3&&resScale>.6){resScale=Math.max(.6,resScale-.1);resize();lowT=0;}}else lowT=Math.max(0,lowT-dt);
  if(running){gameHour=(gameHour+dt/110)%24;lightPhase+=dt;}else gameHour=(gameHour+dt/600)%24;
  if(running){wxT-=dt;if(wxT<=0){rainT=rainT>0?0:(Math.random()<.5?R(.6,1):0);wxT=R(70,150);if(rainT>0)toast('La pluie arrive sur Cotonou','info');}
    evT-=dt;if(evT<=0&&!P.crash&&!neg){evT=R(70,130);randomEvent();}if(jamT>0){jamT-=dt;if(jamT<=0)jam=1;}}
  rain+=(rainT-rain)*Math.min(1,dt*.3);wet+=((rain>.15?1:0)-wet)*Math.min(1,dt*(rain>.15?.1:.03));
  const k=mixKey(gameHour);night=k.n;
  const a=(gameHour-6)/12*Math.PI,sd=V(Math.cos(a),Math.sin(a)*.55,-.25).normalize(),md2=sd.y>-.02?sd.clone():V(-sd.x,-sd.y,sd.z).normalize();
  if(Math.abs(gameHour-envH)>.35||envH<-50){envH=gameHour;updateEnv(k,sd);const ei=lerp(.75,.2,night);for(const m of stdAll)m.envMapIntensity=ei;}
  skyMat.uniforms.top.value.copy(k.top);skyMat.uniforms.bot.value.copy(k.hor);skyMat.uniforms.sunDir.value.copy(sd);skyMat.uniforms.sunCol.value.copy(k.sc);skyMat.uniforms.time.value=tAbs;skyMat.uniforms.cover.value=Math.min(1,.85-night*.45+rain*.2);roadMat.color.setScalar(1-.4*wet);scene.fog.near=70-30*rain;scene.fog.far=420-190*rain;
  scene.fog.color.copy(k.hor).convertSRGBToLinear();
  hemi.color.copy(k.hs).convertSRGBToLinear();hemi.groundColor.copy(k.hg).convertSRGBToLinear();hemi.intensity=k.hi*1.1*(1-.3*rain);
  sunL.color.copy(k.sc).convertSRGBToLinear();sunL.intensity=k.si*1.9*(1-.65*rain);
  sunL.position.set(P.x+md2.x*150,Math.max(30,md2.y*150+30),P.z+md2.z*150);sunL.target.position.set(P.x,0,P.z);
  sky.position.copy(camera.position);stars.position.copy(camera.position);
  sunSpr.position.copy(camera.position).addScaledVector(sd,520);sunSpr.visible=sd.y>-.12;
  const mv=V(-sd.x,-sd.y,sd.z).normalize();moonSpr.position.copy(camera.position).addScaledVector(mv,520);moonSpr.visible=mv.y>0;
  starMat.opacity=clamp((night-.5)*2,0,1);
  tmpC.setRGB(1,.78,.42).multiplyScalar(night*.9);for(const m of upperMats)m.emissive.copy(tmpC);
  lampMat.color.setRGB(lerp(.42,1,night),lerp(.4,.85,night),lerp(.36,.55,night));lampGlow.material.opacity=clamp(night*1.3,0,.9);headlamp.intensity=night*2.2;
  seaTex.offset.y-=dt*.012;seaTex.offset.x+=dt*.004;if(window.__star)window.__star.rotation.y+=dt;
  updateTL();updateCops(tAbs);updatePeds(dt,tAbs);
  if(running){updatePlayer(dt);updateMission(dt,tAbs);}
  updateAI(dt,tAbs);updateParts(dt);
  /* moto du joueur */
  bike.g.position.set(P.x,P.y,P.z);bike.g.rotation.y=P.th;
  updateBike(bike,{lean:P.lean,pitch:P.pitch,steer:P.vis,cF:P.cF,cR:P.cR,wr:P.wr,ik:!P.crash});
  shadowBlob.position.set(P.x,P.y+.04,P.z);shadowBlob.rotation.y=P.th;
  headlamp.position.set(P.x+Math.sin(P.th)*.8,1.1,P.z+Math.cos(P.th)*.8);headlamp.target.position.set(P.x+Math.sin(P.th)*14,.2,P.z+Math.cos(P.th)*14);
  if(beacon.visible){beacon.rotation.y+=dt;const s=1+Math.sin(tAbs*3)*.06;beacon.scale.set(s,1,s);ring.scale.set(s,1,s);}
  /* caméra */
  const f=V(Math.sin(P.th),0,Math.cos(P.th));let want,look,fov=62+Math.min(Math.abs(P.v),22)*.5;
  const fp=running&&camMode===2&&!P.crash;bike.rider.headG.visible=!fp;
  if(!running){orbit+=dt*.18;const ang=P.th+Math.PI-.5+Math.sin(orbit)*.9;want=V(P.x+Math.sin(ang)*6.5,2+Math.sin(orbit*1.3)*.4,P.z+Math.cos(ang)*6.5);look=V(P.x,1.1,P.z);}
  else if(fp){bike.g.updateMatrixWorld(true);want=bike.rider.headG.localToWorld(V(0,.77,.09));look=want.clone().addScaledVector(f,10);look.y-=.5-(Math.random()-.5)*.01*Math.min(Math.abs(P.v)/10,1);fov=72+Math.min(Math.abs(P.v),22)*.6;}
  else{const sp2=Math.abs(P.v),dist=[6.3,13][camMode]+sp2*.08,hgt=[2.7,8][camMode]+(sp2>12?.2:0);
    want=V(P.x-f.x*dist,P.y+hgt,P.z-f.z*dist);look=V(P.x+f.x*(camMode===1?6:5),P.y+1.2,P.z+f.z*(camMode===1?6:5));
    if(P.crash&&rags[0]){look.copy(rags[0].g.position).y+=.6;}
    if(!onRoad(P.x,P.z)&&sp2>4)shake=Math.min(1,shake+dt*3);else shake=Math.max(0,shake-dt*4);want.y+=(Math.random()-.5)*.07*shake+(Math.random()-.5)*.012*Math.min(sp2/15,1);}
  if(first){camPos.copy(want);camLook.copy(look);first=false;}
  if(fp){camPos.copy(want);camLook.copy(look);}else{camPos.lerp(want,1-Math.exp(-dt*(running?7:3)));camLook.lerp(look,1-Math.exp(-dt*9));}
  camera.position.copy(camPos);camera.lookAt(camLook);if(fp)camera.rotateZ(-P.lean*.5);
  if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix();}
  rainLines.visible=rain>.05;if(rainLines.visible){rainMat.opacity=.4*rain;const pa=rainGeo.attributes.position.array;
    for(let i=0;i<RN;i++){let y=rdy[i]-dt*26;if(y<-2){y+=22;rdx[i]=(Math.random()-.5)*34;rdz[i]=(Math.random()-.5)*34;}rdy[i]=y;const X=camera.position.x+rdx[i],Y=camera.position.y+y,Z=camera.position.z+rdz[i];
      pa[i*6]=X;pa[i*6+1]=Y;pa[i*6+2]=Z;pa[i*6+3]=X-.04;pa[i*6+4]=Y-.55;pa[i*6+5]=Z;}rainGeo.attributes.position.needsUpdate=true;}
  renderer.render(scene,camera);
  /* reflet du soleil dans l'objectif */
  {const sp3=sunSpr.position.clone().project(camera),cd=V(0,0,-1).applyQuaternion(camera.quaternion),dot=cd.dot(sd);
    if(sp3.z<1&&sd.y>-.05&&dot>0){glare.style.setProperty('--gx',((sp3.x*.5+.5)*100)+'%');glare.style.setProperty('--gy',((-sp3.y*.5+.5)*100)+'%');glare.style.opacity=(Math.pow(dot,8)*.55*(1-clamp(night*1.5,0,1))).toFixed(3);}else glare.style.opacity=0;}
  if(running){
    hudMoney.textContent=fmt(P.money);hudRank.textContent=rankName();hudStars.textContent=trip?starStr():'';
    const hh=Math.floor(gameHour),mm=Math.floor((gameHour-hh)*60);hudClock.textContent=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
    $('dist').textContent=districtName()+(rain>.15?' · pluie':'');const ce=$('cond');ce.innerHTML='Moto : <b>'+Math.round(P.hp)+' %</b>'+(P.hp<40?' · à réparer':'');ce.className=P.hp<40?'sub low':'sub';
    const dd=DAILY[dIdx];$('daily').innerHTML=dd?'Objectif : <b>'+dd.t+'</b> ('+Math.min(P.stat[dd.k],dd.n)+'/'+dd.n+')':'Objectifs du jour terminés';
    drawGauge();drawMini();
    if(ac&&eng){const n2=ac.currentTime,sp4=Math.abs(P.v),fr=(P.rpm/60)*.5;
      eng.o.frequency.setTargetAtTime(fr,n2,.04);eng.o2.frequency.setTargetAtTime(fr*.5,n2,.04);eng.f.frequency.setTargetAtTime(300+P.rpm*.28,n2,.06);
      eng.g.gain.setTargetAtTime((P.fuel>0&&!P.crash?.035+P.thr*.03+(P.rpm>7000?Math.random()*.012:0):0),n2,.05);
      windN.g.gain.setTargetAtTime(Math.min(.05,sp4*.0028)+rain*.04,n2,.15);windN.f.frequency.setTargetAtTime(500+sp4*60,n2,.2);}
  }
}
function start(){
  $('title').hidden=true;$('hud').hidden=false;running=true;initAudio();if(ac&&ac.state==='suspended')ac.resume();gameHour=17.67;
  toast('Bienvenue à Cotonou ! Trouve ton premier client.','');
  if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)$('touch').style.display='block';}
$('go').addEventListener('click',start);
$('go').addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();start();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const kk in keys)keys[kk]=false;hornOff();}});
updateBike(bike,{lean:0,steer:0,cF:.03,cR:.03,wr:0});
updateTL();$('load').style.display='none';requestAnimationFrame(frame);
})();
</script>
