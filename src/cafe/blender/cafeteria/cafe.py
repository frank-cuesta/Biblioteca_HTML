import json,time,functools; T0=time.time(); print=functools.partial(print,flush=True)
import warnings; warnings.filterwarnings('ignore')
import bpy, bmesh, math, random, sys, os
from mathutils import Vector as V, Matrix
A=dict(a.split('=') for a in sys.argv[1:] if '=' in a)
ST=int(A.get('st',1)); W=int(A.get('w',960)); H=int(W*9/16); SPP=int(A.get('spp',32)); OUT=A.get('out','/tmp/caf/out/t'); PASS=A.get('pass','0')=='1'
random.seed(7)
st_=0
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; COL=S.collection
TOY=ST==3; BV=2.6 if TOY else 1.0
# ---------- color ----------
def lin(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
PAL={ # por estilo: 1 realista · 2 anime · 3 juguete · 4 papel
 'piso':['#5b3520','#a9683c','#d99a63','#c08a5a'],'madera':['#4a2a19','#8a5230','#b9703f','#9a6440'],'oscura':['#27160e','#5a3424','#7d4a33','#5f3f2e'],
 'zocalo':['#17352c','#2f6a57','#3f9c86','#4f7d6a'],'muro':['#8a5a38','#e0a870','#ffd8a8','#e9d3ae'],'techo':['#33201a','#6b4334','#c98f6b','#8a6a52'],
 'cuero':['#6b1f1a','#b5443a','#ef6a5a','#b8553f'],'laton':['#c08a3c','#e0ae55','#f4c152','#cf9f4e'],'tela':['#1f4a45','#3b8a7e','#58b9aa','#5e9183'],
 'alfombra':['#5a1d22','#a63f45','#e8786b','#a9503f'],'crema':['#e6d6ba','#fff0d2','#fff3de','#f6ead0'],'negro':['#0d0b0b','#33262b','#4a3a44','#3a2f2b'],
 'marmol':['#d9cfc0','#f6e9d6','#fff5e6','#f3e8d2'],'planta':['#234a24','#4f9a4a','#66c06a','#6f9460'],'barro':['#8c4a2c','#cf7447','#f08a58','#c07a52']}
def P(k): return PAL[k][ST-1]
M={}
def mat(name,hexc,rough=.6,metal=0,kind=None,emis=0,scale=1,alpha=1,trans=0,coat=0):
    key=(name,hexc,rough,metal,kind,emis,scale)
    if key in M: return M[key]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N.get('Principled BSDF'); c=lin(hexc)
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if TOY and not metal and not trans: b.inputs['Roughness'].default_value=.42; b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.05,.03,.02); b.inputs['Coat Weight'].default_value=.25
    if trans: b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.45
    if emis: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emis
    if kind and ST in(1,2):
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mp.inputs[0]); no=N.new('ShaderNodeTexNoise'); L.new(mp.outputs[0],no.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; k=.55 if ST==1 else .25
        mx.inputs[6].default_value=tuple(x*(1-k) for x in c[:3])+(1,); mx.inputs[7].default_value=tuple(min(1,x*(1+k*.8)) for x in c[:3])+(1,)
        if kind=='wood': mp.inputs['Scale'].default_value=(14*scale,1.6*scale,14*scale); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=8; no.inputs['Distortion'].default_value=1.2
        if kind=='woodz': mp.inputs['Scale'].default_value=(14*scale,14*scale,1.4*scale); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=8; no.inputs['Distortion'].default_value=1.2
        if kind=='woodx': mp.inputs['Scale'].default_value=(1.6*scale,14*scale,14*scale); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=8; no.inputs['Distortion'].default_value=1.2
        if kind=='plaster': no.inputs['Scale'].default_value=1.7*scale; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.65
        if kind=='marble': no.inputs['Scale'].default_value=3; no.inputs['Detail'].default_value=10; no.inputs['Distortion'].default_value=2.5
        if kind=='fabric': no.inputs['Scale'].default_value=60; no.inputs['Detail'].default_value=2
        r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; L.new(no.outputs[0],r.inputs[0]); L.new(r.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color'])
        if ST==1:
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.18 if kind!='fabric' else .3; bp.inputs['Distance'].default_value=.004; L.new(no.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
            rr=N.new('ShaderNodeMapRange'); rr.inputs[3].default_value=max(.05,rough-.12); rr.inputs[4].default_value=min(1,rough+.15); L.new(no.outputs[0],rr.inputs[0]); L.new(rr.outputs[0],b.inputs['Roughness'])
    M[key]=m; return m
wood=lambda k='madera',ax='wood',r=.45: mat(k+ax,P(k),r,kind=ax,coat=.15 if ST==1 else 0)
# ---------- geometría ----------
def obj(name,me,m=None,loc=(0,0,0),rot=(0,0,0),smooth=True):
    o=bpy.data.objects.new(name,me); COL.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def bevel(o,w,seg=3):
    if w<=0: return o
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg if not TOY else 4; b.limit_method='ANGLE'; b.angle_limit=.6; b.harden_normals=True; return o
def box(size,loc,m,bv=.008,rot=(0,0,0)):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    return bevel(obj('c',me,m,loc,rot),min(bv*BV,min(size)*.45))
def cyl(r,h,loc,m,rot=(0,0,0),r2=None,bv=.006,n=48):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h); me=bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free()
    return bevel(obj('k',me,m,loc,rot),min(bv*BV,h*.45,r*.45))
def bar(a,b,r,m,n=16,r2=None):
    a,b=V(a),V(b); d=b-a; return cyl(r,d.length,(a+b)/2,m,d.to_track_quat('Z','Y').to_euler(),r2=r2,bv=0,n=n)
def sph(r,loc,m,sc=(1,1,1),rot=(0,0,0)):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r); bmesh.ops.scale(bm,vec=sc,verts=bm.verts); me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); return obj('s',me,m,loc,rot)
def lathe(pr,loc,m,n=40,rot=(0,0,0),sc=1):
    vs=[];fs=[]; k=len(pr)
    for i in range(n):
        t=2*math.pi*i/n
        for r,z in pr: vs.append((r*math.cos(t)*sc,r*math.sin(t)*sc,z*sc))
    for i in range(n):
        for j in range(k-1): a=i*k+j; b=((i+1)%n)*k+j; fs.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.validate(); return obj('l',me,m,loc,rot)
def tor(R,r,loc,m,rot=(0,0,0),a=40,b=12):
    vs=[((R+r*math.cos(2*math.pi*j/b))*math.cos(2*math.pi*i/a),(R+r*math.cos(2*math.pi*j/b))*math.sin(2*math.pi*i/a),r*math.sin(2*math.pi*j/b)) for i in range(a) for j in range(b)]
    fs=[(i*b+j,((i+1)%a)*b+j,((i+1)%a)*b+(j+1)%b,i*b+(j+1)%b) for i in range(a) for j in range(b)]
    me=bpy.data.meshes.new('t'); me.from_pydata(vs,[],fs); return obj('t',me,m,loc,rot)
import numpy as np
ICO=None
def blob(parts,m,vox=.012,sm=6,loc=(0,0,0),rot=(0,0,0),parent=None):
    """cápsulas (a,b,ra,rb) y esferas (c,r,(sx,sy,sz)) fundidas en una sola piel"""
    global ICO
    if ICO is None:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); bm.verts.index_update(); ICO=(np.array([v.co[:] for v in bm.verts]),np.array([[v.index for v in f.verts] for f in bm.faces])); bm.free()
    VV=[];FF=[]
    def sp(c,r,s=(1,1,1)): FF.append(ICO[1]+len(VV)*len(ICO[0])); VV.append(ICO[0]*r*np.array(s)+np.array(c[:]))
    for p in parts:
        if len(p)==4:
            a,b=V(p[0]),V(p[1]); n=max(2,int((b-a).length/(min(p[2],p[3])*.35))+1)
            for i in range(n+1): t=i/n; sp(a.lerp(b,t),p[2]*(1-t)+p[3]*t)
        else: sp(V(p[0]),p[1],p[2] if len(p)>2 else (1,1,1))
    me=bpy.data.meshes.new('b'); me.from_pydata(np.concatenate(VV).tolist(),[],np.concatenate(FF).tolist()); o=obj('b',me,m,loc,rot); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    q=o.modifiers.new('s','SMOOTH'); q.iterations=sm; q.factor=.6
    if parent: o.parent=parent
    return o
