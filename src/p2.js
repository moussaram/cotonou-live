(function(){
'use strict';
const T=THREE;
const $=id=>document.getElementById(id);
const SRGB=T.sRGBEncoding;
const mobile=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||Math.min(innerWidth,innerHeight)<600;

/* ---------- constantes ---------- */
const SP=90,RW=14,HALF=7,BH=38,STOP=12,LIM=300;
const ROADS=[-270,-180,-90,0,90,180,270];
const rng=(()=>{let s=20261203;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();
const R=(a,b)=>a+rng()*(b-a);
const pick=a=>a[Math.floor(rng()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const roadDist=v=>Math.abs(v-Math.round(v/SP)*SP);
const col=h=>new T.Color(h).convertSRGBToLinear();
const V=(x,y,z)=>new T.Vector3(x,y,z);

/* ---------- matériaux ---------- */
const stdAll=[];
const smc={},lmc={};
function S(c,r,m,ex){const k=c+'_'+r+'_'+m+(ex?JSON.stringify(ex):'');if(smc[k])return smc[k];
  const mt=new T.MeshStandardMaterial(Object.assign({color:col(c),roughness:r===undefined?.7:r,metalness:m||0},ex||{}));stdAll.push(mt);return smc[k]=mt;}
function L(c,ex){const k=c+(ex?JSON.stringify(ex):'');return lmc[k]||(lmc[k]=new T.MeshLambertMaterial(Object.assign({color:col(c)},ex||{})));}
function MB(c){const k='mb'+c;return lmc[k]||(lmc[k]=new T.MeshBasicMaterial({color:col(c)}));}
function ctex(w,h,fn,o){o=o||{};const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);if(o.rep!==false)t.wrapS=t.wrapT=T.RepeatWrapping;if(!o.lin)t.encoding=SRGB;t.anisotropy=o.an||4;return t;}
function noise(g,w,h,n,a0,a1,sz){for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle='rgba('+v+','+v+','+v+','+(a0+Math.random()*(a1-a0))+')';g.fillRect(Math.random()*w,Math.random()*h,sz||1.5,sz||1.5);}}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}

/* ---------- fusion de géométries (batch) ---------- */
function cat(arrs){let n=0;for(const a of arrs)n+=a.length;const r=new Float32Array(n);let o=0;for(const a of arrs){r.set(a,o);o+=a.length;}return r;}
class Batch{
  constructor(){this.m=new Map();}
  add(geo,mat,x,y,z,ry,color,rx,rz){
    const g=geo.index?geo.toNonIndexed():geo.clone();
    const mt=new T.Matrix4().compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(1,1,1));
    g.applyMatrix4(mt);
    let e=this.m.get(mat);if(!e){e={p:[],n:[],u:[],c:[]};this.m.set(mat,e);}
    const pa=g.attributes.position.array,n=pa.length/3;
    e.p.push(pa);e.n.push(g.attributes.normal.array);e.u.push(g.attributes.uv?g.attributes.uv.array:new Float32Array(n*2));
    const c=color===undefined?[1,1,1]:(Array.isArray(color)?color:col(color).toArray());
    const ca=new Float32Array(n*3);for(let i=0;i<n;i++){ca[i*3]=c[0];ca[i*3+1]=c[1];ca[i*3+2]=c[2];}e.c.push(ca);
  }
  build(parent,opt){opt=opt||{};const out=[];
    for(const [mat,e] of this.m){const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(cat(e.p),3));g.setAttribute('normal',new T.BufferAttribute(cat(e.n),3));
      g.setAttribute('uv',new T.BufferAttribute(cat(e.u),2));g.setAttribute('color',new T.BufferAttribute(cat(e.c),3));
      g.computeBoundingSphere();g.computeBoundingBox();
      const m=new T.Mesh(g,mat);m.castShadow=opt.cast!==false;m.receiveShadow=opt.receive!==false;if(parent)parent.add(m);out.push(m);}
    return out;}
}
const bgc={};
const boxG=(w,h,d)=>new T.BoxGeometry(w,h,d);
function boxUV(w,h,d,su,sv,uo){const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);let a=.001,b=.001;if(f<2){a=d/su;b=h/sv;}else if(f>3){a=w/su;b=h/sv;}uv.setXY(i,uv.getX(i)*a+uo,uv.getY(i)*b);}return g;}
function dupFlip(g){ // double face avec normales conservées
  const a=g.index?g.toNonIndexed():g.clone();const P=a.attributes.position.array,N=a.attributes.normal.array,U=a.attributes.uv.array;
  const p2=new Float32Array(P.length),n2=new Float32Array(N.length),u2=new Float32Array(U.length);
  for(let t=0;t<P.length/9;t++){const o=t*9,u=t*6;
    for(let k=0;k<3;k++){const src=k===0?0:k===1?2:1;p2[o+k*3]=P[o+src*3];p2[o+k*3+1]=P[o+src*3+1];p2[o+k*3+2]=P[o+src*3+2];n2[o+k*3]=N[o+src*3];n2[o+k*3+1]=N[o+src*3+1];n2[o+k*3+2]=N[o+src*3+2];u2[u+k*2]=U[u+src*2];u2[u+k*2+1]=U[u+src*2+1];}}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(cat([P,p2]),3));r.setAttribute('normal',new T.BufferAttribute(cat([N,n2]),3));r.setAttribute('uv',new T.BufferAttribute(cat([U,u2]),2));return r;}
