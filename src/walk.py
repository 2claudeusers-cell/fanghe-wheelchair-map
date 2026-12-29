# 3D 走訪用的資料：建築、路面、綠地、招牌（座標單位 0.1 公尺，x 向東、y 向北，原點是里中心）
import geopandas as gpd,numpy as np,json,re,warnings,collections
from shapely.geometry import LineString,Point,box
from shapely.ops import substring,unary_union
from shapely.strtree import STRtree
from shapely import affinity
warnings.filterwarnings('ignore')
D='data/';nm=lambda x:x['primary'] if x else None
raw=open('site/data.js').read();SD=json.loads(raw[raw.index('{'):raw.rindex('}')+1]);cy,cx=SD['ctr']
loc=lambda g:affinity.affine_transform(g,[100900,0,0,110800,-cx*100900,-cy*110800])
def rd(f,r=720):
    q=gpd.read_parquet(D+f+'.parquet');q['name']=q.names.map(nm)
    q=q.cx[cx-.02:cx+.02,cy-.02:cy+.02].copy()
    q=gpd.GeoDataFrame(q.drop(columns='geometry'),geometry=q.geometry.map(loc));q['d']=q.distance(F);return q[q.d<r]
da=gpd.read_parquet(D+'division_area.parquet');F=loc(da[da.names.map(nm)=='芳和里'].geometry.iloc[0]);Z=F.buffer(720)
R=lambda c:[int(round(v*10)) for p in c for v in p[:2]]
polys=lambda g:[] if g.is_empty else [q for q in (g.geoms if hasattr(g,'geoms') else [g]) if q.geom_type=='Polygon' and q.area>2]
lines=lambda g:[] if g.is_empty else [q for q in (g.geoms if hasattr(g,'geoms') else [g]) if q.geom_type=='LineString' and q.length>.5]
O={}
# 建築；沒有樓層資料的用同類建築的常見高度
b=rd('building');b=b[~b['class'].isin(['greenhouse'])&~b.is_underground.fillna(False)]
fl=lambda r:r.num_floors if r.num_floors==r.num_floors else None
known=b[b.num_floors.notna()&(b.num_floors<9)];tr=STRtree(known.geometry.values);kv=known.num_floors.values
B=[];n0=0;tops=[]
for i,(_,r) in enumerate(b.iterrows()):
    c=r['class'] if isinstance(r['class'],str) else '';k=1
    if r.height==r.height:h=r.height
    elif fl(r):h=fl(r)*3.2+.6
    else:
        k=0;n0+=1
        if c in('roof','outbuilding','garage','garages','shed') or r.geometry.area<30:h=3.2
        else:
            j=[x for x in tr.query(r.geometry.buffer(60))];h=(float(np.median(kv[j])) if len(j) else 4)*3.2+.6
    t=1 if c=='roof' else 2 if c in('commercial','office','retail') or h>45 else 3 if c in('school','university','college','hospital','public','train_station','civic','dormitory') else 0
    B.append((r.geometry.simplify(.25),h,t,k,c))
bg=b[~b['class'].isin(['roof','train_station'])].geometry.values;bt=STRtree(bg)
def split(q):
    # 有洞的多邊形切成沒有洞的幾塊，3D 才不會把洞填滿
    hs=[h for h in q.interiors if __import__('shapely').Polygon(h).area>3]
    if not hs:return [__import__('shapely').Polygon(q.exterior)]
    x=hs[0].centroid.x;a0,b0,a1,b1=q.bounds;q=__import__('shapely').Polygon(q.exterior,hs)
    return [p for s in(box(a0-1,b0-1,x,b1+1),box(x,b0-1,a1+1,b1+1)) for z in polys(q.intersection(s)) for p in split(z)]
