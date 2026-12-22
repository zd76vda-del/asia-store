# crop and compress renders + post cut-outs
import sys,os,glob
import numpy as np
from PIL import Image
for f in glob.glob('assets/r_*.png'):
    k=os.path.basename(f)[2:-4]; im=Image.open(f); a=np.array(im)[...,3]
    if k in('hero','gift','repair'):
        
        if k!='hero':
            A=np.array(im).astype(float); H,W=a.shape; X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H))
            if k=='gift': m=np.clip((1-np.abs(X))/.3,0,1); m=np.where(Y>.2,m*np.clip((1-Y)/.35,0,1),m)
            else: m=np.where(A[...,3]<235,np.clip((1-np.maximum(abs(X),abs(Y)))/.25,0,1),1); A[...,3]=np.where(A[...,3]<235,np.maximum(0,A[...,3]-10),A[...,3])
            m=m*m*(3-2*m); A[...,3]*=m; im=Image.fromarray(A.astype(np.uint8)); a=A[...,3]
        ys,xs=np.where(a>4); b=(max(0,xs.min()-20),max(0,ys.min()-20),xs.max()+20,ys.max()+20) if k!='hero' else (xs.min(),ys.min(),xs.max()+1,ys.max()+1); im=im.crop(b); im.thumbnail((1400,1000),Image.LANCZOS); im.save(f'site/img/{k}.webp',quality=86); continue
    ys,xs=np.where(a>150); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2; h=max(xs.max()-xs.min(),ys.max()-ys.min())/2*1.06
    x0,y0,L=int(cx-h),int(cy-h),int(2*h); B=(x0,y0,x0+L,y0+L); im=im.crop(B); A=np.array(im).astype(float); n=A.shape[0]; X,Y=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,n)); e=np.clip((1-np.maximum(abs(X),abs(Y)))/.14,0,1); sh=A[...,3]<235; A[...,3]=np.where(sh,A[...,3]*e*.8,A[...,3])
    Image.fromarray(A.astype(np.uint8)).resize((640,640),Image.LANCZOS).save(f'site/img/{k}.webp',quality=88)
for f in glob.glob('assets/p_*.webp'): Image.open(f).save('site/img/'+os.path.basename(f)[2:],quality=88)
print(sorted(os.listdir('site/img')), sum(os.path.getsize(x) for x in glob.glob('site/**/*',recursive=True) if os.path.isfile(x))//1024,'KB')
