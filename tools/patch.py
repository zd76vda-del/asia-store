import cv2,numpy as np
from PIL import Image
OFF=dict(polar=(300,560),senbono=(300,600),hb04=(300,610),qwatch=(300,590),clipb=(300,500),clipw=(300,490),pencil=(480,190),glow=(500,350),kids=(400,450))
def load(k):
    r=cv2.imread(f'assets/{k}_raw.png'); a=cv2.imread(f'assets/{k}_cut.png',cv2.IMREAD_UNCHANGED)[...,3]
    return r,a
def poly(shape,pts,off):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.int32([(x-off[0],y-off[1]) for x,y in pts])],255); return m
def biggest(a,n=1):
    b=(a>128).astype(np.uint8); c,l,s,_=cv2.connectedComponentsWithStats(b)
    keep=np.argsort(-s[1:,4])[:n]+1; return np.where(np.isin(l,keep),a,0).astype(np.uint8)
def edge_fill(a,hole,side='l'):
    # rebuild silhouette in the sticker rows by interpolating the left edge
    ys=np.where(hole.any(1))[0]; y0,y1=ys[0]-6,ys[-1]+6
    out=a.copy(); H=hole>0
    L=lambda y:np.where((a[y]>128))[0][0]
    up=np.array([L(y) for y in range(y0-40,y0)]); dn=np.array([L(y) for y in range(y1,y1+40)])
    Y=np.r_[np.arange(y0-40,y0),np.arange(y1,y1+40)]; p=np.polyfit(Y,np.r_[up,dn],2)
    for y in range(y0,y1):
        e=np.polyval(p,y); x=np.arange(a.shape[1]); v=np.clip((x-e+.5)*255,0,255)
        out[y]=np.where(H[y],v,a[y]); out[y][:max(int(e)-1,0)]=0
    return out
def shiftfill(r,hole,valid):
    ys,xs=np.where(hole>0); ring=cv2.dilate(hole,np.ones((17,17)))-hole; ring[valid<200]=0
    best=(1e18,)
    ry,rx=np.where(ring>0); R=r.astype(np.float32); RB=cv2.GaussianBlur(R,(0,0),3); h,w=hole.shape
    bad=(hole>0)|(valid<200); need=(hole>0)&(valid>128); ny,nx=np.where(need)
    for dy in list(range(-190,-45))+list(range(46,190)):
        for dx in range(-60,61):
            a,b=ry+dy,rx+dx; c,d=ny+dy,nx+dx
            if a.min()<0 or a.max()>=h or b.min()<0 or b.max()>=w or c.min()<0 or c.max()>=h or d.min()<0 or d.max()>=w: continue
            f=bad[c,d].mean()
            if f>.0: continue
            e=((R[ry,rx]-R[a,b])**2).mean()+8*((RB[ry,rx]-RB[a,b])**2).mean()
            if e<best[0]: best=(e,dx,dy)
    print(best); e,dx,dy=best
    M=np.float32([[1,0,-dx],[0,1,-dy]]); s=cv2.warpAffine(r,M,(w,h),borderMode=cv2.BORDER_REPLICATE)
    m=cv2.GaussianBlur(cv2.dilate(hole,np.ones((5,5))).astype(np.float32)/255,(0,0),1.6)[...,None]
    return (r*(1-m)+s*m).astype(np.uint8)
