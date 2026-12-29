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
    for q in polys(r.geometry.simplify(.25)):B.append([R(q.exterior.coords[:-1]),int(round(h*10)),t,k])
O['b']=B;bg=b[b['class']!='roof'].geometry.values;bt=STRtree(bg)
# 道路
s=rd('segment',800);W={'primary':12,'secondary':11,'tertiary':9,'residential':6.5,'unclassified':6.5,'living_street':5,'service':4.2,'trunk':8,'motorway':8,'track':3,'cycleway':2,'pedestrian':4,'footway':1.9,'path':1.6,'steps':1.8,'unknown':3}
rows=[];deck=[];trunk=unary_union([r.geometry for _,r in s.iterrows() if r['class']=='trunk' and r.subclass!='link'])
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
            else:rows.append((r['class'],r.subclass if isinstance(r.subclass,str) else '',q))
O['deck']=deck
K={'crosswalk':3};rd_=[]
for c,u,q in rows:
    k=4 if c=='steps' else 3 if u in('crosswalk','cycle_crossing') else 2 if c in('footway','path','cycleway','pedestrian','track') else 1 if c in('residential','unclassified','living_street','service','unknown') else 0
    w=W.get(c,4)
    if k in(0,1,2):
        # 路寬不超出兩側建築
        ds=[min([bg[j].distance(p) for j in bt.query(p.buffer(9))] or [9]) for p in [q.interpolate(t,normalized=True) for t in np.linspace(.1,.9,7)]]
        w=max(1.4 if k==2 else 2.6,min(w,2*float(np.percentile(ds,30))-.4))
    rd_.append([k,round(w,1),R(q.simplify(.15).coords)])
O['r']=rd_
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
p=rd('place',600);p=p[(p.confidence>=.75)&p.name.notna()];p=p[p.name.str.contains('[一-鿿]')&~p.name.str.contains('公司|協會|工作室|辦事處|基金會|事務所|住宅|宿舍|房屋仲介|地下道|巷$|弄$|路$|停車|站$|大樓$|大廈$')]
def short(n):
    n=re.sub(r'[\(（\[【].*?[\)）\]】]','',n);n=re.split(r'[|｜/／,，:：\-–—~～•·]| {2,}',n)[0].strip()
    m=re.match(r'^(.*?[一-鿿].*?)\s+[A-Za-z].*$',n);return (m[1] if m else n).strip()
rl=[q for c,_,q in rows if W.get(c,4)>=4];rt=STRtree(rl);S=[];used=collections.defaultdict(list)
for _,r in p.sort_values('confidence',ascending=False).iterrows():
    n=short(r['name'])
    if not 2<=len(n)<=11:continue
    P=r.geometry.centroid;j=rt.nearest(P);L=rl[j];q=L.interpolate(L.project(P));d=P.distance(q)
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
    for off in(0,3.4,-3.4,6.8,-6.8):
        tt=t+off
        if 1.2<=tt<=l-1.2 and all(abs(tt-z)>=3.2 for z in used[key]):used[key].append(tt);ok=True;break
    if not ok:continue
    w=a+dr*tt;S.append([n,int(w[0]*10),int(w[1]*10),int(round(np.degrees(np.arctan2(nrm[1],nrm[0]))))])
O['s']=S;O['f']=R(F.simplify(.5).exterior.coords[:-1])
# 路線需要的地點資料，沿用網站的 data.js
for k in('market','mrt','bus','med','wc','seat','act','cross','rest'):O[k]=SD[k]
O['pk']=[[f['properties']['名稱'],*[round(v,6) for v in __import__('shapely').geometry.shape(f['geometry']).representative_point().coords[0][::-1]]] for f in SD['parks']['features'] if f['properties']['名稱']!='未命名綠地']
O['gr']=SD['g'];O['ctr']=[cy,cx]
open('site/walk-data.js','w').write('const WD='+json.dumps(O,ensure_ascii=False,separators=(',',':'))+';')
import os;print('bld',len(B),'est',n0,'roads',len(rd_),collections.Counter(x[0] for x in rd_),'deck',len(deck),'green',len(G),'trees',O['t0'],len(T),'sig',len(O['sig'])//2,'signs',len(S),os.path.getsize('site/walk-data.js'));print([x[0] for x in S[:60]]);print(Z.bounds)