function mergeGeos(list){const P=[],N=[],U=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;P.push(g.attributes.position.array);N.push(g.attributes.normal.array);U.push(g.attributes.uv.array);}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(cat(P),3));r.setAttribute('normal',new T.BufferAttribute(cat(N),3));r.setAttribute('uv',new T.BufferAttribute(cat(U),2));return r;}
function sphNormals(g,cx,cy,cz){const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){const x=p[i]-cx,y=p[i+1]-cy,z=p[i+2]-cz,l=Math.hypot(x,y,z)||1;n[i]=x/l;n[i+1]=y/l;n[i+2]=z/l;}g.attributes.normal.needsUpdate=true;}

/* ---------- rendu ---------- */
const stage=$('stage'),canvas=$('c');
const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance'});
const baseDPR=Math.min(window.devicePixelRatio||1,mobile?1.5:2);let resScale=1;
renderer.outputEncoding=SRGB;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();
scene.fog=new T.Fog(0xffa060,70,420);
const camera=new T.PerspectiveCamera(62,1,0.25,900);
function resize(){const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;renderer.setPixelRatio(baseDPR*resScale);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const hemi=new T.HemisphereLight(0xffffff,0x443322,.72);scene.add(hemi);
const sunL=new T.DirectionalLight(0xffffff,1.5);sunL.castShadow=true;
{const SM=mobile?1024:2048;sunL.shadow.mapSize.set(SM,SM);const sc=sunL.shadow.camera;sc.left=-46;sc.right=46;sc.top=46;sc.bottom=-46;sc.near=2;sc.far=220;sunL.shadow.bias=-.00025;sunL.shadow.normalBias=.035;sunL.shadow.radius=2;}
scene.add(sunL,sunL.target);

/* ---------- ciel, nuages, environnement ---------- */
const cloudTex=ctex(1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);
  for(let c=0;c<16;c++){const cx=Math.random()*w,cy=60+Math.random()*(h-120);
    for(let i=0;i<30;i++){const x=cx+(Math.random()+Math.random()-1)*170,y=cy+(Math.random()+Math.random()-1)*45,r=26+Math.random()*70;
      for(const ox of [-w,0,w]){const gr=g.createRadialGradient(x+ox,y,0,x+ox,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x+ox,y,r,0,7);g.fill();}}}},{lin:true});
