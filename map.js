{
const $=i=>document.getElementById(i),D=DATA,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const W=[['慢慢推',.5],['一般',.7],['推得快',.9]],CO='#2d7d9a';
const row=n=>D.sum.find(r=>r['設施']===n);
const map=L.map('map',{preferCanvas:true,minZoom:14,maxZoom:19,zoomSnap:.5}).setView(D.ctr,15.5);
map.attributionControl.setPrefix(false).addAttribution('© OpenStreetMap 貢獻者、Overture Maps');
for(const[n,z]of[['base',200],['ana',350],['iso',380],['ln',400],['pt',450]]){map.createPane(n).style.zIndex=z}
const rB=L.canvas({pane:'base'}),rA=L.canvas({pane:'ana'}),rI=L.canvas({pane:'iso'}),rL=L.canvas({pane:'ln'}),rP=L.canvas({pane:'pt',tolerance:6});map.getPane('base').style.pointerEvents=map.getPane('ana').style.pointerEvents=map.getPane('iso').style.pointerEvents=map.getPane('ln').style.pointerEvents='none';
const G=(d,s)=>L.geoJSON(d,{renderer:rB,pane:'base',interactive:false,style:s});
G(D.parks,{fillColor:'#cfe5c6',fillOpacity:1,weight:0}).addTo(map);G(D.bld,{fillColor:'#e8eced',fillOpacity:1,weight:0}).addTo(map);
const RC={'主要道路':['#bccacc',5],'一般道路':['#d3dddf',3],'巷弄':['#dfe7e8',2],'人行道':['#9fc4c9',1.6],'行人穿越道':['#9fc4c9',1.6],'步道':['#b5cfae',1.4],'徒步區':['#b5cfae',2],'階梯':['#dd6b2c',2]};
G(D.roads,f=>{const c=RC[f.properties['類型']]||['#dfe7e8',1];return{color:c[0],weight:c[1],dashArray:f.properties['類型']==='階梯'?'2 4':null}}).addTo(map);
L.geoJSON(D.village,{renderer:rI,pane:'iso',interactive:false,style:{color:'#17292e',weight:3,dashArray:'9 6',fill:false}}).addTo(map);
const PT=(a,col,r,pop,o)=>L.layerGroup(a.map(p=>L.circleMarker([p[0],p[1]],{renderer:rP,pane:'pt',radius:r+2,fillColor:typeof col==='function'?col(p):col,fillOpacity:1,color:'#fff',weight:2,...o}).bindPopup(()=>pop(p)+`<br><button data-go="${p[0]},${p[1]}">去這裡</button>`)));
const named=(g,a,f)=>{a.filter(f).forEach(p=>g.addLayer(L.tooltip({permanent:true,direction:{'白蘭市場':'left','安居街9巷攤販集中區':'top'}[p[2]]||'right',offset:{'白蘭市場':[-6,0],'安居街9巷攤販集中區':[0,-6]}[p[2]]||[6,0],className:'lb',interactive:false}).setLatLng([p[0],p[1]]).setContent(esc(p[2]))));return g};
let who=1;

// 路徑線畫在生活圈上面，底下加白邊；c＝[多, 中, 少] 的顏色
const cor=(k,c)=>{const f=f=>f.properties[k]>0,w=v=>v>60?9:v>20?6:3.5,a=o=>L.geoJSON({type:'FeatureCollection',features:D.cor.features.filter(f).sort((x,y)=>x.properties[k]-y.properties[k])},{renderer:rL,pane:'ln',interactive:false,style:o});
 return L.layerGroup([a(f=>({color:'#fff',weight:w(f.properties[k])+5})),a(f=>{const v=f.properties[k];return{color:v>60?c[0]:v>20?c[1]:c[2],weight:w(v)}})])};
const LY={
market:['傳統市場與超市','#ffd97a',named(PT(D.market,p=>p[3]==='傳統市場'?'#ffd97a':'#f0a14a',7,p=>`<b>${esc(p[2])}</b><br>${esc(p[3])}`,{color:'#17292e',weight:2}),D.market,p=>p[3]==='傳統市場')],
bus:['公車站','#1f5fa8',PT(D.bus,p=>({'有':'#1f5fa8','沒有':'#e0561b'}[p[3]]||'#9aa7b4'),5,p=>`<b>${esc(p[2])}</b><br>遮雨棚：${esc(p[3])}<br>座椅：${esc(p[4])}`),'藍色有遮雨棚，橘色沒有，灰色未記錄'],
mrt:['捷運站','#8a5a2b',named(PT(D.mrt,'#8a5a2b',9,p=>`<b>${esc(p[2])}</b><br>${esc(p[3])}`),D.mrt,()=>1)],
med:['醫院、診所、藥局','#d8508f',PT(D.med,p=>({'醫院':'#8f0f4a','藥局':'#4f9a94','中醫診所':'#a0719a'}[p[3]]||'#d8508f'),5,p=>`<b>${esc(p[2])}</b><br>${esc(p[3])}`)],
seat:['座椅','#6b4a2b',PT(D.seat,'#6b4a2b',5,()=>'座椅')],wc:['公廁','#2b7f8c',PT(D.wc,p=>p[3]==='有'?'#2b7f8c':'#9aa7b4',5,p=>`<b>公廁</b><br>無障礙：${esc(p[3])}`),'藍綠色登錄為無障礙，灰色沒有登錄'],water:['飲水機','#3aa0d8',PT(D.water,'#3aa0d8',4,()=>'飲水機')],act:['活動與學習據點','#5b4fa0',PT(D.act,'#5b4fa0',7,p=>`<b>${esc(p[2])}</b>`)],
cross:['行人穿越道','#3a8f5b',PT(D.cross,p=>p[2]==='有號誌'?'#3a8f5b':'#e0a030',3,p=>'行人穿越道：'+esc(p[2]))],nosig:['無號誌穿越道','#e0561b',PT(D.nosig,p=>p[3]>80?'#b5482a':p[3]?'#e0561b':'#f3b98f',6,p=>`<b>無號誌穿越道</b><br>靠近${esc(p[2])}<br>${p[3]} 條日常路徑經過`)],
steps:['階梯（輪椅要繞開）','#c8361d',L.geoJSON({type:'FeatureCollection',features:D.roads.features.filter(f=>f.properties['類型']==='階梯')},{renderer:rI,pane:'iso',interactive:false,style:{color:'#c8361d',weight:7,opacity:.85}})],cor:['日常路徑集中的路段','#b5482a',cor('路徑數',['#b5482a','#e8793b','#f0a878']),'線越粗，經過的最短路徑越多'],mk:['往傳統市場的路段','#7a2f8f',cor('市場路徑數',['#5f1d73','#9340a8','#bd7fcc']),'紫色是住宅到最近傳統市場的最短路徑，線越粗、顏色越深，經過的住宅越多'],
rest:['休息點候選','#dd6b2c',PT(D.rest,'#dd6b2c',11,p=>`<b>候選 ${p[2]}</b><br>${esc(p[3])}<br>離最近可坐處 ${p[5]} 公尺`,{weight:3})],reach:['輪椅生活圈','#2d7d9a',L.layerGroup()]};
const LG=[['分析',['reach','cor','mk','rest','nosig','steps']],['設施',['market','bus','mrt','med','act']],['路上',['seat','wc','water','cross']]];
$('lay').innerHTML=LG.map(([g,ks])=>`<div><b>${g}</b><div>${ks.map(k=>`<label><input type="checkbox" id="l-${k}"><i class="sw" style="background:${LY[k][1]}"></i>${LY[k][0]}</label>`).join('')}</div></div>`).join('');
const legend=()=>{$('leg').textContent=Object.keys(LY).filter(k=>LY[k][3]&&$('l-'+k).checked).map(k=>LY[k][0]+'：'+LY[k][3].replace(/：/g,'是')).join('。')};
const show=(k,on)=>{$('l-'+k).checked=on;on?LY[k][2].addTo(map):LY[k][2].remove();legend()};
Object.keys(LY).forEach(k=>$('l-'+k).addEventListener('change',e=>show(k,e.target.checked)));
// 路網計算
const N=D.g.n.map(p=>[p[0]/1e5,p[1]/1e5]),adj=N.map(()=>[]);D.g.e.forEach(([a,b,w,s])=>{adj[a].push([b,w/10,s]);adj[b].push([a,w/10,s])});
const ok=(()=>{let best=[];const seen=new Uint8Array(N.length);for(let s=0;s<N.length;s++){if(seen[s])continue;const c=[s];seen[s]=1;for(let i=0;i<c.length;i++)for(const[v,,st]of adj[c[i]])if(!st&&!seen[v]){seen[v]=1;c.push(v)}if(c.length>best.length)best=c}const o=new Uint8Array(N.length);best.forEach(i=>o[i]=1);return o})();
const snap=(y,x)=>{let m=1e9,k=0;for(let i=0;i<N.length;i++){if(!ok[i])continue;const a=(N[i][0]-y)*110800,b=(N[i][1]-x)*100900,d=a*a+b*b;if(d<m){m=d;k=i}}return[k,Math.sqrt(m)]};
const pv=D.parks.features.flatMap(f=>(f.geometry.type==='Polygon'?f.geometry.coordinates[0]:f.geometry.coordinates.flatMap(q=>q[0])).map(c=>[c[1],c[0]]));
const T={'傳統市場':D.market.filter(m=>m[3]==='傳統市場'),'超市':D.market.filter(m=>m[3]==='超市'),'公車站':D.bus,'捷運站':D.mrt,'公園':pv,'醫院或診所':D.med.filter(m=>m[3]!=='藥局'),'公廁':D.wc,'已知座椅':[...D.seat,...D.bus.filter(b=>b[4]==='有')]};
for(const k in T)T[k]=T[k].map(p=>snap(p[0],p[1])).filter(p=>p[1]<80);
const dij=(s,noSteps,pr)=>{const d=new Float64Array(N.length).fill(Infinity),h=[[0,s]];d[s]=0;const up=i=>{while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},dn=()=>{let i=0;for(;;){let m=i,l=2*i+1;if(l<h.length&&h[l][0]<h[m][0])m=l;if(l+1<h.length&&h[l+1][0]<h[m][0])m=l+1;if(m===i)return;[h[m],h[i]]=[h[i],h[m]];i=m}};
 while(h.length){const[c,u]=h[0],z=h.pop();if(h.length){h[0]=z;dn()}if(c>d[u])continue;for(const[v,w,st]of adj[u]){if(st&&noSteps)continue;const q=c+w;if(q<d[v]){d[v]=q;if(pr)pr[v]=u;h.push([q,v]);up(h.length-1)}}}return d};
let org=D.ctr,om;const calc=()=>{const v=W[who][1],c=CO,m=+$('mins').value,R=m*60*v;$('mv').textContent=m;const[s,o]=snap(...org),d=dij(s,true),seg=[];D.g.e.forEach(([a,b,,st])=>{if(st)return;if(Math.max(d[a],d[b])+o<=R)seg.push([N[a],N[b]])});
 const g=LY.reach[2];g.clearLayers();g.addLayer(L.polyline(seg,{renderer:rI,pane:'iso',color:c,weight:9,opacity:.3,interactive:false})).addLayer(L.polyline(seg,{renderer:rI,pane:'iso',color:c,weight:2.5,opacity:.95,interactive:false}));
 om?.remove();om=L.circleMarker(org,{pane:'pt',renderer:rP,radius:9,color:'#fff',weight:3,fillColor:'#17292e',fillOpacity:1}).addTo(map).bindTooltip('起點');
 $('near').innerHTML=Object.entries(T).map(([k,t])=>{const x=(Math.min(...t.map(([i,e])=>d[i]+e))+o)/v/60;return `<span>${k}</span><b>${isFinite(x)?(x<1?'1 分內':Math.round(x)+' 分'):'—'}</b>`}).join('')};
const setWho=i=>{who=i;$('g-who').value=i;calc();if(rt)go();else if(th&&typeof TH[th][2]==='function')$('say').textContent=TH[th][2]()};$('mins').addEventListener('input',calc);
// 步行導航
let rt=null,leg=0,dst=null,mk2;const gR=L.layerGroup().addTo(map),gS=L.layerGroup().addTo(map);
const EI=new Map();D.g.e.forEach((e,i)=>{EI.set(e[0]+'_'+e[1],i);EI.set(e[1]+'_'+e[0],i)});
const uniq=a=>{const s=new Set;return a.filter(p=>!s.has(p[2])&&s.add(p[2]))};
const PK=D.parks.features.filter(f=>f.properties['名稱']!=='未命名綠地').map(f=>{const c=f.geometry.type==='Polygon'?f.geometry.coordinates[0]:f.geometry.coordinates[0][0];return[0,0,f.properties['名稱'],c.map(q=>[q[1],q[0]])]});
PK.forEach(p=>{p[0]=p[3].reduce((s,q)=>s+q[0],0)/p[3].length;p[1]=p[3].reduce((s,q)=>s+q[1],0)/p[3].length});
const dc=p=>Math.hypot((p[0]-D.ctr[0])*110800,(p[1]-D.ctr[1])*100900),near=a=>uniq([...a].sort((x,y)=>dc(x)-dc(y)));
const GP=[['傳統市場',near(D.market.filter(m=>m[3]==='傳統市場'))],['超市',near(D.market.filter(m=>m[3]==='超市'))],['捷運站',near(D.mrt)],['公園',near(PK)],['活動與學習據點',near(D.act)],['醫院',near(D.med.filter(m=>m[3]==='醫院'))],['診所（離里中心較近的 25 間）',near(D.med.filter(m=>/診所/.test(m[3]))).slice(0,25)],['藥局（離里中心較近的 10 間）',near(D.med.filter(m=>m[3]==='藥局')).slice(0,10)]];
const PL=[];const og=GP.map(([g,a])=>`<optgroup label="${g}">${a.map(p=>{PL.push(p);return `<option value="p${PL.length-1}">${esc(p[2])}</option>`}).join('')}</optgroup>`).join('');
const NR={'傳統市場':D.market.filter(m=>m[3]==='傳統市場'),'超市':D.market.filter(m=>m[3]==='超市'),'公車站':D.bus,'捷運站':D.mrt,'公園':PK,'醫院或診所':D.med.filter(m=>m[3]!=='藥局'),'公廁':D.wc.map(p=>[p[0],p[1],'公廁']),'座椅':[...D.seat,...D.bus.filter(b=>b[4]==='有').map(b=>[b[0],b[1],b[2]+'站牌座椅'])]};
$('g-from').innerHTML='<option value="g">我現在的位置（自動定位）</option><option value="c">里中心</option><option value="m">地圖上點的位置</option>'+og;$('g-to').innerHTML='<optgroup label="離起點最近的">'+Object.keys(NR).map(k=>`<option value="n${k}">最近的${k}</option>`).join('')+'</optgroup><option value="m">地圖上點的位置</option>'+og;
$('g-who').innerHTML=W.map(([n,v],i)=>`<option value="${i}">${n}（每秒 ${v} 公尺）</option>`).join('');$('g-who').value=who;
// 目標：每個地點可以有多個入口點（公園取邊界）
const ends=p=>(p[3]instanceof Array?p[3]:[[p[0],p[1]]]).map(q=>[...snap(q[0],q[1]),p,q]).filter(x=>x[1]<120);
const brg=(a,b)=>Math.atan2((b[1]-a[1])*100900,(b[0]-a[0])*110800),fmt=m=>m<1?'不到 1 分鐘':'約 '+Math.round(m)+' 分鐘',met=m=>Math.max(5,Math.round(m/5)*5)+' 公尺';
const dseg=(p,a,b)=>{const X=q=>[(q[1]-p[1])*100900,(q[0]-p[0])*110800],u=X(a),v=X(b),w=[v[0]-u[0],v[1]-u[1]],l=w[0]*w[0]+w[1]*w[1],k=l?Math.max(0,Math.min(1,-(u[0]*w[0]+u[1]*w[1])/l)):0;return Math.hypot(u[0]+k*w[0],u[1]+k*w[1])};
// 自動定位：瀏覽器允許時才會詢問；嵌在 claude.ai 裡會被擋，改給 Google 地圖連結
const geoOK=(()=>{try{if(!navigator.geolocation||!isSecureContext&&location.protocol!=='file:')return false;const p=document.featurePolicy;return p&&p.allowsFeature?p.allowsFeature('geolocation'):self===top}catch{return false}})();
let me=null,meBad=false,gM=L.layerGroup().addTo(map);
const cand=v=>v==='m'?(dst?[[dst[0],dst[1],dst[2]||'地圖上點的位置']]:null):v[0]==='n'?NR[v.slice(1)]:[PL[+v.slice(1)]];
const best=(c,d)=>{let b=null;for(const x of c.flatMap(ends)){const q=d[x[0]]+x[1];if(q<(b?b.q:Infinity))b={q,x}}return b};
const gmLink=()=>{const c=cand($('g-to').value);if(!c)return'';const b=best(c,dij(snap(...org)[0],true));return b?` <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${b.x[3][0].toFixed(6)},${b.x[3][1].toFixed(6)}&travelmode=walking">用 Google 地圖從我的位置走到${esc(b.x[2][2])}</a>`:''};
const noLoc=m=>{$('g-ls').innerHTML=esc(m)+gmLink();if($('g-from').value==='g'){$('g-from').value=org===D.ctr?'c':'m';if(org===D.ctr)$('g-ls').insertAdjacentText('beforeend',' 起點已改成里中心，再按一次「開始導航」就能看路線。')}};
// 連續抓位置約 10 秒，取誤差最小的一次；誤差超過 100 公尺就不自動導航，請使用者修正
let wid=null,lt=[];const stopLoc=()=>{if(wid!==null)navigator.geolocation.clearWatch(wid);wid=null;lt.forEach(clearTimeout);lt=[]};
const locate=then=>{if(!geoOK){noLoc('這個頁面不能讀取定位。請用下載的網站檔案開啟，或在地圖上點選起點。');return}
 stopLoc();let q=null,idle=null;$('g-ls').textContent='定位中，請在瀏覽器詢問時按「允許」。';
 const done=()=>{stopLoc();if(!q){noLoc('目前抓不到位置。請確認裝置的定位已開啟，或在地圖上點選起點。');return}
  const c=[q.latitude,q.longitude],r=Math.round(q.accuracy),bad=r>100;
  if(snap(...c)[1]>150){noLoc(bad?`抓到的位置誤差約 ${r} 公尺，而且不在地圖範圍內。請打字搜尋，或在地圖上點你的位置。`:'你的位置不在地圖範圍內（芳和里外約 1 公里）。請在地圖上點選起點。');return}
  me=org=c;meBad=bad;$('g-from').value='g';gM.clearLayers();gM.addLayer(L.circle(c,{radius:r,renderer:rI,pane:'iso',color:'#1f5fa8',weight:2,fillOpacity:.12,interactive:false}));
  if(bad){clear();$('pk-a').checked=true}calc();
  $('g-ls').textContent=bad?`位置可能不準，誤差約 ${r} 公尺，你可能在藍圈裡的任何地方。請在地圖上點一下你真正的位置，或打字搜尋路名。`:`已定位，誤差約 ${r} 公尺。位置不對的話，點一下地圖就能修正。`;
  if(then&&!bad)then();else map.fitBounds(L.latLng(c).toBounds(Math.max(300,r*2.2)),{maxZoom:17,animate:false})};
 lt.push(setTimeout(done,20000));let first=true;
 wid=navigator.geolocation.watchPosition(p=>{const k=p.coords;if(first){first=false;lt.push(setTimeout(done,10000))}
  if(!q||k.accuracy<q.accuracy){q=k;$('g-ls').textContent=`定位中，目前誤差約 ${Math.round(k.accuracy)} 公尺，再等一下會更準。`;clearTimeout(idle);lt.push(idle=setTimeout(done,5000))}
  if(q.accuracy<=20)done()},
  e=>{if(e.code===1){stopLoc();noLoc('你沒有允許定位。可以在瀏覽器網址列的網站設定改成允許，或在地圖上點選起點。')}else if(!q)done()},{enableHighAccuracy:true,timeout:15000,maximumAge:0})};
// 大字導航：和完整地圖共用同一套路線計算
const mute=()=>{if('speechSynthesis'in self)speechSynthesis.cancel()};
function ez(){const f=$('g-from').value;if(f[0]!=='p')$('z-from').value=$('s-from').value='';$('e-from').textContent=f==='g'?'從你現在的位置出發':f==='m'?'從你在地圖上點的位置出發':f==='c'?'從芳和里中心出發。點一下地圖，可以改成你在的地方。':'從'+$('g-from').selectedOptions[0].text+'出發';
 mute();$('e-pick').hidden=!!rt;$('e-go').hidden=!rt;if(!rt||rt.min===undefined)return;const n=rt.steps.length;
 $('e-to').textContent='到'+rt.name;$('e-min').textContent=fmt(rt.min);$('e-info').textContent=(org===me&&meBad?'起點可能不準，請先在地圖上點一下你在的地方。':'')+(rt.seats?`路上有 ${rt.seats} 個地方可以坐。`:'路上沒有找到座椅，出門前先休息一下。')+(rt.ns2?`會經過 ${rt.ns2} 個沒有紅綠燈的路口，請小心。`:'');
 $('e-n').textContent=`第 ${leg+1} 步，共 ${n} 步`;$('e-s').textContent=rt.steps[leg].t;$('e-prev').disabled=!leg;$('e-next').disabled=leg===n-1;
 const q=p=>p[0].toFixed(6)+','+p[1].toFixed(6);$('e-gm').href=`https://www.google.com/maps/dir/?api=1&origin=${q(org)}&destination=${q(rt.to)}&travelmode=walking`}
const clear=()=>{rt=null;gR.clearLayers();gS.clearLayers();$('route').hidden=true;ez()};
const pick=i=>{leg=Math.max(0,Math.min(rt.steps.length-1,i));const s=rt.steps[leg];gS.clearLayers();if(s.pts.length>1)gS.addLayer(L.polyline(s.pts,{renderer:rP,pane:'pt',color:'#ffd97a',weight:5,interactive:false}));gS.addLayer(L.circleMarker(s.pts[0],{renderer:rP,pane:'pt',radius:8,color:'#17292e',weight:3,fillColor:'#ffd97a',fillOpacity:1,interactive:false}));
 [...$('g-steps').children].forEach((l,j)=>l.firstChild.toggleAttribute('aria-current',j===leg));$('g-prev').disabled=!leg;$('g-next').disabled=leg===rt.steps.length-1;ez()};
const say=m=>{$('g-out').textContent=m};
function go(){clear();const v=$('g-to').value,[ps,po]=snap(...org);
 const c=cand(v);if(!c){say('還沒選目的地。把「點地圖時設定」改成目的地，再點一下地圖。');return}
 const pr=new Int32Array(N.length).fill(-1),d=dij(ps,true,pr),b=best(c,d);
 if(!b||po>150){say(po>150?'起點離已知道路太遠，請改選靠近道路的位置。':'找不到避開階梯的路線，請換另一個目的地。');return}
 const ns=[];for(let u=b.x[0];u!==-1;u=pr[u])ns.push(u);ns.reverse();const pts=[org,...ns.map(i=>N[i]),b.x[3]],tot=b.q+po,name=b.x[2][2];
 // 依路名併段
 let sg=[];for(let i=1;i<ns.length;i++){const e=D.g.e[EI.get(ns[i-1]+'_'+ns[i])],kd=D.g.kinds[e[5]],nm=kd==='階梯'?'階梯':kd==='行人穿越道'?'行人穿越道':D.g.names[e[4]]||(kd==='步道'?'步道':'無名小路'),l=sg.at(-1);if(l&&l.nm===nm){l.m+=e[2]/10;l.pts.push(N[ns[i]])}else sg.push({nm,m:e[2]/10,pts:[N[ns[i-1]],N[ns[i]]]})}
 for(let ch=true;ch;){ch=false;for(let i=0;i<sg.length&&sg.length>1;i++){const s=sg[i];if(s.m<15&&s.nm!=='行人穿越道'&&s.nm!=='階梯'){if(i){sg[i-1].m+=s.m;sg[i-1].pts.push(...s.pts.slice(1))}else{sg[1].m+=s.m;sg[1].pts=[...s.pts,...sg[1].pts.slice(1)]}sg.splice(i,1);ch=true;break}if(i&&sg[i-1].nm===s.nm){sg[i-1].m+=s.m;sg[i-1].pts.push(...s.pts.slice(1));sg.splice(i,1);ch=true;break}}}
 const turn=(p,q)=>{let a=(brg(q[0],q[Math.min(2,q.length-1)])-brg(p[Math.max(0,p.length-3)],p.at(-1)))*180/Math.PI;a=((a+540)%360)-180;return Math.abs(a)<35?'直走':Math.abs(a)>150?'迴轉':a>0?'右轉':'左轉'},dir=q=>'北、東北、東、東南、南、西南、西、西北'.split('、')[Math.round(((brg(q[0],q[Math.min(3,q.length-1)])*180/Math.PI+360)%360)/45)%8];
 const steps=sg.map((s,i)=>{const w=i?turn(sg[i-1].pts,s.pts):'往'+dir(s.pts)+'走',t=s.nm==='行人穿越道'?(i?w+'，':'')+'走行人穿越道過馬路':s.nm==='階梯'?(i?w+'，':'')+'走階梯':w+(i&&w!=='直走'?'進入':'，沿著')+s.nm;return{t:`${t}，${met(s.m)}`,pts:s.pts}});steps.push({t:'抵達'+name,pts:[b.x[3]]});
 rt={steps,pts};const on=(a,r)=>a.filter(p=>{for(let i=1;i<pts.length;i++)if(dseg(p,pts[i-1],pts[i])<r)return true;return false}).length;
 const seats=on([...D.seat,...D.bus.filter(x=>x[4]==='有')],25),wc=on(D.wc,40),ns2=on(D.cross.filter(x=>x[2]==='有標線、無號誌'),4);
 Object.assign(rt,{name,min:tot/W[who][1]/60,seats,ns2,to:b.x[3]});say(`到${name}：${fmt(tot/W[who][1]/60)}，${met(tot)}，推行速度每秒 ${W[who][1]} 公尺。沿途已知座椅 ${seats} 處、公廁 ${wc} 處、無號誌穿越道 ${ns2} 處。已避開登錄的階梯。`);
 show('reach',false);gR.addLayer(L.polyline(pts,{renderer:rP,pane:'pt',color:'#fff',weight:12,interactive:false})).addLayer(L.polyline(pts,{renderer:rP,pane:'pt',color:'#17505c',weight:7,interactive:false})).addLayer(L.circleMarker(b.x[3],{renderer:rP,pane:'pt',radius:11,color:'#fff',weight:3,fillColor:'#dd6b2c',fillOpacity:1,interactive:false})).addLayer(L.tooltip({permanent:true,direction:'top',offset:[0,-10],className:'lb',interactive:false}).setLatLng(b.x[3]).setContent('終點：'+esc(name)));om.bringToFront();
 $('g-steps').innerHTML=steps.map((s,i)=>`<li><button data-s="${i}"><span>${esc(s.t)}</span></button></li>`).join('');$('route').hidden=false;$('pan').scrollTop=0;
 const g=q=>q[0].toFixed(6)+','+q[1].toFixed(6);$('g-ext').innerHTML=`<a target="_blank" rel="noopener" href="${W3}#from=${g(org)}&to=${g(b.x[3])}&name=${encodeURIComponent(name)}">用 3D 街道先走一次</a><br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${g(org)}&destination=${g(b.x[3])}&travelmode=walking">用 Google 地圖開啟</a><br><small>實際走路時可以用它跟著定位走，路線可能和這裡不同。</small>`;
 pick(0);map.fitBounds(L.latLngBounds(pts).pad(.18),{maxZoom:18,animate:false})}
$('g-steps').addEventListener('click',e=>{const x=e.target.closest('button');if(x){pick(+x.dataset.s);map.panTo(rt.steps[leg].pts[0])}});
for(const[i,k]of[['g-prev',-1],['g-next',1]])$(i).addEventListener('click',()=>{pick(leg+k);map.setView(rt.steps[leg].pts[0],Math.max(map.getZoom(),17));$('g-steps').children[leg].scrollIntoView({block:'nearest'})});
const setFrom=v=>{if(v==='c')org=D.ctr;else if(v[0]==='p'){const p=PL[+v.slice(1)];org=[p[0],p[1]]}calc()};
$('g-from').addEventListener('change',e=>{stopLoc();gM.clearLayers();$('g-ls').textContent='';if(e.target.value==='g'){const again=rt;locate(again?go:null);return}if(e.target.value==='m'){$('pk-a').checked=true;say('請在地圖上點一下起點。');return}setFrom(e.target.value);if(rt)go()});$('g-to').addEventListener('change',e=>{if(e.target.value==='m'){$('pk-b').checked=true;if(!dst){say('請在地圖上點一下目的地。');return}}if(rt)go()});
$('g-who').addEventListener('change',e=>setWho(+e.target.value));{const run=()=>{go();if(rt)$('g-out').scrollIntoView({block:innerWidth<=900?'end':'nearest'})};$('g-run').addEventListener('click',()=>$('g-from').value==='g'&&org!==me?locate(run):run())}$('g-loc').addEventListener('click',()=>locate(rt?go:null));
$('g-clear').addEventListener('click',()=>{clear();say('路線已清除。')});
$('g-swap').addEventListener('click',()=>{const a=$('g-from').value,b=$('g-to').value,o=org,nm=$('g-from').selectedOptions[0].text;if(b[0]==='n'||(b==='m'&&!dst)){if(!rt){say('「最近的」要先按「開始導航」，才知道是哪一個地點。');return}org=rt.pts.at(-1);$('g-from').value='m'}else if(b==='m'){org=[dst[0],dst[1]];$('g-from').value='m'}else{$('g-from').value=b;setFrom(b)}
 if(a[0]==='p')$('g-to').value=a;else{dst=[o[0],o[1],a==='c'?nm:a==='g'?(me===o?'出發的位置':'里中心'):''];$('g-to').value='m'}calc();go()});
map.on('click',e=>{const p=[e.latlng.lat,e.latlng.lng];if($('pk-b').checked){dst=p;$('g-to').value='m';go()}else{stopLoc();org=p;gM.clearLayers();$('g-ls').textContent='';$('g-from').value='m';if(!rt)show('reach',true);calc();if(rt)go();else ez()}});
$('map').addEventListener('click',e=>{const x=e.target.closest('[data-go]');if(!x)return;const p=x.dataset.go.split(',').map(Number),h=x.parentNode.querySelector('b');dst=[...p,h?h.textContent:x.parentNode.firstChild.textContent];$('g-to').value='m';map.closePopup();go()});
const W3=self!==top?'https://claude.ai/artifact/9jdTdYqruq438zeBp2hAv8':'walk.html';{const w=document.querySelector('[data-w]');w.href=W3}
let th='';const TH={
walk:['輪椅 15 分鐘生活圈',['market','mrt','reach'],'藍綠色是從起點推輪椅走得到的路段。點地圖可以換起點，也可以改推行速度。',15.5],
cross:['過街與階梯',['mrt','cor','nosig','steps'],'圓點是登錄為無號誌的穿越道，顏色越深，經過的日常路徑越多。紅線是階梯，輪椅要繞開。',16],
rest:['休息點',['market','cor','seat','rest'],'橘色大圓點是五個休息點候選：很多路徑經過，附近卻沒有已知的座椅或公園。',16],
rain:['雨天去處',['act','bus'],'紫色是室內活動據點，能不能讓輪椅進出要先確認。藍色站牌有遮雨棚，橘色沒有，灰色沒有紀錄。',15.5],
care:['看病與如廁',['med','wc','mrt'],'點圖示可以看名稱。灰色公廁沒有登錄能不能讓輪椅使用，去之前請先確認。',15.5]};
$('themes').innerHTML=Object.entries(TH).map(([k,t])=>`<button id="t-${k}" aria-pressed="false">${t[0]}</button>`).join('');
const theme=k=>{th=k;const[,on,sy,z]=TH[k];Object.keys(LY).forEach(l=>show(l,on.includes(l)));$('say').textContent=typeof sy==='function'?sy():sy;Object.keys(TH).forEach(j=>$('t-'+j).setAttribute('aria-pressed',j===k));map.setView(D.ctr,z);if(rt)clear()};
Object.keys(TH).forEach(k=>$('t-'+k).addEventListener('click',()=>theme(k)));
// 打字搜尋：店名、站名、公園、路名巷名
const nz=s=>s.normalize('NFKC').toLowerCase().replace(/台/g,'臺').replace(/[\s,，、。.]/g,'').replace(/([1-7])段/g,(_,n)=>'一二三四五六七'[n-1]+'段');
const IX=[];{const seen=new Set,add=(p,ty)=>{const k=ty+p[2];if(p[2]&&!seen.has(k)){seen.add(k);IX.push({p,ty,k:nz(p[2]),d:dc(p)})}},near=a=>[...a].sort((x,y)=>dc(x)-dc(y));
 near(D.market).forEach(p=>add(p,p[3]));near(D.mrt).forEach(p=>add(p,'捷運站'));near(PK).forEach(p=>add(p,'公園'));near(D.act).forEach(p=>add(p,'活動據點'));near(D.med).forEach(p=>add(p,p[3]));near(D.bus).forEach(p=>add(p,'公車站'));
 const st=new Map;D.g.e.forEach(([a,b,,s,n])=>{const nm=D.g.names[n];if(nm&&!s)(st.get(nm)||st.set(nm,new Set).get(nm)).add(a).add(b)});
 for(const[nm,q]of st){const a=[...q].filter(i=>ok[i]).map(i=>N[i]);if(!a.length)continue;const c=[0,1].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length),h=p=>Math.hypot(p[0]-c[0],(p[1]-c[1])*.91),m=a.reduce((x,y)=>h(y)<h(x)?y:x);add([m[0],m[1],nm],'路段中間')}}
