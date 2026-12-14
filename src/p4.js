
/* =================== MODÈLES =================== */
lm.textContent='Motos, voitures et habitants';
const LIMBG=new T.CylinderGeometry(1,.82,1,8);
const _d=new T.Vector3(),_u=new T.Vector3(0,1,0),_dn=new T.Vector3(),_pl=new T.Vector3();
function limbMesh(mat){const m=new T.Mesh(LIMBG,mat);m.castShadow=true;return m;}
function setLimb(m,a,b,r){_d.subVectors(a,b);const len=_d.length()||.001;m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_u,_d.multiplyScalar(1/len));m.scale.set(r,len,r);}
function ik(a,l1,l2,t,pole,elbow,hand){_dn.subVectors(t,a);let Ld=_dn.length();const mx=(l1+l2)*.998,mn=Math.abs(l1-l2)*1.02+.001;Ld=clamp(Ld,mn,mx);_dn.normalize();
  const cosA=(l1*l1+Ld*Ld-l2*l2)/(2*l1*Ld),sinA=Math.sqrt(Math.max(0,1-cosA*cosA));
  _pl.copy(pole);_pl.addScaledVector(_dn,-_pl.dot(_dn));if(_pl.lengthSq()<1e-6)_pl.set(0,0,1);_pl.normalize();
  elbow.copy(a).addScaledVector(_dn,l1*cosA).addScaledVector(_pl,l1*sinA);hand.copy(a).addScaledVector(_dn,Ld);}
const camoTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#34506e';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle=pick(['#27405a','#4a6a8a','#1e3248','#5d7a98']);g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,8+Math.random()*26,6+Math.random()*16,Math.random()*3,0,7);g.fill();}noise(g,w,h,1500,.03,.1,1.5);});
const SKINS=[0x5b3a29,0x4a2f21,0x6b4630,0x3b2418,0x7a523a];
const WAXM=WAX.map(t=>new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.018,roughness:.9,metalness:0,side:T.DoubleSide}));
const HANDG=(()=>{const L=[],add=(w,h,d,x,y,z,rz)=>{const g=new T.BoxGeometry(w,h,d);if(rz)g.rotateZ(rz);g.translate(x,y,z);L.push(g);};
  add(.07,.085,.03,0,-.045,0);for(let f=0;f<4;f++)add(.014,.05,.016,-.025+f*.0167,-.115,0);add(.016,.045,.016,.045,-.06,.01,.5);return mergeGeos(L);})();
function makeHuman(o){
  const H={g:new T.Group(),o};
  const skinM=S(o.skin,.6,0),hairM=S(o.hairC||0x0a0806,.85,0),darkM=S(0x050505,.4,0),topM=o.topMat||S(o.top,.85,0),botM=S(o.bottom,.85,0),shoeM=S(o.shoes||0x1c1c1c,.7,0);
  const B0=new Batch();B0.add(BG(.31,.2,.2),botM,0,.93,0);B0.build(H.g);
  H.torsoG=new T.Group();H.torsoG.position.set(0,.93,0);H.g.add(H.torsoG);
  const BT=new Batch(),tg=new T.CylinderGeometry(.165,.145,.55,12);tg.scale(1.2,1,.78);BT.add(tg,topM,0,.30,0);
  BT.add(SG(.07,8,6),o.sleeve===false?skinM:topM,-.205,.55,0);BT.add(SG(.07,8,6),o.sleeve===false?skinM:topM,.205,.55,0);BT.add(CG(.045,.05,.1,8),skinM,0,.62,0);BT.build(H.torsoG);
  H.headG=new T.Group();H.torsoG.add(H.headG);
  const BH2=new Batch(),hg=new T.SphereGeometry(1,14,12);hg.scale(.095,.12,.105);BH2.add(hg,skinM,0,.76,0);BH2.add(BG(.026,.04,.036),skinM,0,.745,.103);
  BH2.add(SG(.022,6,5),skinM,-.098,.76,0);BH2.add(SG(.022,6,5),skinM,.098,.76,0);BH2.add(SG(.011,6,5),darkM,-.038,.78,.093);BH2.add(SG(.011,6,5),darkM,.038,.78,.093);
  const eyeW=S(0xf2efe6,.35,0),iris=S(0x1a0d07,.3,0),lipM=S(o.lip||0x4a2420,.55,0);
  for(const sx of [-1,1]){BH2.add(SG(.017,8,6),eyeW,sx*.039,.781,.088);BH2.add(SG(.0095,6,5),iris,sx*.039,.781,.103);BH2.add(BG(.04,.008,.012),hairM,sx*.039,.808,.097,sx*.12);}
  BH2.add(BG(.05,.011,.014),lipM,0,.713,.099);BH2.add(BG(.03,.006,.012),S(0x2a1210,.6,0),0,.704,.098);
  const hair=o.hair||'short';
  if(o.helmet){const hs=new T.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI*.58);hs.scale(.135,.125,.145);BH2.add(hs,S(o.helmet,.25,.2),0,.765,-.005);BH2.add(BG(.2,.02,.05),S(o.helmet,.25,.2),0,.745,.14);}
  else if(hair==='short'){const hs=new T.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI*.55);hs.scale(.1,.105,.112);BH2.add(hs,hairM,0,.775,-.004);}
  else if(hair==='afro'){const hs=new T.SphereGeometry(1,12,10);hs.scale(.125,.12,.13);BH2.add(hs,hairM,0,.8,-.01);}
  else if(hair==='wrap'){const hs=new T.SphereGeometry(1,12,10);hs.scale(.125,.095,.135);BH2.add(hs,S(o.wrapC||0xe8b800,.8,0),0,.83,-.01);const hs2=new T.SphereGeometry(1,12,8,0,Math.PI*2,0,Math.PI*.55);hs2.scale(.1,.1,.11);BH2.add(hs2,hairM,0,.775,-.004);}
  if(o.cap){BH2.add(CG(.1,.105,.07,12),S(o.cap,.8,0),0,.84,0);BH2.add(BG(.14,.015,.09),S(o.cap,.8,0),0,.81,.1);}
  if(o.mask)BH2.add(BG(.15,.075,.05),S(0xf2f2f2,.9,0),0,.725,.098);

  /* détails anatomiques supplémentaires : visage, oreilles et cou */
  const noseG=new T.SphereGeometry(1,12,10);
  noseG.scale(.018,.032,.026);BH2.add(noseG,skinM,0,.752,.112);
  const noseTip=new T.SphereGeometry(1,10,8);
  noseTip.scale(.021,.014,.018);BH2.add(noseTip,skinM,0,.735,.128);
  for(const sx of [-1,1]){
    const ear=new T.SphereGeometry(1,10,8);ear.scale(.018,.031,.014);
    BH2.add(ear,skinM,sx*.108,.755,.005);
    const earInner=new T.SphereGeometry(1,8,6);earInner.scale(.006,.016,.004);
    BH2.add(earInner,lipM,sx*.119,.755,.014);
    const brow=new T.SphereGeometry(1,10,6);brow.scale(.026,.008,.009);
    BH2.add(brow,hairM,sx*.039,.815,.092,sx*-.08);
    const nostril=new T.SphereGeometry(1,8,6);nostril.scale(.004,.003,.003);
    BH2.add(nostril,darkM,sx*.009,.733,.142);
    const catchlight=new T.SphereGeometry(1,6,5);catchlight.scale(.003,.003,.002);
    BH2.add(catchlight,S(0xffffff,.12,0),sx*.036,.785,.112);
  }
  const chin=new T.SphereGeometry(1,10,8);chin.scale(.047,.021,.025);
  BH2.add(chin,skinM,0,.691,.082);
  const neckMesh=new T.Mesh(new T.CylinderGeometry(.037,.043,.105,12),skinM);neckMesh.position.set(0,.635,0);neckMesh.castShadow=true;H.torsoG.add(neckMesh);
  const collarMesh=new T.Mesh(new T.SphereGeometry(1,10,8).scale(.115,.035,.055),topM);collarMesh.position.set(0,.575,.015);H.torsoG.add(collarMesh);

  BH2.build(H.headG);
  if(o.skirt!==undefined){const sk=new T.Mesh(new T.CylinderGeometry(.19,.27,.88,14,1,true),WAXM[o.skirt%4]);sk.position.set(0,.55,0);sk.castShadow=true;H.g.add(sk);}
  if(o.robe){const rb=new T.Mesh(new T.CylinderGeometry(.2,.31,1.15,14,1,true),new T.MeshLambertMaterial({color:col(o.robe),side:T.DoubleSide}));rb.position.set(0,.68,0);rb.castShadow=true;H.g.add(rb);}
  const lowerM=(o.skirt!==undefined||o.robe)?skinM:botM;
  H.th=[limbMesh(botM),limbMesh(botM)];H.sh=[limbMesh(lowerM),limbMesh(lowerM)];H.ua=[limbMesh(o.sleeve===false?skinM:topM),limbMesh(o.sleeve===false?skinM:topM)];H.fa=[limbMesh(skinM),limbMesh(skinM)];
  H.hand=[0,1].map(()=>{const m=new T.Mesh(HANDG,skinM);m.castShadow=false;return m;});H.foot=[0,1].map(()=>{const m=new T.Mesh(BG(.1,.08,.26),shoeM);m.castShadow=true;return m;});
  for(const a of [H.th,H.sh,H.ua,H.fa,H.hand,H.foot])for(const m of a)H.g.add(m);
  return H;}