const skyMat=new T.ShaderMaterial({uniforms:{top:{value:new T.Color(0x3d86d6)},bot:{value:new T.Color(0xffa060)},sunDir:{value:new T.Vector3(0,.1,-1)},sunCol:{value:new T.Color(0xffb070)},clouds:{value:cloudTex},time:{value:0},cover:{value:.8}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;uniform sampler2D clouds;uniform float time;uniform float cover;varying vec3 vP;'+
  'void main(){vec3 d=normalize(vP);float h=d.y;float t=pow(clamp(h*1.6+0.03,0.,1.),0.62);vec3 c=mix(bot,top,t);'+
  'float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,90.)*.9+pow(s,10.)*.22);'+
  'if(h>0.005){vec2 uv=vec2(atan(d.z,d.x)/6.2832*1.6+time*.002,1.0/(h+.22)*.26);float a=texture2D(clouds,uv).a;a=smoothstep(.12,.55,a*cover*2.2)*smoothstep(0.,.14,h);'+
  'vec3 cc=mix(c*.62+vec3(.12),sunCol*1.05+vec3(.1),.18+.7*pow(s,3.));c=mix(c,cc,a*.88);}'+
  'gl_FragColor=vec4(c,1.);}',
  side:T.BackSide,depthWrite:false,fog:false});
const sky=new T.Mesh(new T.SphereGeometry(600,32,20),skyMat);sky.renderOrder=-10;scene.add(sky);
function glowTex(inner,outer){return ctex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,inner);r.addColorStop(.2,inner);r.addColorStop(1,outer);g.fillStyle=r;g.fillRect(0,0,w,h);},{rep:false});}
const glow=glowTex('rgba(255,255,255,1)','rgba(255,255,255,0)');
const sunSpr=new T.Sprite(new T.SpriteMaterial({map:glowTex('rgba(255,246,220,1)','rgba(255,160,70,0)'),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,toneMapped:false}));
sunSpr.scale.set(110,110,1);scene.add(sunSpr);
const moonSpr=new T.Sprite(new T.SpriteMaterial({map:glowTex('rgba(230,238,255,1)','rgba(120,150,255,0)'),transparent:true,depthWrite:false,fog:false,toneMapped:false}));
moonSpr.scale.set(50,50,1);scene.add(moonSpr);
const starGeo=new T.BufferGeometry();{const p=[];for(let i=0;i<700;i++){const a=rng()*6.283,e=Math.acos(rng()*.98),r=560;p.push(Math.sin(e)*Math.cos(a)*r,Math.cos(e)*r,Math.sin(e)*Math.sin(a)*r);}starGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));}
const starMat=new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});
const stars=new T.Points(starGeo,starMat);scene.add(stars);
const KEYS=[ // heure, haut, horizon, hémi ciel, hémi sol, int hémi, couleur soleil, int soleil, nuit
 /* Cotonou : ciel pâle et brumeux en journée, lumière très diffuse, ombres douces (cf. photos) */
 [0,0x17243e,0x27364e,0x46536d,0x191d28,.48,0x8097c5,.12,1],
 [4.8,0x17243e,0x27364e,0x46536d,0x191d28,.48,0x8097c5,.12,1],
 [6.1,0x4e6fa8,0xefb492,0x9fb6cf,0x4a382e,.95,0xffbe92,.7,.25],
 [7.2,0x74a6d6,0xdfeaf2,0xd2e2ef,0x8c7b61,1.05,0xfff3e0,.85,0],
 [10,0x6ba3d6,0xd7e5ee,0xd2e4f2,0x8f8168,1.15,0xfffaf0,1.0,0],
 [14,0x6ba3d6,0xd7e5ee,0xd2e4f2,0x8f8168,1.15,0xfffaf0,1.0,0],
 [16.4,0x7fabd4,0xe9e2d2,0xdae4e6,0x8c7b61,1.1,0xfff0cf,.92,.03],
 [17.6,0x6b83b4,0xffb277,0xd9ae92,0x5a4032,.95,0xff9a4a,.7,.35],
 [18.8,0x394a76,0xe2775a,0x94849f,0x3a2a34,.9,0xff7a4a,.48,.72],
 [19.8,0x17243e,0x27364e,0x46536d,0x191d28,.48,0x8097c5,.12,1],
 [24,0x24365e,0x3d5077,0x5f74a4,0x2e2b38,1.15,0x9db4ff,.5,1]];
