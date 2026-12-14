
/* =================== JEU =================== */
lm.textContent='Circulation et habitants';
function randHuman(kind){
  const sk=pick(SKINS),gr=Math.random()<.14?0xd2d2d2:undefined;
  let H;
  if(kind==='woman')H=makeHuman({skin:sk,top:pick([0xf2f2f2,0xc8302b,0x1d5fa8,0xe8b800,0x2f9b4a]),bottom:0x333333,skirt:Math.floor(rng()*4),hairC:gr,hair:pick(['wrap','wrap','afro','short']),wrapC:pick([0xe8b800,0xc8302b,0x7a3f98,0x1d5fa8,0xf2f2f2]),shoes:0x2a2a2a});
  else if(kind==='boubou')H=makeHuman({skin:sk,top:0xffffff,bottom:0xeeeeee,robe:pick([0x1d5fa8,0xf2f2f2,0x0b8a4a,0xe8b800,0x7a3f98]),hairC:gr,hair:'short',shoes:0x6a4a2a});
  else if(kind==='police')H=makeHuman({skin:sk,topMat:new T.MeshLambertMaterial({map:camoTex}),bottom:0x2a3f58,shoes:0x111111,cap:0x2a3f58,mask:true});
  else H=makeHuman({skin:sk,top:pick([0xf2f2f2,0x1d5fa8,0xe8b800,0xc8302b,0x0b8a4a,0xe0732a,0x7a3f98,0x333333]),bottom:pick([0x384a68,0x2a2a2a,0x6a5a3a,0x4a4a52]),hairC:gr,hair:pick(['short','short','afro']),shoes:pick([0x1c1c1c,0xd8d8d8,0x6a4a2a])});
  attachHumanAsset(H,kind||'man');
  return H;
}
const manKinds=['man','man','woman','woman','boubou'];

/* ---- faisceaux de phares et halos de lampadaires (éclairage de la chaussée) ---- */
/* Faisceau bas : empreinte étroite, bords doux et portée contrôlée.
   Le SpotLight éclaire réellement les surfaces ; cette texture ne fait que suggérer l'air lumineux. */
