
/* =================== MONDE =================== */
const gc={};
const BG=(w,h,d)=>gc['b'+w+'_'+h+'_'+d]||(gc['b'+w+'_'+h+'_'+d]=new T.BoxGeometry(w,h,d));
const CG=(rt,rb,h,s)=>{s=s||8;const k='c'+rt+'_'+rb+'_'+h+'_'+s;return gc[k]||(gc[k]=new T.CylinderGeometry(rt,rb,h,s));};
const SG=(r,ws,hs)=>{ws=ws||10;hs=hs||8;const k='s'+r+'_'+ws+'_'+hs;return gc[k]||(gc[k]=new T.SphereGeometry(r,ws,hs));};
function mesh(g,m,x,y,z,p,noShadow){const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);if(!noShadow){o.castShadow=true;}o.receiveShadow=true;(p||scene).add(o);return o;}
const colB=new Map(),treeB=new Map();
const bkey=(x,z)=>Math.floor(x/SP)+','+Math.floor(z/SP);
function addCol(c){const k=bkey((c.x0+c.x1)/2,(c.z0+c.z1)/2);let a=colB.get(k);if(!a){a=[];colB.set(k,a);}a.push(c);}
function addCirc(x,z,r){const k=bkey(x,z);let a=treeB.get(k);if(!a){a=[];treeB.set(k,a);}a.push({x,z,r});}
function nearCols(map,x,z){const bi=Math.floor(x/SP),bj=Math.floor(z/SP),out=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=map.get((bi+i)+','+(bj+j));if(a)for(const c of a)out.push(c);}return out;}
const reserved=[{x:14,z:14,r:8}];
lm.textContent='Construction des routes';

/* sol, plage, mer */

/* grandes plages de Cotonou : Fidjrossè, front de mer et espaces balnéaires */
const beachSand=new T.MeshStandardMaterial({color:0xe8d2a2,roughness:1});
const beachWood=new T.MeshStandardMaterial({color:0x94613d,roughness:.9});
const beachThatched=new T.MeshStandardMaterial({color:0x9b7848,roughness:1,side:T.DoubleSide});
const beachCanvas=[0xe5d7b6,0xd9a94e,0x2d8a62,0xd75b43].map(color=>new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide}));
const beachWater=new T.MeshStandardMaterial({color:0x268da5,roughness:.24,metalness:.05,transparent:true,opacity:.82});
function beachHut(x,z,scale,canvasIndex){
 const g=new T.Group();g.position.set(x,.04,z);g.scale.setScalar(scale);
 const roof=new T.Mesh(new T.ConeGeometry(2.25,1.2,8),beachThatched);roof.position.y=2.8;roof.scale.z=.78;roof.castShadow=true;g.add(roof);
 for(const sx of [-1,1])for(const sz of [-.8,.8]){const p=new T.Mesh(CG(.065,.08,2.65,7),beachWood);p.position.set(sx*1.55,1.32,sz);p.castShadow=true;g.add(p);}
 const table=new T.Mesh(BG(1.25,.12,.72),beachWood);table.position.set(0,.82,0);g.add(table);
 const canopy=new T.Mesh(BG(3.25,.08,1.9),beachCanvas[canvasIndex%beachCanvas.length]);canopy.position.y=2.15;g.add(canopy);
 // Hamac de toile claire suspendu entre les poteaux de la paillote.
 const hammockCurve=new T.CatmullRomCurve3([new T.Vector3(-1.25,1.52,.82),new T.Vector3(-.62,1.05,.82),new T.Vector3(0,.96,.82),new T.Vector3(.62,1.05,.82),new T.Vector3(1.25,1.52,.82)]);
 g.add(new T.Mesh(new T.TubeGeometry(hammockCurve,18,.075,7,false),new T.MeshStandardMaterial({color:0xf2ead7,roughness:.95})));
 scene.add(g);
}
function beachLounger(x,z,rot){
 const g=new T.Group();g.position.set(x,.1,z);g.rotation.y=rot||0;
 const frame=new T.Mesh(BG(.09,.08,1.65),beachWood);frame.position.y=.25;g.add(frame);
 const bed=new T.Mesh(BG(.68,.1,1.5),beachCanvas[0]);bed.position.set(0,.42,-.02);bed.rotation.x=-.12;g.add(bed);
 for(const sx of [-.27,.27])for(const sz of [-.55,.55]){const leg=new T.Mesh(CG(.025,.035,.38,6),beachWood);leg.position.set(sx,.19,sz);g.add(leg);}
 scene.add(g);
}
function beachPirogue(x,z,rot,color){
 const g=new T.Group();g.position.set(x,.12,z);g.rotation.y=rot||0;
 const hull=new T.Mesh(new T.CylinderGeometry(.16,.55,4.6,8,1,false,0,Math.PI),new T.MeshStandardMaterial({color,roughness:.78}));hull.rotation.z=Math.PI/2;hull.position.y=.18;g.add(hull);
 const seat=new T.Mesh(BG(.13,.1,.9),beachWood);seat.position.y=.35;g.add(seat);
 scene.add(g);
}
function buildCotonouBeaches(){
 // Bande de sable publique continue et rivage ondulé, avec équipements répartis par secteurs.
 mesh(new T.PlaneGeometry(900,74).rotateX(-Math.PI/2),beachSand,0,.015,-300,scene,true);
 const foamMat=new T.MeshBasicMaterial({color:0xf4f2e7,transparent:true,opacity:.48});
 for(let i=0;i<46;i++){
  const x=-440+i*19.5,z=-337+Math.sin(i*.43)*1.15;
  const wave=mesh(new T.PlaneGeometry(9,.48).rotateX(-Math.PI/2),foamMat,x,.035,z,scene,true);
  wave.rotation.z=Math.sin(i*.7)*.04;
 }
 // Paillotes, petites terrasses et transats autour de la plage publique de Fidjrossè.
 for(let i=0;i<8;i++){const x=-255+i*31;beachHut(x,-287+(i%2)*5,.78+(i%3)*.08,i);}
 for(let i=0;i<10;i++){const x=-238+i*23;beachLounger(x,-318+(i%2)*5,i%2?-.08:.08);}
 beachPirogue(-285,-326,.12,0xc75a36);beachPirogue(-265,-329,-.08,0x286b62);
 // Zone de loisirs balnéaires et terrasses plus aménagées.
 for(let i=0;i<3;i++)beachHut(40+i*22,-288,.92,i+1);
 for(let i=0;i<5;i++)beachLounger(24+i*5,-316,.15);
 beachPirogue(150,-327,.05,0xd9a23d);
 // Cocotiers enregistrés après l'initialisation des tableaux de végétation.
 // Panneaux de secteur sur le front de mer.
 const beachSigns=[[-180,'FIDJROSSÈ'],[45,'FRONT DE MER'],[230,'PLAGE EREVAN']];
 for(const [x,name] of beachSigns){
  const s=label(name,'#08704b');s.scale.set(13,3.25,1);s.position.set(x,5.8,-280);scene.add(s);
 }
}
buildCotonouBeaches();

lateriteTex.repeat.set(420,420);
{const gnd=mesh(new T.PlaneGeometry(2600,2600).rotateX(-Math.PI/2),L(0xffffff,{map:lateriteTex}),0,-.05,0,scene,true);
 const sand=mesh(new T.PlaneGeometry(900,60).rotateX(-Math.PI/2),L(0xe4cf9e),0,0,-307,scene,true);
 mesh(new T.PlaneGeometry(900,3).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.65}),0,.02,-336,scene,true);}
seaTex.repeat.set(70,45);
const sea=mesh(new T.PlaneGeometry(2600,1200).rotateX(-Math.PI/2),S(0x2a7f9c,.18,.1,{map:seaTex}),0,.01,-935,scene,true);

/* routes */
const roadMat=new T.MeshStandardMaterial({map:asphaltTex,bumpMap:asphaltTex,bumpScale:.035,roughness:.97,metalness:.005,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function roadGeo(len,alongX){const g=new T.PlaneGeometry(RW,len).rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len/24);if(alongX)g.rotateY(Math.PI/2);return g;}
{const rgx=roadGeo(640,true),rgz=roadGeo(640,false);
 for(const r of ROADS){const a=mesh(rgx,roadMat,0,.02,r,scene,true),b=mesh(rgz,roadMat,r,.06,0,scene,true);}}
const inters=[];for(const cx of ROADS)for(const cz of ROADS)inters.push([cx,cz]);
{const im=new T.InstancedMesh(new T.PlaneGeometry(RW,RW).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:plainAsphalt,roughness:.96,metalness:.01,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),inters.length);
 const zm=new T.InstancedMesh(new T.PlaneGeometry(3,RW).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:zebraTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),inters.length*4);
 const d=new T.Object3D();let k=0;
 inters.forEach(([cx,cz],i)=>{d.rotation.set(0,0,0);d.position.set(cx,.10,cz);d.updateMatrix();im.setMatrixAt(i,d.matrix);
   [[8.8,0,0],[-8.8,0,0],[0,8.8,1],[0,-8.8,1]].forEach(([ox,oz,rot])=>{d.position.set(cx+ox,.14,cz+oz);d.rotation.set(0,rot?Math.PI/2:0,0);d.updateMatrix();zm.setMatrixAt(k++,d.matrix);});});
 im.receiveShadow=true;zm.receiveShadow=true;scene.add(im,zm);}
/* Chenal lagunaire et deux ponts routiers : extension jouable du secteur oriental. */
const lagoonWaterMat=new T.MeshStandardMaterial({color:0xffffff,map:seaTex,bumpMap:seaTex,bumpScale:.028,roughness:.28,metalness:.055,transparent:true,opacity:.96});
const lagoonBankMat=new T.MeshStandardMaterial({color:0xb9ad94,roughness:.96});
const bridgeConcrete=new T.MeshStandardMaterial({color:0xaaa99f,roughness:.86});
const bridgeRail=new T.MeshStandardMaterial({color:0x777d7d,roughness:.58,metalness:.35});
function buildLagoonAndBridges(){
  mesh(new T.PlaneGeometry(390,40).rotateX(-Math.PI/2),lagoonWaterMat,340,-.015,300,scene,true);
  for(const z of [278,322]){
    mesh(BG(390,.42,4.2),lagoonBankMat,340,.02,z,scene,true);
    for(let x=160;x<=520;x+=24){
      if([270,315].some(cx=>Math.abs(x-cx)<13))continue;
      const rock=new T.Mesh(BG(2.2,.42,1.2),bridgeConcrete);rock.position.set(x,.28,z+(z<300?1.4:-1.4));rock.rotation.y=(x%3)*.035;scene.add(rock);
    }
  }
  for(const cx of [270,315]){
    mesh(BG(18,.72,58),bridgeConcrete,cx,.18,300,scene,true);
    mesh(new T.PlaneGeometry(12.8,56).rotateX(-Math.PI/2),roadMat,cx,.56,300,scene,true);
    for(const sx of [-1,1]){
      mesh(BG(.48,1.35,58),bridgeRail,cx+sx*8.55,1.12,300,scene,true);
      for(let z=274;z<=326;z+=4.5)mesh(BG(.18,1.05,.2),bridgeRail,cx+sx*8.55,.72,z,scene,true);
      mesh(BG(3.1,.18,58),lagoonBankMat,cx+sx*6.45,.62,300,scene,true);
    }
    for(let z=282;z<=318;z+=12){
      mesh(BG(2.2,2.2,2.2),bridgeConcrete,cx,-.72,z,scene,true);
      mesh(BG(2.8,.28,2.8),bridgeConcrete,cx,-1.78,z,scene,true);
    }
    for(let z=278;z<=322;z+=8)mesh(BG(.16,.025,3.5),new T.MeshBasicMaterial({color:0xf0ead8}),cx,.585,z,scene,true);
    const plate=label(cx===270?'PONT PRINCIPAL':'PONT PARALLÈLE','#315d69');plate.scale.set(12,3,1);plate.position.set(cx,4.1,268);scene.add(plate);
  }
  mesh(new T.PlaneGeometry(13.5,112).rotateX(-Math.PI/2),roadMat,315,.07,300,scene,true);
  const name=label('CHENAL LAGUNAIRE','#17677b');name.scale.set(22,5.5,1);name.position.set(390,6,300);scene.add(name);
}
buildLagoonAndBridges();
/* ralentisseurs (dos d'âne) */
const BUMPS=[];
{const bg=new T.BoxGeometry(RW,.26,.9),bm=new T.MeshLambertMaterial({map:bumpTex});
 for(let i=0;i<22;i++){const axis=rng()<.5?'x':'z',road=pick(ROADS),c=Math.round(R(-2,2))*SP+(rng()<.5?-30:30);if(Math.abs(c)>250)continue;BUMPS.push({axis,road,c});}
 const im=new T.InstancedMesh(bg,bm,BUMPS.length),d=new T.Object3D();
 BUMPS.forEach((b,i)=>{d.rotation.set(0,b.axis==='x'?Math.PI/2:0,0);if(b.axis==='x')d.position.set(b.c,.09,b.road);else d.position.set(b.road,.12,b.c);d.updateMatrix();im.setMatrixAt(i,d.matrix);});
 im.castShadow=true;im.receiveShadow=true;scene.add(im);}

