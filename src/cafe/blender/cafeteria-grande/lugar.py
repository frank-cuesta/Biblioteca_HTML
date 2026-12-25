# ---------- la cafetería: techo miel, piso de arcilla, vitrina, mimbre, muro verde ----------
def tono(h,k): c=lin(h); return '#%02x%02x%02x'%tuple(int(max(0,min(1,v*k))**(1/2.2)*255) for v in c[:3])
YF=Y0; dx0,dx1=-.53,.43; ZE=4.35
muro=mat('muro','#e2cfac',.9,kind='plaster'); yute=mat('yute','#b4905f',.95,kind='fabric'); conc=mat('muroconc','#85817a',.85,kind='plaster'); neg=mat('nmate','#17130f',.55)
wn=lambda ax='wood':mat('clara'+ax,'#a56a36',.45,kind=ax,coat=.15); wt=lambda ax='wood':mat('tostada'+ax,'#7c5434',.5,kind=ax,coat=.1)
# piso de baldosa de arcilla, trabada
f=0; y=Y0
while y<Y1-.001:
    x=X0-(f%2)*.2
    while x<X1:
        a,b=max(x,X0),min(x+.4,X1); 
        if b-a>.02: q=random.randint(0,6); box((b-a-.012,.2-.012,.03),((a+b)/2,y+.1,-.015),mat('piso%d'%q,tono(['#8f3f26','#983f24','#86381f'][q%3],.82+.07*q),.42,kind='plaster',coat=.2),0)
        x+=.4
    y+=.2; f+=1
box((7.4,8.4,.05),(0,2.5,-.029),mat('junta','#3a2a22',1),0)
# ---------- techo inclinado sobre el salón y plano sobre el altillo ----------
def zt(x): return 3.6+(min(x,3.5)+3.5)*1.6/7
AT=math.atan(1.6/7); XF=9.2
def quita(o,cs):
    """resta: abre huecos en una pared"""
    for c in cs:
        c.name='corta'; c.hide_render=True; m_=o.modifiers.new('q','BOOLEAN'); m_.operation='DIFFERENCE'; m_.solver='EXACT'; m_.object=c
    return o