/* --------- personnages 3D externes (GLB/GLTF) ---------
   Les modèles sont optionnels : les personnages procéduraux restent le fallback.
   Un modèle n'est activé que s'il possède une animation de marche exploitable.
*/
let HUMAN_ASSET_MANIFEST=null,HUMAN_GLTF_LOADER=null;
const HUMAN_GLTF_CACHE=new Map(),HUMAN_GLTF_PENDING=new Map(),HUMAN_ASSET_WAITING=[];
let HUMAN_ASSET_MANIFEST_READY=false;
function initHumanAssetSystem(){
  if(!T.GLTFLoader)return;
  HUMAN_GLTF_LOADER=new T.GLTFLoader();
  fetch('assets/characters/manifest.json').then(r=>{if(!r.ok)throw new Error('manifest HTTP '+r.status);return r.json();})
    .then(data=>{HUMAN_ASSET_MANIFEST=data;HUMAN_ASSET_MANIFEST_READY=true;const queue=HUMAN_ASSET_WAITING.splice(0);queue.forEach(item=>attachHumanAsset(item.H,item.kind));})
    .catch(()=>{HUMAN_ASSET_MANIFEST_READY=true;HUMAN_ASSET_WAITING.length=0;});
}
initHumanAssetSystem();
function humanAssetPath(kind){
  if(!HUMAN_ASSET_MANIFEST||!HUMAN_ASSET_MANIFEST.models)return null;
  const models=HUMAN_ASSET_MANIFEST.models;
  return models[kind]||models.civilian||null;
}
function loadHumanGLTF(path){
  if(HUMAN_GLTF_CACHE.has(path))return Promise.resolve(HUMAN_GLTF_CACHE.get(path));
  if(HUMAN_GLTF_PENDING.has(path))return HUMAN_GLTF_PENDING.get(path);
  const task=new Promise((resolve,reject)=>{
    HUMAN_GLTF_LOADER.load(path,gltf=>{HUMAN_GLTF_CACHE.set(path,gltf);resolve(gltf);},undefined,reject);
  }).finally(()=>HUMAN_GLTF_PENDING.delete(path));
  HUMAN_GLTF_PENDING.set(path,task);return task;
}
function attachHumanAsset(H,kind){
  const required=kind==='zemidjan';
  if(!HUMAN_GLTF_LOADER){if(required){H.g.visible=false;__err('Zemidjan Conduite : GLTFLoader indisponible.');}return;}
  if(!HUMAN_ASSET_MANIFEST_READY){HUMAN_ASSET_WAITING.push({H,kind});return;}
  const path=humanAssetPath(kind);
  if(!path){if(required){H.g.visible=false;__err('Zemidjan Conduite : chemin GLB absent du manifeste.');}return;}
  loadHumanGLTF(path).then(gltf=>{
    if(!T.SkeletonUtils||!T.SkeletonUtils.clone){if(required){H.g.visible=false;__err('Zemidjan Conduite : module SkeletonUtils indisponible.');}return;}
    const model=T.SkeletonUtils.clone(gltf.scene);
    const clips=gltf.animations||[];
    const findClip=pattern=>clips.find(c=>pattern.test(c.name||''));
    const walkClip=findClip(/walk|walking|locomotion|marche/i)||findClip(/run|course/i);
    const idleClip=findClip(/idle|stand|standing|breath|repos|attente/i);
    const rideClip=findClip(/^drive$|ride|riding|driving|motorcycle/i);
    const rideLeftClip=findClip(/drive[_ .-]?left|turn[_ .-]?left/i);
    const rideRightClip=findClip(/drive[_ .-]?right|turn[_ .-]?right/i);
    const accelerateClip=findClip(/accelerat/i);
    const brakeClip=findClip(/brak/i);
    /* Un modèle GLB de conduite peut être statique ou utiliser des noms de clips non standards.\n       Sa présence suffit pour remplacer le personnage provisoire : l'absence d'un clip reconnu\n       ne doit jamais réactiver l'ancien mannequin procédural. */
    const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    if(!Number.isFinite(size.y)||size.y<.2){if(required){H.g.visible=false;__err('Zemidjan Conduite : dimensions GLB invalides ('+size.y+').');}return;}
    const targetHeight=HUMAN_ASSET_MANIFEST.targetHeight||1.72,scale=targetHeight/size.y;
    model.scale.setScalar(scale);
    model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map)m.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());});}}});
    const mixer=new T.AnimationMixer(model),actions={};
    [['walk',walkClip],['idle',idleClip],['ride',rideClip],['rideLeft',rideLeftClip],['rideRight',rideRightClip],['accelerate',accelerateClip],['brake',brakeClip]].forEach(([name,clip])=>{
      if(!clip)return;const action=mixer.clipAction(clip);action.enabled=true;action.setLoop(T.LoopRepeat,Infinity);actions[name]=action;
    });
    const previous=H.g.children.slice();
    previous.forEach(child=>{child.visible=false;});
    H.g.add(model);
    H._humanAsset={model,mixer,actions,current:null,previous,path,sourceHeight:size.y,targetHeight,clips:clips.map(c=>c.name)};
    setHumanAssetMotion(H,'idle');
    if(required){H.g.visible=true;console.info('[COTONOU LiVe] Zemidjan Conduite chargé', {path,height:size.y,targetHeight,clips:H._humanAsset.clips,actions:Object.keys(actions)});}
  }).catch(error=>{
    if(required){H.g.visible=false;__err('Échec de chargement de Zemidjan Conduite ('+path+') : '+error.message);console.error('[COTONOU LiVe] avatar GLB',error);}
  });
}
function setHumanAssetVisibility(H,enabled){const a=H&&H._humanAsset;if(!a)return;a.model.visible=enabled;a.previous.forEach(child=>{child.visible=!enabled;});}
function setHumanAssetMotion(H,motion,deltaTime){
  const a=H&&H._humanAsset;if(!a)return false;
  const mode=typeof motion==='boolean'?(motion?'walk':'idle'):(motion||'idle');
  const riding=mode==='ride'||mode==='rideLeft'||mode==='rideRight'||mode==='accelerate'||mode==='brake';
  const actionName=a.actions[mode]?mode:(mode==='walk'?'run':(riding?'ride':null));
  const next=actionName&&a.actions[actionName];
  /* Le GLB reste toujours visible, même si le modèle ne fournit pas de clip
     de conduite reconnu. On préfère une pose statique du nouveau modèle au
     retour de l'ancien personnage jaune. */
  setHumanAssetVisibility(H,true);
  if(next&&a.current!==actionName){
    const previous=a.actions[a.current];if(previous)previous.fadeOut(.18);
    next.reset().fadeIn(.18).play();a.current=actionName;
  }else if(!next&&a.current){
    const previous=a.actions[a.current];if(previous)previous.fadeOut(.12);a.current=null;
  }
  a.mixer.update(Number.isFinite(deltaTime)?Math.max(0,Math.min(.05,deltaTime)):1/60);
  return true;
}