/* dalles de blocs */
const blocks=[];
for(let bi=-3;bi<=2;bi++)for(let bj=-3;bj<=2;bj++)blocks.push({bi,bj,cx:(bi+.5)*SP,cz:(bj+.5)*SP,key:bi+','+bj});
{const slabGeo=new T.BoxGeometry(BH*2,.3,BH*2),uv=slabGeo.attributes.uv;
 for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);if(f===2||f===3)continue;uv.setXY(i,uv.getX(i)*BH*2/2.4,uv.getY(i));}
 slabTopTex.repeat.set(6,6);
 const side=new T.MeshLambertMaterial({map:curbTex}),top=new T.MeshLambertMaterial({map:slabTopTex});
 for(const b of blocks){const m=mesh(slabGeo,[side,side,top,side,side,side],b.cx,.15,b.cz,scene,true);}}

/* bâtiments */
lm.textContent='Construction des bâtiments';
const shopMats=SHOP.map(c=>new T.MeshLambertMaterial({map:shopTex(c),vertexColors:true,color:0xffffff}));
const shopSignMats=['ALIMENTATION','PHARMACIE','COIFFURE','COUTURE','ATELIER','TÉLÉPHONIE','MAQUIS','QUINCAILLERIE','BOUTIQUE'].map((name,i)=>{
  const tex=ctex(512,128,(g,w,h)=>{const colors=['#176b45','#b52e2e','#244f7e','#8a552c','#5a3b78'];g.fillStyle=colors[i%colors.length];g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.13)';g.fillRect(0,0,w,15);g.fillStyle='#f6e7bd';g.fillRect(0,h-9,w,9);g.strokeStyle='#f6e7bd';g.lineWidth=7;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#fffaf0';let fs=55;g.font='bold '+fs+'px Arial,sans-serif';while(g.measureText(name).width>w-42&&fs>25){fs-=3;g.font='bold '+fs+'px Arial,sans-serif';}g.textAlign='center';g.textBaseline='middle';g.fillText(name,w/2,h/2+3);},{rep:false});
  return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.012,roughness:.86,metalness:0,vertexColors:true,color:0xffffff});
});
const upperMats=[0,1,2].map(v=>{const t=upperTex(v);return new T.MeshStandardMaterial({map:t[0],bumpMap:t[0],bumpScale:.008,emissiveMap:t[1],emissive:0x000000,roughness:.82,metalness:0,vertexColors:true,color:0xffffff});});
const roofMat=new T.MeshStandardMaterial({map:concTex,bumpMap:concTex,bumpScale:.025,vertexColors:true,color:0xffffff,roughness:.91,metalness:.005});
const toleMat=new T.MeshStandardMaterial({map:toleTex,bumpMap:toleTex,bumpScale:.018,roughness:.78,metalness:.08,vertexColors:true,color:0xffffff});
const TINTS=[0xe8d7b0,0xd9a066,0xe9e4da,0xcfa57a,0xb7c4cc,0xf3ead6,0xc97b5a,0xa7b8a2,0xe4c46c,0x9ab6c9,0xd8a0a0,0xbfd3a8];
const TOLE=[0xb5502e,0x9aa0a5,0x3a6a8a,0x3a7a4a,0x8a3a2a];

/* façades détaillées : vitrages, encadrements, seuils et balcons */
const facadeGlass=S(0x527078,.22,.12,{transparent:true,opacity:.88});
const facadeFrame=S(0xd8c9aa,.72,0);
const facadeDark=S(0x55483b,.86,0);
const facadeMetal=S(0x454b4b,.38,.62);
function facadeDetails(B,x,z,w,d,baseTop,upperTop,kind){
  const levels=[.95];
  for(let y=4.9;y<upperTop-1;y+=3.35)levels.push(y);
  const front=(side)=>{
    const faceZ=z+side*(d/2+.035),sign=side;
    if(kind==='shop'){
      const doorW=Math.min(1.25,w*.19),doorH=2.65,winW=Math.max(1.15,w*.30);
      B.add(BG(doorW,doorH,.055),facadeDark,x-w*.29,doorH/2+.3,faceZ,0,[1,1,1]);
      B.add(BG(.055,doorH+.08,.09),facadeFrame,x-w*.29-doorW/2,.3+doorH/2,faceZ,0,[1,1,1]);
      B.add(BG(.055,doorH+.08,.09),facadeFrame,x-w*.29+doorW/2,.3+doorH/2,faceZ,0,[1,1,1]);
      B.add(BG(winW,1.75,.055),facadeGlass,x+w*.22,1.28,faceZ,0,[1,1,1]);
      B.add(BG(winW+.12,.075,.10),facadeFrame,x+w*.22,.39,faceZ,0,[1,1,1]);
      B.add(BG(winW+.12,.075,.10),facadeFrame,x+w*.22,2.17,faceZ,0,[1,1,1]);
      B.add(BG(.065,1.82,.10),facadeFrame,x+w*.22-winW/2,1.28,faceZ,0,[1,1,1]);
      B.add(BG(.065,1.82,.10),facadeFrame,x+w*.22+winW/2,1.28,faceZ,0,[1,1,1]);
      B.add(BG(w*.84,.34,.16),pick(shopSignMats),x,.3+3.15,faceZ,0,[1,1,1]);
      B.add(BG(w*.88,.12,.20),facadeMetal,x,.3+2.98,faceZ,0,[1,1,1]);
    }else{
      const count=Math.max(1,Math.floor(w/3.1)),ww=Math.min(1.35,(w/count)*.48),wh=1.45;
      for(const y of levels){
        if(y>upperTop-1.1)continue;
        for(let i=0;i<count;i++){
          const px=x-w/2+(i+.5)*w/count;
          B.add(BG(ww,wh,.055),facadeGlass,px,y,faceZ,0,[1,1,1]);
          for(const dx of [-1,1])B.add(BG(.055,wh+.1,.09),facadeFrame,px+dx*ww/2,y,faceZ,0,[1,1,1]);
          for(const dy of [-1,1])B.add(BG(ww+.1,.055,.09),facadeFrame,px,y+dy*wh/2,faceZ,0,[1,1,1]);
          B.add(BG(.045,wh,.035),facadeFrame,px,y,faceZ+sign*.045,0,[1,1,1]);
          B.add(BG(ww+.2,.09,.28),facadeFrame,px,y-wh/2-.12,faceZ+sign*.06,0,[1,1,1]);
          if(kind==='mid'||kind==='tower'){
            B.add(BG(ww+.18,.055,.48),facadeMetal,px,y-wh/2-.02,faceZ+sign*.22,0,[1,1,1]);
            B.add(BG(.045,.48,.045),facadeMetal,px-ww/2,y-wh/2-.25,faceZ+sign*.42,0,[1,1,1]);
            B.add(BG(.045,.48,.045),facadeMetal,px+ww/2,y-wh/2-.25,faceZ+sign*.42,0,[1,1,1]);
          }
        }
      }
    }
  };
  front(-1);front(1);
  if(kind!=='shop'){
    for(const side of [-1,1]){
      const faceX=x+side*(w/2+.035),count=Math.max(1,Math.floor(d/3.3));
      for(const y of levels){if(y>upperTop-1.1)continue;for(let i=0;i<count;i++){
        const pz=z-d/2+(i+.5)*d/count;
        B.add(BG(.055,1.25,Math.min(1.15,d/count*.48)),facadeGlass,faceX,y,pz,Math.PI/2,[1,1,1]);
        B.add(BG(.09,1.4,.055),facadeFrame,faceX+side*.045,y,pz,Math.PI/2,[1,1,1]);
      }}
    }
  }
}

function gableGeo(w,d,h,ov){const a=w/2+ov,b=d/2+ov,P=[],N=[],U=[];
  const quad=(p0,p1,p2,p3,n,u)=>{[p0,p1,p2,p0,p2,p3].forEach(p=>P.push(p[0],p[1],p[2]));for(let i=0;i<6;i++)N.push(n[0],n[1],n[2]);U.push(u[0],u[1],u[2],u[3],u[4],u[5],u[0],u[1],u[4],u[5],u[6],u[7]);};
  const sl=Math.hypot(b,h),nl=Math.hypot(b,h);
  quad([-a,0,b],[a,0,b],[a,h,0],[-a,h,0],[0,b/nl,h/nl],[0,0,w/2,0,w/2,sl/2,0,sl/2]);
  quad([a,0,-b],[-a,0,-b],[-a,h,0],[a,h,0],[0,b/nl,-h/nl],[0,0,w/2,0,w/2,sl/2,0,sl/2]);
  for(const s of [1,-1]){const t=s>0?[[a,0,b],[a,0,-b],[a,h,0]]:[[-a,0,-b],[-a,0,b],[-a,h,0]];t.forEach(p=>{P.push(p[0],p[1],p[2]);N.push(s,0,0);U.push(0,0);});}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g;}