def light(kind,loc,e,c,size=.1,rot=(0,0,0),sy=None):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=lin(c)[:3]
    if kind=='AREA': l.size=size; (setattr(l,'shape','RECTANGLE'),setattr(l,'size_y',sy)) if sy else None
    elif kind=='SUN': l.angle=size
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=rot; COL.objects.link(o); return o
X0,X1,Y0,Y1,Z1=-3.5,3.5,-3.2,6.6,3.25
br=mat('laton',P('laton'),.28,1); ne=mat('negro',P('negro'),.5); cr=mat('crema',P('crema'),.7)
# ---------- cascarón ----------
pl=[]
wd=.15 if not TOY else .3
x=X0; i=0
while x<X1-.001:
    y=Y0-random.random()*1.5
    while y<Y1:
        L=random.uniform(1.4,2.4) if not TOY else 2.2; h=random.uniform(.82,1.18); c=lin(P('piso')); hx='#%02x%02x%02x'%tuple(int(max(0,min(1,v*h))**(1/2.2)*255) for v in c[:3])
        a,b=max(y,Y0),min(y+L,Y1)
        if b-a>.02: o=box((wd-.004,b-a-.004,.04),(x+wd/2,(a+b)/2,-.02),mat('piso%d'%(int(h*20)),hx,.38,kind='wood',coat=.2),.003); 
        y+=L
    x+=wd
box((7.4,10,.05),(0,1.7,-.07),ne,0)
muro=mat('muro',P('muro'),.9,kind='plaster'); zoc=mat('zocalo',P('zocalo'),.5,kind='woodz' if ST==1 else None)
ZH=1.05
wy0,wy1,wz0,wz1=2.5,5.5,.9,2.8   # ventana izquierda
# derecha y fondo
box((.12,Y1-Y0,Z1),(X1+.06,(Y0+Y1)/2,Z1/2),muro,0); box((7.2,.12,Z1),(0,Y1+.06,Z1/2),muro,0)
for a,b,c,d in ((Y0,wy0,0,Z1),(wy1,Y1,0,Z1),(wy0,wy1,0,wz0),(wy0,wy1,wz1,Z1)): box((.12,b-a,d-c),(X0-.06,(a+b)/2,(c+d)/2),muro,0)
def panel(x,y,n,l,ax):
    for k in range(n):
        t=(k+.5)*l/n
        for (w,e,mm) in ((l/n-.05,.03,zoc),(l/n-.22,.045,zoc)):
            hh=ZH-.12 if e<.04 else ZH-.38
            box((e,w,hh) if ax=='y' else (w,e,hh),(x,y+t,.08+(ZH-.12)/2) if ax=='y' else (x+t,y,.08+(ZH-.12)/2),mm,.012)
panel(X1-.015,Y0,11,Y1-Y0,'y'); panel(X0+.015,Y0,11,Y1-Y0,'y'); panel(X0,Y1-.015,8,7,'x')
for sx in (X0+.03,X1-.03):
    box((.07,Y1-Y0,.06),(sx,(Y0+Y1)/2,ZH),wood('oscura'),.012); box((.05,Y1-Y0,.12),(sx,(Y0+Y1)/2,.06),wood('oscura'),.01)
box((7,.07,.06),(0,Y1-.03,ZH),wood('oscura','woodx'),.012)
box((7.2,Y1-Y0,.1),(0,(Y0+Y1)/2,Z1+.05),mat('techo',P('techo'),.9,kind='plaster'),0)
for y in (-.2,1.6,3.4,5.2): box((7,.2,.2),(0,y,Z1-.1),wood('oscura','woodx'),.02)
for x in (-1.75,1.75): box((.14,Y1-Y0,.12),(x,(Y0+Y1)/2,Z1-.06),wood('oscura'),.015)
# ventana
wm=wood('oscura','woodz')
for y in (wy0,wy1): box((.2,.1,wz1-wz0+.1),(X0,y,(wz0+wz1)/2),wm,.012)
for z in (wz0,wz1): box((.24,wy1-wy0+.2,.1),(X0+.02,(wy0+wy1)/2,z),wood('oscura'),.012)
box((.42,wy1-wy0+.2,.05),(X0+.2,(wy0+wy1)/2,wz0+.03),wood('madera'),.015)
for k in range(1,4): box((.05,.045,wz1-wz0),(X0,wy0+(wy1-wy0)*k/4,(wz0+wz1)/2),wm,.006)
box((.05,wy1-wy0,.045),(X0,(wy0+wy1)/2,wz1-.55),wm,.006)
for y,s in ((wy0-.12,1),(wy1+.12,-1)): # cortina
    for k in range(7): cyl(.045,2.1,(X0+.13+.02*(k%2),y+s*k*.05,1.78),mat('cort',P('cuero'),.95,kind='fabric'),r2=.035,bv=0,n=14)
bar((X0+.14,wy0-.35,2.86),(X0+.14,wy1+.35,2.86),.018,br)
# cielo al atardecer y ciudad
sky=bpy.data.materials.new('sky'); sky.use_nodes=True; nt=sky.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); o_=nt.nodes.new('ShaderNodeOutputMaterial'); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],rp.inputs[0]); nt.links.new(rp.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],o_.inputs[0]); e.inputs[1].default_value={1:3.2,2:1.7,3:1.7,4:1.5}[ST]
cs={1:('#ffb25a','#ff8a4a','#c25a6a','#4a3a6a'),2:('#ffe09a','#ffb06a','#f0889a','#7a7ac8'),3:('#ffe9a8','#ffc27a','#ff9fa0','#a9a0e8'),4:('#fbe3b0','#f3c08a','#e59a86','#a8a0b8')}[ST]
rp.color_ramp.elements[0].color=lin(cs[0]); rp.color_ramp.elements[0].position=.33; rp.color_ramp.elements[1].color=lin(cs[3]); rp.color_ramp.elements[1].position=.8
for p,c in ((.44,cs[1]),(.58,cs[2])): q=rp.color_ramp.elements.new(p); q.color=lin(c)
so=box((.1,110,18),(X0-16,30,2),sky,0); so.visible_shadow=False
cm=mat('ciudad',{1:'#3a2230',2:'#8a5a72',3:'#c98a92',4:'#a77a6e'}[ST],1)
for k in range(48):
    h=random.uniform(.6,2.6); o=box((1,random.uniform(.8,1.5),h),(X0-random.uniform(9,12),-4+k*.95,h/2-1.0),cm,0); o.visible_shadow=False
    for q in range(3): 
        w=box((.05,.14,.18),(o.location.x+.52,o.location.y+random.uniform(-.3,.3),h-1.2-q*.35),mat('vent','#ffcf7a',1,emis=5),0); w.visible_shadow=False
print('t casc',time.time()-T0)
# ---------- barra ----------
bx0,bx1,by=-.35,X1,4.75
box((bx1-bx0,.5,1.02),((bx0+bx1)/2,by+.1,.51),wood('madera','woodz'),.02)
n=6
for k in range(n):
    w=(bx1-bx0)/n; cx=bx0+(k+.5)*w; box((w-.08,.04,.8),(cx,by-.16,.52),wood('oscura','woodz'),.015); box((w-.2,.05,.64),(cx,by-.17,.52),zoc,.015)
    # arcos de latón estilo art déco
    for q in range(3): 
        pts=[(cx+(w*.32-q*.06)*math.cos(t),by-.2,.5+(w*.32-q*.06)*math.sin(t)) for t in [math.pi*i/10 for i in range(11)]]
        for a,b in zip(pts,pts[1:]): bar(a,b,.006,br,8)
box((bx1-bx0+.12,.78,.06),((bx0+bx1)/2-.03,by+.06,1.06),mat('marmol',P('marmol'),.16,kind='marble',coat=.3),.018)
bar((bx0,by-.33,.2),(bx1,by-.33,.2),.022,br)
for k in range(4): bar((bx0+.3+k*1.1,by-.33,.2),(bx0+.3+k*1.1,by-.15,.2),.014,br)
# banquetas
def stool(x,y,rz=0):
    lea=mat('cuero',P('cuero'),.4,coat=.2); cyl(.19,.09,(x,y,.74),lea,bv=.035); cyl(.195,.02,(x,y,.69),br,bv=.004); cyl(.03,.62,(x,y,.38),br if ST!=3 else ne); cyl(.2,.03,(x,y,.02),br,bv=.012); tor(.15,.012,(x,y,.28),br)
    for a in (0,math.pi/2): bar((x-.15*math.cos(a),y-.15*math.sin(a),.28),(x+.15*math.cos(a),y+.15*math.sin(a),.28),.009,br)
