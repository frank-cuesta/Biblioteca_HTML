# ---------- la mitad de adelante (solo en 3D): pared de la calle, puerta, libros y otra mesa ----------
yf=Y0; dx0,dx1=-.53,.43
azul=mat('vidrio','#6a6fae',1,emis=.55)
for a,b,c,d in ((X0-.1,-2.75,0,Z1),(-1.05,dx0,0,Z1),(dx1,.95,0,Z1),(2.65,X1+.1,0,Z1),(-2.75,-1.05,0,.95),(-2.75,-1.05,2.5,Z1),(.95,2.65,0,.95),(.95,2.65,2.5,Z1),(dx0,dx1,2.3,Z1)): box((b-a,.12,d-c),((a+b)/2,yf-.06,(c+d)/2),muro,0)
for a,b in ((-2.75,-1.05),(.95,2.65)):
    m_=(a+b)/2; w=b-a; box((w,.02,1.55),(m_,yf-.09,1.72),azul,0)
    for z in (.95,2.5): box((w+.2,.2,.1),(m_,yf-.02,z),wood('oscura','woodx'),.012)
    for x in (a,b): box((.1,.18,1.65),(x,yf-.02,1.72),wm,.012)
    for k in (1,2): box((.045,.05,1.5),(a+w*k/3,yf-.05,1.72),wm,.006)
    box((w,.05,.045),(m_,yf-.05,2.02),wm,.006)
for a,l in ((X0,2.95),(.45,3.05)):
    k=4
    for q in range(k):
        w=l/k; hh=.72; box((w-.05,.03,hh),(a+(q+.5)*w,yf+.015,.08+hh/2),zoc,.012); box((w-.22,.045,hh-.24),(a+(q+.5)*w,yf+.015,.08+hh/2),zoc,.012)
    box((l,.05,.12),(a+l/2,yf+.03,.06),wood('oscura','woodx'),.01)
pu=mat('puerta','#6a2620',.42,kind='woodz',coat=.3); mx_=(dx0+dx1)/2
for x in (dx0,dx1): box((.12,.2,2.3),(x,yf,1.15),wm,.015)
box((1.08,.2,.12),(mx_,yf,2.27),wood('oscura','woodx'),.015)
box((.86,.06,2.2),(mx_,yf-.03,1.1),pu,.01); box((.62,.02,.95),(mx_,yf+.005,1.55),azul,0)
for x in (-.33,-.11,.11,.33): box((.04,.04,1.0),(mx_+x,yf+.01,1.55),pu,.006)
for z in (1.05,1.38,1.71,2.05): box((.68,.04,.04),(mx_,yf+.012,z),pu,.006)
box((.6,.03,.6),(mx_,yf+.005,.55),pu,.015); bar((mx_+.36,yf+.0,1.0),(mx_+.36,yf+.06,1.0),.012,br); sph(.028,(mx_+.36,yf+.07,1.0),br)
box((.9,.55,.018),(mx_,yf+.4,.008),mat('tapete','#3a4a3a',1,kind='fabric'),.004)
# campanita de la puerta
bar((mx_-.3,yf+.02,2.42),(mx_-.3,yf+.14,2.42),.006,br); lathe([(.0,.07),(.018,.065),(.028,.03),(.042,0),(.038,0),(.02,.03),(0,.055)],(mx_-.3,yf+.14,2.33),br,24)
# librero en la pared derecha
random.seed(21); ly0,ly1,lx=-1.3,1.35,X1-.19
box((.02,ly1-ly0,2.35),(X1-.02,(ly0+ly1)/2,1.2),wood('oscura','woodz'),.004)
for y in (ly0,ly0+(ly1-ly0)/3,ly0+2*(ly1-ly0)/3,ly1): box((.34,.05,2.4),(lx,y,1.2),wood('madera','woodz'),.008)
for z in (.06,.5,.94,1.38,1.82,2.38): box((.34,ly1-ly0,.045),(lx,(ly0+ly1)/2,z),wood('madera','wood'),.008)
LC=['#7a2f28','#26424a','#b98a3a','#31544a','#d9c49a','#5a2a4a','#8a5230','#1f3a5a','#a4492e','#4a5a3a','#c9b27a','#3a2a2a']
for z in (.085,.525,.965,1.405,1.845):
    for q in range(3):
        y=ly0+q*(ly1-ly0)/3+.05; fin=ly0+(q+1)*(ly1-ly0)/3-.05; hueco=random.random()<.35
        while y<fin-.03:
            if hueco and y>fin-.32: break
            w=random.uniform(.022,.05); h=random.uniform(.23,.36); p=random.uniform(.17,.23); c=random.choice(LC); box((p,w-.003,h),(lx-.02-(.23-p)/2+.03,y+w/2,z+h/2),mat('lomo'+c,c,.65),.003); 
            if random.random()<.5: box((.004,w-.002,.012),(lx-.02-(.23-p)/2+.03-p/2-.001,y+w/2,z+h*.8),br,0)
            y+=w
        if hueco:
            if random.random()<.5: planta(lx,fin-.15,z,.34,9)
            else:
                for j in range(3): box((.2,.24-.02*j,.035),(lx-.02,fin-.15,z+.018+j*.036),mat('lomo'+LC[j*3],LC[j*3],.65),.003,(0,0,.1*j))
# escalerita del librero
for s in (-.2,.2): bar((X1-.95,.35+s,0),(X1-.42,.35+s,1.78),.018,wood('madera','woodz'),12)
for k in range(1,6): t=k/6.2; bar((X1-.95+.53*t,.15,1.78*t),(X1-.95+.53*t,.55,1.78*t),.014,wood('madera','wood'),10)
# segunda mesa, con sillones, bajo una lámpara
mesa(-2.5,.35,.38); sillon(-2.5,1.3,.1); sillon(-2.48,-.62,math.pi+.15); cup(-2.42,.2,lz); cup(-2.6,.5,lz)
box((.17,.23,.03),(-2.35,.47,lz+.017),mat('lomo#1f3a5a','#1f3a5a',.65),.004,(0,0,.5)); pend(-2.5,.35,1.95,20)
# perchero y paragüero junto a la puerta
bar((-.95,yf+.32,.03),(-.95,yf+.32,1.8),.02,wood('oscura','woodz')); cyl(.17,.03,(-.95,yf+.32,.015),wood('oscura'),bv=.01); sph(.032,(-.95,yf+.32,1.82),br)
for k in range(4): a=k*math.pi/2+.4; bar((-.95,yf+.32,1.66),(-.95+.13*math.cos(a),yf+.32+.13*math.sin(a),1.74),.01,br)
blob([((-.86,yf+.37,1.68),(-.85,yf+.4,1.1),.05,.13),((-.9,yf+.35,1.6),(-.92,yf+.42,1.15),.06,.1)],mat('abrigo','#7a5a34',.95,kind='fabric'),.014,5)
planta(3.05,1.75,0,.8,12); pend(1.6,.25,2.1,18)