function flatRoof(B,x,z,w,d,top,tint,kind){
  const gray=[.62,.6,.57];B.add(BG(w+.2,.32,d+.2),roofMat,x,top+.16,z,0,gray);
  for(const [px,pz,pw,pd] of [[0,-d/2,w,.22],[0,d/2,w,.22],[-w/2,0,.22,d],[w/2,0,.22,d]])B.add(BG(pw+.0,.55,pd),roofMat,x+px,top+.6,z+pz,0,tint);
  if(rng()<.5){const tx=x+R(-w/4,w/4),tz=z+R(-d/4,d/4);B.add(CG(.85,.85,1.5,10),roofMat,tx,top+2.2,tz,0,[.1,.16,.22]);for(const [lx,lz] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])B.add(BG(.1,1,.1),roofMat,tx+lx,top+.9,tz+lz,0,[.3,.3,.3]);}
  if(rng()<.5)B.add(BG(.9,.7,.6),roofMat,x+R(-w/3,w/3),top+.7,z+R(-d/3,d/3),0,[.75,.75,.75]);
  if(rng()<.4){B.add(CG(.03,.03,4,4),roofMat,x+R(-w/3,w/3),top+2.4,z+R(-d/3,d/3),0,[.2,.2,.2]);}
  if(kind!=='shop'||rng()<.5){for(let i=0;i<3;i++)B.add(BG(.12,1.1,.12),roofMat,x+R(-w/2+.5,w/2-.5),top+1.2,z+R(-d/2+.5,d/2-.5),0,[.45,.28,.2]);} // fers à béton en attente
}
function unit(B,x,z,w,d,kind){
  for(const r of reserved){if(Math.abs(x-r.x)<w/2+r.r&&Math.abs(z-r.z)<d/2+r.r)return;}
  const tint=col(pick(TINTS)).toArray(),hg=3.9,uo=rng();let hu=0;
  if(kind==='house')hu=3.3;else if(kind==='mid')hu=Math.floor(R(2,4.99))*3.4;else if(kind==='tower')hu=Math.floor(R(5,8.99))*3.4;
  B.add(boxUV(w,hg,d,16,hg,uo),pick(shopMats),x,.3+hg/2,z,0,[1,1,1]);let top=.3+hg;
  if(hu>0){B.add(boxUV(w,hu,d,16,6.8,uo),pick(upperMats),x,top+hu/2,z,0,tint);top+=hu;}
  if(kind==='house'&&rng()<.55){const gh=Math.min(w,d)*.26+.6,tc=col(pick(TOLE)).toArray(),alongX=w>=d;
    B.add(gableGeo(alongX?w:d,alongX?d:w,gh,.5),toleMat,x,top,z,alongX?0:Math.PI/2,tc);B.add(BG(w+.1,.25,d+.1),roofMat,x,top+.12,z,0,[.6,.58,.55]);}
  else flatRoof(B,x,z,w,d,top,tint,kind);
  facadeDetails(B,x,z,w,d,3.9,top,kind);
  addCol({x0:x-w/2-.15,x1:x+w/2+.15,z0:z-d/2-.15,z1:z+d/2+.15});
}
const treeSpots=[],palmSpots=[];
for(let i=0;i<22;i++){const x=-420+i*39;addPalm(x,-276+(i%3)*2,.82+(i%4)*.1);}
function addTree(x,z,s){treeSpots.push([x,z,s||1]);addCirc(x,z,.5);}
function addPalm(x,z,s){palmSpots.push([x,z,s||1]);addCirc(x,z,.4);}
const wallMat=new T.MeshStandardMaterial({map:concTex,bumpMap:concTex,bumpScale:.045,vertexColors:true,color:0xffffff,roughness:.94,metalness:0});
function districtNameForBlock(b){
  if(b.bj<=-2)return 'FIDJROSSÈ';
  if(b.bi>=1&&b.bj>=0)return 'AKPAKPA';
  if(b.bi<=-1&&b.bj<=0)return 'CADJÈHOUN';
  if(Math.abs(b.bi)<=1&&Math.abs(b.bj)<=1)return 'GANHI';
  return 'COTONOU';
}
function genBlock(b){
  const B=new Batch(),district=districtNameForBlock(b),central=Math.hypot(b.cx,b.cz)<170;
  const pk=()=>{const r=rng();
    if(district==='GANHI')return r<.36?'shop':r<.48?'house':r<.78?'mid':'tower';
    if(district==='AKPAKPA')return r<.2?'shop':r<.78?'house':r<.97?'mid':'tower';
    if(district==='CADJÈHOUN')return r<.24?'shop':r<.72?'house':r<.96?'mid':'tower';
    if(district==='FIDJROSSÈ')return r<.2?'shop':r<.86?'house':r<.99?'mid':'tower';
    return central?(r<.28?'shop':r<.5?'house':r<.8?'mid':'tower'):(r<.42?'shop':r<.82?'house':r<.95?'mid':'tower');
  };
  const rows=[{ax:'x',fix:-35,sg:1,from:-35,to:35,dm:16},{ax:'x',fix:35,sg:-1,from:-35,to:35,dm:16},{ax:'z',fix:-35,sg:1,from:-19,to:19,dm:14},{ax:'z',fix:35,sg:-1,from:-19,to:19,dm:14}];
  for(const rd of rows){let t=rd.from;while(t<rd.to-6){let w=Math.min(R(8,17),rd.to-t);if(rd.to-t-w<6)w=rd.to-t;const d=R(11,rd.dm),al=t+w/2,pp=rd.fix+rd.sg*d/2;
      if(rd.ax==='x')unit(B,b.cx+al,b.cz+pp,w,d,pk());else unit(B,b.cx+pp,b.cz+al,d,w,pk());t+=w+(rng()<.2?R(2,4):0);}}
  // Maisons basses au cœur de cours clôturées, avec portails et murs crépis.
  for(const [ox,oz] of [[-14,-12],[14,-12],[-14,12],[14,12]]){
    const x=b.cx+ox,z=b.cz+oz,w=5.8,d=6.8,h=3.2;let ok=true;
    for(const r of reserved)if(Math.abs(x-r.x)<w/2+r.r+5&&Math.abs(z-r.z)<d/2+r.r+5)ok=false;if(!ok)continue;
    const tint=col(pick(TINTS)).toArray(),tc=col(pick(TOLE)).toArray();
    B.add(boxUV(w,h,d,8,3.2,rng()),wallMat,x,.3+h/2,z,0,tint);B.add(gableGeo(w,d,1.5,.45),toleMat,x,.3+h,z,0,tc);
    const wy=1.12,wh=1.64,ww=12.4,wl=10.8,wc=col(0xd8c7a6).toArray();
    B.add(BG(ww,wh,.28),wallMat,x,.3+wy,z-wl/2,0,wc);
    for(const side of [-1,1])B.add(BG((ww-3.2)/2,wh,.28),wallMat,x+side*(ww+3.2)/4,.3+wy,z+wl/2,0,wc);
    B.add(BG(.28,wh,wl),wallMat,x-ww/2,.3+wy,z,0,wc);B.add(BG(.28,wh,wl),wallMat,x+ww/2,.3+wy,z,0,wc);
    for(const side of [-1,1])B.add(BG(.32,2.15,.38),wallMat,x+side*1.78,.3+1.38,z+wl/2,0,col(0x4c514d).toArray());
    addCol({x0:x-w/2-.1,x1:x+w/2+.1,z0:z-d/2-.1,z1:z+d/2+.1});
    addCol({x0:x-ww/2,x1:x+ww/2,z0:z-wl/2-.15,z1:z-wl/2+.15});
    for(const side of [-1,1])addCol({x0:x+side*(ww+3.2)/4-(ww-3.2)/4,x1:x+side*(ww+3.2)/4+(ww-3.2)/4,z0:z+wl/2-.15,z1:z+wl/2+.15});
    addCol({x0:x-ww/2-.15,x1:x-ww/2+.15,z0:z-wl/2,z1:z+wl/2});addCol({x0:x+ww/2-.15,x1:x+ww/2+.15,z0:z-wl/2,z1:z+wl/2});
  }
  B.build(scene);
  for(let i=0;i<9;i++){const x=b.cx+R(-30,30),z=b.cz+R(-28,28);if(reserved.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+3))continue;if(rng()<.35)addPalm(x,z,R(.9,1.2));else addTree(x,z,R(.9,1.3));}
}
function edgeTrees(b,chance){for(const side of [[1,0],[-1,0],[0,1],[0,-1]])for(let u=-30;u<=30;u+=14){if(rng()>chance)continue;
  const o=36.6,x=b.cx+(side[0]?side[0]*o:u+R(-2,2)),z=b.cz+(side[1]?side[1]*o:u+R(-2,2));if(reserved.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+1))continue;
  if(rng()<.38)addPalm(x,z,R(.9,1.15));else addTree(x,z,R(.8,1.2));}}
const lampPos=[];
function edgeLamps(b){for(const side of [[1,0],[-1,0],[0,1],[0,-1]])for(const u of [-20,20]){const o=37.2;lampPos.push([b.cx+(side[0]?side[0]*o:u),b.cz+(side[1]?side[1]*o:u),side[0],side[1]]);}}