def prisma(pts,a,b,m,eje='y'):
    """polígono (u,z) extruido entre a y b sobre el eje dado"""
    bm=bmesh.new(); f=lambda u,z,t:(u,t,z) if eje=='y' else (t,u,z)
    v0=[bm.verts.new(f(u,z,a)) for u,z in pts]; v1=[bm.verts.new(f(u,z,b)) for u,z in pts]; n=len(pts); bm.faces.new(v0); bm.faces.new(v1[::-1])
    for k in range(n): bm.faces.new((v0[k],v1[k],v1[(k+1)%n],v0[(k+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); return obj('c',me,m,smooth=False)
x=X0; i=0
while x<XF-.001:
    y=Y0-random.random()*2; inc=x<3.5
    while y<Y1:
        L=random.uniform(2,3.2); a,b=max(y,Y0),min(y+L,Y1); q=random.randint(0,5)
        if b-a>.02: box((.1145/math.cos(AT) if inc else .112,b-a-.004,.02),(x+.0583,(a+b)/2,zt(x+.0583)+.012),mat('cielo%d'%q,tono('#b06c2a',.8+.09*q),.36,kind='wood',coat=.35),0,(0,-AT if inc else 0,0))
        y+=L
    x+=.11667
box((7.3/math.cos(AT),8.3,.12),(-.1,2.62,zt(-.1)+.1),neg,0,(0,-AT,0)); box((5.9,8.3,.12),(6.42,2.62,5.31),neg,0)
for y in (.2,2.9,5.45): box((7.0/math.cos(AT),.1,.17),(0,y,zt(0)-.075),wt('woodx'),.01,(0,-AT,0)); box((5.7,.1,.17),(6.35,y,5.13),wt('woodx'),.01)
# ---------- paredes del salón ----------
wy0,wy1,wz0,wz1=2.5,5.5,.9,2.8; py0,py1=1.35,2.25   # ventana y puerta al patio
yute2=mat('yutealto','#c2a071',.95,kind='fabric')
prisma([(-3.5,0),(3.5,0),(3.5,5.2),(-3.5,3.6)],Y1,Y1+.12,yute)
for a,b,c,d in ((Y0-.12,py0,0,3.62),(py0,py1,2.3,3.62),(py1,wy0,0,3.62),(wy1,Y1+.12,0,3.62),(wy0,wy1,0,wz0),(wy0,wy1,wz1,3.62)): box((.12,b-a,d-c),(X0-.06,(a+b)/2,(c+d)/2),muro,0)
ay0,ay1=1.42,2.42; am_=(ay0+ay1)/2
def huecoA(x0,x1): return [box((x1-x0,ay1-ay0,1.75),((x0+x1)/2,am_,.875-.01),muro,0),cyl(.5,x1-x0,((x0+x1)/2,am_,1.745),muro,(0,math.pi/2,0),bv=0,n=64)]
quita(box((.14,4.6-Y0,2.6),(X1+.07,(Y0+4.6)/2,1.3),muro,0),huecoA(3.3,3.8)); box((.14,Y1-4.6,2.6),(X1+.07,(Y1+4.6)/2,1.3),conc,0)
# marco del arco
mo_=wn('woodz')
for s_ in(-1,1): box((.24,.06,1.76),(X1+.1,am_+s_*.52,.88),mo_,.008)
for k in range(14): a=math.pi*(k+.5)/14; box((.24,.122,.06),(X1+.1,am_+.525*math.cos(a),1.745+.525*math.sin(a)),mo_,.004,(a-math.pi/2,0,0))
for sx,a,b in ((X0+.012,Y0,py0),(X1-.012,Y0,ay0-.06)): box((.024,b-a,.11),(sx,(a+b)/2,.055),neg,.004)
# hoja de vidrio hacia el patio, abierta contra la pared de afuera
for y in (py0-.0,py1+.0): box((.18,.07,2.34),(X0-.05,y,1.17),neg,.008)
box((.18,py1-py0+.07,.07),(X0-.05,(py0+py1)/2,2.32),neg,.008)
hx=X0-.2; hy0=py0-.92
for y in (hy0+.05,hy0+.83): box((.05,.1,2.2),(hx,y,1.11),wt('woodz'),.006)
for z,h in ((2.15,.12),(1.0,.1),(.13,.22)): box((.05,.7,h),(hx,hy0+.44,z),wt('wood'),.006)
box((.03,.7,.7),(hx,hy0+.44,.6),wt('wood'),.004); box((.03,.03,1.1),(hx,hy0+.44,1.58),wt('woodz'),.004); box((.03,.7,.03),(hx,hy0+.44,1.58),wt('wood'),.004)
box((.5,.8,.014),(X0+.35,(py0+py1)/2,.007),mat('tapete','#3b3a30',1,kind='fabric'),.003)
# ventana grande de la izquierda, marco negro delgado
for y in (wy0,wy1): box((.16,.07,wz1-wz0+.07),(X0-.02,y,(wz0+wz1)/2),neg,.008)
for z in (wz0,wz1): box((.16,wy1-wy0+.07,.07),(X0-.02,(wy0+wy1)/2,z),neg,.008)
for k in range(1,4): box((.045,.035,wz1-wz0),(X0-.02,wy0+(wy1-wy0)*k/4,(wz0+wz1)/2),neg,.005)
box((.045,wy1-wy0,.035),(X0-.02,(wy0+wy1)/2,wz1-.55),neg,.005)
box((.34,wy1-wy0+.2,.05),(X0+.17,(wy0+wy1)/2,wz0+.03),wn(),.012)
# ---- pared de la calle ----
for a,b,c,d in ((X0-.12,-2.75,0,Z1),(-1.05,dx0,0,Z1),(dx1,.95,0,Z1),(2.65,X1+.12,0,Z1),(-2.75,-1.05,0,.8),(-2.75,-1.05,2.5,Z1),(.95,2.65,0,.8),(.95,2.65,2.5,Z1),(dx0,dx1,2.3,Z1)): box((b-a,.12,d-c),((a+b)/2,YF-.06,(c+d)/2),muro,0)
quita(prisma([(-3.62,Z1),(3.5,Z1),(3.5,5.2),(-3.62,3.6)],YF-.12,YF,muro),[cyl(.42,.5,(1.8,YF-.06,4.1),muro,(math.pi/2,0,0),bv=0,n=64)])
tor(.43,.035,(1.8,YF-.06,4.1),neg,(math.pi/2,0,0)); box((.84,.03,.03),(1.8,YF-.06,4.1),neg,.004); box((.03,.03,.84),(1.8,YF-.06,4.1),neg,.004)
for a,b in ((-2.75,-1.05),(.95,2.65)):
    m_=(a+b)/2; w=b-a
    for z in (.8,2.5): box((w+.08,.18,.07),(m_,YF-.06,z),neg,.008)
    for x in (a,b): box((.07,.18,1.75),(x,YF-.06,1.65),neg,.008)
    for k in (1,2): box((.035,.045,1.65),(a+w*k/3,YF-.06,1.65),neg,.005)
    box((w,.045,.035),(m_,YF-.06,2.1),neg,.005); box((w+.16,.3,.045),(m_,YF+.09,.83),wn('woodx'),.01)
mx_=(dx0+dx1)/2
for x in (dx0-.02,dx1+.02): box((.08,.2,2.34),(x,YF-.06,1.17),neg,.008)
box((1.1,.2,.08),(mx_,YF-.06,2.32),neg,.008)
# puerta de vidrio y madera (grupo que gira; bisagra a la izquierda)
pw=mat('ptamad','#7a3d1c',.42,kind='woodz',coat=.3); pb=mat('ptalat','#c08a3c',.3,1); yd=YF-.07; DB=(dx0+.025,yd,0)
for s_ in(-1,1): box((.12,.05,2.24),(mx_+s_*.395,yd,1.13),pw,.008)
for z,h in ((2.18,.14),(.95,.1),(.14,.24)): box((.68,.05,h),(mx_,yd,z),pw,.008)
box((.68,.025,.7),(mx_,yd,.58),pw,.004); box((.5,.045,.46),(mx_,yd,.58),pw,.02)
box((.03,.035,1.12),(mx_,yd,1.55),pw,.005)
for z in (1.38,1.76): box((.68,.035,.03),(mx_,yd,z),pw,.005)
for s_ in(-1,1): bar((mx_+.395,yd+s_*.03,1.02),(mx_+.395,yd+s_*.075,1.02),.01,pb); bar((mx_+.395,yd+s_*.075,1.16),(mx_+.395,yd+s_*.075,.88),.012,pb)
box((.9,.5,.014),(mx_,YF+.42,.007),mat('tapete','#3b3a30',1,kind='fabric'),.003)
bar((mx_-.3,YF+.0,2.44),(mx_-.3,YF+.12,2.44),.006,br); lathe([(.0,.07),(.018,.065),(.028,.03),(.042,0),(.038,0),(.02,.03),(0,.055)],(mx_-.3,YF+.12,2.35),br,24)
# ---------- el fondo: yute, ramas, repisas negras y el emblema ----------
box((7,.42,.42),(0,Y1-.21,Z1-.21),yute,0); box((7,.44,.05),(0,Y1-.215,Z1-.44),neg,.006)
rama=mat('rama','#6b5238',.95,kind='woodz'); random.seed(9)
def rm(p,r):
    for a,b in zip(p,p[1:]): bar(a,b,r,rama,24)
for x in (.0,1.1,2.36,3.44):
    y=Y1-.1; rm([(x,y,0),(x+.02,y-.01,.9),(x-.025,y,1.7),(x+.015,y-.01,2.35)],.036); rm([(x+.015,y-.01,2.33),(x+.03,y-.3,2.76)],.027)
sy=Y1-.15
def repisa(x0,x1,z0,z1,d=.28):
    xm=(x0+x1)/2; zm=(z0+z1)/2; w=x1-x0; h=z1-z0; yy=Y1-d/2-.005
    for z in(z0,z1): box((w,d,.03),(xm,yy,z),neg,.004); box((w+.004,.014,.034),(xm,Y1-d-.01,z),wn('woodx'),.003)
    for x in(x0,x1): box((.03,d,h),(x,yy,zm),neg,.004); box((.034,.014,h+.034),(x,Y1-d-.01,zm),wn('woodz'),.003)
    box((w,.012,h),(xm,Y1-.012,zm),neg,0); light('AREA',(xm,Y1-d*.6,z1-.03),5*w,'#ffc27a',w*.9,(0,0,0),.05)
R_=[(.06,.98,1.34,1.74),(.06,.98,1.9,2.36),(2.5,3.32,1.34,1.74),(2.5,3.32,1.86,2.3)]
for a in R_: repisa(*a)
BO=['#8a2220','#1f4a63','#1b1714','#1f5a3c','#c9b48a','#b5792c','#7a4a28']
def bolsa(x,y,z,c,s=1):
    w=.105*s; h=.2*s; box((w,.065*s,h),(x,y,z+h/2),mat('bolsa'+c,c,.5,coat=.15),.018); box((w*.98,.02,.03*s),(x,y,z+h+.008),mat('bolsa'+c,c,.5,coat=.15),.006); box((w*.62,.004,h*.4),(x,y-.034*s,z+h*.45),cr,.001); cyl(w*.17,.003,(x,y-.037*s,z+h*.48),mat('gran','#4a2412',.7),(math.pi/2,0,0),bv=0,n=20)
def taza(x,y,z,m=cr,s=1): lathe([(0,0),(.032,0),(.042,.03),(.044,.075),(.04,.075),(.036,.01),(0,.008)],(x,y,z),m,24,sc=s); tor(.019*s,.005*s,(x+.05*s,y,z+.04*s),m,(math.pi/2,0,0))
def frasco(x,y,z,c): cyl(.05,.13,(x,y,z+.067),mat('grano'+c,c,.6,kind='fabric'),bv=.012,n=30); cyl(.045,.03,(x,y,z+.15),wn(),bv=.006,n=30); box((.05,.004,.045),(x,y-.05,z+.07),cr,.001)
def fila(x0,x1,z,f,p):
    x=x0
    while x<=x1+1e-6: f(x,sy+random.uniform(-.015,.015),z); x+=p
fila(.15,.9,1.357,lambda x,y,z:bolsa(x,y,z,random.choice(BO)),.125)
fila(.16,.55,1.917,lambda x,y,z:frasco(x,y,z,random.choice(['#3a1a0c','#5a2c14','#7a4a22'])),.125); fila(.68,.9,1.917,lambda x,y,z:(taza(x,y,z),taza(x,y,z+.07)),.11)
fila(2.6,3.24,1.357,lambda x,y,z:(taza(x,y,z,mat('tz'+random.choice('ab'),random.choice(['#2f5b4c','#d8c9a8']),.4,coat=.3)),taza(x,y,z+.068)),.13)
fila(2.6,3.24,1.877,lambda x,y,z:bolsa(x,y,z,'#b5792c',1.05),.128); fila(.2,.9,2.385,lambda x,y,z:taza(x,y,z,cr,1.1),.14)
# emblema: taza con ramita, sin nombre
box((1.02,.03,1.5),(1.73,Y1-.02,1.92),mat('rosado','#a8644e',.85,kind='plaster'),.006); em=mat('emb','#231811',.5); ey=Y1-.05
blob([((1.73+x,ey,2.2+z),r,(1,.35,1)) for x,z,r in ((0,0,.13),(-.07,.05,.1),(.07,.05,.1),(0,-.06,.1))],em,.012,4); box((.36,.05,.06),(1.73,ey,2.31),em,.01); tor(.062,.017,(1.93,ey,2.24),em,(math.pi/2,0,0)); cyl(.21,.03,(1.73,ey,2.055),em,(0,0,0),bv=.008).scale=(1,.15,1)
vh=mat('emhoja','#2f6b34',.6)
for a in (-1.1,-.6,0,.6,1.1):
    p=V((1.73,ey,2.39)); d=V((math.sin(a),0,math.cos(a))); sph(.085,p+d*.12,vh,(.32,.18,1),(0,a,0))
# mueble de atrás
box((3.4,.38,.86),(1.72,Y1-.2,.43),wt('woodz'),.012); box((3.46,.42,.045),(1.72,Y1-.21,.885),neg,.008)
cyl(.05,.2,(.35,Y1-.24,1.0),mat('acero','#c9c4bc',.22,1)); [taza(.6+k*.12,Y1-.24,.91) for k in range(3)]; [frasco(2.75+k*.14,Y1-.22,.91,'#3a1a0c') for k in range(4)]
# puerta de la cocina (no se abre): ojo de buey con luz adentro
kx=-.46; km=mat('cocina','#2f5b4c',.5,kind='woodz',coat=.15)
box((.86,.1,2.16),(kx,Y1-.03,1.08),neg,.008); box((.7,.06,2.04),(kx,Y1-.075,1.03),km,.008); cyl(.17,.03,(kx,Y1-.105,1.6),br,(math.pi/2,0,0)); cyl(.135,.03,(kx,Y1-.112,1.6),mat('ojobuey','#ffdba0',1,emis=2.4),(math.pi/2,0,0),bv=0)
box((.62,.02,.24),(kx,Y1-.108,.2),mat('acero','#c9c4bc',.22,1),.004); box((.14,.02,.3),(kx+.24,Y1-.108,1.1),mat('acero','#c9c4bc',.22,1),.004)
# encima del alero: costales de café, frascos grandes y matas que cuelgan
for k,(x,h) in enumerate(((-2.9,.34),(-2.45,.28),(2.6,.36),(3.05,.3))): blob([((x,Y1-.22,3.27+h*.45),h*.62,(1,.75,.95)),((x,Y1-.22,3.27+h*.95),h*.2,(1.2,.9,.9))],mat('costal','#b08a5a',.95,kind='fabric'),.02,4); cyl(.07,.006,(x,Y1-.42,3.27+h*.5),mat('gran','#4a2412',.7),(math.pi/2,0,0),bv=0,n=20)
def enreda(x,y,z,n,L,dx=0,dy=0,s=1,m=None):
    """mata que cuelga: tallos con hojitas"""
    m=m or mat('hojaen','#3f8a34',.6); vs=[];fs=[]
    for k in range(n):
        px,py=x+random.uniform(-dx,dx),y+random.uniform(-dy,dy); l=L*random.uniform(.45,1); a=random.uniform(0,6.28); q=0
        while q<l:
            c=V((px+math.cos(a)*(.05+.06*q/l)+random.uniform(-.02,.02),py+math.sin(a)*(.05+.05*q/l)+random.uniform(-.02,.02),z+.05-q)); h=random.uniform(.035,.06)*s; b=random.uniform(0,6.28); u=V((math.cos(b),math.sin(b),-.5)).normalized(); w=u.cross(V((0,0,1))).normalized(); i=len(vs); vs+=[c[:],(c+u*h*.5+w*h*.42)[:],(c+u*h)[:],(c+u*h*.5-w*h*.42)[:]]; fs.append((i,i+1,i+2,i+3)); q+=.032*s
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); return obj('h',me,m,smooth=False)
for x in (-1.75,-.9,.6,1.9): cyl(.11,.16,(x,Y1-.2,3.34),mat('barro',P('barro'),.8),r2=.14,bv=.008,n=30); enreda(x,Y1-.26,3.42,16,.75,.1,.08)
# reloj de pared (las agujas las mueve el programa, con la hora de verdad)
cyl(.37,.05,(1.0,Y1-.03,4.02),neg,(math.pi/2,0,0),bv=.01,n=80); cyl(.335,.02,(1.0,Y1-.06,4.02),cr,(math.pi/2,0,0),bv=0,n=80)
for k in range(12): a=k*math.pi/6; L_=.07 if k%3==0 else .035; box((.014 if k%3==0 else .008,.006,L_),(1.0+math.sin(a)*(.31-L_/2),Y1-.073,4.02+math.cos(a)*(.31-L_/2)),neg,0,(0,a,0))
# ---------- mostrador ----------
bx0,bx1,by=-.35,X1,4.75; met=mat('acero','#c9c4bc',.22,1)
box((1.5,.56,1.0),(1.75,by+.08,.5),neg,.01); box((1.34,.02,.8),(1.75,by-.205,.52),wn('woodz'),.006)
for k in range(1,8): box((.006,.012,.8),(1.08+k*.1675,by-.214,.52),neg,0)
box((1.56,.68,.05),(1.75,by+.05,1.045),mat('tapa','#8a5a34',.3,kind='woodx',coat=.35),.012)
vid=mat('vidrio','#cfe3dc',.1); ld=mat('leds','#fff0d8',1,emis=5)
PB='#c98a44'
def bandeja(x,y,z,w=.3,d=.34): box((w,d,.008),(x,y,z+.004),cr,.003); [box((w/6,d/6,.002),(x-w/2+w/12+(k%6)*w/6,y-d/2+d/12+(k//6)*d/6,z+.0095),mat('cuad','#3a4658',.8),0) for k in range(36) if (k+k//6)%2]
def panecillo(x,y,z,r=.042,c=PB): sph(r,(x,y,z+r*.62),mat('pan'+c,c,.55,coat=.1),(1,1,.78))
def rollo(x,y,z,c='#cf9450',rz=0,L=.13):
    q=mat('rol'+c,c,.6); d=V((math.cos(rz),math.sin(rz),0)); 
    for k in range(5): t=(k/4-.5)*L; sph(.0215,V((x,y,z+.02))+d*t,q,(1.05,1.05,1))
def ponque(x,y,z,c): lathe([(0,0),(.022,0),(.031,.036),(0,.036)],(x,y,z),mat('cap','#e8d6b0',.8),14); sph(.03,(x,y,z+.045),mat('cr'+c,c,.6),(1,1,.75)); sph(.008,(x,y,z+.069),mat('cer','#a02432',.4))
def torta(x,y,z,r,c,c2): 
    vs=lathe([(0,0),(r,0),(r,.06),(r*.93,.075),(0,.075)],(x,y,z),mat('tor'+c,c,.7),30); cyl(r*.9,.006,(x,y,z+.078),mat('tc'+c2,c2,.5),bv=.002,n=30); [sph(.012,(x+r*.7*math.cos(a),y+r*.7*math.sin(a),z+.085),mat('cer','#a02432',.4)) for a in [k*.9 for k in range(7)]]
def vitrina(x0,x1,dulce):
    w=x1-x0; xm=(x0+x1)/2; y0,y1=by-.27,by+.33; ym=(y0+y1)/2; d=y1-y0
    box((w,d,.4),(xm,ym,.24),mat('acerom','#a89a8c',.35,1),.01); box((w-.02,d-.02,.06),(xm,ym,.03),neg,.004); box((w-.08,.01,.26),(xm,y0-.004,.24),wn('woodx'),.004)
    for x in(x0+.015,x1-.015):
        for y in(y0+.015,y1-.015): box((.03,.03,.9),(x,y,.89),neg,.004)
    box((w,d,.045),(xm,ym,1.345),neg,.008); box((w-.06,d-.06,.012),(xm,ym,.448),cr,.002)
    for z in(.72,.98): box((w-.05,d-.12,.008),(xm,ym,z),mat('entre','#b8cfc6',.15,coat=.3),.002)
    for x in(x0+.04,x1-.04): box((.012,.012,.84),(x,y0+.045,.89),ld,0)
    box((w-.08,.014,.012),(xm,y0+.05,1.316),ld,0)
    for z in(.7,.96,1.3): light('AREA',(xm,ym,z),4.2,'#ffe6c4',w*.85,(0,0,0),.35)
    box((w-.06,.004,.85),(xm,y0+.004,.89),vid,0); 
    for x in(x0+.004,x1-.004): box((.004,d-.06,.85),(x,ym,.89),vid,0)
    n=3 if w>1.1 else 2
    for iz,z in enumerate((.456,.725,.985)):
        for k in range(n):
            x=x0+(k+.5)*w/n; y=ym-.02; bandeja(x,y,z,w/n-.06,.4); z2=z+.01; t=(iz+k+dulce)%4
            if t==0: [panecillo(x+(a-1)*.092,y+(b-1)*.105,z2) for a in range(3) for b in range(3)]; [panecillo(x+(a-.5)*.092,y+(b-.5)*.105,z2+.055) for a in range(2) for b in range(2)]
            if t==1: [rollo(x+(j%2-.5)*.15,y-.14+(j//2)*.055,z2+0) for j in range(12)]; [rollo(x+(j%2-.5)*.13,y-.11+(j//2)*.055,z2+.036) for j in range(8)]
            if t==2: [ponque(x+(a-1.5)*.074,y+(b-1.5)*.085,z2,random.choice(['#fff0dc','#f0c8c0','#f2dca0'])) for a in range(4) for b in range(4)]
            if t==3: torta(x,y,z2,.13,'#b8793c' if k%2 else '#5a2c18','#f3e2c4' if k%2 else '#8a3a34')
vitrina(-.38,.98,0); vitrina(2.52,3.46,2)
# cafetera sobre la vitrina derecha y molino; florero y propinas en el mostrador
cx,cy=2.93,by+.1; zb=1.37
box((.6,.36,.3),(cx,cy,zb+.2),met,.05); box((.64,.4,.05),(cx,cy,zb+.03),neg,.015); box((.58,.34,.05),(cx,cy,zb+.365),neg,.02)
for dx in (-.16,.16): cyl(.035,.06,(cx+dx,cy-.2,zb+.15),br); bar((cx+dx,cy-.2,zb+.125),(cx+dx,cy-.36,zb+.12),.013,wt())
for dx in (-.2,-.08,.05,.18): taza(cx+dx,cy,zb+.39)
def cup(x,y,z,m=cr,s=1):
    lathe([(0,0),(.06,.004),(.085,.012),(.082,.017),(.05,.01),(0,.01)],(x,y,z),m,32,sc=s); lathe([(0,.012),(.028,.012),(.044,.07),(.041,.07),(.026,.018),(0,.018)],(x,y,z),m,32,sc=s); cyl(.038*s,.004,(x,y,z+.06*s),mat('tinto','#2a130a',.15),bv=0); tor(.018*s,.005*s,(x+.052*s,y,z+.042*s),m,(math.pi/2,0,0))
cup(1.42,by-.1,1.07); cup(2.2,by-.14,1.07)
def girasol(x,y,z,n=3,s=1):
    lathe([(0,0),(.035,0),(.04,.03),(.034,.1),(.026,.13),(.03,.15),(.026,.15),(.02,.12),(0,.02)],(x,y,z),mat('florero','#4f7484',.15,coat=.4),24,sc=s); am=mat('hojaflor','#e08a12',.7); ce=mat('centro','#3a1c0c',.9); tl=mat('hojatallo','#3f7030',.7)
    for k in range(n):
        a=k*2.3+x*3; q=V((x+.075*s*math.cos(a),y+.075*s*math.sin(a),z+(.25+.035*(k%2))*s)); bar((x,y,z+.12*s),q,.004*s,tl,8); nn=V((math.cos(a)*.7,math.sin(a)*.7,.75)).normalized(); u=nn.cross(V((0,0,1))).normalized(); w=nn.cross(u); vs=[];fs=[]
        for j in range(14):
            t=2*math.pi*j/14; d=u*math.cos(t)+w*math.sin(t); e=u*-math.sin(t)+w*math.cos(t); i=len(vs); vs+=[q+d*.012*s,q+d*.036*s+e*.011*s+nn*.004,q+d*.062*s+nn*(.002+.006*(j%2)),q+d*.036*s-e*.011*s+nn*.004]; fs.append((i,i+3,i+2,i+1))
        me=bpy.data.meshes.new('h'); me.from_pydata([v[:] for v in vs],[],fs); obj('h',me,am,smooth=False); sph(.02*s,q+nn*.003,ce,(1,1,.6),nn.to_track_quat('Z','Y').to_euler())
        for j in(0,1): b=a+1+j*2.4; c=V((x,y,z+.15*s)); d=V((math.cos(b),math.sin(b),.5))*.07*s; e=V((-math.sin(b),math.cos(b),0))*.02*s; me=bpy.data.meshes.new('h'); me.from_pydata([c[:],(c+d*.5+e)[:],(c+d)[:],(c+d*.5-e)[:]],[],[(0,3,2,1)]); obj('h',me,tl,smooth=False)
girasol(1.14,by-.1,1.07,3); 
# lámparas del mostrador: aros negros
def aros(x,y,z,e=16):
    bar((x,y,zt(x)),(x,y,z+.16),.005,neg,8); cyl(.05,.02,(x,y,z+.15),neg,bv=.004,n=24)
    for k in range(6): tor(.082,.007,(x,y,z+.125-k*.05),neg)
    for a in range(4): bar((x+.082*math.cos(a*1.57),y+.082*math.sin(a*1.57),z+.14),(x+.082*math.cos(a*1.57),y+.082*math.sin(a*1.57),z-.13),.004,neg,6)
    sph(.032,(x,y,z+.02),mat('bomb','#ffcf8a',1,emis=26),(1,1,1.5)); light('POINT',(x,y,z-.02),e,'#ffb565',.05)
for x in (.3,1.73,3.0): aros(x,by-.02,2.12)
# paneles de yute y lámparas de jaula
def jaula(x,y,z,e=20):
    zz=zt(x); tl_=(0,-AT if x<3.5 else 0,0); box((.72,.72,.07),(x,y,zz-.3),neg,.006); box((.67,.67,.012),(x,y,zz-.339),yute,.003)
    for a_ in(-.3,.3):
        for b_ in(-.3,.3): bar((x+a_,y+b_,zz-.27),(x+a_,y+b_,zt(x+a_)),.004,neg,5)
    bar((x,y,zz-.34),(x,y,z+.24),.005,neg,8); cyl(.022,.07,(x,y,z+.21),neg,bv=.004,n=20); A3=[(.035,.235),(.125,.05),(.07,-.075)]; c=[[(x+r*math.cos(k*math.pi/3),y+r*math.sin(k*math.pi/3),z+h) for k in range(6)] for r,h in A3]; jm=mat('jaula','#3a2c20',.4,1)
    for q in c:
        for a,b in zip(q,q[1:]+q[:1]): bar(a,b,.0042,jm,6)
    for a,b in zip(c,c[1:]):
        for k in range(6): bar(a[k],b[k],.0042,jm,6)
    lathe([(0,-.045),(.018,-.035),(.034,.01),(.03,.05),(.014,.1),(.012,.17),(0,.17)],(x,y,z),mat('bomb','#ffcf8a',1,emis=26),20); light('POINT',(x,y,z-.02),e,'#ffb565',.05)
JAU=[(-2.35,.4),(-2.35,3.6),(-.05,.75),(-.05,2.9),(1.95,1.5),(1.95,3.35)]
for x,y in JAU: jaula(x,y,2.32)
# ---------- muro verde, luces y pared de llaveros ----------
gy0,gy1=2.5,4.6; ZV=2.56; box((.03,gy1-gy0,ZV),(X1-.015,(gy0+gy1)/2,ZV/2),mat('murover','#16300f',1),0)
random.seed(4); ny0=2.55; cw,ch=.41,.41
HV=[mat('hojav%d'%k,c,.6) for k,c in enumerate(('#2f7a1c','#3f9426','#256316','#5aa82e'))]
for m_ in range(4):
    vs=[];fs=[]
    for k in range(560):
        y=random.uniform(gy0+.02,gy1-.02); z=random.uniform(.02,ZV-.02)
        if ny0-.02<y<ny0+5*cw+.02 and 1.3<z<1.3+3*ch: continue
        if gy0+.1<y<4.3 and z<.7: continue
        s=random.uniform(.045,.08); a=random.uniform(0,6.28); n=V((-1,random.uniform(-.55,.55),random.uniform(-.2,.8))).normalized(); u=n.cross(V((0,math.cos(a),math.sin(a)))).normalized(); w=n.cross(u); c=V((X1-.035-random.random()*.05,y,z)); i=len(vs); vs+=[(c-u*s)[:],(c+w*s*.5+n*s*.18)[:],(c+u*s)[:],(c-w*s*.5+n*s*.18)[:]]; fs+=[(i,i+2,i+1),(i,i+3,i+2)]
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); obj('h',me,HV[m_],smooth=False)
lu=mat('lucecita','#ffdc9a',1,emis=9)
def guirnalda(P_,m,r_=.014,cada=2,cable=True):
    for a,b in zip(P_,P_[1:]):
        if cable: bar(a,b,.0025,neg,5)
    for p in P_[1::cada]: sph(r_,p,m)
guirnalda([(X1-.11,gy0+.05+(gy1-gy0-.1)*k/18,2.54-.07*math.sin(math.pi*((k*3/18)%1))) for k in range(19)],lu)
guirnalda([(3.4,Y0+.1+(Y1-Y0-.2)*k/60,3.62-.1*math.sin(math.pi*((k*6/60)%1))) for k in range(61)],lu)
for y in (3.0,4.2): light('POINT',(X1-.35,y,2.6),4,'#ffcf8a',.2)
LL='/home/claude/biblioteca_html/llaveros/'; todos=sorted(f for f in os.listdir(LL) if f.endswith('.webp')); sel=[31,32,16,30,65,2,67,57,38,70,11,69,54,40,5]
def img(path):
    m=bpy.data.materials.new('img'); return m
def plano(w,h,loc,rot,m):
    me=bpy.data.meshes.new('p'); me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]); return obj('p',me,m,loc,rot,False)
box((.03,cw*5+.08,ch*3+.06),(X1-.045,ny0+cw*2.5,1.32+ch*1.5),wn('woodz'),.004); k=0
for z in range(4): box((.17,cw*5+.05,.03),(X1-.13,ny0+cw*2.5,1.32+ch*z),neg,.004); box((.014,cw*5+.054,.034),(X1-.22,ny0+cw*2.5,1.32+ch*z),wn('wood'),.003)
for y in range(6): box((.17,.03,ch*3),(X1-.13,ny0+cw*y,1.32+ch*1.5),neg,.004); box((.014,.034,ch*3),(X1-.22,ny0+cw*y,1.32+ch*1.5),wn('woodz'),.003)
for r in range(3):
    for c in range(5):
        y=ny0+cw*(c+.5); z=1.32+ch*(2.5-r); light('AREA',(X1-.13,y,z+ch/2-.025),1.1,'#ffd09a',.27,(0,0,0),.06)
        if (r,c)!=(2,0) and (r,c)!=(1,4): plano(.33,.33,(X1-.13,y,z-.01),(0,0,-math.pi/2),img(''))
# aparador y tocadiscos
ax=X1-.27; ay=3.42
box((.46,1.74,.62),(ax,ay,.47),wt('wood'),.012); box((.48,1.78,.03),(ax,ay,.79),neg,.006)
for dy in (-.75,.75):
    for dx in (-.17,.17): cyl(.018,.17,(ax+dx,ay+dy,.085),neg)
for k in range(3): box((.02,.53,.5),(ax-.235,ay-.57+k*.57,.46),wn('wood'),.008); sph(.014,(ax-.255,ay-.57+k*.57+.2,.47),neg)
tz=.805; ty=ay+.35
box((.4,.52,.1),(ax,ty,tz+.05),wt('wood'),.02); cyl(.17,.02,(ax,ty-.04,tz+.115),met); cyl(.155,.008,(ax,ty-.04,tz+.13),mat('vinilo','#0c0a0c',.2),n=64); cyl(.05,.01,(ax,ty-.04,tz+.131),mat('et','#b5443a',.5))
for r in (.08,.1,.12,.14): tor(r,.0012,(ax,ty-.04,tz+.135),met)
bar((ax-.13,ty+.2,tz+.17),(ax-.09,ty+.03,tz+.145),.006,br); cyl(.02,.07,(ax-.13,ty+.2,tz+.13),br)
hp=[(.018,0),(.02,.1),(.028,.2),(.05,.3),(.1,.38),(.19,.44),(.215,.45),(.21,.455),(.095,.392),(.045,.31),(.022,.2),(.013,0)]
bar((ax+.12,ty+.2,tz+.1),(ax+.12,ty+.2,tz+.32),.014,br); lathe(hp,(ax+.12,ty+.2,tz+.3),br,48,rot=(math.radians(18),math.radians(-52),0))
random.seed(6)
for k in range(13): c=random.choice(['#8a2a2a','#1f4a5a','#c98a2a','#2a4a2a','#d8c8a0','#5a2a4a']); box((.3,.022,.3),(ax+.02,ay-.75+k*.033,tz+.16),mat('lp'+c,c,.6),.002,(math.radians(-6),0,0))
box((.34,.03,.34),(ax,ay-.27,tz+.17),wt('wood'),.006)
# ---------- mesas de listones, sillas de mimbre ----------
lz=.745; TB=['#8a7560','#5e4a3c','#a08a70','#6e5f55','#94704e']
def mesa2(x,y,rz=0,w=.82):
    n0=len(COL.objects); e=bpy.data.objects.new('m',None); COL.objects.link(e); q=[]
    for k in range(6): c=TB[(k*2+int(abs(x*7)))%5]; q.append(box((w/6-.003,w,.03),(-w/2+(k+.5)*w/6,0,lz-.015),mat('tab'+c,c,.55,kind='wood'),.003))
    q.append(box((w+.012,w+.012,.02),(0,0,lz-.03),neg,.004)); 
    for s in(-1,1): q+= [bar((s*.3,-.3,.02),(s*.3,.3,lz-.04),.016,neg),bar((s*.3,.3,.02),(s*.3,-.3,lz-.04),.016,neg),bar((s*.3,-.33,.018),(s*.3,.33,.018),.016,neg)]
    q.append(bar((-.3,0,lz/2),(.3,0,lz/2),.012,neg))
    for o in q: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rz)
def silla(x,y,rz):
    """mirando hacia -y con rz=0"""
    e=bpy.data.objects.new('s',None); COL.objects.link(e); mb=mat('mimbre','#b98d50',.75,kind='mimbre'); mp=mat('patas','#a87a44',.6,kind='woodz'); vs=[];fs=[]; n=22; m=7
    for i in range(n+1):
        a=math.radians(-128+256*i/n); b=abs(a)/math.radians(128); top=.98-.3*max(0,(b-.32)/.68)**1.15; 
        for j in range(m+1):
            t=j/m; z=.36+(top-.36)*t; r=.262+.055*t+.03*t*t; X=r*1.02*math.sin(a); Y=r*math.cos(a)*1.0+.0+.04*t*(math.cos(a)>0)*math.cos(a); vs.append((X,Y,z))
    for i in range(n):
        for j in range(m): b=i*(m+1)+j; fs.append((b,b+m+1,b+m+2,b+1))
    me=bpy.data.meshes.new('w'); me.from_pydata(vs,[],fs); o=obj('w',me,mb); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.032; s.offset=1; o.parent=e
    bd=[V(vs[i*(m+1)+m]) for i in range(n+1)]; bd=[p+V((p.x*.05,p.y*.05,.002)) for p in bd]
    for a,b in zip(bd,bd[1:]): bar(a,b,.022,mb,10).parent=e
    for p in (bd[0],bd[-1]): bar(p,(p.x*1.0,p.y-.005,.37),.022,mb,10).parent=e; sph(.022,p,mb).parent=e
    q=[cyl(.27,.09,(0,-.0,.4),mb,bv=.02,n=40),box((.46,.3,.09),(0,-.12,.4),mb,.03),box((.44,.44,.06),(0,-.03,.465),mat('coj','#d6c39c',.95,kind='fabric'),.028)]
    for a,b in((-.2,-.22),(.2,-.22),(-.2,.17),(.2,.17)): q.append(bar((a,b,.38),(a*1.12,b*1.15,0),.021,mp,12,r2=.016))
    for o in q: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rz)
def servilletero(x,y,rz=0): box((.11,.05,.02),(x,y,lz+.01),wt('wood'),.006,(0,0,rz)); [box((.1,.008,.085),(x+s*.024*-math.sin(rz),y+s*.024*math.cos(rz),lz+.055),wt('wood'),.012,(0,0,rz)) for s in(-1,1)]; box((.095,.03,.09),(x,y,lz+.065),cr,.004,(0,0,rz))
def individual(x,y,rz=0): box((.42,.28,.004),(x,y,lz+.002),mat('indiv','#a8873e',.9,kind='mimbre'),0,(0,0,rz))
mx,my=-2.45,3.75
mesa2(mx,my); silla(mx+.02,my+.8,.1); silla(mx-.02,my-.82,math.pi-.2); girasol(mx+.28,my+.24,lz,3); cup(mx+.24,my-.24,lz,s=1.1); servilletero(mx+.3,my+.02,1.3)
mesa2(-2.5,-.0); silla(-2.5,.78,.12); silla(-2.48,-.8,math.pi+.15); individual(-2.5,-.15); girasol(-2.62,.15,lz,3); cup(-2.42,-.15,lz); box((.17,.23,.03),(-2.3,.17,lz+.017),mat('lomoaz','#1f3a5a',.65),.004,(0,0,.5)); servilletero(-2.78,.05,1.4)
mesa2(1.35,1.6,.0); silla(1.35,2.42,-.1); silla(1.32,.78,math.pi-.12); individual(1.35,1.45); girasol(1.3,1.72,lz,4); servilletero(1.55,1.7,.3)
#__GATO__
#__PIANO__
def cuadro(x,z,w,h,c1,c2):
    box((w,.04,h),(x,Y1-.02,z),neg,.006); box((w-.05,.02,h-.05),(x,Y1-.045,z),mat('q'+c1,c1,.8),0); cyl(min(w,h)*.22,.01,(x,Y1-.058,z+.02),mat('q'+c2,c2,.8),(math.pi/2,0,0),bv=0)
cuadro(-2.95,1.85,.42,.55,'#26424a','#e0a850'); cuadro(-2.35,2.0,.5,.65,'#8a3a28','#f0d8a8'); cuadro(-1.72,1.82,.42,.5,'#d9c49a','#31544a'); cuadro(-1.2,2.25,.4,.4,'#2f5b3a','#e0902c')
#__PLANTA__
planta(-3.12,5.35,0,1.15,20); planta(-.76,4.55,0,.8,13); planta(X0+.18,2.75,wz0+.055,.45,12); planta(X0+.18,5.2,wz0+.055,.4,12)
# librero
random.seed(21); ly0,ly1,lx=-1.3,1.35,X1-.19; lm_=neg
box((.02,ly1-ly0,2.35),(X1-.02,(ly0+ly1)/2,1.2),wt('woodz'),.004)
for y in (ly0,ly0+(ly1-ly0)/3,ly0+2*(ly1-ly0)/3,ly1): box((.34,.04,2.4),(lx,y,1.2),neg,.005)
for z in (.06,.5,.94,1.38,1.82,2.38): box((.33,ly1-ly0,.04),(lx,(ly0+ly1)/2,z),wn('wood'),.006)
LC=['#7a2f28','#26424a','#b98a3a','#31544a','#d9c49a','#5a2a4a','#8a5230','#1f3a5a','#a4492e','#4a5a3a','#c9b27a','#3a2a2a']
for z in (.085,.525,.965,1.405,1.845):
    for q in range(3):
        y=ly0+q*(ly1-ly0)/3+.05; fin=ly0+(q+1)*(ly1-ly0)/3-.05; hueco=random.random()<.4
        while y<fin-.03:
            if hueco and y>fin-.32: break
            w=random.uniform(.022,.05); h=random.uniform(.23,.36); p=random.uniform(.17,.23); c=random.choice(LC); box((p,w-.003,h),(lx-.02-(.23-p)/2+.03,y+w/2,z+h/2),mat('lomo'+c,c,.65),.003); 
            if random.random()<.5: box((.004,w-.002,.012),(lx-.02-(.23-p)/2+.03-p/2-.001,y+w/2,z+h*.8),br,0)
            y+=w
        if hueco:
            if random.random()<.5: planta(lx,fin-.15,z,.34,9)
            else:
                for j in range(3): box((.2,.24-.02*j,.035),(lx-.02,fin-.15,z+.018+j*.036),mat('lomo'+LC[j*3],LC[j*3],.65),.003,(0,0,.1*j))
for s in (-.2,.2): bar((X1-.95,.35+s,0),(X1-.42,.35+s,1.78),.018,wn('woodz'),12)
for k in range(1,6): t=k/6.2; bar((X1-.95+.53*t,.15,1.78*t),(X1-.95+.53*t,.55,1.78*t),.014,wn('wood'),10)
# perchero
bar((-.82,YF+.3,.03),(-.82,YF+.3,1.8),.02,neg); cyl(.17,.03,(-.82,YF+.3,.015),neg,bv=.01); sph(.03,(-.82,YF+.3,1.82),wn())
for k in range(4): a=k*math.pi/2+.4; bar((-.82,YF+.3,1.66),(-.82+.13*math.cos(a),YF+.3+.13*math.sin(a),1.74),.01,neg)
# ---------- la calle ----------
fach=mat('fach','#dccaa8',.9,kind='plaster'); verd=mat('fverde','#1f4032',.55,kind='woodx',coat=.15); yo_=YF-.12
ZE=5.75; FX0,FX1=-3.62,9.32
box((5.7,.12,2.6),(6.47,YF-.06,1.3),fach,0).name='fj'; FJ=bpy.data.objects['fj']; quita(FJ,[box((2.0,.5,1.35),(5.5,YF-.06,1.6),fach,0)])
FA=box((5.84,.12,2.7),(6.4,YF-.06,3.95),fach,0); quita(FA,[box((2.7,.5,1.2),(6.5,YF-.06,4.25),fach,0)])
prisma([(-3.62,3.44),(3.5,5.04),(3.5,ZE),(-3.62,ZE)],YF-.135,YF-.04,fach); box((5.82,.08,.5),(6.41,YF-.08,5.5),fach,0)
box((FX1-FX0+.24,.36,.13),((FX0+FX1)/2,YF-.1,ZE+.03),neg,.01); box((FX1-FX0+.1,.08,.08),((FX0+FX1)/2,yo_-.03,ZE-.32),wn('woodx'),.008)
box((FX1-FX0-.04,.1,.62),((FX0+FX1)/2,yo_-.05,3.12),verd,.01); [box((FX1-FX0+.06,.13,.04),((FX0+FX1)/2,yo_-.055,z),wn('woodx'),.006) for z in(2.8,3.44)]
# ventana del altillo con jardinera
for x in (5.15,7.85): box((.07,.18,1.27),(x,YF-.06,4.25),neg,.008)
for z in (3.65,4.85): box((2.77,.18,.07),(6.5,YF-.06,z),neg,.008)
for k in (1,2,3): box((.035,.045,1.2),(5.15+2.7*k/4,YF-.06,4.25),neg,.005)
box((2.7,.045,.035),(6.5,YF-.06,4.5),neg,.005)
box((2.5,.24,.2),(6.5,yo_-.13,3.6),wt('woodx'),.01)
# bloques de vidrio de la sala de juegos
BV_=['#ff7fb0','#6fd6e0','#ffd08a','#b79aff']; random.seed(12)
for a in range(10):
    for b in range(7): c=random.choice(BV_); box((.185,.09,.178),(4.6+(a+.5)*.2-.1+.0,YF-.06,.925+(b+.5)*.193),mat('bloque'+c,c,.15,emis=1.05,coat=.3),.018)
for z in (.9,2.3): box((2.1,.16,.05),(5.5,YF-.06,z),neg,.006)
for x in (4.48,6.52): box((.05,.16,1.42),(x,YF-.06,1.6),neg,.006)
# cartelera con bombillos
box((1.5,.08,1.3),(8.05,yo_-.03,1.62),neg,.012); box((1.3,.02,1.1),(8.05,yo_-.08,1.62),mat('cartel','#2a2350',.7),.004)
for a in range(3): cyl(.2-.055*a,.008,(7.78,yo_-.094-.003*a,1.72),mat('cart%d'%a,['#ff7fb0','#ffd08a','#2a2350'][a],.7),(math.pi/2,0,0),bv=0,n=40)
box((.36,.01,.09),(8.36,yo_-.095,1.85),mat('cart1','#ffd08a',.7),0); box((.26,.01,.05),(8.36,yo_-.095,1.7),mat('cart0','#ff7fb0',.7),0); box((.3,.01,.05),(8.36,yo_-.095,1.58),mat('cart3','#6fd6e0',.7),0)
for k in range(9):
    for z in (1.0,2.24): sph(.02,(7.37+k*.17,yo_-.085,z),mat('lucecita','#ffdc9a',1,emis=9))
cu=bpy.data.curves.new('letra','FONT'); cu.body='café'; cu.size=.46; cu.extrude=.022; cu.bevel_depth=.003; cu.align_x='CENTER'; cu.resolution_u=4
#__FUENTE__
to=bpy.data.objects.new('tx',cu); COL.objects.link(to); to.location=(mx_+.2,yo_-.12,2.985); to.rotation_euler=(math.pi/2,0,0); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(to.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(to,do_unlink=True); lt_=mat('letras','#f0dcae',.5); me.materials.clear(); obj('x',me,lt_,(mx_+.2,yo_-.12,2.985),(math.pi/2,0,0),False)
taza(mx_-.44,yo_-.18,3.0,lt_,2.6)
# zócalo de la fachada y toldos
for a,b in ((X0-.12,dx0-.06),(dx1+.06,FX1)): box((b-a,.05,.72),((a+b)/2,yo_-.02,.36),verd,.008); box((b-a,.09,.05),((a+b)/2,yo_-.035,.74),neg,.006)
t1,t2=mat('toldo1','#e9d9b6',.95,kind='fabric'),mat('toldo2','#2f6a4c',.95,kind='fabric'); al_=math.atan2(.34,.75); Lt=math.hypot(.34,.75)
for a,b in ((-2.95,-.85),(-.85+.12,.75-.12),(.75,2.85)):
    n=round((b-a)/.21); w=(b-a)/n
    for k in range(n): x=a+(k+.5)*w; m_=t1 if k%2 else t2; box((w,Lt,.012),(x,yo_-.05-.375,2.76-.17),m_,0,(al_,0,0)); box((w,.012,.13),(x,yo_-.05-.75,2.36),m_,.004); cyl(w/2,.012,(x,yo_-.05-.75,2.3),m_,(math.pi/2,0,0),bv=0,n=20)
# faroles de la entrada
for s in(-1,1):
    x=mx_+s*.68; bar((x,yo_,2.02),(x,yo_-.16,2.06),.011,neg); lathe([(0,0),(.04,0),(.06,.17),(0,.17)],(x,yo_-.17,1.83),mat('farol','#ffc46a',1,emis=6),6); lathe([(.075,0),(.02,.075),(0,.085)],(x,yo_-.17,2.0),neg,6); cyl(.046,.016,(x,yo_-.17,1.825),neg); light('POINT',(x,yo_-.3,1.9),9,'#ffb565',.06)
# andén, calle, materas, pizarra y vecinos
box((26,2.6,.1),(1.5,yo_-1.3,-.051),mat('anden','#8d8378',.9,kind='plaster'),0); box((26,.16,.12),(1.5,yo_-2.68,-.07),mat('bordillo','#a39a8e',.9),.01); box((34,8,.1),(1.5,yo_-6.7,-.16),mat('asfalto','#4a4448',.95,kind='plaster'),0)
for k in range(1,5): box((26,.012,.003),(1.5,yo_-k*.52,.0),mat('junta','#3a2a22',1),0)
for k in range(-17,22): box((.012,2.6,.003),(k*.65,yo_-1.3,.0),mat('junta','#3a2a22',1),0)
def matera(x,y,w=.95):
    box((w,.32,.4),(x,y,.2),wt('woodx'),.012); box((w-.05,.27,.02),(x,y,.4),mat('tierra','#2a1a10',1),0)
    for k in range(5): planta_h(x+(k-2)*w/5.4,y,.39,.55,9)
def planta_h(x,y,z,s,n):
    n0=len(COL.objects); planta(x,y,z-.27*s,s,n); 
    for o in list(COL.objects)[n0:]:
        if o.data.name.startswith('l'): bpy.data.objects.remove(o,do_unlink=True)
matera(-1.9,yo_-.24,1.5); matera(1.8,yo_-.24,1.5); matera(5.5,yo_-.24,1.8)
for k in range(7): planta_h(5.45+k*.35,yo_-.13,3.66,.4,8)
for s in(-1,1): planta(mx_+s*.78,yo_-.32,0,.8,14)
piz=mat('pizarra','#1c211e',.8); q=(1.35,yo_-1.05); 
for s in(-1,1): box((.5,.025,.85),(q[0],q[1]+s*.12,.44),wn('woodz'),.01,(s*.26,0,-.0)); 
box((.42,.012,.72),(q[0],q[1]-.139,.46),piz,.003,(-.26,0,0)); z0=.62
for k,(w,c) in enumerate(((.2,'#f0dcae'),(.28,'#e9e2d2'),(.24,'#e9e2d2'),(.16,'#e0902c'))): box((w,.004,.018),(q[0],q[1]-.147-(.62-k*.1-.46)*-.27,.7-k*.12),mat('tiza'+c,c,1),0,(-.26,0,0))
ve=mat('vecino','#b0654a',.9,kind='plaster'); box((6,.3,5.2),(12.4,YF-.0,2.6),ve,0); box((6.1,.45,.14),(12.4,YF-.06,5.25),mat('corni','#d8c4a0',.8),.01)
for x in(10.6,12.7): box((1.0,.1,1.5),(x,yo_-.05,1.7),mat('post','#2c4a5a',.6,kind='woodz'),.01); box((1.15,.16,.08),(x,yo_-.07,.92),mat('corni','#d8c4a0',.8),.01); box((.02,.12,1.5),(x,yo_-.055,1.7),neg,0)
# cielo y ciudad: a la izquierda y al otro lado de la calle
sky=bpy.data.materials.new('sky'); sky.use_nodes=True; nt=sky.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); o_=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o_.inputs[0]); e.inputs[0].default_value=lin('#e8906a'); e.inputs[1].default_value=2.4
so=box((.1,110,18),(X0-16,30,2),sky,0); so.visible_shadow=False
cm=mat('ciudad','#3a2230',1); random.seed(7)
for k in range(48):
    h=random.uniform(.6,2.6); o=box((1,random.uniform(.8,1.5),h),(X0-random.uniform(10,13),-4+k*.95,h/2-1.0),cm,0)
    for q in range(3): box((.05,.14,.18),(o.location.x+.52,o.location.y+random.uniform(-.3,.3),h-1.2-q*.35),mat('vent','#ffcf7a',1,emis=5),0)
for k in range(20):
    h=random.uniform(3.2,6.4); w=random.uniform(1.3,2); x=-16+k*2; y=YF-random.uniform(13,15); box((w,1,h),(x,y,h/2-1.0),cm,0)
    for q in range(5): box((.16,.05,.22),(x+random.uniform(-.5,.5),y+.52,h-1.5-q*.55),mat('vent','#ffcf7a',1,emis=5),0)
print('t lugar',time.time()-T0)
