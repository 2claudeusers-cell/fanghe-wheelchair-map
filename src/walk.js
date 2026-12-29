// 芳和里 3D 走訪。座標單位是公尺，x 向東、z 向南，原點是里中心。
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=i=>document.getElementById(i),D=WD,U=v=>v/10,touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');
const X=(la,lo)=>[(lo-D.ctr[1])*100900,-(la-D.ctr[0])*110800],LL=(x,z)=>[D.ctr[0]-z/110800,D.ctr[1]+x/100900];
const P2=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([U(a[i]),-U(a[i+1])]);return o};
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch{$('lt').textContent='這台裝置的瀏覽器不能顯示 3D 畫面。請換一台電腦或手機，或回地圖使用平面導航。';throw 0}
let pr=Math.min(devicePixelRatio||1,touch?1.5:2),shadows=!touch;
ren.setPixelRatio(pr);ren.shadowMap.enabled=shadows;ren.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene,cam=new T.PerspectiveCamera(68,1,.12,1500);cam.rotation.order='YXZ';sc.fog=new T.Fog('#d3e4e6',90,720);sc.background=new T.Color('#d3e4e6');
sc.add(new T.HemisphereLight('#eaf6ff','#b9b19c',1.75));const sun=new T.DirectionalLight('#fff0d2',2.3);sun.castShadow=shadows;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:10,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;sc.add(sun,sun.target);
{const g=new T.SphereGeometry(1300,24,12),c=[],p=g.attributes.position,a=new T.Color('#d3e4e6'),b=new T.Color('#5fa9d6');for(let i=0;i<p.count;i++){const k=Math.max(0,Math.min(1,p.getY(i)/800)),q=a.clone().lerp(b,k);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,depthTest:false}));m.renderOrder=-30;m.frustumCulled=false;m.onBeforeRender=()=>{};sc.add(m);sc.userData.sky=m}
// ---------- 貼圖
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(w,h,f)=>{const t=new T.CanvasTexture(cv(w,h,f));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());return t};
const tile=(g,w,h,s,c)=>{g.fillStyle='#f6f4ef';g.fillRect(0,0,w,h);g.fillStyle=c;for(let y=0;y<h;y+=s)g.fillRect(0,y,w,1);for(let x=0;x<w;x+=s*2)g.fillRect(x,0,1,h)};
const win=(g,x,y,w,h,n)=>{g.fillStyle='#8d9696';g.fillRect(x-4,y-4,w+8,h+8);const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#5e7984');q.addColorStop(.5,'#33474f');q.addColorStop(1,'#4b656f');g.fillStyle=q;g.fillRect(x,y,w,h);g.fillStyle='#c7cdcc';for(let i=1;i<n;i++)g.fillRect(x+w*i/n-2,y,4,h);g.fillStyle='#0002';g.fillRect(x-4,y+h+4,w+8,5)};
const TX=[tex(512,512,(g,w,h)=>{tile(g,w,h,10,'#e2ddd2');win(g,34,50,184,130,3);win(g,300,60,130,112,2);win(g,34,306,184,130,3);win(g,300,316,130,112,2);
  g.strokeStyle='#9aa3a0';g.lineWidth=3;g.fillStyle='#d9dddb66';g.fillRect(24,44,204,152);for(let x=24;x<=228;x+=17){g.beginPath();g.moveTo(x,40);g.lineTo(x,198);g.stroke()}for(const y of[40,92,146,198]){g.beginPath();g.moveTo(24,y);g.lineTo(228,y);g.stroke()}
  g.fillStyle='#e8e9e5';g.fillRect(446,400,50,38);g.fillStyle='#7c8684';g.beginPath();g.arc(464,419,13,0,7);g.fill();g.fillStyle='#d6d0c2';g.fillRect(0,0,w,12);g.fillRect(0,256,w,12)}),
 tex(512,512,(g,w,h)=>{tile(g,w,h,16,'#e6e4dd');for(const y of[0,256]){g.fillStyle='#d2cec4';g.fillRect(0,y+178,w,14);g.fillStyle='#faf9f6';g.fillRect(20,y+150,216,60);g.fillStyle='#46565b';g.fillRect(28,y+44,200,106);win(g,44,y+52,168,98,2);win(g,290,y+60,90,110,2);win(g,408,y+60,64,64,1);g.fillStyle='#b9b4a8';for(let x=30;x<232;x+=14)g.fillRect(x,y+152,3,56)}}),
 tex(256,256,(g,w,h)=>{g.fillStyle='#e9eded';g.fillRect(0,0,w,h);for(const y of[0,128])for(const x of[0,64,128,192]){const q=g.createLinearGradient(x,y,x+64,y+128);q.addColorStop(0,'#7fa5b1');q.addColorStop(1,'#416370');g.fillStyle=q;g.fillRect(x+4,y+26,56,92)}}),
 tex(512,256,(g,w,h)=>{g.fillStyle='#f2ede2';g.fillRect(0,0,w,h);g.fillStyle='#d8cfbd';g.fillRect(0,0,w,18);g.fillRect(0,0,22,h);g.fillRect(256,0,22,h);win(g,50,70,180,110,4);win(g,306,70,180,110,4)}),
 // 一樓：鐵捲門、店面、公寓大門
 tex(1024,256,(g,w,h)=>{g.fillStyle='#ddd8cc';g.fillRect(0,0,w,h);const sh=(x,c)=>{g.fillStyle=c;g.fillRect(x+16,56,224,200);g.fillStyle='#0000001f';for(let y=56;y<256;y+=9)g.fillRect(x+16,y,224,2)},gl=(x,c)=>{g.fillStyle=c;g.fillRect(x+10,40,236,30);win(g,x+18,76,130,150,2);win(g,x+162,76,74,178,1);g.fillStyle='#ffe9b855';g.fillRect(x+18,76,130,150)};sh(0,'#aeb7b6');gl(256,'#8d6a4d');g.fillStyle='#a34436';g.fillRect(570,60,90,196);g.fillStyle='#7c2f24';g.fillRect(613,60,4,196);win(g,684,80,66,90,2);gl(768,'#3e6d6b');g.fillStyle='#b9b3a5';g.fillRect(0,0,w,20)}),
 tex(64,64,(g,w,h)=>{g.fillStyle='#f0eeea';g.fillRect(0,0,w,h);g.fillStyle='#d5d3cd';for(let x=0;x<w;x+=8)g.fillRect(x,0,2,h)})];
const TS=[[6.4,6.4],[6.4,6.4],[6.4,6.4],[8,3.2],[12.8,3.2],[2,2]],MT=TX.map(t=>new T.MeshLambertMaterial({map:t,vertexColors:true}));
const TINT=['#f3e9dc','#e7d9c6','#efe9e2','#d9d3ca','#e8d2c4','#d5dcd6','#f0e2c8','#dbe0e4','#e3cfc0','#ece6d2'].map(c=>new T.Color(c));
// ---------- 地面：由下往上依序畫，不寫深度，避免閃爍
const upw=p=>{for(let i=0;i<p.length;i+=9)if((p[i+5]-p[i+2])*(p[i+6]-p[i])-(p[i+3]-p[i])*(p[i+8]-p[i+2])<0)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}return p};
const flat=(pos,col,ord)=>{upw(pos);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));const m=new T.Mesh(g,new T.MeshLambertMaterial({color:col,side:T.DoubleSide,depthTest:false,depthWrite:false}));m.renderOrder=ord;m.receiveShadow=true;m.frustumCulled=false;return m};
const rib=(o,p,w,y=0,cap=true)=>{const r=w/2;for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;const u=-(b[1]-a[1])/l*r,v=(b[0]-a[0])/l*r;o.push(a[0]+u,y,a[1]+v,b[0]+u,y,b[1]+v,b[0]-u,y,b[1]-v,a[0]+u,y,a[1]+v,b[0]-u,y,b[1]-v,a[0]-u,y,a[1]-v)}
 if(cap)for(const c of p)for(let k=0;k<8;k++){const s=k*Math.PI/4,t=s+Math.PI/4;o.push(c[0],y,c[1],c[0]+Math.cos(s)*r,y,c[1]+Math.sin(s)*r,c[0]+Math.cos(t)*r,y,c[1]+Math.sin(t)*r)}};
