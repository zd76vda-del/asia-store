import bpy,math,sys,random
from mathutils import Vector
R=math.radians
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=32; s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print(e)
    s.cycles.max_bounces=8; s.render.film_transparent=True; s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception: pass
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.75,.72,.8,1); b.inputs[1].default_value=.55
    return s
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(col,rough=.4,metal=0,trans=0,emit=0,coat=0,bump=None):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; c=hexc(col)
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if trans: b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.3
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.05
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump; bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; n.links.new(t.outputs[0],bp.inputs['Height']); n.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def gradmat(stops,axis='Y',emit=1.0,wave=True):
    # generated wallpaper: brand gradient with light ribbons
    m=bpy.data.materials.new('g'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new
    tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,R(-50)); L(tc.outputs['Generated'],mp.inputs[0])
    w=n.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=.55; w.inputs['Distortion'].default_value=4.5; w.inputs['Detail'].default_value=.4; w.inputs['Detail Scale'].default_value=.8; L(mp.outputs[0],w.inputs[0])
    r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=hexc(stops[0]); e[-1].color=hexc(stops[-1])
    for i,s in enumerate(stops[1:-1]): x=e.new((i+1)/(len(stops)-1)); x.color=hexc(s)
    L(w.outputs['Fac'],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); L(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit; b.inputs['Roughness'].default_value=.08
    return m
def add(o,m,parent=None):
    o.data.materials.clear(); o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def box(size,loc,m,r=.05,seg=8,parent=None,vr=None,rot=(0,0,0)):
    """rounded slab; vr = radius of the vertical (z) corners"""
    if vr:
        x,y,z=size; c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; s=c.splines.new('POLY'); P=[]
        ir=min(r,z/2*.98); hx,hy=x/2-ir,y/2-ir; q=max(vr-ir,.001)
        for cx,cy,a0 in[(hx-q,hy-q,0),(-hx+q,hy-q,90),(-hx+q,-hy+q,180),(hx-q,-hy+q,270)]:
            for k in range(13): a=R(a0+k*7.5); P.append((cx+q*math.cos(a),cy+q*math.sin(a)))
        s.points.add(len(P)-1); s.use_cyclic_u=True
        for i,p in enumerate(P): s.points[i].co=(p[0],p[1],0,1)
        c.extrude=z/2-ir; c.bevel_depth=ir; c.bevel_resolution=seg
        o=bpy.data.objects.new('b',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; return add(o,m,parent)
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False)
    b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; b.limit_method='NONE'
    bpy.ops.object.shade_smooth(); return add(o,m,parent)
def cyl(r,h,loc,m,bev=.02,parent=None,rot=(0,0,0),v=96,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=loc,rotation=rot,vertices=v)
    o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; b.limit_method='ANGLE'; b.angle_limit=R(40)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)<5
    return add(o,m,parent)
def lathe(prof,loc,m,parent=None,steps=128):
    """prof: [(radius,z)]"""
    me=bpy.data.meshes.new('l'); V=[];F=[]; n=len(prof)
    for i in range(steps):
        a=2*math.pi*i/steps
        for r,z in prof: V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(steps):
        for j in range(n-1): a=i*n+j; b=((i+1)%steps)*n+j; F.append((a,b,b+1,a+1))
    me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location=loc
    for p in me.polygons: p.use_smooth=True
    return add(o,m,parent)
def smoothprof(pts,n=60):
    # Catmull-Rom through points
    P=[pts[0]]+pts+[pts[-1]]; out=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(10):
            t=k/10; out.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return out+[pts[-1]]