const beamTex=ctex(96,160,(g,w,h)=>{const id=g.createImageData(w,h),d=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x/(w-1)-.5)*2,t=y/(h-1),edge=Math.max(0,1-Math.pow(Math.abs(u),3.4)),cut=Math.min(1,(1-t)*7),a=Math.pow(1-t,1.65)*edge*cut*.72,i=(y*w+x)*4;d[i]=255;d[i+1]=235;d[i+2]=194;d[i+3]=Math.round(a*255);}g.putImageData(id,0,0);},{rep:false});
const beamMat=new T.MeshBasicMaterial({map:beamTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const BEAMG=(front,wid,len=9.5)=>new T.PlaneGeometry(wid,len).rotateX(-Math.PI/2).translate(0,0,front+len/2);
const poolTex=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,150,.9)');gr.addColorStop(.5,'rgba(255,190,110,.3)');gr.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);},{rep:false});
const poolMat=new T.MeshBasicMaterial({map:poolTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
try{const pg=new T.CircleGeometry(8.5,20).rotateX(-Math.PI/2),pools=new T.InstancedMesh(pg,poolMat,lampPos.length),dm=new T.Object3D();
  lampPos.forEach(([x,z],i)=>{dm.position.set(x,.1,z);dm.updateMatrix();pools.setMatrixAt(i,dm.matrix);});pools.frustumCulled=false;pools.renderOrder=1;scene.add(pools);}catch(e){__err('halos lampadaires : '+e.message);}
const P={x:120,y:0,z:-3.5,th:-Math.PI/2,v:0,steer:0,vis:0,lean:0,pitch:0,fuel:100,money:2000,stars:5,gear:1,rpm:1500,shiftT:0,hitCd:0,wr:0,stuck:0,inI:false,
  cF:.03,vF:0,cR:.03,vR:0,kicks:[],lock:0,crash:null,prevX:120,prevZ:-3.5,acc:0,thr:0,brk:0,slip:0};
/* ---- circulation ---- */
let jam=1,jamT=0;const AI=[],CARC=[0x151515,0x1a1a1c,0xb8bcc2,0xd9dadd,0x1f3a63,0x7a1f24,0xf0f0f0,0x4a4f55,0x2c5a3a];
function addAI(kind,axis,road,dir,s){try{addAI0(kind,axis,road,dir,s);}catch(e){__err('vehicule '+kind+' : '+e.message+' '+String(e.stack||'').split('\n')[1]);}}
function addAI0(kind,axis,road,dir,s){
  let m,len=4.4,wid=1.8;
  if(kind==='bus'){const busAsset=pick(['bus_city','bus_double_decker','bus_electric','bus_open_top','bus_touring_coach']);const c=buildCar('van',pick([0xf2c200,0x1d5fa8,0xf0f0f0]),busAsset);c.g.scale.set(1.08,1.28,2.15);m={g:c.g,get wheels(){return c.wheels;}};len=c.L*2.15;wid=c.W*1.08;}
  else if(kind==='truck'){m=buildTruck(pick([0xb8bcc2,0x7a1f24,0xf0f0f0,0x1d5fa8,0xe0b52c]));len=m.L;wid=m.W;}
  else if(kind==='car'){const carType=pick(['sedan','sedan','hatch','suv','van']);const carAsset=carType==='van'?pick(['car_van','car_van_postal']):undefined;const c=buildCar(carType,pick(CARC),carAsset);m={g:c.g,get wheels(){return c.wheels;}};len=c.L;wid=c.W;}
  else if(kind==='tri'){m=buildTricycle();len=m.L;wid=m.W;}
  else{const motoAsset=pick(['motorcycle_street','motorcycle_police']);const policeRider=motoAsset==='motorcycle_police';m=buildMoto({assetKind:motoAsset,humanAssetKind:policeRider?'police':'man',color:pick([0x151515,0x1d3a6a,0x8a1c1c,0x2a6a3a,0xc8161d]),helmet:pick([0x1f1f22,0xc4161c,0xffffff]),human:{skin:pick(SKINS),top:pick([0xf2c200,0xf2c200,0xf2c200,0x2f9b4a,0xe0732a]),bottom:0x384a68,shoes:0x222222,helmet:pick([0x1f1f22,0xc4161c,0xffffff])}});
    len=2.1;wid=.9;if(rng()<.28)mountPassenger(m,randHuman(pick(manKinds)));updateBike(m,{lean:0,steer:0,cF:.03,cR:.03,wr:0});}
  // Écarter les véhicules du point de départ et éviter les convois superposés sur une même voie.
  const lanePoint=v=>axis==='x'?{x:v,z:road+dir*3.5}:{x:road-dir*3.5,z:v};
  let spawnS=s,valid=false;
  for(let attempt=0;attempt<32;attempt++){
    const candidate=attempt===0?s:R(-290,290),pt=lanePoint(candidate);
    const clearPlayer=Math.hypot(pt.x-P.x,pt.z-P.z)>32;
    const clearTraffic=AI.every(o=>o.axis!==axis||o.road!==road||o.dir!==dir||Math.abs(o.s-candidate)>(o.len+len)/2+10);
    if(clearPlayer&&clearTraffic){spawnS=candidate;valid=true;break;}
  }
  if(!valid)spawnS=clamp(s,-290,290);
  s=spawnS;
  const wheelBases=(m.wheels||[]).map(wheel=>({wheel,x:wheel.rotation.x,y:wheel.rotation.y,z:wheel.rotation.z}));
  scene.add(m.g);{const bm=new T.Mesh(BEAMG(len/2+.1,kind==='zem'||kind==='tri'?1.25:(kind==='bus'||kind==='truck'?2.5:2.05)),beamMat);bm.position.y=.1;bm.renderOrder=2;m.g.add(bm);}AI.push({m,kind,axis,road,dir,s,speed:0,vmax:kind==='car'?R(9,13.5):(kind==='bus'||kind==='truck')?R(7,10):kind==='tri'?R(6,8):R(10,15),len,wid,stun:0,ph:rng()*6,x:0,z:0,h:0,wr:0,wheelBases});}
{const nc=mobile?12:18,nz=mobile?8:11,nt=mobile?3:5;let i=0;
 const mk=(kind,n)=>{for(let k=0;k<n;k++){const axis=rng()<.5?'x':'z',road=pick(ROADS),dir=rng()<.5?1:-1;let s=R(-290,290);if(axis==='x'&&road===0&&dir===-1&&Math.abs(s-120)<45)s+=100;addAI(kind,axis,road,dir,s);i++;}};
 mk('car',nc);mk('zem',nz);mk('tri',nt);mk('bus',mobile?1:2);mk('truck',mobile?2:3);}
function aiPose(a,dt,t){const wv=a.kind==='zem'?Math.sin(t*.7+a.ph)*.7:0;let x,z;
  if(a.axis==='x'){x=a.s;z=a.road+a.dir*(3.5+wv);a.h=a.dir*Math.PI/2;}else{z=a.s;x=a.road-a.dir*(3.5+wv);a.h=a.dir>0?0:Math.PI;}
  a.x=x;a.z=z;a.m.g.position.set(x,0,z);a.m.g.rotation.y=a.h;
  a.wr+=a.speed*dt/.36;
  const wheels=a.m.wheels||[];
  if(!a.wheelBases||a.wheelBases.length!==wheels.length||a.wheelBases.some((base,i)=>base.wheel!==wheels[i]))a.wheelBases=wheels.map(wheel=>({wheel,x:wheel.rotation.x,y:wheel.rotation.y,z:wheel.rotation.z}));
  if(a.wheelBases.length){for(const base of a.wheelBases)base.wheel.rotation.set(base.x+a.wr,base.y,base.z);}
  else if(a.kind==='zem'&&a.m.wF&&a.m.wR){updateBike(a.m,{lean:0,steer:0,cF:.03,cR:.03,wr:a.wr});}}
function updateAI(dt,t){
  for(const a of AI){const d=a.dir;
    // La densité et le quartier modulent localement la vitesse, sans immobiliser toute la ville.
    let nearby=0;for(const o of AI){if(o===a)continue;const dx=o.x-a.x,dz=o.z-a.z;if(dx*dx+dz*dz<38*38)nearby++;}
    const market=Math.hypot(a.x+135,a.z-135)<82,centre=Math.hypot(a.x,a.z)<105,coastal=Math.abs(a.x)>220;
    const zoneFactor=market?.66:centre?.78:coastal?1.08:.94;
    const densityFactor=clamp(1-nearby*.075,.48,1);
    let tv=a.vmax*jam*zoneFactor*densityFactor;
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
  try{const H=randHuman('police');H.g.position.set(cx+sx*9.7,.3,cz+sz*9.7);H.g.rotation.y=Math.atan2(-sx,-sz);scene.add(H.g);cops.push({H,cx,cz,wave:rng()*6});}catch(e){__err('policier : '+e.message+' '+String(e.stack||'').split('\n')[1]);}}
const _s1=V(0,0,0),_s2=V(0,0,0),_s3=V(0,0,0),_s4=V(0,0,0),_s5=V(0,0,0),_poleA=V(0,-1,-.3);
function armTo(H,i,tx,ty,tz){_s1.set(i?.225:-.225,1.48,0);_s2.set(tx,ty,tz);ik(_s1,.32,.3,_s2,_poleA,_s3,_s4);applyArm(H,i,_s1,_s3,_s4);}
function updateCops(t){
  for(const c of cops){const near=Math.hypot(c.H.g.position.x-P.x,c.H.g.position.z-P.z)<120;c.H.g.visible=near;if(!near)continue;
    const stopX=lightState('x')!=='G';fk(c.H,0,0,0,0,.05,.2);
    if(stopX){armTo(c.H,0,-.32,1.97,.25);armTo(c.H,1,.3,1.3,.28+Math.sin(t*3)*.04);}
    else{armTo(c.H,1,.35,1.55+Math.sin(t*5)*.18,.55);armTo(c.H,0,-.25,1.1,.2);}}}

/* ---- piétons ---- */
const peds=[];
for(let i=0;i<(mobile?18:30);i++)try{const b=pick(blocks),H=randHuman(pick(manKinds));scene.add(H.g);peds.push({H,b,t:R(0,8*(BH-2.4)),dir:rng()<.5?1:-1,sp:R(.9,1.5),down:0,ph:rng()*6,pause:0,nextPause:R(8,20),x:0,z:0,lie:0});}catch(e){__err('pieton : '+e.message+' '+String(e.stack||'').split('\n')[1]);}
let hornActive=false;
function updatePeds(dt,t){const h=BH-2.2;
  for(const p of peds){
    if(p.down>0){p.down-=dt;p.lie=Math.min(1.45,p.lie+dt*7);p.H.g.rotation.x=-p.lie;if(p.down<=0){p.H.g.rotation.x=0;p.lie=0;}continue;}
    const g=p.H.g,dd=Math.hypot(p.x-P.x,p.z-P.z);
    if(hornActive&&dd<14&&p.pause<=0)p.pause=1.6;
    if(p.pause>0){p.pause-=dt;walkPose(p.H,t,.0,0);g.visible=dd<100;continue;}
    p.nextPause-=dt;if(p.nextPause<=0){p.pause=R(.65,1.55);p.nextPause=R(12,25);}
    p.t=(p.t+p.dir*p.sp*dt+8*h)%(8*h);const seg=Math.floor(p.t/(2*h)),u=p.t%(2*h);let lx,lz,tx,tz;
    if(seg===0){lx=-h+u;lz=-h;tx=1;tz=0;}else if(seg===1){lx=h;lz=-h+u;tx=0;tz=1;}else if(seg===2){lx=h-u;lz=h;tx=-1;tz=0;}else{lx=-h;lz=h-u;tx=0;tz=-1;}
    p.x=p.b.cx+lx;p.z=p.b.cz+lz;g.position.set(p.x,.3,p.z);g.rotation.y=Math.atan2(tx*p.dir,tz*p.dir);
    g.visible=dd<110;if(g.visible&&dd<85)walkPose(p.H,t*6*p.sp+p.ph,.5,.8);}}


/* ---- stations-service : pompes, auvent et pompistes ---- */
const fuelStations=[];
function buildFuelStation(x,z,rot){
 const root=new T.Group();root.position.set(x,0,z);root.rotation.y=rot||0;
 const concrete=new T.MeshStandardMaterial({color:0xb8b9b2,roughness:.92}),green=new T.MeshStandardMaterial({color:0x087b4a,roughness:.55}),red=new T.MeshStandardMaterial({color:0xc9272e,roughness:.5}),white=new T.MeshStandardMaterial({color:0xf0eee5,roughness:.48}),dark=new T.MeshStandardMaterial({color:0x202629,roughness:.72}),glass=new T.MeshStandardMaterial({color:0x9bc7d2,roughness:.16,metalness:.12}),screen=new T.MeshStandardMaterial({color:0x10232b,emissive:0x173a42,emissiveIntensity:.5});
 const box=(w,h,d,mat,px,py,pz)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;root.add(o);return o;};
 box(17,.18,12,concrete,0,.1,0);
 for(const sx of [-7.3,7.3])for(const sz of [-4.5,4.5])box(.28,4.5,.28,green,sx,2.35,sz);
 box(17,.42,11,white,0,4.65,0);box(17,.16,11.1,green,0,4.93,0);box(16.2,.08,.16,red,0,4.42,5.55);
 for(const px of [-4.2,4.2]){
  box(1.45,2.15,1.05,white,px,1.22,-.2);box(1.2,.72,.08,dark,px,1.67,.36);box(.82,.42,.04,screen,px,1.72,.415);box(.78,.08,.045,green,px,1.17,.42);
  for(const dz of [-.27,.27]){const hose=new T.Mesh(new T.TorusGeometry(.32,.035,8,18,Math.PI*1.4),dark);hose.position.set(px+.68,1.13,.25+dz);hose.rotation.z=Math.PI*.2;root.add(hose);}
  const nozzle=box(.12,.43,.13,dark,px+.92,1.16,.25);nozzle.rotation.z=-.25;
 }
 box(4.8,2.8,3.1,white,0,1.5,-7.2);box(4.3,1.35,.08,glass,0,1.75,-5.62);box(5.4,.8,.16,green,0,3.05,-5.55);box(7,.85,.18,green,0,5.55,0);
 const attendant=randHuman('man');attendant.g.scale.set(.9,.9,.9);attendant.g.position.set(6.2,.18,1.4);root.add(attendant.g);
 const vest=new T.Mesh(new T.BoxGeometry(.55,.52,.3),green);vest.position.set(6.2,1.13,1.4);root.add(vest);
 scene.add(root);fuelStations.push({x,z,root,attendant});
}
[[105,45,0],[-105,-135,Math.PI],[195,135,Math.PI/2],[-195,225,-Math.PI/2],[15,-225,0]].forEach(p=>buildFuelStation(p[0],p[1],p[2]));
let activeFuelStation=null;
function nearbyFuelStation(){let best=null,bd=24;for(const s of fuelStations){const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<bd){best=s;bd=d;}}return best;}
function buyFuel(){
 if(Math.abs(P.v)>.8){toast('Arrête complètement la moto avant de ravitailler','bad');return;}
 const missing=100-P.fuel;if(missing<1){toast('Le réservoir est déjà plein','good');return;}
 if(activeFuelStation){
  const price=Math.ceil(missing*15/50)*50;
  if(P.money<price){toast('Solde insuffisant : '+fmt(price)+' FCFA nécessaires','bad');return;}
  addMoney(-price);P.fuel=100;P.stuck=0;save();toast('Plein effectué à la station : −'+fmt(price)+' FCFA','good');return;
 }
 if(P.fuel>0){toast('Le ravitaillement d’urgence est disponible uniquement en panne sèche','bad');return;}
 const amount=Math.min(25,missing),price=500;
 if(P.money<price){toast('Dépannage : '+fmt(price)+' FCFA nécessaires. Solde insuffisant.','bad');return;}
 addMoney(-price);P.fuel=Math.min(100,P.fuel+amount);P.stuck=0;P.thr=0;save();
 toast('Dépannage carburant : +'+Math.round(amount)+' % · −'+fmt(price)+' FCFA','good');
}
$('fuelBuy').addEventListener('click',buyFuel);

/* ---- joueur ---- */
const bike=buildMoto({assetKind:'motorcycle_zemidjan',color:0xc8161d,helmet:0x1f1f22,humanAssetKind:'zemidjan',human:{skin:0x5b3a29,top:0xf2c200,bottom:0x384a68,shoes:0x2a2a2a,helmet:0x1f1f22}});scene.add(bike.g);
const shadowBlob=new T.Mesh(new T.CircleGeometry(1.2,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));shadowBlob.scale.set(.5,1,1.2);scene.add(shadowBlob);
const headlamp=new T.SpotLight(0xffedcf,0,46,.42,.68,2);headlamp.castShadow=false;scene.add(headlamp,headlamp.target);
const streetLights=Array.from({length:mobile?2:4},()=>{const l=new T.PointLight(0xffc982,0,26,2);l.castShadow=false;scene.add(l);return l;});let streetLightTick=0;
const beamP=new T.Mesh(BEAMG(.76,1.55,14),beamMat);beamP.renderOrder=2;scene.add(beamP);

P.hp=100;P.stat={trips:0,earn:0};P.hist=[];P.total=0;P.day=1;P.spent=0;
const GMAX=[0,7,12,17,22],GACC=[0,5.8,4.6,3.5,2.6];
let rain=0,rainT=0,wet=0,wxT=70,evT=75,prevHr=9.5,saveT=8,quality=mobile?1:2,qualityMaxScale=mobile ? .9 : 1,qualityMinScale=.62,perfLowT=0,perfHighT=0;
let zoom=1,zoomT=1,zoomDir=0,presetI=1;const ZP=[.62,1,2.1,4];
function cyclePreset(){presetI=(presetI+1)%4;zoomT=ZP[presetI];toast(['Vue rapprochée','Vue normale','Vue éloignée','Vue panoramique'][presetI],'info');}
const keys={},touch={l:0,r:0,g:0,b:0,h:0,ax:0};let camMode=0,running=false,paused=false,muted=false;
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
function setPaused(value){
  paused=!!value;
  $('pauseMenu').classList.toggle('open',paused);
  $('pauseMenu').setAttribute('aria-hidden',String(!paused));
  $('pauseToggle').textContent=paused?'▶ REPRENDRE':'Ⅱ PAUSE';
  $('pauseToggle').setAttribute('aria-label',paused?'Reprendre le jeu':'Mettre le jeu en pause');
  if(paused){for(const k in keys)keys[k]=false;touch.l=touch.r=touch.g=touch.b=touch.h=touch.ax=0;hornOff();document.querySelectorAll('#touch .tb').forEach(b=>b.classList.remove('on'));}
}
function togglePause(){if(!running)return;setPaused(!paused);}
function openSettings(){if(!paused)return;$('settingsMenu').classList.add('open');$('settingsMenu').setAttribute('aria-hidden','false');syncSettings();}
function closeSettings(){$('settingsMenu').classList.remove('open');$('settingsMenu').setAttribute('aria-hidden','true');}
function syncSettings(){
  document.querySelectorAll('[data-setting-q]').forEach(b=>b.classList.toggle('active',+b.dataset.settingQ===quality));
  $('settingsSound').textContent=muted?'Coupé':'Activé';
  $('pauseSound').textContent=muted?'Son : coupé':'Son : activé';
}
$('pauseToggle').addEventListener('click',togglePause);
$('resumeGame').addEventListener('click',()=>setPaused(false));
$('openSettings').addEventListener('click',openSettings);
$('settingsBack').addEventListener('click',closeSettings);
$('pauseSound').addEventListener('click',()=>{toggleMute();syncSettings();});
$('settingsSound').addEventListener('click',()=>{toggleMute();syncSettings();});
$('pauseJournal').addEventListener('click',()=>{setPaused(false);toggleHist();});
document.querySelectorAll('[data-setting-q]').forEach(b=>b.addEventListener('click',()=>{quality=+b.dataset.settingQ;applyQuality();syncSettings();toast('Qualité graphique : '+['basse','moyenne','haute'][quality],'info');}));

const hudMoney=$('money'),hudRank=$('rank'),hudStars=$('stars'),hudClock=$('clock'),hudHint=$('hint');
const mt=$('mt'),md=$('md'),mdist=$('mdist'),mfare=$('mfare'),arrow=$('arrow'),flash=$('flash'),glare=$('glare');
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function starStr(){const s=Math.round(P.stars*2)/2;let o='';for(let i=1;i<=5;i++)o+=s>=i?'★':(s>=i-.5?'⯪':'☆');return o;}
function addMoney(v){P.money=Math.max(0,P.money+v);if(v<0)P.spent=(P.spent||0)-v;}
function penalty(stars,msg,money){if(trip)P.stars=Math.max(1,P.stars-stars);if(money)addMoney(-money);toast(msg+(money?' −'+fmt(money)+' FCFA':''),'bad');}
const RANKS=[[0,'Apprenti zem'],[5000,'Zem du quartier'],[15000,'As de Cotonou'],[40000,'Roi du Dantokpa'],[100000,'Patron de Cotonou']];
function rankName(){let r=RANKS[0][1];for(const [m,n] of RANKS)if(P.money>=m)r=n;return r;}
const gauge=$('gauge'),gx=gauge.getContext('2d');
function drawGauge(){const W=320,c=160;gx.clearRect(0,0,W,W);
  gx.beginPath();gx.arc(c,c,150,0,7);gx.fillStyle='rgba(255,253,249,.93)';gx.fill();gx.lineWidth=5;gx.strokeStyle='rgba(32,38,46,.28)';gx.stroke();
  const a0=Math.PI*.75,span=Math.PI*1.5,kmh=Math.abs(P.v)*3.6,top=100;
  gx.strokeStyle='rgba(32,38,46,.14)';gx.lineWidth=10;gx.beginPath();gx.arc(c,c,118,a0,a0+span);gx.stroke();
  gx.strokeStyle=kmh>70?'#cf1f36':'#e07a10';gx.beginPath();gx.arc(c,c,118,a0,a0+span*clamp(kmh/top,0,1));gx.stroke();
  gx.fillStyle='#5d6a76';gx.font='700 17px Barlow Condensed,Arial';gx.textAlign='center';gx.textBaseline='middle';
  for(let k=0;k<=100;k+=20){const a=a0+span*k/top;gx.fillText(k,c+Math.cos(a)*92,c+Math.sin(a)*92);}
  for(let k=0;k<=100;k+=5){const a=a0+span*k/top,r1=k%20?132:128;gx.strokeStyle='rgba(32,38,46,.45)';gx.lineWidth=k%20?1.5:3;gx.beginPath();gx.moveTo(c+Math.cos(a)*r1,c+Math.sin(a)*r1);gx.lineTo(c+Math.cos(a)*140,c+Math.sin(a)*140);gx.stroke();}
  gx.fillStyle='#20262e';gx.font='700 66px Bungee,Impact,Arial';gx.fillText(Math.round(kmh),c,c+4);gx.font='600 17px Barlow Condensed,Arial';gx.fillStyle='#5d6a76';gx.fillText('km/h',c,c+40);
  gx.fillStyle='#c4610a';gx.font='700 30px Bungee,Impact,Arial';gx.fillText(P.v<-.3?'R':(Math.abs(P.v)<.3?'N':P.gear),c,c+78);
  const f=clamp(P.fuel/100,0,1);gx.lineWidth=7;gx.strokeStyle='rgba(32,38,46,.12)';gx.beginPath();gx.arc(c,c,72,Math.PI*.1,Math.PI*.9);gx.stroke();
  gx.strokeStyle=P.fuel<20?'#e8112d':P.fuel<45?'#a15c00':'#2dd47a';gx.beginPath();gx.arc(c,c,72,Math.PI*.1,Math.PI*(.1+.8*f));gx.stroke();
  gx.fillStyle='#5d6a76';gx.font='700 13px Barlow Condensed,Arial';gx.fillText('ESSENCE',c,c+100);}
const mini=$('mini'),mx=mini.getContext('2d');
function drawMini(){const W=mini.width,sc=.42,cm=W/2,f=[Math.sin(P.th),Math.cos(P.th)],r=[-Math.cos(P.th),Math.sin(P.th)];
  const mp=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[cm+(dx*r[0]+dz*r[1])*sc,cm-(dx*f[0]+dz*f[1])*sc];};
  mx.save();mx.clearRect(0,0,W,W);mx.beginPath();mx.arc(cm,cm,cm,0,7);mx.clip();mx.fillStyle='#f4efe4';mx.fillRect(0,0,W,W);
  mx.strokeStyle='#9a9080';mx.lineWidth=RW*sc;
  for(const rd of ROADS){let a=mp(-300,rd),b=mp(300,rd);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();a=mp(rd,-300);b=mp(rd,300);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();}
  {const a=mp(-300,-290),b=mp(300,-290);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.lineWidth=40;mx.strokeStyle='#2f6f98';mx.stroke();}
  for(const l of LM){const p=mp(l.x,l.z);mx.fillStyle='#3a4757';mx.beginPath();mx.arc(p[0],p[1],3,0,7);mx.fill();}
  {const p=mp(stationC.x,stationC.z);mx.fillStyle='#e8112d';mx.fillRect(p[0]-3,p[1]-3,6,6);}
  if(!trip)for(const c of clients){const p=mp(c.x,c.z);if(Math.hypot(p[0]-cm,p[1]-cm)<cm-6){mx.fillStyle='#ffd23a';mx.strokeStyle='#000';mx.lineWidth=1;mx.beginPath();mx.arc(p[0],p[1],3.5,0,7);mx.fill();mx.stroke();}}
  const tgt=trip?trip.dest:pickup;if(tgt){let p=mp(tgt.x,tgt.z);const dx=p[0]-cm,dy=p[1]-cm,dd=Math.hypot(dx,dy),mr=cm-8;if(dd>mr)p=[cm+dx/dd*mr,cm+dy/dd*mr];
    mx.fillStyle=trip?'#2dff8a':'#fcd116';mx.strokeStyle='#000';mx.lineWidth=2;mx.beginPath();mx.arc(p[0],p[1],7,0,7);mx.fill();mx.stroke();}
  mx.translate(cm,cm);mx.fillStyle='#e8590c';mx.strokeStyle='#fff';mx.lineWidth=2;mx.beginPath();mx.moveTo(0,-9);mx.lineTo(6,7);mx.lineTo(0,3);mx.lineTo(-6,7);mx.closePath();mx.fill();mx.stroke();mx.restore();}

/* particules */
const parts=[];{const sm=new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,color:0xffffff});
  for(let i=0;i<36;i++){const s=new T.Sprite(sm.clone());s.visible=false;scene.add(s);parts.push({s,life:0,max:1,vx:0,vy:0,vz:0,sz:1});}}
