import pickle,numpy as np,json,gzip,sys,os,cv2,ctypes
S='/tmp/caf/v3/h/' if len(sys.argv)<2 else sys.argv[1]; ZS='sajp'; ALT={z:(sys.argv[2] if len(sys.argv)>3 and z in sys.argv[3] else S) for z in ZS}
# (segunda carpeta: zonas que se toman de otro horno)
OUT='/home/claude/biblioteca_html/src/cafe/img3d/'; os.makedirs(OUT,exist_ok=True)
D=pickle.load(open(S+'todo.pkl','rb')); I=D['INFO']; MAX=4.
def enc(x): return np.clip(np.round(255*(np.clip(x,0,MAX)/MAX)**(1/2.2)),0,255).astype(np.uint8)
def hexa(h): return [int(h[i:i+2],16) for i in(1,3,5)]
KI={'':0,'wood':1,'woodz':2,'woodx':3,'plaster':4,'marble':5,'fabric':6,'mimbre':8}
def clase(m,ex):
    i=I[m]; n=m.split('.')[0]; k=KI[i['k']]; r=round(max(.08,i['r'])*10)/10; e=i['e']
    if i['t']: k=7; r=.1
    if n=='pantalla' : e=2.2
    if n=='bomb': e=9
    if n=='vidrio': k=9; r=.1
    return (ex,k,r,int(bool(i['m'])),e,int(i['coat']>.25))
buf=[]; pos=0
def mete(a):
    global pos
    b=a.tobytes(); b+=b'\0'*(-len(b)%4); o=pos; buf.append(b); pos+=len(b); return [o,int(a.size)]
def pieza(L,P,luz=None,uv=None,ao=None,nombre='',grupos=None,piv=None):
    """parte por clase de material"""
    pz=[]; esc=np.abs(P[0]-(piv if piv is not None else 0)).max()*1.0001; C={}
    for q in L: C.setdefault(clase(q['m'],q.get('g','')),[]).append(q)
    for c,qs in sorted(C.items(),key=lambda t:str(t[0])):
        ii=np.concatenate([np.arange(q['i0'],q['i0']+q['nv']) for q in qs]); b=0; idx=[];tin=[]
        for q in qs:
            idx.append(q['idx']+b); b+=q['nv']; h=hexa({'#27160e':'#40271a','#1a0f0c':'#2a1914','#0d0b0b':'#1d1716'}.get(I[q['m']]['c'],I[q['m']]['c'])); t=np.zeros((q['nv'],4),np.uint8); t[:,:3]=h; t[:,3]=int(q['off']*255); tin.append(t)
        idx=np.concatenate(idx).reshape(-1); p=P[0][ii]-(piv if piv is not None else 0); n=P[1][ii]
        d=dict(g=nombre or c[0],k=c[1],r=c[2],m=c[3],e=c[4],c=c[5],s=float(esc),nv=len(ii),p=mete(np.round(p/esc*32767).astype(np.int16)),n=mete(np.round(n*127).astype(np.int8)),t=mete(np.concatenate(tin)),i=mete(idx.astype(np.uint16 if len(ii)<65536 else np.uint32)),i32=int(len(ii)>=65536))
        if uv: d['u']=mete(np.round(np.clip(P[2][ii],0,1)*65535).astype(np.uint16))
        if luz is not None: z4=lambda x:np.concatenate([enc(x),np.full((len(x),1),255,np.uint8)],1); d['a']=mete(z4(luz[0][ii])); d['b']=mete(z4(luz[1][ii]))
        if ao is not None: d['o']=mete(np.clip(np.round(ao[ii]*255),0,255).astype(np.uint8))
        pz.append(d)
    return pz
# hojas de afuera que asoman por dentro del muro: se quitan esos triángulos
nh=0
for q in D['VC']:
    if not q['m'].startswith('hoja'): continue
    lo,hi=q['bb']; ce=(lo+hi)/2; p=q['p']; f=np.ones(len(p),bool)
    if ce[1]<-1.5 and hi[1]>-1.5 and ce[0]>-3.6: f&=(p[...,1]<-1.48).all(1)
    if ce[0]<-3.55 and hi[0]>-3.55: f&=(p[...,0]<-3.52).all(1)
    if not f.all(): nh+=(~f).sum(); q['idx']=q['idx'][f]