const area=(o,p,h=[],y=0)=>{const v=q=>q.map(c=>new T.Vector2(c[0],c[1])),A=v(p),H=h.map(v),all=[...A,...H.flat()];for(const f of T.ShapeUtils.triangulateShape(A,H))for(const i of f)o.push(all[i].x,y,all[i].y)};
sc.add(flat([-4e3,0,-4e3,4e3,0,-4e3,4e3,0,4e3,-4e3,0,-4e3,4e3,0,4e3,-4e3,0,4e3],'#cfccc3',-20));
const RD=D.r.map(r=>({k:r[0],w:r[1],p:P2(r[2])}));
{const g=[[],[],[]];D.g.forEach(q=>area(g[q[0]],P2(q[1]),q[2].map(P2)));sc.add(flat(g[1],'#7f9f68',-19),flat(g[0],'#9dbb7d',-18),flat(g[2],'#b98a6b',-17));
 const a=[],b=[],c=[],d=[],e=[],s=[];for(const r of RD){if(r.k<2){rib(a,r.p,r.w+(r.k?.6:3.4));rib(b,r.p,r.w)}else if(r.k===2)rib(c,r.p,r.w);else if(r.k===4)rib(s,r.p,r.w,0,false)}
 const X3=RD.filter(r=>r.k===3).map(r=>r.p[r.p.length>>1]);
 const along=(p,f,st)=>{let q=st/2;for(let i=1;i<p.length;i++){const[A,B]=[p[i-1],p[i]],l=Math.hypot(B[0]-A[0],B[1]-A[1]);for(;q<l;q+=st)f(A[0]+(B[0]-A[0])*q/l,A[1]+(B[1]-A[1])*q/l,(B[0]-A[0])/l,(B[1]-A[1])/l);q-=l}};
 for(const r of RD){if(r.k===3)along(r.p,(x,z,u,v)=>rib(d,[[x+v*1.7,z-u*1.7],[x-v*1.7,z+u*1.7]],.45,0,false),.95);if(r.k===0&&r.w>=7)along(r.p,(x,z,u,v)=>{if(X3.every(q=>Math.hypot(q[0]-x,q[1]-z)>13))rib(e,[[x-u*1.6,z-v*1.6],[x+u*1.6,z+v*1.6]],.14,0,false)},8)}
 sc.add(flat(a,'#b9b7b0',-16),flat(c,'#d8c9b2',-15),flat(b,'#6b7072',-14),flat(e,'#f3efe0',-13),flat(d,'#f7f6f1',-12),flat(s,'#c0533a',-11));
 const st=[];for(const r of RD)if(r.k===4)along(r.p,(x,z,u,v)=>st.push([x,z,Math.atan2(u,v),r.w]),.6);
 const m=new T.InstancedMesh(new T.BoxGeometry(1,.16,.28),new T.MeshLambertMaterial({color:'#d3cec2'}),st.length),q=new T.Object3D;st.forEach((s,i)=>{q.position.set(s[0],.08,s[1]);q.rotation.y=s[2];q.scale.x=s[3];q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.frustumCulled=false;sc.add(m)}
// ---------- 建築
const CH=240,cell=(x,z)=>Math.floor(x/CH)+'_'+Math.floor(z/CH),G=20,gk=(x,z)=>Math.floor(x/G)*4096+Math.floor(z/G),bG=new Map,put=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
const BL=D.b.map(b=>({p:P2(b[0]),h:U(b[1]),t:b[2]}));
{const ch=new Map,roof=new Map,tank=[],box=[];
 for(const b of BL){const p=b.p;if(T.ShapeUtils.area(p.map(c=>new T.Vector2(c[0],c[1])))<0)p.reverse();
  let cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const c of p){cx+=c[0]/p.length;cz+=c[1]/p.length;x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);z0=Math.min(z0,c[1]);z1=Math.max(z1,c[1])}
  const k=cell(cx,cz),c=TINT[rnd()*TINT.length|0],s=.92+rnd()*.1;if(!roof.has(k))roof.set(k,{p:[],c:[]});const R=roof.get(k),n0=R.p.length;area(R.p,p,[],b.h);const rc=b.t===1?[.62,.68,.67]:[.6*s,.58*s,.54*s];for(let i=n0;i<R.p.length;i+=3)R.c.push(...rc);
  if(b.t===1)continue;
  b.bb=[x0,x1,z0,z1];for(let x=Math.floor(x0/G);x<=Math.floor(x1/G);x++)for(let z=Math.floor(z0/G);z<=Math.floor(z1/G);z++)put(bG,x*4096+z,b);
  const lo=b.h<4,up=lo?5:b.t===2?2:b.t===3?3:rnd()<.55?0:1,wall=(m,y0,y1,shift)=>{const key=k+'|'+m;if(!ch.has(key))ch.set(key,{m,p:[],n:[],u:[],c:[]});const o=ch.get(key),[tw,th]=TS[m];let q=shift;
   for(let i=0;i<p.length;i++){const a=p[i],e=p[(i+1)%p.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.05)continue;const nx=(e[1]-a[1])/l,nz=-(e[0]-a[0])/l,rep=m===5||l<2?l/tw:Math.max(1,Math.round(l/tw*2))/2,u0=l<2?.0:q%1,u1=l<2?u0+.04:u0+rep;q+=.25;
    o.p.push(a[0],y0,a[1],e[0],y1,e[1],e[0],y0,e[1],a[0],y0,a[1],a[0],y1,a[1],e[0],y1,e[1]);const v0=(y0-(y0>0?3.2:0))/th,v1=v0+(y1-y0)/th;o.u.push(u0,v0,u1,v1,u1,v0,u0,v0,u0,v1,u1,v1);for(let j=0;j<6;j++){o.n.push(nx,0,nz);o.c.push(c.r*s,c.g*s,c.b*s)}}};
  if(lo||b.t===3)wall(up,0,b.h,0);else{wall(4,0,3.2,(rnd()*4|0)/4);wall(up,3.2,b.h,(rnd()*2|0)/2)}
  if(b.t===0&&b.h>9&&x1-x0>7&&z1-z0>7){if(inP(p,cx,cz)){box.push([cx,b.h+1.3,cz]);if(inP(p,cx+3,cz+1))tank.push([cx+3,b.h+1.1,cz+1])}}}
 for(const o of ch.values()){const g=new T.BufferGeometry;for(const[n,a,z]of[['position',o.p,3],['normal',o.n,3],['uv',o.u,2],['color',o.c,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,z));const m=new T.Mesh(g,MT[o.m]);MT[o.m].side=T.DoubleSide;m.castShadow=m.receiveShadow=true;sc.add(m)}
 for(const o of roof.values()){upw(o.p);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));const n=new Float32Array(o.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;sc.add(m)}
 inst(new T.BoxGeometry(3,2.6,3.6),'#cfc8ba',box);inst(new T.CylinderGeometry(.8,.8,1.9,10),'#c3ccd0',tank)}
