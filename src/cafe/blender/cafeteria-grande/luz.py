# ---------- luz ----------
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=lin('#6a6aa0'); bg.inputs[1].default_value=.7
d=V((1,.1,-.5)); nat(light('SUN',(0,0,5),20,'#ffa257',.012,d.to_track_quat('-Z','Y').to_euler()))
nat(light('AREA',(X0+.1,4,1.9),95,'#ff9f6a',2.7,(0,-math.pi/2,0),1.7)); nat(light('AREA',(.3,-1.2,2.7),42,'#a89ac0',3,(math.radians(62),0,0)))
nat(light('AREA',(-1.5,-8.5,5),620,'#ffb48a',5,(math.radians(62),0,math.radians(-8)))); nat(light('AREA',(7.5,-8.5,5),420,'#ffb48a',5,(math.radians(62),0,math.radians(8))))
nat(light('AREA',(6.5,Y0+.1,4.25),40,'#ffb890',2.5,(math.radians(90),0,0),1.1))
light('AREA',(.2,2.6,3.55),70,'#ffcf98',3.6)