/* mobilier urbain de Cotonou : bancs, corbeilles, panneaux et étals */
const streetSteel=new T.MeshStandardMaterial({color:0x454c4b,roughness:.68,metalness:.58});
const streetWood=new T.MeshStandardMaterial({color:0x9a6840,roughness:.86});
const streetConcrete=new T.MeshStandardMaterial({color:0xb9b3a6,roughness:.92});
const binGreen=new T.MeshStandardMaterial({color:0x267b55,roughness:.78,metalness:.12});
const adWhite=new T.MeshStandardMaterial({color:0xf0e8d5,roughness:.82});
const stallFabric=[0xd94a3d,0xf0d24a,0x278454,0xece5d6].map(color=>new T.MeshStandardMaterial({color,roughness:.9,side:T.DoubleSide}));
function streetBench(x,z,rot){
 const g=new T.Group();g.position.set(x,.32,z);g.rotation.y=rot||0;
 for(let i=0;i<4;i++){const sl=new T.Mesh(BG(1.75,.095,.13),streetWood);sl.position.set(0,.48,-.18+i*.12);sl.castShadow=true;g.add(sl);}
 for(const sx of [-.68,.68]){
  const leg=new T.Mesh(BG(.09,.47,.48),streetSteel);leg.position.set(sx,.23,-.01);leg.castShadow=true;g.add(leg);
  const back=new T.Mesh(BG(.09,.72,.09),streetSteel);back.position.set(sx,.78,-.27);g.add(back);
 }
 for(let i=0;i<3;i++){const sl=new T.Mesh(BG(1.75,.105,.09),streetWood);sl.position.set(0,.75+i*.17,-.29);sl.castShadow=true;g.add(sl);}
 scene.add(g);
}
function streetBin(x,z){
 const g=new T.Group();g.position.set(x,.32,z);
 const body=new T.Mesh(new T.CylinderGeometry(.28,.34,.78,12),binGreen);body.position.y=.39;body.castShadow=true;g.add(body);
 const rim=new T.Mesh(new T.TorusGeometry(.29,.035,6,16),streetSteel);rim.rotation.x=Math.PI/2;rim.position.y=.79;g.add(rim);
 const lid=new T.Mesh(new T.CylinderGeometry(.31,.31,.075,12),streetSteel);lid.position.y=.83;g.add(lid);
 const slot=new T.Mesh(BG(.22,.055,.018),streetSteel);slot.position.set(0,.61,.281);g.add(slot);
 for(let i=0;i<8;i++){const rib=new T.Mesh(BG(.018,.58,.018),streetSteel);rib.position.set(Math.sin(i*Math.PI/4)*.29,.39,Math.cos(i*Math.PI/4)*.29);g.add(rib);}
 scene.add(g);
}
function streetBillboard(x,z,rot,text){
 const g=new T.Group();g.position.set(x,.32,z);g.rotation.y=rot||0;
 const poleMat=streetSteel;
 for(const sx of [-1.05,1.05]){const p=new T.Mesh(CG(.055,.075,2.6,8),poleMat);p.position.set(sx,1.3,0);p.castShadow=true;g.add(p);}
 const board=new T.Mesh(BG(2.35,1.05,.12),adWhite);board.position.y=2.45;board.castShadow=true;g.add(board);
 const tx=ctex(512,256,(ctx,w,h)=>{ctx.fillStyle='#f5eee0';ctx.fillRect(0,0,w,h);ctx.fillStyle='#087b4d';ctx.fillRect(0,0,w,54);ctx.fillStyle='#fff';ctx.font='bold 35px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('COTONOU',w/2,28);ctx.fillStyle='#24352c';ctx.font='bold 42px Arial';ctx.fillText(text,w/2,145);ctx.fillStyle='#e2b43e';ctx.fillRect(18,218,w-36,9);},{rep:false});
 const face=new T.Mesh(BG(2.22,.92,.025),new T.MeshBasicMaterial({map:tx}));face.position.set(0,2.45,.071);g.add(face);
 scene.add(g);
}
function streetVendor(x,z,rot){
 const g=new T.Group();g.position.set(x,.32,z);g.rotation.y=rot||0;
 const wood=new T.MeshStandardMaterial({color:0x805637,roughness:.9});
 const table=new T.Mesh(BG(1.75,.13,.78),wood);table.position.y=.92;table.castShadow=true;g.add(table);
 for(const sx of [-.72,.72])for(const sz of [-.28,.28]){const leg=new T.Mesh(BG(.075,.9,.075),streetSteel);leg.position.set(sx,.45,sz);g.add(leg);}
 const canopy=new T.Mesh(BG(2.05,.09,1.18),stallFabric[Math.floor(Math.abs(x+z))%stallFabric.length]);canopy.position.y=2.08;canopy.castShadow=true;g.add(canopy);
 for(const sx of [-.88,.88])for(const sz of [-.48,.48]){const post=new T.Mesh(CG(.035,.045,1.18,6),streetSteel);post.position.set(sx,1.48,sz);g.add(post);}
 for(let i=0;i<5;i++){const goods=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshStandardMaterial({color:[0xc64c35,0xd6a52d,0x5c9b47,0xe4d6b5,0x8d5c39][i],roughness:.9}));goods.position.set(-.62+i*.3,1.09,.02);goods.scale.set(1,.72,1);g.add(goods);}
 scene.add(g);
}
function streetShelter(x,z,rot){
 const g=new T.Group();g.position.set(x,.32,z);g.rotation.y=rot||0;
 for(const sx of [-1.55,1.55])for(const sz of [-.68,.68]){const p=new T.Mesh(CG(.045,.06,2.25,8),streetSteel);p.position.set(sx,1.12,sz);g.add(p);}
 const roof=new T.Mesh(BG(3.35,.13,1.55),new T.MeshStandardMaterial({color:0x397b78,roughness:.7,metalness:.22}));roof.position.y=2.3;g.add(roof);
 const seat=new T.Mesh(BG(2.35,.12,.42),streetWood);seat.position.set(0,.62,.28);g.add(seat);
 for(const sx of [-1.1,1.1]){const leg=new T.Mesh(BG(.07,.58,.07),streetSteel);leg.position.set(sx,.3,.28);g.add(leg);}
 const glass=new T.Mesh(BG(2.95,1.1,.035),new T.MeshStandardMaterial({color:0x9bbfc0,transparent:true,opacity:.28,roughness:.2,metalness:.1}));glass.position.set(0,1.38,-.62);g.add(glass);
 scene.add(g);
}
function buildStreetFurniture(b,sp){
 const sides=[{x:-1,z:0,rot:Math.PI/2},{x:1,z:0,rot:-Math.PI/2},{x:0,z:-1,rot:0},{x:0,z:1,rot:Math.PI}];
 const place=(side,offset,radius)=>[b.cx+side.x*radius+(side.x?0:offset),b.cz+side.z*radius+(side.z?0:offset)];
 const chosen=sides[(Math.abs(b.bi*7+b.bj*11)%4)],benchAt=place(chosen,-17,39.1);
 if(sp!=='stadium'&&sp!=='plaza')streetBench(benchAt[0],benchAt[1],chosen.rot);
 const binSide=sides[(Math.abs(b.bi*3+b.bj*5+1)%4)],binAt=place(binSide,0,38.7);
 streetBin(binAt[0],binAt[1]);
 if(sp!=='stadium'&&sp!=='plaza'&&Math.abs(b.bi+b.bj)%2===0){const second=place(binSide,17,38.7);streetBin(second[0],second[1]);}
 const adSide=sides[(Math.abs(b.bi*5-b.bj*3+2)%4)],adAt=place(adSide,19,39.3);
 streetBillboard(adAt[0],adAt[1],adSide.rot,sp==='market'?'MARCHÉ DANTOKPA':districtNameForBlock(b));
 if(sp==='market'||(sp!=='stadium'&&sp!=='plaza'&&Math.abs(b.bi*2+b.bj)%3===0)){
  const vSide=sides[(Math.abs(b.bi*9+b.bj*2+3)%4)],vAt=place(vSide,-3,38.9);
  streetVendor(vAt[0],vAt[1],vSide.rot);
 }
 if(sp==='school'||sp==='admin')streetShelter(b.cx+39.2,b.cz+8,Math.PI/2);
}


/* lieux spéciaux */
lm.textContent='Lieux emblématiques';
const SPECIAL={'0,-3':'plaza','2,-2':'stadium','-2,1':'market','1,1':'station','-2,-1':'park','1,-2':'school','-1,-2':'admin','-1,-1':'cathedral','-3,2':'souvenir','2,2':'bulgarie','-3,-1':'independence','2,0':'lenine','1,-3':'bioguera'};
const stationC={x:135,z:135},statueC={x:45,z:-228};
const bronze=S(0x9a6a30,.42,.85);

/* Places publiques : pavage, mobilier et monuments retravaillés */
const civicStone=new T.MeshStandardMaterial({color:0xb9b4a8,roughness:.88});
const civicGranite=new T.MeshStandardMaterial({color:0x555b5d,roughness:.72});
const civicBronze=new T.MeshStandardMaterial({color:0x79502e,roughness:.38,metalness:.72});
const civicGold=new T.MeshStandardMaterial({color:0x9b7040,roughness:.42,metalness:.68});
const civicGrass=new T.MeshStandardMaterial({color:0x397a43,roughness:1});
const civicGlass=new T.MeshStandardMaterial({color:0x8eb2b4,roughness:.2,metalness:.15});
function civicSegment(g,a,b,r1,r2,mat,radial){
 const A=V(a[0],a[1],a[2]),B=V(b[0],b[1],b[2]),d=B.clone().sub(A),len=d.length();
 const o=new T.Mesh(new T.CylinderGeometry(r2||r1,r1,len,radial||12),mat);
 o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
}
function civicSphere(g,mat,x,y,z,sx,sy,sz,detail){
 const o=new T.Mesh(new T.SphereGeometry(1,detail||18,12),mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
}
function civicLamp(x,z){
 const g=new T.Group();g.position.set(x,.35,z);
 civicSegment(g,[0,0,0],[0,4.1,0],.09,.055,civicGranite,10);
 civicSegment(g,[0,3.8,0],[.65,4.35,0],.055,.045,civicGranite,8);
 const cap=new T.Mesh(new T.SphereGeometry(.19,12,8),new T.MeshBasicMaterial({color:0xffe4a0}));cap.position.set(.68,4.34,0);g.add(cap);scene.add(g);
}
function civicSquareGround(b,variant){
 const x=b.cx,z=b.cz;
 const slab=new T.MeshStandardMaterial({color:variant==='souvenir'?0xaaa99f:0xc9c1ae,roughness:.95});
 mesh(new T.PlaneGeometry(74,74).rotateX(-Math.PI/2),slab,x,.34,z,scene,true);
 // Couronne de bordure et anneau de circulation piétonne.
 mesh(new T.CylinderGeometry(31,31,.22,64),civicGranite,x,.47,z,scene,true);
 mesh(new T.CylinderGeometry(29.8,29.8,.13,64),slab,x,.62,z,scene,true);
 mesh(new T.TorusGeometry(25.5,.16,8,64),civicGold,x,.76,z,scene,true);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,px=x+Math.cos(a)*27.4,pz=z+Math.sin(a)*27.4;
  mesh(new T.BoxGeometry(2.5,.13,.42),civicGranite,px,.74,pz,scene,true).rotation.y=-a;
 }
 // Dalles radiales, joints et quatre zones plantées.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,px=x+Math.cos(a)*16.5,pz=z+Math.sin(a)*16.5;
  const tile=mesh(new T.BoxGeometry(13,.055,1.15),i%2?civicStone:civicGranite,px,.72,pz,scene,true);tile.rotation.y=-a;
 }
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  mesh(BG(13,.22,13),civicGrass,x+sx*25,.62,z+sz*25,scene,true);
  for(let n=0;n<3;n++)addTree(x+sx*(21+n*2),z+sz*(21+n*2),.78);
  streetBench(x+sx*19,z-sz*24,Math.atan2(-sx,sz));
  streetBin(x+sx*28,z-sz*28);
 }
 for(let i=0;i<8;i++){const a=i*Math.PI/4;civicLamp(x+Math.cos(a)*30,z+Math.sin(a)*30);}
}
function buildBioGuera(b){
 const x=b.cx,z=b.cz;civicSquareGround(b,'bio');
 const plinth=new T.Group();plinth.position.set(x,.75,z);scene.add(plinth);
 const concrete=new T.MeshStandardMaterial({color:0xaaa99f,roughness:.9});
 const dark=new T.MeshStandardMaterial({color:0x363b3b,roughness:.64,metalness:.25});
 const copper=new T.MeshStandardMaterial({color:0x98663a,roughness:.36,metalness:.78});
 const copperLight=new T.MeshStandardMaterial({color:0xb17a43,roughness:.34,metalness:.72});
 // Socle monumental à plusieurs niveaux, chanfreins et plaques.
 const base=new T.Mesh(BG(15,.85,10),dark);base.position.y=.45;base.castShadow=true;plinth.add(base);
 const step=new T.Mesh(BG(13.8,.55,8.8),concrete);step.position.y=1.1;step.castShadow=true;plinth.add(step);
 const upper=new T.Mesh(BG(11.8,.5,7.1),dark);upper.position.y=1.62;plinth.add(upper);
 const plaque=new T.Mesh(BG(5.5,1.15,.16),copper);plaque.position.set(0,2.15,3.62);plinth.add(plaque);
 const plaqueFace=new T.Mesh(BG(5.1,.82,.035),new T.MeshBasicMaterial({color:0xeadfc9}));plaqueFace.position.set(0,2.15,3.72);plinth.add(plaqueFace);
 // Cheval cabré : volumes anatomiques articulés, encolure, tête, poitrail et jambes.
 const horse=new T.Group();horse.position.set(-.4,2.0,0);horse.rotation.y=-.12;plinth.add(horse);
 civicSphere(horse,copper,0,2.35,0,2.05,.92,.78,24);
 civicSphere(horse,copperLight,-1.55,2.9,0,.8,.9,.72,20);
 civicSegment(horse,[-1.45,2.9,0],[-2.25,4.25,0],.62,.43,copper,18);
 civicSphere(horse,copperLight,-2.42,4.28,0,.56,.72,.46,20);
 civicSphere(horse,copper,-2.78,3.95,.02,.52,.32,.38,18);
 civicSphere(horse,copper,-2.08,4.82,0,.18,.22,.15,12);
 civicSphere(horse,copper,-2.62,4.82,.29,.09,.08,.07,10);
 civicSphere(horse,dark,-2.62,4.82,.36,.045,.045,.035,10);
 // Jambes arrière tendues et antérieures relevées, articulations distinctes.
 civicSegment(horse,[1.25,2.15,-.35],[2.25,1.15,-.42],.3,.22,copper,14);
 civicSegment(horse,[2.25,1.15,-.42],[3.15,.58,-.45],.22,.14,copperLight,12);
 civicSegment(horse,[1.15,2.1,.38],[2.05,1.25,.48],.28,.2,copper,14);
 civicSegment(horse,[2.05,1.25,.48],[2.85,.55,.5],.2,.13,copperLight,12);
 civicSegment(horse,[-1.25,2.8,-.35],[-1.95,3.75,-.4],.23,.17,copper,14);
 civicSegment(horse,[-1.95,3.75,-.4],[-1.65,4.35,-.42],.17,.12,copperLight,12);
 civicSegment(horse,[-1.1,2.75,.38],[-1.72,3.55,.46],.22,.16,copper,14);
 civicSegment(horse,[-1.72,3.55,.46],[-1.35,4.1,.48],.16,.11,copperLight,12);
 // Sabots, crinière, queue, harnais et selle.
 for(const q of [[3.15,.52,-.45],[2.85,.49,.5],[-1.65,4.35,-.42],[-1.35,4.1,.48]]){
  civicSphere(horse,dark,q[0],q[1],q[2],.23,.12,.17,10);
 }
 civicSegment(horse,[1.25,2.55,0],[2.6,3.4,0],.18,.09,copper,10);
 for(let n=0;n<7;n++)civicSegment(horse,[-2.2+n*.1,4.72-n*.12,-.08],[-2.75+n*.09,4.35-n*.12,-.1],.12,.025,dark,7);
 // Cavalier : bottes, jambes, buste, tête, turban, bras et lance.
 const rider=new T.Group();rider.position.set(-.65,5.25,0);rider.rotation.z=-.12;horse.add(rider);
 civicSphere(rider,dark,-.15,.12,-.42,.38,.68,.27,16);
 civicSphere(rider,copperLight,-.1,.45,.42,.38,.65,.28,16);
 civicSegment(rider,[-.28,.05,-.35],[-.95,.95,-.38],.18,.14,dark,12);
 civicSegment(rider,[-.95,.95,-.38],[-1.18,1.2,-.38],.14,.1,dark,12);
 civicSegment(rider,[.05,.08,.34],[.38,.95,.35],.19,.14,dark,12);
 civicSphere(rider,copperLight,0,1.42,.02,.38,.48,.34,18);
 civicSphere(rider,dark,0,1.82,.02,.42,.22,.38,16);
 civicSegment(rider,[.28,.95,.25],[.85,1.65,.2],.16,.12,copperLight,12);
 civicSegment(rider,[.85,1.65,.2],[1.1,2.15,.18],.12,.08,copperLight,12);
 civicSphere(rider,copperLight,1.1,2.15,.18,.13,.13,.13,10);
 // Lance dressée au-dessus du cavalier.
 civicSegment(rider,[1.12,1.95,.18],[1.35,5.6,.18],.075,.035,dark,8);
 civicSegment(rider,[1.35,5.6,.18],[1.35,6.1,.18],.045,.005,copperLight,8);
 // Arc et carquois visibles dans le dos.
 civicSegment(rider,[-.62,.85,-.42],[-.42,2.15,-.42],.055,.055,copperLight,8);
 civicSegment(rider,[-.42,2.15,-.42],[-.62,2.9,-.42],.055,.025,copperLight,8);
 for(let n=0;n<5;n++)civicSegment(rider,[-.38+n*.1,1.65,-.48],[-.2+n*.1,2.65,-.48],.025,.012,dark,6);
 // Hauteur totale de composition proche de 10 unités.
 const sign=label('CARREFOUR BIO GUERA - EREVAN','#7b4c26');sign.scale.set(24,6,1);sign.position.set(x,14,z+31);scene.add(sign);
 addCirc(x,z,19);
}
function buildCivicSquare(b,kind){
 const x=b.cx,z=b.cz;civicSquareGround(b,kind);
 const monument=new T.Group();monument.position.set(x,.8,z);scene.add(monument);
 const plinthMat=kind==='souvenir'?civicGranite:civicStone;
 const base=new T.Mesh(BG(13,.9,10),plinthMat);base.position.y=.5;base.castShadow=true;monument.add(base);
 const tier=new T.Mesh(BG(11.5,.38,8.5),civicStone);tier.position.y=1.12;monument.add(tier);
 if(kind==='souvenir'){
  // Groupe commémoratif : trois personnages debout et drapeau.
  for(let n=-1;n<=1;n++){
   const px=n*2.45;
   civicSphere(monument,civicBronze,px,2.15,0,.52,.68,.35,18);
   civicSegment(monument,[px,2.45,0],[px-.12,3.55,0],.32,.24,civicBronze,14);
   civicSphere(monument,civicBronze,px-.12,3.9,0,.27,.31,.25,14);
   civicSegment(monument,[px-.2,3.35,.1],[px+.15,4.35,.1],.13,.1,civicBronze,10);
   civicSegment(monument,[px+.15,4.35,.1],[px+.65,4.85,.1],.1,.07,civicBronze,10);
   civicSegment(monument,[px+.2,2.1,.05],[px+.4,1.1,.05],.17,.12,civicBronze,10);
   civicSegment(monument,[px-.2,2.1,-.05],[px-.55,1.1,-.05],.17,.12,civicBronze,10);
  }
  civicSegment(monument,[3.2,1.9,0],[3.2,7.4,0],.09,.055,civicGold,10);
  const flag=new T.Mesh(BG(2.6,1.25,.06),new T.MeshStandardMaterial({color:0x087b4b,side:T.DoubleSide,roughness:.8}));flag.position.set(4.45,6.85,0);flag.rotation.z=-.12;monument.add(flag);
 }else if(kind==='independence'){
  // Stèle commémorative en pierre, arêtes et plaque métallique.
  const shaft=new T.Mesh(BG(3.8,5.8,2.5),civicStone);shaft.position.y=4.1;shaft.castShadow=true;monument.add(shaft);
  const cap=new T.Mesh(BG(4.4,.35,3.1),civicGranite);cap.position.y=7.15;monument.add(cap);
  const plaque=new T.Mesh(BG(2.6,1.2,.08),civicGold);plaque.position.set(0,4.2,1.3);monument.add(plaque);
  civicSegment(monument,[-5,1.5,0],[5,1.5,0],.12,.12,civicGranite,10);
 }else if(kind==='bulgarie'){
  // Petite place-jardin : bassin peu profond, bordure, assises et végétation.
  const water=new T.Mesh(new T.CylinderGeometry(6.5,6.5,.16,48),civicGlass);water.position.y=1.45;monument.add(water);
  const rim=new T.Mesh(new T.TorusGeometry(6.5,.22,10,48),civicStone);rim.rotation.x=Math.PI/2;rim.position.y=1.55;monument.add(rim);
  const fountain=new T.Mesh(new T.CylinderGeometry(.32,.55,3.2,16),civicStone);fountain.position.y=3.1;monument.add(fountain);
  const jet=new T.Mesh(new T.SphereGeometry(.32,12,8),new T.MeshBasicMaterial({color:0xa5dbe9}));jet.position.y=4.85;monument.add(jet);
 }else{
  // Place Lénine : composition contemporaine sans statue historique inventée.
  const column=new T.Mesh(new T.CylinderGeometry(1.05,1.45,5.8,12),civicGranite);column.position.y=4.2;monument.add(column);
  const cap=new T.Mesh(new T.CylinderGeometry(1.7,1.7,.35,12),civicGold);cap.position.y=7.25;monument.add(cap);
  const plaque=new T.Mesh(BG(3.4,1,.08),civicStone);plaque.position.set(0,4.2,1.45);monument.add(plaque);
 }
 const names={souvenir:'PLACE DU SOUVENIR',bulgarie:'PLACE BULGARIE',independence:'PLACE DE L INDEPENDANCE',lenine:'PLACE LENINE'};
 const sign=label(names[kind]);sign.scale.set(21,5.25,1);sign.position.set(x,13.5,z+31);scene.add(sign);
}