# 道路
s=rd('segment',800);W={'primary':12,'secondary':11,'tertiary':9,'residential':6.5,'unclassified':6.5,'living_street':5,'service':4.2,'trunk':8,'motorway':8,'track':3,'cycleway':2,'pedestrian':4,'footway':1.9,'path':1.6,'steps':1.8,'unknown':3}
rows=[];rname=[];deck=[];trunk=unary_union([r.geometry for _,r in s.iterrows() if r['class']=='trunk' and r.subclass!='link'])
def rng(r,col,test):
    o=[]
    v=r[col] if col in r and r[col] is not None else []
    for x in v:
        if test(x):o.append((0,1) if x['between'] is None else tuple(x['between']))
    return o
for _,r in s.iterrows():
    g=r.geometry;L=g.length;fc='road_flags' if r.subtype=='road' else 'rail_flags'
    dn=rng(r,'level_rules',lambda x:x['value']<0)+rng(r,fc,lambda x:'is_tunnel' in x['values'])
    up=rng(r,'level_rules',lambda x:x['value']>0)
    if r['class']=='trunk' or r.subtype=='rail':up+=rng(r,fc,lambda x:'is_bridge' in x['values'])
    cut=sorted({0,1,*[t for a in dn+up for t in a]})
    for a,e in zip(cut,cut[1:]):
        m=(a+e)/2
        if any(x<=m<=y for x,y in dn):continue
        p=substring(g,a*L,e*L)
        if p.geom_type!='LineString' or p.length<.5:continue
        el=any(x<=m<=y for x,y in up)
        if r.subtype=='rail' and not el:continue
        for q in lines(p.intersection(Z)):
            if el:
                if r['class'] in('steps','path') or q.length<8:continue
                w,h=(9,11) if r.subtype=='rail' else (8.5,6.5) if r['class'] in('trunk','motorway') else (3,5.2)
                hs=[h]*len(q.coords)
                if r.subclass=='link':
                    q=q.segmentize(12);d=[Point(c).distance(trunk) for c in q.coords];f=d[0]>d[-1];ac=[q.project(Point(c))/q.length for c in q.coords];hs=[h*(t if f else 1-t) for t in ac]
                deck.append([R(q.simplify(.3).coords) if r.subclass!='link' else R(q.coords),[int(x*10) for x in hs][:len(q.coords)] if r.subclass=='link' else int(h*10),w])
            else:rows.append((r['class'],r.subclass if isinstance(r.subclass,str) else '',q));rname.append(r['name'] if isinstance(r['name'],str) and r.subtype=='road' else '')
O['deck']=deck
K={'crosswalk':3};rd_=[]
for ri,(c,u,q) in enumerate(rows):
    k=4 if c=='steps' else 3 if u in('crosswalk','cycle_crossing') else 2 if c in('footway','path','cycleway','pedestrian','track') else 1 if c in('residential','unclassified','living_street','service','unknown') else 0
    w=W.get(c,4)
    if k in(0,1,2):
        # 路寬不超出兩側建築
        ds=[min([bg[j].distance(p) for j in bt.query(p.buffer(9))] or [9]) for p in [q.interpolate(t,normalized=True) for t in np.linspace(.1,.9,7)]]
        w=max(1.4 if k==2 else 2.6,min(w,2*float(np.percentile(ds,30))-.4))
    if k<2 and (c!='service' or rname[ri]):w=max(w,6.4 if k==0 else 3.6)
    rd_.append([k,round(w,1),R(q.simplify(.15).coords)])
# 建築不可以壓到路：車道和巷弄整棟往後退；步道和車道入口只挖空一樓，上面的樓層保留（像騎樓）
line=lambda r:LineString([(x/10,y/10) for x,y in zip(r[2][::2],r[2][1::2])])
full=[];gnd=[]
for (c,u,q),n,r in zip(rows,rname,rd_):
    if len(r[2])<4 or r[0]==4:continue
    if r[0]==3:full.append(line(r).buffer(2))
    elif r[0]<2 and not(u in('driveway','parking_aisle') or(c=='service' and not n)):full.append(line(r).buffer(r[1]/2+.55))
    else:gnd.append(line(r).buffer(r[1]/2+.3))