function inP(p,x,z){let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
// 依區塊分批的重複物件，看不到的整批不畫
function inst(g,col,pts,f){const by=new Map;pts.forEach(p=>put(by,cell(p[0],p[2]),p));const q=new T.Object3D,mt=col.isMaterial?col:new T.MeshLambertMaterial({color:col});for(const a of by.values()){const m=new T.InstancedMesh(g,mt,a.length);a.forEach((p,i)=>{q.position.set(p[0],p[1],p[2]);q.rotation.set(0,0,0);q.scale.setScalar(1);f?.(q,p,m,i);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();sc.add(m)}}
// ---------- 高架道路和捷運
{const top=[],bot=[],side=[],pil=[];for(const[pp,h,w]of D.deck){const p=P2(pp),H=i=>(Array.isArray(h)?h[Math.min(i,h.length-1)]:h)/10;let run=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;const u=-(b[1]-a[1])/l*w/2,v=(b[0]-a[0])/l*w/2,ya=H(i-1),yb=H(i),Q=(o,s1,d1,s2,d2)=>o.push(a[0]+u*s1,ya+d1,a[1]+v*s1,b[0]+u*s1,yb+d1,b[1]+v*s1,b[0]+u*s2,yb+d2,b[1]+v*s2,a[0]+u*s1,ya+d1,a[1]+v*s1,b[0]+u*s2,yb+d2,b[1]+v*s2,a[0]+u*s2,ya+d2,a[1]+v*s2);
   Q(top,1,0,-1,0);Q(bot,1,-1.1,-1,-1.1);Q(side,1,-1.1,1,.9);Q(side,-1,-1.1,-1,.9);
   for(run+=l;run>26;run-=26){const t=(l-(run-26))/l,y=ya+(yb-ya)*t;if(y>3)pil.push([a[0]+(b[0]-a[0])*t,(y-1.1)/2,a[1]+(b[1]-a[1])*t,y-1.1,w])}}}
 for(const[o,c]of[[top,'#767b7d'],[bot,'#a5a49e'],[side,'#c2c1ba']]){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;sc.add(m)}
 inst(new T.CylinderGeometry(.75,.75,1,12),'#b5b4ad',pil,(q,p)=>q.scale.set(p[4]<4?.4:1,p[3],p[4]<4?.4:1))}
// ---------- 樹、號誌、座椅
{const tp=P2(D.t).map(p=>[p[0],0,p[1],.75+rnd()*.6]);inst(new T.CylinderGeometry(.12,.2,3,6),'#7a6450',tp,(q,p)=>{q.position.y=1.5*p[3];q.scale.setScalar(p[3])});
 const l=[[0,3.9,0,1.75],[.9,3.3,.4,1.15],[-.8,3.4,-.5,1.2]].map(([x,y,z,r])=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.13*Math.sin(a*5+b*7+c*3);p.setXYZ(i,a*k+x,b*k*.9+y,c*k+z)}g.computeVertexNormals();return g});
 const C=['#6f9a55','#86a95f','#5c8a50','#93ad68'].map(c=>new T.Color(c));inst(mergeGeometries(l),new T.MeshLambertMaterial({color:'#fff',flatShading:true}),tp,(q,p,m,i)=>{q.scale.setScalar(p[3]);q.rotation.y=p[0];m.setColorAt(i,C[Math.abs(p[0]*7|0)%4])});
 const pl=(a,h)=>P2(a).map(p=>[p[0],h/2,p[1]]);inst(new T.CylinderGeometry(.07,.09,4.6,6),'#5d6a6c',pl(D.sig,4.6));inst(new T.BoxGeometry(1.1,.4,.25),'#2b3335',pl(D.sig,9),(q)=>{});inst(new T.BoxGeometry(.24,.24,.3),'#3fae6a',pl(D.sig,9).map(p=>[p[0]+.34,p[1],p[2]]));inst(new T.CylinderGeometry(.06,.1,7,6),'#8d9796',pl(D.lamp,7));
 const se=D.seat.map(s=>X(s[0],s[1]));inst(mergeGeometries([new T.BoxGeometry(1.6,.08,.45).translate(0,.45,0),new T.BoxGeometry(1.6,.4,.06).translate(0,.72,-.22),new T.BoxGeometry(.08,.45,.4).translate(-.65,.22,0),new T.BoxGeometry(.08,.45,.4).translate(.65,.22,0)]),'#a8713f',se.map(p=>[p[0],0,p[1]]));
 inst(new T.CylinderGeometry(.05,.05,2.8,6),'#3b5560',pl(D.bs,2.8))}
// ---------- 招牌和地標文字：靠近才產生
const FF='"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',PAL=[['#b8382c','#fff'],['#1f5f8f','#fff'],['#f4c542','#3a2a14'],['#2f7a4f','#fff'],['#fbf7ec','#9a2f24'],['#e47b2a','#fff'],['#274050','#ffe08a'],['#fbf7ec','#1c4e5c']];
const txt=(s,c,vert)=>{const n=[...s],L=vert?n.length*70+30:Math.max(200,n.length*78+44),t=new T.CanvasTexture(cv(vert?100:L,vert?L:112,(g,w,h)=>{g.fillStyle=c[0];g.fillRect(0,0,w,h);g.strokeStyle=c[1];g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);g.fillStyle=c[1];g.textAlign='center';g.textBaseline='middle';g.font=`700 ${vert?60:70}px ${FF}`;if(vert)n.forEach((k,i)=>g.fillText(k,w/2,i*70+52,84));else g.fillText(s,w/2,h/2+4,w-28)}));t.colorSpace=T.SRGBColorSpace;return[t,L]};
const pl=new T.PlaneGeometry(1,1),bx=new T.BoxGeometry(1,1,1);
const mkSign=s=>{const i=Math.abs(s[1]*3+s[2]),c=PAL[i%PAL.length],n=[...s[0]].length,v=i%3===0&&n<=7&&!/[A-Za-z]/.test(s[0]),[t,L]=txt(s[0],c,v),g=new T.Group,m=new T.MeshLambertMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.25}),a=s[3]*Math.PI/180,x=U(s[1]),z=-U(s[2]);
 if(v){const h=L/100*.75,b=new T.Mesh(bx,new T.MeshLambertMaterial({color:c[0]}));b.scale.set(.75,h,.14);g.add(b);for(const k of[0,1]){const f=new T.Mesh(pl,m);f.scale.set(.75,h,1);f.position.z=k?-.08:.08;f.rotation.y=k*Math.PI;g.add(f)}g.position.set(x+Math.cos(a)*.55,3.7+h/2,z-Math.sin(a)*.55);g.rotation.y=a}
 else{const w=Math.min(3.1,L/112*.75),f=new T.Mesh(pl,m);f.scale.set(w,w*112/L,1);const b=new T.Mesh(bx,new T.MeshLambertMaterial({color:c[0]}));b.scale.set(w,w*112/L,.12);b.position.z=-.07;g.add(f,b);g.position.set(x+Math.cos(a)*.16,3.05,z-Math.sin(a)*.16);g.rotation.y=a+Math.PI/2}
 g.userData.free=()=>{t.dispose();m.dispose()};return g};
