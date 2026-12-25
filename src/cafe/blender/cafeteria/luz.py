# ---------- luz ----------
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=lin('#6a6aa0'); bg.inputs[1].default_value=.7
def nat(o): o['A']=1; return o
d=V((1,.1,-.5)); nat(light('SUN',(0,0,5),20,'#ffa257',.012,d.to_track_quat('-Z','Y').to_euler()))
nat(light('AREA',(X0+.1,4,1.9),95,'#ff9f6a',2.7,(0,-math.pi/2,0),1.7)); nat(light('AREA',(.3,-1.2,2.7),42,'#a89ac0',3,(math.radians(62),0,0)))
nat(light('AREA',(-1.5,-8.5,5),620,'#ffb48a',5,(math.radians(62),0,math.radians(-8))))
light('AREA',(.2,2.6,3.0),45,'#ffcf98',3.5)
