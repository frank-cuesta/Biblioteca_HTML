# ---------- la sala de juegos ----------
par=mat('parj','#4a3355',.9,kind='plaster'); par2=mat('parj2','#2b2140',.6,kind='woodz'); GX0,GX1=3.7,9.2
quita(box((.06,Y1-Y0,2.6),(3.67,(Y0+Y1)/2,1.3),par,0),huecoA(3.5,3.9))
box((.12,Y1-Y0+.2,2.6),(9.26,(Y0+Y1)/2,1.3),par,0); box((5.82,.12,2.6),(6.41,Y1+.06,1.3),par,0)
quita(box((5.5,.04,2.6),(6.45,Y0+.0,1.3),par,0),[box((2.0,.5,1.35),(5.5,Y0,1.6),par,0)])
# alfombra de fiesta: formas sueltas
box((5.5,Y1-Y0,.02),(6.45,(Y0+Y1)/2,-.01),mat('alfj','#33265a',1,kind='fabric'),0); random.seed(77); pts=[]
CF=['#ff6f9f','#46c4cf','#ffc45a','#8f7ae0','#f3e2c4']
while len(pts)<150:
    p=(random.uniform(3.85,9.1),random.uniform(Y0+.12,Y1-.12))
    if all((p[0]-q[0])**2+(p[1]-q[1])**2>.33**2 for q in pts): pts.append(p)
for k,(x,y) in enumerate(pts):
    c=CF[k%5]; m_=mat('alff'+c,c,1); a=random.uniform(0,6.28); t=k%4; z=.0022
    if t==0: bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,radius=.055,segments=16)
    elif t==1: bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,radius=.075,segments=3)
    elif t==2: bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=.5); bmesh.ops.scale(bm,vec=(.2,.028,1),verts=bm.verts)
    else:
        bm=bmesh.new(); u=[(-.1+.05*i,.035*(1 if i%2 else -1)) for i in range(5)]
        for (p0,p1) in zip(u,u[1:]): vs=[bm.verts.new((p0[0],p0[1]-.014,0)),bm.verts.new((p1[0],p1[1]-.014,0)),bm.verts.new((p1[0],p1[1]+.014,0)),bm.verts.new((p0[0],p0[1]+.014,0))]; bm.faces.new(vs)
    me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); obj('f',me,m_,(x,y,z),(0,0,a),False)
# zócalo de listones y riel
for (ax_,fx,a,b) in (('y',9.19,Y0,HY),('x',Y1-.01,3.7,HX0),('x',Y0+.03,6.55,9.2),('y',3.71,Y0,ay0-.08),('y',3.71,ay1+.08,Y1)):
    n=max(1,int((b-a)/.14))
    for k in range(n): t=a+(k+.5)*(b-a)/n; box((.024,.105,.9) if ax_=='y' else (.105,.024,.9),(fx,t,.47) if ax_=='y' else (t,fx,.47),par2,.004)
    box((.05,b-a,.035) if ax_=='y' else (b-a,.05,.035),(fx,(a+b)/2,.94) if ax_=='y' else ((a+b)/2,fx,.94),neg,.005)
# neón: dos líneas en el techo y un dibujo en la pared
nr=mat('neonr','#ff3f86',1,emis=7); na=mat('neona','#25c9dc',1,emis=7); nm_=mat('neonam','#ffb84a',1,emis=7)
bar((9.12,Y0+.1,2.53),(9.12,HY-.1,2.53),.012,nr,8); bar((3.78,Y0+.1,2.53),(3.78,Y1-.1,2.53),.012,na,8); bar((3.9,Y0+.09,2.53),(9.1,Y0+.09,2.53),.012,na,8)
light('AREA',(9.05,2.0,2.5),40,'#ff4f92',.1,(0,.5,0),6.6); light('AREA',(3.86,2.4,2.5),30,'#3fd4e4',.1,(0,-.5,0),7.4); light('AREA',(6.5,Y0+.16,2.5),32,'#3fd4e4',5,(-.5,0,0),.1)
def tubo(P_,m,x=9.13,r_=.011,cierra=False):
    P_=P_+([P_[0]] if cierra else [])
    for a,b in zip(P_,P_[1:]): bar((x,)+a,(x,)+b,r_,m,8)