# 導航會走、但沒畫成路面的室內通道，也挖出一樓通道
rl0=unary_union([line(r) for r in rd_ if len(r[2])>3]).buffer(1);gn=[((x/1e5-cx)*100900,(y/1e5-cy)*110800) for y,x in SD['g']['n']]
for e in SD['g']['e']:
    if e[3]:continue
    l=LineString([gn[e[0]],gn[e[1]]])
    if l.length and not rl0.contains(l):gnd.append(l.buffer(1.2))
fu=STRtree(full);gu=STRtree(gnd);opn=lambda g:g.buffer(-.5,join_style=2).buffer(.5,join_style=2)
OB=[];cn=collections.Counter();bg=[]
def cut(g,tr,src):
    j=[src[x] for x in tr.query(g,'intersects')]
    return opn(g.difference(unary_union(j))) if j else g
for g,h,t,k,c in B:
    g=g.buffer(0)
    def add(z,hh,z0=0,cov=0):
        for q in polys(z):
            if q.area<4:continue
            q=q.simplify(.1)
            for part in split(q):OB.append([R(part.exterior.coords[:-1]),int(round(hh*10)),t,k]+([int(round(z0*10)),cov] if z0 or cov else []))
    if t==1:add(g,h);continue
    st=c=='train_station';a=g if st else cut(g,fu,full)
    if not a.equals(g):cn['後退']+=1
    if a.is_empty:cn['拿掉']+=1;continue
    ph=6.4 if st and h>9 else 3.2;b0=cut(a,gu,gnd);b0=cut(b0,fu,full) if st else b0
    if b0.equals(a):add(a,h);bg+=polys(a);continue
    cn['一樓通道']+=1
    if h>ph+1:add(b0,ph,0,1);add(a,h,ph)
    else:add(b0,h)
    bg+=polys(b0)
O['b']=OB;bg=np.array(bg,dtype=object);bt=STRtree(bg);print(cn)
O['r']=rd_
# 地面路名：沿路每 45 公尺一個，避開路口和穿越道
from shapely.ops import linemerge
xw=unary_union([q for (c,u,q),k in zip(rows,rd_) if k[0]==3]);by=collections.defaultdict(list)
for (c,u,q),k,n in zip(rows,rd_,rname):
    if n and k[0]<2 and not re.search('隧道|地下道|高架|匝道|聯絡線',n):by[n].append((q,k[1]))
RN=[]
for n,a in by.items():
    m=linemerge([q for q,_ in a]) if len(a)>1 else a[0][0];oth=unary_union([q for o,z in by.items() if o!=n for q,_ in z]);got=[]
    for l in (m.geoms if hasattr(m,'geoms') else [m]):
        if l.length<14:continue
        for t0 in (np.arange(20,l.length,45) if l.length>40 else [l.length/2]):
            for d in(0,6,-6,12,-12,18,-18):
                t=t0+d
                if not 4<t<l.length-4:continue
                p=l.interpolate(t)
                if p.distance(xw)<6 or p.distance(oth)<6 or any(p.distance(z)<9 for z in got):continue
                e=l.interpolate(t+1.5);b0=l.interpolate(t-1.5);w=min(a,key=lambda z:z[0].distance(p))[1]
                got.append(p);RN.append([n,int(p.x*10),int(p.y*10),int(round(np.degrees(np.arctan2(e.x-b0.x,e.y-b0.y)))),w]);break
O['rn']=RN
# 綠地
u=rd('land_use');lw=rd('land');G=[]
for q0,t in((u[u['class'].isin(['park','garden','grass','village_green','greenfield','farmland','farmyard','cemetery','grave_yard'])],0),(lw[lw['class'].isin(['forest','wood'])],1),(u[u['class'].isin(['pitch','track','playground'])],2)):
    for _,r in q0.iterrows():
        for q in polys(r.geometry.intersection(Z).simplify(.4)):G.append([t,R(q.exterior.coords[:-1]),[R(h.coords[:-1]) for h in q.interiors if h.length>12]])