def tube(pts,r,m,parent=None,cyc=False,res=24):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=res; s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc; s.use_endpoint_u=not cyc; s.order_u=4; c.use_fill_caps=True
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); return add(o,m,parent)
def torus(R1,r,loc,m,rot=(0,0,0),parent=None,scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,location=loc,rotation=rot,major_segments=128,minor_segments=32); o=bpy.context.object; o.scale=scale; bpy.ops.object.shade_smooth(); return add(o,m,parent)
def empty(loc=(0,0,0),rot=(0,0,0)):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=rot; return e
def area(loc,target,size,power,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=hexc(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens=70):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def studio(brand=False,z=1):
    k='#ffffff'
    area((-4,-4,5),(0,0,z),3,420,k); area((5,-2,3),(0,0,z),2.5,220,'#ffd3ea' if not brand else '#ff7ab8'); area((-3,4,4),(0,0,z),2.5,300,'#cfc0ff' if not brand else '#8a5cff'); area((3,4.5,3),(0,0,z),1,260,'#ffffff' if not brand else '#ff9ad0',4)
# ---------- products (own generic designs) ----------
BR=['#3a1f63','#6c478a','#a14b78','#dd6a8b','#f5a0a8']
def phone(body='#3b3150',face=False,layout=0,parent=None,wall=BR,s=1):
    e=parent or empty(); b=mat(body,.28,.55,coat=.4); fr=mat(body,.18,1); blk=mat('#07060a',.05,coat=1); gl=mat('#0a0812',.22,.0)
    box((1.5,3.15,.17),(0,0,0),fr,.05,parent=e,vr=.24)
    if face:
        box((1.44,3.09,.02),(0,0,.082),blk,.008,parent=e,vr=.22); box((1.37,3.02,.006),(0,0,.0935),gradmat(wall),.002,parent=e,vr=.19); cyl(.035,.008,(0,1.36,.097),blk,0,e)
    else:
        box((1.45,3.1,.03),(0,0,.078),b,.014,parent=e,vr=.22)
        if layout==0:   # horizontal bar
            box((1.24,.5,.07),(0,1.14,.11),mat(body,.2,.7,coat=.6),.03,parent=e,vr=.25)
            for x in(-.4,0,.4): cyl(.165,.05,(x,1.14,.155),mat('#111018',.25,.8),.012,e); cyl(.12,.052,(x,1.14,.157),gl,.01,e); cyl(.045,.054,(x,1.14,.158),mat('#2b2450',.25),0,e)
        elif layout==1: # one round island
            cyl(.5,.07,(0,.95,.11),mat(body,.16,.9),.02,e); cyl(.45,.02,(0,.95,.147),blk,.005,e)
            for a in(45,135,225): cyl(.13,.05,(.24*math.cos(R(a)),.95+.24*math.sin(R(a)),.17),mat('#1b1a22',.2,.8),.01,e); cyl(.095,.052,(.24*math.cos(R(a)),.95+.24*math.sin(R(a)),.172),gl,.006,e)
            cyl(.05,.02,(.17,.78,.158),mat('#fff6e0',.3,emit=.6),0,e)
        else:           # two stacked lenses
            for y in(1.18,.72): cyl(.2,.06,(-.42,y,.11),mat(body,.15,.95),.015,e); cyl(.155,.062,(-.42,y,.113),gl,.01,e); cyl(.06,.064,(-.42,y,.114),mat('#2b2450',.25),0,e)
            cyl(.06,.02,(-.05,1.18,.098),mat('#fff6e0',.3,emit=.6),0,e)
    box((.03,.38,.07),(.755,.5,0),fr,.012,parent=e); box((.03,.62,.07),(-.755,.6,0),fr,.012,parent=e)
    e.scale=(s,)*3; return e
def pose(e,rx,ry,rz,loc): e.rotation_euler=(R(rx),R(ry),R(rz)); e.location=loc; return e
def headphones(c='#efe6ee',a='#a14b78',parent=None):
    e=parent or empty(); m=mat(c,.45); pad=mat('#4a3a4c' if c!='#1b1922' else '#101015',.8,bump=40); mt=mat('#d8c4d2',.2,1); ac=mat(a,.3,.6)
    P=[(1.02*math.cos(R(t)),0,1.35+1.12*math.sin(R(t))) for t in range(-8,189,14)]; tube(P,.075,m,e)
    P=[(.96*math.cos(R(t)),0,1.33+1.07*math.sin(R(t))) for t in range(30,151,12)]; o=tube(P,.1,pad,e); 
    for s in(-1,1):
        tube([(s*1.02,0,1.2),(s*1.05,0,1.0),(s*1.04,0,.72),(s*1.0,0,.5)],.045,mt,e)
        cyl(.56,.3,(s*.98,0,.55),m,.12,e,(0,R(90),0)); cyl(.42,.02,(s*1.14,0,.55),ac,.008,e,(0,R(90),0)); cyl(.36,.03,(s*1.145,0,.55),m,.012,e,(0,R(90),0)); torus(.4,.15,(s*.78,0,.55),pad,(0,R(90),0),e)
    return e
def airfryer(parent=None,c='#2b2531'):
    e=parent or empty(); m=mat(c,.36,coat=.2); g=mat('#d99bb5',.2,1); k=mat('#0b0a10',.08,coat=.6); d=mat('#1d1922',.4)
    box((2.0,2.0,2.45),(0,0,1.3),m,.2,parent=e,vr=.55); box((1.85,1.85,.12),(0,0,.04),d,.03,parent=e,vr=.5)
    box((1.5,.12,1.28),(0,-.98,.88),mat(c,.28,coat=.4),.055,parent=e); box((1.12,.05,.4),(0,-1.0,1.95),k,.02,parent=e)
    box((1.0,.17,.17),(0,-1.36,1.12),d,.07,parent=e); box((1.0,.02,.03),(0,-1.445,1.12),g,.006,parent=e)
    for x in(-.34,.34): box((.13,.36,.13),(x,-1.17,1.12),d,.04,parent=e)
    box((1.5,.02,.025),(0,-1.045,.3),g,.006,parent=e)
    for x in(-.36,-.12,.12,.36): cyl(.05,.012,(x,-1.03,1.88),mat('#ff9ac6',.3,emit=2.5),0,e,(R(90),0,0))
    box((.34,.012,.09),(0,-1.028,2.04),mat('#ffd0e6',.3,emit=2.5),.004,parent=e)
    return e
def kettle(parent=None,c='#f3eaf0'):
    e=parent or empty(); m=mat(c,.35,coat=.3); g=mat('#c98aa5',.22,1); d=mat('#2a2530',.5)
    lathe(smoothprof([(0,.12),(.8,.12),(.86,.2),(.82,.7),(.7,1.3),(.6,1.62),(.58,1.66)]),(0,0,0),m,e); lathe(smoothprof([(.59,1.66),(.5,1.76),(.2,1.82),(0,1.82)]),(0,0,0),m,e); cyl(.88,.12,(0,0,.05),d,.03,e); torus(.835,.016,(0,0,.24),g,parent=e)
    cyl(.05,.12,(0,0,1.88),g,.015,e); lathe([(0,1.93),(.12,1.94),(.13,1.99),(.1,2.03),(0,2.04)],(0,0,0),d,e)
    tube([(.55,0,1.55),(.95,0,1.62),(1.16,0,1.4),(1.1,0,.95),(.8,0,.6)],.075,d,e); tube([(-.62,0,.95),(-.95,0,1.15),(-1.0,0,1.5),(-1.22,0,1.68)],.07,m,e)
    return e
def vacuum(parent=None):
    e=parent or empty(); m=mat('#f1e9f0',.3,coat=.4); d=mat('#1c1922',.35); g=mat('#c98aa5',.2,1)
    cyl(1.25,.34,(0,0,.22),m,.09,e); torus(1.245,.045,(0,0,.18),d,parent=e); cyl(1.0,.02,(0,0,.395),mat('#e6dae4',.2,coat=.6),.008,e); cyl(.3,.16,(0,.35,.46),d,.04,e); torus(.3,.012,(0,.35,.5),g,parent=e); cyl(.27,.01,(0,.35,.545),mat('#38303f',.15,coat=1),0,e)
    box((.4,.12,.012),(0,-.45,.41),d,.005,parent=e,vr=.055); 
    for x in(-.09,.09): cyl(.025,.01,(x,-.45,.42),mat('#ff9ac6',.3,emit=3),0,e)
    return e
def charger(parent=None):
    e=parent or empty(); m=mat('#f6f1f5',.35,coat=.3); d=mat('#2a2530',.4); g=mat('#d0c8d2',.2,1)
    box((.95,.95,1.05),(0,0,.55),m,.16,parent=e)
    for x in(-.22,.22): cyl(.055,.42,(x,.6,.6),g,.02,e,(R(90),0,0))
    for z in(.72,.42): box((.36,.02,.13),(0,-.478,z),d,.008,parent=e)
    tube([(0,-.55,.42),(0,-.95,.42),(.25,-1.35,.2),(.9,-1.35,.05),(1.25,-.7,.05),(.95,.0,.05),(1.15,.7,.05),(1.75,.65,.05),(1.85,-.1,.05),(1.75,-.75,.05)],.05,mat('#a14b78',.6),e)
    box((.24,.36,.12),(0,-.66,.42),mat('#a14b78',.5),.04,parent=e); box((.22,.36,.11),(1.735,-.86,.055),mat('#a14b78',.5),.04,parent=e,rot=(0,0,R(-6))); box((.17,.14,.055),(1.71,-1.08,.055),g,.02,parent=e,rot=(0,0,R(-6)))
    return e
def powerbank(parent=None):
    e=parent or empty(); m=mat('#6c478a',.38,.25,coat=.3); k=mat('#0b0a10',.05,coat=1)
    box((1.35,2.7,.42),(0,0,0),m,.12,parent=e,vr=.26); box((.7,.34,.01),(0,.95,.212),k,.004,parent=e,vr=.1)
    for i in range(4): cyl(.032,.01,(-.18+i*.12,.95,.22),mat('#ffd0e6',.3,emit=3),0,e)
    for x in(-.3,.1): box((.24,.02,.1),(x,1.352,0),k,.006,parent=e)
    tube([(.45,1.3,0),(.45,1.62,.02),(.2,1.78,.05),(-.2,1.78,.05),(-.52,1.6,.04),(-.52,1.36,0)],.05,mat('#2a2036',.6),e); return e
def coffee(parent=None):
    e=parent or empty(); m=mat('#2a2430',.35,coat=.25); g=mat('#cfc3cc',.2,1); k=mat('#0b0a10',.05,coat=1); r=mat('#a14b78',.35,coat=.4)
    box((1.5,1.75,.3),(0,0,.17),m,.09,parent=e); box((1.5,.75,2.2),(0,.5,1.25),m,.1,parent=e); box((1.5,1.6,.72),(0,-.03,2.05),r,.14,parent=e); box((1.2,.85,.03),(0,-.38,.33),g,.012,parent=e)
    cyl(.27,.18,(0,-.42,1.64),g,.03,e); tube([(0,-.55,1.62),(0,-.8,1.6),(0,-1.15,1.57)],.055,m,e); 
    for x in(-.08,.08): cyl(.035,.13,(x,-.42,1.5),g,.01,e)
    lathe(smoothprof([(0,.36),(.2,.36),(.27,.42),(.33,.62),(.36,.78),(.335,.78),(.29,.6),(.2,.44),(0,.42)]),(0,-.42,0),mat('#fbf5f8',.2,coat=.6),e); cyl(.325,.01,(0,-.42,.73),mat('#5a2f1c',.3),0,e); torus(.12,.035,(.42,-.42,.6),mat('#fbf5f8',.2,coat=.6),(R(90),0,0),e)
    cyl(.17,.06,(.4,-.845,2.08),g,.02,e,(R(90),0,0)); box((.5,.02,.2),(-.3,-.835,2.08),k,.008,parent=e); 
    for x in(-.42,-.3,-.18): cyl(.02,.01,(x,-.85,2.08),mat('#ffd0e6',.3,emit=3),0,e,(R(90),0,0))
    return e
def heater(parent=None):
    e=parent or empty(); m=mat('#efe6ed',.4,coat=.2); d=mat('#2a2530',.5); hot=mat('#ff7a3c',.4,emit=5)
    box((1.9,.55,2.5),(0,0,1.55),m,.2,parent=e); box((1.6,.06,1.6),(0,-.27,1.35),d,.02,parent=e,vr=None)
    for i in range(3): cyl(.045,1.4,(0,-.31,.85+i*.5),hot,.01,e,(0,R(90),0))
    for i in range(13): box((1.55,.025,.02),(0,-.36,.62+i*.122),mat('#d8ccd6',.25,1),.006,parent=e)
    for x in(-.6,.6): box((.22,.95,.12),(x,0,.12),d,.05,parent=e); box((.14,.2,.3),(x,0,.27),d,.03,parent=e)
    cyl(.15,.08,(.55,-.3,2.47),d,.03,e,(R(90),0,0)); box((.6,.02,.16),(-.4,-.285,2.47),mat('#0b0a10',.05,coat=1),.006,parent=e); return e
def tablet(parent=None):
    e=parent or empty(); f=mat('#b9b0bf',.25,1); k=mat('#07060a',.05,coat=1); box((2.35,3.3,.13),(0,0,0),f,.045,parent=e,vr=.2); box((2.28,3.23,.02),(0,0,.06),k,.008,parent=e,vr=.18); box((2.1,3.05,.006),(0,0,.0715),gradmat(BR[::-1]),.002,parent=e,vr=.1); return e
def case(parent=None):
    e=phone('#e9dfe7',False,0,parent); box((1.62,3.27,.2),(0,0,-.015),mat('#dd6a8b',.55),.06,parent=e,vr=.29); return e
def shadow_floor():
    bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,0)); o=bpy.context.object; o.is_shadow_catcher=True; o.data.materials.append(mat('#ffffff',.6)); return o