def save(k,r,a):
    a=cv2.erode(a,np.ones((2,2))); a=cv2.GaussianBlur(a,(3,3),0)
    ys,xs=np.where(a>20); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    im=Image.fromarray(np.dstack([r[...,::-1],a])).crop((x0,y0,x1,y1))
    S=max(im.size); im2=Image.new('RGBA',(S,S)); im2.paste(im,((S-im.width)//2,(S-im.height)//2)); im2=im2.resize((720,720),Image.LANCZOS)
    im2.save(f'assets/p_{k}.webp',quality=88); return im2
ST=[(300,760),(476,733),(480,779),(300,808)]
U='/mnt/user-data/uploads/'
_b=[cv2.imread(U+f+'-image.jpg') for f in ('ff06b3ce','0a706b47','5b4a85a6','d64dd205')]
_st=np.stack(_b).astype(np.float32); BG=cv2.GaussianBlur(np.median(_st,0).astype(np.uint8),(0,0),2)
def bg_hole(r,a,seed,k,tol=16):
    ox,oy=OFF[k]; h,w=r.shape[:2]; d=np.abs(cv2.GaussianBlur(r,(3,3),0).astype(int)-BG[oy:oy+h,ox:ox+w]).max(2)
    m=cv2.morphologyEx((d<tol).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))
    c,l=cv2.connectedComponents(m); ids={l[p[1]-oy,p[0]-ox] for p in seed}-{0}
    q=np.isin(l,list(ids)).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9))); q=cv2.dilate(q,np.ones((3,3)))
    
    if k in('polar','senbono'):
        R=r.astype(int); pk=((R[...,2]-R[...,1]>34)&(R[...,0]-R[...,1]>22)).astype(np.uint8); z=np.zeros((h,w),np.uint8); cv2.fillPoly(z,[np.int32([(x-ox,y-oy) for x,y in ([(520,620),(640,640),(735,880),(735,915),(600,960),(600,1060),(460,1060),(455,920),(500,900)] if k=='polar' else [(520,660),(600,690),(620,1000),(560,1060),(480,960)])])],1)
        q=np.maximum(q,cv2.dilate(cv2.morphologyEx(pk*z,cv2.MORPH_CLOSE,np.ones((3,3))),np.ones((3,3))))
    return np.where(q>0,0,a).astype(np.uint8)
def curve(pts,n=60):
    P=np.array([(180+(x-750)/2.206,250+y/2.206) for x,y in pts],float); t=np.linspace(0,1,len(P)); T=np.linspace(0,1,n); d=min(3,len(P)-1)
    return np.c_[np.polyval(np.polyfit(t,P[:,0],d),T),np.polyval(np.polyfit(t,P[:,1],d),T)]