O['g']=G
T=[];rs=np.random.RandomState(7)
for _,r in lw[lw['class']=='tree'].iterrows():T.append(r.geometry.centroid)
for _,r in lw[lw['class']=='tree_row'].iterrows():
    if r.geometry.geom_type=='LineString':T+= [r.geometry.interpolate(x) for x in np.arange(0,r.geometry.length,7)]
O['t0']=len(T)
road=unary_union([q.buffer(3 if c not in('footway','path','steps') else 1.3) for c,_,q in rows])
def fill(geo,step,cap):
    g=geo.difference(road);x0,y0,x1,y1=g.bounds;o=[]
    from shapely.prepared import prep
    pg=prep(g)
    for x in np.arange(x0,x1,step):
        for y in np.arange(y0,y1,step):
            p=Point(x+rs.uniform(0,step),y+rs.uniform(0,step))
            if pg.contains(p) and not len(bt.query(p,'within')):o.append(p)
    rs.shuffle(o);return o[:cap]
pk=unary_union(u[u['class'].isin(['park','garden'])].geometry.buffer(-1.5)).intersection(Z);fo=unary_union(lw[lw['class'].isin(['forest','wood'])].geometry.buffer(0)).intersection(Z)
T+=fill(pk,9,1500);T+=fill(fo.difference(pk),13,2200)
O['t']=R([p.coords[0] for p in T])
i=rd('infrastructure');i['geometry']=i.geometry.centroid
rp=unary_union([LineString([(x/10,y/10) for x,y in zip(r[2][::2],r[2][1::2])]).buffer(r[1]/2+.7) for r in rd_ if r[0]<2 and len(r[2])>3])
from shapely.ops import nearest_points
sg=[]
for p in i[i['class']=='traffic_signals'].geometry:
    # 號誌登錄在路口中央，移到最近的路邊
    q=nearest_points(rp.boundary,p)[0] if rp.contains(p) else p
    if q.distance(p)<14 and not len(bt.query(q,'within')) and all(q.distance(z)>4 for z in sg):sg.append(q)