def shot(name,fn,camloc=(0,-9,3.4),tgt=(0,0,1.1),lens=80,rz=-28,size=640,floor=True):
    s=reset(); e=fn(); 
    if rz is not None: e.rotation_euler=(0,0,R(rz))
    studio(); cam(camloc,tgt,lens); s.render.resolution_x=s.render.resolution_y=size
    if floor: shadow_floor()
    s.render.filepath=f'/home/claude/asia/assets/r_{name}.png'; bpy.ops.render.render(write_still=True)
def ph(name,*a,rot=(78,0,-28),**k):
    def f():
        e=phone(*a,**k); pose(e,rot[0],rot[1],0,(0,0,1.62)); o=empty(); e.parent=o; return o
    shot(name,f,(0,-11,2.3),(0,0,1.6),88,rot[2])
def hero():
    s=reset(); s.cycles.samples=56
    pod=mat('#5b3a78',.22,.75,coat=.6); neon=mat('#ff6fd0',.3,emit=9)
    cyl(3.3,.34,(0,0,-.17),pod,.05); torus(3.33,.028,(0,0,-.3),neon); cyl(2.95,.02,(0,0,.005),mat('#7a4a88',.12,.6,coat=1),.008)
    o=empty((-.25,-.1,0),(0,0,R(20))); e=phone('#5a4468',False,0,s=1.18); e.parent=o; pose(e,80,0,0,(0,0,1.92))
    o=empty((.75,.75,0),(0,0,R(-22))); e=phone('#5a4468',True,0,s=1.18); e.parent=o; pose(e,82,0,0,(.35,.2,1.92))
    h=headphones('#f1e6ef'); h.location=(-1.95,-.5,.02); h.rotation_euler=(0,0,R(32)); h.scale=(.82,)*3
    a=airfryer(); a.location=(2.25,-.35,0); a.rotation_euler=(0,0,R(24)); a.scale=(.78,)*3
    c=charger(); c.location=(.35,-1.75,0); c.rotation_euler=(0,0,R(20)); c.scale=(.42,)*3
    studio(True,1.4); area((0,-7,2.5),(0,0,1.3),4,160,'#ffe3f2'); area((-6,1,2),(0,0,1.5),1.2,320,'#b38bff',4); area((6,1,2.4),(0,0,1.5),1.2,320,'#ff7fb0',4)
    cam((0,-13,3.7),(0,0,1.35),62); s.render.resolution_x,s.render.resolution_y=1500,1000
    s.render.filepath='/home/claude/asia/assets/r_hero.png'; bpy.ops.render.render(write_still=True)
