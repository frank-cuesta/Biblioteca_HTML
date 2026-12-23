# Parte el modelo: «antes.onnx» (todo menos dibujar la onda; los pesos se leen del archivo original) y «onda.json» (dónde está cada peso de la última etapa)
import onnx,json,numpy as np,os
from onnx import helper as h, numpy_helper as nh
SRC='/tmp/kt/mini.onnx'; DST='/home/claude/biblioteca_html/src/voces/'
RAW=open(SRC,'rb').read(); m=onnx.load(SRC); g=m.graph; prod={o:n for n in g.node for o in n.output}; ini={i.name:i for i in g.initializer}
def donde(t):
    r=t.raw_data; assert r,t.name; o=RAW.find(r); assert o>0; return [o,len(r)]
def ext(G):
    for i in G.initializer:
        if len(i.raw_data)>=512:
            o,l=donde(i); i.ClearField('raw_data'); i.data_location=onnx.TensorProto.EXTERNAL
            for k,v in (('location','modelo'),('offset',str(o)),('length',str(l))): e=i.external_data.add(); e.key=k; e.value=v
def cut(outs,dst):
    M=onnx.ModelProto(); M.CopyFrom(m); G=M.graph; pr={o:n for n in G.node for o in n.output}; st=[a for a,b in outs]; ids=set()
    while st:
        n=pr.get(st.pop())
        if n is None or id(n) in ids: continue
        ids.add(id(n)); st+=[x for x in n.input if x]
    for n in G.node:
        if n.name=='/Cast_3': n.attribute[0].i=1
    keep=[]
    for n in G.node:
        if id(n) in ids: c=onnx.NodeProto(); c.CopyFrom(n); c.ClearField('doc_string'); keep.append(c)
    used={x for n in keep for x in n.input}; I=[]
    for i in G.initializer:
        if i.name in used: c=onnx.TensorProto(); c.CopyFrom(i); I.append(c)
    del G.node[:]; G.node.extend(keep); del G.initializer[:]; G.initializer.extend(I); ext(G); del G.value_info[:]; del G.output[:]
    for a,b in outs:
        if a!=b: G.node.append(h.make_node('Identity',[a],[b]))
        G.output.append(h.make_tensor_value_info(b,onnx.TensorProto.INT64 if b=='durations' else 1,None))
    open(dst,'wb').write(M.SerializeToString()); print(dst,len(keep),os.path.getsize(dst))
cut([('/LeakyRelu_22_output_0','x0'),('/Concat_11_output_0','har'),('durations','durations')],DST+'antes.onnx')
P={}
def peso(nm):
    p=prod.get(nm)
    if p is not None and p.op_type=='DequantizeLinear':
        q,s=ini[p.input[0]],ini[p.input[1]]; ax=[a.i for a in p.attribute if a.name=='axis']; assert not(len(p.input)>2 and p.input[2] and nh.to_array(ini[p.input[2]]).any()); return dict(d=list(q.dims),q=donde(q),s=donde(s),n=int(np.prod(s.dims or [1])),ax=ax[0] if ax else 1)
    t=ini[nm]; return dict(d=list(t.dims),f=donde(t))
def up(o,ops):  # sube por el grafo desde o hasta el primer nodo de ese tipo
    st=[o]; seen=set()
    while st:
        x=st.pop(0); n=prod.get(x)
        if n is None or x in seen: continue
        seen.add(x)
        if n.op_type in ops: return n
        st+=list(n.input)
W={}
for n in g.node:
    if n.op_type in('Conv','ConvTranspose') and 'decoder.generator' in n.input[1]:
        nm=n.input[1].replace('m.decoder.generator.','').replace('.weight_dq',''); W[nm]=peso(n.input[1]); W[nm]['b']=donde(ini[n.input[2]])
for i in ini.values():
    if 'generator' in i.name and '.alpha' in i.name: W[i.name.replace('m.decoder.generator.','')]=peso(i.name)
for n in g.node:
    if n.op_type=='Gemm' and 'generator' in n.input[1] and 'adain' in n.input[1]:
        at={a.name:h.get_attribute_value(a) for a in n.attribute}; nm=n.input[1].replace('m.decoder.generator.','').replace('.weight_dq',''); W[nm]=peso(n.input[1]); W[nm]['b']=donde(ini[n.input[2]]); W[nm]['tr']=at.get('transB',0); GI=n.input[0]
for x in('stft.w_inv','stft.w_env'): W[x]=peso(x)
S=prod[GI]; print('estilo',S.op_type,[nh.to_array(prod[x].attribute[0].t).tolist() if x in prod and prod[x].op_type=='Constant' else x for x in S.input])
e=[n for n in g.node if n.name=='/Add_149'][0]; print('eps',nh.to_array(prod[e.input[1]].attribute[0].t))
json.dump(W,open(DST+'onda.json','w'),separators=(',',':')); print(len(W),os.path.getsize(DST+'onda.json')); print({k:v for k,v in list(W.items())[:3]}); print(W['noise_res.0.adain1.0.fc'],W['noise_res.0.alpha1.0'],W['ups.0'],W['stft.w_inv'])
