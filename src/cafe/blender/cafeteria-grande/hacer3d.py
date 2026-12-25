import re
s=open('/tmp/caf/v3/cafe.py').read(); D='/tmp/caf/v3/'
cab=s[:s.index("# ---------- cascarón ----------")]; per=s[s.index("# ---------- personas ----------"):s.index("# ---------- luz ----------")]
gato=s[s.index("gm=mat('gato'"):s.index("print('t gato'")]; piano=s[s.index("# ---------- piano y contrabajo"):s.index("# cuadros, espejo")]; planta=s[s.index("def planta(x,y,z"):s.index("planta(-3.12,5.35")]
lug=open(D+'lugar.py').read().replace('#__GATO__',gato).replace('#__PIANO__',piano).replace('#__PLANTA__',planta)
TAG='''
def nat(o): o['A']=1; return o

def zona_(z):
    for o in COL.objects:
        if o.type=='MESH' and 'z' not in o: o['z']=z
'''
f_=lambda n: open(D+n+'.py').read()
s=cab+TAG+lug+"\nzona_('s')\n"+f_('altillo')+"\nzona_('a')\n"+f_('juegos')+"\nzona_('j')\n"+f_('patio')+"\nzona_('p')\n"+per+"\nzona_('s')\n"+f_('luz')
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:70]; s=s.replace(a,b)
r("X0,X1,Y0,Y1,Z1=-3.5,3.5,-3.2,6.6,3.25","X0,X1,Y0,Y1,Z1=-3.5,3.5,-1.5,6.6,3.25")
r("b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg if not TOY else 4","b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=2 if w>.03 else 1")
r("    return bevel(obj('c',me,m,loc,rot),min(bv*BV,min(size)*.45))","    return bevel(obj('c',me,m,loc,rot,bv>0 or m.name.startswith('piso') and m.name[4:5].isdigit()),min(bv*BV,min(size)*.45)) # plana")
r("def cyl(r,h,loc,m,rot=(0,0,0),r2=None,bv=.006,n=48):\n","def cyl(r,h,loc,m,rot=(0,0,0),r2=None,bv=.006,n=48):\n    n=max(5,int(n*(.3 if r<.03 else .42 if r<.1 else .6)))\n")
r("bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r)","bmesh.ops.create_uvsphere(bm,u_segments=8 if r<.03 else 14,v_segments=5 if r<.03 else 8,radius=r)")
r("def lathe(pr,loc,m,n=40,rot=(0,0,0),sc=1):\n","def lathe(pr,loc,m,n=40,rot=(0,0,0),sc=1):\n    n=n if n<=6 else 12 if n<=24 else 28 if n>40 else 18\n")
r("def tor(R,r,loc,m,rot=(0,0,0),a=40,b=12):\n","def tor(R,r,loc,m,rot=(0,0,0),a=40,b=12):\n    a,b=(14,5) if r<.003 or R<.03 else (22,6) if R>.06 else (18,6)\n")
r("    if parent: o.parent=parent\n    return o\ndef light","    d=o.modifiers.new('d','DECIMATE'); d.ratio=DEC\n    if parent: o.parent=parent\n    return o\ndef light")
r("ICO=None\ndef blob","ICO=None; DEC=.2\ndef blob")
r("me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.validate(); return","me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.validate(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return")
r("oz+r*.29+up),(x+s*r*.14,fy+r*.08,oz+r*.27+up)","oz+r*.29+up),(x+s*r*.14,fy+r*.08,oz+r*.288+up)")
# barista: sin corbatín
r("    for s in(-1,1): sph(.026,(s*.03,-.13,sh+.012),pj,(1.25,.6,.85)).parent=e\n    sph(.012,(0,-.14,sh+.012),pj).parent=e\n","")
s=re.sub(r"if MODO=='(fondo|cerca|prueba)'.*\n","",s)
open(D+'cafe3d.py','w').write(s+open(D+'horno.py').read())
