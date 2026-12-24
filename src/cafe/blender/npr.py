import OpenEXR,numpy as np,cv2,sys
def load(p):
    f=OpenEXR.File(p,separate_channels=True); D={}
    for q in f.parts:
        for k,v in q.channels.items(): D[k.replace('ViewLayer.','')]=v.pixels.astype(np.float32)
    g=lambda n,c:np.dstack([D[f'{n}.{x}'] for x in c])
    return dict(rgb=g('Combined','RGB'),z=D['Depth.Z'],n=g('Normal','XYZ'),id=D['Object Index.X'],al=np.clip(g('Denoising Albedo','RGB'),0,1.2))
s2=lambda x:np.where(x<=.0031308,12.92*x,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055)
def kuwa(im,r):
    k=2*r+1; g=im.mean(2); H,W=g.shape; best=None
    m=cv2.boxFilter(im,-1,(r+1,r+1),borderType=cv2.BORDER_REFLECT); v=cv2.boxFilter(g*g,-1,(r+1,r+1),borderType=cv2.BORDER_REFLECT)-cv2.boxFilter(g,-1,(r+1,r+1),borderType=cv2.BORDER_REFLECT)**2
    o=r//2+1; out=np.zeros_like(im); w=np.zeros((H,W,1),np.float32)
    for dx,dy in((-o,-o),(o,-o),(-o,o),(o,o)):
        M=np.float32([[1,0,dx],[0,1,dy]]); mm=cv2.warpAffine(m,M,(W,H),borderMode=cv2.BORDER_REFLECT); vv=np.clip(cv2.warpAffine(v,M,(W,H),borderMode=cv2.BORDER_REFLECT),0,None); q=(1/(1e-5+vv)**2)[...,None]; out+=mm*q; w+=q
    return out/w
def lineas(D,umb=1):
    z=np.clip(D['z'],0,60); i=D['id']; n=D['n']; e=np.zeros(z.shape,np.float32); lz=np.log(z)
    for ax in(0,1):
        a=np.roll(z,1,ax); dz=np.abs(lz-np.roll(lz,1,ax)); lap=np.abs(2*lz-np.roll(lz,1,ax)-np.roll(lz,-1,ax)); dn=1-(n*np.roll(n,1,ax)).sum(2); di=(i!=np.roll(i,1,ax))
        e=np.maximum(e,np.clip((lap-.012*umb)/.03,0,1)); e=np.maximum(e,np.clip((dn-.35*umb)/.5,0,1)*.6); e=np.maximum(e,di*np.clip(lap/.004,0,1)*.7)
    return e