for x in (.35,1.25,2.15,3.0): stool(x,4.05)
# estantería del fondo
sy=Y1-.17; sx0,sx1=.0,3.4
box((sx1-sx0,.36,.92),((sx0+sx1)/2,Y1-.2,.46),wood('madera','woodz'),.015); box((sx1-sx0+.06,.42,.05),((sx0+sx1)/2,Y1-.22,.94),wood('oscura','woodx'),.01)
box((sx1-sx0,.03,1.75),((sx0+sx1)/2,Y1-.02,1.85),wood('oscura','woodz'),.005)
for x in (sx0,1.13,2.27,sx1): box((.06,.32,1.8),(x,sy,1.86),wood('madera','woodz'),.01)
for z in (1.42,1.86,2.3,2.74): box((sx1-sx0,.32,.045),((sx0+sx1)/2,sy,z),wood('madera','woodx'),.008)
box((sx1-sx0+.2,.4,.14),((sx0+sx1)/2,sy,2.84),wood('oscura','woodx'),.03)
for z in (1.39,1.83,2.27): light('AREA',((sx0+sx1)/2,sy-.05,z),7 if ST==1 else 4,'#ffb765',3.2,(0,0,0),.05)
BC=['#3f6b3a','#7a3b16','#b98a3a','#2b5d6b','#8a2a2a','#c9b27a','#50306a','#d8d0c0'] if ST in(1,) else ['#5fae6a','#e08a45','#f2c45a','#4fa6bd','#e0605a','#fff0c8','#9a74c8','#f6a7a0']
bp=[[(0,0),(.036,0),(.038,.01),(.038,.16),(.03,.19),(.013,.215),(.012,.27),(.015,.272),(.015,.29),(0,.29)],[(0,0),(.045,0),(.047,.01),(.044,.1),(.03,.15),(.014,.18),(.013,.23),(.017,.235),(.017,.255),(0,.255)],[(0,0),(.032,0),(.033,.01),(.033,.12),(.033,.17),(.014,.2),(.014,.3),(.017,.3),(.017,.32),(0,.32)]]
for z in (1.445,1.885,2.325):
    x=sx0+.12
    while x<sx1-.1:
        if min(abs(x-1.13),abs(x-2.27))<.07: x+=.05; continue
        if random.random()<.8:
            c=random.choice(BC); g=mat('bot'+c,c,.08 if ST==1 else .25,trans=.75 if ST==1 else 0,coat=.4); s=random.uniform(.95,1.15)*(1.1 if TOY else 1); y=sy+random.uniform(-.04,.05); lathe(random.choice(bp),(x,y,z),g,24,sc=s); cyl(.041*s,.07*s,(x,y,z+.08*s),cr,bv=0,n=24)
        elif random.random()<.6:
            for q in range(3): lathe([(0,0),(.035,0),(.045,.07),(.042,.07),(.033,.006),(0,.006)],(x,sy-.02,z+q*.045),cr,24)
        x+=random.uniform(.095,.15)*(1.15 if TOY else 1)
# cafetera
cx,cy=.62,by+.2
met=mat('acero',{1:'#c9c4bc',2:'#d8d2d0',3:'#ff8f7d',4:'#c9bda8'}[ST],.22,1 if ST in(1,2) else 0); red=mat('caf',P('cuero'),.25,coat=.5)
box((.62,.36,.3),(cx,cy,1.33),met,.05); box((.66,.4,.05),(cx,cy,1.115),met,.02); box((.6,.34,.06),(cx,cy,1.5),red,.025)
for dx in (-.16,.16): cyl(.035,.06,(cx+dx,cy-.2,1.27),br); bar((cx+dx,cy-.2,1.245),(cx+dx,cy-.36,1.24),.013,ne)
for dx in (-.2,-.08,.05,.18): lathe([(0,0),(.03,0),(.04,.055),(.037,.055),(.028,.006),(0,.006)],(cx+dx,cy,1.53),cr,20)
bar((cx+.27,cy-.18,1.36),(cx+.31,cy-.24,1.17),.007,met)
# tazas y lámpara de barra, campana de pastel
def cup(x,y,z,m=cr,s=1):
    lathe([(0,0),(.06,.004),(.085,.012),(.082,.017),(.05,.01),(0,.01)],(x,y,z),m,32,sc=s); lathe([(0,.012),(.028,.012),(.044,.07),(.041,.07),(.026,.018),(0,.018)],(x,y,z),m,32,sc=s); cyl(.038*s,.004,(x,y,z+.06*s),mat('tinto','#2a130a',.15),bv=0); tor(.018*s,.005*s,(x+.052*s,y,z+.042*s),m,(math.pi/2,0,0))
cup(1.55,by-.12,1.09); cup(2.6,by-.1,1.09)
cyl(.15,.015,(2.95,by+.12,1.1),cr); cyl(.03,.08,(2.95,by+.12,1.14),cr); cyl(.17,.015,(2.95,by+.12,1.185),cr)
for a in range(5): cyl(.045,.05,(2.95+.1*math.cos(a*1.256),by+.12+.1*math.sin(a*1.256),1.22),mat('pan','#c98242',.7),bv=.015)
# lámparas colgantes
def pend(x,y,z,e=28):
    bar((x,y,Z1),(x,y,z+.2),.006,ne,8); lathe([(.02,.2),(.05,.19),(.09,.13),(.17,.02),(.175,0),(.168,.0),(.085,.12),(.045,.18),(.02,.185)],(x,y,z),mat('pant',P('zocalo') if ST!=3 else P('cuero'),.35,coat=.4),40); sph(.05,(x,y,z+.03),mat('bomb','#ffd08a',1,emis={1:26,2:10,3:10,4:6}[ST])); light('POINT',(x,y,z-.06),e,'#ffb565',.05)
for x in (.6,1.75,2.9): pend(x,by-.02,2.02,{1:26,2:20,3:20,4:16}[ST])
print('t barra',time.time()-T0)
# ---------- pared de llaveros ----------
LL='/home/claude/biblioteca_html/llaveros/'; todos=sorted(f for f in os.listdir(LL) if f.endswith('.webp')); sel=[31,32,16,30,65,2,67,57,38,70,11,69,54,40,5]
def img(path):
    m=bpy.data.materials.new('img'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path,check_existing=True); nt.links.new(t.outputs[0],b.inputs['Base Color']); nt.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.3; b.inputs['Coat Weight'].default_value=.3; return m
def plano(w,h,loc,rot,m):
    me=bpy.data.meshes.new('p'); me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]); u=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=c
    return obj('p',me,m,loc,rot,False)
ny0=2.05; cw,ch=.46,.44; k=0
box((.05,cw*5+.12,ch*3+.1),(X1-.03,ny0+cw*2.5,1.3+ch*1.5),wood('oscura','woodz'),.01)
for r in range(3):
    for c in range(5):
        y=ny0+cw*(c+.5); z=1.32+ch*(2.5-r)
        for a,b in (((.16,cw,.03),(0,0,ch/2)),((.16,cw,.03),(0,0,-ch/2)),((.16,.03,ch),(0,cw/2,0)),((.16,.03,ch),(0,-cw/2,0))): box(a,(X1-.1+b[0],y+b[1],z+b[2]),wood('madera','woodz'),.006)
        light('AREA',(X1-.1,y,z+ch/2-.025),.9 if ST==1 else .6,'#ffc27a',.3,(0,0,0),.06)
        if (r,c)!=(2,0) and (r,c)!=(1,4): plano(.36,.36,(X1-.105,y,z-.01),(0,0,-math.pi/2),img(LL+todos[sel[k]]))
        k+=1
# aparador y tocadiscos
ax=X1-.27; ay=3.05
box((.46,1.9,.62),(ax,ay,.47),wood('madera','wood'),.02); 
for dy in (-.8,.8):
    for dx in (-.17,.17): cyl(.022,.17,(ax+dx,ay+dy,.085),br)
for k in range(3): box((.02,.58,.5),(ax-.235,ay-.62+k*.62,.47),wood('oscura','wood'),.012); sph(.018,(ax-.255,ay-.62+k*.62+.2,.47),br)
tz=.79; ty=ay+.35
box((.4,.52,.1),(ax,ty,tz+.05),wood('oscura','wood'),.02); cyl(.17,.02,(ax,ty-.04,tz+.115),met); cyl(.155,.008,(ax,ty-.04,tz+.13),mat('vinilo','#0c0a0c' if ST!=3 else '#3a2c3a',.2),n=64); cyl(.05,.01,(ax,ty-.04,tz+.131),mat('et',P('cuero'),.5))
for r in (.08,.1,.12,.14): tor(r,.0012,(ax,ty-.04,tz+.135),met)
bar((ax-.13,ty+.2,tz+.17),(ax-.09,ty+.03,tz+.145),.006,br); cyl(.02,.07,(ax-.13,ty+.2,tz+.13),br)
# bocina
hp=[(.018,0),(.02,.1),(.028,.2),(.05,.3),(.1,.38),(.19,.44),(.215,.45),(.21,.455),(.095,.392),(.045,.31),(.022,.2),(.013,0)]
bar((ax+.12,ty+.2,tz+.1),(ax+.12,ty+.2,tz+.32),.014,br); lathe(hp,(ax+.12,ty+.2,tz+.3),br,48,rot=(math.radians(18),math.radians(-52),0))
for k in range(13):
    c=random.choice(['#8a2a2a','#1f4a5a','#c98a2a','#2a4a2a','#d8c8a0','#5a2a4a']) if ST==1 else random.choice(['#e0605a','#4fa6bd','#f2c45a','#6fb07a','#fff0c8','#a57ac0']); box((.3,.022,.3),(ax+.02,ay-.75+k*.033,tz+.16),mat('lp'+c,c,.6),.002,(math.radians(-6),0,0))