cy_,cz_=1.15,1.68
cont=[(cy_+.36*math.cos(t)*(1+.16*abs(math.cos(t))),cz_+.2*math.sin(t)-(.1*abs(math.cos(t))**3 if math.sin(t)<0 else 0)) for t in [2*math.pi*k/30 for k in range(30)]]
tubo(cont,nr,cierra=True); tubo([(cy_+.27,cz_),(cy_+.13,cz_)],na); tubo([(cy_+.2,cz_+.07),(cy_+.2,cz_-.07)],na)
for dy,dz in ((-.13,.0),(-.26,.0),(-.195,.065),(-.195,-.065)): tor(.026,.008,(9.13,cy_+dy,cz_+dz),nm_,(0,math.pi/2,0))
tubo([(cy_-.0,cz_+.2),(cy_-.03,cz_+.29),(cy_+.05,cz_+.36),(cy_+.02,cz_+.46)],nm_)
light('POINT',(8.95,cy_,cz_),7,'#ff7fae',.15)
# ---- arcades ----
def marca(n,cs):
    m=bpy.data.materials.get('img_'+n) or bpy.data.materials.new('img_'+n); me=bpy.data.meshes.new('p'); me.from_pydata([tuple(c) for c in cs],[],[(0,1,2,3)]); return obj('p',me,m,smooth=False)
def arcade(x,c1,c2,n):
    yb_=Y0+.06; pr=[(0,0),(.7,0),(.7,.12),(.66,.16),(.66,.8),(.78,.92),(.76,1.0),(.46,1.08),(.34,1.5),(.5,1.58),(.5,1.82),(0,1.82)]; g=lambda u,z,dx=0:(x+dx,yb_+u,z)
    ma=mat('arc'+c1,c1,.35,coat=.4); mb=mat('arc'+c2,c2,.35,coat=.4)
    for s_ in(-1,1):
        prisma([(yb_+u,z) for u,z in pr],x+s_*.34-.016,x+s_*.34+.016,ma,'x')
        for k in range(3): u=.08+.13*k; prisma([(yb_+u,.2),(yb_+u+.06,.2),(yb_+u+.3-.05*k,.8),(yb_+u+.24-.05*k,.8)],x+s_*.357-.002,x+s_*.357+.002,[mb,nm2,mb][k],'x')
    pi=[(max(0,u-.015),z-(.012 if z>1 else 0)) for u,z in pr]; prisma([(yb_+u,z) for u,z in pi],x-.325,x+.325,neg,'x')
    box((.63,.02,.19),g(.492,1.7),mat('marq'+c2,c2,.5,emis=3.2),.004); 
    for k in range(3): box((.09,.006,.09),g(.505,1.7,-.17+.17*k),mat('marqf','#fff3d6',.5,emis=4),0,(0,math.pi/4*(k!=1),0))
    # pantalla inclinada
    N_=V((0,.9615,.2747)); U_=V((0,-.2747,.9615)); C_=V(g(.4,1.29))+N_*.006; W_=.27; H_=.203
    marca(n,[C_+V((W_,0,0))-U_*H_+N_*.004,C_-V((W_,0,0))-U_*H_+N_*.004,C_-V((W_,0,0))+U_*H_+N_*.004,C_+V((W_,0,0))+U_*H_+N_*.004])
    # palanca y botones
    b_=V(g(.62,1.045)); bar(b_+V((.15,0,-.02)),b_+V((.15,.01,.09)),.008,met,10); sph(.024,b_+V((.15,.012,.1)),mat('bola'+c2,'#d8403a',.25,coat=.5))
    for k in range(2): cyl(.022,.02,b_+V((-.07-.075*k,.01*k,.006)),mat('bot%d'%k,['#ffc45a','#46c4cf'][k],.3,coat=.4),(-.26,0,0),bv=.004)
    box((.22,.02,.26),g(.655,.45),mat('acero','#c9c4bc',.22,1),.006); 
    for s_ in(-1,1): box((.012,.008,.05),g(.668,.5,s_*.045),mat('bot0','#ffc45a',.3,coat=.4),.002)
    light('AREA',tuple(C_+N_*.1),2.2,c2,.4,(-1.2,0,0),.3)
