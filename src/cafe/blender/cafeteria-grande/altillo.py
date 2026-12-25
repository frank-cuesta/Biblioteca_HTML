# ---------- el altillo: estante propio, mesa de cartas, rincón de lectura y balcón ----------
FL=2.75; HX0,HX1,HY=4.64,8.0,5.68; ps_=mat('techoj','#4a3c62',.9,kind='plaster')
for a,b,c,d in ((3.5,9.26,Y0,HY),(3.5,HX0,HY,Y1),(HX1,9.26,HY,Y1)): box((b-a,d-c,.13),((a+b)/2,(c+d)/2,2.665),ps_,0)
random.seed(31); y=Y0; f=0
while y<Y1-.001:
    x=3.5-random.random()*1.2
    while x<9.2:
        L=random.uniform(1.2,2.1); a,b=max(x,3.5),min(x+L,9.2); q=random.randint(0,5); T_=[(a,b)]
        if y+.075>HY: T_=[(a,min(b,HX0)),(max(a,HX1),b)]
        for a,b in T_:
            if b-a>.03: box((b-a-.004,.146,.02),((a+b)/2,y+.075,FL-.01),mat('pisoa%d'%q,tono('#7a4a28',.8+.09*q),.42,kind='woodx',coat=.2),0)
        x+=L
    y+=.15; f+=1
box((.12,Y1-Y0+.2,2.66),(9.26,(Y0+Y1)/2,3.92),muro,0); box((5.82,.12,2.66),(6.41,Y1+.06,3.92),yute2,0)
box((.05,Y1-Y0,.26),(3.49,(Y0+Y1)/2,2.66),neg,.006); box((9.2-3.5,.024,.1),(6.35,Y0+.012,FL+.05),neg,.003); box((.024,Y1-Y0,.1),(9.188,(Y0+Y1)/2,FL+.05),neg,.003); box((HX0-3.5+4.6,.024,.1),(5.0+.8,Y1-.012,FL+.05),neg,.003)
# baranda hacia el salón: postes, cables, pasamanos ancho que sirve de barra
yb=[Y0+.06,.0,1.2,2.4,3.6,4.8,Y1-.06]
for y in yb: box((.05,.05,1.0),(3.56,y,FL+.5),neg,.005)
for z in (.16,.32,.48,.64,.8): bar((3.56,Y0+.05,FL+z),(3.56,Y1-.05,FL+z),.0055,neg,6)
box((.12,Y1-Y0-.1,.04),(3.56,(Y0+Y1)/2,FL+1.0),wn('wood'),.012); box((.38,3.9,.045),(3.72,2.95,FL+1.045),wn('wood'),.014)
for y in (1.3,2.95,4.6): bar((3.6,y,FL+.72),(3.84,y,FL+1.02),.012,neg)
for y in (1.7,2.95,4.2):
    cyl(.17,.05,(4.12,y,FL+.72),wt(),bv=.015); cyl(.018,.7,(4.12,y,FL+.36),neg,bv=0); cyl(.17,.02,(4.12,y,FL+.012),neg,bv=.004); tor(.12,.009,(4.12,y,FL+.26),neg)
cup(3.74,2.3,FL+1.07); girasol(3.74,3.55,FL+1.07,3,.9)
# materas que cuelgan sobre el muro verde y el arco
for y in (.45,2.9,4.3): box((.17,.8,.17),(3.41,y,2.74),wt('wood'),.01); enreda(3.36,y,2.86,30,.8 if y<1 else .55,.05,.36); enreda(3.42,y,2.9,16,.12,.05,.34,1.3)
# baranda del hueco de la escalera
for x in (HX0+.06,5.7,6.8,HX1): box((.045,.045,1.0),(x,HY-.03,FL+.5),neg,.005)
for z in (.16,.32,.48,.64,.8): bar((HX0+.06,HY-.03,FL+z),(HX1,HY-.03,FL+z),.0055,neg,6); bar((HX1,HY-.03,FL+z),(HX1,Y1-.02,FL+z),.0055,neg,6)
box((HX1-HX0,.07,.04),((HX0+HX1)/2+.02,HY-.03,FL+1.0),wn('woodx'),.01); box((.07,Y1-HY,.04),(HX1,(HY+Y1)/2,FL+1.0),wn('wood'),.01)
# estante propio: aquí van los libros de los dossiers terminados (los pone el programa)
ex=9.2-.17; e0,e1=.5,4.5
box((.02,e1-e0,2.02),(9.19,(e0+e1)/2,FL+1.01),wt('woodz'),0)
for k in range(5): box((.34,.04,2.02),(ex,e0+k*(e1-e0)/4,FL+1.01),neg,.005)
EZ=[.05,.46,.86,1.26,1.66,2.03]
for z in EZ: box((.33,e1-e0,.036),(ex,(e0+e1)/2,FL+z),wn('wood'),.006)
for z in EZ[1:]:
    for k in range(4): light('AREA',(ex-.08,e0+(k+.5),FL+z-.03),1.7,'#ffd09a',.8,(0,0,math.pi/2),.05)
