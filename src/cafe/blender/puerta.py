import json,time; T0=time.time()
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

br=mat('laton',P('laton'),.28,1); ne=mat('negro',P('negro'),.5); cr=mat('crema',P('crema'),.7)
s_planta="def planta(x,y,z,s=1,n=16):\n    lathe([(0,0),(.12,0),(.17,.26),(.19,.27),(.19,.3),(.16,.3),(.15,.27),(0,.27)],(x,y,z),mat('barro',P('barro'),.8),32,sc=s)\n    lm=mat('hoja',P('planta'),.5); \n    for k in range(n):\n        a=k*2.4; el=random.uniform(.35,1.2); L=random.uniform(.45,.85)*s; vs=[];fs=[]; sg=9\n        for i in range(sg+1):\n            t=i/sg; r=L*t*math.cos(el*(1-t*.55)); h=L*t*math.sin(el)*(1.3-t*.75); w=.065*s*math.sin(math.pi*min(1,t*.93+.05))**.8*(1.5 if TOY else 1)\n            c=V((r*math.cos(a),r*math.sin(a),h)); d=V((-math.sin(a),math.cos(a),0))*w; vs+=[c-d+V((0,0,.012*s)),c,c+d+V((0,0,.012*s))]\n        for i in range(sg): b=i*3; fs+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]\n        me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); o=obj('h',me,lm,(x,y,z+.27*s)); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.006 if not TOY else .03\n"
HO=A.get('que','fachada'); g1=mat('ver','#16382f',.45,kind='woodz',coat=.25); g2=mat('ver2','#1f4a3e',.45,kind='woodz',coat=.25); la=mat('ladr','#5a3a32',.95,kind='plaster')
DW,DH=1.12,2.2; Z0=.16
if HO=='fachada':
    # ladrillos alrededor
    for f in range(56):
        z=f*.075
        for k in range(-20,21):
            x=k*.23+(f%2)*.115
            if abs(x)<1.95 and z<2.98: continue
            if abs(x)>4.4: continue
            h=random.uniform(.75,1.2); cc=lin('#6b4438'); hx='#%02x%02x%02x'%tuple(int(max(0,min(1,v*h))**(1/2.2)*255) for v in cc[:3]); box((.22,.1,.066),(x,.12,z+.035),mat('la%d'%int(h*12),hx,.9,kind='plaster'),.006)
    [box((4,.05,4.4),(s_*(2+DW/2+.05),.18,2),mat('mort','#3a2a26',1),0) for s_ in(-1,1)]; box((1.4,.05,2),(0,.18,DH+Z0+1.0),mat('mort','#3a2a26',1),0)
    # frente de madera con hueco
    for s_ in(-1,1):
        x0=DW/2+.02; w=1.36; xc=s_*(x0+w/2)
        box((.13,.24,2.95),(s_*(x0+.045),-.02,1.48),g2,.02); box((.13,.24,2.95),(s_*(x0+w-.02),-.02,1.48),g2,.02)
        box((w,.12,.72),(xc,.03,.42),g1,.01); box((w-.36,.04,.42),(xc,-.045,.42),g2,.02); box((w-.5,.05,.28),(xc,-.055,.42),g1,.015); box((w,.3,.07),(xc,-.03,.8),g2,.015)
        # vitrina cálida
        vi=mat('vid','#ff9d42',1,emis=.75); box((w-.2,.02,1.5),(xc,.14,1.6),vi,0)
        for q in(-1,0,1): box((.035,.05,1.5),(xc+q*(w-.24)/3.0*1.0-.0,.05,1.6),g2,.006)
        box((w-.2,.05,.035),(xc,.05,2.0),g2,.006)
        for q in range(9): cyl(.05,.62,(xc-(w-.3)/2+q*(w-.3)/8,.1,1.14),mat('visillo','#e9d3b0',.95),r2=.045,bv=0,n=12)
        bar((xc-w/2+.1,.08,1.46),(xc+w/2-.1,.08,1.46),.012,br)
    box((3.1,.3,.16),(0,-.04,2.5),g2,.02); box((3.1,.22,.34),(0,.0,2.74),g1,.015); box((3.25,.42,.09),(0,-.08,2.96),g2,.025)
    for q in range(3): bar((-1.45,-.125,2.65+q*.09),(1.45,-.125,2.65+q*.09),.006,br,8)
    # taza de latón como letrero
    lathe([(0,0),(.05,0),(.09,.05),(.1,.13),(.094,.13),(.08,.05),(0,.012)],(0,-.17,2.67),br,40); tor(.032,.009,(.115,-.17,2.745),br,(math.pi/2,0,0)); cyl(.14,.014,(0,-.17,2.665),br)
    for z,x in((DH+Z0+.03,0),): box((DW+.2,.26,.09),(x,-.0,z),g2,.015)
    # faroles
    for s_ in(-1,1):
        x=s_*.79; bar((x,-.14,2.16),(x,-.3,2.2),.012,ne); lathe([(0,.0),(.05,0),(.075,.2),(0,.2)],(x,-.3,1.9),mat('farol','#ffc46a',1,emis=5),6); lathe([(.09,0),(.02,.09),(0,.1)],(x,-.3,2.1),ne,6); cyl(.055,.02,(x,-.3,1.895),ne); light('POINT',(x,-.42,1.98),18,'#ffb565',.06)
    box((1.7,.6,.16),(0,-.2,.08),mat('esc','#6b6058',.85,kind='marble'),.02); box((.95,.42,.02),(0,-.28,.17),mat('tapete','#7a2f28',1,kind='fabric'),.006)
    for k in range(-14,15):
        for f in range(9): box((.27,.2,.06),(k*.28+(f%2)*.14,-.6-f*.21,-.03+random.uniform(-.006,.006)),mat('ado%d'%random.randint(0,3),random.choice(['#4a4048','#564a50','#3f3a44','#5e5054']),.6),.025)
    exec(s_planta)
    for s_ in(-1,1): planta(s_*1.35,-.45,0,.95,18)