let pIdx=0;
function emit(x,y,z,vx,vy,vz,life,sz,color,op){const p=parts[pIdx++%parts.length];p.s.position.set(x,y,z);p.s.material.color.setHex(color);p.s.material.opacity=op;p.op=op;p.vx=vx;p.vy=vy;p.vz=vz;p.life=life;p.max=life;p.sz=sz;p.s.scale.set(sz,sz,1);p.s.visible=true;}
function updateParts(dt){for(const p of parts){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue;}const k=1-p.life/p.max;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.s.scale.set(p.sz*(1+k*2.2),p.sz*(1+k*2.2),1);p.s.material.opacity=p.op*(1-k);}}

/* ---- physique, collisions, chute ---- */
let trip=null,pickup=null,mountAnim=null,leaver=null;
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
  let thr=(keys.KeyW||keys.ArrowUp||touch.g)?1:0,brk=(keys.KeyS||keys.ArrowDown||touch.b)?1:0;const sIn=clamp(((keys.KeyD||keys.ArrowRight||touch.r)?1:0)-((keys.KeyA||keys.ArrowLeft||touch.l)?1:0)+touch.ax,-1,1);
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
  if(P.fuel<=0){P.stuck=0;P.thr=0;}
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
function fareFor(a,b){return Math.max(400,Math.round((300+Math.hypot(a.x-b.x,a.z-b.z)*2.3)/50)*50);}
const seatW=V(0,0,0);
function seatWorld(out,side){const f=[Math.sin(P.th),Math.cos(P.th)],r=[-Math.cos(P.th),Math.sin(P.th)];out.set(P.x+f[0]*-.78+r[0]*side,P.y+.3,P.z+f[1]*-.78+r[1]*side);return out;}
/* ================= CLIENTS, NÉGOCIATION, APPELS, JOURNAL, SAUVEGARDE ================= */
const EXTRA=[{n:'Fidjrossè',x:-270,z:0},{n:'Cadjèhoun',x:-90,z:-90},{n:'Ganhi',x:0,z:-90},{n:'Akpakpa',x:270,z:90}];
const DEST=LM.concat(EXTRA);
const DN=n=>DEST.find(d=>d.n===n);
const TYPEN={commercante:'Commerçante',travailleur:'Travailleur',eleve:'Élève',passant:'Passant'};
const PERSN={patient:'patient',presse:'pressé',difficile:'difficile',genereux:'généreux'};
const TYPES={
  commercante:{kind:'woman',dests:['Fidjrossè','Akpakpa','Cadjèhoun','Ganhi','Étoile Rouge'],spot:['Marché Dantokpa']},
  travailleur:{kind:'man',dests:['Cadjèhoun','Ganhi','Étoile Rouge','Place des Amazones'],spot:['Cadjèhoun','Ganhi']},
  eleve:{kind:'man',dests:['École primaire','Akpakpa','Fidjrossè','Ganhi'],spot:['École primaire']},
  passant:{kind:null,dests:null,spot:null}};