const hk=V(0,0,0),hn=V(0,0,0),ha=V(0,0,0),hs=V(0,0,0),he=V(0,0,0),hw=V(0,0,0);
function applyLeg(H,i,hip,knee,ankle){setLimb(H.th[i],hip,knee,.072);setLimb(H.sh[i],knee,ankle,.054);H.foot[i].position.set(ankle.x,ankle.y-.045,ankle.z+.05);}
function applyArm(H,i,sh,el,wr){setLimb(H.ua[i],sh,el,.052);setLimb(H.fa[i],el,wr,.042);H.hand[i].position.copy(wr);}
function fk(H,tL,tR,aL,aR,kb,eb){ // angles de balancier (rad), + vers l'avant
  for(let i=0;i<2;i++){const x=i?.1:-.1,th=i?tR:tL;hs.set(x,.93,0);hk.set(x,.93-.45*Math.cos(th),.45*Math.sin(th));const ph=th-(kb+(th<0?-th*.9:0));ha.set(x,hk.y-.44*Math.cos(ph),hk.z+.44*Math.sin(ph));applyLeg(H,i,hs,hk,ha);}
  for(let i=0;i<2;i++){const x=i?.225:-.225,ps=i?aR:aL;hs.set(x,H.torsoG.position.y+.55,0);he.set(x,hs.y-.3*Math.cos(ps),.3*Math.sin(ps));const p2=ps+eb;hw.set(x,he.y-.27*Math.cos(p2),he.z+.27*Math.sin(p2));applyArm(H,i,hs,he,hw);}}
function walkPose(H,ph,amp,armAmp){if(H._humanAsset&&setHumanAssetMotion(H,amp>.05?'walk':'idle'))return;const sw=Math.sin(ph)*amp;fk(H,-sw,sw,sw*armAmp,-sw*armAmp,.22,.3);H.torsoG.position.y=.93+Math.abs(Math.sin(ph))*.012*(amp>.05?1:0);}
function flailPose(H,t){fk(H,Math.sin(t*7)*1.1,Math.sin(t*7+2)*1.1,Math.sin(t*6)*1.8,Math.sin(t*6+1.7)*1.8,.6,.6);}
const rh=V(0,0,0),rp=V(0,0,0),rs=V(0,0,0),re=V(0,0,0),rw=V(0,0,0),rk=V(0,0,0),rf=V(0,0,0),pole=V(0,0,0);
function getHumanAssetArmRig(H){
  const a=H&&H._humanAsset;if(!a)return null;if(a.armRig)return a.armRig;
  const bones=[];a.model.traverse(n=>{if(n.isBone)bones.push(n);});
  const norm=n=>(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const pickBone=(side,part)=>{
    const sideWord=side===0?'left':'right',suffix=side===0?'l':'r';
    const candidates=bones.map(b=>({b,n:norm(b.name)})).filter(x=>{
      const sideOk=x.n.includes(sideWord)||x.n.endsWith(suffix);
      if(!sideOk)return false;
      if(part==='upper')return (x.n.includes('upperarm')||x.n.includes('arm'))&&!/(forearm|lowerarm|hand|shoulder)/.test(x.n);
      if(part==='fore')return x.n.includes('forearm')||x.n.includes('lowerarm');
      return x.n.includes('hand')&&!/(thumb|index|middle|ring|pinky)/.test(x.n);
    });
    return candidates.length?candidates[0].b:null;
  };
  a.armRig=[0,1].map(side=>({upper:pickBone(side,'upper'),fore:pickBone(side,'fore'),hand:pickBone(side,'hand')}));
  if(!a.armRig.every(r=>r.upper&&r.fore&&r.hand)){
    console.warn('[COTONOU LiVe] Rig des bras du Zemidjan Conduite non reconnu. Bones:',bones.map(b=>b.name));
    a.armRig=null;return null;
  }
  return a.armRig;
}
const _armStart=V(0,0,0),_armMid=V(0,0,0),_armEnd=V(0,0,0),_armDir=V(0,0,0),_armPole=V(0,0,0),_armPerp=V(0,0,0),_armTarget=V(0,0,0),_armQ=new T.Quaternion(),_armParentQ=new T.Quaternion(),_armDelta=new T.Quaternion();
function aimHumanBone(bone,child,targetLocal,root){
  root.updateMatrixWorld(true);
  const start=bone.getWorldPosition(_armStart),end=child.getWorldPosition(_armEnd);
  _armDir.subVectors(_armEnd,_armStart);
  _armTarget.copy(targetLocal);root.localToWorld(_armTarget);
  const desired=_armTarget.sub(_armStart);
  if(_armDir.lengthSq()<1e-8||desired.lengthSq()<1e-8)return;
  _armDelta.setFromUnitVectors(_armDir.normalize(),desired.normalize());
  bone.getWorldQuaternion(_armQ);_armQ.premultiply(_armDelta);
  if(bone.parent){bone.parent.getWorldQuaternion(_armParentQ);bone.quaternion.copy(_armParentQ.invert().multiply(_armQ));}
  else bone.quaternion.copy(_armQ);
  root.updateMatrixWorld(true);
}
function applyHumanAssetArmIK(H,hands){
  const rig=getHumanAssetArmRig(H);if(!rig||!hands)return false;
  const root=H.g,model=H._humanAsset.model;root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){
    const chain=rig[i],shoulderWorld=chain.upper.getWorldPosition(new T.Vector3()),elbowWorld=chain.fore.getWorldPosition(new T.Vector3()),wristWorld=chain.hand.getWorldPosition(new T.Vector3());
    const shoulder=root.worldToLocal(shoulderWorld),elbow=root.worldToLocal(elbowWorld),wrist=root.worldToLocal(wristWorld);
    const l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist);
    if(l1<.04||l2<.04)continue;
    const target=hands[i].clone(),delta=target.clone().sub(shoulder),raw=delta.length();
    if(raw<.02)continue;
    const d=Math.min(raw,l1+l2-.015),dir=delta.normalize();
    if(raw>d)target.copy(shoulder).addScaledVector(dir,d);
    const along=clamp((l1*l1-l2*l2+d*d)/(2*d),0,l1);
    const height=Math.sqrt(Math.max(0,l1*l1-along*along));
    _armPole.set(i?1:-1,-.16,.22);
    _armPerp.copy(_armPole).addScaledVector(dir,-_armPole.dot(dir));
    if(_armPerp.lengthSq()<1e-6)_armPerp.set(i?1:-1,0,0).addScaledVector(dir,-(i?1:-1)*dir.x);
    _armPerp.normalize();
    _armMid.copy(shoulder).addScaledVector(dir,along).addScaledVector(_armPerp,height);
    aimHumanBone(chain.upper,chain.fore,_armMid,root);
    aimHumanBone(chain.fore,chain.hand,target,root);
  }
  model.updateMatrixWorld(true);return true;
}
function ridePose(H,feet,hands,lean,motion,deltaTime){ // cibles dans le repère de H.g
  if(H._humanAsset){setHumanAssetMotion(H,motion||'ride',deltaTime);applyHumanAssetArmIK(H,hands);return;}
  if(H._humanAsset)setHumanAssetVisibility(H,false);
  H.torsoG.rotation.x=lean;
  for(let i=0;i<2;i++){const s=i?1:-1;rh.set(s*.1,.93,0);pole.set(s*.35,0,1);ik(rh,.45,.44,feet[i],pole,rk,rf);applyLeg(H,i,rh,rk,rf);
    rs.set(s*.205,.55,0).applyAxisAngle(_ax,lean).add(H.torsoG.position);pole.set(s*.6,-1,-.3);ik(rs,.32,.3,hands[i],pole,re,rw);applyArm(H,i,rs,re,rw);}}
