# python3 even.py <raw.mp4> <first keyframe> <last keyframe> <out dir> [frames]   (needs opencv-python-headless and numpy)
# Raw clips skip and repeat frames, speed up and slow down, and drift a little in colour. This makes a clip where
# every frame moves the picture equally far, so the scroll alone sets the pace, and whose first and last frames
# are the keyframes themselves, so one clip runs into the next. Play the result at 60 frames a second.
import sys, os, shutil, numpy as np, cv2
src,first,last,out=sys.argv[1:5]; N=int(sys.argv[5]) if len(sys.argv)>5 else 240
LOCK=20 # frames at each end that ease onto the keyframe
W,H=1920,1080
def key(p):
    k=cv2.imread(p); s=max(W/k.shape[1],H/k.shape[0]); k=cv2.resize(k,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s!=1 else k
    y,x=(k.shape[0]-H)//2,(k.shape[1]-W)//2; return k[y:y+H,x:x+W].astype(np.float32)
c=cv2.VideoCapture(src); F=[]
while True:
    ok,f=c.read()
    if not ok: break
    F.append(f)
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gray=lambda f:cv2.resize(cv2.cvtColor(f.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),(960,540),interpolation=cv2.INTER_AREA)
def flow(a,b): return cv2.resize(cv2.GaussianBlur(dis.calc(a,b,None),(0,0),2),(W,H))*2
def shift(f,v,t): return cv2.remap(f,X-v[...,0]*t,Y-v[...,1]*t,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def around(v): # the same movement without anything as small as the sphere, for what it uncovers as it passes
    s=cv2.resize(v,(60,34),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.merge([cv2.medianBlur(c,5) for c in cv2.split(s)]),(W,H))
def between(a,b,ab,ba,t):
    # Each pixel takes the movement under which the two frames agree best.
    total=0; f=0
    for v in (ab,-ba,around(ab)):
        p,q=shift(a,v,t),shift(b,v,t-1); w=np.exp(-cv2.blur(abs(p-q).max(2),(9,9))/3)[...,None]+1e-6; f=f+(p*(1-t)+q*t)*w; total=total+w
    return f/total

small=[cv2.resize(gray(f),(480,270),interpolation=cv2.INTER_AREA).astype(np.float32) for f in F]
keep=[0]
for i in range(1,len(F)):
    if abs(small[i]-small[keep[-1]]).mean()>.35: keep.append(i)
if keep[-1]!=len(F)-1: keep[-1]=len(F)-1 # the clip ends where it ends
G=[gray(F[i]) for i in keep]
# How far the picture moves between frames. The floor leaves some time for light that moves while the glass is still.
def speed(v): m=np.hypot(v[::4,::4,0],v[::4,::4,1]); return max(np.percentile(m,92),np.percentile(m,99.8)*.15,3) # the glass, the sphere
far=np.array([speed(flow(a,b)) for a,b in zip(G,G[1:])])
at=np.r_[0,np.cumsum(far)]; want=np.linspace(0,at[-1],N)
print(f'{len(F)} frames, {len(F)-len(keep)} repeats dropped, {at[-1]:.0f}px of movement, now {N} frames of {at[-1]/(N-1):.1f}px')

A,B=key(first),key(last)
tint=lambda k,f:(k-f).mean((0,1)); t0,t1=tint(A,F[0]),tint(B,F[-1]); print('colour put right by',t0.round(1),'to',t1.round(1))
shutil.rmtree(out,ignore_errors=True); os.makedirs(out); done=None
for n,w in enumerate(want):
    i=min(np.searchsorted(at,w,side='right')-1,len(keep)-2); t=float((w-at[i])/far[i]); a,b=F[keep[i]].astype(np.float32),F[keep[i+1]].astype(np.float32)
    if t<.02: f=a
    elif t>.98: f=b
    else:
        if i!=done: ab,ba,done=flow(G[i],G[i+1]),flow(G[i+1],G[i]),i
        f=between(a,b,ab,ba,t)
    s=n/(N-1); f=f+t0*(1-s)+t1*s
    for k,d in ((A,n),(B,N-1-n)):
        if d<LOCK:
            m=.5+.5*np.cos(np.pi*d/LOCK); f=f*(1-m)+(shift(k,flow(gray(k),gray(f)),1) if d else k)*m
    cv2.imwrite(f'{out}/{n+1:04d}.png',f.clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
