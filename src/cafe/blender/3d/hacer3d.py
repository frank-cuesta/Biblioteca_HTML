# arma cafe3d.py = escena de cafe.py (hasta la cámara) con el cuarto cerrado + horno.py
s=open('cafe.py').read(); s=s[:s.index("# ---------- cámara ----------")]
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:70]; s=s.replace(a,b)
r("X0,X1,Y0,Y1,Z1=-3.5,3.5,-3.2,6.6,3.25","X0,X1,Y0,Y1,Z1=-3.5,3.5,-1.5,6.6,3.25")
r("b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg if not TOY else 4","b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=2 if w>.03 else 1")
r("def cyl(r,h,loc,m,rot=(0,0,0),r2=None,bv=.006,n=48):\n","def cyl(r,h,loc,m,rot=(0,0,0),r2=None,bv=.006,n=48):\n    n=max(6,int(n*(.3 if r<.03 else .42 if r<.1 else .6)))\n")
r("bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r)","bmesh.ops.create_uvsphere(bm,u_segments=10 if r<.03 else 16,v_segments=6 if r<.03 else 10,radius=r)")
r("def lathe(pr,loc,m,n=40,rot=(0,0,0),sc=1):\n","def lathe(pr,loc,m,n=40,rot=(0,0,0),sc=1):\n    n=12 if n<=24 else 28 if pr[-1][0]>.0 or n>40 else 18\n")
r("def tor(R,r,loc,m,rot=(0,0,0),a=40,b=12):\n","def tor(R,r,loc,m,rot=(0,0,0),a=40,b=12):\n    a,b=(14,5) if r<.003 or R<.03 else (26,8) if R>.06 else (18,6)\n")
r("    if parent: o.parent=parent\n    return o\ndef light","    d=o.modifiers.new('d','DECIMATE'); d.ratio=DEC\n    if parent: o.parent=parent\n    return o\ndef light")
r("ICO=None\ndef blob","ICO=None; DEC=.2\ndef blob")
r("(x+wd/2,(a+b)/2,-.02),mat('piso%d'%(int(h*20)),hx,.38,kind='wood',coat=.2),.003)","(x+wd/2,(a+b)/2,-.02),mat('piso%d'%(int(h*20)),hx,.38,kind='wood',coat=.2),0)")
r("(.3,-2.6,2.7)","(.3,-1.2,2.7)")
r("# ---------- luz ----------",open('/tmp/caf/frente.py').read()+"\n# ---------- luz ----------")
r("me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.validate(); return","me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.validate(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return")
r("oz+r*.29+up),(x+s*r*.14,fy+r*.08,oz+r*.27+up)","oz+r*.27+up),(x+s*r*.14,fy+r*.08,oz+r*.285+up)")
import re
s=re.sub(r"if MODO=='(fondo|cerca|prueba)'.*\n","",s)
open('cafe3d.py','w').write(s+open('horno.py').read())