const mkLab=(s,big)=>{const[t]=txt(s,big?['#17505c','#fff']:['#fff','#17292e']),im=t.image,m=new T.SpriteMaterial({map:t,fog:false}),g=new T.Sprite(m),h=big?1.5:.62;g.scale.set(h*im.width/im.height,h,1);g.userData.free=()=>{t.dispose();m.dispose()};return g};
const LZ=[];D.s.forEach(s=>LZ.push({x:U(s[1]),z:-U(s[2]),r:85,f:()=>mkSign(s)}));
const lab=(a,big,r,y,f)=>a.forEach(p=>{const[x,z]=X(p[0],p[1]);LZ.push({x,z,r,f:()=>{const g=mkLab(f(p),big);g.position.set(x,y,z);return g}})});
lab(D.market.filter(m=>m[3]==='傳統市場'),1,260,8,p=>p[2]);lab(D.mrt,1,420,17,p=>p[2]);lab(D.act,1,160,8,p=>p[2]);lab(D.med.filter(m=>m[3]==='醫院'),1,200,9,p=>p[2]);lab(D.pk.map(p=>[p[1],p[2],p[0]]),1,170,7,p=>p[2]);P2(D.bs).forEach((q,i)=>lab([[...LL(...q),D.bus[i][2]]],0,70,3.1,p=>'公車 '+p[2]));lab(D.wc,0,80,3.2,()=>'公廁');lab(D.seat,0,45,1.7,()=>'座椅');lab(D.rest,0,70,3,p=>'休息點候選 '+p[2]);
let lzT=0;const lazy=()=>{let n=0;for(const o of LZ){const d=Math.hypot(o.x-me.x,o.z-me.z);if(!o.g&&d<o.r){if(++n>6)continue;o.g=o.f();sc.add(o.g)}else if(o.g&&d>o.r+25){sc.remove(o.g);o.g.userData.free();o.g=null}}};
// ---------- 輪椅和人
const L=(c)=>new T.MeshLambertMaterial({color:c}),Mk=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;return o};
const chair=new T.Group,elder=new T.Group,helper=new T.Group,wh=[];
{const k=L('#26343a'),me_=L('#aab5b8'),sk=L('#e2b48f'),B=(a,b,c)=>new T.BoxGeometry(a,b,c),C=(r,h,q=r)=>new T.CylinderGeometry(q,r,h,10);
 for(const s of[-1,1]){const w=new T.Group;w.position.set(s*.31,.31,0);const t=new T.Mesh(new T.TorusGeometry(.29,.022,6,26),k);t.castShadow=true;w.add(t);for(let i=0;i<4;i++){const p=new T.Mesh(B(.56,.012,.012),me_);p.rotation.z=i*Math.PI/4;w.add(p)}w.rotation.y=Math.PI/2;chair.add(w);wh.push(w);
  chair.add(Mk(C(.075,.04),k,s*.24,.08,-.5,0,0,Math.PI/2),Mk(B(.03,.55,.03),me_,s*.25,.72,.22),Mk(B(.03,.03,.2),me_,s*.25,.98,.3),Mk(C(.022,.13),k,s*.25,.98,.42,Math.PI/2),Mk(B(.05,.03,.36),k,s*.27,.67,-.03),Mk(B(.03,.42,.03),me_,s*.2,.32,-.42,.35),Mk(B(.15,.02,.2),k,s*.11,.12,-.56))}
 chair.add(Mk(B(.5,.05,.46),L('#1f6a78'),0,.47,-.02),Mk(B(.5,.45,.04),L('#1f6a78'),0,.74,.22));
 elder.add(Mk(C(.19,.5,.15),L('#8a5a72'),0,.76,.05),Mk(new T.SphereGeometry(.13,14,12),sk,0,1.13,.02),Mk(new T.SphereGeometry(.137,14,10,0,7,0,1.75),L('#e9e9e6'),0,1.145,.035,.35),Mk(B(.36,.12,.42),L('#4a5a66'),0,.55,-.2),Mk(B(.34,.42,.11),L('#4a5a66'),0,.33,-.42,.15));for(const s of[-1,1])elder.add(Mk(C(.045,.36),L('#8a5a72'),s*.21,.74,-.07,.95));
 helper.position.z=.82;for(const s of[-1,1])helper.add(Mk(C(.07,.78),L('#34495a'),s*.1,.39,0),Mk(C(.05,.52),L('#d98a3a'),s*.23,1.13,-.2,1.15));helper.add(Mk(C(.2,.6,.17),L('#d98a3a'),0,1.08,0),Mk(new T.SphereGeometry(.13,14,12),sk,0,1.53,0),Mk(new T.SphereGeometry(.14,14,10,0,7,0,1.8),L('#2c2723'),0,1.55,.02,.3))}