function buildPlaza(b){
 const x=b.cx,z=b.cz;civicSquareGround(b,'amazone');
 // Socle monumental à plusieurs retraits et emmarchements.
 const base=new T.Group();base.position.set(statueC.x,.65,statueC.z);scene.add(base);
 const stone=new T.MeshStandardMaterial({color:0xaaa69c,roughness:.78});
 for(const [w,h,d,y] of [[16,.8,13,.4],[13,.55,10,1.05],[10,.42,8,1.53],[7,.35,6,1.92]]){
  const q=new T.Mesh(BG(w,h,d),stone);q.position.y=y;q.castShadow=true;q.receiveShadow=true;base.add(q);
 }
 const bronzeA=new T.MeshStandardMaterial({color:0x98663b,roughness:.35,metalness:.76});
 const darkA=new T.MeshStandardMaterial({color:0x4c4032,roughness:.52,metalness:.35});
 const statue=new T.Group();statue.position.set(0,2.1,0);base.add(statue);
 // Silhouette féminine verticale, volumes articulés et drapé.
 civicSphere(statue,bronzeA,0,4.1,0,.9,1.55,.58,24);
 civicSphere(statue,bronzeA,0,6.0,0,.78,.72,.5,20);
 civicSphere(statue,bronzeA,0,7.0,0,.46,.58,.42,18);
 civicSphere(statue,darkA,0,7.58,0,.52,.24,.46,16);
 civicSegment(statue,[-.58,5.4,0],[-1.15,6.55,.05],.22,.15,bronzeA,14);
 civicSegment(statue,[-1.15,6.55,.05],[-1.55,7.6,.05],.15,.09,bronzeA,12);
 civicSegment(statue,[.58,5.35,0],[1.05,6.3,.02],.22,.14,bronzeA,14);
 civicSegment(statue,[1.05,6.3,.02],[1.55,7.15,.02],.14,.08,bronzeA,12);
 // Coiffe et éléments stylisés de l'armement.
 civicSegment(statue,[1.55,7.15,.02],[1.7,10.2,.02],.07,.035,darkA,8);
 civicSphere(statue,bronzeA,-.18,7.35,-.05,.18,.42,.18,12);
 for(let n=0;n<7;n++)civicSegment(statue,[-.35+n*.1,4.5,-.18],[-.5+n*.12,2.8,-.2],.07,.025,darkA,7);
 // Pavillons, marches et éclairage du parvis.
 for(let i=0;i<8;i++){const a=i*Math.PI/4,px=x+Math.cos(a)*34,pz=z+Math.sin(a)*34;civicLamp(px,pz);}
 const sign=label('ESPLANADE DE L AMAZONE','#08704b');sign.scale.set(24,6,1);sign.position.set(x,14,z+31);scene.add(sign);
}
function buildCathedral(b){
  const x=b.cx,z=b.cz;
  const cream=new T.MeshStandardMaterial({color:0xf0e7d8,roughness:.88});
  const red=new T.MeshStandardMaterial({color:0x9e3034,roughness:.82});
  const roofChurch=new T.MeshStandardMaterial({color:0x713c35,roughness:.9});
  const glass=new T.MeshStandardMaterial({color:0x587f8b,roughness:.3,metalness:.08});
  const dark=new T.MeshStandardMaterial({color:0x382b27,roughness:.92});
  mesh(new T.PlaneGeometry(72,72).rotateX(-Math.PI/2),civicStone,x,.34,z,scene,true);
  const profile=new T.Shape();profile.moveTo(-13,0);profile.lineTo(13,0);profile.lineTo(13,11);profile.lineTo(0,18);profile.lineTo(-13,11);profile.closePath();
  const nave=new T.ExtrudeGeometry(profile,{depth:17,bevelEnabled:false,curveSegments:2});nave.translate(x,.35,z-8.5);
  const naveMesh=new T.Mesh(nave,cream);naveMesh.castShadow=true;naveMesh.receiveShadow=true;scene.add(naveMesh);
  for(let i=-5;i<=5;i++){const stripe=new T.Mesh(BG(.82,10.8,.075),red);stripe.position.set(x+i*2.25,5.75,z+8.57);stripe.castShadow=true;scene.add(stripe);}
  const door=new T.Mesh(BG(3.1,5.2,.18),dark);door.position.set(x,2.95,z+8.68);scene.add(door);
  const doorFrame=new T.Mesh(BG(3.8,.28,.25),red);doorFrame.position.set(x,5.65,z+8.7);scene.add(doorFrame);
  const roseOuter=new T.Mesh(new T.CylinderGeometry(1.65,1.65,.22,32),red);roseOuter.rotation.x=Math.PI/2;roseOuter.position.set(x,13.15,z+8.72);scene.add(roseOuter);
  const roseInner=new T.Mesh(new T.CircleGeometry(1.25,32),glass);roseInner.position.set(x,13.15,z+8.86);scene.add(roseInner);
  for(const sx of [-1,1]){
    const tx=x+sx*11.2,tz=z+8.1;
    mesh(BG(4.4,14.2,4.5),cream,tx,7.45,tz,scene,true);
    for(let k=-1;k<=1;k++)mesh(BG(.72,12.4,.055),red,tx+k*1.35,7.45,tz+2.28,scene,true);
    mesh(BG(4.8,.65,4.9),red,tx,14.65,tz,scene,true);
    mesh(new T.ConeGeometry(2.75,4.1,4),roofChurch,tx,17,tz,scene,true);
    mesh(CG(.09,.11,2.6,8),red,tx,20.1,tz,scene,true);
    mesh(BG(1.15,.12,.12),red,tx,20.25,tz,scene,true);
    mesh(BG(1.15,2.2,.08),glass,tx,8.7,tz+2.31,scene,true);
  }
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const wz=z-5.5+i*3.7,wx=x+side*13.08;
    mesh(BG(.12,3.2,1.25),red,wx,7.1,wz,scene,true);
    mesh(BG(.16,2.45,.82),glass,wx+side*.09,7.1,wz,scene,true);
  }
  mesh(BG(34,.22,8),civicStone,x,.48,z+15,scene,true);
  for(let i=-2;i<=2;i++)mesh(BG(6,.16,1.1),cream,x+i*7,.56,z+19,scene,true);
  for(const side of [-1,1]){
    const fx=x+side*25;mesh(BG(.35,1.25,48),civicGranite,fx,.95,z,scene,true);
    for(let k=-5;k<=5;k++)mesh(CG(.09,.11,1.5,6),civicGranite,fx,.95,z+k*4.5,scene,true);
    addTree(fx+side*3,z-12,.8);addTree(fx+side*3,z+12,.8);
  }
  const sign=label('CATHÉDRALE NOTRE-DAME','#9e3034');sign.scale.set(25,6.25,1);sign.position.set(x,22,z+24);scene.add(sign);
  addCol({x0:x-14,x1:x+14,z0:z-9,z1:z+11});
}
function buildStadium(b){
  const t=ctex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#2f8a35':'#37993d';g.fillRect(0,i*32,w,32);}g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);g.beginPath();g.moveTo(14,h/2);g.lineTo(w-14,h/2);g.stroke();g.beginPath();g.arc(w/2,h/2,30,0,7);g.stroke();noise(g,w,h,3000,.04,.14,2);},{rep:false});
  mesh(new T.PlaneGeometry(56,56).rotateX(-Math.PI/2),L(0xffffff,{map:t}),b.cx,.32,b.cz,scene,true);
  [[0,-33,76,9],[0,33,76,9],[-33,0,9,58],[33,0,9,58]].forEach(([ox,oz,w,d],i)=>{const x=b.cx+ox,z=b.cz+oz;mesh(BG(w,7,d),L(0xb9b2a2,{map:concTex}),x,3.8,z);
    mesh(BG(w,.6,d+1),L([0x008751,0xfcd116,0xe8112d,0x008751][i]),x,7.3,z);addCol({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});});
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=b.cx+sx*35,z=b.cz+sz*35;mesh(CG(.3,.4,18,6),L(0x777777),x,9.3,z);mesh(BG(3.4,1.4,.6),MB(0xfff0c0),x,18.5,z);addCirc(x,z,.6);}
}
function buildMarket(b){
  const B=new Batch(),cols=[0x1d5fa8,0xe8112d,0xfcd116,0x0b8a4a,0xff7a1a,0xf2f2f2,0x8a3fa8],ml=L(0xffffff,{vertexColors:true});
  // Rangées serrées d'étals couverts, inspirées de la densité de Dantokpa.
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){if(rng()<.08)continue;const x=b.cx-31+c*8.8+R(-.35,.35),z=b.cz-30+r*8.5,canopyColor=col(pick(cols)).toArray();
    B.add(BG(3.7,1.05,2.25),ml,x,.88,z,0,col(pick([0x8a6a48,0xa07a50,0x6c4a32])).toArray());
    if((r+c)%3===0){B.add(new T.ConeGeometry(2.65,.72,8),ml,x,3.05,z,0,canopyColor);B.add(CG(.045,.055,2.5,6),ml,x,1.8,z,0,[.2,.16,.12]);}
    else{B.add(BG(4.65,.13,3.05),ml,x,3,z,0,canopyColor);for(const [px,pz] of [[-2.05,-1.35],[2.05,-1.35],[-2.05,1.35],[2.05,1.35]])B.add(BG(.09,2.65,.09),ml,x+px,1.65,z+pz,0,[.18,.13,.09]);}
    for(let k=0;k<5;k++)B.add(SG(.28,6,5),ml,x-1.55+k*.78,1.48,z,0,col(pick([0xe8112d,0xff9a1a,0x3f8a3a,0xfcd116,0xf2f2f2,0x8d5c39])).toArray());
    addCol({x0:x-2.05,x1:x+2.05,z0:z-1.35,z1:z+1.35});
  }
  B.build(scene);for(const z of [b.cz-34,b.cz+34])mesh(BG(68,.08,2.6),lagoonBankMat,b.cx,.34,z,scene,true);
}
function buildStation(b){
  const x=b.cx,z=b.cz;mesh(BG(24,.7,13),L(0xe9e6df),x,6.4,z);mesh(BG(24.4,.5,13.4),L(0xc8302b),x,5.9,z);
  for(const [px,pz] of [[-9,-4],[9,-4],[-9,4],[9,4]]){mesh(CG(.35,.35,6,10),L(0xdedad0),x+px,3.3,z+pz);addCirc(x+px,z+pz,.5);}
  for(const px of [-5,5])for(const pz of [-2.5,2.5]){mesh(BG(1,2.1,.8),S(0xd8352a,.4,.2),x+px,1.35,z+pz);mesh(BG(.9,.6,.7),L(0x222222),x+px,2.7,z+pz);}
  mesh(BG(7,3.6,5),L(0xf2f2f2),x+22,2.1,z-22);mesh(BG(7.6,.4,5.6),L(0x1d5fa8),x+22,4.1,z-22);addCol({x0:x+18.2,x1:x+25.8,z0:z-25,z1:z-19});mesh(BG(9,.6,.6),MB(0xfcd116),x+22,5.6,z-22);
  for(let k=0;k<4;k++)addTree(x-30+k*4,z-31,1);
}
function buildPark(b){
  mesh(new T.PlaneGeometry(BH*2-2,BH*2-2).rotateX(-Math.PI/2),L(0x4a9a42),b.cx,.32,b.cz,scene,true);
  mesh(new T.PlaneGeometry(BH*2-2,5).rotateX(-Math.PI/2),L(0xd8c79a),b.cx,.34,b.cz,scene,true);mesh(new T.PlaneGeometry(5,BH*2-2).rotateX(-Math.PI/2),L(0xd8c79a),b.cx,.34,b.cz,scene,true);
  mesh(CG(5,5,.8,24),L(0xcfc6b0),b.cx,.7,b.cz);mesh(CG(4,4,.9,24),S(0x2f93c8,.1,.2),b.cx,.75,b.cz);
  for(let i=0;i<46;i++){const x=b.cx+R(-34,34),z=b.cz+R(-34,34);if(Math.abs(x-b.cx)<7||Math.abs(z-b.cz)<7)continue;if(rng()<.3)addPalm(x,z,R(.9,1.2));else addTree(x,z,R(1,1.5));}
  for(const [bx,bz] of [[-9,7],[9,-7],[-9,-7],[9,7]])mesh(BG(3,.5,.9),L(0x6a4a2a),b.cx+bx*1.6,.85,b.cz+bz*1.6);
}
function buildMonument(x,z){
  mesh(CG(3.2,3.6,1,14),L(0xcfc6b0),x,.8,z);mesh(CG(.6,.9,9,10),S(0xe8e0d0,.5,.1),x,5.3,z);
  const sh=new T.Shape();for(let i=0;i<10;i++){const r=i%2?1.4:3.4,a=i*Math.PI/5+Math.PI/2;if(i)sh.lineTo(Math.cos(a)*r,Math.sin(a)*r);else sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
  const geo=new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false});geo.translate(0,0,-.4);
  window.__star=mesh(geo,new T.MeshBasicMaterial({color:0xff2a2a}),x,12.4,z);addCirc(x,z,2.2);
}