const cA=new T.Color(),cB=new T.Color();
function mixKey(h){let i=0;while(i<KEYS.length-2&&h>=KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1);
  const c=k=>cA.set(a[k]).lerp(cB.set(b[k]),t).clone();return{top:c(1),hor:c(2),hs:c(3),hg:c(4),hi:lerp(a[5],b[5],t),sc:c(6),si:lerp(a[7],b[7],t),n:lerp(a[8],b[8],t)};}
const pmrem=new T.PMREMGenerator(renderer);let envRT=null,envHour=-99;
const envMat=new T.ShaderMaterial({uniforms:{top:{value:new T.Color()},bot:{value:new T.Color()},sun:{value:new T.Color()},sd:{value:new T.Vector3(0,.2,-1)}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sun;uniform vec3 sd;varying vec3 vP;void main(){vec3 d=normalize(vP);float t=pow(clamp(d.y*1.4+.1,0.,1.),.7);vec3 c=mix(bot,top,t);if(d.y<0.)c=mix(bot,bot*.35,clamp(-d.y*2.,0.,1.));c+=sun*pow(max(dot(d,sd),0.),40.)*5.;gl_FragColor=vec4(c,1.);gl_FragColor=linearToOutputTexel(gl_FragColor);}',side:T.BackSide});
const envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(50,24,16),envMat));
function updateEnv(k,sd){envMat.uniforms.top.value.copy(k.top).convertSRGBToLinear();envMat.uniforms.bot.value.copy(k.hor).convertSRGBToLinear();
  envMat.uniforms.sun.value.copy(k.sc).convertSRGBToLinear().multiplyScalar(k.si);envMat.uniforms.sd.value.copy(sd);
  const rt=pmrem.fromScene(envScene,.02,.1,200);if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture;}

/* ---------- textures ---------- */
const asphaltTex=ctex(256,512,(g,w,h)=>{
  g.fillStyle='#414247';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){g.fillStyle='rgba('+(Math.random()<.5?'0,0,0':'255,255,255')+','+(.03+Math.random()*.05)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*60,30+Math.random()*90,Math.random()*3,0,7);g.fill();}
  noise(g,w,h,6000,.03,.15,1.6);
  for(const cx of [64,192])for(const ox of [-17,17]){const gr=g.createLinearGradient(cx+ox-10,0,cx+ox+10,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx+ox-10,0,20,h);}
  for(let i=0;i<5;i++){const x=(Math.random()<.5?64:192)+(Math.random()-.5)*16,y=Math.random()*h,gr=g.createRadialGradient(x,y,0,x,y,16);gr.addColorStop(0,'rgba(8,8,10,.5)');gr.addColorStop(1,'rgba(8,8,10,0)');g.fillStyle=gr;g.fillRect(x-16,y-16,32,32);}
  g.strokeStyle='rgba(8,8,10,.65)';g.lineWidth=1.2;for(let i=0;i<8;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=(Math.random()-.5)*20;y+=Math.random()*16;g.lineTo(x,y);}g.stroke();}
  for(const s of [0,1]){const gr=g.createLinearGradient(s?w:0,0,s?w-28:28,0);gr.addColorStop(0,'rgba(176,146,104,.6)');gr.addColorStop(1,'rgba(176,146,104,0)');g.fillStyle=gr;g.fillRect(s?w-28:0,0,28,h);}
  g.fillStyle='rgba(236,232,220,.92)';g.fillRect(14,0,3,h);g.fillRect(w-17,0,3,h);for(const y of [20,270])g.fillRect(w/2-2,y,4,150);
  g.fillStyle='rgba(50,50,54,.85)';for(let i=0;i<320;i++){const x=pick([14,15,16,w-17,w-16,w-15,w/2-2,w/2,w/2+1]);g.fillRect(x,Math.random()*h,2+Math.random()*2,1+Math.random()*9);}
});
const plainAsphalt=ctex(256,256,(g,w,h)=>{g.fillStyle='#414247';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle='rgba(0,0,0,'+(.04+Math.random()*.06)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*60,20+Math.random()*60,Math.random()*3,0,7);g.fill();}
  noise(g,w,h,4000,.03,.14,1.6);for(let i=0;i<6;i++){const x=Math.random()*w,gr=g.createLinearGradient(x-12,0,x+12,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-12,0,24,h);}});
const lateriteTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#9b6a45';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle='rgba('+(Math.random()<.5?'60,30,12':'210,150,100')+','+(.05+Math.random()*.08)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*70,10+Math.random()*40,Math.random()*3,0,7);g.fill();}
  noise(g,w,h,9000,.04,.2,2);g.strokeStyle='rgba(110,120,50,.5)';g.lineWidth=1;for(let i=0;i<120;i++){const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*6,y-4-Math.random()*8);g.stroke();}});
const slabTopTex=ctex(512,512,(g,w,h)=>{g.fillStyle='#b38b60';g.fillRect(0,0,w,h);for(let i=0;i<30;i++){g.fillStyle='rgba('+(Math.random()<.5?'80,50,25':'220,180,130')+','+(.06+Math.random()*.1)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*80,15+Math.random()*50,Math.random()*3,0,7);g.fill();}
  g.fillStyle='rgba(150,145,135,.55)';for(let i=0;i<6;i++){g.fillRect(Math.random()*w,Math.random()*h,60+Math.random()*100,40+Math.random()*80);}noise(g,w,h,8000,.04,.18,2);
  g.strokeStyle='rgba(95,110,45,.6)';for(let i=0;i<140;i++){const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*8,y-5-Math.random()*9);g.stroke();}});
const curbTex=ctex(128,32,(g,w,h)=>{g.fillStyle='#e2ddd0';g.fillRect(0,0,w,h);g.fillStyle='#c4262b';g.fillRect(0,0,w/2,h);noise(g,w,h,500,.05,.2,2);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(.5,'rgba(70,45,25,0)');gr.addColorStop(1,'rgba(70,45,25,.5)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const seaTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#20728f';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*.11+')';g.fillRect(Math.random()*w,Math.random()*h,16+Math.random()*40,2);}});
const zebraTex=ctex(64,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(238,234,222,.9)';for(let y=6;y<h;y+=36)g.fillRect(0,y,w,18);for(let i=0;i<260;i++){g.clearRect(Math.random()*w,Math.random()*h,2+Math.random()*4,1+Math.random()*4);}});
const bumpTex=ctex(256,32,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f5c400':'#1a1a1a';g.fillRect(i*32,0,32,h);}noise(g,w,h,300,.05,.2,2);});
const concTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#c4bcae';g.fillRect(0,0,w,h);noise(g,w,h,3500,.03,.12,2);for(let i=0;i<20;i++){g.fillStyle='rgba(60,45,30,'+Math.random()*.08+')';g.fillRect(Math.random()*w,Math.random()*h,8+Math.random()*30,20+Math.random()*60);}});
const toleTex=ctex(256,256,(g,w,h)=>{for(let x=0;x<w;x++){const s=.5+.5*Math.sin(x/w*Math.PI*2*14);g.fillStyle='rgb('+(150+s*70)+','+(150+s*70)+','+(150+s*70)+')';g.fillRect(x,0,1,h);}
  for(let i=0;i<40;i++){g.fillStyle='rgba(120,50,20,'+(.1+Math.random()*.25)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*30,10+Math.random()*50,0,0,7);g.fill();}noise(g,w,h,1800,.03,.1,1.5);});
const barkTex=ctex(64,256,(g,w,h)=>{g.fillStyle='#6a4a30';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle='rgba('+(Math.random()<.5?'20,10,5':'150,110,80')+','+(.1+Math.random()*.25)+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,30+Math.random()*120);}});
const palmBarkTex=ctex(64,256,(g,w,h)=>{g.fillStyle='#8a7050';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9){g.fillStyle='rgba(50,35,20,.55)';g.fillRect(0,y,w,2.5);g.fillStyle='rgba(190,160,120,.25)';g.fillRect(0,y+3,w,2);}noise(g,w,h,500,.05,.2,2);});
const leafTex=ctex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);const cl=[];for(let i=0;i<5;i++)cl.push([110+Math.random()*290,150+Math.random()*220,90+Math.random()*60]);
  for(let pass=0;pass<3;pass++)for(let i=0;i<330;i++){const c=pick(cl),a=Math.random()*6.283,r=Math.sqrt(Math.random())*c[2];let x=c[0]+Math.cos(a)*r*1.15,y=c[1]+Math.sin(a)*r*.85;
    const lt=pass===0?18+Math.random()*10:pass===1?26+Math.random()*10:34+Math.random()*12;const up=1-clamp((y-80)/340,0,1);
    g.fillStyle='hsl('+(88+Math.random()*28)+','+(42+Math.random()*14)+'%,'+(lt+up*8)+'%)';g.beginPath();g.ellipse(x,y,9+Math.random()*13,5+Math.random()*7,Math.random()*3,0,7);g.fill();}});