else:
    w,h=DW-.03,DH-.02; wd1=mat('hoja_p','#6b3a20',.4,kind='woodz',coat=.3); wd2=mat('hoja_p2','#4a2716',.4,kind='woodz',coat=.3); zc=Z0+DH/2; vi=mat('vid2','#ff9d42',1,emis=.8)
    for s_ in(-1,1): box((.15,.055,h),(s_*(w/2-.075),0,zc),wd1,.008)
    box((w,.05,.17),(0,0,zc+h/2-.085),wd1,.008); box((w,.05,.26),(0,0,zc-h/2+.13),wd1,.008); box((w-.2,.05,.14),(0,0,zc-.2),wd1,.008); box((w-.2,.03,.62),(0,.0,zc-.58),wd2,.004); 
    for s_ in(-1,1): box((.3,.045,.46),(s_*.19,-.005,zc-.58),wd1,.03)
    box((w-.2,.01,1.2),(0,.01,zc+.4),vi,0)
    yb=zc+.42; R=.37
    for t in range(13): 
        a,b=math.pi*t/12,math.pi*(t+1)/12
        if t<12: bar((R*math.cos(a),-.01,yb+R*math.sin(a)),(R*math.cos(b),-.01,yb+R*math.sin(b)),.022,wd1,8)
    for t in range(1,6): a=math.pi*t/6; bar((.1*math.cos(a),-.01,yb+.1*math.sin(a)),(R*math.cos(a),-.01,yb+R*math.sin(a)),.011,wd1,8)
    # enjutas
    me=bpy.data.meshes.new('enj'); n=24; vs=[(R*math.cos(math.pi*k/n),0,yb+R*math.sin(math.pi*k/n)) for k in range(n+1)]+[(max(-w/2+.1,min(w/2-.1,1.7*R*math.cos(math.pi*k/n))),0,zc+h/2-.1) for k in range(n+1)]; me.from_pydata([(a,-.012,b) for a,_,b in vs]+[],[],[(k,k+1,n+2+k,n+1+k) for k in range(n)]); obj('enj',me,wd1,smooth=False)
    for s_ in(-1,1): box((.03,.024,.6),(s_*.385,-.0,yb-.28),wd1,.004)
    box((.03,.03,.56),(0,-.01,yb-.28),wd1,.005); box((.76,.03,.03),(0,-.01,yb),wd1,.005); box((.76,.03,.024),(0,-.01,yb-.3),wd1,.005)
    cyl(.03,.012,(w/2-.08,-.034,zc-.16),br,(math.pi/2,0,0)); bar((w/2-.08,-.03,zc-.16),(w/2-.08,-.08,zc-.16),.01,br); bar((w/2-.08,-.08,zc-.16),(w/2-.2,-.08,zc-.165),.013,br); box((.012,.01,.012),(w/2-.08,-.045,zc-.25),br,0)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=lin('#5a5f9a'); bg.inputs[1].default_value=.55