const _ax=V(1,0,0);

/* --------- véhicules 3D externes (GLB/GLTF) ---------
   Le GLB ne remplace le modèle provisoire qu'après validation des roues.
   Les occupants (conducteur/passager) restent indépendants du châssis.
*/
let VEHICLE_ASSET_MANIFEST=null,VEHICLE_GLTF_LOADER=null,VEHICLE_MANIFEST_READY=false;
const VEHICLE_GLTF_CACHE=new Map(),VEHICLE_GLTF_PENDING=new Map();
function initVehicleAssetSystem(){
  if(!T.GLTFLoader)return;
  VEHICLE_GLTF_LOADER=new T.GLTFLoader();
  fetch('assets/vehicles/manifest.json').then(r=>{if(!r.ok)throw new Error('manifest HTTP '+r.status);return r.json();})
    .then(data=>{VEHICLE_ASSET_MANIFEST=data;VEHICLE_MANIFEST_READY=true;})
    .catch(()=>{VEHICLE_MANIFEST_READY=true;});
}
initVehicleAssetSystem();
function vehicleAssetConfig(kind){
  const models=VEHICLE_ASSET_MANIFEST&&VEHICLE_ASSET_MANIFEST.models;
  const entry=models&&models[kind];
  if(typeof entry==='string')return{src:entry};
  return entry&&typeof entry.src==='string'?entry:null;
}
function loadVehicleGLTF(path){
  if(VEHICLE_GLTF_CACHE.has(path))return Promise.resolve(VEHICLE_GLTF_CACHE.get(path));
  if(VEHICLE_GLTF_PENDING.has(path))return VEHICLE_GLTF_PENDING.get(path);
  const task=new Promise((resolve,reject)=>VEHICLE_GLTF_LOADER.load(path,resolve,undefined,reject))
    .then(gltf=>{VEHICLE_GLTF_CACHE.set(path,gltf);return gltf;})
    .finally(()=>VEHICLE_GLTF_PENDING.delete(path));
  VEHICLE_GLTF_PENDING.set(path,task);return task;
}
function vehicleFindNode(root,names,pattern){
  let found=null;
  root.traverse(node=>{
    if(found)return;
    if(names&&names.includes(node.name))found=node;
    else if(pattern&&pattern.test(node.name||''))found=node;
  });
  return found;
}
/* Regroupe chaque ensemble pneu/jante/rayons/moyeu/frein autour du centre réel du pneu.
   Object3D.attach conserve les transformations monde d'origine : aucune pièce ne saute
   lors du changement de parent et chaque groupe devient un pivot de roue indépendant. */
function vehicleBuildWheelPivots(model,kind){
  model.updateMatrixWorld(true);
  const nodes=[];model.traverse(node=>{if(node!==model&&node.name)nodes.push(node);});
  // Réutiliser les pivots normalisés déjà préparés dans certains GLB.
  const existing=nodes.filter(node=>node.isGroup&&node.children.length>0&&/^wheel_(?:front|rear)(?:_(?:left|right))?$/i.test(node.name));
  const expected=kind==='motorcycle'?2:4;
  if(existing.length>=expected)return existing;
  // Certains modèles nomment directement leurs roues Wheel_Front_L/R,
  // Wheel_Rear_L/R, ou Wheel_Drive/Tag_L/R. Créer un pivot au centre
  // géométrique de chaque roue et y rattacher le nœud sans déplacement visuel.
  const namedWheels=nodes.filter(node=>/^wheel_(?:front|rear|drive|tag)(?:_(?:l|r|left|right))?$/i.test(node.name));
  const normalized=[];
  if(namedWheels.length>=expected){
    namedWheels.forEach(node=>{
      const match=(node.name||'').match(/^wheel_(front|rear|drive|tag)(?:_(l|r|left|right))?$/i);
      if(!match)return;
      const axle=match[1].toLowerCase(),sideRaw=(match[2]||'').toLowerCase();
      const side=sideRaw==='l'||sideRaw==='left'?'left':sideRaw==='r'||sideRaw==='right'?'right':'';
      const groupAxle=(axle==='drive'||axle==='tag')?'rear':axle;
      const bounds=new T.Box3().setFromObject(node);
      if(bounds.isEmpty())return;
      const worldCenter=bounds.getCenter(new T.Vector3());
      const localCenter=model.worldToLocal(worldCenter.clone());
      const pivot=new T.Group();
      pivot.name='wheel_'+groupAxle+(axle==='drive'||axle==='tag'?'_'+axle:'')+(side?'_'+side:'');
      pivot.position.copy(localCenter);
      model.add(pivot);
      pivot.attach(node);
      normalized.push(pivot);
    });
    if(normalized.length>=expected)return normalized;
  }
  const parts=nodes.filter(node=>/(tire|tyre|rim|spoke|hub|brake)/i.test(node.name));
  const tires=parts.filter(node=>/(tire|tyre)/i.test(node.name));
  const axleOf=node=>/^front|front[_ .-]/i.test(node.name)?'front':(/^rear|rear[_ .-]/i.test(node.name)?'rear':null);
  const wheelSets=[];
  tires.forEach(tire=>{
    const axle=axleOf(tire);if(!axle)return;
    const bounds=new T.Box3().setFromObject(tire);
    if(bounds.isEmpty())return;
    const worldCenter=bounds.getCenter(new T.Vector3());
    const localCenter=model.worldToLocal(worldCenter.clone());
    const side=worldCenter.x<0?'left':'right';
    const key=kind==='motorcycle'?'wheel_'+axle:'wheel_'+axle+'_'+side;
    let set=wheelSets.find(item=>item.name===key);
    if(!set){const pivot=new T.Group();pivot.name=key;pivot.position.copy(localCenter);model.add(pivot);set={name:key,pivot,axle,side,center:worldCenter};wheelSets.push(set);}
    set.tires=set.tires||[];set.tires.push(tire);
  });
  wheelSets.forEach(set=>{
    const candidates=parts.filter(node=>axleOf(node)===set.axle);
    candidates.forEach(node=>{
      if(node.parent!==model)return;
      const partBounds=new T.Box3().setFromObject(node);
      const partCenter=partBounds.isEmpty()?node.getWorldPosition(new T.Vector3()):partBounds.getCenter(new T.Vector3());
      if(kind!=='motorcycle'&&(partCenter.x<0?'left':'right')!==set.side)return;
      set.pivot.attach(node);
    });
  });
  return wheelSets.map(set=>set.pivot);
}
function attachVehicleAsset(parent,kind,fallbackRoot,dimensions,onReady,options){
  options=options||{};
  const tryAttach=()=>{
    const cfg=vehicleAssetConfig(kind);
    if(!cfg||!T.SkeletonUtils||!T.SkeletonUtils.clone)return;
    loadVehicleGLTF(cfg.src).then(gltf=>{
      const model=T.SkeletonUtils.clone(gltf.scene);
      const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
      const axis=cfg.forwardAxis||'z',length=axis==='x'?size.x:size.z,width=axis==='x'?size.z:size.x;
      if(!Number.isFinite(length)||length<.2||!Number.isFinite(size.y)||size.y<.2||!Number.isFinite(width)||width<.1)return;
      const wheelGroups=vehicleBuildWheelPivots(model,kind);
      const front=wheelGroups.find(node=>/^wheel_front(?:_|$)/i.test(node.name));
      const rear=wheelGroups.find(node=>/^wheel_rear(?:_|$)/i.test(node.name));
      // Certains GLB de bus/voitures n'ont pas de pivots nommés : intégrer quand même leur carrosserie.
      const hasWheelRig=!!front&&!!rear&&(kind==='motorcycle'?wheelGroups.length>=2:wheelGroups.length>=4);
      const scale=dimensions.length/length;
      const scaleWidth=dimensions.width?dimensions.width/width:scale;
      if(!Number.isFinite(scale)||scale<=0||!Number.isFinite(scaleWidth)||scaleWidth<=0)return;
      if(axis==='x')model.scale.set(scale,scale,scaleWidth);
      else model.scale.set(scaleWidth,scale,scale);
      model.position.set(-center.x*model.scale.x,-box.min.y*scale,-center.z*model.scale.z);
      model.traverse(node=>{
        if(!node.isMesh)return;
        node.castShadow=true;node.receiveShadow=true;
        const mats=Array.isArray(node.material)?node.material:(node.material?[node.material]:[]);
        mats.forEach(mat=>{if(mat.map)mat.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());});
      });
      const keep=new Set(options.keepVisible||[]);
      fallbackRoot.children.forEach(child=>{if(!keep.has(child))child.visible=false;});
      parent.add(model);
      onReady({model,wheels:hasWheelRig?wheelGroups:[],front:hasWheelRig?front:null,rear:hasWheelRig?rear:null,hasWheelRig});
    }).catch(()=>{/* Le modèle procédural reste visible si le GLB échoue. */});
  };
  const wait=()=>{
    if(!VEHICLE_MANIFEST_READY)return;
    tryAttach();
  };
  if(VEHICLE_MANIFEST_READY)wait();
  else fetch('assets/vehicles/manifest.json').then(r=>r.ok?r.json():null).then(data=>{
    if(data)VEHICLE_ASSET_MANIFEST=data;
    VEHICLE_MANIFEST_READY=true;wait();
  }).catch(()=>{VEHICLE_MANIFEST_READY=true;});
}