const frondTex=ctex(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#4a6a2a';g.lineWidth=3;g.beginPath();g.moveTo(0,64);g.lineTo(w,64);g.stroke();
  for(let i=1;i<56;i++){const x=i*9,len=(1-i/60)*58+8,sg=i%2?1:-1;g.strokeStyle='hsl('+(95+Math.random()*20)+',55%,'+(24+Math.random()*12)+'%)';g.lineWidth=3.2;g.beginPath();g.moveTo(x,64);g.lineTo(x+22,64+sg*len);g.stroke();}});
const treadTex=ctex(128,32,(g,w,h)=>{g.fillStyle='#161616';g.fillRect(0,0,w,h);g.fillStyle='#2a2a2a';for(let x=0;x<w;x+=8){g.fillRect(x,0,5,h);}noise(g,w,h,300,.05,.15,1.5);});
const spokeTex=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#b9bdc2';g.lineWidth=1.6;for(let i=0;i<36;i++){const a=i/36*6.283,off=(i%2?.18:-.18);g.beginPath();g.moveTo(128+Math.cos(a+off)*16,128+Math.sin(a+off)*16);g.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118);g.stroke();}
  g.strokeStyle='#8a8f95';g.lineWidth=7;g.beginPath();g.arc(128,128,122,0,7);g.stroke();},{rep:false});
const springTex=ctex(16,64,(g,w,h)=>{g.fillStyle='#202020';g.fillRect(0,0,w,h);g.fillStyle='#c9ccd0';for(let y=0;y<h;y+=8)g.fillRect(0,y,w,4);});
const smokeTex=glowTex('rgba(200,200,200,.6)','rgba(200,200,200,0)');
function waxTex(i){const pal=[['#d8431f','#f2c200','#1f3f8f','#f2ede0'],['#1f7a4a','#f2c200','#c8302b','#f2ede0'],['#7a2f8a','#f08a1a','#1d6fa8','#f2ede0'],['#c8302b','#1a1a1a','#f2b8c0','#f2ede0']][i%4];
  return ctex(256,256,(g,w,h)=>{g.fillStyle=pal[2];g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=c*64+(r%2?32:0),y=r*64+32;g.fillStyle=pal[0];g.beginPath();g.arc(x,y,26,0,7);g.fill();g.fillStyle=pal[3];g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle=pal[1];g.beginPath();g.arc(x,y,9,0,7);g.fill();
    g.fillStyle=pal[1];for(let k=0;k<6;k++){const a=k*1.047;g.beginPath();g.ellipse(x+Math.cos(a)*34,y+Math.sin(a)*34,6,3,a,0,7);g.fill();}}noise(g,w,h,400,.04,.1,2);});}