/* ---------- école publique (inspirée de la photo : bâtiment à galeries, claustras, cour de sable, mât du drapeau) ---------- */
const SCHOOLC={x:0,z:0};
function txtPlate(txt,bg,fg){return L(0xffffff,{map:ctex(256,48,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='bold 34px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2);},{rep:false})});}
function wallSeg(B,ml,x0,z0,x1,z1,h,cream,top){const cx=(x0+x1)/2,cz=(z0+z1)/2,w=Math.abs(x1-x0)||.4,d=Math.abs(z1-z0)||.4;
  B.add(BG(w,h,d),ml,cx,.3+h/2,cz,0,col(cream).toArray());B.add(BG(w+.04,.4,d+.04),ml,cx,.3+h-.2,cz,0,col(top).toArray());addCol({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2});}
function buildSchool(b){
  const cx=b.cx,cz=b.cz,bx=cx+24,B=new Batch(),ml=L(0xffffff,{vertexColors:true}),cl=c=>col(c).toArray(),H=3.6,Lg=60;SCHOOLC.x=cx;SCHOOLC.z=cz;SCHOOLC.bx=bx;
  const dark=L(0x1a1612),shut=L(0x7f8b90),lat=ctex(128,64,(g,w,h)=>{g.fillStyle='#d6c9aa';g.fillRect(0,0,w,h);g.fillStyle='#1d1914';for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=(i+.5)*w/8,y=(j+.5)*h/4,r=h/9;g.beginPath();g.moveTo(x,y-r*1.7);g.lineTo(x+r*1.7,y);g.lineTo(x,y+r*1.7);g.lineTo(x-r*1.7,y);g.closePath();g.fill();}g.strokeStyle='#bfb192';g.lineWidth=5;g.strokeRect(0,0,w,h);},{rep:false}),claustra=L(0xffffff,{map:lat});
  mesh(new T.PlaneGeometry(BH*2-2,BH*2-2).rotateX(-Math.PI/2),L(0xd8c69a),cx,.32,cz,scene,true);
  for(let f=0;f<=3;f++)B.add(BG(10.2,.3,Lg+.6),ml,bx,.3+H*f,cz,0,cl(f?0xc9b48a:0xb9a688));
  for(let f=0;f<3;f++){const y=.3+H*f+H/2;B.add(BG(.3,H-.3,Lg),ml,bx+4.5,y,cz,0,cl(f?0xd6c08f:0xc8b27f));B.add(BG(10,H-.3,.3),ml,bx,y,cz-Lg/2,0,cl(0xd0ba8a));B.add(BG(10,H-.3,.3),ml,bx,y,cz+Lg/2,0,cl(0xd0ba8a));}
  for(let k=0;k<=12;k++)B.add(BG(.5,H*3,.5),ml,bx-4.3,.3+H*1.5,cz-Lg/2+k*(Lg/12),0,cl(0xd9c9a6));
  for(let f=1;f<3;f++)B.add(BG(.25,1.05,Lg),ml,bx-4.3,.3+H*f+.7,cz,0,cl(f===1?0xb9a47a:0xc2ab80));
  for(let f=0;f<3;f++)for(let k=0;k<12;k++){const z=cz-Lg/2+(k+.5)*(Lg/12),y=.3+H*f;
    if(k%3===1){B.add(new T.PlaneGeometry(1.7,2.4).rotateY(-Math.PI/2),dark,bx+4.33,y+1.4,z);B.add(new T.PlaneGeometry(.8,2.3).rotateY(-Math.PI/2),shut,bx+4.31,y+1.4,z-1.05);B.add(new T.PlaneGeometry(.8,2.3).rotateY(-Math.PI/2),shut,bx+4.31,y+1.4,z+1.05);}
    else B.add(new T.PlaneGeometry(3.4,1.3).rotateY(-Math.PI/2),claustra,bx+4.34,y+2.3,z);}
  B.add(boxUV(11.6,.18,Lg+2,3,3,0),toleMat,bx,.3+H*3+.85,cz,0,[.82,.8,.76],0,.06);
  B.build(scene);addCol({x0:bx-4.8,x1:bx+4.8,z0:cz-Lg/2-.3,z1:cz+Lg/2+.3});
  const W=new Batch(),cr=0xe9d9a8,tp=0xd9873a,e=35.5;
  wallSeg(W,ml,cx-e,cz-e,cx-e,cz-4.8,2.4,cr,tp);wallSeg(W,ml,cx-e,cz+4.8,cx-e,cz+e,2.4,cr,tp);wallSeg(W,ml,cx-e,cz-e,cx+e,cz-e,2.4,cr,tp);wallSeg(W,ml,cx-e,cz+e,cx+e,cz+e,2.4,cr,tp);wallSeg(W,ml,cx+e,cz-e,cx+e,cz+e,2.4,cr,tp);
  for(const sz of [-1,1]){W.add(BG(.6,3.2,.6),ml,cx-e,.3+1.6,cz+sz*4.8,0,cl(0xd9873a));W.add(BG(3.4,2.4,.15),ml,cx-e+1.4,.3+1.2,cz+sz*3.3,.5*sz,cl(0x5a2a4a));}
  W.build(scene);
  const pole=mesh(CG(.07,.09,9.5,8),S(0xb8bcc0,.4,.8),cx-8,.3+4.75,cz);const fg=new T.Group();fg.position.set(cx-8,.3+8.4,cz);scene.add(fg);
  const ftex=ctex(96,64,(g,w,h)=>{g.fillStyle='#008751';g.fillRect(0,0,w*.4,h);g.fillStyle='#fcd116';g.fillRect(w*.4,0,w*.6,h/2);g.fillStyle='#e8112d';g.fillRect(w*.4,h/2,w*.6,h/2);},{rep:false});
  const fl=mesh(new T.PlaneGeometry(2.6,1.7),new T.MeshLambertMaterial({map:ftex,side:T.DoubleSide}),1.35,0,0,fg,true);window.__flag=fg;
  mesh(BG(5.2,.6,2.2),L(0x2f7f3f),cx-8,.6,cz);mesh(BG(3.8,.6,1.7),L(0xe0b81c),cx-8,1.2,cz);mesh(BG(2.6,.5,1.2),L(0xc8302b),cx-8,1.75,cz);
  for(const [t,bg,fgc,y,z] of [['DISCIPLINE','#2f7f3f','#fff',.62,1.12],['ASSIDUITÉ','#e0b81c','#222',1.22,.87],['EXCELLENCE','#c8302b','#fff',1.77,.62]]){const p=mesh(new T.PlaneGeometry(2,.36),txtPlate(t,bg,fgc),cx-8,y,cz+z,scene,true);}
  addCirc(cx-8,cz,1.4);
  for(const [tx,tz,ts] of [[-26,22,1.3],[-28,-18,1.2],[-14,-27,1.25],[-30,4,1.1]])addTree(cx+tx,cz+tz,ts);
}
/* ---------- bâtiment administratif (inspiré de la photo : volumes crème et orange, fenêtres à cadres rouges, portails prune) ---------- */
function buildAdmin(b){
  const cx=b.cx,cz=b.cz,B=new Batch(),ml=L(0xffffff,{vertexColors:true}),cl=c=>col(c).toArray(),glass=0x2b3238,red=0x8a1d28,org=0xe9902f,cream=0xf0dcaa;
  mesh(new T.PlaneGeometry(BH*2-2,BH*2-2).rotateX(-Math.PI/2),L(0xcfc3a0),cx,.32,cz,scene,true);
  B.add(BG(34,11.5,10),ml,cx-4,.3+5.75,cz+2,0,cl(cream));B.add(BG(15,9.6,1.3),ml,cx-9,.3+5.2,cz+7.6,0,cl(org));B.add(BG(34.4,.5,10.4),ml,cx-4,.3+11.7,cz+2,0,cl(0xe0cc9a));
  for(const y of [4.3,7.6]){B.add(BG(11.9,1.95,.12),ml,cx-9,y,cz+8.3,0,cl(red));B.add(BG(11.5,1.55,.12),ml,cx-9,y,cz+8.37,0,cl(glass));for(let k=1;k<7;k++)B.add(BG(.08,1.55,.14),ml,cx-9-5.75+k*1.64,y,cz+8.4,0,cl(red));}
  for(const y of [4.3,7.6])for(const x of [cx+4,cx+10]){B.add(BG(4.1,2.7,.12),ml,x,y+.3,cz+7.1,0,cl(red));B.add(BG(3.7,2.3,.12),ml,x,y+.3,cz+7.17,0,cl(glass));B.add(BG(.08,2.3,.14),ml,x,y+.3,cz+7.2,0,cl(red));}
  B.add(BG(7,.7,5),ml,cx+3,.3+5.2,cz+10,0,cl(org));B.add(BG(.5,4.8,.5),ml,cx+.2,.3+2.7,cz+12,0,cl(0xe0cc9a));B.add(BG(.5,4.8,.5),ml,cx+5.8,.3+2.7,cz+12,0,cl(0xe0cc9a));
  B.add(BG(18,4.6,9),ml,cx+19,.3+2.3,cz+4,0,cl(0xe9d5a0));B.add(BG(18.6,.35,9.6),ml,cx+19,.3+4.7,cz+4,0,cl(0x6a4a3a));
  for(let k=0;k<5;k++){const x=cx+12+k*3.2;B.add(BG(1.9,2.3,.12),ml,x,.3+2.6,cz+8.55,0,cl(red));B.add(BG(1.5,1.9,.12),ml,x,.3+2.6,cz+8.6,0,cl(0x3a1a1a));}
  for(let k=0;k<3;k++){const x=cx+13.5+k*4.2;B.add(BG(2.2,2.2,.7),ml,x,.3+3.4,cz+8.9,0,cl(org));B.add(CG(.8,.8,.12,16),ml,x,.3+3.4,cz+9.3,0,cl(0xf4f4f0),Math.PI/2);}
  B.build(scene);addCol({x0:cx-21.2,x1:cx+12.2,z0:cz-3.3,z1:cz+8.5});addCol({x0:cx+10,x1:cx+28.2,z0:cz-.7,z1:cz+8.9});
  const W=new Batch(),e=35.5,zw=cz+30;
  wallSeg(W,ml,cx-e,zw,cx-17,zw,2.6,0xe9d9a8,org);wallSeg(W,ml,cx-11,zw,cx+1,zw,2.6,0xe9d9a8,org);wallSeg(W,ml,cx+9,zw,cx+e,zw,2.6,0xe9d9a8,org);
  W.add(BG(5.8,2.6,.2),ml,cx-14,.3+1.3,zw,0,cl(0x5a2a4a));W.add(BG(7.8,2.8,.2),ml,cx+5,.3+1.4,zw,0,cl(0x5a2a4a));addCol({x0:cx-17,x1:cx-11,z0:zw-.1,z1:zw+.1});addCol({x0:cx+1,x1:cx+9,z0:zw-.1,z1:zw+.1});
  wallSeg(W,ml,cx-e,cz-e,cx+e,cz-e,2.6,0xe9d9a8,org);wallSeg(W,ml,cx-e,cz-e,cx-e,zw,2.6,0xe9d9a8,org);wallSeg(W,ml,cx+e,cz-e,cx+e,zw,2.6,0xe9d9a8,org);
  for(let k=0;k<13;k++){const x=cx-36+k*6;W.add(CG(.12,.12,1,6),ml,x,.8,cz+37,0,cl(0xf2f2f2));W.add(CG(.125,.125,.22,6),ml,x,1.05,cz+37,0,cl(0xd8352a));addCirc(x,cz+37,.18);}
  W.build(scene);
  mesh(CG(.09,.11,8,8),S(0xb8bcc0,.4,.8),cx+34,4.3,cz+36);const pn=mesh(BG(3,.1,1.8),S(0x1a2a4a,.3,.5),cx+34,8.3,cz+36);pn.rotation.z=.2;
  addTree(cx-30,cz+20,1.5);addTree(cx-26,cz+14,1.3);addTree(cx-20,cz-24,1.2);addTree(cx+22,cz-26,1.2);
}

for(const b of blocks){const sp=SPECIAL[b.key];
  if(sp==='plaza')buildPlaza(b);else if(sp==='bioguera')buildBioGuera(b);else if(sp==='cathedral')buildCathedral(b);else if(sp==='souvenir'||sp==='bulgarie'||sp==='independence'||sp==='lenine')buildCivicSquare(b,sp);else if(sp==='stadium')buildStadium(b);else if(sp==='market')buildMarket(b);else if(sp==='station')buildStation(b);else if(sp==='park')buildPark(b);else if(sp==='school')buildSchool(b);else if(sp==='admin')buildAdmin(b);else genBlock(b);
  buildStreetFurniture(b,sp);
  edgeLamps(b);if(sp!=='stadium'&&sp!=='bioguera')edgeTrees(b,sp==='plaza'||sp==='souvenir'||sp==='bulgarie'||sp==='independence'||sp==='lenine'?.75:.4);}
buildMonument(14,14);
for(let x=-280;x<=280;x+=22)addPalm(x+R(-4,4),-286+R(-3,3),R(1,1.3));
// Rideau de cocotiers et bosquets supplémentaires sur la plage de Fidjrossè.
for(let x=-410;x<=410;x+=38){addPalm(x+R(-7,7),-260+R(-7,7),R(.9,1.35));if(rng()<.55)addPalm(x+R(-8,8),-315+R(-5,5),R(.82,1.18));}
{const mats=[0xb9a88c,0xa9b4bd,0xc7a98a,0x9aa7a0],B=new Batch();for(let i=0;i<70;i++){const a=rng()*Math.PI*2,r=R(345,470),x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-300)continue;const h=R(14,60),w=R(14,30);B.add(BG(w,h,w),roofMat,x,h/2,z,0,col(pick(mats)).toArray());}B.build(scene,{cast:false});}

/* végétation */
lm.textContent='Végétation';
{const dummy=new T.Object3D();
 const treeTrunk=new T.InstancedMesh(new T.CylinderGeometry(.2,.34,4.8,7),L(0xffffff,{map:barkTex}),treeSpots.length);
 const fg=[];for(let i=0;i<4;i++){const g=new T.PlaneGeometry(7.4,6.4);g.rotateY(i*Math.PI/4);fg.push(g);}{const g=new T.PlaneGeometry(6.6,6.6);g.rotateX(-Math.PI/2);g.translate(0,-.9,0);fg.push(g);}{const g=new T.PlaneGeometry(5.2,5.2);g.rotateX(-Math.PI/2);g.translate(0,.9,0);fg.push(g);}
 const foliage=dupFlip(mergeGeos(fg));sphNormals(foliage,0,-1.6,0);
 const leafMat=new T.MeshLambertMaterial({map:leafTex,alphaTest:.45,color:0xffffff}),depthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafTex,alphaTest:.45});
 const treeCrown=new T.InstancedMesh(foliage,leafMat,treeSpots.length);treeCrown.customDepthMaterial=depthMat;
 treeSpots.forEach(([x,z,s],i)=>{dummy.rotation.set(0,rng()*6,0);dummy.scale.set(s,s,s);dummy.position.set(x,.3+2.4*s,z);dummy.updateMatrix();treeTrunk.setMatrixAt(i,dummy.matrix);
   dummy.position.set(x,.3+5.4*s,z);dummy.scale.set(s*1.1,s*1.05,s*1.1);dummy.updateMatrix();treeCrown.setMatrixAt(i,dummy.matrix);treeCrown.setColorAt(i,col(pick([0xffffff,0xe8f0d0,0xd8e8c0,0xf0e0b0,0xcfe0b0])));});
 treeTrunk.castShadow=treeCrown.castShadow=true;treeTrunk.receiveShadow=true;scene.add(treeTrunk,treeCrown);
 const palmTrunk=new T.InstancedMesh(new T.CylinderGeometry(.17,.3,9.6,8),L(0xffffff,{map:palmBarkTex}),palmSpots.length);
 const pf=[];for(let i=0;i<11;i++){const g=new T.PlaneGeometry(5.6,1.5,6,1);g.rotateX(-Math.PI/2);const p=g.attributes.position;
   for(let k=0;k<p.count;k++){const x=p.getX(k)+2.8,u=x/5.6;p.setX(k,x);p.setZ(k,p.getZ(k)*(1-u*.5));p.setY(k,-u*u*2.1+u*.8);}
   g.rotateY(i/11*Math.PI*2);pf.push(g);}
 const crown=dupFlip(mergeGeos(pf));sphNormals(crown,0,-2.2,0);
 const palmCrown=new T.InstancedMesh(crown,new T.MeshLambertMaterial({map:frondTex,alphaTest:.4,color:0xffffff}),palmSpots.length);palmCrown.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:frondTex,alphaTest:.4});
 palmSpots.forEach(([x,z,s],i)=>{dummy.rotation.set(0,rng()*6,R(-.05,.05));dummy.scale.set(s,s,s);dummy.position.set(x,.3+4.8*s,z);dummy.updateMatrix();palmTrunk.setMatrixAt(i,dummy.matrix);
   dummy.rotation.set(0,rng()*6,0);dummy.position.set(x,.3+9.6*s,z);dummy.updateMatrix();palmCrown.setMatrixAt(i,dummy.matrix);});
 palmTrunk.castShadow=palmCrown.castShadow=true;palmTrunk.receiveShadow=true;scene.add(palmTrunk,palmCrown);}