O['sig']=R([p.coords[0] for p in sg])
bs=[Point((x[1]-cx)*100900,(x[0]-cy)*110800) for x in SD['bus']]
O['bs']=R([(nearest_points(rp.boundary,p)[0] if rp.contains(p) else p).coords[0] for p in bs]);O['lamp']=R([p.coords[0] for p in i[i['class']=='street_lamp'].geometry])
# 招牌：放在離店家最近、面向道路的外牆
p=rd('place',600);p=p[p.name.notna()]
BR=[('7',r'^7-?(11|eleven)','7-ELEVEN'),('fm',r'^全家(?!福|聯)|^family ?mart','全家'),('hl','萊爾富|hi-life','萊爾富'),('ok',r'^ok(超商|mart)?$','OK超商'),('px','^全聯|^px mart','全聯福利中心'),('sm','美廉社','美廉社'),('sb','星巴克|^starbucks','星巴克'),('mc','^麥當勞|^mcdonald','麥當勞'),('bk','漢堡王','漢堡王'),('ls','路易.?莎|louisa','路易莎咖啡'),('50','^50嵐','50嵐'),('cx','清心福全','清心福全'),('co','^coco (fresh|都可)','CoCo都可'),('tp','^茶湯會','茶湯會'),('bf','^八方雲集','八方雲集'),('cm','康是美|^cosmed','康是美'),('wt','屈臣氏|^watsons','屈臣氏'),('mo','摩斯漢堡','摩斯漢堡'),('ph','^必勝客','必勝客'),('dm','^達美樂','達美樂'),('85','^85°?c|^85度','85度C'),('ca','^cama','cama café'),('sy','^信義房屋','信義房屋'),('cb','^國泰世華(?!.*atm)','國泰世華銀行'),('ts','^台新(銀|國)','台新銀行'),('es','^玉山','玉山銀行'),('hs','^匯豐','匯豐銀行'),('ct','^中國信託','中國信託'),('po','郵局(?!i)','郵局'),('fe','^遠傳','遠傳電信'),('tw','^台灣大哥大','台灣大哥大'),('ch','^中華電信','中華電信'),('tk','^燦坤','燦坤3C'),('el','^全國電子','全國電子'),('im','^義美','義美食品'),('ya','^yamaha','YAMAHA'),('mi','^米其林馳加','米其林馳加'),('cp','^中油','台灣中油')]
CT=[('temple','宮$|廟$|壇$|堂$(?<=慈善堂|圓善堂|母宮堂)|佛堂|福德|善社|道場$'),('church','教會|福音堂|華美堂|中央堂|行道會'),('pharm','藥局|藥行|藥師'),('dent','牙醫|牙科|齒科'),('vet','動物醫院|獸醫|寵物|水族'),('clinic','診所|醫院|物理治療|健診|健康管理|國術館|護理|養護'),('school','國小|國中|高中|大學|學院|幼兒園|幼稚園|托嬰|圖書館|學校|教室|補習|美語|安親|館$(?<=學館|書館|術館|育館|球館)|派出所|服務中心|研究'),('cafe','咖啡|coffee|cafe|café|茶(?!湯)|甜點|烘焙|麵包|蛋糕|吐司|餅店'),('jp','居酒屋|壽司|鮨|拉麵|日本|日式|割烹|串燒|食堂|丼|燒肉|すし|屋$'),('ice','冰|豆花|果汁|水果|飲'),('veg','素食|蔬食'),('hot','火鍋|涮|鍋|麻辣|薑母鴨|川菜|熱炒|海鮮'),('food','麵|飯|便當|餃|小吃|湯包|餛飩|雞|鴨|鵝|鹹|滷|粥|豆漿|早餐|早午餐|餐|燒臘|米粉|餅|肉|食|料理|羹|包$|排$'),('motor','機車|汽車|車行|輪胎|單車|重車'),('hair','髮|美容|美甲|美睫|美學|造型|造形|沙龍|spa'),('opt','眼鏡|鐘錶|銀樓|珠寶|當鋪'),('bank','銀行|證券|房屋|人壽')]
def brand(r):
    n=r['name'].strip();o=(r.brand or {}).get('names') if isinstance(r.brand,dict) else None;o=(o or {}).get('primary') or ''
    for k,x,t in BR:
        if re.search(x,n,re.I):return k,t
    if o and re.search('店$|分行$',n):
        for k,x,t in BR:
            if re.search(x,o,re.I):return k,t
    return None,None
bk=[brand(r) for _,r in p.iterrows()];p['bk']=[x[0] or '' for x in bk];p['bt']=[x[1] or '' for x in bk]
ok=(p.confidence>=.75)&p.name.str.contains('[一-鿿]')&~p.name.str.contains('公司|協會|工作室|辦事處|基金會|事務所|住宅|宿舍|房屋仲介|地下道|巷$|弄$|路$|停車|站$|大樓$|大廈$|出口$|路口$|ATM|i郵箱')
p=p[ok|((p.bk!='')&(p.confidence>=.6)&~p.name.str.contains('ATM|i郵箱|智FUN|資訊處',case=False))].copy();p['bf']=(p.bk!='').astype(int)
def short(n):
    n=re.sub(r'[\(（\[【].*?[\)）\]】]','',n);n=re.split(r'[|｜/／,，:：\-–—~～•·_]| {2,}',n)[0].strip()
    m=re.match(r'^(.*?[一-鿿].*?)\s+[A-Za-z].*$',n);return (m[1] if m else n).strip()