const NA={'公廁':'廁所 洗手間','座椅':'椅子 休息','傳統市場':'菜市場 買菜','醫院或診所':'看病 醫生','捷運站':'捷運','公車站':'公車','超市':'買菜','公園':'散步'};
const rk=x=>x.ty==='捷運站'?0:x.ty==='公車站'||x.ty==='路段中間'?2:1;
const lookup=(t,to)=>{let q=nz(t);if(!q)return[];const f=q=>IX.filter(x=>x.k.includes(q)).sort((a,b)=>(b.k===q)-(a.k===q)||b.k.startsWith(q)-a.k.startsWith(q)||rk(a)-rk(b)||a.d-b.d),n=to?Object.keys(NR).filter(k=>nz('最近的'+k+(NA[k]||'')).includes(q)).map(k=>({v:'n'+k,p:[0,0,'最近的'+k],ty:'離起點最近'})):[];
 let r=f(q);if(!r.length&&/\d+(之\d+)?號?.*$/.test(q))r=f(q.replace(/\d+(之\d+)?號.*$/,''));return[...n,...r].slice(0,8)};
const useP=(x,sel)=>{if(!x.v){let i=PL.indexOf(x.p);if(i<0){i=PL.push(x.p)-1;for(const s of['g-from','g-to']){let g=$(s).querySelector('[data-f]');if(!g){g=document.createElement('optgroup');g.label='搜尋過的地點';g.dataset.f='';$(s).append(g)}g.append(new Option(x.p[2],'p'+i))}}x.v='p'+i}$(sel).value=x.v;$(sel).dispatchEvent(new Event('change'))};
const finder=(id,sel,done)=>{const I=$(id),U=$(id+'-l');let R=[],k=-1;const close=()=>{U.hidden=true;I.setAttribute('aria-expanded','false');I.removeAttribute('aria-activedescendant');k=-1},
 mark=()=>{[...U.children].forEach((l,i)=>l.setAttribute('aria-selected',i===k));if(k>=0){I.setAttribute('aria-activedescendant',U.children[k].id);U.children[k].scrollIntoView({block:'nearest'})}},
 draw=()=>{if(!nz(I.value)){close();return}R=lookup(I.value,sel==='g-to');k=-1;U.replaceChildren(...(R.length?R.map((x,i)=>{const l=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span');l.id=id+'-'+i;l.role='option';b.textContent=x.p[2];s.textContent=x.ty;l.append(b,s);l.addEventListener('click',()=>take(i));return l}):[Object.assign(document.createElement('li'),{className:'no',textContent:'找不到這個地方。可以改打路名或店名，或直接點地圖。'})]));U.hidden=false;I.setAttribute('aria-expanded','true');if(innerWidth<=900)I.parentNode.scrollIntoView()},
 take=i=>{const x=R[i];if(!x)return;close();useP(x,sel);I.value=x.p[2];I.blur();done(x)};
 I.addEventListener('input',draw);I.addEventListener('focus',()=>{I.select();if(innerWidth<=900)setTimeout(()=>I.parentNode.scrollIntoView(),50)});I.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==I)close()},200));U.addEventListener('mousedown',e=>e.preventDefault());
 I.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();if(U.hidden)draw();take(Math.max(0,k))}else if(e.key==='Escape')close();else if(R.length&&!U.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();k=(k+(e.key==='ArrowDown'?1:k<0?0:-1)+R.length)%R.length;mark()}});
 $(sel).addEventListener('change',()=>{I.value=''})};