nm2=mat('arcf','#f3e2c4',.4,coat=.3)
arcade(7.25,'#7a2a4e','#ff9a4a','arc1'); arcade(8.2,'#1f5a68','#ffd25a','arc2')
cyl(.16,.06,(7.25,.0,.58),mat('cuero2','#b5443a',.4,coat=.2),bv=.02,n=48); cyl(.022,.55,(7.25,.0,.29),met,bv=0); cyl(.18,.02,(7.25,.0,.012),neg,bv=.004)
# ---- sofá, mesita, televisor y consola ----
e=bpy.data.objects.new('e',None); COL.objects.link(e); T=mat('sofa','#2f6068',.92,kind='fabric'); sx_,sy_=5.45,3.85
q=[box((2.1,.86,.22),(0,0,.3),T,.08),box((2.1,.24,.66),(0,.36,.62),T,.1,(math.radians(-10),0,0))]+[box((.2,.86,.42),(s_*1.02,0,.42),T,.085) for s_ in(-1,1)]+[box((.88,.66,.15),(s_*.45,-.08,.47),T,.06) for s_ in(-1,1)]+[box((.84,.2,.44),(s_*.45,.24,.72),T,.09,(math.radians(-14),0,0)) for s_ in(-1,1)]+[cyl(.025,.2,(a,b,.1),wt('woodz')) for a in(-.95,.95) for b in(-.34,.34)]+[box((.4,.14,.36),(-.72,.1,.74),mat('cojin#d9b06a','#d9b06a',.95,kind='fabric'),.06,(math.radians(-20),.15,.2)),box((.4,.14,.36),(.74,.1,.74),mat('cojin#ff8f8f','#d8706a',.95,kind='fabric'),.06,(math.radians(-20),-.12,-.2))]
for o in q: o.parent=e
e.location=(sx_,sy_,0); e.rotation_euler=(0,0,math.pi/2)
for rr,mm,k in ((1.0,mat('alfr','#46305e',1,kind='fabric'),0),(.93,mat('alfr2','#ffc45a',1),1),(.9,mat('alfr','#46305e',1,kind='fabric'),2)): o=box((2.3*rr**.6,2.7*rr**.6,.01),(6.75,3.85,.007+k*.003),mm,0)
box((.62,1.1,.04),(6.85,3.85,.4),wn('wood'),.012); box((.5,.96,.03),(6.85,3.85,.16),wt('wood'),.01)
for a in(-.27,.27):
    for b in(-.5,.5): bar((6.85+a,3.85+b,0),(6.85+a*.9,3.85+b*.94,.39),.014,neg,10)
def mando(x,y,z,rz,n,c):
    m_=mat(n,c,.4,coat=.3); e=bpy.data.objects.new('e',None); COL.objects.link(e); r_=[blob([((-.05,0,.018),(.05,0,.018),.026,.026),((-.052,.0,.018),(-.066,-.05,.01),.025,.018),((.052,.0,.018),(.066,-.05,.01),.025,.018)],m_,.006,3),cyl(.011,.014,(-.03,-.018,.047),mat(n+'n','#1b1716',.5),bv=.002,n=20),cyl(.011,.014,(.03,-.018,.047),mat(n+'n','#1b1716',.5),bv=.002,n=20)]
    r_+=[sph(.0065,(.058+dx,.012+dy,.043),mat(n+'n','#1b1716',.5)) for dx,dy in((-.012,0),(.012,0),(0,.012),(0,-.012))]+[box((.026,.008,.006),(-.058,.012,.043),mat(n+'n','#1b1716',.5),0),box((.008,.026,.006),(-.058,.012,.043),mat(n+'n','#1b1716',.5),0)]
    for o in r_: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,rz)