def desp(im,amp,sc,seed):
    H,W=im.shape[:2]; r=np.random.default_rng(seed); f=lambda:cv2.resize(r.normal(size=(H//sc+2,W//sc+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*amp
    y,x=np.mgrid[0:H,0:W].astype(np.float32); return cv2.remap(im,x+f(),y+f(),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def fbm(H,W,b,seed,o=5):
    r=np.random.default_rng(seed); a=np.zeros((H,W),np.float32); t=0
    for k in range(o):
        c=max(2,int(b/2**k)); a+=cv2.resize(r.random((H//c+3,W//c+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)/2**k*1.; t+=1/2**k
    return a/t
def zona(W,H,L,b=14):
    m=np.zeros((H,W),np.float32)
    for x0,y0,x1,y1 in L: m[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=1
    return cv2.GaussianBlur(m,(0,0),b)[...,None]
DET=[(.822,.17,1,.56),(.603,.395,.665,.55),(.14,.585,.25,.66)]
def luces(x,k):
    H,W=x.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    for cx,cy,r,f,ab in((.538,.385,.085,1,1),(.651,.385,.085,1,1),(.7635,.385,.085,1,1),(.227,.59,.07,1.1,0),(.806,.385,.07,1,0)):
        d=np.hypot(xx-cx*W,yy-cy*H)/W; g=np.exp(-(d/r)**2*2.2)*.55+np.exp(-(d/(r*.18))**2)*.75
        if ab: g=g*np.where(yy>cy*H-4,1,.25)
        x=1-(1-x.clip(0,1))*(1-np.clip(g*k*f,0,.95)[...,None]*np.array([1,.78,.42]))
    return x
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hexa=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def cielo(img,D,cols,nube,sombra,seed=5):
    H,W=D['z'].shape; q=D['id'][(D['z']>19)&(D['z']<400)]; sky=D['id']==np.bincount(q.astype(int)).argmax(); ys,xs=np.where(sky); y0,y1=ys.min(),ys.max(); y=np.mgrid[0:H,0:W][0].astype(np.float32); t=np.clip((y-y0)/(y1-y0),0,1)
    g=np.zeros((H,W,3),np.float32); st=np.linspace(0,1,len(cols)); 
    for c in range(3): g[...,c]=np.interp(t,st,[q[c] for q in cols])
    f=fbm(H,W,150,seed); n=ss(.5,.56,f+.12*np.sin(t*9)-.03); m=ss(.56,.66,f+.12*np.sin(t*9)-.03)
    g=g*(1-n[...,None]*.85)+sombra*n[...,None]*.85; g=g*(1-m[...,None]*.9)+nube*m[...,None]*.9
    a=cv2.GaussianBlur(sky.astype(np.float32),(0,0),.8)[...,None]; return img*(1-a)+g*a
def brillo(img,rgb,u,s,k,c):
    b=np.clip(rgb.mean(2)-u,0,3); o=np.zeros_like(b)
    q=cv2.resize(b,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)
    for w in s: o+=cv2.resize(cv2.GaussianBlur(q,(0,0),w/4),(b.shape[1],b.shape[0]))
    return 1-(1-img)*(1-np.clip(o[...,None]*k*c,0,.95))
def anime(p,out):
    D=load(p); rgb,al=D['rgb'],D['al']; L=(rgb.mean(2)/(al.mean(2)+.03)); L=cv2.bilateralFilter(L.clip(0,6),9,.5,7)
    med=np.median(L); l=L/med
    b=ss(.42,.55,l)*.34+ss(1.0,1.18,l)*.33+ss(2.3,2.7,l)*.33       # tres tonos, bordes nítidos
    b=.72*b+.28*np.clip(l/3,0,1)
    A=s2(al); hsv=cv2.cvtColor(A.clip(0,1),cv2.COLOR_RGB2HSV); hsv[...,1]=np.clip(hsv[...,1]*1.08,0,1); A=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB)
    sh=np.array([.46,.36,.55]); mi=np.array([.86,.74,.72]); hi=np.array([1.22,1.08,.88]); t=b[...,None]
    tint=np.where(t<.5,sh+(mi-sh)*t*2,mi+(hi-mi)*(t*2-1)); x=(A*tint+.035*np.array([.6,.4,1])).clip(0,1.3)
    em=ss(2.2,4,rgb.max(2))[...,None]*(D['z']<14)[...,None]*(al.mean(2)<.9)[...,None]; x=x*(1-.0*em)+0*em
    lam=(rgb.min(2)>1.0)&(D['z']<14); x=np.where(lam[...,None],np.array([1,.93,.72]),x)
    zo=zona(x.shape[1],x.shape[0],DET); x=x*zo+kuwa(x.astype(np.float32),5)*(1-zo); x=.8*x+.2*(x*(.94+.12*fbm(*x.shape[:2],26,2)[...,None]))
    x=cielo(x,D,[hexa('#7f86d8'),hexa('#c79ad8'),hexa('#ffb59a'),hexa('#ffd98a')],hexa('#fff0cf'),hexa('#f0a0a8'))
    e=lineas(D,1.1); e=cv2.GaussianBlur(e,(0,0),.75)*1.5; e=np.clip(e,0,1)*np.clip(1.25-D['z']/14,.25,1); e[D['z']>14.5]*=.2
    x=x*(1-.72*e[...,None])+hexa('#4a2230')*(.72*e[...,None])
    # rayos de sol
    H,W=e.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); ra=np.zeros((H,W),np.float32)
    for k,(x0,w) in enumerate(((.03,.03),(.085,.022),(.135,.025))): 
        d=(xx/W-x0)-(yy/H-.32)*.95; ra+=ss(w,w*.35,np.abs(d))*ss(.22,.4,yy/H)*ss(.95,.45,yy/H)
    x=1-(1-x.clip(0,1))*(1-cv2.GaussianBlur(ra,(0,0),7)[...,None]*.16*np.array([1,.82,.5]))
    x=brillo(x,rgb,1.6,(14,50,130),.16,np.array([1,.74,.42])); x=luces(x,.62); save(x,out)
def papel(p,out):
    D=load(p); rgb,al=D['rgb'],D['al']; H,W=D['z'].shape; pap=hexa('#f7edd8')
    L=rgb.mean(2)/(al.mean(2)+.03); L=cv2.bilateralFilter(L.clip(0,6),11,.6,9); l=L/np.median(L); l=desp(l.astype(np.float32),2.2,26,4)
    A=s2(al).clip(0,1); hsv=cv2.cvtColor(A.astype(np.float32),cv2.COLOR_RGB2HSV); hsv[...,1]*=.95; hsv[...,2]=np.clip(hsv[...,2]*.92+.18,0,1); A=cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB); zo=zona(W,H,DET); A=A*zo+kuwa(desp(A,1.6,30,9),7)*(1-zo)
    b=ss(.45,.6,l)*.5+ss(1.2,1.5,l)*.5; t=b[...,None]; tint=np.array([.74,.66,.70])*(1-t)+np.array([1.1,1.06,.98])*t; x=(A*tint)
    x=cielo(x,D,[hexa('#a9a9cf'),hexa('#e0b3b8'),hexa('#f6c79c'),hexa('#fbe2ac')],hexa('#fdf3dc'),hexa('#eec3ae'),8)
    # acuarela: pigmento irregular y bordes más oscuros
    g=fbm(H,W,90,11); x=x*(.86+.28*g[...,None]); eb=lineas(D,1); wet=cv2.GaussianBlur(eb,(0,0),5); x=x*(1-.16*np.clip(wet*2,0,1)[...,None]); x=x+(pap-x)*.12
    # achurado en las sombras
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); ng=fbm(H,W,40,3)*5
    h1=ss(.35,.8,np.sin((xx+yy)*.62+ng)); h2=ss(.35,.8,np.sin((xx-yy)*.62+ng)); in_=D['z']<14
    x=x*(1-(.17*h1*ss(.75,.5,l)*in_)[...,None]*(1-hexa('#5a3a34'))); x=x*(1-(.15*h2*ss(.42,.3,l)*in_)[...,None]*(1-hexa('#5a3a34')))
    # tinta con pulso
    e=cv2.dilate(eb,np.ones((2,2)))*np.clip(1.2-D['z']/16,.35,1); e1=desp(e,1.5,34,21); e2=desp(e,2.0,46,33); e=np.clip(np.maximum(e1,.55*e2)*1.15,0,1); e=cv2.GaussianBlur(e,(0,0),.7)*(.7+.5*fbm(H,W,18,7)); e=np.clip(e*1.3,0,1)[...,None]*.9*(1-.12*zo)
    x=x*(1-e)+hexa('#3a241f')*e
    lam=np.clip(rgb.min(2)-1,0,1)*in_; x=luces(brillo(x,rgb,1.8,(18,60),.10,np.array([1,.82,.5])),.5)
    # borde de papel sin pintar y grano
    d=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy)); m=ss(26,44,d+42*(fbm(H,W,120,17)-.5)+14*(fbm(H,W,14,19)-.5))[...,None]; ed=ss(70,44,d+42*(fbm(H,W,120,17)-.5))[...,None]*m; x=x*(1-.13*ed); x=pap*(1-m)+x*m
    gr=np.random.default_rng(1).normal(size=(H,W)).astype(np.float32); gr=cv2.GaussianBlur(gr,(0,0),1.3); gr=gr-np.roll(gr,(1,1),(0,1)); x=x*(1+.16*gr[...,None]); save(x,out)
def save(x,out):
    x=cv2.resize((np.clip(x,0,1)*255).astype(np.uint8),(1600,900),interpolation=cv2.INTER_AREA); cv2.imwrite(out,x[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,93])
if __name__=='__main__':
    if '2' in sys.argv[1]: anime('/tmp/caf/out/e2.exr','/tmp/caf/out/f2.jpg')
    if '4' in sys.argv[1]: papel('/tmp/caf/out/e4.exr','/tmp/caf/out/f4.jpg')