/* poteaux électriques et fils */
{const pos=[],dummy=new T.Object3D(),wires=[];
 for(const r of ROADS){for(let t=-270;t<=270;t+=30){if(roadDist(t)<10)continue;pos.push([t,r+9.5,'x']);pos.push([r+9.5,t,'z']);}}
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.1,.16,8.2,6),L(0x6a5a48),pos.length),arms=new T.InstancedMesh(new T.BoxGeometry(1.7,.12,.12),L(0x4a3a2a),pos.length);
 pos.forEach(([x,z,ax],i)=>{dummy.rotation.set(0,ax==='x'?Math.PI/2:0,0);dummy.position.set(x,4.3,z);dummy.updateMatrix();poles.setMatrixAt(i,dummy.matrix);dummy.position.set(x,7.7,z);dummy.updateMatrix();arms.setMatrixAt(i,dummy.matrix);addCirc(x,z,.3);});
 poles.castShadow=true;scene.add(poles,arms);
 for(let i=0;i<pos.length;i++){const a=pos[i];for(let j=i+1;j<pos.length;j++){const b=pos[j];if(a[2]!==b[2])continue;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>31||d<29||(a[2]==='x'?a[1]!==b[1]:a[0]!==b[0]))continue;
   for(const off of [-.7,0,.7]){let prev=null;for(let s=0;s<=6;s++){const t=s/6,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),y=7.7-Math.sin(t*Math.PI)*.9-(off===0?.0:.1),px=a[2]==='z'?off:0,pz=a[2]==='x'?off:0;const p=[x+px,y,z+pz];if(prev)wires.push(...prev,...p);prev=p;}}}}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wires,3));scene.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x15110e})));}