def smooth_cut(k):
    r,a=load(k)
    if k=='pencil':
        # straight edges
        m=poly((r.shape[0]*4,r.shape[1]*4),[],(0,0)) if 0 else np.zeros((r.shape[0]*4,r.shape[1]*4),np.uint8)
        f=lambda x,y:(int((x-480)*4),int((y-190)*4))
        cv2.fillPoly(m,[np.int32([f(*p) for p in [(521,1034),(538,966),(552,930),(848,228),(890,246),(590,940),(572,966),(530,1038)]])],255)
        cv2.circle(m,f(869,239),int(22.6*4),255,-1); cv2.circle(m,f(525,1036),4*4,255,-1)
        return save(k,r,cv2.resize(m,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA))
    if k=='glow':
        ox,oy=OFF[k]; h,w=r.shape[:2]; cx=(553+826)/2-ox
        fl=cv2.warpAffine(r,np.float32([[-1,0,2*cx],[0,1,0]]),(w,h)); fa=cv2.warpAffine(a,np.float32([[-1,0,2*cx],[0,1,0]]),(w,h))
        a=np.where(a>110,255,0).astype(np.uint8); fa=np.where(fa>110,255,0).astype(np.uint8)
        col=int(cx); a[:,col:]=fa[:,col:]            # clean silhouette from the clear half
        box=poly(r.shape,[(724,792),(910,792),(910,956),(700,956),(700,884),(706,862),(713,836)],(ox,oy))
        out=r.copy(); X=772-ox; fl2=(fl*np.interp(np.arange(h)+oy,[905,925],[.6,1])[:,None,None]).astype(np.uint8); bl=lambda m:np.maximum(cv2.GaussianBlur(cv2.dilate(m,np.ones((9,3))),(0,0),5)[...,None]/255.,cv2.GaussianBlur(np.where(txt,m,0).astype(np.uint8),(0,0),1.2)[...,None]/255.); txt=cv2.dilate(poly(r.shape,[(704,814),(910,814),(910,954),(704,954)],(ox,oy)),np.ones((3,3)))>0; txt[:, :708-ox]=False
        R=box.copy(); R[:,:X]=0; out=(out*(1-bl(R))+fl2*bl(R)).astype(np.uint8)
        P=box.copy(); P[:,X+3:]=0; P[895-oy:]=0
        lum=lambda y0,y1,x0,x1:float(np.median(out[y0-oy:y1-oy,x0-ox:x1-ox].mean(2)))
        gl=lum(780,805,735,755)/max(1,lum(600,690,735,755)); gr=lum(820,880,776,790)/max(1,lum(620,680,776,790)); print(gl,gr)
        gg=np.interp(np.arange(w)+ox,[730,772],[gl,1.25])[None,:,None]; gain=lambda q:(q*gg).clip(0,255)
        out=(out*(1-bl(P))+gain(np.roll(r,200,0))*bl(P)).astype(np.uint8)
        Q=box.copy(); Q[:,X+3:]=0; Q[:892-oy]=0; out=(out*(1-bl(Q))+fl*bl(Q)).astype(np.uint8)
        base=(np.arange(h)>922-oy); hs=cv2.cvtColor(out,cv2.COLOR_BGR2HSV).astype(int); reg=(np.arange(w)[None]>696-ox)&base[:,None]&(hs[...,1]>60)
        t=np.clip((np.arange(w)-(690-ox))/70,0,1)[None]; hs[...,0]=np.where(reg,(hs[...,0]*(1-t)+124*t),hs[...,0]); out=cv2.cvtColor(hs.astype(np.uint8),cv2.COLOR_HSV2BGR)
        return save(k,out,biggest(a))
    if k=='kids':
        L=curve([(1118,150),(1100,250),(1045,335),(950,425),(835,500)]); Rr=curve([(1338,140),(1300,290),(1225,420),(1110,525),(985,565)]); O=curve([(1345,235),(1312,330),(1240,450),(1120,555),(985,597)])
        box=poly(r.shape,[(705,812),(910,812),(910,955),(705,955)],OFF[k]); out=r.copy()
        S=np.zeros(r.shape[:2],np.uint8); cv2.fillPoly(S,[np.int32(np.r_[L,Rr[::-1]])],255,cv2.LINE_AA)
        K=np.zeros(r.shape[:2],np.uint8); cv2.fillPoly(K,[np.int32(np.r_[Rr,O[::-1]])],255,cv2.LINE_AA)
        lay=r.astype(np.float32); h,w=r.shape[:2]; g=np.linspace(0,1,h)[:,None]
        sm=(S>0)&(box==0)&(r[...,2]>200); c1=np.median(r[352:360][sm[352:360]],0); c2=np.median(r[430:500,240:302][sm[430:500,240:302]],0); print(c1,c2); q=np.clip((np.arange(h)-356)/110,0,1)[:,None,None]; c=c1*(1-q)+c2*q; lay=np.broadcast_to(c,r.shape).astype(np.float32).copy()
        for i in range(0,60):
            pass
        cv2.polylines(lay,[np.int32(L)],False,(250,200,255),3,cv2.LINE_AA); cv2.polylines(lay,[np.int32(Rr*.93+L*.07)],False,(215,130,222),2,cv2.LINE_AA)
        for u,v in [(.33,.3),(.37,.72),(.5,.3),(.54,.72),(.68,.3),(.72,.72)]:
            i=int(u*59); p=L[i]*(1-v)+Rr[i]*v; cv2.ellipse(lay,(int(p[0]),int(p[1])),(6,7),35,0,360,(60,35,60),-1,cv2.LINE_AA)
        A=np.zeros(r.shape[:2],np.float32)
        full=lay*(S/255.)[...,None]+np.float32([38,36,38])*(1-S/255.)[...,None]
        m=cv2.GaussianBlur(box,(0,0),1)[...,None]/255.; out=(out*(1-m)+full*m).astype(np.uint8)
        a=np.where(a>140,255,0).astype(np.uint8); sil=np.maximum(S,K); wat=poly(r.shape,[(400,450),(704,450),(704,955),(400,955)],OFF[k])
        a=np.where((box>0),sil,a).astype(np.uint8)
        # gap between watch body and strap is white background
        gap=poly(r.shape,[(664,820),(676,740),(690,640),(700,600),(735,590),(742,640),(738,740),(728,800),(706,850),(672,890),(628,918),(618,905),(650,870)],OFF[k])
        wh=(r.min(2)>228).astype(np.uint8)*255; wh=cv2.dilate(cv2.morphologyEx(wh,cv2.MORPH_OPEN,np.ones((5,5))),np.ones((3,3)))
        a[(gap>0)&(wh>0)]=0
        return save(k,out,biggest(a))
    # earbuds: rebuild the bottom of the case under the tag
    ox,oy=OFF[k]; a=np.where(a>110,255,0).astype(np.uint8); h,w=r.shape[:2]
    T=poly(r.shape,[(416,998),(636,962),(640,1022),(420,1062)],(ox,oy)); T=cv2.dilate(T,np.ones((5,5)))
    c=np.zeros((h,w),np.uint8); X0,X1,Y0,Y1={'clipb':(339,745,868,1056),'clipw':(356,731,836,1020)}[k]
    xs=np.arange(X0,X1+1); u=(xs-(X0+X1)/2)/((X1-X0)/2); n=2.6; yb=Y0+(Y1-Y0)*(1-np.abs(u)**n)**(1/n)
    cv2.fillPoly(c,[np.int32(np.r_[np.c_[xs-ox,yb-oy],[(X1-ox,Y0-oy),(X0-ox,Y0-oy)]])],255,cv2.LINE_AA)
    below=np.zeros_like(T); below[(930 if k=='clipw' else 950)-oy:]=255
    a=np.where(((T>0)|(below>0)),c,a).astype(np.uint8)
    if k=='clipw':
        R=r.astype(int); pk=((R[...,2]-R[...,1]>45)&(R[...,0]-R[...,1]>25)).astype(np.uint8)*255; pk[820-oy:]=0; a[cv2.dilate(pk,np.ones((4,4)))>0]=0
    zone=cv2.bitwise_or(T,poly(r.shape,[(440,940),(640,940),(650,1064),(415,1064)],(ox,oy)))
    # shade by depth below the lid line, sampled from the clean left part of the case
    out=r.astype(np.float32); prof={}
    sx=[x for x in range(X0+28,X0+70)]; 
    U=np.abs((np.arange(w)+ox-(X0+X1)/2)/((X1-X0)/2)).clip(0,.999); YB=Y0+(Y1-Y0)*(1-U**n)**(1/n)
    V=((np.arange(h)[:,None]+oy-Y0)/(YB-Y0)[None]).clip(0,1); clean=(a>0)&(zone==0)&(np.arange(h)[:,None]+oy>Y0+12)&(np.arange(w)[None]+ox>X0+30)&(np.arange(w)[None]+ox<X1-30)
    bins=np.linspace(0,1,41); med=[]
    for i in range(40):
        q=clean&(V>=bins[i])&(V<bins[i+1]); med.append(np.median(r[q],0) if q.sum()>20 else [np.nan]*3)
    med=np.array(med); 
    for ch in range(3):
        g=np.isnan(med[:,ch]); med[g,ch]=np.interp(np.where(g)[0],np.where(~g)[0],med[~g,ch])
    med=cv2.GaussianBlur(med.astype(np.float32).reshape(-1,1,3),(1,0) if 0 else (1,7),0).reshape(-1,3)
    F=np.stack([np.interp(V,(bins[:-1]+bins[1:])/2,med[:,ch]) for ch in range(3)],-1)
    m=cv2.GaussianBlur(zone,(0,0),16)[...,None]/255.; m=np.maximum(m,(cv2.dilate(T,np.ones((3,3)))[...,None]>0)*1.)
    out=(out*(1-m)+F*m); out+=np.random.default_rng(1).normal(0,1.2,out.shape[:2])[...,None]*m
    return save(k,out.clip(0,255).astype(np.uint8),biggest(a,3))
if __name__=='__main__':
    seeds=dict(polar=[(570,800),(560,900),(570,700),(580,1000),(660,888),(560,760)],senbono=[(570,780),(570,900),(550,980),(560,720)],hb04=[(570,780),(560,900),(520,1000),(590,700)],qwatch=[(575,760),(560,900),(530,990),(580,700)])
    ims=[]
    for k in ['polar','senbono','hb04','qwatch']:
        r,a=load(k); a=bg_hole(r,a,seeds[k],k); a=np.where(a>150,255,np.where(a<90,0,a)).astype(np.uint8)
        h=poly(r.shape,ST,OFF[k]); a=biggest(a); a=edge_fill(a,h); r=shiftfill(r,h,a); ims.append(save(k,r,biggest(a)))
    for k in ['clipb','clipw','pencil','glow','kids']: ims.append(smooth_cut(k))
    W=Image.new('RGB',(5*420,840),(246,234,244))
    for i,m in enumerate(ims): t=m.resize((400,400)); W.paste(t,(i%5*420+10,i//5*420+10),t)
    W.save('out/bands.png')
