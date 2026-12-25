# ---------- el patio ----------
PX0,PX1=-9.6,-3.62; random.seed(51)
f=0; y=Y0-.12
while y<Y1+.1:
    x=PX0-(f%3)*.23
    while x<PX1:
        w=.7; a,b=max(x,PX0),min(x+w,PX1); q=random.randint(0,6)
        if b-a>.03: box((b-a-.016,.45-.016,.03),((a+b)/2,y+.225,-.015),mat('pisop%d'%q,tono(['#9a8a74','#a39178','#8f8370'][q%3],.84+.06*q),.85,kind='plaster'),0)
        x+=w
    y+=.45; f+=1
box((6.0,8.4,.05),(-6.61,2.55,-.029),mat('juntap','#4a4a34',1),0)
mup=mat('muropat','#d8bd92',.9,kind='plaster'); lad=mat('ladrillo','#a55f42',.9,kind='plaster')
# muros: bajo al poniente, medio a la calle, alto de ladrillo al fondo
box((.2,8.5,1.02),(PX0-.1,2.55,.51),mup,0); box((.3,8.6,.07),(PX0-.1,2.55,1.05),wt('wood'),.012)
box((6.1,.16,1.95),(-6.67,Y0-.14,.975),mup,0); box((6.2,.26,.07),(-6.67,Y0-.14,1.98),wt('woodx'),.012)
box((6.1,.16,2.9),(-6.67,Y1+.14,1.45),mat('juntal','#7a5a48',1),0); fl=0; z=.0
while z<2.86:
    x=PX0-(fl%2)*.14
    while x<PX1:
        a,b=max(x,PX0),min(x+.28,PX1)
        if b-a>.03: q=random.randint(0,5); box((b-a-.012,.02,.088),((a+b)/2,Y1+.055,z+.05),mat('ladri%d'%q,tono('#a55f42',.72+.1*q),.9),0)
        x+=.28
    z+=.1; fl+=1
box((6.2,.3,.08),(-6.67,Y1+.14,2.92),wt('woodx'),.012)
enr=mat('hojaen','#3f8a34',.6)
for x in (-9.2,-8.0,-7.2,-4.3): enreda(x,Y1+.0,2.96,34,random.uniform(.7,1.5),.42,.04,1.25)
for k in range(9): enreda(-9.3+k*.66,Y0-.24,2.06,18,random.uniform(.35,.8),.34,.03,1.2); 
for k in range(9): enreda(-9.3+k*.66,Y0-.04,2.06,14,random.uniform(.3,.7),.34,.03,1.2)
enreda(PX1-.05,6.2,3.5,40,2.4,.03,.28,1.3); enreda(PX1-.05,-.9,3.5,40,2.2,.03,.4,1.3); enreda(PX1-.05,2.38,2.75,14,.8,.03,.1,1.2)
box((.5,8.3,.1),(-3.78,2.62,3.58),neg,.006,(0,-AT,0))
# árbol
tr=mat('tronco','#5f4530',.95,kind='woodz'); TX,TY=-8.75,5.75
blob([((TX,TY,-.02),(TX+.05,TY-.03,1.2),.17,.12),((TX+.05,TY-.03,1.2),(TX-.02,TY,2.3),.12,.1),((TX-.02,TY,2.2),(TX-.55,TY-.35,3.1),.08,.05),((TX-.02,TY,2.2),(TX+.55,TY-.25,3.15),.08,.05),((TX,TY,2.2),(TX+.05,TY+.35,3.2),.07,.05)]+[((TX,TY,.05),(TX+.34*math.cos(a),TY+.34*math.sin(a),-.02),.09,.05) for a in (0,1.3,2.7,4,5.2)],tr,.03,4)
CO=[(TX-.6,TY-.45,3.35,.8),(TX+.65,TY-.35,3.4,.85),(TX+.05,TY+.3,3.65,.85),(TX-.0,TY-.6,3.95,.75)]
blob([((x,y,z),r_*.72,(1,1,.7)) for x,y,z,r_ in CO],mat('hojacopa','#234f1c',1),.07,3)
random.seed(9)
for m_ in range(3):
    vs=[];fs=[]
    for k in range(620):
        x,y,z,r_=random.choice(CO); a=random.uniform(0,6.28); c_=random.uniform(-.75,1); s_=math.sqrt(1-c_*c_); n=V((s_*math.cos(a),s_*math.sin(a),c_)); c=V((x,y,z))+V((n.x*r_,n.y*r_,n.z*r_*.72))*random.uniform(.78,1.05); h=random.uniform(.07,.13); n=(n+V((random.uniform(-.6,.6),random.uniform(-.6,.6),random.uniform(-.2,.6)))).normalized(); u=n.cross(V((.3,.2,.9))).normalized(); w=n.cross(u); i=len(vs); vs+=[(c-u*h)[:],(c+w*h*.5)[:],(c+u*h)[:],(c-w*h*.5)[:]]; fs+=[(i,i+2,i+1),(i,i+3,i+2)]
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); obj('h',me,mat('hojat%d'%m_,['#3a7a26','#569a34','#2d6420'][m_],.7),smooth=False)
# hamaca entre el árbol y un poste
hA,hB=V((TX+.12,TY-.02,1.62)),V((-5.62,6.05,1.7)); box((.1,.1,2.1),(-5.6,6.08,1.05),wt('woodz'),.012); vs=[];n=26;m=8
def cat_(t): return hA.lerp(hB,t)+V((0,0,-.95*4*t*(1-t)*.98))
an_=(hB-hA).normalized().cross(V((0,0,1)))
for i in range(n+1):
    t=.17+.66*i/n; c=cat_(t); wd_=.5*math.sin(math.pi*min(1,max(0,(i/n)*.86+.07)))**.45
    for j in range(m+1): u=2*j/m-1; vs.append((c+an_*u*wd_+V((0,0,.2*u*u*wd_*1.6)))[:])