sph(.13,(ex,1.1,FL+2.03+.21),mat('globo','#3f6f7f',.4,coat=.3)); tor(.15,.007,(ex,1.1,FL+2.03+.21),br,(math.pi/2,.4,0)); cyl(.07,.02,(ex,1.1,FL+2.06),br); bar((ex,1.1,FL+2.05),(ex,1.1,FL+2.09),.01,br)
planta(ex-.0,2.6,FL+2.04,.42,12); enreda(ex-.12,3.7,FL+2.2,22,.6,.04,.22); cyl(.1,.15,(ex-.03,3.7,FL+2.12),mat('barro',P('barro'),.8),r2=.13,bv=.008,n=30)
# el estante no está vacío: libros acostados, cajas y adornos en la tabla de arriba, la de abajo y las esquinas
random.seed(19); LC=['#7a2f28','#26424a','#b98a3a','#5b6b4a','#d8c8a0','#8a4a6a','#3f6f7f','#c0653a']
def acostados(y,z,n):
    for k in range(n): c=random.choice(LC); w=random.uniform(.2,.27); h=random.uniform(.025,.045); box((w*.8,w,h),(ex,y+random.uniform(-.015,.015),z+h/2),mat('lomo'+c,c,.65),.003,(0,0,random.uniform(-.12,.12))); z+=h
    return z
def parados(y,z,n,inc=0):
    for k in range(n):
        c=random.choice(LC); w=random.uniform(.025,.05); h=random.uniform(.2,.3); y+=w/2; box((.2,w-.003,h),(ex-.02,y,z+h/2),mat('lomo'+c,c,.65),.003); y+=w/2
for c_,f_,t_ in ((0,0,'p'),(1,0,'c'),(2,0,'a'),(3,0,'p'),(0,4,'j'),(1,4,'p'),(3,4,'a'),(2,4,'v'),(0,2,'m'),(3,2,'j'),(3,3,'v'),(0,1,'a')):
    y=e0+c_+.12; z=FL+EZ[f_]+.02
    if t_=='p': parados(y,z,random.randint(7,11)); acostados(y+.68,z,3)
    if t_=='a': q=acostados(y+.2,z,random.randint(3,5)); sph(.045,(ex,y+.2,q+.045),br); parados(y+.42,z,7)
    if t_=='c': box((.24,.34,.2),(ex-.02,y+.2,z+.1),mat('mimbre','#b98d50',.75,kind='mimbre'),.02); box((.24,.3,.2),(ex-.02,y+.58,z+.1),mat('mimbre','#b98d50',.75,kind='mimbre'),.02)
    if t_=='j': lathe([(0,0),(.05,0),(.085,.07),(.07,.16),(.035,.2),(.045,.23),(0,.23)],(ex-.02,y+.2,z),mat('jarron','#3f6f7f',.35,coat=.4),30); planta(ex-.03,y+.58,z,.24,9)
    if t_=='v': box((.02,.2,.26),(ex-.05,y+.2,z+.13),wn('woodx'),.004,(0,.15,0)); box((.005,.16,.22),(ex-.065,y+.2,z+.13),mat('cart3','#6fd6e0',.7),0,(0,.15,0)); acostados(y+.56,z,3)
    if t_=='m': planta(ex-.03,y+.18,z,.26,10); acostados(y+.58,z,4)
# mesa de cartas
tx,ty2=6.1,2.3
def ell(rx,ry,z,m,loc): o=cyl(1,.012,(loc[0],loc[1],z),m,bv=0,n=110); o.scale=(rx,ry,1); return o
al=mat('alf','#7a2f28',1,kind='fabric'); al2=mat('alf2','#d9b06a',1); al3=mat('alf3','#26424a',1,kind='fabric')
for rr,mm,k in ((1.62,al,0),(1.5,al2,1),(1.46,al,2),(1.02,al3,3),(.97,al2,4),(.94,al3,5)): ell(rr,rr,FL+.004+k*.0022,mm,(tx,ty2))
cyl(.6,.05,(tx,ty2,FL+.4),wn(),bv=.014,n=100); cyl(.54,.01,(tx,ty2,FL+.429),mat('fieltro','#2f5b4c',1,kind='fabric'),bv=0,n=90); lathe([(0,0),(.3,0),(.3,.025),(.09,.07),(.06,.18),(.09,.33),(.2,.375),(0,.375)],(tx,ty2,FL),wt(),40)
for a,c in ((-90,'#c98a2a'),(0,'#8a3a28'),(90,'#4a6a3a'),(180,'#d8c8a0')):
    a=math.radians(a); o=box((.5,.5,.15),(tx+1.04*math.cos(a),ty2+1.04*math.sin(a),FL+.09),mat('cojin'+c,c,.95,kind='fabric'),.065,(0,0,a+.1)); sph(.018,(tx+1.04*math.cos(a),ty2+1.04*math.sin(a),FL+.166),wt())