const moved=()=>{if(!rt){show('reach',true);map.setView(org,16)}ez()};
finder('s-from','g-from',x=>{moved();if(!rt)say(`起點：${x.p[2]}。`)});finder('s-to','g-to',x=>{if(!rt)say(`目的地：${x.p[2]}。按「開始導航」就會畫出路線。`)});
finder('z-from','g-from',moved);finder('z-to','g-to',()=>{go();$('side').scrollTop=0;if(!rt)$('e-ls').textContent=$('g-out').textContent;if(innerWidth<=900)$('easy').scrollIntoView()});
$('g-from').value=geoOK?'g':'c';calc();theme('walk');
$('e-loc').hidden=!geoOK;if(!('speechSynthesis'in self))$('e-say').hidden=true;
$('e-loc').addEventListener('click',()=>locate(null));new MutationObserver(()=>{$('e-ls').textContent=$('g-ls').firstChild?.textContent??'';ez()}).observe($('g-ls'),{childList:true,characterData:true,subtree:true});
document.querySelectorAll('[data-e]').forEach(b=>b.addEventListener('click',()=>{$('g-to').value='n'+b.dataset.e;$('e-ls').textContent='';go();if(rt)$('side').scrollTop=0;else $('e-ls').textContent=$('g-out').textContent;if(innerWidth<=900)$('easy').scrollIntoView()}));
$('e-prev').addEventListener('click',()=>$('g-prev').click());$('e-next').addEventListener('click',()=>$('g-next').click());$('e-back').addEventListener('click',()=>{clear();$('z-to').value='';show('reach',true);map.setView(org,15.5)});
$('e-say').addEventListener('click',()=>{mute();const u=new SpeechSynthesisUtterance((leg?'':`到${rt.name}，${fmt(rt.min)}。`)+rt.steps[leg].t);u.lang='zh-TW';u.rate=.85;speechSynthesis.speak(u)});
// 從專題網站帶主題過來，例如 map.html#cross
const fromHash=()=>{const h=location.hash.slice(1);document.body.classList.toggle('easy',h==='easy');if(h==='easy'){$('pk-a').checked=true;$('g-from').value=org===D.ctr?'c':$('g-from').value;ez();scrollTo(0,0);$('side').scrollTop=0;return}if(Object.hasOwn(TH,h))theme(h);else if(h==='navi')$('navi').scrollIntoView()};addEventListener('hashchange',fromHash);fromHash();
if(self!==top){const b=document.querySelector('[data-home]');b.href='https://claude.ai/artifact/1Fsd6eDT7NnPFDzaFHVPCR';b.target='_blank';b.rel='noopener'}
new ResizeObserver(()=>map.invalidateSize()).observe($('map'));
}
