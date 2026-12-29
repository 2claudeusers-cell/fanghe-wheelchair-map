{
const $=i=>document.getElementById(i),D=DATA,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const W=[['慢慢推',.5],['一般',.7],['推得快',.9]],CO='#2d7d9a';
const row=n=>D.sum.find(r=>r['設施']===n);
// 首頁
$('two').innerHTML=[10,15].map(m=>{const p=row('傳統市場')['推輪椅_'+m+'分內%'];return `<div><b>${p}%</b><span>${m} 分鐘內<i style="width:${p}%"></i></span></div>`}).join('');
{const svg=$('hero'),w=640,h=592,iso=n=>D.iso.features.find(f=>f.properties['分鐘']===n).geometry,polys=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
 let a=1e9,b=1e9,c=-1e9,d=-1e9;polys(iso(15)).flat(2).forEach(([x,y])=>{a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)});
 const kx=Math.cos(25.02*Math.PI/180),s=Math.min((w-50)/((c-a)*kx),(h-50)/(d-b)),X=x=>w/2+(x-(a+c)/2)*kx*s,Y=y=>h/2-(y-(b+d)/2)*s,
 P=cs=>cs.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(''),A=g=>polys(g).map(q=>q.map(r=>P(r)+'Z').join('')).join('');
 const ro=D.roads.features.filter(f=>['主要道路','一般道路'].includes(f.properties['類型'])),lines=k=>ro.filter(f=>(f.properties['類型']==='主要道路')===k).map(f=>P(f.geometry.coordinates)).join('');
 const lab=(n,t,col,f)=>{const pt=polys(iso(n)).flat(2).reduce(f);return `<text x="${X(pt[0])}" y="${Y(pt[1])}" dy="22" text-anchor="middle" font-size="17" font-weight="900" fill="${col}" stroke="#fff" stroke-width="5" paint-order="stroke">${t}</text>`};
 const top=(p,q)=>q[1]>p[1]?q:p;
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 svg.innerHTML=`<path d="${D.parks.features.map(f=>A(f.geometry)).join('')}" fill="#cfe5c6"/><path d="${lines(false)}" stroke="#dfe7e8" stroke-width="2" fill="none"/><path d="${lines(true)}" stroke="#c5d1d3" stroke-width="5" fill="none"/>`+
 [15,10,5].map(n=>`<path d="${A(iso(n))}" fill="${CO}" fill-opacity=".2" fill-rule="evenodd" stroke="${CO}" stroke-width="3"/>`).join('')+
 `<path d="${A(D.village.features[0].geometry)}" fill="none" stroke="#17292e" stroke-width="3" stroke-dasharray="9 6"/>`+
 D.market.filter(m=>m[3]==='傳統市場').map(m=>`<rect x="${X(m[1])-7}" y="${Y(m[0])-7}" width="14" height="14" fill="#ffd97a" stroke="#17292e" stroke-width="2.5"/>`).join('')+
 (m=>`<text x="${X(m[1])}" y="${Y(m[0])+27}" font-size="16" font-weight="700" text-anchor="middle" fill="#17292e" stroke="#fff" stroke-width="4" paint-order="stroke">白蘭市場</text>`)(D.market.find(m=>m[2]==='白蘭市場'))+
 `<circle cx="${X(D.ctr[1])}" cy="${Y(D.ctr[0])}" r="7" fill="#17292e"/><text x="${X(D.ctr[1])}" y="${Y(D.ctr[0])-14}" font-size="16" font-weight="700" text-anchor="middle" fill="#17292e" stroke="#fff" stroke-width="4" paint-order="stroke">里中心</text>`+
 [5,10,15].map(n=>lab(n,n+' 分鐘','#17505c',top)).join('')}