/* --------- moto --------- */
function tubeTo(B,a,b,r,m){const d=new T.Vector3().subVectors(b,a),len=d.length(),geo=new T.CylinderGeometry(r,r,len,6);geo.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);B.add(geo,m,0,0,0);}
function fenderGeo(Rr,arc,w){const g=new T.TorusGeometry(Rr,.02,4,14,arc);g.rotateZ(Math.PI/2-arc/2);g.rotateY(Math.PI/2);g.scale(w/.04,1,1);return g;}
const tireMat=S(0xffffff,.95,0,{map:treadTex});treadTex.repeat.set(5,1);
const spokeMat=new T.MeshLambertMaterial({map:spokeTex,transparent:true,alphaTest:.45,side:T.DoubleSide,color:0xffffff});
springTex.repeat.set(1,6);const springMat=new T.MeshLambertMaterial({map:springTex});
function makeWheel(Rr,tw){const w=new T.Group(),rin=Rr-.095,hw2=tw/2;
  const pr=[[rin,-.7],[rin+.02,-.96],[Rr-.045,-1],[Rr-.008,-.62],[Rr+.01,-.2],[Rr+.01,.2],[Rr-.008,.62],[Rr-.045,1],[rin+.02,.96],[rin,.7]].map(p=>new T.Vector2(p[0],p[1]*hw2));
  const tg=new T.LatheGeometry(pr,28);tg.rotateZ(Math.PI/2);const tire=new T.Mesh(tg,tireMat);tire.castShadow=true;w.add(tire);
  const rg=new T.TorusGeometry(rin-.012,.013,6,28);rg.rotateY(Math.PI/2);w.add(new T.Mesh(rg,S(0xd0d3d6,.15,1)));
  const hub=new T.CylinderGeometry(.03,.03,.11,8);hub.rotateZ(Math.PI/2);w.add(new T.Mesh(hub,S(0x8d9196,.4,.85)));
  const sg=new T.CircleGeometry(rin-.01,28);sg.rotateY(Math.PI/2);w.add(new T.Mesh(sg,spokeMat));return w;}