const CALLS=['Zém ! Zém !','Zémidjan, viens ici !','Mon frère, viens !','Chef ! Chef !','Zém, ici !'];
const clients=[];let dlg=null,bubbleKey='',spawnT=1,lastSpeak=0,phoneReq=null,phoneT=R(80,130),lx0=P.x,lz0=P.z;
const roundH=v=>Math.round(v/50)*50;
/* voix : synthèse vocale du navigateur (fr-FR), si l'appareil en propose une */
function speak(text,c){if(muted||!('speechSynthesis' in window)||tAbs-lastSpeak<1.2)return;lastSpeak=tAbs;
  try{const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.pitch=c&&c.pitch||1;u.rate=c&&c.rate||1;u.volume=.9;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
/* bulle au-dessus du client qui appelle */
const bubCv=document.createElement('canvas');bubCv.width=512;bubCv.height=128;const bubTx=new T.CanvasTexture(bubCv);bubTx.encoding=T.sRGBEncoding;
const bubble=new T.Sprite(new T.SpriteMaterial({map:bubTx,transparent:true,depthWrite:false,fog:false}));bubble.scale.set(5,1.25,1);bubble.visible=false;scene.add(bubble);
function setBubble(txt){if(bubbleKey===txt)return;bubbleKey=txt;const g=bubCv.getContext('2d');g.clearRect(0,0,512,128);g.fillStyle='rgba(255,248,230,.96)';g.fillRect(8,8,496,92);g.fillStyle='#222';g.fillRect(8,8,496,4);
  g.beginPath();g.moveTo(236,100);g.lineTo(256,124);g.lineTo(276,100);g.fill();g.fillStyle='#1a0e04';g.font='700 46px Barlow Condensed,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,56,470);bubTx.needsUpdate=true;}
/* position au bord d'une route près d'un point */
function roadside(px,pz){const rx=clamp(Math.round(pz/SP)*SP,-270,270),rz=clamp(Math.round(px/SP)*SP,-270,270),side=Math.random()<.5?1:-1;let x,z,fx,fz;
  if(Math.abs(pz-rx)<=Math.abs(px-rz)){let s=clamp(px+R(-20,20),-250,250);if(roadDist(s)<HALF+4)s+=HALF+6;x=s;z=rx+side*(HALF+1.3);fx=0;fz=-side;}
  else{let s=clamp(pz+R(-20,20),-250,250);if(roadDist(s)<HALF+4)s+=HALF+6;z=s;x=rz+side*(HALF+1.3);fx=-side;fz=0;}
  return{x,z,fx,fz};}
 /* passants qui attendent réellement au bord de la chaussée */
 const curbWaiters=[];
 for(let i=0;i<(mobile?4:8);i++)try{
   let pos=null;
   for(let k=0;k<24&&!pos;k++){
     const axis=rng()<.5?'x':'z',road=pick(ROADS),s=R(-245,245),side=rng()<.5?-1:1;
     const q=axis==='x'?{x:s,z:road+side*(HALF+1.15),fx:0,fz:-side}:{x:road+side*(HALF+1.15),z:s,fx:-side,fz:0};
     if(Math.hypot(q.x-P.x,q.z-P.z)>28&&curbWaiters.every(w=>Math.hypot(w.x-q.x,w.z-q.z)>18))pos=q;
   }
   if(!pos)continue;
   const H=randHuman(pick(manKinds));H.g.position.set(pos.x,.3,pos.z);H.g.rotation.y=Math.atan2(pos.fx,pos.fz);scene.add(H.g);
   curbWaiters.push({H,x:pos.x,z:pos.z,fx:pos.fx,fz:pos.fz,phase:rng()*Math.PI*2,call:rng()*5});
 }catch(e){__err('passant au bord de route : '+e.message);}
 function updateCurbWaiters(dt,t){
   for(const w of curbWaiters){
     const d=Math.hypot(P.x-w.x,P.z-w.z),near=d<42;
     w.H.g.visible=d<145;if(!w.H.g.visible)continue;
     const target=near?Math.atan2(P.x-w.x,P.z-w.z):Math.atan2(w.fx,w.fz);
     let delta=((target-w.H.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
     w.H.g.rotation.y+=delta*Math.min(1,dt*2.8);
     walkPose(w.H,t*1.2+w.phase,0,0);
     w.call-=dt;
     if(near&&d<30&&w.call<=0){armTo(w.H,0,-.28,1.9+Math.sin(t*5+w.phase)*.08,.18);armTo(w.H,1,.32,1.45+Math.sin(t*4+w.phase)*.12,.35);w.call=R(3,6);}
   }
 }
function spawnClient(){const h=gameHour;
  const w={commercante:h>6&&h<18?3:.6,travailleur:(h<9.5||(h>16.5&&h<20.5))?3:1,eleve:((h>6.5&&h<8.5)||(h>12&&h<14)||(h>16&&h<18))?3:0,passant:2};
  let tot=0;for(const k in w)tot+=w[k];let r=Math.random()*tot,type='passant';for(const k in w){r-=w[k];if(r<=0){type=k;break;}}
  const TY=TYPES[type];let pos=null;
  if(TY.spot){const sp=DN(pick(TY.spot)),d=Math.hypot(sp.x-P.x,sp.z-P.z);if(d>45&&d<260)pos=roadside(sp.x,sp.z);}
  if(!pos){for(let i=0;i<12&&!pos;i++){const a=Math.random()*6.28,dd=R(70,200),q=roadside(clamp(P.x+Math.sin(a)*dd,-250,250),clamp(P.z+Math.cos(a)*dd,-250,250));if(Math.hypot(q.x-P.x,q.z-P.z)>50)pos=q;}}
  if(!pos)return;
  for(const o of clients)if(Math.hypot(o.x-pos.x,o.z-pos.z)<18)return;
  let dest,k=0;do{dest=TY.dests&&Math.random()<.8?DN(pick(TY.dests)):pick(DEST);k++;}while((!dest||Math.hypot(dest.x-pos.x,dest.z-pos.z)<80)&&k<30);
  const pr={eleve:['presse','patient','difficile'],travailleur:['presse','presse','patient','genereux'],commercante:['patient','difficile','genereux','patient'],passant:['patient','difficile','genereux','presse']}[type];
  const pers=pick(pr),fair=fareFor(pos,dest),max=Math.round(fair*({patient:1.05,presse:1.35,difficile:.9,genereux:1.3}[pers])*R(.95,1.08)/50)*50;
  const offer=Math.min(max,Math.max(300,roundH(max*({patient:.75,presse:.9,difficile:.6,genereux:.95}[pers])*R(.9,1))));
  const kind=TY.kind||pick(manKinds),H=randHuman(kind==='man'&&Math.random()<.2?'boubou':kind);H.g.position.set(pos.x,.3,pos.z);H.g.rotation.y=Math.atan2(pos.fx,pos.fz);if(type==='eleve')H.g.scale.setScalar(.9);scene.add(H.g);
  clients.push({H,x:pos.x,z:pos.z,fx:pos.fx,fz:pos.fz,type,pers,dest,fair,max,offer,pat:{patient:4,presse:2,difficile:2,genereux:5}[pers],life:R(110,170),called:false,callT:Math.random()*6,call:pick(CALLS),
    pitch:kind==='woman'?R(1.15,1.4):type==='eleve'?R(1.2,1.45):R(.7,1),rate:R(.92,1.1),leaving:false});}
function removeClient(i){scene.remove(clients[i].H.g);clients.splice(i,1);}
function introLine(c){const d=c.dest.n,A={commercante:['Je sors du marché, dépose-moi à '+d+', mon frère.','Grand frère, tu peux me déposer à '+d+' ?'],travailleur:['Chef, tu vas à '+d+' ?','Je vais au bureau, direction '+d+'. On y va ?'],eleve:['Grand frère, '+d+' ! Je suis en retard !','Tu peux m’emmener à '+d+', s’il te plaît ?'],passant:['Mon frère, tu peux me déposer à '+d+' ?','Zém, conduis-moi à '+d+'.']};
  let s=pick(A[c.type]);if(c.pers==='presse')s+=' Vite, je suis pressé !';return s;}
function offerLine(c){const p=fmt(c.offer);return c.pers==='difficile'?'Je donne '+p+' francs, pas plus.':c.pers==='genereux'?'Je te donne '+p+' francs, ça va ?':pick(['Je peux donner '+p+' francs.',p+' francs, ça te va ?']);}
/* dialogue */
function say(c,t,w){w=w||'c';dlg.log.push({w,t:(w==='m'?'Toi : « ':'« ')+t+' »'});if(w==='c')speak(t,c);}
function renderDlg(){const d=dlg,c=d.c;$('ntag').textContent=TYPEN[c.type]+' · '+PERSN[c.pers]+' → '+c.dest.n;
  $('nlog').innerHTML=d.log.slice(-4).map(l=>'<div class="'+l.w+'">'+l.t+'</div>').join('');$('nv').textContent=fmt(d.counter)+' FCFA';
  $('n1').textContent='1 · Accepter '+fmt(c.offer);$('n2').textContent='2 · Proposer '+fmt(d.counter);$('n3').textContent='3 · Demander plus';$('n4').textContent='4 · Quitter';$('neg').style.display='block';}
function openDlg(c){dlg={c,counter:c.offer+100,t:c.pers==='presse'?24:c.pers==='difficile'?45:60,log:[],closing:0};say(c,introLine(c));dlg.log.push({w:'c',t:'« '+offerLine(c)+' »'});renderDlg();}
function closeDlg(){dlg=null;$('neg').style.display='none';}
function leaveClient(c,line){say(c,line);c.leaving=true;c.life=6;dlg.closing=1.8;renderDlg();}
function dlgStep(v){if(dlg&&!dlg.closing){dlg.counter=Math.max(100,dlg.counter+v);renderDlg();}}
function dlgChoice(n){if(!dlg||dlg.closing)return;const c=dlg.c;
  if(n===1){board(c,c.offer);return;}
  if(n===2){const p=dlg.counter;say(c,'D’accord, '+fmt(p)+' francs.','m');
    if(p<=c.offer){board(c,p);return;}
    if(p<=c.max){const gap=(p-c.offer)/Math.max(50,c.max-c.offer),prob=clamp((1-gap*.6)*(c.pers==='genereux'?1.1:c.pers==='difficile'?.8:1),.15,.95);
      if(Math.random()<prob){board(c,p);return;}
      c.offer=Math.min(c.max,Math.ceil((c.offer+p)/100)*50);c.pat--;if(c.pat<=0){leaveClient(c,'Bon, laisse tomber. Je prends un autre zem.');return;}
      say(c,'Fais-moi '+fmt(c.offer)+' francs et on part.');}
    else{c.pat-=c.pers==='difficile'?2:1;if(c.pat<=0){leaveClient(c,'C’est trop cher ! Je prends un autre zem.');return;}say(c,pick(['Ah non, c’est trop cher !','Tu exagères, mon frère…','Non non, baisse un peu !']));}
    renderDlg();return;}
  if(n===3){say(c,'Tu peux ajouter un peu ?','m');if(c.pat<=1&&Math.random()<.5){leaveClient(c,'Tu me fais perdre du temps. Au revoir !');return;}c.pat--;
    const room=c.max-c.offer;
    if(room<=0||Math.random()<(c.pers==='difficile'?.5:.2))say(c,'Non, c’est mon dernier prix.');
    else{c.offer=Math.min(c.max,Math.ceil((c.offer+room*R(.3,.7))/50)*50);if(dlg.counter<=c.offer)dlg.counter=c.offer+50;say(c,'Bon… '+fmt(c.offer)+' francs, c’est mon dernier prix.');}
    renderDlg();return;}
  if(n===4){say(c,'Non merci, bonne journée.','m');leaveClient(c,pick(['D’accord, à la prochaine.','Pas de problème, mon frère.']));}}
$('n1').addEventListener('click',()=>dlgChoice(1));$('n2').addEventListener('click',()=>dlgChoice(2));$('n3').addEventListener('click',()=>dlgChoice(3));$('n4').addEventListener('click',()=>dlgChoice(4));
$('nm').addEventListener('click',()=>dlgStep(-50));$('np2').addEventListener('click',()=>dlgStep(50));
/* embarquement */
function board(c,price){const dest=c.dest;trip={dest,fare:price,from:districtName(c.x,c.z),t:0,dist:0};P.stars=5;P.lock=1.4;mountAnim={t:0,H:c.H,from:{x:c.x,z:c.z}};
  const i=clients.indexOf(c);if(i>=0)clients.splice(i,1);pickup=null;closeDlg();
  beacon.material=beaconMat2;beacon.position.set(dest.x,23,dest.z);ring.position.set(dest.x,.5,dest.z);beacon.visible=ring.visible=true;blip(660,.12,0,'triangle',.12);
  toast('Course acceptée : '+dest.n+' · '+fmt(price)+' FCFA','good');speak('D’accord, on y va !',c);}
/* appels téléphoniques : seulement si le joueur est libre, en service, et avec un client réaliste autour de lui */
function phoneSpawn(){for(let i=0;i<20;i++){const a=Math.random()*6.28,dd=R(90,230),pos=roadside(clamp(P.x+Math.sin(a)*dd,-250,250),clamp(P.z+Math.cos(a)*dd,-250,250));if(Math.hypot(pos.x-P.x,pos.z-P.z)<70)continue;
  let dest,k=0;do{dest=pick(DEST);k++;}while(Math.hypot(dest.x-pos.x,dest.z-pos.z)<90&&k<30);
  const price=roundH(fareFor(pos,dest)*R(.9,1.25));phoneReq={pos,dest,price,from:districtName(pos.x,pos.z),exp:22};
  $('pt').innerHTML='<b>Nouvelle demande de course</b><br>Départ : '+phoneReq.from+'<br>Destination : '+dest.n+'<br>Prix proposé : <b>'+fmt(price)+' FCFA</b>';$('phone').style.display='block';
  for(let j=0;j<3;j++)blip(1200,.12,j*.25,'square',.08);return;}}
function phoneChoice(ok){if(!phoneReq)return;const r=phoneReq;phoneReq=null;$('phone').style.display='none';phoneT=R(70,130);if(!ok)return;
  const H=randHuman(pick(manKinds));H.g.position.set(r.pos.x,.3,r.pos.z);H.g.rotation.y=Math.atan2(r.pos.fx,r.pos.fz);scene.add(H.g);
  pickup={x:r.pos.x,z:r.pos.z,H,dest:r.dest,price:r.price,fx:r.pos.fx,fz:r.pos.fz,t:0,pitch:1,rate:1};
  beacon.material=beaconMat;beacon.position.set(r.pos.x,23,r.pos.z);ring.position.set(r.pos.x,.5,r.pos.z);beacon.visible=ring.visible=true;toast('Demande acceptée : rejoins le client (balise jaune)','good');}
$('p1').addEventListener('click',()=>phoneChoice(true));$('p2').addEventListener('click',()=>phoneChoice(false));
/* boucle des clients : renvoie un message d'aide */
function updateClients(dt,t,sp){let hint='';
  if(trip&&phoneReq){phoneReq=null;$('phone').style.display='none';}
  if(dlg){P.lock=Math.max(P.lock,.4);if(dlg.closing>0){dlg.closing-=dt;if(dlg.closing<=0)closeDlg();}
    else{dlg.t-=dt;const dd=Math.hypot(dlg.c.x-P.x,dlg.c.z-P.z);if(dlg.t<=0){leaveClient(dlg.c,'Je n’ai plus le temps, je prends un autre zem !');}else if(dd>16||P.crash)closeDlg();}}
  spawnT-=dt;if(!trip&&clients.length<(mobile?5:7)&&spawnT<=0){spawnT=R(3,9);spawnClient();}
  let nearest=null,nd=1e9;
  for(let i=clients.length-1;i>=0;i--){const c=clients[i],d=Math.hypot(c.x-P.x,c.z-P.z);c.life-=dt;
    if((c.life<=0||d>330)&&!(dlg&&dlg.c===c&&!c.leaving)){removeClient(i);continue;}
    c.H.g.visible=d<125;if(!c.H.g.visible)continue;
    if(c.leaving){const tx=-c.fz,tz=c.fx;c.x+=tx*1.3*dt;c.z+=tz*1.3*dt;c.H.g.position.set(c.x,.3,c.z);c.H.g.rotation.y=Math.atan2(tx,tz);walkPose(c.H,t*6,.5,.8);continue;}
    walkPose(c.H,0,0,0);
    if(!trip&&d<55){if(d<40)c.H.g.rotation.y=Math.atan2(P.x-c.x,P.z-c.z);
      armTo(c.H,0,-.3,1.95+Math.sin(t*6+c.callT)*.1,.15);armTo(c.H,1,.35,1.35+Math.sin(t*3+c.callT)*.05,.45);
      if(d<nd){nd=d;nearest=c;}
      if(!c.called&&d<30&&!dlg){c.called=true;speak(c.call,c);}
      if(!dlg&&!mountAnim&&sp<2.4&&d<9&&!P.crash&&P.fuel>0)openDlg(c);}}
  if(nearest&&!dlg){setBubble(nearest.call);bubble.position.set(nearest.x,2.9,nearest.z);bubble.visible=true;if(nd<22&&sp>=2.4&&nd<14)hint='Un client t’appelle : arrête-toi à côté pour discuter';}else bubble.visible=false;
  /* client d'une demande téléphonique */
  if(pickup){pickup.t+=dt;const d=Math.hypot(pickup.x-P.x,pickup.z-P.z);walkPose(pickup.H,0,0,0);armTo(pickup.H,0,-.3,1.95+Math.sin(t*6)*.08,.15);if(d<40)pickup.H.g.rotation.y=Math.atan2(P.x-pickup.x,P.z-pickup.z);
    if(d<9&&!trip){if(sp<2.4&&!P.crash)board(pickup,pickup.price);else hint='Ralentis pour prendre le client';}
    else if(pickup.t>200&&d>40){scene.remove(pickup.H.g);pickup=null;beacon.visible=ring.visible=false;toast('Le client a pris un autre zem','bad');}}
  /* demandes par téléphone */
  if(phoneReq){phoneReq.exp-=dt;if(phoneReq.exp<=0){phoneReq=null;$('phone').style.display='none';phoneT=R(50,90);}}
  // Les courses proviennent exclusivement des clients visibles et proches sur le bord de la route.
  return hint;}
/* journal et sauvegarde */
const fmtH=h=>{const a=Math.floor(h),m=Math.floor((h-a)*60);return(a<10?'0':'')+a+':'+(m<10?'0':'')+m;};
function renderHist(){const L=P.hist.slice(0,8).map(r=>'<li><b>'+fmt(r.price)+' FCFA</b> · '+r.from+' → '+r.to+' · '+r.dist+' m · '+Math.max(1,Math.round(r.secs/6)/10)+' min · '+r.hr+'</li>').join('');
  $('ht').innerHTML='<h3>Journal · Jour '+P.day+'</h3><p>Aujourd’hui : <b>'+P.stat.trips+'</b> courses, <b>'+fmt(P.stat.earn)+' FCFA</b></p><p>Total gagné : <b>'+fmt(P.total)+' FCFA</b> · Dépenses (essence, soins, amendes) : <b>'+fmt(P.spent)+' FCFA</b></p><ul>'+(L||'<li>Aucune course pour l’instant.</li>')+'</ul>';}
function toggleHist(){const h=$('hist');if(h.style.display==='block'){h.style.display='none';return;}renderHist();h.style.display='block';}
$('histClose').addEventListener('click',toggleHist);$('hist').addEventListener('click',e=>{if(e.target===$('hist'))toggleHist();});$('ht').addEventListener('click',e=>e.stopPropagation());document.querySelector('.wallet').addEventListener('click',()=>{if(running&&!paused)toggleHist();});
const SAVE='cotonouLiveSave1';
function save(){try{localStorage.setItem(SAVE,JSON.stringify({money:P.money,hp:P.hp,fuel:P.fuel,day:P.day,stat:P.stat,total:P.total,spent:P.spent,hist:P.hist,dIdx:dIdx}));}catch(e){}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');if(!s||typeof s.money!=='number')return;P.money=s.money;P.hp=s.hp;P.fuel=clamp(s.fuel,0,100);P.day=s.day||1;P.stat=s.stat||P.stat;P.total=s.total||0;P.spent=s.spent||0;P.hist=Array.isArray(s.hist)?s.hist.slice(0,30):[];dIdx=s.dIdx||0;}catch(e){}}
function newDay(){P.day++;P.stat={trips:0,earn:0};dIdx=0;toast('Nouvelle journée ! Jour '+P.day,'info');save();}
const DAILY=[{t:'Faire 3 courses',k:'trips',n:3,r:2000},{t:'Gagner 6 000 FCFA',k:'earn',n:6000,r:2500},{t:'Faire 6 courses',k:'trips',n:6,r:5000}];let dIdx=0;
function dailyCheck(){const d=DAILY[dIdx];if(d&&P.stat[d.k]>=d.n){addMoney(d.r);toast('Objectif du jour accompli : +'+fmt(d.r)+' FCFA','good');dIdx++;}}
function districtName(px=P.x,pz=P.z){let b=null,bd=55;for(const l of LM){const d=Math.hypot(l.x-px,l.z-pz);if(d<bd){bd=d;b=l.n;}}if(b)return b;if(pz<-215)return 'Boulevard de la Marina';return px<-180?'Fidjrossè':px<-60?'Cadjèhoun':px<60?'Ganhi':'Akpakpa';}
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
  hint=updateClients(dt,t,sp)||hint;
  if(trip){trip.t+=dt;trip.dist+=Math.hypot(P.x-lx0,P.z-lz0);}lx0=P.x;lz0=P.z;
  if(!trip){
  }else if(!mountAnim){
    const d=Math.hypot(trip.dest.x-P.x,trip.dest.z-P.z);
    if(d<10){hint=sp<2.4?'':'Ralentis pour déposer le client';
      if(sp<2.4&&bike.pass){const tip=Math.max(0,Math.round(trip.fare*(P.stars-3)*.15/50)*50);addMoney(trip.fare+tip);P.stat.trips++;P.stat.earn+=trip.fare+tip;P.total+=trip.fare+tip;P.hist.unshift({from:trip.from,to:trip.dest.n,price:trip.fare+tip,dist:Math.round(trip.dist),secs:Math.round(trip.t),hr:fmtH(gameHour)});if(P.hist.length>30)P.hist.length=30;speak('Merci, mon frère !',{pitch:1,rate:1});save();cash();toast('Course payée : +'+fmt(trip.fare)+' FCFA'+(tip?'  + pourboire '+fmt(tip):''),'good');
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
  else{mt.textContent='Libre';md.textContent=pickup?'Rejoins le client (balise jaune)':'Cherche les mains levées (points jaunes)';mfare.textContent='';}
  if(tgt){const dist=Math.hypot(tgt.x-P.x,tgt.z-P.z);mdist.textContent=Math.round(dist)+' m';arrow.style.transform='rotate('+(-(Math.atan2(tgt.x-P.x,tgt.z-P.z)-P.th))+'rad)';}
}

/* zémidjans à l'arrêt aux carrefours */
for(const [cx,cz,sx,sz] of [[0,0,1,-1],[-90,90,1,1],[90,90,-1,-1],[180,0,-1,1],[-180,-90,1,1]]){
  try{const mb=buildMoto({color:pick([0x151515,0xc8161d,0x1d3a6a]),human:{skin:pick(SKINS),top:0xf2c200,bottom:0x384a68,shoes:0x222222,helmet:null,hair:'short'}});
  const x=cx+sx*11.5,z=cz+sz*11.5;mb.g.position.set(x,.3,z);mb.g.rotation.y=Math.atan2(-sx,0)+rng()*.6;scene.add(mb.g);updateBike(mb,{lean:.12,steer:.1,cF:.02,cR:.02,wr:0});addCirc(x,z,1.1);
  const f=randHuman('man');f.g.position.set(x+sx*1.6,.3,z-sz*1.4);f.g.rotation.y=Math.atan2(-sx,sz);scene.add(f.g);walkPose(f,0,0,0);}catch(e){__err('zem a l arret : '+e.message+' '+String(e.stack||'').split('\n')[1]);}}

/* élèves en uniforme et motos garées dans la cour de l'école */
const pupils=[];
try{const SC=SCHOOLC;for(let i=0;i<10;i++)try{const sk=pick(SKINS),girl=i%2===0,H=makeHuman(girl?{skin:sk,top:0xc9a46a,bottom:0xc9a46a,hair:'wrap',wrapC:0xf2f2f2,shoes:0x2a2a2a}:{skin:sk,top:0xc9a46a,bottom:0xb08c58,hair:'short',shoes:0x2a2a2a});
  H.g.scale.setScalar(R(.8,.9));scene.add(H.g);pupils.push({H,x:SC.x+R(-30,6),z:SC.z+R(-28,28),dx:Math.random()<.5?-1:1,dz:Math.random()<.5?-1:1,ax:Math.random()<.5,sp:R(.6,1.3),idle:Math.random()<.35,ph:rng()*6,x0:SC.x-32,x1:SC.x+4,z0:SC.z-30,z1:SC.z+30});}catch(e){__err('eleve : '+e.message);}
  for(const [mx,mz,r] of [[SC.x+12,SC.z+20,.5],[SC.x+14.4,SC.z+21,-.3]])try{const m=buildMoto({color:pick([0x1d3a6a,0x8a1c1c,0xd8d8d8]),rider:false});m.g.position.set(mx,.3,mz);m.g.rotation.y=Math.PI/2+r;scene.add(m.g);updateBike(m,{lean:.14,steer:.1,cF:.02,cR:.02,wr:0});addCirc(mx,mz,1);}catch(e){__err('moto cour : '+e.message);}
}catch(e){__err('ecole : '+e.message);}
function updatePupils(dt,t){for(const p of pupils){const d=Math.hypot(p.x-P.x,p.z-P.z);p.H.g.visible=d<130;if(!p.H.g.visible)continue;
  if(p.idle){walkPose(p.H,0,0,0);if(Math.sin(t*.8+p.ph)>.4)armTo(p.H,1,.3,1.3+Math.sin(t*3+p.ph)*.1,.35);}
  else{if(p.ax){p.x+=p.dx*p.sp*dt;if(p.x<p.x0||p.x>p.x1)p.dx=-p.dx;}else{p.z+=p.dz*p.sp*dt;if(p.z<p.z0||p.z>p.z1)p.dz=-p.dz;}
    p.H.g.rotation.y=p.ax?(p.dx>0?Math.PI/2:-Math.PI/2):(p.dz>0?0:Math.PI);walkPose(p.H,t*6*p.sp+p.ph,.5,.8);}
  p.H.g.position.set(p.x,.3,p.z);}}
/* ---- entrées ---- */
addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();togglePause();return;}if(paused)return;keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!running)return;if(e.code==='KeyE'&&(activeFuelStation||P.fuel<=0)&&Math.abs(P.v)<.8)buyFuel();if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='KeyM')toggleMute();if(e.code==='KeyR')resetBike();if(e.code==='KeyJ')toggleHist();if(e.code==='KeyZ'||e.code==='PageUp')zoomT/=1.25;if(e.code==='KeyX'||e.code==='PageDown')zoomT*=1.25;if(e.code==='KeyV')cyclePreset();
  if(dlg){const k=e.code;if(k==='Digit1'||k==='Numpad1')dlgChoice(1);if(k==='Digit2'||k==='Numpad2')dlgChoice(2);if(k==='Digit3'||k==='Numpad3')dlgChoice(3);if(k==='Digit4'||k==='Numpad4')dlgChoice(4);if(k==='Minus'||k==='NumpadSubtract')dlgStep(-50);if(k==='Equal'||k==='NumpadAdd')dlgStep(50);}
  if(phoneReq){if(e.code==='Digit5'||e.code==='Numpad5')phoneChoice(true);if(e.code==='Digit6'||e.code==='Numpad6')phoneChoice(false);}if((e.code==='Space'||e.code==='KeyH')&&!e.repeat)hornOn();});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'||e.code==='KeyH')hornOff();});
[['tl','l'],['tr','r'],['tg','g'],['tb','b'],['th','h']].forEach(([id,k])=>{const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();touch[k]=1;el.classList.add('on');if(k==='h')hornOn();});
  const up=()=>{touch[k]=0;el.classList.remove('on');if(k==='h')hornOff();};['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,up));});
{const gc2=document.createElement('canvas');gc2.width=gc2.height=128;const g2=gc2.getContext('2d'),id=g2.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}g2.putImageData(id,0,0);$('grain').style.backgroundImage='url('+gc2.toDataURL()+')';}

/* ---- boucle ---- */
let camPos=V(0,3,0),camLook=V(0,1,0),orbit=0,last=performance.now(),tAbs=0,first=true,shake=0,gameHour=9.5,night=0,envH=-99,fpsAvg=16,lowT=0,tmpC=new T.Color();
const RN=mobile?450:1000,rdx=new Float32Array(RN),rdy=new Float32Array(RN),rdz=new Float32Array(RN);
for(let i=0;i<RN;i++){rdx[i]=(Math.random()-.5)*34;rdy[i]=Math.random()*22-2;rdz[i]=(Math.random()-.5)*34;}
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(RN*6),3));
const rainMat=new T.LineBasicMaterial({color:0xcfd8e0,transparent:true,opacity:.3,depthWrite:false,fog:false});
const rainLines=new T.LineSegments(rainGeo,rainMat);rainLines.frustumCulled=false;rainLines.visible=false;scene.add(rainLines);
function applyQuality(){const mobileNow=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||Math.min(innerWidth,innerHeight)<600;qualityMaxScale=quality===0 ? .68 : (mobileNow ? .9 : 1);qualityMinScale=quality===0 ? .48 : (quality===1 ? .58 : .66);resScale=quality===0 ? .62 : (quality===1 ? .82 : 1);perfLowT=perfHighT=0;sunL.castShadow=quality>0;const sm=quality===0?512:(quality===1?1024:(mobileNow?1536:2048));sunL.shadow.mapSize.set(sm,sm);sunL.shadow.camera.updateProjectionMatrix();sunL.shadow.needsUpdate=true;resize();document.querySelectorAll('#q button').forEach(b=>b.classList.toggle('on',+b.dataset.q===quality));}
document.querySelectorAll('#q button').forEach(b=>b.addEventListener('click',()=>{quality=+b.dataset.q;applyQuality();}));applyQuality();
/* ---- mode paysage : pivote l'écran si le téléphone est tenu en portrait ---- */
let rotMode=false;const isTouch=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);
function applyLayout(){const W=innerWidth,H=innerHeight,portrait=H>W*1.02;rotMode=portrait;stage.classList.toggle('touch',isTouch);
  if(portrait){stage.classList.add('rot');stage.style.width=H+'px';stage.style.height=W+'px';stage.style.transform='translateX('+W+'px) rotate(90deg)';}
  else{stage.classList.remove('rot');stage.style.width='';stage.style.height='';stage.style.transform='';}
  stage.classList.toggle('compact',(portrait?W:H)<=560);resize();}
