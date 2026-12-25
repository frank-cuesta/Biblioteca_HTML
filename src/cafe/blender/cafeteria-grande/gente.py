# ---------- personajes por piezas ----------
GENTE={}; DEC=.22
def junta(nombre,piv,objs,padre):
    GENTE[nombre]=dict(piv=list(piv),padre=padre,o=objs)
def nuevos(f):
    n0=len(COL.objects); f(); return [o for o in list(COL.objects)[n0:] if o.type=='MESH']
def yo_partes(HT=1.68,hh=.31):
    hb=HT-hh; hip=.54*hb; sh=.945*hb; r=hh/2; hz=hb+r; B=lambda p,m,v=.012,k=7:blob(p,m,v,k)
    sk=mat('pielyo','#dba480',.55); ch=mat('chaq','#2f5568',.85,kind='fabric'); ch2=mat('chaq2','#24424f',.9); pt=mat('pantyo','#3a3230',.9); za=mat('zap','#d8c6a8',.7); su=mat('suela','#f2e8d4',.7); pe=mat('pelo','#2a170f',.45); bu=mat('buf','#c07a2c',.95,kind='fabric'); mo=mat('morral','#7a4222',.7); co=mat('cor','#c79a4e',.5)
    lt=hip*.47; ls=hip*.45; dz=.0
    junta('cadera',(0,0,hip),nuevos(lambda:B([((0,0,hip),.13,(1.05,.85,.8))],pt)),'')
    for i,s in enumerate((-1,1)):
        h=V((s*.078,0,hip-.02)); k=h-V((0,0,lt)); t=k-V((0,0,ls)); n='DI'[i]
        junta('muslo'+n,h,nuevos(lambda:B([(h,k,.085,.066)],pt)),'cadera'); junta('pierna'+n,k,nuevos(lambda:B([(k,t+V((0,0,.02)),.0665,.056)],pt)),'muslo'+n)
        def pie(): B([(t+V((0,.03,-.03)),t+V((s*.006,-.12,-.038)),.052,.046)],za,.009); box((.1,.25,.026),t+V((s*.003,-.045,-.072)),su,.012)
        junta('pie'+n,t,nuevos(pie),'pierna'+n)
        sho=V((s*.142,0,sh-.055)); el=sho+V((s*.075,0,-.255)); d=V((-s*.012,-.21*math.sin(.35),-.21*math.cos(.35))); ha=el+d; dn=d.normalized()
        junta('brazo'+n,sho,nuevos(lambda:B([(sho,el,.069,.058)],ch)),'torso')
        def ante(): B([(el,ha,.0575,.048)],ch); B([(ha,ha+dn*.012,.05,.05)],ch2,.009,2); B([(ha+dn*.05,.044,(.8,1,1.15))],sk,.008,3)
        junta('ante'+n,el,nuevos(ante),'brazo'+n)
    def torso():
        B([((0,.005,hip+.05),(0,0,sh-.12),.142,.152),((-.07,0,sh-.07),(.07,0,sh-.07),.1,.1),((-.142,0,sh-.055),(.142,0,sh-.055),.068,.068)],ch)
        B([((.15*math.cos(t),.01+.125*math.sin(t),hip),(.15*math.cos(t+.35),.01+.125*math.sin(t+.35),hip),.026,.026) for t in[i*.35 for i in range(18)]],ch2,.01,3)
        t=tor(r*.55,.043,(0,.0,sh+.028),bu,(.12,0,0)); t.scale=(1.08,1.05,1.25); blob([((.05,-.1,sh+.0),(.075,-.165,sh-.17),.034,.028)],bu,.01,3)
        box((.29,.15,.34),(0,.2,sh-.215),mo,.05); box((.3,.165,.13),(0,.203,sh-.085),mo,.045); box((.2,.06,.13),(0,.29,sh-.29),mo,.028)
        for s in(-1,1): box((.033,.02,.13),(s*.075,.29,sh-.16),co,.006); blob([(V((s*.11,.13,sh+.0)),V((s*.115,.0,sh+.045)),.02,.02),(V((s*.115,.0,sh+.045)),V((s*.125,-.115,sh-.06)),.02,.02),(V((s*.125,-.115,sh-.06)),V((s*.15,-.07,sh-.25)),.02,.02),(V((s*.15,-.07,sh-.25)),V((s*.13,.12,sh-.31)),.02,.02)],co,.01,2)
    junta('torso',(0,0,hip),nuevos(torso),'cadera')
    GENTE['llavero']=dict(piv=[.13,.3,sh-.27],padre='torso',o=[])
    e=bpy.data.objects.new('x',None); COL.objects.link(e)
    def cab():
        cabeza(e,r,hz,hb,sh,sk); cara(e,r,hz,sk,pe)
        ps=[((0,r*.1,hz+r*.2),r*.97,(1.0,.98,.96)),((0,r*.4,hz-r*.15),r*.72,(1.14,.75,1.05))]; random.seed(3)
        for lv in range(3):
            NM=9
            for k in range(NM):
                a=math.pi/2+(k-(NM-1)/2+(lv%2)*.5)*.44; z0=[.6,.18,-.22][lv]; q=[.74,.98,.94][lv]; p=V((q*math.cos(a)*r*.96,r*.08+q*math.sin(a)*r*.93,hz+z0*r)); dd=V((math.cos(a)*.3+random.uniform(-.2,.2),math.sin(a)*.3,-1)).normalized()*r*random.uniform(.42,.6); ps.append((p,p+dd,r*.29,r*.1))
        for k in range(6): x=-.62+k*.25; ps+=[(V((x*r*.6,-r*.35,hz+r*.86)),V((x*r*1.0+r*.03,-r*(.74-.25*x*x),hz+r*.62)),r*.2,r*.17),(V((x*r*1.0+r*.03,-r*(.74-.25*x*x),hz+r*.62)),V((x*r*1.12+r*.1,-r*(.86-.3*x*x),hz+r*(.3+.06*abs(x)))),r*.17,r*.07)]
        blob(ps,pe,.0085,7)
    junta('cabeza',(0,0,sh+.02),nuevos(cab),'torso')