function buildMoto(o){
  o=o||{};const g=new T.Group(),body=new T.Group();g.add(body);
  const paint=S(o.color||0xc8161d,.32,.5),blk=S(0x141414,.55,.3),alloy=S(0x8d9196,.45,.85),chrome=S(0xd8dbde,.12,1),rub=S(0x0b0b0b,.92,0),seatM=S(0x0e0e0f,.8,0);
  const B=new Batch();
  const ell=(rx,ry,rz,x,y,z,m,r2)=>{const geo=new T.SphereGeometry(1,16,12);geo.scale(rx,ry,rz);if(r2)geo.rotateX(r2);B.add(geo,m,x,y,z);};
  const bx=(w,h,d,x,y,z,m,r2)=>B.add(BG(w,h,d),m,x,y,z,0,undefined,r2||0);
  const cy=(rt,rb,h,x,y,z,m,r2,rz2)=>B.add(CG(rt,rb,h,10),m,x,y,z,0,undefined,r2||0,rz2||0);
  const tb=(a,b,r,m)=>tubeTo(B,a,b,r,m);
  ell(.17,.14,.3,0,.9,.17,paint,-.12);bx(.02,.12,.22,-.175,.86,.15,blk);bx(.02,.12,.22,.175,.86,.15,blk);
  bx(.28,.09,.8,0,.8,-.34,seatM);ell(.14,.05,.14,0,.84,-.66,seatM);bx(.22,.05,.74,0,.74,-.34,blk);
  bx(.03,.24,.5,-.15,.62,-.28,paint);bx(.03,.24,.5,.15,.62,-.28,paint);bx(.2,.07,.34,0,.72,-.86,paint,.12);
  B.add(fenderGeo(.37,1.5,.16),paint,0,.33,-.65);
  tb(V(.17,.86,-.45),V(.17,.86,-1),.012,chrome);tb(V(-.17,.86,-.45),V(-.17,.86,-1),.012,chrome);tb(V(-.17,.86,-1),V(.17,.86,-1),.012,chrome);
  bx(.12,.06,.04,0,.74,-1.04,MB(0xff2020));bx(.05,.04,.04,-.15,.74,-1.04,MB(0xffa000));bx(.05,.04,.04,.15,.74,-1.04,MB(0xffa000));
  bx(.26,.24,.36,0,.44,-.02,alloy);cy(.075,.08,.24,0,.6,.14,blk,.5);
  for(let i=0;i<6;i++)cy(.098,.098,.012,0,.5+i*.032,.1+i*.017,alloy,.5);
  bx(.14,.1,.16,0,.73,.2,blk,.5);bx(.1,.15,.2,-.14,.5,-.12,blk);bx(.16,.2,.3,-.12,.62,-.3,blk);bx(.04,.2,.3,-.14,.45,-.3,blk);
  tb(V(.14,.34,-.2),V(.28,.22,-.3),.012,chrome);tb(V(-.12,.36,-.02),V(-.28,.34,.12),.01,chrome);tb(V(.14,.32,-.05),V(.3,.3,.1),.01,chrome);
  tb(V(.09,.56,.2),V(.13,.34,.24),.026,chrome);tb(V(.13,.34,.24),V(.17,.26,0),.026,chrome);tb(V(.17,.26,0),V(.17,.3,-.2),.03,chrome);
  cy(.055,.06,.6,.17,.33,-.5,chrome,Math.PI/2-.05);cy(.05,.05,.03,.17,.34,-.82,blk,Math.PI/2);
  tb(V(0,.94,.42),V(0,.76,-.3),.024,blk);tb(V(0,.9,.42),V(0,.42,.2),.024,blk);tb(V(0,.42,.2),V(0,.36,-.15),.022,blk);
  tb(V(-.1,.76,-.46),V(-.1,.4,-.2),.018,blk);tb(V(.1,.76,-.46),V(.1,.4,-.2),.018,blk);
  cy(.012,.012,.14,-.25,.36,-.06,chrome,0,Math.PI/2);cy(.012,.012,.14,.25,.36,-.06,chrome,0,Math.PI/2);cy(.012,.012,.14,-.26,.38,-.62,chrome,0,Math.PI/2);cy(.012,.012,.14,.26,.38,-.62,chrome,0,Math.PI/2);
  cy(.05,.05,.015,.12,.34,-.14,alloy,0,Math.PI/2);bx(.012,.012,.52,.12,.385,-.4,blk);bx(.012,.012,.52,.12,.285,-.4,blk);bx(.012,.07,.5,.14,.38,-.4,paint);
  B.build(body);
  const plate=new T.Mesh(new T.PlaneGeometry(.2,.1),new T.MeshBasicMaterial({map:pick(PLATES)}));plate.position.set(0,.64,-1.03);plate.rotation.y=Math.PI;body.add(plate);
  /* fourche et direction */
  const head=V(0,.98,.52),rake=.21,axis=V(0,-Math.cos(rake),Math.sin(rake)),FL=.665;
  const front=new T.Group();front.position.copy(head);body.add(front);
  const F=new Batch();
  for(const sx of [-.085,.085])tubeTo(F,V(sx,0,0),V(sx,0,0).addScaledVector(axis,.4),.026,S(0x6a5a2a,.4,.8));
  F.add(BG(.22,.04,.06),blk,0,-.02,0);F.add(CG(.011,.011,.78,8),chrome,0,.14,-.03,0,undefined,0,Math.PI/2);
  F.add(CG(.019,.019,.11,8),rub,-.33,.14,-.03,0,undefined,0,Math.PI/2);F.add(CG(.019,.019,.11,8),rub,.33,.14,-.03,0,undefined,0,Math.PI/2);
  tubeTo(F,V(.28,.14,-.01),V(.34,.12,.1),.007,chrome);tubeTo(F,V(-.28,.14,-.01),V(-.34,.12,.1),.007,chrome);
  for(const s of [-1,1]){tubeTo(F,V(s*.3,.15,-.02),V(s*.34,.34,-.06),.007,blk);const e=new T.SphereGeometry(1,10,8);e.scale(.05,.035,.012);F.add(e,blk,s*.35,.36,-.06);const e2=new T.SphereGeometry(1,10,8);e2.scale(.042,.028,.004);F.add(e2,S(0xaabdcc,.05,1),s*.35,.36,-.067);}
  /* phare avant réaliste : cuvelage noir, cerclage chromé et optique bombée */
  {const housing=new T.SphereGeometry(1,20,14);housing.scale(.102,.102,.078);F.add(housing,blk,0,.03,.19);
   const rim=new T.TorusGeometry(.079,.009,8,28);F.add(rim,chrome,0,.03,.252);
   const reflector=new T.SphereGeometry(1,16,10);reflector.scale(.069,.069,.012);F.add(reflector,S(0xb9b5a8,.22,.75),0,.03,.258);
   const lens=new T.SphereGeometry(1,20,14);lens.scale(.066,.066,.014);
   const lensMat=new T.MeshStandardMaterial({color:0xfff0c8,emissive:0xffc66b,emissiveIntensity:.16,metalness:.08,roughness:.16});
   F.add(lens,lensMat,0,.03,.269);
   const led=new T.SphereGeometry(1,10,8);led.scale(.012,.025,.006);F.add(led,S(0xffffff,.08,.1),0,.03,.282);}
  F.add(CG(.05,.05,.04,12),blk,0,.13,.06,0,undefined,.3);
  F.add(fenderGeo(.375,1.9,.13),paint,axis.x*FL,axis.y*FL,axis.z*FL);
  F.build(front);
  const slide=new T.Group();front.add(slide);const SL=new Batch();
  for(const sx of [-.085,.085])tubeTo(SL,V(sx,0,0).addScaledVector(axis,.28),V(sx,0,0).addScaledVector(axis,FL-.02),.017,chrome);
  SL.build(slide);
  const wF=makeWheel(.33,.095);wF.position.copy(axis).multiplyScalar(FL);slide.add(wF);
  {const dr=new T.Mesh(CG(.085,.085,.06,12),alloy);dr.rotation.z=Math.PI/2;dr.position.copy(wF.position);slide.add(dr);}
  /* bras oscillant, roue arrière, amortisseurs */
  const pivot=V(0,.38,-.15),swing=new T.Group();swing.position.copy(pivot);body.add(swing);
  const W=new Batch();tubeTo(W,V(-.11,0,0),V(-.11,-.05,-.5),.022,blk);tubeTo(W,V(.11,0,0),V(.11,-.05,-.5),.022,blk);tubeTo(W,V(-.11,-.02,-.25),V(.11,-.02,-.25),.014,blk);
  W.add(CG(.085,.085,.07,12),alloy,.05,-.05,-.5,0,undefined,0,Math.PI/2);W.add(CG(.11,.11,.012,16),alloy,.11,-.05,-.5,0,undefined,0,Math.PI/2);W.build(swing);
  const wR=makeWheel(.33,.1);wR.position.set(0,-.05,-.5);swing.add(wR);
  const shocks=[-1,1].map(s=>{const sp=new T.Mesh(LIMBG,springMat),rd=new T.Mesh(LIMBG,chrome);sp.castShadow=true;body.add(sp,rd);return{s,sp,rd};});
  const B2=new Batch();B2.add(CG(.02,.02,.04,6),chrome,0,0,0);
  const bike={g,body,front,slide,swing,wF,wR,shocks,axis,FL,pivot,riderPos:V(0,-.07,-.22),passPos:V(0,-.07,-.78),rider:null,pass:null,len:2.1,wid:.9};
  if(o.rider!==false){const H=makeHuman(o.human||{skin:pick(SKINS),top:0xf2c200,bottom:0x384a68,shoes:0x2a2a2a,helmet:o.helmet||0x1f1f22});if(o.humanAssetKind==='zemidjan')H.g.children.forEach(child=>{child.visible=false;});attachHumanAsset(H,o.humanAssetKind||'man');bike.rider=H;H.g.position.copy(bike.riderPos);body.add(H.g);
    bike.riderHome={p:H.g.position.clone(),q:H.g.quaternion.clone()};}
  attachVehicleAsset(body,o.assetKind||'motorcycle',body,{length:bike.len,width:bike.wid},asset=>{
    if(asset.hasWheelRig){bike.wF=asset.front;bike.wR=asset.rear;bike._assetFrontWheel=asset.front;
      bike._assetWheelBase={frontX:asset.front.rotation.x,frontY:asset.front.rotation.y,rearX:asset.rear.rotation.x,rearY:asset.rear.rotation.y};}
  },{keepVisible:bike.rider?[bike.rider.g]:[]});
  return bike;}
const _gl=V(0,0,0),_rel=V(0,0,0),_lf=[V(0,0,0),V(0,0,0)],_lh=[V(0,0,0),V(0,0,0)],_sb=V(0,0,0),_st=V(0,0,0);
function updateBike(b,s){ // s: lean,pitch,steer,cF,cR,wr
  b.body.rotation.z=s.lean;b.body.rotation.x=s.pitch||0;
  const psi=-s.steer;b.front.rotation.y=psi;
  if(b._assetFrontWheel){const wb=b._assetWheelBase||{frontX:0,frontY:0};b._assetFrontWheel.rotation.y=wb.frontY+psi;}
  const cF=clamp(s.cF||0,0,.1);b.slide.position.copy(b.axis).multiplyScalar(-cF);
  const dl=clamp((s.cR||0)/.5,-.05,.16);b.swing.rotation.x=dl;
  const wb=b._assetWheelBase||{frontX:0,rearX:0};
  b.wF.rotation.x=wb.frontX+s.wr;b.wR.rotation.x=wb.rearX+s.wr;
  for(const k of b.shocks){const top=_st.set(k.s*.14,.8,-.42);const bot=_sb.set(k.s*.145,-.01,-.47).applyAxisAngle(_ax,dl).add(b.pivot);
    const mid=bot.clone().lerp(top,.7);setLimb(k.sp,top,mid,.03);setLimb(k.rd,top,bot,.011);}
  const H=b.rider;if(H&&s.ik!==false){const cp=Math.cos(psi),sp=Math.sin(psi);
    for(let i=0;i<2;i++){const sx=i?1:-1,x=sx*.33,z=-.03;_lh[i].set(x*cp+z*sp+0,.98+.14,-x*sp+z*cp+.52).sub(b.riderPos);_lf[i].set(sx*.25,.37,-.06).sub(b.riderPos);}
    const riderMotion=s.brk>.1?'brake':(Math.abs(s.steer||0)>.22?(s.steer<0?'rideLeft':'rideRight'):(s.thr>.1?'accelerate':'ride'));
    ridePose(H,_lf,_lh,.4,riderMotion,s.dt);}
}
function mountPassenger(b,H){ // pose assise statique du passager
  if(b.pass){b.body.remove(b.pass.g);}b.pass=H;H.g.position.copy(b.passPos);b.body.add(H.g);
  const ft=[V(-.26,.38,-.62).sub(b.passPos),V(.26,.38,-.62).sub(b.passPos)],hd=[V(-.2,.98,-.42).sub(b.passPos),V(.2,.98,-.42).sub(b.passPos)];ridePose(H,ft,hd,.1);}