CH_=['#c8453a','#f0d8a8','#2f6a6a','#e8a23a']
for q in range(4):
    fs=[(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j) for i in range(n) for j in range(m) if [0,1,2,3,3,2,1,0][j]==q]; me=bpy.data.meshes.new('w'); me.from_pydata(vs,[],fs); o=obj('w',me,mat('hamaca'+CH_[q],CH_[q],.95,kind='fabric')); me.update(); sd=o.modifiers.new('s','SOLIDIFY'); sd.thickness=.012; sd.offset=0
for t_,A_ in ((.17,hA),(.83,hB)):
    i=0 if t_<.5 else n
    for j in range(0,m+1): bar(A_,vs[i*(m+1)+j],.005,cr,5)
# fuente
fx_,fy_=-6.75,2.55; pie=mat('piedra','#a59a88',.85,kind='plaster'); FU_=(fx_,fy_)
lathe([(0,0),(1.0,0),(1.0,.08),(.94,.1),(.94,.36),(1.0,.39),(1.0,.46),(.84,.46),(.84,.16),(0,.16)],(fx_,fy_,0),pie,64); lathe([(0,.1),(.16,.1),(.2,.2),(.1,.34),(.09,.62),(.16,.72),(.46,.84),(.48,.9),(.44,.9),(.14,.8),(0,.79)],(fx_,fy_,0),pie,56); lathe([(0,.78),(.05,.78),(.05,1.0),(.09,1.06),(.2,1.12),(.21,1.16),(.17,1.16),(.05,1.1),(0,1.1)],(fx_,fy_,0),pie,40)
for k in range(9): a=k*.7; L_=random.uniform(.05,.09); cyl(L_,.012,(fx_+.62*math.cos(a)*random.uniform(.8,1.1),fy_+.62*math.sin(a)*random.uniform(.8,1.1),.402),mat('hojanen','#3f7a3a',.5),bv=0,n=20)
# camas de siembra al poniente
def cama(y,l):
    for dy in(-l/2,l/2): box((.62,.05,.42),(-9.2,y+dy,.21),wt(),.006)
    for dx in(-.3,.3):
        for z in(.075,.21,.345): box((.04,l,.13),(-9.2+dx,y,z),wt('wood'),.006)
    box((.56,l-.05,.02),(-9.2,y,.36),mat('tierra','#2a1a10',1),0)
for y in (.95,2.25,3.55): cama(y,1.15)
random.seed(6)
for a in range(3):
    for b in range(5): planta_h(-9.36+a*.17,.52+b*.21,.35,.22+.05*random.random(),6)