light('AREA',(-2.5,-4,4),160,'#8f8ad0',3,(math.radians(45),0,math.radians(-30))); light('AREA',(2.5,-3,1.8),60,'#ff9f6a',2,(math.radians(80),0,math.radians(40))); light('POINT',(0,-.55,2.5),14,'#ffb565',.08)
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); COL.objects.link(cam); cam.location=(0,-5.2,1.5); cam.rotation_euler=(math.pi/2,0,0); c.lens=30; S.camera=cam
r=S.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; S.cycles.samples=SPP; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.max_bounces=6; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=3; S.cycles.transmission_bounces=5; S.cycles.sample_clamp_indirect=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.use_denoising=True
try: S.cycles.denoiser='OPENIMAGEDENOISE'
except Exception as ex: print('den',ex)
S.view_settings.view_transform='AgX' if ST==1 else 'Standard'; S.view_settings.exposure={1:.75,2:-.2,3:.12,4:-.1}[ST]
try: S.view_settings.look='AgX - Medium High Contrast' if ST==1 else 'None'
except Exception as ex: print(ex)
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.film_transparent=True; r.filepath=OUT+'.png'
if PASS:
    vl=S.view_layers[0]; vl.use_pass_z=True; vl.use_pass_normal=True; vl.use_pass_diffuse_color=True; vl.use_pass_object_index=True; vl.cycles.denoising_store_passes=True
    for i,o in enumerate(x for x in S.objects if x.type=='MESH'): o.pass_index=i+1
    r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else r.image_settings.file_format
    r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=OUT+'.exr'
MODO='x'
from bpy_extras.object_utils import world_to_camera_view as w2c
if MODO=='fondo':
    M4=cam.matrix_world.inverted(); print('CAM',json.dumps(dict(inv=[list(q) for q in M4],lens=c.lens,sensor=c.sensor_width)))
if MODO=='mascaras':
    r.resolution_x=3840; r.resolution_y=2160; S.cycles.samples=1; S.cycles.use_denoising=False; S.cycles.max_bounces=0; c.dof.use_dof=False
    vl=S.view_layers[0]; vl.use_pass_object_index=True; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=OUT+'.exr'
if MODO=='cerca' and EXPR!='feliz':
    p=[w2c(S,cam,V((JX+dx,JY-.2,.12+z))) for dx in(-.26,.26) for z in(1.36,1.92)]; r.use_border=True; r.use_crop_to_border=False; r.border_min_x=min(q.x for q in p); r.border_max_x=max(q.x for q in p); r.border_min_y=min(q.y for q in p); r.border_max_y=max(q.y for q in p)
if MODO=='sprite':
    P0=V((-.05,2.3,0)); 
    for o in S.objects:
        if o.type=='MESH': o.visible_camera=False
    r.film_transparent=True; c.dof.use_dof=False; r.image_settings.color_mode='RGBA'
    light('AREA',(-.3,-1.2,2.2),70,'#ffe2c4',1.6,(math.radians(62),0,0))
    p=[w2c(S,cam,P0+V((dx,0,z))) for dx in(-.62,.62) for z in(-.14,1.84)]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=min(q.x for q in p); r.border_max_x=max(q.x for q in p); r.border_min_y=min(q.y for q in p); r.border_max_y=max(q.y for q in p)
    a=w2c(S,cam,P0); print('SPR',json.dumps(dict(x0=r.border_min_x,x1=r.border_max_x,y0=r.border_min_y,y1=r.border_max_y,px=a.x,py=a.y,z=a.z)))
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
