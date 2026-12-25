# ---------- horno: junta, limpia lo que no se ve, calcula la luz y exporta ----------
import struct,gzip
ZS='sajp'; ZON=A.get('zona',ZS)
from mathutils.bvhtree import BVHTree
RES=int(A.get('res',2048)); SPA=int(A.get('spa',64)); SAL=A.get('sal','/tmp/caf/v3/h/')
os.makedirs(SAL,exist_ok=True)
if 'mira' in A: exec(open('/tmp/caf/v3/mira.py').read())
bpy.context.view_layer.update()
NT=len(COL.objects)
# grupos con movimiento: se arman aparte
def pre(m):
    b=m.node_tree.nodes.get('Principled BSDF'); return b
INFO={}
for key,m in M.items():
    name,hexc,rough,metal,kind,emis,scale=key; b=pre(m); INFO[m.name]=dict(c=hexc,r=rough,m=metal,k=kind or '',e=emis,coat=b.inputs['Coat Weight'].default_value,n=name,t=b.inputs['Transmission Weight'].default_value)
def malla(o,dg):
    ev=o.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles(); mw=o.matrix_world; n=len(me.loop_triangles)
    if not n: ev.to_mesh_clear(); return None
    co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); R=np.array(mw); co=co.reshape(-1,3)@R[:3,:3].T+R[:3,3]
    tv=np.empty(n*3,int); me.loop_triangles.foreach_get('vertices',tv); tl=np.empty(n*3,int); me.loop_triangles.foreach_get('loops',tl)
    nn=np.empty(len(me.loops)*3); me.corner_normals.foreach_get('vector',nn); nn=nn.reshape(-1,3)@np.linalg.inv(R[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
    out=dict(p=co[tv].reshape(-1,3,3),n=nn[tl].reshape(-1,3,3)); ev.to_mesh_clear(); return out
dg=bpy.context.evaluated_depsgraph_get()
PZ=[]; LLA=[]; PAN={}
def parte(P_,N_,mx=.6):
    '''parte los triángulos largos para que la luz por vértice no se vea estirada'''
    for _ in range(9):
        e=np.linalg.norm(P_-np.roll(P_,-1,1),axis=2); k=e.argmax(1); b=e.max(1)>mx
        if not b.any(): break
        i=np.nonzero(b)[0]; k=k[i]; a_,b_,c_=k,(k+1)%3,(k+2)%3; A_,B_,C__=P_[i,a_],P_[i,b_],P_[i,c_]; m=(A_+B_)/2; na_,nb_,nc_=N_[i,a_],N_[i,b_],N_[i,c_]; mn=na_+nb_; mn/=np.linalg.norm(mn,axis=1,keepdims=True)+1e-9
        P_=np.concatenate([P_[~b],np.stack([A_,m,C__],1),np.stack([m,B_,C__],1)]); N_=np.concatenate([N_[~b],np.stack([na_,mn,nc_],1),np.stack([mn,nb_,nc_],1)])
    return P_,N_
random.seed(5)
for o in list(COL.objects):
    if o.type!='MESH' or o.name.startswith('corta'): continue
    mt=o.data.materials[0] if o.data.materials else None
    if mt and mt.name in('img_arc1','img_arc2','img_tv'): PAN[mt.name[4:]]=[[round(c,4) for c in v.co] for v in o.data.vertices]; continue
    if mt and mt.name.startswith('img'): 
        LLA.append([round(q,3) for q in o.matrix_world.translation]); continue
    q=malla(o,dg)
    if q is None: continue
    nm=mt.name if mt else ''; q['m']=nm; q['off']=random.random(); q['z']=o.get('z','s'); q['src']=o.data.name.split('.')[0]
    e=q['p'].reshape(-1,3); q['bb']=(e.min(0),e.max(0)); ce=e.mean(0)
    if q['z']=='s' and ce[0]>3.6 and ce[1]>Y0-.02 and ce[2]>2.62: q['z']='a'
    PZ.append(q)
print('partes',len(PZ),'tri',sum(len(q['p']) for q in PZ),'llaveros',len(LLA),'t',time.time()-T0)
# visibilidad: miradas desde muchos puntos de cada lugar
from embreex import rtcore_scene as rtcs; from embreex.mesh_construction import TriangleMesh
allp=np.concatenate([q['p'] for q in PZ]); em=rtcs.EmbreeScene(); TriangleMesh(em,allp.astype(np.float32))
rs=np.random.RandomState(1); VP=[]
def libre_(p):
    d=np.random.RandomState(3).normal(size=(40,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); h=em.run(np.repeat(np.array([p]),40,0).astype(np.float32),d.astype(np.float32),query='DISTANCE'); return h.min()>.12
def miras(n,x0,x1,y0,y1,z0,z1):
    k=0; t=0
    while k<n and t<4000:
        t+=1; p=(rs.uniform(x0,x1),rs.uniform(y0,y1),rs.uniform(z0,z1))
        if libre_(p): VP.append(p); k+=1
miras(70,-3.25,3.25,-1.3,6.35,.25,3.1); miras(45,-3.25,3.25,-1.3,6.35,1.2,1.9); miras(12,-3,3.2,-1.2,6,3.1,3.6); miras(44,-3.6,9.2,-7,-2.9,1.0,3.0)
miras(80,3.8,9.0,-1.3,6.4,2.95,4.9); miras(80,3.85,9.05,-1.3,6.4,.2,2.4); miras(100,-9.4,-3.8,-1.3,6.4,.25,2.7); miras(16,4.8,8.8,5.8,6.4,1.2,3.6)
VP=np.array(VP); vis=np.zeros(len(allp),bool); cen=allp.mean(1); fn=np.cross(allp[:,1]-allp[:,0],allp[:,2]-allp[:,0]); ar=np.linalg.norm(fn,axis=1); fn/=ar[:,None]+1e-15
PTS=np.array([(1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7),(.94,.03,.03),(.03,.94,.03),(.03,.03,.94)])
hojas=np.concatenate([np.full(len(q['p']),q['m'].startswith('hoja')) for q in PZ])
for k in range(len(VP)):
    for w_,(w,am_n) in enumerate(zip(PTS,(1e-10,4e-4,4e-4,4e-4,4e-3,4e-3,4e-3))):
        i=np.nonzero(~vis&(ar>am_n))[0]; c=np.einsum('j,ijk->ik',w,allp[i]); d=VP[k]-c; s_=(d*fn[i]).sum(1); ok=(s_>0)|(hojas[i]&(s_!=0)); i=i[ok]; c=c[ok]; d=d[ok]; s_=s_[ok]
        if not len(i): continue
        L=np.linalg.norm(d,axis=1); o_=c+fn[i]*(2e-4*np.sign(s_))[:,None]; h=em.run(o_.astype(np.float32),(d/L[:,None]).astype(np.float32),dists=(L-.001).astype(np.float32),query='INTERSECT'); vis[i[h<0]]=True
mur=np.concatenate([np.full(len(q['p']),q['m'].startswith('muro')) for q in PZ]); CZ=dict(s=(0,2.5,1.6),a=(6.4,2.5,4),j=(6.4,2.5,1.4),p=(-6.6,2.5,1.4)); czs=np.concatenate([np.repeat(np.array([CZ[q['z']]]),len(q['p']),0) for q in PZ]); hac=((czs-cen)*fn).sum(1)>0; vis|=mur&hac&(ar>.05)&(np.abs(fn[:,2])<.5); alf_=np.concatenate([np.full(len(q['p']),q['m'].startswith('alf')) for q in PZ]); vis|=alf_&(fn[:,2]>.5)
print('visibles',vis.sum(),'de',len(vis),'t',time.time()-T0)
i=0
for q in PZ: n=len(q['p']); q['v']=vis[i:i+n]; i+=n
CIU=('ciudad','vent','sky')
def plan(q): return 'piso' if q['m'].startswith('piso') else 'cielo' if q['m'].startswith('cielo') else None
def fuera(q): return q['m'].split('.')[0].startswith(CIU) 
LM=[];VC=[]
gcen=np.array([gx,gy,gz])
for q in PZ:
    if not q['v'].any() and not fuera(q): continue
    q['p']=q['p'][q['v']]; q['n']=q['n'][q['v']]
    if not len(q['p']): continue
    d=np.sort(q['bb'][1]-q['bb'][0]); I=INFO.get(q['m'],{}); 
    if fuera(q): q['g']='fuera'; VC.append(q); continue
    if q['m'].startswith('vidrio'): q['g']='vidrio'; VC.append(q); continue
    q['g']='gato' if I.get('n','').startswith(('gato','nariz')) or (q['src']=='t' and np.linalg.norm(q['p'].mean((0,1))-gcen)<.35 and I.get('n')=='negro') else ''
    if q['m'].startswith('pta'): q['g']='puerta'
    if q['m'].startswith('mandoa'): q['g']='mando1'
    if q['m'].startswith('mandob'): q['g']='mando2'
    if not q['g'] and not I.get('e') and (plan(q) or (q['src'] in 'ck' and d[1]>.29 and len(q['p'])<900)): LM.append(q)
    else: q['p'],q['n']=parte(q['p'],q['n']); VC.append(q)
print({z:(sum(len(q['p']) for q in LM if q['z']==z),sum(len(q['p']) for q in VC if q['z']==z)) for z in ZS}); print('LM',len(LM),sum(len(q['p']) for q in LM),'VC',len(VC),sum(len(q['p']) for q in VC))
# cartas de luz: proyección por eje dominante
CH=[]
def carta(p,n):
    global CH
for z_ in ZS:
    for g_ in('piso','cielo'):
        l_=[q for q in LM if plan(q)==g_ and q['z']==z_]
        if l_: CH.append(dict(q=l_,ax=2,s=1,f=None))
for q in LM:
    if plan(q): q['uv']=None; continue
    f=np.cross(q['p'][:,1]-q['p'][:,0],q['p'][:,2]-q['p'][:,0]); 
    ax=np.abs(f).argmax(1); sg=np.sign(f[np.arange(len(f)),ax]); q['uv']=np.zeros((len(f),3,2))
    for a in range(3):
        for s in(-1,1):
            k=np.nonzero((ax==a)&(sg==s))[0]
            if len(k): CH.append(dict(q=[q],ax=a,f=k))
def proy(p,a): return p[...,[1,2] if a==0 else [0,2] if a==1 else [0,1]]
for c in CH:
    w=np.concatenate([proy(q['p'] if c['f'] is None else q['p'][c['f']],c['ax']) for q in c['q']]).reshape(-1,2); c['lo']=w.min(0); c['sz']=w.max(0)-w.min(0)
def empaca(den,R,CH):
    pad=3; it=[]
    for c in CH: w,h=(np.ceil(c['sz']*den*c.get('esc',1)).astype(int)+1+2*pad); it.append((h>w,max(w,h),min(w,h),c))
    it.sort(key=lambda t:(-t[2],-t[1])); x=y=0; fila=0; sky=np.zeros(R,int)
    # skyline sencillo
    for rot,w,h,c in it:
        if w>R: return False
        mejor=None; paso=1 if w<400 else 4
        from numpy.lib.stride_tricks import sliding_window_view as sw
        mx_=sw(sky,w).max(1); j=int(mx_.argmin()); y0=int(mx_[j])
        if y0+h>R: return False
        sky[j:j+w]=y0+h; c['xy']=(j+pad,y0+pad); c['rot']=rot
    return True
for c in CH:
    m=c['q'][0]['m']; c['esc']=1.0 if max(c['sz'])>.5 else .8
    if plan(c['q'][0])=='cielo': c['esc']=.6
    if c['f'] is not None and c['q'][0]['p'][c['f']][...,1].max()<Y0-.1: c['esc']=.3 if max(c['sz'])>6 else .5
RZ_={}
for z_ in ZS:
    cz=[c for c in CH if c['q'][0]['z']==z_]; lo,hi=10,400
    for _ in range(14):
        md=(lo+hi)/2
        if empaca(md,RES,cz): lo=md
        else: hi=md
    assert empaca(lo,RES,cz); print('cartas',z_,len(cz),'densidad px/m',lo,'t',time.time()-T0)
    for c in cz:
        e=lo*c['esc']
        for q in c['q']:
            w=(proy(q['p'] if c['f'] is None else q['p'][c['f']],c['ax'])-c['lo'])*e+.5
            if c['rot']: w=w[...,::-1]
            w=(w+np.array(c['xy']))/RES
            if c['f'] is None: q['uv']=w
            else: q['uv'][c['f']]=w
# mallas sueltas de los personajes
exec(open('/tmp/caf/v3/gente.py').read())
# sondas de luz
SON=[]; 
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); bm.verts.index_update(); icv=np.array([v.co[:] for v in bm.verts]); icf=np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
gxs=np.linspace(-3.0,2.7,9); gys=np.linspace(-4.7,5.3,15)
for y in gys:
    for x in gxs: SON.append((x,y,.95))
SON.append((JX,JY-.25,1.5))
SOG={}
for z_,xs,ys,h_ in (('a',np.linspace(3.9,8.9,7),np.linspace(-1.2,6.2,9),2.75+.95),('j',np.linspace(3.9,8.9,7),np.linspace(-1.2,6.2,9),.95),('p',np.linspace(-9.3,-3.9,7),np.linspace(-1.2,6.2,9),.95)):
    SOG[z_]=(len(SON),xs,ys); SON+=[(x,y,h_) for y in ys for x in xs]
# por la escalera: de abajo a arriba
SOG['e']=(len(SON),np.linspace(4.6,8.1,8),None); SON+=[(x,6.13,min(2.75,max(0,(8.0-x)/3.36*2.75))+.95) for x in np.linspace(4.6,8.1,8)]
# ---- mallas para el horno ----
for o in list(COL.objects):
    if o.type=='MESH': bpy.data.objects.remove(o,do_unlink=True)
def suelda(L,uv):
    """vértices únicos por (posición, normal, uv, objeto)"""
    pos=[];nor=[];uvs=[];idx=[];mi=[];col=[];base=0
    for q in L:
        p=q['p'].reshape(-1,3); n=q['n'].reshape(-1,3); k=np.concatenate([np.round(p,5),np.round(n,2)]+([np.round(q['uv'].reshape(-1,2),6)] if uv else []),1)
        u,a,b=np.unique(k,axis=0,return_index=True,return_inverse=True); b=b.reshape(-1); q['i0']=base; q['nv']=len(u); q['idx']=b.reshape(-1,3)
        pos.append(p[a]); nor.append(n[a]); idx.append(b.reshape(-1,3)+base); mi+= [q['m']]*len(b.reshape(-1,3))
        if uv: uvs.append(q['uv'].reshape(-1,2)[a])
        base+=len(u)
    return np.concatenate(pos),np.concatenate(nor),(np.concatenate(uvs) if uv else None),np.concatenate(idx),mi
def crea(nombre,pos,idx,mi,uv=None):
    me=bpy.data.meshes.new(nombre); me.from_pydata(pos.tolist(),[],idx.tolist()); ns=sorted(set(mi)); 
    for n in ns: me.materials.append(bpy.data.materials.get(n))
    t={n:i for i,n in enumerate(ns)}; me.polygons.foreach_set('material_index',[t[n] for n in mi]); me.polygons.foreach_set('use_smooth',[True]*len(mi))
    if uv is not None: l=me.uv_layers.new(name='luz'); l.data.foreach_set('uv',uv[idx.reshape(-1)].reshape(-1))
    o=bpy.data.objects.new(nombre,me); COL.objects.link(o); me.update(); return o
dentro=[q for q in VC if q['g'] not in('fuera','vidrio')]; fue=[q for q in VC if q['g'] in('fuera','vidrio')]
LMP={};VCP={};oL={};oV={}
for z_ in ZS:
    LMP[z_]=suelda([q for q in LM if q['z']==z_],True); VCP[z_]=suelda([q for q in dentro if q['z']==z_],False)
    oL[z_]=crea('LM'+z_,LMP[z_][0],LMP[z_][3],LMP[z_][4],LMP[z_][2]); oV[z_]=crea('VC'+z_,VCP[z_][0],VCP[z_][3],VCP[z_][4])
FUP=suelda(fue,False); oF=crea('FU',FUP[0],FUP[3],FUP[4]); oF.hide_render=True
sp=np.concatenate([icv*.04+np.array(s) for s in SON]); si=np.concatenate([icf+12*i for i in range(len(SON))]); oS=crea('SO',sp,si,['crema']*len(si)) if bpy.data.materials.get('crema') else None
print('vertices',{z:(len(LMP[z][0]),len(VCP[z][0])) for z in ZS},'fuera',len(FUP[0]))
# materiales: todo difuso, sin relieve
im=bpy.data.images.new('luz',RES,RES,alpha=False,float_buffer=True)
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    if b:
        b.inputs['Metallic'].default_value=0; b.inputs['Transmission Weight'].default_value=0; b.inputs['Coat Weight'].default_value=0; b.inputs['Specular IOR Level'].default_value=.2
        for l in list(b.inputs['Normal'].links): nt.links.remove(l)
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t
S.render.engine='CYCLES'; cy=S.cycles; cy.use_denoising=False; cy.max_bounces=5; cy.diffuse_bounces=4; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=False; cy.caustics_reflective=False; cy.caustics_refractive=False
bk=S.render.bake; bk.use_pass_direct=True; bk.use_pass_indirect=True; bk.use_pass_color=False; bk.margin=4; bk.margin_type='EXTEND'; bk.use_clear=True
LUC=[o for o in COL.objects if o.type=='LIGHT']
def natural(o): return 'A' in o
EM={m.name:m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value for m in bpy.data.materials if m.use_nodes and m.node_tree.nodes.get('Principled BSDF')}
def grupo_luz(g):
    for o in LUC: o.hide_render=natural(o)!=(g=='A')
    bg.inputs[1].default_value=.7 if g=='A' else 0
    for m in bpy.data.materials:
        if m.name in EM: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=EM[m.name] if (m.name.startswith('vent')==(g=='A')) else 0
    sky.node_tree.nodes['Emission'].inputs[1].default_value=2.4 if g=='A' else 0
def sel(o):
    for x in COL.objects: x.select_set(x==o)
    bpy.context.view_layer.objects.active=o
import pickle
bk.target='VERTEX_COLORS'; gente_ao()
for o in COL.objects: o.hide_render=o is oF or o==oF
bg.inputs[0].default_value=lin('#6a6aa0')
pickle.dump(dict(LM=LM,VC=dentro,FU=fue,LMP=LMP,VCP=VCP,FUP=FUP,INFO=INFO,LLA=LLA,PAN=PAN,SON=SON,SOG=SOG,gxs=gxs,gys=gys,icv=icv,GENTE=GENTE,gato=(gx,gy,gz),puerta=DB),open(SAL+'todo.pkl','wb')); print('GEO',time.time()-T0)
if A.get('solo')=='geo': sys.exit()
def verts(o,n,g):
    a=o.data.color_attributes.new('l'+g,'FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a; sel(o); bpy.ops.object.bake(type='DIFFUSE'); a=o.data.color_attributes['l'+g]; v=np.empty(len(o.data.vertices)*4,np.float32); a.data.foreach_get('color',v); np.save(SAL+n+g+'.npy',v.reshape(-1,4)[:,:3])
for z_ in ZON:
    for g in 'AB':
        grupo_luz(g); t=time.time(); cy.samples=max(SPA*4,int(A.get('spv',0))); bk.target='VERTEX_COLORS'; verts(oV[z_],'v_'+z_,g)
        if z_==ZON[0]: verts(oS,'so',g)
        print('vertices',z_,g,time.time()-t); t=time.time(); cy.samples=SPA; bk.target='IMAGE_TEXTURES'; sel(oL[z_]); bpy.ops.object.bake(type='DIFFUSE'); px=np.empty(RES*RES*4,np.float32); im.pixels.foreach_get(px); np.save(SAL+'lm_'+z_+g+'.npy',px.reshape(RES,RES,4)[...,:3]); print('horno',z_,g,time.time()-t)
print('FIN',time.time()-T0)