for a in range(2):
    for b in range(3):
        x,y=-9.32+a*.24,1.9+b*.35; h=random.uniform(.55,.95); bar((x,y,.36),(x+.02,y,.36+h),.01,mat('hojatallo','#3f7030',.7),8); am=mat('hojaflor','#e08a12',.7); vs=[];fs=[]; nn=V((.75,random.uniform(-.3,.3),.35)).normalized(); u=nn.cross(V((0,0,1))).normalized(); w=nn.cross(u); q=V((x+.03,y,.36+h))
        for j in range(16):
            t=2*math.pi*j/16; d=u*math.cos(t)+w*math.sin(t); e_=u*-math.sin(t)+w*math.cos(t); i=len(vs); vs+=[(q+d*.025)[:],(q+d*.07+e_*.02)[:],(q+d*.12+nn*(.012*(j%2)))[:],(q+d*.07-e_*.02)[:]]; fs.append((i,i+3,i+2,i+1))
        me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); obj('h',me,am,smooth=False); sph(.045,q+nn*.004,mat('centro','#3a1c0c',.9),(1,1,.5),nn.to_track_quat('Z','Y').to_euler()); planta_h(x,y,.33,.34,6)
for a in range(3):
    for b in range(5): x,y=-9.36+a*.17,3.12+b*.21; planta_h(x,y,.34,.18,5); [sph(.02,(x+random.uniform(-.05,.05),y+random.uniform(-.05,.05),.46+random.random()*.05),mat('flor'+c,c,.7),(1,1,.7)) for c in random.sample(['#d8506a','#f3e2c4','#b07ad8','#f0b030'],2)]
lathe([(0,0),(.1,0),(.11,.2),(.09,.22),(.085,.2),(0,.02)],(-8.65,1.6,0),mat('regadera','#3f7f86',.35,coat=.3),30); bar((-8.57,1.6,.06),(-8.38,1.6,.24),.012,mat('regadera','#3f7f86',.35,coat=.3),10); tor(.075,.009,(-8.68,1.6,.24),mat('regadera','#3f7f86',.35,coat=.3),(math.pi/2,0,0))
# juego de rana
RX,RW,RD,RY0,RH,RS=-8.5,.8,.86,-.5,.74,.2; mr=wt('woodz'); rp=lambda u,v,h=0:V((RX-u,RY0+v,RH+u/RD*RS+h))
for s_ in(-1,1): prisma([(RX,RH-.24),(RX,RH+.03),(RX-RD,RH+RS+.03),(RX-RD,RH-.24)],RY0+s_*RW/2-.02,RY0+s_*RW/2+.02,mr)
box((.03,RW,.27),(RX,RY0,RH-.105),wn('wood'),.006); box((.03,RW,.95),(RX-RD,RY0,RH+.28),wn('woodz'),.006)
for a in(0,RD):
    for b in(-1,1): box((.06,.06,.62),(RX-a+(-.03 if a==0 else .03),RY0+b*(RW/2-.03),.31),mr,.006)
th_=math.atan(RS/RD); o=box((RD/math.cos(th_),RW-.04,.02),rp(RD/2,0,-.012),mat('rtabla','#a8602e',.45,kind='wood',coat=.25),0,(0,th_,0))
RHO=[(.16,-.2),(.16,.0),(.16,.2),(.44,-.25),(.44,.25),(.7,-.2),(.7,.0),(.7,.2)]
for u,v in RHO: cyl(.064,.004,rp(u,v,.001),mat('hoyo','#0b0706',1),(0,th_,0),bv=0,n=36); tor(.066,.008,rp(u,v,.003),br,(0,th_,0))
rv=mat('ranab','#4f8a45',.35,coat=.4); C_=rp(.44,0)
blob([((C_.x-.02,C_.y,C_.z+.06),.075,(1.15,1.05,.85)),((C_.x+.05,C_.y,C_.z+.1),.06,(1.05,1.15,.72))]+[((C_.x+.035,C_.y+s_*.045,C_.z+.15),.022) for s_ in(-1,1)]+[((C_.x-.05,C_.y+s_*.07,C_.z+.04),(C_.x+.03,C_.y+s_*.1,C_.z+.012),.03,.018) for s_ in(-1,1)]+[((C_.x+.05,C_.y+s_*.05,C_.z+.06),(C_.x+.09,C_.y+s_*.06,C_.z+.008),.018,.014) for s_ in(-1,1)],rv,.007,3)
for s_ in(-1,1): sph(.011,(C_.x+.052,C_.y+s_*.05,C_.z+.156),neg)
sph(.044,(C_.x+.083,C_.y,C_.z+.095),mat('hoyo','#0b0706',1),(.75,1.15,.72)); tor(.046,.007,(C_.x+.098,C_.y,C_.z+.096),br,(0,math.pi/2,0)).scale=(.75,1.12,1)
for k in range(5): cyl(.02,.006,(RX-RD+.018,RY0-.24+k*.12,RH+.62),[mat('af#ffd25a','#ffd25a',.8),mat('pap','#b5443a',.6)][k%2],(0,math.pi/2,0),bv=0,n=24)
box((.05,1.1,.006),(-5.75,RY0,.003),cr,0); box((.36,.36,.5),(-5.45,-1.18,.25),wt('woodz'),.012); [tor(.038,.0085,(-5.45,-1.18,.512+k*.016),br) for k in range(4)]
# mesita con dos sillas, faroles, luces colgantes
cyl(.36,.035,(-4.55,5.55,.72),wn(),bv=.01,n=64); cyl(.022,.7,(-4.55,5.55,.36),neg,bv=0); cyl(.22,.02,(-4.55,5.55,.012),neg,bv=.004); silla(-4.62,4.78,math.pi+.15); silla(-4.45,6.2,-.1); 
lz0=lz; lz=.738; girasol(-4.62,5.66,.738,3); cup(-4.45,5.4,.738); lz=lz0
lup=mat('lucep','#ffd08a',1,emis=9); PO=[(-9.45,-.9),(-9.45,2.9),(-9.45,6.3)]
for x,y in PO: box((.08,.08,2.95),(x,y,1.47),wt('woodz'),.008)
def cade(a,b,n,f):
    P_=[V(a).lerp(V(b),k/n)+V((0,0,-f*4*(k/n)*(1-k/n))) for k in range(n+1)]; guirnalda([p[:] for p in P_],lup,.03,2); return P_