/* réverbères */
const lampMat=new T.MeshStandardMaterial({color:0x6a645c,emissive:0xffbd70,emissiveIntensity:0,roughness:.32,metalness:.12});let lampGlow;
{const dummy=new T.Object3D(),poles=new T.InstancedMesh(new T.CylinderGeometry(.12,.17,9,8),S(0x8a8f94,.5,.6),lampPos.length),heads=new T.InstancedMesh(new T.SphereGeometry(.42,10,8),lampMat,lampPos.length),gp=[];
 lampPos.forEach(([x,z,sx,sz],i)=>{dummy.rotation.set(0,0,0);dummy.position.set(x,4.8,z);dummy.updateMatrix();poles.setMatrixAt(i,dummy.matrix);dummy.position.set(x+sx*1.1,9.3,z+sz*1.1);dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix);addCirc(x,z,.3);gp.push(x+sx*1.1,9.2,z+sz*1.1);});
 poles.castShadow=true;scene.add(poles,heads);
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));
 lampGlow=new T.Points(gg,new T.PointsMaterial({map:glow,color:0xffd9a0,size:9,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));scene.add(lampGlow);}

/* feux tricolores */
const tlLamps=new T.InstancedMesh(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:0xffffff}),inters.length*8);
{const dummy=new T.Object3D(),poles=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,4.6,6),S(0x222222,.5,.5),inters.length*4);let k=0,l=0;
 for(const [cx,cz] of inters)for(const sx of [-1,1])for(const sz of [-1,1]){const x=cx+sx*9.2,z=cz+sz*9.2;
   dummy.position.set(x,2.45,z);dummy.updateMatrix();poles.setMatrixAt(k++,dummy.matrix);
   dummy.position.set(x,4.5,z);dummy.updateMatrix();tlLamps.setMatrixAt(l,dummy.matrix);tlLamps.setColorAt(l++,new T.Color(0x22ff66));
   dummy.position.set(x,3.9,z);dummy.updateMatrix();tlLamps.setMatrixAt(l,dummy.matrix);tlLamps.setColorAt(l++,new T.Color(0xff2a2a));}
 scene.add(poles,tlLamps);}
const LC={G:new T.Color(0x22ff66),Y:new T.Color(0xffc400),R:new T.Color(0xff2a2a)};
let lightPhase=0,lastLS='';
function lightState(axis,ph){const c=(ph===undefined?lightPhase:ph)%32;if(axis==='x')return c<14?'G':c<16?'Y':'R';return c<16?'R':c<30?'G':'Y';}
function updateTL(){const sx=lightState('x'),sz=lightState('z'),key=sx+sz;if(key===lastLS)return;lastLS=key;
  for(let i=0;i<tlLamps.count;i+=2){tlLamps.setColorAt(i,LC[sx]);tlLamps.setColorAt(i+1,LC[sz]);}tlLamps.instanceColor.needsUpdate=true;}

/* panneaux des lieux */
const LM=[{n:'Place de l’Amazone',x:40,z:-195},{n:'Marché Dantokpa',x:-135,z:135},{n:"Stade de l'Amitié",x:225,z:-98},{n:'Étoile Rouge',x:14,z:14},{n:'Plage de Fidjrossè',x:-80,z:-292},{n:'Carrefour Bio Guéra - Erevan',x:135,z:-225},{n:'Place du Souvenir',x:-225,z:225},{n:'Place Bulgarie',x:225,z:225},{n:'Place de l’Indépendance',x:-225,z:-45},{n:'Place Lénine',x:225,z:45},{n:'Jardin des Flamboyants',x:-135,z:-45},{n:'École primaire',x:97,z:-130},{n:'Zone ministérielle',x:-45,z:-97}];
function label(text,bg){const t=ctex(512,128,(g,w,h)=>{g.fillStyle=bg||'#0a6b45';rr(g,4,4,w-8,h-8,22);g.fill();g.strokeStyle='#fcd116';g.lineWidth=5;g.stroke();g.fillStyle='#fff';let fs=58;g.font='bold '+fs+'px Arial,sans-serif';while(g.measureText(text).width>w-50&&fs>20){fs-=3;g.font='bold '+fs+'px Arial,sans-serif';}g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+3);},{rep:false});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true}));s.scale.set(17,4.25,1);return s;}
for(const l of LM){const s=label(l.n);s.position.set(l.x,11.5,l.z);scene.add(s);mesh(CG(.12,.12,10,5),L(0xdddddd),l.x,5.3,l.z);}
{const s=label('STATION ESSENCE','#c8302b');s.position.set(stationC.x,10,stationC.z);scene.add(s);}