const rig=new T.Group;rig.add(chair,elder,helper);sc.add(rig);
// ---------- 路網
const NG=D.gr.n.map(p=>X(p[0]/1e5,p[1]/1e5)),adj=NG.map(()=>[]);D.gr.e.forEach(([a,b,w,s],i)=>{if(!s){adj[a].push([b,w/10,i]);adj[b].push([a,w/10,i])}});
const FP=P2(D.f),segD=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v,t=l?Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/l)):0;return Math.hypot(a[0]+u*t-x,a[1]+v*t-z)};
const dF=(x,z)=>inP(FP,x,z)?0:Math.min(...FP.map((a,i)=>segD(x,z,a,FP[(i+1)%FP.length]))),LIM=640;
const okN=(()=>{const inn=NG.map(p=>dF(p[0],p[1])<LIM),seen=new Uint8Array(NG.length);let best=[];for(let s=0;s<NG.length;s++){if(seen[s]||!inn[s])continue;const c=[s];seen[s]=1;for(let i=0;i<c.length;i++)for(const[v]of adj[c[i]])if(!seen[v]&&inn[v]){seen[v]=1;c.push(v)}if(c.length>best.length)best=c}const o=new Uint8Array(NG.length);best.forEach(i=>o[i]=1);return o})();
const snap=(x,z)=>{let m=1e9,k=0;for(let i=0;i<NG.length;i++)if(okN[i]){const d=(NG[i][0]-x)**2+(NG[i][1]-z)**2;if(d<m){m=d;k=i}}return[k,Math.sqrt(m)]};
const dij=s=>{const d=new Float64Array(NG.length).fill(1/0),pv=new Int32Array(NG.length).fill(-1),pe=new Int32Array(NG.length),h=[[0,s]];d[s]=0;while(h.length){const[c,u]=h[0],z=h.pop();if(h.length){let i=0;h[0]=z;for(;;){let m=i,l=2*i+1;if(l<h.length&&h[l][0]<h[m][0])m=l;if(l+1<h.length&&h[l+1][0]<h[m][0])m=l+1;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}if(c>d[u])continue;for(const[v,w,e]of adj[u])if(okN[v]&&c+w<d[v]){d[v]=c+w;pv[v]=u;pe[v]=e;h.push([d[v],v]);let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}}}return{d,pv,pe}};
const eG=new Map,sG=new Map,line=(m,a,b,v)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)||1,S=new Set;for(let i=0;i<=n;i++)S.add(gk(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n));S.forEach(k=>put(m,k,v))};
D.gr.e.forEach((e,i)=>{if(!e[3])line(eG,NG[e[0]],NG[e[1]],[NG[e[0]],NG[e[1]],i])});RD.forEach(r=>{for(let i=1;i<r.p.length;i++){if(r.k===4)line(sG,r.p[i-1],r.p[i],[r.p[i-1],r.p[i]]);else line(eG,r.p[i-1],r.p[i],[r.p[i-1],r.p[i],-1])}});
const nb=(m,x,z,f)=>{const a=Math.floor(x/G),b=Math.floor(z/G);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)m.get((a+i)*4096+b+j)?.forEach(f)};
const dist=(m,x,z)=>{let d=1e9;nb(m,x,z,s=>d=Math.min(d,segD(x,z,s[0],s[1])));return d};
const solid=(x,z,r)=>{let hit=false;nb(bG,x,z,b=>{if(hit||x<b.bb[0]-r||x>b.bb[1]+r||z<b.bb[2]-r||z>b.bb[3]+r)return;if(inP(b.p,x,z))hit=true;else for(let i=0;i<b.p.length&&!hit;i++)if(segD(x,z,b.p[i],b.p[(i+1)%b.p.length])<r)hit=true});return hit};
let why='';const free=(x,z)=>{if(dF(x,z)>LIM+20){why='edge';return false}if(dist(sG,x,z)<1&&dist(sG,me.x,me.z)>=1){why='step';return false}if(solid(x,z,.4)&&dist(eG,x,z)>1.1){why='wall';return false}return true};
// ---------- 狀態
const me={x:0,z:0,yaw:0,pitch:-.13,walk:0,look:0},V=.7,SP=[['真實速度',1],['3 倍',3],['8 倍',8]];let spd=1,view=0,rt=null,auto=false,paused=true;
const place=(x,z)=>{const[n]=snap(x,z);[me.x,me.z]=NG[n];const e=adj[n][0];if(e){const q=NG[e[0]];me.yaw=Math.atan2(q[0]-me.x,-(q[1]-me.z))}};place(0,0);
let tt;const toast=(s,ms=3200)=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),ms)};
const met=m=>m<20?Math.max(1,Math.round(m))+' 公尺':Math.round(m/10)*10+' 公尺',mins=m=>m/V/60<1?'不到 1 分鐘':'約 '+Math.round(m/V/60)+' 分鐘';
// ---------- 導航
const KN=D.gr.kinds,OFF={'主要道路':3.6,'一般道路':1.6,'巷弄':.6};let rg=null,arr=null,pole=null;
const angle=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
const clearR=()=>{for(const o of[rg,arr,pole])if(o){sc.remove(o);o.geometry?.dispose();o.userData.free?.()}rg=arr=pole=null};
function route(cands,name,quiet){const[s,off]=snap(me.x,me.z);if(off>60){toast('這裡離道路太遠，請先走回路上。');return false}
 const{d,pv,pe}=dij(s);let b=null;for(const c of cands){const[n,o]=snap(c[0],c[1]),q=d[n]+o;if(o<120&&q<(b?b.q:1/0))b={q,n,c}}
 if(!b){toast('這個地方不在 3D 街道的範圍內，請換一個。');return false}
 const ns=[];for(let u=b.n;u!==-1;u=pv[u])ns.push(u);ns.reverse();const es=ns.slice(1).map(n=>D.gr.e[pe[n]]);
 let pts=ns.map((n,i)=>{const p=NG[n],a=NG[ns[Math.max(0,i-1)]],c=NG[ns[Math.min(ns.length-1,i+1)]],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,o=Math.min(...[es[i-1],es[i]].filter(Boolean).map(e=>OFF[KN[e[5]]]||0));let x=p[0]-(c[1]-a[1])/l*(isFinite(o)?o:0),z=p[1]+(c[0]-a[0])/l*(isFinite(o)?o:0);if(solid(x,z,.3)){x=p[0];z=p[1]}return[x,z]});
 pts=[[me.x,me.z],...pts].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.3);if(pts.length<2)pts.push([pts[0][0]+.5,pts[0][1]]);
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=cum.at(-1);
 const at=m=>{m=Math.max(0,Math.min(tot,m));let i=1;while(i<cum.length-1&&cum[i]<m)i++;const t=(m-cum[i-1])/((cum[i]-cum[i-1])||1);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t]};
 const hd=(a,b)=>{const p=at(a),q=at(b);return Math.atan2(q[0]-p[0],-(q[1]-p[1]))};
 // 轉彎和過馬路的提示
 const near=(x,z)=>{let m=1e9,k=-1;nb(eG,x,z,s=>{if(s[2]<0)return;const q=segD(x,z,s[0],s[1]);if(q<m){m=q;k=s[2]}});return k};
 const st=[];let last=-99;for(let m=4;m<tot-4;m+=2){const t=angle(hd(m,Math.min(tot,m+9))-hd(Math.max(0,m-9),m));if(Math.abs(t)>.75&&m-last>14){let bm=m,bt=Math.abs(t);for(let k=m+1;k<Math.min(m+9,tot-3);k++){const u=Math.abs(angle(hd(k,Math.min(tot,k+6))-hd(Math.max(0,k-6),k)));if(u>bt){bt=u;bm=k}}const q=at(Math.min(tot,bm+10)),e=near(q[0],q[1]),nm=e>=0?D.gr.names[D.gr.e[e][4]]:'';st.push({m:bm,t:(t>0?'右轉':'左轉')+(nm?`進入${nm}`:'')});last=bm;m=bm}}
 let run=0,cr=-99;for(let i=0;i<es.length;i++){const m=run;run+=es[i][2]/10;if(KN[es[i][5]]==='行人穿越道'&&m-cr>25){let dm=1e9,mm=0;pts.forEach((p,j)=>{const q=NG[ns[i]],k=Math.hypot(p[0]-q[0],p[1]-q[1]);if(k<dm){dm=k;mm=cum[j]}});st.push({m:mm,t:'走行人穿越道過馬路'});cr=m}}
 st.sort((a,b)=>a.m-b.m);st.push({m:tot,t:'抵達'+name});
 clearR();const g=[];rib(g,pts,.9);rg=flat(g,'#ffc62e',-9);sc.add(rg);const sh=[];for(let m=2;m<tot;m+=4){const p=at(m),h=hd(m,Math.min(tot,m+1));const c=Math.sin(h),s=-Math.cos(h),q=(f,r)=>[p[0]+c*f-s*r,p[1]+s*f+c*r],A=q(.45,0),B=q(-.2,.32),C=q(-.2,-.32);sh.push(A[0],0,A[1],B[0],0,B[1],C[0],0,C[1])}arr=flat(sh,'#17505c',-8);sc.add(arr);
 pole=new T.Group;const e=pts.at(-1),c=new T.Mesh(new T.CylinderGeometry(.7,.7,60,16,1,true),new T.MeshBasicMaterial({color:'#ffb000',transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,fog:false}));c.position.y=30;const lb=mkLab(name,true);lb.position.y=5;lb.material.depthTest=false;lb.renderOrder=9;pole.add(c,lb);pole.position.set(e[0],0,e[1]);pole.userData.free=lb.userData.free;sc.add(pole);
 rt={pts,cum,tot,at,hd,st,name,cands,m:0};$('n-go').hidden=false;$('n-pick').hidden=true;document.body.classList.add('nav');if(!quiet){me.yaw=hd(0,Math.min(tot,5));me.look=0;me.pitch=-.13}hud();return true}
