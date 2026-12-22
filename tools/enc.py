import subprocess,numpy as np,cv2,glob,os,sys,re
for m,crf in(('wide',24),('tall',24)):
    fs=sorted(glob.glob(f'frames/{m}/*.png')); 
    if len(fs)<125: print(m,len(fs)); continue
    h,w=cv2.imread(fs[0],-1).shape[:2]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h*2}','-r','25','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','250','-movflags','+faststart',f'site/media/intro-{m}.mp4'],stdin=subprocess.PIPE)
    for f in fs:
        im=cv2.imread(f,-1).astype(np.float32); a=im[...,3:]/255; p.stdin.write(np.vstack([im[...,:3]*a,np.repeat(a*255,3,2)]).round().astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); from PIL import Image; Image.open(fs[-1]).save(f'site/media/intro-{m}.webp',quality=86)
    sz=os.path.getsize(f'site/media/intro-{m}.mp4'); print(m,sz//1024,'KB',os.path.getsize(f'site/media/intro-{m}.webp')//1024)
    s=open('site/index.html').read(); k='w' if m=='wide' else 't'; s=re.sub(rf'data-{k}="\d+"',f'data-{k}="{sz}"',s); open('site/index.html','w').write(s)