// 問卷時間
$('rng').innerHTML='<h3>他推輪椅出門要多久</h3>'+[['公園',6,10],['公車站',6,10],['捷運站',8,8],['市場','平常不走路去，餐食多半由別人準備']].map(([n,a,b])=>`<div class="r"><span>${n}</span><div class="t">${b===undefined?`<em>${a}</em>`:`<i style="left:${(a-1)/15*100}%;width:${(b-a+1)/15*100}%">${a===b?'約 '+a:a+'–'+b}</i>`}</div></div>`).join('');
// 日常路徑，x=卡點
$('paths').innerHTML=[['天氣好：去公園',[['家','有看護協助'],['走 6～10 分','走小巷，車比較少'],['公園','上次跟朋友一起去'],['公園步道','有狗便沒清，踩到不舒服',1],['家','走小巷回家']]],
['出遠門：搭捷運',[['家','有人陪同'],['小巷','路面大致平整'],['大路口','車多，輪椅不好推',1],['走約 8 分','從訪談地點估計'],['捷運站','出遠門的主要方式'],['看病','需要找人陪',1]]],
['下雨天：待在大樓',[['家','不外出，用家裡食材煮'],['電梯間','在大樓裡走動'],['會議室','訪談說通常不開，問卷填常去，待確認',1]]]].map(([t,s])=>`<div class="path"><h3>${t}</h3><ol class="steps">${s.map(([a,b,x])=>`<li${x?' class="x"':''}><b>${a}</b>${b}</li>`).join('')}</ol></div>`).join('');
// 圖資表
const inn=(()=>{const r=D.village.features[0].geometry.coordinates.flat(D.village.features[0].geometry.type==='Polygon'?0:1)[0];return(y,x)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c}})();
const cnt=a=>[a.length,a.filter(p=>inn(p[0],p[1])).length];
$('src').innerHTML=[['芳和里範圍',['1','27.5 公頃']],['步行路網（道路、人行道、步道、階梯）',['3,430 段','—']],['傳統市場',cnt(D.market.filter(m=>m[3]==='傳統市場'))],['超市',cnt(D.market.filter(m=>m[3]==='超市'))],['公車站牌（含遮雨棚、座椅紀錄）',cnt(D.bus)],['捷運站',cnt(D.mrt)],['公園綠地',[D.parks.features.length,'1']],['醫院與診所',cnt(D.med.filter(m=>m[3]!=='藥局'))],['藥局',cnt(D.med.filter(m=>m[3]==='藥局'))],['階梯',[D.roads.features.filter(f=>f.properties['類型']==='階梯').length+' 段','—']],['座椅',cnt(D.seat)],['公廁',cnt(D.wc)],['飲水機',cnt(D.water)],['行人穿越道',cnt(D.cross)],['活動與學習據點',cnt(D.act)]].map(([n,[a,b]])=>`<tr><td>${n}</td><td class="k">${a}</td><td class="k">${b}</td></tr>`).join('');
$('rest').innerHTML=D.rest.map(r=>`<li>${esc(r[3])}：離最近可坐處 ${r[5]} 公尺</li>`).join('');
// 圖表
{const B=[['傳統市場'],['捷運站'],['座椅','已知座椅'],['活動據點'],['飲水機'],['藥局'],['公廁'],['公車站'],['超市'],['公園']].map(([f,n])=>[n||f,row(f)['推輪椅_10分內%']]).sort((a,b)=>a[1]-b[1]);$('bars').innerHTML=B.map(([n,p])=>`<div class="r"><span>${n}</span><i style="width:${p}%;background:${p<50?'#dd6b2c':CO}"></i><b>${p}%</b></div>`).join('')}
$('crs').innerHTML=D.nosig.filter(p=>p[3]>80).map(p=>`<li>靠近${esc(p[2])}：${p[3]} 條路徑</li>`).join('');
$('actp').innerHTML=`離里內最近的三處室內據點是黎明社教文化推廣中心、圖書館大安分館和北醫創齡日照中心。推輪椅 10 分鐘內，有 ${row('活動據點')['推輪椅_10分內%']}% 的住宅到得了至少一處活動據點。`;
$('wcp').innerHTML=`推輪椅 15 分鐘內，${row('捷運站')['推輪椅_15分內%']}% 的住宅到得了捷運站，10 分鐘內只有 ${row('捷運站')['推輪椅_10分內%']}%。六張犁站登錄有無障礙電梯、坡道和廁所；里界外 300 公尺內的 4 處公廁，都沒有登錄能不能讓輪椅使用。`;
// 在 claude.ai 裡是兩個頁面，下載版則是同資料夾的兩個檔案
if(self!==top)document.querySelectorAll('[data-w]').forEach(a=>{a.href='https://claude.ai/artifact/9jdTdYqruq438zeBp2hAv8'});
if(self!==top)document.querySelectorAll('[data-m]').forEach(a=>{a.href='https://claude.ai/artifact/JhbBQZyhYkUgtcMcivLPXi'+(a.dataset.m?'#'+a.dataset.m:'')});
// 目錄：標示目前章節
const nv=document.querySelector('nav'),links=[...nv.querySelectorAll('a')].filter(a=>a.dataset.s||a.getAttribute('href')[0]==='#'),sec=a=>$(a.dataset.s||a.hash.slice(1));let cur;
const spy=()=>{let k=links[0];for(const a of links)if(sec(a).getBoundingClientRect().top<=innerHeight*.35)k=a;if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k=links.at(-1);if(k===cur)return;cur?.removeAttribute('aria-current');(cur=k).setAttribute('aria-current','true');nv.scrollTo({left:k.offsetLeft-nv.clientWidth/2+k.offsetWidth/2})};
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy();
}
