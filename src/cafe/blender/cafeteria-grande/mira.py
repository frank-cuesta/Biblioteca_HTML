# vista rápida sin hornear
bpy.context.view_layer.update(); S.render.engine='CYCLES'; S.cycles.samples=14; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=4; S.view_settings.view_transform='AgX'; S.view_settings.exposure=.6; S.render.resolution_x=800; S.render.resolution_y=450; S.render.image_settings.file_format='PNG'
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); COL.objects.link(cam); S.camera=cam; c.lens=22; joven((JX,JY,.12),.14)
_b=blob; exec(open('/tmp/caf/v3/gente.py').read().split("def jpiernas():")[1].split("junta('jcuerpo'")[0].join(['def jpiernas():','']))
n0=len(COL.objects); jpiernas()
for o in list(COL.objects)[n0:]: o.location=(JX,JY,.12)
for m in bpy.data.materials:
    if m.name.startswith('vidrio'): m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.06
VI=dict(a=((-.3,-1.2,1.6),(.6,4,1.9)),b=((-.8,5.0,1.7),(1.6,-1.5,1.6)),c=((2.6,.2,1.7),(-2.6,4.5,1.1)),d=((1.5,-9.5,2.2),(2.2,-1.5,2.7)),e=((-2.6,1.9,1.7),(3.4,3.0,2.2)),f=((2.6,1.9,1.6),(6.5,2.2,1.2)),
 g=((4.2,5.2,1.7),(7.5,-.5,1.0)),h=((4.3,-.9,1.7),(8.8,4.2,1.0)),i=((4.0,-.6,4.4),(7.5,4.5,3.6)),j=((8.7,5.2,4.4),(4.0,.5,3.5)),k=((3.9,4.4,4.5),(-1.5,1.0,.6)),l=((-4.0,-.9,1.8),(-8.5,4.5,1.2)),m=((-4.4,6.2,2.1),(-8.6,-.6,.8)),n=((-9.0,3.2,1.9),(-3.6,2.2,1.5)),o=((9.0,6.2,1.8),(5.0,3.5,1.2)),p=((-7.2,-.5,1.5),(-8.8,-.5,.8)),r=((1.6,1.9,1.5),(3.6,1.92,1.5)),t=((1.0,5.2,1.8),(1.9,5.5,.8)),q=((7.4,1.3,1.6),(7.4,-1.4,1.2)))
for k in A['mira']:
    p,t=VI[k]; cam.location=p; cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); S.render.filepath='/tmp/caf/v3/m_%s.png'%k; bpy.ops.render.render(write_still=True); print(k,time.time()-T0)
sys.exit()