/* --------- voitures --------- */
const CARS={
 sedan:{L:4.5,W:1.78,lower:[[-2.25,.42],[-2.28,.8],[-2,.93],[-1.25,.97],[1.05,.99],[1.9,.9],[2.27,.74],[2.28,.45]],cab:[[-1.2,.97],[-.76,1.42],[.5,1.42],[1.12,.99]],wb:1.4},
 hatch:{L:3.9,W:1.7,lower:[[-1.95,.42],[-1.97,.86],[-1.75,.98],[.95,.98],[1.6,.88],[1.95,.7],[1.96,.45]],cab:[[-1.75,.98],[-1.55,1.45],[.35,1.47],[1,.99]],wb:1.2},
 suv:{L:4.7,W:1.9,lower:[[-2.35,.5],[-2.37,1.05],[-2.15,1.14],[1.55,1.14],[2.3,.98],[2.37,.5]],cab:[[-2.15,1.12],[-2.1,1.72],[.85,1.74],[1.5,1.14]],wb:1.45},
 van:{L:5.2,W:1.95,lower:[[-2.6,.5],[-2.62,1.12],[2.35,1.12],[2.62,.85],[2.62,.5]],cab:[[-2.58,1.1],[-2.55,2.1],[1.85,2.1],[2.45,1.12]],wb:1.6}};
