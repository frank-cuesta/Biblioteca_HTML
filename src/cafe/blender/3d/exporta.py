import pickle,numpy as np,json,gzip,sys,os,cv2,ctypes
S='/tmp/caf/h/' if len(sys.argv)<2 else sys.argv[1]; OUT='/home/claude/biblioteca_html/src/cafe/img3d/'; os.makedirs(OUT,exist_ok=True)
D=pickle.load(open(S+'todo.pkl','rb')); I=D['INFO']; MAX=4.
def enc(x): return np.clip(np.round(255*(np.clip(x,0,MAX)/MAX)**(1/2.2)),0,255).astype(np.uint8)
def hexa(h): return [int(h[i:i+2],16) for i in(1,3,5)]
KI={'':0,'wood':1,'woodz':2,'woodx':3,'plaster':4,'marble':5,'fabric':6}
def clase(m,ex):
    i=I[m]; n=m.split('.')[0]; k=KI[i['k']]; r=round(max(.08,i['r'])*10)/10; e=i['e']
    if i['t']: k=7; r=.1
    if n=='pantalla' : e=2.2
    if n=='bomb': e=9
    return (ex,k,r,int(bool(i['m'])),e,int(i['coat']>.25))
buf=[];meta=dict(max=MAX,partes=[],gente={},llaveros=D['LLA'],gato=D['gato']); pos=0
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
R=D['RES']
VA,VB=R['VA'].copy(),R['VB'].copy()
meta['partes']+=pieza(D['LM'],D['LMP'],uv=True)+pieza(D['VC'],D['VCP'],luz=(VA,VB))
for q in D['FU']: q['g']='fuera'
pf=pieza([q for q in D['FU'] if not q['m'].startswith('sky')],D['FUP']); meta['partes']+=pf
for k,g in D['GENTE'].items():
    meta['gente'][k]=dict(piv=g['piv'],padre=g['padre'],pz=pieza(g['L'],g['P'],ao=g['ao'],nombre=k,piv=np.array(g['piv'])) if g['L'] else [])
# sondas: E(n)=c0+c·n
ns=len(D['SON']); A=np.concatenate([np.ones((12,1)),D['icv']],1); pin=np.linalg.pinv(A); so=[]
for g in 'AB':
    e=R['S'+g].reshape(ns,12,3); so.append(np.einsum('ij,sjc->sic',pin,e))
so=np.stack(so); ok=(R['SA']+R['SB']).reshape(ns,12,3).mean((1,2)); med=np.median(ok[:-1]); mal=(ok<med*.18); mal[-1]=False
xy=np.array(D['SON'])[:,:2]
for i in np.nonzero(mal)[0]:
    d=np.hypot(*(xy-xy[i]).T); d[mal]=99; j=d.argmin(); so[:,i]=so[:,j]
print('sondas malas',mal.sum(),'de',ns)
meta['son']=dict(x=[float(D['gxs'][0]),float(D['gxs'][-1]),len(D['gxs'])],y=[float(D['gys'][0]),float(D['gys'][-1]),len(D['gys'])],v=mete(so.astype(np.float32)))
# mapas de luz
import oidn
for g in 'AB':
    x=np.load(S+'lm_'+g+'.npy').astype(np.float32); x=np.nan_to_num(x); 
    if x.max()>0:
        dv=oidn.NewDevice(); oidn.CommitDevice(dv); f=oidn.NewFilter(dv,'RTLightmap'); y=np.zeros_like(x); x=np.ascontiguousarray(x); oidn.SetSharedFilterImage(f,'color',x,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]); oidn.SetSharedFilterImage(f,'output',y,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); print('oidn',oidn.GetDeviceError(dv) if hasattr(oidn,'GetDeviceError') else ''); x=y if y.max()>0 else x
    u=255*(np.clip(x,0,MAX)/MAX)**(1/2.2)+np.random.RandomState(1).uniform(-.5,.5,x.shape)
    print(g,'max',x.max(),'p99',np.percentile(x,99),'media',x.mean()); cv2.imwrite(OUT+'luz_%s.webp'%g.lower(),np.clip(np.round(u),0,255).astype(np.uint8)[::-1,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,90])
b=b''.join(buf); j=json.dumps(meta,separators=(',',':'),default=lambda o:o.tolist() if hasattr(o,'tolist') else float(o)).encode(); j+=b' '*(-len(j)%4)
raw=np.uint32(len(j)).tobytes()+j+b; open(OUT+'cuarto.dat','wb').write(gzip.compress(raw,9,mtime=0)); print('partes',len(meta['partes']),'bytes',len(raw),os.path.getsize(OUT+'cuarto.dat')); os.system('ls -la '+OUT)