box((.34,.03,.34),(ax,ay-.27,tz+.17),wood('madera'),.006)
# ---------- mesa de la ventana, sillones y gato ----------
def mesa(x,y,r=.42,z=.7):
    cyl(r,.045,(x,y,z),wood('madera'),bv=.015,n=64); cyl(r+.006,.018,(x,y,z-.005),br,n=64); cyl(.03,z,(x,y,z/2),ne); lathe([(0,0),(.24,0),(.24,.02),(.06,.05),(.03,.1),(0,.1)],(x,y,0),ne)
def sillon(x,y,rz):
    e=bpy.data.objects.new('e',None); COL.objects.link(e); T=mat('tela',P('tela'),.9,kind='fabric')
    q=[box((.66,.62,.2),(0,0,.36),T,.07),box((.66,.18,.62),(0,.28,.62),T,.08,(math.radians(-10),0,0)),box((.14,.6,.34),(-.33,0,.5),T,.06),box((.14,.6,.34),(.33,0,.5),T,.06),box((.5,.5,.1),(0,-.03,.49),T,.045)]+[cyl(.022,.27,(a,b,.13),wood('oscura','woodz'),r2=.03) for a in(-.27,.27) for b in(-.25,.25)]+[box((.36,.12,.34),(.02,.13,.7),mat('coj',P('laton'),.95,kind='fabric'),.055,(math.radians(-16),.12,0))]
    for o in q: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rz)
mx,my=-2.45,3.75
def grupo(k,n0):
    for o in list(COL.objects)[n0:]: o.pass_index=k
n0=len(COL.objects); mesa(mx,my); nm=len(COL.objects); grupo(2,n0); n0=nm; sillon(mx+.05,my+.98,.12); grupo(3,n0); n0=len(COL.objects); sillon(mx-.05,my-1.02,math.pi-.25); grupo(1,n0); n0=len(COL.objects)
# lamparita
lz=.725; lathe([(0,0),(.07,0),(.07,.015),(.02,.03),(.014,.06),(.014,.2),(0,.2)],(mx+.24,my+.18,lz),br); lathe([(.055,.33),(.115,.17),(.112,.17),(.052,.33)],(mx+.24,my+.18,lz),mat('pantalla','#ffdca0',1,emis={1:3.2,2:1.8,3:1.8,4:1.2}[ST])); light('POINT',(mx+.24,my+.18,lz+.24),{1:11,2:9,3:9,4:7}[ST],'#ffb565',.06)
cup(mx+.27,my-.22,lz,s=1.15); 
for k,(c,w) in enumerate((('cuero',.2),('zocalo',.18))): box((.15,w,.03),(mx-.05,my+.3-.0*k,lz+.017+k*.032),mat('lib'+c,P(c),.6),.004,(0,0,.3+k*.3))
gm=mat('gato',{1:'#b8652a',2:'#f0924a',3:'#ffa85c',4:'#d98a4f'}[ST],.9,kind='fabric'); gc=mat('gatoc',P('crema'),.9)
gx,gy,gz=mx-.12,my+.06,lz; gs=1.12 if not TOY else 1.3
gl=[((gx+.15*gs*math.cos(t),gy+.12*gs*math.sin(t),gz+.07*gs),.075*gs) for t in [i*.33 for i in range(-1,13)]]
blob(gl+[((gx,gy,gz+.075*gs),.1*gs,(1.25,1.05,.8))],gm,.008,8)
hx,hy=gx+.1*gs,gy-.19*gs
blob([((hx,hy,gz+.085*gs),.078*gs,(1.12,1,.88)),((hx+.036*gs,hy+.005,gz+.13*gs),(hx+.062*gs,hy+.008,gz+.195*gs),.03*gs,.008),((hx-.036*gs,hy+.005,gz+.13*gs),(hx-.062*gs,hy+.008,gz+.195*gs),.03*gs,.008)],gm,.005,4)
sph(.027*gs,(hx,hy-.068*gs,gz+.066*gs),gc,(1.2,.7,.75)); sph(.007*gs,(hx,hy-.09*gs,gz+.078*gs),mat('nariz','#d9806f',.4))
for s in (-1,1): tor(.012*gs,.0022*gs,(hx+s*.028*gs,hy-.072*gs,gz+.094*gs),ne,(math.pi/2,0,0))
blob([((gx+.17*gs*math.cos(t),gy+.15*gs*math.sin(t),gz+.035),(gx+.17*gs*math.cos(t+.25),gy+.15*gs*math.sin(t+.25),gz+.035),.026*gs,.024*gs) for t in [3.6+i*.25 for i in range(6)]],gm,.007,4)
print('t gato',time.time()-T0)
grupo(2,n0)
# ---------- piano y contrabajo ----------
px,pyy=-2.35,Y1-.36
pm=mat('piano',{1:'#1a0f0c',2:'#4a2b2a',3:'#6a4a5a',4:'#4f382e'}[ST],.18,coat=.6)
box((1.5,.42,1.22),(px,pyy,.61),pm,.02); box((1.56,.48,.05),(px,pyy,1.24),pm,.015); box((1.5,.36,.09),(px,pyy-.36,.72),pm,.015); box((1.4,.2,.02),(px,pyy-.4,.775),mat('tecla','#fff4dc',.3),.004)
for k in range(28):
    if k%7 not in(2,6): box((.022,.12,.025),(px-.68+k*.05,pyy-.36,.795),ne,.003)
for s in(-1,1): box((.08,.3,.7),(px+s*.7,pyy-.36,.35),pm,.015)
box((.6,.03,.3),(px,pyy-.23,1.06),wood('madera','woodx'),.01,(math.radians(-14),0,0)); box((.4,.01,.27),(px,pyy-.26,1.08),cr,0,(math.radians(-14),0,0))
box((.7,.32,.07),(px,pyy-.95,.5),mat('cuero',P('cuero'),.4,coat=.2),.03)
for a in(-.3,.3):
    for b in(-.12,.12): cyl(.018,.47,(px+a,pyy-.95+b,.235),pm)
lathe([(0,0),(.05,0),(.05,.01),(.012,.02),(.012,.16),(0,.16)],(px+.5,pyy,1.265),br); lathe([(.05,.28),(.1,.14),(.097,.14),(.047,.28)],(px+.5,pyy,1.265),mat('pantalla','#ffdca0',1,emis={1:3.2,2:1.8,3:1.8,4:1.2}[ST])); light('POINT',(px+.5,pyy-.03,1.47),{1:9,2:8,3:8,4:6}[ST],'#ffb565',.05)
bz=bpy.data.objects.new('cb',None); COL.objects.link(bz); cbm=mat('cbajo',{1:'#8a3c14',2:'#d47a3c',3:'#f0904e',4:'#b8703f'}[ST],.22,kind='woodz',coat=.6)
o=blob([((0,0,.42),.27,(1,.36,1)),((0,0,.62),.2,(1,.42,1)),((0,0,.88),.19,(1,.42,1.05))],cbm,.014,5); o.parent=bz
for q in [box((.05,.045,.75),(0,-.1,1.35),ne,.01),box((.06,.09,.2),(0,-.03,1.78),cbm,.02),bar((0,0,.15),(0,0,0),.01,met),box((.14,.03,.12),(0,-.12,.6),cr,.008),box((.09,.03,.24),(0,-.12,.36),ne,.01)]+[bar((s*.014,-.135,.4),(s*.012,-.125,1.72),.0025,br,6) for s in(-1.5,-.5,.5,1.5)]+[bar((s*.1,-.108,.5),(s*.08,-.108,.68),.007,ne,8) for s in(-1,1)]: q.parent=bz
bz.location=(-1.05,Y1-.42,.02); bz.rotation_euler=(math.radians(-9),math.radians(7),.12)
# cuadros, espejo, reloj, planta
def cuadro(x,z,w,h,c1,c2):
    box((w,.04,h),(x,Y1-.02,z),br if ST==1 else wood('madera','woodx'),.01); box((w-.07,.02,h-.07),(x,Y1-.045,z),mat('q'+c1,c1,.8),0); cyl(min(w,h)*.22,.01,(x,Y1-.058,z+.02),mat('q'+c2,c2,.8),(math.pi/2,0,0),bv=0)