print('hojas quitadas',nh)
def arco(v):
    """marco del arco: en las juntas de las piezas la luz por vértice sale negra; se toma la de sus vecinos"""
    L=[q for q in D['VC'] if q['z']=='s' and q['m'].startswith('clarawoodz') and q['bb'][0][0]>3.4 and q['bb'][1][0]<3.8 and q['bb'][0][1]>1.3 and q['bb'][1][1]<2.6 and q['bb'][1][2]<2.4]
    P=D['VCP']['s']; i=np.concatenate([np.arange(q['i0'],q['i0']+q['nv']) for q in L]); p=P[0][i]; n=P[1][i]; w=v[i].copy()
    for k in range(len(i)):
        m=(np.linalg.norm(p-p[k],axis=1)<.34)&((n@n[k])>.55)&(np.abs(p[:,0]-p[k,0])<.16); v[i[k]]=np.maximum(np.percentile(w[m],85,axis=0),.03)
    return v
META={}
def guarda(z,meta):
    global buf,pos
    b=b''.join(buf); j=json.dumps(meta,separators=(',',':'),default=lambda o:o.tolist() if hasattr(o,'tolist') else float(o)).encode(); j+=b' '*(-len(j)%4)
    raw=np.uint32(len(j)).tobytes()+j+b; open(OUT+z+'.dat','wb').write(gzip.compress(raw,9,mtime=0)); print(z,'partes',len(meta['partes']),'tri',sum(p['i'][1] for p in meta['partes'])//3,'bytes',len(raw),os.path.getsize(OUT+z+'.dat')); buf=[]; pos=0
A_=np.concatenate([np.ones((12,1)),D['icv']],1); pin=np.linalg.pinv(A_); xy=np.array(D['SON']); ns=len(xy); RA,RB=np.load(S+'soA.npy'),np.load(S+'soB.npy')
so=np.stack([np.einsum('ij,sjc->sic',pin,e.reshape(ns,12,3)) for e in (RA,RB)]); lu_=(RA+RB).reshape(ns,12,3).mean((1,2)); n0=len(D['gxs'])*len(D['gys'])
def sondas(i0,xs,ys,h=0):
    n=len(xs)*(1 if ys is None else len(ys)); I_=np.arange(i0,i0+n); ok=lu_[I_]; mal=ok<np.median(ok)*.18; q=so[:,I_].copy()
    for i in np.nonzero(mal)[0]: d=np.linalg.norm(xy[I_]-xy[I_][i],axis=1); d[mal]=99; q[:,i]=q[:,d.argmin()]
    print('sondas malas',mal.sum(),'de',n); return dict(x=[float(xs[0]),float(xs[-1]),len(xs)],y=[0,1,1] if ys is None else [float(ys[0]),float(ys[-1]),len(ys)],v=mete(q.astype(np.float32)))
for z in ZS:
    vl=tuple(np.load(ALT[z]+'v_'+z+g+'.npy') for g in 'AB'); vl=tuple(arco(x) for x in vl) if z=='s' else vl; meta=dict(max=MAX,partes=pieza([q for q in D['LM'] if q['z']==z],D['LMP'][z],uv=True)+pieza([q for q in D['VC'] if q['z']==z],D['VCP'][z],luz=vl)); fu=[q for q in D['FU'] if not q['m'].startswith('sky') and q['z']==z]
    if fu: meta['partes']+=pieza(fu,D['FUP'])
    if z=='s':
        meta.update(gente={},llaveros=D['LLA'],gato=D['gato'],puerta=D['puerta'])
        for k,g in D['GENTE'].items(): meta['gente'][k]=dict(piv=g['piv'],padre=g['padre'],pz=pieza(g['L'],g['P'],ao=g['ao'],nombre=k,piv=np.array(g['piv'])) if g['L'] else [])
        meta['son']=sondas(0,D['gxs'],D['gys']); meta['sonB']=mete(so[:,n0:n0+1].astype(np.float32))
        meta['sonE']=sondas(*D['SOG']['e'])
    else: meta['son']=sondas(*D['SOG'][z])
    if z=='j': meta['pant']=D['PAN']
    guarda(z,meta)
# mapas de luz
import oidn
for z in ZS:
  if len(sys.argv)>4 and z not in sys.argv[4]: continue
  for g in 'AB':
    x=np.nan_to_num(np.load(ALT[z]+'lm_'+z+g+'.npy').astype(np.float32))
    if x.max()>0:
        dv=oidn.NewDevice(); oidn.CommitDevice(dv); f=oidn.NewFilter(dv,'RTLightmap'); y=np.zeros_like(x); x=np.ascontiguousarray(x); oidn.SetSharedFilterImage(f,'color',x,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]); oidn.SetSharedFilterImage(f,'output',y,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); x=y if y.max()>0 else x
    u=255*(np.clip(x,0,MAX)/MAX)**(1/2.2)+np.random.RandomState(1).uniform(-.5,.5,x.shape)
    print(z,g,'max',x.max(),'p99',np.percentile(x,99),'media',x.mean()); cv2.imwrite(OUT+'luz_%s_%s.webp'%(z,g.lower()),np.clip(np.round(u),0,255).astype(np.uint8)[::-1,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
os.system('ls -la '+OUT)