def gift():
    s=reset(); s.cycles.samples=48; red=mat('#c4122f',.32,coat=.5)
    o=empty((0,0,0),(0,0,R(-20))); e=phone('#d9c6cf',False,0,s=1.2); e.parent=o; pose(e,80,-9,0,(0,0,1.75))
    # ribbon around the phone, in phone space
    for y in(-.35,): box((1.62,.3,.27),(0,y,.0),red,.03,parent=e,vr=.06)
    for sx in(-1,1):
        P=[(0,-.35,.2),(sx*.35,-.1,.36),(sx*.8,.02,.42),(sx*.86,-.35,.4),(sx*.5,-.5,.32),(0,-.35,.2)]; t=tube(P,.045,red,e); t.data.extrude=.09
        P=[(0,-.35,.2),(sx*.2,-.75,.28),(sx*.42,-1.1,.24),(sx*.5,-1.45,.3)]; t=tube(P,.02,red,e); t.data.extrude=.1
    box((.2,.22,.16),(0,-.35,.26),red,.06,parent=e)
    snow=mat('#efe3f5',.85,bump=6)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(0,0,-.62),segments=96,ring_count=48); q=bpy.context.object; q.scale=(3.6,2.4,.8); bpy.ops.object.shade_smooth(); add(q,snow)
    gb=mat('#f3e4ea',.5); 
    for (x,y,z,w) in [(-1.75,-.5,.45,.95),(1.75,-.35,.36,.75)]:
        g=empty((x,y,z),(0,0,R(18 if x<0 else -25))); box((w,w,w*.8),(0,0,0),gb,.03,parent=g); box((w*1.06,w*1.06,w*.2),(0,0,w*.42),gb,.02,parent=g); box((w*.18,w*1.09,w*1.05),(0,0,w*.01),red,.01,parent=g); box((w*1.09,w*.18,w*1.05),(0,0,w*.01),red,.01,parent=g)
        for sx in(-1,1): t=tube([(0,0,w*.55),(sx*w*.3,0,w*.85),(sx*w*.45,0,w*.68),(0,0,w*.55)],.02,red,g); t.data.extrude=.05
    studio(True,1.4); area((0,-7,3),(0,0,1.2),4,220,'#ffeaf4'); cam((0,-12,3.2),(0,0,1.35),66); s.render.resolution_x,s.render.resolution_y=1300,1000
    s.render.filepath='/home/claude/asia/assets/r_gift.png'; bpy.ops.render.render(write_still=True)