cuadro(-2.95,1.95,.42,.55,'#26424a','#e0a850'); cuadro(-2.35,2.15,.5,.65,'#7a2f28','#f0d8a8'); cuadro(-1.72,1.92,.42,.5,'#d9c49a','#31544a'); cuadro(-1.0,2.25,.44,.44,'#1f3a36','#d8743c'); cuadro(-.42,2.0,.36,.5,'#e6d6ba','#a63f35')
def planta(x,y,z,s=1,n=16):
    lathe([(0,0),(.12,0),(.17,.26),(.19,.27),(.19,.3),(.16,.3),(.15,.27),(0,.27)],(x,y,z),mat('barro',P('barro'),.8),32,sc=s)
    lm=mat('hoja',P('planta'),.5); 
    for k in range(n):
        a=k*2.4; el=random.uniform(.35,1.2); L=random.uniform(.45,.85)*s; vs=[];fs=[]; sg=9
        for i in range(sg+1):
            t=i/sg; r=L*t*math.cos(el*(1-t*.55)); h=L*t*math.sin(el)*(1.3-t*.75); w=.065*s*math.sin(math.pi*min(1,t*.93+.05))**.8*(1.5 if TOY else 1)
            c=V((r*math.cos(a),r*math.sin(a),h)); d=V((-math.sin(a),math.cos(a),0))*w; vs+=[c-d+V((0,0,.012*s)),c,c+d+V((0,0,.012*s))]
        for i in range(sg): b=i*3; fs+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); o=obj('h',me,lm,(x,y,z+.27*s)); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.006 if not TOY else .03
planta(-3.12,5.35,0,1.15,20); n0=len(COL.objects); planta(-.75,4.95,0,.8,12); grupo(4,n0); planta(3.15,5.05-.0,1.09,.45,12); planta(X0+.2,2.35,wz0+.05,.5,12)
# alfombra
def ell(rx,ry,z,m,loc): o=cyl(1,.012,(loc[0],loc[1],z),m,bv=0,n=96); o.scale=(rx,ry,1)
al=mat('alf',P('alfombra'),1,kind='fabric')
ell(1.55,1.15,.006,al,(-.1,2.35)); ell(1.42,1.03,.0085,mat('alf2',P('laton'),1),(-.1,2.35)); ell(1.38,.99,.011,al,(-.1,2.35)); ell(.8,.55,.0135,mat('alf3',P('zocalo'),1,kind='fabric'),(-.1,2.35)); ell(.74,.49,.016,al,(-.1,2.35))
# apliques de pared
for y in (1.6,4.75): 
    box((.03,.1,.2),(X1-.02,y,1.95),br,.01); lathe([(.05,.0),(.085,.16),(.082,.16),(.047,0)],(X1-.13,y,1.92),mat('pantalla','#ffdca0',1,emis={1:3.2,2:1.8,3:1.8,4:1.2}[ST])); light('POINT',(X1-.15,y,2.05),{1:14,2:7,3:7,4:5}[ST],'#ffb565',.05)
