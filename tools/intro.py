import sys,os,math,time
sys.path.insert(0,'/home/claude/asia/scripts')
from render import *
import render as K
FPS=25; N=125
MODE=sys.argv[1]; W,H=(1280,800) if MODE=='wide' else (720,900)
SMP=int(os.environ.get('SMP','10'))
clamp=lambda x,a=0,b=1:max(a,min(b,x)); mix=lambda a,b,t:a+(b-a)*t
eo=lambda t:1-(1-t)**4; eio=lambda t:4*t**3 if t<.5 else 1-(-2*t+2)**3/2
def back(t,s=1.25): return 1+(s+1)*(t-1)**3+s*(t-1)**2
def watch():
    e=empty(); b=mat('#d9b6c4',.18,1); k=mat('#07060a',.12); st=mat('#6c478a',.55)
    box((1.25,1.5,.36),(0,0,0),b,.12,parent=e,vr=.36); box((1.12,1.37,.03),(0,0,.18),k,.012,parent=e,vr=.31); box((.98,1.22,.006),(0,0,.197),gradmat(BR),.002,parent=e,vr=.24); cyl(.09,.12,(.68,.25,0),b,.03,e,(0,R(90),0))
    for s in(-1,1):
        pts=[(0,s*.72,-.02),(0,s*1.05,-.12),(0,s*1.32,-.5),(0,s*1.3,-1.05),(0,s*.95,-1.5),(0,s*.3,-1.72)]
        t=tube(pts,.045,st,e); t.data.extrude=.4
        for p in t.data.splines[0].points: p.tilt=math.pi/2
    return e
def speaker():
    e=empty(); f=mat('#2b2036',.85,bump=90); d=mat('#15111c',.4); 
    cyl(.72,2.1,(0,0,1.25),f,.08,e); cyl(.6,.06,(0,0,2.32),d,.02,e); torus(.68,.05,(0,0,2.29),mat('#ff6fd0',.3,emit=5),parent=e); lathe(smoothprof([(0,.02),(.5,.02),(.68,.12),(.71,.22)]),(0,0,0),mat('#8f7bff',.2,emit=2.2),e)
    return e