def repair():
    # opened phone: back lifted off, screwdriver and screws
    s=reset(); s.cycles.samples=48; e=empty((0,0,.12),(0,0,R(18))); fr=mat('#5a4468',.2,1); box((1.7,3.4,.17),(0,0,0),fr,.05,parent=e,vr=.26); box((1.58,3.28,.04),(0,0,.075),mat('#1c1826',.4),.01,parent=e,vr=.22)
    box((.95,1.75,.07),(-.2,-.45,.12),mat('#2d2738',.35,.2),.02,parent=e,vr=.06); box((.7,.3,.01),(-.2,-.1,.16),mat('#a14b78',.4),.003,parent=e); 
    pcb=mat('#5a2f63',.35); box((1.4,.85,.04),(0,1.05,.11),pcb,.01,parent=e,vr=.08); random.seed(4)
    chips=[(-.45,1.15,.34,.34),(.02,1.22,.28,.22),(.4,1.18,.26,.4),(-.05,.86,.4,.18),(.45,.8,.18,.14),(-.5,.8,.16,.16)]
    for x,y,w,h in chips: box((w,h,.05),(x,y,.15),mat('#14121a',.3,.2),.01,parent=e)
    for i in range(26): box((.05,.03,.03),(random.uniform(-.62,.62),random.uniform(.68,1.42),.14),mat(random.choice(['#d9b36a','#cfc7d2','#8a7a9a']),.3,.9),.005,parent=e)
    cyl(.17,.02,(.52,-.2,.12),mat('#cfc7d2',.2,1),.005,e); tube([(.52,.62,.12),(.56,.3,.14),(.55,.0,.13)],.03,mat('#dd6a8b',.5),e)
    bk=empty((1.65,.55,.75),(R(10),R(-32),R(8))); p=phone('#8a5f98',False,1,bk,s=1.08)
    d=empty((-1.75,-.6,.2),(R(0),R(0),R(-28))); cyl(.15,1.25,(0,-.7,0),mat('#dd6a8b',.35,coat=.4),.05,d,(R(90),0,0)); cyl(.045,1.6,(0,.7,0),mat('#cfc7d2',.15,1),.01,d,(R(90),0,0)); cyl(.1,.2,(0,0,0),mat('#2a2530',.4),.03,d,(R(90),0,0))
    for x,y in[(-1.1,-1.75),(-.8,-1.95),(-1.35,-2.0),(1.5,-1.55)]: cyl(.07,.05,(x,y,.03),mat('#cfc7d2',.2,1),.015); 
    studio(True,.4); area((0,-4,8),(0,0,0),4,380); shadow_floor(); cam((0,-6.6,8.2),(0.25,.12,.2),50); s.render.resolution_x,s.render.resolution_y=1300,1000
    s.render.filepath='/home/claude/asia/assets/r_repair.png'; bpy.ops.render.render(write_still=True)