LUCP=[]
for a,b in (((-9.45,-.9,2.9),(-3.66,.4,3.15)),((-9.45,2.9,2.9),(-3.66,.4,3.15)),((-9.45,2.9,2.9),(-3.66,4.2,3.15)),((-9.45,6.3,2.9),(-3.66,4.2,3.15))): LUCP+=cade(a,b,22,.42)
for k in range(5,len(LUCP),9): light('POINT',(LUCP[k]-V((0,0,.08)))[:],6.5,'#ffbf70',.05)
for x,y in ((-3.95,.75),(-9.1,4.75),(-5.0,-1.2)):
    lathe([(0,0),(.09,0),(.1,.02),(.085,.03),(.085,.26),(0,.26)],(x,y,0),mat('farol','#ffc46a',1,emis=4),6); lathe([(.11,0),(.03,.09),(0,.1)],(x,y,.26),neg,6); [bar((x+.09*math.cos(a),y+.09*math.sin(a),0),(x+.09*math.cos(a),y+.09*math.sin(a),.27),.007,neg,5) for a in [k*1.047 for k in range(6)]]; light('POINT',(x,y,.42),6,'#ffb565',.08)
for x,y,s_ in ((-4.05,3.0,.95),(-4.0,-1.15,1.1),(-7.55,6.2,1.0),(-9.2,-1.2,.9),(-4.05,6.35,1.0)): planta(x,y,0,s_,16)
# matas de pasto en las juntas, piedritas y un comedero de pájaros
random.seed(2); vs=[];fs=[]
for k in range(60):
    x,y=random.choice([(random.uniform(-9.5,-9.0),random.uniform(-1.4,6.5)),(random.uniform(-9.5,-3.8),random.choice([-1.42,6.62])+random.uniform(-.05,.05)),(fx_+1.06*math.cos(k),fy_+1.06*math.sin(k))])
    for b in range(7): a=random.uniform(0,6.28); h=random.uniform(.06,.15); c=V((x+random.uniform(-.04,.04),y+random.uniform(-.04,.04),0)); d=V((math.cos(a),math.sin(a),0)); w=V((-d.y,d.x,0))*.007; i=len(vs); vs+=[(c-w)[:],(c+w)[:],(c+d*h*.5+V((0,0,h)))[:]]; fs.append((i,i+1,i+2))
me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); obj('h',me,mat('hojapasto','#5a8a3a',.8),smooth=False)
box((.26,.2,.02),(-7.6,-1.2,1.5),wt('woodx'),.004); bar((-7.6,-1.2,0),(-7.6,-1.2,1.5),.02,wt('woodz'),10); [box((.3,.14,.015),(-7.6,-1.2+s_*.055,1.72),wn('woodx'),.003,(s_*-.6,0,0)) for s_ in(-1,1)]; [bar((-7.6+a,-1.2,1.5),(-7.6+a,-1.2,1.72),.008,neg,6) for a in(-.11,.11)]
print('t patio',time.time()-T0)

nat(light('AREA',(-6.6,2.6,5.5),62,'#c9b4d8',5.5))