print('t cosas',time.time()-T0)
# ---------- personas ----------
SK=['#d9a07a','#f4c6a0','#ffd0ac','#efc7a0'][ST-1]; SK2=['#c48a64','#eab892','#f7bf98','#e6b88f'][ST-1]
def persona(loc,rz,HT,hh,fat,kind,fem=False):
    e=bpy.data.objects.new('per',None); COL.objects.link(e); hb=HT-hh*.98; hip=.54*hb; sh=.945*hb; f=fat; vx=.011
    sw=.155*f; R=lambda *a:blob(*a,parent=e) if False else None
    def B(p,m,v=vx,s=6): return blob(p,m,v,s,parent=e)
    sk=mat('piel'+kind,SK if kind=='yo' else SK2,.55); r=hh/2; hz=hb+r*1.0
    # cabeza y cuello
    B([((0,0,hz),r*.86,(.88,.97,1.06)),((0,-r*.12,hz-r*.45),r*.6,(.92,1,.8)),((0,.01,hb+r*.15),(0,.012,sh-.02),r*.44,r*.5)],sk,.008)
    for s in(-1,1): B([((s*r*.78,.012,hz-r*.08),r*.18,(.5,.9,1.3))],sk,.005,2)
    if kind=='yo':
        ch=mat('chaq',{1:'#2c4a5a',2:'#3f7a9a',3:'#4aa3c9',4:'#5a8a9a'}[ST],.85,kind='fabric'); pt=mat('pant',{1:'#2a2522',2:'#4a4250',3:'#5b5470',4:'#5a4a42'}[ST],.9,kind='fabric'); za=mat('zap',{1:'#c9b79a',2:'#fff0d8',3:'#fff3de',4:'#f3e2c0'}[ST],.7); pe=mat('pelo',{1:'#22130c',2:'#4a2a22',3:'#5e3626',4:'#4a3026'}[ST],.5)
        fy=[.03,-.05]
        B([((0,0,hip),.125*f,(1.05,.85,.8))]+[q for s,y in((-1,.0),(1,.0)) for q in (((s*.075*f,0,hip-.02),(s*.085*f,fy[s>0]*.5,hip*.52),.082*f,.062*f),((s*.085*f,fy[s>0]*.5,hip*.52),(s*.088*f,fy[s>0]+.01,.09),.062*f,.055*f))],pt)
        for s in(-1,1): B([((s*.09*f,fy[s>0]+.03,.05),(s*.095*f,fy[s>0]-.11,.042),.05*f,.045*f)],za,.008); box((.1*f,.25*f,.025),(s*.093*f,fy[s>0]-.04,.013),cr,.012).parent=e
        B([((0,.005,hip+.06),(0,.0,sh-.12),.14*f,.15*f),((-.07*f,0,sh-.07),(.07*f,0,sh-.07),.105*f,.105*f)]+[q for s in(-1,1) for q in (((s*sw*.9,0,sh-.05),(s*(sw+.075),.02,sh-.05-.27*hb*.72),.068*f,.055*f),((s*(sw+.075),.02,sh-.05-.27*hb*.72),(s*(sw+.05),-.09,hip-.02),.054*f,.045*f))]+[((0,.06,sh+.01),.1*f,(1.15,.8,.6))],ch)
        for s in(-1,1): B([((s*(sw+.048),-.105,hip-.05),.042*f,(.8,1,1.2))],sk,.006,3)
        # bufanda, morral con llavero
        bu=mat('buf',{1:'#b0702a',2:'#f0b04a',3:'#ffc455',4:'#d99a4a'}[ST],.95,kind='fabric')
        t=tor(r*.52+.012,.042*f,(0,.0,sh+.055),bu,(.12,0,0)); t.parent=e; t.scale=(1.05,1,1.25)
        mo=mat('morral',{1:'#6b3a20',2:'#b8603a',3:'#ee7f56',4:'#b5673f'}[ST],.75,kind='fabric'); q=[box((.3*f,.15*f,.4*hb*.7),(0,.19*f,sh-.27*hb*.8),mo,.055),box((.31*f,.165*f,.15),(0,.192*f,sh-.115*hb-.0),mo,.05),box((.22*f,.06,.14),(0,.285*f,sh-.37*hb*.8),mo,.03),box((.035,.02,.12),(-.07*f,.283*f,sh-.21*hb*.8),mat('cor',P('laton'),.6),.006),box((.035,.02,.12),(.07*f,.283*f,sh-.21*hb*.8),mat('cor',P('laton'),.6),.006)]
        for o in q: o.parent=e
        l=plano(.13,.13,(.135*f,.292*f,sh-.42*hb*.8),(0,.15,math.pi),img(LL+todos[39-1])); l.parent=e
        # pelo: casquete y mechones
        ps=[((0,r*.06,hz+r*.16),r*.98,(.97,.98,1.0)),((0,r*.38,hz-r*.2),r*.72,(1.08,.75,1.05))]
        random.seed(3)
        NM=10 if not TOY else 7
        for k in range(3*NM):
            a=math.pi/2+(k%NM-(NM-1)/2+(k//NM%2)*.5*TOY)*4.2/NM; lv=k//NM; z0=[.62,.2,-.2][lv]; q=[.72,.97,.95][lv]; p=V((q*math.cos(a)*r*.93,r*.06+q*math.sin(a)*r*.93,hz+z0*r)); dd=V((math.cos(a)*.22+random.uniform(-.25,.25),math.sin(a)*.22,-1)).normalized()*r*random.uniform(.5,.72); ps.append((p,p+dd,r*(.27 if not TOY else .36),r*(.06 if not TOY else .12)))
        ps+=[((r*.05,.0,hz+r*1.0),(r*.4,-r*.1,hz+r*1.2),r*.16,r*.03),((-.05*r,.1*r,hz+r*1.0),(-r*.35,r*.2,hz+r*1.17),r*.15,r*.03)]
        B(ps,pe,.0075 if not TOY else .011,4 if not TOY else 12)
    else:
        ca=mat('camisa',{1:'#e2d8c6',2:'#fff4e2',3:'#fff6e8',4:'#faf0da'}[ST],.85); ch=mat('chaleco',{1:'#2a1a1c',2:'#5a3440',3:'#7a4a5e',4:'#5e4038'}[ST],.7,kind='fabric'); ho=.0
        el=[(s*(sw+.09),-.0,sh-.29*hb*.75) for s in(-1,1)]; ha=[(-.1,-.27,sh-.27*hb*.8),(.07,-.27,sh-.24*hb*.8)]
        B([((0,0,hip),(0,.0,sh-.1),.15*f,.155*f),((-.08*f,0,sh-.06),(.08*f,0,sh-.06),.1*f,.1*f)]+[q for i,s in enumerate((-1,1)) for q in (((s*sw*.95,0,sh-.05),el[i],.066*f,.056*f),(el[i],ha[i],.054*f,.042*f))],ca)
        B([((0,-.005,hip+.0),(0,-.005,sh-.14),.163*f,.166*f),((-.1*f,.0,sh-.075),(.1*f,.0,sh-.075),.103*f,.103*f)],ch)
        B([((0,-.13*f,sh-.03),(0,-.155*f,sh-.17),.05*f,.012)],ca,.007,2)
        for h in ha: B([(h,.044*f,(1,1.1,.95))],sk,.006,3)
        lathe([(0,.0),(.03,0),(.044,.07),(.041,.07),(.028,.006),(0,.006)],(-.03,-.3,sh-.26*hb*.8),cr,28,(1.1,0,.9)).parent=e
        box((.13,.02,.1),(.07,-.31,sh-.29*hb*.8),mat('trapo','#f0e2c8',1),.01,(.3,.2,.3)).parent=e
        paj=mat('paj',P('cuero'),.6); zc=sh+.035
        for s in(-1,1): sph(.032*f,(s*.035,-r*.42-.055,zc-.01),paj,(1.25,.6,.85)).parent=e
        sph(.014,(0,-r*.42-.07,zc-.01),paj).parent=e
        for k in range(3): sph(.009,(0,-.17*f,sh-.17-k*.07),br).parent=e
        gr=mat('cana',{1:'#8d867e',2:'#cfc6d6',3:'#e9ecf4',4:'#c9c2ba'}[ST],.7)
        fy_=-r*.83
        for s in(-1,1):
            sph(r*.085,(s*r*.32,fy_+.004,hz-r*.02),ne,(1,.5,1.15 if ST!=1 else .85)).parent=e
            B([((s*r*.18,fy_-.0,hz+r*.24),(s*r*.48,fy_+r*.1,hz+r*.22),r*.055,r*.04)],gr,.004,1)
            t=tor(r*.2,r*.022,(s*r*.32,fy_-.012,hz-r*.03),br,(math.pi/2,0,0)); t.parent=e
        bar((-r*.12,fy_-.014,hz-.0),(r*.12,fy_-.014,hz),r*.02,br,8).parent=e
        B([((0,fy_+.004,hz-r*.1),(0,fy_-r*.12,hz-r*.26),r*.07,r*.115)],sk,.005,2)
        if ST>1 : 
            for s in(-1,1): sph(r*.13,(s*r*.5,fy_+r*.17,hz-r*.3),mat('rub',{2:'#f09a80',3:'#ff9d8c',4:'#dc8f70'}[ST],.8),(1,.35,.7)).parent=e
        if not fem:
            B([((0,fy_-r*.03,hz-r*.42),(s*r*.36,fy_+r*.1,hz-r*.5),r*.12,r*.05) for s in(-1,1)],gr,.005,2)
            B([((0,-r*.35,hz-r*.78),r*.5,(1.02,.95,.62))]+[((s*r*.7,-r*.12,hz-r*.35),(s*r*.5,-r*.4,hz-r*.75),r*.15,r*.22) for s in(-1,1)],gr,.007,3)
            B([((0,r*.2,hz+r*.22),r*.86,(1.03,.95,.9)),((0,r*.45,hz-r*.15),r*.6,(1.15,.7,1))]+[((x*r,-r*.6,hz+r*.5),(x*r*1.1,r*.25,hz+r*.72),r*.13,r*.24) for x in(-.45,-.15,.15,.45)]+[((s*r*.8,-r*.1,hz-r*.25),(s*r*.82,r*.2,hz+r*.3),r*.1,r*.2) for s in(-1,1)],gr,.0075,5)
        else:
            tor(r*.17,r*.02,(0,fy_+.01,hz-r*.5),mat('boca','#b0564a',.6),(math.pi/2,0,0)).scale=(1.2,.45,1)
            o=[x for x in COL.objects if x.type=='MESH'][-1]
            B([((0,r*.2,hz+r*.22),r*.9,(1.04,.95,.95)),((0,r*.35,hz+r*1.05),r*.42,(1,1,.9))]+[((s*r*.1,-r*.62,hz+r*.68),(s*r*.78,-r*.2,hz-r*.1),r*.2,r*.12) for s in(-1,1)],gr,.0075,3)
    e.location=loc; e.rotation_euler=(0,0,rz); return e

MODO=A.get('modo','fondo'); EXPR=A.get('expr','feliz')
def arco(c,w,h,g,m,e,n=9,y=0):
    pts=[V((c[0]+w*(2*k/n-1),c[1]+y*(2*k/n-1)**2,c[2]-h*(1-(2*k/n-1)**2))) for k in range(n+1)]
    for a,b in zip(pts,pts[1:]): bar(a,b,g,m,8).parent=e
    for q in(pts[0],pts[-1]): sph(g,q,m).parent=e
def cara(e,r,hz,sk,pe,expr='feliz'):
    ng=mat('ojo','#1c0f0a',.12,coat=1); bl=mat('brilloojo','#ffffff',.3,emis=1.2); fy=-r*.86; oz=hz-r*.02; bo=mat('boca','#6b2418',.6)
    for s in(-1,1):
        x=s*r*.34
        if expr=='parpadeo': arco((x,fy-r*.02,oz+r*.0),r*.13,r*.07,r*.024,ng,e)
        else:
            sph(r*.105,(x,fy+r*.03,oz),ng,(.95,.45,1.3)).parent=e; sph(r*.03,(x+r*.035,fy-r*.02,oz+r*.055),bl).parent=e
        up=r*.06 if expr in('habla','sorpresa') else 0
        blob([((x-s*r*.13,fy+r*.0,oz+r*.29+up),(x+s*r*.14,fy+r*.08,oz+r*.27+up),r*.038,r*.028)],pe,.005,1,parent=e)
        sph(r*.14,(s*r*.52,fy+r*.17,hz-r*.27),mat('rub','#c9694a',.8),(1,.3,.62)).parent=e
    blob([((0,fy+r*.0,hz-r*.12),(0,fy-r*.1,hz-r*.24),r*.055,r*.09)],sk,.005,2,parent=e)
    if expr=='habla':
        sph(r*.12,(0,fy+r*.03,hz-r*.5),bo,(1.15,.4,.8)).parent=e; sph(r*.07,(0,fy+r*.0,hz-r*.555),mat('leng','#c9604e',.6),(1.2,.4,.5)).parent=e
    else: arco((0,fy+r*.03,hz-r*.42),r*(.2 if expr!='seria' else .1),r*(.1 if expr!='seria' else .02),r*.026,bo,e,y=r*.05)
def cabeza(e,r,hz,hb,sh,sk):
    blob([((0,0,hz),r*.88,(.95,.97,1.04)),((0,-r*.1,hz-r*.42),r*.64,(.98,1,.82)),((0,.01,hb+r*.15),(0,.012,sh-.03),r*.42,r*.5)],sk,.007,8,parent=e)
    for s in(-1,1): blob([((s*r*.88,.012,hz-r*.1),r*.19,(.5,.9,1.3))],sk,.005,2,parent=e)
def yo(loc,rz,ph=None,HT=1.68,hh=.31):
    e=bpy.data.objects.new('yo',None); COL.objects.link(e); hb=HT-hh; hip=.54*hb; sh=.945*hb; r=hh/2; hz=hb+r; B=lambda p,m,v=.011,k=7:blob(p,m,v,k,parent=e)
    sk=mat('pielyo','#dba480',.55); ch=mat('chaq','#2f5568',.85,kind='fabric'); ch2=mat('chaq2','#24424f',.9); pt=mat('pantyo','#3a3230',.9); za=mat('zap','#d8c6a8',.7); su=mat('suela','#f2e8d4',.7); pe=mat('pelo','#2a170f',.45); bu=mat('buf','#c07a2c',.95,kind='fabric'); mo=mat('morral','#7a4222',.7); co=mat('cor','#c79a4e',.5)
    lt=hip*.47; ls=hip*.45; J=[]
    for s in(-1,1):
        if ph is None: th,kn=(.05*s,.06)
        else: p=2*math.pi*ph+(0 if s<0 else math.pi); th=.4*math.sin(p); kn=.1+.8*max(0,math.cos(p))**1.3
        h=V((s*.078,0,hip-.02)); k=h+V((s*.004,-math.sin(th),-math.cos(th)))*lt; a=th-kn; t=k+V((s*.004,-math.sin(a),-math.cos(a)))*ls; J.append((h,k,t,a if ph is not None else 0,th))
    pies=[]
    for s,(h,k,t,a,th) in zip((-1,1),J):
        q=a*.75; pies.append(min(t.z-.075, (t+V((0,-math.cos(q)*.13,math.sin(-q)*-.13))).z-.06))
    dz=-min(pies); up=V((0,0,dz)); lean=.05 if ph is not None else 0
    up2=lambda v:V(v)+up
    B([((0,0,hip+dz),.13,(1.05,.85,.8))]+[q for (h,k,t,a,th) in J for q in((up2(h),up2(k),.085,.066),(up2(k),up2(t)+V((0,0,.02)),.066,.055))],pt)
    for s,(h,k,t,a,th) in zip((-1,1),J):
        t=up2(t); q=a*.75; R=Matrix.Rotation(q,3,'X'); f=lambda v:t+R@V(v)
        B([(f((0,.03,-.03)),f((s*.006,-.12,-.038)),.052,.046)],za,.008); o=box((.1,.25,.026),f((s*.003,-.045,-.072)),su,.012); o.rotation_euler=(q,0,0); o.parent=e
    g=lambda x,y,z:V((x,y-lean*(z-hip)/.6,z+dz))
    br=[]
    for s in(-1,1):
        sw=0 if ph is None else -.36*math.sin(2*math.pi*ph+(0 if s<0 else math.pi)); sho=V((s*.142,0,sh-.055)); el=sho+V((s*.075,-math.sin(sw)*.26-0,-math.cos(sw)*.255)); fa=sw+.35; ha=el+V((-s*.012,-math.sin(fa)*.21,-math.cos(fa)*.21)); br.append((sho,el,ha))
    B([(g(0,.005,hip+.05),g(0,0,sh-.12),.142,.152),(g(-.07,0,sh-.07),g(.07,0,sh-.07),.1,.1)]+[q for (a,b,c) in br for q in((g(*a),g(*b),.068,.057),(g(*b),g(*c),.056,.047))],ch)
    B([(g(.15*math.cos(t),.01+.125*math.sin(t),hip+.0),g(.15*math.cos(t+.35),.01+.125*math.sin(t+.35),hip+.0),.026,.026) for t in[i*.35 for i in range(18)]],ch2,.009,3)
    for a,b,c in br: d=(c-b).normalized(); B([(g(*c),g(*(c+d*.012)),.05,.05)],ch2,.008,2); B([(g(*(c+d*.05)),.044,(.8,1,1.15))],sk,.006,3)
    mv=V((0,-lean*(sh-hip)/.6,dz)); E2=bpy.data.objects.new('cab',None); COL.objects.link(E2); E2.parent=e; E2.location=mv; e2=E2
    cabeza(e2,r,hz,hb,sh,sk); cara(e2,r,hz,sk,pe)
    t=tor(r*.55,.043,(0,.0,sh+.028),bu,(.12,0,0)); t.parent=e2; t.scale=(1.08,1.05,1.25); blob([((.05,-.1,sh+.0),(.075,-.165,sh-.17),.034,.028)],bu,.008,3,parent=e2)
    # pelo ondulado
    ps=[((0,r*.1,hz+r*.2),r*.97,(1.0,.98,.96)),((0,r*.4,hz-r*.15),r*.72,(1.14,.75,1.05))]; random.seed(3)
    for lv in range(3):
        NM=9
        for k in range(NM):
            a=math.pi/2+(k-(NM-1)/2+(lv%2)*.5)*.44; z0=[.6,.18,-.22][lv]; q=[.74,.98,.94][lv]; p=V((q*math.cos(a)*r*.96,r*.08+q*math.sin(a)*r*.93,hz+z0*r)); dd=V((math.cos(a)*.3+random.uniform(-.2,.2),math.sin(a)*.3,-1)).normalized()*r*random.uniform(.42,.6); ps.append((p,p+dd,r*.29,r*.1))
    for k in range(6): x=-.62+k*.25; ps+=[(V((x*r*.6,-r*.35,hz+r*.86)),V((x*r*1.0+r*.03,-r*(.74-.25*x*x),hz+r*.62)),r*.2,r*.17),(V((x*r*1.0+r*.03,-r*(.74-.25*x*x),hz+r*.62)),V((x*r*1.12+r*.1,-r*(.86-.3*x*x),hz+r*(.3+.06*abs(x)))),r*.17,r*.07)]
    blob(ps,pe,.0085,7,parent=e2)
    mb=[box((.29,.15,.34),(0,.2,sh-.215),mo,.05),box((.3,.165,.13),(0,.203,sh-.085),mo,.045),box((.2,.06,.13),(0,.29,sh-.29),mo,.028)]+[box((.033,.02,.13),(s*.075,.29,sh-.16),co,.006) for s in(-1,1)]
    mb+=[blob([(V((s*.11,.13,sh+.0)),V((s*.115,.0,sh+.045)),.02,.02),(V((s*.115,.0,sh+.045)),V((s*.125,-.115,sh-.06)),.02,.02),(V((s*.125,-.115,sh-.06)),V((s*.15,-.07,sh-.25)),.02,.02),(V((s*.15,-.07,sh-.25)),V((s*.13,.12,sh-.31)),.02,.02)],co,.009,2) for s in(-1,1)]
    for o in mb: o.parent=e2
    l=plano(.14,.14,(.13,.3,sh-.33),(0,.15+(0 if ph is None else .25*math.sin(4*math.pi*ph)),math.pi),img(LL+todos[39-1])); l.parent=e2
    e.location=loc; e.rotation_euler=(0,0,rz); return e
def joven(loc,rz,HT=1.76,hh=.31,expr='feliz'):
    e=bpy.data.objects.new('jo',None); COL.objects.link(e); hb=HT-hh; hip=.54*hb; sh=.945*hb; r=hh/2; hz=hb+r; B=lambda p,m,v=.011,k=7:blob(p,m,v,k,parent=e)
    sk=mat('pieljo','#b9794f',.55); ca=mat('camisajo','#e9dfcb',.85); de=mat('delantal','#1d4438',.8,kind='fabric'); pe=mat('rizos','#1b0f0a',.5); cu=mat('correa','#8a4f28',.55); w=1.04
    el=[V((s*.245,.0,sh-.285)) for s in(-1,1)]; ha=[V((-.085,-.29,sh-.265)),V((.095,-.285,sh-.245))]
    B([((0,0,hip),(0,0,sh-.1),.146,.152),((-.085,0,sh-.062),(.085,0,sh-.062),.1,.1)]+[q for i,s in enumerate((-1,1)) for q in((V((s*.155,0,sh-.055)),el[i],.07,.06),(el[i],el[i].lerp(ha[i],.18),.06,.062))],ca)
    for i in(0,1):
        a=el[i].lerp(ha[i],.18); d=(ha[i]-el[i]).normalized(); t=tor(.05,.017,a,ca,d.to_track_quat('Z','Y').to_euler()); t.parent=e
        B([(a,ha[i],.05,.036)],sk,.008,4); q=d; B([(ha[i],ha[i]+q*.035,.042,.036)]+[(ha[i]+q*.03+V((0,0,.018*(k-1.2))),ha[i]+q*.075+V(((-1 if i else 1)*.03,0,.017*(k-1.2))),.0145,.012) for k in range(4)]+[(ha[i]+V((0,0,.03)),ha[i]+q*.03+V(((-1 if i else 1)*.0,-.01,.062)),.015,.013)],sk,.005,3)
    B([((0,-.012,hip-.08),(0,-.012,sh-.2),.153,.152),((-.05,-.04,sh-.15),(.05,-.04,sh-.15),.1,.1)],de)
    for s in(-1,1):
        blob([(V((s*.075,-.135,sh-.12)),V((s*.09,-.085,sh-.005)),.015,.015),(V((s*.09,-.085,sh-.005)),V((s*.075,.03,sh+.03)),.015,.015)],cu,.007,2,parent=e); cyl(.014,.012,(s*.075,-.15,sh-.125),br_,(math.pi/2,0,0),bv=.003).parent=e
    box((.13,.02,.085),(0,-.166,sh-.36),mat('delantal2','#163429',.85),.008).parent=e; box((.02,.012,.07),(.035,-.178,sh-.325),br_,.003).parent=e
    # cuello de camisa, corbatín
    for s in(-1,1): o=box((.075,.016,.05),(s*.045,-.105,sh+.03),ca,.008,(.35,s*.35,s*-.35)); o.parent=e
    pj=mat('paj',P('cuero'),.6)
    for s in(-1,1): sph(.026,(s*.03,-.13,sh+.012),pj,(1.25,.6,.85)).parent=e
    sph(.012,(0,-.14,sh+.012),pj).parent=e
    # taza y trapo
    q=ha[0]+V((.055,-.045,.0)); lathe([(0,0),(.03,0),(.05,.08),(.046,.08),(.028,.006),(0,.006)],q+V((0,0,-.03)),cr,32,(.25,.15,0)).parent=e
    B([(ha[1]+V((-.05,-.03,.0)),.045,(1.1,.7,.8)),(ha[1]+V((-.035,-.02,-.02)),ha[1]+V((-.05,-.01,-.1)),.032,.03),(ha[1]+V((-.02,-.02,-.02)),ha[1]+V((.0,-.01,-.115)),.032,.028)],mat('trapo','#f0e2c8',1),.007,3)
    cabeza(e,r,hz,hb,sh,sk); cara(e,r,hz,sk,pe,expr)
    # rizos
    random.seed(11); ps=[((0,r*.18,hz+r*.25),r*.93,(1.0,.95,.9)),((0,r*.4,hz-r*.1),r*.66,(1.18,.75,.95))]
    ga=math.pi*(3-math.sqrt(5)); n=120
    for k in range(n):
        z=1-1.35*k/n; q=math.sqrt(max(0,1-z*z)); a=k*ga; x,y=q*math.cos(a),q*math.sin(a)
        if y<-.35 and z<.42: continue
        if z<.0 and y<.1: continue
        up_=1.12 if z>.3 else .97; ps.append(((x*r*1.0*up_,r*.1+y*r*.98*up_,hz+r*.1+z*r*1.0*up_+random.uniform(-.006,.006)),r*random.uniform(.19,.25)))
    blob(ps,pe,.006,2,parent=e)
    e.location=loc; e.rotation_euler=(0,0,rz); return e
br_=br
JX,JY=1.72,5.42
if MODO=='fondo' or MODO=='mascaras': joven((JX,JY,.12),math.radians(8))
if MODO=='cerca': joven((JX,JY,.12),math.radians(-4),expr=EXPR)
if MODO=='prueba': joven((JX,JY,.12),math.radians(8)); yo((-.72,2.0,0),math.pi-.1); yo((.5,2.2,0),.3,.0); yo((1.4,2.3,0),1.2,.25)
# ---------- luz ----------
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=lin({1:'#4a4f86',2:'#a48fb8',3:'#ffd9c0',4:'#f0dcc0'}[ST]); bg.inputs[1].default_value={1:.5,2:.7,3:.75,4:.9}[ST]
d=V((1,.1,-.5)); light('SUN',(0,0,5),{1:26,2:9,3:7,4:6}[ST],{1:'#ffa257',2:'#ffbf78',3:'#ffcf96',4:'#ffd2a0'}[ST],.012,d.to_track_quat('-Z','Y').to_euler())
light('AREA',(X0+.1,4,1.9),{1:130,2:60,3:60,4:50}[ST],{1:'#ff9f6a',2:'#ffc79a',3:'#ffd9b8',4:'#ffe0c0'}[ST],2.7,(0,-math.pi/2,0),1.7)
light('AREA',(.3,-2.6,2.7),{1:95,2:80,3:95,4:85}[ST],{1:'#8f8ac0',2:'#d8c0e8',3:'#fff0e0',4:'#fff0dc'}[ST],3,(math.radians(62),0,0))
light('AREA',(-2.2,.4,2.6),{1:26,2:18,3:14,4:10}[ST],'#ffb070',.7,(V((-.72,2,1.2))-V((-2.2,.4,2.6))).to_track_quat('-Z','Y').to_euler())
light('AREA',(.2,3.2,3.1),{1:60,2:50,3:50,4:45}[ST],'#ffc890',3.5)
# ---------- cámara ----------
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); COL.objects.link(cam); cam.location=(.12,-1.35,1.62 if not TOY else 1.75); tg=V((.22,5,1.32 if not TOY else 1.05)); cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler(); c.lens=float(A.get('lens',21.5 if not TOY else 25)); c.clip_start=.05; S.camera=cam
if ST in(1,3): c.dof.use_dof=True; c.dof.focus_distance=3.6 if not TOY else 4.6; c.dof.aperture_fstop=3.2 if not TOY else .7
if 'zoom' in A:
    zx,zy,zz,zl=map(float,A['zoom'].split(',')); cam.rotation_euler=(V((zx,zy,zz))-cam.location).to_track_quat('-Z','Y').to_euler(); c.lens=zl; c.dof.use_dof=False
if MODO=='cerca': cam.location=(2.0,3.35,1.5); tg=V((2.12,5.4,1.33)); cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler(); c.lens=30; c.dof.focus_distance=2.05; c.dof.aperture_fstop=2.2
r=S.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; S.cycles.samples=SPP; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.max_bounces=6; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=3; S.cycles.transmission_bounces=5; S.cycles.sample_clamp_indirect=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.use_denoising=True
try: S.cycles.denoiser='OPENIMAGEDENOISE'
except Exception as ex: print('den',ex)
S.view_settings.view_transform='AgX' if ST==1 else 'Standard'; S.view_settings.exposure={1:.75,2:-.2,3:.12,4:-.1}[ST]
try: S.view_settings.look='AgX - Medium High Contrast' if ST==1 else 'None'
except Exception as ex: print(ex)
r.image_settings.file_format='PNG'; r.filepath=OUT+'.png'
if PASS:
    vl=S.view_layers[0]; vl.use_pass_z=True; vl.use_pass_normal=True; vl.use_pass_diffuse_color=True; vl.use_pass_object_index=True; vl.cycles.denoising_store_passes=True
    for i,o in enumerate(x for x in S.objects if x.type=='MESH'): o.pass_index=i+1
    r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else r.image_settings.file_format
    r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=OUT+'.exr'
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update()
def recorte():
    fw=r.border_max_x-r.border_min_x; fh=r.border_max_y-r.border_min_y; xc=(r.border_max_x+r.border_min_x)/2; yc=(r.border_max_y+r.border_min_y)/2; q=r.resolution_y/r.resolution_x
    c.sensor_fit='HORIZONTAL'; c.shift_x=(xc-.5)/fw; c.shift_y=(yc-.5)*q/fw; c.lens=c.lens/fw; r.resolution_x,r.resolution_y=round(fw*r.resolution_x),round(fh*r.resolution_y); r.use_border=False
if MODO=='fondo':
    M4=cam.matrix_world.inverted(); print('CAM',json.dumps(dict(inv=[list(q) for q in M4],lens=c.lens,sensor=c.sensor_width)))
if MODO=='mascaras':
    r.resolution_x=3840; r.resolution_y=2160; S.cycles.samples=1; S.cycles.use_denoising=False; S.cycles.max_bounces=0; c.dof.use_dof=False
    vl=S.view_layers[0]; vl.use_pass_object_index=True; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=OUT+'.exr'
if MODO=='cerca' and EXPR!='feliz':
    p=[w2c(S,cam,V((JX+dx,JY-.2,.12+z))) for dx in(-.26,.26) for z in(1.36,1.92)]; r.use_border=True; r.use_crop_to_border=False; r.border_min_x=min(q.x for q in p); r.border_max_x=max(q.x for q in p); r.border_min_y=min(q.y for q in p); r.border_max_y=max(q.y for q in p); print('CAB',json.dumps(dict(x0=r.border_min_x,x1=r.border_max_x,y0=r.border_min_y,y1=r.border_max_y)))
    ap=c.dof.aperture_fstop; L0=c.lens; recorte(); c.dof.aperture_fstop=ap*c.lens/L0
if MODO=='sprite':
    P0=V((-.05,2.3,0)); 
    for o in S.objects:
        if o.type=='MESH': o.visible_camera=False
    r.film_transparent=True; c.dof.use_dof=False; r.image_settings.color_mode='RGBA'
    light('AREA',(-.3,-1.2,2.2),70,'#ffe2c4',1.6,(math.radians(62),0,0))
    p=[w2c(S,cam,P0+V((dx,0,z))) for dx in(-.62,.62) for z in(-.14,1.84)]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=min(q.x for q in p); r.border_max_x=max(q.x for q in p); r.border_min_y=min(q.y for q in p); r.border_max_y=max(q.y for q in p)
    S.render.use_persistent_data=True; S.cycles.max_bounces=3; S.cycles.diffuse_bounces=2
    a=w2c(S,cam,P0); print('SPR',json.dumps(dict(x0=r.border_min_x,x1=r.border_max_x,y0=r.border_min_y,y1=r.border_max_y,px=a.x,py=a.y,z=a.z)))
    recorte()
    for f in range(9):
        for d in range(8):
            n0=len(COL.objects); yo(tuple(P0),d*math.pi/4,None if f==8 else f/8); r.filepath='%s_%d_%d.png'%(OUT,d,f); bpy.ops.render.render(write_still=True)
            for o in list(COL.objects)[n0:]: bpy.data.objects.remove(o,do_unlink=True)
    print('total',time.time()-T0); sys.exit()
print('objetos',len(S.objects),'t',time.time()-T0); bpy.ops.render.render(write_still=True); print('LISTO',ST)

if 'zooms' in A:
    r.resolution_x=720; r.resolution_y=480; c.dof.use_dof=False; S.cycles.samples=16
    for k,z in enumerate(A['zooms'].split(';')):
        zx,zy,zz,zl=map(float,z.split(',')); cam.rotation_euler=(V((zx,zy,zz))-cam.location).to_track_quat('-Z','Y').to_euler(); c.lens=zl; r.filepath=OUT+'_z%d.png'%k; r.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
print('total',time.time()-T0)