const stop=()=>{rt=null;auto=false;clearR();$('n-go').hidden=true;$('n-pick').hidden=false;document.body.classList.remove('nav');btn()};
const btn=()=>{$('auto').textContent=auto?'停下來':'帶我走';$('view').textContent='視角：'+['推輪椅','坐輪椅','從後面看'][view];$('speed').textContent='速度：'+SP[spd][0]};
const track=()=>{if(!rt)return;let bd=1e9,bm=rt.m;for(let i=1;i<rt.pts.length;i++){if(rt.cum[i]<rt.m-15||rt.cum[i-1]>rt.m+45)continue;const a=rt.pts[i-1],b=rt.pts[i],u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v,t=l?Math.max(0,Math.min(1,((me.x-a[0])*u+(me.z-a[1])*v)/l)):0,d=Math.hypot(a[0]+u*t-me.x,a[1]+v*t-me.z);if(d<bd-.01){bd=d;bm=rt.cum[i-1]+Math.sqrt(l)*t}}
 if(!auto){if(bd>25){const r=rt;toast('你走了別的路，已經重新找路線。');if(!route(r.cands,r.name,true))stop();return}rt.m=bm}
 if(rt.tot-rt.m<4){const n=rt.name;stop();toast('到了！這裡是'+n+'。',6000)}};
const hud=()=>{if(!rt)return;const s=rt.st.find(q=>q.m>rt.m+1)||rt.st.at(-1),d=s.m-rt.m;$('n-next').textContent=(d<6?'':'再走 '+met(d)+'，')+s.t;$('n-sub').textContent=`到${rt.name}還有 ${met(rt.tot-rt.m)}。實際推輪椅${mins(rt.tot-rt.m)}。`};
// ---------- 搜尋
const nz=s=>s.normalize('NFKC').toLowerCase().replace(/台/g,'臺').replace(/[\s,，、。.]/g,'').replace(/([1-7])段/g,(_,n)=>'一二三四五六七'[n-1]+'段'),IX=[];
{const seen=new Set,add=(n,x,z,ty,r)=>{if(dF(x,z)<LIM&&!seen.has(ty+n)){seen.add(ty+n);IX.push({n,x,z,ty,r,k:nz(n)})}},ge=(a,ty,r)=>a.forEach(p=>add(p[2],...X(p[0],p[1]),ty||p[3],r));ge(D.mrt,'捷運站',0);ge(D.market,0,1);ge(D.pk.map(p=>[p[1],p[2],p[0]]),'公園',1);ge(D.act,'活動據點',1);ge(D.med,0,1);ge(D.bus,'公車站',2);
 const m=new Map;D.gr.e.forEach(e=>{const n=D.gr.names[e[4]];if(n&&okN[e[0]])put(m,n,e[0])});for(const[n,a]of m){const c=[0,1].map(k=>a.reduce((s,i)=>s+NG[i][k],0)/a.length),q=a.map(i=>NG[i]).reduce((x,y)=>Math.hypot(y[0]-c[0],y[1]-c[1])<Math.hypot(x[0]-c[0],x[1]-c[1])?y:x);add(n,q[0],q[1],'路段中間',2)}D.s.forEach(s=>add(s[0],U(s[1]),-U(s[2]),'店家',3))}