def logo_obj():
    # same path as the brand mark, drawn as a solid rounded band
    c=bpy.data.curves.new('logo','CURVE'); c.dimensions='3D'; c.twist_mode='Z_UP'; P=[(144,140)]
    def arc(cx,cy,r,a0,a1,n=26): 
        for i in range(n+1): a=R(a0+(a1-a0)*i/n); P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    def line(x,y,n=14):
        a=P[-1]
        for i in range(1,n): P.append((mix(a[0],x,i/n),mix(a[1],y,i/n)))
    line(446,140); arc(446,192,52,-90,0); line(498,440); arc(446,440,52,0,90); line(192,492); arc(192,440,52,90,240); line(360,286,10); P.append((360,286))
    s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for i,(x,y) in enumerate(P): s.points[i].co=((x-321)/132,-(y-316)/132,0,1)
    pr=bpy.data.curves.new('prof','CURVE'); pr.dimensions='2D'; q=pr.splines.new('POLY'); hw,hd,rr=.333,.3,.07; Q=[]
    for cx,cy,a0 in[(hw-rr,hd-rr,0),(-hw+rr,hd-rr,90),(-hw+rr,-hd+rr,180),(hw-rr,-hd+rr,270)]:
        for k in range(7): a=R(a0+k*15); Q.append((cx+rr*math.cos(a),cy+rr*math.sin(a)))
    q.points.add(len(Q)-1); q.use_cyclic_u=True
    for i,p in enumerate(Q): q.points[i].co=(*p,0,1)
    po=bpy.data.objects.new('prof',pr); bpy.context.collection.objects.link(po); po.hide_render=True; po.location=(0,0,-90)
    c.bevel_mode='OBJECT'; c.bevel_object=po; c.use_fill_caps=True
    o=bpy.data.objects.new('logo',c); bpy.context.collection.objects.link(o)
    m=bpy.data.materials.new('lg'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; L=n.links.new
    tc=n.nodes.new('ShaderNodeTexCoord'); sx=n.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0])
    ma=n.nodes.new('ShaderNodeMath'); ma.operation='SUBTRACT'; L(sx.outputs[0],ma.inputs[0]); L(sx.outputs[1],ma.inputs[1])   # x - y : from top-left to bottom-right
    mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-2.7; mr.inputs[2].default_value=2.7; L(ma.outputs[0],mr.inputs[0])
    r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=hexc('#ff8a62'); e[-1].color=hexc('#3f86f5')
    for p,h in((.3,'#ff2f82'),(.55,'#d83aa0'),(.78,'#7a56dc')): x=e.new(p); x.color=hexc(h)
    L(mr.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); L(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.2; b.inputs['Roughness'].default_value=.22; b.inputs['Coat Weight'].default_value=.7; b.inputs['Coat Roughness'].default_value=.04
    o.data.materials.append(m); return o,b
def centered(e,c):
    w=empty(); e.parent=w; e.location=(-c[0],-c[1],-c[2]); return w
# name: builder, centre of the model, base rotation that turns it to camera
D=dict(phone=(lambda:phone('#4a3b5c',False,0),(0,0,0),(90,0,0)),phonef=(lambda:phone('#4a3b5c',True,0),(0,0,0),(90,0,0)),pink=(lambda:phone('#d8a7b8',False,1),(0,0,0),(90,0,0)),tablet=(tablet,(0,0,0),(90,0,0)),
 head=(headphones,(0,0,1.25),(0,0,0)),fry=(airfryer,(0,0,1.3),(0,0,0)),coffee=(coffee,(0,0,1.25),(0,0,0)),kettle=(kettle,(0,0,1),(0,0,0)),vac=(vacuum,(0,0,.25),(0,0,0)),power=(powerbank,(0,0,0),(90,0,0)),charger=(charger,(.4,-.2,.45),(0,0,0)),watch=(watch,(0,0,-.55),(90,0,0)),speaker=(speaker,(0,0,1.2),(0,0,0)))
# target x, z, depth(y), scale, final tilt (x,y,z)
WIDE=[('head',-3.05,1.35,-.6,.78,(8,-10,-24)),('phone',2.85,1.75,-.4,.78,(-6,-12,-20)),('fry',-4.15,-1.75,-.8,.74,(12,6,26)),('coffee',4.15,-1.7,-.8,.76,(12,-6,-26)),('phonef',4.75,1.95,1.2,.74,(-4,14,24)),('tablet',-5.15,2.15,1.4,.64,(-6,-14,22)),('watch',-5.75,-.45,-.3,.62,(-14,10,26)),('speaker',5.85,-.25,0,.68,(10,8,0)),('vac',1.75,3.35,.9,.5,(62,-14,0)),('kettle',-1.75,3.3,.9,.56,(14,-12,-14)),('power',6.0,-3.05,.6,.56,(-8,24,-18)),('charger',-6.0,-3.0,.4,.62,(24,-8,24))]
TALL=[('head',-2.2,2.35,-.4,.68,(8,-10,-24)),('phone',2.2,2.3,-.3,.7,(-6,-12,-20)),('fry',-2.15,-2.5,-.7,.64,(12,6,26)),('coffee',2.15,-2.45,-.7,.66,(12,-6,-26)),('phonef',.15,3.35,1.4,.56,(-8,80,0)),('watch',-2.75,-.1,-.2,.5,(-14,10,26)),('speaker',2.8,.05,0,.5,(10,8,0)),('kettle',.1,-3.35,.4,.52,(14,-10,-14))]
def bake(e,was):
    bpy.context.view_layer.update(); new=[o for o in bpy.data.objects if o not in was and o.type in('MESH','CURVE')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in new: o.select_set(True)
    bpy.context.view_layer.objects.active=new[0]; bpy.ops.object.convert(target='MESH'); new=[o for o in bpy.context.selected_objects]
    for o in new: mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
    bpy.context.view_layer.objects.active=new[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    print('tris',len(o.data.polygons)); return o
def build():
    s=reset(); s.cycles.samples=SMP; s.cycles.denoising_prefilter='FAST'; s.cycles.denoising_quality='FAST'; s.view_settings.look='None'; s.view_settings.view_transform='Khronos PBR Neutral'; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.05; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=2; s.cycles.glossy_bounces=3; s.cycles.transmission_bounces=2; s.render.use_persistent_data=True; s.cycles.caustics_reflective=False
    s.render.use_motion_blur=True; s.render.motion_blur_shutter=.45; s.render.fps=FPS; s.frame_start=1; s.frame_end=N; s.render.resolution_x,s.render.resolution_y=W,H; s.render.image_settings.compression=15
    s.world.node_tree.nodes['Background'].inputs[1].default_value=.42
    zc=1.05 if MODE=='wide' else 0
    area((-5,-9,7),(0,0,0),5,1150,'#fff3fa'); area((8,-6,3),(0,0,0),3,650,'#ff7ab8'); area((-8,-2,-1),(0,0,0),3,650,'#8a5cff'); area((-6,6,5),(0,0,0),3,900,'#a78bff',6); area((6,6,4),(0,0,0),3,900,'#ff9ad0',6); area((0,-8,-6),(0,0,0),4,260,'#d9b0ff')
    lo,lb=logo_obj(); root=empty(); lo.parent=root; lo.rotation_euler=(R(90),0,0)
    pl=bpy.data.lights.new('p','POINT'); pl.color=hexc('#ff8fc8')[:3]; pl.shadow_soft_size=.6; pe=bpy.data.objects.new('p',pl); bpy.context.collection.objects.link(pe); pe.location=(0,-.9,zc)
    items=[]
    for i,(k,x,z,y,sc,tilt) in enumerate(WIDE if MODE=='wide' else TALL):
        f,c,b=D[k]; was=set(bpy.data.objects); inner=f(); inner=bake(inner,was); inner.rotation_mode='XYZ'
        a=empty(); inner.parent=a; m=Vector(c); inner.location=(-c[0],-c[1],-c[2]); a.rotation_euler=[R(v) for v in b]; o=empty(); a.parent=o; items.append((o,x,z,y,sc,tilt,i))
    bpy.context.preferences.edit.use_global_undo=False; random.seed(7); sh=[]; cols=['#ff6fa8','#f7a58f','#a487cb','#6e9ddd','#ffd0e6']
    for i in range(22):
        o=box((.2,.2,.09),(0,0,0),mat(cols[i%5],.12,.1,coat=1),.04); a=random.uniform(0,6.283); r=random.uniform(2.4,6.6 if MODE=='wide' else 3.4); sh.append((o,math.cos(a)*r,math.sin(a)*r*(.62 if MODE=='wide' else 1.15),random.uniform(-2.5,2.5),random.uniform(.45,1.2),random.uniform(-7,7),random.uniform(0,.35)))
    def key(o,f): 
        for p in('location','rotation_euler','scale'): o.keyframe_insert(p,frame=f)
    n=len(items)
    for f in range(0,N+2):
        t=(f-1)/FPS; end=clamp((N/FPS-t)/1.4)       # drift dies out before the clip ends
        # logo
        d=eio(clamp((t-.08)/.98)); lo.data.bevel_factor_end=max(.004,d); lo.data.keyframe_insert('bevel_factor_end',frame=f)
        turn=mix(-75,-20,eo(clamp((t-.05)/1.55))); an=clamp((t-1.02)/.2); bu=clamp((t-1.22)/.55)
        sc=1-.12*math.sin(math.pi/2*an)*(1-clamp((t-1.22)/.1)) + (.17*math.sin(math.pi*bu)*(1-bu) if bu>0 else 0)
        root.location=(0,mix(2.4,0,eo(clamp(t/1.2))),zc); root.rotation_euler=(R(-7+5*math.sin(t*1.1)*end),0,R(turn+6*math.sin((t-1.6)*1.3)*clamp(t-1.6)*end)); root.scale=(sc,)*3; key(root,f)
        fl=math.exp(-((t-1.3)/.16)**2) if t<1.3 else math.exp(-((t-1.3)/.5)**2); pl.energy=20+600*fl; pl.keyframe_insert('energy',frame=f); lb.inputs['Emission Strength'].default_value=.16+1.1*fl; lb.inputs['Emission Strength'].keyframe_insert('default_value',frame=f)
        for o,x,z,y,s0,tl,i in items:
            t0=1.2+.1*i; u=clamp((t-t0)/1.75); e=back(eo(u) if 0 else 1-(1-u)**2.2,.8) if u>0 else 0; q=1-(1-u)**3
            bob=clamp((t-t0-1.2)/.8)*end; o.location=(x*e+.05*math.sin(t*1.7+i)*bob, y*e+1.0*(1-q)-3.4*math.sin(math.pi*clamp(e))*(1-u)**.6, zc+(z-zc)*e+.35*math.sin(math.pi*clamp(u*1.4))*(1-u)+.09*math.sin(t*2+i*1.7)*bob)
            sg=1 if x>0 else -1; o.rotation_euler=(R(tl[0]+(1-q)*70),R(tl[1]+(1-q)*60*sg),R(tl[2]+(1-q)*320*sg)); k=s0*clamp(back(clamp(u/.62),1.1),0,1.3) if u>0 else 0; o.scale=(max(k,.0001),)*3; key(o,f)
        for o,x,z,y,s0,sp,dl in sh:
            u=clamp((t-1.24-dl*.5)/2.2); e=1-(1-u)**3.2; o.location=(x*e,y*e-1.2*math.sin(math.pi*e),zc+(z-zc*.4)*e); o.rotation_euler=(sp*e,sp*.7*e+.4,sp*.5*e); k=s0*clamp(u*7)*(1 if u<.75 else mix(1,.55,(u-.75)/.25)); o.scale=(max(k,.0001),)*3; key(o,f)
    for ac in bpy.data.actions:
        try: fcs=ac.fcurves
        except AttributeError: fcs=[fc for l in ac.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]
        for fc in fcs:
            for kp in fc.keyframe_points: kp.interpolation='LINEAR'
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); s.camera=o; c.sensor_fit='HORIZONTAL'; w=13.4 if MODE=='wide' else 7.4; dist=20; c.lens=36*dist/w; o.location=(0,-dist,0); o.rotation_euler=(R(90),0,0); c.clip_end=200
    return s
if __name__=='__main__':
    s=build(); os.makedirs(f'/home/claude/asia/frames/{MODE}',exist_ok=True)
    fr=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2]!='all' else range(1,N+1)
    for f in fr:
        p=f'/home/claude/asia/frames/{MODE}/{f:04d}.png'
        if len(sys.argv)>2 and sys.argv[2]=='all' and os.path.exists(p): continue
        t=time.time(); s.frame_set(f); s.render.filepath=p; bpy.ops.render.render(write_still=True); print('F',MODE,f,round(time.time()-t,1),flush=True)