const WAX=[0,1,2,3].map(waxTex);
function plateTex(n){return ctex(256,64,(g,w,h)=>{g.fillStyle='#f4f1e6';rr(g,2,2,w-4,h-4,8);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=3;g.stroke();g.fillStyle='#0b8a4a';g.fillRect(8,8,10,h-16);g.fillStyle='#fcd116';g.fillRect(18,8,10,(h-16)/2);g.fillStyle='#e8112d';g.fillRect(18,8+(h-16)/2,10,(h-16)/2);
  g.fillStyle='#1a1a1a';g.font='bold 34px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2+14,h/2+2);},{rep:false});}
const PLATES=['RB 4821','AB 3307','RB 9154','BE 6012','RB 2780','TG 1145'].map(plateTex);

/* façades */
const SHOP=[{w:'#e6d7ae',sh:'#2c6c9c',sign:'#1d5fa8',t:'ALIMENTATION GÉNÉRALE'},{w:'#d8c9a6',sh:'#6f7f84',sign:'#0b8a4a',t:'PHARMACIE'},{w:'#e9dcc0',sh:'#a23a2a',sign:'#c8302b',t:'QUINCAILLERIE'},
  {w:'#cfd8c4',sh:'#3a7a4a',sign:'#d9a400',t:'BAR RESTAURANT'},{w:'#e9c9a0',sh:'#5a4a8a',sign:'#7a3f98',t:'COUTURE MODE'},{w:'#dfe2e4',sh:'#2a2a2e',sign:'#1a1a1a',t:'CYBER CAFÉ'},
  {w:'#e8d0c0',sh:'#c8802a',sign:'#e0732a',t:'SALON DE COIFFURE'},{w:'#d9d2c2',sh:'#2f6f9a',sign:'#0e5a9a',t:'MOBILE MONEY'}];
function shopTex(c){return ctex(1024,256,(g,w,h)=>{
  g.fillStyle=c.w;g.fillRect(0,0,w,h);g.fillStyle=c.sign;g.fillRect(0,8,w,52);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,8,w,3);g.fillRect(0,57,w,3);
  g.fillStyle='#fff';g.font='bold 34px Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(c.t,w/4,36);g.fillText(c.t,w*3/4,36);
  for(let i=0;i<4;i++){const x=i*256,open=Math.random()<.45;
    if(open){const gr=g.createLinearGradient(0,90,0,250);gr.addColorStop(0,'#2a2018');gr.addColorStop(1,'#120d09');g.fillStyle=gr;g.fillRect(x+22,92,212,158);
      for(let k=0;k<26;k++){g.fillStyle=pick(['#c8302b','#e8b800','#2f7bd0','#2f9b4a','#e8e0d0','#e0732a']);g.fillRect(x+28+Math.random()*190,100+Math.random()*100,6+Math.random()*12,10+Math.random()*16);}
      g.fillStyle='#8a6a48';g.fillRect(x+22,206,212,14);g.fillStyle=c.sh;g.fillRect(x+22,72,212,18);}
    else{g.fillStyle=c.sh;g.fillRect(x+22,92,212,158);g.fillStyle='rgba(0,0,0,.22)';for(let y=94;y<250;y+=5)g.fillRect(x+22,y,212,1.5);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+22,92,212,6);}
    g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,64,5,190);}
  const gr=g.createLinearGradient(0,150,0,256);gr.addColorStop(0,'rgba(70,45,25,0)');gr.addColorStop(1,'rgba(70,45,25,.45)');g.fillStyle=gr;g.fillRect(0,150,w,106);
  for(let i=0;i<40;i++){g.fillStyle='rgba(60,40,20,'+Math.random()*.12+')';g.fillRect(Math.random()*w,64,2+Math.random()*4,30+Math.random()*80);}noise(g,w,h,2500,.02,.08,1.5);});}