const NR={'市場':['傳統市場'],'超市':['超市'],'公園':['公園'],'捷運站':['捷運站'],'公車站':['公車站'],'看病':['醫院','西醫診所','中醫診所'],'廁所':D.wc,'座椅':D.seat};
const start=(c,n)=>{if(route(c,n)){auto=false;btn();form(false);paused=false;$('intro').hidden=true;$('c').focus({preventScroll:true})}};
$('near').append(...Object.keys(NR).map(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>{const v=NR[k];if(typeof v[0]!=='string')return start(v.map(p=>X(p[0],p[1])).filter(p=>dF(...p)<LIM),k==='廁所'?'公廁':k);const a=IX.filter(x=>v.includes(x.ty)),{d}=dij(snap(me.x,me.z)[0]);let z=null,m=1/0;for(const x of a){const[n,o]=snap(x.x,x.z),q=d[n]+o;if(q<m){m=q;z=x}}z?start([[z.x,z.z]],z.n):toast('附近找不到這種地方。')};return b}));
let res=[];$('q').oninput=()=>{const q=nz($('q').value),dm=x=>Math.hypot(x.x-me.x,x.z-me.z);res=q?IX.filter(x=>x.k.includes(q)).sort((a,b)=>(b.k===q)-(a.k===q)||b.k.startsWith(q)-a.k.startsWith(q)||a.r-b.r||dm(a)-dm(b)).slice(0,6):[];$('ql').replaceChildren(...(q&&!res.length?[Object.assign(document.createElement('li'),{textContent:'找不到。可以改打路名，或打開右下角的地圖點選。'})]:res.map(x=>{const l=document.createElement('li'),b=document.createElement('button'),s=document.createElement('span');b.textContent=x.n;s.textContent=x.ty;b.append(s);b.onclick=()=>start([[x.x,x.z]],x.n);l.append(b);return l})))};
$('q').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&res[0])start([[res[0].x,res[0].z]],res[0].n);if(e.key==='Escape')form(false)};
const form=o=>{$('n-form').hidden=!o;$('n-open').setAttribute('aria-expanded',o);$('n-open').textContent=o?'先不選':'想去哪裡？';if(o){$('q').value='';$('ql').replaceChildren();if(!touch)$('q').focus()}};
$('n-open').onclick=()=>form($('n-form').hidden);
// ---------- 地圖
const BD=RD.reduce((b,r)=>{for(const p of r.p){b[0]=Math.min(b[0],p[0]);b[1]=Math.max(b[1],p[0]);b[2]=Math.min(b[2],p[1]);b[3]=Math.max(b[3],p[1])}return b},[1e9,-1e9,1e9,-1e9]),MS=1.1,MP=cv(Math.ceil((BD[1]-BD[0])*MS),Math.ceil((BD[3]-BD[2])*MS),(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,h);const M=p=>[(p[0]-BD[0])*MS,(p[1]-BD[2])*MS],pa=(p,c)=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...M(q)));if(c)g.closePath()};for(const q of D.g)if(q[0]<2){pa(P2(q[1]),1);g.fillStyle=q[0]?'#bcd3a8':'#cde2b9';g.fill()}g.lineCap=g.lineJoin='round';for(const[f,c]of[[r=>r.k===2,'#e0d3bd'],[r=>r.k===1,'#fff'],[r=>r.k===0,'#ffe3a0']])for(const r of RD)if(f(r)){pa(r.p);g.strokeStyle=c;g.lineWidth=Math.max(2,r.w*MS);g.stroke()}for(const b of BL){pa(b.p,1);g.fillStyle='#cdd5d4';g.fill()}for(const r of RD)if(r.k===4){pa(r.p);g.strokeStyle='#c0533a';g.lineWidth=3;g.stroke()}pa(FP,1);g.strokeStyle='#17505c';g.lineWidth=3;g.setLineDash([12,8]);g.stroke()});
const drawMap=(c,cx,cz,s,big)=>{const g=c.getContext('2d'),W=c.width,H=c.height,k=W/c.clientWidth||1,M=(x,z)=>[W/2+(x-cx)*s,H/2+(z-cz)*s];g.fillStyle='#f3f1ea';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';const o=M(BD[0],BD[2]);g.drawImage(MP,o[0],o[1],MP.width/MS*s,MP.height/MS*s);if(rt){g.beginPath();rt.pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...M(p[0],p[1])));g.strokeStyle='#17505c';g.lineWidth=5*k;g.lineJoin='round';g.stroke();const e=M(...rt.pts.at(-1));g.beginPath();g.arc(e[0],e[1],7*k,0,7);g.fillStyle='#dd6b2c';g.fill()}
 if(big){g.textAlign='center';g.font=`700 ${15*k}px ${FF}`;g.lineWidth=4*k;g.strokeStyle='#fff';for(const x of IX)if(x.r<2&&!/診所|藥局|超市/.test(x.ty)){const p=M(x.x,x.z);g.beginPath();g.arc(p[0],p[1],5*k,0,7);g.fillStyle='#8a5a2b';g.fill();g.strokeText(x.n,p[0],p[1]-10*k);g.fillStyle='#17292e';g.fillText(x.n,p[0],p[1]-10*k)}if(sel){const p=M(...sel);g.beginPath();g.arc(p[0],p[1],10*k,0,7);g.fillStyle='#dd6b2c';g.fill();g.stroke()}}
 const p=M(me.x,me.z);g.save();g.translate(...p);g.rotate(me.yaw+me.look);g.beginPath();const r=(big?13:10)*k;g.moveTo(0,-r);g.lineTo(r*.75,r*.8);g.lineTo(0,r*.35);g.lineTo(-r*.75,r*.8);g.closePath();g.fillStyle='#c4392b';g.fill();g.lineWidth=2.5*k;g.strokeStyle='#fff';g.stroke();g.restore()};
