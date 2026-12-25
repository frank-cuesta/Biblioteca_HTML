# vista rápida sin hornear
bpy.context.view_layer.update(); S.render.engine='CYCLES'; S.cycles.samples=14; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=4; S.view_settings.view_transform='AgX'; S.view_settings.exposure=.6; S.render.resolution_x=800; S.render.resolution_y=450; S.render.image_settings.file_format='PNG'
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); COL.objects.link(cam); S.camera=cam; c.lens=22; joven((JX,JY,.12),.14)
for m in bpy.data.materials:
    if m.name.startswith('vidrio'): m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.06
VI=dict(a=((-.1,-1.2,1.6),(.3,4,1.4)),b=((-.8,5.0,1.7),(1.6,-1.5,1.2)),c=((2.6,.2,1.7),(-2.6,4.5,1.1)),d=((-.05,-6.2,1.5),(-.05,-1.5,1.9)),e=((-2.6,1.9,1.7),(3.4,3.3,1.5)),f=((2.05,3.8,1.52),(2.2,5.42,1.4)))
for k in A['mira']:
    p,t=VI[k]; cam.location=p; cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); S.render.filepath='/tmp/caf/v2/m_%s.png'%k; bpy.ops.render.render(write_still=True); print(k,time.time()-T0)
sys.exit()