addEventListener('resize',applyLayout);addEventListener('orientationchange',()=>setTimeout(applyLayout,150));applyLayout();
function tryLandscape(){try{const el=document.documentElement,p=el.requestFullscreen?el.requestFullscreen():null;Promise.resolve(p).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{});}catch(e){}}
/* joystick gauche = direction */
{const joy=$('joy'),knob=$('knob');let jid=null;
  const mv=e=>{const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),lx=rotMode?dy:dx,Rr=r.width/2-10;let a=clamp(lx/Rr,-1,1);if(Math.abs(a)<.1)a=0;touch.ax=a;knob.style.transform='translateX('+(a*Rr*.75)+'px)';};
  joy.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;try{joy.setPointerCapture(jid);}catch(x){}mv(e);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e);});
  const up=e=>{if(e.pointerId!==jid)return;jid=null;touch.ax=0;knob.style.transform='';};['pointerup','pointercancel'].forEach(n=>joy.addEventListener(n,up));}
/* zoom : molette, pincement à deux doigts, double tap, boutons + / − */
{const hb=$('hbtn');if(hb)hb.addEventListener('click',e=>{e.stopPropagation();if(running)toggleHist();});}
stage.addEventListener('wheel',e=>{if(!running)return;e.preventDefault();zoomT*=Math.exp(e.deltaY*.0012);},{passive:false});
{const pts=new Map();let lastD=0,lastTap=0;
  canvas.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const a=[...pts.values()];lastD=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}
    if(pts.size===1&&running){const n=performance.now();if(n-lastTap<320)cyclePreset();lastTap=n;}});
  canvas.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(lastD>0&&d>0&&running)zoomT*=lastD/d;lastD=d;}});
  const up=e=>{pts.delete(e.pointerId);lastD=0;};['pointerup','pointercancel','pointerleave'].forEach(n=>canvas.addEventListener(n,up));}