let sel=null,bs=1;const bigDraw=()=>{const c=$('bc'),r=Math.min(2,devicePixelRatio||1);c.width=c.clientWidth*r;c.height=c.clientHeight*r;bs=Math.max(c.width,c.height)/1500;if(c.width<c.height)bs=c.height/1500;drawMap(c,bx0,bz0,bs,true)};let bx0=0,bz0=0;
$('mini').onclick=()=>{$('big').hidden=false;sel=null;$('b-act').hidden=true;bx0=me.x;bz0=me.z;paused=true;bigDraw()};const closeB=()=>{$('big').hidden=true;paused=!$('intro').hidden;$('c').focus({preventScroll:true})};$('b-x').onclick=closeB;
{let d=null;const c=$('bc');c.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,a:bx0,b:bz0,m:0};c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!d)return;const k=c.width/c.clientWidth/bs,u=e.clientX-d.x,v=e.clientY-d.y;d.m=Math.max(d.m,Math.hypot(u,v));if(d.m>6){bx0=d.a-u*k;bz0=d.b-v*k;bigDraw()}};c.onpointerup=e=>{if(d&&d.m<=6){const r=c.getBoundingClientRect(),k=c.width/c.clientWidth;sel=[bx0+((e.clientX-r.left)*k-c.width/2)/bs,bz0+((e.clientY-r.top)*k-c.height/2)/bs];$('b-act').hidden=false;bigDraw()}d=null}}
$('b-tp').onclick=()=>{if(dF(...sel)>LIM){toast('這裡超出 3D 街道的範圍。');return}stop();place(...sel);me.look=0;closeB()};$('b-nav').onclick=()=>{const s=sel;closeB();start([s],'你選的位置')};
// ---------- 操作
const key={},KM={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ShiftLeft:'s',ShiftRight:'s'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=KM[e.code];if(k){key[k]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{const k=KM[e.code];if(k)key[k]=0});const rel=()=>{for(const k in key)key[k]=0};addEventListener('blur',rel);document.addEventListener('visibilitychange',rel);
{let p=null;const c=$('c');c.onpointerdown=e=>{if(p)return;p={id:e.pointerId,x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId);c.focus({preventScroll:true})};c.onpointermove=e=>{if(p?.id!==e.pointerId)return;const s=touch?.0055:.0038,dx=(e.clientX-p.x)*s;if(auto)me.look=Math.max(-2.6,Math.min(2.6,me.look-dx));else me.yaw-=dx;me.pitch=Math.max(-1,Math.min(1,me.pitch+(e.clientY-p.y)*s*.8));p.x=e.clientX;p.y=e.clientY};c.onpointerup=c.onpointercancel=e=>{if(p?.id===e.pointerId)p=null}}
const joy={x:0,y:0};{const s=$('stick'),i=s.firstChild;let id=null;const mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;i.style.transform=`translate(${x*38}px,${y*38}px)`};s.onpointerdown=e=>{id=e.pointerId;s.setPointerCapture(id);mv(e)};s.onpointermove=e=>{if(e.pointerId===id)mv(e)};s.onpointerup=s.onpointercancel=()=>{id=null;joy.x=joy.y=0;i.style.transform=''}}
$('auto').onclick=()=>{auto=!auto;if(!auto){me.yaw+=me.look;me.look=0}btn();$('c').focus({preventScroll:true})};$('stop').onclick=()=>{me.yaw+=me.look;me.look=0;stop()};$('view').onclick=()=>{view=(view+1)%3;btn()};$('speed').onclick=()=>{spd=(spd+1)%3;btn()};
$('help').onclick=()=>{$('intro').hidden=false;paused=true;$('i-free').focus()};$('i-free').onclick=()=>{$('intro').hidden=true;paused=false;$('c').focus({preventScroll:true})};$('i-nav').onclick=()=>{$('intro').hidden=true;paused=false;if(rt)stop();form(true)};
$('sv').addEventListener('pointerdown',svl);$('sv').addEventListener('focus',svl);function svl(){const[a,b]=LL(me.x,me.z);$('sv').href=`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${a.toFixed(6)},${b.toFixed(6)}&heading=${Math.round(((me.yaw+me.look)*180/Math.PI+720)%360)}`}
// ---------- 附近提醒
const AL=[[D.cross.filter(c=>c[2]==='有標線、無號誌'),9,()=>'前面的穿越道沒有紅綠燈，過馬路請小心。'],[D.rest,14,p=>`這裡是休息點候選。${p[3]}，附近沒有已知的座椅。`]].map(([a,r,f])=>a.map(p=>({p:X(p[0],p[1]),r,s:f(p),t:-1e9}))).flat();let lastA=-1e9,lastW=-1e9;
const near=now=>{if(now-lastA<9e3)return;for(const a of AL)if(now-a.t>9e4&&Math.hypot(a.p[0]-me.x,a.p[1]-me.z)<a.r){a.t=lastA=now;toast(a.s,4200);return}};
const roadNm=()=>{let m=7,k='';nb(eG,me.x,me.z,s=>{if(s[2]<0)return;const n=D.gr.names[D.gr.e[s[2]][4]];if(!n)return;const d=segD(me.x,me.z,s[0],s[1]);if(d<m){m=d;k=n}});if(!k)for(const p of IX)if(p.ty==='公園'&&Math.hypot(p.x-me.x,p.z-me.z)<35)k=p.n;return k||'沒有名字的小路'};
// ---------- 主迴圈
let bob=0,camD=3.6;const step=dt=>{let v=0,t=0;if(!paused){if(auto&&rt){const s=V*SP[spd][1];if(key.f||key.b||key.l||key.r||Math.hypot(joy.x,joy.y)>.4){auto=false;me.yaw+=me.look;me.look=0;btn()}else{rt.m=Math.min(rt.tot,rt.m+s*dt);[me.x,me.z]=rt.at(rt.m);const h=rt.hd(rt.m,Math.min(rt.tot,rt.m+3.5));me.yaw+=angle(h-me.yaw)*Math.min(1,dt*2.6);v=s;me.walk+=s*dt}}
  if(!auto){t=(key.r?1:0)-(key.l?1:0)+(Math.abs(joy.x)>.18?joy.x:0);v=(key.f?1:0)-(key.b?.6:0)-(Math.abs(joy.y)>.15?joy.y:0);v=Math.max(-.6,Math.min(1,v))*V*SP[spd][1]*(key.s?2.5:1);me.yaw+=t*1.7*dt;
   let left=Math.abs(v)*dt;const dir=v<0?Math.PI:0;while(left>0){const q=Math.min(.3,left);left-=q;let ok=false;why='';for(const a of[0,.45,-.45,.9,-.9,1.3,-1.3]){const h=me.yaw+dir+a,k=q*Math.cos(a),x=me.x+Math.sin(h)*k,z=me.z-Math.cos(h)*k;if(free(x,z)){me.x=x;me.z=z;me.walk+=k;ok=true;break}if(why==='step'&&!a)break}
    if(!ok){const n=performance.now();if(n-lastW>3500){lastW=n;if(why==='step')toast('前面是階梯，輪椅過不去，要繞路。');else if(why==='edge')toast('走到 3D 街道的邊緣了，請往回走。')}v=0;break}}}}
 rig.position.set(me.x,0,me.z);rig.rotation.y=-me.yaw;wh.forEach(w=>w.rotation.z-=v*dt/.29*0);wh.forEach(w=>w.children.forEach((c,i)=>{if(i)c.rotation.z-=v*dt/.29}));bob+=Math.min(3.2,Math.abs(v))*dt*3.4;
 const y=me.yaw+me.look,fx=Math.sin(me.yaw),fz=-Math.cos(me.yaw),b=v?Math.sin(bob)*.014:0;cam.rotation.set(me.pitch,-y,0);elder.visible=view!==1;helper.visible=view===2;chair.visible=true;
 if(view===0)cam.position.set(me.x-fx*1.2,1.86+b,me.z-fz*1.2);else if(view===1)cam.position.set(me.x-fx*.02,1.17+b*.5,me.z-fz*.02);
 else{let d=3.6;const bx=-Math.sin(y),bz=Math.cos(y);while(d>1.2&&solid(me.x+bx*d,me.z+bz*d,.2))d-=.3;camD+=(d-camD)*Math.min(1,dt*6);cam.position.set(me.x+bx*camD,1.3+camD*.32-me.pitch*1.4,me.z+bz*camD)}
 sun.target.position.set(me.x+Math.sin(y)*45,0,me.z-Math.cos(y)*45);sun.position.copy(sun.target.position).add(sunD);sc.userData.sky.position.copy(cam.position)};const sunD=new T.Vector3(-95,170,85);
const size=()=>{const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?78:66;cam.updateProjectionMatrix();if(!$('big').hidden)bigDraw()};addEventListener('resize',size);size();
let t0=0,ui=0,fr=0,ft=0,lvl=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.1,(t-t0)/1e3);t0=t;step(dt);if(t-lzT>200){lzT=t;lazy()}
 if(t-ui>160){ui=t;svl();if(!paused){track();near(t)}hud();$('road').textContent=roadNm();$('walked').textContent=me.walk<1?'還沒出發':`走了 ${met(me.walk)}，實際推輪椅${mins(me.walk)}`;drawMap($('mc'),me.x,me.z,1.5)}
 ren.render(sc,cam);fr++;if(t-ft>2500){const f=fr/(t-ft)*1e3;if(ft&&f<26&&document.visibilityState==='visible'&&lvl<3){lvl++;if(lvl===1)pr=Math.min(pr,1);else if(lvl===2){sun.castShadow=false}else pr=.75;ren.setPixelRatio(pr);size()}fr=0;ft=t}};
// ---------- 從地圖帶路線過來：#from=緯度,經度&to=緯度,經度&name=名稱
const hash=()=>{let h;try{h=new URLSearchParams(location.hash.slice(1))}catch{return}const p=k=>{const v=(h.get(k)||'').split(',').map(Number);return v.length===2&&v.every(isFinite)?X(...v):null},a=p('from'),b=p('to');if(a){if(dF(...a)<LIM)place(...a);else{toast('起點超出 3D 街道的範圍，改從里中心出發。',5000);place(0,0)}}if(b)start([b],(h.get('name')||'目的地').slice(0,20))};
btn();hash();addEventListener('hashchange',hash);for(let i=0;i<40;i++)lazy();step(0);
if(self!==top){const b=document.querySelector('[data-home]');b.href='https://claude.ai/artifact/JhbBQZyhYkUgtcMcivLPXi';b.target='_blank';b.rel='noopener'}
window.__w={me,get rt(){return rt},free,solid,IX,route,start,dF,ren,set auto(v){auto=v},set paused(v){paused=v},set spd(v){spd=v},set view(v){view=v;btn()},place,step,track,LIM};
$('load').remove();requestAnimationFrame(loop);