mando(6.7,3.58,.422,-1.45,'mandoa','#e9e2d2'); mando(6.72,4.12,.422,-1.75,'mandob','#c0453a')
lathe([(0,0),(.09,0),(.13,.09),(.122,.09),(.085,.012),(0,.012)],(6.98,3.86,.42),mat('tz a','#2f5b4c',.4),30); [sph(.02,(6.98+random.uniform(-.07,.07),3.86+random.uniform(-.07,.07),.49+random.uniform(0,.03)),mat('crispeta','#f7e6bd',.9),(1,.9,.8)) for k in range(26)]
box((.44,2.0,.42),(8.95,3.85,.27),wt('wood'),.012); box((.46,2.04,.03),(8.95,3.85,.49),neg,.006); [box((.02,.62,.34),(8.725,3.85-.66+k*.66,.27),wn('wood'),.008) for k in(0,2)]
box((.26,.34,.07),(8.9,3.85,.24),mat('consola','#e9e2d2',.4,coat=.3),.014); box((.01,.2,.02),(8.765,3.85,.24),mat('consolan','#1b1716',.5),0); sph(.008,(8.764,3.72,.25),mat('led1','#7dff9a',1,emis=5))
box((.05,1.56,.92),(9.12,3.85,1.36),neg,.012); marca('tv',[(9.09,3.85-.73,1.36-.41),(9.09,3.85+.73,1.36-.41),(9.09,3.85+.73,1.36+.41),(9.09,3.85-.73,1.36+.41)]); light('AREA',(9.0,3.85,1.36),7,'#9fd0ff',1.4,(0,math.pi/2,0),.8)
random.seed(4)
for k in range(9): c=random.choice(['#ff6f9f','#46c4cf','#ffc45a','#8f7ae0','#d8c8a0']); box((.18,.03,.24),(8.98,4.42+k*.036,.627),mat('caja'+c,c,.6),.003)
planta(8.95,3.0,.505,.38,11)
# ---- mesa de parejas (cartas boca abajo) y rompecabezas a medio armar ----
def mesaR(x,y,r_,h,c):
    cyl(r_,.04,(x,y,h),wn(),bv=.012,n=80); cyl(r_-.04,.008,(x,y,h+.022),mat('fie'+c,c,1,kind='fabric'),bv=0,n=70); cyl(.035,h,(x,y,h/2),neg,bv=0); cyl(.24,.025,(x,y,.014),neg,bv=.006)
def puf(x,y,c): cyl(.23,.36,(x,y,.19),mat('puf'+c,c,.95,kind='fabric'),bv=.07,n=48); cyl(.18,.01,(x,y,.372),mat('puf'+c,c,.95,kind='fabric'),bv=0,n=40)
mesaR(5.05,.15,.46,.6,'#46305e'); puf(5.05,-.62,'#c98a2a'); puf(4.32,.4,'#b5506a'); puf(5.8,.5,'#3f7f86')
for a in range(4):
    for b in range(3): box((.085,.12,.004),(5.05+(a-1.5)*.115,.15+(b-1)*.155,.63),mat('rev%d'%((a+b)%2),['#24344f','#7a2f28'][(a+b)%2],.6),.001,(0,0,random.uniform(-.06,.06)))
RY=1.95
box((.7,1.0,.04),(8.82,RY-.75+.0,.72),wn('wood'),.012); [bar((8.82+a,RY-.75+b,0),(8.82+a*.95,RY-.75+b*.95,.71),.018,neg,10) for a in(-.3,.3) for b in(-.44,.44)]
random.seed(15)
for a in range(7):
    for b in range(10):
        if a+b>10 and random.random()<.75: continue
        t=(a/7+b/10)/2; c=['#e8906a','#f0b070','#3f8a7a','#26424a','#d9c49a'][min(4,int(t*5+random.random()*.8))]; box((.064,.064,.006),(8.62+a*.066,RY-1.1+b*.066,.744),mat('pz'+c,c,.6),.0015)