function extrudeProfile(pts,W,bev){
  // Profil lisse : chaque angle est raccordé par une courbe quadratique.
  const s=new T.Shape(),n=pts.length,mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  const first=mid(pts[n-1],pts[0]);s.moveTo(first[0],first[1]);
  for(let i=0;i<n;i++){const p=pts[i],q=mid(p,pts[(i+1)%n]);s.quadraticCurveTo(p[0],p[1],q[0],q[1]);}
  s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.05,W-2*bev),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.9,bevelSegments:5,curveSegments:10});
  g.rotateY(-Math.PI/2);g.computeVertexNormals();g.computeBoundingBox();const bb=g.boundingBox;g.translate(-(bb.min.x+bb.max.x)/2,0,0);return g;
}
const plateMats=PLATES.map(t=>new T.MeshBasicMaterial({map:t}));
function buildCar(type,color,assetKind){
 const d=CARS[type],B=new Batch(),g=new T.Group(),wheels=[],paint=S(color,.24,.58),glass=S(0x142331,.08,.82),blk=S(0x111315,.62,.22),chrome=S(0xc7cbd0,.16,.9);
 const lamp=new T.MeshStandardMaterial({color:0xfff1cf,emissive:0xffd28a,emissiveIntensity:.18,roughness:.22}),tail=new T.MeshStandardMaterial({color:0xb20e12,emissive:0x5b0505,emissiveIntensity:.12});
 B.add(extrudeProfile(d.lower,d.W,.1),paint,0,0,0);B.add(extrudeProfile(d.cab,d.W-.18,.055),glass,0,0,0);
 const c=d.cab,topY=Math.max(c[1][1],c[2][1]),roofZ=(c[1][0]+c[2][0])/2;
 B.add(BG(d.W-.2,.09,Math.abs(c[2][0]-c[1][0])+.18),paint,0,topY+.025,roofZ);
 for(const side of [-1,1]){
  const x=side*(d.W/2-.075);
  tubeTo(B,V(x,c[0][1],c[0][0]),V(x,c[1][1],c[1][0]),.035,paint);tubeTo(B,V(x,c[3][1],c[3][0]),V(x,c[2][1],c[2][0]),.035,paint);tubeTo(B,V(x,c[1][1],c[1][0]),V(x,c[2][1],c[2][0]),.028,paint);
  for(const z of [-.35,.65]){B.add(BG(.018,.52,.018),blk,side*(d.W/2+.008),.91,z);B.add(BG(.025,.035,.13),chrome,side*(d.W/2+.025),1.02,z+.12);}
  B.add(BG(.12,.035,.055),chrome,side*(d.W/2+.035),1.02,.12);
  B.add(BG(.12,.08,.16),blk,side*(d.W/2+.07),1.22,d.L*.27);B.add(BG(.105,.055,.025),glass,side*(d.W/2+.07),1.23,d.L*.27+.075);
  B.add(BG(.018,.018,d.L*.47),blk,side*(d.W/2+.012),1.28,-.12);
  for(const z of [-d.wb,d.wb]){const wheel=makeWheel(.34,.23);wheel.position.set(side*(d.W/2-.045),.34,z);g.add(wheel);wheels.push(wheel);}
  B.add(BG(.38,.14,.055),lamp,side*.61,.75,d.L/2-.035);B.add(BG(.13,.1,.045),MB(0xffa52b),side*.78,.72,d.L/2-.04);B.add(BG(.35,.13,.06),tail,side*.62,.79,-d.L/2+.025);
  B.add(BG(.18,.12,.1),paint,side*(d.W/2+.09),c[1][1]-.35,c[2][0]-.3);
 }
 B.add(BG(d.W-.12,.18,.16),blk,0,.49,d.L/2+.035);B.add(BG(d.W-.12,.16,.15),blk,0,.49,-d.L/2-.025);B.add(BG(d.W*.42,.28,.045),blk,0,.76,d.L/2+.045);
 for(let k=0;k<5;k++)B.add(BG(d.W*.38,.012,.018),chrome,0,.66+k*.045,d.L/2+.07);
 B.add(BG(.55,.12,.025),chrome,0,.56,d.L/2+.105);B.add(BG(.48,.11,.025),chrome,0,.57,-d.L/2-.105);B.build(g);
 const pl=new T.Mesh(new T.PlaneGeometry(.5,.12),pick(plateMats));pl.position.set(0,.57,-d.L/2-.11);pl.rotation.y=Math.PI;g.add(pl);
 const pf=new T.Mesh(new T.PlaneGeometry(.5,.12),pick(plateMats));pf.position.set(0,.56,d.L/2+.11);g.add(pf);
 const car={g,L:d.L,W:d.W,wheels};
 attachVehicleAsset(g,assetKind||'car_'+type,g,{length:d.L,width:d.W},asset=>{if(asset.hasWheelRig)car.wheels=asset.wheels;},{keepVisible:wheels});
 return car;
}
function buildTruck(color){
 const g=new T.Group(),B=new Batch(),paint=S(color||0xb8bcc2,.28,.55),dark=S(0x202326,.65,.25),glass=S(0x172a38,.08,.82),metal=S(0xb7bdc2,.3,.8),W=2.35,L=7.7;
 B.add(BG(1.92,.34,6.7),dark,0,.82,-.15);
 const lower=[[-1.35,.55],[-1.4,1.25],[-1.15,1.42],[1.25,1.4],[1.48,1.08],[1.48,.55]],upper=[[-1.12,1.38],[-.82,2.35],[.72,2.35],[1.28,1.42]];
 B.add(extrudeProfile(lower,W,.09),paint,0,0,2.05);B.add(extrudeProfile(upper,W-.12,.05),glass,0,0,2.05);B.add(BG(W-.18,.1,1.75),paint,0,2.38,2.03);
 B.add(extrudeProfile([[-3.72,.72],[-3.72,2.48],[-3.54,2.66],[.62,2.66],[.82,2.48],[.82,.72]],W,.075),paint,0,0,-1.45);B.add(BG(W+.035,.1,4.35),metal,0,2.61,-1.45);
 for(const side of [-1,1]){
  B.add(BG(.055,1.55,4.35),dark,side*(W/2+.015),1.65,-1.45);
  for(let k=0;k<9;k++)B.add(BG(.025,1.48,.025),metal,side*(W/2+.05),1.65,-3.48+k*.51);
  B.add(BG(.08,1.8,.12),metal,side*(W/2+.06),1.68,.65);B.add(BG(.42,.12,.75),dark,side*.92,.55,1.15);B.add(BG(.16,.38,.25),metal,side*.78,.68,-.15);
  B.add(BG(.13,.07,.18),dark,side*(W/2+.1),2.18,2.25);B.add(BG(.12,.08,.28),glass,side*(W/2+.11),2.2,2.36);
 }
 B.add(BG(1.12,.48,.055),dark,0,1.05,3.54);for(let k=0;k<6;k++)B.add(BG(1.02,.025,.025),metal,0,.87+k*.065,3.58);
 for(const side of [-1,1]){B.add(BG(.38,.22,.07),MB(0xfff0c9),side*.78,1.25,3.56);B.add(BG(.14,.12,.07),MB(0xffa52b),side*1.05,1.18,3.56);B.add(BG(.35,.18,.06),MB(0xb40e12),side*.78,1.2,-3.68);}
 B.add(BG(1,.16,.12),dark,0,.58,3.57);B.build(g);
 const wheels=[];for(const z of [1.55,-1.65,-2.75])for(const side of [-1,1]){const w=makeWheel(z===1.55?.43:.46,.28);w.position.set(side*(W/2+.02),z===1.55?.43:.46,z);g.add(w);wheels.push(w);}
 const d1=new T.Mesh(BG(1.08,1.82,.06),paint);d1.position.set(-.55,1.65,-3.72);g.add(d1);const d2=new T.Mesh(BG(1.08,1.82,.06),paint);d2.position.set(.55,1.65,-3.72);g.add(d2);
 return{g,L,W,wheels};
}
function buildTricycle(){
 const g=new T.Group(),B=new Batch(),blue=S(0x168fd0,.24,.62),blueDark=S(0x0759a8,.28,.58),black=S(0x141719,.65,.2),metal=S(0xb9bec3,.28,.8),glass=S(0x173344,.08,.8),seat=S(0x171819,.85,.08),rubber=S(0x101214,.88,.05);
 // Châssis bas et coque avant monobloc, profil arrondi comme un vrai tuk-tuk.
 B.add(BG(1.5,.18,2.45),black,0,.58,-.12);
 B.add(extrudeProfile([[-1.45,.56],[-1.5,1.12],[-1.26,1.34],[-.28,1.38],[.38,1.28],[1.12,1.2],[1.42,.9],[1.43,.56]],1.58,.12),blue,0,0,0);
 // Capot avant bombé, masque de calandre et pare-chocs.
 const hood=new T.Mesh(new T.SphereGeometry(1,28,20),blue);hood.scale.set(.78,.43,.48);hood.position.set(0,1.04,1.02);g.add(hood);
 B.add(BG(1.1,.11,.09),metal,0,.62,1.43);B.add(BG(.62,.28,.055),black,0,.91,1.45);
 for(let k=0;k<5;k++)B.add(BG(.48,.018,.018),metal,0,.82+k*.045,1.485);
 // Cabine ouverte avec montants tubulaires, toit arrondi et pare-brise incliné.
 const roof=new T.Mesh(new T.SphereGeometry(1,28,16),blueDark);roof.scale.set(.86,.16,1.02);roof.position.set(0,2.12,-.42);g.add(roof);
 B.add(extrudeProfile([[-.1,1.38],[.05,2.0],[.25,2.13],[.55,2.12],[1.08,1.5],[.98,1.4]],1.43,.055),glass,0,0,.02);
 for(const side of [-1,1]){
  tubeTo(B,V(side*.69,1.18,.38),V(side*.69,2.12,-.3),.035,blueDark);
  tubeTo(B,V(side*.69,2.12,-.3),V(side*.69,2.12,-1.35),.035,blueDark);
  tubeTo(B,V(side*.69,2.12,-1.35),V(side*.69,1.18,-1.45),.035,blueDark);
  B.add(BG(.045,.055,1.22),metal,side*.72,1.52,-.78);
  B.add(BG(.035,.42,.055),glass,side*.735,1.73,-.25);
  B.add(BG(.035,.42,.055),glass,side*.735,1.73,-1.12);
  // Portes latérales avec poignées et joints.
  B.add(extrudeProfile([[-1.34,.65],[-1.34,1.28],[-1.2,1.34],[-.28,1.34],[-.2,.66]],.035,.025),blue,side*.79,0,0);
  B.add(BG(.09,.035,.025),metal,side*.82,1.12,-.7);
  B.add(BG(.16,.08,.06),black,side*.84,1.52,-.18);
  B.add(BG(.13,.06,.08),glass,side*.85,1.54,-.18);
 }
 // Habitacle : banquette, dossier et tableau de bord.
 B.add(BG(1.28,.16,.62),seat,0,1.02,-.94);B.add(BG(1.25,.58,.16),seat,0,1.34,-1.2);
 B.add(BG(1.12,.12,.34),black,0,1.12,.22);
 // Phares ronds enchâssés, clignotants et feux arrière.
 for(const side of [-1,1]){
  const h=new T.Mesh(new T.SphereGeometry(1,24,16),MB(0xfff0c9));h.scale.set(.19,.16,.055);h.position.set(side*.48,1.13,1.39);g.add(h);
  const ring=new T.Mesh(new T.TorusGeometry(.17,.025,8,24),metal);ring.position.set(side*.48,1.13,1.435);g.add(ring);
  B.add(BG(.12,.09,.055),MB(0xffa52b),side*.68,.91,1.42);
  B.add(BG(.28,.16,.06),MB(0xc51a20),side*.53,1.02,-1.5);
 }
 B.add(BG(1.55,.14,.14),metal,0,.52,1.48);B.add(BG(1.5,.14,.14),metal,0,.52,-1.5);
 // Rétroviseurs et essuie-glace.
 for(const side of [-1,1]){tubeTo(B,V(side*.7,2.0,.28),V(side*1.02,2.12,.46),.018,metal);B.add(BG(.16,.24,.07),black,side*1.04,2.15,.48);}
 B.add(BG(.58,.018,.018),black,0,1.92,.48);
 const wF=makeWheel(.36,.22);wF.position.set(0,.36,1.05);g.add(wF);
 const wL=makeWheel(.4,.25);wL.position.set(-.88,.4,-.92);g.add(wL);
 const wR=makeWheel(.4,.25);wR.position.set(.88,.4,-.92);g.add(wR);
 // Ailes au-dessus des roues et suspension apparente.
 for(const side of [-1,1]){
  const arch=new T.Mesh(fenderGeo(.43,Math.PI,.48),blue);arch.position.set(side*.88,.42,-.92);g.add(arch);
  tubeTo(B,V(side*.88,.35,-.92),V(side*.88,.68,-.92),.035,metal);
 }
 const frontArch=new T.Mesh(fenderGeo(.39,Math.PI,.42),blue);frontArch.position.set(0,.36,1.05);g.add(frontArch);
 B.build(g);
 const rider=makeHuman({skin:pick(SKINS),top:0x2f9b4a,bottom:0x384a68,shoes:0x222222,hairC:0x101010});rider.g.position.set(0,.48,.05);rider.g.scale.set(.78,.78,.78);g.add(rider.g);
 return{g,L:4.4,W:2.05,wF,wR,wheels:[wF,wL,wR]};
}
function chrome0(){return S(0xd0d3d6,.15,1);}
function chrome0(){return S(0xd0d3d6,.15,1);}