yo_partes()
# bartender: cuerpo, cabeza y gestos
JH,JHH=1.76,.31; jhb=JH-JHH; jr=JHH/2; jhz=jhb+jr; jsh=.945*jhb
_c,_k,_b=cabeza,cara,blob
guard=[]
def cabeza(*a): guard.append('c')
def cara(*a): pass
def blob(ps,m,*a,**k):
    return None if m.name.startswith('rizos') else _b(ps,m,*a,**k)
def jpiernas():
    pt=mat('pantjo','#2b2f38',.9); za=mat('zapjo','#3a2418',.6)
    for s in(-1,1): _b([((s*.085,0,.8),(s*.092,.0,.42),.092,.074),((s*.092,0,.42),(s*.095,.01,.09),.074,.06)],pt,.014,3); _b([((s*.095,.03,.05),(s*.1,-.12,.04),.052,.046)],za,.011,3)
junta('jcuerpo',(0,0,0),nuevos(lambda:(joven((0,0,0),0),jpiernas())),'')
cabeza,cara=_c,_k
sj=mat('pieljo','#b9794f',.55); pj_=mat('rizos','#1b0f0a',.5); e0=bpy.data.objects.new('x',None); COL.objects.link(e0)
RZ=[]
def blob(ps,m,*a,**k):
    if m.name.startswith('rizos') and len(ps)>20: return _b(ps,m,*a,**k)
    return None
def solorizos():
    global cabeza,cara; cabeza=cara=lambda *a:None; bx=box
    antes=set(COL.objects); e=joven((0,0,0),0); 
    for o in list(COL.objects):
        if o not in antes and o.type=='MESH' and not (o.data.materials and o.data.materials[0].name.startswith('rizos')): bpy.data.objects.remove(o,do_unlink=True)
riz=nuevos(solorizos); blob=_b; cabeza,cara=_c,_k
def jc(): cabeza(e0,jr,jhz,jhb,jsh,sj)
junta('jcabeza',(0,0,jsh+.03),nuevos(jc)+riz,'')
def gesto(ex): return nuevos(lambda:cara(e0,jr,jhz,sj,pj_,ex))
def parte(L,ojos):
    r_=[]
    for o in L:
        n=o.data.materials[0].name.split('.')[0]; es=('ojo' if n.startswith(('ojo','brillo')) else 'boca' if n.startswith(('boca','leng')) else 'fijo'); r_.append((es,o))
    return r_
f=parte(gesto('feliz'),1); p_=parte(gesto('parpadeo'),1); h_=parte(gesto('habla'),1)
junta('jfijo',(0,0,jsh+.03),[o for k,o in f if k=='fijo'],'jcabeza'); junta('jojos',(0,0,jhz),[o for k,o in f if k=='ojo'],'jcabeza'); junta('jboca',(0,0,jhz),[o for k,o in f if k=='boca'],'jcabeza')
junta('jparp',(0,0,jhz),[o for k,o in p_ if k=='ojo'],'jcabeza'); junta('jhabla',(0,0,jhz),[o for k,o in h_ if k=='boca'],'jcabeza')
for key,m in M.items():
    if m.name not in INFO: name,hexc,rough,metal,kind,emis,scale=key; INFO[m.name]=dict(c=hexc,r=rough,m=metal,k=kind or '',e=emis,coat=m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value,n=name,t=0)
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
for k,g in GENTE.items():
    g['L']=[]
    for o in g.pop('o'):
        q=malla(o,dg)
        if q: q['m']=o.data.materials[0].name; q['off']=.3; g['L'].append(q)
print('gente tri',{k:sum(len(q['p']) for q in g['L']) for k,g in GENTE.items()},'t',time.time()-T0)
def gente_ao():
    """sombra propia: cada personaje solo, en un cielo blanco"""
    for o in list(COL.objects): o.hide_render=True
    bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1; cy.samples=128
    for k,g in GENTE.items():
        if g['L']: g['P']=suelda(g['L'],False)
    for ks in (('cadera','musloD','musloI','piernaD','piernaI','pieD','pieI','torso','brazoD','brazoI','anteD','anteI','cabeza'),('jcuerpo','jcabeza','jfijo','jojos','jboca'),('jparp',),('jhabla',)):
        os_=[]
        for k in ks: q=GENTE[k]['P']; os_.append((k,crea(k,q[0],q[3],q[4])))
        for k,o in os_:
            a=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a; sel(o); bpy.ops.object.bake(type='DIFFUSE'); a=o.data.color_attributes['ao']; v=np.empty(len(o.data.vertices)*4,np.float32); a.data.foreach_get('color',v); GENTE[k]['ao']=v.reshape(-1,4)[:,1]
        for k,o in os_: bpy.data.objects.remove(o,do_unlink=True)
    print('ao listo',time.time()-T0)