JOBS=dict(hero=hero,gift=gift,repair=repair,
 phone1=lambda:ph('phone1','#4a3b5c',False,0),phone2=lambda:ph('phone2','#d8b7c2',False,1,rot=(78,0,26)),phone3=lambda:ph('phone3','#24222b',False,2,rot=(78,0,-24)),phonef=lambda:ph('phonef','#4a3b5c',True,0,rot=(80,0,22)),
 case=lambda:shot('case',lambda:(lambda o,e:(setattr(e,'parent',o),pose(e,78,0,0,(0,0,1.66)),o)[2])(empty(),case()),(0,-11,2.3),(0,0,1.65),84,24),
 tablet=lambda:shot('tablet',lambda:(lambda o,e:(setattr(e,'parent',o),pose(e,78,0,0,(0,0,1.66)),o)[2])(empty(),tablet()),(0,-11,2.3),(0,0,1.65),80,-24),
 power=lambda:shot('power',lambda:(lambda o,e:(setattr(e,'parent',o),pose(e,76,0,0,(0,0,1.38)),o)[2])(empty(),powerbank()),(0,-11,2.6),(0,0,1.55),88,-26),
 headphones=lambda:shot('headphones',headphones,(0,-10,2.4),(0,0,1.25),88,-32),headblack=lambda:shot('headblack',lambda:headphones('#1b1922','#dd6a8b'),(0,-10,2.4),(0,0,1.25),88,30),
 airfryer=lambda:shot('airfryer',airfryer,(0,-10,3.6),(0,-.1,1.02),86,24),kettle=lambda:shot('kettle',kettle,(0,-10,3),(0,0,1),94,-18),vacuum=lambda:shot('vacuum',vacuum,(0,-8,5.4),(0,0,.2),84,-18),
 charger=lambda:shot('charger',charger,(0,-9,5),(.35,-.2,.4),84,28),coffee=lambda:shot('coffee',coffee,(0,-10,3.4),(0,-.1,1.2),82,28),heater=lambda:shot('heater',heater,(0,-10,3.2),(0,0,1.4),76,-24))
if __name__=='__main__':
    import time
    for n in sys.argv[1:]: t=time.time(); JOBS[n](); print('DONE',n,round(time.time()-t),flush=True)