[['zi',-1],['zo',1]].forEach(([id,dir])=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();zoomDir=dir;el.classList.add('on');});
  const up=()=>{if(zoomDir===dir)zoomDir=0;el.classList.remove('on');};['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,up));});
/* bouton d'interaction */
{const ta=$('ta');ta.addEventListener('pointerdown',e=>{e.preventDefault();if(!running)return;if(phoneReq)phoneChoice(true);else if(dlg)dlgChoice(1);else camMode=(camMode+1)%3;});}
const FM=[bike.rider];
function sf(f){try{f();}catch(e){__err('boucle : '+e.message+' '+String(e.stack||'').split('\n')[1]);}}
function frame(now){requestAnimationFrame(frame);try{frame0(now);}catch(e){__err('frame : '+e.message+' '+String(e.stack||'').split('\n')[1]);}}
function frame0(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;if(paused){renderer.render(scene,camera);return;}tAbs+=dt;
  fpsAvg=lerp(fpsAvg,dt*1000,.035);
  if(fpsAvg>34){perfLowT+=dt;perfHighT=0;if(perfLowT>=2.5&&resScale>qualityMinScale){resScale=Math.max(qualityMinScale,resScale-.06);resize();perfLowT=0;}}
  else if(fpsAvg<19){perfHighT+=dt;perfLowT=0;if(perfHighT>=5&&resScale<qualityMaxScale){resScale=Math.min(qualityMaxScale,resScale+.035);resize();perfHighT=0;}}
  else{perfLowT=Math.max(0,perfLowT-dt*.5);perfHighT=Math.max(0,perfHighT-dt*.5);}
  if(running){gameHour=(gameHour+dt/1200)%24;lightPhase+=dt;}else gameHour=(gameHour+dt/600)%24;
  if(running){wxT-=dt;if(wxT<=0){rainT=rainT>0?0:(Math.random()<.5?R(.6,1):0);wxT=R(70,150);if(rainT>0)toast('La pluie arrive sur Cotonou','info');}
    evT-=dt;if(evT<=0&&!P.crash&&!dlg){evT=R(70,130);randomEvent();}if(jamT>0){jamT-=dt;if(jamT<=0)jam=1;}}
  if(gameHour<prevHr-12)newDay();prevHr=gameHour;saveT-=dt;if(running&&saveT<=0){saveT=8;save();}
  rain+=(rainT-rain)*Math.min(1,dt*.3);wet+=((rain>.15?1:0)-wet)*Math.min(1,dt*(rain>.15?.1:.03));
  const k=mixKey(gameHour);night=k.n;
  const a=(gameHour-6)/12*Math.PI,sd=V(Math.cos(a),Math.sin(a)*.55,-.25).normalize(),md2=sd.y>-.02?sd.clone():V(-sd.x,-sd.y,sd.z).normalize();
  if(Math.abs(gameHour-envH)>.35||envH<-50){envH=gameHour;updateEnv(k,sd);const ei=lerp(.75,.2,night);for(const m of stdAll)m.envMapIntensity=ei;}
  skyMat.uniforms.top.value.copy(k.top);skyMat.uniforms.bot.value.copy(k.hor);skyMat.uniforms.sunDir.value.copy(sd);skyMat.uniforms.sunCol.value.copy(k.sc);skyMat.uniforms.time.value=tAbs;skyMat.uniforms.cover.value=Math.min(1,.42+rain*.4-night*.3);roadMat.color.setRGB(1-.4*wet,1-.4*wet,1-.4*wet);scene.fog.near=58-25*rain;scene.fog.far=(660-260*rain)*(1-.3*night);
  scene.fog.color.copy(k.hor).convertSRGBToLinear();renderer.toneMappingExposure=1.08-.08*night;
  hemi.color.copy(k.hs).convertSRGBToLinear();hemi.groundColor.copy(k.hg).convertSRGBToLinear();hemi.intensity=k.hi*1.1*(1-.3*rain);
  sunL.color.copy(k.sc).convertSRGBToLinear();sunL.intensity=k.si*1.9*(1-.65*rain);
  sunL.position.set(P.x+md2.x*150,Math.max(30,md2.y*150+30),P.z+md2.z*150);sunL.target.position.set(P.x,0,P.z);
  sky.position.copy(camera.position);stars.position.copy(camera.position);
  sunSpr.position.copy(camera.position).addScaledVector(sd,520);sunSpr.visible=sd.y>-.12;
  const mv=V(-sd.x,-sd.y,sd.z).normalize();moonSpr.position.copy(camera.position).addScaledVector(mv,520);moonSpr.visible=mv.y>0;
  starMat.opacity=clamp((night-.5)*2,0,1);
  tmpC.setRGB(1,.78,.42).multiplyScalar(night*.9);for(const m of upperMats)m.emissive.copy(tmpC);
  lampMat.color.setRGB(lerp(.42,.92,night),lerp(.4,.72,night),lerp(.36,.48,night));lampMat.emissive.setRGB(1,.62,.28);lampMat.emissiveIntensity=night*2.4;lampGlow.material.opacity=clamp(night*1.35,0,.95);headlamp.intensity=night*17;beamMat.opacity=clamp(night*1.4,0,1)*.25;beamMat.visible=beamMat.opacity>.03;poolMat.opacity=clamp(night*1.35,0,1)*.58;poolMat.visible=poolMat.opacity>.03;
  streetLightTick-=dt;if(streetLightTick<=0){streetLightTick=.35;const nearest=[];for(const lp of lampPos){const dx=lp[0]-P.x,dz=lp[1]-P.z,d2=dx*dx+dz*dz;if(d2>34*34)continue;let at=nearest.length;while(at>0&&nearest[at-1].d2>d2)at--;if(at<streetLights.length){nearest.splice(at,0,{lp,d2});if(nearest.length>streetLights.length)nearest.pop();}}for(let i=0;i<streetLights.length;i++){const l=streetLights[i],n=nearest[i];l.visible=!!n;if(n)l.position.set(n.lp[0]+n.lp[2]*1.1,8.7,n.lp[1]+n.lp[3]*1.1);}}
  for(const l of streetLights)l.intensity=night*1.65;
  seaTex.offset.y-=dt*.012;seaTex.offset.x+=dt*.004;if(window.__star)window.__star.rotation.y+=dt;
  sf(updateTL);sf(()=>updateCops(tAbs));sf(()=>updatePeds(dt,tAbs));sf(()=>updateCurbWaiters(dt,tAbs));sf(()=>updatePupils(dt,tAbs));if(window.__flag)window.__flag.rotation.y=Math.sin(tAbs*1.7)*.35;
  if(running){sf(()=>updatePlayer(dt));sf(()=>updateMission(dt,tAbs));}
  sf(()=>updateAI(dt,tAbs));sf(()=>updateParts(dt));
  /* moto du joueur */
  bike.g.position.set(P.x,P.y,P.z);bike.g.rotation.y=P.th;
  sf(()=>updateBike(bike,{lean:P.lean,pitch:P.pitch,steer:P.vis,cF:P.cF,cR:P.cR,wr:P.wr,thr:P.thr,brk:P.brk,dt,ik:!P.crash}));
  shadowBlob.position.set(P.x,P.y+.04,P.z);shadowBlob.rotation.y=P.th;
  {const ha=P.th-P.vis;
   /* La source lumineuse est attachée à l'optique de la fourche, pas au centre de la moto. */
   const lp=bike.front.localToWorld(V(0,.03,.28));
   const ld=bike.front.localToWorld(V(0,.03,1)).sub(lp).normalize();
   headlamp.position.copy(lp);headlamp.target.position.copy(lp).addScaledVector(ld,24);
   beamP.position.set(P.x,P.y+.08,P.z);beamP.rotation.y=ha;beamP.visible=!P.crash;}
  if(beacon.visible){beacon.rotation.y+=dt;const s=1+Math.sin(tAbs*3)*.06;beacon.scale.set(s,1,s);ring.scale.set(s,1,s);}
  /* caméra */
  const f=V(Math.sin(P.th),0,Math.cos(P.th));let want,look,fov=56+Math.min(Math.abs(P.v),22)*.5;
  const fp=running&&camMode===2&&!P.crash;bike.rider.headG.visible=!fp;
  if(!running){orbit+=dt*.18;const ang=P.th+Math.PI-.5+Math.sin(orbit)*.9;want=V(P.x+Math.sin(ang)*6.5,2+Math.sin(orbit*1.3)*.4,P.z+Math.cos(ang)*6.5);look=V(P.x,1.1,P.z);}
  else if(fp){bike.g.updateMatrixWorld(true);want=bike.rider.headG.localToWorld(V(0,.77,.09));look=want.clone().addScaledVector(f,10);look.y-=.5-(Math.random()-.5)*.01*Math.min(Math.abs(P.v)/10,1);fov=66+Math.min(Math.abs(P.v),22)*.6;}
  else{if(zoomDir)zoomT*=Math.exp(zoomDir*dt*.9);zoomT=clamp(zoomT,.55,4.5);zoom+=(zoomT-zoom)*(1-Math.exp(-dt*6));const zf=zoom,sp2=Math.abs(P.v),dist=[7.6,14][camMode]*zf+sp2*.08*Math.min(zf,1.5),hgt=[2.8,8][camMode]*(.55+.45*zf)+Math.max(0,zf-1)*(camMode===0?2.2:3)+(sp2>12?.2:0);
    want=V(P.x-f.x*dist,P.y+hgt,P.z-f.z*dist);look=V(P.x+f.x*(camMode===1?6:7.5),P.y+1.2+(zf-1)*.5,P.z+f.z*(camMode===1?6:7.5));
    if(want.y<9){const dx=want.x-P.x,dz=want.z-P.z;let tp=1;for(let sc=1;sc>=.25;sc-=.15){const x=P.x+dx*sc,z=P.z+dz*sc;let hit=false;for(const c of nearCols(colB,x,z)){if(x>c.x0-.25&&x<c.x1+.25&&z>c.z0-.25&&z<c.z1+.25){hit=true;break;}}if(!hit)for(const c of nearCols(treeB,x,z)){if(Math.hypot(x-c.x,z-c.z)<c.r+.4){hit=true;break;}}tp=sc;if(!hit)break;}want.x=P.x+dx*tp;want.z=P.z+dz*tp;want.y=Math.max(want.y,P.y+1.1);}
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
    const fuelPct=Math.round(P.fuel),fuelCard=$('fuelCard');$('fuelValue').textContent=fuelPct+'%';$('fuelFill').style.width=fuelPct+'%';fuelCard.className='card'+(P.fuel<20?' low':'');
    activeFuelStation=nearbyFuelStation();const fuelPrompt=$('fuelPrompt'),stopped=Math.abs(P.v)<.8,emergency=P.fuel<=0&&!activeFuelStation;
    if(stopped&&(activeFuelStation||emergency)){fuelPrompt.classList.add('show');
      if(emergency){const cost=500;$('fuelPromptText').textContent='Panne sèche · Dépannage disponible partout · +25 % · Solde : '+fmt(P.money)+' FCFA';$('fuelBuy').textContent='Acheter 25 % · '+fmt(cost)+' FCFA';$('fuelBuy').disabled=P.money<cost;}
      else{const cost=Math.ceil((100-P.fuel)*15/50)*50;$('fuelPromptText').textContent='Plein : '+fmt(cost)+' FCFA · Solde : '+fmt(P.money)+' FCFA · Touche E';$('fuelBuy').textContent=P.fuel>99?'Réservoir plein':'Faire le plein · '+fmt(cost)+' FCFA';$('fuelBuy').disabled=P.fuel>99||P.money<cost;}
    }else fuelPrompt.classList.remove('show');
    const hh=Math.floor(gameHour),mm=Math.floor((gameHour-hh)*60);hudClock.textContent=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
    $('dist').textContent='Jour '+P.day+' · '+districtName()+(rain>.15?' · pluie':'');const ce=$('cond');ce.innerHTML='Moto : <b>'+Math.round(P.hp)+' %</b>'+(P.hp<40?' · à réparer':'');ce.className=P.hp<40?'sub low':'sub';
    const dd=DAILY[dIdx];$('daily').innerHTML=dd?'Objectif : <b>'+dd.t+'</b> ('+Math.min(P.stat[dd.k],dd.n)+'/'+dd.n+')':'Objectifs du jour terminés';
    $('ta').textContent=phoneReq?'ACCEPTER':dlg?'OK':'CAM';
    drawGauge();drawMini();
    if(ac&&eng){const n2=ac.currentTime,sp4=Math.abs(P.v),fr=(P.rpm/60)*.5;
      eng.o.frequency.setTargetAtTime(fr,n2,.04);eng.o2.frequency.setTargetAtTime(fr*.5,n2,.04);eng.f.frequency.setTargetAtTime(300+P.rpm*.28,n2,.06);
      eng.g.gain.setTargetAtTime((P.fuel>0&&!P.crash?.035+P.thr*.03+(P.rpm>7000?Math.random()*.012:0):0),n2,.05);
      windN.g.gain.setTargetAtTime(Math.min(.05,sp4*.0028)+rain*.04,n2,.15);windN.f.frequency.setTargetAtTime(500+sp4*60,n2,.2);}
  }
}
function start(){
  $('title').classList.add('hide');$('hud').hidden=false;running=true;setPaused(false);closeSettings();tryLandscape();initAudio();if(ac&&ac.state==='suspended')ac.resume();gameHour=9.5;prevHr=9.5;
  toast('Bienvenue à Cotonou ! Trouve ton premier client.','');
  if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)$('touch').style.display='block';}
$('go').addEventListener('click',start);
$('go').addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();start();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const kk in keys)keys[kk]=false;hornOff();}});
loadSave();
updateBike(bike,{lean:0,steer:0,cF:.03,cR:.03,wr:0});
updateTL();$('load').style.display='none';requestAnimationFrame(frame);
})();
</script>