for k in range(16): c=random.choice(['#e8906a','#f0b070','#3f8a7a','#26424a','#d9c49a']); box((.06,.06,.006),(8.58+random.random()*.5,RY-.4+random.random()*.12,.744+.004*(k%2)),mat('pz'+c,c,.6),.0015,(0,0,random.uniform(0,3)))
puf(8.2,RY-.75,'#6a4a8a')
# ---- repisa retro bajo la ventana, afiches, matas ----
box((1.9,.3,.04),(5.5,Y0+.19,.62),wt('woodx'),.008); [box((.04,.28,.6),(4.58+k*.92,Y0+.19,.31),wt('woodz'),.006) for k in range(3)]; random.seed(23)
for k in range(16): c=random.choice(['#ff6f9f','#46c4cf','#ffc45a','#8f7ae0','#d8c8a0','#b5443a']); h=random.uniform(.2,.32); box((.05,.22,h),(4.66+k*.105+(.05 if k>8 else 0),Y0+.19,.1+h/2),mat('caja'+c,c,.6),.003)
box((1.86,.28,.03),(5.5,Y0+.19,.085),wt('woodx'),.006); planta(4.75,Y0+.2,.645,.4,11); planta(6.3,Y0+.2,.645,.36,10)
def afiche(y,z,c0,c1,c2,x=3.735):
    box((.02,.5,.7),(x,y,z),neg,.004); box((.012,.45,.65),(x+.008,y,z),mat('af'+c0,c0,.8),0); cyl(.14,.006,(x+.018,y,z+.08),mat('af'+c1,c1,.8),(0,math.pi/2,0),bv=0,n=44); box((.006,.3,.05),(x+.018,y,z-.15),mat('af'+c2,c2,.8),0); box((.006,.2,.03),(x+.018,y,z-.23),mat('af'+c2,c2,.8),0)
afiche(.55,1.6,'#2a2350','#ff7fb0','#ffd08a'); afiche(-.35,1.6,'#e9dcc0','#b5443a','#26424a'); afiche(3.2,1.6,'#1f5a68','#ffd25a','#f3e2c4'); afiche(4.1,1.6,'#7a2a4e','#6fd6e0','#f3e2c4')
planta(4.15,5.6,0,1.15,18); planta(9.0,4.98+.2,0,.85,14)
# ---- escalera ----
NE=15; hE=FL/NE; rE=(8.0-HX0)/(NE-1); random.seed(3); we=.82; ye=(HY+Y1)/2+.02
for k in range(1,NE):
    x=8.0-(k-.5)*rE; box((rE+.03,we,.045),(x,ye,k*hE-.022),wn('wood'),.008)
for s_ in(-1,1): bar((8.12,ye+s_*(we/2+.0),.0),(HX0+.02,ye+s_*(we/2),FL-.14),.035,neg,8)
for k in range(1,NE,2): x=8.0-(k-.5)*rE; bar((x,ye-we/2,k*hE),(x,ye-we/2,k*hE+.92),.009,neg,8)
bar((7.98,ye-we/2,hE+.92),(HX0+.25,ye-we/2,FL+.86),.022,wn('woodx'),14)
# bajo la escalera: juegos de mesa y la cama del gato
box((1.5,.6,.03),(5.55,Y1-.33,.5),wt('woodx'),.006); box((1.5,.6,.03),(5.55,Y1-.33,1.0),wt('woodx'),.006); [box((.03,.6,1.0),(4.8+k*.75,Y1-.33,.5),wt('woodz'),.006) for k in range(3)]
for k in range(9): c=random.choice(['#ff6f9f','#46c4cf','#ffc45a','#8f7ae0','#d8c8a0','#b5443a']); a=k%3; box((.42,.36,.075),(5.18+(k//3%2)*.75,Y1-.4,(.06 if k<6 else .56)+a*.078),mat('caja'+c,c,.6),.004,(0,0,random.uniform(-.08,.08)))
for x,y in ((5.0,1.2),(7.2,1.0),(6.9,3.85),(4.4,4.9)): cyl(.07,.03,(x,y,2.585),neg); light('POINT',(x,y,2.45),26,'#ffb070',.05); sph(.04,(x,y,2.56),mat('bomb','#ffcf8a',1,emis=26),(1,1,.6))
bar((3.95,3.1,1.0),(3.95,3.1,1.0),.001,neg) if 0 else None
print('t juegos',time.time()-T0)

light('AREA',(6.4,2.4,2.45),26,'#b79af0',3.6)
light('AREA',(6.4,2.4,.25),7,'#8f6fd8',3.6,(math.pi,0,0))
