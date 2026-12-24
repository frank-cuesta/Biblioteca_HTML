import cv2,numpy as np,json,re,os,OpenEXR
from PIL import Image
from npr import luces
O='/home/claude/biblioteca_html/src/cafe/img/'; os.makedirs(O,exist_ok=True); F='/tmp/caf/fin/'
def rd(p): a=np.array(Image.open(p).convert('RGBA')).astype(np.float32)/255; return a[...,:3],a[...,3]
def tono(x,sat=.88,lift=.03):
    h=cv2.cvtColor(x,cv2.COLOR_RGB2HSV); h[...,1]*=sat; x=cv2.cvtColor(h,cv2.COLOR_HSV2RGB); return x+lift*np.array([.55,.6,1.],np.float32)*(1-x)**3
def bloom(x,b):
    br=np.clip(x-.74,0,1).astype(np.float32); q=cv2.resize(br,None,fx=.25,fy=.25); g=sum(cv2.resize(cv2.GaussianBlur(q,(0,0),s),(x.shape[1],x.shape[0])) for s in(4,14)); return 1-(1-x.clip(0,1))*(1-np.clip(g*b,0,.9))
def wr(n,x,a=None,q=86):
    u=(np.clip(x,0,1)*255+.5).astype(np.uint8); im=Image.fromarray(u if a is None else np.dstack([u,(a*255).astype(np.uint8)])); im.save(O+n+'.webp',quality=q,method=6)
def cabr():
    C=np.array([2.0,3.35,1.5]);T=np.array([2.12,5.4,1.33]);L=30/36;f=(T-C)/np.linalg.norm(T-C);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f);Q=[]
    for a in(-.26,.26):
        for b in(1.36,1.92): d=np.array([1.72+a,5.22,.12+b])-C; q=d@f; Q.append((.5+d@r/q*L,.5+d@u/q*L*16/9))
    return dict(x0=min(q[0] for q in Q),x1=max(q[0] for q in Q),y0=min(q[1] for q in Q),y1=min(1.,max(q[1] for q in Q)))
cab=cabr(); print('cab',cab,(cab['x1']-cab['x0'])*1920,(cab['y1']-cab['y0'])*1080,Image.open('/tmp/caf/fin/cerca_habla.png').size)
C=np.array([.12,-1.35,1.62]);T=np.array([.22,5,1.32]);L=21.5/36;f=(T-C)/np.linalg.norm(T-C);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f)
def pr(p): d=np.array(p)-C;q=d@f;return float(.5+d@r/q*L),float(.5+d@u/q*L*16/9),float(q)
P=[pr((-.05+a,2.3,b)) for a in(-.62,.62) for b in(-.14,1.84)]; a=pr((-.05,2.3,0)); spr=dict(x0=min(p[0] for p in P),x1=max(p[0] for p in P),y0=min(p[1] for p in P),y1=max(p[1] for p in P),px=a[0],py=a[1],z=a[2])
im0=Image.open(F+'yo_0_0.png'); w,h=im0.size; hoja=np.zeros((h*8,w*9,4),np.float32)
for d in range(8):
    for k in range(9): x,al=rd(F+f'yo_{d}_{k}.png'); hoja[d*h:(d+1)*h,k*w:(k+1)*w]=np.dstack([tono(x,.95,0)**1.22,al])
wr('yo',hoja[...,:3],hoja[...,3],84)
x,_=rd(F+'fondo.png'); fo=luces(bloom(tono(x),.6),.45); wr('fondo',fo,None,88)
E=OpenEXR.File(F+'masc.exr',separate_channels=True); ID=[c.pixels for p in E.parts for n,c in p.channels.items() if 'Object Index' in n][0]; tapa={}
for k in(1,2,3,4):
    m=cv2.resize((np.round(ID)==k).astype(np.float32),(1920,1080),interpolation=cv2.INTER_AREA); ys,xs=np.where(m>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; tapa[k]=[int(x0),int(y0)]; wr('tapa%d'%k,fo[y0:y1,x0:x1],m[y0:y1,x0:x1],88); print('tapa',k,x0,y0,x1,y1)
b,_=rd(F+'cerca.png'); b=tono(b,.88); base=bloom(b,.35); wr('cerca',base,None,88)
X0,X1=round(cab['x0']*1920),round(cab['x1']*1920); Y0,Y1=round((1-cab['y1'])*1080),round((1-cab['y0'])*1080)
for e in('habla','parpadeo','sorpresa'):
    x,_=rd(F+f'cerca_{e}.png'); g=b.copy(); g[Y0:Y1,X0:X1]=tono(cv2.resize(x,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA),.88); g=bloom(g,.35)[Y0:Y1,X0:X1]; H,W=g.shape[:2]; m=np.zeros((H,W),np.float32); m[14:-14,14:-14]=1; wr('cerca_'+e,g,cv2.GaussianBlur(m,(0,0),5),90)
cab=dict(x0=X0/1920,x1=X1/1920,y0=1-Y1/1080,y1=1-Y0/1080)
for n in('fachada','hoja'): x,al=rd(F+n+'.png'); x=tono(x,.95,.05); wr(n,bloom(x,.4) if n=='fachada' else x,al,87)
json.dump(dict(spr=spr,cab=cab,tapa=tapa),open(O+'../datos.json','w')); print(spr,cab); os.system('du -ch '+O+'*')