function upperTex(v){const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=1024;a.height=b.height=512;const g=a.getContext('2d'),e=b.getContext('2d');
  g.fillStyle='#f5f1e8';g.fillRect(0,0,1024,512);e.fillStyle='#000';e.fillRect(0,0,1024,512);
  for(let i=0;i<120;i++){g.fillStyle='rgba(70,50,30,'+Math.random()*.06+')';g.fillRect(Math.random()*1024,Math.random()*512,10+Math.random()*50,20+Math.random()*120);}
  for(let r=0;r<2;r++)for(let c=0;c<4;c++){const x=c*256,y=r*256,lit=Math.random()<.45;
    if(v===0){const wx=x+58,wy=y+44,ww=140,wh=128;g.fillStyle='#d6d0c2';g.fillRect(wx-8,wy-8,ww+16,wh+16);
      const gr=g.createLinearGradient(wx,wy,wx+ww,wy+wh);gr.addColorStop(0,'#5d7690');gr.addColorStop(.5,'#2e3f52');gr.addColorStop(1,'#1b2733');g.fillStyle=gr;g.fillRect(wx,wy,ww,wh);
      if(Math.random()<.5){g.fillStyle='#2d6a8f';g.fillRect(wx,wy,ww/2-2,wh);for(let k=wy;k<wy+wh;k+=7){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(wx,k,ww/2-2,2);}}
      g.fillStyle='#bdb7a8';g.fillRect(x,y+196,256,18);g.fillStyle='#7a766c';for(let k=0;k<256;k+=12)g.fillRect(x+k,y+176,3,20);g.fillRect(x,y+174,256,4);
      if(Math.random()<.35){g.fillStyle='#e8e8e8';g.fillRect(x+206,y+60,36,28);g.fillStyle='#999';g.fillRect(x+210,y+66,28,6);}
      if(Math.random()<.3){g.fillStyle=pick(['#c8302b','#2f7bd0','#e8b800','#2f9b4a']);g.fillRect(x+70+Math.random()*90,y+180,26,14);}
      if(lit){e.fillStyle='#ffd58a';e.fillRect(wx,wy,ww,wh);}}
    else if(v===1){for(let k=0;k<2;k++){const wx=x+34+k*108,wy=y+60,ww=84,wh=110;g.fillStyle='#cfc9bb';g.fillRect(wx-5,wy-5,ww+10,wh+10);g.fillStyle='#2b3a47';g.fillRect(wx,wy,ww,wh);
        g.fillStyle=Math.random()<.5?'#3b7a5a':'#4f6f9a';for(let s=wy;s<wy+wh;s+=9)g.fillRect(wx,s,ww,6);if(lit&&k===(Math.random()*2|0)){e.fillStyle='#ffd58a';e.fillRect(wx,wy,ww,wh);}}
      g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,y+236,256,20);}
    else{g.fillStyle='#8f8b82';g.fillRect(x,y+8,256,26);g.fillRect(x,y+226,256,30);const gr=g.createLinearGradient(x,y+34,x,y+226);gr.addColorStop(0,'#6f93b2');gr.addColorStop(1,'#34506a');g.fillStyle=gr;g.fillRect(x,y+34,256,192);
      g.fillStyle='#d8d4ca';g.fillRect(x,y+34,6,192);g.fillRect(x+125,y+34,6,192);if(lit){e.fillStyle='#ffe0a0';e.fillRect(x+6,y+34,118,192);}}}
  for(let i=0;i<60;i++){g.fillStyle='rgba(50,35,20,'+(.05+Math.random()*.08)+')';g.fillRect(Math.random()*1024,Math.random()*512,2+Math.random()*3,40+Math.random()*130);}
  const m=new T.CanvasTexture(a),em=new T.CanvasTexture(b);[m,em].forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.encoding=SRGB;});return[m,em];}
const lm=$('loadmsg');