rl=[q for c,_,q in rows if W.get(c,4)>=4];rln=[n for (c,_,q),n in zip(rows,rname) if W.get(c,4)>=4];rt=STRtree(rl);S=[];used=collections.defaultdict(list);seen=[]
for _,r in p.sort_values(['bf','confidence'],ascending=False).iterrows():
    bk=r.bk;n=short(r['name'])
    P=r.geometry.centroid;j=rt.nearest(P);L=rl[j];q=L.interpolate(L.project(P));d=P.distance(q)
    if bk:
        if any(k==bk and P.distance(z)<30 for k,z in seen):continue
        if not re.search('店$|門市$|分行$|郵局$',n) or not re.search('[一-鿿]',n) or r.bt[:2] not in n:
            nr=min(((q0.distance(P),m) for q0,m in zip(rl,rln) if m),default=(99,''));n=r.bt+('（'+nr[1]+'）' if nr[0]<40 else '')
    elif not 2<=len(n)<=11:continue
    if d>45:continue
    jb=bt.nearest(P);bb=bg[jb]
    if bb.distance(P)>8:continue
    best=None
    for q0 in polys(bb):
        c=np.array(q0.exterior.coords);
        if q0.exterior.is_ccw:c=c[::-1]
        for a,e in zip(c,c[1:]):
            l=np.hypot(*(e-a))
            if l<2.4:continue
            nrm=np.array([-(e-a)[1],(e-a)[0]])/l
            t=min(max(np.dot(np.array([P.x,P.y])-a,(e-a)/l),1.2),l-1.2);w=a+(e-a)/l*t;x=np.array([q.x,q.y])-w;dd=np.hypot(*x)
            if np.dot(x,nrm)<=.3*dd:continue
            o=Point(w+nrm*1.2)
            if len(bt.query(o,'within')):continue
            if best is None or dd<best[0]:best=(dd,w,nrm,a,(e-a)/l,l,t)
    if not best:continue
    dd,w,nrm,a,dr,l,t=best;key=(jb,round(a[0]),round(a[1]));ok=False
    for sw in((6,4.4,3) if bk else (4.2,3)):
        sw=min(sw,l-.3)
        if sw<2:continue
        for off in(0,3.4,-3.4,6.8,-6.8):
            tt=min(max(t+off,sw/2+.1),l-sw/2-.1)
            if all(abs(tt-z)>=(sw+z2)/2+.2 for z,z2 in used[key]):used[key].append((tt,sw));ok=True;break
        if ok:break
    if not ok:continue
    if bk:seen.append((bk,P))
    st=bk or next((k for k,x in CT if re.search(x,n,re.I)),'etc')
    w=a+dr*tt;S.append([n,int(w[0]*10),int(w[1]*10),int(round(np.degrees(np.arctan2(nrm[1],nrm[0])))),st,int(sw*10)])
O['s']=S;O['f']=R(F.simplify(.5).exterior.coords[:-1])
# 路線需要的地點資料，沿用網站的 data.js
for k in('market','mrt','bus','med','wc','seat','act','cross','rest'):O[k]=SD[k]
O['pk']=[[f['properties']['名稱'],*[round(v,6) for v in __import__('shapely').geometry.shape(f['geometry']).representative_point().coords[0][::-1]]] for f in SD['parks']['features'] if f['properties']['名稱']!='未命名綠地']
O['gr']=SD['g'];O['ctr']=[cy,cx]
open('site/walk-data.js','w').write('const WD='+json.dumps(O,ensure_ascii=False,separators=(',',':'))+';')
import os;print('bld',len(B),'est',n0,'roads',len(rd_),collections.Counter(x[0] for x in rd_),'deck',len(deck),'green',len(G),'trees',O['t0'],len(T),'sig',len(O['sig'])//2,'rn',len(RN),'signs',len(S),collections.Counter(x[4] for x in S),[x[0] for x in S if len(x[4])<3],os.path.getsize('site/walk-data.js'));print([x[0] for x in S[:60]]);print(Z.bounds)
