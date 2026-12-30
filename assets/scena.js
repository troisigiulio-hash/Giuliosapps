// Oggetti 3D: la G, il blocco SOLD OUT e le "copertine" delle app.
import * as T from './three/three.module.min.js';
import {RoundedBoxGeometry} from './three/RoundedBoxGeometry.js';
import ISOLA from './isola.js';
const ACID='#b6ff00', INK='#0b0b0b', FONT='Archivo';
let R,env; const viste=new Set(); const mouse={x:0,y:0,v:0,cx:-9999,cy:-9999};
addEventListener('pointermove',e=>{const x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1;mouse.v=Math.min(1,mouse.v+Math.hypot(x-mouse.x,y-mouse.y)*.5);mouse.x=x;mouse.y=y;mouse.cx=e.clientX;mouse.cy=e.clientY},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>mouse.cx=mouse.cy=-9999);

export function avvia3D(){
 try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch{return false}
 R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;R.setClearColor(0,0);R.setScissorTest(true);
 // studio fotografico finto, da riflettere nel cromo
 const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,32,32),new T.MeshBasicMaterial({side:1,map:tela(8,512,(g)=>{const q=g.createLinearGradient(0,0,0,512);[[0,'#fff'],[.3,'#e9eef4'],[.44,'#98a3b0'],[.495,'#4a525c'],[.505,'#060606'],[.57,'#26282b'],[.72,'#8e8f8c'],[1,'#f2efe8']].forEach(c=>q.addColorStop(...c));g.fillStyle=q;g.fillRect(0,0,8,512)})})));const luce=(w,h,p,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:2}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
 luce(9,3,[0,8,2],9);luce(2,9,[-8,1,3],7);luce(1,9,[7,0,5],8);luce(.6,9,[3.5,0,8],5);luce(9,1.2,[0,-6,5],1.6);luce(4,2,[0,2,-9],4);luce(5,2.2,[2,3,9],3.2);luce(2.4,5,[-5,-1,8],2.6);
 const p=new T.PMREMGenerator(R);env=p.fromScene(s,.025).texture;p.dispose();return true}

export class Vista{
 constructor(cv,fai,{fov=28,z=8,y=0}={}){this.cv=cv;this.g=cv.getContext('2d');this.s=new T.Scene();this.s.environment=env;this.cam=new T.PerspectiveCamera(fov,1,.1,60);this.cam.position.set(0,y,z);this.cam.lookAt(0,0,0);
  const l=new T.DirectionalLight('#fff',1.6);l.position.set(-3,5,6);this.s.add(l);
  this.perno=new T.Group();this.s.add(this.perno);this.visto=false;this.io=new IntersectionObserver(e=>this.visto=e.at(-1).isIntersecting,{rootMargin:'80px'});this.io.observe(cv);
  this.tick=fai(this)||(()=>{});this.t=0;viste.add(this)}
 disegna(dt){const d=Math.min(devicePixelRatio||1,innerWidth<700?1.75:2),w=Math.round(this.cv.clientWidth*d),h=Math.round(this.cv.clientHeight*d);if(!w||!h)return;
  if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h;this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  this.t+=dt;this.tick(this.t,dt);const b=R.domElement;if(b.width<w||b.height<h)R.setSize(Math.max(b.width,w),Math.max(b.height,h),false);
  R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.clear();R.render(this.s,this.cam);this.g.clearRect(0,0,w,h);this.g.drawImage(b,0,b.height-h,w,h,0,0,w,h)}
 chiudi(){viste.delete(this);this.io.disconnect();this.s.traverse(o=>{o.geometry?.dispose()})}
}
export function giraTutto(fermo){let p=performance.now();const f=n=>{const dt=Math.min(.05,(n-p)/1000);p=n;mouse.v*=.95;if(!document.hidden)for(const v of viste)if(v.visto)v.disegna(fermo?0:dt);fermo?setTimeout(()=>requestAnimationFrame(f),250):requestAnimationFrame(f)};requestAnimationFrame(f)}