# lámpara tejida grande sobre la mesa
bar((tx,ty2,5.05),(tx,ty2,FL+1.72),.006,neg,8); lathe([(.05,.38),(.16,.34),(.3,.2),(.38,.02),(.385,0),(.37,.0),(.29,.18),(.15,.32),(.05,.36)],(tx,ty2,FL+1.38),mat('mimbre','#b98d50',.75,kind='mimbre'),48); sph(.055,(tx,ty2,FL+1.5),mat('bomb','#ffcf8a',1,emis=26)); light('POINT',(tx,ty2,FL+1.42),26,'#ffbf78',.07)
# rincón de lectura: banca bajo la ventana, butaca, lámpara de pie
box((3.0,.52,.4),(6.5,Y0+.27,FL+.2),wt('woodx'),.01); box((2.96,.5,.1),(6.5,Y0+.27,FL+.45),mat('colcha','#31544a',.95,kind='fabric'),.04)
for x,c,rz in ((5.25,'#d9b06a',.3),(5.6,'#8a3a28',-.15),(7.5,'#d8c8a0',.1),(7.78,'#3f6f7f',-.35)): box((.36,.13,.34),(x,Y0+.17,FL+.66),mat('cojin'+c,c,.95,kind='fabric'),.058,(math.radians(-16),0,rz))
for k,c in enumerate(('#7a2f28','#26424a','#b98a3a')): box((.2,.27,.03),(6.7,Y0+.28,FL+.517+k*.031),mat('lomo'+c,c,.65),.003,(0,0,.2+.3*k))
def butaca(x,y,z,rz,c):
    e=bpy.data.objects.new('e',None); COL.objects.link(e); T=mat('but'+c,c,.92,kind='fabric')
    q=[box((.74,.7,.2),(0,0,.33),T,.08),box((.76,.2,.74),(0,.3,.66),T,.09,(math.radians(-11),0,0)),box((.16,.68,.34),(-.37,-.02,.48),T,.07),box((.16,.68,.34),(.37,-.02,.48),T,.07),box((.56,.56,.13),(0,-.05,.47),T,.055)]+[cyl(.022,.24,(a,b,.12),wt('woodz'),r2=.03) for a in(-.3,.3) for b in(-.27,.27)]+[box((.38,.13,.34),(.03,.12,.71),mat('cojin#d8c8a0','#d8c8a0',.95,kind='fabric'),.055,(math.radians(-18),.1,0))]
    for o in q: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,rz)
butaca(8.42,-.55,FL,-.95,'#b8862f'); bar((8.9,-1.22,FL+.02),(8.9,-1.22,FL+1.5),.012,neg); cyl(.14,.02,(8.9,-1.22,FL+.01),neg); lathe([(.09,.24),(.17,.0),(.166,0),(.086,.24)],(8.9,-1.22,FL+1.4),mat('pantalla','#ffdca0',1,emis=3.2),30); light('POINT',(8.88,-1.2,FL+1.5),14,'#ffb565',.06)
cyl(.2,.025,(8.0,-1.12,FL+.45),wn(),bv=.008,n=48); cyl(.016,.44,(8.0,-1.12,FL+.22),neg,bv=0); cyl(.13,.015,(8.0,-1.12,FL+.01),neg); cup(8.0,-1.1,FL+.463)
# telescopio hacia la ventana
q=V((4.3,-.85,FL+1.12))
for a in (0,2.1,4.2): bar(q,(4.3+.32*math.cos(a+.5),-.85+.32*math.sin(a+.5),FL),.013,wt('woodz'),10)
d_=V((.45,-.8,.42)).normalized(); bar(q-d_*.3,q+d_*.42,.042,mat('ptalat2','#c08a3c',.3,1),24); bar(q+d_*.42,q+d_*.5,.055,neg,24); bar(q-d_*.4,q-d_*.3,.022,neg,16)
# corcho con papelitos, cuadros y matas
box((2.3,.03,.86),(6.35,Y1-.02,FL+1.62),wn('woodx'),.006); box((2.2,.02,.76),(6.35,Y1-.04,FL+1.62),mat('corcho','#b88a56',1,kind='fabric'),0); random.seed(8)
for k in range(15):
    c=random.choice(['#f3e2b0','#f0b8a8','#b8d8c0','#b8cfe8','#fbf1df']); x=5.4+(k%8)*.27+random.uniform(-.03,.03); z=FL+1.44+(k//8)*.34+random.uniform(-.03,.03); box((random.uniform(.14,.2),.004,random.uniform(.14,.22)),(x,Y1-.053,z),mat('papel'+c,c,1),0,(0,random.uniform(-.1,.1),0)); sph(.011,(x,Y1-.06,z+.06),mat('chinche','#b5443a',.4))
planta(3.98,5.95,FL,1.0,17); planta(8.85,5.05,FL,.95,16); planta(4.45,-1.18,FL,.75,13)
jaula(4.6,4.6,FL+1.75,13); jaula(7.6,.2,FL+1.75,15); jaula(7.6,4.6,FL+1.75,13)
light('AREA',(6.4,2.6,5.0),34,'#ffcf98',3.2)
print('t altillo',time.time()-T0)