const cromo=()=>new T.MeshStandardMaterial({color:'#e9ebee',metalness:1,roughness:.07,envMapIntensity:1.15});
const nero=(r=.35)=>new T.MeshStandardMaterial({color:'#111',metalness:.35,roughness:r});
const verde=(r=.3)=>new T.MeshStandardMaterial({color:ACID,metalness:.05,roughness:r});
const M=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
const box=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01));
const cil=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n);
function tela(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function ombra(w,h,y,a=.5){const t=tela(128,128,(g)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.5,`rgba(0,0,0,${a*.4})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});return M(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),0,y,0,-Math.PI/2)}

// ---------- G cromata e appuntita
export function creaG(v,{vel=.9}={}){
 const s=new T.Shape(),q=(a,b,c,d)=>s.quadraticCurveTo(a,b,c,d);
 s.moveTo(1.08,.3);q(.98,.66,.64,.84);q(.34,.98,.1,1.0);q(.03,1.12,-.02,1.62);q(-.07,1.12,-.2,.98);q(-.76,.82,-.94,.15);q(-1.12,.05,-1.55,0);q(-1.12,-.05,-.94,-.15);q(-.76,-.82,-.2,-.98);q(-.07,-1.12,-.02,-1.62);q(.03,-1.12,.1,-1.0);q(.42,-.96,.6,-.76);q(.74,-.92,.8,-1.38);q(.9,-.8,.88,-.14);q(1.0,-.04,1.42,.02);q(.98,.1,.6,.1);q(.26,.1,-.16,.26);q(.12,-.02,.4,-.12);s.lineTo(.4,-.46);q(.26,-.7,.04,-.68);q(-.42,-.58,-.46,0);q(-.42,.58,.06,.68);q(.62,.72,1.08,.3);
 const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.17,bevelSize:.075,bevelOffset:-.045,bevelSegments:5,curveSegments:22});g.center();
 {const p=g.attributes.position,n=g.attributes.normal,k=new T.Vector3();for(let i=0;i<p.count;i++)if(Math.abs(n.getZ(i))>.98){k.set(p.getX(i)*.42,p.getY(i)*.5+.12*Math.sin(p.getX(i)*5),n.getZ(i)).normalize();n.setXYZ(i,k.x,k.y,k.z)}}
 const m=new T.Mesh(g,cromo());v.perno.add(m);let a=0,vic=0,ix=0,iy=0;
 // più il mouse è vicino, più la G accelera, si gonfia e si piega verso di lui
 return(t,dt)=>{const r=v.cv.getBoundingClientRect(),dx=mouse.cx-(r.left+r.width/2),dy=mouse.cy-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,raggio=Math.max(380,r.width*2),q=Math.max(0,1-d/raggio)**1.3,m1=Math.min(1,dt*7),forza=Math.min(1,d/(r.width*.5));
  vic+=(q-vic)*m1;ix+=(dy/d*q*forza*.95-ix)*m1;iy+=(dx/d*q*forza-iy)*m1;a+=dt*(vel+vic*5.5+mouse.v*(3+vic*12));
  m.rotation.y=a;v.perno.rotation.set(ix+mouse.y*.12,0,-iy*.6);v.perno.position.set(iy*.22,-ix*.22,0);v.perno.scale.setScalar(1+vic*.16)}}

// ---------- Blocco SOLD OUT, si rompe in pezzi
function creaBlocco(){
 const faccia=(righe,w,h)=>{const dis=(sf,tx)=>(g)=>{g.fillStyle=sf;g.fillRect(0,0,w,h);g.fillStyle=tx;g.textAlign='center';g.textBaseline='alphabetic';const n=righe.length,H=(h-60)/n;righe.forEach((r,i)=>{g.save();g.font=`900 200px ${FONT}`;const m=g.measureText(r),mh=m.actualBoundingBoxAscent;g.translate(w/2,30+H*(i+1)-8);g.scale((w-90)/m.width,(H-16)/mh);g.fillText(r,0,0);g.restore()})};
   return new T.MeshStandardMaterial({map:tela(w,h,dis(ACID,INK)),bumpMap:tela(w,h,dis('#fff','#000')),bumpScale:6,roughness:.24,metalness:.05,envMapIntensity:.8})};
 const A=faccia(['SOLD','OUT'],1024,600),B=faccia(['S/O'],420,600),C=faccia(['SOLD OUT'],1024,420),mat=[B,B,C,C,A,A];
 const G=new T.Group(),dim=[2.5,1.46,1.02],int=M(new RoundedBoxGeometry(...dim,4,.05),mat);G.add(int);
 const pez=new T.Group(),n=[5,3,2],taglio=new T.MeshStandardMaterial({color:'#86bd00',roughness:.7});pez.visible=false;G.add(pez);
 for(let i=0;i<n[0];i++)for(let j=0;j<n[1];j++)for(let k=0;k<n[2];k++){const d=dim.map((q,a)=>q/n[a]),g=new T.BoxGeometry(...d),uv=g.attributes.uv,c=[i,j,k];
  const map=(f,ui,u,vi,vv)=>{for(let a=0;a<4;a++){const o=f*4+a,U=uv.getX(o),V=uv.getY(o);uv.setXY(o,(u<0?n[ui]-1-c[ui]+U:c[ui]+U)/n[ui],(vv<0?n[vi]-1-c[vi]+V:c[vi]+V)/n[vi])}};
  map(0,2,-1,1,1);map(1,2,1,1,1);map(2,0,1,2,-1);map(3,0,1,2,1);map(4,0,1,1,1);map(5,0,-1,1,1);
  const est=[i===n[0]-1,i===0,j===n[1]-1,j===0,k===1,k===0],m=M(g,mat.map((x,a)=>est[a]?x:taglio));m.userData.p=new T.Vector3(...c.map((q,a)=>(q+.5)*d[a]-dim[a]/2));m.position.copy(m.userData.p);pez.add(m)}
 let rotto=-1;
 return{G,rompi(){if(rotto>=0)return false;rotto=0;int.visible=false;pez.visible=true;pez.children.forEach(m=>{const p=m.userData.p;m.userData.v=new T.Vector3(p.x*3.2+(Math.random()-.5)*3,p.y*3+3+Math.random()*2,p.z*4+(Math.random()-.5)*3);m.userData.r=[...Array(3)].map(()=>(Math.random()-.5)*12)});return true},
  passo(dt){if(rotto<0)return;rotto+=dt;const f=Math.min(1,Math.max(0,(rotto-1.7)/.8)),e=f*f*(3-2*f),u=Math.min(rotto,1.7);pez.children.forEach(m=>{const{p,v,r}=m.userData;m.position.set(p.x+v.x*u*(1-e),p.y+(v.y*u-6.5*u*u)*(1-e),p.z+v.z*u*(1-e));m.rotation.set(r[0]*u*(1-e),r[1]*u*(1-e),r[2]*u*(1-e))});if(f>=1){rotto=-1;int.visible=true;pez.visible=false}},
  get rotto(){return rotto>=0}}}

// ---------- App Argentina: la valigia
function valigia(v){const g=new T.Group();v.perno.add(g);
 const cel=new T.MeshPhysicalMaterial({color:'#5fb0ea',roughness:.22,clearcoat:1,clearcoatRoughness:.08}),bia=new T.MeshPhysicalMaterial({color:'#f6f6f2',roughness:.25,clearcoat:1}),c=cromo(),n=nero();
 for(const z of[-.24,.24]){g.add(M(box(1.9,2.5,.46,.2),cel,0,0,z))}
 g.add(M(box(1.93,2.53,.07,.03),c));
 for(const z of[-.475,.475])for(let i=0;i<7;i++){const x=-.72+i*.24;g.add(M(new T.CapsuleGeometry(.042,2.05,6,12),i>=2&&i<=4?bia:cel,x,0,z))}
 for(const x of[-1,1])for(const y of[-1,1])g.add(M(box(.34,.34,1.0,.1),c,x*.81,y*1.1,0));
 for(const x of[-.34,.34])g.add(M(cil(.035,.035,1.0),c,x,1.65,-.2));g.add(M(box(.86,.15,.2,.07),n,0,2.15,-.2));
 for(const x of[-.72,.72])for(const z of[-.3,.3]){g.add(M(cil(.13,.13,.1),n,x,-1.42,z,0,0,Math.PI/2));g.add(M(cil(.06,.06,.12),c,x,-1.42,z,0,0,Math.PI/2))}
 const ad=(w,h,x,y,rz,f,px=512)=>{const t=tela(px,px*h/w,f);g.add(M(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.5}),x,y,.535,0,0,rz))};
 ad(.95,.95,-.3,.55,.12,(q,w)=>{const m=w/2;q.fillStyle='#fff';q.beginPath();q.arc(m,m,m-4,0,7);q.fill();q.fillStyle='#ffb81c';q.beginPath();for(let i=0;i<32;i++){const a=i*Math.PI/16,r=i%2?m*.48:m*.86;q.lineTo(m+Math.cos(a)*r,m+Math.sin(a)*r)}q.fill();q.fillStyle='#fff';q.beginPath();q.arc(m,m,m*.4,0,7);q.fill();q.fillStyle='#ffb81c';q.beginPath();q.arc(m,m,m*.33,0,7);q.fill()});
 ad(1.35,.5,.12,-.28,-.07,(q,w,h)=>{q.fillStyle=INK;q.fillRect(0,0,w,h);q.fillStyle=ACID;q.textAlign='center';q.textBaseline='middle';q.font=`900 100px ${FONT}`;const m=q.measureText('ARGENTINA').width;q.setTransform((w-36)/m,0,0,1.25,w/2,h/2+4);q.fillText('ARGENTINA',0,0)});
 ad(.8,.62,.42,-.83,.1,(q,w,h)=>{q.fillStyle='#ff5a36';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.beginPath();q.moveTo(0,h);q.lineTo(w*.2,h*.5);q.lineTo(w*.32,h*.66);q.lineTo(w*.5,h*.16);q.lineTo(w*.62,h*.42);q.lineTo(w*.7,h*.3);q.lineTo(w,h);q.fill();q.fillStyle='#17324a';q.fillRect(0,h*.84,w,h)});
 ad(.5,.5,-.55,-.85,-.2,(q,w)=>{q.fillStyle='#fff';q.fillRect(0,0,w,w);q.fillStyle=INK;q.textAlign='center';q.font=`900 190px ${FONT}`;q.fillText('BUE',w/2,w*.62)});
 v.perno.add(ombra(3.8,2.4,-1.56));g.position.y=-.12;v.perno.position.y=-.2;return(t,dt)=>{}}

// ---------- My Favignana: plastico dell'isola, costa e rilievo veri (forma in isola.js)
function isola(v){const g=new T.Group();v.perno.add(g);const W=176,H=110,L=3.7,P=2.34,b=atob(ISOLA),c=cromo(),val=(x,z)=>b.charCodeAt(Math.max(0,Math.min(H-1,z))*W+Math.max(0,Math.min(W-1,x)));
 const z0=v.cam.position.z,inquadra=()=>{const d=z0*Math.max(1,1.1/v.cam.aspect);v.cam.position.set(0,d*.52,d*.854);v.cam.lookAt(0,0,0)};
 const alt=q=>q<100?-.06*(100-q)/20:Math.min(1,(q-100)/22)*.075+Math.max(0,q-122)/133*.5, suolo=(u,w)=>alt(val(Math.round(u*(W-1)),Math.round(w*(H-1))));
 // terra
 const p=[],col=[],ix=[],tufo=new T.Color('#f4e3bd'),campo=new T.Color('#b9c98a'),monte=new T.Color('#6f8f5c'),k=new T.Color();
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=val(i,j),n=Math.sin(i*.9)*Math.sin(j*.7+i*.2)*.5+.5;p.push((i/(W-1)-.5)*L,alt(q),(j/(H-1)-.5)*P);k.copy(tufo).lerp(campo,Math.min(1,Math.max(0,(q-119)/5))*(.65+n*.35)).lerp(monte,Math.min(1,Math.max(0,(q-132)/45)));col.push(k.r,k.g,k.b)}
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;if(Math.max(val(i,j),val(i+1,j),val(i,j+1),val(i+1,j+1))>84)ix.push(a,a+W,a+1,a+1,a+W,a+W+1)}
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(p,3));tg.setAttribute('color',new T.Float32BufferAttribute(col,3));tg.setIndex(ix);tg.computeVertexNormals();g.add(M(tg,new T.MeshStandardMaterial({vertexColors:true,roughness:.75,envMapIntensity:.75})));
 // mare: chiaro vicino a riva, blu al largo
 const mt=tela(W*4,H*4,(q,w,h)=>{const d=document.createElement('canvas');d.width=W;d.height=H;const x=d.getContext('2d'),im=x.createImageData(W,H),A=[150,240,226],B=[24,170,200],C=[8,92,168];for(let i=0;i<W*H;i++){const t=Math.min(1,(100-Math.min(100,b.charCodeAt(i)))/75),e=t<.4?t/.4:(t-.4)/.6,[f,o]=t<.4?[A,B]:[B,C];for(let n=0;n<3;n++)im.data[i*4+n]=f[n]+(o[n]-f[n])*e;im.data[i*4+3]=255}x.putImageData(im,0,0);q.imageSmoothingQuality='high';q.drawImage(d,0,0,w,h)});
 const mg=new T.PlaneGeometry(L,P,56,36);mg.rotateX(-Math.PI/2);const mare=M(mg,new T.MeshPhysicalMaterial({map:mt,roughness:.2,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.7}));g.add(mare);
 g.add(M(new T.BoxGeometry(L,.3,P),new T.MeshPhysicalMaterial({color:'#0b62ad',roughness:.15,clearcoat:1}),0,-.172,0));
 // base con il nome
 g.add(M(box(L+.14,.42,P+.14,.05),nero(.3),0,-.5,0));g.add(M(box(L+.18,.045,P+.18,.02),c,0,-.3,0));
 const nome=(w,x,z,ry)=>g.add(M(new T.PlaneGeometry(w,.27),new T.MeshStandardMaterial({roughness:.5,transparent:true,map:tela(1400,Math.round(1400*.27/w),(q,a,h)=>{q.fillStyle=ACID;q.textAlign='center';q.textBaseline='alphabetic';q.font=`900 200px ${FONT}`;const m=q.measureText('FAVIGNANA');q.setTransform((a-20)/m.width,0,0,(h-12)/m.actualBoundingBoxAscent,a/2,h-6);q.fillText('FAVIGNANA',0,0)})}),x,-.505,z,0,ry));
 const X=(L+.14)/2+.004,Z=(P+.14)/2+.004;nome(3.4,0,Z,0);nome(3.4,0,-Z,Math.PI);nome(2.05,X,0,Math.PI/2);nome(2.05,-X,0,-Math.PI/2);
 // cale: verde calma, giallo poco mossa, arancio mossa
 const pos=(u,w)=>[(u-.5)*L,suolo(u,w),(w-.5)*P];
 const palle=[[.484,.503,'#23d17a'],[.785,.86,'#ffc21c'],[.595,.687,'#23d17a'],[.128,.594,'#ff8a3c'],[.177,.268,'#ffc21c'],[.659,.383,'#23d17a'],[.333,.671,'#ff8a3c']].map(([u,w,cl])=>{const[x,y,z]=pos(u,w),o=new T.Group();o.position.set(x,Math.max(0,y),z);o.add(M(cil(.012,.012,.26,8),c,0,.13,0));o.add(M(new T.SphereGeometry(.075,24,16),new T.MeshPhysicalMaterial({color:cl,roughness:.2,clearcoat:1}),0,.3,0));g.add(o);return o});
 // segnaposto grande
 const pin=new T.Group(),sg=new T.Shape(),R0=.33,an=.62;sg.moveTo(0,0);sg.lineTo(R0*Math.cos(an),.78-R0*Math.sin(an));sg.absarc(0,.78,R0,-an,Math.PI+an,false);sg.lineTo(0,0);const bu=new T.Path();bu.absarc(0,.78,.145,0,Math.PI*2,true);sg.holes.push(bu);
 const pg=new T.ExtrudeGeometry(sg,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:5,curveSegments:40});pg.translate(0,.03,-.05);pin.add(M(pg,new T.MeshPhysicalMaterial({color:'#ff3d1f',roughness:.2,clearcoat:1,envMapIntensity:.7})));for(const z of[.09,-.09])pin.add(M(new T.TorusGeometry(.15,.028,12,40),c,0,.81,z));
 const[px,py,pz]=pos(.78,.6);pin.position.set(px,py,pz);pin.scale.setScalar(1.15);g.add(pin);const om=ombra(.6,.6,Math.max(0,py)+.09,.55);om.position.x=px;om.position.z=pz;g.add(om);
 // gozzo
 const go=new T.Group(),sh=new T.Shape();sh.moveTo(.2,0);sh.quadraticCurveTo(.08,.085,-.17,.06);sh.lineTo(-.17,-.06);sh.quadraticCurveTo(.08,-.085,.2,0);const sc=(d,m,y,s)=>{const e=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});e.rotateX(-Math.PI/2);const o=M(e,m,0,y,0);o.scale.set(s,1,s);go.add(o)};
 const bi=new T.MeshPhysicalMaterial({color:'#fff',roughness:.25,clearcoat:1});sc(.05,bi,0,1);sc(.018,new T.MeshStandardMaterial({color:'#1668d8',roughness:.4}),.065,1.03);sc(.012,new T.MeshStandardMaterial({color:'#c98a4b',roughness:.6}),.09,.86);
 for(const x of[-.12,.03])for(const z of[-.04,.04])go.add(M(cil(.005,.005,.13,6),c,x,.16,z));go.add(M(box(.2,.014,.12,.006),new T.MeshStandardMaterial({color:'#ff4b2b',roughness:.5}),-.045,.23,0));
 const scia=M(new T.PlaneGeometry(.5,.2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tela(128,64,(q)=>{const n=q.createLinearGradient(0,0,128,0);n.addColorStop(0,'rgba(255,255,255,0)');n.addColorStop(1,'rgba(255,255,255,.85)');q.fillStyle=n;q.beginPath();q.moveTo(128,26);q.lineTo(0,0);q.lineTo(26,32);q.lineTo(0,64);q.lineTo(128,38);q.fill()})}),-.38,.022,0,-Math.PI/2);go.add(scia);go.scale.setScalar(1.1);g.add(go);
 const via=a=>{const x=Math.cos(a),z=Math.sin(a),r=(x**4+z**4)**-.25;return[x*r*1.67,z*r*1.04]};
 g.add(ombra(5,3.7,-.73));g.position.y=-.18;g.scale.setScalar(1.02);const O=mg.attributes.position;
 return(t,dt)=>{inquadra();for(let i=0;i<O.count;i++){const x=O.getX(i),z=O.getZ(i);O.setY(i,.007*Math.sin(x*6+t*1.6)+.006*Math.sin(z*7-t*1.2+x*3))}O.needsUpdate=true;mg.computeVertexNormals();
  const s=Math.abs(Math.sin(t*1.9));pin.position.y=py+.03+s*.16;pin.rotation.y=-v.perno.rotation.y+.25*Math.sin(t*.9);om.material.opacity=1-s*.5;palle.forEach((o,i)=>o.scale.setScalar(1+.08*Math.sin(t*2.2+i*1.7)));
  const a=1.9-t*.22,[x,z]=via(a),[x2,z2]=via(a-.02);go.position.set(x,.005+.012*Math.sin(t*2.4),z);go.rotation.set(.07*Math.sin(t*2),Math.atan2(-(z2-z),x2-x),.05*Math.sin(t*2.6),'YXZ')}}

// ---------- App PLIS: confezionatrice inventata
function macchina(v){const g=new T.Group();v.perno.add(g);const c=cromo(),n=nero(),a=verde(),sat=new T.MeshStandardMaterial({color:'#c9ccd0',metalness:1,roughness:.28});
 g.add(M(box(2.0,.85,1.3,.06),n,0,-1.15,0));g.add(M(box(2.06,.09,1.36,.03),c,0,-.7,0));
 for(const x of[-.85,.85])for(const z of[-.5,.5])g.add(M(cil(.06,.08,.18),c,x,-1.65,z));
 for(const x of[-.88,.88])for(const z of[-.52,.52])g.add(M(box(.1,2.25,.1,.02),sat,x,.42,z));
 g.add(M(box(1.9,.12,1.18,.04),n,0,1.54,0));
 g.add(M(cil(.62,.17,.62,48),c,0,1.94,.05));g.add(M(new T.TorusGeometry(.62,.035,12,48),c,0,2.25,.05,Math.PI/2));g.add(M(cil(.585,.585,.02,48),a,0,2.17,.05));
 g.add(M(cil(.19,.19,1.15,36),c,0,.92,.05));g.add(M(new T.ConeGeometry(.44,.5,36,1,true,0,Math.PI*1.5),new T.MeshStandardMaterial({color:'#dfe2e6',metalness:1,roughness:.1,side:2}),0,1.0,.05,Math.PI));
 const bob=new T.Group();bob.position.set(0,.78,-.85);bob.rotation.z=Math.PI/2;bob.add(M(cil(.5,.5,1.1,48),a));for(const y of[-.6,.6])bob.add(M(cil(.6,.6,.05,48),c,0,y,0));const croce=M(box(.12,1.34,.9,.03),n);bob.add(croce);g.add(bob);
 const ga=[-1,1].map(s=>{const m=M(box(.3,.16,.55,.03),n,s*.4,.12,.05);g.add(m);g.add(M(cil(.04,.04,.5),c,s*.68,.12,.05,0,0,Math.PI/2));return m});
 const et=tela(256,320,(q,w,h)=>{q.fillStyle=ACID;q.fillRect(0,0,w,h);q.fillStyle=INK;q.textAlign='center';q.font=`900 92px ${FONT}`;q.fillText('PLIS',w/2,h/2+30)}),pm=new T.MeshPhysicalMaterial({map:et,roughness:.25,clearcoat:.8});
 const pacco=()=>{const m=M(new T.SphereGeometry(.3,28,20),pm);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.3,y=p.getY(i)/.3,z=p.getZ(i)/.3,sx=Math.sign(x)*Math.abs(x)**.45,sy=Math.sign(y)*Math.abs(y)**.45;p.setXYZ(i,sx*.23,sy*.3,z*.13)}m.geometry.computeVertexNormals();return m};
 const cade=pacco();g.add(cade);
 g.add(M(box(.8,.1,2.3,.04),n,0,-.56,1.0));for(const x of[-.43,.43])g.add(M(box(.05,.16,2.32,.02),c,x,-.54,1.0));for(const z of[.75,1.95])for(const x of[-.3,.3])g.add(M(cil(.035,.035,1.05),c,x,-1.12,z));
 const file=[0,1,2].map(()=>{const p=pacco();p.rotation.x=-Math.PI/2;g.add(p);return p});
 g.add(M(box(.07,.9,.07,.02),c,1.12,-.05,.62));const q=new T.Group();q.position.set(1.14,.55,.68);q.rotation.y=.35;q.add(M(box(.62,.5,.1,.04),n));
 q.add(M(new T.PlaneGeometry(.52,.4),new T.MeshBasicMaterial({map:tela(260,200,(k,w,h)=>{k.fillStyle='#0a1400';k.fillRect(0,0,w,h);k.fillStyle=ACID;k.font=`900 62px ${FONT}`;k.fillText('PLIS',16,66);[.9,.6,.75].forEach((b,i)=>k.fillRect(16,90+i*34,(w-32)*b,20))})}),0,0,.056));g.add(q);
 const lam=new T.MeshStandardMaterial({color:ACID,emissive:ACID,emissiveIntensity:1});g.add(M(cil(.03,.03,.3),c,.75,1.73,.4));g.add(M(cil(.09,.09,.14),nero(),.75,1.9,.4));g.add(M(cil(.09,.09,.16),lam,.75,2.06,.4));
 g.add(M(new T.PlaneGeometry(1.66,2.05),new T.MeshPhysicalMaterial({color:'#dff5ff',transparent:true,opacity:.13,roughness:.03,metalness:0,side:2}),-.93,.42,0,0,Math.PI/2));
 g.add(ombra(4.6,4.2,-1.73));g.scale.setScalar(.88);g.position.y=-.2;let k=0;
 return(t,dt)=>{k+=dt*.55;const f=k%1;bob.rotation.x=k*2.2;ga.forEach((m,i)=>m.position.x=(i?1:-1)*(.4-.22*Math.max(0,Math.sin(f*Math.PI*2))));const d=Math.max(0,(f-.5)*2);cade.position.set(0,-.12-d*d*.3,.05+d*.25);cade.rotation.x=-d*Math.PI/2;cade.scale.setScalar(Math.min(1,.25+f*1.6));
  file.forEach((p,i)=>{const z=.35+((i+f)/3)*1.75;p.position.set(0,-.38,z);p.scale.setScalar(z>1.95?Math.max(.01,1-(z-1.95)*6):1)});lam.emissiveIntensity=.4+1.6*(Math.sin(k*9)>0?1:0)}}

// ---------- Next drop: qualcosa sotto un telo
function telo(v){const N=220,K=90,p=[],ix=[],H=2.3,base=[];
 for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,s=j/K,ca=Math.cos(a),sa=Math.sin(a),n=4,q=(Math.abs(ca)**n+Math.abs(sa)**n)**(-1/n)*.86;let r,y;
  const st=.3;if(s<st){const u=s/st;r=q*u*.97;y=H/2+.1*(1-u*u)+.03*Math.sin(a*3+u*4)}else{const u=(s-st)/(1-st);const pie=(Math.sin(a*9+1.3*Math.sin(a*2))*.6+Math.sin(a*17+.7)*.25)*u**1.1;const ang=Math.max(0,Math.abs(ca*sa)*2-.55)*u*.42;r=q*(.97+.05*Math.min(1,u*6))+u*u*.24+pie*.15+ang;y=H/2-Math.min(1,u/.93)*(H-.02);if(u>.93){r+=(u-.93)*3.6;y+=.03*Math.sin(a*11)}y-=.05*Math.exp(-u*30)*0}
  base.push([r*ca,y,r*sa*.92,s,a]);p.push(r*ca,y,r*sa*.92)}
 for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const m=M(g,new T.MeshPhysicalMaterial({color:'#17181a',roughness:.38,metalness:.15,sheen:1,sheenColor:new T.Color('#777'),side:2,envMapIntensity:1.5}));v.perno.add(m);
 const car=new T.Group();car.position.set(.55,.15,1.12);car.rotation.z=-.1;car.add(M(box(.74,.98,.04,.02),verde(.5)));car.add(M(new T.PlaneGeometry(.66,.9),new T.MeshStandardMaterial({roughness:.6,map:tela(330,450,(q,w,h)=>{q.fillStyle=ACID;q.fillRect(0,0,w,h);q.fillStyle=INK;q.beginPath();q.arc(w/2,44,17,0,7);q.fill();q.textAlign='center';q.font=`900 330px ${FONT}`;q.fillText('?',w/2,355);q.font=`800 44px ${FONT}`;q.fillText('NEXT DROP',w/2,424)})}),0,0,.022));v.perno.add(car);
 v.perno.add(ombra(4.4,4.2,-H/2-.01));let e=0;v.scuoti=()=>{e=1};const P=g.attributes.position;
 return(t,dt)=>{e*=.965;const on=e>.02;if(on||v._w){v._w=on;for(let i=0;i<base.length;i++){const[x,y,z,s,a]=base[i],w=on?e*s*.13*Math.sin(t*22+a*3+y*3):0;P.setXYZ(i,x*(1+w),y+(on&&s<.35?e*.12*Math.abs(Math.sin(t*16+a)):0),z*(1+w))}P.needsUpdate=true;g.computeVertexNormals()}car.rotation.x=.04*Math.sin(t*1.4)+e*.5*Math.sin(t*20)}}

// ---------- Favignana Drift: cabinato da sala giochi, con le foto vere del gioco sullo schermo
function cabinato(v){const g=new T.Group();v.perno.add(g);const c=cromo(),n=nero(.3),ac=verde();
 const s=new T.Shape();s.moveTo(-.8,-1.7);s.lineTo(.72,-1.7);s.lineTo(.72,-.5);s.lineTo(1.02,-.28);s.lineTo(1.0,-.1);s.lineTo(.42,.06);s.lineTo(.12,1.12);s.lineTo(.5,1.3);s.lineTo(.46,1.82);s.lineTo(-.8,1.82);s.closePath();
 const lato=(z,d,m,b=.03)=>{const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3});e.translate(0,0,-d/2);const o=M(e,m,0,0,z);return o};
 const corpo=new T.Group();corpo.rotation.y=-Math.PI/2;g.add(corpo);
 const fianco=new T.MeshPhysicalMaterial({color:'#d3122f',roughness:.25,clearcoat:1});for(const z of[-.93,.93])corpo.add(lato(z,.09,fianco));for(const z of[-.93,.93]){const o=lato(z,.05,c,.05);o.scale.set(1.0,1.0,1);corpo.add(o)}
 const int=lato(0,1.72,n,.001);int.scale.set(.955,.985,1);corpo.add(int);
 const piano=(w,h,m,x,y,rz)=>{const p=M(new T.PlaneGeometry(w,h),m);const q=new T.Group();q.position.set(x,y,0);q.rotation.z=rz;p.rotation.y=Math.PI/2;q.add(p);corpo.add(q);return p};
 const L=new T.TextureLoader(),im=['guida','faro','bar'].map(k=>{const t=L.load(`assets/drift-${k}.jpg`);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
 const sch=new T.MeshBasicMaterial({map:im[0]});piano(1.6,1.08,nero(.2),.285,.6,.275);piano(1.42,.98,sch,.305,.605,.275);
 const ins=new T.MeshStandardMaterial({emissive:'#fff',emissiveIntensity:.55,roughness:.4});ins.map=ins.emissiveMap=tela(1024,300,(q,w,h)=>{q.fillStyle=ACID;q.fillRect(0,0,w,h);q.fillStyle=INK;q.textAlign='center';q.font=`italic 900 150px ${FONT}`;q.setTransform(1,0,-.18,1,20,0);const r=(x,y,l)=>{q.save();const m=q.measureText(x).width;q.translate(w/2,y);q.scale(l/m,1);q.fillText(x,0,0);q.restore()};r('FAVIGNANA',140,860);r('DRIFT',272,860)});
 piano(1.76,.5,ins,.52,1.56,.076);
 const cr=new T.Group();cr.position.set(.76,.02,0);cr.rotation.z=.27;corpo.add(cr);const vol=new T.Group();vol.position.set(.0,.26,.0);vol.rotation.set(0,Math.PI/2,0);const vr=new T.Group();vr.rotation.x=-.55;vol.add(vr);const vg=new T.Group();vr.add(vg);vg.add(M(new T.TorusGeometry(.3,.045,14,48),n));for(const r of[0,2.1,4.2])vg.add(M(box(.05,.28,.03,.01),c,Math.sin(r)*.14,-Math.cos(r)*.14,0,0,0,r));vg.add(M(cil(.08,.08,.06),ac,0,0,.02,Math.PI/2));vr.add(M(cil(.05,.05,.34),c,0,0,-.18,Math.PI/2));cr.add(vol);
 for(const[z,m]of[[-.62,ac],[.62,fianco],[-.42,c]])cr.add(M(cil(.07,.08,.06),m,.02,.06,z));
 for(const z of[-.25,.25]){corpo.add(M(box(.03,.42,.3,.01),c,.735,-1.05,z));corpo.add(M(box(.03,.16,.04,.01),ac,.755,-.98,z))}
 v.perno.add(ombra(4.6,4.2,-1.74));g.position.y=0;g.scale.setScalar(.98);
 return(t,dt)=>{sch.map=im[Math.floor(t/2.4)%3];vg.rotation.z=.7*Math.sin(t*1.7)+.25*Math.sin(t*4.1)}}

const FAI={valigia,isola,cabinato,macchina,telo};
// Card e schermata: oggetto che gira piano, segue il mouse, si trascina; con blocco se sold out
export function creaOggetto(v,{oggetto,soldout,trascina}){
 const passo=FAI[oggetto](v),st={su:0,vuole:0,a:oggetto==='macchina'?-.55:-.42,va:0,px:0,py:0};let bl;
 if(soldout){bl=creaBlocco();bl.G.position.set(0,.05,3);v.s.add(bl.G)}
 v.su=b=>st.vuole=b?1:0;v.rompi=()=>{st.vuole=1;return bl?.rompi()};
 if(trascina){let giu=null;v.cv.style.touchAction='pan-y';v.cv.addEventListener('pointerdown',e=>{giu=e.clientX;v.cv.setPointerCapture(e.pointerId)});v.cv.addEventListener('pointermove',e=>{if(giu===null)return;st.va=(e.clientX-giu)*.012;st.a+=st.va;giu=e.clientX});for(const n of['pointerup','pointercancel'])v.cv.addEventListener(n,()=>giu=null)}
 let vs=0,ang=0;const a0=st.a;
 return(t,dt)=>{passo(t,dt);vs+=((st.vuole-st.su)*150-vs*15)*dt;st.su+=vs*dt;const s=Math.max(0,st.su);
  if(trascina){st.a+=dt*.45+st.va*.9;st.va*=.93;v.perno.rotation.y=st.a}else v.perno.rotation.y=a0+Math.sin(t*.5)*.38+(soldout?0:s*.55)+mouse.x*.12;
  v.perno.rotation.x=.16+mouse.y*.05;const k=1+(soldout?-.1*s:.07*s);v.perno.scale.setScalar(k);
  if(bl){ang+=dt*2.1;bl.passo(dt);bl.G.visible=s>.02||bl.rotto;bl.G.scale.setScalar(Math.max(.001,s*.82));bl.G.rotation.set(.18+Math.sin(ang*.5)*.14,ang,-.1)}}}
